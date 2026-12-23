/*
  inv-summary.js — الملخص: ماذا نفعل اليوم لكل دور في الشركة، وكم بعنا وكيف يتحرك البيع.

  أرقام الشركة كلها، والشريط فيه الفترة وحدها. من يريد فرعاً يفتح «الفروع»، ومن يريد صنفاً يفتح «الأصناف».
*/

import { legend, lineChart, tipText } from "./inv-chart.js";
import { dayLabel, dayLong, hasData, lastFullDay, needsOf, planOf } from "./inv-query.js";
import { bigText, change, changeText, comma, compareName, compareShort, countWord, periodRange, periodText, READY, UNIT_WORDS } from "./inv-report.js";
import { toDay } from "./inv-model.js";
import { arrow, html, icon, loadingLine, rich, roomInCard } from "./inv-ui.js";
import { MONTH, totalsOf } from "./inv-rules.js";
import { briefSentence, findings, HATS } from "./inv-brief.js";
import { companyAvailability } from "./inv-branch-card.js";
import { branchFacts } from "./inv-branches.js";
import { FLAGS, livesWith } from "./inv-life.js";
import * as items from "./inv-items.js";
import * as buying from "./inv-buying-page.js";
import { says } from "./inv-parts.js";

const NUMBERS = [
  { id: "amt", title: "المبيعات بالريال", money: true },
  { id: "sold", title: "القطع المباعة" },
  { id: "on", title: "الرصيد الآن" }
];
const WEEKLY_AFTER = 120, STORE = "inv_hat";
const readyReport = id => READY.find(x => x.id === id);

/** الشركة كلها بالفترة المختارة: فلاتر الصفحات الأخرى لا تدخل هنا */
const wholeView = app => Object.assign({}, app.view, { filters: {} });

/* ───────────── الأرقام ───────────── */

const big = (value, unit) => { const text = bigText(value, unit); return html`<b>${text.number}</b> <small>${text.word} ${UNIT_WORDS[unit]}</small>` };

export function delta(now, was, mode) {
  const rate = change(now, was);
  return rate === null ? "" : html`<span class="iv-delta ${rate < 0 ? "less" : "more"}">${changeText(rate)}</span>${mode && html` ${compareShort(mode)}`}`;
}

function numberTile(app, number, chosen) {
  const view = wholeView(app), unit = number.id === "amt" ? "sar" : "pcs";
  const result = app.report({ rows: [], values: number.id === "on" ? ["on", "days"] : [number.id], compare: number.id === "on" ? "" : undefined }, view);
  const note = !result ? "" : number.id === "on" ? stockNote(result.total.v[1]) : delta(result.total.v[0], result.total.was && result.total.was[0], view.compare);
  return html`<button class="iv-num" aria-pressed="${chosen}" data-do="summary.number" data-arg="${number.id}"><span>${number.title}</span><strong>${result ? big(result.total.v[0], unit) : loadingLine("120px", "30px")}</strong><em>${note}</em></button>`;
}

const stockNote = days => days === null || !isFinite(days) ? "" : "يكفي " + countWord(Math.round(days), "يوماً واحداً", "يومين", "أيام", "يوماً") + " بمعدل البيع الحالي";

/* ───────────── الرسم ───────────── */

/** المبيعات يوماً بيوم (أو أسبوعاً بأسبوع لفترة طويلة) أمام فترة المقارنة. room = عرض الرسم بالبكسل */
export function salesTrend(app, id, view, room) {
  const { model } = app, range = periodRange(view.period, model.today, lastFullDay(model)), field = range.to - range.from >= WEEKLY_AFTER ? "week" : "day", unit = id === "amt" ? "sar" : "pcs";
  const result = app.report({ rows: [field], values: [id] }, view);
  if (!result) return waiting();
  const byId = new Map(result.rows.map(row => [row.ids[0], row])), compared = !!result.past && result.rows.some(row => row.was && row.was[0]);
  const step = field === "week" ? 7 : 1, first = field === "week" ? Math.floor((range.from + 3) / 7) : range.from, last = field === "week" ? Math.floor((range.to + 3) / 7) : range.to;
  if (last === first) return "";
  const points = [];
  for (let i = first; i <= last; i++) {
    const row = byId.get(i), day = step === 7 ? i * 7 - 3 : i, now = row ? row.v[0] : hasData(model, id, field, i) ? 0 : null, was = compared ? row && row.was ? row.was[0] : 0 : null;
    points.push({ label: dayLabel(day), now, was, tip: tipText((step === 7 ? "أسبوع " : "") + dayLong(day), [["", now, unit], [compared ? compareName(view.compare) : "", was, unit]]) });
  }
  return html`${compared && legend("هذه الفترة", compareName(view.compare))}${lineChart(points, unit, room)}`;
}

