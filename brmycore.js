// 🧺 (v470، 13 ديسمبر 2026، طلب محمد: «مخزوني» عند كل فرع = تحليل المخزون بقدر الفرع وحده + ذيب يفهم الأسئلة)
// المحرك النقي (بلا document، يتحمّل في node للاختبار). المصدر ملف الفرع stkpub/s{كوده} (يكتبه السيرفر من برنامج الربط كل ساعة):
//   {v:2, at, day, tx:1, amt, n:[أسماء], k:[[كود, رقم الاسم]], r:[[رقم الكود, لون, مقاس, رصيد, q0,q1,q7,q30,q90, a0,a1,a7,a30,a90, ls, lr, wl]]}
//   q = قطع (بعد المرتجع)، a = ريال شامل الضريبة، الفترات: اليوم · أمس · آخر 7 أيام · آخر 30 يوماً · آخر 90 يوماً (كلها حتى الآن)
//   ls/lr = أيام منذ آخر بيع/آخر استلام خلال 120 يوماً (-1 = لا شيء)، wl = المستودع: 0 غير متوفر · 1 قليل · 2 متوفر (بلا أرقام)
// «الراكد» (اختيار Claude، 13 ديسمبر): كود ولون رصيده 3 قطع أو أكثر، لم تُبع منه قطعة آخر 60 يوماً، ولم يُستلم آخر 30 يوماً (البضاعة الجديدة لا تُحسب).
// «بطيء»: بيع آخر 90 يوماً لكن رصيده يكفي أكثر من 180 يوماً بنفس المعدّل (6 قطع أو أكثر، ولم يُستلم آخر 30 يوماً).
export const PER = [["t", "اليوم"], ["y", "أمس"], ["w", "آخر 7 أيام"], ["m", "آخر 30 يوماً"], ["q", "آخر 90 يوماً"]];
export const PDAYS = [1, 1, 7, 30, 90];
export const STALE = { on: 3, ls: 60, lr: 30 }, SLOW = { on: 6, cover: 180 };
const T = s => String(s == null ? "" : s).trim();
export const N = x => Number.isFinite(+x) ? +x : 0;
const pi = p => { const i = PER.findIndex(x => x[0] === p); return i < 0 ? 3 : i };
export function unpack(d) {
  if (!d || !Array.isArray(d.r) || !Array.isArray(d.k)) return null;
  const n = Array.isArray(d.n) ? d.n : [], rows = [];
  for (const x of d.r) {
    const k = d.k[x[0]]; if (!k) continue;
    rows.push({ c: T(k[0]), nm: T(n[k[1]]), cl: T(x[1]), z: T(x[2]), on: N(x[3]), q: x.slice(4, 9).map(N), a: x.slice(9, 14).map(N), ls: N(x[14]), lr: N(x[15]), wl: N(x[16]) });
  }
  return { day: T(d.day), at: N(d.at), amt: d.amt === true, rows };
}
const minD = (a, b) => a < 0 ? b : b < 0 ? a : Math.min(a, b);
function grp(rows, key) {
  const m = new Map();
  for (const r of rows) {
    const k = key(r); let g = m.get(k);
    if (!g) { g = { c: r.c, nm: r.nm, cl: r.cl, on: 0, q: [0, 0, 0, 0, 0], a: [0, 0, 0, 0, 0], ls: -1, lr: -1, wl: 0, v: [] }; m.set(k, g) }
    g.on += r.on; for (let i = 0; i < 5; i++) { g.q[i] += r.q[i]; g.a[i] += r.a[i] }
    g.ls = minD(g.ls, r.ls); g.lr = minD(g.lr, r.lr); g.wl = Math.max(g.wl, r.wl); g.v.push(r);
  }
  return [...m.values()];
}
export const byCode = U => grp(U.rows, r => r.c);
export const byColor = U => grp(U.rows, r => r.c + "\u0001" + r.cl);
export function totals(U) {
  const q = [0, 0, 0, 0, 0], a = [0, 0, 0, 0, 0]; let on = 0;
  for (const r of U.rows) { if (r.on > 0) on += r.on; for (let i = 0; i < 5; i++) { q[i] += r.q[i]; a[i] += r.a[i] } }
  const codes = new Set(U.rows.filter(r => r.on > 0).map(r => r.c)).size;
  return { q, a, on, codes };
}
// الأكثر/الأقل مبيعاً في فترة: by = "q" قطع أو "a" ريال. الأقل = ما عنده رصيد فقط (وإلا كل الأكواد القديمة صفر)
export function rank(U, p, by, dir, n) {
  const i = pi(p), L = byCode(U).filter(g => dir < 0 ? g.on > 0 : g.q[i] > 0 || g.a[i] > 0), f = by === "a" ? (g => g.a[i]) : (g => g.q[i]);
  L.sort((x, y) => dir < 0 ? f(x) - f(y) || y.on - x.on : f(y) - f(x) || y.a[i] - x.a[i]);
  return L.slice(0, n || 10);
}
// نفد وبيتباع: مقاس رصيده صفر أو أقل، وبيع منه قطعتان أو أكثر آخر 30 يوماً (الأحدث بيعاً أولاً)
export function outList(U) {
  return U.rows.filter(r => r.on <= 0 && r.q[3] >= 2).sort((x, y) => y.q[3] - x.q[3] || y.wl - x.wl);
}
// سينفد قريباً: كود رصيده يكفي أقل من 7 أيام بمعدّل آخر 30 يوماً
export function soonList(U) {
  return byCode(U).filter(g => g.on > 0 && g.q[3] >= 3).map(g => Object.assign(g, { cov: Math.floor(g.on / (g.q[3] / 30)) })).filter(g => g.cov < 7).sort((x, y) => x.cov - y.cov);
}
const isNew = g => g.lr >= 0 && g.lr <= STALE.lr;
export function staleList(U) {
  return byColor(U).filter(g => g.on >= STALE.on && (g.ls < 0 || g.ls > STALE.ls) && !isNew(g)).sort((x, y) => y.on - x.on);
}
export function slowList(U) {
  return byColor(U).filter(g => g.on >= SLOW.on && g.q[4] > 0 && !(g.ls < 0 || g.ls > STALE.ls) && !isNew(g) && g.on / (g.q[4] / 90) > SLOW.cover)
    .map(g => Object.assign(g, { cov: Math.round(g.on / (g.q[4] / 90)) })).sort((x, y) => y.cov - x.cov);
}
// أيام الكفاية لكود (بمعدّل آخر 30 يوماً)
// العدد مع المعدود بالفصحى: قطعة واحدة، قطعتان، 3–10 قطع، 11+ قطعة
export const pcs = n => { n = Math.round(+n || 0); const a = Math.abs(n), f = x => x.toLocaleString("en-US"); return a === 1 ? (n < 0 ? "−" : "") + "قطعة واحدة" : a === 2 ? (n < 0 ? "−" : "") + "قطعتان" : a >= 3 && a <= 10 ? f(n) + " قطع" : f(n) + " قطعة" };
export const cds = n => n === 1 ? "كود واحد" : n === 2 ? "كودان" : n >= 3 && n <= 10 ? n + " أكواد" : n.toLocaleString("en-US") + " كوداً";
const sar = n => Math.round(+n || 0).toLocaleString("en-US") + " ريال";
export const cover = g => g.q[3] > 0 ? Math.floor(g.on / (g.q[3] / 30)) : -1;
// ———————————————— ذيب: فهم السؤال ————————————————
// العامية هنا عن قصد (لفهم كلام الناس)، والرد بالفصحى في الواجهة.
export function norm(s) {
  return String(s == null ? "" : s).replace(/(^|\s)ه(ا)?ل(?=[ء-ي]{3,})/g, "$1ال").replace(/[ً-ْـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).toLowerCase().replace(/[؟?!.,،:;()"'«»]/g, " ").replace(/\s+/g, " ").trim();
}
const has = (s, re) => re.test(" " + s + " ");
export function period(s) {
  if (has(s, /\s(اليوم|النهارده|النهاردا|انهارده|today)\s/)) return "t";
  if (has(s, /\s(امس|امبارح|البارحه|مبارح|yesterday)\s/)) return "y";
  if (has(s, /(3|ثلاث|تلات|ثلاثه|تلاته)\s*(شهور|اشهر|شهر)|ربع سنه|90 يوم|التسعين/)) return "q";
  if (has(s, /(اسبوع|الاسبوع|جمعه|7 ايام|سبع ايام|سبعه ايام)/)) return "w";
  if (has(s, /(شهر|الشهر|30 يوم|ثلاثين|تلاتين)/)) return "m";
  return "";
}
const STOP = new Set("مبيعات مبيعاتي مبيع مبيعه مبيعها بيع بعنا بعت بعناه بعتو باع باعت يبيع تبيع بيعنا كم قديش اد ايش ايه وش شو ما ماذا هل كام عدد كميه الكميه رصيد رصيدي عندي عندنا عندكم في من عن الي الى على علي و او مع هذا هذه ده دي دا اللي الذي التي الصنف صنف اصناف الاصناف كود الكود اكواد الاكواد قطعه قطع حبه حبات بالريال ريال فلوس مبلغ قيمه اليوم النهارده امس امبارح الاسبوع اسبوع الشهر شهر شهور اشهر ثلاث تلات 3 ايام يوم اخر الماضي الماضيه هاد هاذا لو سمحت ممكن عايز ابي ابغى اعرف قولي ورني وريني اعرض عرض".split(" "));
// كلمات بحث من السؤال (بعد حذف كلمات السؤال والفترات)، وكل كلمة بصيغها (بلا «ال»، بلا جمع)
export function words(s) {
  return norm(s).split(" ").filter(w => w && !STOP.has(w) && !/^\d+$/.test(w) && w.length >= 2).map(w => {
    const b = w.replace(/^(وال|بال|لل|فال|ال)/, ""), v = new Set([w, b]);
    [/ات$/, /ين$/, /ون$/, /ه$/, /ي$/].forEach(re => { if (re.test(b) && b.length > 3) v.add(b.replace(re, "")) });
    return [...v].filter(x => x.length >= 2);
  });
}
export function findCodes(U, s) {
  const G = byCode(U), q = norm(s), nums = q.match(/\d{2,8}/g) || [];
  if (nums.length) {
    const hit = G.filter(g => nums.some(n => g.c === n || g.c.replace(/^0+/, "") === n.replace(/^0+/, "")));
    if (hit.length) return hit;
    const pre = G.filter(g => nums.some(n => n.length >= 3 && g.c.indexOf(n) === 0));
    if (pre.length) return pre;
  }
  const W = words(s); if (!W.length) return [];
  return G.filter(g => { const nm = norm(g.nm); return W.every(v => v.some(x => nm.indexOf(x) >= 0)) });
}
// الجواب: {k: نوع، p: الفترة، t: عنوان، s: جملة، L: صفوف، by}
export function ask(U, text) {
  const s = norm(text); if (!U || !s) return { k: "none" };
  const pp = period(s), p = pp || "m", i = pi(p), pn = PER[i][1], byA = has(s, /(ريال|فلوس|مبلغ|قيمه|بالريال)/) ? "a" : "q";
  const tot = totals(U);
  if (/^(هلا|هلو|مرحبا|اهلا|السلام|سلام|هاي|صباح|مساء|hi|hello)( |$)/.test(s) && s.split(" ").length <= 4) return { k: "hi", p, t: "أهلاً بكم", s: "اسألني عن مبيعاتكم أو مخزونكم، مثلاً: «أكثر الأكواد مبيعاً هذا الأسبوع» أو «مبيعات 41006» أو «الراكد عندي»." };
  if (has(s, /(راكد|ركود|راكده|واقف|مابيتباع|ما يتباع|مايبيع|ما يبيع|ماتباع|ما تباع|بطي|بطيء|بطيئه|تكدس|مكدس)/)) {
    const L = staleList(U), B = slowList(U);
    return { k: "stale", p, t: "الراكد عندكم", L, B, s: L.length ? "الأصناف الراكدة (كود ولون): " + L.length + "، فيها " + pcs(L.reduce((t, g) => t + g.on, 0)) + ". وبطيئة الحركة: " + B.length + "." : "لا يوجد عندكم راكد الآن." };
  }
  if (has(s, /(سينفد|هيخلص|حيخلص|راح يخلص|قرب يخلص|قربت تخلص|يخلص قريب|قارب)/)) {
    const L = soonList(U); return { k: "soon", p, t: "سينفد خلال أسبوع", L, s: L.length ? cds(L.length) + " رصيدها يكفي أقل من 7 أيام." : "لا يوجد كود سينفد خلال أسبوع." };
  }
  if (has(s, /(نفد|نفذ|خلص|خلصان|خلصت|ناقص|نواقص|مش موجود|مو موجود|غير متوفر|مافي|ما في)/) && !findCodes(U, s).length) {
    const L = outList(U); return { k: "out", p, t: "نفد عندكم وما زال يُطلب", L, s: L.length ? "مقاسات رصيدها صفر وبيع منها آخر 30 يوماً: " + L.length + "." : "لا يوجد صنف نفد وما زال يُطلب." };
  }
  const worst = has(s, /(اقل|اضعف|اسوا|اسوء|اخر|الاضعف|الاقل)/), best = has(s, /(افضل|اكثر|اعلي|احسن|اقوي|الاكثر|الافضل|توب|top|الاعلي)/);
  if ((best || worst) && !findCodes(U, s.replace(/(افضل|اكثر|اعلي|احسن|اقوي|اقل|اضعف|اسوا|اسوء)/g, "")).length) {
    const L = rank(U, p, byA, worst ? -1 : 1, 10), w = worst ? "الأقل" : "الأكثر";
    return { k: "rank", p, by: byA, t: w + " مبيعاً " + pn + (byA === "a" ? " بالريال" : ""), L,
      s: L.length ? (worst ? "أضعف الأكواد التي عندكم منها رصيد " + pn + "." : "أول كود " + L[0].c + " (" + L[0].nm + "): " + pcs(L[0].q[i]) + " بـ " + sar(L[0].a[i]) + " " + pn + ".") : "لا توجد مبيعات " + pn + "." };
  }
  const C = findCodes(U, s);
  if (C.length) {
    const sq = C.reduce((t, g) => t + g.q[i], 0), sa = C.reduce((t, g) => t + g.a[i], 0), son = C.reduce((t, g) => t + Math.max(0, g.on), 0);
    C.sort((x, y) => y.q[i] - x.q[i] || y.on - x.on);
    const one = C.length === 1, who = one ? C[0].c + " (" + C[0].nm + ")" : cds(C.length);
    if (has(s, /(رصيد|عندي|عندنا|موجود|كم باقي|متبقي|باقي)/) && !has(s, /(مبيع|بعنا|بعت|باع|بيع)/)) return { k: "stock", p, t: "رصيد " + who, L: C, s: "رصيدكم من " + who + ": " + pcs(son) + "." };
    return { k: "item", p, t: "مبيعات " + who + " " + pn, L: C, s: "بعتم من " + who + " " + pn + ": " + pcs(sq) + " بـ " + sar(sa) + "، ورصيدكم الآن " + pcs(son) + "." };
  }
  if (words(s).length) return { k: "nf", p, t: "لم أجد هذا الصنف", s: "لم أجد عندكم صنفاً بهذا الاسم أو الكود. اكتب الكود أو جزءاً من اسم الصنف كما في الفاتورة." };
  if (has(s, /(مبيعات|مبيعاتي|بعنا|بعت|كم بيع|الدخل|الايراد|اجمالي|المبيع)/) || pp) {
    return { k: "total", p, t: "مبيعاتكم " + pn, s: "بعتم " + pn + " " + pcs(tot.q[i]) + " بـ " + sar(tot.a[i]) + ".", tot };
  }
  return { k: "none" };
}
