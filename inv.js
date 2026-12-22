/*
  inv.js — قسم «تحليل المخزون»: نقطة الدخول الوحيدة من اللوحة (admin.html).

    initInv(ctx)      بعد الدخول
    mountInv(host)    يضع القسم داخل عنصر في الصفحة، وتبدأ البيانات في التحميل
    askInv(text)      سؤال من ذيب المتجوّل
    openAlert(id)     تنبيه فُتح من إشعار الجوال
    stopInv()         عند الخروج
  ولذيب المتجوّل (theeb.js)، ولا يقول شيئاً عن المخزون قبل أن تُحمَّل بياناته بفتح القسم:
    invAlerts()       أكواد مهمة نفدت أو ستنفد، و showNeeds(codes) يفتح نواقصها
    invTips()         جملة عن الصفحة المفتوحة وأسئلة تُجرَّب
  زر الرجوع في الجوال: الصفحة الداخلية تضع iv-deep على جذر القسم، واللوحة ترسل له حدث tzback.

  الحالة كلها في app.state، وكل صفحة ملف له view(app) وأفعاله actions وinputs. اسم الفعل في الصفحة: data-do="needs.send".

  طبقات القسم (كل طبقة تعرف ما تحتها فقط):
    sheets · inv-pack · inv-files        قراءة الملفات والتخزين المضغوط
    inv-model · inv-rules · inv-query    البيانات في الذاكرة، وقواعد التزويد، ومحرك التقارير
    inv-report · inv-ask · inv-history   تعريف التقرير وجملته، وفهم السؤال، وتاريخ الرصيد
    inv-data · inv-lexicon               القاعدة: تحميل وتحديث وحفظ
    inv-ui · inv-chart · inv-picker      أدوات الرسم
    inv-filters · inv-search · inv-parts · inv-orders · inv-table    قطع مشتركة بين الصفحات
    inv-summary · inv-needs · inv-items · inv-item · inv-reports · inv-alerts · inv-settings · inv-link    الصفحات
*/

import { Source } from "./inv-data.js";
import { Lexicon } from "./inv-lexicon.js";
import { importantShort, lastFullDay, periodsNeeded } from "./inv-query.js";
import { allowedSpec, DEFAULT_PERIOD, monthsText, periodRange, runReport, toQuery } from "./inv-report.js";
import { arrow, closeMenu, closeSheet, draw, html, icon, listen, loadingLine, menuOpen, sheetOpen } from "./inv-ui.js";
import * as filters from "./inv-filters.js";
import * as picker from "./inv-picker.js";
import * as search from "./inv-search.js";
import * as orders from "./inv-orders.js";
import * as summary from "./inv-summary.js";
import * as needs from "./inv-needs.js";
import * as items from "./inv-items.js";
import * as item from "./inv-item.js";
import * as reports from "./inv-reports.js";
import * as alerts from "./inv-alerts.js";
import * as settings from "./inv-settings.js";
import * as link from "./inv-link.js";

const TABS = [["summary", "الملخص"], ["needs", "النواقص"], ["items", "الأصناف"], ["reports", "التقارير"]];
const VIEWS = { summary: summary.view, needs: needs.view, items: items.view, item: item.view, reports: reports.gallery, report: reports.view, alerts: alerts.view, settings: settings.view };
const PARENT = { item: "items", report: "reports" };                    // صفحات داخلية لها زر رجوع
const NO_FILTERS = { alerts: 1, settings: 1 }, TIMED = { summary: 1, items: 1, item: 1, report: 1 };      // صفحات أرقامها لفترة
const EVERY = 60e3, CLOSED_EVERY = 10 * 60e3, REMEMBERED = 30, DATED = /\d{4}-\d\d$/;      // والقسم مقفول يكفي ذيبَ تحديثٌ كل عشر دقائق
const PAGE_TIPS = {
  summary: "الأرقام هنا تتبع الفترة والفرع المختارين في الشريط أعلى الصفحة.",
  needs: "المستودع يرسل ما عنده أولاً، والباقي من فرع عنده أكثر من حاجته.",
  items: "اضغط على أي صنف لترى ألوانه ومقاساته في كل فرع.",
  reports: "اختر سؤالاً جاهزاً، أو ابنِ تقريرك بسحب الحقول."
};

