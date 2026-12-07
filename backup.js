// النسخة الاحتياطية (لمالك النظام بس): زرار "📥 نسخة" بيحمّل بيانات المنصة في ملف JSON على الجهاز.
// أول نسخة = كل حاجة. بعد كده (علشان حصة القراءة اليومية في الخطة المجانية): الطلبات والرحلات والبنزين ورسايل الدردشة
// من 60 يوم قبل آخر نسخة + الطلبات المفتوحة، وباقي البيانات (الفروع، العهدة، الموظفين، العربيات...) كاملة كل مرة.
// علشان كده لازم كل الملفات تتحفظ مع بعض. مش بتشمل: كلمات السر، وتسجيلات الإشعارات، والصوت نفسه.
// meta/backup = {at, n}: آخر نسخة إمتى وكام سجل (للتنبيه لو عدّى أسبوع).
// 💾 (18 نوفمبر 2026) النسخة بقت كاملة: من دالة backup_page في القواعد (كل المستندات بترتيب المسار، صفحة صفحة)، مش 15 مجموعة بس.
//   قبل كده الهدايا والصيانة وأوامر الشراء والكتالوج والتعميمات والصور الإضافية ماكانتش في النسخة خالص (اتضافوا بعد ما backup.js اتكتب).
//   الشكل الجديد v2 = {app,v:2,at,full:true,n,docs:{المسار:البيانات}}، وكل ملف كامل لوحده (مفيش "من آخر نسخة" تاني).
//   مش في النسخة: الدردشة الخاصة والمجموعات (خصوصية)، وحسابات الدخول وكلمات المرور (دي من نسخ Supabase اليومية بس).
//   الاسترجاع: supabase\restore.mjs (check / missing / overwrite). لو القواعد لسه قديمة: الطريقة القديمة (run1) زي ما هي.
import {collection,doc,getDoc,getDocs,setDoc,query,where,withTimeout} from "./fb.js";
import {xlsxBlob} from "./po.js";
// 📊 (v355) نسخة «الجداول»: ورقة إكسل لكل قسم (المسار الأول، والمجموعات الفرعية «قسم/فرع»)، عمود لكل حقل، صف لكل سجل.
//   للقراءة والمراجعة فقط؛ الاسترجاع من ملف JSON. الصور والملفات المرفقة لا تدخل الخلايا (حد الخلية 32767 حرفاً) بل تبقى في ملف الاسترجاع.
const BIG="[مرفق: في ملف الاسترجاع]",TK=/^(ts|at|upd|start|end|t0|t1|done|paidAt|exp)$/;
const cellOf=(k,v)=>{if(v==null)return "";if(typeof v==="number")return TK.test(k)&&v>1e12&&v<4e12?new Date(v).toISOString().slice(0,16).replace("T"," "):v;
 if(typeof v==="boolean")return v?"نعم":"لا";let s=typeof v==="string"?v:JSON.stringify(v);
 if(/^data:/.test(s)||(s.length>2000&&/^[A-Za-z0-9+/=\s]+$/.test(s.slice(0,2000)))||(typeof v==="object"&&s.indexOf("data:")>=0&&s.length>2000))return BIG;return s.length>32000?s.slice(0,32000)+"…":s};
function tabAdd(T,path,d){const p=String(path).split("/"),key=p.filter((x,i)=>i%2===0).join("/"),id=p.filter((x,i)=>i%2===1).join("/");
 let t=T.get(key);if(!t){t={cols:[],ix:new Map(),rows:[]};T.set(key,t)}
 const r=[id];if(d&&typeof d==="object"&&!Array.isArray(d))Object.keys(d).forEach(k=>{let j=t.ix.get(k);if(j===undefined){if(t.cols.length>=250)return;j=t.cols.length;t.cols.push(k);t.ix.set(k,j)}r[j+1]=cellOf(k,d[k])});
 else r[1]=cellOf("v",d);t.rows.push(r)}
function tabBlob(T,at,n){const used=new Set(),nm=k=>{let s=k.replace(/[\\/?*\[\]:]/g,"_").slice(0,28)||"_",b=s,i=2;while(used.has(s.toLowerCase()))s=b.slice(0,25)+"_"+i++;used.add(s.toLowerCase());return s};
 const keys=[...T.keys()].sort(),names=new Map();used.add("الفهرس");keys.forEach(k=>names.set(k,nm(k)));
 const idx=[["القسم","عدد السجلات","الورقة"]].concat(keys.map(k=>[k,T.get(k).rows.length,names.get(k)]),[["",""],["تاريخ النسخة",new Date(at).toISOString().slice(0,16).replace("T"," ")+" UTC"],["كل السجلات",n],["ملاحظة","الصور والملفات المرفقة في ملف الاسترجاع (JSON) وليست في الخلايا. الاسترجاع من ملف JSON فقط."]]);
 return xlsxBlob([{name:"الفهرس",rows:idx,w:[28,14,30],rtl:true}].concat(keys.map(k=>{const t=T.get(k);return {name:names.get(k),rows:[["المعرّف"].concat(t.cols)].concat(t.rows),w:[24].concat(t.cols.map(()=>18))}})))}

