/*
  inv-pivot-page.js — «التقارير»: معرض أسئلة جاهزة بأجوبتها، ثم التقرير نفسه.

  المعرض (reports): كل بطاقة سؤال كما يسأله الناس وتحته جوابه الآن. الضغط يفتح التقرير.
  التقرير (report): جملة تُغيَّر كلماتها (inv-pivot-fields.js) ← شريط الفلاتر المشترك ← جدول واحد (inv-pivot-grid.js).

  التقرير المفتوح app.table:
    { spec, level, flips, colFlips, own, saved, … }
    level = كم مستوى مفتوح، flips = سطور تخالفه، own = فترته ومقارنته وفلاتره الخاصة، saved = رقمه لو كان محفوظاً
  الحساب في inv-pivot.js، والمحفوظ في inv-pivot-saved.js.
*/

import { canSplit, FIELDS, labelOf, lastFullDay, MEASURES } from "./inv-query.js";
import { allowedSpec, comma, compareName, countWord, headline, monthsText, periodRange, periodText, plainSpec, READY, READY_GROUPS, shortAnswer, withUnit } from "./inv-report.js";
import { baseOf, normal, unitOf } from "./inv-pivot.js";
import { toIso } from "./inv-model.js";
import { arrow, closeMenu, closeSheet, html, icon, loadingLine, name, openMenu, openSheet, rich, roomInCard, saveFile } from "./inv-ui.js";
import { addFilter, compareMenu, extraFilters, valuesOf } from "./inv-filters.js";
import { filterBar } from "./inv-bar.js";
import { chartKind, excelSheets, printPivot, reportChart } from "./inv-table.js";
import { saveError, segment } from "./inv-parts.js";
import * as grid from "./inv-pivot-grid.js";
import * as fields from "./inv-pivot-fields.js";
import * as saved from "./inv-pivot-saved.js";

const { conditions, describe, edit, FIRST, sentence } = fields;
export const { canShow } = fields;

/* ───────────── التقرير المفتوح ───────────── */

const blank = () => ({ level: 1, flips: new Set(), colFlips: new Set(), own: null, saved: "", naming: false, name: "", top: 0 });

/** تعريف ← تقرير. فترته ومقارنته وفلاتره الثابتة تنتقل إلى own، فتظهر في الشريط وتُغيَّر منه */
export function start(app, wanted, more) {
  const { filters, period, compare, saved: id, level } = more || {}, spec = normal(wanted), own = {}, only = wanted.only || {};
  own.filters = Object.assign({}, filters || {}, only);
  own.period = wanted.period || period || app.state.view.period;
  own.compare = compare !== undefined ? compare : wanted.compare !== undefined ? wanted.compare : app.state.view.compare;
  Object.assign(spec, { cols: spec.cols.slice(0, 1), period: undefined, compare: undefined, only: undefined });
  return Object.assign(blank(), { spec, saved: id || "", level: level || 1, own });
}
export const keep = table => saved.keepLast({ spec: table.spec, level: table.level, own: table.own, saved: table.saved });

/** يفتح تعريفاً محفوظاً أو جاهزاً */
function load(app, wanted, more) {
  const spec = allowedSpec(wanted, app.source.canMoney);
  if (!spec) { app.toast("هذا التقرير بالريال، ويحتاج صلاحية مبيعات الفروع بالريال"); return }
  app.showReport(start(app, spec, more));
}

/* ───────────── المعرض ───────────── */

const SHOWN = 9;

/** السؤال، وتحته جوابه من بيانات الآن: معلومة سريعة بلا فتح التقرير */
function card(app, action, { id, title, own }, spec, only) {
  const plain = plainSpec(spec), answer = app.peek(plain, only || {}, !spec.period), wait = spec.period ? periodText(spec.period, periodRange(spec.period, app.model.today, lastFullDay(app.model))) : "";
  return html`<button class="ivp-ready" data-key="${id}" data-do="pivot.${action}" data-arg="${id}"><b${own && html` data-notr`}>${title}</b><small>${answer ? rich(shortAnswer(app.model, plain, answer)) : wait}</small>${arrow("next")}</button>`;
}

