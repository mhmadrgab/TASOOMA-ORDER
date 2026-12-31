/*
  inv-model.js — بيانات المخزون في الذاكرة. نقي (يعمل في node للاختبارات).

  sku  = كود + لون + مقاس      pair = كود + لون      place = مخزن أو فرع
  كل قيمة نصية لها رقم في قاموس، وكل جدول حركة مصفوفات أرقام متوازية: السطر i هو الخانة i من كل مصفوفة.
  بهذا يُجمع مليون سطر في أجزاء من الثانية، ويُبنى أي تقرير من الجداول نفسها (inv-query.js).

  الجداول (كل جدول قائمة دفعات، والدفعة شهر أو لقطة):
    stock   الرصيد الآن              sku, place, on, ytd, rcv
    sales   المبيعات اليومية          sku, place, day, qty            (بعد خصم المرتجع)
    buys    المستلم من الموردين       sku, place, day, qty
    money   المبيعات بالريال          pair, place, day, amt, gross, ret, list, free   (لا مقاس في مصدرها)
    ins     وصل بالتحويلات            sku, place, from, day, qty, ship  (ship = ما أُرسل منه، و sent يوم إرساله)
    undone  أُلغي بعد استلامه        مثل ins، ولا يدخل في أي رقم
    outs    خرج بالتحويلات            sku, place, to, day, qty
    way     سندات في الطريق           sku, place, from, day, qty, slip
    orders  أوامر الشراء المفتوحة     sku, place, day, qty, po
    bills   عدد الفواتير بالساعة       place, day, hour, bills, pieces     (لا صنف في مصدرها)
    adjusts تسويات الكمية (جرد، تالف)  sku, place, day, reason, plus, minus
*/

import { branchCode, branchName } from "./branch-names.js";
import { eachRawRow } from "./inv-pack.js";

/** إيجارات ورسوم مسجّلة في النظام كأنها أصناف (999991 إيجار مقر، 999998 رسوم مرافق…): ليست بضاعة، فلا تدخل في أي رقم */
const NOT_GOODS = /^9999\d\d$/;

/* ───────────── الأيام أرقام تبدأ من 1 يناير 2020 ───────────── */

const MS_DAY = 864e5, FIRST_DAY = Date.UTC(2020, 0, 1) / MS_DAY;
export const toDay = iso => Math.round(Date.parse(String(iso).slice(0, 10) + "T00:00:00Z") / MS_DAY) - FIRST_DAY;
export const toDate = day => new Date((day + FIRST_DAY) * MS_DAY);
export const toIso = day => toDate(day).toISOString().slice(0, 10);
export const monthOf = day => toIso(day).slice(0, 7);

/** الشهور من يوم إلى يوم: ["2026-11", "2026-12"] */
export function monthsBetween(from, to) {
  const list = [], last = monthOf(to);
  for (let ym = monthOf(from); ym <= last; ym = nextMonth(ym)) list.push(ym);
  return list;
}
function nextMonth(ym) {
  const year = +ym.slice(0, 4), month = +ym.slice(5, 7);
  return month === 12 ? (year + 1) + "-01" : year + "-" + String(month + 1).padStart(2, "0");
}

/* ───────────── القاموس ───────────── */

const clean = value => String(value == null ? "" : value).trim();
const keyOf = value => clean(value).toUpperCase();

/** نص ← رقم. لا يفرّق بين الحروف الكبيرة والصغيرة، ويحتفظ بأول كتابة وصلت */
class Dict {
  constructor() { this.list = []; this.ids = new Map() }
  get size() { return this.list.length }
  add(text) {
    const key = keyOf(text);
    let id = this.ids.get(key);
    if (id === undefined) { id = this.list.length; this.list.push(clean(text)); this.ids.set(key, id) }
    return id;
  }
  find(text) { const id = this.ids.get(keyOf(text)); return id === undefined ? -1 : id }
}

/* ───────────── النموذج ───────────── */

