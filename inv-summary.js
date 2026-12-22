/*
  inv-summary.js — الملخص: الأرقام الثلاثة ورسمها، والفروع، وما يحتاج قراراً اليوم.

  الضغط على رقم يغيّر الرسم والفروع معاً، والضغط على فرع يحصر الصفحة كلها فيه.
*/

import { barCell, legend, lineChart, tipText } from "./inv-chart.js";
import { dayLabel, dayLong, hasData, lastFullDay } from "./inv-query.js";
import { bigText, change, changeText, comma, compareName, compareShort, countWord, periodRange, READY, rowLabel, UNIT_WORDS } from "./inv-report.js";
import { toDay } from "./inv-model.js";
import { arrow, html, loadingLine, name, roomInCard } from "./inv-ui.js";
import { totalsOf } from "./inv-rules.js";
import { readyNeeds } from "./inv-needs.js";

const NUMBERS = [
  { id: "sold", title: "المباع" },
  { id: "amt", title: "المبيعات بالريال", money: true },
  { id: "on", title: "الرصيد الآن" }
];
const SHOWN = 8, LATE_SLIP = 3, WEEKLY_AFTER = 120;

/* ───────────── الأرقام ───────────── */

const big = (value, unit) => { const text = bigText(value, unit); return html`<b>${text.number}</b> <small>${text.word} ${UNIT_WORDS[unit]}</small>` };

export function delta(now, was, mode) {
  const rate = change(now, was);
  return rate === null ? "" : html`<span class="iv-delta ${rate < 0 ? "less" : "more"}">${changeText(rate)}</span>${mode && html` ${compareShort(mode)}`}`;
}

function numberTile(app, number, chosen) {
  const { view } = app, unit = number.id === "amt" ? "sar" : "pcs";
  const result = app.report({ rows: [], values: number.id === "on" ? ["on", "days"] : [number.id], compare: number.id === "on" ? "" : undefined });
  const note = !result ? "" : number.id === "on" ? stockNote(result.total.v[1]) : delta(result.total.v[0], result.total.was && result.total.was[0], view.compare);
  return html`<button class="iv-num" aria-pressed="${chosen}" data-do="summary.number" data-arg="${number.id}"><span>${number.title}</span><strong>${result ? big(result.total.v[0], unit) : loadingLine("120px", "30px")}</strong><em>${note}</em></button>`;
}

const stockNote = days => days === null || !isFinite(days) ? "" : "يكفي " + countWord(Math.round(days), "يوماً واحداً", "يومين", "أيام", "يوماً") + " بمعدل البيع الحالي";

/* ───────────── الرسم ───────────── */

function salesTrend(app, id) {
  const { model, view } = app, range = periodRange(view.period, model.today, lastFullDay(model)), field = range.to - range.from >= WEEKLY_AFTER ? "week" : "day", unit = id === "amt" ? "sar" : "pcs";
  const result = app.report({ rows: [field], values: [id] });
  if (!result) return waiting();
  const byId = new Map(result.rows.map(row => [row.ids[0], row])), compared = !!result.past && result.rows.some(row => row.was && row.was[0]);
  const step = field === "week" ? 7 : 1, first = field === "week" ? Math.floor((range.from + 3) / 7) : range.from, last = field === "week" ? Math.floor((range.to + 3) / 7) : range.to;
  if (last === first) return "";
  const points = [];
  for (let i = first; i <= last; i++) {
    const row = byId.get(i), day = step === 7 ? i * 7 - 3 : i, now = row ? row.v[0] : hasData(model, id, field, i) ? 0 : null, was = compared ? row && row.was ? row.was[0] : 0 : null;
    points.push({ label: dayLabel(day), now, was, tip: tipText((step === 7 ? "أسبوع " : "") + dayLong(day), [["", now, unit], [compared ? compareName(view.compare) : "", was, unit]]) });
  }
  return html`${compared && legend("هذه الفترة", compareName(view.compare))}${lineChart(points, unit, roomInCard())}`;
}

/** لقطات الرصيد المحفوظة كل يوم. تتجمع من يوم تشغيلها */
function stockTrend(app) {
  const history = app.history();
  if (!history) return waiting();
  const { model } = app, places = (app.view.filters.place || []), range = periodRange(app.view.period, model.today, lastFullDay(model));
  const value = row => places.length ? places.reduce((sum, raw) => sum + (row.s && row.s[raw] ? row.s[raw][0] : 0), 0) : row.t.on;
  const points = history.filter(row => toDay(row.d) >= Math.min(range.from, range.to - 29) && toDay(row.d) <= range.to + 1).map(row => ({ label: dayLabel(toDay(row.d)), now: value(row), was: null, tip: tipText(dayLong(toDay(row.d)), [["الرصيد", value(row), "pcs"]]) }));
  const others = Object.keys(app.view.filters).some(field => field !== "place" && app.view.filters[field].length);
  if (others || points.length < 3) return html`<p class="iv-none">${others ? "تاريخ الرصيد محفوظ للشركة ولكل فرع، لا لكل صنف." : "يظهر تطوّر الرصيد هنا بعد أن تتجمع لقطات ثلاثة أيام."}</p>`;
  return lineChart(points, "pcs", roomInCard());
}

const waiting = () => html`<div class="iv-chart wait">${loadingLine("100%", "100%")}</div>`;

