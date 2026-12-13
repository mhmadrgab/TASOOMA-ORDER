// 🎱 (v432) بلياردو تاسومة: المحرك النقي (فيزياء الطاولة + قواعد الثماني كرات + لاعب الكمبيوتر).
// بلا DOM ولا شبكة: يتحمّل في المتصفح وفي node (الاختبار dev-tools/pg/test-blcore.mjs).
// الحساب داخل المحاكاة بالجمع والضرب والقسمة والجذر فقط (بلا sin/cos/hypot) حتى تطلع نفس النتيجة على كل الأجهزة في اللعب أونلاين.
// الوحدات: الطاولة W×H، الكرة 0 = البيضاء، 1–7 سادة، 8 السوداء، 9–15 مخططة.
export const W = 1000, H = 500, R = 12.5, DT = 1 / 240, VMAX = 2900, HEAD = W / 4, FOOT = W * 3 / 4;
const D2 = 4 * R * R;
// (v435) كل كرة لها سرعة (vx,vy) و«سرعة الدوران» (ux,uy) = نصف القطر × السرعة الزاوية. لو تساوتا الكرة تتدحرج، وإلا تنزلق على القماش.
const MUS = 560;                            // الانزلاق: تباطؤ احتكاك القماش (وحدة/ث²)، والدوران يكسب 2.5 ضعفه (كرة مصمتة)
const FA = 70, FK = 0.2, STOP = 3;          // التدحرج: تباطؤ ثابت صغير + جزء يتناسب مع السرعة (ناعم بلا وقفة مفاجئة)، وحد التوقف
const EB = 0.95, EJ = 0.62;                 // ارتداد كرة-كرة، كرة-فك الجيب
const EW0 = 0.88, EW1 = 0.18, CT = 0.95, CU = 0.3; // الحافة: الارتداد يقل مع السرعة (0.88 ← 0.70)، الاحتكاك على طولها، وما يبقى من الدوران معكوساً
const SPINV = 1.3;                          // أقصى دوران من العصا (دفع/سحب) نسبة إلى سرعة الضربة
// (v461) الدوران الجانبي ws حول المحور الرأسي: يضيف سرعة على طول الحافة عند الارتداد (يمين = الكرة ترتد لجهة يمين الضارب) ويقل مع الوقت ومع كل حافة
const SIDEV = 0.35, SKICK = 0.9, SKEEP = 0.4, SDECAY = 1 - 0.9 * DT;
const MC = 36, MS = 29;                     // فتحة الجيب: الركن (على طول الحافة) والأوسط (نصف العرض)
// الجيوب: [x, y, نصف قطر الالتقاط]
export const POCKETS = [[-3, -3, 30], [W / 2, -12, 25], [W + 3, -3, 30], [-3, H + 3, 30], [W / 2, H + 12, 25], [W + 3, H + 3, 30]];
const JAWS = [[0, MC], [MC, 0], [W - MC, 0], [W, MC], [0, H - MC], [MC, H], [W - MC, H], [W, H - MC], [W / 2 - MS, 0], [W / 2 + MS, 0], [W / 2 - MS, H], [W / 2 + MS, H]];
// نقط التصويب داخل كل جيب (للكمبيوتر)
const AIM = [[14, 14], [W / 2, 0], [W - 14, 14], [14, H - 14], [W / 2, H], [W - 14, H - 14]];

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
  const q = Math.max(0.04, Math.min(1, p)), v = VMAX * q * (0.58 + 0.42 * q) * (G.brk ? 1.35 : 1), sp = Math.max(-1, Math.min(1, spin || 0));
  b[0].vx = dx * v; b[0].vy = dy * v;
  // الضربة في المنتصف: الكرة تبدأ منزلقة بلا دوران ثم تتدحرج. الدفع/السحب يعطيها دوراناً للأمام/للخلف
  b[0].ux = dx * v * sp * SPINV; b[0].uy = dy * v * sp * SPINV;
  const sd = Math.max(-1, Math.min(1, side || 0)); b[0].ws = -sd * v * SIDEV;
  return { b, t: 0, first: -1, pots: [], rails: 0, ev: [], spin: sp, side: sd, hit: false };
}
function pot(S, o, k) { o.on = false; o.vx = 0; o.vy = 0; o.ux = 0; o.uy = 0; o.ws = 0; S.pots.push(o.id); S.ev.push({ k: "pot", id: o.id, p: k, t: S.t }) }
// الارتداد من الحافة: العمودي ينعكس بمعامل يقل مع السرعة، والموازي يخسر شوية احتكاك، ودوران الكرة العمودي ينعكس جزئياً
function railX(o, nx) { const v = o.vx < 0 ? -o.vx : o.vx, e = EW0 - EW1 * (v > VMAX ? 1 : v / VMAX); o.vx = -o.vx * e; o.vy *= CT; o.ux = -o.ux * CU; o.uy *= CT; if (o.ws) { o.vy += o.ws * SKICK * nx; o.ws *= SKEEP } }
function railY(o, ny) { const v = o.vy < 0 ? -o.vy : o.vy, e = EW0 - EW1 * (v > VMAX ? 1 : v / VMAX); o.vy = -o.vy * e; o.vx *= CT; o.uy = -o.uy * CU; o.ux *= CT; if (o.ws) { o.vx -= o.ws * SKICK * ny; o.ws *= SKEEP } }
// خطوة واحدة (DT). ترجع true ما دام شيء يتحرك
export function tick(S) {
  const b = S.b; let moving = false; S.t++;
  for (let i = 0; i < 16; i++) {
    const o = b[i]; if (!o.on) continue;
    const sx = o.vx - o.ux, sy = o.vy - o.uy, sl2 = sx * sx + sy * sy;
    if (sl2 > 1) {
      // انزلاق: الاحتكاك يبطّئ الكرة في اتجاه الانزلاق ويزوّد دورانها حتى تتدحرج (تفقد 2/7 من فرق السرعتين)
      const sl = Math.sqrt(sl2), a = MUS * DT;
      if (3.5 * a >= sl) { o.vx -= sx / 3.5; o.vy -= sy / 3.5; o.ux = o.vx; o.uy = o.vy }
      else { const kx = sx / sl, ky = sy / sl; o.vx -= kx * a; o.vy -= ky * a; o.ux += kx * a * 2.5; o.uy += ky * a * 2.5 }
    } else {
      const sp2 = o.vx * o.vx + o.vy * o.vy; if (sp2 === 0) { o.ux = 0; o.uy = 0; continue }
      const sp = Math.sqrt(sp2), ns = sp - (FA + FK * sp) * DT;
      if (ns <= STOP) { o.vx = 0; o.vy = 0; o.ux = 0; o.uy = 0; o.ws = 0; continue }
      const f = ns / sp; o.vx *= f; o.vy *= f; o.ux = o.vx; o.uy = o.vy;
    }
    o.x += o.vx * DT; o.y += o.vy * DT; moving = true; if (o.ws) o.ws *= SDECAY;
    // الجيوب
    let gone = false;
    for (let k = 0; k < 6; k++) { const P = POCKETS[k], dx = o.x - P[0], dy = o.y - P[1]; if (dx * dx + dy * dy < P[2] * P[2]) { pot(S, o, k); gone = true; break } }
    if (gone) continue;
    if (o.x < -R || o.x > W + R || o.y < -R || o.y > H + R) { let bk = 0, bd = 1e18; for (let k = 0; k < 6; k++) { const P = POCKETS[k], dx = o.x - P[0], dy = o.y - P[1], d = dx * dx + dy * dy; if (d < bd) { bd = d; bk = k } } pot(S, o, bk); continue }
    // الحواف (خارج فتحات الجيوب)
    const midY = o.y > MC && o.y < H - MC, sideX = o.x - W / 2, midX = o.x > MC && o.x < W - MC && (sideX > MS || sideX < -MS);
    if (midY) {
      if (o.x < R && o.vx < 0) { o.x = R; S.ev.push({ k: "rail", id: o.id, s: -o.vx, t: S.t }); railX(o, 1); S.rails++ }
      else if (o.x > W - R && o.vx > 0) { o.x = W - R; S.ev.push({ k: "rail", id: o.id, s: o.vx, t: S.t }); railX(o, -1); S.rails++ }
    }
    if (midX) {
      if (o.y < R && o.vy < 0) { o.y = R; S.ev.push({ k: "rail", id: o.id, s: -o.vy, t: S.t }); railY(o, 1); S.rails++ }
      else if (o.y > H - R && o.vy > 0) { o.y = H - R; S.ev.push({ k: "rail", id: o.id, s: o.vy, t: S.t }); railY(o, -1); S.rails++ }
    }
    // فكوك الجيوب (نقط ثابتة)
    if (!midY || !midX) for (let k = 0; k < 12; k++) {
      const J = JAWS[k], dx = o.x - J[0], dy = o.y - J[1], d2 = dx * dx + dy * dy;
      if (d2 >= R * R || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vn = o.vx * nx + o.vy * ny;
      o.x = J[0] + nx * R; o.y = J[1] + ny * R;
      if (vn < 0) { o.vx -= (1 + EJ) * vn * nx; o.vy -= (1 + EJ) * vn * ny; const un = o.ux * nx + o.uy * ny; o.ux -= (1 + CU) * un * nx; o.uy -= (1 + CU) * un * ny; S.ev.push({ k: "rail", id: o.id, s: -vn, t: S.t }) }
    }
  }
  // كرة مع كرة
  for (let i = 0; i < 15; i++) {
    const a = b[i]; if (!a.on) continue;
    for (let j = i + 1; j < 16; j++) {
      const c = b[j]; if (!c.on) continue;
      const dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy;
      if (d2 >= D2 || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (2 * R - d) / 2;
      a.x -= nx * ov; a.y -= ny * ov; c.x += nx * ov; c.y += ny * ov;
      const rel = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny; if (rel <= 0) continue;
      let ja = (1 + EB) / 2 * rel; const jc = ja;
      if (i === 0) { if (S.first < 0) S.first = j; S.hit = true }
      a.vx -= ja * nx; a.vy -= ja * ny; c.vx += jc * nx; c.vy += jc * ny;
      S.ev.push({ k: "hit", a: i, b: j, s: rel, t: S.t }); moving = true;
    }
  }
  return moving;
}

// ===== القواعد: تطبيق نتيجة الضربة =====
// why: scratch البيضاء سقطت · nohit لم تلمس كرة · wrong لمست كرة غير مسموحة · eight فاز بالسوداء · early السوداء قبل وقتها · eightfoul السوداء مع خطأ
export function endShot(G, S) {
  const me = G.turn, op = 1 - me, own = G.grp[me], ownLeft = own ? left(G, own) : -1, others = G.b.filter(x => x.on && x.id !== 0 && x.id !== 8).length;
  for (let i = 0; i < 16; i++) { const o = G.b[i], s = S.b[i]; o.x = s.x; o.y = s.y; o.on = s.on; o.vx = 0; o.vy = 0; o.ux = 0; o.uy = 0; o.ws = 0 }
  const pots = S.pots.slice(), cueIn = pots.indexOf(0) >= 0, eightIn = pots.indexOf(8) >= 0, obj = pots.filter(i => i !== 0 && i !== 8), f = S.first;
  let foul = "", assigned = 0;
  if (cueIn) foul = "scratch"; else if (f < 0) foul = "nohit";
  else if (!G.brk) { if (!own) { if (f === 8 && others > 0) foul = "wrong" } else if (ownLeft > 0) { if (grpOf(f) !== own) foul = "wrong" } else if (f !== 8) foul = "wrong" }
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
// أول ما تلمسه البيضاء لو ضُربت في الاتجاه (dx,dy): {x,y موضع البيضاء لحظة اللمس, ball رقم الكرة أو -1 للحافة, tx,ty اتجاه الكرة المصدومة, cx,cy اتجاه البيضاء بعدها}
export function predict(G, dx, dy) {
  const c = G.b[0]; let tm = 1e9, ball = -1;
  for (let i = 1; i < 16; i++) { const o = G.b[i]; if (!o.on) continue; const ox = o.x - c.x, oy = o.y - c.y, pr = ox * dx + oy * dy; if (pr <= 0) continue; const pp = ox * ox + oy * oy - pr * pr; if (pp >= D2) continue; const t = pr - Math.sqrt(D2 - pp); if (t < tm) { tm = t; ball = i } }
  let tw = 1e9;
  if (dx > 0) tw = Math.min(tw, (W - R - c.x) / dx); else if (dx < 0) tw = Math.min(tw, (R - c.x) / dx);
  if (dy > 0) tw = Math.min(tw, (H - R - c.y) / dy); else if (dy < 0) tw = Math.min(tw, (R - c.y) / dy);
  if (tw < tm) return { x: c.x + dx * tw, y: c.y + dy * tw, ball: -1, tx: 0, ty: 0, cx: 0, cy: 0 };
  if (tm < 0) tm = 0;
  const x = c.x + dx * tm, y = c.y + dy * tm, o = G.b[ball]; let nx = o.x - x, ny = o.y - y; const d = Math.sqrt(nx * nx + ny * ny) || 1; nx /= d; ny /= d;
  const k = dx * nx + dy * ny; let cx = dx - k * nx, cy = dy - k * ny; const cl = Math.sqrt(cx * cx + cy * cy);
  if (cl > 1e-6) { cx /= cl; cy /= cl } else { cx = 0; cy = 0 }
  return { x, y, ball, tx: nx, ty: ny, cx, cy, cut: k };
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
// كل الضربات الممكنة هندسياً من موضع البيضاء (cx,cy): كرة مسموحة + جيب + زاوية قطع معقولة + طريق خالٍ
export function shots(G, cx, cy) {
  const out = [], L = legal(G);
  for (let q = 0; q < L.length; q++) {
    const T = G.b[L[q]];
    for (let k = 0; k < 6; k++) {
      let ux = AIM[k][0] - T.x, uy = AIM[k][1] - T.y; const d2 = Math.sqrt(ux * ux + uy * uy); if (d2 < 1) continue; ux /= d2; uy /= d2;
      if ((k === 1 || k === 4) && Math.abs(uy) < 0.45) continue;      // الجيب الأوسط بزاوية ضيقة
      const gx = T.x - ux * 2 * R, gy = T.y - uy * 2 * R;
      if (gx < R || gx > W - R || gy < R || gy > H - R) continue;
      let vx = gx - cx, vy = gy - cy; const d1 = Math.sqrt(vx * vx + vy * vy); if (d1 < 1) continue; vx /= d1; vy /= d1;
      const cos = vx * ux + vy * uy; if (cos < 0.3) continue;
      if (!clear(G, cx, cy, gx, gy, T.id, -1) || !clear(G, T.x, T.y, AIM[k][0], AIM[k][1], T.id, -1)) continue;
      const p = Math.max(0.14, Math.min(0.9, 0.6 * (0.2 + (d1 + d2 * 1.4) / 1900 / Math.max(cos, 0.4))));   // (v435) معايَرة على الفيزياء الجديدة
      out.push({ dx: vx, dy: vy, p, score: cos * cos / (1 + (d1 + d2) / 1400), t: T.id, k, d2 });
    }
  }
  return out.sort((a, b) => b.score - a.score);
}
const ERR = [0.05, 0.018, 0.004];
function turnBy(dx, dy, a) { const c = Math.cos(a), s = Math.sin(a); return [dx * c - dy * s, dx * s + dy * c] }
// level: 0 سهل · 1 متوسط · 2 صعب. rnd: مولّد أرقام. يرجع {place:[x,y] أو null, dx, dy, p}
export function aiShot(G0, level, rnd) {
  const G = clone(G0), lv = level === 0 || level === 2 ? level : 1, c = G.b[0]; let pl = null;
  if (G.brk) {
    const y = H / 2 + (rnd() - 0.5) * 50, x = HEAD - 20; if (canPlace(G, x, y)) { pl = [x, y]; c.x = x; c.y = y }
    let dx = FOOT - c.x, dy = H / 2 - c.y; const d = Math.sqrt(dx * dx + dy * dy); const v = turnBy(dx / d, dy / d, (rnd() - 0.5) * 0.01);
    return { place: pl, dx: v[0], dy: v[1], p: 0.97 };
  }
  if (G.hand) {
    let best = null; const L = legal(G);
    for (let q = 0; q < L.length; q++) { const T = G.b[L[q]]; for (let k = 0; k < 6; k++) {
      let ux = AIM[k][0] - T.x, uy = AIM[k][1] - T.y; const d2 = Math.sqrt(ux * ux + uy * uy); if (d2 < 1) continue; ux /= d2; uy /= d2;
      if ((k === 1 || k === 4) && Math.abs(uy) < 0.45) continue;
      if (!clear(G, T.x, T.y, AIM[k][0], AIM[k][1], T.id, -1)) continue;
      for (let m = 0; m < 3; m++) { const ds = [170, 115, 70][m], x = T.x - ux * (2 * R + ds), y = T.y - uy * (2 * R + ds); if (!canPlace(G, x, y) || !clear(G, x, y, T.x - ux * 2 * R, T.y - uy * 2 * R, T.id, -1)) continue; const sc = 1 / (1 + d2 / 700) - m * 0.05; if (!best || sc > best.sc) best = { x, y, sc }; break }
    } }
    if (best) { pl = [best.x, best.y]; c.x = best.x; c.y = best.y }
  }
  const C = shots(G, c.x, c.y); let pick = null;
  const good = (s, p) => { const T = clone(G); T.hand = false; const r = runShot(T, s.dx, s.dy, p, 0); return r.over ? (r.win === G.turn ? 3 : -1) : r.foul ? 0 : r.cont ? 2 : 1 };
  if (C.length) {
    if (lv === 2) { let bv = -2; for (let i = 0; i < Math.min(6, C.length) && bv < 2; i++) for (let m = 0; m < 2 && bv < 2; m++) { const p = Math.min(0.97, C[i].p * (m ? 1.25 : 1)), v = good(C[i], p); if (v > bv) { bv = v; pick = { dx: C[i].dx, dy: C[i].dy, p } } } }
    else if (lv === 0) pick = C[Math.floor(rnd() * Math.min(3, C.length))];
    else pick = C[0];
  }
  if (!pick) {
    // لا ضربة مباشرة: أي اتجاه يلمس كرة مسموحة بلا خطأ
    const L = legal(G); let bv = -2;
    for (let q = 0; q < L.length && bv < 1; q++) { const T = G.b[L[q]]; let dx = T.x - c.x, dy = T.y - c.y; const d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d; const s = { dx, dy }, v = good(s, 0.4); if (v > bv) { bv = v; pick = { dx, dy, p: 0.4 } } }
    for (let a = 0; a < 40 && bv < 1; a++) { const v0 = turnBy(1, 0, a * Math.PI / 20), s = { dx: v0[0], dy: v0[1] }, v = good(s, 0.55); if (v > bv) { bv = v; pick = { dx: s.dx, dy: s.dy, p: 0.55 } } }
    if (!pick) pick = { dx: 1, dy: 0, p: 0.4 };
  }
  const v = turnBy(pick.dx, pick.dy, (rnd() + rnd() - 1) * ERR[lv]);
  return { place: pl, dx: v[0], dy: v[1], p: pick.p };
}
