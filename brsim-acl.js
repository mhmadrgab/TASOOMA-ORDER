// 🧪 (v557) المحاكي: من يرى ماذا. نقل مختصر لشرط القراءة can_read في القواعد (القواعد-للنشر/supabase-002_rules.sql)،
// حتى يظهر كل حساب داخل المحاكي بما يراه الحساب الحقيقي نفسه. نقي بلا اتصال، ويقارنه test-brsim-acl.mjs بالقواعد.
// ⚠️ مجموعة جديدة في القواعد = سطر هنا، وإلا لن تظهر في المحاكي.
// get(مسار) ← محتوى المستند أو null · who = { k: "br" فرع | "drv" سائق | "st" حساب لوحة, me: البريد, br, drv }
const NO_FILES = /\/(xf|af)$/;
export function makeAcl(get, who) {
  const me = who.me, br = who.k === "br" ? who.br : "", drv = who.k === "drv" ? who.drv : "", st = who.k === "st";
  const S = () => (st && get("staff/" + me)) || {};
  const role = () => { const s = S(), on = s.enabled === true, v = on && s.v === true, admin = on && !v && s.admin === true, p = s.p || {}; return { on, v, admin, own: admin && s.co === true, p: k => on && p[k] === true, d: on && !v && s.lv === "m" && s.d || "", cw: s.cw === true, be: /@emp\.tasooma\.app$/.test(me) } };
  const by = d => !!(d && d.by && d.by.e === me), brOf = d => !!br && !!d && d.br === br, drvOf = d => !!drv && !!d && d.drv === drv;
  function can(c, i, d) {
    const q = c.split("/"), top = q[0], pid = q[1], sub = q[2];
    if (q.length > 3) return false;
    if (NO_FILES.test(c)) return can(c.slice(0, -1), "0", null);
    if (top === "rsig" || top === "xsig" || top === "msig") return true;/* إشارة بلا محتوى: القراءة بعدها تمر من هنا */
    const R = role(), P = R.p, adm = R.admin, own = R.own, v = R.v, all = st && R.on, any = !!br || !!drv || all;
    if (!any) return false;
    if (R.be && !/^(ava|avaf|dm|grp|call|seen|hrq|push|whdir|ddir|cfg|staff)$/.test(top)) return false;
    const req = adm || P("req") || v, fl = adm || P("fl") || v, cus = adm || P("cus") || v, mt = adm || P("mt") || v, gf = adm || P("req") || P("gm") || P("ga") || v;
    const mkM = own || (P("gm") && !v), mkF = own || P("mf"), mkA = mkM || mkF || v || P("gm"), po = adm || P("po") || P("rcv") || v, dc = own || P("dc"), tg = own || P("tg") || P("tv"), stk = own || P("stk"), sv = own || P("sv");
    const acc = all && get("btacc/" + me) || {}, l4 = /^\d{4}$/.test(acc.l4 || ""), lv = own ? "own" : acc.lv === "me" || acc.lv === "all" ? acc.lv : "";
    const bt = x => !!x && (lv === "own" || lv === "all" || lv === "me" && by(x) || x.t === "c" && by(x) && l4), bto = x => !!x && (lv === "own" || lv === "all" || by(x) && l4);
    const hrFin = own || P("hf") || P("hr"), slf = x => !!x && !!x.self && String(x.self).toLowerCase() === me;
    const hr = x => !!x && (own || P("hr") || P("hs") && (!x.self || /^5\d{8}@emp\.tasooma\.app$/.test(x.self)) || P("hv") && x.k === "lv" && x.nv === true && /^(vf|visa|fin|ok|back)$/.test(x.st)
      || P("hf") && ((x.nf === true || x.k === "adv" || x.k === "rs") && /^(fin|ok|back|end)$/.test(x.st) || x.k === "lv" && x.nv === true && "vp" in x || x.st === "vf") || brOf(x) && !x.self || slf(x));
    const ev = x => !!x && (own || P("hs") || P("ev") || P("pn") || P("hr") || brOf(x)), cs = x => !!x && (adm || P("cs") || v || brOf(x) || all && by(x));
    const task = x => !!x && all && (by(x) || Array.isArray(x.as) && x.as.indexOf(me) >= 0), mnt = x => mt || !!x && !!(x.ap && x.ap.to && x.ap.to.e === me) || brOf(x);
    const gift = x => gf || !!x && P("gift") && (x.st === "ok" || x.st === "set") || brOf(x), mk = (t, id, x) => t === "mkc" ? mkA || !!x && all && Array.isArray(x.tm) && x.tm.indexOf(me) >= 0 : t === "mkt" ? mkA || !!x && all && (x.as === me || by(x)) : t === "mkp" ? all : t === "mkdi" || t === "mkpi" ? mkM || mkF || all && !v && by(get((t === "mkdi" ? "mkd/" : "mkp/") + id)) : mkA || all && by(x);
    const my = br ? "b-" + br : drv ? "d-" + drv : "w-" + me, chatWh = all && (adm || P("req") || P("gm") || v || R.cw || !!(get("whdir/" + me) || {}).w) && !(!own && P("nc"));
    const dm = x => !!x && (chatWh && x.wh === me || brOf(x) || Array.isArray(x.ps) && x.ps.indexOf(my) >= 0), grp = x => !!x && Array.isArray(x.ms) && x.ms.indexOf(my) >= 0;
    const brSt = (a, id) => !!br && brOf(get(a + "/" + id));
    if (sub) switch (top) {
      case "tasks": return task(get("tasks/" + pid)); case "mkt": case "mkd": return mk(top, pid, get(top + "/" + pid));
      case "hrq": { const x = get("hrq/" + pid); return hr(x) && (x.t !== "sk" || own || P("hr") || P("hs") || brOf(x) && !x.self || slf(x)) } case "hrx": return hrFin;
      case "cst": return cs(get("cst/" + pid)); case "brv": case "pnl": return ev(get(top + "/" + pid)); case "btr": case "btx": return bt(get("btr/" + pid)) || top === "btx" && /^mk-/.test(pid) && mk("mkd", pid.slice(3), get("mkd/" + pid.slice(3))); case "bto": return bto(get("bto/" + pid));
      case "dm": return dm(get("dm/" + pid)); case "grp": return grp(get("grp/" + pid)); case "ann": return all || !!br;
      case "giftimg": return sub === "a" && br ? false : gift(get("gifts/" + pid)); case "pods": return req || fl || brSt("requests", pid); case "ledger": return cus; case "poatt": return po; case "mntimg": return mnt(get("mnt/" + pid)); default: return false }
    switch (top) {
      case "stkal": case "stkals": return (own || P("stk") && P("sal")) && i === me;
      case "oil": return fl || drvOf(d); case "odofx": return fl || drvOf(d); case "oilimg": return fl || drvOf(get("oil/" + i)); case "errands": return fl || !!drv && !!d && !!d.asg && d.asg.drv === drv; case "places": return all || !!drv;
      case "pimg": case "pimgf": case "pimgm": case "brx": case "cat": case "seen": return true;
      case "bled": case "bset": return cus || brOf(d); case "bledimg": return cus || brSt("bled", i); case "dclose": return dc || brOf(d); case "dcimg": return dc || !!br && i.slice(0, 3) === br;
      case "wsn": case "wsf": case "wsm": return all && !!d && d.u === me; case "tasks": return task(d);
      case "mkc": case "mkt": case "mkd": case "mkx": case "mkp": case "mkdi": case "mkpi": return mk(top, i, d); case "mkl": return mkA || !!d && all && (by(d) || !!d.tk && (get("mkt/" + d.tk) || {}).as === me); case "mksv": return mkM || P("sv");
      case "hrq": return hr(d); case "hrx": return hrFin; case "hremp": return own || ["hr", "hv", "hf", "hs", "ev", "pn"].some(P) || brOf(d); case "hrfile": return own || P("hr") || P("hv") || P("hf");
      case "rce": case "rcs": case "tgt": case "tgs": return tg; case "tgp": return tg || !!br; case "rcl": return i === "main" ? tg || adm : !!br && i === "b" + br; case "ivl": case "ivlc": case "rclc": return adm;
      case "unf": return adm || P("hs") || v || !!d && P("gift") && /^(ok|rcv|set)$/.test(d.st) || brOf(d) || !!d && all && d.br === "WH" && by(d);
      case "cst": return cs(d); case "csinv": return adm || P("cs") || v || brOf(d) || !!d && d.by === me; case "brv": case "pnl": return ev(d);
      case "btr": case "btp": return bt(d); case "btacc": return own || all && i === me; case "bto": return bto(d);
      case "blc": return all; case "staff": return adm || i === me || !!R.d && !!d && d.d === R.d; case "branches": return adm || v || !!br && i === br;
      case "requests": return req || fl || brOf(d) || !!br && !!d && !!d.tr && d.tr.fr === br || !!drv && !!d && !!d.asg && d.asg.drv === drv; case "pods": return req || fl || brSt("requests", i);
      case "gifts": return gift(d); case "giftimg": return gift(get("gifts/" + i)); case "ledger": case "settlements": return cus; case "mnt": return mnt(d); case "mntimg": return mnt(get("mnt/" + i));
      case "po": case "posup": return po; case "clean": case "cleancfg": case "wrate": return adm || v; case "drivers": return fl || !!drv && i === drv; case "workers": return req || fl;
      case "geo": return fl || !!drv || !!br; case "cars": return fl || !!drv; case "trips": case "fuel": case "trail": return fl || drvOf(d); case "live": return fl || !!br && !!d && Array.isArray(d.b) && d.b.indexOf(br) >= 0;
      case "whdir": case "ship": case "ddir": case "ava": case "avaf": return true; case "meta": return own; case "log": return own || v; case "ann": return all || !!br; case "buy": return req;
      case "dm": return dm(d); case "grp": return grp(d); case "call": return !!d && (d.fr === my || d.to === my); case "push": return !!d && String(d.email || "").toLowerCase() === me;
      case "cfg": return i === "lock" ? own : adm || v || i === "cus" && P("cus"); case "stk": case "stkh": return stk; case "stkv": return sv;
      case "stkpub": return own || /^(meta|a\d)$/.test(i) || !!br && (i === "b" + br || i === "s" + br); default: return false }
  }
  can.role = role; return can;
}
