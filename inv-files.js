/*
  inv-files.js — الرفع اليدوي: يفهم ملفات Power BI الأربعة، ويراجعها، ويجهّز ما يُحفظ. نقي.
  الربط مع Prism يغني عنه كل يوم؛ هذا احتياط لو توقّف الربط.

    stock  الكميات   : كود، لون، مقاس، مخزن، مورد + الرصيد والمباع (والمستلم) من أول السنة
    sales  المبيعات  : كود، لون، مقاس، مخزن، تاريخ + المباع
    buys   المشتريات : كود، لون، مقاس، مخزن، تاريخ + المستلم من المورد
    money  الريال    : فرع، تاريخ + قيمة المبيعات (بلا أكواد)
*/

import { cellNumber, eachRow } from "./sheets.js";

/* ───────────── التعرّف على الأعمدة ───────────── */

const HEADERS = {
  name: ["description1", "description 1", "description_1", "اسم الصنف", "الاسم", "item name", "item_name"],
  code: ["description2", "الكود", "كود", "code", "item code"],
  color: ["attribute", "اللون", "لون", "color"],
  size: ["item_size", "المقاس", "مقاس", "size"],
  store: ["store name", "store_name", "الفرع", "المخزن", "store"],
  vendor: ["vendor name", "vendor_name", "المورد", "vendor"],
  received: ["rcvd_qty", "received_qty", "المستلم", "received", "rcvd qty", "received qty", "receive qty", "receive_qty", "rcv qty", "rcv_qty", "rec qty", "qty received", "voucher qty", "vou qty", "vou_qty", "purchase qty", "purchased qty", "purchases", "الكمية المستلمة", "المشتريات", "الاستلام"],
  sold: ["sold_qty", "المبيعات", "مبيعات", "sold"],
  on: ["oh_qty", "onhand qty", "on hand qty", "oh qty", "onhand", "الكمية", "الرصيد"],
  amount: ["net sales wotax", "net sales w/o tax", "net sales", "net_sales", "sales amount", "sales_amount", "net amount", "amount", "قيمة المبيعات", "المبيعات بالريال", "صافي المبيعات", "القيمة"],
  year: ["date - year", "year", "السنة"],
  month: ["date - month", "month", "الشهر"],
  day: ["date - day", "day", "اليوم"],
  date: ["date", "التاريخ", "voucher date", "vou date", "vou_date", "receive date", "received date", "rcvd date", "rcvd_date", "تاريخ الاستلام", "تاريخ السند", "created_date", "created date", "post_date", "post date"]
};
const WITH_TAX = /\b(net|total|gross)?\s*sales\b.*\b(w|w\/|with|incl(uding|\.)?|inc\.?)\s*(tax|vat)|شامل.*ضريب/;
const NO_TAX = /wo\s*tax|w\/o\s*tax|without\s*(tax|vat)|excl|بلا ضريب|بدون ضريب|غير شامل/;

const plain = cell => String(cell == null ? "" : cell).trim();

/** مكان كل عمود في صف العناوين */
function readHeader(cells) {
  const names = cells.map(c => plain(c).toLowerCase()), at = {};
  for (const field in HEADERS) {
    const i = names.findIndex(name => HEADERS[field].indexOf(name) >= 0);
    if (i >= 0) at[field] = i;
  }
  for (const part of ["year", "month", "day"]) {         // «CREATED_DATE - Year» مثل «Date - Year»
    if (at[part] !== undefined) continue;
    const i = names.findIndex(name => name.indexOf(" - ") > 0 && name.split(" - ").pop().trim() === part);
    if (i >= 0) at[part] = i;
  }
  const taxed = names.findIndex(name => WITH_TAX.test(name) && !NO_TAX.test(name));
  if (taxed >= 0) at.amount = taxed;
  return at;
}

function kindOf(at) {
  const has = field => at[field] !== undefined, dated = (has("month") && has("day")) || has("date");
  if (!has("store")) return "";
  if (!has("code")) return has("amount") && dated ? "money" : "";
  if (has("sold")) return has("on") && !has("month") && !has("date") ? "stock" : dated ? "sales" : "";
  return has("received") && dated && !has("on") ? "buys" : "";
}

/* ───────────── التواريخ ───────────── */

