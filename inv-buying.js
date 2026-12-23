/*
  inv-buying.js — خطة الشراء للشركة كلها: ماذا نطلب من كل مورد، ومتى، وكم من كل مقاس، ورأي ذيب في أي كمية. نقي.

  تُحسب يوماً بيوم: الرصيد ينقص بالبيع المتوقع، وما في الطريق يدخل يوم وصوله، حتى تصل البضاعة لو طُلبت اليوم، ثم مدة التغطية.
    البيع المتوقع = بيع الفروع اليومي (نفس معدل النواقص) × موسم الصنف في نفس الأيام من العام الماضي.
    المطلوب = بيع مدة التغطية بعد الوصول − ما بقي يوم الوصول. ولا يقل عمّا ينقص الفروع الآن ولا مصدر له.
  كل مورد بمدة وصوله الفعلية من أوامره التي وصلت، ومن لم يصل منه شيء يأخذ المدة العامة من القواعد.
  صنف يصل بعد أن يهدأ موسمه لا يُطلب (urgency = after).
*/

import { monthOf, monthsBetween, toDay, toIso } from "./inv-model.js";
import { lastFullDay, needsOf, planOf } from "./inv-query.js";
import { MONTH, salePaces } from "./inv-rules.js";

const YEAR = 364;                                 // نفس يوم الأسبوع من العام الماضي
const FAR = 540;                                  // أبعد يوم نتوقعه
const OWN = 100, KIND = 200;                      // أقل بيع يُحكم به على موسم الصنف نفسه، وعلى موسم نوعه
const TOP = 2;                                    // عرض استثنائي العام الماضي لا يقود الشراء
const AFTER = 0.35;                               // يصل بعد موسمه: يبيع بعد وصوله أقل من هذا من بيعه الآن
const NEAR = 0.95;                                // ما ينقصه أقل من 5% رصيده كافٍ
const ORDER_AGE = 120;                            // أمر أقدم من هذا في النظام لم يعد ينتظره أحد
const LATE_ORDER = 60;                            // أمر تأخر عن موعده أكثر من هذا لا يُعتمد على وصوله
export const SOON = 30, SLOW_MONTH = 5;           // صنف يبيع أقل من 5 في الشهر من الشركة كلها لا يستحق أمر شراء

/* ───────────── الموسم ───────────── */

const seasonWindow = (model, rules, horizon) => { const last = lastFullDay(model) - YEAR; return { from: last - rules.win - 3, to: last + Math.min(horizon, YEAR) + 3 } };

/** شهور المبيعات التي تحتاجها الخطة: موسم العام الماضي، وما استُلم من أوامر النظام الأخيرة */
export function monthsFor(model, rules, horizon) {
  const { from, to } = seasonWindow(model, rules, horizon), now = monthOf(model.today);
  return monthsBetween(from, to).concat(monthsBetween(model.today - ORDER_AGE, model.today)).filter((ym, i, all) => ym <= now && all.indexOf(ym) === i);
}

/**
 * of(كود) ← (يوم) ← كم يبيع في ذلك اليوم مقارنةً بمعدله الآن. 1 = كما هو.
 * الصنف نفسه لو باع العام الماضي ما يكفي للحكم، وإلا نوعه (القسم والفئة): الثرمل شتوي ونوعه يُباع طول السنة.
 * يوم لم تصل مبيعاته يأخذ متوسط السنة.
 */
