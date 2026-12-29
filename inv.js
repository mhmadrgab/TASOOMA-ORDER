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
    inv-life · inv-branch-card · inv-why · inv-buying · inv-brief    التحليل: حال الصنف، وصحة الفرع، وأسباب التغيّر، وخطة الشراء، وما يستحق قراراً
    inv-report · inv-pivot · inv-ask · inv-history   تعريف التقرير وجملته، والجدول المحوري، وفهم السؤال، وتاريخ الرصيد
    inv-data · inv-lexicon               القاعدة: تحميل وتحديث وحفظ
    inv-ui · inv-chart · inv-picker      أدوات الرسم
    inv-filters · inv-search · inv-parts · inv-orders · inv-table    قطع مشتركة بين الصفحات
    inv-summary · inv-why-page · inv-needs · inv-branches · inv-items · inv-item · inv-buying-page · inv-alerts · inv-settings · inv-link    الصفحات
    inv-pivot-page · inv-pivot-grid · inv-pivot-fields · inv-pivot-saved    صفحة الجدول المحوري
*/

import { Source } from "./inv-data.js";
import { Lexicon } from "./inv-lexicon.js";
import { importantShort, lastFullDay, periodsNeeded } from "./inv-query.js";
import { allowedSpec, DEFAULT_PERIOD, monthsText, periodRange, runReport, toQuery } from "./inv-report.js";
import { baseOf, Pivot } from "./inv-pivot.js";
import { arrow, closeMenu, closeSheet, draw, html, icon, listen, loadingLine, menuOpen, redrawMenu, sheetOpen } from "./inv-ui.js";
import * as filters from "./inv-filters.js";
import * as picker from "./inv-picker.js";
import * as search from "./inv-search.js";
import * as orders from "./inv-orders.js";
import * as home from "./inv-home.js";
import * as short from "./inv-short.js";
import { deskIndex, shortGroups, shortSummary } from "./inv-desk.js";
import * as piles from "./inv-piles.js";
import * as move from "./inv-move.js";
import * as sales from "./inv-sales.js";
import * as purch from "./inv-purch.js";
import * as desk from "./inv-desk-settings.js";
import * as summary from "./inv-summary.js";
import * as why from "./inv-why-page.js";
import * as needs from "./inv-needs.js";
import * as branches from "./inv-branches.js";
import * as buying from "./inv-buying-page.js";
import * as items from "./inv-items.js";
import * as item from "./inv-item.js";
import * as pivots from "./inv-pivot-page.js";
import * as grid from "./inv-pivot-grid.js";
import { remember } from "./inv-pivot-fields.js";
import * as alerts from "./inv-alerts.js";
import * as settings from "./inv-settings.js";
import * as link from "./inv-link.js";

