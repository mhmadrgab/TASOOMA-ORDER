/*
  inv-alerts.js — التنبيهات العاجلة: كل شخص يكتب تنبيهاته هو، وبرنامج الربط يفحصها كل دقيقة، ويصله الإشعار على جواله.

    stkal/{بريده}    ما كتبه         { l: [{ id, nm, k, br, c, cs, n, st, lv, on }] }
    stkals/{بريده}   ما ينطبق الآن    { f: { رقم التنبيه: { r: [["مخزن|كود|لون|مقاس"، الآن، المستودع، { f كان, wq من المستودع, b فرع, o رصيده, q يحوّل }]], at, u } } }

  الثاني يكتبه السيرفر وحده. وقبل وصول أول نتيجة يُحسب المكان من آخر رصيد في المنصة بنفس القاعدة.
*/

import { branchName } from "./branch-names.js";
import { parseCodes } from "./inv-data.js";
import { sizeOrder } from "./inv-query.js";
import { comma, countWord } from "./inv-report.js";
import { closeSheet, html, icon, name, openSheet, redrawSheet } from "./inv-ui.js";
import { valuesOf } from "./inv-filters.js";
import { openPicker } from "./inv-picker.js";
import { confirmOrders } from "./inv-orders.js";
import { itemTitle, says } from "./inv-parts.js";
import { hourText } from "./inv-link.js";

const MOST = { alerts: 30, codes: 50, places: 40, picks: 80, hits: 50, number: 99999 }, SHOWN = 8, EVERY = 55e3;
const KINDS = [["lo", "نزل الرصيد إلى حد"], ["z", "نفد الرصيد"], ["sold", "بيع كثير في يوم"]];

/* ───────────── الدفتر: ما كتبه صاحب الحساب وما ينطبق ───────────── */

export class AlertBook {
  constructor(source) { Object.assign(this, { source, list: [], results: {}, state: "idle", loadedAt: 0 }) }

  get owner() { return String(this.source.author.e).toLowerCase() }
  /** مالك النظام، أو من مُنح صلاحية التنبيهات */
  get allowed() { const { ctx } = this.source; return (!ctx.ro || ctx.al === true) && !!this.owner }

  /** يرجع true لو تغيّر شيء */
  async load(force) {
    if (!this.allowed || (!force && Date.now() - this.loadedAt < EVERY)) return false;
    this.loadedAt = Date.now();
    const before = JSON.stringify([this.list, this.results, this.state]);
    try {
      const [mine, found] = await Promise.all([this.source.read("stkal", this.owner), this.source.read("stkals", this.owner).catch(() => null)]);
      this.list = mine && Array.isArray(mine.l) ? mine.l.filter(a => a && a.id && Array.isArray(a.c)) : [];
      this.results = (found && found.f) || {};
      this.state = "ready";
    } catch (error) { this.state = "error" }
    return JSON.stringify([this.list, this.results, this.state]) !== before;
  }

  async save(list) {
    const before = this.list;
    this.list = list;
    try { await this.source.ctx.fb.setDoc(this.source.ref("stkal", this.owner), { v: 1, l: list, at: Date.now() }) }
    catch (error) { this.list = before; throw error }
  }

  /** نتيجة برنامج الربط لهذا التنبيه، أو null لو لم تصل بعد */
  resultOf(alert) { const r = this.results[alert.id]; return r && (r.u || r.at || Array.isArray(r.k)) ? r : null }
}

/* ───────────── أين ينطبق ───────────── */

const known = value => typeof value === "number" && isFinite(value) ? value : null;

/** كل مكان ينطبق عليه التنبيه: { store, code, color, size, now, before, wh, from, qty } */
export function hitsOf(app, alert) {
  if (alert.on === 0) return [];
  const result = app.alerts.resultOf(alert);
  if (!result) return estimate(app, alert);
  const rows = Array.isArray(result.r) && result.r.length ? result.r : (result.k || []).map(key => [key]);
  return rows.map(([key, now, stock, more]) => {
    const parts = String(key).split("|"), extra = more || {}, fromWarehouse = extra.wq > 0;
    if (alert.k === "sold") parts.shift();                        // أول المفتاح تاريخ اليوم
    return { store: parts[0] || "", code: parts[1] || "", color: parts[2], size: parts[3], now: known(now), before: known(extra.f), wh: known(stock), from: fromWarehouse ? app.model.warehouse : extra.b || "", qty: fromWarehouse ? extra.wq : extra.q || 0 };
  });
}

