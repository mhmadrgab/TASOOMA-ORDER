/*
  inv-branch-card.js — صحة كل فرع بأرقام تُقارن بين الفروع بعدل، وأهم ما يحتاجه. نقي.

  التوفّر = من كل 100 قطعة متوقع أن يطلبها زبائن الفرع، كم قطعة مقاسها موجود الآن عنده. مقاس سريع ناقص يخصم أكثر من مقاس بطيء.
  المقارنة بالوسيط (الفرع الأوسط) لا بالمتوسط، فلا يرفعها الأونلاين ولا يخفضها فرع جديد.
*/

import { coverBands, lastFullDay, needsOf, planOf } from "./inv-query.js";
import { MONTH, OLD_SLIP, salePaces } from "./inv-rules.js";
import { asName, cellText, changeText, countWord } from "./inv-report.js";

const DEAD = 4, LOW = 0.05;
export const LATE = 3;                    // سند مر عليه 3 أيام بلا استلام متأخر
export const ONLINE = "015";

/** لكل فرع: { place, availability, sizes, out, on, idle, days, rate, short, ready, buy, lost, late: [سندات], wait } */
export function branchCards(model, rules) {
  return model.memo("branchCards", () => {
    const { shelf } = planOf(model, rules), bands = coverBands(model, rules), width = model.places.length, { today } = model;
    const cards = new Map(model.branchIds.map(place => [place, { place, code: model.places[place].code, want: 0, met: 0, sizes: 0, out: 0, on: 0, idle: 0, rate: 0, daily: 0, days: 0, short: 0, ready: 0, buy: 0, lost: 0, late: [], waits: [], wait: null, availability: null }]));

    for (let sku = 0; sku < shelf.count; sku++) {
      if (!shelf.active(sku)) continue;
      for (const [place, card] of cards) {
        const on = shelf.stock(sku, place);
        if (on) { card.on += on; if (bands[model.sku.code[sku] * width + place] === DEAD) card.idle += on }
        if (!shelf.wanted(sku, place)) continue;
        const rate = shelf.rate(sku, place), pace = shelf.pace(sku, place);
        card.rate += pace;
        if (rate * MONTH < 1) continue;                        // نفس حد «النقص» في كل الصفحات: قطعة في الشهر على الأقل
        card.sizes++; card.want += pace;
        if (on > 0) card.met += pace; else card.out++;
      }
    }
    /* «الرصيد يكفي» = الرصيد ÷ البيع اليومي، بنفس حساب التقارير */
    const { days, fade } = salePaces(model, rules), last = lastFullDay(model);
    for (const c of model.tables.sales) for (let i = 0; i < c.n; i++) {
      const card = cards.get(c.place[i]), age = last - c.day[i], code = model.sku.code[c.sku[i]];
      if (card && age >= 0 && age < rules.win) card.daily += c.qty[i] / days[code] * fade[code];
    }
    for (const need of needsOf(model, rules)) {
      const card = cards.get(need.to);
      card.short++; card.buy += need.buy; card.ready += need.sources.reduce((sum, s) => sum + s.qty, 0);
      if (!need.have) card.lost += shelf.pace(need.sku, need.to) * MONTH;
    }
    const slips = new Map();
    for (const c of model.tables.way) for (let i = 0; i < c.n; i++) {
      const card = cards.get(c.place[i]);
      if (!card || today - c.day[i] < LATE || today - c.day[i] > OLD_SLIP) continue;
      const key = c.place[i] + "|" + c.slip[i] + "|" + c.day[i];
      if (!slips.has(key)) { slips.set(key, { slip: c.slip[i], from: c.from[i], day: c.day[i], qty: 0 }); card.late.push(slips.get(key)) }
      slips.get(key).qty += c.qty[i];
    }
    /* سرعة الاستلام: أيام كل سند (مرسِل + يوم الإرسال + يوم الاستلام) مرة واحدة مهما كثرت أصنافه */
    const seen = new Set();
    for (const c of model.tables.ins) for (let i = 0; i < c.n; i++) {
      const card = cards.get(c.place[i]);
      if (!card || c.sent[i] < 0 || c.day[i] < today - 90) continue;
      const key = c.place[i] + "|" + c.from[i] + "|" + c.sent[i] + "|" + c.day[i];
      if (!seen.has(key)) { seen.add(key); card.waits.push(Math.max(0, c.day[i] - c.sent[i])) }
    }
    return Array.from(cards.values()).filter(card => card.on > 0 || card.rate > 0).map(card => {
      card.waits.sort((a, b) => a - b); card.late.sort((a, b) => a.day - b.day);
      return Object.assign(card, {
        availability: card.want > 0 ? card.met / card.want : null, days: card.daily > 0 ? card.on / card.daily : null,
        wait: card.waits.length >= 5 ? card.waits.reduce((sum, n) => sum + n, 0) / card.waits.length : null
      });
    });
  });
}

