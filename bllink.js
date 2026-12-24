// 🎱 (v432) بلياردو تاسومة: ربط صفحة اللعبة bl.html بالمنصة (الحساب، من يحق له اللعب، تسجيل النتيجة، غرفة الأونلاين).
// يُنشئ window.BLP (وعد) تقرؤه blgame.js: {block?} أو {nm, me:{w,l,p,cn}, own (v461), buy(k) (v461), back, net(code), save(win,pts,gift), ai(op,o) (v549), open, lost, join(id,st), done(id,win,clean), watch(id,cb)}
// 🪙 (v450) العملات والرهان: الرصيد blr.cn لا تكتبه الصفحة؛ الدخول في مباراة رهان والبلاغ بنتيجتها بالدالتين bl_join و bl_done في القاعدة (blm/{الغرفة-البذرة})
// القواعد (002_rules.sql قسم v432): blc/main = {pub} يكتبه الأدمن وحده · blr/{البريد} = {e,nm,w,l,p,at} مباراة واحدة في المرة تكتبه دوال القاعدة وحدها (v549: bl_ai لمباراة الكمبيوتر) · قناة tz-bl:{رمز} لمن يحق له اللعب فقط.
import {PUSH_URL,query,where,makeFb,ADMIN_EMAIL,withTimeout,doc,getDoc,getDocs,setDoc,collection,onSnapshot,onAuthStateChanged} from "./fb.js";
const {db,auth}=makeFb("admin"),BACK="./admin.html?tab=gmz";
let res=window.__blr||null;if(!window.BLP||!res)window.BLP=new Promise(r=>{res=r});
const done=v=>{if(res){res(v);res=null}};
setTimeout(()=>done({block:"تعذّر الاتصال بالمنصة. تأكّد من الإنترنت ثم أعد المحاولة.",back:BACK}),9000);
let off=0;// فرق ساعة الجهاز عن ساعة القاعدة
async function sync(){try{const c=db&&db.c;if(!c||!c.rpc)return;const t=Date.now(),r=await withTimeout(c.rpc("tnow"),6000);if(r&&r.data){const s=new Date(r.data).getTime(),rt=Date.now()-t;if(s)off=s+rt/2-Date.now()}}catch(e){}}
const now=()=>Date.now()+off;
// (v449) الاسم وعلامة التوثيق من دليل الدردشة whdir (vf تحميه القواعد من v299). أسماء الموثّقين لعلامة المنافس أونلاين (بمطابقة الاسم)
const OWNER_NM="محمد رجب";let VFN={};
const vfWatch=()=>{try{onSnapshot(collection(db,"whdir"),s=>{const o={};s.docs.forEach(d=>{const v=d.data()||{};if(v.vf===true&&v.n)o[String(v.n).slice(0,40)]=1});VFN=o},()=>{})}catch(e){}};
// 🪙 (v450) دوال العملات في القاعدة. في نسخة التجربة وحدها تُحاكى (window.__blRpc من dev-tools/mock)
const rpc=async(f,a)=>{try{if(window.__mock&&window.__blRpc)return await window.__blRpc(f,a);const c=db&&db.c;if(!c||!c.rpc)return null;const r=await withTimeout(c.rpc(f,a),12000);return r&&!r.error&&r.data&&typeof r.data==="object"?r.data:null}catch(e){return null}};
// (v549) نفس rpc لكن يفرّق بين «الدالة غير موجودة بعد» (القواعد لم تُلصق) و«لا اتصال» (null)
const rpc2=async(f,a)=>{try{if(window.__mock&&window.__blRpc){const r=await window.__blRpc(f,a);return r===undefined?"old":r}const c=db&&db.c;if(!c||!c.rpc)return null;const r=await withTimeout(c.rpc(f,a),12000);if(r&&r.error)return /PGRST202|42883/.test(String(r.error.code||""))?"old":null;return r&&r.data&&typeof r.data==="object"?r.data:null}catch(e){return null}};
// قناة بث خاصة (لا شيء يُخزَّن). الرسائل قبل اكتمال الاشتراك تنتظر في طابور
function blNet(code){const c=db&&db.c;return c&&c.channel&&/^[A-Z0-9]{5}$/.test(code)?chan(c,"tz-bl:"+code):null}
// (v552) قناة المباراة الرسمية tz-bv:{رقمها}: يسمعها كل من يحق له المشاهدة، ولا يرسل فيها إلا طرفاها (القواعد tz_bv_read/tz_bv_write)
function chan(c,name){let fn=null,ok=false;const q=[],ch=c.channel(name,{config:{private:true,broadcast:{self:false}}}),tx=m=>{try{ch.send({type:"broadcast",event:"m",payload:m})}catch(e){}};
 ch.on("broadcast",{event:"m"},x=>{if(fn&&x&&x.payload)fn(x.payload)}).subscribe(st=>{if(st==="SUBSCRIBED"){ok=true;while(q.length)tx(q.shift())}});
 return {send:m=>{if(ok)tx(m);else if(q.length<50)q.push(m)},on:f=>{fn=f},close:()=>{try{c.removeChannel(ch)}catch(e){}}}}
