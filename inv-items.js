/*
  inv-items.js — الأصناف: كل صنف في سطر يقول كم بيع، وكم بقي، وكيف هو موزّع على الفروع، وكم ينقص.

  «توزيعه على الفروع» عمود صغير لكل فرع في مكانه الثابت، فيُرى الناقص والزائد بلا فتح الصنف.
*/

import { spreadKey, spreadStrip } from "./inv-chart.js";
import { coverBands, lastFullDay } from "./inv-query.js";
import { comma, countWord, periodRange, periodText } from "./inv-report.js";
import { html, icon, loadingLine } from "./inv-ui.js";
import { valuesOf } from "./inv-filters.js";
import { itemTitle, photo, says } from "./inv-parts.js";
import { readyNeeds } from "./inv-needs.js";

const PAGE = 40;
const COLUMNS = [
  { id: "sold", title: "المباع" },
  { id: "onBr", title: "الفروع" },
  { id: "onWh", title: "المستودع" },
  { id: "need", title: "ينقص الفروع" }
];

/** الفروع بترتيب ثابت (الأكثر بيعاً أولاً) حتى يبقى كل عمود في الشريط لنفس الفرع في كل السطور */
export const spreadOrder = app => app.model.memo("spreadOrder", () => valuesOf(app, "place").filter(x => app.model.places[x.id].kind === "br").map(x => x.id));

/** حالة كل كود في كل فرع: الرصيد والحالة */
export function spreadOf(app, codeId) {
  const { model, rules } = app, bands = coverBands(model, rules), width = model.places.length, stock = model.memo("onByCode", () => {
    const list = new Float64Array(model.codes.size * width);
    for (const c of model.tables.stock) for (let i = 0; i < c.n; i++) list[model.sku.code[c.sku[i]] * width + c.place[i]] += c.on[i];
    return list;
  });
  return spreadOrder(app).map(id => ({ id, name: model.places[id].name, band: bands[codeId * width + id], on: stock[codeId * width + id] }));
}

function neededByCode(app) {
  const need = new Map();
  readyNeeds(app).forEach(n => { const code = app.model.sku.code[n.sku]; need.set(code, (need.get(code) || 0) + n.need) });
  return need;
}

/** كل صنف في سطر، بأي ترتيب يختاره المستخدم */
function rowsOf(app) {
  const result = app.report({ rows: ["item"], values: ["sold", "onBr", "onWh"], compare: "" });
  if (!result) return null;
  const { by, down } = app.state.items.sort, need = neededByCode(app), sign = down ? -1 : 1;
  return result.rows.map(row => ({ code: row.ids[0], sold: row.v[0], onBr: row.v[1], onWh: row.v[2], need: need.get(row.ids[0]) || 0 }))
    .filter(row => row.sold || row.onBr || row.onWh || row.need).sort((a, b) => sign * (a[by] - b[by]) || b.sold - a.sold || a.code - b.code);
}

function headerCell(app, column) {
  const { by, down } = app.state.items.sort, on = by === column.id;
  return html`<th class="n" aria-sort="${on ? down ? "descending" : "ascending" : "none"}"><button data-do="items.sort" data-arg="${column.id}">${column.title}${on && icon(down ? "down" : "up")}</button></th>`;
}

function summaryLine(app, rows) {
  const missing = rows.filter(row => row.need > 0).length, { model, view } = app, range = periodRange(view.period, model.today, lastFullDay(model));
  return html`${countWord(rows.length, "صنف واحد", "صنفان", "أصناف", "صنفاً")}، باعت ${comma(rows.reduce((sum, row) => sum + row.sold, 0))} قطعة في ${periodText(view.period, range)}${missing > 0 && html`، وينقص الفروع ${countWord(missing, "صنف واحد منها", "صنفان منها", "أصناف منها", "صنفاً منها")}`}.`;
}

export function view(app) {
  const rows = rowsOf(app);
  if (!rows) return html`<section class="iv-card">${Array.from({ length: 10 }, () => html`<div class="iv-line">${loadingLine("100%", "34px")}</div>`)}</section>`;
  if (!rows.length) return html`<section class="iv-card"><p class="iv-none">لا توجد أصناف بهذه الاختيارات.</p></section>`;
  const shown = rows.slice(0, app.state.items.shown);
  return html`
    <div class="iv-head">${says(summaryLine(app, rows), "", app.state.asked)}${spreadKey()}</div>
    <section class="iv-card flush">
      <table class="iv-table iv-items">
        <thead><tr><th>الصنف</th>${COLUMNS.slice(0, 1).map(c => headerCell(app, c))}<th class="iv-spread">توزيعه على الفروع</th>${COLUMNS.slice(1).map(c => headerCell(app, c))}</tr></thead>
        <tbody>${shown.map(row => html`
          <tr data-key="${row.code}" data-do="app.item" data-arg="${app.model.codes.list[row.code]}">
            <td><button class="iv-name">${photo(app, row.code)}${itemTitle(app, row.code)}</button></td>
            <td class="n strong" data-label="المباع">${comma(row.sold)}</td>
            <td class="iv-spread">${spreadStrip(spreadOf(app, row.code))}</td>
            <td class="n" data-label="الفروع">${comma(row.onBr)}</td>
            <td class="n" data-label="المستودع">${comma(row.onWh)}</td>
            <td class="n" data-label="ينقص">${row.need ? html`<b class="iv-bad">${comma(row.need)}</b>` : html`<span class="iv-nil">0</span>`}</td>
          </tr>`)}</tbody>
      </table>
      ${rows.length > shown.length && html`<footer><button class="iv-link" data-do="items.more">عرض المزيد (${comma(rows.length - shown.length)})</button></footer>`}
    </section>`;
}

export const actions = {
  sort(app, id) { const s = app.state.items.sort; app.state.items.sort = { by: id, down: s.by === id ? !s.down : true }; app.redraw() },
  more(app) { app.state.items.shown += PAGE; app.redraw() }
};

export const start = () => ({ sort: { by: "sold", down: true }, shown: PAGE });
