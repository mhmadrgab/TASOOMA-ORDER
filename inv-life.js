/*
  inv-life.js — حال كل صنف في الشركة كلها: صاعد، هابط، جديد، سينفد، زائد، راكد. نقي.

  كل صنف يُقارن بنفسه (آخر 28 يوماً أمام 28 قبلها) وبقسمه معاً، فموسم القسم لا يُحسب للصنف ولا عليه.
  الصنف قد يحمل أكثر من صفة: صاعد وسينفد.
*/

import { DEAD_DAYS, salePaces } from "./inv-rules.js";
import { lastFullDay } from "./inv-query.js";

export const SPAN = 28;                    // أربعة أسابيع كاملة: نفس عدد أيام الجمعة في الفترتين
const ENOUGH = 20;                         // أقل بيع تُحكم عليه حركة
const NEW_SPAN = 90;                       // صنف أُضيف للنظام خلالها جديد
const ENDS_SOLD = 10, ENDS_DAYS = 45;      // يبيع ورصيد الشركة كله يكفي أقل من شهر ونصف
const OVER_ON = 50, OVER_DAYS = 180;
const IDLE_ON = 5;
const PUSH_DAYS = 45, PUSH_PLACES = 0.6;   // إعلان عن صنف يكفي 45 يوماً وموجود في أغلب الفروع التي تبيعه
const TOP_SHARE = 0.8;

export const FLAGS = [
  { id: "up", text: "صاعد", about: "باع أكثر من الأسابيع الأربعة السابقة، وأسرع من قسمه" },
  { id: "down", text: "هابط", about: "باع أقل من الأسابيع الأربعة السابقة، وأضعف من قسمه" },
  { id: "new", text: "جديد", about: "أُضيف خلال آخر 90 يوماً" },
  { id: "ends", text: "سينفد من الشركة", about: "رصيد الشركة كله يكفي أقل من 45 يوماً" },
  { id: "push", text: "يصلح لإعلان", about: "يُباع جيداً ورصيده يكفي 45 يوماً وموجود في أغلب الفروع" },
  { id: "over", text: "أكثر من الحاجة", about: "رصيده يكفي أكثر من 6 أشهر" },
  { id: "idle", text: "راكد", about: "لم يُبع في أي فرع منذ 60 يوماً" }
];

/**
 * لكل كود: { code, now, was, sold بيع نافذة المعدل, rate, on, onWh, days يكفي, sells فروع تبيعه, holds منها عنده رصيد,
 *            skip مخفي أو بلا سعر: لا يدخل في أي اقتراح، age أيام منذ أول وصول للفروع أو null, taken نسبة ما بيع منه, top من الأكثر مبيعاً في قسمه, gone هبط لأنه نفد, flags }
 */