export class Model {
  /**
   * @param {object} options
   *   warehouse  اسم مخزن المستودع في النظام
   *   excluded   مخازن خارج كل الحساب
   *   hidden     أكواد لا تظهر في النواقص والاقتراحات
   *   important  أكواد مهمة
   *   isBranch   (رقم المخزن) ← هل هو فرع في المنصة؟
   *   isActive   (كود) ← هل الصنف نشط في الكتالوج؟
   */
  constructor(options) {
    const o = options || {};
    this.warehouse = o.warehouse || "001-WEARHOUSE";
    this.excluded = new Set(o.excluded || []);
    this.hidden = new Set((o.hidden || []).map(keyOf));
    this.important = new Set((o.important || []).map(keyOf));
    this.isBranch = o.isBranch || (() => true);
    this.isActive = o.isActive || (() => true);
    this.today = o.today || 0;         // اليوم بتوقيت الرياض؛ الحساب يقف عند أمس
    this.requests = [];                // طلبات المنصة المفتوحة: { sku, to, from, qty, moving }

    this.codes = new Dict(); this.colors = new Dict(); this.sizes = new Dict();
    this.vendors = new Dict(); this.depts = new Dict(); this.classes = new Dict();
    this.slips = new Dict(); this.reasons = new Dict();

    this.places = [];                  // { raw, code, name, kind: "wh" | "br" | "other" }
    this.placeIds = new Map();         // اسم المخزن ← رقمه، أو -1 لو خارج الحساب
    this.placeByCode = new Map();      // "003" ← رقمه

    this.sku = { code: [], color: [], size: [], pair: [], vendor: [] };
    this.skuText = [];                 // [كود، لون، مقاس] بكتابة النظام كما هي: تُستعمل في الطلبات
    this.skuIds = new Map();
    this.pair = { code: [], color: [] };
    this.pairIds = new Map();

    this.info = [];                    // لكل كود: { name, vendor, dept, cls, price, created }
    this.barcodes = new Map();         // صنف ← UPC
    this.tables = { stock: [], sales: [], buys: [], money: [], ins: [], outs: [], undone: [], way: [], orders: [], bills: [], adjusts: [] };
    this.recent = null;                // آخر الاستلامات كما وصلت قبل لحظات (stk/xgot)
    this.moves = {};                   // تحويلات كل شهر كما وصلت، قبل إخراج الملغى منها
    this.loaded = {};                  // شهور كل نوع التي دخلت الذاكرة
    this.prices = new Map(); this.ordered = [];
    this.lastDay = -1;                 // آخر يوم فيه مبيعات
    this.yearFrom = "";                // بداية «من أول السنة» في لقطة الرصيد
    this.version = 0;                  // يزيد مع كل تغيير، فتُلغى النتائج المحفوظة
    this.cache = new Map();
  }

  /** نتيجة تُحسب مرة لكل نسخة من البيانات */
  memo(key, build) {
    if (!this.cache.has(key)) this.cache.set(key, build());
    return this.cache.get(key);
  }
  touch() { this.version++; this.cache.clear() }

  /* ── الأبعاد ── */

  placeId(raw) {
    const name = clean(raw);
    let id = this.placeIds.get(name);
    if (id !== undefined) return id;
    if (!name || this.excluded.has(name)) id = -1;
    else {
      id = this.places.length;
      const code = branchCode(name), kind = name === this.warehouse ? "wh" : this.isBranch(code) ? "br" : "other";
      this.places.push({ raw: name, code, name: kind === "wh" ? "المستودع" : branchName(name), kind });
      this.placeByCode.set(code, id);
    }
    this.placeIds.set(name, id);
    return id;
  }

  pairId(code, color) {
    const c = this.codes.add(code), l = this.colors.add(color), key = c * 65536 + l;
    let id = this.pairIds.get(key);
    if (id === undefined) { id = this.pair.code.length; this.pair.code.push(c); this.pair.color.push(l); this.pairIds.set(key, id) }
    return id;
  }

