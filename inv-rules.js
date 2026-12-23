/*
  inv-rules.js — قواعد التزويد: ماذا ينقص كل فرع، ومن أين يُغطّى. نقي.

  القاعدة بجملة واحدة: كل فرع يحتاج ما يكفيه 30 يوماً من كل مقاس يبيعه؛ المستودع يرسل ما عنده،
  والباقي يأتي من الفروع التي عندها أكثر مما تبيعه في 60 يوماً، وما لا مصدر له يحتاج شراء.

  المعدل اليومي لمقاس في فرع = بيع اللون في الفرع آخر 56 يوماً ÷ 56 × نصيب هذا المقاس من بيع اللون هذه السنة.
  صنف نزل حديثاً: ÷ أيام بيعه الفعلية (salePaces).
*/

import { toDay, toIso } from "./inv-model.js";

/** القواعد التي يغيّرها المالك من الإعدادات: [الأصل، أقل، أكثر] */
export const RULE_LIMITS = {
  win: [56, 14, 180],     // أيام حساب المعدل
  cov: [30, 3, 120],      // ما يُرسل يكفي هذا العدد من الأيام على الأقل
  hi: [60, 7, 365],       // ما يحتفظ به الفرع المُرسِل من أيام بيعه
  safe: [3, 0, 30],       // أيام أمان تُضاف لدورة الفرع
  stale: [14, 3, 90],     // سند أو طلب أقدم من هذا لا يُنتظر وصوله
  lead: [30, 1, 180],     // من طلب البضاعة من المورد حتى وصولها
  stock: [60, 15, 365]    // ما يُشترى يكفي الشركة هذا العدد من الأيام بعد وصوله
};

const MIN_TARGET = 2;     // أقل رصيد مستهدف لمقاس يُباع
export const KEEP_PIECES = 3; // أقل ما يبقى عند الفرع المُرسِل
const GONE_SOLD = 3;      // «نفد من فترة»: باع هذا العدد هذه السنة ثم توقف لأنه نفد
const FADE_DAYS = 28, FADE_SAMPLE = 20;  // بيع هدأ: يُقاس على آخر أربعة أسابيع لصنف باع هذا العدد على الأقل
const LAUNCH_DAYS = 90, LAUNCH_LEAST = 14;   // صنف أُضيف خلالها يُقسم بيعه على أيام بيعه الفعلية (14 على الأقل)، لا على نافذة لم يكن موجوداً في أولها
const SHARE_SAMPLE = 3;   // أقل بيع في الفرع حتى يُعتمد توزيع مقاساته هو

export const DEAD_DAYS = 60;     // راكد: لم يُبع خلالها
export const NEW_DAYS = 30;      // وصل خلالها: يأخذ وقته قبل أن يُسمّى راكداً
export const MONTH = 30;
export const OLD_SLIP = 60;      // سند مر عليه أكثر من هذا بلا استلام ليس بضاعة في الطريق: معلّق في النظام ويحتاج إقفالاً

export function readRules(settings) {
  const saved = ((settings && settings.ov) || []).find(o => o && o.t === "nd") || {}, rules = {};
  for (const name in RULE_LIMITS) {
    const [base, low, high] = RULE_LIMITS[name], value = saved[name] === undefined || saved[name] === "" ? base : Math.round(+saved[name]);
    rules[name] = Math.max(low, Math.min(high, isFinite(value) ? value : base));
  }
  return rules;
}

const above0 = n => n > 0 ? n : 0;

/**
 * سرعة بيع كل كود، وهي واحدة في كل الصفحات:
 *   days = الأيام التي يُقسم عليها بيع النافذة: النافذة كلها، أو أيام البيع الفعلية لصنف نزل خلالها
 *   fade = ما بقي من السرعة لصنف هدأ بيعه في آخر أربعة أسابيع (1 = كما هي، ولا يزيد عنها)
 * البيع اليومي = بيع النافذة ÷ days × fade
 */
