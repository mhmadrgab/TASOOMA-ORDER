/*
  inv-buying-page.js — الشراء: ماذا نطلب من الموردين، ومتى، وكم من كل مقاس. وملف إكسل جاهز لأمر الشراء.
*/

import { buyingPlan, firstToEnd, seasonDays, SLOW_MONTH, URGENCY } from "./inv-buying.js";
import { monthOf, monthsBetween } from "./inv-model.js";
import { dayLabel, sizeOrder } from "./inv-query.js";
import { cellText, comma, countWord, filterIds } from "./inv-report.js";
import { html, icon, loadingLine, name, saveFile } from "./inv-ui.js";
import { itemTitle, photo, says } from "./inv-parts.js";

const PAGE = 30;
const LEADS = [7, 14, 20, 30, 45, 60, 90, 120], STOCKS = [30, 45, 60, 90, 120, 180];

const daysOf = app => ({ lead: app.state.buying.lead || app.rules.lead, stock: app.state.buying.stock || app.rules.stock });

/** خطة الشراء، أو null وشهور موسم العام الماضي تُحمَّل */
export function buyingNow(app, days) {
  const { model, rules, source } = app, { lead, stock } = days || { lead: rules.lead, stock: rules.stock }, season = seasonDays(model, rules, lead + stock);
  if (!source.ensure(monthsBetween(season.from, season.to).filter(ym => ym <= monthOf(model.today)).map(ym => "d" + ym))) return null;
  return buyingPlan(model, rules, lead, stock);
}

/** فلاتر الشريط التي تخص الصنف نفسه */
export function passesItem(model, filters) {
  const ids = filterIds(model, filters), has = (field, id) => !ids[field] || ids[field].indexOf(id) >= 0;
  return code => { const info = model.info[code] || {}; return has("item", code) && has("vendor", model.vendorOf(code)) && has("dept", info.dept) && has("cls", info.cls) };
}

function visible(app, plan) {
  const pass = passesItem(app.model, app.view.filters);
  return plan.list.filter(item => pass(item.code));
}

const pieces = n => countWord(n, "قطعة واحدة", "قطعتان", "قطع", "قطعة");
const sum = (list, field) => list.reduce((total, item) => total + item[field], 0);
const itemsText = n => countWord(n, "صنف واحد", "صنفان", "أصناف", "صنفاً");

function sentence(list, now, soon, late) {
  if (!list.length) return "رصيد الشركة يكفي، ولا شيء يحتاج شراء الآن.";
  const parts = [now.length && itemsText(now.length) + " وقت طلبها الآن (" + pieces(sum(now, "qty")) + ")", soon.length && itemsText(soon.length) + " خلال شهر (" + pieces(sum(soon, "qty")) + ")", late.length && itemsText(late.length) + " ينفد منها مقاس قبل وصول بضاعة جديدة (" + pieces(sum(late, "qty")) + ")"].filter(Boolean);
  return parts.length ? parts.join("، و") + "." : "لا شيء عاجل. " + itemsText(list.length) + " تحتاج تكملة أو طلباً لاحقاً.";
}

const choice = (field, value, options) => html`<select data-in="buying.days" data-id="${field}" aria-label="${field === "lead" ? "مدة الوصول" : "مدة التغطية"}">${(options.indexOf(value) < 0 ? options.concat(value).sort((a, b) => a - b) : options).map(n => html`<option value="${n}"${n === value && html` selected`}>${countWord(n, "يوم", "يومين", "أيام", "يوماً")}</option>`)}</select>`;

