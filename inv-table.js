/*
  inv-table.js — جدول أي تقرير، ورسمه لو كان بالزمن، وملف الإكسل، وصفحة الطباعة. كلها من نفس النتيجة.
*/

import { barCell, columnChart, legend, lineChart, tipText } from "./inv-chart.js";
import { FIELDS, hasData, labelOf, MEASURES } from "./inv-query.js";
import { cellText, change, changeText, comma, compareName, countWord, headline } from "./inv-report.js";
import { draw, html, icon, rich, saveFile } from "./inv-ui.js";
import { itemTitle, photo } from "./inv-parts.js";

const MOST_COLUMNS = 40, PRINTED = 600;

/* ───────────── الخانات ───────────── */

function dimension(app, field, id, plain) {
  if (field === "item") return plain ? html`<span data-notr>${labelOf(app.model, field, id)} ${app.model.nameOf(id)}</span>` : html`<span class="iv-name">${photo(app, id)}${itemTitle(app, id)}</span>`;
  const text = labelOf(app.model, field, id);
  return FIELDS[field].time || FIELDS[field].said || field === "cover" ? text : html`<span data-notr>${text}</span>`;
}

function numberCell(measure, value, was) {
  const unit = MEASURES[measure].unit, rate = was === undefined ? null : change(value, was);
  if (value === null || value === undefined) return html`<span class="iv-nil">—</span>`;
  if (!value) return html`<span class="iv-nil">${cellText(0, unit)}</span>`;
  return html`${cellText(value, unit)}${rate !== null && html` <small class="iv-delta ${rate < 0 ? "less" : "more"}">${changeText(rate)}</small>`}`;
}

/** الريال والقطع والأيام تُكتب مرة في رأس العمود، لا بجانب كل رقم */
const unitNote = id => MEASURES[id].unit === "days" ? "يوم" : MEASURES[id].unit === "sar" && !/ريال/.test(MEASURES[id].short) ? "ريال" : "";

/* ───────────── الجدول ───────────── */

function sortable(sort, key, label, extra) {
  const on = sort.by === key;
  return html`<button data-do="report.sort" data-arg="${key}">${label}${extra && html` <small>${extra}</small>`}${on && icon(sort.down ? "down" : "up")}</button>`;
}
const ariaSort = (sort, key) => sort.by === key ? sort.down ? "descending" : "ascending" : "none";

/** تقرير «أعلى 10» يعرض بعض السطور وإجماليه للكل: يُقال ذلك في اسم السطر حتى لا يُظن مجموع المعروض */
const totalLabel = result => result.found > result.rows.length ? html`الإجمالي الكلي <small>(${countWord(result.found, "سطر واحد", "سطران", "سطور", "سطراً")})</small>` : "الإجمالي";

/** options: { sort, shown, plain } plain = للطباعة: بلا أزرار ولا أشرطة */
export function reportTable(app, spec, result, options) {
  return spec.cols ? crossTable(app, spec, result, options) : flatTable(app, spec, result, options);
}

function flatTable(app, spec, result, { sort, shown, plain }) {
  const rows = result.rows.slice(0, shown), main = typeof sort.by === "number" ? sort.by : 0, bars = !plain && spec.chart === "bars", most = bars ? Math.max(0, ...result.rows.map(row => row.v[main] === Infinity ? 0 : row.v[main] || 0)) : 0;
  const head = (key, label, extra) => plain ? label : sortable(sort, key, label, extra);
  return html`
    <table class="iv-table${bars ? " bars" : ""}">
      <thead><tr>${spec.rows.map((field, i) => html`<th aria-sort="${i ? "none" : ariaSort(sort, "name")}">${i ? FIELDS[field].name : head("name", FIELDS[field].name)}</th>`)}${spec.values.map((id, i) => html`<th class="n" aria-sort="${ariaSort(sort, i)}">${head(i, MEASURES[id].short, unitNote(id))}</th>${bars && i === main && html`<th class="iv-barcol"></th>`}`)}</tr></thead>
      <tbody>${rows.map(row => html`
        <tr data-key="${row.ids.join("-")}"${!plain && html` data-do="report.drill" data-arg="${row.ids.join("-")}"`}>
          ${spec.rows.map((field, i) => html`<td>${dimension(app, field, row.ids[i], plain)}</td>`)}
          ${spec.values.map((id, i) => html`<td class="n${i === main ? " strong" : ""}" data-label="${MEASURES[id].short}">${numberCell(id, row.v[i], i === main && row.was ? row.was[i] : undefined)}</td>${bars && i === main && html`<td class="iv-barcol">${barCell(most ? (row.v[i] === Infinity ? 1 : (row.v[i] || 0) / most) : 0)}</td>`}`)}
        </tr>`)}</tbody>
      ${result.rows.length > 1 && html`<tfoot><tr><td colspan="${spec.rows.length}">${totalLabel(result)}</td>${spec.values.map((id, i) => html`<td class="n" data-label="${MEASURES[id].short}">${numberCell(id, result.total.v[i], i === main && result.total.was ? result.total.was[i] : undefined)}</td>${bars && i === main && html`<td class="iv-barcol"></td>`}`)}</tr></tfoot>`}
    </table>`;
}