function seasonOf(model, rules, horizon) {
  const { sku, info, warehouseId: wh } = model, last = lastFullDay(model), { from, to } = seasonWindow(model, rules, horizon), loaded = model.loaded.sales || {}, days = new Map(), year = new Map();
  const known = day => ((day >= from && day <= to) || (day > last - rules.win && day <= last)) && !!loaded[monthOf(day)], kind = code => { const i = info[code]; return (i ? i.dept : -1) + "|" + (i ? i.cls : -1) };
  const newYear = toDay(toIso(model.today).slice(0, 4) + "-01-01"); let rest = 0;
  for (let day = newYear; day <= last; day++) if (!known(day)) rest++;
  for (const c of model.tables.sales) for (let i = 0; i < c.n; i++) {
    if (c.place[i] === wh || !known(c.day[i])) continue;
    const code = sku.code[c.sku[i]];
    for (const key of [kind(code), code]) {
      if (!days.has(key)) days.set(key, new Map());
      const mine = days.get(key); mine.set(c.day[i], (mine.get(c.day[i]) || 0) + c.qty[i]);
      if (c.day[i] >= newYear) year.set(key, (year.get(key) || 0) - c.qty[i]);
    }
  }
  for (const c of model.tables.stock) for (let i = 0; i < c.n; i++) if (c.place[i] !== wh) { const code = sku.code[c.sku[i]]; for (const key of [kind(code), code]) year.set(key, (year.get(key) || 0) + c.ytd[i]) }
  const at = (key, day) => known(day) ? (days.get(key) && days.get(key).get(day)) || 0 : rest ? Math.max(0, year.get(key) || 0) / rest : null;
  const paces = salePaces(model, rules), weeks = new Map();
  const week = (key, day) => {                                              // متوسط أسبوع حول اليوم: يوم جمعة واحد لا يقود التوقع
    if (!weeks.has(key)) weeks.set(key, new Map());
    const mine = weeks.get(key); if (mine.has(day)) return mine.get(day);
    let sum = 0, n = 0; for (let d = day - 3; d <= day + 3; d++) { const v = at(key, d); if (v !== null) { sum += v; n++ } }
    const out = n ? Math.max(0, sum / n) : null; mine.set(day, out); return out;
  };
  return code => {
    const span = Math.max(14, Math.min(rules.win, Math.round(paces.days[code]) || rules.win)), then = key => { let sum = 0; for (let day = last - YEAR - span + 1; day <= last - YEAR; day++) if (known(day)) sum += at(key, day); return sum };
    const own = then(code), type = kind(code), key = own >= OWN ? code : type, base = own >= OWN ? own : then(type);
    if (base < (key === code ? OWN : KIND)) return () => 1;
    const daily = base / span;
    return day => { const v = week(key, day - YEAR); return v === null ? 1 : Math.min(TOP, v / daily) };
  };
}

/* ───────────── ما في الطريق من الموردين ───────────── */

/** ما استُلم من الموردين: مقاس ← [{ day, qty }] */
function receipts(model) {
  const got = new Map();
  for (const c of model.tables.buys) for (let i = 0; i < c.n; i++) if (c.qty[i] > 0) { if (!got.has(c.sku[i])) got.set(c.sku[i], []); got.get(c.sku[i]).push({ day: c.day[i], qty: c.qty[i] }) }
  return got;
}
/** ما بقي من كمية بعد خصم ما استُلم منها منذ يوم. ما خُصم لا يُخصم مرة أخرى من أمر آخر */
function notReceived(got, sku, qty, since) {
  (got.get(sku) || []).forEach(slip => { if (slip.day >= since && qty > 0) { const take = Math.min(qty, slip.qty); qty -= take; slip.qty -= take } });
  return qty;
}

/** المطلوب في أوامر النظام بعد خصم ما استُلم من نفس المقاس بسند: أوامر كثيرة تُستلم ولا تُقفل */
function systemOrders(model) {
  const got = receipts(model), left = new Map();
  model.ordered.filter(order => model.today - order.day <= ORDER_AGE).sort((a, b) => a.day - b.day).forEach(order => {
    const qty = notReceived(got, order.sku, order.qty, order.day);
    if (qty > 0) left.set(order.sku, (left.get(order.sku) || 0) + qty);
  });
  return left;
}

