// 🎱 (v432) بلياردو تاسومة: المحرك النقي (فيزياء الطاولة + قواعد الثماني كرات + لاعب الكمبيوتر).
// بلا DOM ولا شبكة: يتحمّل في المتصفح وفي node (الاختبار dev-tools/pg/test-blcore.mjs).
// الحساب داخل المحاكاة بالجمع والضرب والقسمة والجذر فقط (بلا sin/cos/hypot) حتى تطلع نفس النتيجة على كل الأجهزة في اللعب أونلاين.
// الوحدات: الطاولة W×H، الكرة 0 = البيضاء، 1–7 سادة، 8 السوداء، 9–15 مخططة.
export const W = 1000, H = 500, R = 12.5, DT = 1 / 240, VMAX = 2900, HEAD = W / 4, FOOT = W * 3 / 4;
const D2 = 4 * R * R;
// (v435) كل كرة لها سرعة (vx,vy) و«سرعة الدوران» (ux,uy) = نصف القطر × السرعة الزاوية. لو تساوتا الكرة تتدحرج، وإلا تنزلق على القماش.
const MUS = 560;                            // الانزلاق: تباطؤ احتكاك القماش (وحدة/ث²)، والدوران يكسب 2.5 ضعفه (كرة مصمتة)
const FA = 70, FK = 0.2, STOP = 3;          // التدحرج: تباطؤ ثابت صغير + جزء يتناسب مع السرعة (ناعم بلا وقفة مفاجئة)، وحد التوقف
const SOFT = 0.055;                         // (v589) أقل ضربة تتحرك فعلاً: كانت أخف الضربات تقف قبل أن تصل فتُحسب خطأ. الضربات المتوسطة والقوية كما هي
const EB = 0.95, EJ = 0.62;                 // ارتداد كرة-كرة، كرة-فك الجيب
const EW0 = 0.88, EW1 = 0.18, CT = 0.95, CU = 0.3; // الحافة: الارتداد يقل مع السرعة (0.88 ← 0.70)، الاحتكاك على طولها، وما يبقى من الدوران معكوساً
const SPINV = 1.3;                          // أقصى دوران من العصا (دفع/سحب) نسبة إلى سرعة الضربة
// (v461) الدوران الجانبي ws حول المحور الرأسي: يضيف سرعة على طول الحافة عند الارتداد (يمين = الكرة ترتد لجهة يمين الضارب) ويقل مع الوقت ومع كل حافة
const SIDEV = 0.35, SKICK = 0.9, SKEEP = 0.4, SDECAY = 1 - 0.9 * DT;
// ===== (v549) هندسة الجيوب بمقاس طاولات البطولات =====
// MC = بُعد أنف الحافة عن الركن (فتحة الركن 45 = 1.8 كرة)، MS = نصف فتحة الجيب الأوسط (53 = 2.1 كرة)، CD = عمق الحافة المطاطية.
// أوجه الفكوك مائلة كالطاولة الحقيقية: 142° في الأركان و104° في الأوسط، فالكرة المنحرفة تصطدم بالوجه وترتد بدل أن تسقط.
const MC = 32, MS = 26.5, CD = 15;
const C1 = 0.7880108, C2 = 0.6156615, E1 = 0.2419219, E2 = 0.9702957, LC = CD / C2, LS = CD / E2;
// (v550) المقاس الرسمي لفتحة الركن 4.5 إلى 4.63 بوصة = كرتان، وللأوسط 5 إلى 5.13 = 2.25 كرة، وفتحتنا أضيق منه: 1.81 و2.12.
// الحفرة نفسها صغرت مع بقاء عمق الرف (بُعد خط الأنف عن حافة الحفرة): الركن 35 = 1.4 كرة، والأوسط 32 = 1.28 كرة.
// الجيوب: [x, y, نصف قطر الحفرة]. الكرة تسقط عندما يصل مركزها فوق الحفرة (خلف خط الأنف)
export const POCKETS = [[-6.5, -6.5, 17.5], [W / 2, -16, 16], [W + 6.5, -6.5, 17.5], [-6.5, H + 6.5, 17.5], [W / 2, H + 16, 16], [W + 6.5, H + 6.5, 17.5]];
// الحواف: [x0, y0, اتجاه x, اتجاه y, الطول, العمودي x, العمودي y, 1 حافة / 0 وجه فك]، والأنوف نقط
const SEG = [], NOSE = [];
// القطع المطاطية الستة للرسم: [رأس خلفي, رأس خلفي, أنف, أنف] (نفس أرقام المحاكاة، فما تراه هو ما تلمسه الكرة)
export const CUSH = [];
(function () {
  const put = (fx, fy) => (x0, y0, dx, dy, L, nx, ny, r) => { const a = fx ? W - x0 : x0, b = fy ? H - y0 : y0; SEG.push([a, b, fx ? -dx : dx, fy ? -dy : dy, L, fx ? -nx : nx, fy ? -ny : ny, r]) };
  for (let fy = 0; fy < 2; fy++) for (let fx = 0; fx < 2; fx++) {
    const p = put(fx, fy), X = v => fx ? W - v : v, Y = v => fy ? H - v : v;
    p(MC, 0, 1, 0, W / 2 - MS - MC, 0, 1, 1); p(MC, 0, -C1, -C2, LC, -C2, C1, 0); p(W / 2 - MS, 0, E1, -E2, LS, E2, E1, 0);
    NOSE.push([X(MC), Y(0)], [X(W / 2 - MS), Y(0)]);
    CUSH.push([X(MC - C1 * LC), Y(-CD), X(W / 2 - MS + E1 * LS), Y(-CD), X(W / 2 - MS), Y(0), X(MC), Y(0)]);
  }
  for (let fx = 0; fx < 2; fx++) {
    const X = v => fx ? W - v : v; put(fx, 0)(0, MC, 0, 1, H - 2 * MC, 1, 0, 1); put(fx, 0)(0, MC, -C2, -C1, LC, C1, -C2, 0); put(fx, 1)(0, MC, -C2, -C1, LC, C1, -C2, 0);
    NOSE.push([X(0), MC], [X(0), H - MC]); CUSH.push([X(-CD), MC - C1 * LC, X(-CD), H - MC + C1 * LC, X(0), H - MC, X(0), MC]);
  }
})();
export const VER = 4;                       // إصدار المحرك: جهازان بإصدارين مختلفين لا يلعبان معاً أونلاين (نفس الضربة تعطي نتيجتين)
const STEP = 3;                             // أقصى مسافة تتحركها الكرة بين فحصين

