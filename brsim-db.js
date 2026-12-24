// 🧪 (v554) محاكي الفرع: قاعدة بيانات وهمية في الذاكرة مكان مكتبة sb-lib.js (تستبدلها brsim.html بخريطة الاستيراد).
// تنفّذ نفس النداءات التي يستعملها sbcore.js (q / w / ord_one / chat_one / mv_one / from("docs") / channel / auth) على بيانات brsim-data.js.
// لا يوجد هنا أي fetch ولا WebSocket: ما يكتبه المستخدم يبقى في هذا الإطار ويختفي مع «ابدأ من جديد».
// فيها أيضاً دور المستودع: رد آلي على الدردشة وقراءة الفاتورة، و«الخطوة التالية» و«حدث جديد» من شريط المحاكي في اللوحة (brsimadm.js).
import { matches } from "./sbcore.js";
import { seed, PEOPLE as P, DRV, ITEMS, pic, dayOf } from "./brsim-data.js";

const SIM = window.__brsim, CODE = SIM.code, ME = CODE + "@tasooma.app", U0 = SIM.st;
const D = 864e5, H = 36e5, cp = v => v == null ? v : JSON.parse(JSON.stringify(v)), isO = v => !!v && typeof v === "object" && !Array.isArray(v);
const brs = () => { try { return typeof BR !== "undefined" && Array.isArray(BR) ? BR.slice() : [] } catch (e) { return [] } };
const brnOf = c => brs().find(b => b.slice(0, 3) === c) || c;

