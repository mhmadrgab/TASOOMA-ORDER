// 🧺 «مخزوني» عند الفرع (v470، ومن الصفر في v545، 23 ديسمبر 2026)
// طلب محمد: «موظفين الفروع مش خبراء… عايزين يديهم المعلومات جاهزة وهما ياخدوا القرارات، وشكله أجمل وأبسط، وميكونش فيه مبالغ بالريال».
//   البداية = سطر عن أمس + خانة بحث (عندنا المقاس؟) + «مهام اليوم»: استلموا · اطلبوا · تأكدوا · اعرضوا. كل مهمة صفحة واحدة فيها القائمة جاهزة والزر.
//   صفحة الصنف: رفّ المقاسات لكل لون، والضغط على مقاس يقول ماذا نقول للزبون (موجود / يُطلب من المستودع / البديل).
// البيانات: stkpub/s{كود الفرع} وحده (القواعد لا تعطي الفرع غيره)، يكتبه السيرفر من برنامج الربط كل ساعة. الحساب كله في brmycore.js.
// ما أنجزه الفرع من مهام العرض والتأكد يُحفظ على الجهاز فقط (tz_bmy_{كود}). كلاسات bmy-، أزرار data-bmy.
import { doc, getDoc } from "./fb.js";
import * as M from "./brmycore.js";

const g = id => document.getElementById(id);
const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const F = n => Math.round(+n || 0).toLocaleString("en-US");
const nm = s => `<bdi data-notr>${E(s)}</bdi>`;
const MORE = 12, REDO = 14 * 864e5;

let X = null, U = null, AT = 0, TM = 0, BUSY = false, LAST = "", PULLED = 0, DAY = "", DONE = null, TOLD = {};
let PAGE = { p: "home" }, TRAIL = [], QTY = new Map(), SHOWN = MORE, MEMO = null;

/* ───────────── البداية والنهاية ───────────── */

/** ctx: { db, toast, code, nav(), go(قسم), chat(), reqs() = طلبات الفرع, sheet() = أسطر ورقة الطلب, upc(رقم) = {c,cl,z}, need(عدد, فتح) } */
export function initBrMy(ctx) {
  stopBrMy(); X = ctx; css();
  document.addEventListener("click", onClick); document.addEventListener("keydown", onKey); document.addEventListener("input", onInput); document.addEventListener("visibilitychange", onSee);
  pull(); TM = setInterval(() => { if (X && !document.hidden) pull() }, 10 * 60000);
}
export function stopBrMy() {
  if (TM) clearInterval(TM); TM = 0;
  document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); document.removeEventListener("input", onInput); document.removeEventListener("visibilitychange", onSee);
  const h = g("bmy"); if (h) h.remove(); document.documentElement.classList.remove("bmy-ord");
  if (X && X.need) X.need(0, null);
  X = null; U = null; AT = 0; LAST = ""; PAGE = { p: "home" }; TRAIL = []; QTY = new Map(); SHOWN = MORE; MEMO = null; DONE = null; TOLD = {};
}
/** عاد الموظف إلى الصفحة: لا ينتظر دور التحديث */
function onSee() { if (!document.hidden && Date.now() - PULLED > 2 * 60000) pull() }
async function pull() {
  if (!X || BUSY) return;
  if (U && DAY !== dayKey()) { MEMO = null; draw() }                                          // صفحة بقيت مفتوحة من أمس: التحية والمهام ليوم جديد
  BUSY = true; const c = X; PULLED = U ? Date.now() : 0;
  let d;
  try { const s = await getDoc(doc(c.db, "stkpub", "s" + c.code)); d = s.exists() ? s.data() : null } catch (e) { d = undefined } finally { BUSY = false }
  if (X !== c || d === undefined) return;                                                    // خرج من الحساب، أو لا اتصال: يبقى ما على الشاشة
  if (!d) { if (U) { U = null; draw() } return }
  if (+d.at === AT && U) return;
  AT = +d.at || 0; U = M.unpack(d); MEMO = null; draw();
}
/** الطلبات أو ورقة الطلب تغيّرت: «مطلوب بالفعل» يتغيّر معها */
export function brMyRefresh() { if (U && X) { MEMO = null; draw() } }

/* ───────────── ما أنجزه الفرع (على هذا الجهاز) ───────────── */

const dayKey = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10), dayNo = () => Math.floor((Date.now() + 3 * 36e5) / 864e5);
const KEY = () => "tz_bmy_" + X.code;
function readDone() {
  let o = DONE; if (!o) try { o = JSON.parse(localStorage.getItem(KEY()) || "null") } catch (e) {}
  if (!o || typeof o !== "object" || typeof o.done !== "object" || !o.done) o = { day: "", show: [], check: [], done: {} };
  Object.keys(o.done).forEach(k => { if (!(Date.now() - +o.done[k].at < 30 * 864e5)) delete o.done[k] });
  return o;
}
/** ذاكرة الجهاز ممتلئة أو ممنوعة: يبقى ما أُنجز حتى إغلاق الصفحة */
function saveDone(o) { try { localStorage.setItem(KEY(), JSON.stringify(o)); DONE = null } catch (e) { DONE = o } }

/** كل ما تعرضه الصفحات، محسوب مرة لكل تحديث */
function facts() {
  if (MEMO) return MEMO;
  const asked = new Map(), add = (r, q) => { const id = M.idOf(r); asked.set(id, (asked.get(id) || 0) + q) };
  (X.reqs ? X.reqs() : []).forEach(r => {
    // طلب سُلِّم ولم يُؤكَّد استلامه أسبوعاً، أو مفتوح منذ شهر: لا يُنتظر، وإلا أخفى نقص الصنف إلى الأبد
    const from = r ? r.st === "done" ? +r.dlv || +r.upd || +r.ts || 0 : +r.ts || 0 : 0;
    if (!r || (r.st !== "recv" && Date.now() - from > (r.st === "done" ? 7 : 30) * 864e5)) return;
    if (!Array.isArray(r.rows) || !(["new", "prep", "go", "done"].indexOf(r.st) >= 0 || (r.st === "recv" && Date.now() - (+r.got || +(r.rcv && r.rcv.at) || +r.upd || 0) < 864e5))) return;
    r.rows.forEach(x => { if (x && !x.na && +x.q > 0) add({ c: x.k, cl: x.c, z: x.z }, +x.q) });
  });
  const need = M.needs(U, asked), sheet = new Map();
  (X.sheet ? X.sheet() : []).forEach(x => { if (x && String(x.k || "").trim() && +x.q > 0) sheet.set(M.idOf({ c: x.k, cl: x.c, z: x.z }), +x.q) });
  const inSheet = need.order.concat(need.few).filter(x => sheet.has(M.idOf(x))), order = need.order.filter(x => !sheet.has(M.idOf(x))), few = need.few.filter(x => !sheet.has(M.idOf(x)));
  // خمسة اليوم للعرض وخمسة للتأكد: تُختار مرة في اليوم وتُحفظ
  const saved = readDone(), today = dayKey(), fresh = saved.day !== today, recent = {};
  Object.keys(saved.done).forEach(k => { if (Date.now() - +saved.done[k].at < REDO && saved.done[k].day !== today) recent[k] = 1 });
  const doubts = M.doubts(U), show = M.showList(U, dayNo(), fresh ? null : saved.show, recent);
  const check = fresh ? M.checkFive(doubts, recent) : saved.check.map(k => doubts.find(d => d.key === k)).filter(Boolean);
  if (fresh) { saved.day = today; saved.show = show.five.map(x => x.key); saved.check = check.map(x => x.key); saveDone(saved) }
  const done = k => !!saved.done[k] && saved.done[k].day === today;
  // ما عُرض ثم بيع منه بعدها
  const colors = M.byColor(U), won = Object.keys(saved.done).filter(k => saved.done[k].kind === "show").map(k => {
    const x = colors.find(c => c.c + "|" + c.cl === k), days = dayNo() - Math.floor((+saved.done[k].at + 3 * 36e5) / 864e5);
    return x && x.ls >= 0 && x.ls < days ? x : null;
  }).filter(Boolean);
  return MEMO = { order, few, due: M.coming(U, asked), inSheet, wait: need.wait, asked: need.asked, slips: M.slips(U), show, check, doubts, done, won, saved };
}

