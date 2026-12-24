/*
  inv-report.js — تعريف التقرير: ما يُحفظ منه، وكيف يصير سؤالاً للمحرك، والجملة التي تلخّصه. نقي.

  التقرير (spec) كائن صغير يُحفظ ويُشارك كما هو:
    { title, rows: ["place"], cols: "", values: ["sold"], sort: { by: 0, down: true }, limit: 20, chart: "bars",
      then: "item", only: { cover: ["low"] }, having: [{ value: "onWh", min: 1 }], branches: true, absent: "003-EL MALQA", period: {…} }

  then = حقل يُفتح تحت كل سطر في الجدول، والجواب القصير بلا حاجة إليه. only = فلتر ثابت في التقرير، having = شرط على الأرقام بعد جمعها، branches = الفروع وحدها بلا المستودع،
  absent = أصناف لا رصيد لها في هذا الفرع، ended = يبقى ما كان يُباع في فترة المقارنة وتوقف، focus = سطر السؤال نفسه، average = الجواب متوسط الشهر أو الأسبوع أو اليوم.

  والرقم قد يُكتب بطريقة عرض: "sold|rate" (inv-pivot.js). الجملة والجواب القصير يُحسبان من الرقم الأصلي: plainSpec.

  الفترة والفلاتر العامة لا تُكتب فيه: تأتي من شريط الفلاتر، فما يراه المستخدم في الشريط هو ما يُحسب.
*/

import { monthOf, toDate, toDay, toIso } from "./inv-model.js";
import { COVER, OLD_SLIP } from "./inv-rules.js";
import { dayLabel, dayLong, FIELDS, gainOf, labelOf, lastFullDay, MEASURES, monthLabel, runQuery, sortRows, TONES } from "./inv-query.js";
import { plainArabic } from "./sheets.js";

/* ───────────── الفترات ───────────── */

/*
  { days: 30 }                    آخر 30 يوماً حتى آخر يوم فيه بيانات
  { unit: "month", back: 1 }      وحدة كاملة: day · week · month · year، وكم وحدة للخلف
  { full: 12 }                    آخر 12 شهراً كاملاً
  { from: "2026-11-01", to: … }   من يوم إلى يوم
*/
export const PERIODS = [
  { text: "أمس", period: { unit: "day", back: 1 } },
  { text: "آخر 7 أيام", period: { days: 7 } },
  { text: "آخر 30 يوماً", period: { days: 30 } },
  { text: "آخر 90 يوماً", period: { days: 90 } },
  { text: "هذا الشهر", period: { unit: "month", back: 0 } },
  { text: "الشهر الماضي", period: { unit: "month", back: 1 } },
  { text: "هذه السنة", period: { unit: "year", back: 0 } },
  { text: "السنة الماضية", period: { unit: "year", back: 1 } }
];
export const DEFAULT_PERIOD = { days: 30 };

export const COMPARES = [
  { id: "year", text: "نفس الأيام من العام الماضي", name: "العام الماضي" },
  { id: "prev", text: "الفترة السابقة مباشرة", name: "الفترة السابقة" },
  { id: "", text: "بلا مقارنة", name: "" }
];
const isWritten = mode => !!(mode && mode.from && !mode.id);

/** ما نقارن به: «العام الماضي»، أو «سبتمبر 2026» لفترة مكتوبة */
export function compareName(mode) {
  if (!isWritten(mode)) return COMPARES.find(c => c.id === (mode && mode.id || mode)).name;
  const a = toDay(mode.from), b = toDay(mode.to), d = toDate(a), whole = d.getUTCDate() === 1 && toDate(b).getUTCMonth() === d.getUTCMonth();
  return whole ? monthLabel((d.getUTCFullYear() - 2020) * 12 + d.getUTCMonth()) : periodText(mode, { from: a, to: b });
}

/** «عن العام الماضي»، أو «مقابل سبتمبر 2026» لفترة مكتوبة */
export function compareShort(mode) {
  const name = compareName(mode);
  return name && (isWritten(mode) ? "مقابل " : "عن ") + name;
}

const utcDay = (year, month, day) => toDay(new Date(Date.UTC(year, month, day)).toISOString());

