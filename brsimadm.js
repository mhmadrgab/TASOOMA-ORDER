// 🧪 (v554، 24 ديسمبر 2026، طلب محمد: «حاجة في لوحة التحكم تورينا شكل المنصة عند الفرع بكل اللي فيها ونتفاعل معاها ومتسمعش في أي فروع»)
// قسم «محاكي الفرع» (الأدمن الأصلي ومالك النظام): إطار معزول يفتح brsim.html = صفحة الفرع الحقيقية نفسها على بيانات تجريبية في الذاكرة.
// ⚠️ العزل من سمة sandbox: بلا allow-same-origin إطلاقاً (وإلا رأى الإطار دخول الأدمن وتخزينه)، وبلا نوافذ ولا تنقّل للصفحة الأم.
//    والقفل الثاني في brsim.html (المتصفح يمنع أي اتصال خارج ملفات الموقع)، والثالث في brsim-env.js وbrsim-db.js.
// الإطار ثابت خارج #tzm (مثل الورقة اليدوية)، فلا يضيع ما فيه عند تحديث اللوحة أو الانتقال لقسم آخر.
export const SANDBOX = "allow-scripts allow-forms allow-modals allow-downloads";
const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const EV = [["ord", "طلب أنشأه المستودع للفرع"], ["tro", "تحويل مطلوب من الفرع"], ["near", "السائق اقترب من الفرع"], ["msg", "رسالة من المستودع"], ["ann", "تعميم من الإدارة"], ["pay", "مبلغ جديد في العهدة"]];
const NOTE = "بيانات تجريبية، ولا يصل أي شيء من هنا إلى الفروع أو المستودع.";
const CSS = `
.tzs>#bsm{position:fixed;z-index:10;top:calc(var(--tzt-h) + env(safe-area-inset-top,0px));right:var(--tzn-w);left:0;bottom:0;display:none;grid-template-rows:auto minmax(0,1fr);background:var(--bg,#ebe0d1)}
html.tz-en .tzs>#bsm{right:0;left:var(--tzn-w)}.tzs>#bsm.on{display:grid}
.bsm-b{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 16px;background:var(--card,#fffaf3);border-bottom:1px solid var(--line,#e3d5c3)}
.bsm-b button,.bsm-b select{font:inherit;font-size:14px;font-weight:700;min-height:40px;border-radius:12px;border:1px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);color:var(--ink,#2a1d2c);padding:0 12px;cursor:pointer;max-width:100%}
.bsm-b .bsm-p{background:#5f3a59;border-color:#5f3a59;color:#fffaf3}
.bsm-v{display:inline-flex;border:1px solid var(--line,#e3d5c3);border-radius:12px;overflow:hidden}.bsm-b .bsm-v button{border:0;border-radius:0}.bsm-b .bsm-v button[aria-pressed=true]{background:#2a1d2c;color:#fffaf3}
.bsm-n{flex:1 1 240px;min-width:0;font-size:13px;line-height:1.6;color:var(--mut,#74687a)}.bsm-n b{color:var(--ink,#2a1d2c)}
.bsm-s{overflow:hidden;display:grid;place-items:center;min-height:0;min-width:0}
.bsm-w{position:relative;overflow:hidden;background:#fffaf3}.bsm-w iframe{position:absolute;top:0;left:0;border:0;transform-origin:0 0}
.bsm-w.bsm-m{border-radius:30px;box-shadow:0 0 0 8px #2a1d2c}
@media (max-width:700px){.bsm-b{padding:8px 10px;gap:6px}.bsm-b button,.bsm-b select{font-size:13px;padding:0 9px}.bsm-b [data-bsm=br]{flex:1 1 150px}.bsm-v{display:none}.bsm-w.bsm-m{border-radius:0;box-shadow:none}}
@media print{.tzs>#bsm{display:none!important}}`;
let X = null, box = null, fr = null, RO = null, ST = { br: "003", vw: "m" };
const q = s => box && box.querySelector(s);
const keep = () => { try { localStorage.setItem("tz_sim", JSON.stringify(ST)) } catch (e) { } };

export function initSim(ctx) {
  X = ctx; try { const o = JSON.parse(localStorage.getItem("tz_sim") || "{}"); if (/^\d{3}$/.test(o.br || "")) ST.br = o.br; if (o.vw === "d") ST.vw = "d" } catch (e) { }
  window.addEventListener("message", onMsg);
}
export function stopSim() { window.removeEventListener("message", onMsg); if (RO) RO.disconnect(); RO = null; if (box) box.remove(); box = fr = null; X = null }

