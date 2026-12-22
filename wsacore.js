// 🧭 (v489) محرك «تحليل المستودع والمبيعات» (wsa.js): حساب نقي بلا DOM، يتحمّل في node وفي الصفحة. ES2018 فقط.
// المدخل D: {at, sFrom, sTo, td, st:[[كود، اسم المخزن، الاسم العربي]] (0 = المستودع), cyc, items:{كود:[اسم، مورد، قسم، نشط]}, q:[[كود، لون، مقاس، فرع، رصيد، باع من أول السنة، استلم…]],
//   days:[يوم], sales:[[يوم، فرع، كود، لون، باع، مرتجع، مقاس؟]], transit:[[يوم، من، إلى، سند، كود، لون، مقاس، كمية]], recv:[[يوم، مورد، سند، كود، لون، مقاس، كمية]], po:[…], sz:1 لو المبيعات بالمقاس}
// المصدر في المنصة: fromStock() من بيانات تحليل المخزون نفسها (stock.js)، وفي المعاينة: dev-tools/v489/data.mjs. كل الأرقام من داتا Prism كما هي؛ ما لا تغطيه الداتا يُقال صراحة ولا يُخمَّن.
var KEEP_MIN = 3, KEEP_DAYS = 60, WIN = 56, STALE = 14, SAFE = 3, OVER_DAYS = 90, OVER_MIN = 5, COV = 30, PAST_MIN = 3;
// (v489) القواعد من «⚙ القواعد» في تحليل المخزون (o = {safe, win, hi, stale, cov})؛ بلاها = الأصل 3/56/60/14/30
// (v493) cov = التحويل للفرع يكفي هذا العدد من الأيام على الأقل (كان يكفي دورة الفرع فقط ≈ 10 أيام)
function setOpt(o) { o = o || {}; var n = function (v, d) { v = Math.round(+v); return isFinite(v) && v > 0 ? v : d }; SAFE = o.safe === 0 ? 0 : n(o.safe, 3); WIN = n(o.win, 56); KEEP_DAYS = n(o.hi, 60); STALE = n(o.stale, 14); COV = n(o.cov, 30) }
function opt() { return { safe: SAFE, win: WIN, hi: KEEP_DAYS, stale: STALE, cov: COV } }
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
  var M = o._r || (o._r = []); return M[s] === undefined ? (M[s] = rate0(I, o, s)) : M[s] }
function yAll(I, o) { if (o._y === undefined) { var t = 0; for (var j = 1; j < I.NS; j++) t += nz(o.ytd[j]); o._y = t } return o._y }
function rate0(I, o, s) {
  var n = nz(I.cl56[s][o.cl] || 0); if (!n) return pastOut(I, o, s) ? nz(o.ytd[s]) / yDays(I) : 0;
  var L = I.byCL[o.cl], t = 0, ta = 0, a = yAll(I, o), i;
  for (i = 0; i < L.length; i++) { t += nz(L[i].ytd[s]); ta += yAll(I, L[i]) }
  var sh = t >= 3 ? nz(o.ytd[s]) / t : ta > 0 ? a / ta : 1 / L.length;
  return n / WIN * sh;
}
// المقاس «عليه طلب في الفرع» = الفرع باع اللون آخر 56 يوماً، وباع هذا المقاس هذه السنة (أو باع اللون قطعتين أو أكثر)
function relevant(I, o, s) { var c = I.cl56[s][o.cl] || 0; return (c >= 1 && (o.ytd[s] > 0 || c >= 2)) || pastOut(I, o, s) }
// 🩹 (v493) «نفد من فترة»: المقاس صفر في الفرع، واللون كله نفد عنده (قطعة واحدة أو أقل) فلم يبعه آخر 56 يوماً، لكنه باع هذا المقاس 3 قطع أو أكثر هذه السنة،
// والصنف في موسمه (فروع أخرى باعت اللون 3 قطع أو أكثر آخر 56 يوماً). كان يختفي من النواقص (مثال: عطر كشمير 31002 في الملقا: باع 84 ورصيده صفر).
// معدل بيعه = بيع المقاس هذه السنة ÷ أيامها.
function pastOut(I, o, s) {
  if (nz(o.on[s]) !== 0 || I.cl56[s][o.cl] > 0 || nz(o.ytd[s]) < PAST_MIN) return false;
  var L = I.byCL[o.cl], t = 0, i; for (i = 0; i < L.length; i++) t += nz(L[i].on[s]); if (t > 1) return false;
  return netCL(I, o.cl) - nz(I.cl56[s][o.cl] || 0) >= PAST_MIN }