const TABS = [["home", "اللوحة", "home"], ["short", "نواقص الفروع", "store"], ["piles", "تكدّس المستودع", "boxes"], ["move", "حركة الأصناف", "swap"], ["sales", "المبيعات", "line"], ["purch", "المشتريات", "truck"]];
const VIEWS = { home: home.view, short: short.view, piles: piles.view, move: move.view, sales: sales.view, purch: purch.view, summary: summary.view, why: why.view, needs: needs.view, branches: branches.view, branch: branches.branchView, items: items.view, item: item.view, buying: buying.view, order: buying.orderView, reports: pivots.view, report: pivots.view, alerts: alerts.view, settings: settings.view };
const PARENT = { order: "buying", why: "sales", branch: "short", item: "move", report: "home", reports: "home", buying: "purch", items: "move", needs: "short", summary: "home", branches: "short" };                    // صفحات داخلية لها زر رجوع
/** القسم الذي تتبعه الصفحة في الشريط */
const rootOf = page => { let tab = page; while (PARENT[tab]) tab = PARENT[tab]; return tab };
const NO_FILTERS = { alerts: 1, settings: 1, home: 1, short: 1, piles: 1, move: 1, sales: 1, purch: 1 }, OWN_ITEMS = { order: 1 }, TIMED = { summary: 1, why: 1, branches: 1, branch: 1, items: 1, item: 1, reports: 1, report: 1 };      // صفحات أرقامها لفترة
const PIVOTS = { reports: 1, report: 1 }, KEPT_PIVOTS = 6;
const EVERY = 60e3, CLOSED_EVERY = 10 * 60e3, REMEMBERED = 30, DATED = /\d{4}-\d\d$/;      // والقسم مقفول يكفي ذيبَ تحديثٌ كل عشر دقائق
const PAGE_TIPS = {
  home: "كل بطاقة تفتح صفحتها. ابدأ بالفروع التي ينقصها الأكثر مبيعاً.",
  short: "اختر الفرع، حدّد الأصناف، ثم راجع الطلب قبل اعتماده.",
  piles: "اضغط على المورد لترى أصنافه، والنقاط تبيّن أي الفروع ليس عنده الصنف.",
  move: "اضغط على الفرع لترى أصنافه، أو اختر صنفاً من الفلتر لتراه عند كل الفروع.",
  sales: "اختر الفرع والتاريخ والصنف من الفلاتر، أو اضغط على أي فرع أو صنف في الجدول ليصير هو الفلتر.",
  purch: "اضغط على المورد لترى أصنافه: ما اشتريناه، وما وصل الفروع، وما بيع، وما بقي.",
  summary: "اختر قسمك في «ماذا نفعل اليوم»، فأعرض لك ما يخصك أولاً.",
  needs: "المستودع يرسل ما عنده أولاً، والباقي من فرع عنده أكثر من حاجته.",
  branches: "كل فرع يُقارن بالفرع الأوسط. اضغط على الفرع لترى ما يحتاجه.",
  items: "اضغط على أي صنف لترى ألوانه ومقاساته في كل فرع.",
  buying: "اضغط «راجع الطلب» لترى الكميات، ثم أنشئ منها أمر الشراء.",
  reports: "اسحب حقلاً إلى الصفوف أو الأعمدة، أو ابدأ من «جداول جاهزة»."
};

class App {
  constructor(ctx) {
    this.ctx = ctx;
    this.source = new Source(ctx, () => this.redraw());
    this.lexicon = new Lexicon(this.source);
    this.alerts = new alerts.AlertBook(this.source);
    this.trail = [];
    this.waiting = [];                                                  // أجوبة الجداول الجاهزة التي تُحسب وقت الفراغ
    this.pivots = new Map();                                            // آخر الجداول المحسوبة
    this.state = {
      page: "home", asked: "",
      home: home.start(), short: short.start(), piles: piles.start(), move: move.start(""), sales: sales.start(), purch: purch.start(),
      view: { period: DEFAULT_PERIOD, compare: "year", filters: {} },   // شريط الفلاتر: يبقى بين الصفحات
      own: null,                                                        // ما يخص الجدول المفتوح وحده ويزول معه
      summary: { number: "", hat: "" }, why: why.start(), branches: branches.start(), branch: "", buying: buying.start(), pivot: { panel: "fields", search: "", group: 0, zone: "rows" }, table: null,
      needs: { place: "", everything: false, buy: false, open: {}, edits: {} },
      items: items.start(), item: item.start(""), report: null,
      alerts: alerts.start(), settings: settings.start()
    };
  }

  get model() { return this.source.model }
  get rules() { return this.source.rules }
  /** قواعد صفحات القرار: حد النقص وما يتبعه (inv-desk.js) */
  get desk() { return this.source.desk }
  get onPivot() { return !!PIVOTS[this.state.page] }
  /** الجدول المحوري المفتوح (inv-pivot-page.js): جدول المستخدم، أو ما فُتح من سؤال أو صفحة أخرى */
  get table() {
    const { state } = this;
    if (state.page === "report") return state.report;
    if (!state.table) { state.table = pivots.begin(this); state.own = state.table.own }
    return state.table;
  }
  keepTable() { const { table, state } = this; table.own = state.own; if (state.page === "reports") pivots.keep(table) }
  /** الفلاتر السارية: الشريط، وفوقه ما يخص الجدول المفتوح */
  get view() { return Object.assign({}, this.state.view, this.state.own) }
  toast(text) { this.ctx.toast(text) }

