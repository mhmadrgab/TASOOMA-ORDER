/*
  inv-ask.js — يفهم السؤال المكتوب ويحوّله إلى صفحة بفلاترها. نقي.

  لا يخمّن: كل كلمة إما لها معنى في القواميس هنا، أو اسم موجود في البيانات، أو كلمة ربط تُتجاهل.
  كلمة لا يعرفها ترجع في unknown مع أقرب الأسماء إليها، فلا يُعرض جواب تجاهل نصف السؤال بصمت.

    understand(model, "أكثر 5 أصناف مبيعاً في الملقا الشهر الماضي")
    ← { page: "report", view: { filters: { place: ["003-EL MALQA"] }, period: { unit: "month", back: 1 } },
        spec: { rows: ["item"], values: ["sold", …], limit: 5 }, unknown: [] }

  الصفحات: report تقرير · item صفحة صنف · needs النواقص · summary الملخص بفلتر · "" لم يُفهم شيء.
*/

import { BRANCH_NAMES } from "./branch-names.js";
import { canSplit, FIELDS, MEASURES, TONES, toneOf } from "./inv-query.js";
import { codesNamed, nameIndex, READY, wordRoot } from "./inv-report.js";
import { plainArabic } from "./sheets.js";

/* ───────────── القواميس ───────────── */

const A = "[ء-ي]*";
const words = pattern => new RegExp("^(?:" + pattern + ")$");

/** ما يُسأل عنه: كلمة ← الرقم أو نوع السؤال. الترتيب مهم: الأخص أولاً */
const MEANINGS = [
  ["measure", "bought", "اشتر" + A + "|مشتري" + A + "|مشتروات|شراء|استورد" + A + "|purchas(?:es?|ed)|bought"],
  ["measure", "buy", "نشتري" + A + "|نطلبه?"],
  ["measure", "ret", "مرتجع" + A + "|مرجوع" + A + "|رجيع|رجع" + A + "|returns?"],
  ["measure", "sold", "(?:ب?[يتن])?(?:ت|ات|ان)?ب[اي]ع" + A + "|مبيع" + A + "|مباع" + A + "|بعن" + A + "|بعت" + A + "|sold|sales?|sell(?:ing|s)?"],
  ["measure", "amt", "(?:ال)?ريال" + A + "|فلوس|ايراد" + A + "|قيمه|مبلغ|دخل|بكام|بكم|sar|revenue|amount|money"],
  ["measure", "price", "سعر" + A + "|اسعار" + A + "|price"],
  ["measure", "share", "نسب" + A + "|مسبه|حصه|حصت" + A + "|نصيب" + A + "|share|percent(?:age)?"],
  ["measure", "through", "دوران" + A + "|تصريف|turnover"],
  ["measure", "days", "[يت]كفي" + A + "|تغطيه|كفايه|coverage"],
  ["measure", "got", "استلم" + A + "|[يت]ستلم" + A + "|مستلم" + A + "|استلام" + A + "|وصل" + A + "|وارد" + A + "|received?"],
  ["ask", "low", "(?:س|ه)[يت]نف[دذ]" + A + "|(?:س|ه)[يت]خلص" + A],
  ["ask", "needs", "ناقص" + A + "|نواقص|نقص" + A + "|[يت]نقص" + A + "|ب?[يت]حتاج" + A + "|احتياج" + A + "|مطلوب" + A + "|نف[دذ]" + A + "|[يت]نف[دذ]" + A + "|خلص" + A + "|خلصان" + A + "|shortages?|missing|needs?"],
  ["ask", "wish", "[ان]حتاج" + A + "|محتاج" + A],
  ["ask", "needs", "تحويل" + A + "|تحويلات|نحول" + A + "|transfers?"],
  ["ask", "dead", "م[ابيتن]*باع" + A + "ش|م[ابيتن]*تحرك" + A + "|راكد" + A + "|رواكد|ركود|واقف" + A + "|نايم" + A + "|stale|dead|idle"],
  ["ask", "spread", "زا[يء]د" + A + "|زياده|فا[يء]ض" + A + "|توزيع" + A + "|موزع" + A + "|متوزع" + A + "|distribution"],
  ["ask", "slips", "سند|سندات|معلق" + A + "|المعلقه"],
  ["measure", "on", "رصيد" + A + "|ارصد" + A + "|مخزون" + A + "|عند(?:ه|ها|هم|نا|كم|ي)?|موجود" + A + "|متوفر" + A + "|متاح" + A + "|متواجد" + A + "|[يت]توفر|[يت]توافر|[يت]وجد|باقي|متبقي|stock|inventory|onhand"],
  ["rank", "down", "اكثر|اكتر|اعلي|افضل|احسن|اكبر|انجح|اقوي|ترتيب|رتب" + A + "|top|most|best|highest"],
  ["rank", "up", "اقل|اضعف|اسوا|اسوء|ادني|اصغر|افشل|least|lowest|worst|bottom"],
  ["mark", "compare", "قارن" + A + "|مقارن" + A + "|مقابل|ضد|vs|versus|compare"],
  ["mark", "average", "متوسط|معدل|average|avg"],
  ["mark", "who", "مين|وين|فين|اين|where|who|which|اي|انهي|اني"],
  ["mark", "no", "لا|لم|مش|مو|غير|ولا|ليس|ليست|بدون|ما|مابي" + A + "|not"]
].map(([type, value, pattern]) => ({ type, value, test: words(pattern) }));