/** أول وآخر يوم (أرقام أيام). لا يتجاوز آخر يوم اكتملت مبيعاته */
export function periodRange(period, today, last) {
  const p = period || DEFAULT_PERIOD;
  if (p.days) return { from: last - p.days + 1, to: last };
  if (p.from) { const from = toDay(p.from), to = toDay(p.to || p.from); return { from: Math.min(from, to), to: Math.max(from, to) } }
  const d = toDate(today), y = d.getUTCFullYear(), m = d.getUTCMonth(), back = p.back || 0;
  if (p.full) return { from: utcDay(y, m - p.full, 1), to: utcDay(y, m, 0) };
  let from, to;                                     // وحدة بدأت اليوم ولم يكتمل فيها يوم: اليوم نفسه
  if (p.unit === "day") from = to = today - back;
  else if (p.unit === "week") { from = today - d.getUTCDay() - back * 7; to = from + 6 }
  else if (p.unit === "year") { from = utcDay(y - back, 0, 1); to = utcDay(y - back, 11, 31) }
  else { from = utcDay(y, m - back, 1); to = utcDay(y, m - back + 1, 0) }
  return { from, to: Math.min(to, from <= last ? last : Math.max(from, today)) };
}

/** «الفترة السابقة» لشهر هي الشهر الذي قبله، ولأسبوع الأسبوع الذي قبله. فترة لم تكتمل تُقارن بنفس أيامها من السابقة */
function compareRange(mode, period, range, today) {
  if (mode !== "prev" || !period.unit || period.unit === "day") return mode;
  const past = periodRange(Object.assign({}, period, { back: (period.back || 0) + 1 }), today, Infinity), whole = periodRange(period, today, Infinity).to === range.to;
  return { id: "prev", from: toIso(past.from), to: toIso(whole ? past.to : Math.min(past.to, past.from + range.to - range.from)) };
}

const samePeriod = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function periodText(period, range) {
  const known = PERIODS.find(x => samePeriod(x.period, period));
  if (known) return known.text;
  if (period.days) return "آخر " + countWord(period.days, "يوم", "يومين", "أيام", "يوماً");
  if (period.full) return "آخر " + countWord(period.full, "شهر كامل", "شهرين كاملين", "أشهر كاملة", "شهراً كاملاً");
  if (period.unit === "week") return period.back === 1 ? "الأسبوع الماضي" : period.back ? "أسبوع " + dayLabel(range.from) : "هذا الأسبوع";
  if (period.unit === "day") return period.back === 0 ? "اليوم" : dayLong(range.from);
  if (period.unit === "month") return monthLabel((toDate(range.from).getUTCFullYear() - 2020) * 12 + toDate(range.from).getUTCMonth());
  if (period.unit === "year") return "سنة " + toDate(range.from).getUTCFullYear();
  if (range.from === range.to) return dayLong(range.from);
  const sameYear = toDate(range.from).getUTCFullYear() === toDate(range.to).getUTCFullYear();
  return (sameYear ? dayLabel(range.from) : dayLong(range.from)) + " – " + dayLong(range.to);
}

/** قائمة شهور «2026-02» ← «من فبراير إلى يونيو 2026، وأغسطس 2026» */
export function monthsText(months) {
  const index = ym => (+ym.slice(0, 4) - 2020) * 12 + +ym.slice(5) - 1, ranges = [];
  months.map(index).forEach(m => { const last = ranges[ranges.length - 1]; if (last && last[1] === m - 1) last[1] = m; else ranges.push([m, m]) });
  const short = (from, to) => Math.floor(from / 12) === Math.floor(to / 12) ? monthLabel(from).replace(/ \d+$/, "") : monthLabel(from);
  return ranges.map(([from, to]) => from === to ? monthLabel(from) : "من " + short(from, to) + " إلى " + monthLabel(to)).join("، و");
}

/* ───────────── كتابة الأرقام ───────────── */

/** المفرد والمثنى والجمع: 1 يوم، 2 يومين، 5 أيام، 30 يوماً */
export function countWord(n, one, two, few, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  const tail = n % 100;
  return comma(n) + " " + (tail >= 3 && tail <= 10 ? few : tail >= 11 ? many : one.replace(/ واحد\S*$/, ""));   // 100 يوم، 101 يوم
}

/** علامة السالب تسبقها إشارة اتجاه، وإلا ظهرت بعد الرقم وسط كلام عربي */
const MINUS = "\u200e−", PLUS = "\u200e+";
export const comma = n => { const r = Math.round(n); return (r < 0 ? MINUS : "") + String(Math.abs(r)).replace(/\B(?=(\d{3})+$)/g, ",") };
const decimals = (n, places) => String(Number(n.toFixed(places)));