class App {
  constructor(ctx) {
    this.ctx = ctx;
    this.source = new Source(ctx, () => this.redraw());
    this.lexicon = new Lexicon(this.source);
    this.alerts = new alerts.AlertBook(this.source);
    this.trail = [];
    this.waiting = [];                                                  // أجوبة كروت التقارير التي تُحسب وقت الفراغ
    this.state = {
      page: "summary", asked: "",
      view: { period: DEFAULT_PERIOD, compare: "year", filters: {} },   // شريط الفلاتر: يبقى بين الصفحات
      own: null,                                                        // ما يخص التقرير المفتوح وحده ويزول معه
      summary: { number: "sold", all: false },
      needs: { place: "", everything: false, buy: false, open: {}, edits: {} },
      items: items.start(), item: item.start(""), report: null,
      alerts: alerts.start(), settings: settings.start()
    };
  }

  get model() { return this.source.model }
  get rules() { return this.source.rules }
  /** الفلاتر السارية: الشريط، وفوقه ما يخص التقرير المفتوح */
  get view() { return Object.assign({}, this.state.view, this.state.own) }
  toast(text) { this.ctx.toast(text) }

  /* ───────────── الأرقام ───────────── */

  /** نتيجة تقرير، أو null وبياناته تُحمَّل الآن ويُعاد الرسم عند وصولها */
  report(spec, view) {
    const { model, rules, source } = this, v = view || this.view, query = toQuery(model, spec, v);
    if (!source.ensure(source.documentsFor(periodsNeeded(query, rules, model.today)))) return null;
    return model.memo(resultKey(spec, v), () => runReport(model, rules, spec, v));
  }

  /** جواب كارت: من المحمّل فقط، ويُحسب واحداً بعد واحد وقت الفراغ حتى تُفتح الصفحة فوراً */
  peek(spec, filtersNow) {
    const { model, rules, source } = this, view = filtersNow ? Object.assign({}, this.view, { filters: filtersNow }) : this.view, key = resultKey(spec, view);
    if (model.cache.has(key)) return model.cache.get(key);
    const missing = source.missing(source.documentsFor(periodsNeeded(toQuery(model, spec, view), rules, model.today)));
    if (missing.length) { if (missing.every(id => !DATED.test(id))) source.ensure(missing); return null }      // مستند واحد صغير يُحمَّل، وشهور كاملة لا
    if (!this.waiting.length) setTimeout(() => this.fillAnswers());
    if (!this.waiting.some(x => x.key === key)) this.waiting.push({ key, spec, view });
    return null;
  }

  fillAnswers() {
    const started = Date.now();
    while (this.waiting.length && Date.now() - started < 40) { const { key, spec, view } = this.waiting.shift(); this.model.memo(key, () => runReport(this.model, this.rules, spec, view)) }
    if (this.waiting.length) setTimeout(() => this.fillAnswers()); else if (this.state.page === "reports") this.redraw();
  }

  /** لقطات الرصيد اليومية لكل الشركة، أو null وهي تُحمَّل */
  history() {
    if (!this.days) { this.days = "loading"; this.source.readHistory().then(days => { this.days = days; this.redraw() }) }
    return this.days === "loading" ? null : this.days;
  }

  /* ───────────── التنقّل ───────────── */

  /** صفحة جديدة. change يُدمج في الحالة، والمكان الحالي يُحفظ للرجوع */
  open(page, change) {
    const { state } = this;
    if (this.host) this.trail = this.trail.concat({ scroll: window.scrollY, state: Object.assign({}, state) }).slice(-REMEMBERED);
    Object.assign(state, { page, own: null, asked: "" }, change);
    if (!PARENT[page]) this.trail = [];
    closeMenu();
    if (this.root && this.root.lastChild.contains(document.activeElement)) document.activeElement.blur();   // الرسم يعيد استعمال العناصر: لا يبقى التحديد على زر صار غيره
    this.redraw();
    window.scrollTo(0, 0);
  }
  go(page, filtersNow) { this.open(page, filtersNow ? { view: Object.assign({}, this.state.view, { filters: filtersNow }) } : {}) }
  openItem(code, change) { this.open("item", Object.assign({ item: item.start(String(code)) }, change)) }
  /** الباب الوحيد لفتح تقرير: من لا يرى الريال يفتحه بلا أرقامه، ولا يفتح تقريراً كله ريال */
  openReport(wanted, more) {
    const spec = allowedSpec(wanted, this.source.canMoney);
    if (!spec) { this.toast("هذا التقرير بالريال، ويحتاج صلاحية مبيعات الفروع بالريال"); return }
    const { filters: only, edit, saved, period, compare, asked } = more || {}, own = {};
    if (only) own.filters = only;
    if (spec.period || period) own.period = spec.period || period;
    if (compare !== undefined) own.compare = compare;
    this.open("report", { report: reports.start(Object.assign({}, spec, { period: undefined }), { edit: !!edit, saved: saved || "" }), own: Object.keys(own).length ? own : null, asked: asked || "" });
  }
  back() {
    const last = this.trail.pop();
    if (!last) { this.go(PARENT[this.state.page] || "summary"); return }
    const { view, items: list, needs: branch, settings: set, alerts: book } = this.state;
    Object.assign(this.state, last.state, { view, items: list, needs: branch, settings: set, alerts: book });
    this.redraw();
    window.scrollTo(0, last.scroll);
  }