  skuId(code, color, size, vendor) {
    const pair = this.pairId(code, color), z = this.sizes.add(size), key = pair * 65536 + z;
    let id = this.skuIds.get(key);
    if (id === undefined) {
      id = this.skuText.length;
      this.skuText.push([clean(code), clean(color), clean(size)]);
      this.sku.code.push(this.pair.code[pair]); this.sku.color.push(this.pair.color[pair]);
      this.sku.size.push(z); this.sku.pair.push(pair); this.sku.vendor.push(-1);
      this.skuIds.set(key, id);
    }
    if (vendor && this.sku.vendor[id] < 0) this.sku.vendor[id] = this.vendors.add(vendor);
    return id;
  }

  /** رقم صنف موجود، أو -1. لا يضيف شيئاً */
  findSku(code, color, size) {
    const pair = this.pairIds.get(this.codes.find(code) * 65536 + this.colors.find(color)), id = pair === undefined ? undefined : this.skuIds.get(pair * 65536 + this.sizes.find(size));
    return id === undefined ? -1 : id;
  }

  infoOf(codeId) { return this.info[codeId] || (this.info[codeId] = { name: "", vendor: -1, dept: -1, cls: -1, price: 0, created: "" }) }
  nameOf(codeId) { const i = this.info[codeId]; return i ? i.name : "" }

  /** أصناف كود واحد */
  skusOf(codeId) {
    const index = this.memo("skusByCode", () => {
      const lists = this.codes.list.map(() => []);
      this.sku.code.forEach((code, id) => lists[code].push(id));
      return lists;
    });
    return index[codeId] || [];
  }

  /** أرقام المستودع والفروع، والفروع بترتيب أرقامها */
  get warehouseId() { return this.places.findIndex(p => p.kind === "wh") }
  get branchIds() {
    return this.memo("branches", () => this.places.map((p, id) => id).filter(id => this.places[id].kind === "br").sort((a, b) => this.places[a].raw < this.places[b].raw ? -1 : 1));
  }

  /* ── لقطة الرصيد ── */

  /** p = { nm, st, vn, k:[[كود، لون، مقاس، مورد]], r:[[صنف، (مخزن، رصيد، مباع، مورد)…]], rc:[صنف، مخزن، مستلم…] } */
  stockRows(p) {
    const places = p.st.map(name => this.placeId(name));
    const goods = p.k.map(k => !NOT_GOODS.test(k[0])), skus = p.k.map((k, i) => goods[i] ? this.skuId(k[0], k[1], k[2], k[3] >= 0 ? p.vn[k[3]] : "") : -1);
    for (const code in p.nm || {}) { const id = this.codes.find(code); if (id >= 0 && p.nm[code]) this.infoOf(id).name = clean(p.nm[code]) }

    const received = new Map(), rc = p.rc || [];
    for (let i = 0; i + 2 < rc.length; i += 3) received.set(rc[i] * 1000 + rc[i + 1], (received.get(rc[i] * 1000 + rc[i + 1]) || 0) + rc[i + 2]);

    const rows = [];
    for (const line of p.r) {
      if (!goods[line[0]]) continue;
      for (let j = 1; j + 3 < line.length + 1; j += 4) {
        const place = places[line[j]];
        if (place < 0) continue;
        rows.push([skus[line[0]], place, +line[j + 1] || 0, +line[j + 2] || 0, received.get(line[0] * 1000 + line[j]) || 0]);
      }
    }
    return rows;
  }

  setStock(rows) {
    const n = rows.length, chunk = { n, sku: new Int32Array(n), place: new Int32Array(n), on: new Float64Array(n), ytd: new Float64Array(n), rcv: new Float64Array(n) };
    rows.forEach((r, i) => { chunk.sku[i] = r[0]; chunk.place[i] = r[1]; chunk.on[i] = r[2]; chunk.ytd[i] = r[3]; chunk.rcv[i] = r[4] });
    this.tables.stock = [chunk];
    this.touch();
  }

  loadSnapshot(p, yearFrom) { this.yearFrom = yearFrom || ""; this.setStock(this.stockRows(p)) }

