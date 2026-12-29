/*
  inv-desk.js — حساب صفحات القرار: نواقص الفروع بحدّ واضح، وما تكدّس في المستودع، وحركة كل صنف. نقي.

  النقص هنا كما في ورقة العمل القديمة، بجملة واحدة:
    رصيد الفرع (مع ما في الطريق إليه) أقل من الحد، والمستودع عنده من الصنف، والصنف ليس في قائمة «غير موجود».
  الكمية المقترحة تكمّل الرصيد إلى «حد التكميل»، أو إلى ما يكفي بيع الفرع أياماً معدودة إن كان أكثر، ولا تزيد عما في المستودع.

  «غير موجود» ثلاثة مستويات: كود كله، أو لون من كود، أو مقاس من لون. الرصيد في النظام موجب لكنه ليس على الرف.
*/

import { lastDayOf } from "./inv-rules.js";
import { sizeOrder } from "./inv-query.js";

/** القواعد التي يغيّرها المالك: [الأصل، أقل، أكثر] */
export const DESK_LIMITS = {
  lim: [2, 1, 99],        // الفرع ناقص لو رصيده أقل من هذا
  fill: [2, 1, 999],      // المقترح يكمّل الرصيد إلى هذا
  cov: [30, 0, 180],      // أو إلى ما يكفي بيع هذه الأيام (0 = بلا)
  hot: [30, 5, 200],      // عدد الأصناف التي تُسمّى «الأكثر مبيعاً»
  pile: [50, 1, 99999]    // صنف في المستودع منه هذا العدد أو أكثر يُسمّى متكدّساً
};
const PACE_DAYS = 30;     // بيع الفرع يُقاس على آخر 30 يوماً

export function deskRules(settings, stale) {
  const saved = ((settings && settings.ov) || []).find(o => o && o.t === "sx") || {}, rules = { stale: stale || 14 };
  for (const name in DESK_LIMITS) {
    const [base, low, high] = DESK_LIMITS[name], value = saved[name] === undefined || saved[name] === "" ? base : Math.round(+saved[name]);
    rules[name] = Math.max(low, Math.min(high, isFinite(value) ? value : base));
  }
  if (rules.fill < rules.lim) rules.fill = rules.lim;
  return rules;
}

/* ───────────── قائمة «غير موجود» ───────────── */

const SEP = "\u0001", norm = text => String(text == null ? "" : text).trim().toUpperCase();
/** goneKey("701") كود كله · goneKey("701", "اسود") لون · goneKey("701", "اسود", "M") مقاس */
export const goneKey = (...parts) => parts.map(norm).join(SEP);
export const goneParts = key => String(key).split(SEP);

/** لكل صنف: 0 موجود، 1 المقاس معلَّم، 2 لونه معلَّم، 3 كوده كله معلَّم */
export function goneMarks(model) {
  return model.memo("desk:gone", () => {
    const marks = new Uint8Array(model.skuText.length), gone = model.gone;
    if (!gone || !gone.size) return marks;
    model.skuText.forEach(([code, color, size], sku) => { marks[sku] = gone.has(goneKey(code)) ? 3 : gone.has(goneKey(code, color)) ? 2 : gone.has(goneKey(code, color, size)) ? 1 : 0 });
    return marks;
  });
}

/* ───────────── الفهرس ───────────── */

const above0 = n => n > 0 ? n : 0;

