// 🧭 (v489) محرك «تحليل المستودع والمبيعات» (wsa.js): حساب نقي بلا DOM، يتحمّل في node وفي الصفحة. ES2018 فقط.
// المدخل D: {at, sFrom, sTo, td, st:[[كود، اسم المخزن، الاسم العربي]] (0 = المستودع), cyc, items:{كود:[اسم، مورد، قسم، نشط]}, q:[[كود، لون، مقاس، فرع، رصيد، باع من أول السنة، استلم…]],
//   days:[يوم], sales:[[يوم، فرع، كود، لون، باع، مرتجع، مقاس؟]], transit:[[يوم، من، إلى، سند، كود، لون، مقاس، كمية]], recv:[[يوم، مورد، سند، كود، لون، مقاس، كمية]], po:[…], sz:1 لو المبيعات بالمقاس}
// المصدر في المنصة: fromStock() من بيانات تحليل المخزون نفسها (stock.js)، وفي المعاينة: dev-tools/v489/data.mjs. كل الأرقام من داتا Prism كما هي؛ ما لا تغطيه الداتا يُقال صراحة ولا يُخمَّن.
var KEEP_MIN = 3, KEEP_DAYS = 60, WIN = 56, STALE = 14, SAFE = 3, OVER_DAYS = 90, OVER_MIN = 5;
// (v489) القواعد من «⚙ القواعد» في تحليل المخزون (o = {safe, win, hi, stale})؛ بلاها = الأصل 3/56/60/14
function setOpt(o) { o = o || {}; var n = function (v, d) { v = Math.round(+v); return isFinite(v) && v > 0 ? v : d }; SAFE = o.safe === 0 ? 0 : n(o.safe, 3); WIN = n(o.win, 56); KEEP_DAYS = n(o.hi, 60); STALE = n(o.stale, 14) }
function opt() { return { safe: SAFE, win: WIN, hi: KEEP_DAYS, stale: STALE } }
function U(s) { return String(s == null ? "" : s).trim().toUpperCase() }
function dnum(s) { return Date.parse(s + "T00:00:00Z") }
function addD(s, n) { return new Date(dnum(s) + n * 864e5).toISOString().slice(0, 10) }
function ageD(a, b) { return Math.round((dnum(b) - dnum(a)) / 864e5) }
function nz(x) { return x > 0 ? x : 0 }
function norm(s) { return String(s || "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[ًٌٍَُِّْـ]/g, "").replace(/\s+/g, " ").trim().toLowerCase() }
function digits(s) { return String(s || "").replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d) }) }

// ── الفهرسة مرة واحدة ──
function build(D) {
  setOpt(D.opt);
  var I = { D: D, to: D.sTo, td: D.td || D.sTo, NS: D.st.length, cells: {}, byCode: {}, byCL: {}, cl56: [], inc: [], sold: {} };
  for (var s = 0; s < I.NS; s++) { I.cl56.push({}); I.inc.push({}) }
  D.q.forEach(function (r) {
    var c = r[0], l = r[1], z = r[2], k = c + "|" + U(l) + "|" + U(z), o = I.cells[k];
    if (!o) { o = I.cells[k] = { k: k, c: c, l: l, z: z, cl: c + "|" + U(l), on: new Array(I.NS).fill(0), ytd: new Array(I.NS).fill(0), rc: new Array(I.NS).fill(0) }; (I.byCode[c] = I.byCode[c] || []).push(o); (I.byCL[o.cl] = I.byCL[o.cl] || []).push(o) }
    for (var j = 3; j + 3 < r.length + 1; j += 4) { o.on[r[j]] += r[j + 1]; o.ytd[r[j]] += r[j + 2]; o.rc[r[j]] += r[j + 3] }
  });
  // البيع اليومي للون في كل فرع (آخر 56 يوماً من آخر يوم في الداتا)
  var w0 = addD(I.to, -(WIN - 1));
  D.sales.forEach(function (r) { var d = D.days[r[0]]; if (d < w0 || d > I.to) return; var k = r[2] + "|" + U(r[3]); I.cl56[r[1]][k] = (I.cl56[r[1]][k] || 0) + r[4] - r[5] });
  // في الطريق = سندات عمرها 14 يوماً أو أقل؛ الأقدم «معلّقة قديمة» لا تُحسب
  I.stale = []; D.transit.forEach(function (r) { var a = ageD(String(r[0]).slice(0, 10), I.td), k = r[4] + "|" + U(r[5]) + "|" + U(r[6]); if (a <= STALE) I.inc[r[2]][k] = (I.inc[r[2]][k] || 0) + r[7]; else I.stale.push(r) });
  I.br = []; for (s = 1; s < I.NS; s++) I.br.push(s);
  I.item = function (c) { return D.items[c] || ["", "", "", 1] };
  return I;
}
// معدل البيع اليومي للمقاس في الفرع: بيع اللون آخر 56 يوماً ÷ 56، يُوزَّع على المقاسات بنسبة بيع كل مقاس في الفرع هذه السنة (أو في كل الفروع)
function rate(I, o, s) {
  var mk = o.k + "#" + s, M = I._r || (I._r = {}); if (mk in M) return M[mk]; return (M[mk] = rate0(I, o, s)) }
