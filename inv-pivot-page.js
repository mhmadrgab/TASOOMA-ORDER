/*
  inv-pivot-page.js — صفحة «الجدول المحوري»: تركّب أي تقرير بالسحب أو الضغط، وتجمع وتفتح وتطوي مثل PivotTable في إكسل.

  الجدول المفتوح app.table:
    { spec, level, flips, colFlips, own, sel, saved, undo, redo, … }
    level = كم مستوى مفتوح، flips = سطور تخالفه، own = فترته وفلاتره الخاصة، sel = الخانات المحددة
  صفحتان بنفس الشكل: reports جدول المستخدم (يبقى كما تركه)، و report جدول فُتح من سؤال أو صفحة أخرى وله «رجوع».
  الحساب في inv-pivot.js، والشبكة inv-pivot-grid.js، والبناء inv-pivot-fields.js، والمحفوظ inv-pivot-saved.js.
*/

import { canSplit, FIELDS, labelOf, lastFullDay, MEASURES } from "./inv-query.js";
import { allowedSpec, comma, compareName, countWord, headline, monthsText, periodRange, periodText, plainSpec, READY, READY_GROUPS, shortAnswer, textOf, withUnit } from "./inv-report.js";
import { baseOf, modeOf, MODES, normal, tokenOf, unitOf } from "./inv-pivot.js";
import { toIso } from "./inv-model.js";
import { closeMenu, closeSheet, html, icon, loadingLine, menuOpen, openMenu, openSheet, redrawMenu, rich, roomInCard, saveFile } from "./inv-ui.js";
import { openFor, valuesOf } from "./inv-filters.js";
import { chartKind, excelSheets, printPivot, reportChart } from "./inv-table.js";
import { saveError } from "./inv-parts.js";
import * as grid from "./inv-pivot-grid.js";
import * as fields from "./inv-pivot-fields.js";
import * as saved from "./inv-pivot-saved.js";

const { add, conditions, describe, edit, fieldList, modesFor, searchField, zones } = fields;
export const { canShow, drop } = fields;

/* ───────────── الجدول المفتوح ───────────── */

const FIRST = { rows: ["place", "item"], values: ["sold", "sold|rate", "amt", "on", "days"] };
const blank = () => ({ level: 1, flips: new Set(), colFlips: new Set(), own: null, sel: null, saved: "", naming: false, name: "", undo: [], redo: [], top: 0, height: 0 });

/** تعريف ← جدول. فترته ومقارنته وفلاتره الثابتة تنتقل إلى own، فتظهر في الشريط وتُغيَّر منه */
export function start(app, wanted, more) {
  const { filters, period, compare, saved: id, level } = more || {}, spec = normal(wanted), own = {}, only = wanted.only || {};
  const mixed = filters || (Object.keys(only).length ? app.state.view.filters : null);
  if (mixed) own.filters = Object.assign({}, mixed, only);
  if (wanted.period || period) own.period = wanted.period || period;
  if (compare !== undefined || wanted.compare !== undefined) own.compare = compare !== undefined ? compare : wanted.compare;
  Object.assign(spec, { period: undefined, compare: undefined, only: undefined });
  return Object.assign(blank(), { spec, saved: id || "", level: level || 1, own: Object.keys(own).length ? own : null });
}

/** أول فتح: آخر جدول على هذا الجهاز، وإلا الجدول الأول */
export function begin(app) {
  const last = saved.lastTable(), money = app.source.canMoney, spec = last && allowedSpec(last.spec, money);
  if (!spec || !canShow(app, spec)) return start(app, allowedSpec(FIRST, money));
  return Object.assign(start(app, spec, { level: last.level, saved: last.saved }), { own: last.own || null });
}
export const keep = table => saved.keepLast({ spec: table.spec, level: table.level, own: table.own, saved: table.saved });

/** جدول جاهز أو محفوظ في مكان المفتوح، و«تراجع» يعيد ما كان */
function load(app, wanted, more) {
  const spec = allowedSpec(wanted, app.source.canMoney);
  if (!spec) { app.toast("هذا التقرير بالريال، ويحتاج صلاحية مبيعات الفروع بالريال"); return }
  fields.remember(app);
  const { undo, redo, height, side } = app.table;
  Object.assign(app.table, start(app, spec, more), { undo, redo, height, side });
  Object.assign(app.state, { own: app.table.own, asked: "" });
  closeMenu(); app.keepTable(); app.redraw();
}

/* ───────────── الصفحة ───────────── */

/** السؤال الذي فُتح به، أو اسم الجدول، أو وصف ما فيه */
const titleOf = app => app.state.asked || app.table.spec.title || describe(app.table.spec) || "جدول جديد";
/** ما كتبه المستخدم بنفسه لا يُترجم */
const isOwnTitle = app => !!app.state.asked || !!app.table.spec.own;
const hasPanel = app => app.state.pivot.panel && window.innerWidth > 1000;