// (الدردشة القديم "chats" اتمسح. الدردشة الخاص dm مش في النسخة: القواعد مش بتسمح إلى يقرا محادثات غيره، ولا حتى المالك)
const ALL=["branches","staff","ledger","settlements","drivers","workers","wrate","geo","cars","whdir"];
const BYTIME=[["requests","ts"],["trips","start"],["fuel","ts"],["pods","at"],["log","ts"]];
const OVERLAP=60*864e5,NAG=7*864e5;
const STYLE=`#bkp{position:relative;white-space:nowrap}#bkp .bkd{position:absolute;top:1px;inset-inline-end:1px;width:10px;height:10px;border-radius:50%;background:#c4362b;border:2px solid #2a1d2c}
.bkn{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px;padding:11px 14px;border-radius:14px;background:#fff1d6;border:1px solid #cfb1c8;color:#8a5a00;font-weight:700;font-size:14px}
.bkn button{font:inherit;font-size:14px;border:0;border-radius:999px;background:#2a1d2c;color:#fff;padding:7px 15px;cursor:pointer}
:where([data-theme=dark]) .bkn{background:#3a2a08;border-color:#5f3a59;color:#e3c8dd}:where([data-theme=dark]) .bkn button{background:#b48aab;color:#2a1d2c}`;
let X=null,META=null,busy=false;
const N=x=>Number.isFinite(+x)?+x:0;
const dd=t=>new Date(t).toLocaleDateString("en-GB");
const late=()=>!!(X&&X.owner&&META&&Date.now()-N(META.at)>NAG);

export function initBackup(ctx){
  X=ctx;META=null;busy=false;if(!X.owner)return;
  if(!document.getElementById("bk-css")){const s=document.createElement("style");s.id="bk-css";s.textContent=STYLE;document.head.appendChild(s)}
  if(!window.__bkc){window.__bkc=1;document.addEventListener("click",e=>{if(e.target.closest("#bkp,[data-bkp]"))run()})}
  getDoc(doc(X.db,"meta","backup")).then(s=>{if(!X||X!==ctx)return;META=s.exists()?s.data():{};if(late())X.redraw()}).catch(()=>{});
}
export function stopBackup(){X=null;META=null}
// زرار في شريط اللوحة (عليه نقطة حمرا لو النسخة متأخرة)
export const backupBtn=()=>X&&X.owner?`<button id="bkp" type="button" title="نسخة احتياطية كاملة: جداول إكسل + ملف الاسترجاع">📥 نسخة${late()?'<i class="bkd"></i>':""}</button>`:"";
// تنبيه فوق الصفحة لو عدّى أسبوع من غير نسخة
export const backupNag=()=>late()?`<div class="bkn"><span>💾 ${N(META.at)?`آخر نسخة احتياطية من ${Math.floor((Date.now()-N(META.at))/864e5)} يوم`:"لم تأخذ أي نسخة احتياطية من بيانات المنصة بعد"}</span><button data-bkp type="button">📥 خذ نسخة الآن</button></div>`:"";