  /** ما فهمه ذيب من السؤال ← الصفحة التي فيها الجواب */
  answer({ page, view, code, spec }, question) {
    const time = Object.assign({}, view.period && { period: view.period }, view.compare !== undefined && { compare: view.compare }), next = Object.assign({}, this.state.view, time, { filters: Object.assign({}, view.filters) });
    if (page === "report") this.openReport(spec, Object.assign({ filters: next.filters, asked: question }, time));
    else if (page === "item") { delete next.filters.item; this.openItem(code, { asked: question, view: next }) }
    else { const place = (next.filters.place || [])[0]; this.open(page, { asked: question, view: next, needs: Object.assign({}, this.state.needs, page === "needs" && place && { place }) }) }
  }
  ask(question) { search.ask(this, question) }

  /* ───────────── الفلاتر ───────────── */

  /** الشريط يعدّل ما يخص التقرير المفتوح لو له فلتر أو فترة تخصه، وإلا الفلاتر العامة */
  change(part, value) {
    const { state } = this;
    if (state.own && state.own[part] !== undefined) state.own = Object.assign({}, state.own, { [part]: value });
    else state.view = Object.assign({}, state.view, { [part]: value });
    state.asked = ""; state.items.shown = items.start().shown;
  }
  setFilter(field, texts) {
    const next = Object.assign({}, this.view.filters, { [field]: texts });
    if (!texts.length) delete next[field];
    this.setFilters(next);
  }
  setFilters(next) { this.change("filters", next); this.redraw() }
  setTime(change) { for (const part in change) this.change(part, change[part]); this.redraw() }

  /* ───────────── الرسم ───────────── */

  mount(host) {
    if (this.root && this.root.parentNode !== host) host.appendChild(this.root);
    this.host = host;
    if (this.root) return;
    this.root = document.createElement("div");
    this.root.id = "inv"; this.root.className = "iv";
    this.root.innerHTML = '<header class="iv-top"></header><div class="iv-page"></div>';
    this.root.addEventListener("tzback", () => this.back());
    host.appendChild(this.root);
    this.off = listen({ act: (name, arg, el, e) => this.act(name, arg, el, e), input: (name, value, el, e) => this.input(name, value, el, e), drop: (id, zone) => reports.drop(this, id, zone), key: e => this.key(e) });
    this.onFocus = e => search.onFocus(this, e.target);
    ["focusin", "pointerdown"].forEach(type => document.addEventListener(type, this.onFocus));
    this.onResize = () => { clearTimeout(this.resized); this.resized = setTimeout(() => this.redraw(), 180) };       // عدد أسماء المحور يتبع العرض
    window.addEventListener("resize", this.onResize);
    this.redraw();
    if (this.source.status === "idle") this.begin();
  }

  async begin() {
    this.ticked = Date.now();
    if (!this.timer) this.timer = setInterval(() => this.tick(), EVERY);
    this.lexicon.load().then(() => this.redraw()).catch(() => {});
    this.alerts.load().then(changed => changed && this.redraw());
    await this.source.start();
    this.source.keepHistory().catch(() => {});
  }

  /** القسم معروض الآن؟ اللوحة تُخرج جذره من الصفحة عند فتح قسم آخر وتعيده عند الرجوع */
  get shown() { return !!(this.root && this.root.isConnected) }