/** لقطات الرصيد المحفوظة كل يوم. تتجمع من يوم تشغيلها */
function stockTrend(app) {
  const history = app.history();
  if (!history) return waiting();
  const { model } = app, range = periodRange(app.view.period, model.today, lastFullDay(model));
  const points = history.filter(row => toDay(row.d) >= Math.min(range.from, range.to - 29) && toDay(row.d) <= range.to + 1).map(row => ({ label: dayLabel(toDay(row.d)), now: row.t.on, was: null, tip: tipText(dayLong(toDay(row.d)), [["الرصيد", row.t.on, "pcs"]]) }));
  if (points.length < 3) return html`<p class="iv-none">يظهر تطوّر الرصيد هنا بعد أن تتجمع لقطات ثلاثة أيام.</p>`;
  return lineChart(points, "pcs", roomInCard());
}

const waiting = () => html`<div class="iv-chart wait">${loadingLine("100%", "100%")}</div>`;

/* ───────────── ماذا نفعل اليوم ───────────── */

/** كل ما تقرؤه «ماذا نفعل اليوم». ما لم يصل بعد يبقى فارغاً، ويظهر سطره عند وصوله */
function factsOf(app) {
  const { model, rules } = app, view = wholeView(app), money = app.source.canMoney, last = lastFullDay(model), ask = (spec, other) => app.report(spec, other || view), of = (result, i) => result && result.total.v[i] || 0;
  const needs = needsOf(model, rules), totals = totalsOf(needs, model.warehouseId), { shelf } = planOf(model, rules), ready = needs.filter(need => need.sources.length);
  const slips = ask(readyReport("m-slip")), old = ask(readyReport("m-old")), aged = result => result ? result.rows.map(row => ({ qty: row.v[0], age: row.v[1] })) : [];
  const facts = branchFacts(app), dead = ask(readyReport("b-dead")), worth = money ? ask({ rows: [], values: ["worth"], only: { cover: ["dead"] }, branches: true, compare: "" }) : null, hold = ask(readyReport("b-hold")), minus = ask({ rows: [], values: ["minus"], compare: "" }), hours = ask({ rows: ["hour"], values: ["bills"], compare: "" });
  const sales = money ? ask({ rows: [], values: ["discount", "free", "ret", "retRate", "sold"] }) : null, plan = buying.buyingNow(app);
  const lives = {}; FLAGS.forEach(flag => { lives[flag.id] = livesWith(model, rules, flag.id) });
  return {
    model, money, lives, last, buying: plan && plan.list, slips: aged(slips), old: aged(old),
    needs: { ready: totals.fromWarehouse + totals.fromBranches, warehouse: totals.fromWarehouse, others: totals.fromBranches, places: new Set(ready.map(need => need.to)).size, lost: ready.reduce((sum, need) => sum + (need.have ? 0 : shelf.pace(need.sku, need.to) * MONTH), 0) },
    branches: facts ? facts.list : [], peers: facts ? facts.peers : {}, versus: facts ? compareShort(facts.compare) : "", idle: { pieces: of(dead, 0), worth: of(worth, 0) }, hold: hold ? hold.found : 0, minus: of(minus, 0),
    hours: hours && hours.rows.map(row => ({ hour: row.ids[0], bills: row.v[0] })),
    sales: sales && { disc: sales.total.v[0], discWas: sales.total.was ? sales.total.was[0] : null, free: sales.total.v[1], freeShare: sales.total.v[4] > 0 ? sales.total.v[1] / sales.total.v[4] : 0, ret: sales.total.v[2], retRate: sales.total.v[3] }
  };
}

