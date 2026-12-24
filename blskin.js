// 🎱 (v432) بلياردو تاسومة: النقاط والمستويات + العِصِيّ والطاولات (ما يُفتح بالمستوى) ورسمها على canvas.
// الجزء الأول نقي (يتحمّل في node ويُختبر في dev-tools/pg/test-blskin.mjs)، والرسم لا يلمس document إلا عند النداء.
// الألوان كلها من لوحة المنصة. العِصِيّ والطاولات شكل فقط: لا تغيّر الفيزياء ولا خط التصويب، فاللعب عادل للجميع.

// ===== المستويات: [النقاط المطلوبة، اللقب] =====
// 💬 (v465) رسائل الماتش: قائمة ثابتة فقط (يُرسل رقمها)، وردود الكمبيوتر حسب ما حدث في الضربة
export const SAYS = ["مرحباً!", "ضربة رائعة!", "أحسنت", "كانت قريبة!", "حظاً موفقاً", "شكراً", "مباراة جميلة", "أوه لا!", "سأعود بقوة", "لحظة، أفكّر…"];
export const sayOk = i => typeof i === "number" && Math.floor(i) === i && i >= 0 && i < SAYS.length;
export const AISAYS = { hi: ["مرحباً! لنلعب.", "مستعد؟ لنبدأ."], good: ["ضربة جميلة منك!", "أحسنت!"], foul: ["حظاً أوفر.", "لا بأس، يحدث هذا."], mypot: ["هذه سهلة.", "واحدة أخرى!"], mymiss: ["كانت قريبة!", "أوه لا!"], win: ["مباراة جميلة، نلعب مرة أخرى؟"], lose: ["مبروك، استحققت الفوز!"], thanks: ["شكراً!", "العفو!"], luck: ["وأنت كذلك!"], bye: ["إلى اللقاء!"] };
// رد الكمبيوتر على رسالة اللاعب (رقم الرسالة ← نوع الرد)
export const AIREPLY = ["hi", "thanks", "thanks", "mymiss", "luck", "thanks", "thanks", "mymiss", "luck", ""];
export function aiSay(ev, r) { const L = AISAYS[ev]; if (!L) return ""; const k = Math.floor((r ? r() : 0) * L.length); return L[k >= 0 && k < L.length ? k : 0] }
// ماذا يقول الكمبيوتر بعد الضربة (الكمبيوتر هو اللاعب 1). res = نتيجة endShot، aiMoved = هل الضربة له
export function aiEvent(res, aiMoved) {
  if (!res) return ""; if (res.over) return res.win === 1 ? "win" : "lose";
  const obj = (res.pots || []).filter(i => i !== 0 && i !== 8).length;
  if (aiMoved) return res.foul ? "" : obj && res.cont ? "mypot" : obj ? "" : "mymiss";
  return res.foul ? "foul" : obj >= 2 && res.cont ? "good" : "";
}
// أرقام بطاقة اللاعب من سجله
export function statOf(o) {
  o = o || {}; const w = Math.max(0, Math.floor(+o.w || 0)), l = Math.max(0, Math.floor(+o.l || 0)), k = rankOf(o.p);
  return { w, l, p: k.p, lv: k.lv, rank: k.name, pct: k.pct, rate: w + l ? Math.round(w * 100 / (w + l)) : 0, cn: o.cn == null ? 1000 : Math.max(0, Math.floor(+o.cn || 0)) };
}
export const RANKS = [[0, "ناشئ"], [100, "هاوٍ"], [250, "متمرّس"], [500, "ماهر"], [900, "خبير"], [1500, "أستاذ"], [2400, "بطل"], [3600, "أسطورة"]];
export function rankOf(p) {
  p = Math.max(0, Math.floor(+p || 0)); let i = 0; while (i < RANKS.length - 1 && p >= RANKS[i + 1][0]) i++;
  const cur = RANKS[i][0], next = i < RANKS.length - 1 ? RANKS[i + 1][0] : 0;
  return { lv: i + 1, name: RANKS[i][1], p, cur, next, left: next ? next - p : 0, pct: next ? Math.floor((p - cur) * 100 / (next - cur)) : 100 };
}
// ===== النقاط (v450): الخاسر لا يأخذ شيئاً، والفائز يجمع =====
// ضد الكمبيوتر (تسجّله الصفحة، وحدّه في القواعد 50): المتوسط 25، المحترف 40، + 10 للمباراة النظيفة. المبتدئ ونفس الجهاز والودية بلا نقاط.
// الرهان أونلاين (تحسبه القاعدة في bl_done بنفس الأرقام): 60 + زيادة الطاولة (10 / 20 / 30 / 40) + 10 للنظيفة = حتى 110.
export const WINMAX = 50, LOSSMAX = 0, NETMAX = 110;
// o = {mode:"ai"|"net"|"local", level, st (رهان الطاولة أونلاين، 0 = ودية), win, clean (بلا أي خطأ من اللاعب)}
export function ptsFor(o) {
  if (!o.win) return { t: 0, parts: [] };
  const net = o.mode === "net" && stBonus(o.st) > 0, b = net ? 60 : o.mode === "ai" && o.level === 2 ? 40 : o.mode === "ai" && o.level === 1 ? 25 : 0;
  if (!b) return { t: 0, parts: [] };
  const parts = [["win", b]]; if (net) parts.push(["table", stBonus(o.st)]); if (o.clean) parts.push(["clean", 10]);
  return { t: Math.min(net ? NETMAX : WINMAX, parts.reduce((s, x) => s + x[1], 0)), parts };
}
// ===== العملات (v450): رصيد البداية 1000، وأربع طاولات رهان، والفائز يأخذ الرهانين =====
export const START_CN = 1000, STAKES = [50, 100, 250, 500], LOW_CN = 50;
export function stBonus(st) { return st === 50 ? 10 : st === 100 ? 20 : st === 250 ? 30 : st === 500 ? 40 : 0 }
export const cnOf = v => { v = Math.floor(+v); return isFinite(v) && v >= 0 ? v : START_CN };
// هدية الكمبيوتر لمن نفدت عملاته (رصيده أقل من أصغر طاولة): الفوز على المتوسط 25 وعلى المحترف 50 (حدّها في القواعد 50)
export function giftFor(o) { return o.mode === "ai" && o.win && cnOf(o.cn) < LOW_CN ? (o.level === 2 ? 50 : o.level === 1 ? 25 : 0) : 0 }
// ===== العِصِيّ: sh الساق، fo المقدّمة الملوّنة، ac التطعيم، wr اللفّة، rg الحلقات، bt المؤخرة =====
export const CUES = [
  { lv: 1, n: "القيقب الكلاسيكي", sh: "#e3d5c3", fo: "#b8720f", ac: "#fff1d6", wr: "#3d2b40", rg: "#a498a7", bt: "#2a1d2c" },
  { lv: 2, n: "الزيتوني", sh: "#e3d5c3", fo: "#3f4a22", ac: "#b9c68a", wr: "#262a1b", rg: "#a4b46e", bt: "#262a1b" },
  { lv: 3, n: "البحري", sh: "#f2e9dd", fo: "#1c4f86", ac: "#9cc7f0", wr: "#14304d", rg: "#e3f0fb", bt: "#14304d" },
  { lv: 4, n: "الموف الملكي", sh: "#f2e9dd", fo: "#5f3a59", ac: "#e3c8dd", wr: "#2a1d2c", rg: "#d99a1c", bt: "#3d2b40" },
  { lv: 5, n: "الياقوتي", sh: "#f6eee3", fo: "#8a2218", ac: "#f6c770", wr: "#40191a", rg: "#d99a1c", bt: "#40191a" },
  { lv: 6, n: "الفيروزي", sh: "#f6eee3", fo: "#0f5357", ac: "#4cc0d1", wr: "#12383f", rg: "#8bd3e0", bt: "#12383f" },
  { lv: 7, n: "الأبنوس الذهبي", sh: "#e3d5c3", fo: "#141015", ac: "#d99a1c", wr: "#282029", rg: "#f6c770", bt: "#141015", gold: 1 },
  { lv: 8, n: "عصا الذيب", sh: "#3d2b40", fo: "#2a1d2c", ac: "#f6c770", wr: "#5f3a59", rg: "#f6c770", bt: "#141015", gold: 1, glow: "#b48aab" },
  // 🛒 (v461) من المتجر بالعملات (k المفتاح في القواعد، pr السعر = priv.bl_price)، الشكل فقط
  { k: "c:dun", pr: 250, n: "عصا الكثبان", sh: "#f2e9dd", fo: "#d99a1c", ac: "#fff1d6", wr: "#8a5a00", rg: "#3a2a08", bt: "#3a2a08", pat: "dun" },
  { k: "c:shm", pr: 400, n: "عصا الشماغ", sh: "#fffaf3", fo: "#fffaf3", ac: "#c4362b", wr: "#8a2218", rg: "#c4362b", bt: "#40191a", pat: "shm" },
  { k: "c:tas", pr: 750, n: "عصا تاسومة", sh: "#f3edf1", fo: "#5f3a59", ac: "#f6c770", wr: "#3d2b40", rg: "#f6c770", bt: "#2a1d2c", gold: 1, pat: "tas" },
  { k: "c:ngt", pr: 1200, n: "عصا ليل الصحراء", sh: "#1d1720", fo: "#14304d", ac: "#f6c770", wr: "#141015", rg: "#f6c770", bt: "#141015", gold: 1, glow: "#3d7cc9", pat: "ngt" }
];
// ===== الطاولات: f القماش، hi إضاءته، lo ظله والحواف المطاطية، r0/r1 خشب الإطار، tr الزينة المعدنية =====
export const TABLES = [
  { lv: 1, n: "الزيتوني", f: "#6f7d45", hi: "#a4b46e", lo: "#3f4a22", r0: "#5f3a59", r1: "#2a1d2c", tr: "#d99a1c" },
  { lv: 2, n: "الأزرق البطولي", f: "#1c4f86", hi: "#3d7cc9", lo: "#14304d", r0: "#3d2b40", r1: "#141015", tr: "#e3d5c3" },
  { lv: 3, n: "الفيروزي", f: "#0f5357", hi: "#1d8a99", lo: "#12383f", r0: "#8a5a00", r1: "#3a2a08", tr: "#f6c770" },
  { lv: 5, n: "الموف الملكي", f: "#5f3a59", hi: "#8a5a83", lo: "#3d2b40", r0: "#382d3b", r1: "#141015", tr: "#d99a1c" },
  { lv: 7, n: "نادي المحترفين", f: "#3f4a22", hi: "#6f7d45", lo: "#262a1b", r0: "#282029", r1: "#141015", tr: "#f6c770" },
  // 🛒 (v461) من المتجر بالعملات
  { k: "t:dun", pr: 600, n: "طاولة الكثبان", f: "#3a2a08", hi: "#8a5a00", lo: "#141015", r0: "#f2e9dd", r1: "#d99a1c", tr: "#8a5a00", pat: "dun" },
  { k: "t:shm", pr: 900, n: "طاولة الشماغ", f: "#382d3b", hi: "#74687a", lo: "#1d1720", r0: "#fffaf3", r1: "#e3d5c3", tr: "#c4362b", pat: "shm" },
  { k: "t:tas", pr: 1500, n: "طاولة تاسومة", f: "#3d2b40", hi: "#5f3a59", lo: "#1d1720", r0: "#f6c770", r1: "#8a5a00", tr: "#fff1d6", pat: "tas" },
  { k: "t:ngt", pr: 2000, n: "طاولة ليل الصحراء", f: "#14304d", hi: "#1c4f86", lo: "#141015", r0: "#282029", r1: "#141015", tr: "#f6c770", pat: "ngt" }
];
// (v461) عنصر المتجر (pr) متاح لمن اشتراه فقط (own = مفاتيح ما اشتراه من blo)، والباقي بالمستوى
export const okItem = (list, i, lv, own) => i >= 0 && i < list.length && i === Math.floor(i) && (list[i].pr ? !!own && own.indexOf(list[i].k) >= 0 : list[i].lv <= lv);
// كل ما يُباع: [المفتاح، السعر] (نفس أسعار القواعد؛ test-blshop يقارنهما)
export const SHOP = CUES.concat(TABLES).filter(q => q.pr).map(q => [q.k, q.pr]);
// ما يُفتح عند الوصول إلى مستوى بعينه (لرسالة الترقية)
export const unlocksAt = lv => ({ cues: CUES.filter(q => q.lv === lv).map(q => q.n), tables: TABLES.filter(t => t.lv === lv).map(t => t.n) });