// مولّد أرقام بالبذرة (نفس البذرة = نفس الترتيب على الجهازين)
export function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
export const grpOf = id => id === 0 || id === 8 ? 0 : id < 8 ? 1 : 2;

// ===== بداية اللعبة ورصّ المثلث =====
export function newGame(seed) {
  const rnd = rng(seed || 1), b = [], GAP = 0.4, S = 2 * R + GAP, DX = S * 0.8660254, pos = [];
  for (let r = 0; r < 5; r++) for (let k = 0; k <= r; k++) pos.push([FOOT + r * DX, H / 2 + (k - r / 2) * S]);
  const sol = [1, 2, 3, 4, 5, 6, 7], str = [9, 10, 11, 12, 13, 14, 15];
  const pick = a => a.splice(Math.floor(rnd() * a.length), 1)[0];
  const at = new Array(15), flip = rnd() < 0.5;
  at[4] = 8; at[10] = flip ? pick(sol) : pick(str); at[14] = flip ? pick(str) : pick(sol);
  const rest = sol.concat(str);
  for (let i = 0; i < 15; i++) if (at[i] === undefined) at[i] = pick(rest);
  b[0] = { id: 0, x: HEAD, y: H / 2, vx: 0, vy: 0, on: true };
  for (let i = 0; i < 15; i++) b[at[i]] = { id: at[i], x: pos[i][0], y: pos[i][1], vx: 0, vy: 0, on: true };
  return { b, turn: 0, grp: [0, 0], brk: true, hand: true, kit: true, over: false, win: -1, why: "", n: 0, seed: seed || 1 };
}
export const left = (G, g) => G.b.filter(x => x.on && grpOf(x.id) === g).length;
// الكرات التي يحق للاعب أن يصدمها أولاً
export function legal(G) {
  const own = G.grp[G.turn], on = G.b.filter(x => x.on && x.id !== 0);
  if (G.brk) return on.map(x => x.id);
  if (!own) { const a = on.filter(x => x.id !== 8); return (a.length ? a : on).map(x => x.id) }
  const a = on.filter(x => grpOf(x.id) === own); return a.length ? a.map(x => x.id) : [8];
}
// كرات كل لاعب الباقية (للعرض)
export const mine = (G, seat) => G.grp[seat] ? G.b.filter(x => x.on && grpOf(x.id) === G.grp[seat]).map(x => x.id) : [];

// ===== وضع الكرة البيضاء باليد =====
export function canPlace(G, x, y) {
  if (!(x >= R + 1 && x <= (G.kit ? HEAD : W - R - 1) && y >= R + 1 && y <= H - R - 1)) return false;
  for (let i = 1; i < 16; i++) { const o = G.b[i]; if (!o.on) continue; const dx = o.x - x, dy = o.y - y; if (dx * dx + dy * dy < (2 * R + 0.5) * (2 * R + 0.5)) return false }
  return true;
}
export function place(G, x, y) { if (!G.hand || !canPlace(G, x, y)) return false; const c = G.b[0]; c.x = x; c.y = y; c.on = true; return true }
function freeSpot(G, x0, y0, id) {
  const alt = n => (n % 2 ? -1 : 1) * Math.ceil(n / 2);
  for (let k = 0; k < 600; k++) {
    const x = id === 8 ? x0 + k * 3 : x0 + alt(k % 15) * 28, y = id === 8 ? y0 : y0 + alt(Math.floor(k / 15)) * 28;
    if (x < R + 1 || x > W - R - 1 || y < R + 1 || y > H - R - 1) continue;
    let ok = true;
    for (let i = 0; i < 16 && ok; i++) { const o = G.b[i]; if (!o.on || o.id === id) continue; const dx = o.x - x, dy = o.y - y; if (dx * dx + dy * dy < (2 * R + 0.5) * (2 * R + 0.5)) ok = false }
    if (ok) return [x, y];
  }
  return [x0, y0];
}

