/*
  inv-reports.js — التقارير: أسئلة جاهزة تُضغط، وتقرير يُركَّب بالسحب أو الضغط، ويُحفظ باسم.

  حالة التقرير المفتوح: app.state.report = { spec, edit, sort, shown, saved }
  التقارير المحفوظة تعريفات فقط (بلا أرقام): «تقاريري» على هذا الجهاز، و«تقارير الشركة» يحفظها المالك فيراها كل من له القسم.
*/

import { canSplit, FIELDS, labelOf, lastFullDay, MEASURE_GROUPS, MEASURES } from "./inv-query.js";
import { allowedSpec, comma, compareName, headline, monthsText, periodRange, periodText, READY, READY_GROUPS, shortAnswer, textOf } from "./inv-report.js";
import { toIso } from "./inv-model.js";
import { html, icon, loadingLine, name, rich, roomInCard } from "./inv-ui.js";
import { openFor, valuesOf } from "./inv-filters.js";
import { printReport, reportChart, reportTable, saveExcel } from "./inv-table.js";
import { saveError, says } from "./inv-parts.js";

const PAGE = 50, MOST_ROWS = 3, MOST_VALUES = 6, STORE = "inv_reports";

/** جداول لا يرسلها برنامج الربط بعد: أرقامها وحقولها لا تُعرض، فلا يظهر صفر يُظن حقيقة */
const SENT = { bills: "bills", adjusts: "adj" }, FROM = { hour: "bills", reason: "adjusts", perBill: "bills", avgBill: "bills" };
const arrives = (app, id) => { const table = FROM[id] || (MEASURES[id] && MEASURES[id].table); return !SENT[table] || app.source.sends(SENT[table]) };
export const canShow = (app, spec) => spec.rows.every(id => arrives(app, id)) && arrives(app, spec.values[0]);

/* ───────────── المحفوظة ───────────── */

function savedReports() {
  try { const list = JSON.parse(localStorage.getItem(STORE) || "[]"); return Array.isArray(list) ? list.filter(r => r && r.id && isSpec(r.spec)) : [] }
  catch (error) { return [] }
}
function storeReports(app, list) {
  try { localStorage.setItem(STORE, JSON.stringify(list.slice(0, 60))) } catch (error) { app.toast("تعذّر الحفظ على هذا الجهاز") }
}

/** تقارير الشركة في إعدادات القسم stk/cfg: { t: "rep", k: المعرّف، s: نص { name, spec, filters } } */
const MOST_SHARED = 12;
const isSpec = spec => !!spec && Array.isArray(spec.rows) && spec.rows.every(f => FIELDS[f]) && Array.isArray(spec.values) && spec.values.every(id => MEASURES[id]);
function sharedReports(app) {
  return app.source.settings.ov.filter(o => o && o.t === "rep").map(o => { try { return Object.assign(JSON.parse(o.s), { id: o.k, shared: true }) } catch (error) { return null } }).filter(r => r && isSpec(r.spec));
}
const saveShared = (app, id, report) => app.source.saveSettings(({ ov }) => ({ ov: ov.filter(o => o && !(o.t === "rep" && o.k === id)).concat(report ? [{ t: "rep", k: id, s: JSON.stringify(report) }] : []) }));

/* ───────────── صفحة التقارير ───────────── */

/** كارت: السؤال، وجوابه من بيانات الآن. only = فلاتر التقرير المحفوظ، وبدونها فلاتر الشريط */
function card(app, action, { id, title, only }, spec) {
  const answer = app.peek(spec, only), waiting = spec.period ? periodText(spec.period, periodRange(spec.period, app.model.today, lastFullDay(app.model))) : "";
  return html`<button class="iv-ask-card" data-key="${id}" data-do="reports.${action}" data-arg="${id}"><b${action === "mine" && html` data-notr`}>${title}</b><span>${answer ? rich(shortAnswer(app.model, spec, answer)) : waiting}</span></button>`;
}

