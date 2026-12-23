/*
  inv-buying.js — خطة الشراء للشركة كلها: متى ينفد كل صنف، ومتى نطلبه، وكم من كل مقاس. نقي.

  البيع المتوقع = بيع الفروع اليومي (نفس معدل النواقص) ، مع ما هدأ منه، × موسم نوعه في العام الماضي.
  المطلوب = ما يكفي من اليوم حتى وصول البضاعة ثم مدة التغطية − كل رصيد الشركة وما في الطريق. ولا يقل عمّا ينقص الفروع الآن ولا مصدر له.
  النظام لا يسجل مدة وصول المورد ولا التكلفة، فالمدة تُكتب في القواعد، والميزانية لا تُحسب.
*/

import { monthOf } from "./inv-model.js";
import { lastFullDay, needsOf, planOf } from "./inv-query.js";
import { MONTH } from "./inv-rules.js";

const YEAR = 364;                                 // نفس يوم الأسبوع من العام الماضي
const WHOLE = 0.8;                                // أيام العام الماضي التي وصلت بياناتها: أقل من هذا لا يُبنى عليه موسم
const SAMPLE = 200, LOW = 0.4, HIGH = 2.5;        // نوع بيعه أقل من هذا لا يُحكم على موسمه، والتغيّر محدود حتى لا يقود عرض استثنائي الشراء
const SOON = 30;
export const SLOW_MONTH = 5;                       // صنف يبيع أقل من هذا في الشهر من الشركة كلها لا يستحق أمر شراء

export const URGENCY = [
  { id: "now", text: "اطلبه الآن", about: "ينفد قبل أن تصل بضاعة جديدة" },
  { id: "soon", text: "خلال شهر", about: "موعد طلبه خلال 30 يوماً" },
  { id: "sizes", text: "مقاسات ناقصة", about: "رصيد الصنف كافٍ، لكن مقاسات منه نفدت" },
  { id: "later", text: "لاحقاً", about: "رصيده لا يغطي المدة كلها، وموعد طلبه بعد شهر أو أكثر" }
];

/** أيام العام الماضي التي يحتاجها حساب الموسم */
export function seasonDays(model, rules, horizon) {
  const last = lastFullDay(model) - YEAR;
  return { from: last - rules.win + 1, base: last, to: last + Math.min(horizon, YEAR) };
}

/** مقاس نفد من فرع من فترة محسوب ببيعه من أول السنة. لا يُشترى بهذا العدد لو هدأ بيع اللون في الشركة كلها منذ ذلك الوقت: 1 = كما كان */
function stillAsked(shelf, { sku, to }) {
  if (shelf.recentOf(sku, to) > 0) return 1;
  const pair = shelf.model.sku.pair[sku], year = shelf.sizesOf[pair].reduce((sum, size) => sum + shelf.soldAll[size], 0) / shelf.yearDays, { days, fade } = shelf.paces, code = shelf.model.sku.code[sku];
  return year > 0 ? Math.min(1, shelf.recentAll[pair] / days[code] * fade[code] / year) : 1;
}

const kindOf = info => (info ? info.dept : -1) + "|" + (info ? info.cls : -1);

/**
 * كم يزيد بيع كل نوع أو يقل في المدة القادمة عن المعدل الحالي، كما حدث العام الماضي.
 * النوع = القسم والفئة (ملابس، صدريات). نوع بيعه قليل يأخذ حركة قسمه. of(كود) ← معامل
 */
export function seasonFactors(model, rules, horizon) {
  return model.memo("season:" + rules.win + ":" + horizon, () => {
    const { from, base, to } = seasonDays(model, rules, horizon), loaded = model.loaded.sales || {}, days = { before: 0, ahead: 0 }, sums = new Map();
    for (let day = from; day <= to; day++) if (loaded[monthOf(day)]) days[day <= base ? "before" : "ahead"]++;
    if (days.before < rules.win * WHOLE || days.ahead < (to - base) * WHOLE) return { known: false, of: () => 1 };
    const add = (key, side, qty) => { const sum = sums.get(key) || { before: 0, ahead: 0 }; sum[side] += qty; sums.set(key, sum) };
    for (const c of model.tables.sales) {
      if (!c.n || c.last < from || c.first > to) continue;
      for (let i = 0; i < c.n; i++) {
        if (c.day[i] < from || c.day[i] > to) continue;
        const info = model.info[model.sku.code[c.sku[i]]], side = c.day[i] <= base ? "before" : "ahead";
        add(kindOf(info), side, c.qty[i]); add(info ? info.dept : -1, side, c.qty[i]);
      }
    }
    const factor = key => { const sum = sums.get(key); return sum && sum.before >= SAMPLE ? Math.max(LOW, Math.min(HIGH, Math.max(0, sum.ahead) / days.ahead / (sum.before / days.before))) : 0 };
    return { known: true, of: code => { const info = model.info[code]; return factor(kindOf(info)) || factor(info ? info.dept : -1) || 1 } };
  });
}

