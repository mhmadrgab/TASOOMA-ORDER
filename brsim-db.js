// 🧪 (v554) المحاكي: قاعدة بيانات وهمية في الذاكرة مكان مكتبة sb-lib.js (تستبدلها brsim.html بخريطة الاستيراد).
// تنفّذ نفس النداءات التي يستعملها sbcore.js (q / w / ord_one / chat_one / mv_one / from("docs") / channel / auth) على بيانات تجريبية في الذاكرة.
// لا يوجد هنا أي fetch ولا WebSocket: ما يكتبه المستخدم يبقى في هذا الإطار ويختفي مع «ابدأ من جديد».
// (v557) كل الحسابات على نفس البيانات: الفرع واللوحة (بكل أدوارها) والسائق والسائق الخارجي. تبديل الحساب يعيد فتح الصفحة والبيانات كما هي،
//   وكل حساب يقرأ ما تسمح به القواعد له (brsim-acl.js). شروط الكتابة لا تُفحص هنا: الصفحات نفسها تخفي ما لا يحق للحساب.
// وفيها دور «الباقين»: رد آلي على الدردشة، و«الخطوة التالية» و«حدث جديد» من شريط المحاكي في اللوحة (brsimadm.js).
import { matches } from "./sbcore.js";
import { PEOPLE as P, DRV, ITEMS, pic, dayOf } from "./brsim-data.js";
import { ACC, world, addBranch, stock } from "./brsim-data2.js";
import { makeAcl } from "./brsim-acl.js";

const SIM = window.__brsim, U0 = SIM.st, CODE = U0.code, PG = U0.pg || "index", WHO = ACC[U0.who] && ACC[U0.who].pg === PG ? U0.who : Object.keys(ACC).find(k => ACC[k].pg === PG) || "br", BRP = WHO === "br";
const ME = BRP ? CODE + "@tasooma.app" : WHO === "drv" ? DRV.drv + "@tasooma.app" : ACC[WHO].me, KEY = { index: "tz-sb-branch", admin: "tz-sb-admin", driver: "tz-sb-drv", ext: "tz-sb-ext" }[PG];
const D = 864e5, H = 36e5, cp = v => v == null ? v : JSON.parse(JSON.stringify(v)), isO = v => !!v && typeof v === "object" && !Array.isArray(v);
const brs = () => { const L = (window.__brsBR || []).slice(); try { JSON.parse(localStorage.getItem("tz_brx") || "[]").forEach(b => { if (!L.some(x => x.slice(0, 3) === b.slice(0, 3))) L.push(b) }) } catch (e) { } return L };
const brnOf = c => brs().find(b => b.slice(0, 3) === c) || c;

// ---------- المستندات ----------
const ROWS = new Map(), USED = new Map(U0.us || []); let LU = 0, GONE = false, SEQ = U0.seq || 200;
const colOf = p => p.slice(0, p.lastIndexOf("/")), idOf = p => p.slice(p.lastIndexOf("/") + 1);
const tick = () => LU = Math.max(Date.now(), LU + 1);
const load = o => { ROWS.clear(); Object.keys(o).forEach(p => ROWS.set(p, { data: o[p], u: Date.now() - 6e5 })) };
const getD = p => { const r = ROWS.get(p); return r ? r.data : null }, can = makeAcl(getD, { k: BRP ? "br" : WHO === "drv" ? "drv" : "st", me: ME, br: CODE, drv: DRV.drv });
// عالم واحد: فرع مختار + فرعان. فرع آخر يُختار لاحقاً تُضاف بياناته فوق الموجود. موظف الفرع يتبع الفرع المختار
const seeded = o => Object.keys(o).filter(p => p.indexOf("bset/") === 0).map(p => o[p].br);
{ const o = U0.docs || world(CODE, brs()), L = seeded(o); if (L.indexOf(CODE) < 0) addBranch(o, CODE, brs(), L.length);
  const x = brs().slice((window.__brsBR || []).length); if (x.length && !o["brx/main"]) o["brx/main"] = { l: x };
  if (o["staff/" + ACC.be.me]) { o["staff/" + ACC.be.me].br = CODE; const e = Object.keys(o).find(p => p.indexOf("hremp/simE2") === 0 && o[p].br === CODE); if (e) o["staff/" + ACC.be.me].emp = e.slice(6) }
  load(o) }