// ===== المحاكاة =====
// يبدأ ضربة: (dx,dy) اتجاه بطول 1، p القوة من 0 إلى 1 (منحنى: الضربات الخفيفة أدق، والكسر أقوى ×1.35)، spin من -1 (سحب) إلى 1 (دفع)، side من -1 (يسار) إلى 1 (يمين)
export function startShot(G, dx, dy, p, spin, side) {
  const b = G.b.map(o => ({ id: o.id, x: o.x, y: o.y, vx: 0, vy: 0, ux: 0, uy: 0, ws: 0, on: o.on }));
  const q = Math.max(0.04, Math.min(1, p)), v = VMAX * (q * (0.58 + 0.42 * q) + SOFT * (1 - q) * (1 - q)) * (G.brk ? 1.35 : 1), sp = Math.max(-1, Math.min(1, spin || 0));
  b[0].vx = dx * v; b[0].vy = dy * v;
  // الضربة في المنتصف: الكرة تبدأ منزلقة بلا دوران ثم تتدحرج. الدفع/السحب يعطيها دوراناً للأمام/للخلف
  b[0].ux = dx * v * sp * SPINV; b[0].uy = dy * v * sp * SPINV;
  const sd = Math.max(-1, Math.min(1, side || 0)); b[0].ws = -sd * v * SIDEV;
  return { b, t: 0, first: -1, pots: [], rails: 0, ev: [], spin: sp, side: sd, hit: false, aft: false, rb: [], n: 0, rn: -1 };
}
function pot(S, o, k) { const vx = o.vx, vy = o.vy; o.on = false; o.vx = 0; o.vy = 0; o.ux = 0; o.uy = 0; o.ws = 0; S.pots.push(o.id); S.ev.push({ k: "pot", id: o.id, p: k, t: S.t, vx, vy }) }
// (v549) الارتداد من حافة أو وجه فك أو أنف، عموديّه (nx,ny) للداخل وpen مقدار التداخل: الكرة ترجع للحظة اللمس بالضبط، ترتد، ثم تكمل باقي الوقت h
function bounce(S, o, nx, ny, pen, h, rail) {
  const vn = o.vx * nx + o.vy * ny; if (vn >= 0) { o.x += nx * pen; o.y += ny * pen; return }
  let tb = pen / -vn; if (tb > h) { const x = (tb - h) * -vn; o.x += nx * x; o.y += ny * x; tb = h }
  o.x -= o.vx * tb; o.y -= o.vy * tb;
  const tx = -ny, ty = nx, un = o.ux * nx + o.uy * ny, ut = (o.ux * tx + o.uy * ty) * CT, e = rail ? EW0 - EW1 * (-vn > VMAX ? 1 : -vn / VMAX) : EJ;
  let vt = (o.vx * tx + o.vy * ty) * CT; if (o.ws) { vt += o.ws * SKICK; o.ws *= SKEEP }
  const n2 = -vn * e, u2 = -un * CU; o.vx = n2 * nx + vt * tx; o.vy = n2 * ny + vt * ty; o.ux = u2 * nx + ut * tx; o.uy = u2 * ny + ut * ty;
  o.x += o.vx * tb; o.y += o.vy * tb;
  S.ev.push({ k: "rail", id: o.id, s: -vn, t: S.t }); if (rail) S.rails++; if (S.first >= 0) S.aft = true; S.rn = S.n; if (o.id) S.rb[o.id] = 1;
}
// حركة كرة واحدة لمدة h: الجيوب ثم الحواف والفكوك
function step1(S, o, h) {
  o.x += o.vx * h; o.y += o.vy * h;
  if (o.x > R && o.x < W - R && o.y > R && o.y < H - R) return;
  for (let k = 0; k < 6; k++) { const P = POCKETS[k], dx = o.x - P[0], dy = o.y - P[1]; if (dx * dx + dy * dy < P[2] * P[2]) { pot(S, o, k); return } }
  for (let k = 0; k < SEG.length; k++) {
    const q = SEG[k], ax = o.x - q[0], ay = o.y - q[1], d = ax * q[5] + ay * q[6]; if (d >= R || d < -R) continue;
    const u = ax * q[2] + ay * q[3]; if (u < 0 || u > q[4]) continue; bounce(S, o, q[5], q[6], R - d, h, q[7]);
  }
  for (let k = 0; k < NOSE.length; k++) {
    const N = NOSE[k], ax = o.x - N[0], ay = o.y - N[1], d2 = ax * ax + ay * ay; if (d2 >= R * R || d2 === 0) continue;
    // لحظة لمس الأنف بالضبط (نقطة ثابتة ودائرة متحركة)
    const v2 = o.vx * o.vx + o.vy * o.vy, av = ax * o.vx + ay * o.vy; let tb = 0; if (v2 > 0) { tb = (av + Math.sqrt(av * av + v2 * (R * R - d2))) / v2; if (tb > h) tb = 0 }
    o.x -= o.vx * tb; o.y -= o.vy * tb; const bx = o.x - N[0], by = o.y - N[1], d = Math.sqrt(bx * bx + by * by), nx = bx / d, ny = by / d;
    if (d < R) { o.x += nx * (R - d); o.y += ny * (R - d) }
    bounce(S, o, nx, ny, 0, h, 0); o.x += o.vx * tb; o.y += o.vy * tb;
  }
  if (o.x < -R || o.x > W + R || o.y < -R || o.y > H + R) { let bk = 0, bd = 1e18; for (let k = 0; k < 6; k++) { const P = POCKETS[k], dx = o.x - P[0], dy = o.y - P[1], d = dx * dx + dy * dy; if (d < bd) { bd = d; bk = k } } pot(S, o, bk) }
}
// احتكاك القماش لمدة خطوة كاملة. يرجع مربع السرعة (0 = واقفة)
function cloth(o) {
  const sx = o.vx - o.ux, sy = o.vy - o.uy, sl2 = sx * sx + sy * sy;
  if (sl2 > 1) {
    // انزلاق: الاحتكاك يبطّئ الكرة في اتجاه الانزلاق ويزوّد دورانها حتى تتدحرج (تفقد 2/7 من فرق السرعتين)
    const sl = Math.sqrt(sl2), a = MUS * DT;
    if (3.5 * a >= sl) { o.vx -= sx / 3.5; o.vy -= sy / 3.5; o.ux = o.vx; o.uy = o.vy }
    else { const kx = sx / sl, ky = sy / sl; o.vx -= kx * a; o.vy -= ky * a; o.ux += kx * a * 2.5; o.uy += ky * a * 2.5 }
  } else {
    const sp2 = o.vx * o.vx + o.vy * o.vy; if (sp2 === 0) { o.ux = 0; o.uy = 0; return 0 }
    const sp = Math.sqrt(sp2), ns = sp - (FA + FK * sp) * DT;
    if (ns <= STOP) { o.vx = 0; o.vy = 0; o.ux = 0; o.uy = 0; o.ws = 0; return 0 }
    const f = ns / sp; o.vx *= f; o.vy *= f; o.ux = o.vx; o.uy = o.vy;
  }
  if (o.ws) o.ws *= SDECAY;
  return o.vx * o.vx + o.vy * o.vy + 1e-9;
}
// خطوة واحدة (DT) مقسّمة لأجزاء حسب أسرع كرة. ترجع true ما دام شيء يتحرك
export function tick(S) {
  const b = S.b; let moving = false, vm = 0; S.t++;
  for (let i = 0; i < 16; i++) { const o = b[i]; if (!o.on) continue; const v = cloth(o); if (v) { moving = true; if (v > vm) vm = v } }
  if (!moving) return false;
  let n = 1; const far = Math.sqrt(vm) * DT; while (n * STEP < far && n < 8) n++;
  const h = DT / n;
  for (let q = 0; q < n; q++) {
    S.n++; const f = S.first < 0 ? firstHit(b, h) : -1;
    for (let i = 0; i < 16; i++) { const o = b[i]; if (o.on && (o.vx !== 0 || o.vy !== 0)) step1(S, o, h) }
    if (f > 0 && S.rn !== S.n && b[0].on) touch(S, b[0], b[f], h - FT);
    pairs(S, b, h); if (S.first >= 0 && S.rn === S.n) S.aft = true;
  }
  return true;
}
// (v589) أول لمسة للبيضاء بالحساب الدقيق على خط سيرها (قبلها لا يتحرك غيرها): الأقرب زمناً، لا الأصغر رقماً، ولا تفلت لمسة خفيفة بين خطوتين
let FT = 0;
function firstHit(b, h) {
  const c = b[0], v = Math.sqrt(c.vx * c.vx + c.vy * c.vy); if (!c.on || v === 0) return -1; const ux = c.vx / v, uy = c.vy / v; let j = -1, tm = h;
  for (let i = 1; i < 16; i++) { const o = b[i]; if (!o.on) continue; const ox = o.x - c.x, oy = o.y - c.y, pr = ox * ux + oy * uy; if (pr <= 0) continue; const pp = ox * ox + oy * oy - pr * pr; if (pp >= D2) continue; let t = (pr - Math.sqrt(D2 - pp)) / v; if (t < 0) t = 0; if (t < tm) { tm = t; j = i } }
  FT = tm; return j;
}
function touch(S, a, c, tb) {
  a.x -= a.vx * tb; a.y -= a.vy * tb; const dx = c.x - a.x, dy = c.y - a.y, d = Math.sqrt(dx * dx + dy * dy), nx = dx / d, ny = dy / d, rel = a.vx * nx + a.vy * ny, J = (1 + EB) / 2 * rel;
  S.first = c.id; S.hit = true; S.ev.push({ k: "hit", a: 0, b: c.id, s: rel, t: S.t }); a.vx -= J * nx; a.vy -= J * ny; c.vx += J * nx; c.vy += J * ny;
  a.x += a.vx * tb; a.y += a.vy * tb; c.x += c.vx * tb; c.y += c.vy * tb;
}
// كرة مع كرة: نرجع للحظة اللمس بالضبط (وإلا زاوية القطع تطلع غلط عن خط التصويب)، نبدّل السرعات، ونكمل باقي الوقت
function pairs(S, b, h) {
  for (let i = 0; i < 15; i++) {
    const a = b[i]; if (!a.on) continue; const am = a.vx !== 0 || a.vy !== 0;
    for (let j = i + 1; j < 16; j++) {
      const c = b[j]; if (!c.on || !(am || c.vx !== 0 || c.vy !== 0)) continue;
      let dx = c.x - a.x, dy = c.y - a.y; const d2 = dx * dx + dy * dy; if (d2 >= D2 || d2 === 0) continue;
      const wx = a.vx - c.vx, wy = a.vy - c.vy, w2 = wx * wx + wy * wy, dw = dx * wx + dy * wy; let tb = 0;
      if (w2 > 0 && dw > 0 || w2 > 0 && d2 > D2 * 0.9) { tb = (-dw + Math.sqrt(dw * dw + w2 * (D2 - d2))) / w2; if (!(tb >= 0 && tb <= h)) tb = 0 }
      if (tb) { a.x -= a.vx * tb; a.y -= a.vy * tb; c.x -= c.vx * tb; c.y -= c.vy * tb; dx = c.x - a.x; dy = c.y - a.y }
      const d = Math.sqrt(dx * dx + dy * dy), nx = dx / d, ny = dy / d, ov = (2 * R - d) / 2; if (ov > 0) { a.x -= nx * ov; a.y -= ny * ov; c.x += nx * ov; c.y += ny * ov }
      const rel = wx * nx + wy * ny;
      if (rel > 0) {
        const J = (1 + EB) / 2 * rel; if (i === 0) { if (S.first < 0) S.first = j; S.hit = true }
        a.vx -= J * nx; a.vy -= J * ny; c.vx += J * nx; c.vy += J * ny; S.ev.push({ k: "hit", a: i, b: j, s: rel, t: S.t });
      }
      if (tb) { a.x += a.vx * tb; a.y += a.vy * tb; c.x += c.vx * tb; c.y += c.vy * tb }
    }
  }
}

