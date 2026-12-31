/*
  inv-data.js — ينقل بيانات المخزون بين القاعدة والذاكرة: التحميل عند الحاجة، والتحديث كل دقيقة، والحفظ.

  لا حساب هنا ولا رسم. الصفحات تقرأ source.model، وتطلب ما ينقصها بـ source.ensure().
  البيانات تبقى في الذاكرة فقط؛ لا شيء منها يُحفظ في المتصفح.
*/

import { Model, monthOf, monthsBetween, toDay } from "./inv-model.js";
import { DEAD_DAYS, readRules, buildPlan } from "./inv-rules.js";
import { deskRules, DESK_LIMITS } from "./inv-desk.js";
import { compress, expand, splitParts } from "./inv-pack.js";
import { historyDay, addHistoryDay, addHistoryCodes, thinHistory } from "./inv-history.js";
import { mergeMonth, mergeMoneyYear, monthInfo, monthsOf, snapshotOf } from "./inv-files.js";

export const DEFAULT_SETTINGS = { min: 2, keep: 2, slow: 0, days: 60, stale: 5, ex: ["000-SERVER"], wh: "001-WEARHOUSE", ov: [] };
/** مواعيد برنامج الربط: اللقطة الكاملة كل full دقيقة، وآخر العمليات كل live دقيقة (0 = متوقف)، من ساعة إلى ساعة */
export const SCHEDULE = { full: [60, 30, 120], live: [0, 1, 5, 15], from: 9, to: 24 };
const MAX_PARTS = 10, CYCLE_DAYS = 110, REQUEST_MOVING = ["go", "done"], JUST_RECEIVED = 864e5;

/** تاريخ اليوم بتوقيت الرياض */
export const riyadhToday = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);

/** طلب مفتوح في stk/sent: [كود، لون، مقاس، إلى، من، كمية، تحرّك] */
const SENT_MOST = 3000;
const GOT_DAYS = 2;                       // آخر الاستلامات: اليوم ويومان قبله (since في prism-sql.mjs)
const SETTINGS_BYTES = 19000;              // القاعدة ترفض stk/cfg فوق 20 ألف بايت

const number = value => { const n = +value; return isFinite(n) ? n : 0 };
const partId = (id, i) => i ? id + "_" + i : id;

/** أكواد كتبها المستخدم بأي فاصل ← قائمة بلا تكرار */
export function parseCodes(text) {
  const list = String(text == null ? "" : text).split(/[\s,،+;]+/).map(word => word.replace(/[^0-9A-Za-z\-_.\/]/g, "").slice(0, 24)).filter(Boolean);
  return list.filter((code, i) => list.indexOf(code) === i).slice(0, 300);
}

export class Source {
  /** ctx = ما تعطيه اللوحة: { db, fb, me, branches(), names(), reqs(), sv, ro }. onChange يُنادى كلما تغيّر شيء يُرسم */
  constructor(ctx, onChange) {
    this.ctx = ctx;
    this.onChange = onChange;
    this.model = null;
    this.settings = Object.assign({}, DEFAULT_SETTINGS);
    this.rules = readRules(this.settings);
    this.desk = deskRules(this.settings, this.rules.stale);     // قواعد صفحات القرار: حد النقص وما يتبعه
    this.gone = new Set(); this.goneZ = "";                    // «غير موجود في المستودع»: مفاتيح goneKey
    this.meta = null; this.extra = {}; this.moneyMeta = {};
    this.live = null;                  // آخر العمليات: { at, count, base }
    this.status = "idle";              // idle ← loading ← ready | empty | error
    this.progress = null;              // { done, total } أثناء تحميل إضافي
    this.failed = {};                  // مستندات تعذّر تحميلها
    this.have = {};                    // نسخة كل مستند في الذاكرة: { "d2026-12": وقت حفظه }
    this.waiting = {};                 // تحميل جارٍ لكل مستند
    this.justSent = [];    this.saves = 0; this.saveQueue = Promise.resolve();                // طلبات أُرسلت الآن ولم تصل قائمة الطلبات بعد
    this.stopped = false;
  }

  stop() { this.stopped = true }
  get canMoney() { return this.ctx.sv === true }
  get canSend() { return !this.ctx.ro }

  /* ───────────── المستندات ───────────── */

  ref(collection, id) { return this.ctx.fb.doc(this.ctx.db, collection, id) }

  async read(collection, id) {
    const doc = await this.ctx.fb.getDoc(this.ref(collection, id));
    return doc.exists() ? doc.data() : null;
  }