/** اللون والمقاس المختاران لكود. بلا اختيار = الكل */
function isPicked(alert, code, color, size) {
  const pick = (alert.cs || {})[code] || {}, has = (list, value) => !list || !list.length || list.indexOf(value) >= 0;
  return has(pick.cl, color) && has(pick.z, size);
}

/** نفس قاعدة برنامج الربط على رصيد المنصة: المستودع أولاً، وإلا الفرع الأكثر رصيداً ما دام يبقى فوق الحد */
function estimate(app, alert) {
  if (alert.k === "sold") return [];
  const { model } = app, any = alert.br === "*", limit = alert.k === "z" ? 0 : alert.n, enough = alert.k === "lo" ? alert.n + 1 : 1, bySize = alert.lv === "s";
  const groups = new Map(), groupOf = new Map();                  // صنف ← مجموعته: المقاس وحده، أو الكود كله
  for (const code of alert.c) {
    for (const sku of model.skusOf(model.codes.find(code))) {
      const [, color, size] = model.skuText[sku], key = bySize ? code + "|" + sku : code;
      if (!isPicked(alert, code, color, size)) continue;
      if (!groups.has(key)) groups.set(key, { code, color: bySize ? color : undefined, size: bySize ? size : undefined, stock: new Map() });
      groupOf.set(sku, groups.get(key));
    }
  }
  for (const c of model.tables.stock) for (let i = 0; i < c.n; i++) { const g = groupOf.get(c.sku[i]); if (g) g.stock.set(c.place[i], (g.stock.get(c.place[i]) || 0) + c.on[i]) }

  const list = [], chosen = any ? [] : [].concat(alert.br).map(raw => model.placeIds.get(raw)).filter(id => id >= 0), isBranch = id => model.places[id].kind === "br";
  groups.forEach(g => {
    const wh = g.stock.get(model.warehouseId) || 0;
    (any ? Array.from(g.stock.keys()).filter(isBranch) : chosen).forEach(place => {
      const now = g.stock.get(place) || 0, need = Math.max(1, enough - now);
      if (now > limit) return;
      let from = wh > 0 ? model.warehouseId : -1, spare = wh;
      if (from < 0) g.stock.forEach((on, id) => { if (id !== place && isBranch(id) && on - enough > (from < 0 ? 0 : spare)) { from = id; spare = on - enough } });
      list.push({ store: model.places[place].raw, code: g.code, color: g.color, size: g.size, now, before: null, wh, from: from < 0 || from === place ? "" : model.places[from].raw, qty: from < 0 || from === place ? 0 : Math.min(need, spare) });
    });
  });
  return list.sort((a, b) => a.now - b.now || (a.store < b.store ? -1 : 1)).slice(0, MOST.hits);
}

/** عدد التنبيهات التي تنطبق الآن، لشارة الجرس */
export const firingCount = app => app.alerts.list.filter(alert => hitsOf(app, alert).length).length;

/* ───────────── جملة التنبيه ───────────── */

const placeName = (app, raw) => raw === app.model.warehouse ? "المستودع" : branchName(raw);
const listText = (items, most) => items.slice(0, most).join("، ") + (items.length > most ? " و" + (items.length - most) + " غيرها" : "");

/** «إذا نزل رصيد 41007 في الأونلاين إلى 5 أو أقل» */
function describe(app, alert) {
  const codes = name(listText(alert.c, 3)), where = alert.br === "*" ? "أي فرع" : name(listText([].concat(alert.br).map(raw => placeName(app, raw)), 3)), alone = alert.lv === "s" ? "، لكل لون ومقاس وحده" : "";
  if (alert.k === "z") return html`إذا نفد ${codes} من ${where}${alone}`;
  if (alert.k === "sold") return html`إذا باع ${where} من ${codes} ${comma(alert.n)} أو أكثر في يوم${alone}`;
  return html`إذا نزل رصيد ${codes} في ${where} إلى ${comma(alert.n)} أو أقل${alert.st && html`، ثم كلما نقص ${comma(alert.st)}`}${alone}`;
}

const placesText = n => countWord(n, "مكان واحد", "مكانين", "أماكن", "مكاناً");

/* ───────────── الصفحة ───────────── */

