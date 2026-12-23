/*
  inv-why-page.js — لماذا تغيّرت المبيعات؟ الفرق كله مقسوماً على أسبابه، ثم ما رفعه وما خفضه.
*/

import { lastFullDay } from "./inv-query.js";
import { asName, bigText, change, changeText, compareShort, periodRange, periodText, textOf } from "./inv-report.js";
import { html, loadingLine, name } from "./inv-ui.js";
import { itemTitle, says } from "./inv-parts.js";
import { labelOf } from "./inv-query.js";
import { movers, splitByPrice, splitBySource, whySentence } from "./inv-why.js";

const BY = [["place", "الفروع"], ["item", "الأصناف"], ["dept", "الأقسام"], ["vendor", "الموردون"], ["size", "المقاسات"]];
const MOST = 7;

/** المقارنة هي السؤال نفسه: بلا مقارنة مختارة نقارن بالعام الماضي */
const comparedView = app => Object.assign({}, app.view, { compare: app.view.compare || "year" });

const signed = (value, unit) => { const text = bigText(Math.abs(value), unit); return html`<span class="iv-signed ${value < 0 ? "less" : "more"}"><bdi dir="ltr">${value < 0 ? "−" : "+"}${text.number}</bdi>${text.word && html` <small>${text.word}</small>`}</span>` };

/** شريط من خط المنتصف: الزيادة في جهة والنقص في الأخرى. whole = كل السطور في جهة واحدة، فيأخذ العرض كله */
const gainBar = (share, whole) => html`<i class="iv-gain ${share < 0 ? "less" : "more"}${whole ? " whole" : ""}"><i style="width:${Math.max(1, Math.round(Math.abs(share) * (whole ? 100 : 50)))}%"></i></i>`;

function sourcesCard(split, unit) {
  const most = Math.max(...split.parts.map(p => Math.abs(p.gain)), 1);
  return html`<section class="iv-card"><h2>من أين جاء الفرق؟</h2><div class="iv-rows">${split.parts.map(p => { const rate = p.was >= 1 ? change(p.now, p.was) : null; return html`<div class="iv-why" data-key="${p.id}"><span>${p.text}</span>${gainBar(p.gain / most)}${signed(p.gain, unit)}<em>${rate !== null && p.id !== "opened" && changeText(rate)}</em></div>` })}</div></section>`;
}

/** بالريال فقط: هل بعنا قطعاً أكثر أم بسعر أعلى؟ */
function priceCard(app, view) {
  const result = app.report({ rows: [], values: ["amt", "gross", "ret"] }, view);
  if (!result || !result.total.was || result.total.was.some(x => x === null)) return "";
  const { v, was } = result.total, split = splitByPrice({ amt: { now: v[0], was: was[0] }, pieces: { now: v[1] - v[2], was: was[1] - was[2] } });
  if (!split) return "";
  const most = Math.max(Math.abs(split.volume), Math.abs(split.price), 1), rows = [["عدد القطع", split.volume, changeText(change(v[1] - v[2], was[1] - was[2]))], ["سعر القطعة", split.price, changeText(change(split.priceNow, split.priceWas))]];
  return html`<section class="iv-card"><h2>قطع أكثر أم سعر أعلى؟</h2><div class="iv-rows">${rows.map(([text, gain, rate]) => html`<div class="iv-why"><span>${text}</span>${gainBar(gain / most)}${signed(gain, "sar")}<em>${rate}</em></div>`)}</div><p class="iv-note">متوسط سعر القطعة ${Math.round(split.priceNow)} ريالاً، وكان ${Math.round(split.priceWas)}.</p></section>`;
}

function moversCard(app, title, rows, field, unit) {
  const most = rows.length ? Math.abs(rows[0].gain) : 1;
  return html`<section class="iv-card"><h2>${title}</h2><div class="iv-rows">${rows.map(row => html`<button class="iv-why" data-key="${row.id}" data-do="why.open" data-arg="${field}|${row.id}"><span class="iv-name">${field === "item" ? itemTitle(app, row.id) : name(labelOf(app.model, field, row.id))}</span>${gainBar(row.gain / most, true)}${signed(row.gain, unit)}<em>${row.was > 0 ? changeText(change(Math.max(0, row.now), row.was) || 0) : "جديد"}</em></button>`)}${!rows.length && html`<p class="iv-none">لا شيء.</p>`}</div></section>`;
}

export function view(app) {
  const { model } = app, view = comparedView(app), money = app.source.canMoney && !(view.filters.size || []).length, id = money ? "amt" : "sold", unit = money ? "sar" : "pcs", field = BY.some(([f]) => f === app.state.why.by) ? app.state.why.by : "place";
  const result = app.report({ rows: ["place"], values: [id], ended: true }, view), detail = app.report({ rows: [field], values: [field === "size" ? "sold" : id], ended: true }, view), detailUnit = field === "size" ? "pcs" : unit;
  if (!result) return html`<section class="iv-card">${Array.from({ length: 6 }, () => html`<div class="iv-line">${loadingLine("100%", "26px")}</div>`)}</section>`;
  const split = splitBySource(model, result), one = (view.filters.place || []).length === 1, period = periodText(view.period, periodRange(view.period, model.today, lastFullDay(model)));
  if (!split) return html`${says("لا تكفي البيانات لمقارنة " + period + " بالفترة التي قبلها.", "06-confused", app.state.asked)}<section class="iv-card"><p class="iv-none">اختر فترة أحدث أو مقارنة أخرى من الشريط أعلى الصفحة.</p></section>`;
  const list = detail && detail.total.was ? movers(detail, MOST) : null;
  return html`
    ${says((one ? asName(labelOf(model, "place", result.rows[0] ? result.rows[0].ids[0] : -1)) + ": " : "") + whySentence(split, unit, compareShort(view.compare)), split.gain < 0 ? "09-point" : "05-found", app.state.asked)}
    <div class="iv-cols even">
      ${!one && sourcesCard(split, unit)}
      ${money && priceCard(app, view)}
    </div>
    <div class="iv-seg wide" role="group" aria-label="قسّم حسب">${BY.filter(([f]) => !one || f !== "place").map(([f, text]) => html`<button aria-pressed="${f === field}" data-do="why.by" data-arg="${f}">${text}</button>`)}</div>
    ${list ? html`<div class="iv-cols even">${moversCard(app, detailUnit === "pcs" ? "رفع القطع المباعة" : "رفع المبيعات", list.up, field, detailUnit)}${moversCard(app, detailUnit === "pcs" ? "خفض القطع المباعة" : "خفض المبيعات", list.down, field, detailUnit)}</div>` : html`<section class="iv-card">${loadingLine("100%", "180px")}</section>`}`;
}

export const actions = {
  by(app, field) { app.state.why = { by: field }; app.redraw() },
  /** الصنف يفتح صفحته، والفرع صفحته، وغيرهما يصير فلتراً فيُسأل السؤال نفسه عنه وحده */
  open(app, arg) {
    const [field, id] = arg.split("|"), text = textOf(app.model, field, Number(id));
    if (field === "item") return app.openItem(text);
    app.setFilter(field, [text]);
    app.state.why = { by: field === "item" ? "place" : "item" }; app.redraw();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};
export const start = () => ({ by: "item" });
