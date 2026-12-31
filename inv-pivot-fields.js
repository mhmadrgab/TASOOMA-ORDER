/*
  inv-pivot-fields.js — جملة التقرير: «اعرض [المبيعات] حسب [الفرع] ثم [الصنف] مقسّمة على [الشهور]». كل كلمة زر، وكل زر قائمة قصيرة.

  «اعرض» موضوع له أرقامه الجاهزة (TOPICS)، فلا يختار المستخدم أعمدة إلا لو أراد. ما لا يُقسم به الموضوع لا يظهر في القوائم:
  الريال لا يعرف المقاس، والرصيد لا يعرف الشهر. التعريف لا يُعدَّل إلا من edit().
*/

import { canSplit, FIELDS, MEASURE_GROUPS, MEASURES } from "./inv-query.js";
import { baseOf, modeOf, MODES, MOST_ROWS, MOST_VALUES, normal } from "./inv-pivot.js";
import { closeMenu, html, icon, name, openMenu, redrawMenu } from "./inv-ui.js";
import { valuesOf } from "./inv-filters.js";

/** جداول لا يرسلها برنامج الربط بعد: أرقامها وحقولها لا تُعرض، فلا يظهر صفر يُظن حقيقة */
const SENT = { bills: "bills", adjusts: "adj" }, FROM = { hour: "bills", reason: "adjusts", perBill: "bills", avgBill: "bills" };
const arrives = (app, id) => { const table = FROM[id] || (MEASURES[id] && MEASURES[id].table); return !SENT[table] || app.source.sends(SENT[table]) };
export const canShow = (app, spec) => spec.rows.every(id => arrives(app, id)) && (!spec.values.length || arrives(app, baseOf(spec.values[0])));

/* ───────────── الموضوعات ───────────── */

/** أول رقم في كل موضوع هو رقمه الرئيسي: يُرتَّب به، ويبقى وحده عند التقسيم على أعمدة. whole = معناه في أرقامه معاً، فلا يُقسم */
export const TOPICS = [
  { id: "sales", text: "المبيعات", about: "المباع وحصته وتغيّره، والريال", values: ["sold", "sold|all", "sold|rate", "amt"] },
  { id: "amt", text: "المبيعات بالريال", about: "الريال وتغيّره، وسعر القطعة والخصم", values: ["amt", "amt|all", "amt|rate", "price", "discount"] },
  { id: "flow", text: "الاستلام والبيع والرصيد", about: "استلم كم، وباع كم، وعنده كم", values: ["got", "sold", "on", "through"], by: "place", whole: true },
  { id: "stock", text: "الرصيد الآن", about: "في المستودع وعند الفروع، ويكفي كم يوماً", values: ["on", "onWh", "onBr", "days"] },
  { id: "short", text: "نواقص الفروع", about: "المقاسات الناقصة، وما يغطيه المستودع", values: ["short", "fromWh", "buy", "onWh"], by: "place" },
  { id: "buys", text: "المشتريات من الموردين", about: "اشترينا كم، وبيع كم، والباقي", values: ["bought", "sold", "through", "on"], by: "vendor" },
  { id: "ret", text: "المرتجع", about: "كم رجع، ونسبته من المبيع", values: ["ret", "retRate", "sold"] },
  { id: "bills", text: "الفواتير", about: "عددها، وكم قطعة في الفاتورة", values: ["bills", "perBill", "avgBill"], by: "place" }
];
const topicOf = spec => TOPICS.find(t => t.id === spec.topic);
const seen = (app, id) => arrives(app, id) && (app.source.canMoney || !MEASURES[id].money);
const topicsNow = app => TOPICS.filter(t => seen(app, baseOf(t.values[0])));

/** أرقام الموضوع التي تُقسم بأول حقل. ومع الأعمدة يبقى الرقم الرئيسي وحده، وبلا مقارنة لا تغيّر */
function topicValues(app, topic, rows, cols) {
  const list = topic.values.filter(token => seen(app, baseOf(token)) && (!MODES[modeOf(token)].compared || app.view.compare) && (!rows.length || canSplit(baseOf(token), rows[0])));
  return cols.length ? list.slice(0, 1) : list;
}