  /** مستند مضغوط من عدة أجزاء. name(i) = اسم الجزء */
  async readPacked(collection, parts, name) {
    const docs = await Promise.all(Array.from({ length: Math.max(1, number(parts)) }, (x, i) => this.read(collection, name(i))));
    if (docs.some(doc => !doc || typeof doc.z !== "string")) throw new Error("missing");
    return expand(docs.map(doc => doc.z).join(""));
  }

  /** يضيف أجزاء قيمة مضغوطة إلى كتابة واحدة، ويحذف الأجزاء الزائدة من النسخة السابقة. يرجع عدد الأجزاء */
  async writePacked(batch, collection, value, name, oldParts) {
    const parts = splitParts(await compress(value)), now = Date.now();
    if (parts.length > MAX_PARTS) throw new Error("big");
    parts.forEach((z, i) => batch.set(this.ref(collection, name(i)), { v: 1, z, at: now }));
    for (let i = parts.length; i < number(oldParts); i++) batch.delete(this.ref(collection, name(i)));
    return parts.length;
  }

  get author() { const me = this.ctx.me || {}; return { e: String(me.e || "").slice(0, 120), n: String(me.n || "").slice(0, 60) } }

  /* ───────────── أول تحميل ───────────── */

  async start() {
    if (this.status === "loading") return;
    this.status = "loading"; this.onChange();
    try {
      await this.loadAll();
      this.status = this.model ? "ready" : "empty";
    } catch (error) {
      this.status = "error"; this.error = error;
    }
    if (!this.stopped) this.onChange();
  }

  /** يبدأ من جديد بعد تغيير ما يدخل في بناء النموذج نفسه (المستودع أو المخازن خارج الحساب) */
  restart() { this.model = null; this.requestKey = null; this.have = {}; this.live = null; this.status = "idle"; return this.start() }

  async loadAll() {
    const [meta, settings, extra, moneyMeta, schedule] = await Promise.all([this.read("stk", "meta"), this.read("stk", "cfg"), this.read("stk", "xmeta"), this.canMoney ? this.read("stkv", "xmeta") : null, this.read("stk", "sched")]);
    this.useSettings(settings);
    await this.loadGone();
    this.meta = meta; this.schedule = schedule;
    this.extra = (extra && extra.k) || {}; this.moneyMeta = (moneyMeta && moneyMeta.k) || {};
    if (!meta || !meta.q || !number(meta.q.at)) { this.model = null; return }

    const model = new Model({
      warehouse: this.settings.wh, excluded: this.settings.ex, hidden: this.listOf("hid"), important: this.listOf("imp"), today: toDay(riyadhToday()),
      isBranch: code => this.branchCodes().indexOf(code) >= 0, isActive: code => this.isActive(code)
    });
    model.loadSnapshot(await this.readPacked("stk", meta.q.parts, i => "q" + i), meta.q.from);
    this.have.q = number(meta.q.at);
    this.building = model;
    await Promise.all(this.baseIds(model).map(id => this.need(id)));
    this.building = null;
    model.gone = this.gone;
    this.model = model;
    await Promise.all([this.applyLive(), this.readSent()]);
    this.syncRequests();
  }

  /** ما يدخل في الحساب الأساسي دائماً: بطاقات الأصناف، ما في الطريق، مبيعات نافذة المعدل (و60 يوماً على الأقل، بها يُعرف الراكد)، وتحويلات دورة التوريد */
  baseIds(model) {
    const yesterday = model.today - 1;
    return ["items", "transit", "got"].concat(
      monthsBetween(yesterday - Math.max(this.rules.win, DEAD_DAYS) + 1, yesterday).map(ym => "d" + ym),
      monthsBetween(yesterday - CYCLE_DAYS, yesterday).map(ym => "trf" + ym));
  }

  branchCodes() { return this.ctx.branches ? this.ctx.branches() : [] }

  /** النشط = موجود في كتالوج الأصناف. كتالوج لم يُحمَّل بعد لا يخفي شيئاً */
  isActive(code) {
    const names = this.ctx.names ? this.ctx.names() : [];
    if (!this.active || this.active.size !== names.length) this.active = new Set(names.map(x => String(x[0])));
    return this.active.size <= 50 || this.active.has(code);
  }

  /* ───────────── تحميل مستند عند الحاجة ───────────── */

  /** أسماء: items · transit · got (آخر الاستلامات) · po · d2026-12 (مبيعات ومشتريات) · trf2026-12 (تحويلات) · sales2026-12 (ريال) · bills2026-12 (فواتير) · adj2026-12 (تسويات) */
  need(id) {
    const version = this.versionOf(id);
    if (!version || this.have[id] === version) return null;
    if (!this.waiting[id]) this.waiting[id] = this.fetchInto(id, version).then(() => { delete this.waiting[id] });
    return this.waiting[id];
  }

