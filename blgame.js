// 🎱 (v432) بلياردو تاسومة: الواجهة (الرسم على canvas، التصويب بالماوس واللمس، الصوت، القوائم، اللعب أونلاين).
// 🏆 (v550) المباراة الرسمية لكأس ذيب (mode = cup): قسم «كأس ذيب» قبل التشغيل، والحكم في السيرفر.
// الفيزياء والقواعد والكمبيوتر في blcore.js (نقي)، التصميم في blcss.js، والربط بالمنصة في bllink.js (window.BLP).
// كل نص يظهر للمستخدم نص ثابت في DOM حتى يترجمه i18n.js؛ الأسماء عليها data-notr.
import * as C from "./blcore.js";
import { CSS } from "./blcss.js";
import { whenTxt } from "./cupcore.js";
import { eventOf, parts, face } from "./cupsay.js"; // (v552) تعليق ذيب أثناء المشاهدة
import * as SK from "./blskin.js";
import * as AU from "./blsnd.js"; // تسجيلات حقيقية
import { make } from "./blgl.js";
import { table, warm, rest, onlost } from "./bltab.js"; // (v555) الطاولة على كارت الشاشة
const { W, H, R } = C, D = document, $ = id => D.getElementById(id);
const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// ألوان الكرات 1–7 (ونفسها للمخططة 9–15) من لوحة المنصة
const COL = ["#fffaf3", "#d99a1c", "#3d7cc9", "#c4362b", "#8a5a83", "#b8720f", "#1d8a99", "#8a2218", "#141015"];
const colOf = id => id === 0 ? COL[0] : id === 8 ? COL[8] : COL[id > 8 ? id - 8 : id];
const M = 46;                                   // عرض إطار الطاولة بوحداتها
const FINE = 0.0008;                            // خطوة التصويب الدقيق (راديان)، وتكبر مع الضغط المطوّل
const PULL = 230;                               // مسافة السحب للخلف (بوحدات الطاولة) لأقصى قوة
const MOUSE = (() => { try { return matchMedia("(hover:hover) and (pointer:fine)").matches } catch (e) { return false } })();

// ===== الحالة =====
let P = null;                                   // الربط بالمنصة (bllink.js)
let G = null, S = null, evI = 0;                // اللعبة والضربة الجارية
let mode = "", level = 1, seat = 0, names = ["", ""], phase = "menu";
let ang = 0, pw = 0, drag = "", lock = false, need = true, lastT = 0, acc = 0, cueShow = 1;
let INTRO = false, TBD = true, TKEY = ""; // (v555) TBD الطاولة تحتاج رسماً (تُرسم عند بدء اللعب، لأن القائمة خلفها صورة الصالة)
let V = { s: 1, ox: 0, oy: 0, e: 0, f: 0, port: false, cw: 0, ch: 0, dpr: 1 }, GLB = null, GCV = null, spr = [], ROT = [], LP = [], DIRTY = [], SH = null, DROP = [], SHD = null; // (3D) SHD صورة ظل الكرة
let PRV = [], TUBE = [], QL = 1, fN = 0, fS = 0, OVC = false, AIJ = null; // (v549) مواضع الخطوة السابقة للتنعيم، كرات الماسورة، جودة الرسم التكيّفية، تفكير الكمبيوتر
let sndOn = true, AC = null, aiT = 0, aiA = null, note = "", noteW = false;
// الشبكة
// النقاط والمستوى والعصا والطاولة (الاختيار محفوظ على الجهاز، والنقاط في سجل اللاعب على المنصة)
let me = { w: 0, l: 0, p: 0, cn: 1000 }, cueId = 0, tabId = 0, oppCue = 0, lvs = [0, 0], fl = [0, 0];
const myLv = () => SK.rankOf(me.p).lv;
const AICUE = [0, 3, 6];
// 🛒 (v461) المتجر: own مفاتيح ما اشتراه اللاعب (من blo، تكتبه دالة bl_buy وحدها)، buying = عملية شراء جارية
let own = [], buying = "";
function prefs() { let a = 0, b = 0; try { a = +localStorage.getItem("bl_cue") || 0; b = +localStorage.getItem("bl_tab") || 0 } catch (e) { } const lv = myLv(); cueId = SK.okItem(SK.CUES, a, lv, own) ? a : 0; tabId = SK.okItem(SK.TABLES, b, lv, own) ? b : 0 }
let net = null, myId = "p" + Math.random().toString(36).slice(2, 10), peer = "", host = false, code = "", lastSeen = 0, netT = 0, hiT = 0, hiN = 0, Q = [], stash = {}, aimAt = 0, games = 0;
// 🪙 (v450) الرهان: stake طاولة الغرفة (0 = ودية)، mid رقم مباراة الرهان الجارية (الغرفة-البذرة)، pend مباراة تنتظر دفع الرهان، agreed الضيف وافق على رهان الغرفة
let stake = 0, mid = "", pend = null, pT = 0, agreed = false;
let spn = [0, 0];                                // (v461) الدوران المختار: [يمين/يسار, دفع/سحب] من -1 إلى 1، ويرجع للمنتصف بعد كل ضربة

// ===== الهيكل =====
function build() {
  STY = D.createElement("style"); STY.textContent = CSS; D.head.appendChild(STY);
  $("bl").innerHTML = `<div class="bl-hero" aria-hidden="true"><img src="./bl-hero.jpg" alt=""></div><div class="bl-top"><a class="bl-bk" id="bl-bk" href="./admin.html?tab=gmz" aria-label="رجوع"><svg class="bl-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg><span>رجوع</span></a><b class="bl-tt">بلياردو تاسومة</b><span class="bl-sp"></span><span class="bl-eye" id="bl-eye" hidden></span><button type="button" class="bl-ib" id="bl-chb" aria-label="رسائل المباراة" aria-expanded="false" aria-controls="bl-chp" hidden><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-4.6 3.5A.9.9 0 0 1 3 20.8V6a2 2 0 0 1 1-2zm3 6.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm5 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm5 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"/></svg><span>رسائل المباراة</span></button><button type="button" class="bl-ib" id="bl-menu" aria-label="القائمة" hidden><svg class="bl-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h16M4 17h16"/></svg><span>القائمة</span></button><button type="button" class="bl-ib" id="bl-trn" aria-label="اقلب الشاشة" hidden><svg class="bl-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M4 14V6.5A2.5 2.5 0 0 1 6.5 4H11M8.5 1.5L11 4 8.5 6.5M10 12h8.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H10a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 10 12z"/></svg></button><button type="button" class="bl-ib" id="bl-snd" aria-label="الصوت" aria-pressed="true"><svg class="bl-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a7.5 7.5 0 0 1 0 11"/></svg><span>الصوت</span></button><span id="bl-lang"></span></div>
<div class="bl-hud" id="bl-hud" hidden><div class="bl-pl" id="bl-p0" tabindex="0" role="button" aria-label="بطاقة اللاعب"><span class="bl-nm"><em class="bl-ks" id="bl-s0" data-notr hidden></em><em class="bl-lvb" id="bl-v0" data-notr hidden></em><b data-notr id="bl-n0"></b><span class="bl-bkt" id="bl-t0" dir="ltr" data-notr hidden></span></span><small id="bl-g0"></small><div class="bl-bs" id="bl-b0"></div><i class="bl-clk" id="bl-k0" hidden></i></div><div class="bl-pl" id="bl-p1" tabindex="0" role="button" aria-label="بطاقة اللاعب"><span class="bl-nm"><em class="bl-ks" id="bl-s1" data-notr hidden></em><em class="bl-lvb" id="bl-v1" data-notr hidden></em><b data-notr id="bl-n1"></b><span class="bl-bkt" id="bl-t1" dir="ltr" data-notr hidden></span></span><small id="bl-g1"></small><div class="bl-bs" id="bl-b1"></div><i class="bl-clk" id="bl-k1" hidden></i></div><span class="bl-bub" id="bl-u0" aria-live="polite" hidden></span><span class="bl-bub" id="bl-u1" aria-live="polite" hidden></span></div>
<div class="bl-msg" id="bl-msg" role="status" aria-live="polite"></div>
<div class="bl-stage" id="bl-stage"><div class="bl-tw" id="bl-tw"><canvas id="bl-tb" aria-hidden="true"></canvas><div class="bl-tube" id="bl-tube" aria-hidden="true"></div><canvas id="bl-gb" aria-hidden="true"></canvas><div class="bl-tubef" id="bl-tubef" aria-hidden="true"><i class="t"></i><i class="b"></i><i class="j"></i></div><canvas id="bl-cv" aria-label="طاولة البلياردو"></canvas></div><div class="bl-tip" id="bl-tip" role="status" aria-live="polite"></div><div class="bl-wrn" id="bl-wrn" role="status"></div></div>
<div class="bl-ctl" id="bl-ctl" hidden><div class="bl-spw"><button type="button" class="bl-spb" id="bl-sp" aria-label="الدوران" aria-expanded="false" aria-controls="bl-spp"><i id="bl-spd"></i></button><div class="bl-spp" id="bl-spp" hidden><b>الدوران</b><div class="bl-spg" id="bl-spg" tabindex="0" role="group" aria-label="اختر مكان ضرب الكرة البيضاء"><em class="u">دفع</em><em class="d">سحب</em><em class="l">يسار</em><em class="r">يمين</em><i id="bl-spk"></i></div><small id="bl-spt">بلا دوران</small><button type="button" class="bl-btn s" id="bl-sp0">بلا دوران</button></div></div><button type="button" class="bl-fn" id="bl-l" aria-label="تصويب أدق عكس عقارب الساعة" data-notr>↺</button><div class="bl-pw" id="bl-pw" tabindex="0" role="slider" aria-label="القوة" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="bl-pf"></i><b class="bl-pq" aria-hidden="true"></b><span>اسحب للقوة ثم اترك للضرب</span><em id="bl-pn" data-notr></em></div><button type="button" class="bl-fn" id="bl-r" aria-label="تصويب أدق مع عقارب الساعة" data-notr>↻</button></div>
<aside class="bl-see" id="bl-see" aria-label="التعليق على المباراة" hidden></aside>
<div class="bl-ov" id="bl-ov" role="dialog" aria-modal="true"></div>
<div class="bl-tst" id="bl-tst" role="status" hidden></div>
<div class="bl-chp" id="bl-chp" role="group" aria-label="رسائل سريعة" hidden></div><div class="bl-pc" id="bl-pc" role="dialog" aria-label="بطاقة اللاعب" hidden></div>
<div class="bl-intro" id="bl-intro" aria-hidden="true"><div class="bl-icv"></div><div class="bl-itl"><img src="./bl-logo.webp" width="920" height="574" alt="بلياردو تاسومة"></div><span class="bl-iskip">اضغط للتخطي</span></div>`;
  try { sndOn = localStorage.getItem("bl_snd") !== "0" } catch (e) { }
  $("bl-snd").setAttribute("aria-pressed", sndOn ? "true" : "false");
  try { if (window.TZL && TZL.btn) $("bl-lang").innerHTML = TZL.btn("bl-ib") } catch (e) { }
}
const NM = { you: "أنت", ai: "الكمبيوتر", p1: "اللاعب الأول", p2: "اللاعب الثاني", opp: "المنافس" };
// (v449) علامة التوثيق: اسمي من حسابي (P.vf)، والمنافس أونلاين بمطابقة اسمه لأسماء الموثّقين في دليل الدردشة
const VFB = `<svg class="bl-vf" viewBox="0 0 24 24" role="img" aria-label="حساب موثّق"><title>حساب موثّق</title><path fill="#3d7cc9" d="M12 1.6l2.4 1.9 3-.3 1.2 2.8 2.8 1.2-.3 3L23 12l-1.9 2.4.3 3-2.8 1.2-1.2 2.8-3-.3L12 23l-2.4-1.9-3 .3-1.2-2.8-2.8-1.2.3-3L1 12l1.9-2.4-.3-3 2.8-1.2 1.2-2.8 3 .3z"/><path fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M7.6 12.3l3 3 5.8-6.2"/></svg>`;
// 🪙 (v450) العملة (رسم من لوحة المنصة) ورصيد اللاعب وأسماء الطاولات
const COIN = `<svg class="bl-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#b8720f"/><circle cx="12" cy="12" r="8.8" fill="#f6c770"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#d99a1c" stroke-width="1.4"/><path d="M12 7.4l1.4 2.8 3.1.5-2.2 2.1.5 3.1L12 14.4l-2.8 1.5.5-3.1-2.2-2.1 3.1-.5z" fill="#b8720f"/></svg>`;
const cnBox = () => `<div class="bl-cnr">${COIN}<b dir="ltr" data-notr class="bl-cnv">${me.cn}</b><span>عملة</span></div>`;
const TBN = { 50: "طاولة المبتدئين", 100: "طاولة الهواة", 250: "طاولة المحترفين", 500: "طاولة الأبطال" };
const card = (h, w) => `<div class="bl-card${w ? " w" : ""}">${h}</div>`;
const later = ms => new Promise(r => setTimeout(r, ms));
const vfOf = n => !!(P && n && (n === clean(P.nm || "") ? P.vf : (P.vfOf && P.vfOf(n))));
function nameHtml(i) { const n = names[i]; return NM[n] ? `<span>${NM[n]}</span>` : E(n) }
function hud() {
  if (!G) return;
  for (let i = 0; i < 2; i++) {
    const g = G.grp[i], el = $("bl-n" + i);
    if (NM[names[i]]) { el.removeAttribute("data-notr"); el.innerHTML = nameHtml(i) } else { el.setAttribute("data-notr", ""); el.innerHTML = E(names[i]) + (vfOf(names[i]) ? VFB : "") }
    const lb = $("bl-v" + i); lb.hidden = !lvs[i]; lb.textContent = lvs[i] ? String(lvs[i]) : "";
    $("bl-g" + i).textContent = g === 1 ? "سادة" : g === 2 ? "مخططة" : "الطاولة مفتوحة";
    const L = C.mine(G, i), done = g && !L.length;
    $("bl-b" + i).innerHTML = (done ? [8] : L).map(id => `<i class="bl-b c${id > 8 ? id - 8 : id}${id > 8 ? " st" : ""}"></i>`).join("");
    $("bl-p" + i).classList.toggle("on", !G.over && G.turn === i);
  }
  kHud(); say();
}
// سطر الحالة: ملاحظة الخطأ (إن وُجدت) + الدور + التلميح
function say() {
  const el = $("bl-msg"); if (!G || phase === "menu") { el.innerHTML = ""; return }
  let t = "", h = "";
  if (G.over) t = "";
  else if (mode === "local") t = G.turn ? "دور اللاعب الثاني" : "دور اللاعب الأول";
  else if (phase === "send") t = "جاري اعتماد الضربة…";
  else if (G.turn === seat) t = "دورك";
  else if (K && K.see && K.d) t = `<span>الدور على</span> ${kName(K.d, G.turn)}`;
  else t = mode === "ai" ? "الكمبيوتر يفكّر…" : "دور المنافس";
  if (act()) h = G.brk ? "الكسر: ضع الكرة البيضاء خلف الخط ثم اضرب." : G.hand ? "الكرة بيدك: اسحب الكرة البيضاء إلى المكان الذي تريده." : "";
  if (act() && MOUSE && !G.brk && !G.hand) h = lock ? "التصويب مثبّت: اضغط على الطاولة واسحب للخلف ثم اترك للضرب، أو انقر لفكّ التثبيت." : drag === "pull" ? "اسحب للخلف لزيادة القوة، واترك للضرب. Esc للإلغاء." : "حرّك الماوس للتصويب، ثم اضغط على الطاولة واسحب للخلف واترك للضرب.";
  if (K && K.see) h = K.bad ? "انقطع الاتصال بالمنصة. نعيد المحاولة، وتكمل المشاهدة وحدها." : ""; else if (mode === "cup" && K && K.bad) h = "انقطع اتصالك بالمنصة. نعيد المحاولة، وتكمل من نفس الضربة."; else if (mode === "cup" && K && K.away && K.d.st === "play" && G.turn !== seat && !G.over) h = "منافسك غير متصل الآن، ووقته مستمر.";
  const n1 = note ? `<span class="x${noteW ? " w" : ""}">${note}</span>` : "", h1 = h ? `<span class="x">${h}</span>` : "", tp = $("bl-tip"), tk = n1 + h1 + G.n + G.turn; el.innerHTML = n1 + (t ? `<span>${t}</span>` : "") + h1;
  if (tk !== TIPK) { TIPK = tk; tp.innerHTML = n1 + h1; tp.classList.toggle("on", !!(n1 || h1)); clearTimeout(TIPT); if (!(K && (K.bad || K.away))) TIPT = setTimeout(() => tp.classList.remove("on"), noteW && note ? 7500 : 4500) }
  $("bl-pw").classList.toggle("off", !act()); const sb = $("bl-sp"); if (sb) { sb.disabled = !act(); if (!act()) spOpen(false) }
}
// ===== 🕳 (v550، v566) سقوط الكرة في الجيب بفيزياء جسم صلب (للشكل فقط، بعد أن يحكم المحرك بدخولها) =====
// جسم صلب كامل (موضع وسرعة ولفّ) بنصف قطر 1: x,z المركز بالنسبة لمركز الحفرة، y ارتفاعه (1 = راقدة على القماش)، w اللف.
// حافة القماش نقطة تتدحرج فوقها الكرة وتميل، وظهر الجيب جلد يرتدّ منه ويغيّر لفّها. m = اتجاه منتصف الطاولة من الحفرة.
function fallHit(q, nx, ny, nz, e, mu) {
  const vn = q.v[0] * nx + q.v[1] * ny + q.v[2] * nz; if (vn >= 0) return 0;
  const j = -(1 + (vn < -3 ? e : 0)) * vn, v = q.v, w = q.w; v[0] += nx * j; v[1] += ny * j; v[2] += nz * j;
  // سرعة نقطة اللمس = v + w × (−n)، والاحتكاك يقاومها فيدير الكرة
  let tx = v[0] - (w[1] * nz - w[2] * ny), ty = v[1] - (w[2] * nx - w[0] * nz), tz = v[2] - (w[0] * ny - w[1] * nx); const k = tx * nx + ty * ny + tz * nz; tx -= nx * k; ty -= ny * k; tz -= nz * k;
  const s = Math.sqrt(tx * tx + ty * ty + tz * tz); if (s > 1e-6) { const f = Math.min(mu * j, s * 2 / 7) / s; tx *= -f; ty *= -f; tz *= -f; v[0] += tx; v[1] += ty; v[2] += tz; w[0] -= 2.5 * (ny * tz - nz * ty); w[1] -= 2.5 * (nz * tx - nx * tz); w[2] -= 2.5 * (nx * ty - ny * tx) }
  return -vn;
}
function fallStep(q, dt, g, h, mx, mz) {
  const p = q.p, v = q.v; v[1] -= g * dt; p[0] += v[0] * dt; p[1] += v[1] * dt; p[2] += v[2] * dt;
  const r = Math.sqrt(p[0] * p[0] + p[2] * p[2]) || 1e-6, nx = p[0] / r, nz = p[2] / r, lip = nx * mx + nz * mz > 0.1;
  if (lip && r >= h && p[1] > 0) { if (p[1] < 1) { p[1] = 1; fallHit(q, 0, 1, 0, 0, 0.3) } return 0 }
  if (lip && p[1] > 0) { const a = r - h, s = Math.sqrt(a * a + p[1] * p[1]); if (s < 1 && s > 0) { const n = a / s, u = p[1] / s; p[0] += nx * n * (1 - s); p[2] += nz * n * (1 - s); p[1] += u * (1 - s); fallHit(q, nx * n, u, nz * n, 0, 0.5) } return 0 }
  if (r > h - 1) { p[0] -= nx * (r - h + 1); p[2] -= nz * (r - h + 1); const t = p[1] > -0.6 ? 0.34 : 0, k = Math.sqrt(1 - t * t); return fallHit(q, -nx * k, -t, -nz * k, p[1] > -0.6 ? 0.1 : 0.28, p[1] > -0.6 ? 0.1 : 0.3) } // فوق: جلد مايل يمتص الخبطة ويدفع لأسفل، وتحت: جدار البئر
  return 0;
}
const GRV = 118, ZEND = 104; // الجاذبية بأنصاف أقطار الكرة، والعمق (بوحدات الطاولة) الذي تختفي عنده
function dropAdd(e, o) {
  const P = C.POCKETS[e.p], vx = e.vx || 0, vy = e.vy || 0, l = Math.sqrt(vx * vx + vy * vy), k = (l > 800 ? 800 / l : 1) / R, mx = W / 2 - P[0], my = H / 2 - P[1], ml = Math.sqrt(mx * mx + my * my), side = e.p === 1 || e.p === 4;
  const q = { id: e.id, k: e.p, h: P[2] / R, mx: side ? 0 : mx / ml, mz: side ? Math.sign(my) : my / ml, p: [(o.x - P[0]) / R, 1, (o.y - P[1]) / R], v: [vx * k, 0, vy * k], w: [vy * k, 0, -vx * k], x: o.x, y: o.y, z: 0, t: 0, n: 0, lt: performance.now(), end: false };
  const d = Math.sqrt(q.p[0] * q.p[0] + q.p[2] * q.p[2]) || 1, ix = -q.p[0] / d, iz = -q.p[2] / d, w = q.v[0] * ix + q.v[2] * iz; if (w < 4) { q.v[0] += ix * (4 - w); q.v[2] += iz * (4 - w) } // كرة واقفة على الحافة: تميل إلى الداخل
  LP[e.id] = null; DROP.push(q); need = true;
}
function dropTick(now) {
  for (const q of DROP) {
    let dt = Math.min(0.05, (now - q.lt) / 1000); q.lt = now; const n = Math.max(1, Math.ceil(dt * 1920)); dt /= n; let a = 0, b = 0, c = 0;
    for (let i = 0; i < n && !q.end; i++) {
      const s = fallStep(q, dt, GRV, q.h, q.mx, q.mz), d = Math.sqrt(q.p[0] * q.p[0] + q.p[2] * q.p[2]), o = (q.v[0] * q.p[0] + q.v[2] * q.p[2]) / (d || 1), f = 1 - 2.2 * dt; q.t += dt; q.v[0] *= f; q.v[2] *= f;
      if (d > q.h - 0.12 && o > 0) { q.v[0] -= q.p[0] / d * o; q.v[2] -= q.p[2] / d * o } // المحرك حكم بدخولها: لا تعود إلى القماش
      a += q.w[0] * dt; b += q.w[2] * dt; c -= q.w[1] * dt; if (s > 5 && q.n++ < 3) snd("lea", Math.min(1, s / 48), C.POCKETS[q.k])
      q.z = (1 - q.p[1]) * R; if (q.z > ZEND || q.t > 1.6) { q.end = true; snd("pot", 0.9, C.POCKETS[q.k]); if (q.id && G && !G.b[q.id].on || q.id && S) snd("way", 1, C.POCKETS[q.k], 0.12) }
    }
    const P = C.POCKETS[q.k], th = Math.sqrt(a * a + b * b + c * c); q.x = P[0] + q.p[0] * R; q.y = P[1] + q.p[2] * R; if (th > 1e-5) spinBall(q.id, a / th, b / th, c / th, th)
  }
  DROP = DROP.filter(q => !q.end); if (DROP.length) need = true;
}
// ما يُرسم: المنظور (تصغر وتقترب من مركز الجيب مع العمق)، وعتمة تزيد كلما نزلت، والقص بحافة الحفرة بعد أن تنزل الكرة تحتها
function dropView(q) {
  const P = C.POCKETS[q.k], z = Math.max(0, q.z), m = 175 / (175 + z), s = toScr(P[0] + (q.x - P[0]) * m, P[1] + (q.y - P[1]) * m), h = toScr(P[0], P[1]), f = Math.min(1, z / (ZEND * 0.96)), dk = 1 - Math.pow(1 - f, 1.35);
  return { id: q.id, x: s[0], y: s[1], h, hr: z < R ? 0 : P[2] * V.s, sc: m, dim: 1 - 0.98 * dk, sh: Math.max(0, 1 - z / (R * 0.8)) };
}
// كم تأخذ الكرة داخل المجرى تحت الطاولة حتى تصل إلى الماسورة (حسب بُعد الجيب عنها)
function dropWay(k) { const p = toScr(C.POCKETS[k][0], C.POCKETS[k][1]), dx = V.tb.x - p[0], dy = V.tb.y0 - p[1]; return 300 + Math.min(900, Math.sqrt(dx * dx + dy * dy) / V.s * 0.8) }
const act = () => !!G && phase === "aim" && !G.over && (mode === "local" || G.turn === seat);

