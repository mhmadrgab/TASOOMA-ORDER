// 📊 استوديو التسويق — صفحة «الأداء» (v389): أرقام أولاً. فترة واحدة تختارها، خمسة أرقام كبيرة، ثم جدول واحد بأربعة مستويات
// (القنوات ← الحملات ← الإعلانات ← المؤثرون) وعلى كل صف قرار واضح. HTML من الحالة فقط، والحساب كله في perf() بـ mkt-core.js.
// الأزرار: prg الفترة · plv المستوى · pch قناة ← إعلاناتها · open حملة · topen إعلان · pone مؤثر (أفعال موجودة في mkt.js).
import {E, N, money, big, pct, dmy, dm, CST, TST, CLR, ADS, PRG, perf, perfRange, perfLinks, LKP, lab} from "./mkt-core.js";

const num = v => `<bdi dir="ltr">${v}</bdi>`;
const f2 = v => v == null ? "—" : num(v >= 100 ? money(v) : v.toFixed(2));
const f1 = v => v == null ? "—" : num(v.toFixed(1));
const mny = v => num(money(v));
const cnt = v => N(v) > 0 ? num(big(v)) : "—";
const chName = k => k === "-" ? "بلا منصة محددة" : E(ADS[k] || k);
// القرار على الصف: [الكلاس، النص]
const DEC = {up: ["up", "زِد الميزانية"], ok: ["ok", "استمر"], cut: ["cut", "راجع أو أوقف"], na: ["na", "بيانات لا تكفي"]};
const DECC = {up: ["up", "مربحة · زِد"], ok: ["ok", "راقب"], cut: ["cut", "بلا أثر · راجع"], na: ["na", "بيانات لا تكفي"]};
const DECI = {up: ["up", "كرّر التعاون"], ok: ["ok", "مقبول"], cut: ["cut", "مكلف · راجع"], na: ["na", "بيانات لا تكفي"]};
const dec = (T, d) => { const x = T[d] || T.na; return `<span class="mpf-dc ${x[0]}">${x[1]}</span>` };
const td = (l, v, cls) => `<td${cls ? ` class="${cls}"` : ""}><small class="mpf-l">${l}</small>${v}</td>`;
const rb = (q, i, inner, extra) => `<button type="button" class="mpf-rb" data-mkq="${q}"${i != null ? ` data-mki="${E(i)}"` : ""}${extra || ""}>${inner}</button>`;

// ---------- الأرقام الكبيرة ----------
export function hero(A, P, short) {// (v444) short = أربعة أرقام في صفحة «اليوم» (بلا «إنفاق يحتاج مراجعة»)
  const t = P.tot, s = P.sales, has = s && !s.wait, parts = [t.ad ? "إعلانات " + money(t.ad) : "", t.inf ? "مؤثرون " + money(t.inf) : "", t.oth ? "أخرى " + money(t.oth) : ""].filter(Boolean).join(" · ");
  const delta = has && s.up != null ? `<i class="mpf-dl ${s.up >= 0 ? "up" : "dn"}">${num((s.up >= 0 ? "+" : "") + s.up + "%")}</i>` : "";
  const noSales = !A.role.mgr ? "تظهر لمدير التسويق فقط" : s && s.wait ? "ملف قيمة المبيعات لم يصل إلى هذه الفترة بعد" : "تظهر بعد رفع ملف قيمة المبيعات في «تحليل المخزون»";
  return `<section class="mpf-hero${short ? " c4" : ""}" aria-label="ملخّص الفترة">
  <div class="mpf-k main"><small>الإنفاق</small><b>${mny(t.a)}<em>ريال</em></b><span>${parts || "لا إنفاق مسجّل في هذه الفترة"}</span></div>
  <div class="mpf-k"><small>مبيعات الفروع</small><b>${has ? mny(s.cur) : "—"}${has ? "<em>ريال</em>" : ""}${delta}</b><span>${has ? (s.pok ? "مقابل " + money(s.prev) + " في الفترة السابقة" : "لا بيانات كافية للفترة السابقة") + (s.part ? " · حتى " + dm(s.last) : "") : noSales}</span></div>
  <div class="mpf-k"><small>مبيعات لكل ريال إنفاق</small><b>${P.roas == null ? "—" : f1(P.roas)}</b><span>${P.roas == null ? "تُحسب عند توفّر الإنفاق والمبيعات معاً" : "إجمالي مبيعات الفترة ÷ إجمالي الإنفاق"}</span></div>
  <div class="mpf-k"><small>تكلفة النقرة</small><b>${f2(t.cpc)}${t.cpc == null ? "" : "<em>ريال</em>"}</b><span>${t.ck || t.vw ? big(t.ck) + " نقرة · " + big(t.vw) + " مشاهدة" + (t.cpm == null ? "" : " · الألف بـ " + t.cpm.toFixed(1)) : "سجّل المشاهدات والنقرات مع صرف كل يوم"}${t.lk ? " · " + big(t.lk) + " نقرة حقيقية على روابط التتبّع" : ""}</span></div>
  ${short ? "" : `<div class="mpf-k${P.review > 0 ? " warn" : ""}"><small>إنفاق يحتاج مراجعة</small><b>${mny(P.review)}<em>ريال</em></b><span>${P.review > 0 ? pct(P.review, t.a) + "% من الإنفاق أغلى من المتوسط بوضوح" : "لا شيء أغلى من المتوسط بوضوح"}</span></div>`}
  </section>`;
}

