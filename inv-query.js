/*
  inv-query.js — أي تقرير = أرقام × أبعاد × فلاتر × فترة. نقي.

    runQuery(model, rules, {
      rows: ["place"], cols: "month", values: ["sold", "amt"],
      filters: { vendor: [3, 7] }, from: يوم, to: يوم, compare: "year" | "prev" | { from, to } | ""
    })

  كل رقم يُقرأ من جدول واحد في inv-model.js. الجدول الذي لا يعرف بُعداً مطلوباً (الريال بالمقاس، الرصيد بالشهر)
  لا يُخمَّن: خانته فارغة، والسبب في missing.
*/

import { monthOf, monthsBetween, toDate, toDay, toIso } from "./inv-model.js";
import { buildPlan, coverBand, COVER, DEAD_DAYS, matters, MONTH, NEW_DAYS } from "./inv-rules.js";
import { plainArabic } from "./sheets.js";

/* ───────────── الأبعاد ───────────── */

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const DAYS_AHEAD = 5000;                              // أيام من 2020 إلى 2033
const UNKNOWN = "غير محدد";

const yearIndex = day => toDate(day).getUTCFullYear() - 2020;
const monthIndex = day => yearIndex(day) * 12 + toDate(day).getUTCMonth();
const weekIndex = day => Math.floor((day + 3) / 7);   // الأسبوع يبدأ الأحد
const weekStart = week => week * 7 - 3;

export const dayLabel = day => { const d = toDate(day); return d.getUTCDate() + " " + MONTHS[d.getUTCMonth()] };
export const dayLong = day => dayLabel(day) + " " + toDate(day).getUTCFullYear();
export const monthLabel = index => MONTHS[index % 12] + " " + (2020 + Math.floor(index / 12));

/** بُعد له قاموس: size = عدد قيمه + خانة لغير المحدد */
const listed = (name, group, dict, more) => Object.assign({ name, group, size: m => dict(m).size + 1, label: (m, id) => id < dict(m).size ? dict(m).list[id] || (more && more.blank) || UNKNOWN : UNKNOWN }, more);
const timed = (name, size, label, of) => ({ name, group: "time", time: true, size: () => size, label: (m, id) => label(id), of });
const placed = name => ({ name, group: "where", size: m => m.places.length + 1, label: (m, id) => m.places[id] ? m.places[id].name : UNKNOWN, order: (m, id) => m.places[id] ? m.places[id].raw : "~" });

/*
  اللون الأساسي: في النظام 277 كتابة للألوان (BLACK, BLACK-K, D.BLACK, أسود …). كل كتابة تُنسب إلى أول لون معروف فيها.
*/
export const TONES = [
  ["أسود", /bla?c?k\b|black|اسود|سوداء?|بلاك/], ["أبيض", /white|off whit|wahite|whiet|waiht|ابيض|بيضاء?|وايت/], ["كحلي", /navy|كحلي|نيفي/], ["أزرق", /blue?|plue|jeans|سماوي|ازرق|زرقاء?|^بلو$/], ["بني", /br?[ow]{2}e?n|brow|coffee|cuoio|\btan\b|taupe|^بني|\sبني|قهوي|براون|كوفي/],
  ["هافان", /havan|هافان/], ["جملي", /cama?e?l|honey|جملي|عسلي|كاميل/], ["رمادي", /gr[ae]?y|gery|stone|رمادي|رصاصي|جراي|قراي/], ["بيج", /bei?ge?|bei?ege|baige|bige?\b|big-|linen|sand|بيج/], ["كريمي", /cr[eè]a?me?|ivory|كريمي|سكري/],
  ["زيتي", /oliv|زيتي|زيتوني/], ["خاكي", /kh?ah?ki|kakhi|kaky|kahike|خاكي/], ["أخضر", /gree?n|forest|اخضر|خضراء?|جرين/], ["عنابي", /bordo|burgund|maroon|عنابي|خمري/], ["أحمر", /\brea?d\b|احمر|حمراء?/], ["برتقالي", /orange|برتقالي/],
  ["أصفر", /yellow|اصفر|صفراء?/], ["وردي", /pink|وردي|زهري/], ["تركواز", /turquo|تركواز/], ["بنفسجي", /purple|violet|lila|بنفسجي|موف/], ["ذهبي", /gold|ذهبي/], ["فضي", /silver|فضي/]
];
export function toneOf(text) {
  const plain = plainArabic(text);
  let best = TONES.length, first = 1e9;
  TONES.forEach(([, words], id) => { const at = plain.search(words); if (at >= 0 && at < first) { first = at; best = id } });
  return best;
}