  versionOf(id) {
    if (/^d\d/.test(id)) { const month = this.meta && this.meta.d && this.meta.d[id.slice(1)]; return month ? number(month.at) || 1 : 0 }
    const entry = /^sales\d/.test(id) ? this.canMoney && this.moneyMeta[id] : this.extra[id];
    return entry ? number(entry.at) || 1 : 0;
  }

  async fetchInto(id, version) {
    const target = this.building || this.model;
    try {
      const month = /^d(\d{4}-\d\d)$/.exec(id), dated = /^(trf|sales|bills|adj)(\d{4}-\d\d)$/.exec(id);
      if (month) {
        const info = this.meta.d[month[1]];
        target.loadMonth(month[1], await this.readPacked("stk", info.parts, i => partId(id, i)), info.rv);
      } else {
        const money = dated && dated[1] === "sales", entry = money ? this.moneyMeta[id] : this.extra[id];
        const table = await this.readPacked(money ? "stkv" : "stk", entry.parts, i => partId("x" + id, i));
        if (dated) target[{ sales: "loadMoney", trf: "loadMoves", bills: "loadBills", adj: "loadAdjusts" }[dated[1]]](dated[2], table, version);
        else if (id === "items") target.loadItems(table);
        else if (id === "transit") target.loadWay(table);
        else if (id === "got") target.loadRecent(table, toDay(new Date(version + 3 * 36e5).toISOString().slice(0, 10)) - GOT_DAYS, version);
        else if (id === "po") target.loadOrders(table);
      }
      this.have[id] = version;
      delete this.failed[id];
    } catch (error) {
      if (this.failed[id] === undefined) this.failed[id] = error;
    }
  }

  /** مستندات فترات تقرير (من periodsNeeded في inv-query.js) */
  documentsFor(periods) {
    const ids = [];
    for (const kind in periods) {
      const base = kind.replace("Past", ""), p = periods[kind];
      if (base === "sales") monthsBetween(p.from, p.to).forEach(ym => ids.push("d" + ym));
      if (base === "money") monthsBetween(p.from, p.to).forEach(ym => ids.push("sales" + ym));
      if (base === "moves") monthsBetween(p.from - 31, p.to).forEach(ym => ids.push("trf" + ym));   // ما أُرسل قبل الفترة ووصل فيها
      if (base === "bills") monthsBetween(p.from, p.to).forEach(ym => ids.push("bills" + ym));
      if (base === "adjusts") monthsBetween(p.from, p.to).forEach(ym => ids.push("adj" + ym));
      if (base === "orders") ids.push("po");
    }
    return ids;
  }

  /** ما ينقص الذاكرة من هذه المستندات. مستند غير موجود أصلاً أو تعذّر تحميله لا يُنتظر */
  missing(ids) { return ids.filter((id, i) => ids.indexOf(id) === i && this.versionOf(id) && this.have[id] !== this.versionOf(id) && this.failed[id] === undefined) }

  /** هل كل المطلوب في الذاكرة؟ لو لا: يبدأ تحميله، ويُعاد الرسم عند الوصول */
  ensure(ids) {
    const missing = this.missing(ids);
    if (!missing.length) return true;
    const jobs = missing.filter(id => !this.waiting[id]).map(id => this.need(id));
    if (jobs.length) {
      this.progress = { done: 0, total: missing.length };
      jobs.forEach(job => job.then(() => { if (this.progress) this.progress.done++ }));
      Promise.all(missing.map(id => this.waiting[id])).then(() => { this.progress = null; if (!this.stopped) this.onChange() });
    }
    return false;
  }

  /** شهور في هذه الأيام لم تصل مبيعاتها اليومية: أي رقم يمر عليها ناقص */
  missingMonths(from, to) {
    const days = (this.meta && this.meta.d) || {}, current = monthOf(toDay(riyadhToday()));
    return monthsBetween(from, to).filter(ym => ym < current && !(days[ym] && number(days[ym].sold)));
  }

  /** هل يرسل برنامج الربط هذا النوع؟ «bills» الفواتير، «adj» التسويات */
  sends(kind) { return Object.keys(this.extra).some(id => id.indexOf(kind) === 0) }

  failedIds() { return Object.keys(this.failed) }
  retryFailed() { this.failed = {}; this.onChange() }

  /* ───────────── التحديث كل دقيقة ───────────── */