/** قيمة في جدول: الرقم كاملاً */
export function cellText(value, unit) {
  if (value === null || value === undefined || value !== value) return "—";
  if (value === Infinity) return "لا يُباع";
  if (unit === "pct") return decimals(value * 100, Math.abs(value) < 0.1 ? 1 : 0) + "%";
  if (unit === "sar2") return comma(value);
  if (unit === "dec") return decimals(value, 1);
  if (unit === "days") return value > 999 ? PLUS + "999" : comma(value);
  return comma(value);
}

/** قيمة كبيرة في عنوان: { number, word } مثل 5.24 مليون */
export function bigText(value, unit) {
  if (value === null || value === undefined || !isFinite(value)) return { number: cellText(value, unit), word: "" };
  const abs = Math.abs(value);
  if (unit === "pct" || unit === "days" || unit === "dec" || abs < 1e5) return { number: cellText(value, unit), word: "" };
  return abs >= 1e6 ? { number: decimals(value / 1e6, 2), word: "مليون" } : { number: decimals(value / 1e3, 0), word: "ألف" };
}

export const UNIT_WORDS = { pcs: "قطعة", sar: "ريال", sar2: "ريال", days: "يوم", pct: "", count: "", dec: "" };

/** نسبة التغيّر عن المقارنة، أو null لو لا أساس */
export const change = (now, was) => was > 0 && now !== null && isFinite(now) ? now / was - 1 : null;
export const changeText = rate => (rate > 0 ? PLUS : rate < 0 ? MINUS : "") + decimals(Math.abs(rate) * 100, Math.abs(rate) < 0.1 ? 1 : 0) + "%";

/* ───────────── من التقرير إلى المحرك ───────────── */

/** نصوص الفلاتر ← أرقامها في هذه النسخة من البيانات. قيمة لم تعد موجودة تبقى -9 فلا تطابق شيئاً */
export function filterIds(model, filters) {
  const ids = {};
  for (const field in filters || {}) {
    if (!filters[field] || !filters[field].length || field === "name") continue;
    ids[field] = filters[field].map(text => idOf(model, field, text));
  }
  if (filters && filters.name && filters.name.length) {
    const named = codesNamed(model, filters.name);
    ids.item = ids.item ? ids.item.filter(id => named.indexOf(id) >= 0) : named;
    if (!ids.item.length) ids.item = [-9];
  }
  return ids;
}

/* ── أصناف باسم مكتوب: «فروة»، «حذاء رسمي»، أو أول الكود «130» ── */

const SAME = ["فروه فروات فراوي فرو", "حذاء احذيه جزم جزمه شوز", "شراب شربات شرابات جوارب", "فانله فانيله فنيله فانيلا فانلات", "عطر عطور", "صندل صنادل", "سبحه سبح", "ساعه ساعات", "محفظه محافظ", "شال شيلان شالات", "غتره غتر", "شماغ اشمغه شمغ", "طاقيه طواقي", "بيجامه بيجاما بيجامات", "جاكت جواكت جاكيت جاكيتات", "صدريه صدريات", "سروال سراويل", "شنطه شنط", "نعال نعل نعول", "كبك كبكات", "قلم اقلام", "اكسسوار اكسسوارات اكسسورات"];
const ROOTS = new Map();
SAME.forEach(line => line.split(" ").forEach((word, i, all) => ROOTS.set(word, all[0])));

/** كلمة ← جذر المقارنة: بلا «ال» ولا علامة الجمع أو التأنيث */
export function wordRoot(word) {
  const plain = plainArabic(word), bare = plain.length > 4 ? plain.replace(/^ال/, "") : plain;
  if (ROOTS.has(bare)) return ROOTS.get(bare);
  return /^[ء-ي]{4,}$/.test(bare) ? bare.replace(/(?:ات|يه|ين|ه|ي)$/, "") : bare;
}

/** جذر ← الأصناف التي في اسمها أو قسمها أو فئتها */
export const nameIndex = model => model.memo("names", () => {
  const index = new Map();
  model.codes.list.forEach((code, id) => {
    const info = model.info[id];
    if (!info) return;
    const text = [info.name, model.depts.list[info.dept], model.classes.list[info.cls]].filter(Boolean).join(" ");
    new Set(text.split(/[^0-9A-Za-z\u0600-\u06ff.]+/).filter(w => w.length > 1).map(wordRoot)).forEach(root => { const list = index.get(root); if (list) list.push(id); else index.set(root, [id]) });
  });
  return index;
});