/** بأي شيء يُقسم الجواب */
const GROUPS = [
  ["place", "فرع|فروع|فروعنا|محل|محلات|معرض|معارض|مخزن|مخازن|branch(?:es)?|stores?|shops?"],
  ["item", "صنف|اصناف|كود|اكواد|اكوار|كودات|موديل|موديلات|منتج|منتجات|سلعه|سلع|items?|codes?|products?|models?|sku"],
  ["vendor", "مورد|موردين|موردون|vendors?|suppliers?"],
  ["tone", "لون|الوان|colou?rs?"],
  ["size", "مقاس|مقاسات|قياس|قياسات|نمره|سايز|sizes?"],
  ["dept", "قسم|اقسام|departments?"],
  ["cls", "فئه|فئات|نوع|انواع|تصنيف|تصنيفات"],
  ["day", "يومي|يوميا|يوميه|daily"], ["week", "اسبوعي|اسبوعيا|اسبوعيه|weekly"], ["month", "شهري|شهريا|شهريه|monthly"]
].map(([field, pattern]) => ({ field, test: words(pattern) }));

/** كلمات لا تغيّر معنى السؤال */
const FILLER = words("كم|كام|ايه|ايش|وش|شنو|هل|ماذا|لماذا|ليه|ليش|هي|هو|هم|في|من|الي|علي|عن|مع|او|و|كل|جميع|كامل" + A + "|كافه|بس|فقط|لو|سمحت|عايز" + A + "|عاوز" + A + "|اريد|ابي|ابغي|نبي|نبغي|اعطني|اعطيني|هات" + A + "|اعرض" + A + "|وريني|شوف" + A + "|قول" + A + "|قلي|طلع" + A + "|جهز" + A + "|اعمل" + A + "|سوي" + A + "|اطبع" + A + "|طباعه|تقرير" + A + "|تقارير|كشف|قائمه|بيان|تحليل|تفصيل" + A + "|مفصل|احترافي|شامل|لي|لنا|لينا|يا|ذيب|لحد|حتي|لغايه|منذ|خلال|بين|هذا|هذه|ده|دي|دا|ذا|تلك|اللي|الذي|التي|الذين|يا|بها|به|فيها|فيه|فيهم|منه|منها|منهم|له|لها|لهم|عليه|عليها|قد|مره|قريب|قريبا|جدا|اوي|حسب|بحسب|بترتيب|حاليا|الان|دلوقتي|الحين|معرفه|معرفه|كميه|كميات|عدد|اجمالي|مجموع|صافي|اسم|رقم|ارقام|بدايه|اول|تم|كان|كانت|يكون|بتاع" + A + "|حق|حقت|بالظبط|فعلا|كيف|ازاي|ممكن|شغال|شغاله|حركه|بضاعه|بضائع|مثلا|اسال|عارف|شي|شيء|حاجه|حاجات|الحاجات|غيره|غيرها|the|in|of|at|for|from|to|and|how|many|much|is|are|has|have|show|me|what|all|by|with|on|hand|qty|quantity|report|list");

const MONTHS = ["يناير|january|jan", "فبراير|february|feb", "مارس|march|mar", "ابريل|april|apr", "مايو|may", "يونيو|june|jun", "يوليو|july|jul", "اغسطس|august|aug", "سبتمبر|september|sep", "اكتوبر|october|oct", "نوفمبر|november|nov", "ديسمبر|december|dec"].map(words);
const UNITS = [["day", 1, "يوم|ايام|يوما|يومين|days?"], ["week", 7, "اسبوع|اسابيع|اسبوعين|weeks?"], ["month", 30, "شهر|شهور|اشهر|شهرين|months?"], ["year", 365, "سنه|سنين|سنوات|سنتين|عام|years?"]].map(([unit, days, pattern]) => ({ unit, days, test: words(pattern) }));
const PAST = words("ماضي|ماضيه|فات|فاتت|سابق|سابقه|فايت|فايته|اللي"), CURRENT = words("هذا|هذه|ده|دي|دا|ذا|حالي|حاليه|جاري|جاريه|this|current"), LAST = words("اخر|last|past"), SINCE = words("بدايه|اول|start");

/** من اثنين إلى عشرة مكتوبة بالحروف */
const NUMBERS = ["اثنين|اتنين", "ثلاث|ثلاثه|تلات|تلاته", "اربع|اربعه", "خمس|خمسه", "ست|سته", "سبع|سبعه", "ثمان|ثمانيه|تمن|تمانيه", "تسع|تسعه", "عشر|عشره"].map(words);

/* ───────────── الكلمات ───────────── */

const stripThe = word => word.length > 4 ? word.replace(/^ال/, "") : word;

/** كل صور الكلمة بلا حروف العطف والجر الملتصقة: وبالملقا ← بالملقا ← الملقا ← ملقا */
function formsOf(word) {
  const forms = [word], add = form => { if (form.length > 1 && forms.indexOf(form) < 0) forms.push(form) };
  if (/^و[ء-ي]{2}/.test(word) || (word.length > 3 && /^ف[ء-ي]/.test(word))) add(word.slice(1));
  if (/^و\d/.test(word)) add(word.slice(1));
  forms.slice().forEach(form => { if (/^[بلك]ال/.test(form)) add(form.slice(1)); if (/^لل/.test(form)) { add("ال" + form.slice(2)); add(form.slice(2)) } if (form.length > 3 && /^[بل][ء-ي0-9]/.test(form)) add(form.slice(1)) });
  forms.slice().forEach(form => add(stripThe(form)));
  return forms;
}

