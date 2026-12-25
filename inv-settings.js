/*
  inv-settings.js — إعدادات القسم: الربط، وقواعد التزويد، والأكواد المهمة والمخفية، والمخازن، وما يفهمه ذيب، والرفع اليدوي.

  كل من يفتح القسم يرى القواعد؛ ويعدّلها الأدمن ومالك النظام (وقاموس ذيب مشترك للجميع).
*/

import { branchName } from "./branch-names.js";
import { parseCodes } from "./inv-data.js";
import { readRules, buildPlan, matters, RULE_LIMITS, totalsOf } from "./inv-rules.js";
import { comma } from "./inv-report.js";
import { html, icon, name } from "./inv-ui.js";
import { itemTitle, saveError } from "./inv-parts.js";
import * as link from "./inv-link.js";
import { goneView, photosView, rulesCard } from "./inv-desk-settings.js";

const SECTIONS = [["link", "الربط مع النظام"], ["rules", "قواعد النواقص"], ["gone", "أصناف غير موجودة"], ["alerts", "التنبيهات العاجلة"], ["photos", "صور المنتجات"], ["codes", "الأكواد"], ["stores", "المخازن"], ["theeb", "ذيب"], ["upload", "الرفع اليدوي"]];

/* ───────────── قواعد التزويد ───────────── */

const RULES = [
  ["cov", "حاجة الفرع تُحسب لمدة", "يوماً"],
  ["hi", "الفرع المُرسِل يحتفظ ببيع", "يوماً"],
  ["win", "معدل البيع من آخر", "يوماً"],
  ["safe", "أيام أمان فوق مدة وصول التحويل", "أيام"],
  ["stale", "سند أقدم من هذا لا يُنتظر وصوله", "يوماً"],
  ["lead", "بضاعة مورد لم يصل منه أمر من قبل تصل بعد", "يوماً"],
  ["stock", "ما نشتريه يكفي الشركة", "يوماً"]
];
const saved = (app, type) => app.source.settings.ov.find(o => o && o.t === type) || {};

/** القيم المعروضة: المحفوظ وفوقه ما يكتبه المستخدم الآن */
const rulesNow = app => Object.assign({}, app.rules, app.state.settings.rules);

/** ما تنتجه القواعد، بنفس أرقام «يحتاج قراراً» في الملخص */
function outcome(app, rules) {
  const { model } = app;
  return model.memo("outcome:" + JSON.stringify(rules), () => {
    const plan = buildPlan(model, rules, { today: model.today, requests: model.requests }), totals = totalsOf(plan.needs.filter(matters), model.warehouseId);
    return { sent: totals.fromWarehouse + totals.fromBranches, buy: totals.buy };
  });
}

/** أثر القواعد قبل حفظها */
function effect(app, draft) {
  const now = outcome(app, app.rules), next = outcome(app, draft);
  return html`<p class="iv-lead">بهذه القواعد: ${comma(next.sent)} قطعة جاهزة للإرسال (الآن ${comma(now.sent)})، و${comma(next.buy)} تحتاج شراء (الآن ${comma(now.buy)}).</p>`;
}

function rulesView(app) {
  const values = rulesNow(app), can = app.source.canSend, draft = readRules({ ov: [Object.assign({ t: "nd" }, values)] }), changed = Object.keys(RULE_LIMITS).some(id => draft[id] !== app.rules[id]);
  const line = (id, title, unit, value, low, high, field) => html`<label class="iv-set"><div><b>${title}</b><small>من ${low} إلى ${high}</small></div><span class="iv-row"><input type="text" inputmode="numeric" maxlength="4" data-in="settings.${field}" data-id="${id}" value="${value}"${!can && html` disabled`}><span class="iv-unit">${unit}</span></span></label>`;
  const sheet = app.state.settings.sheet, min = sheet.min === undefined ? app.source.settings.min : sheet.min, days = sheet.cov === undefined ? saved(app, "cov").min === undefined ? 14 : saved(app, "cov").min : sheet.cov;
  return html`
    ${rulesCard(app)}
    <details class="ivd-more-rules"${app.state.settings.more && html` open`}><summary data-do="settings.more">قواعد خطة الشراء والجدول المحوري وورقة طلب الفرع</summary>
    <section class="iv-card">
      ${RULES.map(([id, title, unit]) => line(id, title, unit, values[id], RULE_LIMITS[id][1], RULE_LIMITS[id][2], "rule"))}
      ${changed && effect(app, draft)}
      ${can && html`<footer>${changed && html`<button class="iv-btn" data-do="settings.saveRules">احفظ القواعد</button><button class="iv-btn quiet" data-do="settings.undoRules">تراجع</button>`}<button class="iv-link" data-do="settings.resetRules">القواعد الأصلية</button></footer>`}
    </section>
    <section class="iv-card"><h2>المقترح في ورقة طلب الفرع</h2>
      ${line("min", "يُقترح الصنف إذا كان رصيد الفرع أقل من", "قطعة", min, 1, 999, "sheet")}
      ${line("cov", "والكمية تكفي", "يوماً", days, 0, 365, "sheet")}
      ${Object.keys(sheet).length > 0 && html`<footer><button class="iv-btn" data-do="settings.saveSheet">احفظ</button><button class="iv-btn quiet" data-do="settings.undoSheet">تراجع</button></footer>`}
    </section>
    </details>`;
}