export function salePaces(model, rules) {
  return model.memo("paces:" + rules.win, () => {
    const { win } = rules, last = lastDayOf(model, model.today), size = model.codes.size, codeOf = model.sku.code, wh = model.warehouseId;
    const sold = new Float64Array(size), late = new Float64Array(size), first = new Float64Array(size).fill(Infinity), days = new Float64Array(size).fill(win), fade = new Float64Array(size).fill(1);
    for (const c of model.tables.sales) for (let i = 0; i < c.n; i++) {
      const age = last - c.day[i], code = codeOf[c.sku[i]];
      if (age < 0 || age >= win || c.place[i] === wh) continue;
      sold[code] += c.qty[i];
      if (age < FADE_DAYS) late[code] += c.qty[i];
      if (c.qty[i] > 0 && c.day[i] < first[code]) first[code] = c.day[i];
    }
    for (let code = 0; code < size; code++) {
      if (sold[code] < FADE_SAMPLE) continue;
      const created = (model.info[code] || {}).created;
      if (created && last - toDay(created.slice(0, 10)) < LAUNCH_DAYS) days[code] = Math.min(win, Math.max(LAUNCH_LEAST, last - first[code] + 1));
      if (days[code] > FADE_DAYS) fade[code] = Math.min(1, above0(late[code]) / FADE_DAYS / (sold[code] / days[code]));
    }
    return { days, fade };
  });
}

/** آخر يوم كامل المبيعات. بلا مبيعات محمّلة: أمس */
export const lastDayOf = (model, today) => model.lastDay < 0 ? today - 1 : Math.min(model.lastDay, today - 1);

/**
 * صورة كثيفة للمخزون: خانة لكل (صنف × مخزن)، فالقراءة بالرقم مباشرة.
 * requests = طلبات المنصة المفتوحة: [{ sku, to, from, qty }]
 */
class Shelf {
  constructor(model, rules, requests, today) {
    this.model = model;
    this.rules = rules;
    this.today = today;
    this.width = model.places.length;
    this.count = model.skuText.length;
    this.branches = model.branchIds;
    this.warehouse = model.warehouseId;
    this.lastDay = lastDayOf(model, today);
    this.paces = salePaces(model, rules);
    this.readStock();
    this.fillEarlyYear();
    this.readSales();
    this.readIncoming(requests || []);
  }

  at(sku, place) { return sku * this.width + place }

  readStock() {
    const cells = this.count * this.width;
    this.on = new Float64Array(cells); this.ytd = new Float64Array(cells);
    this.known = new Uint8Array(this.count);          // له سطر في لقطة الرصيد
    for (const c of this.model.tables.stock) {
      for (let i = 0; i < c.n; i++) {
        const k = this.at(c.sku[i], c.place[i]);
        this.on[k] += c.on[i]; this.ytd[k] += c.ytd[i]; this.known[c.sku[i]] = 1;
      }
    }
    const pairs = this.model.pair.code.length;
    this.sizesOf = Array.from({ length: pairs }, () => []);
    this.soldAll = new Float64Array(this.count);      // بيع كل الفروع للصنف هذه السنة
    for (let sku = 0; sku < this.count; sku++) {
      if (!this.known[sku]) continue;
      this.sizesOf[this.model.sku.pair[sku]].push(sku);
      for (const b of this.branches) this.soldAll[sku] += above0(this.ytd[this.at(sku, b)]);
    }
    const start = this.model.yearFrom || toIso(this.lastDay).slice(0, 4) + "-01-01";
    this.yearDays = Math.max(1, this.lastDay - toDay(start) + 1);
  }

  /**
   * أول السنة «المباع هذه السنة» في لقطة الرصيد أيام قليلة، فيضيع توزيع المقاسات وما كان الفرع يبيعه.
   * حتى تكتمل نافذة المعدل يُضاف إليه بيع أيام النافذة التي قبل بداية السنة.
   */
  fillEarlyYear() {
    if (this.yearDays >= this.rules.win) return;
    const first = this.lastDay - this.rules.win + 1, yearStart = this.lastDay - this.yearDays + 1, isBranch = new Set(this.branches);
    for (const c of this.model.tables.sales) {
      for (let i = 0; i < c.n; i++) {
        if (c.day[i] < first || c.day[i] >= yearStart) continue;
        this.ytd[this.at(c.sku[i], c.place[i])] += c.qty[i];
        if (this.known[c.sku[i]] && isBranch.has(c.place[i])) this.soldAll[c.sku[i]] += c.qty[i];
      }
    }
    this.yearDays = this.rules.win;
  }