function tools(app, now) {
  const { table } = app, off = now ? "" : html` disabled`, { panel } = app.state.pivot, tool = (id, picture, text, attrs, on) => html`<button class="iv-icon wide${on ? " on" : ""}" data-key="${id}" data-do="pivot.${id}"${attrs}>${icon(picture)}<span>${text}</span></button>`;
  return html`<div class="iv-row iv-tools ivp-tools">
    <button class="iv-icon" data-key="undo" data-do="pivot.undo" aria-label="تراجع" data-tip="تراجع"${!table.undo.length && html` disabled`}><span class="iv-flip">${icon("undo")}</span></button>
    ${tool("excel", "excel", "إكسل", off)}${tool("print", "print", "طباعة", off)}${tool("keep", "star", table.saved ? "محفوظ" : "احفظ", "", !!table.saved)}
    ${tool("ready", "table", "جداول جاهزة", "", hasPanel(app) && panel === "ready")}${tool("fields", "tune", "الحقول", "", hasPanel(app) && panel === "fields")}
  </div>`;
}

export function view(app) {
  const { table } = app, { spec, naming } = table, now = spec.values.length ? app.pivot() : null, side = hasPanel(app);
  const chart = now && chartKind(spec) && !table.noChart ? reportChart(app, ...chartOf(now.pivot, spec), roomInCard() - (side ? 300 : 0)) : "";
  return html`
    <div class="ivp">
      <div class="iv-title"><div><h1 class="small"${isOwnTitle(app) && html` data-notr`}>${titleOf(app)}</h1><p class="ivp-say">${!spec.values.length ? "" : now ? rich(sentence(app, now.pivot)) : loadingLine("50%", "18px")}</p></div>${tools(app, now)}</div>
      ${naming && html`<form class="iv-card iv-row ivp-name-form" data-key="naming"><input type="text" id="inv-name" data-in="pivot.name" maxlength="60" value="${table.name}" placeholder="اسم الجدول" aria-label="اسم الجدول"><button class="iv-btn" type="button" data-do="pivot.save">احفظ في جداولي</button>${app.source.canSend && html`<button class="iv-btn quiet" type="button" data-do="pivot.share">احفظه للشركة</button>`}<button class="iv-btn quiet" type="button" data-do="pivot.keep">إلغاء</button></form>`}
      <div class="ivp-split${side ? " open" : ""}">
        <section class="iv-card flush ivp-card" data-key="table">
          ${zones(app)}${conditions(app)}
          ${chart && html`<div class="ivp-chart">${chart}</div>`}
          ${!spec.values.length ? html`<p class="ivp-none">أضف رقماً ليظهر الجدول: اضغط «الحقول» واختر، أو ابدأ من «جداول جاهزة».</p>`
            : !now ? html`<div class="ivp-none">${Array.from({ length: 8 }, () => html`<div class="iv-line">${loadingLine("100%", "22px")}</div>`)}</div>`
              : !now.lay.lines.length && spec.rows.length ? html`<p class="ivp-none">لا توجد بيانات بهذه الاختيارات.</p>` : grid.gridView(app, table, now.pivot, now.lay)}
          ${now && notes(now)}
          ${now && html`<footer class="ivp-status">${status(app)}</footer>`}
        </section>
        ${side && html`<aside class="iv-card ivp-side" data-key="side" data-drop="out" style="max-height:${table.side || 600}px">${panelView(app)}</aside>`}
      </div>
    </div>`;
}

function sentence(app, pivot) { return pivot.depth ? headline(app.model, ...pivot.forHeadline()) : "" }
const chartOf = (pivot, spec) => { const [plain, result] = pivot.forHeadline(); return [Object.assign({}, plain, { chart: chartKind(spec), rows: spec.rows.slice(0, 1) }), result] };

/** أرقام لا تُقسم بحقول هذا الجدول: نقول السبب بدل خانات فارغة بلا تفسير */
function notes({ pivot, lay }) {
  const { total } = pivot.top(0), blind = pivot.showsPast && !(total.was && total.was.some(Boolean));
  const { missing } = pivot, list = Object.keys(missing).slice(0, 3).map(id => MEASURES[id].name + " لا يُقسم حسب " + FIELDS[missing[id]].name);
  return html`${blind && html`<p class="iv-note">لا توجد أرقام لفترة المقارنة، فلا يُحسب التغيّر. اختر فترة أحدث أو مقارنة أخرى من زر الفترة.</p>`}${list.length > 0 && html`<p class="iv-note">${list.join("، و")}، لأن النظام لا يسجله بهذا التفصيل.</p>`}${lay.more > 0 && html`<p class="iv-note">يظهر أول ${lay.columns.length} عموداً، وبعدها ${lay.more}. اختر فترة أقصر أو قيماً أقل لترى الباقي.</p>`}`;
}

