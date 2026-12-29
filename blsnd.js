// 🔊 (v589) أصوات البلياردو: محسوبة بالكامل من فيزياء الخبطة نفسها (بلا ملفات صوت ولا تنزيل). ملف نقي: render(الاسم، الشدة، النسخة) يرجع {l,r}.
// كرة على كرة: تلامس هرتز ربع مللي ثانية تقريباً (يقصر كلما اشتدت الخبطة) + إشعاع كرة نصف قطرها 28.6 مم + رخام الطاولة + انعكاسات الصالة.
export const SR = 44100;
// [عدد درجات الشدة، عدد النسخ حتى لا يتكرر الصوت نفسه]
export const SET = { hit: [4, 3], cue: [3, 2], rail: [3, 2], lea: [2, 2], pot: [1, 2], way: [1, 1], tub: [1, 2], up: [1, 1] };
const PI = Math.PI, PI2 = PI * 2, rng = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 };
const buf = sec => new Float32Array(Math.ceil(sec * SR));
// نبضة القوة أثناء التلامس (هرتز)، ملفوفة على استجابة كرة صلبة تتسارع فجأة: نقرة حقيقية بلا رنين مصطنع
function impact(tau, a) {
  const O = 4, sr = SR * O, n = Math.ceil((tau + 0.0012) * sr), F = new Float32Array(n), Y = new Float32Array(n), al = 343 / a, k = Math.ceil(tau * sr), hn = Math.ceil(0.0008 * sr);
  for (let i = 0; i < k; i++) F[i] = Math.pow(Math.sin(PI * i / k), 1.5);
  for (let i = 0; i < n; i++) { let v = 0; for (let j = Math.max(0, i - hn); j <= i; j++) { const q = (i - j) / sr * al; v += F[j] * Math.exp(-q) * (Math.cos(q) - Math.sin(q)) } Y[i] = v }
  const m = Math.floor(n / O), o = new Float32Array(m); let pk = 0; for (let i = 0; i < m; i++) { let v = 0; for (let j = 0; j < O; j++) v += Y[i * O + j]; o[i] = v; pk = Math.max(pk, Math.abs(v)) } for (let i = 0; i < m; i++) o[i] /= pk; return o;
}
const add = (b, x, t, g) => { const s = Math.round(t * SR), n = Math.min(x.length, b.length - s); for (let i = 0; i < n; i++) b[s + i] += x[i] * g };
// رنين خشب أو رخام: [تردد، زمن الخفوت، قوة]
function modes(b, t, g, M, R, wob) {
  const s = Math.floor(t * SR); for (const m of M) { const w = PI2 * m[0] * (1 + (R() - 0.5) * (wob || 0.05)) / SR, d = Math.exp(-6.9 / (m[1] * SR)), n = Math.min(b.length - s, Math.ceil(m[1] * SR * 1.2)), k = 2 * d * Math.cos(w); let y1 = 0, y2 = -Math.sin(w) / d; const a = g * m[2]; for (let i = 0; i < n; i++) { const y = k * y1 - d * d * y2; y2 = y1; y1 = y; b[s + i] += y * a * Math.min(1, i / 9) } }
}
function noise(b, t, dur, g, lo, hi, R, env) { const s = Math.floor(t * SR), n = Math.min(b.length - s, Math.floor(dur * SR)), a = 1 - Math.exp(-PI2 * hi / SR), c = 1 - Math.exp(-PI2 * lo / SR); let x1 = 0, x2 = 0, l = 0; for (let i = 0; i < n; i++) { x1 += a * (R() * 2 - 1 - x1); x2 += a * (x1 - x2); l += c * (x2 - l); b[s + i] += (x2 - l) * g * (env ? env(i / n) : Math.min(1, i / 20) * Math.exp(-6 * i / n)) } }
const lowp = (x, f) => { const a = 1 - Math.exp(-PI2 * f / SR), o = new Float32Array(x.length); let y = 0; for (let i = 0; i < x.length; i++) { y += a * (x[i] - y); o[i] = y } return o };
// الصالة: انعكاسات مبكرة (الأرض، الجدران، المصباح) ثم ذيل قصير هادئ. الجاف للأذنين معاً، والانعكاسات مختلفة يميناً ويساراً
function room(dry, sec, wet, seed) {
  const l = buf(sec), r = buf(sec), nD = dry.length; for (let i = 0; i < nD && i < l.length; i++) { l[i] = dry[i]; r[i] = dry[i] }
  const soft = lowp(dry, 5200), dark = lowp(dry, 2300); [l, r].forEach((b, c) => { const R = rng(seed * 977 + c * 131 + 5);
    [[0.0021, 0.34], [0.0046, 0.27], [0.0078, 0.22], [0.0117, 0.19], [0.0163, 0.15], [0.0214, 0.12], [0.0283, 0.1], [0.0371, 0.075], [0.047, 0.055]].forEach((e, i) => add(b, i < 4 ? soft : dark, e[0] * (1 + (R() - 0.5) * 0.24), e[1] * wet * (R() < 0.5 ? -1 : 1)));
    for (let i = 0; i < 46; i++) { const u = 0.03 + (sec - 0.08) * Math.pow(R(), 1.3); add(b, dark, u, wet * 0.062 * Math.exp(-u * 15) * (R() < 0.5 ? -1 : 1)) } });
  const f = Math.floor(0.03 * SR), n = l.length; for (let i = 0; i < f; i++) { l[n - 1 - i] *= i / f; r[n - 1 - i] *= i / f } return { l, r };
}
const SLATE = [[640, 0.02, 0.5], [1080, 0.015, 0.42], [1720, 0.011, 0.34], [2650, 0.008, 0.25]];
const MAKE = {
  hit(k, R) { // كرة على كرة
    const d = buf(0.05), x = impact(0.00034 - 0.00012 * k, 0.0286), g = 0.0001 + R() * 0.00006; add(d, x, 0, 1); add(d, x, g, -0.62); add(d, lowp(x, 9000), 0.00019 + R() * 0.00008, 0.55); add(d, lowp(x, 6000), 0.00052 + R() * 0.0002, -0.32);
    modes(d, 0.0001, 0.13 + 0.1 * k, SLATE, R, 0.1); noise(d, 0, 0.006, 0.05 + 0.1 * k, 1800, 7000, R); return [d, 0.34, 1.5, 2.4] },
  cue(k, R) { // رأس العصا الجلد على البيضاء، ثم خشب العصا
    const d = buf(0.12), x = impact(0.0013 - 0.0005 * k, 0.0286); add(d, x, 0, 0.85); add(d, lowp(x, 2500), 0.0004, 0.4); modes(d, 0, 0.42, [[228, 0.05, 0.3], [470, 0.042, 0.55], [905, 0.032, 0.75], [1480, 0.022, 0.6 + 0.2 * k], [2360, 0.013, 0.25 + 0.3 * k]], R, 0.05); noise(d, 0, 0.004, 0.16 + 0.2 * k, 900, 4200, R); return [d, 0.36, 0.8, 1.6] },
  rail(k, R) { // مطاط الحافة المكسو بالقماش وخشبها
    const d = buf(0.16), T = 0.0085 - 0.0035 * k, n = Math.floor(T * SR); for (let i = 0; i < n; i++) d[i] += Math.sin(PI * i / n) * Math.sin(PI2 * i / n) * 0.55; modes(d, 0.0004, 0.5, [[96, 0.08, 0.6], [172, 0.06, 0.62], [310, 0.045, 0.75], [540, 0.03, 0.5 + 0.2 * k], [880, 0.018, 0.2 + 0.2 * k]], R, 0.07); noise(d, 0, 0.022, 0.5 + 0.3 * k, 350, 1900, R); return [d, 0.32, 0.5, 1.5] },
  lea(k, R) { // جلد ظهر الجيب
    const d = buf(0.17); modes(d, 0, 0.62, [[78, 0.1, 0.6], [141, 0.075, 0.7], [255, 0.05, 0.7], [430, 0.03, 0.4]], R, 0.08); noise(d, 0, 0.03, 0.9 + 0.4 * k, 260, 1300 + 700 * k, R); return [d, 0.34, 0.5, 1.6] },
  pot(k, R) { // تهبط في المجرى الخشبي تحت الطاولة
    const d = buf(0.3); modes(d, 0, 0.62, [[112, 0.11, 0.6], [196, 0.085, 0.75], [338, 0.055, 0.8], [610, 0.035, 0.5], [980, 0.02, 0.25]], R, 0.06); noise(d, 0, 0.02, 0.25, 200, 1300, R); modes(d, 0.085 + R() * 0.02, 0.24, [[128, 0.08, 1], [240, 0.05, 0.7], [455, 0.03, 0.4]], R, 0.06); modes(d, 0.148 + R() * 0.02, 0.1, [[150, 0.06, 1], [300, 0.04, 0.6]], R, 0.06); return [d, 0.5, 0.45, 1.4] },
  way(k, R) { // تتدحرج في المجرى حتى الماسورة
    const d = buf(1.05); noise(d, 0, 1.05, 0.62, 160, 700, R, q => Math.min(1, q * 9) * Math.pow(1 - q, 0.7) * (0.72 + 0.28 * Math.sin(q * 118 + 6 * q * q))); for (let i = 0; i < 9; i++) modes(d, 0.05 + i * 0.1 + R() * 0.03, 0.03 + R() * 0.035, [[170, 0.05, 1], [390, 0.03, 0.6]], R, 0.2); return [d, 1.1, 0.12] },
  tub(k, R) { // تصل إلى قاع الماسورة الشفافة
    const d = buf(0.14); modes(d, 0, 0.5, [[205, 0.05, 0.45], [540, 0.04, 0.7], [1220, 0.024, 0.6], [2300, 0.014, 0.35]], R, 0.06); noise(d, 0, 0.004, 0.14, 900, 4500, R); return [d, 0.32, 0.5] },
  up(k, R) { // نغمة الفوز والترقية: ثلاث نقرات خشب دافئة
    const d = buf(1); [[0, 523.25], [0.11, 659.25], [0.22, 783.99], [0.36, 1046.5]].forEach(q => modes(d, q[0], 0.3, [[q[1], 0.5, 1], [q[1] * 3.93, 0.09, 0.22], [q[1] * 0.5, 0.3, 0.2]], R, 0)); return [d, 1.05, 0.5] }
};
export function render(name, layer, v) {
  const c = SET[name], q = c[0] > 1 ? layer / (c[0] - 1) : 0.6, seed = name.charCodeAt(0) * 7919 + name.charCodeAt(1) * 31 + layer * 101 + v * 17, R = rng(seed), a = MAKE[name](q, R), o = room(a[0], a[1], a[2], seed);
  let pk = 0; for (let i = 0; i < o.l.length; i++) pk = Math.max(pk, Math.abs(o.l[i]), Math.abs(o.r[i]));
  // تشبّع خفيف كما تفعل لاقطة الصوت: يُسمع جسم الخبطة بعد قمتها القصيرة جداً حتى في سماعة الجوال
  const s = a[3] || 1, h = Math.tanh(s), f = x => Math.tanh(x / (pk || 1) * s) / h * 0.89; for (let i = 0; i < o.l.length; i++) { o.l[i] = f(o.l[i]); o.r[i] = f(o.r[i]) } return o;
}
// الشدة من سرعة الخبطة (وحدة/ث): {n اسم، k الدرجة، g العلوّ}. الأذن تسمع الخبطة القوية أعلى وألمع معاً
const VOL = { hit: 0.95, cue: 0.72, rail: 0.6, lea: 0.62, pot: 0.42, way: 0.09, tub: 0.4, up: 0.34 }, TOP = { hit: 2300, cue: 1, rail: 2100, lea: 1, pot: 1, way: 1, tub: 1, up: 1 };
export function level(name, v) { const q = Math.max(0, Math.min(1, v / TOP[name])), L = SET[name][0]; return { k: Math.min(L - 1, Math.floor(Math.sqrt(q) * L)), g: VOL[name] * Math.max(0.03, Math.pow(q, name === "hit" ? 0.58 : 0.72)) } }
