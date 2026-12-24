// 🧪 (v554) المحاكي: البيانات التجريبية للفرع (وباقي الأقسام في brsim-data2.js). كلها مخترعة هنا (أسماء وأكواد وأرقام غير حقيقية) وتُبنى في الذاكرة عند فتح المحاكي،
// بتواريخ محسوبة من وقت الفتح. لا تُقرأ من قاعدة البيانات ولا تُكتب فيها. seed(كود الفرع، أسماء الفروع) ← {مسار المستند: محتواه}.
const D = 864e5, H = 36e5, p2 = v => String(v).padStart(2, "0");
const dt = t => { const d = new Date(t); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) };
export const dayOf = dt;
// الأصناف التجريبية: [الكود، الاسم، الألوان، المقاسات]
export const ITEMS = [
  ["T101", "حذاء رسمي جلد", ["أسود", "بني"], ["40", "41", "42", "43", "44"]],
  ["T102", "حذاء كاجوال", ["كحلي", "رمادي"], ["40", "41", "42", "43"]],
  ["T103", "صندل رجالي", ["أسود", "عسلي"], ["40", "41", "42", "43", "44"]],
  ["T201", "شماغ كلاسيك", ["أحمر", "أبيض"], ["56", "58", "60"]],
  ["T202", "غترة قطن", ["أبيض"], ["56", "58"]],
  ["T301", "ثوب شتوي", ["بيج", "كحلي"], ["54", "56", "58", "60"]],
  ["T401", "عطر العود", ["STD"], ["100ML"]],
  ["T402", "عطر المسك", ["STD"], ["50ML", "100ML"]],
  ["T501", "حزام جلد", ["أسود", "بني"], ["M", "L", "XL"]],
  ["T502", "محفظة جلد", ["أسود", "بني"], ["OS"]]
];
export const PEOPLE = {
  wh: { e: "wh@sim.test", n: "موظف المستودع" }, req: { e: "orders@sim.test", n: "مسؤول الطلبات" }, acc: { e: "acc@sim.test", n: "محاسب الفروع" },
  sup: { e: "sup@sim.test", n: "مشرف الفروع" }, hr: { e: "hr@sim.test", n: "الموارد البشرية" }, eng: { e: "eng@sim.test", n: "مهندس الصيانة" },
  cs: { e: "cs@sim.test", n: "خدمة العملاء" }, adm: { e: "admin@sim.test", n: "الإدارة" },
  // (v557) باقي حسابات اللوحة
  vw: { e: "viewer@sim.test", n: "المتابع" }, fl: { e: "fleet@sim.test", n: "مسؤول السيارات" }, fin: { e: "fin@sim.test", n: "المالية" }, card: { e: "card@sim.test", n: "حامل البطاقة" },
  gm: { e: "gm@sim.test", n: "مدير التسويق" }, mkt: { e: "mkt@sim.test", n: "فريق التسويق" }, pur: { e: "pur@sim.test", n: "مسؤول المشتريات" }, stk: { e: "stk@sim.test", n: "محلل المخزون" }
};
export const DRV = { drv: "drv1", drvn: "سائق تجريبي", car: "simCar1", carn: "سيارة 1" };
// صورة تجريبية صغيرة (مستند بخطوط) مكان الفواتير وصور التسليم
export function pic(label) {
  try {
    const c = document.createElement("canvas"); c.width = 420; c.height = 560; const x = c.getContext("2d");
    x.fillStyle = "#fffaf3"; x.fillRect(0, 0, 420, 560); x.fillStyle = "#5f3a59"; x.fillRect(0, 0, 420, 74); x.fillStyle = "#fffaf3"; x.font = "700 26px Arial"; x.textAlign = "center"; x.fillText(label || "SAMPLE", 210, 47);
    x.fillStyle = "#e3d5c3"; for (let i = 0; i < 9; i++) x.fillRect(40, 120 + i * 40, i % 3 === 2 ? 200 : 340, 12);
    return c.toDataURL("image/jpeg", .7);
  } catch (e) { return "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" }
}
const rowsOf = l => l.map(a => ({ k: a[0], c: a[1], z: a[2], q: a[3], n: a[4] || "" }));
const sums = rows => ({ rows, codes: new Set(rows.map(r => r.k)).size, pcs: rows.reduce((a, r) => a + r.q, 0) });