function crossTable(app, spec, result, { sort, shown, plain }) {
  const cols = result.cols.slice(0, MOST_COLUMNS), id = spec.values[0], most = Math.max(1, ...result.rows.map(row => Math.max(0, ...cols.map(col => { const cell = row.cells.get(col.id); return cell && cell.v[0] !== Infinity ? cell.v[0] || 0 : 0 }))));
  const heat = value => plain || !value || value === Infinity ? "" : html` style="--heat:${Math.round(Math.sqrt(Math.min(1, value / most)) * 46)}%"`;
  return html`
    <table class="iv-table iv-cross">
      <thead><tr>${spec.rows.map((field, i) => html`<th>${i || plain ? FIELDS[field].name : sortable(sort, "name", FIELDS[field].name)}</th>`)}<th class="n" aria-sort="${ariaSort(sort, 0)}">${plain ? "الإجمالي" : sortable(sort, 0, "الإجمالي")}</th>${cols.map(col => html`<th class="n">${dimension(app, spec.cols, col.id, true)}</th>`)}</tr></thead>
      <tbody>${result.rows.slice(0, shown).map(row => html`
        <tr data-key="${row.ids.join("-")}"${!plain && html` data-do="report.drill" data-arg="${row.ids.join("-")}"`}>
          ${spec.rows.map((field, i) => html`<td>${dimension(app, field, row.ids[i], plain)}</td>`)}
          <td class="n strong">${numberCell(id, row.v[0])}</td>
          ${cols.map(col => { const cell = row.cells.get(col.id), value = cell ? cell.v[0] : 0; return html`<td class="n iv-heat"${heat(value)}>${value ? cellText(value, MEASURES[id].unit) : html`<span class="iv-nil">·</span>`}</td>` })}
        </tr>`)}</tbody>
      <tfoot><tr><td colspan="${spec.rows.length}">${totalLabel(result)}</td><td class="n">${numberCell(id, result.total.v[0])}</td>${cols.map(col => html`<td class="n">${cellText(col.v[0], MEASURES[id].unit)}</td>`)}</tr></tfoot>
    </table>`;
}

/* ───────────── الرسم فوق الجدول ───────────── */

/** نقاط الرسم. الزمن بلا فجوات: يوم أو شهر بلا بيع يظهر صفراً، وما لم تصل بياناته يبقى فارغاً */
export function reportChart(app, spec, result, room) {
  if (spec.cols || spec.rows.length !== 1 || (spec.chart !== "line" && spec.chart !== "columns") || result.rows.length < 2) return "";
  const field = spec.rows[0], id = spec.values[0], unit = MEASURES[id].unit, byId = new Map(result.rows.map(row => [row.ids[0], row])), known = result.rows.map(row => row.ids[0]), timed = FIELDS[field].time && field !== "weekday";
  const ids = timed ? Array.from({ length: Math.max(...known) - Math.min(...known) + 1 }, (x, i) => Math.min(...known) + i) : field === "weekday" || field === "hour" ? known.sort((a, b) => a - b) : known.slice(0, 24);
  const compared = !!result.past && result.rows.some(row => row.was && row.was[0]), short = compared ? compareName(result.query.compare) : "";
  const finite = value => value === null || value === undefined || !isFinite(value) ? null : value;
  const points = ids.map(x => { const row = byId.get(x), now = row ? finite(row.v[0]) : hasData(app.model, id, field, x) ? 0 : null, was = compared ? row && row.was ? finite(row.was[0]) : 0 : null, label = labelOf(app.model, field, x); return { label, now, was, tip: tipText(label, [["", now, unit], [short, was, unit]]) } });
  return html`<div class="iv-figure">${compared && legend(MEASURES[id].short, short)}${spec.chart === "line" ? lineChart(points, unit, room) : columnChart(points, unit, room)}</div>`;
}