export function galleryView(app) {
  const money = app.source.canMoney, { group, all } = app.state.pivot, view = app.state.view;
  const groups = READY_GROUPS.map((title, id) => ({ id, title, list: READY.filter(r => r.group === id && canShow(app, r)).map(r => [r, allowedSpec(r, money)]).filter(x => x[1]) })).filter(g => g.list.length), open = groups.find(g => g.id === group) || groups[0];
  const own = list => list.map(r => [r, allowedSpec(r.spec, money)]).filter(x => x[1]), mine = own(saved.mine()), company = own(saved.shared(app)), last = saved.lastTable(), lastSpec = last && allowedSpec(last.spec, money);
  const kept = (title, list) => list.length > 0 && html`<h2 data-key="${title}">${title}</h2><div class="ivp-cards" data-key="${"c" + title}">${list.map(([r, spec]) => card(app, "mine", { id: r.id, title: r.name, own: true }, spec, r.filters || {}))}</div>`;
  return html`
    <div class="ivp-home">
      <section class="ivd-title"><h1>أي تقرير تريد؟</h1><p>اضغط على سؤال لترى جوابه كاملاً، ثم غيّر فيه ما تشاء. الأجوبة عن ${periodText(view.period, periodRange(view.period, app.model.today, lastFullDay(app.model)))}.</p></section>
      <button class="ivp-new" data-do="pivot.fresh"><span class="ivd-mark">${icon("plus")}</span><span><b>ركّب تقريرك بنفسك</b><small>جملة واحدة تختار كلماتها: اعرض ماذا، وحسب ماذا</small></span>${arrow("next")}</button>
      ${kept("تقاريري", mine)}${kept("تقارير الشركة", company)}
      ${lastSpec && canShow(app, lastSpec) && !last.saved && html`<p class="ivp-last">آخر تقرير فتحته: <button class="ivd-inline" data-do="pivot.last">${lastSpec.title || describe(normal(lastSpec))} ${arrow("next")}</button></p>`}
      <div class="ivp-groups">${segment("pivot.group", groups.map(g => [g.id, g.title]), open.id, "موضوع التقارير")}</div>
      <div class="ivp-cards" data-key="${"g" + open.id}">${open.list.slice(0, all ? 99 : SHOWN).map(([r, spec]) => card(app, "open", r, spec))}</div>
      ${!all && open.list.length > SHOWN && html`<button class="iv-link ivd-smore" data-do="pivot.all">اعرض باقي أسئلة «${open.title}» (${open.list.length - SHOWN})</button>`}
    </div>`;
}

/* ───────────── شريط الفلاتر المشترك على فلاتر التقرير ───────────── */

const PARTS = { places: "place", vendors: "vendor", items: "item", color: "color", size: "size" };
const stateOf = app => { const { filters, period } = app.view, s = { period }; for (const part in PARTS) s[part] = filters[PARTS[part]] || []; return s };
function setFilters(app, change) {
  const next = Object.assign({}, app.view.filters); let touched = false;
  for (const part in PARTS) if (change[part]) { touched = true; if (change[part].length) next[PARTS[part]] = change[part]; else delete next[PARTS[part]] }
  if (touched) app.change("filters", next);
  if (change.period) app.change("period", change.period);
  app.redraw();
}
const bar = filterBar("pivot", setFilters, app => app.setFilters({}), { state: stateOf, order: ["places", "period", "vendors", "items", "color", "size"], tight: true, dates: compareMenu });

/* ───────────── الصفحة ───────────── */