/** صورة سريعة للرصيد: خانة لكل (صنف، مخزن) موجود في النظام، ومجاميع كل كود في كل مخزن */
export function deskIndex(model, rules) {
  return model.memo("desk:index:" + rules.stale, () => {
    const width = model.places.length, skus = model.skuText.length, codes = model.codes.size, raw = model.tables.stock[0] || { n: 0 }, whId = model.warehouseId;
    const wh = new Float64Array(skus), rowAt = new Map(), byPlace = model.places.map(() => []), codeOf = model.sku.code;
    const cOn = new Float64Array(codes * width), cYtd = new Float64Array(codes * width), cRcv = new Float64Array(codes * width);
    /* الصنف نفسه قد يأتي من النظام في سطرين لمخزن واحد (مسجّل على موردين): يُجمعان في سطر واحد كما يفعل الجدول المحوري */
    const stock = { n: 0, sku: [], place: [], on: [], ytd: [], rcv: [] };
    for (let i = 0; i < raw.n; i++) {
      const key = raw.sku[i] * width + raw.place[i], at = rowAt.get(key);
      if (at === undefined) { rowAt.set(key, stock.n++); stock.sku.push(raw.sku[i]); stock.place.push(raw.place[i]); stock.on.push(raw.on[i]); stock.ytd.push(raw.ytd[i]); stock.rcv.push(raw.rcv[i]) }
      else { stock.on[at] += raw.on[i]; stock.ytd[at] += raw.ytd[i]; stock.rcv[at] += raw.rcv[i] }
    }
    for (let i = 0; i < stock.n; i++) {
      const sku = stock.sku[i], place = stock.place[i], cell = codeOf[sku] * width + place;
      byPlace[place].push(i);
      if (place === whId) wh[sku] += stock.on[i];
      cOn[cell] += above0(stock.on[i]); cYtd[cell] += stock.ytd[i]; cRcv[cell] += stock.rcv[i];
    }
    /* القادم إلى كل فرع = الأكبر من سندات النظام المعلّقة وطلبات المنصة المفتوحة: الطلب نفسه يظهر في الاثنين بعد خروجه */
    const oldest = model.today - rules.stale, slips = new Map(), asked = new Map(), add = (map, key, qty) => map.set(key, (map.get(key) || 0) + qty);
    for (const c of model.tables.way) for (let i = 0; i < c.n; i++) if (c.day[i] >= oldest) add(slips, c.sku[i] * width + c.place[i], c.qty[i]);
    for (const r of model.requests || []) add(asked, r.sku * width + r.to, r.qty);
    const coming = new Map(slips);
    asked.forEach((qty, key) => { if (qty > (coming.get(key) || 0)) coming.set(key, qty) });

    /* بيع آخر 30 يوماً: لكل (صنف، مخزن)، ولكل كود في كل الفروع */
    const last = lastDayOf(model, model.today), from = last - PACE_DAYS + 1, sold = new Map(), soldCode = new Float64Array(codes), soldPlace = new Float64Array(width), isBranch = model.places.map(p => p.kind === "br");
    for (const c of model.tables.sales) {
      if (!c.n || c.last < from || c.first > last) continue;
      for (let i = 0; i < c.n; i++) {
        if (c.day[i] < from || c.day[i] > last) continue;
        add(sold, c.sku[i] * width + c.place[i], c.qty[i]);
        if (isBranch[c.place[i]]) { soldCode[codeOf[c.sku[i]]] += c.qty[i]; soldPlace[c.place[i]] += c.qty[i] }
      }
    }
    const held = new Float64Array(width);
    for (let i = 0; i < stock.n; i++) held[stock.place[i]] += above0(stock.on[i]);
    /* فرع بلا رصيد ولا بيع مغلق في الواقع: لا يُعدّ «ناقصاً» ولا «غير موجود فيه» */
    const live = model.branchIds.filter(b => held[b] > 0 || soldPlace[b] > 0);
    const hidden = new Uint8Array(codes);
    model.codes.list.forEach((code, id) => { if (model.hidden.has(norm(code))) hidden[id] = 1 });
    return { width, wh, rowAt, byPlace, cOn, cYtd, cRcv, coming, sold, soldCode, soldPlace, hidden, stock, last, live, held };
  });
}

/** أرقام الأكواد الأكثر مبيعاً في آخر 30 يوماً، بالترتيب */
export function hotCodes(model, rules) {
  return model.memo("desk:hot:" + rules.hot, () => {
    const { soldCode } = deskIndex(model, rules), list = [];
    soldCode.forEach((qty, code) => { if (qty > 0) list.push(code) });
    return list.sort((a, b) => soldCode[b] - soldCode[a]).slice(0, rules.hot);
  });
}

/* ───────────── النواقص ───────────── */

/** الكمية المقترحة لمقاس: تكمّل الرصيد إلى الحد أو إلى ما يكفي بيع الفرع، ولا تزيد عما في المستودع */
function suggest(rules, have, sold30, inWarehouse) {
  const target = Math.max(rules.fill, rules.cov ? Math.ceil(above0(sold30) / PACE_DAYS * rules.cov) : 0);
  return Math.max(0, Math.min(Math.floor(inWarehouse), Math.max(1, target - have)));
}