export function status(app) {
  const now = app.pivot(), picked = now && grid.selected(app);
  if (!now) return "";
  const copy = html`<button class="iv-link" data-do="pivot.copy">${icon("copy")}نسخ</button>`;
  if (!picked) return html`<span class="iv-note">${now.pivot.depth ? (now.lay.lines.some(line => line.kind === "rest") ? "أول " + now.pivot.spec.limit + " من " : "") + countWord(now.lay.found, "سطر واحد", "سطران", "سطور", "سطراً") + ". " : ""}اضغط أي رقم لترى ما وراءه، أو اسحب على أرقام لجمعها.</span>`;
  if (picked.one) {
    const { line, column, value } = picked, where = [grid.lineText(app, now.pivot, line), grid.colText(app, now.pivot, column.col)].filter(Boolean).join(" · ");
    return html`<span class="ivp-picked"><b>${grid.tokenName(column.token)}: ${grid.valueText(column.token, value) || "0"}</b> <small>${rich(line.kind === "row" ? "\u2068" + where + "\u2069" : where)}</small></span><span class="ivp-acts">${canDetail(now, picked) && html`<button class="iv-link" data-do="pivot.detail">${icon("search")}تفاصيل الرقم</button>`}${copy}</span>`;
  }
  const { count, sum, average, most, unit } = picked, pair = (label, v) => v !== null && html`<span>${label} <b>${grid.valueText(unitToken(unit), v)}</b></span>`;
  return html`<span class="ivp-sums">${pair("المجموع", sum)}${pair("المتوسط", average)}${pair("الأعلى", most)}<span>العدد <b>${comma(count)}</b></span></span><span class="ivp-acts">${copy}</span>`;
}
/** أي رقم بنفس الوحدة، ليُكتب المجموع بشكلها */
const unitToken = unit => Object.keys(MEASURES).find(id => MEASURES[id].unit === unit) || "sold";
const canDetail = ({ pivot }, { line, column, value }) => !!value && !(line.kind === "rest") && !(line.kind === "total" && pivot.kept && pivot.spec.flat) && ["place", "item", "day", "slip"].some(f => canSplit(baseOf(column.token), f));

/* ───────────── اللوحة الجانبية: الحقول، والجداول الجاهزة ───────────── */

function panelView(app) {
  const { panel, search } = app.state.pivot, tab = (id, text) => html`<button aria-pressed="${panel === id}" data-do="pivot.panel" data-arg="${id}">${text}</button>`;
  return html`<div class="iv-seg" data-key="seg" role="group">${tab("fields", "الحقول")}${tab("ready", "جداول جاهزة")}</div>
    ${panel === "fields" ? html`${searchField(search, "pivot.search")}<div class="ivp-scroll" data-key="fields">${fieldList(app, search, "", "pivot.pick")}</div>` : html`<div class="ivp-scroll" data-key="ready">${readyList(app)}</div>`}`;
}

/** السؤال، وتحته جوابه من بيانات الآن: معلومة سريعة بلا فتح الجدول */
function readyLine(app, action, { id, title, own }, spec, only) {
  const plain = plainSpec(spec), answer = app.peek(plain, only), wait = spec.period ? periodText(spec.period, periodRange(spec.period, app.model.today, lastFullDay(app.model))) : "";
  return html`<button class="ivp-ready" data-key="${id}" aria-current="${app.table.saved === id || app.table.spec.id === id}" data-do="pivot.${action}" data-arg="${id}"><b${own && html` data-notr`}>${title}</b><small>${answer ? rich(shortAnswer(app.model, plain, answer)) : wait}</small></button>`;
}

function readyList(app) {
  const money = app.source.canMoney, open = app.state.pivot.group, own = (title, list) => { const seen = list.map(r => [r, allowedSpec(r.spec, money)]).filter(x => x[1]); return seen.length > 0 && html`<h3 data-key="h-${title}">${title}</h3><div data-key="l-${title}">${seen.map(([r, spec]) => readyLine(app, "mine", { id: r.id, title: r.name, own: true }, spec, r.filters || {}))}</div>` };
  const groups = READY_GROUPS.map((title, id) => ({ id, title, list: READY.filter(r => r.group === id && canShow(app, r)).map(r => [r, allowedSpec(r, money)]).filter(x => x[1]) })).filter(g => g.list.length);
  return html`${own("جداول الشركة", saved.shared(app))}${own("جداولي", saved.mine())}
    ${groups.map(g => html`<section data-key="g-${g.id}"><button class="ivp-groupname" aria-expanded="${g.id === open}" data-do="pivot.group" data-arg="${g.id}"><span>${g.title}</span>${icon(g.id === open ? "up" : "down")}</button>${g.id === open && g.list.map(([r, spec]) => readyLine(app, "open", r, spec))}</section>`)}`;
}