/* ───────────── الأكواد المهمة والمخفية ───────────── */

const LISTS = [
  ["imp", "أكواد مهمة", "تظهر أولاً في طلبات الفروع، وذيب ينبّهك لو نفدت من فرع يبيعها."],
  ["hid", "أكواد مخفية", "لا تظهر في النواقص ولا في أي اقتراح. وتبقى في المبيعات والأرصدة."]
];

function codesView(app) {
  const can = app.source.canSend, { model } = app;
  return LISTS.map(([type, title, note]) => {
    const codes = app.source.listOf(type), text = app.state.settings.codes[type] || "";
    return html`
      <section class="iv-card" data-key="${type}"><h2>${title}<small>${note}</small></h2>
        ${can && html`<div class="iv-row"><input type="text" class="grow" dir="ltr" data-in="settings.codes" data-id="${type}" value="${text}" placeholder="اكتب كوداً، أو الصق عدة أكواد من إكسل" aria-label="${title}" maxlength="4000"><button class="iv-btn" data-do="settings.addCodes" data-arg="${type}"${!text.trim() && html` disabled`}>أضف</button></div>`}
        ${codes.map(code => { const id = model.codes.find(code); return html`<div class="iv-line" data-key="${code}"><button class="iv-name" data-do="app.item" data-arg="${code}">${id < 0 ? name(code) : itemTitle(app, id)}</button>${can && html`<button class="iv-icon" data-do="settings.dropCode" data-arg="${type}|${code}" aria-label="إزالة">${icon("close")}</button>`}</div>` })}
        ${!codes.length && html`<p class="iv-none">لا أكواد بعد.</p>`}
      </section>`;
  });
}

/* ───────────── المخازن ───────────── */

function storesView(app) {
  const { source, model } = app, can = source.canSend, { settings } = source, names = Array.from(model.placeIds.keys()).filter(Boolean).concat(settings.ex).filter((x, i, all) => all.indexOf(x) === i).sort(), draft = app.state.settings.stores || { wh: settings.wh, ex: settings.ex }, changed = !!app.state.settings.stores;
  return html`
    <section class="iv-card"><h2>المستودع<small>المخزن الذي تُزوَّد منه الفروع.</small></h2><select dir="ltr" data-in="settings.warehouse"${!can && html` disabled`} aria-label="المستودع">${names.map(raw => html`<option value="${raw}"${raw === draft.wh && html` selected`} data-notr>${raw}</option>`)}</select></section>
    <section class="iv-card"><h2>ما يدخل في الحساب<small>مخزن غير محدد لا يظهر في أي رقم.</small></h2>
      <div class="iv-checks">${names.filter(raw => raw !== draft.wh).map(raw => html`<label><input type="checkbox" data-in="settings.store" data-id="${raw}"${draft.ex.indexOf(raw) < 0 && html` checked`}${!can && html` disabled`}><span data-notr>${branchName(raw)} <small dir="ltr">${raw}</small></span></label>`)}</div>
      ${changed && html`<footer><button class="iv-btn" data-do="settings.saveStores">احفظ</button><button class="iv-btn quiet" data-do="settings.undoStores">تراجع</button></footer>`}
    </section>`;
}

/* ───────────── ذيب ───────────── */

