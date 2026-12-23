// ❌⭕ (v547) إكس أو تاسومة: قواعد اللعبة والكمبيوتر. ملف نقي بلا DOM ولا شبكة: يتحمّل في المتصفح وفي node (الاختبار dev-tools/pg/test-xocore.mjs).
// نفس القواعد مكتوبة في القاعدة (priv.xo_eval في 002_rules.sql) لأن مباريات الأونلاين تُحكَم هناك، وtest-xo.mjs يقارن الاثنين.
//
// اللوحة 9 خانات (0 أعلى اليمين في القراءة من اليسار: 0 1 2 / 3 4 5 / 6 7 8). mv = قائمة الخانات بترتيب اللعب، واللاعب 0 هو من بدأ الجولة.
//   "c" الكلاسيكية: ثلاث قطع على خط واحد تفوز، وامتلاء اللوحة تعادل.
//   "i" بلا تعادل: لكل لاعب 3 قطع فقط؛ القطعة الرابعة تُخفي أقدم قطعة له (الخانة القديمة ليست متاحة قبل اختفائها).
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const KEEP = 3;       // عدد القطع الباقية لكل لاعب في «بلا تعادل»
export const CAP = 200;      // حد الحركات في «بلا تعادل»: بعده تعادل (حماية من مباراة لا تنتهي)
export const okV = v => v === "c" || v === "i";

const lineOf = q => { for (let i = 0; i < LINES.length; i++) { const L = LINES[i]; if (q.indexOf(L[0]) >= 0 && q.indexOf(L[1]) >= 0 && q.indexOf(L[2]) >= 0) return L } return null };

// حالة اللوحة بعد الحركات. ترجع null لو فيها حركة غير صحيحة (خانة مشغولة، رقم خطأ، لعب بعد النهاية)
// {b: 9 خانات (-1 فارغة، 0، 1)، q: [قطع اللاعب 0، قطع اللاعب 1] الأقدم أولاً، n, turn, win (-1/0/1), line, draw, over, gone: الخانة التي أخفتها آخر حركة، old: الخانة التي ستختفي مع حركة صاحب الدور}
export function play(v, mv) {
  if (!okV(v) || !Array.isArray(mv)) return null;
  const q = [[], []]; let win = -1, line = null, gone = -1;
  for (let i = 0; i < mv.length; i++) {
    const c = mv[i], p = i % 2;
    if (win >= 0 || i >= (v === "c" ? 9 : CAP)) return null;
    if (typeof c !== "number" || c !== Math.floor(c) || c < 0 || c > 8 || q[0].indexOf(c) >= 0 || q[1].indexOf(c) >= 0) return null;
    q[p].push(c); gone = v === "i" && q[p].length > KEEP ? q[p].shift() : -1;
    line = lineOf(q[p]); if (line) win = p;
  }
  const b = [-1, -1, -1, -1, -1, -1, -1, -1, -1]; q[0].forEach(c => { b[c] = 0 }); q[1].forEach(c => { b[c] = 1 });
  const n = mv.length, turn = n % 2, draw = win < 0 && n >= (v === "c" ? 9 : CAP);
  return { b, q, n, turn, win, line, draw, over: win >= 0 || draw, gone, old: v === "i" && win < 0 && q[turn].length === KEEP ? q[turn][0] : -1 };
}
export const free = s => { const a = []; for (let i = 0; i < 9; i++) if (s.b[i] < 0) a.push(i); return a };

// ===== الكمبيوتر =====
// قيمة الحركة من وجهة نظر من يلعبها: موجب = يفوز (الأكبر أسرع)، سالب = يخسر (الأصغر أسرع)، صفر = لا فائز مع لعب صحيح من الطرفين
const BIG = 1000;
const MEM = new Map();
function negC(me, op, n) {                       // الكلاسيكية: بحث كامل. me/op أقنعة 9 بت لصاحب الدور ومنافسه
  const k = me * 512 + op; const h = MEM.get(k); if (h !== undefined) return h;
  let best = -BIG;
  if (n === 9) best = 0;
  else for (let c = 0; c < 9; c++) { const m = 1 << c; if ((me | op) & m) continue; const w = me | m; const s = MASK.some(L => (w & L) === L) ? BIG - 1 : shrink(-negC(op, w, n + 1)); if (s > best) best = s }
  MEM.set(k, best); return best;
}
const MASK = LINES.map(L => (1 << L[0]) | (1 << L[1]) | (1 << L[2]));
const shrink = s => s > 0 ? s - 1 : s < 0 ? s + 1 : 0;
const mask = q => q.reduce((a, c) => a | (1 << c), 0);