function rate0(I, o, s) {
  var n = nz(I.cl56[s][o.cl] || 0); if (!n) return 0;
  var L = I.byCL[o.cl], t = 0, ta = 0, a = 0, i, j;
  for (i = 0; i < L.length; i++) { t += nz(L[i].ytd[s]); for (j = 1; j < I.NS; j++) ta += nz(L[i].ytd[j]) }
  for (j = 1; j < I.NS; j++) a += nz(o.ytd[j]);
  var sh = t >= 3 ? nz(o.ytd[s]) / t : ta > 0 ? a / ta : 1 / L.length;
  return n / WIN * sh;
}
// المقاس «عليه طلب في الفرع» = الفرع باع اللون آخر 56 يوماً، وباع هذا المقاس هذه السنة (أو باع اللون قطعتين أو أكثر)
function relevant(I, o, s) { var c = I.cl56[s][o.cl] || 0; return c >= 1 && (o.ytd[s] > 0 || c >= 2) }
function active(I, c) { return I.item(c)[3] !== 0 }
function cycDays(I, s) { var y = I.D.cyc[s]; return y ? y[2] : 10 }
// ما يحتفظ به الفرع المانح: 3 قطع على الأقل وبيع 60 يوماً
function keepOf(I, o, s) { return Math.max(KEEP_MIN, Math.ceil(rate(I, o, s) * KEEP_DAYS)) }

// ── التحويلات المقترحة (المستودع أولاً ثم فرع عنده فائض) ──
function plan(I) {
  if (I._plan) return I._plan;
  var needs = [], k, o, s;
  for (k in I.cells) { o = I.cells[k]; if (!active(I, o.c)) continue;
    for (s = 1; s < I.NS; s++) { if (!relevant(I, o, s)) continue;
      var r = rate(I, o, s), tg = Math.max(2, Math.ceil(r * cycDays(I, s))), on = nz(o.on[s]), inc = I.inc[s][k] || 0, nd = tg - on - inc;
      if (nd > 0) needs.push({ o: o, s: s, on: on, inc: inc, tg: tg, nd: nd, r: r }) } }
  // الأولوية: نفد تماماً ثم الأسرع بيعاً
  needs.sort(function (a, b) { return (a.on ? 1 : 0) - (b.on ? 1 : 0) || b.r - a.r });
  var whLeft = {}, sur = {}, out = [], none = [];
  function surplus(o, d) { var key = o.k + "#" + d; if (!(key in sur)) sur[key] = nz(o.on[d]) - keepOf(I, o, d); return sur[key] }
  needs.forEach(function (n) {
    var o = n.o, left = n.nd, wh = o.k in whLeft ? whLeft[o.k] : nz(o.on[0]);
    if (wh > 0) { var q = Math.min(wh, left); whLeft[o.k] = wh - q; left -= q;
      out.push({ to: n.s, fr: 0, o: o, q: q, q0: q, on: n.on, inc: n.inc, tg: n.tg, r: n.r, frOn: wh, why: "المستودع عنده " + wh }) }
    if (left > 0) {
      var best = -1, bs = 0;
      for (var d = 1; d < I.NS; d++) { if (d === n.s) continue; var sp = surplus(o, d); if (sp > bs || (sp === bs && sp > 0 && rate(I, o, d) < rate(I, o, best))) { bs = sp; best = d } }
      if (best > 0) { var q2 = Math.min(bs, left); sur[o.k + "#" + best] = bs - q2; left -= q2;
        var rd = rate(I, o, best), kp = keepOf(I, o, best);
        out.push({ to: n.s, fr: best, o: o, q: q2, q0: q2, on: n.on, inc: n.inc, tg: n.tg, r: n.r, frOn: nz(o.on[best]), frKeep: kp, frR: rd,
          why: (o.on[0] > 0 ? "المستودع لا يكفي، و" : "المستودع صفر، و") + "الفرع المانح عنده " + nz(o.on[best]) + " ويبقى له " + (nz(o.on[best]) - q2) + " (يحتاج " + kp + (rd > 0 ? " = بيع " + KEEP_DAYS + " يوماً" : " حداً أدنى") + ")" }) }
    }
    if (left > 0) none.push({ s: n.s, o: o, q: left, on: n.on, r: n.r });
  });
  I._plan = { rows: out, none: none, needs: needs.length };
  return I._plan;
}