/**
 * توقّع كل كود: { code, vendor, rate المتوقع يومياً, factor الموسم, on, days, ends, orderBy, sizeBy موعد أول مقاس ينفد, late فات موعده, urgency, qty, short ينقص الفروع الآن, ordered مطلوب بالفعل من المورد, sizes: [{ sku, on, rate, qty, short }] }
 * all = كل ما يُباع، وlist = ما يحتاج شراء مرتباً بالأقرب موعداً.
 */
export function buyingPlan(model, rules, lead, stock) {
  return model.memo("buying:" + JSON.stringify([rules, lead, stock]), () => {
    const horizon = lead + stock, season = seasonFactors(model, rules, horizon), { shelf } = planOf(model, rules), today = model.today, all = new Map(), short = new Map(), way = new Map();
    needsOf(model, rules).forEach(need => { if (need.buy) short.set(need.sku, (short.get(need.sku) || 0) + need.buy * stillAsked(shelf, need)) });
    short.forEach((qty, sku) => short.set(sku, Math.round(qty)));
    for (const c of model.tables.way) for (let i = 0; i < c.n; i++) if (c.day[i] >= today - rules.stale) way.set(c.sku[i], (way.get(c.sku[i]) || 0) + c.qty[i]);

    for (let sku = 0; sku < shelf.count; sku++) {
      if (!shelf.active(sku)) continue;
      const code = model.sku.code[sku], lack = short.get(sku) || 0, ordered = model.ordered.get(sku) || 0;
      // المعدل من البيع الفعلي وحده. مقاس نفد من فرع من فترة يدخل في «الناقص» (lack) لا في سرعة بيع الشركة
      let rate = 0, on = way.get(sku) || 0;
      for (const place of shelf.branches) { if (shelf.recentOf(sku, place) > 0) rate += shelf.pace(sku, place); on += shelf.stock(sku, place) }
      if (shelf.warehouse >= 0) on += shelf.stock(sku, shelf.warehouse);
      if (!all.has(code)) all.set(code, { code, factor: season.of(code), rate: 0, on: 0, qty: 0, short: 0, ordered: 0, sizes: [] });
      const item = all.get(code), daily = rate * item.factor, qty = Math.max(0, Math.max(lack, Math.round(daily * horizon - on)) - ordered);
      item.rate += daily; item.on += on; item.qty += qty; item.short += lack; item.ordered += ordered;
      if (daily > 0 || on > 0) item.sizes.push({ sku, on, rate: daily, qty, short: lack });
    }
    all.forEach((item, code) => {
      if (!(item.rate > 0)) { all.delete(code); return }
      item.vendor = model.vendorOf(code); item.days = item.on / item.rate; item.ends = Math.floor(today + item.days); item.orderBy = item.ends - lead;
      /* رصيد الصنف كافٍ لا يعني أن مقاساته كلها كافية: أقرب موعد طلب لمقاس يُباع منه قطعة في الشهر على الأقل */
      const due = item.sizes.filter(size => size.qty > 0 && size.rate * MONTH >= 1).map(size => Math.floor(today + size.on / size.rate) - lead);
      item.sizeBy = due.length ? Math.min(...due) : null; item.late = item.sizeBy !== null && item.sizeBy <= today;
      item.urgency = item.rate * horizon <= item.on ? "sizes" : item.orderBy <= today ? "now" : item.orderBy <= today + SOON ? "soon" : "later";
    });
    const rank = { now: 0, soon: 1, sizes: 2, later: 3 }, list = Array.from(all.values()).filter(item => item.qty > 0 && item.rate * MONTH >= SLOW_MONTH);
    list.sort((a, b) => rank[a.urgency] - rank[b.urgency] || (a.urgency === "sizes" && b.late - a.late) || b.qty - a.qty);
    return { list, all, season, horizon };
  });
}

/** أول مقاسات تنفد */
export const firstToEnd = item => item.sizes.filter(size => size.rate > 0).sort((a, b) => a.on / a.rate - b.on / b.rate);