// ===== القواعد: تطبيق نتيجة الضربة =====
// foul: scratch البيضاء سقطت · nohit لم تلمس كرة · wrong لمست كرة غير مسموحة · (v549) norail لم تدخل كرة ولم تلمس أي كرة حافة بعد اللمس · weak كسر ضعيف (لا كرة دخلت وأقل من 4 كرات لمست الحواف)
// why: eight فاز بالسوداء · early السوداء قبل وقتها · eightfoul السوداء مع خطأ
export function endShot(G, S) {
  const me = G.turn, op = 1 - me, own = G.grp[me], ownLeft = own ? left(G, own) : -1, others = G.b.filter(x => x.on && x.id !== 0 && x.id !== 8).length;
  for (let i = 0; i < 16; i++) { const o = G.b[i], s = S.b[i]; o.x = s.x; o.y = s.y; o.on = s.on; o.vx = 0; o.vy = 0; o.ux = 0; o.uy = 0; o.ws = 0 }
  const pots = S.pots.slice(), cueIn = pots.indexOf(0) >= 0, eightIn = pots.indexOf(8) >= 0, obj = pots.filter(i => i !== 0 && i !== 8), f = S.first;
  let foul = "", assigned = 0;
  if (cueIn) foul = "scratch"; else if (f < 0) foul = "nohit";
  else if (!G.brk) { if (!own) { if (f === 8 && others > 0) foul = "wrong" } else if (ownLeft > 0) { if (grpOf(f) !== own) foul = "wrong" } else if (f !== 8) foul = "wrong" }
  if (!foul && !pots.length) { if (G.brk) { let k = 0; for (let i = 1; i < 16; i++) if (S.rb[i]) k++; if (k < 4) foul = "weak" } else if (!S.aft) foul = "norail" }
  if (eightIn) {
    if (G.brk) { const p = freeSpot(G, FOOT, H / 2, 8); G.b[8].on = true; G.b[8].x = p[0]; G.b[8].y = p[1] }
    else { G.over = true; if (own && ownLeft === 0 && !foul) { G.win = me; G.why = "eight" } else { G.win = op; G.why = foul ? "eightfoul" : "early" } }
  }
  if (!G.over && !G.brk && !own && !foul && obj.length) { assigned = grpOf(obj[0]); G.grp[me] = assigned; G.grp[op] = 3 - assigned }
  const cont = !G.over && !foul && (G.grp[me] ? obj.some(i => grpOf(i) === G.grp[me]) : obj.length > 0);
  if (cueIn) { const c = G.b[0]; c.on = true; c.x = -100; c.y = -100; const p = freeSpot(G, HEAD, H / 2, 0); c.x = p[0]; c.y = p[1] }
  G.hand = !!foul && !G.over; G.brk = false; G.kit = false; G.n++;
  if (!cont && !G.over) G.turn = op;
  return { foul, pots, cont, over: G.over, win: G.win, why: G.why, assigned, turn: G.turn, hand: G.hand, first: f };
}
// ضربة كاملة بلا رسم (للكمبيوتر والاختبارات)
export function runShot(G, dx, dy, p, spin, side) { const S = startShot(G, dx, dy, p, spin, side); let n = 0; while (tick(S) && n++ < 240 * 40) { } return endShot(G, S) }