function sizesRow(app, item) {
  const { model } = app, sizes = item.sizes.slice().sort((a, b) => model.sku.color[a.sku] - model.sku.color[b.sku] || sizeOrder(model.skuText[a.sku][2]) - sizeOrder(model.skuText[b.sku][2])), byColor = new Map();
  sizes.forEach(size => { const color = model.sku.color[size.sku]; if (!byColor.has(color)) byColor.set(color, []); byColor.get(color).push(size) });
  return html`<tr class="iv-more" data-key="${"m" + item.code}"><td colspan="6">${Array.from(byColor, ([color, list]) => html`
    <div class="iv-buy-color"><b data-notr>${model.colors.list[color] || "—"}</b>
      <div class="iv-sizes"><div class="iv-size names">${["", "الرصيد", "يُشترى"].map(text => html`<span>${text}</span>`)}</div>${list.map(size => html`<div class="iv-size${size.qty ? "" : " off"}" data-key="${size.sku}"><b data-notr>${model.skuText[size.sku][2] || "—"}</b><span class="${size.on > 0 ? "" : "iv-bad"}">${comma(size.on)}</span><strong>${comma(size.qty)}</strong></div>`)}</div>
    </div>`)}<button class="iv-link" data-do="app.item" data-arg="${model.codes.list[item.code]}">افتح صفحة الصنف</button></td></tr>`;
}

export function view(app) {
  const { state, model } = app, days = daysOf(app), plan = buyingNow(app, days);
  if (!plan) return html`<section class="iv-card">${Array.from({ length: 8 }, () => html`<div class="iv-line">${loadingLine("100%", "34px")}</div>`)}</section>`;
  const all = visible(app, plan), of = id => all.filter(item => item.urgency === id), wanted = URGENCY.find(u => u.id === state.buying.urgency && of(u.id).length) || URGENCY.find(u => of(u.id).length) || URGENCY[0], list = of(wanted.id), shown = list.slice(0, state.buying.shown);
  const dueText = item => { const day = item.urgency === "sizes" ? item.sizeBy : item.orderBy; return day === null ? html`<span class="iv-nil">—</span>` : day <= model.today ? html`<b class="iv-bad">الآن</b>` : dayLabel(day) };
  return html`
    ${says(sentence(all, of("now"), of("soon"), of("sizes").filter(item => item.late)), of("now").length ? "09-point" : "05-found", state.asked)}
    <div class="iv-row iv-assume"><span>تصل البضاعة بعد</span>${choice("lead", days.lead, LEADS)}<span>وتكفي</span>${choice("stock", days.stock, STOCKS)}
      <small>${plan.season.known ? "محسوب بمعدل البيع الحالي وموسم نفس الأيام من العام الماضي" : "محسوب بمعدل البيع الحالي، فمبيعات نفس الأيام من العام الماضي غير مكتملة"}</small></div>
    <section class="iv-card flush">
      <header class="iv-bar-head"><div class="iv-seg" role="group" aria-label="الأولوية">${URGENCY.map(u => html`<button aria-pressed="${u === wanted}" data-tip="${u.about}" data-do="buying.urgency" data-arg="${u.id}">${u.text} <small>${of(u.id).length}</small></button>`)}</div>
        <button class="iv-icon wide" data-do="buying.excel"${!list.length && html` disabled`}>${icon("excel")}<span>إكسل</span></button></header>
      <table class="iv-table iv-stack iv-buying">
        <thead><tr><th>الصنف</th><th class="n">رصيد الشركة</th><th class="n">يباع يومياً</th><th>ينفد</th><th>اطلبه قبل</th><th class="n">الكمية</th></tr></thead>
        <tbody>${shown.map(item => { const open = !!state.buying.open[item.code]; return html`
          <tr data-key="${item.code}" data-do="buying.open" data-arg="${item.code}" aria-expanded="${open}">
            <td><button class="iv-name">${photo(app, item.code)}<span>${itemTitle(app, item.code)}${item.vendor >= 0 && html`<small>${name(model.vendors.list[item.vendor])}</small>`}</span></button></td>
            <td class="n" data-label="الرصيد">${comma(item.on)}</td>
            <td class="n" data-label="يباع يومياً">${cellText(item.rate, "dec")}</td>
            <td data-label="ينفد">${item.urgency === "sizes" ? sizesEnding(model, item) : endText(model, item)}</td>
            <td data-label="اطلبه قبل">${dueText(item)}</td>
            <td class="n strong" data-label="الكمية">${comma(item.qty)}${item.ordered > 0 && html`<small>مطلوب بالفعل ${comma(item.ordered)}</small>`}</td>
          </tr>${open && sizesRow(app, item)}` })}</tbody>
        ${list.length > 1 && html`<tfoot><tr><td colspan="5">${itemsText(list.length)}</td><td class="n" data-label="الكمية">${comma(sum(list, "qty"))}</td></tr></tfoot>`}
      </table>
      ${!list.length && html`<p class="iv-none iv-pad">لا أصناف بهذه الاختيارات.</p>`}
      <p class="iv-note iv-foot">رصيد الشركة = المستودع والفروع وما في الطريق. صنف يبيع أقل من ${SLOW_MONTH} قطع في الشهر لا يُقترح شراؤه.</p>
      ${list.length > shown.length && html`<footer><button class="iv-link" data-do="buying.more">عرض المزيد (${comma(list.length - shown.length)})</button></footer>`}
    </section>`;
}