export const FIELDS = {
  place: placed("الفرع"),
  item: listed("الصنف", "what", m => m.codes, { sku: "code" }),
  color: listed("اللون", "what", m => m.colors, { sku: "color", blank: "بلا لون" }),
  tone: { name: "اللون الأساسي", group: "what", size: () => TONES.length + 1, label: (m, id) => id < TONES.length ? TONES[id][0] : "ألوان أخرى", byColor: (m, color) => m.memo("tones", () => m.colors.list.map(toneOf))[color] },
  size: listed("المقاس", "what", m => m.sizes, { sku: "size", blank: "مقاس واحد", order: (m, id) => sizeOrder(m.sizes.list[id]) }),
  vendor: listed("المورد", "what", m => m.vendors, { byCode: (m, code) => m.vendorOf(code) }),
  dept: listed("القسم", "what", m => m.depts, { byCode: (m, code) => m.info[code] ? m.info[code].dept : -1 }),
  cls: listed("الفئة", "what", m => m.classes, { byCode: (m, code) => m.info[code] ? m.info[code].cls : -1 }),
  cover: { name: "حالة الرصيد", group: "what", size: () => COVER.length, label: (m, id) => COVER[id].text, order: (m, id) => id },
  day: timed("التاريخ", DAYS_AHEAD, dayLabel, day => day),
  week: timed("الأسبوع", DAYS_AHEAD / 7 + 2 | 0, week => "أسبوع " + dayLabel(weekStart(week)), weekIndex),
  month: timed("الشهر", 180, monthLabel, monthIndex),
  year: timed("السنة", 15, year => String(2020 + year), yearIndex),
  weekday: timed("يوم الأسبوع", 7, id => WEEKDAYS[id], day => (day + 3) % 7),
  from: placed("من مخزن"),
  to: placed("إلى مخزن"),
  slip: listed("رقم السند", "where", m => m.slips)
};

export const labelOf = (model, field, id) => FIELDS[field].label(model, id);

/** 39 قبل 40 قبل 40.5 قبل S قبل M */
const SIZE_WORDS = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "XXXL", "3XL", "4XL", "5XL"];
export function sizeOrder(text) {
  const value = String(text || "").toUpperCase(), number = parseFloat(value), word = SIZE_WORDS.indexOf(value);
  return word >= 0 ? 1e4 + word : !isNaN(number) ? number : value ? 2e4 + value.charCodeAt(0) : 3e4;
}

/* ───────────── الأرقام ───────────── */

