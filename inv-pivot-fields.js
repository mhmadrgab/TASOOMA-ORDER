/*
  inv-pivot-fields.js — بناء الجدول: خانات «الصفوف» و«الأعمدة» و«الأرقام» فوقه، ولوحة الحقول بجانبه، وكل تغيير في تعريفه.

  التعريف لا يُعدَّل إلا من edit(): تحفظ ما قبله للتراجع، وتترك الترتيب على الرقم نفسه لو تغيّر مكانه.
  الضغط على حقل يضعه في أنسب مكان (add)، والسحب يضعه حيث أُفلت.
*/

import { canSplit, FIELDS, MEASURE_GROUPS, MEASURES } from "./inv-query.js";
import { countWord } from "./inv-report.js";
import { baseOf, modeOf, MODES, MOST_COLS, MOST_ROWS, MOST_VALUES, normal, tokenOf } from "./inv-pivot.js";
import { html, icon, name } from "./inv-ui.js";
import { tokenName } from "./inv-pivot-grid.js";
import { valuesOf } from "./inv-filters.js";

/** جداول لا يرسلها برنامج الربط بعد: أرقامها وحقولها لا تُعرض، فلا يظهر صفر يُظن حقيقة */
const SENT = { bills: "bills", adjusts: "adj" }, FROM = { hour: "bills", reason: "adjusts", perBill: "bills", avgBill: "bills" };
const arrives = (app, id) => { const table = FROM[id] || (MEASURES[id] && MEASURES[id].table); return !SENT[table] || app.source.sends(SENT[table]) };
export const canShow = (app, spec) => spec.rows.every(id => arrives(app, id)) && (!spec.values.length || arrives(app, baseOf(spec.values[0])));

const FIELD_GROUPS = [["ماذا", ["item", "vendor", "dept", "cls", "tone", "color", "size", "cover"]], ["أين", ["place", "from", "to", "slip", "reason"]], ["متى", ["day", "week", "month", "year", "weekday", "hour"]]];
export const fieldsNow = app => FIELD_GROUPS.map(([title, ids]) => [title, ids.filter(id => arrives(app, id))]);
export const measuresNow = app => Object.keys(MEASURE_GROUPS).map(group => [MEASURE_GROUPS[group], Object.keys(MEASURES).filter(id => MEASURES[id].group === group && !MEASURES[id].hidden && id !== "share" && (app.source.canMoney || !MEASURES[id].money) && arrives(app, id))]).filter(([, ids]) => ids.length);

/* ───────────── التراجع ───────────── */

const copySet = set => new Set(set), KEPT = 60;
const picture = app => { const { table, state } = app; return { spec: table.spec, level: table.level, flips: copySet(table.flips), colFlips: copySet(table.colFlips), saved: table.saved, own: state.own, view: state.view, asked: state.asked } };
function show(app, shot) {
  const { table, state } = app;
  Object.assign(table, { spec: shot.spec, level: shot.level, flips: copySet(shot.flips), colFlips: copySet(shot.colFlips), saved: shot.saved, own: shot.own, sel: null });
  Object.assign(state, { own: shot.own, view: shot.view, asked: shot.asked });
  app.keepTable(); app.redraw();
}
/** يُنادى قبل كل تغيير */
export function remember(app) { const { table } = app; table.undo = table.undo.concat(picture(app)).slice(-KEPT); table.redo = [] }
export function undo(app) { const { table } = app, last = table.undo.pop(); if (!last) return; table.redo.push(picture(app)); show(app, last) }
export function redo(app) { const { table } = app, next = table.redo.pop(); if (!next) return; table.undo.push(picture(app)); show(app, next) }

/* ───────────── تغيير التعريف ───────────── */

