// 🧺 (v545) الصفحة الجديدة: «مهام اليوم» لموظف الفرع. الحساب في قسم (v545) بالأسفل، وفهم أسئلة ذيب كما كان.
// 🧺 (v470، 13 ديسمبر 2026، طلب محمد: «مخزوني» عند كل فرع = تحليل المخزون بقدر الفرع وحده + ذيب يفهم الأسئلة)
// المحرك النقي (بلا document، يتحمّل في node للاختبار). المصدر ملف الفرع stkpub/s{كوده} (يكتبه السيرفر من برنامج الربط كل ساعة):
//   {v:2, at, day, tx:1, amt, n:[أسماء], k:[[كود, رقم الاسم]], r:[[رقم الكود, لون, مقاس, رصيد, q0,q1,q7,q30,q90, a0,a1,a7,a30,a90, ls, lr, wl]]}
//   q = قطع (بعد المرتجع)، a = صفر دائماً من v500 (السيرفر يمسح الريال: لا مبالغ عند الفروع)، الفترات: اليوم · أمس · آخر 7 أيام · آخر 30 يوماً · آخر 90 يوماً (كلها حتى الآن)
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
  return { day: T(d.day), at: N(d.at), amt: d.amt === true, rows, way: unpackWay(d.w) };
}
// (v545) w = سندات خرجت للفرع ولم تُستلم في النظام: [[رقم السند، يوم الخروج، كود المُرسِل، [[كود, لون, مقاس, قطع]…]]…]. اختياري: السيرفر يضيفه لملف الفرع نفسه
function unpackWay(w) {
  return (Array.isArray(w) ? w : []).filter(s => Array.isArray(s) && Array.isArray(s[3])).map(s => {
    const rows = s[3].filter(Array.isArray).map(x => ({ c: T(x[0]), cl: T(x[1]), z: T(x[2]), q: N(x[3]) })).filter(x => x.c && x.q > 0);
    return { no: T(s[0]), day: T(s[1]), from: T(s[2]), rows, pcs: rows.reduce((t, x) => t + x.q, 0) };
  }).filter(s => s.rows.length);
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
// ———————————————— (v545، 23 ديسمبر 2026، طلب محمد: «موظفين الفروع مش خبراء… يديهم المعلومات جاهزة وهما ياخدوا القرارات») ————————————————
// كل قائمة هنا = قرار واحد يفهمه الموظف: اطلب · استلم · اعرض · تأكد أنه موجود.
// ما يُطلب يكفي 30 يوماً، ولا يقل عن أسبوعين بسرعة آخر أسبوع، وقطعتان على الأقل. ولو المستودع عنده القليل (5 قطع أو أقل لكل الفروع): قطعة واحدة، ولما نفد ويُباع منه قطعتان في الشهر فقط، والباقي في قائمة «few» يطلبه الفرع بنفسه
export const ORDER = { cover: 30, min: 2, few: 1, fewSold: 2 };
export const COMING_DAYS = 14, SLIP_OLD = 60;                // سند أقدم من 14 يوماً لا يُنتظر، ومن 60 يوماً معلّق في النظام ولا يظهر للفرع
export const DOUBT = { quiet: 7, sold: 8, on: 3, lost: 4 };  // كان يُباع (8 قطع آخر 90 يوماً) وتوقف 7 أيام أو أكثر، وكان المتوقع بيع 4 قطع فيها
const DAY = 864e5, up0 = n => n > 0 ? n : 0;
export const idOf = x => [x.c, x.cl, x.z].map(v => T(v).toUpperCase()).join("|");
// المقاسات بترتيبها على الرف: أرقام، ثم S M L
const LETTERS = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "4XL", "5XL"];
export function bySize(a, b) {
  const x = LETTERS.indexOf(T(a).toUpperCase()), y = LETTERS.indexOf(T(b).toUpperCase());
  if (x >= 0 || y >= 0) return x < 0 ? -1 : y < 0 ? 1 : x - y;
  return (parseFloat(a) || 0) - (parseFloat(b) || 0) || T(a).localeCompare(T(b));
}
export const daysAgo = (day, now) => Math.max(0, Math.floor(((now === undefined ? Date.now() : now) + 3 * 36e5) / DAY) - Math.floor(Date.parse(day + "T00:00:00Z") / DAY));
export const slips = (U, now) => U.way.map(s => Object.assign({ ago: daysAgo(s.day, now) }, s)).filter(s => s.ago <= SLIP_OLD).sort((x, y) => y.ago - x.ago || y.pcs - x.pcs);
// ما هو قادم لكل مقاس = الأكبر من السندات التي لم تُستلم والطلبات المفتوحة (الطلب نفسه يظهر في الاثنين بعد خروجه)
export function coming(U, asked, now) {
  const way = new Map(), out = new Map(asked || []);
  slips(U, now).filter(s => s.ago <= COMING_DAYS).forEach(s => s.rows.forEach(r => way.set(idOf(r), (way.get(idOf(r)) || 0) + r.q)));
  way.forEach((q, id) => out.set(id, Math.max(q, out.get(id) || 0)));
  return out;
}
/**
 * سرعة بيع كل مقاس في اليوم، بنفس طريقة حساب المستودع قدر ما في الملف: بيع اللون آخر 56 يوماً (من بيع 30 و90 يوماً) × نصيب المقاس.
 * الصنف الذي كل بيعه في آخر شهر (أو أسبوع) صنف جديد: يُقسم على أيامه لا على 56.
 * مقاس موجود لم يُبع منه شيء آخر 30 يوماً: بيعه القديم بين آخر بيع (ls) ويوم 90، فلا يُحسب منه إلا ما يقع داخل الـ 56 يوماً. (الذي نفد لا يُحاسب على أيام نفاده.)
 */
