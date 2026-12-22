// 🧾 (v494، 16 ديسمبر 2026) «فواتير الفروع»: الحساب النقي (بلا صفحة، يتحمّل في node للاختبار). الواجهة في ivl.js.
// الرد من برنامج الربط (ivl/{id}.r): {n, cut, sp:[البائعون], b:{فرع:[بيع، مرتجع، استبدال، قطع بيع، قطع مرتجع، مبلغ بيع، مبلغ مرتجع، زائد مجزّأ]},
//   d:[[رقم، "YYYY-MM-DD HH:MI"، فرع، نوع 1|2|3، قطع بيع، قطع مرتجع، إجمالي|null، بائع|-1، مجموعة تجزئة|0]]}
// المسابقة (قرار محمد 16 ديسمبر): العدد = فواتير البيع − فواتير المرتجع (الاستبدال لا يُحسب)، والفواتير المجزّأة الزائدة تُطرح لو «استبعد المجزّأة» مفعّل.
export const N = v => { const n = Number(v); return Number.isFinite(n) ? n : 0 };
export const TYPES = { 1: "فاتورة بيع", 2: "فاتورة مرتجع", 3: "فاتورة استبدال" };
// الشيت اللي بعته محمد (16 ديسمبر): 4 مجموعات بالجائزة، من 6 المغرب إلى 11:30 بالليل
export const DEF_GROUPS = [
  { n: "مجموعة 1", pr: 350, b: ["003", "019", "009", "004"] },
  { n: "مجموعة 2", pr: 250, b: ["017", "010", "028", "005", "021", "031", "033"] },
  { n: "مجموعة 3", pr: 200, b: ["006", "008", "011", "024", "022", "023", "014", "007", "012", "029", "027", "030"] },
  { n: "مجموعة 4", pr: 150, b: ["002", "032", "034"] }];