/**
 * نواقص فرع واحد: [{ sku, on, coming, wh, sold, qty }].
 * fresh = أضف أصنافاً في المستودع ليس لها سطر عند الفرع (لم تصله من قبل).
 */
export function shortOf(model, rules, place, fresh) {
  return model.memo("desk:short:" + place + ":" + (fresh ? 1 : 0) + ":" + JSON.stringify(rules), () => {
    const index = deskIndex(model, rules), { width, wh, byPlace, coming, sold, hidden, stock } = index, marks = goneMarks(model), codeOf = model.sku.code, lines = [];
    const consider = (sku, on) => {
      if (wh[sku] < 1 || marks[sku] || hidden[codeOf[sku]]) return;
      const key = sku * width + place, arriving = coming.get(key) || 0, have = above0(on) + arriving;
      if (have >= rules.lim) return;
      const sold30 = sold.get(key) || 0, qty = suggest(rules, have, sold30, wh[sku]);
      if (qty > 0) lines.push({ sku, on, coming: arriving, wh: wh[sku], sold: sold30, qty });
    };
    for (const i of byPlace[place]) consider(stock.sku[i], stock.on[i]);
    if (fresh) for (let sku = 0; sku < wh.length; sku++) if (wh[sku] >= 1 && !index.rowAt.has(sku * width + place)) consider(sku, 0);
    return lines;
  });
}

/** ملخّص كل فرع: عدد المقاسات الناقصة وقطعها، وما منها في الأكثر مبيعاً. مرتّب بالأكثر نقصاً */
export function shortSummary(model, rules) {
  return model.memo("desk:summary:" + JSON.stringify(rules), () => {
    const hot = new Set(hotCodes(model, rules)), codeOf = model.sku.code;
    return deskIndex(model, rules).live.map(place => {
      const lines = shortOf(model, rules, place), codes = new Set(), hotCodesHere = new Map();
      let pieces = 0, hotLines = 0;
      for (const line of lines) {
        const code = codeOf[line.sku];
        codes.add(code); pieces += line.qty;
        if (hot.has(code)) { hotLines++; hotCodesHere.set(code, (hotCodesHere.get(code) || 0) + 1) }
      }
      return { place, lines: lines.length, pieces, codes: codes.size, hotLines, hotCodes: Array.from(hotCodesHere).sort((a, b) => b[1] - a[1]).map(x => x[0]) };
    });
  });
}

/**
 * نواقص فرع مجمّعة: سطر لكل (كود، لون) وتحته كل مقاساته الموجودة في المستودع أو عند الفرع،
 * الناقص منها معلَّم وله كمية. الأكثر مبيعاً في الشركة أولاً.
 */
export function shortGroups(model, rules, place, fresh) {
  return model.memo("desk:groups:" + place + ":" + (fresh ? 1 : 0) + ":" + JSON.stringify(rules), () => {
    const index = deskIndex(model, rules), { width, wh, rowAt, sold, soldCode, stock, coming } = index, marks = goneMarks(model), byPair = new Map(), here = new Map();
    /** بيع هذا الفرع من الكود كله (بكل ألوانه ومقاساته) في آخر 30 يوماً */
    const soldHere = code => { if (!here.has(code)) here.set(code, above0(model.skusOf(code).reduce((n, sku) => n + (sold.get(sku * width + place) || 0), 0))); return here.get(code) };
    for (const line of shortOf(model, rules, place, fresh)) { const pair = model.sku.pair[line.sku]; if (!byPair.has(pair)) byPair.set(pair, new Map()); byPair.get(pair).set(line.sku, line) }
    const groups = [];
    byPair.forEach((short, pair) => {
      const code = model.pair.code[pair], sizes = [];
      for (const sku of model.skusOf(code)) {
        if (model.sku.pair[sku] !== pair) continue;
        const row = rowAt.get(sku * width + place), on = row === undefined ? 0 : stock.on[row], line = short.get(sku);
        if (!line && wh[sku] < 1 && on <= 0) continue;
        sizes.push({ sku, size: model.skuText[sku][2], on, wh: wh[sku], coming: coming.get(sku * width + place) || 0, qty: line ? line.qty : 0, short: !!line, gone: marks[sku] > 0 });
      }
      sizes.sort((a, b) => { const x = sizeOrder(a.size), y = sizeOrder(b.size); return x < y ? -1 : x > y ? 1 : 0 });
      let pieces = 0; short.forEach(line => { pieces += line.qty });
      groups.push({ pair, code, sizes, short: short.size, pieces, sold: soldHere(code), company: soldCode[code] });
    });
    /* الأكثر بيعاً في الفرع أولاً. ما لم يبعه الفرع (نفد أو لم يصله) يُرتَّب ببيع الشركة، وألوان الكود متجاورة */
    return groups.sort((a, b) => b.sold - a.sold || b.company - a.company || a.code - b.code || b.pieces - a.pieces || a.pair - b.pair);
  });
}