/** أوامر المنصة المفتوحة: [{ no, day موعد الوصول أو null, from يوم الأمر, stored يوم الاستلام المبدئي أو null, lines: [{ c, cl, z, q }] }] ← ما يصل من كل مقاس ومتى، وما لا يمكن الاعتماد عليه */
function platformOrders(model, rules, orders) {
  const way = new Map(), got = receipts(model), seen = { orders: 0, pieces: 0, blank: 0, late: 0 };
  orders.forEach(order => {
    const due = order.day === null ? order.from + rules.lead : order.day;
    if (model.today - due > LATE_ORDER) { seen.late++; return }
    let known = 0, waiting = 0;
    order.lines.forEach(line => {
      const sku = model.findSku(line.c, line.cl, line.z); if (sku < 0) return;
      const q = order.stored === null ? line.q : notReceived(got, sku, line.q, order.stored - 3);      // وصل المستودع: ما سُجّل له سند دخل الرصيد بالفعل
      known++;
      if (q > 0) { waiting++; if (!way.has(sku)) way.set(sku, []); way.get(sku).push({ day: Math.max(model.today + 1, due), qty: q }); seen.pieces += q }
    });
    if (waiting) seen.orders++; else if (!known) seen.blank++;
  });
  return { way, seen };
}

/* ───────────── الخطة ───────────── */

/** مقاس نفد من فرع من فترة محسوب ببيعه من أول السنة. لا يُشترى بهذا العدد لو هدأ بيع اللون في الشركة كلها منذ ذلك الوقت: 1 = كما كان */
function stillAsked(shelf, { sku, to }) {
  if (shelf.recentOf(sku, to) > 0) return 1;
  const pair = shelf.model.sku.pair[sku], year = shelf.sizesOf[pair].reduce((sum, size) => sum + shelf.soldAll[size], 0) / shelf.yearDays, { days, fade } = shelf.paces, code = shelf.model.sku.code[sku];
  return year > 0 ? Math.min(1, shelf.recentAll[pair] / days[code] * fade[code] / year) : 1;
}

/** رصيد الشركة من كل صنف يُباع، وسرعة بيعه، وما ينقص الفروع منه ولا مصدر له */
function sellers(model, rules) {
  const { shelf } = planOf(model, rules), all = new Map(), short = new Map(), way = new Map();
  needsOf(model, rules).forEach(need => { if (need.buy) short.set(need.sku, (short.get(need.sku) || 0) + need.buy * stillAsked(shelf, need)) });
  for (const c of model.tables.way) for (let i = 0; i < c.n; i++) if (c.day[i] >= model.today - rules.stale) way.set(c.sku[i], (way.get(c.sku[i]) || 0) + c.qty[i]);
  for (let sku = 0; sku < shelf.count; sku++) {
    if (!shelf.active(sku)) continue;
    // المعدل من البيع الفعلي وحده. مقاس نفد من فرع من فترة يدخل في «الناقص» (short) لا في سرعة بيع الشركة
    let rate = 0, on = way.get(sku) || 0;
    for (const place of shelf.branches) { if (shelf.recentOf(sku, place) > 0) rate += shelf.pace(sku, place); on += shelf.stock(sku, place) }
    if (shelf.warehouse >= 0) on += shelf.stock(sku, shelf.warehouse);
    const code = model.sku.code[sku], lack = Math.round(short.get(sku) || 0);
    if (!all.has(code)) all.set(code, []);
    if (rate > 0 || on > 0 || lack > 0) all.get(code).push({ sku, on, rate, short: lack });
  }
  return all;
}

const total = (list, field) => list.reduce((sum, x) => sum + x[field], 0);

/**
 * stock = ما نشتريه يكفي كم يوماً · leadOf(مورد) ← { days, n عدد الأوامر التي حُسبت منها } أو null · orders = أوامر المنصة المفتوحة · horizon = مدى الموسم المحمّل
 * ← { list ما يحتاج شراء، all كل ما يُباع, seen ما في الطريق من المنصة, stock, today, leadOf, opinion(كود، كمية), similar(كود جديد) }
 * العنصر: { code, vendor, lead, known, on, coming, rate, days, factor, ends, orderBy, late مقاس ينفد قبل الوصول, urgency, qty, short, sizes: [{ sku, on, rate, coming, left, need, qty, short, out }] }
 */