// ===== المقاسات والرسم =====
const toScr = (x, y) => V.port ? [V.e - y * V.s, V.f + x * V.s] : [V.ox + x * V.s, V.oy + y * V.s];
const toTab = (px, py) => V.port ? [(py - V.f) / V.s, (V.e - px) / V.s] : [(px - V.ox) / V.s, (py - V.oy) / V.s];
function resize() {
  const st = $("bl-stage"), cv = $("bl-cv"), tb = $("bl-tb"), cw = st.clientWidth, ch = st.clientHeight; if (!cw || !ch) return;
  const dpr = Math.max(0.75, Math.min(2, window.devicePixelRatio || 1) * QL), port = ch > cw, pad = Math.min(cw, ch) < 480 ? 5 : 8, sk = 12, a = port ? H + 2 * M : W + 2 * M, b = port ? W + 2 * M : H + 2 * M;
  // (v549) الماسورة بجانب الطاولة. (v556) الطاولة أكبر ما يمكن أولاً، والماسورة تأخذ ما بقي من العرض (من 15 إلى 36)
  const gap = port ? 7 : 14, sh = (ch - 2 * pad) / (b + sk), d = Math.max(15, Math.min(port ? 30 : 36, (b * sh - 22) / 15.7, (cw - 2 * pad - gap - a * sh) / 1.24)), s = Math.min(sh, (cw - 2 * pad - d * 1.24 - gap) / a);
  const tot = a * s + gap + d * 1.24, cx = (cw - tot) / 2 + a * s / 2, cy = (ch - sk * s) / 2, y0 = cy - b * s / 2, y1 = cy + b * s / 2;
  V = { s, port, cw, ch, dpr, td: Math.max(0.75, Math.min(2, window.devicePixelRatio || 1)), ox: cx - W * s / 2, oy: cy - H * s / 2, e: cx + H * s / 2, f: cy - W * s / 2, tb: { x: cx + a * s / 2 + gap + d * 0.62, y0, y1, d, base: y1 - 9, top: (y1 - y0 - 16) / d } };
  const size = (c, d) => { const w = Math.round(cw * d), h = Math.round(ch * d); if (c.width !== w) c.width = w; if (c.height !== h) c.height = h }; for (const c of [cv, GCV]) if (c) size(c, dpr);
  // (v589) الطاولة لا يُعاد رسمها إلا لو تغيّر مقاسها أو شكلها فعلاً، وتبقى بدقتها الكاملة حتى لو خُففت دقة الكرات
  { const k = [cw, ch, port, V.td, tabId].join(); if (k !== TKEY) { TKEY = k; size(tb, V.td); TBD = true } }
  for (const id of ["bl-tube", "bl-tubef"]) { const e = $(id).style, w = d * 1.24; e.left = (V.tb.x - w / 2) + "px"; e.top = y0 + "px"; e.width = w + "px"; e.height = (y1 - y0) + "px"; e.setProperty("--g", (gap + 3) + "px"); e.setProperty("--d", d + "px") }
  if (GLB) GLB.cloth((SK.TABLES[tabId] || SK.TABLES[0]).hi);
  spr = []; SH = null; SHD = null; for (let i = 0; i < 16; i++) { spr.push(D.createElement("canvas")); DIRTY[i] = true; if (!ROT[i]) ROT[i] = [1, 0, 0, 0, 1, 0, 0, 0, 1] } TUBE.forEach(q => { q.sp = null });
  OVC = false; need = true;
}
// ===== 📱 (v556) قلب الشاشة =====
// WANT اتجاه اختاره اللاعب بالزر ("l" عرض / "p" طول)، وFLP لفّة الصفحة نفسها (1 مع عقارب الساعة، -1 عكسها، 0 بلا لف).
// لو لفّ الجوال نفسه يُلغى الاختيار وتتبع الصفحة الجوال، فلا تُلف مرتين
let STY = null, WANT = "", FLP = 0, VPL = null, LND = null, HALT = null, TNT = 0, TIPK = "", TIPT = 0;
const lxy = e => FLP > 0 ? [e.clientY, window.innerWidth - e.clientX] : FLP < 0 ? [window.innerHeight - e.clientY, e.clientX] : [e.clientX, e.clientY];
function rct(el) { const r = el.getBoundingClientRect(); return FLP > 0 ? { left: r.top, top: window.innerWidth - r.right, width: r.height, height: r.width } : FLP < 0 ? { left: window.innerHeight - r.bottom, top: r.left, width: r.height, height: r.width } : r }
// التصميم مكتوب بمقاس الشاشة؛ عند لفّ الصفحة نبدّل العرض والطول في شروطه ووحداته وحواف الأمان
const SW = { width: "height", height: "width", landscape: "portrait", portrait: "landscape", vw: "vh", vh: "vw" };
const cssFor = r => !r ? CSS : CSS.replace(/@media[^{]+/g, m => m.replace(/width|height|landscape|portrait/g, x => SW[x])).replace(/([\d.])(vw|vh)\b/g, (m, n, u) => n + SW[u]).replace(/safe-area-inset-(top|right|bottom|left)/g, (m, k) => "safe-area-inset-" + (r > 0 ? { top: "right", right: "bottom", bottom: "left", left: "top" } : { top: "left", right: "top", bottom: "right", left: "bottom" })[k]);
function turnFix() {
  const w = window.innerWidth, h = window.innerHeight, l = w > h, b = $("bl").style; if (VPL !== null && l !== VPL) WANT = ""; VPL = l;
  const r = WANT && (WANT === "l") !== l ? (WANT === "l" ? 1 : -1) : 0, land = r ? !l : l;
  if (r !== FLP) { FLP = r; STY.textContent = cssFor(r) }
  if (r) { b.right = b.bottom = "auto"; b.width = h + "px"; b.height = w + "px"; b.transformOrigin = "0 0"; b.transform = r > 0 ? "translateX(" + w + "px) rotate(90deg)" : "translateY(" + h + "px) rotate(-90deg)" }
  else b.right = b.bottom = b.width = b.height = b.transformOrigin = b.transform = "";
  const ch = LND !== null && land !== LND, s0 = V.s; LND = land; resize(); if (!ch) return;
  // أي سحب جارٍ يُلغى بلا ضربة، والقوائم المفتوحة تُقفل، ثم تتحرّك الطاولة والأزرار إلى مكانها الجديد
  if (HALT) HALT(); spOpen(false); chOpen(false); if (MOUSE) return;
  const e = $("bl"); e.style.setProperty("--z", Math.max(0.6, Math.min(1.5, s0 / V.s)).toFixed(3)); e.classList.remove("bl-turn"); void e.offsetWidth; e.classList.add("bl-turn"); clearTimeout(TNT); TNT = setTimeout(() => e.classList.remove("bl-turn"), 520);
}
// ما تحتاجه drawTable لترسم بنفس هندسة المحاكاة
const TK = (px, port, mini) => ({ W, H, M, HEAD: C.HEAD, FOOT: C.FOOT, POCKETS: C.POCKETS, CUSH: C.CUSH, px, sd: port ? [1, -1] : [1, 1], dn: port ? [1, 0] : [0, 1], mini });
// (v555) الطاولة تُرسم مرة عند بدء اللعب أو تغيّر المقاس: بإضاءة حقيقية على كارت الشاشة، وإلا بالرسم العادي
function tabDraw() {
  TBD = false; const tb = $("bl-tb"), lc = tb.getContext("2d"), T = SK.TABLES[tabId] || SK.TABLES[0], k = V.s * V.td, K = TK(k, V.port), m = V.port ? [0, k, -k, 0, V.e * V.td, V.f * V.td] : [k, 0, 0, k, V.ox * V.td, V.oy * V.td];
  lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, tb.width, tb.height); if (!NOGL && table(lc, T, K, m, d => SK.drawDecal(d, T, K))) return; tabTf(lc); SK.drawTable(lc, T, K);
}
// (v549) كارت الشاشة إن وُجد، وإلا الرسم العادي. لو ضاع سياق الرسم ولم يرجع خلال ثانية ونصف نكمل بالعادي
function gfx() {
  GCV = $("bl-gb"); GLB = NOGL ? null : make(GCV, COL);
  if (GLB) { GLB.onback = () => { GLB.cloth((SK.TABLES[tabId] || SK.TABLES[0]).hi); need = true }; GCV.addEventListener("webglcontextlost", () => setTimeout(() => { if (GLB && GLB.dead) { const n = D.createElement("canvas"); n.id = "bl-gb"; n.setAttribute("aria-hidden", "true"); GCV.parentNode.replaceChild(n, GCV); GCV = n; GLB = null; resize() } }, 1500)) }
  else if (GCV.getContext && !GCV.getContext("2d")) { const n = D.createElement("canvas"); n.id = "bl-gb"; GCV.parentNode.replaceChild(n, GCV); GCV = n }
}
const NOGL = /[?&]gl=0/.test(location.search);
function tabTf(c) { const k = V.s * V.td; if (V.port) c.setTransform(0, k, -k, 0, V.e * V.td, V.f * V.td); else c.setTransform(k, 0, 0, k, V.ox * V.td, V.oy * V.td) }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r); c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r); c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath() }
// (v435) الكرة ثلاثية الأبعاد: ROT[i] مصفوفة دوران (عالم ← الكرة)، والرقم والخط يلفّان مع حركتها. z للأمام نحو الطاولة، والمشاهد من z السالب.
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function shade(n, r) { // ظل وإضاءة ثابتة على الشاشة (المصباح فوق يساراً) لكل بكسل
  const m = n / 2, L = [-0.42, -0.5, -0.757], hl = Math.sqrt(L[0] * L[0] + L[1] * L[1] + (L[2] - 1) * (L[2] - 1)), Hv = [L[0] / hl, L[1] / hl, (L[2] - 1) / hl], a = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const sx = (x + 0.5 - m) / r, sy = (y + 0.5 - m) / r, q = sx * sx + sy * sy, dd = Math.sqrt(q) * r;
    if (dd > r + 0.5) { a.push(null); continue }
    const sz = -Math.sqrt(Math.max(0, 1 - Math.min(1, q))), lam = Math.max(0, sx * L[0] + sy * L[1] + sz * L[2]), hs = Math.max(0, sx * Hv[0] + sy * Hv[1] + sz * Hv[2]);
    const rim = Math.pow(1 - Math.min(1, -sz), 2.2); // (3D) 0 في الوسط و1 على الحافة
    const g2 = (sx + 0.36) * (sx + 0.36) + (sy + 0.42) * (sy + 0.42), gl = Math.exp(-g2 / 0.03) * 0.5 + Math.exp(-g2 / 0.006) * 0.75 + Math.pow(hs, 6) * 0.06; // لمعة المصباح: بقعة ناعمة ونواة حادة
    a.push([sx, sy, sz, Math.min(1.12, 0.24 + 0.86 * lam), gl, Math.max(0, Math.min(1, r + 0.5 - dd)), rim, rim * Math.max(0, sx * 0.6 + sy * 0.8)]);
  }
  return a;
}
function paintBall(i) {
  const r = R * V.s * V.dpr, n = Math.ceil(r * 2) + 4, cv = spr[i]; if (cv.width !== n) { cv.width = cv.height = n; SH = SH && SH.n === n ? SH : null }
  if (!SH) SH = { n, a: shade(n, r) };
  const c = cv.getContext("2d"), im = c.createImageData(n, n), d = im.data, M = ROT[i], W0 = hex(COL[0]), BC = hex(colOf(i)), A = SH.a, port = V.port, CL = hex((SK.TABLES[tabId] || SK.TABLES[0]).hi);
  for (let k = 0; k < A.length; k++) {
    const p = A[k]; if (!p) continue;
    const tx = port ? p[1] : p[0], ty = port ? -p[0] : p[1], tz = p[2];          // البكسل باتجاه الطاولة
    const ly = M[1] * tx + M[4] * ty + M[7] * tz, lz = M[2] * tx + M[5] * ty + M[8] * tz; // نفس النقطة على سطح الكرة
    const az = lz < 0 ? -lz : lz, ay = ly < 0 ? -ly : ly;
    let col = W0;
    if (i && i < 9) col = az > 0.84 ? W0 : BC; else if (i > 8) col = az > 0.84 ? W0 : ay < 0.5 ? BC : W0;
    const k4 = k * 4, sh = p[3] * (1 - 0.4 * p[6]), sp = p[4] * 255, bo = p[7] * 0.85; // (3D) الحافة أغمق وتأخذ لون القماش المضاء
    d[k4] = Math.min(255, col[0] * sh + CL[0] * bo + sp); d[k4 + 1] = Math.min(255, col[1] * sh + CL[1] * bo + sp); d[k4 + 2] = Math.min(255, col[2] * sh + CL[2] * bo + sp); d[k4 + 3] = 255 * p[5];
  }
  c.putImageData(im, 0, 0);
  if (i) { // الرقم على الوجه الظاهر من دائرته البيضاء، بانحناء حسب ميله
    const sg = M[8] < 0 ? 1 : -1, px = M[2] * sg, py = M[5] * sg, pz = M[8] * sg, f = -pz;
    if (f > 0.22) {
      const m = n / 2, ox = port ? -py : px, oy = port ? px : py, cx = m + ox * 0.84 * r, cy = m + oy * 0.84 * r, phi = Math.atan2(oy, ox);
      let ux = -M[1], uy = -M[4]; if (port) { const t = ux; ux = -uy; uy = t } const psi = Math.atan2(ux, -uy);
      c.save(); c.beginPath(); c.arc(m, m, r, 0, 7); c.clip(); c.translate(cx, cy); c.rotate(phi); c.scale(f, 1); c.rotate(psi - phi);
      c.fillStyle = "#141015"; c.font = "800 " + Math.round(r * 0.74) + "px Cairo,Tahoma,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.globalAlpha = Math.min(1, (f - 0.22) * 4); c.fillText(String(i), 0, r * 0.04); c.restore();
    }
  }
  c.beginPath(); c.arc(n / 2, n / 2, r - 0.5, 0, 7); c.strokeStyle = "rgba(0,0,0,.22)"; c.lineWidth = Math.max(1, r * 0.05); c.stroke();
  DIRTY[i] = false;
}
// تلف الكرة بقدر ما تحركت (تدحرج بلا انزلاق في الرسم): المحور عمودي على الحركة، والزاوية = المسافة ÷ نصف القطر
// (3D) ظل الكرة: نقطة تلامس داكنة تحتها مباشرة + ظل ناعم ممدود بعيداً عن المصباح (أسفل يمين الشاشة)
function ballShadow(r) {
  const d = V.dpr, n = Math.ceil(r * 4.6 * d), cv = D.createElement("canvas"); cv.width = cv.height = n; const c = cv.getContext("2d"), m = n / 2, R1 = r * d;
  let g = c.createRadialGradient(m + R1 * 0.5, m + R1 * 0.62, 0, m + R1 * 0.5, m + R1 * 0.62, R1 * 1.55); g.addColorStop(0, "rgba(0,0,0,.36)"); g.addColorStop(0.5, "rgba(0,0,0,.2)"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(0, 0, n, n);
  g = c.createRadialGradient(m + R1 * 0.1, m + R1 * 0.13, 0, m + R1 * 0.1, m + R1 * 0.13, R1 * 1.06); g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(0.82, "rgba(0,0,0,.4)"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.beginPath(); c.arc(m + R1 * 0.1, m + R1 * 0.13, R1 * 1.06, 0, 7); c.fill();
  return { r, c: cv, n: n / d };
}
// ===== (v549) الماسورة الشفافة: كل كرة تدخل جيباً تنزل فيها وتتراكم بالترتيب =====
// y بوحدة قطر الكرة من القاع. الرقم يواجهك عندما تستقر الكرة
function tubeAdd(id, now, k) { if (id < 1 || TUBE.some(q => q.id === id)) return; TUBE.push({ id, y: now ? TUBE.length : 1e3, v: 0, at: now ? 0 : Math.max(performance.now() + (k >= 0 ? dropWay(k) : 380), TUBE.length ? TUBE[TUBE.length - 1].at + 150 : 0), still: !!now, tl: (id * 37 % 7 - 3) * 0.05, sp: null }); need = true }
// يطابق الماسورة مع الكرات الخارجة فعلاً (بعد كل ضربة أو تحميل لقطة)
function tubeSync() { if (!G) return; TUBE = TUBE.filter(q => !G.b[q.id].on); for (let i = 1; i < 16; i++) if (!G.b[i].on) tubeAdd(i, true); TUBE.forEach((q, i) => { if (q.still && q.y !== i) q.still = false }) }
function tubeTick(dt) {
  if (dt > 0.05) dt = 0.05; const t = performance.now(), top = V.tb ? V.tb.top + 0.4 : 16;
  for (let i = 0; i < TUBE.length; i++) { const q = TUBE[i]; if (q.still || t < q.at) { if (!q.still) need = true; continue } if (q.y > top) q.y = top; need = true; q.v -= 46 * dt; q.y += q.v * dt; const fl = i ? Math.max(i, Math.min(TUBE[i - 1].y, top) + 1) : 0; if (q.y <= fl) { const v = -q.v; q.y = fl; if (v > 2.4) { q.v = v * 0.32; snd("tub", v / 34, null, 0, i ? 1 : 0.8) } else { q.v = 0; if (fl === i) q.still = true } } }
}
const tubeRot = (q, i) => { const a = 2 * (q.y - i) + q.tl, c = Math.cos(a), n = Math.sin(a), z = q.tl * 2, d = Math.cos(z), e = Math.sin(z); return [d, -e, 0, c * e, c * d, -n, n * e, n * d, c] };
function rollBall(i, x, y) {
  const lp = LP[i]; LP[i] = [x, y]; if (!lp) return;
  const dx = x - lp[0], dy = y - lp[1], dl = Math.sqrt(dx * dx + dy * dy); if (dl < 0.02) return;
  if (dl > 3 * R) return;                                                       // انتقال (وضع باليد/إعادة) بلا لف
  spinBall(i, dy / dl, -dx / dl, 0, dl / R)
}
// لفّ الكرة زاوية th حول محور (يمين، أسفل، إلى الداخل)
function spinBall(i, ax, ay, az, th) {
  const cs = Math.cos(th), sn = Math.sin(th), t = 1 - cs, M = ROT[i];
  const Q = [t * ax * ax + cs, t * ax * ay - sn * az, t * ax * az + sn * ay, t * ax * ay + sn * az, t * ay * ay + cs, t * ay * az - sn * ax, t * ax * az - sn * ay, t * ay * az + sn * ax, t * az * az + cs], N = new Array(9);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) N[r * 3 + k] = Q[r * 3] * M[k] + Q[r * 3 + 1] * M[3 + k] + Q[r * 3 + 2] * M[6 + k];
  // إعادة تعامد خفيفة حتى لا تتراكم أخطاء التقريب
  for (let k = 0; k < 3; k++) { const l = Math.sqrt(N[k] * N[k] + N[3 + k] * N[3 + k] + N[6 + k] * N[6 + k]) || 1; N[k] /= l; N[3 + k] /= l; N[6 + k] /= l }
  ROT[i] = N; DIRTY[i] = true;
}
// (v555) الافتتاحية: الصالة مظلمة ← المصباح يضيء فوق الطاولة ← اللوجو ← القائمة. ضغطة تتخطّاها
function intro() {
  let red = false; try { red = matchMedia("(prefers-reduced-motion: reduce)").matches } catch (e) { }
  if (red) return; const b = $("bl"), T = []; INTRO = true; b.classList.add("bl-intro");
  const end = () => { T.forEach(clearTimeout); INTRO = false; b.classList.remove("bl-intro", "bl-in1", "bl-in3"); need = true };
  T.push(setTimeout(() => b.classList.add("bl-in1"), 250), setTimeout(() => b.classList.add("bl-in3"), 1300), setTimeout(end, 3200));
  $("bl-intro").addEventListener("click", end);
  window.addEventListener("keydown", function k() { window.removeEventListener("keydown", k); if (INTRO) end() });
}
// (v549) تنعيم: نرسم الكرة بين موضعها في الخطوة السابقة والحالية (بلا تجاوز للحافة أو للكرة الأخرى)
function keep(B) { for (let i = 0; i < 16; i++) { const o = B[i], q = PRV[i] || (PRV[i] = [0, 0]); q[0] = o.x; q[1] = o.y } }
function ballsDraw(B, k) {
  const now = performance.now(), d = V.dpr, r = R * V.s, X = []; if (DROP.length) dropTick(now);
  for (let i = 0; i < 16; i++) { const o = B[i]; if (!o.on) { LP[i] = null; X.push(null); continue } let x = o.x, y = o.y; const p = PRV[i]; if (k >= 0 && p) { const dx = x - p[0], dy = y - p[1]; if (dx * dx + dy * dy < 900) { x = p[0] + dx * k; y = p[1] + dy * k } } rollBall(i, x, y); X.push(toScr(x, y)) }
  const F = DROP.map(dropView);
  const T = V.tb, U = phase === "menu" && !G ? [] : TUBE.map((q, i) => ({ q, i, y: T.base - T.d * (q.y + 0.5) })).filter(u => now >= u.q.at && u.y > T.y0 - T.d * 0.4);
  if (GLB) {
    if (GLB.dead) return; GLB.begin();
    for (let i = 0; i < 16; i++) if (X[i]) GLB.shadow(X[i][0] * d, X[i][1] * d, r * d, 1);
    F.forEach(q => { if (q.sh > 0) GLB.shadow(q.x * d, q.y * d, r * d, q.sh) });
    F.forEach(q => GLB.ball({ x: q.x * d, y: q.y * d, r: r * q.sc * d, id: q.id, m: ROT[q.id], port: V.port, dim: q.dim, hx: q.h[0] * d, hy: q.h[1] * d, hr: q.hr * d }));
    for (let i = 0; i < 16; i++) if (X[i]) GLB.ball({ x: X[i][0] * d, y: X[i][1] * d, r: r * d, id: i, m: ROT[i], port: V.port });
    U.forEach(u => GLB.ball({ x: T.x * d, y: u.y * d, r: T.d * 0.495 * d, id: u.q.id, m: tubeRot(u.q, u.i), port: false, dim: 0.94 })); return;
  }
  const c = GCV.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, GCV.width, GCV.height); c.setTransform(d, 0, 0, d, 0, 0);
  if (!SHD || SHD.r !== r) SHD = ballShadow(r); // (3D)
  for (let i = 0; i < 16; i++) if (X[i]) c.drawImage(SHD.c, X[i][0] - SHD.n / 2, X[i][1] - SHD.n / 2, SHD.n, SHD.n);
  F.forEach(q => { const z = spr[q.id]; if (!z || !z.width) return; const n = z.width / d * q.sc; c.save(); if (q.hr) { c.beginPath(); c.arc(q.h[0], q.h[1], q.hr, 0, 7); c.clip() } c.globalAlpha = q.dim; c.drawImage(z, q.x - n / 2, q.y - n / 2, n, n); c.restore() });
  for (let i = 0; i < 16; i++) if (X[i]) { if (DIRTY[i]) paintBall(i); const n = spr[i].width / d; c.drawImage(spr[i], X[i][0] - n / 2, X[i][1] - n / 2, n, n) }
  U.forEach(u => { if (!u.q.sp) { const id = u.q.id, m = ROT[id]; ROT[id] = [1, 0, 0, 0, 1, 0, 0, 0, 1]; const pt = V.port; V.port = false; paintBall(id); V.port = pt; const z = D.createElement("canvas"); z.width = z.height = spr[id].width; z.getContext("2d").drawImage(spr[id], 0, 0); u.q.sp = z; ROT[id] = m; DIRTY[id] = true } c.drawImage(u.q.sp, T.x - T.d / 2, u.y - T.d / 2, T.d, T.d) });
}
let CPK = "", CPV = [];                          // (v549) مسار البيضاء المحسوب يُعاد فقط عندما يتغيّر التصويب
function draw() {
  const cv = $("bl-cv"), c = cv.getContext("2d"), d = V.dpr;
  if (!G) { if (!OVC) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); OVC = true } return }
  if (TBD) tabDraw();
  const B = S ? S.b : G.b, r = R * V.s, aiming = phase === "aim" || phase === "wait" || phase === "send"; ballsDraw(B, phase === "sim" && S ? acc / C.DT : -1);
  warnSet(); if (!aiming && OVC) return; // أثناء الحركة لا شيء يُرسم في طبقة التصويب
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); OVC = !aiming; if (!aiming) return;
  c.setTransform(d, 0, 0, d, 0, 0);
  // منطقة الوضع باليد
  if (act() && G.hand && G.kit) { const a = toScr(0, 0), b = toScr(C.HEAD, H); c.fillStyle = "rgba(255,250,243,.09)"; c.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) }
  if (act() && G.hand) { const a = toScr(B[0].x, B[0].y); c.strokeStyle = "rgba(246,199,112,.9)"; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.arc(a[0], a[1], r * 1.75, 0, 7); c.stroke(); c.setLineDash([]) }
  // خط التصويب (الطبقة فوق الكرات، فالخطوط تبدأ من حافة الكرة). في التدريب أطول، وفي المباريات المحسوبة أقصر
  if (B[0].on && !G.over && (act() || phase === "wait" || NT())) {
    const dx = Math.cos(ang), dy = Math.sin(ang), p = C.predict(G, dx, dy), gl = Math.sqrt((p.x - B[0].x) * (p.x - B[0].x) + (p.y - B[0].y) * (p.y - B[0].y)), g = toScr(p.x, p.y), bad = p.ball > 0 && C.legal(G).indexOf(p.ball) < 0, aid = mode === "local" || (mode === "ai" && !level) ? 1 : 0.6;
    if (gl > R * 2.05) { const a = toScr(B[0].x + dx * R * 1.1, B[0].y + dy * R * 1.1), e = toScr(p.x - dx * R, p.y - dy * R); c.lineCap = "round"; c.strokeStyle = "rgba(255,250,243,.85)"; c.lineWidth = 1.6; c.setLineDash([2, 7]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.stroke(); c.setLineDash([]) }
    const red = bad || p.pk >= 0; c.fillStyle = red ? "rgba(236,128,112,.18)" : "rgba(255,250,243,.14)"; c.beginPath(); c.arc(g[0], g[1], r - 0.8, 0, 7); c.fill(); // (v461) كرة شبح خفيفة مكان اللمس
    c.strokeStyle = red ? "#ec8070" : "rgba(255,250,243,.95)"; c.lineWidth = 1.6; c.beginPath(); c.arc(g[0], g[1], r - 0.8, 0, 7); c.stroke();
    if (bad) { const z = r * 0.42; c.lineWidth = 2; c.beginPath(); c.moveTo(g[0] - z, g[1] - z); c.lineTo(g[0] + z, g[1] + z); c.moveTo(g[0] + z, g[1] - z); c.lineTo(g[0] - z, g[1] + z); c.stroke() }
    if (p.ball > 0 && !bad && !G.brk) { const o = G.b[p.ball], k = R + 120 * aid * Math.max(0.25, p.cut || 0), t0 = toScr(o.x + p.tx * R, o.y + p.ty * R), t1 = toScr(o.x + p.tx * k, o.y + p.ty * k);
      c.strokeStyle = "rgba(255,250,243,.95)"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(t0[0], t0[1]); c.lineTo(t1[0], t1[1]); c.stroke() }
    // (v461) مسار البيضاء بعد اللمس بنفس الفيزياء (بالقوة الحالية أو المتوسطة، وبالدوران المختار): ذهبي لو فيه دوران
    if (!red) { const my = act(), sp = my ? spn[1] : 0, sd = my ? spn[0] : 0, spun = Math.abs(sp) > 0.05 || Math.abs(sd) > 0.05, pp = pw > 0.04 ? pw : 0.5, key = [G.n, ang, pp, sp, sd, B[0].x, B[0].y].join(); if (key !== CPK) { CPK = key; CPV = C.cuePath(G, dx, dy, pp, sp, sd, (p.ball > 0 ? 150 : 200) * aid) }
      const P = CPV; if (P.length > 1) { c.strokeStyle = spun ? "#f6c770" : "rgba(255,250,243,.6)"; c.lineWidth = spun ? 2 : 1.6; c.setLineDash([4, 6]); c.beginPath(); let q = toScr(P[0][0], P[0][1]); c.moveTo(q[0], q[1]); for (let i = 1; i < P.length; i++) { q = toScr(P[i][0], P[i][1]); c.lineTo(q[0], q[1]) } c.stroke(); c.setLineDash([]) } }
  }
  // العصا
  if (B[0].on && !G.over && cueShow > 0 && (act() || phase === "wait" || phase === "send" || (NT() && G.turn !== seat))) {
    const q0 = toScr(B[0].x, B[0].y), dx = Math.cos(ang), dy = Math.sin(ang), sx = V.port ? -dy : dx, sy = V.port ? dx : dy, a0 = r + (7 + pw * 95) * V.s;
    const mine = mode === "local" || G.turn === seat, q = SK.CUES[mine ? cueId : mode === "ai" ? AICUE[level] || 0 : oppCue] || SK.CUES[0];
    SK.drawCue(c, q0[0] - sx * a0, q0[1] - sy * a0, -sx, -sy, 380 * V.s, V.s, q, cueShow);
  }
}