  /** بيع كل لون في كل مخزن آخر win يوماً */
  readSales() {
    const pairs = this.model.pair.code.length, from = this.lastDay - this.rules.win + 1, pairOf = this.model.sku.pair;
    this.recent = new Float64Array(pairs * this.width);
    for (const c of this.model.tables.sales) {
      for (let i = 0; i < c.n; i++) if (c.day[i] >= from && c.day[i] <= this.lastDay) this.recent[pairOf[c.sku[i]] * this.width + c.place[i]] += c.qty[i];
    }
    this.recentAll = new Float64Array(pairs);
    for (let pair = 0; pair < pairs; pair++) for (const b of this.branches) this.recentAll[pair] += above0(this.recent[pair * this.width + b]);
  }

  /**
   * البيع اليومي المتوقع من الآن: المعدل مع ما هدأ منه.
   * صنف انتهى عرضه أو موسمه يبيع الآن أقل من متوسط النافذة: يدخل في البيع الضائع والشراء لا في كمية الإرسال.
   */
  pace(sku, place) { return this.rate(sku, place) * this.paces.fade[this.model.sku.code[sku]] }

  /**
   * القادم إلى كل فرع = الأكبر من: سندات النظام التي لم تُستلم، وطلبات المنصة المفتوحة.
   * الطلب نفسه يظهر في الاثنين بعد خروجه من المستودع، فالجمع يعدّه مرتين.
   */
  readIncoming(requests) {
    const oldest = this.today - this.rules.stale, slips = new Map(), asked = new Map();
    const add = (map, key, qty) => map.set(key, (map.get(key) || 0) + qty), route = (sku, from, to) => this.at(sku, to) * this.width + from, issued = new Map();
    this.leaving = new Map();                         // ما طُلب من كل مخزن ولم يخرج من رصيده بعد
    for (const c of this.model.tables.way) {
      for (let i = 0; i < c.n; i++) {
        if (c.day[i] < oldest) continue;
        add(slips, this.at(c.sku[i], c.place[i]), c.qty[i]);
        if (c.from[i] >= 0) add(issued, route(c.sku[i], c.from[i], c.place[i]), c.qty[i]);
      }
    }
    for (const r of requests) {
      add(asked, this.at(r.sku, r.to), r.qty);
      if (r.from >= 0 && !r.moving) add(this.leaving, this.at(r.sku, r.from), above0(r.qty - (issued.get(route(r.sku, r.from, r.to)) || 0)));
    }
    this.incoming = new Map(slips);
    asked.forEach((qty, key) => { if (qty > (this.incoming.get(key) || 0)) this.incoming.set(key, qty) });
  }

  stock(sku, place) { return above0(this.on[this.at(sku, place)]) }
  free(sku, place) { return above0(this.stock(sku, place) - (this.leaving.get(this.at(sku, place)) || 0)) }
  sold(sku, place) { return above0(this.ytd[this.at(sku, place)]) }
  arriving(sku, place) { return this.incoming.get(this.at(sku, place)) || 0 }
  recentOf(sku, place) { return this.recent[this.model.sku.pair[sku] * this.width + place] }

  /**
   * «نفد من فترة»: الفرع باع هذا المقاس هذه السنة ثم خلا من اللون كله، فتوقف بيعه لأنه غير موجود لا لأنه غير مطلوب،
   * والفروع الأخرى ما زالت تبيعه.
   */
  ranOut(sku, place) {
    if (this.on[this.at(sku, place)] > 0 || this.recentOf(sku, place) > 0 || this.sold(sku, place) < GONE_SOLD) return false;
    const pair = this.model.sku.pair[sku];
    let left = 0;
    for (const size of this.sizesOf[pair]) left += this.stock(size, place);
    return left <= 1 && this.recentAll[pair] - above0(this.recentOf(sku, place)) >= GONE_SOLD;
  }