  /* ───────────── الأرقام ───────────── */

  /** نتيجة تقرير، أو null وبياناته تُحمَّل الآن ويُعاد الرسم عند وصولها */
  report(spec, view) {
    const { model, rules, source } = this, v = view || this.view, query = toQuery(model, spec, v);
    if (!source.ensure(source.documentsFor(periodsNeeded(query, rules, model.today)))) return null;
    return model.memo(resultKey(spec, v), () => runReport(model, rules, spec, v));
  }

  /** الجدول المفتوح محسوباً: { pivot, lay }، أو null وبياناته تُحمَّل. تغيير الترتيب أو فتح سطر لا يعيد الاستعلام */
  pivot() {
    const { table, model, rules, source, pivots: kept } = this, { spec } = table, view = this.view;
    if (!spec.values.length) return null;
    const query = toQuery(model, Object.assign({}, spec, { cols: "", values: spec.values.map(baseOf) }), view);
    if (!source.ensure(source.documentsFor(periodsNeeded(query, rules, model.today)))) return null;
    if (this.pivotsOf !== model.cache || this.pivotsAt !== model.version) { kept.clear(); this.pivotsOf = model.cache; this.pivotsAt = model.version }
    const key = JSON.stringify([Object.assign({}, spec, { sort: null, title: "", own: undefined }), view.period, view.compare, view.filters]), sort = JSON.stringify(spec.sort || null);
    let now = kept.get(key);
    if (now) kept.delete(key); else now = { pivot: new Pivot(model, rules, spec, view), sort, shape: "", lay: null };
    kept.set(key, now);
    if (kept.size > KEPT_PIVOTS) kept.delete(kept.keys().next().value);
    if (now.sort !== sort) { now.pivot.spec = spec; now.pivot.setSort(spec.sort); now.sort = sort; now.lay = null }
    const shape = [table.level, Array.from(table.flips).join("\n"), Array.from(table.colFlips).join("\n")].join("\n\n");
    if (!now.lay || now.shape !== shape) { now.lay = now.pivot.layout(table); now.shape = shape }
    return now;
  }