export function median(list) {
  const sorted = list.filter(n => n !== null && n !== undefined && isFinite(n)).sort((a, b) => a - b), half = sorted.length >> 1;
  return !sorted.length ? null : sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
}

/** توفّر الشركة كلها */
export function companyAvailability(model, rules) {
  const cards = branchCards(model, rules), want = cards.reduce((sum, c) => sum + c.want, 0);
  return want > 0 ? cards.reduce((sum, c) => sum + c.met, 0) / want : null;
}

/** الفرع الأوسط في كل رقم. extra = أرقام المبيعات التي تأتي من التقارير: { رقم الفرع: { growth, perBill, retRate } } */
export function peersOf(cards, extra) {
  const shops = cards.filter(card => card.code !== ONLINE && card.rate > 0.5), from = field => median(shops.map(card => (extra.get(card.place) || {})[field]));
  return { availability: median(shops.map(c => c.availability)), idle: median(shops.map(c => c.on ? c.idle / c.on : null)), days: median(shops.map(c => c.days)), wait: median(shops.map(c => c.wait)), growth: from("growth"), perBill: from("perBill"), retRate: from("retRate") };
}

const pieces = n => countWord(Math.round(n), "قطعة واحدة", "قطعتان", "قطع", "قطعة");
const pct = value => cellText(value, "pct");

/**
 * ما يحتاجه الفرع، الأهم أولاً. كل سطر: { id, score, text, note, go }
 * score يقارن المشكلات ببعضها: قطع بيع تضيع في الشهر، أو ما يقابلها.
 */