const MONTH_NAMES = [["january", "jan", "يناير"], ["february", "feb", "فبراير"], ["march", "mar", "مارس"], ["april", "apr", "أبريل", "ابريل"], ["may", "مايو"], ["june", "jun", "يونيو"], ["july", "jul", "يوليو"], ["august", "aug", "أغسطس", "اغسطس"], ["september", "sep", "sept", "سبتمبر"], ["october", "oct", "أكتوبر", "اكتوبر"], ["november", "nov", "نوفمبر"], ["december", "dec", "ديسمبر"]];
const two = n => String(n).padStart(2, "0");
const isoOf = (year, month, day) => year + "-" + two(month) + "-" + two(day);
const daysIn = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();
const nextIso = (iso, days) => new Date(Date.parse(iso + "T00:00:00Z") + days * 864e5).toISOString().slice(0, 10);

function monthNumber(value) {
  const text = plain(value).toLowerCase(), named = MONTH_NAMES.findIndex(list => list.indexOf(text) >= 0);
  if (named >= 0) return named + 1;
  return /^\d{1,2}$/.test(text) && +text >= 1 && +text <= 12 ? +text : 0;
}

/** 2026-11-17، أو 17/11/2026، أو رقم إكسل ← [سنة، شهر، يوم] */
function splitDate(value) {
  const text = plain(value);
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(text);
  if (m) return [+m[1], +m[2], +m[3]];
  m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/.exec(text);
  if (m) return [+m[3], +m[2], +m[1]];
  if (!/^\d{5}(\.\d+)?$/.test(text)) return null;
  const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(+text) * 864e5);
  return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
}