  /** جواب جدول جاهز: من المحمّل فقط، ويُحسب واحداً بعد واحد وقت الفراغ حتى تُفتح الصفحة فوراً */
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
    if (this.waiting.length) setTimeout(() => this.fillAnswers()); else if (this.onPivot) { this.redraw(); if (menuOpen()) redrawMenu() }
  }

  /** لقطات الرصيد اليومية لكل الشركة، أو null وهي تُحمَّل */
  history() {
    if (!this.days) { this.days = "loading"; this.source.readHistory().then(days => { this.days = days; this.redraw() }) }
    return this.days === "loading" ? null : this.days;
  }

  /* ───────────── التنقّل ───────────── */

  /** صفحة جديدة. change يُدمج في الحالة، والمكان الحالي يُحفظ للرجوع */
  open(page, change, keep) {
    const { state } = this;
    if (page === "needs") {                                                         // صفحة الطلبات المقترحة أُلغيت: النواقص تُرى في «نواقص الفروع» والكمية يكتبها المستخدم
      const filters = (change && change.view && change.view.filters) || {}, place = (change && change.needs && change.needs.place) || (filters.place || [])[0], codes = filters.item || [];
      page = "short";
      change = Object.assign({}, change, { short: Object.assign(short.start(), place && { place }, codes.length === 1 && { q: String(codes[0]) }) });
      delete change.view; delete change.needs;
    }
    if (this.host) this.trail = this.trail.concat({ scroll: window.scrollY, state: Object.assign({}, state), narrowed: !!(change && change.view) }).slice(-REMEMBERED);
    Object.assign(state, { page, own: null, asked: "" }, change);
    if (page === "reports" && state.table) state.own = state.table.own;
    if (!PARENT[page] && !keep) this.trail = [];                                  // keep: صفحة الصنف داخل «حركة الأصناف» يُرجع منها لما قبلها
    closeMenu();
    if (this.root && this.root.lastChild.contains(document.activeElement)) document.activeElement.blur();   // الرسم يعيد استعمال العناصر: لا يبقى التحديد على زر صار غيره
    this.redraw();
    window.scrollTo(0, 0);
  }
  go(page, filtersNow) { this.open(page, filtersNow ? { view: Object.assign({}, this.state.view, { filters: filtersNow }) } : {}) }
  openBranch(raw, change) { this.open("short", Object.assign({ short: Object.assign(short.start(), { place: raw }) }, change)) }
  openItem(code, change) { this.open("move", Object.assign({ move: move.start(String(code), this.state.move.period) }, change), true) }
  /** عرض داخلي في صفحة من الشريط: فرع أو صنف مفتوح في «حركة الأصناف»، أو مورد مفتوح في «المشتريات». له زر رجوع مثل الصفحات الداخلية */
  inner() { const { page, move: m, purch: p } = this.state; return (page === "move" && !!m && move.isInner(m)) || (page === "purch" && !!(p && p.vendor)) }
  /** الباب الوحيد لفتح جدول من صفحة أخرى: من لا يرى الريال يفتحه بلا أرقامه، ولا يفتح جدولاً كله ريال */
  openReport(wanted, more) {
    const spec = allowedSpec(wanted, this.source.canMoney);
    if (!spec) { this.toast("هذا التقرير بالريال، ويحتاج صلاحية مبيعات الفروع بالريال"); return }
    if (!pivots.canShow(this, spec)) { this.toast("هذه البيانات لم تصل من برنامج الربط بعد"); return }
    const table = pivots.start(this, spec, more);
    this.open("report", { report: table, own: table.own, asked: (more && more.asked) || "" });
  }
  back() {
    const last = this.trail.pop();
    if (!last) {
      if (this.inner()) { if (this.state.page === "move") this.state.move = move.start("", this.state.move.period); else this.state.purch.vendor = ""; this.redraw(); window.scrollTo(0, 0); return }
      this.go(PARENT[this.state.page] || "home"); return;
    }
    const { view, items: list, needs: orders, branches: sorting, buying: plan, settings: set, alerts: book, pivot, table, short: basket } = this.state;
    Object.assign(this.state, last.state, { items: list, needs: orders, branches: sorting, buying: plan, settings: set, alerts: book, pivot, table, short: Object.assign({}, last.state.short, { picked: basket.picked, edits: basket.edits }) });
    /* ما اختاره المستخدم في الشريط يبقى، أما فلاتر فُتحت بها الصفحة الداخلية فتزول معها */
    this.state.view = last.narrowed ? Object.assign({}, last.state.view, { period: view.period, compare: view.compare }) : view;
    this.redraw();
    window.scrollTo(0, last.scroll);
  }

  /** ما فهمه ذيب من السؤال ← الصفحة التي فيها الجواب */
  answer({ page, view, code, spec, flag, note }, question) {
    if (note) this.toast(note);                                                        // ما طلبه السؤال غير متاح، وهذا أقرب جواب
    const time = Object.assign({}, view.period && { period: view.period }, view.compare !== undefined && { compare: view.compare }), next = Object.assign({}, this.state.view, time, { filters: Object.assign({}, view.filters) });
    /* سؤال فيه فترة أو فرع يُجاب في صفحة الجواب (جملة الجواب وأرقام الفترة والفرع المسؤول عنه)، واسم صنف أو فرع وحده يفتح صفحة القرار */
    const asked = !!view.period || view.compare !== undefined;
    if (page === "report") this.openReport(spec, Object.assign({ filters: next.filters, asked: question }, time));
    else if (page === "item" && !asked && !(next.filters.place || []).length) this.openItem(code, { asked: question });
    else if (page === "branch" && !asked) this.openBranch((next.filters.place || [])[0], { asked: question });
    else if (page === "item") { delete next.filters.item; this.open("item", { item: item.start(String(code)), asked: question, view: next }) }
    else if (page === "branch") { const raw = (next.filters.place || [])[0]; this.open("branch", { branch: raw, asked: question, view: Object.assign({}, next, { filters: {} }) }) }
    else if (page === "needs" && (next.filters.place || []).length === 1 && !next.filters.item) this.openBranch((next.filters.place || [])[0], { asked: question });
    else if (page === "items") this.open(page, { asked: question, view: next, items: items.start(flag) });
    else if (page === "buying") this.open(page, { asked: question, view: next, buying: buying.start() });
    else { const place = (next.filters.place || [])[0]; this.open(page, { asked: question, view: next, needs: Object.assign({}, this.state.needs, page === "needs" && place && { place }) }) }
  }
  ask(question) { search.ask(this, question) }

  /* ───────────── الفلاتر ───────────── */

  /** الشريط يعدّل ما يخص التقرير المفتوح لو له فلتر أو فترة تخصه، وإلا الفلاتر العامة */
  change(part, value, quiet) {
    const { state } = this;
    if (this.onPivot && !quiet) remember(this);
    if (state.own && state.own[part] !== undefined) state.own = Object.assign({}, state.own, { [part]: value });
    else state.view = Object.assign({}, state.view, { [part]: value });
    state.asked = ""; state.items.shown = items.start().shown;
    if (this.onPivot) { Object.assign(this.table, { sel: null, top: 0 }); this.keepTable() }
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
    this.off = listen({ act: (name, arg, el, e) => this.act(name, arg, el, e), input: (name, value, el, e) => this.input(name, value, el, e), drop: (id, zone) => this.drop(id, zone), key: e => this.key(e) });
    this.offGrid = grid.attach(this, pivots.actions);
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
    this.root.classList.toggle("iv-deep", !!PARENT[this.state.page] || this.inner());
    this.root.setAttribute("data-page", this.state.page);
    if (this.onPivot && this.source.status === "ready") grid.afterDraw(this);
  }
  /** شريط الحالة تحت الجدول وحده: التحديد بالماوس لا يعيد رسم الصفحة */
  redrawStatus() { const bar = this.root.querySelector(".ivp-status"); if (bar) draw(bar, pivots.status(this)) }
  /** سحب حقل إلى مكانه في الجدول، أو إلى شريط الفلاتر */
  drop(id, zone) {
    if (zone === "filter") { filters.openFor(this, id.replace("+", "")); return }
    if (this.onPivot) pivots.drop(this, id, zone);
  }
  /** الشريط العلوي وحده: الكتابة في البحث لا تعيد رسم الصفحة */
  redrawTop() {
    if (!this.root || !styled.done) return;
    draw(this.root.firstChild, this.top());
    const tab = this.root.querySelector(".iv-tabs [aria-current=true]"), bar = tab && tab.parentNode;           // في الجوال الشريط يُسحب: القسم المفتوح يبقى ظاهراً
    if (bar && bar.scrollWidth > bar.clientWidth && this.tabShown !== tab.getAttribute("data-arg")) { this.tabShown = tab.getAttribute("data-arg"); bar.scrollLeft += tab.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - tab.offsetWidth) / 2 }
  }

  top() {
    const { page } = this.state, tab = rootOf(page), firing = this.model && this.alerts.allowed ? alerts.firingCount(this) : 0;
    return html`
      <nav class="iv-tabs" aria-label="أقسام تحليل المخزون">${TABS.map(([id, text, mark]) => html`<button data-do="app.page" data-arg="${id}" aria-current="${id === tab}">${icon(mark)}<span>${text}</span></button>`)}</nav>
      ${search.searchBox(this)}
      <div class="iv-side-tools">
        <button class="iv-icon" data-do="app.page" data-arg="reports" aria-current="${page === "reports" || page === "report"}" aria-label="الجدول المحوري" data-tip="الجدول المحوري">${icon("table")}</button>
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
    if (this.onPivot && !this.table) return "";
    const failed = this.source.failedIds().length, range = TIMED[page] && periodRange(this.view.period, this.model.today, lastFullDay(this.model)), missing = range ? this.source.missingMonths(range.from, range.to) : [];
    return html`
      ${!NO_FILTERS[page] && html`<div class="iv-row2">${PARENT[page] && html`<button class="iv-pick" data-do="app.back">${arrow("back")}<span>رجوع</span></button>`}${!OWN_ITEMS[page] && filters.filterBar(this)}</div>`}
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
    if (this.onPivot && this.source.status === "ready" && grid.gridKey(this, e, pivots.actions)) return;
    search.onKey(this, e);
    if (e.key === "Escape" && !e.defaultPrevented && PARENT[this.state.page] && !menuOpen() && !sheetOpen() && !document.querySelector("#pom.on,#pov.on") && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || "")) this.back();
  }

  stop() {
    this.source.stop();
    clearInterval(this.timer);
    if (this.off) this.off();
    if (this.offGrid) this.offGrid();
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
    page(app, page) { if (page === "move") app.open(page, { move: move.start("", app.state.move.period) }); else app.go(page) },      // التبويب يفتح على الفروع دائماً، وبآخر تاريخ مختار
    back(app) { app.back() },
    item(app, code) { app.openItem(code) },
    close() { closeMenu() },
    reload(app) { app.source.start() },
    retry(app) { app.source.retryFailed() }
  },
  filters: filters.actions, picker: picker.actions, search: search.actions, orders: orders.actions, home: home.actions, desk: desk.actions, short: short.actions, piles: piles.actions, move: move.actions, sales: sales.actions, purch: purch.actions, summary: summary.actions, why: why.actions, needs: needs.actions, branches: branches.actions, buying: buying.actions, items: items.actions, item: item.actions,
  pivot: pivots.actions, alerts: alerts.actions, settings: settings.actions, link: link.actions
};
const INPUTS = { filters: filters.inputs, picker: picker.inputs, search: search.inputs, desk: desk.inputs, short: short.inputs, piles: piles.inputs, move: move.inputs, sales: sales.inputs, purch: purch.inputs, needs: needs.inputs, branches: branches.inputs, buying: buying.inputs, pivot: pivots.inputs, alerts: alerts.inputs, settings: settings.inputs, link: link.inputs };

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