export function branchIssues(card, extra, peers, versus) {
  const list = [], add = (id, score, text, note, go) => list.push({ id, score, text, note, go }), x = extra || {}, idle = card.on ? card.idle / card.on : 0;
  const month = Math.max(1, card.rate * MONTH);
  if (card.ready > 0) add("send", card.lost + card.ready * 0.2, "تنقصه مقاسات موجودة في المستودع", card.out ? "نفد منه " + countWord(card.out, "مقاس واحد يبيعه", "مقاسان يبيعهما", "مقاسات يبيعها", "مقاساً يبيعه") + "، ويضيع بسببها نحو " + pieces(card.lost) + " في الشهر" : "قبل أن تنفد مقاسات يبيعها", "needs");
  if (card.availability !== null && peers.availability !== null && card.availability < peers.availability - LOW) add("weak", (1 - card.availability) * month, "لا يجد زبائنه " + pct(1 - card.availability) + " مما يطلبون", "وفي الفرع الأوسط " + pct(1 - peers.availability), "needs");
  if (card.late.length) { const n = card.late.length, qty = card.late.reduce((sum, s) => sum + s.qty, 0), since = "منذ " + countWord(card.late[0].age, "يوم واحد", "يومين", "أيام", "يوماً"); add("late", qty * 0.6, n === 1 ? "سند لم يُستلم " + since : countWord(n, "", "سندان", "سندات", "سنداً") + " لم تُستلم، أقدمها " + since, (n === 1 ? "فيه " : "فيها ") + pieces(qty), "slips") }
  if (x.growth !== null && x.growth !== undefined && peers.growth !== null && x.growth < -0.1 && x.growth < peers.growth - 0.1) add("fall", -x.growth * month * 0.5, "مبيعاته أقل بنسبة " + pct(-x.growth) + " " + versus, "والفرع الأوسط " + changeText(peers.growth), "why");
  if (card.idle >= 100 && peers.idle !== null && idle > peers.idle + 0.08) add("idle", card.idle * 0.05, pct(idle) + " من رصيده لا يُباع عنده", pieces(card.idle) + " لم تُبع منذ 60 يوماً، والفرع الأوسط " + pct(peers.idle), "idle");
  if (x.retRate > 0 && peers.retRate !== null && x.retRate > 0.05 && x.retRate > peers.retRate * 1.6) add("returns", (x.retRate - peers.retRate) * month, "المرتجع عنده " + pct(x.retRate), "والفرع الأوسط " + pct(peers.retRate), "returns");
  if (x.perBill > 0 && peers.perBill !== null && x.perBill < peers.perBill * 0.85) add("bill", (1 - x.perBill / peers.perBill) * month * 0.4, "زبونه يشتري " + cellText(x.perBill, "dec") + " قطعة في الفاتورة", "والفرع الأوسط " + cellText(peers.perBill, "dec") + "، فرصة لبيع صنف ثانٍ مع الأول", "bills");
  if (!list.length && card.buy > 0) add("buy", card.buy * 0.1, "تنقصه " + pieces(card.buy) + " لا يغطيها المستودع ولا الفروع", "تحتاج شراء", "needs");
  return list.sort((a, b) => b.score - a.score);
}

/** يضيف عمر السند بالأيام: يتغيّر مع اليوم لا مع البيانات */
export const agedSlips = (card, today) => Object.assign({}, card, { late: card.late.map(slip => Object.assign({ age: today - slip.day }, slip)) });

/** جملة واحدة عن الفرع. versus = «عن العام الماضي» أو ما اختاره المستخدم للمقارنة */
export function branchSentence(model, card, extra, peers, issues, versus) {
  const name = asName(model.places[card.place].name), x = extra || {}, first = issues.find(issue => issue.id !== "weak");      // التوفر مكتوب في الجملة نفسها
  const sales = x.growth === null || x.growth === undefined ? "" : x.growth >= 0 ? " باع أكثر بنسبة " + pct(x.growth) + " " + versus : " باع أقل بنسبة " + pct(-x.growth) + " " + versus;
  const stock = card.availability === null ? "" : "يتوفر عنده " + pct(card.availability) + " مما يطلبه زبائنه";
  return name + sales + (sales && stock ? "، و" : " ") + stock + "." + (first ? " الأهم الآن: " + first.text + "." : " لا يحتاج شيئاً الآن.");
}

/** أصناف يبيعها باقي الشركة ولا رصيد لها ولا بيع في هذا الفرع: فرصة إضافة للتشكيلة */
export function absentHere(model, rules, lives, place) {
  const { shelf } = planOf(model, rules), on = new Map(), sold = new Map(), last = lastFullDay(model);
  for (let sku = 0; sku < shelf.count; sku++) { const code = model.sku.code[sku]; on.set(code, (on.get(code) || 0) + shelf.stock(sku, place) + shelf.arriving(sku, place)) }
  for (const c of model.tables.sales) for (let i = 0; i < c.n; i++) if (c.place[i] === place && last - c.day[i] < rules.win) { const code = model.sku.code[c.sku[i]]; sold.set(code, (sold.get(code) || 0) + c.qty[i]) }
  return lives.filter(life => !life.skip && life.flags.indexOf("idle") < 0 && life.sells >= 8 && life.now >= 20 && !(on.get(life.code) > 0) && !(sold.get(life.code) > 0)).sort((a, b) => b.now / b.sells - a.now / a.sells);
}
