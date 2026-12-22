// 🧾 (v494، 16 ديسمبر 2026، طلب محمد: «مديول يعرض فواتير أي فرع أحدده أو كذا فرع أو الكل والتاريخ، وأحدد مبيعات ولا مرتجع، وكل ده يتسحب من السيستم»)
// + 🏁 مسابقة الفروع («أعلى فرع في كل مجموعة مبيعاً لعدد الفواتير هو الفائز، من 6 إلى 11:30، ممنوع تجزئة فاتورة العميل»).
// للأدمن ومالك النظام فقط (قرار محمد؛ القواعد ivl_can). الطلب ivl/{id} ← برنامج الربط يقرأ رؤوس الفواتير من Prism ← السيرفر يكتب الرد في نفس المستند.
// تفاصيل الفاتورة (الأصناف) من نفس «عرض الفاتورة» بتاع الشكاوى (csinv، 60 طلباً في اليوم لكل حساب).
// إعداد المسابقة في ivlc/main. الحساب في ivlcore.js. كلاسات هذا الملف تبدأ بـ ivl- والنافذة #ivlm. الأزرار data-ivl.
import {doc,getDoc,setDoc,deleteDoc,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import * as C from "./ivlcore.js";
const MS=s=>{s=Math.max(0,Math.floor(Number(s)||0));return Math.floor(s/60)+":"+(s%60<10?"0":"")+s%60};
const g=id=>document.getElementById(id);
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const NB=v=>`<bdi dir="ltr" data-notr>${E(v)}</bdi>`;
const fmt=v=>Math.round(C.N(v)).toLocaleString("en-US");
const sar=v=>NB((Math.round(C.N(v)*100)/100).toLocaleString("en-US",{maximumFractionDigits:2}));
const toEn=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
const rid=()=>{const a="abcdefghijklmnopqrstuvwxyz0123456789";let s="";const r=new Uint8Array(16);(window.crypto||{getRandomValues:x=>x.map(()=>Math.random()*256|0)}).getRandomValues(r);r.forEach(v=>{s+=a[v%36]});return s};
const WAIT=240000,PAGE=200,AUTO=120000;
let X=null,UN=[],S=null,CM=null,DT=null,BUSY=false;
const fresh=()=>{const d=C.ymd(Date.now());return {tab:"l",all:true,brs:new Set(),d1:d,d2:d,h1:"",h2:"",t:"a",q:"",fb:"",pk:false,pq:"",wait:null,R:null,req:null,shown:PAGE,err:"",srt:"net"}};
const freshC=()=>({cfg:null,ld:false,R:null,at:0,wait:null,err:"",xs:true,ed:null,mt:(()=>{try{return (localStorage.getItem("ivl_mt")==="n"||localStorage.getItem("ivl_mt")==="m3")?localStorage.getItem("ivl_mt"):"q"}catch(e){return "q"}})()});
// ctx: {db, toast, me:{e,n}, branches(), redraw?, active?(), xlsx?(sheets)}
export function initIvl(ctx){
 stopIvl();X=ctx;S=fresh();CM=freshC();css();document.addEventListener("click",onClick);document.addEventListener("change",onChange);document.addEventListener("input",onInput);
 const c=ctx;loadCfg(c);const iv=setInterval(()=>{if(X!==c||document.hidden)return;autoComp()},15000);UN.push(()=>clearInterval(iv));
}
export function stopIvl(){UN.forEach(f=>{try{f()}catch(e){}});UN=[];if(X){document.removeEventListener("click",onClick);document.removeEventListener("change",onChange);document.removeEventListener("input",onInput)}closeM();X=null;S=null;CM=null;DT=null;BUSY=false}
const act=()=>!!X&&(!X.active||X.active());
const paint=()=>{const el=g("ivl");if(el&&S)el.outerHTML=ivlView();else if(X&&X.redraw&&act())X.redraw()};
const toast=(m,k)=>{if(X&&X.toast)X.toast(m,k||"")};
// ---------- الفروع ----------
const BRS=()=>(X&&X.branches?X.branches():[]).map(String).filter(b=>/^\d{3}-/.test(b));
const brName=c=>{const b=BRS().find(x=>x.slice(0,3)===c);return b||c};
const brLbl=c=>`<span data-notr>${E(brName(c))}</span>`;
// ---------- الطلب والانتظار (نفس طريقة «عرض الفاتورة») ----------
async function ask(col,data,onWait){
 const id=rid(),c=X;
 try{await withTimeout(setDoc(doc(c.db,col,id),Object.assign({},data,{by:c.me.e,at:Date.now(),st:"w"})),15000)}
 catch(e){const w=await failReason(e);throw new Error(w==="denied"?"غير مسموح. ربما القواعد (Rules) لم تُحدَّث بعد":FAIL_MSG[w]||"تعذّر الإرسال")}
 const t0=Date.now();
 for(;;){
  await new Promise(r=>setTimeout(r,3000));if(X!==c)throw new Error("");
  let r=null;try{const s=await withTimeout(getDoc(doc(c.db,col,id)),10000);if(s.exists())r=s.data()}catch(e){}
  if(r&&r.st&&r.st!=="w")return r;
  if(Date.now()-t0>WAIT)return {st:"to"};
  if(onWait)onWait(Math.round((Date.now()-t0)/1000));
 }
}
const NOTE={to:"جهاز الربط لا يستجيب الآن (يجب أن يكون جهاز المدير شغّالاً). حاول بعد قليل.",bad:"الطلب غير صالح (الفترة أطول من 31 يوماً أو الساعات غير صحيحة)."};
async function getList(){
 if(!X||S.wait)return;const q=C.reqOf({all:S.all,brs:[...S.brs],d1:S.d1,d2:S.d2,h1:S.h1,h2:S.h2});
 if(typeof q==="string"){S.err=q;paint();return}
 S.err="";S.wait={s:0};S.R=null;S.shown=PAGE;S.fb="";paint();const c=X;
 try{const r=await ask("ivl",q,s=>{if(X===c&&S.wait){S.wait.s=s;const w=g("ivl-w");if(w)w.textContent=MS(s)}});
  if(X!==c)return;S.wait=null;if(r.st==="ok"){S.R=r.r;S.req=q}else S.err=NOTE[r.st]||NOTE.to;paint()}
 catch(e){if(X!==c)return;S.wait=null;S.err=e.message;paint()}
}
// ---------- المسابقة ----------
async function loadCfg(c){
 try{const s=await withTimeout(getDoc(doc(c.db,"ivlc","main")),15000);if(X!==c)return;CM.cfg=s.exists()?s.data():null}catch(e){}
 if(X===c){CM.ld=true;paint()}
}
const cfgNow=()=>CM.cfg||Object.assign({},C.DEF_COMP,{d:C.ymd(Date.now()),g:C.DEF_GROUPS});
async function getComp(quiet){
 if(!X||CM.wait)return;const cf=cfgNow(),brs=[].concat(...cf.g.map(G=>G.b));
 const q=C.reqOf({brs,d1:cf.d,d2:cf.h2<cf.h1?C.ymd(Date.parse(cf.d+"T12:00:00")+864e5):cf.d,h1:cf.h1,h2:cf.h2,cd:cf.cd||""});
 if(typeof q==="string"){CM.err=q;paint();return}
 CM.wait={s:0,quiet:!!quiet};CM.err="";if(!quiet)paint();const c=X;
 try{const r=await ask("ivl",q,s=>{if(X===c&&CM.wait){CM.wait.s=s;const w=g("ivl-cw");if(w)w.textContent=MS(s)}});
  if(X!==c)return;CM.wait=null;if(r.st==="ok"&&(q.cd||"")!==((r.r&&r.r.cd)||"")){CM.err="برنامج الربط على جهاز المدير لم يُحدَّث بعد لعدّ أكواد المسابقة، شغّل التحديث ثم أعد المحاولة";paint();return}if(r.st==="ok"){CM.R=r.r;CM.at=Date.now()}else CM.err=NOTE[r.st]||NOTE.to;paint()}
 catch(e){if(X!==c)return;CM.wait=null;CM.err=e.message;paint()}
}
// أثناء المسابقة (والصفحة مفتوحة على المسابقة): تحديث كل دقيقتين، ومرة أخيرة بعد نهايتها
function autoComp(){
 if(!S||S.tab!=="c"||!act()||CM.wait||CM.ed)return;const st=C.compState(cfgNow(),Date.now());
 if(st==="on"&&Date.now()-CM.at>AUTO)getComp(true);
 else if(st==="end"&&CM.R&&!CM.fin){CM.fin=1;getComp(true)}
}
async function saveCfg(){
 if(BUSY||!CM.ed)return;const o=C.compOf(CM.ed);if(typeof o==="string"){CM.err=o;paint();return}
 BUSY=true;const c=X,d=Object.assign({},o,{by:c.me.e,at:Date.now()});
 try{await withTimeout(setDoc(doc(c.db,"ivlc","main"),d),15000);if(X!==c)return;CM.cfg=d;CM.ed=null;CM.err="";CM.R=null;CM.fin=0;toast("✅ حُفظ إعداد المسابقة");paint()}
 catch(e){const w=await failReason(e);CM.err=w==="denied"?"غير مسموح. ربما القواعد (Rules) لم تُحدَّث بعد":FAIL_MSG[w]||"تعذّر الحفظ";paint()}
 finally{BUSY=false}
}
// ---------- تفاصيل الفاتورة (csinv) ----------
async function openInv(br,no){
 if(!X||!/^\d{3}$/.test(br)||!/^\d{1,12}$/.test(no)){toast("رقم الفاتورة يحتوي على حروف، فلا تُعرض تفاصيله","er");return}
 DT={br,no,st:"w",s:0};mPaint();const c=X;
 try{const r=await ask("csinv",{br,no},s=>{if(DT&&DT.no===no){DT.s=s;const w=g("ivl-mw");if(w)w.textContent=MS(s)}});
  if(X!==c||!DT||DT.no!==no)return;DT=Object.assign({br,no},r);mPaint()}
 catch(e){if(X!==c||!DT)return;DT={br,no,st:"er",m:e.message};mPaint()}
}
function mPaint(){
 if(!DT)return closeM();let m=g("ivlm");if(!m){m=document.createElement("div");m.id="ivlm";m.className="ivl-ov";document.body.appendChild(m)}
 let b="";
 if(DT.st==="w")b=`<p class="ivl-nt">⏳ جارٍ قراءة الفاتورة من النظام… <span id="ivl-mw">${MS(DT.s||0)}</span></p>`;
 else if(DT.st==="er")b=`<p class="ivl-er">${E(DT.m)}</p>`;
 else if(DT.st!=="ok")b=`<p class="ivl-er">${DT.st==="nf"?"لم تُوجد الفاتورة في هذا الفرع.":NOTE.to}</p>`;
 else b=((DT.r&&DT.r.d)||[]).map(d=>`<div class="ivl-ivd"><div class="ivl-ivh">${NB(d.dt)} · <span data-notr>${E(d.s)}</span>${typeof d.t==="number"?` · الإجمالي ${sar(d.t)} ر.س`:""}${d.sp?` · البائع <span data-notr>${E(d.sp)}</span>`:""}</div>
  <div class="ivl-tw"><table class="ivl-t"><thead><tr><th>الكود</th><th>الصنف</th><th>اللون · المقاس</th><th>الكمية</th><th>المبلغ</th></tr></thead><tbody>${(d.l||[]).map(l=>`<tr class="${l[4]<0?"ivl-rt":""}"><td>${NB(l[0])}</td><td data-notr>${E(l[1])}</td><td data-notr>${E([l[2],l[3]].filter(Boolean).join(" · "))}</td><td>${NB(l[4])}</td><td>${l[5]==null?"—":sar(l[5])}</td></tr>`).join("")}</tbody></table></div></div>`).join("");
 m.innerHTML=`<div class="ivl-mb" role="dialog" aria-modal="true"><div class="ivl-mh"><b>🧾 الفاتورة ${NB(DT.no)} · ${brLbl(DT.br)}</b><button type="button" class="ivl-x" data-ivl="mx" aria-label="إغلاق">✕</button></div>${b}</div>`;
}
function closeM(){DT=null;const m=g("ivlm");if(m)m.remove()}
// ---------- الرسم ----------
export function ivlView(){
 if(!S)return "";
 const tabs=`<div class="ivl-tabs"><button type="button" data-ivl="tab" data-v="l" class="${S.tab==="l"?"on":""}">🧾 الفواتير</button><button type="button" data-ivl="tab" data-v="c" class="${S.tab==="c"?"on":""}">🏁 المسابقة</button></div>`;
 return `<div id="ivl" class="ivl"><div class="ivl-top"><h2>🧾 فواتير الفروع</h2>${tabs}</div>${S.tab==="c"?compView():listView()}</div>`;
}
function brPicker(){
 const L=BRS(),q=S.pq.trim().toLowerCase(),sel=S.all?"كل الفروع":S.brs.size?(S.brs.size<=3?[...S.brs].sort().map(c=>brName(c)).join("، "):S.brs.size+" فروع"):"اختر الفروع";
 const list=S.pk?`<div class="ivl-pk"><input type="search" class="ivl-in" data-ivl-i="pq" placeholder="ابحث باسم الفرع أو رقمه" value="${E(S.pq)}">
  <label class="ivl-ck"><input type="checkbox" data-ivl-c="all" ${S.all?"checked":""}> <b>كل الفروع</b></label>
  <div class="ivl-pkl">${L.filter(b=>!q||b.toLowerCase().includes(q)).map(b=>{const c=b.slice(0,3);return `<label class="ivl-ck"><input type="checkbox" data-ivl-c="br" data-v="${c}" ${S.all||S.brs.has(c)?"checked":""} ${S.all?"disabled":""}> <span data-notr>${E(b)}</span></label>`}).join("")}</div>
  <div class="ivl-row"><button type="button" class="ivl-bt ivl-s" data-ivl="pkn">إلغاء الكل</button><button type="button" class="ivl-bt ivl-s ivl-p" data-ivl="pk">تم</button></div></div>`:"";
 return `<div class="ivl-f ivl-fb"><span>الفروع</span><button type="button" class="ivl-bt ivl-sel" data-ivl="pk"><span${S.brs.size&&!S.all&&S.brs.size<=3?" data-notr":""}>${E(sel)}</span> ▾</button>${list}</div>`;
}
function listView(){
 const busy=!!S.wait;
 const form=`<div class="ivl-card ivl-form">${brPicker()}
  <label class="ivl-f"><span>من يوم</span><input type="date" class="ivl-in" data-ivl-i="d1" value="${E(S.d1)}"></label>
  <label class="ivl-f"><span>إلى يوم</span><input type="date" class="ivl-in" data-ivl-i="d2" value="${E(S.d2)}"></label>
  <label class="ivl-f"><span>من الساعة (اختياري)</span><input type="time" class="ivl-in" data-ivl-i="h1" value="${E(S.h1)}"></label>
  <label class="ivl-f"><span>إلى الساعة</span><input type="time" class="ivl-in" data-ivl-i="h2" value="${E(S.h2)}"></label>
  <div class="ivl-f ivl-go"><button type="button" class="ivl-bt ivl-p" data-ivl="get" ${busy?"disabled":""}>${busy?"⏳ جارٍ القراءة…":"🔍 اعرض الفواتير"}</button></div>
  <p class="ivl-hint">الفواتير من النظام مباشرة عبر جهاز الربط (حتى دقيقة). الحد 31 يوماً في الطلب الواحد.</p></div>`;
 let out="";
 if(S.err)out+=`<p class="ivl-er">${E(S.err)}</p>`;
 if(busy)out+=`<div class="ivl-card ivl-wait">⏳ جهاز الربط يقرأ الفواتير من النظام… <span id="ivl-w">${MS(S.wait.s)}</span></div>`;
 else if(S.R)out+=result();
 return form+out;
}
function kpis(T){
 return `<div class="ivl-k">
  <div class="ivl-kc"><span>فواتير البيع</span><b>${NB(fmt(T.s))}</b><small>${NB(fmt(T.sq))} قطعة · ${sar(T.sa)} ر.س</small></div>
  <div class="ivl-kc ivl-kr"><span>فواتير المرتجع</span><b>${NB(fmt(T.r))}</b><small>${NB(fmt(T.rq))} قطعة · ${sar(T.ra)} ر.س</small></div>
  <div class="ivl-kc"><span>الصافي (البيع − المرتجع)</span><b>${NB(fmt(T.net))}</b><small>استبدال: ${NB(fmt(T.x))}</small></div>
  <div class="ivl-kc ivl-kw"><span>🚫 مشتبه بتجزئتها</span><b>${NB(fmt(T.g))}</b><small>فاتورة زائدة لنفس العميل خلال 30 دقيقة</small></div></div>`;
}
function result(){
 const R=S.R,{L,T}=C.summary(R),req=S.req||{};
 const when=`${NB(req.d1)}${req.d2!==req.d1?" ← "+NB(req.d2):""}${req.h1?` · من ${NB(req.h1)} إلى ${NB(req.h2)}`:""}`;
 const srt={net:(a,b)=>b.net-a.net,s:(a,b)=>b.s-a.s,r:(a,b)=>b.r-a.r,sa:(a,b)=>b.sa-a.sa,g:(a,b)=>b.g-a.g}[S.srt]||((a,b)=>b.net-a.net);
 const th=(k,t)=>`<th><button type="button" class="ivl-th ${S.srt===k?"on":""}" data-ivl="srt" data-v="${k}">${t}${S.srt===k?" ▾":""}</button></th>`;
 const sum=L.length>1?`<div class="ivl-card"><h3>حسب الفرع</h3><div class="ivl-tw"><table class="ivl-t"><thead><tr><th>الفرع</th>${th("s","فواتير بيع")}${th("r","فواتير مرتجع")}<th>استبدال</th>${th("net","الصافي")}${th("sa","مبلغ البيع")}${th("g","مجزّأة")}</tr></thead><tbody>
  ${L.slice().sort(srt).map(z=>`<tr><td><button type="button" class="ivl-ln" data-ivl="fb" data-v="${z.br}">${brLbl(z.br)}</button></td><td>${NB(fmt(z.s))}</td><td>${NB(fmt(z.r))}</td><td>${NB(fmt(z.x))}</td><td><b>${NB(fmt(z.net))}</b></td><td>${sar(z.sa)}</td><td>${z.g?`<span class="ivl-gw">${NB(z.g)}</span>`:"—"}</td></tr>`).join("")}</tbody></table></div></div>`:"";
 const F=C.filterRows(R,{t:S.t,q:toEn(S.q),br:S.fb}),sp=R.sp||[];
 const chip=(v,t,n)=>`<button type="button" class="ivl-ch ${S.t===v?"on":""}" data-ivl="t" data-v="${v}">${t}${n==null?"":` ${NB(fmt(n))}`}</button>`;
 const rows=F.slice(0,S.shown).map(x=>`<tr class="${x.t===2?"ivl-rt":x.t===3?"ivl-xt":""}"><td><button type="button" class="ivl-ln" data-ivl="inv" data-br="${x.br}" data-v="${E(x.no)}">${NB(x.no)}</button></td><td>${NB(x.dt.slice(5))}</td><td>${brLbl(x.br)}</td><td>${C.TYPES[x.t]||""}</td><td>${x.t===2?NB("−"+x.rq):x.t===3?NB(x.sq+" / −"+x.rq):NB(x.sq)}</td><td>${x.tot==null?"—":sar(x.tot)}</td><td data-notr>${E(sp[x.sp]||"—")}</td><td>${x.g?`<span class="ivl-gw" title="نفس العميل في أكثر من فاتورة خلال 30 دقيقة">🚫 ${NB("#"+x.g)}</span>`:""}</td></tr>`).join("");
 const cut=R.cut===2?`<p class="ivl-er">الفواتير في هذه الفترة أكثر من 40,000، فالأرقام ناقصة. ضيّق الفترة أو الفروع.</p>`:R.cut===1?`<p class="ivl-nt">القائمة تعرض أحدث ${NB("6,000")} فاتورة من ${NB(fmt(R.n))}؛ الأرقام والملخص محسوبة على الكل.</p>`:"";
 return `<div class="ivl-res"><p class="ivl-when">📅 ${when} · ${S.req&&S.req.br==="*"?"كل الفروع":brCount(S.req)} · آخر قراءة ${NB(new Date(R.at||Date.now()).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}))}</p>
  ${kpis(T)}${cut}${sum}
  <div class="ivl-card"><div class="ivl-lh"><h3>الفواتير</h3><button type="button" class="ivl-bt ivl-s" data-ivl="xl">📥 تصدير إكسل</button></div>
   <div class="ivl-row ivl-chs">${chip("a","الكل",null)}${chip("s","مبيعات",T.s)}${chip("r","مرتجع",T.r)}${chip("x","استبدال",T.x)}${chip("g","🚫 مجزّأة",null)}
    ${S.fb?`<button type="button" class="ivl-ch on" data-ivl="fb" data-v="">${brLbl(S.fb)} ✕</button>`:""}
    <input type="search" class="ivl-in ivl-q" data-ivl-i="q" placeholder="ابحث برقم الفاتورة أو البائع" value="${E(S.q)}"></div>
   ${F.length?`<div class="ivl-tw"><table class="ivl-t"><thead><tr><th>رقم الفاتورة</th><th>الوقت</th><th>الفرع</th><th>النوع</th><th>القطع</th><th>الإجمالي</th><th>البائع</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="ivl-nt">${NB(fmt(Math.min(S.shown,F.length)))} من ${NB(fmt(F.length))} · اضغط رقم الفاتورة لعرض أصنافها</p>${F.length>S.shown?`<button type="button" class="ivl-bt ivl-more" data-ivl="more">عرض المزيد</button>`:""}`
    :`<div class="ivl-empty">لا توجد فواتير بهذه الشروط</div>`}</div></div>`;
}
const brCount=q=>{const n=String(q&&q.br||"").split(",").filter(Boolean);return n.length===1?brLbl(n[0]):NB(n.length)+" فروع"};
// 🏷 (v538) معيار المسابقة لما يكون فيها أكواد، محفوظ على الجهاز
const mcNow=()=>{let v="";try{v=localStorage.getItem("ivl_mc2")||""}catch(e){}return v==="q"?v:"t5"};
function compView(){
 if(!CM.ld)return `<p class="ivl-nt">جارٍ التحميل…</p>`;
 if(CM.ed)return compEdit();
 const cf=cfgNow(),cds=(cf.cd||"").split(",").filter(Boolean),mt=cds.length?mcNow():CM.mt,st=C.compState(cf,Date.now()),stT={pre:"لم تبدأ بعد",on:"🔴 جارية الآن",end:"انتهت"}[st]||"";
 const head=`<div class="ivl-card ivl-ch1"><div class="ivl-lh"><div><h3 data-notr>${E(cf.nm)}</h3><p class="ivl-nt">📅 ${NB(cf.d)} · من ${NB(cf.h1)} إلى ${NB(cf.h2)} · <b class="ivl-st ivl-st-${st}">${stT}</b>${CM.cfg?"":" · (إعداد الشيت، لم يُحفظ بعد)"}</p></div>
  <div class="ivl-row"><button type="button" class="ivl-bt ivl-s" data-ivl="ced">⚙ تعديل المسابقة</button><button type="button" class="ivl-bt ivl-p" data-ivl="cget" ${CM.wait?"disabled":""}>${CM.wait?"⏳ جارٍ التحديث…":"🔄 حدّث الآن"}</button></div></div>
  ${cds.length?`<p class="ivl-cds">🏷 أكواد المسابقة: <b dir="ltr" data-notr>${E(cds.join(" · "))}</b> (كل الألوان والمقاسات)</p><div class="ivl-row"><span class="ivl-nt">المعيار:</span><button type="button" class="ivl-ch ${mt==="t5"?"on":""}" data-ivl="mc" data-v="t5">أكبر فاتورة (الفوز من 5 قطع فأكثر)</button><button type="button" class="ivl-ch ${mt==="q"?"on":""}" data-ivl="mc" data-v="q">كل القطع المباعة</button></div>`:`<div class="ivl-row"><span class="ivl-nt">المعيار:</span><button type="button" class="ivl-ch ${CM.mt==="q"?"on":""}" data-ivl="mt" data-v="q">عدد القطع</button><button type="button" class="ivl-ch ${CM.mt==="n"?"on":""}" data-ivl="mt" data-v="n">عدد الفواتير</button><button type="button" class="ivl-ch ${CM.mt==="m3"?"on":""}" data-ivl="mt" data-v="m3">فواتير 3 قطع فأكثر</button></div>`}
  <p class="ivl-hint">${mt==="t5"?"الرقم بجانب كل فرع = أكبر عدد قطع من كود المسابقة باعه في فاتورة واحدة، حتى لو قطعة واحدة. الفوز لمن باع 5 قطع أو أكثر في فاتورة واحدة (✅)، وتحت كل فرع فواتيره وعدد القطع في كل فاتورة":mt==="k5p"?"العدد = قطع أكواد المسابقة في الفواتير التي فيها 5 قطع منها أو أكثر، والفاتورة الأقل من 5 لا تُحسب. المرتجع بفاتورة منفصلة لا يُخصم ويظهر بجانب الفرع":mt==="k5n"?"العدد = الفواتير التي فيها 5 قطع أو أكثر من أكواد المسابقة. المرتجع بفاتورة منفصلة لا يُخصم ويظهر بجانب الفرع":cds.length?"العدد = قطع هذه الأكواد المباعة − المرتجعة منها داخل وقت المسابقة":mt==="m3"?"العدد = فواتير البيع والاستبدال التي فيها 3 قطع أو أكثر من أي صنف (القطع الصافية بعد المرتجع) داخل وقت المسابقة":mt==="q"?"العدد = القطع المباعة − القطع المرتجعة داخل وقت المسابقة (الاستبدال يُحسب بقطعه الصافية)":"العدد = فواتير البيع − فواتير المرتجع داخل وقت المسابقة (الاستبدال لا يُحسب)"+(CM.xs?"، ناقص الفواتير الزائدة المشتبه بتجزئتها":"")}. ${st==="on"?"يتحدّث وحده كل دقيقتين والصفحة مفتوحة.":""}</p>
  ${mt!=="n"?"":`<label class="ivl-ck"><input type="checkbox" data-ivl-c="xs" ${CM.xs?"checked":""}> استبعد الفواتير المجزّأة (نفس العميل بنفس الجوال في أكثر من فاتورة خلال 30 دقيقة)</label>`}</div>`;
 let body="";
 if(CM.err)body+=`<p class="ivl-er">${E(CM.err)}</p>`;
 if(CM.wait&&!CM.R)body+=`<div class="ivl-card ivl-wait">⏳ جهاز الربط يعدّ الفواتير… <span id="ivl-cw">${MS(CM.wait.s)}</span></div>`;
 else if(!CM.R&&!CM.err)body+=`<div class="ivl-empty">اضغط «🔄 حدّث الآن» لعدّ فواتير الفروع${st==="pre"?" (المسابقة لم تبدأ بعد، فالعدد صفر)":""}</div>`;
 if(CM.R){
  const B=C.board(CM.R,cf.g,CM.xs,mt);
  if((mt==="t5"||mt==="k5p"||mt==="k5n")&&CM.R.cut)body+=`<p class="ivl-er">الفواتير أكثر من 6,000، فالعدد ناقص. ضيّق الفروع أو الساعات.</p>`;
  if(mt==="m3"&&CM.R.cut)body+=`<p class="ivl-er">الفواتير أكثر من 6,000، فعدّ الفواتير ذات 3 قطع ناقص. ضيّق الفروع أو الساعات.</p>`;
  body+=`<p class="ivl-when">آخر تحديث ${NB(new Date(CM.at).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}))}${CM.wait?" · ⏳ جارٍ التحديث":""}</p><div class="ivl-gr">${B.map(G=>`<div class="ivl-card ivl-g">
   <div class="ivl-gh"><b data-notr>${E(G.n)}</b>${G.pr!=null?`<span class="ivl-pr">🏆 ${NB(fmt(G.pr))} ر.س</span>`:""}</div>
   ${G.top.length?`<div class="ivl-win">👑 ${G.top.map(z=>brLbl(z.br)).join(" و")} ${G.top.length>1?"(تعادل)":`بفارق ${NB(G.gap)}`}</div>`:`<div class="ivl-win ivl-w0">${mt==="t5"?"لا توجد فاتورة فيها 5 قطع بعد":"لا فائز بعد"}</div>`}
   <ol class="ivl-rk">${G.L.map(z=>`<li class="${z.rk===1&&z.sc>(mt==="t5"?4:0)?"ivl-1":""}"><span class="ivl-rn">${NB(z.rk)}</span><span class="ivl-bn">${brLbl(z.br)}</span><b>${mt==="t5"&&z.sc>=5?"✅ ":""}${NB(z.sc)}</b><small>${mt==="t5"?(z.iv.length?`<span>الفواتير (رقم الفاتورة: القطع)</span> ${z.iv.slice(0,20).map(v=>`<span class="ivl-iq${v[1]>=5?" ivl-iw":""}"><button type="button" class="ivl-ln" data-ivl="inv" data-br="${z.br}" data-v="${E(v[0])}">${NB(v[0])}</button>: <b>${NB(v[1])}</b></span>`).join(" ")}${z.iv.length>20?" …":""}`:"لم يبع هذا الكود بعد"):mt==="k5p"||mt==="k5n"?`مجموع القطع ${NB(z.kp)} من فواتير فيها 5 قطع فأكثر ${NB(z.kn)} · كل قطع البيع ${NB(z.sq)}${z.rq?` · قطع مرتجع ${NB(z.rq)}`:""}`:mt==="m3"?`فواتير 3 قطع فأكثر ${NB(z.sc)} من فواتير بيع ${NB(z.s+z.x)}`:mt==="q"?`قطع بيع ${NB(z.sq)}${z.rq?` · قطع مرتجع ${NB(z.rq)}`:""} · فواتير ${NB(z.s)}`:`فواتير بيع ${NB(z.s)}${z.r?` · فواتير مرتجع ${NB(z.r)}`:""}`}${mt==="n"&&z.g?` · <span class="ivl-gw">🚫 ${NB(z.g)}</span>`:""}</small></li>`).join("")}</ol></div>`).join("")}</div>
   <p class="ivl-nt">لتفاصيل فواتير فرع: تبويب «🧾 الفواتير» بنفس اليوم والساعات، ثم ضغطة على رقم الفاتورة.</p>`;
 }
 return head+body;
}
function compEdit(){
 const e=CM.ed,L=BRS();
 const gs=e.g.map((G,i)=>`<div class="ivl-card ivl-eg"><div class="ivl-row"><label class="ivl-f"><span>اسم المجموعة</span><input class="ivl-in" data-ivl-e="gn" data-i="${i}" value="${E(G.n)}" maxlength="40"></label>
  <label class="ivl-f"><span>الجائزة (ر.س)</span><input class="ivl-in" inputmode="numeric" data-ivl-e="gp" data-i="${i}" value="${G.pr==null?"":E(G.pr)}"></label><button type="button" class="ivl-bt ivl-s ivl-r" data-ivl="gdel" data-i="${i}">حذف المجموعة</button></div>
  <div class="ivl-ebs">${L.map(b=>{const c=b.slice(0,3),o=e.g.findIndex(x=>x.b.includes(c));return o===i||o<0?`<label class="ivl-ck ${o===i?"on":""}"><input type="checkbox" data-ivl-c="gb" data-i="${i}" data-v="${c}" ${o===i?"checked":""}> <span data-notr>${E(b)}</span></label>`:""}).join("")}</div></div>`).join("");
 return `<div class="ivl-card"><h3>⚙ إعداد المسابقة</h3><div class="ivl-row">
  <label class="ivl-f"><span>الاسم</span><input class="ivl-in" data-ivl-e="nm" value="${E(e.nm)}" maxlength="60"></label>
  <label class="ivl-f"><span>يوم المسابقة</span><input type="date" class="ivl-in" data-ivl-e="d" value="${E(e.d)}"></label>
  <label class="ivl-f"><span>من الساعة</span><input type="time" class="ivl-in" data-ivl-e="h1" value="${E(e.h1)}"></label>
  <label class="ivl-f"><span>إلى الساعة</span><input type="time" class="ivl-in" data-ivl-e="h2" value="${E(e.h2)}"></label>
  <label class="ivl-f"><span>أكواد المسابقة (اختياري)</span><input class="ivl-in" data-ivl-e="cd" value="${E(e.cd||"")}" placeholder="مثلاً 41007، 41009" maxlength="220" dir="ltr"></label></div>
  <p class="ivl-hint">اكتب الأكواد لتحسب المسابقة قطع هذه الأكواد فقط بكل ألوانها ومقاساتها، أو اتركها فارغة لكل الأصناف.</p>
  <p class="ivl-hint">كل فرع في مجموعة واحدة فقط. الفرع الموجود في مجموعة أخرى لا يظهر هنا.</p></div>${gs}
  ${CM.err?`<p class="ivl-er">${E(CM.err)}</p>`:""}
  <div class="ivl-row">${e.g.length<8?`<button type="button" class="ivl-bt" data-ivl="gadd">＋ مجموعة</button>`:""}<button type="button" class="ivl-bt" data-ivl="cdef">↺ مجموعات الشيت</button><span class="ivl-sp"></span><button type="button" class="ivl-bt" data-ivl="cx">إلغاء</button><button type="button" class="ivl-bt ivl-p" data-ivl="csv">✅ حفظ المسابقة</button></div>`;
}
// ---------- الإكسل ----------
function toXl(){
 if(!S.R)return;if(!X.xlsx){toast("التصدير غير متاح","er");return}
 const R=S.R,{L,T}=C.summary(R),sp=R.sp||[],q=S.req||{};
 const info=[["فواتير الفروع",""],["من يوم",q.d1],["إلى يوم",q.d2],["الساعات",q.h1?q.h1+" - "+q.h2:"اليوم كله"],["الفروع",q.br==="*"?"كل الفروع":q.br],["فواتير البيع",T.s],["فواتير المرتجع",T.r],["الاستبدال",T.x],["الصافي",T.net],["مبلغ البيع",T.sa],["مبلغ المرتجع",T.ra],["مشتبه بتجزئتها",T.g]];
 const sum=[["الفرع","فواتير بيع","فواتير مرتجع","استبدال","الصافي","قطع البيع","قطع المرتجع","مبلغ البيع","مبلغ المرتجع","مجزّأة"]].concat(L.map(z=>[brName(z.br),z.s,z.r,z.x,z.net,z.sq,z.rq,z.sa,z.ra,z.g]));
 const rows=[["رقم الفاتورة","التاريخ والوقت","الفرع","النوع","قطع البيع","قطع المرتجع","الإجمالي","البائع","مجموعة التجزئة"]].concat(C.filterRows(R,{t:S.t,q:toEn(S.q),br:S.fb}).map(x=>[x.no,x.dt,brName(x.br),C.TYPES[x.t]||"",x.sq,x.rq,x.tot==null?"":x.tot,sp[x.sp]||"",x.g||""]));
 const b=X.xlsx([{name:"الملخص",rows:info,w:[24,30],rtl:true},{name:"الفروع",rows:sum,w:[26,8,8,9,9,10,10,13,13,9],rtl:true},{name:"الفواتير",rows,w:[14,17,26,10,9,10,11,26,12],rtl:true}]);
 const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`فواتير-الفروع-${q.d1}${q.d2!==q.d1?"_"+q.d2:""}.xlsx`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);
}
// ---------- الأحداث ----------
function onClick(e){
 if(!S)return;const b=e.target.closest("[data-ivl]");
 if(!b){if(S.pk&&!e.target.closest(".ivl-fb")&&g("ivl")){S.pk=false;paint()}if(e.target.id==="ivlm")closeM();return}
 const k=b.dataset.ivl,v=b.dataset.v;
 if(k==="tab"){S.tab=v;paint();if(v==="c"&&!CM.R&&!CM.wait&&C.compState(cfgNow(),Date.now())!=="pre")getComp()}
 else if(k==="pk"){S.pk=!S.pk;paint()}
 else if(k==="pkn"){S.all=false;S.brs.clear();paint()}
 else if(k==="get"){S.pk=false;getList()}
 else if(k==="t"){S.t=v;S.shown=PAGE;paint()}
 else if(k==="fb"){S.fb=v||"";S.shown=PAGE;paint()}
 else if(k==="srt"){S.srt=v;paint()}
 else if(k==="more"){S.shown+=PAGE*2;paint()}
 else if(k==="xl")toXl();
 else if(k==="inv")openInv(b.dataset.br,String(v||""));
 else if(k==="mx")closeM();
 else if(k==="cget")getComp();
 else if(k==="mt"){CM.mt=v==="n"?"n":v==="m3"?"m3":"q";try{localStorage.setItem("ivl_mt",CM.mt)}catch(e){}paint()}
 else if(k==="mc"){try{localStorage.setItem("ivl_mc2",v)}catch(e){}paint()}
 else if(k==="ced"){const c=cfgNow();CM.ed={nm:c.nm,d:c.d,h1:c.h1,h2:c.h2,cd:(c.cd||"").split(",").filter(Boolean).join("، "),g:c.g.map(G=>({n:G.n,pr:G.pr==null?null:G.pr,b:G.b.slice()}))};CM.err="";paint()}
 else if(k==="cx"){CM.ed=null;CM.err="";paint()}
 else if(k==="csv")saveCfg();
 else if(k==="cdef"&&CM.ed){CM.ed.g=C.DEF_GROUPS.map(G=>({n:G.n,pr:G.pr,b:G.b.slice()}));paint()}
 else if(k==="gadd"&&CM.ed){CM.ed.g.push({n:"مجموعة "+(CM.ed.g.length+1),pr:null,b:[]});paint()}
 else if(k==="gdel"&&CM.ed){CM.ed.g.splice(+b.dataset.i,1);paint()}
}
function onChange(e){
 if(!S)return;const t=e.target,c=t.dataset&&t.dataset.ivlC;
 if(c==="all"){S.all=t.checked;paint()}
 else if(c==="br"){if(t.checked)S.brs.add(t.dataset.v);else S.brs.delete(t.dataset.v);paint()}
 else if(c==="xs"){CM.xs=t.checked;paint()}
 else if(c==="gb"&&CM.ed){const G=CM.ed.g[+t.dataset.i];if(!G)return;const x=t.dataset.v;G.b=G.b.filter(y=>y!==x);if(t.checked)G.b.push(x);paint()}
 else onInput(e);
}
function onInput(e){
 if(!S)return;const t=e.target,k=t.dataset&&t.dataset.ivlI,ke=t.dataset&&t.dataset.ivlE;
 if(k){S[k]=String(t.value||"");if(k==="q"){S.shown=PAGE;refocus(t,()=>paint())}else if(k==="pq")refocus(t,()=>paint())}
 else if(ke&&CM.ed){const i=+t.dataset.i;if(ke==="gn")CM.ed.g[i].n=t.value;else if(ke==="gp"){const v=toEn(t.value).replace(/[^\d.]/g,"");CM.ed.g[i].pr=v===""?null:+v}else CM.ed[ke]=t.value}
}
// إعادة الرسم أثناء الكتابة بلا فقد المؤشر
function refocus(t,f){const sel=`[data-ivl-i="${t.dataset.ivlI}"]`,p=t.selectionStart;f();const n=document.querySelector(sel);if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}}
const CSS=`
.ivl{display:grid;gap:14px}
.ivl-cds{margin:6px 0 0;font-size:14px}.ivl-cds b{font-size:15px}
.ivl-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ivl-top h2{margin:0;font-size:22px;flex:1;min-width:0}
.ivl-tabs{display:flex;gap:6px;flex-wrap:wrap}.ivl-tabs button{font:inherit;font-weight:700;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:7px 16px;cursor:pointer}.ivl-tabs button.on{background:#2a1d2c;border-color:#2a1d2c;color:#fff}
.ivl-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;min-width:0}.ivl-card h3{margin:0 0 8px;font-size:17px}
.ivl-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(170px,100%),1fr));gap:10px;align-items:end}
.ivl-f{display:grid;gap:4px;min-width:0;position:relative}.ivl-f>span{font-size:13px;color:var(--mut);font-weight:700}
.ivl-in{font:inherit;border:1.5px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--bg);color:var(--ink);min-height:42px;width:100%;box-sizing:border-box}
.ivl-bt{font:inherit;font-weight:700;border-radius:12px;padding:9px 16px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;min-height:42px}
.ivl-bt.ivl-p{background:#2a1d2c;border-color:#2a1d2c;color:#fff}.ivl-bt.ivl-r{color:#c4362b;border-color:#c4362b}.ivl-bt.ivl-s{padding:6px 12px;font-size:14px;min-height:36px}.ivl-bt:disabled{opacity:.6;cursor:default}
.ivl-sel{text-align:start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;width:100%}
.ivl-pk{position:absolute;top:100%;inset-inline-start:0;z-index:30;margin-top:4px;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 30px rgba(20,16,21,.18);padding:10px;width:min(320px,86vw);display:grid;gap:6px}
.ivl-pkl{max-height:280px;overflow:auto;display:grid;gap:2px}
.ivl-ck{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:8px;cursor:pointer;font-size:14px}.ivl-ck:hover{background:var(--bg)}.ivl-ck.on{background:#f2e5ee}
.ivl-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ivl-sp{flex:1}
.ivl-hint{grid-column:1/-1;margin:0;font-size:13px;color:var(--mut)}
.ivl-nt{margin:0;font-size:13px;color:var(--mut)}.ivl-er{margin:0;color:#c4362b;font-weight:700}
.ivl-wait{text-align:center;font-weight:700;padding:22px}
.ivl-when{margin:0;font-size:14px;color:var(--mut);font-weight:700}
.ivl-res{display:grid;gap:12px}
.ivl-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(170px,100%),1fr));gap:10px}
.ivl-kc{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:grid;gap:2px;border-inline-start:4px solid #6f7d45}.ivl-kc span{font-size:13px;color:var(--mut);font-weight:700}.ivl-kc b{font-size:26px}.ivl-kc small{font-size:12px;color:var(--mut)}
.ivl-kc.ivl-kr{border-inline-start-color:#c4362b}.ivl-kc.ivl-kw{border-inline-start-color:#d99a1c}
.ivl-tw{overflow:auto;max-width:100%}
.ivl-t{width:100%;border-collapse:collapse;font-size:14px}.ivl-t th,.ivl-t td{padding:7px 8px;border-bottom:1px solid var(--line);text-align:start;white-space:nowrap}.ivl-t th{font-size:13px;color:var(--mut)}
.ivl-t tr.ivl-rt td{color:#c4362b}.ivl-t tr.ivl-xt td{color:#b8720f}
.ivl-th{font:inherit;font-weight:700;background:none;border:0;color:inherit;cursor:pointer;padding:0}.ivl-th.on{color:var(--ink)}
.ivl-ln{font:inherit;font-weight:700;background:none;border:0;color:#5f3a59;cursor:pointer;padding:0;text-decoration:underline;text-underline-offset:3px}
.ivl-gw{display:inline-block;background:#fff1d6;color:#8a5a00;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:700}
.ivl-lh{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px}.ivl-lh h3{margin:0}
.ivl-chs{margin-bottom:10px}.ivl-ch{font:inherit;font-size:14px;font-weight:700;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:5px 12px;cursor:pointer}.ivl-ch.on{background:#2a1d2c;border-color:#2a1d2c;color:#fff}
.ivl-q{flex:1;min-width:min(200px,100%);width:auto}
.ivl-more{width:100%;margin-top:8px}
.ivl-empty{text-align:center;padding:26px;color:var(--mut);font-weight:700;background:var(--card);border:1px dashed var(--line);border-radius:16px}
.ivl-st-on{color:#c4362b}.ivl-st-end{color:#6f7d45}
.ivl-ch1 .ivl-ck{margin-top:6px}
.ivl-gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:12px}
.ivl-g{display:grid;gap:8px;align-content:start}.ivl-gh{display:flex;justify-content:space-between;align-items:center;gap:8px}.ivl-gh b{font-size:17px}
.ivl-pr{background:#2a1d2c;color:#fff;border-radius:999px;padding:3px 10px;font-size:13px;font-weight:700}
.ivl-win{background:#e9ecd9;color:#3f4a22;border-radius:12px;padding:8px 10px;font-weight:700}.ivl-win.ivl-w0{background:var(--bg);color:var(--mut)}
.ivl-rk{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.ivl-rk li{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:2px 8px;align-items:center;padding:6px 8px;border-radius:10px}.ivl-rk li.ivl-1{background:#f2e5ee}
.ivl-rk small{grid-column:2/-1;font-size:12px;color:var(--mut)}.ivl-rk b{font-size:18px}
.ivl-iq{display:inline-block;border:1px solid var(--line);border-radius:8px;padding:1px 7px;margin:2px 0;background:var(--card)}.ivl-iq b{font-size:14px;color:var(--ink)}.ivl-iq .ivl-ln{font-size:12px}.ivl-iq.ivl-iw{border-color:#6f7d45;background:#e9ecd9}
.ivl-rn{width:24px;height:24px;border-radius:50%;background:var(--bg);display:grid;place-items:center;font-size:13px;font-weight:700}.ivl-1 .ivl-rn{background:#d99a1c;color:#fff}
.ivl-bn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
.ivl-eg{display:grid;gap:8px}.ivl-ebs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr));gap:2px}
.ivl-ov{position:fixed;inset:0;z-index:70;background:rgba(20,16,21,.5);display:grid;place-items:center;padding:12px}
.ivl-mb{background:var(--card);color:var(--ink);border-radius:18px;padding:16px;width:min(720px,100%);max-height:88vh;overflow:auto;display:grid;gap:10px}
.ivl-mh{display:flex;justify-content:space-between;align-items:center;gap:8px}.ivl-x{font:inherit;font-size:18px;background:none;border:0;color:var(--ink);cursor:pointer;min-width:40px;min-height:40px}
.ivl-ivd{display:grid;gap:6px}.ivl-ivh{font-weight:700;font-size:14px}
`;
function css(){if(g("ivl-css"))return;const s=document.createElement("style");s.id="ivl-css";s.textContent=CSS;document.head.appendChild(s)}