function speeds(U) {
  const colors = new Map(), codes = new Map(), s56 = r => up0(r.q[3] + (r.q[4] - r.q[3]) * (r.on <= 0 || r.q[3] > 0 || r.ls < 30 ? 26 / 60 : Math.max(0, 56 - r.ls) / (90 - r.ls)));
  for (const r of U.rows) {
    const k = r.c + "|" + r.cl, c = colors.get(k) || { s: 0, q: 0 }, g = codes.get(r.c) || [0, 0, 0];
    c.s += s56(r); c.q += up0(r.q[4]); colors.set(k, c);
    g[0] += r.q[2]; g[1] += r.q[3]; g[2] += r.q[4]; codes.set(r.c, g);
  }
  return r => {
    const c = colors.get(r.c + "|" + r.cl), g = codes.get(r.c);
    if (!c || c.s < 1 || r.q[4] <= 0) return 0;
    return c.s / (g[2] >= 20 && g[1] === g[2] ? g[0] === g[1] ? 14 : 30 : 56) * up0(r.q[4]) / c.q;
  };
}
/** ما ينقص الفرع: { order: يُطلب من المستودع، few: المستودع عنده القليل منه، wait: نفد ولا يتوفر في المستودع، asked: عدد مقاسات مطلوبة بالفعل } */
export function needs(U, asked, now) {
  const speed = speeds(U), due = coming(U, asked, now), order = [], few = [], wait = [], still = new Set(staleList(U).map(g => g.c + "|" + g.cl));
  let already = 0;
  for (const r of U.rows) {
    // ما بيع منه 10 قطع أو أكثر في 30 يوماً لا يُحسب أبطأ مما يراه الموظف مكتوباً أمامه
    const slow = speed(r), rate = slow > 0 && r.q[3] >= 10 ? Math.max(slow, r.q[3] / 30) : slow, on = up0(r.on), out = on === 0;
    if (!(rate * 30 >= 1 || (out && r.q[4] >= 3 && r.ls >= 0))) continue;
    const short = Math.max(ORDER.min, Math.ceil(rate * ORDER.cover), r.q[2] >= 5 ? r.q[2] * 2 : 0) - on, qty = short - (due.get(idOf(r)) || 0);
    if (short <= 0) continue;
    if (qty <= 0 || (asked && asked.get(idOf(r)) > 0)) { already++; continue }              // طُلب ولم يصل بعد: لا يُطلب مرة ثانية ولو كانت الكمية أقل
    const last = [[7, 2, 5], [30, 3, 1], [90, 4, 1]].filter(p => r.q[p[1]] >= p[2]).map(p => ({ days: p[0], sold: r.q[p[1]], pace: r.q[p[1]] / p[0] })).sort((x, y) => y.pace - x.pace)[0] || null, pace = Math.max(rate, last ? last.pace : 0);
    const scarce = r.wl === 1, ask = scarce ? out && rate * 30 >= ORDER.fewSold ? ORDER.few : 0 : qty;
    const need = { c: r.c, nm: r.nm, cl: r.cl, z: r.z, on, q: r.q, rate, wl: r.wl, out, due: due.get(idOf(r)) || 0, left: pace > 0 ? Math.floor(on / pace) : 0, last, qty: ask };
    if (ask > 0 && r.wl > 0) { if (!still.has(r.c + "|" + r.cl)) order.push(need) }          // لون راكد كله لا يُطلب منه مقاس وهو نفسه في «اعرضوا هذه الأصناف»
    else if (r.wl > 0) few.push(need); else if (out) wait.push(need);
  }
  const first = (x, y) => (y.out ? 1 : 0) - (x.out ? 1 : 0) || (x.out && y.out ? y.rate - x.rate : x.left - y.left || y.rate - x.rate);
  return { order: order.sort(first), few: few.sort(first), wait: wait.sort(first), asked: already };
}
/** أسطر المقاسات مجمّعة تحت صنفها ولونها، بترتيب أهم مقاس فيها */
export function byItem(list) {
  const groups = new Map();
  for (const x of list) { const k = x.c + "|" + x.cl; if (!groups.has(k)) groups.set(k, { c: x.c, nm: x.nm, cl: x.cl, rows: [] }); groups.get(k).rows.push(x) }
  const all = [...groups.values()]; all.forEach(g => g.rows.sort((x, y) => bySize(x.z, y.z)));
  return all;
}
const kindOf = nm => norm(nm).replace(/[a-z0-9-]+/g, " ").split(" ").filter(w => w.length > 1)[0] || "";
/** موسم النوع عند الفرع: بيعه آخر 30 يوماً مقارنة بمعدله في 90 يوماً (1 = كما هو، أقل = موسمه يهدأ). النعال شتاءً لا تُتَّهم بأنها غير معروضة */
function season(U) {
  const kinds = new Map();
  for (const r of U.rows) { const k = kindOf(r.nm), x = kinds.get(k) || [0, 0]; x[0] += up0(r.q[3]); x[1] += up0(r.q[4]); kinds.set(k, x) }
  return nm => { const x = kinds.get(kindOf(nm)); return !x || x[1] < 10 ? 1 : Math.min(1.5, x[0] * 3 / x[1]) };
}
/** موجود في النظام وكان يُباع ثم توقف فجأة: غالباً غير معروض أو غير موجود فعلاً. وما رصيده بالسالب */
export function doubts(U) {
  const list = [], now = season(U);
  for (const g of byColor(U)) {
    const minus = g.v.filter(r => r.on < 0);
    if (minus.length) { list.push({ key: g.c + "|" + g.cl, kind: "minus", c: g.c, nm: g.nm, cl: g.cl, on: g.on, ls: g.ls, v: minus, w: 1e6 - minus.reduce((t, r) => t + r.on, 0) }); continue }
    if (g.on < DOUBT.on || g.ls < DOUBT.quiet || g.ls > 60) continue;
    const sold = g.v.reduce((t, r) => t + (r.on > 0 ? up0(r.q[4]) : 0), 0);                    // بيع المقاسات الموجودة وحدها: لو المقاسات التي تُباع هي التي نفدت فالسبب معروف
    if (sold < DOUBT.sold) continue;
    const lost = sold / (90 - g.ls) * g.ls * Math.min(1, now(g.nm));
    if (lost >= DOUBT.lost) list.push({ key: g.c + "|" + g.cl, kind: "quiet", c: g.c, nm: g.nm, cl: g.cl, on: g.on, ls: g.ls, v: g.v, each: (90 - g.ls) / sold, w: lost });
  }
  return list.sort((x, y) => y.w - x.w);
}
/**
 * ما يُعرض: راكد لم يُبع 60 يوماً. الأولى: ما نوعه يُباع الآن (موسمه) ورصيده أكبر.
 * five = خمسة لليوم من خمسة أكواد (لون واحد من كل كود)، تتبدّل كل يوم، بلا كود عُرض قريباً (skip). keys = خمسة اليوم كما حُفظت على الجهاز، فلا تتغيّر مع تحديث الساعة.
 */
