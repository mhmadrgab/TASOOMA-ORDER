// 🗝 (v350) كنز الذيب: ربط صفحة اللعبة kz.html بالمنصة (الحساب، الإعداد، حفظ المحاولة). اللعبة نفسها في kz.js (three.js، مبنية من dev-tools/game).
// يُنشئ window.KZP (وعد) تقرؤه اللعبة: {mode: rec محسوبة | play تدريب, door, line, nextTxt, back, start(), finish({err,hint}), block?}
// القواعد (002_rules.sql قسم v350) تعيد التحقق من الوقت بساعة القاعدة ومن النقاط والنجوم، وتمنع محاولة ثانية محسوبة.
import {makeFb,ADMIN_EMAIL,withTimeout,doc,getDoc,setDoc,collection,getDocs,onAuthStateChanged} from "./fb.js";
import {kzOpen,kzStars,kzXp,kzNext,DOORS} from "./kzcore.js";
const {db,auth}=makeFb("admin");
let res=window.__kzr||null;if(!window.KZP||!res)window.KZP=new Promise(r=>{res=r});
const done=v=>{if(res){res(v);res=null}};
setTimeout(()=>done({mode:"play",line:"تعذّر الاتصال بالمنصة: محاولة تدريب لا تُحسب",back:"./admin.html"}),8000);
let off=0;// فرق ساعة الجهاز عن ساعة القاعدة
async function sync(){try{const c=db&&db.c;if(!c||!c.rpc)return;const t=Date.now(),r=await withTimeout(c.rpc("tnow"),6000);if(r&&r.data){const s=new Date(r.data).getTime(),rt=Date.now()-t;if(s)off=s+rt/2-Date.now()}}catch(e){}}
const now=()=>Date.now()+off;
function kzNet(code){const c=db&&db.c;if(!c||!c.channel||!/^[A-Z0-9]{5}$/.test(code))return null;let fn=null,ok=false;const q=[];
 const ch=c.channel("tz-kz:"+code,{config:{private:true,broadcast:{self:false}}});
 const tx=m=>{try{ch.send({type:"broadcast",event:"m",payload:m})}catch(e){}};
 ch.on("broadcast",{event:"m"},x=>{if(fn&&x&&x.payload)fn(x.payload)}).subscribe(st=>{if(st==="SUBSCRIBED"){ok=true;while(q.length)tx(q.shift())}});
 return {send:m=>{if(ok)tx(m);else if(q.length<50)q.push(m)},on:f=>{fn=f},close:()=>{try{c.removeChannel(ch)}catch(e){}}}}
onAuthStateChanged(auth,async u=>{
 if(!u||!u.email){done({block:"سجّل الدخول من لوحة المستودع أولاً، ثم افتح كنز الذيب من القائمة."});return}
 const e=String(u.email).toLowerCase();if(/@tasooma\.app$/.test(e)){done({block:"كنز الذيب لحسابات الإدارة فقط."});return}
 try{
  await sync();
  const [sd,cd]=await Promise.all([withTimeout(getDoc(doc(db,"staff",e)),9000).catch(()=>null),withTimeout(getDoc(doc(db,"kzc","main")),9000)]);
  const sf=sd&&sd.exists()?sd.data():null;if(e!==ADMIN_EMAIL&&(!sf||sf.enabled===false)){done({block:"حسابك غير مفعّل في المنصة."});return}
  if(e!==ADMIN_EMAIL&&!(cd.exists()&&cd.data().pub===true)){done({block:"كنز الذيب قريباً."});return}// (v352) للأدمن وحده حتى يفتحها
  const nm=String(e===ADMIN_EMAIL?(sf&&sf.name)||"المالك":(sf&&sf.name)||e.split("@")[0]).slice(0,60),C=cd.exists()?cd.data():null,t=now();
  const d=1,o=C&&C.on===true&&d<=Math.min(+C.n||0,DOORS)?kzOpen(C.d0,d):0,open=o&&t>=o&&t<o+864e5,id=d+"_"+e,mine=await withTimeout(getDoc(doc(db,"kzr",id)),9000),M=mine.exists()?mine.data():null;
  const nx=kzNext(C,t),api={door:d,back:"./admin.html?tab=kz",nextTxt:nx};
  if(M&&M.st==="ok")api.line="لعبت هذا الباب: "+M.xp+" نقطة. هذه محاولة تدريب لا تُحسب";
  else if(open&&(!M||t-M.t0<3*36e5)){api.mode="rec";api.line=M?"أكمل محاولتك: الوقت محسوب من بدايتها الأولى":"محاولتك هذه محسوبة في لوحة الأبطال"}
  else api.line=C&&C.on===false?"اللعبة متوقفة الآن: محاولة تدريب لا تُحسب":open?"انتهى وقت محاولتك: تدريب لا يُحسب":"الباب ليس مفتوحاً الآن: محاولة تدريب لا تُحسب";
  api.mode=api.mode||"play";let T0=M?M.t0:0;
  // 🤝 (v358) اللعب مع فريق: قناة بث خاصة tz-kz:{الرمز} (القواعد: kz_player فقط). المعرّف عشوائي لكل جلسة، لا البريد
  api.nm=nm;api.me="p"+Math.random().toString(36).slice(2,10);api.net=name=>kzNet(String(name).replace(/^kz-room-/,""));
  api.start=async()=>{if(M){return true}T0=Math.round(now());try{await withTimeout(setDoc(doc(db,"kzr",id),{d,e,nm,t0:T0,st:"go"}),9000);return true}catch(x){api.mode="play";return false}};
  api.finish=async r=>{if(api.mode!=="rec"||!T0)return null;await sync();const fin=Math.round(now()),sec=Math.max(40,Math.round((fin-T0)/1000)),err=Math.max(0,Math.min(99,r.err|0)),hint=Math.max(0,Math.min(99,r.hint|0)),o={d,e,nm,t0:T0,st:"ok",sec,err,hint,xp:kzXp(sec,err,hint),stars:kzStars(sec,err,hint),fin};
   if(M){if(M.nm===undefined)delete o.nm;else o.nm=M.nm}
   await withTimeout(setDoc(doc(db,"kzr",id),o),12000);api.mode="play";
   let rank=0,n=0;try{const L=(await withTimeout(getDocs(collection(db,"kzr")),9000)).docs.map(x=>x.data()).filter(x=>x.d===d&&x.st==="ok");n=L.length;rank=1+L.filter(x=>x.xp>o.xp||(x.xp===o.xp&&x.sec<o.sec)).length}catch(x){}
   return Object.assign({rank,n},o)};
  done(api);
 }catch(x){done({mode:"play",line:"تعذّر الاتصال بالمنصة: محاولة تدريب لا تُحسب",back:"./admin.html"})}
});