/* ───────────── القوائم ───────────── */

const row = (action, arg, text, picture, on) => html`<button data-do="pivot.${action}" data-arg="${arg}"${on !== undefined && html` aria-selected="${on}"`}>${picture && icon(picture)}<span>${text}</span></button>`;

/** قائمة لها صفحات داخلها: رأس السطر ← «فصّله حسب» ← الحقول */
let step = null;
function menu(app, anchor, first) {
  step = first;
  openMenu(anchor, () => step(app));
}
const turn = next => { step = next; redrawMenu() };

const lineAt = (app, arg) => app.pivot().lay.lines[Number(arg)], columnAt = (app, arg) => app.pivot().lay.columns[Number(arg)];
const SPLITS = ["item", "place", "size", "color", "month", "vendor", "dept", "cls", "week", "day", "tone", "cover", "weekday", "from", "to", "slip", "hour", "reason", "year"];

function rowMenu(app, arg) {
  const line = lineAt(app, arg), { spec } = app.table, field = spec.rows[line.d - 1], id = line.ids[line.d - 1];
  if (line.kind !== "row") return "";
  const place = field === "place" && app.model.places[id], text = spec.flat ? "هذا السطر" : "هذا";
  return html`<p class="iv-cap">${html`<span data-notr>${grid.lineText(app, app.pivot().pivot, line)}</span>`}</p><div class="iv-list">
    ${!spec.flat && spec.rows.length < 4 && row("splitMenu", arg, "فصّله حسب…", "table")}
    ${field === "item" && row("openItem", id, "افتح صفحة الصنف", "search")}${place && place.kind === "br" && row("openBranch", id, "افتح صفحة الفرع", "store")}
    ${row("only", "r|" + arg, "أظهر " + text + " فقط", "check")}${!spec.flat && row("hide", "r|" + arg, "استبعده من الجدول", "close")}
  </div>`;
}
const splitMenu = arg => app => {
  const { spec } = app.table, list = SPLITS.filter(f => !fields.isUsed(spec, f) && fields.fieldsNow(app).some(([, ids]) => ids.indexOf(f) >= 0) && spec.values.some(v => canSplit(baseOf(v), f)));
  return html`<p class="iv-cap">فصّله حسب</p><div class="iv-list">${list.map(f => row("split", arg + "|" + f, FIELDS[f].name))}</div>`;
};

function rowsMenu(app) {
  const { spec, level } = app.table, { sort } = spec, named = sort && sort.by === "name";
  return html`<div class="iv-list">
    ${spec.rows.length > 1 && !spec.flat && spec.rows.slice(0, -1).map((f, i) => row("level", i + 2, "افتح حتى " + FIELDS[spec.rows[i + 1]].name, "plus", level === i + 2))}
    ${spec.rows.length > 1 && !spec.flat && row("level", 1, "اطوِ الكل", "minus", level === 1)}
    ${row("sortName", "up", "رتّب " + FIELDS[spec.rows[0]].name + " من الأول للأخير", "down", !!named && !sort.down)}${row("sortName", "down", "رتّب " + FIELDS[spec.rows[0]].name + " من الأخير للأول", "up", !!named && !!sort.down)}
    ${chartKind(spec) && row("chart", "", app.table.noChart ? "أظهر الرسم" : "أخفِ الرسم", "line")}
    ${spec.rows.length > 1 && row("flat", "", "كل حقل في عمود، بلا مجاميع فرعية", "columns", !!spec.flat)}
  </div>`;
}