function netCL(I, cl) { var M = I._net || (I._net = {}); if (cl in M) return M[cl]; var t = 0; for (var s = 1; s < I.NS; s++) t += nz(I.cl56[s][cl] || 0); return (M[cl] = t) }
function yDays(I) { return I._yd || (I._yd = Math.max(1, ageD(I.D.qFrom || I.to.slice(0, 4) + "-01-01", I.to) + 1)) }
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
      var r = rate(I, o, s), tg = Math.max(2, Math.ceil(r * Math.max(cycDays(I, s), COV))), on = nz(o.on[s]), inc = I.inc[s][k] || 0, nd = tg - on - inc;
      if (nd > 0) needs.push({ o: o, s: s, on: on, inc: inc, tg: tg, nd: nd, r: r, po: pastOut(I, o, s) ? 1 : 0 }) } }
  // الأولوية: نفد تماماً ثم الأسرع بيعاً
  needs.sort(function (a, b) { return (a.on ? 1 : 0) - (b.on ? 1 : 0) || b.r - a.r });
  var whLeft = {}, sur = {}, out = [], none = [];
  function surOf(o) { return sur[o.k] || (sur[o.k] = []) }
  function surplus(o, d) { if (nz(o.on[d]) <= KEEP_MIN) return 0; var a = surOf(o); return a[d] === undefined ? (a[d] = nz(o.on[d]) - keepOf(I, o, d)) : a[d] }
  needs.forEach(function (n) {
    var o = n.o, left = n.nd, wh = o.k in whLeft ? whLeft[o.k] : nz(o.on[0]);
    if (wh > 0) { var q = Math.min(wh, left); whLeft[o.k] = wh - q; left -= q;
      out.push({ to: n.s, fr: 0, o: o, q: q, q0: q, on: n.on, inc: n.inc, tg: n.tg, r: n.r, frOn: wh, why: "المستودع عنده " + wh }) }
    // (v532، قرار محمد 22 ديسمبر) المستودع يرسل ما عنده، والباقي يُحوَّل من الفروع صاحبة الفائض في نفس اليوم، الأكبر فائضاً أولاً حتى يكتمل المطلوب (كان v504: لا تحويل ما دام المستودع عنده قطعة)
    while (left > 0) {
      var best = -1, bs = 0;
      for (var d = 1; d < I.NS; d++) { if (d === n.s) continue; var sp = surplus(o, d); if (sp > bs || (sp === bs && sp > 0 && rate(I, o, d) < rate(I, o, best))) { bs = sp; best = d } }
      if (best <= 0) break;
      { var q2 = Math.min(bs, left); surOf(o)[best] = bs - q2; left -= q2;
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
function memo(I, k, f, fn) { var M = I._m || (I._m = {}), key = k + JSON.stringify(f || {}); if (!M[key]) { if ((I._mn = (I._mn || 0) + 1) > 40) { I._m = M = {}; I._mn = 1 } M[key] = fn(I, f || {}) } return M[key] }
// (v493) نفس الفلتر = نفس الناتج بلا إعادة حساب (كل ضغطة كانت تعيد الحساب كله)
function shortages(I, f) { return memo(I, "sh", f, shortages0) }
function spread(I, f) { return memo(I, "sp", f, spread0) }
function shortages0(I, f) {
  var P = plan(I), sug = {}, rows = [], k, o, s;
  P.rows.forEach(function (p) { var key = p.o.k + "#" + p.to; (sug[key] = sug[key] || []).push(p) });
  var per = f.per || "ytd", from = per === "ytd" ? null : addD(I.to, -(+per - 1)), bySz = !!I.D.sz, clp = from ? soldCL(I, from, I.to, bySz) : null;
  for (k in I.cells) { o = I.cells[k]; if (!active(I, o.c) || !okF(I, o, f)) continue;
    for (s = 1; s < I.NS; s++) { if (f.br && f.br !== s) continue; var on = nz(o.on[s]); if (on >= 2 || !relevant(I, o, s)) continue;
      var sg = sug[k + "#" + s] || [], wh = nz(o.on[0]), it = I.item(o.c);
      var row = { s: s, c: o.c, nm: it[0], vn: it[1], l: o.l, z: o.z, on: on, wh: wh, inc: I.inc[s][k] || 0, sold: from ? (clp[s][bySz ? o.k : o.cl] || 0) : o.ytd[s], sg: sg };
      var co = 0; for (var j = 1; j < I.NS; j++) if (j !== s) co += nz(o.on[j]);
      row.s56 = I.cl56[s][o.cl] || 0; row.po = pastOut(I, o, s) ? 1 : 0;
      row.st = sg.length ? (sg[0].fr === 0 ? "wh" : "br") : wh > 0 || co > 0 ? "xs" : "no";
      if (f.st && f.st !== row.st && !(f.st === "sell" && row.sold > 0)) continue;
      rows.push(row) } }
  rows.sort(function (a, b) { return a.on - b.on || b.sold - a.sold || (a.c < b.c ? -1 : 1) });
  return { rows: rows, solds: from && !bySz ? "اللون" : "المقاس" };
}
function okF(I, o, f) {
  if (f.code && o.c.indexOf(U(f.code)) !== 0 && !(/[^\d-]/.test(f.code) && f.code.length > 2 && norm(I.item(o.c)[0]).toUpperCase().indexOf(norm(f.code).toUpperCase()) >= 0)) return false;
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
function spread0(I, f) {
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
    // 🩹 (v493) C = ناقص في فروع (صفر وعليه طلب أو نفد من فترة) وزائد في فروع أخرى عن حاجتها (3 قطع أو بيع 60 يوماً)، والمستودع أياً كان
    if (miss.length) { var sur = [], tot = 0; for (s = 1; s < I.NS; s++) { var on2 = nz(o.on[s]); if (on2 < 2) continue; var sp2 = on2 - keepOf(I, o, s); if (sp2 > 0) { sur.push({ s: s, sp: sp2, on: on2 }); tot += sp2 } }
      if (sur.length) { sur.sort(function (a, b) { return b.sp - a.sp }); C.push({ o: o, has: sur.map(function (x) { return x.s }), sur: sur, tot: tot, miss: miss, wh: wh }) } }
  }
  A.sort(function (a, b) { return b.miss.length - a.miss.length || b.wh - a.wh });
  B.sort(function (a, b) { return b.want.length - a.want.length });
  C.sort(function (a, b) { return b.miss.length - a.miss.length || b.tot - a.tot });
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
  var cur = { sold: 0, ret: 0 }, br = {}, brP = {}, code = {}, series = {}, codeBr = {}, cz = {}, k;
  I.D.sales.forEach(function (r) { var d = I.D.days[r[0]], s = r[1]; if (s === 0) return;
    if (f.br && f.br !== s) return; if (f.code && r[2].indexOf(U(f.code)) !== 0) return;
    if (f.vn && I.item(r[2])[1] !== f.vn) return; if (f.cl && U(r[3]) !== U(f.cl)) return;
    if (f.z && r[6] !== undefined && U(r[6]) !== U(f.z)) return;
    var net = r[4] - r[5];
    if (d >= from && d <= to) { cur.sold += r[4]; cur.ret += r[5]; br[s] = (br[s] || 0) + net; code[r[2]] = (code[r[2]] || 0) + net; series[d] = (series[d] || 0) + net;
      if (f.code) { var ck = s + "|" + r[3]; codeBr[ck] = (codeBr[ck] || 0) + net; var zk = U(r[3]) + "|" + U(r[6] || ""); cz[zk] = (cz[zk] || 0) + net } }
    else if (d >= pf && d <= pt) brP[s] = (brP[s] || 0) + net });
  var rank = Object.keys(br).map(function (s) { return { s: +s, q: br[s], p: brP[s] || 0 } }).sort(function (a, b) { return b.q - a.q });
  var cl = Object.keys(code).map(function (c) { return { c: c, q: code[c], nm: I.item(c)[0], vn: I.item(c)[1] } }).sort(function (a, b) { return b.q - a.q });
  // أقل الأصناف مبيعاً = أصناف عندها رصيد في الفروع (3 قطع أو أكثر) وباعت أقل شيء في الفترة (حتى صفر)
  var stockC = {}; for (k in I.cells) { var o = I.cells[k]; if (!active(I, o.c) || !okF(I, o, f)) continue; var t = 0; for (var s = 1; s < I.NS; s++) if (!f.br || f.br === s) t += nz(o.on[s]); if (t) stockC[o.c] = (stockC[o.c] || 0) + t }
  var low = Object.keys(stockC).filter(function (c) { return stockC[c] >= 3 }).map(function (c) { return { c: c, q: code[c] || 0, on: stockC[c], nm: I.item(c)[0], vn: I.item(c)[1] } }).sort(function (a, b) { return a.q - b.q || b.on - a.on });
  var days = []; for (var d = from; d <= to; d = addD(d, 1)) days.push([d, series[d] || 0]);
  var cb = Object.keys(codeBr).map(function (x) { var p = x.split("|"); return { s: +p[0], l: p.slice(1).join("|"), q: codeBr[x] } }).sort(function (a, b) { return b.q - a.q });
  var pt0 = 0; rank.forEach(function (x) { pt0 += x.p });
  return { n: n, cur: cur, net: cur.sold - cur.ret, prev: pt0, pf: pf, pt: pt, rank: rank, top: cl.slice(0, 15), low: low.slice(0, 15), days: days, codeBr: cb, cz: cz, nc: cl.length };
}

// ── 5) المشتريات: المستلم من الموردين + أوامر الشراء ──
function purch(I, f) {
  var v = {}, it = {}, mon = {}, tot = 0, vous = {}, cz = {}, lg = {};
  I.D.recv.forEach(function (r) { if (r[0] < f.from || r[0] > f.to) return; if (f.vn && r[1] !== f.vn) return; if (f.code && r[3].indexOf(U(f.code)) !== 0) return;
    if (f.cl && U(r[4]) !== U(f.cl)) return; if (f.z && U(r[5]) !== U(f.z)) return;
    var vk = r[2] || r[0], x = v[r[1]] = v[r[1]] || { vn: r[1], q: 0, vou: {}, codes: {}, last: "" }; x.q += r[6]; x.vou[vk] = 1; x.codes[r[3]] = 1; tot += r[6]; vous[vk] = 1; if (r[0] > x.last) x.last = r[0];
    var zk = U(r[4]) + "|" + U(r[5]); cz[zk] = (cz[zk] || 0) + r[6];
    var lk = r[0] + "|" + r[1], g = lg[lk] = lg[lk] || { d: r[0], vn: r[1], q: 0, codes: {} }; g.q += r[6]; g.codes[r[3]] = 1;
    var m = r[0].slice(0, 7); (mon[r[1]] = mon[r[1]] || {})[m] = (mon[r[1]][m] || 0) + r[6];
    var ik = r[3] + "|" + r[1]; var y = it[ik] = it[ik] || { c: r[3], vn: r[1], q: 0, last: "", vou: {} }; y.q += r[6]; if (r[0] > y.last) y.last = r[0]; y.vou[r[2] || r[0]] = 1 });
  var vl = Object.keys(v).map(function (k) { var x = v[k]; return { vn: k, q: x.q, nv: Object.keys(x.vou).length, nc: Object.keys(x.codes).length, m: mon[k], last: x.last } }).sort(function (a, b) { return b.q - a.q });
  var il = Object.keys(it).map(function (k) { var y = it[k]; return { c: y.c, vn: y.vn, q: y.q, last: y.last, nv: Object.keys(y.vou).length, nm: I.item(y.c)[0] } }).sort(function (a, b) { return b.q - a.q });
  var po = {}; I.D.po.forEach(function (r) { if (f.vn && r[2] !== f.vn) return; if (f.code && r[3].indexOf(U(f.code)) !== 0) return;
    var k = r[0] + "|" + r[2], x = po[k] = po[k] || { po: r[0], day: r[1], vn: r[2], ord: 0, rcv: 0 }; x.ord += r[6]; x.rcv += r[7] });
  var pl = Object.keys(po).map(function (k) { return po[k] }).filter(function (x) { return x.ord > x.rcv }).sort(function (a, b) { return a.day < b.day ? 1 : -1 });
  var months = []; for (var m = f.from.slice(0, 7); m <= f.to.slice(0, 7); m = addD(m + "-01", 32).slice(0, 7)) months.push(m);
  var log = Object.keys(lg).map(function (k) { var g = lg[k]; return { d: g.d, vn: g.vn, q: g.q, nc: Object.keys(g.codes).length } }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : b.q - a.q });
  return { tot: tot, nv: Object.keys(vous).length, vl: vl, il: il, po: pl, months: months, cz: cz, log: log };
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
// 🐺 (v493) أسئلة يجيبها هذا المحرك من جداول القسم نفسها (النواقص والتوزيع والتحويلات)، والباقي كله لـ«اسأل» الكامل (parseAsk في stkcore.js). null = ليس لي
var ASK_TR = /اقترح|حول |حوّل|تحويلات|انقل|نقل/, ASK_SH = /نواقص|ناقص|نقص|ينقص|نفد|نفذ|خلص|مخلص|خلصان|خلصت|خلصانه/, ASK_SU = /فايض|فائض|زياده|زايد|زائد|متكدس|مكدس|كثير عند|كتير عند/, ASK_DS = /توزيع|وزع|موزع/;
function ask(I, txt) {
  var t = norm(digits(txt)).toUpperCase().trim(), brs = findBr(I, txt).filter(function (s) { return s > 0 });
  if (/كم |مبيع|بعنا|اكثر|اقل|قارن|تقرير|متوسط|لماذا|ليش|ليه|اشتر|مشتر|سينفد/.test(t) && !/تتوفر|متوفر/.test(t)) return null;
  // «المطلوب اليوم» لكل الفروع، أو لفرع بعينه
  if (/^(ما|ايه|وش|ايش)?\s*(هو)?\s*المطلوب\s*(مني|مننا)?\s*(عمله)?\s*(اليوم|النهارده)?\s*[؟?]?$/.test(t) || /^(ما|هات|اعرض|وريني)?\s*(هي)?\s*(نواقص|تحويلات)\s*(كل)?\s*(الفروع)\s*(اليوم|المقترحه)?\s*[؟?]?$/.test(t)) return { k: "day" };
  var w = t.split(/[\s،؟?.!:]+/).filter(Boolean), code = "", i, n;
  for (i = 0; i < w.length; i++) if (I.byCode[w[i]]) { code = w[i]; break }
  var unk = w.filter(function (x) { return /^\d{4,6}(-\d+)?$/.test(x) && !I.byCode[x] }); if (unk.length) return null;
  if ((n = w.filter(function (x) { return I.byCode[x] }).length) > 1) return null;
  var tr = ASK_TR.test(t), sh = ASK_SH.test(t), su = ASK_SU.test(t), ds = ASK_DS.test(t);
  if (/مقاس|لون |الوان/.test(t) && !tr) return null;
  if (code && (tr || sh || su || ds)) return { k: "dst", code: code, br: brs[0] || 0 };
  if (code) return null;
  if (/يبيع|بيع/.test(t) && /لا تتوفر|لا يتوفر|غير متوفر|مش موجود|لا يوجد|مش عند|مو موجود/.test(t) && brs.length >= 2) return { k: "gap", a: brs[0], b: brs[1] };
  var rest = w.filter(function (x) { return !/^(ما|هي|هو|ايه|في|فرع|الفرع|من|لتغطيه|تغطيه|كل|عند|اعرض|هات|وريني|اريد|ابي|ابغي|عايز|لي|ل|الي|المقترحه|المقترح|اليوم|الان|دلوقتي|الكود|كود|الاكواد|اكواد|الصنف|الاصناف|اصناف|اللي|التي|الذي|المطلوب|مطلوب)$/.test(x) && !ASK_TR.test(x + " ") && !ASK_SH.test(x) && !ASK_SU.test(x) });
  if (brs.length !== 1) return null;
  var al = norm((ALIAS[I.D.st[brs[0]][0]] || []).concat([I.D.st[brs[0]][2] || ""]).join(" ")).toUpperCase() + " " + I.D.st[brs[0]][0];
  if (rest.some(function (x) { return al.indexOf(x.replace(/^(لل|ل|ب)/, "")) < 0 && al.indexOf(x) < 0 })) return null;// كلمة زائدة (مورد، اسم صنف، فترة) = سؤال أدق من هذا
  if (tr || /مطلوب/.test(t)) return { k: "trp", br: brs[0] };
  if (sh) return { k: "sh", br: brs[0] };
  return null;
}
// اسم الصنف بالعربي والاسم في النظام إنجليزي: «كشمير» = KASHMIR، «لومال» = LEMALE. هيكل الحروف الساكنة فقط
var SKA = { "ك": "K", "ق": "K", "ش": "X", "ج": "J", "غ": "G", "ب": "B", "ف": "F", "س": "S", "ص": "S", "ث": "S", "ت": "T", "ط": "T", "د": "D", "ض": "D", "ذ": "D", "ز": "Z", "ظ": "Z", "ر": "R", "ل": "L", "م": "M", "ن": "N", "ه": "H", "ح": "H", "خ": "K" };
function dbl(x) { return x.replace(/(.)\1+/g, "$1") }
function skA(w) { var o = ""; for (var i = 0; i < w.length; i++) o += SKA[w[i]] || ""; return dbl(o) }
function skL(w) { return dbl(U(w).replace(/SCH|SH|CH/g, "X").replace(/PH/g, "F").replace(/KH/g, "K").replace(/C(?=[EIY])/g, "S").replace(/X(?=$|[^A-Z])/g, "X").replace(/[CQ]/g, "K").replace(/P/g, "B").replace(/V/g, "F").replace(/[^A-Z]|[AEIOUWY]/g, "")) }
var LAS = /^(BLACK|BROWN|BROWEN|WHITE|BLUE|GREEN|GREY|GRAY|RED|BEIGE|CAMEL|NAVY|GOLD|PINK|OFF|THE|SMOOTH|CORN|NUBUCK|LEATHER|DEEP|ARMY)$/, ARS = /^(ما|من|في|فين|وين|اين|كم|كل|علي|الي|عن|هذا|هذه|اي|انهي|اللي|قارن|قارني|فرع|فروع|الفروع|كود|الكود|صنف|الصنف|مبيعات|المبيعات|بيع|مبيع|اكثر|اقل|افضل|رصيد|مخزون|تقرير|متوسط|معدل|امس|اليوم|الاسبوع|الشهر|السنه|مقاس|لون|اسود|ابيض|بني|ازرق|اخضر|كحلي|رمادي|بيج|بلاك|براون|ناقص|نواقص|زايد|زياده|زائد|فايض|فائض|مخلص|خلص|نفد|توزيع|وزع|حول|تحويل|تحويلات|اقترح|ليه|لماذا|مين|عنده|عند|اكواد|اصناف|مورد|قديم|جديد)$/;
function nameIdx(I) {
  if (I._nx) return I._nx;
  return (I._nx = Object.keys(I.byCode).filter(function (c) { return I.item(c)[0] }).map(function (c) {
    var ws = norm(I.item(c)[0]).split(/[\s+.\/-]+/).filter(function (x) { return x && !/^\d+$/.test(x) }), sold = 0; I.byCode[c].forEach(function (o) { sold += yAll(I, o) });
    return { c: c, ar: ws.filter(function (x) { return /[\u0600-\u06FF]/.test(x) }), la: ws.filter(function (x) { return /[A-Za-z]{2}/.test(x) }).map(function (x) { return { w: U(x).replace(/[^A-Z]/g, ""), k: skL(x) } }).filter(function (x) { return !LAS.test(x.w) }), n: ws.length, sold: sold } })) }
// {codes:[الأقرب أولاً], words:[الكلمات المطابقة]} أو null. لا بد من كلمة واحدة على الأقل تطابق اسماً إنجليزياً (الأسماء العربية يفهمها «اسأل» وحده)
function nameHit(I, txt) {
  var W0 = norm(digits(txt)).split(/[\s،؟?.!:]+/).filter(Boolean), X = nameIdx(I), hits = [], best = 0, arB = 0, arH = [];
  if (W0.some(function (x) { return I.byCode[U(x)] })) return null;
  var T = W0.map(function (x) { var a = /[\u0600-\u06FF]/.test(x), y = x.replace(/^ال(?=...)/, ""); return { w: x, y: y, a: a, k: a ? skA(y) : "", l: a ? "" : U(x).replace(/[^A-Z]/g, "") } });
  var brw = {}; Object.keys(ALIAS).forEach(function (k) { ALIAS[k].forEach(function (a) { norm(a).split(" ").forEach(function (b) { brw[b] = 1 }) }) });
  X.forEach(function (x) { var ws = [], la = 0;
    T.forEach(function (q) { if (brw[q.w] || ARS.test(q.w) || ARS.test(q.y)) return;
      if (q.a && x.ar.some(function (n) { return n === q.w || n === q.y || n.replace(/^ال/, "") === q.y })) { if (q.y.length > 2) ws.push(q.w) }
      else if (x.la.some(function (n) { return q.l.length > 2 ? n.w === q.l : q.k.length > 2 && n.k === q.k && Math.abs(n.w.length - q.y.length) <= 4 })) { ws.push(q.w); la++ } });
    var h = { c: x.c, ws: ws, n: x.n, sold: x.sold };
    if (la) { hits.push(h); best = Math.max(best, ws.length) } else if (ws.length) { arH.push(h); arB = Math.max(arB, ws.length) } });
  if (!hits.length || arB > best) return null;// اسم عربي كامل يطابق أكثر («شال كشمير») = يفهمه «اسأل» وحده
  if (arB === best) hits = hits.concat(arH.filter(function (h) { return hits.some(function (g) { return g.ws.join() === h.ws.join() }) }));
  hits = hits.filter(function (h) { return h.ws.length === best });
  var cs = {}; hits.forEach(function (h) { cs[h.c] = 1 });
  hits = hits.filter(function (h) { var b = h.c.replace(/\s*-\s*T$/, ""); return b === h.c || !cs[b] });// التستر لا يزاحم العطر نفسه
  hits.sort(function (a, b) { return b.sold - a.sold });
  return { codes: hits.map(function (h) { return h.c }), one: hits.length === 1 ? hits[0].c : "", words: hits[0].ws };
}
// السؤال بعد وضع الكود مكان الاسم: «عطر كشمير مخلص فين» ← «31002 مخلص فين»
function nameQ(I, txt) { var h = nameHit(I, txt); if (!h) return null;
  var mk = function (code) { var put = 0; return String(txt).split(/(\s+)/).map(function (w) { var x = norm(w.replace(/[،؟?.!:]/g, "")); if (x && h.words.indexOf(x) >= 0) { if (put) return ""; put = 1; return code } return w }).join("").replace(/\s+/g, " ").trim() };
  return h.one ? { h: h, q: mk(h.one) } : { h: h, q: "", opt: h.codes.slice(0, 8).map(function (c) { return { c: c, nm: I.item(c)[0], q: mk(c) } }) } }
// توزيع كود واحد على كل الفروع: نفد / ناقص مقاسات / زائد / مضبوط، وما يُقترح لكل خانة ناقصة
function dist(I, code) {
  var c = U(code), L = I.byCode[c]; if (!L) return null;
  var P = plan(I).rows.filter(function (p) { return p.o.c === c }), SH = shortages(I, { code: c }).rows.filter(function (r) { return r.c === c }), rows = [], idle = 0, wh = 0;
  L.forEach(function (o) { wh += o.on[0] || 0 });
  for (var s = 1; s < I.NS; s++) { var on = 0, raw = 0, y = 0, inc = 0, sp = 0, cl = {}, s56 = 0;
    L.forEach(function (o) { on += nz(o.on[s]); raw += o.on[s] || 0; y += nz(o.ytd[s]); inc += I.inc[s][o.k] || 0; cl[o.cl] = 1; var k = nz(o.on[s]); if (k > KEEP_MIN) sp += nz(k - keepOf(I, o, s)) });
    Object.keys(cl).forEach(function (k) { s56 += nz(I.cl56[s][k] || 0) });
    var miss = SH.filter(function (r) { return r.s === s }), give = P.filter(function (p) { return p.fr === s }).reduce(function (t, p) { return t + p.q }, 0), get = P.filter(function (p) { return p.to === s });
    if (!on && !y && !inc && !miss.length) { idle++; continue }
    rows.push({ s: s, on: nz(raw), y: y, s56: s56, inc: inc, sp: sp, miss: miss, give: give, get: get, st: !on && (miss.length || y >= PAST_MIN) ? "z" : miss.length ? "m" : sp > 0 ? "x" : "k" }) }
  var W1 = { z: 0, m: 1, x: 2, k: 3 }; rows.sort(function (a, b) { return W1[a.st] - W1[b.st] || (a.st === "x" ? b.sp - a.sp : b.y - a.y) });
  return { c: c, nm: I.item(c)[0], wh: nz(wh), rows: rows, idle: idle, nv: L.length, plan: P, q: P.reduce(function (t, p) { return t + p.q }, 0) };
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
// (v497) تشكيلة مكسورة: الفرع عنده رصيد من اللون لكن المقاسات التي يطلبها العملاء نفدت منه.
// نصيب المقاس = بيع الشركة لهذا المقاس ÷ بيع اللون هذه السنة. «المطلوبة» = الأعلى نصيباً حتى CV.core.
var CV = { minT: 30, minOn: 4, minSold: 3, core: 0.6, bad: 0.5, miss: 2 };
function curve(I, f) {
  f = f || {}; var P = plan(I), byP = {}, whUse = {}, out = [], i, s, cl;
  P.rows.forEach(function (p) { if (!byP[p.o.k + "#" + p.to]) byP[p.o.k + "#" + p.to] = p; if (p.fr === 0) whUse[p.o.k] = (whUse[p.o.k] || 0) + p.q });
  var left = {};
  for (cl in I.byCL) { var L = I.byCL[cl]; if (L.length < 3 || !active(I, L[0].c) || !okF(I, L[0], { code: f.code, vn: f.vn, cl: f.cl })) continue;
    var co = [], T = 0; for (i = 0; i < L.length; i++) { var v = 0; for (s = 1; s < I.NS; s++) if (I.br.indexOf(s) >= 0) v += nz(L[i].ytd[s]); co.push(v); T += v }
    if (T < CV.minT) continue;
    var ord = co.map(function (x, ix) { return ix }).sort(function (a, b) { return co[b] - co[a] }), core = {}, cum = 0;
    for (i = 0; i < ord.length && cum < CV.core; i++) { core[ord[i]] = 1; cum += co[ord[i]] / T }
    for (var bi = 0; bi < I.br.length; bi++) { s = I.br[bi]; if (f.br && f.br !== s) continue;
      var tot = 0, sold = 0, cov = 0, dead = 0, live = 0, miss = [], cells = [];
      for (i = 0; i < L.length; i++) { var o = L[i], on = nz(o.on[s]), inc = I.inc[s][o.k] || 0; tot += on; sold += nz(o.ytd[s]); if (on || inc) cov += co[i] / T;
        if (core[i]) { live += on; if (!on && !inc) miss.push(i) } else dead += on;
        cells.push({ o: o, sh: co[i] / T, core: core[i] ? 1 : 0, on: on, inc: inc }) }
      if (tot < CV.minOn || sold < CV.minSold || cov >= CV.bad || miss.length < CV.miss) continue;
      if (f.z && !miss.some(function (ix) { return U(L[ix].z) === U(f.z) })) continue;
      var fix = miss.map(function (ix) { var o2 = L[ix], p = byP[o2.k + "#" + s]; if (p) return { o: o2, k: p.fr ? "t" : "w", p: p, fr: p.fr };
        if (left[o2.k] === undefined) left[o2.k] = nz(o2.on[0]) - (whUse[o2.k] || 0);
        if (left[o2.k] >= 1) { var q = left[o2.k]; left[o2.k]--; return { o: o2, k: "w", fr: 0, p: { o: o2, to: s, fr: 0, q: 1, on: 0, inc: 0, frOn: q, tg: 1, r: 0, why: "تكملة التشكيلة", cv: 1 } } }
        var b = 0, bq = 0; I.br.forEach(function (x) { var v2 = nz(o2.on[x]); if (x !== s && v2 >= 3 && v2 > bq) { b = x; bq = v2 } });
        return b ? { o: o2, k: "i", fr: b, q: bq } : { o: o2, k: "x" } });
      out.push({ k: s + "#" + cl, s: s, cl: cl, c: L[0].c, l: L[0].l, cells: cells, tot: tot, cov: cov, dead: dead, live: live, fix: fix, sold: sold }) } }
  return out;
}
var API = { curve: curve, CV: CV, setOpt: setOpt, opt: opt, okF: okF, pastOut: pastOut, nameHit: nameHit, nameQ: nameQ, dist: dist, fromStock: fromStock, needYm: needYm, build: build, plan: plan, shortages: shortages, spread: spread, lookup: lookup, sales: sales, purch: purch, ask: ask, where: where, surplusOf: surplusOf, gap: gap, rate: rate, norm: norm, addD: addD, ageD: ageD, U: U, K: { KEEP_MIN: KEEP_MIN, KEEP_DAYS: KEEP_DAYS, WIN: WIN, STALE: STALE, OVER_DAYS: OVER_DAYS, OVER_MIN: OVER_MIN } };
export default API;
export { curve, setOpt, opt, okF, nameHit, nameQ, dist, fromStock, needYm, build, plan, shortages, spread, lookup, sales, purch, ask, where, surplusOf, gap, rate, norm, addD, ageD, U };