/* ───────────── القطع المشتركة ───────────── */

const SVG = {
  in: '<path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="M12 8v6M9.3 11.6 12 14.3l2.7-2.7"/>',
  ask: '<path d="M4 5h2.2l2 9.5h9.3L20 8H7"/><circle cx="9.5" cy="18.5" r="1.4"/><circle cx="16.5" cy="18.5" r="1.4"/>',
  show: '<path d="M12 5.2a2 2 0 1 1 1.6 3.2c-1 .3-1.6 1-1.6 2v.8"/><path d="M12 11.2 3.6 16.4c-.9.6-.5 1.9.6 1.9h15.6c1.1 0 1.5-1.3.6-1.9z"/>',
  check: '<circle cx="11" cy="11" r="6.2"/><path d="m20 20-4.4-4.4M8.6 11.2l1.7 1.7 3.2-3.4"/>',
  ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', go: '<path d="m14.5 6-6 6 6 6"/>', back: '<path d="m9.5 6 6 6-6 6"/>', find: '<circle cx="11" cy="11" r="6.2"/><path d="m20 20-4.4-4.4"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>'
};
const ico = (k, s) => `<svg viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[k]}</svg>`;
const pic = c => `<span class="pim" data-pimg="${E(c)}"></span>`;
const btn = (act, label, cls, data) => `<button type="button" class="bmy-b${cls ? " " + cls : ""}" data-bmy="${act}"${data || ""}>${label}</button>`;
const sizesWord = n => n === 1 ? "مقاس واحد" : n === 2 ? "مقاسان" : n <= 10 ? n + " مقاسات" : F(n) + " مقاساً";
const sizesA = n => sizesWord(n).replace("مقاسان", "مقاسين");
const daysA = n => n === 1 ? "يوماً واحداً" : daysWord(n);
const itemsWord = n => n === 1 ? "صنف واحد" : n === 2 ? "صنفان" : n <= 10 ? n + " أصناف" : F(n) + " صنفاً";
const daysWord = n => n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? n + " أيام" : F(n) + " يوماً";
const age = () => M.daysAgo(U.day);                                                            // عمر الملف بالأيام: قبل أول تحديث في الصباح هو ملف أمس
const dayText = d => { try { return new Date(d + "T12:00:00Z").toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { weekday: "long", day: "numeric", month: "long" }) } catch (e) { return d } };
const since = n => sinceOf(n < 0 ? n : n + age());
const sinceOf = ls => ls < 0 ? "لم يُبع منذ 4 أشهر أو أكثر" : ls === 0 ? "آخر بيع اليوم" : ls === 1 ? "آخر بيع أمس" : "بيع آخر مرة قبل " + daysWord(ls);
const online = () => X.code === "015";
/** رفّ المقاسات: ممتلئ = عندكم، متقطع = ليس عندكم وفي المستودع، باهت = غير متوفر */
const tile = z => `<i class="bmy-z ${z.on < 0 ? "minus" : z.on > 0 ? "have" : z.wl > 0 ? "ask" : "none"}"><b data-notr>${E(z.z || "—")}</b><small dir="ltr">${F(z.on)}</small></i>`;
const rail = v => `<span class="bmy-rail">${v.map(tile).join("")}</span>`;
const title = x => `<b class="bmy-nm">${nm(x.nm || x.c)}</b><small class="bmy-cd"><bdi dir="ltr" data-notr>${E(x.c)}</bdi>${x.cl ? ` · ${nm(x.cl)}` : ""}</small>`;
const head = (t, s) => `<div class="bmy-hd"><button type="button" class="bmy-back" data-bmy="back" aria-label="رجوع">${ico("back")}</button><div><h2>${t}</h2>${s ? `<p>${s}</p>` : ""}</div></div>`;
const empty = t => `<p class="bmy-e">${t}</p>`;

/* ───────────── البداية ───────────── */

function greeting() {
  const y = M.yesterday(U, age()), h = new Date().getHours();
  const how = y.mood === "up" ? "، أعلى من يومكم المعتاد" : y.mood === "down" ? "، أقل من يومكم المعتاد" : y.mood === "same" ? "، قريباً من يومكم المعتاد" : "";
  return `<b>${h < 12 ? "صباح الخير" : "مساء الخير"}</b><span>${y.q < 0 ? `البيانات حتى ${dayText(U.day)}، ولم تتحدّث بعد.` : y.q > 0 ? `بعتم أمس ${M.pcsA(y.q)}${how}.` : "لا توجد مبيعات مسجّلة أمس."}</span>`;
}
/** مهام اليوم: كل مهمة { id, icon, t العنوان, s سطر يشرحها, n العدد, done } */
function tasks() {
  const f = facts(), list = [], late = f.slips.filter(s => s.ago >= 3).length;
  if (f.slips.length) list.push({ id: "slips", i: "in", t: "استلموا ما أُرسل إليكم", s: `لم يُستلم في النظام: ${M.pcs(f.slips.reduce((t, s) => t + s.pcs, 0))}${late ? `، أقدمها منذ ${daysWord(f.slips[0].ago)}` : ""}`, n: f.slips.length });
  if (f.order.length) {
    list.push({ id: "order", i: "ask", t: "اطلبوا ما ينقصكم", s: "أصناف تُباع عندكم ونفدت أو قاربت، وهي في المستودع", n: M.byItem(f.order).length });
  }
  if (f.inSheet.length) list.push({ id: "sheet", i: "ask", t: "أرسلوا ورقة الطلب", s: `في ورقة الطلب ولم تُرسل بعد: ${sizesWord(f.inSheet.length)}`, n: f.inSheet.length });
  if (!f.order.length && !f.inSheet.length) list.push({ id: "order", i: "ask", t: "اطلبوا ما ينقصكم", s: "لا ينقصكم شيء متوفر في المستودع", n: 0, done: true });
  const daily = (id, i, t, s, rows) => { if (!rows.length) return; const left = rows.filter(x => !f.done(x.key)).length; list.push({ id, i, t, s: left ? s : "أُنجزت اليوم", n: left, done: !left }) };
  daily("check", "check", online() ? "تأكدوا أنها ظاهرة في المتجر" : "تأكدوا أنها على الرف", f.check.some(x => x.kind === "minus") ? "أصناف تحتاج أن تتأكدوا من رصيدها" : "أصناف في رصيدكم توقف بيعها فجأة", f.check);
  daily("show", "show", online() ? "أبرزوا هذه الأصناف" : "اعرضوا هذه الأصناف", "عندكم منها ولم يُبع منها شيء منذ شهرين", f.show.five);
  return list;
}
function home() {
  const T = tasks(), ok = T.filter(t => t.done).length, S = M.stars(U, 5);
  return `<section class="bmy-card bmy-tasks"><header><h2>مهام اليوم</h2><span>${ok === T.length ? "أنجزتم كل المهام" : ok ? `أنجزتم ${ok} من ${T.length}` : ""}</span></header>
  ${T.map(t => `<button type="button" class="bmy-task${t.done ? " ok" : ""}" data-bmy="open" data-p="${t.id}"><i>${ico(t.done ? "ok" : t.i, 24)}</i><span><b>${t.t}</b><small>${t.s}</small></span>${t.n ? `<em>${F(t.n)}</em>` : ""}${ico("go", 18)}</button>`).join("")}</section>
  ${S.list.length ? `<section class="bmy-card"><header><h2>الأكثر طلباً عندكم</h2><span>${M.PER[S.p][1]}</span></header>
  ${S.list.map(x => `<button type="button" class="bmy-row" data-bmy="item" data-c="${E(x.c)}">${pic(x.c)}<span class="bmy-tx">${title(x)}</span><span class="bmy-n"><b>${F(x.sold)}</b><small>بيع</small></span>${rail(x.v.slice(0, 8))}</button>`).join("")}
  <button type="button" class="bmy-link" data-bmy="open" data-p="sales">كل المبيعات</button></section>` : ""}
  <p class="bmy-up">بيانات فرعكم فقط، تتحدّث كل ساعة. آخر تحديث ${E(clock(AT))}${age() ? `، ${E(dayText(U.day))}` : ""}</p>`;
}
const clock = t => { try { return new Date(t).toLocaleTimeString("ar-SA-u-nu-latn", { hour: "numeric", minute: "2-digit" }) } catch (e) { return "" } };