class Question {
  constructor(text) {
    const cleaned = String(text || "").replace(/[،؛؟?!()«»"'`:[\]{}+,;]/g, " ").split(/\s+/).map(w => w.replace(/^[-–—/.]+|[-–—/.]+$/g, "")).filter(Boolean);
    this.words = cleaned.map(raw => { const plain = plainArabic(raw); return { raw, plain, forms: formsOf(plain), joined: /^و/.test(plain), used: false } });
  }
  at(i) { return this.words[i] || { plain: "", forms: [""], used: true } }
  free(i, n) { for (let j = i; j < i + n; j++) if (!this.words[j] || this.words[j].used) return false; return true }
  use(i, n) { for (let j = i; j < i + (n || 1); j++) if (this.words[j]) this.words[j].used = true }
  is(i, test) { return !!this.words[i] && this.words[i].forms.some(form => test.test(form)) }
  number(i) {
    const forms = this.at(i).forms, digits = forms.find(form => /^\d+$/.test(form)), spelled = NUMBERS.findIndex(list => forms.some(form => list.test(form)));
    return digits !== undefined ? Number(digits) : spelled >= 0 ? spelled + 2 : NaN;
  }
  /** أطول عبارة أولاً. find(مفاتيح العبارة) ← نتيجة أو undefined. يرجع [{ i, n, hit }] */
  phrases(longest, find) {
    const hits = [];
    for (let n = longest; n >= 1; n--) for (let i = 0; i + n <= this.words.length; i++) {
      if (!this.free(i, n)) continue;
      const rest = this.words.slice(i + 1, i + n).map(w => stripThe(w.plain));
      let hit;
      for (const form of this.words[i].forms) { hit = find([stripThe(form)].concat(rest).join(" "), i, n); if (hit !== undefined) break }
      if (hit !== undefined) { this.use(i, n); hits.push({ i, n, hit }) }
    }
    return hits.sort((a, b) => a.i - b.i);
  }
  left() { return this.words.filter(w => !w.used) }
}

/* ───────────── الفترات ───────────── */

const pad = n => String(n).padStart(2, "0");
const lastDate = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** «12/11/2026» أو «12/11» أو «2026-11-12» ← 2026-11-12. بلا سنة: آخر مرة مرّ فيها هذا اليوم */
function readDate(word, today) {
  let m = /^(20\d\d)-(\d{1,2})-(\d{1,2})$/.exec(word), y, mo, d;
  if (m) [y, mo, d] = [+m[1], +m[2], +m[3]];
  else { m = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}|\d\d))?$/.exec(word); if (!m) return ""; [d, mo, y] = [+m[1], +m[2], m[3] ? (m[3].length === 2 ? 2000 : 0) + +m[3] : 0] }
  if (mo < 1 || mo > 12 || d < 1) return "";
  if (!y) { y = +today.slice(0, 4); if (y + "-" + pad(mo) + "-" + pad(d) > today) y-- }
  return d > lastDate(y, mo) ? "" : y + "-" + pad(mo) + "-" + pad(d);
}

function monthPeriod(month, year, today) {
  let y = year || +today.slice(0, 4);
  if (!year && y + "-" + pad(month) > today.slice(0, 7)) y--;
  const back = (+today.slice(0, 4) - y) * 12 + +today.slice(5, 7) - month;
  return back >= 0 ? { unit: "month", back } : { from: y + "-" + pad(month) + "-01", to: y + "-" + pad(month) + "-" + lastDate(y, month) };
}

/** كل الفترات المكتوبة بترتيبها */
function readPeriods(q, today) {
  const found = [], add = (i, n, period) => { q.use(i, n); found.push({ i, period }) }, year = i => /^20\d\d$/.test(q.at(i).plain) ? +q.at(i).plain : 0;
  for (let i = 0; i < q.words.length; i++) {
    if (q.at(i).used) continue;
    const plain = q.at(i).plain, unit = UNITS.find(u => q.is(i, u.test)), date = readDate(q.at(i).forms.find(f => /^\d/.test(f)) || "", today);
    if (date && !/^\d{1,2}[-/.]\d{1,2}$/.test(plain) || date && /^(من|الي|لحد|حتي|يوم|بتاريخ)$/.test(q.at(i - 1).plain)) { found.push({ i, date }); q.use(i); continue }
    if (q.is(i, LAST)) {
      const n = q.number(i + 1), counted = UNITS.find(u => q.is(i + 2, u.test)), alone = UNITS.find(u => q.is(i + 1, u.test));
      if (n && counted) { add(i, 3, { days: Math.min(1100, n * counted.days) }); continue }
      if (alone) { add(i, 2, { days: alone.days * (/ين$/.test(q.at(i + 1).plain) && !/سنين$/.test(q.at(i + 1).plain) ? 2 : 1) }); continue }
    }
    const monthOnly = /^(\d{1,2})[-/](20\d\d)$/.exec(q.at(i + 1).plain);
    if (unit && unit.unit === "month" && monthOnly && +monthOnly[1] <= 12) { add(i, 2, monthPeriod(+monthOnly[1], +monthOnly[2], today)); continue }
    if (unit && unit.unit === "month" && q.number(i + 1) >= 1 && q.number(i + 1) <= 12) { const y = year(i + 2); add(i, y ? 3 : 2, monthPeriod(q.number(i + 1), y, today)); continue }
    const named = MONTHS.findIndex(test => q.is(i, test));
    if (named >= 0) { const y = year(i + 1), lead = i && UNITS[2].test.test(stripThe(q.at(i - 1).plain)) ? 1 : 0; add(i - lead, (y ? 2 : 1) + lead, monthPeriod(named + 1, y, today)); continue }
    if (q.is(i, /^(اليوم|النهارده|انهارده|today)$/)) { add(i, 1, { unit: "day", back: 0 }); continue }
    if (q.is(i, /^(امس|امبارح|البارح|البارحه|yesterday)$/)) { const before = q.at(i - 1).plain === "اول"; add(i - (before ? 1 : 0), before ? 2 : 1, { unit: "day", back: before ? 2 : 1 }); continue }
    if (unit && (/^[وبلفك]*ال/.test(plain) || q.is(i - 1, CURRENT) || unit.unit === "year")) {
      const after = q.is(i + 1, PAST), now = q.is(i + 1, CURRENT), lead = q.is(i - 1, CURRENT) || q.is(i - 1, SINCE) ? 1 : 0;
      if (unit.unit === "day" && !after) continue;
      const tail = after ? (q.at(i + 1).plain === "اللي" ? 2 : 1) : now ? 1 : 0;
      add(i - lead, 1 + tail + lead, { unit: unit.unit, back: after ? 1 : 0 }); continue;
    }
    if (year(i) && !(i && MONTHS.some(test => q.is(i - 1, test)))) add(i, 1, { unit: "year", back: +today.slice(0, 4) - year(i) });
  }
  // يومان مكتوبان = مدى، ويوم واحد بعد «من» = حتى الآن
  const dates = found.filter(f => f.date), periods = found.filter(f => f.period);
  if (dates.length >= 2) periods.unshift({ i: dates[0].i, period: { from: dates[0].date < dates[1].date ? dates[0].date : dates[1].date, to: dates[0].date < dates[1].date ? dates[1].date : dates[0].date } });
  else if (dates.length) periods.unshift({ i: dates[0].i, period: { from: dates[0].date, to: q.at(dates[0].i - 1).plain === "من" ? today : dates[0].date } });
  return periods.map(f => f.period);
}