/** change(spec) يعدّل نسخة من التعريف. الاسم والسؤال يزولان مع تغيير ما في الجدول */
export function edit(app, change, more) {
  const { table, state } = app, before = table.spec, spec = Object.assign({}, before, { rows: before.rows.slice(), cols: before.cols.slice(), values: before.values.slice(), hide: Object.assign({}, before.hide) });
  remember(app);
  const token = before.sort && typeof before.sort.by === "number" ? before.values[before.sort.by] : null;
  change(spec);
  const shape = x => JSON.stringify([x.rows, x.cols, x.values]), changed = shape(spec) !== shape(before);
  if (changed) {
    if (token !== null && spec.sort === before.sort) { const at = spec.values.indexOf(token); spec.sort = at >= 0 ? Object.assign({}, spec.sort, { by: at, col: String(spec.cols) === String(before.cols) ? spec.sort.col : undefined }) : null }
    if (spec.sort && spec.sort.by === "gain" && baseOf(spec.values[0] || "") !== baseOf(before.values[0] || "")) spec.sort = null;
    if (spec.having) spec.having = spec.having.filter(h => spec.values.some(v => baseOf(v) === h.value));
    if (spec.having && !spec.having.length) spec.having = undefined;
    Object.assign(spec, { title: "", own: false, id: undefined, focus: undefined, average: undefined, money: undefined });
    if (spec.rows.length < 2) spec.flat = undefined;
    state.asked = ""; table.saved = "";
  }
  table.spec = normal(Object.assign(spec, spec.rows.length > 1 && spec.flat === undefined ? { flat: before.rows.length > 1 && before.flat } : {}));
  if (String(before.rows) !== String(table.spec.rows)) { table.flips = new Set(); if (!more || !more.keepLevel) table.level = Math.min(table.level, Math.max(1, table.spec.rows.length - 1)) }
  if (String(before.cols) !== String(table.spec.cols)) table.colFlips = new Set();
  if (more && more.flips) table.flips = more.flips;
  table.sel = null; table.top = 0;
  app.keepTable(); app.redraw();
}

const isField = id => !!FIELDS[id], isMeasure = id => !isField(id) && !!MEASURES[baseOf(id)];
const PARTNER = { hour: "bills", reason: "minus", from: "got", to: "gave", slip: "way" };
const fits = (spec, field) => !spec.values.length || spec.values.some(token => canSplit(baseOf(token), field));

function takeOut(spec, id) {
  spec.rows = spec.rows.filter(x => x !== id); spec.cols = spec.cols.filter(x => x !== id); spec.values = spec.values.filter(x => x !== id);
}
const inside = (list, id, at) => { const next = list.slice(); next.splice(at === undefined || at < 0 ? next.length : at, 0, id); return next };

/** أنسب مكان: الزمن أعمدة لو كان في الجدول صفوف، وغيره صفوف */
const bestZone = (spec, id) => isMeasure(id) ? "values" : FIELDS[id].time && spec.rows.length && !spec.cols.length && fits(spec, id) ? "cols" : spec.rows.length < MOST_ROWS ? "rows" : "cols";

const FULL = { rows: [MOST_ROWS, "الصفوف أربعة حقول على الأكثر، أزل واحداً أولاً"], cols: [MOST_COLS, "الأعمدة حقلان على الأكثر، أزل واحداً أولاً"], values: [MOST_VALUES, "ثمانية أرقام على الأكثر، أزل واحداً أولاً"] };

/** يضيف حقلاً أو رقماً أو ينقله. zone فارغ = أنسب مكان */
export function add(app, id, zone, at) {
  const { spec } = app.table, picked = !zone;
  if (isMeasure(id) || !zone || zone === "values") zone = bestZone(spec, id);
  const list = spec[zone], from = list.indexOf(id);
  if (from < 0 && list.length >= FULL[zone][0]) { app.toast(FULL[zone][1]); return }
  /* حقل لا يعرفه أي رقم في الجدول (الساعة مع الرصيد) يأتي ومعه رقمه */
  const partner = isField(id) && !fits(spec, id) ? [PARTNER[id], "sold", "on"].find(x => x && arrives(app, x) && canSplit(x, id)) : "";
  /* أول أعمدة تُضاف بضغطة، والأرقام كثيرة: خمسة أرقام في كل شهر لا تُقرأ، فيبقى أول رقم منها يُقسم بهذا الحقل */
  const lone = picked && zone === "cols" && !spec.cols.length && spec.values.length > 2 && !partner ? spec.values.find(token => token === baseOf(token) && canSplit(token, id)) : "";
  edit(app, next => {
    takeOut(next, id);
    next[zone] = inside(next[zone], id, at === undefined ? at : from >= 0 && from < at ? at - 1 : at);
    if (partner) next.values = [partner].concat(next.values).slice(0, MOST_VALUES);
    if (lone) next.values = [lone];
  });
  if (lone) app.toast("بقي «" + MEASURES[lone].short + "» وحده لتظهر الأعمدة واضحة. زر التراجع يعيد باقي الأرقام");
  if (partner) app.toast("أُضيف «" + MEASURES[partner].short + "» لأن الأرقام المختارة لا تُقسم بهذا الحقل");
}
export const remove = (app, id) => edit(app, spec => takeOut(spec, id));
export const isUsed = (spec, id) => spec.rows.indexOf(id) >= 0 || spec.cols.indexOf(id) >= 0 || spec.values.indexOf(id) >= 0;
export const swap = app => {
  const { rows, cols } = app.table.spec;
  if (rows.length > MOST_COLS) { app.toast("الأعمدة حقلان على الأكثر، أزل واحداً أولاً"); return }
  edit(app, spec => { spec.rows = cols; spec.cols = rows; spec.flat = undefined });
};