// ===== خط التصويب =====
// أول ما تلمسه البيضاء لو ضُربت في الاتجاه (dx,dy): {x,y موضع البيضاء لحظة اللمس, ball رقم الكرة أو -1 للحافة, pk رقم الجيب لو البيضاء ستسقط مباشرة وإلا -1, tx,ty اتجاه الكرة المصدومة, cx,cy اتجاه البيضاء بعدها}
export function predict(G, dx, dy) {
  const c = G.b[0]; let tm = 1e9, ball = -1;
  for (let i = 1; i < 16; i++) { const o = G.b[i]; if (!o.on) continue; const ox = o.x - c.x, oy = o.y - c.y, pr = ox * dx + oy * dy; if (pr <= 0) continue; const pp = ox * ox + oy * oy - pr * pr; if (pp >= D2) continue; const t = pr - Math.sqrt(D2 - pp); if (t < tm) { tm = t; ball = i } }
  let tw = 1e9, pk = -1; const hit = (px, py, rr) => { const ox = px - c.x, oy = py - c.y, pr = ox * dx + oy * dy, pp = ox * ox + oy * oy - pr * pr; return pr > 0 && pp < rr * rr ? pr - Math.sqrt(rr * rr - pp) : 1e9 };
  for (let k = 0; k < SEG.length; k++) { const q = SEG[k], dn = dx * q[5] + dy * q[6]; if (dn >= -1e-9) continue; const ax = c.x - q[0], ay = c.y - q[1], t = (ax * q[5] + ay * q[6] - R) / -dn; if (t < -0.01 || t >= tw) continue; const u = (ax + dx * t) * q[2] + (ay + dy * t) * q[3]; if (u >= 0 && u <= q[4]) { tw = t < 0 ? 0 : t; pk = -1 } }
  for (let k = 0; k < NOSE.length; k++) { const t = hit(NOSE[k][0], NOSE[k][1], R); if (t >= 0 && t < tw) { tw = t; pk = -1 } }
  for (let k = 0; k < 6; k++) { const t = hit(POCKETS[k][0], POCKETS[k][1], POCKETS[k][2]); if (t < tw) { tw = t; pk = k } }
  if (tw < tm) return { x: c.x + dx * tw, y: c.y + dy * tw, ball: -1, pk, tx: 0, ty: 0, cx: 0, cy: 0 };
  if (tm < 0) tm = 0;
  const x = c.x + dx * tm, y = c.y + dy * tm, o = G.b[ball]; let nx = o.x - x, ny = o.y - y; const d = Math.sqrt(nx * nx + ny * ny) || 1; nx /= d; ny /= d;
  const k = dx * nx + dy * ny; let cx = dx - k * nx, cy = dy - k * ny; const cl = Math.sqrt(cx * cx + cy * cy);
  if (cl > 1e-6) { cx /= cl; cy /= cl } else { cx = 0; cy = 0 }
  return { x, y, ball, pk: -1, tx: nx, ty: ny, cx, cy, cut: k };
}