/* ───────────── الأسماء الموجودة في البيانات ───────────── */

/** اسم مكتوب ← المخازن التي تحمله */
function placeNames(model, aliases) {
  return model.memo("placeNames:" + JSON.stringify(aliases || []), () => {
    const names = new Map(), add = (name, id) => { const key = plainArabic(name).split(/[\s\-_]+/).filter(Boolean).map(stripThe).join(" "); if (key.length < 2) return; const list = names.get(key) || []; if (list.indexOf(id) < 0) list.push(id); names.set(key, list) };
    model.places.forEach((p, id) => {
      add(p.raw, id); add(p.raw.replace(/^\d{3}[-\s]*/, ""), id);
      (BRANCH_NAMES[p.code] || [p.name]).forEach(name => add(name, id));
      p.raw.replace(/^\d{3}[-\s]*/, "").split(/[\s\-_]+/).filter(w => w.length > 3 && !/^(city|mall|plaza|branch|store|shop|king)$/i.test(w)).forEach(w => add(w, id));
      if (/^إيفنت/.test(p.name)) add("ايفنت", id);
    });
    (aliases || []).forEach(a => { const id = model.placeIds.get(a.store); if (id >= 0) names.set(plainArabic(a.name).split(/\s+/).map(stripThe).join(" "), [id]) });
    return names;
  });
}

const VENDOR_WORD = words("مورد|موردين|شركه|vendor|supplier");

/** موردون بعد كلمة «مورد»، أو اسم مورد مكتوب كاملاً */
function readVendors(q, model) {
  const list = model.vendors.list.map((name, id) => ({ id, words: plainArabic(name).split(/\s+/).filter(Boolean).map(stripThe) })), found = [];
  const lead = q.words.findIndex((w, i) => !w.used && q.is(i, VENDOR_WORD) && q.free(i + 1, 1));
  if (lead >= 0) {
    const rooted = list.map(v => ({ id: v.id, roots: v.words.map(wordRoot), bare: v.words.filter(w => !VENDOR_WORD.test(w)).length }));
    for (let n = Math.min(4, q.words.length - lead - 1); n >= 1; n--) {
      if (!q.free(lead + 1, n)) continue;
      const asked = q.words.slice(lead + 1, lead + 1 + n).map(w => wordRoot(w.forms[w.forms.length - 1])), hits = rooted.filter(v => asked.every(root => v.roots.indexOf(root) >= 0));
      if (!hits.length) continue;
      const exact = hits.filter(v => v.bare === n);
      q.use(lead, n + 1);
      return (exact.length === 1 ? exact : hits).map(v => v.id);
    }
    return found;
  }
  q.phrases(4, key => { const v = list.find(x => x.words.join(" ") === key || (x.words.length > 2 && x.words.slice(1).join(" ") === key)); return v ? v.id : undefined }).forEach(h => found.push(h.hit));
  return found;
}

/* ───────────── الفهم ───────────── */

/** «كل شهر»، «يوم بيوم»: التقسيم بالزمن لا فترة */
function readRhythm(q) {
  for (let i = 0; i < q.words.length; i++) {
    const unit = UNITS.find(u => q.is(i, u.test) && !/^ال/.test(q.at(i).plain)), each = /^[بلو]?كل$/.test(q.at(i - 1).plain) ? 1 : 0;
    if (unit && each) { q.use(i - 1, 2); return unit.unit }
    if (unit && q.at(i + 1).plain === "ب" + q.at(i).plain) { q.use(i, 2); return unit.unit }
  }
  return "";
}