  /** الفرع يبيع هذا المقاس، فنقصه يعني بيعاً ضائعاً */
  wanted(sku, place) {
    const recent = this.recentOf(sku, place);
    return (recent >= 1 && (this.ytd[this.at(sku, place)] > 0 || recent >= 2)) || this.ranOut(sku, place);
  }

  /** البيع اليومي المتوقع لمقاس في فرع */
  rate(sku, place) {
    const recent = above0(this.recentOf(sku, place));
    if (!recent) return this.ranOut(sku, place) ? this.sold(sku, place) / this.yearDays : 0;
    const sizes = this.sizesOf[this.model.sku.pair[sku]];
    let here = 0, all = 0;
    for (const size of sizes) { here += this.sold(size, place); all += this.soldAll[size] }
    const share = here >= SHARE_SAMPLE ? this.sold(sku, place) / here : all > 0 ? this.soldAll[sku] / all : 1 / sizes.length;
    return recent / this.paces.days[this.model.sku.code[sku]] * share;
  }

  /** ما يحتفظ به الفرع المُرسِل */
  keeps(sku, place) { return Math.max(KEEP_PIECES, Math.ceil(this.rate(sku, place) * this.rules.hi)) }

  active(sku) {
    const code = this.model.codes.list[this.model.sku.code[sku]];
    return this.known[sku] === 1 && !this.model.hidden.has(code.toUpperCase()) && this.model.isActive(code);
  }
}

/**
 * دورة التزويد لكل فرع من تحويلاته المستلمة آخر 110 أيام:
 * الأيام بين استلام واستلام (الوسيط، حتى 14) + مدة الوصول (90% من السندات، حتى 10) + أيام الأمان.
 */
export function supplyCycles(model, rules, today) {
  const byPlace = new Map(), oldest = today - 110;
  for (const c of model.tables.ins) {
    for (let i = 0; i < c.n; i++) {
      if (c.day[i] < oldest || c.sent[i] < 0) continue;
      let seen = byPlace.get(c.place[i]);
      if (!seen) { seen = { days: new Set(), waits: [] }; byPlace.set(c.place[i], seen) }
      seen.days.add(c.day[i]);
      seen.waits.push(Math.max(0, c.day[i] - c.sent[i]));
    }
  }
  const cycles = new Map(), up = (a, b) => a - b;
  for (const place of model.branchIds) {
    const seen = byPlace.get(place) || { days: new Set(), waits: [] }, days = Array.from(seen.days).sort(up), waits = seen.waits.sort(up);
    const gaps = days.slice(1).map((day, i) => day - days[i]).sort(up);
    const gap = Math.min(14, gaps.length ? gaps[gaps.length >> 1] : 7);
    const wait = Math.min(10, waits.length ? waits[Math.min(waits.length - 1, Math.floor(waits.length * 0.9))] : 3);
    cycles.set(place, { gap, wait, days: gap + wait + rules.safe });
  }
  return cycles;
}

/**
 * خطة التزويد لكل الفروع.
 *   needs: كل مقاس ناقص { sku, to, have, coming, target, rate, need, sources:[{ from, qty }], buy }
 * الأولوية عند شحّ الرصيد: من نفد عنده تماماً، ثم الأسرع بيعاً.
 */