// ===== الرسم =====
// 🛒 (v461) النقوش: الشماغ (مربعات حمراء)، الكثبان (موجات)، تاسومة (الاسم بالذهبي)، ليل الصحراء (نجوم وهلال)
function cuePat(c, q, L, w1, s) {
  const x0 = 0.584 * L, x1 = 0.78 * L;
  c.save(); c.beginPath(); c.rect(x0, -w1, x1 - x0, 2 * w1); c.clip();
  if (q.pat === "shm") { const z = w1 * 0.5; c.fillStyle = "#c4362b"; for (let x = x0, i = 0; x < x1; x += z, i++) for (let y = -w1, j = 0; y < w1; y += z, j++) if ((i + j) % 2 === 0) c.fillRect(x, y, z * 0.62, z * 0.62); c.fillStyle = "rgba(138,34,24,.55)"; for (let x = x0 + z * 0.31; x < x1; x += 2 * z) c.fillRect(x, -w1, Math.max(0.5, 0.35 * s), 2 * w1) }
  else if (q.pat === "dun") { c.strokeStyle = q.wr; c.lineWidth = Math.max(0.6, 0.6 * s); for (let k = -1; k <= 1; k++) { c.globalAlpha = k ? 0.5 : 0.8; c.beginPath(); for (let x = x0; x <= x1; x += 2) { const y = k * w1 * 0.55 + Math.sin((x - x0) / (w1 * 1.6) + k) * w1 * 0.22; if (x === x0) c.moveTo(x, y); else c.lineTo(x, y) } c.stroke() } }
  else if (q.pat === "tas") { c.fillStyle = q.ac; c.font = "800 " + (w1 * 1.15).toFixed(2) + "px Cairo,Tahoma,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TASOOMA", (x0 + x1) / 2 - w1 * 1.2, w1 * 0.05, (x1 - x0) * 0.62) }
  else if (q.pat === "ngt") { const r = rnd(77); c.fillStyle = "#fff1d6"; for (let i = 0; i < 22; i++) { c.globalAlpha = 0.35 + r() * 0.65; c.beginPath(); c.arc(x0 + r() * (x1 - x0), (r() - 0.5) * 1.8 * w1, Math.max(0.35, (0.2 + r() * 0.3) * s), 0, 7); c.fill() } c.globalAlpha = 1; c.fillStyle = q.ac; const cx = x0 + (x1 - x0) * 0.3, rr0 = w1 * 0.55; c.beginPath(); c.arc(cx, 0, rr0, 0, 7); c.arc(cx + rr0 * 0.45, -rr0 * 0.2, rr0 * 0.82, 0, 7, true); c.fill("evenodd") }
  c.restore();
}
// نقش القماش (داخل منطقة القماش) ونقش الإطار للطاولات
function clothPat(c, T, W, H) {
  if (T.pat === "dun") { c.strokeStyle = T.hi; c.lineWidth = 2; for (let k = 0; k < 7; k++) { c.globalAlpha = 0.16; c.beginPath(); const y0 = 40 + k * 70; for (let x = 0; x <= W; x += 10) { const y = y0 + Math.sin(x / 120 + k * 0.9) * 16; if (!x) c.moveTo(x, y); else c.lineTo(x, y) } c.stroke() } }
  else if (T.pat === "ngt") { const r = rnd(2024); c.fillStyle = "#fff1d6"; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.08 + r() * 0.22; c.beginPath(); c.arc(r() * W, r() * H, 0.8 + r() * 1.6, 0, 7); c.fill() } c.globalAlpha = 0.34; c.fillStyle = T.tr; c.beginPath(); c.arc(W * 0.78, H * 0.26, 34, 0, 7); c.save(); c.clip(); c.beginPath(); c.arc(W * 0.78, H * 0.26, 34, 0, 7); c.arc(W * 0.78 + 15, H * 0.26 - 7, 28, 0, 7, true); c.fill("evenodd"); c.restore() }
  else if (T.pat === "shm") { c.globalAlpha = 0.07; c.fillStyle = "#c4362b"; for (let x = 0; x < W; x += 40) for (let y = 0; y < H; y += 40) if (((x + y) / 40) % 2 === 0) c.fillRect(x + 10, y + 10, 20, 20) }
  else if (T.pat === "tas") { c.globalAlpha = 0.14; c.strokeStyle = T.r0; c.lineWidth = 2; c.beginPath(); c.arc(W / 2, H / 2, 105, 0, 7); c.stroke(); c.beginPath(); c.arc(W / 2, H / 2, 96, 0, 7); c.stroke() }
  c.globalAlpha = 1;
}
function railPat(c, T, W, H, M, CU) {
  if (T.pat !== "shm") return;
  c.save(); c.beginPath(); rrPath(c, -M, -M, W + 2 * M, H + 2 * M, 30); c.rect(-CU, -CU, W + 2 * CU, H + 2 * CU); c.clip("evenodd");
  const z = 9; c.fillStyle = "#c4362b"; c.globalAlpha = 0.85;
  for (let x = -M, i = 0; x < W + M; x += z, i++) for (let y = -M, j = 0; y < H + M; y += z, j++) if ((i + j) % 2 === 0) c.fillRect(x, y, z * 0.62, z * 0.62);
  c.globalAlpha = 0.5; c.fillStyle = "#8a2218"; for (let x = -M + 2.8; x < W + M; x += 2 * z) c.fillRect(x, -M, 1, H + 2 * M);
  c.restore();
}
function rrPath(c, x, y, w, h, r) { c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r); c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r); c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath() }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r); c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r); c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath() }
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;   // عشوائي ثابت: نفس الخشب والقماش في كل رسم
let NZ = null;
function noise() {
  if (NZ) return NZ; const n = 128, cv = document.createElement("canvas"); cv.width = cv.height = n; const c = cv.getContext("2d"), im = c.createImageData(n, n), r = rnd(4321);
  for (let i = 0; i < n * n; i++) { const v = r(), w = v > 0.5 ? 255 : 0; im.data[i * 4] = w; im.data[i * 4 + 1] = w; im.data[i * 4 + 2] = w; im.data[i * 4 + 3] = Math.floor(Math.abs(v - 0.5) * 2 * r() * 34) }
  c.putImageData(im, 0, 0); NZ = cv; return cv;
}
// (v549) الطاولة: خشب مصقول بوصلات مائلة في الأركان، قماش بثلاث بقع ضوء، حواف مطاطية بنفس نقط المحاكاة (K.CUSH) وجيوب بأوجه مائلة وإطار معدني
// c جاهز بتحويل وحدات الطاولة. K = {W,H,M,HEAD,FOOT,POCKETS,CUSH,px (بكسل لكل وحدة), sd اتجاه الظل, dn اتجاه أسفل الشاشة, mini}
export function drawTable(c, T, K) {
  const W = K.W, H = K.H, M = K.M, px = K.px || 1, CU = 15, RO = 30, SD = K.sd || [1, 1], DN = K.dn || [0, 1], TH = 11;
  const toL = (nx, ny) => -(nx * SD[0] + ny * SD[1]) / Math.SQRT2, r = rnd(977);
  const outer = () => rr(c, -M, -M, W + 2 * M, H + 2 * M, RO);
  // الظل على الأرض ثم جانب الطاولة (السماكة)
  c.save(); c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = 26 * px; c.shadowOffsetY = 14 * px; rr(c, -M + DN[0] * TH, -M + DN[1] * TH, W + 2 * M, H + 2 * M, RO); c.fillStyle = "#141015"; c.fill(); c.restore();
  rr(c, -M + DN[0] * TH, -M + DN[1] * TH, W + 2 * M, H + 2 * M, RO); c.fillStyle = T.r1; c.fill();
  { const g = DN[1] ? c.createLinearGradient(0, H + M - 4, 0, H + M + TH) : c.createLinearGradient(W + M - 4, 0, W + M + TH, 0); g.addColorStop(0, "rgba(0,0,0,.1)"); g.addColorStop(1, "rgba(0,0,0,.72)"); c.fillStyle = g; c.fill() }
  // خشب كل ضلع وحده (وصلة 45° في الأركان): لون الضلع حسب مواجهته للمصباح، والعروق بطول الضلع
  const S = [[0, -1, [-M, -M, W + M, -M, W, 0, 0, 0]], [0, 1, [-M, H + M, W + M, H + M, W, H, 0, H]], [-1, 0, [-M, -M, 0, 0, 0, H, -M, H + M]], [1, 0, [W + M, -M, W, 0, W, H, W + M, H + M]]];
  for (let i = 0; i < 4; i++) {
    const nx = S[i][0], ny = S[i][1], P = S[i][2], lit = -toL(nx, ny), x0 = nx > 0 ? W + CU : -M, y0 = ny > 0 ? H + CU : -M, w = nx ? M - CU : W + 2 * M, h = nx ? H + 2 * M : M - CU, len = nx ? h : w, wd = M - CU;
    c.save(); outer(); c.clip(); c.beginPath(); c.moveTo(P[0], P[1]); for (let k = 2; k < 8; k += 2) c.lineTo(P[k], P[k + 1]); c.closePath(); c.clip();
    // من الخارج إلى الداخل: شطف مستدير، سطح، ثم حافة داخلية
    const a = nx < 0 ? -M : nx > 0 ? W + M : ny < 0 ? -M : H + M, b = nx < 0 ? -CU : nx > 0 ? W + CU : ny < 0 ? -CU : H + CU, g = nx ? c.createLinearGradient(a, 0, b, 0) : c.createLinearGradient(0, a, 0, b);
    g.addColorStop(0, T.r1); g.addColorStop(0.16, T.r0); g.addColorStop(0.55, T.r0); g.addColorStop(1, T.r1); c.fillStyle = T.r0; c.fillRect(x0 - 2, y0 - 2, w + 4, h + 4); c.fillStyle = g; c.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
    if (!K.mini && T.pat !== "shm") for (let k = 0; k < 90; k++) { // العروق
      const q = r() * wd, s = r() * len * 0.9, l = len * (0.12 + r() * 0.4), wv = (r() - 0.5) * 3.4, z = r(); c.strokeStyle = z > 0.72 ? "rgba(255,250,243," + (0.05 + r() * 0.07).toFixed(3) + ")" : "rgba(20,16,21," + (0.06 + r() * 0.17).toFixed(3) + ")"; c.lineWidth = 0.35 + r() * 0.9; c.beginPath();
      if (nx) { c.moveTo(x0 + q, y0 + s); c.bezierCurveTo(x0 + q + wv, y0 + s + l * 0.3, x0 + q - wv, y0 + s + l * 0.7, x0 + q + wv * 0.4, y0 + s + l) } else { c.moveTo(x0 + s, y0 + q); c.bezierCurveTo(x0 + s + l * 0.3, y0 + q + wv, x0 + s + l * 0.7, y0 + q - wv, x0 + s + l, y0 + q + wv * 0.4) } c.stroke() }
    // لمعة الورنيش: شريط ضوء رفيع على الجهة المواجهة للمصباح + تعتيم الجهة البعيدة
    { const f = lit > 0 ? 0.2 : 0.72, at = a + (b - a) * f, sw = wd * 0.17, q = nx ? c.createLinearGradient(at - sw, 0, at + sw, 0) : c.createLinearGradient(0, at - sw, 0, at + sw), al = 0.16 + 0.24 * Math.max(0, lit); q.addColorStop(0, "rgba(255,250,243,0)"); q.addColorStop(0.5, "rgba(255,250,243," + al.toFixed(3) + ")"); q.addColorStop(1, "rgba(255,250,243,0)"); c.fillStyle = q; c.fillRect(x0, y0, w, h) }
    if (lit < 0) { c.fillStyle = "rgba(20,16,21," + (-lit * 0.3).toFixed(3) + ")"; c.fillRect(x0 - 2, y0 - 2, w + 4, h + 4) }
    c.restore();
  }
  railPat(c, T, W, H, M, CU);
  // خطوط الوصلات في الأركان، حافة خارجية لامعة، وخيط معدني مطعّم
  c.strokeStyle = "rgba(20,16,21,.35)"; c.lineWidth = 0.9; for (const [x, y, sx, sy] of [[0, 0, -1, -1], [W, 0, 1, -1], [0, H, -1, 1], [W, H, 1, 1]]) { c.beginPath(); c.moveTo(x + sx * CU, y + sy * CU); c.lineTo(x + sx * (M - 8), y + sy * (M - 8)); c.stroke() }
  rr(c, -M + 1, -M + 1, W + 2 * M - 2, H + 2 * M - 2, RO - 1); c.strokeStyle = "rgba(255,250,243,.2)"; c.lineWidth = 1.4; c.stroke();
  c.save(); c.globalAlpha = 0.9; rr(c, -M + 6.5, -M + 6.5, W + 2 * M - 13, H + 2 * M - 13, RO - 6); c.strokeStyle = T.tr; c.lineWidth = 1.3; c.stroke(); c.globalAlpha = 0.35; rr(c, -M + 7.6, -M + 7.6, W + 2 * M - 15.2, H + 2 * M - 15.2, RO - 7); c.strokeStyle = "#141015"; c.lineWidth = 0.8; c.stroke(); c.restore();
  // إطار الجيوب المعدني فوق الخشب
  for (let k = 0; k < 6; k++) {
    const p = K.POCKETS[k], x = p[0], y = p[1], R0 = p[2], ro = R0 + (k === 1 || k === 4 ? 5 : 6);
    c.save(); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 5 * px; c.shadowOffsetX = 0; c.shadowOffsetY = 2 * px; c.beginPath(); c.arc(x, y, ro, 0, 7); c.fillStyle = T.tr; c.fill(); c.restore();
    let g = c.createLinearGradient(x - SD[0] * ro, y - SD[1] * ro, x + SD[0] * ro, y + SD[1] * ro); g.addColorStop(0, "rgba(255,250,243,.75)"); g.addColorStop(0.3, "rgba(255,250,243,.1)"); g.addColorStop(0.55, "rgba(20,16,21,.18)"); g.addColorStop(0.8, "rgba(20,16,21,.55)"); g.addColorStop(1, "rgba(255,250,243,.25)");
    c.beginPath(); c.arc(x, y, ro, 0, 7); c.fillStyle = g; c.fill(); c.beginPath(); c.arc(x, y, R0 + 1.8, 0, 7); c.fillStyle = "#141015"; c.fill();
  }
  // القماش (ومعه رف الجيب بين الفكّين)
  const bed = () => { c.beginPath(); c.rect(0, 0, W, H); const Q = K.CUSH, N = (a, i) => [a[i], a[i + 1]], sh = (p, q, s, t) => { const V = [p, q, s, t]; let a = 0; for (let i = 0; i < 4; i++) { const u = V[i], v = V[(i + 1) % 4]; a += u[0] * v[1] - v[0] * u[1] } if (a < 0) V.reverse(); V.forEach((u, i) => i ? c.lineTo(u[0], u[1]) : c.moveTo(u[0], u[1])); c.closePath() }; // نفس اتجاه المستطيل وإلا يُفرَّغ التداخل
    if (Q) { sh(N(Q[0], 4), N(Q[0], 2), N(Q[1], 2), N(Q[1], 4)); sh(N(Q[2], 4), N(Q[2], 2), N(Q[3], 2), N(Q[3], 4)); sh(N(Q[0], 6), N(Q[0], 0), N(Q[4], 0), N(Q[4], 6)); sh(N(Q[2], 6), N(Q[2], 0), N(Q[4], 2), N(Q[4], 4)); sh(N(Q[1], 6), N(Q[1], 0), N(Q[5], 0), N(Q[5], 6)); sh(N(Q[3], 6), N(Q[3], 0), N(Q[5], 2), N(Q[5], 4)) } };
  c.save(); c.beginPath(); rr(c, -CU - 1.5, -CU - 1.5, W + 2 * CU + 3, H + 2 * CU + 3, 4); c.fillStyle = "rgba(20,16,21,.9)"; for (const q of (K.CUSH || [])) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.lineTo(q[6], q[7]); c.closePath(); c.lineWidth = 3; c.strokeStyle = "rgba(20,16,21,.85)"; c.stroke() } c.restore();
  c.save(); bed(); c.clip(); c.fillStyle = T.f; c.fillRect(-CU, -CU, W + 2 * CU, H + 2 * CU);
  // ثلاثة مصابيح فوق الطاولة: بقع ضوء متداخلة وأطراف أهدأ
  for (const f of [0.22, 0.5, 0.78]) { c.globalAlpha = 0.46; const g = c.createRadialGradient(W * f, H / 2, 10, W * f, H / 2, H * 0.86); g.addColorStop(0, T.hi); g.addColorStop(0.45, T.hi); g.addColorStop(1, "rgba(0,0,0,0)"); c.save(); c.globalCompositeOperation = "source-atop"; c.globalAlpha = 0.27; c.fillStyle = g; c.fillRect(-CU, -CU, W + 2 * CU, H + 2 * CU); c.restore() }
  c.globalAlpha = 0.6; { const g = c.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.62); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, T.lo); c.fillStyle = g; c.fillRect(-CU, -CU, W + 2 * CU, H + 2 * CU) }
  c.globalAlpha = 1;
  if (!K.mini) { c.save(); c.scale(1 / px, 1 / px); c.fillStyle = c.createPattern(noise(), "repeat"); c.fillRect(-CU * px, -CU * px, (W + 2 * CU) * px, (H + 2 * CU) * px); c.restore() }
  if (T.pat) clothPat(c, T, W, H);
  // اسم المنصة منسوجاً في القماش (أوضح وبالذهبي في طاولة تاسومة)
  if (T.pat === "tas") { c.globalAlpha = 0.2; c.fillStyle = T.r0; c.font = "800 64px Cairo,Tahoma,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TASOOMA", W / 2, H / 2 + 3) }
  else if (!K.mini) { c.globalAlpha = 0.08; c.fillStyle = "#fffaf3"; c.font = "800 54px Cairo,Tahoma,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TASOOMA", W / 2, H / 2 + 3) }
  c.globalAlpha = 1;
  // خط الكسر ونصف الدائرة ونقطة المثلث
  c.strokeStyle = "rgba(255,250,243,.24)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(K.HEAD, 0); c.lineTo(K.HEAD, H); c.stroke(); c.beginPath(); c.arc(K.HEAD, H / 2, 74, Math.PI / 2, Math.PI * 1.5); c.stroke();
  c.fillStyle = "rgba(255,250,243,.42)"; for (const [x, a] of [[K.FOOT, 3.4], [K.HEAD, 2.6]]) { c.beginPath(); c.arc(x, H / 2, a, 0, 7); c.fill() }
  c.restore();
  // الحفر: جدار داخلي من الجلد يلتقط الضوء من الجهة البعيدة عن المصباح ثم عمق أسود، وحافة قماش مطوية
  for (let k = 0; k < 6; k++) {
    const p = K.POCKETS[k], x = p[0], y = p[1], q = p[2], ix = SD[0] * q * 0.2, iy = SD[1] * q * 0.2;
    c.beginPath(); c.arc(x, y, q + 1.3, 0, 7); c.fillStyle = T.lo; c.fill();
    c.save(); c.beginPath(); c.arc(x, y, q, 0, 7); c.clip(); const w = c.createLinearGradient(x - SD[0] * q, y - SD[1] * q, x + SD[0] * q, y + SD[1] * q); w.addColorStop(0, "#141015"); w.addColorStop(0.55, "#282029"); w.addColorStop(1, "#74687a"); c.fillStyle = w; c.fillRect(x - q, y - q, 2 * q, 2 * q);
    if (!K.mini) { c.strokeStyle = "rgba(20,16,21,.5)"; c.lineWidth = 1; for (let i = 0; i < 26; i++) { const a = i * Math.PI / 13; c.beginPath(); c.moveTo(x + Math.cos(a) * q * 0.6, y + Math.sin(a) * q * 0.6); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); c.stroke() } }
    const g = c.createRadialGradient(x - ix, y - iy, q * 0.2, x - ix, y - iy, q * 1.02); g.addColorStop(0, "#141015"); g.addColorStop(0.74, "#141015"); g.addColorStop(1, "rgba(20,16,21,0)"); c.fillStyle = g; c.fillRect(x - q, y - q, 2 * q, 2 * q); c.restore();
  }
  // الحواف المطاطية: ظلها على القماش ثم جسمها (سطح علوي، أنف مضيء، ووجها الفكّين)
  const Q = K.CUSH || [], poly = q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.lineTo(q[6], q[7]); c.closePath() };
  c.save(); bed(); c.clip(); for (const q of Q) { c.save(); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 9 * px; c.shadowOffsetX = (DN[0] ? -SD[1] : SD[0]) * 4 * px; c.shadowOffsetY = (DN[0] ? SD[0] : SD[1]) * 6 * px; poly(q); c.fillStyle = T.lo; c.fill(); c.restore() } c.restore();
  for (const q of Q) {
    const vert = Math.abs(q[4] - q[6]) < 1, bx = q[0], by = q[1], ex = q[4], ey = q[5], g = vert ? c.createLinearGradient(bx, 0, ex, 0) : c.createLinearGradient(0, by, 0, ey), nx = vert ? Math.sign(ex - bx) : 0, ny = vert ? 0 : Math.sign(ey - by), lit = toL(nx, ny);
    g.addColorStop(0, T.lo); g.addColorStop(0.55, T.f); g.addColorStop(0.82, lit > 0 ? T.hi : T.f); g.addColorStop(1, T.lo); poly(q); c.fillStyle = g; c.fill();
    if (!K.mini) { c.save(); poly(q); c.clip(); c.scale(1 / px, 1 / px); c.fillStyle = c.createPattern(noise(), "repeat"); c.fillRect(-CU * px, -CU * px, (W + 2 * CU) * px, (H + 2 * CU) * px); c.restore() }
    c.lineCap = "round"; c.strokeStyle = "rgba(255,250,243," + (0.2 + 0.22 * Math.max(0, lit)).toFixed(3) + ")"; c.lineWidth = 1; c.beginPath(); c.moveTo(q[4] - nx * 2.4, q[5] - ny * 2.4); c.lineTo(q[6] - nx * 2.4, q[7] - ny * 2.4); c.stroke();
    c.strokeStyle = "rgba(20,16,21,.5)"; c.lineWidth = 1.1; for (const [i, j] of [[2, 4], [6, 0]]) { c.beginPath(); c.moveTo(q[i], q[i + 1]); c.lineTo(q[j], q[j + 1]); c.stroke() }
    c.strokeStyle = "rgba(20,16,21,.7)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); // الفاصل بين القماش والخشب
  }
  // علامات الإطار: معيّن صدفي بإطار معدني
  const dia = (x, y, v) => { const a = v ? 3.2 : 5, b = v ? 5 : 3.2, one = (k, f) => { c.beginPath(); c.moveTo(x, y - b * k); c.lineTo(x + a * k, y); c.lineTo(x, y + b * k); c.lineTo(x - a * k, y); c.closePath(); c.fillStyle = f; c.fill() }; one(1.35, "rgba(20,16,21,.55)"); one(1.2, T.tr); one(0.82, "#fffaf3"); if (!K.mini) { c.save(); c.globalAlpha = 0.5; c.beginPath(); c.moveTo(x, y - b * 0.82); c.lineTo(x + a * 0.82, y); c.lineTo(x, y + b * 0.82); c.closePath(); c.fillStyle = "#cfb1c8"; c.fill(); c.restore() } };
  const dy = -(M + CU) / 2 + 1; for (let i = 1; i < 8; i++) { if (i === 4) continue; dia(W * i / 8, dy, 0); dia(W * i / 8, H - dy, 0) } for (let i = 1; i < 4; i++) { dia(dy, H * i / 4, 1); dia(W - dy, H * i / 4, 1) }
}
// (v555) شعار الذيب الرسمي (نفس مسار ملف الشعار، إطاره 80..432 × 60..450)
export const WOLF = "M139.5 87L142.5 88L175.5 130L129 212.5ZM370.5 87L373.5 87L374.5 94L384.5 211L383 213.5L336.5 130ZM197.5 135L314.5 135L314.5 138L249.5 219L250.5 273L259 275.5L262.5 270L262.5 221L269 214.5L305.5 306L290 344.5L267.5 334L281.5 318L282.5 307L268 292.5L262 289.5L247 290.5L230.5 305L230.5 318L244.5 334L225 343.5L222 343.5L219.5 340L206.5 305L242.5 217L247.5 199ZM327.5 141L330.5 143L352 184.5L320 171.5L297.5 179ZM183.5 142L188.5 145L215 179.5L192 171.5L160.5 184ZM192.5 185L233.5 201L232.5 209L211 261.5L201 257.5L175.5 240L154.5 202ZM315.5 186L327 187.5L357 200.5L357.5 203L335.5 242L303 262.5L299.5 259L278.5 202ZM192.5 203L199 202.5L205.5 213L212.5 230L209 237.5L202 236.5L173.5 217L173.5 212L177 208.5ZM312.5 203L326 204.5L335 208.5L339.5 215L334 221.5L320 230.5L308 237.5L304 237.5L300.5 235L299.5 230ZM144.5 213L150.5 219L164.5 244L164.5 248L128.5 308L126 308.5L125.5 247ZM365.5 213L368.5 213L386.5 246L386 308.5L347.5 248ZM174.5 256L205.5 275L194.5 302L194.5 311L214.5 358L249.5 387L249 425.5L165 374.5L127.5 333ZM334.5 257L340.5 259L384.5 334L345 376.5L263 425.5L262.5 387L299.5 356L318.5 309L307.5 274ZM254.5 343L281.5 355L257 375.5L231.5 356L232 353.5Z";
// (v555) ما يُنسج في القماش ويُرسم على الإطار: يأخذه bltab.js كطبقة تحت الإضاءة
export function drawDecal(c, T, K) {
  const W = K.W, H = K.H;
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); if (T.pat) clothPat(c, T, W, H);
  // الشعار في وسط القماش، معتدل حسب وضع الجوال
  c.save(); c.translate(W / 2, H / 2); if (K.dn && K.dn[0]) c.rotate(-Math.PI / 2); const s = 0.4; c.scale(s, s); c.translate(-256, -255); c.globalAlpha = T.pat === "tas" ? 0.42 : 0.055; c.fillStyle = T.pat === "tas" ? T.r0 : "#fffaf3"; if (T.pat !== "ngt") c.fill(new Path2D(WOLF)); c.restore();
  c.globalAlpha = 1; c.strokeStyle = "rgba(255,250,243,.17)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(K.HEAD, 0); c.lineTo(K.HEAD, H); c.stroke(); c.beginPath(); c.arc(K.HEAD, H / 2, 74, Math.PI / 2, Math.PI * 1.5); c.stroke();
  c.fillStyle = "rgba(255,250,243,.36)"; for (const [x, a] of [[K.FOOT, 3.4], [K.HEAD, 2.6]]) { c.beginPath(); c.arc(x, H / 2, a, 0, 7); c.fill() }
  c.restore(); railPat(c, T, W, H, K.M, 15);
}
// عصا من الرأس (x,y) باتجاه (ux,uy) نحو المؤخرة، طولها L، s = بكسل لكل وحدة
export function drawCue(c, x, y, ux, uy, L, s, q, al, flat) {
  const w0 = 3.1 * s, w1 = 7 * s, A = al == null ? 1 : al;
  c.save(); c.globalAlpha = A;
  // الظل على القماش
  if (!flat) { const nx = -uy, ny = ux; // (3D)
    for (const [k, a] of [[1.7, 0.09], [1, 0.17]]) { const ax = 1.4 * s * k, ay = 1.8 * s * k, bx = 9 * s * k, by = 12 * s * k, v0 = w0 * (0.7 + 0.5 * k), v1 = w1 * (0.7 + 0.5 * k);
      c.fillStyle = "rgba(0,0,0," + a + ")"; c.beginPath(); c.moveTo(x + nx * v0 + ax, y + ny * v0 + ay); c.lineTo(x + ux * L + nx * v1 + bx, y + uy * L + ny * v1 + by); c.lineTo(x + ux * L - nx * v1 + bx, y + uy * L - ny * v1 + by); c.lineTo(x - nx * v0 + ax, y - ny * v0 + ay); c.closePath(); c.fill() } }
  c.translate(x, y); c.transform(ux, uy, -uy, ux, 0, 0);
  const shape = () => { c.beginPath(); c.moveTo(0, -w0); c.lineTo(L - w1 * 0.7, -w1); c.quadraticCurveTo(L, -w1, L, 0); c.quadraticCurveTo(L, w1, L - w1 * 0.7, w1); c.lineTo(0, w0); c.closePath() };
  if (q.glow) { c.save(); c.shadowColor = q.glow; c.shadowBlur = 12 * s; shape(); c.fillStyle = q.fo; c.fill(); c.restore() }
  shape(); c.clip();
  const band = (a, b, col) => { c.fillStyle = col; c.fillRect(a * L, -w1, (b - a) * L + 0.6, 2 * w1) };
  band(0, 0.014, q.glow ? q.ac : "#3d7cc9"); band(0.014, 0.042, "#fffaf3"); band(0.042, 0.56, q.sh);
  // عروق خفيفة على الساق
  c.fillStyle = q.glow ? "rgba(255,255,255,.07)" : "rgba(138,90,0,.13)"; for (let i = -1; i <= 1; i++) c.fillRect(0.05 * L, i * w0 * 0.55, 0.5 * L, Math.max(0.5, 0.3 * s));
  band(0.56, 0.566, "#141015"); band(0.566, 0.578, q.rg); band(0.578, 0.584, "#141015");
  band(0.584, 0.78, q.fo); if (q.pat) cuePat(c, q, L, w1, s);
  // التطعيم: ثلاث «نقاط» طويلة نحو الرأس ومعيّنات صغيرة
  c.fillStyle = q.ac; const base = 0.778 * L, hw = w1 * 0.86;
  for (let i = -1; i <= 1; i++) { const yc = i * hw * 0.64, b = hw * 0.27, tip = (i ? 0.655 : 0.612) * L; c.beginPath(); c.moveTo(base, yc - b); c.lineTo(tip, yc); c.lineTo(base, yc + b); c.closePath(); c.fill() }
  if (q.gold) { c.fillStyle = q.rg; const dx = 0.598 * L, d = w1 * 0.24; c.beginPath(); c.moveTo(dx - d * 1.6, 0); c.lineTo(dx, -d); c.lineTo(dx + d * 1.6, 0); c.lineTo(dx, d); c.closePath(); c.fill() }
  band(0.78, 0.786, "#141015"); band(0.786, 0.798, q.rg); band(0.798, 0.804, "#141015");
  band(0.804, 0.93, q.wr);
  c.fillStyle = "rgba(255,255,255,.1)"; for (let t = 0.806 * L; t < 0.93 * L; t += 2.4 * s) c.fillRect(t, -w1, 1 * s, 2 * w1);
  band(0.93, 0.936, "#141015"); band(0.936, 0.948, q.rg); band(0.948, 0.954, "#141015");
  band(0.954, 1, q.bt); if (q.gold) band(0.972, 0.979, q.rg); band(0.988, 1.01, "#141015");
  // استدارة العصا: ضوء من فوق وظل من تحت
  const g = c.createLinearGradient(0, -w1, 0, w1); g.addColorStop(0, "rgba(255,255,255,.1)"); g.addColorStop(0.28, "rgba(255,255,255,.4)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(0.62, "rgba(0,0,0,.06)"); g.addColorStop(1, "rgba(0,0,0,.48)");
  c.fillStyle = g; c.fillRect(0, -w1, L, 2 * w1);
  c.restore();
}