/** أي عبارة تكفي، وداخل العبارة كل الكلمات لازمة. عبارة من أرقام = أول الكود */
export function codesNamed(model, phrases) {
  const index = nameIndex(model), found = new Set();
  for (const phrase of phrases) {
    if (/^\d+$/.test(phrase)) { model.codes.list.forEach((code, id) => { if (code.indexOf(phrase) === 0) found.add(id) }); continue }
    const lists = phrase.split(" ").map(word => index.get(wordRoot(word)) || []);
    lists[0].filter(id => lists.every(list => list.indexOf(id) >= 0)).forEach(id => found.add(id));
  }
  return Array.from(found);
}

const DICTS = { item: "codes", color: "colors", size: "sizes", vendor: "vendors", dept: "depts", cls: "classes", slip: "slips", reason: "reasons" };
export function idOf(model, field, text) {
  if (field === "cover") return COVER.findIndex(c => c.id === text);
  if (field === "tone") return TONES.findIndex(t => t[0] === text);
  if (field === "place" || field === "from" || field === "to") { const id = model.placeIds.get(text); return id === undefined ? -9 : id }
  if (DICTS[field]) { const id = model[DICTS[field]].find(text); return id < 0 ? -9 : id }
  return Number(text);
}

/** ما يُكتب في الفلتر المحفوظ مقابل رقم */
export function textOf(model, field, id) {
  if (field === "cover") return COVER[id].id;
  if (field === "tone") return FIELDS.tone.label(model, id);
  if (field === "place" || field === "from" || field === "to") return model.places[id] ? model.places[id].raw : "";
  if (DICTS[field]) return model[DICTS[field]].list[id] || "";
  return String(id);
}

/** view = { period, compare, filters } من شريط الفلاتر */
export function toQuery(model, spec, view) {
  const period = spec.period || view.period || DEFAULT_PERIOD, range = periodRange(period, model.today, lastFullDay(model)), filters = filterIds(model, Object.assign({}, view.filters, spec.only));
  if (spec.branches && !filters.place) filters.place = model.branchIds;
  return { rows: spec.rows, cols: spec.cols || "", values: spec.values, filters, from: range.from, to: range.to, compare: range.from > lastFullDay(model) ? "" : compareRange(spec.compare === undefined ? view.compare : spec.compare, period, range, model.today) };   // لا مقارنة قبل اكتمال يوم
}

export function runReport(model, rules, wanted, view) {
  const spec = plainSpec(wanted), query = toQuery(model, spec, view);
  /* شروط التقرير على السطور بعد جمعها. الإجمالي يُحسب لما بقي منها وحده */
  const choose = rows => {
    let list = rows;
    if (spec.having) list = list.filter(row => spec.having.every(h => { const v = row.v[spec.values.indexOf(h.value)]; return v !== null && (h.min === undefined || v >= h.min) && (h.max === undefined || v <= h.max) }));
    if (spec.absent) {
      const there = runQuery(model, rules, Object.assign({}, query, { rows: ["item"], cols: "", values: ["on"], compare: "", filters: { place: [idOf(model, "place", spec.absent)] } })), has = new Set(there.rows.filter(r => r.v[0] > 0).map(r => r.ids[0]));
      list = list.filter(row => !has.has(row.ids[spec.rows.indexOf("item")]));
    }
    return list;
  };
  const result = runQuery(model, rules, query, spec.having || spec.absent ? choose : null);
  result.rows = result.rows.filter(row => row.v.some(Boolean) || (spec.ended && row.was && row.was.some(Boolean)));      // سطر كله أصفار لا يُعرض، إلا لو السؤال عما توقف بيعه
  sortRows(model, result, spec.sort);
  result.found = result.rows.length;
  if (spec.limit) result.rows = result.rows.slice(0, spec.limit);
  return result;
}

/** "sold|rate" ← "sold" */
export const baseOf = token => String(token).split("|")[0];

/** نفس التقرير بأرقامه الأصلية وعمود واحد، لجواب قصير بلا جدول */
export function plainSpec(spec) {
  const values = spec.values.map(baseOf).filter((id, i, all) => all.indexOf(id) === i), { sort } = spec;
  return Object.assign({}, spec, { values, cols: [].concat(spec.cols || "")[0], sort: sort && typeof sort.by === "number" ? Object.assign({}, sort, { by: values.indexOf(baseOf(spec.values[sort.by])) }) : sort });
}

/* ───────────── جملة التلخيص ───────────── */