// ===== 🔊 الصوت: تسجيلات حقيقية =====
// الملف يُنزَّل ويُفك والقائمة مفتوحة، والتشغيل يبدأ مع أول لمسة (شرط الجوالات)، فلا تنتظر أول ضربة شيئاً
let MIX = null, LIVE = 0, SB = null, SO = 0, SBT = 0, SBK = 0; const LASTV = {};
function sndWarm() {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!O || SB) return;
  fetch(AU.FILE).then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(a => new Promise((ok, no) => { const p = new O(1, 1, 44100).decodeAudioData(a, ok, no); if (p && p.catch) p.catch(no) })).then(b => { SO = AU.mark(b.getChannelData(0), b.sampleRate); SB = b }).catch(() => { });
}
function sndOpen() {
  if (!sndOn) return; try {
    if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { AC = new A({ latencyHint: "interactive" }) } catch (e) { AC = new A() }
      const c = AC.createWaveShaper(), u = new Float32Array(2049); for (let i = 0; i < 2049; i++) u[i] = AU.soft((i / 1024 - 1) * 5); c.curve = u; c.oversample = "4x"; // حدّ ناعم نظيف: الخبطة الواحدة تمر كما هي
      MIX = AC.createGain(); MIX.gain.value = 0.2; MIX.connect(c); c.connect(AC.destination);
      const z = AC.createBufferSource(); z.buffer = AC.createBuffer(1, 1, 22050); z.connect(AC.destination); z.start(0) }
    if (AC.state !== "running") { const p = AC.resume(); if (p && p.catch) p.catch(() => { }) } } catch (e) { }
}
// n الاسم، v الشدة (سرعة الخبطة أو 0–1)، x المكان على الطاولة، at التأخير بالثواني، m تخفيض
function snd(n, v, x, at, m) {
  if (!sndOn || !AC || !MIX || !SB || AC.state !== "running" || LIVE > 36 || D.hidden) return;
  try { const q = AU.level(n, v), T = AU.TAB[n][q.k], N = T.length; let k = Math.floor(Math.random() * N); if (N > 1 && k === LASTV[n]) k = (k + 1) % N; LASTV[n] = k;
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = SB; s.playbackRate.value = n === "up" ? 1 : 0.97 + Math.random() * 0.06; g.gain.value = q.g * (m || 1); s.connect(g);
    if (x != null && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = Math.max(-0.6, Math.min(0.6, (toScr(x[0], x[1])[0] / (V.cw || 1) * 2 - 1) * 0.6)); g.connect(p); p.connect(MIX) } else g.connect(MIX);
    LIVE++; s.onended = () => { LIVE-- }; s.start(AC.currentTime + (at || 0), SO + T[k][0], T[k][1]) } catch (e) { }
}
// أحداث الخطوات الأخيرة: كل خبطة في لحظتها بالضبط (تتابع الكسر يُسمع كما هو)، وأقوى 10 في الإطار تكفي
function sounds(n) {
  const L = [], t0 = S.t - (n || 0) + 1;
  for (; evI < S.ev.length; evI++) { const e = S.ev[evI]; if (e.k === "pot") { const o = S.b[e.id]; if (e.id && !(G.brk && e.id === 8)) tubeAdd(e.id, false, e.p); if (o) dropAdd(e, o) } else if (e.s > 22) { const o = S.b[e.k === "hit" ? e.b : e.id]; L.push([e.k, e.s, [o.x, o.y], Math.max(0, (e.t - t0) * C.DT)]) } }
  if (!n || n > 120) return; const now = S.t * C.DT;
  // الكسر: تسجيل كسر حقيقي كامل مع أول خبطة قوية، وبعده بربع ثانية تُسمع الخبطات واحدة واحدة
  if (G.brk) { if (S.t < SBT) SBT = 0; const f = L.filter(q => q[0] === "hit").sort((a, b) => a[3] - b[3])[0]; if (!SBT && f) { SBT = S.t; if (f[1] > 700) { snd("brk", f[1], f[2], f[3]); SBK = now + 0.25 } } if (now < SBK) for (let i = L.length; i--;) { if (L[i][0] === "hit") L.splice(i, 1); else L[i][1] *= 0.5 } }
  if (L.length > 6) { L.sort((a, b) => b[1] - a[1]); L.length = 6 } const m = L.length > 2 ? Math.sqrt(2 / L.length) : 1; L.forEach(q => snd(q[0], q[1], q[2], q[3], m));
}