// النسخة الكاملة: بنجمّع الملف أجزاء (Blob) علشان مانعملش نص واحد بحجم القاعدة كلها في الذاكرة
async function runAll(ctx){
  const c=ctx.db&&ctx.db.c;if(!c||!c.rpc)return false;
  const first=await withTimeout(c.rpc("backup_page",{p_after:"",p_max:4000000}),120000);
  // (v240) الطريقة القديمة (ناقصة: من غير الهدايا والصيانة وأوامر الشراء...) بس لو الدالة نفسها مش موجودة (قواعد قديمة).
  // أي خطأ تاني (نت، مهلة) = رسالة فشل، مش نسخة ناقصة تتسجّل كأنها كاملة وتخفي التنبيه
  if(first.error){const m=String(first.error.code||"")+" "+String(first.error.message||"");if(/PGRST202|Could not find the function|does not exist/i.test(m))return false;throw first.error}
  if(!first.data||!Array.isArray(first.data.rows))return false;
  if(!confirm("ستأخذ نسخة كاملة من كل بيانات المنصة (كل الأقسام والصور)، وستُحمَّل في ملفين على هذا الجهاز: جداول إكسل (ورقة لكل قسم) للمراجعة، وملف الاسترجاع للطوارئ. قد تستغرق دقيقة أو أكثر.\n\nلا تشمل الدردشة الخاصة ولا كلمات المرور.\n\nهل تريد المتابعة؟"))return true;
  busy=true;ctx.toast("⏳ جارٍ تجهيز النسخة الاحتياطية...");
  try{
    const at=Date.now(),parts=[`{"app":"tasooma","v":2,"at":${at},"full":true,"docs":{`],T=new Map();let n=0,r=first,sep="";
    for(let i=0;i<20000;i++){
      const rows=r.data.rows;
      if(rows.length){parts.push(sep+rows.map(x=>JSON.stringify(String(x[0]))+":"+JSON.stringify(x[1])).join(","));sep=",";n+=rows.length;rows.forEach(x=>tabAdd(T,x[0],x[1]))}
      if(!r.data.next)break;
      if(n%2000<rows.length)ctx.toast(`⏳ جارٍ النسخ... ${n} سجل`);
      r=await withTimeout(c.rpc("backup_page",{p_after:r.data.next,p_max:4000000}),120000);
      if(r.error||!r.data||!Array.isArray(r.data.rows))throw new Error("page");
    }
    parts.push(`},"n":${n}}`);
    const blob=new Blob(parts,{type:"application/json"});
    const day=new Date(at).toLocaleDateString("en-CA");save(blob,`tasooma-backup-${day}-full.json`);
    // الجداول بعد ملف الاسترجاع (لو تعذّرت لأي سبب يبقى ملف الاسترجاع سليماً). قد يسأل المتصفح «السماح بتنزيل عدة ملفات»
    let tb=0;try{ctx.toast("⏳ جارٍ تجهيز جداول الإكسل...");await new Promise(o=>setTimeout(o,1200));save(tabBlob(T,at,n),`tasooma-backup-${day}-tables.xlsx`);tb=1}catch(e){}
    await withTimeout(setDoc(doc(ctx.db,"meta","backup"),{at,n}),15000).catch(()=>{});
    if(X===ctx){META={at,n};ctx.redraw()}
    ctx.toast(`✅ تم تحميل النسخة الكاملة: ${tb?"جداول الإكسل وملف الاسترجاع":"ملف الاسترجاع (تعذّرت جداول الإكسل)"} (${n} سجل · ${blob.size<1048576?Math.max(1,Math.round(blob.size/1024))+" كيلو":(blob.size/1048576).toFixed(1)+" ميجا"}). احفظ الملفين معاً في Google Drive أو ذاكرة فلاش`);
  }catch(e){ctx.toast("تعذر أخذ النسخة. تأكد من الإنترنت وحاول مجدداً")}
  finally{busy=false}
  return true;
}
async function run(){
  if(busy||!X||!X.owner)return;
  const ctx=X;
  try{if(await runAll(ctx))return}catch(e){busy=false;ctx.toast("تعذر أخذ النسخة. تأكد من الإنترنت وحاول مجدداً");return}
  if(!META){try{const s=await withTimeout(getDoc(doc(ctx.db,"meta","backup")),15000);META=s.exists()?s.data():{}}catch(e){return void ctx.toast("تعذر الاتصال. تأكد من الإنترنت وحاول مجدداً")}}
  const full=!N(META.at),from=full?0:N(META.at)-OVERLAP;
  if(!confirm(full?"ستأخذ نسخة كاملة من كل بيانات المنصة، وستُحمَّل كملف على هذا الجهاز. قد تستغرق دقيقة.\n\nهل تريد المتابعة؟"
    :`ستأخذ نسخة من بيانات المنصة (الطلبات والرحلات ورسائل الدردشة من ${dd(from)} حتى اليوم، وكل الباقي كاملاً).\n\nاحفظ هذا الملف مع النسخ القديمة في مكان واحد (مثلاً Google Drive).\n\nهل تريد المتابعة؟`))return;
  busy=true;ctx.toast("⏳ جارٍ تجهيز النسخة الاحتياطية...");
  try{
    const at=Date.now(),out={app:"tasooma",v:1,at,from,full,data:{},chat:{}};let n=0;
    const take=(sn,o={})=>{sn.docs.forEach(d=>{if(!(d.id in o))n++;o[d.id]=d.data()});return o};
    const get=(q,ms=60000)=>withTimeout(getDocs(q),ms);
    for(const c of ALL)out.data[c]=take(await get(collection(ctx.db,c)));
    for(const [c,f] of BYTIME)out.data[c]=take(await get(full?collection(ctx.db,c):query(collection(ctx.db,c),where(f,">=",from)),120000));
    // الطلبات اللي لا يزال مفتوحة حتى لو قديمة
    if(!full)take(await get(query(collection(ctx.db,"requests"),where("st","in",["new","prep","go","done"]))),out.data.requests);
    const blob=new Blob([JSON.stringify(out)],{type:"application/json"});
    save(blob,`tasooma-backup-${new Date(at).toLocaleDateString("en-CA")}${full?"-full":""}.json`);
    await withTimeout(setDoc(doc(ctx.db,"meta","backup"),{at,n}),15000).catch(()=>{});
    if(X===ctx){META={at,n};ctx.redraw()}
    ctx.toast(`✅ تم تحميل النسخة (${n} سجل · ${blob.size<1048576?Math.max(1,Math.round(blob.size/1024))+" كيلو":(blob.size/1048576).toFixed(1)+" ميجا"}). احفظ الملف في Google Drive أو ذاكرة فلاش`);
  }catch(e){
    ctx.toast(e&&e.code==="permission-denied"?"غير مسموح: تأكد من نشر القواعد (Rules) الجديدة":"تعذر أخذ النسخة. تأكد من الإنترنت وحاول مجدداً");
  }finally{busy=false}
}
function save(blob,name){
  const u=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=u;a.download=name;a.style.display="none";document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),60000);
}