/* ───────────── اطلبوا ما ينقصكم ───────────── */

const qtyOf = x => { const id = M.idOf(x); return QTY.has(id) ? QTY.get(id) : x.qty };
function orderPage() {
  const f = facts(), groups = M.byItem(f.order), pick = f.order.concat(f.few).filter(x => qtyOf(x) > 0), sum = pick.reduce((t, x) => t + qtyOf(x), 0);
  if (!f.order.length && !f.few.length) return head("اطلبوا ما ينقصكم") + `<section class="bmy-card">${empty(f.inSheet.length ? "كل ما ينقصكم في ورقة الطلب. راجعوها وأرسلوها." : "لا ينقصكم شيء متوفر في المستودع.")}${f.inSheet.length ? btn("sheet", "افتحوا ورقة الطلب", "p") : ""}</section>` + waiting(f);
  const line = x => {
    const id = M.idOf(x), q = qtyOf(x);
    return `<div class="bmy-ln${q ? "" : " off"}"><i class="bmy-z ${x.on > 0 ? "have" : "ask"}"><b data-notr>${E(x.z || "—")}</b><small>${F(x.on)}</small></i>
    <span>${x.out ? "نفد عندكم" : x.left < 1 ? "ينفد اليوم" : "يكفي " + daysA(x.left)}<small>${x.last ? `بعتم ${M.pcsA(x.last.sold)} في ${daysWord(x.last.days)}` : ""}</small>${x.due ? `<small>في الطريق إليكم ${F(x.due)}</small>` : ""}${x.wl === 1 ? "<small>المستودع عنده القليل</small>" : ""}</span>
    <span class="bmy-st" data-id="${E(id)}"><button type="button" data-bmy="q" data-d="-1" aria-label="أقل">−</button><b data-notr>${q}</b><button type="button" data-bmy="q" data-d="1" aria-label="أكثر">+</button></span></div>`;
  };
  const block = o => `<article class="bmy-it"><button type="button" class="bmy-row" data-bmy="item" data-c="${E(o.c)}">${pic(o.c)}<span class="bmy-tx">${title(o)}</span></button>${o.rows.map(line).join("")}</article>`, scarce = M.byItem(f.few);
  return head("اطلبوا ما ينقصكم", "كميات مقترحة حسب سرعة بيعكم. غيّروا ما تشاؤون، ثم أضيفوها إلى ورقة الطلب.") +
    (f.inSheet.length ? `<section class="bmy-card"><p class="bmy-e">في ورقة الطلب ولم تُرسل بعد: ${sizesWord(f.inSheet.length)}</p><p class="bmy-act">${btn("sheet", "افتحوا ورقة الطلب")}</p></section>` : "") +
    `<section class="bmy-card">${groups.length ? groups.slice(0, SHOWN).map(block).join("") : empty("لا ينقصكم شيء متوفر في المستودع.")}
    ${groups.length > SHOWN ? `<button type="button" class="bmy-link" data-bmy="more">عرض الباقي: ${itemsWord(groups.length - SHOWN)}</button>` : ""}</section>
    ${scarce.length ? `<details class="bmy-card bmy-more"><summary>المستودع عنده القليل منها<em>${F(scarce.length)}</em></summary><p class="bmy-e">القليل الباقي لكل الفروع. اطلبوا منها ما يسأل عنه زبائنكم فقط.</p>${scarce.slice(0, 40).map(block).join("")}</details>` : ""}${waiting(f)}
    ${f.asked ? `<p class="bmy-up">لم نعرض هنا ما طلبتموه أو ما هو في الطريق إليكم: ${sizesWord(f.asked)}.</p>` : ""}
    <div class="bmy-bar">${btn("add", pick.length ? `أضيفوا إلى ورقة الطلب: ${itemsWord(M.byItem(pick).length)}، ${M.pcs(sum)}` : "اختاروا كمية أولاً", "p", pick.length ? "" : " disabled")}</div>`;
}
/** نفد عندهم وفي المستودع: لا يُطلب، بل يُعرض البديل على الزبون */
function waiting(f) {
  const groups = M.byItem(f.wait); if (!groups.length) return "";
  return `<details class="bmy-card bmy-more"${PAGE.wait ? " open" : ""}><summary>نفد ولا يتوفر في المستودع الآن<em>${F(groups.length)}</em></summary><p class="bmy-e">اضغطوا على الصنف لتعرفوا البديل الذي تعرضونه على الزبون.</p>
  ${groups.slice(0, 30).map(o => `<button type="button" class="bmy-row" data-bmy="item" data-c="${E(o.c)}" data-cl="${E(o.cl)}" data-z="${E(o.rows[0].z)}">${pic(o.c)}<span class="bmy-tx">${title(o)}</span>${rail(o.rows)}</button>`).join("")}</details>`;
}

/* ───────────── استلموا ما أُرسل إليكم ───────────── */