  /** القسم مفتوح والبيانات لم تصل بعد: قراءة واحدة كل دقيقة، وأول ما تصل الكميات يبدأ التحميل (start يعيد الرسم بنفسه) */
  async arrived() {
    let meta = null;
    try { meta = await this.read("stk", "meta") } catch (error) { /* انقطاع مؤقت: المحاولة التالية بعد دقيقة */ }
    if (meta && meta.q && number(meta.q.at)) await this.start();
    return false;
  }

  /** ما يتغيّر مع كل استلام وحده: السندات المعلّقة وآخر الاستلامات. قراءة صغيرة واحدة لو لم يتغيّر شيء. يرجع true لو تغيّر */
  async quick() {
    if (this.status !== "ready" || this.ticking || this.asking) return false;
    this.asking = true;
    const before = this.model.version;
    try {
      const extra = await this.read("stk", "xmeta");
      if (extra && extra.k && !this.ticking) { this.extra = extra.k; await Promise.all(["transit", "got"].map(id => this.need(id))) }
    } catch (error) { /* انقطاع مؤقت: المحاولة التالية بعد لحظات */ }
    this.asking = false;
    return !!this.model && this.model.version !== before;
  }

  /** يرجع true لو تغيّر شيء */
  async tick() {
    if (this.status === "empty") return this.arrived();
    if (this.status === "error") { await this.start(); return false }                            // انقطع الاتصال أثناء تحميل: يُعاد وحده
    if (this.status !== "ready" || this.ticking) return false;
    this.ticking = true;
    const before = this.model.version, saves = this.saves;
    try {
      const today = toDay(riyadhToday());
      if (this.model.today !== today) { this.model.today = today; this.model.touch() }
      const [meta, extra, moneyMeta, settings] = await Promise.all([this.read("stk", "meta"), this.read("stk", "xmeta"), this.canMoney ? this.read("stkv", "xmeta") : null, this.read("stk", "cfg"), this.readSent()]);
      if (settings && this.saves === saves && number(settings.at) !== number(this.settings.at)) {                        // قواعد أو أكواد غيّرها شخص آخر
        const before = this.settings;
        this.useSettings(settings);
        if (settings.wh !== before.wh || this.settings.ex.join("|") !== before.ex.join("|")) { this.ticking = false; await this.restart(); return true }
        this.applySettings();
      }
      if (meta && meta.q) this.meta = meta;
      if (extra && extra.k) this.extra = extra.k;
      if (moneyMeta && moneyMeta.k) this.moneyMeta = moneyMeta.k;
      if (this.have.q !== number(this.meta.q.at)) {
        this.model.loadSnapshot(await this.readPacked("stk", this.meta.q.parts, i => "q" + i), this.meta.q.from);
        this.have.q = number(this.meta.q.at); this.live = null;
      }
      /* ما في الذاكرة لو تغيّر، وما يحتاجه الحساب الأساسي لو وصل للتو: شهر جديد دخل نافذة المعدل، أو مستند لم يكن موجوداً عند الفتح */
      await Promise.all(Object.keys(this.have).filter(id => id !== "q").concat(this.baseIds(this.model)).map(id => this.need(id)));
      await this.applyLive();
      this.syncRequests();
    } catch (error) { /* انقطاع مؤقت: المحاولة التالية بعد دقيقة */ }
    this.ticking = false;
    return this.model.version !== before;
  }

  /** آخر العمليات منذ اللقطة: سطور الأكواد التي تحرّكت فقط. تخص لقطة بعينها (base) */
  async applyLive() {
    const doc = await this.read("stk", "qd");
    if (!doc || number(doc.base) !== this.have.q || (this.live && this.live.at === number(doc.at))) return;
    this.live = { at: number(doc.at), count: number(doc.n), base: number(doc.base) };
    if (!doc.z) return;
    const value = await expand(doc.z);
    if (value && value.q && Array.isArray(value.c)) this.model.applyLive(value.q, value.c);
  }

  /** وقت آخر رصيد في الذاكرة */
  get stockAt() { return Math.max(this.live ? this.live.at : 0, this.have.q || 0) }
  /** تأخر عن موعده: أكثر من موعد ونصف في ساعات العمل، أو نصف يوم خارجها */
  get stockLate() {
    const { full, from, to } = this.scheduleNow, hour = new Date(Date.now() + 3 * 36e5).getUTCHours(), minutes = (Date.now() - this.stockAt) / 6e4;
    return minutes > (hour > from && hour < to ? full * 1.5 + 35 : 720);
  }

  /* ───────────── طلبات المنصة المفتوحة ───────────── */