/** السؤال الذي فُتح به، أو اسم التقرير، أو وصف ما فيه */
const titleOf = app => app.state.asked || app.table.spec.title || describe(app.table.spec);
/** ما كتبه المستخدم بنفسه لا يُترجم */
const isOwnTitle = app => !!app.state.asked || !!app.table.spec.own;
const LIMITS = [[0, "كل السطور"], [10, "أول 10"], [20, "أول 20"], [50, "أول 50"]];

function tools(app, now) {
  const { table } = app, off = now ? "" : html` disabled`, tool = (id, picture, text, attrs, on) => html`<button class="iv-icon wide${on ? " on" : ""}" data-key="${id}" data-do="pivot.${id}"${attrs}>${icon(picture)}<span>${text}</span></button>`;
  return html`<div class="iv-row iv-tools ivp-tools">${tool("excel", "excel", "إكسل", off)}${tool("print", "print", "طباعة", off)}${tool("keep", "star", table.saved ? "محفوظ" : "احفظ", "", !!table.saved)}</div>`;
}

export function view(app) {
  const { table } = app, { spec, naming } = table, now = app.pivot(), extra = extraFilters(app).concat(conditions(app));
  const chart = now && chartKind(spec) ? reportChart(app, ...chartOf(now.pivot, spec), roomInCard()) : "", can = spec.rows.length > 1 && !spec.flat;
  return html`
    <div class="ivp">
      <button class="iv-link ivd-back" data-key="back" data-do="app.back">${arrow("back")} كل التقارير</button>
      <section class="ivp-build" data-key="build">${sentence(app)}</section>
      ${bar.view(app, addFilter())}
      ${extra.length > 0 && html`<div class="iv-row ivp-conds" data-key="conds">${extra}</div>`}
      <section class="iv-card flush ivp-card" data-key="table">
        <div class="iv-title"><div><h1 class="small"${isOwnTitle(app) && html` data-notr`}>${titleOf(app)}</h1><p class="ivp-say">${now ? rich(summary(app, now.pivot)) : loadingLine("50%", "18px")}</p></div>${tools(app, now)}</div>
        ${naming && html`<form class="iv-row ivp-name-form" data-key="naming"><input type="text" id="inv-name" data-in="pivot.name" maxlength="60" value="${table.name}" placeholder="اسم التقرير" aria-label="اسم التقرير"><button class="iv-btn" type="button" data-do="pivot.save">احفظ في تقاريري</button>${app.source.canSend && html`<button class="iv-btn quiet" type="button" data-do="pivot.share">احفظه للشركة</button>`}<button class="iv-btn quiet" type="button" data-do="pivot.keep">إلغاء</button></form>`}
        ${chart && html`<div class="ivp-chart">${chart}</div>`}
        ${!now ? html`<div class="ivp-none">${Array.from({ length: 8 }, () => html`<div class="iv-line">${loadingLine("100%", "22px")}</div>`)}</div>`
          : !now.lay.lines.length ? html`<p class="ivp-none">لا توجد بيانات بهذه الاختيارات. غيّر التاريخ أو امسح الفلاتر.</p>` : grid.gridView(app, table, now.pivot, now.lay)}
        ${now && now.lay.lines.length > 0 && html`<footer class="ivp-foot"><span>${countWord(now.lay.found, "سطر واحد", "سطران", "سطور", "سطراً")}. اضغط على أي رقم لترى تفاصيله.</span>
          <span class="ivp-acts">${can && html`<button class="iv-link" data-do="pivot.level" data-arg="${table.level > 1 ? 1 : spec.rows.length}">${icon(table.level > 1 ? "minus" : "plus")}${table.level > 1 ? "اطوِ الكل" : "افتح الكل"}</button>`}${now.lay.found > 10 && html`<button class="iv-link" data-do="pivot.limits">${LIMITS.find(x => x[0] === spec.limit) ? LIMITS.find(x => x[0] === spec.limit)[1] : "أول " + spec.limit}${icon("down")}</button>`}</span></footer>`}
        ${now && notes(now)}
      </section>
    </div>`;
}

