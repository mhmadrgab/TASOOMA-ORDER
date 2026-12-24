// 🧪 (v557، 24 ديسمبر 2026، طلب محمد: «عايز محاكي للكل») البيانات التجريبية لأقسام اللوحة والسائق، فوق بيانات الفرع (brsim-data.js).
// كلها مخترعة هنا: لا اسم ولا كود ولا سعر ولا رقم حقيقي، ولا تُقرأ من قاعدة البيانات ولا تُكتب فيها. التواريخ محسوبة من وقت الفتح.
import { seed, PEOPLE as P, DRV, ITEMS, pic, dayOf } from "./brsim-data.js";
import { compress } from "./inv-pack.js";
const D = 864e5, H = 36e5, p2 = v => String(v).padStart(2, "0");
export const BEMP = { e: "500000009@emp.tasooma.app", n: "ماجد علي" }, XTOK = "simext0000000000000000000000000000000001";
// الحسابات التي يختارها شريط المحاكي (brsimadm.js): المفتاح ← الصفحة والهوية. أسماء الصلاحيات من جدول الصلاحيات (staff.js)
const A = (w, job, d, s) => ({ pg: "admin", me: w.e, w, job, d, s });
export const ACC = {
  br: { pg: "index" }, be: { pg: "admin", me: BEMP.e, w: BEMP, job: "بائع", s: {} },
  co: A(P.adm, "مالك النظام", "", { admin: true, co: true }), wh: A(P.wh, "مدير المستودع", "", { admin: true }), v: A(P.vw, "متابع", "", { v: true }),
  req: A(P.req, "مسؤول الطلبات", "المستودع والطلبات", { p: { req: true, rcv: true }, lv: "m" }), fl: A(P.fl, "مسؤول السيارات", "المستودع والطلبات", { p: { fl: true }, lv: "e" }),
  acc: A(P.acc, "محاسب الفروع", "المالية والعهدة", { p: { cus: true, ce: true, dc: true, gift: true }, lv: "e", cw: true }), fin: A(P.fin, "المدير المالي", "المالية والعهدة", { p: { hf: true, mf: true, sv: true }, lv: "m" }),
  card: A(P.card, "مشتريات عامة", "المالية والعهدة", { p: {}, lv: "e" }), sup: A(P.sup, "مشرف الفروع", "الموارد البشرية", { p: { hs: true, ev: true, pn: true, tg: true, tv: true }, lv: "e", cw: true }),
  hr: A(P.hr, "الموارد البشرية", "الموارد البشرية", { p: { hr: true, hv: true }, lv: "m" }), gm: A(P.gm, "مدير التسويق", "التسويق", { p: { gm: true }, lv: "m" }), mk: A(P.mkt, "مصمم", "التسويق", { p: { mk: true }, lv: "e" }),
  pur: A(P.pur, "مسؤول المشتريات", "المشتريات", { p: { po: true, rcv: true }, lv: "e" }), eng: A(P.eng, "مهندس الصيانة", "الصيانة", { p: { mt: true }, lv: "e", cw: true }),
  cs: A(P.cs, "خدمة العملاء", "خدمة العملاء", { p: { cs: true }, lv: "e", cw: true }), stk: A(P.stk, "محلل المخزون", "المستودع والطلبات", { p: { stk: true, sal: true }, lv: "e" }),
  drv: { pg: "driver", me: DRV.drv }, ext: { pg: "ext", me: XTOK }
};
const iban = n => { const b = "99" + String(n).padStart(18, "0"), r = b + "281000"; let m = 0; for (let i = 0; i < r.length; i++) m = (m * 10 + +r[i]) % 97; return "SA" + p2(98 - m) + b };// بنك غير موجود (99) برقم تحقق سليم
const who = w => ({ e: w.e, n: w.n }), rows = l => l.map(a => ({ k: a[0], c: a[1], z: a[2], q: a[3], n: "" }));
const sums = r => ({ rows: r, codes: new Set(r.map(x => x.k)).size, pcs: r.reduce((a, x) => a + x.q, 0) });
const add = (S, p, d) => { if (!S[p]) S[p] = d };

/** فرع إضافي في نفس العالم: نفس بيانات seed بمعرّفات وأرقام مستندات مختلفة. لا يلمس مستنداً موجوداً */
export function addBranch(S, code, BRS, n) {
  const raw = JSON.stringify(seed(code, BRS)).replace(/\bsim([A-Za-z]+\d*)\b/g, (m, x) => /^(Event|Ann1|Car\d|m\d+)$/.test(x) ? m : "sim" + x + "b" + code)
    .replace(/"(ORD|GFT|SMP|UNF|MNT)\/(\d{5})"/g, (m, k, d) => '"' + k + "/" + String(+d + 1000 * n).padStart(5, "0") + '"');
  const o = JSON.parse(raw), g = S["geo/main"], l = S["live/" + DRV.drv];
  Object.keys(o).forEach(p => add(S, p, o[p]));
  if (g && g.br && !g.br[code]) g.br[code] = { lat: 24.7136 + n * .03, lng: 46.6753 - n * .04, n: 3, avg: 15 };
  if (l && l.b && l.b.indexOf(code) < 0) l.b.push(code);
  return S;
}
/** العالم كله: فرع مختار + فرعان آخران + كل أقسام اللوحة والسائقين */
export function world(code, BRS) {
  const L = (BRS || []).map(b => b.slice(0, 3)), oth = L.filter(c => c !== code), S = seed(code, BRS), more = [oth[1], oth[3]].filter(Boolean);
  more.forEach((c, i) => addBranch(S, c, BRS, i + 1)); office(S, [code].concat(more), BRS || [], L); return S;
}