export const FIRST = { topic: "sales", rows: ["place", "item"], values: ["sold", "sold|all", "sold|rate", "amt"] };

/* ───────────── تغيير التعريف ───────────── */

/** change(spec) يعدّل نسخة من التعريف. الاسم والسؤال والشروط تخص التقرير الذي فُتح به، فتزول مع تغيير ما فيه */
export function edit(app, change) {
  const { table, state } = app, before = table.spec, spec = Object.assign({}, before, { rows: before.rows.slice(), cols: before.cols.slice(), values: before.values.slice(), hide: Object.assign({}, before.hide) });
  change(spec);
  const topic = topicOf(spec), shape = x => JSON.stringify([x.rows, x.cols, x.values]);
  if (topic) spec.values = topicValues(app, topic, spec.rows, spec.cols);
  if (shape(spec) !== shape(before)) {
    Object.assign(spec, { title: "", own: false, id: undefined, focus: undefined, average: undefined, money: undefined, flat: undefined, chart: undefined });
    if (spec.sort === before.sort) { const token = before.sort && typeof before.sort.by === "number" ? before.values[before.sort.by] : null, at = token === null ? -1 : spec.values.indexOf(token); spec.sort = at >= 0 && String(spec.cols) === String(before.cols) ? Object.assign({}, before.sort, { by: at }) : null }
    if (spec.having) spec.having = spec.having.filter(h => spec.values.some(v => baseOf(v) === h.value));
    if (spec.having && !spec.having.length) spec.having = undefined;
    state.asked = ""; table.saved = ""; table.naming = false;
  }
  table.spec = normal(spec);
  if (String(before.rows) !== String(table.spec.rows)) { table.flips = new Set(); table.level = 1 }
  table.top = 0;
  app.keepTable(); app.redraw();
}

/** المقارنة تغيّرت: عمود التغيّر يظهر أو يختفي معها */
export function followCompare(app) { const { spec } = app.table; if (topicOf(spec)) edit(app, next => { next.topic = spec.topic }) }

function setTopic(app, id) {
  const topic = TOPICS.find(t => t.id === id), main = baseOf(topic.values[0]);
  edit(app, spec => {
    const keep = list => list.filter(f => canSplit(main, f) && arrives(app, f));
    Object.assign(spec, { topic: id, rows: keep(spec.rows), cols: topic.whole ? [] : keep(spec.cols), sort: null, having: undefined, absent: undefined, limit: 0 });
    if (!spec.rows.length) spec.rows = [topic.by || "place"];
  });
}

function setBy(app, at, field) {
  edit(app, spec => {
    if (!field) { if (spec.rows.length > 1) spec.rows.splice(at, 1); return }
    const old = spec.rows[at], other = spec.rows.indexOf(field);
    spec.cols = spec.cols.filter(f => f !== field);
    if (other >= 0 && old) spec.rows[other] = old;                    // حقل موجود في مكان آخر: يتبادلان
    if (other < 0 || old) spec.rows[at] = field;
  });
}

function toggleValue(app, id) {
  const { spec } = app.table, there = spec.values.some(token => baseOf(token) === id);
  if (there && new Set(spec.values.map(baseOf)).size === 1) { app.toast("يبقى رقم واحد على الأقل"); return }
  if (!there && spec.values.length >= MOST_VALUES) { app.toast("ثمانية أرقام على الأكثر، أزل واحداً أولاً"); return }
  edit(app, next => { next.topic = undefined; next.values = there ? next.values.filter(token => baseOf(token) !== id) : next.values.concat(id) });
}

/* ───────────── الجملة ───────────── */

/** ما يُعرض: اسم الموضوع، أو أسماء الأرقام */
export function subjectText(spec) {
  const topic = topicOf(spec); if (topic) return topic.text;
  const ids = spec.values.map(baseOf).filter((id, i, all) => all.indexOf(id) === i);
  return ids.length === 1 ? MEASURES[ids[0]].name : ids.slice(0, 2).map(id => MEASURES[id].short).join(" و") + (ids.length > 2 ? " و" + (ids.length - 2) + " غيرها" : "");
}
export const describe = spec => subjectText(spec) + " حسب " + spec.rows.map(f => FIELDS[f].name).join(" ثم ") + (spec.cols.length ? " لكل " + FIELDS[spec.cols[0]].name : "");