const summary = (app, pivot) => pivot.depth ? headline(app.model, ...pivot.forHeadline()) : "";
const chartOf = (pivot, spec) => { const [plain, result] = pivot.forHeadline(); return [Object.assign({}, plain, { chart: chartKind(spec), rows: spec.rows.slice(0, 1) }), result] };

/** أرقام لا تُقسم بحقول هذا التقرير: نقول السبب بدل خانات فارغة بلا تفسير */
function notes({ pivot, lay }) {
  const { total } = pivot.top(0), blind = pivot.showsPast && !(total.was && total.was.some(Boolean));
  const { missing } = pivot, list = Object.keys(missing).slice(0, 3).map(id => MEASURES[id].name + " لا يُقسم حسب " + FIELDS[missing[id]].name);
  return html`${blind && html`<p class="iv-note">لا توجد أرقام لفترة المقارنة، فلا يُحسب التغيّر. اختر فترة أحدث أو مقارنة أخرى من زر التاريخ.</p>`}${list.length > 0 && html`<p class="iv-note">${list.join("، و")}، لأن النظام لا يسجله بهذا التفصيل.</p>`}${lay.more > 0 && html`<p class="iv-note">يظهر أول ${lay.columns.length} عموداً، وبعدها ${lay.more}. اختر فترة أقصر أو قيماً أقل لترى الباقي.</p>`}`;
}

/* ───────────── الأفعال ───────────── */

const columnAt = (app, j) => app.pivot().lay.columns[Number(j)];

export const actions = Object.assign({}, bar.actions, fields.actions, {
  /* المعرض */
  group(app, id) { app.state.pivot = { group: Number(id), all: false }; app.redraw() },
  all(app) { app.state.pivot = Object.assign({}, app.state.pivot, { all: true }); app.redraw() },
  open(app, id) { app.openReport(READY.find(r => r.id === id), { filters: {} }) },
  mine(app, id) { const r = saved.find(app, id); if (r) load(app, r.spec, { saved: r.id, filters: r.filters, level: r.level }) },
  fresh(app) { load(app, FIRST) },
  last(app) { const last = saved.lastTable(); if (last) load(app, last.spec, Object.assign({}, last.own, { level: last.level, saved: last.saved })) },

  /* الجدول */
  toggle(app, i) { const { table } = app, now = app.pivot(), path = now.pivot.path(now.lay.lines[Number(i)]); if (table.flips.has(path)) table.flips.delete(path); else table.flips.add(path); app.redraw() },
  level(app, n) { const { table } = app; Object.assign(table, { level: Number(n), flips: new Set(), top: 0 }); app.keepTable(); app.redraw() },
  sort(app, j) { const { spec } = app.table, column = columnAt(app, j), path = column.col.path || "", { sort } = spec, on = sort ? sort.by === column.i && (sort.col || "") === path : !column.i && !path && !FIELDS[spec.rows[0]].time, down = on ? !!(sort && !sort.down) : true; edit(app, next => { next.sort = { by: column.i, down, col: path || undefined } }) },
  limits(app, arg, el) { openMenu(el, () => html`<div class="iv-list">${LIMITS.map(([n, text]) => html`<button data-do="pivot.limit" data-arg="${n}" aria-selected="${app.table.spec.limit === n}"><span>${text}</span></button>`)}</div>`) },
  limit(app, n) { closeMenu(); edit(app, spec => { spec.limit = Number(n) }) },
  dropCondition: fields.dropCondition,
  openItem(app, id) { const { period } = app.view; app.openItem(app.model.codes.list[Number(id)]); app.state.move = Object.assign({}, app.state.move, { period }); app.redraw() },

  detail(app, arg) { openDetail(app, arg) },
  detailExcel(app) { saveDetail(app) },
  closeDetail() { closeSheet() },
  excel(app) { const now = app.pivot(); if (now) saveExcel(app, now) },
  print(app) { const now = app.pivot(); if (now) printPivot(app, titleOf(app), now, summary(app, now.pivot), aboutLines(app, now.pivot)) },

  keep(app) {
    const { table } = app;
    if (table.saved && saved.shared(app).some(r => r.id === table.saved)) {
      if (!app.source.canSend) { app.toast("تقارير الشركة يزيلها المالك"); return }
      saved.keepShared(app, table.saved, null).then(() => { table.saved = ""; app.toast("أُزيل من تقارير الشركة"); app.redraw() }, () => app.toast("تعذّر الحفظ، تحقق من الاتصال"));
      return;
    }
    if (table.saved) { saved.dropMine(table.saved); table.saved = ""; app.toast("أُزيل من تقاريري"); app.keepTable(); app.redraw(); return }
    table.naming = !table.naming; table.name = titleOf(app).slice(0, 60);
    app.redraw();
    const input = document.getElementById("inv-name"); if (input) { input.focus(); input.select() }
  },
  save(app) {
    const report = toSave(app);
    if (saved.keepMine(report)) kept(app, report, "حُفظ في تقاريري على هذا الجهاز"); else app.toast("تعذّر الحفظ على هذا الجهاز");
  },
  share(app) {
    const report = toSave(app), { id } = report;
    if (saved.shared(app).length >= saved.MOST_SHARED) { app.toast("تقارير الشركة 12 تقريراً على الأكثر، أزل واحداً منها أولاً"); return }
    saved.keepShared(app, id, Object.assign({}, report, { id: undefined })).then(() => kept(app, report, "حُفظ، ويراه كل من له قسم تحليل المخزون"), error => app.toast(saveError(error, "ليس لك صلاحية حفظ تقارير الشركة")));
  }
});

