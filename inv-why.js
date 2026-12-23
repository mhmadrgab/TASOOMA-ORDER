/*
  inv-why.js — لماذا زادت المبيعات أو قلّت؟ يقسم الفرق كله على أسبابه، ومجموع الأسباب = الفرق بالضبط. نقي.

  السبب الأول من أين: الفروع نفسها، الأونلاين، فروع جديدة، فروع أُقفلت.
  والثاني (بالريال): عدد القطع، أو سعر القطعة.
*/

import { asName, cellText, change, withUnit } from "./inv-report.js";
import { gainOf, labelOf, lastFullDay } from "./inv-query.js";

const SETTLED = 7;                          // فرع أول بيعه بعد أسبوع من بداية فترة المقارنة افتُتح خلالها: المقارنة به غير عادلة

export const SOURCES = [
  { id: "same", text: "الفروع نفسها" }, { id: "online", text: "الأونلاين" }, { id: "opened", text: "فروع جديدة" }, { id: "closed", text: "فروع أُقفلت" }, { id: "other", text: "مخازن أخرى" }
];

const SHUT = 14;                            // فرع لم يبع شيئاً في آخر أسبوعين أُقفل، ويوم بلا بيع لا يعني ذلك

/** أول وآخر يوم باع فيه كل مخزن أي صنف، في كل ما وصل من مبيعات القطع والريال: { رقم المخزن: { first, last } } */
function activity(model) {
  return model.memo("placeActivity", () => {
    const seen = new Map();
    [["sales", "qty"], ["money", "gross"]].forEach(([table, value]) => { for (const c of model.tables[table]) for (let i = 0; i < c.n; i++) {
      if (!(c[value][i] > 0)) continue;
      const place = seen.get(c.place[i]), day = c.day[i];
      if (!place) seen.set(c.place[i], { first: day, last: day }); else { if (day < place.first) place.first = day; if (day > place.last) place.last = day }
    } });
    return seen;
  });
}

/** فرع لم يكن يبيع في فترة المقارنة كلها: لا سنة سابقة عادلة يُقارن بها. past = { from, to } */
export function isNewPlace(model, past, place) { const seen = activity(model).get(place); return !seen || seen.first - past.from > SETTLED }
const isShut = (model, place) => { const seen = activity(model).get(place); return !seen || seen.last < lastFullDay(model) - SHUT }

/** نتيجة تقرير بالفروع مع مقارنة ← الفرق مقسوماً على مصادره. null لو لا مقارنة */
export function splitBySource(model, result) {
  if (!result || !result.past || !result.total.was) return null;
  const parts = SOURCES.map(s => Object.assign({ now: 0, was: 0, places: [] }, s)), of = id => parts.find(p => p.id === id);
  for (const row of result.rows) {
    const place = model.places[row.ids[0]], now = row.v[0] || 0, was = row.was ? row.was[0] || 0 : 0;
    const part = of(!place || place.kind !== "br" ? "other" : place.code === "015" ? "online" : now <= 0 && isShut(model, row.ids[0]) ? "closed" : isNewPlace(model, result.past, row.ids[0]) ? "opened" : "same");
    part.now += now; part.was += was; part.places.push(row);
  }
  const now = result.total.v[0], was = result.total.was[0];
  const strayed = was - parts.reduce((sum, p) => sum + p.was, 0);             // يوم 29 فبراير وما لا نظير له: في الإجمالي وحده
  if (Math.abs(strayed) >= 0.5) of("other").was += strayed;
  return { now, was, gain: now - was, parts: parts.map(p => Object.assign(p, { gain: p.now - p.was })).filter(p => Math.abs(p.gain) > 0.5 || p.now > 0.5) };
}

/** الريال = القطع × السعر. أثر القطع بالسعر القديم، وأثر السعر على القطع الجديدة: مجموعهما الفرق كله */
export function splitByPrice({ amt, pieces }) {
  if (!(amt.was > 0) || !(pieces.was > 0) || !(pieces.now > 0)) return null;
  const priceWas = amt.was / pieces.was, priceNow = amt.now / pieces.now;
  return { volume: (pieces.now - pieces.was) * priceWas, price: (priceNow - priceWas) * pieces.now, priceNow, priceWas };
}

/** أكثر ما رفع وأكثر ما خفّض من أي تقسيم */
export function movers(result, most) {
  const rows = result.rows.map(row => ({ id: row.ids[0], now: row.v[0] || 0, was: row.was ? row.was[0] || 0 : 0, gain: gainOf(row) })).filter(row => Math.abs(row.gain) >= 1);
  return { up: rows.filter(r => r.gain > 0).sort((a, b) => b.gain - a.gain).slice(0, most), down: rows.filter(r => r.gain < 0).sort((a, b) => a.gain - b.gain).slice(0, most) };
}

const sizeOf = rate => cellText(Math.abs(rate), "pct");

/** «زادت 26% عن العام الماضي. أكبر سبب: فروع جديدة، ثم الأونلاين. والفروع نفسها زادت 7%.» */
export function whySentence(split, unit, versus) {
  const rate = change(split.now, split.was), up = split.gain >= 0;
  if (rate === null) return "لا مبيعات في فترة المقارنة لنقارن بها.";
  const causes = split.parts.filter(p => (up ? p.gain > 0 : p.gain < 0)).sort((a, b) => Math.abs(b.gain) - Math.abs(a.gain)).slice(0, 2), same = split.parts.find(p => p.id === "same"), sameRate = same ? change(same.now, same.was) : null;
  const cause = causes.length ? " أكبر سبب: " + causes.map(p => p.text + " (" + withUnit(Math.abs(p.gain), unit) + ")").join("، ثم ") + "." : "";
  const fair = sameRate !== null && split.parts.length > 1 ? " والفروع نفسها " + (Math.abs(sameRate) < 0.005 ? "كما كانت" : (sameRate > 0 ? "زادت " : "قلّت ") + sizeOf(sameRate)) + "." : "";
  return (Math.abs(rate) < 0.005 ? "المبيعات كما كانت" : (up ? "المبيعات زادت " : "المبيعات قلّت ") + sizeOf(rate)) + " " + versus + "." + cause + fair;
}

export const moverName = (model, field, id) => asName(labelOf(model, field, id));