function office(S, C, BRS, ALL) {
  const now = Date.now(), T = new Date(now), set = (p, d) => { S[p] = d }, day = n => dayOf(now - n * D), brn = c => BRS.find(b => b.slice(0, 3) === c) || c, by = (w, ago) => ({ e: w.e, n: w.n, at: now - ago });
  const ym = o => { const d = new Date(T.getFullYear(), T.getMonth() + o, 1); return d.getFullYear() + "-" + p2(d.getMonth() + 1) }; let z = 11; const rn = n => { z = (z * 9301 + 49297) % 233280; return Math.floor(z / 233280 * n) };
  // ---- الحسابات والأقسام ----
  Object.keys(ACC).forEach(k => { const a = ACC[k]; if (!a.w) return; const s = Object.assign({ name: a.w.n, enabled: true, p: {}, t: a.job }, a.s); if (a.d) s.d = a.d; if (k === "be") { s.br = C[0]; s.emp = "simE2" } set("staff/" + a.me, s);
    if (k !== "v") set("whdir/" + a.me, Object.assign({ n: a.w.n, r: s.co ? "owner" : s.admin ? "admin" : k === "req" ? "req" : k === "gm" ? "gm" : "staff" }, s.admin || s.cw || k === "req" ? { w: true } : {}, s.co ? { vf: true } : {}, k === "hr" ? { d: "hr" } : k === "gm" || k === "mk" ? { d: "mk" } : k === "be" ? { d: "be", br: C[0] } : {})) });
  ALL.forEach(c => add(S, "branches/" + c, { enabled: true }));
  // ---- السيارات والسائقون والرحلات ----
  const CAR = [[DRV.car, DRV.carn, "SIM 1001", 52300, 48000], ["simCar2", "سيارة 2", "SIM 1002", 87650, 78100], ["simCar3", "سيارة 3", "SIM 1003", 31020, 29500]];
  CAR.forEach((c, i) => set("cars/" + c[0], { name: c[1], plate: c[2], oilEvery: 10000, oilLast: c[4], insExp: day(-200 + i * 95), licExp: day(-300 + i * 140), active: true }));
  set("drivers/" + DRV.drv, { name: DRV.drvn, phone: "0500000010", enabled: true, gps: 1 }); set("drivers/drv2", { name: "سائق تجريبي ثانٍ", phone: "0500000011", enabled: true, gps: 1 }); set("ddir/drv2", { n: "سائق تجريبي ثانٍ" });
  const reqs = Object.keys(S).filter(p => p.indexOf("requests/") === 0), stop = (p, x) => { const r = S[p]; return Object.assign({ rid: p.slice(9), no: r.no, brn: r.brn, pcs: r.pcs }, r.tr ? { fr: r.tr.fr, frn: r.tr.frn } : {}, x || {}) };
  const go = reqs.filter(p => S[p].st === "go"), last = go.length > 2 ? go.pop() : null, start = now - 25 * 6e4;
  go.forEach(p => { S[p].asg = DRV }); set("trips/simTrip1", { drv: DRV.drv, drvn: DRV.drvn, car: DRV.car, carn: DRV.carn, st: "active", start, odo0: 52260, stops: go.map(p => stop(p, { eta: now + 22 * 6e4 })), loc: { lat: 24.742, lng: 46.655, ts: now } });
  if (last) { const X = { drv: "xsimext0000", drvn: "🚐 سائق خارجي", car: "ext", carn: "عربية خارجية SIM 2001" }; S[last].asg = X; set("trips/simTripX", Object.assign({}, X, { st: "active", start, odo0: 0, stops: [stop(last)], ext: { t: "rent", n: "سائق خارجي", tok: XTOK, by: who(P.fl), plate: "SIM 2001", cost: 150, ph: "0500000012" } })) }
  const prep = reqs.filter(p => S[p].st === "prep" && !S[p].tr); prep.slice(0, 2).forEach(p => { S[p].asg = { drv: DRV.drv, drvn: DRV.drvn }; S[p].pdn = now - H });
  reqs.filter(p => S[p].st === "recv").forEach((p, i) => { const r = S[p], s0 = r.dlv - 50 * 6e4; r.asg = i % 2 ? { drv: "drv2", drvn: "سائق تجريبي ثانٍ", car: "simCar2", carn: "سيارة 2" } : DRV; set("trips/simTripD" + i, { drv: r.asg.drv, drvn: r.asg.drvn, car: r.asg.car, carn: r.asg.carn, st: "done", start: s0, end: r.dlv + 3e6, odo0: 51000 + i * 120, odo1: 51060 + i * 120, stops: [stop(p, { arr: r.dlv, rcvr: "سالم" })] }) });
  [[DRV, 3, 40, 92], [DRV, 11, 38, 88], [{ drv: "drv2", drvn: "سائق تجريبي ثانٍ", car: "simCar2", carn: "سيارة 2" }, 5, 52, 121]].forEach((f, i) => set("fuel/simFuel" + i, Object.assign({}, f[0], { ts: now - f[1] * D, dt: day(f[1]), liters: f[2], cost: f[3], odo: 52000 - f[1] * 60, full: true })));
  set("oil/simOil1", { drv: "drv2", drvn: "سائق تجريبي ثانٍ", car: "simCar2", carn: "سيارة 2", odo: 87600, dt: day(1), cost: 140, img: 1, ts: now - D, st: "pend" }); set("oilimg/simOil1", { img: pic("OIL") });
  const er = (id, no, st, x) => set("errands/" + id, Object.assign({ no, brn: "مورد تجريبي", note: "استلام كراتين تغليف", ct: "0500000013", st, asg: { drv: DRV.drv, drvn: DRV.drvn }, by: who(P.fl), ts: now - 5 * H, upd: now - 2 * H }, x || {}));
  er("simErr1", "M-0001", "prep"); er("simErr2", "M-0002", "done", { brn: "المطبعة التجريبية", note: "استلام أكياس", dep: now - 30 * H, dlv: now - 29 * H, ts: now - 32 * H, pod: { name: "عامل الاستلام", at: now - 29 * H } });
  set("places/main", { l: [{ n: "مورد تجريبي", lat: 24.69, lng: 46.72 }, { n: "المطبعة التجريبية", lat: 24.65, lng: 46.7 }], at: now - 9 * D, by: P.fl.e });
  // ---- العمال والنظافة ----
  const W = ["عامل تجريبي 1", "عامل تجريبي 2", "عامل تجريبي 3", "عامل تجريبي 4"].map((n, i) => { set("workers/simW" + i, { name: n, active: true, ts: now - (60 + i) * D, cl: true }); return "simW" + i });
  set("wrate/" + ym(0), { stars: { simW0: 5, simW1: 4, simW2: 4 } }); reqs.forEach((p, i) => { const r = S[p]; if (!r.tr && r.st !== "new") r.prep = { by: [W[i % 4], W[(i + 1) % 4]], at: r.ts + 3 * H } });
  set("cleancfg/main", { days: [6, 0, 1, 2, 3, 4], since: day(35) }); for (let i = 1; i < 12; i++) set("clean/" + day(i), { d: day(i), as: [W[i % 4], W[(i + 1) % 4]], ws: [W[i % 4], W[(i + 1) % 4]], st: i === 4 ? "miss" : "done", r: i === 4 ? 1 : 3 + rn(3), by: P.wh.e, at: now - i * D });
  // ---- عهدة المستودع ----
  const led = (id, type, amt, cat, ago, x) => set("ledger/" + id, Object.assign({ br: "WH", type, amt, cat, dt: day(ago), st: "approved", ts: now - ago * D, note: "" }, x || {}));
  led("simL1", "in", 5000, "عهدة", 18); led("simL2", "exp", 420, "محروقات", 12, { note: "تعبئة سيارة 1", inv: "F-1", car: DRV.car, carn: DRV.carn }); led("simL3", "exp", 260, "مستلزمات ضيافة ونظافة", 7, { inv: "F-2" }); led("simL4", "exp", 900, "إيجار عمال", 3, { note: "تحميل حاوية" });
  set("settlements/simSt1", { br: "WH", no: "C-SIM-1", from: day(50), to: day(19), opening: 0, ins: 4000, exps: 3650, bal: 350, ids: [], st: "approved", ts: now - 19 * D });
  // ---- أوامر الشراء ----
  const ST = ["new", "sent", "conf", "prod", "ready", "ship", "port", "cust", "out", "pre", "wh"], sup = [["simSup1", "مورد تجريبي أ", "tr"], ["simSup2", "مورد تجريبي ب", "cn"], ["simSup3", "مورد تجريبي ج", "it"]];
  sup.forEach(s => set("posup/" + s[0], { n: s[1], cty: s[2], ph: "0000000", ct: "مسؤول المبيعات", note: "", by: who(P.pur), ts: now - 200 * D }));
  const IT = [[["T101", "أسود", "42", 60], ["T101", "أسود", "43", 60], ["T101", "بني", "42", 40]], [["T201", "أحمر", "58", 200], ["T201", "أبيض", "58", 150]], [["T301", "بيج", "56", 80], ["T301", "كحلي", "58", 80]], [["T501", "أسود", "L", 90], ["T502", "أسود", "OS", 120]]];
  const po = (id, n, s, st, ago, x) => { const i = ST.indexOf(st), a = sup[s], it = IT[n % 4].map(r => ({ c: r[0], cl: r[1], z: r[2], q: r[3], n: (ITEMS.find(y => y[0] === r[0]) || [])[1] || "" })); set("po/" + id, Object.assign({ no: "PO-" + ym(0).replace("-", "") + "-" + (100 + n), sup: a[0], supn: a[1], cty: a[2], dt: now - ago * D, desc: "أصناف تجريبية", cn: 1, ctype: "40HC", val: 20000 + n * 3500, cur: "USD", it, st, ts: now - ago * D, upd: now - 2 * D, eta: day(-12 - n * 3), by: who(P.pur),
    h: ST.slice(0, i + 1).filter(k => k !== "pre" || st === "pre").map((k, j) => ({ s: k, at: now - ago * D + j * (ago - 1) * D / Math.max(1, i), ts: now - ago * D + j * D, e: P.pur.e, n: P.pur.n })) }, x || {})) };
  po("simPo1", 0, 0, "ship", 40, { ves: "SIM VESSEL", cnos: "SIMU0000001" }); po("simPo2", 1, 1, "prod", 22); po("simPo3", 2, 2, "new", 1); po("simPo4", 3, 0, "pre", 60, { cnos: "SIMU0000002", pre: by(P.req, 6 * H) }); po("simPo5", 4, 1, "wh", 95, { rcv: Object.assign(by(P.req, 30 * D), { q: IT[0].map(r => r[3]) }) });
  // ---- الموارد البشرية: موظفو الإدارة وملفاتهم وطلبات في كل مرحلة ----
  [["simH1", P.card.n, "مشتريات عامة"], ["simH2", P.mkt.n, "مصمم"], ["simH3", P.eng.n, "مهندس صيانة"]].forEach((e, i) => { set("hremp/" + e[0], { n: e[1], br: "000", job: e[2], no: String(8001 + i), sa: false, on: true, by: who(P.hr), ts: now - 300 * D }); set("hrfile/" + e[0], { hd: day(40 + i * 200), ent: 21, mob: "050000002" + i, iq: day(-70 - i * 90), iqn: "20000000" + p2(i + 1), sal: 5000, ...(i ? {} : { pb: 60 }) }) });
  const hh = l => l.map(a => ({ s: a[0], f: a[1], to: a[2], e: a[3].e, n: a[3].n, at: now - a[4] })), hq = (id, no, st, w, ago, h, x) => set("hrq/" + id, Object.assign({ k: "lv", no, br: "000", brn: "الإدارة", en: w.n, st, o: 1, by: who(w), self: w.e, ts: now - ago, upd: h[h.length - 1].at, h, t: "yr", from: day(-15), to: day(-28), days: 14, dst: "in" }, x || {}));
  hq("simHq1", "LV-000-01", "hr", P.card, 5 * H, hh([["new", "", "hr", P.card, 5 * H]]), { emp: "simH1" });
  hq("simHq2", "AD-000-01", "fin", P.mkt, 2 * D, hh([["new", "", "hr", P.mkt, 2 * D], ["ok", "hr", "fin", P.hr, D]]), { k: "adv", t: undefined, from: undefined, to: undefined, days: undefined, dst: undefined, amt: 3000, ins: 3, fm: ym(1), why: "ظرف طارئ", nf: true, emp: "simH2" });
  hq("simHq3", "LV-000-02", "visa", P.eng, 6 * D, hh([["new", "", "hr", P.eng, 6 * D], ["ok", "hr", "visa", P.hr, 4 * D]]), { dst: "out", nv: true, nf: true, emp: "simH3" });
  // ---- التحويلات البنكية وبطاقة الشركة ----
  set("btacc/" + P.fin.e, { lv: "all", by: P.adm.e, at: now - 60 * D }); set("btacc/" + P.card.e, { lv: "card", l4: "0000", cn: P.card.n, by: P.adm.e, at: now - 20 * D }); set("btacc/" + P.pur.e, { lv: "me", by: P.adm.e, at: now - 20 * D });
  const stamp = ago => { const d = new Date(now - ago); return String(d.getFullYear()).slice(2) + p2(d.getMonth() + 1) + p2(d.getDate()) + "-" + p2(d.getHours()) + p2(d.getMinutes()) + p2(d.getSeconds()) }, bh = (st, w, ago) => { const f = ["wait", "ok", "pr", "paid"], n = f.indexOf(st); return f.slice(0, n + 1).map((s, i) => Object.assign({ s: i ? s : "new", at: now - ago + i * 2 * H }, who(i === 0 ? w : i === 1 ? P.adm : P.fin))) };
  const bt = (id, st, w, ago, x) => set("btr/" + id, Object.assign({ no: (x.t === "p" ? "PY-" : "BT-") + stamp(ago), cur: "SAR", by: who(w), ts: now - ago, upd: now - ago + 4 * H, st, h: bh(st, w, ago) }, st === "paid" ? { pd: { dt: dayOf(now - ago + D), ref: "SIM-REF" } } : {}, x)), tr = (i, n, amt, why, k) => ({ k: k || "sup", z: "l", bn: n, bk: "بنك تجريبي", iban: iban(i), amt, why });
  bt("simBt1", "wait", P.fin, 3 * H, tr(1, "مورد تجريبي أ", 18500, "دفعة أولى لأمر شراء تجريبي")); bt("simBt2", "ok", P.pur, 2 * D, tr(2, "شركة نقل تجريبية", 3200, "أجرة نقل", "srv")); bt("simBt3", "pr", P.fin, 3 * D, tr(3, "مالك عقار تجريبي", 25000, "إيجار فرع تجريبي", "rent")); bt("simBt4", "paid", P.fin, 9 * D, tr(1, "مورد تجريبي أ", 9400, "دفعة سابقة"));
  bt("simBt5", "wait", P.fin, 7 * H, { t: "p", pc: "bill", bl: "شركة كهرباء تجريبية", sn: "0000000001", amt: 1240.5, why: "فاتورة كهرباء" });
  set("btp/simTp1", { nm: "إيجار شهري تجريبي", k: "rent", z: "l", bn: "مالك عقار تجريبي", bk: "بنك تجريبي", iban: iban(3), amt: 25000, cur: "SAR", why: "إيجار فرع تجريبي", fq: 1, dy: 1, nx: ym(1) + "-01", ld: 5, on: true, by: who(P.fin), ts: now - 90 * D, upd: now - 30 * D });
  const LN = [[1, "ads", "منصة إعلانات تجريبية", "إعلان نهاية الأسبوع", 750], [2, "buy", "متجر أدوات تجريبي", "طابعة ملصقات", 460], [4, "sub", "اشتراك برنامج تجريبي", "", 99]]; LN.forEach((l, i) => { set("bto/simOp" + i, Object.assign({ dt: day(l[0]), c: l[1], m: l[2], a: l[4], l4: "0000", by: who(P.card), ts: now - l[0] * D, upd: now - l[0] * D }, l[3] ? { w: l[3] } : {})); if (i < 2) set("bto/simOp" + i + "/x/2", { img: pic("INVOICE") }) });
  const OL = [[15, "trip", "تذاكر تجريبية", "زيارة فرع", 820], [17, "ship", "شحن تجريبي", "عينات", 145]]; set("btr/cv-simcard00000001", { no: "CV/00001", t: "c", l4: "0000", L: OL.map((l, i) => ({ i: "simOpS" + i, dt: day(l[0]), c: l[1], m: l[2], w: l[3], a: l[4] })), amt: 965, cur: "SAR", why: "كشف بطاقة الشركة 0000", by: who(P.card), ts: now - 13 * D, upd: now - 12 * D, st: "paid", pd: { dt: day(12), ref: "SIM-CV" }, h: bh("paid", P.card, 13 * D) });
  OL.forEach((l, i) => set("bto/simOpS" + i, { dt: day(l[0]), c: l[1], m: l[2], w: l[3], a: l[4], l4: "0000", by: who(P.card), ts: now - l[0] * D, upd: now - 13 * D, s: "cv-simcard00000001" }));
  // ---- استوديو التسويق ----
  const I1 = "pa725e24c88271a3952d6b241158e72c9", I2 = "pfdbf2277294f62b0465d5a11c3d4d512";
  set("mkp/" + I1, { n: "مؤثر تجريبي", ty: "p", pf: "sc", h: "sim_account", ph: "0500000030", by: who(P.gm), ts: now - 60 * D }); set("mkp/" + I2, { n: "وكالة تجريبية", ty: "c", by: who(P.gm), ts: now - 50 * D });
  set("mkc/simMc1", { n: "حملة الشتاء التجريبية", gl: "زيادة زيارات الفروع", ch: ["sc", "tt", "ig"], from: day(12), to: day(-18), bud: 40000, kp: [{ k: "views", t: 500000, v: 210000 }, { k: "vis", t: 3000, v: 900 }], tm: [P.gm.e, P.mkt.e], st: "live", by: who(P.gm), ts: now - 20 * D }); set("mkc/simMc2", { n: "حملة العيد التجريبية", gl: "", ch: ["ig", "st"], from: day(-30), to: day(-60), bud: 25000, kp: [], tm: [P.gm.e], st: "plan", by: who(P.gm), ts: now - 3 * D });
  const mt = (id, t, r, st, du, x) => set("mkt/" + id, Object.assign({ c: "simMc1", t, r, as: P.mkt.e, du: day(du), pr: 1, st, by: who(P.gm), ts: now - 8 * D }, st === "rev" ? { sb: by(P.mkt, 5 * H) } : st === "done" ? { sb: by(P.mkt, 3 * D), ok: by(P.gm, 2 * D), dn: by(P.gm, 2 * D) } : {}, x || {}));
  mt("simMt1", "تصوير الثوب الشتوي", "ph", "doing", -2); mt("simMt2", "تصميم منشور العرض", "ct", "rev", -1); mt("simMt3", "كتابة نصوص المنشورات", "ct", "done", 3); mt("simMt4", "إعلان سناب", "ad", "doing", -5, { aps: ["sc"], ab: 8000 });
  const md = (id, n, pid, pf, amt, st, ago, x) => { set("mkd/" + id, Object.assign({ c: "simMc1", n, pf, dl: "فيديو وثلاث قصص", amt, dt: day(-4), st, ib: 1, pid, by: who(P.gm), ts: now - ago * D }, st !== "pend" ? { ap: by(P.gm, (ago - .5) * D) } : {}, x || {})); set("mkdi/" + id, { ib: iban(7), an: n, bn: "بنك تجريبي", ts: now - ago * D }) };
  md("simMd1", "مؤثر تجريبي", I1, "sc", 6000, "pend", 1, { by: who(P.mkt) }); md("simMd2", "وكالة تجريبية", I2, "oth", 9000, "ok", 5, { ty: "c", bk: { st: "wait", at: now - 4 * D } }); bt("mk-simMd2", "wait", P.gm, 4 * D, Object.assign(tr(7, "وكالة تجريبية", 9000, "اتفاق تسويق مع «وكالة تجريبية»", "srv"), { mk: "simMd2" }));
  md("simMd3", "مؤثر تجريبي", I1, "sc", 4500, "paid", 14, { pd: Object.assign(by(P.fin, 11 * D), { ref: "SIM-REF" }), rs: { v: 120000, e: 5400, sl: 0 } }); for (let i = 1; i < 9; i++) set("mkx/simMx" + i, { c: "simMc1", k: i === 5 ? "prod" : "ads", a: 420 + rn(300), dt: day(i), by: who(P.mkt), ts: now - i * D, ...(i === 5 ? {} : { tk: "simMt4", ap: "sc", vw: 9000 + rn(9000), ck: 120 + rn(200) }) });
  set("mkl/simlnk", { c: "simMc1", tk: "simMt4", ap: "sc", to: "https://example.com/", n: "رابط إعلان سناب", by: by(P.mkt, 7 * D), ts: now - 7 * D });
  // ---- المهام ومساحتي ----
  const tk = (id, t, w, as, st, x) => set("tasks/" + id, Object.assign({ t, by: who(w), ts: now - 2 * D, as: as.map(a => a.e), pr: 2, st }, x || {}));
  tk("simTk1", "مراجعة جرد نهاية الشهر", P.adm, [P.wh, P.stk], "todo", { tm: true, du: now + 5 * H, tg: ["جرد"], cl: [{ t: "طباعة الكشف", k: true }, { t: "مطابقة الرف 3", k: false }] }); tk("simTk2", "متابعة رسوم الشحن", P.adm, [P.pur, P.fin], "doing", { du: now + 2 * D }); tk("simTk3", "تجديد استمارة سيارة 2", P.wh, [P.fl], "todo", { du: now - D, pr: 3 }); tk("simTk4", "تجهيز قائمة الموردين", P.adm, [P.adm], "done", { dn: by(P.adm, D), dt: now - D });
  Object.keys(ACC).forEach((k, i) => { const a = ACC[k]; if (!a.w || k === "be") return; const u = a.me; set("wsf/simF" + i, { u, n: "ملاحظات العمل", ts: now - 9 * D }); set("wsn/simN" + i, { u, f: "simF" + i, b: "ملاحظة تجريبية\nاكتب هنا ما تريد، ولا يراه غيرك.", pin: true, ts: now - 9 * D, upd: now - D }); set("wsm/simM" + i, { u, k: "in", a: 500, c: "راتب", dt: day(5), ts: now - 5 * D }); set("wsm/simO" + i, { u, k: "out", a: 120, c: "مواصلات", dt: day(2), ts: now - 2 * D }) });
  // ---- التارجت بالريال، وفواتير المسابقة، والتحدي ----
  [-2, -1, 0].forEach(o => { const t = {}, s = {}, g = S["tgp/" + ym(o)] || { p: {}, to: day(1) }; ALL.forEach((c, i) => { t[c] = 90000 + (i % 6) * 15000; s[c] = Math.round(t[c] * (g.p[c] || 60) / 100) }); set("tgt/" + ym(o), { v: 1, t, tx: 1, at: now - 40 * D, by: P.sup.e }); set("tgs/" + ym(o), { v: 1, s, to: g.to, tx: 1, src: "sim", at: now - 6 * H }) });
  // ---- الدردشة بين حسابات الإدارة، ومع السائق ----
  const pair = (a, an, b, bn, l) => { const s = [a, b].sort(), id = s.join("__"), nm = {}, m = l[l.length - 1], x = { ps: s, nm, last: { by: m[0], t: m[1], ts: now - m[2] } }; nm[a] = an; nm[b] = bn; l.forEach((q, i) => set("dm/" + id + "/msgs/simp" + i, { by: q[0], n: nm[q[0]], t: q[1], ts: now - q[2] })); [0, 1].forEach(i => { const mine = l.filter(q => q[0] === s[i]); x["l" + i] = mine.length ? now - mine[mine.length - 1][2] : 0; x["n" + i] = m[0] === s[i] ? 0 : 1; x["r" + i] = m[0] === s[i] ? now - m[2] : now - 9 * D }); set("dm/" + id, x) };
  const w = p => "w-" + p.e; Object.keys(ACC).forEach(k => { const a = ACC[k]; if (!a.w || k === "wh" || k === "v") return; pair(w(P.wh), P.wh.n, "w-" + a.me, a.w.n, [["w-" + a.me, "صباح الخير، هل من جديد اليوم؟", 7 * H], [w(P.wh), "صباح النور، وصلت حاوية ونحتاج مراجعتك.", 6 * H]]) });
  pair(w(P.wh), P.wh.n, "d-" + DRV.drv, DRV.drvn, [[w(P.wh), "ابدأ بالفرع الأقرب لو سمحت.", 40 * 6e4], ["d-" + DRV.drv, "تمام، أنا في الطريق.", 30 * 6e4]]);
  const ms = Object.keys(ACC).filter(k => ACC[k].w && k !== "v" && k !== "be").map(k => "w-" + ACC[k].me); set("grp/simGrp1", { name: "فريق الإدارة", ms, ad: [w(P.adm)], by: w(P.adm), ts: now - 30 * D, last: { by: w(P.adm), n: P.adm.n, t: "الاجتماع غداً الساعة 10.", ts: now - 3 * H }, u: {}, r: {}, nm: {} }); set("grp/simGrp1/msgs/simg1", { by: w(P.adm), n: P.adm.n, t: "الاجتماع غداً الساعة 10.", ts: now - 3 * H });
  // ---- السجل ----
  set("meta/backup", { at: now - 2 * D, n: P.adm.n });
  [[P.req, "update", "requests", reqs[0].slice(9), S[reqs[0]].no, 2], [P.acc, "update", "bled", "simB2", "", 5], [P.pur, "create", "po", "simPo3", S["po/simPo3"].no, 24], [P.wh, "update", "cars", DRV.car, DRV.carn, 30]].forEach((l, i) => set("log/simLog" + i, { e: l[0].e, n: l[0].n, op: l[1], c: l[2], id: l[3], t: l[4], k: ["st"], s: l[2] === "requests" ? "prep" : "", ts: now - l[5] * H }));
}