const LIMITS = [[0, "الكل"], [10, "أول 10"], [20, "أول 20"], [50, "أول 50"]];
const valueMenu = arg => app => {
  const column = columnAt(app, arg), { spec } = app.table;
  if (!column) return "";
  const { token } = column, { sort } = spec, base = baseOf(token), on = sort && sort.by === column.i && (sort.col || "") === (column.col.path || ""), limited = (spec.having || []).find(h => h.value === base && h.min !== undefined);
  return html`<p class="iv-cap">${grid.tokenName(token)}</p>
    <div class="iv-list">${row("sortBy", arg + "|down", "من الأكبر إلى الأصغر", "down", !!on && sort.down)}${row("sortBy", arg + "|up", "من الأصغر إلى الأكبر", "up", !!on && !sort.down)}</div>
    ${spec.rows.length > 0 && html`<div class="iv-seg ivp-limits" role="group" aria-label="عدد السطور">${LIMITS.map(([n, text]) => html`<button aria-pressed="${spec.limit === n}" data-do="pivot.limit" data-arg="${n}|${arg}">${text}</button>`)}</div>
    <label class="ivp-atleast">أخفِ ما هو أقل من<input type="number" inputmode="numeric" min="0" data-in="pivot.atLeast" data-arg="${base}" value="${limited ? limited.min : ""}" placeholder="0"></label>`}
    <div class="iv-list">${row("showAs", arg, "اعرضه بطريقة أخرى…", "edit")}${row("remove", token, "أزل هذا الرقم", "close")}</div>`;
};
/** الضغط على الاسم يبدّل العمود، و«＋» يضيف عموداً بجانبه */
const showAs = token => app => {
  const { spec } = app.table;
  return html`<p class="iv-cap">اعرض ${MEASURES[baseOf(token)].short} كـ</p><div class="iv-list">${modesFor(spec, token).map(mode => { const next = tokenOf(baseOf(token), mode), used = spec.values.indexOf(next) >= 0; return html`<div class="ivp-mode" data-key="${mode || "itself"}"><button aria-selected="${mode === modeOf(token)}" data-do="pivot.mode" data-arg="${token}>${mode}"><span>${MODES[mode].name}</span></button><button class="ivp-plus" data-do="pivot.addMode" data-arg="${next}" aria-label="أضفه بجانبه" data-tip="أضفه بجانبه"${used && html` disabled`}>${icon("plus")}</button></div>` })}</div>`;
};

const chipMenu = (zone, id) => app => {
  const { spec } = app.table;
  if (zone === "values") { const at = app.pivot() ? app.pivot().lay.columns.findIndex(c => c.token === id) : -1; return at >= 0 ? valueMenu(at)(app) : html`<div class="iv-list">${row("remove", id, "أزل هذا الرقم", "close")}</div>` }
  const at = spec[zone].indexOf(id), other = zone === "rows" ? "cols" : "rows";
  return html`<p class="iv-cap">${FIELDS[id].name}</p><div class="iv-list">
    ${at > 0 && row("move", zone + "|" + id + "|" + (at - 1), "قدّمه", "up")}${at < spec[zone].length - 1 && row("move", zone + "|" + id + "|" + (at + 2), "أخّره", "down")}
    ${row("move", other + "|" + id, zone === "rows" ? "انقله إلى الأعمدة" : "انقله إلى الصفوف", "swap")}
    ${!FIELDS[id].time && row("filter", id, "اختر قيماً منه", "tune")}${row("remove", id, "أزله من الجدول", "close")}</div>`;
};
const colMenu = arg => app => {
  const { col } = columnAt(app, arg) || {}, { spec } = app.table;
  if (!col) return "";
  const many = spec.values.length > 1;
  return html`<div class="iv-list">${!many && html`${row("sortBy", arg + "|down", "من الأكبر إلى الأصغر", "down")}${row("sortBy", arg + "|up", "من الأصغر إلى الأكبر", "up")}`}
    ${many && row("sortBy", arg + "|down", "رتّب السطور بهذا العمود", "down")}${col.c > 0 && html`${row("only", "c|" + arg, "أظهر هذا فقط", "check")}${row("hide", "c|" + arg, "استبعده من الجدول", "close")}`}</div>`;
};
const addMenu = zone => app => html`${searchField(app.state.pivot.search, "pivot.search")}<div class="ivp-scroll">${fieldList(app, app.state.pivot.search, zone === "values" ? "values" : "fields", "pivot.pickInto")}</div>`;

/* ───────────── الأفعال ───────────── */

/** يصفّي بقيمة سطر أو عمود. الشهر والأسبوع واليوم والسنة تصير فترة */
function only(app, field, id) {
  const { model } = app;
  if (FIELDS[field].time && field !== "weekday") { app.setTime({ period: spanOf(field, id) }); return }
  app.setFilter(field, [textOf(model, field, id)]);
}
export function spanOf(field, id) {
  const utc = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
  if (field === "month") return { from: utc(2020, id, 1), to: utc(2020, id + 1, 0) };
  if (field === "year") return { from: utc(2020 + id, 0, 1), to: utc(2020 + id, 11, 31) };
  const day = field === "week" ? id * 7 - 3 : id;
  return { from: toIso(day), to: toIso(field === "week" ? day + 6 : day) };
}
/** "r|3" سطر، "c|3" عمود ← [[حقل، قيمته]] */
function pointed(app, arg) {
  const [kind, at] = arg.split("|"), { spec } = app.table;
  if (kind === "c") { const { col } = columnAt(app, at); return [[spec.cols[col.c - 1], col.ids[col.c - 1]]] }
  const line = lineAt(app, at);
  return spec.flat ? line.ids.map((id, i) => [spec.rows[i], id]) : [[spec.rows[line.d - 1], line.ids[line.d - 1]]];
}