  /** آخر العمليات: سطور كاملة لأكواد تحرّكت بعد اللقطة، تحلّ محل سطورها القديمة. تطبيقها مرتين يعطي النتيجة نفسها */
  applyLive(p, codes) {
    const moved = new Set(codes.map(code => this.codes.find(code))), old = this.tables.stock[0], rows = [];
    if (old) for (let i = 0; i < old.n; i++) if (!moved.has(this.sku.code[old.sku[i]])) rows.push([old.sku[i], old.place[i], old.on[i], old.ytd[i], old.rcv[i]]);
    this.setStock(rows.concat(this.stockRows(p)));
  }

  /* ── الشهور ── */

  put(table, id, chunk) {
    chunk.id = id;
    const list = this.tables[table].filter(c => c.id !== id);
    list.push(chunk);
    this.tables[table] = list;
    (this.loaded[table] = this.loaded[table] || {})[id] = 1;
    this.touch();
  }

  /**
   * شهر مبيعات: p = { st, k, r:[صنف، مخزن، يوم، مباع، مستلم من المورد …] }.
   * المستلم مشترياتٌ في الأيام التي يغطيها ملف المشتريات فقط (buyDays = [[من، إلى]]).
   */
  loadMonth(ym, p, buyDays) {
    const places = p.st.map(name => this.placeId(name)), skus = p.k.map(k => NOT_GOODS.test(k[0]) ? -1 : this.skuId(k[0], k[1], k[2])), first = toDay(ym + "-01");
    const bought = day => (buyDays || []).some(range => day >= range[0] && day <= range[1]);
    const sales = [], buys = [], r = p.r;
    for (let i = 0; i + 4 < r.length; i += 5) {
      const place = places[r[i + 1]];
      if (place < 0 || skus[r[i]] < 0) continue;
      const day = first + r[i + 2] - 1;
      if (r[i + 3]) { sales.push([skus[r[i]], place, day, r[i + 3]]); if (day > this.lastDay) this.lastDay = day }
      if (r[i + 4] && bought(r[i + 2])) buys.push([skus[r[i]], place, day, r[i + 4]]);
    }
    this.put("sales", ym, columns(sales, ["sku", "place", "day"], ["qty"]));
    this.put("buys", ym, columns(buys, ["sku", "place", "day"], ["qty"]));
  }

  /** list = المبلغ بالسعر الأصلي (شامل الضريبة) لما بيع بمقابل، free = قطع خرجت بلا مقابل (عرض «اشترِ واحدة») */
  loadMoney(ym, table) {
    const rows = [];
    eachRawRow(table, ({ num, text }) => {
      const place = this.placeId(text("store"));
      if (place < 0 || NOT_GOODS.test(text("code"))) return;
      const day = toDay(text("day"));
      if (day > this.lastDay) this.lastDay = day;
      const amt = num("amt");
      rows.push([this.pairId(text("code"), text("color")), place, day, amt, num("sold"), num("ret"), amt ? num("orig") : 0, amt ? 0 : num("sold")]);
    });
    this.put("money", ym, columns(rows, ["pair", "place", "day"], ["amt", "gross", "ret", "list", "free"]));
  }

  /** فواتير كل ساعة في كل فرع: عددها وقطعها */
  loadBills(ym, table) {
    const rows = [];
    eachRawRow(table, ({ num, text }) => {
      const place = this.placeId(text("store")), hour = parseInt(text("hour"), 10);
      if (place >= 0 && hour >= 0 && hour < 24) rows.push([place, toDay(text("day")), hour, num("inv"), num("qty")]);
    });
    this.put("bills", ym, columns(rows, ["place", "day", "hour"], ["bills", "pieces"]));
  }

  /** تسويات المخزون: الزيادة والنقص كل واحد وحده، لأن الصافي يخفي الاثنين */
  loadAdjusts(ym, table) {
    const rows = [];
    eachRawRow(table, ({ num, text }) => {
      const place = this.placeId(text("store")), change = num("chg");
      if (place >= 0 && change && !NOT_GOODS.test(text("code"))) rows.push([this.skuId(text("code"), text("color"), text("size")), place, toDay(text("day")), this.reasons.add(text("reason")), change > 0 ? change : 0, change < 0 ? -change : 0]);
    });
    this.put("adjusts", ym, columns(rows, ["sku", "place", "day", "reason"], ["plus", "minus"]));
  }