/** تعريف التقرير كما يُحفظ: بفترته وفلاتره وترتيبه */
function toSave(app) {
  const { spec, name: typed, level } = app.table, title = String(typed || "").trim() || describe(spec);
  return { id: "r" + Date.now().toString(36), name: title, spec: Object.assign({}, spec, { title, own: true, period: app.view.period, compare: app.view.compare, id: undefined }), filters: app.view.filters, level };
}
function kept(app, { id, name: title }, text) {
  const { table } = app;
  Object.assign(table, { saved: id, naming: false, spec: Object.assign({}, table.spec, { title, own: true }) });
  app.toast(text); app.keepTable(); app.redraw();
}

export const inputs = Object.assign({}, bar.inputs, { name(app, value) { app.table.name = value } });

/* ───────────── ما وراء الرقم ───────────── */

let opened = null;
const MOST_DETAIL = 200;

function openDetail(app, arg) {
  const [r, c] = arg.split("|").map(Number), now = app.pivot(), line = now && (r === now.lay.lines.length ? now.lay.total : now.lay.lines[r]), column = now && now.lay.columns[c];
  if (!line || !column || !grid.canDetail(now.pivot, line, column, now.pivot.value(line, column))) return;
  const base = baseOf(column.token), found = now.pivot.detail(line, column.col, base);
  if (!found) return;
  opened = Object.assign(found, { base, where: [grid.lineText(app, now.pivot, line), grid.colText(app, now.pivot, column.col)].filter(Boolean).join(" · "), named: line.kind === "row" });
  openSheet(() => detailView(app));
}