// ── 1) نواقص الفروع: رصيد صفر أو أقل من قطعتين، في مقاس من تشكيلة الفرع، والصنف نشط ──
function shortages(I, f) {
  var P = plan(I), sug = {}, rows = [], k, o, s;
  P.rows.forEach(function (p) { var key = p.o.k + "#" + p.to; (sug[key] = sug[key] || []).push(p) });
  var per = f.per || "ytd", from = per === "ytd" ? null : addD(I.to, -(+per - 1)), bySz = !!I.D.sz, clp = from ? soldCL(I, from, I.to, bySz) : null;
  for (k in I.cells) { o = I.cells[k]; if (!active(I, o.c) || !okF(I, o, f)) continue;
    for (s = 1; s < I.NS; s++) { if (f.br && f.br !== s) continue; var on = nz(o.on[s]); if (on >= 2 || !relevant(I, o, s)) continue;
      var sg = sug[k + "#" + s] || [], wh = nz(o.on[0]), it = I.item(o.c);
      var row = { s: s, c: o.c, nm: it[0], vn: it[1], l: o.l, z: o.z, on: on, wh: wh, inc: I.inc[s][k] || 0, sold: from ? (clp[s][bySz ? o.k : o.cl] || 0) : o.ytd[s], sg: sg };
      var co = 0; for (var j = 1; j < I.NS; j++) if (j !== s) co += nz(o.on[j]);
      row.s56 = I.cl56[s][o.cl] || 0;
      row.st = sg.length ? (sg[0].fr === 0 ? "wh" : "br") : wh > 0 || co > 0 ? "xs" : "no";
      if (f.st && f.st !== row.st && !(f.st === "sell" && row.sold > 0)) continue;
      rows.push(row) } }
  rows.sort(function (a, b) { return a.on - b.on || b.sold - a.sold || (a.c < b.c ? -1 : 1) });
  return { rows: rows, solds: from && !bySz ? "اللون" : "المقاس" };
}
function okF(I, o, f) {
  if (f.code && o.c.indexOf(U(f.code)) !== 0) return false;
  if (f.vn && I.item(o.c)[1] !== f.vn) return false;
  if (f.cl && U(o.l) !== U(f.cl)) return false;
  if (f.z && U(o.z) !== U(f.z)) return false;
  return true;
}
function soldCL(I, from, to, sz) {
  var out = []; for (var s = 0; s < I.NS; s++) out.push({});
  I.D.sales.forEach(function (r) { var d = I.D.days[r[0]]; if (d < from || d > to) return; var k = r[2] + "|" + U(r[3]) + (sz ? "|" + U(r[6]) : ""); out[r[1]][k] = (out[r[1]][k] || 0) + r[4] - r[5] });
  return out;
}