// ===== سير اللعب =====
function start(m, o) {
  o = o || {}; mode = m; seat = o.seat || 0; level = o.level == null ? level : o.level;
  G = C.newGame(o.seed || (1 + Math.floor(Math.random() * 2147483000))); if (o.first === 1) G.turn = 1;
  names = m === "ai" ? [P && P.nm ? clean(P.nm) : "you", "ai"] : m === "local" ? ["p1", "p2"] : o.names;
  LP = []; $("bl").classList.remove("bl-tilt"); // (صالة)
  S = null; phase = "aim"; ang = 0; pw = 0; note = ""; Q = []; stash = {}; AIJ = null; TUBE = []; DROP = []; PRV = []; lock = false; drag = ""; REC = null; clkSet(); hist(); spSet(0, 0); spOpen(false); clearTimeout(aiT); aiA = null; cueShow = 1; fl = [0, 0];
  lvs = m === "ai" ? [myLv(), 0] : m === "net" ? [o.lvs ? o.lvs[0] : 0, o.lvs ? o.lvs[1] : 0] : [0, 0]; if (m === "net" && o.cue != null) oppCue = o.cue;
  $("bl-hud").hidden = false; $("bl-ctl").hidden = false; $("bl-menu").hidden = false; ov(""); hud(); need = true;
  resize(); // (v589) المقاس النهائي قبل أول رسمة: كانت الطاولة تُرسم مرتين
  chN = 0; chT = 0; chOpen(false); pcClose(); $("bl-chb").hidden = mode === "local" || !!(K && K.see); bubOff(); // (v465)
  if (K && K.see) { $("bl-ctl").hidden = true; $("bl-menu").hidden = true; oppCue = 0 } // (v552)
  if (mode === "ai") setTimeout(() => { if (G && mode === "ai" && !G.over) bub(1, SK.aiSay("hi", Math.random)) }, 900);
  if (mode === "ai" && G.turn === 1) aiTurn();
}
function begin(dx, dy, p, sp, sd) { lock = false; spOpen(false); S = C.startShot(G, dx, dy, p, sp || 0, sd || 0); evI = 0; SBT = 0; SBK = 0; phase = "sim"; acc = 0; lastT = 0; keep(S.b); fN = 0; fS = 0; recShot(dx, dy, p, sp || 0, sd || 0); clkSet(); pw = 0; setPw(0); note = ""; snd("cue", 0.12 + p * 0.88, [G.b[0].x, G.b[0].y]); say(); need = true }
function shoot() {
  if (!act() || pw < MINP) { pw = 0; setPw(0); need = true; return }
  const dx = Math.cos(ang), dy = Math.sin(ang), p = pw, sd = spn[0], sp = spn[1];
  if (mode === "cup") { cupShoot(dx, dy, p, sp, sd); return }
  if (mode === "net") tx({ k: "shot", n: G.n, dx, dy, p, sp, sd, x: G.b[0].x, y: G.b[0].y });
  spSet(0, 0); spOpen(false); begin(dx, dy, p, sp, sd);
}
// (v589) أقل سحب يُحسب ضربة. أقل منه = إلغاء (كانت اللمسة الخفيفة بالخطأ تضرب الكرة وتُحسب فاولاً)
const MINP = 0.08;
const FOUL = { scratch: "سقطت الكرة البيضاء في الجيب.", nohit: "لم تلمس البيضاء أي كرة.", norail: "بعد اللمس لم تدخل كرة ولم تصل أي كرة إلى الحافة.", weak: "الكسر ضعيف: لم تدخل كرة ولم تصل أربع كرات إلى الحواف." };
// من عليه الخطأ ولماذا، برقم الكرة نفسها
function foulTxt(res, mover) {
  const w = mode === "local" ? (mover ? "خطأ على اللاعب الثاني:" : "خطأ على اللاعب الأول:") : K && K.see ? "خطأ في هذه الضربة:" : mover === seat ? "خطأ عليك:" : mode === "ai" ? "خطأ على الكمبيوتر:" : "خطأ على المنافس:", f = res.first, own = G.grp[mover];
  const why = res.foul !== "wrong" ? `<span>${FOUL[res.foul]}</span>` : f === 8 ? "<span>لمست البيضاء السوداء أولاً قبل وقتها.</span>" : own && C.grpOf(f) === own ? "<span>لم يبقَ إلا السوداء، ويجب لمسها أولاً.</span>" : `<span>أول كرة لمستها البيضاء ليست من المجموعة، ورقمها</span> <bdi dir="ltr" data-notr>${f}</bdi>`;
  return `<b>${w}</b> ${why}`;
}
// تنبيه أثناء السحب: هذه الضربة خطأ مؤكد (نحسبها بنفس المحرك في القوة القليلة فقط)
let WK = "", WT = "";
function warnOf() {
  if (!act() || pw < MINP) return ""; const dx = Math.cos(ang), dy = Math.sin(ang), k = [G.n, ang, pw, spn[0], spn[1], G.b[0].x, G.b[0].y].join(); if (k === WK) return WT; WK = k; WT = "";
  if (G.brk) return WT = pw < 0.5 ? "اضرب الكسر بأكثر من نصف القوة." : "";
  const p = C.predict(G, dx, dy); if (p.ball > 0 && C.legal(G).indexOf(p.ball) < 0) return WT = p.ball === 8 ? "السوداء لا تُلمس أولاً الآن." : "هذه الكرة ليست من مجموعتك."; if (p.pk >= 0) return WT = "البيضاء متجهة إلى الجيب.";
  if (pw <= 0.5) { const T = C.clone(G), Q = C.startShot(T, dx, dy, pw, spn[1], spn[0]); let n = 0; while (n++ < 4800 && !(Q.aft || Q.pots.length) && C.tick(Q)) { } if (!Q.pots.length) WT = Q.first < 0 ? "القوة قليلة: لن تصل البيضاء إلى كرة." : !Q.aft ? "القوة قليلة: لن تصل أي كرة إلى الحافة." : "" }
  return WT;
}
let WS = ""; function warnSet() { const t = warnOf(); if (t === WS) return; WS = t; const e = $("bl-wrn"); e.textContent = t; e.classList.toggle("on", !!t); if (t) $("bl-tip").classList.remove("on") }
function finish() {
  const mover = G.turn, n0 = G.n, res = C.endShot(G, S); S = null; phase = "aim"; cueShow = 0;
  note = res.foul ? foulTxt(res, mover) : ""; noteW = !!res.foul; if (res.foul) fl[mover]++;
  if (mode === "ai") { const ev = SK.aiEvent(res, mover === 1); if (ev && (res.over || Math.random() < 0.35)) setTimeout(() => { if (G && mode === "ai") bub(1, SK.aiSay(ev, Math.random)) }, res.over ? 300 : 450) } // (v465)
  if (mode === "net") {
    if (mover === seat) tx({ k: "st", n: n0, s: C.snap(G) });
    else if (stash[n0]) { if (!C.same(G, stash[n0])) C.load(G, stash[n0]); delete stash[n0] }
  }
  if (mode === "cup" && K && K.d && K.d.fr === K.fr && K.d.g.n === G.n) C.load(G, K.d.g); // السيرفر هو المرجع
  tubeSync(); aimDefault(); hud(); need = true; clkSet(); recState();
  if (mode === "cup") { seeShot(res, mover, n0); cupStep(); return }
  if (G.over) { over(); return }
  if (mode === "ai" && G.turn === 1) aiTurn(); else if (mode === "net") pump();
}
// اتجاه مبدئي معقول: نحو أقرب كرة مسموحة
function aimDefault() { const c = G.b[0], L = C.legal(G); let bd = 1e18; for (let i = 0; i < L.length; i++) { const o = G.b[L[i]], d = (o.x - c.x) * (o.x - c.x) + (o.y - c.y) * (o.y - c.y); if (d < bd) { bd = d; ang = Math.atan2(o.y - c.y, o.x - c.x) } } }
function aiTurn() {
  phase = "wait"; say(); need = true; clearTimeout(aiT);
  // (v549) التفكير على دفعات داخل الحلقة (بلا تجميد)، والأخطاء بأرقام ثابتة لكل ضربة (إعادة فتح الصفحة لا تغيّر ضربته)
  aiT = setTimeout(() => { if (!G || G.over || mode !== "ai" || phase !== "wait") return; AIJ = C.aiPlan(G, level, C.rng(G.seed * 31 + G.n * 7919 + 17)); need = true }, 450);
}
function aiThink() {
  const e = performance.now() + 7; let r; do { r = AIJ.next() } while (!r.done && performance.now() < e); if (!r.done) return; AIJ = null; if (!G || G.over || mode !== "ai" || phase !== "wait") return;
  const s = r.value; if (s.place) C.place(G, s.place[0], s.place[1]); ang = Math.atan2(s.dy, s.dx); aiA = { t0: performance.now(), s }; cueShow = 1; need = true;
}
const PART = { win: "فوز", clean: "مباراة نظيفة", table: "رهان الطاولة" };
// شريط المستوى: الشارة واللقب والنقاط والتقدّم للمستوى التالي
function xpBox() {
  const k = SK.rankOf(me.p);
  return `<div class="bl-xpw"><div class="bl-xpl"><em class="bl-lvb" data-notr>${k.lv}</em><span>${k.name}</span><i></i><bdi dir="ltr" data-notr>${k.p}</bdi><span>نقطة</span></div><div class="bl-xp"><i style="width:${k.pct}%"></i></div>${k.next ? `<small><span>ينقصك</span> <bdi dir="ltr" data-notr>${k.left}</bdi> <span>نقطة للمستوى التالي</span></small>` : `<small>وصلت إلى أعلى مستوى.</small>`}</div>`;
}
// شريط المستوى + رسالة الترقية (بعد أي تسجيل)
function showXp(lv0) {
  const b = $("bl-xpb"); if (!b) return; const k = SK.rankOf(me.p); let h = "";
  if (k.lv > lv0) { const u = SK.unlocksAt(k.lv), nn = u.cues.map(n => `<span>عصا</span> «<span>${n}</span>»`).concat(u.tables.map(n => `<span>طاولة</span> «<span>${n}</span>»`)); h = `<div class="bl-up"><b><span>ترقيت إلى المستوى</span> <bdi dir="ltr" data-notr>${k.lv}</bdi></b>${nn.length ? `<small><span>فُتح لك:</span> ${nn.join("<i> · </i>")}</small>` : ""}</div>`; snd("up", 1) }
  b.innerHTML = h + xpBox() + cnBox();
}
function over() {
  phase = "over"; const meWin = G.win === seat, t = mode === "local" ? (G.win ? "فاز اللاعب الثاني" : "فاز اللاعب الأول") : meWin ? "فزت بالمباراة" : "خسرت هذه المرة";
  const why = { eight: "دخلت السوداء بعد إنهاء المجموعة.", early: "دخلت السوداء قبل وقتها.", eightfoul: "دخلت السوداء مع خطأ." }[G.why] || "";
  const st = mode === "net" && mid ? stake : 0, cln = fl[seat] === 0, pp = SK.ptsFor({ mode, level, st, win: meWin, clean: cln }), gift = SK.giftFor({ mode, level, win: meWin, cn: me.cn });
  const gain = pp.t > 0 ? `<div class="bl-gain"><b dir="ltr" data-notr>+${pp.t}</b><span>نقطة</span></div><div class="bl-parts">${pp.parts.map(x => `<span><span>${PART[x[0]]}</span> <bdi dir="ltr" data-notr>+${x[1]}</bdi></span>`).join("")}</div>` : "";
  const again = `<button type="button" class="bl-btn" data-a="again" id="bl-ag"${st ? " disabled" : ""}>العب مرة أخرى</button><button type="button" class="bl-btn s" data-a="menu">القائمة</button>`;
  // 🪙 الرهان: العملات تتحرك في القاعدة بعد اتفاق الجهازين
  if (st) {
    const pot = meWin ? `<div class="bl-pot" id="bl-pot">${COIN}<b dir="ltr" data-notr>+${st * 2}</b><span>عملة</span></div>` : `<div class="bl-pot lo" id="bl-pot">${COIN}<span>ذهب رهانك إلى منافسك</span> <bdi dir="ltr" data-notr>${st}</bdi></div>`;
    ov(card(`<h1 class="bl-win">${t}</h1><p>${why}</p>${pot}${gain}<div id="bl-xpb"></div><small id="bl-sv">بانتظار تأكيد النتيجة من جهاز منافسك…</small>${again}`));
    settle(meWin ? "me" : "opp", cln); return;
  }
  const train = mode === "local" ? "هذه المباراة للتدريب ولا تمنح نقاطاً." : mode === "net" ? "مباراة ودية: بلا نقاط ولا عملات." : level === 0 ? "مستوى المبتدئ للتدريب ولا يمنح نقاطاً." : meWin ? "جاري تسجيل النتيجة…" : "الخسارة لا تمنح نقاطاً، وتُسجَّل في لوحة الأبطال.";
  const gf = gift ? `<div class="bl-pot" id="bl-pot">${COIN}<b dir="ltr" data-notr>+${gift}</b><span>عملة هدية لأن عملاتك نفدت</span></div>` : "";
  ov(card(`<h1 class="bl-win">${t}</h1><p>${why}</p>${gain}${gf}<div id="bl-xpb"></div><small id="bl-sv">${train}</small>${again}`));
  if (mode !== "ai" || level === 0) return; recEnd(meWin, cln, pp.t, gift); return;
}
// (v549) تسجيل نتيجة مباراة الكمبيوتر
function recEnd(meWin, cln, pts, gift) {
  const rc = REC, el = () => $("bl-sv");
  const bad = () => { const e = el(); if (!e) return; e.innerHTML = '<span>تعذّر تسجيل النتيجة الآن. ستُسجَّل عندما يعود الاتصال.</span>'; const b = D.createElement("button"); b.type = "button"; b.className = "bl-btn s"; b.textContent = "أعد التسجيل الآن"; b.addEventListener("click", () => { b.disabled = true; recEnd(meWin, cln, pts, gift) }); e.appendChild(b) };
  if (!rc || !P || !P.ai) { const e = el(); if (e) e.textContent = "تعذّر تسجيل النتيجة."; return }
  svSet({ k: rc.k, lv: level, done: { win: meWin, clean: cln, pts, gift } });
  const lv0 = myLv(), c0 = me.cn;
  rc.p.then(ok => ok ? P.ai("end", { k: rc.k, win: meWin, clean: cln, pts, gift }) : { none: 1 }).then(r => {
    if (!r) { bad(); return } svSet(null); if (r.none || r.ok === false) { const e = el(); if (e) e.textContent = r.none ? "بدأت هذه المباراة بلا اتصال، فلم تُحسب." : "تعذّر تسجيل النتيجة."; return } me = { w: +r.w || 0, l: +r.l || 0, p: +r.p || 0, cn: SK.cnOf(r.cn) };
    const e = $("bl-sv"); if (e) e.textContent = "سُجّلت النتيجة في لوحة الأبطال."; showXp(lv0);
    if (me.cn > c0) coinFly(c0, me.cn);
  }, bad);
}
// ===== (v549) الخروج من مباراة الكمبيوتر = خسارة =====
// أول ضربة تفتح المباراة في القاعدة (P.ai start). بعدها إما نتيجة، أو انسحاب (خسارة)، أو متابعة من نفس الضربة لو أُغلقت الصفحة.
// الحالة تُحفظ على الجهاز قبل كل ضربة ومعها الضربة نفسها، فتحديث الصفحة لا يمحو ضربة سيئة. المباراة المتروكة تحسبها القاعدة خسارة بعد ساعتين.
let REC = null;
const svGet = () => { try { const v = JSON.parse(localStorage.getItem("bl_sv") || "null"); return v && typeof v.k === "string" ? v : null } catch (e) { return null } };
const svSet = v => { try { if (v) localStorage.setItem("bl_sv", JSON.stringify(v)); else localStorage.removeItem("bl_sv") } catch (e) { } };
const counted = () => !!(G && !G.over && mode === "ai" && level > 0 && REC);
const recData = sh => ({ k: REC.k, lv: level, seed: G.seed, s: C.snap(G), fl: fl.slice(), sh, v: C.VER });
function recShot(dx, dy, p, sp, sd) {
  if (mode !== "ai" || !level) return;
  if (!REC) { const a = "abcdefghijkmnpqrstuvwxyz23456789"; let k = ""; for (let i = 0; i < 14; i++) k += a[Math.floor(Math.random() * a.length)];
    const rc = REC = { k, p: null }, go = n => P && P.ai ? P.ai("start", { k, lv: level }).then(r => r && r.ok ? true : n > 0 ? later(1500).then(() => go(n - 1)) : false) : Promise.resolve(false);
    rc.p = go(2); rc.p.then(ok => { if (!ok && REC === rc) { svSet(null); toast("لا يوجد اتصال: هذه المباراة للتدريب ولن تُحسب.") } }) }
  svSet(recData({ dx, dy, p, sp, sd }));
}
function recState() { if (counted()) svSet(recData(null)) }
function toast(t) { const e = $("bl-tst"); if (!e) return; e.textContent = t; e.hidden = false; clearTimeout(e.__t); e.__t = setTimeout(() => { e.hidden = true }, 4500) }
const takeMe = r => { if (r && r.cn != null) me = { w: +r.w || 0, l: +r.l || 0, p: +r.p || 0, cn: SK.cnOf(r.cn) } };
function leaveAsk(back) { ov(card(`<h1>الانسحاب من المباراة؟</h1><p>الخروج الآن يُحسب خسارة في لوحة الأبطال.</p><button type="button" class="bl-btn" data-a="close">متابعة اللعب</button><button type="button" class="bl-btn s" data-a="leave"${back ? ' data-b="1"' : ""}>انسحب وتُحسب خسارة</button>`)) }
function leave(back) {
  const rc = REC, lv = level; REC = null; svSet({ k: rc.k, lv, done: { win: false, clean: false, pts: 0, gift: 0 } }); clearTimeout(aiT); AIJ = null; aiA = null; phase = "over"; ov(card("<h1>جاري تسجيل الانسحاب…</h1>"));
  const go = () => { if (back) location.href = $("bl-bk").getAttribute("href"); else menu() };
  rc.p.then(ok => ok ? P.ai("end", { k: rc.k, win: false, clean: false, pts: 0, gift: 0 }) : { none: 1 }).then(r => { if (r) svSet(null); takeMe(r); go() }, go);
}
// مباراة مفتوحة من قبل؟ نتيجة لم تُسجَّل تُسجَّل، وما له حالة محفوظة هنا يُعرض للمتابعة. وما ليس له حالة قد يكون جارياً على جهاز آخر: لا يُحسب خسارة إلا إذا بدأ هنا مباراة جديدة (أو بعد ساعتين)
async function recCheck() {
  if (!P || !P.ai) return null; const sv = svGet(), r = await P.ai("check"); if (!r) return null; takeMe(r); if (r.lost > 0) LOSTM = true; const o = r.open;
  if (!o) { svSet(null); return { go: true } }
  if (sv && sv.k === o.k && sv.done) { const x = await P.ai("end", Object.assign({ k: o.k }, sv.done)); if (!x) return null; takeMe(x); svSet(null); return { go: true } }
  if (sv && sv.k === o.k && sv.s) return { go: false, sv };
  if (sv && sv.k !== o.k) svSet(null); return { go: false, sv: { k: o.k, lv: o.lv } };
}
let LOSTM = false, BUSYL = false;
function resumeAsk(sv) { netClose(); phase = "menu"; G = null; if (!sv.s) { ov(card(`<h1>لديك مباراة مفتوحة</h1><p>بدأت مباراة ضد الكمبيوتر من جهاز أو متصفح آخر ولم تكتمل. أكملها هناك، أو ابدأ هنا وتُحسب تلك المباراة خسارة.</p><button type="button" class="bl-btn" data-a="menu">القائمة</button><button type="button" class="bl-btn s" data-a="drop">انسحب منها وتُحسب خسارة</button>`)); PSV = sv; return } ov(card(`<h1>لديك مباراة لم تكتمل</h1><p>خرجت من مباراة ضد الكمبيوتر قبل نهايتها. تابعها من نفس الضربة، أو انسحب وتُحسب خسارة. وإن تركتها ساعتين تُحسب خسارة تلقائياً.</p><button type="button" class="bl-btn" data-a="resume">تابع المباراة</button><button type="button" class="bl-btn s" data-a="drop">انسحب وتُحسب خسارة</button>`)); PSV = sv }
let PSV = null;
function resume() {
  const v = PSV; if (!v) { menu(); return } start("ai", { level: v.lv === 2 ? 2 : 1, seed: v.seed, res: 1 }); const rc = REC = { k: v.k, p: Promise.resolve(true) };
  if (!C.load(G, v.s)) { REC = rc; leave(false); return } if (Array.isArray(v.fl)) fl = [+v.fl[0] || 0, +v.fl[1] || 0]; tubeSync(); aimDefault(); hud(); need = true; const h = v.sh;
  if (h && fin(h.dx) && fin(h.dy) && fin(h.p)) { ang = Math.atan2(h.dy, h.dx); begin(h.dx, h.dy, h.p, +h.sp || 0, +h.sd || 0) } else if (G.over) { REC = rc; over() } else if (G.turn === 1) aiTurn();
}
async function pickLevel(lv) {
  if (!lv) { start("ai", { level: 0 }); return } if (BUSYL) return; BUSYL = true; ov(card("<h1>لحظة…</h1>")); const r = await recCheck(); BUSYL = false; if (phase !== "menu") return;
  if (!r) { ov(card(`<h1>لا يوجد اتصال</h1><p>المباراة المحسوبة تحتاج الإنترنت عند بدايتها. أعد المحاولة، أو العب مستوى المبتدئ للتدريب.</p><button type="button" class="bl-btn" data-a="lv" data-v="${lv}">أعد المحاولة</button><button type="button" class="bl-btn s" data-a="lv" data-v="0">مبتدئ</button><button type="button" class="bl-btn s" data-a="menu">القائمة</button>`)); return }
  if (!r.go) { resumeAsk(r.sv); return } start("ai", { level: lv });
}
// زر الرجوع في الجوال أثناء مباراة محسوبة أو رهان = سؤال الانسحاب بدل الخروج الصامت
let HST = false;
function hist() { if (HST) return; try { history.pushState({ bl: 1 }, ""); HST = true } catch (e) { } }
window.addEventListener("popstate", () => { HST = false; const live = G && !G.over && phase !== "menu"; if (!live) { if (phase !== "menu") menu(); return } hist(); exitAsk() });
// يسأل حسب نوع المباراة. back = الرجوع للوحة
function exitAsk(back) {
  if (mode === "cup") cupAsk(back); else if (mode === "net" && mid) quitAsk(back); else if (counted()) leaveAsk(back); else ov(card(`<h1>إنهاء المباراة؟</h1><p>هذه المباراة لا تُحسب في لوحة الأبطال.</p><button type="button" class="bl-btn" data-a="close">متابعة اللعب</button><button type="button" class="bl-btn s" data-a="menu">إنهاء والعودة للقائمة</button>`));
}
// ===== (v549) ساعة الضربة أونلاين: 60 ثانية، ثم تُضرب الكرة بالتصويب الحالي (حتى لا يعطّل أحد مباراة خاسرة) =====
const CLK = 60; let clkT = 0;
function clkSet() { clkT = mode === "net" && G && !G.over && phase !== "sim" ? Date.now() : 0; clkTick() }
function clkTick() {
  if (mode === "cup") { kClk(); return }
  for (let i = 0; i < 2; i++) { const e = $("bl-k" + i); if (!e) continue; const on = clkT && G && !G.over && G.turn === i && phase === "aim"; e.hidden = !on; if (on) { const l = Math.max(0, CLK - (Date.now() - clkT) / 1000); e.style.width = (l / CLK * 100).toFixed(1) + "%"; e.classList.toggle("w", l < 15) } }
  if (clkT && act() && Date.now() - clkT > CLK * 1000) { drag = ""; if (pw < MINP) pw = 0.35; toast("انتهى وقت الضربة."); shoot() }
}
setInterval(() => { if (clkT) clkTick() }, 500);
// 🪙 حسم مباراة الرهان: البلاغ ثم انتظار جهاز المنافس (الاستماع للمباراة + سؤال كل 20 ثانية لما ينتهي وقته في القاعدة)
function settle(win, cln) {
  const id = mid, lv0 = myLv(), c0 = me.cn; let end = false, off = null, iv = 0;
  const fin = r => {
    if (end || !r || !(r.s === "done" || r.s === "void")) return; end = true; clearInterval(iv); if (off) try { off() } catch (e) { }
    if (mid === id) mid = "";
    me = { w: +r.w || 0, l: +r.l || 0, p: +r.p || 0, cn: SK.cnOf(r.cn) };
    const e = $("bl-sv"), ag = $("bl-ag"), pot = $("bl-pot"); if (ag) ag.disabled = false;
    if (r.s === "void") { if (e) e.textContent = "اختلفت النتيجة بين الجهازين، فأُعيدت العملات إلى الاثنين ولم تُحسب المباراة."; if (pot) pot.hidden = true; const g = $("bl-ov").querySelector(".bl-gain,.bl-parts"); if (g) g.hidden = true }
    else if (r.wn === "me") { if (e) e.textContent = "سُجّل فوزك وأُضيفت العملات إلى رصيدك."; snd("up", 0.7) }
    else if (e) e.textContent = "سُجّلت النتيجة في لوحة الأبطال.";
    showXp(lv0); if (me.cn > c0) coinFly(c0, me.cn);
  };
  const ask = w => P && P.done ? P.done(id, w, cln).then(r => { if (r && r.ok === false && r.why === "gone") { end = true; clearInterval(iv); if (mid === id) mid = ""; const e = $("bl-sv"); if (e) e.textContent = "تعذّر العثور على المباراة." } else fin(r) }, () => { }) : Promise.resolve();
  ask(win); iv = setInterval(() => ask(null), 20000);
  if (P && P.watch) off = P.watch(id, d => { if (d && (d.s === "done" || d.s === "void")) ask(null) });
}
// 🪙 طيران العملات من الجائزة إلى الرصيد، والرصيد يعدّ حتى قيمته الجديدة
function coinFly(a, b) {
  const v = $("bl-ov").querySelector(".bl-cnv"), from = $("bl-pot") || $("bl-ov").querySelector(".bl-card"); if (!v) return;
  let rm = false; try { rm = matchMedia("(prefers-reduced-motion:reduce)").matches } catch (e) { }
  if (rm || !from) { v.textContent = String(b); return }
  v.textContent = String(a);
  const f = rct(from), to = rct(v), n = Math.min(14, 6 + Math.floor((b - a) / 60));
  for (let i = 0; i < n; i++) { const c = D.createElement("i"); c.className = "bl-fly"; c.innerHTML = COIN; c.style.left = (f.left + f.width / 2 - 13 + (Math.random() - 0.5) * 60) + "px"; c.style.top = (f.top + f.height / 2 - 13) + "px";
    c.style.setProperty("--x", (to.left + to.width / 2 - f.left - f.width / 2) + "px"); c.style.setProperty("--y", (to.top + to.height / 2 - f.top - f.height / 2) + "px"); c.style.animationDelay = (i * 55) + "ms";
    $("bl").appendChild(c); setTimeout(() => c.remove(), 1400 + i * 55) }
  const t0 = performance.now(), d = 700 + n * 55, step = t => { const k = Math.min(1, (t - t0 - 450) / d); v.textContent = String(Math.round(a + (b - a) * Math.max(0, k))); if (k < 1) requestAnimationFrame(step); else { const r = v.parentNode; if (r) { r.classList.remove("up"); void r.offsetWidth; r.classList.add("up") } } };
  requestAnimationFrame(step);
}