function slipsPage() {
  const f = facts();
  return head("استلموا ما أُرسل إليكم", "وصلت القطع؟ استلموا السند في نظام البيع حتى يظهر رصيدها. لم تصل؟ راسلوا المستودع.") +
    (f.slips.length ? f.slips.map(s => `<details class="bmy-card bmy-more"><summary><span>سند <bdi dir="ltr" data-notr>${E(s.no || "—")}</bdi><small>${s.from === "001" ? "من المستودع" : s.from ? `من فرع <bdi dir="ltr" data-notr>${E(s.from)}</bdi>` : ""}${s.ago ? `، خرج قبل ${daysWord(s.ago)}` : "، خرج اليوم"}</small></span><em class="${s.ago >= 3 ? "late" : ""}">${M.pcs(s.pcs)}</em></summary>
    ${M.byItem(s.rows.map(r => ({ c: r.c, cl: r.cl, z: r.z, on: r.q, wl: 0, nm: (U.rows.find(x => x.c === r.c) || {}).nm || "" }))).map(o => `<div class="bmy-row">${pic(o.c)}<span class="bmy-tx">${title(o)}</span>${rail(o.rows)}</div>`).join("")}</details>`).join("") + (X.chat ? `<p class="bmy-act">${btn("chat", "راسلوا المستودع")}</p>` : "") : `<section class="bmy-card">${empty("لا يوجد سند بانتظار الاستلام.")}</section>`);
}

/* ───────────── تأكدوا · اعرضوا ───────────── */

function doable(x, kind, why, how, yes, no) {
  const d = facts().done(x.key);
  return `<article class="bmy-card bmy-do${d ? " ok" : ""}"><button type="button" class="bmy-row" data-bmy="item" data-c="${E(x.c)}">${pic(x.c)}<span class="bmy-tx">${title(x)}</span></button>${rail((kind === "minus" ? x.v : x.v.filter(r => r.on > 0)).slice().sort((p, q) => M.bySize(p.z, q.z)).map(r => ({ z: r.z, on: r.on, wl: 0 })))}
  <p><b>${why}</b> ${how}</p><div class="bmy-act">${d ? `<span class="bmy-ok">${ico("ok", 18)} تم</span>${btn("undo", "تراجع", "l", ` data-k="${E(x.key)}"`)}` : btn("done", TOLD[x.key] ? "أبلغنا المستودع" : yes, "p", ` data-k="${E(x.key)}" data-kind="${kind === "show" ? "show" : "check"}"`) + (no && X.chat ? btn("chat", no, "", ` data-k="${E(x.key)}"`) : "")}</div></article>`;
}
function checkPage() {
  const f = facts();
  const minus = f.check.filter(x => x.kind === "minus"), quiet = f.check.filter(x => x.kind !== "minus"), say = t => `<p class="bmy-e bmy-gt">${t}</p>`;
  const card = x => x.kind === "minus" ? doable(x, "minus", "الموجود عندكم لا يطابق النظام.", "عدّوا القطع الموجودة وأبلغوا المستودع لتصحيحه.", "تم العدّ", "راسلوا المستودع")
      : doable(x, "quiet", `عندكم ${M.pcs(x.on)}، ${since(x.ls)}.`, x.each <= 1.5 ? "وكان يُباع منه كل يوم تقريباً." : `وكان يُباع منه قطعة كل ${daysWord(Math.round(x.each))} تقريباً.`, online() ? "ظاهرة في المتجر" : "موجودة ومعروضة", "لم نجدها");
  return head(online() ? "تأكدوا أنها ظاهرة في المتجر" : "تأكدوا أنها على الرف") +
    (quiet.length ? say("كانت تُباع عندكم ثم توقفت، والنظام يقول إنها موجودة. غالباً هي في المخزن الخلفي أو غير معروضة.") + quiet.map(card).join("") : "") +
    (minus.length ? say("عدّوا هذه الأصناف: رصيدها في النظام أقل من صفر.") + minus.map(card).join("") : "") +
    (f.check.length ? "" : `<section class="bmy-card">${empty("لا يوجد ما يحتاج تأكيداً اليوم.")}</section>`);
}
function showPage() {
  const f = facts(), five = f.show.five, all = f.show.all, names = f.won.slice(0, 3).map(x => nm(x.nm || x.c)).join("، ");
  const how = x => online() ? "ضعوه في أول الصفحة الرئيسية للمتجر." : x.sizes >= 3 ? "مقاساته كثيرة: ضعوه في الواجهة أو على المانيكان." : x.v.length > 1 ? "بقي منه مقاسات قليلة: ضعوه قرب الكاونتر واعرضوه على من يناسبه مقاسه." : "ضعوه قرب الكاونتر واعرضوه مع كل عملية بيع.";
  return head(online() ? "أبرزوا هذه الأصناف" : "اعرضوا هذه الأصناف", "خمسة أصناف كل يوم عندكم منها ولم يُبع منها شيء منذ شهرين. غيّروا مكانها اليوم.") +
    (names ? `<section class="bmy-card bmy-won">${ico("ok")}<p>عرضتموها وبيع منها بعدها: ${names}</p></section>` : "") +
    (five.length ? five.map(x => doable(x, "show", `عندكم ${M.pcs(x.on)}، ${since(x.ls)}.`, how(x), online() ? "تم إبرازه" : "عرضناه")).join("") : `<section class="bmy-card">${empty("لا يوجد عندكم صنف راكد.")}</section>`) +
    (all.length > five.length ? `<details class="bmy-card bmy-more"${PAGE.all ? " open" : ""}><summary>كل ما لم يُبع منذ شهرين<em>${F(all.length)}</em></summary>${all.slice(0, 60).map(x => `<button type="button" class="bmy-row" data-bmy="item" data-c="${E(x.c)}">${pic(x.c)}<span class="bmy-tx">${title(x)}</span><span class="bmy-n"><b>${F(x.on)}</b><small>قطعة</small></span></button>`).join("")}</details>` : "");
}

/* ───────────── المبيعات ───────────── */

function salesPage() {
  const T = M.totals(U), i = PAGE.i === undefined ? 2 : PAGE.i, L = M.rank(U, M.PER[i][0], "q", 1, 30);
  const old = age(), label = j => old && j < 2 ? dayText(new Date(Date.parse(U.day + "T12:00:00Z") - j * 864e5).toISOString().slice(0, 10)) : M.PER[j][1];
  return head("مبيعاتكم", old > 1 ? `البيانات حتى ${dayText(U.day)}، ولم تتحدّث بعد.` : "القطع المباعة بعد المرتجع") + `<div class="bmy-per">${M.PER.map((p, j) => `<button type="button" class="${j === i ? "on" : ""}" aria-pressed="${j === i}" data-bmy="per" data-i="${j}"><small>${label(j)}</small><b>${F(T.q[j])}</b></button>`).join("")}</div>
  <section class="bmy-card">${L.length ? L.map(x => soldRow(x, x.q[i])).join("") : empty("لا توجد مبيعات في هذه الفترة.")}</section>`;
}
const soldRow = (x, sold) => `<button type="button" class="bmy-row" data-bmy="item" data-c="${E(x.c)}">${pic(x.c)}<span class="bmy-tx">${title({ nm: x.nm, c: x.c })}</span><span class="bmy-n"><b>${F(sold)}</b><small>بيع</small></span><span class="bmy-n${x.on > 0 ? "" : " z"}"><b>${F(Math.max(0, x.on))}</b><small>عندكم</small></span></button>`;

/* ───────────── صفحة الصنف: ماذا نقول للزبون ───────────── */