/* ───────────── الأكواد: المستودع مقابل الفروع ───────────── */

/**
 * سطر لكل كود له رصيد أو حركة:
 *   wh رصيد المستودع · br رصيد الفروع · got ما استلمته الفروع بالتحويل هذه السنة · sold ما باعته هذه السنة · sold30 بيع آخر 30 يوماً
 *   has عدد الفروع التي عندها منه · missing أرقام الفروع التي ليس عندها شيء منه
 */
export function codeRows(model, rules) {
  return model.memo("desk:codes:" + rules.stale, () => {
    const { width, cOn, cYtd, cRcv, soldCode, hidden, live: branches } = deskIndex(model, rules), whId = model.warehouseId, rows = [];
    for (let code = 0; code < model.codes.size; code++) {
      const base = code * width, row = { code, vendor: model.vendorOf(code), wh: whId < 0 ? 0 : cOn[base + whId], br: 0, got: 0, sold: 0, sold30: soldCode[code], has: 0, missing: [], hidden: hidden[code] === 1 };
      for (const b of branches) {
        const on = cOn[base + b];
        row.br += on; row.got += cRcv[base + b]; row.sold += cYtd[base + b];
        if (on > 0) row.has++; else row.missing.push(b);
      }
      if (row.wh > 0 || row.br > 0 || row.sold > 0 || row.got > 0) rows.push(row);
    }
    return rows;
  });
}

/** رصيد المستودع لكل مورد، الأكبر أولاً: [{ vendor, wh, codes }] */
export function vendorPiles(model, rules) {
  return model.memo("desk:vendors:" + rules.stale, () => {
    const by = new Map();
    for (const row of codeRows(model, rules)) {
      if (row.wh <= 0) continue;
      const v = by.get(row.vendor) || { vendor: row.vendor, wh: 0, codes: 0, idle: 0 };
      v.wh += row.wh; v.codes++; if (row.missing.length) v.idle += row.wh;
      by.set(row.vendor, v);
    }
    return Array.from(by.values()).sort((a, b) => b.wh - a.wh);
  });
}

/* ───────────── حركة صنف واحد ───────────── */

/**
 * كود واحد في كل مخزن. only = { color, size } نص أو قائمة نصوص، اختيارية.
 *   places: [{ place, on, got, sold, sold30, coming, state }]   المستودع أولاً ثم الفروع
 *   flow (اختياري) = Map(مخزن ← { sold, got }) لفترة يختارها المستخدم؛ بدونه «من أول السنة» كما في لقطة الرصيد
 *   state: "wh" · "out" نفد وكان يُباع أو استلم · "low" أقل من الحد · "ok" · "none" لم يصله أبداً · "idle" عنده ولم يبع
 *   colors: [{ color, sizes: [{ sku, size, wh, cells: Map(place → on) }] }]
 */