// ===== الحلقة =====
let lastF = 0;
function frame(t) {
  requestAnimationFrame(frame); const ft = lastF ? t - lastF : 16; lastF = t; if (TUBE.length) tubeTick(ft / 1000); if (AIJ) aiThink();
  if (phase === "sim" && S) {
    const dt = lastT ? (t - lastT) / 1000 : 0.016; lastT = t; let n, moving = true;
    if (dt > 0.5) n = 1e6; else { acc += dt; n = Math.floor(acc / C.DT); acc -= n * C.DT }
    for (let i = 0; i < n && moving; i++) { if (i === n - 1) keep(S.b); moving = C.tick(S) }
    // (v549) جهاز بطيء: نقلّل دقة الرسم درجة بدل التقطيع
    if (ft < 400 && ++fN > 12) { fS += ft; if (fN >= 60) { if (fS / 48 > 25 && QL > 0.55) { QL *= 0.78; try { sessionStorage.setItem("bl_ql", QL.toFixed(2)) } catch (e) { } resize() } fN = 0; fS = 0 } }
    sounds(n); if (!moving || S.t > 240 * 40) finish(); need = true;
  } else lastT = 0;
  if (aiA) { const k = (t - aiA.t0) / 750; pw = Math.min(1, Math.max(0, k)) * aiA.s.p; need = true; if (k >= 1.15) { const s = aiA.s; aiA = null; begin(s.dx, s.dy, s.p, s.sp || 0) } }
  if (cueShow < 1 && phase !== "sim") { cueShow = Math.min(1, cueShow + 0.08); need = true }
  if (need) { need = false; draw() }
}

// ===== (v461) الدوران =====
const SPT = { u: "دفع للأمام", d: "سحب للخلف", l: "يسار", r: "يمين", n: "بلا دوران" };
function spSet(x, y) {
  const d = Math.sqrt(x * x + y * y), m = 0.85; if (d > m) { x = x / d * m; y = y / d * m }
  spn = [Math.round(x * 100) / 100, Math.round(y * 100) / 100]; const px = 50 + spn[0] / m * 34, py = 50 - spn[1] / m * 34;
  const k = $("bl-spk"), t = $("bl-spd"); if (k) { k.style.left = px + "%"; k.style.top = py + "%" } if (t) { t.style.left = (50 + spn[0] / m * 30) + "%"; t.style.top = (50 - spn[1] / m * 30) + "%" }
  const a = []; if (spn[1] > 0.15) a.push(SPT.u); else if (spn[1] < -0.15) a.push(SPT.d); if (spn[0] > 0.15) a.push(SPT.r); else if (spn[0] < -0.15) a.push(SPT.l);
  const e = $("bl-spt"); if (e) e.innerHTML = (a.length ? a : [SPT.n]).map(x => `<span>${x}</span>`).join(" + "); const b = $("bl-sp"); if (b) b.classList.toggle("on", a.length > 0);
  need = true;
}
function spOpen(v) { const p = $("bl-spp"), b = $("bl-sp"); if (!p || !b) return; if (v && !act()) v = false; p.hidden = !v; b.setAttribute("aria-expanded", v ? "true" : "false"); if (v) try { $("bl-spg").focus({ preventScroll: true }) } catch (e) { } }

// ===== الإدخال =====
function setPw(v) { const b = $("bl-pw"), n = Math.round(v * 100); if (!b) return; b.style.setProperty("--p", v.toFixed(3)); b.setAttribute("aria-valuenow", String(n)); b.classList.toggle("go", n > 0); $("bl-pn").textContent = n > 0 ? n + "%" : "" }
function sendAim(force) { if (!NT() || !act()) return; const t = Date.now(); if (!force && t - aimAt < 110) return; aimAt = t; tx({ k: "aim", n: G.n, a: ang, p: pw, x: G.b[0].x, y: G.b[0].y }) }
function bind() {
  const cv = $("bl-cv");
  const pos = e => { const r = rct(cv), p = lxy(e); return toTab(p[0] - r.left, p[1] - r.top) };
  let p0 = [0, 0], moved = 0, pid = null;
  const aimTo = q => { const c = G.b[0], dx = q[0] - c.x, dy = q[1] - c.y; if (dx * dx + dy * dy > 16) { ang = Math.atan2(dy, dx); need = true; sendAim() } };
  // (v549) اللمس: ضغطة = صوّب إلى هذا المكان، والسحب يلفّ التصويب (البطيء أدق بكثير من السريع)
  let tq = null, tm = 0, ts = [0, 0]; const angOf = q => Math.atan2(q[1] - G.b[0].y, q[0] - G.b[0].x);
  cv.addEventListener("pointerdown", e => { $("bl-tip").classList.remove("on"); if (!act()) return; e.preventDefault(); if (pd || (drag && pid !== e.pointerId && !e.isPrimary)) return; const q = pos(e), c = G.b[0], d = Math.sqrt((q[0] - c.x) * (q[0] - c.x) + (q[1] - c.y) * (q[1] - c.y));
    if (e.pointerType === "mouse" && e.button !== 0) return;
    try { const ae = document.activeElement; if (ae && ae !== document.body && ae.blur) ae.blur() } catch (x) { }
    drag = G.hand && d < R * (e.pointerType === "mouse" ? 1.6 : 3) ? "ball" : e.pointerType === "mouse" ? "pull" : "aim"; pid = e.pointerId; try { cv.setPointerCapture(e.pointerId) } catch (x) { }
    if (drag === "aim") { tq = q; tm = e.timeStamp; ts = [e.clientX, e.clientY]; moved = 0 } else if (drag === "pull") { p0 = q; moved = 0; say() } });
  cv.addEventListener("pointermove", e => { if (!act() || (drag ? e.pointerId !== pid : pd)) return; const q = pos(e);
    if (drag === "ball") { const x = Math.max(R + 1, Math.min((G.kit ? C.HEAD : W - R - 1), q[0])), y = Math.max(R + 1, Math.min(H - R - 1, q[1])); if (C.place(G, x, y)) { need = true; sendAim() } }
    else if (drag === "pull") { const dx = Math.cos(ang), dy = Math.sin(ang), bx = p0[0] - q[0], by = p0[1] - q[1]; moved = Math.max(moved, Math.sqrt(bx * bx + by * by));
      pw = Math.max(0, Math.min(1, (bx * dx + by * dy) / PULL)); setPw(pw); need = true; sendAim() }
    else if (drag === "aim" && tq) { const px = e.clientX - ts[0], py = e.clientY - ts[1], l = Math.sqrt(px * px + py * py); moved += l; if (moved < 5) return; const v = l / Math.max(4, e.timeStamp - tm); let a = angOf(q) - angOf(tq); if (a > Math.PI) a -= 2 * Math.PI; else if (a < -Math.PI) a += 2 * Math.PI;
      ang += Math.max(-0.35, Math.min(0.35, a)) * (v < 0.08 ? 0.22 : v > 0.5 ? 1 : 0.22 + (v - 0.08) / 0.42 * 0.78); tq = q; tm = e.timeStamp; ts = [e.clientX, e.clientY]; need = true; sendAim() }
    else if (e.pointerType === "mouse" && !e.buttons && !lock) aimTo(q) });
  // عجلة الماوس: ضبط دقيق، وتثبّت التصويب
  cv.addEventListener("wheel", e => { if (!act() || drag) return; e.preventDefault(); ang += (e.deltaY > 0 ? 1 : -1) * FINE * (e.shiftKey ? 6 : 1.5); if (!lock) { lock = true; say() } need = true; sendAim() }, { passive: false });
  const up = e => { if (drag && e && e.pointerId !== pid) return; const k = drag; drag = ""; if (k === "ball") sendAim(true); else if (k === "aim") { if (moved < 5 && act() && e) aimTo(pos(e)); tq = null; sendAim(true) }
    else if (k === "pull") { if (pw >= MINP) shoot(); else { pw = 0; setPw(0); if (moved < 6) lock = !lock; need = true; sendAim(true); say() } } };
  const cancel = () => { if (drag !== "pull") { drag = ""; tq = null; return } drag = ""; pw = 0; setPw(0); need = true; sendAim(true); say() };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", cancel);
  cv.addEventListener("contextmenu", e => { e.preventDefault(); cancel() });
  // الكيبورد: الأسهم تصويب دقيق (Shift أسرع)، المسطرة مطولاً تشحن القوة وتركها يضرب، Esc يلغي
  let chg = 0;
  window.addEventListener("keydown", e => { const t = e.target, tg = t && t.tagName; if (!act() || tg === "INPUT" || tg === "TEXTAREA" || tg === "BUTTON" || (t && t.id === "bl-pw") || $("bl-ov").classList.contains("on")) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); ang += (e.key === "ArrowRight" ? 1 : -1) * FINE * (e.shiftKey ? 12 : 1.5); need = true; sendAim() }
    else if (e.key === " " || e.code === "Space") { e.preventDefault(); if (!chg) { chg = setInterval(() => { if (!act()) { clearInterval(chg); chg = 0; return } pw = Math.min(1, pw + 0.02); setPw(pw); need = true; sendAim() }, 30) } }
    else if (e.key === "Escape") { if (drag === "pull") cancel(); else if (chg) { clearInterval(chg); chg = 0; pw = 0; setPw(0); need = true } } });
  window.addEventListener("keyup", e => { if ((e.key === " " || e.code === "Space") && chg) { clearInterval(chg); chg = 0; if (act()) shoot() } });
  // شريط القوة: اسحب ثم اترك
  const bar = $("bl-pw"); let pd = false, bid = null;
  let b0 = [0, 0]; const pv = e => { const r = rct(bar), p = lxy(e), k = r.height > r.width ? 1 : 0; return Math.max(0, Math.min(1, Math.abs(p[k] - b0[k]) / Math.max(150, (k ? r.height : r.width) * 0.7))) };
  HALT = () => { pd = false; drag = ""; tq = null; if (chg) { clearInterval(chg); chg = 0 } if (pw) { pw = 0; setPw(0); need = true; sendAim(true) } }; // (v556)
  $("bl-trn").hidden = MOUSE; $("bl-trn").addEventListener("click", () => { WANT = LND ? "p" : "l"; turnFix() });
  bar.addEventListener("pointerdown", e => { if (!act()) return; e.preventDefault(); if (pd) return; pd = true; bid = e.pointerId; drag = ""; tq = null; b0 = lxy(e); try { bar.setPointerCapture(e.pointerId) } catch (x) { } pw = pv(e); setPw(pw); need = true; sendAim() });
  bar.addEventListener("pointermove", e => { if (!pd || e.pointerId !== bid) return; pw = pv(e); setPw(pw); need = true; sendAim() });
  bar.addEventListener("pointerup", e => { if (!pd || e.pointerId !== bid) return; pd = false; shoot() });
  bar.addEventListener("pointercancel", () => { pd = false; pw = 0; setPw(0); need = true });
  bar.addEventListener("keydown", e => { if (!act()) return; if (e.key === "ArrowRight" || e.key === "ArrowUp") { pw = Math.min(1, pw + 0.05); setPw(pw); need = true; e.preventDefault() } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { pw = Math.max(0, pw - 0.05); setPw(pw); need = true; e.preventDefault() } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); shoot() } });
  // التصويب الدقيق (ضغطة أو ضغط مستمر)
  const fine = (id, s) => { const b = $(id); let iv = 0, k = 0; const go = () => { if (!act()) return; ang += s * FINE * Math.min(10, 1 + k * k * 0.02); k++; if (MOUSE && !lock) { lock = true; say() } need = true; sendAim() }, stop = () => { clearInterval(iv); iv = 0; k = 0 };
    b.addEventListener("pointerdown", e => { e.preventDefault(); stop(); go(); iv = setInterval(go, 55) }); b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop);
    b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go() } }) };
  fine("bl-l", -1); fine("bl-r", 1);
  // (v461) الدوران: الزر يفتح الكرة الكبيرة، واللمس/السحب عليها يحدّد مكان الضرب، والأسهم تحرّكه، وEsc أو الضغط برّه يقفل
  $("bl-sp").addEventListener("click", e => { e.stopPropagation(); spOpen($("bl-spp").hidden) });
  const sg = $("bl-spg"); let sgd = false;
  const sgAt = e => { const r = rct(sg), p = lxy(e), h = r.width / 2 * 0.8; spSet((p[0] - r.left - r.width / 2) / h * 0.85, -(p[1] - r.top - r.height / 2) / h * 0.85) };
  sg.addEventListener("pointerdown", e => { e.preventDefault(); sgd = true; try { sg.setPointerCapture(e.pointerId) } catch (x) { } sgAt(e) });
  sg.addEventListener("pointermove", e => { if (sgd) sgAt(e) }); sg.addEventListener("pointerup", () => { sgd = false }); sg.addEventListener("pointercancel", () => { sgd = false });
  sg.addEventListener("keydown", e => { const st = 0.17, K = { ArrowUp: [0, st], ArrowDown: [0, -st], ArrowLeft: [-st, 0], ArrowRight: [st, 0] }[e.key]; if (K) { e.preventDefault(); spSet(spn[0] + K[0], spn[1] + K[1]) } else if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); spOpen(false); try { $("bl-sp").focus() } catch (x) { } } });
  $("bl-sp0").addEventListener("click", () => { spSet(0, 0) });
  document.addEventListener("pointerdown", e => { const p = $("bl-spp"); if (p && !p.hidden && !e.target.closest(".bl-spw")) spOpen(false) });
  $("bl-snd").addEventListener("click", () => { sndOn = !sndOn; if (sndOn) { sndOpen(); setTimeout(() => snd("hit", 900), 60) } $("bl-snd").setAttribute("aria-pressed", sndOn ? "true" : "false"); try { localStorage.setItem("bl_snd", sndOn ? "1" : "0") } catch (e) { } });
  $("bl-menu").addEventListener("click", () => { if (G && !G.over && phase !== "menu") exitAsk(); else menu() });
  $("bl-ov").addEventListener("click", onOv);
  // 💬🪪 (v465)
  $("bl-chb").addEventListener("click", e => { e.stopPropagation(); chOpen($("bl-chp").hidden) });
  $("bl-chp").addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-s]"); if (b) chSend(+b.getAttribute("data-s")) });
  for (let i = 0; i < 2; i++) { const el = $("bl-p" + i); el.addEventListener("click", () => pcard(i)); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pcard(i) } }) }
  $("bl-pc").addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-pc=x]")) pcClose() });
  $("bl-ov").addEventListener("keydown", e => { const t = e.target; if ((e.key === "Enter" || e.key === " ") && t && t.getAttribute && t.getAttribute("data-a") === "me") { e.preventDefault(); pcard(-1) } });
  D.addEventListener("pointerdown", e => { const t = e.target; if (!t.closest) return; if (!$("bl-pc").hidden && !t.closest("#bl-pc") && !t.closest(".bl-pl") && !t.closest("[data-a=me]")) pcClose(); if (!$("bl-chp").hidden && !t.closest("#bl-chp") && !t.closest("#bl-chb")) chOpen(false) });
  window.addEventListener("keydown", e => { if (e.key === "Escape") { if (!$("bl-pc").hidden) pcClose(); if (!$("bl-chp").hidden) { chOpen(false); try { $("bl-chb").focus() } catch (x) { } } } });
  // 🪙 الرجوع للوحة أثناء مباراة رهان = نفس سؤال الانسحاب
  $("bl-bk").addEventListener("click", e => { if (G && !G.over && ((mode === "net" && mid) || mode === "cup" || counted())) { e.preventDefault(); exitAsk(true) } });
  $("bl-ov").addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "bl-code") { e.preventDefault(); join() } });
  window.addEventListener("resize", turnFix); window.addEventListener("orientationchange", () => { setTimeout(turnFix, 80); setTimeout(turnFix, 400) }); // (v556) بعض الجوالات تعطي المقاس الجديد متأخراً
  if (window.ResizeObserver) new ResizeObserver(resize).observe($("bl-stage"));
  window.addEventListener("pagehide", () => { if (net) tx({ k: "bye" }) });
}

// ===== 💬🪪 (v465) رسائل الماتش وبطاقة اللاعب =====
let chT = 0, chN = 0, chR = 0, BRD = null, BRT = 0;
function bub(i, t) { const b = $("bl-u" + i); if (!b || !t) return; b.textContent = t; b.hidden = false; b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); clearTimeout(b.__t); b.__t = setTimeout(() => { b.hidden = true }, 3300) }
function bubOff() { for (let i = 0; i < 2; i++) { const b = $("bl-u" + i); if (b) { clearTimeout(b.__t); b.hidden = true } } }
function chOpen(on) { const p = $("bl-chp"), b = $("bl-chb"); if (!p) return; if (on) { p.innerHTML = SK.SAYS.map((t, i) => `<button type="button" data-s="${i}">${t}</button>`).join(""); pcClose() } p.hidden = !on; b.setAttribute("aria-expanded", on ? "true" : "false"); if (on) { const f = p.querySelector("button"); if (f) try { f.focus({ preventScroll: true }) } catch (e) { } } }
function chSend(i) {
  if (!G || !SK.sayOk(i)) return; const t = Date.now(); chOpen(false); if (t < chT || chN >= 40) return; chT = t + 1500; chN++;
  const mine = NT() ? seat : 0; bub(mine, SK.SAYS[i]);
  if (NT()) tx({ k: "say", i });
  else if (mode === "ai" && SK.AIREPLY[i] && Math.random() < 0.75) setTimeout(() => { if (G && mode === "ai") bub(1, SK.aiSay(SK.AIREPLY[i], Math.random)) }, 1100);
}
function pcClose() { const p = $("bl-pc"); if (p && !p.hidden) { p.hidden = true; p.innerHTML = "" } }
// البطاقة: i = رقم صندوق اللاعب في المباراة، أو -1 = بطاقتي من القائمة
function pcard(i) {
  if (i >= 0 && (!G || mode === "local")) return; chOpen(false);
  const ai = i >= 0 && mode === "ai" && i === 1, mine = i < 0 || (mode === "ai" ? i === 0 : i === seat);
  const nm = ai ? "" : mine ? clean(P && P.nm) : names[i], cue = SK.CUES[ai ? AICUE[level] || 0 : mine ? cueId : oppCue] || SK.CUES[0];
  const draw = (st, wait, nf) => {
    const lv = ai ? 0 : st ? st.lv : lvs[i] || 0, av = ai ? `<div class="bl-pca e8" aria-hidden="true"><b>8</b></div>` : `<div class="bl-pca" aria-hidden="true" data-notr>${E(String(nm).trim().charAt(0) || "؟")}</div>`;
    const head = ai ? `<h2>الكمبيوتر</h2><p class="bl-pcr"><span>المستوى:</span> <span>${["مبتدئ", "لاعب متوسط", "محترف"][level] || ""}</span></p>`
      : `<h2><bdi data-notr>${E(nm)}</bdi>${vfOf(nm) ? VFB : ""}</h2><p class="bl-pcr">${lv ? `<em class="bl-lvb" data-notr>${lv}</em> <span>${(SK.RANKS[lv - 1] || SK.RANKS[0])[1]}</span>` : ""}</p>`;
    const stats = st ? `<div class="bl-pcs"><div><b dir="ltr" data-notr>${st.p}</b><span>نقطة</span></div><div><b dir="ltr" data-notr>${st.w}</b><span>فوز</span></div><div><b dir="ltr" data-notr>${st.l}</b><span>خسارة</span></div><div><b dir="ltr" data-notr>${st.rate}%</b><span>نسبة الفوز</span></div></div>
<div class="bl-pcb"><i style="width:${st.pct}%"></i></div><p class="bl-pcm">${COIN}<b dir="ltr" data-notr>${st.cn}</b><span>عملة</span></p>`
      : wait ? `<p class="bl-pcw">جاري التحميل…</p>` : ai ? "" : `<p class="bl-pcw">لا توجد أرقام لهذا اللاعب بعد.</p>`;
    const p = $("bl-pc"); p.innerHTML = `<div class="bl-pcc"><button type="button" class="bl-pcx" data-pc="x" aria-label="إغلاق">×</button>${av}${head}${stats}<p class="bl-pcq"><span>العصا:</span> <span>${cue.n}</span></p></div>`; p.hidden = false;
    const x = p.querySelector(".bl-pcx"); if (x && !nf) try { x.focus({ preventScroll: true }) } catch (e) { }
  };
  if (ai) { draw(null, false); return }
  if (mine) { draw(SK.statOf(me), false); return }
  const find = a => { const o = a && a.filter(x => x.nm === nm)[0]; return o ? SK.statOf(o) : null };
  if (BRD && Date.now() - BRT < 60000) { draw(find(BRD), false); return }
  draw(null, true); const want = nm;
  (P && P.board ? P.board() : Promise.resolve(null)).then(a => { if (a) { BRD = a; BRT = Date.now() } const p = $("bl-pc"); if (p.hidden || names[i] !== want) return; draw(find(a), false, 1) });
}