export function buyingPlan(model, rules, { stock, leadOf, orders, horizon }) {
  const { today } = model, season = seasonOf(model, rules, horizon), system = systemOrders(model), { way, seen } = platformOrders(model, rules, orders || []), all = new Map();
  /* نفس الأمر قد يُكتب في المنصة وفي النظام: لا يُحسب مرتين، والزائد في النظام يصل في المدة العامة */
  system.forEach((qty, sku) => { const more = qty - total(way.get(sku) || [], "qty"); if (more > 0) { if (!way.has(sku)) way.set(sku, []); way.get(sku).push({ day: today + rules.lead, qty: more }) } });
  const leadFor = vendor => (leadOf && leadOf(vendor)) || { days: rules.lead, n: 0 };

  sellers(model, rules).forEach((sizes, code) => {
    const rate = total(sizes, "rate");
    if (!(rate > 0)) return;
    const vendor = model.vendorOf(code), { days: lead, n: known } = leadFor(vendor), index = season(code), factor = [];
    for (let d = 0; d <= FAR; d++) factor.push(index(today + d));
    let now = 0, then = 0, want = 0; for (let d = 0; d < 14; d++) now += factor[d] / 14; for (let d = lead; d < lead + stock; d++) want += factor[d];
    then = want / stock;
    const after = now > 0 && then / now < AFTER;
    sizes.forEach(size => {
      const coming = way.get(size.sku) || []; let on = size.on; size.out = null;
      for (let d = 0; d < lead; d++) { coming.forEach(x => { if (x.day === today + d) on += x.qty }); on = Math.max(0, on - size.rate * factor[d]); if (on <= 0 && size.out === null && size.rate > 0) size.out = today + d }
      coming.forEach(x => { if (x.day >= today + lead && x.day < today + lead + stock) on += x.qty });
      size.coming = total(coming, "qty"); size.left = on; size.need = size.rate * want;
      size.qty = Math.max(0, Math.round(size.need - size.left), after ? 0 : size.short - size.coming);
    });
    const item = { code, vendor, lead, known, rate, factor, then, sizes, on: total(sizes, "on"), coming: total(sizes, "coming"), left: total(sizes, "left"), need: total(sizes, "need"), qty: total(sizes, "qty"), short: total(sizes, "short"), ends: null, orderBy: null };
    item.days = item.on / rate;
    let on = item.on + item.coming; for (let d = 0; d <= FAR; d++) { on -= rate * factor[d]; if (on <= 0) { item.ends = today + d; item.orderBy = item.ends - lead; break } }
    item.late = sizes.some(size => size.qty > 0 && size.out !== null && size.rate * MONTH >= 1);
    const due = item.orderBy !== null && item.orderBy <= today + SOON;
    item.urgency = after ? due ? "after" : "later" : item.left >= item.need * NEAR ? "sizes" : !due ? "later" : item.orderBy <= today ? "now" : "soon";
    all.set(code, item);
  });

  const rank = { now: 0, soon: 1, sizes: 2, later: 3, after: 4 };
  const list = Array.from(all.values()).filter(item => (item.qty > 0 || item.urgency === "after") && item.rate * MONTH >= SLOW_MONTH).sort((a, b) => rank[a.urgency] - rank[b.urgency] || (a.urgency === "sizes" && b.late - a.late) || b.qty - a.qty || b.on - a.on);
  return { list, all, seen, stock, today, leadFor, opinion: (code, qty) => opinionOf(all.get(code), qty, stock, today), similar: text => similarTo(model, text) };
}

