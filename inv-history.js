/*
  inv-history.js — تاريخ الرصيد: لقطة ملخصة لكل يوم، لا تُحذف. نقي.

    stkh/y2026    { d: [{ d اليوم، at وقت اللقطة، f بداية مبيعات السنة، n أيامها، t الشركة، v لكل مورد: [الرصيد، المباع]،
                          s لكل مخزن: [الرصيد، المباع، مقاسات بيعت، منها له رصيد، الراكد] }] }
    stkh/m2026-11 { days: [اليوم…], c: { كود: [[الرصيد كل يوم]، [منه في المستودع]، [المباع من أول السنة]] } }
*/

import { toDay, toIso } from "./inv-model.js";
import { coverBands, lastFullDay } from "./inv-query.js";

const DEAD_BAND = 4, KEEP_DAILY = 120;                // ما قبل 120 يوماً يبقى منه يوم لكل أسبوع لو كبر المستند

/** ملخص الرصيد الآن: { row, codes } */
export function historyDay(model, rules, snapshot) {
  const bands = coverBands(model, rules), width = model.places.length, wh = model.warehouseId, stores = {}, vendors = {}, codes = {};
  const total = { on: 0, wh: 0, br: 0, sold: 0, idle: 0, neg: 0, nc: 0 }, cells = new Map();
  for (const c of model.tables.stock) {
    for (let i = 0; i < c.n; i++) {
      const code = model.sku.code[c.sku[i]], place = c.place[i], key = code * width + place, cell = cells.get(key) || { code, place, on: 0, sold: 0, sizesSold: 0, sizesOn: 0 };
      cell.on += c.on[i]; cell.sold += c.ytd[i]; cells.set(key, cell);
      if (c.ytd[i] > 0) { cell.sizesSold++; if (c.on[i] > 0) cell.sizesOn++ }
      if (c.on[i] < 0) total.neg++;
    }
  }
  cells.forEach((cell, key) => {
    if (!cell.on && !cell.sold && !cell.sizesSold) return;
    const text = model.codes.list[cell.code], idle = bands[key] === DEAD_BAND ? cell.on : 0, vendor = model.vendors.list[model.vendorOf(cell.code)];
    const store = stores[model.places[cell.place].raw] = stores[model.places[cell.place].raw] || [0, 0, 0, 0, 0], code = codes[text] = codes[text] || [0, 0, 0];
    store[0] += cell.on; store[1] += cell.sold; store[2] += cell.sizesSold; store[3] += cell.sizesOn; store[4] += idle;
    code[0] += cell.on; code[1] += cell.place === wh ? cell.on : 0; code[2] += cell.sold;
    if (vendor) { const v = vendors[vendor] = vendors[vendor] || [0, 0]; v[0] += cell.on; v[1] += cell.sold }
    total.on += cell.on; total.sold += cell.sold; total.idle += idle;
    if (cell.place === wh) total.wh += cell.on; else total.br += cell.on;
  });
  total.nc = Object.keys(codes).length;
  const last = lastFullDay(model), from = snapshot.from || "", day = toIso(last);
  return { row: { d: day, at: Number(snapshot.at) || 0, f: from, n: from ? last - toDay(from) + 1 : 0, t: total, s: stores, v: vendors }, codes };
}

/** يضيف اليوم أو يستبدله، ولا يمس غيره */
export function addHistoryDay(doc, row) {
  const days = (doc && Array.isArray(doc.d) ? doc.d : []).filter(x => x && x.d !== row.d).concat([row]);
  return { v: 1, d: days.sort((a, b) => a.d < b.d ? -1 : 1) };
}

export function addHistoryCodes(doc, day, codes) {
  const days = doc && Array.isArray(doc.days) ? doc.days.slice() : [], known = days.indexOf(day) >= 0, out = {};
  if (!known) { days.push(day); days.sort() }
  const at = days.indexOf(day), blank = () => days.map(() => 0);
  for (const code in (doc && doc.c) || {}) out[code] = doc.c[code].map(list => { const copy = list.slice(); copy.splice(at, known ? 1 : 0, 0); return copy });
  for (const code in codes) { const lists = out[code] = out[code] || [blank(), blank(), blank()]; codes[code].forEach((value, i) => { lists[i][at] = value }) }
  for (const code in out) if (!out[code].some(list => list.some(Boolean))) delete out[code];
  return { v: 1, days, c: out };
}

export function thinHistory(doc) {
  const last = doc.d.length ? toDay(doc.d[doc.d.length - 1].d) : 0, kept = new Map();
  doc.d.forEach(row => { const day = toDay(row.d); kept.set(last - day < KEEP_DAILY ? row.d : "week " + Math.floor((day + 3) / 7), row) });
  return { v: 1, d: Array.from(kept.values()).sort((a, b) => a.d < b.d ? -1 : 1) };
}