/** عبارات علّمها المستخدمون: [{ w: العبارة، r: ما تعنيه }] */
export function applyTaught(text, taught) {
  let out = " " + String(text || "").split(/\s+/).map(plainArabic).join(" ") + " ";
  const list = (taught || []).filter(t => t && t.w).map(t => ({ from: plainArabic(t.w).trim(), to: plainArabic(t.r || "").trim() })).sort((a, b) => b.from.length - a.from.length);
  let changed = false;
  for (const { from, to } of list) if (from && out.indexOf(" " + from + " ") >= 0) { out = out.split(" " + from + " ").join(" " + (to ? to + " " : "")); changed = true }
  return changed ? out.trim() : String(text || "");
}

/**
 * options = { today: "2026-12-14", taught, aliases: [{ name, store }], money: يرى الريال }
 */
export function understand(model, text, options) {
  const o = options || {}, q = new Question(applyTaught(text, o.taught)), filters = {}, unknown = [];
  const heard = { measures: [], by: "", rank: "", limit: 0, asks: {}, compare: false, average: false, who: false, no: false };
  const add = (field, value) => { if (value && (filters[field] = filters[field] || []).indexOf(value) < 0) filters[field].push(value) };

  /* المقارنة تُقرأ قبل الفترات: «قارن نوفمبر بالعام الماضي» */
  const compareTest = MEANINGS.find(m => m.value === "compare").test;
  q.words.forEach((w, i) => { if (q.is(i, compareTest)) { heard.compare = true; q.use(i) } });
  heard.by = readRhythm(q);
  const averaged = q.words.some((w, i) => q.is(i, MEANINGS.find(m => m.value === "average").test));
  if (averaged) q.words.forEach((w, i) => { const unit = UNITS.find(u => q.is(i, u.test) && /ال|شهر|يوم|اسبوع/.test(w.plain)); if (unit && unit.unit !== "year" && !q.is(i + 1, PAST) && !q.is(i + 1, CURRENT) && !(q.number(i + 1) > 0) && !LAST.test(q.at(i - 1).plain) && !(q.number(i - 1) > 0) && !q.is(i - 1, CURRENT)) { heard.by = unit.unit; q.use(i) } });
  const periods = readPeriods(q, o.today);

  /* الترتيب والعدد: «أكثر 10 أصناف»، «أفضل خمسة» */
  q.words.forEach((w, i) => {
    const rank = !w.used && MEANINGS.find(m => m.type === "rank" && q.is(i, m.test));
    if (!rank || heard.rank) return;
    heard.rank = rank.value; q.use(i);
    for (const j of [i + 1, i + 2, i - 1]) if (q.free(j, 1) && q.number(j) >= 1 && q.number(j) <= 500 && !/^0/.test(q.at(j).plain) && !GROUPS.some(g => q.is(j - 1, g.test) && j - 1 !== i)) { heard.limit = q.number(j); q.use(j); break }
  });

  /* المخازن: بالاسم، أو «فرع 3» */
  const names = placeNames(model, o.aliases), branchWord = GROUPS[0].test;
  q.words.forEach((w, i) => { const id = q.is(i - 1, branchWord) && q.free(i, 1) && q.number(i) < 1000 ? model.placeByCode.get(String(q.number(i)).padStart(3, "0")) : undefined; if (id !== undefined) { add("place", model.places[id].raw); q.use(i - 1, 2) } });
  q.phrases(4, (key, i, n) => /^\d+$/.test(key) ? undefined : names.get(key)).forEach(({ i, hit }) => {
    if (hit.length === 1) add("place", model.places[hit[0]].raw);
    else unknown.push({ word: q.at(i).raw, guesses: hit.map(id => ({ text: model.places[id].name, word: model.places[id].name })) });
    if (i && q.is(i - 1, branchWord)) q.use(i - 1);
  });

  /* الأكواد: كاملة (وفيها «31001 - T» بمسافات)، أو بلا الأصفار الأولى، أو بدايتها */
  const itemWord = GROUPS[1].test, spaced = model.memo("spacedCodes", () => new Map(model.codes.list.filter(code => /\s/.test(code)).map(code => [plainArabic(code).replace(/[\s\-]+/g, " "), code])));
  if (spaced.size) q.phrases(3, (key, i, n) => n > 1 ? spaced.get(q.words.slice(i, i + n).map(w => w.plain).join(" ")) : undefined).forEach(({ i, hit }) => { add("item", hit); if (q.is(i - 1, itemWord)) q.use(i - 1) });
  q.words.forEach((w, i) => {
    if (w.used) return;
    const marked = q.is(i - 1, itemWord), number = w.forms.find(f => /\d/.test(f)) || w.plain, id = [w.raw, number, number.padStart(5, "0")].map(c => model.codes.find(c)).find(c => c >= 0);
    if (id >= 0 && (marked || number.length > 2)) { add("item", model.codes.list[id]); q.use(i); if (marked) q.use(i - 1) }
  });
  q.words.forEach((w, i) => {
    if (w.used) return;
    const begins = /^(ب?[يت]بدا|بدايته|بدايتها|اوله|اولها|starts?|beginning|prefix)$/.test(w.plain) ? 1 + (/^(ب|برقم|رقم|من|with)$/.test(q.at(i + 1).plain) ? 1 : 0) : 0, at = i + begins, digits = q.at(at).forms.find(f => /^\d{2,12}$/.test(f));
    if (!digits || !q.free(at, 1) || (!begins && digits.length < 3)) return;
    const sized = !begins && model.sizes.find(digits) >= 0 && !q.is(i - 1, itemWord);
    if (sized) return;
    if (model.codes.list.some(code => code.indexOf(digits) === 0)) { add("name", digits); q.use(i, begins + 1); if (q.is(i - 1, itemWord)) q.use(i - 1) }
    else { unknown.push({ word: q.at(at).raw, guesses: nearCodes(model, digits) }); q.use(i, begins + 1); if (q.is(i - 1, itemWord)) q.use(i - 1) }
  });

  /* المقاسات: «مقاس 40 و41»، XL */
  const sizeWord = GROUPS[4].test;
  let lastSize = -9;
  q.words.forEach((w, i) => {
    if (w.used) return;
    const form = w.forms.find(f => model.sizes.find(f) >= 0 && f), marked = q.is(i - 1, sizeWord), listed = i - lastSize <= 2 && (i - lastSize === 1 || /^(و|او)$/.test(q.at(i - 1).plain));
    if (!form || !(marked || listed || /^\d{2,3}([./]\d)?$/.test(form) || (/^[a-z0-9]*[a-z]$/.test(form) && form.length > 1 && form.length < 5))) return;
    add("size", model.sizes.list[model.sizes.find(form)]); q.use(i); lastSize = i;
    if (marked) q.use(i - 1);
  });

  /* «قسم النعال»، «فئة رسمي» */
  for (const [group, field, dict] of [[GROUPS[5], "dept", model.depts], [GROUPS[6], "cls", model.classes]]) q.words.forEach((w, i) => {
    if (!q.free(i, 2) || !q.is(i, group.test)) return;
    const id = dict.list.findIndex(name => name && q.at(i + 1).forms.some(form => wordRoot(form) === wordRoot(name)));
    if (id >= 0) { add(field, dict.list[id]); q.use(i, 2) }
  });

  readVendors(q, model).forEach(id => add("vendor", model.vendors.list[id]));

  /* الألوان */
  const colorWord = GROUPS[3].test;
  q.words.forEach((w, i) => {
    if (w.used) return;
    const form = w.forms.find(f => f.length > 2 && toneOf(f) < TONES.length && plainArabic(f).replace(TONES[toneOf(f)][1], "").length < 2);
    if (!form) return;
    add("tone", TONES[toneOf(form)][0]); q.use(i);
    if (q.is(i - 1, colorWord)) q.use(i - 1);
  });

  /* المعاني، ثم أسماء الأصناف، ثم ما يُقسم به */
  q.words.forEach((w, i) => {
    if (w.used) return;
    const m = MEANINGS.find(x => q.is(i, x.test));
    if (!m) return;
    q.use(i);
    if (m.type === "measure" && heard.measures.indexOf(m.value) < 0) heard.measures.push(m.value);
    if (m.type === "ask") heard.asks[m.value] = true;
    if (m.type === "mark") heard[m.value] = true;
  });
  if (/في الطريق|لم [يت]ستلم|ما استلم|on the way/.test(plainArabic(text))) { heard.asks.slips = true; q.words.forEach((w, i) => { if (w.plain === "الطريق") q.use(i) }) }
  if (/امر شراء|اوامر (ال)?شراء/.test(plainArabic(text))) { heard.asks.orders = true; q.words.forEach((w, i) => { if (/^(امر|اوامر)$/.test(w.plain)) q.use(i) }) }

  const index = nameIndex(model);
  let phrase = [];
  const close = () => { if (phrase.length) { const whole = phrase.join(" "); if (codesNamed(model, [whole]).length || phrase.length === 1) add("name", whole); else phrase.forEach(w => add("name", w)) } phrase = [] };
  q.words.forEach((w, i) => {
    if (w.used || q.is(i, FILLER) || GROUPS.some(g => q.is(i, g.test))) return;
    const form = w.forms.slice().reverse().find(f => f.length > 2 && index.has(wordRoot(f)));
    if (!form) return;
    if (w.joined && form !== w.plain) close();
    phrase.push(form); q.use(i);
  });
  close();
  q.words.forEach((w, i) => { if (w.used) return; const g = GROUPS.find(x => q.is(i, x.test)); if (g) { if (!heard.by || heard.rank) heard.by = heard.by || g.field; q.use(i) } });

  /* ما بقي بلا معنى */
  q.left().filter(w => !w.forms.some(form => FILLER.test(form)) && !/^\d{1,2}$/.test(w.plain)).forEach(w => unknown.push({ word: w.raw, guesses: nearNames(model, w, names) }));

  return Object.assign(compose(model, heard, filters, periods, o), { text: String(text || "").trim(), unknown });
}