/** سطور المقترح التي لها صنف محدد ← طلبات. تنبيه «الكود كله» لا يعرف المقاس، فيُفتح الصنف بدلاً من الإرسال */
function ordersOf(app, hits) {
  const { model } = app, routes = new Map();
  for (const hit of hits) {
    const sku = hit.size === undefined ? -1 : model.findSku(hit.code, hit.color, hit.size), from = model.placeIds.get(hit.from), to = model.placeIds.get(hit.store);
    if (sku < 0 || !(hit.qty > 0) || !(from >= 0) || !(to >= 0) || model.places[to].kind !== "br") continue;
    const key = from + "|" + to;
    if (!routes.has(key)) routes.set(key, { from, to, lines: [] });
    routes.get(key).lines.push({ sku, qty: hit.qty });
  }
  return Array.from(routes.values());
}

function itemCell(app, hit) {
  const id = app.model.codes.find(hit.code);
  return html`<button class="iv-name" data-do="app.item" data-arg="${hit.code}">${id < 0 ? name(hit.code) : itemTitle(app, id)}${hit.size !== undefined && html`<small data-notr>${[hit.color, hit.size].filter(Boolean).join(" · ")}</small>`}</button>`;
}

function hitRow(app, alert, hit) {
  const number = value => value === null ? html`<span class="iv-nil">—</span>` : comma(value);
  if (alert.k === "sold") return html`<tr><td>${name(placeName(app, hit.store))}</td><td>${itemCell(app, hit)}</td><td class="n strong" data-label="باع اليوم">${number(hit.now)}</td></tr>`;
  return html`
    <tr>
      <td>${name(placeName(app, hit.store))}</td><td>${itemCell(app, hit)}</td>
      <td class="n" data-label="قبل">${number(hit.before)}</td>
      <td class="n strong${hit.now > 0 ? "" : " iv-bad"}" data-label="الآن">${number(hit.now)}</td>
      <td class="n" data-label="المستودع">${number(hit.wh)}</td>
      <td class="iv-do" data-label="المقترح">${hit.qty > 0 ? html`${comma(hit.qty)} من ${name(placeName(app, hit.from))}` : hit.wh === null ? "" : html`<span class="iv-nil">لا يوجد مصدر</span>`}</td>
    </tr>`;
}

function firingCard(app, { alert, hits }) {
  const { open, focus } = app.state.alerts, shown = open[alert.id] ? hits : hits.slice(0, SHOWN), orders = app.source.canSend ? ordersOf(app, hits) : [], total = orders.reduce((sum, o) => sum + o.lines.reduce((n, line) => n + line.qty, 0), 0);
  return html`
    <section class="iv-card iv-order${focus === alert.id ? " iv-focus" : ""}" data-key="${alert.id}" id="${"inv-alert-" + alert.id}">
      <header>
        <h2>${alert.nm ? name(alert.nm) : describe(app, alert)}<small>${alert.nm && html`${describe(app, alert)}. `}ينطبق على ${placesText(hits.length)}</small></h2>
        ${total > 0 && html`<button class="iv-btn" data-do="alerts.send" data-arg="${alert.id}">${icon("truck")}أرسل المقترح (${comma(total)})</button>`}
        <button class="iv-icon" data-do="alerts.edit" data-arg="${alert.id}" aria-label="تعديل التنبيه" data-tip="تعديل التنبيه">${icon("edit")}</button>
      </header>
      <table class="iv-table iv-stack">
        <thead><tr><th>الفرع</th><th>الصنف</th>${alert.k === "sold" ? html`<th class="n">باع اليوم</th>` : html`<th class="n">قبل</th><th class="n">الآن</th><th class="n">المستودع</th><th>المقترح</th>`}</tr></thead>
        <tbody>${shown.map(hit => hitRow(app, alert, hit))}</tbody>
      </table>
      ${hits.length > shown.length && html`<button class="iv-link" data-do="alerts.more" data-arg="${alert.id}">عرض الباقي (${hits.length - shown.length})</button>`}
    </section>`;
}

const quietRow = (app, { alert }) => html`
  <div class="iv-line" data-key="${alert.id}" id="${"inv-alert-" + alert.id}">
    <label class="iv-switch"><input type="checkbox" data-in="alerts.on" data-id="${alert.id}"${alert.on !== 0 && html` checked`} aria-label="تشغيل التنبيه"><i></i></label>
    <div class="iv-name">${alert.nm && html`<b data-notr>${alert.nm}</b> `}${describe(app, alert)}</div>
    <button class="iv-icon" data-do="alerts.edit" data-arg="${alert.id}" aria-label="تعديل التنبيه">${icon("edit")}</button>
  </div>`;

