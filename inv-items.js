/*
  inv-items.js — الأصناف: كل صنف في سطر يقول كم بيع، وكم بقي، وكيف هو موزّع على الفروع، وكم ينقص.

  فوق الجدول حالات الأصناف في الشركة كلها (صاعد، سينفد، راكد…): الضغط عليها يعرض أصنافها وسبب كل واحد.
  «توزيعه على الفروع» عمود صغير لكل فرع في مكانه الثابت، فيُرى الناقص والزائد بلا فتح الصنف.
*/

import { spreadKey, spreadStrip } from "./inv-chart.js";
import { coverBands, lastFullDay } from "./inv-query.js";
import { cellText, comma, countWord, periodRange, periodText } from "./inv-report.js";
import { html, icon, loadingLine } from "./inv-ui.js";
import { valuesOf } from "./inv-filters.js";
import { itemTitle, photo, says } from "./inv-parts.js";
import { readyNeeds } from "./inv-needs.js";
import { FLAGS, itemLives, livesWith } from "./inv-life.js";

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
    for (const c of model.tables.stock) for (let i = 0; i < c.n; i++) list[model.sku.code[c.sku[i]] * width + c.place[i]] += Math.max(0, c.on[i]);
    return list;
  });
  return spreadOrder(app).map(id => ({ id, name: model.places[id].name, band: bands[codeId * width + id], on: stock[codeId * width + id] }));
}

function neededByCode(app) {
  const need = new Map();
  readyNeeds(app).forEach(n => { const code = app.model.sku.code[n.sku]; need.set(code, (need.get(code) || 0) + n.need) });
  return need;
}

/** لماذا يحمل الصنف هذه الصفة، بأرقامه */
export function reasonOf(flag, life) {
  const days = isFinite(life.days) ? Math.round(life.days) : 0, moved = comma(Math.max(0, life.now)) + " في آخر 4 أسابيع، وقبلها " + comma(Math.max(0, life.was));
  return {
    up: () => "باع " + moved, down: () => "باع " + moved + (life.gone ? "، والسبب نقص الرصيد" : ""),
    new: () => life.taken === null ? "أُضيف حديثاً" : "بيع منه " + cellText(life.taken, "pct") + " حتى الآن",
    ends: () => life.on <= 0 ? "نفد من الشركة كلها" : "الباقي في الشركة يكفي " + countWord(days, "يوماً واحداً", "يومين", "أيام", "يوماً"),
    push: () => "موجود في " + life.holds + " من " + countWord(life.sells, "فرع واحد يبيعه", "فرعين يبيعانه", "فروع تبيعه", "فرعاً تبيعه") + "، ورصيده يكفي " + countWord(Math.min(days, 999), "يوماً واحداً", "يومين", "أيام", "يوماً"),
    over: () => "رصيده يكفي " + (days > 730 ? "أكثر من سنتين" : countWord(Math.round(days / 30), "شهراً واحداً", "شهرين", "أشهر", "شهراً")),
    idle: () => "في الشركة منه " + countWord(life.on, "قطعة واحدة", "قطعتان", "قطع", "قطعة") + " بلا بيع منذ 60 يوماً"
  }[flag]();
}

const itemsReport = app => app.report({ rows: ["item"], values: ["sold", "onBr", "onWh"], compare: "" });

/** كل صنف في سطر، بأي ترتيب يختاره المستخدم */
function rowsOf(app) {
  const result = itemsReport(app);
  if (!result) return null;
  const { by, down } = app.state.items.sort, need = neededByCode(app), sign = down ? -1 : 1;
  const place = new Map(app.state.items.flag ? livesWith(app.model, app.rules, app.state.items.flag).map((life, i) => [life.code, i]) : []);
  return result.rows.map(row => ({ code: row.ids[0], sold: row.v[0], onBr: row.v[1], onWh: row.v[2], need: need.get(row.ids[0]) || 0 }))
    .filter(row => app.state.items.flag ? place.has(row.code) : row.sold || row.onBr || row.onWh || row.need)
    .sort((a, b) => by === "flag" ? place.get(a.code) - place.get(b.code) : sign * (a[by] - b[by]) || b.sold - a.sold || a.code - b.code);
}

function headerCell(app, column) {
  const { by, down } = app.state.items.sort, on = by === column.id;
  return html`<th class="n" aria-sort="${on ? down ? "descending" : "ascending" : "none"}"><button data-do="items.sort" data-arg="${column.id}">${column.title}${on && icon(down ? "down" : "up")}</button></th>`;
}