export function sentence(app) {
  const { spec } = app.table, pill = (id, arg, text, off) => html`<button class="ivp-word${off ? " off" : ""}" data-key="${id + arg}" data-do="pivot.word" data-arg="${id}|${arg}">${off && icon("plus")}<span>${text}</span>${!off && icon("down")}</button>`, more = spec.rows.length < MOST_ROWS && fieldsFor(app, spec.rows.length).length > 0, split = splitsFor(app);
  return html`<div class="ivp-make">
    <span>اعرض</span>${pill("topic", "", subjectText(spec))}
    ${spec.rows.map((f, i) => html`<span data-key="${"w" + i}">${i ? "ثم" : "حسب"}</span>${pill("by", i, FIELDS[f].name)}`)}
    ${more && pill("by", spec.rows.length, "ثم…", true)}
    ${spec.cols.length ? html`<span>مقسّمة حسب</span>${pill("split", "", FIELDS[spec.cols[0]].name)}` : split.length > 0 && pill("split", "", "قسّمها حسب…", true)}
  </div>`;
}

/* ───────────── القوائم ───────────── */

const GROUPS = [["ماذا", ["item", "vendor", "dept", "cls", "tone", "color", "size", "cover"]], ["أين", ["place", "from", "to", "slip", "reason"]], ["متى", ["day", "week", "month", "year", "weekday", "hour"]]];
const SPLITS = ["month", "week", "day", "year", "weekday", "place", "size", "tone", "dept", "vendor"];
const mainOf = spec => baseOf(spec.values[0] || "sold");

/** الحقول التي تصلح في هذا المكان من الجملة */
function fieldsFor(app, at) {
  const { spec } = app.table, main = mainOf(spec), above = spec.rows.slice(0, at), last = at >= spec.rows.length;
  return GROUPS.map(([title, ids]) => [title, ids.filter(f => arrives(app, f) && canSplit(main, f) && above.indexOf(f) < 0 && (!last || spec.cols.indexOf(f) < 0))]).filter(([, ids]) => ids.length);
}
const splitsFor = app => { const { spec } = app.table, main = mainOf(spec), topic = topicOf(spec); return topic && topic.whole ? [] : SPLITS.filter(f => canSplit(main, f) && spec.rows.indexOf(f) < 0) };

const option = (action, arg, text, on, note) => html`<button data-do="pivot.${action}" data-arg="${arg}" aria-selected="${!!on}"><span>${text}${note && html`<small>${note}</small>`}</span></button>`;

let page = null;
const menuView = app => () => page(app);
const topicMenu = app => html`<div class="iv-list ivp-topics">${topicsNow(app).map(t => option("topic", t.id, t.text, app.table.spec.topic === t.id, t.about))}</div><footer><button class="iv-link" data-do="pivot.numbers">${icon("tune")}اختر الأرقام بنفسك</button></footer>`;
const byMenu = at => app => { const { spec } = app.table, now = spec.rows[at]; return html`${fieldsFor(app, at).map(([title, ids]) => html`<h3 data-key="${title}">${title}</h3><div class="iv-list two" data-key="${"l" + title}">${ids.map(f => option("by", at + "|" + f, FIELDS[f].name, f === now))}</div>`)}${now && spec.rows.length > 1 && html`<footer><button class="iv-link" data-do="pivot.by" data-arg="${at}|">${icon("close")}أزل «${FIELDS[now].name}» من التقرير</button></footer>`}` };
const splitMenu = app => { const { spec } = app.table; return html`<p class="iv-cap">عمود لكل…</p><div class="iv-list two">${splitsFor(app).map(f => option("split", f, FIELDS[f].name, spec.cols[0] === f))}</div>${spec.cols.length > 0 && html`<footer><button class="iv-link" data-do="pivot.split" data-arg="">${icon("close")}بلا تقسيم</button></footer>`}` };
const numbersMenu = app => { const used = new Set(app.table.spec.values.map(baseOf)); return html`<div class="ivp-scroll">${Object.keys(MEASURE_GROUPS).map(group => [MEASURE_GROUPS[group], Object.keys(MEASURES).filter(id => MEASURES[id].group === group && !MEASURES[id].hidden && id !== "share" && seen(app, id))]).filter(([, ids]) => ids.length).map(([title, ids]) => html`<h3 data-key="${title}">${title}</h3><div class="iv-list" data-key="${"l" + title}" role="listbox" aria-multiselectable="true">${ids.map(id => html`<button role="option" aria-selected="${used.has(id)}" data-key="${id}" data-do="pivot.number" data-arg="${id}"><i class="iv-box">${icon("check")}</i><span>${MEASURES[id].name}</span></button>`)}</div>`)}</div><footer><button class="iv-btn small" data-do="app.close">تم</button></footer>` };