/** تنبيه ذيب عن أصناف مهمة: يفتح «نواقص الفروع» على أكثر فرع ينقصه منها، ومفلترة على الكود إن كان واحداً */
export function showNeeds(codes) {
  whenReady(app => {
    const ids = new Set((codes || []).map(code => app.model.codes.find(String(code)))); let best = "", top = 0;
    shortSummary(app.model, app.desk).forEach(s => { const n = shortGroups(app.model, app.desk, s.place, false).filter(group => ids.has(group.code)).length; if (n > top) { top = n; best = app.model.places[s.place].raw } });
    app.open("short", { short: Object.assign(short.start(), best && { place: best }, (codes || []).length === 1 && { q: String(codes[0]) }) });
  });
}

/** رأي ذيب في أصناف نموذج أمر الشراء ({ lines, supplier, except }): { list } أو { wait: true } والبيانات تُحمَّل، أو null لا بيانات */
export function invOpinions(order) {
  const app = current;
  if (!app) return null;
  if (app.source.status === "idle") app.begin();
  return app.source.status === "ready" ? buying.opinions(app, order) : app.source.status === "error" || app.source.status === "empty" ? null : { wait: true };
}
/** رصيد المستودع لصنف (شاشة تعديل الطلب في اللوحة): رقم، أو undefined والبيانات تُحمَّل، أو null لا بيانات أو صنف غير معروف */
export function invWhStock(code, color, size) {
  const app = current;
  if (!app) return null;
  if (app.source.status === "idle") app.begin();
  const { status } = app.source;
  if (status !== "ready") return status === "error" || status === "empty" ? null : undefined;
  const sku = app.model.findSku(code, color, size);
  return sku < 0 ? null : Math.max(0, Math.round(deskIndex(app.model, app.desk).wh[sku]));
}
/** أوامر الشراء تغيّرت: الخطة تُحسب من جديد */
export function invOrdersChanged() { if (current) current.redraw() }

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