function rowParts(model, spec, row) {
  return spec.rows.map((field, i) => {
    const label = labelOf(model, field, row.ids[i]);
    return { field, lead: field === "size" && !/^مقاس/.test(label) ? "مقاس " : "", text: field === "item" ? [label, model.nameOf(row.ids[i])].filter(Boolean).join(" ") : label };
  });
}

/** اسم السطر: «41007 فروة دبل فيس · الأونلاين» */
export function rowLabel(model, spec, row) {
  return rowParts(model, spec, row).map(part => part.lead + part.text).join(" · ");
}

/**
 * اسم من البيانات (فرع، صنف، مورد…) داخل جملة: يُحاط بعلامتي العزل U+2068 و U+2069.
 * العلامتان لا تظهران، وتمنعان انقلاب ترتيب الاسم وسط الجملة، وبهما تعرف الواجهة أنه لا يُترجم (rich في inv-ui.js).
 */
export const asName = text => "\u2068" + text + "\u2069";
const fromData = field => !FIELDS[field].time && !FIELDS[field].said && field !== "cover";
const rowName = (model, spec, row) => rowParts(model, spec, row).map(part => part.lead + (fromData(part.field) ? asName(part.text) : part.text)).join(" · ");

/** قيمة بكلمتها: «9,428 قطعة»، «12 مقاساً» */
const say = (value, measure) => measure.noun ? countWord(Math.round(value), ...measure.noun) : withUnit(value, measure.unit);

export function withUnit(value, unit) {
  if (unit === "days") return countWord(Math.round(value), "يوماً واحداً", "يومين", "أيام", "يوماً");
  const big = bigText(value, unit), whole = Math.round(value);
  if (!big.word && unit === "pcs" && whole > 0) return countWord(whole, "قطعة واحدة", "قطعتان", "قطع", "قطعة");
  if (!big.word && (unit === "sar" || unit === "sar2") && whole > 0) return countWord(whole, "ريال واحد", "ريالان", "ريالات", "ريالاً");
  return [big.number, big.word, UNIT_WORDS[unit]].filter(Boolean).join(" ");
}

/** «+230 قطعة» */
const gainText = (row, m) => { const gain = gainOf(row); return (gain < 0 ? MINUS : PLUS) + say(Math.abs(gain), m) };

const hasPast = (result, by) => !!result.total.was && !!result.total.was[by];

/** «المبيعات بالقطع 34,996 قطعة (+26% عن العام الماضي). الأعلى: الأونلاين (9,428 قطعة، 27%).» */
export function headline(model, spec, result) {
  if (!result.rows.length) return "لا توجد بيانات بهذه الاختيارات.";
  const ranked = spec.sort && typeof spec.sort.by === "number", by = ranked ? spec.sort.by : 0, m = MEASURES[spec.values[by]], total = result.total.v[by];
  const parts = [], adds = !m.needs && !m.count;
  if (spec.average) return averageLine(model, spec, result, m, by);
  if (spec.focus && spec.focus.field === "name") {
    const named = new Set(codesNamed(model, [spec.focus.text])), part = result.rows.reduce((sum, r) => sum + (named.has(r.ids[0]) ? r.v[by] || 0 : 0), 0);
    return asName(spec.focus.text) + ": " + say(part, m) + (total > 0 ? " = " + cellText(part / total, "pct") + " من " + say(total, m) : "") + ".";
  }
  if (spec.focus) {
    const id = idOf(model, spec.focus.field, spec.focus.text), row = result.rows.find(r => r.ids[0] === id);
    return asName(labelOf(model, spec.focus.field, id)) + ": " + (row ? say(row.v[by], m) + (total > 0 && adds ? " = " + cellText(row.v[by] / total, "pct") + " من " + say(total, m) : "") : "لا بيع في هذه الفترة") + ".";
  }
  if (total !== null && isFinite(total)) {
    const rate = result.total.was ? change(total, result.total.was[by]) : null;
    parts.push((m.say || m.name) + " " + say(total, m) + (rate === null ? "" : " (" + changeText(rate) + " " + compareShort(result.query.compare) + ")") + ".");
  }
  const rows = result.rows.filter(r => r.v[by] !== null && isFinite(r.v[by]));
  if (spec.sort && spec.sort.by === "gain" && !hasPast(result, by)) parts.push("لا توجد أرقام لفترة المقارنة، فلا يُعرف ما زاد وما قلّ.");
  else if (spec.sort && spec.sort.by === "gain" && rows.length) parts.push((spec.sort.down === false ? "أكثر ما قلّ: " : "أكثر ما زاد: ") + rowName(model, spec, rows[0]) + " (" + gainText(rows[0], m) + ").");
  else if (rows.length > 1) {
    const up = ranked && spec.sort.down === false, best = rows.reduce((a, b) => (up ? b.v[by] < a.v[by] : b.v[by] > a.v[by]) ? b : a);
    if (!up && !(best.v[by] > 0)) return parts.join(" ");                                                                      // لا «أعلى» والكل صفر
    const share = adds && !up && total > 0 && best.v[by] > 0 ? "، " + cellText(best.v[by] / total, "pct") : "";
    parts.push((up ? "الأقل: " : "الأعلى: ") + rowName(model, spec, best) + " (" + say(best.v[by], m) + share + ").");
  }
  return parts.join(" ");
}