function itemPage() {
  const o = M.itemOf(U, PAGE.c);
  if (!o) return head("الصنف غير موجود") + `<section class="bmy-card">${empty("هذا الصنف لم يكن عندكم خلال آخر 90 يوماً.")}</section>`;
  const due = (c, z) => facts().due.get(M.idOf({ c: o.c, cl: c, z })) || 0, ask = o.colors.reduce((L, c) => L.concat(c.v.filter(z => z.state === "ask").map(z => due(c.cl, z.z))), []), lack = ask.filter(n => !n).length, col = o.colors.find(c => c.cl === PAGE.cl), z = col && col.v.find(x => x.z === PAGE.z);
  const say = o.on > 0 ? `عندكم ${M.pcs(o.on)}${lack ? `، ويمكن طلب ${sizesA(lack)} من المستودع` : ""}.` : ask.length && !lack ? "نفد عندكم، وهو مطلوب أو في الطريق إليكم." : lack ? "نفد عندكم، ويمكن طلبه من المستودع." : "نفد عندكم وفي المستودع.";
  return `<div class="bmy-hd bmy-ih"><button type="button" class="bmy-back" data-bmy="back" aria-label="رجوع">${ico("back")}</button>${pic(o.c)}<div><h2>${nm(o.nm || o.c)}</h2><p><bdi dir="ltr" data-notr>${E(o.c)}</bdi></p></div></div>
  <section class="bmy-card"><p class="bmy-say">${say}</p>
  ${o.colors.map(c => `<div class="bmy-cl"><b>${nm(c.cl || "—")}</b><span class="bmy-rail">${c.v.map(x => `<button type="button" class="bmy-z ${x.state}${z === x ? " on" : ""}" aria-pressed="${z === x}" data-bmy="size" data-cl="${E(c.cl)}" data-z="${E(x.z)}"><b data-notr>${E(x.z || "—")}</b><small>${F(x.on)}</small></button>`).join("")}</span>${z && col === c ? answer(o, c, z) : ""}</div>`).join("")}
  <p class="bmy-key"><span><i class="have"></i>عندكم</span><span><i class="ask"></i>في المستودع</span><span><i class="none"></i>غير متوفر</span></p></section>
  <p class="bmy-up">${o.q[3] > 0 ? `بعتم منه ${M.pcsA(o.q[3])} في 30 يوماً` : "لم يُبع منه شيء في 30 يوماً"}. ${since(o.ls)}.</p>`;
}
function answer(o, c, z) {
  const alt = z.on > 0 ? [] : M.instead(U, o.c, c.cl, z.z, 4), due = facts().due.get(M.idOf({ c: o.c, cl: c.cl, z: z.z })) || 0, listed = (X.sheet ? X.sheet() : []).some(x => +x.q > 0 && M.idOf({ c: x.k, cl: x.c, z: x.z }) === M.idOf({ c: o.c, cl: c.cl, z: z.z }));
  return `<div class="bmy-an"><p><b>${z.on > 0 ? `موجود عندكم: ${M.pcs(z.on)}.` : z.wl > 0 ? z.wl === 1 ? "ليس عندكم الآن، والمستودع عنده القليل منه." : "ليس عندكم الآن، وهو في المستودع." : "غير متوفر عندكم ولا في المستودع."}</b>${due ? ` مطلوب بالفعل أو في الطريق إليكم: ${M.pcs(due)}.` : ""}</p>
  ${z.wl > 0 ? listed ? `<span class="bmy-ok">${ico("ok", 18)} في ورقة الطلب</span>` : btn("one", "أضيفوه إلى ورقة الطلب", z.on > 0 || due ? "" : "p", ` data-c="${E(o.c)}" data-cl="${E(c.cl)}" data-z="${E(z.z)}"`) : ""}
  ${alt.length ? `<h3>اعرضوا على الزبون بنفس المقاس</h3>${alt.map(a => `<button type="button" class="bmy-row" data-bmy="item" data-c="${E(a.c)}" data-cl="${E(a.cl)}" data-z="${E(a.z)}">${pic(a.c)}<span class="bmy-tx">${title(a)}</span><span class="bmy-n"><b>${F(a.on)}</b><small>عندكم</small></span></button>`).join("")}` : z.on > 0 ? "" : `<p class="bmy-e">لا يوجد عندكم بديل من نفس النوع بهذا المقاس.</p>`}</div>`;
}

/* ───────────── البحث والأسئلة ───────────── */

const TIPS = ["الأكثر مبيعاً هذا الأسبوع", "مبيعات أمس", "ما الذي نفد؟", "الراكد عندي"];
function foundRow(x) { return `<button type="button" class="bmy-row" data-bmy="item" data-c="${E(x.c)}"${x.z ? ` data-cl="${E(x.cl)}" data-z="${E(x.z)}"` : ""}>${pic(x.c)}<span class="bmy-tx">${title({ nm: x.nm, c: x.c })}${x.z ? `<small class="bmy-cd">مقاس <bdi data-notr>${E(x.z)}</bdi></small>` : ""}</span><span class="bmy-n${x.on > 0 ? "" : " z"}"><b>${F(x.on)}</b><small>عندكم</small></span></button>` }
function searchPage() {
  const q = PAGE.q || "", L = M.search(U, q, 12);
  if (!q) return `<section class="bmy-card"><h3>اكتبوا كود الصنف أو اسمه، أو مرّروا الباركود، أو اسألوا:</h3><div class="bmy-tips">${TIPS.map(t => `<button type="button" data-bmy="tip" data-q="${E(t)}">${t}</button>`).join("")}</div></section>`;
  return `<section class="bmy-card">${L.length ? L.map(foundRow).join("") : empty("لا يوجد عندكم صنف بهذا الاسم أو الكود. اضغطوا «بحث» لو كان سؤالاً.")}</section>`;
}
function answerPage() {
  const A = PAGE.a, i = Math.max(0, M.PER.findIndex(p => p[0] === A.p));
  const say = A.k === "none" ? "لم أفهم السؤال. اكتبوا الكود أو اسم الصنف، أو جرّبوا سؤالاً من هذه:" : E(A.s);
  const rows = A.k === "rank" || A.k === "item" ? A.L.slice(0, 30).map(x => soldRow(x, x.q[i])).join("") : A.k === "stock" ? A.L.slice(0, 30).map(x => foundRow({ c: x.c, nm: x.nm, on: Math.max(0, x.on) })).join("") : "";
  return `<div class="bmy-ansr"><img src="./theeb/theeb-${A.k === "none" || A.k === "nf" ? "06-confused" : "05-found"}.webp" alt="" width="64" height="64"><p>${say}${age() && A.k !== "none" && A.k !== "hi" ? ` البيانات حتى ${dayText(U.day)}.` : ""}</p></div>${rows ? `<section class="bmy-card">${rows}</section>` : ""}${A.k === "none" || A.k === "hi" ? `<div class="bmy-tips">${TIPS.map(t => `<button type="button" data-bmy="tip" data-q="${E(t)}">${t}</button>`).join("")}</div>` : ""}`;
}
function ask(text) {
  const q = String(text || "").trim().slice(0, 200); if (!q || !U) return;
  const bar = X.upc && /^\d{8,14}$/.test(q) ? X.upc(q) : null;                       // قارئ الباركود يكتب الرقم ثم Enter
  if (bar) { const row = U.rows.find(r => M.idOf(r) === M.idOf(bar)); clearFind(); return open({ p: "item", c: String(bar.c).toUpperCase(), cl: row ? row.cl : bar.cl, z: row ? row.z : bar.z }) }
  const cut = M.splitSize(U, q), sized = cut && !M.findCodes(U, q).some(g => g.c.toLowerCase() === M.norm(q)) ? M.search(U, q, 12) : [];
  if (sized.length && sized[0].z) { if (sized.length === 1) { clearFind(); return open({ p: "item", c: sized[0].c, cl: sized[0].cl, z: sized[0].z }) } const i = g("bmyq"); if (i) i.blur(); return PAGE.p === "search" ? (PAGE.q = q, draw()) : open({ p: "search", q }) }   // «شماغ مقاس 58»: النتائج بهذا المقاس
  const A = M.ask(U, q);
  if (A.k === "item" || A.k === "stock") { if (A.L.length === 1) { clearFind(); return open({ p: "item", c: A.L[0].c }) } }
  if (A.k === "out" || A.k === "soon") { clearFind(); return open({ p: "order", wait: 1 }) }
  if (A.k === "stale") { clearFind(); return open({ p: "show", all: 1 }) }
  if (A.k === "total") { clearFind(); return open({ p: "sales", i: Math.max(0, M.PER.findIndex(p => p[0] === A.p)) }) }
  open({ p: "answer", a: A });
}
function clearFind() { if (PAGE.p === "search") PAGE = TRAIL.pop() || { p: "home" }; const i = g("bmyq"); if (i) { i.value = ""; i.blur() } }