function theebView(app) {
  const { lexicon, source, ctx } = app, aliases = source.settings.ov.filter(o => o && o.t === "a"), { alias } = app.state.settings, switches = ctx.theeb ? [["show", "ذيب يتجوّل في المنصة", ctx.theeb.shown()], ["sound", "أصوات ذيب", ctx.theeb.sound()]] : [];
  return html`
    ${switches.length > 0 && html`<section class="iv-card">${switches.map(([id, title, on]) => html`<label class="iv-set"><div><b>${title}</b></div><span class="iv-switch"><input type="checkbox" data-in="settings.theeb" data-id="${id}"${on && html` checked`}><i></i></span></label>`)}</section>`}
    <section class="iv-card"><h2>أسئلة لم يفهمها<small>علّمه الكلمة، أو احذف السؤال.</small></h2>
      ${lexicon.asked.map(q => html`<div class="iv-line" data-key="${q.q}"><button class="iv-name" data-do="settings.askAgain" data-arg="${q.q}"><span data-notr>${q.q}</span>${q.n && html`<small data-notr>${q.n}</small>`}</button><button class="iv-icon" data-do="settings.dropQuestion" data-arg="${q.q}" aria-label="حذف السؤال">${icon("close")}</button></div>`)}
      ${lexicon.asked.length ? html`<footer><button class="iv-link" data-do="settings.copyQuestions">انسخ الأسئلة كلها</button></footer>` : html`<p class="iv-none">لا أسئلة معلّقة.</p>`}
    </section>
    <section class="iv-card"><h2>كلمات تعلّمها</h2>
      ${lexicon.words.map(w => html`<div class="iv-line" data-key="${w.w}"><div class="iv-name"><b data-notr>${w.w}</b> ${w.r ? html`تعني ${name(w.r)}` : "تُتجاهل"}</div><button class="iv-icon" data-do="settings.forget" data-arg="${w.w}" aria-label="حذف الكلمة">${icon("close")}</button></div>`)}
      ${!lexicon.words.length && html`<p class="iv-none">لم يتعلّم كلمات بعد. علّمه من خانة البحث حين لا يفهم كلمة.</p>`}
    </section>
    <section class="iv-card"><h2>أسماء إضافية للفروع<small>الاسم الذي تكتبه أنت ليُفهم أنه هذا الفرع. أسماء الفروع المعروفة مفهومة وحدها.</small></h2>
      ${aliases.map(o => html`<div class="iv-line" data-key="${o.k}"><div class="iv-name"><b data-notr>${o.k}</b> ${icon("next")} ${name(branchName(o.s))}</div>${source.canSend && html`<button class="iv-icon" data-do="settings.dropAlias" data-arg="${o.k}" aria-label="حذف الاسم">${icon("close")}</button>`}</div>`)}
      ${source.canSend && html`<div class="iv-row"><input type="text" class="grow" maxlength="40" data-in="settings.alias" data-id="k" value="${alias.k}" placeholder="الاسم كما تكتبه" aria-label="الاسم"><select data-in="settings.alias" data-id="s" aria-label="الفرع"><option value="">اختر الفرع</option>${app.model.places.map(p => html`<option value="${p.raw}"${p.raw === alias.s && html` selected`} data-notr>${p.name}</option>`)}</select><button class="iv-btn" data-do="settings.addAlias"${(!alias.k.trim() || !alias.s) && html` disabled`}>أضف</button></div>`}
    </section>`;
}

/* ───────────── الصفحة ───────────── */

const VIEWS = { link: link.view, gone: goneView, photos: photosView, rules: rulesView, codes: codesView, stores: storesView, theeb: theebView, upload: link.uploadView };

export function view(app) {
  const { section } = app.state.settings, ready = !!app.model, list = ready ? SECTIONS : SECTIONS.filter(([id]) => id === "link" || id === "upload"), open = list.some(([id]) => id === section) ? section : "link";
  return html`
    <div class="iv-split">
      <nav class="iv-side" aria-label="الإعدادات">${list.map(([id, title]) => html`<button data-key="${id}" aria-current="${id === open}" data-do="settings.section" data-arg="${id}">${title}${id === "theeb" && app.lexicon.asked.length > 0 && html`<b>${app.lexicon.asked.length}</b>`}</button>`)}</nav>
      <div class="iv-main">${VIEWS[open](app)}</div>
    </div>`;
}

/* ───────────── الأفعال ───────────── */

/** يحفظ ويقول النتيجة. يرجع true لو تم */
async function save(app, job, text) {
  try { await job(); app.toast(text); return true }
  catch (error) { app.toast(saveError(error, "ليس لك صلاحية تعديل الإعدادات")); return false }
  finally { app.redraw() }
}
const withElement = (type, element) => ({ ov }) => ({ ov: ov.filter(o => o && o.t !== type).concat(element) });