/*
  رقم مباشر: { table, value } يُجمع من عمود. count = عدد القيم المختلفة لبُعد بدل الجمع.
  رقم محسوب: { needs, calc } من أرقام مباشرة.
  period: range = داخل الفترة المختارة، window = آخر أيام الحساب في القواعد، now = الآن بلا فترة.
  sellers: لا معنى له في سطر المستودع لأنه لا يبيع.
  noun: ما يُعدّ، للجمل: صنف واحد، صنفان، 5 أصناف، 12 صنفاً.
*/
const ITEMS = ["صنف واحد", "صنفان", "أصناف", "صنفاً"];
export const MEASURES = {
  sold: { name: "المبيعات بالقطع", short: "المباع", group: "sales", unit: "pcs", table: "sales", value: "qty", period: "range" },
  amt: { name: "المبيعات بالريال", short: "الريال", group: "sales", unit: "sar", table: "money", value: "amt", period: "range", money: true },
  price: { name: "متوسط سعر القطعة", short: "سعر القطعة", group: "sales", unit: "sar2", needs: ["amt", "gross", "ret"], calc: v => ratio(v("amt"), v("gross") - v("ret")), money: true },
  ret: { name: "المرتجع بالقطع", short: "المرتجع", group: "sales", unit: "pcs", table: "money", value: "ret", period: "range", money: true },
  retRate: { name: "نسبة المرتجع", short: "نسبة المرتجع", group: "sales", unit: "pct", needs: ["ret", "gross"], calc: v => ratio(v("ret"), v("gross")), money: true },
  share: { name: "النسبة من كل المبيعات", short: "النسبة", group: "sales", unit: "pct", needs: ["sold"], calc: (v, all) => ratio(v("sold"), all("sold")) },
  itemsSold: { name: "عدد الأصناف المباعة", short: "أصناف بيعت", group: "sales", unit: "count", noun: ITEMS, table: "sales", value: "qty", period: "range", count: "item" },

  on: { name: "الرصيد", short: "الرصيد", group: "stock", unit: "pcs", table: "stock", value: "on", period: "now" },
  onWh: { name: "رصيد المستودع", short: "المستودع", group: "stock", unit: "pcs", table: "stock", value: "on", period: "now", kind: "wh" },
  onBr: { name: "رصيد الفروع", short: "الفروع", group: "stock", unit: "pcs", table: "stock", value: "on", period: "now", kind: "br" },
  days: { name: "الرصيد يكفي (يوماً)", short: "يكفي", group: "stock", unit: "days", say: "الرصيد يكفي", sellers: true, needs: ["on", "soldWindow"], calc: (v, all, rules) => v("on") <= 0 ? 0 : v("soldWindow") <= 0 ? Infinity : v("on") / (v("soldWindow") / rules.win) },
  through: { name: "نسبة البيع من المتاح", short: "نسبة البيع", group: "stock", unit: "pct", needs: ["sold", "on"], calc: v => ratio(v("sold"), v("sold") + above0(v("on"))) },
  way: { name: "في الطريق", short: "في الطريق", group: "stock", unit: "pcs", table: "way", value: "qty", period: "now" },
  itemsOn: { name: "عدد الأصناف المتوفرة", short: "أصناف متوفرة", group: "stock", unit: "count", noun: ITEMS, table: "stock", value: "on", period: "now", count: "item" },
  placesOn: { name: "عدد الفروع التي عندها رصيد", short: "فروع عندها", group: "stock", unit: "count", noun: ["فرع واحد", "فرعان", "فروع", "فرعاً"], table: "stock", value: "on", period: "now", count: "place", kind: "br" },

  short: { name: "المقاسات الناقصة في الفروع", short: "مقاسات ناقصة", group: "needs", unit: "count", noun: ["مقاس واحد", "مقاسان", "مقاسات", "مقاساً"], table: "needs", value: "one", period: "now" },
  need: { name: "المطلوب للفروع", short: "القطع الناقصة", group: "needs", unit: "pcs", table: "needs", value: "need", period: "now" },
  fromWh: { name: "يغطيه المستودع", short: "من المستودع", group: "needs", unit: "pcs", table: "moves", value: "wh", period: "now" },
  fromBr: { name: "يُحوَّل من فروع", short: "من الفروع", group: "needs", unit: "pcs", table: "moves", value: "br", period: "now" },
  buy: { name: "يحتاج شراء", short: "شراء", group: "needs", unit: "pcs", table: "needs", value: "buy", period: "now" },
  lost: { name: "بيع ضائع متوقع في الشهر", short: "بيع ضائع", group: "needs", unit: "pcs", table: "needs", value: "lost", period: "now" },

  got: { name: "استلمه الفرع بالتحويل", short: "استلم", group: "moves", unit: "pcs", table: "ins", value: "qty", period: "range" },
  gave: { name: "حوّله إلى غيره", short: "حوّل", group: "moves", unit: "pcs", table: "outs", value: "qty", period: "range" },

  bought: { name: "المشتريات من الموردين", short: "المشتريات", group: "buys", unit: "pcs", table: "buys", value: "qty", period: "range" },
  po: { name: "أوامر شراء لم تصل", short: "أوامر شراء", group: "buys", unit: "pcs", table: "orders", value: "qty", period: "now" },

  gross: { hidden: true, unit: "pcs", table: "money", value: "gross", period: "range", money: true },
  soldWindow: { hidden: true, unit: "pcs", table: "sales", value: "qty", period: "window" }
};

export const MEASURE_GROUPS = { sales: "المبيعات", stock: "الرصيد", needs: "النواقص", moves: "التحويلات", buys: "المشتريات" };

const above0 = n => n > 0 ? n : 0;
const ratio = (part, whole) => whole > 0 ? part / whole : null;

/* ───────────── قراءة بُعد من جدول ───────────── */

