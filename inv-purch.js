/*
  inv-purch.js — المشتريات: لكل مورد ما اشتريناه، وما تحوّل من المستودع إلى الفروع، وما باعته، وما بقي في المستودع وعند الفروع.

  سطر لكل مورد، والضغط عليه يفتح أصنافه بنفس الأعمدة. «اشترينا» و«تحوّل» و«بيع» للفترة المختارة، و«بقي» من لقطة الرصيد الآن.
  البيع في الفترة قد يكون من بضاعة أقدم منها، فالنسبة «بيع من المشترى» تقريب يُقرأ مع الرصيد الباقي. أوامر الشراء من «خطة الشراء».
*/

import { comma, countWord } from "./inv-report.js";
import { codeRows } from "./inv-desk.js";
import { arrow, html, icon, loadingLine, name } from "./inv-ui.js";
import { codeButton, meter, photo, segment, stat } from "./inv-parts.js";

const PERIODS = [["30", "30 يوماً"], ["90", "90 يوماً"], ["y", "هذه السنة"]], PAGE = 40;
const periodOf = id => id === "y" ? { unit: "year", back: 0 } : { days: +id }, periodName = id => PERIODS.find(p => p[0] === id)[1];
const itemsText = n => countWord(n, "صنف واحد", "صنفان", "أصناف", "صنفاً");
const vendorName = (model, id) => model.vendors.list[id] || "بلا مورد";

/** أرقام الفترة لكل مورد أو لكل صنف: Map(رقم ← { bought, moved, sold })، أو null وهي تُحمَّل */
function flows(app, field, vendor) {
  const { model, state } = app, view = { period: periodOf(state.purch.days), compare: "", filters: {} }, only = vendor ? { vendor: [vendor] } : {}, wh = model.warehouseId >= 0 ? model.places[model.warehouseId].raw : "";
  const bought = app.report({ rows: [field], values: ["bought"], only }, view), sold = app.report({ rows: [field], values: ["sold"], branches: true, only }, view);
  const moved = app.report({ rows: [field], values: ["got"], branches: true, only: Object.assign({ from: [wh] }, only) }, view);
  if (!bought || !sold || !moved) return null;
  const by = new Map(), at = id => { if (!by.has(id)) by.set(id, { bought: 0, moved: 0, sold: 0 }); return by.get(id) };
  bought.rows.forEach(row => { at(row.ids[0]).bought = row.v[0] || 0 });
  moved.rows.forEach(row => { at(row.ids[0]).moved = row.v[0] || 0 });
  sold.rows.forEach(row => { at(row.ids[0]).sold = row.v[0] || 0 });
  return by;
}

/** رصيد الآن لكل مورد: Map(مورد ← { wh, br, codes }) */
function stockByVendor(app) {
  const { model, desk } = app, by = new Map();
  for (const row of codeRows(model, desk)) { const v = by.get(row.vendor) || { wh: 0, br: 0, codes: 0 }; v.wh += row.wh; v.br += row.br; v.codes++; by.set(row.vendor, v) }
  return by;
}

const rate = (sold, bought) => bought > 0 ? Math.min(1, sold / bought) : 0;
const rateText = (sold, bought) => bought > 0 ? Math.round(sold / bought * 100) + "%" : "—";
const cell = (label, value, cls) => html`<span data-label="${label}" class="${cls || ""}">${value}</span>`;

const header = html`<div class="ivd-pu names"><span></span><span>اشترينا</span><span>تحوّل للفروع</span><span>باعته الفروع</span><span>بيع من المشترى</span><span>في المستودع</span><span>عند الفروع</span></div>`;

function line(key, what, f, stock, action, arg) {
  return html`
    <div class="ivd-pu" data-key="${key}">
      <span class="ivd-pile-what">${what}</span>
      ${cell("اشترينا", f ? comma(f.bought) : loadingLine("44px", "16px"), "ivd-strong")}
      ${cell("تحوّل للفروع", f ? comma(f.moved) : loadingLine("44px", "16px"))}
      ${cell("باعته الفروع", f ? comma(f.sold) : loadingLine("44px", "16px"))}
      <span class="ivd-val" data-label="بيع من المشترى">${f ? html`${meter(rate(f.sold, f.bought), f.bought > 0 && f.sold / f.bought >= .6 ? "good" : "")}<b>${rateText(f.sold, f.bought)}</b>` : ""}</span>
      ${cell("في المستودع", comma(stock.wh), stock.wh > 0 ? "" : "iv-mut")}
      ${cell("عند الفروع", comma(stock.br), stock.br > 0 ? "" : "iv-mut")}
      ${action && html`<button class="iv-icon ivd-go" data-do="${action}" data-arg="${arg}" aria-label="افتح">${arrow("next")}</button>`}
    </div>`;
}