export function itemLives(model, rules) {
  return model.memo("lives", () => {
    const { sku, places, today } = model, count = model.codes.size, width = places.length, last = lastFullDay(model), wh = model.warehouseId, paces = salePaces(model, rules);
    const lives = Array.from({ length: count }, (x, code) => ({ code, now: 0, was: 0, sold: 0, late: 0, year: 0, on: 0, onWh: 0, days: 0, rate: 0, sells: 0, holds: 0, age: null, taken: null, top: false, gone: false, flags: [] }));
    const soldAt = new Float64Array(count * width), onAt = new Float64Array(count * width);

    for (const c of model.tables.sales) for (let i = 0; i < c.n; i++) {
      const age = last - c.day[i];
      if (age < 0 || age >= Math.max(rules.win, DEAD_DAYS) || c.place[i] === wh) continue;
      const code = sku.code[c.sku[i]], life = lives[code], qty = c.qty[i];
      if (age < SPAN) life.now += qty; else if (age < SPAN * 2) life.was += qty;
      if (age < rules.win) { life.sold += qty; soldAt[code * width + c.place[i]] += qty }
      if (age < DEAD_DAYS && qty > 0) life.late += qty;
    }
    for (const c of model.tables.stock) for (let i = 0; i < c.n; i++) {
      const code = sku.code[c.sku[i]], life = lives[code], on = Math.max(0, c.on[i]);
      life.on += on; onAt[code * width + c.place[i]] += on;
      if (c.place[i] === wh) life.onWh += on; else life.year += c.ytd[i];
    }
    for (const c of model.tables.way) for (let i = 0; i < c.n; i++) if (c.day[i] >= today - rules.stale) lives[sku.code[c.sku[i]]].on += c.qty[i];
    const arrived = new Map();
    for (const c of model.tables.ins) for (let i = 0; i < c.n; i++) {
      if (c.from[i] !== wh || c.qty[i] <= 0) continue;
      const code = sku.code[c.sku[i]], day = arrived.get(code);
      if (day === undefined || c.day[i] < day) arrived.set(code, c.day[i]);
    }

    /* القسم: حركته، وترتيب أصنافه */
    const depts = new Map(), deptOf = code => model.info[code] ? model.info[code].dept : -1;
    lives.forEach(life => {
      const id = deptOf(life.code);
      if (!depts.has(id)) depts.set(id, { now: 0, was: 0, sold: 0, list: [] });
      const dept = depts.get(id); dept.now += life.now; dept.was += life.was; dept.sold += Math.max(0, life.sold); if (life.sold > 0) dept.list.push(life);
    });
    depts.forEach(dept => {
      let sum = 0;
      dept.list.sort((a, b) => b.sold - a.sold).forEach(life => { life.top = life.sold >= ENOUGH && sum < dept.sold * TOP_SHARE; sum += life.sold });
    });

    lives.forEach(life => {
      const { code } = life, info = model.info[code] || {}, dept = depts.get(deptOf(code)), season = dept.was > 0 && dept.now > 0 ? dept.now / dept.was : 1;
      for (let place = 0; place < width; place++) if (soldAt[code * width + place] > 0) { life.sells++; if (onAt[code * width + place] > 0) life.holds++ }
      life.rate = Math.max(0, life.sold) / paces.days[code] * paces.fade[code];
      life.days = life.on <= 0 ? 0 : life.rate > 0 ? life.on / life.rate : Infinity;
      if (arrived.has(code)) life.age = today - arrived.get(code);
      const { now, was, on, days } = life, sure = Math.abs(now - was) > 2 * Math.sqrt(Math.max(0, now) + Math.max(0, was)), young = !!info.created && today - toDayOf(info.created) <= NEW_SPAN, soldYear = Math.max(life.year, life.sold);
      if (young) life.taken = soldYear + on > 0 ? Math.max(0, soldYear) / (Math.max(0, soldYear) + on) : null;
      if (model.hidden.has(String(model.codes.list[code]).toUpperCase()) || (model.hasItems && !info.price)) { life.skip = true; return }     // بلا سعر = لا يُباع: تستر أو أكياس
      const flag = (id, yes) => { if (yes) life.flags.push(id) };
      flag("up", !young && now >= ENOUGH && now >= was * 1.25 && now >= was * season * 1.2 && sure);
      const falls = !young && was >= ENOUGH && now <= was * 0.75 && now <= was * season * 0.85 && sure;
      flag("down", falls);
      life.gone = falls && (days < 14 || life.holds < life.sells / 2);
      flag("new", young && (on > 0 || soldYear > 0));
      flag("ends", now >= ENDS_SOLD && days < ENDS_DAYS);
      flag("push", now >= ENOUGH && !falls && days >= PUSH_DAYS && life.sells >= 5 && life.holds >= life.sells * PUSH_PLACES && (life.top || life.flags.indexOf("up") >= 0));
      flag("over", !young && on >= OVER_ON && life.late > 0 && days > OVER_DAYS);
      flag("idle", !young && on >= IDLE_ON && !life.late && !(life.age !== null && life.age < 30));
    });
    return lives;
  });
}

const toDayOf = iso => Math.round(Date.parse(iso.slice(0, 10) + "T00:00:00Z") / 864e5) - Math.round(Date.UTC(2020, 0, 1) / 864e5);

/** أصناف صفة واحدة، الأهم أولاً */
const ORDER = {
  up: (a, b) => (b.now - b.was) - (a.now - a.was), down: (a, b) => (a.now - a.was) - (b.now - b.was), new: (a, b) => b.now - a.now || b.on - a.on, ends: (a, b) => b.now - a.now,
  push: (a, b) => b.now - a.now, over: (a, b) => b.on - a.on, idle: (a, b) => b.on - a.on
};
export const livesWith = (model, rules, flag) => itemLives(model, rules).filter(life => life.flags.indexOf(flag) >= 0).sort(ORDER[flag]);