export function gallery(app) {
  const mine = savedReports(), shared = sharedReports(app), money = app.source.canMoney, groups = READY_GROUPS.map((title, id) => ({ id, title, list: READY.filter(r => r.group === id && canShow(app, r)).map(ready => ({ ready, spec: allowedSpec(ready, money) })).filter(x => x.spec) })).filter(g => g.list.length), chosen = groups.find(g => g.id === app.state.reports.group) || groups[0], own = (title, list) => list.length > 0 && html`<section class="iv-group" data-key="${title}"><h2>${title}</h2><div class="iv-cards">${list.map(r => { const spec = allowedSpec(r.spec, money); return spec && card(app, "mine", { id: r.id, title: r.name, only: r.filters || {} }, spec) })}</div></section>`;
  return html`
    <div class="iv-head"><h1>اختر سؤالاً، أو ابنِ تقريرك</h1><button class="iv-btn" data-do="reports.create">${icon("plus")}تقرير جديد</button></div>
    ${own("تقارير الشركة", shared)}${own("تقاريري", mine)}
    <section class="iv-group" data-key="ready">
      <div class="iv-row iv-flags" role="group" aria-label="موضوع التقرير">${groups.map(g => html`<button class="iv-chip" data-key="${g.id}" aria-pressed="${g === chosen}" data-do="reports.group" data-arg="${g.id}">${g.title}</button>`)}</div>
      <div class="iv-cards">${chosen.list.map(({ ready, spec }) => card(app, "open", ready, spec))}</div>
    </section>`;
}

/* ───────────── التقرير ───────────── */

/** ما بُني عليه التقرير بكلمات، للإكسل والطباعة: الفترة والمقارنة والفلاتر وما لم يصل */
function aboutLines(app, result) {
  const { model, view } = app, { from, to } = result.query, missing = app.source.missingMonths(from, to);
  const label = (field, text) => { const known = (field === "place" || field === "cover") && valuesOf(app, field).find(x => x.text === text); return known ? known.label : text };
  return [["الفترة", periodText(view.period, periodRange(view.period, model.today, lastFullDay(model))) + " (" + toIso(from) + " إلى " + toIso(to) + ")"]]
    .concat(result.past ? [["المقارنة", compareName(result.query.compare)]] : [])
    .concat(Object.keys(view.filters).filter(field => view.filters[field].length).map(field => [field === "name" ? "الاسم" : FIELDS[field].name, view.filters[field].map(text => label(field, text)).join("، ")]))
    .concat([["الرصيد حتى", new Date(app.source.stockAt + 3 * 36e5).toISOString().slice(0, 16).replace("T", " ")]])
    .concat(missing.length ? [["لم تصل مبيعات", monthsText(missing)]] : []);
}

function currentSort(app) {
  const { spec, sort } = app.state.report, timed = spec.rows.length > 0 && FIELDS[spec.rows[0]].time;
  return sort || spec.sort || (timed ? { by: "name", down: false } : { by: 0, down: true });
}

/** أرقام لا تُقسم بأبعاد هذا التقرير: نقول السبب بدل خانة فارغة بلا تفسير */
function missingNote(result) {
  const names = Object.keys(result.missing).filter(id => !MEASURES[id].hidden).map(id => MEASURES[id].name + " لا يُقسم حسب " + FIELDS[result.missing[id]].name);
  return names.length > 0 && html`<p class="iv-note">${names.join("، و")}، لأن النظام لا يسجله بهذا التفصيل.</p>`;
}

function tools(app, result) {
  const { edit, saved } = app.state.report, ready = result ? "" : html` disabled`;
  return html`<div class="iv-row iv-tools">
    <button class="iv-icon wide${edit ? " on" : ""}" aria-pressed="${!!edit}" data-do="report.edit">${icon("edit")}<span>تعديل</span></button>
    <button class="iv-icon wide" data-do="report.excel"${ready}>${icon("excel")}<span>إكسل</span></button>
    <button class="iv-icon wide" data-do="report.print"${ready}>${icon("print")}<span>طباعة</span></button>
    <button class="iv-icon wide${saved ? " on" : ""}" data-do="report.keep">${icon("star")}<span>${saved ? "محفوظ" : "احفظ"}</span></button>
  </div>`;
}

/** السؤال الذي فُتح به، أو اسم التقرير، أو وصف ما فيه */
const titleOf = app => app.state.asked || app.state.report.spec.title || describe(app.state.report.spec) || "تقرير جديد";
/** ما كتبه المستخدم بنفسه لا يُترجم */
const isOwnTitle = app => !!app.state.asked || !!app.state.report.spec.own;