const netM=id=>{const c=db&&db.c;return c&&c.channel&&/^[a-z0-9]{10}$/.test(id)?chan(c,"tz-bv:"+id):null};
onAuthStateChanged(auth,async u=>{
 if(!u||!u.email){done({block:"سجّل الدخول من لوحة المستودع أولاً، ثم افتح البلياردو من قسم «جيمز».",back:"./admin.html"});return}
 const e=String(u.email).toLowerCase();if(/@tasooma\.app$/.test(e)){done({block:"البلياردو لحسابات الإدارة فقط.",back:"./index.html"});return}
 try{
  await sync();
  const [sd,cd,wdd]=await Promise.all([withTimeout(getDoc(doc(db,"staff",e)),9000).catch(()=>null),withTimeout(getDoc(doc(db,"blc","main")),9000),withTimeout(getDoc(doc(db,"whdir",e)),9000).catch(()=>null)]);
  const wd=wdd&&wdd.exists()?wdd.data()||{}:null;
  const sf=sd&&sd.exists()?sd.data():null,root=e===ADMIN_EMAIL,co=!!(sf&&sf.enabled!==false&&sf.admin===true&&sf.co===true&&sf.v!==true);
  if(!root&&(!sf||sf.enabled===false)){done({block:"حسابك غير مفعّل في المنصة.",back:BACK});return}
  if(!root&&!co&&!(cd.exists()&&cd.data().pub===true)){done({block:"البلياردو قريباً.",back:BACK});return}// للأدمن ومالك النظام (v560) حتى تُفتح للإدارة
  const nm=String(root?((wd&&wd.n&&wd.n!=="المالك")?wd.n:OWNER_NM):((sf&&sf.name)||(wd&&wd.n)||e.split("@")[0])).slice(0,60),vf=!!(wd&&wd.vf===true);vfWatch();
  let busy=null;
  // سجل اللاعب الحالي (للمستوى في القائمة). لو تعذّر يبدأ من صفر ويُقرأ من جديد عند التسجيل
  const mine=await withTimeout(getDoc(doc(db,"blr",e)),9000).then(s=>s.exists()?s.data():null,()=>null);
  const me={w:mine&&+mine.w||0,l:mine&&+mine.l||0,p:mine&&+mine.p||0,cn:mine&&mine.cn!=null?Math.max(0,Math.floor(+mine.cn)||0):1000};
  // مباراة رهان سابقة لم تُحسم (أُغلقت الصفحة مثلاً): تُحسم الآن لو حان وقتها
  if(mine&&mine.mt){const x=await rpc("bl_done",{p_id:String(mine.mt),p_win:null,p_clean:false});if(x&&x.cn!=null){me.cn=+x.cn||0;me.w=+x.w||0;me.l=+x.l||0;me.p=+x.p||0}}
  // 🛒 (v461) متجر: ما اشتراه (blo/{البريد}، لا تكتبه إلا bl_buy) والشراء بالدالة وحدها
  const bo=await withTimeout(getDoc(doc(db,"blo",e)),9000).then(s=>s.exists()?s.data():null,()=>null);
  const own=bo&&Array.isArray(bo.own)?bo.own.filter(k=>typeof k==="string").slice(0,50):[];
  const buy=k=>rpc("bl_buy",{p_k:String(k||""),p_nm:nm});
  const join=(id,st)=>rpc("bl_join",{p_id:id,p_st:st,p_nm:nm});
  const fin=(id,win,clean)=>rpc("bl_done",{p_id:id,p_win:win||null,p_clean:!!clean});
  const watch=(id,cb)=>{try{return onSnapshot(doc(db,"blm",id),s=>{if(s.exists())cb(s.data()||{})},()=>{})}catch(e){return ()=>{}}};
  // يزيد فوزاً أو خسارة واحدة (ضد الكمبيوتر) ونقاطها في سجل اللاعب. العملات ورقم مباراة الرهان كما هي، إلا هدية الكمبيوتر لمن رصيده تحت 50.
  // يرجع {w,l,p,cn} أو null لو رُفض
  const save=(win,pts,gift)=>{const run=async()=>{try{await sync();const id=doc(db,"blr",e),s=await withTimeout(getDoc(id),9000),o=s.exists()?s.data():null;
    const add=win?Math.max(0,Math.min(50,Math.floor(+pts||0))):0;
    const n={e,nm,w:(o&&+o.w||0)+(win?1:0),l:(o&&+o.l||0)+(win?0:1),p:(o&&+o.p||0)+add,at:Math.round(now())};
    if(o&&o.cn!=null)n.cn=o.cn;if(o&&o.mt!=null)n.mt=o.mt;
    const c0=o&&o.cn!=null?Math.max(0,Math.floor(+o.cn)||0):1000,g=win&&c0<50?Math.max(0,Math.min(50,Math.floor(+gift||0))):0;if(g)n.cn=c0+g;
    await withTimeout(setDoc(id,n),12000);return {w:n.w,l:n.l,p:n.p,cn:n.cn!=null?+n.cn:1000}}catch(x){return null}};busy=(busy||Promise.resolve()).then(run,run);return busy};
  // (v549) مباراة الكمبيوتر: start عند أول ضربة، end بالنتيجة أو الانسحاب، check يرجع المباراة المفتوحة (والمتروكة ساعتين تُحسب خسارة). الحساب كله في bl_ai بالقاعدة.
  // قبل لصق القواعد الجديدة: نفس السلوك من هذا الجهاز (علامة محلية + save)
  const OLDK="bl_ai_open",og=()=>{try{const v=JSON.parse(localStorage.getItem(OLDK)||"null");return v&&v.k?v:null}catch(x){return null}},os=v=>{try{v?localStorage.setItem(OLDK,JSON.stringify(v)):localStorage.removeItem(OLDK)}catch(x){}};
  const ai=async(op,o)=>{o=o||{};const r=await rpc2("bl_ai",{p_op:op,p_k:o.k||null,p_lv:o.lv||null,p_win:!!o.win,p_clean:!!o.clean,p_nm:nm});if(r&&r.why==="fast"&&!o.w){await new Promise(f=>setTimeout(f,Math.min(31000,(+r.wait||0)+400)));return ai(op,Object.assign({},o,{w:1}))}if(r!=="old")return r;
   if(op==="check")return {ok:true,open:og(),lost:0};if(op==="start"){os({k:o.k,lv:o.lv});return {ok:true}}
   const v=await save(!!o.win,o.pts,o.gift);if(v)os(null);return v?Object.assign({ok:true},v):null};
  const chk=await ai("check");if(chk&&chk.cn!=null){me.cn=+chk.cn||0;me.w=+chk.w||0;me.l=+chk.l||0;me.p=+chk.p||0}
  // 🪪 (v465) بطاقة اللاعب: سجلات blr مرة واحدة (الاسم والفوز والخسارة والنقاط والعملات فقط، بلا البريد)
  const board=()=>withTimeout(getDocs(collection(db,"blr")),9000).then(s=>s.docs.map(d=>{const x=d.data()||{};return {nm:String(x.nm||"").slice(0,60),w:+x.w||0,l:+x.l||0,p:+x.p||0,cn:x.cn!=null?Math.max(0,Math.floor(+x.cn)||0):1000}}),()=>null);
  // 🏆 (v550) كأس ذيب: القراءة من blk (الطرفان، ومباريات البطولة لكل من يحق له اللعب v552)، وكل فعل يمر بالسيرفر الحكم /blk. بلا رد = null (تعيده الصفحة بنفس رقم الضربة)
  const kd=s=>s&&s.exists()?Object.assign({},s.data(),{id:s.id}):null;
  const cup={me:e,now,
   call:async(op,o)=>{const ctl=window.AbortController?new AbortController():null,tm=setTimeout(()=>{if(ctl)ctl.abort()},12000);try{const t=await auth.currentUser.getIdToken(),t0=Date.now(),r=await fetch(PUSH_URL+"/blk",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify(Object.assign({op},o)),signal:ctl?ctl.signal:undefined}),j=await r.json();if(j&&j.now)off=+j.now+(Date.now()-t0)/2-Date.now();return j&&typeof j==="object"?j:null}catch(x){return null}finally{clearTimeout(tm)}},
   // نبضة المشاهدة: ترجع {n عدد المشاهدين, v [التوقعات]} أو null
   see:async(id,on)=>{try{const r=await withTimeout(db.c.rpc("blt_see",{p_id:id,p_on:!!on}),9000);return r&&!r.error&&r.data||null}catch(x){return null}},
   get:id=>withTimeout(getDoc(doc(db,"blk",id)),8000).then(kd),
   watch:(id,cb)=>{try{return onSnapshot(doc(db,"blk",id),s=>{const d=kd(s);if(d)cb(d)},()=>{})}catch(x){return ()=>{}}},
   mine:cb=>{const m={};["a","b"].forEach(f=>{try{onSnapshot(query(collection(db,"blk"),where(f,"==",e)),s=>{m[f]=s.docs.map(kd);cb((m.a||[]).concat(m.b||[]))},()=>{})}catch(x){}})}};
  done({nm,vf,board,cup,vfOf:n=>!!VFN[String(n||"").slice(0,40)],me,own,buy,back:BACK,net:blNet,netm:netM,save,ai,open:!!(chk&&chk.open),lost:chk&&+chk.lost||0,join,done:fin,watch});
 }catch(x){done({block:"تعذّر الاتصال بالمنصة. تأكّد من الإنترنت ثم أعد المحاولة.",back:BACK})}
});