function totals(app, list, period) {
  const sum = key => list.reduce((n, x) => n + (x.f ? x.f[key] : 0), 0), ready = list.every(x => x.f), bought = sum("bought"), moved = sum("moved"), sold = sum("sold"), wh = list.reduce((n, x) => n + x.stock.wh, 0), br = list.reduce((n, x) => n + x.stock.br, 0);
  const number = value => ready ? comma(value) : loadingLine("80px", "26px");
  return html`
    <div class="ivd-stats">
      ${html`<div class="ivd-stat main"><small>اشترينا</small><strong>${number(bought)}</strong><em>قطعة في ${period}</em></div>`}
      ${stat("تحوّل من المستودع للفروع", number(moved), "في " + period)}
      ${stat("باعته الفروع", number(sold), ready && bought > 0 ? rateText(sold, bought) + " من المشترى في الفترة" : "بعد المرتجع")}
      ${stat("بقي في المستودع", comma(wh), "الآن")}
      ${stat("بقي عند الفروع", comma(br), "الآن")}
    </div>`;
}

function vendorsView(app) {
  const { model, state } = app, s = state.purch, by = flows(app, "vendor", ""), stock = stockByVendor(app), ids = new Set(stock.keys());
  if (by) by.forEach((f, id) => ids.add(id));
  const list = Array.from(ids).map(id => ({ id, f: by ? by.get(id) || { bought: 0, moved: 0, sold: 0 } : null, stock: stock.get(id) || { wh: 0, br: 0, codes: 0 } })).filter(x => x.stock.wh + x.stock.br > 0 || (x.f && x.f.bought + x.f.sold > 0)).sort((a, b) => (b.f ? b.f.bought : 0) - (a.f ? a.f.bought : 0) || b.stock.wh - a.stock.wh);
  return html`
    <section class="ivd-title"><h1>المشتريات: ${countWord(list.length, "مورد واحد", "موردان", "موردين", "مورداً")}</h1><p>لكل مورد: ما اشتريناه، وما خرج من المستودع للفروع، وما بيع، وما بقي. اضغط على المورد لترى أصنافه.</p></section>
    <div class="ivd-tools">${segment("purch.days", PERIODS, s.days, "الفترة")}<button class="iv-btn quiet small" data-do="app.page" data-arg="buying">${icon("cart")}خطة الشراء وأوامره</button></div>
    ${totals(app, list, periodName(s.days))}
    <section class="iv-card ivd-pile-list">${header}
      ${list.map(x => line(x.id, html`<button class="ivd-code" data-do="purch.vendor" data-arg="${vendorName(model, x.id)}"><b>${name(vendorName(model, x.id))}</b><span>${itemsText(x.stock.codes)}</span></button>`, x.f, x.stock, "purch.vendor", vendorName(model, x.id)))}
    </section>`;
}

function vendorView(app) {
  const { model, desk, state } = app, s = state.purch, by = flows(app, "item", s.vendor);
  const list = codeRows(model, desk).filter(row => vendorName(model, row.vendor) === s.vendor).map(row => ({ id: row.code, f: by ? by.get(row.code) || { bought: 0, moved: 0, sold: 0 } : null, stock: { wh: row.wh, br: row.br } })).sort((a, b) => (b.f ? b.f.bought : 0) - (a.f ? a.f.bought : 0) || b.stock.wh - a.stock.wh), shown = list.slice(0, s.shown);
  return html`
    <button class="iv-link ivd-back" data-do="purch.vendor" data-arg="">${arrow("back")} كل الموردين</button>
    <section class="ivd-title"><h1>${name(s.vendor)}: ${itemsText(list.length)}</h1><p>الأكثر شراءً في الفترة أولاً. اضغط على الصنف لترى حركته في كل فرع.</p></section>
    <div class="ivd-tools">${segment("purch.days", PERIODS, s.days, "الفترة")}</div>
    ${totals(app, list, periodName(s.days))}
    <section class="iv-card ivd-pile-list">${header}
      ${shown.map(x => line(x.id, html`${photo(app, x.id)}${codeButton(app, x.id)}`, x.f, x.stock))}
      ${list.length > shown.length && html`<button class="iv-link ivd-more" data-do="purch.more">عرض ${comma(Math.min(PAGE, list.length - shown.length))} أخرى (بقي ${comma(list.length - shown.length)})</button>`}
    </section>`;
}

export const view = app => app.state.purch.vendor ? vendorView(app) : vendorsView(app);

export const actions = {
  days(app, id) { app.state.purch.days = id; app.redraw() },
  vendor(app, value) { Object.assign(app.state.purch, { vendor: value, shown: PAGE }); app.redraw(); window.scrollTo(0, 0) },
  more(app) { app.state.purch.shown += PAGE; app.redraw() }
};

export const inputs = {};

export const start = () => ({ days: "90", vendor: "", shown: PAGE });