function detailView(app) {
  const { fields: list, rows, base, where, named, total } = opened, { model } = app, cell = (f, id) => f === "item" ? html`<span data-notr><b>${model.codes.list[id]}</b> ${model.nameOf(id)}</span>` : grid.fieldValue(app, f, id);
  return html`<header><div><h2>${MEASURES[base].name}: ${withUnit(total, unitOf(base))}</h2><small${named && html` data-notr`}>${where}</small></div><button class="iv-icon" data-do="pivot.closeDetail" aria-label="إغلاق">${icon("close")}</button></header>
    <div class="ivp-detail"><table class="iv-table"><thead><tr>${list.map(f => html`<th>${FIELDS[f].name}</th>`)}<th class="n">${MEASURES[base].short}</th></tr></thead>
    <tbody>${rows.slice(0, MOST_DETAIL).map(x => html`<tr>${list.map((f, i) => html`<td>${cell(f, x.ids[i])}</td>`)}<td class="n strong">${grid.valueText(base, x.v[0])}</td></tr>`)}</tbody></table></div>
    <footer><button class="iv-btn" data-do="pivot.detailExcel">${icon("excel")}إكسل</button><small>${rows.length > MOST_DETAIL ? "أول " + MOST_DETAIL + " سطر من " + comma(rows.length) + "، والإكسل فيه الكل" : countWord(rows.length, "سطر واحد", "سطران", "سطور", "سطراً")}</small></footer>`;
}

/* ───────────── إكسل ───────────── */

/** ما بُني عليه التقرير بكلمات، للإكسل والطباعة: الفترة والمقارنة والفلاتر وما لم يصل */
function aboutLines(app, pivot) {
  const { model, view } = app, { from, to, compare } = pivot.query, missing = app.source.missingMonths(from, to);
  const label = (field, text) => { const known = (field === "place" || field === "cover") && valuesOf(app, field).find(x => x.text === text); return known ? known.label : FIELDS[field] && FIELDS[field].said || field === "weekday" ? labelOf(model, field, Number(text)) : text };
  return [["الفترة", periodText(view.period, periodRange(view.period, model.today, lastFullDay(model))) + " (" + toIso(from) + " إلى " + toIso(to) + ")"]]
    .concat(pivot.past ? [["المقارنة", compareName(compare)]] : [])
    .concat(Object.keys(view.filters).filter(field => view.filters[field].length).map(field => [field === "name" ? "الاسم" : FIELDS[field].name, view.filters[field].map(text => label(field, text)).join("، ")]))
    .concat(Object.keys(pivot.spec.hide).filter(field => pivot.spec.hide[field].length).map(field => ["بلا " + FIELDS[field].name, pivot.spec.hide[field].map(text => label(field, text)).join("، ")]))
    .concat([["الرصيد حتى", new Date(app.source.stockAt + 3 * 36e5).toISOString().slice(0, 16).replace("T", " ")]])
    .concat(missing.length ? [["لم تصل مبيعات", monthsText(missing)]] : []);
}
const cleanName = text => text.replace(/[\\/?*[\]:؟]/g, " ").replace(/\s+/g, " ").trim();

function saveExcel(app, now) {
  const title = titleOf(app), sheet = excelSheets(app, now);
  saveFile(app.ctx.xlsx([{ name: cleanName(title).slice(0, 30) || "التقرير", rtl: true, rows: sheet.rows, w: sheet.widths }, { name: "عن التقرير", rtl: true, rows: [["التقرير", title]].concat(aboutLines(app, now.pivot)), w: [18, 60] }]), cleanName(title).replace(/ /g, "-") + ".xlsx");
}
function saveDetail(app) {
  const { fields: list, rows, base, where } = opened, { model } = app, head = list.reduce((all, f) => all.concat(f === "item" ? ["الكود", "اسم الصنف"] : FIELDS[f].name), []).concat(MEASURES[base].name);
  const text = (f, id) => f === "item" ? [model.codes.list[id], model.nameOf(id)] : f === "day" ? toIso(id) : labelOf(model, f, id);
  saveFile(app.ctx.xlsx([{ name: "التفاصيل", rtl: true, rows: [head].concat(rows.map(x => list.reduce((all, f, i) => all.concat(text(f, x.ids[i])), []).concat(Math.round(x.v[0] * 100) / 100))), w: head.map(() => 16) }]), cleanName(MEASURES[base].short + " " + where).slice(0, 80).replace(/ /g, "-") + ".xlsx");
}