const sortTo = (app, by, down, col) => edit(app, spec => { spec.sort = { by, down, col: col || undefined } });
/** «التغيّر» بلا فترة مقارنة لا يُحسب: تُختار نفس الفترة من العام الماضي */
const compared = (app, token) => { if (MODES[modeOf(token)].compared && !app.view.compare) { app.change("compare", "year", true); app.redraw() } };

export const actions = {
  undo: fields.undo, redo: fields.redo, swap: fields.swap,
  fields(app, arg, el) { panel(app, "fields", el) },
  ready(app, arg, el) { panel(app, "ready", el) },
  panel(app, id) { app.state.pivot.panel = id; app.state.pivot.search = ""; if (menuOpen()) redrawMenu(); app.redraw() },
  group(app, id) { const { pivot } = app.state; pivot.group = pivot.group === Number(id) ? -1 : Number(id); if (menuOpen()) redrawMenu(); app.redraw() },
  open(app, id) { const ready = READY.find(r => r.id === id); load(app, ready) },
  mine(app, id) { const r = saved.find(app, id); if (r) load(app, r.spec, { saved: r.id, filters: r.filters, level: r.level }) },

  pick(app, id) { if (fields.isUsed(app.table.spec, id)) fields.remove(app, id); else add(app, id); if (menuOpen()) redrawMenu() },
  pickInto(app, id) { if (fields.isUsed(app.table.spec, id)) fields.remove(app, id); else add(app, id, app.state.pivot.zone); redrawMenu() },
  remove(app, id) { closeMenu(); fields.remove(app, id) },
  move(app, arg) { const [zone, id, at] = arg.split("|"); closeMenu(); add(app, id, zone, at === undefined ? undefined : Number(at)) },
  addMenu(app, zone, el) { Object.assign(app.state.pivot, { zone, search: "" }); menu(app, el, addMenu(zone)) },
  chipMenu(app, arg, el) { const [zone, ...id] = arg.split("|"); menu(app, el.closest(".ivp-chip"), chipMenu(zone, id.join("|"))) },
  filter(app, id) { closeMenu(); openFor(app, id) },

  toggle(app, arg) { const { table } = app, now = app.pivot(), line = now.lay.lines[Number(arg)], path = now.pivot.path(line); if (table.flips.has(path)) table.flips.delete(path); else table.flips.add(path); table.sel = null; app.redraw() },
  foldCol(app, arg) { const { table } = app, { path } = columnAt(app, arg).col; if (table.colFlips.has(path)) table.colFlips.delete(path); else table.colFlips.add(path); table.sel = null; app.redraw() },
  level(app, n) { const { table } = app; fields.remember(app); table.level = Number(n); table.flips = new Set(); table.sel = null; table.top = 0; closeMenu(); app.keepTable(); app.redraw() },
  flat(app) { closeMenu(); edit(app, spec => { spec.flat = !spec.flat; if (spec.sort && spec.sort.by === "last") spec.sort = null }) },

  sort(app, arg) { const { spec } = app.table, column = columnAt(app, arg), path = column.col.path || "", on = spec.sort ? spec.sort.by === column.i && (spec.sort.col || "") === path : !column.i && !path && !FIELDS[(spec.rows[0] || "place")].time; sortTo(app, column.i, on ? !!(spec.sort && !spec.sort.down) : true, path) },
  sortBy(app, arg) { const [at, way] = arg.split("|"), column = columnAt(app, at); closeMenu(); sortTo(app, column.i, way === "down", column.col.path) },
  chart(app) { app.table.noChart = !app.table.noChart; closeMenu(); app.redraw() },
  sortName(app, way) { closeMenu(); sortTo(app, "name", way === "down") },
  limit(app, arg) { const [n, at] = arg.split("|"), column = columnAt(app, at), { sort } = app.table.spec; closeMenu(); edit(app, spec => { spec.limit = Number(n); if (Number(n) && !(sort && sort.by === column.i)) spec.sort = { by: column.i, down: true, col: column.col.path || undefined } }) },
  mode(app, arg) { const [token, mode] = arg.split(">"), next = tokenOf(baseOf(token), mode); closeMenu(); edit(app, spec => { spec.values = spec.values.map(x => x === token ? next : x) }); compared(app, next) },
  addMode(app, token) { closeMenu(); edit(app, spec => { const at = spec.values.reduce((last, x, i) => baseOf(x) === baseOf(token) ? i : last, -1); spec.values.splice(at + 1, 0, token) }); compared(app, token) },
  dropCondition(app, arg) {
    const [kind, which] = arg.split("|");
    edit(app, spec => {
      if (kind === "limit") spec.limit = 0;
      if (kind === "branches") spec.branches = undefined;
      if (kind === "absent") spec.absent = undefined;
      if (kind === "hide") delete spec.hide[which];
      if (kind === "min" || kind === "max") { const next = spec.having.map((h, i) => i === Number(which) ? Object.assign({}, h, { [kind]: undefined }) : h).filter(h => h.min !== undefined || h.max !== undefined); spec.having = next.length ? next : undefined }
    });
  },

  valueMenu(app, arg, el) { menu(app, el, valueMenu(arg)) },
  showAs(app, arg) { turn(showAs(columnAt(app, arg).token)) },
  colMenu(app, arg, el) { menu(app, el, colMenu(arg)) },
  rowsMenu(app, arg, el) { menu(app, el, rowsMenu) },
  rowMenu(app, arg, el) { menu(app, el, x => rowMenu(x, arg)) },
  splitMenu(app, arg) { turn(splitMenu(arg)) },
  split(app, arg) {
    const [at, field] = arg.split("|"), { table } = app, now = app.pivot(), line = now.lay.lines[Number(at)], path = now.pivot.path(line), above = []; for (let up = line.up; up; up = up.up) above.push(now.pivot.path(up));
    closeMenu();
    /* السطر وحده يُفتح، وما فوقه يبقى كما كان */
    const flips = new Set(above.filter(x => table.flips.has(x))); if (line.d >= table.level) flips.add(path);
    edit(app, spec => { spec.rows = spec.rows.filter(f => f !== field); spec.rows.splice(line.d, 0, field) }, { flips, keepLevel: true });
  },
  only(app, arg) { const list = pointed(app, arg); closeMenu(); list.forEach(([field, id]) => only(app, field, id)) },
  hide(app, arg) { const [[field, id]] = pointed(app, arg); closeMenu(); edit(app, spec => { spec.hide[field] = (spec.hide[field] || []).concat(textOf(app.model, field, id)) }) },
  openItem(app, id) { const { place } = app.view.filters; app.openItem(app.model.codes.list[Number(id)], place && { view: Object.assign({}, app.state.view, { filters: { place } }) }) },
  openBranch(app, id) { app.openBranch(app.model.places[Number(id)].raw) },

  copy(app) { grid.copySelection(app) },
  detail(app) { openDetail(app) },
  detailExcel(app) { saveDetail(app) },
  closeDetail() { closeSheet() },
  excel(app) { const now = app.pivot(); if (now) saveExcel(app, now) },
  print(app) { const now = app.pivot(); if (now) printPivot(app, titleOf(app), now, sentence(app, now.pivot), aboutLines(app, now.pivot)) },

  keep(app) {
    const { table } = app;
    if (table.saved && saved.shared(app).some(r => r.id === table.saved)) {
      if (!app.source.canSend) { app.toast("جداول الشركة يزيلها المالك"); return }
      saved.keepShared(app, table.saved, null).then(() => { table.saved = ""; app.toast("أُزيل من جداول الشركة"); app.redraw() }, () => app.toast("تعذّر الحفظ، تحقق من الاتصال"));
      return;
    }
    if (table.saved) { saved.dropMine(table.saved); table.saved = ""; app.toast("أُزيل من جداولي"); app.keepTable(); app.redraw(); return }
    table.naming = !table.naming; table.name = titleOf(app).slice(0, 60);
    app.redraw();
    const input = document.getElementById("inv-name"); if (input) { input.focus(); input.select() }
  },
  save(app) {
    const report = toSave(app);
    if (saved.keepMine(report)) kept(app, report, "حُفظ في جداولي على هذا الجهاز"); else app.toast("تعذّر الحفظ على هذا الجهاز");
  },
  share(app) {
    const report = toSave(app), { id } = report;
    if (saved.shared(app).length >= saved.MOST_SHARED) { app.toast("جداول الشركة 12 جدولاً على الأكثر، أزل واحداً منها أولاً"); return }
    saved.keepShared(app, id, Object.assign({}, report, { id: undefined })).then(() => kept(app, report, "حُفظ، ويراه كل من له قسم تحليل المخزون"), error => app.toast(saveError(error, "ليس لك صلاحية حفظ جداول الشركة")));
  }
};

