// 📊 تحليل المخزون (stock.js — v173، 19 نوفمبر 2026، طلب محمد: «أرفع تقرير السيستم والمنصة تطلّع نواقص الفروع وتقترح التحويلات»).
// للأدمن ومالك النظام فقط (القواعد: مجموعة stk قراءة وكتابة is_owner()). لا سيرفر.
// المصدر: ملفان من Power BI بنفس الأعمدة (DESCRIPTION2 الكود، ATTRIBUTE اللون، ITEM_SIZE المقاس، Store Name، Vendor Name، RCVD_QTY، SOLD_QTY):
//   1) ملف الكميات: فيه OH_QTY (الرصيد) بلا تاريخ، والمبيعات فيه من أول السنة حتى يوم التنزيل.
//   2) ملف التاريخ: فيه Date - Year / Month / Day بلا رصيد. ⚠️ Power BI يقطع التصدير عند 150 ألف سطر ويكتب في آخره
//      «Exported data exceeded the allowed volume»: الملف المقطوع يُرفض، ويُنزَّل على فترات أقصر والمنصة تجمعها (كل ملف يستبدل أيام فترته فقط).
// القراءة: xlsx يُفكّ ويُقرأ سطراً سطراً (الورقة 70 ميجا مفكوكة، فلا DOMParser)، أو csv. الربط بين الملفين بالمفتاح (كود، لون، مقاس، فرع).
// التخزين (مضغوط gzip ثم base64): stk/meta، stk/q0..q9 (لقطة الكميات)، stk/d{YYYY-MM}[_n] (مبيعات كل شهر باليوم)، stk/cfg (القواعد).
// القواعد يغيّرها المستخدم من تبويب «القواعد»: حد النواقص (min)، أقل كمية تبقى عند الفرع المسحوب منه (keep)، متى يُعتبر الفرع «لا يبيع» (slow)،
// المخازن المستثناة (ex)، وحدود خاصة لمورد أو كود (ov). الاختبار: supabase\test-stock.mjs على الملفين الحقيقيين.
// (v174) تبويب «اسأل»: سؤال حر (كود، فرع، لون، مقاس، فترة) ← parseAsk (قواعد ثابتة، لا تخمين) ← storeCard / codeCard (جمع مباشر من الملفين).
//   ضمان الأرقام: num() لا يحوّل غير الرقم إلى صفر، والملف الذي لا يطابق سطر Total لا يُحفظ، coverage() تحذّر بالشهر واليوم، reconcile() يطابق الملفين.
//   (v190) عمود المستلم (RECEIVED_QTY / RCVD_QTY) يُحفظ ويُعرض لو فيه استلام لعشرين كوداً فأكثر (D.rc، من أول السنة، للعرض فقط). تقرير قديم كان فيه كود واحد برقم مكرر: لا يُعتمد. الخانة الرابعة في لقطة الكميات صارت مورد السطر (rv:1).
// دوال القاعدة (doc, getDoc, setDoc, writeBatch) تمرّرها اللوحة في initStock({fb}): الملف نفسه بلا import
// (v372) المحرك النقي (القراءة، الضغط، الحساب، فهم السؤال) في stkcore.js، والتصميم في stkcss.js. stock.js يعيد تصدير كل ما في المحرك كما كان.
import {spreadAll,spreadCells,crdCalc,ALIAS,mergeQ,DEF,ENV,IMP_MAX,N,SEP,addDays,arDig,askReset,askToday,attrCard,availability,branchStock,codeStatus,impList,impParse,hidList,hidSet,HID_MAX,planOnly,todayPlan,avgMonths,cmpCodes,cmpK,cmpPeriods,cmpStores,codeCard,codeShare,codeWhere,covOf,coverage,cvAdd,cvDates,dIx,dayPlan,daysOf,dim,distWeights,distribute,eachCell,exSet,freshOf,gun,gz,histPick,histPut,histPutC,histRows,histRowsC,histSnap,histStats,histThin,itemPivot,itemReport,loadMonth,repCalc,rpCmp,RP_G,loadQ,minOf,mnyK,monthDoc,months,near,newData,nmIdx,nmStem,normAr,num,p2,packQ,parseAsk,parts,priList,priParse,priRank,pubData,purchLog,purchStat,quality,r2,rankBy,rcFlat,rcOf,rcvMap,readFile,reconcile,reorder,salesOverview,salesQuery,sellBuy,setEnv,shortages,sizeOnly,soldMap,soldOf,soldReset,stale,stkFlow,stkReport,storeCard,thruOf,transfers,transitMap,valMerge,valPack,valStats,valTxMap,valUnpack,vendorCard,way,weekSeries,whoHas,wkey,ymd,zk} from "./stkcore.js";
export * from "./stkcore.js";
import {CSS} from "./stkcss.js";
const FB=()=>X&&X.fb?Promise.resolve(X.fb):Promise.reject(new Error("nofb"));
const g=id=>document.getElementById(id);
export const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let X=null,ROOT=null,DATA=null,CFG=Object.assign({},DEF),META=null,LOADED=false,LOADING=false,BUSY="",REP=[],SENT=[],un=[],MFAIL={};// MFAIL: شهور تاريخ فشل تحميلها
const SENT_DAYS=14;// طلب التحويل المُنشأ يبقى معلَّماً على اقتراحه 14 يوماً (حتى يظهر أثره في تقرير السيستم)
let UI={tab:"sum",gp:"m",gf:"",gt:"",sxm:0,bf:"",bso:"lost",bq:"",dp:"",hx:"",hk:"n",bh:60,ba:30,bs:"cover",bx:"",trv:"pair",st:"",vn:"",q:"",sold:1,min:"",per:"ytd",from:"",to:"",fr:"",tt:"",code:"",cl:"",sz:"",pf:"",pt:"",psort:"q",pxd:"",vf:"",vt:"",vs:"",show:"b",son:"",lim:200,aq:"",a:null,rec:null,fcl:"",fz:"",shf:"",shb:"",dsc:"",dsf:"",dso:null,dsr:"",trf:"",tro:"",tgx:0,ccl:"",cz:""};

/* ============ 5) القراءة والحفظ من القاعدة ============ */
const today=()=>{const d=new Date();return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())};
const pid=(id,i)=>id==="q"?"q"+i:i?id+"_"+i:id;// q0..q9 للّقطة، و d2026-06 ثم d2026-06_1.. للشهر
async function getParts(fb,id,n){const a=[];for(let i=0;i<n;i++){const s=await fb.getDoc(fb.doc(X.db,"stk",pid(id,i)));if(!s.exists())return null;a.push(String(s.data().z||""))}return a.join("")}
async function load(){
 if(LOADED||LOADING||!X)return;LOADING=true;paint();
 try{const fb=await FB();const m=await fb.getDoc(fb.doc(X.db,"stk","meta"));META=m.exists()?m.data():null;
  try{const c=await fb.getDoc(fb.doc(X.db,"stk","cfg"));if(c.exists())CFG=Object.assign({},DEF,c.data())}catch(e){}
  try{const c=await fb.getDoc(fb.doc(X.db,"stk","sent"));SENT=c.exists()&&Array.isArray(c.data().l)?c.data().l:[]}catch(e){SENT=[]}
  try{const c=await fb.getDoc(fb.doc(X.db,"stk","lex"));lexFromDb(c.exists()?c.data():null)}catch(e){}// (v197) القاموس المشترك
  try{const c=await fb.getDoc(fb.doc(X.db,"stk","sched"));SCHED=c.exists()?c.data():null}catch(e){}// ⚡ (v401) مواعيد السحب
  await loadPub();if(!X.ro&&rpcC())tabStatus();// 🗄 (v234) حالة جداول قاعدة البيانات (من غير انتظار)
  DATA=newData();soldReset();
  if(META&&META.q&&N(META.q.parts)>0){const z=await getParts(fb,"q",N(META.q.parts));if(z){loadQ(DATA,JSON.parse(await gun(z)));QD=null;await qdFetch(fb)}}// ⚡ (v401) ومعها «آخر العمليات»
  }catch(e){if(!DATA)DATA=newData();REP=[{kind:"r",t:"تعذّر تحميل بيانات المخزون. تأكد من الإنترنت ومن لصق القواعد الجديدة، ثم أعد فتح القسم."}];UI.tab="up"}
 LOADED=true;
 LOADING=false;if(!DATA||!DATA.has)UI.tab="up";paint();setTimeout(histEnsure,2500);slpLoad(true).then(c=>{if(c&&!BUSY)paint()});if(!X.ro)alLoad(true).then(c=>{if(c&&!BUSY)paint()});
}
// تحميل شهور ملفات التاريخ عند الحاجة فقط
async function needMonths(from,to){
 if(!META||!META.d||!DATA)return;const want=(Array.isArray(from)?from:months(from,to)).filter(ym=>META.d[ym]&&!DATA.d[ym]&&!MFAIL[ym]);if(!want.length)return;
 BUSY="جاري تحميل مبيعات الفترة…";paint();const D0=DATA;
 // (v192) كل شهر وحده: شهر فشل تحميله يُعلَّم (MFAIL) ويظهر تنبيه أحمر بزر «أعد المحاولة»، ولا يُحسب صفراً بصمت كما كان
 try{const fb=await FB();let i=0;for(const ym of want){BUSY="جاري تحميل مبيعات الفترة… ("+(++i)+" من "+want.length+")";const e=g("stk-pg");if(e)e.textContent="("+i+" / "+want.length+")";
   try{const z=await getParts(fb,"d"+ym,Math.max(1,N(META.d[ym].parts)));if(DATA!==D0)break;if(z)loadMonth(DATA,ym,JSON.parse(await gun(z)));else MFAIL[ym]=1}catch(x){MFAIL[ym]=1}}soldReset()}catch(e){want.forEach(ym=>{if(!DATA.d[ym])MFAIL[ym]=1})}
 BUSY="";paint();
}
const by=()=>({e:String(X.me&&X.me.e||"").slice(0,120),n:String(X.me&&X.me.n||"").slice(0,60)});
async function saveQ(R,src){
 // (v329) ملف بلا Description1 لا يمسح الأسماء المحفوظة: تبقى لأكواد الملف الجديد
 {const old0=DATA&&DATA.nm?DATA.nm:{},own=R.nm||{},nm={};R.nmOwn=Object.keys(own).length;R.k.forEach(x=>{const c=x[0],n=own[c]||old0[c];if(n)nm[c]=n});R.nm=nm}
 const fb=await FB(),z=await gz(packQ(R)),P=parts(z);if(P.length>10)throw new Error("big");
 const old=META&&META.q?N(META.q.parts):0,b=fb.writeBatch(X.db);P.forEach((p,i)=>b.set(fb.doc(X.db,"stk","q"+i),{v:1,z:p,at:Date.now()}));for(let i=P.length;i<old;i++)b.delete(fb.doc(X.db,"stk","q"+i));
 const meta=Object.assign({v:1},META||{},{at:Date.now(),by:by(),q:{at:Date.now(),parts:P.length,rows:R.n,skus:R.k.length,sold:R.sum.sold,on:R.sum.on,from:R.from||"",to:R.to||"",src:String(src||"").slice(0,120),chk:R.tot.sold!==undefined?1:0,rc:R.rcOk?R.sum.rc:0}});if(!meta.d)meta.d={};
 b.set(fb.doc(X.db,"stk","meta"),meta);await b.commit();META=meta;
 DATA=newData();loadQ(DATA,{nm:R.nm||{},st:R.st,vn:R.vn,k:R.k,rv:1,vs:R.vs||[],rc:rcFlat(R),r:[...R.q].map(e=>[e[0]].concat(e[1]))});soldReset();// شهور التاريخ تُحمَّل من جديد عند الطلب (على القاموس الجديد)
}
/* ---- (v326) 🕰 تاريخ المخزون: الحفظ (للأدمن ومالك النظام، تلقائياً بعد كل ملف كميات أو أول فتح بعده) والقراءة ---- */
let HIST=null,HISTS=0,HISTV=0,HM={},HMS={},HBZ=false,HERR="";// HISTS: 0 لم يُقرأ، 1 جارٍ، 2 تم، 3 فشل · HM = مستندات الشهور
function histReset(){HIST=null;HISTS=0;HISTV=0;HM={};HMS={};HBZ=false;HERR=""}
async function histDoc(fb,id){const s=await fb.getDoc(fb.doc(X.db,"stkh",id));return s.exists()?JSON.parse(await gun(String(s.data().z||""))):null}
async function histLoad(){if(HISTS===1||!X)return;HISTS=1;try{const fb=await FB(),y=+qEnd().slice(0,4),a=await histDoc(fb,"y"+(y-1)),b=await histDoc(fb,"y"+y);HIST={};HIST[y-1]=a;HIST[y]=b;HISTS=2}catch(e){HISTS=3}HISTV++;if(UI.tab==="ask"||UI.tab==="up")paint()}
const histDays=()=>{const o=[];if(HIST)for(const y of Object.keys(HIST).sort())if(HIST[y]&&Array.isArray(HIST[y].d))HIST[y].d.forEach(x=>o.push(x));return o};
async function histMonths(yms){const w=yms.filter(m=>!HMS[m]);if(!w.length||!X)return;w.forEach(m=>{HMS[m]=1});try{const fb=await FB();for(const m of w){HM[m]=await histDoc(fb,"m"+m);HMS[m]=2}}catch(e){w.forEach(m=>{if(HMS[m]===1)HMS[m]=3})}HISTV++;if(UI.tab==="ask")paint()}
async function histEnsure(){
 if(HBZ||!X||X.ro||!DATA||!DATA.has||!META||!META.q||!N(META.q.at))return;if(BUSY){setTimeout(histEnsure,4000);return}
 HBZ=true;const D0=DATA,at=N(META.q.at),day=qEnd(),y=day.slice(0,4),ym=day.slice(0,7);
 try{const fb=await FB();if(HISTS!==2)await histLoad();if(HISTS!==2)throw new Error("read");
  const cur=HIST[y]||null,old=cur?cur.d.find(x=>x.d===day):null;if(old&&N(old.at)>=at){HERR="";return}
  // المستلم حديثاً (لحساب الراكد كما في التقرير): شهور المشتريات اللازمة
  const RR=rcvRange();if(RR)for(const m of months(RR.from,RR.to))if(META.d&&META.d[m]&&!DATA.d[m]){const z=await getParts(fb,"d"+m,Math.max(1,N(META.d[m].parts)));if(DATA!==D0)return;if(!z)throw new Error("read");loadMonth(DATA,m,JSON.parse(await gun(z)))}
  envSync();const sp=spanR(),S=histSnap(DATA,CFG,{day,at,from:META.q.from||"",days:pDays(null)});if(!S||!sp)return;
  // 🛡 قراءة حديثة قبل الكتابة: مستند غير موجود يُتأكد منه مرة ثانية بعد قراءة meta (إثبات أن القراءة تعمل) حتى لا يُكتب فوق تاريخ موجود
  const fresh=async id=>{const a=await histDoc(fb,id);if(a)return a;const m=await fb.getDoc(fb.doc(X.db,"stk","meta"));if(!m.exists())throw new Error("read");return await histDoc(fb,id)};
  const yd=await fresh("y"+y),md=await fresh("m"+ym);if(DATA!==D0)return;const ex=yd?yd.d.find(x=>x.d===day):null;if(ex&&N(ex.at)>=at){HIST[y]=yd;HISTV++;return}
  let Y=histPut(yd,S.row),zy=await gz(JSON.stringify(Y));if(zy.length>880000){Y=histThin(Y);zy=await gz(JSON.stringify(Y))}
  const M=histPutC(md,day,S.codes),zm=await gz(JSON.stringify(M));if(zy.length>980000||zm.length>980000)throw new Error("big");
  const b=fb.writeBatch(X.db);b.set(fb.doc(X.db,"stkh","y"+y),{v:1,z:zy,at:Date.now()});b.set(fb.doc(X.db,"stkh","m"+ym),{v:1,z:zm,at:Date.now()});await b.commit();
  HIST[y]=Y;HM[ym]=M;HMS[ym]=2;HERR="";HISTV++}
 catch(e){HERR=e&&e.code==="permission-denied"?"rules":String(e&&(e.code||e.message)||"x").slice(0,40);HISTV++}
 finally{HBZ=false;if(X&&UI.tab==="up"&&!BUSY)paint()}
}
function histCard(){
 if(HISTS===0){setTimeout(histLoad,0)}const L=histDays();
 const st=HERR==="rules"?`<div class="stk-rep w">لم يبدأ الحفظ: الصق القواعد الجديدة في Supabase ثم افتح هذا القسم مرة أخرى.</div>`:HERR?`<div class="stk-rep w">تعذّر حفظ لقطة اليوم. يُعاد تلقائياً عند فتح القسم مرة أخرى.</div>`:HISTS===3?`<div class="stk-rep w">تعذّرت قراءة تاريخ المخزون. تأكد من الإنترنت ومن لصق القواعد الجديدة.</div>`:"";
 return `<div class="stk-card"><h3>🕰 تاريخ المخزون</h3>${L.length?`<p>عدد اللقطات المحفوظة <b data-notr>${fmt(L.length)}</b> · من <b data-notr dir="ltr">${E(L[0].d)}</b> إلى <b data-notr dir="ltr">${E(L[L.length-1].d)}</b></p>`:`<p>${HISTS===1?"جاري القراءة…":"لا لقطات محفوظة بعد."}</p>`}${st}<p style="margin-top:10px">مع كل ملف كميات تُحفظ لقطة ملخصة (رصيد ومبيعات الشركة وكل فرع ومورد وكود)، فيظهر في «اسأل» تطوّر المخزون والدوران الفعلي. لقطة واحدة لكل يوم، ولا تُحذف، وهي داخل النسخة الاحتياطية.</p></div>`}
// ملف تاريخ: يستبدل أيام فترته فقط في كل شهر يمسّه (الفترة من ذيل الملف، وإلا الأيام الموجودة فيه)
async function saveD(R){
 const fb=await FB(),touched=Object.keys(R.mon).sort();if(!touched.length)return 0;
 const from=R.from||R.days[0],to=R.to?addDays(R.to,-1):R.days[R.days.length-1],inR=R.from?(d=>d>=from&&d<=to):(set=>d=>set.has(d))(new Set(R.days));
 const all=R.from?months(from,to):touched,meta=Object.assign({v:1,d:{}},META||{});meta.d=Object.assign({},meta.d);if(!DATA)DATA=newData();
 const sg=new Set(R.st.map(x=>dIx(DATA,DATA.st,DATA.sti,x)));// مخازن هذا الملف
 for(const ym of all){
  // القديم الباقي من الشهر (أيام خارج فترة الملف)
  if(META&&META.d&&META.d[ym]&&!DATA.d[ym]){const z=await getParts(fb,"d"+ym,Math.max(1,N(META.d[ym].parts)));if(z)loadMonth(DATA,ym,JSON.parse(await gun(z)))}
  // (v248) لو الشهر فيه ملف مشتريات (rv): المشتريات تبقى كما هي، وعمود الاستلام في ملف التاريخ يُتجاهل حتى لا يتكرر
  const pm0=META&&META.d&&META.d[ym],hasRv=!!(pm0&&Array.isArray(pm0.rv)&&pm0.rv.length);
  const old=DATA.d[ym]||[],keep=[];for(let i=0;i<old.length;i+=5){if(!inR(ymd(ym,old[i+2]))||!sg.has(old[i+1]))keep.push(old[i],old[i+1],old[i+2],old[i+3],old[i+4]);else if(hasRv&&old[i+4])keep.push(old[i],old[i+1],old[i+2],0,old[i+4])}
  const inc=R.mon[ym]||[],inc2=[];for(let i=0;i<inc.length;i+=5){if(!inc[i+3]&&(hasRv||!inc[i+4]))continue;inc2.push(inc[i],inc[i+1],inc[i+2],inc[i+3],hasRv?0:inc[i+4])}
  loadMonth(DATA,ym,{st:R.st,k:R.k,r:inc2},keep);
  const r=DATA.d[ym];let sold=0,dmin=32,dmax=0;for(let i=0;i<r.length;i+=5){sold+=r[i+3];if(!r[i+3])continue;if(r[i+2]<dmin)dmin=r[i+2];if(r[i+2]>dmax)dmax=r[i+2]}if(dmin>dmax){dmin=0;dmax=0}
  // الأيام التي يغطيها ما رُفع لهذا الشهر (من فترة ذيل الملف؛ وبلا ذيل: من أول يوم إلى آخر يوم فيه)، مدموجة مع ما سبق
  let ca,cb;if(R.from){ca=from.slice(0,7)===ym?+from.slice(8):1;cb=to.slice(0,7)===ym?+to.slice(8):dim(ym)}else{const ds=R.days.filter(d=>d.slice(0,7)===ym);ca=ds.length?+ds[0].slice(8):0;cb=ds.length?+ds[ds.length-1].slice(8):0}
  const pm=META&&META.d&&META.d[ym],cv=cvAdd(pm?(Array.isArray(pm.cv)?pm.cv:[[N(pm.dmin)||1,N(pm.dmax)||1]]):[],ca,cb);
  const b=fb.writeBatch(X.db),oldP=META&&META.d&&META.d[ym]?Math.max(1,N(META.d[ym].parts)):0;
  if(!r.length){for(let i=0;i<oldP;i++)b.delete(fb.doc(X.db,"stk",i?"d"+ym+"_"+i:"d"+ym));delete meta.d[ym];delete DATA.d[ym]}
  else{const P=parts(await gz(JSON.stringify(monthDoc(DATA,ym))));if(P.length>10)throw new Error("big");P.forEach((p,i)=>b.set(fb.doc(X.db,"stk",i?"d"+ym+"_"+i:"d"+ym),{v:1,z:p,at:Date.now()}));for(let i=P.length;i<oldP;i++)b.delete(fb.doc(X.db,"stk","d"+ym+"_"+i));
   meta.d[ym]=Object.assign({n:r.length/5,parts:P.length,sold,dmin,dmax,cv,at:Date.now()},hasRv?{rv:pm0.rv,rq:N(pm0.rq)}:{})}
  meta.at=Date.now();meta.by=by();b.set(fb.doc(X.db,"stk","meta"),meta);await b.commit();META=Object.assign({},meta)}
 soldReset();LASTD=all;return all.length;
}
/* 📥 (v248) ملف المشتريات (الاستلام من المورد بالتاريخ، من Power BI يدوياً حتى يتم الربط بالسيستم):
   يُحفظ في نفس مستندات الشهر (الخانة الخامسة = المستلم) فلا يحتاج قواعد جديدة. يستبدل استلام أيام فترته في مخازن الملف فقط،
   ولا يلمس المبيعات. meta.d[ym].rv = الأيام التي يغطيها ملف مشتريات، rq = مجموع المستلم في الشهر. */
async function saveR(R){
 const fb=await FB(),touched=Object.keys(R.mon).sort();if(!touched.length)return 0;
 const from=R.from||R.days[0],to=R.to?addDays(R.to,-1):R.days[R.days.length-1],inR=R.from?(d=>d>=from&&d<=to):(set=>d=>set.has(d))(new Set(R.days));
 const all=R.from?months(from,to):touched,meta=Object.assign({v:1,d:{}},META||{});meta.d=Object.assign({},meta.d);if(!DATA)DATA=newData();
 const sg=new Set(R.st.map(x=>dIx(DATA,DATA.st,DATA.sti,x)));
 for(const ym of all){
  if(META&&META.d&&META.d[ym]&&!DATA.d[ym]){const z=await getParts(fb,"d"+ym,Math.max(1,N(META.d[ym].parts)));if(z)loadMonth(DATA,ym,JSON.parse(await gun(z)))}
  const old=DATA.d[ym]||[],keep=[];
  for(let i=0;i<old.length;i+=5){const own=inR(ymd(ym,old[i+2]))&&sg.has(old[i+1]);if(!own){keep.push(old[i],old[i+1],old[i+2],old[i+3],old[i+4]);continue}
   if(old[i+3])keep.push(old[i],old[i+1],old[i+2],old[i+3],0)}// المبيعات تبقى، واستلامها القديم يُستبدل
  loadMonth(DATA,ym,{st:R.st,k:R.k,r:R.mon[ym]||[]},keep);
  const r=DATA.d[ym];let sold=0,rq=0,dmin=32,dmax=0;for(let i=0;i<r.length;i+=5){sold+=r[i+3];rq+=r[i+4];if(!r[i+3])continue;if(r[i+2]<dmin)dmin=r[i+2];if(r[i+2]>dmax)dmax=r[i+2]}if(dmin>dmax){dmin=0;dmax=0}
  let ca,cb;if(R.from){ca=from.slice(0,7)===ym?+from.slice(8):1;cb=to.slice(0,7)===ym?+to.slice(8):dim(ym)}else{const ds=R.days.filter(d=>d.slice(0,7)===ym);ca=ds.length?+ds[0].slice(8):0;cb=ds.length?+ds[ds.length-1].slice(8):0}
  const pm=META&&META.d&&META.d[ym],rv=cvAdd(pm&&Array.isArray(pm.rv)?pm.rv:[],ca,cb);
  const b=fb.writeBatch(X.db),oldP=pm?Math.max(1,N(pm.parts)):0;
  if(!r.length){for(let i=0;i<oldP;i++)b.delete(fb.doc(X.db,"stk",i?"d"+ym+"_"+i:"d"+ym));delete meta.d[ym];delete DATA.d[ym]}
  else{const P=parts(await gz(JSON.stringify(monthDoc(DATA,ym))));if(P.length>10)throw new Error("big");P.forEach((p,i)=>b.set(fb.doc(X.db,"stk",i?"d"+ym+"_"+i:"d"+ym),{v:1,z:p,at:Date.now()}));for(let i=P.length;i<oldP;i++)b.delete(fb.doc(X.db,"stk","d"+ym+"_"+i));
   // شهر بلا ملف مبيعات: cv فارغة (coverage تعتبره غير مرفوع)
   meta.d[ym]=Object.assign({},pm||{},{n:r.length/5,parts:P.length,sold,dmin:pm?N(pm.dmin)||dmin:dmin,dmax:pm?N(pm.dmax)||dmax:dmax,cv:pm&&Array.isArray(pm.cv)?pm.cv:pm?[[N(pm.dmin)||1,N(pm.dmax)||1]]:[],rv,rq,at:Date.now()})}
  meta.at=Date.now();meta.by=by();b.set(fb.doc(X.db,"stk","meta"),meta);await b.commit();META=Object.assign({},meta)}
 soldReset();ENVK="";LASTD=all;return all.length;
}
/* (v278) المشتريات = استلام مخزن المستودع في الأيام التي يغطيها ملف المشتريات فقط.
   الخانة الخامسة في مستندات الشهور فيها أيضاً «المستلم» من ملفات التاريخ لكل فرع (تحويلات المستودع للفروع)، وهذا ليس شراء */
const PURO=()=>({wh:CFG.wh,okDay:(ym,d)=>{const m=META&&META.d&&META.d[ym];return !!(m&&Array.isArray(m.rv)&&m.rv.some(x=>Array.isArray(x)&&d>=x[0]&&d<=x[1]))}});
const rcvMonths=()=>Object.keys(META&&META.d||{}).filter(ym=>Array.isArray(META.d[ym].rv)&&META.d[ym].rv.length).sort();
// مدى ملفات المشتريات المطلوب للراكد: آخر N يوماً حتى يوم ملف الأرصدة
const rcvRange=()=>{const f=freshOf(CFG);if(!f||!rcvMonths().length||!(META&&META.q))return null;const e=qEnd(),t=today();return {from:addDays(e,-(f-1)),to:t>e?t:e}};// حتى اليوم: استلام بعد ملف الأرصدة يُحسب كذلك
let LASTD=[];// (v234) الشهور اللي آخر ملف تاريخ لمسها (لجداول قاعدة البيانات)
// 📤 (v179) النشر للفروع (stkpub): الأجزاء والفروع أولاً ثم meta (الفرع يقرأ meta ويتجاهل أي جزء رقمه مختلف = نشر لم يكتمل)
let PUB=null,PUBBUSY=false;
async function loadPub(){try{const fb=await FB();const s=await fb.getDoc(fb.doc(X.db,"stkpub","meta"));PUB=s.exists()?s.data():null}catch(e){PUB=null}}
async function publish(quiet){
 if(!DATA||!DATA.has||PUBBUSY||!X)return false;PUBBUSY=true;if(!quiet){BUSY="جاري النشر للفروع…";paint()}
 try{const fb=await FB(),P=pubData(DATA,CFG),v=Date.now(),to=META&&META.q&&META.q.to?String(META.q.to).slice(0,12):"";
  if(!PUB)await loadPub();const oldP=PUB?N(PUB.parts):0;
  for(let i=0;i<P.parts.length;i++)await fb.setDoc(fb.doc(X.db,"stkpub","a"+i),{v,c:P.parts[i]});
  const codes=Object.keys(P.br);for(let i=0;i<codes.length;i+=12){const b=fb.writeBatch(X.db);codes.slice(i,i+12).forEach(c=>b.set(fb.doc(X.db,"stkpub","b"+c),{v,at:v,to,l:P.br[c]}));await b.commit()}
  const meta={v,at:v,to,parts:P.parts.length,n:P.n,by:by().e};await fb.setDoc(fb.doc(X.db,"stkpub","meta"),meta);PUB=meta;
  for(let i=P.parts.length;i<oldP;i++)try{const b=fb.writeBatch(X.db);b.delete(fb.doc(X.db,"stkpub","a"+i));await b.commit()}catch(e){}
  if(!quiet&&X.toast)X.toast("📤 نُشر للفروع ✅");return true}
 catch(e){if(X.toast)X.toast(e&&e.code==="permission-denied"?"تعذّر النشر للفروع: الصق القواعد الجديدة في Supabase":"تعذّر النشر للفروع، حاول مرة أخرى");return false}
 finally{PUBBUSY=false;if(!quiet){BUSY="";paint()}}
}
/* 🗄 (v234) جداول قاعدة البيانات الحقيقية (schema stock) للإدارة والـ IT: سطر لكل صنف في كل مخزن، تتملى من الذاكرة بعد كل رفع.
   الصفحة تبعت على دفعات (4000 سطر) والسيرفر يبدّل «الحالي» مرة واحدة في الآخر، فمحدش يشوف نص ملف. */
const TAB_CH=4000;let TABST=null,TABBUSY=false;
const rpcC=()=>X&&X.db&&X.db.c&&typeof X.db.c.rpc==="function"?X.db.c:null;
async function rpcx(fn,args){const c=rpcC();if(!c)throw new Error("norpc");const r=await c.rpc(fn,args);if(r&&r.error)throw r.error;return r?r.data:null}
async function tabPush(kind,ym,meta,rows,lbl){
 const id=await rpcx("stk_tab_begin",{p_kind:kind,p_ym:ym||"",p_meta:Object.assign({n:rows.length},meta||{})});
 for(let i=0;i<rows.length;i+=TAB_CH){const e=g("stk-pg");if(e)e.textContent=lbl+" "+Math.min(100,Math.round((i+TAB_CH)/rows.length*100))+"%";await rpcx("stk_tab_rows",{p_id:id,p_rows:rows.slice(i,i+TAB_CH)})}
 return await rpcx("stk_tab_end",{p_id:id});
}
export function tabOnhandRows(D){const L=[];D.q.forEach((a,ki)=>{if(!a)return;const k=D.k[ki];for(let j=0;j<a.length;j+=4)L.push([k[0],k[1]||"",k[2]||"",D.st[a[j]],a[j+3]>=0&&D.vn[a[j+3]]!==undefined?D.vn[a[j+3]]:"",N(a[j+1]),N(a[j+2]),D.hasRc?rcOf(D,ki,a[j]):null])});return L}
export function tabSalesRows(D,ym){const r=D.d[ym]||[],L=[];for(let i=0;i<r.length;i+=5){const k=D.k[r[i]];L.push([ym+"-"+String(r[i+2]).padStart(2,"0"),k[0],k[1]||"",k[2]||"",D.st[r[i+1]],N(r[i+3]),N(r[i+4])?N(r[i+4]):null])}return L}
async function tabStatus(){try{TABST=await rpcx("stk_tab_status",{})}catch(e){TABST=undefined}}
const tabErr=e=>{const c=String(e&&(e.code||e.message)||e||"");return /PGRST202|Could not find the function|norpc/.test(c)?"الصق القواعد الجديدة في Supabase أولاً":c.slice(0,80)};
async function tabSync(opt){
 if(X.ro||TABBUSY||!DATA||!DATA.has||!rpcC())return null;TABBUSY=true;const out={ok:0,err:""};
 try{
  if(opt.q){const q=META&&META.q||{};await tabPush("onhand","",{from:q.from||"",to:q.to?addDays(q.to,-1):"",src:q.src||""},tabOnhandRows(DATA),"الأرصدة");out.ok++}
  const yms=(opt.yms||[]).filter(ym=>META&&META.d&&META.d[ym]);let fb=null;
  for(const ym of yms){if(!DATA.d[ym]){fb=fb||await FB();const z=await getParts(fb,"d"+ym,Math.max(1,N(META.d[ym].parts)));if(z){loadMonth(DATA,ym,JSON.parse(await gun(z)));soldReset()}}
   const rows=tabSalesRows(DATA,ym);if(rows.length){await tabPush("sales",ym,{},rows,"مبيعات "+ym);out.ok++}}
 }catch(e){out.err=tabErr(e)}
 finally{TABBUSY=false;await tabStatus()}
 return out;
}
async function tabAll(){if(BUSY)return;BUSY="جاري تحديث جداول قاعدة البيانات…";paint();const r=await tabSync({q:true,yms:Object.keys(META&&META.d||{}).sort()});BUSY="";
 if(X.toast)X.toast(!r?"غير متاح هنا":r.err?"تعذّر تحديث الجداول: "+r.err:"🗄 حُدِّثت جداول قاعدة البيانات ✅");paint()}
function tabCard(){
 if(X.ro||!DATA||!DATA.has)return "";const L=Array.isArray(TABST)?TABST:[],oh=L.find(x=>x.kind==="onhand"),sm=L.filter(x=>x.kind==="sales");
 const dt=t=>t?E(new Date(t).toLocaleString("en-GB",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})):"";
 return `<div class="stk-card"><h3>🗄 جداول قاعدة البيانات (للإدارة والـ IT)</h3><p>نفس البيانات محفوظة كجداول حقيقية في Supabase (schema <b data-notr dir="ltr">stock</b>): سطر لكل صنف في كل مخزن. تُقرأ من Table Editor أو SQL Editor أو أي برنامج تقارير، وتُحدَّث تلقائياً مع كل رفع.</p>
 <div class="stk-day"><span style="width:auto;flex:1;direction:rtl">الأرصدة <b data-notr dir="ltr">stock.onhand</b></span><b data-notr>${oh?fmt(oh.rows)+" سطر · "+dt(oh.at):TABST===undefined?"—":"لم تُملأ بعد"}</b></div>
 <div class="stk-day"><span style="width:auto;flex:1;direction:rtl">المبيعات اليومية <b data-notr dir="ltr">stock.sales_daily</b></span><b data-notr>${sm.length?sm.length+" شهر · "+fmt(sm.reduce((s,x)=>s+N(x.rows),0))+" سطر":TABST===undefined?"—":"لم تُملأ بعد"}</b></div>
 ${TABST===undefined?`<p style="color:#8a2218">تعذّر قراءة حالة الجداول: الصق القواعد الجديدة في Supabase ثم اضغط الزر.</p>`:""}
 <button class="bt" type="button" data-sk="tabs" style="margin-top:8px">🗄 حدّث الجداول الآن</button></div>`;
}
async function onFiles(files){
 if(X.ro){if(X.toast)X.toast("رفع الملفات للأدمن ومالك النظام فقط");return}
 if(BUSY||!files||!files.length)return;REP=[];UI.rec=null;MFAIL={};UI.nsel={};UI.tsel={};UI.nrx=null;
 if(typeof CompressionStream==="undefined"||typeof DecompressionStream==="undefined"){REP=[{kind:"r",t:"هذا المتصفح قديم ولا يستطيع قراءة ملفات الإكسل هنا. استخدم Chrome أو Edge حديثاً."}];paint();return}
 let TQ=false;const TY=new Set();// 🗄 (v234) اللي اتحفظ ← جداول قاعدة البيانات مرة واحدة بعد كل الملفات
 for(const f of [...files]){const nm=String(f.name||"ملف");
  try{BUSY="جاري قراءة "+nm+"…";paint();let last=0;const R=await readFile(f,p=>{const pc=Math.round(p*100);if(pc-last>=4){last=pc;const e=g("stk-pg");if(e)e.textContent=pc+"%"}});
   if(!R.ok){REP.push({kind:"r",f:nm,t:"لم نتعرّف على أعمدة هذا الملف. المطلوب: DESCRIPTION2 و Store Name، ومعها SOLD_QTY و OH_QTY (ملف الكميات)، أو SOLD_QTY وأعمدة التاريخ (ملف التاريخ)، أو RCVD_QTY وأعمدة التاريخ (ملف المشتريات)، أو الفرع وأعمدة التاريخ و Net Sales WoTax بلا أكواد (ملف قيمة المبيعات)."});continue}
   // 💰 (v277) ملف قيمة المبيعات بالريال
   if(R.type==="v"){
    if(R.nan){REP.push({kind:"r",f:nm,t:"في ملف قيمة المبيعات "+R.nan+" خانة مبلغ ليست رقماً، فلم يُحفظ."});continue}
    if(R.trunc){REP.push({kind:"r",f:nm,t:"ملف قيمة المبيعات مقطوع من Power BI، فلم يُحفظ. نزّله على فترات أقصر."});continue}
    if(R.tot.am!==undefined&&Math.abs(R.tot.am-R.sum)>1){REP.push({kind:"r",f:nm,t:"مجموع الصفوف لا يطابق سطر الإجمالي في ملف قيمة المبيعات ("+fmt(R.sum)+" والإجمالي "+fmt(R.tot.am)+")، فلم يُحفظ. أعد تنزيل التقرير."});continue}
    if(!R.n){REP.push({kind:"w",f:nm,t:"ملف قيمة المبيعات ليس فيه أي سطر."});continue}
    if(R.tot.am===undefined)REP.push({kind:"w",f:nm,t:"لا يوجد سطر إجمالي في ملف قيمة المبيعات، فلم تُراجَع مجاميعه."});
    BUSY="جاري حفظ قيمة المبيعات…";paint();
    try{const o=await saveV(R);REP.push({kind:"g",f:nm,t:"ملف قيمة المبيعات: "+R.n+" سطر · "+R.st.length+" فرع · "+R.days.length+" يوماً · من "+o.from+" إلى "+o.to+" · المجموع "+fmt(R.sum)+" ريال"+(R.tot.am!==undefined?" · مطابق لسطر الإجمالي":"")})}
    catch(e){REP.push({kind:"r",f:nm,t:String(e&&e.message)==="valbig"?"ملف قيمة المبيعات أكبر من المسموح، نزّله على فترات أقصر.":"تعذّر حفظ قيمة المبيعات. تأكد من لصق القواعد الجديدة ومن الإنترنت ثم أعد الرفع."})}
    if(R.bad)REP.push({kind:"w",f:nm,t:R.bad+" سطر تُرك لنقص التاريخ."});continue}
   // 📥 (v248) ملف المشتريات
   if(R.type==="r"){
    if(R.nan){REP.push({kind:"r",f:nm,t:"في ملف المشتريات "+R.nan+" خانة كمية ليست رقماً، فلم يُحفظ."});continue}
    if(R.trunc){REP.push({kind:"r",f:nm,t:"ملف المشتريات مقطوع من Power BI عند 150 ألف سطر، فلم يُحفظ. نزّله على فترات أقصر (شهر أو شهرين في كل ملف) وارفعها كلها."});continue}
    if(R.tot.rc!==undefined&&!near(R.tot.rc,R.sum.rc)){REP.push({kind:"r",f:nm,t:"مجموع الصفوف لا يطابق سطر الإجمالي في ملف المشتريات (المستلم "+R.sum.rc+" والإجمالي "+R.tot.rc+")، فلم يُحفظ. أعد تنزيل التقرير."});continue}
    if(!R.n){REP.push({kind:"w",f:nm,t:"ملف المشتريات ليس فيه أي كمية مستلمة."});continue}
    if(R.tot.rc===undefined)REP.push({kind:"w",f:nm,t:"لا يوجد سطر إجمالي في ملف المشتريات، فلم تُراجَع مجاميعه."});
    BUSY="جاري حفظ المشتريات…";paint();const n=await saveR(R);LASTD.forEach(ym=>TY.add(ym));
    REP.push({kind:"g",f:nm,t:"ملف المشتريات: "+R.n+" سطر · "+R.days.length+" يوماً"+(R.from?" · الفترة من "+R.from+" إلى "+addDays(R.to,-1):"")+" · "+n+" شهر محدَّث · المستلم "+R.sum.rc+(R.tot.rc!==undefined?" · المجموع مطابق لسطر الإجمالي":"")});
    if(R.bad)REP.push({kind:"w",f:nm,t:R.bad+" سطر تُرك لنقص الكود أو التاريخ."});continue}
   const chk=R.tot.sold!==undefined?" · المجموع مطابق لسطر الإجمالي":"";
   // 🛡 (v174) لا يُحفظ ملف فيه خانة كمية غير رقمية، ولا ملف مجموع صفوفه يخالف سطر الإجمالي (المقطوع له رسالته الخاصة تحت)
   if(R.nan){REP.push({kind:"r",f:nm,t:"في الملف "+R.nan+" خانة كمية ليست رقماً، فلم يُحفظ. تأكد أن أعمدة الكميات أرقام ثم أعد تنزيل التقرير."});continue}
   if(!R.trunc&&R.tot.sold!==undefined&&(!near(R.tot.sold,R.sum.sold)||(R.type==="q"&&R.tot.on!==undefined&&!near(R.tot.on,R.sum.on)))){
    REP.push({kind:"r",f:nm,t:"مجموع الصفوف لا يطابق سطر الإجمالي في الملف (المبيعات "+R.sum.sold+" والإجمالي "+R.tot.sold+(R.type==="q"&&R.tot.on!==undefined?"، الرصيد "+R.sum.on+" والإجمالي "+R.tot.on:"")+")، فلم يُحفظ حتى لا تُبنى الأرقام على ملف ناقص. أعد تنزيل التقرير."});continue}
   if(R.tot.sold===undefined)REP.push({kind:"w",f:nm,t:"لا يوجد سطر إجمالي في هذا الملف، فلم تُراجَع مجاميعه."});
   if(R.type==="q"){if(R.trunc){REP.push({kind:"r",f:nm,t:"ملف الكميات مقطوع من Power BI (أكثر من 150 ألف سطر)، فلم يُحفظ. نزّله بلا أعمدة زائدة أو على مجموعتين من الفروع."});continue}
    BUSY="جاري حفظ الكميات…";paint();await saveQ(R,nm);TQ=true;if(!R.nmOwn)REP.push({kind:"w",f:nm,t:Object.keys(R.nm).length?"ملف الكميات ليس فيه أسماء الأصناف (عمود Description1)، فأبقيتُ الأسماء المحفوظة من ملف سابق.":"ملف الكميات ليس فيه أسماء الأصناف (عمود Description1)، فلا يفهم «اسأل» أسئلة مثل «مبيعات الفروة» أو «الأحذية الرسمية». أضف العمود في Power BI ثم ارفع الملف من جديد."});BUSY="جاري النشر للفروع…";paint();const pubOk=await publish(true);REP.push({kind:pubOk?"g":"w",f:nm,t:pubOk?"📤 نُشر للفروع: المتوفر في المستودع والطلب المقترح لكل فرع.":"لم يُنشر للفروع (الصق القواعد الجديدة ثم اضغط «انشر للفروع الآن»)."});REP.push({kind:"g",f:nm,t:"ملف الكميات: "+R.n+" سطر · "+R.k.length+" صنف · "+R.st.length+" مخزن · الرصيد "+R.sum.on+" · المبيعات "+R.sum.sold+(R.rcOk?" · المستلم "+R.sum.rc:"")+chk});
    if(!R.from)REP.push({kind:"w",f:nm,t:"الملف ليس في آخره فترة التقرير (تصدير بلا سطر الإجمالي)، فاعتبرنا مبيعاته من 1 يناير حتى اليوم. معدل البيع في «الشراء المقترح» و«يكفي كم يوماً» محسوب على ذلك."});
    if(!R.rcOk&&R.rcn)REP.push({kind:"w",f:nm,t:"عمود المستلم في هذا الملف فيه "+R.rcn+" كود فقط، فلم يُعتمد (يُعتمد إذا كان فيه استلام لعشرين كوداً فأكثر)."})}
   else{if(R.trunc){const cov=R.tot.sold?Math.round(R.sum.sold/R.tot.sold*100):0;
     REP.push({kind:"r",f:nm,t:"ملف التاريخ مقطوع من Power BI عند 150 ألف سطر"+(cov?" (يحتوي على "+cov+"% فقط من مبيعات الفترة)":"")+"، فلم يُحفظ. نزّله على فترات أقصر (شهر أو شهرين في كل ملف) وارفع الملفات كلها: المنصة تجمعها، وكل ملف يستبدل أيام فترته فقط."});continue}
    BUSY="جاري حفظ مبيعات الأيام…";paint();const n=await saveD(R);LASTD.forEach(ym=>TY.add(ym));REP.push({kind:"g",f:nm,t:"ملف التاريخ: "+R.n+" سطر · "+R.days.length+" يوماً"+(R.from?" · الفترة من "+R.from+" إلى "+addDays(R.to,-1):"")+" · "+n+" شهر محدَّث · المبيعات "+R.sum.sold+chk})}
   if(R.bad)REP.push({kind:"w",f:nm,t:R.bad+" سطر تُرك لنقص الكود أو التاريخ."})}
  catch(e){const c=e&&(e.code||e.message)||"";REP.push({kind:"r",f:nm,t:c==="notzip"?"الملف ليس xlsx ولا csv صالحاً.":c==="permission-denied"?"غير مسموح بالحفظ. تأكد من لصق القواعد الجديدة في Supabase.":c==="big"?"الملف أكبر من المسموح بتخزينه.":"تعذّرت قراءة الملف أو حفظه ("+String(c).slice(0,60)+")."})}}
 if((TQ||TY.size)&&rpcC()){BUSY="جاري تحديث جداول قاعدة البيانات…";paint();const tb=await tabSync({q:TQ,yms:[...TY].sort()});
  if(tb)REP.push(tb.err?{kind:"w",t:"لم تُحدَّث جداول قاعدة البيانات ("+tb.err+"). البيانات محفوظة في المنصة كالمعتاد، واضغط «حدّث الجداول الآن» لاحقاً."}:{kind:"g",t:"🗄 حُدِّثت جداول قاعدة البيانات (stock.onhand و stock.sales_daily) للإدارة والـ IT."})}
 BUSY="";LNK=0;if(DATA&&DATA.has&&!REP.some(r=>r.kind==="r"))UI.tab="up";paint();setTimeout(histEnsure,1200);
}
async function saveCfg(){try{const fb=await FB();const c={min:N(CFG.min),keep:N(CFG.keep),slow:N(CFG.slow),days:N(CFG.days),stale:N(CFG.stale),ex:(CFG.ex||[]).slice(0,40),wh:String(CFG.wh||DEF.wh),ov:(CFG.ov||[]).slice(0,60),at:Date.now(),by:by().e};
  await fb.setDoc(fb.doc(X.db,"stk","cfg"),c);if(X.toast)X.toast("تم حفظ القواعد ✅");if(DATA&&DATA.has)publish(true)}catch(e){if(X.toast)X.toast("تعذّر حفظ القواعد")}}

/* ============ 6) الواجهة ============ */
const TABS=[["dash","📊","اللوحة"],["home","🧺","النواقص"],["need","🧺","نواقص الفروع بالتفصيل"],["tr","🔄","التحويلات بالتفصيل"],["out","📦","نفد من المستودع"],["ask","💬","اسأل ذيب"],["item","🔍","تحليل صنف"],["brh","🏬","صحة الفروع"],["bst","📋","رصيد فرع"],["cod","🔎","رصيد كود"],["best","🏆","الأكثر والأقل مبيعاً"],["sales","📅","المبيعات"],["val","💰","مبيعات الفروع بالريال"],["pur","📥","المشتريات"],["stale","💤","الراكد"],["buy","🛒","الشراء المقترح"],["dist","🚚","توزيع حاوية"],["up","🔌","الربط مع النظام"],["imp","⭐","الأصناف المهمة"],["hid","🚫","الأكواد المخفية"],["cfg","⚙","القواعد"],["rpt","📑","التقارير"],["slp","🚚","سندات لم تُستلم"],["al","🚨","التنبيهات العاجلة"],["sum","🏠","الملخّص"],["bal","📋","كل الرصيد"],["stl","💤","الراكد"],["sal","💰","المبيعات"],["prc","📥","ما اشتريناه"],["codes","⭐","قوائم الأكواد"],["shn","🧺","نواقص الفروع"],["dsb","🔎","توزيع الأكواد"],["trp","🔄","التحويلات المقترحة"],["crd","🔎","بطاقة الصنف"],["myt","⭐","أدواتي"],["more","📑","كل الصفحات"]];
const fmt=n=>String(Math.round(N(n))).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const dts=t=>{if(!t)return "";const d=new Date(N(t));return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())+" "+p2(d.getHours())+":"+p2(d.getMinutes())};
// ‎ قبل النص: اسم المخزن «003-EL MALQA» يُعرض بترتيبه داخل قائمة عربية (كان يظهر «EL MALQA-003»)
const opt=(arr,cur,all)=>`<option value="">${all}</option>`+arr.map(v=>`<option data-notr value="${E(v)}"${v===cur?" selected":""}>‎${E(v)}</option>`).join("");
const stores=noWh=>DATA.st.filter(s=>(!noWh||s!==CFG.wh)).slice().sort();
const vendors=()=>DATA.vn.filter(Boolean).slice().sort();
// الفترة المختارة ← {from,to} أو null (من أول السنة = مبيعات ملف الكميات)
function period(){
 if(UI.per==="ytd")return null;const end=qEnd();
 if(UI.per==="c")return UI.from&&UI.to&&UI.from<=UI.to?{from:UI.from,to:UI.to}:null;
 return {from:addDays(end,-(N(UI.per)-1)),to:end};
}
const dHas=()=>!!(META&&META.d&&Object.keys(META.d).length);
// آخر يوم في بيانات ملف الكميات (فترة ذيله تنتهي «قبل» يوم التنزيل)
// (v193) ملف كميات بلا ذيل الفترة (تصدير بلا سطر الإجمالي): آخر يوم = يوم رفع الملف (كان «اليوم» فيتحرك كل يوم)
const qEnd=()=>META&&META.q&&META.q.to?addDays(META.q.to,-1):META&&META.q&&N(META.q.at)?dts(META.q.at).slice(0,10):today();
// مدى ملف الكميات كله (من أول السنة حتى آخر يوم فيه): لحساب أيام البيع وللمطابقة
const fullR=()=>META&&META.q&&META.q.from?{from:META.q.from,to:qEnd()}:null;
// (v193) المدة التي تغطيها مبيعات ملف الكميات لحساب «معدل البيع اليومي»: من ذيل الملف، وإلا من 1 يناير حتى يوم الرفع (تقدير).
// بدونها كانت المدة = يوماً واحداً لملف بلا ذيل، فيخرج «الشراء المقترح» و«يكفي كام يوم» بأرقام خيالية
const spanR=()=>{const r=fullR();if(r)return r;if(!(META&&META.q))return null;const e=qEnd();return {from:e.slice(0,4)+"-01-01",to:e,guess:true}};
const perSel=()=>`<label>مبيعات الفترة<select data-sf="per" id="stk-per"><option value="ytd"${UI.per==="ytd"?" selected":""}>من أول السنة</option>${dHas()?[["30","آخر 30 يوماً"],["60","آخر 60 يوماً"],["90","آخر 90 يوماً"],["c","فترة أحددها"]].map(a=>`<option value="${a[0]}"${UI.per===a[0]?" selected":""}>${a[1]}</option>`).join(""):""}</select></label>${UI.per==="c"?`<label>من<input type="date" data-sf="from" id="stk-from" value="${E(UI.from)}"></label><label>إلى<input type="date" data-sf="to" id="stk-to" value="${E(UI.to)}"></label>`:""}`;
// تحذير ظاهر لو ملفات التاريخ لا تغطي الفترة كلها (بالشهر وباليوم): الرقم المعروض ناقص بقدرها
const gapNote=P=>{if(!P)return "";const c=coverage(META,P);if(c.ok)return "";const rg=r=>r[0]===r[1]?r[0]:r[0]+" ← "+r[1];
 return `<div class="stk-rep w">⚠️ ملفات التاريخ لا تغطي هذه الفترة كلها، فالمبيعات المعروضة أقل من الحقيقة بقدر الناقص.${c.mon.length?` شهور غير مرفوعة: <b data-notr>${E(c.mon.join(" · "))}</b>.`:""}${c.days.length?` أيام غير مرفوعة: <b data-notr>${E(c.days.slice(0,6).map(rg).join(" · "))}${c.days.length>6?" …":""}</b>${c.approx?" (تقدير: بعض الشهور رُفعت قبل هذا التحديث)":""}.`:""} ارفع ملف التاريخ لها من تبويب «الربط مع النظام».</div>`};
const sn=ti=>`<bdi dir="ltr" data-notr>${E(DATA.st[ti])}</bdi>`;
const kCells=ki=>{const x=DATA.k[ki];return `<td class="c" data-notr><a href="#" data-sk="code" data-c="${E(x[0])}" style="color:inherit">${E(x[0])}</a>${nmS(x[0])}</td><td data-notr>${E(x[1]||"—")}</td><td class="n" data-notr>${E(x[2]||"—")}</td>`};
const more=n=>n>UI.lim?`<button class="bt stk-more" type="button" data-sk="more">عرض المزيد (${fmt(n-UI.lim)} سطر آخر)</button>`:"";
// (v184) الفلاتر لا «تلزق»: زر ظاهر يمسحها متى كان أحدها مفعَّلاً، وزر «صنف آخر» بجوار خانة الكود
const fclr=keys=>keys.split(",").some(k=>UI[k]!==""&&UI[k]!=null&&UI[k]!==undefined)?`<button class="bt s stk-fx" type="button" data-sk="fclr" data-k="${keys}">✕ مسح الفلاتر</button>`:"";
const cBtn=()=>UI.code?`<button class="bt s stk-fx" type="button" data-sk="iclr">✕ صنف آخر</button>`:"";
let LASTX=null;// آخر نتيجة معروضة (للتصدير)
/* (v195) 🖨 الطباعة + ☑ تحديد السطور + 📤 طلب مباشر للفرع من النواقص المحدَّدة (بكميات تُعدَّل قبل الإنشاء) */
let NLIST=[],TLIST=[];// آخر قائمة معروضة: النواقص، والتحويلات (حسب الفروع)
const selOf=k=>UI[k]||(UI[k]={});
const nkOf=l=>l.ki+"|"+l.ti,tkOf=l=>l.ki+"|"+l.src+"|"+l.dst;
const nSel=()=>{const S=selOf("nsel");return NLIST.filter(l=>S[nkOf(l)])},tSel=()=>{const S=selOf("tsel");return TLIST.filter(l=>S[tkOf(l)])};
const tPick=L=>{const S=selOf("tsel"),a=L.filter(l=>S[tkOf(l)]);return a.length?a:L};// لو حُدّدت سطور من هذا الزوج فالطلب يقتصر عليها
// ما أُنشئ له طلب من النواقص (على هذا الجهاز، 14 يوماً): (كود|لون|مقاس|فرع) ← {no,at}
let NSENT=null;
const nsLoad=()=>{if(NSENT)return NSENT;let o=null;try{o=JSON.parse(localStorage.getItem("stk_nsent")||"null")}catch(e){}NSENT={};const lim=Date.now()-SENT_DAYS*864e5;if(o&&typeof o==="object")for(const k in o)if(o[k]&&N(o[k].at)>lim)NSENT[k]=o[k];return NSENT};
const nsKey=l=>{const x=DATA.k[l.ki];return [x[0],x[1],x[2],cd(DATA.st[l.ti])].join("|")};
const nsOf=l=>nsLoad()[nsKey(l)]||null;
const nQty=l=>{const q=UI.nrx&&UI.nrx.q?UI.nrx.q[nkOf(l)]:undefined;return q!==undefined?N(q):(l.give>0?l.give:Math.max(1,N(l.need)))};
const nSelInfo=()=>{const S=nSel();return S.length?fmt(S.length)+" سطر محدَّد · "+fmt(new Set(S.map(l=>l.ti)).size)+" فرع":"لم تحدِّد سطوراً: الطباعة والإكسل للقائمة كلها"};
const tSelInfo=()=>{const S=tSel();return S.length?fmt(S.length)+" سطر محدَّد · "+fmt(S.reduce((a,l)=>a+N(l.n),0))+" قطعة":"لم تحدِّد سطوراً: الطباعة والإكسل للقائمة كلها"};
function nSelBar(){const can=!!(X&&X.dispatch),has=nSel().length>0;
 return '<div class="stk-selb" id="stk-nselb"><b id="stk-nseli">'+nSelInfo()+'</b><span class="sp"></span><button class="bt s" type="button" data-sk="prn">🖨 '+(has?"اطبع المحدَّد":"اطبع القائمة")+"</button>"+(can?'<button class="bt g s" type="button" data-sk="nmk">📤 أنشئ طلباً للفرع من المحدَّد</button>':"")+(has?'<button class="bt s" type="button" data-sk="nsclr">إلغاء التحديد</button>':"")+"</div>"}
function tSelBar(){const has=tSel().length>0;
 return '<div class="stk-selb" id="stk-tselb"><b id="stk-tseli">'+tSelInfo()+'</b><span class="sp"></span><button class="bt s" type="button" data-sk="prn">🖨 '+(has?"اطبع المحدَّد":"اطبع القائمة")+"</button>"+(has?'<button class="bt s" type="button" data-sk="tsclr">إلغاء التحديد</button>':"")+'<small class="off">حدِّد سطوراً من زوج (من ← إلى) ليقتصر طلب تحويله عليها.</small></div>'}
// مراجعة طلب النواقص: المحدَّد مقسوماً على الفروع، وكل سطر كميته تُعدَّل (صفر = لا يُرسل)
function nRev(){
 if(!UI.nrx||!X||!X.dispatch)return "";const S=nSel();if(!S.length){UI.nrx=null;return ""}
 const G=new Map();for(const l of S){let a=G.get(l.ti);if(!a){a=[];G.set(l.ti,a)}a.push(l)}
 const tis=[...G.keys()].sort((a,b)=>DATA.st[a]<DATA.st[b]?-1:1);let nOrd=0,pcs=0,skip=0;
 const parts=tis.map(ti=>{const L=G.get(ti),ok=isBr(DATA.st[ti]);let np=0,nl=0;L.forEach(l=>{const q=nQty(l);if(q>0){nl++;np+=q}});if(ok&&nl){nOrd++;pcs+=np}else if(!ok)skip++;
  return '<h4 class="stk-rvh">'+sn(ti)+" <small>"+(ok?fmt(nl)+" صنف · "+fmt(np)+" قطعة":"ليس فرعاً في المنصة: لن يُنشأ له طلب")+(L.length>400?" · أول 400 سطر فقط":"")+'</small></h4><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">رصيد الفرع</th><th class="n">المبيعات</th><th class="n">رصيد المستودع</th><th class="n">المقترح</th><th class="n">الكمية</th></tr></thead><tbody>'+L.slice(0,400).map(l=>{const q=nQty(l);return "<tr"+(q>0?"":' class="snt"')+">"+kCells(l.ki)+'<td class="n">'+N(l.on)+'</td><td class="n">'+N(l.sold)+'</td><td class="n'+(l.wh<=0?" z":"")+'">'+N(l.wh)+'</td><td class="n">'+N(l.give)+'</td><td class="n"><input type="number" class="stk-tq" min="0" max="99999" step="1" data-nq="'+nkOf(l)+'" id="nq'+l.ki+"_"+l.ti+'" value="'+q+'" aria-label="الكمية"'+(ok?"":" disabled")+"></td></tr>"}).join("")+"</tbody></table></div>"}).join("");
 return '<div class="stk-card" style="margin:0 0 12px;border:1.5px solid var(--acc)"><h3>📤 مراجعة طلبات الفروع من النواقص المحدَّدة</h3><p>طلب واحد لكل فرع بأصنافه، يصله إشعار ويظهر في «الطلبات» كطلب من المستودع. عدّل كمية أي سطر قبل الإنشاء (صفر = لا يُرسل). الكمية المبدئية هي «المقترح» من المستودع، وإن كان صفراً فالناقص عن الحد.</p>'+parts+'<div class="stk-act" style="margin:12px 0 0"><button class="bt p" type="button" data-sk="nmkgo"'+(nOrd?"":" disabled")+">📤 أنشئ "+fmt(nOrd)+" طلباً ("+fmt(pcs)+' قطعة)</button><button class="bt" type="button" data-sk="nmkx">إلغاء</button>'+(skip?'<small class="off">'+fmt(skip)+" مخزن ليس فرعاً في المنصة لن يُنشأ له طلب.</small>":"")+"</div></div>";
}
// طلبات الفروع من المحدَّد (دالة نقية للاختبار): [{ti, rows:[{k,c,z,q}], lines:[l], pcs}]
export function needOrders(D,S,qtyOf){const G=new Map();for(const l of S){const q=Math.max(0,Math.min(99999,Math.round(N(qtyOf(l)))));if(!(q>0))continue;let o=G.get(l.ti);if(!o){o={ti:l.ti,rows:[],lines:[],pcs:0};G.set(l.ti,o)}if(o.rows.length>=400)continue;const x=D.k[l.ki];o.rows.push({k:x[0],c:x[1],z:x[2],q,n:""});o.lines.push(l);o.pcs+=q}
 return [...G.values()].sort((a,b)=>D.st[a.ti]<D.st[b.ti]?-1:1)}
async function nSend(){
 if(BUSY||!X||!X.dispatch)return;const O=needOrders(DATA,nSel(),nQty).filter(o=>isBr(DATA.st[o.ti]));if(!O.length){if(X.toast)X.toast("لا أصناف بكمية أكبر من صفر");return}
 const pcs=O.reduce((s,o)=>s+o.pcs,0);
 if(!confirm("إنشاء "+O.length+" طلباً للفروع ("+fq(pcs)+" قطعة)؟\n\nسيصل إلى كل فرع إشعار، ويظهر الطلب في «الطلبات» كطلب من المستودع.\nلا يمكن التراجع إلا بحذف الطلبات من «الطلبات»."))return;
 let okN=0;const bad=[],NS=nsLoad(),S=selOf("nsel");
 for(let i=0;i<O.length;i++){const o=O[i];BUSY="جاري إنشاء الطلبات… "+(i+1)+" من "+O.length;paint();let r=null;
  try{r=await X.dispatch({to:cd(DATA.st[o.ti]),rows:o.rows,rid:rid20(),gn:"نواقص مقترحة من تحليل المخزون: رصيد الفرع أقل من الحد."})}catch(e){r={ok:false,err:String(e&&(e.code||e.message)||e)}}
  if(r&&r.ok){okN++;const at=Date.now();o.lines.forEach(l=>{NS[nsKey(l)]={no:String(r.no||"").slice(0,40),at};delete S[nkOf(l)]});try{localStorage.setItem("stk_nsent",JSON.stringify(NS))}catch(e){}}
  else bad.push(DATA.st[o.ti]+": "+String(r&&r.err||"").slice(0,60))}
 BUSY="";UI.nrx=null;paint();if(X.toast)X.toast(bad.length?"أُنشئ "+okN+" طلباً، وتعذّر "+bad.length+": "+bad[0]:"✅ أُنشئ "+okN+" طلباً ووصل إلى الفروع إشعار")
}
// 🖨 طباعة ما في الجدول المعروض (أو المحدَّد منه) على ورقة A4 من منطقة الطباعة #pa في اللوحة
// (v347)
export const withName=(L,nm)=>{const i=L.head.indexOf("الكود");if(L.rep||i<0||L.head.indexOf("وصف الصنف")>=0||L.head.indexOf("اسم الصنف")>=0)return L;const R=L.rows();if(!R.some(r=>nm(r[i])))return L;const ins=(r,v)=>r.slice(0,i+1).concat([v],r.slice(i+1));return Object.assign({},L,{head:ins(L.head,"وصف الصنف"),rows:()=>R.map(r=>ins(r,nm(r[i])||""))})};
function printX(){
 const tell=m=>{if(X&&X.toast)X.toast(m)};if(!LASTX){tell("لا شيء للطباعة في هذه الصفحة");return}const pa=document.getElementById("pa");if(!pa){tell("الطباعة غير متاحة هنا");return}
 const LX=withName(LASTX,nmOf),rows=LX.rows(),P=LX.prn||{};if(!rows.length){tell("لا شيء للطباعة");return}
 if(rows.length>1500&&!confirm("القائمة "+rows.length+" سطراً (حوالي "+Math.ceil(rows.length/36)+" صفحة). حدِّد سطوراً أو استخدم الفلاتر لتصغيرها.\n\nأتطبعها كلها؟"))return;
 const head=LX.head.concat(P.ask?["رد الفرع"]:[]),ttl=P.ttl||String(LASTX.name||"").split("-").join(" "),q=META&&META.q;
 pa.className="stkp";
 pa.innerHTML='<div class="ph"><h2>'+E(ttl)+'</h2><div><b>تاسومة</b> · تحليل المخزون</div></div>'+(P.sub?'<p class="ps">'+E(P.sub)+"</p>":"")+'<p class="pi">تاريخ الطباعة: '+E(today())+(q&&q.at?" · أرصدة ملف: "+E(dts(q.at)):"")+" · "+rows.length+" سطر"+(P.note?" · "+E(P.note):"")+'</p><table class="pt"><thead><tr><th>#</th>'+head.map(x=>"<th>"+E(x)+"</th>").join("")+"</tr></thead><tbody>"+rows.map((r,i)=>"<tr><td>"+(i+1)+"</td>"+r.map(c=>"<td>"+E(c==null?"":c)+"</td>").join("")+(P.ask?'<td class="bl"></td>':"")+"</tr>").join("")+'</tbody></table><div class="sg"><span>أمين المستودع</span><span>'+(P.ask?"مسؤول الفرع":"المستلم")+"</span></div>";
 const off=()=>{pa.className="";window.removeEventListener("afterprint",off)};window.addEventListener("afterprint",off);setTimeout(()=>window.print(),80);
}
/* (v193) 🎯 قائمة التركيز: موردون وأكواد يختارها المستخدم، تُعرض «أولاً» أو «فقط» في النواقص والتحويلات والشراء والراكد. محفوظة على الجهاز (localStorage.stk_focus) */
let FOC=null;
const focLoad=()=>{if(FOC)return FOC;let o=null;try{o=JSON.parse(localStorage.getItem("stk_focus")||"null")}catch(e){}o=o&&typeof o==="object"?o:{};
 FOC={v:Array.isArray(o.v)?o.v.filter(x=>typeof x==="string").slice(0,60):[],c:Array.isArray(o.c)?o.c.filter(x=>typeof x==="string").slice(0,400):[],m:o.m==="only"||o.m==="first"?o.m:"first",open:false};return FOC};
const focSave=()=>{try{localStorage.setItem("stk_focus",JSON.stringify({v:FOC.v,c:FOC.c,m:FOC.m}))}catch(e){}HOMEC=null};
const focOn=()=>{const F=focLoad();return F.m!=="off"&&(F.v.length>0||F.c.length>0)};
// يعلّم سطور القائمة (l.fo) ثم يضعها أولاً أو يبقيها وحدها. codeOf/vnOf: كود السطر واسم مورده
export const focusApply=(L,F,codeOf,vnameOf)=>{if(!F||F.m==="off"||(!F.v.length&&!F.c.length))return L;const C=new Set(F.c),V=new Set(F.v),a=[],b=[];
 for(const l of L){if(C.has(codeOf(l))||V.has(vnameOf(l))){l.fo=1;a.push(l)}else{l.fo=0;b.push(l)}}return F.m==="only"?a:a.concat(b)};
const focL=(L,codeOf,vnameOf)=>focusApply(L,focLoad(),codeOf,vnameOf);
const foCls=l=>l.fo?' class="fo"':"";
// أكواد مكتوبة أو ملصوقة من إكسل: تُفصل بمسافة أو فاصلة أو + أو سطر جديد
export const focusCodes=(txt,has)=>{const ok=[],bad=[];String(txt||"").split(/[\s,،;+\n\r\t]+/).map(x=>x.trim()).filter(Boolean).forEach(x=>{const c=has(x)?x:has(x.toUpperCase())?x.toUpperCase():"";if(c){if(ok.indexOf(c)<0)ok.push(c)}else if(bad.indexOf(x)<0)bad.push(x)});return {ok,bad}};
function focBar(){
 const F=focLoad(),n=F.v.length+F.c.length,vAll=vendors().filter(v=>F.v.indexOf(v)<0),miss=F.c.filter(c=>!DATA.code.has(c)).length;
 const seg=m=>'<button type="button" data-sk="fom" data-v="'+m[0]+'" class="'+(F.m===m[0]?"on":"")+'">'+m[1]+"</button>";
 const head='<div class="stk-foh"><b>🎯 قائمة التركيز</b>'+(n?'<span class="stk-seg" role="tablist" style="margin:0">'+[["first","أولاً في الصفحة"],["only","هذه فقط"],["off","إيقاف"]].map(seg).join("")+"</span>":"")+'<span class="stk-fon">'+(n?fmt(F.v.length)+" مورد · "+fmt(F.c.length)+" كود":"اختر موردين أو أكواداً لتظهر أولاً في النواقص والتحويلات والشراء والراكد")+'</span><span class="sp"></span><button class="bt s" type="button" data-sk="foed">'+(F.open?"إغلاق":n?"✏️ تعديل القائمة":"＋ اختر موردين أو أكواداً")+"</button></div>";
 if(!F.open)return '<div class="stk-fo">'+head+"</div>";
 const vch=F.v.map(v=>'<button type="button" data-sk="fovx" data-v="'+E(v)+'" data-notr title="إزالة">'+E(v)+" ✕</button>").join(""),cch=F.c.slice(0,120).map(c=>'<button type="button" data-sk="focx" data-c="'+E(c)+'" data-notr dir="ltr" title="إزالة"'+(DATA.code.has(c)?"":' style="opacity:.55;text-decoration:line-through"')+">"+E(c)+" ✕</button>").join("");
 return '<div class="stk-fo">'+head+'<div class="stk-foe"><div><label>أضف مورداً<select data-fo="v" id="stk-fov">'+opt(vAll,"","اختر مورداً…")+'</select></label><div class="stk-chips">'+(vch||"<i>لا موردين مختارين</i>")+'</div></div><div><label>أضف أكواداً (اكتبها أو الصقها من إكسل، وافصل بينها بمسافة أو فاصلة أو +)<input type="text" data-fo="c" id="stk-foc" dir="ltr" placeholder="13016 15002 41007" autocomplete="off"></label><div class="stk-chips">'+(cch||"<i>لا أكواد مختارة</i>")+(F.c.length>120?"<i>… و"+fmt(F.c.length-120)+" أخرى</i>":"")+"</div>"+(F.bad&&F.bad.length?'<p class="stk-src" style="color:#c4362b">أكواد ليست في ملف الكميات ولم تُضَف: <b data-notr dir="ltr">'+E(F.bad.slice(0,20).join(" · "))+"</b></p>":"")+(miss?'<p class="stk-src">'+fmt(miss)+" كود في القائمة ليس في ملف الكميات الحالي (مشطوب).</p>":"")+"</div></div>"+(n?'<div class="stk-act" style="margin:10px 0 0"><button class="bt s" type="button" data-sk="foclr">🗑 مسح القائمة</button><small class="off">القائمة محفوظة على هذا الجهاز.</small></div>':"")+"</div>";
}
function focChange(t){const F=focLoad();F.bad=[];
 if(t.dataset.fo==="v"){const v=t.value;if(v&&F.v.indexOf(v)<0&&F.v.length<60)F.v.push(v)}
 else{const r=focusCodes(t.value,c=>DATA.code.has(c));r.ok.forEach(c=>{if(F.c.indexOf(c)<0&&F.c.length<400)F.c.push(c)});F.bad=r.bad}
 if(F.m==="off")F.m="first";focSave();UI.lim=200;paint(false)}
function vNeed(){
 const P=period(),L0=shortages(DATA,CFG,{store:UI.st,vendor:UI.vn,q:UI.q,sold:UI.sold,min:UI.min,period:P});
 const PL=priList(CFG),prk=ki=>priRank(PL,DATA.k[ki][0]);L0.sort((a,b)=>a.ti!==b.ti?(DATA.st[a.ti]<DATA.st[b.ti]?-1:1):(prk(a.ki)-prk(b.ki))||cmpK(DATA.k[a.ki],DATA.k[b.ki]));
 const L=focL(L0,l=>DATA.k[l.ki][0],l=>vnOf(l.vi)),give=L.reduce((s,l)=>s+l.give,0),need=L.reduce((s,l)=>s+l.need,0),nb=new Set(L.map(l=>l.ti)).size;
 LASTX={name:"نواقص-الفروع",head:["الفرع","الكود","اللون","المقاس","المورد","رصيد الفرع","المبيعات","رصيد المستودع","المطلوب","المقترح من المستودع"],rows:()=>{const S=nSel();return (S.length?S:L).map(l=>{const x=DATA.k[l.ki];return [DATA.st[l.ti],x[0],x[1],x[2],l.vi>=0?DATA.vn[l.vi]:"",l.on,l.sold,l.wh,l.need,l.give]})},prn:{ttl:"نواقص الفروع (مقترح من المستودع)",sub:UI.st?"الفرع: "+UI.st:"",ask:1}};
 NLIST=L;const NSM=nsLoad(),NSEL=selOf("nsel"),rev=nRev();
 return focBar()+hidNote()+`<div class="stk-bar"><label>الفرع<select data-sf="st" id="stk-st">${opt(stores(1),UI.st,"كل الفروع")}</select></label><label>المورد<select data-sf="vn" id="stk-vn">${opt(vendors(),UI.vn,"كل الموردين")}</select></label><label>بحث بالكود<input type="search" data-sf="q" id="stk-q" value="${E(UI.q)}" placeholder="مثلاً 13016" dir="ltr"></label><label>الحد (أقل من)<input type="number" min="1" max="999" data-sf="min" id="stk-min" value="${E(UI.min)}" placeholder="${E(CFG.min)}"></label>${perSel()}<label class="ck"><input type="checkbox" data-sf="sold" id="stk-sold"${UI.sold?" checked":""}> ما باعه الفرع فقط</label><span class="sp"></span>${fclr("st,vn,q,min")}${hidBtn(String(UI.q||"").trim())}<button class="bt" type="button" data-sk="bstgo" title="كل ما عند الفرع بلا حد نواقص">📋 رصيد الفرع كاملاً</button><button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>${priNote(PL)}${gapNote(P)}
 <div class="stk-sum"><span><b>${fmt(L.length)}</b>سطر ناقص</span><span><b>${fmt(nb)}</b>فرع</span><span><b>${fmt(need)}</b>قطعة مطلوبة</span><span><b>${fmt(give)}</b>يغطيها المستودع</span>${need>give?`<span><b style="color:#c4362b">${fmt(need-give)}</b>لا يكفيها المستودع</span>`:""}</div>${nSelBar()}
 ${rev?rev:L.length?`<div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th class="ck"><input type="checkbox" id="stk-nsall" aria-label="تحديد كل المعروض" title="تحديد كل المعروض"></th>${UI.st?"":"<th>الفرع</th>"}<th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">رصيد الفرع</th><th class="n">المبيعات</th><th class="n">رصيد المستودع</th><th class="n">المقترح</th></tr></thead><tbody>${L.slice(0,UI.lim).map(l=>{const sn0=NSM[nsKey(l)],ck=sn0?'<span class="gv" title="أُنشئ له طلب '+E(sn0.no)+'">✓</span>':'<input type="checkbox" data-nsk="'+nkOf(l)+'" id="ns'+l.ki+"_"+l.ti+'"'+(NSEL[nkOf(l)]?" checked":"")+' aria-label="تحديد السطر">';return `<tr${foCls(l)}><td class="ck">${ck}</td>${UI.st?"":`<td>${sn(l.ti)}</td>`}${kCells(l.ki)}<td class="n${l.on<=0?" z":""}">${l.on}</td><td class="n">${l.sold}</td><td class="n">${l.wh}</td><td class="n">${l.give?`<span class="gv" style="padding:2px 10px">${l.give}</span>`:`<span class="no" title="رصيد المستودع ذهب لفروع مبيعاتها أعلى">لا يكفي</span>`}</td></tr>`}).join("")}</tbody></table></div>${more(L.length)}</div>`:`<div class="stk-pan"><div class="stk-em">لا نواقص بهذه الشروط 👌</div></div>`}`;
}
// ما أُنشئ له طلب تحويل حديثاً: مفتاح (كود، لون، مقاس، من، إلى) ← رقم الطلب
const cd=s=>String(s||"").slice(0,3);
const sentMap=()=>{const m=new Map(),lim=Date.now()-SENT_DAYS*864e5;for(const e of SENT)if(e&&N(e.at)>lim)m.set([e.c,e.cl,e.z,e.f,e.t].join(SEP),e);return m};
const sentKey=l=>{const x=DATA.k[l.ki];return [x[0],x[1],x[2],cd(DATA.st[l.src]),cd(DATA.st[l.dst])].join(SEP)};
const isBr=name=>{const b=X&&X.branches?X.branches():null;return !b||b.indexOf(cd(name))>=0};
let TRL=[];// آخر تحويلات معروضة (غير المُنشأ لها طلب)
/* (v205) ما في الطريق + المخازن التي لا تستقبل تحويلاً: تُحسب مرة لكل تغيّر في طلبات المنصة أو ملف الأرصدة */
let ENVK="",WAY=null,OUTR=new Map();
function envSync(){
 const since=META&&META.q?N(META.q.at):0,R=X&&X.reqs?X.reqs():null;let mx=0,cn=0;if(R)for(const r of R){if(r&&N(r.ts)>since){cn++;if(N(r.ts)>mx)mx=N(r.ts)}}
 const RR=rcvRange(),rl=RR?months(RR.from,RR.to).filter(ym=>DATA.d[ym]).join(","):"";
 const dy=pDays(null),k=since+"|"+cn+"|"+mx+"|"+(R?R.length:-1)+"|"+DATA.st.length+"|"+CFG.wh+"|"+dy+"|"+(RR?RR.from:"")+"|"+rl;if(k===ENVK)return;ENVK=k;
 const nd=new Set();if(X&&X.branches)DATA.st.forEach((nm,ti)=>{if(!isBr(nm))nd.add(ti)});
 const T=R&&since&&cn?transitMap(DATA,R,since,CFG.wh):null;setEnv({tr:T&&T.pcs?T.m:null,nd,days:dy,rcv:RR?rcvMap(DATA,RR.from,RR.to):null});WAY=T&&T.pcs?{n:T.n,pcs:T.pcs}:null;HOMEC=null;
}
const priNote=PL=>PL&&PL.length?'<p class="stk-src" style="margin:0 4px 10px">ترتيب الأكواد في كل فرع: <b data-notr>'+PL.map(x=>"<bdi>"+E(x)+"</bdi>").join(" ← ")+'</b> ثم باقي الأكواد'+(X&&!X.ro?" (يُغيَّر من «القواعد»)":"")+".</p>":"";
const covNote=()=>{const c=covOf(CFG);return c>0?' <span data-notr dir="rtl">الكمية المقترحة تكفي الفرع '+fmt(c)+" يوماً من بيعه للصنف (تتغيّر من «القواعد»)، والمستودع يكمل الحد لكل الفروع أولاً ثم يوزّع الباقي بنسبة الحاجة.</span>":""};
const wayNote=()=>WAY?'<div class="stk-rep">🚚 محسوب معك: <b data-notr>'+fmt(WAY.n)+'</b> طلباً أُنشئ في المنصة بعد رفع ملف الأرصدة (<b data-notr>'+fmt(WAY.pcs)+"</b> قطعة في الطريق). أُضيفت لرصيد الفرع المستلم وطُرحت من المصدر، فلا يُقترح الشيء نفسه مرتين.</div>":"";
const cfB=l=>(l.sure?'<span class="stk-vd s good" title="المُرسِل لم يبع الصنف طوال السنة، والمستلم رصيده صفر ويبيعه">مؤكد</span>':'<span class="stk-vd s warn" title="'+(l.fytd>0?"المُرسِل باع الصنف خلال السنة":"المستلم ما زال عنده رصيد")+'">راجعه</span>')+(l.part?' <small class="off">المستودع لا يكفي</small>':"");
/* 📦 (v205) «نفد من المستودع»: لكل كود خلا منه المستودع — أين هو ولا يُباع، ومن يحتاجه، وأمر التحويل بضغطة */
function vOut(){
 const P=period(),T=transfers(DATA,CFG,{vendor:UI.vn,q:UI.q,period:P}),SM=sentMap(),can=!!(X&&X.transfer)&&!X.ro,BY=new Map();
 T.rows.forEach(l=>{if(l.part)return;l.sent=SM.get(sentKey(l))||null;const c=DATA.k[l.ki][0];let a=BY.get(c);if(!a){a=[];BY.set(c,a)}a.push(l)});OUTR=BY;
 const of=UI.of||"t",L0=focL(T.codes.slice().sort((p,r)=>(r.lines>0?1:0)-(p.lines>0?1:0)),c=>c.code,c=>vnOf(c.vi)).filter(c=>c.sold>0||c.lines)/* ما له تحويل ممكن أولاً، ثم الأعلى مبيعاً */,L=L0.filter(c=>of==="t"?c.lines>0:of==="b"?c.unmetPcs>0:true);if(UI.ox&&!L.some(c=>c.code===UI.ox))UI.ox="";
 const pcs=L.reduce((a,c)=>a+c.pcs,0),up=L.reduce((a,c)=>a+c.unmetPcs,0);let sure=0;BY.forEach(a=>a.forEach(l=>{if(l.sure&&!l.sent)sure+=l.n}));
 LASTX={name:"نفد-من-المستودع",head:["الكود","المورد","ألوان ومقاسات نفدت","رصيد الفروع","المبيعات","فروع تبيعه","قطع تُحوَّل بين الفروع","نقص بلا مصدر (شراء)"],rows:()=>L.map(c=>[c.code,vnOf(c.vi),c.skus,c.on,c.sold,c.sell,c.pcs,c.unmetPcs]),prn:{ttl:"أصناف نفدت من المستودع",sub:"ما يُحوَّل بين الفروع وما يحتاج شراء"}};
 /* (v206) قائمة هادئة: سطر لكل كود، والضغط عليه يفتح «من ← إلى» بالأرصدة (المستودع، المُرسِل، المستلم) لكل لون ومقاس */
 const whI=DATA.sti.get(CFG.wh),whOf=ki=>{const a=DATA.q[ki];let w=0;if(a)for(let j=0;j<a.length;j+=4)if(a[j]===whI)w+=a[j+1];return w},whC=code=>(DATA.code.get(code)||[]).reduce((t,ki)=>t+whOf(ki),0);
 const nm=ti=>DATA.st[ti]||"",ordR=(p,r)=>p.dst!==r.dst?(nm(p.dst)<nm(r.dst)?-1:1):p.src!==r.src?(nm(p.src)<nm(r.src)?-1:1):cmpK(DATA.k[p.ki],DATA.k[r.ki]);
 const det=c=>{const R=(BY.get(c.code)||[]).slice().sort(ordR),open=R.filter(l=>!l.sent),okR=open.filter(l=>isBr(nm(l.src))&&isBr(nm(l.dst))),prs=new Set(okR.map(l=>l.src+"|"+l.dst)).size,op=okR.reduce((t,l)=>t+l.n,0),wt=whC(c.code);
  const tl=(v,l,cls)=>'<div class="stk-oxt'+(cls?" "+cls:"")+'"><b data-notr>'+fmt(v)+"</b><span>"+l+"</span></div>";let last=-1;
  const rows=R.map(l=>{const x=DATA.k[l.ki],first=l.dst!==last;last=l.dst;return "<tr"+(l.sent?' class="snt"':"")+(first?' data-g="1"':"")+"><td>"+(first?"<b>"+sn(l.dst)+"</b>":"")+'</td><td class="n'+(l.ton<=0?" z":"")+'">'+fmt(l.ton)+(l.tway?' <small class="off">+'+fmt(l.tway)+" في الطريق</small>":"")+'</td><td class="n">'+fmt(l.tsold)+'</td><td data-notr dir="ltr">'+E(x[1]||"—")+'</td><td class="n" data-notr dir="ltr">'+E(x[2]||"—")+'</td><td class="n'+(whOf(l.ki)<=0?" z":"")+'">'+fmt(whOf(l.ki))+'</td><td class="oxa" aria-hidden="true">←</td><td>'+sn(l.src)+'</td><td class="n">'+fmt(l.fon)+'</td><td class="n">'+fmt(l.fsold)+'</td><td class="n">'+(l.sent?'<span class="no" data-notr dir="ltr" title="أُنشئ طلب التحويل">'+E(l.sent.no)+"</span>":'<span class="gv" style="padding:2px 10px">'+fmt(l.n)+"</span>")+"</td><td>"+cfB(l)+"</td></tr>"}).join("");
  return '<div class="stk-oxd"><div class="stk-oxts">'+tl(wt,"في المستودع من الكود كله",wt<=0?"bad":"")+tl(c.on,"في الفروع")+tl(c.sold,P?"باعته الفروع في الفترة":"باعته الفروع من أول السنة")+tl(c.pcs,"قطعة تُحوَّل بين الفروع","good")+tl(c.unmetPcs,"قطعة لا يغطيها أي فرع (شراء)",c.unmetPcs?"bad":"")+"</div>"
   +(R.length?'<div class="tw"><table class="stk-t stk-oxl"><thead><tr><th>الفرع المحتاج</th><th class="n">رصيده</th><th class="n">باع</th><th>اللون</th><th class="n">المقاس</th><th class="n">المستودع</th><th></th><th>يأخذ من فرع</th><th class="n">رصيده</th><th class="n">باع</th><th class="n">الكمية</th><th>الثقة</th></tr></thead><tbody>'+rows+"</tbody></table></div>":'<p class="off" style="margin:8px 4px">لا تحويل ممكناً الآن: لا فرع عنده فائض منه لا يبيعه، أو أُنشئ طلبه وهو في الطريق.</p>')
   +'<div class="stk-act" style="margin:10px 0 0">'+(can&&prs?'<button class="bt g" type="button" data-sk="mkc" data-c="'+E(c.code)+'">📤 أنشئ '+(prs===1?"أمر التحويل":fmt(prs)+" أوامر تحويل")+" ("+fmt(op)+" قطعة)</button>":"")+'<button class="bt" type="button" data-sk="code" data-c="'+E(c.code)+'">🔍 تحليل الصنف</button>'+(c.unmetPcs?'<button class="bt" type="button" data-sk="obuy" data-c="'+E(c.code)+'">🛒 الشراء المقترح</button>':"")+'<button class="bt" type="button" data-sk="trc" data-c="'+E(c.code)+'">تعديل الكميات في «تحويلات مقترحة»</button></div></div>'};
 const row=c=>{const R=BY.get(c.code)||[],open=R.filter(l=>!l.sent),sp=open.reduce((t,l)=>t+(l.sure?l.n:0),0),rp=open.reduce((t,l)=>t+(l.sure?0:l.n),0),ns=new Set(open.map(l=>l.src)).size,nd=new Set(open.map(l=>l.dst)).size,on=UI.ox===c.code,wt=whC(c.code);
  return '<tr class="oxr'+(on?" oxo":"")+(c.fo?" fo":"")+'" data-sk="oexp" data-c="'+E(c.code)+'" tabindex="0" role="button" aria-expanded="'+(on?"true":"false")+'"><td class="oxc" aria-hidden="true">'+(on?"▾":"◂")+'</td><td class="c" data-notr dir="ltr"><b>'+E(c.code)+'</b>'+nmS(c.code)+'</td><td data-notr style="white-space:normal">'+E(vnOf(c.vi)||"—")+'</td><td class="n"><b>'+fmt(c.sold)+'</b></td><td class="n'+(wt<=0?" z":"")+'">'+fmt(wt)+'</td><td class="n">'+fmt(c.on)+"</td><td>"+(open.length?fmt(nd)+" فرع يحتاج · "+fmt(ns)+" فرع يعطي":R.length?'<span class="off">أُنشئ طلبه</span>':'<span class="off">لا فائض في الفروع</span>')+'</td><td class="n">'+(sp?'<span class="stk-vd s good">'+fmt(sp)+"</span>":"")+(rp?' <span class="stk-vd s warn">'+fmt(rp)+"</span>":"")+(!sp&&!rp?"0":"")+'</td><td class="n'+(c.unmetPcs?" z":"")+'">'+fmt(c.unmetPcs)+"</td></tr>"+(on?'<tr class="oxdr"><td colspan="9">'+det(c)+"</td></tr>":"")};
 return focBar()+hidNote()+'<div class="stk-bar"><label>المورد<select data-sf="vn" id="stk-vn">'+opt(vendors(),UI.vn,"كل الموردين")+'</select></label><label>بحث بالكود<input type="search" data-sf="q" id="stk-q" value="'+E(UI.q)+'" placeholder="مثلاً 13016" dir="ltr"></label><label>اعرض<select data-sf="of" id="stk-of"><option value="t"'+(of==="t"?" selected":"")+'>ما له تحويل ممكن</option><option value="b"'+(of==="b"?" selected":"")+'>ما يحتاج شراء</option><option value="a"'+(of==="a"?" selected":"")+">كل ما نفد</option></select></label>"+perSel()+'<span class="sp"></span>'+fclr("vn,q")+'<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>'+gapNote(P)+wayNote()
  +'<div class="stk-sum"><span><b>'+fmt(L.length)+"</b>كود</span><span><b>"+fmt(pcs)+'</b>قطعة تُحوَّل بين الفروع</span><span><b style="color:var(--olive,#6f7d45)">'+fmt(sure)+'</b>منها مؤكدة</span><span><b style="color:#c4362b">'+fmt(up)+"</b>قطعة تحتاج شراء</span></div>"
  +'<p class="off" style="margin:0 4px 10px;font-size:13px">اضغط أي سطر ليفتح: من يحتاج، ومن أي فرع يأخذ، ورصيد المستودع وكل فرع لكل لون ومقاس، ثم أنشئ أمر التحويل. الأخضر «مؤكد» (المُرسِل لم يبع الصنف طوال السنة والمستلم رصيده صفر) والأصفر «راجعه».</p>'
  +(L.length?'<div class="stk-pan"><div class="tw"><table class="stk-t stk-ox"><thead><tr><th></th><th>الكود</th><th>المورد</th><th class="n">باع</th><th class="n">المستودع</th><th class="n">الفروع</th><th>التحويل</th><th class="n">قطع التحويل</th><th class="n">يحتاج شراء</th></tr></thead><tbody>'+L.slice(0,UI.olim||40).map(row).join("")+"</tbody></table></div>"+(L.length>(UI.olim||40)?'<button class="bt stk-more" type="button" data-sk="omore">عرض المزيد ('+fmt(L.length-(UI.olim||40))+" كود آخر)</button>":"")+"</div>":em("لا شيء بهذه الشروط 👌"));
}
/* 🗓 (v208) «خطة اليوم»: خطوتان بترتيب الأولوية — (1) نواقص يغطيها المستودع، (2) ما ليس في المستودع يُحوَّل بين الفروع. سطر لكل فرع يُفتح بالضغط. */
let PLN=null;
function vPlan(){
 const P=period(),days=pDays(P)||1,SM=sentMap(),can=!X.ro,since=META&&META.q?N(META.q.at):0;
 PLN=dayPlan(DATA,CFG,{period:P,days,isBranch:ti=>isBr(DATA.st[ti]),skip:l=>SM.has(sentKey(l))});
 const st=UI.ps==="t"?"t":"n",L=st==="t"?PLN.tr:PLN.need,whI=DATA.sti.get(CFG.wh),whOf=ki=>{const a=DATA.q[ki];let w=0;if(a)for(let j=0;j<a.length;j+=4)if(a[j]===whI)w+=a[j+1];return w};
 // ما أُنشئ بعد ملف الأرصدة (من طلبات المنصة)
 const done=new Map();if(X.reqs&&since)for(const r of X.reqs()){if(!r||!(N(r.ts)>since)||(st==="t")!==!!r.fr)continue;let q=0;for(const w of r.rows||[])if(w&&!w.na)q+=Math.round(N(w.q))||0;if(q>0)done.set(String(r.br),(done.get(String(r.br))||0)+q)}
 const lostT=b=>b.lost>=0.95?fmt(b.lost):b.lost>0?"أقل من 1":"0",tot=L.reduce((a,b)=>a+b.pcs,0),zr=L.reduce((a,b)=>a+b.zero,0);
 if(UI.px&&!L.some(b=>String(b.ti)===UI.px))UI.px="";
 const PL=priList(CFG),srtP=R=>R.map((l,i)=>[l,priRank(PL,DATA.k[l.ki][0]),i]).sort((p,q)=>(p[1]-q[1])||(p[2]-q[2])).map(x=>x[0]);
 const detN=b=>{const R=srtP(b.lines),sh=R.slice(0,80);
  return '<div class="stk-oxd"><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">رصيد الفرع</th><th class="n">باع</th><th class="n">في المستودع</th><th class="n">يُرسل له</th></tr></thead><tbody>'+sh.map(l=>"<tr>"+kCells(l.ki)+'<td class="n'+(l.on<=0?" z":"")+'">'+fmt(l.on)+(l.way?' <small class="off">+'+fmt(l.way)+" في الطريق</small>":"")+'</td><td class="n">'+fmt(l.sold)+'</td><td class="n">'+fmt(l.wh)+'</td><td class="n"><span class="gv" style="padding:2px 10px">'+fmt(l.give)+"</span></td></tr>").join("")+"</tbody></table></div>"+(R.length>80?'<p class="stk-src" style="margin:6px 4px 0">معروض أول 80 من '+fmt(R.length)+" صنفاً (الأهم أولاً). الطلب والطباعة يشملان الكل.</p>":"")
   +'<div class="stk-act" style="margin:10px 0 0">'+(can&&X.dispatch?'<button class="bt g" type="button" data-sk="pgo" data-v="'+b.ti+'">📤 أنشئ طلب الفرع ('+fmt(Math.min(400,b.n))+" صنف · "+fmt(R.slice(0,400).reduce((a,l)=>a+l.give,0))+" قطعة)</button>":"")+'<button class="bt" type="button" data-sk="prn">🖨 اطبع ورقة الفرع</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button><button class="bt" type="button" data-sk="pneed" data-v="'+E(DATA.st[b.ti])+'">اختر أصنافاً أو عدّل الكميات</button></div></div>'};
 const detT=b=>{const R=b.lines,sh=R.slice(0,80),ok=R.filter(l=>isBr(DATA.st[l.src])),prs=new Set(ok.map(l=>l.src)).size;let last=-1;
  return '<div class="stk-oxd"><div class="tw"><table class="stk-t stk-oxl"><thead><tr><th>يأخذ من فرع</th><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">رصيد المُرسِل</th><th class="n">باع المُرسِل</th><th class="n">رصيد هذا الفرع</th><th class="n">باع</th><th class="n">الكمية</th><th>الثقة</th></tr></thead><tbody>'+sh.map(l=>{const first=l.src!==last;last=l.src;return "<tr"+(first?' data-g="1"':"")+"><td>"+(first?"<b>"+sn(l.src)+"</b>":"")+"</td>"+kCells(l.ki)+'<td class="n">'+fmt(l.fon)+'</td><td class="n">'+fmt(l.fsold)+'</td><td class="n'+(l.ton<=0?" z":"")+'">'+fmt(l.ton)+'</td><td class="n">'+fmt(l.tsold)+'</td><td class="n"><span class="gv" style="padding:2px 10px">'+fmt(l.n)+"</span></td><td>"+cfB(l)+"</td></tr>"}).join("")+"</tbody></table></div>"+(R.length>80?'<p class="stk-src" style="margin:6px 4px 0">معروض أول 80 من '+fmt(R.length)+" سطراً. الأوامر والطباعة تشمل الكل.</p>":"")
   +'<div class="stk-act" style="margin:10px 0 0">'+(can&&X.transfer&&prs?'<button class="bt g" type="button" data-sk="pdst" data-v="'+b.ti+'">📤 أنشئ '+(prs===1?"أمر التحويل":fmt(prs)+" أوامر تحويل")+" لهذا الفرع ("+fmt(b.pcs)+" قطعة)</button>":"")+'<button class="bt" type="button" data-sk="prn">🖨 اطبع ورقة الفرع</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button><button class="bt" type="button" data-sk="ptr" data-v="'+E(DATA.st[b.ti])+'">عدّل الكميات في «تحويلات مقترحة»</button></div></div>'};
 const row=(b,i)=>{const on=UI.px===String(b.ti);return '<tr class="oxr'+(on?" oxo":"")+'" data-sk="pexp" data-v="'+b.ti+'" tabindex="0" role="button" aria-expanded="'+(on?"true":"false")+'"><td class="oxc" aria-hidden="true">'+(on?"▾":"◂")+'</td><td class="n" data-notr>'+(i+1)+"</td><td><b>"+sn(b.ti)+'</b></td><td class="n'+(b.zero?" z":"")+'"><b>'+fmt(b.zero)+'</b></td><td class="n">'+lostT(b)+'</td><td class="n">'+fmt(b.n)+'</td><td class="n"><b>'+fmt(b.pcs)+"</b></td>"+(st==="t"?'<td class="n">'+fmt(b.srcs)+'</td><td class="n">'+(b.sure?'<span class="stk-vd s good">'+fmt(b.sure)+"</span>":"0")+"</td>":"")+"</tr>"+(on?'<tr class="oxdr"><td colspan="'+(st==="t"?9:7)+'">'+(st==="t"?detT(b):detN(b))+"</td></tr>":"")};
 const O=UI.px?L.find(b=>String(b.ti)===UI.px):null;
 if(O&&st==="n")LASTX={name:"نواقص-"+cd(DATA.st[O.ti]),head:["الكود","اللون","المقاس","رصيد الفرع","باع","في المستودع","يُرسل له"],rows:()=>srtP(O.lines).map(l=>{const x=DATA.k[l.ki];return [x[0],x[1],x[2],l.on,l.sold,l.wh,l.give]}),prn:{ttl:"نواقص فرع "+DATA.st[O.ti],sub:fmt(O.n)+" صنف · "+fmt(O.pcs)+" قطعة من المستودع",ask:1}};
 else if(O)LASTX={name:"تحويلات-إلى-"+cd(DATA.st[O.ti]),head:["يأخذ من فرع","الكود","اللون","المقاس","رصيد المُرسِل","باع المُرسِل","رصيد الفرع","باع","الكمية","الثقة"],rows:()=>O.lines.map(l=>{const x=DATA.k[l.ki];return [DATA.st[l.src],x[0],x[1],x[2],l.fon,l.fsold,l.ton,l.tsold,l.n,l.sure?"مؤكد":"راجعه"]}),prn:{ttl:"تحويلات إلى فرع "+DATA.st[O.ti],sub:fmt(O.pcs)+" قطعة من "+fmt(O.srcs)+" فرع",ask:1}};
 else LASTX={name:st==="t"?"خطة-التحويلات":"خطة-النواقص",head:["الترتيب","الفرع","نفد عنده ويبيعه","يخسر يومياً (قطعة تقريباً)","أصناف","قطع"].concat(st==="t"?["من كم فرع","مؤكد"]:[]),rows:()=>L.map((b,i)=>[i+1,DATA.st[b.ti],b.zero,Math.round(b.lost*10)/10,b.n,b.pcs].concat(st==="t"?[b.srcs,b.sure]:[])),prn:{ttl:st==="t"?"خطة اليوم: تحويلات بين الفروع":"خطة اليوم: نواقص من المستودع"}};
 const dn=[...done.entries()].map(e=>{const ti=DATA.st.findIndex(x=>cd(x)===e[0]);return (ti>=0?sn(ti):E(e[0]))+' <b data-notr>('+fmt(e[1])+")</b>"});
 return '<div class="stk-seg stk-pls" role="tablist"><button type="button" data-sk="ps" data-v="n" class="'+(st==="n"?"on":"")+'"><b>1</b> نواقص يغطيها المستودع <small data-notr>'+fmt(PLN.need.length)+' فرع</small></button><button type="button" data-sk="ps" data-v="t" class="'+(st==="t"?"on":"")+'"><b>2</b> ليس في المستودع: تحويل بين الفروع <small data-notr>'+fmt(PLN.tr.length)+" فرع</small></button></div>"
  +'<div class="stk-bar">'+perSel()+'<span class="sp"></span><button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>'+gapNote(P)+wayNote()
  +'<div class="stk-sum"><span><b>'+fmt(L.length)+"</b>فرع</span><span><b style=\"color:#c4362b\">"+fmt(zr)+"</b>صنف نفد عند فرع وهو يبيعه</span><span><b>"+fmt(tot)+"</b>"+(st==="t"?"قطعة تُحوَّل بين الفروع":"قطعة تُرسل من المستودع")+"</span></div>"+(st==="n"?priNote(PL):"")
  +'<p class="off" style="margin:0 4px 10px;font-size:13px">'+(st==="n"?"ابدأ من أول سطر: الفرع الذي يخسر مبيعات أكثر أولاً (أصناف رصيده منها صفر وهي تُباع عنده). اضغط الفرع لترى أصنافه ثم أنشئ طلبه. بعد أن تنتهي انتقل للخطوة 2."+covNote():"أصناف خلا منها المستودع أو لا يكفي: لكل فرع محتاج، من أي فروع يأخذها (فروع عندها الصنف ولا تبيعه). اضغط الفرع لترى التفاصيل ثم أنشئ أوامر تحويله.")+"</p>"
  +(L.length?'<div class="stk-pan"><div class="tw"><table class="stk-t stk-ox"><thead><tr><th></th><th class="n">#</th><th>الفرع</th><th class="n">نفد عنده ويبيعه</th><th class="n">يخسر يومياً (قطعة تقريباً)</th><th class="n">أصناف</th><th class="n">'+(st==="t"?"قطع تُحوَّل له":"قطع من المستودع")+"</th>"+(st==="t"?'<th class="n">من كم فرع</th><th class="n">مؤكد</th>':"")+"</tr></thead><tbody>"+L.map(row).join("")+"</tbody></table></div></div>":em(st==="n"?"لا نواقص يغطيها المستودع الآن 👌":"لا تحويلات ممكنة الآن 👌"))
  +(dn.length?'<p class="stk-src" style="margin:10px 4px 0">✅ أُنشئت طلباتها بعد ملف الأرصدة: '+dn.join("، ")+".</p>":"");
}
// طلب واحد من المستودع بكل نواقص الفرع المقترحة (حتى 400 سطر)
async function planSend(ti){
 if(BUSY||!X||!X.dispatch||X.ro||!PLN)return;const b=PLN.need.find(x=>x.ti===ti);if(!b)return;const R=b.lines.slice(0,400),nm=DATA.st[ti],pcs=R.reduce((a,l)=>a+l.give,0);
 if(!confirm("إنشاء طلب من المستودع لفرع "+nm+"؟\n\n"+R.length+" صنف · "+pcs+" قطعة"+(b.lines.length>400?"\n(أول 400 سطر، والباقي بطلب آخر بعده)":"")+"\n\nسيصل إلى الفرع إشعار، ويظهر الطلب في «الطلبات» كطلب من المستودع."))return;
 BUSY="جاري إنشاء طلب الفرع…";paint();let r=null;
 try{r=await X.dispatch({to:cd(nm),rows:R.map(l=>{const x=DATA.k[l.ki];return {k:x[0],c:x[1],z:x[2],q:l.give,n:""}}),rid:rid20(),gn:"نواقص مقترحة من تحليل المخزون: رصيد الفرع أقل من الحد."})}catch(e){r={ok:false,err:String(e&&(e.code||e.message)||e)}}
 if(r&&r.ok){const NS=nsLoad(),at=Date.now();R.forEach(l=>{NS[nsKey(l)]={no:String(r.no||"").slice(0,40),at}});try{localStorage.setItem("stk_nsent",JSON.stringify(NS))}catch(e){}}
 BUSY="";ENVK="";UI.px="";paint();if(X.toast)X.toast(r&&r.ok?"✅ أُنشئ طلب "+String(r.no||"")+" لفرع "+nm+" ووصله إشعار":"تعذّر إنشاء الطلب: "+String(r&&r.err||""));
}
// أوامر التحويل لفرع محتاج: أمر لكل فرع يأخذ منه
async function mkDst(ti){
 if(BUSY||!X||!X.transfer||X.ro||!PLN)return;const b=PLN.tr.find(x=>x.ti===ti);if(!b)return;const R=b.lines.filter(l=>isBr(DATA.st[l.src])),dN=DATA.st[ti];if(!R.length)return;
 const pm=new Map();R.forEach(l=>{let a=pm.get(l.src);if(!a){a=[];pm.set(l.src,a)}if(a.length<400)a.push(l)});const pairs=[...pm.values()],pcs=pairs.reduce((a,L)=>a+L.reduce((t,l)=>t+l.n,0),0),rv=R.reduce((a,l)=>a+(l.sure?0:l.n),0);
 if(!confirm("إنشاء "+pairs.length+" أمر تحويل إلى فرع "+dN+"؟\n\n"+pcs+" قطعة"+(rv?"\nمنها "+rv+" قطعة بعلامة «راجعه»":"\nكلها بعلامة «مؤكد»")+"\n\nأمر لكل فرع يُؤخذ منه، ويصل إلى الفرعين إشعار ويظهر في «الطلبات»."))return;
 let ok=0,fail="",add=[];const at=Date.now(),lim=at-SENT_DAYS*864e5;
 for(let i=0;i<pairs.length;i++){const L=pairs[i],fN=DATA.st[L[0].src];BUSY="جاري إنشاء أوامر التحويل… "+(i+1)+" من "+pairs.length;paint();let r=null;
  try{r=await X.transfer({fr:cd(fN),to:cd(dN),rows:L.map(l=>{const x=DATA.k[l.ki];return {k:x[0],c:x[1],z:x[2],q:l.n}}),gn:"تحويل من تحليل المخزون: الصنف ليس في المستودع، والفرع المُرسِل لا يبيعه."})}catch(e){r={ok:false,err:String(e&&(e.code||e.message)||e)}}
  if(r&&r.ok){ok++;add=add.concat(L.map(l=>{const x=DATA.k[l.ki];return {c:x[0],cl:x[1],z:x[2],f:cd(fN),t:cd(dN),n:l.n,at,no:String(r.no||"").slice(0,40)}}))}else{fail=String(r&&r.err||"تعذّر الإنشاء");break}}
 if(add.length){SENT=SENT.filter(e=>e&&N(e.at)>lim).concat(add).slice(-3000);try{const fb=await FB();await fb.setDoc(fb.doc(X.db,"stk","sent"),{l:SENT,at,by:by().e})}catch(e){if(X.toast)X.toast("أُنشئت الأوامر، لكن تعذّر حفظ علامتها: لا تنشئها مرة أخرى")}}
 BUSY="";ENVK="";UI.px="";paint();if(X.toast)X.toast(fail?(ok?"أُنشئ "+ok+" من "+pairs.length+"، ثم توقّف: "+fail:"تعذّر إنشاء أمر التحويل: "+fail):"✅ أُنشئ "+ok+" أمر تحويل إلى فرع "+dN+" ووصل إلى الفروع إشعار");
}
// ينشئ طلبات التحويل لكود واحد (طلب لكل فرعين) ثم يعلّم سطوره حتى لا تتكرر
async function mkCode(code){
 if(BUSY||!X||!X.transfer||X.ro)return;const R=(OUTR.get(code)||[]).filter(l=>!l.sent&&isBr(DATA.st[l.src])&&isBr(DATA.st[l.dst]));if(!R.length)return;
 const pm=new Map();R.forEach(l=>{const k=l.src+"|"+l.dst;let a=pm.get(k);if(!a){a=[];pm.set(k,a)}a.push(l)});const pairs=[...pm.values()],pcs=R.reduce((a,l)=>a+l.n,0),rv=R.reduce((a,l)=>a+(l.sure?0:l.n),0);
 if(!confirm("إنشاء "+pairs.length+" طلب تحويل للكود "+code+"؟\n\n"+pcs+" قطعة"+(rv?"\nمنها "+rv+" قطعة بعلامة «راجعه»":"\nكلها بعلامة «مؤكد»")+"\n\nطلب لكل فرعين، ويصلهما إشعار ويظهر في «الطلبات»."))return;
 BUSY="جاري إنشاء طلبات التحويل…";paint();let ok=0,fail="",add=[];const at=Date.now(),lim=at-SENT_DAYS*864e5;
 for(const L of pairs){const fN=DATA.st[L[0].src],dN=DATA.st[L[0].dst];let r=null;
  try{r=await X.transfer({fr:cd(fN),to:cd(dN),rows:L.map(l=>{const x=DATA.k[l.ki];return {k:x[0],c:x[1],z:x[2],q:l.n}}),gn:"تحويل من تحليل المخزون: الصنف نفد من المستودع، والفرع المُرسِل لا يبيعه."})}catch(e){r={ok:false,err:String(e&&(e.code||e.message)||e)}}
  if(r&&r.ok){ok++;add=add.concat(L.map(l=>{const x=DATA.k[l.ki];return {c:x[0],cl:x[1],z:x[2],f:cd(fN),t:cd(dN),n:l.n,at,no:String(r.no||"").slice(0,40)}}))}else{fail=String(r&&r.err||"تعذّر الإنشاء");break}}
 if(add.length){SENT=SENT.filter(e=>e&&N(e.at)>lim).concat(add).slice(-3000);try{const fb=await FB();await fb.setDoc(fb.doc(X.db,"stk","sent"),{l:SENT,at,by:by().e})}catch(e){if(X.toast)X.toast("أُنشئت الطلبات، لكن تعذّر حفظ علامتها: لا تنشئها مرة أخرى")}}
 BUSY="";ENVK="";paint();if(X.toast)X.toast(fail?(ok?"أُنشئ "+ok+" من "+pairs.length+"، ثم توقّف: "+fail:"تعذّر إنشاء طلب التحويل: "+fail):"✅ أُنشئ "+ok+" طلب تحويل للكود "+code+" ووصل إلى الفروع إشعار");
}
/* (v186) التحويلات: عرضان — «حسب الفروع» (كما كان) و«حسب الكود» (سطر لكل كود خلا منه المستودع وهو في الفروع) */
const pDays=P=>{const x=P||spanR();return x?Math.round((new Date(x.to+"T12:00:00")-new Date(x.from+"T12:00:00"))/864e5)+1:0};
const vnOf=vi=>vi>=0&&DATA.vn[vi]?DATA.vn[vi]:"";
function vTr(){
 const seg=`<div class="stk-seg" role="tablist"><button type="button" data-sk="trv" data-v="pair" class="${UI.trv!=="code"?"on":""}">حسب الفروع (من ← إلى)</button><button type="button" data-sk="trv" data-v="code" class="${UI.trv==="code"?"on":""}">حسب الكود</button></div>`;
 return seg+(UI.trv==="code"?vTrCodes():vTrPairs());
}
function vTrCodes(){
 const P=period(),T=transfers(DATA,CFG,{vendor:UI.vn,q:UI.q,period:P}),L=focL(T.codes,c=>c.code,c=>vnOf(c.vi)),up=L.reduce((s,c)=>s+c.unmetPcs,0),pcs=L.reduce((s,c)=>s+c.pcs,0);
 LASTX={name:"غير-متاح-بالمستودع-بالكود",head:["الكود","المورد","ألوان ومقاسات خلا منها المستودع","رصيد الفروع","المبيعات","فروع تبيعه","تحويلات ممكنة","قطع التحويل","نقص بلا فرع يُسحب منه (قطعة)"],rows:()=>L.map(c=>[c.code,vnOf(c.vi),c.skus,c.on,c.sold,c.sell,c.lines,c.pcs,c.unmetPcs])};
 return focBar()+hidNote()+`<div class="stk-bar"><label>المورد<select data-sf="vn" id="stk-vn">${opt(vendors(),UI.vn,"كل الموردين")}</select></label><label>بحث بالكود<input type="search" data-sf="q" id="stk-q" value="${E(UI.q)}" placeholder="مثلاً 13016" dir="ltr"></label>${perSel()}<span class="sp"></span>${fclr("vn,q")}<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>${gapNote(P)}
 <div class="stk-sum"><span><b>${fmt(L.length)}</b>كود خلا المستودع من ألوان أو مقاسات منه وهي في الفروع</span><span><b>${fmt(pcs)}</b>قطعة يمكن تحويلها بين الفروع</span><span><b style="color:#c4362b">${fmt(up)}</b>قطعة ناقصة بلا فرع يُسحب منه (تحتاج شراء)</span></div>
 <p class="off" style="margin:0 4px 10px;font-size:13px">سطر لكل كود، الأعلى مبيعاً أولاً. «تحويلات ممكنة» تُحل بين الفروع، و«نقص بلا مصدر» لا يحله إلا الشراء. اضغط «التحويلات» لترى سطور الكود، أو الكود نفسه لتحليله.</p>
 ${L.length?`<div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>المورد</th><th class="n">ألوان ومقاسات</th><th class="n">رصيد الفروع</th><th class="n">المبيعات</th><th class="n">فروع تبيعه</th><th class="n">تحويلات ممكنة</th><th class="n">نقص بلا مصدر</th><th></th></tr></thead><tbody>${L.slice(0,UI.lim).map(c=>`<tr${foCls(c)}><td class="c" data-notr><a href="#" data-sk="code" data-c="${E(c.code)}" style="color:inherit">${E(c.code)}</a>${nmS(c.code)}</td><td data-notr style="white-space:normal">${E(vnOf(c.vi)||"—")}</td><td class="n">${fmt(c.skus)}</td><td class="n">${fmt(c.on)}</td><td class="n"><b>${fmt(c.sold)}</b></td><td class="n">${fmt(c.sell)}</td><td class="n">${c.lines?`<span class="gv" style="padding:2px 10px">${fmt(c.pcs)}</span>`:"0"}</td><td class="n${c.unmetPcs?" z":""}">${fmt(c.unmetPcs)}</td><td>${c.lines?`<button class="bt s" type="button" data-sk="trc" data-c="${E(c.code)}">التحويلات</button>`:""}</td></tr>`).join("")}</tbody></table></div>${more(L.length)}</div>`:em("لا شيء بهذه الشروط 👌")}`;
}
/* (v296) زوج تحويل والسواق رايح لأحد الفرعين بطلب من المستودع مفتوح (جديد/قيد التجهيز): يمشي معه */
const rtOpen=()=>{const s=new Set();try{for(const r of (X&&X.reqs?X.reqs():[]))if(!r.fr&&(r.st==="new"||r.st==="prep"))s.add(cd(r.br))}catch(e){}return s};
const rtTag=p=>{const s=rtOpen(),a=s.has(cd(DATA.st[p.src])),b=s.has(cd(DATA.st[p.dst]));return a||b?`<small class="stk-rt" title="السواق رايح لهذا الفرع بطلب من المستودع، فالتحويل يمكن أن يمشي معه">🚚 ${b?"رايحله طلب من المستودع":"السواق رايح للمُرسِل"}</small>`:""};
function vTrPairs(){
 const P=period(),T=transfers(DATA,CFG,{from:UI.fr,to:UI.tt,vendor:UI.vn,q:UI.q,period:P}),SM=sentMap(),L1=T.rows.filter(l=>!UI.cf||(UI.cf==="s"?l.sure:!l.sure));
 L1.forEach(l=>{l.sent=SM.get(sentKey(l))||null});
 L1.sort((a,b)=>a.src!==b.src?(DATA.st[a.src]<DATA.st[b.src]?-1:1):a.dst!==b.dst?(DATA.st[a.dst]<DATA.st[b.dst]?-1:1):cmpK(DATA.k[a.ki],DATA.k[b.ki]));
 const L=focL(L1,l=>DATA.k[l.ki][0],l=>vnOf(DATA.k[l.ki][3]));// «هذه فقط» تقصر الأزواج وطلبات التحويل على أصناف القائمة
 TRL=L.filter(l=>!l.sent);const nSent=L.length-TRL.length;
 // الأزواج (من ← إلى) الأكبر أولاً: لكل زوج طلب تحويل واحد
 const pm=new Map();for(const l of TRL){const k=l.src+"|"+l.dst;let e=pm.get(k);if(!e){e={src:l.src,dst:l.dst,n:0,pcs:0};pm.set(k,e)}e.n++;e.pcs+=l.n}
 const pairs=[...pm.values()].sort((a,b)=>b.pcs-a.pcs),can=!!(X&&X.transfer);
 LASTX={name:"تحويلات-مقترحة",head:["من فرع","إلى فرع","الكود","اللون","المقاس","المورد","الكمية","رصيد المُرسِل","مبيعات المُرسِل","رصيد المستلم","مبيعات المستلم","طلب التحويل","الثقة"],rows:()=>{const S=tSel();return (S.length?S:L).map(l=>{const x=DATA.k[l.ki];return [DATA.st[l.src],DATA.st[l.dst],x[0],x[1],x[2],x[3]>=0?DATA.vn[x[3]]:"",l.n,l.fon,l.fsold,l.ton,l.tsold,l.sent?l.sent.no:"",l.sure?"مؤكد":"راجعه"]})},prn:{ttl:"تحويلات مقترحة بين الفروع",sub:[UI.fr?"من: "+UI.fr:"",UI.tt?"إلى: "+UI.tt:""].filter(Boolean).join("  ←  "),ask:1}};
 TLIST=L;const TSEL=selOf("tsel");
 const mkBtn=p=>{const ok=isBr(DATA.st[p.src])&&isBr(DATA.st[p.dst]);return ok?`<button class="bt g s" type="button" data-sk="mk" data-f="${E(DATA.st[p.src])}" data-d="${E(DATA.st[p.dst])}">📤 أنشئ طلب التحويل</button>`:`<small class="off">أحدهما ليس فرعاً في المنصة</small>`};
 // (v188) مراجعة طلب التحويل قبل إنشائه: كل سطر كميته تُعدَّل (صفر = لا يُرسل)، ولا تزيد على رصيد المُرسِل
 let rev="";if(UI.trx&&can){const fi=DATA.sti.get(UI.trx.f),di=DATA.sti.get(UI.trx.d),RL=tPick(TRL.filter(l=>l.src===fi&&l.dst===di)),R4=RL.slice(0,400),Q=UI.trx.q||{};
  if(!R4.length)UI.trx=null;else{let n=0,pcs=0;const qv=l=>Q[l.ki]!==undefined?N(Q[l.ki]):l.n;R4.forEach(l=>{const q=qv(l);if(q>0){n++;pcs+=q}});
   rev=`<div class="stk-card" style="margin:0 0 12px;border:1.5px solid var(--acc)"><h3>📤 مراجعة طلب التحويل: ${sn(fi)} <span aria-hidden="true">←</span> ${sn(di)}</h3><p>عدّل كمية أي سطر قبل الإنشاء (صفر = لا يُرسل). الكمية لا تزيد على رصيد الفرع المُرسِل.${RL.length>400?" أول 400 سطر فقط، والباقي بطلب آخر.":""}</p>
   <div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">رصيد المُرسِل</th><th class="n">مبيعاته</th><th class="n">رصيد المستلم</th><th class="n">مبيعاته</th><th class="n">المقترح</th><th class="n">الكمية</th></tr></thead><tbody>${R4.map(l=>{const q=qv(l);return `<tr${q>0?"":' class="snt"'}>${kCells(l.ki)}<td class="n">${l.fon}</td><td class="n">${l.fsold}</td><td class="n${l.ton<=0?" z":""}">${l.ton}</td><td class="n">${l.tsold}</td><td class="n">${N(l.n)}</td><td class="n"><input type="number" class="stk-tq" min="0" max="${Math.max(0,N(l.fon))}" step="1" data-tq="${l.ki}" id="tq${l.ki}" value="${q}" aria-label="الكمية"></td></tr>`}).join("")}</tbody></table></div>
   <div class="stk-act" style="margin:12px 0 0"><button class="bt p" type="button" data-sk="mkgo"${n?"":" disabled"}>📤 أنشئ طلب التحويل (${fmt(n)} صنف · ${fmt(pcs)} قطعة)</button><button class="bt" type="button" data-sk="mkx">إلغاء</button></div></div>`}}
 return focBar()+hidNote()+`<div class="stk-bar"><label>من فرع<select data-sf="fr" id="stk-fr">${opt(stores(1),UI.fr,"الكل")}</select></label><label>إلى فرع<select data-sf="tt" id="stk-tt">${opt(stores(1),UI.tt,"الكل")}</select></label><label>المورد<select data-sf="vn" id="stk-vn">${opt(vendors(),UI.vn,"كل الموردين")}</select></label><label>بحث بالكود<input type="search" data-sf="q" id="stk-q" value="${E(UI.q)}" dir="ltr"></label><label>الثقة<select data-sf="cf" id="stk-cf"><option value="">الكل</option><option value="s"${UI.cf==="s"?" selected":""}>المؤكد فقط</option><option value="r"${UI.cf==="r"?" selected":""}>ما يحتاج مراجعة</option></select></label>${perSel()}<span class="sp"></span>${fclr("fr,tt,vn,q,cf")}<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>${gapNote(P)}
 <div class="stk-sum"><span><b>${fmt(T.skus)}</b>صنف غير متاح بالمستودع ومتاح في فروع</span><span><b>${fmt(TRL.length)}</b>تحويل مقترح</span><span><b>${fmt(TRL.reduce((s,l)=>s+l.n,0))}</b>قطعة</span><span><b>${fmt(T.unmet)}</b>طلب بلا فرع يُسحب منه</span>${nSent?`<span><b>${fmt(nSent)}</b>أُنشئ لها طلب تحويل</span>`:""}</div>
 <p class="off" style="margin:0 4px 10px;font-size:13px">القاعدة: نسحب من فرع مبيعاته من الصنف ${N(CFG.slow)?"لا تزيد على "+N(CFG.slow):"صفر"} في الفترة ويبقى عنده ${N(CFG.keep)} على الأقل، ونرسل لفرع رصيده أقل من الحد ويبيع الصنف (الأعلى مبيعاً أولاً). تتغيّر من تبويب «القواعد». ويشمل ما عند المستودع منه ولا يكفي كل الفروع (${fmt(T.part.pcs)} قطعة). «مؤكد» = المُرسِل لم يبع الصنف طوال السنة والمستلم رصيده صفر. المخازن التي ليست فروعاً في المنصة لا يُحوَّل إليها.</p>${wayNote()}
 ${rev?rev:can&&pairs.length?`<div class="stk-pan stk-prs"><h3>📤 حوّلها إلى طلبات تحويل</h3><p class="off">كل زر ينشئ طلب «تحويل بين الفروع» واحداً بأصناف هذا الزوج (حتى 400 سطر)، ويصل الفرعين إشعار ويظهر في «الطلبات». ما أُنشئ له طلب يبقى معلَّماً ${SENT_DAYS} يوماً فلا يتكرر.</p>${pairs.slice(0,UI.prs||8).map(p=>`<div class="stk-pr"><span>${sn(p.src)} <i aria-hidden="true">←</i> ${sn(p.dst)}</span><b>${fmt(p.n)} صنف · ${fmt(p.pcs)} قطعة</b>${rtTag(p)}<button class="bt s" type="button" data-sk="prv" data-f="${E(DATA.st[p.src])}" data-d="${E(DATA.st[p.dst])}">عرض الأصناف</button>${mkBtn(p)}</div>`).join("")}${pairs.length>(UI.prs||8)?`<button class="bt s stk-more" type="button" data-sk="prsmore">عرض المزيد (${fmt(pairs.length-(UI.prs||8))} زوج آخر)</button>`:""}</div>`:""}
 ${rev?"":tSelBar()}${rev?"":L.length?`<div class="stk-pan" style="margin-top:12px"><div class="tw"><table class="stk-t"><thead><tr><th class="ck"><input type="checkbox" id="stk-tsall" aria-label="تحديد كل المعروض" title="تحديد كل المعروض"></th><th>من فرع</th><th>إلى فرع</th><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">الكمية</th><th>الثقة</th><th class="n">رصيد المُرسِل</th><th class="n">مبيعاته</th><th class="n">رصيد المستلم</th><th class="n">مبيعاته</th></tr></thead><tbody>${L.slice(0,UI.lim).map(l=>`<tr${l.sent?' class="snt"':""}><td class="ck">${l.sent?"":'<input type="checkbox" data-tsk="'+tkOf(l)+'" id="ts'+l.ki+"_"+l.src+"_"+l.dst+'"'+(TSEL[tkOf(l)]?" checked":"")+' aria-label="تحديد السطر">'}</td><td>${sn(l.src)}</td><td>${sn(l.dst)}</td>${kCells(l.ki)}<td class="n">${l.sent?`<span class="no" title="أُنشئ طلب التحويل" data-notr dir="ltr">${E(l.sent.no)}</span>`:`<span class="gv" style="padding:2px 10px">${N(l.n)}</span>`}</td><td>${cfB(l)}</td><td class="n">${l.fon}</td><td class="n">${l.fsold}</td><td class="n${l.ton<=0?" z":""}">${l.ton}</td><td class="n">${l.tsold}</td></tr>`).join("")}</tbody></table></div>${more(L.length)}</div>`:`<div class="stk-pan"><div class="stk-em">لا تحويلات مقترحة بهذه الشروط.</div></div>`}`;
}
// ينشئ طلب تحويل حقيقي بأصناف زوج (من ← إلى) المعروضة، ثم يعلّمها حتى لا تتكرر
async function mkTransfer(fName,dName,Q){
 // Q = الكميات المعدَّلة في المراجعة {صنف: كمية} (صفر = لا يُرسل، ولا تزيد على رصيد المُرسِل)
 if(BUSY||!X||!X.transfer)return;Q=Q||{};const fi=DATA.sti.get(fName),di=DATA.sti.get(dName),all=tPick(TRL.filter(l=>l.src===fi&&l.dst===di)),L=all.slice(0,400).map(l=>Object.assign({},l,{n:Q[l.ki]!==undefined?Math.max(0,Math.min(Math.max(0,N(l.fon)),Math.round(N(Q[l.ki])))):l.n})).filter(l=>l.n>0);if(!L.length)return;
 const pcs=L.reduce((s,l)=>s+l.n,0),more=all.length-Math.min(400,all.length);
 if(!confirm("إنشاء طلب تحويل من "+fName+" إلى "+dName+"؟\n\n"+L.length+" صنف · "+pcs+" قطعة"+(more>0?"\n(أول 400 سطر، والباقي "+more+" يُنشأ بطلب آخر)":"")+"\n\nسيصل إلى الفرعين إشعار، ويظهر الطلب في «الطلبات»."))return;
 BUSY="جاري إنشاء طلب التحويل…";paint();let r=null;
 try{r=await X.transfer({fr:cd(fName),to:cd(dName),rows:L.map(l=>{const x=DATA.k[l.ki];return {k:x[0],c:x[1],z:x[2],q:l.n}}),gn:"تحويل مقترح من تحليل المخزون: الصنف غير متاح بالمستودع، والفرع المُرسِل لا يبيعه في الفترة."})}catch(e){r={ok:false,err:String(e&&(e.code||e.message)||e)}}
 if(r&&r.ok){const TS0=selOf("tsel");L.forEach(l=>{delete TS0[tkOf(l)]});const at=Date.now(),lim=at-SENT_DAYS*864e5;SENT=SENT.filter(e=>e&&N(e.at)>lim).concat(L.map(l=>{const x=DATA.k[l.ki];return {c:x[0],cl:x[1],z:x[2],f:cd(fName),t:cd(dName),n:l.n,at,no:String(r.no||"").slice(0,40)}})).slice(-3000);
  try{const fb=await FB();await fb.setDoc(fb.doc(X.db,"stk","sent"),{l:SENT,at,by:by().e})}catch(e){if(X.toast)X.toast("أُنشئ الطلب، لكن تعذّر حفظ علامته: لا تنشئه مرة أخرى")}
  BUSY="";UI.trx=null;UI.fr="";UI.tt="";paint();if(X.toast)X.toast("✅ أُنشئ طلب التحويل "+String(r.no||"")+" ووصل إلى الفرعين إشعار")}
 else{BUSY="";paint();if(X.toast)X.toast("تعذّر إنشاء الطلب: "+String(r&&r.err||"").slice(0,90))}
}
/* (v181) «تحليل صنف» v2: ملخّص + ملاحظات + منحنى المقاسات والألوان + جدول محوري (الصفوف/الأعمدة/القيمة يختارها المستخدم) */
/* (v187) 🚚 توزيع حاوية على الفروع: الأصناف + القواعد (على هذا الجهاز localStorage.stk_dist) + جدول يُعدَّل باليد */
const DDEF={on:25,wh:10,cs:1,cmin:1,cmax:"",ps:1,pmin:0,pmax:"",mode:"smart",lv:{}};
const DLV=[[0,"مستبعد"],[0.5,"½"],[1,"عادي"],[1.5,"1½"],[2,"ضعف"],[3,"3 أضعاف"]];
let DS=null;const DMAX=600;// (v198) بيان بالعرض = خانة لكل مقاس، فالحد 600 سطر بدل 200
const dBlank=()=>({c:"",cl:"",z:"",ct:"",pk:"",md:"c",ref:""});
function dLoad(){if(DS)return DS;let o=null;try{o=JSON.parse(localStorage.getItem("stk_dist")||"null")}catch(e){o=null}
 DS={lines:o&&Array.isArray(o.lines)?o.lines.slice(0,DMAX).map(l=>Object.assign(dBlank(),l&&typeof l==="object"?l:{})):[],ov:o&&o.ov&&typeof o.ov==="object"?o.ov:{},rules:Object.assign({},DDEF,o&&o.rules&&typeof o.rules==="object"?o.rules:{})};
 DS.sent=o&&o.sent&&typeof o.sent==="object"?o.sent:{};DS.ctn=o&&o.ctn&&typeof o.ctn==="object"?o.ctn:{};
 if(!DS.rules.lv||typeof DS.rules.lv!=="object")DS.rules.lv={};while(DS.lines.length<3)DS.lines.push(dBlank());return DS}
// (v188) التوزيع ← طلبات حقيقية للفروع. طلب كل فرع = أصنافه بالحبة (سطر الكرتون: كراتينه × حبات الكرتون، وملاحظته «كم كرتوناً»).
const rid20=()=>{const A="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789",u=crypto.getRandomValues(new Uint8Array(20));let s="";for(let i=0;i<20;i++)s+=A[u[i]%A.length];return s};
const hsh=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return String(h)};
export function distOrders(live,cols){
 const o=[];for(const c of cols){const rows=[];let pcs=0;for(const x of live){const v=N(x.r.vals[c.c]);if(!(v>0))continue;
   // (v265) مجموعة كرتون: سطر لكل مقاس = الكراتين × حبات المقاس في الكرتون
   if(x.r.sizes){for(const s of x.r.sizes){const q=Math.round(v*s.a);if(q>0){rows.push({k:String(x.l.c).trim().slice(0,40),c:String(x.l.cl||"").slice(0,40),z:String(s.z||"").slice(0,20),q,n:fq(v)+" كرتون"});pcs+=q}}continue}
   const q=Math.round(v*x.r.pc);if(q<=0)continue;
   rows.push({k:String(x.l.c).trim().slice(0,40),c:String(x.l.cl||"").slice(0,40),z:String(x.l.z||"").slice(0,20),q,n:x.r.md==="c"?fq(v)+" كرتون":""});pcs+=q}
  if(rows.length)o.push({c:c.c,nm:c.nm,rows,pcs,h:hsh(rows.map(r=>[r.k,r.c,r.z,r.q].join("~")).join("|"))})}
 return o;
}
let DORD=[];// طلبات الفروع من التوزيع المعروض الآن
async function dSend(){
 if(BUSY||!X||!X.dispatch)return;const S=dLoad(),sel=UI.dsel||{},L=DORD.filter(o=>{const s=S.sent[o.c],same=s&&s.h===o.h;return sel[o.c]!==undefined?!!sel[o.c]&&!same:!s});if(!L.length){if(X.toast)X.toast("لا فروع محدَّدة");return}
 const pcs=L.reduce((s,o)=>s+o.pcs,0);
 if(!confirm("إنشاء "+L.length+" طلباً للفروع ("+fq(pcs)+" قطعة)؟\n\nسيصل إلى كل فرع إشعار، ويظهر الطلب في «الطلبات» كطلب من المستودع.\nلا يمكن التراجع إلا بحذف الطلبات من «الطلبات»."))return;
 let okN=0;const bad=[];
 for(let i=0;i<L.length;i++){const o=L[i];BUSY="جاري إنشاء الطلبات… "+(i+1)+" من "+L.length;paint();let r=null;
  try{r=await X.dispatch({to:o.c,rows:o.rows,rid:rid20(),gn:"توزيع حاوية من تحليل المخزون. الكميات بالحبة."})}catch(e){r={ok:false,err:String(e&&(e.code||e.message)||e)}}
  if(r&&r.ok){okN++;S.sent[o.c]={no:String(r.no||"").slice(0,40),at:Date.now(),h:o.h};dSave()}else bad.push(o.nm+": "+String(r&&r.err||"").slice(0,60))}
 BUSY="";UI.dsel={};paint();if(X.toast)X.toast(bad.length?"أُنشئ "+okN+" طلباً، وتعذّر "+bad.length+": "+bad[0]:"✅ أُنشئ "+okN+" طلباً ووصل إلى الفروع إشعار")
}
const dSave=()=>{try{localStorage.setItem("stk_dist",JSON.stringify(DS))}catch(e){}};
const fq=n=>{const x=Math.round(N(n)*100)/100,p=String(x).split(".");return p[0].replace(/\B(?=(\d{3})+(?!\d))/g,",")+(p[1]?"."+p[1]:"")};
// أعمدة التوزيع: الأونلاين أولاً، ثم فروع الرياض، ثم كل شركة شحن بفروعها (كشيت التوزيع اليدوي)
/* (v198) 📋 بيان الحاوية بالعرض: صف لكل (كود، لون) وعمود لكل مقاس، والقيمة بالحبة (كما يُكتب البيان في إكسل).
   يُلصق كما هو، ويُعرض بنفس الشكل، ولكل فرع «بيان» بنفس الشكل بعد التوزيع. داخلياً كل خانة = سطر (كود، لون، مقاس) يُوزَّع بالحبة */
const stSize=x=>/^(\d{1,3}([.,]5)?|xxs|xs|s|m|l|xl|xxl|[2-6]xl|free|f)$/i.test(String(x||"").trim());
export function parseStatement(text){
 const rows=String(text||"").split(/\r?\n/).map(r=>r.split("\t").map(x=>arDig(String(x)).trim())).filter(r=>r.some(Boolean)),out={ok:false,lines:[],sizes:[],colors:0,ctn:{}};
 const kw=(x,re)=>re.test(normAr(x)),isCodeH=x=>kw(x,/^(الكود|كود|code|الموديل|موديل|model|item|الصنف)$/i),isColH=x=>kw(x,/^(اللون|لون|color|colour|الالوان)$/i),isTot=x=>kw(x,/حب|كا?رتون|اجمال|مجموع|total|كميه|qty|carton|pcs/i);
 let hi=-1;for(let i=0;i<rows.length&&i<12;i++){const r=rows[i],sz=r.filter(stSize);if(sz.length<2)continue;if(r.some(isCodeH)||r.some(isColH)){hi=i;break}
  // بلا عناوين نصية: صف مقاساته أرقام متصاعدة (40، 41، 42…) هو صف العناوين
  const nums=sz.map(x=>parseFloat(String(x).replace(",","."))).filter(x=>x===x);if(nums.length>=3&&nums.every((v,j)=>!j||v>nums[j-1])&&nums[nums.length-1]-nums[0]<=40){hi=i;break}}
 if(hi<0)return out;const H=rows[hi];let ci=H.findIndex(isCodeH),li=H.findIndex(isColH);const zc=[];let cti=-1,nti=-1;
 // (v251) عنوان البيان (سطر بخانة واحدة فوق العناوين) والملاحظات لكل كود (عمود «ملاحظات»، خانته مدموجة على ألوان الكود)
 out.title="";out.notes={};for(let i=0;i<hi;i++){const f=rows[i].filter(Boolean);if(f.length===1&&!out.title)out.title=f[0].slice(0,200)}
 H.forEach((h,j)=>{if(j===ci||j===li)return;if(stSize(h)&&!isTot(h))zc.push(j);else if(kw(h,/كا?رتون|carton/i))cti=j;else if(nti<0&&kw(h,/ملاحظ|note|remark/i))nti=j});
 if(zc.length<2)return out;
 // بلا عنوان للكود أو اللون: أول عمودين ليسا مقاساً ولا إجمالياً
 const free=[];H.forEach((h,j)=>{if(zc.indexOf(j)<0&&j!==cti&&j!==nti&&!isTot(h))free.push(j)});if(ci<0)ci=free.find(j=>j!==li);if(ci===undefined||ci<0)return out;if(li<0){const c2=free.find(j=>j!==ci);li=c2===undefined?-1:c2}
 let last="";const seen=new Set();
 for(let i=hi+1;i<rows.length;i++){const r=rows[i];let code=String(r[ci]||"").trim();const cl=li>=0?String(r[li]||"").trim():"";
  if(r.some(x=>kw(x,/^(الاجمالي|الاجمالى|اجمالي|المجموع|total|grand total)$/i)))continue;
  if(!code){if(!last||!zc.some(j=>num(r[j])>0))continue;code=last}// خانة كود مدموجة: تأخذ الكود الذي فوقها
  if(!/[0-9A-Za-z]/.test(code))continue;last=code;let any=false;
  if(nti>=0){const nt=String(r[nti]||"").trim();if(nt&&!out.notes[code])out.notes[code]=nt.slice(0,100)}
  for(const j of zc){const q=num(r[j]);if(!(q>0))continue;const z=String(H[j]).trim(),k=code+"\u0001"+cl+"\u0001"+z;if(seen.has(k))continue;seen.add(k);out.lines.push({c:code.slice(0,40),cl:cl.slice(0,40),z:z.slice(0,20),q:Math.round(q*100)/100});any=true}
  if(any){out.colors++;if(cti>=0){const c=num(r[cti]);if(c>0)out.ctn[code+"|"+cl]=c}}}
 out.sizes=zc.map(j=>String(H[j]).trim());out.ok=out.lines.length>0;return out;
}
/* (v256) 📋 البيان بالطول: سطر لكل مقاس (الكود · اللون · المقاس · الكمية بالحبة · الكمية بالكرتون · ملاحظات)، وخانتا الكود واللون مدموجتان لأسفل
   (بيان الشال الشتوي). يُعرف بصف عناوين فيه «المقاس» و«الكمية» معاً (البيان بالعرض لا عمود «مقاس» فيه، فلا يختلطان). نفس شكل ناتج parseStatement */
export function parseList(text){
 const rows=String(text||"").split(/\r?\n/).map(r=>r.split("\t").map(x=>arDig(String(x)).trim())).filter(r=>r.some(Boolean)),out={ok:false,lines:[],sizes:[],colors:0,ctn:{},title:"",notes:{},tall:true};
 const kw=(x,re)=>re.test(normAr(x)),isCode=x=>kw(x,/^(الكود|كود|code|item code|الموديل|موديل|model|item|الصنف)$/i),isCol=x=>kw(x,/^(اللون|لون|color|colour|الالوان)$/i),isSz=x=>kw(x,/^(المقاس|مقاس|المقاسات|size|sizes)$/i);
 const isCtn=x=>kw(x,/كا?رتون|carton|ctn/i),isPcs=x=>kw(x,/حب|قطع|pcs|pieces?|units?/i),isQty=x=>kw(x,/كميه|كمية|العدد|qty|quantity/i);
 let hi=-1;for(let i=0;i<rows.length&&i<12;i++){const r=rows[i];if(r.some(isCode)&&r.some(isSz)&&r.some(x=>isQty(x)||isPcs(x))){hi=i;break}}
 if(hi<0)return out;const H=rows[hi],ci=H.findIndex(isCode),li=H.findIndex(isCol),zi=H.findIndex(isSz),cti=H.findIndex(isCtn),nti=H.findIndex(x=>kw(x,/ملاحظ|note|remark/i));
 // عمود الكمية: «بالحبة» أولاً، وإلا أول عمود كمية ليس كرتوناً (لا نأخذ الكراتين ككمية)
 let qi=H.findIndex(x=>isPcs(x)&&!isCtn(x));if(qi<0)qi=H.findIndex(x=>isQty(x)&&!isCtn(x));if(qi<0)return out;
 for(let i=0;i<hi;i++){const f=rows[i].filter(Boolean);if(f.length===1&&!out.title)out.title=f[0].slice(0,200)}
 let lc="",ll="";const at=new Map(),seenC=new Set(),zs=[];
 for(let i=hi+1;i<rows.length;i++){const r=rows[i];
  if(r.some(x=>kw(x,/^(الاجمالي|الاجمالى|اجمالي|المجموع|total|grand total)$/i)))continue;
  let code=String(r[ci]||"").trim();const own=!!code;if(!code)code=lc;// خانة الكود مدموجة: تأخذ الكود الذي فوقها
  let cl=li>=0?String(r[li]||"").trim():"";if(!cl&&!own)cl=ll;// اللون كذلك، ما دام الكود نفسه (كود جديد بلا لون = بلا لون)
  const q=num(r[qi]);if(!code||!/[0-9A-Za-z]/.test(code)||!(q>0))continue;lc=code;ll=cl;
  const z=zi>=0?String(r[zi]||"").trim().slice(0,20):"";if(z&&zs.indexOf(z)<0)zs.push(z);
  if(nti>=0){const nt=String(r[nti]||"").trim();if(nt&&!out.notes[code])out.notes[code]=nt.slice(0,100)}
  const cn=cti>=0?num(r[cti]):0;// (v265) كراتين هذا السطر (كرتون المقاس الواحد): للتوزيع بالكرتون
  const k=code+"\u0001"+cl+"\u0001"+z,x=at.get(k);if(x){x.q=Math.round((x.q+q)*100)/100;if(cn>0)x.cn=Math.round(((x.cn||0)+cn)*100)/100}else{const o={c:code.slice(0,40),cl:cl.slice(0,40),z,q:Math.round(q*100)/100};if(cn>0)o.cn=Math.round(cn*100)/100;at.set(k,o);out.lines.push(o)}
  const ck=code+"|"+cl;if(!seenC.has(ck)){seenC.add(ck);out.colors++}
  if(cn>0)out.ctn[ck]=(out.ctn[ck]||0)+cn}
 out.sizes=zs;out.ok=out.lines.length>0;return out;
}
/* (v265) 📦 التوزيع بالكرتون (محمد: «بيحسب للفرع بالحبة بس… لو في كرتون 12 بيحسبه تقريباً 13»): البيان فيه عدد الكراتين، والكرتون مشكَّل مقاسات
   (مثلاً 2+3+3+2+1+1 = 12 حبة). «مجموعة كرتون» = سطور بالحبة لها نفس الكرتون: (1) البيان بالعرض: كل (كود، لون) وكراتينه من عمود «الكمية بالكرتون» (ctn)،
   (2) البيان بالطول: كل سطر له كراتينه (cn) = كرتون مقاس واحد. a = حبات المقاس في الكرتون الواحد = الكمية ÷ الكراتين، ولازم تطلع عدداً صحيحاً لكل مقاس،
   وإلا المجموعة تتوزّع بالحبة (والسبب يظهر). الناتج: [{k, c, cl, n (الكراتين), pc (حبات الكرتون), items:[{i (رقم السطر), z, a}], ok, why}] */
export function cartonGroups(lines,ctn){
 ctn=ctn||{};const G=[],M=new Map(),isInt=v=>Math.abs(v-Math.round(v))<1e-6;
 (lines||[]).forEach((l,i)=>{if(!l||l.md!=="p"||!String(l.c||"").trim()||!(N(l.ct)>0))return;const c=String(l.c).trim(),cl=String(l.cl||"").trim();
  if(N(l.cn)>0){G.push({k:"s"+i,c,cl,n:N(l.cn),items:[{i,z:String(l.z||"").trim(),q:N(l.ct)}]});return}
  const k=c+"|"+cl,n=N(ctn[k]);if(!(n>0))return;let g=M.get(k);if(!g){g={k:"w"+i,c,cl,n,items:[]};M.set(k,g);G.push(g)}g.items.push({i,z:String(l.z||"").trim(),q:N(l.ct)})});
 for(const g of G){g.ok=isInt(g.n)&&g.n>=1;g.why=g.ok?"":"عدد الكراتين ليس رقماً صحيحاً";let pc=0;
  for(const it of g.items){it.a=it.q/g.n;if(!isInt(it.a)&&g.ok){g.ok=false;g.why="كمية المقاس "+(it.z||"—")+" ("+fq(it.q)+") لا تنقسم على "+fq(g.n)+" كرتون"}it.a=Math.round(it.a*1e6)/1e6;pc+=it.a}
  g.pc=Math.round(pc*1e6)/1e6}
 return G;
}
let DWK={rows:[],cols:[]},DWC=new Map(),BRX=null;// خريطة خانات البيان، كاش أوزان الفروع، وتصدير «بيان الفرع»
const dPcs=l=>{const ct=Math.max(0,N(l.ct)),pk=Math.max(0,N(l.pk));return pk>0?ct*pk:ct};
// صفوف (كود، لون) وأعمدة المقاسات من سطور «بالحبة»
function dWideMap(S){const RK=[],RM=new Map(),ZS=[];S.lines.forEach((l,i)=>{if(l.md!=="p"||!String(l.c||"").trim())return;const k=String(l.c).trim()+"\u0001"+String(l.cl||"").trim();let r=RM.get(k);if(!r){r={c:String(l.c).trim(),cl:String(l.cl||"").trim(),m:{}};RM.set(k,r);RK.push(r)}const z=String(l.z||"").trim();if(ZS.indexOf(z)<0)ZS.push(z);if(!r.m[z])r.m[z]={i,l}});
 ZS.sort((a,b)=>zk(a)-zk(b)||(a<b?-1:a>b?1:0));return {rows:RK,cols:ZS}}
function dWideTable(S){
 const M=dWideMap(S);DWK=M;const ctn=S.ctn||{},hasC=M.rows.some(r=>N(ctn[r.c+"|"+r.cl])>0),colT=M.cols.map(()=>0);let gt=0,gc=0;
 const body=M.rows.map((r,ri)=>{let t=0;const tds=M.cols.map((z,zi)=>{const x=r.m[z];if(x){const v=dPcs(x.l);t+=v;colT[zi]+=v;return '<td><input type="number" min="0" step="1" class="sm" data-dl="'+x.i+'|ct" id="dl'+x.i+'ct" value="'+E(x.l.ct==null?"":x.l.ct)+'" aria-label="'+E(z)+'"></td>'}
   return '<td><input type="number" min="0" step="1" class="sm" data-dw="'+ri+"|"+zi+'" id="dw'+ri+"_"+zi+'" value="" placeholder="·" aria-label="'+E(z)+'"></td>'}).join("");gt+=t;const c=N(ctn[r.c+"|"+r.cl]);gc+=c;
  return '<tr><td class="c" data-notr dir="ltr"><b>'+E(r.c)+'</b>'+nmS(r.c)+'</td><td data-notr dir="ltr">'+E(r.cl||"—")+"</td>"+tds+'<td class="n t"><b>'+fq(t)+"</b></td>"+(hasC?'<td class="n">'+(c?fq(c):"")+"</td>":"")+"</tr>"}).join("");
 return '<div class="tw"><table class="stk-t stk-dw"><thead><tr><th>الكود</th><th>اللون</th>'+M.cols.map(z=>'<th class="n" data-notr dir="ltr">'+E(z||"—")+"</th>").join("")+'<th class="n">الكمية بالحبة</th>'+(hasC?'<th class="n">الكمية بالكرتون</th>':"")+"</tr></thead><tbody>"+body+'<tr class="tot"><td colspan="2">الإجمالي</td>'+colT.map(v=>'<td class="n">'+fq(v)+"</td>").join("")+'<td class="n"><b>'+fq(gt)+"</b></td>"+(hasC?'<td class="n"><b>'+fq(gc)+"</b></td>":"")+"</tr></tbody></table></div>";
}
// «بيان الفرع»: ما يأخذه فرع واحد (أو المستودع، أو الحاوية كلها) بنفس شكل البيان، بالحبة
function dBranchCard(live,cols){
 const pl=[];for(const x of live){// (v265) مجموعة الكرتون تتفك لمقاساتها (كل مقاس = الكراتين × حباته في الكرتون)
  if(x.r.sizes){for(const s of x.r.sizes){if(!String(s.z||"").trim())continue;const vals={};for(const c of cols)vals[c.c]=N(x.r.vals[c.c])*s.a;pl.push({l:{c:x.l.c,cl:x.l.cl,z:s.z,md:"p"},r:{total:x.r.total*s.a,wh:x.r.wh*s.a,vals,pc:1}})}continue}
  if(x.l.md==="p"&&String(x.l.z||"").trim()!=="")pl.push(x)}
 if(!pl.length){BRX=null;return ""}
 const opts=cols.map(c=>[c.c,c.nm+(c.route?" ("+c.route+")":"")]).concat([["__wh","المستودع (الباقي)"],["__all","الحاوية كلها"]]);let cur=UI.dbr||"";if(!opts.some(o=>o[0]===cur))cur=opts[0][0];
 const val=x=>cur==="__all"?x.r.total*x.r.pc:cur==="__wh"?x.r.wh*x.r.pc:N(x.r.vals[cur])*x.r.pc,RK=[],RM=new Map(),ZS=[];
 pl.forEach(x=>{const k=x.l.c+"\u0001"+(x.l.cl||"");let r=RM.get(k);if(!r){r={c:String(x.l.c),cl:String(x.l.cl||""),m:{}};RM.set(k,r);RK.push(r)}const z=String(x.l.z).trim();if(ZS.indexOf(z)<0)ZS.push(z);r.m[z]=(r.m[z]||0)+val(x)});ZS.sort((a,b)=>zk(a)-zk(b)||(a<b?-1:1));
 const rows=RK.filter(r=>cur==="__all"||ZS.some(z=>N(r.m[z])!==0)),colT=ZS.map(()=>0);let gt=0;const name=(opts.find(o=>o[0]===cur)||["",""])[1];
 const body=rows.map(r=>{let t=0;const tds=ZS.map((z,zi)=>{const v=N(r.m[z]);t+=v;colT[zi]+=v;return '<td class="n'+(v<0?" z":"")+'">'+(v?fq(v):"·")+"</td>"}).join("");gt+=t;return '<tr><td class="c" data-notr dir="ltr"><b>'+E(r.c)+'</b>'+nmS(r.c)+'</td><td data-notr dir="ltr">'+E(r.cl||"—")+"</td>"+tds+'<td class="n t"><b>'+fq(t)+"</b></td></tr>"}).join("");
 BRX={name:"بيان-"+name,head:["الكود","اللون"].concat(ZS).concat(["الكمية بالحبة"]),rows:()=>rows.map(r=>[r.c,r.cl].concat(ZS.map(z=>N(r.m[z])||"")).concat([ZS.reduce((a,z)=>a+N(r.m[z]),0)])).concat([["الإجمالي",""].concat(colT).concat([gt])]),prn:{ttl:"بيان توزيع الحاوية",sub:name}};
 return '<div class="stk-card" style="margin:12px 0 0"><h3>📄 بيان كل فرع (بنفس شكل بيان الحاوية)</h3><div class="stk-bar stk-pvb"><label>الفرع<select data-dbr="1" id="stk-dbr">'+opts.map(o=>'<option value="'+E(o[0])+'"'+(o[0]===cur?" selected":"")+' data-notr>'+E(o[1])+"</option>").join("")+'</select></label><span class="sp"></span><button class="bt" type="button" data-sk="prnb">🖨 اطبع بيان الفرع</button><button class="bt" type="button" data-sk="xlsb">⬇️ إكسل</button></div>'
  +(rows.length?'<div class="tw"><table class="stk-t stk-dw"><thead><tr><th>الكود</th><th>اللون</th>'+ZS.map(z=>'<th class="n" data-notr dir="ltr">'+E(z)+"</th>").join("")+'<th class="n">الكمية بالحبة</th></tr></thead><tbody>'+body+'<tr class="tot"><td colspan="2">الإجمالي</td>'+colT.map(v=>'<td class="n">'+fq(v)+"</td>").join("")+'<td class="n"><b>'+fq(gt)+"</b></td></tr></tbody></table></div>":'<p class="stk-src">لا نصيب لهذا الفرع في التوزيع الحالي.</p>')+"</div>";
}
function dCols(){
 const R=dLoad().rules,ship=X&&X.ship?X.ship()||{}:{},whC=cd(CFG.wh),byC=new Map(),ex=new Set((CFG.ex||[]).map(cd));DATA.st.forEach((s,ti)=>{const m=/^(\d{3})-/.exec(s);if(m)byC.set(m[1],ti)});
 let list=X&&X.branches?X.branches().slice():[];if(!list.length)list=[...byC.keys()];list=list.filter((c,i)=>c!==whC&&!ex.has(c)&&list.indexOf(c)===i);
 let onC="";byC.forEach((ti,c)=>{if(!onC&&/online/i.test(DATA.st[ti]))onC=c});if(!onC)onC="015";
 const cols=list.map(c=>({c,ti:byC.has(c)?byC.get(c):-1,nm:ALIAS[c]?ALIAS[c][0].replace(/ه$/,"ة"):(byC.has(c)?DATA.st[byC.get(c)].slice(4):c),route:String(ship[c]||"").slice(0,40),on:c===onC,lv:R.lv[c]===undefined?1:Math.max(0,N(R.lv[c]))}));
 return cols.sort((p,r)=>(p.on?0:1)-(r.on?0:1)||(p.route?1:0)-(r.route?1:0)||(p.route<r.route?-1:p.route>r.route?1:0)||(p.c<r.c?-1:1));
}
// توزيع سطر: الكمية بوحدة السطر (كرتون، أو حبة = كراتين × حبات الكرتون)، ثم تعديلات اليد فوق المحسوب، والمستودع = الباقي
function dLine(i,l,cols,P){
 const R=DS.rules,md=l.md==="p"?"p":"c",ct=Math.max(0,N(l.ct)),pk=Math.max(0,N(l.pk)),total=md==="c"?ct:(pk>0?ct*pk:ct),step=md==="c"?(N(R.cs)>0?N(R.cs):1):(N(R.ps)>0?N(R.ps):1);
 const wk=[l.c,l.ref,R.mode,P?P.from+"~"+P.to:""].join("|");let W=R.mode==="eq"?{m:new Map(),src:"eq"}:DWC.get(wk);if(!W){W=distWeights(DATA,CFG,{code:l.c,ref:l.ref,period:P,mode:R.mode});DWC.set(wk,W)}const bc=cols.filter(c=>!c.on),on=cols.find(c=>c.on);
 // فرع غير مستبعد بلا مبيعات (فرع جديد مثلاً): وزن ضئيل، فيأخذ «أقل نصيب» فقط ولا يُنسى
 let brs=bc.map(c=>({id:c.c,w:(R.mode==="eq"?1:Math.max(0.0001,c.ti>=0?W.m.get(c.ti)||0:0))*c.lv})),src=W.src;if(!brs.some(b=>b.w>0)){brs=bc.map(c=>({id:c.c,w:c.lv}));src="eq"}
 const A=distribute(total,step,brs,{on:R.on,wh:R.wh,min:md==="c"?R.cmin:R.pmin,max:md==="c"?R.cmax:R.pmax,hasOnline:!!on&&on.lv>0}),vals={};let sum=0,ovn=0;
 for(const c of cols){let v=c.on?A.on:(A.a[c.c]||0);const k=i+"|"+c.c;if(DS.ov[k]!==undefined&&DS.ov[k]!==null&&DS.ov[k]!==""){v=Math.max(0,N(DS.ov[k]));ovn++}vals[c.c]=v;sum+=v}
 return {total,step,md,pk,vals,wh:Math.round((total-sum)*1e6)/1e6,src,ovn,pc:md==="c"?(pk>0?pk:1):1};
}
// (v265) توزيع مجموعة كرتون: الكراتين كاملة (أو أنصاف لو كل مقاس عدده زوجي) بنفس أوزان الفروع ومستوياتها وأقل/أقصى نصيب «بالكرتون»،
// ثم نصيب الفرع من كل مقاس = كراتينه × حبات المقاس في الكرتون. sizes = [{z, a}] للطلبات وبيان الفرع
function dGroup(g,cols,P){
 const R=DS.rules,l0=DS.lines[g.items[0].i]||{},half=N(R.cs)===0.5&&g.items.every(it=>Math.abs(it.a/2-Math.round(it.a/2))<1e-6),step=half?0.5:1;
 const ref=String(l0.ref||"").trim(),wk=[g.c,ref,R.mode,P?P.from+"~"+P.to:""].join("|");let W=R.mode==="eq"?{m:new Map(),src:"eq"}:DWC.get(wk);if(!W){W=distWeights(DATA,CFG,{code:g.c,ref,period:P,mode:R.mode});DWC.set(wk,W)}
 const bc=cols.filter(c=>!c.on),on=cols.find(c=>c.on);
 let brs=bc.map(c=>({id:c.c,w:(R.mode==="eq"?1:Math.max(0.0001,c.ti>=0?W.m.get(c.ti)||0:0))*c.lv})),src=W.src;if(!brs.some(b=>b.w>0)){brs=bc.map(c=>({id:c.c,w:c.lv}));src="eq"}
 const A=distribute(g.n,step,brs,{on:R.on,wh:R.wh,min:R.cmin,max:R.cmax,hasOnline:!!on&&on.lv>0}),vals={},xi="g"+g.items[0].i;let sum=0,ovn=0;
 for(const c of cols){let v=c.on?A.on:(A.a[c.c]||0);const k=xi+"|"+c.c;if(DS.ov[k]!==undefined&&DS.ov[k]!==null&&DS.ov[k]!==""){v=Math.max(0,N(DS.ov[k]));ovn++}vals[c.c]=v;sum+=v}
 return {total:g.n,step,md:"c",pk:g.pc,vals,wh:Math.round((g.n-sum)*1e6)/1e6,src,ovn,pc:g.pc,sizes:g.items.map(it=>({z:it.z,a:it.a})),grp:1};
}
function vDist(){
 const S=dLoad(),R=S.rules,P=period(),cols=dCols(),on=cols.find(c=>c.on),br=cols.filter(c=>!c.on);DWC=new Map();
 const nP=S.lines.filter(l=>l.md==="p"&&String(l.c||"").trim()).length,wide=UI.dvw!=="l"&&nP>0,nC=S.lines.filter(l=>l.md!=="p"&&String(l.c||"").trim()).length;
 const seg=nP?'<div class="stk-seg" role="tablist" style="margin:0 0 10px"><button type="button" data-sk="dvw" data-v="w" class="'+(wide?"on":"")+'">بيان (المقاسات أعمدة)</button><button type="button" data-sk="dvw" data-v="l" class="'+(wide?"":"on")+'">سطور (سطر لكل مقاس)</button></div>':"";
 const wideT=wide?dWideTable(S)+(nC?'<p class="stk-src" style="margin:8px 0 0">'+fq(nC)+" سطر يُوزَّع بالكرتون لا يظهر في البيان: افتح «سطور» لتراه.</p>":""):"";
 const li=(i,f,v,ex)=>`<input ${ex||'type="text"'} data-dl="${i}|${f}" id="dl${i}${f}" value="${E(v==null?"":v)}">`;
 const inp=`<div class="stk-card" style="margin:0 0 12px"><h3>📦 أصناف الحاوية</h3><p>الصق بيان الحاوية من إكسل كما هو (صف لكل كود ولون، وعمود لكل مقاس، بالحبة) من زر «📋 لصق من إكسل»، أو اكتب الخانات هنا. وللتوزيع بالكرتون افتح «سطور». «مثل كود» اختياري: كود قديم مشابه تُؤخذ مبيعاته وزناً للفروع (مفيد لصنف جديد لم يُبع بعد).</p>${seg}${wideT}
 <div class="tw"${wide?' style="display:none"':""}><table class="stk-t stk-dl"><thead><tr><th class="n">#</th><th>الكود</th><th>اللون</th><th>المقاس</th><th class="n">الكراتين</th><th class="n">حبات الكرتون</th><th>يُوزَّع</th><th>مثل كود</th><th></th></tr></thead><tbody>${S.lines.map((l,i)=>`<tr><td class="n rk">${i+1}</td><td>${li(i,"c",l.c,'type="text" list="stk-codes" dir="ltr" autocomplete="off"')}</td><td>${li(i,"cl",l.cl,'type="text" dir="ltr"')}</td><td>${li(i,"z",l.z,'type="text" dir="ltr" class="sm"')}</td><td>${li(i,"ct",l.ct,'type="number" min="0" step="any" class="sm"')}</td><td>${li(i,"pk",l.pk,'type="number" min="0" step="1" class="sm"')}</td><td><select data-dl="${i}|md" id="dl${i}md"><option value="c"${l.md!=="p"?" selected":""}>بالكرتون</option><option value="p"${l.md==="p"?" selected":""}>بالحبة</option></select></td><td>${li(i,"ref",l.ref,'type="text" list="stk-codes" dir="ltr" autocomplete="off" placeholder="اختياري"')}</td><td><button class="bt s" type="button" data-sk="ddel" data-i="${i}" aria-label="حذف السطر" title="حذف السطر">✕</button></td></tr>`).join("")}</tbody></table></div>
 <div class="stk-act" style="margin:10px 0 0"><button class="bt" type="button" data-sk="dadd">＋ سطر</button><button class="bt" type="button" data-sk="dpaste">📋 لصق من إكسل</button><button class="bt" type="button" data-sk="dro">⚙ قواعد التوزيع</button>${S.lines.some(l=>l.c||l.ct)?`<button class="bt" type="button" data-sk="dclr">🗑 مسح الكل</button>`:""}</div>
 ${UI.dp?`<div style="margin-top:10px"><textarea id="stk-dpt" rows="7" dir="ltr" placeholder="الكود	اللون	40	41	42	43	44	45	46	الكمية بالحبة	الكمية بالكرتون" style="width:100%"></textarea><p class="stk-src" style="margin:4px 0 8px">حدِّد البيان في إكسل <b>مع صف العناوين</b> (الكود، اللون، المقاسات) وانسخه والصقه هنا: تُقرأ كل خانة مقاس كميةً بالحبة، وعمودا الإجمالي يُتجاهلان. والشكل القديم (كل صف: الكود، اللون، المقاس، الكراتين، حبات الكرتون) ما زال مقبولاً. تُضاف بعد الأصناف الحالية.</p><button class="bt p" type="button" data-sk="dpok">أضف الصفوف</button></div>`:""}</div><datalist id="stk-codes">${[...DATA.code.keys()].sort().slice(0,3000).map(c=>`<option value="${E(c)}">`).join("")}</datalist>`;
 const num=(k,lab,ph,ex)=>`<label>${lab}<input type="number" min="0" step="any" data-dr="${k}" id="dr-${k}" value="${E(R[k])}" placeholder="${ph||""}" ${ex||""}></label>`;
 const routes=[];for(const c of br){const r=c.route||"";if(!routes.length||routes[routes.length-1].r!==r)routes.push({r,l:[]});routes[routes.length-1].l.push(c)}
 const rules=UI.dro?`<div class="stk-card" style="margin:0 0 12px"><h3>⚙ قواعد التوزيع</h3><p>تُحفظ على هذا الجهاز. تغيير أي قاعدة يعيد الحساب ويلغي تعديلات اليد.</p>
 <div class="stk-bar stk-pvb">${num("on","نصيب الأونلاين %")}${num("wh","يبقى في المستودع %")}<label>وزن الفروع حسب<select data-dr="mode" id="dr-mode">${[["smart","مبيعات الكود (ذكي)"],["all","مبيعات الفرع كلها"],["eq","بالتساوي (المستوى فقط)"]].map(x=>`<option value="${x[0]}"${R.mode===x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></label>${perSel()}</div>
 <div class="stk-bar stk-pvb"><b class="stk-undt">التوزيع بالكرتون</b><label>أصغر وحدة<select data-dr="cs" id="dr-cs">${[[1,"كرتون"],[0.5,"نصف كرتون"]].map(x=>`<option value="${x[0]}"${N(R.cs)===x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></label>${num("cmin","أقل نصيب للفرع (كرتون)")}${num("cmax","أقصى نصيب للفرع (كرتون)","بلا حد")}</div>
 <div class="stk-bar stk-pvb"><b class="stk-undt">التوزيع بالحبة</b>${num("ps","التقريب لأقرب (حبة)")}${num("pmin","أقل نصيب للفرع (حبة)")}${num("pmax","أقصى نصيب للفرع (حبة)","بلا حد")}</div>
 <h3 style="margin:10px 0 4px;font-size:15px">مستوى كل فرع</h3><p>يضرب وزن الفرع: «ضعف» يأخذ ضعف نصيبه، و«مستبعد» لا يأخذ شيئاً.</p>
 ${on?`<div class="stk-lvg"><b>الأونلاين</b><label><span data-notr>${E(on.nm)}</span><select data-dv="${E(on.c)}" id="dv-${E(on.c)}"><option value="1"${on.lv>0?" selected":""}>يأخذ نسبته</option><option value="0"${on.lv<=0?" selected":""}>مستبعد</option></select></label></div>`:""}
 ${routes.map(g=>`<div class="stk-lvg"><b${g.r?" data-notr":""}>${g.r?E(g.r):"الرياض"}</b>${g.l.map(c=>`<label><span data-notr>${E(c.nm)}</span><select data-dv="${E(c.c)}" id="dv-${E(c.c)}">${DLV.map(x=>`<option value="${x[0]}"${c.lv===x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></label>`).join("")}</div>`).join("")}
 <div class="stk-act" style="margin:10px 0 0"><button class="bt" type="button" data-sk="ddef">↺ القواعد الافتراضية</button></div></div>`:"";
 // (v265) بالكرتون (الافتراضي لو البيان فيه كراتين) أو بالحبة. بالكرتون: صف لكل (كود، لون) بكراتينه، والسطور اللي مالهاش كرتون صالح تفضل بالحبة
 const GR=cartonGroups(S.lines,S.ctn),okG=GR.filter(g=>g.ok),badG=GR.filter(g=>!g.ok),unit=R.unit==="p"||!okG.length?"p":"c",gAt=new Map(),cov=new Set();
 if(unit==="c")okG.forEach(g=>{gAt.set(g.items[0].i,g);g.items.forEach(it=>cov.add(it.i))});
 const zr=g=>{const z=g.items.map(it=>it.z).filter(Boolean);return z.length>1?z[0]+"–"+z[z.length-1]:z[0]||""};
 const live=[];S.lines.forEach((l,i)=>{if(!String(l.c||"").trim()||!(N(l.ct)>0))return;
  if(cov.has(i)){const g=gAt.get(i);if(g)live.push({i:"g"+i,l:{c:g.c,cl:g.cl,z:zr(g),ct:g.n,md:"c",ref:l.ref},r:dGroup(g,cols,P)});return}
  live.push({i,l,r:dLine(i,l,cols,P)})});
 const useg=GR.length?`<div class="stk-card" style="margin:0 0 12px"><h3>📦 طريقة التوزيع على الفروع</h3><div class="stk-seg" role="tablist" style="margin:0 0 8px"><button type="button" data-sk="dunit" data-v="c" class="${unit==="c"?"on":""}"${okG.length?"":" disabled"}>بالكرتون</button><button type="button" data-sk="dunit" data-v="p" class="${unit==="p"?"on":""}">بالحبة</button></div>
  <p class="stk-src" style="margin:0">${unit==="c"?`كل فرع يأخذ <b>كراتين كاملة</b>${N(R.cs)===0.5?" (أو نصف كرتون إذا سمحت التشكيلة)":""}، ومقاسات الفرع = كراتينه × تشكيلة الكرتون (${fq(okG.length)} ${okG.length===1?"لون":"ألوان"} بالكرتون). أقل وأقصى نصيب من «التوزيع بالكرتون» في القواعد.`:`كل مقاس يُوزَّع وحده بالحبة، فنصيب الفرع قد لا يساوي كراتين كاملة (مثلاً 13 حبة بدل كرتون 12).${okG.length?" اختر «بالكرتون» ليأخذ كل فرع كراتين كاملة.":""}`}</p>
  ${badG.length?`<div class="stk-rep w" style="margin:8px 0 0">⚠️ ${fq(badG.length)} ${badG.length===1?"لون يتوزّع":"ألوان تتوزّع"} بالحبة لأن التشكيلة لا تنقسم على الكراتين: ${badG.slice(0,4).map(g=>`<span data-notr dir="ltr">${E(g.c+" "+g.cl)}</span> (${E(g.why)})`).join("، ")}${badG.length>4?"…":""}</div>`:""}</div>`:"";
 if(!live.length){LASTX=null;return inp+rules+em("اكتب أصناف الحاوية في الأعلى (الكود وعدد الكراتين على الأقل) ليظهر التوزيع.<br>الأونلاين يأخذ "+fq(R.on)+"% من كل كمية، و"+fq(R.wh)+"% تبقى في المستودع، والباقي على الفروع حسب مبيعاتها. غيّر ذلك من «⚙ قواعد التوزيع».")}
 let tP=0,oP=0,bP=0,wP=0,ovn=0,neg=0;const colP={};for(const x of live){const r=x.r;tP+=r.total*r.pc;wP+=r.wh*r.pc;ovn+=r.ovn;if(r.wh<-1e-9)neg++;for(const c of cols){const p=r.vals[c.c]*r.pc;colP[c.c]=(colP[c.c]||0)+p;if(c.on)oP+=p;else bP+=p}}
 const SRC={ref:"وزن الفروع: مبيعات الكود المشابه",code:"وزن الفروع: مبيعات الكود نفسه",all:"وزن الفروع: مبيعات الفرع كلها",eq:"وزن الفروع: بالتساوي"};
 LASTX={name:"توزيع-حاوية",head:["الكود","اللون","المقاس","الكمية بالكرتون","الكمية بالحبة"].concat(cols.map(c=>c.nm+(c.route?" ("+c.route+")":""))).concat(["المستودع","ملاحظات"]),rows:()=>live.map(x=>{const l=x.l,r=x.r;return [l.c,l.cl,l.z,l.ct,r.total*r.pc].concat(cols.map(c=>r.vals[c.c])).concat([r.wh,r.md==="c"?"التوزيع بالكرتون":"التوزيع بالحبة"])}).concat([["الإجمالي بالحبة","","","",tP].concat(cols.map(c=>colP[c.c]||0)).concat([wP,""])])};
 const T=[tile(fq(tP),"قطعة في الحاوية","k"),tile(fq(oP),"للأونلاين ("+pct(tP?oP/tP:0)+")"),tile(fq(bP),"للفروع ("+pct(tP?bP/tP:0)+")","k"),tile(fq(wP),"تبقى في المستودع ("+pct(tP?wP/tP:0)+")",wP<0?"bad":"")];
 const cell=(x,c)=>{const k=x.i+"|"+c.c,ov=S.ov[k]!==undefined&&S.ov[k]!==null&&S.ov[k]!=="",v=x.r.vals[c.c];return `<td class="${c.on?"on":""}${ov?" ov":""}"><input type="number" min="0" step="any" class="dgi" data-dx="${k}" id="dx${x.i}_${c.c}" value="${v?fq(v).replace(/,/g,""):ov?"0":""}" placeholder="0" aria-label="${E(c.nm)}"></td>`};
 const grid=`<div class="stk-pan stk-piv"><div class="tw"><table class="stk-t stk-mx stk-dg"><thead><tr><th class="s" rowspan="2">الصنف</th><th rowspan="2">الكمية</th>${on?`<th rowspan="2" class="on" data-notr>${E(on.nm)}</th>`:""}${routes.map(g=>`<th colspan="${g.l.length}" class="rt"${g.r?" data-notr":""}>${g.r?E(g.r):"الرياض"}</th>`).join("")}<th rowspan="2">المستودع</th></tr><tr>${br.map(c=>`<th data-notr${c.lv<=0?' class="off"':""}>${E(c.nm)}</th>`).join("")}</tr></thead><tbody>
 ${live.map(x=>{const l=x.l,r=x.r;return `<tr><td class="s"><b data-notr dir="ltr">${E(l.c)}</b>${nmS(l.c)}<i data-notr>${E([l.cl,l.z].filter(Boolean).join(" · ")||"—")}</i><i>${SRC[r.src]||""}${r.src==="ref"?` <span data-notr dir="ltr">${E(l.ref)}</span>`:""}</i></td><td class="t"><b>${fq(r.total)}</b><i>${r.md==="c"?"كرتون":"حبة"}${r.md==="c"&&r.pk?" · "+fq(r.total*r.pk)+" حبة":""}</i></td>${on?cell(x,on):""}${br.map(c=>cell(x,c)).join("")}<td class="wh${r.wh<-1e-9?" need":""}"><b>${fq(r.wh)}</b></td></tr>`}).join("")}
 <tr class="tot"><td class="s">الإجمالي بالحبة</td><td>${fq(tP)}</td>${on?`<td>${fq(colP[on.c]||0)}</td>`:""}${br.map(c=>`<td>${fq(colP[c.c]||0)}</td>`).join("")}<td>${fq(wP)}</td></tr></tbody></table></div>
 <p class="stk-src" style="margin:8px 4px 0">كل خانة تُعدَّل باليد (تظهر بحد بنفسجي)، والمستودع يأخذ الباقي تلقائياً. الأرقام بوحدة السطر (كرتون أو حبة)، وسطر الإجمالي بالحبة.</p></div>`;
 return inp+rules+gapNote(P)+useg+`<div class="stk-tiles">${T.join("")}</div>${neg?`<div class="stk-rep r">⚠️ ${fq(neg)} سطر وُزِّع فيه أكثر من كميته (المستودع بالسالب). راجِع الخانات المعدَّلة باليد.</div>`:""}
 <div class="stk-act">${ovn?`<button class="bt" type="button" data-sk="dovx">↺ إلغاء تعديلات اليد (${fq(ovn)})</button>`:""}<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button>${X&&X.dispatch?`<button class="bt p" type="button" data-sk="dsn"${neg?" disabled":""}>📤 حوّل التوزيع إلى طلبات للفروع</button>`:""}</div>${X&&X.dispatch&&UI.dsn&&!neg?dSendCard(live,cols):""}${grid}`+dBranchCard(live,cols);
}
// بطاقة المراجعة قبل إنشاء الطلبات: فرعاً فرعاً، وما أُنشئ من قبل بنفس الكميات لا يُنشأ مرة أخرى
function dSendCard(live,cols){
 const S=dLoad(),sel=UI.dsel||{};DORD=distOrders(live,cols);let n=0,pcs=0;const noPk=live.some(x=>x.r.md==="c"&&!(x.r.pk>0));
 const rows=DORD.map(o=>{const s=S.sent[o.c],same=!!s&&s.h===o.h,on=same?false:sel[o.c]!==undefined?!!sel[o.c]:!s;if(on){n++;pcs+=o.pcs}
  return `<tr><td class="n"><input type="checkbox" data-dsb="${E(o.c)}" id="dsb-${E(o.c)}"${on?" checked":""}${same?" disabled":""} aria-label="${E(o.nm)}" style="width:18px;height:18px"></td><td><label for="dsb-${E(o.c)}" data-notr style="margin:0;font-weight:700">${E(o.nm)}</label></td><td class="n">${fq(o.rows.length)}</td><td class="n"><b>${fq(o.pcs)}</b></td><td>${same?`<span class="gv" style="padding:2px 10px">✅ أُنشئ <span data-notr dir="ltr">${E(s.no)}</span></span>`:s?`<span class="no">⚠️ تغيّر التوزيع بعد إنشاء <span data-notr dir="ltr">${E(s.no)}</span></span>`:"—"}</td></tr>`}).join("");
 return `<div class="stk-card" style="margin:0 0 12px;border:1.5px solid var(--acc)"><h3>📤 طلبات الفروع من هذا التوزيع</h3><p>يُنشأ لكل فرع محدَّد طلب واحد من المستودع بأصنافه (بالحبة)، ويصله إشعار، ثم يُجهَّز ويُسلَّم ويؤكد الفرع استلامه كأي طلب. الفرع الذي أُنشئ طلبه بنفس الكميات لا يُنشأ له مرة أخرى.</p>
 ${noPk?`<div class="stk-rep w">سطور توزَّع بالكرتون بلا «حبات الكرتون»: كميتها في الطلب ستكون بعدد الكراتين. اكتب حبات الكرتون لتتحوّل إلى حبات.</div>`:""}
 ${DORD.length?`<div class="tw"><table class="stk-t"><thead><tr><th></th><th>الفرع</th><th class="n">أصناف</th><th class="n">قطعة</th><th>الحالة</th></tr></thead><tbody>${rows}</tbody></table></div>
 <div class="stk-act" style="margin:12px 0 0"><button class="bt p" type="button" data-sk="dgo"${n?"":" disabled"}>📤 أنشئ ${fq(n)} طلباً (${fq(pcs)} قطعة)</button><button class="bt" type="button" data-sk="dsall" data-v="1">تحديد الكل</button><button class="bt" type="button" data-sk="dsall" data-v="0">إلغاء التحديد</button><button class="bt" type="button" data-sk="dsn">إغلاق</button></div>`:`<p>لا فرع له نصيب في هذا التوزيع.</p>`}</div>`;
}
/* (v186) 🛒 الشراء المقترح */
const cov=c=>c>=999?"999+":fmt(c);
function vBuy(){
 const P=period(),days=pDays(P),R=reorder(DATA,CFG,{period:P,days,horizon:UI.bh,alert:UI.ba,vendor:UI.vn,q:UI.q});
 const bar=focBar()+hidNote()+`<div class="stk-bar"><label>المورد<select data-sf="vn" id="stk-vn">${opt(vendors(),UI.vn,"كل الموردين")}</select></label><label>بحث بالكود<input type="search" data-sf="q" id="stk-q" value="${E(UI.q)}" placeholder="مثلاً 13016" dir="ltr"></label><label>أشتري ما يكفي (يوماً)<input type="number" min="7" max="365" data-sf="bh" id="stk-bh" value="${E(UI.bh)}"></label><label>الرصيد يكفي أقل من (يوماً)<input type="number" min="1" max="365" data-sf="ba" id="stk-ba" value="${E(UI.ba)}"></label>${perSel()}<label>الترتيب<select data-sf="bs" id="stk-bs">${[["cover","الأقرب نفاداً"],["qty","الأكبر كمية"],["sold","الأعلى مبيعاً"],["vn","المورد"]].map(x=>`<option value="${x[0]}"${UI.bs===x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></label><span class="sp"></span>${fclr("vn,q")}<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>`;
 if(!R){LASTX=null;return bar+em("هذا المورد غير موجود في ملف الكميات.")}
 const L2=R.rows.slice();if(UI.bs==="qty")L2.sort((p,r)=>r.qty-p.qty||p.cover-r.cover);else if(UI.bs==="sold")L2.sort((p,r)=>r.sold-p.sold||p.cover-r.cover);else if(UI.bs==="vn")L2.sort((p,r)=>(vnOf(p.vi)<vnOf(r.vi)?-1:vnOf(p.vi)>vnOf(r.vi)?1:0)||p.cover-r.cover);
 const L=focL(L2,c=>c.code,c=>vnOf(c.vi)),qtyL=L.reduce((s,c)=>s+c.qty,0),nv=new Set(L.map(c=>c.vi)).size,noWh=L.filter(c=>c.wh<=0).length;
 LASTX={name:"الشراء-المقترح",head:["المورد","الكود","اللون","المقاس","المبيعات","الرصيد (مستودع وفروع)","رصيد المستودع","المقترح شراؤه"],rows:()=>{const o=[];for(const c of L)for(const v of c.vars)if(v.qty>0){const x=DATA.k[v.ki];o.push([vnOf(c.vi),c.code,x[1],x[2],v.sold,v.on,v.wh,v.qty])}return o}};
 const det=c=>`<tr class="stk-dx"><td colspan="8"><table class="stk-t"><thead><tr><th>اللون</th><th class="n">المقاس</th><th class="n">المبيعات</th><th class="n">الرصيد</th><th class="n">المستودع</th><th class="n">المقترح</th></tr></thead><tbody>${c.vars.filter(v=>v.qty>0||v.on||v.sold).map(v=>{const x=DATA.k[v.ki];return `<tr><td data-notr>${E(x[1]||"—")}</td><td class="n" data-notr>${E(x[2]||"—")}</td><td class="n">${fmt(v.sold)}</td><td class="n${v.on<=0?" z":""}">${fmt(v.on)}</td><td class="n${v.wh<=0?" z":""}">${fmt(v.wh)}</td><td class="n">${v.qty?`<span class="gv" style="padding:2px 10px">${fmt(v.qty)}</span>`:"—"}</td></tr>`}).join("")}</tbody></table></td></tr>`;
 return bar+gapNote(P)+`<div class="stk-sum"><span><b>${fmt(L.length)}</b>كود يحتاج شراء</span><span><b>${fmt(qtyL)}</b>قطعة مقترحة</span><span><b>${fmt(nv)}</b>مورد</span><span><b style="color:#c4362b">${fmt(noWh)}</b>كود خلا منه المستودع</span></div>
 <p class="off" style="margin:0 4px 10px;font-size:13px">القاعدة: كود يُباع، والمستودع خالٍ منه أو رصيده كله (مستودع وفروع) يكفي أقل من ${fmt(R.AL)} يوماً بمعدل بيعه. المقترح لكل لون ومقاس = ما يكفي ${fmt(R.H)} يوماً بمعدل بيعه هو ناقصاً رصيده، فالأكثر مبيعاً يأخذ أكثر. المعدل = مبيعات ${P?"الفترة":"السنة"} ÷ ${fmt(R.days)} يوماً. <b>تقدير من البيع الماضي، راجِعه قبل الطلب.</b>${!P&&dHas()?" للأصناف الجديدة اختر «آخر 30 يوماً» ليكون المعدل أدق.":""}</p>
 ${L.length?`<div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>المورد</th><th class="n">المستودع</th><th class="n">الفروع</th><th class="n">المبيعات</th><th class="n">يكفي (يوماً)</th><th class="n">المقترح شراؤه</th><th></th></tr></thead><tbody>${L.slice(0,UI.lim).map(c=>`<tr${foCls(c)}><td class="c" data-notr><a href="#" data-sk="code" data-c="${E(c.code)}" style="color:inherit">${E(c.code)}</a>${nmS(c.code)}</td><td data-notr style="white-space:normal">${E(vnOf(c.vi)||"—")}</td><td class="n${c.wh<=0?" z":""}">${fmt(c.wh)}</td><td class="n">${fmt(c.br)}</td><td class="n">${fmt(c.sold)}</td><td class="n${c.cover<R.AL?" z":""}">${cov(c.cover)}</td><td class="n"><span class="gv" style="padding:2px 10px">${fmt(c.qty)}</span></td><td><button class="bt s" type="button" data-sk="bx" data-c="${E(c.code)}">${UI.bx===c.code?"إخفاء":"المقاسات"}</button></td></tr>${UI.bx===c.code?det(c):""}`).join("")}</tbody></table></div>${more(L.length)}</div>`:em("لا شيء يحتاج شراء بهذه الشروط 👌")}`;
}
/* (v229) 📊 «لوحة اليوم»: شاشة واحدة تقول من أين تبدأ (فروع بترتيب الأهمية، تحويلات، الأكثر والأقل مبيعاً، حالة الفروع) وتُصدَّر بنفس الشكل */
let HOMEC=null,DASH=null;
// الفترة الخاصة باللوحة (للمبيعات): هذا الشهر / آخر 30 يوماً / من أول السنة
const dimOf=ym=>new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate();
const prevYm=ym=>{let y=+ym.slice(0,4),m=+ym.slice(5,7)-1;if(m<1){m=12;y--}return y+"-"+p2(m)};
const DPER=()=>{const e=qEnd(),dp=dHas()?(UI.dp||"m"):"ytd";
 if(dp==="30"){const A={from:addDays(e,-29),to:e};return {k:"30",P:A,B:{from:addDays(e,-59),to:addDays(e,-30)},lb:"آخر 30 يوماً",bl:"الـ30 يوماً التي قبلها"}}
 if(dp==="m"){const ym=e.slice(0,7),d=+e.slice(8,10),pm=prevYm(ym);return {k:"m",P:{from:ym+"-01",to:e},B:{from:pm+"-01",to:pm+"-"+p2(Math.min(d,dimOf(pm)))},lb:"هذا الشهر",bl:"نفس الأيام من الشهر الماضي"}}
 return {k:"ytd",P:null,B:null,lb:"من أول السنة",bl:""}};
const chkKey=()=>"stk_chk_"+qEnd();
const chkLoad=()=>{try{const o=JSON.parse(localStorage.getItem(chkKey())||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}};
const chkSave=o=>{try{localStorage.setItem(chkKey(),JSON.stringify(o))}catch(e){}};
// الأكثر والأقل مبيعاً + أرقام كل فرع (دالة نقية للاختبار). الأقل مبيعاً = أكواد رصيدها (فروع + مستودع) لا يقل عن minOn
export function dashData(D,C,o){
 o=o||{};const P=o.period||null,PM=P?soldMap(D,P.from,P.to):null,wh=D.sti.get(C.wh),ex=exSet(C,D),minOn=o.minOn>0?o.minOn:30,n=o.n>0?o.n:10;
 const byC=new Map(),byB=new Map();let tot=0,whOn=0,brOn=0;
 eachCell(D,PM,null,(ki,ti,vi,on,s)=>{if(ex.has(ti))return;const c=D.k[ki][0];let a=byC.get(c);if(!a){a={code:c,vi:D.k[ki][3],sold:0,on:0,wh:0,brs:new Set()};byC.set(c,a)}
  if(ti===wh){a.wh+=on;whOn+=on}else{a.on+=on;brOn+=on;if(s>0)a.brs.add(ti);let b=byB.get(ti);if(!b){b={ti,sold:0,on:0};byB.set(ti,b)}b.sold+=s;b.on+=on}a.sold+=s;tot+=s});
 const L=[...byC.values()].map(a=>({code:a.code,vi:a.vi,sold:a.sold,on:a.on,wh:a.wh,nb:a.brs.size}));
 const top=L.filter(a=>a.sold>0).sort((p,r)=>r.sold-p.sold||(p.code<r.code?-1:1)).slice(0,n);
 const low=L.filter(a=>a.on+a.wh>=minOn).sort((p,r)=>p.sold-r.sold||(r.on+r.wh)-(p.on+p.wh)||(p.code<r.code?-1:1)).slice(0,n);
 return {top,low,tot,whOn,brOn,codes:L.length,br:[...byB.values()].sort((p,r)=>r.sold-p.sold)};
}
function dashCalc(){
 const P=period(),days=pDays(P)||1,dp=DPER(),SM=sentMap(),nd=Object.keys(DATA.d).length,key=[UI.per,UI.from,UI.to,UI.bh,UI.ba,dp.k,JSON.stringify(CFG),ENVK,nd,qEnd(),VALS,VALR.length].join("|");
 if(HOMEC&&HOMEC.D===DATA&&HOMEC.k===key)return HOMEC;
 const R=reorder(DATA,CFG,{period:P,days,horizon:UI.bh,alert:UI.ba}),PL=dayPlan(DATA,CFG,{period:P,days,isBranch:ti=>isBr(DATA.st[ti]),skip:l=>SM.has(sentKey(l))});
 const dcov=dp.P?coverage(META,dp.P):{ok:true},S=dashData(DATA,CFG,{period:dp.P,n:20});
 let need=0,give=0;for(const l of shortages(DATA,CFG,{sold:1,period:P,days})){need+=Math.max(0,N(l.need));give+=Math.max(0,N(l.give))}
 let prev=null;if(dp.B&&dcov.ok&&coverage(META,dp.B).ok&&months(dp.B.from,dp.B.to).every(ym=>!(META.d&&META.d[ym])||DATA.d[ym])){const m=soldMap(DATA,dp.B.from,dp.B.to),ex=exSet(CFG,DATA);let t=0;m.forEach((v,k)=>{if(!ex.has(k%1000))t+=v});prev=t;soldMap(DATA,dp.P.from,dp.P.to)}
 // المبيعات يوماً بيوم (من ملفات التاريخ): فترة اللوحة، أو آخر 30 يوماً لو «من أول السنة»
 let ser=null;if(dHas()){const e=qEnd(),F=dp.P||{from:addDays(e,-29),to:e},ex=exSet(CFG,DATA),m=new Map();for(let d=F.from;d<=F.to;d=addDays(d,1))m.set(d,0);
  for(const ym in DATA.d){if(ym+"-31"<F.from||ym+"-01">F.to)continue;const r=DATA.d[ym];for(let i=0;i<r.length;i+=5){if(ex.has(r[i+1]))continue;const d=ym+"-"+p2(r[i+2]);if(m.has(d))m.set(d,m.get(d)+r[i+3])}}
  const cvF=coverage(META,F);ser={F,ok:cvF.ok,d:[...m.entries()]}}
 const PR=new Map();PL.tr.forEach(b=>b.lines.forEach(l=>{const k=l.src+"|"+l.dst;let p=PR.get(k);if(!p){p={src:l.src,dst:l.dst,n:0,pcs:0,sure:0};PR.set(k,p)}p.n++;p.pcs+=l.n;if(l.sure)p.sure+=l.n}));
 const pairs=[...PR.values()].sort((p,r)=>r.pcs-p.pcs||r.sure-p.sure);
 const sellN=new Map();for(let ki=0;ki<DATA.q.length;ki++){const a=DATA.q[ki];if(!a)continue;for(let j=0;j<a.length;j+=4)if(a[j+2]>0)sellN.set(a[j],(sellN.get(a[j])||0)+1)}
 HOMEC={D:DATA,k:key,P,days,dp,dcov,R,PL,S,prev,pairs,sellN,need:new Map(PL.need.map(b=>[b.ti,b])),trb:new Map(PL.tr.map(b=>[b.ti,b])),shN:need,shG:give,ser,T:todayPlan(DATA,CFG,PL,{period:P,days,isBranch:ti=>isBr(DATA.st[ti])}),AV:availability(DATA,CFG,{isBranch:ti=>isBr(DATA.st[ti])}),RY:ryMap()};return HOMEC;
}
// ما أُنشئ له طلب بعد ملف الأرصدة: فرع ← قطع (نواقص من المستودع / تحويل إليه)
const doneMaps=()=>{const since=META&&META.q?N(META.q.at):0,n=new Map(),t=new Map();if(X.reqs&&since)for(const r of X.reqs()){if(!r||!(N(r.ts)>since))continue;let q=0;for(const w of r.rows||[])if(w&&!w.na)q+=Math.round(N(w.q))||0;if(q<=0)continue;const M=r.tr||r.fr?t:n;M.set(String(r.br),(M.get(String(r.br))||0)+q)}return {n,t}};
const lostT=b=>b.lost>=0.95?fmt(b.lost):b.lost>0?"أقل من 1":"0";
const dpct=(a,b)=>b>0?Math.round((a-b)/b*100):null;
const srtPri=R=>{const PLs=priList(CFG);return R.map((l,i)=>[l,priRank(PLs,DATA.k[l.ki][0]),i]).sort((p,q)=>(p[1]-q[1])||(p[2]-q[2])).map(x=>x[0])};
// تفاصيل فرع داخل اللوحة (كانت في «خطة اليوم»): نواقص من المستودع أو تحويلات إليه، وإنشاء الطلب منها
function hDetN(b,can){const R=srtPri(b.lines),sh=R.slice(0,80);
 return '<div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">رصيد الفرع</th><th class="n">باع</th><th class="n">في المستودع</th><th class="n">يُرسل له</th></tr></thead><tbody>'+sh.map(l=>"<tr>"+kCells(l.ki)+'<td class="n'+(l.on<=0?" z":"")+'">'+fmt(l.on)+(l.way?' <small class="off">+'+fmt(l.way)+" في الطريق</small>":"")+'</td><td class="n">'+fmt(l.sold)+'</td><td class="n">'+fmt(l.wh)+'</td><td class="n"><span class="gv" style="padding:2px 10px">'+fmt(l.give)+"</span></td></tr>").join("")+"</tbody></table></div>"+(R.length>80?'<p class="stk-src" style="margin:6px 4px 0">معروض أول 80 من '+fmt(R.length)+" صنفاً. الطلب والطباعة يشملان الكل.</p>":"")
  +'<div class="stk-act" style="margin:10px 0 0">'+(can&&X.dispatch?'<button class="bt g" type="button" data-sk="pgo" data-v="'+b.ti+'">📤 أنشئ طلب الفرع ('+fmt(Math.min(400,b.n))+" صنف · "+fmt(b.lines.slice(0,400).reduce((a,l)=>a+l.give,0))+" قطعة)</button>":"")+'<button class="bt" type="button" data-sk="prn">🖨 اطبع ورقة الفرع</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button><button class="bt" type="button" data-sk="pneed" data-v="'+E(DATA.st[b.ti])+'">اختر أصنافاً أو عدّل الكميات</button></div>'}
function hDetT(b,can){const R=b.lines,sh=R.slice(0,80),ok=R.filter(l=>isBr(DATA.st[l.src])),prs=new Set(ok.map(l=>l.src)).size;let last=-1;
 return '<div class="tw"><table class="stk-t stk-oxl"><thead><tr><th>يأخذ من فرع</th><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">رصيد المُرسِل</th><th class="n">باع المُرسِل</th><th class="n">رصيد هذا الفرع</th><th class="n">باع</th><th class="n">الكمية</th><th>الثقة</th></tr></thead><tbody>'+sh.map(l=>{const first=l.src!==last;last=l.src;return "<tr"+(first?' data-g="1"':"")+"><td>"+(first?"<b>"+sn(l.src)+"</b>":"")+"</td>"+kCells(l.ki)+'<td class="n">'+fmt(l.fon)+'</td><td class="n">'+fmt(l.fsold)+'</td><td class="n'+(l.ton<=0?" z":"")+'">'+fmt(l.ton)+'</td><td class="n">'+fmt(l.tsold)+'</td><td class="n"><span class="gv" style="padding:2px 10px">'+fmt(l.n)+"</span></td><td>"+cfB(l)+"</td></tr>"}).join("")+"</tbody></table></div>"+(R.length>80?'<p class="stk-src" style="margin:6px 4px 0">معروض أول 80 من '+fmt(R.length)+" سطراً. الأوامر والطباعة تشمل الكل.</p>":"")
  +'<div class="stk-act" style="margin:10px 0 0">'+(can&&X.transfer&&prs?'<button class="bt g" type="button" data-sk="pdst" data-v="'+b.ti+'">📤 أنشئ '+(prs===1?"أمر التحويل":fmt(prs)+" أوامر تحويل")+" لهذا الفرع ("+fmt(b.pcs)+" قطعة)</button>":"")+'<button class="bt" type="button" data-sk="prn">🖨 اطبع ورقة الفرع</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button><button class="bt" type="button" data-sk="ptr" data-v="'+E(DATA.st[b.ti])+'">عدّل الكميات في «تحويلات مقترحة»</button></div>'}
const dm=x=>(+String(x).slice(8,10))+"/"+(+String(x).slice(5,7)),RCF=2*Math.PI*52;let ANIMK="";
// حلقة تلف (SVG): p من 0 إلى 1
const ring=(p,big,sub,lb,col,go,an,tip)=>{p=Math.max(0,Math.min(1,p||0));return `<div class="stk-rg${go?" go":""}"${go?` data-sk="${go[0]}" data-t="${go[1]||""}" role="button" tabindex="0"`:""}${tip?` title="${E(tip)}"`:""}><div class="rw"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="b"/><circle cx="60" cy="60" r="52" class="f${an?" an":""}" style="stroke:${col};stroke-dasharray:${RCF.toFixed(1)};stroke-dashoffset:${(RCF*(1-p)).toFixed(1)}"/></svg><div class="v"><b data-notr dir="ltr">${big}</b><small>${sub}</small></div></div><span>${lb}</span></div>`};
/* ============ (v392) 🎯 «المطلوب اليوم» + ⭐ الأصناف المهمة + أقسام المديول الستة ============ */
// الأقسام الستة في القائمة، وكل قسم يجمع تبويباته القديمة (UI.tab ما زال معرّف التبويب، فكل المعالجات القديمة تعمل)
const SECS=[["sum","🏠","صباح الخير",["sum"],["dash","more"]],["sht","🧺","نواقص الفروع",["shn"],["plan","home","need","out"]],["dst","🔎","توزيع الأكواد",["dsb"],["bal","stl","stale"]],["trn","🔄","التحويلات المقترحة",["trp"],["tr"]],["rcv","📥","الاستلامات",["slp"],[]],["sal","💰","المبيعات",["sal"],["best","sales","val","rpt"]],["prc","🛒","المشتريات",["prc","buy","dist"],["pur"]],["my","⭐","أدواتي",["myt","al","codes"],["imp","hid"]],["crd","🔎","بطاقة الصنف",["crd"],["cod","item","brh","bst"],1],["set","⚙","الإعدادات والربط",["up","cfg"],[],1],["find","🔍","البحث",["ask"],[]]];/* 🧭 (v430) 4 خطوات اليوم + الاستلامات والمبيعات والمشتريات وأدواتي في الشريط. الصفحات المكررة خرجت من كل القوائم (تبويباتها القديمة إضافية تحت قسمها). الخانة السادسة = لا يظهر في الشريط ولا القائمة الجانبية */
const tabOk=(id,has)=>(has||id==="up")&&!(X.ro&&(id==="cfg"||id==="al"))&&!(id==="val"&&!X.sv);
const secOf=id=>{for(const s of SECS)if(s[3].indexOf(id)>=0||(s[4]&&s[4].indexOf(id)>=0))return s;return SECS[0]};
const secTabs=(s,has)=>s[3].filter(id=>tabOk(id,has));
const tabLb=id=>{const a=TABS.find(x=>x[0]===id);return a?a[1]+" "+a[2]:id};
// سعر تقريبي للقطعة في كل فرع = ريال الفرع ÷ قطعه في آخر 30 يوماً (لمن له صلاحية الريال وعنده ملفات التاريخ). null = لا يُعرض ريال
function ryMap(){
 if(!X.sv||VALS!==2||!VALR.length||!dHas())return null;const e=qEnd(),F={from:addDays(e,-29),to:e};if(!coverage(META,F).ok)return null;
 const V=valStats(VALR,F),pc=new Map(),m=soldMap(DATA,F.from,F.to),out=new Map();m.forEach((v,k)=>{const ti=k%1000;pc.set(ti,(pc.get(ti)||0)+v)});let ta=0,tp=0;
 for(const s of V.stores){let ti=DATA.sti.get(s.s);if(ti===undefined){const p=cd(s.s);DATA.st.forEach((n,i)=>{if(ti===undefined&&cd(n)===p)ti=i})}if(ti===undefined)continue;const p=pc.get(ti)||0;if(!(p>0)||!(s.a>0))continue;const r=s.a/p;if(r<1||r>5000)continue;out.set(ti,r);ta+=s.a;tp+=p}
 if(!out.size)return null;out.avg=tp>0?ta/tp:0;return out;
}
// الخسارة اليومية: بالريال لو السعر معروف، وإلا بالقطع
const tdMoney=H=>!!(H.RY&&H.RY.size);
const tdLost=(H,pcs,ry)=>tdMoney(H)?{v:fmt(ry),u:"ريال",big:ry>=0.5}:{v:pcs>=0.95?fmt(pcs):pcs>0?"<1":"0",u:"قطعة",big:pcs>0};
function tdCalc(H){
 if(H.TD)return H.TD;const T=H.T,RY=H.RY,pr=ti=>RY?(RY.get(ti)||RY.avg||0):0,c={a:0,b:0,c:0,d:0},bm=new Map();let tot=0;
 for(const b of T.br){let s=0;for(const l of b.L){if(!l.lost)continue;const v=l.lost*pr(l.ti);c[l.cat]+=v;s+=v}bm.set(b.ti,s);tot+=s}
 for(const x of T.d){x.ry=x.lost*(RY?RY.avg||0:0);c.d+=x.ry;tot+=x.ry}
 const im=new Map();for(const b of T.br)for(const l of b.L){if(!l.imp)continue;const k=DATA.k[l.ki][0];let e=im.get(k);if(!e){e={code:k,z:0,s:0,l:0};im.set(k,e)}e[l.st]++}
 for(const x of T.d)if(x.imp&&!im.has(x.code))im.set(x.code,{code:x.code,z:x.unmet,s:0,l:0,buy:1});
 H.TD={c,bm,tot,im};return H.TD;
}
const ST_LB={z:["نفد","z"],s:["سينفد قريباً","s"],l:["ناقص","l"],ok:["سليم","g"],x:["زائد لا يبيعه","x"]};
const stPill=(st,t)=>`<span class="tdy-p ${ST_LB[st][1]}">${t||ST_LB[st][0]}</span>`;
const leftT=l=>l.st==="z"?"نفد":l.st==="s"?(l.left<1?"ينفد خلال يوم":"ينفد خلال "+fmt(Math.ceil(l.left))+" "+(Math.ceil(l.left)<=10&&Math.ceil(l.left)>=3?"أيام":"يوماً")):"ناقص عن الحد";
const srcT=l=>l.cat==="a"?`📦 المستودع <small data-notr>(${fmt(l.wh)})</small>`:`${l.cat==="b"?"🔄":"⚖️"} من ${sn(l.src)} <small>(عنده <b data-notr>${fmt(l.fon)}</b>${l.rich?" تزيد عن حاجته":l.fsold>0?" وباع "+fmt(l.fsold):" لا يبيعها"})</small>`;
const star=c=>`<i class="tdy-st" title="صنف مهم" aria-label="صنف مهم">⭐</i>`;
const TQ=[["a","📦","عندك في المستودع والفرع ناقص","أرسل من المستودع"],["b","🔄","يُباع وليس في مستودعك، وموجود في فروع","حوّل بين الفروع"],["c","⚖️","المستودع لا يكفي الكل، وفرع عنده فائض","أعد التوزيع"],["d","🛒","نفد من كل مكان ويُباع","اطلب من المورد"]];
function tdLines(b,f){const L=b.L.filter(l=>lOk(l,f)),sh=L.slice(0,120),m=tdMoney(HOMEC),pr=HOMEC.RY?(HOMEC.RY.get(b.ti)||HOMEC.RY.avg||0):0;
 return `<div class="tw"><table class="stk-t tdy-t"><thead><tr><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th>لماذا</th><th class="n">رصيده</th><th class="n">يبيع يومياً</th><th>يأتي من</th><th class="n">الكمية</th>${m?`<th class="n">ريال يضيع يومياً</th>`:""}</tr></thead><tbody>${sh.map(l=>`<tr class="${l.imp?"im":""}">${kCells(l.ki).replace('<td class="c" data-notr>','<td class="c" data-notr>'+(l.imp?star():""))}<td>${stPill(l.st,leftT(l))}</td><td class="n${l.on<=0?" z":""}">${fmt(l.on)}${l.way?` <small class="off">+${fmt(l.way)} في الطريق</small>`:""}</td><td class="n" data-notr>${l.rate>=10?fmt(l.rate):(Math.round(l.rate*10)/10)}</td><td>${srcT(l)}</td><td class="n"><span class="gv" style="padding:2px 10px">${fmt(l.n)}</span></td>${m?`<td class="n" data-notr>${l.lost?fmt(l.lost*pr):""}</td>`:""}</tr>`).join("")}</tbody></table></div>${L.length>120?`<p class="stk-src" style="margin:6px 4px 0">معروض أول 120 من ${fmt(L.length)} سطراً. الطلب والطباعة يشملان الكل.</p>`:""}`}
// (v400) 🎯 أكواد أختارها: المطلوب اليوم لهذه الأكواد فقط. خاص بهذا المتصفح (localStorage)، ولا يغيّر شيئاً عند غيرك
let MYC=null;const mycGet=()=>{if(!MYC){MYC={on:0,L:[]};try{const j=JSON.parse(localStorage.getItem("stk_myc")||"null");if(j){MYC.L=impParse(j.s);MYC.on=j.on&&MYC.L.length?1:0}}catch(e){}}return MYC},mycSave=()=>{try{localStorage.setItem("stk_myc",JSON.stringify({on:MYC.on,s:MYC.L.join(",")}))}catch(e){}};
function mycH(H){const M=mycGet(),my=M.on&&M.L.length?M.L:null,fv=UI.vn?DATA.vn.indexOf(UI.vn):-2,q=String(UI.q||"").trim().toLowerCase();if(!my&&fv===-2&&!q)return H;
 const k=(my?my.join(","):"")+"|"+UI.vn+"|"+q;if(H.MY&&H.MY.k===k)return H.MY.H;let only;
 if(fv===-2&&!q)only=new Set(my);else{only=new Set();const ms=my?new Set(my):null;DATA.code.forEach((ids,code)=>{if(ms&&!ms.has(code))return;if(q&&String(code).toLowerCase().indexOf(q)<0)return;if(fv!==-2&&!ids.some(ki=>DATA.k[ki][3]===fv))return;only.add(code)})}
 const PL=planOnly(DATA,H.PL,only),br=ti=>isBr(DATA.st[ti]),F=Object.assign({},H,{PL,T:todayPlan(DATA,CFG,PL,{period:H.P,days:H.days,isBranch:br,only}),AV:availability(DATA,CFG,{isBranch:br,only}),TD:null,MY:null});H.MY={k,H:F};return F}
// (v408) فلتر المشكلة: فئة الحل (a/b/c/d) أو الحالة (z نفد الآن، s سينفد قريباً)
const lOk=(l,f)=>!f||(f==="z"||f==="s"?l.st===f:l.cat===f);
const TFL={z:["z","⛔","نفد الآن"],s:["s","⏳","سينفد قريباً"]};
// (v408) 🎯 «أكواد أختارها» في شريط الفلاتر (اللوحة وطلبات اليوم): زر يفتح اللوحة الصغيرة
function myChip(){const M=mycGet(),on=!!(M.on&&M.L.length);return on?`<span class="gz-chip gz-on"><a href="#" data-sk="myx" aria-expanded="${UI.myx?"true":"false"}">🎯 أكواد أختارها <b data-notr>${fmt(M.L.length)}</b></a><button type="button" data-sk="mycoff" aria-label="إلغاء وعرض كل الأكواد" title="إلغاء وعرض كل الأكواد">✕</button></span>`:`<button class="gz-chip" type="button" data-sk="myx" aria-expanded="${UI.myx?"true":"false"}">🎯 أكواد أختارها</button>`}
function myPanel(){const MY=mycGet(),myOn=!!(MY.on&&MY.L.length),myMiss=MY.L.filter(c=>!DATA.code.has(c)).length,myImp=impList(CFG).length;
 return `<div class="stk-card tdy-myc${myOn?" on":""}"><div class="h"><b>🎯 أكواد أختارها</b><span>${myOn?`كل الصفحات لهذه الأكواد فقط، وعددها <b data-notr>${fmt(MY.L.length)}</b>.`:"اعرض الملخّص وكل الصفحات لأكواد تحددها أنت فقط، وألغِ ذلك متى شئت."}</span><span class="sp"></span>${myOn?`<button class="bt s" type="button" data-sk="mycoff">✕ إلغاء وعرض كل الأكواد</button>`:""}<button class="bt s" type="button" data-sk="myx" aria-label="إغلاق">إغلاق</button></div>${myOn?`<div class="tdy-mycl">${MY.L.slice(0,60).map(c=>`<span class="tdy-ch ${DATA.code.has(c)?"l":"z"}"><bdi dir="ltr" data-notr>${E(c)}</bdi><button type="button" data-sk="mycx" data-c="${E(c)}" title="حذف من القائمة" aria-label="حذف من القائمة">✕</button></span>`).join("")}${MY.L.length>60?" …":""}</div>${myMiss?`<small class="z"><b data-notr>${fmt(myMiss)}</b> باللون الأحمر غير موجود في ملف الكميات.</small>`:""}`:""}<div class="tdy-add"><input type="text" id="stk-myc" dir="ltr" autocomplete="off" placeholder="13016, 41007" aria-label="الأكواد" value="${myOn?"":E(MY.L.join(", "))}"><button class="bt p" type="button" data-sk="mycgo">${myOn?"أضف للقائمة":"اعرض هذه الأكواد فقط"}</button>${myImp?`<button class="bt" type="button" data-sk="mycimp">⭐ أصنافي المهمة فقط</button>`:""}</div><small>اكتب الأكواد وافصل بينها بفاصلة أو مسافة، أو الصقها من إكسل. القائمة محفوظة على هذا الجهاز لك وحدك.</small></div>`}
function vHome(){
 const P0=homeParts(),H=mycH(dashCalc()),T=H.T,AV=H.AV,TD=tdCalc(H),can=!X.ro,m=tdMoney(H);PLN=H.PL;
 const MY=mycGet(),myOn=!!(MY.on&&MY.L.length),myMiss=MY.L.filter(c=>!DATA.code.has(c)).length,myImp=impList(CFG).length;
 if(X.sv&&VALS===0)setTimeout(()=>valLoad(),0);
 let f=UI.tc||"";if(f&&!T.cat[f]&&!TFL[f])f="";const sti=UI.st?DATA.sti.get(UI.st):undefined;const view=UI.tv==="it"||UI.tv==="way"?UI.tv:"br";
 const lostAll=tdLost(H,T.lost,TD.tot),pct=Math.round(AV.pct*100),BRn=T.br.length,done=T.br.filter(b=>{const o=P0.BR.find(x=>x.ti===b.ti);return o&&P0.bDone(o)}).length;
 // 1) الشريط العلوي
 const hero=`<div class="stk-card tdy-done"><div class="h"><b>📤 طلبات اليوم</b><span>إنجاز اليوم: <b data-notr dir="ltr">${fmt(done)}</b> من <b data-notr dir="ltr">${fmt(BRn)}</b> فرعاً أُنشئ طلبه أو علّمته منتهياً</span></div><div class="tdy-tr"><i style="width:${BRn?Math.round(done/BRn*100):100}%"></i></div>
  </div>`;
 // 2) ⭐ الأصناف المهمة
 const imA=[...TD.im.values()],imB=T.impN?`<div class="stk-card tdy-imp${imA.length?" hot":""}"><b>⭐ أصنافك المهمة</b><span>${imA.length?`<b data-notr>${fmt(imA.length)}</b> من ${fmt(T.impN)} تحتاج تصرفاً الآن: ${imA.slice(0,6).map(x=>`<a href="#" data-sk="code" data-c="${E(x.code)}" class="tdy-ch ${x.buy?"l":x.z?"z":x.s?"s":"l"}"><bdi dir="ltr" data-notr>${E(x.code)}</bdi></a>`).join("")}${imA.length>6?" …":""}`:`كل أصنافك المهمة (${fmt(T.impN)}) سليمة الآن 👌`}</span><span class="sp"></span><button class="bt s" type="button" data-sk="tab" data-t="imp">إدارة القائمة</button></div>`:`<div class="stk-card tdy-imp"><b>⭐ الأصناف المهمة</b><span>حدّد الأصناف التي تهمك (حتى الجديدة) لتأخذ الأولوية في كل قائمة وتُنبَّه قبل أن تنفد.</span><span class="sp"></span><button class="bt s" type="button" data-sk="tab" data-t="imp">أضف أصنافك</button></div>`;
 // 3) المشكلات: فلاتر صغيرة بعددها (الأرقام الكبيرة في «اللوحة»)
 const cz=T.cat.a.z+T.cat.b.z+T.cat.c.z,chip=(v,lb,n)=>`<button type="button" class="gz-chip${f===v?" gz-on":""}" data-sk="tdc" data-v="${v}" aria-pressed="${f===v?"true":"false"}">${lb}${n!==undefined?` <b data-notr>${fmt(n)}</b>`:""}</button>`;
 const qs=`<div class="tdy-fc">${chip("","كل المشكلات")}${chip("z","⛔ نفد الآن",cz)}${chip("s","⏳ سينفد قريباً",T.s)}${TQ.map(q=>chip(q[0],q[1]+" "+q[3],T.cat[q[0]].n)).join("")}</div>`;
 // 4) طريقة العرض
 const qq=TQ.find(q=>q[0]===f)||TFL[f],wayL=tdWay(),bar=`<div class="tdy-vb"><h3>${qq?`${qq[1]} ${qq[2]} <button class="bt s" type="button" data-sk="tdc" data-v="">✕ كل المشكلات</button>`:"كل المشكلات"}${myOn?` <span class="tdy-p n">🎯 أكواد أختارها</span>`:""}</h3><span class="sp"></span><div class="stk-seg" role="tablist">${[["br","🏬 حسب الفرع (طلبات جاهزة)"],["it","📋 حسب الصنف"],["way",`🚚 في الطريق <small data-notr>${fmt(wayL.length)}</small>`]].map(v=>`<button type="button" data-sk="tdv" data-v="${v[0]}" class="${view===v[0]?"on":""}">${v[1]}</button>`).join("")}</div></div>`;
 let list="";LASTX=null;
 if(view==="way")list=tdWayHtml(wayL);
 else if(f==="d"||(view==="it"&&!f&&!T.items.length))list=tdBuyHtml(H,T,TD);
 else if(view==="it"){const I=T.items.filter(x=>(!f||(f==="z"?x.z>0:f==="s"?x.s>0:x.cats[f]))&&(sti===undefined||x.brs.some(b=>b.ti===sti))),sh=I.slice(0,UI.lim);
  LASTX={name:"طلبات-اليوم-حسب-الصنف",head:["الكود","مهم","فروع نفد عندها","فروع سينفد عندها","القطع المقترحة","الفروع"],rows:()=>I.map(x=>[x.code,x.imp?"نعم":"",x.z,x.s,x.pcs,x.brs.map(b=>DATA.st[b.ti]).join(" · ")]),prn:{ttl:"طلبات اليوم حسب الصنف",sub:fmt(I.length)+" كوداً"}};
  list=`<p class="tdy-hint">كل كود ومشكلته وحله في سطر، والمهم أولاً. اضغط الكود لتفتح تحليله كاملاً.</p><div class="stk-card tdy-list">${sh.length?sh.map(x=>{const L=tdLost(H,x.lost,x.lost*(H.RY?H.RY.avg||0:0));
   return `<div class="tdy-it${x.imp?" im":""}"><div class="c">${x.imp?star():""}<a href="#" data-sk="code" data-c="${E(x.code)}"><bdi dir="ltr" data-notr>${E(x.code)}</bdi></a><span data-notr>${E(nmOf(x.code)||"")}</span></div><div class="why">${x.z?`<b>نفد في <span data-notr>${fmt(x.z)}</span> ${x.z===1?"صنف × فرع":"صنفاً × فرع"}</b>`:""}${x.z&&x.s?" · ":""}${x.s?`سينفد قريباً في <span data-notr>${fmt(x.s)}</span>`:""}${!x.z&&!x.s?"ناقص عن الحد":""}${L.big?` · <span class="ls"><span data-notr dir="ltr">${L.v}</span> ${L.u} يضيع يومياً</span>`:""}<div class="mv">${x.brs.slice(0,6).map(b=>`<i class="${b.st}">${sn(b.ti)} <b data-notr>${fmt(b.n)}</b></i>`).join("")}${x.brs.length>6?`<i>+${fmt(x.brs.length-6)}</i>`:""}</div></div><div class="a">${Object.keys(x.cats).map(k=>`<span class="tdy-p n">${(TQ.find(q=>q[0]===k)||[])[3]||""}</span>`).join("")}<span class="tdy-p n"><b data-notr>${fmt(x.pcs)}</b> قطعة</span></div></div>`}).join(""):`<p class="stk-em">لا شيء في هذه المشكلة الآن 👌</p>`}</div>${more(I.length)}`}
 else{const BRL=T.br.filter(b=>(!f||(TFL[f]?b.L.some(l=>l.st===f):b.cats[f]))&&(sti===undefined||b.ti===sti)),bmv=t=>m?TD.bm.get(t)||0:0,openTi=UI.hx!==""&&UI.hx!==undefined?Number(UI.hx):-1;
  BRL.sort((p,r)=>(r.imp?1:0)-(p.imp?1:0)||(m?bmv(r.ti)-bmv(p.ti):(r.lost||0)-(p.lost||0)));
  list=`<p class="tdy-hint">طلب واحد لكل فرع يجمع كل حلوله، والفرع الذي يخسر أكثر أولاً. ${T.days>1?`معدل البيع محسوب على <b data-notr>${fmt(T.days)}</b> يوماً.`:""}</p>${BRL.length?BRL.map((b,i)=>{const o=P0.BR.find(x=>x.ti===b.ti),dn=!!(o&&P0.bDone(o)),on=openTi===b.ti,L=tdLost(H,b.lost,TD.bm.get(b.ti)||0);
   let det="";if(on){const LL=b.L.filter(l=>lOk(l,f)),m2=tdMoney(H),nb=H.PL.need.find(x=>x.ti===b.ti),tb=H.PL.tr.find(x=>x.ti===b.ti);
    LASTX={name:"طلب-"+cd(DATA.st[b.ti]),head:["الكود","اللون","المقاس","مهم","لماذا","رصيده","في الطريق","يبيع يومياً","يأتي من","الكمية"],rows:()=>LL.map(l=>{const x=DATA.k[l.ki];return [x[0],x[1],x[2],l.imp?"نعم":"",leftT(l),l.on,l.way,Math.round(l.rate*100)/100,l.cat==="a"?"المستودع":DATA.st[l.src],l.n]}),prn:{ttl:"طلب فرع "+DATA.st[b.ti],sub:fmt(b.pw)+" قطعة من المستودع"+(b.pt?" · "+fmt(b.pt)+" قطعة تحويل":""),ask:1}};
    det=`<div class="tdy-det" id="stk-bd">${tdLines(b,f)}<div class="stk-act" style="margin:10px 0 0">${can&&X.dispatch&&b.pw>0&&nb?`<button class="bt g" type="button" data-sk="pgo" data-v="${b.ti}">📤 اعتمد طلب المستودع (${fmt(Math.min(400,nb.n))} صنف · ${fmt(nb.lines.slice(0,400).reduce((a,l)=>a+l.give,0))} قطعة)</button>`:""}${can&&X.transfer&&b.pt>0&&tb?`<button class="bt g" type="button" data-sk="pdst" data-v="${b.ti}">🔄 اعتمد ${b.srcs===1?"أمر التحويل":fmt(b.srcs)+" أوامر تحويل"} (${fmt(b.pt)} قطعة)</button>`:""}<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button>${b.pw>0?`<button class="bt" type="button" data-sk="pneed" data-v="${E(DATA.st[b.ti])}">عدّل الكميات أو اختر أصنافاً</button>`:""}${b.pt>0?`<button class="bt" type="button" data-sk="ptr" data-v="${E(DATA.st[b.ti])}">عدّل التحويلات</button>`:""}</div></div>`}
   return `<div class="stk-card tdy-dr${on?" on":""}${dn?" dn":""}"><div class="dh" data-sk="hbx" data-v="${b.ti}" role="button" tabindex="0" aria-expanded="${on?"true":"false"}"><span class="rk" data-notr>${i+1}</span><div class="nm"><b>${sn(b.ti)}</b><small>${b.pw?`<b data-notr>${fmt(b.pw)}</b> قطعة من المستودع`:""}${b.pw&&b.pt?" + ":""}${b.pt?`<b data-notr>${fmt(b.pt)}</b> تحويل`:""}</small></div><div class="tdy-chs">${b.imp?`<span class="tdy-p im">⭐ مهم <b data-notr>${fmt(b.imp)}</b></span>`:""}${b.z?`<span class="tdy-p z">نفد <b data-notr>${fmt(b.z)}</b></span>`:""}${b.s?`<span class="tdy-p s">سينفد قريباً <b data-notr>${fmt(b.s)}</b></span>`:""}${b.n-b.z-b.s>0?`<span class="tdy-p l">ناقص <b data-notr>${fmt(b.n-b.z-b.s)}</b></span>`:""}</div><div class="ls">${dn?`<span class="tdy-p g">✓ انتهى</span>`:L.big?`<b data-notr dir="ltr">${L.v}</b><small>${L.u} يضيع يومياً</small>`:`<small>وقاية فقط</small>`}</div><div class="ac"><label class="ck" title="تم"><input type="checkbox" data-hck="b:${b.ti}"${dn?" checked":""} aria-label="تم"></label><span class="bt s">${on?"إغلاق":"راجع"}</span></div></div>${det}</div>`}).join(""):`<div class="stk-card"><p class="stk-em">لا فروع تحتاج شيئاً في هذه المشكلة الآن 👌</p></div>`}`}
 DASH=P0.DASH;
 return hero+hidNote()+imB+qs+bar+list;
}
// ما أُنشئ من طلبات بعد ملف الأرصدة ولم يصل بعد
const WAY_ST={new:["جديد","l"],prep:["في التحضير","s"],go:["مع السائق","g"],recv:["وصل الفرع","g"]};
function tdWay(){const since=META&&META.q?N(META.q.at):0,out=[];if(!X.reqs)return out;try{for(const r of X.reqs()){if(!r||r.st==="done"||r.st==="x"||!WAY_ST[r.st])continue;let q=0,n=0;for(const w of r.rows||[])if(w&&!w.na){const v=Math.round(N(w.q))||0;if(v>0){q+=v;n++}}if(q<=0)continue;out.push({br:String(r.br||""),fr:String(r.fr||""),st:r.st,ts:N(r.ts),q,n,nw:N(r.ts)>since})}}catch(e){}return out.sort((p,r)=>p.ts-r.ts)}
function tdWayHtml(L){const bn=c=>{const n=DATA.st.find(s=>cd(s)===c);return n?`<bdi dir="ltr" data-notr>${E(n)}</bdi>`:`<bdi dir="ltr" data-notr>${E(c)}</bdi>`},age=t=>{const h=(Date.now()-t)/36e5;return h<1?"منذ أقل من ساعة":h<24?"منذ "+fmt(h)+" ساعة":"منذ "+fmt(h/24)+" يوماً"};
 return `<p class="tdy-hint">طلبات وتحويلات أُنشئت ولم تُغلق بعد. ما أُنشئ بعد آخر ملف كميات محسوب في الأرصدة فلا يُقترح مرة أخرى.</p><div class="stk-card tdy-list">${L.length?L.map(r=>{const late=r.st!=="recv"&&Date.now()-r.ts>864e5;return `<div class="tdy-it"><div class="c"><b>${r.fr?bn(r.fr)+" ← "+bn(r.br):bn(r.br)}</b><span>${r.fr?"تحويل بين فرعين":"طلب من المستودع"} · <b data-notr>${fmt(r.q)}</b> قطعة · <b data-notr>${fmt(r.n)}</b> صنف</span></div><div class="why">${age(r.ts)}${late?`<em class="z">⚠️ أكثر من يوم ولم يصل</em>`:""}</div><div class="a"><span class="tdy-p ${late?"z":WAY_ST[r.st][1]}">${WAY_ST[r.st][0]}</span></div></div>`}).join(""):`<p class="stk-em">لا طلبات مفتوحة الآن.</p>`}</div>`}
function tdBuyHtml(H,T,TD){const R=new Set((H.R&&H.R.rows||[]).map(c=>c.code)),I=T.d,sh=I.slice(0,UI.lim),m=tdMoney(H);
 LASTX={name:"لا-حل-إلا-الشراء",head:["الكود","مهم","باع","أصناف × فروع نفدت","قطع مطلوبة على الأقل","قطع تضيع يومياً"],rows:()=>I.map(x=>[x.code,x.imp?"نعم":"",x.sold,x.unmet,x.pcs,Math.round(x.lost*100)/100]),prn:{ttl:"نفد من كل مكان ويُباع",sub:fmt(I.length)+" كوداً"}};
 return `<p class="tdy-hint">لا مستودع ولا فرع عنده فائض، فلا تُحل بالتوزيع. الكمية المقترحة للشراء في «الشراء المقترح».</p><div class="stk-card tdy-list">${sh.length?sh.map(x=>{const L=tdLost(H,x.lost,x.ry||0);return `<div class="tdy-it${x.imp?" im":""}"><div class="c">${x.imp?star():""}<a href="#" data-sk="code" data-c="${E(x.code)}"><bdi dir="ltr" data-notr>${E(x.code)}</bdi></a><span data-notr>${E(nmOf(x.code)||vnOf(x.vi)||"")}</span></div><div class="why">باع <b data-notr>${fmt(x.sold)}</b> · نفد في <b data-notr>${fmt(x.unmet)}</b> ${x.unmet===1?"صنف × فرع":"صنفاً × فرع"} ولا فائض عند أحد${L.big?` · <span class="ls"><span data-notr dir="ltr">${L.v}</span> ${L.u} يضيع يومياً</span>`:""}<em>${R.has(x.code)?"موجود في قائمة «الشراء المقترح» بكمية مقترحة":"ليس في «الشراء المقترح» (رصيده الكلي أو مبيعاته لا يستوفيان شرطها)"}</em></div><div class="a"><button class="bt s" type="button" data-sk="tgo" data-t="buy" data-q="${E(x.code)}">🛒 الشراء المقترح</button></div></div>`}).join(""):`<p class="stk-em">لا أكواد نفدت من كل مكان الآن 👌</p>`}</div>${more(I.length)}`}
// 🏬 صحة الفروع (بطاقات لوحة اليوم القديمة) و📊 الأكثر والأقل مبيعاً
// 🏬 (v394) «رصيد فرع»: اختر فرعاً وابحث بأي كود لترى كل ما عنده (حتى ما رصيده صفر)
function vBst(){
 const st=UI.st,P=period(),zero=UI.bz===undefined?1:UI.bz,pick=`<label>الفرع<select data-sf="st" id="stk-st">${opt(stores(1),st,"اختر الفرع")}</select></label>`;
 if(!st){LASTX=null;return `<div class="stk-bar">${pick}</div><div class="stk-pan"><div class="stk-em">اختر فرعاً لترى كل ما عنده من الأصناف، ثم ابحث بأي كود.</div></div>`}
 const L=branchStock(DATA,CFG,{store:st,vendor:UI.vn,q:UI.q,zero:!!zero,period:P});
 L.sort((a,b)=>cmpK(DATA.k[a.ki],DATA.k[b.ki]));
 const on=L.reduce((s,l)=>s+Math.max(0,l.on),0),sold=L.reduce((s,l)=>s+l.sold,0),zr=L.filter(l=>l.on+l.way<=0).length,codes=new Set(L.map(l=>DATA.k[l.ki][0])).size,wy=L.reduce((s,l)=>s+l.way,0);
 LASTX={name:"رصيد-"+cd(st),head:["الفرع","الكود","اللون","المقاس","المورد","رصيد الفرع","في الطريق","المبيعات","رصيد المستودع","عند فروع أخرى"],rows:()=>L.map(l=>{const x=DATA.k[l.ki];return [st,x[0],x[1],x[2],l.vi>=0?DATA.vn[l.vi]:"",l.on,l.way,l.sold,l.wh,l.oth]}),prn:{ttl:"رصيد فرع "+st,sub:(UI.q?"الكود: "+UI.q+" · ":"")+fmt(on)+" قطعة",ask:1}};
 return `<div class="stk-bar">${pick}<label>المورد<select data-sf="vn" id="stk-vn">${opt(vendors(),UI.vn,"كل الموردين")}</select></label><label>بحث بالكود<input type="search" data-sf="q" id="stk-q" value="${E(UI.q)}" placeholder="مثلاً 13016" dir="ltr"></label>${perSel()}<label class="ck"><input type="checkbox" data-sf="bz" id="stk-bz"${zero?" checked":""}> أظهر ما رصيده صفر</label><span class="sp"></span>${fclr("vn,q")}<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>${gapNote(P)}
 <p class="stk-src" style="margin:0 4px 10px">كل ما للفرع من أصناف بلا حد نواقص${UI.q?"، وكل مقاسات الكود حتى ما لم يدخل الفرع":""}. الأحمر = رصيده صفر.</p>
 <div class="stk-sum"><span><b>${fmt(codes)}</b>كود</span><span><b>${fmt(L.length)}</b>لون ومقاس</span><span><b>${fmt(on)}</b>قطعة في الفرع</span>${wy?`<span><b>${fmt(wy)}</b>في الطريق إليه</span>`:""}<span><b>${fmt(sold)}</b>باع</span>${zr?`<span><b style="color:#c4362b">${fmt(zr)}</b>رصيده صفر</span>`:""}</div>
 ${L.length?`<div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">رصيد الفرع</th><th class="n">المبيعات</th><th class="n">رصيد المستودع</th><th class="n">عند فروع أخرى</th></tr></thead><tbody>${L.slice(0,UI.lim).map(l=>`<tr>${kCells(l.ki)}<td class="n${l.on+l.way<=0?" z":""}">${fmt(l.on)}${l.way?` <small class="off">+${fmt(l.way)}</small>`:""}</td><td class="n">${fmt(l.sold)}</td><td class="n${l.wh<=0?" z":""}">${fmt(l.wh)}</td><td class="n">${fmt(l.oth)}</td></tr>`).join("")}</tbody></table></div>${more(L.length)}</div>`:`<div class="stk-pan"><div class="stk-em">${UI.q?"لا يوجد كود بهذا الرقم في ملف الكميات.":"لا أصناف لهذا الفرع بهذه الشروط."}</div></div>`}`;
}
// 🪟 (v406) «اللوحة»: كروت زجاجية تُسحب وتُرتَّب وتُخفى (الترتيب على هذا الجهاز)، شريط فلاتر واحد (الفرع/المورد/الكود/الفترة) يطبَّق على كل الكروت،
// وبحث واحد (كود ← تحليل صنف، فرع ← صفحة الفرع، غير ذلك ← «اسأل»). عنوان كل كارت يفتح صفحته الكاملة بنفس الفلاتر.
// الأرقام من نفس حسابات «المطلوب اليوم» (dashCalc/todayPlan) مفلترةً، فتطابقها حين لا فلتر.
const GZT={slp:["🚚","سندات لم تُستلم","slp",2],need:["🧺","نواقص الفروع","need",3],av:["✅","نسبة التوفر في الفروع","brh",1],lost:["💸","مبيعات تضيع يومياً","home",1],soon:["⏳","سينفد قريباً","home",1],tr:["🔄","تحويل بين الفروع","tr",1],redist:["⚖️","أعد التوزيع","home",1],buy:["🛒","نفد من كل مكان ويُباع","buy",2],stale:["💤","الراكد","stale",1],best:["🏆","الأكثر مبيعاً","best",1],brs:["🏬","الفروع الأكثر احتياجاً","brh",2]};
const GZK=["need","av","lost","soon","tr","slp","brs","redist","buy","stale","best"];
let GZC=null,GZD="";
function gzGet(){let o={o:[],h:[]};try{const v=JSON.parse(localStorage.getItem("stk_gz")||"null");if(v&&Array.isArray(v.o))o={o:v.o.filter(k=>GZT[k]),h:Array.isArray(v.h)?v.h.filter(k=>GZT[k]):[]}}catch(e){}GZK.forEach((k,i)=>{if(o.o.indexOf(k)<0)o.o.splice(Math.min(i,o.o.length),0,k)});return o}
function gzSave(o){try{localStorage.setItem("stk_gz",JSON.stringify(o))}catch(e){}}
function gzFGet(){try{const v=JSON.parse(localStorage.getItem("stk_gzf")||"[]");return Array.isArray(v)?v.filter(x=>x&&typeof x==="object").slice(0,12):[]}catch(e){return []}}
function gzFSave(L){try{localStorage.setItem("stk_gzf",JSON.stringify(L.slice(0,12)))}catch(e){}}
const gzFName=f=>[f.st,f.vn,f.q].filter(Boolean).join(" · ")||"كل الفروع";
function gzCalc(){
 const H=dashCalc(),P=period(),MY=mycGet(),my=MY.on&&MY.L.length?new Set(MY.L):null,key=H.k+"|"+UI.st+"|"+UI.vn+"|"+UI.q+"|"+(my?MY.L.join(","):"");if(GZC&&GZC.D===DATA&&GZC.key===key)return GZC;
 const sti=UI.st?DATA.sti.get(UI.st):undefined,fv=UI.vn?DATA.vn.indexOf(UI.vn):-2,q=String(UI.q||"").trim().toLowerCase(),on=sti!==undefined||fv!==-2||!!q;
 const okK=ki=>(fv===-2||DATA.k[ki][3]===fv)&&(!q||DATA.k[ki][0].toLowerCase().indexOf(q)>=0)&&(!my||my.has(DATA.k[ki][0])),okC=(code,vi)=>(fv===-2||vi===fv)&&(!q||String(code).toLowerCase().indexOf(q)>=0)&&(!my||my.has(String(code))),okT=ti=>sti===undefined||ti===sti;
 const T=H.T,mk=()=>({n:0,z:0,s:0,pcs:0,lost:0,seen:new Set()}),cat={a:mk(),b:mk(),c:mk()},BRM=new Map(),SN=new Set();let lost=0;
 for(const b of T.br){if(!okT(b.ti))continue;for(const l of b.L){if(!okK(l.ki))continue;const k=l.ki*1000+l.ti,c=cat[l.cat];if(!c)continue;c.pcs+=l.n;lost+=l.lost;c.lost+=l.lost;if(!c.seen.has(k)){c.seen.add(k);c.n++;if(l.st==="z")c.z++;else if(l.st==="s")c.s++}if(l.st==="s")SN.add(k);
  let m=BRM.get(b.ti);if(!m){m={ti:b.ti,n:0,z:0,pw:0,pt:0,lost:0,seen:new Set()};BRM.set(b.ti,m)}if(l.cat==="a")m.pw+=l.n;else m.pt+=l.n;m.lost+=l.lost;if(!m.seen.has(k)){m.seen.add(k);m.n++;if(l.st==="z")m.z++}}}
 const d=T.d.filter(x=>okC(x.code,x.vi));let dl=0,dz=0;for(const x of d){dl+=x.lost;dz+=x.unmet}if(sti===undefined)lost+=dl;
 let AV=H.AV;if(fv!==-2||q||my){const only=new Set();DATA.code.forEach((ids,code)=>{if(ids.some(ki=>okK(ki)))only.add(code)});AV=availability(DATA,CFG,{isBranch:ti=>isBr(DATA.st[ti]),only})}
 let av=AV;if(sti!==undefined){const b=AV.by.get(sti)||{sell:0,out:0};av={sell:b.sell,out:b.out,pct:b.sell?1-b.out/b.sell:1,by:AV.by}}
 let S0=[];try{S0=stale(DATA,CFG,{store:UI.st||undefined,vendor:UI.vn||undefined,q:UI.q,period:P})||[]}catch(e){S0=[]}if(my)S0=S0.filter(l=>my.has(DATA.k[l.ki][0]));
 const stPcs=S0.reduce((a,l)=>a+Math.max(0,l.on),0),stTop=S0.slice().sort((a,b)=>b.on-a.on).slice(0,4);
 let RB=null;try{RB=rankBy(DATA,CFG,{by:"code",store:UI.st||undefined,vendor:UI.vn||undefined,period:P})}catch(e){RB=null}
 const best=RB?RB.rows.filter(r=>r.sold>0&&(!q||String(r.k).toLowerCase().indexOf(q)>=0)&&(!my||my.has(String(r.k)))).slice(0,5):[];
 const brs=[...BRM.values()].filter(m=>isBr(DATA.st[m.ti])).sort((p,r)=>r.lost-p.lost||r.z-p.z||(r.pw+r.pt)-(p.pw+p.pt));
 GZC={D:DATA,key,on,sti,H,cat,brs,lost,soon:cat.a.s+cat.b.s+cat.c.s,d,dl,dz,av,stale:S0.length,stPcs,stTop,best,bsold:RB?RB.sold:0};return GZC;
}
const gzN=v=>v>=0.95?fmt(v):v>0?"&lt;1":"0";
function gzCard(k,G,o,i){
 const M=GZT[k],can=!X.ro,hidden=o.h.indexOf(k)>=0;if(hidden)return "";
 const H=G.H,c=G.cat,DN=doneMaps(),nb=n=>`<b data-notr>${fmt(n)}</b>`,big=(v,u,cls)=>`<div class="gz-big${cls?" gzt-"+cls:""}"><b data-notr dir="ltr">${v}</b>${u?` <small>${u}</small>`:""}</div>`;
 const go=(lb,c2)=>`<button class="bt s" type="button" data-sk="gzo" data-v="${k}"${c2?` data-c="${c2}"`:""}>${lb}</button>`;
 let b="",tone="";
 if(k==="need"){const a=c.a,L=G.brs.filter(m=>m.pw>0).slice(0,5),mx=L.reduce((x,m)=>Math.max(x,m.pw),1);tone="r";
  b=big(fmt(a.n),"صنفاً ناقصاً عند الفروع والمستودع عنده","r")+`<p class="gz-p">${nb(a.z)} نفد تماماً · ${nb(a.s)} سينفد قريباً · ${nb(a.pcs)} قطعة تُرسل من المستودع</p>`+
   (L.length?`<div class="gz-nl">${L.map(m=>{const nm=DATA.st[m.ti],dn=DN.n.has(cd(nm));return `<div class="gz-n" data-sk="gzst" data-s="${E(nm)}" role="button" tabindex="0"><div class="gz-nn"><b>${sn(m.ti)}</b><small>${nb(m.pw)} قطعة من المستودع · ${nb(m.z)} نفد · ${gzN(m.lost)} قطعة تضيع يومياً</small></div><div class="gz-bar"><i style="width:${Math.max(4,Math.round(m.pw/mx*100))}%"></i></div><span class="gz-st${dn?" gz-stok":""}">${dn?"✓ طُلب اليوم":"لم يُطلب"}</span></div>`}).join("")}</div>`:`<p class="gz-ok">لا نواقص تُرسل من المستودع 👌</p>`)+
   `<div class="gz-act">${go("🧺 كل النواقص بالتفصيل")}${can?`<button class="bt s" type="button" data-sk="tab" data-t="hid">🚫 أخفِ أكواداً من النواقص</button>`:""}</div>`}
 else if(k==="av"){const p=Math.round(G.av.pct*100);tone=p>=90?"o":p>=75?"w":"r";b=big(p+"%","",tone)+`<p class="gz-p">${nb(G.av.sell-G.av.out)} من ${nb(G.av.sell)} ${G.sti!==undefined?"صنفاً يبيعها هذا الفرع موجودة عنده":"صنفاً تبيعها الفروع موجودة عندها"}</p><div class="gz-tr"><i class="gzt-${tone}" style="width:${p}%"></i></div>`}
 else if(k==="lost"){tone="r";b=big(gzN(G.lost),"قطعة/يوم","r")+`<p class="gz-p">مبيعات تفوت لأن الصنف نفد من فرع يبيعه (تقدير من معدل بيعه)</p>${go("ابدأ بالأكثر خسارة")}`}
 else if(k==="soon"){tone="w";b=big(fmt(G.soon),"صنفاً","w")+`<p class="gz-p">سينفد خلال ${nb(H.T.soon)} أيام بمعدل بيعه (${nb(H.T.soonImp)} للمهم) وهو مضاف لطلبات اليوم</p>${go("اعرضها")}`}
 else if(k==="tr"){tone="t";b=big(fmt(c.b.n),"صنفاً","t")+`<p class="gz-p">يُباع وليس في مستودعك، وموجود في فروع · ${nb(c.b.pcs)} قطعة تُحوَّل · ${nb(c.b.z)} نفد</p>${go("التحويلات بالتفصيل")}`}
 else if(k==="slp")({b,tone}=slpCard(nb,big,go));
 else if(k==="redist"){b=big(fmt(c.c.n),"صنفاً")+`<p class="gz-p">المستودع لا يكفي الكل، وفرع عنده فائض · ${nb(c.c.pcs)} قطعة</p>${go("اعرضها","c")}`}
 else if(k==="buy"){const L=G.d.slice(0,4);tone="r";b=big(fmt(G.d.length),`كوداً · ${gzN(G.dl)} قطعة تضيع يومياً`,"r")+(G.sti!==undefined?`<p class="gz-p">لكل الفروع (لا يتغيّر بفلتر الفرع)</p>`:"")+(L.length?`<table class="gz-t">${L.map(x=>`<tr><td><a href="#" data-sk="code" data-c="${E(x.code)}" class="gz-code" data-notr>${E(x.code)}</a>${nmS(x.code)}</td><td class="gz-tn">${nb(x.unmet)} <small>فرع نفد عنده</small></td><td class="gz-tn">${nb(x.sold)} <small>باع</small></td></tr>`).join("")}</table>`:`<p class="gz-ok">لا شيء نفد من كل مكان 👌</p>`)+`<div class="gz-act">${go("🛒 الشراء المقترح")}</div>`}
 else if(k==="stale"){b=big(fmt(G.stale),`صنفاً · ${fmt(G.stPcs)} قطعة`)+(G.stTop.length?`<table class="gz-t">${G.stTop.map(l=>`<tr><td>${sn(l.ti)}</td><td><a href="#" data-sk="code" data-c="${E(DATA.k[l.ki][0])}" class="gz-code" data-notr>${E(DATA.k[l.ki][0])}</a></td><td class="gz-tn">${nb(l.on)}</td></tr>`).join("")}</table>`:`<p class="gz-ok">لا راكد 👌</p>`)}
 else if(k==="best"){const mx=G.best.length?G.best[0].sold:1;b=(G.best.length?`<div class="gz-bl">${G.best.map((r,j)=>`<div class="gz-bi"><span class="gz-m">${["🥇","🥈","🥉"][j]||`<i data-notr>${j+1}</i>`}</span><a href="#" data-sk="code" data-c="${E(r.k)}" class="gz-code" data-notr>${E(r.k)}</a><div class="gz-bar"><i class="gz-gg" style="width:${Math.max(4,Math.round(r.sold/mx*100))}%"></i></div><b data-notr>${fmt(r.sold)}</b></div>`).join("")}</div>`:`<p class="gz-p">لا مبيعات في هذه الفترة.</p>`)}
 else if(k==="brs"){const L=G.brs.slice(0,8),AVb=G.av.by||new Map();b=L.length?`<div class="gz-bg">${L.map(m=>{const a=AVb.get(m.ti),p=a&&a.sell?Math.round((1-a.out/a.sell)*100):100,t=p>=90?"o":p>=75?"w":"r";return `<div class="gz-bb" data-sk="gzbr" data-v="${m.ti}" role="button" tabindex="0"><b>${sn(m.ti)}</b><span class="gz-pc gzt-${t}" data-notr dir="ltr">${p}%</span><small>${nb(m.z)} نفد · ${gzN(m.lost)} قطعة/يوم</small></div>`}).join("")}</div>`:`<p class="gz-ok">لا فروع تحتاج شيئاً الآن 👌</p>`;b+=`<div class="gz-act">${go("🏬 كل الفروع")}</div>`}
 return `<section class="gz-c gz-g${M[3]>=2?" gz-w2":""}${M[3]===3?" gz-h2":""}" data-gz="${k}" style="animation-delay:${Math.min(i,10)*30}ms"><div class="gz-h"><span class="gz-grip" title="اسحب لتغيّر مكان الكارت" aria-hidden="true">⠿</span><a href="#" class="gz-tt" data-sk="gzo" data-v="${k}" title="افتح الصفحة كاملة">${M[0]} ${M[1]} <i aria-hidden="true">↗</i></a><span class="gz-mv"><button type="button" data-sk="gzmv" data-v="${k}" data-d="-1" aria-label="قدّم الكارت">▲</button><button type="button" data-sk="gzmv" data-v="${k}" data-d="1" aria-label="أخّر الكارت">▼</button></span><button class="gz-x" type="button" data-sk="gzh" data-v="${k}" title="أخفِ الكارت" aria-label="أخفِ الكارت">✕</button></div>${b}</section>`;
}
function gzAsk(){const el=g("stk-gzq"),v=String(el?el.value:"").trim().slice(0,200);if(!v){if(X.toast)X.toast("اكتب كوداً أو فرعاً أو سؤالاً");return}
 const c=v.replace(/\s+/g,"");if(DATA.code.has(c)){UI.code=c;UI.tab="crd";UI.cl="";UI.sz="";paint(false);window.scrollTo(0,0);return}
 const lv=v.toLowerCase(),L=stores(1).filter(s=>isBr(s)&&(s.toLowerCase()===lv||(/^\d{1,3}$/.test(v)&&cd(s)===("00"+v).slice(-3))||(lv.length>=3&&s.toLowerCase().indexOf(lv)>=0)));
 if(L.length===1){UI.tab="brh";UI.hx=String(DATA.sti.get(L[0]));UI.hk="n";paint(false);window.scrollTo(0,0);return}
 UI.tab="ask";doAsk(v);window.scrollTo(0,0)}
function vDash(){const P0=homeParts();DASH=P0.DASH;
 const G=gzCalc(),o=gzGet(),q=META&&META.q,live=QD&&QD.at&&Date.now()-QD.at<15*60000,FL=gzFGet(),nh=hidList(CFG).length,ni=impList(CFG).length;LASTX=null;
 const age=live?`<span class="gz-live"><i></i>مباشر من النظام · آخر تحديث ${E(lnAgo(QD.at))}</span>`:q&&q.at?`<span class="gz-live gz-off"><i></i>آخر تحديث ${E(lnAgo(q.at))}</span>`:"";
 const top=`<div class="gz-top gz-g"><div class="gz-r1"><h2 class="gz-ttl">📊 لوحة تحليل المخزون</h2>${age}<span class="sp"></span><button class="bt s" type="button" data-sk="hprn">🖨 تقرير الإدارة</button></div>
  <div class="gz-ask"><input type="search" id="stk-gzq" autocomplete="off" list="stk-codes" placeholder="اكتب كوداً أو فرعاً أو اسأل ذيب… مثلاً: 13016، نواقص الملقا، ما سينفد هذا الأسبوع" aria-label="بحث في تحليل المخزون"><button class="bt p" type="button" data-sk="gzask">🔍 ابحث</button></div>
  <div class="gz-flt"><label>🏬<select data-sf="st" id="stk-st" aria-label="الفرع">${opt(stores(1),UI.st,"كل الفروع")}</select></label><label>🏭<select data-sf="vn" id="stk-vn" aria-label="المورد">${opt(vendors(),UI.vn,"كل الموردين")}</select></label><label>🔢<input type="search" data-sf="q" id="stk-q" value="${E(UI.q)}" placeholder="الكود" dir="ltr" aria-label="الكود"></label>${perSel()}${myChip()}${fclr("st,vn,q")}
   ${X.ro?"":`<span class="gz-chip" data-sk="tab" data-t="al" role="button" tabindex="0">🚨 تنبيهات عاجلة <b data-notr>${AL?fmt(AL.l.filter(x=>x.on!==0).length):"…"}</b></span>`}<span class="gz-chip${nh?" gz-chid":""}" data-sk="tab" data-t="hid" role="button" tabindex="0">🚫 أكواد مخفية <b data-notr>${fmt(nh)}</b></span>${ni?`<span class="gz-chip" data-sk="tab" data-t="imp" role="button" tabindex="0">⭐ مهمة <b data-notr>${fmt(ni)}</b></span>`:""}</div>
  <div class="gz-sv"><small>فلاتر محفوظة:</small>${FL.map((f,i)=>`<span class="gz-chip${f.st===UI.st&&f.vn===UI.vn&&f.q===UI.q?" gz-on":""}"><a href="#" data-sk="gzfl" data-i="${i}" data-notr>${E(gzFName(f))}</a><button type="button" data-sk="gzfx" data-i="${i}" aria-label="احذف الفلتر">✕</button></span>`).join("")}${G.on?`<button class="gz-chip gz-add" type="button" data-sk="gzfs">＋ احفظ الفلتر الحالي</button>`:FL.length?"":`<small>اختر فرعاً أو مورداً أو كوداً ثم احفظه هنا.</small>`}</div>${UI.myx?myPanel():""}</div>`;
 const cards=o.o.map((k,i)=>gzCard(k,G,o,i)).join(""),hid=o.h.filter(k=>GZT[k]);
 const tray=`<div class="gz-tray">${hid.length?`<small>كروت مخفية:</small>${hid.map(k=>`<button class="bt s" type="button" data-sk="gzsh" data-v="${k}">＋ ${GZT[k][0]} ${GZT[k][1]}</button>`).join("")}`:""}<span class="sp"></span><small>اسحب الكارت من ⠿ لتغيّر مكانه، واضغط عنوانه لتفتح صفحته كاملة. الترتيب محفوظ على هذا الجهاز.</small><button class="bt s" type="button" data-sk="gzrs">↺ الترتيب الأصلي</button></div>`;
 return `<div class="gz-wrap">${top}${hidNote()}<div class="gz-grid">${cards}</div>${tray}</div>`;
}
/* 🚚 (v412، طلب محمد) «سندات لم تُستلم»: أذونات التحويل المعلّقة في Prism (STATUS = 3، لم يستلمها الفرع/المستودع المستلِم على النظام).
   برنامج الربط يرسلها مع كل لقطة كاملة لو تغيّرت (stk/xtransit، الوصف في stk/xmeta.k.transit)؛ الصفحة تقرأ xmeta كل 5 دقائق والسند نفسه عند التغيّر.
   سطر لكل سند (رقمه + من + إلى)، الأقدم أولاً؛ «متأخر» = SLP_OLD (3) أيام أو أكثر من تاريخ إنشائه. فلتر الفرع = الفرع المستلِم. */
let SLP=null,SLPT=0,SLPC=null;const SLP_OLD=3;
function slpRows(p){if(!p||!Array.isArray(p.c)||!Array.isArray(p.r)||typeof p.t!=="string")return [];const n=p.c.length,out=[];if(!n)return out;
 for(let i=0;i+n<=p.r.length;i+=n){const o={};for(let j=0;j<n;j++){const v=p.r[i+j];o[p.c[j]]=p.t[j]==="s"?String((p.d[j]||[])[v]===undefined?"":p.d[j][v]):N(v)}out.push(o)}return out}
async function slpLoad(force){
 if(!X)return false;const now=Date.now();if(!force&&now-SLPT<55000)return false;/* (v413) كل دقيقة */SLPT=now;
 try{const fb=await FB(),m=await fb.getDoc(fb.doc(X.db,"stk","xmeta")),e=m.exists()&&m.data()&&m.data().k?m.data().k.transit:null;
  if(!e){const ch=!SLP||!!SLP.at||!!SLP.err;SLP={at:0,rows:[]};SLPC=null;return ch}
  if(SLP&&SLP.at===N(e.at)&&!SLP.err)return false;
  const np=Math.max(1,Math.min(10,N(e.parts)));let z="";
  for(let i=0;i<np;i++){const d=await fb.getDoc(fb.doc(X.db,"stk","xtransit"+(i?"_"+i:"")));if(!d.exists())throw new Error("part");z+=String(d.data().z||"")}
  SLP={at:N(e.at),rows:slpRows(JSON.parse(await gun(z)))};SLPC=null;return true}
 catch(err){if(!SLP||SLP.err){SLP={at:0,rows:[],err:1};SLPC=null;return true}return false}}
const slpAge=a=>a<=0?"اليوم":a===1?"أمس":a===2?"منذ يومين":"منذ "+fmt(a)+(a<=10?" أيام":" يوماً");
const slpBr=nm=>`<bdi dir="ltr" data-notr>${E(nm||"—")}</bdi>`;
function slpCalc(){
 const R=SLP&&SLP.rows||[],key=(SLP?SLP.at+"/"+R.length:"")+"|"+UI.st+"|"+UI.q+"|"+today();if(SLPC&&SLPC.key===key)return SLPC;
 const td=today(),st=UI.st?cd(UI.st):"",q=String(UI.q||"").trim().toLowerCase(),M=new Map();
 for(const r of R){if(!(N(r.qty)>0))continue;if(st&&cd(r.to)!==st)continue;if(q&&String(r.code||"").toLowerCase().indexOf(q)<0)continue;
  const k=(r.slip||"@"+r.day)+"|"+r.from+"|"+r.to;/* بيانات البرنامج القديم بلا رقم السند: كل يوم وحده بدل دمج السندات */let x=M.get(k);if(!x){x={k,slip:r.slip,from:r.from,to:r.to,day:r.day,pcs:0,L:[]};M.set(k,x)}
  if(r.day&&(!x.day||r.day<x.day))x.day=r.day;x.pcs+=N(r.qty);x.L.push(r)}
 const L=[...M.values()];L.forEach(x=>{x.age=/^\d{4}-\d{2}-\d{2}$/.test(x.day||"")?Math.max(0,Math.round((new Date(td+"T12:00:00")-new Date(x.day+"T12:00:00"))/864e5)):0;x.L.sort((a,b)=>cmpK([a.code,a.color,a.size],[b.code,b.color,b.size]))});
 L.sort((a,b)=>b.age-a.age||b.pcs-a.pcs||(a.slip<b.slip?-1:1));
 SLPC={key,L,old:L.filter(x=>x.age>=SLP_OLD).length,pcs:L.reduce((a,x)=>a+x.pcs,0),brs:new Set(L.map(x=>cd(x.to))).size};return SLPC}
const slpNone=()=>!SLP?"جاري تحميل السندات…":SLP.err?"تعذّر تحميل السندات. تأكد من الإنترنت، وستُعاد المحاولة بعد دقائق.":"لم تصل بيانات السندات من النظام بعد: تصل مع أول لقطة كاملة بعد تحديث برنامج الربط.";
function slpCard(nb,big,go){
 if(!SLP||!SLP.at)return {tone:"",b:`<p class="gz-p">${slpNone()}</p>`};
 const S=slpCalc(),tone=S.old?"r":S.L.length?"w":"o";
 const row=x=>`<tr class="slp-cr" data-sk="slpo" data-v="${E(x.k)}" role="button" tabindex="0"><td><b data-notr dir="ltr">${E(x.slip||"—")}</b></td><td class="slp-ft">${slpBr(x.from)} <span class="slp-ar" aria-hidden="true"></span> ${slpBr(x.to)}</td><td class="gz-tn${x.age>=SLP_OLD?" slp-late":""}">${slpAge(x.age)}</td><td class="gz-tn">${fmt(x.pcs)} قطعة</td></tr>`;
 const b=big(fmt(S.L.length),sxW(S.L.length,["سند","سندان","سندات","سنداً"])+" · "+fmt(S.pcs)+" قطعة",tone)+`<p class="gz-p">${S.old?`<b class="slp-late" data-notr>${fmt(S.old)}</b> متأخر (${SLP_OLD} أيام أو أكثر) · `:""}${S.L.length?nb(S.brs)+" "+(S.brs===1?"جهة مستلِمة":"جهات مستلِمة")+" · ":""}من النظام ${E(lnAgo(SLP.at))}</p>`
  +(S.L.length?`<table class="gz-t">${S.L.slice(0,5).map(row).join("")}</table>`:`<p class="gz-ok">كل السندات مستلمة 👌</p>`)+(S.L.length?go("كل السندات بالتفصيل"):"");
 return {b,tone}}
function vSlp(){
 LASTX=null;if(!SLP||!SLP.at)return `<div class="stk-rep${SLP&&SLP.err?" r":""}">${slpNone()}</div>`;
 const S=slpCalc(),lt=UI.sla==="o",L=lt?S.L.filter(x=>x.age>=SLP_OLD):S.L,pcs=L.reduce((a,x)=>a+x.pcs,0),nbr=new Set(L.map(x=>cd(x.to))).size;if(UI.slx&&!L.some(x=>x.k===UI.slx))UI.slx="";
 LASTX={name:"سندات-لم-تستلم",head:["رقم السند","من","إلى","تاريخ السند","منذ (يوم)","الكود","اللون","المقاس","الكمية"],rows:()=>{const o=[];L.forEach(x=>x.L.forEach(r=>o.push([x.slip,x.from,x.to,x.day,x.age,r.code,r.color,r.size,N(r.qty)])));return o},prn:{ttl:"سندات لم تُستلم",sub:fmt(L.length)+" سند · "+fmt(pcs)+" قطعة"+(UI.st?" · إلى "+UI.st:"")}};
 const det=x=>`<tr class="slp-d"><td colspan="7"><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">الكمية</th></tr></thead><tbody>${x.L.map(r=>`<tr><td class="c" data-notr dir="ltr"><b>${E(r.code)}</b>${nmS(r.code)}</td><td data-notr dir="ltr">${E(r.color||"—")}</td><td class="n" data-notr dir="ltr">${E(r.size||"—")}</td><td class="n"><b>${fmt(r.qty)}</b></td></tr>`).join("")}</tbody></table></div></td></tr>`;
 const row=x=>{const on=UI.slx===x.k;return `<tr class="oxr${on?" oxo":""}" data-sk="slpx" data-v="${E(x.k)}" tabindex="0" role="button" aria-expanded="${on?"true":"false"}"><td class="oxc" aria-hidden="true">${on?"▾":"◂"}</td><td data-notr dir="ltr"><b>${E(x.slip||"—")}</b></td><td>${slpBr(x.from)}</td><td>${slpBr(x.to)}</td><td data-notr dir="ltr">${E(x.day||"—")}</td><td class="n${x.age>=SLP_OLD?" z":""}">${slpAge(x.age)}</td><td class="n">${fmt(x.L.length)} / <b>${fmt(x.pcs)}</b></td></tr>${on?det(x):""}`};
 return `<div class="stk-bar"><label>اعرض<select data-sf="sla" id="stk-sla"><option value=""${lt?"":" selected"}>كل السندات</option><option value="o"${lt?" selected":""}>المتأخرة فقط (${SLP_OLD} أيام أو أكثر)</option></select></label><button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>
 <div class="stk-sum"><span><b>${fmt(L.length)}</b>${sxW(L.length,["سند لم يُستلم","سندان لم يُستلما","سندات لم تُستلم","سنداً لم يُستلم"])}</span><span><b>${fmt(pcs)}</b>قطعة في الطريق</span><span><b>${fmt(nbr)}</b>${sxW(nbr,["جهة مستلِمة","جهة مستلِمة","جهات مستلِمة","جهةً مستلِمة"])}</span>${S.old&&!lt?`<span><b style="color:#c4362b">${fmt(S.old)}</b>متأخر</span>`:""}</div>
 <p class="stk-src" style="margin:0 4px 10px">أذونات تحويل خرجت ولم يُسجَّل استلامها على النظام بعد، الأقدم أولاً. الأحمر = ${SLP_OLD} أيام أو أكثر. من النظام ${E(lnAgo(SLP.at))} (تتحدّث خلال دقيقة أو اثنتين من تسجيل الاستلام على النظام). اضغط السند لترى أصنافه.</p>
 ${L.length?`<div class="stk-pan"><div class="tw"><table class="stk-t stk-ox"><thead><tr><th></th><th>رقم السند</th><th>من</th><th>إلى</th><th>تاريخ السند</th><th class="n">منذ</th><th class="n">أصناف / قطع</th></tr></thead><tbody>${L.slice(0,UI.lim||200).map(row).join("")}</tbody></table></div>${L.length>(UI.lim||200)?'<button class="bt stk-more" type="button" data-sk="more">اعرض المزيد</button>':""}</div>`:`<div class="stk-rep o">${S.L.length?"لا سندات متأخرة 👌":"لا سندات معلّقة لهذا الاختيار 👌"}</div>`}`}
// 🏬 (v406) قسم «الفروع» من جديد: ترتيب الفروع في صفوف (لا 27 كارتاً)، فلتر الحالة والترتيب والبحث، والضغط على الفرع يفتح صفحته الكاملة
function vBrh(){const P0=homeParts(),H=dashCalc(),AV=H.AV,can=!X.ro;DASH=P0.DASH;
 if(P0.openB)return brPage(P0,H,can);
 const BR=P0.BR.map(b=>{const a=AV.by.get(b.ti),p=a&&a.sell?1-a.out/a.sell:1;return Object.assign({},b,{p,zr:a?a.out:b.zero,s:P0.stt(b)})});
 const cnt={bad:0,warn:0,good:0};BR.forEach(b=>cnt[b.s]++);const lostAll=BR.reduce((a,b)=>a+b.lost,0);
 const f=UI.bf==="bad"||UI.bf==="warn"||UI.bf==="good"?UI.bf:"",so=UI.bso||"lost",bq=String(UI.bq||"").trim().toLowerCase();
 let L=BR.filter(b=>(!f||b.s===f)&&(!bq||String(DATA.st[b.ti]).toLowerCase().indexOf(bq)>=0));
 const cmp={lost:(p,r)=>r.lost-p.lost||r.zr-p.zr,av:(p,r)=>p.p-r.p||r.lost-p.lost,n:(p,r)=>(r.pcs+r.tp)-(p.pcs+p.tp),sold:(p,r)=>r.sold-p.sold,name:(p,r)=>DATA.st[p.ti]<DATA.st[r.ti]?-1:1}[so]||null;if(cmp)L=L.slice().sort(cmp);
 LASTX={name:"الفروع",head:["الفرع","الحالة","نسبة التوفر %","باع","نفد ويبيعه","يخسر/يوم","من المستودع","تحويل إليه"],rows:()=>L.map(b=>[DATA.st[b.ti],BRS[b.s],Math.round(b.p*100),b.sold,b.zr,Math.round(b.lost*10)/10,b.pcs,b.tp]),prn:{ttl:"الفروع",ask:1}};
 const seg=[["","الكل",BR.length],["bad","🔴 حرجة",cnt.bad],["warn","🟠 تحتاج",cnt.warn],["good","🟢 سليمة",cnt.good]].map(x=>`<button type="button" data-sk="brf" data-v="${x[0]}" class="${f===x[0]?"on":""}">${x[1]} <small data-notr>${fmt(x[2])}</small></button>`).join("");
 const kp=(v,l,c)=>`<div class="gzb-k${c?" gzt-"+c:""}"><b data-notr dir="ltr">${v}</b><span>${l}</span></div>`;
 const head=`<div class="gzb-top gz-g"><div class="gzb-ks">${kp(Math.round(AV.pct*100)+"%","نسبة التوفر الكلية",AV.pct>=.9?"o":AV.pct>=.75?"w":"r")}${kp(fmt(cnt.bad),"فرعاً حرجاً","r")}${kp(fmt(cnt.warn),"فرعاً يحتاج تزويداً","w")}${kp(fmt(cnt.good),"فرعاً سليماً","o")}${kp(gzN(lostAll),"قطعة تضيع يومياً","r")}</div>
  <div class="gzb-ctl"><div class="stk-seg" role="tablist">${seg}</div><label>ترتيب<select data-sf="bso" id="stk-bso"><option value="lost"${so==="lost"?" selected":""}>الأكثر خسارة</option><option value="av"${so==="av"?" selected":""}>الأقل توفراً</option><option value="n"${so==="n"?" selected":""}>الأكثر احتياجاً للقطع</option><option value="sold"${so==="sold"?" selected":""}>الأكثر مبيعاً</option><option value="name"${so==="name"?" selected":""}>الاسم</option></select></label><label>بحث<input type="search" data-sf="bq" id="stk-bq" value="${E(UI.bq||"")}" placeholder="اسم الفرع أو رقمه" dir="ltr"></label></div></div>`;
 const row=(b,i)=>`<div class="gzb-r gzb-${b.s}" data-sk="hbx" data-v="${b.ti}" role="button" tabindex="0"><span class="gzb-rk" data-notr>${i+1}</span><div class="gzb-nm"><b>${sn(b.ti)}</b><small class="gzb-s gzb-${b.s}">${BRS[b.s]}</small></div><div class="gzb-av"><div class="gz-tr"><i class="gzt-${b.p>=.9?"o":b.p>=.75?"w":"r"}" style="width:${Math.round(b.p*100)}%"></i></div><b data-notr dir="ltr">${Math.round(b.p*100)}%</b></div><div class="gzb-n"><b data-notr>${fmt(b.sold)}</b><small>باع</small></div><div class="gzb-n${b.zr?" gzb-z":""}"><b data-notr>${fmt(b.zr)}</b><small>نفد ويبيعه</small></div><div class="gzb-n${b.lost>=1?" gzb-z":""}"><b data-notr>${gzN(b.lost)}</b><small>يخسر/يوم</small></div><div class="gzb-n"><b data-notr>${fmt(b.pcs)}</b><small>من المستودع</small></div><div class="gzb-n"><b data-notr>${fmt(b.tp)}</b><small>تحويل إليه</small></div><span class="gzb-go" aria-hidden="true">‹</span></div>`;
 return head+`<div class="gzb-l gz-g"><div class="gzb-r gzb-hh" aria-hidden="true"><span class="gzb-rk">#</span><div class="gzb-nm">الفرع</div><div class="gzb-av">نسبة التوفر</div><div class="gzb-n">باع</div><div class="gzb-n">نفد ويبيعه</div><div class="gzb-n">يخسر/يوم</div><div class="gzb-n">من المستودع</div><div class="gzb-n">تحويل إليه</div><span class="gzb-go"></span></div>${L.length?L.map(row).join(""):`<p class="stk-em">لا فروع بهذا الفلتر.</p>`}</div><p class="gz-p" style="margin:8px 4px">نسبة التوفر = من الأصناف التي يبيعها الفرع، كم منها موجود عنده الآن. اضغط أي فرع لتفتح صفحته.</p>`}
const BRS={bad:"حرج: نفد عنده ما يبيعه",warn:"يحتاج تزويداً",good:"سليم"};
function brPage(P0,H,can){
 const b=P0.openB,ti=b.ti,nm=DATA.st[ti],a=H.AV.by.get(ti),p=a&&a.sell?1-a.out/a.sell:1,zr=a?a.out:b.zero,s=P0.stt(b),i=P0.BR.indexOf(b),hk=UI.hk==="t"&&b.tb?"t":b.nb?"n":"t",bb=hk==="t"?b.tb:b.nb,P=period();
 if(bb&&hk==="n")LASTX={name:"نواقص-"+cd(nm),head:["الكود","اللون","المقاس","رصيد الفرع","باع","في المستودع","يُرسل له"],rows:()=>srtPri(bb.lines).map(l=>{const x=DATA.k[l.ki];return [x[0],x[1],x[2],l.on,l.sold,l.wh,l.give]}),prn:{ttl:"نواقص فرع "+nm,sub:fmt(bb.n)+" صنف · "+fmt(bb.pcs)+" قطعة من المستودع",ask:1}};
 else if(bb)LASTX={name:"تحويلات-إلى-"+cd(nm),head:["يأخذ من فرع","الكود","اللون","المقاس","رصيد المُرسِل","باع المُرسِل","رصيد الفرع","باع","الكمية","الثقة"],rows:()=>bb.lines.map(l=>{const x=DATA.k[l.ki];return [DATA.st[l.src],x[0],x[1],x[2],l.fon,l.fsold,l.ton,l.tsold,l.n,l.sure?"مؤكد":"راجعه"]}),prn:{ttl:"تحويلات إلى فرع "+nm,sub:fmt(bb.pcs)+" قطعة من "+fmt(bb.srcs)+" فرع",ask:1}};
 else LASTX=null;
 let RB=null;try{RB=rankBy(DATA,CFG,{by:"code",store:nm,period:P})}catch(e){RB=null}const top=RB?RB.rows.filter(r=>r.sold>0).slice(0,8):[],mx=top.length?top[0].sold:1;
 const kp=(v,l,c)=>`<div class="gzb-k${c?" gzt-"+c:""}"><b data-notr dir="ltr">${v}</b><span>${l}</span></div>`;
 const hd=`<div class="gzb-top gz-g"><div class="gzb-ph"><button class="bt s" type="button" data-sk="brback">→ كل الفروع</button><h2>${sn(ti)}</h2><span class="gzb-s gzb-${s}">${BRS[s]}</span><small>الترتيب <b data-notr>${fmt(i+1)}</b> من <b data-notr>${fmt(P0.BR.length)}</b> حسب الخسارة</small></div>
  <div class="gzb-ks">${kp(Math.round(p*100)+"%","نسبة التوفر",p>=.9?"o":p>=.75?"w":"r")}${kp(fmt(b.sold),"قطعة باعها")}${kp(fmt(zr),"صنفاً نفد وهو يبيعه",zr?"r":"")}${kp(gzN(b.lost),"قطعة تضيع يومياً",b.lost>=1?"r":"")}${kp(fmt(b.pcs),"قطعة من المستودع")}${kp(fmt(b.tp),"قطعة تحويل إليه")}</div>
  <div class="gz-act"><button class="bt s" type="button" data-sk="gzpg" data-t="need" data-s="${E(nm)}">🧺 نواقصه بالتفصيل</button><button class="bt s" type="button" data-sk="gzpg" data-t="bst" data-s="${E(nm)}">📋 رصيده كاملاً</button><button class="bt s" type="button" data-sk="gzpg" data-t="stale" data-s="${E(nm)}">💤 الراكد عنده</button></div></div>`;
 const det=`<div class="stk-card stk-bd" id="stk-bd"><div class="bdh"><h3>ماذا يحتاج الآن</h3><div class="stk-seg">${b.nb?`<button type="button" data-sk="hbk" data-v="n" class="${hk==="n"?"on":""}">📦 نواقص من المستودع <small data-notr>${fmt(b.nb.n)}</small></button>`:""}${b.tb?`<button type="button" data-sk="hbk" data-v="t" class="${hk==="t"?"on":""}">🔄 تحويل إليه <small data-notr>${fmt(b.tb.n)}</small></button>`:""}</div></div>${bb?(hk==="n"?hDetN(bb,can):hDetT(bb,can)):`<p>لا نواقص ولا تحويلات لهذا الفرع الآن 👌</p>`}</div>`;
 const tp=`<div class="stk-card gz-g"><h3>🏆 الأكثر مبيعاً عنده</h3>${top.length?`<div class="gz-bl">${top.map((r,j)=>`<div class="gz-bi"><span class="gz-m">${["🥇","🥈","🥉"][j]||`<i data-notr>${j+1}</i>`}</span><a href="#" data-sk="code" data-c="${E(r.k)}" class="gz-code" data-notr>${E(r.k)}</a><div class="gz-bar"><i class="gz-gg" style="width:${Math.max(4,Math.round(r.sold/mx*100))}%"></i></div><b data-notr>${fmt(r.sold)}</b><small>رصيده <b data-notr>${fmt(r.on)}</b></small></div>`).join("")}</div>`:`<p class="gz-p">لا مبيعات في هذه الفترة.</p>`}</div>`;
 return hd+det+tp;
}
function vBest(){const P0=homeParts();DASH=P0.DASH;if(!P0.openB)LASTX=null;
 return `<div class="tdy-vb">${P0.seg}<span class="sp"></span><button class="bt p" type="button" data-sk="hprn">🖨 صدّر ملخص اليوم</button></div>${P0.gap}${P0.chart}<div class="stk-dgrid">${P0.topC}${P0.lowC}</div>`}
// ⭐ إدارة الأصناف المهمة
async function saveImp(L){CFG.ov=(CFG.ov||[]).filter(o=>!(o&&o.t==="imp")).concat(L.length?[{t:"imp",k:"imp",s:L.join(",")}]:[]);HOMEC=null;paint(false);
 try{const fb=await FB(),c={min:N(CFG.min),keep:N(CFG.keep),slow:N(CFG.slow),days:N(CFG.days),stale:N(CFG.stale),ex:(CFG.ex||[]).slice(0,40),wh:String(CFG.wh||DEF.wh),ov:(CFG.ov||[]).slice(0,60),at:Date.now(),by:by().e};await fb.setDoc(fb.doc(X.db,"stk","cfg"),c);if(X.toast)X.toast("تم حفظ الأصناف المهمة ✅")}catch(e){if(X.toast)X.toast("تعذّر حفظ الأصناف المهمة")}}
// 🚫 (v405) الأكواد المخفية: صفحة الإدارة + ملاحظة تظهر في القوائم حتى لا يُنسى أن شيئاً مخفي
async function saveHid(L){CFG.ov=(CFG.ov||[]).filter(o=>!(o&&o.t==="hid")).concat(L.length?[{t:"hid",k:"hid",s:L.join(",")}]:[]);HOMEC=null;paint(false);
 try{const fb=await FB(),c={min:N(CFG.min),keep:N(CFG.keep),slow:N(CFG.slow),days:N(CFG.days),stale:N(CFG.stale),ex:(CFG.ex||[]).slice(0,40),wh:String(CFG.wh||DEF.wh),ov:(CFG.ov||[]).slice(0,60),at:Date.now(),by:by().e};await fb.setDoc(fb.doc(X.db,"stk","cfg"),c);if(X.toast)X.toast("تم حفظ الأكواد المخفية ✅")}catch(e){if(X.toast)X.toast("تعذّر حفظ الأكواد المخفية")}}
const hidNote=()=>{const n=hidList(CFG).length;return n?`<p class="stk-src stk-hidn">🚫 <b data-notr>${fmt(n)}</b> كوداً مخفياً لا يظهر هنا. <a href="#" data-sk="tab" data-t="hid">إدارة الأكواد المخفية</a></p>`:""};
const hidBtn=code=>{if(X.ro||!code||!DATA.code.has(code))return "";return hidSet(CFG).has(code)?`<button class="bt s" type="button" data-sk="hidx" data-c="${E(code)}">👁 أظهر الكود <bdi dir="ltr" data-notr>${E(code)}</bdi></button>`:`<button class="bt s" type="button" data-sk="hid1" data-c="${E(code)}" title="يختفي من النواقص وكل القوائم حتى تُظهره">🚫 أخفِ الكود <bdi dir="ltr" data-notr>${E(code)}</bdi></button>`};
function vHid(){const L=hidList(CFG),wh=DATA.sti.get(CFG.wh),can=!X.ro,ex=exSet(CFG,DATA),row=c=>{const ids=DATA.code.get(c)||[],o={has:ids.length>0,wh:0,br:0,sold:0};for(const ki of ids){const a=DATA.q[ki];if(!a)continue;for(let j=0;j<a.length;j+=4){if(ex.has(a[j]))continue;if(a[j]===wh)o.wh+=a[j+1];else o.br+=a[j+1];o.sold+=a[j+2]}}return o};
 LASTX=L.length?{name:"الأكواد-المخفية",head:["الكود","الوصف","في المستودع (النظام)","في الفروع","باع"],rows:()=>L.map(c=>{const r=row(c);return [c,nmOf(c)||"",r.wh,r.br,r.sold]})}:null;
 return `<div class="stk-card tdy-impf"><h3>🚫 الأكواد المخفية</h3><p>أكواد لا تريدها في قوائم العمل الآن: بضاعة تحتاج جرداً، أو موجودة في النظام وليست في الواقع.</p><ul><li><b>تختفي من:</b> نواقص الفروع، التحويلات المقترحة، نفد من المستودع، الراكد، الشراء المقترح، وأرقام «الملخّص» و«النواقص» ونسبة التوفر، والطلب المقترح المنشور للفروع.</li><li><b>تبقى في:</b> تقارير المبيعات، و«تحليل صنف» و«رصيد فرع» لو بحثت عنها بنفسك.</li><li><b>لا شيء يُحذف:</b> أظهر الكود في أي وقت فيرجع كما كان.</li></ul>${can?`<div class="tdy-add"><input type="text" id="stk-hid-in" dir="ltr" autocomplete="off" maxlength="4000" list="stk-codes" placeholder="اكتب كوداً أو الصق عدة أكواد من إكسل" aria-label="أكواد تُخفى"><button class="bt p" type="button" data-sk="hidadd">🚫 أخفِ</button></div><small>الفواصل: مسافة أو فاصلة أو سطر جديد. الحد ${fmt(HID_MAX)} كوداً. القائمة مشتركة لكل من يفتح تحليل المخزون.</small>`:`<small>لك صلاحية المشاهدة فقط: القائمة يعدّلها الأدمن أو مالك النظام.</small>`}</div>
 <div class="stk-card">${L.length?`<div class="stk-act" style="margin:0 0 8px"><b>${fmt(L.length)} كوداً</b><span class="sp" style="flex:1"></span><button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button>${can?`<button class="bt s" type="button" data-sk="hidclr">إظهار الكل</button>`:""}</div><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th class="n">في المستودع (النظام)</th><th class="n">في الفروع</th><th class="n">باع</th><th></th></tr></thead><tbody>${L.map(c=>{const r=row(c);return `<tr><td class="c" data-notr>${r.has?`<a href="#" data-sk="code" data-c="${E(c)}" style="color:inherit">${E(c)}</a>`:E(c)}${nmS(c)}</td><td class="n">${r.has?fmt(r.wh):"—"}</td><td class="n">${r.has?fmt(r.br):"—"}</td><td class="n">${r.has?fmt(r.sold):"—"}</td><td>${can?`<button class="bt s" type="button" data-sk="hidx" data-c="${E(c)}">👁 أظهره</button>`:""}</td></tr>`}).join("")}</tbody></table></div>`:`<p class="stk-em">لا أكواد مخفية.</p>`}</div>`}
// 🚨 (v418، 10 ديسمبر 2026، طلب محمد: «تنبيهات عاجلة… أحدد فرع معيّن وأكواد معيّنة أو توصل عند حد معيّن يجيلي إشعار عاجل»)
// كل واحد (الأدمن ومالك النظام فقط) يكتب تنبيهاته في stkal/{بريده} (لا يراها غيره)، وبرنامج الربط يفحصها كل دقيقة من نظام الشركة في ساعات العمل،
// والسيرفر يرسل إشعاراً عاجلاً لجواله بالجديد فقط، ويكتب ما نبّه به في stkals/{بريده}. الشرح الكامل في push-server/src/stkal.js
let AL=null,ALT=0;const AL_MAX=30;
const alMe=()=>String(X&&X.me&&X.me.e||"").toLowerCase();
async function alLoad(force){
 if(!X||X.ro||!alMe())return false;const now=Date.now();if(!force&&now-ALT<55000)return false;ALT=now;
 try{const fb=await FB(),a=await fb.getDoc(fb.doc(X.db,"stkal",alMe()));let f={};try{const s=await fb.getDoc(fb.doc(X.db,"stkals",alMe()));if(s.exists()&&s.data().f)f=s.data().f}catch(e){}
  const l=a.exists()&&Array.isArray(a.data().l)?a.data().l:[],ch=!AL||!!AL.err||JSON.stringify(AL.l)!==JSON.stringify(l)||JSON.stringify(AL.f)!==JSON.stringify(f);AL={l,f};return ch}
 catch(e){const err=e&&e.code==="permission-denied"?2:1;if(!AL||AL.err!==err){AL={l:[],f:{},err};return true}return false}}
async function alSave(L,ok){
 if(!X||X.ro)return false;const old=AL;AL={l:L,f:AL?AL.f:{}};paint(false);
 try{const fb=await FB();await fb.setDoc(fb.doc(X.db,"stkal",alMe()),{v:1,l:L,at:Date.now()});if(X.toast&&ok)X.toast(ok);ALT=0;return true}
 catch(e){AL=old;paint(false);if(X.toast)X.toast(e&&e.code==="permission-denied"?"تعذّر الحفظ: الصق القواعد الجديدة في Supabase":"تعذّر حفظ التنبيه، حاول مرة أخرى");return false}}
const alCodes=s=>{const o=[];String(s||"").split(/[\s,،;]+/).forEach(c=>{c=c.trim().slice(0,40);if(!c)return;if(DATA&&!DATA.code.has(c)&&DATA.code.has(c.toUpperCase()))c=c.toUpperCase();if(o.indexOf(c)<0)o.push(c)});return o};
function alGrab(){const f=UI.alf;if(!f)return;const v=id=>{const el=g(id);return el?el.value:null};
 const nm=v("sal-nm"),k=v("sal-k"),c=v("sal-c"),n=v("sal-n"),st=v("sal-st");if(nm!==null)f.nm=nm;if(k)f.k=k;if(c!==null)f.c=c;if(n!==null)f.n=n;if(st!==null)f.st=st;
 const lv=document.querySelector('input[name="sal-lv"]:checked');if(lv)f.lv=lv.value;const bm=document.querySelector('input[name="sal-bm"]:checked');if(bm)f.bm=bm.value}
// (10 ديسمبر، طلب محمد) المكان: أي فرع أو فروع يختارها (والمستودع منها)، ولكل كود ألوانه ومقاساته (بلا اختيار = الكل)
const alPlaces=()=>{const ex=new Set(CFG.ex||[]),L=stores(true).filter(s=>!ex.has(s));return CFG.wh&&DATA.sti.has(CFG.wh)?[CFG.wh].concat(L):L};
const alSzK=s=>{const n=parseFloat(s);return isNaN(n)?[1,0,String(s)]:[0,n,String(s)]};
function alVars(c){const cl=new Set(),z=new Set();for(const ki of DATA&&DATA.code.get(c)||[]){const k=DATA.k[ki];cl.add(k[1]);z.add(k[2])}
 return {cl:[...cl].sort(),z:[...z].sort((a,b)=>cmpK(alSzK(a),alSzK(b)))}}
async function alSubmit(){
 alGrab();const f=UI.alf;if(!f)return;const c=alCodes(f.c),n=Math.round(N(f.n)),T=m=>{if(X.toast)X.toast(m)};
 if(!c.length)return T("اكتب كوداً واحداً على الأقل");
 if(c.length>50)return T("خمسون كوداً على الأكثر في التنبيه الواحد");
 const bs=f.bm==="*"?null:f.bs.filter((b,i)=>f.bs.indexOf(b)===i).slice(0,40);
 if(bs&&!bs.length)return T("اختر فرعاً واحداً على الأقل");
 if(f.k!=="z"&&(!(n>=0&&n<=99999)||String(f.n).trim()===""))return T("اكتب الحد رقماً من 0 إلى 99999");
 if(f.k==="sold"&&n<1)return T("حد المبيعات قطعة واحدة على الأقل");
 const st=f.k==="lo"&&String(f.st==null?"":f.st).trim()!==""?Math.round(N(f.st)):0;if(f.k==="lo"&&String(f.st==null?"":f.st).trim()!==""&&!(st>=1&&st<=99999))return T("اكتب «نبّهني مرة أخرى» رقماً من 1 إلى 99999، أو اتركه فارغاً");
 const L=(AL?AL.l:[]).slice();if(!f.id&&L.length>=AL_MAX)return T("وصلت إلى الحد الأقصى ("+AL_MAX+") للتنبيهات");
 const x={id:f.id||(Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)).slice(-12),k:f.k,br:bs?bs.map(b=>String(b).slice(0,60)):"*",c,n:f.k==="z"?0:n,lv:f.lv==="s"?"s":"c"};
 const cs={};c.forEach(k=>{const o=f.cs&&f.cs[k];if(!o)return;const y={};["cl","z"].forEach(t=>{if(o[t]&&o[t].length)y[t]=o[t].slice(0,80).map(v=>String(v).slice(0,40))});if(y.cl||y.z)cs[k]=y});if(Object.keys(cs).length)x.cs=cs;if(st)x.st=st;
 const nm=String(f.nm||"").trim().slice(0,60);if(nm)x.nm=nm;const old=L.find(y=>y.id===x.id);if(old&&old.on===0)x.on=0;
 const i=L.findIndex(y=>y.id===x.id);if(i>=0)L[i]=x;else L.push(x);
 const miss=DATA?c.filter(y=>!DATA.code.has(y)):[];
 if(await alSave(L,"✅ حُفظ التنبيه، ويعمل خلال دقيقة أو اثنتين"+(miss.length?" · ليست في بيانات المخزون الآن: "+miss.slice(0,5).join("، "):""))){UI.alf=null;paint(false)}}
const alBr=b=>b===CFG.wh?`المستودع (<bdi dir="ltr" data-notr>${E(b)}</bdi>)`:`<bdi dir="ltr" data-notr>${E(b)}</bdi>`;
const alWhere=br=>{if(br==="*")return "أي فرع";const L=Array.isArray(br)?br:[br];return L.slice(0,3).map(alBr).join("، ")+(L.length>3?` <span data-notr>+${fmt(L.length-3)}</span>`:"")};
const alCsTxt=(x,c)=>{const o=x.cs&&x.cs[c];if(!o)return "";const p=[];if(o.cl&&o.cl.length)p.push(o.cl.map(v=>v||"—").join("، "));if(o.z&&o.z.length)p.push(o.z.join("، "));return p.length?" ("+E(p.join(" · "))+")":""};
function alDesc(x){const lv=x.lv==="s"?"كل لون ومقاس وحده":"الكود كله: كل الألوان والمقاسات معاً",w=alWhere(x.br);
 return (x.k==="z"?`ينبّهك إذا نفد الرصيد في ${w}`:x.k==="lo"?`ينبّهك إذا نزل الرصيد في ${w} إلى <b data-notr>${fmt(x.n)}</b> أو أقل`+(x.st?`، ثم مرة أخرى كلما نزل بمقدار <b data-notr>${fmt(x.st)}</b>`:""):`ينبّهك إذا بلغت مبيعات اليوم في ${w} <b data-notr>${fmt(x.n)}</b> قطعة أو أكثر`)+`<small class="sal-lvt">يحسب: ${lv}</small>`}
// تقدير من بيانات المنصة الحالية (للرصيد فقط): كم مكاناً ينطبق عليه الآن
function alNow(x){if(x.k==="sold"||!DATA||!DATA.has)return null;const wh=DATA.sti.get(CFG.wh),ex=exSet(CFG,DATA),any=x.br==="*",B=new Set(),G=new Map();
 if(!any)(Array.isArray(x.br)?x.br:[x.br]).forEach(b=>{const i=DATA.sti.get(b);if(i!==undefined)B.add(i)});
 for(const c of x.c){const f=x.cs&&x.cs[c];
  for(const ki of DATA.code.get(c)||[]){const kk=DATA.k[ki];if(f&&((f.cl&&f.cl.length&&f.cl.indexOf(kk[1])<0)||(f.z&&f.z.length&&f.z.indexOf(kk[2])<0)))continue;const a=DATA.q[ki];if(!a)continue;
   for(let j=0;j<a.length;j+=4){const s=a[j];if(any?(s===wh||ex.has(s)):!B.has(s))continue;const k=x.lv==="s"?s+"|"+ki:s+"|"+c;G.set(k,(G.get(k)||0)+a[j+1])}}
  if(!any&&x.lv==="c"&&DATA.code.has(c))B.forEach(b=>{if(!G.has(b+"|"+c))G.set(b+"|"+c,0)})}
 let n=0;const lim=x.k==="z"?0:x.n;G.forEach(v=>{if(v<=lim)n++});return n}
function alForm(){const f=UI.alf,sch=schOf(),P=alPlaces(),pick=f.bm!=="*",sel=new Set(f.bs),codes=alCodes(f.c).slice(0,50);
 const ck=(attrs,on,txt)=>`<label class="sal-ck"><input type="checkbox" ${attrs}${on?" checked":""}> ${txt}</label>`;
 const vc=c=>{if(!DATA.code.has(c))return `<div class="sal-vc"><div class="sal-vh"><b data-notr dir="ltr">${E(c)}</b><small>ليس في بيانات المخزون الآن</small></div></div>`;
  const V=alVars(c),o=f.cs[c]||{},on=(k,v)=>(o[k]||[]).indexOf(v)>=0,any=(o.cl&&o.cl.length)||(o.z&&o.z.length);
  const row=(k,lb,L)=>L.length>1||k==="cl"&&L[0]?`<div class="sal-vr"><em>${lb}</em>${L.map(v=>ck(`data-alcs="${E(c)}" data-f="${k}" value="${E(v)}"`,on(k,v),`<span data-notr dir="ltr">${E(v||"—")}</span>`)).join("")}</div>`:"";
  return `<div class="sal-vc"><div class="sal-vh"><b data-notr dir="ltr">${E(c)}</b>${nmS(c)}<small>${any?"":"كل الألوان والمقاسات"}</small>${any?`<button class="bt s" type="button" data-sk="alcsx" data-c="${E(c)}">الكل</button>`:""}</div>${row("cl","الألوان",V.cl)}${row("z","المقاسات",V.z)}</div>`};
 return `<div class="stk-card sal-f"><h3>${f.id?"✏️ تعديل التنبيه":"➕ تنبيه جديد"}</h3>
  <label class="sal-r sal-w"><span>نوع التنبيه</span><select id="sal-k" data-alf="k"><option value="lo"${f.k==="lo"?" selected":""}>الرصيد نزل إلى حد معيّن</option><option value="z"${f.k==="z"?" selected":""}>الكود نفد (الرصيد صفر)</option><option value="sold"${f.k==="sold"?" selected":""}>مبيعات اليوم وصلت عدداً معيّناً</option></select></label>
  <fieldset class="sal-lv sal-w"><legend>المكان</legend><label><input type="radio" name="sal-bm" value="*" data-alf="bm"${pick?"":" checked"}> أي فرع (غير المستودع)</label><label><input type="radio" name="sal-bm" value="pick" data-alf="bm"${pick?" checked":""}> فروع أختارها (فرع أو أكثر، والمستودع منها)</label></fieldset>
  ${pick?`<div class="sal-w sal-bh"><button class="bt s" type="button" data-sk="albAll">اختر الكل</button><button class="bt s" type="button" data-sk="albNone">إلغاء الكل</button><small>اخترت <b data-notr>${fmt(f.bs.length)}</b></small></div><div class="sal-bg sal-w">${P.map(s=>ck(`data-alfb="${E(s)}"`,sel.has(s),s===CFG.wh?`المستودع <bdi dir="ltr" data-notr>${E(s)}</bdi>`:`<bdi dir="ltr" data-notr>${E(s)}</bdi>`)).join("")}</div>`:""}
  <label class="sal-r sal-w"><span>الأكواد <small>(افصل بينها بمسافة أو فاصلة، حتى 50)</small></span><input type="text" id="sal-c" data-alf="c" dir="ltr" autocomplete="off" maxlength="2100" list="stk-codes" value="${E(f.c)}" placeholder="91001 15001"></label>
  ${codes.length?`<div class="sal-vs sal-w"><small class="sal-lvt">لكل كود: اختر ألواناً أو مقاسات بعينها، أو اتركه بلا اختيار ليشمل الكل.</small>${codes.map(vc).join("")}</div>`:""}
  ${f.k==="z"?"":`<label class="sal-r"><span>${f.k==="sold"?"عدد القطع المبيعة في اليوم":"الحد (ينبّهك عند هذا الرقم أو أقل)"}</span><input type="number" id="sal-n" data-alf="n" min="${f.k==="sold"?1:0}" max="99999" step="1" inputmode="numeric" value="${E(String(f.n))}"></label>`}
  ${f.k==="lo"?`<label class="sal-r"><span>نبّهني مرة أخرى كلما نزل بـ <small>(قطع، اختياري)</small></span><input type="number" id="sal-st" data-alf="st" min="1" max="99999" step="1" inputmode="numeric" value="${E(String(f.st||""))}" placeholder="مثلاً 5"></label>`:""}
  <fieldset class="sal-lv sal-w"><legend>يحسب</legend><label><input type="radio" name="sal-lv" value="c" data-alf="lv"${f.lv!=="s"?" checked":""}> الكود كله: كل الألوان والمقاسات معاً</label><label><input type="radio" name="sal-lv" value="s" data-alf="lv"${f.lv==="s"?" checked":""}> كل لون ومقاس وحده</label>${f.lva?`<small class="sal-lvt">اخترت ألواناً أو مقاسات بعينها، فتحوّل الحساب إلى «كل لون ومقاس وحده». يمكنك تغييره.</small>`:""}</fieldset>
  <label class="sal-r sal-w"><span>اسم للتنبيه <small>(اختياري، يظهر في الإشعار)</small></span><input type="text" id="sal-nm" data-alf="nm" maxlength="60" value="${E(f.nm)}" placeholder="مثلاً: شماغ الملقا"></label>
  <div class="sal-bt sal-w"><button class="bt p" type="button" data-sk="alsave">💾 احفظ التنبيه</button><button class="bt" type="button" data-sk="alcan">إلغاء</button><small>يُفحص كل دقيقة من ${hh(sch.from)} إلى ${hh(sch.to)}</small></div></div>
  <datalist id="stk-codes">${[...DATA.code.keys()].sort().slice(0,3000).map(c=>`<option value="${E(c)}">`).join("")}</datalist>`}
function vAl(){LASTX=null;
 if(!AL)return `<div class="stk-busy">جاري تحميل تنبيهاتك…</div>`;
 if(AL.err)return `<div class="stk-rep r">${AL.err===2?"التنبيهات العاجلة تحتاج لصق القواعد الجديدة في Supabase أولاً.":"تعذّر تحميل تنبيهاتك. تأكد من الإنترنت، وستُعاد المحاولة بعد دقيقة."}</div>`;
 const sch=schOf(),L=AL.l,on=L.filter(x=>x.on!==0).length;
 const card=x=>{const s=AL.f[x.id],hits=s&&Array.isArray(s.k)?s.k.length:0,nw=alNow(x),off=x.on===0;
  return `<div class="stk-card sal-c${off?" sal-off":""}"><div class="sal-h"><b>🚨 ${x.nm?`<span data-notr>${E(x.nm)}</span>`:{lo:"الرصيد نزل إلى حد",z:"نفد الرصيد",sold:"مبيعات اليوم"}[x.k]}</b>${off?`<span class="stl-p no">موقوف</span>`:hits?`<span class="stl-p late">ينطبق الآن على ${fmt(hits)}</span>`:`<span class="stl-p ok">✓ لا شيء الآن</span>`}</div>
   <p class="sal-d">${alDesc(x)}</p><div class="sal-cs" data-notr dir="ltr">${x.c.slice(0,12).map(c=>`<span>${E(c)}${alCsTxt(x,c)}</span>`).join("")}${x.c.length>12?`<span>+${x.c.length-12}</span>`:""}</div>
   ${s&&s.at?`<p class="sal-last">آخر إشعار ${E(lnAgo(s.at))}: <span data-notr>${E(s.t||"")}</span></p>`:""}${nw!==null&&!off&&!s?`<p class="sal-last">حسب آخر بيانات في المنصة: ${nw?`ينطبق على <b data-notr>${fmt(nw)}</b>`:"لا ينطبق على شيء"}</p>`:""}
   <div class="sal-bt"><button class="bt s" type="button" data-sk="aled" data-i="${E(x.id)}">✏️ تعديل</button><button class="bt s" type="button" data-sk="alon" data-i="${E(x.id)}">${off?"▶ شغّله":"⏸ أوقفه"}</button><button class="bt s" type="button" data-sk="aldel" data-i="${E(x.id)}">🗑 حذف</button></div></div>`};
 return `<div class="stk-card tdy-impf"><h3>🚨 التنبيهات العاجلة</h3><p>اختر فرعاً وأكواداً وحداً، ويصلك إشعار عاجل على جوالك لحظة الوصول إليه، حتى لو كانت المنصة مقفولة.</p><ul>
  <li><b>متى يُفحص:</b> كل دقيقة من ${hh(sch.from)} إلى ${hh(sch.to)} (ساعات عمل برنامج الربط)، مباشرة من نظام الشركة.</li>
  <li><b>مرة واحدة:</b> ينبّهك مرة لكل مكان، وإذا عاد الرصيد فوق الحد ثم نزل مرة أخرى ينبّهك من جديد. تنبيه المبيعات مرة في اليوم.</li>
  <li><b>أول حفظ:</b> إذا كان الرصيد تحت الحد فعلاً يصلك الإشعار خلال دقيقة أو اثنتين.</li>
  <li><b>خاصة بك:</b> لا يراها غيرك ولا تصل لغيرك. تأكد أن إشعارات المنصة مفعّلة على جوالك.</li></ul>
  ${UI.alf?"":`<div class="sal-bt"><button class="bt p" type="button" data-sk="alnew">➕ تنبيه جديد</button><small>${fmt(on)} يعمل من ${fmt(L.length)} · الحد ${AL_MAX}</small></div>`}</div>
 ${UI.alf?alForm():""}
 ${L.length?`<div class="sal-l">${L.map(card).join("")}</div>`:UI.alf?"":`<div class="stk-rep o">لا تنبيهات بعد. اضغط «تنبيه جديد» لتبدأ.</div>`}`}
function vImp(){const L=impList(CFG),H=dashCalc(),TD=tdCalc(H),wh=DATA.sti.get(CFG.wh),can=!X.ro;LASTX=L.length?{name:"الأصناف-المهمة",head:["الكود","في المستودع","في الفروع","باع","الحالة"],rows:()=>L.map(c=>{const r=impRow(c,wh,TD);return [c,r.wh,r.br,r.sold,r.txt]})}:null;
 return `<div class="stk-card tdy-impf"><h3>⭐ الأصناف المهمة</h3><p>أكواد تراها مهمة حتى لو كانت جديدة. المنصة تعاملها هكذا:</p><ul><li><b>الأولوية:</b> تظهر أولاً في «النواقص» وفي طلب كل فرع.</li><li><b>تنبيه أبكر:</b> تُعدّ «سينفد قريباً» حين يبقى منها ما يكفي <b data-notr>${fmt(H.T.soonImp)}</b> أيام (غيرها ${fmt(H.T.soon)} أيام)، وذيب ينبّهك.</li><li><b>تحويل أذكى:</b> لو ليست في مستودعك، يُقترح تحويلها حتى من فرع يبيعها ما دام عنده أكثر من ثلاثة أضعاف حاجته (ويبقى له ضعفها).</li></ul>${can?`<div class="tdy-add"><input type="text" id="stk-imp-in" dir="ltr" autocomplete="off" maxlength="4000" list="stk-codes" placeholder="اكتب كوداً أو الصق عدة أكواد من إكسل" aria-label="أكواد تُضاف للأصناف المهمة"><button class="bt p" type="button" data-sk="impadd">⭐ أضف</button></div><small>الفواصل: مسافة أو فاصلة أو سطر جديد. الحد ${fmt(IMP_MAX)} كوداً. القائمة مشتركة لكل من يفتح تحليل المخزون.</small>`:`<small>لك صلاحية المشاهدة فقط: القائمة يعدّلها الأدمن أو مالك النظام.</small>`}</div>
 <div class="stk-card">${L.length?`<div class="stk-act" style="margin:0 0 8px"><b>${fmt(L.length)} كوداً</b><span class="sp" style="flex:1"></span><button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button>${can?`<button class="bt s" type="button" data-sk="impclr">حذف الكل</button>`:""}</div><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th class="n">في المستودع</th><th class="n">في الفروع</th><th class="n">باع</th><th>الحالة الآن</th><th></th></tr></thead><tbody>${L.map(c=>{const r=impRow(c,wh,TD);return `<tr><td class="c" data-notr>${star()}${r.has?`<a href="#" data-sk="code" data-c="${E(c)}" style="color:inherit">${E(c)}</a>`:E(c)}${nmS(c)}</td><td class="n${r.has&&r.wh<=0?" z":""}">${r.has?fmt(r.wh):"—"}</td><td class="n">${r.has?fmt(r.br):"—"}</td><td class="n">${r.has?fmt(r.sold):"—"}</td><td><span class="tdy-p ${r.cls}">${r.txt}</span></td><td>${can?`<button class="bt s" type="button" data-sk="impx" data-c="${E(c)}" aria-label="حذف ${E(c)}">✕</button>`:""}</td></tr>`}).join("")}</tbody></table></div>`:`<p class="stk-em">لم تُضف أصنافاً مهمة بعد.</p>`}</div>`}
function impRow(c,wh,TD){const ids=DATA.code.get(c)||[],o={has:ids.length>0,wh:0,br:0,sold:0,txt:"ليس في ملف الكميات بعد",cls:"n"};if(!o.has)return o;const ex=exSet(CFG,DATA);
 for(const ki of ids){const a=DATA.q[ki];if(!a)continue;for(let j=0;j<a.length;j+=4){if(ex.has(a[j]))continue;if(a[j]===wh)o.wh+=a[j+1];else o.br+=a[j+1];o.sold+=a[j+2]}}
 const e=TD.im.get(c);if(!e){o.txt="سليم";o.cls="g"}else if(e.buy){o.txt="نفد من كل مكان: يحتاج شراء";o.cls="z"}else if(e.z){o.txt="نفد في "+fmt(e.z)+" صنف × فرع";o.cls="z"}else if(e.s){o.txt="سينفد قريباً في "+fmt(e.s);o.cls="s"}else{o.txt="ناقص في "+fmt(e.l);o.cls="l"}return o}
// 🐺 تنبيهات ذيب من المخزون: الأصناف المهمة التي نفدت أو ستنفد (لمن يكتب فقط، وبعد تحميل البيانات)
function stkAlerts(){if(!X||X.ro||!DATA||!DATA.has)return [];try{const H=dashCalc(),TD=tdCalc(H);let z=0,s=0;TD.im.forEach(e=>{if(e.z||e.buy)z++;else if(e.s)s++});const o=[];
  if(z)o.push({k:"stkimpz",t:"stk",n:z,x:"⭐ أصناف مهمة نفدت من فروع تبيعها",s:"",stk:"home"});if(s)o.push({k:"stkimps",t:"stk",n:s,x:"⭐ أصناف مهمة ستنفد قريباً",s:"",stk:"home"});return o}catch(e){return []}}
// 💬 أجوبة «اسأل» الجديدة (v392): لماذا نفد / المطلوب اليوم / ما سينفد / الأصناف المهمة / نسبة التوفر
const tdOk=a=>!!(a&&a.td&&(a.td!=="why"||a.code));
function tdAns(a){
 const H=dashCalc(),T=H.T,TD=tdCalc(H),m=tdMoney(H),open=`<button class="bt p" type="button" data-sk="tab" data-t="home">🧺 افتح «النواقص»</button>`,sti=a.store?DATA.sti.get(a.store):undefined;
 const box=(t,sum,body,btn)=>`<div class="stk-ai-ans rev"><div class="stk-card tdy-ans"><h3>${t}</h3><div class="say">🐺 ${sum}</div>${body||""}<div class="stk-act" style="margin:12px 0 0">${btn||open}</div></div></div>`;
 if(a.td==="why"){const S=codeStatus(DATA,CFG,T,a.code,{period:H.P,isBranch:ti=>isBr(DATA.st[ti])});if(!S)return "";const cH=`<bdi dir="ltr" data-notr>${E(a.code)}</bdi>`,nm=nmOf(a.code);
  const fix=r=>r.fw||r.ft.length?(r.fw?`📦 <b data-notr>${fmt(r.fw)}</b> من المستودع`:"")+(r.fw&&r.ft.length?" + ":"")+r.ft.map(x=>`🔄 <b data-notr>${fmt(x.n)}</b> من ${sn(x.src)}`).join(" + "):r.way>0?"":r.st==="z"||r.st==="s"||r.st==="l"?(S.wh<=0?"لا مستودع ولا فائض ← شراء":r.st==="z"?"المقاسات الناقصة تحتاج شراء":"—"):"";
  const why=r=>r.way>0?`في الطريق إليه <b data-notr>${fmt(r.way)}</b> قطعة من طلب مفتوح`:r.st==="z"?(r.on>0?"مقاسات نفدت عنده":"نفد عنده")+(r.fw>0?" والمستودع فيه: لم يُنشأ له طلب بعد":r.ft.length?(S.wh>0?" والمستودع لا يغطي مقاساته: يُحوَّل له من فرع آخر":" والمستودع خالٍ: يُحوَّل له من فرع آخر"):S.wh>0?" والمستودع لا يغطي مقاساته ولا فائض عند فرع":" ولا يوجد في المستودع ولا فائض عند فرع"):r.st==="s"?"سينفد قريباً بمعدل بيعه":r.st==="l"?"رصيده أقل من حد النواقص":r.st==="x"?"عنده كمية ولا يبيعها":"رصيده كافٍ";
  let sum;const one=sti!==undefined?S.rows.find(r=>r.ti===sti):null;
  if(a.store&&!one)sum=`الكود ${cH} لا رصيد له ولا مبيعات في ${sn(sti)}.`;
  else if(one)sum=`${cH} في ${sn(one.ti)}: الرصيد <b data-notr>${fmt(one.on)}</b> وباع <b data-notr>${fmt(one.sold)}</b>. <b>${why(one)}</b>.${fix(one)?" الحل: "+fix(one)+".":""} المستودع فيه <b data-notr>${fmt(S.wh)}</b>.`;
  else sum=`${cH}${nm?" ("+E(nm)+")":""}: المستودع فيه <b data-notr>${fmt(S.wh)}</b> والفروع <b data-notr>${fmt(S.on)}</b>. ${S.n.z?`نفد في <b data-notr>${fmt(S.n.z)}</b> فرع`:"لم ينفد في أي فرع"}${S.n.s?` · سينفد قريباً في <b data-notr>${fmt(S.n.s)}</b>`:""}${S.n.l?` · ناقص في <b data-notr>${fmt(S.n.l)}</b>`:""}${S.n.x?` · <b data-notr>${fmt(S.n.x)}</b> فرع عنده كمية لا يبيعها`:""}. ${S.n.z+S.n.s+S.n.l?(S.wh>0?"<b>المستودع عنده، فالحل إرسال من المستودع.</b>":S.rows.some(r=>r.ft.length)?"<b>المستودع خالٍ، فالحل تحويل من الفروع التي لا تبيعه.</b>":"<b>لا مستودع ولا فائض، فالحل الشراء.</b>"):"<b>التوزيع سليم الآن.</b>"}`;
  const R=one?[one]:S.rows.slice(0,60);
  LASTX={name:"حالة-"+a.code,head:["الفرع","الرصيد","في الطريق","باع","الحالة","السبب","الحل"],rows:()=>S.rows.map(r=>[DATA.st[r.ti],r.on,r.way,r.sold,(r.st==="z"&&r.on>0?"نفدت مقاسات":ST_LB[r.st][0]),why(r).replace(/<[^>]+>/g,""),fix(r).replace(/<[^>]+>/g,"")]),prn:{ttl:"حالة الكود "+a.code+" في الفروع",sub:"المستودع "+fmt(S.wh)+" · الفروع "+fmt(S.on)}};
  return box(`${S.imp?star():""}لماذا؟ الكود ${cH}`,sum,`<div class="tw"><table class="stk-t"><thead><tr><th>الفرع</th><th class="n">الرصيد</th><th class="n">باع</th><th>الحالة</th><th>السبب</th><th>الحل</th></tr></thead><tbody>${R.map(r=>`<tr><td><b>${sn(r.ti)}</b></td><td class="n${r.on<=0?" z":""}">${fmt(r.on)}${r.way?` <small class="off">+${fmt(r.way)}</small>`:""}</td><td class="n">${fmt(r.sold)}</td><td>${r.st==="z"&&r.on>0?`<span class="tdy-p z">نفدت مقاسات <b data-notr>${fmt(r.zero)}</b></span>`:stPill(r.st)}</td><td class="tdy-wr">${why(r)}</td><td class="tdy-wr">${fix(r)}</td></tr>`).join("")}</tbody></table></div>`,`${open}<button class="bt" type="button" data-sk="code" data-c="${E(a.code)}">🔍 تحليل الصنف كاملاً</button><button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button>`)}
 if(a.td==="soon"){const L=[];for(const b of T.br){if(sti!==undefined&&b.ti!==sti)continue;for(const l of b.L)if(l.st==="s")L.push(l)}L.sort((p,r)=>(r.imp?1:0)-(p.imp?1:0)||p.left-r.left);
  LASTX=L.length?{name:"سينفد-قريباً",head:["الفرع","الكود","اللون","المقاس","رصيده","يكفي (يوم)","يأتي من","الكمية"],rows:()=>L.map(l=>{const x=DATA.k[l.ki];return [DATA.st[l.ti],x[0],x[1],x[2],l.on,Math.round(l.left*10)/10,l.cat==="a"?"المستودع":DATA.st[l.src],l.n]}),prn:{ttl:"أصناف ستنفد قريباً",sub:fmt(L.length)+" سطراً"}}:null;
  return box("ما سينفد قريباً"+(a.store?" في "+sn(sti):""),L.length?`<b data-notr>${fmt(L.length)}</b> صنفاً سينفد خلال ${fmt(T.soon)} أيام بمعدل بيعه الحالي (والمهم خلال ${fmt(T.soonImp)}). كلها لها حل جاهز في طلبات اليوم.`:"لا شيء سينفد قريباً مما له حل الآن 👌",L.length?`<div class="tw"><table class="stk-t"><thead><tr><th>الفرع</th><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">رصيده</th><th>يكفي</th><th>يأتي من</th><th class="n">الكمية</th></tr></thead><tbody>${L.slice(0,60).map(l=>`<tr><td>${sn(l.ti)}</td>${kCells(l.ki).replace('<td class="c" data-notr>','<td class="c" data-notr>'+(l.imp?star():""))}<td class="n">${fmt(l.on)}</td><td>${stPill("s",leftT(l))}</td><td>${srcT(l)}</td><td class="n">${fmt(l.n)}</td></tr>`).join("")}</tbody></table></div>${L.length>60?`<p class="stk-src">معروض أول 60 من ${fmt(L.length)}. الإكسل يشمل الكل.</p>`:""}`:"",`${open}${L.length?`<button class="bt" type="button" data-sk="xls">⬇️ إكسل</button>`:""}`)}
 if(a.td==="imp"){const A=[...TD.im.values()];LASTX=null;if(!T.impN)return box("⭐ الأصناف المهمة","لم تحدّد أصنافاً مهمة بعد. أضفها لتأخذ الأولوية وأنبّهك قبل أن تنفد.","",`<button class="bt p" type="button" data-sk="tab" data-t="imp">⭐ أضف أصنافك المهمة</button>`);
  return box("⭐ أصنافك المهمة",A.length?`<b data-notr>${fmt(A.length)}</b> من ${fmt(T.impN)} تحتاج تصرفاً الآن.`:`كل أصنافك المهمة (${fmt(T.impN)}) سليمة الآن 👌`,A.length?`<div class="tdy-list">${A.map(x=>`<div class="tdy-it im"><div class="c">${star()}<a href="#" data-sk="code" data-c="${E(x.code)}"><bdi dir="ltr" data-notr>${E(x.code)}</bdi></a><span data-notr>${E(nmOf(x.code)||"")}</span></div><div class="why">${x.buy?"نفد من كل مكان: يحتاج شراء":(x.z?"نفد في "+fmt(x.z)+" صنف × فرع":"")+(x.z&&x.s?" · ":"")+(x.s?"سينفد قريباً في "+fmt(x.s):"")+(!x.z&&!x.s?"ناقص في "+fmt(x.l):"")}</div><div class="a"><button class="bt s" type="button" data-sk="ex" data-x="${E("لماذا نفد "+x.code)}">لماذا؟</button></div></div>`).join("")}</div>`:"",`${open}<button class="bt" type="button" data-sk="tab" data-t="imp">إدارة القائمة</button>`)}
 if(a.td==="avail"){const AV=H.AV,R=[...AV.by.entries()].filter(e=>sti===undefined||e[0]===sti).map(e=>({ti:e[0],sell:e[1].sell,out:e[1].out,p:e[1].sell?1-e[1].out/e[1].sell:1})).sort((p,r)=>p.p-r.p);
  LASTX={name:"نسبة-التوفر",head:["الفرع","أصناف يبيعها","نفد منها","نسبة التوفر %"],rows:()=>R.map(r=>[DATA.st[r.ti],r.sell,r.out,Math.round(r.p*100)])};
  return box("نسبة التوفر في الفروع",`النسبة الكلية <b data-notr dir="ltr">${Math.round(AV.pct*100)}%</b>: من <b data-notr>${fmt(AV.sell)}</b> صنفاً × فرع باعها الفروع هذه السنة، <b data-notr>${fmt(AV.out)}</b> رصيدها الآن صفر.`,`<div class="tw"><table class="stk-t"><thead><tr><th>الفرع</th><th class="n">أصناف يبيعها</th><th class="n">نفد منها</th><th class="n">نسبة التوفر</th></tr></thead><tbody>${R.slice(0,40).map(r=>`<tr><td><b>${sn(r.ti)}</b></td><td class="n">${fmt(r.sell)}</td><td class="n${r.out?" z":""}">${fmt(r.out)}</td><td class="n" data-notr dir="ltr">${Math.round(r.p*100)}%</td></tr>`).join("")}</tbody></table></div>`,`${open}<button class="bt" type="button" data-sk="tab" data-t="brh">🏬 صحة الفروع</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button>`)}
 if(a.td==="today"){const L=tdLost(H,T.lost,TD.tot);LASTX=null;
  return box("طلبات اليوم",`${T.br.length?`<b data-notr>${fmt(T.br.length)}</b> فرعاً له طلب جاهز`:"لا فروع تحتاج شيئاً الآن"}${L.big?`، ويضيع يومياً <b data-notr dir="ltr">${L.v}</b> ${L.u}${m?" تقريباً":""}`:""}. ${T.br[0]?`ابدأ بـ${sn(T.br[0].ti)}.`:""}`,`<div class="tdy-list">${TQ.map(q=>{const c=T.cat[q[0]];return `<div class="tdy-it"><div class="c"><b>${q[1]} ${q[2]}</b></div><div class="why"><b data-notr>${fmt(c.n)}</b> ${q[0]==="d"?"كوداً":"صنفاً"} · نفد <b data-notr>${fmt(c.z)}</b>${q[0]==="a"?` · سينفد قريباً <b data-notr>${fmt(c.s)}</b>`:""}</div><div class="a"><span class="tdy-p n">${q[3]}</span></div></div>`}).join("")}</div>`)}
 return "";
}
function homeParts(){
 const H=dashCalc(),dp=H.dp,S=H.S,PL=H.PL,R=H.R,CK=chkLoad(),DN=doneMaps(),end=qEnd(),an=ANIMK!==H.k+"|"+UI.hx;ANIMK=H.k+"|"+UI.hx;PLN=PL;
 const A=an?" an":"",cl=c=>`<a href="#" data-sk="code" data-c="${E(c)}" style="color:inherit" data-notr><bdi dir="ltr">${E(c)}</bdi></a>`;
 const isDone=(s,ti)=>!!CK[s+":"+ti]||(s==="n"?DN.n:DN.t).has(cd(DATA.st[ti])),bDone=b=>!!CK["b:"+b.ti]||((!b.nb||isDone("n",b.ti))&&(!b.tb||isDone("t",b.ti)));
 const zeroAll=PL.need.reduce((a,b)=>a+b.zero,0),give=PL.need.reduce((a,b)=>a+b.pcs,0),trp=H.pairs.reduce((a,p)=>a+p.pcs,0),lostAll=PL.need.reduce((a,b)=>a+b.lost,0)+PL.tr.reduce((a,b)=>a+b.lost,0);
 const pv=H.prev!==null?dpct(S.tot,H.prev):null;
 // الفروع
 const BR=S.br.filter(b=>isBr(DATA.st[b.ti])).map(b=>{const nb=H.need.get(b.ti),tb=H.trb.get(b.ti);return {ti:b.ti,sold:b.sold,on:b.on,n:nb?nb.n:0,zero:(nb?nb.zero:0)+(tb?tb.zero:0),lost:(nb?nb.lost:0)+(tb?tb.lost:0),pcs:nb?nb.pcs:0,tp:tb?tb.pcs:0,nb,tb,sell:H.sellN.get(b.ti)||0}}).sort((p,r)=>r.lost-p.lost||r.zero-p.zero||r.sold-p.sold);
 const stt=b=>b.lost>=1||b.zero>=10?"bad":b.n||b.tp?"warn":"good",ok=BR.filter(b=>stt(b)==="good").length,nNeed=BR.filter(b=>b.nb||b.tb).length,nDone=BR.filter(b=>(b.nb||b.tb)&&bDone(b)).length;
 const top20=S.top.slice(0,20),avail=top20.filter(a=>a.wh>0).length;
 // 1) الرأس
 const seg=`<div class="stk-seg stk-dseg" role="tablist">${(dHas()?[["m","هذا الشهر"],["30","آخر 30 يوماً"],["ytd","من أول السنة"]]:[["ytd","من أول السنة"]]).map(a=>`<button type="button" data-sk="hdp" data-v="${a[0]}" class="${dp.k===a[0]?"on":""}">${a[1]}</button>`).join("")}</div>`;
 const hero=`<div class="stk-dhero${A}"><div class="hx"><h2>لوحة اليوم</h2><p>أرصدة حتى نهاية <b data-notr dir="ltr">${E(end)}</b> · المبيعات ${dp.lb}</p></div><div class="hs"><div class="hn"><b data-notr dir="ltr">${fmt(S.tot)}</b><span>قطعة مباعة</span>${pv!==null?`<em class="${pv>=0?"up":"dn"}" data-notr dir="ltr">${pv>=0?"▲":"▼"} ${Math.abs(pv)}%</em>`:""}</div><div class="hn"><b data-notr dir="ltr">${lostAll>=0.95?fmt(lostAll):lostAll>0?"<1":"0"}</b><span>قطعة تخسرها الفروع يومياً</span></div></div><div class="ha">${seg}<button class="bt p" type="button" data-sk="hprn">🖨 صدّر الملخص</button></div></div>`;
 // 2) الحلقات
 const rings=`<div class="stk-rgs">${ring(BR.length?ok/BR.length:1,`${BR.length?Math.round(ok/BR.length*100):100}%`,`${fmt(ok)} من ${fmt(BR.length)} فرع`,"فروع بلا أصناف نافدة تُباع",ok/(BR.length||1)>=.7?"#6f7d45":ok/(BR.length||1)>=.4?"#d99a1c":"#c4362b",null,an)}
  ${ring(H.shN?H.shG/H.shN:1,`${H.shN?Math.round(H.shG/H.shN*100):100}%`,`${fmt(H.shG)} من ${fmt(H.shN)} قطعة`,"نواقص الفروع يغطيها المستودع","#8a5a83",["hgo","need"],an)}
  ${ring(top20.length?avail/top20.length:1,`${fmt(avail)}/${fmt(top20.length)}`,"متوفر في المستودع","الأكثر مبيعاً المتوفر لديك","#4cc0d1",["hgo","buy"],an)}
  ${ring(nNeed?nDone/nNeed:1,`${fmt(nDone)}/${fmt(nNeed)}`,"فرع أنهيته","إنجازك اليوم","#6f7d45",null,an,"يزيد كلما علّمت فرعاً أو أنشأت طلبه")}</div>`;
 // 3) البطاقات الصغيرة
 const mk=(ic,v,l,cls,go)=>`<div class="stk-mk ${cls||""}"${go?` data-sk="${go[0]}" data-t="${go[1]}" role="button" tabindex="0"`:""}><i aria-hidden="true">${ic}</i><div><b data-notr dir="ltr">${v}</b><span>${l}</span></div></div>`;
 const mini=`<div class="stk-mks">${mk("🧺",fmt(PL.need.length),"فرع يحتاج تزويداً","",["hgo","need"])}${mk("⛔",fmt(zeroAll),"صنف نفد وهو يُباع","bad",["hgo","need"])}${mk("🔄",fmt(trp),"قطعة تحويل مقترحة","",["hgo","tr"])}${mk("🛒",fmt(R.rows.length),"كود يحتاج شراء","warn",["hgo","buy"])}</div>`;
 // 4) المبيعات يوماً بيوم
 let chart="";if(H.ser&&H.ser.d.length){const d=H.ser.d,mx=d.reduce((m,x)=>Math.max(m,x[1]),1),sum=d.reduce((a,x)=>a+x[1],0),avg=sum/d.length,best=d.reduce((b,x)=>x[1]>b[1]?x:b,d[0]);
  chart=`<div class="stk-card stk-dch${A}"><div class="chh"><h3>📈 المبيعات يوماً بيوم</h3><small>${dp.P?dp.lb:"آخر 30 يوماً"} · المتوسط <b data-notr>${fmt(avg)}</b> قطعة/يوم · أعلى يوم <b data-notr dir="ltr">${E(dm(best[0]))}</b> (<b data-notr>${fmt(best[1])}</b>)</small></div>${H.ser.ok?"":`<p class="off">⚠️ بعض أيام هذه الفترة لم يُرفع ملف تاريخها.</p>`}<div class="cols" style="--n:${d.length}">${d.map((x,i)=>`<div class="c${x[0]===best[0]?" hi":""}" title="${E(x[0])}: ${fmt(x[1])}"><i style="height:${Math.max(2,Math.round(x[1]/mx*100))}%;animation-delay:${an?i*18:0}ms"></i></div>`).join("")}</div><div class="cx" data-notr dir="ltr"><span>${E(dm(d[0][0]))}</span><span>${E(dm(d[d.length-1][0]))}</span></div></div>`}
 // 5) بطاقات الفروع (+ تفاصيل الفرع المفتوح)
 const can=!X.ro,openB=UI.hx!==undefined&&UI.hx!==""?BR.find(b=>String(b.ti)===String(UI.hx)):null;
 if(UI.hx&&!openB)UI.hx="";
 const bcard=(b,i)=>{const s=stt(b),dn=(b.nb||b.tb)&&bDone(b),on=openB&&openB.ti===b.ti,av=H.AV&&H.AV.by.get(b.ti),zr=av?av.out:b.zero,share=av?(av.sell>0?Math.max(0,1-av.out/av.sell):1):b.sell>0?Math.max(0,1-b.zero/b.sell):1;
  return `<div class="stk-bc ${s}${dn?" dn":""}${on?" on":""}${A}" style="animation-delay:${an?Math.min(i,16)*35:0}ms" data-sk="hbx" data-v="${b.ti}" role="button" tabindex="0" aria-expanded="${on?"true":"false"}">
   <div class="bt1"><span class="rk" data-notr>${i+1}</span><b>${sn(b.ti)}</b>${b.nb||b.tb?`<label class="ck" title="تم"><input type="checkbox" data-hck="b:${b.ti}"${dn?" checked":""} aria-label="تم"></label>`:`<span class="okb">✓</span>`}</div>
   <div class="bt2"><div class="mr"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="b"/><circle cx="60" cy="60" r="52" class="f${A}" style="stroke-dasharray:${RCF.toFixed(1)};stroke-dashoffset:${(RCF*(1-share)).toFixed(1)}"/></svg><em data-notr dir="ltr">${Math.round(share*100)}%</em></div>
   <ul><li><b data-notr>${fmt(b.sold)}</b> باع</li><li class="${zr?"z":""}"><b data-notr>${fmt(zr)}</b> نفد ويبيعه</li><li><b data-notr>${b.lost>=0.95?fmt(b.lost):b.lost>0?"&lt;1":"0"}</b> يخسر/يوم</li></ul></div>
   <div class="bt3">${b.pcs?`<span class="tg n">📦 <b data-notr>${fmt(b.pcs)}</b> من المستودع</span>`:""}${b.tp?`<span class="tg t">🔄 <b data-notr>${fmt(b.tp)}</b> تحويل</span>`:""}${!b.pcs&&!b.tp?`<span class="tg g">لا شيء مطلوب 👌</span>`:""}</div></div>`};
 let drawer="";if(openB){const hk=UI.hk==="t"&&openB.tb?"t":openB.nb?"n":"t",bb=hk==="t"?openB.tb:openB.nb;
  if(bb&&hk==="n")LASTX={name:"نواقص-"+cd(DATA.st[bb.ti]),head:["الكود","اللون","المقاس","رصيد الفرع","باع","في المستودع","يُرسل له"],rows:()=>srtPri(bb.lines).map(l=>{const x=DATA.k[l.ki];return [x[0],x[1],x[2],l.on,l.sold,l.wh,l.give]}),prn:{ttl:"نواقص فرع "+DATA.st[bb.ti],sub:fmt(bb.n)+" صنف · "+fmt(bb.pcs)+" قطعة من المستودع",ask:1}};
  else if(bb)LASTX={name:"تحويلات-إلى-"+cd(DATA.st[bb.ti]),head:["يأخذ من فرع","الكود","اللون","المقاس","رصيد المُرسِل","باع المُرسِل","رصيد الفرع","باع","الكمية","الثقة"],rows:()=>bb.lines.map(l=>{const x=DATA.k[l.ki];return [DATA.st[l.src],x[0],x[1],x[2],l.fon,l.fsold,l.ton,l.tsold,l.n,l.sure?"مؤكد":"راجعه"]}),prn:{ttl:"تحويلات إلى فرع "+DATA.st[bb.ti],sub:fmt(bb.pcs)+" قطعة من "+fmt(bb.srcs)+" فرع",ask:1}};
  drawer=`<div class="stk-card stk-bd${A}" id="stk-bd"><div class="bdh"><h3>${sn(openB.ti)}</h3><div class="stk-seg">${openB.nb?`<button type="button" data-sk="hbk" data-v="n" class="${hk==="n"?"on":""}">📦 نواقص من المستودع <small data-notr>${fmt(openB.nb.n)}</small></button>`:""}${openB.tb?`<button type="button" data-sk="hbk" data-v="t" class="${hk==="t"?"on":""}">🔄 تحويل إليه <small data-notr>${fmt(openB.tb.n)}</small></button>`:""}</div><span class="sp"></span><button class="bt s" type="button" data-sk="hbx" data-v="${openB.ti}">✕ إغلاق</button></div>${bb?(hk==="n"?hDetN(bb,can):hDetT(bb,can)):`<p>لا نواقص ولا تحويلات لهذا الفرع الآن 👌</p>`}</div>`}
 const brs=`<div class="stk-sec"><h3>🏬 الفروع <small>الأحمر أولاً: ابدأ به · الدائرة = نسبة المتوفر عنده من الأصناف التي يبيعها · اضغط الفرع لتفتح أصنافه وتنشئ طلبه</small></h3><div class="stk-bcs">${BR.map(bcard).join("")}</div>${drawer}</div>`;
 // 6) الأكثر والأقل مبيعاً
 const top=S.top.slice(0,10),mx=top.length?top[0].sold:1,md=["🥇","🥈","🥉"];
 const topC=`<div class="stk-card stk-hb${A}"><h3>🏆 الأكثر مبيعاً <small>${dp.lb}</small></h3>${top.length?top.map((a,i)=>`<div class="hbr" style="animation-delay:${an?i*50:0}ms"><span class="m">${md[i]||`<i data-notr>${i+1}</i>`}</span><div class="hbx"><div class="hbt">${cl(a.code)}<small data-notr>${E(vnOf(a.vi)||"")}</small><b data-notr>${fmt(a.sold)}</b></div><div class="tr"><i style="width:${Math.max(3,Math.round(a.sold/mx*100))}%"></i></div>${a.wh<=0?`<small class="z">المستودع خالٍ منه</small>`:`<small>في المستودع <b data-notr>${fmt(a.wh)}</b></small>`}</div></div>`).join(""):`<p>لا مبيعات في هذه الفترة.</p>`}</div>`;
 const low=S.low.slice(0,8),lmx=low.reduce((m,a)=>Math.max(m,a.on+a.wh),1);
 const lowC=`<div class="stk-card stk-hb lw${A}"><h3>🐢 الأقل مبيعاً وعنده رصيد <small>${dp.lb}</small></h3>${low.length?low.map((a,i)=>`<div class="hbr" style="animation-delay:${an?i*50:0}ms"><span class="m">💤</span><div class="hbx"><div class="hbt">${cl(a.code)}<small data-notr>${E(vnOf(a.vi)||"")}</small><b data-notr>${fmt(a.on+a.wh)}</b></div><div class="tr"><i style="width:${Math.max(3,Math.round((a.on+a.wh)/lmx*100))}%"></i></div><small>رصيد <b data-notr>${fmt(a.on+a.wh)}</b> · باع <b data-notr class="${a.sold<=0?"z":""}">${fmt(a.sold)}</b></small></div></div>`).join("")+`<button class="bt s" type="button" data-sk="hgo" data-t="stale">💤 الراكد بالتفصيل</button>`:`<p>لا شيء.</p>`}</div>`;
 // 7) التحويلات المقترحة
 const trC=`<div class="stk-sec"><h3>🔄 تحويلات مقترحة <small>من فرع عنده الصنف ولا يبيعه إلى فرع يبيعه ونفد عنده</small></h3>${H.pairs.length?`<div class="stk-tcs">${H.pairs.slice(0,8).map((p,i)=>`<div class="stk-tc${A}" style="animation-delay:${an?i*40:0}ms" data-sk="hprv" data-f="${E(DATA.st[p.src])}" data-d="${E(DATA.st[p.dst])}" role="button" tabindex="0"><div class="fr">${sn(p.src)}</div><div class="ar"><b data-notr>${fmt(p.pcs)}</b><span>قطعة</span><i aria-hidden="true">←</i></div><div class="to">${sn(p.dst)}</div><small><b data-notr>${fmt(p.n)}</b> صنف${p.sure?` · <span class="ok"><b data-notr>${fmt(p.sure)}</b> مؤكد</span>`:""}</small></div>`).join("")}</div><button class="bt s" type="button" data-sk="hgo" data-t="tr">كل التحويلات (${fmt(H.pairs.length)} زوجاً)</button>`:`<p class="off">لا تحويلات ممكنة الآن 👌</p>`}</div>`;
 // 8) الشراء
 const empty=R.rows.filter(c=>c.wh<=0).sort((p,r)=>r.sold-p.sold).slice(0,8);
 const buyC=empty.length?`<div class="stk-sec"><h3>🛒 يُباع والمستودع خالٍ منه <small>الأعلى مبيعاً أولاً</small></h3><div class="stk-chs">${empty.map(c=>`<a href="#" class="stk-chip" data-sk="code" data-c="${E(c.code)}"><bdi dir="ltr" data-notr>${E(c.code)}</bdi><small>باع <b data-notr>${fmt(c.sold)}</b></small></a>`).join("")}<button class="bt s" type="button" data-sk="hgo" data-t="buy">🛒 قائمة الشراء كاملة (${fmt(R.rows.length)})</button></div></div>`:"";
 const tips=[`فروع بلا أصناف نافدة تُباع: <b>${BR.length?Math.round(ok/BR.length*100):100}%</b> (${fmt(ok)} من ${fmt(BR.length)} فرع).`,`نواقص الفروع يغطيها المستودع: <b>${H.shN?Math.round(H.shG/H.shN*100):100}%</b> (${fmt(H.shG)} من ${fmt(H.shN)} قطعة).`,`الأكثر مبيعاً متوفر في المستودع: <b>${fmt(avail)} من ${fmt(top20.length)}</b> كوداً.`,`الفروع تخسر حوالي <b>${lostAll>=0.95?fmt(lostAll):lostAll>0?"أقل من 1":"0"}</b> قطعة مبيعات يومياً بسبب أصناف نفدت عندها.`].concat(BR[0]&&stt(BR[0])==="bad"?[`ابدأ بفرع ${sn(BR[0].ti)}.`]:[]);
 DASH={dp,S,PL,R,pairs:H.pairs,BR,pv,zeroAll,give,trp,isDone,ok,nNeed,nDone,avail,top20:top20.length,shN:H.shN,shG:H.shG,lostAll,tips};
 if(!openB)LASTX=null;
 return {hero,seg,gap:dp.P&&!H.dcov.ok?gapNote(dp.P):"",rings,mini,chart,brs,topC,lowC,trC,buyC,BR,bDone,isDone,stt,openB,DASH};
}
// 🖨 الملخص بنفس شكل اللوحة على ورقة A4 (احفظه PDF من نافذة الطباعة)
function printDash(){
 const tell=m=>{if(X&&X.toast)X.toast(m)},pa=document.getElementById("pa");if(!pa||!DASH){tell("الطباعة غير متاحة هنا");return}
 const d=DASH,q=META&&META.q,nm=ti=>E(DATA.st[ti]),box=(v,l,c)=>`<div class="pk${c?" "+c:""}"><b>${E(v)}</b><span>${l}</span></div>`;
 const pv=d.pv===null?"":` (${d.pv>0?"+":""}${d.pv}%)`;
 const tr=(cells)=>"<tr>"+cells.map(c=>"<td>"+c+"</td>").join("")+"</tr>";
 const tbl=(h,rows)=>rows.length?`<table class="pt"><thead><tr>${h.map(x=>"<th>"+x+"</th>").join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`:"<p>لا شيء.</p>";
 pa.className="stkp stkd";
 pa.innerHTML=`<div class="ph"><h2>ملخص المخزون اليومي</h2><div><b>تاسومة</b> · تحليل المخزون</div></div>
 <p class="pi">تاريخ الطباعة: ${E(today())}${q&&q.at?" · أرصدة ملف: "+E(dts(q.at)):""} · المبيعات: ${d.dp.lb}</p>
 <div class="pks">${box(fmt(d.S.tot)+pv,"قطعة مباعة","k")}${box(fmt(d.PL.need.length),"فرع يحتاج تزويداً",d.PL.need.length?"w":"")}${box(fmt(d.zeroAll),"صنف نفد ويُباع",d.zeroAll?"r":"")}${box(fmt(d.give),"قطعة يغطيها المستودع")}${box(fmt(d.trp),"قطعة تحويل مقترحة")}${box(fmt(d.R.rows.length),"كود يحتاج شراء")}</div>
 ${(d.tips||[]).length?`<div class="pb"><h3>ما تحتاج معرفته اليوم</h3><ul>${d.tips.map(t=>"<li>"+t.replace(/<(?!\/?(?:b|bdi)\b)[^>]*>/g,"")+"</li>").join("")}</ul></div>`:""}
 <div class="pg2"><div class="pb"><h3>ابدأ بهذه الفروع (نواقص من المستودع)</h3>${tbl(["#","الفرع","نفد ويبيعه","يخسر/يوم","قطع من المستودع","تم"],d.PL.need.slice(0,12).map((b,i)=>tr([i+1,nm(b.ti),fmt(b.zero),lostT(b),fmt(b.pcs),d.isDone("n",b.ti)?"✓":""])))}</div>
 <div class="pb"><h3>تحويلات مقترحة</h3>${tbl(["من","إلى","أصناف","قطع"],d.pairs.slice(0,12).map(p=>tr([nm(p.src),nm(p.dst),fmt(p.n),fmt(p.pcs)])))}</div></div>
 <div class="pg2"><div class="pb"><h3>الأكثر مبيعاً · ${d.dp.lb}</h3>${tbl(["#","الكود","باع","المستودع"],d.S.top.map((a,i)=>tr([i+1,E(a.code),fmt(a.sold),fmt(a.wh)])))}</div>
 <div class="pb"><h3>الأقل مبيعاً وعنده رصيد</h3>${tbl(["الكود","الرصيد","باع"],d.S.low.map(a=>tr([E(a.code),fmt(a.on+a.wh),fmt(a.sold)])))}</div></div>
 <div class="pb"><h3>الفروع: المبيعات والنواقص</h3>${tbl(["الفرع","المبيعات","نفد ويبيعه","يخسر/يوم","من المستودع","تحويل إليه"],d.BR.map(b=>tr([nm(b.ti),fmt(b.sold),fmt(b.zero),b.lost>=0.95?fmt(b.lost):b.lost>0?"&lt;1":"0",fmt(b.pcs),fmt(b.tp)])))}</div>`;
 const off=()=>{pa.className="";window.removeEventListener("afterprint",off)};window.addEventListener("afterprint",off);setTimeout(()=>window.print(),80);
}
const PDIM=[["store","الفرع"],["color","اللون"],["size","المقاس"],["var","اللون والمقاس"]];
const pdName=d=>(PDIM.find(x=>x[0]===d)||["","—"])[1];
/* (v204) 🔍 «تحليل صنف» v3: تقرير يُقرأ من أعلى لأسفل — الحكم على الصنف، ماذا أفعل الآن، اتجاه البيع، أداء كل فرع، المقاسات والألوان، ثم الجدول الحر */
const IVD={hot:["عاجل","bad","يُباع بسرعة والمستودع خالٍ منه أو يكاد"],fast:["سينفد قريباً","warn","يُباع بسرعة، ورصيده كله يكفي أياماً قليلة"],nowh:["المستودع يكاد يخلو","warn","يُباع، وما في المستودع لا يكفي أسبوعاً من بيعه، والباقي في الفروع"],sold:["نفد","bad","بيع كله ولا رصيد منه الآن"],
 ok:["متوازن","good","بيعه ورصيده متناسبان"],slow:["بطيء","warn","رصيده يكفي أكثر من خمسة أشهر بمعدل بيعه"],over:["مخزون زائد","warn","رصيده يكفي أكثر من سنة بمعدل بيعه"],dead:["راكد","bad","له رصيد ولم يُبع منه شيء"],none:["بلا حركة","","لا رصيد ولا مبيعات"]};
const IAT={out:["نفد","bad"],low:["ناقص","bad"],idle:["راكد","warn"],over:["زائد","warn"],nos:["لم يُبع","warn"],ok:["متوازن","good"],none:["—",""]};
const IST={out:["نفد","bad"],low:["ناقص","bad"],idle:["راكد","warn"],over:["زائد","warn"],ok:["متوازن","good"],none:["—",""],wh:["المستودع",""]};
let IRK=null;// ترتيب الأكواد بالمبيعات (كاش لكل بيانات وفترة)
const itemRank=(code,P)=>{const k=(P?P.from+"~"+P.to:"ytd");if(!IRK||IRK.D!==DATA||IRK.k!==k){const R=rankBy(DATA,CFG,{by:"code",period:P}),m=new Map();let n=0;if(R)R.rows.forEach((g,i)=>{if(g.sold>0){m.set(g.k,i+1);n++}});IRK={D:DATA,k,m,n}}return {pos:IRK.m.get(code)||0,of:IRK.n}};
const itemNeed=()=>{const p=period();if(!dHas()||!String(UI.code||"").trim())return p;const e=qEnd(),b={from:addDays(e,-83),to:e};return p?{from:p.from<b.from?p.from:b.from,to:p.to>b.to?p.to:b.to}:b};
const iCov=c=>c==null?"—":c>=999?"999+":fmt(c);
function vItem(){
 const P=period(),code=String(UI.code||"").trim(),ids=code?DATA.code.get(code)||[]:[];
 const cols=[...new Set(ids.map(k=>DATA.k[k][1]))].sort(),szs=[...new Set(ids.filter(k=>!UI.cl||DATA.k[k][1]===UI.cl).map(k=>DATA.k[k][2]))].sort((a,b)=>zk(a)-zk(b));
 const bar='<div class="stk-bar"><label>الكود<input type="text" data-sf="code" id="stk-code" list="stk-codes" value="'+E(UI.code)+'" placeholder="اكتب الكود" dir="ltr" autocomplete="off"></label>'+cBtn()+(ids.length?'<label>اللون<select data-sf="cl" id="stk-cl">'+opt(cols,UI.cl,"كل الألوان")+'</select></label><label>المقاس<select data-sf="sz" id="stk-sz">'+opt(szs,UI.sz,"كل المقاسات")+"</select></label>":"")+perSel()+'<span class="sp"></span>'+(ids.length?'<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button>':"")+'</div><datalist id="stk-codes">'+[...DATA.code.keys()].sort().slice(0,3000).map(c=>'<option value="'+E(c)+'">').join("")+"</datalist>";
 if(!code){LASTX=null;const RK=rankBy(DATA,CFG,{by:"code",period:P}),top=RK?RK.rows.slice(0,12):[];
  return bar+'<div class="stk-pan"><div class="stk-em">اكتب كود الصنف ليظهر تقريره: الحكم عليه، وما يُفعل الآن، واتجاه بيعه، وأداء كل فرع، ومقاساته وألوانه.'+(top.length?'<div class="stk-chips" style="justify-content:center;margin-top:14px"><i>الأعلى مبيعاً</i>'+top.map(g=>'<button type="button" data-sk="icode" data-c="'+E(g.k)+'" data-notr dir="ltr">'+E(g.k)+"</button>").join("")+"</div>":"")+"</div></div>"}
 if(!ids.length){LASTX=null;return bar+'<div class="stk-pan"><div class="stk-em">الكود <b data-notr dir="ltr">'+E(code)+"</b> غير موجود في ملف الكميات.</div></div>"}
 const R0=spanR(),dd=x=>x?Math.round((new Date(x.to+"T12:00:00")-new Date(x.from+"T12:00:00"))/864e5)+1:0,days=P?dd(P):dd(R0);
 const R=itemReport(DATA,CFG,code,{cl:UI.cl,z:UI.sz,period:P,days,horizon:UI.bh,alert:UI.ba});if(!R){LASTX=null;return bar+'<div class="stk-pan"><div class="stk-em">لا يوجد هذا اللون أو المقاس لهذا الكود.</div></div>'}
 const I=R.I,V=IVD[R.verdict]||IVD.ok,sub=[UI.cl,UI.sz].filter(Boolean).join(" · "),vnm=I.vendor>=0?DATA.vn[I.vendor]:"",RK=sub?{pos:0,of:0}:itemRank(code,P),per=P?"في الفترة":"من أول السنة";
 const b1=x=>'<b data-notr dir="ltr">'+E(x)+"</b>";
 /* ---- 1) الحكم والخلاصة ---- */
 const top10=RK.pos&&RK.of?RK.pos/RK.of:1,rankTxt=RK.pos?"ترتيبه "+b1(fmt(RK.pos))+" من "+b1(fmt(RK.of))+" كوداً في المبيعات"+(top10<=0.1?" (ضمن أعلى 10%)":top10<=0.25?" (ضمن أعلى الربع)":top10>=0.75?" (ضمن الربع الأضعف)":""):"";
 const sumTxt=I.sold>0?"بيع منه "+b1(fmt(I.sold))+" قطعة "+per+" في "+b1(fmt(I.sell))+" فرعاً"+(I.thru!=null?"، أي "+b1(pct(I.thru))+" مما توفّر":"")+". الباقي "+b1(fmt(I.on))+" قطعة: "+b1(fmt(I.wh))+" في المستودع و"+b1(fmt(I.br))+" في الفروع"+(I.cover!=null?"، تكفي "+b1(iCov(I.cover))+" يوماً بمعدل "+b1(I.rate>=10?fmt(I.rate):String(Math.round(I.rate*10)/10))+" قطعة يومياً":"")+".":"لم يُبع منه شيء "+per+"، ورصيده "+b1(fmt(I.on))+" قطعة: "+b1(fmt(I.wh))+" في المستودع و"+b1(fmt(I.br))+" في الفروع.";
 const hero='<div class="stk-ih"><div class="stk-iht"><h3 data-notr><bdi dir="ltr">'+E(code)+"</bdi>"+(nmOf(code)?" <small>"+E(nmOf(code))+"</small>":"")+(sub?" <small>"+E(sub)+"</small>":"")+'</h3><span class="stk-vd '+V[1]+'">'+V[0]+"</span>"+(vnm?'<small>المورد: <a href="#" data-sk="ivn" data-v="'+E(vnm)+'" style="color:inherit" data-notr>'+E(vnm)+"</a></small>":"")+(P?'<small>الفترة: <span data-notr dir="ltr">'+E(P.from)+" ← "+E(P.to)+"</span></small>":"")+'</div><p class="stk-ihv"><b>'+V[2]+".</b> "+sumTxt+(rankTxt?" "+rankTxt+".":"")+"</p></div>";
 const T=[tile(fmt(I.sold),P?"قطعة مباعة في الفترة":"قطعة مباعة من أول السنة","k"),tile(fmt(I.wh),"في المستودع",I.wh<=0&&I.sold>0?"bad":""),tile(fmt(I.br),"في الفروع"),tile(pct(I.thru),"نسبة ما بيع مما توفّر"),tile(iCov(I.cover),"يوماً يكفي الرصيد (تقريبي)",I.cover!=null&&I.cover<R.buy.AL?"bad":""),tile(fmt(I.sell)+" / "+fmt(R.stores.filter(s=>!s.isWh&&(s.on>0||s.sold>0)).length),"فرع باعه / فرع عنده أو باعه")];
 if(I.rc!=null)T.splice(1,0,tile(fmt(I.rc),"استلمتها الفروع من أول السنة"));
 /* ---- 2) ماذا أفعل الآن ---- */
 const A=[],ac=(cls,num,ttl,txt,btn)=>'<div class="stk-ia '+cls+'"><b class="n" data-notr dir="ltr">'+E(num)+'</b><div><strong>'+ttl+"</strong><span>"+txt+"</span></div>"+btn+"</div>",bt=(sk,t)=>'<button class="bt s" type="button" data-sk="'+sk+'">'+t+"</button>";
 if(R.buy.qty>0)A.push(ac("bad",fmt(R.buy.qty),"اطلب من المورد","قطعة تكفي "+fmt(R.buy.H)+" يوماً بمعدل بيعه"+(I.wh<=0?"، فالمستودع خالٍ منه":"، فرصيده كله يكفي أقل من "+fmt(R.buy.AL)+" يوماً")+(R.unmet.pcs?"، و"+fmt(R.unmet.pcs)+" قطعة ينقصها "+fmt(R.unmet.br)+" فرع بلا مصدر":"")+".",bt("ibuy","🛒 تفاصيل الشراء")));
 if(R.send.pcs>0)A.push(ac("good",fmt(R.send.pcs),"أرسل من المستودع","قطعة إلى "+fmt(R.send.br)+" فرع رصيدها أقل من الحد والمستودع عنده ("+fmt(R.send.lines)+" خانة).",bt("ineed","📋 افتح النواقص")));
 if(R.tr.pcs>0)A.push(ac("good",fmt(R.tr.pcs),"حوّل بين الفروع","قطعة من فروع لا تبيعه إلى فروع نفد عندها ("+fmt(R.tr.lines)+" تحويلاً).",bt("itr","🔄 التحويلات")));
 if(R.pull.pcs>0)A.push(ac("warn",fmt(R.pull.pcs),"راجع الراكد","قطعة في "+fmt(R.pull.br)+" فرع لم تُبع "+per+": تُسحب للمستودع أو تُحوَّل لفرع يبيعها.",bt("istale","💤 الراكد")));
 if(!A.length&&R.unmet.pcs>0)A.push(ac("warn",fmt(R.unmet.pcs),"نقص بلا مصدر","قطعة ينقصها "+fmt(R.unmet.br)+" فرع، والمستودع والفروع الأخرى لا تغطيها بقواعد التحويل الحالية.",bt("ibuy","🛒 الشراء المقترح")));
 const acts='<div class="stk-card stk-iac"><h3>ما يُفعل الآن</h3>'+(A.length?'<div class="stk-ial">'+A.join("")+"</div>":'<p class="stk-iok">لا إجراء مطلوب الآن: لا نقص يغطيه المستودع، ولا تحويل، ولا راكد، ورصيده يكفي.</p>')+"</div>";
 /* ---- 3) اتجاه البيع (أسبوعي) ---- */
 let trend="";if(dHas()){const e=P?P.to:qEnd(),f0=P?P.from:addDays(e,-83),rg={from:f0,to:e},cv=coverage(META,rg),loaded=months(f0,e).every(ym=>!(META.d&&META.d[ym])||DATA.d[ym]);
  if(!loaded)trend='<div class="stk-card"><h3>اتجاه البيع</h3><p class="stk-src">جاري تحميل مبيعات الأيام…</p></div>';
  else{const W=weekSeries(DATA,code,{cl:UI.cl,z:UI.sz,from:f0,to:e})||[],mx=Math.max(1,...W.map(w=>w.sold)),tot=W.reduce((a,w)=>a+w.sold,0),h=Math.floor(W.length/2),l4=W.slice(-Math.min(4,h)).reduce((a,w)=>a+w.sold,0),p4=W.slice(-2*Math.min(4,h),-Math.min(4,h)).reduce((a,w)=>a+w.sold,0),dl=l4-p4,k4=Math.min(4,h);
   const bars=W.map((w,i)=>{const v=Math.max(0,w.sold),hp=Math.max(v>0?3:0,Math.round(v/mx*100)),lab=i===W.length-1||w.sold===mx;return '<div class="stk-wb" title="'+E(w.from)+" ← "+E(w.to)+": "+fmt(w.sold)+' قطعة"><i style="height:'+hp+'%"'+(i===W.length-1?' class="l"':"")+"></i>"+(lab?'<em data-notr>'+fmt(w.sold)+"</em>":"")+"</div>"}).join("");
   trend='<div class="stk-card"><h3>اتجاه البيع أسبوعياً</h3>'+(W.length>1?'<p class="stk-itr">'+(k4>0&&p4+l4>0?"آخر "+fmt(k4)+" أسابيع: "+b1(fmt(l4))+" قطعة مقابل "+b1(fmt(p4))+" في الـ"+fmt(k4)+" قبلها — "+(dl>0?'<span class="up">صاعد '+(p4>0?pct(dl/p4):"")+"</span>":dl<0?'<span class="dn">هابط '+(p4>0?pct(-dl/p4):"")+"</span>":"ثابت")+".":"لا مبيعات في هذه الأسابيع.")+'</p><div class="stk-wk">'+bars+'</div><div class="stk-wkx" data-notr dir="ltr"><span>'+E(W[0].from)+"</span><span>"+E(W[W.length-1].to)+'</span></div><p class="stk-src">'+fmt(W.length)+" أسبوعاً · "+fmt(tot)+" قطعة. كل عمود أسبوع، والأخير هو الأحدث. مرّر على العمود لتاريخه.</p>":'<p class="stk-src">الفترة أقصر من أسبوعين.</p>')+(cv.ok?"":'<p class="stk-src" style="color:#b8720f">ملفات التاريخ لا تغطي هذه الأسابيع كلها، فبعض الأعمدة أقل من الحقيقة.</p>')+"</div>"}}
 /* ---- 4) أداء كل فرع ---- */
 const so=UI.isort||"sold",ordS={out:0,low:1,idle:2,over:3,ok:4,none:5},S=R.stores.slice().sort((p,r)=>(p.isWh?-1:r.isWh?1:0)||(so==="st"?ordS[p.st]-ordS[r.st]:so==="on"?r.on-p.on:0)||r.sold-p.sold||r.on-p.on||(DATA.st[p.ti]<DATA.st[r.ti]?-1:1));
 const mxS=Math.max(1,...S.filter(s=>!s.isWh).map(s=>Math.max(0,s.sold))),sugT=s=>{const a=[];if(s.give>0)a.push("أرسل "+fmt(s.give));if(s.tin>0)a.push("يستقبل "+fmt(s.tin)+" تحويلاً");if(s.tout>0)a.push("يُسحب منه "+fmt(s.tout));else if(s.idlePcs>0)a.push("راكد "+fmt(s.idlePcs));if(s.unmet>0)a.push("ينقصه "+fmt(s.unmet)+" بلا مصدر");return a.join(" · ")};
 if(UI._ic!==code){UI._ic=code;UI.iop="";UI.iflt=""}
 const rcOn=I.rc!=null,nCol=8+(rcOn?1:0),flt=UI.iflt&&R.n[UI.iflt]?UI.iflt:"",SF=flt?S.filter(s=>s.st===flt):S,lim=UI.iall||flt?SF.length:13;
 const vl=ki=>{const x=DATA.k[ki];return (UI.cl?[]:[x[1]]).concat(UI.sz?[]:[x[2]]).filter(v=>v!=="").join(" ")||"—"},whr=s=>{if(s.isWh||!s.det)return [];const w=s.st==="over"?["over","nos","idle"]:s.st==="low"?["out","low"]:[s.st],L=s.det.filter(d=>w.indexOf(d.st)>=0);if(s.st==="over")L.sort((p,r)=>r.on-p.on);return L};
 const hint=s=>{if(s.st!=="out"&&s.st!=="low"&&s.st!=="idle"&&s.st!=="over")return "";const L=whr(s);return L.length?'<small class="stk-iw"><bdi dir="ltr" data-notr>'+E(L.slice(0,3).map(d=>vl(d.ki)).join(" · "))+"</bdi>"+(L.length>3?' <span data-notr dir="ltr">+'+fmt(L.length-3)+"</span>":"")+"</small>":""};
 const detS=s=>{const cnt={};s.det.forEach(d=>{cnt[d.st]=(cnt[d.st]||0)+1});const nm=E(DATA.st[s.ti]);
  return '<tr class="stk-idr"><td colspan="'+nCol+'"><div class="stk-idb"><div class="stk-ist">'+["out","low","idle","over","nos","ok"].filter(k=>cnt[k]).map(k=>'<span><b class="stk-vd s '+IAT[k][1]+'">'+fmt(cnt[k])+"</b> "+IAT[k][0]+"</span>").join("")+'</div><div class="tw"><table class="stk-t stk-idt"><thead><tr>'+(UI.cl?"":"<th>اللون</th>")+(UI.sz?"":"<th>المقاس</th>")+'<th>الحالة</th><th class="n">باع</th><th class="n">الرصيد</th><th class="n">يكفي (يوماً)</th><th class="n">في المستودع</th><th>المقترح</th></tr></thead><tbody>'+s.det.map(d=>{const x=DATA.k[d.ki],t=IAT[d.st]||IAT.ok;return "<tr>"+(UI.cl?"":'<td data-notr dir="ltr">'+E(x[1]||"—")+"</td>")+(UI.sz?"":'<td data-notr dir="ltr">'+E(x[2]||"—")+"</td>")+'<td><span class="stk-vd s '+t[1]+'">'+t[0]+'</span></td><td class="n"><b>'+fmt(d.sold)+'</b></td><td class="n'+(d.on<=0&&d.sold>0?" z":"")+'">'+fmt(d.on)+'</td><td class="n">'+iCov(d.cover)+'</td><td class="n">'+fmt(d.wh)+'</td><td class="stk-isg">'+E(sugT(d))+"</td></tr>"}).join("")+'</tbody></table></div><div class="stk-act" style="margin:10px 0 0"><button class="bt s" type="button" data-sk="hst" data-v="'+nm+'">📋 نواقص هذا الفرع</button><button class="bt s" type="button" data-sk="ibst" data-v="'+nm+'">📋 رصيد الفرع كاملاً</button></div></div></td></tr>'};
 const rowS=s=>{const t=IST[s.st]||IST.ok,can=!s.isWh&&s.det&&s.det.length>0,op=can&&UI.iop===String(s.ti);return "<tr"+(s.isWh?' class="whr"':can?' class="stk-irw'+(op?" op":"")+'" data-sk="iopen" data-v="'+s.ti+'" title="اضغط لترى الألوان والمقاسات"':"")+"><td>"+(can?'<i class="stk-icv"></i>':"")+sn(s.ti)+'</td><td><span class="stk-vd s '+t[1]+'">'+t[0]+"</span>"+hint(s)+"</td>"+(rcOn?'<td class="n">'+fmt(s.rc)+"</td>":"")+'<td class="n"><b>'+fmt(s.sold)+'</b></td><td class="stk-ibr">'+(s.isWh?"":'<i style="width:'+Math.round(Math.max(0,s.sold)/mxS*100)+'%"></i>')+'</td><td class="n'+(s.on<=0&&s.sold>0?" z":"")+'">'+fmt(s.on)+'</td><td class="n">'+(s.isWh?"—":pct(s.thru))+'</td><td class="n">'+(s.isWh?"—":iCov(s.cover))+'</td><td class="stk-isg">'+E(sugT(s))+"</td></tr>"+(op?detS(s):"")};
 const seg=(k,v,t)=>'<button type="button" data-sk="'+k+'" data-v="'+v[0]+'" class="'+(v[1]?"on":"")+'">'+t+"</button>";
 const stSum=[["out","نفد عندها وتبيعه"],["low","رصيدها ناقص"],["idle","راكد عندها"],["over","مخزونها زائد"],["ok","متوازنة"]].filter(x=>R.n[x[0]]).map(x=>'<button type="button" class="stk-ifl'+(flt===x[0]?" on":"")+'" data-sk="iflt" data-v="'+x[0]+'"><b class="stk-vd s '+IST[x[0]][1]+'">'+fmt(R.n[x[0]])+"</b> "+x[1]+"</button>").join("")+(flt?'<button type="button" class="stk-ifl" data-sk="iflt" data-v="">عرض كل الفروع</button>':"");
 LASTX={name:"تحليل-صنف-"+code,head:["المخزن","الحالة","أين (اللون والمقاس)"].concat(rcOn?["استلم من أول السنة"]:[],["المبيعات","الرصيد","نسبة ما بيع","يكفي (يوماً)","أرسل من المستودع","يستقبل تحويلاً","يُسحب منه","راكد","ينقصه بلا مصدر"]),rows:()=>SF.map(s=>[DATA.st[s.ti],(IST[s.st]||IST.ok)[0],s.st==="out"||s.st==="low"||s.st==="idle"||s.st==="over"?whr(s).map(d=>vl(d.ki)).join("، "):""].concat(rcOn?[s.rc]:[],[s.sold,s.on,s.thru==null?"":Math.round(s.thru*1000)/10+"%",s.cover==null?"":Math.round(s.cover),s.give||"",s.tin||"",s.tout||"",s.idlePcs||"",s.unmet||""])),prn:{ttl:"تحليل صنف "+code+(sub?" ("+sub+")":""),sub:V[0]+" — "+V[2]+(vnm?" · المورد: "+vnm:""),note:P?"الفترة "+P.from+" ← "+P.to:"المبيعات من أول السنة"}};
 const brT='<div class="stk-pan"><h3 class="stk-ph">أداء كل فرع</h3><p class="stk-src" style="margin:0 4px 8px">اضغط على أي فرع لترى أين الزائد والناقص باللون والمقاس، أو اضغط على حالة لعرض فروعها فقط.</p><div class="stk-ist">'+stSum+'</div><div class="stk-bar stk-pvb" style="margin:0 0 8px"><span class="stk-seg" role="tablist" style="margin:0">'+seg("isort",["sold",so==="sold"],"الأكثر بيعاً فوق")+seg("isort",["st",so==="st"],"من نفد عنده فوق")+seg("isort",["on",so==="on"],"الأكثر رصيداً فوق")+'</span><span class="stk-src" style="margin:0">ترتيب السطور فقط، لا يغيّر أي رقم.</span></div><div class="tw"><table class="stk-t stk-it"><thead><tr><th>الفرع</th><th>الحالة وأين</th>'+(rcOn?'<th class="n">استلم</th>':"")+'<th class="n">باع</th><th></th><th class="n">الرصيد</th><th class="n">نسبة ما بيع</th><th class="n">يكفي (يوماً)</th><th>المقترح</th></tr></thead><tbody>'+SF.slice(0,lim).map(rowS).join("")+"</tbody></table></div>"+(SF.length>lim?'<button class="bt s stk-more" type="button" data-sk="iall">عرض كل الفروع ('+fmt(SF.length-lim)+" أخرى)</button>":"")+'<p class="stk-src" style="margin:8px 4px 0">تحت كل حالة أهم الألوان والمقاسات المقصودة. «زائد» = رصيده يكفي أكثر من سنة بمعدل بيعه. «لم يُبع» = عنده رصيد ولم يبع منه. «نسبة ما بيع» = المبيعات ÷ (المبيعات + الرصيد). «يكفي» = الرصيد ÷ معدل البيع اليومي. «المقترح» من قواعد النواقص والتحويلات والراكد نفسها.</p></div>';
 /* ---- 5) المقاسات والألوان ---- */
 const szL=I.sizes.filter(x=>x.k!==""),clL=I.colors.filter(x=>x.k!==""),crv=(L,t,w)=>{if(L.length<2)return "";const mx=Math.max(0.0001,...L.map(x=>Math.max(x.ss,x.os)));
  const hot=I.sold>0?L.filter(x=>x.gap>=0.05).sort((p,r)=>r.gap-p.gap)[0]:null,cold=I.sold>0?L.filter(x=>x.gap<=-0.05).sort((p,r)=>p.gap-r.gap)[0]:null;
  return '<div class="stk-card"><h3>'+t+'</h3><p class="stk-itr">'+(hot?w+" "+b1(hot.k)+" يُباع أكثر من رصيده ("+pct(hot.ss)+" من البيع مقابل "+pct(hot.os)+" من الرصيد): قد ينقص. ":"")+(cold?w+" "+b1(cold.k)+" رصيده أكبر من بيعه ("+pct(cold.os)+" من الرصيد مقابل "+pct(cold.ss)+" من البيع).":"")+(!hot&&!cold?"الرصيد موزّع قريباً من البيع.":"")+'</p><div class="stk-crvl"><span><i class="s"></i>نصيبه من البيع</span><span><i class="o"></i>نصيبه من الرصيد</span></div><div class="stk-crv">'+L.slice(0,24).map(x=>'<b data-notr dir="ltr">'+E(x.k||"—")+'</b><div class="bars" title="باع '+fmt(x.sold)+" · رصيده "+fmt(x.on)+'"><i class="s" style="width:'+Math.round(x.ss/mx*100)+'%"></i><i class="o" style="width:'+Math.round(x.os/mx*100)+'%"></i></div><span class="n">'+pct(x.ss)+" · "+pct(x.os)+"</span>").join("")+"</div>"+(L.length>24?'<p class="stk-src">معروض 24 من '+fmt(L.length)+".</p>":"")+"</div>"};
 const C1=UI.sz?"":crv(szL,"المقاسات","المقاس"),C2=UI.cl?"":crv(clL,"الألوان","اللون");
 // خريطة اللون × المقاس
 let heat="";if(!UI.cl&&!UI.sz&&clL.length>1&&szL.length>1&&clL.length<=40){const M=itemPivot(DATA,CFG,code,{period:P,rows:"color",cols:"size"}),hv=UI.ihm==="sold"?"sold":"on",mxh=Math.max(1,...M.rows.map(r=>Math.max(...M.cols.map(c=>{const x=M.cell(r.k,c.k);return x?Math.max(0,x[hv]):0}))));
  heat='<div class="stk-pan"><h3 class="stk-ph">خريطة اللون × المقاس</h3><div class="stk-bar stk-pvb" style="margin:0 0 8px"><span class="stk-seg" role="tablist" style="margin:0">'+seg("ihm",["on",hv==="on"],"الرصيد")+seg("ihm",["sold",hv==="sold"],"المبيعات")+'</span><span class="stk-src" style="margin:0">كلما اشتدّ لون الخانة زاد الرقم. الإطار الأحمر: بيع منه ورصيده صفر.</span></div><div class="tw"><table class="stk-t stk-hm"><thead><tr><th>اللون</th>'+M.cols.map(c=>'<th class="n" data-notr dir="ltr">'+E(c.k||"—")+"</th>").join("")+'<th class="n">الإجمالي</th></tr></thead><tbody>'+M.rows.map(r=>'<tr><td data-notr dir="ltr">'+E(r.k||"—")+"</td>"+M.cols.map(c=>{const x=M.cell(r.k,c.k),v=x?x[hv]:0,al=v>0?Math.round((0.1+0.7*v/mxh)*100)/100:0,out=x&&x.sold>0&&x.on<=0;return '<td class="n'+(out?" out":"")+(al>0.5?" dk":"")+'" style="background:rgba(138,90,131,'+al+')" title="'+(x?"الرصيد "+fmt(x.on)+" · المبيعات "+fmt(x.sold):"لا شيء")+'">'+(x&&(x.on||x.sold)?fmt(v):"·")+"</td>"}).join("")+'<td class="n t"><b>'+fmt(r[hv])+"</b></td></tr>").join("")+'<tr class="tot"><td>الإجمالي</td>'+M.cols.map(c=>'<td class="n">'+fmt(c[hv])+"</td>").join("")+'<td class="n"><b>'+fmt(M.tot[hv])+"</b></td></tr></tbody></table></div></div>"}
 /* ---- 6) الجدول الحر ---- */
 const pr=UI.pr||"store",pc0=UI.pc===undefined?"size":UI.pc,pc=pc0===pr||(pr==="var"&&(pc0==="color"||pc0==="size"))?"":pc0,pv=UI.pv==="rc"&&!DATA.hasRc?"on":UI.pv||"on";let PVH="";
 if(UI.ipv){const keep=LASTX;PVH=pivotView(code,P,pr,pc,pv);LASTX=keep}
 const adv='<div class="stk-act" style="margin:12px 0"><button class="bt" type="button" data-sk="ipvt">'+(UI.ipv?"إخفاء الجدول الحر":"📊 جدول حر: اختر الصفوف والأعمدة بنفسك")+"</button></div>"+PVH;
 return bar+gapNote(P)+hero+(hidSet(CFG).has(code)?'<p class="stk-src stk-hidn">🚫 هذا الكود مخفي من النواقص والتحويلات والراكد والشراء، فلا مقترحات له هنا. '+hidBtn(code)+"</p>":X.ro?"":'<div class="stk-act" style="margin:0 0 10px">'+hidBtn(code)+"</div>")+'<div class="stk-tiles">'+T.join("")+"</div>"+acts+(trend||C1||C2?'<div class="stk-up">'+trend+C1+C2+"</div>":"")+brT+heat+adv;
}
// الجدول المحوري للصنف
function pivotView(code,P,pr,pc,pv){
 const M=itemPivot(DATA,CFG,code,{cl:UI.cl,z:UI.sz,period:P,rows:pr,cols:pc});if(!M){LASTX=null;return ""}
 const lab=(d,k)=>d==="store"?sn(k):d==="var"?varL(k):d===""?"الإجمالي":`<span data-notr dir="ltr">${E(k||"—")}</span>`,txt=(d,k)=>d==="store"?DATA.st[k]:d==="var"?DATA.k[k].slice(1,3).join(" "):d===""?"الإجمالي":String(k);
 const val=c=>{if(!c)return "·";const st=c.sold+Math.max(0,c.on)>0&&c.sold>=0?c.sold/(c.sold+Math.max(0,c.on)):null;return pv==="rc"?fmt(c.rc):pv==="sold"?fmt(c.sold):pv==="st"?pct(st):pv==="b"?`<b>${fmt(c.on)}</b><i>${fmt(c.sold)}</i>`:fmt(c.on)};
 // اللون يتبع رقم الخانة نفسه (لا خانة داخلها): يبيع ومجموع رصيده أقل من الحد ← أحمر، مجموع رصيده ≥ حد الراكد ولم يبع ← أصفر. فقط لو أحد البعدين «الفرع»
 const stD=(pr==="store"||pc==="store")&&pv!=="rc",mn0=N(CFG.min),st0=Math.max(1,N(CFG.stale)),exS=exSet(CFG,DATA);
 const cls=(c,isWh,ti)=>!c?"e":isWh?"wh":!stD||exS.has(ti)?"":c.sold>0&&c.on<mn0?"need":c.on>=st0&&c.sold<=0?"idle":"";
 const one=pc==="",colsL=one?[]:M.cols,isWhR=r=>pr==="store"&&r.k===M.wh;
 const optD=(id,cur,none)=>`<select data-sf="${id}" id="stk-${id}">${(none?[["","بلا أعمدة"]]:[]).concat(PDIM).map(x=>`<option value="${x[0]}"${cur===x[0]?" selected":""}>${x[1]}</option>`).join("")}</select>`;
 const ctrl=`<div class="stk-bar stk-pvb"><b class="stk-undt">📊 الجدول المحوري</b><label>الصفوف${optD("pr",pr,false)}</label><label>الأعمدة${optD("pc",pc,true)}</label><label>القيمة<select data-sf="pv" id="stk-pv">${[["on","الرصيد"],["sold","المبيعات"],["b","الرصيد والمبيعات"],["st","نسبة ما بيع"]].concat(DATA.hasRc?[["rc","المستلم من أول السنة"]]:[]).map(x=>`<option value="${x[0]}"${pv===x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></label><button class="bt s" type="button" data-sk="pswap" title="تبديل الصفوف والأعمدة">⇄ تبديل</button></div>`;
 const head=pv==="b"?(c=>[txt(pc,c.k)+" رصيد",txt(pc,c.k)+" مبيعات"]):(c=>[txt(pc,c.k)]),cv=c=>{if(!c)return pv==="b"?["",""]:[""];const st=c.sold+Math.max(0,c.on)>0&&c.sold>=0?Math.round(c.sold/(c.sold+Math.max(0,c.on))*1000)/10+"%":"";return pv==="b"?[c.on,c.sold]:pv==="rc"?[c.rc]:pv==="sold"?[c.sold]:pv==="st"?[st]:[c.on]};
 LASTX={name:"تحليل-"+code,head:[pdName(pr)].concat(...colsL.map(head)).concat(pv==="b"?["الإجمالي رصيد","الإجمالي مبيعات"]:["الإجمالي"]),rows:()=>M.rows.map(r=>[txt(pr,r.k)].concat(...colsL.map(c=>cv(M.cell(r.k,c.k)))).concat(cv(r))).concat([["الإجمالي"].concat(...colsL.map(c=>cv(c))).concat(cv(Object.assign({},M.tot)))])};
 const leg=`<p class="stk-src" style="margin:4px 4px 10px">${pv==="b"?"في كل خانة: الرصيد وتحته المبيعات. ":""}${stD?`<span class="stk-lg need">أحمر</span> باع منه ورصيده في الخانة أقل من ${fmt(mn0)} · <span class="stk-lg idle">أصفر</span> رصيده ${fmt(st0)} أو أكثر ولم يبع · `:""}<span class="stk-lg wh">رمادي</span> المستودع. لكل لون ومقاس في كل فرع اختر الصفوف «اللون والمقاس» والأعمدة «الفرع».</p>`;
 return `<div class="stk-pan stk-piv">${ctrl}${leg}<div class="tw"><table class="stk-t stk-mx"><thead><tr><th class="s">${pdName(pr)}${one?"":" ⟍ "+pdName(pc)}</th>${colsL.map(c=>`<th>${lab(pc,c.k)}</th>`).join("")}<th>الإجمالي</th></tr></thead><tbody>
 ${M.rows.map(r=>`<tr${isWhR(r)?` class="whr"`:""}><td class="s">${lab(pr,r.k)}</td>${colsL.map(c=>{const x=M.cell(r.k,c.k);return `<td class="${cls(x,isWhR(r)||(pc==="store"&&c.k===M.wh),pr==="store"?r.k:c.k)}">${val(x)}</td>`}).join("")}<td class="t">${val(r)}</td></tr>`).join("")}
 <tr class="tot"><td class="s">الإجمالي</td>${colsL.map(c=>`<td>${val(c)}</td>`).join("")}<td>${val(M.tot)}</td></tr></tbody></table></div></div>`;
}
/* (v276) 📥 قسم «المشتريات»: من ملف المشتريات المرفوع. بكود: كم مرة اشتريناه (المرة = يوم استلام)، أول وآخر شراء، كل مرة بألوانها ومقاساتها.
   بلا كود: كل الأكواد المشتراة في الفترة (الكمية، عدد المرات، آخر شراء) ولكل شهر */
function vPur(){
 const code=String(UI.code||"").trim(),td=today();if(!UI.pf)UI.pf=td.slice(0,4)+"-01-01";if(!UI.pt)UI.pt=td;
 const ids=DATA.code.get(code)||[],cols=[...new Set(ids.map(k=>DATA.k[k][1]))].sort(),szs=[...new Set(ids.filter(k=>!UI.cl||DATA.k[k][1]===UI.cl).map(k=>DATA.k[k][2]))].sort((a,b)=>zk(a)-zk(b));
 const bar=`<div class="stk-bar"><label>الكود<input type="text" data-sf="code" id="stk-code" list="stk-codes" value="${E(UI.code)}" placeholder="اكتب الكود أو اتركه لكل الأكواد" dir="ltr" autocomplete="off"></label>${cBtn()}${code?`<label>اللون<select data-sf="cl" id="stk-cl">${opt(cols,UI.cl,"كل الألوان")}</select></label><label>المقاس<select data-sf="sz" id="stk-sz">${opt(szs,UI.sz,"كل المقاسات")}</select></label>`:`<label>المورد<select data-sf="vn" id="stk-vn">${opt(vendors(),UI.vn,"كل الموردين")}</select></label>`}<label>من يوم<input type="date" data-sf="pf" id="stk-pf" value="${E(UI.pf)}"></label><label>إلى يوم<input type="date" data-sf="pt" id="stk-pt" value="${E(UI.pt)}"></label><span class="sp"></span><button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div><datalist id="stk-codes">${[...DATA.code.keys()].sort().slice(0,3000).map(c=>`<option value="${E(c)}">`).join("")}</datalist>`;
 const rm=rcvMonths();
 if(!rm.length){LASTX=null;return bar+em(`لم يُرفع ملف المشتريات بعد.<br>ارفعه من تبويب «الربط مع النظام» (تقرير الكمية المستلمة من المورد بالتاريخ) لتسأل: متى اشترينا الصنف، وكم مرة، ومتى آخر شراء. <button class="bt s" type="button" data-sk="tab" data-t="up">افتح «الربط مع النظام»</button>`)}
 if(!(UI.pf<=UI.pt)){LASTX=null;return bar+em("تاريخ البداية بعد تاريخ النهاية.")}
 const miss=months(UI.pf,UI.pt).filter(ym=>rm.indexOf(ym)<0&&ym<=td.slice(0,7)),note=`<div class="stk-rep${miss.length?" w":""}">من ملف المشتريات (الكمية المستلمة من المورد). «المرة» = يوم استلام.${miss.length?` شهور لم يُرفع ملف مشترياتها: <b data-notr dir="ltr">${E(miss.join("، "))}</b>.`:""}</div>`;
 const R=purchLog(DATA,Object.assign({code,cl:code?UI.cl:"",z:code?UI.sz:"",vendor:code?"":UI.vn,from:UI.pf,to:UI.pt},PURO()));
 if(!R){LASTX=null;return bar+em(code?`الكود <b data-notr dir="ltr">${E(code)}</b> غير موجود في ملف الكميات.`:"لا بيانات بهذه الشروط.")}
 const dl=d=>`<bdi data-notr dir="ltr">${E(d||"—")}</bdi>`,ago=d=>d?Math.max(0,Math.round((new Date(td+"T12:00:00")-new Date(d+"T12:00:00"))/864e5)):null;
 const ms=Object.keys(R.byM).sort(),mmx=Math.max(1,...ms.map(m=>R.byM[m])),mon=ms.length?ms.map(m=>`<div class="stk-day"><span data-notr>${m}</span><i style="width:${Math.round(R.byM[m]/mmx*62)}%"></i><b>${fmt(R.byM[m])}</b></div>`).join(""):"<p>لا مشتريات في الفترة.</p>";
 if(code){
  const K=codeCard(DATA,CFG,code,{cl:UI.cl,z:UI.sz}),a=ago(R.last),vn=ids.length&&DATA.k[ids[0]][3]>=0?DATA.vn[DATA.k[ids[0]][3]]||"":"";
  LASTX={name:"مشتريات-"+code,head:["التاريخ","اللون","المقاس","المخزن","الكمية"],rows:()=>{const o=[];R.dates.forEach(e=>e.it.forEach(x=>o.push([e.d,DATA.k[x[0]][1],DATA.k[x[0]][2],DATA.st[x[1]],x[2]])));return o},prn:{ttl:"مشتريات الكود "+code,sub:UI.pf+" → "+UI.pt}};
  const T=[tile(fmt(R.q),R.ret?"قطعة اشتريناها (الصافي بعد المرتجع)":"قطعة اشتريناها في الفترة","k"),tile(fmt(R.times),"مرة شراء (يوم استلام)","k"),tile(R.last||"—",R.last?"آخر شراء"+(a!=null?" · منذ "+fmt(a)+" يوماً":""):"لم نشترِه في الفترة"),tile(R.first||"—","أول شراء في الفترة")];
  if(R.ret)T.push(tile(fmt(R.ret),"قطعة مرتجعة للمورد","bad"));if(R.times)T.push(tile(fmt((R.q+R.ret)/R.times),"متوسط الكمية في المرة"));if(K)T.push(tile(fmt(K.wh),"في المستودع الآن"),tile(fmt(K.br),"في الفروع الآن"),tile(fmt(K.allSold),"بيع من أول السنة"));
  const rows=R.dates.map(e=>{const op=UI.pxd===e.d;return `<tr class="stk-pdr${op?" on":""}"><td>${dl(e.d)}${e.p<=0?" <small>مرتجع للمورد</small>":""}</td><td class="n${e.q<0?" z":""}"><b>${fmt(e.q)}</b></td><td class="n">${fmt(e.it.length)}</td><td><button class="bt s" type="button" data-sk="pxd" data-d="${E(e.d)}">${op?"إخفاء":"التفاصيل"}</button></td></tr>`+(op?`<tr><td colspan="4" style="padding:0 8px 10px"><table class="stk-t"><thead><tr><th>اللون والمقاس</th><th>المخزن</th><th class="n">الكمية</th></tr></thead><tbody>${e.it.slice().sort((x,y)=>cmpK(DATA.k[x[0]],DATA.k[y[0]])).map(x=>`<tr><td>${varL(x[0])}</td><td>${sn(x[1])}</td><td class="n">${fmt(x[2])}</td></tr>`).join("")}</tbody></table></td></tr>`:"")}).join("");
  return bar+note+`<div class="stk-ttl"><h3>📥 مشتريات <bdi dir="ltr" data-notr>${E(code)}</bdi>${nmOf(code)?` <small data-notr>${E(nmOf(code))}</small>`:""}${UI.cl||UI.sz?` <small data-notr>${E([UI.cl,UI.sz].filter(Boolean).join(" · "))}</small>`:""}</h3>${vn?`<small>المورد: <bdi data-notr>${E(vn)}</bdi></small>`:""}</div><div class="stk-tiles">${T.join("")}</div>
  <div class="stk-act"><button class="bt" type="button" data-sk="tab" data-t="sales">📅 مبيعات هذا الكود</button><button class="bt" type="button" data-sk="tab" data-t="item">🔍 تحليل الصنف</button></div>
  ${R.times?`<div class="stk-up"><div class="stk-card"><h3>كل مرة شراء (${fmt(R.times)})</h3><table class="stk-t"><thead><tr><th>التاريخ</th><th class="n">الكمية</th><th class="n">ألوان ومقاسات</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="stk-card"><h3>لكل شهر</h3>${mon}<h3 style="margin-top:14px">لكل لون ومقاس</h3><table class="stk-t"><thead><tr><th>اللون والمقاس</th><th class="n">الكمية</th><th class="n">مرات</th><th class="n">آخر شراء</th></tr></thead><tbody>${R.vars.slice(0,80).map(v=>`<tr><td>${varL(v.k)}</td><td class="n"><b>${fmt(v.q)}</b></td><td class="n">${fmt(v.times)}</td><td class="n">${dl(v.last)}</td></tr>`).join("")}</tbody></table></div></div>`:em("لم نشترِ هذا الكود في الفترة المختارة. وسّع الفترة أو تأكد أن ملف المشتريات يغطيها.")}`}
 const srt=UI.psort==="last"?(x,y)=>(x.last<y.last?1:x.last>y.last?-1:y.q-x.q):UI.psort==="times"?(x,y)=>y.times-x.times||y.q-x.q:(x,y)=>y.q-x.q,L=R.codes.slice().sort(srt),vnm=c=>c.vi>=0?DATA.vn[c.vi]||"":"";
 LASTX={name:"مشتريات-"+UI.pf+"-"+UI.pt,head:["الكود","المورد","الكمية","عدد المرات","أول شراء","آخر شراء"],rows:()=>L.map(c=>[c.k,vnm(c),c.q,c.times,c.first,c.last]),prn:{ttl:"المشتريات",sub:UI.pf+" → "+UI.pt}};
 const T=[tile(fmt(R.q),R.ret?"قطعة اشتريناها (الصافي بعد المرتجع)":"قطعة اشتريناها في الفترة","k"),tile(fmt(R.codes.length),"كود اشترينا منه","k"),tile(fmt(R.times),"يوم استلام"),tile(R.last||"—","آخر يوم استلام")];if(R.ret)T.push(tile(fmt(R.ret),"قطعة مرتجعة للمورد","bad"));
 return bar+note+`<div class="stk-tiles">${T.join("")}</div>
 <div class="stk-up"><div class="stk-card"><h3>الأكواد المشتراة (${fmt(L.length)})</h3><div class="stk-bar" style="margin:0 0 8px"><label>رتّب حسب<select data-sf="psort" id="stk-psort"><option value="q"${!UI.psort||UI.psort==="q"?" selected":""}>الأكثر كمية</option><option value="last"${UI.psort==="last"?" selected":""}>الأحدث شراءً</option><option value="times"${UI.psort==="times"?" selected":""}>الأكثر مرات</option></select></label></div>
 ${L.length?`<div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>المورد</th><th class="n">الكمية</th><th class="n">مرات</th><th class="n">آخر شراء</th></tr></thead><tbody>${L.slice(0,100).map(c=>`<tr><td><a href="#" data-sk="icode" data-c="${E(c.k)}" style="color:inherit" data-notr dir="ltr">${E(c.k)}</a>${nmS(c.k)}</td><td data-notr>${E(vnm(c))}</td><td class="n"><b>${fmt(c.q)}</b></td><td class="n">${fmt(c.times)}</td><td class="n">${dl(c.last)}</td></tr>`).join("")}</tbody></table></div>${L.length>100?`<p class="stk-src">معروض 100 من ${fmt(L.length)}. القائمة كلها في «إكسل».</p>`:""}`:"<p>لا مشتريات في الفترة.</p>"}</div>
 <div class="stk-card"><h3>لكل شهر</h3>${mon}<h3 style="margin-top:14px">آخر أيام الاستلام</h3>${R.dates.slice(0,12).map(e=>`<div class="stk-day"><span data-notr>${e.d}</span><b>${fmt(e.q)}</b><small style="color:var(--mut)">${fmt(e.n)} سطر</small></div>`).join("")}</div></div>`;
}
/* (v277) 💰 قسم «مبيعات الفروع بالريال»: يُحمَّل عند أول فتح فقط، ولمن له الصلاحية (X.sv) */
let VALM=null,VALR=[],VALS=0;// VALS: 0 لم تُحمَّل، 1 جاري التحميل، 2 تمت، 3 فشل
async function valLoad(quiet){
 if(VALS===1||!X)return;VALS=1;
 try{const fb=await FB(),m=await fb.getDoc(fb.doc(X.db,"stkv","meta"));VALM=m.exists()?m.data():null;const rows=[];
  for(const y of Object.keys(VALM&&VALM.y||{}).sort()){const s=await fb.getDoc(fb.doc(X.db,"stkv","y"+y));if(s.exists())valUnpack(JSON.parse(await gun(String(s.data().z||"")))).forEach(x=>rows.push(x))}
  VALR=rows;VALS=2}catch(e){VALS=3}
 if(!quiet)paint()}
async function saveV(R){
 if(VALS!==2)await valLoad(true);if(VALS!==2)throw new Error("valload");
 const fb=await FB(),from=R.from||R.days[0],to=R.from?addDays(R.to,-1):R.days[R.days.length-1],all=valMerge(VALR,R.rows,from,to),meta=Object.assign({v:1,y:{}},VALM||{});meta.y=Object.assign({},meta.y);
 const ys=[];for(let y=+from.slice(0,4);y<=+to.slice(0,4)&&ys.length<6;y++)ys.push(String(y));
 const keep=all.filter(x=>ys.indexOf(x.d.slice(0,4))<0);
 for(const y of ys){const p=valPack(y,all),z=await gz(p);if(z.length>900000)throw new Error("valbig");const rows=valUnpack(JSON.parse(p));
  await fb.setDoc(fb.doc(X.db,"stkv","y"+y),{v:1,z,at:Date.now()});
  const a=y+"-01-01">from?y+"-01-01":from,b=y+"-12-31"<to?y+"-12-31":to,pm=meta.y[y]||{};let t=0;rows.forEach(x=>{t+=x.a;keep.push(x)});
  meta.y[y]={n:rows.length,tot:r2(t),cv:cvDates(pm.cv,a,b,d=>addDays(d,1)),tx:valTxMap(pm.tx,y,VALR,R.rows,from,to,R.tx==null?9:R.tx),at:Date.now()}}
 meta.at=Date.now();meta.by=by();await fb.setDoc(fb.doc(X.db,"stkv","meta"),meta);VALM=meta;VALR=keep;return {from,to}}
// (v349) وصف أساس الضريبة لفترة معروضة
const valTxT=(a,b)=>{const u=new Set();Object.keys(VALM&&VALM.y||{}).forEach(y=>{const t=VALM.y[y].tx||{};for(let m=1;m<=12;m++){const k=p2(m),ym=y+"-"+k;if(ym>=String(a||"").slice(0,7)&&ym<=String(b||"9999").slice(0,7))u.add(t[k]==null?0:t[k])}});return u.size===1?(u.has(0)?"بلا ضريبة":u.has(1)?"شامل الضريبة":"")||"(أساس الضريبة غير واضح من الملف)":"(بعض الشهور بلا ضريبة وبعضها شامل الضريبة)"};
const valLast=()=>{let l="";for(const x of VALR)if(x.d>l)l=x.d;return l};
function vVal(){
 const upB=`<button class="bt s" type="button" data-sk="tab" data-t="up">افتح «الربط مع النظام»</button>`,wait=`<div class="stk-busy">جاري تحميل مبيعات الفروع…</div>`;
 if(!X.sv){LASTX=null;return em("هذا القسم يحتاج صلاحية «مبيعات الفروع بالريال» من جدول الصلاحيات.")}
 if(VALS===0){valLoad();return wait}if(VALS===1)return wait;
 if(VALS===3){LASTX=null;return em(`تعذّرت قراءة مبيعات الفروع بالريال. تأكد من الإنترنت ومن لصق القواعد الجديدة. <button class="bt s" type="button" data-sk="vretry">أعد المحاولة</button>`)}
 if(!VALR.length){LASTX=null;return em(`لم يُرفع ملف قيمة المبيعات بعد.<br>ارفع من تبويب «الربط مع النظام» تقرير Power BI الذي أعمدته: السنة والشهر واليوم، الفرع، و<b data-notr dir="ltr">Net Sales WoTax</b> أو عمود المبيعات شامل الضريبة. ${X.ro?"":upB}`)}
 const last=valLast();if(!UI.vf)UI.vf=last.slice(0,7)+"-01";if(!UI.vt)UI.vt=last;
 const sts=[...new Set(VALR.map(x=>x.s))].sort(),st=sts.indexOf(UI.vs)>=0?UI.vs:"";
 const bar=`<div class="stk-bar"><label>الفرع<select data-sf="vs" id="stk-vs">${opt(sts,st,"كل الفروع")}</select></label><label>من يوم<input type="date" data-sf="vf" id="stk-vf" value="${E(UI.vf)}"></label><label>إلى يوم<input type="date" data-sf="vt" id="stk-vt" value="${E(UI.vt)}"></label><button class="bt s" type="button" data-sk="vq" data-v="m">هذا الشهر</button><button class="bt s" type="button" data-sk="vq" data-v="pm">الشهر الماضي</button><button class="bt s" type="button" data-sk="vq" data-v="y">من أول السنة</button><span class="sp"></span><button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>`;
 if(!(UI.vf<=UI.vt)){LASTX=null;return bar+em("تاريخ البداية بعد تاريخ النهاية.")}
 const S=valStats(VALR,{from:UI.vf,to:UI.vt,store:st}),len=Math.round((new Date(UI.vt+"T12:00:00")-new Date(UI.vf+"T12:00:00"))/864e5)+1,P=valStats(VALR,{from:addDays(UI.vf,-len),to:addDays(UI.vf,-1),store:st});
 const chg=P.total>0&&P.days.length>=S.days.length*0.8&&S.days.length?(S.total-P.total)/P.total:null,dl=d=>`<bdi data-notr dir="ltr">${E(d)}</bdi>`,nm=s=>`<bdi dir="ltr" data-notr>${E(s)}</bdi>`;
 const src=`<div class="stk-rep">المبيعات بالريال <span>${valTxT(UI.vf,UI.vt)}</span> وبعد المرتجع، من ملف قيمة المبيعات المرفوع. آخر يوم في البيانات: ${dl(last)}.${UI.vt>last?" الفترة المختارة تمتد بعد آخر يوم مرفوع.":""}</div>`;
 if(!S.n){LASTX=null;return bar+src+em("لا مبيعات مرفوعة في هذه الفترة.")}
 const T=[tile(fmt(S.total),"ريال · صافي المبيعات","k"),tile(fmt(S.avg),"ريال · متوسط اليوم"),tile(fmt(S.byDay[S.best]),"ريال · أعلى يوم ("+S.best+")"),tile(fmt(S.days.length),"يوم فيه مبيعات")];
 if(chg!=null)T.push(tile((chg>=0?"+":"")+(Math.round(chg*1000)/10)+"%","مقابل الـ"+fmt(len)+" يوماً السابقة",chg<0?"bad":""));if(!st&&S.stores.length)T.push(tile(S.stores[0].s,"الأعلى مبيعاً"));
 const byD=S.days.length<=62,keys=byD?S.days:S.months,src2=byD?S.byDay:S.byM,mx=Math.max(1,...keys.map(k=>Math.abs(src2[k]))),bars=keys.map(k=>`<div class="stk-day"><span data-notr>${k}</span><i class="${src2[k]<0?"m":""}" style="width:${Math.round(Math.abs(src2[k])/mx*58)}%"></i><b>${fmt(src2[k])}</b></div>`).join("");
 const mt=S.months.length>1?`<div class="stk-card" style="margin-top:12px"><h3>${st?"لكل شهر":"الفرع × الشهر"}</h3><div class="tw"><table class="stk-t"><thead><tr><th>الفرع</th>${S.months.map(m=>`<th class="n" data-notr>${m}</th>`).join("")}<th class="n">المجموع</th></tr></thead><tbody>${S.stores.map(e=>`<tr><td>${nm(e.s)}</td>${S.months.map(m=>`<td class="n">${e.m[m]?fmt(e.m[m]):""}</td>`).join("")}<td class="n"><b>${fmt(e.a)}</b></td></tr>`).join("")}${S.stores.length>1?`<tr><td><b>المجموع</b></td>${S.months.map(m=>`<td class="n"><b>${fmt(S.byM[m])}</b></td>`).join("")}<td class="n"><b>${fmt(S.total)}</b></td></tr>`:""}</tbody></table></div></div>`:"";
 LASTX={name:"مبيعات-الفروع-بالريال-"+UI.vf+"-"+UI.vt,head:["الفرع"].concat(S.months,["المجموع","أيام البيع","متوسط اليوم"]),rows:()=>S.stores.map(e=>[e.s].concat(S.months.map(m=>r2(e.m[m]||0)),[r2(e.a),e.days,e.days?r2(e.a/e.days):0])).concat(st?[["",""],["اليوم","المبيعات"]].concat(S.days.map(d=>[d,r2(S.byDay[d])])):[]),prn:{ttl:"مبيعات الفروع بالريال"+(st?" · "+st:""),sub:UI.vf+" → "+UI.vt}};
 return bar+src+`<div class="stk-tiles">${T.join("")}</div>
 <div class="stk-up"><div class="stk-card"><h3>${st?nm(st):"ترتيب الفروع"}</h3><div class="tw"><table class="stk-t"><thead><tr><th class="n">#</th><th>الفرع</th><th class="n">المبيعات</th><th class="n">النصيب</th><th class="n">متوسط اليوم</th></tr></thead><tbody>${S.stores.map((e,i)=>`<tr><td class="n rk">${i+1}</td><td><a href="#" data-sk="vst" data-v="${E(e.s)}" style="color:inherit">${nm(e.s)}</a></td><td class="n"><b>${fmt(e.a)}</b></td><td class="n">${S.total>0?pct(e.a/S.total):""}</td><td class="n">${e.days?fmt(e.a/e.days):""}</td></tr>`).join("")}</tbody></table></div>${st?`<div class="stk-act"><button class="bt s" type="button" data-sk="vst" data-v="">عرض كل الفروع</button></div>`:`<p class="stk-src">اضغط اسم فرع لترى أيامه وحده.</p>`}</div>
 <div class="stk-card"><h3>${byD?"يوماً بيوم":"شهراً بشهر"}</h3>${bars}</div></div>${mt}`;
}
function vSales(){
 const code=String(UI.code||"").trim(),end=META&&META.q&&META.q.to?addDays(META.q.to,-1):today();if(!UI.from)UI.from=addDays(end,-29);if(!UI.to)UI.to=end;
 const ids=DATA.code.get(code)||[],cols=[...new Set(ids.map(k=>DATA.k[k][1]))].sort(),szs=[...new Set(ids.filter(k=>!UI.cl||DATA.k[k][1]===UI.cl).map(k=>DATA.k[k][2]))].sort((a,b)=>zk(a)-zk(b));
 const bar=`<div class="stk-bar"><label>الكود<input type="text" data-sf="code" id="stk-code" list="stk-codes" value="${E(UI.code)}" placeholder="اكتب الكود" dir="ltr" autocomplete="off"></label>${cBtn()}<label>اللون<select data-sf="cl" id="stk-cl">${opt(cols,UI.cl,"كل الألوان")}</select></label><label>المقاس<select data-sf="sz" id="stk-sz">${opt(szs,UI.sz,"كل المقاسات")}</select></label><label>الفرع<select data-sf="st" id="stk-st">${opt(stores(0),UI.st,"كل الفروع")}</select></label><label>من يوم<input type="date" data-sf="from" id="stk-from" value="${E(UI.from)}"></label><label>إلى يوم<input type="date" data-sf="to" id="stk-to" value="${E(UI.to)}"></label><span class="sp"></span><button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div><datalist id="stk-codes">${[...DATA.code.keys()].sort().slice(0,3000).map(c=>`<option value="${E(c)}">`).join("")}</datalist>`;
 if(!dHas()){LASTX=null;return bar+`<div class="stk-pan"><div class="stk-em">لم يُرفع ملف التاريخ بعد.<br>ارفعه من تبويب «الربط مع النظام» لتسأل: كم بيع من الكود في فرع من يوم إلى يوم.</div></div>`}
 if(!(UI.from<=UI.to)){LASTX=null;return bar+`<div class="stk-pan"><div class="stk-em">تاريخ البداية بعد تاريخ النهاية.</div></div>`}
 const P={from:UI.from,to:UI.to},dayBars=(by,ds,mx)=>ds.length?ds.map(d=>`<div class="stk-day"><span data-notr>${d}</span><i class="${by[d]<0?"m":""}" style="width:${Math.round(Math.abs(by[d])/mx*62)}%"></i><b>${fmt(by[d])}</b></div>`).join(""):`<p>لا مبيعات في الفترة.</p>`;
 if(!code){// (v276) بلا كود: مبيعات الفترة كلها (الفروع والأكواد الأكثر مبيعاً ويوماً بيوم)
  const O=salesOverview(DATA,{from:UI.from,to:UI.to,store:UI.st,vendor:UI.vn});if(!O){LASTX=null;return bar+em("لا بيانات بهذه الشروط.")}
  const ds=Object.keys(O.byDay).sort(),mx=Math.max(1,...ds.map(d=>Math.abs(O.byDay[d]))),ss=Object.keys(O.bySt).map(Number).sort((a,b)=>O.bySt[b]-O.bySt[a]),best=ds.slice().sort((a,b)=>O.byDay[b]-O.byDay[a])[0];
  LASTX={name:"مبيعات-"+UI.from+"-"+UI.to,head:["الكود","الكمية"],rows:()=>O.codes.map(c=>[c.k,c.q]).concat([["",""],["الفرع","الكمية"]]).concat(ss.map(t=>[DATA.st[t],O.bySt[t]])),prn:{ttl:"المبيعات",sub:UI.from+" → "+UI.to}};
  return bar+`<div class="stk-bar"><label>المورد<select data-sf="vn" id="stk-vn">${opt(vendors(),UI.vn,"كل الموردين")}</select></label><span class="stk-src" style="margin:0">اكتب كوداً في الأعلى لترى مبيعاته وحده، أو اضغط أي كود في الجدول.</span></div>`+gapNote(P)+`<div class="stk-sum"><span><b>${fmt(O.total)}</b>قطعة مباعة (الصافي)</span>${O.ret?`<span><b>${fmt(O.ret)}</b>مرتجع</span>`:""}<span><b>${ds.length}</b>يوم فيه حركة</span><span><b>${ds.length?fmt(O.total/ds.length):0}</b>متوسط اليوم</span>${best?`<span><b data-notr>${fmt(O.byDay[best])}</b>أعلى يوم (<bdi data-notr dir="ltr">${E(best)}</bdi>)</span>`:""}<span><b>${fmt(O.codes.filter(c=>c.q>0).length)}</b>كود بيع منه</span></div>
  <div class="stk-up"><div class="stk-card"><h3>الأكواد الأكثر مبيعاً</h3>${O.codes.length?`<table class="stk-t"><thead><tr><th class="n">#</th><th>الكود</th><th class="n">الكمية</th><th class="n">النصيب</th></tr></thead><tbody>${O.codes.slice(0,40).map((c,i)=>`<tr><td class="n rk">${i+1}</td><td><a href="#" data-sk="icode" data-c="${E(c.k)}" style="color:inherit" data-notr dir="ltr">${E(c.k)}</a>${nmS(c.k)}</td><td class="n"><b>${fmt(c.q)}</b></td><td class="n">${O.total>0?pct(c.q/O.total):""}</td></tr>`).join("")}</tbody></table>${O.codes.length>40?`<p class="stk-src">معروض 40 من ${fmt(O.codes.length)}. القائمة كلها في «إكسل».</p>`:""}`:`<p>لا مبيعات في الفترة.</p>`}</div>
  <div class="stk-card"><h3>حسب الفرع</h3>${ss.length?`<table class="stk-t"><tbody>${ss.map(t=>`<tr><td>${sn(t)}</td><td class="n"><b>${fmt(O.bySt[t])}</b></td><td class="n">${O.total?Math.round(O.bySt[t]/O.total*100)+"%":""}</td></tr>`).join("")}</tbody></table>`:`<p>لا مبيعات في الفترة.</p>`}</div></div>
  <div class="stk-card" style="margin-top:12px"><h3>يوماً بيوم</h3>${dayBars(O.byDay,ds,mx)}</div>`}
 const R=salesQuery(DATA,{code,cl:UI.cl,z:UI.sz,store:UI.st,from:UI.from,to:UI.to});
 if(!R){LASTX=null;return bar+`<div class="stk-pan"><div class="stk-em">الكود <b data-notr dir="ltr">${E(code)}</b> غير موجود.</div></div>`}
 const PB=rcvMonths().length?purchLog(DATA,Object.assign({code,cl:UI.cl,z:UI.sz,from:UI.from,to:UI.to},PURO())):null;
 const days=Object.keys(R.byDay).sort(),mx=Math.max(1,...days.map(d=>Math.abs(R.byDay[d]))),sts=Object.keys(R.bySt).map(Number).sort((a,b)=>R.bySt[b]-R.bySt[a]),ks=Object.keys(R.byK).map(Number).sort((a,b)=>R.byK[b]-R.byK[a]);
 LASTX={name:"مبيعات-"+code+"-"+UI.from+"-"+UI.to,head:["اليوم","الكمية"],rows:()=>days.map(d=>[d,R.byDay[d]]).concat([["",""],["الفرع","الكمية"]]).concat(sts.map(t=>[DATA.st[t],R.bySt[t]]))};
 return bar+gapNote(P)+`<div class="stk-sum"><span><b>${fmt(R.total)}</b>قطعة مباعة (الصافي)</span>${R.ret?`<span><b>${fmt(R.ret)}</b>مرتجع</span>`:""}<span><b>${days.length}</b>يوم فيه حركة</span><span><b>${sts.length}</b>فرع</span>${days.length?`<span><b data-notr dir="ltr">${E(days[0])}</b>أول بيع في الفترة</span><span><b data-notr dir="ltr">${E(days[days.length-1])}</b>آخر بيع في الفترة</span>`:""}${PB?`<span><b>${fmt(PB.q)}</b>اشتريناه في نفس الفترة</span>`:""}</div>
 <div class="stk-act"><button class="bt" type="button" data-sk="tab" data-t="pur">📥 مشتريات هذا الكود</button><button class="bt" type="button" data-sk="tab" data-t="item">🔍 تحليل الصنف</button></div>
 <div class="stk-up"><div class="stk-card"><h3>حسب الفرع</h3>${sts.length?`<table class="stk-t"><tbody>${sts.map(t=>`<tr><td>${sn(t)}</td><td class="n"><b>${R.bySt[t]}</b></td><td class="n">${R.total?Math.round(R.bySt[t]/R.total*100)+"%":""}</td></tr>`).join("")}</tbody></table>`:`<p>لا مبيعات في الفترة.</p>`}
 ${ks.length>1?`<h3 style="margin-top:14px">حسب اللون والمقاس</h3><table class="stk-t"><tbody>${ks.slice(0,40).map(k=>`<tr><td data-notr>${E(DATA.k[k][1]||"—")} · ${E(DATA.k[k][2]||"—")}</td><td class="n"><b>${R.byK[k]}</b></td></tr>`).join("")}</tbody></table>`:""}</div>
 <div class="stk-card"><h3>يوماً بيوم</h3>${days.length?days.map(d=>`<div class="stk-day"><span data-notr>${d}</span><i class="${R.byDay[d]<0?"m":""}" style="width:${Math.round(Math.abs(R.byDay[d])/mx*62)}%"></i><b>${R.byDay[d]}</b></div>`).join(""):`<p>لا مبيعات في الفترة.</p>`}</div></div>`;
}
// (v248) سطر يشرح أثر ملف المشتريات على الراكد
function staleRcvNote(L){
 const f=freshOf(CFG);if(!f)return "";const RR=rcvRange(),rm=rcvMonths();
 if(!rm.length)return `<div class="stk-rep w">لم يُرفع ملف مشتريات بعد، فقد يظهر هنا صنف وصل الفرع حديثاً ولم يأخذ وقته ليُباع. ارفع ملف المشتريات من «الربط مع النظام» ليُستثنى ما استُلم خلال آخر <b data-notr>${fmt(f)}</b> يوماً.</div>`;
 const c=RR?months(RR.from,RR.to).filter(ym=>!(META.d[ym]&&Array.isArray(META.d[ym].rv)&&META.d[ym].rv.length)):[];
 return `<div class="stk-rep${c.length?" w":""}">📥 استُبعد <b data-notr>${fmt(L.fresh||0)}</b> سطراً (<b data-notr>${fmt(L.freshQ||0)}</b> قطعة) لأنه صنف جديد: استلمه المستودع أو الفرع خلال آخر <b data-notr>${fmt(f)}</b> يوماً (من ملف المشتريات)${c.length?`. ⚠️ ملف المشتريات لا يغطي: <b data-notr dir="ltr">${E(c.join("، "))}</b>`:""}.</div>`;
}
function vStale(){
 const P=period(),L=focL(stale(DATA,CFG,{store:UI.st,vendor:UI.vn,min:UI.son,period:P,q:UI.q}),l=>DATA.k[l.ki][0],l=>vnOf(l.vi));
 LASTX={name:"الراكد",head:["الفرع","الكود","اللون","المقاس","المورد","الرصيد","المبيعات"],rows:()=>L.map(l=>{const x=DATA.k[l.ki];return [DATA.st[l.ti],x[0],x[1],x[2],l.vi>=0?DATA.vn[l.vi]:"",l.on,l.sold]})};
 return focBar()+hidNote()+`<div class="stk-bar"><label>الفرع<select data-sf="st" id="stk-st">${opt(stores(1),UI.st,"كل الفروع")}</select></label><label>المورد<select data-sf="vn" id="stk-vn">${opt(vendors(),UI.vn,"كل الموردين")}</select></label><label>بحث بالكود<input type="search" data-sf="q" id="stk-q" value="${E(UI.q)}" placeholder="مثلاً 13016" dir="ltr"></label><label>الرصيد من<input type="number" min="1" max="9999" data-sf="son" id="stk-son" value="${E(UI.son)}" placeholder="${E(CFG.stale)}"></label>${perSel()}<span class="sp"></span>${fclr("st,vn,q,son")}<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>${gapNote(P)}
 <div class="stk-sum"><span><b>${fmt(L.length)}</b>سطر راكد</span><span><b>${fmt(L.reduce((s,l)=>s+l.on,0))}</b>قطعة</span></div>
 ${staleRcvNote(L)}
 ${L.length?`<div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr>${UI.st?"":"<th>الفرع</th>"}<th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">الرصيد</th><th class="n">المبيعات</th></tr></thead><tbody>${L.slice(0,UI.lim).map(l=>`<tr${foCls(l)}>${UI.st?"":`<td>${sn(l.ti)}</td>`}${kCells(l.ki)}<td class="n"><b>${l.on}</b></td><td class="n">${l.sold}</td></tr>`).join("")}</tbody></table></div>${more(L.length)}</div>`:`<div class="stk-pan"><div class="stk-em">لا أصناف راكدة بهذه الشروط.</div></div>`}`;
}
// (v174) فحص المطابقة: يحمّل شهور السنة ثم يقارن مبيعات الأيام بمبيعات ملف الكميات لكل (صنف، فرع)
async function doRecon(){
 const R=fullR();if(!R||!DATA||!DATA.has||BUSY)return;const c=coverage(META,R);if(!c.ok){UI.rec={cov:c};paint();return}
 await needMonths(R.from,R.to);if(months(R.from,R.to).some(ym=>META.d[ym]&&!(DATA.d[ym]&&DATA.d[ym].length))){UI.rec={err:1};paint();return}
 UI.rec=Object.assign({at:Date.now(),from:R.from,to:R.to},reconcile(DATA,R.from,R.to));paint();
}
// تصدير قوائم خارج الجدول المعروض (فروق المطابقة، الأرصدة السالبة، صافي المبيعات السالب)
function xOther(k){
 const kk=l=>{const x=DATA.k[l.ki]||["","",""];return [DATA.st[l.ti],x[0],x[1],x[2]]};
 if(k==="rec")return UI.rec&&UI.rec.diff?{name:"فروق-المطابقة",head:["الفرع","الكود","اللون","المقاس","ملف الكميات","ملفات التاريخ","الفرق"],rows:()=>UI.rec.diff.map(l=>kk(l).concat([l.snap,l.daily,l.daily-l.snap]))}:null;
 const Q=quality(DATA),L=k==="neg"?Q.neg:Q.ns;return {name:k==="neg"?"أرصدة-سالبة":"صافي-مبيعات-سالب",head:["الفرع","الكود","اللون","المقاس","الرصيد","المبيعات"],rows:()=>L.map(l=>kk(l).concat([l.on,l.sold]))};
}
function recHtml(){
 const r=UI.rec;if(!r)return "";
 if(r.cov){const c=r.cov,rg=x=>x[0]===x[1]?x[0]:x[0]+" ← "+x[1];return `<div class="stk-rep w">المطابقة غير ممكنة بعد: ملفات التاريخ لا تغطي فترة ملف الكميات كلها.${c.mon.length?` شهور غير مرفوعة: <b data-notr>${E(c.mon.join(" · "))}</b>.`:""}${c.days.length?` أيام غير مرفوعة: <b data-notr>${E(c.days.slice(0,6).map(rg).join(" · "))}</b>.`:""}</div>`}
 if(r.err)return `<div class="stk-rep r">تعذّر تحميل بعض شهور ملفات التاريخ. تأكد من الإنترنت ثم أعد الفحص.</div>`;
 const per=`<span data-notr dir="ltr">${E(r.from)}</span> ← <span data-notr dir="ltr">${E(r.to)}</span>`;
 if(!r.n)return `<div class="stk-rep g">✅ مطابق تماماً: <b data-notr>${fmt(r.pairs)}</b> خانة (صنف × فرع) متساوية في الملفين، ومجموع المبيعات <b data-notr>${fmt(r.snap)}</b> قطعة. الفترة ${per}</div>`;
 return `<div class="stk-rep r">❌ <b data-notr>${fmt(r.n)}</b> خانة مختلفة من <b data-notr>${fmt(r.pairs)}</b>. مجموع ملف الكميات <b data-notr>${fmt(r.snap)}</b> ومجموع ملفات التاريخ <b data-notr>${fmt(r.daily)}</b>. الفترة ${per}. السبب المعتاد: تنزيل الملفين في وقتين مختلفين، أو ملف تاريخ لا يشمل كل الفروع.</div>
 <div class="tw"><table class="stk-t"><thead><tr><th>الفرع</th><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">ملف الكميات</th><th class="n">ملفات التاريخ</th></tr></thead><tbody>${r.diff.slice(0,25).map(l=>`<tr><td>${sn(l.ti)}</td>${kCells(l.ki)}<td class="n">${fmt(l.snap)}</td><td class="n z">${fmt(l.daily)}</td></tr>`).join("")}</tbody></table></div><button class="bt s" type="button" data-sk="recx" style="margin-top:8px">⬇️ إكسل (أكبر 300 فرق)</button>`;
}
/* 🔌 (v391) «الربط مع النظام»: ما يصل من نظام الشركة (Prism)، ومن أين يأتي، وأين يظهر في المنصة؛ والرفع اليدوي احتياط مطوي تحت */
// ⚡ (v401) مواعيد السحب (stk/sched) و«آخر العمليات» (stk/qd): الأكواد اللي اتحرّكت من آخر لقطة كاملة، تُدمج فوق اللقطة وتُقرأ كل دقيقة والقسم مفتوح
let SCHED=null,QD=null,LIVET=0,LIVEDIRTY=false;
const SCH0={full:60,live:0,from:9,to:24};
const schOf=()=>{const s=SCHED||{},o=Object.assign({},SCH0);if([30,60,120].indexOf(N(s.full))>=0)o.full=N(s.full);if([0,1,5,15].indexOf(N(s.live))>=0)o.live=N(s.live);if(N(s.from)>=0&&N(s.to)<=24&&N(s.from)<N(s.to)&&s.to!==undefined){o.from=N(s.from);o.to=N(s.to)}return o};
async function qdApply(d){
 if(!d||!d.z||!META||!META.q||N(d.base)!==N(META.q.at)||!DATA||!DATA.has)return false;
 if(QD&&QD.at===N(d.at))return false;
 const P=JSON.parse(await gun(d.z));if(!P||!P.q||!Array.isArray(P.c))return false;
 mergeQ(DATA,P.q,P.c);soldReset();QD={at:N(d.at),n:N(d.n),base:N(d.base)};return true}
async function qdFetch(fb){try{const s=await fb.getDoc(fb.doc(X.db,"stk","qd"));const d=s.exists()?s.data():null;if(d&&META&&META.q&&N(d.base)===N(META.q.at)&&!d.z)QD={at:N(d.at),n:0,base:N(d.base)};return await qdApply(d)?d:null}catch(e){return null}}
const typing=()=>{const a=document.activeElement;return !!(a&&ROOT&&ROOT.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))};
async function liveTick(){
 if(!X||!LOADED||LOADING||BUSY||!ROOT||!ROOT.isConnected||document.hidden)return;
 if(LIVEDIRTY&&!typing()){LIVEDIRTY=false;paint()}
 try{const fb=await FB();
  if(UI.tab==="up"){try{const c=await fb.getDoc(fb.doc(X.db,"stk","sched"));const n=c.exists()?c.data():null;if(JSON.stringify(n)!==JSON.stringify(SCHED)){SCHED=n;if(typing()||UI.sch)LIVEDIRTY=true;else paint()}}catch(e){}}// تغيّرت من جهاز آخر: يُعاد رسم الكارت
  if(!DATA||!DATA.has)return;
  if(await slpLoad(false)){if(typing())LIVEDIRTY=true;else paint()}// 🚚 (v412) السندات في الطريق
  if(!X.ro&&UI.tab==="al"&&await alLoad(false)){if(typing()||UI.alf)LIVEDIRTY=true;else paint()}// 🚨 (v418) ما نبّه به السيرفر
  const s=await fb.getDoc(fb.doc(X.db,"stk","qd"));const d=s.exists()?s.data():null;if(!d)return;
  if(META&&META.q&&N(d.base)>N(META.q.at)){LOADED=false;QD=null;load();return}// لقطة كاملة أحدث وصلت: تُحمَّل كلها من جديد
  if(!d.z){if(META&&META.q&&N(d.base)===N(META.q.at))QD={at:N(d.at),n:0,base:N(d.base)};return}
  if(await qdApply(d)){if(typing())LIVEDIRTY=true;else paint()}
 }catch(e){}}
function liveStart(){if(!LIVET&&typeof setInterval==="function")LIVET=setInterval(liveTick,60000)}
async function schSave(){
 if(!X||X.ro)return;const v=Object.assign(schOf(),UI.sch||{});
 if([30,60,120].indexOf(v.full)<0||[0,1,5,15].indexOf(v.live)<0||!(v.from>=0&&v.to<=24&&v.from<v.to)){if(X.toast)X.toast("ساعة البداية يجب أن تكون قبل ساعة النهاية");return}
 const doc={v:1,full:v.full,live:v.live,from:v.from,to:v.to,at:Date.now(),by:by()};
 try{const fb=await FB();await fb.setDoc(fb.doc(X.db,"stk","sched"),doc);SCHED=doc;UI.sch=null;if(X.toast)X.toast("✅ حُفظت المواعيد، ويعمل بها برنامج الربط خلال دقيقة");paint(false)}
 catch(e){if(X.toast)X.toast(e&&e.code==="permission-denied"?"تعذّر الحفظ: الصق القواعد الجديدة في Supabase":"تعذّر حفظ المواعيد، حاول مرة أخرى")}}
const hh=h=>h===0||h===24?"12 ص":h<12?h+" ص":h===12?"12 م":(h-12)+" م";
let LNK=0,LCAT=null,LVM=null,LMO=false;// LNK: 0 لم يُحمَّل، 1 جاري، 2 تم
async function lnkLoad(){if(LNK||!X)return;LNK=1;
 try{const fb=await FB();
  try{const s=await fb.getDoc(fb.doc(X.db,"cat","meta"));LCAT=s.exists()?s.data():null}catch(e){LCAT=null}
  if(X.sv&&!VALM)try{const s=await fb.getDoc(fb.doc(X.db,"stkv","meta"));LVM=s.exists()?s.data():null}catch(e){LVM=null}
  if(!PUB&&DATA&&DATA.has)await loadPub()}catch(e){}
 LNK=2;if(X&&UI.tab==="up"&&!BUSY)paint(false)}
const lnN=(n,w)=>n===1?"منذ "+w[0]:n===2?"منذ "+w[1]:n<=10?"منذ "+n+" "+w[2]:"منذ "+n+" "+w[3];
const lnAgo=t=>{const m=Math.max(0,Math.round((Date.now()-N(t))/6e4));return m<1?"الآن":m<60?lnN(m,["دقيقة","دقيقتين","دقائق","دقيقة"]):m<1440?lnN(Math.round(m/60),["ساعة","ساعتين","ساعات","ساعة"]):lnN(Math.round(m/1440),["يوم","يومين","أيام","يوماً"])};
const lnDay=t=>{if(!t)return "";const d=new Date(N(t)),y=new Date(Date.now()-864e5),n=new Date(),k=x=>x.getFullYear()+"-"+x.getMonth()+"-"+x.getDate(),hm=p2(d.getHours())+":"+p2(d.getMinutes());return k(d)===k(n)?"اليوم "+hm:k(d)===k(y)?"أمس "+hm:dts(t)};
// كم يوماً من الشهر تغطيه قائمة فترات [من، إلى] (حتى أمس في الشهر الحالي)
function lnFrac(cv,ym){const a=ym+"-01",y=+ym.slice(0,4),m=+ym.slice(5,7),last=ym+"-"+p2(new Date(y,m,0).getDate()),yd=addDays(dts(Date.now()).slice(0,10),-1),b=last<yd?last:yd;if(b<a)return 0;
 let tot=0,got=0;for(let d=a;d<=b;d=addDays(d,1)){tot++;if((cv||[]).some(r=>Array.isArray(r)&&r[0]<=d&&d<=r[1]))got++}return tot?got/tot:0}
// نفس الشيء لفترات بأرقام أيام الشهر (cv و rv في stk/meta)
function lnFracD(cv,ym){const y=+ym.slice(0,4),m=+ym.slice(5,7),n=new Date(y,m,0).getDate(),yd=addDays(dts(Date.now()).slice(0,10),-1),b=yd.slice(0,7)===ym?+yd.slice(8,10):yd<ym?0:n;if(b<1)return 0;
 let got=0;for(let k=1;k<=b;k++)if((cv||[]).some(r=>Array.isArray(r)&&N(r[0])<=k&&k<=N(r[1])))got++;return got/b}
// موعد تحديث الكميات: كل ساعة من 9 ص حتى 12 م
const lnNextQ=t=>{const s=schOf(),n=Date.now(),x=new Date(N(t)+s.full*6e4),h=x.getHours();if(!t||x.getTime()<=n)return new Date(n).getHours()>=s.from&&new Date(n).getHours()<s.to?"خلال دقيقة":p2(s.from%24)+":00";return h>=s.from&&h<s.to?p2(h)+":"+p2(x.getMinutes()):p2(s.from%24)+":00"};
const lnLateQ=t=>{if(!t)return false;const s=schOf(),age=(Date.now()-N(t))/6e4,h=new Date().getHours();return h>=s.from+1&&h<s.to?age>s.full*1.5+35:age>12*60};
const lnLateN=t=>!!t&&(Date.now()-N(t))/36e5>27;
function lnPill(t,late,lbl){return t?`<span class="stl-p ${late?"late":"ok"}">${late?"⚠️ متأخر · ":"✓ "}<span>${E(lbl||lnAgo(t))}</span></span>`:`<span class="stl-p no">لم يصل بعد</span>`}
// ⏱ (v401) كارت المواعيد: من المنصة، ويغيّرها الأدمن ومالك النظام (stk/sched)
function schCard(q){
 const s=schOf(),v=Object.assign({},s,UI.sch||{}),ed=!X.ro,ch=!!UI.sch&&["full","live","from","to"].some(k=>v[k]!==s[k]);
 const fullT=m=>m===30?"كل نصف ساعة":m===60?"كل ساعة":"كل ساعتين",liveT=m=>!m?"متوقف":m===1?"كل دقيقة":m===5?"كل 5 دقائق":"كل 15 دقيقة";
 const sel=(k,L,lb)=>`<select data-sch="${k}" aria-label="${lb}">${L.map(o=>`<option value="${o[0]}"${v[k]===o[0]?" selected":""}>${o[1]}</option>`).join("")}</select>`;
 const H=[];for(let i=0;i<=24;i++)H.push([i,hh(i)]);
 const row=(t,val,sub)=>`<div><span>${t}${sub?`<em>${sub}</em>`:""}</span>${val}</div>`;
 return `<div class="stk-card stl-sch"><h3>⏱ المواعيد</h3>
  ${row("الكميات والرصيد كاملة",ed?sel("full",[[30,fullT(30)],[60,fullT(60)],[120,fullT(120)]],"الكميات والرصيد كاملة"):`<small>${fullT(s.full)}</small>`)}
  ${row("آخر العمليات فقط",ed?sel("live",[[0,liveT(0)],[1,liveT(1)],[5,liveT(5)],[15,liveT(15)]],"آخر العمليات فقط"):`<small>${liveT(s.live)}</small>`,"الأكواد التي بيعت أو حُوّلت أو استُلمت أو سُوّيت")}
  ${row("ساعات العمل",ed?`<span class="stl-hr">من ${sel("from",H.slice(0,24),"من")} إلى ${sel("to",H.slice(1),"إلى")}</span>`:`<small>من ${hh(s.from)} إلى ${hh(s.to)}</small>`)}
  ${ch?`<div class="stl-sv"><button class="bt s" type="button" data-sk="schsave">💾 احفظ المواعيد</button><button class="bt s" type="button" data-sk="schundo">تراجع</button></div>`:""}
  ${row("المبيعات اليومية والمشتريات"+(X.sv?" والمبيعات بالريال":""),"<small>كل ليلة الساعة 2 ص</small>")}
  ${row("كتالوج الأصناف","<small>كل ليلة إذا تغيّر</small>")}
  ${QD&&QD.at&&QD.n?row("آخر العمليات وصلت",`<b class="stl-p nx" data-notr>${E(lnAgo(QD.at))} · ${fmt(QD.n)} كود</b>`):""}
  ${q&&q.auto?row("تحديث الكميات القادم",`<b class="stl-p nx" data-notr dir="ltr">${lnNextQ(q.at)}</b>`):""}
  ${ed?`<p class="stl-nt">يعمل بها برنامج الربط خلال دقيقة من الحفظ. تحديث آخر العمليات يقرأ من نظام الشركة الأكواد المتحرّكة فقط، واللقطة الكاملة تصحّح أي فرق.</p>`:""}</div>`}
function vUp(){
 if(!LNK)setTimeout(lnkLoad,0);
 const q=META&&META.q,d=META&&META.d?META.d:{},yall=Object.keys(d).sort(),yms=yall.filter(ym=>N(d[ym].sold)!==0||N(d[ym].dmax)>0&&!d[ym].rv),has=DATA&&DATA.has,FR=fullR(),Q=has?quality(DATA):null;
 const VM=VALM||LVM,vy=VM&&VM.y?Object.keys(VM.y).sort():[],rm=rcvMonths();
 const dAuto=yall.filter(ym=>d[ym].auto),dAt=yall.reduce((s,ym)=>Math.max(s,N(d[ym].at)),0),dAtA=dAuto.reduce((s,ym)=>Math.max(s,N(d[ym].at)),0);
 const vAt=vy.reduce((s,y)=>Math.max(s,N(VM.y[y].at)),0),vAuto=vy.some(y=>VM.y[y].auto);
 const auto=!!(q&&q.auto)||dAuto.length>0||vAuto,lq=!!(q&&q.auto)&&lnLateQ(q.at),ld=dAuto.length>0&&lnLateN(dAtA),lv=vAuto&&X.sv&&lnLateN(vAt),late=lq||ld||lv;
 const sold=yms.reduce((s,ym)=>s+N(d[ym].sold),0),rq=rm.reduce((s,ym)=>s+N(d[ym].rq),0),vt=vy.reduce((s,y)=>s+N(VM.y[y].tot),0);
 const dFirst=yms.length?(N(d[yms[0]].dmin)?yms[0]+"-"+p2(N(d[yms[0]].dmin)):yms[0]):"",dLast=yms.length?(N(d[yms[yms.length-1]].dmax)?yms[yms.length-1]+"-"+p2(N(d[yms[yms.length-1]].dmax)):yms[yms.length-1]):"";
 const go=(t,l)=>has&&TABS.some(a=>a[0]===t)&&!(t==="val"&&!X.sv)?`<button type="button" data-sk="tab" data-t="${t}">${l}</button>`:`<i>${l}</i>`;
 const kv=L=>`<div class="stl-kv">${L.filter(Boolean).map(x=>`<span>${x[0]}</span><b data-notr dir="${x[2]?"rtl":"ltr"}">${x[1]}</b>`).join("")}</div>`;
 const card=(ic,t,pill,big,unit,rows,where,src,extra)=>`<div class="stk-card stl-s"><div class="stl-t"><span>${ic}</span><b>${t}</b>${pill}</div><div class="stl-big"><b data-notr dir="ltr">${big}</b> <small>${unit}</small></div>${kv(rows)}<div class="stl-w">${where}</div>${extra||""}<div class="stl-src">${src}</div></div>`;
 const fr=(a,b)=>a&&b?"من "+E(a)+" إلى "+E(b):"—";
 // الحالة والمواعيد
 const st=!auto?["no","الربط لم يرسل بيانات بعد","تُعرض هنا البيانات فور وصول أول إرسال من برنامج الربط. إلى ذلك الحين يعمل الرفع اليدوي تحت كما كان."]:late?["late","الربط متأخر","لم تصل بعض البيانات في موعدها. تأكد أن جهاز المدير يعمل ومتصل بالشبكة (Radmin)."]:["ok","متصل ويعمل","البيانات تصل تلقائياً من نظام الشركة، ولا حاجة لرفع ملفات."];
 const last=Math.max(q?N(q.at):0,dAt,X.sv?vAt:0,QD&&QD.n?QD.at:0);
 const hero=`<div class="stl-hero"><div class="stk-card stl-st"><div class="stl-r"><span class="stl-dot ${st[0]}"></span><h3>${st[1]}</h3>${last?`<span class="stl-p ${st[0]==="ok"?"ok":"no"}">آخر وصول <span>${E(lnAgo(last))}</span></span>`:""}</div><p>${st[2]}</p>
  <div class="stl-flow"><div><b>🗄 نظام الشركة</b><small data-notr>Retail Pro Prism</small><small>قراءة فقط</small></div><span>←</span><div><b>💻 برنامج الربط</b><small>على جهاز المدير</small></div><span>←</span><div class="me"><b>☁️ المنصة</b><small>تحليل المخزون والفروع</small></div></div></div>
  ${schCard(q)}</div>`;
 // البيانات التي تُسحب
 const sQ=card("📦","الرصيد والكميات",q?lnPill(q.at,lq):lnPill(0),q?fmt(q.on):"—","قطعة"+(has?" في "+fmt(DATA.st.length)+" مخزناً":""),
  q?[["الأصناف (كود ولون ومقاس)",fmt(q.skus)],["السطور",fmt(q.rows)],["المباع من أول السنة",fmt(q.sold)],q.rc?["المستلم من أول السنة",fmt(q.rc)]:null,["آخر وصول",E(lnDay(q.at))]]:[],
  go("home","لوحة اليوم")+go("need","نواقص الفروع")+go("buy","الشراء المقترح")+go("ask","اسأل"),"من النظام: رصيد كل صنف في كل مخزن");
 const sD=card("🛍","المبيعات اليومية",yms.length?lnPill(dAt,ld):lnPill(0),yms.length?fmt(sold):"—","قطعة",
  yms.length?[["الفترة",fr(dFirst,dLast),1],["الشهور",fmt(yms.length)],["آخر وصول",E(lnDay(dAt))]]:[],
  go("sales","المبيعات")+go("item","تحليل صنف")+go("ask","اسأل"),"من النظام: فواتير البيع المرحّلة والمرتجع لكل صنف وفرع ويوم");
 const sV=X.sv?card("💰","المبيعات بالريال",vy.length?lnPill(vAt,lv):lnPill(0),vy.length?fmt(Math.round(vt)):"—","ريال",
  vy.length?[["السنوات",E(vy.join(" · "))],VALM?["أساس الضريبة",E(valTxT(vy[0]+"-01-01",vy[vy.length-1]+"-12-31")),1]:null,["آخر وصول",E(lnDay(vAt))]]:[],
  go("val","مبيعات الفروع بالريال"),"من النظام: مبالغ الفواتير لكل فرع ويوم · تظهر لمن له صلاحيتها فقط"):"";
 const sR=card("📥","المشتريات من المورد",rm.length?lnPill(rm.reduce((s,ym)=>Math.max(s,N(d[ym].at)),0),ld):lnPill(0),rm.length?fmt(rq):"—","قطعة مستلمة",
  rm.length?[["الشهور",fmt(rm.length)],["الفترة",fr(rm[0],rm[rm.length-1]),1]]:[],
  go("pur","المشتريات")+go("stale","الراكد")+go("item","تحليل صنف"),"من النظام: أذون الاستلام من المورد ومرتجعها");
 const sC=card("🏷","كتالوج الأصناف",LCAT&&LCAT.at?lnPill(LCAT.at,false):LNK<2?`<span class="stl-p no">…</span>`:lnPill(0),LCAT?fmt(N(LCAT.n)):"—","كود",
  LCAT?[["آخر تحديث",E(lnDay(LCAT.at))],LCAT.src?["المصدر",E(String(LCAT.src))]:null]:[],
  `<i>كتالوج الأصناف</i><i>ورقة طلب الفرع</i>`,"من النظام: الأصناف النشطة فقط");
 const sP=has?card("📤","النشر للفروع",PUB&&PUB.at?lnPill(PUB.at,false):lnPill(0),PUB&&PUB.n?fmt(N(PUB.n)):"—","سطراً منشوراً",
  [["آخر نشر",PUB&&PUB.at?E(lnDay(PUB.at)):"لم يُنشر بعد",PUB&&PUB.at?0:1]],
  `<i>ورقة الطلب في الفروع</i>`,"يُحسب في المنصة من الرصيد بـ«القواعد»، ويُنشر تلقائياً مع كل وصول للكميات",
  X.ro?"":`<button class="bt s" type="button" data-sk="pub">📤 انشر للفروع الآن</button>`):"";
 const streams=`<div class="stl-sec"><h3>البيانات التي تصل</h3><small>ما يصل من كل نوع، ومن أين في النظام، وأين تجده في المنصة</small></div><div class="stl-grid">${sQ}${sD}${sV}${sR}${sC}${sP}</div>`;
 // التغطية شهراً بشهر
 const now=dts(Date.now()).slice(0,7),vm=ym=>{const y=ym.slice(0,4);return VM&&VM.y&&VM.y[y]?lnFrac(VM.y[y].cv,ym):0};
 let a0=yms[0]||"";vy.forEach(y=>{const c=(VM.y[y].cv||[])[0];if(c&&(!a0||String(c[0]).slice(0,7)<a0))a0=String(c[0]).slice(0,7)});rm.forEach(ym=>{if(!a0||ym<a0)a0=ym});
 let cov="";
 if(a0){const MN=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"],y0=+a0.slice(0,4),y1=+now.slice(0,4);let h=`<div></div>`+MN.map((m,i)=>`<div class="h" data-n="${i+1}">${m}</div>`).join("");
  for(let y=y0;y<=y1;y++){h+=`<div class="y" data-notr>${y}</div>`;for(let m=1;m<=12;m++){const ym=y+"-"+p2(m);if(ym<a0||ym>now){h+=`<div class="c no"></div>`;continue}
   const fs=yms.indexOf(ym)>=0?(Array.isArray(d[ym].cv)&&d[ym].cv.length?(lnFracD(d[ym].cv,ym)>.9?1:.5):1):0,fp=d[ym]&&Array.isArray(d[ym].rv)&&d[ym].rv.length?(lnFracD(d[ym].rv,ym)>.9?1:.5):0,fv=X.sv?(f=>f>.9?1:f>0?.5:0)(vm(ym)):-1;
   const t=ym+" · المبيعات "+(fs?"✓":"✗")+" · المشتريات "+(fp?"✓":"✗")+(X.sv?" · بالريال "+(fv?"✓":"✗"):"");
   const s=(cl,f)=>f<0?"":`<i class="${cl}${f===0?" z":f<1?" p":""}"></i>`;h+=`<div class="c" title="${E(t)}">${s("a",fs)}${s("b",fp)}${s("v",fv)}</div>`}}
  cov=`<div class="stl-sec"><h3>التغطية شهراً بشهر</h3><small>كل خانة شهر، وكل لون نوع بيانات. الخانة الباهتة ناقصة أو لم تصل.</small></div><div class="stk-card stl-cov"><div class="stl-cv">${h}</div><div class="stl-lg"><span><i class="a"></i>المبيعات اليومية</span><span><i class="b"></i>المشتريات</span>${X.sv?`<span><i class="v"></i>المبيعات بالريال</span>`:""}<span><i class="no"></i>قبل بداية البيانات</span></div></div>`}
 // آخر ما وصل
 const ev=[];if(q)ev.push([N(q.at),"📦","الكميات والرصيد",fmt(q.rows)+" سطر · "+fmt(q.skus)+" صنف"+(q.auto?" · من برنامج الربط":" · رفع يدوي")]);
 if(dAt){const L=yall.filter(ym=>Math.abs(N(d[ym].at)-dAt)<36e5);ev.push([dAt,"🛍","المبيعات اليومية"+(L.some(ym=>d[ym].rv)?" والمشتريات":""),(L.length>2?"من "+L[0]+" إلى "+L[L.length-1]+" ("+L.length+" شهراً)":L.join(" · "))+(L.some(ym=>d[ym].auto)?" · من برنامج الربط":" · رفع يدوي")])}
 if(X.sv&&vAt)ev.push([vAt,"💰","المبيعات بالريال",vy.filter(y=>Math.abs(N(VM.y[y].at)-vAt)<36e5).join(" · ")+(vAuto?" · من برنامج الربط":" · رفع يدوي")]);
 if(LCAT&&LCAT.at)ev.push([N(LCAT.at),"🏷","كتالوج الأصناف",fmt(N(LCAT.n))+" كود"]);
 if(PUB&&PUB.at)ev.push([N(PUB.at),"📤","النشر للفروع",fmt(N(PUB.n))+" سطراً"]);
 if(QD&&QD.at&&QD.n)ev.push([QD.at,"⚡","آخر العمليات",fmt(QD.n)+" كود تحرّك منذ آخر لقطة كاملة"]);
 ev.sort((a,b)=>b[0]-a[0]);
 const log=`<div class="stk-card stl-log"><h3>🕘 آخر ما وصل</h3>${ev.length?ev.map(e=>`<div><span data-notr dir="ltr">${E(lnDay(e[0]))}</span><em>${e[1]}</em><p><b>${e[2]}</b><small data-notr>${E(e[3])}</small></p></div>`).join(""):`<p>لم يصل شيء بعد.</p>`}</div>`;
 // الجودة والمطابقة (كما كانت)
 const qa=has?`<div class="stk-card stl-qa"><h3>🔎 جودة البيانات</h3><p>تأتي من النظام كما هي وتدخل في الحساب كما هي، وتُعرض هنا لتُراجَع هناك.</p>
  <div class="stk-day"><span style="width:auto;flex:1;direction:rtl">أصناف رصيدها سالب</span><b data-notr>${fmt(Q.neg.length)}</b>${Q.neg.length?`<button class="bt s" type="button" data-sk="qx" data-k="neg">⬇️ إكسل</button>`:""}</div>
  <div class="stk-day"><span style="width:auto;flex:1;direction:rtl">أصناف مرتجعها أكثر من بيعها</span><b data-notr>${fmt(Q.ns.length)}</b>${Q.ns.length?`<button class="bt s" type="button" data-sk="qx" data-k="ns">⬇️ إكسل</button>`:""}</div>
  <h3 style="margin-top:14px;font-size:15px">مطابقة المبيعات اليومية مع الكميات</h3><p>تتأكد أن مبيعات الأيام تساوي مبيعات الرصيد لكل صنف في كل فرع.</p>${!FR?`<p>تحتاج كميات فيها فترة التقرير.</p>`:!yms.length?`<p>تحتاج المبيعات اليومية أولاً.</p>`:`<button class="bt p" type="button" data-sk="recon">افحص الآن</button>`}<div style="margin-top:10px">${recHtml()}</div></div>`:"";
 // الرفع اليدوي والأدوات: مطوي، ويُفتح وحده لو لا ربط بعد أو بعد رفع
 const open=UI.man!==undefined?UI.man:(!auto||REP.length>0);LMO=open;
 const dcov=q&&N(q.sold)?Math.round(sold/N(q.sold)*100):0,need=q&&q.from&&q.to?months(q.from,addDays(q.to,-1)):yms;
 const drop=X.ro?`<div class="stk-rep">صلاحيتك في هذا القسم للمشاهدة والتحليل. الرفع اليدوي وتحديث الجداول للأدمن ومالك النظام.</div>`:`<label class="stk-drop" id="stk-drop"><input type="file" id="stk-file" accept=".xlsx,.csv" multiple><b>⬆️ ارفع ملفات Power BI يدوياً</b><small>احتياط فقط إذا توقف الربط: ملف الكميات أو التاريخ أو المشتريات أو قيمة المبيعات (أو اسحبها هنا). المنصة تتعرّف على كل ملف من أعمدته.</small></label>`;
 const man=`<div class="stk-card stl-man"><button type="button" data-sk="lman" class="stl-mh"><span>📁 الرفع اليدوي وأدوات الإدارة</span><small>${open?"إخفاء":"إظهار"}</small></button>${open?`<div class="stl-mb">${drop}
  <div class="stk-up"><div class="stk-card"><h3>📅 أشهر المبيعات اليومية</h3>${yms.length?`<p>${fmt(yms.length)} شهر محفوظ · ${fmt(sold)} قطعة${q?` · تغطي <b>${dcov}%</b> من مبيعات الكميات`:""}</p>`:"<p>لم يصل شيء بعد.</p>"}<div class="stk-mo">${need.map(ym=>d[ym]?`<span data-notr title="${fmt(d[ym].n)} · ${N(d[ym].dmin)}–${N(d[ym].dmax)}">${ym} ✓</span>`:`<span class="x" data-notr>${ym}</span>`).join("")}</div></div>${histCard()}</div>${tabCard()}</div>`:""}</div>`;
 return `${REP.map(r=>`<div class="stk-rep ${r.kind==="g"?"g":r.kind==="w"?"w":"r"}">${r.f?`<b data-notr>${E(r.f)}</b> — `:""}${E(r.t)}</div>`).join("")}${hero}${streams}${cov}<div class="stl-two">${log}${qa}</div>${man}`;
}
function vCfg(){
 const row=(k,t,s,mn)=>`<div class="f"><div><b>${t}</b><small>${s}</small></div><input type="number" min="${mn}" max="9999" data-cf="${k}" id="stk-c-${k}" value="${E(CFG[k])}"></div>`;
 return `<div class="stk-card stk-cfg"><h3>⚙ قواعد التحليل</h3><p>تُطبَّق على كل التبويبات، وتُحفظ لك ولملّاك النظام.</p>
 ${row("min","حد النواقص","الفرع يحتاج تزويداً إذا كان رصيده من الصنف أقل من هذا الرقم.",1)}
 ${row("keep","أقل كمية تبقى عند الفرع المسحوب منه","عند اقتراح التحويل لا يُسحب من الفرع ما ينزل رصيده عن هذا الرقم.",0)}
 ${row("slow","الفرع «لا يبيع» إذا كانت مبيعاته لا تزيد على","يُسحب فقط من فرع مبيعاته من الصنف في الفترة لا تزيد على هذا الرقم (صفر = لم يبع شيئاً).",0)}
 ${row("stale","حد الراكد","الصنف راكد في الفرع إذا كان رصيده هذا الرقم أو أكثر ولم يبع.",1)}
 <div class="f"><div><b>أيام التغطية</b><small>الكمية المقترحة للفرع = ما يكفيه هذا العدد من الأيام بمعدل بيعه للصنف، ولا تقل عن حد النواقص، ولا تزيد على رصيد المستودع. صفر = إكمال الحد فقط (كما كان).</small></div><input type="number" min="0" max="365" data-cv="1" id="stk-c-cov" value="${covOf(CFG)}"></div>
 <div class="f"><div><b>الصنف المستلم حديثاً ليس راكداً (يوماً)</b><small>من ملف المشتريات: صنف (كود ولون ومقاس) استلمه المستودع من المورد أو استلمه الفرع خلال هذا العدد من الأيام لا يظهر في «الراكد» في أي فرع حتى لو لم يبع بعد. صفر = بلا استثناء.</small></div><input type="number" min="0" max="365" data-frs="1" id="stk-c-fr" value="${freshOf(CFG)}"></div>
 <div class="f"><div><b>ترتيب أولوية الأكواد في النواقص</b><small>الأكواد التي تبدأ بهذه الأرقام تظهر أولاً بهذا الترتيب داخل كل فرع في «نواقص الفروع» و«خطة اليوم»، ثم باقي الأكواد. افصل بينها بفاصلة. اتركها فارغة للترتيب العادي بالكود.</small></div><input type="text" data-pr="1" id="stk-c-pri" dir="ltr" autocomplete="off" maxlength="300" value="${E(priList(CFG).join(", "))}" style="max-width:340px;height:42px"></div>
 <div class="f"><div><b>مخزن المستودع</b><small>المخزن الذي تُحسب منه النواقص.</small></div><select data-cf="wh" id="stk-c-wh" style="height:42px;max-width:220px">${DATA.st.slice().sort().map(s=>`<option data-notr${s===CFG.wh?" selected":""}>${E(s)}</option>`).join("")}</select></div>
 <div class="f"><div><b>مخازن خارج التحليل</b><small>لا تظهر في النواقص ولا يُسحب منها ولا يُرسل إليها.</small><div class="stk-chk" style="margin-top:8px">${DATA.st.filter(s=>s!==CFG.wh).sort().map(s=>`<label data-notr><input type="checkbox" data-cx="${E(s)}"${(CFG.ex||[]).indexOf(s)>=0?" checked":""}>${E(s)}</label>`).join("")}</div></div></div>
 <div class="f"><div><b>حدود خاصة</b><small>حد نواقص مختلف لمورد أو لكود بعينه (مثلاً 20 لمورد معيّن). الكود يغلب المورد.</small>
 <div style="margin-top:8px">${(CFG.ov||[]).map((o,i)=>o.t==="a"||o.t==="cov"||o.t==="pri"||o.t==="fr"?"":`<div class="stk-day"><span style="width:auto" data-notr>${o.t==="c"?"كود":"مورد"}: ${E(o.k)}</span><b>أقل من ${N(o.min)}</b><button class="bt s" type="button" data-sk="ovx" data-i="${i}">حذف</button></div>`).join("")||`<small>لا حدود خاصة.</small>`}</div>
 <div class="stk-bar" style="margin-top:10px;border:0;padding:0;background:none"><label>النوع<select id="stk-ot"><option value="v">مورد</option><option value="c">كود</option></select></label><label>المورد<select id="stk-ov">${opt(vendors(),"","اختر المورد")}</select></label><label>أو الكود<input type="text" id="stk-oc" list="stk-codes2" dir="ltr" autocomplete="off"></label><label>الحد<input type="number" id="stk-om" min="1" max="9999" value="20"></label><button class="bt" type="button" data-sk="ova">إضافة</button></div><datalist id="stk-codes2">${[...DATA.code.keys()].sort().slice(0,3000).map(c=>`<option value="${E(c)}">`).join("")}</datalist></div></div>
 <div class="f"><div><b>أسماء الفروع في «اسأل»</b><small>الاسم الذي تكتبه في السؤال ليُفهم أنه هذا المخزن (مثلاً «النخيل»). رقم الفرع واسمه الإنجليزي وأشهر الأسماء العربية مفهومة من غير إضافة. الاسم الذي تضيفه يغلب المعروف.</small>
 <div style="margin-top:8px">${(CFG.ov||[]).map((o,i)=>o.t!=="a"?"":`<div class="stk-day"><span style="width:auto;direction:rtl" data-notr>${E(o.k)}</span><b data-notr dir="ltr">${E(o.s)}</b><button class="bt s" type="button" data-sk="ovx" data-i="${i}">حذف</button></div>`).join("")||`<small>لم تُضف أسماء.</small>`}</div>
 <div class="stk-bar" style="margin-top:10px;border:0;padding:0;background:none"><label>الاسم كما تكتبه<input type="text" id="stk-an" maxlength="40" autocomplete="off"></label><label>المخزن<select id="stk-as">${opt(DATA.st.slice().sort(),"","اختر المخزن")}</select></label><button class="bt" type="button" data-sk="ala">إضافة</button></div>
 <details style="margin-top:10px"><summary style="cursor:pointer;font-size:13px;color:var(--mut)">الأسماء العربية المعروفة تلقائياً</summary><div style="margin-top:6px;font-size:13px;line-height:2" data-notr>${DATA.st.slice().sort().map(s=>{const al=ALIAS[s.slice(0,3)];return al?`<bdi dir="ltr">${E(s)}</bdi> ← ${E(al.join("، "))}<br>`:""}).join("")}</div></details></div></div>
 <div class="f"><div></div><button class="bt p" type="button" data-sk="cfgsave">حفظ القواعد</button><button class="bt" type="button" data-sk="cfgdef">رجوع للقواعد الأصلية</button></div></div>`;
}
/* ---- (v174) تبويب «اسأل» ---- */
const pct=x=>x==null?"—":(Math.round(x*1000)/10)+"%";
const tile=(v,l,cls,extra)=>`<div class="stk-tile${cls?" "+cls:""}"${extra||""}><b><bdi dir="ltr" data-notr>${E(v)}</bdi></b><span>${l}</span></div>`;
const em=t=>`<div class="stk-pan"><div class="stk-em">${t}</div></div>`;
const askCtx=()=>({stores:DATA.st,codes:DATA.code,k:DATA.k,vendors:DATA.vn,alias:(CFG.ov||[]).filter(o=>o&&o.t==="a"),names:askNames(),today:today(),end:qEnd(),wh:CFG.wh});
const askP=()=>{const a=UI.a;return a&&a.per==="c"&&a.from&&a.to&&a.from<=a.to?{from:a.from,to:a.to}:null};
// الفترة التي يحتاج الجواب شهورها من ملفات التاريخ: الفترة المحددة، أو السنة كلها لصنف (أيام البيع وآخر بيع)
// (السنة كلها تُحمَّل فقط لو ملفات التاريخ تغطيها كاملة؛ وإلا فأيام البيع لا تُعرض أصلاً حتى لا يظهر رقم ناقص)
const yearR=()=>{const R=dHas()?fullR():null;return R&&coverage(META,R).ok?R:null};
const askB=()=>{const a=UI.a,b=a&&a.cmp&&a.cmp.b;return b&&b.from&&b.to&&b.from<=b.to?b:null};// الفترة التي تُقارن بها
const askNeed=()=>{const a=UI.a;if(!a||!DATA||!DATA.has)return null;const P=askP(),B=askB();if(P&&B)return {from:P.from<B.from?P.from:B.from,to:P.to>B.to?P.to:B.to};const K=kindA(a);if(K==="p"||K==="sp")return buyR(a);return P||(K==="c"||sqK(a,K)||K==="v"||K==="nm"||K==="s"||K==="pf"||K==="z"||K==="g"?rpRange(null):null)};
// نوع الجواب من حقول السؤال الحالية (بعد أي تعديل من الشريط): x مقارنة، r ترتيب، w مين عنده، v مورد، c صنف، s فرع
const sqK=(a,K)=>!!(a&&(a.code?K==="c"||K==="w"||K==="n":K==="nm"&&(a.where||a.need)));// (v334) يجاوب عليها ببطاقة الكود
function kindA(a){if(!a)return "";const c=a.cmp;if(c&&((c.st&&c.st.length>1)||(c.a&&c.b)||(c.codes&&c.codes.length>1)))return "x";if(a.av&&a.only&&a.zs&&a.zs.length&&!a.code)return "zo";if(a.nm&&a.nm.codes&&a.nm.codes.length>1&&!a.code)return "nm";if(a.pre&&!a.code)return "pf";if(mnyK(a))return "m";if(a.sp&&a.buy)return "sp";if(a.rank)return "r";if(a.buy)return "p";if(a.need&&(a.code||a.store||a.vendor))return "n";if(a.stale)return "st";if(a.where&&a.code&&!a.store)return "w";if(a.vgrp&&a.vgrp.length&&!a.vendor&&!a.code&&!((a.zs&&a.zs.length)||(a.cls&&a.cls.length)))return "vg";if(!a.code&&((a.zs&&a.zs.length)||(a.cls&&a.cls.length)))return "z";if(a.vendor&&!a.code)return "v";return a.code?"c":a.store?"s":a.gen?"g":""}
const hGet=()=>{try{const a=JSON.parse(localStorage.getItem("stk_ask")||"[]");return Array.isArray(a)?a.filter(x=>typeof x==="string"&&x).slice(0,8):[]}catch(e){return []}};
const hAdd=q=>{try{localStorage.setItem("stk_ask",JSON.stringify([q].concat(hGet().filter(x=>x!==q)).slice(0,8)))}catch(e){}};
function doAsk(q){q=String(q||"").trim().slice(0,200);UI.aq=q;UI.lim=200;UI.dto=false;UI.rx=null;UI.sq="";UI.sqx="";UI.full=false;if(!q||!DATA||!DATA.has){UI.a=null;UI.think=false;clearTimeout(AITH);paint(false);return}
 const L=lexLoad();UI.a=parseAsk(q,askCtx());UI.a.q2="";UI.a.td=askToday(q);hAdd(q);// (v212) القاموس اتشال: السؤال يُفهم كما كُتب
 // (v196) عدّاد التكرار + سجل ما لم يُفهم (على الجهاز)
 const e=L.f[q]||(L.f[q]={n:0,at:0});e.n=N(e.n)+1;e.at=Date.now();lexSave();const fk=tdOk(UI.a)?"":askFailK(UI.a);if(fk)lexLogQ(q,fk);clearTimeout(AITH);
 aiSnd("go");
 if(aiCalm()){UI.think=false;UI.rev=false;paint(false);return}
 UI.think=true;UI.rev=false;paint(false);AITH=setTimeout(()=>{UI.think=false;UI.rev=true;const no=UI.a&&!tdOk(UI.a)&&askFailK(UI.a)==="q";paint(false);aiSnd(no?"no":"ok")},900)}
let EXC=null;// أمثلة من بيانات الملف نفسه (أعلى كود وأعلى فرع مبيعاً)
/* (v196) 📖 «اسأل» تتعلّم من المستخدم: قاموسه الخاص (كلمة أو عبارة ← معناها)، أسئلته المثبّتة والمتكررة، وسجل ما لم يُفهم.
   كله على الجهاز (localStorage.stk_lex). القاموس يستبدل العبارة بنص تفهمه القواعد الثابتة قبل الفهم، فالحساب نفسه لا يتغيّر */
// معانٍ جاهزة: [المفتاح، ما يظهر للمستخدم، النص الذي تفهمه القواعد]
export const LEX_MEAN=[["top","الأكثر (ترتيب من الأعلى)","اكثر"],["low","الأقل (ترتيب من الأقل)","اقل"],["sold","المبيعات / مبيعاً","مبيعا"],["on","الرصيد / رصيداً","رصيدا"],["rc","المستلم / استلم","استلم"],["who","أين يتوفر الصنف","أين يتوفر"],["cmp","قارن","قارن"],
 ["d7","آخر 7 أيام","آخر 7 أيام"],["d30","آخر 30 يوماً","آخر 30 يوماً"],["d60","آخر 60 يوماً","آخر 60 يوماً"],["m0","الشهر الحالي","هذا الشهر"],["m1","الشهر الماضي","الشهر الماضي"],["td","اليوم","اليوم"],["yd","أمس","امس"],["codes","أكواد","اكواد"],["stores","فروع","فروع"],["vendors","موردين","موردين"]];
// يستبدل عبارات القاموس (مطابقة كلمات كاملة بعد توحيد الحروف، الأطول أولاً) ويبقي باقي السؤال كما هو
export function lexApply(q,dict){
 const W=String(q||"").split(/\s+/).filter(Boolean);if(!W.length||!dict||!dict.length)return W.join(" ");const NW=W.map(normAr);
 const D=dict.map(e=>({k:normAr(e.w).split(/\s+/).filter(Boolean),r:String(e.r||"")})).filter(e=>e.k.length).sort((a,b)=>b.k.length-a.k.length),out=[];
 for(let i=0;i<W.length;){let hit=null;for(const e of D){if(i+e.k.length>W.length)continue;let ok=true;for(let j=0;j<e.k.length;j++)if(NW[i+j]!==e.k[j]){ok=false;break}if(ok){hit=e;break}}
  if(hit){if(hit.r)out.push(hit.r);i+=hit.k.length}else{out.push(W[i]);i++}}
 return out.join(" ");
}
let LEX=null;
// (v197) القاموس والسجل والمثبّتة صارت مشتركة في القاعدة (stk/lex) لكل من يفتح له القسم؛ النسخة على الجهاز كاش واحتياط. عدّاد التكرار (f) يبقى شخصياً على الجهاز
const lexLoad=()=>{if(LEX)return LEX;let o=null;try{o=JSON.parse(localStorage.getItem("stk_lex")||"null")}catch(e){}o=o&&typeof o==="object"?o:{};
 const f=o.f&&typeof o.f==="object"?o.f:{};
 LEX={d:Array.isArray(o.d)?o.d.filter(e=>e&&typeof e.w==="string"&&typeof e.r==="string"):[],f,u:Array.isArray(o.u)?o.u.filter(e=>e&&typeof e.w==="string"):[],p:Array.isArray(o.p)?o.p.filter(x=>typeof x==="string"):Object.keys(f).filter(k=>f[k]&&f[k].pin),open:false};lexTrim(LEX);return LEX};
const lexTrim=T=>{const S=(v,n)=>String(v==null?"":v).slice(0,n);
 T.d=(Array.isArray(T.d)?T.d:[]).filter(e=>e&&typeof e.w==="string"&&e.w.trim()).slice(0,300).map(e=>({w:S(e.w,40),r:S(e.r,80),l:S(e.l,90),t:S(e.t,8)}));
 /* (v211) u فيها نوعان: كلمة لم تُفهم {w,q,at}، وسؤال كامل {w:"",q,at,k,n} (k: q لم يُفهم، p فُهم جزئياً، s سؤال كتبه المستخدم ليتعلّمه) */
 const U0=(Array.isArray(T.u)?T.u:[]).filter(e=>e&&typeof e.w==="string"),QS=U0.filter(e=>!e.w&&typeof e.q==="string"&&e.q.trim()).slice(0,60).map(e=>({w:"",q:S(e.q,200),at:N(e.at),k:e.k==="s"||e.k==="p"?e.k:"q",n:S(e.n,40)}));
 T.u=QS.concat(U0.filter(e=>e.w).slice(0,100-QS.length).map(e=>({w:S(e.w,40),q:S(e.q,120),at:N(e.at)})));
 T.p=(Array.isArray(T.p)?T.p:[]).filter(x=>typeof x==="string"&&x).slice(0,60).map(x=>S(x,200));return T};
// تعديل مشترك: يُطبَّق على الجهاز فوراً، ثم يُقرأ ما في القاعدة ويُطبَّق عليه نفس التعديل ويُحفظ (فلا يمسح أحد ما علّمه غيره)
let LEXQ=Promise.resolve(),LEXW=true;
function lexDb(mut){
 const L=lexLoad();mut(L);lexTrim(L);lexSave();if(!X||!X.db)return LEXQ;
 LEXQ=LEXQ.then(async()=>{try{const fb=await FB(),ref=fb.doc(X.db,"stk","lex"),s=await fb.getDoc(ref),R=s.exists()?s.data():{},T=lexTrim({d:R.d,u:R.u,p:R.p});mut(T);lexTrim(T);
   await fb.setDoc(ref,{d:T.d,u:T.u,p:T.p,at:Date.now(),by:by().e});L.d=T.d;L.u=T.u;L.p=T.p;lexSave();try{localStorage.setItem("stk_lex_sync","1")}catch(e){}LEXW=true;paint()}
  catch(e){if(LEXW&&X&&X.toast)X.toast("تعذّر حفظ القاموس للجميع، فبقي على هذا الجهاز فقط. تأكد من لصق القواعد الجديدة.");LEXW=false}});
 return LEXQ}
// عند فتح القسم: ما في القاعدة هو المرجع. أول مرة فقط يُرفع ما كان محفوظاً على هذا الجهاز قبل التحديث
function lexFromDb(R){
 const L=lexLoad();let first=false;try{first=localStorage.getItem("stk_lex_sync")!=="1"}catch(e){}
 const T=lexTrim({d:R&&R.d,u:R&&R.u,p:R&&R.p}),mine={d:L.d.slice(),p:L.p.slice()};
 const missD=mine.d.filter(e=>!T.d.some(x=>normAr(x.w)===normAr(e.w))),missP=mine.p.filter(q=>T.p.indexOf(q)<0);
 L.d=T.d;L.u=T.u;L.p=T.p;lexSave();
 if(first&&(missD.length||missP.length))lexDb(Z=>{missD.forEach(e=>{if(!Z.d.some(x=>normAr(x.w)===normAr(e.w)))Z.d.push(e)});missP.forEach(q=>{if(Z.p.indexOf(q)<0)Z.p.push(q)})});
 else{try{localStorage.setItem("stk_lex_sync","1")}catch(e){}}}
// كلمات لم تُفهم: تُجمع ثم تُكتب في القاعدة دفعة واحدة بعد ثوانٍ (لا كتابة مع كل سؤال)
let LEXP=[],LEXPT=0;
const lexLogUnk=(words,q)=>{const L=lexLoad();let add=0;words.forEach(w=>{const k=normAr(w);if(k.length<2||lexKnown(w)||L.u.some(x=>normAr(x.w)===k)||LEXP.some(x=>normAr(x.w)===k))return;LEXP.push({w:String(w).slice(0,40),q:String(q).slice(0,120),at:Date.now()});add++});
 if(!add)return;clearTimeout(LEXPT);LEXPT=setTimeout(()=>{const P=LEXP;LEXP=[];if(P.length)lexDb(T=>{P.forEach(e=>{const k=normAr(e.w);if(!T.u.some(x=>normAr(x.w)===k)&&!T.d.some(x=>normAr(x.w)===k))T.u.unshift(e)})})},4000)};
// (v211) نوع فشل السؤال: q لم يُفهم شيء أو بقيت كلمة غير مفهومة، p فُهم وبقيت كلمات لم تُستعمل، "" فُهم كله
export const askFailK=a=>!a?"q":!a.kind||(a.unk&&a.unk.length)?"q":a.left&&a.left.length?"p":"";
let LQP=[],LQPT=0;
const lqHas=(L,q)=>{const k=normAr(q);return L.u.some(x=>!x.w&&normAr(x.q)===k)};
const lexLogQ=(q,k)=>{q=String(q||"").trim().replace(/\s+/g," ").slice(0,200);if(q.length<2)return;const L=lexLoad(),nk=normAr(q);if(lqHas(L,q)||LQP.some(x=>normAr(x.q)===nk))return;
 LQP.push({w:"",q,at:Date.now(),k,n:by().n});clearTimeout(LQPT);LQPT=setTimeout(()=>{const P=LQP;LQP=[];if(P.length)lexDb(T=>{P.forEach(e=>{if(!T.u.some(x=>!x.w&&normAr(x.q)===normAr(e.q)))T.u.unshift(e)})})},k==="s"?0:4000)};
const lexSave=()=>{try{const ks=Object.keys(LEX.f);if(ks.length>80)ks.sort((a,b)=>(LEX.f[b].pin?1e15:0)+N(LEX.f[b].at)-((LEX.f[a].pin?1e15:0)+N(LEX.f[a].at))).slice(80).forEach(k=>{delete LEX.f[k]});localStorage.setItem("stk_lex",JSON.stringify({d:LEX.d,f:LEX.f,u:LEX.u,p:LEX.p}))}catch(e){}};
const lexKnown=w=>{const k=normAr(w);return lexLoad().d.some(e=>{const n=normAr(e.w);return n===k||n.split(/\s+/).indexOf(k)>=0})};// كلمة عُلِّمت وحدها أو ضمن عبارة
const lexTypes=[["store","فرع"],["vendor","مورد"],["code","كود"],["mean","معنى جاهز"],["skip","تجاهلها (كلمة زائدة)"]];
function lexForm(){
 const x=UI.lx;if(!x)return "";const t=x.t||"store";let val="";
 if(t==="store")val='<label>الفرع<select data-lx="v" id="stk-lxv">'+opt(stores(0),x.v,"اختر الفرع…")+"</select></label>";
 else if(t==="vendor")val='<label>المورد<select data-lx="v" id="stk-lxv">'+opt(vendors(),x.v,"اختر المورد…")+"</select></label>";
 else if(t==="code")val='<label>الكود<input type="text" data-lx="v" id="stk-lxv" dir="ltr" autocomplete="off" value="'+E(x.v||"")+'" placeholder="13016"></label>';
 else if(t==="mean")val='<label>المعنى<select data-lx="v" id="stk-lxv"><option value="">اختر المعنى…</option>'+LEX_MEAN.map(m=>'<option value="'+m[0]+'"'+(x.v===m[0]?" selected":"")+">"+m[1]+"</option>").join("")+"</select></label>";
 return '<div class="stk-lxf"><b>📖 علّمني</b><label>ما تكتبه أنت (كلمة أو عبارة)<input type="text" data-lx="w" id="stk-lxw" value="'+E(x.w||"")+'" maxlength="40" autocomplete="off"></label><label>تعني<select data-lx="t" id="stk-lxt">'+lexTypes.map(a=>'<option value="'+a[0]+'"'+(t===a[0]?" selected":"")+">"+a[1]+"</option>").join("")+"</select></label>"+val+'<button class="bt p s" type="button" data-sk="lxs">حفظ</button><button class="bt s" type="button" data-sk="lxx">إلغاء</button><small class="off">بعد الحفظ أفهمها في كل سؤال، بأي طريقة يُكتب بها باقي السؤال، ولكل من يفتح «تحليل المخزون».</small></div>'}
function lexBox(){
 const L=lexLoad(),q=String(UI.aq||"").trim(),F=L.f,pins=L.p.slice(0,14),freq=Object.keys(F).filter(k=>F[k]&&L.p.indexOf(k)<0&&N(F[k].n)>=3).sort((a,b)=>N(F[b].n)-N(F[a].n)).slice(0,6);
 const ch=x=>'<button type="button" data-sk="ex" data-x="'+E(x)+'" data-notr>'+E(x)+"</button>";
 let h="";if(q&&UI.a&&!tdOk(UI.a)&&askFailK(UI.a)==="q")h+='<p class="stk-lqn">📝 سجّلتُ هذا السؤال في «أسئلة تنتظر التعليم» ليتعلّمه فريق المنصة.</p>';
 if(pins.length)h+='<div class="stk-chips"><i>⭐ المثبّتة</i>'+pins.map(x=>ch(x)+'<button type="button" class="stk-lxu" data-sk="lxup" data-x="'+E(x)+'" title="إلغاء التثبيت" aria-label="إلغاء التثبيت">✕</button>').join("")+"</div>";
 if(freq.length)h+='<div class="stk-chips"><i>تسألها كثيراً</i>'+freq.map(ch).join("")+"</div>";
 h+='<div class="stk-act" style="margin:10px 0 0">'+(q?'<button class="bt s" type="button" data-sk="lxp">'+(L.p.indexOf(q)>=0?"إلغاء تثبيت هذا السؤال":"⭐ ثبّت هذا السؤال")+"</button>":"")+lqBtn(L)+"</div>"+lqPanel(L);
 return h;
}
/* (v211) 📝 «أسئلة تنتظر التعليم»: ما لم يُفهم يُسجَّل وحده، ويكتب المستخدم أي سؤال يتوقعه، ثم ينسخ القائمة ويرسلها لفريق المنصة */
const lqList=L=>L.u.filter(e=>!e.w&&e.q).map(e=>{let ok=false;try{const a=parseAsk(e.q,askCtx());ok=!askFailK(a)}catch(x){}return Object.assign({ok},e)});
const LQK={q:["❓","لم تُفهم"],p:["◐","فُهمت جزئياً"],s:["💡","سؤال مقترح"]};
function lqBtn(L){const n=L.u.filter(e=>!e.w&&e.q).length;return '<button class="bt s" type="button" data-sk="lqo">📝 أسئلة تنتظر التعليم ('+fmt(n)+")</button>"}
function lqPanel(L){
 if(!L.qo)return "";const Q=lqList(L),pend=Q.filter(e=>!e.ok),dd=t=>{if(!t)return "";const d=new Date(t);return d.getDate()+"/"+(d.getMonth()+1)};
 return '<div class="stk-lqp"><p class="stk-src">اكتب هنا أي سؤال تتوقع أن يُسأل، والمنصة تسجّل وحدها كل سؤال لم تفهمه. ثم اضغط «انسخ القائمة» وأرسلها لفريق المنصة ليعلّمها إياها. القائمة مشتركة لكل من يفتح «تحليل المخزون».</p>'
  +'<div class="stk-askb"><input type="text" id="stk-lqa" maxlength="200" autocomplete="off" placeholder="مثال: أكثر مقاس مبيعاً في الأحذية هذا الشهر"><button class="bt p" type="button" data-sk="lqa">أضف السؤال</button></div>'
  +(Q.length?'<ul class="stk-lql">'+Q.map(e=>{const K=e.ok?["✅","أصبحتُ أفهمه"]:LQK[e.k]||LQK.q;return '<li'+(e.ok?' class="ok"':"")+'><span class="stk-lqk">'+K[0]+" "+K[1]+'</span><b data-notr>'+E(e.q)+'</b><small>'+(e.n?'<bdi data-notr>'+E(e.n)+"</bdi> · ":"")+dd(e.at)+'</small><span class="stk-lqb"><button class="bt s" type="button" data-sk="ex" data-x="'+E(e.q)+'">جرّب</button><button class="bt s" type="button" data-sk="lqd" data-x="'+E(e.q)+'" title="حذف" aria-label="حذف">✕</button></span></li>'}).join("")+"</ul>"
   :'<p class="stk-src">لا توجد أسئلة بعد.</p>')
  +'<div class="stk-act">'+(pend.length?'<button class="bt p s" type="button" data-sk="lqc">📋 انسخ القائمة لإرسالها ('+fmt(pend.length)+")</button>":"")+(Q.length>pend.length?'<button class="bt s" type="button" data-sk="lqk">🧹 امسح ما أصبحتُ أفهمه ('+fmt(Q.length-pend.length)+")</button>":"")+(Q.length?'<button class="bt s" type="button" data-sk="lqx">🗑 مسح الكل</button>':"")+"</div></div>"}
function lqCopy(){
 const L=lexLoad(),P=lqList(L).filter(e=>!e.ok);if(!P.length){if(X.toast)X.toast("لا أسئلة تنتظر التعليم");return}
 const txt="أسئلة «اسأل» التي تحتاج تعليماً ("+P.length+") — "+today()+"\n"+P.map((e,i)=>(i+1)+") "+e.q+"   ["+(LQK[e.k]||LQK.q)[1]+(e.n?" · "+e.n:"")+"]").join("\n");
 const done=()=>{if(X.toast)X.toast("✅ نُسخت القائمة، الصقها في رسالة لفريق المنصة")},fb=()=>{try{const ta=document.createElement("textarea");ta.value=txt;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();done()}catch(x){if(X.toast)X.toast("تعذّر النسخ")}};
 try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,fb);else fb()}catch(x){fb()}}
function lqAdd(){const el=g("stk-lqa"),q=String(el&&el.value||"").trim().replace(/\s+/g," ").slice(0,200);if(q.length<2){if(X.toast)X.toast("اكتب السؤال أولاً");return}
 if(lqHas(lexLoad(),q)){if(X.toast)X.toast("هذا السؤال موجود في القائمة");return}lexLogQ(q,"s");lexLoad().u.unshift({w:"",q,at:Date.now(),k:"s",n:by().n});if(X.toast)X.toast("✅ أُضيف السؤال");paint(false);const e2=g("stk-lqa");if(e2)e2.focus()}
function lexSaveForm(){
 const x=UI.lx,L=lexLoad();if(!x)return;const w=String(x.w||"").trim().replace(/\s+/g," ").slice(0,40),t=x.t||"store";let r="",l="";
 if(!w){if(X.toast)X.toast("اكتب الكلمة أو العبارة");return}
 if(t==="store"){if(!x.v||!DATA.sti.has(x.v)){if(X.toast)X.toast("اختر الفرع");return}r=x.v;l=x.v}
 else if(t==="vendor"){if(!x.v||DATA.vn.indexOf(x.v)<0){if(X.toast)X.toast("اختر المورد");return}r=x.v;l="المورد "+x.v}
 else if(t==="code"){const c=String(x.v||"").trim(),cc=DATA.code.has(c)?c:DATA.code.has(c.toUpperCase())?c.toUpperCase():"";if(!cc){if(X.toast)X.toast("الكود غير موجود في ملف الكميات");return}r=cc;l="الكود "+cc}
 else if(t==="mean"){const m=LEX_MEAN.find(a=>a[0]===x.v);if(!m){if(X.toast)X.toast("اختر المعنى");return}r=m[2];l=m[1]}
 else{r="";l=""}
 const k=normAr(w);lexDb(T=>{T.d=T.d.filter(e=>normAr(e.w)!==k);T.d.unshift({w,r,l,t});T.u=T.u.filter(e=>normAr(e.w)!==k)});UI.lx=null;
 if(X.toast)X.toast("✅ تعلّمتُ «"+w+"»");if(UI.aq)doAsk(UI.aq);else paint(false)}
function askEx(en){
 if(!EXC||EXC.D!==DATA){const bc=new Map(),bs={},wh=DATA.sti.get(CFG.wh);DATA.q.forEach((a,ki)=>{if(!a)return;const c=DATA.k[ki][0];for(let j=0;j<a.length;j+=4){bc.set(c,(bc.get(c)||0)+a[j+2]);if(a[j]!==wh)bs[a[j]]=(bs[a[j]]||0)+a[j+2]}});
  let c="",cm=-1;bc.forEach((v,k)=>{if(v>cm&&/^[0-9A-Za-z]+$/.test(k)){cm=v;c=k}});const so=Object.keys(bs).filter(t=>/^\d{3}-/.test(DATA.st[t])&&ALIAS[DATA.st[t].slice(0,3)]).sort((x,y)=>bs[y]-bs[x]);
  const RV=rankBy(DATA,CFG,{by:"vendor"}),v=RV&&RV.rows.find(r=>r.k>=0&&DATA.vn[r.k]);
  const c3=[...bc].filter(x=>/^[0-9A-Za-z]+$/.test(x[0])).sort((x,y)=>y[1]-x[1]).slice(0,3).map(x=>x[0]);
  EXC={D:DATA,c,c3,s:so.length?DATA.st[so[0]]:"",s2:so.length>1?DATA.st[so[1]]:"",v:v?DATA.vn[v.k]:""}}
 const c=EXC.c,s=EXC.s,p=s.slice(0,3),arOf=x=>ALIAS[x.slice(0,3)]?ALIAS[x.slice(0,3)][0].replace(/ه$/,"ة"):"",ar=arOf(s),nm=s.slice(4),out=[];if(!c||!s)return out;
 if(en){out.push("inventory report","code "+c,"branch "+p,"top 10 codes","who has "+c);if(EXC.c3.length>2)out.push("compare "+EXC.c3.join(" "));if(EXC.s2)out.push("compare "+nm.toLowerCase()+" vs "+EXC.s2.slice(4).toLowerCase());if(dHas())out.push(c+" last 30 days")}
 else{const b=ar?"فرع "+ar:"فرع "+p;out.push("ما المطلوب اليوم","لماذا نفد "+c,"ما الذي سينفد قريباً","أين يتوفر "+c,"أين ينقص "+c,"كم باع "+b+" وكم رصيده","أكثر 10 أكواد مبيعاً","تقرير المخزون","كم بيع من الكود "+c);if(EXC.c3.length>2)out.push("قارن "+EXC.c3.join(" و"));if(EXC.v)out.push("المورد "+EXC.v);if(EXC.s2)out.push("قارن "+(ar||p)+" و"+(arOf(EXC.s2)||EXC.s2.slice(0,3)));
  if(dHas())out.push("أقل الفروع مبيعاً آخر 30 يوماً","هذا الشهر مقابل الشهر الماضي")}
 return out;
}
const chip=x=>`<button type="button" data-sk="ex" data-x="${E(x)}" data-notr>${E(x)}</button>`;
const WOLFP=`<path d="M139.5 87L142.5 88L175.5 130L129 212.5ZM370.5 87L373.5 87L374.5 94L384.5 211L383 213.5L336.5 130ZM197.5 135L314.5 135L314.5 138L249.5 219L250.5 273L259 275.5L262.5 270L262.5 221L269 214.5L305.5 306L290 344.5L267.5 334L281.5 318L282.5 307L268 292.5L262 289.5L247 290.5L230.5 305L230.5 318L244.5 334L225 343.5L222 343.5L219.5 340L206.5 305L242.5 217L247.5 199ZM327.5 141L330.5 143L352 184.5L320 171.5L297.5 179ZM183.5 142L188.5 145L215 179.5L192 171.5L160.5 184ZM192.5 185L233.5 201L232.5 209L211 261.5L201 257.5L175.5 240L154.5 202ZM315.5 186L327 187.5L357 200.5L357.5 203L335.5 242L303 262.5L299.5 259L278.5 202ZM192.5 203L199 202.5L205.5 213L212.5 230L209 237.5L202 236.5L173.5 217L173.5 212L177 208.5ZM312.5 203L326 204.5L335 208.5L339.5 215L334 221.5L320 230.5L308 237.5L304 237.5L300.5 235L299.5 230ZM144.5 213L150.5 219L164.5 244L164.5 248L128.5 308L126 308.5L125.5 247ZM365.5 213L368.5 213L386.5 246L386 308.5L347.5 248ZM174.5 256L205.5 275L194.5 302L194.5 311L214.5 358L249.5 387L249 425.5L165 374.5L127.5 333ZM334.5 257L340.5 259L384.5 334L345 376.5L263 425.5L262.5 387L299.5 356L318.5 309L307.5 274ZM254.5 343L281.5 355L257 375.5L231.5 356L232 353.5Z"/>`;
/* (v282) 🐺 هوية «ذيب»: مساعد مخزون تاسومة (الذيب من شعار المنصة). واجهة فقط: الفهم بالقواعد والحساب جمع مباشر كما كان */
const aiWolf=`<svg viewBox="80 60 352 390" aria-hidden="true">${WOLFP}</svg>`;
const aiAv=(c,x,p)=>(kidLoad(p||"idle"),"")+`<span class="stk-ai-av kf${c?" "+c:""}${kidAOk(p||"idle")?" anim":""}" data-kp="${p||"idle"}" data-noico><span class="fc"><img src="${kidSrc(p||"idle")}" alt="" draggable="false"><i class="an"${kidAH(p||"idle")}></i></span>${x||""}</span>`;// (v307) وش ذيب الجديد في دايرة؛ p = الوضعية
const aiCalm=()=>{try{return document.documentElement.classList.contains("lite")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion:reduce)").matches)}catch(e){return true}};
/* (v288) 🐺 ذيب المساعد المتجوّل: كرة زجاجية صغيرة بشعار الذيب تنتقل بهدوء في أقسام تحليل المخزون وتعرض لافتات قصيرة. خارج ROOT فلا يُعاد رسمها */
const aiOrbH=c=>`<span class="stk-ob${c?" "+c:""}" data-noico><i class="glw"></i><i class="rim"></i><span class="cr">${aiWolf}</span><i class="gl"></i></span>`;
/* (v307) 🧒 ذيب الجديد: شخصية المصمم (ولد بالثوب والشماغ) بصور ثابتة لكل وضعية (theeb/*.webp بخلفية شفافة)
   والحركة كلها CSS هادية فوق الصورة (تنفّس، تلفّت، نطّة، ميل). لما المصمم يبعت حركات متحركة تتبدّل الصور بس. */
const KIDP={idle:"02-idle",walk:"03-walk",search:"04-search",found:"05-found",confused:"06-confused",bye:"07-bye",yay:"08-celebrate",point:"09-point",sleep:"10-sleepy",think:"11-thinking",wave:"01-wave",perfume:"12-perfume",shoe:"13-shoe"};
const kidSrc=p=>"theeb/theeb-"+(KIDP[p]||KIDP.idle)+".webp";
// (v308) الوضعيات اللي ليها حركة حقيقية (من فيديو): شبكة فريمات cols×rows، بتتلعب بـ fps. التانية صور ثابتة
const KIDA={search:{f:"04-search-anim",n:59,c:10,r:6,fps:12},idle:{f:"02-idle-anim",n:59,c:10,r:6,fps:12},walk:{f:"03-walk-anim",n:59,c:10,r:6,fps:12},found:{f:"05-found-anim",n:59,c:10,r:6,fps:12},confused:{f:"06-confused-anim",n:58,c:10,r:6,fps:12},yay:{f:"08-celebrate-anim",n:54,c:10,r:6,fps:12},point:{f:"09-point-anim",n:59,c:10,r:6,fps:12},sleep:{f:"10-sleepy-anim",n:59,c:10,r:6,fps:12},wave:{f:"01-wave-anim",n:59,c:10,r:6,fps:12},perfume:{f:"12-perfume-anim",n:59,c:10,r:6,fps:12},shoe:{f:"13-shoe-anim",n:59,c:10,r:6,fps:12}},KIDAL={};
// (v318) مدة الحركة مرة واحدة، وصوت كل حركة
const kidMs=p=>kidAOk(p)?Math.min(5000,Math.round(KIDA[p].n/KIDA[p].fps*1000)):2200;
const KIDSN={shoe:"show",perfume:"spray",yay:"yay",found:"ok",confused:"hmm",point:"pop",wave:"hi",sleep:"zzz",think:"pop"};
function kidSnd(p){if(KIDSN[p])aiSnd(KIDSN[p])}
// ⚡ (v403) كانت الحركات الـ11 تتحمّل كلها مع أول ظهور (6.6 ميجا، وكل شريط 1770×1800 ≈ 13 ميجا في الذاكرة بعد فكّه): الآن كل شريط يتحمّل أول ما تلزم وضعيته فقط، ويظهر ثابتاً لحين وصوله
let KIDPRE=false;const KIDLD={};function kidPre(){if(KIDPRE)return;KIDPRE=true;for(const k in KIDP){const i=new Image();i.decoding="async";i.src=kidSrc(k)}}
function kidLoad(k){if(!KIDA[k]||KIDAL[k]||KIDLD[k]||aiCalm())return;KIDLD[k]=1;const i=new Image();i.decoding="async";i.onload=()=>{KIDAL[k]=1;document.querySelectorAll('.stk-kid[data-kp="'+k+'"],.stk-ai-av[data-kp="'+k+'"]').forEach(kidAnim)};i.onerror=()=>{KIDLD[k]=0};i.src="theeb/theeb-"+KIDA[k].f+".webp"}
const kidAOk=p=>!!(KIDA[p]&&KIDAL[p]&&!aiCalm());
const kidAH=p=>kidAOk(p)?` style="background-image:url(theeb/theeb-${KIDA[p].f}.webp);background-size:${KIDA[p].c*100}% ${KIDA[p].r*100}%"`:"";
// يشغّل/يوقّف الشريط على عنصر حسب وضعيته الحالية
function kidAnim(el){if(!el)return;const p=el.dataset.kp,a=el.querySelector(".an");if(!a)return;kidLoad(p);
 if(kidAOk(p)){const A=KIDA[p];a.style.backgroundImage="url(theeb/theeb-"+A.f+".webp)";a.style.backgroundSize=(A.c*100)+"% "+(A.r*100)+"%";a.dataset.t0=String(performance.now());el.classList.add("anim");kidTick()}
 else{el.classList.remove("anim");a.style.backgroundImage=""}}
let KIDTI=0;function kidTick(){if(KIDTI)return;KIDTI=setInterval(()=>{const L=document.querySelectorAll(".stk-kid.anim,.stk-ai-av.anim");if(!L.length){clearInterval(KIDTI);KIDTI=0;return}if(document.hidden)return;const now=performance.now();
 L.forEach(el=>{const A=KIDA[el.dataset.kp],a=el.querySelector(".an");if(!A||!a)return;const t0=+(a.dataset.t0||0);
  if(el.dataset.kp==="sleep"&&now-t0>2*A.n/A.fps*1000){el.classList.remove("anim");a.style.backgroundImage="";return}/* ⚡ (v403) ذيب نايم: دورتان ثم ثابت */
  if(!el.getClientRects().length)return;const f=Math.floor((now-t0)*A.fps/1000)%A.n;a.style.backgroundPosition=((f%A.c)*100/(A.c-1))+"% "+(Math.floor(f/A.c)*100/(A.r-1))+"%"})},1000/12)}
const aiKid=(p,c)=>(kidLoad(p),"")+`<span class="stk-kid${c?" "+c:""}${kidAOk(p)?" anim":""}" data-kp="${p}" data-noico><i class="sh"></i><span class="fx"><img src="${kidSrc(p)}" alt="" draggable="false"><i class="an"${kidAH(p)}></i></span></span>`;
function kidPose(el,p){if(!el||el.dataset.kp===p)return;el.dataset.kp=p;const im=el.querySelector("img");if(!im)return;im.classList.remove("in");void im.offsetWidth;im.src=kidSrc(p);im.classList.add("in");kidAnim(el)}
let KIDT=0;const kidHero=()=>ROOT&&ROOT.querySelector(".stk-ai-hero .stk-kid.big");
// وضعية مؤقتة ثم يرجع لوضعه (البحث لو الخانة فيها كلام، وإلا الوقوف)
function kidFor(p,ms){const k=kidHero();if(!k)return;kidPose(k,p);clearTimeout(KIDT);KIDT=setTimeout(()=>{const k2=kidHero();if(k2)kidPose(k2,kidBase())},ms)}
function kidBase(){const a=document.activeElement;return a&&a.id==="stk-ask"&&a.value.trim()?"search":a&&a.id==="stk-ask"?"think":"idle"}
// (v322) 😴 20 ثانية بلا أي ضغطة في الصفحة كلها: ذيب (المتجوّل والكبير) ينام مكانه. أول ضغطة: يصحى ويسلّم
const KIDIDLE=20000;let KIDLP=Date.now(),KIDZ=false;
const orbZ=()=>{const k=orbKid();return !!(k&&k.dataset.kp==="sleep")};
function kidTouch(){KIDLP=Date.now();KIDZ=false;const h=kidHero();if(h&&h.dataset.kp==="sleep"){kidFor("wave",1800);aiSnd("hi")}
 if(orbZ()){if(orbVis())orbTrick("wave");if(orbZ())kidPose(orbKid(),"idle")}}
function kidIdle(){if(!X||document.hidden||UI.think||Date.now()-KIDLP<KIDIDLE)return;let z=false;
 const h=kidHero();if(h&&h.dataset.kp!=="sleep"){clearTimeout(KIDT);kidPose(h,"sleep");z=true}
 if(ORB&&orbVis()&&!orbZ()&&!ORB.classList.contains("mv")){clearTimeout(ORBN);clearTimeout(ORBB);ORB.classList.remove("say");ORB.style.opacity="";kidPose(orbKid(),"sleep");z=true}
 if(z&&!KIDZ){KIDZ=true;aiSnd("zzz")}}
let KIDW=false,KIDWI=0;function kidWatch(){if(KIDW)return;KIDW=true;KIDLP=Date.now();["pointerdown","keydown","touchstart"].forEach(ev=>document.addEventListener(ev,kidTouch,{capture:true,passive:true}));KIDWI=setInterval(kidIdle,1000)}
function kidUnwatch(){if(!KIDW)return;KIDW=false;clearInterval(KIDWI);KIDWI=0;clearInterval(KIDTI);KIDTI=0;["pointerdown","keydown","touchstart"].forEach(ev=>document.removeEventListener(ev,kidTouch,{capture:true,passive:true}))}/* ⚡ (v403) */
let ORB=null,ORBT=0,ORBB=0,ORBI=0,ORBP=0,ORBN=0;
const orbOn=()=>{try{return localStorage.getItem("stk_orb")!=="0"}catch(e){return true}};
const stkOpen=()=>!!(ROOT&&ROOT.isConnected&&ROOT.offsetParent!==null);
const orbVis=()=>!!(X&&orbOn()&&!document.documentElement.classList.contains("aw")&&!(stkOpen()&&UI.tab==="ask"&&!UI.a&&!UI.think));
const orbOpen=()=>{if(!stkOpen()&&X&&X.open)try{X.open()}catch(e){}};
const ORB_MSG=["اسألني ما تريد عن المخزون.","اكتب كوداً أو فرعاً أو مورداً، وأحسب لك من ملفاتك.","تحتاج تقريراً للطباعة؟ اكتب «أعدّ لي تقريراً» ثم ما تريد.","أقارن لك فرعين أو عدة أكواد في لحظة.","إذا لم أفهم سؤالاً أسجّله ليتعلّمه فريق المنصة."];
const ORB_TAB={need:"هذه نواقص الفروع بأولوية الأكواد. تريد فرعاً بعينه؟ اسألني.",tr:"التحويلات هنا من فرع لا يبيع الصنف إلى فرع يحتاجه.",pur:"اسألني: اشترينا كم من أي كود، ومتى آخر شراء.",val:"اسألني عن مبيعات أي فرع بالريال.",stale:"الراكد لا يشمل ما استُلم حديثاً.",up:"ارفع ملف الكميات أولاً، ثم ملفات التاريخ والمشتريات."};
function orbPts(){const W=window.innerWidth,H=window.innerHeight,sm=W<=640,s=sm?54:80,hh=sm?94:140,m=sm?12:22,b=H-hh-m-(sm?10:0);// (v312) صف واحد على «الأرض» لكل صفحة (مايطيرش لفوق وتحت). برّه المديول: نص الشاشة على الحافة الشمال وبيتمشى مسافة قصيرة بس (مايغطيش المحتوى)
 if(!stkOpen()){const y=Math.round(H*.56),r=sm?60:120;return {s,P:[[m,y],[m+r,y],[m+Math.round(r*.45),y],[m+Math.round(r*.8),y],[m+Math.round(r*.2),y]]}}return {s,P:[[m,b],[Math.round(W*.16),b],[Math.round(W*.32),b],[Math.round(W*.07),b],[Math.round(W*.44),b]]}}
const orbKid=()=>ORB&&ORB.querySelector(".stk-kid");
let ORBS=0,ORBRZ=false;
function orbGo(i){if(!ORB)return;const o=orbPts(),p=o.P[i]||o.P[0],x0=ORB._x==null?p[0]:ORB._x,y0=ORB._y==null?p[1]:ORB._y,dx=p[0]-x0,tr="translate3d("+p[0]+"px,"+p[1]+"px,0)";ORBP=i;clearInterval(ORBS);
 if(Math.abs(p[1]-y0)>4||Math.abs(dx)<6||aiCalm()){// ارتفاع تاني أو مسافة صغيرة: يختفي ويظهر في المكان الجديد (مش بيطير)
  ORB.style.transition="opacity .3s ease";ORB.style.opacity="0";clearTimeout(ORBN);ORBN=setTimeout(()=>{if(!ORB)return;ORB.style.transform=tr;ORB._x=p[0];ORB._y=p[1];ORB.classList.toggle("up",p[1]>window.innerHeight*.45);ORB.classList.remove("mv","lt");ORB.style.opacity="";setTimeout(()=>{if(ORB)ORB.style.transition=""},350)},320);return 0}
 const d=Math.max(1.1,Math.min(7,Math.abs(dx)/70));// ثواني: سرعة مشي ثابتة
 ORB.classList.toggle("lt",dx<0);ORB._x=p[0];ORB._y=p[1];ORB.style.transition="transform "+d.toFixed(2)+"s linear,opacity .45s ease,visibility .45s";ORB.style.transform=tr;kidPose(orbKid(),"walk");ORB.classList.toggle("up",p[1]>window.innerHeight*.45);ORB.classList.remove("say");ORB.classList.add("mv");
 ORBS=setInterval(()=>{if(ORB&&!document.hidden&&ORB.classList.contains("mv"))aiSnd("step")},470);
 clearTimeout(ORBN);ORBN=setTimeout(()=>{clearInterval(ORBS);if(ORB){ORB.classList.remove("mv","lt");ORB.style.transition="";if(!ORB.classList.contains("say"))kidPose(orbKid(),UI.think?"search":"idle")}},Math.round(d*1000)+80);return d}
function orbSay(t,q){if(!ORB||!orbVis())return;const b=ORB.querySelector(".bb"),o=orbPts(),p=o.P[ORBP]||o.P[0];b.style.maxWidth=Math.max(150,Math.min(260,window.innerWidth-p[0]-o.s-30))+"px";
 b.innerHTML="<p>"+E(t)+"</p>"+(q?'<button type="button" class="go" data-ob="ask" data-q="'+E(q)+'" data-notr>'+E(q)+"</button>":"")+'<button type="button" class="x" data-ob="shut" aria-label="إغلاق">×</button>';
 ORB.classList.add("say");if(!ORB.classList.contains("mv"))kidPose(orbKid(),/أنا ذيب/.test(t)?"wave":"point");aiSnd(/أنا ذيب/.test(t)?"hi":"pop");clearTimeout(ORBB);ORBB=setTimeout(()=>{if(ORB){ORB.classList.remove("say");if(!ORB.classList.contains("mv"))kidPose(orbKid(),"idle")}},q?11000:7500)}
function orbTalk(){if(!ORB||!orbVis()||orbZ()||ORB.classList.contains("say"))return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
 const en=document.documentElement.classList.contains("tz-en"),r=Math.random();let t="",q="";
 if(!LOADED)t=r<.5?"أنا هنا في أي قسم. اضغط عليّ واسألني عن المخزون.":"";
 else if(!DATA||!DATA.has)t=stkOpen()?ORB_TAB.up:"";
 else if(r<.3&&stkOpen()&&ORB_TAB[UI.tab])t=ORB_TAB[UI.tab];
 else if(r<.72&&DATA&&DATA.has){let X0=[];try{X0=askEx(en)}catch(e){}if(X0.length){q=X0[Math.floor(Math.random()*X0.length)];t="جرّب أن تسألني:"}}
 if(!t)t=ORB_MSG[Math.floor(Math.random()*ORB_MSG.length)];orbSay(t,q)}
function orbTick(){if(!ORB)return;const so=stkOpen();if(ORB._so!==so){ORB._so=so;if(ORB.classList.contains("on"))orbGo(0)}if(!orbVis()){ORB.classList.remove("on","say");return}ORB.classList.add("on");ORB.classList.toggle("th",!!UI.think);orbAlGet();orbAlAuto();if(UI.think)kidPose(orbKid(),"search");else if(orbKid()&&orbKid().dataset.kp==="search")kidPose(orbKid(),"idle")}
function orbRoam(){clearTimeout(ORBT);ORBT=setTimeout(orbRoam,24000+Math.random()*14000);if(!ORB||!orbVis()||document.hidden||orbZ())return;if(aiCalm()){orbTalk();return}const n=orbPts().P.length;let i=Math.floor(Math.random()*n);if(i===ORBP)i=(i+1)%n;const w=Math.round((orbGo(i)||0)*1000)+350;if(Math.random()<.7){setTimeout(()=>orbTrick(),w);setTimeout(orbTalk,w+5600)}else setTimeout(orbTalk,w+1500)}
// (v318) حركة بصوتها (المتجوّل)، وبعدها يرجع يقف. cb بعد ما تخلص
const ORB_TR=["perfume","shoe","yay","point","found","wave","confused","shoe","perfume","yay"];
function orbTrick(p,cb){if(!p&&orbZ())return;if(!ORB||!orbVis()||document.hidden||ORB.classList.contains("mv")||ORB.classList.contains("say")){if(cb)cb();return}p=p||ORB_TR[Math.floor(Math.random()*ORB_TR.length)];kidPose(orbKid(),p);kidSnd(p);
 clearTimeout(ORBN);ORBN=setTimeout(()=>{const k=orbKid();if(k&&ORB&&!ORB.classList.contains("mv")&&k.dataset.kp===p)kidPose(k,UI.think?"search":"idle");if(cb)cb()},kidMs(p))}
// (v323) 🔔 ذيب ينبّه: شارة بعدد التنبيهات دائماً، وفقاعة بأهم 3 (مرة لكل تنبيه، وتعود لو زاد العدد أو بعد 3 ساعات). لا يقاطع كتابة ولا نوماً ولا حركة
let ORBAL=[],ORBAT=0,ORBAS=0,ORBH=0,ORBSEEN=null;
const orbSeen=()=>{if(!ORBSEEN)try{ORBSEEN=JSON.parse(sessionStorage.getItem("stk_orb_al")||"{}")||{}}catch(e){ORBSEEN={}}return ORBSEEN};
const orbNew=()=>{const S=orbSeen(),t=Date.now();return ORBAL.filter(a=>{const s=S[a.k];return !s||a.n>s.n||t-s.at>3*36e5})};
function orbAlGet(f){const t=Date.now();if(!f&&(document.hidden||t-ORBAT<5000))return;ORBAT=t;try{ORBAL=(X&&X.alerts?X.alerts()||[]:[]).concat(stkAlerts())}catch(e){ORBAL=[]}
 const S=orbSeen();for(const k in S){const a=ORBAL.find(x=>x.k===k);if(!a)delete S[k];else if(a.n<S[k].n)S[k].n=a.n}// خفّ العدد: أي زيادة بعدها تنبيه جديد
 const b=ORB&&ORB.querySelector(".stk-oal");if(b){const n=String(ORBAL.length);b.hidden=!ORBAL.length;if(b.textContent!==n)b.textContent=n}}
const orbAlRow=a=>'<button type="button" class="stk-oar" data-ob="al1" data-k="'+E(a.k)+'"><span>'+E(a.x)+"</span><b data-notr>"+a.n+"</b></button>";
function orbAlSay(hi){if(!ORB||!orbVis()||!ORBAL.length)return;const b=ORB.querySelector(".bb"),o=orbPts(),p=o.P[ORBP]||o.P[0],S=orbSeen(),t=Date.now();
 b.style.maxWidth=Math.max(170,Math.min(300,window.innerWidth-(ORB._x==null?p[0]:ORB._x)-o.s-30))+"px";
 b.innerHTML="<p>"+(hi?E(hi)+"، أنا ذيب. ":"")+"هذا ما يحتاج متابعتك:</p>"+ORBAL.slice(0,3).map(orbAlRow).join("")+(ORBAL.length>3?'<button type="button" class="stk-oam" data-ob="almore">عرض الكل</button>':"")+'<button type="button" class="x" data-ob="shut" aria-label="إغلاق">×</button>';
 ORBAL.forEach(a=>{S[a.k]={n:a.n,at:t}});try{sessionStorage.setItem("stk_orb_al",JSON.stringify(S))}catch(e){}ORBAS=t;
 ORB.classList.add("say");if(!ORB.classList.contains("mv"))kidPose(orbKid(),hi?"wave":"point");aiSnd(hi?"hi":"pop");orbAlOff(11000)}
function orbAlOff(ms){clearTimeout(ORBB);ORBB=setTimeout(()=>{if(!ORB)return;if(ORB.querySelector(".bb:hover")){orbAlOff(2500);return}ORB.classList.remove("say");if(!ORB.classList.contains("mv")&&!orbZ())kidPose(orbKid(),"idle")},ms)}
function orbAlMore(){const b=ORB&&ORB.querySelector(".bb"),m=b&&b.querySelector(".stk-oam");if(!m)return;m.outerHTML=ORBAL.slice(3).map(orbAlRow).join("");orbAlOff(15000)}
function orbAlAuto(){if(!ORB||!orbVis()||document.hidden||UI.think||ORB.classList.contains("mv")||ORB.classList.contains("say"))return;const k=orbKid();if(!k||k.dataset.kp!=="idle")return;
 const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;const t=Date.now();if(t-ORBAS<12e4||t-ORBH<16000)return;if(orbNew().length)orbAlSay("")}
// أول ظهور في الجلسة: يمشي ← يرش البرفيوم ← يسلّم ويقول التحية (ومعها أهم التنبيهات)
function orbHello(){if(!ORB)return;ORBH=Date.now();const g=()=>{const h=new Date().getHours(),t=h<12?"صباح الخير":"مساء الخير";orbAlGet(true);if(ORBAL.length)orbAlSay(t);else orbSay(t+"، أنا ذيب. اسألني ما تريد.")};
 if(!orbVis()||aiCalm()){g();return}const d=orbGo(1)||0;setTimeout(()=>orbTrick("perfume",()=>setTimeout(g,250)),Math.round(d*1000)+300)}
function orbKill(){clearInterval(ORBI);clearTimeout(ORBT);clearTimeout(ORBB);clearTimeout(ORBN);if(ORB){ORB.remove();ORB=null}}
function orbInit(){if(ORB||!orbOn()||!X)return;KIDLP=Date.now();try{if(sessionStorage.getItem("stk_orb_hi")!=="1")ORBH=Date.now()}catch(e){}ORB=document.createElement("div");ORB.id="stk-orb";ORB.className="stk-orb";ORB.setAttribute("data-noico","");
 kidPre();ORB.innerHTML='<button type="button" class="ob" data-ob="open" aria-label="ذيب: اسألني ما تريد" title="ذيب: اسألني ما تريد">'+aiKid("idle","mini")+'</button><button type="button" class="hd" data-ob="hide" aria-label="إخفاء ذيب المتجوّل" title="إخفاء ذيب المتجوّل">×</button><button type="button" class="stk-oal" data-ob="al" aria-label="تنبيهات ذيب" title="تنبيهات ذيب" hidden></button><div class="bb" role="status" aria-live="polite"></div>';
 document.body.appendChild(ORB);
 ORB.addEventListener("click",e=>{const t=e.target.closest("[data-ob]");if(!t||!ORB)return;const k=t.dataset.ob;
  if(k==="shut"){ORB.classList.remove("say");kidPose(orbKid(),"idle")}
  else if(k==="al"){orbAlGet(true);if(ORB.classList.contains("mv")){const r=ORB.getBoundingClientRect();clearTimeout(ORBN);clearInterval(ORBS);ORB._x=Math.round(r.left);ORB._y=Math.round(r.top);ORB.style.transition="";ORB.style.transform="translate3d("+ORB._x+"px,"+ORB._y+"px,0)";ORB.classList.remove("mv","lt")}
   if(ORB.classList.contains("say")&&ORB.querySelector(".stk-oar")){ORB.classList.remove("say");kidPose(orbKid(),"idle")}else{clearTimeout(ORBN);orbAlSay("")}}
  else if(k==="almore")orbAlMore();
  else if(k==="al1"){const a=ORBAL.find(x=>x.k===t.dataset.k);ORB.classList.remove("say");kidPose(orbKid(),"idle");aiSnd("pop");if(a&&a.stk){UI.tab=a.stk;UI.tc="";UI.tv="br";UI.hx="";if(X&&X.open)X.open();if(ROOT)paint(false)}else if(a&&X&&X.goAlert)X.goAlert(a)}
  else if(k==="hide"){try{localStorage.setItem("stk_orb","0")}catch(x){}orbKill();if(X&&X.toast)X.toast("أخفيتُ ذيب المتجوّل. تستطيع إظهاره من قسم «اسأل».");if(UI.tab==="ask")paint(false)}
  else if(k==="ask"){ORB.classList.remove("say");orbOpen();UI.tab="ask";doAsk(t.dataset.q);window.scrollTo(0,0)}
  else if(k==="open"){ORB.classList.remove("say");aiSnd("pop");orbOpen();if(LOADED&&(!DATA||!DATA.has)){UI.tab="up";paint(false);setTimeout(()=>orbSay(ORB_TAB.up),700);return}UI.tab="ask";UI.a=null;UI.aq="";UI.think=false;paint(false);window.scrollTo(0,0);setTimeout(()=>{const el=g("stk-ask");if(el)el.focus()},450)}});
 const o=orbPts();ORBP=0;ORB._so=stkOpen();ORB.style.transform="translate3d("+o.P[0][0]+"px,"+o.P[0][1]+"px,0)";ORB._x=o.P[0][0];ORB._y=o.P[0][1];ORB.classList.add("up");
 clearInterval(ORBI);ORBI=setInterval(orbTick,1200);if(!ORBRZ){ORBRZ=true;window.addEventListener("resize",()=>{if(ORB)orbGo(ORBP)})}/* ⚡ (v403) مستمع واحد */
 orbTick();clearTimeout(ORBT);ORBT=setTimeout(orbRoam,22000);
 let hi=false;try{hi=sessionStorage.getItem("stk_orb_hi")==="1";sessionStorage.setItem("stk_orb_hi","1")}catch(e){}
 if(!hi)setTimeout(orbHello,1200)}
let AITH=0;
let AIAC=null;const aiSndOn=()=>{try{return localStorage.getItem("stk_snd")!=="0"}catch(e){return true}};
function aiSnd(k){if(!aiSndOn())return;if(aiSnd2(k))return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;AIAC=AIAC||new AC();if(AIAC.state==="suspended")AIAC.resume();const t=AIAC.currentTime,L=k==="ok"?[[880,0,.18],[1318.5,.1,.3]]:k==="no"?[[330,0,.16],[247,.14,.3]]:[[523.25,0,.1],[783.99,.07,.2]],v=k==="ok"?.045:.07;
 for(const x of L){const o=AIAC.createOscillator(),g=AIAC.createGain();o.type="sine";o.frequency.value=x[0];g.gain.setValueAtTime(.0001,t+x[1]);g.gain.exponentialRampToValueAtTime(v,t+x[1]+.015);g.gain.exponentialRampToValueAtTime(.0001,t+x[1]+x[2]);o.connect(g);g.connect(AIAC.destination);o.start(t+x[1]);o.stop(t+x[1]+x[2]+.04)}}catch(e){}}
// (v308) 🔔 أصوات ذيب: نغمات «ماريمبا» دافية (موجة + نغمة عليا خفيفة بتخفت بسرعة) وقلب صفحة من ضوضاء مفلترة. الصوت واطي ومحترم زرار كتم الصوت
function aiSnd2(k){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;AIAC=AIAC||new AC();if(AIAC.state==="suspended")AIAC.resume();const C=AIAC,t=C.currentTime+.01,M=C.createGain(),K=C.createDynamicsCompressor();K.threshold.value=-14;K.knee.value=10;K.ratio.value=6;K.attack.value=.003;K.release.value=.2;M.gain.value=1;M.connect(K);K.connect(C.destination);
 const note=(f,at,len,vol)=>{for(const [m,v] of [[1,1],[4,.18],[2.01,.12]]){const o=C.createOscillator(),g=C.createGain();o.type="sine";o.frequency.value=f*m;g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(vol*v,t+at+.008);g.gain.exponentialRampToValueAtTime(.0001,t+at+len*(m>1?.35:1));o.connect(g);g.connect(M);o.start(t+at);o.stop(t+at+len+.05)}};
 const flip=(at,vol)=>{const n=Math.floor(C.sampleRate*.22),b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.6);
  const s=C.createBufferSource(),bp=C.createBiquadFilter(),g=C.createGain();s.buffer=b;bp.type="bandpass";bp.Q.value=1.1;bp.frequency.setValueAtTime(1400,t+at);bp.frequency.exponentialRampToValueAtTime(5200,t+at+.18);g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(vol,t+at+.02);g.gain.exponentialRampToValueAtTime(.0001,t+at+.22);s.connect(bp);bp.connect(g);g.connect(M);s.start(t+at);s.stop(t+at+.24)};
 const hiss=(at,len,vol)=>{const n=Math.floor(C.sampleRate*len),b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.min(1,i/(n*.12))*Math.pow(1-i/n,1.2);
  const x=C.createBufferSource(),hp=C.createBiquadFilter(),g=C.createGain();x.buffer=b;hp.type="highpass";hp.frequency.value=3200;g.gain.value=vol;x.connect(hp);hp.connect(g);g.connect(M);x.start(t+at);x.stop(t+at+len+.02)};
 if(k==="go"){flip(0,.42);note(784,.05,.2,.13)}
 else if(k==="ok"){note(659.25,0,.6,.24);note(987.77,.11,.75,.21);note(1318.5,.22,.95,.15)}
 else if(k==="no"){note(392,0,.4,.22);note(349.23,.16,.55,.2)}
 else if(k==="hi"){note(1046.5,0,.4,.13);note(1318.5,.07,.4,.12);note(1568,.14,.55,.11)}
 else if(k==="pop"){note(880,0,.2,.17);note(1174.66,.06,.28,.14)}
 else if(k==="spray"){hiss(0,.3,.34);hiss(.4,.26,.28);note(1568,.72,.5,.07);note(2093,.84,.6,.06);note(2637,.96,.75,.05)}
 else if(k==="show"){note(659.25,0,.22,.15);note(880,.12,.25,.15);note(1318.5,.26,.7,.16);note(1760,.4,.6,.07)}
 else if(k==="yay"){note(523.25,0,.25,.17);note(659.25,.09,.25,.16);note(783.99,.18,.3,.16);note(1046.5,.28,.75,.19)}
 else if(k==="hmm"){note(587.33,0,.3,.15);note(493.88,.19,.35,.14);note(523.25,.42,.45,.12)}
 else if(k==="zzz"){note(392,0,.6,.09);note(329.63,.45,.7,.08);note(261.63,.9,.95,.07)}
 else if(k==="step"){const n=Math.floor(C.sampleRate*.05),b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const x=C.createBufferSource(),lp=C.createBiquadFilter(),g=C.createGain();x.buffer=b;lp.type="lowpass";lp.frequency.value=650+Math.random()*350;g.gain.value=.55;x.connect(lp);lp.connect(g);g.connect(M);x.start(t);x.stop(t+.06)}
 else return false;return true}catch(e){return false}}
(function(){if(typeof document==="undefined")return;const u=()=>{try{if(!aiSndOn())return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;AIAC=AIAC||new AC();if(AIAC.state==="suspended")AIAC.resume();const b=AIAC.createBuffer(1,1,22050),x=AIAC.createBufferSource();x.buffer=b;x.connect(AIAC.destination);x.start(0)}catch(e){}};
 document.addEventListener("pointerdown",u,{once:true,capture:true});document.addEventListener("keydown",u,{once:true,capture:true})})();
const aiOrbB=()=>`<button class="stk-ai-snd b2${orbOn()?" on":""}" type="button" data-sk="aiorb" data-noico title="${orbOn()?"إخفاء ذيب المتجوّل":"إظهار ذيب المتجوّل"}" aria-label="${orbOn()?"إخفاء ذيب المتجوّل":"إظهار ذيب المتجوّل"}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>${orbOn()?"":`<path d="M4 4l16 16"/>`}</svg></button>`;
const aiSndB=()=>`<button class="stk-ai-snd" type="button" data-sk="aisnd" data-noico title="${aiSndOn()?"إيقاف صوت الضغط":"تشغيل صوت الضغط"}" aria-label="${aiSndOn()?"إيقاف صوت الضغط":"تشغيل صوت الضغط"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${aiSndOn()?`<path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>`:`<path d="M17 9l5 6M22 9l-5 6"/>`}</svg></button>`;

const kidHeroP=()=>{if(!UI.kp){UI.kp="wave";kidPre();setTimeout(()=>aiSnd("hi"),350);setTimeout(()=>{UI.kp="idle";const k=kidHero();if(k&&k.dataset.kp==="wave")kidPose(k,kidBase())},3600)}return UI.kp==="wave"?"wave":kidBase()};
const aiHero=()=>{setTimeout(()=>{if(document.querySelector(".stk-kid.anim,.stk-ai-av.anim"))kidTick()},0);return aiHero0()};
const aiHero0=()=>`<div class="stk-ai-hero">${UI.a?aiAv("","",askFailK(UI.a)==="q"?"confused":"found"):aiKid(kidHeroP(),"big")}<div><h2>ذيب<small>مساعد مخزون تاسومة</small></h2><p>اكتب كود الصنف، وأقول لك أين يتوفر وأين ينقص وكم بيع منه.</p></div>${aiSndB()}${aiOrbB()}</div>`;
const aiBox=()=>`<div class="stk-ai-box${UI.think?" go":UI.rev?(UI.a&&askFailK(UI.a)==="q"?" no":" lit"):""}"><span class="stk-ai-bg"></span><svg class="stk-ai-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l1.9 5.6c.4 1.2 1.3 2.1 2.5 2.5L22 12l-5.6 1.9c-1.2.4-2.1 1.3-2.5 2.5L12 22l-1.9-5.6c-.4-1.2-1.3-2.1-2.5-2.5L2 12l5.6-1.9c1.2-.4 2.1-1.3 2.5-2.5z"/></svg><input type="search" id="stk-ask" value="${E(UI.aq)}" placeholder="اكتب كود الصنف، أو اسم فرع أو مورد" autocomplete="off" enterkeyhint="search" maxlength="200" aria-label="اسأل ذيب"><button class="stk-ai-send" type="button" data-sk="ask" data-noico><span>اسأل</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>`;
const aiSug=L=>L.length?`<div class="stk-ai-lbl">جرّب أن تسأل</div><div class="stk-ai-sug">${L.slice(0,4).map((x,i)=>`<button type="button" data-sk="ex" data-x="${E(x)}" data-notr><i>${i+1}</i><span>${E(x)}</span></button>`).join("")}</div>`:"";
const aiLast=H=>H.length?`<div class="stk-chips"><i>آخر أسئلتك</i>${H.slice(0,5).map(chip).join("")}</div>`:"";
const aiMore=H=>`<details class="sqa-mo"${UI.mo||lexLoad().qo||(UI.a&&!UI.think&&askFailK(UI.a)==="q")?" open":""}><summary>أسئلة محفوظة وتعليم ذيب</summary><div>${H.length?`<div class="stk-chips"><i>آخر أسئلتك</i>${H.map(chip).join("")}</div>`:""}${lexBox()}</div></details>`;
const aiQ=()=>`<div class="stk-ai-q"><small>سؤالك</small><b data-notr>${E(UI.aq)}</b></div>`;
const aiThink=()=>`<div class="stk-ai-th" role="status"><div class="r">${aiAv("sm","","search")}<span>ذيب يقرأ سؤالك ويحسب من ملفاتك</span><span class="stk-ai-dots"><i></i><i></i><i></i></span></div><div class="stk-ai-sk a"></div><div class="stk-ai-sk b"></div><div class="stk-ai-sk c"></div></div>`;
const aiHead=(ok,no,rp)=>`<div class="stk-ai-ah">${aiAv("sm",no?`<i class="qm">؟</i>`:"",no?"confused":ok?"found":"think")}<b>ذيب</b><small>${no?"لم أفهم سؤالك، جرّب صياغة أخرى":ok?"هذا ما وجدته في ملفاتك":"أحتاج توضيحاً منك"}</small><span class="sp"></span>${ok?`${rp?"":`<button class="rp" type="button" data-sk="rprn">📄 تقرير للطباعة</button>`}<span class="ok">محسوب من ملفاتك</span>`:""}</div>`;
const aiRep=a=>`<div class="stk-ai-rep"><div class="tx"><b>📄 جهّزتُ لك التقرير</b><small>فيه الملخّص والجداول من الأرقام المعروضة هنا، بشعار تاسومة وتاريخ اليوم. اضغط الزر ثم اختر الطابعة أو «حفظ كـ PDF».</small></div><button class="stk-ai-rb" type="button" data-sk="rprn">🖨 اطبع التقرير</button></div>`;
// أسئلة متابعة من سياق الجواب: تُعرض فقط لو القواعد تفهمها كاملة
function aiFU(a,K,X0){
 const o=[],p3=a.store?cd(a.store):"",sb=p3?"فرع "+(ALIAS[p3]?ALIAS[p3][0].replace(/ه$/,"ة"):p3):"",c=a.code;
 if(c){o.push("أين يتوفر "+c,"أين ينقص "+c);if(rcvMonths().length&&K!=="p")o.push("كم اشترينا من "+c);o.push("نسبة مبيعات "+c);if(dHas())o.push(c+" آخر 30 يوماً")}
 else if(a.vendor){o.push("أكثر 10 أكواد مبيعاً المورد "+a.vendor,"نواقص المورد "+a.vendor)}
 else if(sb){if(K!=="n")o.push("نواقص "+sb);o.push("أكثر 10 أكواد مبيعاً في "+sb);if(X.sv&&K!=="m")o.push("مبيعات "+sb+" بالريال");if(K==="m")o.push("كم باع "+sb+" وكم رصيده")}
 else if(K==="m")o.push("مبيعات الفروع بالريال هذا الشهر");
 if(X.sv&&K!=="m"&&!sb&&!c)o.push("أعلى فرع مبيعات بالريال");
 for(const x of X0||[])if(o.length<6)o.push(x);
 const cur=normAr(UI.aq||""),ctx=askCtx(),ok=[];for(const q of o){if(ok.length>=3)break;if(normAr(q)===cur||ok.indexOf(q)>=0)continue;try{if(!askFailK(parseAsk(q,ctx)))ok.push(q)}catch(e){}}
 return ok.length?`<div class="stk-ai-fu"><i>اسأل بعدها</i>${ok.map(x=>`<button type="button" data-sk="ex" data-x="${E(x)}" data-notr>${E(x)}</button>`).join("")}</div>`:"";
}
/* (v283) 📄 «اعملي تقرير»: تقرير احترافي يُطبع (أو يُحفظ PDF) من جواب «اسأل». الأرقام من نفس دوال البطاقات، بلا حساب جديد */
function askRep(a,P,K){
 const R={ttl:"",sub:[],k:[],s:[],per:P?"من "+P.from+" إلى "+P.to:"من أول السنة حتى "+qEnd()},kp=(v,l,c)=>R.k.push({v:String(v),l,c:c||""});
 const sec=(h,head,rows,max)=>{const m=max||50;if(rows.length)R.s.push({h,head,rows:rows.slice(0,m),all:rows.length})},pc=x=>x==null?"—":pct(x),stN=ti=>DATA.st[ti];
 if(a.store)R.sub.push("الفرع: "+a.store);if(a.vendor)R.sub.push("المورد: "+a.vendor);
 if(LASTX){LASTX=withName(LASTX,nmOf);let rows=LASTX.rows();const pr=LASTX.prn||{},rk=K==="r"&&a.rank?a.rank:null;if(!rows.length)return null;if(rk)rows=rows.slice(0,rk.n);R.ttl=rk?"تقرير: "+(rk.dir===1?"أقل ":"أعلى ")+rows.length+" "+(RKN[rk.by||"code"]||"")+" "+(rk.m==="on"?"رصيداً":rk.m==="rc"?"استلاماً":"مبيعاً"):K==="m"?"تقرير المبيعات بالريال"+(a.store?": "+a.store:" لكل الفروع"):"تقرير: "+(pr.ttl||String(LASTX.name||"").split("-").join(" "));if(pr.sub)R.sub.push(pr.sub);if(K==="m")R.sub=[];if(K==="m")R.per=(P?"من "+P.from+" إلى "+P.to:"من أول السنة")+" · بالريال";
  kp(fmt(rows.length),"سطر في التقرير");sec("",LASTX.head,rows.map(r=>r.map(c=>typeof c==="number"?fmt(c):String(c==null?"":c))),400)}
 else return null;
 return R.ttl?R:null;
}
function printRep(){
 const tell=m=>{if(X&&X.toast)X.toast(m)},pa=document.getElementById("pa"),a=UI.a;if(!pa||!a){tell("الطباعة غير متاحة هنا");return}
 let K9=kindA(a);if(a.code&&sqK(a,K9))K9="c";let RM=null;if(RPK[K9]){try{RM=rpModel(a,askP(),K9)}catch(e){}}
 if(RM){pa.className="srpa";pa.innerHTML=`<div class="srp-br"><b>تاسومة</b><span>إدارة المستودع · تقارير المخزون</span></div>${rpHtml(RM,true)}<div class="sg"><span>أعدّه</span><span>راجعه</span><span>اعتمده</span></div>`;const off=()=>{pa.className="";pa.innerHTML="";window.removeEventListener("afterprint",off)};window.addEventListener("afterprint",off);setTimeout(()=>window.print(),80);return}
 let R=null;try{R=askRep(a,askP(),K9)}catch(e){}if(!R){tell("لا يوجد جواب يصلح تقريراً. اسأل عن مورد أو كود أو لون أو فرع أولاً.");return}
 const q=META&&META.q,box=k=>`<div class="pk${k.c==="r"?" r":k.c==="m"?" m":""}"><b>${E(k.v)}</b><span>${E(k.l)}</span></div>`;
 const tbl=s=>`<div class="pb">${s.h?`<h3>${E(s.h)}</h3>`:""}<table class="pt"><thead><tr><th>#</th>${s.head.map(h=>"<th>"+E(h)+"</th>").join("")}</tr></thead><tbody>${s.rows.map((r,i)=>"<tr><td>"+(i+1)+"</td>"+r.map(c=>"<td>"+E(c)+"</td>").join("")+"</tr>").join("")}</tbody></table>${s.all>s.rows.length?`<p class="pm">معروض أعلى ${s.rows.length} من ${fmt(s.all)}. القائمة كاملة في ملف الإكسل.</p>`:""}</div>`;
 const kh=R.k.slice(0,12).map(box).join(""),sh2=R.s.map(tbl).join("");
 pa.className="stkp stkd stkr";
 pa.innerHTML=`<div class="rh"><span class="rw">${aiWolf}</span><div class="rt"><b>تاسومة</b><span>ذيب · مساعد المخزون</span></div><div class="rd"><span>تاريخ التقرير</span><b>${E(today())}</b></div></div>
 <h2 class="rtt">${E(R.ttl)}</h2><p class="rs">${E([R.per].concat(R.sub).join(" · "))}</p>
 <div class="pks">${kh}</div>${sh2}
 <p class="rf">المصدر: ملفات السيستم المرفوعة على المنصة${q&&q.at?" (ملف الأرصدة: "+E(dts(q.at))+")":""}. الأرقام صافية بعد المرتجع، محسوبة مباشرة من الملفات بلا تقدير.${a.txt?" السؤال: «"+E(a.txt)+"»":""}</p>
 <div class="sg"><span>أعدّه</span><span>اعتمده</span></div>`;
 const off=()=>{pa.className="";window.removeEventListener("afterprint",off)};window.addEventListener("afterprint",off);setTimeout(()=>window.print(),80);
}
function vAsk(){
 const en=document.documentElement.classList.contains("tz-en"),a=UI.a,H=hGet(),X0=askEx(en);
 const hero=aiHero(),bx=aiBox(),sh=(cls,inner)=>`<div class="stk-ai${cls}">${hero}${bx}${inner}</div>`;
 if(!a){LASTX=null;return sh(" idle",aiSug(X0)+aiLast(H)+aiMore([]))}
 if(UI.think){LASTX=null;return sh("",aiQ()+aiThink())}
 if(tdOk(a)){const h=tdAns(a);if(h)return sh("",aiQ()+h+aiMore(H))}
 const P=askP(),ids=a.code?DATA.code.get(a.code)||[]:[],cols=[...new Set(ids.map(k=>DATA.k[k][1]))].sort(),szs=[...new Set(ids.filter(k=>!a.cl||DATA.k[k][1]===a.cl).map(k=>DATA.k[k][2]))].sort((x,y)=>zk(x)-zk(y));
 const curZ=a.z,pEnd=P?P.to:"",K=kindA(a),B=askB(),cs=a.cmp&&a.cmp.st&&a.cmp.st.length>1?a.cmp.st:null,r=a.rank;
 const stSel=cs?cs.map((s,i)=>`<label>${i?"مع":"قارن"}<select data-af="cst" data-i="${i}" id="stk-a-cs${i}">${opt(stores(0),s,"— بلا —")}</select></label>`).join("")+(cs.length<4?`<label>فرع آخر<select data-af="cst" data-i="${cs.length}" id="stk-a-cs${cs.length}">${opt(stores(0),"","— أضف —")}</select></label>`:""):`<label>الفرع<select data-af="store" id="stk-a-st">${opt(stores(0),a.store,"كل الفروع")}</select></label>`;
 const rkBar=r?`<div class="stk-bar stk-und"><b class="stk-undt">الترتيب</b><label>رتّب<select data-af="rby" id="stk-a-rby">${[["","تلقائي"],["code","الأكواد"],["store","الفروع"],["vendor","الموردين"],["color","الألوان"],["size","المقاسات"],["var","ألوان ومقاسات الكود"]].filter(x=>x[0]!=="var"||a.code).map(x=>`<option value="${x[0]}"${(r.by||"")===x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></label><label>حسب<select data-af="rm" id="stk-a-rm"><option value="sold"${r.m!=="on"?" selected":""}>المبيعات</option><option value="on"${r.m==="on"?" selected":""}>الرصيد</option>${DATA.hasRc?`<option value="rc"${r.m==="rc"?" selected":""}>المستلم من أول السنة</option>`:""}</select></label><label>من<select data-af="rdir" id="stk-a-rdir"><option value="-1"${r.dir!==1?" selected":""}>الأعلى</option><option value="1"${r.dir===1?" selected":""}>الأقل</option></select></label><label>العدد<input type="number" min="1" max="100" data-af="rn" id="stk-a-rn" value="${E(r.n||10)}"></label><span class="sp"></span><button class="bt s" type="button" data-sk="norank">✕ بلا ترتيب</button></div>`:"";
 const und=`<div class="stk-bar stk-und"><b class="stk-undt">فهمتُ سؤالك هكذا (غيّر ما تريد)</b>${stSel}<label>المورد<select data-af="vendor" id="stk-a-vn">${opt(vendors(),a.vendor,"كل الموردين")}</select></label>${a.cmp&&a.cmp.codes&&a.cmp.codes.length>1?`<label>الأكواد (افصل بينها بفاصلة)<input type="text" data-af="ccodes" id="stk-a-ccodes" value="${E(a.cmp.codes.join("، "))}" dir="ltr" autocomplete="off" class="cc"></label>`:`<label>الكود<input type="text" data-af="code" id="stk-a-code" list="stk-codes" value="${E(a.code)}" placeholder="كل الأصناف" dir="ltr" autocomplete="off"></label>`}${ids.length?`<label>اللون<select data-af="cl" id="stk-a-cl">${opt(cols,a.cl,"كل الألوان")}</select></label><label>المقاس<select data-af="z" id="stk-a-z">${opt(szs,curZ,"كل المقاسات")}</select></label>`:""}
 <label>الفترة<select data-af="per" id="stk-a-per"><option value="ytd"${a.per!=="c"?" selected":""}>من أول السنة</option><option value="c"${a.per==="c"?" selected":""}>فترة أحددها</option></select></label>${a.per==="c"?`<label>من يوم<input type="date" data-af="from" id="stk-a-from" value="${E(a.from)}"></label><label>إلى يوم<input type="date" data-af="to" id="stk-a-to" value="${E(a.to)}"></label>`:""}${a.cmp&&a.cmp.b?`<label>مقابل من يوم<input type="date" data-af="bfrom" id="stk-a-bfrom" value="${E(a.cmp.b.from)}"></label><label>إلى يوم<input type="date" data-af="bto" id="stk-a-bto" value="${E(a.cmp.b.to)}"></label>`:""}<span class="sp"></span>${a.cmp&&!a.cmp.need?`<button class="bt s" type="button" data-sk="nocmp">✕ بلا مقارنة</button>`:""}<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button></div>${rkBar}<datalist id="stk-codes">${[...DATA.code.keys()].sort().slice(0,3000).map(c=>`<option value="${E(c)}">`).join("")}</datalist>`;
 const pk=(k,v)=>`<button class="bt s" type="button" data-sk="pick" data-k="${k}" data-v="${E(v)}" data-notr>${E(v)}</button>`,nt=[];
 if(a.amb.store.length)nt.push(`<div class="stk-rep w">أكثر من فرع يطابق ما كتبت. اختر الفرع: ${a.amb.store.map(s=>pk("store",s)).join(" ")}</div>`);
 if(a.amb.code.length)nt.push(`<div class="stk-rep w">${a.code?"كتبت أكثر من كود. اختر الكود:":a.near?"لم أجد الكود "+E(a.near)+" في ملف الكميات. أقرب أكواد لما كتبت:":"لم أجد هذا الكود كاملاً. أكواد تبدأ بما كتبت:"} ${a.amb.code.map(s=>pk("code",s)).join(" ")}</div>`);
 if(a.amb.cl.length)nt.push(`<div class="stk-rep w">أكثر من لون يطابق ما كتبت. اختر اللون: ${a.amb.cl.map(s=>pk("cl",s)).join(" ")}</div>`);
 if(a.amb.vendor&&a.amb.vendor.length&&(K==="vg"||K==="sp"))nt.push(`<div class="stk-rep">لتختار مورداً واحداً منهم: ${a.amb.vendor.map(s=>pk("vendor",s)).join(" ")}</div>`);
 else if(a.amb.vendor&&a.amb.vendor.length)nt.push(`<div class="stk-rep w">أكثر من مورد يطابق ما كتبت. اختر المورد:${a.amb.vendor.map(s=>pk("vendor",s)).join(" ")}</div>`);
 if(a.cmp&&a.cmp.need)nt.push(`<div class="stk-rep w">للمقارنة اكتب فرعين (مثل «قارن الملقا والمدار») أو فترتين (مثل «أكتوبر مقابل سبتمبر»)، أو فترة واحدة لتُقارن بالتي قبلها (مثل «قارن آخر 30 يوماً»).</div>`);
 if(a.cmp&&a.cmp.b&&!B)nt.push(`<div class="stk-rep w">فترة المقارنة: تاريخ البداية بعد تاريخ النهاية.</div>`);
 if(a.where&&!a.code&&K!=="r"&&K!=="x"&&!sqK(a,K))nt.push(`<div class="stk-rep">«أين يتوفر» يحتاج كود الصنف: اكتبه في السؤال أو في خانة الكود.</div>`);
 if(K==="x"&&cs&&a.cmp.b)nt.push(`<div class="stk-rep">قارنتُ الفروع في الفترة الأولى فقط. لمقارنة فترتين اترك فرعاً واحداً.</div>`);
 if(a.money&&K!=="m"&&!a.code)nt.push(`<div class="stk-rep w">💰 قيمة المبيعات بالريال متاحة بالفرع واليوم فقط (بلا أكواد ولا موردين). المعروض هنا بعدد القطع. اسأل مثلاً: «مبيعات فرع الملقا بالريال هذا الشهر».</div>`);
 if(a.nm&&a.nm.codes&&a.nm.codes.length)nt.push(`<div class="stk-rep">فهمتُ «<b data-notr>${E(a.nm.w)}</b>» من أسماء الأصناف: ${a.nm.codes.length===1?`الكود <b data-notr dir="ltr">${E(a.nm.codes[0])}</b>${nmOf(a.nm.codes[0])?` «<span data-notr>${E(nmOf(a.nm.codes[0]))}</span>»`:""}.`:`<b data-notr dir="ltr">${fmt(a.nm.codes.length)}</b> كوداً.`}${nmFb(a)?` <small>من قائمة محفوظة في المنصة، وقد لا تشمل الأكواد الجديدة. ارفع ملف كميات فيه عمود <b data-notr dir="ltr">Description1</b> لتكتمل.</small>`:""}</div>`);
 if(a.unk.length)nt.push('<div class="stk-rep">لم أفهم من سؤالك: <b data-notr>'+E(a.unk.join(" · "))+"</b> — لم يدخل في الحساب.</div>");
 const rcOld=!(META&&META.q&&META.q.rc!==undefined),upB=`<button class="bt s" type="button" data-sk="tab" data-t="up">افتح «الربط مع النظام»</button>`;
 if(((a.left&&a.left.length)||!K)&&nmNone())nt.push(`<div class="stk-rep w">أسماء الأصناف غير موجودة على المنصة، فلا أفهم السؤال باسم الصنف. ارفع ملف كميات فيه عمود <b data-notr dir="ltr">Description1</b>. ${X&&X.ro?"":upB}</div>`);// rcOld: ملف الكميات المحفوظ رُفع قبل تحديث المستلم
 if(a.rc&&!DATA.hasRc)nt.push(rcOld?`<div class="stk-rep w">«المستلم» لم يُحفظ بعد: ملف الكميات الموجود على المنصة رُفع قبل تحديث «المستلم». ارفع ملف الكميات مرة أخرى من تبويب «الربط مع النظام» ليظهر المستلم هنا. ${upB}</div>`:`<div class="stk-rep w">«المستلم» غير متاح: ملف الكميات المرفوع ليس فيه عمود استلام صالح لكل فرع. ارفع ملف كميات فيه عمود المستلم ليظهر هنا. المتاح الآن: الرصيد والمبيعات. ${upB}</div>`);
 if(a.rc&&DATA.hasRc)nt.push(`<div class="stk-rep">«المستلم» من ملف الكميات، وهو من أول السنة حتى يوم التقرير${a.per==="c"?" (لا يتبع الفترة المختارة)":""}. يظهر في بطاقة الفرع وبطاقة الصنف.</div>`);
 if(a.per==="c"&&!dHas())nt.push(`<div class="stk-rep w">المبيعات بين يومين تحتاج ملف التاريخ، ولم يُرفع بعد. ارفعه من تبويب «الربط مع النظام».</div>`);
 else if(a.per==="c"&&!P)nt.push(`<div class="stk-rep w">تاريخ البداية بعد تاريخ النهاية.</div>`);
 const q=META&&META.q?META.q:{},sp=d=>`<span data-notr dir="ltr">${E(d)}</span>`;
 const src=`<p class="stk-src">المصدر: الأرصدة من ملف الكميات المرفوع ${sp(dts(q.at))}${q.to?` (حتى نهاية يوم ${sp(qEnd())})`:""}. المبيعات ${P?`من ملفات التاريخ، من ${sp(P.from)} إلى ${sp(pEnd)}`:`من ملف الكميات${q.from?`، من ${sp(q.from)} إلى ${sp(qEnd())}`:"، من أول السنة"}`}. الأرقام صافية بعد المرتجع.</p>`;
 let ans="";const perBad=a.per==="c"&&!P;
 if(perBad){LASTX=null}
 else if(K==="x")ans=cs?ansCmpSt(a,P,cs):a.cmp.codes&&a.cmp.codes.length>1?ansCmpCodes(a,P):ansCmpP(a,P,B);
 else if(a.near&&!a.code){LASTX=null;ans=em("اختر الكود الصحيح من الأزرار أعلاه لأكمل الجواب.")}
 else if(K==="sp")ans=ansSB(a,P);
 else if(K==="r")ans=ansRank(a,P);
 else if(sqK(a,K))ans=ansCard(a,P,K)+(!a.code?"":a.share||a.turn||a.money?codeExtra(a,P).h:"");
 else if(K==="p")ans=ansBuy(a,P);
 else if(K==="n")ans=ansNeed(a,P);
 else if(K==="st")ans=ansStale(a,P);
 else if(K==="zo")ans=ansZo(a,P);
 else if(K==="g")LASTX=null;
 else if(K==="nm")ans=ansNm(a,P);
 else if(K==="pf")ans=ansPre(a,P);
 else if(K==="m")ans=ansMoney(a,P);
 else if(K==="vg")ans=ansVGroup(a,P);
 else if(K==="z")ans=ansAttr(a,P);
 else if(K==="v")ans=ansVendor(a,P);
 else if(a.store)ans=ansStore(a,P);
 else{LASTX=null;ans=em("لم أجد في سؤالك كوداً ولا فرعاً ولا مورداً.<br>اكتب كود الصنف (مثل الأمثلة في الأعلى) أو اسم الفرع أو رقمه أو اسم المورد، أو اخترها من القوائم.")}
 let RM=null;const sq=!perBad&&sqK(a,K);if(!perBad&&!(a.near&&!a.code)&&(sq?UI.full:RPK[K])){try{RM=rpModel(a,P,sq&&a.code?"c":K)}catch(e){RM=null}if(RM){ans=(a.code&&sq?codeExtra(a,P).h:"")+rpShort(RM,a)}else if(K==="g")ans=em("لا بيانات كافية لهذا التقرير.")}
 const vnote=a.vendor&&(K==="c"||K==="w")?`<div class="stk-rep">الجواب عن الكود كله؛ المورد لا يغيّر أرقام كود بعينه.</div>`:"";
 const noA=askFailK(a)==="q",okA=!!(ans&&K&&!perBad&&!noA&&!(a.near&&!a.code)),rev=UI.rev;UI.rev=false;
 return sh("",(okA?"":aiQ())+`<div class="stk-ai-ans${rev?" rev":""}${noA?" nope":""}${rev&&noA?" nq":""}">${okA?"":aiHead(okA,noA,!!RM)}${okA&&a.report&&!RM&&!sq?aiRep(a):""}${nt.join("")}${okA?"":und}${K==="p"||K==="sp"?"":gapNote(P)}${K==="x"&&B&&!cs?gapNote(B):""}${vnote}${ans}${ans&&K&&K!=="m"&&!perBad&&!RM?src:""}${okA&&!sq?aiFU(a,K,X0):""}${okA?`<details class="srp-ed"${UI.dto?" open":""}><summary>تعديل السؤال: الفرع والكود والمورد والفترة</summary><div>${und}</div></details>`:""}</div>`+aiMore(H));
}
/* (v180) أجوبة الترتيب و«مين عنده» والمورد والمقارنة. الضغط على أي اسم في جدول يفتح بطاقته (rgo) */
const stL=ti=>`<a href="#" data-sk="rgo" data-k="store" data-v="${E(DATA.st[ti])}" style="color:inherit">${sn(ti)}</a>`;
const codeL=c=>`<a href="#" data-sk="rgo" data-k="code" data-v="${E(c)}" style="color:inherit" data-notr dir="ltr">${E(c)}</a>`;
const vnL=vi=>vi>=0&&DATA.vn[vi]?`<a href="#" data-sk="rgo" data-k="vendor" data-v="${E(DATA.vn[vi])}" style="color:inherit" data-notr>${E(DATA.vn[vi])}</a>`:"—";
const varL=ki=>{const x=DATA.k[ki];return `<span data-notr>${E([x[1],x[2]].filter(Boolean).join(" · ")||"—")}</span>`};
let WHC=null;// (v327) رصيد المستودع لكل لون ومقاس
const whK=ki=>{const wh=DATA.sti.get(CFG.wh);if(!WHC||WHC.D!==DATA||WHC.wh!==wh){const m=new Map();DATA.q.forEach((a,k)=>{if(!a)return;let t=0;for(let j=0;j<a.length;j+=4)if(a[j]===wh)t+=a[j+1];if(t)m.set(k,t)});WHC={D:DATA,wh,m}}return WHC.m.get(ki)||0};
const whC=(code,a)=>{const zs=a&&a.zs&&a.zs.length?a.zs:null,cs=a&&a.cls&&a.cls.length?a.cls:null;let t=0;for(const ki of DATA.code.get(code)||[]){const x=DATA.k[ki];if((!zs||zs.indexOf(x[2])>=0)&&(!cs||cs.indexOf(x[1])>=0))t+=whK(ki)}return t};
const whN=(code,a)=>{let t=0;for(const ki of DATA.code.get(code)||[]){const x=DATA.k[ki],v=whK(ki);if(v<0&&(!a||!a.zs||!a.zs.length||a.zs.indexOf(x[2])>=0)&&(!a||!a.cls||!a.cls.length||a.cls.indexOf(x[1])>=0))t+=v}return t};
const nmH=c=>`<span data-notr>${E(nmOf(c)||"—")}</span>`,nmTd=c=>`<td style="white-space:normal;min-width:110px">${nmH(c)}</td>`,whTd=v=>`<td class="n${v<=0?" z":""}">${fmt(v)}</td>`,nmS=c=>nmOf(c)?`<small style="display:block;white-space:normal;color:var(--mut)" data-notr>${E(nmOf(c))}</small>`:"",THN="<th>وصف الصنف</th>",THW=`<th class="n">رصيد المستودع</th>`;
const sg=d=>(d>0?"+":"")+fmt(d);
// سطر «في الفرع … · المورد … · الكود …» تحت عنوان الجواب
const ctxL=(a,skip)=>{const o=[];if(a.zs&&a.zs.length&&!a.code&&skip!=="attr")o.push(`المقاس: <bdi data-notr dir="ltr">${E(a.zs.join(" · "))}</bdi>`);if(a.cls&&a.cls.length&&!a.code&&skip!=="attr")o.push(`اللون: <bdi data-notr>${E(a.cn||a.cls[0])}</bdi>`);if(a.store&&skip!=="store")o.push(`الفرع: ${sn(DATA.sti.get(a.store))}`);if(a.vendor&&skip!=="vendor")o.push(`المورد: <bdi data-notr>${E(a.vendor)}</bdi>`);if(a.code&&skip!=="code")o.push(`الكود: <bdi data-notr dir="ltr">${E([a.code,a.cl,a.z].filter(Boolean).join(" · "))}</bdi>`);return o.length?`<small>${o.join(" · ")}</small>`:""};
const RKN={code:"الأكواد",store:"الفروع",vendor:"الموردون",color:"الألوان",size:"المقاسات",var:"ألوان ومقاسات الكود"};
// (v210) جواب «مقاس 40 في كل الأصناف» / «اللون الأسود»
function ansAttr(a,P){
 const R=attrCard(DATA,CFG,{zs:a.zs,cls:a.cls,store:a.store,vendor:a.vendor,period:P});
 if(!R){LASTX=null;return em("لا بيانات بهذه الشروط: الفرع أو المورد غير موجود في ملف الكميات.")}
 const isZ=a.zs&&a.zs.length,zl=isZ?a.zs.join(" · "):"",nm=isZ?(a.zs.length>1?"المقاسات ":"مقاس ")+zl:"اللون «"+(a.cn||"")+"»",days=pDays(P),rate=days>0?R.sold/days:0,cov=rate>0?Math.max(0,R.on)/rate:null,perW=P?"في الفترة":"من أول السنة";
 const nm2=isZ&&a.cls&&a.cls.length?nm+" باللون «"+(a.cn||"")+"»":nm;
 LASTX={name:(isZ?"مقاس-"+a.zs.join("-"):"لون-"+(a.cn||"")),head:["الكود","المورد","المبيعات","الرصيد","رصيد المستودع"],rows:()=>R.codes.map(c=>[c.code,vnOf(c.vi),c.sold,c.on,c.wh]),prn:{ttl:nm2+(a.store?"":" في كل الأصناف"),sub:a.store?"الفرع: "+a.store:""}};
 if(!R.nCodes)return em("لا يوجد في ملف الكميات صنف بهذا "+(isZ?"المقاس":"اللون")+(a.store?" في هذا الفرع":"")+".");
 const T=[tile(fmt(R.sold),"قطعة مباعة "+perW+" (الصافي)","k"),tile(pct(R.share),"من كل مبيعات "+(a.store?"الفرع":"الشركة")+" "+perW)];
 if(R.rank)T.push(tile(R.rank+" / "+R.of,"ترتيبه بين كل المقاسات في المبيعات"));
 T.push(tile(fmt(R.br),a.store?"قطعة عند الفرع الآن":"قطعة في الفروع الآن"),tile(fmt(R.wh),"قطعة في المستودع"),tile(cov==null?"—":cov>=999?"999+":fmt(cov),"يوماً يكفي الرصيد بمعدل البيع (تقريبي)"),
  tile(fmt(R.nSold)+" / "+fmt(R.nCodes),"كود باع منه / كود فيه "+(isZ?"هذا المقاس":"هذا اللون")),tile(fmt(R.noWh),"كود يُباع والمستودع خالٍ منه",R.noWh?"bad":""));
 const bar=(v,mx)=>'<i class="stk-zb" style="width:'+Math.max(2,Math.round(Math.max(0,v)/Math.max(1,mx)*100))+'%"></i>';
 const gMx=Math.max(1,...R.groups.map(g=>g.sold));
 const grp=R.groups.length>1?'<div class="stk-card"><h3>'+(R.byCl?"ألوان النظام في هذا اللون":"كل مقاس وحده")+'</h3><div class="tw"><table class="stk-t"><thead><tr><th>'+(R.byCl?"اللون":"المقاس")+'</th><th class="n">باع</th><th></th><th class="n">من كل المبيعات</th>'+(R.byCl?"":'<th class="n">ترتيبه</th>')+'<th class="n">الفروع</th><th class="n">المستودع</th></tr></thead><tbody>'+R.groups.map(g=>'<tr><td data-notr dir="ltr"><b>'+E(g.k||"—")+'</b></td><td class="n"><b>'+fmt(g.sold)+'</b></td><td style="min-width:50px">'+bar(g.sold,gMx)+'</td><td class="n">'+pct(g.share)+"</td>"+(R.byCl?"":'<td class="n">'+g.rank+"</td>")+'<td class="n">'+fmt(g.on-g.wh)+'</td><td class="n'+(g.wh<=0?" z":"")+'">'+fmt(g.wh)+"</td></tr>").join("")+"</tbody></table></div></div>":"";
 const sMx=Math.max(1,...R.stores.map(e=>e.sold)),me=a.store?DATA.sti.get(a.store):-1;
 const st='<div class="stk-card"><h3>في كل فرع</h3><p class="stk-src" style="margin:0 0 6px">«من مبيعات الفرع» = كم في المية من كل ما باعه الفرع كان '+(isZ?"من هذا المقاس":"من هذا اللون")+'.</p><div class="tw"><table class="stk-t"><thead><tr><th>الفرع</th><th class="n">باع</th><th></th><th class="n">من مبيعات الفرع</th><th class="n">رصيده</th></tr></thead><tbody>'+R.stores.map(e=>'<tr'+(e.ti===me?' class="fo"':"")+"><td>"+stL(e.ti)+'</td><td class="n"><b>'+fmt(e.sold)+'</b></td><td style="min-width:44px">'+bar(e.sold,sMx)+'</td><td class="n">'+pct(e.share)+'</td><td class="n'+(e.on<=0&&e.sold>0?" z":"")+'">'+fmt(e.on)+"</td></tr>").join("")+"</tbody></table></div></div>";
 const top=R.codes.slice(0,40),cd='<div class="stk-card"><h3>الأكواد الأكثر بيعاً '+(isZ?"في هذا المقاس":"في هذا اللون")+(a.store?" في الفرع":"")+'</h3><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>المورد</th><th class="n">باع</th><th class="n">'+(a.store?"رصيد الفرع":"الرصيد")+'</th><th class="n">المستودع</th></tr></thead><tbody>'+top.map(c=>'<tr><td class="c">'+codeL(c.code)+nmS(c.code)+'</td><td data-notr style="white-space:normal">'+E(vnOf(c.vi)||"—")+'</td><td class="n"><b>'+fmt(c.sold)+'</b></td><td class="n">'+fmt(c.on)+'</td><td class="n'+(c.wh<=0?" z":"")+'">'+fmt(c.wh)+"</td></tr>").join("")+"</tbody></table></div>"+(R.codes.length>top.length?'<p class="stk-src">معروض '+fmt(top.length)+" من "+fmt(R.codes.length)+" كوداً. القائمة كلها في «إكسل».</p>":"")+"</div>";
 const inc=!isZ&&R.byCl&&a.cls.length>1?'<p class="stk-src" style="margin:0 0 10px">يشمل '+fmt(a.cls.length)+' لوناً كما كُتبت في السيستم: <bdi data-notr dir="ltr">'+E(a.cls.slice(0,12).join(" · "))+(a.cls.length>12?" …":"")+"</bdi></p>":"";
 return '<div class="stk-ttl"><h3><bdi data-notr dir="ltr">'+E(nm2)+"</bdi> "+(a.store?"":"<small>في كل الأصناف</small>")+"</h3>"+ctxL(a,"attr")+'</div><div class="stk-tiles">'+T.join("")+"</div>"+inc
  +'<div class="stk-act"><button class="bt" type="button" data-sk="zrk">📊 ترتيب كل المقاسات بالمبيعات</button></div>'+grp+'<div class="stk-up">'+st+cd+"</div>";
}
const lastDay=()=>{let o="";const d=META&&META.d?META.d:{};for(const ym in d){const x=d[ym];if(!x)continue;const c=Array.isArray(x.cv)?x.cv:null;if(c&&!c.length)continue;const t=ymd(ym,c?Math.max(...c.map(r=>N(r[1]))):N(x.dmax)||1);if(t>o)o=t}return o};
function noSales(P){LASTX=null;const t=lastDay(),n=pDays(P),f=t?addDays(t,-(n-1)):"",dt=x=>`<span data-notr dir="ltr">${E(x)}</span>`;return em(`لم تُرفع مبيعات هذه الفترة بعد: ${dt(P.from===P.to?P.from:P.from+" ← "+P.to)}${t?`<br><br><button class="bt p" type="button" data-sk="sqper" data-f="${E(f)}" data-v="${E(t)}">اعرض آخر أيام مرفوعة: ${dt(f===t?t:f+" ← "+t)}</button>`:""}`)}
function ansRank(a,P){
 const r=a.rank,R=rankBy(DATA,CFG,{by:r.by,m:r.m,dir:r.dir,store:a.store,vendor:a.vendor,code:a.code,cl:a.cl,z:a.z,zs:a.code?null:a.zs,cls:a.code?null:a.cls,period:P});
 if(!R){LASTX=null;return em("لا بيانات بهذه الشروط: الكود أو الفرع أو المورد غير موجود في ملف الكميات.")}
 if(P&&R.m==="sold"&&R.sold===0&&!R.rows.some(g=>g.sold)&&!coverage(META,P).ok)return noSales(P);
 const n=Math.max(1,Math.min(100,N(r.n)||10)),L=R.rows.slice(0,n),by=R.by,m=R.m,tot=R[m],top=L.reduce((s,g)=>s+g[m],0),rcOn=DATA.hasRc,wOn=by==="code"||by==="var",wOf=g=>by==="code"?whC(g.k,a):whK(g.k),mW=m==="on"?"رصيداً":m==="rc"?"استلاماً":"مبيعاً";
 const lab=g=>by==="code"?codeL(g.k):by==="store"?stL(g.k):by==="vendor"?vnL(g.k):by==="var"?varL(g.k):g.k?`<span data-notr dir="ltr">${E(g.k)}</span>`:`<small>${by==="size"?"بلا مقاس (عطور وغيرها)":by==="color"?"بلا لون":"—"}</small>`;
 const txt=g=>by==="store"?DATA.st[g.k]:by==="vendor"?(g.k>=0?DATA.vn[g.k]||"":""):by==="var"?DATA.k[g.k].slice(1,3).join(" "):String(g.k);
 LASTX={name:"ترتيب-"+by,head:["الترتيب",RKN[by]].concat(by==="code"?["وصف الصنف"]:[],rcOn?["المستلم من أول السنة"]:[],["المبيعات","الرصيد"],wOn?["رصيد المستودع"]:[]),rows:()=>R.rows.map((g,i)=>[i+1,txt(g)].concat(by==="code"?[nmOf(g.k)]:[],rcOn?[g.rc]:[],[g.sold,g.on],wOn?[wOf(g)]:[]))};
 const T=[];if(m==="rc")T.push(tile(fmt(R.rc),"قطعة استلمتها الفروع من أول السنة","k"));T.push(tile(fmt(R.sold),"قطعة مباعة (الصافي)","k"),tile(fmt(R.on),"قطعة رصيد الآن"),tile(fmt(R.rows.length),"العدد في القائمة كلها"));
 if(r.dir!==1&&tot>0&&L.length<R.rows.length)T.push(tile(pct(top/tot),"نصيب أول "+L.length+" من المجموع"));
 return `<div class="stk-ttl"><h3>${r.dir===1?"الأقل":"الأعلى"} ${mW}: ${RKN[by]}</h3>${ctxL(a)}${P?`<small data-notr dir="ltr">${P.from===P.to?E(P.from):E(P.from)+" ← "+E(P.to)}</small>`:""}</div><div class="stk-tiles">${T.join("")}</div>
 ${r.m==="rc"&&!rcOn?`<div class="stk-rep w">الترتيب بالمستلم غير متاح: ملف الكميات المرفوع ليس فيه عمود استلام صالح. رُتِّب بالمبيعات.</div>`:""}${m==="rc"?`<div class="stk-rep">المستلم من أول السنة حتى يوم التقرير${P?" (لا يتبع الفترة المختارة)":""}، للفروع فقط بلا مخزن المستودع.</div>`:""}
 ${r.dir===1&&m==="sold"?`<div class="stk-rep">الأقل مبيعاً يبدأ بما له رصيد ولم يُبع${by==="store"?"، ويشمل كل الفروع (بلا المستودع)":""}.</div>`:""}
 ${L.length?`<div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th class="n">#</th><th>${RKN[by]}</th>${by==="code"?THN:""}${rcOn?`<th class="n">استلم</th>`:""}<th class="n">المبيعات</th><th class="n">الرصيد</th>${wOn?THW:""}${tot>0?`<th class="n">النصيب</th>`:""}</tr></thead><tbody>${L.map((g,i)=>`<tr><td class="n rk">${i+1}</td><td>${lab(g)}</td>${by==="code"?nmTd(g.k):""}${rcOn?`<td class="n">${m==="rc"?`<b>${fmt(g.rc)}</b>`:fmt(g.rc)}</td>`:""}<td class="n">${m==="sold"?`<b>${fmt(g.sold)}</b>`:fmt(g.sold)}</td><td class="n${g.on<=0?" z":""}">${m==="on"?`<b>${fmt(g.on)}</b>`:fmt(g.on)}</td>${wOn?whTd(wOf(g)):""}${tot>0?`<td class="n">${pct(g[m]/tot)}</td>`:""}</tr>`).join("")}</tbody></table></div>${R.rows.length>L.length?`<p class="stk-src">معروض ${fmt(L.length)} من ${fmt(R.rows.length)}. غيّر «العدد» أو نزّل القائمة كلها من «إكسل».</p>`:""}</div>`:em("لا شيء بهذه الشروط.")}`;
}
/* (v260) 🛒 «اشترينا كام من الكود»: من ملف المشتريات (Vouchers)، من أول السنة أو الفترة المكتوبة */
const buyR=a=>{const P=askP();if(P)return P;const e=today();return {from:e.slice(0,4)+"-01-01",to:e}};
function ansBuy(a,P){
 const R=buyR(a),rm=months(R.from,R.to).filter(ym=>META&&META.d&&META.d[ym]&&Array.isArray(META.d[ym].rv)&&META.d[ym].rv.length),miss=months(R.from,R.to).filter(ym=>rm.indexOf(ym)<0&&ym<=today().slice(0,7));
 const upB=`<button class="bt s" type="button" data-sk="tab" data-t="up">افتح «الربط مع النظام»</button>`;
 if(!rm.length){LASTX=null;return em(`لم يُرفع ملف المشتريات لهذه الفترة بعد. ارفعه من تبويب «الربط مع النظام» (التقرير الذي فيه الكمية المستلمة من المورد) لأعرف كم اشترينا. ${upB}`)}
 const vsB=!a.code&&!a.vendor&&a.vgrp&&a.vgrp.length?a.vgrp:null,S=(a.code?purchStat:purchLog)(DATA,Object.assign({code:a.code,cl:a.cl,z:a.z,vendor:a.code?"":a.vendor,vendors:vsB,from:R.from,to:R.to},PURO()));if(!S){LASTX=null;return em(a.code?`الكود <b data-notr dir="ltr">${E(a.code)}</b> غير موجود في ملف الكميات.`:"لا بيانات بهذه الشروط.")}
 const T=[tile(fmt(S.q),S.ret?"قطعة اشتريناها (الصافي بعد المرتجع)":"قطعة اشتريناها (استلام من المورد)","k"),tile(S.last||"—","آخر يوم استلام")];if(S.ret)T.push(tile(fmt(S.ret),"قطعة مرتجعة للمورد","bad"));if(a.code)T.push(tile(fmt(whC(a.code,{zs:a.z?[a.z]:null,cls:a.cl?[a.cl]:null})),"قطعة في المستودع"));if(!a.code)T.push(tile(fmt(S.codes.length),"كود اشترينا منه"));T.push(tile(fmt(Object.keys(S.byM).length),"شهر فيه استلام"));
 const mt=Object.keys(S.byM).sort().map(ym=>`<tr><td data-notr dir="ltr">${E(ym)}</td><td class="n">${fmt(S.byM[ym])}</td></tr>`).join("");
 let body="";
 if(a.code){LASTX={name:"مشتريات-"+a.code,head:["اللون والمقاس","الكمية","رصيد المستودع"],rows:()=>S.vars.map(v=>[DATA.k[v.k].slice(1,3).join(" "),v.q,whK(v.k)])};
  body=`<div class="stk-up"><div class="stk-card"><h3>لكل شهر</h3>${mt?`<table class="stk-t"><thead><tr><th>الشهر</th><th class="n">الكمية</th></tr></thead><tbody>${mt}</tbody></table>`:"<p>لا استلام في الفترة.</p>"}</div>
  <div class="stk-card"><h3>لكل لون ومقاس</h3>${S.vars.length?`<table class="stk-t"><thead><tr><th>اللون والمقاس</th><th class="n">الكمية</th>${THW}</tr></thead><tbody>${S.vars.slice(0,60).map(v=>`<tr><td>${varL(v.k)}</td><td class="n">${fmt(v.q)}</td>${whTd(whK(v.k))}</tr>`).join("")}</tbody></table>`:"<p>لا استلام في الفترة.</p>"}</div></div>
  ${S.stores.length>1||(S.stores.length&&S.stores[0].k!==DATA.sti.get(CFG.wh))?`<div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th>المخزن الذي استلم</th><th class="n">الكمية</th></tr></thead><tbody>${S.stores.map(s=>`<tr><td>${stL(s.k)}</td><td class="n">${fmt(s.q)}</td></tr>`).join("")}</tbody></table></div></div>`:""}`}
 else{LASTX={name:"مشتريات",head:["الكود","وصف الصنف","الكمية","رصيد المستودع"],rows:()=>S.codes.map(c=>[c.k,nmOf(c.k),c.q,whC(c.k)])};
  body=`<div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th class="n">#</th><th>الكود</th>${THN}<th class="n">الكمية</th>${THW}</tr></thead><tbody>${S.codes.slice(0,60).map((c,i)=>`<tr><td class="n rk">${i+1}</td><td>${codeL(c.k)}</td>${nmTd(c.k)}<td class="n">${fmt(c.q)}</td>${whTd(whC(c.k))}</tr>`).join("")}</tbody></table></div>${S.codes.length>60?`<p class="stk-src">معروض 60 من ${fmt(S.codes.length)}. القائمة كلها في «إكسل».</p>`:""}</div>`}
 return `<div class="stk-ttl"><h3>🛒 المشتريات${a.code?` من <bdi dir="ltr" data-notr>${E(a.code)}</bdi>`:""}</h3>${a.code?`<small>${nmH(a.code)}</small>`:""}${ctxL(a)}</div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-rep">من ملف المشتريات (الكمية المستلمة من المورد)، من <span data-notr dir="ltr">${E(R.from)}</span> إلى <span data-notr dir="ltr">${E(R.to)}</span>.${miss.length?` شهور لم يُرفع ملف مشترياتها: <b data-notr dir="ltr">${E(miss.join("، "))}</b>.`:""}</div>${body}`;
}
/* (v260) «الكود ناقص فين» و«نواقص فرع الملقا»: نفس حساب تبويب «نواقص الفروع» (يبيعه الفرع ورصيده أقل من الحد والمستودع عنده) */
function ansNeed(a,P){
 let L=shortages(DATA,CFG,{store:a.store,vendor:a.vendor,period:P,sold:1});if(a.code)L=L.filter(l=>DATA.k[l.ki][0]===a.code&&(!a.cl||DATA.k[l.ki][1]===a.cl)&&(!a.z||DATA.k[l.ki][2]===a.z));
 L=L.slice().sort((p,r)=>r.need-p.need||r.sold-p.sold);const need=L.reduce((s,l)=>s+l.need,0),give=L.reduce((s,l)=>s+l.give,0),brs=new Set(L.map(l=>l.ti)),cds=new Set(L.map(l=>DATA.k[l.ki][0]));
 const W=a.code?whoHas(DATA,CFG,a.code,{cl:a.cl,z:a.z,period:P}):null,out=W?W.out.filter(s=>!a.store||DATA.st[s.ti]===a.store):[];
 LASTX={name:"نواقص"+(a.code?"-"+a.code:a.store?"-"+a.store.slice(0,3):""),head:["الفرع","الكود","وصف الصنف","اللون","المقاس","الرصيد","المبيعات","الناقص","المقترح من المستودع","رصيد المستودع"],rows:()=>L.map(l=>{const x=DATA.k[l.ki];return [DATA.st[l.ti],x[0],nmOf(x[0]),x[1],x[2],l.on,l.sold,l.need,l.give,whK(l.ki)]})};
 const T=[tile(fmt(L.length),"صنف ناقص (لون ومقاس)","k"),tile(fmt(need),"قطعة ناقصة"),tile(fmt(give),"قطعة يغطيها المستودع")];T.push(a.code?tile(fmt(brs.size),"فرع ناقص عنده"):tile(fmt(cds.size),"كود ناقص"));if(a.code)T.push(tile(fmt(out.length),"فرع نفد عنده وهو يبيعه",out.length?"bad":""));
 const tb=L.length?`<div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr>${a.store?"":"<th>الفرع</th>"}${a.code?"":"<th>الكود</th>"+THN}<th>اللون والمقاس</th><th class="n">الرصيد</th><th class="n">المبيعات</th><th class="n">الناقص</th><th class="n">المقترح من المستودع</th>${THW}</tr></thead><tbody>${L.slice(0,80).map(l=>`<tr>${a.store?"":`<td>${stL(l.ti)}</td>`}${a.code?"":`<td>${codeL(DATA.k[l.ki][0])}</td>${nmTd(DATA.k[l.ki][0])}`}<td>${varL(l.ki)}</td><td class="n${l.on<=0?" z":""}">${fmt(l.on)}</td><td class="n">${fmt(l.sold)}</td><td class="n"><b>${fmt(l.need)}</b></td><td class="n">${fmt(l.give)}</td>${whTd(whK(l.ki))}</tr>`).join("")}</tbody></table></div>${L.length>80?`<p class="stk-src">معروض 80 من ${fmt(L.length)}. القائمة كلها في «إكسل» أو في تبويب «نواقص الفروع».</p>`:""}</div>`:em(a.code?"لا نواقص يغطيها المستودع لهذا الكود (المستودع ليس عنده منه، أو كل فرع يبيعه عنده ما يكفي).":"لا نواقص يغطيها المستودع لهذا الفرع الآن 👌");
 const ot=out.length?`<div class="stk-card"><h3>نفد عنده وهو يبيعه (${fmt(out.length)})</h3><table class="stk-t"><thead><tr><th>الفرع</th><th class="n">الرصيد</th><th class="n">المبيعات</th></tr></thead><tbody>${out.map(s=>`<tr><td>${stL(s.ti)}</td><td class="n z">${fmt(s.on)}</td><td class="n"><b>${fmt(s.sold)}</b></td></tr>`).join("")}</tbody></table>${W&&W.wh<=0?`<p class="stk-src">المستودع ليس عنده من هذا الكود: الحل تحويل من فرع لا يبيعه («تحويلات مقترحة») أو الشراء.</p>`:""}</div>`:"";
 return `<div class="stk-ttl"><h3>📦 النواقص${a.code?` · <bdi dir="ltr" data-notr>${E(a.code)}</bdi>`:""}</h3>${a.code?`<small>${nmH(a.code)}</small>`:""}${ctxL(a)}</div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-rep">النواقص = صنف يبيعه الفرع ورصيده أقل من الحد، والمستودع عنده منه. «المقترح» من قواعد التوزيع في تبويب «نواقص الفروع».</div>
 <div class="stk-act"><button class="bt" type="button" data-sk="goneed">📦 افتح «نواقص الفروع» بنفس الشروط</button>${a.code?`<button class="bt" type="button" data-sk="goitem">🔍 تحليل الصنف</button>`:""}</div>${tb}${ot}`;
}
/* (v260) «الأصناف اللي مش شغالة / الراكد»: نفس حساب تبويب «الراكد» (رصيد ≥ حد الراكد ولم يُبع في الفترة) */
function ansStale(a,P){
 let L=stale(DATA,CFG,{store:a.store,vendor:a.vendor,period:P,q:a.code||""});if(a.code)L=L.filter(l=>DATA.k[l.ki][0]===a.code);
 const pcs=L.reduce((s,l)=>s+l.on,0),brs=new Set(L.map(l=>l.ti)),cds=new Set(L.map(l=>DATA.k[l.ki][0]));
 LASTX={name:"راكد",head:["الفرع","الكود","وصف الصنف","اللون","المقاس","الرصيد","رصيد المستودع"],rows:()=>L.map(l=>{const x=DATA.k[l.ki];return [DATA.st[l.ti],x[0],nmOf(x[0]),x[1],x[2],l.on,whK(l.ki)]})};
 const T=[tile(fmt(L.length),"صنف لم يُبع (لون ومقاس في فرع)","k"),tile(fmt(pcs),"قطعة راكدة"),tile(fmt(cds.size),"كود"),tile(fmt(brs.size),"فرع")];
 return `<div class="stk-ttl"><h3>🐢 أصناف لم تُبع${P?"":" من أول السنة"}</h3>${ctxL(a)}</div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-rep">صنف عند الفرع رصيده ${fmt(Math.max(1,N(CFG.stale)))} قطع فأكثر ولم يُبع منه شيء ${P?`من <span data-notr dir="ltr">${E(P.from)}</span> إلى <span data-notr dir="ltr">${E(P.to)}</span>`:"من أول السنة"}. المستودع خارج الحساب.${L.fresh?` استُبعد ${fmt(L.fresh)} صنفاً استُلم حديثاً.`:""}</div>
 <div class="stk-act"><button class="bt" type="button" data-sk="gostale">🐢 افتح «الراكد» بنفس الشروط</button></div>
 ${L.length?`<div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th>الفرع</th><th>الكود</th>${THN}<th>اللون والمقاس</th><th class="n">الرصيد</th>${THW}</tr></thead><tbody>${L.slice(0,80).map(l=>`<tr><td>${stL(l.ti)}</td><td>${codeL(DATA.k[l.ki][0])}</td>${nmTd(DATA.k[l.ki][0])}<td>${varL(l.ki)}</td><td class="n"><b>${fmt(l.on)}</b></td>${whTd(whK(l.ki))}</tr>`).join("")}</tbody></table></div>${L.length>80?`<p class="stk-src">معروض 80 من ${fmt(L.length)} (الأكبر رصيداً أولاً). القائمة كلها في «إكسل».</p>`:""}</div>`:em("لا أصناف راكدة بهذه الشروط 👌")}`;
}
/* (v260) كلمة تطابق أكثر من مورد («الشربات» = 4 موردين): مجموعهم معاً، وكل مورد وحده */
/* (v281) «الكود يبدأ بـ»، قيمة المبيعات بالريال في «اسأل»، ونصيب الكود ومشترياته */
const valSt=s=>{if(!s)return "";const all=[...new Set(VALR.map(x=>x.s))];if(all.indexOf(s)>=0)return s;const p=cd(s);for(const x of all)if(cd(x)===p)return x;return null};
const monR=P=>{if(P)return P;const l=valLast()||today();return {from:l.slice(0,4)+"-01-01",to:l}};
function ansMoney(a,P){
 const wait=`<div class="stk-busy">جاري تحميل مبيعات الفروع…</div>`;
 if(!X.sv){LASTX=null;return em("قيمة المبيعات بالريال تحتاج صلاحية «مبيعات الفروع بالريال» من جدول الصلاحيات.")}
 if(VALS===0){valLoad();return wait}if(VALS===1)return wait;
 if(VALS===3){LASTX=null;return em(`تعذّرت قراءة مبيعات الفروع بالريال. تأكد من الإنترنت ومن لصق القواعد الجديدة. <button class="bt s" type="button" data-sk="vretry">أعد المحاولة</button>`)}
 if(!VALR.length){LASTX=null;return em("لم يُرفع ملف قيمة المبيعات بعد.")}
 const R=monR(P),st=valSt(a.store);if(st===null){LASTX=null;return em("هذا الفرع غير موجود في ملف قيمة المبيعات.")}
 const A=valStats(VALR,{from:R.from,to:R.to}),S=st?valStats(VALR,{from:R.from,to:R.to,store:st}):A,dl=d=>`<bdi data-notr dir="ltr">${E(d)}</bdi>`,nm=s=>`<bdi dir="ltr" data-notr>${E(s)}</bdi>`,last=valLast(),rTo=R.to>last?last:R.to;
 const src=`<div class="stk-rep">المبيعات بالريال <span>${valTxT(R.from,rTo)}</span> وبعد المرتجع، من ملف قيمة المبيعات المرفوع، من ${dl(R.from)} إلى ${dl(rTo)}. قيمة المبيعات متاحة بالفرع واليوم فقط (بلا أكواد).</div>`;
 if(!S.n){LASTX=null;return src+em("لا مبيعات مرفوعة في هذه الفترة.")}
 const T=[tile(fmt(S.total),"ريال · صافي المبيعات","k"),tile(fmt(S.avg),"ريال · متوسط اليوم"),tile(fmt(S.days.length),"يوم فيه مبيعات")];
 let body="";
 if(st){const i=A.stores.findIndex(e=>e.s===st);if(i>=0)T.push(tile((i+1)+" / "+A.stores.length,"ترتيبه بين الفروع بالريال"),tile(pct(A.total>0?S.total/A.total:null),"نصيبه من مبيعات كل الفروع"));
  const C0=a.store&&DATA.sti.has(a.store)?storeCard(DATA,CFG,a.store,P):null;
  if(C0&&C0.sold>0&&(!P||coverage(META,P).ok)){T.push(tile(fmt(C0.sold),"قطعة باعها "+(P?"في الفترة":"من أول السنة")),tile(fmt(S.total/C0.sold),"ريال · متوسط سعر القطعة (تقريبي)"))}
  LASTX={name:"ريال-"+cd(st),head:["الشهر","صافي المبيعات بالريال"],rows:()=>S.months.map(m=>[m,r2(S.byM[m])])};
  const mx=Math.max(1,...S.months.map(m=>Math.abs(S.byM[m])));
  body=`<div class="stk-card"><h3>شهراً بشهر</h3>${S.months.map(m=>`<div class="stk-day"><span data-notr>${m}</span><i class="${S.byM[m]<0?"m":""}" style="width:${Math.round(Math.abs(S.byM[m])/mx*58)}%"></i><b>${fmt(S.byM[m])}</b></div>`).join("")}</div>`}
 else{if(S.stores.length)T.push(tile(S.stores[0].s,"الأعلى مبيعاً"),tile(fmt(S.stores.length),"فرع له مبيعات"));
  const L=a.rank&&a.rank.dir===1?S.stores.slice().reverse():S.stores;
  LASTX={name:"ريال-الفروع",head:["الفرع","صافي المبيعات بالريال","النصيب %","متوسط اليوم"],rows:()=>L.map(e=>[e.s,r2(e.a),S.total>0?Math.round(e.a/S.total*1000)/10:"",e.days?r2(e.a/e.days):""])};
  body=`<div class="stk-pan"><h3 class="stk-ph">ترتيب الفروع بالريال</h3><div class="tw"><table class="stk-t"><thead><tr><th class="n">#</th><th>الفرع</th><th class="n">ريال</th><th class="n">النصيب</th><th class="n">متوسط اليوم</th></tr></thead><tbody>${L.map((e,i)=>`<tr><td class="n rk">${i+1}</td><td>${DATA.sti.has(e.s)?`<a href="#" data-sk="pick" data-k="store" data-v="${E(e.s)}" style="color:inherit">${nm(e.s)}</a>`:nm(e.s)}</td><td class="n"><b>${fmt(e.a)}</b></td><td class="n">${pct(S.total>0?e.a/S.total:null)}</td><td class="n">${e.days?fmt(e.a/e.days):"—"}</td></tr>`).join("")}</tbody></table></div></div>`}
 return `<div class="stk-ttl"><h3>💰 المبيعات بالريال</h3>${st?`<small>الفرع: ${nm(st)}</small>`:"<small>كل الفروع</small>"}</div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-act"><button class="bt" type="button" data-sk="goval">💰 افتح «مبيعات الفروع بالريال»</button>${a.store?`<button class="bt" type="button" data-sk="pick" data-k="money" data-v="">📦 بطاقة الفرع بالقطع</button><button class="bt" type="button" data-sk="pick" data-k="store" data-v="">كل الفروع</button>`:""}</div>${src}${body}`;
}
function ansPre(a,P){
 const R=attrCard(DATA,CFG,{pre:a.pre,zs:a.zs,cls:a.cls,store:a.store,vendor:a.vendor,period:P}),offB=`<button class="bt s" type="button" data-sk="pick" data-k="pre" data-v="">✕ بلا شرط البداية</button>`;
 if(!R){LASTX=null;return em("لا بيانات بهذه الشروط: الفرع أو المورد غير موجود في ملف الكميات.")}
 const perW=P?"في الفترة":"من أول السنة",pre=`<bdi dir="ltr" data-notr>${E(a.pre)}</bdi>`,of=a.vendor?"المورد":a.store?"الفرع":"الشركة";
 if(!R.nCodes){LASTX=null;return em(`لا يوجد كود يبدأ بـ ${pre}${a.vendor?" عند هذا المورد":""}${a.store?" في هذا الفرع":""}. ${offB}`)}
 LASTX={name:"اكواد-تبدا-"+a.pre,head:["الكود","المورد","المبيعات","الرصيد","رصيد المستودع"],rows:()=>R.codes.map(c=>[c.code,vnOf(c.vi),c.sold,c.on,c.wh]),prn:{ttl:"الأكواد التي تبدأ بـ "+a.pre,sub:[a.vendor?"المورد: "+a.vendor:"",a.store?"الفرع: "+a.store:""].filter(Boolean).join(" · ")}};
 const T=[tile(fmt(R.sold),"قطعة مباعة "+perW+" (الصافي)","k"),tile(pct(R.share),"من كل مبيعات "+of+" "+perW,"k"),tile(fmt(R.nSold)+" / "+fmt(R.nCodes),"كود باع منه / كود يبدأ بهذا الرقم"),tile(fmt(R.br),a.store?"قطعة عند الفرع الآن":"قطعة في الفروع الآن"),tile(fmt(R.wh),"قطعة في المستودع"),tile(fmt(R.noWh),"كود يُباع والمستودع خالٍ منه",R.noWh?"bad":"")];
 const bar=(v,mx)=>'<i class="stk-zb" style="width:'+Math.max(2,Math.round(Math.max(0,v)/Math.max(1,mx)*100))+'%"></i>';
 const top=R.codes.slice(0,60),cMx=Math.max(1,...top.map(c=>c.sold)),sMx=Math.max(1,...R.stores.map(e=>e.sold)),me=a.store?DATA.sti.get(a.store):-1;
 const cdT=`<div class="stk-card"><h3>الأكواد (${fmt(R.nCodes)})</h3><div class="tw"><table class="stk-t"><thead><tr><th class="n">#</th><th>الكود</th><th>المورد</th><th class="n">باع</th><th></th><th class="n">النصيب</th><th class="n">${a.store?"رصيد الفرع":"الرصيد"}</th><th class="n">المستودع</th></tr></thead><tbody>${top.map((c,i)=>`<tr><td class="n rk">${i+1}</td><td class="c">${codeL(c.code)}${nmS(c.code)}</td><td data-notr style="white-space:normal">${E(vnOf(c.vi)||"—")}</td><td class="n"><b>${fmt(c.sold)}</b></td><td style="min-width:44px">${bar(c.sold,cMx)}</td><td class="n">${pct(R.sold>0?c.sold/R.sold:null)}</td><td class="n">${fmt(c.on)}</td><td class="n${c.wh<=0?" z":""}">${fmt(c.wh)}</td></tr>`).join("")}</tbody></table></div>${R.codes.length>top.length?`<p class="stk-src">معروض ${fmt(top.length)} من ${fmt(R.codes.length)} كوداً. القائمة كلها في «إكسل».</p>`:""}</div>`;
 const stT=`<div class="stk-card"><h3>في كل فرع</h3><div class="tw"><table class="stk-t"><thead><tr><th>الفرع</th><th class="n">باع</th><th></th><th class="n">من مبيعات الفرع</th><th class="n">رصيده</th></tr></thead><tbody>${R.stores.map(e=>`<tr${e.ti===me?' class="fo"':""}><td>${stL(e.ti)}</td><td class="n"><b>${fmt(e.sold)}</b></td><td style="min-width:44px">${bar(e.sold,sMx)}</td><td class="n">${pct(e.share)}</td><td class="n${e.on<=0&&e.sold>0?" z":""}">${fmt(e.on)}</td></tr>`).join("")}</tbody></table></div></div>`;
 return `<div class="stk-ttl"><h3>الأكواد التي تبدأ بـ ${pre}</h3>${a.cat?`<small>لا يوجد تصنيف «<b data-notr>${E(a.cat)}</b>» في ملفات النظام؛ الحساب بالأكواد التي تبدأ بالرقم المكتوب.</small>`:""}${ctxL(a)}</div><div class="stk-tiles">${T.join("")}</div><div class="stk-act">${offB}</div><div class="stk-up">${cdT}${stT}</div>`;
}
// إضافات بطاقة الصنف: مشترياته (من ملف المشتريات)، نصيبه من المبيعات لو سُئل عن النسبة، وملاحظة الفلوس
function codeExtra(a,P){
 const t=[],h=[],R=P||buyR(a),rm=months(R.from,R.to).filter(ym=>META&&META.d&&META.d[ym]&&Array.isArray(META.d[ym].rv)&&META.d[ym].rv.length);let pur=false;
 if(rm.length&&rm.every(ym=>DATA.d[ym])){const S=purchLog(DATA,Object.assign({code:a.code,cl:a.cl,z:a.z,from:R.from,to:R.to},PURO()));pur=true;
  if(S&&S.times)t.push(tile(fmt(S.q),"قطعة اشتريناها "+(P?"في الفترة":"من أول السنة")),tile(fmt(S.times),"مرة شراء"),tile(S.last||"—","آخر شراء","dt"));
  else h.push(`<div class="stk-rep">لا مشتريات مسجّلة لهذا الصنف ${P?"في الفترة":"من أول السنة"} في ملف المشتريات المرفوع.</div>`)}
 if(a.share){const S=codeShare(DATA,CFG,a.code,{store:a.store,period:P});if(S){const vn=vnOf(S.vi),of=a.store?"الفرع":"الشركة";
  h.push(`<div class="stk-pan"><h3 class="stk-ph">نصيب الكود من المبيعات ${P?"في الفترة":"من أول السنة"}</h3><div class="stk-tiles">${vn?tile(pct(S.shareV),"من مبيعات مورده «"+E(vn)+"»"+(a.store?" في الفرع":""),"k")+tile(S.rankV+" / "+S.nV,"ترتيبه بين أكواد المورد"):""}${tile(pct(S.shareAll),"من كل مبيعات "+of,"k")}${tile(S.rankAll+" / "+S.nAll,"ترتيبه بين كل الأكواد")}</div>${a.cat?`<div class="stk-rep">لا يوجد في ملفات النظام تصنيف باسم «<b data-notr>${E(a.cat)}</b>»، فحسبتُ النسبة داخل مورد الكود ومن كل المبيعات. إذا كان المقصود أكواد محددة اكتبها معاً (مثل «قارن 13026 و13027») أو اكتب «الكود يبدأ 13».</div>`:""}</div>`)}}
 if(a.money){let m="قيمة المبيعات بالريال لكود بعينه غير متاحة: ملف قيمة المبيعات المرفوع مجمّع بالفرع واليوم بلا أكواد، فالمعروض هنا عدد القطع. لمعرفة قيمة كل كود نحتاج تقريراً من Power BI فيه: الكود، الفرع، التاريخ، وصافي المبيعات.";
  if(a.store&&X.sv){if(VALS===0)valLoad();else if(VALS===2&&VALR.length){const st=valSt(a.store),R2=monR(P);if(st){const V=valStats(VALR,{from:R2.from,to:R2.to,store:st});m+=` إجمالي مبيعات الفرع من كل الأصناف ${P?"في الفترة":"من أول السنة"}: <b data-notr dir="ltr">${fmt(V.total)}</b> ريال.`}}}
  h.push(`<div class="stk-rep w">💰 ${m}</div>`)}
 if(a.turn){const C0=codeCard(DATA,CFG,a.code,{cl:a.cl,z:a.z,store:a.store,period:P});if(C0&&!C0.none){const on=Math.max(0,a.store?N(C0.on):N(C0.wh)+N(C0.br)),sold=N(C0.sold),days=pDays(P),rate=days>0?Math.max(0,sold)/days:0,tv=on>0&&rate>0?rate*365/on:null,cov=rate>0?on/rate:null,thru=sold+on>0?Math.max(0,sold)/(Math.max(0,sold)+on):null,lv=tv==null?"":tv>=6?"سريع":tv>=2?"متوسط":"بطيء";
  h.push(`<div class="stk-pan"><h3 class="stk-ph">معدل الدوران${a.store?" في الفرع":""}</h3><div class="stk-tiles">${tile(tv==null?"—":(Math.round(tv*10)/10)+"×","مرة في السنة (تقريبي)"+(lv?" · "+lv:""),"k")}${tile(cov==null?"—":cov>=999?"999+":fmt(cov),"يوماً يكفي الرصيد بمعدل البيع")}${tile(fmt(rate*30),"قطعة يبيعها في الشهر تقريباً")}${tile(pct(thru),"نسبة ما بيع من (المبيعات + الرصيد)")}</div><div class="stk-rep">معدل الدوران = مبيعات سنة بنفس معدل البيع ÷ الرصيد الحالي (<b data-notr dir="ltr">${fmt(on)}</b> قطعة${a.store?" عند الفرع":" في المستودع والفروع"}). الرقم تقريبي لأن المنصة لا تحفظ متوسط الرصيد عبر الشهور. فوق 6 مرات = سريع، من 2 إلى 6 = متوسط، أقل من 2 = بطيء.</div></div>`)}}
 return {t,h:h.join(""),pur};
}
/* (v285) جواب «المبيعات مقابل المشتريات» */
function ansSB(a,P){
 const R=buyR(a),ms=months(R.from,R.to),rm=ms.filter(ym=>META&&META.d&&META.d[ym]&&Array.isArray(META.d[ym].rv)&&META.d[ym].rv.length),miss=ms.filter(ym=>rm.indexOf(ym)<0&&ym<=today().slice(0,7));
 if(!rm.length){LASTX=null;return em(`لم يُرفع ملف المشتريات لهذه الفترة بعد، فلا أستطيع مقارنة المبيعات بالمشتريات. ارفعه من تبويب «الربط مع النظام». <button class="bt s" type="button" data-sk="tab" data-t="up">افتح «الربط مع النظام»</button>`)}
 if(!rm.every(ym=>DATA.d[ym])){LASTX=null;return `<div class="stk-busy">جاري تحميل ملفات المشتريات…</div>`}
 const vs=a.vendor?[a.vendor]:a.vgrp&&a.vgrp.length?a.vgrp:null,rb=a.rank?a.rank.by:"",by=a.code?"code":rb==="vendor"?"vendor":rb==="code"?"code":(vs&&vs.length>1)||(!vs&&a.share)?"vendor":"code";
 const S=sellBuy(DATA,CFG,Object.assign({by,vendors:vs,code:a.code,period:P,from:R.from,to:R.to,dir:a.rank?a.rank.dir:-1},PURO()));if(!S||!S.rows.length){LASTX=null;return em("لا بيانات بهذه الشروط.")}
 const n=a.rank?Math.max(1,Math.min(100,N(a.rank.n)||10)):40,L=S.rows.slice(0,n),nm=e=>by==="vendor"?(e.k>=0?DATA.vn[e.k]||"—":"—"):String(e.k),lab=e=>by==="vendor"?vnL(e.k):codeL(e.k),perW=P?"في الفترة":"من أول السنة",rt=x=>x==null?"—":pct(x);
 LASTX={name:"مبيعات-ومشتريات",head:[by==="vendor"?"المورد":"الكود"].concat(by==="code"?["وصف الصنف"]:[],["المبيعات","المشتريات","نسبة البيع من المشتريات %","الرصيد الآن"],by==="code"?["رصيد المستودع"]:[]),rows:()=>S.rows.map(e=>[nm(e)].concat(by==="code"?[nmOf(e.k)]:[],[e.sold,e.buy,e.ratio==null?"":Math.round(e.ratio*1000)/10,e.on],by==="code"?[whC(e.k)]:[])),prn:{ttl:"المبيعات مقابل المشتريات "+(by==="vendor"?"لكل مورد":"لكل كود"),sub:vs?"المورد: "+vs.join("، "):""}};
 const T=[tile(fmt(S.sold),"قطعة مباعة "+perW+" (الصافي)","k"),tile(fmt(S.buy),"قطعة اشتريناها "+perW,"k"),tile(rt(S.ratio),"نسبة البيع من المشتريات","k"),tile(fmt(S.nBuy)+" / "+fmt(S.rows.length),(by==="vendor"?"مورد":"كود")+" اشترينا منه / العدد كله")];
 const mx=Math.max(1,...L.map(e=>e.sold)),bar=v=>'<i class="stk-zb" style="width:'+Math.max(2,Math.round(Math.max(0,v)/mx*100))+'%"></i>';
 return `<div class="stk-ttl"><h3>المبيعات مقابل المشتريات</h3>${ctxL(a)}<small>${by==="vendor"?"لكل مورد":"لكل كود"}</small></div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-rep">نسبة البيع = المبيعات ÷ المشتريات في نفس الفترة. قد تزيد على 100% لو بيع من رصيد اشتُري قبل الفترة، و«—» معناها لا مشتريات مسجّلة في الفترة. المشتريات من ملف المشتريات (استلام المستودع من المورد).${miss.length?` شهور بلا ملف مشتريات: <b data-notr dir="ltr">${E(miss.join("، "))}</b>.`:""}</div>
 <div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th class="n">#</th><th>${by==="vendor"?"المورد":"الكود"}</th>${by==="code"?THN:""}<th class="n">باع</th><th></th><th class="n">اشترينا</th><th class="n">نسبة البيع</th><th class="n">الرصيد الآن</th>${by==="code"?THW:""}</tr></thead><tbody>${L.map((e,i)=>`<tr><td class="n rk">${i+1}</td><td>${lab(e)}</td>${by==="code"?nmTd(e.k):""}<td class="n"><b>${fmt(e.sold)}</b></td><td style="min-width:44px">${bar(e.sold)}</td><td class="n">${e.buy?fmt(e.buy):"—"}</td><td class="n${e.ratio!=null&&e.ratio<0.5?" z":""}">${rt(e.ratio)}</td><td class="n">${fmt(e.on)}</td>${by==="code"?whTd(whC(e.k)):""}</tr>`).join("")}</tbody></table></div>${S.rows.length>L.length?`<p class="stk-src">معروض ${fmt(L.length)} من ${fmt(S.rows.length)}. القائمة كلها في «إكسل».</p>`:""}</div>`;
}
/* (v297) أسماء الأصناف من الكتالوج (Description1): «الفروة» ← الأكواد التي في اسمها «فروة». الجذر = الكلمة بلا «ال» وبلا (ات/يات/يه/ه/ي/ا) في آخرها وبلا الألف */
export const FBN={"فروة":"41007 41009","رسمي":"07000 07052 07053 07055 07056 07058 09000 09001 11001 11002 11003 11004 11005 11008 11009 11010 111011 111012 111013 111014 111015 111016 111017 111018 111019 111020 111021 111022 111023 111024 111025 111026 15001 15002 15003 15004 15005 15006"};
const nmNone=()=>!(DATA&&DATA.nm&&Object.keys(DATA.nm).length);// (v336) لا أسماء في ملف الكميات
let FBON=new Set();// (v346) الكلمات المأخوذة من القائمة المحفوظة الآن
export const askNamesOf=(own,cat)=>{const L=[],h={};own=own||{};let nf=false;for(const c in own)if(String(own[c]||"").trim()){L.push([c,own[c]]);h[c]=1;nf=true}
 for(const e of cat||[])if(e&&e[0]&&String(e[1]||"").trim()&&!h[e[0]]){L.push([e[0],e[1]]);h[e[0]]=1}
 const I=L.length?nmIdx(L):null,on=new Set();for(const w in FBN){const k=nmStem(w),no=!I||!I.st.has(k);if(nf&&!no)continue;FBN[w].split(" ").forEach(c=>{if(no||!h[c]){L.push([c,w]);on.add(k)}})}
 FBON=on;return L.length?L:null};
const nmFb=a=>!!(a&&a.nm&&String(a.nm.w||"").split(" ").some(w=>FBON.has(nmStem(w))));
export const fbNames=has=>{const o=[];for(const w in FBN)FBN[w].split(" ").forEach(c=>{if(!has||!has[c])o.push([c,w])});return o};
const askNames=()=>{let cat=null;try{cat=X&&X.names?X.names():null}catch(x){}return askNamesOf(DATA&&DATA.nm,cat)};// (v297) أسماء ملف الكميات أولاً ثم الكتالوج
const nmOf=c=>{if(DATA&&DATA.nm&&DATA.nm[c])return DATA.nm[c];try{const I=X&&X.names?nmIdx(X.names()):null;return I?I.nm.get(String(c))||"":""}catch(e){return ""}};
/* (v297) جواب «المقاسات المتاحة فقط» وجواب «اسم الصنف» */
function ansZo(a,P){
 const R=sizeOnly(DATA,CFG,{zs:a.zs,store:a.store,vendor:a.vendor});if(!R){LASTX=null;return em("لا بيانات بهذه الشروط: الفرع أو المورد غير موجود في ملف الكميات.")}
 const zl=a.zs.join(" و"),where=a.store?"في الفرع":"في الفروع (بلا المستودع)";
 if(!R.rows.length){LASTX=null;return em(`لا يوجد كود لم يبقَ منه ${where} إلا المقاسات ${E(zl)}.`)}
 LASTX={name:"مقاسات-متاحة-فقط",head:["الكود","وصف الصنف","المورد","المتاح","المقاسات النافدة","الرصيد","المبيعات","رصيد المستودع"],rows:()=>R.rows.map(r=>[r.code,nmOf(r.code),vnOf(r.vi),r.av.map(v=>v[0]+"×"+v[1]).join(" "),r.miss.join(" "),r.on,r.sold,whC(r.code)]),prn:{ttl:"أكواد لم يبقَ منها إلا المقاسات "+zl,sub:a.store?"الفرع: "+a.store:""}};
 const T=[tile(fmt(R.rows.length),"كود لم يبقَ منه إلا هذه المقاسات","k"),tile(fmt(R.full),"منها عنده المقاسات كلها"),tile(fmt(R.on),"قطعة متاحة")];
 return `<div class="stk-ttl"><h3>أكواد لم يبقَ منها ${where} إلا المقاسات <bdi dir="ltr" data-notr>${E(zl)}</bdi></h3>${ctxL(a,"attr")}</div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-rep">أي أن باقي مقاسات هذه الأكواد نفدت ${where}: زوّدها من المستودع أو حوّلها من فرع آخر، أو انقل المتبقي لفرع يبيع هذه المقاسات.</div>
 <div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th class="n">#</th><th>الكود</th>${THN}<th>المورد</th><th>المتاح (مقاس×قطع)</th><th>المقاسات النافدة</th><th class="n">${a.store?"باع الفرع":"المبيعات"}</th>${THW}</tr></thead><tbody>${R.rows.slice(0,150).map((r,i)=>`<tr><td class="n rk">${i+1}</td><td class="c">${codeL(r.code)}</td>${nmTd(r.code)}<td data-notr style="white-space:normal">${E(vnOf(r.vi)||"—")}</td><td data-notr dir="ltr">${E(r.av.map(v=>v[0]+"×"+v[1]).join("  "))}</td><td data-notr dir="ltr" style="color:var(--mut)">${E(r.miss.join(" "))}</td><td class="n">${fmt(r.sold)}</td>${whTd(whC(r.code))}</tr>`).join("")}</tbody></table></div>${R.rows.length>150?`<p class="stk-src">معروض 150 من ${fmt(R.rows.length)}. القائمة كلها في «إكسل».</p>`:""}</div>`;
}
function ansNm(a,P){
 const R=attrCard(DATA,CFG,{codes:a.nm.codes,zs:a.zs,cls:a.cls,store:a.store,vendor:a.vendor,period:P}),w=a.nm.w;
 if(!R||!R.nCodes){LASTX=null;return em(`لا يوجد في ملف الكميات صنف في اسمه «<b data-notr>${E(w)}</b>»${a.store?" في هذا الفرع":""}.`)}
 const perW=P?"في الفترة":"من أول السنة",of=a.vendor?"المورد":a.store?"الفرع":"الشركة";
 LASTX={name:"اسم-"+w,head:["الكود","اسم الصنف","المورد","المبيعات","الرصيد","رصيد المستودع"],rows:()=>R.codes.map(c=>[c.code,nmOf(c.code),vnOf(c.vi),c.sold,c.on,c.wh]),prn:{ttl:"الأصناف التي في اسمها «"+w+"»",sub:a.store?"الفرع: "+a.store:""}};
 const T=[tile(fmt(R.sold),"قطعة مباعة "+perW+" (الصافي)","k"),tile(pct(R.share),"من كل مبيعات "+of+" "+perW,"k"),tile(fmt(R.nSold)+" / "+fmt(R.nCodes),"كود باع منه / عدد الأكواد"),tile(fmt(R.br),a.store?"قطعة عند الفرع الآن":"قطعة في الفروع الآن"),tile(fmt(R.wh),"قطعة في المستودع"),tile(fmt(R.noWh),"كود يُباع والمستودع خالٍ منه",R.noWh?"bad":"")];
 const mx=Math.max(1,...R.codes.map(c=>c.sold)),bar=v=>'<i class="stk-zb" style="width:'+Math.max(2,Math.round(Math.max(0,v)/mx*100))+'%"></i>',sMx=Math.max(1,...R.stores.map(e=>e.sold)),bar2=v=>'<i class="stk-zb" style="width:'+Math.max(2,Math.round(Math.max(0,v)/sMx*100))+'%"></i>';
 return `<div class="stk-ttl"><h3>الأصناف التي في اسمها «<span data-notr>${E(w)}</span>»</h3>${ctxL(a)}</div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-up"><div class="stk-card"><h3>الأكواد (${fmt(R.nCodes)})</h3><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>اسم الصنف</th><th class="n">باع</th><th></th><th class="n">${a.store?"رصيد الفرع":"الرصيد"}</th><th class="n">المستودع</th></tr></thead><tbody>${R.codes.slice(0,80).map(c=>`<tr><td class="c">${codeL(c.code)}</td><td data-notr style="white-space:normal">${E(nmOf(c.code)||"—")}</td><td class="n"><b>${fmt(c.sold)}</b></td><td style="min-width:44px">${bar(c.sold)}</td><td class="n">${fmt(c.on)}</td><td class="n${c.wh<=0?" z":""}">${fmt(c.wh)}</td></tr>`).join("")}</tbody></table></div></div>
 <div class="stk-card"><h3>في كل فرع</h3><div class="tw"><table class="stk-t"><thead><tr><th>الفرع</th><th class="n">باع</th><th></th><th class="n">رصيده</th></tr></thead><tbody>${R.stores.map(e=>`<tr><td>${stL(e.ti)}</td><td class="n"><b>${fmt(e.sold)}</b></td><td style="min-width:44px">${bar2(e.sold)}</td><td class="n${e.on<=0&&e.sold>0?" z":""}">${fmt(e.on)}</td></tr>`).join("")}</tbody></table></div></div></div>`;
}
/* ---- (v324) 📊 التقرير التفصيلي: نموذج واحد (stkReport + stkFlow) يُعرض على الشاشة ويُطبع A4 ويُصدَّر إكسل. كل قسم: عنوان، «القراءة» (ماذا يعني الرقم)، ثم الجدول ---- */
const RPK={c:"تقرير صنف",s:"تقرير فرع",v:"تقرير مورد",nm:"تقرير مجموعة أصناف",pf:"تقرير مجموعة أصناف",z:"تقرير مقاس ولون",g:"تقرير المخزون العام"};
const rpB=v=>`<b data-notr dir="ltr">${E(v)}</b>`,rpC=(v,h)=>({v,h:h===undefined?E(v):h}),rpN=(v,b)=>rpC(Math.round(N(v)),b?`<b>${fmt(v)}</b>`:fmt(v)),rpD=v=>v==null?rpC("","—"):rpC(Math.round(v),v>=999?"999+":fmt(v)),rpP=v=>v==null?rpC("","—"):rpC(Math.round(v*1000)/10,pct(v)),rpZ=v=>rpC(Math.round(N(v)),N(v)<=0?`<i class="srp-z">${fmt(v)}</i>`:fmt(v));
const rpLT=k=>document.documentElement.classList.contains("tz-en")?k:{A:"أ",B:"ب",C:"ج",D:"د"}[k],rpLG=k=>`<span data-notr>${rpLT(k)}</span>`;
const rpChip=(t,c)=>rpC(t,`<span class="stk-vd s${c?" "+c:""}">${E(t)}</span>`),rpBar=(v,mx)=>{const w=Math.max(1,Math.round(Math.max(0,v)/Math.max(1,mx)*100));return rpC("",`<i class="srp-b" style="width:${w}%"></i>`)};
const rpIST=st=>{const x=st==="slow"?["بطيء","warn"]:IST[st]||["—",""];return rpChip(x[0],x[1])},rpIVD=v=>{const x=IVD[v]||IVD.none;return rpChip(x[0],x[1])};
const rpCt=(n,w)=>n===1?w[0]:n===2?w[1]:`${rpB(fmt(n))} ${n>=3&&n<=10||n%100>=3&&n%100<=10?w[2]:w[3]}`,RPB=["فرع واحد","فرعين","فروع","فرعاً"],RPD=["يوم استلام واحد","يومي استلام","أيام استلام","يوم استلام"],RPS=["سطر واحد","سطرين","أسطر","سطراً"],RPQ=["قطعة واحدة","قطعتين","قطع","قطعة"],rpQ=n=>rpCt(Math.round(N(n)),RPQ);
const rpScope=(a,K)=>K==="c"?{code:a.code,cl:a.cl,z:a.z,store:a.store}:K==="v"?{vendor:a.vendor,store:a.store}:K==="nm"?{codes:a.nm.codes,zs:a.zs,cls:a.cls,store:a.store,vendor:a.vendor}:K==="pf"?{pre:a.pre,zs:a.zs,cls:a.cls,store:a.store,vendor:a.vendor}:K==="z"?{zs:a.zs,cls:a.cls,store:a.store,vendor:a.vendor}:K==="s"?{store:a.store}:{};
// مدى ملفات التاريخ والمشتريات الذي يحتاجه التقرير: الفترة، أو من أول السنة حتى آخر يوم في الملفات
const rpRange=P=>{if(P)return P;if(!dHas())return null;const f=spanR(),b=buyR({}),e=qEnd();return {from:f&&f.from<b.from?f.from:b.from,to:e}};
const rpGap=(from,to)=>{const out=[];let any=false;for(const ym of months(from,to)){const x=META&&META.d&&META.d[ym],rv=x&&Array.isArray(x.rv)&&x.rv.length?x.rv:null,a=from.slice(0,7)===ym?+from.slice(8):1,b=to.slice(0,7)===ym?+to.slice(8):dim(ym);if(!rv){out.push(ym);continue}any=true;let c=a;for(const r of cvAdd(rv,0,0)){if(r[1]<c)continue;if(r[0]>b)break;if(r[0]>c)out.push(ymd(ym,c)+" ← "+ymd(ym,Math.min(b,r[0]-1)));c=Math.max(c,r[1]+1);if(c>b)break}if(c<=b)out.push(ymd(ym,c)+" ← "+ymd(ym,b))}const tl=out.length===1&&out[0].slice(-10)===to&&out[0].length>10?Math.round((new Date(to)-new Date(out[0].slice(0,10)))/864e5)+1:0;return {any,ok:!out.length,near:!out.length||tl>0&&tl<=7,miss:out}};
let RPC={k:"",m:null};
function rpModel(a,P,K){
 const RR=rpRange(P),ld=RR?months(RR.from,RR.to).filter(ym=>DATA.d[ym]).join(","):"",key=[K,JSON.stringify(rpScope(a,K)),P?P.from+P.to:"",ENVK,ld,VALS,HISTV,Object.keys(MFAIL).length,UI.bh,UI.ba,X&&X.sv?1:0,a.avg||"",a.nm?a.nm.w:""].join("~");
 if(RPC.k===key&&RPC.D===DATA&&RPC.C===CFG)return RPC.m;const m=rpBuild(a,P,K,RR);RPC={k:key,D:DATA,C:CFG,m};return m;
}
// (v326) لقطات نطاق التقرير (بلا فلتر لون أو مقاس: اللقطات للكود كله، وللفرع والمورد كلٍّ على حدة)
function rpHist(a,K,R){
 if(HISTS===0)setTimeout(histLoad,0);const days=histDays();
 const pure=!(a.zs&&a.zs.length)&&!(a.cls&&a.cls.length);
 if(K==="g")return {k:"g",s:histStats(histRows(days,{}))};
 if(K==="s")return {k:"s",s:histStats(histRows(days,{store:a.store}))};
 if(K==="v"&&!a.store)return {k:"v",s:histStats(histRows(days,{vendor:a.vendor}))};
 if((K==="c"&&!a.cl&&!a.z&&!a.store)||((K==="nm"||K==="pf")&&pure&&!a.store&&!a.vendor)){
  const yms=[...new Set(days.map(x=>x.d.slice(0,7)))].sort().slice(-6);if(yms.some(m=>!HMS[m]))setTimeout(()=>histMonths(yms),0);
  const set=K==="c"?null:new Set(R.codes.map(c=>c.code)),fm=new Map(days.map(x=>[x.d,x.f]));
  return {k:"c",wait:yms.some(m=>!HMS[m]||HMS[m]===1),s:histStats(histRowsC(yms.map(m=>HM[m]),k=>set?set.has(k):k===a.code,d=>fm.get(d)||""))}}
 return null;
}
function rpBuild(a,P,K,RR){
 const sc=rpScope(a,K),days=pDays(P),R=stkReport(DATA,CFG,Object.assign({period:P,days,horizon:UI.bh,alert:UI.ba,isBranch:ti=>isBr(DATA.st[ti])},sc));if(!R||(!R.nCodes&&!R.out.length))return null;
 const perW=P?"في الفترة":"من أول السنة",end=P?P.to:qEnd(),one=K==="c",fs=R.fs,wkT=DATA.sti.get(CFG.wh),ids=one?(DATA.code.get(a.code)||[]):[],M={kind:K,label:RPK[K]||"تقرير",ttl:"",sub:[],lead:[],kpi:[],acts:[],secs:[],notes:[],R};
 const sec=(id,h,read,body,tb)=>{M.secs.push({id,h,read:(read||[]).filter(Boolean),body:body||"",tb:(tb||[]).filter(t=>t&&t.rows.length)})};
 /* العنوان */
 const nm=one?nmOf(a.code):"",sz=a.zs&&a.zs.length?a.zs.join(" · "):"";
 M.ttl=one?`<bdi data-notr dir="ltr">${E([a.code,a.cl,a.z].filter(Boolean).join(" · "))}</bdi>`:K==="s"?sn(fs):K==="v"?`<bdi data-notr>${E(a.vendor)}</bdi>`:K==="nm"?`الأصناف التي في اسمها «<span data-notr>${E(a.nm.w)}</span>»`:K==="pf"?`الأكواد التي تبدأ بـ <bdi data-notr dir="ltr">${E(a.pre)}</bdi>`:K==="z"?(sz?`المقاس <bdi data-notr dir="ltr">${E(sz)}</bdi>`:"")+(a.cls&&a.cls.length?` اللون «<span data-notr>${E(a.cn||"")}</span>»`:""):"كل الفروع والمستودع";
 M.plain=one?[a.code,a.cl,a.z].filter(Boolean).join(" "):K==="s"?a.store:K==="v"?a.vendor:K==="nm"?a.nm.w:K==="pf"?a.pre:K==="z"?sz||a.cn:"المخزون";
 if(one)M.sub.push(`وصف الصنف: <b data-notr>${E(nm||"—")}</b>`);if(one&&ids.length){const v=vnOf(DATA.k[ids[0]][3]);if(v)M.sub.push("المورد: "+vnL(DATA.k[ids[0]][3]))}
 if(K!=="s"&&fs!==undefined)M.sub.push(`الفرع: ${sn(fs)}`);if(K!=="v"&&!one&&a.vendor)M.sub.push(`المورد: <bdi data-notr>${E(a.vendor)}</bdi>`);
 if(!one&&K!=="z"&&a.cls&&a.cls.length)M.sub.push(`اللون: <span data-notr>${E(a.cn||a.cls[0])}</span>`);if(!one&&K!=="z"&&sz)M.sub.push(`المقاس: <bdi data-notr dir="ltr">${E(sz)}</bdi>`);if(K==="nm"&&a.pre)M.sub.push(`الأكواد التي تبدأ بـ <bdi data-notr dir="ltr">${E(a.pre)}</bdi>`);
 if(!one)M.sub.push(`عدد الأكواد ${rpB(fmt(R.nCodes))}`);
 M.per=P?`من ${rpB(P.from)} إلى ${rpB(P.to)}`:`من أول السنة حتى ${rpB(qEnd())}`;
 const VD=IVD[R.verdict]||IVD.none;M.badge=K==="g"||K==="s"?null:VD;
 /* الحركة من ملفات التاريخ والمشتريات */
 const rdy=!!RR&&months(RR.from,RR.to).every(ym=>!(META.d&&META.d[ym])||DATA.d[ym]||MFAIL[ym]),F=RR&&rdy?stkFlow(DATA,CFG,Object.assign({from:RR.from,to:RR.to},sc,PURO())):null,cov=RR?coverage(META,RR):null,datOk=!!F&&!!cov&&cov.ok&&!Object.keys(MFAIL).length;
 const bG=RR?rpGap(RR.from,RR.to):{any:false,ok:false,miss:[]},buyOn=!!F&&fs===undefined&&bG.any,buyOk=buyOn&&bG.near,now=!P||P.to>=qEnd();
 let mom=null;if(F&&RR){const e=end<RR.to?end:RR.to,f0=addDays(e,-59);if(f0>=RR.from&&coverage(META,{from:f0,to:e}).ok){let l=0,p=0;const m0=addDays(e,-29);for(const d in F.byDay)if(d>=f0&&d<=e){if(d>=m0)l+=F.byDay[d];else p+=F.byDay[d]}mom={l,p,ch:p>0?(l-p)/p:null}}}
 const onS=Math.max(0,R.on),wk=R.rate*7,cvD=R.cover,cvT=cvD==null?"—":cvD>=999?"999+":fmt(cvD),avP=R.av.sell>0?R.av.inn/R.av.sell:null,avA=!one&&R.av.aSell>0&&R.nCodes>5?R.av.aInn/R.av.aSell:null,avX=avA!=null?avA:avP,idP=R.br>0&&fs===undefined?R.idle.pcs/R.br:fs!==undefined&&R.on>0?R.idle.pcs/R.on:null;
 let rk=null;if(one&&fs===undefined){const s=codeShare(DATA,CFG,a.code,{period:P});if(s&&!a.cl&&!a.z)rk={t:s.rankAll+" / "+s.nAll,l:"بين كل الأكواد",sh:s.shareAll}}
 else if(one){const me=R.stores.find(s=>s.ti===fs),b=R.stores.filter(s=>!s.isWh&&!s.ex&&s.sold>0);if(me&&me.sold>0&&!me.isWh)rk={t:b.filter(s=>s.sold>me.sold).length+1+" / "+b.length,l:"بين الفروع في هذا الصنف",sh:me.share}}
 else if(K==="s"){const s=storeCard(DATA,CFG,a.store,P);if(s&&s.rank)rk={t:s.rank+" / "+s.of,l:"بين الفروع",sh:s.share}}
 else if(K==="v"){const v=vendorCard(DATA,CFG,a.vendor,{store:a.store,period:P});if(v&&v.rank)rk={t:v.rank+" / "+v.of,l:"بين الموردين",sh:v.share}}
 else if(K!=="g")rk={t:pct(R.share),l:"من كل المبيعات",sh:null};
 /* 1) الملخص التنفيذي */
 const L=M.lead,say=(c,t)=>L.push([c,t]);if(P&&cov&&!cov.ok)say("bad","تنبيه: ملفات التاريخ لا تغطي الفترة كلها، فمبيعات هذا التقرير ناقصة بقدر الأيام غير المرفوعة (التفاصيل في آخر التقرير).");
 if(a.avg){// (v329)
  const AL={m:["المتوسط الشهري","شهرياً"],w:["المتوسط الأسبوعي","أسبوعياً"],d:["المتوسط اليومي","يومياً"]}[a.avg]||["المتوسط الشهري","شهرياً"];
  if(!RR)say("warn","المتوسط يُحسب من ملفات التاريخ (مبيعات الأيام)، ولم تُرفع بعد.");
  else if(!F)say("","جاري حساب المتوسط من ملفات التاريخ…");
  else{const fm=new Map(F.months.map(m=>[m.ym,m.sold])),ful=ym=>!MFAIL[ym]&&ym+"-01">=RR.from&&ymd(ym,dim(ym))<=RR.to&&coverage(META,{from:ym+"-01",to:ymd(ym,dim(ym))}).ok,V=avgMonths(months(RR.from,RR.to).map(ym=>({ym,sold:fm.get(ym)||0})),ful);
   if(!V||!V.n)say("warn",V?"لا يوجد شهر مكتمل في ملفات التاريخ لحساب المتوسط.":"لا مبيعات في الفترة لحساب المتوسط.");
   else{const av=V[a.avg]||V.m,ft=av<10?String(Math.round(av*10)/10):fmt(Math.round(av));M.kpi.push({v:ft,l:AL[0]+" (قطعة)",s:"عدد الشهور المكتملة "+rpB(fmt(V.n)),c:"m"});
    say("good","<b>"+AL[0]+":</b> "+rpB(ft)+" قطعة "+AL[1]+"، محسوب من الشهور المكتملة وعددها "+rpB(fmt(V.n))+" (من "+rpB(V.from)+" إلى "+rpB(V.to)+")."+(V.n>1?" أعلى شهر "+rpB(V.hi.ym)+" بعدد "+rpB(fmt(V.hi.sold))+" وأقل شهر "+rpB(V.lo.ym)+" بعدد "+rpB(fmt(V.lo.sold))+".":"")+(V.part.length?" لا يدخل في المتوسط لأنه غير مكتمل: "+rpB(V.part.slice(0,4).join(" · "))+".":""))}}}
 say("",`صافي المبيعات ${perW} ${rpQ(R.sold)}، بمتوسط ${rpQ(wk)} في الأسبوع${rk&&rk.sh!=null?`، ونصيبه ${rpB(pct(rk.sh))} وترتيبه ${rpB(rk.t)} ${rk.l}`:rk&&K!=="s"&&K!=="v"&&!one?`، وهي ${rpB(rk.t)} من كل المبيعات`:""}.`);
 say(R.verdict==="ok"?"good":VD[1]==="bad"?"bad":VD[1]==="warn"?"warn":"",fs===undefined?`الرصيد الحالي ${rpQ(R.on)}: ${rpB(fmt(R.wh))} في المستودع و${rpB(fmt(R.br))} في الفروع، ويكفي ${rpB(cvT)} يوماً بمعدل البيع ${P?"في الفترة":"الحالي"}. التقييم: ${VD[2]}.`:`رصيد الفرع الحالي ${rpQ(R.on)} ويكفي ${rpB(cvT)} يوماً بمعدل بيعه${K==="s"?"":`، وفي المستودع ${rpB(fmt(R.wh))}`}. التقييم: ${VD[2]}.`);
 if(avP!=null)say(avX>=.9?"good":avX>=.7?"warn":"bad",`توفر الأصناف ${rpB(pct(avP))}: بِيع ${fs===undefined?"في الفروع":"في الفرع"} ${rpB(fmt(R.av.sell))} صنفاً (لون ومقاس${fs===undefined?" في فرع":""})، ${rpB(fmt(R.av.inn))} منها له رصيد الآن والباقي نفد${one?"":" (يشمل أصنافاً موسمية انتهت)"}.${avA!=null?` توفر الفئة «${rpLG("A")}» وحدها ${rpB(pct(avA))}.`:""}`);
 if(mom&&mom.ch!=null)say(mom.ch>=.05?"good":mom.ch<=-.15?"bad":mom.ch<=-.05?"warn":"",`آخر 30 يوماً بِيع ${rpQ(mom.l)} مقابل ${rpB(fmt(mom.p))} في الثلاثين التي قبلها: ${mom.ch>=.005?"ارتفاع":mom.ch<=-.005?"انخفاض":"ثبات"} ${rpB(pct(Math.abs(mom.ch)))}.`);
 if(buyOn&&F.times)say("",`المشتريات ${rpQ(F.buy)} في ${rpCt(F.times,RPD)}، آخرها ${rpB(F.buyLast)}${F.buy>0&&buyOk?`، وبِيع ما يعادل ${rpB(pct(R.sold/F.buy))} منها`:""}.`);
 if(!one&&R.abc.A.n&&R.nCodes>3){const x=R.abc;say("",`أكواد الفئة «${rpLG("A")}» عددها ${rpB(fmt(x.A.n))} من ${rpB(fmt(R.nCodes))}، وتصنع ${rpB(pct(R.sold>0?x.A.sold/(x.A.sold+x.B.sold+x.C.sold):null))} من المبيعات.${x.D.n?` أكواد لها رصيد بلا أي بيع: ${rpB(fmt(x.D.n))}.`:""}`)}
 if(idP!=null&&R.idle.pcs>0)say(idP>.15?"bad":idP>.05?"warn":"",`الراكد ${rpQ(R.idle.pcs)} (${rpB(pct(idP))} من رصيد ${fs===undefined?"الفروع":"الفرع"}): له رصيد ولم يُبع ${perW}.`);
 /* 2) المؤشرات */
 const kp=(v,l,s,c)=>M.kpi.push({v,l,s:s||"",c:c||""});
 kp(fmt(R.sold),"صافي المبيعات (قطعة)",wk?`${rpB(fmt(wk))} في الأسبوع`:"","m");
 kp(fmt(R.on),fs===undefined?"الرصيد الحالي (قطعة)":"رصيد الفرع (قطعة)","","m");if(K!=="s")kp(fmt(R.wh),"رصيد المستودع (قطعة)",fs===undefined&&R.on>0?`${rpB(pct(Math.max(0,R.wh)/R.on))} من الرصيد`:"",R.wh>0?"m":"bad");if(fs===undefined)kp(fmt(R.br),"رصيد الفروع (قطعة)","","m");
 kp(pct(R.thru),"نسبة التصريف","المباع ÷ (المباع + الرصيد)",R.thru==null?"":R.thru>=.6?"good":R.thru>=.3?"":"warn");
 kp(cvT,"تغطية المخزون (يوم)",cvD==null?"لا مبيعات":cvD<(UI.ba||30)?"أقل من حد الشراء":cvD>365?"أكثر من سنة":cvD>150?"أكثر من خمسة أشهر":"ضمن المعتاد",cvD==null?"":cvD<(UI.ba||30)?"bad":cvD>150?"warn":"good");
 kp(R.turn==null?"—":(Math.round(R.turn*10)/10)+"×","معدل الدوران السنوي",R.turn==null?"":R.turn>=6?"سريع":R.turn>=2?"متوسط":"بطيء",R.turn==null?"":R.turn>=2?"good":"warn");
 kp(pct(avX),avA!=null?`توفر أصناف الفئة «${rpLG("A")}»`:fs===undefined?"توفر الأصناف في الفروع":"توفر الأصناف في الفرع",avA!=null?`كل الأصناف ${rpB(pct(avP))}`:`${rpB(fmt(R.av.inn)+" / "+fmt(R.av.sell))}`,avX==null?"":avX>=.9?"good":avX>=.7?"warn":"bad");
 if(buyOn)kp(fmt(F.buy),"المشتريات (قطعة)",F.times?`آخر شراء ${rpB(F.buyLast)}`:"لا مشتريات","");else if(R.rc!=null&&!P)kp(fmt(R.rc),fs===undefined?"المستلم في الفروع (قطعة)":"استلمه الفرع (قطعة)","من أول السنة","");
 if(datOk&&F.gross>0)kp(pct(F.ret/F.gross),"نسبة المرتجع",`${rpQ(F.ret)}`,F.ret/F.gross>.1?"warn":"");
 if(rk)kp(rk.sh!=null?rk.t:rk.t,rk.sh!=null?"الترتيب "+rk.l:"النصيب "+rk.l,rk.sh!=null?`النصيب ${rpB(pct(rk.sh))}`:"","");
 kp(fmt(R.idle.pcs),fs===undefined?"قطعة راكدة في الفروع":"قطعة راكدة عند الفرع",idP!=null?`${rpB(pct(idP))} من الرصيد`:"",R.idle.pcs?(idP>.15?"bad":"warn"):"good");
 if(fs===undefined&&!one)kp(fmt(R.noWh),"كود يُباع والمستودع خالٍ منه","",R.noWh?"bad":"good");
 if(fs===undefined&&one)kp(R.nHold+" / "+R.nSell,"فروع عندها رصيد / فروع باعت","","");
 const HS=P?null:rpHist(a,K,R);
 if(HS&&HS.s.turn!=null){const k=M.kpi.find(x=>x.l==="معدل الدوران السنوي");if(k){const t=HS.s.turn;k.v=(Math.round(t*10)/10)+"×";k.s=`فعلي من متوسط الرصيد خلال ${rpB(fmt(HS.s.span))} يوماً`;k.c=t>=2?"good":"warn"}}
 if(HS&&HS.s.ref){const r0=HS.s.ref,l=HS.s.L[HS.s.L.length-1],ch=r0.on>0?(l.on-r0.on)/r0.on:null;if(ch!=null)say(ch>=.15?"warn":"",`الرصيد كان ${rpQ(r0.on)} يوم ${rpB(r0.d)}: ${ch>=.005?"ارتفاع":ch<=-.005?"انخفاض":"ثبات"} ${rpB(pct(Math.abs(ch)))} حتى الآن.`)}
 /* 3) الإجراءات المقترحة */
 const act=(p,t,q,w,u)=>M.acts.push({p,t,q,w,u});
 if(R.buy.qty>0)act(0,one?"طلب شراء من المورد":`طلب شراء من المورد (عدد الأكواد ${rpB(fmt(R.buy.rows.length))})`,R.buy.qty,`المستودع خالٍ أو الرصيد يكفي أقل من ${rpB(fmt(R.buy.AL))} يوماً. الكمية تكفي ${rpB(fmt(R.buy.H))} يوماً بمعدل البيع`);
 if(R.send.pcs>0)act(0,fs!==undefined?"إرسال من المستودع إلى الفرع":`إرسال من المستودع إلى ${rpCt(R.send.br,RPB)}`,R.send.pcs,fs!==undefined?"أصناف رصيدها أقل من حاجة الفرع والمستودع عنده":"فروع رصيدها أقل من حاجتها والمستودع عنده");
 if(R.tr.pcs>0)act(1,fs!==undefined?"تحويل من الفرع وإليه":"تحويل بين الفروع",R.tr.pcs,"من فروع لا تبيع الصنف إلى فروع تبيعه والمستودع لا يغطيها");
 if(R.idle.pcs>0)act(R.idle.pcs>0&&idP>.15?1:2,fs!==undefined?"معالجة الراكد في الفرع":`معالجة الراكد في ${rpCt(R.idle.br,RPB)}`,R.idle.pcs,"سحب للمستودع، أو تحويل لفرع يبيع، أو عرض تصفية");
 if(one&&fs===undefined&&(R.verdict==="over"||R.verdict==="slow"))act(2,"إيقاف الشراء مؤقتاً","—","الرصيد يكفي أكثر من خمسة أشهر بمعدل البيع الحالي");
 const ovr=R.hl.over.pcs+R.hl.slow.pcs;if(!one&&ovr>0)act(2,"مراجعة الأصناف البطيئة والزائدة قبل أي شراء جديد",ovr,`رصيد يكفي أكثر من خمسة أشهر (عدد الأكواد ${rpB(fmt(R.hl.over.n+R.hl.slow.n))})`);
 if(R.unmet.pcs>0)act(1,fs!==undefined?"تغطية احتياج الفرع الذي لا يكفيه رصيد المستودع":"تغطية احتياج فروع لا يكفيها رصيد المستودع",R.unmet.pcs,"بالتحويل بين الفروع أو بالشراء",1);
 if(R.negN)act(2,`تصحيح الرصيد السالب في ${rpCt(R.negN,RPS)}`,Math.abs(R.neg),"جرد وتسوية في Retail Pro");
 M.acts.sort((p,r)=>p.p-r.p);const a2=M.acts.filter(x=>typeof x.q==="number"&&x.p<2&&!x.u).slice(0,3);say(M.acts.length&&M.acts[0].p===0?"bad":M.acts.length?"warn":"good",a2.length?`<b>التوصية:</b> ${a2.map(x=>x.t+": "+rpQ(x.q)).join("، ثم ")}.`:M.acts.length?"<b>التوصية:</b> "+M.acts[0].t+".":"<b>التوصية:</b> لا إجراء عاجل؛ الأرصدة تغطي البيع.");
 /* 4) حركة المخزون */
 const mvF=(rows)=>`<div class="srp-mv">${rows.map(r=>`<div class="${r[2]||""}"><span>${r[0]}</span><b data-notr dir="ltr">${r[1]}</b></div>`).join("")}</div>`;
 if(fs===undefined&&buyOk&&now){const op=R.on+R.sold-F.buy;sec("mv","حركة المخزون",[`رصيد أول المدة محسوب بالعكس: الرصيد الحالي + المبيعات − المشتريات${op<0?". ظهر سالباً، أي أن جزءاً من الوارد دخل بطريق آخر (تسوية أو جرد أو تحويل) غير ملف المشتريات":""}.`,!bG.ok?`ملف المشتريات ينقصه <b data-notr dir="ltr">${E(bG.miss.join(" · "))}</b>: إن وصلت بضاعة في هذه الأيام ظهرت ضمن رصيد أول المدة.`:""],mvF([["رصيد أول المدة (محسوب)",fmt(op)],["+ المشتريات",fmt(F.buy),"p"],["− صافي المبيعات",fmt(R.sold),"m"],["= الرصيد الحالي",fmt(R.on),"t"]]))}
 else if(fs!==undefined&&R.rc!=null&&!P&&!R.isWh){const op=R.on+R.sold-R.rc;sec("mv","حركة مخزون الفرع",[`رصيد أول المدة محسوب بالعكس: الرصيد الحالي + المبيعات − المستلم. المستلم من ملف الكميات، ولا يشمل ما خرج من الفرع تحويلاً${op<0?"؛ لذلك ظهر سالباً":""}.`],mvF([["رصيد أول المدة (محسوب)",fmt(op)],["+ المستلم",fmt(R.rc),"p"],["− صافي المبيعات",fmt(R.sold),"m"],["= الرصيد الحالي",fmt(R.on),"t"]]))}
 /* 5) شهراً بشهر */
 if(F&&F.months.length){const fm=new Map(F.months.map(m=>[m.ym,m])),ms=months(F.months[0].ym+"-01",F.months[F.months.length-1].ym+"-01").map(ym=>fm.get(ym)||{ym,sold:0,gross:0,ret:0,buy:0}),hb=buyOn&&ms.some(m=>m.buy),hasS=ym=>!cov||cov.mon.indexOf(ym)<0,full=ym=>coverage(META,{from:RR.from.slice(0,7)===ym?RR.from:ym+"-01",to:RR.to.slice(0,7)===ym?RR.to:ymd(ym,dim(ym))}).ok&&ym+"-"+p2(dim(ym))<=RR.to&&ym+"-01">=RR.from,okM=ms.filter(m=>full(m.ym)),mx=Math.max(1,...ms.map(m=>Math.max(m.sold,hb?m.buy:0))),hi=okM.slice().sort((p,r)=>r.sold-p.sold)[0],lo=okM.slice().sort((p,r)=>p.sold-r.sold)[0];
  const ch=ms.length>1?`<div class="srp-lg"><span class="s1">صافي المبيعات</span>${hb?`<span class="s2">المشتريات</span>`:""}</div><div class="srp-mc">${ms.map(m=>`<div class="c" title="${E(m.ym+" · "+(hasS(m.ym)?fmt(m.sold):"—")+(hb?" / "+fmt(m.buy):""))}"><div class="bs">${hasS(m.ym)?`<i class="s1" style="height:${Math.max(1,Math.round(Math.max(0,m.sold)/mx*100))}%"></i>`:""}${hb?`<i class="s2" style="height:${Math.max(m.buy>0?1:0,Math.round(Math.max(0,m.buy)/mx*100))}%"></i>`:""}</div><small data-notr dir="ltr">${E(m.ym.slice(2))}</small></div>`).join("")}</div>`:"";
  sec("mo","الاتجاه شهراً بشهر",[hi&&lo&&hi.ym!==lo.ym?`أعلى شهر مكتمل ${rpB(hi.ym)} بعدد ${rpQ(hi.sold)}، وأقل شهر ${rpB(lo.ym)} بعدد ${rpB(fmt(lo.sold))}.`:"",okM.length<ms.length?"الشهر المعلَّم بنجمة غير مكتمل في ملفات التاريخ فلا يُقارَن بغيره، و«—» يعني أن ملف مبيعاته لم يُرفع.":""],ch,[{id:"mo",head:[["الشهر"],["صافي المبيعات",1],["التغير",1],["المرتجع",1]].concat(hb?[["المشتريات",1]]:[]),rows:ms.map((m,i)=>{const pv=i>0&&full(m.ym)&&full(ms[i-1].ym)&&ms[i-1].sold>0?(m.sold-ms[i-1].sold)/ms[i-1].sold:null;return [rpC(m.ym,`<bdi data-notr dir="ltr">${E(m.ym)}</bdi>${full(m.ym)?"":" *"}`),hasS(m.ym)?rpN(m.sold,1):rpC("","—"),pv==null?rpC("","—"):rpC(Math.round(pv*1000)/10,`<i class="${pv>=0?"srp-up":"srp-z"}">${pv>0?"+":""}${pct(pv)}</i>`),hasS(m.ym)?rpN(m.ret):rpC("","—")].concat(hb?[rpN(m.buy)]:[])}),tot:[rpC("الإجمالي"),rpN(F.sold,1),rpC("",""),rpN(F.ret)].concat(hb?[rpN(F.buy,1)]:[]),max:13}])}
 else if(RR&&!rdy)sec("mo","الاتجاه شهراً بشهر",["جاري تحميل ملفات التاريخ والمشتريات…"]);
 /* 5ب) (v326) تطوّر المخزون من اللقطات المحفوظة */
 if(HS){const s=HS.s,L=s.L;
  if(L.length<2)sec("hs","تطوّر المخزون",[HISTS===1||HS.wait?"جاري قراءة تاريخ المخزون…":HISTS===3?"تعذّرت قراءة تاريخ المخزون.":L.length?`بدأ حفظ تاريخ المخزون يوم ${rpB(L[0].d)}. يظهر التطوّر هنا من ثاني ملف كميات ليوم آخر.`:"لا لقطات محفوظة بعد. يبدأ الحفظ تلقائياً مع ملف الكميات."]);
  else{const PK=histPick(L,14),W=600,HH=130,mx=Math.max(1,...PK.map(x=>x.on)),d0=new Date(PK[0].d).getTime(),d1=Math.max(d0+1,new Date(PK[PK.length-1].d).getTime()),enL=document.documentElement.classList.contains("tz-en"),fx=x=>(new Date(x.d).getTime()-d0)/(d1-d0),px=x=>Math.round((enL?fx(x):1-fx(x))*W*10)/10,py=x=>Math.round((HH-Math.max(0,x.on)/mx*(HH-10))*10)/10,pts=PK.map(x=>px(x)+","+py(x)).join(" "),z=PK[PK.length-1],a0=PK[0],hi=L.reduce((m,x)=>x.on>m.on?x:m,L[0]),lo=L.reduce((m,x)=>x.on<m.on?x:m,L[0]),idle=HS.k!=="c"&&L.some(x=>x.idle!=null),av=HS.k!=="c"&&L.some(x=>x.sell>0),slow=L.some(x=>x.slow!=null),whc=L.some(x=>x.wh!=null);
   const chart=`<div class="srp-ln"><svg viewBox="0 0 ${W} ${HH}" preserveAspectRatio="none" aria-hidden="true"><line class="b" x1="0" y1="${HH}" x2="${W}" y2="${HH}"/><polygon class="a" points="${enL?0:W},${HH} ${pts} ${enL?W:0},${HH}"/><polyline class="l" points="${pts}"/></svg><div><span>${rpB(a0.d)} · ${rpB(fmt(a0.on))}</span><span>${rpB(z.d)} · ${rpB(fmt(z.on))}</span></div></div>`;
   const dl=(x,p,f)=>p&&p[f]!=null&&x[f]!=null?x[f]-p[f]:null;
   sec("hs","تطوّر المخزون",[`${rpCt(L.length,["لقطة واحدة","لقطتان","لقطات","لقطة"])} خلال ${rpCt(s.span,["يوم","يومين","أيام","يوماً"])}. أعلى رصيد ${rpB(fmt(hi.on))} يوم ${rpB(hi.d)}، وأقل رصيد ${rpB(fmt(lo.on))} يوم ${rpB(lo.d)}.`,s.avg!=null?`متوسط الرصيد خلال المدة ${rpQ(s.avg)}${s.turn!=null?`، والدوران الفعلي ${rpB((Math.round(s.turn*10)/10)+"×")} في السنة`:s.span<28?"، والدوران الفعلي يظهر بعد 28 يوماً من أول لقطة":""}.`:""],PK.length>2?chart:"",[{id:"hs",head:[["اليوم"],["الرصيد",1],["التغير",1]].concat(whc?[["رصيد المستودع",1]]:[],[["بِيع منذ السابقة",1]],idle?[["الراكد",1]]:[],av?[["التوفر",1]]:[],slow?[["بطيء وزائد وراكد",1]]:[]),rows:PK.map((x,i)=>{const p=PK[i-1],c=dl(x,p,"on"),fl=p&&p.f&&p.f===x.f?x.sold-p.sold:null;return [rpC(x.d,`<bdi data-notr dir="ltr">${E(x.d)}</bdi>`),rpN(x.on,1),c==null?rpC("","—"):rpC(c,`<bdi dir="ltr">${c>0?"+":""}${fmt(c)}</bdi>`)].concat(whc?[x.wh==null?rpC("","—"):rpN(x.wh)]:[],[fl==null?rpC("","—"):rpN(fl)],idle?[x.idle==null?rpC("","—"):rpN(x.idle)]:[],av?[x.sell>0?rpP(x.inn/x.sell):rpC("","—")]:[],slow?[x.slow==null?rpC("","—"):rpN(x.slow)]:[])}).reverse(),max:14,pmax:14}])}}
 /* 6) الفروع */
 const SL=R.stores.filter(s=>s.on||s.sold||s.rc||s.give||s.tin),rcOn=R.rc!=null&&!P,bx=SL.filter(s=>!s.isWh&&!s.ex);
 if(bx.length){const mx=Math.max(1,...SL.map(s=>s.sold)),t3=bx.slice(0,3).reduce((s,x)=>s+Math.max(0,x.share||0),0),me=fs;
  sec("br",fs===undefined?"أداء الفروع":"الفرع مقارنة بباقي الفروع",fs===undefined?[bx.length>3?`أعلى ثلاثة فروع تصنع ${rpB(pct(t3))} من مبيعات الفروع، وأولها ${sn(bx[0].ti)}.`:"",bx.length>6?`أقل الفروع بيعاً: ${bx.filter(s=>s.sold>0||s.on>0).slice(-3).reverse().map(s=>`${sn(s.ti)} ${rpB(fmt(s.sold))}`).join("، ")}.`:"",R.nOut?`فروع نفد رصيدها وقد باعت: ${rpB(fmt(R.nOut))}.`:""]:[],"",[{id:"br",head:[["الفرع"]].concat(rcOn?[["المستلم",1]]:[],[["المبيعات",1],[""],["النصيب",1],["الرصيد",1],["التصريف",1],["تغطية (يوم)",1],["الحالة"]],fs===undefined?[["إرسال",1],["تحويل",1],["راكد",1]]:[]),rows:SL.map(s=>[rpC(DATA.st[s.ti],stL(s.ti)+(s.isWh?" <small>(المستودع)</small>":""))].concat(rcOn?[s.isWh||s.ex?rpC("","—"):rpN(s.rc)]:[],[rpN(s.sold,1),rpBar(s.sold,mx),rpP(s.share),rpZ(s.on),rpP(s.isWh?null:s.thru),rpD(s.isWh?null:s.cover),rpIST(s.st)],fs===undefined?[rpN(s.give),s.tin||s.tout?rpC((s.tin?"+"+s.tin:"")+(s.tout?" -"+s.tout:""),`<bdi dir="ltr">${s.tin?"+"+fmt(s.tin):""}${s.tout?" −"+fmt(s.tout):""}</bdi>`):rpN(0),rpN(s.idle)]:[])),me:SL.findIndex(s=>s.ti===me),tot:fs===undefined?[rpC("الإجمالي")].concat(rcOn?[rpN(R.rc)]:[],[rpN(R.sold,1),rpC("",""),rpC("",""),rpN(R.on,1),rpP(R.thru),rpD(R.cover),rpC("",""),rpN(R.send.pcs),rpN(R.tr.pcs),rpN(R.idle.pcs)]):null,max:40,pmax:60}]);}
 /* 7) الأكواد: ABC */
 if(!one&&R.codes.length){const x=R.abc,ts=x.A.sold+x.B.sold+x.C.sold,to=[x.A,x.B,x.C,x.D].reduce((s,e)=>s+Math.max(0,e.on),0),rw=(k,e)=>[rpC(rpLT(k),`<b data-notr>${rpLT(k)}</b>`),rpN(e.n),rpN(e.sold,1),rpP(ts>0?Math.max(0,e.sold)/ts:null),rpN(e.on),rpP(to>0?Math.max(0,e.on)/to:null),rpN(e.wh)];
  if(R.nCodes>3)sec("abc","تصنيف الأكواد (ABC)",[`الفئة «${rpLG("A")}» هي الأكواد التي تصنع أول 80% من المبيعات، «${rpLG("B")}» حتى 95%، «${rpLG("C")}» الباقي، و«${rpLG("D")}» بلا مبيعات. الأولوية دائماً لتوفير الفئة «${rpLG("A")}».`,to>0&&x.D.on>0?`الفئة «${rpLG("D")}» تحتفظ بنسبة ${rpB(pct(x.D.on/to))} من الرصيد بلا أي بيع.`:""],"",[{id:"abc",head:[["الفئة"],["الأكواد",1],["المبيعات",1],["نصيب المبيعات",1],["الرصيد",1],["نصيب الرصيد",1],["رصيد المستودع",1]],rows:[rw("A",x.A),rw("B",x.B),rw("C",x.C),rw("D",x.D)],max:4}]);
  const mx=Math.max(1,...R.codes.slice(0,200).map(c=>c.sold));
  sec("cd","الأكواد بالتفصيل",[R.codes[0]&&R.codes[0].sold>0?`الأعلى مبيعاً ${codeL(R.codes[0].code)} بعدد ${rpB(fmt(R.codes[0].sold))} قطعة.`:""],"",[{id:"cd",head:[["الكود"],["وصف الصنف"],["الفئة"],["المبيعات",1],[""],["النصيب",1],[fs===undefined?"الرصيد":"رصيد الفرع",1],["رصيد المستودع",1],["التصريف",1],["تغطية (يوم)",1],["الحالة"]],rows:R.codes.map(c=>[rpC(c.code,codeL(c.code)),rpC(nmOf(c.code)||vnOf(c.vi),`<span data-notr>${E(nmOf(c.code)||vnOf(c.vi)||"—")}</span>`),rpC(rpLT(c.abc),`<span data-notr>${rpLT(c.abc)}</span>`),rpN(c.sold,1),rpBar(c.sold,mx),rpP(c.share),rpZ(c.on),rpZ(c.wh),rpP(c.thru),rpD(c.cover),rpIVD(c.v)]),max:20,pmax:60}])}
 if(!one&&a.cls&&a.cls.length){const CC=new Map();R.skus.forEach(u=>{const x=DATA.k[u.ki],k=x[0]+SEP+x[1];let e=CC.get(k);if(!e){e={c:x[0],l:x[1],on:0,sold:0,wh:0,z:[]};CC.set(k,e)}e.on+=u.on;e.sold+=u.sold;e.wh+=u.wh;if(u.on>0&&x[2])e.z.push(x[2])});const L2=[...CC.values()].sort((p,r)=>(p.c<r.c?-1:p.c>r.c?1:0)||r.on-p.on);
  sec("ccl","كل كود بألوانه",[],"",[{id:"ccl",head:[["الكود"],["وصف الصنف"],["اللون"],["المبيعات",1],[fs===undefined?"الرصيد":"رصيد الفرع",1],["رصيد المستودع",1]].concat(fs===undefined?[["الفروع",1]]:[],[["المقاسات المتاحة"]]),rows:L2.map(e=>[rpC(e.c,codeL(e.c)),rpC(nmOf(e.c),`<span data-notr>${E(nmOf(e.c)||"—")}</span>`),rpC(e.l||"—",`<span data-notr>${E(e.l||"—")}</span>`),rpN(e.sold),rpC(Math.round(e.on),`<b>${fmt(e.on)}</b>`),rpZ(e.wh)].concat(fs===undefined?[rpZ(e.on-e.wh)]:[],[rpC(e.z.join(" "),`<span data-notr dir="ltr">${E([...new Set(e.z)].sort((p,r)=>zk(p)-zk(r)).join(" ")||"—")}</span>`)])),tot:[rpC("الإجمالي"),rpC("",""),rpC("",""),rpN(R.sold,1),rpN(R.on,1),rpN(L2.reduce((t,e)=>t+e.wh,0))].concat(fs===undefined?[rpN(R.br)]:[],[rpC("","")]),max:40,pmax:80}])}
 /* 8) الألوان والمقاسات */
 const crv=(id,h,A,th)=>{if(A.length<2||!A.some(x=>x.sold>0))return;const mS=Math.max(1,...A.map(x=>x.sold)),un=A.filter(x=>x.gap>=.04).sort((p,r)=>r.gap-p.gap).slice(0,3),ov=A.filter(x=>x.gap<=-.04).sort((p,r)=>p.gap-r.gap).slice(0,3),nmx=x=>`<bdi data-notr dir="ltr">${E(x.k||"—")}</bdi>`;
  sec(id,h,[un.length?`يُباع أكثر من نصيبه في الرصيد (زِد كميته في الطلب القادم): ${un.map(nmx).join("، ")}.`:"",ov.length?`رصيده أكبر من نصيبه في البيع (قلّل كميته): ${ov.map(nmx).join("، ")}.`:"",!un.length&&!ov.length?"نصيب كل واحد في الرصيد قريب من نصيبه في البيع.":""],"",[{id,head:[[th],["المبيعات",1],[""],["نصيب المبيعات",1],["الرصيد",1],["نصيب الرصيد",1],["الفرق",1],["رصيد المستودع",1]],rows:A.map(x=>[rpC(x.k||"—",nmx(x)),rpN(x.sold,1),rpBar(x.sold,mS),rpP(x.ss),rpZ(x.on),rpP(x.os),rpC(Math.round(x.gap*1000)/10,`<i class="${x.gap>=.04?"srp-z":x.gap<=-.04?"srp-w":""}">${x.gap>0?"+":""}${pct(x.gap)}</i>`),rpZ(x.wh)]),max:20,pmax:40}])};
 if(K!=="g"&&K!=="s"||R.sizes.length<60){crv("sz","منحنى المقاسات",R.sizes,"المقاس");if(R.colors.length<=60)crv("cl","الألوان",R.colors,"اللون")}
 if(one){const sk=R.skus,hasRcS=DATA.hasRc&&!P;sec("sk",fs===undefined?"كل لون ومقاس":"كل لون ومقاس عند الفرع",[],"",[{id:"sk",head:[["اللون"],["المقاس",1],["المبيعات",1],[fs===undefined?"الرصيد":"رصيد الفرع",1],["رصيد المستودع",1]].concat(fs===undefined?[["الفروع",1]]:[],[["التصريف",1],["تغطية (يوم)",1]],R.buy.qty>0?[["المقترح شراؤه",1]]:[]),rows:sk.map(u=>{const x=DATA.k[u.ki];return [rpC(x[1]||"—",`<span data-notr>${E(x[1]||"—")}</span>`),rpC(x[2]||"—",`<span data-notr dir="ltr">${E(x[2]||"—")}</span>`),rpN(u.sold,1),rpZ(u.on),rpZ(u.wh)].concat(fs===undefined?[rpZ(u.on-u.wh)]:[],[rpP(u.thru),rpD(u.cover)],R.buy.qty>0?[rpN(u.sold>0&&days?Math.max(0,Math.ceil(u.sold/days*R.buy.H-Math.max(0,u.on)-1e-9)):0)]:[])}),tot:[rpC("الإجمالي"),rpC("",""),rpN(R.sold,1),rpN(R.on,1),rpN(R.wh)].concat(fs===undefined?[rpN(R.br)]:[],[rpP(R.thru),rpD(R.cover)],R.buy.qty>0?[rpN(R.buy.qty,1)]:[]),max:30,pmax:150}])}
 /* 9) الموردون */
 if(!one&&K!=="v"&&R.vendors.length>1){const mx=Math.max(1,...R.vendors.map(v=>v.sold)),ts=R.vendors.reduce((s,v)=>s+Math.max(0,v.sold),0);sec("vn","الموردون",[`أول مورد ${vnL(R.vendors[0].vi)} بنسبة ${rpB(pct(ts>0?R.vendors[0].sold/ts:null))} من المبيعات.`],"",[{id:"vn",head:[["المورد"],["المبيعات",1],[""],["النصيب",1],["الرصيد",1],["رصيد المستودع",1],["التصريف",1],["تغطية (يوم)",1]],rows:R.vendors.map(v=>[rpC(vnOf(v.vi),vnL(v.vi)),rpN(v.sold,1),rpBar(v.sold,mx),rpP(ts>0?Math.max(0,v.sold)/ts:null),rpZ(v.on),rpZ(v.wh),rpP(thruOf(v.sold,v.on)),rpD(days&&v.sold>0?Math.max(0,v.on)/(v.sold/days):null)]),max:12,pmax:40}])}
 /* 10) صحة الرصيد */
 if(R.hPcs>0){const h=R.hl,hn=h.neg.n,it=[["low","يكفي أقل من "+(UI.ba||30)+" يوماً",h.low,"bad"],["ok","متوازن (حتى خمسة أشهر)",h.ok,"good"],["slow","بطيء (من خمسة أشهر إلى سنة)",h.slow,"warn"],["over","زائد (أكثر من سنة)",h.over,"over"],["dead","بلا مبيعات",h.dead,"dead"]];
  sec("hl","صحة الرصيد",[`${rpB(pct((h.slow.pcs+h.over.pcs+h.dead.pcs)/R.hPcs))} من الرصيد بطيء أو زائد أو بلا مبيعات، و${rpB(pct(h.ok.pcs/R.hPcs))} متوازن.${h.neg.n?` نفد وكان يُباع: ${rpB(fmt(hn))}${one?"":" من الأكواد"}.`:""}`],`<div class="srp-hb">${it.filter(x=>x[2].pcs>0).map(x=>`<i class="${x[0]}" style="flex-grow:${x[2].pcs}" title="${E(x[1]+" · "+fmt(x[2].pcs))}"></i>`).join("")}</div>`,[{id:"hl",head:[["حالة الرصيد"],[one?"ألوان ومقاسات":"الأكواد",1],["القطع",1],["من الرصيد",1]],rows:it.map(x=>[rpC(x[1],`<i class="srp-dt ${x[0]}"></i>${x[1]}`),rpN(x[2].n),rpN(x[2].pcs,1),rpP(x[2].pcs/R.hPcs)]),tot:[rpC("الإجمالي"),rpN(it.reduce((s,x)=>s+x[2].n,0)),rpN(R.hPcs,1),rpC("","")],max:6}])}
 /* 11) نفد وهو يُباع */
 if(R.out.length){const cs=!one;sec("out",fs===undefined?"نفد في فروع وهو يُباع":"نفد عند الفرع وهو يُباع",[`${rpB(fmt(R.out.length))} حالة نفاد${fs===undefined?" (صنف في فرع)":""}، منها ${rpB(fmt(R.out.filter(l=>l.wh>0).length))} للصنف رصيد في المستودع. الكميات التي يكفيها المستودع في «الإجراءات المقترحة».`],"",[cs?{id:"out",head:[["الكود"],["وصف الصنف"],["حالات النفاد",1],["الفروع",1],["مبيعاته هناك",1],["متاح منها بالمستودع",1]],rows:R.outC.map(c=>[rpC(c.code,codeL(c.code)),rpC(nmOf(c.code)||vnOf(c.vi),`<span data-notr>${E(nmOf(c.code)||vnOf(c.vi)||"—")}</span>`),rpN(c.n),rpN(c.nst),rpN(c.sold,1),rpZ(c.wh)]),max:12,pmax:40}:{id:"out",head:[["الفرع"],["اللون"],["المقاس",1],["مبيعاته هناك",1],["رصيد المستودع",1]],rows:R.out.map(l=>{const x=DATA.k[l.ki];return [rpC(DATA.st[l.ti],stL(l.ti)),rpC(x[1]||"—",`<span data-notr>${E(x[1]||"—")}</span>`),rpC(x[2]||"—",`<span data-notr dir="ltr">${E(x[2]||"—")}</span>`),rpN(l.sold,1),rpZ(l.wh)]}),max:12,pmax:30}])}
 /* 12) تفاصيل الإجراءات */
 const rpWn=c=>{const v=whC(c,a),g=whN(c,a);return g<0?rpC(v,`${fmt(v)} <small>(فيه سالب <bdi dir="ltr">${fmt(g)}</bdi>)</small>`):rpZ(v)};const T3=[];if(R.buy.rows.length&&!one)T3.push({id:"buy",cap:"الشراء المقترح",head:[["الكود"],["وصف الصنف"],["رصيد المستودع",1],["الرصيد كله",1],["المبيعات",1],["يكفي (يوم)",1],["المقترح شراؤه",1]],rows:R.buy.rows.slice().sort((p,r)=>r.qty-p.qty).map(r=>[rpC(r.code,codeL(r.code)),rpC(nmOf(r.code)||vnOf(r.vi),`<span data-notr>${E(nmOf(r.code)||vnOf(r.vi)||"—")}</span>`),rpZ(r.wh),rpN(r.on),rpN(r.sold),rpD(r.cover),rpN(r.qty,1)]),max:10,pmax:40});
 if(R.send.codes.length&&!one)T3.push({id:"snd",cap:"الإرسال من المستودع",head:[["الكود"],["وصف الصنف"],["الفروع",1],["القطع",1],["رصيد المستودع",1]],rows:R.send.codes.map(r=>[rpC(r.code,codeL(r.code)),rpC(nmOf(r.code),nmH(r.code)),rpN(r.nst),rpN(r.pcs,1),rpWn(r.code)]),max:10,pmax:40});
 if(R.tr.rows.length&&R.tr.rows.length<=400)T3.push({id:"tr",cap:"التحويل بين الفروع",head:[["من"],["إلى"],["الكود"],["وصف الصنف"],["اللون والمقاس"],["القطع",1],["رصيد المستودع",1]],rows:R.tr.rows.slice().sort((p,r)=>r.n-p.n).map(l=>[rpC(DATA.st[l.src],stL(l.src)),rpC(DATA.st[l.dst],stL(l.dst)),rpC(DATA.k[l.ki][0],codeL(DATA.k[l.ki][0])),rpC(nmOf(DATA.k[l.ki][0]),nmH(DATA.k[l.ki][0])),rpC(DATA.k[l.ki].slice(1,3).join(" "),varL(l.ki)),rpN(l.n,1),rpZ(whK(l.ki))]),max:10,pmax:25});
 if(R.idle.codes.length&&!one)T3.push({id:"idl",cap:"الراكد",head:[["الكود"],["وصف الصنف"],["الفروع",1],["القطع الراكدة",1],["رصيد المستودع",1]],rows:R.idle.codes.map(r=>[rpC(r.code,codeL(r.code)),rpC(nmOf(r.code)||vnOf(r.vi),`<span data-notr>${E(nmOf(r.code)||vnOf(r.vi)||"—")}</span>`),rpN(r.nst),rpN(r.pcs,1),rpZ(whC(r.code,a))]),max:10,pmax:40});
 if(T3.length)sec("ac","تفاصيل الإجراءات",[],"",T3);
 /* 13) المشتريات */
 if(buyOn&&F.buyDays.length)sec("pu","المشتريات",[`صافي المشتريات ${rpQ(F.buy)} في ${rpCt(F.times,RPD)}${F.buyRet?`، منها ${rpB(fmt(F.buyRet))} مرتجع للمورد`:""}.`,!bG.ok?`ملف المشتريات لا يغطي: <b data-notr dir="ltr">${E(bG.miss.slice(0,4).join(" · "))}${bG.miss.length>4?" …":""}</b>، فالمشتريات المعروضة قد تكون ناقصة.`:""],"",[one?{id:"pu",head:[["تاريخ الاستلام"],["الكمية",1]],rows:F.buyDays.map(e=>[rpC(e.d,`<bdi data-notr dir="ltr">${E(e.d)}</bdi>`),rpN(e.q,1)]),tot:[rpC("الإجمالي"),rpN(F.buy,1)],max:12,pmax:40}:{id:"pu",head:[["الكود"],["وصف الصنف"],["الكمية",1],["مرات الشراء",1],["آخر شراء"],["المبيعات",1],["المباع من المشترى",1],["رصيد المستودع",1]],rows:F.buyC.map(c=>{const r=R.codes.find(x=>x.code===c.code),s=r?r.sold:0;return [rpC(c.code,codeL(c.code)),rpC(nmOf(c.code)||vnOf(c.vi),`<span data-notr>${E(nmOf(c.code)||vnOf(c.vi)||"—")}</span>`),rpN(c.q,1),rpN(c.times),rpC(c.last,`<bdi data-notr dir="ltr">${E(c.last||"—")}</bdi>`),rpN(s),c.q>0?rpP(s/c.q):rpC("","—"),rpZ(whC(c.code,a))]}),max:12,pmax:40}]);
 /* 14) بالريال: الفرع والشركة فقط (ملف القيمة بلا أكواد) */
 if((K==="s"||K==="g")&&X&&X.sv){if(VALS===0)setTimeout(()=>valLoad(),0);else if(VALS===2&&VALR.length){const V0=monR(P),st=K==="s"?valSt(a.store):"";if(st!==null){const V=valStats(VALR,Object.assign({from:V0.from,to:V0.to},st?{store:st}:{}));if(V.n){const all=st?valStats(VALR,{from:V0.from,to:V0.to}):V,ri=st?all.stores.findIndex(e=>e.s===st):-1,vl=valLast(),vTo=V0.to>vl?vl:V0.to,sameP=P?V.days[0]<=addDays(P.from,2)&&vl>=P.to:V.days[0]<=addDays(V0.from,5)&&Math.abs((new Date(vl)-new Date(qEnd()))/864e5)<=1;
  sec("sar","المبيعات بالريال",[`صافي ${rpB(fmt(V.total))} ريال ${valTxT(V0.from,vTo)} حتى ${rpB(vTo)}، بمتوسط ${rpB(fmt(V.avg))} ريال في اليوم${ri>=0?`، وترتيبه ${rpB(ri+1+" / "+all.stores.length)} بنصيب ${rpB(pct(all.total>0?V.total/all.total:null))}`:""}.`,sameP&&R.sold>0?`متوسط سعر القطعة ${rpB(fmt(V.total/R.sold))} ريال (تقريبي: الريال ÷ القطع لنفس المدة).`:"","القيمة متاحة بالفرع واليوم فقط، فلا تُحسب لكود بعينه."],"",[{id:"sar",head:[["الشهر"],["ريال",1],["النصيب",1]],rows:V.months.map(m=>[rpC(m,`<bdi data-notr dir="ltr">${m}</bdi>`),rpN(V.byM[m],1),rpP(V.total>0?V.byM[m]/V.total:null)]),tot:[rpC("الإجمالي"),rpN(V.total,1),rpC("","")],max:13}].concat(K==="g"?[{id:"sarb",cap:"كل فرع بالريال",head:[["الفرع"],["ريال",1],["النصيب",1],["متوسط اليوم",1]],rows:V.stores.map(e=>[rpC(e.s,`<bdi data-notr dir="ltr">${E(e.s)}</bdi>`),rpN(e.a,1),rpP(V.total>0?e.a/V.total:null),rpN(e.days?e.a/e.days:0)]),max:40,pmax:60}]:[]))}}}}
 /* 15) الملاحظات */
 const q=META&&META.q?META.q:{};M.notes.push(`الأرصدة من ملف الكميات المرفوع ${rpB(dts(q.at))} حتى نهاية يوم ${rpB(qEnd())}. المبيعات ${P?"من ملفات التاريخ":"من ملف الكميات"}، صافية بعد المرتجع.`);
 if(RR&&cov&&!cov.ok)M.notes.push(`ملفات التاريخ لا تغطي: <b data-notr dir="ltr">${E(cov.mon.concat(cov.days.map(r=>r[0]===r[1]?r[0]:r[0]+" ← "+r[1])).slice(0,5).join(" · "))}${cov.mon.length+cov.days.length>5?" …":""}</b>. ${P?"مبيعات الفترة ناقصة بقدرها.":"الاتجاه الشهري والمرتجع فقط يتأثران بذلك."}`);
 if(!dHas())M.notes.push("لم تُرفع ملفات التاريخ، فلا يظهر الاتجاه الشهري ولا المرتجع.");
 if(fs===undefined&&!bG.any)M.notes.push("لم يُرفع ملف المشتريات، فلا تظهر المشتريات ولا حركة المخزون.");
 if(!P&&datOk&&fs===undefined&&!near(F.sold,R.sold))M.notes.push(`ملفات التاريخ تعطي ${rpQ(F.sold)} وملف الكميات يعطي ${rpB(fmt(R.sold))}. المعتمد في المجاميع ملف الكميات.`);
 if(R.negN)M.notes.push(`رصيد سالب في ${rpCt(R.negN,RPS)} بمجموع ${rpQ(R.neg)}، وهو داخل في الرصيد المعروض كما هو في النظام.`);
 if(R.send.codes.some(c=>whN(c.code,a)<0))M.notes.push("رصيد المستودع للكود صافٍ بعد المقاسات السالبة في النظام، فقد يظهر المُرسل أكبر منه؛ الإرسال يُحسب لكل لون ومقاس على حدة.");M.notes.push("لا تتوفر في الملفات تكلفة الصنف ولا قيمته بالريال لكل كود، فالتقرير بعدد القطع.");
 M.defs=[["نسبة التصريف","المباع ÷ (المباع + الرصيد الحالي). كلما اقتربت من 100% كان الصنف قد بيع كله تقريباً."],["تغطية المخزون","الرصيد الحالي ÷ متوسط البيع اليومي: كم يوماً يكفي الرصيد لو استمر البيع بنفس المعدل."],["معدل الدوران","مبيعات سنة بنفس معدل البيع ÷ الرصيد الحالي. تقريبي لأن متوسط الرصيد عبر الشهور غير محفوظ. فوق 6 سريع، من 2 إلى 6 متوسط، أقل من 2 بطيء."],["توفر الأصناف","عدد الأصناف (لون ومقاس في فرع) التي بِيعت ولها رصيد الآن ÷ كل الأصناف التي بِيعت. الفئة الأولى أدق لأنها بلا الأصناف القليلة البيع."],["الراكد",`رصيد فرع (${rpB(fmt(CFG.stale))} أو أكثر) لم يُبع منه شيء ${perW}، بلا ما استُلم حديثاً.`],["حالة الفرع","نفد: لا رصيد وهو يبيع. ناقص: يكفي أقل من 14 يوماً. بطيء: أكثر من خمسة أشهر. زائد: أكثر من سنة."]];
 return M;
}
const rpTbl=(T,pr)=>{const open=!pr&&UI.rx&&UI.rx[T.id],mx=pr?T.pmax||T.max||40:open?600:T.max||15,L=T.rows.slice(0,mx),cell=(c,i,tg)=>{const h=T.head[i]||[""];return `<${tg}${h[1]?' class="n"':h[0]===""?' class="srp-bc"':""}>${c.h}</${tg}>`};
 return `${T.cap?`<h4>${T.cap}</h4>`:""}<div class="tw"><table class="srp-t"><thead><tr>${T.head.map(h=>`<th${h[1]?' class="n"':""}>${h[0]}</th>`).join("")}</tr></thead><tbody>${L.map((r,i)=>`<tr${T.me===i?' class="fo"':""}>${r.map((c,j)=>cell(c,j,"td")).join("")}</tr>`).join("")}</tbody>${T.tot?`<tfoot><tr>${T.tot.map((c,j)=>cell(c,j,"td")).join("")}</tr></tfoot>`:""}</table></div>${T.rows.length>L.length||open?(pr?`<p class="srp-more">معروض أعلى <b data-notr>${fmt(L.length)}</b> من <b data-notr>${fmt(T.rows.length)}</b>. القائمة كاملة في ملف الإكسل.</p>`:`<button class="bt s" type="button" data-sk="rpmore" data-v="${T.id}">${open?"عرض أقل":`عرض الكل (<b data-notr>${fmt(T.rows.length)}</b>)`}</button>`):""}`};
const RPP=[["عاجل","bad"],["مهم","warn"],["متابعة",""]];
function rpHtml(M,pr){
 let n=0;const kc=k=>k.c,xt=x=>x.t;const H=(h,id)=>`<h3${id?` id="srp-${id}"`:""}><i data-notr>${++n}</i>${h}</h3>`,box=(id,h,inner,c)=>`<section class="srp-s${c?" "+c:""}">${H(h,id)}${inner}</section>`,list=A=>A.length?`<ul class="srp-rd">${A.map(t=>`<li>${t}</li>`).join("")}</ul>`:"";
 const o=[];o.push(box("sum","الملخص التنفيذي",`<ul class="srp-ld">${M.lead.map(x=>`<li class="${x[0]}">${x[1]}</li>`).join("")}</ul>`));
 o.push(box("kpi","المؤشرات الرئيسية",`<div class="srp-k${M.kpi.length%4===0?"":M.kpi.length%5===0?" k5":M.kpi.length%3===0?" k3":""}">${M.kpi.map(k=>`<div class="${kc(k)}"><span>${k.l}</span><b data-notr dir="ltr">${E(k.v)}</b>${k.s?`<small>${k.s}</small>`:""}</div>`).join("")}</div>`));
 o.push(box("act","الإجراءات المقترحة",M.acts.length?`<div class="tw"><table class="srp-t ac"><thead><tr><th>الأولوية</th><th>الإجراء</th><th class="n">القطع</th><th>السبب</th></tr></thead><tbody>${M.acts.map(x=>`<tr><td><span class="stk-vd s ${RPP[x.p][1]}">${RPP[x.p][0]}</span></td><td><b>${xt(x)}</b></td><td class="n">${typeof x.q==="number"?fmt(x.q):x.q}</td><td>${x.w}</td></tr>`).join("")}</tbody></table></div>`:`<ul class="srp-rd"><li>لا إجراء مطلوب الآن: الأرصدة تغطي البيع ولا راكد.</li></ul>`));
 M.secs.forEach(s=>o.push(box(s.id,s.h,list(s.read)+s.body+s.tb.map(t=>rpTbl(t,pr)).join(""))));
 o.push(box("def","مصادر البيانات والتعريفات",list(M.notes)+`<dl class="srp-df">${M.defs.map(d=>`<div><dt>${d[0]}</dt><dd>${d[1]}</dd></div>`).join("")}</dl>`,"last"));
 const toc=pr?"":`<nav class="srp-toc" aria-label="أقسام التقرير">${[["sum","الملخص"],["kpi","المؤشرات"],["act","الإجراءات"]].concat(M.secs.map(s=>[s.id,s.h]),[["def","التعريفات"]]).map(x=>`<a href="#srp-${x[0]}" data-sk="rpgo" data-v="${x[0]}">${x[1]}</a>`).join("")}</nav>`;
 const hd=`<header class="srp-h"><div class="t"><small>${M.label}</small><h2>${M.ttl}</h2>${M.sub.length?`<p>${M.sub.join(" · ")}</p>`:""}</div><div class="m">${M.badge?`<span class="stk-vd ${M.badge[1]}">${M.badge[0]}</span>`:""}<span>${M.per}</span><span>تاريخ التقرير ${rpB(today())}</span></div></header>`;
 return `<article class="srp${pr?" pr":""}">${hd}${toc}${o.join("")}</article>`;
}
// كل أقسام التقرير في ملف واحد (للإكسل)
function rpRows(M){
 const tx=s=>String(s).replace(/<[^>]*>/g,"").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'"),out=[],ti=h=>{out.push([]);out.push([h])};
 ti("الملخص التنفيذي");M.lead.forEach(x=>out.push([tx(x[1])]));ti("المؤشرات الرئيسية");M.kpi.forEach(k=>out.push([tx(k.l),k.v,tx(k.s)]));ti("الإجراءات المقترحة");out.push(["الأولوية","الإجراء","القطع","السبب"]);M.acts.forEach(x=>out.push([RPP[x.p][0],tx(x.t),x.q,tx(x.w)]));
 M.secs.forEach(s=>{ti(s.h);s.read.forEach(t=>out.push([tx(t)]));s.tb.forEach(t=>{if(t.cap)out.push([t.cap]);const ix=t.head.map((h,i)=>h[0]?i:-1).filter(i=>i>=0);out.push(ix.map(i=>t.head[i][0]));t.rows.concat(t.tot?[t.tot]:[]).forEach(r=>out.push(ix.map(i=>r[i]?r[i].v:"")))})});
 ti("مصادر البيانات والتعريفات");M.notes.forEach(t=>out.push([tx(t)]));M.defs.forEach(d=>out.push([d[0],tx(d[1])]));return out;
}
function rpScreen(M,a){
 LASTX={name:"تقرير-"+String(M.plain||"").replace(/\s+/g,"-"),head:[M.label,M.plain,"تاسومة",today()],rows:()=>rpRows(M),rep:1};
 return `<div class="srp-act"><button class="stk-ai-rb" type="button" data-sk="rprn">🖨 طباعة أو حفظ PDF</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button>${a.code?`<button class="bt" type="button" data-sk="goitem">🔍 جدول الصنف في كل الفروع</button>${dHas()?`<button class="bt" type="button" data-sk="gosales">📅 مبيعاته يوماً بيوم</button>`:""}`:""}${a.code&&a.store?`<button class="bt" type="button" data-sk="pick" data-k="store" data-v="">كل الفروع لهذا الصنف</button>`:""}${a.pre&&!a.code?`<button class="bt" type="button" data-sk="pick" data-k="pre" data-v="">✕ بلا شرط البداية</button>`:""}</div>${rpHtml(M,false)}`;
}
/* (v334، طلب محمد: «أبسط شكل يوصل أكثر المعلومات») بطاقة الكود: 4 أرقام، أفضل فرع، القرار، ثم أين عنده / ليس عنده / ينقصه / المقاسات. التقرير الطويل بضغطة */
const sqVar=(ki,one)=>{const x=DATA.k[ki];return E((one?[x[2]||x[1]]:[x[1],x[2]]).filter(Boolean).join(" · ")||"—")};
// ترتيب المقاسات: الحروف من الأصغر للأكبر، وغيرها كما هو
const SQZ=["XXS","XS","S","M","L","XL","2XL","XXL","3XL","XXXL","4XL","5XL","6XL"],sqZ=(p,r)=>{const x=DATA.k[p.ki],y=DATA.k[r.ki],i=SQZ.indexOf(String(x[2]).toUpperCase()),j=SQZ.indexOf(String(y[2]).toUpperCase());return x[1]===y[1]&&i>=0&&j>=0?i-j:0};
const sqN=(v,l,c,s)=>`<div class="${c||""}"><span>${l}</span><b data-notr dir="ltr">${E(v)}</b>${s?`<small>${s}</small>`:""}</div>`;
const sqB=v=>`<b data-notr dir="ltr">${E(v)}</b>`;
const sqActs=(g,t,b,st,set,sx)=>{const sxH=sx>0?`<span class="sqa-dx"><span>🔄 حوّل من فرع عنده فائض</span>${sqB(fmt(sx))}</span>`:"";if(set){const p=(n,l,c)=>n>0?`<span class="sqa-dx${c||""}"><span>${l}</span>${sqB(fmt(n))}</span>`:"",h=p(g,"📦 أرسل من المستودع")+p(t,"🔄 حوّل من فرع لا يبيعه")+sxH+p(b,"🛒 لا مصدر له: يحتاج شراء"," sqar");return `<div class="sqa-do"><i>القرار</i>${h||`<span class="sqa-ok">لا نقص يحتاج إجراءً الآن</span>`}</div>`}const o=[];if(g>0)o.push(`<button type="button" data-sk="sqgo" data-v="need" data-s="${E(st||"")}"><span>📦 أرسل من المستودع</span>${sqB(fmt(g))}</button>`);if(t>0)o.push(`<button type="button" data-sk="sqgo" data-v="tr" data-s="${E(st||"")}"><span>🔄 حوّل من فرع لا يبيعه</span>${sqB(fmt(t))}</button>`);if(sxH)o.push(sxH);if(b>0)o.push(`<button type="button" class="sqar" data-sk="sqgo" data-v="buy"><span>🛒 لا مصدر له: يحتاج شراء</span>${sqB(fmt(b))}</button>`);
 return `<div class="sqa-do"><i>القرار</i>${o.length?o.join(""):`<span class="sqa-ok">لا نقص يحتاج إجراءً الآن</span>`}</div>`};
// من أين يُغطّى النقص: المستودع / فرع / شراء
const sqSrc=s=>{const by=new Map(),o=[];s.miss.forEach(e=>e.tr.concat(e.sx||[]).forEach(x=>by.set(x[0],(by.get(x[0])||0)+x[1])));if(s.give>0)o.push(`<em class="sqag"><u>المستودع</u> ${sqB(fmt(s.give))}</em>`);const bl=[...by].sort((p,r)=>r[1]-p[1]),cut=bl.length>3?2:3;bl.slice(0,cut).forEach(x=>o.push(`<em class="sqat"><u>من</u> ${sn(x[0])} ${sqB(fmt(x[1]))}</em>`));if(bl.length>cut)o.push(`<em class="sqat"><u>من فروع أخرى</u> ${sqB(fmt(bl.slice(cut).reduce((t,x)=>t+x[1],0)))}</em>`);if(s.buy>0)o.push(`<em class="sqar"><u>شراء</u> ${sqB(fmt(s.buy))}</em>`);return o.join("")};
function sqRow(s,k,R,one){
 const mz=s.miss.length>6?`${sqB(fmt(s.miss.length))} <small>${one?"مقاس":"لون ومقاس"}</small>`:s.miss.map(e=>`<bdi data-notr dir="ltr">${sqVar(e.ki,one)}</bdi>`).join(""),dot=s.st==="ok"?"sqag":s.st==="low"?"sqaw":s.st==="out"?"sqar":"sqax";
 return `<button type="button" class="sqa-r" data-sk="pick" data-k="store" data-v="${E(DATA.st[s.ti])}"><i class="${dot}"></i><span class="sqanm">${sn(s.ti)}${R.top&&R.top.ti===s.ti?` <span class="sqa-tp">🏆 أفضل فرع</span>`:""}${s.way>0?` <small>في الطريق ${sqB(fmt(s.way))}</small>`:""}</span><span class="sqann"><small>باع</small>${sqB(fmt(s.sold))}</span><span class="sqann${s.on<=0?" z":""}"><small>عنده</small>${sqB(fmt(s.on))}</span>${k!=="has"&&s.miss.length?`<span class="sqasr"><small>ينقصه</small>${mz}${sqSrc(s)}</span>`:""}</button>`;
}
const sqList=(L,k,R,one,id)=>{if(!L.length)return "";const open=UI.sqx===id,sh=open?L:L.slice(0,8);return `<div class="sqa-l">${sh.map(s=>sqRow(s,k,R,one)).join("")}</div>${L.length>8?`<button class="bt s sqa-all" type="button" data-sk="sqx" data-v="${id}">${open?"عرض أقل":`عرض الكل (${fmt(L.length)})`}</button>`:""}`};
// (v347) ما لا مصدر له: من فرع يبقى عنده بعد التحويل ما يكفيه ضعف أيام التغطية. يغيّر R: e.sx و s.sx و R.sx، ويقلّل «شراء»
export function addSurplus(D,C,R,o){
 if(!R)return R;R.sx=0;o=o||{};const wh=D.sti.get(C.wh),ex=exSet(C,D),P=o.period?soldMap(D,o.period.from,o.period.to):null,dys=daysOf(o),cov=covOf(C),keep=Math.max(0,N(C.keep));
 const used=new Map(),need=new Map(),PU=new Map();R.rows.forEach(s=>{s.sx=0;s.miss.forEach(e=>{e.sx=[];e.tr.forEach(x=>{const k=e.ki*1000+x[0];used.set(k,(used.get(k)||0)+x[1]);const pk=x[0]*1000+s.ti;PU.set(pk,(PU.get(pk)||0)+1)});if(s.br&&e.buy>0&&!(ENV.nd&&ENV.nd.has(s.ti))){let L=need.get(e.ki);if(!L){L=[];need.set(e.ki,L)}L.push({s,e})}})});
 need.forEach((L,ki)=>{const a=D.q[ki];if(!a)return;const G=new Map();
  for(let j=0;j<a.length;j+=4){const ti=a[j];if(ti===wh||ex.has(ti))continue;const g=G.get(ti)||{ti,on:0,sold:0,mn:0};g.on+=a[j+1];g.sold+=soldOf(P,ki,ti,a[j+2]);g.mn=Math.max(g.mn,minOf(C,D,ki,a[j+3]));G.set(ti,g)}
  const don=[];G.forEach(g=>{const on=Math.min(g.on,g.on+way(ki,g.ti))-(used.get(ki*1000+g.ti)||0);let k=Math.max(keep,g.mn);if(g.sold>0)k=dys>0&&cov>0?Math.max(k,Math.ceil(g.sold/dys*cov*2)):k*2;g.free=on-k;if(g.free>0)don.push(g)});if(!don.length)return;
  L.sort((p,r)=>r.e.sold-p.e.sold);
  for(const x of L){don.sort((p,r)=>(PU.get(r.ti*1000+x.s.ti)||0)-(PU.get(p.ti*1000+x.s.ti)||0)||r.free-p.free||p.sold-r.sold);for(const g of don){if(x.e.buy<=0)break;if(g.free<=0||g.ti===x.s.ti)continue;const n=Math.min(g.free,x.e.buy);g.free-=n;x.e.buy-=n;x.e.sx.push([g.ti,n]);x.s.sx+=n;x.s.buy-=n;R.sx+=n;R.buy-=n;const pk=g.ti*1000+x.s.ti;PU.set(pk,(PU.get(pk)||0)+1)}}});
 return R}
// تحويلات البطاقة مجمّعة «من ← إلى»
export function cardMoves(R){const M=new Map();R.rows.forEach(s=>s.miss.forEach(e=>[[e.tr,0],[e.sx||[],1]].forEach(g=>g[0].forEach(x=>{const k=x[0]*1000+s.ti;let m=M.get(k);if(!m){m={src:x[0],dst:s.ti,n:0,sx:0,v:[]};M.set(k,m)}m.n+=x[1];if(g[1])m.sx+=x[1];const v=m.v.find(y=>y[0]===e.ki);if(v)v[1]+=x[1];else m.v.push([e.ki,x[1]])}))));return [...M.values()].sort((p,r)=>r.n-p.n||p.dst-r.dst||p.src-r.src)}
// أعلى الفروع بيعاً وأقلها (من الفروع التي باعت أو عندها رصيد، بلا تكرار)
export function topLow(R,n){const top=R.rows.filter(s=>s.sold>0).slice(0,n),low=R.rows.filter(s=>s.br&&(s.on>0||s.sold>0)&&top.indexOf(s)<0).sort((p,r)=>p.sold-r.sold||r.on-p.on).slice(0,n);return {top,low}}
export const sellNeed=(R,d)=>R.rows.filter(s=>s.br&&s.sold>0&&s.miss.length).sort((p,r)=>(d===2?p.need-r.need:r.need-p.need)||r.sold-p.sold);// (v346)
// (v347) المستودع: كم فيه من كل مقاس، وما نفد منه
function sqWh(R,one){const V=R.vars,ok=V.filter(v=>v.wh>0),no=V.filter(v=>v.wh<=0&&(v.sold>0||v.br>0)),ch=(L,c,t)=>L.slice(0,14).map(v=>`<em class="${c}"><bdi data-notr dir="ltr">${sqVar(v.ki,one)}${t(v)}</bdi></em>`).join("")+(L.length>14?`<em>+${sqB(fmt(L.length-14))}</em>`:"");
 return `<h4 class="sqa-t">في المستودع ${sqB(fmt(R.wh))} <small>${ok.length?`متوفر منه ${sqB(fmt(ok.length))} من أصل ${sqB(fmt(ok.length+no.length))} ${one?"مقاس":"لون ومقاس"}`:"لا يوجد منه شيء"}</small></h4>${V.length?`<div class="sqasr sqa-w">${ch(ok,"sqag",v=>": <b>"+fmt(v.wh)+"</b>")}</div>${no.length?`<div class="sqasr sqa-w"><small>${ok.length?"نفد من المستودع":"الناقص فيه"}</small>${ch(no,"sqar",()=>"")}</div>`:""}`:""}`}
function sqTL(R){const T=topLow(R,5),row=(s,i)=>`<button type="button" class="sqa-b" data-sk="pick" data-k="store" data-v="${E(DATA.st[s.ti])}"><i data-notr>${i+1}</i><span>${sn(s.ti)}</span><b data-notr dir="ltr">${fmt(s.sold)}</b><b data-notr dir="ltr"${s.on<=0?' class="z"':""}>${fmt(s.on)}</b></button>`,box=(h,L,c)=>L.length?`<div><h4 class="sqa-t ${c}">${h}</h4><div class="sqa-b sqa-bh"><i></i><span></span><small>باع</small><small>عنده</small></div><div class="sqa-l">${L.map(row).join("")}</div></div>`:"";
 return T.top.length||T.low.length?`<div class="sqa-2">${box("🏆 أعلى الفروع بيعاً",T.top,"")}${box("أقل الفروع بيعاً",T.low,"sqar")}</div>`:""}
function sqMv(R,one,set){const L=cardMoves(R),t=L.reduce((x,m)=>x+m.n,0),em0=R.wh<=0;
 if(!L.length)return em0&&R.buy>0?`<h4 class="sqa-t sqar">المستودع ليس فيه منه</h4>${sqEm(`لا يوجد فرع عنده فائض يُحوَّل منه. يحتاج شراء ${sqB(fmt(R.buy))}`)}`:"";
 const open=UI.sqx==="mv",sh=open?L:L.slice(0,6),vl=ki=>set?DATA.k[ki].filter((x,i)=>i<3&&x).join(" · "):"";
 return `<div><h4 class="sqa-t${em0?" sqar":""}">${em0?"المستودع ليس فيه منه، وهذه تحويلات مقترحة من الفروع":"تحويلات مقترحة بين الفروع"} (${sqB(fmt(t))})</h4><div class="sqa-l sqa-ml">${sh.map(m=>`<div class="sqa-m"><span class="sqanm"><small>من</small> ${sn(m.src)} <small>إلى</small> ${sn(m.dst)}</span>${sqB(fmt(m.n))}<span class="sqasr">${m.v.slice(0,6).map(v=>`<em><bdi data-notr dir="ltr">${set?E(vl(v[0])):sqVar(v[0],one)} × <b>${fmt(v[1])}</b></bdi></em>`).join("")}${m.v.length>6?`<em>+${sqB(fmt(m.v.length-6))}</em>`:""}${m.sx?`<em class="sqat">من فرع عنده فائض</em>`:""}</span></div>`).join("")}</div>${L.length>6?`<button class="bt s sqa-all" type="button" data-sk="sqx" data-v="mv">${open?"عرض أقل":`عرض الكل (${fmt(L.length)})`}</button>`:""}<p class="stk-src">«فرع عنده فائض» يبقى عنده بعد التحويل ما يكفيه ${sqB(fmt(covOf(CFG)*2))} يوماً.${R.buy>0?` وبعد التحويل يحتاج شراء ${sqB(fmt(R.buy))}.`:""}</p></div>`}
const sqEm=t=>`<p class="sqa-em">${t}</p>`;
const sqSum=L=>L.length?{need:L.reduce((t,e)=>t+e.need,0),give:L.reduce((t,e)=>t+e.give,0),buy:L.reduce((t,e)=>t+e.buy,0),tr:L.reduce((t,e)=>t.concat(e.tr,e.sx||[]),[])}:undefined;
function ansCard(a,P,K){
 const set=!a.code,R=codeWhere(DATA,CFG,set?a.nm.codes:a.code,{cl:a.cl,z:a.z,zs:set?a.zs:null,cls:set?a.cls:null,vendor:set?a.vendor:"",period:P,isBranch:isBr});
 if(!R){LASTX=null;if(set)return em("لا يوجد صنف بهذه الشروط في ملف الكميات.");return em(DATA.code.get(a.code)?"لا يوجد هذا اللون أو المقاس لهذا الكود.":`الكود <b data-notr dir="ltr">${E(a.code)}</b> غير موجود في ملف الكميات.`)}
 addSurplus(DATA,CFG,R,{period:P});R.vars.sort(sqZ);R.rows.forEach(s=>s.miss.sort(sqZ));
 if(set){const m=new Map();R.vars.forEach(v=>{const c=DATA.k[v.ki][0],e=m.get(c);if(e){e.wh+=v.wh;e.br+=v.br;e.sold+=v.sold;e.ks.push(v.ki)}else m.set(c,Object.assign({ks:[v.ki]},v))});R.vars=[...m.values()].sort((p,r)=>r.sold-p.sold);R.rows.forEach(s=>{R.vars.forEach(v=>{const b={on:0,sold:0};v.ks.forEach(ki=>{const x=s.vars.get(ki);if(x){b.on+=x.on;b.sold+=x.sold}});s.vars.set("c"+v.ki,b)})})}
 const lab=v=>set?`${codeL(DATA.k[v.ki][0])} <small data-notr>${E(nmOf(DATA.k[v.ki][0]))}</small>`:`<bdi data-notr>${sqVar(v.ki,one)}</bdi>`;
 const one=!set&&new Set(R.ids.map(k=>DATA.k[k][1])).size<2,x0=DATA.k[R.ids[0]],per=P?`<span data-notr dir="ltr">${E(P.from)} ← ${E(P.to)}</span>`:"من أول السنة",ti=a.store?DATA.sti.get(a.store):undefined,me=ti!==undefined?R.rows.find(s=>s.ti===ti)||null:null,whMe=ti!==undefined&&DATA.st[ti]===CFG.wh;
 const sub=set?[a.cn].concat(a.zs||[]).filter(Boolean).join(" · "):[a.cl,a.z].filter(Boolean).join(" · "),ds=set?[...new Set(R.ids.map(k=>DATA.k[k][0]))].slice(0,12).join(" · "):[nmOf(a.code),x0[3]>=0?DATA.vn[x0[3]]:""].filter(Boolean).join(" · "),tt=set?a.nm.w:a.code;
 const ttl=`<header class="sqa-h"><div><h3><bdi data-notr${set?"":` dir="ltr"`}>${E(tt)}</bdi>${sub?` <small data-notr>${E(sub)}</small>`:""}</h3>${!set?(nmOf(a.code)?`<p class="sqa-ds" data-notr>${E(nmOf(a.code))}</p>`:`<p class="sqa-ds no">وصف الصنف غير مرفوع</p>`)+(x0[3]>=0?`<p data-notr>${E(DATA.vn[x0[3]])}</p>`:""):ds?`<p data-notr>${E(ds)}</p>`:""}</div><span class="sqa-per">${per}</span></header>`,
  whH=set?"":sqWh(R,one);
 const stN={ok:"عنده ما يكفي",low:"ينقصه مقاسات",out:"نفد وكان يبيعه",never:"ليس عنده ولم يبعه"};
 LASTX={name:"صنف-"+tt,head:["الفرع","الرصيد","المبيعات","الحالة","ينقصه","قطع ناقصة","من المستودع","من فروع","يحتاج شراء"],rows:()=>[[CFG.wh,R.wh,0,"المستودع","",0,0,0,0]].concat(R.rows.map(s=>[DATA.st[s.ti],s.on,s.sold,s.br?stN[s.st]:"",s.miss.map(e=>[set?DATA.k[e.ki][0]:"",DATA.k[e.ki][1],DATA.k[e.ki][2]].filter(Boolean).join(" ")).join(" + "),s.need,s.give,s.tr+(s.sx||0),s.buy])),prn:{ttl:(set?"":"الكود ")+tt+" في كل الفروع",sub:ds}};
 const foot=`<div class="sqa-f"><button class="bt s" type="button" data-sk="sqrep">📄 التقرير الكامل</button><button class="bt s" type="button" data-sk="prn">🖨 طباعة</button><button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button></div>`;
 if(ti!==undefined&&!whMe){// الكود في فرع واحد
  const s=me||{ti,on:0,sold:0,miss:[],vars:new Map(),give:0,tr:0,buy:0,rank:0,way:0,br:false},V=R.vars.map(v=>Object.assign({b:s.vars.get(set?"c"+v.ki:v.ki)||{on:0,sold:0},m:set?sqSum(s.miss.filter(e=>v.ks.indexOf(e.ki)>=0)):s.miss.find(e=>e.ki===v.ki)},v)).filter(v=>v.b.on||v.b.sold||v.wh),oth=R.has.filter(x=>x.ti!==ti);
  LASTX={name:"صنف-"+tt+"-"+cd(a.store),head:(set?["الكود"]:["اللون","المقاس"]).concat(["رصيد الفرع","مبيعات الفرع","رصيد المستودع","قطع ناقصة"]),rows:()=>V.map(v=>(set?[DATA.k[v.ki][0]]:[DATA.k[v.ki][1],DATA.k[v.ki][2]]).concat([v.b.on,v.b.sold,v.wh,v.m?v.m.need:0])),prn:{ttl:(set?"":"الكود ")+tt,sub:a.store}};
  return `<section class="sqa">${ttl}<div class="sqa-br"><button class="bt s" type="button" data-sk="pick" data-k="store" data-v="">‹ كل الفروع</button><b>${sn(ti)}</b></div>
  <div class="sqa-n">${sqN(fmt(s.on),"عند الفرع",s.on<=0?"bad":"")}${sqN(fmt(s.sold),"باع الفرع","",s.rank?`ترتيبه ${sqB(s.rank+" / "+R.nSell)}`:"")}${sqN(fmt(R.wh),"في المستودع",R.wh<=0?"bad":"")}${sqN(fmt(R.br-s.on),"في باقي الفروع")}</div>
  ${s.br?sqActs(s.give,s.tr,s.buy,a.store,set,s.sx):""}
  ${whH}
  ${V.length?`<div><div class="sqa-vh"><span>${set?"الكود":one?"المقاس":"اللون والمقاس"}</span><span>باع</span><span>عنده</span><span>المستودع</span></div><div class="sqa-l">${V.map(v=>`<div class="sqa-v"><span class="sqanm">${lab(v)}</span>${[v.b.sold,v.b.on,v.wh].map((n,i)=>`<b data-notr dir="ltr"${i&&n<=0?' class="z"':""}>${fmt(n)}</b>`).join("")}${v.m?`<span class="sqasr"><small>ينقصه ${sqB(fmt(v.m.need))}</small>${sqSrc({miss:[v.m],give:v.m.give,buy:v.m.buy})}</span>`:""}</div>`).join("")}</div></div>`:sqEm("لا رصيد ولا مبيعات لهذا الصنف في هذا الفرع.")}
  ${oth.length?`<h4 class="sqa-t">عند فروع أخرى</h4>${sqList(oth,"has",R,one,"oth")}`:""}${foot}</section>`}
 const none=R.out.length+R.never.length,cnt={has:R.has.length,none,low:R.low.length,var:R.vars.length},tab=cnt[UI.sq]!==undefined?UI.sq:K==="n"&&!a.sn?(R.low.length?"low":none?"none":"has"):"has";
 const tb=(k,l,c)=>`<button type="button" class="${c}${tab===k?" on":""}" data-sk="sqt" data-v="${k}" aria-pressed="${tab===k}"><b data-notr dir="ltr">${fmt(cnt[k])}</b><span>${l}</span></button>`;
 let bd="",snH="";if(a.sn){const L=sellNeed(R,a.sn);snH=L.length?`<h4 class="sqa-t sqar">فروع تبيعه وتحتاجه (${sqB(fmt(L.length))})</h4>${sqList(L,"low",R,one,"sn")}`:sqEm("لا يوجد فرع يبيع هذا الصنف ويحتاجه الآن.")}
 if(tab==="has")bd=R.has.length?sqList(R.has,"has",R,one,"has"):sqEm("لا يوجد فرع عنده رصيد من هذا الصنف.");
 else if(tab==="low")bd=R.low.length?sqList(R.low,"low",R,one,"low"):sqEm("لا يوجد فرع تنقصه مقاسات من هذا الصنف.");
 else if(tab==="none")bd=none?(R.out.length?`<h4 class="sqa-t sqar">نفد عندها وهي تبيعه (${sqB(fmt(R.out.length))})</h4>${sqList(R.out,"none",R,one,"out")}`:"")+(R.never.length?`<h4 class="sqa-t">ليس عندها ولم تبعه (${sqB(fmt(R.never.length))})</h4>${sqList(R.never,"none",R,one,"nev")}`:""):sqEm("كل الفروع عندها من هذا الصنف.");
 else bd=`<div><div class="sqa-vh"><span>${set?"الكود":one?"المقاس":"اللون والمقاس"}</span><span>باع</span><span>الفروع</span><span>المستودع</span></div><div class="sqa-l">${R.vars.map(v=>`<div class="sqa-v"><span class="sqanm">${lab(v)}</span>${[v.sold,v.br,v.wh].map((n,i)=>`<b data-notr dir="ltr"${i&&n<=0?' class="z"':""}>${fmt(n)}</b>`).join("")}</div>`).join("")}</div></div>`;
 return `<section class="sqa">${ttl}
 <div class="sqa-n">${sqN(fmt(R.sold),"باع","sqak")}${sqN(fmt(R.wh),"في المستودع",R.wh<=0?"bad":"")}${sqN(fmt(R.br),"في الفروع")}${sqN(R.cover==null?"—":R.cover>=999?"999+":fmt(R.cover),"يكفي (يوم)",R.cover!=null&&R.cover<30?"bad":"")}</div>
 ${sqActs(R.give,R.tr,R.buy,"",set,R.sx)}
 ${snH}
 <div class="sqa-tabs" id="sqa-tabs">${tb("has","فرع عنده","sqag")}${tb("none","فرع ليس عنده","sqar")}${tb("low","فرع ينقصه مقاسات","sqaw")}${tb("var",set?"كود":one?"مقاس":"لون ومقاس","")}</div>${bd}
 ${sqTL(R)}
 ${whH}
 ${sqMv(R,one,set)}${foot}</section>`;
}
// الأجوبة غير الكود: الأرقام الرئيسية والخلاصة، والتقرير الكامل بضغطة
function rpShort(M,a){
 const full=rpScreen(M,a);if(UI.full)return `<div class="sqa-f top"><button class="bt s" type="button" data-sk="sqrep">‹ العرض المختصر</button></div>${full}`;
 return `<section class="sqa"><header class="sqa-h"><div><h3>${M.ttl}</h3>${M.sub.length?`<p>${M.sub.join(" · ")}</p>`:""}</div><span class="sqa-per">${M.per}</span></header>
 <div class="sqa-n">${M.kpi.slice(0,8).map(k=>sqN(k.v,k.l,"",k.s)).join("")}</div><ul class="sqa-ld">${M.lead.slice(0,8).map(x=>`<li>${x[1]}</li>`).join("")}</ul>
 ${["cd","br","out"].map(id=>{const x=M.secs.find(y=>y.id===id),t=x&&x.tb[0];return !t||(id==="br"&&a.store)||(id==="out"&&!a.store)?"":`<div class="sqa-tb"><h4 class="sqa-t">${x.h}</h4>${x.read.length?`<p class="stk-src">${x.read.join(" ")}</p>`:""}${rpTbl(Object.assign({},t,{max:6,tot:null}),false)}</div>`}).join("")}
 <div class="sqa-f"><button class="bt s" type="button" data-sk="sqrep">📄 التقرير الكامل</button><button class="bt s" type="button" data-sk="rprn">🖨 طباعة</button><button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button></div></section>`;
}
function ansVGroup(a,P){
 const RV=rankBy(DATA,CFG,{by:"vendor",store:a.store,period:P});if(!RV){LASTX=null;return em("لا بيانات بهذه الشروط.")}
 const set=new Set(a.vgrp.map(v=>DATA.vn.indexOf(v)).filter(i=>i>=0)),rows=RV.rows.filter(r=>set.has(r.k));let sold=0,on=0;rows.forEach(r=>{sold+=r.sold;on+=r.on});
 LASTX={name:"موردون",head:["المورد","المبيعات","الرصيد"],rows:()=>rows.map(r=>[DATA.vn[r.k],r.sold,r.on])};
 const T=[tile(fmt(sold),"قطعة باعوها (الصافي)","k"),tile(fmt(on),a.store?"قطعة عند الفرع":"قطعة رصيد (المستودع والفروع)","k"),tile(pct(RV.sold>0?sold/RV.sold:null),"نصيبهم من كل المبيعات"),tile(fmt(rows.length),"مورد")];
 return `<div class="stk-ttl"><h3>الموردون معاً</h3>${ctxL(a)}</div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-rep">جمعتُ الموردين الذين تشبه أسماؤهم ما كتبت. اضغط اسم مورد لتراه وحده.</div>
 <div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th>المورد</th><th class="n">المبيعات</th><th class="n">الرصيد</th><th class="n">النصيب</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${vnL(r.k)}</td><td class="n"><b>${fmt(r.sold)}</b></td><td class="n">${fmt(r.on)}</td><td class="n">${pct(sold>0?r.sold/sold:null)}</td></tr>`).join("")}</tbody></table></div></div>`;
}
function ansVendor(a,P){
 const R=vendorCard(DATA,CFG,a.vendor,{store:a.store,period:P});if(!R){LASTX=null;return em("هذا المورد غير موجود في ملف الكميات.")}
 LASTX={name:"مورد",head:["الكود","المبيعات","الرصيد","رصيد المستودع"],rows:()=>R.codes.map(c=>[c.code,c.sold,c.on,c.wh])};
 const T=[tile(fmt(R.sold),"قطعة باعها (الصافي)","k"),tile(fmt(R.on),a.store?"قطعة عند الفرع":"قطعة رصيد (المستودع والفروع)","k")];
 if(!a.store)T.push(tile(fmt(R.wh),"قطعة في المستودع"),tile(fmt(R.br),"قطعة في الفروع"));
 T.push(tile(fmt(R.codes.length),"كود له رصيد أو مبيعات"));if(R.rank)T.push(tile(R.rank+" / "+R.of,"ترتيبه بين الموردين في المبيعات"),tile(pct(R.share),"نصيبه من المبيعات"));
 T.push(tile(fmt(R.short.n),"صنف يُباع ورصيده ناقص في فرع","go",` data-sk="goneed" role="button" tabindex="0"`),tile(fmt(R.idle.n),"سطر راكد","go",` data-sk="gostale" role="button" tabindex="0"`),tile(fmt(R.reorder.length),"كود نفد من المستودع وهو يُباع",R.reorder.length?"bad":""));
 const top=R.codes.slice(0,25),ro=R.reorder.slice(0,40);
 return `<div class="stk-ttl"><h3 data-notr>${E(a.vendor)}</h3>${a.store?`<small>الفرع: ${sn(DATA.sti.get(a.store))}</small>`:`<small>بطاقة المورد</small>`}</div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-up"><div class="stk-card"><h3>أكواده الأعلى مبيعاً</h3>${top.length?`<table class="stk-t"><thead><tr><th>الكود</th><th class="n">المبيعات</th><th class="n">الرصيد</th><th class="n">المستودع</th></tr></thead><tbody>${top.map(c=>`<tr><td class="c">${codeL(c.code)}${nmS(c.code)}</td><td class="n"><b>${fmt(c.sold)}</b></td><td class="n${c.on<=0?" z":""}">${fmt(c.on)}</td><td class="n${c.wh<=0?" z":""}">${fmt(c.wh)}</td></tr>`).join("")}</tbody></table>`:`<p>لا أكواد.</p>`}</div>
 ${a.store?"":`<div class="stk-card"><h3>حسب الفرع</h3><table class="stk-t"><thead><tr><th>الفرع</th><th class="n">المبيعات</th><th class="n">الرصيد</th></tr></thead><tbody>${R.stores.map(s=>`<tr><td>${stL(s.ti)}</td><td class="n"><b>${fmt(s.sold)}</b></td><td class="n${s.on<=0?" z":""}">${fmt(s.on)}</td></tr>`).join("")}</tbody></table></div>`}</div>
 ${ro.length?`<div class="stk-pan"><h3 class="stk-ph">نفد من المستودع وهو يُباع (${fmt(R.reorder.length)}) — يحتاج طلباً من المورد</h3><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th class="n">المبيعات</th><th class="n">${a.store?"رصيد الفرع":"رصيد الفروع"}</th></tr></thead><tbody>${ro.map(c=>`<tr><td class="c">${codeL(c.code)}${nmS(c.code)}</td><td class="n"><b>${fmt(c.sold)}</b></td><td class="n${c.on-c.wh<=0?" z":""}">${fmt(a.store?c.on:c.on-c.wh)}</td></tr>`).join("")}</tbody></table></div></div>`:""}`;
}
function ansCmpSt(a,P,cs){
 const R=cmpStores(DATA,CFG,cs,{code:a.code,cl:a.cl,z:a.z,vendor:a.vendor,period:P});if(!R){LASTX=null;return em("اختر فرعين على الأقل موجودين في ملف الكميات.")}
 const cards=!a.code&&!a.vendor?R.tis.map(ti=>storeCard(DATA,CFG,DATA.st[ti],P)):null,M=[["الرصيد",R.tot.map(t=>t.on),0],["المبيعات (الصافي)",R.tot.map(t=>t.sold),1],[a.code?"لون ومقاس له رصيد":"صنف له رصيد",R.tot.map(t=>t.inSt),0],["نفد وهو يبيعه",R.tot.map(t=>t.out),-1]];
 if(cards){M.push(["الترتيب بين الفروع في المبيعات",cards.map(c=>c.rank?c.rank+" / "+c.of:"—"),0],["النصيب من مبيعات الفروع",cards.map(c=>pct(c.share)),0]);if(cards.every(c=>c.short))M.push(["صنف يبيعه ورصيده ناقص",cards.map(c=>c.short.n),-1],["أصناف راكدة",cards.map(c=>c.idle.n),-1],["قطع راكدة",cards.map(c=>c.idle.pcs),-1])}
 const best=(v,d)=>{if(!d||v.some(x=>typeof x!=="number"))return -1;const b=d>0?Math.max.apply(null,v):Math.min.apply(null,v);return v.filter(x=>x===b).length===1?v.indexOf(b):-1};
 const rows=R.rows.slice(0,40),lab=r=>R.by==="var"?varL(r.k):codeL(r.k);
 LASTX={name:"مقارنة-فروع",head:(R.by==="var"?["اللون والمقاس"]:["الكود","وصف الصنف"]).concat(["رصيد المستودع"],...R.tis.map(ti=>[DATA.st[ti]+" مبيعات",DATA.st[ti]+" رصيد"])),rows:()=>R.rows.map(r=>(R.by==="var"?[DATA.k[r.k].slice(1,3).join(" "),whK(r.k)]:[r.k,nmOf(r.k),whC(r.k)]).concat(...r.v.map(x=>[x.sold,x.on])))};
 return `<div class="stk-ttl"><h3>مقارنة الفروع</h3>${ctxL(a,"store")}</div>
 <div class="stk-pan"><div class="tw"><table class="stk-t stk-cmp"><thead><tr><th></th>${R.tis.map(ti=>`<th class="n">${stL(ti)}</th>`).join("")}</tr></thead><tbody>${M.map(m=>{const b=best(m[1],m[2]);return `<tr><td>${m[0]}</td>${m[1].map((v,i)=>`<td class="n${i===b?" best":""}">${typeof v==="number"?fmt(v):`<bdi dir="ltr" data-notr>${E(v)}</bdi>`}</td>`).join("")}</tr>`}).join("")}</tbody></table></div></div>
 ${rows.length?`<div class="stk-pan" style="margin-top:12px"><h3 class="stk-ph">${R.by==="var"?"الألوان والمقاسات":"الأكواد الأعلى مبيعاً في هذه الفروع معاً"} (المبيعات، وتحتها الرصيد)</h3><div class="tw"><table class="stk-t stk-mx"><thead><tr><th class="s">${R.by==="var"?"اللون والمقاس":"الكود"}</th><th>رصيد المستودع</th>${R.tis.map(ti=>`<th>${sn(ti)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr><td class="s">${lab(r)}${R.by==="var"?"":nmS(r.k)}</td><td><b>${fmt(R.by==="var"?whK(r.k):whC(r.k))}</b></td>${r.v.map(x=>`<td class="${x.on<=0&&x.sold>0?"need":""}"><b>${fmt(x.sold)}</b><i>رصيد ${fmt(x.on)}</i></td>`).join("")}</tr>`).join("")}</tbody></table></div>${R.rows.length>rows.length?`<p class="stk-src">معروض ${fmt(rows.length)} من ${fmt(R.rows.length)}. القائمة كلها في «إكسل».</p>`:""}</div>`:""}`;
}
function ansCmpCodes(a,P){
 const R=cmpCodes(DATA,CFG,a.cmp.codes,{store:a.store,period:P});if(!R){LASTX=null;return em("اكتب كودين على الأقل موجودين في ملف الكميات.")}
 const top=R.rows[0],mx=Math.max(1,...R.rows.map(r=>Math.max(0,r.sold))),tie=R.rows.length>1&&R.rows[1].sold===top.sold;
 LASTX={name:"مقارنة-أكواد",head:["الترتيب","الكود","وصف الصنف","المبيعات","النصيب","الرصيد","رصيد المستودع","فروع باعت منه","نسبة ما بيع","فروع هو الأعلى فيها"],rows:()=>R.rows.map((r,i)=>[i+1,r.code,nmOf(r.code),r.sold,r.share==null?"":Math.round(r.share*1000)/10+"%",r.on,r.wh,r.nSold,r.thru==null?"":Math.round(r.thru*1000)/10+"%",r.wins])};
 const T=[tile(tie?"—":top.code,tie?"تعادل في المبيعات":"الأعلى مبيعاً بينها","k"),tile(fmt(top.sold),"قطعة باعها الأعلى"),tile(pct(top.share),"نصيبه من مبيعات هذه الأكواد"),tile(fmt(R.tot),"مبيعات الأكواد معاً")];
 const sv=R.stores.slice(0,40);
 return `<div class="stk-ttl"><h3>مقارنة الأكواد</h3>${ctxL(a,"code")}</div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-pan"><div class="tw"><table class="stk-t"><thead><tr><th class="n">#</th><th>الكود</th>${THN}<th class="n">المبيعات</th><th class="n">النصيب</th><th class="n">${a.store?"رصيد الفرع":"الرصيد"}</th>${THW}${a.store?"":`<th class="n">فروع باعت</th>`}<th class="n">نسبة ما بيع</th>${a.store?"":`<th class="n">الأعلى في</th>`}</tr></thead><tbody>${R.rows.map((r,i)=>`<tr><td class="n rk">${i+1}</td><td class="c">${codeL(r.code)}</td>${nmTd(r.code)}<td class="n${i===0&&!tie?" win":""}"><b>${fmt(r.sold)}</b><span class="stk-cbar" style="width:${Math.round(Math.max(0,r.sold)/mx*100)}%"></span></td><td class="n">${pct(r.share)}</td><td class="n${r.on<=0?" z":""}">${fmt(r.on)}</td><td class="n${r.wh<=0?" z":""}">${fmt(r.wh)}</td>${a.store?"":`<td class="n">${fmt(r.nSold)}</td>`}<td class="n">${pct(r.thru)}</td>${a.store?"":`<td class="n">${fmt(r.wins)} فرع</td>`}</tr>`).join("")}</tbody></table></div></div>
 ${!a.store&&sv.length?`<div class="stk-pan" style="margin-top:12px"><h3 class="stk-ph">في كل فرع: المبيعات، وتحتها الرصيد (الأخضر الأعلى في الفرع)</h3><div class="tw"><table class="stk-t stk-mx"><thead><tr><th class="s">الفرع</th>${R.rows.map(r=>`<th data-notr dir="ltr">${E(r.code)}</th>`).join("")}</tr></thead><tbody>${sv.map(s=>`<tr><td class="s">${stL(s.ti)}</td>${s.v.map(x=>`<td class="${s.mx>0&&x.sold===s.mx?"win":x.on<=0&&x.sold>0?"need":""}"><b>${fmt(x.sold)}</b><i>رصيد ${fmt(x.on)}</i></td>`).join("")}</tr>`).join("")}</tbody></table></div>${R.stores.length>sv.length?`<p class="stk-src">معروض ${fmt(sv.length)} من ${fmt(R.stores.length)}.</p>`:""}</div>`:""}`;
}
function ansCmpP(a,P,B){
 if(!P||!B){LASTX=null;return em("مقارنة فترتين تحتاج فترة أولى محددة (اختر «فترة أحددها») وفترة مقارنة.")}const R=cmpPeriods(DATA,CFG,{a:P,b:B,store:a.store,code:a.code,cl:a.cl,z:a.z,vendor:a.vendor});if(!R){LASTX=null;return em("لا بيانات بهذه الشروط: الكود أو الفرع أو المورد غير موجود في ملف الكميات.")}
 const dd=x=>Math.round((new Date(x.to+"T12:00:00")-new Date(x.from+"T12:00:00"))/864e5)+1,la=dd(P),lb=dd(B),fm=x=>x.from.slice(8)==="01"&&x.from.slice(0,7)===x.to.slice(0,7)&&+x.to.slice(8,10)===new Date(+x.to.slice(0,4),+x.to.slice(5,7),0).getDate(),/* شهر كامل */sp=d=>`<bdi data-notr dir="ltr">${E(d)}</bdi>`,rg=x=>sp(x.from)+" ← "+sp(x.to);
 const lab=g=>R.by==="store"?stL(g.k):R.by==="var"?varL(g.k):codeL(g.k),txt=g=>R.by==="store"?DATA.st[g.k]:R.by==="var"?DATA.k[g.k].slice(1,3).join(" "):String(g.k),d=R.a.sold-R.b.sold;
 LASTX={name:"مقارنة-فترتين",head:[R.by==="store"?"الفرع":R.by==="var"?"اللون والمقاس":"الكود"].concat(R.by==="code"?["وصف الصنف"]:[],["الفترة الأولى","فترة المقارنة","الفرق"],R.by==="store"?[]:["رصيد المستودع"]),rows:()=>R.rows.map(g=>[txt(g)].concat(R.by==="code"?[nmOf(g.k)]:[],[g.a,g.b,g.d],R.by==="store"?[]:[R.by==="var"?whK(g.k):whC(g.k)]))};
 const T=[tile(fmt(R.a.sold),"قطعة في الفترة الأولى","k"),tile(fmt(R.b.sold),"قطعة في فترة المقارنة"),tile(sg(d),"الفرق",d<0?"bad":"k"),tile(R.b.sold>0?(d>0?"+":"")+pct(d/R.b.sold):"—","نسبة التغيّر"),tile(fmt(R.a.days)+" / "+fmt(R.b.days),"أيام فيها بيع (الأولى / المقارنة)"),tile(fmt(R.a.ret)+" / "+fmt(R.b.ret),"قطع مرتجعة (الأولى / المقارنة)")];
 const NM=R.by==="store"?"الفرع":R.by==="var"?"اللون والمقاس":"الكود",tb=L=>`<table class="stk-t"><thead><tr><th>${NM}</th><th class="n">الأولى</th><th class="n">المقارنة</th><th class="n">الفرق</th>${R.by==="store"?"":THW}</tr></thead><tbody>${L.slice(0,20).map(g=>`<tr><td${R.by==="code"?` class="c"`:""}>${lab(g)}${R.by==="code"?nmS(g.k):""}</td><td class="n">${fmt(g.a)}</td><td class="n">${fmt(g.b)}</td><td class="n ${g.d>0?"up":"dn"}">${sg(g.d)}</td>${R.by==="store"?"":whTd(R.by==="var"?whK(g.k):whC(g.k))}</tr>`).join("")}</tbody></table>`;
 return `<div class="stk-ttl"><h3>مقارنة فترتين</h3><small>الأولى: ${rg(P)} · المقارنة: ${rg(B)}</small>${ctxL(a)}</div><div class="stk-tiles">${T.join("")}</div>
 ${la!==lb&&!(fm(P)&&fm(B))?`<div class="stk-rep w">الفترتان مختلفتان في الطول (${fmt(la)} يوماً مقابل ${fmt(lb)} يوماً)، فالفرق ليس مقارنة يوم بيوم.</div>`:""}
 <div class="stk-up"><div class="stk-card"><h3>الأكثر صعوداً (${fmt(R.up.length)})</h3>${R.up.length?tb(R.up):`<p>لا شيء ارتفع.</p>`}</div><div class="stk-card"><h3>الأكثر هبوطاً (${fmt(R.down.length)})</h3>${R.down.length?tb(R.down):`<p>لا شيء انخفض.</p>`}</div></div>`;
}
function ansStore(a,P){
 const R=storeCard(DATA,CFG,a.store,P);if(!R){LASTX=null;return em("هذا الفرع غير موجود في ملف الكميات.")}
 const rcOn=R.rc!=null;
 LASTX={name:"فرع-"+cd(a.store),head:["الكود"].concat(rcOn?["المستلم من أول السنة"]:[],["المبيعات","الرصيد"]),rows:()=>R.top.map(c=>[c.code].concat(rcOn?[c.rc]:[],[c.sold,c.on]))};
 const T=[];if(rcOn)T.push(tile(fmt(R.rc),"قطعة استلمها من أول السنة","k"));T.push(tile(fmt(R.on),"قطعة عنده الآن","k"),tile(fmt(R.sold),"قطعة باعها (الصافي)","k"),tile(fmt(R.inSt),"صنف له رصيد عنده"));
 if(R.ret!=null)T.push(tile(fmt(R.ret),"قطعة مرتجعة"),tile(fmt(R.days),"يوم فيه بيع"));
 if(R.rank)T.push(tile(R.rank+" / "+R.of,"ترتيبه بين الفروع في المبيعات"),tile(pct(R.share),"نصيبه من مبيعات الفروع"));
 if(R.short)T.push(tile(fmt(R.short.n),"صنف يبيعه ورصيده ناقص","go",` data-sk="goneed" role="button" tabindex="0"`),tile(fmt(R.idle.n),"صنف راكد عنده","go",` data-sk="gostale" role="button" tabindex="0"`),tile(fmt(R.idle.pcs),"قطعة راكدة"));
 T.push(tile(fmt(R.out.length),"صنف نفد عنده وهو يبيعه"));if(R.negN)T.push(tile(fmt(R.negN),"صنف رصيده سالب في النظام","bad"));
 const top=R.top.slice(0,20),vs=R.vendors.filter(v=>v.sold||v.on).slice(0,15),out=R.out.slice(0,40);
 return `<div class="stk-ttl"><h3>${sn(R.ti)}</h3><small>${R.isWh?"مخزن المستودع":"بطاقة الفرع"}</small></div><div class="stk-tiles">${T.join("")}</div>
 <div class="stk-up"><div class="stk-card"><h3>أعلى الأصناف مبيعاً</h3>${top.length?`<table class="stk-t"><thead><tr><th>الكود</th>${rcOn?`<th class="n">استلم</th>`:""}<th class="n">المبيعات</th><th class="n">الرصيد</th></tr></thead><tbody>${top.map(c=>`<tr><td class="c" data-notr><a href="#" data-sk="acode" data-c="${E(c.code)}" style="color:inherit">${E(c.code)}</a>${nmS(c.code)}</td>${rcOn?`<td class="n">${fmt(c.rc)}</td>`:""}<td class="n"><b>${fmt(c.sold)}</b></td><td class="n${c.on<=0?" z":""}">${fmt(c.on)}</td></tr>`).join("")}</tbody></table>`:`<p>لا مبيعات في الفترة.</p>`}</div>
 <div class="stk-card"><h3>حسب المورد</h3>${vs.length?`<table class="stk-t"><thead><tr><th>المورد</th><th class="n">المبيعات</th><th class="n">الرصيد</th></tr></thead><tbody>${vs.map(v=>`<tr><td data-notr style="white-space:normal">${E(v.v||"—")}</td><td class="n"><b>${fmt(v.sold)}</b></td><td class="n">${fmt(v.on)}</td></tr>`).join("")}</tbody></table>`:`<p>لا بيانات.</p>`}</div></div>
 ${out.length?`<div class="stk-pan"><h3 class="stk-ph">نفد عنده وهو يبيعه (${fmt(R.out.length)})</h3><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">المبيعات</th><th class="n">رصيد الفرع</th><th class="n">رصيد المستودع</th></tr></thead><tbody>${out.map(l=>`<tr>${kCells(l.ki)}<td class="n"><b>${fmt(l.sold)}</b></td><td class="n z">${fmt(l.on)}</td><td class="n">${l.wh>0?fmt(l.wh):`<span class="no">0</span>`}</td></tr>`).join("")}</tbody></table></div></div>`:""}`;
}
/* ============ (v407) 📑 «التقارير» من جديد: صفحة واحدة مرنة بدل الصفحات الخمس القديمة ============
   الموضوع (المبيعات/الرصيد/المشتريات/الراكد) × الفلاتر × التجميع على مستويين × المقارنة، أعمدة تختارها وترتّبها، تقارير جاهزة وتقاريري المحفوظة، إكسل وطباعة بالشعار.
   الحساب كله في repCalc (stkcore.js). التبويبات القديمة (best/sales/val/pur/stale) تتحوّل إلى هنا بنفس الفلاتر */
const RT_OLD=["best","sales","val","pur","stale"];
const rtS=[["s","💰","المبيعات","قطع وريال"],["b","📦","الرصيد","المستودع والفروع"],["p","📥","المشتريات","من الموردين"],["z","💤","الراكد","بلا حركة"]];
const rtG={st:"🏬 الفرع",c:"🔢 الكود",k:"🎨 الصنف (لون ومقاس)",v:"🏷 المورد",t:"📅 الزمن"};
const RTGH={st:"الفرع",c:"الكود",k:"الصنف",v:"المورد",t:"الفترة"};
const RTPL={st:"مخزن",c:"كود",k:"صنف",v:"مورد",t:"فترة"};
const RTTB=[["d","يوم"],["w","أسبوع"],["m","شهر"],["y","سنة"]];
const RTPER=[["m","هذا الشهر"],["pm","الشهر الماضي"],["7","آخر 7 أيام"],["30","آخر 30 يوماً"],["90","آخر 90 يوماً"],["ytd","من أول السنة"],["ly","السنة الماضية"],["c","فترة أحددها"]];
const rtDef=()=>({s:"s",per:"m",from:"",to:"",cmp:"y",st:[],vn:"",cq:"",cl:"",z:"",hid:1,g1:"st",g2:"",tb:"d",u:X&&X.sv?"r":"q",lim:100,open:{},pan:"",find:"",cm:false,rd:"",so:"",sd:-1,ed:0});
const rtSt=()=>SXK[UI.tab]?sxR(SXK[UI.tab]):UI.rp||(UI.rp=rtDef());/* (v421) صفحات الأساسيات: لكل صفحة حالتها */
// آخر يوم في ملفات التاريخ (المبيعات تصل كل ليلة)، وإلا آخر يوم في ملف الكميات
const rtLast=()=>{let l="";if(META&&META.d)for(const ym in META.d){const x=META.d[ym],dm=N(x&&x.dmax);if(dm>0){const d=ym+"-"+p2(dm);if(d>l)l=d}}return l||qEnd()};
function rtPer(R){
 const L=rtLast(),y=L.slice(0,4),m=L.slice(0,7);
 if((R.s==="b"||R.s==="z")&&R.per==="ytd")return {from:"",to:"",snap:true,lb:"من أول السنة (ملف الكميات)"};
 const pm=(()=>{const d=new Date(m+"-01T12:00:00");d.setMonth(d.getMonth()-1);return d.getFullYear()+"-"+p2(d.getMonth()+1)})();
 const P=R.per==="m"?{from:m+"-01",to:L}:R.per==="pm"?{from:pm+"-01",to:pm+"-"+p2(dim(pm))}:R.per==="ytd"?{from:y+"-01-01",to:L}:R.per==="ly"?{from:(+y-1)+"-01-01",to:(+y-1)+"-12-31"}:R.per==="c"?{from:R.from||m+"-01",to:R.to||L}:{from:addDays(L,-(N(R.per)-1)),to:L};
 if(!(P.from<=P.to))P.bad=true;P.lb="⁦"+P.from+" → "+P.to+"⁩";return P;
}
const rtCmpP=(R,P)=>(R.s==="s"||R.s==="p")&&!P.snap&&!P.bad&&R.cmp?rpCmp(P.from,P.to,R.cmp):null;
const rtNeed=()=>{if(!DATA||!DATA.has)return null;const R=rtSt(),P=rtPer(R);if(P.snap||P.bad)return null;const C2=rtCmpP(R,P);return C2?{from:C2.from<P.from?C2.from:P.from,to:P.to}:{from:P.from,to:P.to}};
let rtC={k:"",O:null};
function rtCalc(R,P,C2){
 const val=R.s==="s"&&X.sv&&VALS===2&&VALR.length?VALR:null;
 const o={subj:R.s,from:P.snap?"":P.from,to:P.snap?"":P.to,cmp:C2,st:R.st,vn:R.vn,codes:impParse(R.cq),cl:R.cl,z:R.z,hid:R.hid?1:0,g1:R.g1,g2:R.g2,tb:R.tb,unit:R.u,min:""};
 const k=JSON.stringify(o)+"|"+Object.keys(DATA.d).length+"|"+DATA.q.length+"|"+(QD&&QD.at||0)+"|"+(val?val.length:0)+"|"+hidList(CFG).length+"|"+DATA.k.length;
 if(rtC.k===k&&rtC.D===DATA)return rtC.O;o.val=val;const O=repCalc(DATA,CFG,o);rtC={k,D:DATA,O};return O;
}
// الأعمدة: [مفتاح، العنوان، القيمة، النوع (n رقم، p نسبة، r ريال)، ظاهر افتراضياً]
function rtColDefs(R,O){
 const main=O.main,mc=main==="a"?"ca":main==="q"?"cq":main==="rc"?"crc":"",cmpL=O.cmp?(R.cmp==="y"?"السنة الماضية":"الفترة السابقة"):"",len=Math.max(1,O.len),mr=main==="a"?"r":"n",T=O.tot;
 const ch=r=>r[mc]>0?(r[main]-r[mc])/r[mc]:null,sh=r=>T[main]?r[main]/T[main]:null,hasT=O.g1==="t"||O.g2==="t",cov=r=>r.q>0&&len>1?r.on/(r.q/len):null;
 if(R.s==="s")return [["v",main==="a"?"المبيعات بالريال":"القطع المباعة",r=>r[main],mr,1],["cv",cmpL,r=>r[mc],mr,1,!O.cmp],["ch","التغيّر",ch,"c",1,!O.cmp],["sh","النصيب",sh,"p",1],["q","القطع",r=>r.q,"n",1,main==="q"],["cq","القطع في فترة المقارنة",r=>r.cq,"n",0,main==="q"||!O.cmp],["a","بالريال",r=>r.a,"r",1,main==="a"||!O.valOk],["avg","متوسط اليوم",r=>r[main]/len,mr,1,O.len<2],["on","الرصيد الآن",r=>r.on,"n",1,hasT],["cov","أيام التغطية",cov,"n",0,hasT||O.len<2],["ret","المرتجع",r=>r.ret,"n",0],["nc","أكواد بيعت",r=>r.nc,"n",0,O.g1==="c"||O.g1==="k"],["days","أيام فيها بيع",r=>r.days,"n",0]];
 if(R.s==="b")return [["on","الرصيد",r=>r.on,"n",1],["sh","النصيب",r=>T.on?r.on/T.on:null,"p",1],["n","أصناف فيها رصيد",r=>r.n,"n",1,O.g1==="k"],["nc","أكواد فيها رصيد",r=>r.nc,"n",0,O.g1==="c"||O.g1==="k"],["q",O.len?"مبيعات الفترة":"المبيعات من أول السنة",r=>r.q,"n",1],["cov","أيام التغطية",cov,"n",1,!O.len],["out","نفد وهو يُباع",r=>r.out,"n",1]];
 if(R.s==="p")return [["v","المشتريات بالقطع",r=>r.rc,"n",1],["cv",cmpL,r=>r.crc,"n",1,!O.cmp],["ch","التغيّر",ch,"c",1,!O.cmp],["sh","النصيب",sh,"p",1],["ret","المرتجع للمورد",r=>r.ret,"n",0],["days","أيام الاستلام",r=>r.days,"n",1],["nc","أكواد استُلمت",r=>r.nc,"n",1,O.g1==="c"||O.g1==="k"]];
 return [["on","قطع راكدة",r=>r.on,"n",1],["sh","النصيب",r=>T.on?r.on/T.on:null,"p",1],["n","سطور راكدة",r=>r.n,"n",1],["nc","أكواد",r=>r.nc,"n",1,O.g1==="c"||O.g1==="k"]];
}
let RTCOL=null;
const rtcLoad=()=>{if(RTCOL)return RTCOL;let o=null;try{o=JSON.parse(localStorage.getItem("stk_rpc")||"null")}catch(e){}RTCOL=o&&typeof o==="object"?o:{};return RTCOL};
const rtcSave=()=>{try{localStorage.setItem("stk_rpc",JSON.stringify(RTCOL))}catch(e){}};
// الأعمدة بترتيب المستخدم وإظهاره (المحفوظ على الجهاز لكل موضوع)، والأعمدة الجديدة تُضاف في آخرها
function rtCols(R,O){const D0=rtColDefs(R,O),S=(rtcLoad()[R.s]||[]).filter(x=>Array.isArray(x)&&D0.some(d=>d[0]===x[0])),out=[];
 S.forEach(x=>{const d=D0.find(y=>y[0]===x[0]);out.push({d,on:!!x[1]})});D0.forEach(d=>{if(!S.some(x=>x[0]===d[0]))out.push({d,on:!!d[4]})});
 return out.filter(x=>!x.d[5])}
const rtcPut=(R,L)=>{rtcLoad()[R.s]=L.map(x=>[x.d[0],x.on?1:0]);rtcSave()};
// تقاريري المحفوظة (على هذا الجهاز)
let RTSV=null;
const rtsLoad=()=>{if(RTSV)return RTSV;let a=null;try{a=JSON.parse(localStorage.getItem("stk_rps")||"null")}catch(e){}RTSV=Array.isArray(a)?a.filter(x=>x&&typeof x.n==="string"&&x.r&&typeof x.r==="object").slice(0,20):[];return RTSV};
const rtsSave=()=>{try{localStorage.setItem("stk_rps",JSON.stringify(RTSV))}catch(e){}};
const RTKEEP=["s","per","from","to","cmp","st","vn","cq","cl","z","hid","g1","g2","tb","u"];
const rtPick=R=>{const o={};RTKEEP.forEach(k=>{o[k]=Array.isArray(R[k])?R[k].slice():R[k]});return o};
const RTREADY=[["bm","🏬","مبيعات الفروع هذا الشهر",{s:"s",per:"m",cmp:"y",g1:"st",g2:"",u:"r"}],["top","🏆","أكثر الأكواد مبيعاً",{s:"s",per:"30",cmp:"p",g1:"c",g2:"",u:"q"}],["yoy","📈","هذه السنة مقابل الماضية",{s:"s",per:"ytd",cmp:"y",g1:"t",g2:"",tb:"m",u:"r"}],["vnd","🏷","المبيعات حسب المورد",{s:"s",per:"30",cmp:"p",g1:"v",g2:"c",u:"q"}],["wk","🗂","أسبوع الإدارة",{s:"s",per:"7",cmp:"p",g1:"st",g2:"",u:"r"}],["bal","📦","رصيد الفروع",{s:"b",per:"ytd",g1:"st",g2:""}],["pm","📥","مشتريات الشهر حسب المورد",{s:"p",per:"m",cmp:"y",g1:"v",g2:"c"}],["stl","💤","الراكد حسب الفرع",{s:"z",per:"ytd",g1:"st",g2:"c"}]];
const RTDS={bm:"كم باع كل فرع هذا الشهر، مقابل الشهر نفسه من السنة الماضية",top:"ترتيب الأكواد بالقطع في آخر 30 يوماً، مقابل الثلاثين قبلها",yoy:"المبيعات شهراً بشهر من أول السنة، مقابل السنة الماضية",vnd:"كم باع كل مورد في آخر 30 يوماً، وأكواده تحته",wk:"مبيعات الفروع في آخر 7 أيام، مقابل الأسبوع الذي قبله",bal:"كم قطعة عند كل فرع الآن، وما نفد منها وهو يُباع",pm:"ما استُلم من كل مورد هذا الشهر، وأكواده تحته",stl:"القطع التي لم تُبع عند كل فرع، وأكوادها تحته"};
const RTTBN={d:"اليوم",w:"الأسبوع",m:"الشهر",y:"السنة"};
function rtApply(o,rd){const R=rtDef();Object.assign(R,o);if(R.u==="r"&&!X.sv)R.u="q";R.rd=rd||"";UI.rp=R;UI.tab="rpt";UI.lim=200}
// التبويبات القديمة ← التقرير الجديد بنفس فلاترها
function rtFromOld(t){
 const per=v=>v==="ytd"||v==="30"||v==="60"||v==="90"?v:v==="c"?"c":"ytd",o={};
 if(t==="best")Object.assign(o,{s:"s",per:UI.per==="ytd"?"30":per(UI.per),from:UI.from,to:UI.to,cmp:"p",g1:"c",u:"q",st:UI.st?[UI.st]:[],vn:UI.vn||""});
 else if(t==="sales")Object.assign(o,{s:"s",per:UI.from&&UI.to?"c":"30",from:UI.from,to:UI.to,cmp:"",g1:UI.code?"t":"st",g2:UI.code&&!UI.st?"st":"",tb:"d",u:UI.code?"q":"r",cq:UI.code||"",cl:UI.code?UI.cl||"":"",z:UI.code?UI.sz||"":"",st:UI.st?[UI.st]:[],vn:UI.vn||""});
 else if(t==="val")Object.assign(o,{s:"s",per:UI.vf&&UI.vt?"c":"m",from:UI.vf,to:UI.vt,cmp:"p",g1:"st",u:"r",st:UI.vs?[UI.vs]:[]});
 else if(t==="pur")Object.assign(o,{s:"p",per:UI.pf&&UI.pt?"c":"90",from:UI.pf,to:UI.pt,cmp:"",g1:UI.code?"t":"v",g2:UI.code?"":"c",tb:UI.code?"d":"m",cq:UI.code||"",cl:UI.code?UI.cl||"":"",z:UI.code?UI.sz||"":""});
 else Object.assign(o,{s:"z",per:per(UI.per),from:UI.from,to:UI.to,g1:UI.st?"c":"st",g2:"",st:UI.st?[UI.st]:[],vn:UI.vn||"",cq:UI.q||""});
 rtApply(o,"")}
const rtLbl=(g,r,tb)=>{
 if(g==="st")return `<bdi dir="ltr" data-notr>${E(r.lb)}</bdi>`;
 if(g==="c")return `<a href="#" data-sk="code" data-c="${E(r.k)}" class="rp-cd" data-notr dir="ltr">${E(r.k)}</a>${nmOf(r.k)?` <small class="rp-nm" data-notr>${E(nmOf(r.k))}</small>`:""}`;
 if(g==="k")return `<bdi dir="ltr" data-notr>${E(r.lb)}</bdi>`;
 if(g==="v")return r.lb?`<span data-notr>${E(r.lb)}</span>`:"بلا مورد";
 return `<bdi dir="ltr" data-notr>${E(tb==="w"?"⟵ "+r.k:r.k)}</bdi>`};
const rtTxt=(g,r)=>g==="v"?(r.lb||"بلا مورد"):g==="t"?String(r.k):String(r.lb);
const rtF=(t,v)=>v==null||v!==v?"—":t==="p"?(Math.round(v*1000)/10)+"%":t==="c"?(v>=0?"▲ ":"▼ ")+(Math.round(Math.abs(v)*1000)/10)+"%":fmt(v);
const rtChg=(a,b)=>b>0?`<i class="${a>=b?"rp-up":"rp-dn"}">${a>=b?"▲":"▼"} ${Math.round(Math.abs((a-b)/b)*1000)/10}%</i>`:"";
const RTWD=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
function rtIns(O,R){
 const g=RTGH[O.g1]||"",L=[];
 for(const x of O.ins){
  if(x.t==="up")L.push(["▲",`<b data-notr>${E(rtTxt(O.g1,{lb:x.lb,k:x.lb}))}</b> أعلى نمو بين ${g==="الفرع"?"الفروع":"الصفوف"}: <i class="rp-up">+${Math.round(x.p*1000)/10}%</i> عن فترة المقارنة`]);
  else if(x.t==="dn")L.push(["▼",`<b data-notr>${E(rtTxt(O.g1,{lb:x.lb,k:x.lb}))}</b> أكبر تراجع: <i class="rp-dn">−${Math.round(Math.abs(x.p)*1000)/10}%</i> عن فترة المقارنة`]);
  else if(x.t==="top")L.push(["🏆",`أكثر كود مبيعاً: <a href="#" data-sk="code" data-c="${E(x.c)}" class="rp-cd" data-notr dir="ltr">${E(x.c)}</a>${nmOf(x.c)?` <span data-notr>${E(nmOf(x.c))}</span>`:""} (<b data-notr>${fmt(x.q)}</b> قطعة${x.n?` في <b data-notr>${fmt(x.n)}</b> مخزن`:""})`]);
  else if(x.t==="wd")L.push(["📅",`${RTWD[x.w]} أعلى يوم ${R.s==="p"?"استلام":"بيع"}: <b data-notr>${x.p>=0?"+":""}${Math.round(x.p*100)}%</b> عن متوسط الأيام`]);
  else if(x.t==="ret")L.push(["↩️",`المرتجع <b data-notr>${fmt(x.q)}</b> قطعة (<b data-notr>${Math.round(x.p*1000)/10}%</b> من المبيعات)`]);
  else if(x.t==="out")L.push(["⚠️",`<b data-notr>${fmt(x.n)}</b> صنفاً نفد في مخزنه وهو يُباع`]);
  else if(x.t==="fresh")L.push(["📥",`استُبعد <b data-notr>${fmt(x.n)}</b> سطراً (<b data-notr>${fmt(x.q)}</b> قطعة) لأنه وصل حديثاً ولم يأخذ وقته ليُباع`])}
 return L}
function rtChart(O,R){
 if(R.s==="s"||R.s==="p"){const ka=O.main==="a",C=ka?O.ser.acur:O.ser.cur,M=ka?O.ser.acmp:O.ser.cmp,K=O.ser.keys;if(!K.length)return "";
  const show=K.length>62?K.slice(-62):K,mx=Math.max(1,...show.map(k=>Math.max(Math.abs(C.get(k)||0),Math.abs(M.get(k)||0)))),lb=k=>R.tb==="d"?k.slice(8)+"/"+k.slice(5,7):R.tb==="w"?k.slice(8)+"/"+k.slice(5,7):R.tb==="m"?k.slice(5,7)+"/"+k.slice(2,4):k;
  
  return `<div class="rp-cd2 gz-g"><h3>📈 <span>${({d:"يوماً بيوم",w:"أسبوعاً بأسبوع",m:"شهراً بشهر",y:"سنة بسنة"})[R.tb]||"يوماً بيوم"}</span>${O.cmp?" <span>مقابل فترة المقارنة</span>":""}</h3><p>${ka?"صافي المبيعات بالريال":R.s==="p"?"المشتريات بالقطع":"القطع المباعة (الصافي)"}${K.length>62?" · آخر 62 فقط، اختر أسبوعاً أو شهراً لترى الفترة كلها":""}</p>
  <div class="rp-ch" style="--n:${show.length}">${show.map((k,i)=>{const a=C.get(k)||0,b=M.get(k)||0,stp=Math.ceil(show.length/16);return `<div class="rp-dy" title="${E(k)}: ${fmt(a)}${O.cmp?" · المقارنة "+fmt(b):""}"><div class="rp-p">${O.cmp?`<i class="rp-c" style="height:${Math.round(Math.abs(b)/mx*100)}%"></i>`:""}<i class="rp-a" style="height:${Math.round(Math.abs(a)/mx*100)}%"></i></div><span data-notr>${i%stp===0||i===show.length-1?E(lb(k)):""}</span></div>`}).join("")}</div>
  ${O.cmp?`<div class="rp-lg"><span><i class="rp-a"></i><bdi dir="ltr" data-notr>${E(rtPer(R).lb)}</bdi></span><span><i class="rp-c"></i><bdi dir="ltr" data-notr>${E(O.cmp.from+" → "+O.cmp.to)}</bdi></span></div>`:""}</div>`}
 const top=O.rows.slice(0,10),mx=Math.max(1,...top.map(r=>r[O.main]));
 return `<div class="rp-cd2 gz-g"><h3>📊 ${R.s==="b"?"الأعلى رصيداً":"الأعلى ركوداً"}</h3><p>أول 10 من الجدول</p>${top.map(r=>`<div class="rp-hb"><span>${E(rtTxt(O.g1,r))}</span><i style="width:${Math.max(2,Math.round(r[O.main]/mx*100))}%"></i><b data-notr>${fmt(r[O.main])}</b></div>`).join("")}</div>`;
}
function rtKpis(O,R){
 const T=O.tot,len=Math.max(1,O.len),tops=O.rows[0],topT=tops&&O.g1!=="t"?[`الأعلى (${RTGH[O.g1]})`,rtTxt(O.g1,tops),T[O.main]?(Math.round(tops[O.main]/T[O.main]*1000)/10)+"% من الإجمالي":""]:null,K=[];
 if(R.s==="s"){const a=O.main==="a";K.push([a?"صافي المبيعات (ريال)":"القطع المباعة (الصافي)",fmt(T[O.main]),O.cmp?rtChg(T[O.main],a?T.ca:T.cq):""]);if(a)K.push(["القطع المباعة",fmt(T.q),O.cmp?rtChg(T.q,T.cq):""]);else K.push(["المرتجع",fmt(T.ret),""]);K.push([a?"متوسط اليوم (ريال)":"متوسط اليوم (قطعة)",fmt(T[O.main]/len),""]);K.push(["أكواد بيعت",fmt(T.nc),O.cmp?rtChg(T.nc,T.cnc):""])}
 else if(R.s==="b"){K.push(["الرصيد",fmt(T.on),""]);K.push(["أصناف فيها رصيد",fmt(T.n),""]);K.push(["أكواد فيها رصيد",fmt(T.nc),""]);K.push(["نفد وهو يُباع",fmt(T.out),""])}
 else if(R.s==="p"){K.push(["المشتريات (قطعة)",fmt(T.rc),O.cmp?rtChg(T.rc,T.crc):""]);K.push(["المرتجع للمورد",fmt(T.ret),""]);K.push(["أيام الاستلام",fmt(T.days),""]);K.push(["أكواد استُلمت",fmt(T.nc),""])}
 else{K.push(["قطع راكدة",fmt(T.on),""]);K.push(["سطور راكدة",fmt(T.n),""]);K.push(["أكواد",fmt(T.nc),""])}
 if(topT)K.push([topT[0],topT[1],topT[2]?`<i class="rp-mu">${E(topT[2])}</i>`:""]);return K}
function rtFiltered(O,R){const f=String(R.find||"").trim().toLowerCase();let rows=O.rows;
 if(f)rows=rows.filter(r=>rtTxt(O.g1,r).toLowerCase().indexOf(f)>=0||(O.g1==="c"&&String(nmOf(r.k)||"").toLowerCase().indexOf(f)>=0)||(r.sub&&r.sub.some(s=>rtTxt(O.g2,s).toLowerCase().indexOf(f)>=0)));
 if(R.so){const cols=rtColDefs(R,O),c=cols.find(x=>x[0]===R.so);if(c){const v=r=>{const x=c[2](r);return x==null?-1e18:x};rows=rows.slice().sort((a,b)=>(v(a)-v(b))*R.sd)}}
 return rows}
function rtXls(O,R,cols){
 const vis=cols.filter(x=>x.on),h1=RTGH[O.g1],h2=O.g2?RTGH[O.g2]:"",num=(c,r)=>{const v=c.d[2](r);return v==null||v!==v?"":c.d[3]==="p"||c.d[3]==="c"?Math.round(v*1000)/10:Math.round(v*100)/100};
 const head=[h1].concat(h2?[h2]:[],vis.map(c=>c.d[1]+(c.d[3]==="p"||c.d[3]==="c"?" %":"")));
 return {name:"تقرير-"+(rtS.find(x=>x[0]===R.s)||rtS[0])[2],head,rep:!(O.g1==="c"||O.g2==="c"),rows:()=>{const out=[];for(const r of rtFiltered(O,R)){if(O.g2&&r.sub){for(const s of r.sub)out.push([rtTxt(O.g1,r),rtTxt(O.g2,s)].concat(vis.map(c=>num(c,s))));out.push([rtTxt(O.g1,r),"المجموع"].concat(vis.map(c=>num(c,r))))}else out.push([rtTxt(O.g1,r)].concat(vis.map(c=>num(c,r))))}out.push(["الإجمالي"].concat(h2?[""]:[],vis.map(c=>num(c,O.tot))));return out}}}
function vRep(){
 const R=rtSt();if(R.u==="r"&&!X.sv)R.u="q";if(!X.sv&&R.u==="r")R.u="q";
 if(R.s==="s"&&X.sv&&VALS===0)valLoad(true).then(()=>{if(UI.tab==="rpt"&&ROOT)paint()});
 const P=rtPer(R),C2=rtCmpP(R,P),snapS=R.s==="b"||R.s==="z",nh=hidList(CFG).length,q=META&&META.q,live=QD&&QD.at&&Date.now()-QD.at<15*60000;
 const age=live?`<span class="gz-live"><i></i>مباشر من النظام · آخر تحديث ${E(lnAgo(QD.at))}</span>`:q&&q.at?`<span class="gz-live gz-off"><i></i>آخر تحديث ${E(lnAgo(q.at))}</span>`:"";
 const svd=rtsLoad();
 const top=`<div class="gz-top gz-g rp-top"><div class="gz-r1"><h2 class="gz-ttl">📑 التقارير</h2>${age}</div>
  <p class="rp-hint">اختر تقريراً جاهزاً، أو اضغط أي جزء من جملة التقرير لتغيّره.</p>
  <div class="rp-qs">${RTREADY.map(x=>`<button type="button" class="rp-q${R.rd===x[0]?" rp-on":""}" data-sk="rtrd" data-v="${x[0]}"><em aria-hidden="true">${x[1]}</em><b>${x[2]}</b><small>${RTDS[x[0]]||""}</small></button>`).join("")}</div>
  ${svd.length?`<div class="rp-rdy"><small class="rp-myl">⭐ تقاريري:</small>`+svd.map((x,i)=>`<span class="gz-chip rp-my${R.rd==="my"+i?" gz-on":""}"><a href="#" data-sk="rtld" data-i="${i}" data-notr>${E(x.n)}</a><button type="button" data-sk="rtdel" data-i="${i}" aria-label="احذف التقرير">✕</button></span>`).join("")+"</div>":""}</div>`;
 if(!DATA||!DATA.has){LASTX=null;return `<div class="gz-wrap">${top}${em("لا بيانات مخزون بعد.")}</div>`}
 // الفلاتر
 const stl=stores(0),nSt=R.st.length,codes=impParse(R.cq),one=codes.length===1&&DATA.code.has(codes[0])?DATA.code.get(codes[0]):null;
 const cls=one?[...new Set(one.map(k=>DATA.k[k][1]))].sort():[],szs=one?[...new Set(one.filter(k=>!R.cl||DATA.k[k][1]===R.cl).map(k=>DATA.k[k][2]))].sort((a,b)=>zk(a)-zk(b)):[];
 const perOpts=RTPER.filter(x=>!(snapS&&(x[0]==="pm"||x[0]==="ly"))).map(x=>`<option value="${x[0]}"${R.per===x[0]?" selected":""}>${snapS&&x[0]==="ytd"?"من أول السنة (ملف الكميات)":x[1]}</option>`).join("");
 const gOpts=(cur,ex,none)=>(none?`<option value="">— بلا —</option>`:"")+RP_G.filter(g=>g!==ex&&!(snapS&&g==="t")).map(g=>`<option value="${g}"${cur===g?" selected":""}>${rtG[g]}</option>`).join("");
 const seg=(k,arr)=>`<span class="rp-seg">${arr.map(x=>`<button type="button" class="${R[k]===x[0]?"rp-on":""}" data-sk="rtseg" data-k="${k}" data-v="${x[0]}">${x[1]}</button>`).join("")}</span>`;
 const anyF=nSt||R.vn||R.cq||R.cl||R.z,sub=rtS.find(x=>x[0]===R.s)||rtS[0],gl=k=>k==="t"?RTTBN[R.tb]||RTGH.t:RTGH[k];
 // جملة التقرير: كل جزء زر يفتح خطوته
 const sc=(v,ic,h,c)=>`<button type="button" class="rp-sc${c?" "+c:""}" data-sk="rted" data-v="${v}"><i aria-hidden="true">${ic}</i>${h}<u aria-hidden="true">▾</u></button>`;
 const cmT=R.s==="s"||R.s==="p"?(R.cmp==="y"?"مقابل السنة الماضية":R.cmp==="p"?"مقابل الفترة السابقة":"بلا مقارنة"):"";
 const perT=R.per==="c"?`<bdi dir="ltr" data-notr>${E(P.lb)}</bdi>`:`<span>${snapS&&R.per==="ytd"?"من أول السنة (ملف الكميات)":(RTPER.find(x=>x[0]===R.per)||RTPER[0])[1]}</span>`;
 const stT=nSt?(nSt===1?`<bdi dir="ltr" data-notr>${E(R.st[0])}</bdi>`:nSt===2?"<span>مخزنان</span>":`<b data-notr>${fmt(nSt)}</b><span>${nSt<=10?"مخازن":"مخزناً"}</span>`):"<span>كل المخازن</span>";
 const sen=`<div class="rp-sen"><span class="rp-sl">التقرير:</span>${sc("s",sub[1],`<span>${sub[2]}</span>`,"rp-son")}${sc("per","📅",perT)}${cmT?sc("cmp","↔",`<span>${cmT}</span>`,R.cmp?"":"rp-soff"):""}${sc("st","🏬",stT,nSt?"rp-sf":"")}${R.vn?sc("vn","🏷",`<span data-notr>${E(R.vn)}</span>`,"rp-sf"):""}${codes.length?sc("cq","🔢",`<bdi dir="ltr" data-notr>${E(R.cq)}${R.cl?" · "+E(R.cl):""}${R.z?" · "+E(R.z):""}</bdi>`,"rp-sf"):""}${sc("g","📊",`<span>حسب</span> <span>${gl(R.g1)}</span>${R.g2?` <span>ثم</span> <span>${gl(R.g2)}</span>`:""}`)}${R.s==="s"&&X.sv?sc("u","💰",`<span>${R.u==="r"?"بالريال":"بالقطع"}</span>`):""}<span class="sp"></span>${R.ed?"":`<button type="button" class="bt p rp-edb" data-sk="rted" data-v="" aria-expanded="false">✎ عدّل التقرير</button>`}</div>`;
 const stp=(n,k,t,h)=>`<div class="rp-stp" data-k="${k}"><span class="rp-n" aria-hidden="true">${n}</span><div class="rp-sb"><b class="rp-sh">${t}</b>${h}</div></div>`;
 const ed=R.ed?`<div class="rp-ed">${stp(1,"s","ماذا تريد أن ترى؟",`<div class="rp-subj" role="tablist">${rtS.map(s=>`<button type="button" role="tab" class="${R.s===s[0]?"rp-on":""}" data-sk="rts" data-v="${s[0]}">${s[1]} ${s[2]} <small>${s[3]}</small></button>`).join("")}<span class="rp-off" title="تُقرأ من Prism بعد تأكيد أعمدتها">🔄 التحويلات <small class="rp-wt">بانتظار البيانات</small></span></div>`)}
  ${stp(2,"per","أي فترة؟",`<div class="rp-row"><label class="rp-l">📅<select data-rp="per" id="rp-per" aria-label="الفترة">${perOpts}</select></label>${R.per==="c"?`<label class="rp-l">من<input type="date" data-rp="from" id="rp-from" value="${E(P.from)}"></label><label class="rp-l">إلى<input type="date" data-rp="to" id="rp-to" value="${E(P.to)}"></label>`:""}
  ${R.s==="s"||R.s==="p"?`<label class="rp-l">↔ قارن بـ<select data-rp="cmp" id="rp-cmp"><option value=""${!R.cmp?" selected":""}>بلا مقارنة</option><option value="y"${R.cmp==="y"?" selected":""}>نفس الفترة من السنة الماضية</option><option value="p"${R.cmp==="p"?" selected":""}>الفترة السابقة مباشرة</option></select></label>`:""}</div>`)}
  ${stp(3,"st","أي مخازن وأصناف؟",`<div class="rp-row"><button type="button" class="gz-chip${nSt?" gz-on":""}" data-sk="rtpan" data-v="st">🏬 ${nSt?(nSt===1?`<bdi dir="ltr" data-notr>${E(R.st[0])}</bdi>`:(nSt===2?"مخزنان":fmt(nSt)+(nSt<=10?" مخازن":" مخزناً"))):"كل المخازن ("+fmt(stl.length)+")"} ▾</button>
  <label class="rp-l">🏷<select data-rp="vn" id="rp-vn" aria-label="المورد">${opt(vendors(),R.vn,"كل الموردين")}</select></label>
  <label class="rp-l">🔢<input type="search" data-rp="cq" id="rp-cq" value="${E(R.cq)}" placeholder="كود أو بدايته: 13016 111" dir="ltr" autocomplete="off" list="stk-codes" aria-label="الكود"></label>
  ${one?`<label class="rp-l">اللون<select data-rp="cl" id="rp-cl">${opt(cls,R.cl,"كل الألوان")}</select></label><label class="rp-l">المقاس<select data-rp="z" id="rp-z">${opt(szs,R.z,"كل المقاسات")}</select></label>`:""}
  ${nh?`<button type="button" class="gz-chip${R.hid?" gz-chid":""}" data-sk="rthid" title="الأكواد المخفية من الإعدادات">${R.hid?"🚫 بلا الأكواد المخفية":"👁 مع الأكواد المخفية"} (<b data-notr>${fmt(nh)}</b>)</button>`:""}</div>${R.pan==="st"?`<div class="rp-pan"><div class="rp-pnh"><b>اختر المخازن</b><span class="sp"></span><button class="bt s" type="button" data-sk="rtsta" data-v="br">الفروع فقط</button><button class="bt s" type="button" data-sk="rtsta" data-v="">الكل</button><button class="bt p" type="button" data-sk="rtpan" data-v="">تم</button></div><div class="rp-stl">${stl.map(s=>`<label><input type="checkbox" data-rp="stx" value="${E(s)}"${R.st.indexOf(s)>=0?" checked":""}><bdi dir="ltr" data-notr>${E(s)}</bdi></label>`).join("")}</div></div>`:""}`)}
  ${stp(4,"g","كيف يُعرض؟",`<div class="rp-row rp-r2"><span class="rp-pr"><span class="rp-lb">جمّع حسب</span><select data-rp="g1" id="rp-g1" aria-label="جمّع حسب">${gOpts(R.g1,"",false)}</select></span><span class="rp-pr"><span class="rp-lb">ثم</span><select data-rp="g2" id="rp-g2" aria-label="ثم">${gOpts(R.g2,R.g1,true)}</select></span>
  ${R.s==="s"&&X.sv?`<span class="rp-pr"><span class="rp-lb">اعرض</span>${seg("u",[["r","بالريال"],["q","بالقطع"]])}</span>`:""}${(R.s==="s"||R.s==="p")?`<span class="rp-pr"><span class="rp-lb">الزمن</span>${seg("tb",RTTB)}</span>`:""}</div>`)}
  <div class="rp-edf">${anyF?`<button class="bt s" type="button" data-sk="rtclr">✕ مسح الفلاتر</button>`:""}<span class="sp"></span><button class="bt p" type="button" data-sk="rted" data-v="x">✓ تم</button></div></div>`:"";
 const flt=nt=>`<div class="gz-g rp-flt">${sen}${ed}${nt||""}</div>`;
 if(P.bad){LASTX=null;return `<div class="gz-wrap">${top}${flt()}${em("تاريخ البداية بعد تاريخ النهاية.")}</div>`}
 const O=rtCalc(R,P,C2);
 // ملاحظات المصدر والتغطية
 const notes=[];
 if(!snapS||!P.snap){const g0=gapNote({from:P.from,to:P.to});if(g0)notes.push(g0);if(C2&&!coverage(META,C2).ok)notes.push(`<div class="stk-rep w">⚠️ <span>فترة المقارنة غير مغطّاة كلها في ملفات التاريخ، فالتغيّر تقريبي.</span> <bdi dir="ltr" data-notr>${E("⁦"+C2.from+" → "+C2.to+"⁩")}</bdi></div>`)}
 if(R.s==="s"&&R.u==="r"&&X.sv){if(VALS===1||VALS===0)notes.push(`<div class="stk-rep">جاري تحميل المبيعات بالريال…</div>`);else if(VALS===3)notes.push(`<div class="stk-rep r">تعذّرت قراءة المبيعات بالريال. <button class="bt s" type="button" data-sk="vretry">أعد المحاولة</button></div>`);else if(O.valWhy==="none")notes.push(`<div class="stk-rep w">لم تصل المبيعات بالريال بعد، فالتقرير بالقطع.</div>`);else if(O.valWhy==="flt"||O.valWhy==="grp")notes.push(`<div class="stk-rep w">💰 الريال متاح لكل مخزن ولكل يوم فقط (هكذا يصل من النظام)، فمع ${O.valWhy==="flt"?"فلتر الكود أو المورد أو اللون أو المقاس":"التجميع بالكود أو الصنف أو المورد"} يُعرض التقرير بالقطع.</div>`);else notes.push(`<div class="stk-rep">💰 <span>المبيعات بالريال</span> <span>${E(valTxT(P.from,P.to))}</span> <span>وبعد المرتجع.</span>${R.hid&&nh?" <span>ويشمل الريال كل الأكواد حتى المخفية، لأن ملف القيمة بلا أكواد.</span>":""}</div>`)}
 if(O.bad.length)notes.push(`<div class="stk-rep w">لا يوجد كود يبدأ بـ: <b data-notr dir="ltr">${E(O.bad.slice(0,10).join(" · "))}</b></div>`);
 const K=rtKpis(O,R),kp=`<div class="rp-kp">${K.map((k,i)=>`<div class="gz-g rp-k${i?"":" rp-k1"}"><small>${E(k[0])}</small><b data-notr dir="auto">${E(k[1])}</b>${k[2]||""}</div>`).join("")}</div>`;
 const IN=rtIns(O,R),mid=`<div class="rp-mid">${rtChart(O,R)}<div class="rp-cd2 gz-g"><h3>🐺 ملاحظات ذيب على التقرير</h3><p>تُحسب من نفس أرقام الجدول</p><div class="rp-ins">${IN.length?IN.map(x=>`<div class="rp-in"><em>${x[0]}</em><span>${x[1]}</span></div>`).join(""):`<div class="rp-in"><em>💬</em><span>لا ملاحظات على هذا التقرير. جرّب المقارنة بفترة أخرى.</span></div>`}</div></div></div>`;
 // الجدول
 const cols=rtCols(R,O),vis=cols.filter(x=>x.on),rows=rtFiltered(O,R),lim=R.lim||100,mv=Math.max(1,...O.rows.map(r=>Math.abs(N(r[O.main])))),first=vis[0];
 const cell=(c,r,isT,bar)=>{const v=c.d[2](r),t=c.d[3];return `<td class="n${t==="c"&&v!=null?(v>=0?" rp-up":" rp-dn"):""}">${bar&&c===first&&!isT&&v!=null?`<span class="rp-bar" style="width:${Math.max(2,Math.round(Math.abs(v)/mv*70))}px"></span>`:""}${c===first?`<b>${rtF(t,v)}</b>`:rtF(t,v)}</td>`};
 const th=`<thead><tr><th>${RTGH[O.g1]}</th>${vis.map(c=>`<th class="n${R.so===c.d[0]?" rp-so":""}"><a href="#" data-sk="rtsort" data-v="${c.d[0]}">${E(c.d[1])}${R.so===c.d[0]?(R.sd>0?" ▲":" ▼"):""}</a></th>`).join("")}</tr></thead>`;
 const body=rows.slice(0,lim).map(r=>{const op=!!(O.g2&&r.sub&&R.open[String(r.k)]);let h=`<tr class="${O.g2&&r.sub?(op?"rp-ex":"rp-cl"):""}"${O.g2&&r.sub?` data-sk="rtx" data-v="${E(String(r.k))}"`:""}><td class="rp-g1">${O.g2&&r.sub?`<span class="rp-tw">${op?"▾":"▸"}</span>`:""}${rtLbl(O.g1,r,O.tb)}${O.g2&&r.subN?` <small class="rp-mu">${fmt(r.subN)} ${RTPL[O.g2]}</small>`:""}</td>${vis.map(c=>cell(c,r,false,true)).join("")}</tr>`;
  if(op){const S=r.sub.slice(0,60);h+=S.map(s=>`<tr class="rp-sub"><td>${rtLbl(O.g2,s,O.tb)}</td>${vis.map(c=>{const v=c===vis.find(x=>x.d[0]==="sh")?(T0=>T0?s[O.main]/T0:null)(O.tot[O.main]):c.d[2](s);return `<td class="n${c.d[3]==="c"&&v!=null?(v>=0?" rp-up":" rp-dn"):""}">${rtF(c.d[3],v)}</td>`}).join("")}</tr>`).join("")+(r.sub.length>60?`<tr class="rp-sub"><td colspan="${vis.length+1}"><small>معروض 60 من ${fmt(r.sub.length)}، الكل في «إكسل».</small></td></tr>`:"")}return h}).join("");
 const foot=`<tfoot><tr><td>الإجمالي${O.g1!=="t"?` (${fmt(O.rows.length)})`:""}</td>${vis.map(c=>cell(c,O.tot,true,false)).join("")}</tr></tfoot>`;
 const menu=R.cm?`<div class="rp-menu"><h4>اختر الأعمدة الظاهرة ورتّبها</h4>${cols.map((c,i)=>`<div class="rp-mi" draggable="true" data-rpc="${c.d[0]}"><label><input type="checkbox" data-rp="colv" value="${c.d[0]}"${c.on?" checked":""}>${E(c.d[1])}</label><span class="rp-mv"><button type="button" data-sk="rtcmv" data-v="${c.d[0]}" data-d="-1" aria-label="قدّم العمود"${i?"":" disabled"}>▲</button><button type="button" data-sk="rtcmv" data-v="${c.d[0]}" data-d="1" aria-label="أخّر العمود"${i<cols.length-1?"":" disabled"}>▼</button></span><span class="rp-dr" aria-hidden="true">⠿</span></div>`).join("")}<div class="rp-mft"><button class="bt s" type="button" data-sk="rtcdef">الافتراضي</button><span class="sp"></span><button class="bt p" type="button" data-sk="rtcm">تم</button></div></div>`:"";
 const ttl=(rtS.find(x=>x[0]===R.s)||rtS[0])[2]+" حسب "+RTGH[O.g1]+(O.g2?" ثم "+RTGH[O.g2]:"");
 const tbx=`<div class="gz-g rp-tbx"><div class="rp-tbh"><h3>${E(ttl)}</h3><small>${fmt(rows.length)} صفاً${O.g2?" · اضغط الصف لتفتح تفاصيله":""}</small><span class="sp"></span>${O.g2?`<button class="bt s" type="button" data-sk="rtxa">${Object.keys(R.open).length?"أغلق الكل":"افتح أول 10"}</button>`:""}<input type="search" class="rp-find" data-rp="find" id="rp-find" value="${E(R.find)}" placeholder="🔍 بحث في الجدول" aria-label="بحث في الجدول"><button class="bt${R.cm?" p":""}" type="button" data-sk="rtcm">☰ الأعمدة (${fmt(vis.length)} من ${fmt(cols.length)})</button><span class="rp-acts"><button class="bt s" type="button" data-sk="rtsave">⭐ احفظ التقرير</button><button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button><button class="bt p" type="button" data-sk="rtprn">🖨 طباعة</button></span></div>${menu}
  ${rows.length?`<div class="rp-tw2"><table class="rp-t">${th}<tbody>${body}</tbody>${foot}</table></div>${rows.length>lim?`<button class="bt stk-more" type="button" data-sk="rtmore">عرض المزيد (${fmt(rows.length-lim)} صف آخر)</button>`:""}`:`<div class="stk-em">لا بيانات بهذه الشروط.</div>`}</div>`;
 LASTX=rtXls(O,R,cols);RTLAST={O,R,P,cols,K,IN,ttl};
 return `<div class="gz-wrap rp-wrap">${top}${flt(notes.length?`<div class="rp-nts">${notes.join("")}</div>`:"")}${kp}${mid}${tbx}</div>`;
}
let RTLAST=null;
// 🖨 الطباعة بشعار تاسومة: رأس ملوّن، الفلاتر، الأرقام، الجدول (والتفاصيل المفتوحة)، ومن طبع ومتى
function rtPrint(){
 const tell=m=>{if(X&&X.toast)X.toast(m)},pa=document.getElementById("pa");if(!RTLAST||!pa){tell("لا شيء للطباعة");return}
 const L=RTLAST,O=L.O,R=L.R,vis=L.cols.filter(x=>x.on),rows=rtFiltered(O,R);if(!rows.length){tell("لا شيء للطباعة");return}
 if(rows.length>600&&!confirm("الجدول "+rows.length+" صفاً. أتطبعه كله؟"))return;
 const pills=[L.P.snap?L.P.lb:"الفترة: "+L.P.lb];if(O.cmp)pills.push("قارن بـ: ⁦"+O.cmp.from+" → "+O.cmp.to+"⁩");pills.push(R.st.length?"المخازن: "+R.st.join("، "):R.xs&&(CFG.ex||[]).length?"كل المخازن عدا "+(CFG.ex||[]).slice(0,3).join("، "):"كل المخازن");if(R.vn)pills.push("المورد: "+R.vn);if(R.cq)pills.push("الكود: "+R.cq);if(R.cl)pills.push("اللون: "+R.cl);if(R.z)pills.push("المقاس: "+R.z);if(R.hid&&hidList(CFG).length)pills.push("بلا الأكواد المخفية");if(R.s==="s")pills.push(O.main==="a"?"بالريال "+valTxT(L.P.from,L.P.to):"بالقطع");
 const td=(c,r)=>{const v=c.d[2](r);return `<td class="n">${E(rtF(c.d[3],v))}</td>`},me=X&&X.me&&X.me.n?String(X.me.n).slice(0,60):"";
 const now=new Date(),stamp=today()+" "+p2(now.getHours())+":"+p2(now.getMinutes());
 pa.className="stkrp";
 pa.innerHTML=`<div class="rph"><img src="icon-192.png" alt=""><div class="rpco"><b>شركة تاسومة للتجارة</b><small>TASOOMA · تحليل المخزون</small></div><div class="rptt"><b>${E(L.ttl)}</b><small>${E(L.P.lb)}</small></div></div><div class="rpbar"></div>
 <div class="rppm">${pills.map(x=>`<span>${E(x)}</span>`).join("")}</div>
 <div class="rppk">${L.K.slice(0,4).map(k=>`<div><small>${E(k[0])}</small><b>${E(k[1])}</b></div>`).join("")}</div>
 <table class="rppt"><thead><tr><th>${E(RTGH[O.g1])}</th>${vis.map(c=>`<th>${E(c.d[1])}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>{let h=`<tr><td><b>${E(rtTxt(O.g1,r))}</b>${O.g1==="c"&&nmOf(r.k)?" · "+E(nmOf(r.k)):""}</td>${vis.map(c=>td(c,r)).join("")}</tr>`;if(O.g2&&r.sub&&R.open[String(r.k)])h+=r.sub.slice(0,60).map(s=>`<tr class="rps"><td>${E(rtTxt(O.g2,s))}${O.g2==="c"&&nmOf(s.k)?" · "+E(nmOf(s.k)):""}</td>${vis.map(c=>c.d[0]==="sh"?`<td class="n">${E(rtF("p",O.tot[O.main]?s[O.main]/O.tot[O.main]:null))}</td>`:td(c,s)).join("")}</tr>`).join("");return h}).join("")}</tbody><tfoot><tr><td>الإجمالي</td>${vis.map(c=>td(c,O.tot)).join("")}</tr></tfoot></table>
 ${L.IN.length?`<div class="rpin"><b>ملاحظات ذيب</b><ul>${L.IN.map(x=>`<li>${x[1].replace(/<[^>]+>/g,"")}</li>`).join("")}</ul></div>`:""}
 <div class="rpf"><span>طُبع من منصة تاسومة · ${E(stamp)}${me?" · "+E(me):""}</span><span>© شركة تاسومة للتجارة</span></div>`;
 const off=()=>{pa.className="";window.removeEventListener("afterprint",off)};window.addEventListener("afterprint",off);setTimeout(()=>window.print(),120);
}
// تغيير خانة في الفلاتر
function rtSet(t){
 const R=rtSt(),k=t.dataset.rp,v=t.value;
 if(k==="stx"){const s=String(v);R.st=R.st.filter(x=>x!==s);if(t.checked)R.st.push(s);R.rd="";rtC.k="";return true}
 if(k==="colv"){const O=RTLAST&&RTLAST.O;if(!O)return false;const L=rtCols(R,O),c=L.find(x=>x.d[0]===v);if(c){c.on=!!t.checked;if(!L.some(x=>x.on))c.on=true;rtcPut(R,L)}return true}
 if(k==="find"){R.find=v;R.lim=100;return true}
 if(k==="from"||k==="to"){if(v&&(v<"2000-01-01"||v>"2100-12-31"))return false;R[k]=v;R.rd="";return true}
 if(k==="per"){R.per=v;if(v==="c"){const P=rtPer(Object.assign({},R,{per:"m"}));if(!R.from)R.from=P.from;if(!R.to)R.to=P.to}}
 else if(k==="g1"){R.g1=v;if(R.g2===v)R.g2="";R.open={};R.so=""}
 else if(k==="g2"){R.g2=v;R.open={}}
 else if(k==="cq"){R.cq=impParse(v).join(" ");R.cl="";R.z=""}
 else if(k==="cl"){R.cl=v;R.z=""}
 else R[k]=v;
 R.rd="";R.lim=100;return true;
}
function rtClick(a,t,e){
 const R=rtSt();
 if(a==="rts"){const s=t.dataset.v;if(R.s===s)return;R.s=s;R.rd="";R.so="";R.open={};R.cm=false;if((s==="b"||s==="z")&&(R.per==="pm"||R.per==="ly"))R.per="ytd";if((s==="b"||s==="z")&&R.g1==="t")R.g1="st";if((s==="b"||s==="z")&&R.g2==="t")R.g2=""}
 else if(a==="rtrd"){const x=RTREADY.find(y=>y[0]===t.dataset.v);if(x)rtApply(x[3],x[0])}
 else if(a==="rtld"){e.preventDefault();const x=rtsLoad()[N(t.dataset.i)];if(x)rtApply(x.r,"my"+N(t.dataset.i))}
 else if(a==="rtdel"){const i=N(t.dataset.i),x=rtsLoad()[i];if(!x||!confirm("حذف التقرير المحفوظ «"+x.n+"»؟"))return;RTSV.splice(i,1);rtsSave();if(R.rd==="my"+i)R.rd=""}
 else if(a==="rtsave"){const L=rtsLoad();if(L.length>=20){if(X.toast)X.toast("الحد 20 تقريراً محفوظاً. احذف واحداً أولاً");return}const n=prompt("اسم التقرير (يُحفظ على هذا الجهاز):",(RTLAST&&RTLAST.ttl)||"");if(n==null)return;const nm=String(n).trim().slice(0,40);if(!nm)return;L.push({n:nm,r:rtPick(R)});rtsSave();R.rd="my"+(L.length-1);if(X.toast)X.toast("⭐ حُفظ التقرير «"+nm+"»")}
 else if(a==="rted"){const v=t.dataset.v||"";if(v==="x"){R.ed=0;R.pan="";paint(false);return}
  R.ed=1;if(v==="st")R.pan="st";paint(false);
  const k=v==="cmp"?"per":v==="vn"||v==="cq"?"st":v==="u"?"g":v,box=k?ROOT.querySelector('.rp-stp[data-k="'+k+'"]'):ROOT.querySelector(".rp-ed");
  const el=v==="per"?g("rp-per"):v==="cmp"?g("rp-cmp"):v==="vn"?g("rp-vn"):v==="cq"?g("rp-cq"):v==="g"?g("rp-g1"):box&&box.querySelector(".rp-on,select,input");
  if(box){if(k){box.classList.add("rp-fl");setTimeout(()=>box.classList.remove("rp-fl"),1400)}try{box.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(e){}}
  if(el&&el.focus)try{el.focus({preventScroll:true})}catch(e){}
  return}
 else if(a==="rtpan"){R.pan=R.pan===t.dataset.v?"":t.dataset.v}
 else if(a==="rtsta"){R.st=t.dataset.v==="br"?stores(1).filter(s=>isBr(s)):[];R.rd=""}
 else if(a==="rthid"){R.hid=R.hid?0:1;R.rd=""}
 else if(a==="rtclr"){R.st=[];R.vn="";R.cq="";R.cl="";R.z="";R.rd="";R.pan=""}
 else if(a==="rtseg"){const k=t.dataset.k,sx=!!SXK[UI.tab];if(k!=="u"&&k!=="tb"&&!(sx&&(k==="g1"||k==="cmp"||k==="zp")))return;R[k]=t.dataset.v;R.rd="";if(sx&&(k==="g1"||k==="zp")){R.open={};R.so="";R.lim=100}}
 else if(a==="rtx"){if(e.target.closest("a"))return;const k=t.dataset.v;if(R.open[k])delete R.open[k];else R.open[k]=1;paint(false);return}
 else if(a==="rtxa"){if(Object.keys(R.open).length)R.open={};else if(RTLAST)rtFiltered(RTLAST.O,R).slice(0,10).forEach(r=>{R.open[String(r.k)]=1})}
 else if(a==="rtsort"){e.preventDefault();const v=t.dataset.v;if(R.so===v){if(R.sd<0)R.sd=1;else{R.so="";R.sd=-1}}else{R.so=v;R.sd=-1}}
 else if(a==="rtcm"){R.cm=!R.cm}
 else if(a==="rtcdef"){delete rtcLoad()[R.s];rtcSave()}
 else if(a==="rtcmv"){if(!RTLAST)return;const L=rtCols(R,RTLAST.O),i=L.findIndex(x=>x.d[0]===t.dataset.v),j=i+N(t.dataset.d);if(i<0||j<0||j>=L.length)return;const x=L[i];L[i]=L[j];L[j]=x;rtcPut(R,L)}
 else if(a==="rtmore"){R.lim=(R.lim||100)+200}
 else if(a==="rtprn"){rtPrint();return}
 else return;
 paint(false)}
// سحب الأعمدة في قائمة الأعمدة
let RTDG="";
function rtDrop(from,to,after){const R=rtSt();if(!RTLAST||from===to)return;const L=rtCols(R,RTLAST.O),i=L.findIndex(x=>x.d[0]===from);if(i<0)return;const x=L.splice(i,1)[0],j=L.findIndex(y=>y.d[0]===to);if(j<0)return;L.splice(j+(after?1:0),0,x);rtcPut(R,L);paint(false)}
/* ============ (v421) 🧭 تحليل المخزون على 4 أساسيات (طلب مدير محمد: «زحمة… ركّز على الكمية والمبيعات والمشتريات والاستلامات»؛ المعاينة preview-v421b-stock.html)
   5 أقسام بدل 7 (SECS): الملخّص · الرصيد · المبيعات · المشتريات · الاستلامات، والإعدادات تحت ⚙، والبحث فوق.
   «اللوحة» و«التقارير» خرجتا من القائمة (كودهما باقٍ لحين مرحلة التنظيف): الملخّص 4 كروت + السندات، وكل قسم هو تقريره (قارن بـ، إكسل، طباعة) على محرك repCalc نفسه.
   الفلاتر العامة فوق الصفحات الرئيسية (SXMAIN): الفترة UI.gp والفرع UI.st، و«فلاتر أخرى»: المورد UI.vn والكود UI.q وأكواد أختارها.
   الصفحات التي لها فلاترها (نواقص بالتفصيل، التحويلات، الشراء المقترح، نفد من المستودع…) كما هي داخل أقسامها */
const SXMAIN=["home","bal","stl","sal","prc","slp"],SXPER=["sum","bal","sal","prc"],SXP=["sum","bal","stl","sal","prc"];
const SXK={sal:"s",prc:"p",bal:"b",stl:"z"};
const SXOLD=["dash","plan","rpt","best","sales","val","pur","stale"];
const SXNONE="__none__",sxW=(n,w)=>n===1?w[0]:n===2?w[1]:n===0||n>=3&&n<=10||n%100>=3&&n%100<=10?w[2]:w[3];
// المخازن داخل التحليل (بلا «مخازن خارج التحليل» في القواعد) لما لا يُختار فرع
const sxAll=()=>{const ex=new Set(CFG.ex||[]);return ex.size&&DATA?DATA.st.filter(s=>!ex.has(s)):null};
const sxStores=()=>{const ex=new Set(CFG.ex||[]),L=stores().filter(s=>!ex.has(s));if(UI.st&&L.indexOf(UI.st)<0)L.unshift(UI.st);return L};
// الكود (أو بدايته) + «أكواد أختارها» ← قائمة أكواد repCalc
function sxCq(){const M=mycGet(),my=M.on&&M.L.length?M.L:null,q=String(UI.q||"").trim();
 if(!my)return q?impParse(q).join(" "):"";const lq=q.toLowerCase(),L=q?my.filter(c=>String(c).toLowerCase().indexOf(lq)>=0):my;return L.length?L.join(" "):SXNONE}
const sxDays=(f,t)=>Math.round((new Date(t+"T12:00:00")-new Date(f+"T12:00:00"))/864e5)+1;
const sxLong=R=>{const P=rtPer(R);return !P.snap&&!P.bad&&sxDays(P.from,P.to)>62};
// حالة كل صفحة (اعرض حسب، قارن بـ، الوحدة، الترتيب، المفتوح) + الفلاتر العامة وقت الرسم
function sxR(k){UI.sx=UI.sx||{};let R=UI.sx[k];
 if(!R){R=rtDef();R.s=k;R.g1=k==="p"?"v":k==="s"?"t":"st";R.cmp=k==="s"||k==="p"?"y":"";R.zp="ytd";R.cl="";R.z="";UI.sx[k]=R}
 if(k==="z"){R.per=R.zp==="90"||R.zp==="30"?R.zp:"ytd";R.from="";R.to=""}
 else{R.per=UI.gp||"m";R.from=UI.gf||"";R.to=UI.gt||"";if(R.per==="c"&&!(R.from&&R.to&&R.from<=R.to)){const P0=rtPer(Object.assign({},R,{per:"m"}));R.from=R.from||P0.from;R.to=R.to||P0.to}}
 R.st=UI.st?[UI.st]:[];R.xs=UI.st?null:sxAll();R.vn=UI.vn||"";R.cq=sxCq();R.hid=1;if(!R.cq||R.cq.indexOf(" ")>=0){R.cl="";R.z=""}
 if(R.u==="r"&&!X.sv)R.u="q";
 // الفرع والمورد يُفتحان على أكوادهما (ما عدا المبيعات بالريال حسب الفرع: الريال لكل فرع فقط)
 R.g2=(R.g1==="st"||R.g1==="v")&&!(k==="s"&&R.u==="r"&&R.g1==="st")?"c":"";
 // الزمن: أيام، وشهور لو الفترة أطول من شهرين
 if(R.g1==="t")R.tb=sxLong(R)?"m":"d";
 return R}
// حساب repCalc بذاكرة صغيرة (الملخّص يحسب 3 مواضيع في كل رسم)
let SXC={D:null,m:new Map()};
function sxCalc(R,P,C2){
 const val=R.s==="s"&&X.sv&&VALS===2&&VALR.length?VALR:null,st=R.st&&R.st.length?R.st:(R.xs||[]);
 const o={subj:R.s,from:P.snap?"":P.from,to:P.snap?"":P.to,cmp:C2,st,vn:R.vn,codes:impParse(R.cq),cl:R.cl,z:R.z,hid:R.hid?1:0,g1:R.g1,g2:R.g2,tb:R.tb,unit:R.u,min:""};
 const k=JSON.stringify(o)+"|"+Object.keys(DATA.d).length+"|"+DATA.q.length+"|"+(QD&&QD.at||0)+"|"+(val?val.length:0)+"|"+hidList(CFG).length+"|"+DATA.k.length;
 if(SXC.D!==DATA)SXC={D:DATA,m:new Map()};const hit=SXC.m.get(k);if(hit)return hit;
 o.val=val;const O=repCalc(DATA,CFG,o);O.bad=(O.bad||[]).filter(b=>b!==SXNONE);if(SXC.m.size>=8)SXC.m.delete(SXC.m.keys().next().value);SXC.m.set(k,O);return O}
// التبويبات القديمة ← الجديدة بنفس فلاترها (روابط «اسأل» وأزرار الصفحات القديمة والقائمة الجانبية)
function sxFromOld(t){
 const cu=(f,to)=>{if(f&&to&&f<=to){UI.gp="c";UI.gf=f;UI.gt=to;return true}return false},rs=R=>{R.so="";R.open={};R.lim=100;return R};
 if(t==="dash"){UI.tab="sum";return}
 if(t==="plan"){UI.tab="home";return}
 if(t==="rpt"){const R0=UI.rp;UI.tab=R0&&R0.s==="b"?"bal":R0&&R0.s==="z"?"stl":R0&&R0.s==="p"?"prc":"sal";return}
 if(t==="best"){const R=rs(sxR("s"));R.g1="c";UI.tab="sal";return}
 if(t==="sales"){const R=rs(sxR("s"));if(!cu(UI.from,UI.to))UI.gp="30";if(UI.code){UI.q=UI.code;R.g1="t";R.cl=UI.cl||"";R.z=UI.sz||""}else R.g1="st";UI.tab="sal";return}
 if(t==="val"){const R=rs(sxR("s"));if(!cu(UI.vf,UI.vt))UI.gp="m";if(UI.vs){const s0=stores().find(s=>cd(s)===cd(UI.vs));if(s0)UI.st=s0}R.g1="st";R.u="r";UI.tab="sal";return}
 if(t==="pur"){const R=rs(sxR("p"));if(!cu(UI.pf,UI.pt))UI.gp="90";if(UI.code){UI.q=UI.code;R.g1="t";R.cl=UI.cl||"";R.z=UI.sz||""}else R.g1="v";UI.tab="prc";return}
 if(t==="stale"){const R=rs(sxR("z"));R.zp="ytd";UI.tab="stl";return}
}
// الشهور اللازمة لصفحة جديدة: الفترة وفترة المقارنة وحدهما (لا كل ما بينهما)
function sxMonths(h){const out=new Set(),add=(f,t)=>{if(f&&t&&f<=t)months(f,t).forEach(m=>out.add(m))};if(h)add(h.from,h.to);
 const L=UI.tab==="sum"?[sxSumR("s"),sxSumR("p")]:[sxR(SXK[UI.tab])];
 for(const R of L){const P=rtPer(R);if(P.snap||P.bad)continue;add(P.from,P.to);const C2=rtCmpP(R,P);if(C2)add(C2.from,C2.to)}
 return [...out].filter(ym=>META&&META.d&&META.d[ym]&&!DATA.d[ym]&&!MFAIL[ym])}
// ======== الرأس: البحث + 🚨 + ⚙، الفلاتر العامة، الأقسام الخمسة وصفحات القسم ========
function sxCnt(id){try{
 if(id==="home"){const c=gzCalc().cat,n=c.a.n+c.b.n+c.c.n;return n?` <b class="sx-cn" data-notr>${fmt(n)}</b>`:""}
 if(id==="buy"&&!UI.vn&&!UI.q){const H=dashCalc(),n=H.R&&H.R.rows?H.R.rows.length:0;return n?` <b class="sx-cn" data-notr>${fmt(n)}</b>`:""}
 if(id==="slp"&&SLP&&SLP.at){const n=slpCalc().L.length;return n?` <b class="sx-cn" data-notr>${fmt(n)}</b>`:""}
}catch(e){}return ""}
// ======== 🔎 (v422، فلاتر v423) رصيد الكود: تكتب الكود فيظهر رصيد كل لون ومقاس في المستودع وفي كل فرع ========
function vCod(){
 const code=String(UI.code||"").trim(),ids=code?(DATA.code.get(code)||[]):[];
 if(!code){LASTX=null;return `<div class="stk-pan"><div class="stk-em">اكتب الكود في البحث فوق، فيظهر رصيد كل لون ومقاس منه في المستودع وفي كل فرع.</div></div>`}
 if(!ids.length){LASTX=null;return `<div class="stk-pan"><div class="stk-em">الكود <b data-notr dir="ltr">${E(code)}</b> غير موجود في ملف الكميات.</div></div>`}
 if(UI._cc!==code){UI._cc=code;UI.scl="";UI.scb="";UI.scz=""}
 // G: لون ← {z: المقاسات، s: مخزن ← (مقاس ← رصيد)، t: إجمالي اللون}. المخازن خارج التحليل لا تظهر (المستودع يظهر دائماً).
 const wh=DATA.sti.get(CFG.wh),ex=exSet(CFG,DATA),G=new Map(),AZ=new Set(),AS=new Set();
 for(const ki of ids){const x=DATA.k[ki],a=DATA.q[ki],c=String(x[1]||""),z=String(x[2]||"");let g0=G.get(c);if(!g0){g0={z:new Set(),s:new Map(),t:0};G.set(c,g0)}g0.z.add(z);AZ.add(z);if(!a)continue;
  for(let j=0;j<a.length;j+=4){const ti=a[j];if(ti!==wh&&ex.has(ti))continue;const on=N(a[j+1]);let m=g0.s.get(ti);if(!m){m=new Map();g0.s.set(ti,m)}m.set(z,(m.get(z)||0)+on);g0.t+=on;AS.add(ti)}}
 let tw=0,tb=0;G.forEach(g0=>g0.s.forEach((m,ti)=>m.forEach(v=>{if(ti===wh)tw+=v;else tb+=v})));
 const cols=[...G.keys()].sort((p,r)=>G.get(r).t-G.get(p).t||(p<r?-1:1)),sel=UI.scl&&G.has(UI.scl)?UI.scl:"",nm=nmOf(code),nb=n=>`<b data-notr dir="ltr">${fmt(n)}</b>`,stN=ti=>String(DATA.st[ti]||"");
 const SL=[...AS].map(stN).sort(),ZL=[...AZ].sort((p,r)=>zk(p)-zk(r)||(p<r?-1:1)),fb=UI.scb&&SL.indexOf(UI.scb)>=0?UI.scb:"",fz=UI.scz&&AZ.has(UI.scz)?UI.scz:"",nz=!!UI.scn;
 const head=`<div class="stk-card scd-hd"><div class="scd-ttl"><h3 data-notr><bdi dir="ltr">${E(code)}</bdi>${nm?` <small>${E(nm)}</small>`:""}</h3><div class="scd-act"><button class="bt s" type="button" data-sk="tab" data-t="item">📊 التحليل الكامل للكود</button><button class="bt s" type="button" data-sk="prn">🖨 طباعة</button><button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button></div></div><div class="stk-sum scd-sum"><span>${nb(tw+tb)}قطعة إجمالي الرصيد</span><span>${nb(tw)}في المستودع</span><span>${nb(tb)}في الفروع</span></div></div>`;
 const chips=cols.length>1?`<div class="scd-cls" role="tablist" aria-label="الألوان"><button type="button" role="tab" aria-selected="${sel?"false":"true"}" class="gz-chip${sel?"":" gz-on"}" data-sk="scdc" data-v="">كل الألوان <b data-notr>${fmt(cols.length)}</b></button>${cols.map(c=>`<button type="button" role="tab" aria-selected="${sel===c?"true":"false"}" class="gz-chip${sel===c?" gz-on":""}" data-sk="scdc" data-v="${E(c)}"><bdi dir="ltr" data-notr>${E(c||"—")}</bdi> <b data-notr>${fmt(G.get(c).t)}</b></button>`).join("")}</div>`:"";
 const flt=`<div class="gz-flt scd-flt"><label>🏬<select data-sf="scb" id="stk-scb" aria-label="الفرع">${opt(SL,fb,"كل الفروع")}</select></label><label>📏<select data-sf="scz" id="stk-scz" aria-label="المقاس">${opt(ZL,fz,"كل المقاسات")}</select></label><label class="scd-ck"><input type="checkbox" data-sf="scn" id="stk-scn"${nz?" checked":""}> <span>الفروع التي بها رصيد فقط</span></label>${fb||fz||nz?`<button class="bt s stk-fx" type="button" data-sk="fclr2">✕ مسح الفلاتر</button>`:""}</div>`;
 const cell=v=>v>0?`<td class="n">${fmt(v)}</td>`:v<0?`<td class="n scd-neg">${fmt(v)}</td>`:`<td class="n scd-z">·</td>`;
 const rowsOf=c=>{const g0=G.get(c),Z=[...g0.z].filter(z=>!fz||z===fz).sort((p,r)=>zk(p)-zk(r)||(p<r?-1:1));
  const R=[...g0.s.keys()].filter(ti=>!fb||stN(ti)===fb).map(ti=>{const m=g0.s.get(ti);let t=0;Z.forEach(z=>{t+=m.get(z)||0});return {ti,m,t}}).filter(r=>!nz||r.t>0).sort((p,r)=>(p.ti===wh?-1:r.ti===wh?1:0)||r.t-p.t||(stN(p.ti)<stN(r.ti)?-1:1));return {Z,R}};
 const tbl=c=>{const o=rowsOf(c),Z=o.Z,R=o.R;if(!Z.length||!R.length)return "";
  const tot=new Map();let gt=0;R.forEach(r=>{gt+=r.t;Z.forEach(z=>tot.set(z,(tot.get(z)||0)+(r.m.get(z)||0)))});const nBr=R.filter(r=>r.ti!==wh&&r.t>0).length;
  return `<div class="stk-pan scd-pan"><h3 class="stk-ph"><bdi dir="ltr" data-notr>${E(c||"—")}</bdi> · ${nb(gt)} قطعة <small>الفروع التي عندها رصيد: ${nb(nBr)}</small></h3><div class="tw"><table class="stk-t scd-t"><thead><tr><th>المخزن</th>${Z.map(z=>`<th class="n" data-notr dir="ltr">${E(z||"—")}</th>`).join("")}<th class="n">الإجمالي</th></tr></thead><tbody>${R.map(r=>`<tr${r.ti===wh?' class="whr"':""}><td data-notr dir="ltr">${E(stN(r.ti))}</td>${Z.map(z=>cell(r.m.get(z)||0)).join("")}<td class="n"><b>${fmt(r.t)}</b></td></tr>`).join("")}</tbody><tfoot><tr class="scd-tot"><td>الإجمالي</td>${Z.map(z=>`<td class="n">${fmt(tot.get(z)||0)}</td>`).join("")}<td class="n">${fmt(gt)}</td></tr></tfoot></table></div></div>`};
 LASTX={name:"رصيد-كود-"+code,head:["الكود","اللون","المقاس","المخزن","الرصيد"],rows:()=>{const out=[];(sel?[sel]:cols).forEach(c=>{const o=rowsOf(c);o.R.forEach(r=>{o.Z.forEach(z=>{const v=r.m.get(z)||0;if(v)out.push([code,c,z,stN(r.ti),v])})})});return out},prn:{ttl:"رصيد الكود "+code+(sel?" · "+sel:"")+(fb?" · "+fb:""),sub:fmt(tw+tb)+" قطعة · المستودع "+fmt(tw)+" · الفروع "+fmt(tb)}};
 const body=(sel?[sel]:cols).map(tbl).join("");
 return head+chips+flt+(body||`<div class="stk-pan"><div class="stk-em">لا رصيد بهذه الفلاتر.</div></div>`)+`<p class="stk-src scd-note">تظهر الفروع التي وصلها هذا اللون، والنقطة · تعني أن رصيدها صفر.</p>`;
}
const SXLB={home:"🧺 طلبات الفروع اليوم",need:"📋 النواقص بالتفصيل",tr:"🔄 التحويلات بالتفصيل",myt:"⭐ الأدوات الثلاث",item:"📊 تحليل الكود الكامل",cod:"🔎 رصيد الكود"},sxLb=id=>SXLB[id]||tabLb(id);// 🧭 (v423) أسماء الصفحات داخل القسم
const SXDIR={home:"طلب جاهز لكل فرع بما ينقصه",need:"كل ناقص باللون والمقاس",tr:"من فرع عنده زيادة إلى فرع ناقص",out:"أكواد خلصت من المستودع والفروع تطلبها",cod:"كل ألوان الكود ومقاساته في كل فرع",item:"مبيعات الكود وأين الزائد والناقص",brh:"نسبة التوفر وما يخسره كل فرع",bst:"كل ما عند فرع واحد من بضاعة",bal:"الرصيد الآن حسب الفرع أو الكود أو المورد",stl:"بضاعة واقفة لا تُباع",sal:"المبيعات بالأيام والفروع والأكواد",prc:"ما وصل من الموردين",buy:"ما يُقترح طلبه من المورد",dist:"تقسيم حاوية جديدة على الفروع",slp:"سندات تحويل لم تُستلم بعد"};
const SXQS=["ما المطلوب اليوم","ما سينفد هذا الأسبوع","نسبة التوفر","الأكثر مبيعاً هذا الشهر"];
function sxHead(t,has){
 if(!has)return `<div class="stk-hd"><div><small>ارفع ملف الكميات لتبدأ</small></div></div>`;
 const sc=secOf(t),scT=secTabs(sc,has),q=META&&META.q,live=QD&&QD.at&&Date.now()-QD.at<15*60000,M=mycGet(),myOn=!!(M.on&&M.L.length);
 const tip=q?`آخر ملف كميات: ${dts(q.at)} · ${fmt(q.skus)} صنف${q.to?` · المبيعات حتى ${addDays(q.to,-1)}`:""}`:"";
 const age=live?`<span class="gz-live" title="${E(tip)}"><i></i>مباشر من النظام · آخر تحديث ${E(lnAgo(QD.at))}</span>`:q&&q.at?`<span class="gz-live gz-off" title="${E(tip)}"><i></i>آخر تحديث ${E(lnAgo(q.at))}</span>`:"";
 const nAl=AL&&AL.l?AL.l.filter(x=>x.on!==0).length:0;
 const r1=`<div class="sx-cmd"><div class="sx-r1"><button type="button" class="sx-th" data-sk="tab" data-t="ask" title="اسأل ذيب" aria-label="اسأل ذيب"></button><div class="gz-ask sx-ask"><input type="search" id="stk-gzq" autocomplete="off" list="stk-codes" placeholder="اسأل ذيب، أو اكتب كوداً أو اسم فرع… مثلاً: 13016، نواقص الملقا" aria-label="بحث في تحليل المخزون"><button class="bt p" type="button" data-sk="gzask" aria-label="اسأل ذيب">🔍 <span class="sx-bl">اسأل ذيب</span></button></div>${X.ro?"":`<button type="button" class="sx-ib${t==="al"?" on":""}" data-sk="tab" data-t="al" title="التنبيهات العاجلة" aria-label="التنبيهات العاجلة">🚨 <span class="sx-bl">التنبيهات</span> <b data-notr>${fmt(nAl)}</b></button>`}<button type="button" class="sx-ib${sc[0]==="set"?" on":""}" data-sk="sec" data-v="set" title="الإعدادات والربط" aria-label="الإعدادات والربط">⚙</button></div>${t==="ask"?`<div class="sx-qs"><span>جرّب:</span>${SXQS.map(x=>`<button type="button" class="gz-chip" data-sk="sxq" data-v="${E(x)}">${E(x)}</button>`).join("")}</div>`:""}</div>`;
 let flt="";
 if(SXMAIN.indexOf(t)>=0){const more=UI.sxm||!!(UI.vn||UI.q||myOn),per=SXPER.indexOf(t)>=0;
  if(per&&UI.gp==="c"&&!(UI.gf&&UI.gt)){const P0=rtPer({s:"s",per:"m"});UI.gf=UI.gf||P0.from;UI.gt=UI.gt||P0.to}
  flt=`<div class="gz-flt sx-flt">${per?`<label>📅<select data-sf="gp" id="stk-gp" aria-label="الفترة">${RTPER.map(x=>`<option value="${x[0]}"${(UI.gp||"m")===x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></label>${UI.gp==="c"?`<label>من<input type="date" data-sf="gf" id="stk-gf" value="${E(UI.gf)}"></label><label>إلى<input type="date" data-sf="gt" id="stk-gt" value="${E(UI.gt)}"></label>`:""}`:""}<label>🏬<select data-sf="st" id="stk-st" aria-label="الفرع">${opt(sxStores(),UI.st,t==="slp"?"كل الجهات المستلِمة":"كل الفروع")}</select></label>${more?`${t==="slp"?"":`<label>🏷<select data-sf="vn" id="stk-vn" aria-label="المورد">${opt(vendors(),UI.vn,"كل الموردين")}</select></label>`}<label>🔢<input type="search" data-sf="q" id="stk-q" value="${E(UI.q)}" placeholder="الكود أو بدايته" dir="ltr" aria-label="الكود"></label>${t==="slp"?"":myChip()}`:`<button type="button" class="gz-chip sx-more" data-sk="sxmore">＋ فلاتر أخرى</button>`}${UI.st||UI.vn||UI.q?`<button class="bt s stk-fx" type="button" data-sk="fclr" data-k="st,vn,q">✕ مسح الفلاتر</button>`:""}<span class="sp"></span>${age}</div>${UI.myx&&t!=="slp"?myPanel():""}`}
 else flt=age?`<div class="sx-age">${age}</div>`:"";
 const nav=dyPath(sc,has);
 const chips=scT.length>1||sc[5]?`<div class="sx-chips" role="tablist" aria-label="صفحات القسم">${sc[5]&&sc[3].length>1?`<b class="sx-st">${sc[1]} ${sc[2]}</b>`:""}${scT.map(id=>`<button type="button" role="tab" aria-selected="${t===id?"true":"false"}" class="gz-chip${t===id?" gz-on":""}" data-sk="sxt" data-t="${id}">${sxLb(id)}${sxCnt(id)}</button>`).join("")}</div>`:"";
 return `<div class="gz-top gz-g sx-top">${r1}${flt}${nav}${chips}</div>`}
// ======== 🏠 الملخّص: 4 كروت (كل كارت يفتح قسمه) + «سندات لم تُستلم» ========
const sxSumR=k=>{const R=Object.assign(rtDef(),{s:k,per:UI.gp||"m",from:UI.gf||"",to:UI.gt||"",cmp:"y",g1:k==="p"?"v":"t",g2:"",tb:"d",u:X&&X.sv?"r":"q",st:UI.st?[UI.st]:[],vn:UI.vn||"",cq:sxCq(),cl:"",z:"",hid:1});R.xs=UI.st?null:sxAll();if(R.per==="c"&&!(R.from&&R.to&&R.from<=R.to))R.per="m";if(sxLong(R))R.tb="m";return R};
function sxSpark(vals){const n=vals.length;if(n<2)return `<div class="sx-spk"></div>`;const mx=Math.max(1,...vals.map(v=>Math.max(0,v)));
 return `<svg class="sx-spk" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${vals.map((v,i)=>(Math.round(i/(n-1)*1000)/10)+","+(Math.round((28-Math.max(0,v)/mx*26)*10)/10)).join(" ")}"/></svg>`}
const sxDM=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||"")?d.slice(8)+"/"+d.slice(5,7):String(d||"");
function vSum(){
 const P0=homeParts();DASH=P0.DASH;LASTX=null;
 if(X.sv&&VALS===0)valLoad(true).then(()=>{if(ROOT&&UI.tab==="sum")paint()});
 const G=gzCalc(),H=G.H,c=G.cat,nb=n=>`<b data-notr>${fmt(n)}</b>`,M=mycGet(),flt=!!(UI.vn||UI.q||(M.on&&M.L.length));
 const card=(sec,cls,ic,tt,big,unit,sub,tag,spk)=>`<div class="sx-pil ${cls} gz-g" data-sk="sec" data-v="${sec}" role="button" tabindex="0"><div class="sx-pt"><i aria-hidden="true">${ic}</i> ${tt}</div><div class="sx-pn"><b data-notr dir="ltr">${big}</b><small>${unit}</small></div><div class="sx-ps">${sub}</div>${spk||`<div class="sx-spk"></div>`}<div class="sx-pf">${tag||"<span></span>"}<span class="sx-go">التفاصيل ←</span></div></div>`;
 // 📦 الرصيد الآن
 const RB=Object.assign(rtDef(),{s:"b",per:"ytd",g1:"st",g2:"",st:UI.st?[UI.st]:[],vn:UI.vn||"",cq:sxCq(),cl:"",z:"",hid:1});RB.xs=UI.st?null:sxAll();
 const OB=sxCalc(RB,rtPer(RB),null),whK=CFG.wh?cd(CFG.wh):"";let whOn=0;for(const r of OB.rows)if(String(r.lb)===CFG.wh||(whK&&String(r.k)===whK))whOn+=r.on;
 const sh=c.a.n+c.b.n+c.c.n,zz=c.a.z+c.b.z+c.c.z,avP=Math.round(G.av.pct*100);
 const c1=card("qty","sx-k1","📦","الرصيد الآن",fmt(OB.tot.on),"قطعة",UI.st?`في <bdi dir="ltr" data-notr>${E(UI.st)}</bdi>`:`المستودع ${nb(whOn)} · الفروع ${nb(OB.tot.on-whOn)}`,
  sh?`<span class="tdy-p z">🔴 ${fmt(sh)} ناقص${zz?` · ${fmt(zz)} نفد`:""}</span>`:`<span class="tdy-p g">لا نواقص 👌</span>`,
  `<div class="sx-av" title="نسبة التوفر"><span>نسبة التوفر <b data-notr dir="ltr">${avP}%</b></span><div class="gz-tr"><i class="gzt-${avP>=90?"o":avP>=75?"w":"r"}" style="width:${avP}%"></i></div></div>`);
 // 💰 المبيعات
 const RS=sxSumR("s"),PS=rtPer(RS),CS=rtCmpP(RS,PS),OS=PS.bad?null:sxCalc(RS,PS,CS);
 let c2="";if(OS){const T=OS.tot,K=OS.ser.keys,last=K.length?K[K.length-1]:"",lv=last?(OS.ser.cur.get(last)||0):0,cov=!CS||coverage(META,CS).ok,ch=CS&&cov&&T.cq>0?Math.round((T.q-T.cq)/T.cq*100):null;
  c2=card("sal","sx-k2","💰","المبيعات",fmt(T.q),"قطعة · "+E((RTPER.find(x=>x[0]===RS.per)||RTPER[0])[1]),
   (last&&RS.tb==="d"?`آخر يوم <bdi dir="ltr" data-notr>${E(sxDM(last))}</bdi>: ${nb(lv)}`:`${nb(OS.len?T.q/Math.max(1,OS.len):0)} قطعة في اليوم`)+(OS.valOk&&T.a?` · ${nb(T.a)} ريال`:""),
   ch===null?"":`<span class="tdy-p ${ch>=0?"g":"z"}">${ch>=0?"▲":"▼"} ${Math.abs(ch)}% عن السنة الماضية</span>`,sxSpark(K.map(k=>OS.ser.cur.get(k)||0)))}
 // 🛒 المشتريات
 const RP=sxSumR("p"),PP=rtPer(RP),OP=PP.bad?null:sxCalc(RP,PP,null);
 let c3="";if(OP){const T=OP.tot,nv=OP.rows.filter(r=>r.rc>0).length,nr=!flt&&!(UI.st&&UI.st!==CFG.wh)&&H.R&&H.R.rows?H.R.rows.length:0;
  c3=card("prc","sx-k3","🛒","المشتريات",fmt(T.rc),"قطعة من الموردين",T.rc?`من ${rpCt(nv,["مورد واحد","موردَين","موردين","مورداً"])} · ${rpCt(T.nc,["كود واحد","كودان","أكواد","كوداً"])}`:"لا مشتريات من الموردين لهذا الاختيار في هذه الفترة",
   nr?`<span class="tdy-p s">🛒 ${rpCt(nr,["كود واحد مقترح شراؤه","كودان مقترح شراؤهما","أكواد مقترح شراؤها","كوداً مقترح شراؤه"])}</span>`:"",sxSpark(OP.ser.keys.map(k=>OP.ser.cur.get(k)||0)))}
 // 📥 الاستلامات (السندات المعلّقة من النظام)
 const SL=SLP&&SLP.at?slpCalc():null;
 const c4=card("rcv","sx-k4","📥","الاستلامات",SL?fmt(SL.L.length):"…",SL?sxW(SL.L.length,["سند لم يُستلم","سندان لم يُستلما","سندات لم تُستلم","سنداً لم يُستلم"]):"",SL?`${nb(SL.pcs)} قطعة في الطريق · ${rpCt(SL.brs,["جهة مستلِمة واحدة","جهتان مستلِمتان","جهات مستلِمة","جهةً مستلِمة"])}`:E(slpNone()),
  SL?(SL.old?`<span class="tdy-p z">⚠️ ${fmt(SL.old)} متأخر</span>`:SL.L.length?"":`<span class="tdy-p g">كلها مستلمة 👌</span>`):"");
 // كارت السندات (كما في اللوحة السابقة)
 const go=lb=>`<button class="bt s" type="button" data-sk="sxt" data-t="slp">${lb}</button>`,big=(v,u,cls)=>`<div class="gz-big${cls?" gzt-"+cls:""}"><b data-notr dir="ltr">${v}</b>${u?` <small>${u}</small>`:""}</div>`;
 const SC=slpCard(nb,big,go);
 const slp=`<section class="gz-c gz-g sx-slp"><div class="gz-h"><a href="#" class="gz-tt" data-sk="sxt" data-t="slp">🚚 سندات لم تُستلم <i aria-hidden="true">↗</i></a></div>${SC.b}</section>`;
 const tools=`<div class="sx-tools"><button class="bt s" type="button" data-sk="hprn">🖨 تقرير الإدارة</button></div>`;
 const nBuy=!flt&&!(UI.st&&UI.st!==CFG.wh)&&H.R&&H.R.rows?H.R.rows.length:0;
 const act=(n,ic,tx,tab,cls)=>n>0?`<button type="button" class="sx-ac${cls?" "+cls:""}" data-sk="sxt" data-t="${tab}"><i aria-hidden="true">${ic}</i><b data-notr dir="ltr">${fmt(n)}</b><span>${tx}</span><em aria-hidden="true">←</em></button>`:"";
 const acts=[act(zz,"🔴","نفد رصيده في الفروع","home","sx-ar"),act(G.soon,"⏳","سينفد قريباً في الفروع","home",""),act(G.d.length,"📦","نفد من المستودع والفروع تطلبه","out",""),act(nBuy,"🛒","كود مقترح شراؤه","buy",""),act(G.stale,"💤","راكد لا يُباع","stl",""),act(SL?SL.old:0,"🚚","سند متأخر لم يُستلم","slp","sx-ar")].filter(Boolean);
 const brief=`<section class="gz-g sx-brf"><div class="sx-bh"><span class="sx-bi" aria-hidden="true"></span><div><h3>ذيب: ما يحتاج انتباهك الآن</h3><small>اضغط أي سطر لتفتح قائمته</small></div></div>${acts.length?`<div class="sx-acs">${acts.join("")}</div>`:`<div class="stk-em">كل شيء على ما يرام 👌</div>`}</section>`;
 const dir=`<section class="sx-dir"><h3>كل صفحات تحليل المخزون</h3><div class="sx-dg">${SECS.filter(x=>["sum","set","find"].indexOf(x[0])<0).map(x=>{const L=secTabs(x,true);return L.length?`<div class="sx-dc"><h4><i aria-hidden="true">${x[1]}</i> ${x[2]}</h4>${L.map(id=>`<button type="button" data-sk="sxt" data-t="${id}"><b>${sxLb(id).replace(/^\S+\s/,"")}</b><small>${SXDIR[id]||""}</small></button>`).join("")}</div>`:""}).join("")}</div></section>`;
 return `<div class="gz-wrap sx-wrap">${hidNote()}${brief}<div class="sx-p4">${c1}${c2}${c3}${c4}</div>${slp}${dir}${tools}</div>`}
// ======== 📦💰🛒 صفحات الأساسيات: جدول واحد بأزرار قليلة (نفس حساب «التقارير») ========
function vSim(k){
 const R=sxR(k);if(k==="s"&&X.sv&&VALS===0)valLoad(true).then(()=>{if(ROOT&&SXK[UI.tab]==="s")paint()});
 const P=rtPer(R),C2=(k==="s"||k==="p")?rtCmpP(R,P):null;
 const seg=(key,arr,lb)=>`<span class="rp-pr">${lb?`<span class="rp-lb">${lb}</span>`:""}<span class="rp-seg">${arr.map(x=>`<button type="button" class="${String(R[key]||"")===x[0]?"rp-on":""}" data-sk="rtseg" data-k="${key}" data-v="${x[0]}">${x[1]}</button>`).join("")}</span></span>`;
 const tl=sxLong(R)?"📅 الشهور":"📅 الأيام";
 const G1=k==="s"?[["t",tl],["st","🏬 الفرع"],["c","🔢 الكود"],["v","🏷 المورد"]]:k==="p"?[["v","🏷 المورد"],["c","🔢 الكود"],["t",tl]]:[["st","🏬 الفرع"],["c","🔢 الكود"],["v","🏷 المورد"]];
 const ctl=`<div class="gz-g sx-ctl">${seg("g1",G1,"اعرض حسب")}${k==="s"||k==="p"?seg("cmp",[["","بلا مقارنة"],["y","السنة الماضية"],["p","الفترة السابقة"]],"قارن بـ"):""}${k==="z"?seg("zp",[["ytd","من أول السنة"],["90","آخر 90 يوماً"],["30","آخر 30 يوماً"]],"لم يُبع"):""}${k==="s"&&X.sv?seg("u",[["q","بالقطعة"],["r","بالريال"]],""):""}${R.cl||R.z?`<span class="gz-chip gz-on">🎨 <span data-notr>${E([R.cl,R.z].filter(Boolean).join(" · "))}</span><button type="button" data-sk="sxcz" aria-label="كل الألوان والمقاسات" title="كل الألوان والمقاسات">✕</button></span>`:""}</div>`;
 if(P.bad){LASTX=null;return `<div class="gz-wrap rp-wrap sx-wrap">${ctl}${em("تاريخ البداية بعد تاريخ النهاية.")}</div>`}
 const O=sxCalc(R,P,C2);
 // ملاحظات المصدر والتغطية
 const notes=[];
 if(!P.snap){const g0=gapNote({from:P.from,to:P.to});if(g0)notes.push(g0);if(C2&&!coverage(META,C2).ok)notes.push(`<div class="stk-rep w">⚠️ <span>فترة المقارنة غير مغطّاة كلها في ملفات التاريخ، فالتغيّر تقريبي.</span> <bdi dir="ltr" data-notr>${E("⁦"+C2.from+" → "+C2.to+"⁩")}</bdi></div>`)}
 if(k==="s"&&R.u==="r"&&X.sv){if(VALS===1||VALS===0)notes.push(`<div class="stk-rep">جاري تحميل المبيعات بالريال…</div>`);else if(VALS===3)notes.push(`<div class="stk-rep r">تعذّرت قراءة المبيعات بالريال. <button class="bt s" type="button" data-sk="vretry">أعد المحاولة</button></div>`);else if(O.valWhy==="none")notes.push(`<div class="stk-rep w">لم تصل المبيعات بالريال بعد، فالجدول بالقطع.</div>`);else if(O.valWhy==="flt")notes.push(`<div class="stk-rep w">💰 الريال يصل من النظام لكل فرع ولكل يوم فقط، فمع فلتر الكود أو المورد يُعرض الجدول بالقطع.</div>`);else if(O.valWhy==="grp")notes.push(`<div class="stk-rep w">💰 الريال يصل من النظام لكل فرع ولكل يوم فقط، فالعرض حسب الكود أو المورد بالقطع.</div>`);else notes.push(`<div class="stk-rep">💰 <span>المبيعات بالريال</span> <span>${E(valTxT(P.from,P.to))}</span> <span>وبعد المرتجع.</span></div>`)}
 if(O.bad.length)notes.push(`<div class="stk-rep w">لا يوجد كود يبدأ بـ: <b data-notr dir="ltr">${E(O.bad.slice(0,10).join(" · "))}</b></div>`);
 if(k==="z"&&O.ins.some(x=>x.t==="fresh")){const x=O.ins.find(y=>y.t==="fresh");notes.push(`<p class="stk-src sx-src">📥 استُبعد <b data-notr>${fmt(x.n)}</b> سطراً (<b data-notr>${fmt(x.q)}</b> قطعة) لأنه وصل حديثاً ولم يأخذ وقته ليُباع.</p>`)}
 // الجدول (الأعمدة الافتراضية، والترتيب من عنوان العمود)
 const cols=rtColDefs(R,O).filter(d=>d[4]&&!d[5]).map(d=>({d,on:true})),vis=cols,rows=rtFiltered(O,R),lim=R.lim||100,mv=Math.max(1,...O.rows.map(r=>Math.abs(N(r[O.main])))),first=vis[0];
 const cell=(c,r,isT,bar)=>{const v=c.d[2](r),t=c.d[3];return `<td class="n${t==="c"&&v!=null?(v>=0?" rp-up":" rp-dn"):""}">${bar&&c===first&&!isT&&v!=null?`<span class="rp-bar" style="width:${Math.max(2,Math.round(Math.abs(v)/mv*70))}px"></span>`:""}${c===first?`<b>${rtF(t,v)}</b>`:rtF(t,v)}</td>`};
 const gh=O.g1==="t"?(R.tb==="m"?"الشهر":"اليوم"):RTGH[O.g1];
 const th=`<thead><tr><th>${gh}</th>${vis.map(c=>`<th class="n${R.so===c.d[0]?" rp-so":""}"><a href="#" data-sk="rtsort" data-v="${c.d[0]}" title="رتّب بهذا العمود">${E(c.d[1])}${R.so===c.d[0]?(R.sd>0?" ▲":" ▼"):" ⇅"}</a></th>`).join("")}</tr></thead>`;
 const shC=vis.find(x=>x.d[0]==="sh");
 const body=rows.slice(0,lim).map(r=>{const op=!!(O.g2&&r.sub&&R.open[String(r.k)]);let h=`<tr class="${O.g2&&r.sub?(op?"rp-ex":"rp-cl"):""}"${O.g2&&r.sub?` data-sk="rtx" data-v="${E(String(r.k))}"`:""}><td class="rp-g1">${O.g2&&r.sub?`<span class="rp-tw">${op?"▾":"▸"}</span>`:""}${rtLbl(O.g1,r,O.tb)}${O.g2&&r.subN?` <small class="rp-mu">${fmt(r.subN)} ${RTPL[O.g2]}</small>`:""}</td>${vis.map(c=>cell(c,r,false,true)).join("")}</tr>`;
  if(op){const S=r.sub.slice(0,60);h+=S.map(s=>`<tr class="rp-sub"><td>${rtLbl(O.g2,s,O.tb)}</td>${vis.map(c=>{const v=c===shC?(O.tot[O.main]?s[O.main]/O.tot[O.main]:null):c.d[2](s);return `<td class="n${c.d[3]==="c"&&v!=null?(v>=0?" rp-up":" rp-dn"):""}">${rtF(c.d[3],v)}</td>`}).join("")}</tr>`).join("")+(r.sub.length>60?`<tr class="rp-sub"><td colspan="${vis.length+1}"><small>معروض 60 من ${fmt(r.sub.length)}، الكل في «إكسل».</small></td></tr>`:"")}return h}).join("");
 const foot=`<tfoot><tr><td>الإجمالي${O.g1!=="t"?` (${fmt(O.rows.length)})`:""}</td>${vis.map(c=>cell(c,O.tot,true,false)).join("")}</tr></tfoot>`;
 const NM={s:"المبيعات",p:"المشتريات من الموردين",b:"الرصيد",z:"الراكد"},ttl=NM[k]+" حسب "+gh;
 const mc=O.main==="a"?"ca":O.main==="q"?"cq":O.main==="rc"?"crc":"",chg=O.cmp&&mc?rtChg(O.tot[O.main],O.tot[mc]):"";
 const sum=`<span class="sx-tot">الإجمالي <b data-notr>${rtF(O.main==="a"?"r":"n",O.tot[O.main])}</b> ${O.main==="a"?"ريال":"قطعة"}${chg?` ${chg} <small>عن ${R.cmp==="y"?"السنة الماضية":"الفترة السابقة"}</small>`:""}</span>`;
 const xn=R.xs&&(CFG.ex||[]).length?` · خارج التحليل: <bdi dir="ltr" data-notr>${E((CFG.ex||[]).slice(0,3).join("، "))}</bdi>`:"";
 const hint=k==="z"?`<p class="stk-src sx-src">قطع رصيدها <b data-notr>${fmt(CFG.stale||5)}</b> أو أكثر في فرع ولم يُبع منها شيء ${R.zp==="ytd"?"من أول السنة":R.zp==="90"?"في آخر 90 يوماً":"في آخر 30 يوماً"}. الحد من «⚙ القواعد».</p>`:k==="b"?`<p class="stk-src sx-src">الرصيد الآن من النظام، و«مبيعات الفترة» و«أيام التغطية» حسب الفترة المختارة فوق.</p>`:"";
 const tbx=`<div class="gz-g rp-tbx"><div class="rp-tbh"><h3>${E(ttl)}</h3>${sum}<small>${fmt(rows.length)} صفاً${O.g2?" · اضغط الصف لتفتح أكواده":""}${xn}</small><span class="sp"></span><span class="rp-acts"><button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button><button class="bt p" type="button" data-sk="rtprn">🖨 طباعة</button></span></div>
  ${rows.length?`<div class="rp-tw2"><table class="rp-t">${th}<tbody>${body}</tbody>${foot}</table></div>${rows.length>lim?`<button class="bt stk-more" type="button" data-sk="rtmore">عرض المزيد (${fmt(rows.length-lim)} صف آخر)</button>`:""}`:`<div class="stk-em">لا بيانات بهذه الشروط.</div>`}</div>`;
 const chart=O.g1==="t"&&(k==="s"||k==="p")?rtChart(O,R):"";
 LASTX=rtXls(O,R,cols);LASTX.name=NM[k];RTLAST={O,R,P,cols,K:rtKpis(O,R),IN:[],ttl};
 return `<div class="gz-wrap rp-wrap sx-wrap">${ctl}${notes.length?`<div class="rp-nts">${notes.join("")}</div>`:""}${hint}${chart}${tbx}</div>`}
// ======== 🧭 (v426) «الثوب الجديد» المرحلة 1: مسار اليوم (صباح الخير ← نواقص الفروع ← توزيع الأكواد ← التحويلات) + فلتر الكود واللون والمقاس ========
const DYS={lo:14,hi:60};// حدّا «ناقص» و«متكدّس» بأيام التغطية
const DYW={t:["اقتراح واحد","اقتراحان","اقتراحات","اقتراحاً"],c:["كود واحد","كودان","أكواد","كوداً"],b:["فرع واحد","فرعان","فروع","فرعاً"]};
function dySpread(H){if(H.SP)return H.SP;const im=impList(CFG);H.SP=spreadAll(DATA,CFG,{period:H.P,days:H.days,isBranch:ti=>isBr(DATA.st[ti]),only:im.length?new Set(im):null,lo:DYS.lo,hi:DYS.hi});H.SP.mine=im.length;return H.SP}
function dyNums(){const H=dashCalc(),T=H.T,c=T.cat,SP=dySpread(H),PR=new Set();let trN=0,trP=0;for(const b of H.PL.tr){trN+=b.n;trP+=b.pcs;for(const l of b.lines)PR.add(l.src+"|"+l.dst)}
 return {H,T,SP,br:T.br.length,items:c.a.n+c.b.n+c.c.n,wh:c.a.n,buy:T.d.length,pile:SP.mine?SP.pile:SP.both,trN,trP,pairs:PR.size}}
// شريط مسار اليوم (بدل شريط الأقسام)
function dyPath(sc,has){let D=null;try{D=has?dyNums():null}catch(e){}
 const sub=(n,w)=>D?`<small>${n?rpCt(n,w):"لا شيء الآن"}</small>`:"<small></small>";
 const S=[["sum","صباح الخير","<small>ملخّص اليوم</small>"],["sht","نواقص الفروع",sub(D?D.br:0,DYW.b)],["dst","توزيع الأكواد",sub(D?D.pile:0,DYW.c)],["trn","التحويلات المقترحة",sub(D?D.trN:0,DYW.t)]];
 const sd=(id,lb)=>`<button type="button" class="${sc[0]===id?"on":""}" data-sk="sec" data-v="${id}"${sc[0]===id?' aria-current="page"':""}>${lb}</button>`;
 return `<nav class="dyp-path" aria-label="مسار اليوم في تحليل المخزون">${S.map((s,i)=>`<button type="button" class="dyp-st${sc[0]===s[0]?" on":""}" data-sk="sec" data-v="${s[0]}"${sc[0]===s[0]?' aria-current="page"':""}><span class="dyp-n" data-notr>${i+1}</span><b>${s[1]}</b>${s[2]}</button>`).join("")}<div class="dyp-side">${sd("rcv","الاستلامات")}${sd("sal","المبيعات")}${sd("prc","المشتريات")}${sd("my","أدواتي")}</div></nav>`}
// فلتر الكود واللون والمقاس: يبقى مع المستخدم بين صفحات المسار. اللون والمقاس يُفتحان حين يدل المكتوب على كود واحد
function dyCS(){const q=String(UI.q||"").trim().toLowerCase();if(!q)return null;let code="";if(DATA.code.has(String(UI.q).trim()))code=String(UI.q).trim();else{const m=[];DATA.code.forEach((v,k)=>{if(m.length<2&&String(k).toLowerCase().indexOf(q)===0)m.push(k)});if(m.length===1)code=m[0]}
 if(!code)return null;const V=alVars(code);return {code,cl:V.cl.filter(Boolean),z:V.z.filter(Boolean)}}
const dyOk=l=>{const x=DATA.k[l.ki];return (!UI.fcl||x[1]===UI.fcl)&&(!UI.fz||x[2]===UI.fz)};
function dyFlt(){const V=dyCS();if(!V||V.cl.indexOf(UI.fcl)<0)UI.fcl="";if(!V||V.z.indexOf(UI.fz)<0)UI.fz="";
 const any=UI.q||UI.vn||UI.fcl||UI.fz;
 return `<div class="gz-flt dyp-flt"><label>الكود<input type="search" data-sf="q" id="stk-q" value="${E(UI.q)}" placeholder="الكود أو بدايته" dir="ltr" aria-label="الكود"></label><label>اللون<select data-sf="fcl" id="stk-fcl" aria-label="اللون"${V&&V.cl.length?"":" disabled"}>${opt(V?V.cl:[],UI.fcl,V?"كل الألوان":"اكتب كوداً أولاً")}</select></label><label>المقاس<select data-sf="fz" id="stk-fz" aria-label="المقاس"${V&&V.z.length?"":" disabled"}>${opt(V?V.z:[],UI.fz,V?"كل المقاسات":"اكتب كوداً أولاً")}</select></label><label>المورد<select data-sf="vn" id="stk-vn" aria-label="المورد">${opt(vendors(),UI.vn,"كل الموردين")}</select></label>${myChip()}${any?`<button class="bt s stk-fx" type="button" data-sk="fclr" data-k="q,vn,fcl,fz">✕ مسح الفلاتر</button>`:""}</div>${UI.myx?myPanel():""}`}
// 1) صباح الخير: اليوم في ثلاثة أرقام
function vDay(){
 const P0=homeParts();DASH=P0.DASH;LASTX=null;const D=dyNums(),T=D.T,SP=D.SP,nb=n=>`<b data-notr>${fmt(n)}</b>`,hr=new Date().getHours();
 const big=(sec,cls,v,l,d,a)=>`<button type="button" class="dyp-bg ${cls}" data-sk="sec" data-v="${sec}"><span class="dyp-v" data-notr>${fmt(v)}</span><span class="dyp-l">${l}</span><span class="dyp-d">${d}</span><span class="dyp-a">${a}</span></button>`;
 const b1=big("sht","r",D.br,"فروع عندها نواقص",D.items?`${nb(D.items)} صنفاً ناقصاً، منها ${nb(D.wh)} لها رصيد في المستودع`:"لا نواقص في الفروع الآن","افتح النواقص");
 const b2=big("dst","y",D.pile,SP.mine?"أكواد متكدّسة":"أكواد متكدّسة هنا وناقصة هناك",SP.mine?`من ${nb(SP.mine)} كوداً في أكوادك المهمة، منها ${nb(SP.both)} ناقصة في فروع أخرى`:"من كل الأكواد. حدّد أكوادك المهمة من «أدواتي» ليخصّها العدد","راجع التوزيع");
 const b3=big("trn","p",D.trN,"تحويلاً مقترحاً بين الفروع",D.trN?`${nb(D.trP)} قطعة بين ${nb(D.pairs)} زوجاً من الفروع، من غير شراء`:"لا تحويلات مقترحة بين الفروع الآن","اعتمد التحويلات");
 const so={z:0,s:1,l:2},I=T.items.slice(0,4).map(x=>{const zb=x.brs.filter(b=>b.st==="z").length,sb=x.brs.filter(b=>b.st==="s").length,st=zb?"z":sb?"s":"l";
  return `<div class="dyp-li"><span>${x.imp?star():""}<a href="#" data-sk="code" data-c="${E(x.code)}"><b><bdi dir="ltr" data-notr>${E(x.code)}</bdi></b></a> <span data-notr>${E(nmOf(x.code)||"")}</span><small>${zb?`نفد في ${rpCt(zb,DYW.b)}`:sb?`سينفد قريباً في ${rpCt(sb,DYW.b)}`:`ناقص عن الحد في ${rpCt(x.brs.length,DYW.b)}`} · المقترح ${nb(x.pcs)} قطعة</small></span>${stPill(st)}</div>`}).join("");
 const buy=D.buy?`<div class="dyp-li"><span><b>${rpCt(D.buy,DYW.c)}</b> نفد من كل مكان ويُباع<small>لا يُحل بالتوزيع، ويحتاج شراء</small></span><button class="bt s" type="button" data-sk="shf" data-v="d">افتحها</button></div>`:"";
 const att=`<section class="dyp-c"><h3>ذيب: ما يحتاج انتباهك أولاً</h3>${I||buy?I+buy:`<div class="stk-em">كل شيء على ما يرام 👌</div>`}</section>`;
 let al="";if(!X.ro&&AL&&AL.l){const on=AL.l.filter(x=>x.on!==0),hit=on.filter(x=>{const s=AL.f[x.id];return s&&Array.isArray(s.k)&&s.k.length});let last=null;for(const x of on){const s=AL.f[x.id];if(s&&s.at&&(!last||s.at>last.at))last=s}
  al=`<div class="dyp-li"><span>${hit.length?`<b>${nb(hit.length)}</b> من تنبيهاتك ينطبق الآن`:on.length?`${nb(on.length)} من تنبيهاتك تعمل، ولا شيء ينطبق الآن`:"لا تنبيهات عاجلة بعد"}<small>${last?`آخر إشعار ${E(lnAgo(last.at))}: <span data-notr>${E(last.t||"")}</span>`:"إشعار على جوالك لحظة نزول الرصيد إلى حد تحدده"}</small></span><button class="bt s" type="button" data-sk="tab" data-t="al">${on.length?"افتحها":"تنبيه جديد"}</button></div>`}
 const SL=SLP&&SLP.at?slpCalc():null,sl=SL?`<div class="dyp-li"><span>${SL.L.length?`<b>${nb(SL.L.length)}</b> ${sxW(SL.L.length,["سند لم يُستلم","سندان لم يُستلما","سندات لم تُستلم","سنداً لم يُستلم"])}`:"كل السندات مستلمة 👌"}<small>${SL.L.length?`${nb(SL.pcs)} قطعة في الطريق${SL.old?` · ${nb(SL.old)} متأخر`:""}`:"لا بضاعة معلّقة في الطريق"}</small></span><button class="bt s" type="button" data-sk="sxt" data-t="slp">السندات</button></div>`:"";
 const side=`<section class="dyp-c"><h3>تنبيهاتك وسنداتك</h3>${al+sl||`<div class="stk-em">لا شيء هنا بعد.</div>`}</section>`;
 return `<div class="gz-wrap sx-wrap dyp-w">${hidNote()}<div class="dyp-hello"><h3>${hr<12?"صباح الخير":"مساء الخير"}، يومك في ثلاثة أرقام</h3><p>ابدأ بالنواقص، ثم راجع توزيع أكوادك، ثم اعتمد التحويلات.</p></div><div class="dyp-big">${b1}${b2}${b3}</div><div class="dyp-two">${att}${side}</div><div class="sx-tools"><button class="bt s" type="button" data-sk="hprn">🖨 تقرير الإدارة</button></div></div>`}
// 2) نواقص الفروع: الفروع بعدد نواقصها، وأصناف الفرع المختار ومن أين تُغطّى
function vShn(){
 const P0=homeParts(),H=mycH(dashCalc()),T=H.T,TD=tdCalc(H),can=!X.ro;PLN=H.PL;DASH=P0.DASH;LASTX=null;
 const f=["z","s","a","t","d"].indexOf(UI.shf)>=0?UI.shf:"",fl=l=>dyOk(l)&&(f==="t"?l.cat!=="a":lOk(l,f));
 const cn={all:0,z:0,s:0,a:0,t:0};for(const b of T.br)for(const l of b.L){if(!dyOk(l))continue;cn.all++;if(l.st==="z")cn.z++;else if(l.st==="s")cn.s++;if(l.cat==="a")cn.a++;else cn.t++}
 const chip=(v,lb,n)=>`<button type="button" class="gz-chip${f===v?" gz-on":""}" data-sk="shf" data-v="${v}" aria-pressed="${f===v?"true":"false"}">${lb} <b data-notr>${fmt(n)}</b></button>`;
 const chips=`<div class="tdy-fc">${chip("","الكل",cn.all)}${chip("z","نفد الآن",cn.z)}${chip("s","سينفد قريباً",cn.s)}${chip("a","يُغطّى من المستودع",cn.a)}${chip("t","يُغطّى من فرع آخر",cn.t)}${chip("d","يحتاج شراء",T.d.length)}</div>`;
 const head=`<p class="tdy-hint">ما ينقص كل فرع الآن ومن أين يُغطّى. الأكواد المهمة أولاً ثم الأسرع بيعاً.</p>${dyFlt()}${chips}`;
 if(f==="d")return `<div class="gz-wrap sx-wrap dyp-w">${hidNote()}${head}${tdBuyHtml(H,T,TD)}</div>`;
 const BR=T.br.map(b=>({b,L:b.L.filter(fl)})).filter(x=>x.L.length);
 if(!BR.length)return `<div class="gz-wrap sx-wrap dyp-w">${hidNote()}${head}<div class="stk-em">لا نواقص بهذه الفلاتر 👌</div></div>`;
 const sel=BR.find(x=>String(x.b.ti)===String(UI.shb))||BR[0],b=sel.b,L=sel.L,isDone=ti=>{const o=P0.BR.find(x=>x.ti===ti);return !!(o&&P0.bDone(o))};
 const list=`<div class="dyp-c dyp-brs">${BR.map(x=>`<button type="button" class="dyp-br${x===sel?" on":""}" data-sk="shb" data-v="${x.b.ti}"${x===sel?' aria-current="true"':""}><b>${sn(x.b.ti)}</b>${isDone(x.b.ti)?`<span class="tdy-p g">✓</span>`:""}<i data-notr>${fmt(x.L.length)}</i></button>`).join("")}</div>`;
 const nbp=H.PL.need.find(x=>x.ti===b.ti),tbp=H.PL.tr.find(x=>x.ti===b.ti),z=L.filter(l=>l.st==="z").length,s=L.filter(l=>l.st==="s").length;
 LASTX={name:"نواقص-"+cd(DATA.st[b.ti]),head:["الكود","اللون","المقاس","مهم","لماذا","رصيده","في الطريق","يبيع يومياً","يأتي من","الكمية"],rows:()=>L.map(l=>{const x=DATA.k[l.ki];return [x[0],x[1],x[2],l.imp?"نعم":"",leftT(l),l.on,l.way,Math.round(l.rate*100)/100,l.cat==="a"?"المستودع":DATA.st[l.src],l.n]}),prn:{ttl:"نواقص فرع "+DATA.st[b.ti],sub:fmt(L.length)+" صنفاً",ask:1}};
 const acts=`<div class="stk-act dyp-acts">${can&&X.dispatch&&b.pw>0&&nbp?`<button class="bt g" type="button" data-sk="pgo" data-v="${b.ti}">📤 اعتمد طلب المستودع (${fmt(Math.min(400,nbp.n))} صنف · ${fmt(nbp.lines.slice(0,400).reduce((a,l)=>a+l.give,0))} قطعة)</button>`:""}${can&&X.transfer&&b.pt>0&&tbp?`<button class="bt g" type="button" data-sk="pdst" data-v="${b.ti}">🔄 اعتمد ${b.srcs===1?"أمر التحويل":fmt(b.srcs)+" أوامر تحويل"} (${fmt(b.pt)} قطعة)</button>`:""}<button class="bt" type="button" data-sk="prn">🖨 طباعة</button><button class="bt" type="button" data-sk="xls">⬇️ إكسل</button>${b.pw>0?`<button class="bt" type="button" data-sk="pneed" data-v="${E(DATA.st[b.ti])}">عدّل الكميات أو اختر أصنافاً</button>`:""}</div>`;
 const rows=L.slice(0,UI.lim).map(l=>{const x=DATA.k[l.ki];return `<div class="dyp-rw${l.imp?" im":""}"><div class="dyp-nm">${l.imp?star():""}<a href="#" data-sk="code" data-c="${E(x[0])}"><b><bdi dir="ltr" data-notr>${E(x[0])}</bdi></b></a> <span data-notr>${E(nmOf(x[0])||"")}</span><small><bdi dir="ltr" data-notr>${E([x[1],x[2]].filter(Boolean).join(" · "))}</bdi></small></div><div class="dyp-q"><b data-notr class="${l.on<=0?"z":""}">${fmt(l.on)}</b>${stPill(l.st,leftT(l))}${l.way?`<small>+<span data-notr>${fmt(l.way)}</span> في الطريق</small>`:""}</div><div class="dyp-src">${srcT(l)}</div><div class="dyp-n2"><b data-notr>${fmt(l.n)}</b><small>قطعة مقترحة</small></div></div>`}).join("");
 const pan=`<div class="dyp-c dyp-pan"><div class="dyp-ph"><h3>${sn(b.ti)}</h3>${z?`<span class="tdy-p z">نفد <b data-notr>${fmt(z)}</b></span>`:""}${s?`<span class="tdy-p s">سينفد قريباً <b data-notr>${fmt(s)}</b></span>`:""}${L.length-z-s>0?`<span class="tdy-p l">ناقص <b data-notr>${fmt(L.length-z-s)}</b></span>`:""}${isDone(b.ti)?`<span class="tdy-p g">✓ أُنشئ طلبه</span>`:""}</div>${f||UI.fcl||UI.fz?`<p class="stk-src" style="margin:8px 0 0">أزرار الاعتماد تشمل طلب الفرع كاملاً، لا المعروض بالفلتر فقط.</p>`:""}${acts}<div class="dyp-rows">${rows}</div>${L.length>UI.lim?`<button class="bt stk-more" type="button" data-sk="more">عرض المزيد (${fmt(L.length-UI.lim)})</button>`:""}</div>`;
 return `<div class="gz-wrap sx-wrap dyp-w">${hidNote()}${head}<div class="dyp-sh">${list}${pan}</div></div>`}
// المزيد: كل الصفحات الباقية كما هي
function vMore(){LASTX=null;
 return `<div class="gz-wrap sx-wrap dyp-w"><section class="sx-dir dyp-more"><h3>كل صفحات تحليل المخزون</h3><p class="tdy-hint">كل الصفحات السابقة باقية كما هي، وتُفتح من هنا.</p><div class="sx-dg">${SECS.filter(x=>x[5]).map(x=>{const L=secTabs(x,true);return L.length?`<div class="sx-dc"><h4><i aria-hidden="true">${x[1]}</i> ${x[2]}</h4>${L.map(id=>`<button type="button" data-sk="sxt" data-t="${id}"><b>${sxLb(id).replace(/^\S+\s/,"")}</b><small>${SXDIR[id]||""}</small></button>`).join("")}</div>`:""}).join("")}</div></section></div>`}
// ======== ⚖️ (v427) «الثوب الجديد» المرحلة 2: توزيع الأكواد على ميزان أيام التغطية + «متكدّس هنا وناقص هناك» ========
const DSW={d:["يوم واحد","يومان","أيام","يوماً"],c:["كود واحد","كودان","أكواد","كوداً"]},DSMAX=120;// الميزان من 0 إلى 120 يوماً وما فوقها يقف عند آخره
const dsPc=d=>Math.round(Math.min(DSMAX,Math.max(0,d))/DSMAX*1000)/10;
// الأكواد الداخلة: المهمة (أو الكل) مع «أكواد أختارها» والمورد والكود المكتوب
function dsOnly(sc){const M=mycGet(),my=M.on&&M.L.length?new Set(M.L):null,im=sc==="my"?new Set(impList(CFG)):null,fv=UI.vn?DATA.vn.indexOf(UI.vn):-2,q=String(UI.q||"").trim().toLowerCase();
 if(!my&&!im&&fv===-2&&!q)return null;const only=new Set();
 DATA.code.forEach((ids,code)=>{if(my&&!my.has(code))return;if(im&&!im.has(code))return;if(q&&String(code).toLowerCase().indexOf(q)<0)return;if(fv!==-2&&!ids.some(ki=>DATA.k[ki][3]===fv))return;only.add(code)});return only}
function dsCalc(H,sc){const M=mycGet(),k=[sc,UI.vn,UI.q,UI.fcl,UI.fz,M.on?M.L.join(","):""].join("|");if(H.DS&&H.DS.k===k)return H.DS.SP;
 const SP=spreadAll(DATA,CFG,{period:H.P,days:H.days,isBranch:ti=>isBr(DATA.st[ti]),only:dsOnly(sc),okK:UI.fcl||UI.fz?ki=>{const x=DATA.k[ki];return (!UI.fcl||x[1]===UI.fcl)&&(!UI.fz||x[2]===UI.fz)}:null,lo:DYS.lo,hi:DYS.hi});
 for(const c of SP.codes){let on=0;for(const r of c.rows)if(r.st==="h")on+=r.on;c.hp=on;c.g=c.h&&c.b?0:c.h?1:c.b?2:3}
 SP.codes.sort((a,b)=>a.g-b.g||b.hp-a.hp||b.b-a.b||(a.code<b.code?-1:1));H.DS={k,SP};return SP}
// عدد التحويلات المقترحة بين الفروع لكل كود (من خطة اليوم نفسها)
function dsTrN(H){if(H.TC)return H.TC;const m=new Map();for(const b of H.PL.tr)for(const l of b.lines){const c=DATA.k[l.ki][0];m.set(c,(m.get(c)||0)+1)}H.TC=m;return m}
const dsCov=r=>r.on<=0?`<span class="tdy-p z">نفد</span>`:r.cov===Infinity?`<span class="tdy-p l">لم يُبع في الفترة</span>`:`<span class="tdy-p ${r.st==="b"?"z":r.st==="h"?"s":"g"}">${r.cov<1?"أقل من يوم":"يكفي "+rpCt(Math.round(r.cov),DSW.d)}</span>`;
const dsZones=()=>`<span class="dsb-z b" style="inset-inline-start:0;width:${dsPc(DYS.lo)}%"></span><span class="dsb-z o" style="inset-inline-start:${dsPc(DYS.lo)}%;width:${dsPc(DYS.hi)-dsPc(DYS.lo)}%"></span><span class="dsb-z h" style="inset-inline-start:${dsPc(DYS.hi)}%;width:${100-dsPc(DYS.hi)}%"></span>`;
const dsDot=r=>`<i class="dsb-d ${r.st}" style="inset-inline-start:${Math.round((1.5+dsPc(r.cov===Infinity?DSMAX:r.cov)*0.97)*10)/10}%" title="${E(DATA.st[r.ti])}"></i>`;
const dsNames=(L,n)=>L.slice(0,n).map(r=>`<bdi dir="ltr" data-notr>${sn(r.ti)}</bdi>`).join("، ")+(L.length>n?` <span>+<b data-notr>${fmt(L.length-n)}</b></span>`:"");
function dsVerdict(c){const nb=rpCt(c.b,RPB),nh=rpCt(c.h,RPB);return c.h&&c.b?`غير موزّع جيداً: متكدّس في ${nh} وناقص في ${nb}`:c.h?`متكدّس في ${nh}، ولا فرع ينقصه`:c.b?`ناقص في ${nb}، ولا تكدّس`:"موزّع جيداً في كل الفروع"}
function dsCard(c,open,TC){const R=c.rows.slice().sort((a,b)=>(a.cov===Infinity?1e9:a.cov)-(b.cov===Infinity?1e9:b.cov)),Hh=R.filter(r=>r.st==="h").reverse(),Bb=R.filter(r=>r.st==="b"),tn=TC.get(c.code)||0,nm=nmOf(c.code)||"";
 const head=`<button type="button" class="dsb-hd" data-sk="dso" data-v="${E(c.code)}" aria-expanded="${open?"true":"false"}"><span class="dsb-nm">${IMPS&&IMPS.has(c.code)?star():""}<b><bdi dir="ltr" data-notr>${E(c.code)}</bdi></b> <span data-notr>${E(nm)}</span><small>${dsVerdict(c)}</small></span><span class="dsb-trk">${dsZones()}${R.map(dsDot).join("")}</span><span class="dsb-cn"><i class="b" data-notr>${fmt(c.b)}</i><i class="o" data-notr>${fmt(c.o)}</i><i class="h" data-notr>${fmt(c.h)}</i></span></button>`;
 if(!open)return `<div class="dyp-c dsb-c g${c.g}">${head}</div>`;
 const both=c.h&&c.b?`<div class="dsb-both"><div><small>متكدّس هنا</small>${dsNames(Hh,4)}</div><div><small>وناقص هناك</small>${dsNames(Bb,4)}</div></div>`:"";
 const acts=`<div class="stk-act dsb-acts">${tn?`<button class="bt g" type="button" data-sk="dstr" data-v="${E(c.code)}">🔄 تحويلات هذا الكود المقترحة (${fmt(tn)})</button>`:""}<button class="bt" type="button" data-sk="dscd" data-v="${E(c.code)}">🔎 بطاقة الصنف: استلم وباع وعنده</button></div>`;
 const rows=`<div class="dsb-rw wh"><b>المستودع</b><span class="dsb-wn">${c.wh>0?"رصيد المستودع من هذا الكود":"لا رصيد في المستودع"}</span><span></span><b data-notr class="${c.wh>0?"":"z"}">${fmt(c.wh)}</b></div>`+R.map(r=>`<div class="dsb-rw${String(UI.dsr)===String(r.ti)?" op":""}"><button type="button" class="dsb-bn" data-sk="dsr" data-v="${r.ti}" aria-expanded="${String(UI.dsr)===String(r.ti)?"true":"false"}" title="الألوان والمقاسات في هذا الفرع"><bdi dir="ltr" data-notr>${sn(r.ti)}</bdi></button><span class="dsb-trk">${dsZones()}${dsDot(r)}</span>${dsCov(r)}<b data-notr class="${r.on<=0?"z":""}">${fmt(r.on)}</b><small>باع <span data-notr>${fmt(r.sold)}</span></small></div>${String(UI.dsr)===String(r.ti)?dsMx(c.code,r.ti):""}`).join("");
 return `<div class="dyp-c dsb-c on g${c.g}">${head}${both}${acts}<div class="dsb-rows"><div class="dsb-rw hh"><span>الفرع</span><span>أيام التغطية</span><span></span><span>الرصيد</span><span>المبيع في الفترة</span></div>${rows}</div></div>`}
let IMPS=null,DSH=null;
// (v428) خانات الفرع: الألوان × المقاسات، الصفر الذي كان يُباع بالأحمر والمتكدّس بالأصفر
function dsMx(code,ti){const H=DSH;if(!H)return "";const C=spreadCells(DATA,CFG,code,ti,{period:H.P,days:H.days,hi:DYS.hi}),G=new Map(),Z=new Set();
 for(const x of C){let m=G.get(x.cl);if(!m){m=new Map();G.set(x.cl,m)}m.set(x.z,x);Z.add(x.z)}
 const ZL=[...Z].sort((p,r)=>zk(p)-zk(r)||(p<r?-1:1)),CL=[...G.keys()].sort((p,r)=>{let a=0,b=0;G.get(p).forEach(v=>{a+=Math.max(0,v.on)});G.get(r).forEach(v=>{b+=Math.max(0,v.on)});return b-a||(p<r?-1:1)});
 const cell=x=>!x?`<td class="n dsb-na"></td>`:`<td class="n${x.st==="z"?" dsb-cz":x.st==="h"?" dsb-ch":x.on<=0?" dsb-c0":""}" title="${x.sold>0?"باع "+fmt(x.sold):"لم يُبع في الفترة"}">${fmt(x.on)}</td>`;
 return `<div class="dsb-mx"><div class="tw"><table class="stk-t dsb-mt"><thead><tr><th>اللون</th>${ZL.map(z=>`<th class="n" data-notr dir="ltr">${E(z||"—")}</th>`).join("")}<th class="n">الإجمالي</th></tr></thead><tbody>${CL.map(c=>{const m=G.get(c);let t=0;m.forEach(v=>{t+=v.on});return `<tr><td data-notr dir="ltr">${E(c||"—")}</td>${ZL.map(z=>cell(m.get(z))).join("")}<td class="n"><b>${fmt(t)}</b></td></tr>`}).join("")}</tbody></table></div><p class="dsb-mn"><i class="dsb-cz"></i> صفر وكان يُباع <i class="dsb-ch"></i> زائد عن حاجة الفرع (يكفي أكثر من <b data-notr>${DYS.hi}</b> يوماً أو لم يُبع في الفترة) · الرصيد مع ما في الطريق</p></div>`}
function vDsb(){
 const P0=homeParts(),H=dashCalc();DASH=P0.DASH;DSH=H;const im=impList(CFG);IMPS=new Set(im);
 const sc=im.length&&UI.dsc!=="all"?"my":"all",SP=dsCalc(H,sc),TC=dsTrN(H),f=["x","h","b","o"].indexOf(UI.dsf)>=0?UI.dsf:"";
 const cn={all:SP.codes.length,x:0,h:0,b:0,o:0};for(const c of SP.codes){if(c.h&&c.b)cn.x++;if(c.h)cn.h++;if(c.b)cn.b++;if(!c.h&&!c.b)cn.o++}
 const ok=c=>!f||(f==="x"?c.h&&c.b:f==="h"?c.h:f==="b"?c.b:!c.h&&!c.b),L=SP.codes.filter(ok);
 const chip=(v,lb,n)=>`<button type="button" class="gz-chip${f===v?" gz-on":""}" data-sk="dsf" data-v="${v}" aria-pressed="${f===v?"true":"false"}">${lb} <b data-notr>${fmt(n)}</b></button>`;
 const scope=im.length?`<div class="stk-seg" role="tablist"><button type="button" data-sk="dsc" data-v="my" class="${sc==="my"?"on":""}">أكوادي المهمة</button><button type="button" data-sk="dsc" data-v="all" class="${sc==="all"?"on":""}">كل الأكواد</button></div>`:`<p class="stk-src" style="margin:0">تُعرض كل الأكواد. حدّد أكوادك المهمة من «أدواتي» لتظهر هنا وحدها.</p>`;
 const chips=`<div class="tdy-fc">${chip("","الكل",cn.all)}${chip("x","متكدّس هنا وناقص هناك",cn.x)}${chip("h","فيه تكدّس",cn.h)}${chip("b","فيه نقص",cn.b)}${chip("o","موزّع جيداً",cn.o)}</div>`;
 const legend=`<div class="dyp-c dsb-lg"><div class="dsb-lt"><span class="b" style="inset-inline-start:0;width:${dsPc(DYS.lo)}%">ناقص</span><span class="o" style="inset-inline-start:${dsPc(DYS.lo)}%;width:${dsPc(DYS.hi)-dsPc(DYS.lo)}%">مضبوط: من <b data-notr>${DYS.lo}</b> إلى <b data-notr>${DYS.hi}</b> يوماً</span><span class="h" style="inset-inline-start:${dsPc(DYS.hi)}%;width:${100-dsPc(DYS.hi)}%">متكدّس: أكثر من <b data-notr>${DYS.hi}</b> يوماً</span></div><span class="dsb-trk">${dsZones()}</span><p>كل نقطة فرع، ومكانها عدد الأيام التي يكفيها رصيده بسرعة بيعه في الفترة المختارة (<b data-notr>${fmt(H.days)}</b> يوماً). الأرقام الثلاثة بجانب كل كود: فروع ناقصة، مضبوطة، متكدّسة.</p></div>`;
 const head=`<p class="tdy-hint">هل الكود موزّع جيداً أم متكدّس؟ اضغط أي كود لترى كل فرع على الميزان.</p>${scope}${dyFlt()}${chips}${legend}`;
 if(!L.length){LASTX=null;return `<div class="gz-wrap sx-wrap dyp-w">${hidNote()}${head}<div class="stk-em">لا أكواد بهذه الفلاتر.</div></div>`}
 const one=L.length===1?L[0].code:"",op=UI.dso===undefined||UI.dso===null?(one||""):UI.dso,stT={b:"ناقص",o:"مضبوط",h:"متكدّس"};
 LASTX={name:"توزيع-الأكواد",head:["الكود","الوصف","الفرع","الحالة","أيام التغطية","الرصيد","المبيع في الفترة","رصيد المستودع"],rows:()=>{const o=[];for(const c of L)for(const r of c.rows)o.push([c.code,nmOf(c.code)||"",DATA.st[r.ti],stT[r.st],r.cov===Infinity?"":Math.round(r.cov),r.on,r.sold,c.wh]);return o},prn:{ttl:"توزيع الأكواد على الفروع",sub:fmt(L.length)+" كوداً",ask:1}};
 return `<div class="gz-wrap sx-wrap dyp-w">${hidNote()}${head}<div class="sx-tools"><button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button></div><div class="dsb-list">${L.slice(0,UI.lim>200?UI.lim:60).map(c=>dsCard(c,c.code===op,TC)).join("")}</div>${L.length>(UI.lim>200?UI.lim:60)?`<button class="bt stk-more" type="button" data-sk="more">عرض المزيد (${fmt(L.length-(UI.lim>200?UI.lim:60))})</button>`:""}</div>`}
// ======== 🔄 (v429) «الثوب الجديد» المرحلة 3: التحويلات المقترحة (بطاقة لكل تحويل من فرع إلى فرع) + أثر ما اعتُمد + «أدواتي» ========
const TRW={l:["صنف واحد","صنفان","أصناف","صنفاً"],o:["أمر واحد","أمران","أوامر","أمراً"]};
// «تجاهل اليوم»: على هذا الجهاز فقط، ويرجع الاقتراح غداً
let TIG=null;const tigDay=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()},tigGet=()=>{if(!TIG){TIG={};try{const j=JSON.parse(localStorage.getItem("stk_tig")||"null");if(j&&j.d===tigDay()&&j.m&&typeof j.m==="object")TIG=j.m}catch(e){}}return TIG},tigSave=()=>{try{localStorage.setItem("stk_tig",JSON.stringify({d:tigDay(),m:TIG}))}catch(e){}};
const tigKey=p=>cd(DATA.st[p.src])+">"+cd(DATA.st[p.dst]);
const trCov=(on,sold,days)=>{const r=sold/Math.max(1,days);return on<=0?0:r>0?on/r:Infinity};
const trCovT=(on,sold,days)=>{const c=trCov(on,sold,days);return on<=0?"نفد":c===Infinity?"لا يبيعه":c<1?"أقل من يوم":"يكفي "+rpCt(Math.round(c),DSW.d)};
function trLine(l,days){const x=DATA.k[l.ki],on=N(l.ton)+N(l.tway||0),af=on+N(l.n),b=Math.min(100,dsPc(trCov(on,l.tsold,days))*2),a=Math.min(100,dsPc(trCov(af,l.tsold,days))*2);
 return `<div class="trp-ln"><div class="trp-lk">${IMPS&&IMPS.has(x[0])?star():""}<a href="#" data-sk="code" data-c="${E(x[0])}"><b><bdi dir="ltr" data-notr>${E(x[0])}</bdi></b></a> <span data-notr>${E(nmOf(x[0])||"")}</span><small><bdi dir="ltr" data-notr>${E([x[1],x[2]].filter(Boolean).join(" · "))}</bdi></small></div><div class="trp-lq"><b data-notr>${fmt(l.n)}</b><small>قطعة</small></div><div class="trp-lw"><span>المُرسِل: عنده <b data-notr>${fmt(l.fon)}</b> وباع <b data-notr>${fmt(l.fsold)}</b></span><span>المستلم: عنده <b data-notr class="${on<=0?"z":""}">${fmt(on)}</b> وباع <b data-notr>${fmt(l.tsold)}</b></span></div><div class="trp-ef"><span>قبل</span><i><u class="${on<=0||trCov(on,l.tsold,days)<DYS.lo?"b":"o"}" style="width:${Math.max(on>0?4:0,b)}%"></u></i><em>${trCovT(on,l.tsold,days)}</em><span>بعد</span><i><u class="${trCov(af,l.tsold,days)<DYS.lo?"b":"o"}" style="width:${Math.max(4,a)}%"></u></i><em>${trCovT(af,l.tsold,days)}</em></div>${cfB(l)}</div>`}
function trRev(days){const fi=DATA.sti.get(UI.trx.f),di=DATA.sti.get(UI.trx.d),RL=tPick(TRL.filter(l=>l.src===fi&&l.dst===di)),R4=RL.slice(0,400),Q=UI.trx.q||{};if(!R4.length){UI.trx=null;return ""}
 let n=0,pcs=0;const qv=l=>Q[l.ki]!==undefined?N(Q[l.ki]):l.n;R4.forEach(l=>{const q=qv(l);if(q>0){n++;pcs+=q}});
 return `<div class="dyp-c trp-rev"><h3>عدّل الكميات: ${sn(fi)} <span aria-hidden="true">←</span> ${sn(di)}</h3><p class="tdy-hint">عدّل كمية أي سطر قبل الاعتماد (صفر = لا يُرسل). الكمية لا تزيد على رصيد الفرع المُرسِل.${RL.length>400?" أول 400 سطر فقط، والباقي بطلب آخر.":""}</p><div class="tw"><table class="stk-t"><thead><tr><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">رصيد المُرسِل</th><th class="n">مبيعاته</th><th class="n">رصيد المستلم</th><th class="n">مبيعاته</th><th class="n">المقترح</th><th class="n">الكمية</th></tr></thead><tbody>${R4.map(l=>{const q=qv(l);return `<tr${q>0?"":' class="snt"'}>${kCells(l.ki)}<td class="n">${l.fon}</td><td class="n">${l.fsold}</td><td class="n${l.ton<=0?" z":""}">${l.ton}</td><td class="n">${l.tsold}</td><td class="n">${N(l.n)}</td><td class="n"><input type="number" class="stk-tq" min="0" max="${Math.max(0,N(l.fon))}" step="1" data-tq="${l.ki}" id="tq${l.ki}" value="${q}" aria-label="الكمية"></td></tr>`}).join("")}</tbody></table></div><div class="stk-act" style="margin:12px 0 0"><button class="bt g" type="button" data-sk="mkgo"${n?"":" disabled"}>📤 اعتمد التحويل (${fmt(n)} صنف · ${fmt(pcs)} قطعة)</button><button class="bt" type="button" data-sk="mkx">رجوع بلا اعتماد</button></div></div>`}
// أثر ما اعتُمد: أوامر التحويل التي أُنشئت من هنا في آخر 14 يوماً، وحال المستلم الآن
function trDone(){const lim=Date.now()-SENT_DAYS*864e5,G=new Map();for(const e of SENT){if(!e||!(N(e.at)>lim))continue;const k=String(e.no||"")+"|"+e.f+"|"+e.t;let g=G.get(k);if(!g){g={no:e.no,f:e.f,t:e.t,at:N(e.at),n:0,pcs:0,ok:0,zero:0};G.set(k,g)}g.n++;g.pcs+=N(e.n);
  const ki=DATA.ki.get([e.c,e.cl,e.z].join(SEP)),a=ki!==undefined?DATA.q[ki]:null;let on=0;if(a)for(let j=0;j<a.length;j+=4)if(cd(DATA.st[a[j]])===e.t)on+=a[j+1];if(on>0)g.ok++;else g.zero++}
 const L=[...G.values()].sort((a,b)=>b.at-a.at);if(!L.length)return "";const qe=String(qEnd()||""),dOf=at=>{const d=new Date(at),p=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())};for(const g of L)g.wait=!qe||dOf(g.at)>=qe;const nmC=c=>{const s=DATA.st.find(x=>cd(x)===c);return s?sn(DATA.sti.get(s)):E(c)};
 return `<section class="dyp-c trp-done"><h3>أثر ما اعتمدته</h3><p class="tdy-hint">أوامر التحويل التي أُنشئت من هنا في آخر <b data-notr>${SENT_DAYS}</b> يوماً، وحال المستلم في آخر ملف أرصدة.</p>${L.slice(0,8).map(g=>`<div class="dyp-li"><span><b data-notr>${fmt(g.pcs)}</b> قطعة (${rpCt(g.n,TRW.l)}) من ${nmC(g.f)} إلى ${nmC(g.t)}<small>${E(lnAgo(g.at))}${g.no?` · أمر <bdi dir="ltr" data-notr>${E(g.no)}</bdi>`:""} · ${g.wait?"الأرصدة الحالية أقدم من الاعتماد، فالأثر يظهر مع أرصدة اليوم التالي":g.zero?`<b data-notr>${fmt(g.zero)}</b> منها ما زال رصيده صفراً عند المستلم`:"كلها صار لها رصيد عند المستلم"}</small></span><span class="tdy-p ${g.wait?"l":g.zero?(g.ok?"s":"z"):"g"}">${g.wait?"بانتظار الأرصدة":g.zero?(g.ok?"وصل بعضه":"لم يصل بعد"):"تغطّى"}</span></div>`).join("")}${L.length>8?`<p class="stk-src" style="margin:8px 0 0">و<b data-notr>${fmt(L.length-8)}</b> أمراً أقدم.</p>`:""}</section>`}
function vTrp(){
 const P=period(),days=Math.max(1,pDays(P)),T=transfers(DATA,CFG,{from:UI.fr,to:UI.tt,vendor:UI.vn,q:UI.q,period:P}),SM=sentMap(),M=mycGet(),my=M.on&&M.L.length?new Set(M.L):null,im=impList(CFG);IMPS=new Set(im);
 const f=["z","s","m"].indexOf(UI.trf)>=0?UI.trf:"",okL=l=>{const c=DATA.k[l.ki][0];return dyOk(l)&&(!my||my.has(c))&&isBr(DATA.st[l.src])&&isBr(DATA.st[l.dst])};
 const all=T.rows.filter(okL);let nSent=0;const open=[];for(const l of all){l.sent=SM.get(sentKey(l))||null;if(l.sent)nSent++;else open.push(l)}
 const cn={all:0,z:0,s:0,m:0},pm=new Map();
 for(const l of open){const k=l.src+"|"+l.dst;let e=pm.get(k);if(!e){e={src:l.src,dst:l.dst,L:[],pcs:0,z:0,sure:0,imp:0};pm.set(k,e)}e.L.push(l);e.pcs+=l.n;if(N(l.ton)+N(l.tway||0)<=0)e.z++;if(l.sure)e.sure++;if(IMPS.has(DATA.k[l.ki][0]))e.imp++}
 const IG=tigGet(),PA=[...pm.values()];let nIg=0;for(const p of PA){p.ig=!!IG[tigKey(p)];if(p.ig)nIg++}
 const vis=PA.filter(p=>UI.tgx?p.ig:!p.ig);for(const p of vis){cn.all++;if(p.z)cn.z++;if(p.sure===p.L.length)cn.s++;if(p.imp)cn.m++}
 const L=vis.filter(p=>!f||(f==="z"?p.z:f==="s"?p.sure===p.L.length:p.imp)).sort((a,b)=>b.imp-a.imp||b.z-a.z||b.pcs-a.pcs);
 TRL=open;const can=!!(X&&X.transfer)&&!X.ro,pcs=L.reduce((s,p)=>s+p.pcs,0),dsts=new Set(L.map(p=>p.dst)).size;
 const chip=(v,lb,n)=>`<button type="button" class="gz-chip${f===v?" gz-on":""}" data-sk="trf" data-v="${v}" aria-pressed="${f===v?"true":"false"}">${lb} <b data-notr>${fmt(n)}</b></button>`;
 const any=UI.q||UI.vn||UI.fcl||UI.fz||UI.fr||UI.tt,V=dyCS();if(!V||V.cl.indexOf(UI.fcl)<0)UI.fcl="";if(!V||V.z.indexOf(UI.fz)<0)UI.fz="";
 const flt=`<div class="gz-flt dyp-flt"><label>من فرع<select data-sf="fr" id="stk-fr" aria-label="من فرع">${opt(stores(1),UI.fr,"الكل")}</select></label><label>إلى فرع<select data-sf="tt" id="stk-tt" aria-label="إلى فرع">${opt(stores(1),UI.tt,"الكل")}</select></label><label>الكود<input type="search" data-sf="q" id="stk-q" value="${E(UI.q)}" placeholder="الكود أو بدايته" dir="ltr" aria-label="الكود"></label><label>اللون<select data-sf="fcl" id="stk-fcl" aria-label="اللون"${V&&V.cl.length?"":" disabled"}>${opt(V?V.cl:[],UI.fcl,V?"كل الألوان":"اكتب كوداً أولاً")}</select></label><label>المقاس<select data-sf="fz" id="stk-fz" aria-label="المقاس"${V&&V.z.length?"":" disabled"}>${opt(V?V.z:[],UI.fz,V?"كل المقاسات":"اكتب كوداً أولاً")}</select></label><label>المورد<select data-sf="vn" id="stk-vn" aria-label="المورد">${opt(vendors(),UI.vn,"كل الموردين")}</select></label>${myChip()}${any?`<button class="bt s stk-fx" type="button" data-sk="fclr" data-k="q,vn,fcl,fz,fr,tt">✕ مسح الفلاتر</button>`:""}</div>${UI.myx?myPanel():""}`;
 const chips=`<div class="tdy-fc">${chip("","الكل",cn.all)}${chip("z","المستلم نفد عنده",cn.z)}${chip("s","المؤكد فقط",cn.s)}${im.length?chip("m","فيها أكوادي المهمة",cn.m):""}${nIg||UI.tgx?`<button type="button" class="gz-chip${UI.tgx?" gz-on":""}" data-sk="tgx" aria-pressed="${UI.tgx?"true":"false"}">ما تجاهلته اليوم <b data-notr>${fmt(nIg)}</b></button>`:""}</div>`;
 const whN=(()=>{try{const D=dyNums();return D.wh?`<div class="dyp-li trp-wh"><span><b data-notr>${fmt(D.wh)}</b> صنفاً ناقصاً يُغطّى من المستودع أولاً<small>طلب المستودع لكل فرع يُعتمد من صفحة نواقص الفروع</small></span><button class="bt s" type="button" data-sk="shf" data-v="a">افتحها</button></div>`:""}catch(e){return ""}})();
 const head=`<p class="tdy-hint">كل بطاقة تحويل واحد من فرع إلى فرع: ماذا يُحوَّل ولماذا، وحال المستلم قبل وبعد. القاعدة: نسحب من فرع لا يبيع الصنف ونرسل لفرع ينقصه ويبيعه.</p>${flt}${gapNote(P)}${wayNote()}${chips}`;
 LASTX={name:"تحويلات-مقترحة",head:["من فرع","إلى فرع","الكود","اللون","المقاس","الكمية","رصيد المُرسِل","مبيعات المُرسِل","رصيد المستلم","مبيعات المستلم","الثقة"],rows:()=>{const o=[];for(const p of L)for(const l of p.L){const x=DATA.k[l.ki];o.push([DATA.st[l.src],DATA.st[l.dst],x[0],x[1],x[2],l.n,l.fon,l.fsold,l.ton,l.tsold,l.sure?"مؤكد":"راجعه"])}return o},prn:{ttl:"تحويلات مقترحة بين الفروع",sub:[UI.fr?"من: "+UI.fr:"",UI.tt?"إلى: "+UI.tt:""].filter(Boolean).join("  ←  "),ask:1}};
 if(UI.trx&&can){const rv=trRev(days);if(rv)return `<div class="gz-wrap sx-wrap dyp-w">${hidNote()}${rv}</div>`}
 const di=UI.tt?DATA.sti.get(UI.tt):undefined,dOrd=di!==undefined&&!UI.tgx&&!f&&!UI.fr&&!UI.q&&!UI.vn&&!my?L.length:0;if(dOrd)PLN=mycH(dashCalc()).PL;
 const bulk=`<div class="trp-bulk"><span>${L.length?`<b data-notr>${fmt(L.length)}</b> تحويلاً، <b data-notr>${fmt(pcs)}</b> قطعة، إلى ${rpCt(dsts,DYW.b)}`:"لا تحويلات"}${nSent?` · <b data-notr>${fmt(nSent)}</b> سطراً اعتُمد من قبل`:""}</span><span class="trp-bb">${can&&dOrd>1&&PLN&&PLN.tr.find(x=>x.ti===di)?`<button class="bt g" type="button" data-sk="pdst" data-v="${di}">اعتمد كل تحويلات ${sn(di)}</button>`:""}<button class="bt s" type="button" data-sk="prn">🖨 طباعة</button><button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button></span></div>`;
 if(!L.length)return `<div class="gz-wrap sx-wrap dyp-w">${hidNote()}${head}${whN?`<div class="dyp-c">${whN}</div>`:""}${bulk}<div class="stk-em">${UI.tgx?"لم تتجاهل شيئاً اليوم.":"لا تحويلات مقترحة بهذه الفلاتر 👌"}</div>${trDone()}</div>`;
 const lim=UI.prs>8?UI.prs:20,card=p=>{const k=p.src+"|"+p.dst,op=UI.tro===k,fN=E(DATA.st[p.src]),dN=E(DATA.st[p.dst]),fs=p.L.reduce((s,l)=>s+Math.max(0,N(l.fsold)),0),rv=p.L.length-p.sure;
  return `<div class="dyp-c trp-c${p.ig?" ig":""}"><div class="trp-top"><div class="trp-say">حوّل <b class="trp-qn" data-notr>${fmt(p.pcs)}</b> قطعة (${rpCt(p.L.length,TRW.l)})<br>من <b>${sn(p.src)}</b> إلى <b>${sn(p.dst)}</b></div><div class="trp-why"><span class="tdy-p s">المُرسِل: ${fs?`باع منها <b data-notr>${fmt(fs)}</b> فقط في الفترة`:"لم يبع منها شيئاً في الفترة"}</span><span class="tdy-p ${p.z?"z":"l"}">المستلم: ${p.z?`نفد عنده ${rpCt(p.z,TRW.l)}`:"رصيده أقل من الحد ويبيعها"}</span>${p.imp?`<span class="tdy-p x">${star()} ${rpCt(p.imp,TRW.l)} من أكوادك المهمة</span>`:""}${rv?`<span class="tdy-p l">${rpCt(rv,TRW.l)} بعلامة «راجعه»</span>`:`<span class="tdy-p g">كلها مؤكدة</span>`}${rtTag(p)}</div></div><div class="trp-acts">${p.ig?`<button class="bt s" type="button" data-sk="tig" data-v="${E(tigKey(p))}">أرجعه</button>`:`${can?`<button class="bt g" type="button" data-sk="trgo" data-f="${fN}" data-d="${dN}">اعتمد</button><button class="bt" type="button" data-sk="mk" data-f="${fN}" data-d="${dN}">عدّل الكمية</button>`:""}<button class="bt" type="button" data-sk="tig" data-v="${E(tigKey(p))}">تجاهل اليوم</button>`}<button class="bt s" type="button" data-sk="tro" data-v="${k}" aria-expanded="${op?"true":"false"}">${op?"أخفِ الأصناف":"اعرض الأصناف"}</button></div>${op?`<div class="trp-lines">${p.L.slice(0,60).map(l=>trLine(l,days)).join("")}${p.L.length>60?`<p class="stk-src">و<b data-notr>${fmt(p.L.length-60)}</b> صنفاً آخر (كلها في الإكسل).</p>`:""}</div>`:""}</div>`};
 return `<div class="gz-wrap sx-wrap dyp-w">${hidNote()}${head}${whN?`<div class="dyp-c">${whN}</div>`:""}${bulk}<div class="trp-list">${L.slice(0,lim).map(card).join("")}</div>${L.length>lim?`<button class="bt stk-more" type="button" data-sk="prsmore">عرض المزيد (${fmt(L.length-lim)})</button>`:""}${trDone()}</div>`}
// «أدواتي»: الأدوات الثلاث التي تغيّر ما يظهر في كل الصفحات
function vMyt(){LASTX=null;const im=impList(CFG),hd=hidList(CFG),alOk=tabOk("al",true)&&AL&&AL.l,on=alOk?AL.l.filter(x=>x.on!==0):[],hit=on.filter(x=>{const s=AL.f[x.id];return s&&Array.isArray(s.k)&&s.k.length}).length,M=mycGet();
 const card=(t,v,l,d,b,tab)=>`<section class="dyp-c myt-c"><h3>${t}</h3><div class="myt-v" data-notr>${fmt(v)}</div><b>${l}</b><p>${d}</p><button class="bt" type="button" data-sk="sxt" data-t="${tab}">${b}</button></section>`;
 return `<div class="gz-wrap sx-wrap dyp-w"><p class="tdy-hint">ثلاث أدوات تغيّر ما تراه في كل الصفحات: المهم يظهر أولاً، والمخفي لا يظهر، والتنبيه يصلك على جوالك.</p><div class="myt-g">${alOk?card("التنبيهات العاجلة",on.length,on.length?(hit?`تنبيهات تعمل، وينطبق منها ${fmt(hit)} الآن`:"تنبيهات تعمل، ولا شيء ينطبق الآن"):"لا تنبيهات بعد","إشعار على جوالك لحظة نزول الرصيد إلى حد تحدده.",on.length?"افتح التنبيهات":"تنبيه جديد","al"):""}${card("الأكواد المهمة",im.length,"كوداً تظهر أولاً في النواقص والتحويلات","وهي التي يفتح عليها «توزيع الأكواد»، وتُنبَّه إليها قبل أن تنفد.","عدّل القائمة","imp")}${card("الأكواد المخفية",hd.length,"كوداً لا تظهر في النواقص ولا التحويلات","تبقى في المبيعات وتحليل الكود ورصيد الفرع.","عدّل القائمة","hid")}</div><section class="dyp-c"><h3>أكواد أختارها</h3><p class="tdy-hint" style="margin:0 0 10px">فلتر مؤقت على هذا الجهاز: يحصر كل صفحات المسار في أكواد تكتبها، ويُلغى بضغطة.${M.on&&M.L.length?` يعمل الآن على <b data-notr>${fmt(M.L.length)}</b> كوداً.`:""}</p>${myChip()}${UI.myx?myPanel():""}</section></div>`}
// ======== 🪪 (v430) بطاقة الصنف: لكل فرع استلم كم وباع كم وعنده كم (بدل «رصيد الكود» و«تحليل الكود» و«رصيد فرع» في القوائم) ========
function vCrd(){
 const code=String(UI.code||"").trim(),has=code&&DATA.code.has(code),inp=`<label>الكود<input type="search" data-sf="code" id="stk-code" value="${E(code)}" placeholder="اكتب الكود" dir="ltr" aria-label="الكود"></label>`;
 if(!has){LASTX=null;return `<div class="gz-wrap sx-wrap dyp-w"><div class="gz-flt dyp-flt">${inp}</div><div class="stk-em">${code?`الكود <b data-notr dir="ltr">${E(code)}</b> غير موجود في ملف الكميات.`:"اكتب كوداً هنا أو في البحث أعلى الصفحة، أو اضغط أي كود في أي صفحة، لترى ما استلمه كل فرع منه وما باعه وما عنده."}</div></div>`}
 if(UI._kc!==code){UI._kc=code;UI.ccl="";UI.cz="";UI.dsr=""}
 const V=alVars(code),CL=V.cl.filter(Boolean),ZL=V.z.filter(Boolean);if(CL.indexOf(UI.ccl)<0)UI.ccl="";if(ZL.indexOf(UI.cz)<0)UI.cz="";
 const H=dashCalc(),P=H.P;DSH=H;const days=Math.max(1,H.days),K=crdCalc(DATA,CFG,code,{period:P,isBranch:ti=>isBr(DATA.st[ti]),okK:UI.ccl||UI.cz?ki=>{const x=DATA.k[ki];return (!UI.ccl||x[1]===UI.ccl)&&(!UI.cz||x[2]===UI.cz)}:null});
 const R=K.rows.slice().sort((a,b)=>b.sold-a.sold||b.on-a.on||(DATA.st[a.ti]<DATA.st[b.ti]?-1:1)),T={rcv:0,sold:0,on:0};for(const r of R){T.rcv+=r.rcv;T.sold+=r.sold;T.on+=Math.max(0,r.on)}
 const qf=META&&META.q&&META.q.from?String(META.q.from).slice(0,10):"",win=qf?qf+" ← "+qEnd():"حتى "+qEnd(),rc=n=>K.rc?fmt(n):"—";
 const nb=n=>`<b data-notr>${fmt(n)}</b>`,nm=nmOf(code),tn=dsTrN(H).get(code)||0,flt=UI.ccl||UI.cz;
 const cov=r=>{const on=r.on+r.way,c=trCov(on,Math.max(0,r.ps),days),st=on<=0?(r.ps>0||r.sold>0?"z":"l"):c===Infinity?"l":c<DYS.lo?"z":c>DYS.hi?"s":"g";return `<span class="tdy-p ${st}">${on<=0?(r.ps>0||r.sold>0?"نفد":"لا رصيد"):c===Infinity?"لم يُبع في الفترة":c<1?"أقل من يوم":"يكفي "+rpCt(Math.round(c),DSW.d)}</span>`};
 LASTX={name:"بطاقة-الصنف-"+code,head:["الكود","المخزن","استلم","باع","عنده","في الطريق"],rows:()=>[[code,DATA.st[K.wh.ti]||CFG.wh,"","",K.wh.on,""]].concat(R.map(r=>[code,DATA.st[r.ti],K.rc?r.rcv:"",r.sold,r.on,r.way])),prn:{ttl:"بطاقة الصنف "+code+(nm?" · "+nm:"")+(UI.ccl?" · "+UI.ccl:"")+(UI.cz?" · "+UI.cz:""),sub:win+(K.rc?" · استلمت الفروع "+fmt(T.rcv):"")+" · باعت "+fmt(T.sold)+" · عندها "+fmt(T.on)}};
 const row=r=>{const op=!flt&&String(UI.dsr)===String(r.ti);return `<div class="crd-rw${op?" op":""}">${flt?`<b><bdi dir="ltr" data-notr>${sn(r.ti)}</bdi></b>`:`<button type="button" class="dsb-bn" data-sk="dsr" data-v="${r.ti}" aria-expanded="${op?"true":"false"}" title="الألوان والمقاسات في هذا الفرع"><bdi dir="ltr" data-notr>${sn(r.ti)}</bdi></button>`}<span class="crd-n" data-notr>${rc(r.rcv)}</span><span class="crd-n" data-notr>${fmt(r.sold)}</span><span class="crd-n crd-on${r.on<=0?" z":""}" data-notr>${fmt(r.on)}</span><span class="crd-w">${r.way?`+<span data-notr>${fmt(r.way)}</span> في الطريق`:""}</span>${cov(r)}</div>${op?dsMx(code,r.ti):""}`};
 return `<div class="gz-wrap sx-wrap dyp-w"><div class="gz-flt dyp-flt">${inp}<label>اللون<select data-sf="ccl" id="stk-ccl" aria-label="اللون"${CL.length>1?"":" disabled"}>${opt(CL,UI.ccl,"كل الألوان")}</select></label><label>المقاس<select data-sf="cz" id="stk-cz" aria-label="المقاس"${ZL.length>1?"":" disabled"}>${opt(ZL,UI.cz,"كل المقاسات")}</select></label>${flt?`<button class="bt s stk-fx" type="button" data-sk="fclr" data-k="ccl,cz">✕ مسح الفلاتر</button>`:""}</div>
 <section class="dyp-c crd-hd"><div class="crd-tt"><h3><bdi dir="ltr" data-notr>${E(code)}</bdi> <small data-notr>${E(nm||"")}</small>${IMPS&&IMPS.has(code)?star():""}</h3><div class="stk-act">${tn&&!flt?`<button class="bt s" type="button" data-sk="dstr" data-v="${E(code)}">🔄 تحويلاته المقترحة (${fmt(tn)})</button>`:""}<button class="bt s" type="button" data-sk="crdds" data-v="${E(code)}">توزيعه على الميزان</button><button class="bt s" type="button" data-sk="prn">🖨 طباعة</button><button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button></div></div>
 <div class="crd-big"><div><span data-notr>${rc(T.rcv)}</span><b>استلمته الفروع</b></div><div><span data-notr>${fmt(T.sold)}</span><b>باعته الفروع</b></div><div><span data-notr>${fmt(T.on)}</span><b>عند الفروع الآن</b></div><div class="wh"><span data-notr>${fmt(Math.max(0,K.wh.on))}</span><b>في المستودع</b>${K.wh.pur?`<small>استلم من المورد ${nb(K.wh.pur)} في فترة المبيعات المختارة</small>`:""}</div></div></section>
 <section class="dyp-c crd-tb"><div class="crd-rw hh"><span>الفرع</span><span>استلم</span><span>باع</span><span>عنده</span><span></span><span>يكفيه</span></div>${R.length?R.map(row).join(""):`<div class="stk-em">لا فرع استلم هذا الصنف ولا باعه ولا عنده منه شيء${flt?" بهذا اللون والمقاس":""}.</div>`}</section>
 <p class="stk-src">«استلم» و«باع» من لقطة الأرصدة نفسها (${qf?`من <span data-notr dir="ltr">${E(qf)}</span> إلى <span data-notr dir="ltr">${E(qEnd())}</span>`:`حتى <span data-notr dir="ltr">${E(qEnd())}</span>`})، و«عنده» الرصيد الآن، و«يكفيه» بمعدل بيع الفترة المختارة.${K.rc?"":" ملف الأرصدة الحالي بلا عمود «المستلم»، فخانة «استلم» فارغة."}${flt?"":" اضغط اسم الفرع لترى ألوانه ومقاساته."}</p></div>`}
function body(){
 if(LOADING&&!DATA)return `<div class="stk-busy">جاري تحميل بيانات المخزون…</div>`;
 if(DATA&&DATA.has&&SXOLD.indexOf(UI.tab)>=0)sxFromOld(UI.tab);if(UI.tab==="imp"||UI.tab==="hid")UI.tab="codes";/* 🧭 (v421) الصفحات القديمة ← الأقسام الخمسة */if(X.ro&&(UI.tab==="cfg"||UI.tab==="al"))UI.tab="sum";if(UI.tab==="val"&&!X.sv)UI.tab="home";if(UI.tab==="plan")UI.tab="shn";// (v194) صلاحية المشاهدة: بلا تبويب القواعد
 const has=DATA&&DATA.has,t=has?UI.tab:"up",q=META&&META.q;if(has)envSync();
 const top=sxHead(t,has);// 🧭 (v421) البحث و🚨 و⚙ والفلاتر العامة والأقسام في رأس واحد
 const busy=BUSY?`<div class="stk-busy">${E(BUSY)} <span id="stk-pg" data-notr></span></div>`:"";
 // ملف الكميات أقدم من اليوم: الأرصدة المعروضة ليست أرصدة اللحظة
 const old=q&&q.to&&q.to<today()?Math.round((new Date(today()+"T12:00:00")-new Date(q.to+"T12:00:00"))/864e5):0;
 const stl=has&&old>0&&t!=="up"?`<div class="stk-rep w">ملف الكميات المرفوع قديم (${old===1?"من أمس":"منذ "+old+" يوماً"}): الأرصدة هنا حتى نهاية يوم <b data-notr>${E(qEnd())}</b>. ارفع ملف اليوم من تبويب «الربط مع النظام» لتكون الأرقام محدَّثة.</div>`:"";
 let v="";try{v=t==="up"?vUp():!has?vUp():t==="sum"?vDay():t==="shn"?vShn():t==="dsb"?vDsb():t==="trp"?vTrp():t==="myt"?vMyt():t==="more"?vDay():t==="crd"?vCrd():t==="bal"?vSim("b"):t==="stl"?vSim("z"):t==="sal"?vSim("s"):t==="prc"?vSim("p"):t==="codes"?vImp()+vHid():t==="dash"?vDash():t==="home"?vHome():t==="buy"?vBuy():t==="dist"?vDist():t==="ask"?vAsk():t==="need"?vNeed():t==="tr"?vTr():t==="out"?vOut():t==="plan"?vPlan():t==="item"?vItem():t==="pur"?vPur():t==="val"?vVal():t==="sales"?vSales():t==="stale"?vStale():t==="brh"?vBrh():t==="bst"?vBst():t==="cod"?vCod():t==="best"?vBest():t==="imp"?vImp():t==="hid"?vHid():t==="rpt"?vRep():t==="slp"?vSlp():t==="al"?vAl():vCfg()}catch(e){v=`<div class="stk-rep r">تعذّر عرض هذا التبويب (${E(String(e&&e.message||e).slice(0,80))}).</div>`}
 const mf=Object.keys(MFAIL).sort(),mfl=mf.join(" · "),fail=mf.length&&t!=="up"&&t!=="cfg"?`<div class="stk-rep r">تعذّر تحميل مبيعات هذه الشهور من ملفات التاريخ: <b data-notr>${E(mfl)}</b>، فالمبيعات المعروضة للفترة ناقصة بقدرها. تأكد من الإنترنت ثم <button class="bt s" type="button" data-sk="mretry">أعد المحاولة</button></div>`:"";
 return top+busy+(t!=="cfg"?stl:"")+fail+v;
}
const RO_ACT=["albAll","albNone","alcsx","alnew","aled","alsave","aldel","alon","cfgsave","cfgdef","pub","tabs","mk","mkgo","dgo","nmk","nmkgo","mkc","pgo","pdst","impadd","impx","impclr","hidadd","hidx","hidclr","hid1"];// ما لا يفعله صاحب صلاحية المشاهدة (والقواعد ترفضه أصلاً)
let PT=0;
function paint(keepFocus){
 if(!ROOT)return;const a=document.activeElement,id=a&&ROOT.contains(a)?a.id:"",s0=a&&id?[a.selectionStart,a.selectionEnd]:null;
 ROOT.innerHTML=body();orbInit();orbTick();
 if(X&&X.nav)try{X.nav()}catch(e){}/* (v226) أقسام المديول في القائمة الجانبية: القسم المفتوح والأقسام المتاحة */
 if(id&&keepFocus!==false){const el=g(id);if(el&&el.focus){try{el.focus({preventScroll:true});if(s0&&s0[0]!=null&&el.setSelectionRange)el.setSelectionRange(s0[0],s0[1])}catch(e){}}}
 // فترة تحتاج شهوراً لم تُحمَّل بعد
 const homeNeed=()=>{const p=period(),e=qEnd(),f0=prevYm(e.slice(0,7))+"-01",f6=addDays(e,-59),b=dHas()?{from:f0<f6?f0:f6,to:e}:null;return p&&b?{from:p.from<b.from?p.from:b.from,to:p.to>b.to?p.to:b.to}:p||b};
 const SXL=SXP.indexOf(UI.tab)>=0&&DATA&&DATA.has?sxMonths(UI.tab==="sum"?homeNeed():null):null;// 🧭 (v421)
 const P=SXL?null:UI.tab==="home"||UI.tab==="dash"||UI.tab==="brh"?homeNeed():UI.tab==="item"?itemNeed():UI.tab==="ask"?askNeed():UI.tab==="rpt"?rtNeed():UI.tab==="sales"?(UI.from&&UI.to&&UI.from<=UI.to?{from:UI.from,to:UI.to}:null):UI.tab==="pur"?(UI.pf&&UI.pt&&UI.pf<=UI.pt&&rcvMonths().length?{from:UI.pf,to:UI.pt}:null):(UI.tab==="up"||UI.tab==="cfg"||UI.tab==="val"?null:period());
 if(SXL&&SXL.length&&!BUSY)needMonths(SXL);
 else if(P&&!BUSY&&META&&META.d&&DATA&&months(P.from,P.to).some(ym=>META.d[ym]&&!DATA.d[ym]&&!MFAIL[ym]))needMonths(P.from,P.to);
 // (v248) شهور المشتريات اللازمة لاستثناء المستلم حديثاً من الراكد
 else if(!BUSY&&DATA&&DATA.has&&UI.tab!=="up"&&UI.tab!=="cfg"){const RR=rcvRange();if(RR&&months(RR.from,RR.to).some(ym=>META.d[ym]&&!DATA.d[ym]&&!MFAIL[ym]))needMonths(RR.from,RR.to)}
}
const later=()=>{clearTimeout(PT);PT=setTimeout(()=>paint(),260)};
function csv(){
 if(!LASTX)return;const LX=withName(LASTX,nmOf),q=v=>{let s=String(v==null?"":v);if(/^[=+\-@]/.test(s)&&isNaN(+s))s="'"+s;return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
 const t="﻿"+[LX.head].concat(LX.rows()).map(r=>r.map(q).join(",")).join("\r\n"),a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([t],{type:"text/csv;charset=utf-8"}));a.download="tasooma-"+LASTX.name+"-"+today()+".csv";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800);
}
function wire(){
 ROOT.addEventListener("mousedown",e=>{const g0=e.target&&e.target.closest&&e.target.closest(".gz-grip");if(!g0)return;const c=g0.closest(".gz-c");if(c)c.draggable=true});
 ROOT.addEventListener("mouseup",()=>{ROOT.querySelectorAll(".gz-c[draggable=true]").forEach(x=>{if(!GZD)x.draggable=false})});
 ROOT.addEventListener("dragstart",e=>{const c=e.target&&e.target.closest&&e.target.closest(".gz-c");if(!c||!c.draggable)return;GZD=c.dataset.gz;c.classList.add("gz-drag");try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",GZD)}catch(x){}});
 ROOT.addEventListener("dragover",e=>{if(!GZD)return;const c=e.target&&e.target.closest&&e.target.closest(".gz-c");if(!c||c.dataset.gz===GZD)return;e.preventDefault();ROOT.querySelectorAll(".gz-c.gz-over").forEach(x=>{if(x!==c)x.classList.remove("gz-over")});c.classList.add("gz-over")});
 ROOT.addEventListener("drop",e=>{if(!GZD)return;const c=e.target&&e.target.closest&&e.target.closest(".gz-c");const from=GZD;GZD="";if(!c||c.dataset.gz===from)return;e.preventDefault();const to=c.dataset.gz,o=gzGet(),r=c.getBoundingClientRect(),rtl=getComputedStyle(c).direction==="rtl",midX=e.clientX<r.left+r.width/2,after=e.clientY>r.bottom-r.height/4||(e.clientY>=r.top+r.height/4&&(rtl?midX:!midX));o.o.splice(o.o.indexOf(from),1);o.o.splice(o.o.indexOf(to)+(after?1:0),0,from);gzSave(o);paint(false)});
 ROOT.addEventListener("dragend",()=>{GZD="";ROOT.querySelectorAll(".gz-c").forEach(x=>{x.classList.remove("gz-drag","gz-over");x.draggable=false})});
 // (v407) سحب الأعمدة في قائمة أعمدة «التقارير»
 ROOT.addEventListener("dragstart",e=>{const m=e.target&&e.target.closest&&e.target.closest(".rp-mi");if(!m)return;RTDG=m.dataset.rpc;m.classList.add("rp-drg");try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",RTDG)}catch(x){}});
 ROOT.addEventListener("dragover",e=>{if(!RTDG)return;const m=e.target.closest&&e.target.closest(".rp-mi");if(m)e.preventDefault()});
 ROOT.addEventListener("drop",e=>{if(!RTDG)return;const m=e.target.closest&&e.target.closest(".rp-mi"),f=RTDG;RTDG="";if(!m)return;e.preventDefault();const r=m.getBoundingClientRect();rtDrop(f,m.dataset.rpc,e.clientY>r.top+r.height/2)});
 ROOT.addEventListener("dragend",()=>{RTDG=""});
 ROOT.addEventListener("click",e=>{const t=e.target.closest("[data-sk]");if(!t)return;const a=t.dataset.sk;
  if(X.ro&&RO_ACT.indexOf(a)>=0){e.preventDefault();if(X.toast)X.toast("هذا الإجراء للأدمن ومالك النظام فقط");return}// (v194) صلاحية المشاهدة
  if(/^rt/.test(a)){rtClick(a,t,e);return}// (v407) «التقارير»
  if(a==="fclr"){String(t.dataset.k||"").split(",").forEach(k=>{if(k==="st"||k==="vn"||k==="q"||k==="min"||k==="fr"||k==="tt"||k==="son"||k==="fcl"||k==="fz"||k==="ccl"||k==="cz")UI[k]=""});UI.trx=null;UI.lim=200;paint(false)}
  else if(a==="iclr"){UI.code="";UI.cl="";UI.sz="";paint(false);const el=g("stk-code");if(el)try{el.focus()}catch(x){}}
  else if(a==="trf"){UI.trf=t.dataset.v||"";UI.tro="";UI.prs=0;paint(false)}
  else if(a==="tgx"){UI.tgx=UI.tgx?0:1;UI.tro="";UI.prs=0;paint(false)}
  else if(a==="tro"){const v=t.dataset.v||"";UI.tro=UI.tro===v?"":v;paint(false)}
  else if(a==="tig"){const m=tigGet(),k=t.dataset.v||"";if(m[k])delete m[k];else m[k]=1;tigSave();paint(false)}
  else if(a==="trgo")mkTransfer(t.dataset.f,t.dataset.d,{});
  else if(a==="dsc"){UI.dsc=t.dataset.v||"";UI.dso=null;UI.lim=200;paint(false)}
  else if(a==="dsf"){UI.dsf=t.dataset.v||"";UI.dso=null;UI.lim=200;paint(false)}
  else if(a==="dso"){const v=t.dataset.v||"",cur=t.getAttribute("aria-expanded")==="true";UI.dso=cur?"":v;UI.dsr="";paint(false)}
  else if(a==="dsr"){const v=String(t.dataset.v||"");UI.dsr=String(UI.dsr)===v?"":v;paint(false)}
  else if(a==="dstr"){UI.q=t.dataset.v||"";UI.fcl="";UI.fz="";UI.tab="trp";UI.fr="";UI.tt="";UI.trf="";UI.tgx=0;UI.tro="";UI.lim=200;paint(false);window.scrollTo(0,0);if(X.nav)try{X.nav()}catch(x){}}
  else if(a==="crdds"){UI.q=t.dataset.v||"";UI.fcl="";UI.fz="";UI.dsf="";UI.dsc="all";UI.dso=null;UI.tab="dsb";paint(false);window.scrollTo(0,0);if(X.nav)try{X.nav()}catch(x){}}
  else if(a==="dscd"){UI.code=t.dataset.v||"";UI.tab="crd";paint(false);window.scrollTo(0,0);if(X.nav)try{X.nav()}catch(x){}}
  else if(a==="shb"){UI.shb=String(t.dataset.v||"");UI.lim=200;paint(false)}
  else if(a==="shf"){UI.shf=t.dataset.v||"";UI.shb="";UI.lim=200;if(UI.tab!=="shn")UI.tab="shn";paint(false);if(X.nav)try{X.nav()}catch(x){}}
  else if(a==="sec"){stockGo(t.dataset.v);if(X.nav)try{X.nav()}catch(x){}}
  else if(a==="sxt"){UI.tab=t.dataset.t;UI.fr="";UI.tt="";UI.trx=null;UI.lim=200;paint(false);window.scrollTo(0,0)}// 🧭 (v421) فلتر الكود العام يبقى
  else if(a==="sxq"){const el=g("stk-gzq");if(el)el.value=t.dataset.v||"";gzAsk()}// 🧭 (v423) سؤال جاهز لذيب
  else if(a==="fclr2"){UI.scb="";UI.scz="";UI.scn=0;paint(false)}
  else if(a==="scdc"){UI.scl=t.dataset.v||"";paint(false)}// 🔎 (v422) لون في «رصيد الكود»
  else if(a==="sxmore"){UI.sxm=1;paint(false);const el=g("stk-vn");if(el)try{el.focus()}catch(x){}}
  else if(a==="sxcz"){const R0=rtSt();R0.cl="";R0.z="";paint(false)}
  else if(a==="myx"){e.preventDefault();UI.myx=UI.myx?0:1;paint(false);if(UI.myx)setTimeout(()=>{const el=g("stk-myc");if(el)el.focus()},60)}
  else if(a==="tdc"){const v=t.dataset.v||"";UI.tc=UI.tc===v?"":v;UI.hx="";UI.lim=200;paint(false)}
  else if(a==="mycgo"||a==="mycimp"||a==="mycoff"||a==="mycx"){const M=mycGet(),el=g("stk-myc");
   if(a==="mycgo"){const add=impParse(el?el.value:"");if(!add.length&&!(M.L.length&&!M.on)){if(X.toast)X.toast("اكتب كوداً واحداً على الأقل");return}M.L=impParse((M.on?M.L:[]).concat(add.length?add:M.L).join(","));M.on=1}
   else if(a==="mycimp"){M.L=impList(CFG);M.on=M.L.length?1:0}
   else if(a==="mycoff")M.on=0;
   else{M.L=M.L.filter(c=>c!==t.dataset.c);if(!M.L.length)M.on=0}
   mycSave();GZC=null;UI.hx="";UI.tc="";UI.lim=200;paint(false)}
  else if(a==="tdv"){UI.tv=t.dataset.v;UI.hx="";UI.lim=200;paint(false)}
  else if(a==="tgo"){if(!TABS.some(x=>x[0]===t.dataset.t))return;UI.q=t.dataset.q||"";UI.st="";UI.vn="";UI.tab=t.dataset.t;UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="impadd"){const el=g("stk-imp-in"),add=impParse(el?el.value:""),L=impList(CFG);if(!add.length){if(X.toast)X.toast("اكتب كوداً واحداً على الأقل");return}const nw=add.filter(c=>L.indexOf(c)<0);if(!nw.length){if(X.toast)X.toast("هذه الأكواد موجودة في القائمة");return}const all=L.concat(nw);if(all.length>IMP_MAX&&X.toast)X.toast("الحد "+IMP_MAX+" كوداً: أُضيف ما يتسع فقط");saveImp(all.slice(0,IMP_MAX))}
  else if(a==="impx"){saveImp(impList(CFG).filter(c=>c!==t.dataset.c))}
  else if(a==="gzo"){e.preventDefault();const M=GZT[t.dataset.v];if(!M)return;UI.tab=M[2];UI.hx="";UI.lim=200;if(M[2]==="home"){UI.tc=t.dataset.c||({lost:"z",soon:"s",redist:"c"})[t.dataset.v]||"";UI.tv="br"}if(M[2]==="need")UI.sold=1;if(M[2]==="tr"){UI.trv="pair";UI.tt=UI.st||""}paint(false);window.scrollTo(0,0)}
  else if(a==="gzst"){UI.tab="need";UI.st=t.dataset.s||"";UI.sold=1;UI.hx="";UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="gzbr"){UI.tab="brh";UI.hx=String(t.dataset.v||"");UI.hk="n";paint(false);window.scrollTo(0,0)}
  else if(a==="gzpg"){const tb=t.dataset.t;if(tb!=="need"&&tb!=="bst"&&tb!=="stale")return;UI.tab=tb;UI.st=t.dataset.s||"";UI.q="";if(tb==="need")UI.sold=1;UI.hx="";UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="brback"){UI.hx="";paint(false);window.scrollTo(0,0)}
  else if(a==="brf"){UI.bf=t.dataset.v||"";paint(false)}
  else if(a==="gzh"){const o=gzGet();if(o.h.indexOf(t.dataset.v)<0)o.h.push(t.dataset.v);gzSave(o);paint(false);if(X.toast)X.toast("أُخفي الكارت، وتُرجعه من أسفل الصفحة")}
  else if(a==="gzsh"){const o=gzGet();o.h=o.h.filter(k=>k!==t.dataset.v);gzSave(o);paint(false)}
  else if(a==="gzrs"){try{localStorage.removeItem("stk_gz")}catch(x){}paint(false)}
  else if(a==="gzmv"){const o=gzGet(),v=t.dataset.v,vis=o.o.filter(k=>o.h.indexOf(k)<0),i=vis.indexOf(v),j=i+(t.dataset.d==="-1"?-1:1);if(i<0||j<0||j>=vis.length)return;const w=vis[j],a1=o.o.indexOf(v),a2=o.o.indexOf(w);o.o[a1]=w;o.o[a2]=v;gzSave(o);paint(false)}
  else if(a==="gzfs"){const L=gzFGet(),f={st:UI.st||"",vn:UI.vn||"",q:String(UI.q||"").trim()};if(L.some(x=>x.st===f.st&&x.vn===f.vn&&x.q===f.q)){if(X.toast)X.toast("هذا الفلتر محفوظ من قبل");return}L.unshift(f);gzFSave(L);paint(false);if(X.toast)X.toast("تم حفظ الفلتر على هذا الجهاز ✅")}
  else if(a==="gzfl"){e.preventDefault();const f=gzFGet()[+t.dataset.i];if(!f)return;UI.st=f.st||"";UI.vn=f.vn||"";UI.q=f.q||"";paint(false)}
  else if(a==="gzfx"){const L=gzFGet();L.splice(+t.dataset.i,1);gzFSave(L);paint(false)}
  else if(a==="gzask"){gzAsk()}
  else if(a==="hidadd"||a==="hid1"){const el=g("stk-hid-in"),add=a==="hid1"?impParse(t.dataset.c||""):impParse(el?el.value:""),L=hidList(CFG);if(!add.length){if(X.toast)X.toast("اكتب كوداً واحداً على الأقل");return}const nw=add.filter(c=>L.indexOf(c)<0);if(!nw.length){if(X.toast)X.toast("هذه الأكواد موجودة في القائمة");return}const all=L.concat(nw);if(all.length>HID_MAX&&X.toast)X.toast("الحد "+HID_MAX+" كوداً: أُضيف ما يتسع فقط");saveHid(all.slice(0,HID_MAX))}
  else if(a==="hidx"){saveHid(hidList(CFG).filter(c=>c!==t.dataset.c))}
  else if(a==="hidclr"){if(UI.hidc){UI.hidc=0;saveHid([])}else{UI.hidc=1;if(X.toast)X.toast("اضغط «إظهار الكل» مرة أخرى للتأكيد");setTimeout(()=>{UI.hidc=0},5000)}}
  else if(a==="impclr"){if(UI.impc){UI.impc=0;saveImp([])}else{UI.impc=1;if(X.toast)X.toast("اضغط «حذف الكل» مرة أخرى للتأكيد");setTimeout(()=>{UI.impc=0},5000)}}
  else if(a==="bstgo"){UI.tab="bst";UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="tab"){if(UI.tab!==t.dataset.t){UI.q="";UI.fr="";UI.tt="";UI.trx=null}/* فتح تبويب باليد = عرض جديد بلا بحث الكود ولا زوج الفروع السابق */UI.tab=t.dataset.t;UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="more"){UI.lim+=400;paint()}
  else if(a==="xls")csv();
  else if(a==="prn"){if(LASTX&&LASTX.rep)printRep();else printX()}
  else if(a==="rpmore"){UI.rx=UI.rx||{};UI.rx[t.dataset.v]=!UI.rx[t.dataset.v];paint(false)}
  else if(a==="sqt"){UI.sq=t.dataset.v;UI.sqx="";paint(false)}
  else if(a==="sqper"&&UI.a){UI.a.per="c";UI.a.from=t.dataset.f;UI.a.to=t.dataset.v;paint(false)}
  else if(a==="sqx"){UI.sqx=UI.sqx===t.dataset.v?"":t.dataset.v;paint(false)}
  else if(a==="sqrep"&&UI.a){UI.full=!UI.full;UI.rx=null;paint(false);window.scrollTo(0,0)}
  else if(a==="sqgo"&&UI.a){const q=UI.a,P=askP(),v=t.dataset.v,s=t.dataset.s||"";UI.q=q.code;UI.vn="";UI.st="";UI.fr="";UI.tt="";UI.trx=null;UI.nrx=null;if(P){UI.per="c";UI.from=P.from;UI.to=P.to}else UI.per="ytd";if(v==="need"){UI.st=s;UI.sold=1;UI.min=""}else if(v==="tr"){UI.tt=s;UI.trv="pair"}else UI.bx=q.code;UI.tab=v==="need"?"need":v==="tr"?"tr":"buy";UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="rpgo"){e.preventDefault();const el=document.getElementById("srp-"+t.dataset.v);if(el)el.scrollIntoView(true)}
  else if(a==="rprn")printRep();
  else if(a==="aiorb"){const on=orbOn();try{localStorage.setItem("stk_orb",on?"0":"1")}catch(e){}if(on)orbKill();paint(false)}
  else if(a==="aisnd"){try{localStorage.setItem("stk_snd",aiSndOn()?"0":"1")}catch(e){}paint(false);aiSnd("go")}
  else if(a==="mkc")mkCode(t.dataset.c||"");
  else if(a==="ps"){UI.ps=t.dataset.v==="t"?"t":"n";UI.px="";paint(false)}
  else if(a==="pexp"){const v=String(t.dataset.v||"");UI.px=UI.px===v?"":v;paint(false);if(UI.px){const r=ROOT.querySelector("tr.oxo");if(r&&r.scrollIntoView)try{r.scrollIntoView({block:"nearest"})}catch(e){}}}
  else if(a==="pgo")planSend(N(t.dataset.v));
  else if(a==="pdst")mkDst(N(t.dataset.v));
  else if(a==="pneed"){UI.q="";UI.vn="";UI.st=t.dataset.v||"";UI.sold=1;UI.tab="need";UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="ptr"){UI.q="";UI.vn="";UI.fr="";UI.tt=t.dataset.v||"";UI.trv="pair";UI.tab="tr";UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="slpo"){UI.tab="slp";UI.slx=t.dataset.v||"";UI.sla="";UI.lim=200;paint(false);window.scrollTo(0,0);const r=ROOT.querySelector("tr.oxo");if(r&&r.scrollIntoView)try{r.scrollIntoView({block:"center"})}catch(e){}}
  else if(a==="slpx"){const v=t.dataset.v||"";UI.slx=UI.slx===v?"":v;paint(false)}
  else if(a==="oexp"){const c=t.dataset.c||"";UI.ox=UI.ox===c?"":c;paint(false);if(UI.ox){const r=ROOT.querySelector("tr.oxo");if(r&&r.scrollIntoView)try{r.scrollIntoView({block:"nearest"})}catch(e){}}}
  else if(a==="omore"){UI.olim=(UI.olim||40)+40;paint(false)}
  else if(a==="obuy"){UI.q=t.dataset.c||"";UI.vn="";UI.tab="buy";UI.bx=UI.q;UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="ibuy"){UI.q=UI.code;UI.vn="";UI.tab="buy";UI.bx=UI.code;UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="iall"){UI.iall=true;paint(false)}
  else if(a==="iopen"){UI.iop=UI.iop===t.dataset.v?"":t.dataset.v;paint(false)}
  else if(a==="iflt"){UI.iflt=UI.iflt===t.dataset.v?"":t.dataset.v||"";UI.iop="";paint(false)}
  else if(a==="ibst"){UI.st=t.dataset.v||"";UI.q=UI.code;UI.vn="";UI.tab="bst";UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="ipvt"){UI.ipv=!UI.ipv;paint(false)}
  else if(a==="isort"){UI.isort=t.dataset.v==="st"?"st":t.dataset.v==="on"?"on":"sold";paint(false)}
  else if(a==="ihm"){UI.ihm=t.dataset.v==="sold"?"sold":"on";paint(false)}
  else if(a==="lxt"){UI.lx={w:t.dataset.w||"",t:"store",v:""};paint(false);const el=g("stk-lxw");if(el){try{el.scrollIntoView({block:"center"})}catch(x){}}}
  else if(a==="lxx"){UI.lx=null;paint(false)}
  else if(a==="lxs")lexSaveForm();
  else if(a==="lxo"){const L=lexLoad();L.open=!L.open;paint(false)}
  else if(a==="lxd"){const L=lexLoad(),e=L.d[N(t.dataset.i)];if(e){const k=normAr(e.w);lexDb(T=>{T.d=T.d.filter(x=>normAr(x.w)!==k)})}if(UI.aq&&UI.a)doAsk(UI.aq);else paint(false)}
  else if(a==="lxuc"){lexDb(T=>{T.u=T.u.filter(e=>!e.w)});paint(false)}
  else if(a==="lqo"){const L=lexLoad();L.qo=!L.qo;paint(false)}
  else if(a==="lqa")lqAdd();
  else if(a==="lqc")lqCopy();
  else if(a==="lqd"){const k=normAr(t.dataset.x||"");lexDb(T=>{T.u=T.u.filter(e=>e.w||normAr(e.q)!==k)});paint(false)}
  else if(a==="lqk"){const ok=lqList(lexLoad()).filter(e=>e.ok).map(e=>normAr(e.q));lexDb(T=>{T.u=T.u.filter(e=>e.w||ok.indexOf(normAr(e.q))<0)});paint(false)}
  else if(a==="lqx"){if(!confirm("مسح كل الأسئلة من القائمة؟ (لكل من يفتح «تحليل المخزون»)"))return;lexDb(T=>{T.u=T.u.filter(e=>e.w)});paint(false)}
  else if(a==="lxp"){const L=lexLoad(),q=String(UI.aq||"").trim().slice(0,200);if(q){const on=L.p.indexOf(q)<0;lexDb(T=>{T.p=T.p.filter(x=>x!==q);if(on)T.p.unshift(q)});paint(false)}}
  else if(a==="lxup"){const q=t.dataset.x;lexDb(T=>{T.p=T.p.filter(x=>x!==q)});paint(false)}
  else if(a==="nmk"){if(!nSel().length){if(X.toast)X.toast("حدِّد السطور أولاً بالمربع في أول كل سطر");return}UI.nrx={q:{}};paint(false);try{ROOT.scrollIntoView({block:"start"})}catch(x){}}
  else if(a==="nmkx"){UI.nrx=null;paint(false)}
  else if(a==="nmkgo")nSend();
  else if(a==="nsclr"){UI.nsel={};UI.nrx=null;paint(false)}
  else if(a==="tsclr"){UI.tsel={};paint(false)}
  else if(a==="code"){e.preventDefault();UI.code=t.dataset.c;UI.tab="crd";UI.cl="";UI.sz="";paint(false);window.scrollTo(0,0)}
  else if(a==="ask"){const el=g("stk-ask");doAsk(el?el.value:UI.aq)}
  else if(a==="ex")doAsk(t.dataset.x);
  else if(a==="pick"&&UI.a){e.preventDefault();const k=t.dataset.k;if(k==="store"||k==="code"||k==="cl"||k==="vendor"){UI.a[k]=t.dataset.v||"";UI.a.amb[k]=[];if(k==="code"){UI.a.cl="";UI.a.z="";UI.a.amb.cl=[]}UI.sqx="";const sc=t.closest(".sqa");if(sc&&k==="store"){if(!UI.a.store)UI.a.where=false}paint(false);if(sc)window.scrollTo(0,0)}else if(k==="pre"){UI.a.pre="";paint(false)}else if(k==="money"){UI.a.money=false;paint(false)}}
  // (v180) اسم في جدول ترتيب أو مقارنة ← بطاقته (بلا ترتيب ولا مقارنة ولا «مين عنده»)
  else if(a==="rgo"&&UI.a){e.preventDefault();const q=UI.a,k=t.dataset.k,v=t.dataset.v||"";if(k!=="store"&&k!=="code"&&k!=="vendor")return;if(q.cmp&&q.cmp.st)q.store=k==="store"?v:"";q[k]=v;if(k==="code"){q.cl="";q.z="";if(q.zs&&q.zs.length===1)q.z=q.zs[0];q.zs=[];q.cls=[]}q.rank=null;q.where=false;q.cmp=null;UI.sq="";UI.sqx="";UI.full=false;UI.lim=200;paint(false);window.scrollTo(0,0)}
  // (v187) توزيع حاوية
  else if(a==="dadd"){dLoad().lines.push(dBlank());dSave();paint(false);const el=g("dl"+(DS.lines.length-1)+"c");if(el)try{el.focus()}catch(x){}}
  else if(a==="ddel"){const S=dLoad(),i=+t.dataset.i,nv={};if(!(i>=0&&i<S.lines.length))return;S.lines.splice(i,1);Object.keys(S.ov).forEach(k=>{const p=k.split("|"),j=+p[0];if(j<i)nv[k]=S.ov[k];else if(j>i)nv[(j-1)+"|"+p[1]]=S.ov[k]});S.ov=nv;while(S.lines.length<3)S.lines.push(dBlank());dSave();paint(false)}
  else if(a==="dclr"){if(!confirm("مسح كل أصناف الحاوية وتعديلات اليد؟ (القواعد تبقى)"))return;const S=dLoad();S.lines=[dBlank(),dBlank(),dBlank()];S.ov={};S.sent={};S.ctn={};UI.dsn=false;dSave();paint(false)}
  else if(a==="dpaste"){UI.dp=!UI.dp;paint(false);const el=g("stk-dpt");if(el)try{el.focus()}catch(x){}}
  else if(a==="dpok"){const el=g("stk-dpt"),S=dLoad();if(!el)return;let n=0;
   // (v198) بيان بالعرض (المقاسات أعمدة): كل خانة = سطر بالحبة. تعديلات اليد تُلغى لأن ترقيم السطور يتغيّر
   // (v265) والبيان بالطول (سطر لكل مقاس وكراتينه: بيان الشال) كمان: كراتين السطر في cn
   const ST0=parseList(el.value),ST=ST0.ok?ST0:parseStatement(el.value);if(ST.ok){S.lines=S.lines.filter(l=>String(l.c||"").trim()||N(l.ct)>0);S.ov={};if(!ST.tall)S.ctn=Object.assign(S.ctn&&typeof S.ctn==="object"?S.ctn:{},ST.ctn);let add=0;for(const x of ST.lines){if(S.lines.length>=DMAX)break;const o=S.lines.find(l=>l.md==="p"&&String(l.c).trim()===x.c&&String(l.cl||"").trim()===x.cl&&String(l.z||"").trim()===x.z);if(o){o.ct=x.q;if(x.cn)o.cn=x.cn;else delete o.cn}else{const nl={c:x.c,cl:x.cl,z:x.z,ct:x.q,pk:"",md:"p",ref:""};if(x.cn)nl.cn=x.cn;S.lines.push(nl)}add++}
    while(S.lines.length<3)S.lines.push(dBlank());UI.dp=false;UI.dvw="w";dSave();paint(false);if(X.toast)X.toast("قُرئ البيان: "+ST.colors+" لون × "+ST.sizes.length+" مقاس = "+add+" خانة"+(add<ST.lines.length?" (الباقي تجاوز الحد "+DMAX+")":""));return}
   S.lines=S.lines.filter(l=>String(l.c||"").trim()||N(l.ct)>0);
   String(el.value||"").split(/\r?\n/).forEach(row=>{const p=row.split(row.indexOf("\t")>=0?"\t":/[,;،]/).map(s=>String(s).trim());if(!p[0]||S.lines.length>=DMAX)return;const ct=N(arDig(p[3]||"")),pk=N(arDig(p[4]||""));if(!(ct>0)&&!/\d/.test(p[0]))return;/* سطر عناوين */S.lines.push({c:p[0].slice(0,40),cl:(p[1]||"").slice(0,40),z:(p[2]||"").slice(0,20),ct:ct>0?ct:"",pk:pk>0?pk:"",md:"c",ref:""});n++});
   while(S.lines.length<3)S.lines.push(dBlank());UI.dp=false;dSave();paint(false);if(X.toast)X.toast(n?"أُضيف "+n+" سطر":"لم أجد صفوفاً صالحة")}
  else if(a==="dro"){UI.dro=!UI.dro;paint(false)}
  else if(a==="dvw"){UI.dvw=t.dataset.v==="l"?"l":"w";paint(false)}
  else if(a==="dunit"){const S=dLoad();S.rules.unit=t.dataset.v==="p"?"p":"c";S.ov={};dSave();paint(false)}// (v265) بالكرتون / بالحبة (تعديلات اليد تُلغى لأن الوحدة اتغيّرت)
  else if(a==="prnb"||a==="xlsb"){if(!BRX){if(X.toast)X.toast("لا بيان للطباعة");return}const o=LASTX;LASTX=BRX;try{if(a==="prnb")printX();else csv()}finally{LASTX=o}}
  else if(a==="ddef"){const S=dLoad();S.rules=Object.assign({},DDEF,{lv:{}});S.ov={};dSave();paint(false)}
  else if(a==="dovx"){dLoad().ov={};dSave();paint(false)}
  // (v188) التوزيع ← طلبات، ومراجعة التحويل قبل إنشائه
  else if(a==="dsn"){UI.dsn=!UI.dsn;UI.dsel={};paint(false)}
  else if(a==="dsall"){const S=dLoad(),v=t.dataset.v==="1";UI.dsel={};DORD.forEach(o=>{const s=S.sent[o.c];if(!(s&&s.h===o.h))UI.dsel[o.c]=v});paint(false)}
  else if(a==="dgo")dSend();
  else if(a==="mkx"){UI.trx=null;UI.fr="";UI.tt="";paint(false)}
  else if(a==="mkgo"&&UI.trx)mkTransfer(UI.trx.f,UI.trx.d,UI.trx.q||{});
  // (v186) اليوم / الشراء / التحويلات بالكود
  else if(a==="trv"){UI.trv=t.dataset.v==="code"?"code":"pair";UI.lim=200;paint(false)}
  else if(a==="trc"){UI.q=t.dataset.c||"";UI.fr="";UI.tt="";UI.trv="pair";UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="bx"){UI.bx=UI.bx===t.dataset.c?"":t.dataset.c;paint(false)}
  else if(a==="hgo"){const tb=t.dataset.t;if(tb!=="buy"&&tb!=="need"&&tb!=="tr"&&tb!=="stale")return;UI.q="";UI.st="";UI.vn="";UI.fr="";UI.tt="";if(tb==="tr")UI.trv=t.dataset.v==="code"?"code":"pair";if(tb==="need")UI.sold=1;UI.tab=tb;UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="hbx"||a==="hpl"){if(e.target&&e.target.closest&&e.target.closest("label.ck,input"))return;e.preventDefault();const v=String(t.dataset.v||"");if(a==="hpl"||UI.tab!=="brh")UI.tab="home";if(a==="hpl"){UI.tc="";UI.tv="br"}UI.hx=a==="hbx"&&UI.hx===v?"":v;if(a==="hpl")UI.hk=t.dataset.s==="t"?"t":"n";paint(false);if(UI.hx){const d=g("stk-bd");if(d&&d.scrollIntoView){try{d.scrollIntoView({block:"start",behavior:"smooth"})}catch(x){}}}}
  else if(a==="hbk"){UI.hk=t.dataset.v==="t"?"t":"n";paint(false)}
  else if(a==="hprv"){UI.tab="tr";UI.trv="pair";UI.trx=null;UI.q="";UI.vn="";UI.fr=t.dataset.f||"";UI.tt=t.dataset.d||"";UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="hdp"){UI.dp=t.dataset.v==="30"||t.dataset.v==="ytd"?t.dataset.v:"m";paint(false)}
  else if(a==="hprn")printDash();
  else if(a==="hst"){e.preventDefault();UI.q="";UI.vn="";UI.st=t.dataset.v||"";UI.sold=1;UI.tab="need";UI.lim=200;paint(false);window.scrollTo(0,0)}
  // (v181) تحليل صنف
  else if(a==="vretry"){VALS=0;paint(false)}
  else if(a==="vst"){e.preventDefault();UI.vs=String(t.dataset.v||"");paint(false);window.scrollTo(0,0)}
  else if(a==="vq"){const l=valLast()||today(),v=t.dataset.v;if(v==="y"){UI.vf=l.slice(0,4)+"-01-01";UI.vt=l}else if(v==="pm"){const p=prevYm(l.slice(0,7));UI.vf=p+"-01";UI.vt=p+"-"+p2(dim(p))}else{UI.vf=l.slice(0,7)+"-01";UI.vt=l}paint(false)}
  else if(a==="pxd"){UI.pxd=UI.pxd===t.dataset.d?"":String(t.dataset.d||"");paint(false)}
  else if(a==="icode"){e.preventDefault();UI.code=t.dataset.c||"";UI.cl="";UI.sz="";paint(false)}
  else if(a==="ineed"||a==="istale"||a==="itr"){UI.q=UI.code;UI.st="";UI.vn="";UI.fr="";UI.tt="";if(a==="ineed")UI.sold=1;UI.tab=a==="ineed"?"need":a==="istale"?"stale":"tr";UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="ivn"){e.preventDefault();const v=t.dataset.v||"";UI.tab="ask";UI.aq="المورد "+v;UI.a=parseAsk(UI.aq,askCtx());UI.a.vendor=v;UI.a.amb.vendor=[];UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="pswap"){const r=UI.pr||"store",c=UI.pc===undefined?"size":UI.pc;if(c){UI.pr=c;UI.pc=r;paint()}}
  else if(a==="norank"&&UI.a){UI.a.rank=null;paint(false)}
  else if(a==="zrk"&&UI.a){UI.a.rank={dir:-1,n:60,by:"size",m:"sold"};UI.a.zs=[];UI.a.cls=[];UI.lim=200;paint(false)}
  else if(a==="mretry"){MFAIL={};paint(false)}
  else if(a==="foed"){const F=focLoad();F.open=!F.open;F.bad=[];paint(false)}
  else if(a==="fom"){const F=focLoad();F.m=t.dataset.v==="only"?"only":t.dataset.v==="off"?"off":"first";focSave();UI.lim=200;UI.trx=null;paint(false)}
  else if(a==="fovx"){const F=focLoad();F.v=F.v.filter(v=>v!==t.dataset.v);focSave();paint(false)}
  else if(a==="focx"){const F=focLoad();F.c=F.c.filter(c=>c!==t.dataset.c);focSave();paint(false)}
  else if(a==="foclr"){const F=focLoad();if(confirm("مسح قائمة التركيز كلها؟")){F.v=[];F.c=[];F.bad=[];focSave();paint(false)}}
  else if(a==="nowhere"&&UI.a){UI.a.where=false;paint(false)}
  else if(a==="nocmp"&&UI.a){const q=UI.a;if(q.cmp&&q.cmp.st)q.store=q.cmp.st[0]||"";if(q.cmp&&q.cmp.codes){q.code=q.cmp.codes[0]||"";q.cl="";q.z=""}q.cmp=null;paint(false)}
  else if(a==="acode"&&UI.a){e.preventDefault();UI.a.code=t.dataset.c;UI.a.cl="";UI.a.z="";UI.a.amb.code=[];paint(false);window.scrollTo(0,0)}
  else if((a==="goneed"||a==="gostale"||a==="goitem"||a==="gosales")&&UI.a){const q=UI.a,P=askP();
   if(a==="goitem"){UI.code=q.code;UI.tab="item"}
   else if(a==="gosales"){UI.code=q.code;UI.cl=q.cl;UI.sz=q.z;UI.st=q.store;if(P){UI.from=P.from;UI.to=P.to}UI.tab="sales"}
   else{UI.st=q.store;UI.vn=q.vendor||"";UI.q=(q.need||q.stale)&&q.code?q.code:"";UI.tab=a==="goneed"?"need":"stale";if(P){UI.per="c";UI.from=P.from;UI.to=P.to}else UI.per="ytd"}
   UI.lim=200;paint(false);window.scrollTo(0,0)}
  else if(a==="goval"&&UI.a){const q=UI.a,R=monR(askP());UI.vs=valSt(q.store)||"";UI.vf=R.from;UI.vt=R.to;UI.tab="val";paint(false);window.scrollTo(0,0)}
  else if(a==="gopur"&&UI.a){const q=UI.a,P=askP();UI.code=q.code;UI.cl=q.cl;UI.sz=q.z;if(P){UI.pf=P.from;UI.pt=P.to}UI.tab="pur";paint(false);window.scrollTo(0,0)}
  else if(a==="recon")doRecon();
  else if(a==="pub")publish(false);
  else if(a==="schsave")schSave();
  else if(a==="alnew"){UI.alf={id:"",nm:"",k:"lo",bm:"*",bs:[],cs:{},c:"",n:3,st:"",lv:"c"};paint(false);setTimeout(()=>{const el=g("sal-c");if(el)try{el.focus()}catch(x){}},50)}
  else if(a==="aled"){const x=AL&&AL.l.find(y=>y.id===t.dataset.i);if(x){UI.alf={id:x.id,nm:x.nm||"",k:x.k,bm:x.br==="*"?"*":"pick",bs:x.br==="*"?[]:Array.isArray(x.br)?x.br.slice():[x.br],cs:JSON.parse(JSON.stringify(x.cs||{})),c:x.c.join(" "),n:x.n,st:x.st?String(x.st):"",lv:x.lv};paint(false);window.scrollTo(0,0)}}
  else if(a==="alcan"){UI.alf=null;paint(false)}
  else if((a==="albAll"||a==="albNone")&&UI.alf){alGrab();UI.alf.bs=a==="albAll"?alPlaces():[];paint(false)}
  else if(a==="alcsx"&&UI.alf){alGrab();delete UI.alf.cs[t.dataset.c];paint(false)}
  else if(a==="alsave")alSubmit();
  else if(a==="alon"){const L=(AL?AL.l:[]).map(y=>y.id===t.dataset.i?Object.assign({},y,{on:y.on===0?1:0}):y);alSave(L,L.find(y=>y.id===t.dataset.i).on===0?"أُوقف التنبيه":"عاد التنبيه للعمل ✅")}
  else if(a==="aldel"){const x=AL&&AL.l.find(y=>y.id===t.dataset.i);if(x&&window.confirm("حذف هذا التنبيه؟ لن يصلك عنه أي إشعار بعد الآن."))alSave(AL.l.filter(y=>y.id!==x.id),"حُذف التنبيه")}
  else if(a==="schundo"){UI.sch=null;paint(false)}
  else if(a==="lman"){UI.man=!LMO;paint(false)}
  else if(a==="tabs")tabAll();
  else if(a==="recx"||a==="qx"){const X1=xOther(a==="recx"?"rec":t.dataset.k);if(X1){const keep=LASTX;LASTX=X1;csv();LASTX=keep}}
  else if(a==="ala"){const k=String(g("stk-an").value||"").trim().slice(0,40),s=g("stk-as").value;if(!k||!s){if(X.toast)X.toast("اكتب الاسم واختر المخزن");return}
   const rest=(CFG.ov||[]).filter(o=>!(o.t==="a"&&wkey(o.k)===wkey(k)));if(rest.length>=60){if(X.toast)X.toast("وصلت إلى الحد الأقصى (60) للحدود الخاصة والأسماء");return}CFG.ov=rest.concat([{t:"a",k,s}]);askReset();paint()}
  else if(a==="mk"){UI.trx={f:t.dataset.f,d:t.dataset.d,q:{}};UI.fr=t.dataset.f;UI.tt=t.dataset.d;UI.lim=200;paint(false);window.scrollTo(0,0)}/* (v188) مراجعة وتعديل الكميات أولاً */
  else if(a==="prv"){UI.trx=null;UI.fr=t.dataset.f;UI.tt=t.dataset.d;UI.lim=200;paint(false)}
  else if(a==="prsmore"){UI.prs=(UI.prs||8)+20;paint()}
  else if(a==="cfgsave")saveCfg();
  else if(a==="cfgdef"){CFG=Object.assign({},DEF,{ex:DEF.ex.slice(),ov:[]});paint()}
  else if(a==="ovx"){CFG.ov=(CFG.ov||[]).filter((o,i)=>i!==+t.dataset.i);askReset();paint()}
  else if(a==="ova"){const ty=g("stk-ot").value,k=String(ty==="c"?g("stk-oc").value:g("stk-ov").value).trim(),mn=N(g("stk-om").value);if(!k||mn<1){if(X.toast)X.toast(ty==="c"?"اكتب الكود":"اختر المورد");return}
   CFG.ov=(CFG.ov||[]).filter(o=>!(o.t===ty&&o.k===k)).concat([{t:ty,k:k.slice(0,60),min:Math.min(9999,mn)}]);paint()}});
 const set=t=>{const af=t.dataset.af;
  if(t.dataset.sch!==undefined){const k=t.dataset.sch;if(["full","live","from","to"].indexOf(k)<0)return false;UI.sch=Object.assign(schOf(),UI.sch||{});UI.sch[k]=Math.round(N(t.value));return true}// ⏱ (v401) المواعيد قبل الحفظ
  // (v187) توزيع حاوية: خانة في الجدول (تعديل يد)، سطر صنف، قاعدة، مستوى فرع
  if(t.dataset.dsb!==undefined){UI.dsel=UI.dsel||{};UI.dsel[String(t.dataset.dsb).slice(0,3)]=!!t.checked;return true}
  if(t.dataset.nq!==undefined&&UI.nrx){UI.nrx.q=UI.nrx.q||{};UI.nrx.q[t.dataset.nq]=t.value===""?0:Math.max(0,Math.min(99999,Math.round(N(t.value))));return true}
  if(t.dataset.tq!==undefined&&UI.trx){const mx=Math.max(0,N(t.max));UI.trx.q=UI.trx.q||{};UI.trx.q[t.dataset.tq]=t.value===""?0:Math.max(0,Math.min(mx||99999,Math.round(N(t.value))));return true}
  if(t.dataset.dx!==undefined){const S=dLoad(),k=t.dataset.dx;if(t.value==="")delete S.ov[k];else S.ov[k]=Math.max(0,N(t.value));dSave();return true}
  if(t.dataset.dw!==undefined){const S=dLoad(),p=t.dataset.dw.split("|"),r=DWK.rows[+p[0]],z=DWK.cols[+p[1]],v=Math.max(0,N(t.value));if(!r||z===undefined||!(v>0)||S.lines.length>=DMAX)return false;S.lines.push({c:r.c,cl:r.cl,z,ct:v,pk:"",md:"p",ref:""});dSave();return true}
  if(t.dataset.dl!==undefined){const S=dLoad(),p=t.dataset.dl.split("|"),i=+p[0],f=p[1];if(!(i>=0&&i<S.lines.length)||["c","cl","z","ct","pk","md","ref"].indexOf(f)<0)return false;const l=S.lines[i];
   l[f]=f==="ct"||f==="pk"?(t.value===""?"":Math.max(0,N(t.value))):f==="md"?(t.value==="p"?"p":"c"):String(t.value).trim().slice(0,40);Object.keys(S.ov).forEach(k=>{if(k.split("|")[0]===String(i))delete S.ov[k]});dSave();return true}
  if(t.dataset.dr!==undefined){const S=dLoad(),k=t.dataset.dr;if(["on","wh","cs","cmin","cmax","ps","pmin","pmax","mode"].indexOf(k)<0)return false;S.rules[k]=k==="mode"?(t.value==="all"||t.value==="eq"?t.value:"smart"):(t.value===""?"":Math.max(0,N(t.value)));S.ov={};dSave();return true}
  if(t.dataset.dv!==undefined){const S=dLoad();S.rules.lv[String(t.dataset.dv).slice(0,3)]=Math.max(0,N(t.value));S.ov={};dSave();return true}
  if(af==="ccodes"&&UI.a){const q=UI.a,low=new Map();DATA.code.forEach((v,c)=>low.set(String(c).toLowerCase().replace(/\s+/g,""),c));const got=[],bad=[];
   String(t.value).split(/[,،؛\n]+/).map(s=>s.trim()).filter(Boolean).forEach(s=>{const c=low.get(s.toLowerCase().replace(/\s+/g,""));if(c){if(got.indexOf(c)<0)got.push(c);return}s.split(/\s+/).forEach(w=>{const c2=low.get(w.toLowerCase());if(c2){if(got.indexOf(c2)<0)got.push(c2)}else if(w)bad.push(w)})});
   q.unk=bad.slice(0,10);UI.lim=200;if(got.length>1)q.cmp={codes:got.slice(0,15)};else{q.cmp=null;q.code=got[0]||""}return true}
  if(af&&UI.a&&(af==="cst"||af==="rby"||af==="rm"||af==="rdir"||af==="rn"||af==="bfrom"||af==="bto")){const q=UI.a,v=t.value;UI.lim=200;
   if(af==="cst"){if(!q.cmp||!q.cmp.st)return false;const L=q.cmp.st.slice(),i=+t.dataset.i;if(v)L[i]=v;else L.splice(i,1);q.cmp.st=L.filter((s,j)=>s&&L.indexOf(s)===j).slice(0,4);if(q.cmp.st.length<2){q.store=q.cmp.st[0]||"";q.cmp=null}else q.store=q.cmp.st[0];return true}
   if(af==="bfrom"||af==="bto"){if(q.cmp&&q.cmp.b)q.cmp.b[af==="bfrom"?"from":"to"]=v;return true}
   if(!q.rank)return false;if(af==="rby")q.rank.by=v;else if(af==="rm")q.rank.m=v==="on"?"on":v==="rc"?"rc":"sold";else if(af==="rdir")q.rank.dir=v==="1"?1:-1;else q.rank.n=Math.max(1,Math.min(100,N(v)||10));return true}
  if(af&&UI.a){const q=UI.a;q[af]=t.value;UI.lim=200;if(af==="code"){q.code=String(t.value).trim();q.cl="";q.z="";q.amb.code=[];q.amb.cl=[]}if(af==="cl")q.z="";if(af==="store")q.amb.store=[];
   if(af==="per"&&t.value==="c"&&!(q.from&&q.to)){q.to=qEnd();q.from=addDays(q.to,-29)}return true}
  if(t.dataset.alf&&UI.alf){alGrab();if(t.dataset.alf==="lv"){const w=UI.alf.lva;UI.alf.lvm=1;UI.alf.lva=0;return !!w}return ["k","c","bm"].indexOf(t.dataset.alf)>=0}// 🚨 (v418)
  if(t.dataset.alfb!==undefined&&UI.alf){alGrab();const f=UI.alf,v=t.dataset.alfb;f.bs=f.bs.filter(x=>x!==v);if(t.checked)f.bs.push(v);return true}
  if(t.dataset.alcs!==undefined&&UI.alf){alGrab();const f=UI.alf,c=t.dataset.alcs,k=t.dataset.f==="z"?"z":"cl",o=f.cs[c]||(f.cs[c]={}),L=(o[k]||[]).filter(x=>x!==t.value);if(t.checked)L.push(t.value);o[k]=L;if(t.checked&&f.lv!=="s"&&!f.lvm){f.lv="s";f.lva=1}return true}
  const k=t.dataset.sf;if(k){UI[k]=t.type==="checkbox"?(t.checked?1:0):t.value;UI.lim=200;if(k==="code"){UI.cl="";UI.sz=""}if(k==="q"){UI.fcl="";UI.fz="";UI.dso=null}if(k==="fcl"||k==="fz"||k==="q")UI.shb=UI.shb||"";if(k==="cl")UI.sz="";return true}
  if(t.dataset.hck){const o=chkLoad(),k=String(t.dataset.hck).slice(0,20);if(t.checked)o[k]=1;else delete o[k];chkSave(o);return true}
  if(t.dataset.pr){const v=priParse(t.value).join(",");CFG.ov=(CFG.ov||[]).filter(o=>!(o&&o.t==="pri")).concat([{t:"pri",k:"pri",s:v}]);t.value=priParse(v).join(", ");return false}
  if(t.dataset.frs){const v=Math.max(0,Math.min(365,Math.round(N(t.value))));CFG.ov=(CFG.ov||[]).filter(o=>!(o&&o.t==="fr")).concat([{t:"fr",k:"fr",min:v}]);ENVK="";HOMEC=null;return false}
  if(t.dataset.cv){const v=Math.max(0,Math.min(365,Math.round(N(t.value))));CFG.ov=(CFG.ov||[]).filter(o=>!(o&&o.t==="cov")).concat([{t:"cov",k:"cov",min:v}]);HOMEC=null;return false}
  if(t.dataset.cf){const c=t.dataset.cf;CFG[c]=c==="wh"?t.value:Math.max(0,Math.min(9999,N(t.value)));return false}
  if(t.dataset.cx!==undefined){const s=new Set(CFG.ex||[]);if(t.checked)s.add(t.dataset.cx);else s.delete(t.dataset.cx);CFG.ex=[...s];return false}return false};
 ROOT.addEventListener("toggle",e=>{const t=e.target;if(t&&t.classList&&t.classList.contains("sqa-mo"))UI.mo=t.open;else if(t&&t.classList&&t.classList.contains("srp-ed"))UI.dto=t.open},true);
 ROOT.addEventListener("keydown",e=>{const t=e.target;if((e.key==="Enter"||e.key===" ")&&t&&t.dataset&&(t.dataset.sk==="oexp"||t.dataset.sk==="pexp"||t.dataset.sk==="slpx"||t.dataset.sk==="slpo"||(t.classList&&t.classList.contains("sx-pil")))){e.preventDefault();t.click();return}if(e.key==="Enter"&&t&&t.id==="stk-gzq"){e.preventDefault();gzAsk();return}if((e.key==="Enter"||e.key===" ")&&t&&t.dataset&&/^(gzst|gzbr|hbx|tab)$/.test(t.dataset.sk||"")&&t.tagName!=="BUTTON"&&t.tagName!=="A"&&t.tagName!=="INPUT"){e.preventDefault();t.click();return}if(e.key==="Enter"&&t&&t.id==="stk-myc"){e.preventDefault();const b=ROOT.querySelector('[data-sk="mycgo"]');if(b)b.click();return}if(e.key==="Enter"&&t&&t.id==="stk-ask"){e.preventDefault();doAsk(t.value)}
  else if(e.key==="Enter"&&t&&t.id==="stk-lqa"){e.preventDefault();lqAdd()}
  else if(e.key==="Enter"&&t&&(t.id==="stk-a-ccodes"||t.id==="stk-foc")){e.preventDefault();t.blur()}
  else if((e.key==="Enter"||e.key===" ")&&t&&t.classList&&t.classList.contains("go")){e.preventDefault();t.click()}});
 // (v184) خانة الكود/البحث: الضغط عليها يحدّد ما فيها، فالكتابة تستبدله مباشرة (صنف آخر بلا مسح يدوي)
 let PF=0;ROOT.addEventListener("pointerdown",e=>{const t=e.target;PF=t&&(t.id==="stk-code"||t.id==="stk-a-code"||t.id==="stk-q")&&document.activeElement!==t?1:0});
 // (v307) ذيب الكبير في «اسأل»
 ROOT.addEventListener("focusin",e=>{if(e.target&&e.target.id==="stk-ask"){const k=kidHero();if(k&&k.dataset.kp!=="wave")kidPose(k,kidBase())}});
 ROOT.addEventListener("focusout",e=>{if(e.target&&e.target.id==="stk-ask")setTimeout(()=>{const k=kidHero(),a=document.activeElement;if(k&&!(a&&a.id==="stk-ask")&&k.dataset.kp!=="wave")kidPose(k,"idle")},150)});
 ROOT.addEventListener("input",e=>{if(e.target&&e.target.id==="stk-ask"){const k=kidHero();if(k&&k.dataset.kp!=="wave")kidPose(k,kidBase())}});
 ROOT.addEventListener("click",e=>{const k=e.target&&e.target.closest&&e.target.closest(".stk-kid.big");if(!k)return;const L=["yay","point","found","wave","perfume","shoe","confused"];let p=L[Math.floor(Math.random()*L.length)];if(p===k.dataset.kp)p=p==="yay"?"perfume":"yay";kidFor(p,kidMs(p));kidSnd(p)});
 ROOT.addEventListener("focusin",e=>{const t=e.target;if(PF&&t&&t.select&&(t.id==="stk-code"||t.id==="stk-a-code"||t.id==="stk-q")){PF=0;setTimeout(()=>{try{if(document.activeElement===t)t.select()}catch(x){}},0)}});
 ROOT.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.rp!==undefined){if(t.dataset.rp==="find"&&rtSet(t))later();return}if(t.id==="stk-file"||t.dataset.fo)return;if(t.dataset.lx){if(UI.lx&&t.dataset.lx!=="t")UI.lx[t.dataset.lx]=t.value;return}if(t.id==="stk-ask"){UI.aq=t.value;if(!t.value.trim()&&(UI.a||UI.think)){UI.a=null;UI.think=false;UI.rev=false;clearTimeout(AITH);paint()}return}if(t.id==="stk-an"||t.id==="stk-a-ccodes"||t.id==="stk-dpt"||t.dataset.tq!==undefined||t.dataset.nq!==undefined||t.dataset.dw!==undefined||t.dataset.dx!==undefined||t.dataset.dl!==undefined||t.dataset.dr!==undefined||t.dataset.dv!==undefined)return;/* قائمة الأكواد تُطبَّق عند الخروج من الخانة أو Enter */if(t.tagName==="SELECT"||t.type==="checkbox"||t.type==="date")return;if(set(t))later()});
 // (v192) خانة التاريخ: أثناء كتابة السنة يمرّ المتصفح بتواريخ ناقصة (سنة 0002…) ويطلق change مع كل رقم، وإعادة الرسم كانت تقطع الكتابة («بيعلّق»).
 // فالتاريخ غير المعقول يُتجاهل، والمعقول يُطبَّق بعد توقف قصير عن الكتابة
 ROOT.addEventListener("change",e=>{const t=e.target;if(t.dataset&&t.dataset.rp!==undefined){if(t.dataset.rp==="find")return;if(rtSet(t)){clearTimeout(PT);if(t.type==="date")PT=setTimeout(()=>paint(),900);else paint()}return}if(t.id==="stk-file"){const f=[...t.files];t.value="";onFiles(f);return}
  if(t.dataset.dbr){UI.dbr=t.value;paint();return}
  if(t.dataset.lx){if(UI.lx){if(t.dataset.lx==="t"){UI.lx.t=t.value;UI.lx.v="";paint()}else UI.lx[t.dataset.lx]=t.value}return}
  if(t.dataset.fo){focChange(t);return}
  // (v195) خانات التحديد: لا تعيد رسم الصفحة مع كل علامة (يُحدَّث العدّاد فقط)، و«تحديد كل المعروض» يعيد الرسم مرة
  if(t.dataset.nsk!==undefined){const S=selOf("nsel");if(t.checked)S[t.dataset.nsk]=1;else delete S[t.dataset.nsk];const e1=g("stk-nselb");if(e1)e1.outerHTML=nSelBar();return}
  if(t.dataset.tsk!==undefined){const S=selOf("tsel");if(t.checked)S[t.dataset.tsk]=1;else delete S[t.dataset.tsk];const e1=g("stk-tselb");if(e1)e1.outerHTML=tSelBar();return}
  if(t.id==="stk-nsall"){const S=selOf("nsel");NLIST.slice(0,UI.lim).forEach(l=>{if(nsOf(l))return;if(t.checked)S[nkOf(l)]=1;else delete S[nkOf(l)]});paint(false);return}
  if(t.id==="stk-tsall"){const S=selOf("tsel");TLIST.slice(0,UI.lim).forEach(l=>{if(l.sent)return;if(t.checked)S[tkOf(l)]=1;else delete S[tkOf(l)]});paint(false);return}
  if(t.type==="date"){const v=String(t.value||"");if(v&&(v<"2000-01-01"||v>"2100-12-31"))return;if(set(t)){clearTimeout(PT);PT=setTimeout(()=>paint(),900)}return}
  if(set(t)){clearTimeout(PT);paint()}});
 ROOT.addEventListener("dragover",e=>{const d=e.target.closest&&e.target.closest("#stk-drop");if(d){e.preventDefault();d.classList.add("ov")}});
 ROOT.addEventListener("dragleave",e=>{const d=e.target.closest&&e.target.closest("#stk-drop");if(d)d.classList.remove("ov")});
 ROOT.addEventListener("drop",e=>{const d=e.target.closest&&e.target.closest("#stk-drop");if(!d)return;e.preventDefault();d.classList.remove("ov");onFiles(e.dataTransfer&&e.dataTransfer.files)});
}
export function initStock(ctx){X=ctx;kidWatch();if(!g("stk-css")){const s=document.createElement("style");s.id="stk-css";s.textContent=CSS;document.head.appendChild(s)}setTimeout(()=>{if(X)orbInit()},3200)}
// اللوحة تعيد رسم المحتوى مع كل تحديث لحظي: عنصر المديول ثابت ويُعاد وضعه في مكانه (ما يكتبه المستخدم لا يضيع)
export function stockMount(host){
 if(!X||!host)return;if(!ROOT){ROOT=document.createElement("div");ROOT.id="stk";wire();paint()}
 if(ROOT.parentNode!==host)host.appendChild(ROOT);
 if(!LOADED&&!LOADING)load();
 liveStart();// ⚡ (v401) آخر العمليات كل دقيقة
}
export function stopStock(){orbKill();kidUnwatch();if(LIVET){clearInterval(LIVET);LIVET=0}SCHED=null;QD=null;LIVEDIRTY=false;un.forEach(f=>f());un=[];X=null;DATA=null;META=null;SENT=[];TRL=[];LOADED=false;LOADING=false;BUSY="";REP=[];soldReset();MFAIL={};VALM=null;VALR=[];VALS=0;LNK=0;LCAT=null;LVM=null;histReset();RTLAST=null;rtC={k:"",O:null};SXC={D:null,m:new Map()};CFG=Object.assign({},DEF);if(ROOT){ROOT.remove();ROOT=null}}
// 🧭 (v226، طلب محمد: «خلي الأقسام تحت المديول في القائمة الجانبية») الأقسام المتاحة الآن، والمفتوح، والانتقال من القائمة
export const stockTabs=()=>{if(!X)return [];const has=!!(DATA&&DATA.has);return SECS.filter(x=>x[0]!=="find"&&!x[5]&&secTabs(x,has).length).map(x=>[x[0],x[1],x[2]])};
export const stockTab=()=>secOf(DATA&&DATA.has?UI.tab:"up")[0];
export function stockGo(id){if(!X)return;{const sc=SECS.find(x=>x[0]===id);if(sc){const has=!!(DATA&&DATA.has),L=secTabs(sc,has);if(!L.length)return;id=L.indexOf(UI.tab)>=0?UI.tab:L[0]}}if(!TABS.some(a=>a[0]===id))return;if(UI.tab!==id){UI.fr="";UI.tt="";UI.trx=null}UI.tab=id;UI.lim=200;if(ROOT){paint(false);try{window.scrollTo(0,0)}catch(e){}}}
export const stockState=()=>({loaded:LOADED,has:!!(DATA&&DATA.has),meta:META,cfg:CFG,ui:UI,rep:REP,busy:BUSY});