  /**
   * من يفتح القسم بلا صلاحية «الطلبات» لا تصله الطلبات، فيرى نواقص أكثر من غيره.
   * لذلك ينشرها جهاز المالك مختصرة في stk/sent، ويقرؤها هو من هناك: نفس الرقم عند الجميع.
   */
  get seesRequests() { return this.ctx.seesReqs !== false }
  async readSent() {
    if (this.seesRequests) return;
    try { this.sent = await this.read("stk", "sent") } catch (error) { /* المحاولة التالية بعد دقيقة */ }
  }
  sentLines() {
    const { model, sent } = this, lines = [];
    if (!sent || !Array.isArray(sent.l) || number(sent.at) < Date.now() - this.rules.stale * 864e5) return lines;
    for (const line of sent.l) {
      if (!Array.isArray(line)) continue;                                                         // شكل قديم للمستند
      const [code, color, size, to, from, qty, moving, until] = line;
      if (number(until) && number(until) < Date.now()) continue;
      const sku = model.findSku(code, color, size), place = model.placeIds.get(to), source = model.placeIds.get(from);
      if (sku >= 0 && place !== undefined && number(qty) > 0) lines.push({ sku, to: place, from: source === undefined ? -1 : source, qty: number(qty), moving: !!moving });
    }
    return lines;
  }
  async publishRequests(lines) {
    const { model } = this, raw = id => model.places[id] ? model.places[id].raw : "", l = lines.slice(0, SENT_MOST).map(x => model.skuText[x.sku].concat([raw(x.to), raw(x.from), x.qty, x.moving ? 1 : 0, x.until]));
    const now = await this.read("stk", "sent"), same = now && JSON.stringify(now.l) === JSON.stringify(l) && number(now.at) > Date.now() - 864e5;
    if (!same) await this.ctx.fb.setDoc(this.ref("stk", "sent"), { l, at: Date.now(), by: this.author.e });
  }

  /** ما طُلب ولم يستلمه الفرع بعد لا يُقترح مرة ثانية. يرجع true لو تغيّر */
  syncRequests() {
    if (!this.model) return false;
    const lines = this.seesRequests ? this.openRequests() : this.sentLines(), key = JSON.stringify(lines);
    if (this.canSend && this.seesRequests && !this.publishing && key !== this.publishedKey && (this.ctx.reqs ? this.ctx.reqs() : []).length) {      // قائمة فارغة = لم تصل الطلبات بعد
      this.publishing = true;
      this.publishRequests(lines).then(() => { this.publishedKey = key }).catch(() => { /* المحاولة التالية بعد دقيقة */ }).then(() => { this.publishing = false });
    }
    if (key === this.requestKey) return false;
    this.requestKey = key; this.model.requests = lines; this.model.touch();
    return true;
  }

  openRequests() {
    const model = this.model, oldest = Date.now() - this.rules.stale * 864e5, lines = [], seen = {};
    const list = (this.ctx.reqs ? this.ctx.reqs() : []).filter(r => r && number(r.ts) > oldest);
    list.forEach(r => { seen[r.id] = 1 });
    this.justSent = this.justSent.filter(r => !seen[r.id]);
    for (const r of list.concat(this.justSent)) {
      const to = model.placeByCode.get(String(r.br || "")), from = r.fr ? model.placeByCode.get(String(r.fr)) : model.warehouseId;
      const received = r.st === "recv", open = received ? number(r.got) > Date.now() - JUST_RECEIVED : r.st !== "cx" && r.st !== "x";
      if (to === undefined || !open) continue;
      const until = received ? number(r.got) + JUST_RECEIVED : number(r.ts) + this.rules.stale * 864e5;            // بعده لا يُحسب عند من يقرأ القائمة المنشورة
      for (const row of r.rows || []) {
        const qty = Math.round(number(row && row.q)), sku = row && !row.na && qty > 0 ? model.findSku(row.k, row.c, row.z) : -1;
        if (sku >= 0) lines.push({ sku, to, from: from === undefined ? -1 : from, qty, moving: received || REQUEST_MOVING.indexOf(r.st) >= 0, until });
      }
    }
    return lines;
  }

  /* ───────────── الإعدادات ───────────── */

