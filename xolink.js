// ❌⭕ (v547) إكس أو تاسومة: ربط صفحة اللعبة xo.html بالمنصة (الحساب، من يحق له اللعب، غرفة الأونلاين).
// يُنشئ window.XOP (وعد) تقرؤه xogame.js: {block?, back} أو {nm, vf, back, open(id,v), move(id,rd,n,c), act(id,a), watch(id,cb)}
// الأونلاين تحكمه القاعدة وحدها (xo_open / xo_move / xo_act في 002_rules.sql قسم v547): الصفحة ترسل رقم الخانة فقط، ولا تكتب مباراة ولا نقاطاً.
import {makeFb,ADMIN_EMAIL,withTimeout,doc,getDoc,onSnapshot,onAuthStateChanged} from "./fb.js";
const {db,auth}=makeFb("admin"),BACK="./admin.html?tab=gmz",NET="تعذّر الاتصال بالمنصة. تأكّد من الإنترنت ثم أعد المحاولة.";
let res=window.__xor||null;if(!window.XOP||!res)window.XOP=new Promise(r=>{res=r});
const done=v=>{if(res){res(v);res=null}};
setTimeout(()=>done({block:NET,back:BACK}),12000);
// يرجع رد القاعدة أو null لو تعذّر الاتصال. في نسخة التجربة وحدها تُحاكى الدوال (window.__xoRpc من dev-tools)
const rpc=async(f,a)=>{try{if(window.__mock&&window.__xoRpc)return await window.__xoRpc(f,a);const c=db&&db.c;if(!c||!c.rpc)return null;const r=await withTimeout(c.rpc(f,a),10000);return r&&!r.error&&r.data&&typeof r.data==="object"?r.data:null}catch(e){return null}};
onAuthStateChanged(auth,async u=>{
 if(!u||!u.email){done({block:"سجّل الدخول من لوحة المستودع أولاً، ثم افتح اللعبة من قسم «جيمز».",back:"./admin.html"});return}
 const e=String(u.email).toLowerCase();if(/@([a-z]+\.)?tasooma\.app$/.test(e)){done({block:"هذه اللعبة لحسابات الإدارة فقط.",back:"./index.html"});return}
 try{
  const [sd,cd,wd]=await Promise.all([withTimeout(getDoc(doc(db,"staff",e)),9000).catch(()=>null),withTimeout(getDoc(doc(db,"blc","xo")),9000),withTimeout(getDoc(doc(db,"whdir",e)),9000).catch(()=>null)]);
  const sf=sd&&sd.exists()?sd.data()||{}:null,w=wd&&wd.exists()?wd.data()||{}:{},root=e===ADMIN_EMAIL;
  if(!root&&(!sf||sf.enabled===false)){done({block:"حسابك غير مفعّل في المنصة.",back:BACK});return}
  if(!root&&!(cd.exists()&&(cd.data()||{}).pub===true)){done({block:"إكس أو تاسومة تُفتح قريباً.",back:BACK});return}// للأدمن وحده حتى يفتحها
  const nm=String((w.n&&w.n!=="المالك"?w.n:"")||(sf&&sf.name)||(root?"محمد رجب":e.split("@")[0])).slice(0,60);
  done({nm,vf:w.vf===true,back:BACK,
   open:(id,v)=>rpc("xo_open",{p_id:id||null,p_v:v||null,p_nm:nm}),
   move:(id,rd,n,c)=>rpc("xo_move",{p_id:id,p_rd:rd,p_n:n,p_c:c}),
   act:(id,a)=>rpc("xo_act",{p_id:id||null,p_a:a}),
   // مستند المباراة نفسه (يقرؤه طرفاها فقط) بلا بريد أحد. لو تعذّر التحديث اللحظي تسأل الصفحة xo_act كل بضع ثوانٍ
   watch:(id,cb)=>{try{return onSnapshot(doc(db,"xom",id),s=>{if(!s.exists())return;const m=Object.assign({},s.data()||{});delete m.a;delete m.b;cb(m)},()=>{})}catch(x){return ()=>{}}}
  });
 }catch(x){done({block:NET,back:BACK})}
});