  /** تحويلات شهر الإرسال. حالة 4 = استُلم؛ المعلّق منها يظهر في way. sent = يوم الإرسال، أو -1 لو يوم الاستلام غير مسجّل */
  loadMoves(ym, table, at) {
    const ins = [], outs = [];
    eachRawRow(table, ({ num, text }) => {
      const from = this.placeId(text("from")), to = this.placeId(text("to")), sku = this.skuId(text("code"), text("color"), text("size"));
      const sent = toDay(text("day")), arrived = text("rday") ? toDay(text("rday")) : -1;
      if (from >= 0) outs.push([sku, from, to, sent, num("sent")]);
      if (to >= 0 && num("st") === 4) ins.push([sku, to, from, arrived < 0 ? sent : arrived, num("rcvd"), num("sent"), arrived < 0 ? -1 : sent]);
    });
    this.moves[ym] = { ins: columns(ins, INS, ["qty", "ship"], { sent: 6 }), outs: columns(outs, OUTS, ["qty"]), at: at || 0 };
    this.settleMoves();
  }

  /**
   * ما استُلم من يوم from حتى الآن، يصل فور الاستلام. ملفات الشهور تصل مرة كل ليلة، فالأحدث وقتاً (at) هو المعتمد:
   * شهر أقدم منه تُترك استلاماته من يوم from ويُؤخذ مكانها ما هنا، وشهر أحدث منه فيه كل شيء فيُترك ما هنا منه.
   */
  loadRecent(table, from, at) {
    const rows = [];
    eachRawRow(table, ({ num, text }) => {
      const to = this.placeId(text("to")), sent = toDay(text("day")), arrived = text("rday") ? toDay(text("rday")) : -1;
      if (to >= 0) rows.push({ ym: text("day").slice(0, 7), line: [this.skuId(text("code"), text("color"), text("size")), to, this.placeId(text("from")), arrived < 0 ? sent : arrived, num("rcvd"), num("sent"), arrived < 0 ? -1 : sent, text("slip") ? this.slips.add(text("slip")) : -1] });
    });
    this.recent = { from, at, rows };
    this.settleMoves();
  }

  /** الشهور ومعها آخر الاستلامات: { ym: { ins, outs } } */
  freshMoves() {
    const { recent } = this;
    if (!recent) return this.moves;
    const all = {}, older = ym => !this.moves[ym] || this.moves[ym].at < recent.at;
    for (const ym in this.moves) {
      const { ins, outs } = this.moves[ym];
      if (!older(ym) || !(ins.last >= recent.from)) { all[ym] = { ins, outs }; continue }
      const rows = [];
      for (let i = 0; i < ins.n; i++) if (ins.day[i] < recent.from) rows.push(INS.map(d => ins[d][i]).concat(ins.qty[i], ins.ship[i], ins.sent[i]));
      all[ym] = { ins: columns(rows, INS, ["qty", "ship"], { sent: 6 }), outs };
    }
    const rows = recent.rows.filter(r => older(r.ym)).map(r => r.line);
    if (rows.length) all.now = { ins: columns(rows, INS, ["qty", "ship"], { sent: 6, slip: 7 }), outs: columns([], OUTS, ["qty"]) };
    return all;
  }