/** جواب قصير لكارت التقرير: «الأونلاين، 9,428 قطعة»، أو الإجمالي لو التقسيم بالزمن أو بالسندات */
export function shortAnswer(model, spec, result) {
  const ranked = spec.sort && typeof spec.sort.by === "number", by = ranked ? spec.sort.by : 0, m = MEASURES[spec.values[by]], rows = result.rows.filter(row => row.v[by] !== null && isFinite(row.v[by])), first = spec.rows[0];
  if (!rows.length) return "لا شيء الآن";
  if (first === "slip") return countWord(new Set(rows.map(row => row.ids[0])).size, "سند واحد", "سندان", "سندات", "سنداً") + "، " + say(result.total.v[by], m);
  if ((FIELDS[first].time && first !== "weekday") || rows.length === 1) {
    const rate = result.total.was ? change(result.total.v[by], result.total.was[by]) : null;
    return say(result.total.v[by], m) + (rate === null ? "" : " (" + changeText(rate) + ")");
  }
  if (spec.sort && spec.sort.by === "gain" && !hasPast(result, by)) return "لا أرقام لفترة المقارنة";
  if (spec.sort && spec.sort.by === "gain") return rowName(model, spec, rows[0]) + "، " + gainText(rows[0], m);
  const up = ranked && spec.sort.down === false, best = rows.reduce((a, b) => (up ? b.v[by] < a.v[by] : b.v[by] > a.v[by]) ? b : a);
  return rowName(model, Object.assign({}, spec, { rows: spec.rows.slice(0, 2) }), best) + "، " + (m.unit === "days" ? "يكفي " : "") + say(best.v[by], m);
}

/** «متوسط الشهر 3,210 قطعة، من 5 أشهر كاملة. الأعلى نوفمبر 2026 …» */
function averageLine(model, spec, result, m, by) {
  const field = spec.rows[0], { from, to } = result.query, unit = m.unit;
  const first = id => field === "day" ? id : field === "week" ? id * 7 - 3 : utcDay(2020, id, 1), end = id => field === "day" ? id : field === "week" ? id * 7 + 3 : utcDay(2020, id + 1, 0);
  const whole = result.rows.filter(r => first(r.ids[0]) >= from && end(r.ids[0]) <= to), ids = whole.map(r => r.ids[0]), start = Math.min(...ids);
  // المدة من أول بيع: شهر بلا بيع بعده يدخل في المتوسط، وشهر لم تصل بياناته لا يدخل
  let count = 0;
  if (ids.length) for (let id = start; end(id) <= to; id++) if (model.loaded.sales && model.loaded.sales[monthOf(first(id))]) count++;
  const word = { day: "اليوم", week: "الأسبوع", month: "الشهر" }[field];
  if (!count) return "لا توجد فترة كاملة لحساب المتوسط.";
  const sum = whole.reduce((t, r) => t + r.v[by], 0), best = whole.reduce((a, b) => b.v[by] > a.v[by] ? b : a);
  const units = { day: ["يوم واحد", "يومين", "أيام", "يوماً"], week: ["أسبوع كامل", "أسبوعين", "أسابيع كاملة", "أسبوعاً كاملاً"], month: ["شهر كامل", "شهرين كاملين", "أشهر كاملة", "شهراً كاملاً"] }[field];
  return "متوسط " + word + " " + withUnit(sum / count, unit) + "، من " + countWord(count, ...units) + ". الأعلى: " + FIELDS[field].label(model, best.ids[0]) + " (" + withUnit(best.v[by], unit) + ").";
}

/* ───────────── التقارير الجاهزة ───────────── */

