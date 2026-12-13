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
  else if (T.pat === "ngt") { const r = rnd(2024); c.fillStyle = "#fff1d6"; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.08 + r() * 0.22; c.beginPath(); c.arc(r() * W, r() * H, 0.8 + r() * 1.6, 0, 7); c.fill() } c.globalAlpha = 0.34; c.fillStyle = T.tr; c.beginPath(); c.arc(W * 0.78, H * 0.26, 34, 0, 7); c.arc(W * 0.78 + 15, H * 0.26 - 7, 28, 0, 7, true); c.fill("evenodd") }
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
// c جاهز بتحويل وحدات الطاولة. K = {W,H,M,HEAD,FOOT,POCKETS,px (بكسل لكل وحدة), mini}
export function drawTable(c, T, K) {
  const W = K.W, H = K.H, M = K.M, px = K.px || 1, MC = 36, MS = 29, CU = 15;
  // (3D) SD = اتجاه الظل بإحداثيات الطاولة (المصباح فوق يسار الشاشة؛ الطاولة الرأسية على الموبايل تلف فيلف معها)
  const SD = K.sd || [1, 1], toL = (nx, ny) => -(nx * SD[0] + ny * SD[1]) / Math.SQRT2;
  // ظل الطاولة ثم خشب الإطار
  c.save(); c.shadowColor = "rgba(0,0,0,.42)"; c.shadowBlur = 22 * px; c.shadowOffsetY = 8 * px; rr(c, -M, -M, W + 2 * M, H + 2 * M, 30); c.fillStyle = T.r1; c.fill(); c.restore();
  let g = c.createLinearGradient(0, -M, 0, H + M); g.addColorStop(0, T.r0); g.addColorStop(0.09, T.r1); g.addColorStop(0.91, T.r1); g.addColorStop(1, T.r0);
  rr(c, -M, -M, W + 2 * M, H + 2 * M, 30); c.fillStyle = g; c.fill();
  g = c.createLinearGradient(-M, 0, W + M, 0); g.addColorStop(0, T.r0); g.addColorStop(0.045, "rgba(0,0,0,0)"); g.addColorStop(0.955, "rgba(0,0,0,0)"); g.addColorStop(1, T.r0);
  c.save(); c.globalAlpha = 0.85; rr(c, -M, -M, W + 2 * M, H + 2 * M, 30); c.fillStyle = g; c.fill(); c.restore();
  // عروق الخشب (داخل الإطار فقط)
  if (!K.mini) {
    c.save(); rr(c, -M, -M, W + 2 * M, H + 2 * M, 30); c.clip(); const r = rnd(977); c.lineWidth = 0.8;
    for (let i = 0; i < 46; i++) { const top = i % 2 === 0, y = (top ? -M : H + CU) + r() * (M - CU), a = r() * W, len = 120 + r() * 420; c.strokeStyle = i % 3 ? "rgba(0,0,0,.16)" : "rgba(255,255,255,.07)"; c.beginPath(); c.moveTo(a - M, y); c.quadraticCurveTo(a + len / 2, y + (r() - 0.5) * 5, a + len, y + (r() - 0.5) * 3); c.stroke() }
    for (let i = 0; i < 30; i++) { const lf = i % 2 === 0, x = (lf ? -M : W + CU) + r() * (M - CU), a = r() * H, len = 80 + r() * 260; c.strokeStyle = i % 3 ? "rgba(0,0,0,.16)" : "rgba(255,255,255,.07)"; c.beginPath(); c.moveTo(x, a - M); c.quadraticCurveTo(x + (r() - 0.5) * 5, a + len / 2, x + (r() - 0.5) * 3, a + len); c.stroke() }
    c.restore();
  }
  railPat(c, T, W, H, M, CU);
  // حافة لامعة خارجية وخط الزينة المعدني
  rr(c, -M + 1.5, -M + 1.5, W + 2 * M - 3, H + 2 * M - 3, 29); c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 1.6; c.stroke();
  c.save(); c.globalAlpha = 0.75; rr(c, -M + 7, -M + 7, W + 2 * M - 14, H + 2 * M - 14, 24); c.strokeStyle = T.tr; c.lineWidth = 1.4; c.stroke(); c.restore();
  // (3D) شطف الخشب: الوجه المائل نحو المصباح مضيء والآخر مظلم
  const bev = (x0, y0, x1, y1, nx, ny, w) => { const l = toL(nx, ny); if (Math.abs(l) < 0.05) return; c.save(); c.globalAlpha = Math.min(0.42, Math.abs(l) * 0.4); c.strokeStyle = l > 0 ? "#fffaf3" : "#141015"; c.lineWidth = w; c.lineCap = "butt"; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore() };
  { const e = CU + 4.5, o = M - 2.5; bev(-e, -e, W + e, -e, 0, 1, 4); bev(-e, H + e, W + e, H + e, 0, -1, 4); bev(-e, -e, -e, H + e, 1, 0, 4); bev(W + e, -e, W + e, H + e, -1, 0, 4);
    bev(-o + 26, -o, W + o - 26, -o, 0, -1, 3); bev(-o + 26, H + o, W + o - 26, H + o, 0, 1, 3); bev(-o, -o + 26, -o, H + o - 26, -1, 0, 3); bev(W + o, -o + 26, W + o, H + o - 26, 1, 0, 3) }
  // (3D) لمعان الخشب المدهون: خط ضوء ناعم على طول كل حافة
  { const lac = (x, y, w, h, vert) => { const q = vert ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, "rgba(255,250,243,0)"); q.addColorStop(0.32, "rgba(255,250,243,.13)"); q.addColorStop(0.46, "rgba(255,250,243,0)"); c.fillStyle = q; c.fillRect(x, y, w, h) };
    c.save(); rr(c, -M, -M, W + 2 * M, H + 2 * M, 30); c.clip(); const t = M - CU - 2; lac(-M, -M, W + 2 * M, t, 0); lac(-M, H + CU + 2, W + 2 * M, t, 0); lac(-M, -M, t, H + 2 * M, 1); lac(W + CU + 2, -M, t, H + 2 * M, 1); c.restore() }
  // قاع الحواف ثم القماش
  rr(c, -CU - 2, -CU - 2, W + 2 * CU + 4, H + 2 * CU + 4, 13); c.fillStyle = "rgba(0,0,0,.5)"; c.fill();
  rr(c, -CU, -CU, W + 2 * CU, H + 2 * CU, 12); c.fillStyle = T.lo; c.fill();
  c.fillStyle = T.f; c.fillRect(0, 0, W, H);
  // إضاءة المصباح فوق الطاولة: وسط مضيء وأطراف أغمق
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
  c.globalAlpha = 0.5; g = c.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, W * 0.5); g.addColorStop(0, T.hi); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalAlpha = 0.42; g = c.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.66); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, T.lo); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // نسيج القماش
  if (!K.mini) { c.globalAlpha = 1; c.fillStyle = c.createPattern(noise(), "repeat"); c.fillRect(0, 0, W, H) }
  if (T.pat) clothPat(c, T, W, H);
  // اسم المنصة منسوجاً في القماش (أوضح وبالذهبي في طاولة تاسومة)
  if (T.pat === "tas") { c.globalAlpha = 0.2; c.fillStyle = T.r0; c.font = "800 64px Cairo,Tahoma,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TASOOMA", W / 2, H / 2 + 3) }
  else if (!K.mini) { c.globalAlpha = 0.07; c.fillStyle = "#fffaf3"; c.font = "800 54px Cairo,Tahoma,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TASOOMA", W / 2, H / 2 + 3) }
  // ظل الحواف على القماش
  c.globalAlpha = 1; const sh = (x0, y0, x1, y1, a, b, w, h) => { const q = c.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, "rgba(0,0,0,.4)"); q.addColorStop(0.35, "rgba(0,0,0,.18)"); q.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = q; c.fillRect(a, b, w, h) };
  { const wt = 10 + 16 * Math.max(0, SD[1]), wb = 10 + 16 * Math.max(0, -SD[1]), wl = 10 + 16 * Math.max(0, SD[0]), wr = 10 + 16 * Math.max(0, -SD[0]); // (3D)
    sh(0, 0, 0, wt, 0, 0, W, wt); sh(0, H, 0, H - wb, 0, H - wb, W, wb); sh(0, 0, wl, 0, 0, 0, wl, H); sh(W, 0, W - wr, 0, W - wr, 0, wr, H) }
  c.restore();
  // خط الكسر ونقطة المثلث
  c.strokeStyle = "rgba(255,250,243,.2)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(K.HEAD, 0); c.lineTo(K.HEAD, H); c.stroke();
  c.fillStyle = "rgba(255,250,243,.32)"; c.beginPath(); c.arc(K.FOOT, H / 2, 3.2, 0, 7); c.fill();
  // الحواف المطاطية: ستة مقاطع بوجه مائل عند الجيوب، أفتح عند الأنف
  const cush = (pts, gx0, gy0, gx1, gy1) => { const q = c.createLinearGradient(gx0, gy0, gx1, gy1); q.addColorStop(0, T.lo); q.addColorStop(1, T.f); c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = q; c.fill();
    c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 1.1; c.beginPath(); c.moveTo(pts[4], pts[5]); c.lineTo(pts[6], pts[7]); c.stroke() };
  const a0 = MC - 14, b0 = W / 2 - MS + 6, a1 = W / 2 + MS - 6, b1 = W - MC + 14;
  cush([a0, -CU, b0, -CU, W / 2 - MS, 0, MC, 0], 0, -CU, 0, 0); cush([a1, -CU, b1, -CU, W - MC, 0, W / 2 + MS, 0], 0, -CU, 0, 0);
  cush([a0, H + CU, b0, H + CU, W / 2 - MS, H, MC, H], 0, H + CU, 0, H); cush([a1, H + CU, b1, H + CU, W - MC, H, W / 2 + MS, H], 0, H + CU, 0, H);
  cush([-CU, a0, -CU, H - a0, 0, H - MC, 0, MC], -CU, 0, 0, 0); cush([W + CU, a0, W + CU, H - a0, W, H - MC, W, MC], W + CU, 0, W, 0);
  // الجيوب: قطعة معدنية، حلقة جلد، ثم الحفرة
  for (let k = 0; k < 6; k++) {
    const p = K.POCKETS[k], mid = k === 1 || k === 4, x = mid ? p[0] : p[0] + (p[0] < 0 ? 6 : -6), y = p[1] + (p[1] < 0 ? 6 : -6);
    c.save(); c.globalAlpha = 0.9; c.beginPath(); c.arc(x, y, mid ? 27.5 : 29.5, 0, 7); c.fillStyle = T.tr; c.fill(); c.restore();
    c.beginPath(); c.arc(x, y, mid ? 25.5 : 27, 0, 7); c.fillStyle = "#2a1d2c"; c.fill();
    { const gx = x - SD[0] * 9, gy = y - SD[1] * 9; g = c.createRadialGradient(gx, gy, 1, gx, gy, 22); g.addColorStop(0, "rgba(255,250,243,.5)"); g.addColorStop(1, "rgba(255,250,243,0)"); c.save(); c.beginPath(); c.arc(x, y, mid ? 27.5 : 29.5, 0, 7); c.clip(); c.fillStyle = g; c.fillRect(x - 30, y - 30, 60, 60); c.restore() } // (3D) لمعة الصفيحة
    // (3D) الحفرة: جدار داخلي يلتقط الضوء من الجهة البعيدة عن المصباح، ثم العمق المظلم
    c.save(); c.beginPath(); c.arc(x, y, 21, 0, 7); c.clip(); c.fillStyle = "#382d3b"; c.fillRect(x - 22, y - 22, 44, 44);
    g = c.createRadialGradient(x - SD[0] * 3.5, y - SD[1] * 3.5, 3, x - SD[0] * 3.5, y - SD[1] * 3.5, 21); g.addColorStop(0, "#141015"); g.addColorStop(0.72, "#141015"); g.addColorStop(1, "rgba(20,16,21,0)");
    c.beginPath(); c.arc(x - SD[0] * 3.5, y - SD[1] * 3.5, 21, 0, 7); c.fillStyle = g; c.fill(); c.restore();
    c.save(); c.globalAlpha = 0.28; c.strokeStyle = "#fffaf3"; c.lineWidth = 1.4; const a0 = Math.atan2(-SD[1], -SD[0]); c.beginPath(); c.arc(x, y, mid ? 24.6 : 26, a0 - 0.9, a0 + 0.9); c.stroke(); c.restore();
    c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 1; c.beginPath(); c.arc(x, y, mid ? 25.5 : 27, 0, 7); c.stroke();
  }
  // علامات الإطار (معيّنات)
  c.fillStyle = K.mini ? T.tr : "#f6eee3"; const dia = (x, y) => { c.beginPath(); c.moveTo(x, y - 4.2); c.lineTo(x + 3, y); c.lineTo(x, y + 4.2); c.lineTo(x - 3, y); c.closePath(); c.fill() };
  const dy = -(M + CU) / 2 - 2;
  for (let i = 1; i < 8; i++) { if (i === 4) continue; const x = W * i / 8; dia(x, dy); dia(x, H - dy) }
  for (let i = 1; i < 4; i++) { const y = H * i / 4; c.save(); c.translate(dy, y); c.rotate(Math.PI / 2); dia(0, 0); c.restore(); c.save(); c.translate(W - dy, y); c.rotate(Math.PI / 2); dia(0, 0); c.restore() }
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
