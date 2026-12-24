// 🎬 (v562) دخلة «كأس ذيب»: فيلم قصير بالصوت (cup-film-h.mp4 بالعرض وcup-film-v.mp4 للجوال بالطول، مولّدان من dev-tools/film-1224).
// يُعرض مرة واحدة لكل بطولة على كل جهاز عند فتح cup.html، ويُعاد من «شاهد دخلة البطولة». المتصفح يمنع الصوت قبل أول ضغطة، فالبداية بزر.
const CSS = `#cfm{position:fixed;inset:0;z-index:9;background:#141015;display:grid;place-items:center;opacity:0;transition:opacity .35s;overflow:hidden}#cfm.in{opacity:1}#cfm:focus{outline:0}
#cfm video,#cfm .cfm-p{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#141015;border:0}#cfm .cfm-p{object-fit:cover;opacity:.62;transition:opacity .5s}#cfm.on .cfm-p{opacity:0}
#cfm .cfm-s{position:relative;margin-bottom:34vh;display:grid;justify-items:center;gap:18px;padding:24px;text-align:center;transition:opacity .3s}#cfm.go .cfm-s{opacity:0;pointer-events:none}
#cfm .cfm-b{display:grid;justify-items:center;gap:16px;border:0;background:none;color:#fffaf3;font-size:24px;font-weight:800;padding:8px 20px;border-radius:24px}#cfm .cfm-b i{width:104px;height:104px;border-radius:50%;background:#f6c770;color:#2a1d2c;display:grid;place-items:center;transition:transform .18s}#cfm .cfm-b:hover i{transform:scale(1.06)}#cfm .cfm-b svg{width:44px;height:44px;margin-inline-start:6px}
#cfm .cfm-x{position:absolute;inset-inline-start:max(16px,env(safe-area-inset-right));top:calc(14px + env(safe-area-inset-top));min-height:46px;padding:0 22px;border-radius:99px;border:1px solid rgba(255,250,243,.35);background:rgba(20,16,21,.6);color:#fffaf3;font-weight:700;font-size:16px}
#cfm .cfm-l{position:absolute;inset-inline:0;bottom:0;height:3px;background:#f6c770;transform-origin:100% 50%;transform:scaleX(0)}@media(prefers-reduced-motion:reduce){#cfm,#cfm *{transition:none}}`;
let D = null, KEY = "";
const seen = k => { try { return localStorage.getItem("cup_film") === k } catch (e) { return true } };
const mark = k => { try { localStorage.setItem("cup_film", k) } catch (e) { } };
export const filmOn = () => !!D;
// مرة واحدة لكل بطولة (id = وقت إنشائها). لا تظهر وحدها مع توفير البيانات أو تقليل الحركة أو بلا إنترنت
export function filmAuto(id) {
  if (D || !id || KEY === String(id)) return; KEY = String(id); if (seen(KEY)) return; const c = navigator.connection;
  if (navigator.onLine === false || c && c.saveData || window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches) return; film(KEY)
}
export function film(id) {
  if (D) return; const tall = () => innerHeight > innerWidth, src = () => "./cup-film-" + (tall() ? "v" : "h") + ".mp4", back = document.activeElement, pg = document.getElementById("cup");
  if (!document.getElementById("cfmcss")) { const s = document.createElement("style"); s.id = "cfmcss"; s.textContent = CSS; document.head.appendChild(s) }
  const d = document.createElement("div"); d.id = "cfm"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "دخلة البطولة"); d.tabIndex = -1;
  d.innerHTML = `<video playsinline preload="metadata"></video><img class="cfm-p" src="./cup-film.jpg" alt=""><div class="cfm-s"><button type="button" class="cfm-b"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.500v15a1 1 0 0 0 1.540.840l11.500-7.500a1 1 0 0 0 0-1.680L8.540 3.660A1 1 0 0 0 7 4.500z"/></svg></i><span>شاهد دخلة البطولة</span></button></div><button type="button" class="cfm-x">تخطَّ</button><div class="cfm-l"></div>`;
  document.body.appendChild(d); D = d; const v = d.querySelector("video"), ln = d.querySelector(".cfm-l"); v.src = src(); if (pg) pg.setAttribute("inert", ""); document.documentElement.style.overflow = "hidden"; requestAnimationFrame(() => { d.classList.add("in") }); d.focus({ preventScroll: true });
  let end = false, dir = tall();
  const close = () => { if (end) return; end = true; if (id) mark(id); removeEventListener("resize", turn); document.removeEventListener("keydown", key, true); v.pause(); d.classList.remove("in"); if (pg) pg.removeAttribute("inert"); document.documentElement.style.overflow = ""; setTimeout(() => { v.removeAttribute("src"); v.load(); d.remove(); D = null; if (back && back.focus) try { back.focus({ preventScroll: true }) } catch (e) { } }, 380) };
  // لفّ الجوال أثناء العرض: نفس اللحظة من النسخة المناسبة للشاشة
  const turn = () => { if (tall() === dir || end) return; dir = tall(); const t = v.currentTime, on = d.classList.contains("go"); v.src = src(); if (on) { v.addEventListener("loadedmetadata", () => { v.currentTime = t; const p = v.play(); if (p) p.catch(() => { }) }, { once: true }) } };
  const key = e => { if (e.key === "Escape") { e.preventDefault(); close() } else if (e.key === "Tab") { e.preventDefault(); const b = d.classList.contains("go") ? [d.querySelector(".cfm-x")] : [d.querySelector(".cfm-b"), d.querySelector(".cfm-x")]; b[(b.indexOf(document.activeElement) + 1) % b.length].focus() } };
  d.querySelector(".cfm-x").addEventListener("click", close); d.querySelector(".cfm-b").addEventListener("click", () => { d.classList.add("go"); d.focus({ preventScroll: true }); const p = v.play(); if (p) p.catch(() => { if (!end) d.classList.remove("go", "on") }) });
  v.addEventListener("playing", () => d.classList.add("on")); v.addEventListener("ended", close); v.addEventListener("error", () => { if (v.getAttribute("src")) close() }); v.addEventListener("timeupdate", () => { if (v.duration) ln.style.transform = "scaleX(" + v.currentTime / v.duration + ")" });
  addEventListener("resize", turn); document.addEventListener("keydown", key, true)
}