/* ───────────── الرسم والتنقل ───────────── */

const PAGES = { home, order: orderPage, slips: slipsPage, check: checkPage, show: showPage, sales: salesPage, item: itemPage, search: searchPage, answer: answerPage };
function mount() {
  let h = g("bmy");
  if (!U) { if (h) { h.remove(); if (X && X.nav) X.nav() } if (X && X.need) X.need(0, null); return null }
  if (!h) {
    LAST = ""; h = document.createElement("div"); h.id = "bmy"; h.className = "bmy"; h.setAttribute("data-noico", "");
    h.innerHTML = `<div class="bmy-top"><div class="bmy-hi"><img src="./theeb/theeb-02-idle.webp" alt="" width="64" height="64"><p id="bmy-hi"></p></div>
    <div class="bmy-q">${ico("find", 20)}<input id="bmyq" type="search" autocomplete="off" enterkeyhint="search" placeholder="كود أو اسم أو باركود" aria-label="ابحثوا عن صنف"><button type="button" data-bmy="ask">بحث</button></div></div><div id="bmyb"></div>`;
    const w = document.querySelector(".w"), a = g("brce") || g("btgt") || g("hist"); if (w) w.insertBefore(h, a ? a.nextSibling : null);
    h.addEventListener("tzback", back);
    if (X && X.nav) X.nav();
  }
  return h;
}
function draw(top) {
  const h = mount(); if (!h) return; if (DAY !== dayKey()) { DAY = dayKey(); MEMO = null }
  const html = (PAGES[PAGE.p] || home)(), body = g("bmyb");
  h.classList.toggle("bmy-deep", PAGE.p !== "home"); h.classList.toggle("bmy-in", PAGE.p !== "home" && PAGE.p !== "search" && PAGE.p !== "answer");
  document.documentElement.classList.toggle("bmy-ord", PAGE.p === "order");                 // زر المحادثات العائم يغطي أزرار الكمية: يختفي في هذه الصفحة وحدها
  const hi = greeting(), H = g("bmy-hi"); if (H && H.dataset.t !== hi) { H.dataset.t = hi; H.innerHTML = hi }
  if (html !== LAST) { const open = [...body.querySelectorAll("details")].map(d => d.open); LAST = html; body.innerHTML = html; if (!top) [...body.querySelectorAll("details")].forEach((d, i) => { if (open[i]) d.open = true }) }
  const left = tasks().filter(t => !t.done).length; if (h.dataset.n !== String(left)) { h.dataset.n = String(left); if (X.nav) X.nav() }
  if (X.need) X.need(M.byItem(facts().order).length, () => { MEMO = null; TRAIL = []; PAGE = { p: "home" }; X.go("stk"); open({ p: "order" }) });
  if (top) { const y = h.getBoundingClientRect().top; if (y < 0) window.scrollTo(0, Math.max(0, window.scrollY + y - 70)) }
}
function open(page) {
  if (PAGE.p === "search" || PAGE.p === "answer") { if (page.p !== "answer") TRAIL.push(Object.assign({}, PAGE)) } else TRAIL.push(Object.assign({}, PAGE, { y: window.scrollY }));
  if (TRAIL.length > 20) TRAIL.shift();
  if (page.p === "order") SHOWN = MORE;
  PAGE = page; draw(true);
}
function back() {
  let to = TRAIL.pop() || { p: "home" };
  if (to.p === "search" && !to.q) to = TRAIL.pop() || { p: "home" };
  PAGE = to; const i = g("bmyq"); if (i && to.p !== "answer") i.value = to.p === "search" ? to.q : "";
  draw(true); if (to.y) window.scrollTo(0, to.y);
}
function onInput(e) {
  if (!e.target || e.target.id !== "bmyq" || !U) return;
  const q = e.target.value.trim();
  if (!q) { if (PAGE.p === "search" || PAGE.p === "answer") back(); return }
  if (PAGE.p === "search") { PAGE.q = q; draw() } else if (PAGE.p === "answer") { PAGE = { p: "search", q }; draw() } else open({ p: "search", q });
}
function onKey(e) { if (e.key === "Enter" && e.target && e.target.id === "bmyq") { e.preventDefault(); ask(e.target.value) } }
/** رسالة جاهزة للمستودع: تُنسخ فيلصقها الموظف في المحادثة */
function copy(text) {
  const ok = () => X && X.toast("نُسخت الرسالة. اختاروا محادثة المستودع والصقوها فيها"), old = () => {
    const t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select();
    try { if (document.execCommand("copy")) ok() } catch (e) {} t.remove();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old); else old();
}
function addToSheet(list) { const f = window.__sheetAdd; return typeof f === "function" ? f(list) : null }
function onClick(e) {
  if (U && e.target.closest && e.target.closest('#bnv [data-bsec="stk"]')) { TRAIL = []; PAGE = { p: "home" }; MEMO = null; clearFind(); setTimeout(() => { if (X && U) draw() }, 0); return }   // من القائمة = البداية، وبورقة الطلب كما هي الآن
  const b = e.target.closest && e.target.closest("#bmy [data-bmy]"); if (!b || !X || !U || b.disabled) return;
  const k = b.dataset.bmy, d = b.dataset;
  if (k === "back") return back();
  if (k === "ask") return ask((g("bmyq") || {}).value);
  if (k === "tip") return ask(d.q);
  if (k === "open") return d.p === "sheet" ? X.go("new") : open({ p: d.p });
  if (k === "sheet") return X.go("new");
  if (k === "item") return open({ p: "item", c: d.c, cl: d.cl, z: d.z });
  if (k === "per") { PAGE.i = +d.i; return draw() }
  if (k === "more") { SHOWN += 24; return draw() }
  if (k === "size") { const same = PAGE.cl === d.cl && PAGE.z === d.z; PAGE.cl = same ? undefined : d.cl; PAGE.z = same ? undefined : d.z; return draw() }
  if (k === "q") { const id = b.parentNode.dataset.id, x = facts().order.concat(facts().few).find(r => M.idOf(r) === id); if (!x) return; QTY.set(id, Math.max(0, Math.min(999, qtyOf(x) + (+d.d)))); return draw() }
  if (k === "chat") {
    const x = d.k && facts().check.find(c => c.key === d.k);
    if (x) { TOLD[d.k] = 1; copy(x.kind === "minus" ? `رصيد ${x.c} ${x.cl} في النظام أقل من صفر: ${x.v.filter(r => r.on < 0).map(r => `مقاس ${r.z || "—"} (${r.on})`).join("، ")}. نرجو تصحيحه.` : `لم نجد ${x.c} ${x.cl} (${x.nm}) في الفرع، والنظام يقول إن عندنا ${M.pcsA(x.on)}.`); draw() }
    return X.chat();
  }
  if (k === "done" || k === "undo") {
    const o = readDone(); if (k === "done") o.done[d.k] = { at: Date.now(), day: dayKey(), kind: d.kind || "check" }; else delete o.done[d.k];
    saveDone(o); MEMO = null; return draw();
  }
  if (k === "one") { const r = addToSheet([{ k: d.c, c: d.cl, z: d.z, q: 1 }]); if (!r) return; X.toast(r.a || r.u ? "أُضيف إلى ورقة الطلب" : "الصنف موجود في ورقة الطلب"); MEMO = null; return draw() }
  if (k === "add") {
    const list = facts().order.concat(facts().few).filter(x => qtyOf(x) > 0), r = addToSheet(list.map(x => ({ k: x.c, c: x.cl, z: x.z, q: qtyOf(x) })));
    if (!r) return X.toast("تعذّرت الإضافة إلى الورقة. حدّث الصفحة وحاول مرة أخرى", "er");
    QTY = new Map(); MEMO = null; TRAIL = []; PAGE = { p: "home" }; draw(); X.go("new"); X.toast("أُضيفت إلى ورقة الطلب. راجعوها ثم اضغطوا «إرسال للمستودع»");
  }
}