  useSettings(saved) {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, saved || {});
    if (!Array.isArray(this.settings.ex)) this.settings.ex = DEFAULT_SETTINGS.ex;
    if (!Array.isArray(this.settings.ov)) this.settings.ov = [];
    this.rules = readRules(this.settings);
    this.desk = deskRules(this.settings, this.rules.stale);
  }

  /* ── قواعد النواقص وقائمة «غير موجود» ── */

  /** يحفظ قواعد صفحات القرار: { lim, fill, cov, hot, pile } */
  saveDesk(values) {
    const entry = { t: "sx", k: "sx" };
    for (const name in DESK_LIMITS) if (values[name] !== undefined && values[name] !== "") entry[name] = number(values[name]);
    return this.saveSettings(({ ov }) => ({ ov: ov.filter(o => o && o.t !== "sx").concat([entry]) }));
  }

  /** القائمة محفوظة مضغوطة داخل الإعدادات. تُفكّ مرة لكل نسخة منها */
  async loadGone() {
    const saved = this.settings.ov.find(o => o && o.t === "gone"), z = saved ? String(saved.z || "") : "";
    if (z === this.goneZ) return false;
    let list = [];
    if (z) try { list = await expand(z) } catch (error) { list = [] }
    this.goneZ = z; this.gone = new Set(Array.isArray(list) ? list.map(String) : []);
    if (this.model) { this.model.gone = this.gone; this.model.touch(); this.onChange() }
    return true;
  }

  /** edit(set) يضيف ويحذف من آخر قائمة محفوظة، فلا يضيع ما علّمه شخص آخر قبلنا بلحظة */
  saveGone(edit) {
    this.saves++;
    const job = this.saveQueue.then(async () => {
      const latest = await this.read("stk", "cfg"), kept = ((latest && latest.ov) || this.settings.ov).find(o => o && o.t === "gone");
      let list = [];
      if (kept && kept.z) try { list = await expand(kept.z) } catch (error) { list = Array.from(this.gone) }
      const set = new Set(list.map(String));
      edit(set);
      const z = set.size ? await compress(Array.from(set).sort()) : "";
      await this.saveNow(now => ({ ov: now.ov.filter(o => o && o.t !== "gone").concat(z ? [{ t: "gone", k: "gone", z }] : []) }));
      await this.loadGone();
    });
    this.saveQueue = job.catch(() => {});
    return job;
  }

  /** قوائم الأكواد في الإعدادات: hid مخفية، imp مهمة. تُحفظ نصاً واحداً بفواصل */
  listOf(type) { const saved = this.settings.ov.find(o => o && o.t === type); return saved ? parseCodes(saved.s) : [] }
  saveList(type, codes) { return this.saveSettings(({ ov }) => ({ ov: ov.filter(o => o && o.t !== type).concat(codes.length ? [{ t: type, k: type, s: codes.join(",") }] : []) })) }

  /**
   * يحفظ تغييراً في الإعدادات. change = دالة تأخذ آخر إعدادات محفوظة وترجع ما يتغيّر منها،
   * فلا يضيع ما حفظه شخص آخر قبلنا بلحظة. والحفظ واحد بعد الآخر.
   */
  saveSettings(change) {
    this.saves++;
    const job = this.saveQueue.then(() => this.saveNow(change));
    this.saveQueue = job.catch(() => {});
    return job;
  }
  async saveNow(change) {
    const before = this.settings, now = Object.assign({}, before, await this.read("stk", "cfg") || {});
    if (!Array.isArray(now.ov)) now.ov = [];
    if (!Array.isArray(now.ex)) now.ex = before.ex;
    const s = Object.assign({}, now, typeof change === "function" ? change(now) : change);
    const doc = { min: number(s.min), keep: number(s.keep), slow: number(s.slow), days: number(s.days), stale: number(s.stale), ex: s.ex.slice(0, 40), wh: String(s.wh), ov: s.ov, at: Date.now(), by: this.author.e };
    if (doc.ov.length > 60 || new TextEncoder().encode(JSON.stringify(doc)).length > SETTINGS_BYTES) throw Object.assign(new Error("settings full"), { code: "full" });
    await this.ctx.fb.setDoc(this.ref("stk", "cfg"), doc);
    this.useSettings(doc);
    if (doc.wh !== before.wh || doc.ex.join("|") !== before.ex.join("|")) return this.restart();
    this.applySettings();
    this.onChange();
  }
  applySettings() {
    if (!this.model) return;
    this.model.hidden = new Set(this.listOf("hid").map(c => String(c).toUpperCase()));
    this.model.important = new Set(this.listOf("imp").map(c => String(c).toUpperCase()));
    this.model.gone = this.gone;
    this.model.touch();
    this.loadGone().catch(() => {});
    this.ensure(this.baseIds(this.model));                                  // نافذة معدل أطول تحتاج شهوراً أقدم: تُحمَّل الآن ويُعاد الرسم عند وصولها
  }

  /** المواعيد السارية الآن. قيمة محفوظة غير معروفة تُستبدل بالأصل */
  get scheduleNow() {
    const s = this.schedule || {}, known = (list, value) => list.indexOf(number(value)) >= 0 ? number(value) : list[0], hours = s.to !== undefined && number(s.from) >= 0 && number(s.to) <= 24 && number(s.from) < number(s.to);
    return { full: known(SCHEDULE.full, s.full), live: s.live === undefined ? 0 : known(SCHEDULE.live, s.live), from: hours ? number(s.from) : SCHEDULE.from, to: hours ? number(s.to) : SCHEDULE.to };
  }

  /** مواعيد سحب برنامج الربط من Prism */
  async saveSchedule(v) {
    const doc = { v: 1, full: v.full, live: v.live, from: v.from, to: v.to, at: Date.now(), by: this.author };
    await this.ctx.fb.setDoc(this.ref("stk", "sched"), doc);
    this.schedule = doc;
  }

  /* ───────────── الرفع اليدوي ───────────── */

  /** يحفظ تقريراً راجعه rejectReason ويرجع عدد الشهور أو السنوات التي تغيّرت */
  async saveReport(report, fileName) {
    if (report.kind === "stock") return this.saveSnapshot(report, fileName);
    if (report.kind === "money") return this.saveMoney(report);
    const months = monthsOf(report);
    for (const ym of months) {
      const before = this.meta && this.meta.d && this.meta.d[ym], id = i => partId("d" + ym, i);
      const pack = mergeMonth(before ? await this.readPacked("stk", before.parts, id) : null, report, ym), batch = this.ctx.fb.writeBatch(this.ctx.db);
      const meta = Object.assign({ v: 1 }, this.meta, { at: Date.now(), by: this.author, d: Object.assign({}, this.meta && this.meta.d) });
      if (pack.r.length) meta.d[ym] = monthInfo(pack, report, ym, before, await this.writePacked(batch, "stk", pack, id, before && before.parts), Date.now());
      else { delete meta.d[ym]; for (let i = 0; i < number(before && before.parts); i++) batch.delete(this.ref("stk", id(i))) }
      batch.set(this.ref("stk", "meta"), meta);
      await batch.commit();
      this.meta = meta;
    }
    return months.length;
  }

  async saveSnapshot(report, fileName) {
    const names = {}, old = this.meta && this.meta.q, batch = this.ctx.fb.writeBatch(this.ctx.db), now = Date.now();
    if (this.model) this.model.codes.list.forEach((code, id) => { const name = this.model.nameOf(id); if (name) names[code] = name });
    const pack = snapshotOf(report, names), parts = await this.writePacked(batch, "stk", pack, i => "q" + i, old && old.parts);
    const meta = Object.assign({ v: 1, d: {} }, this.meta, {
      at: now, by: this.author,
      q: { at: now, parts, rows: report.rows, skus: pack.k.length, sold: report.sum.sold, on: report.sum.on, from: report.hasPeriod ? report.from : "", to: report.hasPeriod ? isoAfter(report.to) : "", src: String(fileName || "").slice(0, 120), chk: report.total.sold === undefined ? 0 : 1, rc: pack.rc ? report.sum.received : 0 }
    });
    batch.set(this.ref("stk", "meta"), meta);
    await batch.commit();
    await this.restart();
    if (this.model) await this.publishToBranches();
    return 1;
  }

  async saveMoney(report) {
    const saved = await this.read("stkv", "meta"), years = [];
    for (let y = +report.from.slice(0, 4); y <= +report.to.slice(0, 4) && years.length < 6; y++) years.push(String(y));
    for (const year of years) {
      const old = await this.read("stkv", "y" + year), before = saved && saved.y && saved.y[year];
      const next = mergeMoneyYear(old ? await expand(old.z) : null, report, year, before, Date.now()), z = await compress(next.pack);
      if (z.length > 900000) throw new Error("big");
      await this.ctx.fb.setDoc(this.ref("stkv", "y" + year), { v: 1, z, at: Date.now() });
      const current = await this.read("stkv", "meta") || { v: 1 };
      await this.ctx.fb.setDoc(this.ref("stkv", "meta"), Object.assign({}, current, { y: Object.assign({}, current.y, { [year]: next.info }), at: Date.now(), by: this.author }));
    }
    return years.length;
  }

  /**
   * ما تراه الفروع في ورقة الطلب: المتوفر في المستودع بمستوى بلا أرقام (2 متوفر، 1 قليل، 0 غير متوفر)، وما يقترحه المستودع لكل فرع.
   * برنامج الربط ينشره كل ساعة؛ هنا بعد الرفع اليدوي فقط.
   */
  async publishToBranches() {
    const model = this.model, wh = model.warehouseId, now = Date.now(), to = (this.meta.q && this.meta.q.to) || "", levels = {}, lists = {};
    const plan = buildPlan(model, this.rules, { today: model.today, requests: model.requests }), shelf = plan.shelf;
    model.skuText.forEach(([code, color, size], sku) => { if (shelf.known[sku]) { const qty = shelf.stock(sku, wh); (levels[code] = levels[code] || {})[color + "|" + size] = qty > 5 ? 2 : qty > 0 ? 1 : 0 } });
    model.branchIds.forEach(id => { lists[model.places[id].code] = [] });
    plan.needs.forEach(need => need.sources.forEach(s => { if (s.from === wh) lists[model.places[need.to].code].push(model.skuText[need.sku].concat([need.have, shelf.sold(need.sku, need.to), s.qty])) }));

    const parts = [{}], old = await this.read("stkpub", "meta"), set = (batch, id, data) => batch.set(this.ref("stkpub", id), data);
    let size = 0;
    Object.keys(levels).sort().forEach(code => { const add = JSON.stringify(levels[code]).length + code.length + 4; if (size + add > 700000) { parts.push({}); size = 0 } parts[parts.length - 1][code] = levels[code]; size += add });
    for (let i = 0; i < parts.length; i++) await this.ctx.fb.setDoc(this.ref("stkpub", "a" + i), { v: now, c: parts[i] });
    const codes = Object.keys(lists);
    for (let i = 0; i < codes.length; i += 12) {
      const batch = this.ctx.fb.writeBatch(this.ctx.db);
      codes.slice(i, i + 12).forEach(code => set(batch, "b" + code, { v: now, at: now, to, l: lists[code].sort((a, b) => b[4] - a[4] || b[5] - a[5]).slice(0, 200) }));
      await batch.commit();
    }
    // الفهرس آخراً: الفرع يتجاهل أي جزء لا يحمل رقم نسخته، فلا يرى نشراً لم يكتمل
    await this.ctx.fb.setDoc(this.ref("stkpub", "meta"), { v: now, at: now, to, parts: parts.length, n: model.skuText.length, by: this.author.e });
    if (old && number(old.parts) > parts.length) { const batch = this.ctx.fb.writeBatch(this.ctx.db); for (let i = parts.length; i < number(old.parts); i++) batch.delete(this.ref("stkpub", "a" + i)); await batch.commit() }
  }

  /* ───────────── تاريخ الرصيد: لقطة ملخصة كل يوم، لا تُحذف ───────────── */

  /** لقطات آخر سنتين مرتبة بالأيام، أو قائمة فارغة لو لم تُحفظ بعد */
  async readHistory() {
    const year = +riyadhToday().slice(0, 4), docs = await Promise.all([year - 1, year].map(y => this.read("stkh", "y" + y).then(doc => doc ? expand(doc.z) : null).catch(() => null)));
    return docs.reduce((days, doc) => days.concat((doc && doc.d) || []), []);
  }

  /** المالك وحده يكتبها، مرة لكل لقطة رصيد جديدة */
  async keepHistory() {
    if (!this.canSend || !this.model || this.live && this.live.count || this.historyAt === this.have.q) return;
    this.historyAt = this.have.q;
    const day = historyDay(this.model, this.rules, this.meta.q), year = "y" + day.row.d.slice(0, 4), month = "m" + day.row.d.slice(0, 7);
    const load = async id => { const doc = await this.read("stkh", id); return doc ? expand(doc.z) : null };
    // قراءة قبل الكتابة، ومستند غير موجود يُتأكد منه مرة ثانية: حتى لا يُكتب فوق تاريخ موجود بسبب انقطاع
    const fresh = async id => await load(id) || (await this.read("stk", "meta") ? load(id) : Promise.reject(new Error("read")));
    const [years, codes] = [await fresh(year), await fresh(month)], same = years && years.d.find(x => x.d === day.row.d);
    if (same && number(same.at) >= number(day.row.at)) return;
    let yearDoc = addHistoryDay(years, day.row), z = await compress(yearDoc);
    if (z.length > 880000) { yearDoc = thinHistory(yearDoc); z = await compress(yearDoc) }
    const z2 = await compress(addHistoryCodes(codes, day.row.d, day.codes)), batch = this.ctx.fb.writeBatch(this.ctx.db);
    if (z.length > 980000 || z2.length > 980000) return;
    batch.set(this.ref("stkh", year), { v: 1, z, at: Date.now() });
    batch.set(this.ref("stkh", month), { v: 1, z: z2, at: Date.now() });
    await batch.commit();
  }
}

const isoAfter = iso => new Date(Date.parse(iso + "T00:00:00Z") + 864e5).toISOString().slice(0, 10);