export function movementOf(model, rules, code, only, flow) {
  const index = deskIndex(model, rules), { width, rowAt, stock, coming, sold } = index, whId = model.warehouseId, filter = only || {}, listOf = value => Array.isArray(value) ? value.map(norm) : value ? [norm(value)] : [], wantColor = listOf(filter.color), wantSize = listOf(filter.size);
  const ids = [whId].concat(index.live).filter(id => id >= 0), cell = new Map(ids.map(place => [place, { place, on: 0, got: 0, sold: 0, sold30: 0, coming: 0, rows: 0 }])), byColor = new Map(), allColors = new Set(), allSizes = new Set();
  for (const sku of model.skusOf(code)) {
    const [, color, size] = model.skuText[sku];
    let known = false;
    for (const place of ids) if (rowAt.has(sku * width + place)) { known = true; break }
    if (!known) continue;
    allColors.add(color); allSizes.add(size);
    if ((wantColor.length && wantColor.indexOf(norm(color)) < 0) || (wantSize.length && wantSize.indexOf(norm(size)) < 0)) continue;
    if (!byColor.has(color)) byColor.set(color, []);
    const entry = { sku, size, wh: 0, cells: new Map() };
    byColor.get(color).push(entry);
    for (const place of ids) {
      const key = sku * width + place, row = rowAt.get(key), c = cell.get(place);
      c.coming += coming.get(key) || 0; c.sold30 += sold.get(key) || 0;
      if (row === undefined) continue;
      const on = above0(stock.on[row]);
      c.on += on; c.got += stock.rcv[row]; c.sold += stock.ytd[row]; c.rows++;
      entry.cells.set(place, on);
      if (place === whId) entry.wh = on;
    }
  }
  const bySize = (a, b) => { const x = sizeOrder(a.size), y = sizeOrder(b.size); return x < y ? -1 : x > y ? 1 : 0 };
  const places = ids.map(place => {
    const c = cell.get(place), moved = flow && flow.get(place);
    if (flow) { c.sold = moved ? moved.sold : 0; c.got = moved ? moved.got : 0 }
    c.state = place === whId ? "wh" : c.on <= 0 ? (c.got > 0 || c.sold > 0 ? "out" : "none") : c.on < rules.lim ? "low" : c.sold30 <= 0 && c.sold <= 0 ? "idle" : "ok";
    return c;
  });
  const branches = places.filter(p => p.place !== whId), sum = key => branches.reduce((n, p) => n + p[key], 0);
  return {
    code, places, colors: Array.from(byColor, ([color, sizes]) => ({ color, sizes: sizes.sort(bySize) })).sort((a, b) => String(a.color).localeCompare(String(b.color), "ar")),
    allColors: Array.from(allColors).sort((a, b) => String(a).localeCompare(String(b), "ar")), allSizes: Array.from(allSizes).sort((a, b) => bySize({ size: a }, { size: b })),
    wh: whId < 0 ? 0 : cell.get(whId).on, br: sum("on"), got: sum("got"), sold: sum("sold"), sold30: sum("sold30"), coming: sum("coming"),
    out: branches.filter(p => p.state === "out").length, none: branches.filter(p => p.state === "none").length, low: branches.filter(p => p.state === "low").length, holding: branches.filter(p => p.on > 0).length, total: branches.length
  };
}

/** لكل كود: عدد الفروع العاملة التي ينقصها منه مقاس واحد على الأقل */
export function shortBranches(model, rules) {
  return model.memo("desk:shortCodes:" + JSON.stringify(rules), () => {
    const count = new Int32Array(model.codes.size), codeOf = model.sku.code;
    for (const place of deskIndex(model, rules).live) {
      const seen = new Set();
      for (const line of shortOf(model, rules, place)) seen.add(codeOf[line.sku]);
      seen.forEach(code => { count[code]++ });
    }
    return count;
  });
}

/** السندات التي لم تُستلم بعد، الأقدم أولاً: [{ slip, to, from, day, qty }]. ما مضى عليه أكثر من oldest يوماً معلّق في النظام لا في الطريق */
export function pendingSlips(model, oldest) {
  return model.memo("desk:slips:" + oldest, () => {
    const by = new Map();
    for (const c of model.tables.way) {
      for (let i = 0; i < c.n; i++) {
        if (model.today - c.day[i] > oldest) continue;
        const key = c.slip[i] + "|" + c.place[i], slip = by.get(key) || { slip: c.slip[i], to: c.place[i], from: c.from[i], day: c.day[i], qty: 0 };
        slip.qty += c.qty[i]; slip.day = Math.min(slip.day, c.day[i]);
        by.set(key, slip);
      }
    }
    return Array.from(by.values()).sort((a, b) => a.day - b.day);
  });
}