export function view(app) {
  const { spec, edit, shown, naming } = app.state.report, sort = currentSort(app), sorted = Object.assign({}, spec, { sort }), filled = spec.rows.length > 0 && spec.values.length > 0, result = filled ? app.report(sorted) : null;
  return html`
    <div class="iv-title"><div><h1 class="small"${isOwnTitle(app) && html` data-notr`}>${titleOf(app)}</h1></div>${tools(app, result)}</div>
    ${naming && html`<form class="iv-card iv-row" data-key="naming"><input type="text" id="inv-name" data-in="report.name" maxlength="60" value="${app.state.report.name}" placeholder="اسم التقرير" aria-label="اسم التقرير"><button class="iv-btn" type="button" data-do="report.save">احفظ في تقاريري</button>${app.source.canSend && html`<button class="iv-btn quiet" type="button" data-do="report.share">احفظه للشركة</button>`}<button class="iv-btn quiet" type="button" data-do="report.keep">إلغاء</button></form>`}
    ${filled && says(result ? headline(app.model, sorted, result) : loadingLine("60%", "20px"), result ? "05-found" : "04-search")}
    <div class="iv-split${edit ? " editing" : ""}">
      ${edit && editor(app)}
      <div class="iv-main">
        ${!filled && html`<section class="iv-card"><p class="iv-none">اختر ما تريد أن تراه: اسحب حقلاً إلى «حسب» ورقماً إلى «الأرقام»، أو اضغط عليهما.</p></section>`}
        ${filled && !result && html`<section class="iv-card">${Array.from({ length: 8 }, () => html`<div class="iv-line">${loadingLine("100%", "26px")}</div>`)}</section>`}
        ${result && html`
          ${(chart => chart && html`<section class="iv-card" data-key="chart">${chart}</section>`)(reportChart(app, sorted, result, roomInCard() - (edit && window.innerWidth > 860 ? 320 : 0)))}
          <section class="iv-card flush" data-key="table">
            <div class="iv-scroll">${reportTable(app, sorted, result, { sort, shown })}</div>
            ${missingNote(result)}
            ${result.rows.length > shown && html`<footer><button class="iv-link" data-do="report.more">عرض المزيد (${comma(result.rows.length - shown)})</button></footer>`}
          </section>`}
      </div>
    </div>`;
}

/* ───────────── لوحة التعديل ───────────── */

const FIELD_GROUPS = [["ماذا", ["item", "vendor", "dept", "cls", "tone", "color", "size", "cover"]], ["أين", ["place", "from", "to", "slip", "reason"]], ["متى", ["day", "week", "month", "year", "weekday", "hour"]]];
const SHAPES = [["bars", "أشرطة"], ["columns", "أعمدة"], ["line", "خط"], ["", "جدول"]];
const LIMITS = [[0, "الكل"], [10, "أعلى 10"], [20, "أعلى 20"], [50, "أعلى 50"]];

/** هل يفيد هذا الحقل مع الأرقام المختارة؟ */
const fits = (spec, field) => !spec.values.length || spec.values.some(id => canSplit(id, field));

function well(title, zone, chips, hint) {
  return html`<div class="iv-well" data-drop="${zone}"><h3>${title}</h3><div class="iv-row">${chips}${!chips.length && html`<span class="iv-hint">${hint}</span>`}</div></div>`;
}
const chosenChip = (zone, id, label) => html`<span class="iv-chip on" data-key="${id}" data-drag="${id}">${label}<button data-do="report.drop" data-arg="${zone}|${id}" aria-label="إزالة">${icon("close")}</button></span>`;

function editor(app) {
  const { spec } = app.state.report, money = app.source.canMoney, used = spec.rows.concat(spec.cols || [], spec.values);
  const measures = Object.keys(MEASURE_GROUPS).map(group => [MEASURE_GROUPS[group], Object.keys(MEASURES).filter(id => MEASURES[id].group === group && !MEASURES[id].hidden && (money || !MEASURES[id].money) && arrives(app, id))]);
  const chip = (id, label, dim) => html`<button class="iv-chip${used.indexOf(id) >= 0 ? " on" : ""}${dim ? " dim" : ""}" data-drag="${id}" data-do="report.toggle" data-arg="${id}">${label}</button>`;
  return html`
    <aside class="iv-card iv-editor" data-key="editor">
      <div class="iv-wells">
        ${well("حسب", "rows", spec.rows.map(id => chosenChip("rows", id, FIELDS[id].name)), "اسحب حقلاً هنا")}
        ${well("الأرقام", "values", spec.values.map(id => chosenChip("values", id, MEASURES[id].short)), "اسحب رقماً هنا")}
        ${well("أعمدة", "cols", spec.cols ? [chosenChip("cols", spec.cols, FIELDS[spec.cols].name)] : [], "اختياري: كل فرع أو شهر في عمود")}
      </div>
      <div class="iv-seg" role="group" aria-label="شكل العرض">${SHAPES.map(([id, text]) => html`<button aria-pressed="${(spec.chart || "") === id}" data-do="report.shape" data-arg="${id}">${icon(id || "table")}<span>${text}</span></button>`)}</div>
      <div class="iv-seg" role="group" aria-label="عدد السطور">${LIMITS.map(([n, text]) => html`<button aria-pressed="${(spec.limit || 0) === n}" data-do="report.limit" data-arg="${n}">${text}</button>`)}</div>
      <hr>
      <p class="iv-cap">اضغط ليُضاف، أو اسحب إلى مكانه</p>
      ${FIELD_GROUPS.map(([title, ids]) => html`<h3>${title}</h3><div class="iv-row">${ids.filter(id => arrives(app, id)).map(id => chip(id, FIELDS[id].name, !fits(spec, id)))}</div>`)}
      ${measures.map(([title, ids]) => ids.length > 0 && html`<h3>${title}</h3><div class="iv-row">${ids.map(id => chip(id, MEASURES[id].short))}</div>`)}
    </aside>`;
}