/** على الشاشة الواسعة لوحة بجانب الجدول، وعلى غيرها قائمة من أسفل الشاشة */
function panel(app, id, el) {
  const { pivot } = app.state;
  if (window.innerWidth > 1000) { pivot.panel = pivot.panel === id ? "" : id; pivot.search = ""; app.redraw(); return }
  pivot.panel = id; pivot.search = "";
  menu(app, el, panelView);
}

/** تعريف الجدول كما يُحفظ: بفترته وفلاتره وترتيبه */
function toSave(app) {
  const { spec, name, level } = app.table, title = String(name || "").trim() || describe(spec);
  return { id: "r" + Date.now().toString(36), name: title, spec: Object.assign({}, spec, { title, own: true, period: app.view.period, compare: app.view.compare, id: undefined }), filters: app.view.filters, level };
}
function kept(app, { id, name: title }, text) {
  const { table } = app;
  Object.assign(table, { saved: id, naming: false, spec: Object.assign({}, table.spec, { title, own: true }) });
  app.toast(text); app.keepTable(); app.redraw();
}

let typing = 0;
export const inputs = {
  name(app, value) { app.table.name = value },
  search(app, value) { app.state.pivot.search = value; if (menuOpen()) redrawMenu(); else app.redraw() },
  /** شرط «أخفِ ما هو أقل من»: يُطبَّق بعد توقف الكتابة */
  atLeast(app, value, el) {
    const id = el.getAttribute("data-arg"); clearTimeout(typing);
    typing = setTimeout(() => { const min = value === "" ? undefined : Number(value); edit(app, spec => { const rest = (spec.having || []).filter(h => !(h.value === id && h.min !== undefined)); spec.having = min ? rest.concat({ value: id, min }) : rest.length ? rest : undefined }) }, 450);
  }
};