/** ما سُحب من اللوحة يبدأ بـ «+»، وما سُحب من خاناته بلا علامة: إفلاته على اللوحة يزيله */
export function drop(app, dragged, zone) {
  const fresh = dragged[0] === "+", id = fresh ? dragged.slice(1) : dragged, [to, at] = zone.split("@");
  if (!isField(id) && !isMeasure(id)) return;
  if (to === "out") { if (!fresh) remove(app, id); return }
  if (to === "grid") { if (fresh && !isUsed(app.table.spec, id)) add(app, id); return }
  if (FULL[to]) add(app, id, isMeasure(id) || to !== "values" ? to : "", at === undefined || (to === "values") !== isMeasure(id) ? undefined : Number(at));
}

/* ───────────── الخانات فوق الجدول ───────────── */

const ZONES = [["rows", "الصفوف", "ما الذي تريد أن تراه؟"], ["cols", "الأعمدة", "اختياري"], ["values", "الأرقام", "أضف رقماً"]];

export function zones(app) {
  const { spec } = app.table, label = id => isField(id) ? FIELDS[id].name : tokenName(id);
  const chip = (zone, id, i) => html`<span class="ivp-chip" data-key="${id}" data-drag="${id}" data-drop="${zone}@${i}"><button data-do="pivot.chipMenu" data-arg="${zone}|${id}">${label(id)}</button><button data-do="pivot.remove" data-arg="${id}" aria-label="إزالة">${icon("close")}</button></span>`;
  const box = ([zone, title, hint]) => html`<div class="ivp-zone ${zone}" data-key="${zone}" data-drop="${zone}"><header><b>${title}</b><button class="ivp-plus" data-do="pivot.addMenu" data-arg="${zone}" aria-label="إضافة">${icon("plus")}</button></header><div>${spec[zone].map((id, i) => chip(zone, id, i))}${!spec[zone].length && html`<button class="ivp-hint" data-key="hint" data-do="pivot.addMenu" data-arg="${zone}">${hint}</button>`}</div></div>`;
  return html`<div class="ivp-zones">${box(ZONES[0])}<button class="iv-icon ivp-swap" data-key="swap" data-do="pivot.swap" aria-label="بدّل الصفوف والأعمدة" data-tip="بدّل الصفوف والأعمدة">${icon("swap")}</button>${box(ZONES[1])}${box(ZONES[2])}</div>`;
}