export function view(app) {
  const { alerts, source } = app;
  if (alerts.state === "error") return html`<section class="iv-card"><p class="iv-none">تعذّر تحميل تنبيهاتك. تحقق من الاتصال، وستُعاد المحاولة خلال دقيقة.</p></section>`;
  const all = alerts.list.map(alert => ({ alert, hits: hitsOf(app, alert) })), firing = all.filter(x => x.hits.length).sort((a, b) => b.hits.length - a.hits.length), quiet = all.filter(x => !x.hits.length), hours = source.scheduleNow;
  return html`
    <div class="iv-head">
      ${says(!all.length ? "اكتب الكود والحد، ويصلك إشعار على جوالك لحظة الوصول إليه." : firing.length ? countWord(firing.length, "تنبيه واحد ينطبق الآن", "تنبيهان ينطبقان الآن", "تنبيهات تنطبق الآن", "تنبيهاً تنطبق الآن") + "." : "لا شيء ينطبق الآن.", firing.length ? "09-point" : "02-idle")}
      <button class="iv-btn" data-do="alerts.create">${icon("plus")}تنبيه جديد</button>
    </div>
    ${firing.map(x => firingCard(app, x))}
    ${quiet.length > 0 && html`<section class="iv-card">${quiet.map(x => quietRow(app, x))}</section>`}
    <p class="iv-note">يُفحص كل دقيقة من ${hourText(hours.from)} إلى ${hourText(hours.to)}، ويصلك الإشعار حتى لو كانت المنصة مقفولة. تنبيهاتك لا يراها غيرك.</p>`;
}

/* ───────────── النموذج ───────────── */

let form = null;

const isFull = app => { const full = app.alerts.list.length >= MOST.alerts; if (full) app.toast("وصلت إلى الحد الأقصى: " + MOST.alerts + " تنبيهاً"); return full };
const newForm = codes => ({ id: "", k: "lo", codes: codes || "", any: true, places: [], picks: {}, n: "5", st: "", lv: "c", lvChosen: false, nm: "", on: 1, open: "", error: "", removing: false });
const formOf = a => ({ id: a.id, k: a.k, codes: a.c.join(" "), any: a.br === "*", places: a.br === "*" ? [] : [].concat(a.br), picks: JSON.parse(JSON.stringify(a.cs || {})), n: String(a.n), st: a.st ? String(a.st) : "", lv: a.lv === "s" ? "s" : "c", lvChosen: true, nm: a.nm || "", on: a.on === 0 ? 0 : 1, open: "", error: "", removing: false });

/** كتابة الكود كما هو في البيانات */
function codesOf(app) {
  return parseCodes(form.codes).map(code => { const id = app.model.codes.find(code); return id < 0 ? code : app.model.codes.list[id] }).filter((code, i, all) => all.indexOf(code) === i);
}

/** النموذج ← { alert } جاهز للحفظ، أو { error } */
function read(app) {
  const f = form, codes = codesOf(app), whole = text => { const n = Number(String(text).replace(/[^\d]/g, "") || NaN); return n <= MOST.number ? n : NaN }, limit = f.k === "z" ? 0 : whole(f.n), again = f.k === "lo" && f.st.trim() ? whole(f.st) : 0;
  if (!codes.length) return { error: "اكتب كوداً واحداً على الأقل." };
  if (codes.length > MOST.codes) return { error: "خمسون كوداً على الأكثر في التنبيه الواحد." };
  if (!f.any && !f.places.length) return { error: "اختر فرعاً واحداً على الأقل، أو «أي فرع»." };
  if (limit !== limit || (f.k === "sold" && limit < 1)) return { error: f.k === "sold" ? "اكتب عدد القطع في اليوم." : "اكتب الحد رقماً." };
  if (again !== again || (f.k === "lo" && f.st.trim() && again < 1)) return { error: "اكتب «ذكّرني كلما نقص» رقماً، أو اتركه فارغاً." };
  const alert = { id: f.id || (Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36)).slice(-12), k: f.k, br: f.any ? "*" : f.places.slice(0, MOST.places), c: codes, n: limit, lv: f.lv }, picks = {};
  codes.forEach(code => {
    const pick = f.picks[code] || {}, kept = {};
    ["cl", "z"].forEach(part => { if (pick[part] && pick[part].length) kept[part] = pick[part].slice(0, MOST.picks) });
    if (kept.cl || kept.z) picks[code] = kept;
  });
  if (Object.keys(picks).length) alert.cs = picks;
  if (again) alert.st = again;
  if (f.nm.trim()) alert.nm = f.nm.trim().slice(0, 60);
  if (!f.on) alert.on = 0;
  return { alert };
}