const TABLE_COLUMNS = {
  stock: ["sku", "place"], sales: ["sku", "place", "day"], buys: ["sku", "place", "day"], money: ["pair", "place", "day"],
  ins: ["sku", "place", "from", "day"], outs: ["sku", "place", "to", "day"], way: ["sku", "place", "from", "day", "slip"], orders: ["sku", "place", "day", "slip"],
  needs: ["sku", "place"], moves: ["sku", "place", "from"]
};

/** هل يمكن تقسيم هذا الرقم بهذا البُعد؟ */
export function canSplit(measure, field) {
  const m = MEASURES[measure];
  if (m.needs) return m.needs.every(id => canSplit(id, field));
  const columns = TABLE_COLUMNS[m.table], f = FIELDS[field];
  if (f.time) return m.period !== "window" && columns.indexOf("day") >= 0;   // تاريخ السند يصلح للتقسيم وإن كان الرقم بلا فترة
  if (field === "size") return columns.indexOf("sku") >= 0;
  if (field === "from" || field === "to" || field === "slip") return columns.indexOf(field) >= 0;
  return true;
}

/** دالة تقرأ رقم البُعد من سطر i في الدفعة */
function reader(model, rules, table, field) {
  const f = FIELDS[field], last = f.size(model) - 1, known = id => id < 0 || id === undefined ? last : id;
  if (field === "place" || field === "from" || field === "to" || field === "slip") return chunk => { const c = chunk[field]; return i => known(c[i]) };
  if (f.time) {
    const map = field === "day" ? null : model.memo("time:" + field, () => Int32Array.from({ length: DAYS_AHEAD }, (x, day) => f.of(day)));
    return chunk => { const c = chunk.day; return map ? i => map[c[i]] : i => c[i] };
  }
  const by = TABLE_COLUMNS[table][0], codes = model[by].code;
  if (field === "cover") {
    const bands = coverBands(model, rules), width = model.places.length;
    return chunk => { const c = chunk[by], p = chunk.place; return i => bands[codes[c[i]] * width + p[i]] };
  }
  const map = model.memo("map:" + by + ":" + field, () => Int32Array.from(codes, (code, id) => known(f.sku ? model[by][f.sku][id] : f.byColor ? f.byColor(model, model[by].color[id]) : f.byCode(model, code))));
  return chunk => { const c = chunk[by]; return i => map[c[i]] };
}

/* ───────────── جداول النواقص والتغطية ───────────── */

/** خطة التزويد لنفس النسخة من البيانات والقواعد. الفلاتر لا تغيّرها: ما يأخذه فرع لا يُقترح لغيره */
export const planOf = (model, rules) => model.memo("plan", () => buildPlan(model, rules, { today: model.today, requests: model.requests }));

/**
 * ما يُعدّ نقصاً في كل الصفحات والتقارير: مقاس يبيع منه الفرع قطعة في الشهر على الأقل.
 * تعريف واحد، فلا يختلف رقم بين الملخص والنواقص وصفحة الصنف والتقارير.
 * `slow` يضيف المقاسات الأبطأ، ولا يطلبه إلا مفتاح صفحة النواقص.
 */
export const needsOf = (model, rules, slow) => slow ? planOf(model, rules).needs : model.memo("needs", () => planOf(model, rules).needs.filter(matters));

const SOON_DAYS = 7;

/** أكواد مهمة تحتاج نظرة: نفدت من فرع يبيعها (out)، أو رصيدها هناك يكفي أقل من أسبوع (soon). بنفس ما تعرضه صفحة النواقص */
export function importantShort(model, rules) {
  return model.memo("importantShort", () => {
    const out = new Set(), soon = new Set();
    for (const need of needsOf(model, rules)) {
      const code = model.sku.code[need.sku];
      if (!model.important.has(String(model.codes.list[code]).toUpperCase())) continue;
      if (!need.have) out.add(code); else if (need.have / need.rate < SOON_DAYS) soon.add(code);
    }
    out.forEach(code => soon.delete(code));
    const texts = codes => Array.from(codes, code => model.codes.list[code]);
    return { out: texts(out), soon: texts(soon) };
  });
}

