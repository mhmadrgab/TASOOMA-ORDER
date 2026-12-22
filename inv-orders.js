/*
  inv-orders.js — إرسال الطلبات: تأكيد واحد، ثم إنشاء طلب حقيقي في «الطلبات» لكل مصدر وفرع.

    confirmOrders(app, [{ from, to, lines: [{ sku, qty }] }])        from وto أرقام مخازن في النموذج

  لكل طلب رقم ثابت يُولَّد قبل الإرسال، فإعادة المحاولة بعد انقطاع لا تنشئ طلباً ثانياً.
*/

import { countWord } from "./inv-report.js";
import { arrow, closeSheet, html, icon, name, openSheet, redrawSheet } from "./inv-ui.js";

const MOST_LINES = 400;
let job = null;                              // { orders, state: "ask" | "sending" | "done", at }

const pieces = lines => lines.reduce((sum, line) => sum + line.qty, 0);
export const piecesText = n => countWord(n, "قطعة واحدة", "قطعتان", "قطع", "قطعة");
export const itemsText = n => countWord(n, "صنف واحد", "صنفان", "أصناف", "صنفاً");
const ordersText = n => countWord(n, "طلب واحد", "طلبان", "طلبات", "طلباً");

function newId() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(20)), x => letters[x % letters.length]).join("");
}

/** سطور صالحة فقط، والطلب الأطول من الحد ينقسم */
function prepare(orders) {
  const list = [];
  for (const order of orders) {
    const lines = order.lines.filter(line => line.qty > 0);
    for (let i = 0; i < lines.length; i += MOST_LINES) list.push({ id: newId(), from: order.from, to: order.to, lines: lines.slice(i, i + MOST_LINES), number: "", error: "" });
  }
  return list;
}

export function confirmOrders(app, orders, onSent) {
  const list = prepare(orders);
  if (!list.length) return;
  job = { orders: list, state: "ask", at: 0, onSent };
  openSheet(() => sheetView(app));
}

/* ───────────── النافذة ───────────── */

function routeLine(app, order) {
  const place = id => app.model.places[id].name;
  return html`
    <li class="${order.error ? "bad" : order.number ? "ok" : ""}">
      <span>${name(place(order.from))} ${arrow("next")} ${name(place(order.to))}</span>
      <em>${order.number ? html`${icon("check")} <bdi dir="ltr" data-notr>${order.number}</bdi>` : piecesText(pieces(order.lines))}</em>
      ${order.error && html`<small>${order.error}</small>`}
    </li>`;
}

function sheetView(app) {
  const { orders, state, at } = job, failed = orders.filter(o => o.error).length, codes = new Set(), model = app.model;
  orders.forEach(o => o.lines.forEach(line => codes.add(model.sku.code[line.sku])));
  const total = orders.reduce((sum, o) => sum + pieces(o.lines), 0), title = state !== "done" ? "إرسال " + ordersText(orders.length) : failed ? "لم تُرسل كل الطلبات" : orders.length === 1 ? "أُرسل الطلب" : "أُرسلت الطلبات";
  return html`
    <header><h2>${title}</h2>${state !== "sending" && html`<button class="iv-icon" data-do="orders.close" aria-label="إغلاق">${icon("close")}</button>`}</header>
    <p class="iv-lead">${piecesText(total)} من ${itemsText(codes.size)}${state !== "done" && html`<small>يصل إلى الفرع إشعار، ويظهر الطلب في قسم الطلبات.</small>`}</p>
    <ul class="iv-routes">${orders.map(o => routeLine(app, o))}</ul>
    <footer>
      ${state === "ask" && html`<button class="iv-btn" data-focus data-do="orders.send">${icon("truck")}إرسال</button><button class="iv-btn quiet" data-do="orders.close">إلغاء</button>`}
      ${state === "sending" && html`<button class="iv-btn" disabled>جارٍ الإرسال ${at + 1} من ${orders.length}</button>`}
      ${state === "done" && (failed ? html`<button class="iv-btn" data-focus data-do="orders.send">أعد المحاولة</button><button class="iv-btn quiet" data-do="orders.close">إغلاق</button>` : html`<button class="iv-btn" data-focus data-do="orders.close">تم</button>`)}
    </footer>`;
}

/* ───────────── الإرسال ───────────── */

async function send(app) {
  const current = job, { model, source } = app;
  current.state = "sending";
  for (current.at = 0; current.at < current.orders.length; current.at++) {
    const order = current.orders[current.at];
    if (order.number) continue;
    order.error = ""; redrawSheet();
    const from = model.places[order.from], to = model.places[order.to], transfer = from.kind !== "wh";
    const rows = order.lines.map(line => { const [k, c, z] = model.skuText[line.sku]; return { k, c, z, q: line.qty, n: "" } });
    let result;
    try { result = await app.ctx.order({ rid: order.id, from: transfer ? from.code : "", to: to.code, rows, gn: transfer ? "تحويل من تحليل المخزون: عند الفرع المُرسِل أكثر من حاجته." : "من تحليل المخزون: رصيد الفرع أقل من حاجته." }) }
    catch (error) { result = { ok: false, err: "تعذّر الإرسال، تحقق من الاتصال ثم أعد المحاولة" } }
    if (result && result.ok) {
      order.number = String(result.no || "تم");
      source.justSent.push({ id: order.id, br: to.code, fr: transfer ? from.code : "", ts: Date.now(), st: "new", rows });
    } else order.error = String(result && result.err || "تعذّر الإرسال");
  }
  current.state = "done";
  source.syncRequests();
  if (current.onSent) current.onSent();
  redrawSheet(); app.redraw();
}

export const actions = {
  send(app) { if (job && job.state !== "sending") send(app) },
  close() { if (!job || job.state !== "sending") closeSheet() }
};