/** شروط الجدول التي ليست في شريط الفلاتر، كل منها يُزال بضغطة */
export function conditions(app) {
  const { spec } = app.table, chip = (arg, text) => html`<span class="iv-pick set" data-key="${arg}"><span>${text}</span><button data-do="pivot.dropCondition" data-arg="${arg}" aria-label="إزالة">${icon("close")}</button></span>`;
  const list = [];
  if (spec.limit) list.push(chip("limit", "أول " + countWord(spec.limit, "سطر", "سطرين", "أسطر", "سطراً")));
  (spec.having || []).forEach((h, i) => { const short = MEASURES[h.value].short; if (h.min !== undefined) list.push(chip("min|" + i, short + " " + h.min + " أو أكثر")); if (h.max !== undefined) list.push(chip("max|" + i, short + " " + h.max + " أو أقل")) });
  if (spec.branches) list.push(chip("branches", "الفروع بلا المستودع"));
  if (spec.absent) list.push(chip("absent", html`غير موجود في ${name(placeName(app, spec.absent))}`));
  Object.keys(spec.hide).forEach(field => { const texts = spec.hide[field]; if (texts.length) list.push(chip("hide|" + field, html`بلا ${texts.length > 1 ? html`${texts.length} من ${FIELDS[field].name}` : hidden(app, field, texts[0])}`)) });
  return list.length > 0 && html`<div class="iv-row ivp-conds">${list}</div>`;
}
const placeName = (app, raw) => { const id = app.model.placeIds.get(raw); return id === undefined ? raw : app.model.places[id].name };
const hidden = (app, field, text) => { if (FIELDS[field].time || FIELDS[field].said) return FIELDS[field].label(app.model, Number(text)); const known = valuesOf(app, field).find(x => x.text === text), label = known ? known.label : field === "place" || field === "from" || field === "to" ? placeName(app, text) : text || FIELDS[field].name; return field === "cover" ? label : name(label) };

/* ───────────── لوحة الحقول ───────────── */

const matches = (id, text, title) => { const label = [isField(id) ? FIELDS[id].name : MEASURES[id].name, isField(id) ? "" : MEASURES[id].short, title].join(" "); return text.trim().split(/\s+/).every(word => label.indexOf(word) >= 0) };

/** قائمة الحقول والأرقام. only = "fields" أو "values" أو الكل */
export function fieldList(app, search, only, pick) {
  const { spec } = app.table, line = id => { const used = isField(id) ? isUsed(spec, id) : spec.values.some(token => baseOf(token) === id && !modeOf(token)), dim = isField(id) && !used && !fits(spec, id); return html`<button role="option" aria-selected="${used}" class="${dim ? "dim" : ""}" data-key="${id}" data-drag="+${id}" data-do="${pick}" data-arg="${id}"><i class="iv-box">${icon("check")}</i><span>${isField(id) ? FIELDS[id].name : MEASURES[id].name}</span></button>` };
  const part = groups => groups.map(([title, ids]) => [title, search ? ids.filter(id => matches(id, search, title)) : ids]).filter(([, ids]) => ids.length).map(([title, ids]) => html`<h3 data-key="h-${title}">${title}</h3><div class="iv-list" data-key="l-${title}" role="listbox" aria-multiselectable="true">${ids.map(line)}</div>`);
  const fields = only === "values" ? [] : part(fieldsNow(app)), numbers = only === "fields" ? [] : part(measuresNow(app));
  return html`${fields}${fields.length > 0 && numbers.length > 0 && html`<hr>`}${numbers}${!fields.length && !numbers.length && html`<p class="iv-none">لا يوجد ما يطابق البحث.</p>`}`;
}

export const searchField = (value, input) => html`<label class="iv-search">${icon("search")}<input type="search" data-focus data-in="${input}" value="${value}" placeholder="ابحث عن حقل أو رقم" aria-label="بحث في الحقول"></label>`;

/* ───────────── وصف الجدول بالكلمات ───────────── */

export function describe(spec) {
  if (!spec.values.length) return "";
  const bases = spec.values.map(baseOf).filter((id, i, all) => all.indexOf(id) === i), names = bases.length === 1 ? MEASURES[bases[0]].name : bases.slice(0, 3).map(id => MEASURES[id].short).join(" و");
  return names + (spec.rows.length ? " حسب " + spec.rows.map(f => FIELDS[f].name).join(" ثم ") : "") + (spec.cols.length ? "، لكل " + spec.cols.map(f => FIELDS[f].name).join(" و") : "");
}
/** كل طرق عرض رقم في هذا الجدول */
export const modesFor = (spec, token) => Object.keys(MODES).filter(mode => MODES[mode].fits(baseOf(token)) && (!MODES[mode].needs || MODES[mode].needs(spec)));
export { tokenOf };