// ---------- المستندات ----------
const ROWS = new Map(), USED = new Map(); let LU = 0, GONE = false, SEQ = U0.seq || 200;
const colOf = p => p.slice(0, p.lastIndexOf("/")), idOf = p => p.slice(p.lastIndexOf("/") + 1);
const tick = () => LU = Math.max(Date.now(), LU + 1);
const load = o => { ROWS.clear(); Object.keys(o).forEach(p => ROWS.set(p, { data: o[p], u: Date.now() - 6e5 })) };
load(U0.docs || seed(CODE, brs()));
const saveDocs = () => { const o = {}; ROWS.forEach((r, p) => { if (!/^[rmx]sig\//.test(p)) o[p] = r.data }); U0.seq = SEQ; SIM.setDocs(o) };
const keep = (() => { let t = 0; return () => { if (!t) t = setTimeout(() => { t = 0; if (!GONE) saveDocs() }, 300) } })();
const rowOf = p => { const r = ROWS.get(p); return r ? { path: p, col: colOf(p), id: idOf(p), data: cp(r.data), updated_at: new Date(r.u).toISOString() } : null };

// ---------- التحديث اللحظي ----------
const CH = new Set();
const passes = (f, row) => { const m = /^(col|path|id)=(eq|in)\.(.*)$/.exec(f || ""); if (!m) return true; const v = row[m[1]]; return m[2] === "eq" ? v === m[3] : m[3].replace(/^\(|\)$/g, "").split(",").indexOf(v) >= 0 };
function emit(type, row) {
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
  // رد آلي على رسالة الفرع
  const m = /^dm\/([^/]+)\/msgs$/.exec(c); if (m && !old && d.by === "br") setTimeout(() => say(m[1], "هذا رد تجريبي من المحاكي. رسالتك لم تصل إلى أحد."), 2500);
  // «عرض الفاتورة» في الشكاوى: يرد بفاتورة تجريبية
  if (c === "csinv" && d.st === "w") setTimeout(() => { const a = ITEMS[0], b = ITEMS[3]; put(p, Object.assign({}, d, { st: "ok", r: { tx: 1, at: Date.now(), d: [{ dt: dayOf(Date.now() - 3 * D), s: brnOf(CODE), t: 640, ph: "0500000001", l: [[a[0], a[1], a[2][0], a[3][2], 1, 450], [b[0], b[1], b[2][0], b[3][1], 1, 190]] }] } })) }, 2500);
}
function say(cid, t) {
  const s = ROWS.get("dm/" + cid); if (!s) return false; const ts = Date.now(), n = s.data.whn || "المستودع";
  put("dm/" + cid + "/msgs/simr" + ts, { by: "wh", n, t, ts });
  put("dm/" + cid, Object.assign({}, cp(ROWS.get("dm/" + cid).data), { last: t, lb: "wh", lw: ts, rw: ts, ts, nb: (+s.data.nb || 0) + 1 })); return true;
}

// ---------- ردود المستودع: خطوة واحدة لكل ضغطة، والأحدث لمساً أولاً ----------
const st1 = w => ({ e: w.e, n: w.n, at: Date.now() }), up = (p, x) => put(p, Object.assign({}, cp(ROWS.get(p).data), x));
const STEP = {
  requests: (d, p) => { const now = Date.now(), mine = !!(d.tr && d.tr.fr === CODE);
    if (d.br !== CODE && !mine) return ""; if (d.st === "new" && !mine) { up(p, { st: "prep", upd: now, wk: ["موظف 1"] }); return "بدأ المستودع تجهيز الطلب" }
    if (d.st === "prep" && (!mine || +d.rdy)) { up(p, { st: "go", asg: DRV, dep: now, eta: now + 18 * 6e4, upd: now }); return "خرج السائق بالطلب" }
    if (d.st === "go") { up(p, { st: "done", dlv: now, upd: now, pod: { name: "سالم", at: now, ph: 1 } }); put("pods/" + idOf(p), { img: pic("DELIVERY"), at: now, drv: DRV.drv }); return "سلّم السائق الطلب" }
    if (d.st === "done" && mine) { up(p, { st: "recv", upd: now, rcv: { ok: true, at: now, lines: [] } }); return "أكد الفرع الآخر استلام التحويل" } return "" },
  gifts: (d, p) => d.st === "pend" ? (up(p, { st: "ok", ap: st1(P.req) }), "اعتمد المستودع الهدية") : "",
  unf: (d, p) => d.st === "pend" ? (up(p, { st: "ok", ap: Object.assign(st1(P.sup), { src: { t: "wh", n: "المستودع" } }) }), "اعتمد مشرف الفروع طلب الزي") : d.st === "rcv" ? (up(p, { st: "set", sa: Object.assign(st1(P.acc), { ref: "S-SIM", src: { t: "wh", n: "المستودع" } }), sm: dayOf(Date.now()).slice(0, 7) }), "سوّى المحاسب طلب الزي") : "",
  mnt: (d, p) => d.st === "new" ? (up(p, { st: "ok", plan: { vd: dayOf(Date.now() + D), tech: "فني تجريبي", at: Date.now() } }), "حدد مهندس الصيانة موعد الزيارة") : d.st === "ok" ? (up(p, { st: "go" }), "بدأ تنفيذ الصيانة") : d.st === "go" ? (up(p, { st: "done", fin: { at: Date.now(), note: "تم الإصلاح", cost: 150 } }), "انتهت الصيانة وتنتظر تأكيد الفرع") : "",
  bled: (d, p) => d.k === "out" && d.st === "pend" ? (up(p, { st: "ok", rv: st1(P.acc) }), "اعتمد المحاسب المصروف") : "",
  dclose: (d, p) => d.st === "pend" ? (up(p, { st: "ok", rv: st1(P.acc) }), "اعتمد المحاسب اليومية") : "",
  hrq: (d, p) => { const go = { sup: ["hr", P.sup, "وافق مشرف الفروع على طلب الموظف"], hr: ["fin", P.hr, "وافقت الموارد البشرية على طلب الموظف"], visa: ["fin", P.hr, "انتهت خطوة التأشيرة"], fin: ["ok", P.acc, "اكتمل طلب الموظف"] }[d.st]; if (!go) return "";
    const w = st1(go[1]); up(p, Object.assign({ st: go[0], upd: w.at, h: (d.h || []).concat([{ s: "ok", f: d.st, to: go[0], e: w.e, n: w.n, at: w.at }]) }, go[0] === "ok" ? { fn: w } : {})); return go[2] },
  cst: (d, p) => { const w = st1(P.cs), h = s => (d.h || []).concat([Object.assign({ s }, w)]); if (d.st === "nw") { up(p, { st: "wk", as: w, h: h("tk") }); return "استلمت خدمة العملاء الشكوى" } if (d.st === "wk") { up(p, { st: "dn", rs: Object.assign({ nt: "تم الحل" }, w), h: (d.h || []).concat([Object.assign({ s: "dn", nt: "تم الحل" }, w)]) }); return "أغلقت خدمة العملاء الشكوى" } return "" }
};
SIM.next = () => {
  const L = []; ROWS.forEach((r, p) => { const c = colOf(p); if (STEP[c]) L.push([USED.get(p) || 0, +(r.data.ts || 0), p, c]) }); L.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  for (const x of L) { const t = STEP[x[3]](cp(ROWS.get(x[2]).data), x[2]); if (t) { if (USED.has(x[2])) USED.set(x[2], Date.now()); return { t, no: ROWS.get(x[2]).data.no || "" } } }
  return { t: "لا يوجد شيء ينتظر المستودع الآن", no: "" };
};
SIM.event = k => {
  const now = Date.now(), id = "simEv" + now + "0000", o = brs().map(b => b.slice(0, 3)).filter(c => c !== CODE)[2] || "004";
  const R = [{ k: "T101", c: "أسود", z: "42", q: 4, n: "" }, { k: "T201", c: "أحمر", z: "58", q: 6, n: "" }], base = { dt: dayOf(now), dr: "", gn: "", rows: R, codes: 2, pcs: 10, st: "new", ts: now, by: "wh", no: nextNo("ORD") };
  if (k === "msg") { say(CODE + "__" + P.wh.e, "رسالة تجريبية من المستودع: هل وصل طلبكم؟"); return { t: "وصلت رسالة من المستودع", no: "" } }
  if (k === "ann") { put("ann/" + id, { t: "تعميم تجريبي من الإدارة: هذا شكل التعميم عند الفرع.", by: P.adm.e, n: P.adm.n, ts: now }); return { t: "وصل تعميم جديد", no: "" } }
  if (k === "ord") { put("requests/" + id, Object.assign({ br: CODE, brn: brnOf(CODE) }, base)); USED.set("requests/" + id, now); return { t: "أنشأ المستودع طلباً للفرع", no: base.no } }
  if (k === "tro") { put("requests/" + id, Object.assign({ br: o, brn: brnOf(o), tr: { fr: CODE, frn: brnOf(CODE) } }, base)); return { t: "طُلب من الفرع تحويل بضاعة", no: base.no } }
  if (k === "pay") { put("bled/" + id, { br: CODE, k: "in", amt: 500, dt: dayOf(now), by: { e: P.acc.e, n: P.acc.n }, ts: now, st: "ok", o: 1 }); return { t: "سلّم المحاسب مبلغاً لعهدة الفرع", no: "" } }
  if (k === "near") { let p = ""; ROWS.forEach((r, x) => { if (colOf(x) === "requests" && r.data.br === CODE && r.data.st === "go") p = x }); if (!p) return { t: "لا يوجد طلب في الطريق الآن", no: "" }; up(p, { near: now, eta: now + 3 * 6e4 }); put("live/" + DRV.drv, { lat: 24.7165, lng: 46.6741, ts: now, sp: 22, hd: 160, b: [CODE] }); return { t: "اقترب السائق من الفرع", no: ROWS.get(p).data.no } }
  return { t: "", no: "" };
};
addEventListener("message", e => {
  if (e.source !== parent || !e.data || e.data.brsim !== 1) return; let r = null;
  if (e.data.a === "next") r = SIM.next(); else if (e.data.a === "ev") r = SIM.event(String(e.data.k || ""));
  if (r) parent.postMessage({ brsim: 1, t: r.t, no: r.no }, "*");
});

// ---------- القراءة ----------
const wrap = p => { const r = ROWS.get(p); return { data: r ? { d: cp(r.data), u: r.u } : null, error: null } };
const RPC = {
  q: a => { const L = [], w = a.p_where || []; ROWS.forEach((r, p) => { if (colOf(p) === a.p_col && matches({ w }, r.data)) L.push({ path: p, data: cp(r.data) }) });
    if (a.p_order) { const s = a.p_desc ? -1 : 1; L.sort((x, y) => { const m = getP(x.data, a.p_order), n = getP(y.data, a.p_order); return m === n ? 0 : m === undefined ? 1 : n === undefined ? -1 : m < n ? -s : s }) }
    return { data: a.p_limit != null ? L.slice(0, a.p_limit) : L, error: null } },
  w: a => write(a.ops || []), ord_one: a => a.p_i ? wrap("requests/" + a.p_i) : { data: null, error: null }, chat_one: a => wrap(a.p_path), mv_one: a => wrap(a.p_path),
  tnow: () => ({ data: new Date().toISOString(), error: null }), maint_state: () => ({ data: { on: false }, error: null }), dev_state: () => ({ data: { ok: true, lock: false }, error: null }),
  tg_data: () => { const p = {}; ROWS.forEach((r, x) => { if (colOf(x) === "tgp") p[idOf(x)] = cp(r.data) }); return { data: { p }, error: null } },
  // نفس شكل public.rce_data للفرع: نسب كل الفروع، وريالات هذا الفرع وحده
  rce_data: () => { const l = []; ROWS.forEach((r, x) => { if (colOf(x) !== "rce" || r.data.on !== true) return; const ev = r.data, s = ROWS.has("rcs/" + idOf(x)) ? ROWS.get("rcs/" + idOf(x)).data : { d: {}, to: "" }, dy = [], pc = (a, b) => Math.min(999.9, Math.round(a / b * 1000) / 10), p = {}, mp = {}, rp = {}, rpy = {}, od = {}, n = Object.keys(ev.br);
      for (let t = new Date(ev.fr + "T12:00:00").getTime(); dayOf(t) <= ev.to; t += D) dy.push(dayOf(t));
      dy.forEach((y, i) => { if (!s.d[y]) return; p[y] = {}; n.forEach(c => { if (ev.br[c].t[i] > 0) p[y][c] = pc(s.d[y][c] || 0, ev.br[c].t[i]) }); if (s.d[y][CODE] != null) od[y] = s.d[y][CODE] });
      const sum = (c, f) => dy.reduce((a, y, i) => f(y) ? [a[0] + ((s.d[y] || {})[c] || 0), a[1] + (ev.br[c].t[i] || 0)] : a, [0, 0]);
      n.forEach(c => { const a = sum(c, () => true), b = sum(c, y => y <= s.to), y = sum(c, y => y < s.to); if (a[1]) mp[c] = pc(a[0], a[1]); if (b[1]) rp[c] = pc(b[0], b[1]); if (y[1]) rpy[c] = pc(y[0], y[1]) });
      const e = cp(ev); e.br = {}; n.forEach(c => e.br[c] = { n: ev.br[c].n }); const o = { id: idOf(x), ev: e, to: s.to, p, mp, rp, rpy }; if (ev.br[CODE]) o.me = { c: CODE, t: ev.br[CODE].t, m: ev.br[CODE].t.reduce((a, v) => a + v, 0), d: od }; l.push(o) });
    return { data: { a: false, l }, error: null } }
};
const slow = v => new Promise(ok => setTimeout(() => ok(v), 25));
// from("docs"): استعلام بسيط بالشكل الذي يستعمله sbcore (مستند واحد، أو ما تغيّر منذ وقت معيّن)
function table() {
  const F = []; let lim = 1e9, desc = false, one = false;
  const run = () => { let L = []; ROWS.forEach((r, p) => { const x = rowOf(p); if (F.every(f => f(x))) L.push(x) }); L.sort((a, b) => (a.updated_at < b.updated_at ? -1 : a.updated_at > b.updated_at ? 1 : 0) * (desc ? -1 : 1)); L = L.slice(0, lim); return { data: one ? L[0] || null : L, error: null } };
  const q = { select: () => q, eq: (k, v) => { F.push(x => x[k] === v); return q }, gt: (k, v) => { F.push(x => x[k] > v); return q }, gte: (k, v) => { F.push(x => x[k] >= v); return q }, in: (k, v) => { F.push(x => v.indexOf(x[k]) >= 0); return q },
    or: s => { const c = [], re = /(col|path)\.in\.\(((?:"(?:[^"\\]|\\.)*",?)*)\)/g; let m; while ((m = re.exec(s))) c.push([m[1], JSON.parse("[" + m[2] + "]")]); F.push(x => c.some(z => z[1].indexOf(x[z[0]]) >= 0)); return q },
    order: (k, o) => { desc = !!(o && o.ascending === false); return q }, limit: n => { lim = n; return q }, maybeSingle: () => { one = true; return q }, single: () => { one = true; return q }, then: (a, b) => slow(null).then(run).then(a, b) };
  return q;
}
// ---------- الدخول ----------
const AL = new Set(), KEY = "tz-sb-branch";
const sess = () => U0.in ? { access_token: "sim", refresh_token: "sim", token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: "sim-" + CODE, email: ME, identities: [{}] } } : null;
const store = () => { try { const s = sess(); if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY) } catch (e) {} SIM.save() };
const fire = ev => { store(); const s = sess(); AL.forEach(f => setTimeout(() => f(ev, s), 0)) };
store();
const online = () => { const o = {}; [P.wh, P.acc, P.cs].forEach((w, i) => { o["w" + i] = [{ p: "w-" + w.e, on: true }] }); return o };
function createClient(url, key) {
  return {
    supabaseUrl: url, supabaseKey: key,
    auth: { storageKey: KEY, getSession: () => slow({ data: { session: sess() }, error: null }), getUser: () => slow({ data: { user: sess() && sess().user }, error: null }), refreshSession: () => slow({ data: { session: sess() }, error: null }),
      onAuthStateChange: f => { AL.add(f); setTimeout(() => f("INITIAL_SESSION", sess()), 0); return { data: { subscription: { unsubscribe: () => AL.delete(f) } } } },
      // أي كلمة مرور تفتح الفرع (لا تُرسل ولا تُحفظ). اختيار فرع آخر = بيانات تجريبية جديدة لذلك الفرع بإعادة فتح الصفحة
      signInWithPassword: c => slow(null).then(() => { const m = /^(\d{3})@tasooma\.app$/.exec(String(c.email).toLowerCase()); if (m && m[1] !== CODE && brs().some(b => b.slice(0, 3) === m[1])) { GONE = true; U0.code = m[1]; U0.in = 1; SIM.setDocs(null); parent.postMessage({ brsim: 1, br: m[1] }, "*"); location.reload(); return new Promise(() => { }) } if (!m || m[1] !== CODE) return { data: { user: null, session: null }, error: { code: "invalid_credentials", message: "Invalid login credentials" } }; U0.in = 1; fire("SIGNED_IN"); return { data: { user: sess().user, session: sess() }, error: null } }),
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