// (v461) مسار البيضاء بعد أول لمسة (كرة أو حافة) بنفس الفيزياء: البيضاء والكرة المصدومة فقط، حتى أول حافة بعدها أو مسافة L. يرجع [[x,y],…] أو []
export function cuePath(G, dx, dy, p, spin, side, L) {
  const P = predict(G, dx, dy), T = { b: G.b.map(o => ({ id: o.id, x: o.x, y: o.y, on: o.on && (o.id === 0 || o.id === P.ball) })), brk: G.brk };
  const S = startShot(T, dx, dy, p, spin, side), pts = [], lim = L || 220; let n = 0, h = -1, e0 = 0, d = 0, lx = 0, ly = 0;
  const cueRail = () => { for (let i = e0; i < S.ev.length; i++) if (S.ev[i].k === "rail" && S.ev[i].id === 0) return true; return false };
  while (n++ < 1200) {
    const mv = tick(S), c = S.b[0]; if (!c.on) break;
    if (h < 0) { if (S.first > 0 || cueRail()) { h = S.t; e0 = S.ev.length; pts.push([c.x, c.y]); lx = c.x; ly = c.y } }
    else { const ax = c.x - lx, ay = c.y - ly; d += Math.sqrt(ax * ax + ay * ay); lx = c.x; ly = c.y; if ((S.t - h) % 3 === 0) pts.push([c.x, c.y]); if (cueRail() || d >= lim) { pts.push([c.x, c.y]); break } }
    if (!mv) { if (h >= 0) pts.push([c.x, c.y]); break }
  }
  return pts;
}

// ===== لقطة الحالة (للعب أونلاين) =====
export function snap(G) { return { b: G.b.map(o => [o.x, o.y, o.on ? 1 : 0]), turn: G.turn, grp: G.grp.slice(), brk: G.brk, hand: G.hand, kit: G.kit, over: G.over, win: G.win, why: G.why, n: G.n } }
const num = v => typeof v === "number" && isFinite(v);
export function load(G, s) {
  if (!s || !Array.isArray(s.b) || s.b.length !== 16 || !Array.isArray(s.grp)) return false;
  for (let i = 0; i < 16; i++) { const q = s.b[i]; if (!Array.isArray(q) || !num(q[0]) || !num(q[1])) return false }
  for (let i = 0; i < 16; i++) { const o = G.b[i], q = s.b[i]; o.x = q[0]; o.y = q[1]; o.on = !!q[2]; o.vx = 0; o.vy = 0; o.ux = 0; o.uy = 0 }
  G.turn = s.turn === 1 ? 1 : 0; G.grp = [s.grp[0] | 0, s.grp[1] | 0]; G.brk = !!s.brk; G.hand = !!s.hand; G.kit = !!s.kit; G.over = !!s.over; G.win = s.win === 0 || s.win === 1 ? s.win : -1; G.why = String(s.why || "").slice(0, 12); G.n = s.n | 0;
  return true;
}
export function same(G, s) { if (!s || !s.b || s.turn !== G.turn || !!s.over !== G.over) return false; for (let i = 0; i < 16; i++) { const o = G.b[i], q = s.b[i]; if (!q || !!q[2] !== o.on || (o.on && (Math.abs(q[0] - o.x) > 0.01 || Math.abs(q[1] - o.y) > 0.01))) return false } return true }
export function clone(G) { return { b: G.b.map(o => ({ id: o.id, x: o.x, y: o.y, vx: 0, vy: 0, on: o.on })), turn: G.turn, grp: G.grp.slice(), brk: G.brk, hand: G.hand, kit: G.kit, over: G.over, win: G.win, why: G.why, n: G.n, seed: G.seed } }