/* ── تغيير التقرير ── */

/** تعديل ينتج تقريراً جديداً باسم يصفه، ولا يمس الجاهز ولا المحفوظ */
function change(app, edit) {
  const report = app.state.report, spec = Object.assign({}, report.spec, { rows: report.spec.rows.slice(), values: report.spec.values.slice() });
  edit(spec);
  delete spec.only; delete spec.having; delete spec.focus; delete spec.average; delete spec.absent; delete spec.id; delete spec.own; delete spec.branches; delete spec.money;
  spec.title = describe(spec); spec.sort = undefined;
  if (spec.rows.length && !FIELDS[spec.rows[0]].time && spec.chart === "line") spec.chart = "bars";
  Object.assign(report, { spec, sort: null, shown: PAGE, saved: "" });
  app.state.asked = "";
  app.redraw();
}
const describe = spec => spec.values.length && spec.rows.length ? MEASURES[spec.values[0]].name + " حسب " + spec.rows.map(f => FIELDS[f].name).join(" و") + (spec.cols ? " لكل " + FIELDS[spec.cols].name : "") : "";

function remove(spec, id) {
  spec.rows = spec.rows.filter(x => x !== id); spec.values = spec.values.filter(x => x !== id);
  if (spec.cols === id) spec.cols = "";
}

function put(spec, id, zone) {
  if (MEASURES[id]) { remove(spec, id); spec.values = spec.values.concat(id).slice(-MOST_VALUES); return }
  remove(spec, id);
  if (zone === "cols") spec.cols = id; else spec.rows = spec.rows.concat(id).slice(-MOST_ROWS);
}

/** سحب حقل: إلى شريط الفلاتر تُفتح قيمه، وإلى مكان في اللوحة يُضاف */
export function drop(app, id, zone) {
  if (zone === "filter") { if (FIELDS[id]) openFor(app, id); return }
  if (app.state.page === "report" && (MEASURES[id] || FIELDS[id])) change(app, spec => put(spec, id, zone));
}

/* ───────────── النزول في سطر ───────────── */

const NEXT = { place: "item", vendor: "item", dept: "item", cls: "item", tone: "item", color: "item", size: "item", cover: "item", from: "item", to: "item", slip: "item", month: "place", week: "place", day: "place", year: "month", hour: "place", reason: "item" };
const IN_BAR = ["place", "vendor", "dept", "cls", "tone", "size", "cover"];

/** الضغط على سطر: الصنف يفتح صفحته، وغيره يفتح تفصيله بنفس الأرقام */
function drill(app, ids) {
  const { spec } = app.state.report, { model } = app, itemAt = spec.rows.indexOf("item"), filters = {}, only = Object.assign({}, spec.only);
  let period = null;
  spec.rows.forEach((field, i) => {
    if (field === "item" || field === "weekday" || field === "hour") return;
    if (FIELDS[field].time) period = spanOf(field, ids[i]);
    else if (IN_BAR.indexOf(field) >= 0) filters[field] = [textOf(model, field, ids[i])];
    else only[field] = [textOf(model, field, ids[i])];
  });
  if (itemAt >= 0) return app.openItem(model.codes.list[ids[itemAt]], filters.place && { view: Object.assign({}, app.state.view, { filters: { place: filters.place } }) });
  const next = NEXT[spec.rows[0]];
  if (!next) return;
  const values = spec.values.filter(id => canSplit(id, next));
  app.openReport({ title: spec.rows.map((field, i) => labelOf(model, field, ids[i])).join(" · "), rows: [next], values: values.length ? values : ["sold"], chart: next === "month" ? "columns" : "bars", only, period: period || app.state.own && app.state.own.period }, { filters: Object.assign({}, app.view.filters, filters) });
}

function spanOf(field, id) {
  const utc = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
  if (field === "month") return { from: utc(2020, id, 1), to: utc(2020, id + 1, 0) };
  if (field === "year") return { from: utc(2020 + id, 0, 1), to: utc(2020 + id, 11, 31) };
  const day = field === "week" ? id * 7 - 3 : id;
  return { from: toIso(day), to: toIso(field === "week" ? day + 6 : day) };
}