  /**
   * سند أُلغي بعد استلامه يبقى في النظام، ومعه نسخة ثانية بنفس الأصناف والكميات بلا يوم استلام، يومها يوم استلام الأصل.
   * الرصيد لا يتغيّر بهما، فيخرج الاثنان من ins و outs إلى undone (يُعرض «أُلغي» في «الاستلامات»، ولا يُعدّ في أي رقم).
   * يُحسب من الشهور كلها مع كل شهر يصل: الأصل قد يكون في شهر والنسخة في الذي بعده.
   */
  settleMoves() {
    const all = this.freshMoves(), months = Object.keys(all), copies = new Map(), firsts = new Map(), undone = [], ins = new Map(), outs = new Map();
    const where = (c, i) => (c.day[i] * 1000 + c.from[i]) * 1000 + c.place[i];   // من ← إلى ويوم الوصول، رقماً واحداً
    const each = (table, visit) => months.forEach(ym => { const c = all[ym][table]; for (let i = 0; i < c.n; i++) visit(c, i, ym) });
    each("ins", (c, i, ym) => { if (c.sent[i] < 0) { const key = where(c, i); if (!copies.has(key)) copies.set(key, []); copies.get(key).push({ c, i, ym }) } });
    if (copies.size) each("ins", (c, i, ym) => {
      const key = where(c, i);
      if (c.sent[i] < 0 || !copies.has(key)) return;
      if (!firsts.has(key)) firsts.set(key, new Map());
      const bySent = firsts.get(key), slip = bySent.get(c.sent[i]) || new Map();
      bySent.set(c.sent[i], slip); slip.set(c.sku[i], { c, i, ym });
    });
    /* left = نسخة من عمود القطع لكل شهر يتغيّر، والسطر الذي يصل صفراً يُحذف */
    const left = (map, table, ym) => { if (!map.has(ym)) { const c = all[ym][table]; map.set(ym, { qty: c.qty.slice(), ship: c.ship && c.ship.slice(), gone: new Uint8Array(c.n) }) } return map.get(ym) };
    const take = (map, table, { i, ym }, qty, ship) => { const x = left(map, table, ym); x.qty[i] -= qty; if (x.ship) x.ship[i] = Math.max(0, x.ship[i] - ship); if (x.qty[i] <= 0) x.gone[i] = 1 };
    const sentOut = [];
    copies.forEach((rows, key) => {
      const slip = Array.from(firsts.get(key) || []).find(([, lines]) => rows.every(({ c, i }) => { const line = lines.get(c.sku[i]); return line && line.c.qty[line.i] >= c.qty[i] }));
      if (!slip) return;
      rows.forEach(row => {
        const { c, i } = row, line = slip[1].get(c.sku[i]);
        undone.push([c.sku[i], c.place[i], c.from[i], c.day[i], c.qty[i], c.ship[i], slip[0]]);
        take(ins, "ins", row, c.qty[i], c.ship[i]); take(ins, "ins", line, c.qty[i], c.ship[i]);
        sentOut.push([c.sku[i], c.from[i], c.place[i], c.day[i], c.ship[i]], [c.sku[i], c.from[i], c.place[i], slip[0], line.c.ship[line.i] > c.ship[i] ? c.ship[i] : line.c.ship[line.i]]);
      });
    });
    if (sentOut.length) {
      const wanted = new Map(), skus = new Set(); sentOut.forEach(x => { wanted.set(x.slice(0, 4).join("|"), x[4]); skus.add(x[0]) });
      each("outs", (c, i, ym) => { if (!skus.has(c.sku[i])) return; const key = [c.sku[i], c.place[i], c.to[i], c.day[i]].join("|"), n = wanted.get(key); if (n !== undefined && c.qty[i] >= n) { wanted.delete(key); take(outs, "outs", { i, ym }, n, 0) } });
    }
    const settled = (map, table, dims) => months.map(ym => {
      const c = all[ym][table], x = map.get(ym); let chunk = c;
      if (x) { const rows = []; for (let i = 0; i < c.n; i++) if (!x.gone[i]) rows.push(dims.map(d => c[d][i]).concat(x.qty[i], x.ship ? [x.ship[i], c.sent[i], c.slip ? c.slip[i] : -1] : [])); chunk = columns(rows, dims, x.ship ? ["qty", "ship"] : ["qty"], x.ship && { sent: 6, slip: 7 }) }
      chunk.id = ym; (this.loaded[table] = this.loaded[table] || {})[ym] = 1;
      return chunk;
    });
    this.tables.ins = settled(ins, "ins", INS); this.tables.outs = settled(outs, "outs", OUTS);
    this.tables.undone = undone.length ? [columns(undone, INS, ["qty", "ship"], { sent: 6 })] : [];
    this.touch();
  }