// ── 2) الأصناف غير الموزّعة جيداً: 4 حالات ──
function spread(I, f) {
  var A = [], B = [], C = [], Dx = [], k, o, s;
  for (k in I.cells) { o = I.cells[k]; if (!active(I, o.c) || !okF(I, o, f)) continue;
    var wh = nz(o.on[0]), miss = [], has = [], dead = [], want = [];
    for (s = 1; s < I.NS; s++) { var on = nz(o.on[s]), c56 = I.cl56[s][o.cl] || 0, rl = relevant(I, o, s);
      if (on === 0 && rl) miss.push(s);
      if (on >= 2) has.push(s);
      if (on >= 3 && c56 <= 0) dead.push(s);
      if (on < 2 && c56 >= 2) want.push(s);
      var r = rate(I, o, s);
      if (on >= OVER_MIN && r > 0 && on / r > OVER_DAYS && (!f.br || f.br === s)) Dx.push({ o: o, s: s, on: on, r: r, cov: Math.round(on / r), sold: o.ytd[s] }) }
    if (f.br) { miss = miss.filter(function (x) { return x === f.br }); want = want.filter(function (x) { return x === f.br }) }
    if (wh > 0 && miss.length) A.push({ o: o, wh: wh, miss: miss });
    if (dead.length && want.length) B.push({ o: o, dead: dead, want: want, wh: wh });
    if (!wh && has.length && miss.length) C.push({ o: o, has: has, miss: miss });
  }
  A.sort(function (a, b) { return b.miss.length - a.miss.length || b.wh - a.wh });
  B.sort(function (a, b) { return b.want.length - a.want.length });
  C.sort(function (a, b) { return b.miss.length - a.miss.length });
  Dx.sort(function (a, b) { return b.cov - a.cov });
  return { A: A, B: B, C: C, D: Dx };
}

// ── 3) رصيد صنف داخل فرع: كل لون ومقاس وحده ──
function lookup(I, s, code) {
  var c = U(digits(code)), L = I.byCode[c];
  if (!L) { var near = Object.keys(I.byCode).filter(function (x) { return x.indexOf(c) === 0 }).slice(0, 8); return { c: c, none: 1, near: near } }
  var cols = {}, sizes = [], seen = {};
  L.forEach(function (o) { if (!seen[o.z]) { seen[o.z] = 1; sizes.push(o.z) } (cols[o.l] = cols[o.l] || {})[o.z] = { on: o.on[s], wh: nz(o.on[0]), inc: I.inc[s][o.k] || 0 } });
  sizes.sort(function (a, b) { var x = parseFloat(a), y = parseFloat(b); return !isNaN(x) && !isNaN(y) ? x - y : a < b ? -1 : 1 });
  var tot = 0, list = []; Object.keys(cols).forEach(function (l) { var t = 0; sizes.forEach(function (z) { if (cols[l][z]) t += nz(cols[l][z].on) }); tot += t; list.push({ l: l, m: cols[l], t: t }) });
  return { c: c, nm: I.item(c)[0], vn: I.item(c)[1], sizes: sizes, cols: list, tot: tot };
}

// ── 4) المبيعات (كميات فقط) ──
function sales(I, f) {
  var from = f.from, to = f.to, n = ageD(from, to) + 1, pf = addD(from, -n), pt = addD(from, -1);
  var cur = { sold: 0, ret: 0 }, br = {}, brP = {}, code = {}, series = {}, codeBr = {}, k;
  I.D.sales.forEach(function (r) { var d = I.D.days[r[0]], s = r[1]; if (s === 0) return;
    if (f.br && f.br !== s) return; if (f.code && r[2].indexOf(U(f.code)) !== 0) return;
    if (f.vn && I.item(r[2])[1] !== f.vn) return; if (f.cl && U(r[3]) !== U(f.cl)) return;
    var net = r[4] - r[5];
    if (d >= from && d <= to) { cur.sold += r[4]; cur.ret += r[5]; br[s] = (br[s] || 0) + net; code[r[2]] = (code[r[2]] || 0) + net; series[d] = (series[d] || 0) + net;
      if (f.code) { var ck = s + "|" + r[3]; codeBr[ck] = (codeBr[ck] || 0) + net } }
    else if (d >= pf && d <= pt) brP[s] = (brP[s] || 0) + net });
  var rank = Object.keys(br).map(function (s) { return { s: +s, q: br[s], p: brP[s] || 0 } }).sort(function (a, b) { return b.q - a.q });
  var cl = Object.keys(code).map(function (c) { return { c: c, q: code[c], nm: I.item(c)[0], vn: I.item(c)[1] } }).sort(function (a, b) { return b.q - a.q });
  // أقل الأصناف مبيعاً = أصناف عندها رصيد في الفروع (3 قطع أو أكثر) وباعت أقل شيء في الفترة (حتى صفر)
  var stockC = {}; for (k in I.cells) { var o = I.cells[k]; if (!active(I, o.c) || !okF(I, o, f)) continue; var t = 0; for (var s = 1; s < I.NS; s++) if (!f.br || f.br === s) t += nz(o.on[s]); if (t) stockC[o.c] = (stockC[o.c] || 0) + t }
  var low = Object.keys(stockC).filter(function (c) { return stockC[c] >= 3 }).map(function (c) { return { c: c, q: code[c] || 0, on: stockC[c], nm: I.item(c)[0], vn: I.item(c)[1] } }).sort(function (a, b) { return a.q - b.q || b.on - a.on });
  var days = []; for (var d = from; d <= to; d = addD(d, 1)) days.push([d, series[d] || 0]);
  var cb = Object.keys(codeBr).map(function (x) { var p = x.split("|"); return { s: +p[0], l: p.slice(1).join("|"), q: codeBr[x] } }).sort(function (a, b) { return b.q - a.q });
  var pt0 = 0; rank.forEach(function (x) { pt0 += x.p });
  return { n: n, cur: cur, net: cur.sold - cur.ret, prev: pt0, pf: pf, pt: pt, rank: rank, top: cl.slice(0, 15), low: low.slice(0, 15), days: days, codeBr: cb };
}