const endText = (model, item) => item.on <= 0 ? html`<b class="iv-bad">نفد</b>` : dayLabel(item.ends) + (item.days > 300 ? " (بعد سنة تقريباً)" : "");
/** صنف رصيده كافٍ: أول مقاسات تنفد منه */
function sizesEnding(model, item) {
  const out = firstToEnd(item).filter(size => size.qty > 0), listed = at => Array.from(new Set(out.map(size => model.skuText[size.sku][at]).filter(Boolean))).slice(0, at === 2 ? 4 : 2), sizes = listed(2), colors = listed(1);
  return sizes.length ? html`<span>مقاس ${name(sizes.join("، "))}</span>` : colors.length ? html`<span>لون ${name(colors.join("، "))}</span>` : html`<span class="iv-nil">—</span>`;
}

/* ───────────── إكسل: أعمدة أمر الشراء ───────────── */

function saveBuying(app, list, title) {
  const { model } = app, days = daysOf(app), lines = [], order = (a, b) => sizeOrder(model.skuText[a.sku][2]) - sizeOrder(model.skuText[b.sku][2]);
  list.slice().sort((a, b) => a.vendor - b.vendor).forEach(item => item.sizes.filter(size => size.qty > 0).sort(order).forEach(size => { const [code, color, text] = model.skuText[size.sku]; lines.push([model.barcodes.get(size.sku) || "", code, color, text, size.qty, model.nameOf(item.code), item.vendor >= 0 ? model.vendors.list[item.vendor] : "", size.on]) }));
  const blob = app.ctx.xlsx([
    { name: "Items", rows: [["UPC", "DESCRIPTION2", "ATTRIBUTE", "ITEM_SIZE", "QTY", "Description1", "VENDOR", "ON_HAND"]].concat(lines), w: [17, 16, 14, 11, 9, 30, 24, 11] },
    { name: "عن الملف", rtl: true, w: [26, 60], rows: [["القائمة", title], ["تصل البضاعة بعد (يوم)", days.lead], ["وتكفي (يوم)", days.stock], ["عدد الأصناف", list.length], ["عدد القطع", sum(list, "qty")]] }
  ]);
  saveFile(blob, "buying-" + new Date().toISOString().slice(0, 10) + ".xlsx");
}

export const actions = {
  urgency(app, id) { Object.assign(app.state.buying, { urgency: id, shown: PAGE }); app.redraw() },
  open(app, code) { const { open } = app.state.buying; open[code] = !open[code]; app.redraw() },
  more(app) { app.state.buying.shown += PAGE; app.redraw() },
  excel(app) {
    const plan = buyingNow(app, daysOf(app));
    if (!plan) return;
    const all = visible(app, plan), wanted = URGENCY.find(u => u.id === app.state.buying.urgency && all.some(x => x.urgency === u.id)) || URGENCY.find(u => all.some(x => x.urgency === u.id));
    if (wanted) saveBuying(app, all.filter(item => item.urgency === wanted.id), wanted.text);
  }
};
export const inputs = { days(app, value, el) { app.state.buying[el.getAttribute("data-id")] = Number(value); app.redraw() } };
export const start = () => ({ urgency: "", open: {}, shown: PAGE, lead: 0, stock: 0 });