/** ذيل Power BI: «on or after 1-Sep-26 and is before 1-Oct-26» أو بأرقام. النهاية فيه غير داخلة، وهنا داخلة */
function readPeriod(text) {
  let m = /on or after (\d{1,2})-([A-Za-z]{3})-(\d{2,4}) and is before (\d{1,2})-([A-Za-z]{3})-(\d{2,4})/.exec(text);
  if (m) {
    const year = y => y.length === 2 ? 2000 + +y : +y;
    return { from: isoOf(year(m[3]), monthNumber(m[2]) || 1, +m[1]), to: nextIso(isoOf(year(m[6]), monthNumber(m[5]) || 1, +m[4]), -1) };
  }
  m = /on or after (\d{1,2})\/(\d{1,2})\/(\d{4}) and is before (\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(text);
  if (!m) return null;
  const monthFirst = +m[2] > 12 || +m[5] > 12, date = (a, b, y) => monthFirst ? isoOf(+y, +a, +b) : isoOf(+y, +b, +a);
  return { from: date(m[1], m[2], m[3]), to: nextIso(date(m[4], m[5], m[6]), -1) };
}

/* ───────────── قراءة الملف ───────────── */

class List {
  constructor() { this.items = []; this.ids = new Map() }
  id(key, item) { let i = this.ids.get(key); if (i === undefined) { i = this.items.length; this.items.push(item); this.ids.set(key, i) } return i }
}

class Report {
  constructor() {
    this.kind = ""; this.at = null;
    this.rows = 0; this.badRows = 0; this.badNumbers = 0; this.cut = false; this.from = ""; this.to = "";
    this.sum = { on: 0, sold: 0, received: 0, amount: 0 }; this.total = {};
    this.stores = new List(); this.vendors = new List(); this.skus = new List();
    this.names = {}; this.days = new Set(); this.months = {}; this.money = [];
    this.stock = new Map(); this.received = new Map(); this.receivedCodes = new Set(); this.secondVendor = [];
  }

  row(cells) {
    if (!cells.length) return;
    if (!this.kind) { const at = readHeader(cells); this.kind = kindOf(at); if (this.kind) { this.at = at; this.header = cells } return }
    if (this.footer(cells)) return;
    const text = field => this.at[field] === undefined ? "" : plain(cells[this.at[field]]);
    const store = text("store"), code = text("code"), money = this.kind === "money";

    if (!store) {
      if (money ? cells.some(c => /^total$/i.test(plain(c))) : /^total$/i.test(code)) this.readTotal(cells);
      else if (code) this.badRows++;
      return;
    }
    if (!money && !code) { this.badRows++; return }
    if (text("name") && !this.names[code]) this.names[code] = text("name").replace(/\s+/g, " ").slice(0, 80);

    const date = this.kind === "stock" ? null : this.dateOf(cells);
    if (this.kind !== "stock" && !date) { this.badRows++; return }
    const number = field => {
      if (this.at[field] === undefined) return 0;
      const n = cellNumber(cells[this.at[field]]);
      if (n === n) return n;
      this.badNumbers++;
      return 0;
    };

    if (money) {
      const amount = cellNumber(cells[this.at.amount]);
      if (amount !== amount) { this.badNumbers++; return }
      this.money.push({ day: date, store, amount }); this.stores.id(store, store); this.days.add(date);
      this.sum.amount += amount; this.rows++;
      return;
    }
    const received = this.kind === "sales" ? 0 : number("received"), sold = this.kind === "buys" ? 0 : number("sold");
    if (this.kind === "buys" && !received) return;
    const vendor = this.at.vendor === undefined ? -1 : this.vendors.id(text("vendor"), text("vendor"));
    const sku = this.skus.id([code, text("color"), text("size")].join("\u0001"), [code, text("color"), text("size"), vendor]), place = this.stores.id(store, store);
    this.rows++; this.sum.sold += sold; this.sum.received += received;
    if (this.kind === "stock") return this.addStock(sku, place, vendor, number("on"), sold, received, code);
    const ym = date.slice(0, 7);
    (this.months[ym] = this.months[ym] || []).push([sku, place, +date.slice(8), this.kind === "sales" ? sold : received]);
    this.days.add(date);
  }

  /** سطران لنفس الصنف والمخزن بموردين: يُجمعان في الرصيد، ونصيب المورد الثاني يُحفظ وحده */
  addStock(sku, place, vendor, on, sold, received, code) {
    this.sum.on += on;
    if (received) { const key = sku * 1000 + place; this.received.set(key, (this.received.get(key) || 0) + received); this.receivedCodes.add(code) }
    const line = this.stock.get(sku) || [];
    this.stock.set(sku, line);
    for (let j = 0; j < line.length; j += 4) {
      if (line[j] !== place) continue;
      line[j + 1] += on; line[j + 2] += sold;
      if (vendor !== line[j + 3]) this.secondVendor.push(sku, place, vendor, on, sold);
      return;
    }
    line.push(place, on, sold, vendor);
  }

  footer(cells) {
    let found = this.kind !== "money" && cells.length <= 2 && plain(cells[0]).length > 12;
    for (const cell of cells) {
      const text = String(cell == null ? "" : cell);
      if (text.length < 20) continue;
      if (/exceeded the allowed volume/i.test(text)) { this.cut = true; found = true }
      const period = readPeriod(text);
      if (period) { this.from = period.from; this.to = period.to; found = true }
    }
    return found;
  }

  readTotal(cells) {
    for (const field of ["on", "sold", "received", "amount"]) {
      if (this.at[field] === undefined) continue;
      const n = cellNumber(cells[this.at[field]]);
      if (n === n) this.total[field] = n;
    }
  }

  dateOf(cells) {
    const at = this.at;
    let year, month, day;
    if (at.date !== undefined && at.month === undefined) { const d = splitDate(cells[at.date]); if (!d) return ""; [year, month, day] = d }
    else { year = at.year === undefined ? new Date().getFullYear() : Number(plain(cells[at.year])); month = monthNumber(cells[at.month]); day = Number(plain(cells[at.day])) }
    const valid = month && year >= 2000 && year <= 2100 && day >= 1 && day === Math.floor(day) && day <= daysIn(year, month);
    return valid ? isoOf(year, month, day) : "";
  }

  finish() {
    const days = Array.from(this.days).sort();
    this.hasPeriod = !!this.from;
    if (!this.hasPeriod && days.length) { this.from = days[0]; this.to = days[days.length - 1] }
    this.dayList = days;
    this.taxed = this.kind !== "money" ? null : NO_TAX.test(plain(this.header[this.at.amount]).toLowerCase()) ? 0 : WITH_TAX.test(plain(this.header[this.at.amount]).toLowerCase()) ? 1 : 9;
    return this;
  }

  /** هل اليوم داخل ما يغطيه الملف؟ بلا فترة في ذيله: أيامه الموجودة فيه فقط */
  covers(iso) { return this.hasPeriod ? iso >= this.from && iso <= this.to : this.days.has(iso) }
}

/** File ← تقرير مقروء، أو null لو لا ورقة فيه بأعمدة معروفة */
export async function readReport(file, onProgress) {
  let found = null;
  await eachRow(file, () => { const report = new Report(); return { row: cells => report.row(cells), accept: () => { if (report.kind) found = report.finish(); return !!report.kind } } }, onProgress);
  return found;
}

/* ───────────── المراجعة قبل الحفظ ───────────── */

export const FILE_NAMES = { stock: "ملف الكميات", sales: "ملف المبيعات بالتاريخ", buys: "ملف المشتريات", money: "ملف المبيعات بالريال" };
const CHECKED = { stock: ["sold", "on"], sales: ["sold"], buys: ["received"], money: ["amount"] };
const count = n => Math.round(n * 100) / 100;

/** سبب رفض الملف، أو "" لو سليم. ملف ناقص أو أرقامه لا تساوي إجماليه لا يُحفظ أبداً */
export function rejectReason(report) {
  if (!report) return "لم نتعرّف على أعمدة هذا الملف.";
  const name = FILE_NAMES[report.kind];
  if (report.badNumbers) return `في ${name} ${report.badNumbers} خانة ليست رقماً. أعد تنزيل التقرير من Power BI.`;
  if (report.cut) return `${name} مقطوع: Power BI يقف عند 150 ألف سطر. نزّله على فترات أقصر وارفعها كلها.`;
  if (!report.rows) return `${name} ليس فيه أي سطر.`;
  for (const field of CHECKED[report.kind]) {
    if (report.total[field] === undefined) continue;
    if (Math.abs(report.total[field] - report.sum[field]) > Math.max(1, Math.abs(report.total[field]) * 1e-6)) return `مجموع السطور في ${name} (${count(report.sum[field])}) لا يساوي سطر الإجمالي (${count(report.total[field])}). أعد تنزيل التقرير.`;
  }
  return "";
}

/* ───────────── صيغ الحفظ ───────────── */

/** لقطة الرصيد. أسماء الأصناف المحفوظة تبقى لو الملف بلا أسماء */
export function snapshotOf(report, savedNames) {
  const names = {}, received = [], trusted = report.receivedCodes.size >= 20;    // عمود المستلم قد يكون فارغاً إلا من كود أو اثنين
  report.skus.items.forEach(([code]) => { const name = report.names[code] || (savedNames || {})[code]; if (name) names[code] = name });
  if (trusted) report.received.forEach((qty, key) => { if (qty) received.push(Math.floor(key / 1000), key % 1000, qty) });
  return {
    nm: names, st: report.stores.items, vn: report.vendors.items, k: report.skus.items, rv: 1, vs: report.secondVendor,
    rc: trusted ? received : undefined, r: Array.from(report.stock, ([sku, line]) => [sku].concat(line))
  };
}

export const monthsOf = report => report.hasPeriod ? between(report.from.slice(0, 7), report.to.slice(0, 7)) : Object.keys(report.months).sort();
function between(first, last) {
  const list = [];
  for (let ym = first; ym <= last; ym = nextIso(ym + "-01", 32).slice(0, 7)) list.push(ym);
  return list;
}

/**
 * شهر محفوظ + ملف جديد ← الشهر بعد الدمج.
 * ملف المبيعات يبدّل المبيعات فقط، وملف المشتريات يبدّل المستلم فقط، وكلاهما في أيامه ومخازنه وحدها.
 */
export function mergeMonth(saved, report, ym) {
  const slot = report.kind === "sales" ? 3 : 4, stores = new List(), skus = new List(), rows = new Map(), inFile = new Set(report.stores.items);
  const add = (sku, store, day, sold, received) => {
    if (!sold && !received) return;
    const key = [skus.id(sku.slice(0, 3).join("\u0001"), sku.slice(0, 3)), stores.id(store, store), day].join("|"), row = rows.get(key) || [0, 0];
    row[0] += sold; row[1] += received; rows.set(key, row);
  };
  const old = saved || { st: [], k: [], r: [] };
  for (let i = 0; i + 4 < old.r.length; i += 5) {
    const store = old.st[old.r[i + 1]], day = old.r[i + 2], replaced = inFile.has(store) && report.covers(ym + "-" + two(day));
    add(old.k[old.r[i]], store, day, replaced && slot === 3 ? 0 : old.r[i + 3], replaced && slot === 4 ? 0 : old.r[i + 4]);
  }
  (report.months[ym] || []).forEach(([sku, store, day, qty]) => add(report.skus.items[sku], report.stores.items[store], day, slot === 3 ? qty : 0, slot === 4 ? qty : 0));
  const flat = [];
  rows.forEach((row, key) => { if (row[0] || row[1]) flat.push(...key.split("|").map(Number), row[0], row[1]) });
  return { st: stores.items, k: skus.items, r: flat };
}

/** بيانات الشهر في الفهرس: مجاميعه والأيام التي يغطيها كل نوع */
export function monthInfo(pack, report, ym, before, parts, now) {
  const last = daysIn(+ym.slice(0, 4), +ym.slice(5)), mine = report.dayList.filter(day => day.slice(0, 7) === ym);
  const from = report.hasPeriod ? (report.from.slice(0, 7) === ym ? +report.from.slice(8) : 1) : mine.length ? +mine[0].slice(8) : 0;
  const to = report.hasPeriod ? (report.to.slice(0, 7) === ym ? +report.to.slice(8) : last) : mine.length ? +mine[mine.length - 1].slice(8) : 0;
  let sold = 0, received = 0, first = 0, end = 0;
  for (let i = 0; i + 4 < pack.r.length; i += 5) {
    sold += pack.r[i + 3]; received += pack.r[i + 4];
    if (pack.r[i + 3]) { const day = pack.r[i + 2]; if (!first || day < first) first = day; if (day > end) end = day }
  }
  const info = Object.assign({}, before, { n: pack.r.length / 5, parts, sold, dmin: first, dmax: end, at: now, cv: (before && before.cv) || [] });
  if (report.kind === "sales") info.cv = addRange(info.cv, from, to);
  else info.rv = addRange((before && before.rv) || [], from, to);
  if (info.rv) info.rq = received;
  return info;
}

/** يضيف مدى أيام إلى قائمة مديات، ويضم المتلاصق */
export function addRange(ranges, from, to) {
  const list = (ranges || []).filter(r => Array.isArray(r) && r.length === 2).map(r => r.slice());
  if (from && to) list.push([from, to]);
  list.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const range of list) {
    const prev = out[out.length - 1];
    if (prev && range[0] <= prev[1] + 1) prev[1] = Math.max(prev[1], range[1]);
    else out.push(range);
  }
  return out;
}