/** تحليل المخزون بنفس شكل ملفات برنامج الربط (gzip): رصيد ومبيعات وتحويلات ومبالغ مخترعة. ← مستندات تُضاف للعالم */
export async function stock(BRS) {
  const S = {}, now = Date.now(), T = Math.floor((now + 3 * H) / D), iso = d => new Date(d * D).toISOString().slice(0, 10), at = now - 25 * 6e4; let z = 5; const rn = n => { z = (z * 9301 + 49297) % 233280; return Math.floor(z / 233280 * n) };
  const WH = "001-WEARHOUSE", br = (BRS || []).slice(0, 14), st = [WH].concat(br), vn = ["SIM SUPPLIER A", "SIM SUPPLIER B", "SIM SUPPLIER C"], price = [450, 320, 190, 110, 70, 260, 380, 240, 95, 130], k = [], sku = [], nm = {};
  ITEMS.forEach((it, i) => { nm[it[0]] = it[1]; it[2].forEach(c => it[3].forEach((s, j) => { k.push([it[0], c, s, i % 3]); sku.push({ i, w: [8, 5, 3, 7, 2, 4, 6, 4, 3, 3][i] * (j === 1 || j === 2 ? 1.6 : .8), c, s }) })) });
  const pack = async (p, v) => { S[p] = { v: 1, z: await compress(v), at } }, months = {}, ytd = {}, gone = {}, first = iso(T).slice(0, 4) + "-01-01";
  const mon = d => iso(d).slice(0, 7), M = x => months[x] || (months[x] = { r: [], sold: 0, max: 0, money: {}, bills: {} }), days = []; for (let d = T - 130; d < T; d++) days.push(d); for (let d = T - 395; d < T - 330; d++) days.push(d);
  days.forEach(d => { const m = M(mon(d)), dd = +iso(d).slice(8), wk = [1.3, 1, .9, .9, 1.4, 1.6, 1.2][d % 7]; m.max = Math.max(m.max, dd);
    br.forEach((b, bi) => sku.forEach((s, si) => { if (rn(1000) >= s.w * wk * (1.7 - bi * .08) * 6) return; const q = 1 + (rn(9) === 0 ? 1 : 0), key = si + "|" + bi, mk = [bi + 1, s.i, s.c, dd].join("|"), bl = [bi + 1, dd, 16 + rn(7)].join("|"); m.r.push(si, bi + 1, dd, q, 0); m.sold += q; if (iso(d) >= first) ytd[key] = (ytd[key] || 0) + q; if (d > T - 40) gone[key] = (gone[key] || 0) + q; const a = m.money[mk] || (m.money[mk] = [0, 0, 0]); a[0] += q * price[s.i]; a[1] += q; a[2] += q * price[s.i]; const o = m.bills[bl] || (m.bills[bl] = [0, 0]); o[0]++; o[1] += q })) });
  const table = (c, t, L) => { const d = c.map((x, i) => t[i] === "s" ? [] : 0), id = c.map(() => ({})), r = []; L.forEach(l => l.forEach((v, i) => { if (t[i] !== "s") return r.push(v); if (id[i][v] === undefined) { id[i][v] = d[i].length; d[i].push(v) } r.push(id[i][v]) })); return { v: 1, c, t, d, r } };
  const meta = { v: 1, at, by: "المحاكي", d: {} }, X = {}, V = {}, line = [], rc = []; let on = 0, sold = 0, u = 6280000000001;
  for (const ym of Object.keys(months)) { const m = months[ym]; await pack("stk/d" + ym, { st, k, r: m.r }); meta.d[ym] = { n: m.r.length / 5, parts: 1, sold: m.sold, dmin: 1, dmax: m.max, cv: [[1, m.max]], rv: [[1, m.max]], rq: 0, at, auto: 1 };
    await pack("stkv/xsales" + ym, table(["day", "store", "code", "color", "sold", "ret", "amt", "orig"], "ssssnnnn", Object.keys(m.money).map(x => { const a = x.split("|"), q = m.money[x]; return [ym + "-" + p2(a[3]), st[a[0]], ITEMS[a[1]][0], a[2], q[1], 0, q[0], q[2]] }))); V["sales" + ym] = { n: 1, parts: 1, at };
    await pack("stk/xbills" + ym, table(["day", "store", "hour", "inv", "qty"], "sssnn", Object.keys(m.bills).map(x => { const a = x.split("|"), q = m.bills[x]; return [ym + "-" + p2(a[1]), st[a[0]], String(a[2]), q[0], q[1]] }))); X["bills" + ym] = { n: 1, parts: 1, at } }
  sku.forEach((s, si) => { const l = [si, 0, rn(5) === 0 ? 0 : 20 + rn(90), 0, s.i % 3]; on += l[2]; br.forEach((b, bi) => { const g = gone[si + "|" + bi] || 0, y = ytd[si + "|" + bi] || 0, h = rn(4) === 0 ? 0 : rn(3) === 0 ? 6 + rn(9) : Math.max(0, Math.round(g * .6) - rn(3)); if (!g && !y && !h) return; l.push(bi + 1, h, y, s.i % 3); on += h; sold += y; rc.push(si, bi + 1, y + h) }); line.push(l) });
  await pack("stk/q0", { nm, st, vn, k, rv: 1, vs: [], rc, r: line }); meta.q = { at, parts: 1, rows: line.length, skus: k.length, on, sold, from: first, to: iso(T - 1) }; S["stk/meta"] = meta;
  await pack("stk/xitems", table(["code", "color", "size", "upc", "name", "vendor", "dept", "cls", "price"], "ssssssssn", sku.map(s => [ITEMS[s.i][0], s.c, s.s, String(u++), ITEMS[s.i][1], vn[s.i % 3], s.i < 3 ? "SHOES" : s.i < 6 ? "WEAR" : "ACCESSORIES", "SIM", price[s.i]]))); X.items = { n: k.length, parts: 1, at };
  const mv = {}; for (let i = 0; i < 260; i++) { const d = T - 4 - rn(75), s = sku[rn(sku.length)], q = 2 + rn(6), f = rn(6) === 0 ? br[rn(br.length)] : WH, t = br[rn(br.length)]; if (f !== t) (mv[mon(d)] = mv[mon(d)] || []).push([iso(d), f, t, ITEMS[s.i][0], s.c, s.s, 4, iso(d + 1 + rn(3)), q, rn(20) === 0 ? q - 1 : q]) }
  for (const ym of Object.keys(mv)) { await pack("stk/xtrf" + ym, table(["day", "from", "to", "code", "color", "size", "st", "rday", "sent", "rcvd"], "ssssssnsnn", mv[ym])); X["trf" + ym] = { n: 1, parts: 1, at } }
  await pack("stk/xtransit", table(["day", "from", "to", "code", "color", "size", "slip", "qty"], "sssssssn", [1, 2, 2, 5, 6].map((a, i) => { const s = sku[rn(sku.length)]; return [iso(T - a), WH, br[i % 3], ITEMS[s.i][0], s.c, s.s, String(9001 + i), 3 + i] }))); X.transit = { n: 5, parts: 1, at };
  await pack("stk/xpo", table(["day", "store", "po", "vendor", "code", "color", "size", "ord", "rcvd"], "sssssssnn", [0, 6, 14].map((i, j) => { const s = sku[i]; return [iso(T - 30 - j), WH, "SIM" + j, vn[s.i % 3], ITEMS[s.i][0], s.c, s.s, 60, 0] }))); X.po = { n: 3, parts: 1, at };
  S["stk/xmeta"] = { v: 1, at, k: X }; S["stkv/xmeta"] = { v: 1, at, k: V }; S["stk/sched"] = { v: 1, q: 60, live: 0, at };
  return S;
}