/** الألوان والمقاسات الموجودة لكود */
function variants(app, code) {
  const { model } = app, skus = model.skusOf(model.codes.find(code)).map(sku => model.skuText[sku]), unique = list => Array.from(new Set(list));
  return { cl: unique(skus.map(t => t[1])).sort(), z: unique(skus.map(t => t[2])).sort((a, b) => sizeOrder(a) - sizeOrder(b)) };
}

function codeRow(app, code) {
  const id = app.model.codes.find(code), pick = form.picks[code] || {}, chosen = (pick.cl || []).concat(pick.z || []), open = form.open === code, parts = open ? variants(app, code) : null;
  if (id < 0) return html`<p class="iv-note iv-bad">${name(code)} ليس في بيانات المخزون الآن.</p>`;
  const chips = (part, values) => values.length > 1 && html`<div class="iv-row">${values.map(v => html`<button type="button" class="iv-chip" aria-pressed="${(pick[part] || []).indexOf(v) >= 0}" data-do="alerts.pick" data-arg="${code}|${part}|${v}" data-notr>${v || "—"}</button>`)}</div>`;
  return html`
    <div class="iv-variant" data-key="${code}">
      <div class="iv-line"><div class="iv-name">${itemTitle(app, id)}</div><button type="button" class="iv-link" aria-expanded="${open}" data-do="alerts.variants" data-arg="${code}">${chosen.length ? name(listText(chosen.map(v => v || "—"), 3)) : "كل الألوان والمقاسات"}${icon(open ? "up" : "down")}</button></div>
      ${open && html`${chips("cl", parts.cl)}${chips("z", parts.z)}`}
    </div>`;
}

function formView(app) {
  const f = form, codes = codesOf(app).slice(0, MOST.codes), { alert } = read(app), now = alert && f.k !== "sold" ? estimate(app, alert).length : -1;
  const seg = (action, value, items) => html`<div class="iv-seg" role="group">${items.map(([id, text]) => html`<button type="button" aria-pressed="${value === id}" data-do="${action}" data-arg="${id}">${text}</button>`)}</div>`;
  const number = (field, label, value, hint) => html`<label class="iv-field"><span>${label}</span><input type="text" inputmode="numeric" maxlength="5" data-in="alerts.field" data-id="${field}" value="${value}" placeholder="${hint || ""}"></label>`;
  return html`
    <header><h2>${f.id ? "تعديل التنبيه" : "تنبيه جديد"}</h2><button class="iv-icon" data-do="alerts.close" aria-label="إغلاق">${icon("close")}</button></header>
    ${seg("alerts.kind", f.k, KINDS)}
    <label class="iv-field"><span>الأكواد</span><input type="text" data-focus data-in="alerts.field" data-id="codes" value="${f.codes}" placeholder="41007 31001" dir="ltr" autocomplete="off" maxlength="2100"></label>
    ${codes.map(code => codeRow(app, code))}
    <div class="iv-field"><span>المكان</span><div class="iv-row"><button type="button" class="iv-chip" aria-pressed="${f.any}" data-do="alerts.any">أي فرع</button><button type="button" class="iv-chip" aria-pressed="${!f.any}" data-do="alerts.places">${f.places.length ? name(listText(f.places.map(raw => placeName(app, raw)), 3)) : "فروع أختارها"}${icon("down")}</button></div></div>
    <div class="iv-pair">
      ${f.k !== "z" && number("n", f.k === "sold" ? "القطع في اليوم" : "الحد", f.n)}
      ${f.k === "lo" && number("st", "ذكّرني كلما نقص", f.st, "اختياري")}
    </div>
    <div class="iv-field"><span>يحسب</span>${seg("alerts.level", f.lv, [["c", "الكود كله معاً"], ["s", "كل لون ومقاس وحده"]])}</div>
    <label class="iv-field"><span>اسم يظهر في الإشعار</span><input type="text" data-in="alerts.field" data-id="nm" maxlength="60" value="${f.nm}" placeholder="اختياري"></label>
    ${alert && html`<p class="iv-lead">ينبّهك ${describe(app, alert)}.${now >= 0 && html` <small>${now ? "ينطبق الآن على " + placesText(now) + "." : "لا ينطبق على شيء الآن."}</small>`}</p>`}
    ${f.error && html`<p class="iv-bad" role="alert">${f.error}</p>`}
    <footer>
      <button class="iv-btn" data-do="alerts.save">احفظ</button><button class="iv-btn quiet" data-do="alerts.close">إلغاء</button>
      ${f.id && html`<span class="iv-gap"></span>${f.removing ? html`<button class="iv-btn danger" data-do="alerts.remove">تأكيد الحذف</button>` : html`<button class="iv-link" data-do="alerts.asking">${icon("trash")}حذف التنبيه</button>`}`}
    </footer>`;
}