export function seed(code, BRS) {
  const now = Date.now(), S = {}, set = (p, d) => { S[p] = d }, P = PEOPLE, me = code + "@tasooma.app";
  const nameOf = c => (BRS || []).find(b => b.slice(0, 3) === c) || c + "-BRANCH", brn = nameOf(code);
  const others = (BRS || []).map(b => b.slice(0, 3)).filter(c => c !== code), o1 = others[1] || "004", o2 = others[3] || "005";
  const br = { e: me, n: "فرع " + brn }, by = (w, ago) => ({ e: w.e, n: w.n, at: now - ago });
  set("branches/" + code, { enabled: true });

  // ---- الطلبات: طلب في كل مرحلة ----
  const R1 = rowsOf([["T101", "أسود", "42", 4], ["T101", "أسود", "43", 3], ["T201", "أحمر", "58", 6], ["T401", "STD", "100ML", 12]]);
  const ord = (id, no, st, ago, rows, x) => set("requests/" + id, Object.assign({ br: code, brn, no: "ORD/" + no, dt: dt(now - ago), dr: "سالم", gn: "", st, ts: now - ago }, sums(rows), x || {}));
  ord("simReqNew00000000001", "00118", "new", 40 * 6e4, rowsOf([["T102", "كحلي", "41", 3], ["T102", "كحلي", "42", 4], ["T502", "أسود", "OS", 5]]));
  ord("simReqPrep0000000001", "00115", "prep", 5 * H, R1, { upd: now - 3 * H, wk: ["موظف 1"] });
  ord("simReqGo000000000001", "00112", "go", 20 * H, rowsOf([["T301", "بيج", "56", 4], ["T301", "بيج", "58", 4], ["T202", "أبيض", "58", 10]]), { asg: DRV, dep: now - 25 * 6e4, eta: now + 22 * 6e4, upd: now - 25 * 6e4 });
  ord("simReqDone0000000001", "00109", "done", 2 * D, rowsOf([["T103", "أسود", "42", 6], ["T103", "عسلي", "43", 4], ["T501", "بني", "L", 5]]), { asg: DRV, dep: now - 5 * H, dlv: now - 2 * H, pod: { name: "سالم", at: now - 2 * H, ph: 1 } });
  set("pods/simReqDone0000000001", { img: pic("DELIVERY"), at: now - 2 * H, drv: DRV.drv });
  const r5 = rowsOf([["T402", "STD", "50ML", 12], ["T101", "بني", "42", 5]]);
  ord("simReqRecv0000000001", "00097", "recv", 6 * D, r5, { asg: DRV, dlv: now - 5 * D, pod: { name: "سالم", at: now - 5 * D }, rcv: { ok: true, at: now - 5 * D + H, lines: [] } });
  ord("simReqRecv0000000002", "00084", "recv", 13 * D, R1, { asg: DRV, dlv: now - 12 * D, rcv: { ok: true, at: now - 12 * D, lines: [] } });
  set("requests/simTrIn00000000001", Object.assign({ br: code, brn, no: "ORD/00111", dt: dt(now - D), dr: "", gn: "تحويل بين الفروع", st: "prep", ts: now - D, by: "wh", tr: { fr: o1, frn: nameOf(o1) }, rdy: now - 6 * H, upd: now - 6 * H }, sums(rowsOf([["T201", "أبيض", "60", 3], ["T501", "أسود", "XL", 2]]))));
  set("requests/simTrOut0000000001", Object.assign({ br: o2, brn: nameOf(o2), no: "ORD/00117", dt: dt(now - 3 * H), dr: "", gn: "مطلوب اليوم", st: "new", ts: now - 3 * H, by: "wh", tr: { fr: code, frn: brn } }, sums(rowsOf([["T102", "رمادي", "42", 2], ["T402", "STD", "100ML", 3]]))));
  set("live/" + DRV.drv, { lat: 24.742, lng: 46.655, ts: now, sp: 38, hd: 140, b: [code] });
  set("geo/main", { wh: { lat: 24.7, lng: 46.6 }, upd: now, pairs: {}, br: { [code]: { lat: 24.7136, lng: 46.6753, n: 4, avg: 12 } } });
  set("ship/main", { c: {} });

  // ---- الكتالوج والمتوفر في المستودع والمقترح ----
  const cat = [], nm = {}, av = {}, k = [], names = [], rr = [], sug = []; let u = 6280000000001, z = 7; const rn = n => { z = (z * 9301 + 49297) % 233280; return Math.floor(z / 233280 * n) };
  ITEMS.forEach((it, i) => { nm[it[0]] = it[1]; names.push(it[1]); k.push([it[0], i]); av[it[0]] = {};
    it[2].forEach(cl => it[3].forEach(sz => {
      cat.push([it[0], cl, sz, String(u++)]);
      const wl = rn(6) === 0 ? 0 : rn(4) === 0 ? 1 : 2, q90 = i === 4 ? 0 : rn(16), q30 = Math.round(q90 * .4), q7 = Math.round(q90 * .12), on = i === 4 ? 5 + rn(4) : rn(3) === 0 ? 0 : rn(9);
      av[it[0]][cl + "|" + sz] = wl; rr.push([i, cl, sz, on, q7 > 1 && rn(2) ? 1 : 0, q7 ? rn(2) : 0, q7, q30, q90, 0, 0, 0, 0, 0, q90 ? 1 + rn(20) : -1, i === 4 ? 75 : 5 + rn(60), wl]);
      if (wl && q90 > 5 && on < 3) sug.push([it[0], cl, sz, on, q30, Math.max(2, q30 - on)]) })) });
  set("cat/meta", { v: 1, n: ITEMS.length, rows: cat.length, parts: 1, at: now - D }); set("cat/p0", { v: 1, r: cat, nm });
  set("stkpub/meta", { v: 1, at: now - H, to: dt(now), parts: 1 }); set("stkpub/a0", { v: 1, c: av }); set("stkpub/b" + code, { v: 1, at: now - H, to: dt(now), l: sug });
  set("stkpub/s" + code, { v: 2, at: now - 30 * 6e4, day: dt(now), tx: 1, n: names, k, r: rr, w: [["TR-SIM-77", dt(now - 4 * D), "001", [["T101", "أسود", "44", 3], ["T201", "أحمر", "56", 4]]]] });

  // ---- الهدايا والعينات · اليوني فورم · الصيانة ----
  const gift = (id, no, st, ago, x) => set("gifts/" + id, Object.assign({ br: code, brn, no, ts: now - ago, dt: dt(now - ago), rows: [{ k: "T401", c: "STD", z: "100ML", q: 1 }], pcs: 1, to: { n: "عميل تجريبي", ph: "0500000000" }, why: "عميل مميز", by: { e: me, n: brn }, st }, x || {}));
  gift("simGift1", "GFT/00031", "pend", 2 * H); gift("simGift2", "SMP/00012", "ok", 3 * D, { why: "عينة", ap: by(P.req, 3 * D - H) }); gift("simGift3", "GFT/00027", "set", 12 * D, { ap: by(P.req, 12 * D - H), sa: Object.assign(by(P.acc, 10 * D), { ref: "S-2201" }), sm: dt(now - 12 * D).slice(0, 7) }); gift("simGift4", "GFT/00025", "no", 15 * D, { ap: Object.assign(by(P.req, 15 * D - H), { note: "السبب غير واضح" }) });
  const UR = [{ k: "UF100", nm: "قميص موظفين", c: "أسود", z: "L", q: 2 }, { k: "UF200", nm: "بنطال موظفين", c: "كحلي", z: "34", q: 2 }];
  const unf = (id, no, st, ago, x) => set("unf/" + id, Object.assign({ br: code, brn, no, ts: now - ago, dt: dt(now - ago), rows: UR, pcs: 4, by: { e: me, n: brn }, st }, x || {}));
  unf("simUnf1", "UNF/00014", "pend", 6 * H); unf("simUnf2", "UNF/00011", "ok", 4 * D, { ap: Object.assign(by(P.sup, 3 * D), { src: { t: "wh", n: "المستودع" } }) });
  const mnt = (id, no, st, ago, cat2, item, x) => set("mnt/" + id, Object.assign({ br: code, brn, no, ts: now - ago, dt: dt(now - ago), cat: cat2, item, desc: "", pri: "n", st, by: { e: me, n: brn }, src: "br" }, x || {}));
  mnt("simMnt1", "MNT/00022", "new", 3 * H, "تكييف", "مكيف الصالة", { pri: "u", desc: "المكيف يعمل ولا يبرّد." });
  mnt("simMnt2", "MNT/00020", "go", 2 * D, "إضاءة", "إضاءة الواجهة", { plan: { vd: dt(now), tech: "فني تجريبي", at: now - D }, lg: [{ s: "prt", d: dt(now - D), at: now - D, e: P.eng.e, n: P.eng.n, note: "تم طلب القطعة" }] });
  mnt("simMnt3", "MNT/00017", "done", 6 * D, "سباكة", "حوض المغسلة", { plan: { vd: dt(now - 4 * D) }, fin: { at: now - 4 * D, note: "تم تغيير المحبس", cost: 120 } });

  // ---- العهدة واليومية ----
  const bled = (id, kd, amt, ago, st, x) => set("bled/" + id, Object.assign({ br: code, k: kd, amt, dt: dt(now - ago), by: kd === "in" ? { e: P.acc.e, n: P.acc.n } : br, ts: now - ago, st, o: 1 }, x || {}));
  set("bset/simSet1", { br: code, at: now - 30 * D, bal: 350, cnt: 6, by: { e: P.acc.e, n: P.acc.n }, ts: now - 30 * D });
  bled("simB1", "in", 1500, 20 * D, "ok"); bled("simB2", "out", 85, 9 * D, "ok", { cat: "ضيافة", img: 1, rv: by(P.acc, 8 * D) }); bled("simB3", "out", 240, 5 * D, "no", { cat: "أخرى", img: 1, rv: Object.assign(by(P.acc, 4 * D), { note: "الفاتورة غير واضحة" }) }); bled("simB4", "out", 130, D, "pend", { cat: "نظافة", img: 1, note: "مواد تنظيف" });
  ["simB2", "simB3", "simB4"].forEach(i => set("bledimg/" + i, { img: pic("INVOICE") }));
  const day = (ago, st, tot, x) => set("dclose/" + code + "_" + dt(now - ago * D), Object.assign({ br: code, dt: dt(now - ago * D), net: [{ n: "جهاز 1", a: Math.round(tot * .7) }], cash: tot - Math.round(tot * .7), tot, ret: 0, ni: 1, by: br, ts: now - ago * D + 22 * H - 12 * H, st }, x || {}));
  day(1, "pend", 4200); day(2, "back", 3650, { rv: Object.assign(by(P.acc, D), { note: "صورة الشبكة غير واضحة" }) }); for (let i = 3; i < 8; i++) day(i, "ok", 3100 + i * 210, { rv: by(P.acc, (i - 1) * D) });
  for (let i = 1; i < 8; i++) set("dcimg/" + code + "_" + dt(now - i * D), { img: pic("Z-REPORT") });

  // ---- الموظفون وطلباتهم · التقييم والجزاءات ----
  const emp = (id, n, job, no, sa) => set("hremp/" + id, { n, br: code, job, no, sa: !!sa, on: true, by: { e: P.hr.e, n: P.hr.n }, ts: now - 90 * D });
  emp("simE1", "سالم أحمد", "مدير فرع", "9001", true); emp("simE2", "ماجد علي", "بائع", "9002", true); emp("simE3", "عمر حسن", "كاشير", "9003", false);
  const hh = (l) => l.map(a => ({ s: a[0], f: a[1], to: a[2], e: a[3].e, n: a[3].n, at: now - a[4], ...(a[5] ? { nt: a[5] } : {}) }));
  const hq = (id, no, st, o, en, eid, ago, h, x) => set("hrq/" + id, Object.assign({ k: "lv", no, br: code, brn, en, emp: eid, st, o, by: { e: me, n: br.n }, ts: now - ago, upd: h[h.length - 1].at, h, t: "yr", from: dt(now + 20 * D), to: dt(now + 33 * D), days: 14, dst: "in" }, x || {}));
  hq("simHr1", "LV-" + code + "-01", "sup", 1, "ماجد علي", "simE2", 8 * H, hh([["new", "", "sup", br, 8 * H]]));
  hq("simHr2", "LV-" + code + "-02", "fix", 1, "عمر حسن", "simE3", 3 * D, hh([["new", "", "sup", br, 3 * D], ["ok", "sup", "hr", P.sup, 2 * D], ["fix", "hr", "fix", P.hr, D, "أرفق التقرير الطبي"]]), { t: "sk", days: 3, fx: "hr", from: dt(now - 4 * D), to: dt(now - 2 * D) });
  hq("simHr3", "LV-" + code + "-03", "no", 0, "ماجد علي", "simE2", 40 * D, hh([["new", "", "sup", br, 40 * D], ["no", "sup", "no", P.sup, 39 * D, "موسم مزدحم"]]), { from: dt(now - 30 * D), to: dt(now - 24 * D), days: 7 });
  set("brv/simEv1", { br: code, brn, dt: dt(now - 6 * D), sc: { cln: 5, dsp: 4, frt: 4, str: 3, prc: 5, csh: 5, tim: 4 }, nt: "الفرع مرتب، ويحتاج المخزن إلى تنظيم.", ppl: [{ r: "mg", n: "سالم أحمد", emp: "simE1", sc: { hyg: 5, unf: 5, mnr: 5, srv: 4, prd: 5, dis: 5, led: 4, fol: 4 } }, { r: "em", n: "ماجد علي", emp: "simE2", sc: { hyg: 4, unf: 4, mnr: 5, srv: 4, prd: 3, dis: 4 } }], by: { e: P.sup.e, n: P.sup.n }, ts: now - 6 * D });
  set("brv/simEv2", { br: code, brn, dt: dt(now - 40 * D), sc: { cln: 4, dsp: 3, frt: 4, str: 3, prc: 4, csh: 4, tim: 4 }, ppl: [], by: { e: P.sup.e, n: P.sup.n }, ts: now - 40 * D });
  set("pnl/simPn1", { no: "PN-" + code + "-01", br: code, brn, en: "عمر حسن", emp: "simE3", job: "كاشير", t: "warn", vio: "تأخر عن الدوام", dt: dt(now - 9 * D), desc: "تأخر نصف ساعة مرتين في الأسبوع نفسه.", by: { e: P.sup.e, n: P.sup.n }, ts: now - 9 * D, st: "on" });

  // ---- شكاوى العملاء ----
  const cst = (id, no, st, ago, ty, tx, h, x) => set("cst/" + id, Object.assign({ no, ts: now - ago, dt: dt(now - ago), br: code, brn, cu: { n: "عميل تجريبي", ph: "0500000001" }, ty, tx, by: { e: me, n: brn, src: "br" }, st, h: h.map(a => ({ s: a[0], e: a[1].e, n: a[1].n, at: now - a[2], ...(a[3] ? { nt: a[3] } : {}) })) }, x || {}));
  const B2 = { e: me, n: brn };
  cst("simcst00001", "CS-" + code + "-01", "br", D, "sz", "المقاس 43 غير متوفر والعميل ينتظر الرد.", [["new", B2, D], ["tk", P.cs, 20 * H], ["tr", P.cs, 18 * H, "تواصلوا مع العميل وأبلغوه بالموعد"]], { k: "T101", nm: "حذاء رسمي جلد", as: by(P.cs, 20 * H) });
  cst("simcst00002", "CS-" + code + "-02", "dn", 8 * D, "ex", "استبدال مقاس.", [["new", B2, 8 * D], ["tk", P.cs, 7.8 * D], ["dn", P.cs, 7 * D, "تم الاستبدال"]], { as: by(P.cs, 7.8 * D), rs: Object.assign(by(P.cs, 7 * D), { nt: "تم الاستبدال" }), cu: { n: "عميلة تجريبية", ph: "0500000002" } });

  // ---- التارجت والفعالية والتحدي ----
  const all = (BRS && BRS.length ? BRS : [brn]).map(b => b.slice(0, 3)), T = new Date(now), ym = o => { const d = new Date(T.getFullYear(), T.getMonth() + o, 1); return d.getFullYear() + "-" + p2(d.getMonth() + 1) };
  const last = o => { const d = new Date(T.getFullYear(), T.getMonth() + o + 1, 0); return o ? dt(+d) : dt(now - D) };
  [-2, -1, 0].forEach(o => { const p = {}, f = o ? 1 : Math.max(.05, (T.getDate() - 1) / 30); all.forEach(c => { p[c] = Math.round((62 + rn(60)) * f * 10) / 10 }); set("tgp/" + ym(o), { v: 1, p, to: last(o), n: all.length, at: now - 6 * H }) });
  const fr = now - 6 * D, days = 14, evb = {}, sale = {}; all.forEach(c => { evb[c] = { n: nameOf(c).slice(4), t: Array.from({ length: days }, () => 3000 + rn(6) * 500) } });
  for (let i = 0; i <= 6; i++) { const d = {}; all.forEach(c => { d[c] = Math.round(evb[c].t[i] * (i === 6 ? .45 : .6 + rn(70) / 100)) }); sale[dt(fr + i * D)] = d }
  set("rce/simEvent", { v: 1, nm: "فعالية تجريبية", fr: dt(fr), to: dt(fr + (days - 1) * D), mo: dt(now).slice(0, 7), on: true, ex: [], tx: 1, br: evb }); set("rcs/simEvent", { v: 1, d: sale, to: dt(now), tx: 1, at: now });
  set("rcl/b" + code, { nm: "تحدي أكواد اليوم", d: dt(now), cd: "T401,T402", q: 5, t: 8, at: now - 4 * 6e4 });

  // ---- الدردشة والتعميمات ----
  const dir = (w, r, x) => set("whdir/" + w.e, Object.assign({ n: w.n, r }, x || {}));
  dir(P.wh, "admin", { w: true }); dir(P.req, "req"); dir(P.acc, "staff"); dir(P.sup, "staff"); dir(P.hr, "staff", { d: "hr" }); dir(P.eng, "mt"); dir(P.cs, "staff"); dir(P.adm, "owner", { vf: true });
  set("ava/" + P.wh.e, { st: "متاح من 9 إلى 5", ts: now }); set("ddir/" + DRV.drv, { n: DRV.drvn });
  const dm = (w, l) => { const id = code + "__" + w.e, m = l[l.length - 1], at = now - m[2]; l.forEach((a, i) => set("dm/" + id + "/msgs/simm" + i, { by: a[0], n: a[0] === "br" ? brn : w.n, t: a[1], ts: now - a[2] })); const un = l.filter(a => a[0] === "wh" && a[3]).length;
    set("dm/" + id, { br: code, brn, wh: w.e, whn: w.n, last: m[1], lb: m[0], lw: at, ts: at, rb: un ? now - 2 * D : at, rw: at, nb: un, nw: 0 }) };
  dm(P.wh, [["br", "السلام عليكم، متى يخرج طلب اليوم؟", 5 * H], ["wh", "وعليكم السلام، يخرج مع أول رحلة بعد الظهر.", 4.8 * H], ["br", "ممتاز، شكراً", 4.7 * H], ["wh", "خرجت السيارة إليكم 🚚", 25 * 6e4, 1]]);
  dm(P.acc, [["wh", "أعد إرسال صورة الشبكة ليومية أول أمس لو سمحت.", 26 * H]]);
  set("ann/simAnn1", { t: "تذكير: يُرجى إرسال اليومية قبل الساعة 12 ليلاً كل يوم.", by: P.adm.e, n: P.adm.n, ts: now - 2 * D });
  set("ann/simAnn1/rd/" + code, { ts: now - 2 * D + H, n: brn });
  return S;
}