function planTables(model, rules, slow) {
  return model.memo(slow ? "planTablesSlow" : "planTables", () => {
    const list = needsOf(model, rules, slow), n = list.length, moves = [];
    const needs = { n, sku: new Int32Array(n), place: new Int32Array(n), one: new Float64Array(n).fill(1), need: new Float64Array(n), buy: new Float64Array(n), lost: new Float64Array(n) };
    list.forEach((x, i) => {
      needs.sku[i] = x.sku; needs.place[i] = x.to; needs.need[i] = x.need; needs.buy[i] = x.buy; needs.lost[i] = x.have ? 0 : x.rate * MONTH;
      x.sources.forEach(s => moves.push([x.sku, x.to, s.from, s.qty]));
    });
    const wh = model.warehouseId, column = (Type, get) => Type.from(moves, get);
    return {
      needs: [needs],
      moves: [{ n: moves.length, sku: column(Int32Array, r => r[0]), place: column(Int32Array, r => r[1]), from: column(Int32Array, r => r[2]), wh: column(Float64Array, r => r[2] === wh ? r[3] : 0), br: column(Float64Array, r => r[2] === wh ? 0 : r[3]) }]
    };
  });
}

/** النواقص التي تطابق الفلاتر (أرقام). فلتر لا يعرفه جدول النواقص يُتجاهل */
export function needsWhere(model, rules, filters, slow) {
  const table = planTables(model, rules, slow).needs[0];
  const pass = Object.keys(filters).filter(f => canSplit("need", f)).map(f => ({ at: reader(model, rules, "needs", f)(table), allowed: allowList(FIELDS[f].size(model), filters[f]) }));
  return needsOf(model, rules, slow).filter((need, i) => pass.every(p => p.allowed[p.at(i)]));
}

/** حالة رصيد كل كود في كل مخزن. المستودع لا يبيع بنفسه، فرصيده يُقاس على بيع الشركة كلها */
export function coverBands(model, rules) {
  return model.memo("bands", () => {
    const width = model.places.length, size = model.codes.size * width, on = new Float64Array(size), sold = new Float64Array(size), lately = new Uint8Array(size), arrived = new Uint8Array(size);
    const code = model.sku.code, last = lastFullDay(model), wh = model.warehouseId;
    for (const c of model.tables.stock) for (let i = 0; i < c.n; i++) on[code[c.sku[i]] * width + c.place[i]] += c.on[i];
    for (const c of model.tables.sales) {
      for (let i = 0; i < c.n; i++) {
        const age = last - c.day[i], row = code[c.sku[i]] * width;
        if (age < 0) continue;
        for (const k of [row + c.place[i], row + wh]) {
          if (age < rules.win) sold[k] += c.qty[i];
          if (age < DEAD_DAYS && c.qty[i] > 0) lately[k] = 1;
          if (wh < 0 || c.place[i] === wh) break;
        }
      }
    }
    for (const c of model.tables.buys) for (let i = 0; i < c.n; i++) if (last - c.day[i] < NEW_DAYS && c.qty[i] > 0) arrived[code[c.sku[i]] * width + c.place[i]] = 1;
    for (const c of model.tables.ins) for (let i = 0; i < c.n; i++) if (last - c.day[i] < NEW_DAYS) arrived[code[c.sku[i]] * width + c.place[i]] = 1;
    return Uint8Array.from({ length: size }, (x, k) => coverBand(on[k], sold[k], rules.win, lately[k], arrived[k]));
  });
}

export const lastFullDay = model => Math.min(model.lastDay, model.today - 1);

/* ───────────── الفترات ───────────── */

function yearBefore(day) {
  const d = toDate(day);
  return toDay(new Date(Date.UTC(d.getUTCFullYear() - 1, d.getUTCMonth(), Math.min(d.getUTCDate(), d.getUTCMonth() === 1 ? 28 : 31))).toISOString());
}

/** فترة المقارنة وخريطة تنقل كل يوم منها إلى نظيره في الفترة الحالية. mode = "year" أو "prev" أو { from, to } بأيام مكتوبة */
export function comparePeriod(from, to, mode) {
  if (mode.from) { const start = toDay(mode.from); return { from: start, to: toDay(mode.to), toNow: day => day - start + from } }
  if (mode === "year") {
    const start = yearBefore(from), end = yearBefore(to), toNow = new Map();
    for (let day = from; day <= to; day++) toNow.set(yearBefore(day), day);
    return { from: start, to: end, toNow: day => toNow.has(day) ? toNow.get(day) : day + 366 };
  }
  const length = to - from + 1;
  return { from: from - length, to: from - 1, toNow: day => day + length };
}