function openForm(app, codes, alert) { form = alert ? formOf(alert) : newForm(codes); openSheet(() => formView(app)) }

/* ───────────── الأفعال ───────────── */

const change = edit => { edit(form); form.error = ""; redrawSheet() };
const failed = (app, error) => app.toast(error && error.code === "permission-denied" ? "ليس لك صلاحية حفظ التنبيهات" : "تعذّر الحفظ، حاول مرة أخرى");

export const actions = {
  create(app) { if (!isFull(app)) openForm(app) },
  /** من صفحة صنف: النموذج وكوده مكتوب */
  forItem(app, code) { if (!isFull(app)) openForm(app, code) },
  edit(app, id) { openForm(app, "", app.alerts.list.find(a => a.id === id)) },
  more(app, id) { app.state.alerts.open[id] = true; app.redraw() },
  send(app, id) { const alert = app.alerts.list.find(a => a.id === id); confirmOrders(app, ordersOf(app, hitsOf(app, alert))) },
  close() { closeSheet() },

  kind(app, k) { change(f => { f.k = k }) },
  any() { change(f => { f.any = true }) },
  places(app, arg, el) {
    change(f => { f.any = false });
    openPicker(el, { values: () => valuesOf(app, "place"), chosen: () => form.places, change: list => change(f => { f.places = list }) });
  },
  variants(app, code) { change(f => { f.open = f.open === code ? "" : code }) },
  /** اختيار لون أو مقاس بعينه يعني أن المطلوب متابعته وحده */
  pick(app, arg) {
    const [code, part, ...rest] = arg.split("|"), value = rest.join("|");
    change(f => {
      const pick = f.picks[code] = f.picks[code] || {}, list = pick[part] || [];
      pick[part] = list.indexOf(value) >= 0 ? list.filter(v => v !== value) : list.concat(value);
      if (!f.lvChosen) f.lv = Object.keys(f.picks).some(c => (f.picks[c].cl || []).length || (f.picks[c].z || []).length) ? "s" : "c";
    });
  },
  level(app, lv) { change(f => { f.lv = lv; f.lvChosen = true }) },
  asking() { change(f => { f.removing = true }) },

  async save(app) {
    const { alert, error } = read(app);
    if (error) { form.error = error; redrawSheet(); return }
    const list = app.alerts.list.slice(), at = list.findIndex(a => a.id === alert.id);
    if (at >= 0) list[at] = alert; else list.push(alert);
    try { await app.alerts.save(list); closeSheet(); app.toast("حُفظ التنبيه، ويعمل خلال دقيقة أو اثنتين"); app.redraw() } catch (e) { failed(app, e) }
  },
  async remove(app) {
    const { id } = form;
    try { await app.alerts.save(app.alerts.list.filter(a => a.id !== id)); closeSheet(); app.redraw() } catch (e) { failed(app, e) }
  }
};

export const inputs = {
  field(app, value, el) { form[el.getAttribute("data-id")] = value; form.error = ""; redrawSheet() },
  async on(app, checked, el) {
    const id = el.getAttribute("data-id");
    try { await app.alerts.save(app.alerts.list.map(a => { if (a.id !== id) return a; const next = Object.assign({}, a); if (checked) delete next.on; else next.on = 0; return next })) } catch (e) { failed(app, e) }
    app.redraw();
  }
};

export const start = () => ({ open: {}, focus: "" });