export const actions = {
  section(app, id) { if (id === "alerts") { app.go("alerts"); return } app.state.settings.section = id; app.redraw() },

  /* القواعد المطوية تبقى كما تركها المستخدم بعد كل إعادة رسم (الضغطة تسبق الفتح، فالحالة الجديدة عكس الحالية) */
  more(app, arg, el) { app.state.settings.more = !el.parentNode.open },
  async saveRules(app) {
    const rules = readRules({ ov: [Object.assign({ t: "nd" }, rulesNow(app))] });
    if (await save(app, () => app.source.saveSettings(withElement("nd", Object.assign({ t: "nd" }, rules))), "حُفظت القواعد، وتغيّرت النواقص والتحويلات على أساسها")) { app.state.settings.rules = {}; app.redraw() }
  },
  undoRules(app) { app.state.settings.rules = {}; app.redraw() },
  resetRules(app) { const base = {}; Object.keys(RULE_LIMITS).forEach(id => { base[id] = RULE_LIMITS[id][0] }); app.state.settings.rules = base; app.redraw() },

  async saveSheet(app) {
    const { sheet } = app.state.settings, limit = (value, low, high) => Math.max(low, Math.min(high, Math.round(+value) || 0));
    const change = now => Object.assign({}, sheet.min !== undefined && { min: limit(sheet.min, 1, 999) }, sheet.cov !== undefined && withElement("cov", { t: "cov", k: "cov", min: limit(sheet.cov, 0, 365) })(now));
    if (await save(app, () => app.source.saveSettings(change), "حُفظ، ويظهر في ورقة الطلب مع وصول الرصيد القادم")) { app.state.settings.sheet = {}; app.redraw() }
  },
  undoSheet(app) { app.state.settings.sheet = {}; app.redraw() },

  addCodes(app, type) {
    const text = app.state.settings.codes[type] || "", now = app.source.listOf(type), added = parseCodes(text).map(code => { const id = app.model.codes.find(code); return id < 0 ? code : app.model.codes.list[id] }).filter(code => now.indexOf(code) < 0);
    if (!added.length) { app.toast("هذه الأكواد موجودة في القائمة"); return }
    app.state.settings.codes[type] = "";
    save(app, () => app.source.saveList(type, now.concat(added)), "أُضيف إلى القائمة");
  },
  dropCode(app, arg) { const [type, code] = arg.split("|"); save(app, () => app.source.saveList(type, app.source.listOf(type).filter(c => c !== code)), "أُزيل من القائمة") },

  async saveStores(app) { const { wh, ex } = app.state.settings.stores; app.state.settings.stores = null; await save(app, () => app.source.saveSettings({ wh, ex: ex.filter(raw => raw !== wh) }), "حُفظت المخازن، وأُعيد حساب كل شيء") },
  undoStores(app) { app.state.settings.stores = null; app.redraw() },

  askAgain(app, question) { app.ask(question) },
  dropQuestion(app, question) { save(app, () => app.lexicon.drop(question), "حُذف السؤال") },
  copyQuestions(app) { navigator.clipboard.writeText(app.lexicon.asked.map(q => q.q).join("\n")).then(() => app.toast("نُسخت الأسئلة"), () => app.toast("تعذّر النسخ")) },
  forget(app, word) { save(app, () => app.lexicon.forget(word), "نسي ذيب الكلمة") },
  addAlias(app) {
    const { k, s } = app.state.settings.alias;
    app.state.settings.alias = { k: "", s: "" };
    save(app, () => app.source.saveSettings(({ ov }) => ({ ov: ov.filter(o => !(o && o.t === "a" && o.k === k.trim())).concat({ t: "a", k: k.trim().slice(0, 40), s }) })), "أُضيف الاسم");
  },
  dropAlias(app, k) { save(app, () => app.source.saveSettings(({ ov }) => ({ ov: ov.filter(o => !(o && o.t === "a" && o.k === k)) })), "حُذف الاسم") }
};

const stores = app => app.state.settings.stores || (app.state.settings.stores = { wh: app.source.settings.wh, ex: app.source.settings.ex.slice() });

export const inputs = {
  rule(app, value, el) { app.state.settings.rules[el.getAttribute("data-id")] = value; app.state.settings.more = true; app.redraw() },
  sheet(app, value, el) { app.state.settings.sheet[el.getAttribute("data-id")] = value; app.state.settings.more = true; app.redraw() },
  codes(app, value, el) { app.state.settings.codes[el.getAttribute("data-id")] = value; app.redraw() },
  alias(app, value, el) { app.state.settings.alias[el.getAttribute("data-id")] = value; app.redraw() },
  warehouse(app, value) { stores(app).wh = value; app.redraw() },
  store(app, checked, el) { const raw = el.getAttribute("data-id"), draft = stores(app); draft.ex = draft.ex.filter(x => x !== raw).concat(checked ? [] : [raw]); app.redraw() },
  theeb(app, on, el) { app.ctx.theeb[el.getAttribute("data-id") === "show" ? "setShown" : "setSound"](on); app.redraw() }
};

export const start = () => ({ section: "link", rules: {}, sheet: {}, codes: {}, stores: null, alias: { k: "", s: "" }, link: link.start() });