const top = { by: 0, down: true };
const gain = { by: "gain", down: true };                        // الفرق عن فترة المقارنة
export const READY_GROUPS = ["المبيعات", "الرصيد", "النواقص", "التحويلات", "المشتريات", "الزبائن والفواتير", "المالية"];

/** title = السؤال كما يسأله الناس. الريال يُحذف من التقرير لمن لا يراه */
export const READY = [
  { id: "s-place", group: 0, title: "أي الفروع يبيع أكثر؟", rows: ["place"], then: "item", values: ["amt", "sold", "share", "price"], chart: "bars" },
  { id: "s-item", group: 0, title: "ما الأصناف الأكثر مبيعاً؟", rows: ["item"], values: ["sold", "amt", "on", "days"], chart: "bars" },
  { id: "s-day", group: 0, title: "كيف تتحرك المبيعات يوماً بيوم؟", rows: ["day"], values: ["amt", "sold"], chart: "line" },
  { id: "s-month", group: 0, title: "كم بعنا كل شهر؟", rows: ["month"], values: ["amt", "sold", "price"], chart: "columns", period: { unit: "year", back: 0 } },
  { id: "s-week", group: 0, title: "ما أقوى أيام الأسبوع؟", rows: ["weekday"], values: ["sold", "amt"], chart: "columns" },
  { id: "s-vendor", group: 0, title: "أي الموردين يُباع أكثر؟", rows: ["vendor"], then: "item", values: ["sold", "amt", "on", "through"], chart: "bars" },
  { id: "s-size", group: 0, title: "ما المقاسات الأكثر طلباً؟", rows: ["size"], values: ["sold", "on", "onWh"], chart: "bars", sort: top },
  { id: "s-color", group: 0, title: "ما الألوان الأكثر مبيعاً؟", rows: ["tone"], then: "item", values: ["sold", "amt", "on"], chart: "bars" },
  { id: "s-cross", group: 0, title: "كل صنف كم باع كل فرع؟", rows: ["item"], cols: "place", values: ["sold"], chart: "" },
  { id: "s-up", group: 0, title: "ما الأصناف التي زاد بيعها أكثر؟", rows: ["item"], values: ["sold", "sold|diff", "sold|rate", "on"], sort: gain, limit: 50, chart: "", compare: "prev" },
  { id: "s-down", group: 0, title: "ما الأصناف التي قلّ بيعها أكثر؟", rows: ["item"], values: ["sold", "sold|diff", "sold|rate", "on"], sort: { by: "gain", down: false }, limit: 50, chart: "", compare: "prev", ended: true },
  { id: "s-ret", group: 0, title: "ما الأصناف الأكثر مرتجعاً؟", rows: ["item"], values: ["ret", "retRate", "sold"], chart: "bars", money: true },

  { id: "b-place", group: 1, title: "كم الرصيد في كل فرع؟", rows: ["place"], then: "item", values: ["on", "days", "way", "itemsOn"], chart: "bars", compare: "" },
  { id: "b-dead", group: 1, title: "ما الراكد في الفروع؟", rows: ["item", "place"], values: ["on"], only: { cover: ["dead"] }, chart: "", compare: "", branches: true },
  { id: "b-low", flat: true, group: 1, title: "ما الذي سينفد خلال أسبوعين؟", rows: ["item", "place"], values: ["on", "days"], only: { cover: ["low"] }, sort: { by: 1, down: false }, chart: "", compare: "", branches: true },
  { id: "b-cover", group: 1, title: "هل الرصيد متوازن مع البيع؟", rows: ["cover"], then: "item", values: ["on", "itemsOn"], sort: { by: "name", down: false }, chart: "bars", compare: "" },
  { id: "b-hold", group: 1, title: "ما الموجود في المستودع ولم يوزَّع؟", rows: ["item"], values: ["onWh", "placesOn", "sold"], having: [{ value: "onWh", min: 10 }, { value: "placesOn", max: 5 }], chart: "", compare: "" },
  { id: "b-dept", group: 1, title: "كم الرصيد والمبيعات لكل قسم؟", rows: ["dept", "cls"], values: ["on", "sold", "through"], chart: "" },

  { id: "n-place", group: 2, title: "أي الفروع تنقصه أصناف أكثر؟", rows: ["place"], then: "item", values: ["short", "lost", "fromWh", "fromBr", "buy"], chart: "bars", compare: "" },
  { id: "n-buy", group: 2, title: "ما الذي ينقص الفروع ولا مصدر له؟", rows: ["item"], values: ["buy", "lost", "onWh", "po"], chart: "bars", compare: "", having: [{ value: "buy", min: 1 }] },
  { id: "n-item", group: 2, title: "ما الأصناف الناقصة في أكثر الفروع؟", rows: ["item"], values: ["short", "lost", "onWh", "onBr"], chart: "bars", compare: "", having: [{ value: "short", min: 1 }] },

  { id: "m-slip", group: 3, title: "ما السندات التي لم تُستلم؟", rows: ["slip", "from", "place", "day"], values: ["way", "age"], having: [{ value: "age", max: OLD_SLIP }], sort: { by: "last", down: false }, chart: "", compare: "" },
  { id: "m-old", group: 3, title: "ما السندات القديمة المعلّقة في النظام؟", rows: ["slip", "from", "place", "day"], values: ["way", "age"], having: [{ value: "age", min: OLD_SLIP + 1 }], sort: { by: "last", down: false }, chart: "", compare: "" },
  { id: "m-got", group: 3, title: "ماذا استلم كل فرع؟", rows: ["place"], then: "item", values: ["got", "gave", "sold"], chart: "bars" },
  { id: "m-from", group: 3, title: "من أين تأتي بضاعة الفروع؟", rows: ["from"], cols: "", values: ["got"], chart: "bars" },

  { id: "p-vendor", group: 4, title: "كم اشترينا من كل مورد؟", rows: ["vendor"], then: "item", values: ["bought", "sold", "on"], chart: "bars", period: { unit: "year", back: 0 } },
  { id: "p-item", group: 4, title: "ما الذي وصل من الموردين وكم بيع منه؟", rows: ["item"], values: ["bought", "sold", "through", "on"], chart: "", having: [{ value: "bought", min: 1 }], period: { days: 90 } },
  { id: "p-month", group: 4, title: "كم اشترينا كل شهر؟", rows: ["month"], values: ["bought", "sold"], chart: "columns", period: { unit: "year", back: 0 } },
  { id: "p-open", group: 4, title: "ما أوامر الشراء التي لم تصل؟", rows: ["slip", "vendor", "item"], values: ["po"], chart: "", compare: "" },

  { id: "f-hour", group: 5, title: "ما ساعات الذروة؟", rows: ["hour"], values: ["bills", "perBill"], chart: "columns" },
  { id: "f-bill", group: 5, title: "كم قطعة في الفاتورة عند كل فرع؟", rows: ["place"], values: ["perBill", "bills", "avgBill"], chart: "bars", branches: true },
  { id: "s-ret-place", group: 5, title: "أي الفروع مرتجعها أعلى؟", rows: ["place"], values: ["retRate", "ret", "sold"], chart: "bars", branches: true, money: true },

  { id: "f-worth", group: 6, title: "كم قيمة الرصيد في كل فرع؟", rows: ["place"], values: ["worth", "on"], chart: "bars", compare: "", money: true },
  { id: "f-disc", group: 6, title: "كم الخصم في كل فرع؟", rows: ["place"], values: ["discount", "amt", "sold"], chart: "bars", branches: true, money: true },
  { id: "f-free", group: 6, title: "ما الذي خرج بلا مقابل؟", rows: ["item"], values: ["free", "sold", "discount"], chart: "", having: [{ value: "free", min: 1 }], money: true },
  { id: "a-minus", flat: true, group: 6, title: "ما الذي نقص بالتسويات؟", rows: ["item", "place"], values: ["minus", "plus"], chart: "", compare: "", having: [{ value: "minus", min: 1 }] },
  { id: "a-why", group: 6, title: "ما أسباب التسويات؟", rows: ["reason"], values: ["minus", "plus"], chart: "bars", compare: "" }
];

/** نسخة من التقرير بلا أرقام الريال لمن لا يملك صلاحيتها، أو null لو لم يبق فيه شيء */
export function allowedSpec(spec, seesMoney) {
  if (seesMoney) return spec;
  const values = spec.values.filter(id => !MEASURES[baseOf(id)].money);
  if (!values.length || spec.money) return null;
  if (values.length === spec.values.length) return spec;
  /* الترتيب برقم عمود، والأعمدة تغيّرت */
  const { sort } = spec, moved = sort && typeof sort.by === "number" ? values.indexOf(spec.values[sort.by]) : 0;
  return Object.assign({}, spec, { values, sort: !sort || moved < 0 ? undefined : typeof sort.by === "number" ? Object.assign({}, sort, { by: moved }) : sort });
}

export { FIELDS, MEASURES };