export const DEF_COMP = { nm: "تحدي عدد الفواتير", h1: "18:00", h2: "23:30" };
const p2 = n => String(n).padStart(2, "0");
export const ymd = t => { const d = new Date(t); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) };
export const okDay = s => /^20\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(String(s || ""));
export const okHm = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(s || ""));
export const spanDays = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);
// 🏷 (v516) أكواد المسابقة: «41007، 41009» ← "41007,41009" (حتى 10، أرقام وحروف إنجليزية). فارغ = "". خطأ = نص عربي
export function codesOf(v) {
  const s = String(v == null ? "" : v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).toUpperCase();
  const L = [...new Set(s.split(/[\s,،;]+/).filter(Boolean))];
  if (!L.length) return "";
  if (L.length > 10) return "الحد 10 أكواد";
  if (!L.every(c => /^[0-9A-Z]{1,20}$/.test(c))) return "الكود أرقام أو حروف إنجليزية فقط";
  return L.join(",");
}
// الطلب كما يُكتب في ivl/{id} (بلا by/at/st). خطأ = نص عربي
export function reqOf(o) {
  const brs = [...new Set((o.brs || []).map(String).filter(b => /^\d{3}$/.test(b)))].sort();
  if (!o.all && !brs.length) return "اختر فرعاً واحداً على الأقل";
  if (!o.all && brs.length > 40) return "الحد 40 فرعاً، أو اختر «كل الفروع»";
  if (!okDay(o.d1) || !okDay(o.d2)) return "اختر التاريخ";
  if (o.d1 > o.d2) return "تاريخ البداية بعد تاريخ النهاية";
  if (spanDays(o.d1, o.d2) > 30) return "الحد 31 يوماً في الطلب الواحد";
  const h1 = o.h1 || "", h2 = o.h2 || "";
  if ((h1 || h2) && !(okHm(h1) && okHm(h2))) return "اكتب الساعتين معاً أو اتركهما فارغتين";
  if (h1 && h1 === h2) return "ساعة البداية هي ساعة النهاية";
  const cd = codesOf(o.cd); if (/[^0-9A-Z,]/.test(cd)) return cd;
  const q = { br: o.all ? "*" : brs.join(","), d1: o.d1, d2: o.d2, h1, h2 }; if (cd) q.cd = cd;
  return q;
}
export const rowOf = r => ({ no: String(r[0]), dt: String(r[1]), br: String(r[2]), t: r[3], sq: N(r[4]), rq: N(r[5]), tot: r[6] == null ? null : N(r[6]), sp: r[7], g: N(r[8]) });
// الفلترة على القائمة (لا تحتاج طلباً جديداً): النوع (a كل | s بيع | r مرتجع | x استبدال | g مجزّأة) + بحث برقم الفاتورة أو البائع + فرع
export function filterRows(R, f) {
  const sp = R.sp || [], q = String(f.q || "").trim().toLowerCase(), t = f.t || "a", br = f.br || "";
  return (R.d || []).map(rowOf).filter(x => (t === "a" || (t === "s" && x.t === 1) || (t === "r" && x.t === 2) || (t === "x" && x.t === 3) || (t === "g" && x.g > 0))
    && (!br || x.br === br) && (!q || x.no.includes(q) || String(sp[x.sp] || "").toLowerCase().includes(q)));
}
// ملخص لكل فرع (من b، فيعمل حتى لو القائمة اتقصّت) + الإجمالي
export function summary(R) {
  const L = Object.keys(R.b || {}).sort().map(br => { const x = R.b[br].map(N); return { br, s: x[0], r: x[1], x: x[2], sq: x[3], rq: x[4], sa: x[5], ra: x[6], g: x[7], net: x[0] - x[1] } });
  const T = L.reduce((a, z) => { ["s", "r", "x", "sq", "rq", "sa", "ra", "g", "net"].forEach(k => { a[k] += z[k] }); return a }, { s: 0, r: 0, x: 0, sq: 0, rq: 0, sa: 0, ra: 0, g: 0, net: 0 });
  T.sa = Math.round(T.sa * 100) / 100; T.ra = Math.round(T.ra * 100) / 100;
  return { L, T };
}
// المسابقة: لكل مجموعة ترتيب فروعها بالعدد (البيع − المرتجع − المجزّأ الزائد لو xs). التعادل = نفس المركز، والأعلى مبلغ بيع أولاً للعرض فقط.
export function board(R, groups, xs, mode) {
  const Q = mode === "q";
  // 🏷 (v540، طلب محمد) t5 = أكبر عدد قطع من كود المسابقة في فاتورة واحدة لكل فرع (ولو قطعة)، والفوز من 5. iv = فواتير الفرع [رقم، قطع] الأكبر أولاً
  const T5 = mode === "t5", iv = {};
  if (T5) { for (const r of (R && R.d) || []) { const x = rowOf(r), n = x.sq - x.rq; if (x.t !== 2 && n > 0) (iv[x.br] || (iv[x.br] = [])).push([x.no, n]) } for (const k in iv) iv[k].sort((p, q) => q[1] - p[1]) }// (v494c) المعيار: q = القطع (البيع − المرتجع)، غير كده = عدد الفواتير
  const b = (R && R.b) || {};
  // 🛍 (v531، طلب محمد 21 ديسمبر) m3 = عدد الفواتير اللي فيها 3 قطع أو أكتر (القطع الصافية: البيع − المرتجع، أي صنف) من قائمة الفواتير
  const M3 = mode === "m3", m3 = {};
  if (M3) for (const r of (R && R.d) || []) { const x = rowOf(r); if (x.t !== 2 && x.sq - x.rq >= 3) m3[x.br] = (m3[x.br] || 0) + 1 }
  // 🏷 (v538، طلب محمد 22 ديسمبر) مع أكواد المسابقة: k5p = قطع الكود في الفواتير اللي فيها 5 قطع منه أو أكتر، k5n = عدد الفواتير دي (الصافي داخل الفاتورة: البيع − المرتجع)
  const K5 = mode === "k5p" || mode === "k5n", k5 = {};
  if (K5) for (const r of (R && R.d) || []) { const x = rowOf(r), n = x.sq - x.rq; if (x.t !== 2 && n >= 5) { const z = k5[x.br] || (k5[x.br] = [0, 0]); z[0] += n; z[1]++ } }
  return (groups || []).map(G => {
    const L = (G.b || []).map(br => { const x = (b[br] || [0, 0, 0, 0, 0, 0, 0, 0]).map(N), kp = (k5[br] || [0, 0])[0], kn = (k5[br] || [0, 0])[1], ivs = iv[br] || [], sc = T5 ? (ivs.length ? ivs[0][1] : 0) : K5 ? (mode === "k5p" ? kp : kn) : M3 ? (m3[br] || 0) : Q ? x[3] - x[4] : x[0] - x[1] - (xs ? x[7] : 0); return { br, s: x[0], r: x[1], x: x[2], g: x[7], sq: x[3], rq: x[4], sa: x[5], sc, kp, kn, iv: ivs } })
      .sort((p, q) => q.sc - p.sc || q.sa - p.sa || (p.br < q.br ? -1 : 1));
    let rk = 0, last = null; L.forEach((z, i) => { if (z.sc !== last) { rk = i + 1; last = z.sc } z.rk = rk });
    const top = L.length && L[0].sc >= (T5 ? 5 : 1) ? L.filter(z => z.rk === 1) : [];
    return { n: G.n, pr: G.pr == null ? null : N(G.pr), L, top, gap: L.length > 1 && top.length === 1 ? L[0].sc - L[1].sc : 0 };
  });
}
// إعداد المسابقة كما يُحفظ في ivlc/main (بلا by/at). خطأ = نص عربي
export function compOf(o) {
  const nm = String(o.nm || "").trim().slice(0, 60);
  if (!nm) return "اكتب اسم المسابقة";
  if (!okDay(o.d)) return "اختر يوم المسابقة";
  if (!okHm(o.h1) || !okHm(o.h2) || o.h1 === o.h2) return "اكتب وقت البداية والنهاية";
  const g = (o.g || []).map(G => ({ n: String(G.n || "").trim().slice(0, 40), pr: G.pr === "" || G.pr == null ? null : N(G.pr), b: [...new Set((G.b || []).map(String).filter(x => /^\d{3}$/.test(x)))] }))
    .filter(G => G.n && G.b.length);
  if (!g.length) return "أضف مجموعة واحدة على الأقل فيها فرع";
  if (g.length > 8) return "الحد 8 مجموعات";
  if (g.some(G => G.b.length > 40)) return "الحد 40 فرعاً في المجموعة";
  const seen = new Set(); for (const G of g) for (const x of G.b) { if (seen.has(x)) return "الفرع " + x + " في أكثر من مجموعة"; seen.add(x) }
  if (g.some(G => G.pr != null && !(G.pr >= 0 && G.pr <= 1e6))) return "الجائزة رقم من 0 إلى مليون";
  const cd = codesOf(o.cd); if (/[^0-9A-Z,]/.test(cd)) return cd;
  const r = { nm, d: o.d, h1: o.h1, h2: o.h2, g: g.map(G => G.pr == null ? { n: G.n, b: G.b } : G) }; if (cd) r.cd = cd;
  return r;
}
// حالة المسابقة الآن: "pre" لم تبدأ · "on" جارية · "end" انتهت (بتوقيت الجهاز)
export function compState(c, now) {
  if (!c) return "";
  const d = ymd(now), t = new Date(now), hm = p2(t.getHours()) + ":" + p2(t.getMinutes()), wrap = c.h2 < c.h1;
  if (d < c.d) return "pre";
  if (!wrap) { if (d > c.d) return "end"; return hm < c.h1 ? "pre" : hm > c.h2 ? "end" : "on" }
  const nx = ymd(Date.parse(c.d + "T12:00:00") + 864e5);
  if (d === c.d) return hm < c.h1 ? "pre" : "on";
  if (d === nx) return hm <= c.h2 ? "on" : "end";
  return "end";
}