export function showList(U, dayNumber, keys, skip) {
  const doubt = new Set(doubts(U).map(g => g.c + "|" + g.cl)), now = season(U);
  const all = staleList(U).filter(g => !doubt.has(g.c + "|" + g.cl)).map(g => {
    const v = g.v.filter(r => r.on > 0).sort((x, y) => bySize(x.z, y.z)), on = v.reduce((t, r) => t + r.on, 0);
    return { key: g.c + "|" + g.cl, c: g.c, nm: g.nm, cl: g.cl, on, ls: g.ls, v, sizes: new Set(v.map(r => r.z)).size, w: on * (.2 + now(g.nm)) };
  }).sort((x, y) => y.w - x.w || (x.key < y.key ? -1 : 1));
  if (keys && keys.length) return { all, five: keys.map(k => all.find(g => g.key === k)).filter(Boolean) };
  const used = new Set(Object.keys(skip || {}).map(k => k.split("|")[0])), pool = [], five = [];
  for (const g of all) if (pool.length < 40 && !used.has(g.c)) { used.add(g.c); pool.push(g) }
  for (let i = 0; i < Math.min(5, pool.length); i++) five.push(pool[((dayNumber || 0) * 5 + i) % pool.length]);
  return { all, five };
}
/** خمسة اليوم للتأكد: السالب اثنان على الأكثر، فلا يملأ القائمة أياماً في فرع كثرت أرصدته السالبة */
export function checkFive(list, skip) {
  const L = list.filter(d => !skip || !skip[d.key]), quiet = L.filter(d => d.kind !== "minus"), minus = L.filter(d => d.kind === "minus").slice(0, Math.max(2, 5 - quiet.length));
  return minus.concat(quiet).slice(0, 5);
}
/** الأكثر طلباً عند الفرع آخر 7 أيام (أو 30 لو الأسبوع بلا بيع كافٍ)، ومعه مقاساته */
export function stars(U, n) {
  const p = totals(U).q[2] >= 10 ? 2 : 3;
  return { p, list: byCode(U).filter(g => g.q[p] > 0).sort((x, y) => y.q[p] - x.q[p] || y.q[4] - x.q[4]).slice(0, n || 5).map(g => {
    const sizes = new Map();
    g.v.forEach(r => { if (r.on <= 0 && r.q[4] <= 0) return; const z = sizes.get(r.z) || { z: r.z, on: 0, wl: 0 }; z.on += up0(r.on); z.wl = Math.max(z.wl, r.wl); sizes.set(r.z, z) });
    const v = [...sizes.values()].sort((x, y) => bySize(x.z, y.z));
    return { c: g.c, nm: g.nm, sold: g.q[p], on: g.v.reduce((t, r) => t + up0(r.on), 0), v, gone: v.filter(z => !z.on) };
  }) };
}
/** كيف كان أمس مقارنة بمتوسط يوم من آخر 30 يوماً: up أعلى · down أقل · same قريب منه. age = عمر الملف بالأيام: ملف أمس فيه مبيعات «أمس» في خانة يومه، وقد تكون ناقصة فلا تُقارن */
export function yesterday(U, age) {
  const q = totals(U).q, usual = q[3] / 30, rate = usual > 0 ? q[1] / usual - 1 : 0;
  if (age) return { q: age === 1 && q[0] > 0 ? q[0] : -1, usual: Math.round(usual), mood: "" };
  return { q: q[1], usual: Math.round(usual), mood: usual < 3 ? "" : rate >= .15 ? "up" : rate <= -.15 ? "down" : "same" };
}
/** صفحة الصنف: كل لون ومقاساته. state: have عندكم · ask ليس عندكم وفي المستودع · none غير متوفر */
export function itemOf(U, code) {
  const g = byCode(U).find(x => x.c === code); if (!g) return null;
  const colors = new Map();
  g.v.forEach(r => { if (!colors.has(r.cl)) colors.set(r.cl, []); colors.get(r.cl).push({ z: r.z, on: up0(r.on), wl: r.wl, state: r.on > 0 ? "have" : r.wl > 0 ? "ask" : "none" }) });
  const list = [...colors].map(([cl, v]) => ({ cl, on: v.reduce((t, x) => t + x.on, 0), v: v.sort((x, y) => bySize(x.z, y.z)) })).sort((x, y) => y.on - x.on);
  return { c: g.c, nm: g.nm, on: list.reduce((t, x) => t + x.on, 0), q: g.q, ls: g.ls, colors: list };
}
/** بديل لزبون لم يجد مقاسه: نفس الصنف بلون آخر، ثم صنف بنفس الاسم، ثم نفس النوع. الموجود عندكم فقط وبنفس المقاس، الأكثر مبيعاً أولاً */
export function instead(U, code, color, size, n) {
  const me = U.rows.find(r => r.c === code); if (!me) return [];
  const styleOf = nm => (/(رسمي|رياضي)/.exec(norm(nm)) || [])[1] || "";                       // من طلب حذاءً رسمياً لا يُعرض عليه رياضي
  const name = norm(me.nm), kind = kindOf(me.nm), style = styleOf(me.nm), z = T(size).toUpperCase(), best = new Map();
  for (const r of U.rows) {
    if (r.on <= 0 || T(r.z).toUpperCase() !== z) continue;
    let level = r.c === code ? r.cl === color ? 0 : 3 : name && norm(r.nm) === name ? 2 : kind && kindOf(r.nm) === kind ? 1 : 0;
    if (!level) continue;
    if (level === 1 && style && styleOf(r.nm)) { if (styleOf(r.nm) !== style) continue; level = 1.5 }
    const key = level === 3 ? r.c + "|" + r.cl : r.c, old = best.get(key), x = { c: r.c, nm: r.nm, cl: r.cl, z: r.z, on: r.on, level, sold: r.q[3] };
    if (!old || x.sold > old.sold || (x.sold === old.sold && x.on > old.on)) best.set(key, x);
  }
  return [...best.values()].sort((x, y) => y.level - x.level || y.sold - x.sold || y.on - x.on).slice(0, n || 4);
}
/** «حذاء رسمي 42» أو «شماغ مقاس 58»: المقاس بعد كلمة «مقاس» أو آخر كلمة، ولا بد أن يكون مقاساً عندكم */
export function splitSize(U, text) {
  const all = norm(text).split(" "), isWord = w => w === "مقاس" || w === "المقاس", at = all.findIndex(isWord), W = all.filter(w => !isWord(w));
  const fits = k => W.length > 1 && k >= 0 && k < W.length ? U.rows.find(r => r.z && norm(r.z) === W[k]) : null;
  const i = fits(at) ? at : W.length - 1, row = fits(i), rest = W.filter((w, k) => w && k !== i && !STOP.has(w)).join(" ");
  return row && rest ? { text: rest, size: row.z } : null;
}
/** نتائج البحث أثناء الكتابة: كود يبدأ بالمكتوب أو اسم فيه كل الكلمات. الموجود عندكم أولاً ثم الأكثر مبيعاً */
export function search(U, text, n) {
  const list = find(U, text, n); if (list.length) return list;
  const cut = splitSize(U, text); if (!cut) return [];
  return find(U, cut.text, 400).map(x => {
    const rows = U.rows.filter(r => r.c === x.c && T(r.z).toUpperCase() === T(cut.size).toUpperCase()); if (!rows.length) return null;
    const best = rows.slice().sort((a, b) => b.on - a.on)[0];
    return Object.assign({}, x, { on: rows.reduce((t, r) => t + up0(r.on), 0), sold: rows.reduce((t, r) => t + r.q[3], 0), z: cut.size, cl: best.cl });
  }).filter(Boolean).sort((x, y) => (y.on > 0) - (x.on > 0) || y.sold - x.sold || y.on - x.on).slice(0, n || 8);
}
function find(U, text, n) {
  const q = norm(text); if (q.length < 2) return [];
  const digits = /^\d+$/.test(q), W = q.split(" "), bare = w => w.replace(/^ال/, "");
  return byCode(U).filter(g => digits ? g.c.toLowerCase().indexOf(q) === 0 || g.c.replace(/^0+/, "").indexOf(q.replace(/^0+/, "") || "·") === 0 : W.every(w => { const nm = " " + norm(g.nm) + " " + g.c.toLowerCase(), b = bare(w); return nm.indexOf(b) >= 0 || (ONE[b] && nm.indexOf(ONE[b]) >= 0) }))
    .map(g => ({ c: g.c, nm: g.nm, on: g.v.reduce((t, r) => t + up0(r.on), 0), sold: g.q[3] })).sort((x, y) => (y.on > 0) - (x.on > 0) || y.sold - x.sold || y.on - x.on).slice(0, n || 8);
}
// أيام الكفاية لكود (بمعدّل آخر 30 يوماً)
// العدد مع المعدود بالفصحى: قطعة واحدة، قطعتان، 3–10 قطع، 11+ قطعة
export const pcs = n => { n = Math.round(+n || 0); const a = Math.abs(n), f = x => x.toLocaleString("en-US"); return a === 1 ? (n < 0 ? "−" : "") + "قطعة واحدة" : a === 2 ? (n < 0 ? "−" : "") + "قطعتان" : a >= 3 && a <= 10 ? f(n) + " قطع" : f(n) + " قطعة" };
/** بعد «بعتم»: قطعتين */
export const pcsA = n => pcs(n).replace("قطعتان", "قطعتين");
export const cds = n => n === 1 ? "كود واحد" : n === 2 ? "كودان" : n >= 3 && n <= 10 ? n + " أكواد" : n.toLocaleString("en-US") + " كوداً";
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
const STOP = new Set("نطلب اطلب محتاجين محتاج نحتاج يلزمنا ينقصنا ناقصنا شي شيء حاجه ينباع بيتباع بتتباع يتباع الفرع فرعنا رصيدنا مبيعا مبيعاتنا يوما هل مقاس المقاس ريال بالريال الريال فلوس مبلغ المبلغ قيمه بالقيمه مبيعات مبيعاتي مبيع مبيعه مبيعها بيع بعنا بعت بعناه بعتو باع باعت يبيع تبيع بيعنا كم قديش اد ايش ايه وش شو ما ماذا هل كام عدد كميه الكميه رصيد رصيدي عندي عندنا عندكم في من عن الي الى على علي و او مع هذا هذه ده دي دا اللي الذي التي الصنف صنف اصناف الاصناف كود الكود اكواد الاكواد قطعه قطع حبه حبات بالريال ريال فلوس مبلغ قيمه اليوم النهارده امس امبارح الاسبوع اسبوع الشهر شهر شهور اشهر ثلاث تلات 3 ايام يوم اخر الماضي الماضيه هاد هاذا لو سمحت ممكن عايز ابي ابغى اعرف قولي ورني وريني اعرض عرض".split(" "));
// الجمع الشائع ← الاسم كما في الأصناف
const ONE = { احذيه: "حذاء", جزم: "حذاء", عطور: "عطر", جوارب: "شراب", شرابات: "شراب", شمغ: "شماغ", اشمغه: "شماغ", سراويل: "سروال", غتر: "غتره" };
// كلمات بحث من السؤال (بعد حذف كلمات السؤال والفترات)، وكل كلمة بصيغها (بلا «ال»، بلا جمع)
export function words(s) {
  return norm(s).split(" ").filter(w => w && !STOP.has(w) && !/^\d+$/.test(w) && w.length >= 2).map(w => {
    const b = w.replace(/^(وال|بال|لل|فال|ال)/, ""), v = new Set([w, b]);
    [/ات$/, /ين$/, /ون$/, /ه$/, /ي$/].forEach(re => { if (re.test(b) && b.length > 3) v.add(b.replace(re, "")) });
    if (ONE[b]) v.add(ONE[b]);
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
  const L = G.filter(g => { const nm = norm(g.nm); return W.every(v => v.some(x => nm.indexOf(x) >= 0)) });
  const num = nums.filter(n => n.length >= 3), exact = num.length ? L.filter(g => num.some(n => norm(g.nm).indexOf(n) >= 0)) : [];     // «عطر 1998»: الرقم جزء من الاسم
  return exact.length ? exact : L;
}
// الجواب: {k: نوع، p: الفترة، t: عنوان، s: جملة، L: صفوف، by}
export function ask(U, text) {
  const s = norm(text); if (!U || !s) return { k: "none" };
  const pp = period(s), p = pp || "m", i = pi(p), pn = PER[i][1], byA = "q";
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
  const worst = has(s, /(اقل|اضعف|اسوا|اسوء|الاضعف|الاقل)/), best = has(s, /(افضل|اكثر|اكتر|اعلي|احسن|اقوي|الاكثر|الافضل|توب|top|الاعلي)/);
  // بلا كلمات الترتيب: «أكثر شماغ مبيعاً» = الترتيب داخل الشمغ وحدها
  const plain = s.replace(/(^|\s)(ال)?(افضل|اكثر|اكتر|اعلي|احسن|اقوي|اقل|اضعف|اسوا|اسوء)(?=\s|$)/g, " ").replace(/\s+/g, " ").trim(), named = findCodes(U, plain);
  if ((best || worst) && (named.length > 1 || !words(plain).length)) {
    const only = new Set(named.map(g => g.c)), L = rank(named.length ? { rows: U.rows.filter(r => only.has(r.c)) } : U, p, byA, worst ? -1 : 1, 10), w = worst ? "الأقل" : "الأكثر";
    return { k: "rank", p, by: byA, t: w + " مبيعاً " + pn, L,
      s: L.length ? (worst ? "أضعف الأكواد التي عندكم منها رصيد " + pn + "." : "أول كود " + L[0].c + " (" + L[0].nm + "): " + pcs(L[0].q[i]) + " " + pn + ".") : "لا توجد مبيعات " + pn + "." };
  }
  const C = named;
  if (C.length) {
    const sq = C.reduce((t, g) => t + g.q[i], 0), son = C.reduce((t, g) => t + Math.max(0, g.on), 0);
    C.sort((x, y) => y.q[i] - x.q[i] || y.on - x.on);
    const one = C.length === 1, who = one ? C[0].c + " (" + C[0].nm + ")" : cds(C.length);
    if (has(s, /(رصيد|عندي|عندنا|موجود|كم باقي|متبقي|باقي)/) && !has(s, /(مبيع|بعنا|بعت|باع|بيع)/)) return { k: "stock", p, t: "رصيد " + who, L: C, s: "رصيدكم من " + who + ": " + pcs(son) + "." };
    return { k: "item", p, t: "مبيعات " + who + " " + pn, L: C, s: "بعتم من " + who + " " + pn + ": " + pcs(sq) + "، ورصيدكم الآن " + pcs(son) + "." };
  }
  if (has(s, /\s(نطلب|اطلب|محتاجين|محتاج|نحتاج|يلزمنا|ينقصنا|ناقصنا)\s/)) return { k: "out", p, t: "ما ينقصكم", L: outList(U), s: "" };
  if (words(plain).length) return { k: "nf", p, t: "لم أجد هذا الصنف", s: "لم أجد عندكم صنفاً بهذا الاسم أو الكود. اكتب الكود أو جزءاً من اسم الصنف كما في الفاتورة." };
  if (has(s, /(مبيعات|مبيعاتي|بعنا|بعت|كم بيع|الدخل|الايراد|اجمالي|المبيع)/) || pp) {
    return { k: "total", p, t: "مبيعاتكم " + pn, s: "بعتم " + pn + " " + pcs(tot.q[i]) + ".", tot };
  }
  return { k: "none" };
}
