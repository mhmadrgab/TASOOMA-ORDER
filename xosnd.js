// 🔊 (v548) أصوات إكس أو تاسومة: تُحسب بالكامل هنا (بلا ملفات ولا تنزيل). ملف نقي بلا متصفح: render(الاسم، النسخة) يرجع {l,r} عيّنات ستيريو.
// خامات حقيقية بالحساب: رنين معدن وخزف على جلد وخشب، أوتار منقورة، دف، تصفيق، وصدى غرفة. التشغيل في xogame.js.
export const SR = 32000;
export const NAMES = ["tap", "x", "o", "air", "gone", "tick", "join", "draw", "lose", "win"], VARS = { x: 3, o: 3 };
const PI2 = Math.PI * 2;
const rng = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 };
const mk = sec => { const n = Math.ceil(sec * SR); return { n, l: new Float32Array(n), r: new Float32Array(n) } };
const gains = pan => [Math.cos((pan + 1) * Math.PI / 4), Math.sin((pan + 1) * Math.PI / 4)];

// رنين: مجموعة ترددات تخفت كلٌّ بسرعتها [تردد، زمن الخفوت بالثواني، قوة]
function ring(b, t, amp, pan, M) {
  const g = gains(pan), s = Math.floor(t * SR);
  M.forEach(m => { if (m[0] > SR * 0.46) return; const w = PI2 * m[0] / SR, R = Math.pow(0.001, 1 / (m[1] * SR)), k = 2 * R * Math.cos(w), R2 = R * R, n = Math.min(b.n - s, Math.ceil(m[1] * SR * 1.25)); let y1 = 0, y2 = -Math.sin(w) / R; const a = amp * m[2];
    for (let i = 0; i < n; i++) { const y = k * y1 - R2 * y2; y2 = y1; y1 = y; const q = i < 26 ? y * a * i / 26 : y * a; b.l[s + i] += q * g[0]; b.r[s + i] += q * g[1] } });
}
// ضجيج مرشَّح بين ترددين، بصعود وخفوت
function hiss(b, t, dur, amp, pan, lo, hi, att, R, sweep) {
  const g = gains(pan), s = Math.floor(t * SR), n = Math.min(b.n - s, Math.floor(dur * SR)); let a1 = 0, a2 = 0, h1 = 0, h2 = 0;
  for (let i = 0; i < n; i++) { const x = i / SR, q = i / n, f = sweep ? hi * (1 + (sweep - 1) * q) : hi, ch = 1 - Math.exp(-PI2 * Math.min(f, SR * 0.45) / SR), cl = 1 - Math.exp(-PI2 * lo / SR), e = x < att ? x / att : Math.exp(-5.5 * (x - att) / (dur - att)) * (1 - Math.pow(q, 8));
    a1 += ch * (R() * 2 - 1 - a1); a2 += ch * (a1 - a2); h1 += cl * (a2 - h1); h2 += cl * (a2 - h1 - h2); const y = (a2 - h1 - h2) * e * amp; b.l[s + i] += y * g[0]; b.r[s + i] += y * g[1] }
}
// جسم مكتوم: تردد يهبط بسرعة (دف، ارتطام)
function thud(b, t, amp, f0, f1, drop, dec) { const s = Math.floor(t * SR), n = Math.min(b.n - s, Math.floor(dec * SR * 1.2)); let ph = 0; for (let i = 0; i < n; i++) { const x = i / SR; ph += PI2 * (f1 + (f0 - f1) * Math.exp(-x / drop)) / SR; const y = Math.sin(ph) * Math.exp(-6.9 * x / dec) * Math.min(1, x / 0.002) * amp * 0.707; b.l[s + i] += y; b.r[s + i] += y } }
// وتر منقور (قانون): وتران متقاربان يمين ويسار
function pluck(b, t, f, amp, dec, br, R) {
  const s = Math.floor(t * SR); [[1.0009, -0.45], [0.9991, 0.45]].forEach(c => { const g = gains(c[1]), D = SR / (f * c[0]) - 0.5, N = Math.floor(D), fr = D - N, L = new Float32Array(N + 2), n = Math.min(b.n - s, Math.floor(dec * SR)), k = Math.pow(0.001, 1 / (f * dec)), Q = new Float32Array(N + 2); let lp = 0, m = 0;
    for (let i = 0; i < Q.length; i++) { lp += br * (R() * 2 - 1 - lp); Q[i] = lp; m += lp } m /= Q.length; const pk = Math.max(1, Math.floor(N * 0.18)); for (let i = 0; i < Q.length; i++)L[i] = Q[i] - m - (i >= pk ? Q[i - pk] - m : 0) * 0.8;
    let p = 0, z = 0; const S = L.length; for (let i = 0; i < n; i++) { const a = L[p], q = L[(p + 1) % S], v = a * (1 - fr) + q * fr, o = (v * 0.62 + z * 0.38) * k; z = v; L[p] = o; p = (p + 1) % S; const e = Math.min(1, i / 40) * Math.min(1, (n - i) / 900) * amp; b.l[s + i] += v * e * g[0]; b.r[s + i] += v * e * g[1] } });
}
// نفخ دافئ (نحاسيات ناعمة): توافقيات يزيد لمعانها مع الصعود، بثلاثة أصوات متقاربة
function* brass(b, t, dur, f, amp, br) {
  const s = Math.floor(t * SR), rel = 0.28, n = Math.min(b.n - s, Math.floor((dur + rel) * SR)); const V = [[0.9972, -0.7], [1, 0], [1.0028, 0.7]]; for (let ci = 0; ci < 3; ci++) { const c = V[ci], g = gains(c[1]);
    for (let h = 1; h <= 9; h++) { const F = f * c[0] * h; if (F > 9000) break; const w = PI2 * F / SR, k = 2 * Math.cos(w), ph = ci * 1.7 + h * h * 0.9; let y1 = Math.sin(ph - w), y2 = Math.sin(ph - 2 * w); const a = amp / Math.pow(h, 1.05) / 3;
      for (let i = 0; i < n; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; const x = i / SR, at = Math.min(1, x / 0.045), up = at * at * (3 - 2 * at), op = Math.min(1, x / (0.05 + h * 0.016)), re = x > dur ? Math.max(0, 1 - (x - dur) / rel) : 1, su = 0.72 + 0.28 * Math.exp(-x * 4), v = y * a * up * re * re * su * (h > 2 ? op * br : 1); b.l[s + i] += v * g[0]; b.r[s + i] += v * g[1] } } yield }
}
const mar = (b, t, f, amp, pan, d) => ring(b, t, amp, pan, [[f, d || 0.75, 1], [f * 3.98, (d || 0.75) * 0.28, 0.16], [f * 9.6, 0.07, 0.07]]);
function clap(b, t, amp, R) { [0, 0.011, 0.021, 0.034].forEach((d, i) => { hiss(b, t + d, i === 3 ? 0.13 : 0.022, amp * (i === 3 ? 1 : 0.75), i % 2 ? 0.35 : -0.35, 900, 3600, 0.001, R) }) }
function daf(b, t, amp, R) { thud(b, t, amp, 165, 62, 0.028, 0.5); ring(b, t, amp * 0.22, 0, [[148, 0.26, 1], [236, 0.18, 0.6], [331, 0.12, 0.4]]); hiss(b, t, 0.05, amp * 0.5, 0, 300, 2600, 0.001, R) }