// ===== القوائم =====
function ov(h) { const o = $("bl-ov"); o.innerHTML = h; o.classList.toggle("on", !!h); /* (صالة) */ $("bl").classList.toggle("bl-tilt", !!h && phase === "menu" && !G); if (h) { const b = o.querySelector("button,input"); if (b) try { b.focus({ preventScroll: true }) } catch (e) { } } }
const RULES = "أدخل كرات مجموعتك السبع (سادة أو مخططة) ثم الكرة السوداء لتفوز. إدخال السوداء قبل وقتها خسارة.";
function menu() {
  cupClose(); netClose(); stake = 0; pend = null; agreed = false; clearTimeout(aiT); aiA = null; AIJ = null; REC = null; G = null; S = null; clkT = 0; TUBE = []; phase = "menu"; mode = ""; $("bl-hud").hidden = true; $("bl-ctl").hidden = true; $("bl-menu").hidden = true; $("bl-chb").hidden = true; chOpen(false); pcClose(); bubOff(); // (v465)
  say(); need = true;
  ov(`<div class="bl-mn"><h1 class="bl-logo"><img src="./bl-logo.webp" width="920" height="574" alt="بلياردو تاسومة"></h1><div class="bl-card">${LOSTM ? `<p class="bl-note" role="status">خرجت من مباراة ضد الكمبيوتر قبل نهايتها، فحُسبت خسارة.</p>` : ""}${P && P.nm ? `<div class="bl-pf" data-a="me" role="button" tabindex="0"><b data-notr>${E(P.nm)}${P.vf ? VFB : ""}</b><span class="bl-pfc"><span>بطاقتي</span> ‹</span>${xpBox()}${cnBox()}</div>` : ""}<div id="bl-cups"></div><button type="button" class="bl-btn" data-a="ai">ضد الكمبيوتر</button><button type="button" class="bl-btn s" data-a="local">لاعبان على هذا الجهاز</button><button type="button" class="bl-btn s" data-a="net">أونلاين مع زميل</button><button type="button" class="bl-btn s" data-a="shop">العِصِيّ والطاولات والمتجر</button><details class="bl-how"><summary>كيف ألعب؟</summary><small>${RULES}</small><small>${MOUSE ? "بالماوس: حرّك للتصويب، ثم اضغط على الطاولة واسحب للخلف واترك للضرب. نقرة واحدة تثبّت التصويب، والعجلة تضبطه بدقة. وبالكيبورد: الأسهم للتصويب والمسطرة مطوّلاً للقوة." : "اضغط على المكان الذي تريد التصويب إليه، واسحب ببطء للضبط الدقيق، ثم اسحب الشريط للقوة واتركه للضرب."}</small><small>الفوز يمنحك نقاطاً ترفع مستواك وتفتح عِصِيّاً وطاولات جديدة، والخاسر لا يأخذ شيئاً. وأونلاين تلعب على العملات: الفائز يأخذ الرهانين.</small></details></div></div>`); LOSTM = false; cupList();
}
// الخزانة: العِصِيّ والطاولات (تُفتح بالمستوى، والاختيار يُحفظ على هذا الجهاز)
function shop(note) {
  const lv = myLv();
  const row = (kind, list, cur) => list.map((q, i) => { if (q.pr) return ""; const open = q.lv <= lv, on = i === cur;
    return `<button type="button" class="bl-it${on ? " on" : ""}${open ? "" : " lk"}" data-a="${kind}" data-v="${i}"${open ? "" : " disabled"}><canvas class="bl-pv" data-k="${kind}" data-i="${i}"></canvas><b>${q.n}</b><small>${on ? "مستخدمة الآن" : open ? "اضغط للاختيار" : `<span>تُفتح في المستوى</span> <bdi dir="ltr" data-notr>${q.lv}</bdi>`}</small></button>` }).join("");
  ov(`<div class="bl-card w"><h1>العِصِيّ والطاولات</h1><p>تُفتح بالمستوى. يتغيّر الشكل فقط، واللعب عادل للجميع.</p>${xpBox()}<h2>العِصِيّ</h2><div class="bl-its">${row("cue", SK.CUES, cueId)}</div><h2>الطاولات</h2><div class="bl-its t">${row("tab", SK.TABLES, tabId)}</div>${store(note)}<button type="button" class="bl-btn s" data-a="menu">رجوع</button></div>`);
  paintShop();
}
// 🛒 (v461) المتجر: عِصِيّ وطاولات بطابع تاسومة تُشترى بالعملات (الشكل فقط). السعر والرصيد والمملوك تتحقق منها القواعد (bl_buy)
function store(note) {
  const it = (kind, list, cur) => list.map((q, i) => { if (!q.pr) return ""; const have = own.indexOf(q.k) >= 0, on = have && i === cur, can = me.cn >= q.pr;
    if (have) return `<button type="button" class="bl-it bl-sh${on ? " on" : ""}" data-a="${kind}" data-v="${i}"><canvas class="bl-pv" data-k="${kind}" data-i="${i}"></canvas><b>${q.n}</b><small>${on ? "مستخدمة الآن" : "اشتريتها: اضغط للاختيار"}</small></button>`;
    return `<button type="button" class="bl-it bl-sh${can ? "" : " lk"}" data-a="buy" data-v="${E(q.k)}"${can ? "" : " disabled"}><canvas class="bl-pv" data-k="${kind}" data-i="${i}"></canvas><b>${q.n}</b><small class="bl-pr">${COIN}<bdi dir="ltr" data-notr>${q.pr}</bdi><span>عملة</span></small>${can ? "" : `<small><span>ينقصك</span> <bdi dir="ltr" data-notr>${q.pr - me.cn}</bdi> <span>عملة</span></small>`}</button>` }).join("");
  const off = !(P && P.buy);
  return `<div class="bl-st"><h2>المتجر</h2>${cnBox()}</div><p class="bl-sp2">تُشترى بالعملات مرة واحدة وتبقى لك. يتغيّر الشكل فقط، واللعب عادل للجميع.</p>${note ? `<p class="bl-note" role="status">${note}</p>` : ""}${off ? "<p>المتجر غير متاح الآن.</p>" : `<h3>عِصِيّ المتجر</h3><div class="bl-its">${it("cue", SK.CUES, cueId)}</div><h3>طاولات المتجر</h3><div class="bl-its t">${it("tab", SK.TABLES, tabId)}</div>`}`;
}
const shopItem = k => { for (const [kind, list] of [["cue", SK.CUES], ["tab", SK.TABLES]]) for (let i = 0; i < list.length; i++) if (list[i].k === k) return { kind, i, q: list[i] }; return null };
function buyAsk(k) {
  const x = shopItem(k); if (!x || own.indexOf(k) >= 0) { shop(); return }
  ov(`<div class="bl-card"><h1>تأكيد الشراء</h1><canvas class="bl-pv bl-pvb" data-k="${x.kind}" data-i="${x.i}"></canvas><p class="bl-bn">${x.q.n}</p><div class="bl-cnr">${COIN}<b dir="ltr" data-notr class="bl-cnv">${x.q.pr}</b><span>عملة</span></div><small><span>رصيدك بعد الشراء:</span> <bdi dir="ltr" data-notr>${me.cn - x.q.pr}</bdi> <span>عملة</span></small><button type="button" class="bl-btn" data-a="buyok" data-v="${E(k)}">اشترِ الآن</button><button type="button" class="bl-btn s" data-a="shop">رجوع</button></div>`);
  paintShop();
}
function buyGo(k, b) {
  const x = shopItem(k); if (!x || buying || !(P && P.buy)) return; buying = k; if (b) { b.disabled = true; b.textContent = "جارٍ الشراء…" }
  P.buy(k).then(r => {
    buying = ""; if (!r) { shop("تعذّر الشراء. تأكّد من الإنترنت ثم أعد المحاولة."); return }
    if (r.cn != null) me.cn = SK.cnOf(r.cn); if (Array.isArray(r.own)) own = r.own.filter(z => typeof z === "string");
    if (r.ok) { if (x.kind === "cue") { cueId = x.i; try { localStorage.setItem("bl_cue", String(x.i)) } catch (e) { } } else { tabId = x.i; try { localStorage.setItem("bl_tab", String(x.i)) } catch (e) { } resize() } snd("up", 1); shop("تم الشراء وأصبحت تستخدمها الآن.") }
    else shop(r.why === "coins" ? "رصيدك لا يكفي لهذا الشراء." : r.why === "busy" ? "لديك مباراة رهان لم تُحسم بعد. أكملها ثم اشترِ." : "تعذّر الشراء.");
  });
}
function paintShop() {
  const L = $("bl-ov").querySelectorAll("canvas.bl-pv"), d = Math.min(2, window.devicePixelRatio || 1);
  for (let n = 0; n < L.length; n++) { const cv = L[n], w = cv.clientWidth, h = cv.clientHeight, i = +cv.getAttribute("data-i"); if (!w || !h) continue; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const c = cv.getContext("2d");
    if (cv.getAttribute("data-k") === "cue") { c.setTransform(d, 0, 0, d, 0, 0); SK.drawCue(c, 8, h / 2 - 1, 1, 0, w - 16, (w - 16) / 350 * 1.5, SK.CUES[i], 1, true) }
    else { const k = w / (W + 2 * M) * d; c.setTransform(k, 0, 0, k, M * k, M * k); const T = SK.TABLES[i], K = TK(k, false, 1); if (NOGL || !table(c, T, K, [k, 0, 0, k, M * k, M * k], x => SK.drawDecal(x, T, K))) { c.setTransform(k, 0, 0, k, M * k, M * k); SK.drawTable(c, T, K) } } }
  rest();
}
function onOv(e) {
  const b = e.target.closest && e.target.closest("[data-a]"); if (!b) return; const a = b.getAttribute("data-a");
  if (a === "ai") ov(`<div class="bl-card"><h1>مستوى الكمبيوتر</h1><p>مستوى المبتدئ للتدريب ولا يمنح نقاطاً. الفوز على اللاعب المتوسط 25 نقطة، وعلى المحترف 40 نقطة، والخسارة بلا نقاط. الخروج قبل نهاية المباراة يُحسب خسارة.</p>${me.cn < SK.LOW_CN ? `<p class="bl-gift">${COIN}<span>نفدت عملاتك: الفوز على اللاعب المتوسط يمنحك 25 عملة، وعلى المحترف 50 عملة.</span></p>` : ""}<button type="button" class="bl-btn s" data-a="lv" data-v="0">مبتدئ</button><button type="button" class="bl-btn" data-a="lv" data-v="1">لاعب متوسط</button><button type="button" class="bl-btn s" data-a="lv" data-v="2">محترف</button><button type="button" class="bl-btn s" data-a="menu">رجوع</button></div>`);
  else if (a === "lv") pickLevel(+b.getAttribute("data-v"));
  else if (a === "resume") resume();
  else if (a === "drop") { const v = PSV; if (v) { REC = { k: v.k, p: Promise.resolve(true) }; level = v.lv === 2 ? 2 : 1; leave(false) } else menu() }
  else if (a === "leave") { if (REC) leave(b.hasAttribute("data-b")); else menu() }
  else if (a === "me") pcard(-1); // (v465)
  else if (a === "local") start("local");
  else if (a === "net") netMenu();
  else if (a === "host") hostRoom(+b.getAttribute("data-v") || 0);
  else if (a === "pay") pay();
  else if (a === "nopay") { if (pend && pend.ask) tx({ k: "nopay", why: "no", seed: pend.seed }); menu() }
  else if (a === "quit") quit();
  else if (a === "vs") ov("");
  else if (a === "join") join();
  else if (a === "menu") { if (pend && pend.wait) unpay(); if (net) tx({ k: "bye" }); menu() }
  else if (a === "close") ov("");
  else if (a === "shop") shop();
  else if (a === "buy") buyAsk(b.getAttribute("data-v"));
  else if (a === "buyok") buyGo(b.getAttribute("data-v"), b);
  else if (a === "cue" || a === "tab") { const i = +b.getAttribute("data-v"), lv = myLv();
    if (a === "cue" && SK.okItem(SK.CUES, i, lv, own)) { cueId = i; try { localStorage.setItem("bl_cue", String(i)) } catch (x) { } }
    else if (a === "tab" && SK.okItem(SK.TABLES, i, lv, own)) { tabId = i; try { localStorage.setItem("bl_tab", String(i)) } catch (x) { } resize() }
    shop() }
  else if (a === "kall") { KALL = true; cupList() }
  else if (a === "cup") cupOpen(b.getAttribute("data-v"));
  else if (a === "kout") { const u = $("bl-bk").getAttribute("href"); menu(); if (b.hasAttribute("data-b")) location.href = u }
  else if (a === "kquit") cupQuitAsk();
  else if (a === "kquit2") cupQuit(b);
  else if (a === "again") { if (mode === "net") { if (host) rematch(); else { tx({ k: "again" }); const s = $("bl-sv"); if (s) s.textContent = "في انتظار المنافس…" } } else if (mode === "ai" && level) { G = null; phase = "menu"; pickLevel(level) } else start(mode, { level }) }
}

// ===== اللعب أونلاين =====
// غرفة بث برمز من 5 (قناة خاصة على المنصة). صاحب الغرفة يرسل البذرة، وكل ضربة تُرسل (اتجاه + قوة) وتُحاكى على الجهازين بنفس المحرك،
// ثم يرسل الضارب لقطة الحالة بعد الضربة ليتطابق الجهازان مهما حصل.
const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const tx = m => { if (net && !(K && K.see)) { m.f = myId; if (K && K.seat >= 0) m.s = K.seat; try { net.send(m) } catch (e) { } } };
function netOpen(c) { netClose(); if (!P || !P.net) return false; net = P.net(c); if (!net) return false; code = c; peer = ""; lastSeen = Date.now(); net.on(onMsg);
  netT = setInterval(() => { if (!net) return; if (peer) { tx({ k: "ping" }); if (Date.now() - lastSeen > 15000 && G && !G.over) lost("انقطع الاتصال بالمنافس.") } }, 3000); return true }
function netClose() { clearInterval(netT); clearInterval(hiT); if (net) { try { net.close() } catch (e) { } } net = null; peer = ""; Q = []; stash = {} }
function lost(t) {
  const bet = !!(mid && stake && G && !G.over); netClose(); clearTimeout(aiT); phase = "over";
  // 🪙 في مباراة الرهان: الباقي يبلّغ بفوزه، والقاعدة تحسمها (فوراً لو انسحب المنافس، أو بعد 5 دقائق بلا رد، وتُرد العملات لو اختلف الجهازان)
  if (bet) { ov(card(`<h1>${t}</h1><p>إن انسحب منافسك فالفوز لك، وإن لم يرد جهازه خلال 5 دقائق يُحسب لك، وإن اختلفت النتيجة بين الجهازين تُعاد العملات إلى الاثنين.</p><div id="bl-xpb"></div><small id="bl-sv">بانتظار تأكيد النتيجة…</small><button type="button" class="bl-btn" data-a="menu">القائمة</button>`)); settle("me", false); return }
  ov(`<div class="bl-card"><h1>${t}</h1><p>لن تُحسب هذه المباراة.</p><button type="button" class="bl-btn" data-a="menu">القائمة</button></div>`) }