  async tick() {
    if (document.hidden || (!this.shown && Date.now() - this.ticked < CLOSED_EVERY)) return;
    this.ticked = Date.now();
    const changed = await Promise.all([this.source.tick(), this.alerts.load()]);
    if (changed.some(Boolean)) this.redraw();
    this.source.keepHistory().catch(() => {});
  }

  redraw() {
    if (!this.shown || !styled.done) return;
    this.redrawTop();
    draw(this.root.lastChild, this.page());
    this.root.classList.toggle("iv-deep", !!PARENT[this.state.page]);
  }
  /** الشريط العلوي وحده: الكتابة في البحث لا تعيد رسم الصفحة */
  redrawTop() { if (this.root && styled.done) draw(this.root.firstChild, this.top()) }

  top() {
    const { page } = this.state, tab = PARENT[page] || page, firing = this.model && this.alerts.allowed ? alerts.firingCount(this) : 0;
    return html`
      <nav class="iv-tabs" aria-label="أقسام تحليل المخزون">${TABS.map(([id, text]) => html`<button data-do="app.page" data-arg="${id}" aria-current="${id === tab}">${text}</button>`)}</nav>
      ${search.searchBox(this)}
      <div class="iv-side-tools">
        ${this.alerts.allowed && html`<button class="iv-icon" data-do="app.page" data-arg="alerts" aria-current="${page === "alerts"}" aria-label="التنبيهات العاجلة" data-tip="التنبيهات العاجلة">${icon("bell")}${firing > 0 && html`<b>${firing}</b>`}</button>`}
        <button class="iv-icon" data-do="app.page" data-arg="settings" aria-current="${page === "settings"}" aria-label="الإعدادات والربط" data-tip="الإعدادات والربط">${icon("tune")}</button>
      </div>`;
  }

  page() {
    const { page } = this.state, { status } = this.source;
    if (page === "settings" && status !== "idle" && status !== "loading") return settings.view(this);
    if (status === "error") return html`<section class="iv-card iv-empty"><h2>تعذّر تحميل بيانات المخزون</h2><p>تحقق من الاتصال ثم أعد المحاولة.</p><button class="iv-btn" data-do="app.reload">أعد المحاولة</button></section>`;
    if (status === "empty") return html`<section class="iv-card iv-empty"><h2>لم تصل بيانات المخزون بعد</h2><p>تظهر هنا فور أن يرسلها برنامج الربط، أو بعد رفع ملف الكميات.</p><button class="iv-btn" data-do="app.page" data-arg="settings">الربط والرفع اليدوي</button></section>`;
    if (status !== "ready") return skeleton();
    const failed = this.source.failedIds().length, range = TIMED[page] && periodRange(this.view.period, this.model.today, lastFullDay(this.model)), missing = range ? this.source.missingMonths(range.from, range.to) : [];
    return html`
      ${!NO_FILTERS[page] && html`<div class="iv-row2">${PARENT[page] && html`<button class="iv-pick" data-do="app.back">${arrow("back")}<span>رجوع</span></button>`}${filters.filterBar(this)}</div>`}
      ${failed > 0 && html`<p class="iv-note iv-bad">بعض البيانات لم تُحمَّل، فالأرقام قد تكون ناقصة. <button class="iv-link" data-do="app.retry">أعد المحاولة</button></p>`}
      ${missing.length > 0 && html`<p class="iv-note iv-bad">لم تصل مبيعات ${monthsText(missing)}، فالأرقام لا تشملها.</p>`}
      ${VIEWS[page](this)}`;
  }

  /* ───────────── الأفعال ───────────── */

  act(name, arg, el, e) {
    const [group, action] = name.split("."), run = (ACTIONS[group] || {})[action];
    if (run) run(this, arg, el, e);
  }
  input(name, value, el, e) {
    const [group, action] = name.split("."), run = (INPUTS[group] || {})[action];
    if (run) run(this, value, el, e);
  }
  key(e) {
    if (!this.shown) return;
    search.onKey(this, e);
    if (e.key === "Escape" && !e.defaultPrevented && PARENT[this.state.page] && !menuOpen() && !sheetOpen() && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || "")) this.back();
  }

  stop() {
    this.source.stop();
    clearInterval(this.timer);
    if (this.off) this.off();
    if (this.onResize) window.removeEventListener("resize", this.onResize);
    if (this.onFocus) ["focusin", "pointerdown"].forEach(type => document.removeEventListener(type, this.onFocus));
    if (this.root) this.root.remove();
    this.root = null;
  }
}