/* ───────────── الشكل ───────────── */

function css() { if (g("bmy-css")) return; const s = document.createElement("style"); s.id = "bmy-css"; s.textContent = CSS; document.head.appendChild(s) }
const CSS = `
#bmy{margin:12px 0 0}
#bmy button{font:inherit;cursor:pointer}
#bmy h2,#bmy h3,#bmy p{margin:0}
#bmy svg{flex:none}
html.bmy-ord[data-bsec="stk"] #bcfab{display:none!important}
.bmy-top{background:#2a1d2c;color:#f3edf1;border-radius:22px;padding:18px 18px 16px;margin-bottom:14px}
.bmy-hi{display:flex;align-items:center;gap:14px;margin-bottom:14px}
.bmy-hi img{width:60px;height:60px;border-radius:50%;background:#3d2b40;object-fit:cover;object-position:50% 8%;flex:none}
.bmy-hi b{display:block;font-size:20px;line-height:1.4;color:#fff}.bmy-hi span{display:block;font-size:15px;color:#e3c8dd;line-height:1.7}
.bmy-in .bmy-hi{display:none}
.bmy-q{display:flex;align-items:center;gap:8px;background:var(--card);color:var(--mut);border-radius:14px;padding:5px 14px 5px 5px}
[dir=ltr] .bmy-q{padding:5px 5px 5px 14px}
.bmy-q:focus-within{box-shadow:0 0 0 3px #b48aab}
.bmy-q input{flex:1;min-width:0;border:0;background:none;padding:9px 0;font-size:16px;color:var(--ink);box-shadow:none}
.bmy-q input:focus{box-shadow:none;background:none;border:0}
.bmy-q button{border:0;border-radius:11px;min-height:42px;padding:0 20px;font-weight:700;background:#8a5a83;color:#fff}
.bmy-card{display:block;background:var(--card);border-radius:20px;padding:16px;margin:0 0 14px;box-shadow:0 1px 2px rgba(42,29,44,.05);min-width:0}
.bmy-card>header{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:8px}
.bmy-card h2{font-size:18px;line-height:1.5}.bmy-card>header span{font-size:13px;color:var(--mut)}
.bmy-card h3{font-size:14px;line-height:1.7;font-weight:700}
.bmy-task{display:flex;align-items:center;gap:13px;width:100%;min-height:72px;text-align:start;border:0;background:none;color:var(--ink);padding:10px 0;border-top:1px solid var(--line)}
.bmy-tasks header+.bmy-task{border-top:0}
.bmy-task>i{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:var(--soft);color:var(--acc)}
.bmy-task>span{flex:1;min-width:0}.bmy-task b{display:block;font-size:16px;line-height:1.5}.bmy-task small{display:block;font-size:13px;color:var(--mut);line-height:1.6}
.bmy-task em{font-style:normal;font-weight:800;font-size:20px;font-variant-numeric:tabular-nums}
.bmy-task>svg,.bmy-row>svg{color:var(--mut)}[dir=ltr] .bmy-task>svg,[dir=ltr] .bmy-back svg{transform:scaleX(-1)}
.bmy-task.ok>i{background:#e9ecd9;color:#3f4a22}.bmy-task.ok b{font-weight:600;color:var(--mut)}
.bmy-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;width:100%;min-height:56px;text-align:start;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);padding:10px 0}
.bmy-card>.bmy-row:first-child,header+.bmy-row,summary+.bmy-row,.bmy-it>.bmy-row,.bmy-do>.bmy-row,.bmy-an h3+.bmy-row{border-top:0}
.bmy-tx{flex:1 1 130px;min-width:0}.bmy-nm{display:block;font-size:15px;line-height:1.6;font-weight:700}.bmy-cd{display:block;font-size:13px;color:var(--mut);line-height:1.6}
#bmy .pim.on{width:48px;height:48px;border-radius:12px}
.bmy-n{flex:none;min-width:46px;text-align:center}.bmy-n b{display:block;font-size:17px;line-height:1.3;font-variant-numeric:tabular-nums}.bmy-n small{display:block;font-size:12px;color:var(--mut);line-height:1.4}.bmy-n.z b{color:#c4362b}
.bmy-rail{display:flex;flex-wrap:wrap;gap:6px}.bmy-row>.bmy-rail{flex:1 1 100%}
.bmy-z{flex:none;display:grid;place-items:center;align-content:center;min-width:42px;min-height:42px;padding:3px 7px;border-radius:11px;font-style:normal;border:1.5px solid transparent;background:var(--field);color:var(--ink);line-height:1.25}
.bmy-z b{font-size:14px;font-weight:700}.bmy-z small{font-size:12px;color:var(--mut);font-variant-numeric:tabular-nums}
.bmy-z.ask{background:none;border:1.5px dashed #d99a1c}.bmy-z.ask small{color:#c4362b;font-weight:700}
.bmy-z.minus small{color:#c4362b;font-weight:700}.bmy-z.none{background:none;border-color:var(--line)}.bmy-z.none b{color:var(--mut);text-decoration:line-through}.bmy-z.none small{color:var(--mut)}
button.bmy-z{min-width:50px;min-height:50px}button.bmy-z.on{border:2px solid #8a5a83;box-shadow:0 0 0 3px var(--ring)}
.bmy-link{display:block;width:100%;min-height:46px;border:0;border-top:1px solid var(--line);background:none;color:var(--acc);font-weight:700;font-size:15px!important;padding:12px 0 0}
.bmy-up{font-size:13px;color:var(--mut);line-height:1.8;padding:0 4px 14px}
.bmy-e{font-size:15px;color:var(--mut);line-height:1.8}
.bmy-gt{font-size:14px!important;padding:0 4px;margin:0 0 10px!important}.bmy-hd{display:flex;align-items:flex-start;gap:12px;margin:2px 0 14px}.bmy-hd>div{flex:1;min-width:0}
.bmy-hd h2{font-size:21px;line-height:1.5}.bmy-hd p{font-size:14px;color:var(--mut);line-height:1.8;margin-top:2px!important}
.bmy-back{flex:none;width:44px;height:44px;border:0;border-radius:14px;background:var(--card);color:var(--ink);display:grid;place-items:center}
.bmy-ih{align-items:center}#bmy .bmy-ih .pim.on{width:64px;height:64px;border-radius:16px}
.bmy-b{border:1.5px solid var(--line);background:none;color:var(--ink);border-radius:13px;min-height:46px;padding:0 18px;font-weight:700!important;font-size:15px!important}
.bmy-b.p{background:#8a5a83;border-color:#8a5a83;color:#fff}.bmy-b.l{border-color:transparent;color:var(--mut)}.bmy-b:disabled{opacity:.5;cursor:default}
.bmy-act{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px!important}
.bmy-ok{display:inline-flex;align-items:center;gap:6px;min-height:46px;font-weight:700;color:#6f7d45}
.bmy-it{border-top:1px solid var(--line);padding:4px 0 10px}.bmy-it:first-child{border-top:0}
.bmy-ln{display:flex;align-items:center;gap:12px;padding:6px 0;font-size:14px;line-height:1.5}.bmy-ln>span:first-of-type{flex:1;min-width:0}.bmy-ln small{display:block;font-size:12px;color:var(--mut)}
.bmy-ln .bmy-z small{display:inline}.bmy-ln.off>*:not(.bmy-st){opacity:.45}
.bmy-st{flex:none;display:flex;align-items:center;background:var(--field);border-radius:13px;padding:3px}
.bmy-st button{width:40px;height:40px;border:0;border-radius:10px;background:var(--card);color:var(--ink);font-size:20px!important;line-height:1}
.bmy-st b{min-width:36px;text-align:center;font-size:16px;font-variant-numeric:tabular-nums}
.bmy-bar{position:sticky;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:5;padding-top:4px}
.bmy-bar .bmy-b{width:100%;min-height:54px;font-size:16px!important;border-radius:16px;box-shadow:0 8px 24px rgba(42,29,44,.28)}.bmy-bar .bmy-b:disabled{opacity:1;background:var(--mut);border-color:var(--mut)}
.bmy-more summary{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:34px;font-size:15px;font-weight:700;cursor:pointer;list-style:none}
.bmy-more summary::-webkit-details-marker{display:none}.bmy-more summary small{display:block;font-size:13px;font-weight:400;color:var(--mut)}
.bmy-more summary em{flex:none;font-style:normal;font-size:14px;background:var(--field);border-radius:999px;padding:3px 12px}.bmy-more summary em.late{background:#fdecea;color:#8a2218}
.bmy-more[open] summary{margin-bottom:8px}
.bmy-do p{font-size:14px;line-height:1.8;margin-top:10px!important;color:var(--mut)}.bmy-do p b{color:var(--ink)}.bmy-do.ok{opacity:.72}
.bmy-won{display:flex;align-items:center;gap:10px;color:#6f7d45}.bmy-won p{font-size:14px;line-height:1.8;color:var(--ink)}
.bmy-per{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-bottom:14px}
.bmy-per button{border:0;border-radius:15px;background:var(--card);color:var(--ink);padding:10px 4px;min-height:64px}.bmy-per small{display:block;font-size:12px;color:var(--mut);line-height:1.5}.bmy-per b{font-size:17px;font-variant-numeric:tabular-nums}
.bmy-per button.on{background:#8a5a83;color:#fff}.bmy-per button.on small{color:#f2e5ee}
.bmy-say{font-size:16px;font-weight:700;line-height:1.8;margin-bottom:6px!important}
.bmy-cl{padding:12px 0;border-top:1px solid var(--line)}.bmy-cl>b{display:block;font-size:14px;margin-bottom:8px}
.bmy-an{background:var(--soft);border-radius:16px;padding:14px;margin-top:12px}.bmy-an p{font-size:15px;line-height:1.8}.bmy-an .bmy-b,.bmy-an .bmy-ok{margin-top:8px}.bmy-an h3{margin-top:14px!important}
.bmy-key{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;color:var(--mut);padding-top:12px;border-top:1px solid var(--line)}.bmy-key span{display:inline-flex;align-items:center;gap:6px}
.bmy-key i{width:16px;height:16px;border-radius:5px;border:1.5px solid var(--line)}.bmy-key i.have{background:var(--field);border-color:var(--field)}.bmy-key i.ask{border:1.5px dashed #d99a1c}
.bmy-tips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.bmy-tips button{border:1.5px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);min-height:42px;padding:0 16px;font-size:14px}
.bmy-ansr{display:flex;align-items:center;gap:12px;margin-bottom:14px}.bmy-ansr img{width:64px;height:64px;border-radius:50%;background:var(--card);object-fit:cover;object-position:50% 8%;flex:none}.bmy-ansr p{font-size:16px;font-weight:700;line-height:1.8}
#bmy button:focus-visible,#bmy summary:focus-visible{outline:2px solid #b48aab;outline-offset:2px}
:where([data-theme=dark]) .bmy-task.ok>i{background:#262a1b;color:#b9c68a}:where([data-theme=dark]) .bmy-ok,:where([data-theme=dark]) .bmy-won{color:#b9c68a}
:where([data-theme=dark]) .bmy-n.z b,:where([data-theme=dark]) .bmy-z.ask small,:where([data-theme=dark]) .bmy-z.minus small{color:#ec8070}:where([data-theme=dark]) .bmy-more summary em.late{background:#40191a;color:#f1a5a0}
@media (min-width:700px){.bmy-it{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);column-gap:20px}.bmy-it>.bmy-row{grid-row:1/span 30;align-self:start}.bmy-it>.bmy-ln{grid-column:2}.bmy-row>.bmy-rail{flex:0 1 auto;max-width:55%;justify-content:flex-end}.bmy-more .bmy-row>.bmy-rail{max-width:50%}.bmy-bar .bmy-b{max-width:420px}.bmy-bar{text-align:center}}
@media (hover:hover){.bmy-task:hover b,.bmy-row:hover .bmy-nm{color:var(--acc)}}
@media print{#bmy .bmy-top,#bmy .bmy-bar{display:none}}
`;
