// 🎱 (v432) بلياردو تاسومة: ربط صفحة اللعبة bl.html بالمنصة (الحساب، من يحق له اللعب، تسجيل النتيجة، غرفة الأونلاين).
// يُنشئ window.BLP (وعد) تقرؤه blgame.js: {block?} أو {nm, me:{w,l,p}, back, net(code), save(win,pts)}
// القواعد (002_rules.sql قسم v432): blc/main = {pub} يكتبه الأدمن وحده · blr/{البريد} = {e,nm,w,l,p,at} مباراة واحدة في المرة (والنقاط حتى 60 للفوز و10 للخسارة) وبينها دقيقة على ساعة القاعدة · قناة tz-bl:{رمز} لمن يحق له اللعب فقط.
import {makeFb,ADMIN_EMAIL,withTimeout,doc,getDoc,setDoc,collection,onSnapshot,onAuthStateChanged} from "./fb.js";
const {db,auth}=makeFb("admin"),BACK="./admin.html?tab=bl";
let res=window.__blr||null;if(!window.BLP||!res)window.BLP=new Promise(r=>{res=r});
const done=v=>{if(res){res(v);res=null}};
setTimeout(()=>done({block:"تعذّر الاتصال بالمنصة. تأكّد من الإنترنت ثم أعد المحاولة.",back:BACK}),9000);
let off=0;// فرق ساعة الجهاز عن ساعة القاعدة
async function sync(){try{const c=db&&db.c;if(!c||!c.rpc)return;const t=Date.now(),r=await withTimeout(c.rpc("tnow"),6000);if(r&&r.data){const s=new Date(r.data).getTime(),rt=Date.now()-t;if(s)off=s+rt/2-Date.now()}}catch(e){}}
const now=()=>Date.now()+off;
// (v449) الاسم وعلامة التوثيق من دليل الدردشة whdir (vf تحميه القواعد من v299). أسماء الموثّقين لعلامة المنافس أونلاين (بمطابقة الاسم)
const OWNER_NM="محمد رجب";let VFN={};
const vfWatch=()=>{try{onSnapshot(collection(db,"whdir"),s=>{const o={};s.docs.forEach(d=>{const v=d.data()||{};if(v.vf===true&&v.n)o[String(v.n).slice(0,40)]=1});VFN=o},()=>{})}catch(e){}};
// قناة بث خاصة (لا شيء يُخزَّن). الرسائل قبل اكتمال الاشتراك تنتظر في طابور
function blNet(code){const c=db&&db.c;if(!c||!c.channel||!/^[A-Z0-9]{5}$/.test(code))return null;let fn=null,ok=false;const q=[];
 const ch=c.channel("tz-bl:"+code,{config:{private:true,broadcast:{self:false}}});
 const tx=m=>{try{ch.send({type:"broadcast",event:"m",payload:m})}catch(e){}};
 ch.on("broadcast",{event:"m"},x=>{if(fn&&x&&x.payload)fn(x.payload)}).subscribe(st=>{if(st==="SUBSCRIBED"){ok=true;while(q.length)tx(q.shift())}});
 return {send:m=>{if(ok)tx(m);else if(q.length<50)q.push(m)},on:f=>{fn=f},close:()=>{try{c.removeChannel(ch)}catch(e){}}}}
onAuthStateChanged(auth,async u=>{
 if(!u||!u.email){done({block:"سجّل الدخول من لوحة المستودع أولاً، ثم افتح البلياردو من القائمة.",back:"./admin.html"});return}
 const e=String(u.email).toLowerCase();if(/@tasooma\.app$/.test(e)){done({block:"البلياردو لحسابات الإدارة فقط.",back:"./index.html"});return}
 try{
  await sync();
  const [sd,cd,wdd]=await Promise.all([withTimeout(getDoc(doc(db,"staff",e)),9000).catch(()=>null),withTimeout(getDoc(doc(db,"blc","main")),9000),withTimeout(getDoc(doc(db,"whdir",e)),9000).catch(()=>null)]);
  const wd=wdd&&wdd.exists()?wdd.data()||{}:null;
  const sf=sd&&sd.exists()?sd.data():null,root=e===ADMIN_EMAIL;
  if(!root&&(!sf||sf.enabled===false)){done({block:"حسابك غير مفعّل في المنصة.",back:BACK});return}
  if(!root&&!(cd.exists()&&cd.data().pub===true)){done({block:"البلياردو قريباً.",back:BACK});return}// للأدمن وحده حتى يفتحها
  const nm=String(root?((wd&&wd.n&&wd.n!=="المالك")?wd.n:OWNER_NM):((sf&&sf.name)||(wd&&wd.n)||e.split("@")[0])).slice(0,60),vf=!!(wd&&wd.vf===true);vfWatch();
  let busy=null;
  // سجل اللاعب الحالي (للمستوى في القائمة). لو تعذّر يبدأ من صفر ويُقرأ من جديد عند التسجيل
  const mine=await withTimeout(getDoc(doc(db,"blr",e)),9000).then(s=>s.exists()?s.data():null,()=>null);
  const me={w:mine&&+mine.w||0,l:mine&&+mine.l||0,p:mine&&+mine.p||0};
  // يزيد فوزاً أو خسارة واحدة ونقاطها في سجل اللاعب. يرجع {w,l,p} أو null لو رُفض
  const save=(win,pts)=>{const run=async()=>{try{await sync();const id=doc(db,"blr",e),s=await withTimeout(getDoc(id),9000),o=s.exists()?s.data():null;
    const add=Math.max(0,Math.min(win?60:10,Math.floor(+pts||0)));
    const n={e,nm,w:(o&&+o.w||0)+(win?1:0),l:(o&&+o.l||0)+(win?0:1),p:(o&&+o.p||0)+add,at:Math.round(now())};
    await withTimeout(setDoc(id,n),12000);return {w:n.w,l:n.l,p:n.p}}catch(x){return null}};busy=(busy||Promise.resolve()).then(run,run);return busy};
  done({nm,vf,vfOf:n=>!!VFN[String(n||"").slice(0,40)],me,back:BACK,net:blNet,save});
 }catch(x){done({block:"تعذّر الاتصال بالمنصة. تأكّد من الإنترنت ثم أعد المحاولة.",back:BACK})}
});