const resultKey = (spec, view) => "report:" + JSON.stringify([spec, view]);

const skeleton = () => html`
  <section class="iv-card"><div class="iv-nums">${[1, 2, 3].map(() => html`<div class="iv-num">${loadingLine("70px")}<strong>${loadingLine("130px", "30px")}</strong></div>`)}</div><div class="iv-chart wait">${loadingLine("100%", "100%")}</div></section>
  <div class="iv-cols">${[1, 2].map(() => html`<section class="iv-card">${Array.from({ length: 6 }, () => html`<div class="iv-rank">${loadingLine("100%")}</div>`)}</section>`)}</div>`;

const ACTIONS = {
  app: {
    page(app, page) { app.go(page) },
    back(app) { app.back() },
    item(app, code) { app.openItem(code) },
    close() { closeMenu() },
    reload(app) { app.source.start() },
    retry(app) { app.source.retryFailed() }
  },
  filters: filters.actions, picker: picker.actions, search: search.actions, orders: orders.actions, summary: summary.actions, needs: needs.actions, items: items.actions, item: item.actions,
  reports: reports.actions, report: reports.reportActions, alerts: alerts.actions, settings: settings.actions, link: link.actions
};
const INPUTS = { filters: filters.inputs, picker: picker.inputs, search: search.inputs, needs: needs.inputs, report: reports.reportInputs, alerts: alerts.inputs, settings: settings.inputs, link: link.inputs };

/* ───────────── ملف الشكل ───────────── */

const styled = { done: false, started: false };

/** أول رسم ينتظر ملف الشكل، فلا تظهر الصفحة لحظة بلا تنسيق */
function loadStyle() {
  if (styled.started) return;
  styled.started = true;
  const sheet = document.createElement("link"), ready = () => { styled.done = true; if (current) current.redraw() };
  sheet.rel = "stylesheet"; sheet.href = "./inv.css"; sheet.onload = ready; sheet.onerror = ready;
  document.head.appendChild(sheet);
}

/* ───────────── من اللوحة ───────────── */

let current = null, pending = null;             // سؤال أو تنبيه وصل قبل تحميل البيانات

export function initInv(ctx) { stopInv(); current = new App(ctx); loadStyle() }

export function stopInv() { if (current) current.stop(); current = null; pending = null; closeMenu(); closeSheet() }

export function mountInv(host) {
  if (!current) return;
  current.mount(host);
  if (pending) whenReady(pending);
}

function whenReady(job) {
  pending = job;
  const app = current, wait = () => {
    if (app !== current || pending !== job) return;
    const { status } = app.source;
    if (status === "ready") { pending = null; job(app) }
    else if (status === "idle" || status === "loading") setTimeout(wait, 200);
    else pending = null;                         // لا بيانات أو تعذّر التحميل: الصفحة تقول ذلك، والطلب يسقط
  };
  wait();
}

/** سؤال من ذيب المتجوّل. الضغط على ذيب نفسه بلا سؤال يفتح خانة البحث بأسئلتها الجاهزة */
export function askInv(text) { whenReady(app => { if (String(text || "").trim()) app.ask(String(text)); else search.begin(app) }) }

/** ما يقوله ذيب المتجوّل عن المخزون: لمن يرسل الطلبات فقط، ولا شيء قبل وصول البيانات */
export function invAlerts() {
  const app = current;
  if (!app || app.ctx.ro || app.source.status !== "ready") return [];
  const { out, soon } = importantShort(app.model, app.rules);
  return [["stkout", "أصناف مهمة نفدت من فروع تبيعها", out], ["stksoon", "أصناف مهمة ستنفد قريباً", soon]].filter(row => row[2].length).map(([k, x, codes]) => ({ k, t: "stk", x, n: codes.length, codes }));
}

export function showNeeds(codes) { whenReady(app => app.go("needs", { item: codes })) }

export function invTips() {
  const app = current;
  if (!app || app.source.status !== "ready") return {};
  return { line: app.shown ? PAGE_TIPS[PARENT[app.state.page] || app.state.page] || "" : "", questions: search.examples(app) };
}
export function openAlert(id) {
  whenReady(async app => {
    await app.alerts.load(true);
    app.open("alerts", { alerts: Object.assign(alerts.start(), { focus: id }) });
    const card = document.getElementById("inv-alert-" + id);
    if (card) card.scrollIntoView({ block: "center" });
  });
}