// ---------- الرسم: أعمدة الإنفاق وخط المبيعات ----------
function chart(P) {
  const L = P.series; if (L.length < 2) return "";
  const W = 720, H = 170, pt = 14, pb = 22, ih = H - pt - pb, mA = Math.max.apply(null, L.map(x => x.a).concat([1])), sv = L.filter(x => x.s != null), mS = sv.length ? Math.max.apply(null, sv.map(x => x.s).concat([1])) : 0;
  const bw = W / L.length, x0 = i => W - (i + 1) * bw, y = (v, m) => pt + ih - (v / m) * ih;// من اليمين لليسار: الأقدم يميناً
  const bars = L.map((x, i) => x.a > 0 ? `<rect x="${(x0(i) + bw * 0.18).toFixed(1)}" y="${y(x.a, mA).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${(pt + ih - y(x.a, mA)).toFixed(1)}" rx="${Math.min(4, bw * 0.2).toFixed(1)}"><title>${dm(x.d)} · ${money(x.a)}</title></rect>` : "").join("");
  const pts = mS ? L.map((x, i) => x.s == null ? null : [(x0(i) + bw / 2).toFixed(1), y(x.s, mS).toFixed(1)]).filter(Boolean) : [];
  const line = pts.length > 1 ? `<polyline points="${pts.map(p => p.join(",")).join(" ")}"/>${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6"/>`).join("")}` : "";
  return `<section class="mpf-bx mpf-ch"><h3>${P.step > 1 ? "الإنفاق والمبيعات أسبوعياً" : "الإنفاق والمبيعات يوماً بيوم"}<span class="mpf-lg"><i class="a"></i>الإنفاق${mS ? `<i class="s"></i>مبيعات الفروع` : ""}</span></h3>
  <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="رسم الإنفاق والمبيعات"><line class="ax" x1="0" y1="${pt + ih}" x2="${W}" y2="${pt + ih}"/><g class="br">${bars}</g><g class="ln">${line}</g></svg>
  <div class="mpf-ax"><span>${num(dm(L[0].d))}</span><span>أعلى إنفاق ${money(mA)}${mS ? " · أعلى مبيعات " + money(mS) : ""}</span><span>${num(dm(L[L.length - 1].d))}</span></div></section>`;
}

// ---------- القرار الآن ----------
function tips(A, P) {
  const out = [], nm = r => `<bdi data-notr>${E(r.n)}</bdi>`, M = A.M;
  const miss = Array.from(M.T.values()).filter(x => x.r === "ad" && x.st === "doing" && (!x.sd || x.sd <= A.t) && !Array.from(M.X.values()).some(e => e.tk === x.id && e.dt === A.t));
  if (miss.length && !A.role.ro) out.push(["info", "سجّل صرف اليوم", miss.length === 1 ? `إعلان ${nm({n: miss[0].t})} بلا صرف مسجّل اليوم.` : `${miss.length} إعلانات جارية بلا صرف مسجّل اليوم.`, rb("topen", miss[0].id, "افتح الإعلان")]);
  const up = P.ads.filter(r => r.d === "up")[0], cut = P.ads.filter(r => r.d === "cut")[0], av = P.tot.cpc;
  if (up) out.push(["up", "زِد الميزانية", `${nm(up)} على ${chName(up.ap)}: ${up.cpc != null ? "تكلفة النقرة " + up.cpc.toFixed(2) + " ريال" + (av ? "، والمتوسط " + av.toFixed(2) : "") : "تكلفة الألف مشاهدة " + up.cpm.toFixed(1) + " ريال"}.`, rb("topen", up.tid, "افتح الإعلان")]);
  if (cut) out.push(["cut", "راجع أو أوقف", `${nm(cut)} على ${chName(cut.ap)}: ${cut.cpc != null ? "تكلفة النقرة " + cut.cpc.toFixed(2) + " ريال" + (av ? "، والمتوسط " + av.toFixed(2) : "") : "تكلفة الألف مشاهدة " + cut.cpm.toFixed(1) + " ريال"}، وصُرف عليه ${money(cut.a)} ريال.`, rb("topen", cut.tid, "افتح الإعلان")]);
  const cb = P.cm.filter(r => r.d === "up").sort((a, b) => b.ir - a.ir)[0], cw = P.cm.filter(r => r.d === "cut")[0];
  if (cb) out.push(["up", "حملة مربحة", `${nm(cb)}: كل ريال إنفاق أضاف ${cb.ir.toFixed(1)} ريال مبيعات فوق المعتاد.`, rb("open", cb.id, "افتح الحملة")]);
  if (cw) out.push(["cut", "حملة بلا أثر واضح", `${nm(cw)}: مبيعات أيامها أقل من المعتاد قبلها، وصُرف عليها ${money(cw.a)} ريال.`, rb("open", cw.id, "افتح الحملة")]);
  const ib = P.inf.filter(r => r.d === "cut")[0]; if (ib) out.push(["cut", "مؤثر مكلف", `${nm(ib)}: الألف مشاهدة بـ ${ib.cpm.toFixed(1)} ريال، أعلى من بقية المؤثرين بوضوح.`, ""]);
  if (!out.length) return `<section class="mpf-bx mpf-tp"><h3>القرار الآن</h3><p class="ms-mu">لا توصيات في هذه الفترة. تظهر التوصيات عند تسجيل المشاهدات والنقرات مع صرف كل يوم لإعلانين على الأقل.</p></section>`;
  return `<section class="mpf-bx mpf-tp"><h3>القرار الآن</h3><div class="mpf-tg">${out.slice(0, 4).map(x => `<div class="mpf-ti ${x[0]}"><b>${x[1]}</b><p>${x[2]}</p>${x[3]}</div>`).join("")}</div></section>`;
}

// ---------- الجدول ----------
const LV = [["ch", "القنوات"], ["cm", "الحملات"], ["ad", "الإعلانات"], ["inf", "المؤثرون"], ["lk", "الروابط"]];
function table(A, P) {
  const S = A.S, lv = LV.some(x => x[0] === S.pl) ? S.pl : "ch", t = P.tot; let head = "", rows = "", foot = "", grp = "", note = "";
  const share = a => `<span class="mpf-sh"><i style="width:${Math.min(100, pct(a, t.a))}%"></i></span>${num(pct(a, t.a) + "%")}`;
  if (lv === "ch") {
    head = ["القناة", "الإنفاق", "الحصة", "المشاهدات", "تكلفة الألف", "النقرات", "تكلفة النقرة", "القرار"];
    rows = P.ch.map(r => `<tr><th scope="row">${rb("pch", r.k, chName(r.k) + `<i class="mpf-go" aria-hidden="true">‹</i>`)}</th>${td(head[1], mny(r.a), "n")}${td(head[2], share(r.a), "n")}${td(head[3], cnt(r.vw), "n")}${td(head[4], f2(r.cpm), "n")}${td(head[5], cnt(r.ck), "n")}${td(head[6], f2(r.cpc), "n")}${td(head[7], dec(DEC, r.d))}</tr>`).join("")
      + (t.inf ? `<tr><th scope="row">${rb("plv", null, `المؤثرون<i class="mpf-go" aria-hidden="true">‹</i>`, ` data-mkv="inf"`)}</th>${td(head[1], mny(t.inf), "n")}${td(head[2], share(t.inf), "n")}${td(head[3], cnt(P.inf.reduce((a, r) => a + r.v, 0)), "n")}<td class="x"></td><td class="x"></td><td class="x"></td><td class="x"></td></tr>` : "")
      + (t.oth ? `<tr><th scope="row"><span class="mpf-pl">تصوير وإنتاج ومصروفات أخرى</span></th>${td(head[1], mny(t.oth), "n")}${td(head[2], share(t.oth), "n")}<td class="x"></td><td class="x"></td><td class="x"></td><td class="x"></td><td class="x"></td></tr>` : "");
    foot = `<tr><th scope="row">الإجمالي</th>${td(head[1], mny(t.a), "n")}${td(head[2], num("100%"), "n")}${td(head[3], cnt(t.vw), "n")}${td(head[4], f2(t.cpm), "n")}${td(head[5], cnt(t.ck), "n")}${td(head[6], f2(t.cpc), "n")}<td class="x"></td></tr>`;
    note = "اضغط على القناة لترى إعلاناتها. القرار بمقارنة تكلفة النقرة بمتوسط القنوات.";
  } else if (lv === "cm") {
    const sal = A.role.mgr; head = ["الحملة", "الحالة", "الميزانية", "الإنفاق", "المشاهدات", "النقرات"].concat(sal ? ["مبيعات أيامها", "الزيادة عن المعتاد", "عائد الريال", "القرار"] : []);
    grp = sal ? `<tr class="mpf-gr"><td></td><td colspan="5">ما سجّله الفريق من المنصات</td><td colspan="4" class="real">أرقام تاسومة الفعلية</td></tr>` : "";
    rows = P.cm.map(r => `<tr><th scope="row">${rb("open", r.id, `<i class="mpf-dot" style="background:${CLR[N(r.cl) % CLR.length]}"></i><bdi data-notr>${E(r.n)}</bdi>`)}</th>${td(head[1], `<span class="mpf-st ${E(r.st)}">${CST[r.st] || "—"}</span>`)}${td(head[2], r.bud ? mny(r.bud) : "—", "n")}${td(head[3], mny(r.a), "n")}${td(head[4], cnt(r.vw), "n")}${td(head[5], cnt(r.ck), "n")}${sal ? td(head[6], r.cur == null ? "—" : mny(r.cur), "n real") + td(head[7], r.lift == null ? "—" : `<span class="${r.lift >= 0 ? "pos" : "neg"}">${num((r.lift >= 0 ? "+" : "−") + money(Math.abs(r.lift)))}</span>`, "n real") + td(head[8], r.ir == null ? "—" : f1(r.ir), "n real") + td(head[9], dec(DECC, r.d), "real") : ""}</tr>`).join("");
    note = sal ? "«الزيادة عن المعتاد» = مبيعات أيام الحملة ناقص متوسط مبيعات الأيام التي سبقتها. «عائد الريال» = تلك الزيادة ÷ الإنفاق. تقدير وليس تتبعاً لكل عملية بيع." : "أرقام المبيعات تظهر لمدير التسويق فقط.";
  } else if (lv === "ad") {
    const pc = S.pc && P.ads.some(r => r.ap === S.pc) ? S.pc : "", L = pc ? P.ads.filter(r => r.ap === pc) : P.ads;
    head = ["الإعلان", "المنصة", "الحالة", "ميزانيته", "الإنفاق", "المشاهدات", "تكلفة الألف", "النقرات", "تكلفة النقرة", "نقرات الرابط", "القرار"];
    rows = L.map(r => { const c = A.M.C.get(r.c); return `<tr><th scope="row">${rb("topen", r.tid, `<bdi data-notr>${E(r.n)}</bdi>${c ? `<small data-notr>${E(c.n)}</small>` : ""}`)}</th>${td(head[1], chName(r.ap))}${td(head[2], `<span class="mpf-st ${E(r.st)}">${TST[r.st] || "—"}</span>`)}${td(head[3], r.bud ? mny(r.bud) : "—", "n")}${td(head[4], mny(r.a), "n")}${td(head[5], cnt(r.vw), "n")}${td(head[6], f2(r.cpm), "n")}${td(head[7], cnt(r.ck), "n")}${td(head[8], f2(r.cpc), "n")}${td(head[9], cnt(r.lk), "n")}${td(head[10], dec(DEC, r.d))}</tr>` }).join("");
    grp = pc ? `<tr class="mpf-fl"><td colspan="11">إعلانات ${chName(pc)} فقط ${rb("pch", "", "عرض كل المنصات")}</td></tr>` : "";
    note = "كل صف = إعلان على منصة واحدة. القرار بمقارنة تكلفة النقرة بمتوسط الإعلانات (20 نقرة على الأقل). «نقرات الرابط» = ما عدّته روابط التتبّع فعلاً.";
  } else if (lv === "inf") {
    head = ["المؤثر", "الاتفاقات", "المبلغ", "بانتظار التحويل", "المشاهدات", "تكلفة الألف", "نقرات الرابط", "تكلفة نقرة الرابط", "القرار"];
    rows = P.inf.map(r => `<tr><th scope="row">${rb("pone", null, `<bdi data-notr>${E(r.n)}</bdi>`, ` data-mkv="${E(r.n)}"`)}</th>${td(head[1], num(r.nd), "n")}${td(head[2], mny(r.a), "n")}${td(head[3], r.wait ? mny(r.wait) : "—", "n")}${td(head[4], cnt(r.v), "n")}${td(head[5], f2(r.cpm), "n")}${td(head[6], cnt(r.lk), "n")}${td(head[7], f2(r.cpl), "n")}${td(head[8], dec(DECI, r.d))}</tr>`).join("");
    note = "الاتفاقات المعتمدة في الفترة. المشاهدات من «نتائج المؤثر» التي يسجّلها الفريق بعد النشر، ونقرات الرابط من رابط التتبّع الذي وضعه المؤثر.";
  } else {// 🔗 (v390) الروابط
    head = ["الرابط", "المنصة", "مرتبط بـ", "نقرات الفترة", "كل النقرات", "الحالة"];
    rows = (P.links || []).map(r => { const c = A.M.C.get(r.c), q = r.tid ? "topen" : r.did ? "dopen" : "", id = r.tid || r.did, nm = r.n ? `<bdi data-notr>${E(r.n)}</bdi>` : E(lab(LKP, r.ap)), sub = `<small><bdi dir="ltr" data-notr>/l/${E(r.id)}</bdi>${c ? ` · <span data-notr>${E(c.n)}</span>` : ""}</small>`;
      return `<tr><th scope="row">${q ? rb(q, id, nm + sub) : `<span class="mpf-pl">${nm}</span>` + sub}</th>${td(head[1], E(lab(LKP, r.ap)))}${td(head[2], (r.k === "inf" ? "مؤثر: " : "إعلان: ") + `<bdi data-notr>${E(r.ref || "—")}</bdi>`)}${td(head[3], cnt(r.lk), "n")}${td(head[4], cnt(r.all), "n")}${td(head[5], `<span class="mpf-st ${r.off ? "" : "live"}">${r.off ? "العدّ موقوف" : "يعمل"}</span>`)}</tr>` }).join("");
    foot = rows ? `<tr><th scope="row">الإجمالي</th><td class="x"></td><td class="x"></td>${td(head[3], cnt(t.lk), "n")}${td(head[4], cnt((P.links || []).reduce((a, r) => a + r.all, 0)), "n")}<td class="x"></td></tr>` : "";
    note = "روابط التتبّع التي يحق لك رؤيتها. النقرات حقيقية يعدّها سيرفر المنصة عند فتح الرابط، بلا تكرار نفس الزائر خلال نصف ساعة وبلا برامج المعاينة، ولا يُحفظ أي شيء عن الزائر.";
  }
  const n = head.length;
  return `<section class="mpf-bx mpf-tb"><div class="mpf-th"><h3>التفاصيل</h3><div class="ms-seg" role="tablist" aria-label="مستوى التفاصيل">${LV.map(x => `<button type="button" role="tab" class="${lv === x[0] ? "on" : ""}" aria-selected="${lv === x[0]}" data-mkq="plv" data-mkv="${x[0]}">${x[1]}</button>`).join("")}</div></div>
  ${rows ? `<div class="mpf-tw"><table class="mpf-t c${n}"><thead>${grp}<tr>${head.map((h, i) => `<th scope="col"${i ? "" : ' class="f"'}>${h}</th>`).join("")}</tr></thead><tbody>${rows}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ""}</table></div><p class="mpf-nt">${note}</p>`
    : `<div class="ms-e"><b>لا بيانات في هذه الفترة</b><span>${lv === "lk" ? "لا روابط تتبّع بعد. أنشئ رابطاً من صفحة الإعلان أو اتفاق المؤثر." : lv === "inf" ? "لا اتفاقات معتمدة مع مؤثرين في الفترة المختارة." : lv === "ad" ? "لا صرف يومي مسجّل على إعلانات في الفترة المختارة." : "لا إنفاق مسجّل في الفترة المختارة."}</span></div>`}</section>`;
}

export function perfPage(A) {
  const S = A.S, rg = perfRange(S.pr, A.t, A.M), P = perfLinks(A.M, perf(A.M, rg, A.t));// 🔗 (v390) نقرات روابط التتبّع
  const bar = `<div class="mpf-top"><div><small class="mpf-rg">${rg.n === 1 ? num(dmy(rg.from)) : num(dmy(rg.from)) + " ← " + num(dmy(rg.to)) + " · " + rg.n + " يوماً"}</small></div><span class="ms-sp"></span>
  <div class="ms-seg" role="tablist" aria-label="الفترة">${PRG.map(x => `<button type="button" role="tab" class="${rg.k === x[0] ? "on" : ""}" aria-selected="${rg.k === x[0]}" data-mkq="prg" data-mkv="${x[0]}">${x[1]}</button>`).join("")}</div></div>`;
  if (!A.M.C.size) return `<div class="mpf">${bar}<div class="ms-e"><b>لا حملات بعد</b><span>أنشئ أول حملة وسجّل صرفها، وستظهر الأرقام هنا تلقائياً.</span>${A.role.mgr && !A.role.ro ? `<button type="button" class="ms-b p" data-mkq="new">＋ حملة جديدة</button>` : ""}</div></div>`;
  return `<div class="mpf">${bar}${hero(A, P)}${tips(A, P)}${chart(P)}${table(A, P)}
  <details class="mpf-how"><summary>كيف تُحسب هذه الأرقام؟</summary><ul><li>الإنفاق: كل مصروف مسجّل على الحملات في الفترة، مع اتفاقات المؤثرين المعتمدة.</li><li>المشاهدات والنقرات: ما يسجّله الفريق مع صرف كل يوم من مدير الإعلانات في كل منصة.</li><li>مبيعات الفروع: من ملف قيمة المبيعات المرفوع في «تحليل المخزون»، لكل الفروع معاً.</li><li>نقرات الرابط: يعدّها سيرفر المنصة فعلاً عند فتح رابط التتبّع، فهي رقم تاسومة لا رقم المنصة.</li><li>القرار: مقارنة تكلفة كل صف بمتوسط الصفوف. أرخص من المتوسط بربع أو أكثر = «زِد»، وأغلى بأربعين بالمئة أو أكثر = «راجع».</li><li>هذه مقارنة وتقدير من أرقام مسجّلة، وليست تتبعاً لكل عميل وكل عملية بيع.</li></ul></details></div>`;
}

export const PCSS = `
.mpf{display:block;min-width:0}.mpf-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px}.mpf-h{margin:0;font-size:22px;font-weight:800;line-height:1.2}.mpf-top small{color:var(--mut);font-size:13px}
.mpf-hero{display:grid;grid-template-columns:1.25fr repeat(4,minmax(0,1fr));gap:1px;background:rgba(255,255,255,.1);border-radius:20px;overflow:hidden;margin:0 0 14px;box-shadow:0 18px 40px -24px rgba(29,23,32,.7)}
.mpf-k{background:#1d1720;color:#fffaf3;padding:18px 18px 16px;display:grid;gap:4px;align-content:start;min-width:0}.mpf-k.main{background:linear-gradient(135deg,#3d2b40,#1d1720)}
.mpf-k small{font-size:13px;color:rgba(255,250,243,.66);font-weight:600}.mpf-k b{font-size:30px;font-weight:800;line-height:1.15;font-variant-numeric:tabular-nums;display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}.mpf-k.main b{font-size:36px}
.mpf-k b em{font-style:normal;font-size:13px;font-weight:600;color:rgba(255,250,243,.6)}.mpf-k span{font-size:12px;line-height:1.6;color:rgba(255,250,243,.6)}.mpf-k.warn b{color:#f6c770}
.mpf-dl{font-style:normal;font-size:12px;font-weight:800;padding:2px 8px;border-radius:99px;align-self:center}.mpf-dl.up{background:rgba(164,180,110,.22);color:#b9c68a}.mpf-dl.dn{background:rgba(236,128,112,.2);color:#f1a5a0}
.mpf-bx{background:var(--card);border:1px solid var(--line);border-radius:var(--rad);padding:16px;margin:0 0 14px;min-width:0}.mpf-bx h3{margin:0 0 12px;font-size:16px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.mpf-lg{margin-inline-start:auto;display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--mut)}.mpf-lg i{width:10px;height:10px;border-radius:3px;display:inline-block}.mpf-lg i.a{background:var(--acc,#8a5a83)}.mpf-lg i.s{background:var(--ok);border-radius:50%;margin-inline-start:8px}
.mpf-ch svg{display:block;width:100%;height:170px}.mpf-ch .ax{stroke:var(--line);stroke-width:1}.mpf-ch .br rect{fill:var(--acc,#8a5a83);opacity:.85}.mpf-ch .ln polyline{fill:none;stroke:var(--ok);stroke-width:2.2;vector-effect:non-scaling-stroke;stroke-linejoin:round}.mpf-ch .ln circle{fill:var(--ok)}
html.tz-en .mpf-ch svg{transform:scaleX(-1)}.mpf-ax{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:var(--mut);margin-top:4px}
.mpf-tg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.mpf-ti{border:1px solid var(--line);border-inline-start:4px solid var(--mut);border-radius:12px;padding:12px 14px;display:grid;gap:4px;align-content:start;min-width:0}
.mpf-ti b{font-size:14px}.mpf-ti p{margin:0;font-size:13px;line-height:1.7;color:var(--mut)}.mpf-ti.up{border-inline-start-color:var(--ok)}.mpf-ti.up b{color:var(--ok)}.mpf-ti.cut{border-inline-start-color:var(--r)}.mpf-ti.cut b{color:var(--r)}.mpf-ti.info{border-inline-start-color:var(--w)}.mpf-ti.info b{color:var(--w)}
.mpf-ti .mpf-rb{justify-self:start;font-size:13px;font-weight:700;color:var(--acc,#8a5a83);padding:2px 0}
.mpf-th{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 12px}.mpf-th h3{margin:0}.mpf-th .ms-seg{margin-inline-start:auto}
.mpf-tw{overflow-x:auto;margin:0 -4px}.mpf-t{width:100%;border-collapse:collapse;font-size:14px}.mpf-t th,.mpf-t td{padding:11px 10px;text-align:start;border-bottom:1px solid var(--line);white-space:nowrap}
.mpf-t thead th{font-size:12px;font-weight:700;color:var(--mut);padding-top:6px;padding-bottom:8px}.mpf-t tbody th{font-weight:700;white-space:normal;min-width:150px}.mpf-t td.n{font-variant-numeric:tabular-nums}.mpf-t tbody tr:hover{background:var(--soft)}
.mpf-t tfoot th,.mpf-t tfoot td{border-bottom:0;border-top:2px solid var(--line);font-weight:800}.mpf-l{display:none}
.mpf-gr td{font-size:11px;font-weight:700;color:var(--mut);padding:4px 10px;border-bottom:0;text-align:center;background:var(--soft)}.mpf-gr td:first-child{background:none}.mpf-gr td.real,.mpf-t td.real{background:rgba(111,125,69,.1)}.mpf-gr td.real{color:var(--ok)}
.mpf-fl td{font-size:13px;color:var(--mut);background:var(--soft);white-space:normal}.mpf-fl .mpf-rb{display:inline;color:var(--acc,#8a5a83);font-weight:700;margin-inline-start:8px}
.mpf-rb{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;max-width:100%;border-radius:6px}.mpf-rb:hover{color:var(--acc,#8a5a83)}.mpf-rb:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.mpf-rb small{flex:1 1 100%;font-size:12px;font-weight:600;color:var(--mut)}.mpf-go{font-style:normal;color:var(--mut);font-size:16px}html.tz-en .mpf-go{transform:scaleX(-1)}.mpf-dot{width:9px;height:9px;border-radius:50%;flex:0 0 9px}.mpf-pl{color:var(--mut)}
.mpf-sh{display:inline-block;vertical-align:middle;width:54px;height:6px;border-radius:99px;background:var(--soft2);overflow:hidden;margin-inline-end:8px}.mpf-sh i{display:block;height:100%;background:var(--acc,#8a5a83);border-radius:99px}
.mpf-dc{display:inline-flex;align-items:center;min-height:26px;padding:0 10px;border-radius:99px;font-size:12px;font-weight:800;white-space:nowrap}.mpf-dc.up{background:rgba(111,125,69,.16);color:var(--ok)}.mpf-dc.cut{background:rgba(196,54,43,.12);color:var(--r)}.mpf-dc.ok{background:var(--soft2);color:var(--ink)}.mpf-dc.na{color:var(--mut);font-weight:600;padding:0}
.mpf-st{font-size:12px;font-weight:700;color:var(--mut)}.mpf-st.live,.mpf-st.doing{color:var(--ok)}.mpf-st.rev{color:var(--w)}.mpf-t .pos{color:var(--ok);font-weight:700}.mpf-t .neg{color:var(--r);font-weight:700}
.mpf-nt{margin:10px 0 0;font-size:12px;line-height:1.7;color:var(--mut)}.mpf-how{margin:0 0 14px;font-size:13px;color:var(--mut)}.mpf-how summary{cursor:pointer;font-weight:700;padding:6px 0}.mpf-how ul{margin:6px 0 0;padding-inline-start:20px;line-height:1.9}
[data-theme=dark] .mpf-k{background:#261c28}[data-theme=dark] .mpf-k.main{background:linear-gradient(135deg,#3d2b40,#261c28)}[data-theme=dark] .mpf-hero{box-shadow:none;border:1px solid var(--line)}
.mpf-hero.c4{grid-template-columns:1.25fr repeat(3,minmax(0,1fr))}.mpf-top .mpf-rg{font-size:14px;font-weight:700;color:var(--ink)}.mpf-top.mtd{margin:0 0 10px}.mpf-top.mtd .mpf-h{font-size:16px}.mpf-top.mtd .ms-b{margin-inline-start:4px}
@media (max-width:1100px){.mpf-hero{grid-template-columns:repeat(2,minmax(0,1fr))}.mpf-k.main{grid-column:1/-1}.mpf-hero.c4{grid-template-columns:repeat(2,minmax(0,1fr))}.mpf-hero.c4 .mpf-k.main{grid-column:auto}}
@media (max-width:760px){.mpf-top .ms-seg,.mpf-th .ms-seg{flex:1 1 100%;margin:0}.mpf-k{padding:14px}.mpf-k b{font-size:24px}.mpf-k.main b{font-size:30px}.mpf-ch svg{height:130px}
 .mpf-tw{overflow:visible;margin:0}.mpf-t,.mpf-t tbody,.mpf-t tfoot{display:block}.mpf-t thead{display:none}.mpf-t tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px;padding:12px 0;border-bottom:1px solid var(--line)}
 .mpf-t th,.mpf-t td{padding:0;border:0;white-space:normal;min-width:0}.mpf-t tbody th,.mpf-t tfoot th{grid-column:1/-1;font-size:15px}.mpf-t td.x{display:none}.mpf-l{display:block;font-size:11px;color:var(--mut);font-weight:600}.mpf-t td.real{background:none}
 .mpf-t tfoot tr{border-top:2px solid var(--line);border-bottom:0}.mpf-t tfoot th,.mpf-t tfoot td{border-top:0}.mpf-t tbody tr:hover{background:none}.mpf-sh{width:40px}}
@media (prefers-reduced-motion:no-preference){.mpf-ch .br rect{transform-origin:bottom;transform-box:fill-box;animation:mpfUp .5s cubic-bezier(.2,.8,.2,1) both}@keyframes mpfUp{from{transform:scaleY(0)}to{transform:scaleY(1)}}}
`;
