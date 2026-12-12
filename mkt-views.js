// 📣 استوديو التسويق — الشاشات (v266): دوال ترجّع HTML من حالة التطبيق A فقط (بلا كتابة ولا أحداث).
// A = {M:{C,T,D,X}, S (حالة العرض), DR (الدرج), WD (الأسماء), IBC (آيبانات مكشوفة), role:{mgr,team,fin,all,ro}, me, t (اليوم), now, loaded, seen(id)}
// كل زر عليه data-mkq (الفعل) و data-mki (الرقم) و data-mkv / data-mks (قيمة)، والأحداث كلها في mkt.js.
import {E, N, money, big, pct, dmy, dm, days, addD, CH, PF, RL, XK, CST, DST, TST, TCOL, PRI, CLR, lab, rl, tasksOf, dealsOf, exOf, kpOf, kpName, isLate, clStat,
  spend, timeP, tkStat, kpP, health, insights, queue, buckets, workload, feed, monthGrid, MONTHS, WDAYS, taskCan, ibanFmt, ibanMask, PTY, normName, dealKey, parties, ADP, adOf, adSum, ADS, adPf, adBud, adGrid, campSales, LKP, lkUrl, lkSum, linksOf, BKS, bkOf, bkLock, PRG, perf, perfRange, perfLinks} from "./mkt-core.js";
import {perfPage, hero as perfHero} from "./mkt-perf.js";// 📊 (v389) صفحة الأداء

// ---------- قطع صغيرة ----------
const vals = m => Array.from(m.values());
export const nameOf = (A, e) => { const w = A.WD.get(String(e || "").toLowerCase()); return w && w.n ? w.n : String(e || "").split("@")[0] };
const avc = e => { let h = 0; const s = String(e); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return CLR[h % CLR.length] };
export const av = (A, e, cls) => { const n = nameOf(A, e); return `<i class="ms-av${cls ? " " + cls : ""}" style="background:${avc(e)}" title="${E(n)}" data-notr>${E((n.replace(/^(ال|م\.\s*)/, "") || "?").charAt(0))}</i>` };
const avs = (A, list, max) => { const L = list.slice(0, max), more = list.length - L.length; return `<span class="ms-avs">${L.map(e => av(A, e)).join("")}${more > 0 ? `<i class="ms-av more">+${more}</i>` : ""}</span>` };
const cname = (A, id) => { const c = A.M.C.get(id); return c ? c.n : "—" };
const ccol = c => CLR[N(c && c.cl) % CLR.length];
const pill = (k, txt) => `<span class="ms-pl ${k === "x" ? "cx" : k === "live" ? "lv" : E(k)}">${E(txt)}</span>`;
const hpill = h => h.k === "idle" ? "" : `<span class="ms-hl ${h.k}"${h.why.length ? ` title="${E(h.why.join(" · "))}"` : ""}><i></i>${E(h.l)}</span>`;
const meter = (l, p, cls, r) => `<div class="ms-mt"><span>${l}</span><div class="ms-bar ${cls || ""}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div><b>${r}</b></div>`;
const barC = p => p > 100 ? "r" : p >= 85 ? "wn" : "";
const empty = (t, s, btn) => `<div class="ms-e"><b>${t}</b>${s ? `<span>${s}</span>` : ""}${btn || ""}</div>`;
export function ago(ts, now) {
  const d = Math.max(0, now - N(ts)), m = Math.floor(d / 6e4); if (m < 1) return "الآن"; if (m < 60) return "منذ " + m + " د"; const h = Math.floor(m / 60); if (h < 24) return "منذ " + h + " س";
  const k = Math.floor(h / 24); if (k === 1) return "أمس"; if (k < 7) return "منذ " + k + " أيام"; const x = new Date(N(ts)); return ("0" + x.getDate()).slice(-2) + "/" + ("0" + (x.getMonth() + 1)).slice(-2);
}
function dueChip(x, t) {
  if (!x.du) return ""; const k = days(t, x.du);
  if (x.st === "done") return `<span class="ms-du">${E(dm(x.du))}</span>`;
  if (k < 0 && x.st !== "rev") return `<span class="ms-du late">متأخرة ${-k} ${-k === 1 ? "يوم" : "أيام"}</span>`;
  return `<span class="ms-du${k === 0 ? " now" : k <= 2 ? " soon" : ""}">${k === 0 ? "اليوم" : k === 1 ? "غداً" : E(dm(x.du))}</span>`;
}
const ws = k => { const r = rl(k); return `<span class="ms-ws" style="--wc:${r[3]}">${r[1]} ${r[2]}</span>` };
const counters = (A, x) => { const cs = clStat(x), cn = N(x.cn), an = N(x.an);
  return `${cs.n ? `<span class="ms-ct${cs.k === cs.n ? " ok" : ""}">☑ ${cs.k}/${cs.n}</span>` : ""}${cn ? `<span class="ms-ct${cn > A.seen(x.id) ? " new" : ""}">💬 ${cn}</span>` : ""}${an ? `<span class="ms-ct">📎 ${an}</span>` : ""}${N(x.rn) ? `<span class="ms-ct rn" title="عدد مرات الإعادة للتعديل">↩ ${N(x.rn)}</span>` : ""}` };
function ring(p, col, size, sw, center) { const r = (size - sw) / 2, C = 2 * Math.PI * r, v = Math.max(0, Math.min(100, p)), L = C * v / 100;
  return `<div class="ms-ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(128,128,128,.18)" stroke-width="${sw}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${L} ${C}"/></svg><div class="c">${center}</div></div>` }