/* ───────────── من الفهم إلى الصفحة ───────────── */

const BESIDE = { sold: ["amt", "on", "days"], amt: ["sold", "price"], ret: ["retRate", "sold"], on: ["days", "sold"], got: ["on", "sold"], bought: ["sold", "on"], days: ["on", "sold"], through: ["sold", "on"], share: ["sold", "amt"], price: ["amt", "sold"], buy: ["lost", "onWh", "po"] };
const ready = id => Object.assign({}, READY.find(r => r.id === id));

function compose(model, heard, filters, periods, o) {
  const asks = heard.asks;
  if (heard.measures.indexOf("amt") >= 0) heard.measures = ["amt"].concat(heard.measures.filter(id => id !== "amt"));   // «مبيعات بالريال» = الريال
  if (asks.wish && !heard.measures.length) asks.needs = true;                                                         // «محتاج مبيعات الملقا» = أريدها
  if (heard.who && !heard.measures.length && !heard.rank) heard.measures = ["on"];                                    // «الفروات فين»
  const has = field => (filters[field] || []).length, items = has("item"), things = items + has("name") + has("vendor") + has("tone") + has("size") + has("dept") + has("cls");
  const view = { filters }, wants = heard.measures.filter(id => o.money !== false || !MEASURES[id].money), asked = wants.length || heard.rank || heard.by || heard.average || heard.compare;
  const code = items === 1 ? filters.item[0] : "", page = (name, more) => Object.assign({ page: name, view, code }, more);
  const report = spec => page("report", { spec: fitted(spec, filters, o) });

  if (periods.length) view.period = periods[0];
  if (heard.compare) {
    const past = periods[1];
    if (past) view.compare = past.unit === "year" && past.back === 1 && periods[0].unit !== "year" ? "year" : span(past, periods[0], o.today);
    else if (periods.length) view.compare = "prev";
  }

  if (!things && !has("place") && !asked && !periods.length && !Object.keys(asks).length) return page("");

  /* أسئلة لها تقرير جاهز */
  if (asks.orders) return report(ready("p-open"));
  if (asks.slips) return report(ready("m-slip"));
  if (asks.dead || (heard.no && wants[0] === "sold" && !asks.needs)) {
    if (has("place") === 2 && wants.indexOf("on") >= 0) return absent(filters, report);
    return report(ready("b-dead"));
  }
  if (asks.low) return report(ready("b-low"));
  if (wants.indexOf("buy") >= 0) return report(ready("n-buy"));
  if (heard.no && wants.indexOf("sold") >= 0 && wants.indexOf("on") >= 0 && has("place") === 2) return absent(filters, report);

  /* صنف واحد: صفحته فيها كل شيء، إلا سؤال ترتيب أو زمن أو استلام */
  const timed = heard.by && FIELDS[heard.by].time;
  if (items === 1 && has("place") < 2 && !heard.rank && !timed && !heard.average && !wants.some(id => ["got", "bought", "ret", "share"].indexOf(id) >= 0)) return page("item");
  if (asks.needs && !heard.rank && !(heard.by === "place" && !has("place"))) { delete view.period; return page("needs") }
  if (asks.needs) return report(ready(heard.by === "item" ? "n-item" : "n-place"));
  if (asks.spread && items !== 1) return report({ rows: ["item"], values: ["on", "onWh", "onBr", "placesOn", "sold"], chart: "" });
  if (!asked && items < 2 && has("place") < 2) return page("summary");

  /* تقرير يُركَّب من الكلمات */
  const by = heard.by || groupOf(filters, heard, wants), values = (wants.length ? wants : has("place") > 1 || items > 1 ? ["sold", "amt", "on", "days"] : ["sold"]).slice();
  if (wants.length < 2) (BESIDE[values[0]] || []).forEach(id => { if (values.indexOf(id) < 0) values.push(id) });
  if (heard.average) {
    const unit = ["day", "week", "month"].indexOf(by) >= 0 ? by : "month";
    if (!view.period) view.period = unit === "month" ? { full: 12 } : { days: 90 };
    return report({ rows: [unit], values, average: true, chart: unit === "month" ? "columns" : "line", compare: "" });
  }
  if (wants.indexOf("share") >= 0) {
    const field = ["vendor", "place", "dept", "cls", "tone", "size", "item"].find(f => has(f) === 1);
    if (field) { const text = filters[field][0]; delete filters[field]; return report({ rows: [field], values: ["sold", "share", "amt"], focus: { field, text }, chart: "bars" }) }
  }
  if (!view.period && values.some(id => id === "bought")) view.period = { unit: "year", back: 0 };
  if (!view.period && values[0] === "got") view.period = { days: 90 };
  const spec = { rows: [by], values, chart: !FIELDS[by].time ? "bars" : by === "month" || by === "year" ? "columns" : "line" };
  if (heard.rank) { spec.sort = { by: 0, down: heard.rank === "down" }; spec.limit = heard.limit || (by === "place" ? 0 : 10) }
  if (heard.rank === "up" && ["on", "sold", "amt"].indexOf(values[0]) >= 0) spec.having = [{ value: values[0], min: 1 }];
  if (heard.rank && by === "place" && !has("place") && MEASURES[values[0]].group === "sales") spec.branches = true;
  return report(spec);
}