// صدى غرفة (6 مرشّحات متكررة + 2 تمرير كامل لكل جهة)
function* room(b, wet, fb, damp) {
  const n = b.n, out = [new Float32Array(n), new Float32Array(n)];
  for (let c = 0; c < 2; c++) { const sp = c * 17, o = out[c];
    for (const d of [811, 862, 927, 984, 1031, 1082]) { const L = new Float32Array(d + sp); let p = 0, z = 0; for (let i = 0; i < n; i++) { const y = L[p]; z = y * (1 - damp) + z * damp; L[p] = (b.l[i] + b.r[i]) * 0.5 + z * fb; if (++p === L.length) p = 0; o[i] += y } yield }
    [403, 320].forEach(d => { const L = new Float32Array(d + sp); let p = 0; for (let i = 0; i < n; i++) { const y = L[p], x = o[i]; L[p] = x + y * 0.5; o[i] = y - x * 0.5; if (++p === L.length) p = 0 } }) }
  for (let i = 0; i < n; i++) { b.l[i] += out[0][i] * wet / 6; b.r[i] += out[1][i] * wet / 6 }
}
// التشطيب: إزالة الإزاحة، ضبط أعلى قمة، نهاية ناعمة
function done(b, peak, drive) {
  let m = 0; [b.l, b.r].forEach(a => { let x1 = 0, y1 = 0; for (let i = 0; i < b.n; i++) { const y = a[i] - x1 + 0.9965 * y1; x1 = a[i]; y1 = y; a[i] = y; if (Math.abs(y) > m) m = Math.abs(y) } });
  const k = (drive || 1) / (m || 1), z = Math.tanh(drive || 1), f = Math.min(b.n, Math.floor(0.06 * SR)); [b.l, b.r].forEach(a => { for (let i = 0; i < b.n; i++)a[i] = Math.tanh(a[i] * k) / z * peak * (i >= b.n - f ? (b.n - 1 - i) / f : 1) }); return b;
}