/* ───────────── ما وراء الرقم ───────────── */

let opened = null;
const SHOWN = 200;

function openDetail(app) {
  const now = app.pivot(), picked = now && grid.selected(app);
  if (!picked || !picked.one || !canDetail(now, picked)) return;
  const { line, column } = picked, base = baseOf(column.token), found = now.pivot.detail(line, column.col, base);
  if (!found) return;
  opened = Object.assign(found, { base, where: [grid.lineText(app, now.pivot, line), grid.colText(app, now.pivot, column.col)].filter(Boolean).join(" · "), named: line.kind === "row" });
  openSheet(() => detailView(app));
}

function detailView(app) {
  const { fields: list, rows, base, where, named, total } = opened, { model } = app, cell = (f, id) => f === "item" ? html`<span data-notr><b>${model.codes.list[id]}</b> ${model.nameOf(id)}</span>` : grid.fieldValue(app, f, id);
  return html`<header><div><h2>${MEASURES[base].name}: ${withUnit(total, unitOf(base))}</h2><small${named && html` data-notr`}>${where}</small></div><button class="iv-icon" data-do="pivot.closeDetail" aria-label="إغلاق">${icon("close")}</button></header>
    <div class="ivp-detail"><table class="iv-table"><thead><tr>${list.map(f => html`<th>${FIELDS[f].name}</th>`)}<th class="n">${MEASURES[base].short}</th></tr></thead>
    <tbody>${rows.slice(0, SHOWN).map(x => html`<tr>${list.map((f, i) => html`<td>${cell(f, x.ids[i])}</td>`)}<td class="n strong">${grid.valueText(base, x.v[0])}</td></tr>`)}</tbody></table></div>
    <footer><button class="iv-btn" data-do="pivot.detailExcel">${icon("excel")}إكسل</button><small>${rows.length > SHOWN ? "أول " + SHOWN + " سطر من " + comma(rows.length) + "، والإكسل فيه الكل" : countWord(rows.length, "سطر واحد", "سطران", "سطور", "سطراً")}</small></footer>`;
}

/* ───────────── إكسل ───────────── */

/** ما بُني عليه الجدول بكلمات، للإكسل والطباعة: الفترة والمقارنة والفلاتر وما لم يصل */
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
  saveFile(app.ctx.xlsx([{ name: cleanName(title).slice(0, 30) || "الجدول", rtl: true, rows: sheet.rows, w: sheet.widths }, { name: "عن الجدول", rtl: true, rows: [["الجدول", title]].concat(aboutLines(app, now.pivot)), w: [18, 60] }]), cleanName(title).replace(/ /g, "-") + ".xlsx");
}
function saveDetail(app) {
  const { fields: list, rows, base, where } = opened, { model } = app, head = list.reduce((all, f) => all.concat(f === "item" ? ["الكود", "اسم الصنف"] : FIELDS[f].name), []).concat(MEASURES[base].name);
  const text = (f, id) => f === "item" ? [model.codes.list[id], model.nameOf(id)] : f === "day" ? toIso(id) : labelOf(model, f, id);
  saveFile(app.ctx.xlsx([{ name: "التفاصيل", rtl: true, rows: [head].concat(rows.map(x => list.reduce((all, f, i) => all.concat(text(f, x.ids[i])), []).concat(Math.round(x.v[0] * 100) / 100))), w: head.map(() => 16) }]), cleanName(MEASURES[base].short + " " + where).slice(0, 80).replace(/ /g, "-") + ".xlsx");
}