/* ───────────── التنفيذ ───────────── */

class Cell {
  constructor(count, compared) { this.now = new Float64Array(count); this.was = compared ? new Float64Array(count) : null; this.cells = null }
}

/** الأرقام المباشرة التي تحتاجها قائمة أرقام */
export function basesOf(values) {
  const list = [];
  const add = id => { const m = MEASURES[id]; if (m.needs) m.needs.forEach(add); else if (list.indexOf(id) < 0) list.push(id) };
  values.forEach(add);
  return list;
}

/** هل وصلت كل شهور هذه الأيام لهذا الجدول؟ مقارنة بشهر ناقص تعطي نسبة غير صحيحة */
const isComplete = (model, table, from, to) => monthsBetween(from, to).every(ym => (model.loaded[table] || {})[ym]);

/** هل عند الذاكرة بيانات هذه النقطة من الزمن؟ شهر لم يصل فراغ في الرسم، لا صفر */
export function hasData(model, measure, field, id) {
  const table = MEASURES[basesOf([measure])[0]].table, first = { day: () => id, week: () => id * 7 - 3, month: () => toDay(new Date(Date.UTC(2020, id, 1)).toISOString()) }[field];
  return !first || !model.loaded[table] || !!model.loaded[table][monthOf(first())];
}

/**
 * choose (اختياري): دالة تأخذ السطور وتعيد ما يبقى منها (شرط على الأرقام بعد جمعها).
 * الإجمالي والأعمدة تُحسب عندها لما بقي وحده، حتى لا يجمع سطر الإجمالي ما لا يعرضه الجدول.
 * النسبة من الكل تبقى منسوبة إلى الكل قبل الاختيار.
 */
export function runQuery(model, rules, query, choose) {
  const q = Object.assign({ rows: [], cols: "", filters: {}, compare: "" }, query);
  const bases = basesOf(q.values), fields = q.cols ? q.rows.concat([q.cols]) : q.rows;
  const before = q.compare ? comparePeriod(q.from, q.to, q.compare) : null;
  const compared = new Set(before ? bases.filter(id => MEASURES[id].period === "range" && isComplete(model, MEASURES[id].table, q.from, q.to) && isComplete(model, MEASURES[id].table, before.from, before.to)) : []);
  const past = compared.size ? before : null, hasWas = q.values.map(id => basesOf([id]).every(base => compared.has(base)));
  const missing = {};
  bases.forEach(id => { const blocked = fields.concat(Object.keys(q.filters)).filter(f => !canSplit(id, f)); if (blocked.length) missing[id] = blocked[0] });

  /** يجمع الأرقام المباشرة في خاناتها. keep = مفاتيح السطور التي تُحسب وحدها */
  const gather = keep => {
    const sheet = { rows: new Map(), cols: new Map(), total: new Cell(bases.length, past) };
    bases.forEach((id, slot) => {
      if (missing[id] !== undefined) return;
      collect(model, rules, MEASURES[id], slot, q, fields, sheet, bases.length, past, false, keep);
      if (compared.has(id)) collect(model, rules, MEASURES[id], slot, q, fields, sheet, bases.length, past, true, keep);
    });
    return sheet;
  };
  const whole = gather(null);

  const read = cell => ({ v: evaluate(cell.now, whole.total.now), was: cell.was ? evaluate(cell.was, whole.total.was).map((value, i) => hasWas[i] ? value : null) : null });
  const placeAt = q.rows.indexOf("place"), idle = q.values.map(id => MEASURES[id].sellers === true);
  function evaluate(numbers, all) {
    const from = source => id => source[bases.indexOf(id)];
    return q.values.map(id => {
      const m = MEASURES[id];
      if (basesOf([id]).some(base => missing[base] !== undefined)) return null;
      return m.needs ? m.calc(from(numbers), from(all), rules) : numbers[bases.indexOf(id)];
    });
  }

  const sizes = q.rows.map(f => FIELDS[f].size(model));
  const rowsOf = sheet => {
    const rows = [];
    sheet.rows.forEach((cell, key) => {
      if (!hasValue(cell)) return;
      const row = Object.assign({ key, ids: splitKey(key, sizes) }, read(cell));
      if (placeAt >= 0 && row.ids[placeAt] === model.warehouseId) row.v = row.v.map((value, i) => idle[i] ? null : value);
      if (q.cols) { row.cells = new Map(); cell.cells.forEach((c, col) => { if (hasValue(c)) row.cells.set(col, read(c)) }) }
      rows.push(row);
    });
    return rows;
  };
  let sheet = whole, rows = rowsOf(whole);
  if (choose) {
    const kept = choose(rows);
    if (kept.length < rows.length) { sheet = gather(new Set(kept.map(row => row.key))); rows = rowsOf(sheet) }
  }
  const cols = [];
  sheet.cols.forEach((cell, id) => { if (hasValue(cell)) cols.push(Object.assign({ id }, read(cell))) });
  if (q.cols) cols.sort(byField(model, q.cols, c => c.id, (a, b) => (b.v[0] || 0) - (a.v[0] || 0)));

  return { query: q, rows, cols, total: read(sheet.total), missing, past };
}