/** رأي ذيب في كمية: id = fit مناسبة، little قليلة، much كبيرة، have الرصيد يكفي، after تصل بعد الموسم. lasts = أيام تكفيها بعد وصولها، null = أبعد مما نتوقعه */
function opinionOf(item, qty, stock, today) {
  if (!item) return null;
  let on = item.left + qty, lasts = null;
  for (let d = item.lead; d <= FAR; d++) { on -= item.rate * item.factor[d]; if (on <= 0) { lasts = d - item.lead; break } }
  const asked = Math.max(item.qty, 0), id = item.urgency === "after" && qty > asked * 1.2 + 12 ? "after" : item.left >= item.need * NEAR && qty > asked * 1.2 + 12 ? "have" : lasts === null || lasts > Math.max(150, stock * 2.5) ? "much" : lasts < Math.min(30, stock) ? "little" : "fit";
  return { id, lasts, arrives: today + item.lead };
}

const TRIAL = 45;
/** صنف جديد: أقرب صنف من عائلته (أول ثلاثة أرقام من الكود) كان جديداً يوم وصوله، وماذا باع في أول 45 يوماً. لا قريب = null */
function similarTo(model, text) {
  const head = String(text || "").trim().toUpperCase().slice(0, 3), { sku, codes } = model, first = new Map(), last = lastFullDay(model), family = code => String(codes.list[code]).toUpperCase().slice(0, 3) === head;
  if (head.length < 3) return null;
  for (const c of model.tables.buys) for (let i = 0; i < c.n; i++) { const code = sku.code[c.sku[i]]; if (c.qty[i] > 0 && family(code) && !(first.get(code) <= c.day[i])) first.set(code, c.day[i]) }
  const facts = new Map(); first.forEach((day, code) => { if (last - day + 1 >= TRIAL) facts.set(code, { code, day, got: 0, sold: 0, before: 0 }) });
  for (const c of model.tables.buys) for (let i = 0; i < c.n; i++) { const f = facts.get(sku.code[c.sku[i]]); if (f && c.day[i] < f.day + TRIAL) f.got += c.qty[i] }
  for (const c of model.tables.sales) for (let i = 0; i < c.n; i++) { const f = facts.get(sku.code[c.sku[i]]); if (!f || c.place[i] === model.warehouseId) continue; if (c.day[i] < f.day) f.before += c.qty[i]; else if (c.day[i] < f.day + TRIAL) f.sold += c.qty[i] }
  return Array.from(facts.values()).filter(f => f.before < f.got * 0.05 && f.sold > 0).sort((a, b) => b.sold - a.sold)[0] || null;
}

/* ───────────── ربط مورد المنصة بمورد النظام ───────────── */

const plain = text => String(text || "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^a-z0-9\u0621-\u064a]/g, "");

/**
 * suppliers = [{ id, name, days, n, codes: { كود: قطع } }] ← مورد النظام ← مورد المنصة.
 * بالاسم أولاً، وإلا بالأصناف: من اشترينا منه أكثر من أصناف هذا المورد. أول أمر يُحفظ لمورد يربطه وحده.
 */
export function linkSuppliers(model, suppliers) {
  const links = new Map(), best = new Map(), byName = new Map(suppliers.filter(s => plain(s.name)).map(s => [plain(s.name), s]));
  suppliers.forEach(s => { const mine = new Map(); for (const text in s.codes) { const code = model.codes.find(text), vendor = code < 0 ? -1 : model.vendorOf(code); if (vendor >= 0) mine.set(vendor, (mine.get(vendor) || 0) + s.codes[text]) } mine.forEach((qty, vendor) => { if (!best.has(vendor) || best.get(vendor).qty < qty) best.set(vendor, { qty, s }) }) });
  model.vendors.list.forEach((name, vendor) => { const s = byName.get(plain(name)) || (best.get(vendor) || {}).s; if (s) links.set(vendor, s) });
  return links;
}
