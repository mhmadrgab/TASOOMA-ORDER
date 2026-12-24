// 🏆 (v551) كأس ذيب: حسابات الشكل فقط (بلا قاعدة ولا صفحة، تُختبر في node): الكرات والمواعيد والمباراة القادمة وضمان التأهل.
// الترتيب والتأهل الحقيقيان تحسبهما القاعدة (priv.blt_tb و priv.blt_next في 002_rules.sql)، ولا يُعاد حسابهما هنا.
const COL = ["#fffaf3", "#d99a1c", "#3d7cc9", "#c4362b", "#8a5a83", "#b8720f", "#1d8a99", "#8a2218", "#282029"];
export const NOS = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15];
const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const ball = (no, size) => { const n = Math.floor(+no) || 0; return `<span class="ball${n > 8 ? " st" : ""}" data-notr style="--c:${COL[n > 8 ? n - 8 : n] || COL[8]};--s:${size || 30}px"><i>${n}</i></span>` };
export const VF = `<span role="img" aria-label="حساب موثّق" title="حساب موثّق"><svg class="vf" viewBox="0 0 24 24" aria-hidden="true"><path fill="#3d7cc9" d="M12 1.6l2.4 1.9 3-.3 1.2 2.8 2.8 1.2-.3 3L23 12l-1.9 2.4.3 3-2.8 1.2-1.2 2.8-3-.3L12 23l-2.4-1.9-3 .3-1.2-2.8-2.8-1.2.3-3L1 12l1.9-2.4-.3-3 2.8-1.2 1.2-2.8 3 .3z"/><path fill="none" stroke="#fffaf3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M7.6 12.3l3 3 5.8-6.2"/></svg></span>`;
// ---- المواعيد دائماً بتوقيت السعودية، مهما كانت ساعة الجهاز ----
const KSA = 3 * 36e5, DAY = 864e5, D2 = x => String(x).padStart(2, "0");
const WD = [["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"], ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]];
const MN = [["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"], ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]];
const LG = en => en ? 1 : 0, at = ms => new Date((+ms || 0) + KSA);
export const dayKey = ms => Math.floor(((+ms || 0) + KSA) / DAY);
export function dayTxt(ms, en, now) { const l = LG(en), d = at(ms), k = now == null ? 9 : dayKey(ms) - dayKey(now); if (k === 0) return ["اليوم", "Today"][l]; if (k === 1) return ["غداً", "Tomorrow"][l]; return `${WD[l][d.getUTCDay()]} ${d.getUTCDate()} ${MN[l][d.getUTCMonth()]}` }
export function hourTxt(ms, en) { const d = at(ms), h = d.getUTCHours(); return `${h % 12 || 12}:${D2(d.getUTCMinutes())} ${en ? (h < 12 ? "AM" : "PM") : h < 12 ? "صباحاً" : h < 13 ? "ظهراً" : "مساءً"}` }
export const whenTxt = (ms, en, now) => dayTxt(ms, en, now) + (en ? ", " : "، ") + hourTxt(ms, en);
export const isoOf = ms => at(ms).toISOString().slice(0, 16);// لخانة datetime-local
export const msOf = v => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v || "") ? Date.parse(v + ":00Z") - KSA : NaN;
// العدّ التنازلي: أكثر من يومين = null (يكفي الموعد)
export function left(ms) { if (ms > 2 * DAY) return null; const s = Math.max(0, Math.floor(ms / 1000)); return D2(Math.floor(s / 3600)) + ":" + D2(Math.floor(s / 60) % 60) + ":" + D2(s % 60) }
// ---- الجدول ----
export const meIx = (T, e) => (T && T.pl || []).findIndex(p => p.e === e);
export const nextOf = (T, i) => { const L = (T.mt || []).filter(m => m.id && m.st !== "done" && (i == null || m.a === i || m.b === i)); return L.find(m => m.st === "play") || L[0] || null };
// هل ضمن اللاعب i المركزين الأولين؟ بعدد الفوز وحده في كل الاحتمالات الباقية (win = لو فاز في هذه المباراة)
export function sure(T, i, win) {
  const p = T.pl[i]; if (!p || p.g == null) return false; const G = T.pl.map((x, k) => k).filter(k => T.pl[k].g === p.g), W = {}; G.forEach(k => { W[k] = 0 }); const R = [];
  T.mt.forEach(m => { if (m.ph !== "g" || m.g !== p.g) return; if (m.st === "done") W[m.wn ? m.b : m.a]++; else if (m.k === win) W[i]++; else R.push(m) });
  if (R.length > 15) return false;
  for (let x = 0; x < 1 << R.length; x++) { const w = Object.assign({}, W); R.forEach((m, j) => { w[x >> j & 1 ? m.b : m.a]++ }); if (G.filter(k => k !== i && w[k] >= w[i]).length > 1) return false }
  return true;
}
// ---- القرعة: كل الأجهزة ترى نفس الكرة في نفس اللحظة (من وقت القرعة في القاعدة) ----
export const DR0 = 4000, DR1 = 3600;
export const drawAt = (T, now) => { const n = (T.dr || []).length, k = Math.floor((now - T.da - DR0) / DR1); return k >= n + 1 ? null : Math.max(-1, Math.min(n, k)) };// -1 قبل أول كرة، n بعد الأخيرة، null انتهت
export { E };