// ── 5) المشتريات: المستلم من الموردين + أوامر الشراء ──
function purch(I, f) {
  var v = {}, it = {}, mon = {}, tot = 0, vous = {};
  I.D.recv.forEach(function (r) { if (r[0] < f.from || r[0] > f.to) return; if (f.vn && r[1] !== f.vn) return; if (f.code && r[3].indexOf(U(f.code)) !== 0) return;
    var x = v[r[1]] = v[r[1]] || { vn: r[1], q: 0, vou: {}, codes: {} }; x.q += r[6]; x.vou[r[2]] = 1; x.codes[r[3]] = 1; tot += r[6]; vous[r[2]] = 1;
    var m = r[0].slice(0, 7); (mon[r[1]] = mon[r[1]] || {})[m] = (mon[r[1]][m] || 0) + r[6];
    var ik = r[3] + "|" + r[1]; var y = it[ik] = it[ik] || { c: r[3], vn: r[1], q: 0, last: "", vou: {} }; y.q += r[6]; if (r[0] > y.last) y.last = r[0]; y.vou[r[2]] = 1 });
  var vl = Object.keys(v).map(function (k) { var x = v[k]; return { vn: k, q: x.q, nv: Object.keys(x.vou).length, nc: Object.keys(x.codes).length, m: mon[k] } }).sort(function (a, b) { return b.q - a.q });
  var il = Object.keys(it).map(function (k) { var y = it[k]; return { c: y.c, vn: y.vn, q: y.q, last: y.last, nv: Object.keys(y.vou).length, nm: I.item(y.c)[0] } }).sort(function (a, b) { return b.q - a.q });
  var po = {}; I.D.po.forEach(function (r) { if (f.vn && r[2] !== f.vn) return; if (f.code && r[3].indexOf(U(f.code)) !== 0) return;
    var k = r[0] + "|" + r[2], x = po[k] = po[k] || { po: r[0], day: r[1], vn: r[2], ord: 0, rcv: 0 }; x.ord += r[6]; x.rcv += r[7] });
  var pl = Object.keys(po).map(function (k) { return po[k] }).filter(function (x) { return x.ord > x.rcv }).sort(function (a, b) { return a.day < b.day ? 1 : -1 });
  var months = []; for (var m = f.from.slice(0, 7); m <= f.to.slice(0, 7); m = addD(m + "-01", 32).slice(0, 7)) months.push(m);
  return { tot: tot, nv: Object.keys(vous).length, vl: vl, il: il, po: pl, months: months };
}