const K = {
  // قطعة معدن على الجلد: ضربة مكتومة ثم رنين قصير دافئ
  *x(v) { const R = rng(11 + v * 7), b = mk(0.95), d = [1, 1.035, 0.972][v], f = 1046 * d; thud(b, 0, 0.9, 210, 88, 0.014, 0.16); ring(b, 0, 0.35, 0, [[178, 0.09, 1], [312, 0.06, 0.7], [530, 0.04, 0.5]]); hiss(b, 0, 0.03, 0.9, 0, 500, 5200, 0.0008, R);
    ring(b, 0.001, 0.15, -0.15, [[f, 0.62, 1], [f * 2.04, 0.42, 0.55], [f * 2.76, 0.34, 0.5], [f * 4.21, 0.2, 0.28], [f * 5.4, 0.13, 0.2]]); ring(b, 0.001, 0.15, 0.2, [[f * 1.004, 0.62, 0.8], [f * 2.75, 0.3, 0.4]]); yield* room(b, 0.42, 0.7, 0.42); return done(b, 0.62, 1.15) },
  // حلقة خزف: أنعم وأقصر
  *o(v) { const R = rng(23 + v * 5), b = mk(0.7), d = [1, 0.965, 1.04][v], f = 1568 * d; thud(b, 0, 0.95, 175, 76, 0.016, 0.17); ring(b, 0, 0.36, 0, [[152, 0.1, 1], [268, 0.07, 0.7], [455, 0.045, 0.5]]); hiss(b, 0, 0.026, 0.7, 0, 400, 3600, 0.0008, R);
    ring(b, 0.001, 0.2, 0.12, [[f, 0.17, 1], [f * 1.61, 0.12, 0.6], [f * 2.41, 0.08, 0.42], [f * 3.3, 0.05, 0.25]]); yield* room(b, 0.4, 0.68, 0.5); return done(b, 0.6, 1.15) },
  // هواء خفيف والقطعة نازلة
  *air() { const b = mk(0.5); hiss(b, 0, 0.46, 1, 0, 260, 900, 0.33, rng(5), 2.4); return done(b, 0.1) },
  // القطعة الأقدم تختفي
  *gone() { const b = mk(0.8); hiss(b, 0, 0.34, 0.5, 0, 500, 3200, 0.05, rng(9), 0.35); [[1174.7, 0], [880, 0.07], [587.3, 0.14]].forEach((q, i) => mar(b, q[1], q[0], 0.5 - i * 0.08, i * 0.3 - 0.3, 0.3)); yield* room(b, 0.6, 0.74, 0.4); return done(b, 0.24) },
  *tap() { const b = mk(0.12); ring(b, 0, 1, 0, [[640, 0.05, 1], [1420, 0.03, 0.5], [2610, 0.015, 0.3]]); hiss(b, 0, 0.012, 0.6, 0, 800, 5000, 0.0008, rng(3)); return done(b, 0.2) },
  *tick() { const b = mk(0.3); ring(b, 0, 1, 0, [[1175, 0.07, 1], [1892, 0.045, 0.6], [3240, 0.02, 0.35]]); hiss(b, 0, 0.01, 0.4, 0, 1200, 6000, 0.0008, rng(4)); yield* room(b, 0.3, 0.66, 0.5); return done(b, 0.26) },
  *join() { const R = rng(31), b = mk(1.5); [[587.3, 0], [880, 0.11], [1174.7, 0.22]].forEach((q, i) => { mar(b, q[1], q[0], 0.5, i * 0.3 - 0.3, 0.8); pluck(b, q[1], q[0], 0.55, 1.1, 0.6, R) }); yield* room(b, 0.65, 0.78, 0.35); return done(b, 0.46) },
  *draw() { const b = mk(1.3); [[659.3, 0], [587.3, 0.17], [659.3, 0.34]].forEach((q, i) => mar(b, q[1], q[0], 0.6, i * 0.3 - 0.3, 0.7)); yield* brass(b, 0.34, 0.3, 220, 0.16, 0.5); yield* room(b, 0.6, 0.76, 0.4); return done(b, 0.4) },
  // خسارة لطيفة: ثلاث نغمات تنزل فوق وتر منخفض
  *lose() { const R = rng(41), b = mk(2.1); [[523.3, 0], [440, 0.2], [349.2, 0.4]].forEach((q, i) => { mar(b, q[1], q[0], 0.6, 0.3 - i * 0.3, 0.9); pluck(b, q[1], q[0] / 2, 0.35, 1.0, 0.35, R) }); yield* brass(b, 0.4, 0.7, 174.6, 0.2, 0.35); yield* brass(b, 0.4, 0.7, 220, 0.13, 0.3); thud(b, 0.4, 0.4, 110, 58, 0.03, 0.4); yield* room(b, 0.6, 0.8, 0.45); return done(b, 0.46) },
  // 🏆 الفوز: ثلاث نغمات مع إضاءة القطع (0، 0.14، 0.28)، ثم الضربة الكبيرة مع خروج الكأس (0.56)، ثم قفلة احتفالية (1.36)
  *win() {
    const R = rng(77), b = mk(4.2), BIG = 0.56;
    [[440, 0], [587.3, 0.14], [740, 0.28]].forEach((q, i) => { mar(b, q[1], q[0], 0.34, i * 0.4 - 0.4, 0.7); pluck(b, q[1], q[0], 0.5, 1.0, 0.65, R) });
    hiss(b, 0.2, 0.37, 0.16, 0, 700, 1800, 0.35, R, 4);
    const ch = function* (t, d, N, a) { for (let i = 0; i < N.length; i++) yield* brass(b, t, d, N[i], a * (i ? 0.8 : 1), 0.8) };
    yield* ch(BIG, 0.42, [146.8, 220, 293.7, 370, 440], 0.2); yield* ch(1.04, 0.13, [110, 220, 277.2, 329.6, 440], 0.18); yield* ch(1.2, 0.13, [110, 220, 277.2, 392, 440], 0.18); yield* ch(1.36, 1.25, [146.8, 220, 293.7, 370, 440, 587.3], 0.2);
    const LD = [[880, BIG, 0.42], [987.8, 1.04, 0.13], [1108.7, 1.2, 0.13], [1174.7, 1.36, 1.25]]; for (const q of LD) { yield* brass(b, q[1], q[2], q[0] / 2, 0.22, 1); yield* brass(b, q[1], q[2], q[0], 0.1, 0.7); pluck(b, q[1], q[0], 0.4, 1.3, 0.8, R) }
    [587.3, 740, 880, 1174.7, 1480, 1760].forEach((f, i) => pluck(b, 1.36 + i * 0.062, f, 0.34, 1.6, 0.85, R)); [587.3, 740, 880, 1174.7].forEach((f, i) => pluck(b, BIG + i * 0.055, f, 0.3, 0.9, 0.8, R));
    daf(b, BIG, 0.95, R); daf(b, 1.04, 0.5, R); daf(b, 1.2, 0.5, R); daf(b, 1.36, 1.05, R); thud(b, 1.36, 0.6, 90, 40, 0.06, 0.9);
    [BIG, 0.8, 0.92, 1.04, 1.36, 1.6, 1.72, 1.84].forEach((t, i) => clap(b, t, i === 0 || i === 4 ? 0.55 : 0.36, R));
    hiss(b, BIG, 0.8, 0.2, -0.3, 4200, 12000, 0.002, R); hiss(b, 1.36, 1.7, 0.26, 0.3, 4200, 12000, 0.002, R);
    const P = [2349, 2960, 3520, 4699, 5920]; for (let i = 0; i < 22; i++) { const u = 1.45 + 1.5 * Math.pow(R(), 1.3); ring(b, u, 0.05 * (1 - (u - 1.45) / 2.2), R() * 1.6 - 0.8, [[P[Math.floor(R() * 5)], 0.5, 1]]) }
    yield* room(b, 0.62, 0.82, 0.32); return done(b, 0.85, 1.5);
  }
};
// مولّد: كل next() خطوة صغيرة، والأخيرة ترجع الصوت · render يحسبه دفعة واحدة
export const steps = (k, v) => K[k](v || 0);
export const render = (k, v) => { const g = steps(k, v); for (; ;) { const r = g.next(); if (r.done) return r.value } };