  loadWay(table) {
    const rows = [];
    eachRawRow(table, ({ num, text }) => {
      const to = this.placeId(text("to"));
      if (to >= 0) rows.push([this.skuId(text("code"), text("color"), text("size")), to, this.placeId(text("from")), toDay(text("day")), this.slips.add(text("slip")), num("qty")]);
    });
    this.put("way", "now", columns(rows, ["sku", "place", "from", "day", "slip"], ["qty"]));
  }

  /** أوامر شراء لم تصل. ordered = [{ sku, day, qty }] كل ما لم يصل، لأي مخزن سُجّل الأمر */
  loadOrders(table) {
    const rows = [];
    this.ordered = [];
    eachRawRow(table, ({ num, text }) => {
      const place = this.placeId(text("store")), left = num("ord") - num("rcvd");
      if (left > 0) this.ordered.push({ sku: this.skuId(text("code"), text("color"), text("size"), text("vendor")), day: toDay(text("day")), qty: left });
      if (place >= 0 && left > 0) rows.push([this.skuId(text("code"), text("color"), text("size"), text("vendor")), place, toDay(text("day")), this.slips.add("PO " + text("po")), left]);
    });
    this.put("orders", "now", columns(rows, ["sku", "place", "day", "slip"], ["qty"]));
  }

  /** بطاقات الأصناف: القسم والفئة والسعر والمورد، والاسم لمن لا اسم له */
  loadItems(table) {
    eachRawRow(table, ({ num, text }) => {
      if (NOT_GOODS.test(text("code"))) return;
      const code = this.codes.add(text("code")), info = this.infoOf(code), upc = text("upc"), sku = this.findSku(text("code"), text("color"), text("size"));
      if (sku >= 0 && num("price") > 0 && !this.prices.has(sku)) this.prices.set(sku, num("price"));
      if (sku >= 0 && upc && !this.barcodes.has(sku)) this.barcodes.set(sku, upc);
      if (!info.name) info.name = text("name");
      if (info.dept < 0 && text("dept")) info.dept = this.depts.add(text("dept"));
      if (info.cls < 0 && text("cls")) info.cls = this.classes.add(text("cls"));
      if (info.vendor < 0 && text("vendor")) info.vendor = this.vendors.add(text("vendor"));
      if (!info.price && num("price") > 0) info.price = num("price");
      const created = text("created");
      if (created && (!info.created || created < info.created)) info.created = created;
    });
    this.hasItems = true;
    this.touch();
  }

  /** سعر البيع المكتوب في بطاقة المقاس، أو سعر الكود لو لا بطاقة له */
  priceOf(sku) { return this.prices.get(sku) || (this.info[this.sku.code[sku]] || {}).price || 0 }

  vendorOf(codeId) {
    const list = this.memo("vendorByCode", () => {
      const out = [];
      this.sku.vendor.forEach((vendor, id) => { if (vendor >= 0 && out[this.sku.code[id]] === undefined) out[this.sku.code[id]] = vendor });
      return out;
    });
    if (list[codeId] !== undefined) return list[codeId];
    const info = this.info[codeId];
    return info ? info.vendor : -1;
  }
}

/** صفوف ← مصفوفات متوازية: الأبعاد أعداد صحيحة ثم القيم. extra = أعمدة صحيحة إضافية ومكانها في الصف */
const INS = ["sku", "place", "from", "day"], OUTS = ["sku", "place", "to", "day"];
function columns(rows, dims, values, extra) {
  const n = rows.length, chunk = { n };
  const fill = (name, at, Type) => { const list = new Type(n); for (let i = 0; i < n; i++) list[i] = rows[i][at]; chunk[name] = list };
  dims.forEach((name, i) => fill(name, i, Int32Array));
  values.forEach((name, i) => fill(name, dims.length + i, Float64Array));
  for (const name in extra || {}) fill(name, extra[name], Int32Array);
  if (chunk.day && n) { chunk.first = chunk.day.reduce((a, b) => Math.min(a, b)); chunk.last = chunk.day.reduce((a, b) => Math.max(a, b)) }
  return chunk;
}