function hasValue(cell) {
  for (let i = 0; i < cell.now.length; i++) if (Math.abs(cell.now[i]) > 1e-9 || (cell.was && Math.abs(cell.was[i]) > 1e-9)) return true;
  return false;
}

function splitKey(key, sizes) {
  const ids = new Array(sizes.length);
  for (let i = sizes.length - 1; i >= 0; i--) { ids[i] = key % sizes[i]; key = Math.floor(key / sizes[i]) }
  return ids;
}

/** يجمع رقماً واحداً في كل خاناته: الصف، والعمود، وتقاطعهما، والإجمالي */
function collect(model, rules, m, slot, q, fields, sheet, width, past, before, keep) {
  const chunks = m.table === "needs" || m.table === "moves" ? planTables(model, rules)[m.table] : model.tables[m.table];
  const readers = fields.map(f => reader(model, rules, m.table, f)), sizes = fields.map(f => FIELDS[f].size(model)), rowCount = q.rows.length;
  const filters = Object.keys(q.filters).map(f => ({ read: reader(model, rules, m.table, f), allowed: allowList(FIELDS[f].size(model), q.filters[f]) }));
  const last = lastFullDay(model), timed = m.period !== "now";
  const from = m.period === "window" ? last - rules.win + 1 : before ? past.from : q.from, to = m.period === "window" ? last : before ? past.to : q.to;
  const counted = m.count ? { read: reader(model, rules, m.table, m.count), size: FIELDS[m.count].size(model), seen: new Set() } : null;
  const side = before ? "was" : "now", index = new Map();
  const indexOf = key => { let i = index.get(key); if (i === undefined) { i = index.size; index.set(key, i) } return i };

  for (const chunk of chunks) {
    if (!chunk.n || (timed && (chunk.last < from || chunk.first > to))) continue;
    const source = before && fields.some(f => FIELDS[f].time) ? shifted(chunk, past, q.to, fields.indexOf("day") >= 0) : chunk;
    const get = readers.map(r => r(source)), pass = filters.map(f => ({ at: f.read(chunk), allowed: f.allowed })), value = chunk[m.value], day = chunk.day, place = chunk.place;
    const what = counted ? counted.read(chunk) : null;
    scan: for (let i = 0; i < chunk.n; i++) {
      const amount = value[i];
      if (!amount || (timed && (day[i] < from || day[i] > to))) continue;
      if (m.kind && (place[i] < 0 || model.places[place[i]].kind !== m.kind)) continue;
      for (let f = 0; f < pass.length; f++) if (!pass[f].allowed[pass[f].at(i)]) continue scan;

      const stray = source !== chunk && !source.day[i];                     // يوم في فترة المقارنة لا نظير له: في الإجمالي وحده
      let key = 0, col = 0;
      if (!stray) for (let f = 0; f < rowCount; f++) key = key * sizes[f] + get[f](i);
      if (keep && (stray || !keep.has(key))) continue;                      // سطر لم يُختر، أو يوم بلا سطر: خارج الإجمالي أيضاً

      const once = counted && amount > 0 && ((scope, target) => { const mark = indexOf(scope) * counted.size + what(i); if (!counted.seen.has(mark)) { counted.seen.add(mark); target[side][slot]++ } });
      if (!counted) sheet.total[side][slot] += amount; else if (once) once("all", sheet.total);
      if (stray) continue;

      let row = sheet.rows.get(key);
      if (!row) { row = new Cell(width, past); sheet.rows.set(key, row) }
      let cell = null, colCell = null;
      if (q.cols) {
        col = get[rowCount](i);
        if (!row.cells) row.cells = new Map();
        cell = row.cells.get(col); if (!cell) { cell = new Cell(width, past); row.cells.set(col, cell) }
        colCell = sheet.cols.get(col); if (!colCell) { colCell = new Cell(width, past); sheet.cols.set(col, colCell) }
      }
      if (!counted) {
        row[side][slot] += amount;
        if (cell) { cell[side][slot] += amount; colCell[side][slot] += amount }
      } else if (once) {
        once("r" + key, row);
        if (cell) { once("c" + col, colCell); once("x" + key + "|" + col, cell) }
      }
    }
  }
}

