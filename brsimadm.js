// 🧪 (v554، 24 ديسمبر 2026، طلب محمد: «حاجة في لوحة التحكم تورينا شكل المنصة عند الفرع بكل اللي فيها ونتفاعل معاها ومتسمعش في أي فروع»)
// (v557، طلب محمد: «عايز محاكي للكل وكمان أقدر أتحكم في حجم شاشة الموبايل») كل الحسابات على نفس البيانات التجريبية، ومقاس شاشة يُختار أو يُسحب.
// قسم «المحاكي» (الأدمن الأصلي ومالك النظام): إطار معزول يفتح brsim.html = الصفحة الحقيقية نفسها (الفرع أو اللوحة أو السائق) على بيانات في الذاكرة.
// ⚠️ العزل من سمة sandbox: بلا allow-same-origin إطلاقاً (وإلا رأى الإطار دخول الأدمن وتخزينه)، وبلا نوافذ ولا تنقّل للصفحة الأم.
//    والقفل الثاني في brsim.html (المتصفح يمنع أي اتصال خارج ملفات الموقع)، والثالث في brsim-env.js وbrsim-db.js.
// الإطار ثابت خارج #tzm (مثل الورقة اليدوية)، فلا يضيع ما فيه عند تحديث اللوحة أو الانتقال لقسم آخر.
export const SANDBOX = "allow-scripts allow-forms allow-modals allow-downloads";
const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// الحسابات: [المجموعة، [[المفتاح في ACC بملف brsim-data2.js، الاسم، الصفحة، الأحداث التي تصله]]]
export const WHOS = [
  ["الفرع", [["br", "حساب الفرع", "index", "ord tro near msg ann pay"], ["be", "موظف فرع بجواله", "admin", "wmsg"]]],
  ["الإدارة", [["co", "مالك النظام", "admin", "bnk vexp bord bexp bday bcs bmsg"], ["wh", "مدير المستودع", "admin", "bord bmsg bexp bmnt bgift bcs"], ["v", "متابع (مشاهدة فقط)", "admin", "bord bexp bmnt"]]],
  ["المستودع والمالية", [["req", "مسؤول الطلبات", "admin", "bord bmsg wmsg"], ["fl", "مسؤول السيارات", "admin", "bord wmsg"], ["acc", "محاسب الفروع", "admin", "bexp bday bmsg wmsg"], ["fin", "المدير المالي", "admin", "bnk vexp mdl wmsg"], ["card", "حامل بطاقة الشركة", "admin", "wmsg"], ["pur", "مسؤول المشتريات", "admin", "wmsg"], ["stk", "محلل المخزون", "admin", "wmsg"]]],
  ["باقي الأقسام", [["sup", "مشرف الفروع", "admin", "blv bmsg wmsg"], ["hr", "الموارد البشرية", "admin", "blv wmsg"], ["gm", "مدير التسويق", "admin", "mdl bgift wmsg"], ["mk", "فريق التسويق", "admin", "wmsg"], ["eng", "مهندس الصيانة", "admin", "bmnt bmsg wmsg"], ["cs", "خدمة العملاء", "admin", "bcs bmsg wmsg"]]],
  ["السائقون", [["drv", "السائق", "driver", "dord derr wmsg"], ["ext", "السائق الخارجي (بالرابط)", "ext", ""]]]
];
const EV = { ord: "طلب أنشأه المستودع للفرع", tro: "تحويل مطلوب من الفرع", near: "السائق اقترب من الفرع", msg: "رسالة من المستودع", ann: "تعميم من الإدارة", pay: "مبلغ جديد في العهدة", bord: "طلب جديد من الفرع", bmsg: "رسالة من الفرع", bexp: "مصروف جديد من الفرع", bday: "يومية وصلت من الفرع", bmnt: "بلاغ صيانة من الفرع", bgift: "طلب هدية من الفرع", bcs: "شكوى عميل من الفرع", blv: "طلب إجازة لموظف فرع", vexp: "عملية جديدة ببطاقة الشركة", bnk: "طلب تحويل بنكي", mdl: "اتفاق مؤثر ينتظر التعميد", wmsg: "رسالة من مدير المستودع", dord: "طلب جديد معيّن للسائق", derr: "مشوار جديد للسائق" };
// مقاسات جاهزة للجوال (بالنقاط، كما تراها الصفحة)
const SZ = [[320, 568, "صغير جداً"], [360, 640, "أندرويد صغير"], [360, 800, "أندرويد متوسط"], [412, 915, "أندرويد كبير"], [375, 667, "آيفون صغير"], [390, 844, "آيفون عادي"], [430, 932, "آيفون كبير"], [768, 1024, "جهاز لوحي"]];
const LIM = [240, 1400], NOTE = "بيانات تجريبية، ولا يصل أي شيء من هنا إلى أي حساب حقيقي.";
const CSS = `
.tzs>#bsm{position:fixed;z-index:10;top:calc(var(--tzt-h) + env(safe-area-inset-top,0px));right:var(--tzn-w);left:0;bottom:0;display:none;grid-template-rows:auto auto minmax(0,1fr);background:var(--bg,#ebe0d1)}
html.tz-en .tzs>#bsm{right:0;left:var(--tzn-w)}.tzs>#bsm.on{display:grid}html.bsm-open #theeb{display:none!important}
.bsm-b{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 16px;background:var(--card,#fffaf3);border-bottom:1px solid var(--line,#e3d5c3)}
.bsm-b button,.bsm-b select,.bsm-z button,.bsm-z select,.bsm-z input{font:inherit;font-size:14px;font-weight:700;min-height:40px;border-radius:12px;border:1px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);color:var(--ink,#2a1d2c);padding:0 12px;cursor:pointer;max-width:100%;margin:0;width:auto}
.bsm-b .bsm-p{background:#5f3a59;border-color:#5f3a59;color:#fffaf3}
.bsm-n{flex:1 1 240px;min-width:0;font-size:13px;line-height:1.6;color:var(--mut,#74687a)}.bsm-n b{color:var(--ink,#2a1d2c)}
.bsm-z{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;padding:8px 16px}.bsm-z button,.bsm-z select,.bsm-z input{min-height:36px;font-size:13px}
.bsm-v{display:inline-flex;border:1px solid var(--line,#e3d5c3);border-radius:12px;overflow:hidden}.bsm-z .bsm-v button{border:0;border-radius:0}.bsm-z .bsm-v button[aria-pressed=true]{background:#2a1d2c;color:#fffaf3}
.bsm-d2{display:inline-flex;align-items:center;gap:6px;direction:ltr}.bsm-z .bsm-d2 input{width:68px;padding:0 6px;text-align:center;cursor:text}
.bsm-sz{display:contents}.bsm-z.bsm-dk .bsm-sz{display:none}
.bsm-s{overflow:auto;display:grid;min-height:0;min-width:0;direction:ltr}.bsm-pad{margin:auto;padding:12px 26px 26px;position:relative}
.bsm-w{position:relative;overflow:hidden;background:#fffaf3}.bsm-w iframe{position:absolute;top:0;left:0;border:0;transform-origin:0 0}
.bsm-w.bsm-m{border-radius:26px;box-shadow:0 0 0 8px #2a1d2c}.bsm-dk .bsm-pad{padding:0}
.bsm-h{position:absolute;right:4px;bottom:4px;width:34px;height:34px;border:0;border-radius:50%;background:#5f3a59;color:#fffaf3;cursor:nwse-resize;touch-action:none;display:grid;place-items:center;padding:0}.bsm-h svg{width:16px;height:16px}
.bsm-dk .bsm-h{display:none}.bsm-dr iframe{pointer-events:none}.bsm-dr{user-select:none}
@media (max-width:700px){.bsm-b{padding:8px 10px;gap:6px}.bsm-b button,.bsm-b select{font-size:13px;padding:0 9px}.bsm-b select{flex:1 1 140px}.bsm-z{padding:6px 10px}.bsm-v,.bsm-d2,.bsm-z [data-bsm=z],.bsm-h{display:none}.bsm-full .bsm-pad{padding:0}.bsm-w.bsm-full{border-radius:0;box-shadow:none}.bsm-pad{padding:10px 12px}}
@media print{.tzs>#bsm{display:none!important}}`;
let X = null, box = null, fr = null, RO = null, DRG = null, ST = { br: "003", who: "br", v: {}, w: 390, h: 844, z: 0, f: 1 };
const q = s => box && box.querySelector(s), acc = k => { for (const g of WHOS) for (const a of g[1]) if (a[0] === k) return a; return null };
const keep = () => { try { localStorage.setItem("tz_sim", JSON.stringify(ST)) } catch (e) { } };
const small = () => window.innerWidth <= 700, desk = () => !small() && (ST.v[acc(ST.who)[2]] || (acc(ST.who)[2] === "admin" ? "d" : "m")) === "d", clamp = v => Math.max(LIM[0], Math.min(LIM[1], Math.round(+v) || 390));