export const actions = {
  word(app, arg, el) { const [id, at] = arg.split("|"); page = id === "topic" ? topicMenu : id === "by" ? byMenu(Number(at)) : splitMenu; openMenu(el, menuView(app)) },
  numbers() { page = numbersMenu; redrawMenu() },
  topic(app, id) { closeMenu(); setTopic(app, id) },
  by(app, arg) { const [at, field] = arg.split("|"); closeMenu(); setBy(app, Number(at), field) },
  split(app, field) { closeMenu(); edit(app, spec => { spec.cols = field ? [field] : []; if (field && !topicOf(spec)) spec.values = spec.values.slice(0, 1) }) },
  number(app, id) { toggleValue(app, id); redrawMenu() }
};

/* ───────────── شروط جاء بها التقرير ───────────── */

/** شروط ليست في شريط الفلاتر (سؤال لذيب، أو تقرير جاهز)، كل منها يُزال بضغطة */
export function conditions(app) {
  const { spec } = app.table, chip = (arg, text) => html`<span class="iv-pick set" data-key="${arg}"><span>${text}</span><button data-do="pivot.dropCondition" data-arg="${arg}" aria-label="إزالة">${icon("close")}</button></span>`;
  const list = [];
  (spec.having || []).forEach((h, i) => { const { short } = MEASURES[h.value]; if (h.min !== undefined) list.push(chip("min|" + i, short + " " + h.min + " أو أكثر")); if (h.max !== undefined) list.push(chip("max|" + i, short + " " + h.max + " أو أقل")) });
  if (spec.branches) list.push(chip("branches", "الفروع بلا المستودع"));
  if (spec.absent) list.push(chip("absent", html`غير موجود في ${name(placeName(app, spec.absent))}`));
  Object.keys(spec.hide).forEach(field => { const texts = spec.hide[field]; if (texts.length) list.push(chip("hide|" + field, html`بلا ${texts.length > 1 ? html`${texts.length} من ${FIELDS[field].name}` : hidden(app, field, texts[0])}`)) });
  return list;
}
const placeName = (app, raw) => { const id = app.model.placeIds.get(raw); return id === undefined ? raw : app.model.places[id].name };
const hidden = (app, field, text) => { if (FIELDS[field].time || FIELDS[field].said) return FIELDS[field].label(app.model, Number(text)); const known = valuesOf(app, field).find(x => x.text === text), label = known ? known.label : field === "place" || field === "from" || field === "to" ? placeName(app, text) : text || FIELDS[field].name; return field === "cover" ? label : name(label) };

export function dropCondition(app, arg) {
  const [kind, which] = arg.split("|");
  edit(app, spec => {
    if (kind === "branches") spec.branches = undefined;
    if (kind === "absent") spec.absent = undefined;
    if (kind === "hide") delete spec.hide[which];
    if (kind === "min" || kind === "max") { const next = spec.having.map((h, i) => i === Number(which) ? Object.assign({}, h, { [kind]: undefined }) : h).filter(h => h.min !== undefined || h.max !== undefined); spec.having = next.length ? next : undefined }
  });
}