function donut(parts, size, sw, center) { const r = (size - sw) / 2, C = 2 * Math.PI * r, tot = parts.reduce((a, x) => a + x.v, 0); let off = 0;
  const seg = tot > 0 ? parts.filter(x => x.v > 0).map(x => { const L = C * x.v / tot, s = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${x.c}" stroke-width="${sw}" stroke-dasharray="${Math.max(0, L - 1.5)} ${C}" stroke-dashoffset="${-off}"/>`; off += L; return s }).join("") : "";
  return `<div class="ms-ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(128,128,128,.18)" stroke-width="${sw}"/>${seg}</svg><div class="c">${center}</div></div>` }
const btn = (q, txt, o) => { o = o || {}; return `<button type="button" class="ms-b${o.c ? " " + o.c : ""}" data-mkq="${q}"${o.i != null ? ` data-mki="${E(o.i)}"` : ""}${o.s != null ? ` data-mks="${E(o.s)}"` : ""}${o.v != null ? ` data-mkv="${E(o.v)}"` : ""}${o.t ? ` title="${E(o.t)}"` : ""}>${txt}</button>` };
const camps = A => vals(A.M.C);
const sortC = L => L.slice().sort((a, b) => ({live: 0, plan: 1, done: 2, x: 3})[a.st] - ({live: 0, plan: 1, done: 2, x: 3})[b.st] || String(a.from).localeCompare(String(b.from)));

// ---------- الشريط العلوي ----------
// 🧭 (v362) أقسام أقل وأوضح: «اليوم» يجمع كل ما ينتظر قرارك (الاعتمادات صارت فيه)، و«المؤثرون» يجمع المؤثرين والتحويلات.
// عضو الفريق يرى قسمين فقط: «مهامي» و«حملاتي».
export const pgOf = (A, pg) => pg === "c" ? "camps" : pg === "appr" ? "home" : pg === "pay" ? "inf" : pg === "perf" && !A.role.all ? "home" : pg;
export function topHtml(A) {
  const S = A.S, q = queue(A.M, A.role, A.me, A.t), nPay = q.filter(x => x.k === "pay").length;
  const tabs = A.role.all ? [["home", "اليوم", q.length + adMiss(A).length, "☀️"], ["camps", "الحملات", 0, "📣"], ["inf", A.role.fin && !A.role.mgr ? "التحويلات والمؤثرون" : "المؤثرون والتحويلات", nPay, "🤝"], ["team", "الفريق", 0, "👥"], ["perf", "الأداء", 0, "📊"]]// (v444) «اليوم» أولاً وهي صفحة الفتح
    : [["home", "مهامي", q.length, "✅"], ["camps", "حملاتي", 0, "📣"]];
  const cur = pgOf(A, S.pg);
  return `<div class="ms-hd msx-hd"><div class="msx-tt"><h2 class="ms-ttl">استوديو التسويق</h2><small>${A.role.mgr ? "أدر الحملات والفريق والمؤثرين من مكان واحد" : A.role.fin ? "التحويلات المطلوبة للمؤثرين ومصروفات الحملات" : A.role.all ? "متابعة الحملات (عرض فقط)" : "مهامك في الحملات وما ينتظرك اليوم"}</small></div>
  <nav class="ms-nav msx-nav" aria-label="أقسام استوديو التسويق">${tabs.map(x => `<button type="button" class="${cur === x[0] ? "on" : ""}" data-mkq="pg" data-mkv="${x[0]}"${cur === x[0] ? ' aria-current="page"' : ""}><span class="msx-ni" aria-hidden="true">${x[3]}</span>${x[1]}${x[2] ? `<b class="ms-n">${x[2]}</b>` : ""}</button>`).join("")}</nav>
  <span class="ms-sp"></span>${btn("help", "❔ كيف يعمل", {c: "msx-hb", t: "شرح مختصر لطريقة العمل"})}${A.role.mgr && !A.role.ro ? `<details class="msx-more mtd-new"><summary class="ms-b p" aria-label="إضافة جديد">＋ جديد</summary><div>${btn("new", "📣 حملة جديدة")}${btn("qtask", "✅ مهمة جديدة")}${btn("qdeal", "🤝 اتفاق مع مؤثر")}${btn("padd", "⭐ إضافة مؤثر")}</div></details>` : ""}</div>`;
}

// ---------- الصفحات ----------
export function bodyHtml(A) {
  if (!A.loaded) return `<div class="ms-sk"><i></i><i></i><i></i></div>`;
  const S = A.S, pg = pgOf(A, S.pg);
  if (S.pg === "c") { const c = A.M.C.get(S.c); return c ? campPage(A, c) : empty("هذه الحملة غير متاحة", "ربما حُذفت أو لم تعد ضمن فريقها.", btn("pg", "عرض الحملات", {v: "camps"})) }
  return pg === "perf" && A.role.all ? perfPage(A) : pg === "camps" ? campsPage(A) : pg === "team" && A.role.all ? teamPage(A) : pg === "inf" && A.role.all ? infHub(A) : A.role.all ? todayPage(A) : myPage(A);
}

// ---------- (v362) أدوات العرض الجديدة ----------
const hello = A => { const h = new Date(A.now).getHours(), n = String(nameOf(A, A.me) || "").split(" ")[0]; return `${h < 12 ? "صباح الخير" : "مساء الخير"}${n ? `، <span data-notr>${E(n)}</span>` : ""}` };
const plural = (n, one, two, many) => n === 1 ? one : n === 2 ? two : n + " " + many;
// الخطوة التالية لصاحب المهمة (زر واحد واضح) أو للمدير
export function nextStep(A, x) {
  const can = taskCan(x, A.role, A.me);
  if (A.role.ro) return null;
  if (can.approve) return {q: "tgo", s: "approve", l: "✓ اعتماد", c: "ok", why: "العمل وصلك للمراجعة: افتحه وشاهد المرفقات ثم اعتمده أو أعده بملاحظة."};
  if (x.pid && !dealOfTask(A, x.id) && (can.mine || can.edit) && x.st !== "done") return {q: "tdeal", l: "🤝 سجّل الاتفاق", c: "p", why: "بعد الاتفاق مع المؤثر سجّل المبلغ والآيبان، فيصل لمدير التسويق للاعتماد ثم للمالية."};
  if (x.pid) return null;
  if (can.start) return {q: "tgo", s: "start", l: "▶ ابدأ", c: "p", why: "اضغط «ابدأ» عندما تبدأ العمل على المهمة."};
  if (x.r === "ad" && x.st === "doing" && (can.mine || A.role.mgr || A.role.team) && !adOf(A.M, x.id).some(e => e.dt === A.t)) return {q: "adnew", l: "📢 سجّل صرف اليوم", c: "p", why: "كل يوم سجّل ما صرفته كل منصة، فيُخصم من ميزانية الحملة."};
  if (can.submit && x.st === "doing") return {q: "tgo", s: "submit", l: "📤 أرسل للاعتماد", c: "p", why: "ارفع الصور أو الملفات أو الرابط في المهمة، ثم أرسلها لمدير التسويق ليعتمدها."};
  if (can.finish && x.st === "doing" && can.mine) return {q: "tgo", s: "finish", l: "✓ أنجزتها", c: "ok", why: "عند الانتهاء اضغط «أنجزتها»."};
  return null;
}
const stepBtn = (A, x, sm) => { const n = nextStep(A, x); return n ? btn(n.q, n.l, {c: n.c + (sm ? " sm" : ""), i: x.id, s: n.s}) : "" };
const camState = (A, c) => { const h = health(A.M, c, A.t, !A.role.all); return h.k === "ok" ? ["ok", "🟢 تسير جيداً"] : h.k === "warn" ? ["warn", "🟠 تحتاج انتباهك"] : h.k === "bad" ? ["bad", "🔴 متعثرة"] : c.st === "plan" ? ["idle", "🗓 لم تبدأ بعد"] : c.st === "done" ? ["idle", "🏁 منتهية"] : c.st === "x" ? ["idle", "⛔ ملغاة"] : ["idle", "—"] };
// ترحيب أول مرة لكل دور (يُخفى بزر، ويُحفظ على الجهاز)
function welcome(A) {
  if (A.wel) return ""; const r = A.role;
  const L = r.mgr ? [["📣", "أنشئ الحملة", "الاسم والمدة والميزانية والفريق في 3 خطوات."], ["✅", "وزّع المهام", "اختر نوع المهمة والمسؤول والموعد، أو أضف المهام المعتادة بضغطة."], ["📥", "اعتمد من «اليوم»", "كل عمل أو اتفاق ينتظرك يظهر هنا بزر اعتماد مباشر."], ["📈", "تابع النتائج", "المصروف والأهداف والمبيعات في صفحة الحملة."]]
    : r.fin ? [["🤝", "اتفاق معتمد", "يعتمد مدير التسويق الاتفاق مع المؤثر."], ["💸", "حوّل المبلغ", "يظهر لك في «اليوم» وفي «التحويلات» بالآيبان."], ["🧾", "سجّل التحويل", "اكتب رقم المرجع وأرفق الإيصال."]]
    : r.all ? [["👀", "عرض فقط", "ترى الحملات ومهامها ومصروفاتها ونتائجها دون تعديل."]]
    : [["✅", "مهامك هنا", "كل مهمة أُسندت لك تظهر في «مهامي» مرتبة بالموعد."], ["▶", "ابدأ واعمل", "اضغط «ابدأ»، وارفع الصور والملفات داخل المهمة."], ["📤", "أرسل للاعتماد", "يراجع مدير التسويق العمل ويعتمده أو يعيده بملاحظة."]];
  return `<section class="msx-wel"><div class="h"><b>👋 أهلاً بك في استوديو التسويق</b><span class="ms-sp"></span>${btn("help", "الشرح الكامل", {c: "sm"})}<button type="button" class="ms-ib" data-mkq="welx" aria-label="إخفاء الترحيب" title="إخفاء">✕</button></div><ol>${L.map((s, i) => `<li><i>${s[0]}</i><b>${i + 1}. ${s[1]}</b><small>${s[2]}</small></li>`).join("")}</ol></section>`;
}
// ❔ الشرح الكامل (نافذة): للمدير ولفريق العمل وللمالية
export function helpHtml(A) {
  const r = A.role, sec = (t, L) => `<h4>${t}</h4><ol class="msx-hl">${L.map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join("")}</ol>`;
  const mgr = sec("📣 الحملة", [["أنشئ الحملة", "«＋ حملة جديدة»: الاسم والمدة، ثم الميزانية والأهداف، ثم الفريق. بعدها تقترح عليك المنصة المهام المعتادة لتضيفها بضغطة."], ["ابدأ الحملة", "الحملة الجديدة «مخطط لها»، وعند يوم البداية اضغط «بدء الحملة»، وفي آخرها «إنهاء الحملة»."], ["حالة الحملة", "🟢 تسير جيداً · 🟠 تحتاج انتباهك (مهمة متأخرة أو عمل ينتظرك) · 🔴 متعثرة (تجاوزت الميزانية أو تأخر كثير)."]])
    + sec("✅ المهام", [["أضف مهمة", "اختر نوعها أولاً (تصوير، محتوى، مؤثر، إعلان ممول…) ثم المسؤول والموعد. التفاصيل الأخرى اختيارية."], ["الاعتماد", "مهام التصوير والمحتوى والإعلانات تمر عليك قبل أن تنتهي: يرسلها المسؤول فتظهر لك في «اليوم»، فتعتمدها أو تعيدها بملاحظة."], ["العروض", "المهام قائمة مرتبة بالحالة، ويمكنك تحويلها إلى لوحة أعمدة (اسحب البطاقة لتغيير حالتها) أو تقويم."]])
    + sec("🤝 المؤثرون والفلوس", [["مهمة مؤثر", "أسند مهمة من نوع «المؤثرون» واختر المؤثر. المسؤول يسجّل الاتفاق والآيبان من المهمة."], ["الاعتماد ثم التحويل", "تعتمد الاتفاق ← يُرسَل طلب التحويل فوراً إلى «التحويلات البنكية» ليعمّده مالك النظام ويحوّله ← يُخصم من ميزانية الحملة تلقائياً."], ["الإعلانات الممولة", "مهمة «إعلان ممول» بمنصة أو أكثر، والمسؤول يسجّل كل يوم ما صرفته كل منصة (والمشاهدات والنقرات)."]]);
  const team = sec("✅ مهامك", [["أين أجد مهامي؟", "في «مهامي»: المتأخرة أولاً ثم اليوم ثم هذا الأسبوع. كل مهمة عليها زر واحد للخطوة التالية."], ["ابدأ", "اضغط «ابدأ» عندما تبدأ العمل."], ["سلّم العمل", "افتح المهمة وارفع الصور أو الملفات أو اكتب الرابط، ثم «أرسل للاعتماد». إن أعاده المدير ستجد ملاحظته في أعلى «مهامي»."], ["تعليقات", "اكتب أي سؤال للمدير داخل المهمة نفسها، ويصله إشعار."]])
    + sec("🤝 مهمة مؤثر أو إعلان", [["مؤثر", "بعد الاتفاق اضغط «سجّل الاتفاق»: المبلغ والآيبان والمطلوب منه وتاريخ النشر."], ["إعلان ممول", "كل يوم اضغط «سجّل صرف اليوم» واكتب مبلغ كل منصة. يصلك تذكير الساعة 8 مساءً لو نسيت."]]);
  const fin = sec("💸 التحويلات", [["ما يصلك", "كل اتفاق اعتمده مدير التسويق يظهر في «اليوم» وفي «التحويلات» بإطار كهرماني."], ["التحويل", "اضغط «سدّد الآن» لترى الآيبان واسم صاحب الحساب، وبعد التحويل اكتب رقم المرجع (اختياري) وأرفق الإيصال."], ["البحث", "ابحث باسم المشهور أو الشركة أو المبلغ أو رقم المرجع، أو اعرض «حسب الجهة» لترى كم حُوّل لكل واحد والباقي له."]]);
  return `<h3>❔ كيف يعمل استوديو التسويق</h3><p class="sub">${r.mgr ? "دليلك كمدير تسويق، ثم ما يراه فريقك." : r.fin ? "دليلك كمالية." : "دليلك كعضو في فريق الحملة."}</p><div class="msx-hlp">${r.mgr ? mgr + `<details><summary>ماذا يرى فريق العمل؟</summary>${team}</details><details><summary>ماذا ترى المالية؟</summary>${fin}</details>` : r.fin ? fin + `<details><summary>كيف يعمل مدير التسويق؟</summary>${mgr}</details>` : r.all ? mgr : team}</div>`;
}

// ☀️ اليوم: لمن يرى الكل (مدير التسويق، المالية، المتابع، الأدمن)
const adMiss = A => A.role.mgr && !A.role.ro ? vals(A.M.T).filter(x => x.r === "ad" && x.st === "doing" && (!x.sd || x.sd <= A.t) && A.M.C.has(x.c) && A.M.C.get(x.c).st === "live" && !adOf(A.M, x.id).some(e => e.dt === A.t)).map(x => ({k: "adm", x})) : [];
function todayPage(A) {
  const M = A.M, t = A.t, me = A.me, q = queue(M, A.role, me, t), ap = q.filter(x => x.k === "rev" || x.k === "deal" || x.k === "pay" || x.k === "bkno"), mine = q.filter(x => x.k !== "rev" && x.k !== "deal" && x.k !== "pay" && x.k !== "bkno");
  const live = sortC(camps(A).filter(c => c.st === "live" || c.st === "plan")), allT = vals(M.T), late = allT.filter(x => isLate(x, t) && M.C.has(x.c) && (M.C.get(x.c).st === "live" || M.C.get(x.c).st === "plan"));
  // (v444) الإعلانات الجارية بلا صرف مسجّل اليوم (كانت في «القرار الآن» بصفحة الأداء فقط): تظهر للمدير ضمن «المطلوب منك»
  const adm = adMiss(A);
  const nPay = ap.filter(x => x.k === "pay").length, nRev = ap.length - nPay, todo = ap.concat(adm, mine);
  const sum = [nRev ? plural(nRev, "أمر واحد ينتظر اعتمادك", "أمران ينتظران اعتمادك", "أمور تنتظر اعتمادك") : "", nPay ? plural(nPay, "تحويل واحد مطلوب", "تحويلان مطلوبان", "تحويلات مطلوبة") : "", adm.length ? plural(adm.length, "إعلان واحد بلا صرف مسجّل اليوم", "إعلانان بلا صرف مسجّل اليوم", "إعلانات بلا صرف مسجّل اليوم") : "", late.length ? plural(late.length, "مهمة متأخرة في الفريق", "مهمتان متأخرتان في الفريق", "مهام متأخرة في الفريق") : ""].filter(Boolean);
  const hero = `<section class="msx-hero mtd-h"><div><h3>${hello(A)} 👋</h3><p>${sum.length ? sum.join(" · ") : "لا شيء معلّق الآن. كل شيء على المسار."}</p></div></section>`;
  // 📊 كروت الأداء (نفس حساب صفحة «الأداء» ونفس الفترة المختارة)
  const rg = perfRange(A.S.pr, t, M), P = M.C.size ? perfLinks(M, perf(M, rg, t)) : null;
  const pf = P ? `<div class="mpf mtd-pf"><div class="mpf-top mtd"><div><h3 class="mpf-h">📊 الأداء</h3></div><span class="ms-sp"></span><div class="ms-seg sm" role="tablist" aria-label="الفترة">${PRG.map(x => `<button type="button" role="tab" class="${rg.k === x[0] ? "on" : ""}" aria-selected="${rg.k === x[0]}" data-mkq="prg" data-mkv="${x[0]}">${x[1]}</button>`).join("")}</div>${btn("pg", "التفاصيل", {c: "sm", v: "perf"})}</div>${perfHero(A, P, true)}</div>` : "";
  const inbox = `<section class="ms-bx msx-inb"><h3>📥 المطلوب منك <small>${todo.length}</small></h3>${todo.length ? `<div class="ms-ql">${todo.slice(0, 12).map(it => qItem(A, it)).join("")}</div>${todo.length > 12 ? `<p class="ms-mu">+${todo.length - 12} أمور أخرى.</p>` : ""}` : `<div class="ms-ok0">✓ لا شيء بانتظارك الآن</div>`}</section>`;
  const cs = `<section class="ms-bx"><h3>📣 ${A.role.mgr ? "حملاتك" : "الحملات"} <small>${live.length}</small><span class="ms-sp"></span>${btn("pg", "كل الحملات", {c: "sm", v: "camps"})}</h3>${live.length ? `<div class="msx-cl">${live.slice(0, 6).map(c => campRow(A, c)).join("")}</div>` : empty("لا حملات جارية", A.role.mgr ? "ابدأ بإنشاء أول حملة." : "", A.role.mgr && !A.role.ro ? btn("new", "＋ حملة جديدة", {c: "p"}) : "")}</section>`;
  const W = workload(M, live.map(c => c.id), t).filter(p => p.od || p.rev).slice(0, 5);
  const tm = W.length ? `<section class="ms-bx"><h3>👥 الفريق <small>${plural(W.length, "واحد يحتاج متابعة", "اثنان يحتاجان متابعة", "يحتاجون متابعة")}</small><span class="ms-sp"></span>${btn("pg", "الفريق", {c: "sm", v: "team"})}</h3>${W.map(p => `<div class="msx-pr">${av(A, p.e)}<b data-notr>${E(nameOf(A, p.e))}</b><span class="ms-sp"></span>${p.od ? `<span class="ms-ch r">⏰ ${p.od} متأخرة</span>` : ""}${p.rev ? `<span class="ms-ch wn">📥 ${p.rev} للاعتماد</span>` : ""}</div>`).join("")}</section>` : "";
  const fd = `<details class="ms-bx msx-dt"><summary><h3>🕒 آخر النشاط</h3></summary>${feedList(A, null, 12)}</details>`;
  return `${welcome(A)}${hero}${pf}<div class="ms-2"><div>${inbox}</div><div>${cs}${tm}${fd}</div></div>`;
}
// (v444) سطر حملة بجملة واحدة بدل ثلاثة أشرطة: كم صُرف من الميزانية، كم بقي من الوقت، وكم أُنجز
function campRow(A, c) {
  const M = A.M, t = A.t, ts = tkStat(M, c.id, t), st = camState(A, c), s = A.role.all ? spend(M, c.id) : null, bud = N(c.bud), p = s && bud ? pct(s.tot, bud) : 0;
  const left = c.st === "live" ? (c.to >= t ? "تبقّى " + days(t, c.to) + " يوماً" : "انتهت مدتها") : c.st === "plan" ? (c.from > t ? "تبدأ بعد " + days(t, c.from) + " يوماً" : "جاهزة للبدء") : "";
  const parts = [s && bud ? `<span${p > 100 ? ' class="ov"' : ""}>صُرف ${p}% من الميزانية</span>` : s && s.tot ? "صُرف " + money(s.tot) + " ريال" : s ? "لم يُصرف شيء بعد" : "", left, ts.n ? "أُنجزت " + ts.done + " من " + ts.n + " مهمة" : "بلا مهام بعد"].filter(Boolean);
  return `<article class="msx-cr mtd-cr ${st[0]}" style="--cc:${ccol(c)}" data-mkq="open" data-mki="${E(c.id)}" tabindex="0" role="button"><div class="r1"><b data-notr>${E(c.n)}</b><span class="msx-st ${st[0]}">${st[1]}</span></div><small>${parts.join(" · ")}</small></article>`;
}
// سطر حملة مختصر: الاسم، حالتها بكلمات، 3 أشرطة، وأهم ملاحظة
function campLine(A, c) {
  const M = A.M, t = A.t, ts = tkStat(M, c.id, t), h = health(M, c, t, !A.role.all), st = camState(A, c), s = A.role.all ? spend(M, c.id) : null, bud = N(c.bud), tp = timeP(c, t);
  const left = c.st === "live" ? (c.to >= t ? "تبقّى " + days(t, c.to) + " يوماً" : "انتهت مدتها") : c.st === "plan" ? (c.from > t ? "تبدأ بعد " + days(t, c.from) + " يوماً" : "جاهزة للبدء") : "";
  return `<article class="msx-cr ${st[0]}" style="--cc:${ccol(c)}" data-mkq="open" data-mki="${E(c.id)}" tabindex="0" role="button"><div class="r1"><b data-notr>${E(c.n)}</b><span class="msx-st ${st[0]}">${st[1]}</span></div>
  <small>${left}${h.why.length ? ` · <em>${E(h.why[0])}</em>` : ""}</small>
  <div class="r2">${meter("المهام", ts.p, "k", ts.done + "/" + ts.n)}${s && bud ? meter("الميزانية", pct(s.tot, bud), barC(pct(s.tot, bud)), pct(s.tot, bud) + "%") : ""}${c.st === "live" ? meter("الوقت", tp, "t", tp + "%") : ""}</div></article>`;
}
// ✅ مهامي: عضو فريق الحملة
function myPage(A) {
  const M = A.M, t = A.t, me = A.me, q = queue(M, A.role, me, t), mine = vals(M.T).filter(x => x.as === me), open = mine.filter(x => x.st !== "done"), B = buckets(mine, t), late = open.filter(x => isLate(x, t)).length, ret = q.filter(x => x.k === "ret" || x.k === "dno");
  const today0 = open.filter(x => x.du === t).length, wk = A.now - 7 * 864e5, doneW = mine.filter(x => x.st === "done" && N(x.dn && x.dn.at) >= wk).length;
  const sum = [late ? plural(late, "مهمة متأخرة", "مهمتان متأخرتان", "مهام متأخرة") : "", today0 ? plural(today0, "مهمة موعدها اليوم", "مهمتان موعدهما اليوم", "مهام موعدها اليوم") : "", ret.length ? plural(ret.length, "عمل أُعيد إليك", "عملان أُعيدا إليك", "أعمال أُعيدت إليك") : ""].filter(Boolean);
  const hero = `<section class="msx-hero"><div><h3>${hello(A)} 👋</h3><p>${open.length ? `لديك ${plural(open.length, "مهمة مفتوحة", "مهمتان مفتوحتان", "مهام مفتوحة")}${sum.length ? ": " + sum.join(" · ") : "."}` : mine.length ? "أنجزت كل ما أُسند إليك. 👏" : "لا مهام لديك بعد. عند إسناد مهمة لك ستظهر هنا ويصلك إشعار."}</p></div>
  <div class="msx-mini"><div class="${late ? "r" : ""}"><b>${open.length}</b><small>مفتوحة</small></div><div class="${late ? "r" : "k"}"><b>${late}</b><small>متأخرة</small></div><div class="k"><b>${doneW}</b><small>أنجزتُ هذا الأسبوع</small></div></div></section>`;
  const rt = ret.length ? `<section class="ms-bx msx-ret"><h3>↩️ أُعيد إليك للتعديل <small>${ret.length}</small></h3><div class="ms-ql">${ret.map(it => qItem(A, it)).join("")}</div></section>` : "";
  const L = B.filter(g => g.k !== "rev"), R = B.filter(g => g.k === "rev")[0];
  const tasks = `<section class="ms-bx"><h3>✅ مهامي <small>${open.length}</small></h3>${L.length ? L.map(g => `<div class="ms-gp ${g.k}"><h4>${g.l} <small>${g.L.length}</small></h4><div class="msx-tl">${g.L.map(x => myCard(A, x)).join("")}</div></div>`).join("") : empty(mine.length ? "لا مهام مفتوحة" : "لا مهام بعد", mine.length ? "كل مهامك أُنجزت أو أُرسلت للاعتماد." : "")}
  ${R ? `<details class="msx-dt2"><summary>📤 أرسلتُها وتنتظر الاعتماد <small>${R.L.length}</small></summary><div class="msx-tl">${R.L.map(x => myCard(A, x)).join("")}</div></details>` : ""}</section>`;
  const live = sortC(camps(A).filter(c => c.st === "live" || c.st === "plan"));
  const cs = live.length ? `<section class="ms-bx"><h3>📣 حملاتي <small>${live.length}</small></h3><div class="msx-cl">${live.map(c => campLine(A, c)).join("")}</div></section>` : "";
  return `${welcome(A)}${hero}${rt}<div class="ms-2"><div>${tasks}</div><div>${cs}</div></div>`;
}
// بطاقة مهمة كبيرة بزر الخطوة التالية
function myCard(A, x) {
  const r = rl(x.r), late = isLate(x, A.t), n = nextStep(A, x), cs = clStat(x), deal = x.pid ? dealOfTask(A, x.id) : null;
  const sub = x.st === "rev" ? "📥 بانتظار اعتماد مدير التسويق" : deal ? `🤝 الاتفاق: ${E(DST[deal.st] || "")}` : x.r === "ad" && adSum(A.M, x.id) ? `صُرف ${money(adSum(A.M, x.id))} ريال` : TST[x.st] || "";
  return `<article class="msx-tk${late ? " late" : ""}" style="--wc:${r[3]}" data-mkq="topen" data-mki="${E(x.id)}" tabindex="0" role="button"><span class="ic" aria-hidden="true">${r[1]}</span>
  <div class="tx"><b data-notr>${E(x.t)}</b><small><span data-notr>${E(cname(A, x.c))}</span> · ${E(r[2])} · ${sub}</small>${cs.n ? `<div class="ms-bar k xs"><i style="width:${pct(cs.k, cs.n)}%"></i></div>` : ""}</div>
  <div class="mt">${dueChip(x, A.t)}${counters(A, x)}</div><div class="msx-go">${n ? btn(n.q, n.l, {c: n.c + " sm", i: x.id, s: n.s}) : `<span class="ms-mu">افتح</span>`}</div></article>`;
}

// صف مهمة (في مساحتي، الفريق، القائمة)
function tRow(A, x, o) {
  o = o || {}; const r = rl(x.r), late = isLate(x, A.t);
  const quick = o.quick === false || A.role.ro ? "" : stepBtn(A, x, true);// (v362) زر واحد للخطوة التالية
  return `<div class="ms-tr${x.st === "done" ? " dn" : ""}${late ? " late" : ""}" data-mkq="topen" data-mki="${E(x.id)}" tabindex="0" role="button" style="--wc:${r[3]}">
  <i class="dot msx-ic" title="${E(r[2])}" aria-hidden="true">${r[1]}</i><div class="ti"><b data-notr>${E(x.t)}</b><small>${o.camp === false ? E(r[2]) : `<span data-notr>${E(cname(A, x.c))}</span> · ${E(r[2])}`}${x.pid ? ` · 🤝 <span data-notr>${E(partyOf(A, x.pid).n)}</span>` : ""}</small></div>
  <div class="mt">${counters(A, x)}${dueChip(x, A.t)}${N(x.pr) ? `<span class="ms-pr p${N(x.pr)}">${PRI[N(x.pr)]}</span>` : ""}${o.st === false ? "" : pill(x.st, TST[x.st] || "")}${o.who === false ? "" : av(A, x.as)}</div>${quick ? `<div class="qa">${quick}</div>` : ""}</div>`;
}

// عنصر في «يحتاج قرارك»
function qItem(A, it) {
  const now = A.now;
  if (it.k === "adm") { const x = it.x; return `<div class="ms-qi pay" data-mkq="topen" data-mki="${E(x.id)}" tabindex="0" role="button"><span class="k">📢 صرف اليوم لم يُسجَّل</span><div class="t"><b data-notr>${E(x.t)}</b><small><span data-notr>${E(cname(A, x.c))}</span> · ${adPf(x).map(k => E(ADS[k] || k)).join(" · ") || "إعلان ممول"} · المسؤول <b data-notr>${E(nameOf(A, x.as))}</b></small></div><div class="a">${btn("adnew", "سجّل الصرف", {c: "sm", i: x.id})}</div></div>` }
  if (it.k === "rev" || it.k === "ret" || it.k === "due") {
    const x = it.x, head = it.k === "rev" ? ["rev", "📥 بانتظار اعتمادك"] : it.k === "ret" ? ["ret", "↩️ أُعيد إليك للتعديل"] : isLate(x, A.t) ? ["late", "⏰ متأخرة"] : ["due", "🗓 موعدها قريب"];
    const sub = it.k === "rev" ? `أرسله <b data-notr>${E(x.sb && x.sb.n || nameOf(A, x.as))}</b> · ${ago(x.sb && x.sb.at, now)}${N(x.rn) ? " · بعد التعديل (الجولة " + (N(x.rn) + 1) + ")" : ""}`
      : it.k === "ret" ? `<span data-notr>${E(x.rt && x.rt.note || "")}</span> · <b data-notr>${E(x.rt && x.rt.n || "")}</b>` : `${dueChip(x, A.t)} · ${E(rl(x.r)[2])}`;
    const can = taskCan(x, A.role, A.me);
    const acts = A.role.ro ? "" : it.k === "rev" ? btn("tgo", "✓ اعتماد", {c: "ok sm", i: x.id, s: "approve"}) + btn("tgo", "↩ إعادة للتعديل", {c: "sm", i: x.id, s: "return"})
      : can.submit ? btn("tgo", x.st === "todo" ? "ابدأ العمل" : "أرسل للاعتماد", {c: "p sm", i: x.id, s: x.st === "todo" ? "start" : "submit"}) : can.start ? btn("tgo", "ابدأ العمل", {c: "p sm", i: x.id, s: "start"}) : can.finish ? btn("tgo", "✓ أنجزتها", {c: "ok sm", i: x.id, s: "finish"}) : "";
    return `<div class="ms-qi ${head[0]}" data-mkq="topen" data-mki="${E(x.id)}" tabindex="0" role="button"><span class="k">${head[1]}</span><div class="t"><b data-notr>${E(x.t)}</b><small><span data-notr>${E(cname(A, x.c))}</span> · ${sub}</small></div><div class="a">${acts}</div></div>`;
  }
  const d = it.d, head = it.k === "deal" ? ["rev", "🤝 اتفاق بانتظار اعتمادك"] : it.k === "pay" ? ["pay", "💸 تحويل مطلوب"] : it.k === "bkno" ? ["ret", "🏦 رُفض طلب التحويل"] : ["ret", "↩️ رُفض اتفاقك"];
  const sub = it.k === "deal" ? `سجّله <b data-notr>${E(d.by && d.by.n || "")}</b> · ${ago(d.upd || d.ts, now)}` : it.k === "pay" ? `اعتمده <b data-notr>${E(d.ap && d.ap.n || "")}</b> · ${ago(d.ap && d.ap.at, now)}` : it.k === "bkno" ? `<span data-notr>${E(d.bk.nt || "")}</span>` : `<span data-notr>${E(d.ap && d.ap.note || "")}</span>`;
  const acts = A.role.ro ? "" : it.k === "deal" ? btn("dok", "✓ اعتماد", {c: "ok sm", i: d.id}) + btn("dno", "رفض", {c: "sm", i: d.id}) : it.k === "pay" ? btn("pay", "بيانات التحويل", {c: "p sm", i: d.id}) : it.k === "bkno" ? btn("dxl", "إلغاء الاتفاق", {c: "sm", i: d.id}) : btn("dedit", "تصحيح وإعادة الإرسال", {c: "p sm", i: d.id});
  return `<div class="ms-qi ${head[0]}" data-mkq="dopen" data-mki="${E(d.id)}" tabindex="0" role="button"><span class="k">${head[1]}</span><div class="t"><b><span data-notr>${E(d.n)}</span> · ${money(d.amt)} ريال</b><small><span data-notr>${E(cname(A, d.c))}</span> · ${sub}</small></div><div class="a">${acts}</div></div>`;
}
function feedList(A, cids, lim, ref) {
  let L = feed(A.M, cids, ref ? 400 : lim); if (ref) L = L.filter(e => e.ref === ref).slice(0, lim);
  const ic = {new: "🚀", task: "📌", sub: "📤", ret: "↩️", ok: "✅", done: "✅", deal: "🤝", pay: "💸", exp: "🧾"};
  return L.length ? `<ul class="ms-fd">${L.map(e => `<li${e.ref && !ref ? ` data-mkq="${e.ref[0] === "t" ? "topen" : "dopen"}" data-mki="${E(e.ref.slice(2))}" tabindex="0" role="button"` : ""}><span class="i">${ic[e.k] || "•"}</span><div><b data-notr>${E(e.who)}</b> ${E(e.verb)} <span data-notr>«${E(e.obj)}»</span><small>${ref || (cids && cids.length === 1) ? "" : `<span data-notr>${E(cname(A, e.c))}</span> · `}${ago(e.at, A.now)}</small></div></li>`).join("")}</ul>` : `<p class="ms-mu">لا نشاط بعد.</p>`;
}

// 📣 الحملات
function campCard(A, c) {
  const M = A.M, t = A.t, ts = tkStat(M, c.id, t), h = health(M, c, t, !A.role.all), s = A.role.all ? spend(M, c.id) : null, kp = kpP(c), pe = dealsOf(M, c.id).filter(d => d.st === "pend").length;
  const left = c.st === "live" ? (c.to >= t ? "تبقّى " + days(t, c.to) + " يوماً" : "انتهت مدتها") : c.st === "plan" ? (c.from > t ? "تبدأ بعد " + days(t, c.from) + " يوماً" : "جاهزة للبدء") : "";
  return `<article class="ms-cc" style="--cc:${ccol(c)}" data-mkq="open" data-mki="${E(c.id)}" tabindex="0" role="button">
  <header><b data-notr>${E(c.n)}</b>${hpill(h)}</header>
  <small>${pill(c.st, CST[c.st] || "")} <bdi dir="ltr">${E(dm(c.from))} ← ${E(dm(c.to))}</bdi>${left ? " · " + left : ""}</small>
  <div class="ms-ms">${meter("المهام", ts.p, "k", ts.done + "/" + ts.n)}${s ? meter("الميزانية", pct(s.tot, N(c.bud)), barC(pct(s.tot, N(c.bud))), pct(s.tot, N(c.bud)) + "%") : ""}${kp == null ? "" : meter("الأهداف", kp, "k", kp + "%")}</div>
  <footer>${avs(A, Array.isArray(c.tm) ? c.tm : [], 5)}<span class="ms-sp"></span>${ts.od ? `<span class="ms-ch r">⏰ ${ts.od} متأخرة</span>` : ""}${ts.rev ? `<span class="ms-ch wn">📥 ${ts.rev} للاعتماد</span>` : ""}${pe ? `<span class="ms-ch wn">🤝 ${pe}</span>` : ""}</footer></article>`;
}
function timeline(A, L) {
  if (!L.length) return ""; const t = A.t; let a = L[0].from, b = L[0].to; L.forEach(c => { if (c.from < a) a = c.from; if (c.to > b) b = c.to }); if (t < a) a = t; if (t > b) b = t;
  a = addD(a, -2); b = addD(b, 2); const span = Math.max(1, days(a, b)), pos = d => Math.max(0, Math.min(100, days(a, d) / span * 100)), marks = [];
  let y = +a.slice(0, 4), m = +a.slice(5, 7); for (let i = 0; i < 24; i++) { const d = y + "-" + ("0" + m).slice(-2) + "-01"; if (d > b) break; if (d >= a) marks.push([d, MONTHS[m - 1]]); m++; if (m > 12) { m = 1; y++ } }
  return `<div class="ms-tm"><div class="ax">${marks.map(x => `<span style="inset-inline-start:${pos(x[0])}%">${x[1]}</span>`).join("")}</div>
  ${L.map(c => `<div class="rw"><div class="rn" data-notr>${E(c.n)}</div><div class="tr"><i class="now" style="inset-inline-start:${pos(t)}%"></i><button type="button" class="bx${c.st === "x" ? " cx" : ""}" style="--cc:${ccol(c)};inset-inline-start:${pos(c.from)}%;width:${Math.max(1.5, pos(addD(c.to, 1)) - pos(c.from))}%" data-mkq="open" data-mki="${E(c.id)}" title="${E(c.n)}"><span>${E(dm(c.from))} ← ${E(dm(c.to))}</span></button></div></div>`).join("")}</div>`;
}
function campsPage(A) {
  const S = A.S, all = camps(A), F = [["act", "النشطة", c => c.st === "live" || c.st === "plan"], ["live", "جارية", c => c.st === "live"], ["plan", "مخطط لها", c => c.st === "plan"], ["done", "منتهية", c => c.st === "done"], ["x", "ملغاة", c => c.st === "x"], ["all", "الكل", () => true]];
  const f = F.find(x => x[0] === S.f) || F[0], q = String(S.q || "").trim().toLowerCase(), L = sortC(all.filter(f[2]).filter(c => !q || String(c.n).toLowerCase().indexOf(q) >= 0));
  const bar = `<div class="ms-fb"><div class="ms-seg">${F.map(x => { const n = all.filter(x[2]).length; return `<button type="button" class="${f[0] === x[0] ? "on" : ""}" data-mkq="f" data-mkf="${x[0]}">${x[1]}${n ? ` <i>${n}</i>` : ""}</button>` }).join("")}</div><span class="ms-sp"></span>
  <input id="ms-q" class="ms-in" type="search" placeholder="ابحث باسم الحملة" value="${E(S.q || "")}" aria-label="بحث في الحملات">
  <div class="ms-seg sm">${[["cards", "بطاقات"], ["rows", "جدول"], ["tl", "زمني"]].map(x => `<button type="button" class="${S.lay === x[0] ? "on" : ""}" data-mkq="lay" data-mkv="${x[0]}">${x[1]}</button>`).join("")}</div></div>`;
  if (!all.length) return empty("لا حملات بعد", A.role.mgr ? "أنشئ أول حملة: الهدف، المدة، الميزانية، والفريق." : "عند إضافتك لفريق حملة ستظهر هنا.", A.role.mgr ? btn("new", "＋ حملة جديدة", {c: "p"}) : "");
  if (!L.length) return bar + empty("لا حملات بهذا الفلتر", "");
  if (S.lay === "tl") return bar + timeline(A, L);
  if (S.lay === "rows") return bar + `<div class="ms-tw"><table class="ms-tb"><thead><tr><th>الحملة</th><th>الحالة</th><th>الصحة</th><th>المدة</th><th>المهام</th>${A.role.all ? "<th>الميزانية</th><th>المصروف</th>" : ""}<th>الفريق</th></tr></thead><tbody>${L.map(c => { const ts = tkStat(A.M, c.id, A.t), s = A.role.all ? spend(A.M, c.id) : null;
    return `<tr data-mkq="open" data-mki="${E(c.id)}" tabindex="0" role="button"><td data-l="الحملة"><b data-notr>${E(c.n)}</b></td><td data-l="الحالة">${pill(c.st, CST[c.st] || "")}</td><td data-l="الصحة">${hpill(health(A.M, c, A.t, !A.role.all))}</td><td data-l="المدة"><bdi dir="ltr">${E(dm(c.from))} ← ${E(dm(c.to))}</bdi></td><td data-l="المهام">${ts.done}/${ts.n}${ts.od ? ` <span class="ms-ch r">${ts.od} متأخرة</span>` : ""}</td>${s ? `<td class="n" data-l="الميزانية">${money(c.bud)}</td><td class="n" data-l="المصروف">${money(s.tot)} <small>${pct(s.tot, N(c.bud))}%</small></td>` : ""}<td data-l="الفريق">${avs(A, Array.isArray(c.tm) ? c.tm : [], 4)}</td></tr>` }).join("")}</tbody></table></div>`;
  return bar + `<div class="ms-g">${L.map(c => campCard(A, c)).join("")}</div>`;
}

// 👥 الفريق
function teamPage(A) {
  const act = camps(A).filter(c => c.st === "live" || c.st === "plan").map(c => c.id), W = workload(A.M, act, A.t), S = A.S;
  if (!W.length) return empty("لا مهام في الحملات النشطة", "عند إسناد المهام ستظهر هنا متابعة كل عضو في الفريق.");
  const tot = W.reduce((a, p) => ({open: a.open + p.open, od: a.od + p.od, rev: a.rev + p.rev, done: a.done + p.done, n: a.n + p.n}), {open: 0, od: 0, rev: 0, done: 0, n: 0}), mx = Math.max.apply(null, W.map(p => p.n).concat([1]));
  const dl = []; for (let i = 0; i < 14; i++) dl.push(addD(A.t, i));
  const tf = S.tf === "od" || S.tf === "rev" ? S.tf : "all", isOd = x => x.st !== "done" && isLate(x, A.t), tOk = x => tf === "od" ? isOd(x) : tf === "rev" ? x.st === "rev" : x.st !== "done", V = W.filter(p => tf === "all" || p[tf] > 0);
  const tile = (k, cls, l, b, em) => `<button type="button" class="${cls}${tf === k ? " on" : ""}" data-mkq="tf" data-mkv="${k}" aria-pressed="${tf === k}"><small>${l}</small><b>${b}</b><em>${em}</em></button>`;
  return `<div class="ms-tl mfy-tl mtm-tl">${tile("all", "", "كل الفريق", W.length, tot.open + " مهمة مفتوحة في " + act.length + " حملة نشطة")}${tile("od", tot.od ? "r" : "k", "متأخرة عن موعدها", tot.od, tot.od ? "تحتاج متابعة" : "لا تأخير")}${tile("rev", tot.rev ? "wn" : "", "بانتظار الاعتماد", tot.rev, "أعمال أُرسلت")}</div>
  <p class="ms-mu mfy-hi">${tf === "od" ? "من عنده مهام فات موعدها، ومهامه المتأخرة تحته." : tf === "rev" ? "أعمال أرسلها الفريق وتنتظر اعتمادك." : "الأكثر تأخراً أولاً. اضغط على أي شخص لعرض مهامه المفتوحة."}</p>
  <section class="ms-bx mtm-bx">
  ${!V.length ? `<p class="ms-mu">${tf === "od" ? "لا مهام متأخرة. 👌" : "لا أعمال بانتظار الاعتماد."}</p>` : ""}${V.map(p => { const on = tf !== "all" || S.tm === p.e, seg = k => p[k] ? `<i class="${k}" style="flex:${p[k]}" title="${TST[k]}: ${p[k]}"></i>` : "";
    return `<div class="ms-wl${on ? " on" : ""}"><button type="button" class="wh" data-mkq="tm" data-mki="${E(p.e)}" aria-expanded="${on}">${av(A, p.e, "big")}<span class="nm"><b data-notr>${E(nameOf(A, p.e))}</b><small>${p.open} مفتوحة${p.od ? ` · <em class="r">${p.od} متأخرة</em>` : ""}${p.rev ? ` · ${p.rev} للاعتماد` : ""}${p.next ? " · الموعد القادم " + E(dm(p.next)) : ""}</small></span>
    <span class="wb" style="width:${Math.max(18, Math.round(p.n / mx * 100))}%">${seg("todo")}${seg("doing")}${seg("rev")}${seg("done")}</span>
    <span class="ht" aria-hidden="true">${p.week.map((n, i) => `<i class="h${Math.min(3, n)}" title="${E(dm(dl[i]))}: ${n}"></i>`).join("")}</span><b class="pc">${pct(p.done, p.n)}%</b></button>
    ${on ? `<div class="bd">${p.L.filter(tOk).sort((a, b) => String(a.du || "9").localeCompare(String(b.du || "9"))).map(x => tRow(A, x, {who: false})).join("") || `<p class="ms-mu">لا مهام مفتوحة.</p>`}</div>` : ""}</div>` }).join("")}</section>`;
}

// ---------- 🤝 (v272) الجهات والتحويلات ----------
const tyOf = (A, d) => { const r = d.pid ? A.M.P.get(d.pid) : null; return (r && r.ty) || d.ty || "p" };
const tyChip = (A, d) => { const t = tyOf(A, d); return `<span class="ms-ty ${t}">${t === "c" ? "🏢" : "⭐"} ${PTY[t]}</span>` };
const stampTxt = (A, s, verb) => s ? `${verb} <b data-notr>${E(s.n || "")}</b> · ${ago(s.at, A.now)}` : "";
// ملخّص الجهة: كم حُوّل لها، في كم تحويل، وكم الباقي
function partyLine(p) { if (!p.nPaid) return `لم يُحوَّل له من قبل · الباقي <b class="${p.wait ? "wn" : "k"}">${money(p.wait)}</b> ريال`; return `حُوّل له <b>${money(p.paid)}</b> ريال في <b>${p.nPaid}</b> ${p.nPaid === 1 ? "تحويل" : "تحويلات"} · الباقي <b class="${p.wait ? "wn" : "k"}">${money(p.wait)}</b> ريال` }
function partyBox(A, d) {
  const p = parties(A.M).get(dealKey(d)); if (!p || (p.L.length < 2 && !p.paid && !p.wait)) return "";
  return `<div class="ms-pb"><div class="h"><b>${p.ty === "c" ? "🏢" : "⭐"} سجل هذه الجهة</b><small>${p.L.length} ${p.L.length === 1 ? "اتفاق" : "اتفاقات"}</small></div><p>${partyLine(p)}</p>${p.pend ? `<small>وبانتظار الاعتماد ${money(p.pend)} ريال</small>` : ""}</div>`;
}
function payRow(A, d, P) {
  const p = P.get(dealKey(d)), paid = d.st === "paid", fin = A.role.fin && !A.role.ro;
  return `<article class="ms-py ${paid ? "paid" : "wait"}" data-mkq="dopen" data-mki="${E(d.id)}" tabindex="0" role="button">
  <div class="st">${paid ? `<b>✔ تم السداد</b><small>${ago(d.pd && d.pd.at, A.now)}</small>` : `<b>${bkOf(d) ? `🏦 <span>${BKS[d.bk.st]}</span>` : "⏳ بانتظار التحويل"}</b><small>${ago(d.ap && d.ap.at, A.now)}</small>`}</div>
  <div class="nm"><b data-notr>${E(d.n)}</b><span>${tyChip(A, d)}<span class="ms-ws" style="--wc:#8a5a83">${E(lab(PF, d.pf))}</span></span><small><span data-notr>${E(cname(A, d.c))}</span> · ${paid ? `حوّله <span data-notr>${E(d.pd && d.pd.n || "")}</span>${d.pd && d.pd.ref ? ` · المرجع <bdi dir="ltr" data-notr>${E(d.pd.ref)}</bdi>` : ""}` : `اعتمده <span data-notr>${E(d.ap && d.ap.n || "")}</span>`}</small></div>
  <div class="amo"><b>${money(d.amt)}</b><small>ريال</small></div>
  <div class="pl">${p ? partyLine(p) : ""}</div>
  <div class="ac">${!paid && fin && !d.bk ? btn("pay", "💸 سدّد الآن", {c: "p", i: d.id}) : ""}</div></article>`;
}
function payPage(A) {
  const S = A.S, P = parties(A.M), all = vals(A.M.D).filter(d => d.st === "ok" || d.st === "paid"), raw = String(S.pq || "").trim(), q = normName(raw), dig = raw.replace(/[٠-٩]/g, x => "٠١٢٣٤٥٦٧٨٩".indexOf(x)).replace(/[^0-9]/g, "");
  const hit = d => !q || normName(d.n).indexOf(q) >= 0 || normName(cname(A, d.c)).indexOf(q) >= 0 || normName(d.pd && d.pd.ref).indexOf(q) >= 0 || (dig.length >= 2 && String(Math.round(N(d.amt))).indexOf(dig) >= 0);
  const F = [["all", "الكل", () => true], ["wait", "بانتظار التحويل", d => d.st === "ok"], ["paid", "تم السداد", d => d.st === "paid"], ["p", "المشاهير", d => tyOf(A, d) === "p"], ["c", "شركات الدعاية", d => tyOf(A, d) === "c"]], f = F.find(x => x[0] === S.pf) || F[0];
  const L = all.filter(f[2]).filter(hit).sort((a, b) => (a.st === "ok" ? 0 : 1) - (b.st === "ok" ? 0 : 1) || (a.st === "ok" ? N(a.ap && a.ap.at) - N(b.ap && b.ap.at) : N(b.pd && b.pd.at) - N(a.pd && a.pd.at)));
  const w = all.filter(d => d.st === "ok"), pd = all.filter(d => d.st === "paid"), sum = X => X.reduce((a, d) => a + N(d.amt), 0), nP = new Set(all.map(dealKey)).size;
  const tiles = `<div class="ms-tl"><div class="${w.length ? "wn hot" : "k"}"><small>بانتظار التحويل</small><b>${w.length}</b><em>${money(sum(w))} ريال</em></div><div class="k"><small>تم سداده</small><b>${money(sum(pd))}</b><em>ريال في ${pd.length} ${pd.length === 1 ? "تحويل" : "تحويلات"}</em></div><div><small>إجمالي المعتمد</small><b>${money(sum(all))}</b><em>ريال</em></div><div><small>مشاهير وشركات دعاية</small><b>${nP}</b><em>جهة تعاملنا معها</em></div></div>`;
  const bar = `<div class="ms-fb"><input id="ms-pq" class="ms-in big" type="search" placeholder="ابحث باسم المشهور أو شركة الدعاية أو المبلغ أو رقم المرجع" value="${E(S.pq || "")}" aria-label="بحث في التحويلات"><div class="ms-seg">${F.map(x => { const n = all.filter(x[2]).length; return `<button type="button" class="${f[0] === x[0] ? "on" : ""}" data-mkq="pf" data-mkf="${x[0]}">${x[1]}${n ? ` <i>${n}</i>` : ""}</button>` }).join("")}</div><span class="ms-sp"></span>
  <div class="ms-seg sm">${[["deals", "التحويلات"], ["parties", "حسب الجهة"]].map(x => `<button type="button" class="${(S.pv || "deals") === x[0] ? "on" : ""}" data-mkq="pvw" data-mkv="${x[0]}">${x[1]}</button>`).join("")}</div></div>`;
  if (!all.length) return tiles + empty("لا تعميدات بعد", "عند اعتماد مدير التسويق لاتفاق مع مشهور أو شركة دعاية يظهر هنا للمالية.");
  if (S.pv === "parties") {
    const keys = new Set(L.map(dealKey)), PL = Array.from(P.values()).filter(p => keys.has(p.k)).sort((a, b) => b.wait - a.wait || b.paid - a.paid);
    return tiles + bar + (PL.length ? `<div class="ms-tw"><table class="ms-tb ms-ptb"><thead><tr><th>الجهة</th><th>النوع</th><th>الاتفاقات</th><th>المعتمد</th><th>حُوّل له</th><th>عدد التحويلات</th><th>الباقي</th><th>الحالة</th></tr></thead><tbody>${PL.map(p => `<tr data-mkq="pone" data-mkv="${E(p.n)}" tabindex="0" role="button"><td data-l="الجهة"><b data-notr>${E(p.n)}</b></td><td data-l="النوع"><span class="ms-ty ${p.ty}">${PTY[p.ty]}</span></td><td class="n" data-l="الاتفاقات">${p.L.length}</td><td class="n" data-l="المعتمد">${money(p.tot)}</td><td class="n" data-l="حُوّل له">${money(p.paid)}</td><td class="n" data-l="عدد التحويلات">${p.nPaid}</td><td class="n ${p.wait ? "due" : ""}" data-l="الباقي">${money(p.wait)}</td><td data-l="الحالة">${p.wait ? `<span class="ms-pl pend">باقٍ له</span>` : p.paid ? `<span class="ms-pl paid">✔ مسدَّد بالكامل</span>` : "—"}</td></tr>`).join("")}</tbody></table></div><p class="ms-mu">اضغط على أي جهة لعرض تحويلاتها.</p>` : empty("لا نتائج", "جرّب كلمة أخرى أو فلتراً آخر."));
  }
  return tiles + bar + (L.length ? `<div class="ms-pyl">${L.map(d => payRow(A, d, P)).join("")}</div>` : empty("لا نتائج", "جرّب كلمة أخرى أو فلتراً آخر."));
}

// ---------- 🤝 (v274) قائمة المؤثرين + مهمة مربوطة بمؤثر ----------
const partyOf = (A, pid) => A.M.P.get(pid) || {n: "مؤثر", ty: "p"};
const dealOfTask = (A, tid) => vals(A.M.D).filter(d => d.tk === tid).sort((a, b) => N(b.ts) - N(a.ts))[0] || null;
function taskParty(A, x, deal) {
  const p = partyOf(A, x.pid), st = parties(A.M).get(x.pid);
  return `<div class="ms-tp"><div class="h"><span class="ms-ty ${p.ty}">${p.ty === "c" ? "🏢" : "⭐"} ${PTY[p.ty]}</span><b data-notr>${E(p.n)}</b>${p.h ? `<bdi dir="ltr" class="ms-mu" data-notr>${E(p.h)}</bdi>` : ""}</div>
  ${deal ? `<p>الاتفاق: <b>${money(deal.amt)}</b> ريال · ${pill(deal.st, DST[deal.st] || "")}</p>` : `<p>لم يُسجَّل الاتفاق بعد. بعد الاتفاق مع ${p.ty === "c" ? "الشركة" : "المشهور"} سجّل المبلغ والآيبان من هنا، فيصل لمدير التسويق للاعتماد ثم للمالية للتحويل.</p>`}
  ${st && (st.nPaid || st.L.length > (deal ? 1 : 0)) ? `<small>${partyLine(st)}</small>` : ""}</div>`;
}
function infPage(A) {
  const S = A.S, St = parties(A.M), seen = new Set(), L = [];
  A.M.P.forEach((p, id) => { seen.add(id); const st = St.get(id); L.push({id, n: p.n, ty: p.ty || "p", pf: p.pf, h: p.h, ph: p.ph, by: p.by, st, reg: true}) });
  St.forEach((st, k) => { if (!seen.has(k)) L.push({id: "", n: st.n, ty: st.ty, st, reg: false}) });// اتفاقات قديمة بلا تسجيل
  const q = normName(S.iq), F = [["all", "الكل", () => true], ["p", "المشاهير", p => p.ty === "p"], ["c", "شركات الدعاية", p => p.ty === "c"], ["due", "لهم مبالغ باقية", p => p.st && p.st.wait > 0]], f = F.find(x => x[0] === S.if) || F[0];
  const V = L.filter(f[2]).filter(p => !q || normName(p.n).indexOf(q) >= 0 || normName(p.h).indexOf(q) >= 0).sort((a, b) => (b.st ? b.st.wait : 0) - (a.st ? a.st.wait : 0) || String(a.n).localeCompare(String(b.n), "ar"));
  const sum = k => L.reduce((a, p) => a + (p.st ? p.st[k] : 0), 0), canAdd = !A.role.ro && (A.role.mgr || A.role.team);
  const tiles = `<div class="ms-tl"><div><small>المؤثرون المسجّلون</small><b>${L.length}</b><em>${L.filter(p => p.ty === "p").length} مشهور · ${L.filter(p => p.ty === "c").length} شركة دعاية</em></div><div class="k"><small>حُوّل لهم</small><b>${money(sum("paid"))}</b><em>ريال</em></div><div class="${sum("wait") ? "wn" : ""}"><small>باقٍ لهم</small><b>${money(sum("wait"))}</b><em>ريال بانتظار التحويل</em></div><div><small>بانتظار الاعتماد</small><b>${money(sum("pend"))}</b><em>ريال</em></div></div>`;
  const bar = `<div class="ms-fb"><input id="ms-iq" class="ms-in big" type="search" placeholder="ابحث باسم المشهور أو شركة الدعاية أو الحساب" value="${E(S.iq || "")}" aria-label="بحث في المؤثرين"><div class="ms-seg">${F.map(x => { const n = L.filter(x[2]).length; return `<button type="button" class="${f[0] === x[0] ? "on" : ""}" data-mkq="iff" data-mkf="${x[0]}">${x[1]}${n ? ` <i>${n}</i>` : ""}</button>` }).join("")}</div><span class="ms-sp"></span>${canAdd ? btn("padd", "＋ إضافة مؤثر", {c: "p"}) : ""}</div>`;
  if (!L.length) return tiles + empty("لا مؤثرين مسجّلين بعد", "أضف المشاهير وشركات الدعاية التي تتعاملون معها مرة واحدة، ثم اخترهم في أي حملة.", canAdd ? btn("padd", "＋ إضافة مؤثر", {c: "p"}) : "");
  return tiles + bar + (V.length ? `<div class="ms-il">${V.map(p => { const st = p.st, camps = st ? Array.from(new Set(st.L.map(d => cname(A, d.c)))) : [], own = p.reg && !A.role.ro && (A.role.mgr || (p.by && p.by.e === A.me));
    return `<article class="ms-ic${st && st.wait ? " due" : ""}"><header><span class="ms-ty ${p.ty}">${p.ty === "c" ? "🏢" : "⭐"} ${PTY[p.ty]}</span><span class="ms-sp"></span>${own ? `<button type="button" class="ms-ib" data-mkq="pedit" data-mki="${E(p.id)}" aria-label="تعديل بيانات المؤثر" title="تعديل">✏️</button>` : ""}</header>
    <b data-notr>${E(p.n)}</b><small>${p.pf ? E(lab(PF, p.pf)) : ""}${p.h ? ` · <bdi dir="ltr" data-notr>${E(p.h)}</bdi>` : ""}${p.ph ? ` · <bdi dir="ltr" data-notr>${E(p.ph)}</bdi>` : ""}${!p.pf && !p.h && !p.ph ? (p.reg ? "—" : "من اتفاق قديم") : ""}</small>
    <div class="nums"><div><small>الاتفاقات</small><b>${st ? st.L.length : 0}</b></div><div><small>حُوّل له</small><b>${money(st ? st.paid : 0)}</b></div><div><small>التحويلات</small><b>${st ? st.nPaid : 0}</b></div><div class="${st && st.wait ? "wn" : ""}"><small>الباقي</small><b>${money(st ? st.wait : 0)}</b></div></div>
    <footer>${camps.length ? camps.slice(0, 3).map(c => `<span class="ms-ch" data-notr>${E(c)}</span>`).join("") + (camps.length > 3 ? `<span class="ms-ch">+${camps.length - 3}</span>` : "") : `<span class="ms-mu">لم يشارك في حملة بعد</span>`}<span class="ms-sp"></span>${st && st.L.length ? btn("pone", "عرض تحويلاته", {c: "sm", v: p.n}) : ""}</footer></article>` }).join("")}</div>` : empty("لا نتائج", "جرّب كلمة أخرى أو فلتراً آخر."));
}

// 🤝 (v362) صفحة واحدة: المؤثرون + التحويلات (للمالية تفتح على التحويلات)
function infHub(A) {
  const S = A.S, M = A.M, St = parties(M), seen = new Set(), L = [], mg = A.role.mgr && !A.role.ro;
  M.P.forEach((p, id) => { seen.add(id); L.push({id, k: id, n: p.n, ty: p.ty || "p", pf: p.pf, h: p.h, ph: p.ph, by: p.by, st: St.get(id), reg: true}) });
  St.forEach((st, k) => { if (!seen.has(k)) L.push({id: "", k, n: st.n, ty: st.ty, st, reg: false}) });// اتفاقات قديمة بلا تسجيل
  const D = vals(M.D), sum = X => X.reduce((a, d) => a + N(d.amt), 0), dP = D.filter(d => d.st === "pend"), dW = D.filter(d => d.st === "ok"), dD = D.filter(d => d.st === "paid");
  const mf = ["pend", "wait", "paid", "all"].indexOf(S.mf) >= 0 ? S.mf : (A.role.fin && !A.role.mgr && dW.length ? "wait" : "all"), dOk = {pend: d => d.st === "pend", wait: d => d.st === "ok", paid: d => d.st === "paid", all: () => true}[mf];
  const raw = String(S.iq || "").trim(), q = normName(raw), dig = raw.replace(/[٠-٩]/g, x => "٠١٢٣٤٥٦٧٨٩".indexOf(x)).replace(/[^0-9]/g, "");
  const dHit = d => normName(cname(A, d.c)).indexOf(q) >= 0 || normName(d.pd && d.pd.ref).indexOf(q) >= 0 || (dig.length >= 2 && String(Math.round(N(d.amt))).indexOf(dig) >= 0);
  const ty = S.if === "p" || S.if === "c" ? S.if : "all", canAdd = !A.role.ro && (A.role.mgr || A.role.team);
  const V = L.filter(p => ty === "all" || p.ty === ty).filter(p => mf === "all" || (p.st && p.st.L.some(dOk))).filter(p => !q || normName(p.n).indexOf(q) >= 0 || normName(p.h).indexOf(q) >= 0 || (p.st && p.st.L.some(dHit)))
    .sort((a, b) => (b.st ? b.st.wait : 0) - (a.st ? a.st.wait : 0) || (b.st ? b.st.pend : 0) - (a.st ? a.st.pend : 0) || String(a.n).localeCompare(String(b.n), "ar"));
  const tile = (k, cls, l, b, em) => `<button type="button" class="${cls}${mf === k ? " on" : ""}" data-mkq="mf" data-mkv="${k}" aria-pressed="${mf === k}"><small>${l}</small><b>${b}</b><em>${em}</em></button>`;
  const tiles = `<div class="ms-tl mfy-tl">${tile("pend", dP.length ? "wn" : "", "بانتظار الاعتماد", dP.length, money(sum(dP)) + " ريال")}${tile("wait", dW.length ? "wn hot" : "k", "بانتظار التحويل", dW.length, money(sum(dW)) + " ريال")}${tile("paid", "k", "تم سداده", money(sum(dD)), "ريال في " + dD.length + " " + (dD.length === 1 ? "تحويل" : "تحويلات"))}${tile("all", "", "كل المؤثرين", L.length, L.filter(p => p.ty === "p").length + " مشهور · " + L.filter(p => p.ty === "c").length + " شركة دعاية")}</div>`;
  const bar = `<div class="ms-fb"><input id="ms-iq" class="ms-in big" type="search" placeholder="ابحث بالاسم أو الحساب أو الحملة أو المبلغ أو رقم المرجع" value="${E(S.iq || "")}" aria-label="بحث في المؤثرين والتحويلات"><div class="ms-seg">${[["all", "الكل"], ["p", "المشاهير"], ["c", "شركات الدعاية"]].map(x => `<button type="button" class="${ty === x[0] ? "on" : ""}" data-mkq="iff" data-mkf="${x[0]}">${x[1]}</button>`).join("")}</div><span class="ms-sp"></span>${canAdd ? btn("padd", "＋ إضافة مؤثر", {c: "p"}) : ""}</div>`;
  const hint = `<p class="ms-mu mfy-hi">${mf === "pend" ? "اتفاقات سجّلها الفريق وتنتظر اعتماد مدير التسويق." : mf === "wait" ? "كل اتفاق معتمد يُرسَل فوراً إلى «التحويلات البنكية»: يعمّده مالك النظام ويحوّله، وحالته تظهر هنا أولاً بأول." : mf === "paid" ? "ما تم تحويله فعلاً، ومع كل تحويل مرجعه." : "اضغط على أي اسم لعرض اتفاقاته وتحويلاته."}</p>`;
  if (!L.length) return tiles + empty("لا مؤثرين مسجّلين بعد", "أضف المشاهير وشركات الدعاية التي تتعاملون معها مرة واحدة، ثم اخترهم في أي حملة.", canAdd ? btn("padd", "＋ إضافة مؤثر", {c: "p"}) : "");
  const auto = mf === "pend" || mf === "wait" || (q && V.length <= 3), w = {pend: 0, ok: 1, paid: 2, no: 3, x: 4};
  const dRow = d => d.st === "ok" || d.st === "paid" ? payRow(A, d, St) : `<div class="ms-tr mfy-d" data-mkq="dopen" data-mki="${E(d.id)}" tabindex="0" role="button"><div class="ti"><b><bdi dir="ltr">${money(d.amt)}</bdi> ريال</b><small><span data-notr>${E(cname(A, d.c))}</span>${d.by && d.by.n ? ` · سجّله <span data-notr>${E(d.by.n)}</span>` : ""}</small></div><div class="mt">${pill(d.st === "pend" ? "rev" : "x", DST[d.st] || "")}</div>${d.st === "pend" && mg ? `<div class="qa">${btn("dok", "✓ اعتماد", {c: "ok sm", i: d.id})}${btn("dno", "رفض", {c: "sm", i: d.id})}</div>` : ""}</div>`;
  const row = p => { const st = p.st, on = auto || S.io === p.k, own = p.reg && !A.role.ro && (A.role.mgr || (p.by && p.by.e === A.me)), Dl = st ? st.L.filter(dOk).filter(d => !q || normName(p.n).indexOf(q) >= 0 || normName(p.h).indexOf(q) >= 0 || dHit(d)).sort((a, b) => w[a.st] - w[b.st] || N(b.ts) - N(a.ts)) : [];
    const chip = !st || !st.L.length ? `<span class="ms-mu">لا اتفاقات بعد</span>` : (st.pend ? `<span class="ms-ch wn">بانتظار الاعتماد ${money(st.pend)}</span>` : "") + (st.wait ? `<span class="ms-ch r">باقٍ له ${money(st.wait)}</span>` : st.paid ? `<span class="ms-pl paid">✔ مسدَّد ${money(st.paid)}</span>` : st.pend ? "" : `<span class="ms-mu">لا مبالغ قائمة</span>`);
    return `<section class="mfy-p${on ? " on" : ""}${st && st.wait ? " due" : ""}"><button type="button" class="mfy-h" data-mkq="io" data-mkv="${E(p.k)}" aria-expanded="${on}"><span class="ms-ty ${p.ty}">${p.ty === "c" ? "🏢" : "⭐"} ${PTY[p.ty]}</span><span class="nm"><b data-notr>${E(p.n)}</b><small>${[p.pf ? E(lab(PF, p.pf)) : "", p.h ? `<bdi dir="ltr" data-notr>${E(p.h)}</bdi>` : "", st && st.L.length ? plural(st.L.length, "اتفاق واحد", "اتفاقان", "اتفاقات") : "", !p.reg ? "من اتفاق قديم" : ""].filter(Boolean).join(" · ")}</small></span><span class="cs">${chip}</span><em aria-hidden="true">${on ? "▴" : "▾"}</em></button>
    ${on ? `<div class="mfy-b">${st && st.L.length ? `<p class="mfy-ln">${partyLine(st)}${p.ph ? ` · <bdi dir="ltr" data-notr>${E(p.ph)}</bdi>` : ""}</p>` : ""}${Dl.length ? `<div class="ms-pyl">${Dl.map(dRow).join("")}</div>` : `<p class="ms-mu">${st && st.L.length ? "لا اتفاقات بهذه الحالة." : "لم يُسجَّل معه اتفاق بعد. سجّل الاتفاق من الحملة أو من «＋ جديد»."}</p>`}${own && !auto ? `<div class="mcp-ft">${btn("pedit", "✏️ تعديل بياناته", {c: "sm", i: p.id})}</div>` : ""}</div>` : ""}</section>`; };
  return tiles + bar + hint + (V.length ? `<div class="mfy-l">${V.map(row).join("")}</div>` : empty("لا نتائج", "جرّب كلمة أخرى أو فلتراً آخر."));
}

// ---------- 📢 (v275) صرف الإعلان الممول يوماً بيوم ----------
function adBox(A, x, can) {
  const G = adGrid(A.M, x), multi = G.cols.length > 1, tot = G.tot, ab = N(x.ab), nd = G.days.length, up = ab ? pct(tot, ab) : 0, td = (G.days.filter(d => d.dt === A.t)[0] || {tot: 0}).tot,
    add = !A.role.ro && (can.mine || A.role.mgr || A.role.team), part = !A.role.all, L = adOf(A.M, x.id), nm = k => k === "-" ? "غير محددة" : E(ADS[k] || k);
  const plat = !multi ? "" : `<div class="ms-adp sm">${G.cols.map(k => { const s = N(G.sum[k]), bg = k === "-" ? 0 : adBud(x, k), q = bg ? pct(s, bg) : pct(s, tot); return `<div><span>${k === "-" ? "غير محددة" : E(lab(ADP, k))}</span><div class="ms-bar ${bg && s > bg ? "r" : bg && q >= 85 ? "w" : "k"}"><i style="width:${Math.min(100, q)}%"></i></div><b>${money(s)}</b><small>${bg ? "من " + money(bg) : tot ? q + "%" : "—"}</small></div>` }).join("")}</div>`;
  const rows = !L.length ? `<p class="ms-mu">لم يُسجَّل صرف بعد. سجّل كل يوم ما صرفته كل منصة، فيُخصم من ميزانية الحملة مباشرة.</p>`
    : multi ? `<div class="ms-adw"><table class="ms-adt"><thead><tr><th>اليوم</th>${G.cols.map(k => `<th>${nm(k)}</th>`).join("")}<th>إجمالي اليوم</th>${add ? "<th></th>" : ""}</tr></thead><tbody>${G.days.map(d => `<tr><td>${E(dmy(d.dt))}</td>${G.cols.map(k => `<td>${d.v[k] ? money(d.v[k]) : "—"}</td>`).join("")}<td><b>${money(d.tot)}</b></td>${add ? `<td>${btn("adday", "✏️", {c: "sm", i: x.id, v: d.dt, t: "تعديل صرف هذا اليوم"})}</td>` : ""}</tr>`).join("")}</tbody><tfoot><tr><td>الإجمالي</td>${G.cols.map(k => `<td>${money(N(G.sum[k]))}</td>`).join("")}<td><b>${money(tot)}</b></td>${add ? "<td></td>" : ""}</tr></tfoot></table></div>`
    : `<div class="rows">${L.map(e => { const own = !A.role.ro && (A.role.mgr || (e.by && e.by.e === A.me)); return `<div class="rw"><span>${E(dmy(e.dt))}</span><b>${money(e.a)}</b><small>${N(e.vw) ? big(e.vw) + " مشاهدة · " : ""}${N(e.ck) ? big(e.ck) + " نقرة · " : ""}<span data-notr>${E(e.nt || "")}${e.nt ? " · " : ""}${E(e.by && e.by.n || "")}</span></small>${own ? btn("adedit", "✏️", {c: "sm", i: e.id, t: "تعديل"}) + btn("xdel", "🗑", {c: "sm", i: e.id, t: "حذف"}) : ""}</div>` }).join("")}</div>`;
  return `<section class="ms-ad"><div class="h"><b>📢 صرف الإعلان${G.P.length ? " · " + G.P.map(k => E(G.P.length > 1 ? ADS[k] || k : lab(ADP, k))).join("، ") : ""}</b><span class="ms-sp"></span>${add ? btn("adnew", "＋ سجّل صرف اليوم", {c: "p sm", i: x.id}) : ""}</div>
  <div class="ms-tl sm"><div class="${ab && tot > ab ? "r" : ""}"><small>صُرف حتى الآن</small><b>${money(tot)}</b></div><div><small>ميزانية الإعلان</small><b>${ab ? money(ab) : "—"}</b></div><div class="${td ? "k" : "wn"}"><small>اليوم</small><b>${td ? money(td) : "لم يُسجَّل"}</b></div><div><small>متوسط اليوم</small><b>${nd ? money(Math.round(tot / nd)) : "—"}</b></div></div>
  ${ab ? `<div class="ms-bar ${up > 100 ? "r" : up >= 85 ? "w" : "k"}"><i style="width:${Math.min(100, up)}%"></i></div><small class="ms-mu">${up}% من ميزانية الإعلان · الباقي ${money(ab - tot)} ريال</small>` : ""}
  ${plat}${!(G.tvw || G.tck) ? "" : `<div class="ms-adw"><table class="ms-adt"><thead><tr><th>منصة الإعلان</th><th>صُرف</th><th>المشاهدات</th><th>النقرات</th><th>تكلفة 1000 مشاهدة</th><th>تكلفة النقرة</th></tr></thead><tbody>${G.cols.map(k => { const s = N(G.sum[k]), v = N(G.vw[k]), q = N(G.ck[k]); return `<tr><td>${nm(k)}</td><td>${money(s)}</td><td>${v ? big(v) : "—"}</td><td>${q ? big(q) : "—"}</td><td>${v ? (s / v * 1000).toFixed(1) : "—"}</td><td>${q ? (s / q).toFixed(2) : "—"}</td></tr>` }).join("")}</tbody>${G.cols.length > 1 ? `<tfoot><tr><td>الإجمالي</td><td>${money(tot)}</td><td>${G.tvw ? big(G.tvw) : "—"}</td><td>${G.tck ? big(G.tck) : "—"}</td><td>${G.tvw ? (tot / G.tvw * 1000).toFixed(1) : "—"}</td><td>${G.tck ? (tot / G.tck).toFixed(2) : "—"}</td></tr></tfoot>` : ""}</table></div>`}${rows}
  ${part ? `<small class="ms-mu">يظهر لك ما سجّلته أنت.</small>` : ""}</section>`;
}
function adPlat(A, c) {
  const G = {}; exOf(A.M, c.id).filter(x => x.k === "ads").forEach(x => { const k = x.ap || "-"; G[k] = (G[k] || 0) + N(x.a) }); const K = Object.keys(G).sort((a, b) => G[b] - G[a]); if (!K.length) return "";
  const B = {}; tasksOf(A.M, c.id).filter(t => t.r === "ad").forEach(t => adPf(t).forEach(k => { const b = adBud(t, k); if (b) B[k] = (B[k] || 0) + b })); const tot = K.reduce((a, k) => a + G[k], 0);
  return `<section class="ms-bx"><h3>الإعلانات الممولة حسب المنصة <small>${money(tot)} ريال</small></h3><div class="ms-adp">${K.map(k => { const p = pct(G[k], tot); return `<div><span>${k === "-" ? "بلا منصة محددة" : E(lab(ADP, k))}</span><div class="ms-bar"><i style="width:${p}%"></i></div><b>${money(G[k])}</b><small>${B[k] ? "من " + money(B[k]) : p + "%"}</small></div>` }).join("")}</div></section>`;
}

// ---------- مساحة الحملة ----------
// 🧭 (v362) 5 تبويبات بدل 7: اللوحة والقائمة والتقويم صارت ثلاثة أشكال لتبويب «المهام» واحد
export function viewsOf(A) { return A.role.all ? [["ov", "📋 ملخّص الحملة"], ["tasks", "✅ المهام"], ["inf", "🤝 المؤثرون"], ["bud", "💰 المصروف"]] : [["tasks", "✅ مهامي في الحملة"], ["inf", "🤝 الاتفاقات"]] }
export const TLAY = [["list", "☰ قائمة"], ["board", "▦ لوحة"], ["cal", "🗓 تقويم"]];
function campPage(A, c) {
  if (!A.role.all) return campPageTm(A, c);
  const S = A.S, M = A.M, t = A.t, V = viewsOf(A), v = V.some(x => x[0] === S.v) ? S.v : "ov", ts = tkStat(M, c.id, t), h = health(M, c, t, false), s = spend(M, c.id), bud = N(c.bud), up = pct(s.tot, bud), tp = timeP(c, t), mg = A.role.mgr && !A.role.ro, st = camState(A, c), sl = campSales(M, c, t), kp = kpP(c);
  const left = c.st === "live" ? (c.to >= t ? "تبقّى " + days(t, c.to) + " يوماً" : "انتهت مدتها") : c.st === "plan" ? (c.from > t ? "تبدأ بعد " + days(t, c.from) + " يوماً" : "جاهزة للبدء") : "";
  const main = mg ? (c.st === "plan" ? btn("cst", "▶ بدء الحملة", {c: "ok", s: "live"}) : c.st === "live" ? "" : btn("cst", "↩ إعادة تفعيل", {s: "live"})) : "";
  const canX = !A.role.ro && c.st !== "x" && (A.role.mgr || A.role.team);
  const add = canX ? `<details class="msx-more mtd-new"><summary class="ms-b p" aria-label="إضافة للحملة">＋ إضافة للحملة</summary><div>${mg ? btn("tnew", "✅ مهمة جديدة") + btn("tpl", "⚡ المهام المعتادة") : ""}${btn("dnew", "🤝 اتفاق مع مؤثر")}${btn("xnew", "🧾 مصروف")}</div></details>` : "";
  const more = `<details class="msx-more"><summary class="ms-b" aria-label="خيارات الحملة">⋯ خيارات</summary><div>${btn("prn", "🖨 تقرير الحملة")}${btn("csv", "⬇️ المصروفات إكسل")}${mg ? btn("cedit", "✏️ تعديل الحملة") + (c.st === "live" ? btn("cst", "🏁 إنهاء الحملة", {s: "done"}) : "") + (c.st === "plan" || c.st === "live" ? btn("cst", "⛔ إلغاء الحملة", {s: "x"}) : "") + btn("cdel", "🗑 حذف الحملة", {c: "dng"}) : ""}</div></details>`;
  const hasS = sl && !sl.wait;
  const k1 = `<div class="mcp-k${bud && up > 100 ? " r" : bud && up >= 85 ? " wn" : ""}"><small>صرفنا</small><b><bdi dir="ltr">${money(s.tot)}</bdi> <em>ريال</em></b><div class="ms-bar ${barC(up)}"><i style="width:${bud ? Math.min(100, up) : 0}%"></i></div><span>${bud ? up + "% من ميزانية " + money(bud) : "لم تُحدَّد ميزانية"}</span></div>`;
  const k2 = hasS ? `<div class="mcp-k k"><small>مبيعات الفروع في فترتها</small><b><bdi dir="ltr">${money(sl.cur)}</bdi> <em>ريال</em></b><div class="ms-bar k"><i style="width:100%"></i></div><span>${sl.up == null ? "لا بيانات كافية لما قبلها" : `<bdi dir="ltr">${(sl.up >= 0 ? "+" : "") + sl.up}%</bdi> عن نفس الأيام قبلها`}</span></div>`
    : `<div class="mcp-k"><small>الأهداف</small><b>${kp == null ? "—" : `<bdi dir="ltr">${kp}%</bdi>`}</b><div class="ms-bar k"><i style="width:${kp || 0}%"></i></div><span>${kp == null ? "لم تُحدَّد أهداف بالأرقام" : "متوسط ما تحقق من الأهداف"}</span></div>`;
  const k3 = `<div class="mcp-k"><small>الإنجاز</small><b><bdi dir="ltr">${ts.done}</bdi> <em>من ${ts.n} مهمة</em></b><div class="ms-bar t"><i style="width:${ts.p}%"></i></div><span>مضى ${tp}% من مدة الحملة</span></div>`;
  const say = h.why.slice(0, 2).concat(hasS && s.tot > 0 ? ["كل ريال صُرف قابله " + (sl.cur / s.tot).toFixed(1) + " ريال مبيعات في فترة الحملة"] : []);
  const SUB = {tasks: "✅ المهام", inf: "🤝 المؤثرون", bud: "💰 المصروف"};
  const nav = v === "ov" ? "" : `<nav class="ms-vt msx-vt mcp-nv" aria-label="أقسام الحملة"><button type="button" class="mcp-bk" data-mkq="v" data-mkv="ov">› ملخّص الحملة</button>${Object.keys(SUB).map(k => `<button type="button" class="${v === k ? "on" : ""}" data-mkq="v" data-mkv="${k}">${SUB[k]}</button>`).join("")}</nav>`;
  const head = `<div class="ms-ch0 msx-ch mcp-h" style="--cc:${ccol(c)}"><div class="r1"><button type="button" class="ms-bk" data-mkq="pg" data-mkv="camps" aria-label="رجوع للحملات">›</button><div class="nm"><h2 data-notr>${E(c.n)}</h2><small><bdi dir="ltr">${E(dmy(c.from))} ← ${E(dmy(c.to))}</bdi>${left ? " · " + left : ""}</small></div><span class="msx-st big ${st[0]}">${st[1]}</span><span class="ms-sp"></span>${main}${add}${more}</div>
  ${v === "ov" ? `<div class="mcp-k3">${k1}${k2}${k3}</div>${say.length ? `<div class="why ${h.k}">${say.map(E).join(" · ")}.</div>` : ""}` : ""}</div>${nav}`;
  const tl = TLAY.some(x => x[0] === S.tl) ? S.tl : "list";
  const body = v === "ov" ? sumView(A, c) : v === "inf" ? infView(A, c) : v === "bud" ? budView(A, c) : tl === "cal" ? calView(A, c) : tl === "board" ? boardView(A, c) : listView(A, c);
  return head + `<div class="ms-vw" data-v="${v === "tasks" ? tl : v === "ov" ? "sum" : v}">${body}</div>`;
}
// (v445) ملخّص الحملة: المطلوب الآن ثم أقسام تُفتح وتُطوى (S.cs = المفتوح منها)
function sumView(A, c) {
  const M = A.M, t = A.t, S = A.S, L = tasksOf(M, c.id), ts = tkStat(M, c.id, t), s = spend(M, c.id), D = dealsOf(M, c.id), mg = A.role.mgr && !A.role.ro, canX = !A.role.ro && c.st !== "x" && (A.role.mgr || A.role.team);
  const q = queue(M, A.role, A.me, t).filter(it => (it.x || it.d).c === c.id), adm = adMiss(A).filter(it => it.x.c === c.id), nx = nextOfCamp(A, c, true), nAll = q.length + adm.length + nx.length;
  const now = `<section class="ms-bx msx-inb"><h3>🧭 المطلوب الآن <small>${nAll}</small></h3>${nAll ? `<div class="ms-ql">${q.concat(adm).map(it => qItem(A, it)).join("")}</div>${nx.length ? `<div class="msx-nx mcp-nx"><ul>${nx.map(x => `<li class="${x[0]}"><span>${x[1]}</span>${x[2] ? `<div>${x[2]}</div>` : ""}</li>`).join("")}</ul></div>` : ""}` : `<div class="ms-ok0">✓ لا شيء ينقص الحملة الآن. تابع النتائج أولاً بأول.</div>`}</section>`;
  const open = k => String(S.cs == null ? "tasks" : S.cs).split(",").indexOf(k) >= 0;
  const sec = (k, ic, ttl, sub, inner) => `<section class="mcp-s${open(k) ? " on" : ""}"><button type="button" class="mcp-sh" data-mkq="csec" data-mkv="${k}" aria-expanded="${open(k)}"><i class="msx-ic" aria-hidden="true">${ic}</i><span><b>${ttl}</b><small>${sub}</small></span><em aria-hidden="true">${open(k) ? "▴" : "▾"}</em></button>${open(k) ? `<div class="mcp-sb">${inner()}</div>` : ""}</section>`;
  const w = {rev: 0, doing: 2, todo: 3}, op = L.filter(x => x.st !== "done").sort((a, b) => (isLate(a, t) ? 1 : w[a.st] == null ? 3 : w[a.st]) - (isLate(b, t) ? 1 : w[b.st] == null ? 3 : w[b.st]) || String(a.du || "9").localeCompare(String(b.du || "9")));
  const tSub = ts.n ? [(ts.n - ts.done) + " مفتوحة", ts.od ? ts.od + " متأخرة" : "", ts.rev ? ts.rev + " بانتظار الاعتماد" : "", ts.done ? ts.done + " منتهية" : ""].filter(Boolean).join(" · ") : "لا مهام بعد";
  const tIn = () => (op.length ? op.slice(0, 5).map(x => tRow(A, x, {camp: false})).join("") : `<p class="ms-mu">${ts.n ? "كل المهام منتهية." : "لا مهام بعد."}</p>`) + `<div class="mcp-ft">${mg && c.st !== "x" ? btn("tnew", "＋ مهمة", {c: "sm"}) : ""}${ts.n ? btn("v", "كل المهام (" + ts.n + ") ←", {c: "sm", v: "tasks"}) : ""}</div>`;
  const parts = XK.map(k => ({c: k[2], v: s.by[k[0]], l: k[1]})).filter(p => p.v > 0).sort((a, b) => b.v - a.v);
  const bSub = parts.length ? parts.slice(0, 3).map(p => p.l + " " + pct(p.v, s.tot) + "%").join(" · ") : "لا مصروف مسجّل بعد";
  const bIn = () => (parts.length ? `<div class="ms-adp mcp-sp">${parts.map(p => `<div><span>${p.l}</span><div class="ms-bar"><i style="width:${pct(p.v, s.tot)}%;background:${p.c}"></i></div><b>${money(p.v)}</b><small>${pct(p.v, s.tot)}%</small></div>`).join("")}</div>${s.wait ? `<p class="ms-mu">منها ${money(s.wait)} ريال معتمدة ولم تُحوَّل بعد.</p>` : ""}` : `<p class="ms-mu">لا مصروف مسجّل بعد.</p>`) + `<div class="mcp-ft">${canX ? btn("xnew", "＋ مصروف", {c: "sm"}) : ""}${btn("v", "كل المصروفات والتفاصيل ←", {c: "sm", v: "bud"})}</div>`;
  const dA = D.filter(d => d.st !== "no" && d.st !== "x"), dW = dA.filter(d => d.st === "ok").reduce((a, d) => a + N(d.amt), 0), dP = dA.filter(d => d.st === "pend").length;
  const iSub = dA.length ? [plural(dA.length, "اتفاق واحد", "اتفاقان", "اتفاقات"), dP ? dP + " بانتظار الاعتماد" : "", dW ? money(dW) + " ريال بانتظار التحويل" : ""].filter(Boolean).join(" · ") : "لا اتفاقات بعد";
  const iIn = () => (dA.length ? `<div class="mcp-dl">${dA.slice().sort((a, b) => ({pend: 0, ok: 1, paid: 2})[a.st] - ({pend: 0, ok: 1, paid: 2})[b.st]).slice(0, 5).map(d => `<div class="ms-tr" data-mkq="dopen" data-mki="${E(d.id)}" tabindex="0" role="button"><div class="ti"><b data-notr>${E(d.n)}</b><small>${E(lab(PF, d.pf))}${d.dt ? " · موعد النشر " + E(dm(d.dt)) : ""}</small></div><div class="mt"><b><bdi dir="ltr">${money(d.amt)}</bdi></b>${pill(d.st === "paid" ? "done" : d.st === "ok" ? "doing" : "rev", DST[d.st] || "")}</div></div>`).join("")}</div>` : `<p class="ms-mu">لا اتفاقات مع مؤثرين بعد.</p>`) + `<div class="mcp-ft">${canX ? btn("dnew", "＋ اتفاق", {c: "sm"}) : ""}${D.length ? btn("v", "كل الاتفاقات (" + D.length + ") ←", {c: "sm", v: "inf"}) : ""}</div>`;
  const kps = kpOf(c).filter(k => N(k.t) > 0), rSub = kps.length ? kps.slice(0, 3).map(k => kpName(k) + " " + pct(N(k.v), N(k.t)) + "%").join(" · ") : "لم تُحدَّد أهداف بالأرقام";
  const aSub = [(c.ch || []).map(x => lab(CH, x)).slice(0, 3).join("، "), plural((Array.isArray(c.tm) ? c.tm : []).length, "عضو واحد", "عضوان", "أعضاء")].filter(Boolean).join(" · ");
  const aIn = () => `${c.gl ? `<p class="msx-gl"><b>هدف الحملة:</b> <span data-notr>${E(c.gl)}</span></p>` : ""}${(c.ch || []).length ? `<div class="msx-chs">${(c.ch || []).map(x => `<i>${E(lab(CH, x))}</i>`).join("")}</div>` : ""}<div class="msx-tm"><small>فريق الحملة</small>${avs(A, Array.isArray(c.tm) ? c.tm : [], 10)}</div>${c.nt ? `<p class="ms-pre" data-notr>${E(c.nt)}</p>` : ""}<h4 class="mcp-h4">🕒 نشاط الحملة</h4>${feedList(A, [c.id], 10)}`;
  return `${now}<div class="mcp-ss">${sec("tasks", "✅", "المهام", tSub, tIn)}${sec("bud", "💰", "أين ذهب المصروف", bSub, bIn)}${sec("inf", "🤝", "المؤثرون", iSub, iIn)}${sec("res", "📈", "النتائج مقابل الأهداف", rSub, () => resView(A, c))}${sec("abt", "📋", "عن الحملة والنشاط", aSub || "الهدف والفريق والملاحظات", aIn)}</div>`;
}
// صفحة الحملة لعضو الفريق (كما كانت)
function campPageTm(A, c) {
  const S = A.S, M = A.M, t = A.t, V = viewsOf(A), v = V.some(x => x[0] === S.v) ? S.v : V[0][0], ts = tkStat(M, c.id, t), h = health(M, c, t, !A.role.all), s = A.role.all ? spend(M, c.id) : null, kp = kpP(c), tp = timeP(c, t), mg = A.role.mgr && !A.role.ro, st = camState(A, c);
  const nD = dealsOf(M, c.id).length, cnt = {tasks: ts.n - ts.done, inf: nD};
  const left = c.st === "live" ? (c.to >= t ? "تبقّى " + days(t, c.to) + " يوماً" : "انتهت مدتها") : c.st === "plan" ? (c.from > t ? "تبدأ بعد " + days(t, c.from) + " يوماً" : "جاهزة للبدء") : "";
  const main = mg ? (c.st === "plan" ? btn("cst", "▶ بدء الحملة", {c: "ok", s: "live"}) : c.st === "live" ? btn("cst", "🏁 إنهاء الحملة", {s: "done"}) : btn("cst", "↩ إعادة تفعيل", {s: "live"})) : "";
  const more = A.role.all ? `<details class="msx-more"><summary class="ms-b" aria-label="خيارات الحملة">⋯ خيارات</summary><div>${btn("prn", "🖨 تقرير الحملة")}${btn("csv", "⬇️ المصروفات إكسل")}${mg ? btn("cedit", "✏️ تعديل الحملة") + (c.st === "plan" || c.st === "live" ? btn("cst", "⛔ إلغاء الحملة", {s: "x"}) : "") + btn("cdel", "🗑 حذف الحملة", {c: "dng"}) : ""}</div></details>` : "";
  const head = `<div class="ms-ch0 msx-ch" style="--cc:${ccol(c)}"><div class="r1"><button type="button" class="ms-bk" data-mkq="pg" data-mkv="camps" aria-label="رجوع للحملات">›</button><div class="nm"><h2 data-notr>${E(c.n)}</h2><small><bdi dir="ltr">${E(dmy(c.from))} ← ${E(dmy(c.to))}</bdi>${left ? " · " + left : ""}</small></div><span class="msx-st big ${st[0]}">${st[1]}</span><span class="ms-sp"></span>${main}${more}</div>
  ${h.why.length && v !== "ov" ? `<div class="why ${h.k}">${h.why.map(E).join(" · ")}</div>` : ""}
  <div class="ms-k4">${meter("المهام", ts.p, "k", ts.done + " / " + ts.n)}${meter("الوقت", tp, "t", tp + "%")}${s ? meter("الميزانية", pct(s.tot, N(c.bud)), barC(pct(s.tot, N(c.bud))), money(s.tot) + " / " + money(c.bud)) : ""}${kp == null || !A.role.all ? "" : meter("الأهداف", kp, "k", kp + "%")}</div></div>
  <nav class="ms-vt msx-vt" aria-label="أقسام الحملة">${V.map(x => `<button type="button" class="${v === x[0] ? "on" : ""}" data-mkq="v" data-mkv="${x[0]}">${x[1]}${cnt[x[0]] ? `<i>${cnt[x[0]]}</i>` : ""}</button>`).join("")}</nav>`;
  const tl = TLAY.some(x => x[0] === S.tl) ? S.tl : "list";
  const body = v === "ov" ? ovView(A, c) : v === "inf" ? infView(A, c) : v === "bud" ? budView(A, c) : v === "res" ? resView(A, c) : tl === "cal" ? calView(A, c) : tl === "board" ? boardView(A, c) : listView(A, c);
  return head + `<div class="ms-vw" data-v="${v === "tasks" ? tl : v}">${body}</div>`;
}
// شكل عرض المهام (قائمة / لوحة / تقويم)
const layBar = A => `<div class="ms-seg sm msx-lay" role="group" aria-label="شكل عرض المهام">${TLAY.map(x => `<button type="button" class="${(A.S.tl || "list") === x[0] ? "on" : ""}" data-mkq="tl" data-mkv="${x[0]}">${x[1]}</button>`).join("")}</div>`;
// 🧭 الخطوات التالية للحملة (للمدير): ما الذي ينقصها الآن؟
function nextOfCamp(A, c, lean) {// lean (v445): بلا ما يظهر أصلاً كعنصر باعتماد مباشر
  const M = A.M, t = A.t, L = tasksOf(M, c.id), ts = tkStat(M, c.id, t), out = [], mg = A.role.mgr && !A.role.ro, D = dealsOf(M, c.id);
  if (!L.length) out.push(["warn", "الحملة بلا مهام بعد.", mg ? btn("tpl", "⚡ أضف المهام المعتادة", {c: "p sm"}) + btn("tnew", "＋ مهمة", {c: "sm"}) : ""]);
  if (c.st === "plan" && c.from <= t) out.push(["warn", "وصل يوم بداية الحملة وما زالت «مخطط لها».", mg ? btn("cst", "▶ بدء الحملة", {c: "ok sm", s: "live"}) : ""]);
  if (c.st === "live" && c.to < t) out.push(["bad", "انتهت مدة الحملة ولم تُقفل.", mg ? btn("cst", "🏁 إنهاء الحملة", {c: "sm", s: "done"}) : ""]);
  if (ts.rev && !(lean && A.role.mgr)) out.push(["warn", plural(ts.rev, "عمل واحد ينتظر اعتمادك.", "عملان ينتظران اعتمادك.", "أعمال تنتظر اعتمادك."), btn("v", "افتح المهام", {c: "sm", v: "tasks"})]);
  const pe = D.filter(d => d.st === "pend").length; if (pe && !(lean && A.role.mgr)) out.push(["warn", plural(pe, "اتفاق مع مؤثر ينتظر اعتمادك.", "اتفاقان مع مؤثرين ينتظران اعتمادك.", "اتفاقات مع مؤثرين تنتظر اعتمادك."), btn("v", "افتح المؤثرين", {c: "sm", v: "inf"})]);
  if (ts.od) out.push(["bad", plural(ts.od, "مهمة متأخرة عن موعدها.", "مهمتان متأخرتان عن موعدهما.", "مهام متأخرة عن موعدها."), btn("v", "اعرضها", {c: "sm", v: "tasks"})]);
  const nd = L.filter(x => x.st !== "done" && !x.du).length; if (nd) out.push(["info", plural(nd, "مهمة بلا موعد نهائي.", "مهمتان بلا موعد نهائي.", "مهام بلا موعد نهائي."), ""]);
  if (!N(c.bud) && mg) out.push(["info", "لم تُحدَّد ميزانية للحملة، فلا يمكن متابعة الصرف.", btn("cedit", "حدّد الميزانية", {c: "sm"})]);
  if (c.st === "live" && kpOf(c).length && !kpOf(c).some(k => N(k.v) > 0) && timeP(c, t) >= 30) out.push(["info", "لم تُكتب أي نتائج فعلية للأهداف بعد.", btn("kpe", "📈 تحديث النتائج", {c: "sm"})]);
  return out;
}
function taskFilter(A, c) {
  const S = A.S, L = tasksOf(A.M, c.id), who = Array.from(new Set(L.map(x => x.as))), F = L.filter(x => (!S.who || x.as === S.who) && (!S.wr || x.r === S.wr));
  const bar = `<div class="ms-fb">${who.length > 1 ? `<div class="ms-who" role="group" aria-label="فلتر بالمسؤول"><button type="button" class="${S.who ? "" : "on"}" data-mkq="who" data-mki="">الكل</button>${who.map(e => `<button type="button" class="${S.who === e ? "on" : ""}" data-mkq="who" data-mki="${E(e)}" title="${E(nameOf(A, e))}">${av(A, e)}<span data-notr>${E(nameOf(A, e).split(" ")[0])}</span></button>`).join("")}</div>` : ""}
  <select class="ms-in" data-mkc="wr" aria-label="فلتر بنوع المهمة"><option value="">كل الأنواع</option>${RL.map(r => `<option value="${r[0]}"${S.wr === r[0] ? " selected" : ""}>${r[1]} ${r[2]}</option>`).join("")}</select>${layBar(A)}<span class="ms-sp"></span>
  ${A.role.mgr && !A.role.ro && c.st !== "x" ? btn("tpl", "⚡ المهام المعتادة") + btn("tnew", "＋ مهمة", {c: "p"}) : ""}</div>`;
  return {L: F, all: L, bar};
}
// 🧱 اللوحة (سحب وإفلات)
function tCard(A, x) {
  const r = rl(x.r), cs = clStat(x), late = isLate(x, A.t), can = taskCan(x, A.role, A.me), drag = !A.role.ro && (can.edit || can.mine);
  return `<article class="ms-kc${late ? " late" : ""}${x.st === "done" ? " dn" : ""}" style="--wc:${r[3]}"${drag ? ` draggable="true" data-drag="${E(x.id)}"` : ""} data-mkq="topen" data-mki="${E(x.id)}" tabindex="0" role="button">
  <div class="k1">${ws(x.r)}${x.pid ? `<span class="ms-ty ${partyOf(A, x.pid).ty}" data-notr>🤝 ${E(partyOf(A, x.pid).n)}</span>` : ""}${x.r === "ad" && (adPf(x).length || adSum(A.M, x.id)) ? `<span class="ms-ch">${adPf(x).length === 1 ? E(lab(ADP, adPf(x)[0])) : adPf(x).length ? E(adPf(x).slice(0, 2).map(k => ADS[k] || k).join(" · ")) + (adPf(x).length > 2 ? " +" + (adPf(x).length - 2) : "") : "إعلان"}${adSum(A.M, x.id) ? " · صُرف " + money(adSum(A.M, x.id)) : ""}</span>` : ""}${N(x.pr) ? `<span class="ms-pr p${N(x.pr)}">${PRI[N(x.pr)]}</span>` : ""}${x.rq ? `<span class="ms-rq" title="يحتاج اعتماد مدير التسويق">✓ اعتماد</span>` : ""}</div>
  <b data-notr>${E(x.t)}</b>${cs.n ? `<div class="ms-bar k xs"><i style="width:${pct(cs.k, cs.n)}%"></i></div>` : ""}
  <div class="k2">${dueChip(x, A.t)}${counters(A, x)}<span class="ms-sp"></span>${av(A, x.as)}</div></article>`;
}
function boardView(A, c) {
  const f = taskFilter(A, c), mg = A.role.mgr && c.st !== "x";
  if (!f.all.length) return f.bar + empty("لا مهام بعد في هذه الحملة", mg ? "أضف المهام المعتادة بضغطة، أو أضف مهمة واحدة." : "سيضيف مدير التسويق المهام قريباً.", mg ? btn("tpl", "⚡ المهام المعتادة لحملة", {c: "p"}) : "");
  const hint = {todo: "مهام لم يبدأ العمل عليها", doing: "العمل جارٍ", rev: "أُرسلت وتنتظر اعتماد مدير التسويق", done: "أُنجزت أو اعتُمدت"};
  return f.bar + `<div class="ms-bd" role="list">${TCOL.map(k => { const L = f.L.filter(x => x.st === k).sort((a, b) => N(b.pr) - N(a.pr) || String(a.du || "9").localeCompare(String(b.du || "9")));
    return `<section class="ms-col ${k}" data-drop="${k}" role="listitem" aria-label="${TST[k]}"><header><i></i><b>${TST[k]}</b><small>${L.length}</small><span class="ms-sp"></span>${mg && k !== "done" && k !== "rev" ? `<button type="button" class="ms-ib" data-mkq="tnew" data-mks="${k}" aria-label="مهمة جديدة في ${TST[k]}" title="مهمة جديدة">＋</button>` : ""}</header>
    <div class="kl">${L.map(x => tCard(A, x)).join("") || `<p class="pho">${hint[k]}</p>`}</div></section>` }).join("")}</div>${A.role.ro ? "" : `<p class="ms-mu ms-hint">اسحب البطاقة بين الأعمدة لتغيير حالتها، أو اضغط عليها لفتح التفاصيل والتعليقات والمرفقات.</p>`}`;
}
// 📋 القائمة
function listView(A, c) {
  const f = taskFilter(A, c); if (!f.all.length) return boardView(A, c);
  // (v362) القائمة مرتبة بالحالة: ما ينتظر الاعتماد أولاً للمدير، ثم الجاري، ثم ما لم يبدأ، والمنتهي مطوي
  const G = [["rev", "📥 بانتظار الاعتماد", "تنتظر قرار مدير التسويق"], ["doing", "🔨 قيد التنفيذ", ""], ["todo", "⏳ لم تبدأ", ""], ["done", "✅ منتهية", ""]], ord = A.role.mgr ? G : [G[1], G[2], G[0], G[3]];
  const srt = L => L.sort((a, b) => (isLate(b, A.t) ? 1 : 0) - (isLate(a, A.t) ? 1 : 0) || String(a.du || "9").localeCompare(String(b.du || "9")) || N(b.pr) - N(a.pr));
  return f.bar + (ord.map(g => { const L = srt(f.L.filter(x => x.st === g[0])); if (!L.length) return "";
    const rows = L.map(x => tRow(A, x, {camp: false, st: false})).join("");
    return g[0] === "done" ? `<details class="ms-bx ms-lv msx-lg done"><summary><h3>${g[1]} <small>${L.length}</small></h3></summary>${rows}</details>` : `<section class="ms-bx ms-lv msx-lg ${g[0]}"><h3>${g[1]} <small>${L.length}</small>${g[2] ? `<span class="ms-mu">${g[2]}</span>` : ""}</h3>${rows}</section>` }).join("") || empty("لا مهام بهذا الفلتر", ""));
}
// 🗓 التقويم
function calView(A, c) {
  const S = A.S, t = A.t, ym = /^\d{4}-\d{2}$/.test(S.cm || "") ? S.cm : (t >= c.from && t <= c.to ? t : c.from).slice(0, 7), W = monthGrid(ym), L = tasksOf(A.M, c.id), DL = dealsOf(A.M, c.id).filter(d => d.dt && d.st !== "x" && d.st !== "no"), mg = A.role.mgr && c.st !== "x";
  const byDay = {}; L.forEach(x => { if (x.du) (byDay[x.du] = byDay[x.du] || []).push(x) }); const dByDay = {}; DL.forEach(d => { (dByDay[d.dt] = dByDay[d.dt] || []).push(d) });
  const noDate = L.filter(x => !x.du && x.st !== "done").length;
  return `<div class="ms-fb"><div class="ms-cn"><button type="button" class="ms-ib" data-mkq="cal" data-mkv="-1" aria-label="الشهر السابق">›</button><b>${MONTHS[+ym.slice(5) - 1]} ${ym.slice(0, 4)}</b><button type="button" class="ms-ib" data-mkq="cal" data-mkv="1" aria-label="الشهر التالي">‹</button>${btn("cal", "اليوم", {c: "sm", v: "0"})}</div>${layBar(A)}<span class="ms-sp"></span>${noDate ? `<span class="ms-mu">${noDate} مهمة بلا موعد (تظهر في القائمة)</span>` : ""}${mg ? btn("tnew", "＋ مهمة", {c: "p"}) : ""}</div>
  <div class="ms-cal"><div class="wd">${WDAYS.map(d => `<span>${d}</span>`).join("")}</div>${W.map(w => `<div class="wk">${w.map(d => { const inC = d.d >= c.from && d.d <= c.to, items = (byDay[d.d] || []), ds = (dByDay[d.d] || []);
    return `<div class="dy${d.in ? "" : " out"}${d.d === t ? " now" : ""}${inC ? " in" : ""}"${mg ? ` data-mkq="tnew" data-mkv="${d.d}"` : ""}><span class="n">${+d.d.slice(8)}${d.d === c.from ? `<em>▶ البداية</em>` : d.d === c.to ? `<em>🏁 النهاية</em>` : ""}</span>
    ${items.slice(0, 4).map(x => `<button type="button" class="ev${x.st === "done" ? " dn" : ""}${isLate(x, t) ? " late" : ""}" style="--wc:${rl(x.r)[3]}" data-mkq="topen" data-mki="${E(x.id)}" title="${E(x.t)} · ${E(nameOf(A, x.as))}"><span data-notr>${E(x.t)}</span></button>`).join("")}${items.length > 4 ? `<small>+${items.length - 4}</small>` : ""}
    ${ds.map(d2 => `<button type="button" class="ev inf" data-mkq="dopen" data-mki="${E(d2.id)}" title="نشر المؤثر"><span data-notr>🤝 ${E(d2.n)}</span></button>`).join("")}</div>` }).join("")}</div>`).join("")}</div>`;
}
// 🤝 المؤثرون (مراحل)
function dCard(A, d) {
  return `<article class="ms-kc inf ${d.st}" data-mkq="dopen" data-mki="${E(d.id)}" tabindex="0" role="button"><div class="k1">${tyChip(A, d)}<span class="ms-ws" style="--wc:#8a5a83">${E(lab(PF, d.pf))}</span>${d.h ? `<bdi dir="ltr" class="ms-mu" data-notr>${E(d.h)}</bdi>` : ""}</div>
  <b data-notr>${E(d.n)}</b><div class="amt">${money(d.amt)} <small>ريال</small></div>${d.st === "paid" ? `<div class="ms-paid sm">✔ تم السداد</div>` : ""}<small class="dl" data-notr>${E(d.dl)}</small>
  <div class="k2">${d.dt ? `<span class="ms-du">موعد النشر ${E(dm(d.dt))}</span>` : ""}${counters(A, d)}${d.rs && N(d.rs.v) ? `<span class="ms-ct ok">👁 ${big(d.rs.v)}</span>` : ""}<span class="ms-sp"></span>${d.by ? av(A, d.by.e) : ""}</div></article>`;
}
function infView(A, c) {
  const L = dealsOf(A.M, c.id), canAdd = !A.role.ro && c.st !== "x" && (A.role.mgr || A.role.team || (Array.isArray(c.tm) && c.tm.indexOf(A.me) >= 0));
  const bar = `<div class="ms-fb"><span class="ms-mu">${A.role.all ? "الاتفاق يمر بثلاث مراحل: يسجّله الموظف بالآيبان ← يعتمده مدير التسويق ← تحوّل المالية وتسجّل المرجع." : "تظهر هنا الاتفاقات التي سجّلتَها."}</span><span class="ms-sp"></span>${canAdd ? btn("dnew", "＋ اتفاق مع مؤثر", {c: "p"}) : ""}</div>`;
  if (!L.length) return bar + empty("لا اتفاقات مع مؤثرين بعد", canAdd ? "سجّل الاتفاق والآيبان ليصل لمدير التسويق للاعتماد." : "");
  const cols = [["pend", "بانتظار الاعتماد", d => d.st === "pend"], ["ok", "معتمد · بانتظار التحويل", d => d.st === "ok"], ["paid", "تم التحويل", d => d.st === "paid"], ["off", "مرفوض أو ملغى", d => d.st === "no" || d.st === "x"]];
  return bar + `<div class="ms-bd inf">${cols.map(k => { const Lk = L.filter(k[2]), sum = Lk.reduce((a, d) => a + N(d.amt), 0); if (k[0] === "off" && !Lk.length) return "";
    return `<section class="ms-col ${k[0] === "off" ? "cls" : k[0]}"><header><i></i><b>${k[1]}</b><small>${Lk.length}</small><span class="ms-sp"></span><em>${sum ? money(sum) : ""}</em></header><div class="kl">${Lk.map(d => dCard(A, d)).join("") || `<p class="pho">لا شيء هنا</p>`}</div></section>` }).join("")}</div>`;
}
// 💰 الميزانية
function budView(A, c) {
  const M = A.M, s = spend(M, c.id), bud = N(c.bud), up = pct(s.tot, bud), tp = timeP(c, A.t), ts = tkStat(M, c.id, A.t), can = !A.role.ro && (A.role.mgr || A.role.team), L = exOf(M, c.id).sort((a, b) => String(b.dt).localeCompare(String(a.dt)));
  const parts = XK.map(k => ({c: k[2], v: s.by[k[0]], l: k[1]})), inf = dealsOf(M, c.id).filter(d => d.st === "ok" || d.st === "paid");
  return `<div class="ms-tl"><div><small>الميزانية</small><b>${money(bud)}</b><em>ريال</em></div><div class="${up > 100 ? "r" : up >= 85 ? "wn" : ""}"><small>المصروف</small><b>${money(s.tot)}</b><em>${up}% من الميزانية</em></div><div class="${s.wait ? "wn" : ""}"><small>معتمد لم يُحوَّل</small><b>${money(s.wait)}</b><em>عند المالية</em></div><div class="${bud - s.tot < 0 ? "r" : "k"}"><small>المتبقي</small><b>${money(bud - s.tot)}</b><em>${s.pend ? "واتفاقات معلّقة " + money(s.pend) : "ريال"}</em></div></div>
  <div class="ms-2"><section class="ms-bx"><h3>أين ذهب المصروف</h3><div class="ms-bud">${donut(parts, 150, 20, `<b>${up}%</b><small>من الميزانية</small>`)}<div class="ms-lg">${parts.filter(p => p.v > 0).map(p => `<div><i style="background:${p.c}"></i><span>${p.l}</span><b>${money(p.v)}</b></div>`).join("") || `<span class="ms-mu">لا مصروف بعد</span>`}</div></div></section>
  <section class="ms-bx"><h3>الصرف مقابل الوقت والإنجاز</h3><div class="ms-pace">${meter("الميزانية", up, barC(up), up + "%")}${meter("الوقت", tp, "t", tp + "%")}${meter("المهام", ts.p, "k", ts.p + "%")}</div><p class="ms-mu">المصروف = اتفاقات المؤثرين المعتمدة (حتى قبل التحويل) + المصروفات المسجّلة.</p></section></div>
  ${adPlat(A, c)}<section class="ms-bx"><h3>المصروفات <small>${L.length + inf.length}</small><span class="ms-sp"></span>${btn("csv", "⬇️ إكسل", {c: "sm"})}${can && c.st !== "x" ? btn("xnew", "＋ مصروف", {c: "p sm"}) : ""}</h3>
  ${L.length || inf.length ? `<div class="ms-tw"><table class="ms-tb"><thead><tr><th>التاريخ</th><th>البند</th><th>البيان</th><th>المبلغ</th><th>سجّله</th><th></th></tr></thead><tbody>
  ${inf.map(d => `<tr data-mkq="dopen" data-mki="${E(d.id)}" tabindex="0" role="button"><td data-l="التاريخ">${E(dmy(d.dt)) || "—"}</td><td data-l="البند">المؤثرون</td><td data-l="البيان"><span data-notr>${E(d.n)}</span> · ${E(DST[d.st] || "")}</td><td class="n" data-l="المبلغ">${money(d.amt)}</td><td data-l="سجّله" data-notr>${E(d.by && d.by.n || "")}</td><td></td></tr>`).join("")}
  ${L.map(x => { const own = A.role.mgr || (x.by && x.by.e === A.me); return `<tr><td data-l="التاريخ">${E(dmy(x.dt))}</td><td data-l="البند">${E(lab(XK, x.k))}</td><td data-l="البيان">${x.ap ? `<span class="ms-ch">${E(lab(ADP, x.ap))}</span> ` : ""}<span data-notr>${E(x.nt || "")}</span></td><td class="n" data-l="المبلغ">${money(x.a)}</td><td data-l="سجّله" data-notr>${E(x.by && x.by.n || "")}</td><td>${can && own ? btn("xedit", "✏️", {c: "sm", i: x.id, t: "تعديل"}) + btn("xdel", "🗑", {c: "sm", i: x.id, t: "حذف"}) : ""}</td></tr>` }).join("")}</tbody></table></div>` : `<p class="ms-mu">لا مصروفات مسجّلة.</p>`}</section>`;
}
function kpList(A, c) { const kps = kpOf(c); return kps.length ? `<div class="ms-kp">${kps.map(k => { const p = pct(N(k.v), N(k.t)); return `<div class="k"><span>${E(kpName(k))}</span><b>${big(k.v)} <small>من ${big(k.t)}</small></b><div class="ms-bar ${p >= 100 ? "k" : ""}"><i style="width:${Math.min(100, p)}%"></i></div><small>${p}%</small></div>` }).join("")}</div>` : `<p class="ms-mu">لم تُحدَّد أهداف بالأرقام لهذه الحملة.</p>` }
const insBox = (A, c, n) => `<div class="ms-ins">${insights(A.M, c, A.t).slice(0, n || 99).map(x => `<div class="${x[0]}">${E(x[1])}</div>`).join("")}</div>`;
// 📈 النتائج
function resView(A, c) {
  const can = !A.role.ro && (A.role.mgr || A.role.team), L = dealsOf(A.M, c.id).filter(d => d.st === "ok" || d.st === "paid");
  return `${salesBox(A, c)}<div class="ms-2"><section class="ms-bx"><h3>الأهداف مقابل المتحقق<span class="ms-sp"></span>${can && kpOf(c).length ? btn("kpe", "📈 تحديث النتائج", {c: "p sm"}) : ""}</h3>${kpList(A, c)}</section><section class="ms-bx"><h3>💡 قراءة ذكية</h3>${insBox(A, c)}</section></div>
  ${L.length ? `<section class="ms-bx"><h3>أداء المؤثرين</h3><div class="ms-tw"><table class="ms-tb"><thead><tr><th>المؤثر</th><th>المبلغ</th><th>المشاهدات</th><th>التفاعلات</th><th>مبيعات منسوبة</th><th>ريال / 1000 مشاهدة</th><th></th></tr></thead><tbody>${L.map(d => { const r = d.rs || {}; return `<tr data-mkq="dopen" data-mki="${E(d.id)}" tabindex="0" role="button"><td data-l="المؤثر" data-notr><b>${E(d.n)}</b></td><td class="n" data-l="المبلغ">${money(d.amt)}</td><td class="n" data-l="المشاهدات">${r.v ? money(r.v) : "—"}</td><td class="n" data-l="التفاعلات">${r.e ? money(r.e) : "—"}</td><td class="n" data-l="مبيعات منسوبة">${r.sl ? money(r.sl) : "—"}</td><td class="n" data-l="ريال / 1000 مشاهدة">${N(r.v) ? (N(d.amt) / N(r.v) * 1000).toFixed(1) : "—"}</td><td>${can ? btn("dres", "📊 النتائج", {c: "sm", i: d.id}) : ""}</td></tr>` }).join("")}</tbody></table></div></section>` : ""}`;
}
// 🧭 الملخّص
// 💰 (v280) مبيعات الفروع في فترة الحملة (لمدير التسويق): من ملف قيمة المبيعات، وتتحدّث وحدها مع كل رفع
function salesBox(A, c) {
  const sl = campSales(A.M, c, A.t); if (!sl) return "";
  if (sl.wait) return `<section class="ms-bx"><h3>💰 مبيعات فترة الحملة</h3><p class="ms-mu">آخر يوم في ملف قيمة المبيعات ${E(dmy(sl.last))}، وهو قبل بداية الحملة. ستظهر المبيعات هنا فور رفع ملف اليوم في «تحليل المخزون».</p></section>`;
  const sp = spend(A.M, c.id).tot, rv = kpOf(c).filter(k => k.k === "rev" && N(k.t) > 0)[0], tp = rv ? pct(sl.cur, N(rv.t)) : 0;
  return `<section class="ms-bx"><h3>💰 مبيعات فترة الحملة <small>${E(dmy(sl.from))} ← ${E(dmy(sl.to))} · ${sl.n} يوماً</small></h3>
  <div class="ms-tl sm ms-t2"><div class="k"><small>مبيعات الفروع في الفترة</small><b>${money(sl.cur)}</b></div><div><small>نفس عدد الأيام قبلها</small><b>${sl.pok ? money(sl.prev) : "—"}</b></div><div class="${sl.up == null ? "" : sl.up >= 0 ? "k" : "r"}"><small>الفرق عن قبلها</small><b><bdi dir="ltr">${sl.up == null ? "—" : (sl.up >= 0 ? "+" : "") + sl.up + "%"}</bdi></b></div><div><small>مبيعات لكل ريال مصروف</small><b>${sp > 0 ? (sl.cur / sp).toFixed(1) : "—"}</b></div></div>
  ${rv ? `<div class="ms-bar ${tp >= 100 ? "k" : ""}"><i style="width:${Math.min(100, tp)}%"></i></div><small class="ms-mu">${tp}% من هدف المبيعات (${money(rv.t)} ريال)</small>` : ""}
  <small class="ms-mu">من ملف قيمة المبيعات (كل الفروع، كما رُفعت) حتى ${E(dmy(sl.last))}${sl.part ? " · مبيعات آخر الأيام لم تُرفع بعد" : ""}. ليست كل هذه المبيعات بسبب الحملة: الحكم بالفرق عن الفترة التي قبلها.</small></section>`;
}
function ovView(A, c) {
  const M = A.M, t = A.t, L = tasksOf(M, c.id), ts = tkStat(M, c.id, t), up = L.filter(x => x.st !== "done" && x.du).sort((a, b) => String(a.du).localeCompare(String(b.du))).slice(0, 6);
  const seg = k => ts[k] ? `<i class="${k}" style="flex:${ts[k]}" title="${TST[k]}: ${ts[k]}"></i>` : "";
  const streams = RL.map(r => { const Lr = L.filter(x => x.r === r[0]); if (!Lr.length) return ""; const dn = Lr.filter(x => x.st === "done").length, od = Lr.filter(x => isLate(x, t)).length, who = Array.from(new Set(Lr.map(x => x.as)));
    return `<div class="ms-st" style="--wc:${r[3]}"><span class="nm">${r[1]} ${r[2]}</span>${avs(A, who, 3)}<div class="ms-bar k"><i style="width:${pct(dn, Lr.length)}%"></i></div><b>${dn}/${Lr.length}</b>${od ? `<span class="ms-ch r">${od} متأخرة</span>` : ""}</div>` }).join("");
  const nx = nextOfCamp(A, c);
  const nxt = `<section class="ms-bx msx-nx"><h3>🧭 ${nx.length ? "المطلوب الآن" : "وضع الحملة"}</h3>${nx.length ? `<ul>${nx.map(x => `<li class="${x[0]}"><span>${x[1]}</span>${x[2] ? `<div>${x[2]}</div>` : ""}</li>`).join("")}</ul>` : `<div class="ms-ok0">✓ لا شيء ينقص الحملة الآن. تابع النتائج أولاً بأول.</div>`}${c.gl ? `<p class="msx-gl"><b>هدف الحملة:</b> <span data-notr>${E(c.gl)}</span></p>` : ""}${(c.ch || []).length ? `<div class="msx-chs">${(c.ch || []).map(x => `<i>${E(lab(CH, x))}</i>`).join("")}</div>` : ""}<div class="msx-tm"><small>فريق الحملة</small>${avs(A, Array.isArray(c.tm) ? c.tm : [], 10)}</div></section>`;
  return `${nxt}<div class="ms-2"><div>
  <section class="ms-bx"><h3>سير العمل <small>${ts.n} مهمة</small></h3>${ts.n ? `<div class="ms-sbar">${seg("todo")}${seg("doing")}${seg("rev")}${seg("done")}</div><div class="ms-lg2"><span><i class="todo"></i>لم تبدأ ${ts.todo}</span><span><i class="doing"></i>قيد التنفيذ ${ts.doing}</span><span><i class="rev"></i>بانتظار الاعتماد ${ts.rev}</span><span><i class="done"></i>منتهية ${ts.done}</span></div><div class="ms-sts">${streams}</div>` : `<p class="ms-mu">لا مهام بعد. افتح «المهام» لإضافتها.</p>`}</section>
  <section class="ms-bx"><h3>🗓 المواعيد القادمة</h3>${up.length ? up.map(x => tRow(A, x, {camp: false, quick: false})).join("") : `<p class="ms-mu">لا مواعيد قادمة.</p>`}</section>
  <section class="ms-bx"><h3>الأهداف مقابل المتحقق</h3>${kpList(A, c)}</section></div><div>
  ${salesBox(A, c)}<section class="ms-bx"><h3>💡 قراءة ذكية</h3>${insBox(A, c, 6)}</section>
  <section class="ms-bx"><h3>🕒 نشاط الحملة</h3>${feedList(A, [c.id], 10)}</section>${c.nt ? `<section class="ms-bx"><h3>ملاحظات</h3><p class="ms-pre" data-notr>${E(c.nt)}</p></section>` : ""}</div></div>`;
}

// ---------- الدرج الجانبي (مهمة أو اتفاق) ----------
const stamp = (A, s, verb) => s ? `<small>${verb} <b data-notr>${E(s.n || "")}</b> · ${ago(s.at, A.now)}</small>` : "";
function attsHtml(A, can) {
  const D = A.DR, L = D.at || [];
  return `<div class="ms-at">${L.map(a => a.file || a.pdf ? `<div class="afile"><span class="ext">${E(String(a.nm || "").split(".").pop().toUpperCase().slice(0, 4) || "PDF")}</span><span class="nm" data-notr><bdi>${E(a.nm || "ملف")}</bdi></span><div class="ac"><button type="button" class="ms-b sm" data-mkq="atopen" data-mki="${a.k}">⬇️ تنزيل</button>${can ? `<button type="button" class="ms-ib" data-mkq="atdel" data-mki="${a.k}" aria-label="حذف المرفق">×</button>` : ""}</div></div>`
    : `<div class="im"><img src="${E(a.src)}" alt="" data-zoom data-zt="مرفق ${a.k - 1}">${can ? `<button type="button" class="ms-ib" data-mkq="atdel" data-mki="${a.k}" aria-label="حذف الصورة">×</button>` : ""}</div>`).join("")}
  ${D.up ? `<div class="add wait">⏳ جاري الرفع (${D.up})…</div>` : can && L.length < 9 ? `<label class="add" for="msd-file" tabindex="0" role="button"><b>＋</b>أرفق صوراً أو ملفات</label>` : ""}</div>${!D.atOk ? `<p class="ms-mu">جاري تحميل المرفقات…</p>` : !L.length && !can ? `<p class="ms-mu">لا مرفقات.</p>` : ""}`;
}
function talkHtml(A, ref) {
  const D = A.DR, L = D.cm || [];
  return `<div class="ms-seg sm msd-tabs"><button type="button" class="${D.tab !== "log" ? "on" : ""}" data-mkq="dtab" data-mkv="cm">💬 التعليقات${L.length ? ` <i>${L.length}</i>` : ""}</button><button type="button" class="${D.tab === "log" ? "on" : ""}" data-mkq="dtab" data-mkv="log">🕒 السجل</button></div>
  ${D.tab === "log" ? feedList(A, null, 40, ref) : L.length ? `<ul class="ms-cm">${L.map(m => { const mine = m.by && m.by.e === A.me; return `<li class="${mine ? "me" : ""}">${av(A, m.by && m.by.e)}<div><span class="h"><b data-notr>${E(m.by && m.by.n || "")}</b><small>${ago(m.ts, A.now)}</small>${(mine || A.role.mgr) && !A.role.ro ? `<button type="button" class="ms-ib" data-mkq="cmdel" data-mki="${E(m.id)}" aria-label="حذف التعليق">×</button>` : ""}</span><p data-notr>${E(m.t)}</p></div></li>` }).join("")}</ul>` : `<p class="ms-mu">${D.cmOk ? "لا تعليقات بعد. اكتب أول تعليق بالأسفل." : "جاري تحميل التعليقات…"}</p>`}`;
}
export function drawerHtml(A) {
  const D = A.DR; if (D.k === "t") { const x = A.M.T.get(D.id); return x ? taskDrawer(A, x) : null } if (D.k === "d") { const d = A.M.D.get(D.id); return d ? dealDrawer(A, d) : null } return null;
}
function taskDrawer(A, x) {
  const can = taskCan(x, A.role, A.me), ro = A.role.ro, cs = clStat(x), steps = x.rq ? TCOL : ["todo", "doing", "done"], cur = steps.indexOf(x.st), late = isLate(x, A.t);
  const head = `<div class="msd-top">${ws(x.r)}<span class="cn" data-notr>${E(cname(A, x.c))}</span><span class="ms-sp"></span>${can.edit && !ro ? btn("tedit", "✏️ تعديل", {c: "sm", i: x.id}) : ""}<button type="button" class="ms-ib" data-mkq="dx" aria-label="إغلاق">✕</button></div>
  <h3 data-notr>${E(x.t)}</h3><ol class="ms-stp">${steps.map((k, i) => `<li class="${i < cur ? "dn" : i === cur ? "on" : ""}"><i></i>${TST[k]}</li>`).join("")}</ol>`;
  const deal = x.pid ? dealOfTask(A, x.id) : null;
  const acts = ro ? "" : x.pid ? [can.start ? btn("tgo", "▶ ابدأ العمل", {c: "p", i: x.id, s: "start"}) : "", !deal && (can.mine || can.edit) && x.st !== "done" ? btn("tdeal", "🤝 سجّل الاتفاق والآيبان", {c: "p", i: x.id}) : "", deal ? btn("dopen", "افتح الاتفاق", {c: deal.st === "pend" && A.role.mgr ? "p" : "", i: deal.id}) : "", can.reopen && !deal ? btn("tgo", "↩ إعادة فتح", {i: x.id, s: "reopen"}) : ""].join("") : [can.approve ? btn("tgo", "✓ اعتماد العمل", {c: "ok", i: x.id, s: "approve"}) + btn("tgo", "↩ إعادة للتعديل", {i: x.id, s: "return"}) : "",
    can.start ? btn("tgo", "▶ ابدأ العمل", {c: "p", i: x.id, s: "start"}) : "", can.submit && x.st === "doing" ? btn("tgo", "📤 أرسل للاعتماد", {c: "p", i: x.id, s: "submit"}) : "",
    can.finish && x.st === "doing" ? btn("tgo", "✓ أنجزتها", {c: "ok", i: x.id, s: "finish"}) : "", can.recall ? btn("tgo", "سحب الإرسال", {i: x.id, s: "recall"}) : "", can.reopen ? btn("tgo", "↩ إعادة فتح", {i: x.id, s: "reopen"}) : ""].join("");
  const note = x.st === "rev" ? `<div class="ms-nt rev"><b>📥 بانتظار اعتماد مدير التسويق</b>${stamp(A, x.sb, "أرسله")}${N(x.rn) ? `<small>الجولة ${N(x.rn) + 1}</small>` : ""}</div>`
    : x.st === "done" && x.ok ? `<div class="ms-nt ok"><b>✅ اعتُمد العمل</b>${stamp(A, x.ok, "اعتمده")}</div>` : x.st === "done" ? `<div class="ms-nt ok"><b>✅ أُنجزت</b>${stamp(A, x.dn, "أنهاها")}</div>`
    : x.rt && x.st !== "done" && N(x.rt.at) >= N(x.sb && x.sb.at) - 1 ? `<div class="ms-nt ret"><b>↩️ أُعيد للتعديل${N(x.rn) ? " (الجولة " + N(x.rn) + ")" : ""}</b><p data-notr>${E(x.rt.note || "")}</p>${stamp(A, x.rt, "أعاده")}</div>` : "";
  const nx = nextStep(A, x), mineNow = can.mine && x.st !== "done" && x.st !== "rev";
  const guide = nx ? `<div class="msx-gd"><b>👉 ${can.approve ? "مطلوب منك" : mineNow ? "خطوتك التالية" : "الخطوة التالية"}</b><span>${E(nx.why)}</span></div>` : x.st === "rev" && can.mine ? `<div class="msx-gd wait"><b>⏳ أرسلتَ العمل</b><span>ينتظر اعتماد مدير التسويق. يصلك إشعار عند اعتماده أو إعادته بملاحظة.</span></div>` : "";
  const main = `${guide}${acts ? `<div class="msd-ac">${acts}</div>` : ""}${note}${x.pid ? taskParty(A, x, deal) : ""}${x.r === "ad" ? adBox(A, x, can) + lkBox(A, "t", x, !ro && (A.role.mgr || A.role.team || x.as === A.me)) : ""}
  <dl class="ms-meta"><div><dt>المسؤول عن المهمة</dt><dd>${av(A, x.as)}<span data-notr>${E(nameOf(A, x.as))}</span></dd></div><div><dt>الموعد</dt><dd class="${late ? "r" : ""}">${x.du ? E(dmy(x.du)) : "—"}${late ? " · متأخرة" : ""}</dd></div>
  <div><dt>البداية</dt><dd>${x.sd ? E(dmy(x.sd)) : "—"}</dd></div><div><dt>الأولوية</dt><dd><span class="ms-pr p${N(x.pr)}">${PRI[N(x.pr)]}</span></dd></div>
  <div><dt>الاعتماد</dt><dd>${x.rq ? "يحتاج اعتماد مدير التسويق" : "لا يحتاج اعتماداً"}</dd></div><div><dt>أسندها</dt><dd data-notr>${E(x.by && x.by.n || "")}</dd></div></dl>
  ${x.nt ? `<h4>الوصف</h4><p class="ms-pre" data-notr>${E(x.nt)}</p>` : ""}
  ${cs.n ? `<h4>القائمة الفرعية <small>${cs.k}/${cs.n}</small></h4><div class="ms-bar k xs"><i style="width:${pct(cs.k, cs.n)}%"></i></div><div class="ms-cl">${x.cl.map((y, i) => `<label><input type="checkbox" data-mkcl="${E(x.id)}" data-mkk="${i}"${y.k ? " checked" : ""}${(can.mine || can.edit) && !ro ? "" : " disabled"}><span data-notr>${E(y.t)}</span></label>`).join("")}</div>` : ""}
  <h4>📎 التسليمات والمرفقات <small>${(A.DR.at || []).length}</small></h4>${attsHtml(A, can.attach && !ro)}
  ${x.rs ? `<div class="ms-rs"><small>ملاحظة التسليم</small><p data-notr>${E(x.rs)}</p></div>` : ""}${(can.mine || can.edit) && !ro ? btn("trs", x.rs ? "✏️ تعديل ملاحظة التسليم" : "＋ رابط أو ملاحظة تسليم", {c: "sm", i: x.id}) : ""}
  ${talkHtml(A, "t:" + x.id)}`;
  return {head, main, talk: !ro, label: x.t};
}
// 🔗 (v390) روابط التتبّع لإعلان (k = "t") أو اتفاق مؤثر (k = "d")
function lkBox(A, k, x, add) {
  const L = linksOf(A.M, k, x.id), LS = A.M.LS || {}, t = A.t, wk = addD(t, -6), ld = !!A.M.LSOK;
  const rows = L.map(l => { const all = lkSum(LS, l.id), d7 = lkSum(LS, l.id, wk, t), td = lkSum(LS, l.id, t, t), own = !A.role.ro && (A.role.mgr || (l.by && l.by.e === A.me)), pl = E(lab(LKP, l.ap));
    return `<div class="mlk-r${l.off ? " off" : ""}"><div class="mlk-n">${l.n ? `<b data-notr>${E(l.n)}</b><small>${pl}` : `<b>${pl}</b><small>`}${l.off ? " · العدّ موقوف" : ""}</small><bdi dir="ltr" class="mlk-u" data-notr>${E(lkUrl(l.id).slice(8))}</bdi></div>
    <div class="mlk-c"><b>${ld ? big(all) : "…"}</b><small>نقرة</small>${ld && all ? `<span>${td ? "اليوم " + big(td) + " · " : ""}آخر 7 أيام ${big(d7)}</span>` : ""}</div>
    <div class="mlk-a">${btn("lkcp", "نسخ الرابط", {c: "sm p", v: l.id})}${l.ap === "gg" ? btn("lkcpd", "نسخ الرابط المباشر", {c: "sm", v: l.id, t: "رابط المتجر مباشرة مع UTM بلا تحويل، لإعلانات جوجل"}) : ""}${own ? btn("lkoff", l.off ? "استئناف العدّ" : "إيقاف العدّ", {c: "sm", v: l.id}) + btn("lkdel", "🗑", {c: "sm", v: l.id, t: "حذف الرابط"}) : ""}</div></div>` }).join("");
  return `<section class="mlk"><div class="h"><b>🔗 روابط التتبّع</b><span class="ms-sp"></span>${add ? btn("lknew", "＋ رابط تتبّع", {c: "p sm", i: x.id, s: k}) : ""}</div>
  ${rows ? `<div class="mlk-l">${rows}</div><small class="ms-mu">النقرات حقيقية: تُعدّ عند فتح الرابط، بلا تكرار نفس الزائر خلال نصف ساعة وبلا برامج المعاينة.</small>`
    : `<p class="ms-mu">${k === "t" ? "ضع في الإعلان رابطاً قصيراً بدل رابط المتجر: يوصل العميل للمتجر ويعدّ النقرات الحقيقية، فتقارنها بما تقوله المنصة." : "أعطِ المؤثر رابطاً قصيراً يضعه في منشوره: يوصل العميل للمتجر ويعدّ النقرات الحقيقية التي جاءت منه."}</p>`}</section>`;
}
// 🔗 (v443) الاتفاق المعتمد: حالة طلب التحويل في «التحويلات البنكية» (والاتفاق القديم بلا طلب كما كان)
function bkBox(A, d) {
  const b = bkOf(d); if (!b) return `<div class="ms-wait"><b>⏳ بانتظار التحويل من المالية</b><small>${stampTxt(A, d.ap, "اعتمده")}</small></div>`;
  const no = b.no ? `<span>رقم الطلب في التحويلات البنكية</span> <bdi dir="ltr" data-notr>${E(b.no)}</bdi>` : "";
  if (b.st === "no") return `<div class="ms-nt ret"><b>🏦 <span>${BKS.no}</span></b><p data-notr>${E(b.nt || "")}</p><small>${no}</small>${A.role.mgr && !A.role.ro ? `<small>ألغِ الاتفاق، أو اطلب من مالك النظام التراجع عن الرفض.</small>` : ""}</div>`;
  return `<div class="ms-wait"><b>🏦 <span>${BKS[b.st]}</span></b><small>${stampTxt(A, d.ap, "اعتمده")}</small>${no ? `<small>${no}</small>` : ""}${bkLock(d) && A.role.mgr && !A.role.ro ? `<small>لإلغاء الاتفاق الآن: اطلب من مالك النظام رفض الطلب أو التراجع عنه أولاً.</small>` : ""}</div>`;
}
function dealDrawer(A, d) {
  const ro = A.role.ro, mine = d.by && d.by.e === A.me, mg = A.role.mgr, fin = A.role.fin, ib = A.IBC.get(d.id), canIb = mg || fin || mine, steps = [["pend", "بانتظار الاعتماد"], ["ok", d.bk ? "في التحويلات البنكية" : "بانتظار التحويل"], ["paid", "تم التحويل"]], cur = d.st === "paid" ? 2 : d.st === "ok" ? 1 : 0, off = d.st === "no" || d.st === "x";
  const head = `<div class="msd-top">${tyChip(A, d)}<span class="ms-ws" style="--wc:#8a5a83">${E(lab(PF, d.pf))}</span><span class="cn" data-notr>${E(cname(A, d.c))}</span><span class="ms-sp"></span><button type="button" class="ms-ib" data-mkq="dx" aria-label="إغلاق">✕</button></div>
  <h3><span data-notr>${E(d.n)}</span>${d.h ? ` <bdi dir="ltr" class="ms-mu" data-notr>${E(d.h)}</bdi>` : ""}</h3>${off ? `<div class="ms-nt ret"><b>${d.st === "no" ? "↩️ رُفض الاتفاق" : "⛔ أُلغي الاتفاق"}</b><p data-notr>${E(d.ap && d.ap.note || "")}</p>${stamp(A, d.ap, "")}</div>` : `<ol class="ms-stp">${steps.map((k, i) => `<li class="${i < cur || d.st === "paid" ? "dn" : i === cur ? "on" : ""}"><i></i>${k[1]}</li>`).join("")}</ol>`}`;
  const acts = ro ? "" : [mg && d.st === "pend" ? btn("dok", "✓ اعتماد الاتفاق", {c: "ok", i: d.id}) + btn("dno", "رفض", {i: d.id}) : "", fin && d.st === "ok" && !d.bk ? btn("pay", "💸 بيانات التحويل وتسجيله", {c: "p", i: d.id}) : "",
    (mine || mg) && (d.st === "pend" || d.st === "no") ? btn("dedit", d.st === "no" ? "تصحيح وإعادة الإرسال" : "✏️ تعديل", {c: d.st === "no" ? "p" : "", i: d.id}) : "", mg && d.st === "ok" && !bkLock(d) ? btn("dxl", "إلغاء الاتفاق", {i: d.id}) : "",
    (mine || mg || A.role.team) && (d.st === "ok" || d.st === "paid") ? btn("dres", "📊 نتائج المؤثر", {i: d.id}) : "", (mg && (d.st === "pend" || off)) || (mine && (d.st === "pend" || d.st === "no")) ? btn("ddel", "🗑 حذف", {i: d.id}) : ""].join("");
  const r = d.rs || {}, canAt = !ro && (mg || mine || (fin && (d.st === "ok" || d.st === "paid")));
  const main = `${d.st === "paid" ? `<div class="ms-paid"><b>✔ تم السداد</b><span>${money(d.amt)} ريال${d.pd && d.pd.ref ? ` · المرجع <bdi dir="ltr" data-notr>${E(d.pd.ref)}</bdi>` : ""}</span><small>${stampTxt(A, d.pd, "حوّله")}</small></div>` : d.st === "ok" ? bkBox(A, d) : ""}${acts ? `<div class="msd-ac">${acts}</div>` : ""}
  ${partyBox(A, d)}${!off || linksOf(A.M, "d", d.id).length ? lkBox(A, "d", d, !ro && !off && (mg || A.role.team || mine)) : ""}
  <div class="ms-amt"><b>${money(d.amt)}</b><small>ريال</small>${d.fl ? `<span class="ms-mu">عدد المتابعين ${big(d.fl)}</span>` : ""}</div>
  <dl class="ms-meta"><div class="wd2"><dt>المطلوب منه</dt><dd data-notr>${E(d.dl)}</dd></div><div><dt>تاريخ النشر</dt><dd>${d.dt ? E(dmy(d.dt)) : "—"}</dd></div><div><dt>سجّله</dt><dd data-notr>${E(d.by && d.by.n || "")}</dd></div>
  ${d.ap && !off ? `<div><dt>اعتمده</dt><dd><span data-notr>${E(d.ap.n || "")}</span> · ${ago(d.ap.at, A.now)}</dd></div>` : ""}${d.pd ? `<div><dt>حوّله</dt><dd><span data-notr>${E(d.pd.n || "")}</span>${d.pd && d.pd.ref ? ` · المرجع <bdi dir="ltr" data-notr>${E(d.pd.ref)}</bdi>` : ""}</dd></div>` : ""}</dl>
  ${canIb ? `<h4>🏦 بيانات التحويل</h4>${ib ? `<div class="ms-ibx"><b class="ms-ib0">${E(ibanFmt(ib.ib))}</b><span data-notr>${E(ib.an)}${ib.bn ? " · " + E(ib.bn) : ""}</span><div>${btn("ibcp", "نسخ الآيبان", {c: "sm", v: ib.ib})}${btn("ibv", "إخفاء", {c: "sm", i: d.id})}</div></div>` : btn("ibv", "🔒 إظهار الآيبان", {c: "sm", i: d.id})}` : ""}
  ${r.v || r.e || r.sl ? `<h4>📊 النتائج</h4><div class="ms-tl sm"><div><small>المشاهدات</small><b>${big(r.v)}</b></div><div><small>التفاعلات</small><b>${big(r.e)}</b></div><div><small>مبيعات منسوبة</small><b>${money(r.sl)}</b></div><div><small>ريال / 1000 مشاهدة</small><b>${N(r.v) ? (N(d.amt) / N(r.v) * 1000).toFixed(1) : "—"}</b></div></div>${r.note ? `<p class="ms-mu" data-notr>${E(r.note)}</p>` : ""}` : ""}
  <h4>📎 العقد وإيصال التحويل <small>${(A.DR.at || []).length}</small></h4>${attsHtml(A, canAt)}
  ${talkHtml(A, "d:" + d.id)}`;
  return {head, main, talk: !ro && (mg || fin || mine || A.role.team), label: d.n};
}

// ---------- 🖨 تقرير الحملة ----------
export function reportHtml(A, c) {
  const M = A.M, s = spend(M, c.id), ts = tkStat(M, c.id, A.t), kps = kpOf(c), Ls = dealsOf(M, c.id).filter(d => d.st !== "x"), bud = N(c.bud), h = health(M, c, A.t);
  return `<h1>تقرير حملة: <span data-notr>${E(c.n)}</span></h1><p>${E(CST[c.st] || "")} · ${E(h.l)} · <bdi dir="ltr">${E(dmy(c.from))}</bdi> ← <bdi dir="ltr">${E(dmy(c.to))}</bdi> · القنوات: ${(c.ch || []).map(x => E(lab(CH, x))).join("، ") || "—"}</p>${c.gl ? `<p data-notr>الهدف: ${E(c.gl)}</p>` : ""}
  <div class="kv"><div><small>الميزانية</small><b>${money(bud)}</b></div><div><small>المصروف</small><b>${money(s.tot)} (${pct(s.tot, bud)}%)</b></div><div><small>المتبقي</small><b>${money(bud - s.tot)}</b></div><div><small>المهام المنجزة</small><b>${ts.done}/${ts.n}</b></div></div>
  <h2>الأهداف</h2>${kps.length ? `<table><tr><th>الهدف</th><th>المستهدف</th><th>المتحقق</th><th>النسبة</th></tr>${kps.map(k => `<tr><td>${E(kpName(k))}</td><td>${money(k.t)}</td><td>${money(k.v)}</td><td>${pct(N(k.v), N(k.t))}%</td></tr>`).join("")}</table>` : "<p>—</p>"}
  <h2>المصروف حسب البند</h2><table><tr><th>البند</th><th>المبلغ</th><th>النسبة</th></tr>${XK.filter(k => s.by[k[0]] > 0).map(k => `<tr><td>${E(k[1])}</td><td>${money(s.by[k[0]])}</td><td>${pct(s.by[k[0]], s.tot)}%</td></tr>`).join("") || "<tr><td colspan=3>—</td></tr>"}</table>
  <h2>المؤثرون</h2>${Ls.length ? `<table><tr><th>المؤثر</th><th>المنصة</th><th>المطلوب</th><th>المبلغ</th><th>الحالة</th><th>المشاهدات</th><th>ريال/1000 مشاهدة</th></tr>${Ls.map(d => `<tr><td data-notr>${E(d.n)}</td><td>${E(lab(PF, d.pf))}</td><td data-notr>${E(d.dl)}</td><td>${money(d.amt)}</td><td>${E(DST[d.st] || "")}</td><td>${d.rs && d.rs.v ? money(d.rs.v) : "—"}</td><td>${d.rs && N(d.rs.v) ? (N(d.amt) / N(d.rs.v) * 1000).toFixed(1) : "—"}</td></tr>`).join("")}</table>` : "<p>—</p>"}
  <h2>المهام</h2><table><tr><th>المسار</th><th>المهمة</th><th>المسؤول</th><th>الموعد</th><th>الحالة</th><th>مرات الإعادة</th></tr>${tasksOf(M, c.id).map(x => `<tr><td>${E(rl(x.r)[2])}</td><td data-notr>${E(x.t)}</td><td data-notr>${E(nameOf(A, x.as))}</td><td>${E(dmy(x.du))}</td><td>${E(TST[x.st] || "")}</td><td>${N(x.rn) || "—"}</td></tr>`).join("") || "<tr><td colspan=6>—</td></tr>"}</table>
  <h2>الخلاصة</h2>${insights(M, c, A.t).map(x => `<p>• ${E(x[1])}</p>`).join("")}<p style="margin-top:14px;color:#666">طُبع من منصة تاسومة · ${E(dmy(A.t))}</p>`;
}