/** «يبيعه العقيق ولا يتوفر في الملقا»: الفرع الأول يبيع، والثاني بلا رصيد */
function absent(filters, report) {
  const [seller, other] = filters.place;
  filters.place = [seller];
  return report({ rows: ["item"], values: ["sold", "on", "onWh"], absent: other, having: [{ value: "sold", min: 1 }], chart: "" });
}

/** بلا كلمة تقسيم: من سأل عن فرع يريد أصنافه، ومن سأل عن شيء يريد فروعه */
function groupOf(filters, heard, wants) {
  const count = field => (filters[field] || []).length;
  if (wants.indexOf("bought") >= 0) return count("item") === 1 ? "month" : count("item") || count("vendor") || count("name") ? "item" : "vendor";   // يدخل المستودع كله، فالفرع لا يقول شيئاً
  if (count("place") > 1) return "place";
  if (count("item") > 1) return "item";
  if (heard.who) return "place";
  return count("place") ? "item" : "place";
}

/** فترة المقارنة بأيام مكتوبة. شهر لم يكتمل يُقارن بنفس عدد أيامه */
function span(period, current, today) {
  const y = +today.slice(0, 4), m = +today.slice(5, 7), iso = d => d.toISOString().slice(0, 10), at = (year, month, day) => new Date(Date.UTC(year, month, day));
  if (period.from) return { from: period.from, to: period.to };
  if (period.unit === "month") {
    const from = at(y, m - 1 - period.back, 1), end = at(y, m - period.back, 0), partial = current.unit === "month" && current.back === 0;
    return { from: iso(from), to: partial ? iso(at(y, m - 1 - period.back, Math.min(end.getUTCDate(), Math.max(1, +today.slice(8) - 1)))) : iso(end) };
  }
  if (period.unit === "year") return { from: (y - period.back) + "-01-01", to: (y - period.back) + (current.unit === "year" && current.back === 0 ? today.slice(4) : "-12-31") };
  return "prev";
}

