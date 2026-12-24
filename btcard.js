// 💳 (v553، 24 ديسمبر 2026، طلب محمد) بطاقة الشركة داخل «التحويلات البنكية»: حامل البطاقة يسجّل كل ما يدفعه بها (مبلغ، نوع، لمن، فاتورة)،
// وتظهر العملية للمالية فور تسجيلها، ثم يرسل العمليات في كشف واحد (CV/…) يمر بنفس مراحل التعميد والمعالجة والسداد.
// العمليات bto/{id}، والكشف طلب في btr بنوع t:"c" تنشئه القاعدة وحدها (rpc bt_send). القواعد في 002_rules.sql (قسم v553).
// bt.js يملك الحالة والنافذة والكشف المفتوح؛ هذا الملف يرسم القسم ونموذج العملية، وK = ما يحتاجه منه.
import {multiPick,saveExtras,loadAtts,dropAtt,dropExtras,openRef} from "./att.js";
import {zoomOpen} from "./zoom.js";
import {doc,collection} from "./fb.js";
import {N,isDate,today,addD,dmy} from "./hrcore.js";
import {num,money,digits,isC,opSum,opCats} from "./btcore.js";
const SV=(p,w)=>`<svg viewBox="0 0 24 24" width="${w||22}" height="${w||22}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
// نوع المصروف: [الاسم، الأيقونة، اللون]
export const VC={
 buy:["مشتريات عامة",SV('<path d="M5 8h14l-1.2 11.5H6.2z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>'),"#5f3a59"],
 visa:["تأشيرات وإقامات",SV('<rect x="5" y="3.5" width="14" height="17" rx="2"/><circle cx="12" cy="10.5" r="3"/><path d="M9 17h6"/>'),"#0f5357"],
 trip:["سفر وتذاكر",SV('<path d="M3 13l18-7-5 14-4-5.5z"/><path d="M12 14.5 21 6"/>'),"#3d7cc9"],
 sub:["اشتراكات وبرامج",SV('<rect x="3.5" y="5" width="17" height="11" rx="2"/><path d="M9 20h6M12 16v4"/>'),"#6f7d45"],
 ads:["إعلانات",SV('<path d="M4 10v4h3l8 4.5v-13L7 10z"/><path d="M18.5 9.5a4 4 0 0 1 0 5"/>'),"#b8720f"],
 ship:["شحن وجمارك",SV('<path d="M3 7h11v9H3zM14 10.5h4l3 3V16h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),"#1d8a99"],
 gov:["رسوم حكومية",SV('<path d="M4 9.5 12 4l8 5.5zM6 12v5M10 12v5M14 12v5M18 12v5M4 20h16"/>'),"#8a5a83"],
 oth:["مصروفات أخرى",SV('<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>'),"#74687a"]};
export const I_CARD=SV('<rect x="3" y="5.5" width="18" height="13" rx="2.4"/><path d="M3 10h18M6.5 15h4"/>');
const I_PLUS=SV('<path d="M12 5v14M5 12h14"/>',20),I_SEND=SV('<path d="M4 12h15M13 6l6 6-6 6"/>',20),I_CK=SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>',20),I_WARN=SV('<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.4v.1"/>',18),I_INV=SV('<path d="M6 3.5h12v17l-2.2-1.4-2 1.4-1.8-1.4-1.8 1.4-2-1.4L6 20.5z"/><path d="M9 8h6M9 11.5h6"/>',16);
const WAVES=`<svg class="vz-wv" viewBox="0 0 400 252" preserveAspectRatio="none" aria-hidden="true">${[0,1,2,3,4,5,6,7,8,9].map(i=>`<path d="M-10 ${150+i*13} C 90 ${70+i*15}, 210 ${250+i*4}, 410 ${60+i*17}"/>`).join("")}</svg>`;
const MAXS=200;
export function cardUi(K){
 const {E,LT,NT,g,V$,clean}=K;
 let VT="",VH=null,VN=null,MP=null,SEE="",SL=[],TOK=0;
 const X=()=>K.x(),me=()=>X().me.e;
 const ops=()=>[...K.ops().values()],stms=()=>[...K.dm().values()].filter(isC);
 const mine=()=>!!K.my4();                       // حامل بطاقة سارية
 const inH=d=>!VH||(d.by&&d.by.e)===VH;
 const cat=k=>VC[k]||VC.oth;
 const isNew=o=>!o.s;                              // لم تُرسل للمالية بعد
 const openSt=d=>d.st==="wait"||d.st==="ok"||d.st==="pr";
 const byDate=L=>L.slice().sort((a,b)=>b.dt<a.dt?-1:b.dt>a.dt?1:N(b.ts)-N(a.ts));
 // حاملو البطاقات: من فُتحت لهم، ومن له عمليات أو كشوف سابقة
 function holders(){const m=new Map(),A=K.acc();
  ops().concat(stms()).sort((a,b)=>N(a.ts)-N(b.ts)).forEach(d=>{if(d.by&&(K.all()||d.by.e===me()))m.set(d.by.e,{e:d.by.e,n:d.by.n||d.by.e,l4:d.l4})});
  Object.keys(A).forEach(e=>{const a=A[e];if(a&&a.l4)m.set(e,{e,n:a.cn||(m.get(e)||{}).n||(e===me()?X().me.n:"")||e.split("@")[0],l4:a.l4})});
  return [...m.values()]}
 const bars=L=>{const A=opCats(L),S=A.slice(0,A.length>5?4:5),R=A.slice(S.length),mx=A.length?A[0][1]:1;if(R.length)S.push(["",R.reduce((s,x)=>s+x[1],0)]);
  return `<div class="vz-bars">${S.map(x=>`<div style="--k:${x[0]?cat(x[0])[2]:"#a498a7"}"><span>${x[0]?cat(x[0])[0]:"باقي الأنواع"}</span><i><u style="width:${Math.max(3,Math.min(100,x[1]/mx*100)).toFixed(1)}%"></u></i><b>${LT(money(x[1]))}</b></div>`).join("")}</div>`};
 function card(H){const h=H.length===1?H[0]:H.find(x=>x.e===VH),t=opSum(ops().filter(o=>inH(o)&&isNew(o)))+stms().filter(d=>inH(d)&&openSt(d)).reduce((s,d)=>s+N(d.amt),0);
  return `<div class="vz-card">${WAVES}<div class="vz-t"><b data-notr>TASOOMA</b><small>بطاقة الشركة</small></div><svg class="vz-chip" viewBox="0 0 46 34" aria-hidden="true"><rect x="1" y="1" width="44" height="32" rx="6"/><path d="M1 12h14v10H1M45 12H31v10h14M15 1v32M31 1v32M15 17h16"/></svg>
  <div class="vz-m"><small>مصروف لم يُسدَّد بعد</small><strong>${LT(K.rdy()?money(t):"…")}</strong><em>ريال سعودي</em></div><div class="vz-n">${h?`<b data-notr>${E(h.n)}</b><bdi dir="ltr" data-notr>•••• &nbsp;${E(h.l4)}</bdi>`:`<b>كل البطاقات</b><bdi dir="ltr" data-notr>${H.length||""}</bdi>`}</div></div>`}
 const nInv=o=>N((K.ops().get(o.id||o.i)||{}).r);
 // سطر عملية: من القائمة الحية، أو من نسخة الكشف (i = رقم العملية)
 function row(o,q){const c=cat(o.c),id=o.id||o.i,r=nInv(o),ad=q==="mine";return `<button type="button" class="vz-r" data-vz="see" data-i="${E(id)}" style="--k:${c[2]}"><i>${c[1]}</i><span class="vz-w"><b data-notr>${E(o.m)}</b><small><span>${c[0]}</span>${o.w?` · ${NT(o.w)}`:""}${q==="all"&&o.by?` · ${NT(o.by.n)}`:""}</small></span>${r?`<span class="vz-ok">${I_INV}<span>الفاتورة</span></span>`:`<span class="vz-no">${ad?"أضف الفاتورة":"بلا فاتورة"}</span>`}<b class="vz-a">${LT(money(o.a))}</b></button>`}
 function list(L,q){const t=today(),y=addD(t,-1);let h="",p="";byDate(L).forEach(o=>{if(o.dt!==p){p=o.dt;h+=`<div class="vz-d">${p===t?"<b>اليوم</b> ":p===y?"<b>أمس</b> ":""}${LT(dmy(p))}</div>`}h+=row(o,q)});return h}
 const stRow=d=>`<button type="button" class="bnk-row bnk-${E(d.st)}" data-bt="open" data-i="${E(d.id)}"><i>${I_CARD}</i><div><div class="h"><b><span>كشف بطاقة</span> ${NT(d.by&&d.by.n||"")}</b></div><p>${LT(d.no)} · <span>عدد العمليات</span> <b data-notr>${(d.L||[]).length}</b></p><p>${d.st==="paid"&&d.pd?`<span>سُدِّد في</span> ${LT(dmy(d.pd.dt))}`:`<span>أُرسل</span> <span>${K.ago(d.ts)}</span>`}</p></div><div class="bnk-am"><b>${LT(money(d.amt))} <small data-notr>SAR</small></b><span class="bnk-p bnk-${E(d.st)}">${K.stT(d)}</span></div></button>`;
 function view(){
  const H=holders(),own=K.co();if(VH===null)VH=K.all()&&!own&&mine()?me():"";else if(VH&&!H.some(h=>h.e===VH))VH="";
  const my=mine()&&!own&&(!K.all()||VH===me()),U=ops().filter(o=>inH(o)&&isNew(o)),S=stms().filter(inH).sort((a,b)=>N(b.ts)-N(a.ts)),W=S.filter(d=>d.st==="wait"),t=VT||(my?"op":W.length||!U.length?"st":"op"),m0=today().slice(0,7),mon=ops().filter(o=>inH(o)&&o.dt.slice(0,7)===m0),n=K.lim();
  const TB=my?[["op","لم تُرسل للمالية",U.length],["st","الكشوف المرسلة",S.length]]:[["st","كشوف البطاقة",S.length],["op","عمليات لم تُرسل بعد",U.length]],L=t==="op"?byDate(U):S;
  const act=my?`<button type="button" class="bnk-b gd gw" data-vz="new">${I_PLUS}<span>سجّل عملية</span></button><button type="button" class="bnk-b p gw" data-vz="send"${U.length?"":" disabled"}>${I_SEND}<span>أرسل للمالية</span></button>`:own&&W.length?`<button type="button" class="bnk-b p gw" data-bt="open" data-i="${E(W[W.length-1].id)}">${I_CK}<span>راجع الكشف وعمّده</span></button>`:"";
  const em=!K.rdy()?["جارٍ التحميل…",""]:t==="op"?my?["لا عمليات بانتظار الإرسال","سجّل ما تدفعه بالبطاقة أولاً بأول، ثم أرسله للمالية مرة واحدة."]:["لا عمليات جديدة","ما يسجّله حامل البطاقة يظهر هنا فوراً، قبل أن يرسل الكشف."]:my?["لم تُرسل أي كشف بعد","عند إرسال عملياتك تظهر هنا بحالتها حتى تُسدَّد."]:H.length?["لا كشوف بعد","عندما يرسل حامل البطاقة عملياته يصلك كشف واحد هنا للتعميد."]:["لم تُفتح بطاقة لأحد بعد",own?"اختر الموظف من «من يرى المديول» واكتب آخر 4 أرقام من بطاقته.":""];
  return `<div class="bnk vz">${K.only()?"":`<div class="bnk-sh"><button type="button" class="bnk-b sm bnk-back" data-bt="home">رجوع إلى الأقسام</button><h2><i>${I_CARD}</i><span>بطاقة الشركة</span></h2></div>`}
 ${K.all()&&H.length>1?`<div class="vz-tb vz-hs"><button type="button" class="${VH?"":"on"}" data-vz="h" data-v="">كل البطاقات</button>${H.map(h=>`<button type="button" class="${VH===h.e?"on":""}" data-vz="h" data-v="${E(h.e)}">${NT(h.n)}</button>`).join("")}</div>`:""}
 <section class="vz-top">${card(H)}<div class="vz-side"><h3><span>مصروف هذا الشهر</span> <b>${LT(money(opSum(mon)))}</b></h3>${mon.length?bars(mon):`<p class="vz-h" style="text-align:start">لا عمليات في هذا الشهر.</p>`}${act?`<div class="vz-act">${act}</div>`:""}</div></section>
 <div class="vz-tb" role="tablist">${TB.map(x=>`<button type="button" role="tab" aria-selected="${t===x[0]}" class="${t===x[0]?"on":""}" data-vz="tab" data-v="${x[0]}"><span>${x[1]}</span> <b data-notr>${x[2]}</b></button>`).join("")}</div>
 <div class="bnk-ls">${L.length?t==="op"?list(L.slice(0,n),my?"mine":H.length>1&&!VH?"all":""):L.slice(0,n).map(stRow).join(""):`<div class="bnk-e"><i>${I_CARD}</i><b>${em[0]}</b>${em[1]}${own&&!H.length&&K.rdy()?`<p><button type="button" class="bnk-b sm" data-bt="acc">🔑 من يرى المديول</button></p>`:""}</div>`}</div>${L.length>n?`<p style="text-align:center"><button type="button" class="bnk-b sm" data-bt="more">عرض المزيد</button></p>`:""}</div>`}
 // الكارت في الصفحة الرئيسية للمديول
 function home(){const S=stms(),U=ops().filter(isNew),n=v=>K.rdy()?v:"…",o=S.filter(openSt).reduce((s,d)=>s+N(d.amt),0);return `<button type="button" class="bnk-cd" data-bt="sec" data-v="v"><span class="bnk-cdh"><i>${I_CARD}</i><span><b>بطاقة الشركة</b><small>ما يُدفع بالبطاقة: مشتريات وتأشيرات وغيرها</small></span><em aria-hidden="true">‹</em></span><span class="bnk-cdn"><span class="bnk-wait"><small>بانتظار التعميد</small><b data-notr>${n(S.filter(d=>d.st==="wait").length)}</b></span><span class="bnk-ok"><small>معمّد لم يُسدَّد</small><b data-notr>${n(S.filter(d=>d.st==="ok"||d.st==="pr").length)}</b></span><span class="bnk-x"><small>عمليات لم تُرسل</small><b data-notr>${n(U.length)}</b></span></span><span class="bnk-cdf"><span>مصروف لم يُسدَّد بعد</span> <b>${LT(money(opSum(U)+o)+" SAR")}</b></span></button>`}
 // ---------- داخل نافذة الكشف (bt.js يرسم الأزرار والسجل) ----------
 const slip=d=>`<div class="bnk-to"><small>كشف بطاقة</small><h4 data-notr>${E(d.by&&d.by.n||"")}</h4><div class="vz-in">${bars(d.L||[])}</div></div>`;
 const span=d=>{const D=(d.L||[]).map(o=>o.dt).sort();return D.length?LT(dmy(D[0])+(D[0]===D[D.length-1]?"":" – "+dmy(D[D.length-1]))):""};
 function flags(d){const m=(d.L||[]).filter(o=>!nInv(o));return m.length?`<div class="bnk-fl"><div class="bnk-wait">${I_WARN}<div><b><span>عمليات بلا فاتورة:</span> <span data-notr>${m.length}</span></b><br>${NT(m.slice(0,6).map(o=>o.m).join("، ")+(m.length>6?"…":""))}</div></div></div>`:`<div class="bnk-fl"><div class="bnk-paid">${I_CK}<div>كل العمليات مرفقة بفواتيرها.</div></div></div>`}
 const rows=d=>`<div class="bnk-h"><span>عمليات الكشف</span> · <bdi data-notr>${(d.L||[]).length}</bdi></div><div class="bnk-ls">${list(d.L||[],d.by&&d.by.e===me()&&mine()&&openSt(d)?"mine":"")}</div>`;
 // ---------- تسجيل عملية أو تعديلها ----------
 function form(o){SEE="";const id=o&&o.id||"",t=today();VN={id,o:o||null,c:o?o.c:"",d:!o||o.dt===t?0:o.dt===addD(t,-1)?-1:1,ref:id||doc(collection(X().db,"bto")).id,saved:false};
  const l4=o?o.l4:K.my4();
  K.open(`${K.head(o?"تعديل العملية":"تسجيل عملية بالبطاقة",`${NT(o?o.by.n:X().me.n||"")} · ${LT("•••• "+l4)}`)}<div class="bnk-mb bnk-fm vz-fm">
 <div class="vz-am"><input id="vz-a" inputmode="decimal" placeholder="0.00" autocomplete="off" aria-label="المبلغ" value="${o?E(money(o.a)):""}"><span>ريال سعودي</span></div><p class="vz-h">المبلغ كما خصمه البنك من البطاقة</p>
 <label class="hl" id="vz-cl">نوع المصروف</label><div class="vz-ct" id="vz-ct" role="radiogroup" aria-labelledby="vz-cl"></div>
 <div class="bnk-g2"><div><label class="hl" for="vz-m">دُفع لمن؟</label><input id="vz-m" maxlength="60" autocomplete="off" placeholder="مثال: جرير، منصة أبشر" value="${o?E(o.m):""}"></div><div><label class="hl">تاريخ العملية</label><div class="vz-dt" id="vz-dt"></div><input id="vz-dd" type="date" min="${addD(t,-90)}" max="${t}" value="${o?E(o.dt):""}" aria-label="تاريخ العملية" hidden></div></div>
 <label class="hl" for="vz-w">تفاصيل العملية (اختياري)</label><input id="vz-w" maxlength="200" autocomplete="off" placeholder="مثال: رسوم 4 تأشيرات عمل للمستودع" value="${o?E(o.w||""):""}">
 <label class="hl">${o&&nInv(o)?"إضافة فاتورة أخرى (اختياري)":"صوّر الفاتورة أو أرفقها (ويمكن إضافتها لاحقاً)"}</label><div id="vz-at"></div>
 <div class="bnk-bar bnk-pri"><button type="button" class="bnk-b ok gw" data-vz="save">${I_CK}<span>${o?"حفظ التعديل":"حفظ العملية"}</span></button>${o?`<button type="button" class="bnk-b gw" data-bt="mx">إلغاء</button>`:`<button type="button" class="bnk-b gw" data-vz="more">${I_PLUS}<span>حفظ وتسجيل أخرى</span></button>`}</div></div>`,true);
  MP=multiPick(g("vz-at"),{max:4,toast:X().toast,w:1600,cap:330000});sync()}
 function sync(){const c=g("vz-ct"),d=g("vz-dt");if(!c||!VN)return;
  c.innerHTML=Object.keys(VC).map(k=>`<button type="button" role="radio" aria-checked="${VN.c===k}" class="${VN.c===k?"on":""}" style="--k:${VC[k][2]}" data-vz="cat" data-v="${k}"><i>${VC[k][1]}</i><span>${VC[k][0]}</span></button>`).join("");
  d.innerHTML=[[0,"اليوم"],[-1,"أمس"],[1,"تاريخ آخر"]].map(x=>`<button type="button" aria-pressed="${VN.d===x[0]}" class="${VN.d===x[0]?"on":""}" data-vz="day" data-v="${x[0]}">${x[1]}</button>`).join("");
  g("vz-dd").hidden=VN.d!==1}
 async function save(t,more){
  const T=X().toast,bad=(m,id)=>{T(m,"er");const f=g(id);if(f)f.focus()};if(!VN)return;
  const a=num(V$("vz-a")),m=clean(V$("vz-m"),60),w=clean(V$("vz-w"),200),dt=VN.d===0?today():VN.d===-1?addD(today(),-1):V$("vz-dd");
  if(!(a>0))return bad("اكتب المبلغ بالأرقام، وبحد أقصى خانتان بعد الفاصلة","vz-a");if(a>1e7)return bad("المبلغ أكبر من الحد المسموح","vz-a");
  if(!VC[VN.c]){T("اختر نوع المصروف","er");const q=g("vz-ct");if(q)q.scrollIntoView({block:"center"});return}
  if(m.length<2)return bad("اكتب اسم من دفعت له","vz-m");
  if(!isDate(dt)||dt>today()||(!(VN.o&&VN.o.dt===dt)&&dt<addD(today(),-90)))return bad("اختر تاريخاً خلال آخر 90 يوماً","vz-dd");
  if(MP&&MP.busy())return T("انتظر تجهيز المرفقات","er");
  const now=Date.now(),o=VN.o,id=VN.ref,ex=MP?MP.imgs().concat(MP.files()):[],V=VN,d=Object.assign({dt,c:VN.c,m,a,l4:o?o.l4:K.my4(),by:o?o.by:K.who(),ts:o?o.ts:now,upd:now},w?{w}:{});let bd=0;
  if(await K.run(t,async()=>{
   if(!V.saved){const was=!o&&K.ops().get(id);if(was)d.ts=was.ts;/* وصلت في محاولة سابقة انقطعت */await K.setDoc(doc(X().db,"bto",id),d);V.saved=true}
   if(ex.length){let st=2;if(o)try{(await loadAtts(X().db,"bto",id,"x")).forEach(x=>{if(x.k>=st)st=x.k+1})}catch(e){}bd=await saveExtras(X().db,"bto",id,ex,st);K.pull()}},"")){
   VN=null;MP=null;VT="op";T(bd?"حُفظت العملية، وتعذّر رفع الفاتورة. افتح العملية وأضفها من جديد":o?"✅ حُفظ التعديل":"✅ سُجّلت العملية، وتراها المالية الآن",bd?"er":"");if(more)form();else K.close();K.paint()}}
 // ---------- عملية واحدة ----------
 function see(id){const o=K.ops().get(id),q=o?null:[].concat(...stms().map(d=>d.L||[])).find(x=>x.i===id);if(!o&&!q){X().toast("هذه العملية لم تعد موجودة","er");return}
  const x=o||q,c=cat(x.c),s=o&&o.s?K.dm().get(o.s):null,my=!!o&&o.by.e===me()&&mine(),ed=my&&!o.s,ad=my&&(ed||!!s&&openSt(s));SEE=id;MP=null;const tk=++TOK;
  K.open(`${K.head(E(c[0]),`${LT(dmy(x.dt))}${o?` · ${NT(o.by.n)}`:""}`)}<div class="bnk-mb bnk-fm"><div class="bnk-slip"><div class="bnk-top"><div><small>مبلغ العملية</small><div class="a"><span data-notr>${money(x.a)}</span> <i data-notr>SAR</i></div></div></div><div class="bnk-to"><small>دُفع إلى</small><h4 data-notr>${E(x.m)}</h4></div><div class="bnk-dl">${x.w?`<div class="hw"><small>تفاصيل العملية</small><b>${NT(x.w)}</b></div>`:""}${o?`<div><small>وقت التسجيل</small><b>${LT(K.dtm(o.ts))}</b></div><div><small>رقم البطاقة</small><b>${LT("•••• "+o.l4)}</b></div>`:""}<div><small>كشف المالية</small><b>${s?`<button type="button" class="vz-lk" data-bt="open" data-i="${E(s.id)}" data-notr>${E(s.no)}</button>`:o&&!o.s?"لم تُرسل بعد":"—"}</b></div></div></div>
 <div class="bnk-h">الفاتورة</div><div id="vz-inv" class="bnk-hint">جارٍ التحميل…</div>${ad?`<div id="vz-at"></div><div id="vz-ab" class="bnk-bar"><button type="button" class="bnk-b p gw" data-vz="att">حفظ الفاتورة</button></div>`:""}
 ${ed?`<div class="bnk-bar"><button type="button" class="bnk-b" data-vz="edit" data-i="${E(id)}">✏️ تعديل العملية</button><button type="button" class="bnk-b no" data-vz="del" data-i="${E(id)}">حذف العملية</button></div>`:""}</div>`,false);
  if(ad)MP=multiPick(g("vz-at"),{max:4,toast:X().toast,w:1600,cap:330000});
  loadAtts(X().db,"bto",id,"x").then(L=>{if(TOK!==tk)return;SL=L;const w=g("vz-inv");if(!w)return;w.className=L.length?"hrs-at":"bnk-hint";w.innerHTML=L.length?L.map((x,i)=>`<span><button type="button" class="v${x.file||x.pdf?" pf":""}" data-vz="inv" data-n="${i}">${x.file||x.pdf?`📄 <span data-notr>${E(x.nm||"")}</span>`:`<img src="${E(x.src)}" alt="الفاتورة">`}</button>${ed?`<button type="button" class="vz-dx" data-vz="dinv" data-n="${i}" aria-label="حذف الفاتورة">✕</button>`:""}</span>`).join(""):"لم تُرفق فاتورة لهذه العملية."},()=>{const w=g("vz-inv");if(TOK===tk&&w)w.textContent="تعذّر تحميل الفاتورة. أعد فتح العملية."})}
 async function addInv(t){const id=SEE;if(!id||!MP)return;const ex=MP.imgs().concat(MP.files()),T=X().toast;if(MP.busy())return T("انتظر تجهيز المرفقات","er");if(!ex.length)return T("اختر صورة الفاتورة أو ملفها أولاً","er");let bad=0;
  if(await K.run(t,async()=>{let st=2;(await loadAtts(X().db,"bto",id,"x")).forEach(x=>{if(x.k>=st)st=x.k+1});bad=await saveExtras(X().db,"bto",id,ex,st)},"")){T(bad?"تعذّر رفع بعض الملفات":"✅ حُفظت الفاتورة",bad?"er":"");K.pull();K.cln();see(id)}}
 // ---------- إرسال للمالية ----------
 // لو تغيّرت البطاقة: كل بطاقة في كشف، والأقدم أولاً
 function batch(){const U=ops().filter(o=>o.by.e===me()&&isNew(o)).sort((a,b)=>N(a.ts)-N(b.ts));return U.length?U.filter(o=>o.l4===U[0].l4).slice(0,MAXS):[]}
 function review(){SEE="";const L=batch(),all=ops().filter(o=>o.by.e===me()&&isNew(o)).length;if(!L.length)return;const mis=L.filter(o=>!nInv(o));SL=L.map(o=>o.id);
  K.open(`${K.head("كشف البطاقة للمالية",`${LT("•••• "+L[0].l4)} · <span>عدد العمليات</span> <span data-notr>${L.length}</span>`)}<div class="bnk-mb"><div class="vz-sum"><small>إجمالي الكشف</small><strong>${LT(money(opSum(L)))} <i>ريال سعودي</i></strong>${bars(L)}</div>
 ${mis.length?`<div class="bnk-fl"><div class="bnk-wait">${I_WARN}<div><b><span>عمليات بلا فاتورة:</span> <span data-notr>${mis.length}</span></b><br>يمكنك الإرسال الآن وإضافة الفاتورة قبل السداد، وتراها المالية بعلامة «بلا فاتورة».</div></div></div>`:""}
 ${all>L.length?`<div class="bnk-note" style="margin:14px 0 0">باقي عملياتك يُرسل في كشف آخر بعد هذا الكشف.</div>`:""}
 <div class="bnk-bar bnk-pri"><button type="button" class="bnk-b ok gw" data-vz="go">${I_SEND}<span>إرسال للمالية</span></button><button type="button" class="bnk-b" data-bt="mx">إلغاء</button></div><div class="bnk-h">عمليات الكشف</div><div class="bnk-ls">${list(L,"")}</div></div>`,false)}
 async function go(t){const T=X().toast;let r=null;if(!SL.length)return;
  if(await K.run(t,async()=>{const j=await K.rpc("bt_send",{p_ids:SL.slice()});r=j},"",e=>/bt\/changed|bt\/card/.test(String(e&&e.message||""))?(K.pull(),"تغيّرت العمليات منذ فتح الكشف. راجعها ثم أرسل من جديد"):"")){
   SL=[];K.close();VT="st";T("✅ وصل الكشف للمالية");if(r&&r.id)K.ping(r.id);K.pull();K.paint()}}
 // ---------- بطاقة موظف (مالك النظام) ----------
 function setup(e,n,a){K.open(`${K.head("بطاقة الشركة",NT(n))}<div class="bnk-mb bnk-fm"><div class="bnk-note">يسجّل ما يدفعه بالبطاقة ويرسله لك في كشف للتعميد. لا يرى من التحويلات غير بطاقته، إلا إذا فتحت له أكثر من ذلك.</div><label class="hl" for="vz-l4">آخر 4 أرقام من البطاقة</label><input id="vz-l4" class="am" inputmode="numeric" maxlength="4" autocomplete="off" value="${E(a&&a.l4||"")}"><p class="bnk-hint">لا تكتب رقم البطاقة الكامل ولا تاريخها ولا رمزها السري.</p><div class="bnk-bar hrs-btns"><button type="button" class="bnk-b ok gw" data-vz="l4" data-e="${E(e)}">حفظ البطاقة</button>${a&&a.l4?`<button type="button" class="bnk-b no" data-vz="l4x" data-e="${E(e)}">إيقاف البطاقة</button>`:""}<button type="button" class="bnk-b" data-bt="mx">إلغاء</button></div></div>`,true)}
 async function click(e){
  const b=e.target.closest&&e.target.closest("[data-vz]");if(!b||!X())return;const v=b.dataset.vz,i=b.dataset.i;
  if(v==="tab"){VT=b.dataset.v;K.lim0();K.paint();return}
  if(v==="h"){VH=b.dataset.v;K.lim0();K.paint();return}
  if(v==="see"){see(i);return}
  if(v==="inv"){const x=SL[+b.dataset.n];if(x){if(x.file)openRef(X().db,x.src,x.nm,"open",X().toast);else zoomOpen(x.src,"")}return}
  if(v==="cat"&&VN){VN.c=b.dataset.v;K.dirty();sync();return}
  if(v==="day"&&VN){VN.d=+b.dataset.v;K.dirty();sync();if(VN.d===1){const f=g("vz-dd");if(f)f.focus()}return}
  if(K.busy())return;
  if(v==="new"&&mine()){form();return}
  if(v==="edit"){const o=K.ops().get(i);if(o&&!o.s)form(o);return}
  if(v==="save"||v==="more"){save(b,v==="more");return}
  if(v==="send"&&mine()){review();return}
  if(v==="go"){go(b);return}
  if(v==="att"){addInv(b);return}
  if(v==="dinv"){const x=SL[+b.dataset.n],id=SEE;if(!x||!confirm("حذف هذه الفاتورة؟"))return;if(await K.run(b,()=>dropAtt(X().db,x.path,x.file?x.src:""),"حُذفت الفاتورة")){K.pull();see(id)}return}
  if(v==="del"){const o=K.ops().get(i);if(!o||o.s||!confirm("حذف هذه العملية مع فاتورتها؟"))return;if(await K.run(b,async()=>{await dropExtras(X().db,"bto",i);await K.delDoc(doc(X().db,"bto",i))},"حُذفت العملية")){K.close();K.paint()}return}
  if(v==="l4"){const s=digits(V$("vz-l4"));if(!/^[0-9]{4}$/.test(s)){X().toast("اكتب آخر 4 أرقام فقط","er");const f=g("vz-l4");if(f)f.focus();return}K.setCard(b,b.dataset.e,s);return}
  if(v==="l4x"){if(confirm("إيقاف البطاقة؟ لن يستطيع تسجيل عمليات جديدة، وما سجّله يبقى عندك."))K.setCard(b,b.dataset.e,"");return}
 }
 return {view,home,slip,span,flags,rows,setup,click,go:()=>{VT="";VH=null},reset:()=>{VT="";VH=null;VN=null;MP=null;SEE="";SL=[];TOK++}}}