/* ───────────── المبيعات بالريال: مستند لكل سنة ───────────── */

const cents = n => Math.round(n * 100) / 100;

/** سنة محفوظة + ملف جديد ← السنة بعد الدمج: { pack, info } */
export function mergeMoneyYear(saved, report, year, before, now) {
  const stores = new List(), cells = new Map(), kept = new Set(), added = new Set();
  const add = (store, monthDay, amount) => { const key = monthDay * 1000 + stores.id(store, store); cells.set(key, (cells.get(key) || 0) + amount) };
  const old = saved || { st: [], r: [] };
  for (let i = 0; i + 2 < old.r.length; i += 3) {
    const md = old.r[i], iso = year + "-" + two(Math.floor(md / 100)) + "-" + two(md % 100);
    if (iso >= report.from && iso <= report.to) continue;
    add(old.st[old.r[i + 1]], md, old.r[i + 2]); kept.add(iso.slice(5, 7));
  }
  report.money.forEach(x => { if (x.day.slice(0, 4) === year && x.day >= report.from && x.day <= report.to) { add(x.store, +x.day.slice(5, 7) * 100 + +x.day.slice(8), x.amount); added.add(x.day.slice(5, 7)) } });
  const flat = [];
  let total = 0;
  Array.from(cells.keys()).sort((a, b) => a - b).forEach(key => { const amount = cents(cells.get(key)); total += amount; flat.push(Math.floor(key / 1000), key % 1000, amount) });

  // أساس الضريبة لكل شهر: 0 بلا ضريبة، 1 شامل، 2 مختلط، 9 غير معروف
  const was = before || {}, tax = Object.assign({}, was.tx);
  added.forEach(month => { const old0 = tax[month] == null ? 0 : tax[month]; tax[month] = !kept.has(month) || old0 === report.taxed ? report.taxed : 2 });
  const from = report.from > year + "-01-01" ? report.from : year + "-01-01", to = report.to < year + "-12-31" ? report.to : year + "-12-31";
  return { pack: { y: +year, st: stores.items, r: flat }, info: { n: flat.length / 3, tot: cents(total), cv: addDates(was.cv, from, to), tx: tax, at: now } };
}

function addDates(ranges, from, to) {
  const list = (ranges || []).map(r => [String(r[0]), String(r[1])]).concat([[from, to]]).sort((a, b) => a[0] < b[0] ? -1 : 1), out = [];
  for (const range of list) {
    const prev = out[out.length - 1];
    if (prev && range[0] <= nextIso(prev[1], 1)) { if (range[1] > prev[1]) prev[1] = range[1] }
    else out.push(range);
  }
  return out.slice(0, 24);
}