function quitAsk(back) { ov(card(`<h1>الانسحاب من المباراة؟</h1><p>الخروج الآن يُحسب خسارة، ويأخذ منافسك الرهان.</p><button type="button" class="bl-btn" data-a="close">متابعة اللعب</button><button type="button" class="bl-btn s" data-a="quit"${back ? ` data-b="1"` : ""}>انسحب وأخسر الرهان</button>`)) }
function quit() {
  const id = mid, b = $("bl-ov").querySelector("[data-a=quit][data-b]"); mid = "";
  const go = () => { if (b) location.href = $("bl-bk").getAttribute("href"); else menu() };
  if (net) tx({ k: "bye" });
  if (id && P && P.done) P.done(id, "opp", false).then(r => { if (r && r.cn != null) me = { w: +r.w || 0, l: +r.l || 0, p: +r.p || 0, cn: SK.cnOf(r.cn) }; go() }, go); else go();
}
// الطاولات: أربع برهان + ودية
function netMenu() {
  const t = SK.STAKES.map(st => { const ok = me.cn >= st; return `<button type="button" class="bl-tb${ok ? "" : " lk"}" data-a="host" data-v="${st}"${ok ? "" : " disabled"}><b>${TBN[st]}</b><span class="bl-tbs">${COIN}<bdi dir="ltr" data-notr>${st}</bdi></span><small>${ok ? `<span>الفائز يأخذ</span> <bdi dir="ltr" data-notr>${st * 2}</bdi>` : `<span>رصيدك لا يكفي</span>`}</small></button>` }).join("");
  ov(card(`<h1>أونلاين مع زميل</h1>${cnBox()}<p>اختر طاولة وأنشئ غرفة وأرسل رمزها لزميلك. يدفع كل منكما رهان الطاولة، والفائز يأخذ الرهانين ونقاطاً أكثر، والخاسر لا يأخذ شيئاً.</p><div class="bl-tbl">${t}</div><button type="button" class="bl-btn s" data-a="host" data-v="0">مباراة ودية بلا رهان</button><h2>لديك رمز غرفة؟</h2><div class="bl-row"><input class="bl-in" id="bl-code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="رمز الغرفة" data-notr><button type="button" class="bl-btn" data-a="join">انضم</button></div><div class="bl-er" id="bl-er" role="alert"></div><button type="button" class="bl-btn s" data-a="menu">رجوع</button>`, 1));
}
// رسالة تعذّر الرهان
function payFail(why, mine) {
  netClose(); pend = null; mid = ""; phase = "menu";
  const t = why === "coins" ? (mine ? "رصيدك لا يكفي لهذه الطاولة." : "رصيد زميلك لا يكفي لهذه الطاولة.") : why === "busy" ? "لديك مباراة رهان سابقة لم تُحسم بعد. حاول بعد دقائق." : why === "gone" ? "انتهت مهلة الغرفة. أنشئ غرفة جديدة." : why === "no" ? "اعتذر زميلك عن الرهان." : "تعذّر حجز الرهان. تأكّد من الإنترنت ثم أعد المحاولة.";
  ov(card(`<h1>لم تبدأ المباراة</h1><p>${t}</p>${mine ? "" : `<p>أُعيد رهانك إلى رصيدك.</p>`}<button type="button" class="bl-btn" data-a="net">اختر طاولة</button><button type="button" class="bl-btn s" data-a="menu">القائمة</button>`));
}
// صاحب الغرفة يلغي رهاناً لم يدفعه زميله بعد (تُرد عملاته)
function unpay() { const id = mid; pend = null; clearInterval(pT); mid = ""; if (id && P && P.done) P.done(id, null, false).then(r => { if (r && r.cn != null) me.cn = SK.cnOf(r.cn) }, () => { }) }
const goMsg = (seed, first) => ({ k: "go", v: C.VER, to: peer, seed, first, st: stake, nm: P.nm, lv: myLv(), cue: cueId });
// يبدأ المباراة أونلاين ويعرض شاشة «ضد»
function startNet(o) { start("net", o); showVS() }
function showVS() {
  const pl = i => `<div class="bl-vsp${i ? " b" : ""}"><em class="bl-lvb" data-notr${lvs[i] ? "" : " hidden"}>${lvs[i] || ""}</em><b data-notr>${E(names[i])}${vfOf(names[i]) ? VFB : ""}</b>${i === seat ? `<small>أنت</small>` : ""}</div>`;
  ov(`<div class="bl-vs" data-a="vs" role="button" tabindex="0" aria-label="ابدأ">${pl(0)}<i class="bl-vsx">ضد</i>${pl(1)}<div class="bl-vsm">${mode === "cup" && K ? `<b>كأس ذيب: مباراة رسمية</b><small>${kBo(K.d.bo)} · <span>قرعة الكسر:</span> ${kName(K.d, G.turn)}</small>` : stake ? `<span class="bl-vspot">${COIN}<bdi dir="ltr" data-notr>${stake * 2}</bdi></span><b>${TBN[stake]}</b><small>الفائز يأخذ الجائزة كاملة</small>` : `<b>مباراة ودية</b>`}</div></div>`);
  snd("up", 0.6); setTimeout(() => { if ($("bl-ov").querySelector(".bl-vs")) ov("") }, 2800);
}
function hostRoom(st) {
  st = SK.STAKES.indexOf(st) >= 0 && me.cn >= st ? st : 0;
  let c = ""; for (let i = 0; i < 5; i++) c += ABC[Math.floor(Math.random() * ABC.length)];
  if (!netOpen(c)) { ov(`<div class="bl-card"><h1>أونلاين مع زميل</h1><p>اللعب أونلاين يحتاج اتصالاً بالمنصة.</p><button type="button" class="bl-btn s" data-a="menu">رجوع</button></div>`); return }
  host = true; games = 0; stake = st; mid = ""; pend = null;
  ov(`<div class="bl-card"><h1>رمز الغرفة</h1>${st ? `<p class="bl-tbi">${COIN}<b>${TBN[st]}</b><span>الرهان</span> <bdi dir="ltr" data-notr>${st}</bdi></p>` : `<p class="bl-tbi"><b>مباراة ودية بلا رهان</b></p>`}<p>أرسل هذا الرمز لزميلك ليدخل به:</p><b class="bl-code" data-notr>${E(c)}</b><p>في انتظار دخول زميلك…</p><button type="button" class="bl-btn s" data-a="menu">إلغاء</button></div>`);
}
function join() {
  const inp = $("bl-code"), er = $("bl-er"), c = String(inp && inp.value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (c.length !== 5) { if (er) er.textContent = "اكتب رمز الغرفة المكوّن من 5 حروف وأرقام."; return }
  if (!netOpen(c)) { if (er) er.textContent = "اللعب أونلاين يحتاج اتصالاً بالمنصة."; return }
  host = false; hiN = 0; stake = 0; mid = ""; pend = null; agreed = false; if (er) er.textContent = "جاري البحث عن الغرفة…";
  const hi = () => { if (++hiN > 9) { clearInterval(hiT); netClose(); const x = $("bl-er"); if (x) x.textContent = "لم نجد غرفة بهذا الرمز."; return } tx({ k: "hi", v: C.VER, nm: P.nm, lv: myLv(), cue: cueId }) };
  hi(); hiT = setInterval(hi, 1200);
}
const ci = (v, lo, hi) => { v = Math.floor(+v); return v >= lo && v <= hi ? v : lo };
let oppLv = 0;
const clean = s => String(s == null ? "" : s).replace(/[<>&"'`]/g, "").slice(0, 40) || "…";
async function rematch() {
  if (pend) return; const seed = 1 + Math.floor(Math.random() * 2147483000), first = games % 2, o = { seat: 0, seed, first, names: [clean(P.nm), names[1]], lvs: [myLv(), oppLv], cue: oppCue };
  if (!stake) { games++; tx(goMsg(seed, first)); startNet(o); return }
  // 🪙 صاحب الغرفة يدفع أولاً، ثم ينتظر دفع زميله (والمباراة السابقة قد تحتاج ثواني لتُحسم)
  pend = { seed, first, o }; G = null; phase = "menu"; ov(card(`<h1>جاري حجز الرهان…</h1>`));
  let r = null; for (let i = 0; i < 6; i++) { r = P.join ? await P.join(code + "-" + seed, stake) : null; if (r && r.ok) break; if (!r || r.why !== "busy") break; await later(2000) }
  if (!net || !pend || pend.seed !== seed) return;
  if (!r || !r.ok) { tx({ k: "nopay", why: "host", seed }); payFail(r ? r.why : "", true); return }
  me.cn = SK.cnOf(r.cn); mid = code + "-" + seed; games++; pend = { seed, first, o, wait: true, t0: Date.now() };
  ov(card(`<h1>في انتظار زميلك</h1><p class="bl-tbi">${COIN}<b>${TBN[stake]}</b><span>دفعت الرهان</span> <bdi dir="ltr" data-notr>${stake}</bdi></p><p>تبدأ المباراة عندما يدفع زميلك رهانه. إن لم يدخل تُرد عملاتك.</p><button type="button" class="bl-btn s" data-a="menu">إلغاء</button>`));
  tx(goMsg(seed, first)); clearInterval(pT);
  pT = setInterval(() => { if (!pend || !pend.wait || !net) { clearInterval(pT); return } if (Date.now() - pend.t0 > 100000) { unpay(); payFail("gone", false); return } tx(goMsg(pend.seed, pend.first)) }, 2000);
}
// الضيف يدفع رهان الغرفة (بعد موافقته في أول مباراة)
async function pay() {
  const q = pend; if (!q || !q.ask) return; q.ask = false; ov(card(`<h1>جاري حجز الرهان…</h1>`));
  let r = null; for (let i = 0; i < 6; i++) { r = P.join ? await P.join(code + "-" + q.seed, stake) : null; if (r && r.ok) break; if (!r || r.why !== "busy" || !net || pend !== q) break; await later(2000) }
  if (!net || pend !== q) return;
  if (!r || !r.ok) { tx({ k: "nopay", why: r ? r.why : "", seed: q.seed }); payFail(r ? r.why : "", true); return }
  me.cn = SK.cnOf(r.cn); mid = code + "-" + q.seed; agreed = true; pend = null; tx({ k: "paid", seed: q.seed }); startNet(q.o);
}
function oldVer() { clearInterval(hiT); if (net) tx({ k: "bye" }); netClose(); ov(card(`<h1>حدّث الصفحة على الجهازين</h1><p>أحد الجهازين يستخدم نسخة أقدم من اللعبة. أغلق الصفحة وافتحها من جديد على الجهازين ثم أعد المحاولة.</p><button type="button" class="bl-btn" data-a="menu">القائمة</button>`)) }
const fin = v => typeof v === "number" && isFinite(v);
function onMsg(m) {
  if (!m || typeof m !== "object" || !m.f || m.f === myId) return;
  if (K) { kMsg(m); return }
  // (v549) نسختان مختلفتان من اللعبة = نفس الضربة بنتيجتين، فلا تبدأ المباراة
  if ((m.k === "hi" || m.k === "go") && m.v !== C.VER) { if (m.k === "hi" ? host && !peer : !host && m.to === myId && !G) oldVer(); return }
  if (m.k === "hi") { if (!host) return; if (!peer) { peer = String(m.f).slice(0, 20); names = ["", clean(m.nm)]; oppLv = ci(m.lv, 1, SK.RANKS.length); oppCue = ci(m.cue, 0, SK.CUES.length - 1); lastSeen = Date.now(); rematch() } else if (m.f === peer && pend && pend.wait) tx(goMsg(pend.seed, pend.first)); else if (m.f === peer && G && G.n === 0 && !S) tx(goMsg(G.seed, G.turn)); return }
  if (m.k === "go") { if (host || m.to !== myId || !fin(m.seed)) return; if (peer && m.f !== peer) return;
    if (G && mode === "net" && G.seed === m.seed) { if (mid && stake) tx({ k: "paid", seed: m.seed }); return }
    if (pend && pend.seed === m.seed) return;
    clearInterval(hiT); peer = String(m.f).slice(0, 20); lastSeen = Date.now();
    const st = SK.STAKES.indexOf(m.st) >= 0 ? m.st : 0, o = { seat: 1, seed: m.seed, first: m.first === 1 ? 1 : 0, names: [clean(m.nm), clean(P.nm)], lvs: [ci(m.lv, 1, SK.RANKS.length), myLv()], cue: ci(m.cue, 0, SK.CUES.length - 1) };
    stake = st; if (!st) { mid = ""; startNet(o); return }
    // 🪙 غرفة برهان: الضيف يوافق أول مرة، ثم يدفع تلقائياً مع «العب مرة أخرى»
    pend = { seed: m.seed, o, ask: true }; G = null; phase = "menu";
    if (agreed) { pay(); return }
    ov(card(`<h1>${TBN[st]}</h1><p><span>زميلك</span> <b data-notr>${E(clean(m.nm))}</b> <span>أنشأ غرفة برهان.</span></p><p class="bl-tbi">${COIN}<span>الرهان</span> <bdi dir="ltr" data-notr>${st}</bdi><i> · </i><span>الفائز يأخذ</span> <bdi dir="ltr" data-notr>${st * 2}</bdi></p>${cnBox()}${me.cn >= st ? `<button type="button" class="bl-btn" data-a="pay">ادخل وادفع الرهان</button>` : `<p class="bl-er">رصيدك لا يكفي لهذه الطاولة.</p>`}<button type="button" class="bl-btn s" data-a="nopay">لا، شكراً</button>`));
    return }
  if (m.f !== peer) return; lastSeen = Date.now();
  if (m.k === "bye") { if (G && !G.over) lost("المنافس غادر المباراة."); else if (pend && pend.wait) { unpay(); payFail("no", false) } else if (pend) { netClose(); menu() } else if (!(G && G.over && mode === "net")) { netClose(); menu() } return }
  if (m.k === "again") { if (host && G && G.over && !pend) rematch(); return }
  if (m.k === "paid") { if (host && pend && pend.wait && m.seed === pend.seed) { const q = pend; pend = null; clearInterval(pT); startNet(q.o) } return }
  if (m.k === "nopay") { if (host && pend && pend.wait && m.seed === pend.seed) { const w = m.why === "coins" ? "coins" : m.why === "no" ? "no" : ""; unpay(); payFail(w, false) } return }
  if (!G || mode !== "net") return;
  if (m.k === "say") { const t = Date.now(); if (m.f === peer && SK.sayOk(m.i) && t - chR > 1000) { chR = t; bub(1 - seat, SK.SAYS[m.i]) } return } // (v465) رقم من القائمة فقط
  if (m.k === "aim") { if (phase === "aim" && G.turn !== seat && m.n === G.n && fin(m.a) && fin(m.p)) { ang = m.a; pw = Math.max(0, Math.min(1, m.p)); if (G.hand && fin(m.x) && fin(m.y)) C.place(G, m.x, m.y); need = true } }
  else if (m.k === "shot") { if (fin(m.n) && fin(m.dx) && fin(m.dy) && fin(m.p) && Q.length < 8) { Q.push(m); pump() } }
  else if (m.k === "st") { if (fin(m.n) && m.s) { if (m.n === G.n - 1 && phase === "aim" && !S) { if (!C.same(G, m.s) && C.load(G, m.s)) { tubeSync(); aimDefault(); hud(); need = true; if (G.over) over() } } else if (m.n >= G.n - 1) stash[m.n] = m.s } }
}
// ينفّذ ضربة المنافس المنتظرة عندما يحين وقتها
function pump() {
  if (!G || mode !== "net" || phase !== "aim" || S || G.turn === seat) return;
  for (let i = 0; i < Q.length; i++) { const m = Q[i]; if (m.n < G.n) { Q.splice(i--, 1); continue } if (m.n !== G.n) continue; Q.splice(i, 1);
    const d = Math.sqrt(m.dx * m.dx + m.dy * m.dy); if (!(d > 0.99 && d < 1.01) || !(m.p > 0 && m.p <= 1)) return;
    if (G.hand && fin(m.x) && fin(m.y)) C.place(G, m.x, m.y);
    const cl = v => fin(v) ? Math.max(-1, Math.min(1, v)) : 0; ang = Math.atan2(m.dy, m.dx); begin(m.dx, m.dy, m.p, cl(m.sp), cl(m.sd)); return }
}

// ===== 🏆 (v550) كأس ذيب: المباراة الرسمية =====
// الحقيقة الوحيدة هي مستند المباراة blk/{id} الذي يكتبه السيرفر الحكم (push-server/src/blref.js). الجهاز يرسل الضربة وينتظر حكم السيرفر، ثم يحرّكها الجهازان
// بنفس المحرك من نفس الحالة، فلا يعرف الضارب نتيجة ضربته قبل أن تُحفظ (قطع الإنترنت أو تحديث الصفحة لا يمحو ضربة سيئة).
// بعد أي انقطاع نقرأ المستند ونكمل من نفس الضربة. قناة البث هنا للشكل فقط: عصا المنافس والرسائل السريعة و«متصل الآن».
let K = null, CUPS = [], KALL = false;
const NT = () => mode === "net" || mode === "cup", nowS = () => P && P.cup ? P.cup.now() : Date.now();
const kNm = (d, i) => clean(i ? d.bn : d.an), kVf = (d, i) => (i ? d.bv : d.av) === true ? VFB : "", kName = (d, i) => `<b data-notr>${E(kNm(d, i))}</b>${kVf(d, i)}`;
const kNum = v => `<bdi dir="ltr" data-notr>${v}</bdi>`, kBo = bo => bo === 1 ? "<span>شوط واحد</span>" : `<span>الأفضل من</span> ${kNum(bo)}`;
const kScore = d => `<div class="bl-ksc"><span>${kName(d, 0)}</span><b dir="ltr" data-notr>${d.sc[0]}</b><i>–</i><b dir="ltr" data-notr>${d.sc[1]}</b><span>${kName(d, 1)}</span></div>`;
const kTime = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") };
const KRULE = "60 ثانية لكل ضربة، ومعك 5 دقائق وقت إضافي للمباراة كلها، تُخصم منها أي زيادة سواء للتفكير أو لانقطاع الإنترنت. إن انقطع اتصالك أو أُغلقت الصفحة، ارجع إلى المباراة من القائمة وأكمل من نفس الضربة.";
// (v552) see = مشاهدة: قراءة المستند والاستماع فقط، بلا أي نداء للسيرفر الحكم
function cupOpen(id, see) {
  if (!P || !P.cup || !/^[a-z0-9]{10}$/.test(id || "")) return; menu(); mode = "";
  const k = K = { id, d: null, fr: 0, seat: -1, send: null, wire: false, tx: 0, ok: Date.now(), poll: Date.now(), inn: 0, ping: 0, seen: 0, clm: 0, bad: false, hold: false, ex: -1, vw: "", off: null, iv: 0, see: !!see, eye: 0, n: null, v: null, ev: null, rn: 0, pk: "" };
  if (see) { $("bl").classList.add("bl-sees"); $("bl-see").hidden = false; $("bl-bk").setAttribute("href", "./cup.html"); $("bl-menu").hidden = true; seeSay(["wait"], 0, 0) }
  ov(card(`<h1>جاري الدخول إلى المباراة…</h1>${see ? kBack : `<button type="button" class="bl-btn s" data-a="menu">القائمة</button>`}`));
  k.off = P.cup.watch(id, d => { if (K === k) { k.ok = Date.now(); cupDoc(d) } }); if (!see) cupIn(); k.iv = setInterval(cupTick, 500);
}
function cupClose() { const k = K; K = null; if (!k) return; clearInterval(k.iv); if (k.off) try { k.off() } catch (e) { } $("bl-eye").hidden = true; if (k.see) { if (P.cup.see) P.cup.see(k.id, false); $("bl").classList.remove("bl-sees"); $("bl-see").hidden = true; $("bl-bk").setAttribute("href", P.back || "./admin.html?tab=gmz"); need = true } const t = D.querySelector(".bl-tt"); if (t) t.textContent = "بلياردو تاسومة" }
function cupStop(h, p) { const see = K && K.see; cupClose(); netClose(); G = null; S = null; mode = ""; phase = "menu"; $("bl-hud").hidden = true; $("bl-ctl").hidden = true; ov(card(`<h1>${h}</h1><p>${p}</p>${see ? kBack : `<button type="button" class="bl-btn" data-a="menu">القائمة</button>`}`)) }
async function cupCall(op, o) {
  const k = K; if (!k) return null; const r = await P.cup.call(op, Object.assign({ id: k.id, v: C.VER }, o || {})); if (K !== k) return null;
  if (!r || r.why === "server" || r.why === "rate" || r.why === "busy" || r.why === "login") return null; // نعيد المحاولة
  k.ok = Date.now(); if (k.bad) { k.bad = false; say() }
  if (r.why === "ver") { cupStop("حدّث الصفحة", "هذه الصفحة تستخدم نسخة أقدم من اللعبة. أغلقها وافتحها من جديد ثم ارجع إلى المباراة."); return null }
  if (r.why === "gone" || r.why === "who") { cupStop("المباراة غير متاحة", "لم نجد هذه المباراة، أو أنك لست طرفاً فيها."); return null }
  if (r.d) cupDoc(r.d); return r;
}
function cupIn() { if (K && !K.see) { K.inn = Date.now(); cupCall("in") } }
// نسخة أحدث من المباراة (من الاستماع أو رد السيرفر أو القراءة الدورية)
function cupDoc(d) {
  const k = K; if (!k || !d || typeof d.r !== "number" || (k.d && d.r <= k.d.r)) return; k.d = d;
  if (k.seat < 0 && !k.see) k.seat = d.a === P.cup.me ? 0 : 1;
  if (!net && P.netm) { net = P.netm(k.id); if (net) net.on(onMsg) } // (v552) قناة المباراة: يرسل فيها طرفاها فقط (tz-bv في القواعد)
  if (k.send && (d.st !== "play" || d.fr !== k.send.fr || d.g.n > k.send.n)) k.send = null;
  cupStep();
}
// يطابق الشاشة مع المستند: يحرّك الضربة التالية، أو ينتقل للشوط التالي، أو يحمّل الحالة، أو يعلن النهاية
function cupStep() {
  const k = K, d = k && k.d; if (!d || phase === "sim" || k.hold) return;
  if (d.st === "void") { cupStop("أُلغيت المباراة", "ألغى المشرف هذه المباراة، ولن تُحسب نتيجتها."); return }
  if (d.st === "wait") { cupWait(); return }
  if (!G || mode !== "cup") { if (d.st === "done" || !d.g) cupOver(); else cupLoad(true); return }
  if (phase === "over" && d.st === "play") { cupLoad(true); return } // أعاد المشرف فتحها
  const s = G.over ? null : (d.lq || []).filter(x => x.fr === k.fr && x.n >= G.n)[0];
  // المشاهد يرى التصويب لحظة قبل الضربة (لو وصلت الحركة متأخرة عن العصا)
  if (s && s.n === G.n && k.see && k.pk !== s.k) { k.pk = s.k; k.hold = true; G.b[0].x = s.x; G.b[0].y = s.y; ang = Math.atan2(s.dy, s.dx); pw = s.p; cueShow = 1; need = true; setTimeout(() => { if (K === k) { k.hold = false; cupStep() } }, 750); return }
  if (s && s.n === G.n) { G.b[0].x = s.x; G.b[0].y = s.y; drag = ""; ang = Math.atan2(s.dy, s.dx); phase = "aim"; begin(s.dx, s.dy, s.p, s.sp, s.sd); return }
  if (d.fr !== k.fr) { if (G.over) cupBreak(); else cupLoad(false); return }
  if (G.n !== d.g.n) { cupLoad(false); if (d.st === "play") return }
  if (d.st === "done") { cupOver(); return }
  if (phase === "send" && !k.send) { phase = "aim"; pw = 0; setPw(0) }
  hud(); need = true;
}
function cupLoad(first) {
  const k = K, d = k.d; start("cup", { seat: k.seat, seed: d.sd, names: [kNm(d, 0), kNm(d, 1)] }); k.fr = d.fr; k.vw = ""; if (first) { k.seen = Date.now(); k.away = false } C.load(G, d.g); tubeSync(); aimDefault(); hud(); need = true;
  if (d.st !== "play") return;
  if (k.see) { k.rn = 0; if (!k.v) k.eye = 0; if (d.g.n === 0) seeSay([d.bo > 1 && d.sc[0] === d.sc[1] && d.sc[0] === (d.bo - 1) / 2 ? "last" : "start"], 0, G.turn); else if (first) seeSay([C.mine(G, G.turn).length || !G.grp[G.turn] ? "miss" : "eight"], 2, C.mine(G, G.turn).length || !G.grp[G.turn] ? 1 - G.turn : G.turn) }
  if (d.g.n === 0 && d.fr === 1) showVS(); else if (k.see) return; else if (first) toast("عدت إلى المباراة من نفس الضربة.");
}
// شاشة الانتظار قبل البداية
function cupWait() {
  const k = K, d = k.d, on = i => i === k.seat || nowS() - d.rd[i] < 45000, vw = "w" + on(0) + on(1) + d.r; if (k.vw === vw.replace(/\d+$/, "")) return; k.vw = vw.replace(/\d+$/, "");
  const pl = i => `<div class="bl-krd${on(i) ? " on" : ""}">${kName(d, i)}<small>${on(i) ? "جاهز" : "لم يدخل بعد"}</small></div>`;
  phase = "menu"; ov(card(`<h1>كأس ذيب</h1><p class="bl-kbo"><span>${d.ty ? "تجربة البطولة" : "مباراة رسمية"}</span> · ${kBo(d.bo)}</p>${pl(0)}${pl(1)}${k.see ? `<p>تبدأ المشاهدة وحدها عندما يدخل اللاعبان.</p>${kBack}` : `<p>تبدأ المباراة وحدها عندما يكون الاثنان هنا.</p><small>${KRULE}</small><button type="button" class="bl-btn s" data-a="menu">القائمة</button>`}`));
}
// بين الأشواط
function cupBreak() {
  const k = K, d = k.d, b = d.bd[k.fr - 1]; k.hold = true; phase = "over"; snd("up", 0.8);
  ov(card(`<h1><span>انتهى الشوط</span> ${kNum(k.fr)}</h1><p>${b ? `<span>الفائز بالشوط:</span> ${kName(d, b.w)}` : ""}</p>${kScore(d)}<p><span>يكسر الشوط التالي:</span> ${kName(d, (d.f1 + d.fr - 1) % 2)}</p>`));
  setTimeout(() => { if (K !== k) return; k.hold = false; cupLoad(false); if (k.d.g.n > 0 || k.d.st !== "play") cupStep() }, 4200);
}
function cupOver() {
  const k = K, d = k.d, me1 = d.wn === k.seat; phase = "over"; pw = 0; setPw(0); if (G) hud(); snd(me1 ? "up" : "pot", 1); $("bl-chb").hidden = true;
  const why = k.see ? { time: "انتهى الوقت الكامل للخاسر.", quit: "انسحب الخاسر من المباراة.", admin: "حسم المشرف نتيجة المباراة." }[d.why] || "" : { time: me1 ? "انتهى الوقت الكامل لمنافسك." : "انتهى وقتك الكامل.", quit: me1 ? "انسحب منافسك من المباراة." : "انسحبت من المباراة.", admin: "حسم المشرف نتيجة المباراة." }[d.why] || "";
  const fr = (d.bd || []).map((b, i) => `<li><span>الشوط رقم</span> ${kNum(i + 1)}: ${kName(d, b.w)} <small><span>الكرات الباقية للمنافس:</span> ${kNum(b.lf[1 - b.w])}</small></li>`).join("");
  ov(card(`<h1 class="bl-win">${k.see ? "انتهت المباراة" : me1 ? "فزت بالمباراة" : "خسرت المباراة"}</h1>${k.see ? `<p><span>الفائز:</span> ${kName(d, d.wn)}</p>` : ""}${why ? `<p>${why}</p>` : ""}${kScore(d)}${fr ? `<ul class="bl-kfr">${fr}</ul>` : ""}${k.see ? kBack : d.ty ? `<a class="bl-btn" href="./cup.html?try=1">ارجع إلى التجربة</a><button type="button" class="bl-btn s" data-a="menu">القائمة</button>` : `<small>النتيجة محفوظة في المنصة، ولا يلزم أي إجراء منك.</small><button type="button" class="bl-btn" data-a="menu">القائمة</button>`}`));
}
// الضربة: تُرسل أولاً، وتتحرك الكرات عندما يعتمدها السيرفر
function cupShoot(dx, dy, p, sp, sd) {
  let key = "k"; for (let i = 0; i < 11; i++) key += "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)];
  K.send = { fr: K.fr, n: G.n, k: key, dx, dy, p, sp, sd, x: G.b[0].x, y: G.b[0].y }; phase = "send"; lock = false; spSet(0, 0); spOpen(false); say(); need = true; cupSend();
}
async function cupSend() {
  const k = K, s = k && k.send; if (!s || k.wire) return; k.wire = true; k.tx = Date.now(); const r = await cupCall("shot", s); k.wire = false;
  if (K !== k || k.send !== s || !r) return; // بلا رد: cupTick يعيد نفس الضربة بنفس رقمها، فلا تُحسب مرتين
  k.send = null; if (!r.ok) toast(r.why === "place" ? "لا يمكن وضع الكرة البيضاء هنا. اختر مكاناً آخر." : "لم تُقبل الضربة، فأعدها.");
  if (phase === "send") { phase = "aim"; pw = 0; setPw(0) } cupStep(); say(); need = true;
}
function cupTick() {
  const k = K, t = Date.now(); if (!k) return; const d = k.d;
  if (k.send && !k.wire && t - k.tx > 1500) cupSend();
  if ((!d || d.st === "wait") && t - k.inn > (d ? 15000 : 4000)) cupIn();
  if (t - k.poll > 5000) { k.poll = t; P.cup.get(k.id).then(x => { if (K !== k || !x) return; k.ok = Date.now(); if (k.bad) { k.bad = false; say() } cupDoc(x) }, () => { }) }
  if (!k.bad && t - k.ok > 11000) { k.bad = true; say() }
  if (d && d.tk && P.cup.see && t - k.eye > (k.see ? 20000 : 30000) && (d.st === "play" || d.st === "wait")) { k.eye = t; P.cup.see(k.id, k.see).then(r => { if (K !== k || !r) return; k.n = Math.max(0, Math.floor(+r.n || 0)); k.v = Array.isArray(r.v) ? r.v : null; eyes() }) }
  if (!d) return; if (d.st === "wait") { cupWait(); return } if (d.st !== "play") return;
  if (k.see) { kClk(); const w = nowS() - d.t0; if (phase === "aim" && !k.hold && G && k.fr === d.fr && G.n === d.g.n && w > 32000) { const x = w > CLK * 1000 ? "extra" : "slow", z = x + d.r; if (k.sl !== z) { k.sl = z; seeSay([x], 0, d.g.turn) } } return }
  if (t - k.ping > 3000) { k.ping = t; tx({ k: "ping" }); const o = t - k.seen > 12000; if (o !== k.away) { k.away = o; say() } }
  kClk(); const i = d.g.turn; if (i !== k.seat && nowS() - d.t0 > CLK * 1000 + d.bk[i] + 2600 && t - k.clm > 4000) { k.clm = t; cupCall("time") }
}
// الساعة: دقيقة الضربة ثم الوقت الإضافي (بساعة القاعدة)
function kClk() {
  const k = K, d = k && k.d; if (!d || !G || mode !== "cup") return; const run = d.st === "play" && phase !== "sim" && !G.over && k.fr === d.fr && G.n === d.g.n, l = CLK * 1000 - Math.max(0, nowS() - d.t0);
  for (let i = 0; i < 2; i++) { const e = $("bl-k" + i), b = $("bl-t" + i), on = run && d.g.turn === i, left = d.bk[i] + (on && l < 0 ? l : 0); e.hidden = !on; if (on) { e.style.width = Math.max(0, l / CLK / 10).toFixed(1) + "%"; e.classList.toggle("w", l < 15000) } b.hidden = false; b.textContent = kTime(left); b.classList.toggle("w", (on && l < 0) || left < 60000) }
  if (run && d.g.turn === k.seat && l < 0 && k.ex !== d.r && d.bk[k.seat] + l > 0) { k.ex = d.r; toast("انتهت دقيقة الضربة، وبدأ الخصم من وقتك الإضافي.") }
}
function kHud() {
  const on = mode === "cup" && K && K.d, d = on && K.d; for (let i = 0; i < 2; i++) { const s = $("bl-s" + i); s.hidden = !on; if (on) s.textContent = String(d.bd.slice(0, Math.max(0, K.fr - (G.over ? 0 : 1))).filter(b => b.w === i).length); if (!on) $("bl-t" + i).hidden = true }
  $("bl-hud").classList.toggle("k", !!on); if (!on) return; D.querySelector(".bl-tt").innerHTML = d.bo === 1 ? "كأس ذيب" : `<span>كأس ذيب</span> · <span>الشوط رقم</span> ${kNum(K.fr)} <span>من</span> ${kNum(d.bo)}`; kClk();
}
function kMsg(m) {
  K.seen = Date.now(); if (K.away) { K.away = false; say() } if (!G || mode !== "cup") return;
  if (m.k === "say") { const t = Date.now(), by = K.see ? m.s : 1 - seat; if ((by === 0 || by === 1) && SK.sayOk(m.i) && t - chR > 1000) { chR = t; bub(by, SK.SAYS[m.i]) } }
  else if (m.k === "aim" && !(K.see && (K.hold || m.s !== G.turn)) && phase === "aim" && G.turn !== seat && m.n === G.n && fin(m.a) && fin(m.p)) { ang = m.a; pw = Math.max(0, Math.min(1, m.p)); if (G.hand && fin(m.x) && fin(m.y)) C.place(G, m.x, m.y); need = true }
}
// ===== 👀 (v552) المشاهدة: لوحة ذيب والتوقعات وعدد المشاهدين =====
const kBack = `<a class="bl-btn s" href="./cup.html">جدول الكأس</a>`;
const EYE = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`;
// اللاعبان يريان كم زميلاً يشاهدهما (العدد فقط)
function eyes() { const k = K, e = $("bl-eye"); if (!k) return; if (k.see) { seeDraw(); return } e.hidden = !k.n; if (k.n) e.innerHTML = EYE + `<span>المشاهدون الآن:</span><b dir="ltr" data-notr>${k.n}</b>` }
function seeSay(ev, i, by) { const k = K; if (!k || !k.see) return; k.ev = { ev, i, by }; seeDraw() }
function seeShot(res, by, n) {
  const k = K; if (!k || !k.see) return; const own = G.grp[by], got = res.foul ? 0 : res.pots.filter(i => i && i !== 8 && (!own || (i < 8 ? 1 : 2) === own)).length;
  k.rn = (k.ln === by && !res.foul ? k.rn : 0) + got; k.ln = by; const run = k.rn; if (!res.cont) k.rn = 0;
  seeSay(eventOf({ r: res, by, brk: n === 0, got, run, left: [0, 1].map(j => G.grp[j] ? C.mine(G, j).length : -1) }), n, by);
}
function seeDraw() {
  const k = K, d = k && k.d, el = $("bl-see"); if (!k || !k.see) return; const q = k.ev, nm = d ? [kNm(d, 0), kNm(d, 1)] : ["", ""], f = face(q.ev), v = k.v, sum = v ? v[0] + v[1] : 0, pc = sum ? Math.round(v[0] * 100 / sum) : 0;
  const PHN = { g: "دور المجموعات", s: "نصف النهائي", f: "المباراة النهائية" }, live = d && d.st === "play";
  const line = parts(q.ev, q.i, q.by, nm).map(x => x.b != null ? `<b data-notr>${E(x.b)}</b>` : x.k != null ? kNum(x.k) : `<span>${x.t}</span>`).join("");
  const h = `<p class="bl-sel">${live ? `<em>مباشر</em>` : ""}<b>${d && d.tk ? PHN[d.tk.charAt(0)] || "" : ""}</b>${k.n ? `<span class="n"><span>المشاهدون الآن:</span> ${kNum(k.n)}</span>` : ""}</p><div class="bl-set"><p class="bl-seb" aria-live="polite"><span>${line}</span></p><img src="${f}" alt="" decoding="async"></div>`
    + (sum ? `<div class="bl-sev"><p><span><b data-notr>${E(nm[0])}</b> ${kNum(pc + "%")}</span><span><b data-notr>${E(nm[1])}</b> ${kNum(100 - pc + "%")}</span></p><div class="b"><i style="width:${pc}%"></i></div><small>توقعات الإدارة قبل المباراة</small></div>` : "");
  if (h !== k.vh) { k.vh = h; el.innerHTML = h }
}
function cupAsk(back) { const b = back ? ' data-b="1"' : ""; ov(card(`<h1>الخروج من المباراة الرسمية؟</h1><p>المباراة محفوظة وترجع إليها من القائمة، لكن وقتك مستمر أثناء غيابك. أما الانسحاب فيُحسب خسارة نهائية.</p><button type="button" class="bl-btn" data-a="close">متابعة اللعب</button><button type="button" class="bl-btn s" data-a="kout"${b}>خروج مؤقت</button><button type="button" class="bl-btn s" data-a="kquit"${b}>انسحاب نهائي</button>`)) }
function cupQuitAsk() { ov(card(`<h1>تأكيد الانسحاب</h1><p>يفوز منافسك بالمباراة الرسمية فوراً، ولا يمكنك التراجع.</p><button type="button" class="bl-btn" data-a="close">متابعة اللعب</button><button type="button" class="bl-btn s" data-a="kquit2">أنسحب من المباراة</button>`)) }
async function cupQuit(b) { b.disabled = true; const r = await cupCall("quit"); if (!r && K) { ov(""); toast("لا يوجد اتصال الآن. لم يُسجَّل الانسحاب.") } }
// مبارياتي الرسمية في القائمة
function cupList() {
  const el = $("bl-cups"); if (!el) return; const L = CUPS.filter(d => d.st === "wait" || d.st === "play").sort((a, b) => (a.st === "play" ? 0 : 1) - (b.st === "play" ? 0 : 1) || (a.wt || a.at) - (b.wt || b.at)), more = L.length > 2 && !KALL;
  const en = !!(window.TZL && window.TZL.lang === "en"), PHN = { g: "دور المجموعات", s: "نصف النهائي", f: "المباراة النهائية" };
  el.innerHTML = (more ? L.slice(0, 1) : L).map(d => { const s = d.a === P.cup.me ? 0 : 1; return `<button type="button" class="bl-kup" data-a="cup" data-v="${E(d.id)}"><b>${d.tk ? `<span>${d.ty ? "تجربة البطولة" : "كأس ذيب"}</span> · <span>${PHN[d.tk.charAt(0)] || ""}</span>` : "كأس ذيب: مباراة رسمية"}</b><span><span>ضد</span> ${kName(d, 1 - s)}</span><small>${d.wt && d.st === "wait" ? `<bdi data-notr>${E(whenTxt(d.wt, en, nowS()))}</bdi> · ` : ""}${kBo(d.bo)}${d.st === "play" ? ` · <span>النتيجة الآن:</span> ${kNum(d.sc[s] + " – " + d.sc[1 - s])} · <span>${d.g && d.g.turn === s ? "دورك الآن" : "جارية الآن"}</span>` : ""}</small><em>${d.st === "play" ? "أكمل المباراة" : "ادخل المباراة"}</em></button>` }).join("") + (more ? `<button type="button" class="bl-kal" data-a="kall"><span>كل مبارياتك في الكأس</span> ${kNum(L.length)}</button>` : "") + (CUPS.some(d => d.tk) ? `<a class="bl-kal" href="./cup.html">جدول الكأس والترتيب</a>` : "");
}

// ===== التشغيل =====
try { QL = Math.max(0.5, Math.min(1, +sessionStorage.getItem("bl_ql") || 1)) } catch (e) { }
for (const e of ["pointerdown", "pointerup", "touchend", "keydown"]) window.addEventListener(e, sndOpen, { capture: true, passive: true }); setTimeout(sndWarm, 300);
build(); gfx(); if (!NOGL) warm(() => { if (G || !TBD || !V.cw) return; const q = D.createElement("canvas"), k = V.s * V.td, T = SK.TABLES[tabId] || SK.TABLES[0], K = TK(k, V.port); q.width = Math.round(V.cw * V.td); q.height = Math.round(V.ch * V.td); table(q.getContext("2d"), T, K, V.port ? [0, k, -k, 0, V.e * V.td, V.f * V.td] : [k, 0, 0, k, V.ox * V.td, V.oy * V.td], d => SK.drawDecal(d, T, K)) }); bind(); turnFix(); intro();
setTimeout(() => { if (G || !GLB || GLB.dead) return; try { GLB.begin(); GLB.shadow(-50, -50, 9, 1); GLB.ball({ x: -50, y: -50, r: 9, id: 9, m: [1, 0, 0, 0, 1, 0, 0, 0, 1], port: false }); GLB.begin() } catch (e) { } }, 350); // أول كرة تُجهّز برنامجها والافتتاحية مظلمة
// (v556) الطاولة تُرسم من جديد لو ضاعت صورتها (ضغط على كارت الشاشة، أو الرجوع من تطبيق آخر)
{ const re = () => { TKEY = ""; resize(); need = true }; onlost(re); for (const id of ["bl-tb", "bl-cv", "bl-gb"]) { const c = $(id); if (!c) continue; c.addEventListener("contextlost", () => { c.style.visibility = "hidden" }); c.addEventListener("contextrestored", () => { c.style.visibility = ""; re() }) } D.addEventListener("visibilitychange", () => { if (D.visibilityState === "visible") re(); else if (HALT) HALT() }) } requestAnimationFrame(frame);
try { if (D.fonts && D.fonts.load) D.fonts.load("800 40px Cairo", "0123456789TASOOMA").then(() => { if (GLB) GLB.font(); resize() }, () => { }) } catch (e) { }
ov(`<div class="bl-card"><h1>بلياردو تاسومة</h1><p>جاري التحميل…</p></div>`);
Promise.resolve(window.BLP).then(api => {
  P = api || {};
  if (P.back) $("bl-bk").setAttribute("href", P.back);
  if (P.block) { ov(`<div class="bl-card"><h1>بلياردو تاسومة</h1><p>${P.block}</p><a class="bl-btn" href="${E(P.back || "./admin.html")}">رجوع</a></div>`); return }
  if (P.me) me = { w: +P.me.w || 0, l: +P.me.l || 0, p: +P.me.p || 0, cn: SK.cnOf(P.me.cn) };
  if (Array.isArray(P.own)) own = P.own.filter(z => typeof z === "string");
  prefs(); resize();
  // 🏆 (v550) مبارياتي الرسمية تظهر أول القائمة، ورابط المباراة يفتحها مباشرة
  if (P.cup) P.cup.mine(a => { CUPS = a; if (phase === "menu" && !G) cupList() });
  const kq = /[?&]cup=([a-z0-9]{10})(?:&|$)/.exec(location.search); if (kq && P.cup) { cupOpen(kq[1]); return }
  const sq = /[?&]see=([a-z0-9]{10})(?:&|$)/.exec(location.search); if (sq && P.cup) { const id = sq[1]; P.cup.get(id).then(d => { if (d && (d.a === P.cup.me || d.b === P.cup.me)) cupOpen(id); else if (d) cupOpen(id, true); else cupStop("المباراة غير متاحة", "لم نجد هذه المباراة، أو أنها ليست من مباريات البطولة.") }, () => cupOpen(id, true)); return } // (v552)
  // (v549) مباراة مفتوحة من قبل: نتابعها أو تُحسب خسارة
  if (P.ai && (P.open || svGet())) recCheck().then(r => { if (phase !== "menu" || G) return; if (r && !r.go && r.sv.s) resumeAsk(r.sv); else menu() }, menu); else menu();
});
// للاختبار الآلي فقط (لا يغيّر شيئاً في المنصة)
window.__bl = { get G() { return G }, get phase() { return phase }, get aim() { return { ang, pw, lock, drag } }, get mode() { return mode }, get seat() { return seat }, get flip() { return FLP }, get view() { return V }, get names() { return names }, get cup() { return K }, get code() { return code }, get me() { return me }, get bet() { return { stake, mid, pend, agreed } }, get skin() { return [cueId, tabId, oppCue] }, toScr, C, SK,
  look(c, t) { cueId = c; tabId = t; resize() },
  shot(a, p) { if (!act()) return false; ang = a; pw = p; shoot(); return true }, place(x, y) { return act() && C.place(G, x, y) }, end() { if (S) { while (C.tick(S)) { } sounds(); finish() } }, get gl() { return !!GLB }, get tube() { return TUBE }, get drop() { return DROP }, get view() { return V }, get rec() { return REC }, syncT() { tubeSync() }, get ql() { return QL }, set clk(v) { clkT = Date.now() - v }, frame(n) { const t = []; for (let i = 0; i < (n || 60); i++) { const a = performance.now(); need = true; draw(); t.push(performance.now() - a) } return t }, win(w) { if (G && !G.over) { G.over = true; G.win = w; G.why = "eight"; over() } } };