export function initSim(ctx) {
  X = ctx; try { const o = JSON.parse(localStorage.getItem("tz_sim") || "{}"); if (/^\d{3}$/.test(o.br || "")) ST.br = o.br; if (acc(o.who)) ST.who = o.who; if (o.v && typeof o.v === "object") ST.v = o.v; if (+o.w && +o.h) { ST.w = clamp(o.w); ST.h = clamp(o.h) } ST.z = o.z ? 1 : 0; if (o.f === 0) ST.f = 0 } catch (e) { }
  window.addEventListener("message", onMsg);
}
export function stopSim() { window.removeEventListener("message", onMsg); document.documentElement.classList.remove("bsm-open"); if (RO) RO.disconnect(); RO = null; if (box) box.remove(); box = fr = null; X = null }

// on = القسم مفتوح الآن. الإطار يبقى كما هو وهو مخفي
export function showSim(host, on) {
  document.documentElement.classList.toggle("bsm-open", !!on);
  if (!on) { if (box) box.classList.remove("on"); return }
  if (!X || !host) return;
  if (!box) build(host);
  box.classList.add("on"); fit();
}
function build(host) {
  if (!document.getElementById("bsm-css")) { const s = document.createElement("style"); s.id = "bsm-css"; s.textContent = CSS; document.head.appendChild(s) }
  const L = X.branches(); if (!L.some(b => b.slice(0, 3) === ST.br)) ST.br = (L[0] || "003").slice(0, 3);
  box = document.createElement("section"); box.id = "bsm"; box.setAttribute("aria-label", "المحاكي");
  box.innerHTML = `<div class="bsm-b"><select data-bsm="who" aria-label="الحساب">${WHOS.map(g => `<optgroup label="${E(g[0])}">${g[1].map(a => `<option value="${a[0]}">${E(a[1])}</option>`).join("")}</optgroup>`).join("")}</select>
<select data-bsm="br" dir="ltr" aria-label="الفرع" data-notr>${L.map(b => `<option value="${E(b.slice(0, 3))}">${E(b)}</option>`).join("")}</select>
<button type="button" class="bsm-p" data-bsm="next" title="ينفّذ ما ينتظر غيرك خطوة واحدة: تجهيز المستودع، خروج السائق، التسليم، تأكيد الفرع، أو اعتماد المدير">الخطوة التالية</button>
<select data-bsm="ev" aria-label="حدث جديد"></select>
<button type="button" data-bsm="new">🔄 ابدأ من جديد</button><span class="bsm-n" role="status"></span></div>
<div class="bsm-z"><span class="bsm-v" role="group" aria-label="نوع الشاشة"><button type="button" data-bsm="m">📱 جوال</button><button type="button" data-bsm="d">💻 كمبيوتر</button></span>
<span class="bsm-sz"><select data-bsm="sz" aria-label="مقاس شاشة الجوال"></select><span class="bsm-d2"><input data-bsm="w" type="number" inputmode="numeric" min="${LIM[0]}" max="${LIM[1]}" aria-label="عرض شاشة الجوال" title="عرض شاشة الجوال"><span aria-hidden="true">×</span><input data-bsm="h" type="number" inputmode="numeric" min="${LIM[0]}" max="${LIM[1]}" aria-label="ارتفاع شاشة الجوال" title="ارتفاع شاشة الجوال"></span>
<button type="button" data-bsm="rot">🔄 تدوير الشاشة</button><button type="button" data-bsm="z" title="تبديل بين الحجم الحقيقي والشاشة كاملة أمامك"></button></span></div>
<div class="bsm-s"><div class="bsm-pad"><div class="bsm-w"></div><button type="button" class="bsm-h" aria-label="اسحب لتغيير المقاس" title="اسحب لتغيير المقاس"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M13 4v9H4M13 13 3 3M3 8V3h5"/></svg></button></div></div>`;
  host.appendChild(box);
  box.addEventListener("click", e => { const b = e.target.closest("button[data-bsm]"); if (!b) return; const a = b.dataset.bsm; if (a === "m" || a === "d") { ST.v[acc(ST.who)[2]] = a; size() } else if (a === "new") start(); else if (a === "next") send({ a: "next" }); else if (a === "rot") { const w = ST.w; ST.w = ST.h; ST.h = w; ST.f = 0; size() } else if (a === "z") { ST.z = ST.z ? 0 : 1; size() } });
  box.addEventListener("change", e => { const s = e.target.closest("[data-bsm]"); if (!s) return; const a = s.dataset.bsm; if (a === "who") { ST.who = s.value; go() } else if (a === "br") { ST.br = s.value; go() } else if (a === "ev") { if (s.value) send({ a: "ev", k: s.value }); s.value = "" } else if (a === "sz") { if (s.value === "f") ST.f = 1; else { const z = s.value.split("x"); if (+z[0]) { ST.w = clamp(z[0]); ST.h = clamp(z[1]) } ST.f = 0 } size() } else if (a === "w" || a === "h") { ST[a] = clamp(s.value); size() } });
  // سحب الزاوية: المقياس ثابت أثناء السحب، والجهاز في المنتصف فتزيد الحركة عرضاً من الجهتين
  const h = q(".bsm-h"); h.addEventListener("pointerdown", e => { e.preventDefault(); DRG = { x: e.clientX, y: e.clientY, w: ST.w, h: ST.h, k: scale() }; h.setPointerCapture(e.pointerId); box.classList.add("bsm-dr") });
  h.addEventListener("pointermove", e => { if (!DRG) return; ST.w = clamp(DRG.w + (e.clientX - DRG.x) * 2 / DRG.k); ST.h = clamp(DRG.h + (e.clientY - DRG.y) / DRG.k); fit() });
  const end = () => { if (!DRG) return; DRG = null; box.classList.remove("bsm-dr"); size() }; h.addEventListener("pointerup", end); h.addEventListener("pointercancel", end);
  h.addEventListener("keydown", e => { const d = { ArrowRight: [10, 0], ArrowLeft: [-10, 0], ArrowDown: [0, 10], ArrowUp: [0, -10] }[e.key]; if (!d) return; e.preventDefault(); ST.w = clamp(ST.w + d[0]); ST.h = clamp(ST.h + d[1]); size() });
  if (window.ResizeObserver) { RO = new ResizeObserver(fit); RO.observe(q(".bsm-s")) }
  start();
}
function bar() {
  const a = acc(ST.who), v = q("[data-bsm=ev]"), ev = a[3] ? a[3].split(" ") : []; q("[data-bsm=who]").value = ST.who; q("[data-bsm=br]").value = ST.br;
  v.innerHTML = `<option value="">حدث جديد</option>` + ev.map(k => `<option value="${k}">${E(EV[k])}</option>`).join(""); v.hidden = !ev.length; q("[data-bsm=next]").hidden = a[0] === "ext"; q("[data-bsm=br]").hidden = a[0] === "ext";
}
function note(t, no) {
  const n = q(".bsm-n"); if (!n) return; n.textContent = "";
  if (t) { const b = document.createElement("b"); b.textContent = t; n.appendChild(b); if (no) { const i = document.createElement("bdi"); i.dir = "ltr"; i.setAttribute("data-notr", ""); i.textContent = no; n.appendChild(document.createTextNode(" ")); n.appendChild(i) } n.appendChild(document.createElement("br")) }
  const s = document.createElement("span"); s.textContent = NOTE; n.appendChild(s);
}
// بداية جديدة: إطار جديد ببيانات جديدة
function start() {
  if (fr) fr.remove(); const H = document.documentElement, en = H.lang === "en" || H.classList.contains("tz-en");
  fr = document.createElement("iframe"); fr.setAttribute("sandbox", SANDBOX); fr.setAttribute("allow", "clipboard-write *; focus-without-user-activation *"); fr.setAttribute("referrerpolicy", "no-referrer"); fr.title = "المحاكي";
  fr.src = "./brsim.html?pg=" + acc(ST.who)[2] + "&as=" + ST.who + "&br=" + encodeURIComponent(ST.br) + "&th=" + (H.getAttribute("data-theme") === "dark" ? "dark" : "light") + "&l=" + (en ? "en" : "ar") + "&x=" + encodeURIComponent(JSON.stringify(X.branches()));
  q(".bsm-w").appendChild(fr); note(); bar(); size();
}
// تبديل الحساب أو الفرع: نفس الإطار ونفس البيانات
function go() { keep(); note(); bar(); size(); send({ a: "as", who: ST.who, br: ST.br }) }
function send(d) { if (fr && fr.contentWindow) fr.contentWindow.postMessage(Object.assign({ brsim: 1 }, d), "*") }
// رسائل الإطار: من هذا الإطار وحده. hi = فُتحت الصفحة (لو تغيّر الاختيار أثناء الفتح يُرسل من جديد)، as = دخول بحساب آخر من داخله، وt نص الحالة ويُعرض كنص لا كـ HTML
function onMsg(e) {
  const d = e.data; if (!fr || e.source !== fr.contentWindow || !d || d.brsim !== 1) return;
  if (d.as) { if (!acc(d.as) || !/^\d{3}$/.test(d.br || "")) return; if (d.hi) { if (d.as !== ST.who || d.br !== ST.br) send({ a: "as", who: ST.who, br: ST.br }); return } ST.who = d.as; ST.br = d.br; keep(); bar(); size(); return }
  note(String(d.t || "").slice(0, 120), String(d.no || "").slice(0, 40));
}
// ---------- المقاس ----------
const room = () => { const s = q(".bsm-s"); return [s.clientWidth, s.clientHeight] };
const scale = () => { if (DRG) return DRG.k; const r = room(), p = small() ? 24 : 52; return ST.z && !small() ? 1 : Math.min(1, (r[1] - (small() ? 20 : 38)) / ST.h, (r[0] - p) / ST.w) };
function size() {
  if (!box) return; keep(); const sm = small(), s = q("[data-bsm=sz]"), hit = SZ.some(z => z[0] === ST.w && z[1] === ST.h);
  s.innerHTML = (sm ? `<option value="f">شاشة هذا الجهاز</option>` : "") + SZ.map(z => `<option value="${z[0]}x${z[1]}">${E(z[2])} (${z[0]} × ${z[1]})</option>`).join("") + (hit ? "" : `<option value="c">مقاس خاص</option>`); s.value = sm && ST.f ? "f" : hit ? ST.w + "x" + ST.h : "c"; fit();
}
function fit() {
  if (!box || !fr) return; const r = room(); if (!r[0] || !r[1]) return;
  const d = desk(), full = small() && !!ST.f, b = q(".bsm-w"), w = full ? r[0] : d ? Math.max(1280, r[0]) : ST.w, k = full ? 1 : d ? r[0] / w : Math.max(.2, scale()), h = full ? r[1] : d ? Math.round(r[1] / k) : ST.h;
  b.className = "bsm-w " + (d ? "bsm-d" : full ? "bsm-full" : "bsm-m"); box.classList.toggle("bsm-dk", d); box.classList.toggle("bsm-full", full); q(".bsm-z").classList.toggle("bsm-dk", d); q(".bsm-s").style.overflow = d || full ? "hidden" : "";
  b.style.width = Math.floor(w * k) + "px"; b.style.height = Math.floor(h * k) + "px"; fr.style.width = w + "px"; fr.style.height = h + "px"; fr.style.transform = k === 1 ? "" : "scale(" + k + ")";
  box.querySelectorAll(".bsm-v button").forEach(x => x.setAttribute("aria-pressed", String((x.dataset.bsm === "d") === d)));
  q("[data-bsm=w]").value = ST.w; q("[data-bsm=h]").value = ST.h; q("[data-bsm=z]").innerHTML = ST.z ? "عرض الشاشة كاملة" : `<span>الحجم الحقيقي</span> <bdi data-notr>${Math.round(k * 100)}%</bdi>`;
}