// ── 6) اسأل: قواعد تفهم الأسئلة الشائعة وتجيب من نفس الحسابات (ليس ذكاءً اصطناعياً) ──
var ALIAS = {"001":["المستودع","مستودع","المخزن الرئيسي"],"002":["الباحه"],"003":["الملقا","الملقي"],"004":["غرناطه"],"005":["المدار"],"006":["الملك عبدالله","الملك عبد الله"],"007":["الربيع"],"008":["الازدهار"],"009":["ظهره لبن","لبن"],"010":["الروابي"],"011":["السعاده"],"012":["بارك افينيو","بارك افينو","بارك"],"013":["ابها"],"014":["رافال"],"015":["الاونلاين","اونلاين","اون لاين"],"017":["القصيم"],"019":["العقيق"],"021":["الحمدانيه"],"022":["حفر الباطن"],"023":["الاحساء","الاحسا"],"024":["السامر","جده"],"027":["حايل","حائل"],"028":["خميس مشيط","خميس"],"029":["الاجاويد"],"030":["تبوك"],"031":["الخبر"],"032":["جيزان","جازان"],"033":["السويدي"],"034":["دارين مول","دارين"]};
function findBr(I, t) {
  var hits = [], n = norm(t);
  I.D.st.forEach(function (x, s) { var al = (ALIAS[x[0]] || []).concat([norm(x[2])]);
    al.forEach(function (a) { var p = n.indexOf(norm(a)); if (p >= 0) hits.push({ s: s, p: p, L: a.length }) });
    var m = n.match(new RegExp("(^|\\D)" + x[0] + "(\\D|$)")); if (m && /فرع/.test(n)) hits.push({ s: s, p: m.index, L: 3 }) });
  hits.sort(function (a, b) { return a.p - b.p || b.L - a.L });
  var out = []; hits.forEach(function (h) { if (out.indexOf(h.s) < 0) out.push(h.s) });
  return out;
}
function ask(I, txt) {
  var t = norm(digits(txt)), brs = findBr(I, txt), cm = t.match(/\b\d{4,6}(-\d{1,3})?\b/), code = cm ? cm[0].toUpperCase() : "", nm = t.match(/(\d{1,2})\s*(صنف|اصناف|كود|اكواد)/), N = nm ? Math.min(50, +nm[1]) : 10;
  var bw = (t.match(/فرع ([^\s،؟?.]+(?: [^\s،؟?.]+)?)/g) || []).map(function (x) { return x.slice(4) }), unk = bw.filter(function (w) { return !findBr(I, w).length && !/^\d/.test(w) });
  if (unk.length) return { k: "nobr", w: unk[0].split(" ")[0] };
  var src = "داتا Prism: الرصيد " + I.D.at + "، المبيعات " + I.D.sFrom + " إلى " + I.D.sTo, br = brs.filter(function (s) { return s > 0 });
  var vn = ""; Object.keys(vendorsOf(I)).forEach(function (v) { if (v && norm(v).length > 2 && t.indexOf(norm(v)) >= 0 && v.length > vn.length) vn = v });
  if (/اقترح|تحويل/.test(t) && br.length) return { k: "trp", br: br[0], src: src };
  if (/نواقص|ناقص|ينقص/.test(t) && br.length) return { k: "sh", br: br[0], src: src };
  if (/فائض|زياده|زايد|زائد/.test(t) && code) return { k: "sur", code: code, src: src };
  if (/يبيع|بيع|يبيعه|يبيعها/.test(t) && /لا تتوفر|غير متوفر|مش موجود|ولا يتوفر|لا يوجد|مش عند/.test(t) && br.length >= 2) return { k: "gap", a: br[0], b: br[1], src: src };
  if (/اكثر|اعلي|افضل|top/.test(t) && /مبيع|بيع/.test(t)) return { k: "top", n: N, all: /كل فرع|لكل فرع|كل الفروع/.test(t), br: br[0] || 0, src: src };
  if (/مشتريات|اشترينا|استلمنا|المورد/.test(t) && vn) return { k: "pur", vn: vn, src: src };
  if (code && br.length) return { k: "lk", br: br[0], code: code, src: src };
  if (code) return { k: "where", code: code, src: src };
  return { k: "?", src: src };
}
function vendorsOf(I) { if (I._vn) return I._vn; var v = {}; Object.keys(I.D.items).forEach(function (c) { var x = I.D.items[c][1]; if (x) v[x] = 1 }); I.D.recv.forEach(function (r) { if (r[1]) v[r[1]] = 1 }); return (I._vn = v) }
// أين يوجد الكود: لكل مخزن إجمالي رصيده وعدد ألوانه ومقاساته المتوفرة
function where(I, code) {
  var c = U(code), L = I.byCode[c]; if (!L) return null;
  var rows = []; for (var s = 0; s < I.NS; s++) { var t = 0, n = 0, inc = 0; L.forEach(function (o) { var v = nz(o.on[s]); t += v; if (v) n++; inc += I.inc[s][o.k] || 0 }); if (t || inc) rows.push({ s: s, t: t, n: n, inc: inc }) }
  rows.sort(function (a, b) { return a.s === 0 ? -1 : b.s === 0 ? 1 : b.t - a.t });
  return { c: c, nm: I.item(c)[0], rows: rows, nv: L.length };
}
function surplusOf(I, code) {
  var c = U(code), L = I.byCode[c]; if (!L) return null; var out = [];
  L.forEach(function (o) { for (var s = 1; s < I.NS; s++) { var on = nz(o.on[s]); if (!on) continue; var kp = keepOf(I, o, s); if (on > kp) out.push({ s: s, o: o, on: on, kp: kp, sp: on - kp, r: rate(I, o, s) }) } });
  out.sort(function (a, b) { return b.sp - a.sp }); return { c: c, nm: I.item(c)[0], rows: out };
}
function gap(I, a, b) {
  var out = [], w0 = addD(I.to, -(WIN - 1));
  Object.keys(I.byCode).forEach(function (c) { if (!active(I, c)) return; var L = I.byCode[c], sa = 0, onb = 0, ona = 0, cls = {};
    L.forEach(function (o) { onb += nz(o.on[b]); ona += nz(o.on[a]); cls[o.cl] = 1 });
    Object.keys(cls).forEach(function (k) { sa += I.cl56[a][k] || 0 });
    if (sa >= 2 && onb === 0) out.push({ c: c, nm: I.item(c)[0], sa: sa, ona: ona, wh: L.reduce(function (t, o) { return t + nz(o.on[0]) }, 0) }) });
  out.sort(function (x, y) { return y.sa - x.sa }); return { rows: out, from: w0 };
}
// ── من بيانات تحليل المخزون في المنصة (stock.js stockApi) إلى شكل المحرك ──
// A = stockApi()، o = {act: كود←نشط؟ (من الكتالوج)}. المبيعات من سطور الأيام (بالمقاس، صافٍ)، والرصيد من اللقطة + آخر العمليات، والإيقاع من تحويلات آخر 110 أيام، والسندات من Prism.
function fromStock(A, o) {
  o = o || {}; setOpt(o.opt); var DT = A.data, wh = A.wh, td = A.today(), end = A.addDays(td, -1), st = [[String(wh).slice(0, 3), wh, "المستودع"]], SI = {}, TI = {};
  SI[wh] = 0; var whTi = DT.sti.get(wh); if (whTi !== undefined) TI[whTi] = 0;
  DT.st.map(function (nm, ti) { return [nm, ti] }).sort(function (x, y) { return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0 }).forEach(function (p) { var nm = p[0], ti = p[1]; if (nm === wh || !A.isBr(nm) || ((A.cfg && A.cfg.ex) || []).indexOf(nm) >= 0) return; SI[nm] = st.length; TI[ti] = st.length; st.push([String(nm).slice(0, 3), nm, A.brNm(nm)]) });
  var items = {}, q = [], kk = {}, i, j, ki;
  for (ki = 0; ki < DT.k.length; ki++) { var a = DT.q[ki], k = DT.k[ki]; if (!a || !k) continue; var c = U(k[0]);
    if (!items[c]) items[c] = [A.nmOf(k[0]) || "", A.vnOf(k[3]) || "", "", o.act ? (o.act(k[0]) ? 1 : 0) : 1];
    if (A.hid && A.hid.has(k[0])) continue;
    var r = [c, k[1], k[2]]; kk[c + "|" + U(k[1]) + "|" + U(k[2])] = [k[0], k[1], k[2]]; for (j = 0; j < a.length; j += 4) { var s = TI[a[j]]; if (s === undefined) continue; var rc = DT.rc ? DT.rc.get(ki * 1000 + a[j]) || 0 : 0; r.push(s, Math.round(+a[j + 1] || 0), Math.round(+a[j + 2] || 0), rc) }
    if (r.length > 3) q.push(r) }
  var days = [], DI = {}, sales = [], recv = [], from = "9999", to = "";
  Object.keys(DT.d).sort().forEach(function (ym) { var L = DT.d[ym];
    for (i = 0; i < L.length; i += 5) { var kk = DT.k[L[i]]; if (!kk) continue; var d = ym + "-" + (L[i + 2] < 10 ? "0" : "") + L[i + 2]; if (d > end) continue;
      if (!(d in DI)) { DI[d] = days.length; days.push(d) } if (d < from) from = d; if (d > to) to = d;
      var s2 = TI[L[i + 1]], n = +L[i + 3] || 0, rq = +L[i + 4] || 0;
      if (s2 !== undefined && n) sales.push([DI[d], s2, U(kk[0]), kk[1], n > 0 ? n : 0, n < 0 ? -n : 0, kk[2]]);
      if (rq) recv.push([d, A.vnOf(kk[3]) || "", "", U(kk[0]), kk[1], kk[2], rq]) } });
  var cyc = {}, T = A.ndt && !A.ndt.err ? A.ndt.rows : [], rd = {}, ld = {};
  T.forEach(function (r) { if (!r || +r.st !== 4 || !r.rday) return; var s = SI[r.to]; if (s === undefined) { var c3 = String(r.to || "").slice(0, 3); st.forEach(function (x, ix) { if (x[0] === c3) s = ix }) } if (!s) return;
    var rday = String(r.rday).slice(0, 10); if (rday < A.addDays(td, -110)) return; (rd[s] = rd[s] || {})[rday] = 1; (ld[s] = ld[s] || []).push(Math.max(0, ageD(String(r.day).slice(0, 10), rday))) });
  for (var s3 = 1; s3 < st.length; s3++) { var dl = Object.keys(rd[s3] || {}).sort(), g = []; for (i = 1; i < dl.length; i++) g.push(ageD(dl[i - 1], dl[i]));
    g.sort(function (x, y) { return x - y }); var L2 = (ld[s3] || []).slice().sort(function (x, y) { return x - y });
    var gap = Math.min(14, g.length ? g[g.length >> 1] : 7), lead = Math.min(10, L2.length ? L2[Math.min(L2.length - 1, Math.floor(L2.length * 0.9))] : 3); cyc[s3] = [gap, lead, gap + lead + SAFE] }
  var transit = ((A.slp && A.slp.rows) || []).map(function (r) { var s = SI[r.to]; if (s === undefined) { var c3 = String(r.to || "").slice(0, 3); st.forEach(function (x, ix) { if (x[0] === c3) s = ix }) } return s === undefined ? null : [String(r.day || "").slice(0, 10), r.from, s, r.slip || "", U(r.code), r.color || "", r.size || "", +r.qty || 0] }).filter(Boolean);
  var at = A.qd && A.qd.at ? A.qd.at : A.meta && A.meta.q ? A.meta.q.at : 0;
  return { at: at, qFrom: A.meta && A.meta.q ? A.meta.q.from : "", sFrom: to ? from : end, sTo: to || end, td: td, st: st, cyc: cyc, items: items, q: q, days: days, sales: sales, transit: transit, recv: recv, po: [], sz: 1, kk: kk, trfErr: !!(A.ndt && A.ndt.err), opt: o.opt || null };
}
// الشهور التي يحتاجها المحرك من سطور الأيام (آخر 56 يوماً حتى أمس)
function needYm(A) { var td = A.today(), end = A.addDays(td, -1), a = A.addDays(end, -(WIN - 1)), out = []; for (var m = a.slice(0, 7); m <= end.slice(0, 7); m = addD(m + "-01", 32).slice(0, 7)) out.push(m); return out }
var API = { setOpt: setOpt, opt: opt, fromStock: fromStock, needYm: needYm, build: build, plan: plan, shortages: shortages, spread: spread, lookup: lookup, sales: sales, purch: purch, ask: ask, where: where, surplusOf: surplusOf, gap: gap, rate: rate, norm: norm, addD: addD, ageD: ageD, U: U, K: { KEEP_MIN: KEEP_MIN, KEEP_DAYS: KEEP_DAYS, WIN: WIN, STALE: STALE, OVER_DAYS: OVER_DAYS, OVER_MIN: OVER_MIN } };
export default API;
export { setOpt, opt, fromStock, needYm, build, plan, shortages, spread, lookup, sales, purch, ask, where, surplusOf, gap, rate, norm, addD, ageD, U };