// «بلا تعادل»: الحالة = قطع صاحب الدور بترتيبها ثم قطع منافسه. كل الحالات الكاملة (3 و3) تُحل مرة واحدة من النهاية إلى البداية
// (60,480 حالة)، فالكمبيوتر المحترف يعرف نتيجة أي وضع بالضبط. VAL: موجب = يفوز بعد كذا حركة، سالب = يخسر بعد كذا، 0 = تستمر.
let VAL = null;
const key = (a, b) => { let k = 0; for (let i = 0; i < 3; i++) k = k * 10 + (i < a.length ? a[i] + 1 : 0); for (let i = 0; i < 3; i++) k = k * 10 + (i < b.length ? b[i] + 1 : 0); return k };
export function solveI() {
  if (VAL) return VAL; const val = new Int16Array(1000000), st = [], suc = [];
  for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) { if (b === a) continue; for (let c = 0; c < 9; c++) { if (c === a || c === b) continue; const me = [a, b, c];
    for (let d = 0; d < 9; d++) { if (me.indexOf(d) >= 0) continue; for (let e = 0; e < 9; e++) { if (e === d || me.indexOf(e) >= 0) continue; for (let f = 0; f < 9; f++) { if (f === d || f === e || me.indexOf(f) >= 0) continue;
      const op = [d, e, f]; if (lineOf(op) || lineOf(me)) continue;          // خط موجود = الجولة انتهت قبلها
      const k = key(me, op), to = []; let w = false;
      for (let x = 0; x < 9; x++) { if (me.indexOf(x) >= 0 || op.indexOf(x) >= 0) continue; const nx = [b, c, x]; if (lineOf(nx)) { w = true; break } to.push(key(op, nx)) }
      if (w) val[k] = 1; else { st.push(k); suc.push(to) } } } } } }
  for (let d = 2, more = true, idle = 0; more || idle < 2; d++) {
    more = false;
    for (let i = 0; i < st.length; i++) { const k = st[i]; if (val[k]) continue; const T = suc[i]; let all = true, w = false;
      for (let j = 0; j < T.length; j++) { const s = val[T[j]]; if (s < 0 && s === -(d - 1)) { w = true; break } if (!(s > 0 && s < d)) all = false }
      if (w) { val[k] = d; more = true } else if (all && T.length) { val[k] = -d; more = true } }
    idle = more ? 0 : idle + 1;
  }
  VAL = val; return val;
}
const MEMI = new Map();
function negI(me, op) {
  if (me.length === KEEP && op.length === KEEP) { const s = solveI()[key(me, op)]; return s > 0 ? BIG - s : s < 0 ? -BIG - s : 0 }
  const k = key(me, op), h = MEMI.get(k); if (h !== undefined) return h; let best = -BIG;
  for (let x = 0; x < 9; x++) { if (me.indexOf(x) >= 0 || op.indexOf(x) >= 0) continue; const nx = me.concat([x]); if (nx.length > KEEP) nx.shift(); const s = lineOf(nx) ? BIG - 1 : shrink(-negI(op, nx)); if (s > best) best = s }
  MEMI.set(k, best); return best;
}
// قيمة كل حركة متاحة: [{c, s}]
export function rate(v, mv) {
  const s = play(v, mv); if (!s || s.over) return []; const me = s.q[s.turn], op = s.q[1 - s.turn];
  return free(s).map(c => { const nx = me.concat([c]); if (v === "i" && nx.length > KEEP) nx.shift();
    return { c, s: lineOf(nx) ? BIG - 1 : v === "c" ? shrink(-negC(mask(op), mask(nx), s.n + 1)) : shrink(-negI(op, nx)) } });
}
// كم رداً خاطئاً متاحاً للمنافس بعد هذه الحركة (المحترف يفضّل الحركة التي يسهل الخطأ بعدها)
function traps(v, mv, c) { const R = rate(v, mv.concat([c])); return R.length ? R.filter(x => x.s < 0).length / R.length : 0 }
// المستويات: 0 سهل، 1 متوسط، 2 محترف (لا يخطئ أبداً). r = دالة عشوائية 0..1
export function think(v, mv, level, r) {
  const rnd = r || Math.random, R = rate(v, mv); if (!R.length) return -1;
  const pick = a => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))].c;
  const wins = R.filter(x => x.s === BIG - 1), safe = R.filter(x => x.s !== -(BIG - 2));      // safe = لا تترك للمنافس فوزاً في حركته التالية
  if (level < 2) {
    const k = level === 1 ? [1, 0.92, 0.45] : [0.7, 0.35, 0];                                  // [يرى الفوز، يرى الخطر، يلعب أفضل حركة]
    if (wins.length && rnd() < k[0]) return pick(wins);
    const P = safe.length && rnd() < k[1] ? safe : R;
    if (rnd() < k[2]) { const m = Math.max.apply(null, P.map(x => x.s)); return pick(P.filter(x => x.s === m)) }
    return pick(P);
  }
  const m = Math.max.apply(null, R.map(x => x.s)); let B = R.filter(x => x.s === m);
  if (B.length > 1 && m <= 0) { const T = B.map(x => ({ c: x.c, t: traps(v, mv, x.c) })), t = Math.max.apply(null, T.map(x => x.t)); B = T.filter(x => x.t > t - 1e-9) }
  return pick(B);
}
// نقاط لوحة الأبطال (أونلاين فقط، وتحسبها القاعدة وحدها بنفس الأرقام)
export const PTS = { w: 30, d: 10, l: 0 }, DAYMAX = 10;      // DAYMAX = جولات بنقاط لكل اثنين في اليوم
export const TURN = 30;                                      // ثواني الدور أونلاين