/* ───────────── الفروع، أو أصناف الفرع لو كان واحداً ───────────── */

function ranking(app, id) {
  const { state, view } = app, one = (view.filters.place || []).length === 1, field = one ? "item" : "place", unit = id === "amt" ? "sar" : "pcs", spec = { rows: [field], values: [id], sort: { by: 0, down: true }, compare: id === "on" ? "" : undefined };
  const result = app.report(spec);
  if (!result) return html`<div class="iv-rows">${Array.from({ length: SHOWN }, () => html`<div class="iv-rank">${loadingLine("100%")}</div>`)}</div>`;
  const rows = result.rows.filter(row => row.v[0] > 0), shown = state.summary.all && !one ? rows : rows.slice(0, SHOWN), most = rows.length ? rows[0].v[0] : 1;
  return html`
    <div class="iv-rows">
      ${shown.map(row => html`<button class="iv-rank" data-key="${row.ids[0]}" data-do="${one ? "app.item" : "summary.place"}" data-arg="${one ? app.model.codes.list[row.ids[0]] : app.model.places[row.ids[0]].raw}">
        ${name(rowLabel(app.model, spec, row))}${barCell(row.v[0] / most)}<b>${bigText(row.v[0], unit).number} <small>${bigText(row.v[0], unit).word}</small></b><em>${row.was && delta(row.v[0], row.was[0])}</em></button>`)}
      ${!rows.length && html`<p class="iv-none">لا بيع في هذه الفترة.</p>`}
    </div>
    ${one ? html`<button class="iv-link" data-do="app.page" data-arg="items">كل الأصناف</button>` : rows.length > SHOWN && html`<button class="iv-link" data-do="summary.all">${state.summary.all ? "عرض الأعلى فقط" : "كل الفروع (" + rows.length + ")"}</button>`}`;
}

/* ───────────── ما يحتاج قراراً ───────────── */

const pieces = n => countWord(n, "قطعة واحدة", "قطعتان", "قطع", "قطعة");
const branches = n => countWord(n, "فرع واحد", "فرعين", "فروع", "فرعاً");

/** كل سطر: رقم، وجملة، والصفحة التي يُتخذ فيها القرار */
function decisions(app) {
  const list = [], needs = readyNeeds(app), totals = totalsOf(needs, app.model.warehouseId), ready = totals.fromWarehouse + totals.fromBranches, places = new Set(needs.filter(n => n.sources.length).map(n => n.to)).size, one = (app.view.filters.place || []).length === 1;
  if (ready) list.push({ count: ready, text: "قطعة جاهزة للإرسال" + (one ? "" : " إلى " + branches(places)), note: comma(totals.fromWarehouse) + " من المستودع و" + comma(totals.fromBranches) + " من فروع عندها فائض", go: "needs" });
  if (totals.buy) list.push({ count: totals.buy, text: "قطعة لا يغطيها المستودع ولا الفروع", note: "تحتاج شراء", report: "n-buy" });
  const slips = app.report(specOf("m-slip"));
  if (slips) {
    const today = app.model.today, late = slips.rows.filter(row => today - row.ids[3] >= LATE_SLIP), count = new Set(late.map(row => row.ids[0])).size;
    if (count) list.push({ count, text: count > 10 || count < 3 ? "سنداً لم يُستلم" : "سندات لم تُستلم", note: "مر عليها " + LATE_SLIP + " أيام أو أكثر، وفيها " + pieces(late.reduce((sum, row) => sum + row.v[0], 0)), report: "m-slip" });
  }
  const dead = app.report(specOf("b-dead"));
  if (dead && dead.total.v[0] > 0) list.push({ count: dead.total.v[0], text: "قطعة راكدة في الفروع", note: "لم تُبع منذ 60 يوماً", report: "b-dead" });
  return list;
}
const specOf = id => READY.find(x => x.id === id);

export function view(app) {
  const chosen = NUMBERS.find(n => n.id === app.state.summary.number) || NUMBERS[0], numbers = NUMBERS.filter(n => !n.money || app.source.canMoney), one = (app.view.filters.place || []).length === 1, list = decisions(app);
  return html`
    <section class="iv-card">
      <div class="iv-nums">${numbers.map(n => numberTile(app, n, n === chosen))}</div>
      ${chosen.id === "on" ? stockTrend(app) : salesTrend(app, chosen.id)}
    </section>
    <div class="iv-cols">
      <section class="iv-card"><h2>${one ? html`${chosen.title}: أعلى أصناف الفرع` : html`${chosen.title} في كل فرع`}</h2>${ranking(app, chosen.id)}</section>
      <section class="iv-card"><h2>يحتاج قراراً</h2>
        <div class="iv-todo">${list.map(x => html`<button data-key="${x.report || x.go}" data-do="${x.go ? "app.page" : "reports.open"}" data-arg="${x.go || x.report}"><b>${comma(x.count)}</b><span>${x.text}<small>${x.note}</small></span>${arrow("next")}</button>`)}${!list.length && html`<p class="iv-none">لا شيء ينتظر قراراً الآن.</p>`}</div>
      </section>
    </div>`;
}

export const actions = {
  number(app, id) { app.state.summary.number = id; app.redraw() },
  all(app) { app.state.summary.all = !app.state.summary.all; app.redraw() },
  place(app, raw) { app.setFilter("place", [raw]); window.scrollTo({ top: 0, behavior: "smooth" }) }
};