const saveDocs = () => { const o = {}; ROWS.forEach((r, p) => { if (!/^[rmx]sig\//.test(p)) o[p] = r.data }); U0.seq = SEQ; SIM.setDocs(o) };
const keep = (() => { let t = 0; return () => { if (!t) t = setTimeout(() => { t = 0; if (!GONE) saveDocs() }, 300) } })();
const rowOf = p => { const r = ROWS.get(p); return r ? { path: p, col: colOf(p), id: idOf(p), data: cp(r.data), updated_at: new Date(r.u).toISOString() } : null };

// تحليل المخزون: ملفاته مضغوطة فتُجهَّز مرة واحدة عند أول فتح للوحة، وكل القراءات تنتظرها
let READY = Promise.resolve(); if (PG === "admin" && !ROWS.has("stk/meta")) READY = stock(brs()).then(o => { Object.keys(o).forEach(p => ROWS.set(p, { data: o[p], u: Date.now() - 6e5 })); keep() }).catch(() => { });
saveDocs();

// ---------- التحديث اللحظي ----------
const CH = new Set();
const passes = (f, row) => { const m = /^(col|path|id)=(eq|in)\.(.*)$/.exec(f || ""); if (!m) return true; const v = row[m[1]]; return m[2] === "eq" ? v === m[3] : m[3].replace(/^\(|\)$/g, "").split(",").indexOf(v) >= 0 };
function emit(type, row) {
  if (type !== "DELETE" && !can(row.col, row.id, row.data)) return;
  CH.forEach(c => { if (!c.on1) return; c.L.forEach(l => { if (l.t === "postgres_changes" && passes(l.f && l.f.filter, row)) { const ev = { eventType: type, schema: "public", table: "docs", new: type === "DELETE" ? {} : cp(row), old: type === "DELETE" ? { path: row.path, col: row.col, id: row.id } : {}, errors: null }; setTimeout(() => { if (c.on1) l.cb(ev) }, 30) } }) });
}
function put(p, d) {
  const was = ROWS.has(p); if (d === null) { const r = rowOf(p); ROWS.delete(p); if (r) emit("DELETE", r) } else { ROWS.set(p, { data: d, u: tick() }); emit(was ? "UPDATE" : "INSERT", rowOf(p)) }
  // نفس إشارات القواعد الحقيقية: رقم الطلب، والمحادثة، والمجموعة
  const c = colOf(p), m = /^(dm|grp)\/([^/]+)\/msgs$/.exec(c), sg = c === "requests" ? "rsig/" + idOf(p) : m ? "msig/" + (m[1] === "dm" ? "d_" : "g_") + m[2] : c.indexOf("/") < 0 && !/^[rmx]sig$/.test(c) ? "xsig/" + c : "";
  if (sg) { ROWS.set(sg, { data: { t: tick() }, u: LU }); emit("UPDATE", rowOf(sg)) }
  keep();
}

// ---------- الكتابة ----------
const getP = (o, f) => f.split(".").reduce((a, k) => a == null ? undefined : a[k], o);
function setP(o, f, v) { const s = f.split("."); let x = o; for (let i = 0; i < s.length - 1; i++) { if (!isO(x[s[i]])) x[s[i]] = {}; x = x[s[i]] } const k = s[s.length - 1]; if (v === undefined) delete x[k]; else x[k] = v }
function val(old, v) {
  if (isO(v) && v.__op) { if (v.__op === "inc") return (+old || 0) + (+v.v || 0); if (v.__op === "union") { const a = Array.isArray(old) ? old.slice() : []; (v.v || []).forEach(x => { if (!a.some(y => JSON.stringify(y) === JSON.stringify(x))) a.push(x) }); return a } return undefined }
  if (isO(v)) { const o = {}; Object.keys(v).forEach(k => { const x = val(undefined, v[k]); if (x !== undefined) o[k] = x }); return o } return cp(v);
}
function deep(o, n) { Object.keys(n).forEach(k => { const v = n[k]; if (isO(v) && !v.__op && isO(o[k])) deep(o[k], v); else { const x = val(o[k], v); if (x === undefined) delete o[k]; else o[k] = x } }); return o }
const NOS = { requests: () => "ORD", gifts: d => d.why === "عينة" ? "SMP" : "GFT", unf: () => "UNF", mnt: () => "MNT" };
const nextNo = k => k + "/" + String(++SEQ).padStart(5, "0");
const fail = (code, message) => ({ data: null, error: { code, message } });
function write(ops) {
  for (const o of ops) if (o.t === "update" && !ROWS.has(o.path)) return fail("P0002", "not-found");
  for (const o of ops) if (o.t === "delete" && /^(requests|gifts|unf|mnt)$/.test(colOf(o.path))) return fail("42501", "permission-denied");// السندات لا تُحذف، كالقواعد الحقيقية
  ops.forEach(o => {
    const p = o.path, c = colOf(p), old = ROWS.has(p) ? cp(ROWS.get(p).data) : null; let d;
    if (o.t === "delete") { put(p, null); return }
    if (o.t === "set" || !old && o.t === "merge") d = val(undefined, o.data) || {};
    else if (o.t === "merge") d = deep(old, o.data);
    else { d = cp(old); Object.keys(o.data).forEach(f => setP(d, f, val(getP(d, f), o.data[f]))) }
    if (NOS[c]) d.no = old ? old.no : nextNo(NOS[c](d));
    put(p, d); USED.set(p, Date.now()); after(p, c, old, d);
  });
  return { data: null, error: null };
}
// ما تعمله القاعدة أو المستودع وحدهما بعد كتابة الفرع
function after(p, c, old, d) {
  if (c === "requests" && old && old.st === "done" && d.st === "recv" && d.rcv && Array.isArray(d.rcv.lines)) {
    const rows = d.rcv.lines.filter(l => l && +l.b === 1 && d.rows[l.i] && +l.r < +d.rows[l.i].q).map(l => { const r = d.rows[l.i]; return { k: r.k, c: r.c || "", z: r.z || "", q: +r.q - +l.r, n: r.n || "" } });
    if (rows.length) { const id = idOf(p), of = d.bo && d.bo.of || id; let k = 1; while (ROWS.has("requests/" + of + "-b" + k)) k++; const no = nextNo("ORD"), pcs = rows.reduce((a, r) => a + r.q, 0), n = { br: d.br, brn: d.brn, no, dt: dayOf(Date.now()), rows, codes: new Set(rows.map(r => r.k)).size, pcs, st: "new", ts: Date.now(), bo: { of, no: d.bo && d.bo.no || d.no, fr: id, frn: d.no, n: k, at: Date.now() } };
      if (d.dr) n.dr = d.dr; if (d.tr) n.tr = d.tr; put("requests/" + of + "-b" + k, n); USED.set("requests/" + of + "-b" + k, Date.now()); put(p, Object.assign({}, d, { bk: { i: of + "-b" + k, no, pcs } })) }
  }
  // اتفاق تسويق عُمِّد ← طلب تحويل لمالك النظام، وحالة الطلب في البنوك تظهر على الاتفاق (كالقواعد الحقيقية)
  if (c === "mkd" && old && old.st === "pend" && d.st === "ok" && !ROWS.has("btr/mk-" + idOf(p))) { const x = getD("mkdi/" + idOf(p)) || {}, by = { e: ME, n: d.ap && d.ap.n || "" }, t = Date.now(); put("btr/mk-" + idOf(p), { no: "BT-" + stampNo(), k: "srv", z: "l", bn: x.an || d.n, bk: x.bn || "بنك تجريبي", iban: x.ib || "", amt: d.amt, cur: "SAR", why: "اتفاق تسويق مع «" + d.n + "»", mk: idOf(p), by, ts: t, upd: t, st: "wait", h: [Object.assign({ s: "new", at: t }, by)] }); up(p, { bk: { st: "wait", at: t } }) }
  if (c === "btr" && old && old.st !== d.st) { const l = d.h && d.h[d.h.length - 1] || {}, m = d.mk && getD("mkd/" + d.mk);
    if (m) up("mkd/" + d.mk, Object.assign({ bk: Object.assign({ st: d.st, at: Date.now() }, l.nt ? { nt: l.nt } : {}) }, d.st === "paid" ? { st: "paid", pd: { e: ME, n: l.n || "", at: Date.now(), ref: d.pd && d.pd.ref || "" } } : {}));
    if (d.t === "c" && (d.st === "no" || d.st === "x")) (d.L || []).forEach(x => { const o = getD("bto/" + x.i); if (o) { const n = cp(o); delete n.s; put("bto/" + x.i, n) } }) }
  // رد آلي على رسالة المستخدم، من الطرف الآخر
  const m = /^dm\/([^/]+)\/msgs$/.exec(c); if (m && !old && (BRP ? d.by === "br" : d.by === "wh" || d.by === (PG === "driver" ? "d-" + DRV.drv : "w-" + ME))) setTimeout(() => say(m[1], "هذا رد تجريبي من المحاكي. رسالتك لم تصل إلى أحد."), 2500);
  // «عرض الفاتورة» في الشكاوى: يرد بفاتورة تجريبية
  if (c === "csinv" && d.st === "w") setTimeout(() => { const a = ITEMS[0], b = ITEMS[3]; put(p, Object.assign({}, d, { st: "ok", r: { tx: 1, at: Date.now(), d: [{ dt: dayOf(Date.now() - 3 * D), s: brnOf(CODE), t: 640, ph: "0500000001", l: [[a[0], a[1], a[2][0], a[3][2], 1, 450], [b[0], b[1], b[2][0], b[3][1], 1, 190]] }] } })) }, 2500);
}
function say(cid, t) {
  const s = ROWS.get("dm/" + cid); if (!s) return false; const ts = Date.now(), n = s.data.whn || "المستودع";
  if (Array.isArray(s.data.ps)) { const i = s.data.ps.indexOf(PG === "driver" ? "d-" + DRV.drv : "w-" + ME), o = i ? 0 : 1, by = s.data.ps[o], x = cp(s.data); put("dm/" + cid + "/msgs/simr" + ts, { by, n: x.nm && x.nm[by] || "", t, ts }); x.last = { by, t, ts }; x["l" + o] = x["r" + o] = ts; x["n" + i] = (+x["n" + i] || 0) + 1; put("dm/" + cid, x); return true }
  if (!BRP) { put("dm/" + cid + "/msgs/simr" + ts, { by: "br", n: s.data.brn || "", t, ts }); put("dm/" + cid, Object.assign({}, cp(s.data), { last: t, lb: "br", rb: ts, ts, nw: (+s.data.nw || 0) + 1 })); return true }
  put("dm/" + cid + "/msgs/simr" + ts, { by: "wh", n, t, ts });
  put("dm/" + cid, Object.assign({}, cp(ROWS.get("dm/" + cid).data), { last: t, lb: "wh", lw: ts, rw: ts, ts, nb: (+s.data.nb || 0) + 1 })); return true;
}

// ---------- «الخطوة التالية»: ما ينتظر غيري ينفَّذ، خطوة واحدة لكل ضغطة، والأحدث لمساً أولاً ----------
const st1 = w => ({ e: w.e, n: w.n, at: Date.now() }), up = (p, x) => put(p, Object.assign({}, cp(ROWS.get(p).data), x)), who = w => ({ e: w.e, n: w.n });
const stampNo = () => { const d = new Date(), z = v => String(v).padStart(2, "0"); return String(d.getFullYear()).slice(2) + z(d.getMonth() + 1) + z(d.getDate()) + "-" + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds()) };
// ما هو دوري أنا في كل حساب: لا يُنفَّذ بدلاً مني
const OWN = { co: ["btr:wait", "btr:ok", "btr:pr"], req: ["requests:new"], acc: ["bled:pend", "dclose:pend", "unf:rcv"], fin: ["hrq:fin"], sup: ["hrq:sup", "unf:pend"], hr: ["hrq:hr", "hrq:visa"], gm: ["mkd:pend", "gifts:pend"], pur: ["po:*"], eng: ["mnt:new", "mnt:ok", "mnt:go"], cs: ["cst:nw", "cst:wk"], drv: ["requests:prep", "requests:go", "errands:*"], ext: ["requests:*"] }[WHO] || [];
const drvTrip = () => { let p = ""; ROWS.forEach((r, x) => { if (colOf(x) === "trips" && r.data.st === "active" && r.data.drv === DRV.drv) p = x }); return p };
function aboard(id, d) { const t = drvTrip(), s = Object.assign({ rid: id, no: d.no, brn: d.brn, pcs: d.pcs, eta: d.eta }, d.tr ? { fr: d.tr.fr, frn: d.tr.frn } : {}); if (t) { const L = cp(getD(t).stops || []); if (!L.some(x => x.rid === id)) up(t, { stops: L.concat([s]) }) } else put("trips/simTrip" + Date.now(), { drv: DRV.drv, drvn: DRV.drvn, car: DRV.car, carn: DRV.carn, st: "active", start: Date.now(), odo0: 52260, stops: [s] }) }
function landed(id, n) { ROWS.forEach((r, p) => { if (colOf(p) === "trips" && r.data.st === "active" && (r.data.stops || []).some(x => x.rid === id && !x.arr)) up(p, { stops: cp(r.data.stops).map(x => x.rid === id ? Object.assign(x, { arr: Date.now(), rcvr: n }) : x) }) }) }
const PO = ["new", "sent", "conf", "prod", "ready", "ship", "port", "cust", "out", "pre", "wh"], PON = ["", "أُرسل الأمر للمورد", "أكّد المورد الأمر", "بدأ المورد التجهيز", "البضاعة جاهزة للشحن", "شُحنت الحاوية", "وصلت الحاوية الميناء", "بدأ التخليص الجمركي", "خرجت الحاوية إلى المستودع", "استلم المستودع الحاوية مبدئياً", "أكّد المستودع الاستلام"];
const STEP = {
  requests: (d, p) => { const now = Date.now(), id = idOf(p), mine = BRP && !!(d.tr && d.tr.fr === CODE);
    if (BRP && d.br !== CODE && !mine) return "";
    if (d.st === "new" && !mine) { if (WHO === "drv") { up(p, { st: "prep", upd: now, pdn: now, asg: { drv: DRV.drv, drvn: DRV.drvn } }); return "جُهّز طلب جديد وعُيّن لك" } up(p, { st: "prep", upd: now, wk: ["موظف 1"] }); return "بدأ المستودع تجهيز الطلب" }
    if (d.st === "prep" && (!mine || +d.rdy)) { up(p, { st: "go", asg: DRV, dep: now, eta: now + 18 * 6e4, upd: now }); aboard(id, getD(p)); return "خرج السائق بالطلب" }
    if (d.st === "go") { up(p, { st: "done", dlv: now, upd: now, pod: { name: "سالم", at: now, ph: 1 } }); put("pods/" + id, { img: pic("DELIVERY"), at: now, drv: DRV.drv }); landed(id, "سالم"); return "سلّم السائق الطلب" }
    if (d.st === "done" && (mine || !BRP)) { up(p, { st: "recv", upd: now, rcv: { ok: true, at: now, lines: [] } }); return mine ? "أكد الفرع الآخر استلام التحويل" : "أكد الفرع استلام الطلب" } return "" },
  gifts: (d, p) => d.st === "pend" ? (up(p, { st: "ok", ap: st1(P.gm) }), BRP ? "اعتمد المستودع الهدية" : "اعتمد مدير التسويق الهدية") : "",
  unf: (d, p) => d.st === "pend" ? (up(p, { st: "ok", ap: Object.assign(st1(P.sup), { src: { t: "wh", n: "المستودع" } }) }), "اعتمد مشرف الفروع طلب الزي") : d.st === "ok" && !BRP ? (up(p, { st: "rcv", rv: { at: Date.now(), n: d.brn, e: d.by && d.by.e } }), "أكد الفرع استلام الزي") : d.st === "rcv" ? (up(p, { st: "set", sa: Object.assign(st1(P.acc), { ref: "S-SIM", src: { t: "wh", n: "المستودع" } }), sm: dayOf(Date.now()).slice(0, 7) }), "سوّى المحاسب طلب الزي") : "",
  mnt: (d, p) => d.st === "new" ? (up(p, { st: "ok", plan: { vd: dayOf(Date.now() + D), tech: "فني تجريبي", at: Date.now() } }), "حدد مهندس الصيانة موعد الزيارة") : d.st === "ok" ? (up(p, { st: "go" }), "بدأ تنفيذ الصيانة") : d.st === "go" ? (up(p, { st: "done", fin: { at: Date.now(), note: "تم الإصلاح", cost: 150 } }), "انتهت الصيانة وتنتظر تأكيد الفرع") : d.st === "done" && !BRP ? (up(p, { st: "conf", cf: { at: Date.now() } }), "أكد الفرع انتهاء الصيانة") : "",
  bled: (d, p) => d.k === "out" && d.st === "pend" ? (up(p, { st: "ok", rv: st1(P.acc) }), "اعتمد المحاسب المصروف") : "",
  dclose: (d, p) => d.st === "pend" ? (up(p, { st: "ok", rv: st1(P.acc) }), "اعتمد المحاسب اليومية") : "",
  hrq: (d, p) => { const go = { sup: ["hr", P.sup, "وافق مشرف الفروع على طلب الموظف"], hr: [d.k === "lv" && d.dst === "out" ? "visa" : d.t === "sk" ? "ok" : "fin", P.hr, "وافقت الموارد البشرية على طلب الموظف"], vf: ["visa", P.fin, "سُدّدت رسوم التأشيرة"], visa: ["fin", P.hr, "انتهت خطوة التأشيرة"], fin: ["ok", P.fin, "اكتمل طلب الموظف"] }[d.st]; if (!go) return "";
    const w = st1(go[1]); up(p, Object.assign({ st: go[0], upd: w.at, h: (d.h || []).concat([{ s: "ok", f: d.st, to: go[0], e: w.e, n: w.n, at: w.at }]) }, go[0] === "fin" ? { nf: true } : {}, go[0] === "visa" ? { nv: true } : {}, go[0] === "ok" ? { fn: w } : {})); return go[2] },
  cst: (d, p) => { const w = st1(P.cs), h = s => (d.h || []).concat([Object.assign({ s }, w)]); if (d.st === "nw") { up(p, { st: "wk", as: w, h: h("tk") }); return "استلمت خدمة العملاء الشكوى" } if (d.st === "wk") { up(p, { st: "dn", rs: Object.assign({ nt: "تم الحل" }, w), h: (d.h || []).concat([Object.assign({ s: "dn", nt: "تم الحل" }, w)]) }); return "أغلقت خدمة العملاء الشكوى" }
    if (d.st === "br" && !BRP) { up(p, { st: "wk", h: (d.h || []).concat([{ s: "rp", e: d.br + "@tasooma.app", n: d.brn, at: Date.now(), nt: "تواصلنا مع العميل" }]) }); return "رد الفرع على الشكوى" } return "" },
  btr: (d, p) => { const go = { wait: ["ok", P.adm, "عمّد مالك النظام الطلب"], ok: ["pr", P.adm, "رُفع الطلب للبنك"], pr: ["paid", P.adm, "تم التحويل"] }[d.st]; if (!go) return ""; const w = st1(go[1]), x = Object.assign({ st: go[0], upd: w.at, h: (d.h || []).concat([Object.assign({ s: go[0] }, w)]) }, go[0] === "paid" ? { pd: { dt: dayOf(w.at), ref: "SIM-REF" } } : {}); up(p, x); after(p, "btr", d, getD(p)); return go[2] },
  mkd: (d, p) => { if (d.st !== "pend") return ""; up(p, { st: "ok", ap: st1(P.gm) }); after(p, "mkd", d, getD(p)); return "عمّد مدير التسويق الاتفاق" },
  po: (d, p) => { const i = PO.indexOf(d.st); if (i < 0 || i > 9) return ""; const t = Date.now(), w = i > 7 ? P.req : P.pur, n = PO[i + 1]; up(p, Object.assign({ st: n, upd: t, h: (d.h || []).concat([{ s: n, at: t, ts: t, e: w.e, n: w.n }]) }, n === "pre" ? { pre: st1(w) } : {}, n === "wh" ? { rcv: Object.assign(st1(w), { q: (d.it || []).map(x => x.q) }) } : {})); return PON[i + 1] },
  errands: (d, p) => { const t = Date.now(); if (d.st === "prep") { up(p, { st: "go", dep: t, upd: t }); return "خرج السائق للمشوار" } if (d.st === "go") { up(p, { st: "done", dlv: t, upd: t, pod: { name: "عامل الاستلام", at: t } }); return "أنهى السائق المشوار" } return "" }
};
let TOLD = "";
SIM.next = () => {
  // آخر ما لمسته ينتظر هذا الحساب نفسه: يُقال مرة واحدة، والضغطة التالية تكمل مع غيره
  let top = "", at = 0; USED.forEach((t, p) => { if (t > at && ROWS.has(p) && STEP[colOf(p)]) { at = t; top = p } });
  if (top) { const d = getD(top), c = colOf(top), k = top + d.st; if (k !== TOLD && (OWN.indexOf(c + ":*") >= 0 && STEP[c] && ["done", "wh"].indexOf(d.st) < 0 || OWN.indexOf(c + ":" + d.st) >= 0) && can(c, idOf(top), d)) { TOLD = k; return { t: "الدور عليك الآن في هذا المستند", no: d.no || "" } } }
  const L = []; ROWS.forEach((r, p) => { const c = colOf(p); if (STEP[c] && OWN.indexOf(c + ":*") < 0 && OWN.indexOf(c + ":" + r.data.st) < 0 && can(c, idOf(p), r.data)) L.push([USED.get(p) || 0, +(r.data.ts || 0), p, c]) }); L.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  for (const x of L) { const t = STEP[x[3]](cp(ROWS.get(x[2]).data), x[2]); if (t) { USED.set(x[2], Date.now()); return { t, no: ROWS.get(x[2]).data.no || "" } } }
  return { t: "لا يوجد شيء ينتظر غيرك الآن", no: "" };
};
SIM.event = k => {
  const now = Date.now(), id = "simEv" + now + "0000", o = brs().map(b => b.slice(0, 3)).filter(c => c !== CODE)[2] || "004", bn = brnOf(CODE), be = CODE + "@tasooma.app", hit = (p, d) => { put(p, d); USED.set(p, now) };
  const R = [{ k: "T101", c: "أسود", z: "42", q: 4, n: "" }, { k: "T201", c: "أحمر", z: "58", q: 6, n: "" }], base = () => ({ dt: dayOf(now), dr: "", gn: "", rows: R, codes: 2, pcs: 10, st: "new", ts: now, no: nextNo("ORD") });
  // عند الفرع
  if (k === "msg") { say(CODE + "__" + P.wh.e, "رسالة تجريبية من المستودع: هل وصل طلبكم؟"); return { t: "وصلت رسالة من المستودع", no: "" } }
  if (k === "ann") { put("ann/" + id, { t: "تعميم تجريبي من الإدارة: هذا شكل التعميم عند الفرع.", by: P.adm.e, n: P.adm.n, ts: now }); return { t: "وصل تعميم جديد", no: "" } }
  if (k === "ord") { const d = Object.assign({ br: CODE, brn: bn, by: "wh" }, base()); hit("requests/" + id, d); return { t: "أنشأ المستودع طلباً للفرع", no: d.no } }
  if (k === "tro") { const d = Object.assign({ br: o, brn: brnOf(o), by: "wh", tr: { fr: CODE, frn: bn } }, base()); put("requests/" + id, d); return { t: "طُلب من الفرع تحويل بضاعة", no: d.no } }
  if (k === "pay") { put("bled/" + id, { br: CODE, k: "in", amt: 500, dt: dayOf(now), by: who(P.acc), ts: now, st: "ok", o: 1 }); return { t: "سلّم المحاسب مبلغاً لعهدة الفرع", no: "" } }
  if (k === "near") { let p = ""; ROWS.forEach((r, x) => { if (colOf(x) === "requests" && r.data.br === CODE && r.data.st === "go") p = x }); if (!p) return { t: "لا يوجد طلب في الطريق الآن", no: "" }; up(p, { near: now, eta: now + 3 * 6e4 }); put("live/" + DRV.drv, { lat: 24.7165, lng: 46.6741, ts: now, sp: 22, hd: 160, b: [CODE] }); return { t: "اقترب السائق من الفرع", no: ROWS.get(p).data.no } }
  // عند اللوحة
  if (k === "bord") { const d = Object.assign({ br: CODE, brn: bn }, base()); hit("requests/" + id, d); return { t: "أرسل الفرع طلباً جديداً", no: d.no } }
  if (k === "bmsg") { const c = CODE + "__" + ME; if (!ROWS.has("dm/" + c)) put("dm/" + c, { br: CODE, brn: bn, wh: ME, whn: (getD("staff/" + ME) || {}).name || "", last: "", lb: "br", lw: 0, ts: now, rb: now, rw: 0, nb: 0, nw: 0 }); say(c, "رسالة تجريبية من الفرع: متى يصل طلبنا؟"); return { t: "وصلت رسالة من الفرع", no: "" } }
  if (k === "bexp") { hit("bled/" + id, { br: CODE, k: "out", amt: 95, cat: "ضيافة", note: "مصروف تجريبي", dt: dayOf(now), by: { e: be, n: bn }, ts: now, st: "pend", o: 1, img: 1 }); put("bledimg/" + id, { img: pic("INVOICE") }); return { t: "سجّل الفرع مصروفاً على العهدة", no: "" } }
  if (k === "bday") { const x = "dclose/" + CODE + "_" + dayOf(now); hit(x, { br: CODE, dt: dayOf(now), net: [{ n: "جهاز 1", a: 2900 }], cash: 1200, tot: 4100, ret: 0, ni: 1, by: { e: be, n: bn }, ts: now, st: "pend" }); put("dcimg/" + CODE + "_" + dayOf(now), { img: pic("Z-REPORT") }); return { t: "أرسل الفرع يومية اليوم", no: "" } }
  if (k === "bmnt") { const no = nextNo("MNT"); hit("mnt/" + id, { br: CODE, brn: bn, no, ts: now, dt: dayOf(now), cat: "كهرباء", item: "إضاءة المخزن", desc: "بلاغ تجريبي", pri: "u", st: "new", by: { e: be, n: bn }, src: "br" }); return { t: "بلّغ الفرع عن عطل", no } }
  if (k === "bgift") { const no = nextNo("GFT"); hit("gifts/" + id, { br: CODE, brn: bn, no, ts: now, dt: dayOf(now), rows: [{ k: "T402", c: "STD", z: "50ML", q: 1 }], pcs: 1, to: { n: "عميل تجريبي", ph: "0500000000" }, why: "عميل مميز", by: { e: be, n: bn }, st: "pend" }); return { t: "طلب الفرع هدية لعميل", no } }
  if (k === "bcs") { const no = "CS-" + CODE + "-" + stampNo(); hit("cst/simcs" + now, { no, ts: now, dt: dayOf(now), br: CODE, brn: bn, cu: { n: "عميل تجريبي", ph: "0500000003" }, ty: "df", tx: "شكوى تجريبية: عيب في المنتج.", by: { e: be, n: bn, src: "br" }, st: "nw", h: [{ s: "new", e: be, n: bn, at: now }] }); return { t: "سجّل الفرع شكوى عميل", no } }
  if (k === "blv") { const no = "LV-" + CODE + "-" + stampNo(); hit("hrq/" + id, { k: "lv", no, br: CODE, brn: bn, en: "سالم أحمد", st: "sup", o: 1, by: { e: be, n: bn }, ts: now, upd: now, h: [{ s: "new", f: "", to: "sup", e: be, n: bn, at: now }], t: "yr", from: dayOf(now + 10 * D), to: dayOf(now + 16 * D), days: 7, dst: "in" }); return { t: "طلب الفرع إجازة لموظف", no } }
  if (k === "vexp") { hit("bto/" + id, { dt: dayOf(now), c: "buy", m: "متجر تجريبي", w: "شراء تجريبي", a: 215, l4: "0000", by: who(P.card), ts: now, upd: now }); put("bto/" + id + "/x/2", { img: pic("INVOICE") }); return { t: "سجّل حامل البطاقة عملية جديدة", no: "" } }
  if (k === "bnk") { const no = "BT-" + stampNo(); hit("btr/" + id, { no, k: "sup", z: "l", bn: "مورد تجريبي ب", bk: "بنك تجريبي", iban: (getD("btr/simBt1") || {}).iban || "", amt: 7300, cur: "SAR", why: "دفعة تجريبية", by: who(P.fin), ts: now, upd: now, st: "wait", h: [Object.assign({ s: "new", at: now }, who(P.fin))] }); return { t: "رُفع طلب تحويل بنكي جديد", no } }
  if (k === "mdl") { hit("mkd/" + id, { c: "simMc1", n: "مؤثر تجريبي", pf: "tt", dl: "فيديو واحد", amt: 3500, dt: dayOf(now + 6 * D), st: "pend", ib: 1, by: who(P.mkt), ts: now }); put("mkdi/" + id, { ib: (getD("mkdi/simMd1") || {}).ib || "", an: "مؤثر تجريبي", bn: "بنك تجريبي", ts: now }); return { t: "أضاف فريق التسويق اتفاقاً ينتظر التعميد", no: "" } }
  if (k === "wmsg") { const s = ["w-" + P.wh.e, PG === "driver" ? "d-" + DRV.drv : "w-" + ME].sort().join("__"); return { t: say(s, "رسالة تجريبية من مدير المستودع.") ? "وصلت رسالة من مدير المستودع" : "لا توجد محادثة مع المستودع", no: "" } }
  // عند السائق
  if (k === "dord") { const d = Object.assign({ br: CODE, brn: bn }, base(), { st: "prep", pdn: now, upd: now, asg: { drv: DRV.drv, drvn: DRV.drvn } }); hit("requests/" + id, d); return { t: "عُيّن لك طلب جديد", no: d.no } }
  if (k === "derr") { const no = "M-" + String(++SEQ).padStart(4, "0"); hit("errands/" + id, { no, brn: "مورد تجريبي", note: "استلام عينات", st: "prep", asg: { drv: DRV.drv, drvn: DRV.drvn }, by: who(P.fl), ts: now, upd: now }); return { t: "عُيّن لك مشوار جديد", no } }
  return { t: "", no: "" };
};
const tell = (who, code) => parent.postMessage({ brsim: 1, as: who, br: code }, "*");
// تبديل الحساب أو الفرع: نفس البيانات، والصفحة تُفتح من جديد بالحساب الآخر
function become(k, code) { saveDocs(); GONE = true; U0.who = k; U0.pg = ACC[k].pg; if (/^\d{3}$/.test(code || "")) U0.code = code; U0.in = 1; if (U0.ss) delete U0.ss.tz_tab; U0.us = Array.from(USED).filter(x => STEP[colOf(x[0])]).slice(-60); SIM.save(); location.reload() }
addEventListener("message", e => {
  if (e.source !== parent || !e.data || e.data.brsim !== 1) return; let r = null;
  if (e.data.a === "next") r = SIM.next(); else if (e.data.a === "ev") r = SIM.event(String(e.data.k || "")); else if (e.data.a === "as" && ACC[e.data.who]) become(e.data.who, String(e.data.br || ""));
  if (r) parent.postMessage({ brsim: 1, t: r.t, no: r.no }, "*");
});

// ---------- السيرفر: الرحلة الخارجية ورابط السائق الخارجي (نفس ردود push-server/src/ext.js) ----------
SIM.server = (op, b, t) => {
  const now = Date.now(), N = v => Number.isFinite(+v) ? +v : 0, S = v => String(v || "").slice(0, 60);
  if (op === "xnew") {
    const ids = (b && b.rids || []).filter(i => ROWS.has("requests/" + i)); if (!b || !b.n) return { ok: false, error: "name" }; if (!ids.length) return { ok: false, error: "no orders" };
    const tid = "simX" + now, drv = "xsim" + String(now).slice(-7), tok = "simext" + String(now).padStart(34, "0"), ship = b.type === "ship", drvn = (ship ? "🚚 " : "🚐 ") + S(b.n), carn = ship ? S(b.co) : "عربية خارجية" + (b.plate ? " " + S(b.plate) : ""), asg = { drv, drvn, car: "ext", carn };
    put("trips/" + tid, Object.assign({}, asg, { st: "active", start: now, odo0: 0, stops: ids.map(i => { const r = getD("requests/" + i); return Object.assign({ rid: i, no: r.no, brn: r.brn, pcs: r.pcs }, r.tr ? { fr: r.tr.fr, frn: r.tr.frn } : {}) }), ext: Object.assign({ t: ship ? "ship" : "rent", n: S(b.n), tok, by: { e: ME, n: "" } }, b.ph ? { ph: S(b.ph) } : {}, b.co ? { co: S(b.co) } : {}, b.plate ? { plate: S(b.plate) } : {}, b.cost ? { cost: N(b.cost) } : {}) }));
    ids.forEach(i => up("requests/" + i, { st: "go", dep: now, upd: now, asg })); return { ok: true, id: tid, tok, drv } }
  const tok = b && b.t || t; let p = ""; ROWS.forEach((r, x) => { if (colOf(x) === "trips" && r.data.ext && r.data.ext.tok === tok) p = x }); if (!p) return { ok: false, error: "bad link" };
  const T = cp(getD(p)); if (T.st !== "active") return { ok: false, error: "closed", n: T.ext.n };
  if (!b) { const G = getD("geo/main") || {}, pt = c => G.br && G.br[c] ? { lat: G.br[c].lat, lng: G.br[c].lng } : null; return { ok: true, id: idOf(p), type: T.ext.t, n: T.ext.n, co: T.ext.co || "", carn: T.carn, start: T.start, exp: T.start + D, wh: G.wh || null, stops: T.stops.map(s => ({ rid: s.rid, no: s.no, brn: s.brn, pcs: N(s.pcs), arr: N(s.arr), rcvr: s.rcvr || "", fr: s.fr || "", frn: s.frn || "", pk: N(s.pk), to: pt(String(s.brn).slice(0, 3)), from: s.fr ? pt(s.fr) : null })) } }
  const s = T.stops.find(x => x.rid === b.rid);
  if (b.op === "loc" || b.op === "fp") return { ok: true };
  if (b.op === "pk") { if (!s) return { ok: false, error: "stop" }; s.pk = now; up(p, { stops: T.stops }); up("requests/" + s.rid, { pk: now, upd: now }); return { ok: true } }
  if (b.op === "arr") { if (!s || s.arr) return { ok: false, error: "stop" }; if (s.fr && !s.pk) return { ok: false, error: "pickup first" }; if (!S(b.name)) return { ok: false, error: "name" }; s.arr = now; s.rcvr = S(b.name); up(p, { stops: T.stops });
    const pod = Object.assign({ name: S(b.name), at: now }, T.ext.co ? { co: T.ext.co } : {}, b.wb ? { wb: S(b.wb) } : {}, b.img ? { ph: 1 } : {}, b.sig ? { sg: 1 } : {}); if (b.img || b.sig) put("pods/" + s.rid, Object.assign({ at: now, drv: T.drv }, b.img ? { img: b.img } : {}, b.sig ? { sig: b.sig } : {}));
    if (ROWS.has("requests/" + s.rid)) up("requests/" + s.rid, { st: "done", dlv: now, upd: now, pod }); return { ok: true, left: T.stops.filter(x => !x.arr).length } }
  if (b.op === "end") { up(p, { st: "done", end: now, odo1: 0 }); T.stops.filter(x => !x.arr).forEach(x => { const r = getD("requests/" + x.rid); if (r && r.st === "go") up("requests/" + x.rid, { st: "prep", upd: now, asg: null }) }); return { ok: true } }
  return { ok: false, error: "op" };
};

// ---------- القراءة ----------
const seeing = p => { const r = ROWS.get(p); return r && can(colOf(p), idOf(p), r.data) ? r : null }, bag = (c, f) => { const o = {}; ROWS.forEach((r, p) => { if (colOf(p) === c && (!f || f(r.data, idOf(p))) && can(c, idOf(p), r.data)) o[idOf(p)] = cp(r.data) }); return o }, ok = data => ({ data, error: null });
const wrap = p => { const r = seeing(p); return { data: r ? { d: cp(r.data), u: r.u } : null, error: null } };
const RPC = {
  q: a => { const L = [], w = a.p_where || []; ROWS.forEach((r, p) => { if (colOf(p) === a.p_col && matches({ w }, r.data) && can(a.p_col, idOf(p), r.data)) L.push({ path: p, data: cp(r.data) }) });
    if (a.p_order) { const s = a.p_desc ? -1 : 1; L.sort((x, y) => { const m = getP(x.data, a.p_order), n = getP(y.data, a.p_order); return m === n ? 0 : m === undefined ? 1 : n === undefined ? -1 : m < n ? -s : s }) }
    return { data: a.p_limit != null ? L.slice(0, a.p_limit) : L, error: null } },
  w: a => write(a.ops || []), ord_one: a => a.p_i ? wrap("requests/" + a.p_i) : { data: null, error: null }, chat_one: a => wrap(a.p_path), mv_one: a => wrap(a.p_path),
  tnow: () => ({ data: new Date().toISOString(), error: null }), maint_state: () => ({ data: { on: false }, error: null }), dev_state: () => ({ data: { ok: true, lock: false }, error: null }),
  tg_data: () => ok(BRP ? { p: bag("tgp") } : { p: bag("tgp"), t: bag("tgt"), s: bag("tgs") }),
  my_lock: () => ok({ h: "", r: false, on: "", hd: "" }),
  hr_data: () => ok({ q: bag("hrq", d => BRP || d.o === 1 || String(d.self || "").toLowerCase() === ME), emp: bag("hremp") }), hr_one: a => { const r = seeing(a.p_c + "/" + a.p_i); return ok(r ? cp(r.data) : null) },
  clean_data: () => ok({ c: bag("clean"), cfg: cp(getD("cleancfg/main")) }), ws_data: () => ok({ f: bag("wsf"), n: bag("wsn"), m: bag("wsm") }),
  log_list: a => { const o = bag("log"); return ok(Object.keys(o).map(i => Object.assign({ lid: i }, o[i])).sort((x, y) => y.ts - x.ts).slice(0, a.p_lim || 150)) },
  doc_log: a => { const L = []; ROWS.forEach((r, p) => { if (colOf(p) === "log" && r.data.c === a.p_c && r.data.id === a.p_i) L.push({ n: r.data.n, op: r.data.op, k: r.data.k, s: r.data.s, ts: r.data.ts }) }); return ok(L.sort((x, y) => x.ts - y.ts)) },
  bt_data: () => { const a = getD("btacc/" + ME) || {}, own = can.role().own, lv = own ? "own" : a.lv === "me" || a.lv === "all" ? a.lv : null, c4 = /^\d{4}$/.test(a.l4 || "") ? a.l4 : null, o = bag("bto"); Object.keys(o).forEach(i => { let n = 0; ROWS.forEach((r, p) => { if (colOf(p) === "bto/" + i + "/x") n++ }); o[i].r = n }); return ok({ lv, card: c4, o: c4 || own || lv === "all" ? o : {}, r: lv || c4 ? bag("btr") : {}, p: lv ? bag("btp") : {}, acc: bag("btacc") }) },
  bt_send: a => { const ids = a.p_ids || [], L = ids.map(i => [i, getD("bto/" + i)]), me = getD("staff/" + ME) || {}, t = Date.now(), by = { e: ME, n: me.name || "" }; if (!L.length || L.some(x => !x[1] || x[1].s)) return fail("P0001", "bt/changed"); const id = "cv-sim" + t, no = nextNo("CV"), amt = Math.round(L.reduce((s, x) => s + x[1].a, 0) * 100) / 100, l4 = L[0][1].l4;
    put("btr/" + id, { no, t: "c", l4, L: L.map(x => Object.assign({ i: x[0], dt: x[1].dt, c: x[1].c, m: x[1].m, a: x[1].a }, x[1].w ? { w: x[1].w } : {})), amt, cur: "SAR", why: "كشف بطاقة الشركة " + l4, by, ts: t, upd: t, st: "wait", h: [Object.assign({ s: "new", at: t }, by)] }); USED.set("btr/" + id, t); L.forEach(x => up("bto/" + x[0], { s: id })); return ok({ id, no, amt, n: L.length }) },
  mkl_stats: () => { const o = {}; Object.keys(bag("mkl")).forEach(i => { o[i] = {}; for (let k = 0; k < 7; k++) o[i][dayOf(Date.now() - k * D)] = 14 + (k * 7) % 11 }); return ok(o) },
  po_rcv_list: () => ok(Object.entries(bag("po", d => ["ship", "port", "cust", "out", "pre", "wh"].indexOf(d.st) >= 0)).map(x => Object.assign({ id: x[0] }, x[1]))),
  db_health: () => { const c = {}; let n = 0; ROWS.forEach((r, p) => { const k = p.split("/")[0], b = JSON.stringify(r.data).length; c[k] = c[k] || { c: k, n: 0, b: 0 }; c[k].n++; c[k].b += b; n += b }); return can.role().own ? ok({ db: n + 4e7, docs: n, n: ROWS.size, b7: 2e6, at: Date.now(), top: Object.values(c).sort((x, y) => y.b - x.b).slice(0, 12) }) : ok(null) },
  dev_admin: () => ok({ locks: {}, keys: [], codes: {}, now: new Date().toISOString() }),
  dc_redate: a => { const o = getD("dclose/" + a.p_id), n = o && o.br + "_" + a.p_dt; if (!o) return fail("P0002", "not-found"); if (n !== a.p_id && ROWS.has("dclose/" + n)) return fail("23505", "date-taken"); const d = Object.assign(cp(o), { dt: a.p_dt, hx: (o.hx || []).concat([{ at: Date.now(), n: (getD("staff/" + ME) || {}).name || "", note: o.dt + ">" + a.p_dt, st: "dt" }]) }), im = getD("dcimg/" + a.p_id); put("dclose/" + a.p_id, null); put("dclose/" + n, d); if (im) { put("dcimg/" + a.p_id, null); put("dcimg/" + n, im) } return ok({ id: n }) },
  // نفس شكل public.rce_data للفرع: نسب كل الفروع، وريالات هذا الفرع وحده
  rce_data: () => { const l = []; if (!BRP) { const s = bag("rcs"), e = bag("rce"); return ok({ a: true, l: Object.keys(e).map(i => ({ id: i, ev: e[i], s: s[i] || null })) }) } ROWS.forEach((r, x) => { if (colOf(x) !== "rce" || r.data.on !== true) return; const ev = r.data, s = ROWS.has("rcs/" + idOf(x)) ? ROWS.get("rcs/" + idOf(x)).data : { d: {}, to: "" }, dy = [], pc = (a, b) => Math.min(999.9, Math.round(a / b * 1000) / 10), p = {}, mp = {}, rp = {}, rpy = {}, od = {}, n = Object.keys(ev.br);
      for (let t = new Date(ev.fr + "T12:00:00").getTime(); dayOf(t) <= ev.to; t += D) dy.push(dayOf(t));
      dy.forEach((y, i) => { if (!s.d[y]) return; p[y] = {}; n.forEach(c => { if (ev.br[c].t[i] > 0) p[y][c] = pc(s.d[y][c] || 0, ev.br[c].t[i]) }); if (s.d[y][CODE] != null) od[y] = s.d[y][CODE] });
      const sum = (c, f) => dy.reduce((a, y, i) => f(y) ? [a[0] + ((s.d[y] || {})[c] || 0), a[1] + (ev.br[c].t[i] || 0)] : a, [0, 0]);
      n.forEach(c => { const a = sum(c, () => true), b = sum(c, y => y <= s.to), y = sum(c, y => y < s.to); if (a[1]) mp[c] = pc(a[0], a[1]); if (b[1]) rp[c] = pc(b[0], b[1]); if (y[1]) rpy[c] = pc(y[0], y[1]) });
      const e = cp(ev); e.br = {}; n.forEach(c => e.br[c] = { n: ev.br[c].n }); const o = { id: idOf(x), ev: e, to: s.to, p, mp, rp, rpy }; if (ev.br[CODE]) o.me = { c: CODE, t: ev.br[CODE].t, m: ev.br[CODE].t.reduce((a, v) => a + v, 0), d: od }; l.push(o) });
    return { data: { a: false, l }, error: null } }
};
const slow = v => READY.then(() => new Promise(ok => setTimeout(() => ok(v), 25)));
// from("docs"): استعلام بسيط بالشكل الذي يستعمله sbcore (مستند واحد، أو ما تغيّر منذ وقت معيّن)
function table() {
  const F = []; let lim = 1e9, desc = false, one = false;
  const run = () => { let L = []; ROWS.forEach((r, p) => { const x = rowOf(p); if (F.every(f => f(x)) && can(x.col, x.id, x.data)) L.push(x) }); L.sort((a, b) => (a.updated_at < b.updated_at ? -1 : a.updated_at > b.updated_at ? 1 : 0) * (desc ? -1 : 1)); L = L.slice(0, lim); return { data: one ? L[0] || null : L, error: null } };
  const q = { select: () => q, eq: (k, v) => { F.push(x => x[k] === v); return q }, gt: (k, v) => { F.push(x => x[k] > v); return q }, gte: (k, v) => { F.push(x => x[k] >= v); return q }, in: (k, v) => { F.push(x => v.indexOf(x[k]) >= 0); return q },
    or: s => { const c = [], re = /(col|path)\.in\.\(((?:"(?:[^"\\]|\\.)*",?)*)\)/g; let m; while ((m = re.exec(s))) c.push([m[1], JSON.parse("[" + m[2] + "]")]); F.push(x => c.some(z => z[1].indexOf(x[z[0]]) >= 0)); return q },
    order: (k, o) => { desc = !!(o && o.ascending === false); return q }, limit: n => { lim = n; return q }, maybeSingle: () => { one = true; return q }, single: () => { one = true; return q }, then: (a, b) => slow(null).then(run).then(a, b) };
  return q;
}
// ---------- الدخول ----------
const AL = new Set();
const sess = () => U0.in ? { access_token: "sim", refresh_token: "sim", token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: "sim-" + (BRP ? CODE : WHO), email: ME, identities: [{}] } } : null;
const store = () => { try { const s = sess(); if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY) } catch (e) {} SIM.save() };
const fire = ev => { store(); const s = sess(); AL.forEach(f => setTimeout(() => f(ev, s), 0)) };
store();
const online = () => { const o = {}; [P.wh, P.acc, P.cs].forEach((w, i) => { o["w" + i] = [{ p: "w-" + w.e, on: true }] }); return o };
function createClient(url, key) {
  return {
    supabaseUrl: url, supabaseKey: key,
    auth: { storageKey: KEY, getSession: () => slow({ data: { session: sess() }, error: null }), getUser: () => slow({ data: { user: sess() && sess().user }, error: null }), refreshSession: () => slow({ data: { session: sess() }, error: null }),
      onAuthStateChange: f => { AL.add(f); setTimeout(() => f("INITIAL_SESSION", sess()), 0); return { data: { subscription: { unsubscribe: () => AL.delete(f) } } } },
      // أي كلمة مرور تدخل (لا تُرسل ولا تُحفظ). حساب آخر من نفس الصفحة = تبديل الحساب على نفس البيانات
      signInWithPassword: c => slow(null).then(() => { const em = String(c.email).toLowerCase(), m = /^(\d{3})@tasooma\.app$/.exec(em), no = { data: { user: null, session: null }, error: { code: "invalid_credentials", message: "Invalid login credentials" } };
        if (em !== ME) { const k = PG === "index" ? (m && brs().some(b => b.slice(0, 3) === m[1]) ? "br" : "") : PG === "admin" ? Object.keys(ACC).find(x => ACC[x].me === em && ACC[x].pg === "admin") : ""; if (!k) return no; tell(k, m ? m[1] : CODE); become(k, m ? m[1] : CODE); return new Promise(() => { }) }
        U0.in = 1; fire("SIGNED_IN"); return { data: { user: sess().user, session: sess() }, error: null } }),
      signUp: () => slow({ data: null, error: { code: "signup_disabled", message: "Signups not allowed" } }), updateUser: () => slow({ data: { user: sess() && sess().user }, error: null }), signOut: () => slow(null).then(() => { U0.in = 0; fire("SIGNED_OUT"); return { error: null } }) },
    rpc: (f, a) => slow(null).then(() => { if (!U0.in && f !== "maint_state") return fail("42501", "permission-denied"); return RPC[f] ? RPC[f](a || {}) : fail("PGRST202", "Could not find the function " + f) }),
    from: () => table(), storage: { from: () => ({ upload: () => slow(fail("sim", "sim")), download: () => slow(fail("sim", "sim")) }) }, functions: { invoke: () => slow(fail("sim", "sim")) },
    channel: name => { const c = { name, L: [], on1: false, on: (t, f, cb) => { c.L.push({ t, f, cb }); return c },
        subscribe: cb => { CH.add(c); setTimeout(() => { if (!CH.has(c)) return; c.on1 = true; if (cb) cb("SUBSCRIBED"); c.L.forEach(l => { if (l.t === "presence" && l.f && l.f.event === "sync") l.cb() }) }, 40); return c },
        presenceState: () => name === "tz-presence" ? online() : {}, track: () => Promise.resolve("ok"), untrack: () => Promise.resolve("ok"), send: () => Promise.resolve("ok"), unsubscribe: () => { c.on1 = false; CH.delete(c); return Promise.resolve("ok") } }; return c },
    removeChannel: c => { if (c) { c.on1 = false; CH.delete(c) } return Promise.resolve("ok") }, removeAllChannels: () => { CH.clear(); return Promise.resolve([]) }, getChannels: () => [...CH],
    realtime: { setAuth: () => Promise.resolve(), isConnected: () => true, connect: () => {}, disconnect: () => {} }
  };
}
self.supabase = { createClient };
SIM.ready = true;
parent.postMessage({ brsim: 1, hi: 1, as: WHO, br: CODE }, "*");
// حساب عمله الأساسي في قسم يظهر بعد وصول إذنه (البنوك والمخزون): يُفتح وحده ما لم يلمس المستخدم الصفحة أو يعد إلى قسم كان مفتوحاً
{ const k = { card: "bt", fin: "bt", stk: "stk" }[WHO], had = U0.ss && U0.ss.tz_tab; let n = 0, off = false; if (k && !had) { addEventListener("pointerdown", () => { off = true }, { once: true, capture: true }); const go = setInterval(() => { const b = document.querySelector('#tzn [data-t="' + k + '"]'); if (b && !off) b.click(); if (b || off || ++n > 40) clearInterval(go) }, 200) } }