export function buildPlan(model, rules, options) {
  const o = options || {}, today = o.today, shelf = new Shelf(model, rules, o.requests, today), cycles = supplyCycles(model, rules, today), needs = [];

  for (let sku = 0; sku < shelf.count; sku++) {
    if (!shelf.active(sku)) continue;
    for (const to of shelf.branches) {
      if (!shelf.wanted(sku, to)) continue;
      const rate = shelf.rate(sku, to), cycle = cycles.get(to);
      const target = Math.max(MIN_TARGET, Math.ceil(rate * Math.max(cycle.days, rules.cov)));
      const have = shelf.stock(sku, to), coming = shelf.arriving(sku, to), need = target - have - coming;
      if (need > 0) needs.push({ sku, to, have, coming, target, rate, need, sources: [], buy: 0 });
    }
  }
  needs.sort((a, b) => (a.have ? 1 : 0) - (b.have ? 1 : 0) || b.rate - a.rate);

  const left = new Map();                             // الباقي المتاح في كل مصدر بعد ما وُزّع منه
  const spare = (sku, place) => {
    const key = shelf.at(sku, place);
    if (!left.has(key)) left.set(key, place === shelf.warehouse ? shelf.free(sku, place) : shelf.free(sku, place) <= KEEP_PIECES ? 0 : shelf.free(sku, place) - shelf.keeps(sku, place));
    return left.get(key);
  };
  const take = (need, place, most) => {
    const qty = Math.min(spare(need.sku, place), most);
    left.set(shelf.at(need.sku, place), spare(need.sku, place) - qty);
    need.sources.push({ from: place, qty });
    return qty;
  };

  for (const need of needs) {
    let missing = need.need;
    if (shelf.warehouse >= 0 && spare(need.sku, shelf.warehouse) > 0) missing -= take(need, shelf.warehouse, missing);
    while (missing > 0) {
      const donor = bestDonor(shelf, need, spare);
      if (donor < 0) break;
      missing -= take(need, donor, missing);
    }
    need.buy = missing;
  }
  return { needs, shelf, cycles };
}

/** المؤثر: مقاس يبيع منه الفرع قطعة أو أكثر في الشهر. ما هو أبطأ نقصُه لا يضيّع بيعاً يُذكر */
export const matters = need => need.rate * MONTH >= 1;

/** مجموع ما يرسله المستودع، وما تحوّله الفروع، وما يحتاج شراء */
export function totalsOf(needs, warehouseId) {
  const totals = { fromWarehouse: 0, fromBranches: 0, buy: 0 };
  for (const need of needs) {
    totals.buy += need.buy;
    need.sources.forEach(s => { totals[s.from === warehouseId ? "fromWarehouse" : "fromBranches"] += s.qty });
  }
  return totals;
}

/** الفرع صاحب أكبر فائض، وعند التساوي الأبطأ بيعاً */
function bestDonor(shelf, need, spare) {
  let best = -1, most = 0;
  for (const place of shelf.branches) {
    if (place === need.to) continue;
    const extra = spare(need.sku, place);
    if (extra > most || (extra === most && extra > 0 && shelf.rate(need.sku, place) < shelf.rate(need.sku, best))) { most = extra; best = place }
  }
  return best;
}

/* ───────────── حالة التغطية: كود في مخزن ───────────── */

export const COVER = [
  { id: "out", text: "نفد وعليه طلب", short: "نفد", tone: "bad" },
  { id: "low", text: "يكفي أقل من 14 يوماً", short: "أقل من 14 يوماً", tone: "warn" },
  { id: "good", text: "يكفي من 14 إلى 60 يوماً", short: "14 إلى 60 يوماً", tone: "ok" },
  { id: "high", text: "يكفي أكثر من 60 يوماً", short: "أكثر من 60 يوماً", tone: "over" },
  { id: "dead", text: "لم يُبع منذ 60 يوماً", short: "راكد", tone: "idle" },
  { id: "fresh", text: "وصل حديثاً", short: "وصل حديثاً", tone: "new" },
  { id: "none", text: "لا رصيد ولا بيع", tone: "none" }
];

export function coverBand(on, soldWindow, window, soldLately, arrivedLately) {
  if (on <= 0) return soldWindow > 0 ? 0 : 6;
  if (soldWindow <= 0) return soldLately ? 3 : arrivedLately ? 5 : 4;
  const days = on / (soldWindow / window);
  return days < 14 ? 1 : days <= 60 ? 2 : 3;
}