// ===== لاعب الكمبيوتر =====
// هل الطريق من A إلى B خالٍ من أي كرة (عدا s1 و s2)؟
function clear(G, ax, ay, bx, by, s1, s2) {
  const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy; if (L2 < 1e-9) return true;
  for (let i = 1; i < 16; i++) { const o = G.b[i]; if (!o.on || i === s1 || i === s2) continue; let t = ((o.x - ax) * ux + (o.y - ay) * uy) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const px = ax + ux * t - o.x, py = ay + uy * t - o.y; if (px * px + py * py < (2 * R - 0.5) * (2 * R - 0.5)) return false }
  return true;
}
// (v549) كرة وحدها على الطاولة من (x,y) باتجاه (dx,dy) وسرعة v: رقم الجيب الذي تسقط فيه أو -1
const Q1 = { b: null, t: 0, first: 1, pots: [], rails: 0, ev: [], aft: false, rb: [], n: 0, rn: -1 };
function roll(x, y, dx, dy, v) {
  const o = { id: 1, x, y, vx: dx * v, vy: dy * v, ux: 0, uy: 0, ws: 0, on: true }; Q1.ev = []; Q1.pots = []; let n = 0;
  while (o.on && n++ < 1600 && Q1.ev.length < 5) { const q = cloth(o); if (!q) return -1; let m = 1; const f = Math.sqrt(q) * DT; while (m * STEP < f && m < 8) m++; for (let i = 0; i < m && o.on; i++) step1(Q1, o, DT / m) }
  return o.on ? -1 : Q1.ev[Q1.ev.length - 1].p;
}
// نقط التصويب المرشّحة لكل جيب (وسط الفتحة ثم ناحية كل فك)، بإحداثيات الركن الأعلى الأيسر ومنتصف الحافة العليا
const AIMC = [[13, 13], [18, 9], [9, 18], [4, 12.5], [12.5, 4]], AIMM = [[0, 0], [6, 0], [-6, 0]];
const aimsOf = k => k === 1 || k === 4 ? AIMM.map(a => [W / 2 + a[0], k === 1 ? 0 : H]) : AIMC.map(a => [k === 0 || k === 3 ? a[0] : W - a[0], k < 3 ? a[1] : H - a[1]]);
const DEV = [0, 0.012, -0.012, 0.026, -0.026];
// أفضل اتجاه لإدخال الكرة T في الجيب k: يجرّب النقط ويحسب كم انحرافاً صغيراً يدخل برضو (m من 1 إلى 5 = سهولة الجيب من هذا المكان). null = لا يدخل
function bestAim(T, k, v) {
  let best = null; const A = aimsOf(k);
  for (let i = 0; i < A.length; i++) {
    let ux = A[i][0] - T.x, uy = A[i][1] - T.y; const d = Math.sqrt(ux * ux + uy * uy); if (d < 4) continue; ux /= d; uy /= d; let m = 0;
    for (let j = 0; j < 5; j++) { const e = DEV[j], x = ux - uy * e, y = uy + ux * e; if (roll(T.x, T.y, x, y, v) === k) m++; else if (!j) break }
    if (m && (!best || m > best.m)) best = { ux, uy, d, m, x: A[i][0], y: A[i][1] }; if (m === 5) break;
  }
  return best;
}
// كل الضربات الممكنة من موضع البيضاء (cx,cy): كرة مسموحة + جيب يقبلها فعلاً + زاوية قطع معقولة + طريق خالٍ
export function shots(G, cx, cy, quick) {
  const pre = [], L = legal(G);
  for (let q = 0; q < L.length; q++) {
    const T = G.b[L[q]];
    for (let k = 0; k < 6; k++) {
      const A = aimsOf(k)[0]; let ux = A[0] - T.x, uy = A[1] - T.y; const d2 = Math.sqrt(ux * ux + uy * uy); if (d2 < 1) continue; ux /= d2; uy /= d2;
      if ((k === 1 || k === 4) && (uy < 0 ? -uy : uy) < 0.5) continue;
      let vx = T.x - ux * 2 * R - cx, vy = T.y - uy * 2 * R - cy; const d1 = Math.sqrt(vx * vx + vy * vy); if (d1 < 1) continue; vx /= d1; vy /= d1;
      const cos = vx * ux + vy * uy; if (cos < 0.26 || !clear(G, T.x, T.y, A[0], A[1], T.id, -1)) continue;
      pre.push({ T, k, d2, sc: cos * cos / (1 + (d1 + d2) / 1400) });
    }
  }
  pre.sort((a, b) => b.sc - a.sc); const out = [];
  for (let i = 0; i < pre.length && i < (quick ? 4 : 12); i++) {
    const T = pre[i].T, k = pre[i].k, B = quick ? { ux: 0, uy: 0, m: 3, d: pre[i].d2, x: aimsOf(k)[0][0], y: aimsOf(k)[0][1] } : bestAim(T, k, 340 + pre[i].d2 * 0.9); if (!B) continue;
    if (quick) { B.ux = (B.x - T.x) / B.d; B.uy = (B.y - T.y) / B.d }
    const gx = T.x - B.ux * 2 * R, gy = T.y - B.uy * 2 * R; if (gx < R || gx > W - R || gy < R || gy > H - R) continue;
    let vx = gx - cx, vy = gy - cy; const d1 = Math.sqrt(vx * vx + vy * vy); if (d1 < 1) continue; vx /= d1; vy /= d1;
    const cos = vx * B.ux + vy * B.uy; if (cos < 0.26 || !clear(G, cx, cy, gx, gy, T.id, -1)) continue;
    const p = Math.max(0.14, Math.min(0.9, 0.6 * (0.2 + (d1 + B.d * 1.4) / 1900 / Math.max(cos, 0.4))));
    out.push({ dx: vx, dy: vy, p, score: cos * cos / (1 + (d1 + B.d) / 1400) * (0.4 + 0.12 * B.m), t: T.id, k, d2: B.d });
  }
  return out.sort((a, b) => b.score - a.score);
}
export const ERR = [0.034, 0.0085, 0.0022];
function turnBy(dx, dy, a) { const c = Math.cos(a), s = Math.sin(a); return [dx * c - dy * s, dx * s + dy * c] }
// تفكير الكمبيوتر على دفعات (مولّد): يتوقف بعد كل محاكاة حتى لا تتجمّد الصفحة. level: 0 سهل · 1 متوسط · 2 صعب. الناتج {place:[x,y] أو null, dx, dy, p, sp}
export function* aiPlan(G0, level, rnd) {
  const G = clone(G0), lv = level === 0 || level === 2 ? level : 1, c = G.b[0], me = G.turn; let pl = null;
  if (G.brk) {
    const y = H / 2 + (rnd() - 0.5) * 50, x = HEAD - 20; if (canPlace(G, x, y)) { pl = [x, y]; c.x = x; c.y = y }
    let dx = FOOT - c.x, dy = H / 2 - c.y; const d = Math.sqrt(dx * dx + dy * dy); const v = turnBy(dx / d, dy / d, (rnd() - 0.5) * 0.01);
    return { place: pl, dx: v[0], dy: v[1], p: 0.97, sp: 0 };
  }
  if (G.hand) {
    let best = null; const L = legal(G);
    for (let q = 0; q < L.length; q++) { const T = G.b[L[q]]; for (let k = 0; k < 6; k++) {
      const A = aimsOf(k)[0]; if (!clear(G, T.x, T.y, A[0], A[1], T.id, -1)) continue;
      if ((k === 1 || k === 4) && Math.abs(A[1] - T.y) < 0.5 * Math.sqrt((A[0] - T.x) * (A[0] - T.x) + (A[1] - T.y) * (A[1] - T.y))) continue;
      const B = bestAim(T, k, 500); if (!B) continue;
      for (let m = 0; m < 3; m++) { const ds = [170, 115, 70][m], x = T.x - B.ux * (2 * R + ds), y = T.y - B.uy * (2 * R + ds); if (!canPlace(G, x, y) || !clear(G, x, y, T.x - B.ux * 2 * R, T.y - B.uy * 2 * R, T.id, -1)) continue; const sc = (0.4 + 0.12 * B.m) / (1 + B.d / 700) - m * 0.05; if (!best || sc > best.sc) best = { x, y, sc }; break }
      yield 1;
    } }
    if (best) { pl = [best.x, best.y]; c.x = best.x; c.y = best.y }
  }
  const C = shots(G, c.x, c.y); let pick = null; yield 1;
  // قيمة الضربة: 3 فوز · 2 دخلت والدور مستمر (+ سهولة الضربة التالية) · 1 سليمة · 0 خطأ · -1 خسارة
  const val = (s, p, sp, next) => { const T = clone(G); T.hand = false; const r = runShot(T, s.dx, s.dy, p, sp || 0); if (r.over) return r.win === me ? 9 : -1; if (r.foul) return 0; if (!r.cont) return 1; if (!next) return 2; const N = shots(T, T.b[0].x, T.b[0].y, true); return 2 + (N.length ? Math.min(1.2, N[0].score * 1.4) : 0) };
  if (C.length) {
    if (lv === 2) { let bv = -2; for (let i = 0; i < C.length && i < 6 && bv < 9; i++) for (let m = 0; m < 5 && bv < 9; m++) { const p = Math.min(0.97, C[i].p * [1, 1.3, 0.9, 1.15, 1.15][m]), sp = [0, 0, 0, -0.6, 0.5][m], v = val(C[i], p, sp, true) + C[i].score * 0.7; yield 1; if (v > bv) { bv = v; pick = { dx: C[i].dx, dy: C[i].dy, p, sp } } } if (bv < 1) pick = null }
    else if (lv === 0) pick = C[Math.floor(rnd() * Math.min(3, C.length))];
    else { let bv = 0; for (let i = 0; i < C.length && i < 3; i++) { const v = val(C[i], C[i].p) + C[i].score; yield 1; if (v > bv && v >= 1) { bv = v; pick = C[i] } } }
  }
  if (!pick) {
    // لا ضربة مباشرة: أي اتجاه يلمس كرة مسموحة بلا خطأ
    const L = legal(G); let bv = -2;
    for (let q = 0; q < L.length && bv < 1; q++) { const T = G.b[L[q]]; let dx = T.x - c.x, dy = T.y - c.y; const d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d; const v = val({ dx, dy }, 0.4); yield 1; if (v > bv) { bv = v; pick = { dx, dy, p: 0.4 } } }
    for (let a = 0; a < 48 && bv < 1; a++) { const v0 = turnBy(1, 0, a * Math.PI / 24), v = val({ dx: v0[0], dy: v0[1] }, 0.55); yield 1; if (v > bv) { bv = v; pick = { dx: v0[0], dy: v0[1], p: 0.55 } } }
    if (!pick) pick = { dx: 1, dy: 0, p: 0.4 };
  }
  const v = turnBy(pick.dx, pick.dy, (rnd() + rnd() - 1) * ERR[lv]);
  return { place: pl, dx: v[0], dy: v[1], p: pick.p, sp: pick.sp || 0 };
}
export function aiShot(G0, level, rnd) { const it = aiPlan(G0, level, rnd); let r = it.next(); while (!r.done) r = it.next(); return r.value }