/**
 * نفس الدفعة وأيامها منقولة إلى الفترة الحالية، ليقع كل يوم من العام الماضي في خانة نظيره.
 * فترة المقارنة أطول أحياناً (أكتوبر أمام نوفمبر): الزائد يُحسب مع آخر يوم، وفي تقسيم الأيام لا خانة له (0).
 */
function shifted(chunk, past, end, byDay) {
  const move = day => { const now = past.toNow(day); return now <= end ? now : byDay ? 0 : end };
  return Object.assign({}, chunk, { day: chunk.day.map(day => day < past.from || day > past.to ? 0 : move(day)) });
}

function allowList(size, ids) {
  const allowed = new Uint8Array(size);
  for (const id of ids) allowed[id < 0 ? size - 1 : id] = 1;
  return allowed;
}

/* ───────────── الترتيب ───────────── */

/** مقارنة بحسب بُعد: الزمن والمقاس بترتيبهما الطبيعي، وغيرهما بما يعطيه otherwise */
function byField(model, field, idOf, otherwise) {
  const f = FIELDS[field];
  if (f.time) return (a, b) => idOf(a) - idOf(b);
  if (f.order && field !== "place") return (a, b) => { const x = f.order(model, idOf(a)), y = f.order(model, idOf(b)); return x < y ? -1 : x > y ? 1 : 0 };
  return otherwise;
}

/** sort = { by: رقم العمود أو "name" (البُعد الأول) أو "last" (البُعد الأخير), down: من الأكبر }. بلا اختيار: الزمن بترتيبه، وغيره بأول رقم من الأكبر */
export function sortRows(model, result, sort) {
  const first = result.query.rows[0], chosen = sort || (first && FIELDS[first].time ? { by: "name", down: false } : { by: 0, down: true });
  const name = first ? byField(model, first, r => r.ids[0], (a, b) => labelOf(model, first, a.ids[0]).localeCompare(labelOf(model, first, b.ids[0]), "ar", { numeric: true })) : () => 0;
  const number = (a, b) => {
    const x = a.v[chosen.by], y = b.v[chosen.by];
    if (x === null || y === null) return x === y ? 0 : x === null ? (chosen.down ? -1 : 1) : (chosen.down ? 1 : -1);   // الفارغ آخراً دائماً
    return x === y ? 0 : x < y ? -1 : 1;
  };
  const last = result.query.rows.length - 1, lastField = result.query.rows[last];
  const compare = chosen.by === "name" ? name : chosen.by === "last" ? byField(model, lastField, r => r.ids[last], () => 0) : number;
  result.rows.sort((a, b) => (chosen.down ? compare(b, a) : compare(a, b)) || name(a, b));
  return result;
}

/* ───────────── الأشهر المطلوبة لتقرير ───────────── */

/** ما يجب تحميله قبل تشغيل التقرير: { sales, money, moves, orders } أيام من/إلى */
export function periodsNeeded(query, rules, today) {
  const need = {}, last = today - 1;
  const ask = (kind, from, to) => { const n = need[kind]; need[kind] = n ? { from: Math.min(n.from, from), to: Math.max(n.to, to) } : { from, to } };
  const kinds = { sales: "sales", buys: "sales", money: "money", ins: "moves", outs: "moves", orders: "orders" };
  for (const id of basesOf(query.values)) {
    const m = MEASURES[id], kind = kinds[m.table];
    if (!kind) continue;
    if (m.period === "window") { ask(kind, last - rules.win + 1, last); continue }
    ask(kind, query.from, query.to);
    if (query.compare) { const past = comparePeriod(query.from, query.to, query.compare); ask(kind + "Past", past.from, past.to) }
  }
  return need;
}

export { toIso };