function savedHat() { try { return localStorage.getItem(STORE) || "top" } catch (error) { return "top" } }
const hatOf = app => { const hats = HATS.filter(hat => !hat.money || app.source.canMoney), wanted = app.state.summary.hat || savedHat(); return { hats, hat: hats.some(h => h.id === wanted) ? wanted : "top" } };

function sentenceOf(app) {
  const { model, rules } = app, view = wholeView(app), id = app.source.canMoney ? "amt" : "sold", result = app.report({ rows: [], values: [id] }, view);
  if (!result) return null;
  return briefSentence({ amount: result.total.v[0], was: result.total.was && result.total.was[0], unit: id === "amt" ? "sar" : "pcs", period: "في " + periodText(view.period, periodRange(view.period, model.today, lastFullDay(model))), versus: view.compare ? compareShort(view.compare) : "", availability: companyAvailability(model, rules) });
}

/** عدد يُكتب بالفواصل، ونص (نسبة أو ساعة) كما هو */
const countText = count => typeof count === "number" ? comma(count) : count;

export function view(app) {
  const chosen = NUMBERS.find(n => n.id === app.state.summary.number && (!n.money || app.source.canMoney)) || NUMBERS.find(n => !n.money || app.source.canMoney), numbers = NUMBERS.filter(n => !n.money || app.source.canMoney), { hats, hat } = hatOf(app), list = findings(factsOf(app), hat), sentence = sentenceOf(app);
  return html`
    ${says(sentence || loadingLine("min(520px,70vw)", "20px"), "", app.state.asked)}
    <section class="iv-card" data-key="today">
      <header class="iv-today"><h2>ماذا نفعل اليوم</h2><div class="iv-hats" role="group" aria-label="القسم">${hats.map(h => html`<button aria-pressed="${h.id === hat}" data-do="summary.hat" data-arg="${h.id}">${h.text}</button>`)}</div></header>
      <div class="iv-todo">${list.map(x => html`<button data-key="${x.id}" data-do="summary.go" data-arg="${x.go.join("|")}"><b>${countText(x.count)}</b><span>${x.text}<small>${rich(x.note)}</small></span>${arrow("next")}</button>`)}${!list.length && html`<p class="iv-none">لا شيء ينتظر قراراً الآن.</p>`}</div>
      ${list.length > 0 && html`<footer><button class="iv-link" data-do="summary.copy">${icon("copy")}نسخ للإرسال</button></footer>`}
    </section>
    <section class="iv-card" data-key="sales">
      <div class="iv-nums">${numbers.map(n => numberTile(app, n, n === chosen))}</div>
      ${chosen.id === "on" ? stockTrend(app) : salesTrend(app, chosen.id, wholeView(app), roomInCard())}
      ${chosen.id !== "on" && html`<footer><button class="iv-link" data-do="summary.why">لماذا تغيّرت المبيعات؟${arrow("next")}</button></footer>`}
    </section>`;
}

/* ───────────── الأفعال ───────────── */

const plain = text => String(text).replace(/[\u2068\u2069\u200e]/g, "");

export const actions = {
  number(app, id) { app.state.summary.number = id; app.redraw() },
  hat(app, id) { app.state.summary.hat = id; try { localStorage.setItem(STORE, id) } catch (error) { /* متصفح بلا تخزين: الاختيار لهذه الزيارة */ } app.redraw() },
  why(app) { app.open("why", { view: wholeView(app) }) },
  go(app, arg) {
    const [page, detail] = arg.split("|");
    if (page === "report") app.openReport(readyReport(detail), { filters: {} });
    else if (page === "items") app.open("items", { view: wholeView(app), items: items.start(detail) });
    else if (page === "buying") app.open("buying", { view: wholeView(app), buying: Object.assign(buying.start(), { sizes: detail === "sizes" }) });
    else if (page === "branches") app.open("branches", { branches: { by: detail, down: false } });
    else app.go(page, {});
  },
  /** نص جاهز للواتساب: الجملة ثم السطور المعروضة */
  copy(app) {
    const { hat } = hatOf(app), lines = findings(factsOf(app), hat).map(x => "• " + countText(x.count) + " " + x.text + ". " + x.note + ".");
    navigator.clipboard.writeText(plain([sentenceOf(app) || ""].concat(lines).join("\n"))).then(() => app.toast("نُسخ الملخص"), () => app.toast("تعذّر النسخ"));
  }
};