/* ───────────── إكسل ───────────── */

const raw = value => value === null || value === undefined ? "" : value === Infinity ? "لا يُباع" : Math.round(value * 1000) / 1000;

function sheetRows(app, spec, result) {
  const { model } = app, dims = spec.rows.reduce((list, field) => list.concat(field === "item" ? ["الكود", "اسم الصنف"] : [FIELDS[field].name]), []);
  const names = row => spec.rows.reduce((list, field, i) => list.concat(field === "item" ? [model.codes.list[row.ids[i]], model.nameOf(row.ids[i])] : [labelOf(model, field, row.ids[i])]), []);
  if (spec.cols) return [dims.concat(["الإجمالي"], result.cols.map(col => labelOf(model, spec.cols, col.id)))].concat(result.rows.map(row => names(row).concat([raw(row.v[0])], result.cols.map(col => { const cell = row.cells.get(col.id); return cell ? raw(cell.v[0]) : "" }))));
  const compared = !!result.past, head = spec.values.reduce((list, id) => list.concat([MEASURES[id].name], compared && MEASURES[id].period === "range" ? [MEASURES[id].short + " " + compareName(result.query.compare)] : []), []);
  return [dims.concat(head)].concat(result.rows.map(row => names(row).concat(spec.values.reduce((list, id, i) => list.concat([raw(row.v[i])], compared && MEASURES[id].period === "range" ? [row.was ? raw(row.was[i]) : ""] : []), []))));
}

/** about = [[عنوان، قيمة]] في ورقة ثانية: الفترة والفلاتر ومتى قُرئت البيانات */
export function saveExcel(app, title, spec, result, about) {
  const clean = text => text.replace(/[\\/?*[\]:؟]/g, " ").replace(/\s+/g, " ").trim(), rows = sheetRows(app, spec, result);
  const blob = app.ctx.xlsx([{ name: clean(title).slice(0, 30) || "التقرير", rtl: true, rows, w: rows[0].map((x, i) => i === 0 ? 14 : i < spec.rows.length + 1 ? 26 : 16) }, { name: "عن التقرير", rtl: true, rows: [["التقرير", title]].concat(about), w: [18, 60] }]);
  saveFile(blob, clean(title).replace(/ /g, "-") + ".xlsx");
}

/* ───────────── طباعة ───────────── */

export function printReport(app, title, spec, result, about) {
  const page = document.getElementById("pa");
  if (!page) return;
  page.className = "iv iv-print";
  draw(page, html`
    <header><div><h1>${title}</h1><p>${rich(headline(app.model, spec, result))}</p></div>${app.ctx.logo && html`<img src="${app.ctx.logo}" alt="">`}</header>
    <p class="iv-about">${about.map(([label, value]) => html`<span><b>${label}</b> ${value}</span>`)}</p>
    ${reportChart(app, spec, result, 620)}
    ${reportTable(app, spec, result, { sort: spec.sort, shown: PRINTED, plain: true })}
    ${result.rows.length > PRINTED && html`<p>طُبع أول ${comma(PRINTED)} سطر من ${comma(result.rows.length)}. ملف الإكسل فيه الكل.</p>`}`);
  const clear = () => { window.removeEventListener("afterprint", clear); page.className = ""; page.textContent = "" };
  window.addEventListener("afterprint", clear);
  setTimeout(() => window.print(), 80);
}