/** يحذف الأرقام التي لا تُقسم بأبعاد التقرير وفلاتره (الريال بالمقاس مثلاً)، والريال لمن لا يراه */
function fitted(spec, filters, o) {
  const fields = spec.rows.concat(spec.cols ? [spec.cols] : [], Object.keys(filters).filter(f => f !== "name" && filters[f].length));
  const values = spec.values.filter(id => (o.money !== false || !MEASURES[id].money) && fields.every(f => canSplit(id, f) || FIELDS[f].time && MEASURES[id].period === "now"));
  const kept = values.filter(id => !spec.rows.some(f => FIELDS[f].time) || canSplit(id, spec.rows[0]));
  return Object.assign({}, spec, { values: kept.length ? kept : ["sold"] });
}

/* ───────────── أقرب الأسماء ───────────── */

/** عدد الحروف التي تختلف بين كلمتين (إضافة أو حذف أو تبديل)، حتى الحد */
function distance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let prev = Array.from({ length: b.length + 1 }, (x, j) => j), before = null;
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (before && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = prev; prev = row;
  }
  return prev[b.length];
}

const COMMON = ["مبيعات", "رصيد", "نواقص", "مرتجع", "مشتريات", "تحويلات", "الأكثر", "الأقل", "الشهر الماضي", "آخر 30 يوماً", "المورد", "مقاس", "توزيع", "راكد"];

function nearNames(model, word, places) {
  const asked = word.forms[word.forms.length - 1], limit = asked.length > 6 ? 2 : 1, found = [];
  if (asked.length < 3) return found;
  const add = (key, text) => { const d = distance(asked, key, limit); if (d <= limit && !found.some(x => x.text === text)) found.push({ text, word: text, d }) };
  places.forEach((ids, key) => { if (ids.length === 1) key.split(" ").concat(key).forEach(part => { if (part.length > 2) add(part, model.places[ids[0]].name) }) });
  model.vendors.list.forEach(name => plainArabic(name).split(/\s+/).map(stripThe).forEach(part => { if (part.length > 3 && !VENDOR_WORD.test(part)) add(part, "المورد " + name) }));
  nameIndex(model).forEach((ids, root) => { if (root.length > 3) add(root, root) });
  COMMON.forEach(text => add(stripThe(plainArabic(text)), text));
  return found.sort((a, b) => a.d - b.d).slice(0, 4).map(({ text, word: replace }) => ({ text, word: replace }));
}

function nearCodes(model, digits) {
  return model.codes.list.filter(code => /^\d+$/.test(code) && distance(digits, code, 1) <= 1).slice(0, 5).map(code => ({ text: code, word: code }));
}

/* ───────────── اقتراحات أثناء الكتابة ───────────── */

/** ما يطابق المكتوب: أصناف وفروع وموردون وأقسام. sold(رقم الكود) يرتّب الأصناف */
export function suggest(model, text, sold) {
  const plain = plainArabic(text).trim(), out = [];
  if (plain.length < 2) return out;
  const digits = /^\d+/.test(plain), parts = plain.split(/\s+/).map(stripThe);
  const ids = digits ? model.codes.list.map((code, id) => id).filter(id => model.codes.list[id].toLowerCase().indexOf(plain) === 0) : model.info.map((info, id) => id).filter(id => { const name = plainArabic((model.info[id] || {}).name || ""); return parts.every(part => name.indexOf(part) >= 0) });
  const exact = id => plainArabic(model.codes.list[id]) === plain ? 1 : 0;
  ids.sort((a, b) => exact(b) - exact(a) || sold(b) - sold(a)).slice(0, 6).forEach(id => out.push({ kind: "item", value: model.codes.list[id], title: model.codes.list[id], sub: model.nameOf(id) }));
  if (!digits && ids.length > 1) out.push({ kind: "name", value: text.trim(), title: "كل ما اسمه «" + text.trim() + "»", sub: "", count: ids.length });
  if (digits) return out;
  const hit = name => { const p = plainArabic(name); return p.indexOf(plain) === 0 || p.split(/\s+/).some(w => stripThe(w).indexOf(stripThe(plain)) === 0) };
  model.places.forEach(p => { if (p.kind !== "other" && (hit(p.name) || (BRANCH_NAMES[p.code] || []).some(hit))) out.push({ kind: "place", value: p.raw, title: p.name, sub: "" }) });
  model.vendors.list.forEach(name => { if (hit(name)) out.push({ kind: "vendor", value: name, title: name, sub: "" }) });
  model.depts.list.forEach(name => { if (hit(name)) out.push({ kind: "dept", value: name, title: name, sub: "" }) });
  return out.slice(0, 11);
}