/* ───────────── الأفعال ───────────── */

export const actions = {
  group(app, id) { app.state.reports.group = Number(id); app.redraw() },
  open(app, id) { app.openReport(READY.find(r => r.id === id)) },
  mine(app, id) { const r = savedReports().concat(sharedReports(app)).find(x => x.id === id); if (r) app.openReport(r.spec, { saved: r.id, filters: r.filters }) },
  create(app) { app.openReport({ title: "", rows: ["place"], values: ["sold"], chart: "bars" }, { edit: true }) }
};

export const reportActions = {
  sort(app, key) { const sort = currentSort(app), by = key === "name" ? key : Number(key); Object.assign(app.state.report, { sort: { by, down: sort.by === by ? !sort.down : by !== "name" } }); app.redraw() },
  more(app) { app.state.report.shown += PAGE; app.redraw() },
  drill(app, arg) { drill(app, arg.split("-").map(Number)) },
  edit(app) { app.state.report.edit = !app.state.report.edit; app.redraw() },
  toggle(app, id) { const { spec } = app.state.report, used = spec.rows.indexOf(id) >= 0 || spec.values.indexOf(id) >= 0 || spec.cols === id; change(app, next => used ? remove(next, id) : put(next, id, "rows")) },
  drop(app, arg) { change(app, spec => remove(spec, arg.split("|")[1])) },
  shape(app, id) { Object.assign(app.state.report.spec = Object.assign({}, app.state.report.spec), { chart: id }); app.redraw() },
  limit(app, n) { Object.assign(app.state.report.spec = Object.assign({}, app.state.report.spec), { limit: Number(n) }); app.redraw() },
  excel(app) { withResult(app, (spec, result) => saveExcel(app, titleOf(app), spec, result, aboutLines(app, result))) },
  print(app) { withResult(app, (spec, result) => printReport(app, titleOf(app), spec, result, aboutLines(app, result))) },
  keep(app) {
    const report = app.state.report;
    if (report.saved && sharedReports(app).some(r => r.id === report.saved)) {
      if (!app.source.canSend) { app.toast("تقارير الشركة يزيلها المالك"); return }
      saveShared(app, report.saved, null).then(() => { report.saved = ""; app.toast("أُزيل من تقارير الشركة"); app.redraw() }, () => app.toast("تعذّر الحفظ، تحقق من الاتصال"));
      return;
    }
    if (report.saved) { storeReports(app, savedReports().filter(r => r.id !== report.saved)); report.saved = ""; app.toast("أُزيل من تقاريري"); app.redraw(); return }
    report.naming = !report.naming; report.name = titleOf(app);
    app.redraw();
    const input = document.getElementById("inv-name"); if (input) { input.focus(); input.select() }
  },
  save(app) {
    const { id, report } = toSave(app);
    storeReports(app, [Object.assign({ id }, report)].concat(savedReports()));
    kept(app, id, report, "حُفظ في تقاريري على هذا الجهاز");
  },
  share(app) {
    const { id, report } = toSave(app);
    if (sharedReports(app).length >= MOST_SHARED) { app.toast("تقارير الشركة 12 تقريراً على الأكثر، أزل واحداً منها أولاً"); return }
    saveShared(app, id, report).then(() => kept(app, id, report, "حُفظ، ويراه كل من له قسم تحليل المخزون"), error => app.toast(saveError(error, "ليس لك صلاحية حفظ تقارير الشركة")));
  }
};

/** تعريف التقرير المفتوح كما يُحفظ: بفترته وفلاتره وترتيبه */
function toSave(app) {
  const { spec, name } = app.state.report, title = String(name || "").trim() || describe(spec);
  return { id: "r" + Date.now().toString(36), report: { name: title, spec: Object.assign({}, spec, { title, own: true, sort: currentSort(app), period: app.view.period, compare: undefined, id: undefined }), filters: app.view.filters } };
}
function kept(app, id, { name: title }, text) {
  const { report } = app.state;
  if (report) Object.assign(report, { saved: id, naming: false, spec: Object.assign({}, report.spec, { title, own: true }) });
  app.toast(text); app.redraw();
}

export const reportInputs = { name(app, value) { app.state.report.name = value } };

function withResult(app, use) {
  const spec = Object.assign({}, app.state.report.spec, { sort: currentSort(app) }), result = app.report(spec);
  if (result) use(spec, result);
}

export const start = (spec, more) => Object.assign({ spec, edit: false, sort: null, shown: PAGE, saved: "", naming: false, name: "" }, more);