function summaryLine(app, rows) {
  const flag = FLAGS.find(f => f.id === app.state.items.flag);
  if (flag) return countWord(rows.length, "صنف واحد", "صنفان", "أصناف", "صنفاً") + ": " + flag.about + ".";
  const missing = rows.filter(row => row.need > 0).length, { model, view } = app, range = periodRange(view.period, model.today, lastFullDay(model));
  return html`${countWord(rows.length, "صنف واحد", "صنفان", "أصناف", "صنفاً")}، باعت ${comma(rows.reduce((sum, row) => sum + row.sold, 0))} قطعة في ${periodText(view.period, range)}${missing > 0 && html`، وينقص الفروع ${countWord(missing, "صنف واحد منها", "صنفان منها", "أصناف منها", "صنفاً منها")}`}.`;
}

/** الحالات بعدد أصنافها بعد الفلاتر. حالة بلا أصناف لا تظهر */
function flagChips(app) {
  const chosen = app.state.items.flag, lives = itemLives(app.model, app.rules), count = {};
  itemsReport(app).rows.forEach(row => lives[row.ids[0]].flags.forEach(id => { count[id] = (count[id] || 0) + 1 }));
  return html`<div class="iv-row iv-flags" role="group" aria-label="حالة الصنف"><button class="iv-chip" aria-pressed="${!chosen}" data-do="items.flag" data-arg="">كل الأصناف</button>${FLAGS.filter(f => count[f.id] || f.id === chosen).map(f => html`<button class="iv-chip" data-key="${f.id}" aria-pressed="${f.id === chosen}"${f.id !== chosen && html` data-tip="${f.about}"`} data-do="items.flag" data-arg="${f.id}">${f.text} <small>${comma(count[f.id])}</small></button>`)}</div>`;
}

export function view(app) {
  const rows = rowsOf(app), { flag } = app.state.items, lives = flag ? itemLives(app.model, app.rules) : [];
  if (!rows) return html`<section class="iv-card">${Array.from({ length: 10 }, () => html`<div class="iv-line">${loadingLine("100%", "34px")}</div>`)}</section>`;
  if (!rows.length) return html`${flagChips(app)}<section class="iv-card"><p class="iv-none">لا توجد أصناف بهذه الاختيارات.</p></section>`;
  const shown = rows.slice(0, app.state.items.shown);
  return html`
    <div class="iv-head">${says(summaryLine(app, rows), "", app.state.asked)}</div>
    ${flagChips(app)}
    <section class="iv-card flush">
      <table class="iv-table iv-items">
        <thead><tr><th>الصنف</th>${COLUMNS.slice(0, 1).map(c => headerCell(app, c))}<th class="iv-spread">توزيعه على الفروع</th>${COLUMNS.slice(1).map(c => headerCell(app, c))}</tr></thead>
        <tbody>${shown.map(row => html`
          <tr data-key="${row.code}" data-do="app.item" data-arg="${app.model.codes.list[row.code]}">
            <td><button class="iv-name">${photo(app, row.code)}<span>${itemTitle(app, row.code)}${flag && html`<small>${reasonOf(flag, lives[row.code])}</small>`}</span></button></td>
            <td class="n strong" data-label="المباع">${comma(row.sold)}</td>
            <td class="iv-spread">${spreadStrip(spreadOf(app, row.code))}</td>
            <td class="n" data-label="الفروع">${comma(row.onBr)}</td>
            <td class="n" data-label="المستودع">${comma(row.onWh)}</td>
            <td class="n" data-label="ينقص">${row.need ? html`<b class="iv-bad">${comma(row.need)}</b>` : html`<span class="iv-nil">0</span>`}</td>
          </tr>`)}</tbody>
      </table>
      <div class="iv-under-table">${spreadKey()}</div>
      ${rows.length > shown.length && html`<footer><button class="iv-link" data-do="items.more">عرض المزيد (${comma(rows.length - shown.length)})</button></footer>`}
    </section>`;
}

export const actions = {
  sort(app, id) { const s = app.state.items.sort; app.state.items.sort = { by: id, down: s.by === id ? !s.down : true }; app.redraw() },
  /** ترتيب الحالة نفسها أولاً: الأسرع صعوداً، أو الأكثر رصيداً راكداً */
  flag(app, id) { Object.assign(app.state.items, { flag: id, shown: PAGE, sort: id ? { by: "flag", down: true } : start().sort }); app.state.asked = ""; app.redraw() },
  more(app) { app.state.items.shown += PAGE; app.redraw() }
};

/** flag = حالة من FLAGS، أو فارغ لكل الأصناف */
export const start = flag => ({ flag: flag || "", sort: { by: flag ? "flag" : "sold", down: true }, shown: PAGE });