// on = القسم مفتوح الآن. الإطار يبقى كما هو وهو مخفي
export function showSim(host, on) {
  if (!on) { if (box) box.classList.remove("on"); return }
  if (!X || !host) return;
  if (!box) build(host);
  box.classList.add("on"); fit();
}
function build(host) {
  if (!document.getElementById("bsm-css")) { const s = document.createElement("style"); s.id = "bsm-css"; s.textContent = CSS; document.head.appendChild(s) }
  const L = X.branches(); if (!L.some(b => b.slice(0, 3) === ST.br)) ST.br = (L[0] || "003").slice(0, 3);
  box = document.createElement("section"); box.id = "bsm"; box.setAttribute("aria-label", "محاكي الفرع");
  box.innerHTML = `<div class="bsm-b"><select data-bsm="br" dir="ltr" aria-label="الفرع" data-notr>${L.map(b => `<option value="${E(b.slice(0, 3))}">${E(b)}</option>`).join("")}</select>
<span class="bsm-v" role="group" aria-label="حجم الشاشة"><button type="button" data-bsm="m">📱 جوال</button><button type="button" data-bsm="d">💻 كمبيوتر</button></span>
<button type="button" class="bsm-p" data-bsm="next" title="يكمل المستودع خطوة واحدة: تجهيز، ثم خروج السائق، ثم التسليم، أو اعتماد ما أرسله الفرع">ردّ المستودع</button>
<select data-bsm="ev" aria-label="حدث يصل إلى الفرع"><option value="">حدث يصل إلى الفرع</option>${EV.map(e => `<option value="${e[0]}">${E(e[1])}</option>`).join("")}</select>
<button type="button" data-bsm="new">🔄 ابدأ من جديد</button><span class="bsm-n" role="status"></span></div><div class="bsm-s"><div class="bsm-w"></div></div>`;
  host.appendChild(box); q("[data-bsm=br]").value = ST.br;
  box.addEventListener("click", e => { const b = e.target.closest("button[data-bsm]"); if (!b) return; const a = b.dataset.bsm; if (a === "m" || a === "d") { ST.vw = a; keep(); fit() } else if (a === "new") start(); else if (a === "next") send({ a: "next" }) });
  box.addEventListener("change", e => { const s = e.target.closest("select[data-bsm]"); if (!s) return; if (s.dataset.bsm === "br") { ST.br = s.value; keep(); start() } else if (s.value) { send({ a: "ev", k: s.value }); s.value = "" } });
  if (window.ResizeObserver) { RO = new ResizeObserver(fit); RO.observe(q(".bsm-s")) }
  start();
}
function note(t, no) {
  const n = q(".bsm-n"); if (!n) return; n.textContent = "";
  if (t) { const b = document.createElement("b"); b.textContent = t; n.appendChild(b); if (no) { const i = document.createElement("bdi"); i.dir = "ltr"; i.setAttribute("data-notr", ""); i.textContent = no; n.appendChild(document.createTextNode(" ")); n.appendChild(i) } n.appendChild(document.createElement("br")) }
  const s = document.createElement("span"); s.textContent = NOTE; n.appendChild(s);
}
function start() {
  if (fr) fr.remove(); const H = document.documentElement, en = H.lang === "en" || H.classList.contains("tz-en");
  fr = document.createElement("iframe"); fr.setAttribute("sandbox", SANDBOX); fr.setAttribute("allow", "clipboard-write *; focus-without-user-activation *"); fr.setAttribute("referrerpolicy", "no-referrer"); fr.title = "محاكي الفرع";
  fr.src = "./brsim.html?br=" + encodeURIComponent(ST.br) + "&th=" + (H.getAttribute("data-theme") === "dark" ? "dark" : "light") + "&l=" + (en ? "en" : "ar");
  q(".bsm-w").appendChild(fr); note(); fit();
}
function send(d) { if (fr && fr.contentWindow) fr.contentWindow.postMessage(Object.assign({ brsim: 1 }, d), "*") }
// رسائل الإطار: نص الحالة فقط، ويُعرض كنص لا كـ HTML، ومن هذا الإطار وحده
function onMsg(e) { if (!fr || e.source !== fr.contentWindow || !e.data || e.data.brsim !== 1) return; if (/^\d{3}$/.test(e.data.br || "")) { ST.br = e.data.br; keep(); q("[data-bsm=br]").value = ST.br; return } note(String(e.data.t || "").slice(0, 120), String(e.data.no || "").slice(0, 40)) }
// الجوال 390×844، والكمبيوتر بعرض 1280 على الأقل، والاثنان يصغّران ليظهرا كاملين. على شاشة الجوال نفسها: الإطار بعرض الشاشة
function fit() {
  if (!box || !fr) return; const s = q(".bsm-s"), W = s.clientWidth, Hh = s.clientHeight; if (!W || !Hh) return;
  const small = window.innerWidth <= 700, m = small || ST.vw === "m", w = small ? W : m ? 390 : Math.max(1280, W);
  const k = small ? 1 : m ? Math.min(1, (Hh - 40) / 844) : W / w, h = small ? Hh : m ? 844 : Math.round(Hh / k), b = q(".bsm-w");
  b.className = "bsm-w " + (m ? "bsm-m" : "bsm-d"); b.style.width = Math.floor(w * k) + "px"; b.style.height = Math.floor(h * k) + "px";
  fr.style.width = w + "px"; fr.style.height = h + "px"; fr.style.transform = k === 1 ? "" : "scale(" + k + ")";
  box.querySelectorAll(".bsm-v button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.bsm === ST.vw)));
}
