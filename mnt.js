// 🔧 طلبات الصيانة (13 نوفمبر 2026، طلب محمد): الفرع بيطلب صيانة لحاجة معيّنة، ومهندس الصيانة (staff.p.mt، حساب مالوش غير
// المديول ده) بيعتمد ويحدد ميعاد وفني، ويبدأ، ويقفل "تم الإصلاح" بملاحظة وتكلفة وصور بعد، والفرع يأكد أو يرجّعه.
// المهندس (والمدير) يقدر يفتح طلب بنفسه لأي فرع. البيانات: mnt/{id}، والصور mntimg/{id} + x/2..10 (att.js).
// الحالات: new جديد · ok معتمد ومجدول · go قيد التنفيذ · done تم الإصلاح (بانتظار الفرع) · conf أكّده الفرع · no مرفوض
// 📤 (v473) «تحويل للتعميد»: المهندس يرسل الطلب (من جديد/مجدول/قيد التنفيذ) لصاحب صلاحية «اعتماد الصيانة» p.ma بحالة apr،
// فيعمّد أو لا (بسبب)، ويرجع الطلب لنفس حالته عند المهندس (ap.fr) ويكمل خطواته. ap = {fr,at,note,cost?,e,n,r?:{ok,at,note?,e,n}}.
// 👤 (v478) «تحويل للتعميد» لشخص يختاره المهندس من كل موظفي الإدارة والمستودع (دليل الدردشة whdir) في ap.to = {e,n}،
// وهو اللي يعمّد أو لا (والمدير ومالك النظام كمان). صلاحية «اعتماد الصيانة» p.ma اتشالت. الشخص يرى الطلبات المحوّلة له فقط (القواعد mnt_to).
// 📝 (v477) «تحديث المرحلة»: المهندس يضيف سطراً بتاريخ ما حدث (مرحلة من القائمة أو «تحديث آخر» بنص، شركة خارجية، ملاحظة) في lg،
// سجل لا يُعدَّل ولا يُحذف (حتى 60) ولا يغيّر الحالة، في جديد/مجدول/قيد التنفيذ/بانتظار التعميد، ويظهر للفرع أيضاً. القاعدة mnt_lg_ok.
// القواعد: supabase/002_rules.sql (mnt_ok / mnt_upd_ok / mnt_ap_ok / mnt_apr_ok). الإشعارات: ping(...,[ids]) ← السيرفر onMnt.
import {collection,doc,getDoc,getDocs,setDoc,updateDoc,onSnapshot,query,where,writeBatch,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {multiPick,saveExtras,loadExtras} from "./att.js";
import {zoomGallery} from "./zoom.js";
import {fltNew,fltHit,fltBar} from "./tzflt.js";
import {open as dcvOpen,refresh as dcvRefresh,shut as dcvShut,isOpen as dcvIsOpen,mntModel} from "./docv.js";/* 🧾 (v523) شاشة السند: الرقم no من القاعدة (MNT/00001)، ولا حذف لأي طلب */
// (v441) الفلتر الموحّد FM: بحث + فترة (تاريخ الطلب) + فرع + القسم
const FM=fltNew();
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=x=>Number.isFinite(+x)?+x:0;
const g=id=>document.getElementById(id);
const toEn=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d));
export const CATS=[["كهرباء","⚡"],["تكييف","❄️"],["سباكة","🚿"],["إضاءة","💡"],["نجارة وأبواب","🔨"],["أقفال ومفاتيح","🔑"],["كاشير وأجهزة","💻"],["كاميرات","📷"],["دهانات","🎨"],["زجاج وواجهات","🪟"],["أخرى","🔧"]];
const CI=c=>(CATS.find(x=>x[0]===c)||["","🔧"])[1];
const PRI={n:["عادي","#74687a"],u:["عاجل","#b8720f"],x:["طارئ","#c4362b"]};
const ST={new:["جديد","#8a5a83","⏳"],ok:["مجدول","#3d7cc9","🗓"],go:["قيد التنفيذ","#1d8a99","🔧"],done:["تم الإصلاح","#6f7d45","✅"],conf:["أكّده الفرع","#6f7d45","✔"],no:["مرفوض","#c4362b","❌"],apr:["بانتظار التعميد","#b8720f","📤"]};
let X=null,A=new Map(),un=null,F={st:"open",br:"",q:""},PK=null,busy=false;
const all=()=>[...A.values()].sort((a,b)=>(a.st==="new")-(b.st==="new")||0).sort((a,b)=>N(b.ts)-N(a.ts));
const isWh=()=>X&&X.mode!=="branch";
const canAct=()=>isWh()&&X.eng===true;// المهندس أو المدير (المتابع لأ)
const canApr=()=>isWh()&&X.apr===true;// المدير ومالك النظام: يعمّدوا أي طلب بانتظار التعميد
const myE=()=>String((X&&X.me&&X.me.e)||"").toLowerCase();
const toMe=r=>!!(r&&r.ap&&r.ap.to&&String(r.ap.to.e||"").toLowerCase()===myE());// 👤 (v478) الطلب محوّل لي
const canDec=r=>isWh()&&!!r&&r.st==="apr"&&!!r.ap&&(canApr()||toMe(r));
// 📝 (v477) مراحل المتابعة
const LGS={ext:["أُرسل لشركة خارجية","🏢"],vis:["زيارة ومعاينة","👀"],qt:["بانتظار عرض سعر","🧾"],prt:["بانتظار قطع غيار","📦"],sch:["بانتظار موعد الشركة","🗓"],wk:["جارٍ العمل","🔧"],oth:["تحديث آخر","📝"]};
const LGMAX=60,LGOPEN=new Set();
const today=()=>new Date().toLocaleDateString("en-CA");
const dAgo=d=>{const n=Math.round((Date.parse(today())-Date.parse(d))/864e5);return !Number.isFinite(n)?"":n<=0?"اليوم":n===1?"منذ يوم":n===2?"منذ يومين":n<=10?`منذ ${n} أيام`:`منذ ${n} يوماً`};
const lgOf=r=>(Array.isArray(r.lg)?r.lg:[]).map((x,i)=>({...x,i})).sort((a,b)=>String(a.d).localeCompare(String(b.d))||N(a.at)-N(b.at)||a.i-b.i);
const ago=t=>{const m=Math.max(0,Math.round((Date.now()-N(t))/6e4));return m<1?"الآن":m<60?`منذ ${m} دقيقة`:m<1440?`منذ ${Math.round(m/60)} ساعة`:`منذ ${Math.round(m/1440)} يوم`};
const dts=t=>new Date(N(t)).toLocaleDateString("en-CA");

const CSS=`
.mt-h{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:4px 0 14px}
.mt-h h2{margin:0;font-size:22px}
.mt-k{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:14px}
@media (max-width:720px){.mt-k{grid-template-columns:repeat(2,minmax(0,1fr))}}
.mt-k button{font:inherit;text-align:start;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:16px;padding:12px 14px;cursor:pointer;display:grid;gap:2px;--c:#74687a;box-shadow:0 1px 2px rgba(0,0,0,.05)}
.mt-k button b{font-size:26px;font-variant-numeric:tabular-nums;color:var(--c)}
.mt-k button small{color:var(--mut);font-size:13px}
.mt-k button.on{border-color:var(--c);box-shadow:0 0 0 2px color-mix(in srgb,var(--c) 30%,transparent)}
.mt-f{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
.mt-f .ch{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 14px;cursor:pointer;font-size:14px}
.mt-f .ch.on{background:var(--ink);color:var(--card);border-color:var(--ink)}
.mt-f select,.mt-f input{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:7px 10px;min-width:0}
.mt-c{--c:#8a5a83;background:var(--card);border:1px solid var(--line);border-inline-start:6px solid var(--c);border-radius:16px;margin-bottom:12px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.06),0 10px 26px -18px rgba(58,42,8,.45)}
.mt-c .m-hd{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;padding:12px 14px;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 11%,transparent),transparent)}
.mt-c .m-hd b{font-size:18px}.mt-c .m-hd small{display:block;color:var(--mut);font-size:13px}
.mt-c .m-st{background:var(--c);color:#fff;border-radius:999px;padding:3px 12px;font-size:13px;font-weight:700;white-space:nowrap}
.mt-c .m-bd{padding:0 14px 12px;display:grid;gap:8px}
.mt-c .m-it{font-size:17px;font-weight:700}
.mt-c .m-ds{color:var(--ink);opacity:.85;font-size:15px;white-space:pre-wrap;word-break:break-word}
.mt-c .m-tg{display:flex;flex-wrap:wrap;gap:6px}
.mt-c .m-tg span{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:3px 10px;font-size:13px;background:var(--field,#f2e9dd)}
.mt-c .m-tg .m-pri{color:#fff;font-weight:700}
.mt-c .m-nt{border-radius:12px;padding:8px 12px;font-size:14px;background:var(--field,#f2e9dd)}
.mt-c .m-nt.bad{background:color-mix(in srgb,#c4362b 12%,transparent);color:inherit}
.mt-c .m-nt.ok{background:color-mix(in srgb,#6f7d45 12%,transparent)}
.mt-c .m-nt.ap{background:color-mix(in srgb,#b8720f 12%,transparent)}
.mt-c .m-nt .m-ap{display:block;color:var(--mut);font-size:13px;margin-top:2px}
.mt-c .m-ac button.a{background:#b8720f;border-color:#b8720f;color:#fff}
.mt-c .m-lg{border:1px solid var(--line);border-radius:12px;padding:8px 12px;display:grid;gap:6px}
.mt-c .m-lg>b{font-size:14px}.mt-c .m-lg>b small{display:inline;color:var(--mut);font-weight:400;font-size:13px}
.mt-c .m-lg ol{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.mt-c .m-lg li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;padding-inline-start:10px;border-inline-start:3px solid color-mix(in srgb,var(--c) 45%,transparent)}
.mt-c .m-lg li.last{border-inline-start-color:var(--c)}
.mt-c .m-lg li>bdi{grid-row:span 2;font-size:13px;color:var(--mut);font-variant-numeric:tabular-nums;padding-top:1px}
.mt-c .m-lg li>span{font-size:14px;font-weight:600;word-break:break-word}
.mt-c .m-lg li>small{color:var(--mut);font-size:13px;word-break:break-word;white-space:pre-wrap}
.mt-c .m-lg button{font:inherit;font-size:13px;border:0;background:none;color:#3d7cc9;cursor:pointer;padding:0;justify-self:start}
.mt-c .m-ac button.u{border-color:#1d8a99;color:#1d8a99}
#mtm .lgs{display:flex;flex-wrap:wrap;gap:6px}
#mtm .lgs button{font:inherit;font-size:14px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 12px;cursor:pointer}
#mtm .lgs button.on{background:var(--ink);color:var(--card);border-color:var(--ink)}
.mt-c .m-ac{display:flex;flex-wrap:wrap;gap:8px;padding:10px 14px;border-top:1px solid var(--line);background:color-mix(in srgb,var(--field,#f2e9dd) 55%,transparent)}
.mt-c .m-ac button{font:inherit;font-weight:600;font-size:14px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:8px 14px;cursor:pointer}
.mt-c .m-ac button.p{background:#6f7d45;border-color:#6f7d45;color:#fff}
.mt-c .m-ac button.b{background:#3d7cc9;border-color:#3d7cc9;color:#fff}
.mt-c .m-ac button.r{color:#c4362b}
.mt-e{text-align:center;color:var(--mut);padding:40px 12px;border:1.5px dashed var(--line);border-radius:16px}
#mtm{display:none;position:fixed;inset:0;z-index:82;background:rgba(0,0,0,.55);overflow:auto;padding:16px}
#mtm.on{display:block}
#mtm>.mk{max-width:560px;margin:4vh auto;background:var(--card);color:var(--ink);border-radius:20px;padding:18px;box-shadow:0 30px 80px rgba(0,0,0,.35)}
#mtm h3{margin:0 0 12px;font-size:20px}
#mtm label{display:block;font-size:14px;color:var(--mut);margin:12px 0 5px}
#mtm input,#mtm textarea,#mtm select{font:inherit;width:100%;border:1.5px solid var(--line);background:var(--field,#f2e9dd);color:var(--ink);border-radius:12px;padding:10px 12px}
#mtm textarea{min-height:84px;resize:vertical}
#mtm .cats{display:flex;flex-wrap:wrap;gap:6px}
#mtm .cats button,#mtm .pr button{font:inherit;font-size:14px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 12px;cursor:pointer}
#mtm .cats button.on{background:var(--ink);color:var(--card);border-color:var(--ink)}
#mtm .pr{display:flex;gap:6px;flex-wrap:wrap}
#mtm .pr button.on{color:#fff;border-color:transparent}
#mtm .act{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
#mtm .act button{font:inherit;font-weight:700;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:10px 18px;cursor:pointer}
#mtm .act button.p{background:#6f7d45;border-color:#6f7d45;color:#fff}
#mtm .act button.r{background:#c4362b;border-color:#c4362b;color:#fff}
#mtm .act button:disabled{opacity:.6;cursor:progress}
#mtbtn{display:flex;align-items:center;gap:14px;width:100%;margin:0 0 14px;padding:14px 18px;border:1px solid var(--line);border-radius:18px;cursor:pointer;font:inherit;text-align:start;color:var(--ink);background:var(--card);box-shadow:0 1px 2px rgba(0,0,0,.05),0 10px 24px -14px rgba(61,124,201,.35)}
#mtbtn .ic{width:58px;height:58px;border-radius:16px;display:grid;place-items:center;font-size:34px;flex:none;background:none}
#mtbtn .tx{flex:1;min-width:0}#mtbtn .tx b{display:block;font-size:20px}#mtbtn .tx small{display:block;color:var(--mut);font-size:14px}
#mtbtn .m-bd{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}#mtbtn .m-bd span{background:#3d7cc9;color:#fff;border-radius:999px;padding:1px 10px;font-size:12px;font-weight:700}#mtbtn .m-bd span.g{background:#6f7d45}
#mtbtn .ar{font-size:24px;opacity:.6;transform:scaleX(-1)}
:where([data-theme=dark]) #mtbtn .ic{background:none}
`;
function css(){if(!g("mt-css")){const s=document.createElement("style");s.id="mt-css";s.textContent=CSS;document.head.appendChild(s)}}

// ---------- البداية ----------
// ctx: {db, toast, mode:"wh"|"branch", me:{e,n}, eng (يقدر يعتمد/يقفل), owner, view (متابع), code, brn (للفرع), branches:[...], ping(ids), redraw(), badge(), mount(btn)}
export function initMnt(ctx){
 stopMnt();X=ctx;css();F.st="open";
 const q=X.mode==="branch"?query(collection(X.db,"mnt"),where("br","==",X.code)):collection(X.db,"mnt");
 un=onSnapshot(q,sn=>{A=new Map(sn.docs.map(d=>[d.id,{id:d.id,...d.data()}]));
  if(X.mode==="branch")paintBtn();else{if(X.badge)X.badge();if(X.redraw&&X.active&&X.active())X.redraw()}
  if(g("mtm")&&g("mtm").dataset.v==="list")openBranch();
  if(dcvIsOpen("m"))dcvRefresh();
 },()=>{if(X&&X.toast)X.toast("تعذر قراءة طلبات الصيانة")});
 if(X.mode==="branch"&&X.mount){const b=document.createElement("button");b.id="mtbtn";b.type="button";b.dataset.mt="bopen";X.mount(b);paintBtn()}
}
export function stopMnt(){if(un){un();un=null}A=new Map();const b=g("mtbtn");if(b)b.remove();closeM();dcvShut("m");X=null}
export const mntCount=()=>X?[...A.values()].filter(r=>(canAct()&&r.st==="new")||(r.st==="apr"&&(toMe(r)||(canApr()&&!(r.ap&&r.ap.to))))||(!canAct()&&!canApr()&&X.mode==="branch"&&r.st==="done")).length:0;
// 👤 (v478) عدد الطلبات المحوّلة لي (أي حالة): القسم يظهر لصاحبها حتى لو مالوش صلاحية الصيانة
export const mntMine=()=>X&&X.mode!=="branch"?[...A.values()].filter(toMe).length:0;

// ---------- كارت الفرع ----------
function paintBtn(){const b=g("mtbtn");if(!b)return;const L=[...A.values()],op=L.filter(r=>["new","ok","go","apr"].includes(r.st)).length,dn=L.filter(r=>r.st==="done").length;
 b.innerHTML=`<span class="ic">🔧</span><span class="tx"><b>طلبات الصيانة</b><small>اطلب صيانة لأي شيء في الفرع وتابع المهندس</small>${op||dn?`<span class="m-bd">${op?`<span>${op} مفتوح</span>`:""}${dn?`<span class="g">${dn} بانتظار تأكيدك</span>`:""}</span>`:""}</span><span class="ar">→</span>`}

// ---------- لوحة المستودع / المهندس ----------
export function mntView(){
 if(!X)return "";const L=all();
 const cnt=k=>L.filter(r=>r.st===k).length;
 const K=[["new","جديد","#8a5a83"],["apr","بانتظار التعميد","#b8720f"],["ok","مجدول","#3d7cc9"],["go","قيد التنفيذ","#1d8a99"],["done","بانتظار تأكيد الفرع","#6f7d45"]];
 const brs=[...new Set(L.map(r=>r.brn||r.br))].sort();
 const cats=[...new Set(L.map(r=>r.cat).filter(Boolean))].sort();
 const V=L.filter(r=>(F.st==="all"||(F.st==="open"?["new","ok","go","done","apr"].includes(r.st):r.st===F.st))&&fltHit(FM,{t:[r.no,r.brn,r.br,r.item,r.desc,r.cat,r.by&&r.by.n].concat(lgOf(r).map(x=>[(LGS[x.s]||[""])[0],x.co,x.note].join(" "))),d:r.ts,o:{br:r.brn||r.br,cat:r.cat}}));
 return `<div class="mt-h"><h2>🔧 طلبات الصيانة</h2>${canAct()?`<button class="bt p" data-mt="new" type="button">➕ طلب صيانة جديد</button>`:""}</div>
 <div class="mt-k">${K.map(([k,l,c])=>`<button type="button" data-mt="fst" data-v="${k}" class="${F.st===k?"on":""}" style="--c:${c}"><b>${cnt(k)}</b><small>${l}</small></button>`).join("")}</div>
 <div class="mt-f">${[["open","المفتوحة"],["all","الكل"],["conf","المؤكدة"],["no","المرفوضة"]].map(([k,l])=>`<button type="button" class="ch ${F.st===k?"on":""}" data-mt="fst" data-v="${k}">${l}</button>`).join("")}
</div>
 ${fltBar("mnt",FM,{ph:"ابحث برقم الطلب أو الفرع أو الصنف أو الوصف",d:"تاريخ الطلب",sel:[{k:"br",l:"كل الفروع",v:brs.map(b=>[b,b])},{k:"cat",l:"كل الأقسام",v:cats.map(c=>[c,c,1])}],n:V.length},X.redraw)}
 <div id="mt-list">${V.length?V.map(card).join(""):`<div class="mt-e">🔧<br>${L.length?"لا توجد طلبات بهذا الفلتر. جرّب «الكل» أو غيّر الفترة.":"لا توجد طلبات صيانة بعد"}</div>`}</div>`;
}
function acOf(r){const wh=isWh();
 let ac="";
 if(wh&&canAct()){
  if(r.st==="new")ac=`<button class="b" data-mt="ap" data-id="${E(r.id)}" type="button">🗓 اعتماد وتحديد موعد</button><button class="r" data-mt="rj" data-id="${E(r.id)}" type="button">❌ رفض</button>`;
  else if(r.st==="ok")ac=`<button class="b" data-mt="go" data-id="${E(r.id)}" type="button">🔧 بدء التنفيذ</button><button class="p" data-mt="fin" data-id="${E(r.id)}" type="button">✅ تم الإصلاح</button><button data-mt="ap" data-id="${E(r.id)}" type="button">✏️ تعديل الموعد</button><button class="r" data-mt="rj" data-id="${E(r.id)}" type="button">❌ رفض</button>`;
  else if(r.st==="go")ac=`<button class="p" data-mt="fin" data-id="${E(r.id)}" type="button">✅ تم الإصلاح</button><button data-mt="ap" data-id="${E(r.id)}" type="button">✏️ تعديل الموعد</button>`;
  if(["new","ok","go"].includes(r.st))ac+=`<button class="a" data-mt="apq" data-id="${E(r.id)}" type="button">📤 تحويل للتعميد</button>`;
 }
 if(canDec(r))ac=`<button class="p" data-mt="apd" data-v="1" data-id="${E(r.id)}" type="button">✅ تعميد</button><button class="r" data-mt="apd" data-v="0" data-id="${E(r.id)}" type="button">❌ عدم التعميد</button>`;
 if(wh&&canAct()&&["new","ok","go","apr"].includes(r.st))ac+=`<button class="u" data-mt="lg" data-id="${E(r.id)}" type="button">📝 تحديث المرحلة</button>`;
 if((!wh||(r.br==="WH"&&canAct()))&&r.st==="done")ac=`<button class="p" data-mt="cok" data-id="${E(r.id)}" type="button">✅ نعم، تم الإصلاح</button><button class="r" data-mt="cno" data-id="${E(r.id)}" type="button">↩️ لم يُصلح</button>`;
 return ac}
function card(r){
 const s=ST[r.st]||ST.new,p=PRI[r.pri]||PRI.n,pl=r.plan||{},fn=r.fin||{},cf=r.conf||{},rj=r.rj||{},wh=isWh();
 const ac=acOf(r);
 const pic=r.img?`<button data-mt="img" data-id="${E(r.id)}" type="button">📷 الصور</button>`:"";
 return `<div class="mt-c" style="--c:${s[1]}"><div class="m-hd"><div><b>${r.br==="WH"?"🏭 ":""}<bdi dir="ltr">${E(r.brn||r.br)}</bdi></b><small><bdi dir="ltr">${E(r.no||"")}</bdi> · ${ago(r.ts)}${r.src==="eng"?` · 🧑‍💼 فتحه <bdi data-notr>${E((r.by&&r.by.n)||"المستودع")}</bdi>`:""}</small></div><span class="m-st">${s[2]} ${r.br==="WH"&&r.st==="conf"?"أُكِّد":s[0]}</span></div>
 <div class="m-bd"><div class="m-it">${CI(r.cat)} ${E(r.item||"")}</div>${r.desc?`<div class="m-ds" data-notr>${E(r.desc)}</div>`:""}
 <div class="m-tg"><span class="m-pri" style="background:${p[1]}">${p[0]}</span><span>${E(r.cat||"")}</span>${pl.vd?`<span>🗓 الموعد: <bdi dir="ltr">${E(pl.vd)}</bdi></span>`:""}${pl.tech?`<span>👷 ${E(pl.tech)}</span>`:""}${N(fn.cost)?`<span>💵 ${N(fn.cost)} ريال</span>`:""}</div>
 ${wh?apBox(r):""}${lgBox(r)}${pl.note?`<div class="m-nt" data-notr>🗒 ${E(pl.note)}</div>`:""}${r.st==="no"&&rj.note?`<div class="m-nt bad" data-notr>❌ سبب الرفض: ${E(rj.note)}</div>`:""}
 ${fn.at?`<div class="m-nt ok"><b>✅ تم الإصلاح ${dts(fn.at)}</b>${fn.note?`<div data-notr>${E(fn.note)}</div>`:""}</div>`:""}
 ${cf.at&&cf.ok===false?`<div class="m-nt bad"><b>↩️ الفرع أفاد بأن المشكلة لم تُحل</b>${cf.note?`<div data-notr>${E(cf.note)}</div>`:""}</div>`:""}
 ${r.st==="conf"?`<div class="m-nt ok">✔ ${r.br==="WH"?"أُكِّد":"أكّد الفرع"} الإصلاح ${dts(cf.at)}</div>`:""}</div>
 <div class="m-ac">${ac}${pic}<button data-mt="doc" data-id="${E(r.id)}" type="button">🧾 السند</button></div></div>`;
}

// 📤 (v473) صندوق التعميد: المطلوب والتكلفة ومن حوّله، ثم قرار المعمِّد (يظهر في المستودع فقط، لا للفرع)
const STN={new:"جديد",ok:"مجدول",go:"قيد التنفيذ"};
function apBox(r){const ap=r.ap;if(!ap||!ap.at)return "";const d=ap.r;
 const req=`<span data-notr>${E(ap.note||"")}</span>${N(ap.cost)?` · 💵 ${N(ap.cost)} ريال`:""}<small class="m-ap">حوّله <bdi data-notr>${E(ap.n||"")}</bdi>${ap.to&&ap.to.n?` إلى <bdi data-notr>${E(ap.to.n)}</bdi>`:""} · ${ago(ap.at)}</small>`;
 if(r.st==="apr"&&!d)return `<div class="m-nt ap"><b>📤 بانتظار التعميد${ap.to&&ap.to.n?` من <bdi data-notr>${E(ap.to.n)}</bdi>`:""}</b><div>${req}</div></div>`;
 if(!d)return "";
 return d.ok?`<div class="m-nt ok"><b>✅ عُمِّد · <bdi data-notr>${E(d.n||"")}</bdi> · ${dts(d.at)}</b><div>${req}</div>${d.note?`<div data-notr>🗒 ${E(d.note)}</div>`:""}</div>`
  :`<div class="m-nt bad"><b>❌ لم يُعتمد · <bdi data-notr>${E(d.n||"")}</bdi> · ${dts(d.at)}</b><div>${req}</div>${d.note?`<div>السبب: <span data-notr>${E(d.note)}</span></div>`:""}</div>`}

// 📝 (v477) مراحل المتابعة بتاريخها (آخر 3، والباقي بزر)
function lgBox(r){const L=lgOf(r);if(!L.length)return "";const last=L[L.length-1],all=LGOPEN.has(r.id)||L.length<=3,V=all?L:L.slice(-3);
 return `<div class="m-lg"><b>📋 مراحل المتابعة <small>· آخر تحديث: <span>${E((LGS[last.s]||LGS.oth)[0])}</span> · <span>${dAgo(last.d)}</span></small></b><ol>${V.map(x=>{const g2=LGS[x.s]||LGS.oth;
  return `<li class="${x===last?"last":""}"><bdi dir="ltr">${E(x.d)}</bdi><span>${g2[1]} ${E(g2[0])}${x.co?` · <bdi data-notr>${E(x.co)}</bdi>`:""}</span><small>${x.note?`<span data-notr>${E(x.note)}</span> · `:""}<bdi data-notr>${E(x.n||"")}</bdi></small></li>`}).join("")}</ol>
 ${L.length>3?`<button type="button" data-mt="lgall" data-id="${E(r.id)}">${all?"إخفاء المراحل القديمة":`عرض كل المراحل (${L.length})`}</button>`:""}</div>`}

// ---------- 🧾 (v523) سند طلب الصيانة: شاشة السند الموحّدة (docv.js) برقمه من القاعدة MNT/… وسجل السند على الجنب ----------
//   أزرار السند = أزرار الكارت نفسها (data-mt) فتعمل بنفس الكود والقواعد. لا حذف لأي طلب (القواعد).
let DVX=null;
function dvBar(r){return acOf(r).replace(/<button(?: class="([a-z])")? data-mt=/g,(m,c)=>`<button class="dcv-b ${c==="p"?"p":c==="r"?"d":""}" data-mt=`)}
function dvCtx(){if(DVX&&DVX.x===X)return DVX;const br=X.mode==="branch";
 return DVX={x:X,type:"m",role:br?"br":"wh",logo:"./icon-192.png",list:()=>all(),same:()=>all(),
  model:r=>{const M=mntModel(r,{wh:isWh()});M.bar=dvBar(r);M.extra=r.img?`<button class="dcv-b" data-mt="img" data-id="${E(r.id)}" type="button">📷 عرض صور الطلب</button>`:"";return M},sig:r=>mntModel(r,{wh:isWh()}).sig,
  log:br?null:async id=>{const c=X.db&&X.db.c;if(!c||!c.rpc)return null;const q=await withTimeout(c.rpc("doc_log",{p_c:"mnt",p_id:id}),15000);return q&&!q.error&&Array.isArray(q.data)?q.data:null},
  onClose:()=>{if(X&&X.mode==="branch")openBranch()}}}
function docView(id){if(!A.get(id))return;closeM();dcvOpen(id,dvCtx())}

// ---------- النوافذ ----------
function box(){let m=g("mtm");if(!m){m=document.createElement("div");m.id="mtm";m.addEventListener("click",e=>{if(e.target===m)closeM()});document.body.appendChild(m)}return m}
function openM(html,v){const m=box();m.innerHTML=`<div class="mk">${html}</div>`;m.dataset.v=v||"";m.className="on"}
function closeM(){const m=g("mtm");if(m){m.className="";m.innerHTML="";m.dataset.v=""}PK=null;busy=false;MDRAFT=null}
let MDRAFT=null;// 🛟 (v238) رقم طلب الصيانة الجديد ثابت طول ما النموذج مفتوح (الضغط تاني بعد رد متأخر مابيعملش طلب تاني)

// نافذة الفرع: طلباته + زرار طلب جديد
function openBranch(){
 const L=all();
 openM(`<h3>🔧 طلبات الصيانة · <bdi dir="ltr">${E(X.brn||X.code)}</bdi></h3>
 <div class="act" style="margin:0 0 12px"><button class="p" data-mt="new" type="button">➕ طلب صيانة جديد</button><button data-mt="close" type="button">إغلاق</button></div>
 ${L.length?L.map(card).join(""):`<div class="mt-e">🔧<br>لم تطلب أي صيانة بعد</div>`}`,"list");
}
// طلب جديد (الفرع أو المهندس)
function form(){
 let cat="",pri="n";
 const wh=isWh(),brs=wh?(X.branches||[]):[];
 openM(`<h3>➕ طلب صيانة جديد</h3>
 ${wh?`<label>الجهة *</label><select id="mt-fb"><option value="المستودع">🏭 المستودع</option>${brs.map(b=>`<option>${E(b)}</option>`).join("")}</select>`:""}
 <label>نوع العطل *</label><div class="cats" id="mt-cats">${CATS.map(([c,i])=>`<button type="button" data-c="${E(c)}" class="${c===cat?"on":""}">${i} ${E(c)}</button>`).join("")}</div>
 <label>الشيء المطلوب صيانته *</label><input id="mt-it" maxlength="100" placeholder="مثلاً: مكيف الصالة، باب المخزن، مصباح الواجهة">
 <label>وصف المشكلة</label><textarea id="mt-ds" maxlength="1000" placeholder="اكتب ما الذي يحدث بالضبط"></textarea>
 <label>الأولوية</label><div class="pr" id="mt-pr">${Object.entries(PRI).map(([k,[l,c]])=>`<button type="button" data-p="${k}" class="${k===pri?"on":""}" ${k===pri?`style="background:${c}"`:""}>${l}</button>`).join("")}</div>
 <label>صور المشكلة أو ملفات (اختياري)</label><div id="mt-mp"></div>
 <div class="act"><button class="p" data-mt="save" type="button">إرسال الطلب</button><button data-mt="${wh?"close":"bopen"}" type="button">رجوع</button></div>`,"form");
 PK=multiPick(g("mt-mp"),{w:1400,cap:230000,toast:X.toast});
 g("mt-cats").onclick=e=>{const b=e.target.closest("[data-c]");if(!b)return;cat=b.dataset.c;g("mt-cats").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))};
 g("mt-pr").onclick=e=>{const b=e.target.closest("[data-p]");if(!b)return;pri=b.dataset.p;g("mt-pr").querySelectorAll("button").forEach(x=>{const on=x===b;x.classList.toggle("on",on);x.style.background=on?PRI[x.dataset.p][1]:""})};
 g("mt-it").focus();
 form.get=()=>({cat,pri});
}
async function save(){
 if(busy)return;if(PK&&PK.busy()){X.toast("انتظر حتى تنتهي الصور");return}
 const {cat,pri}=form.get();if(!cat){X.toast("اختر نوع العطل");return}const item=g("mt-it").value.trim().slice(0,100),desc=g("mt-ds").value.trim().slice(0,1000),IMS=PK?PK.imgs():[],PDFS=PK?PK.files():[],EXTRA=IMS.slice(1).concat(PDFS);
 if(!item){X.toast("اكتب الشيء المطلوب صيانته");g("mt-it").focus();return}
 const wh=isWh(),brn=wh?String(g("mt-fb").value||""):String(X.brn||X.code),br=brn==="المستودع"?"WH":brn.split("-")[0];
 if(!/^(\d{3}|WH)$/.test(br)){X.toast("اختر الفرع أو المستودع");return}
 const ts=Date.now(),dd=new Date(ts),p=n=>String(n).padStart(2,"0");
 if(!MDRAFT)MDRAFT=doc(collection(X.db,"mnt")).id;
 const ref=doc(X.db,"mnt",MDRAFT);
 const d={br,brn:brn.slice(0,40),no:`M-${br}-${p(dd.getMonth()+1)}${p(dd.getDate())}-${p(dd.getHours())}${p(dd.getMinutes())}`,ts,dt:dd.toLocaleDateString("en-CA"),cat,item,pri,st:wh?"ok":"new",by:{e:X.me.e,n:String(X.me.n||X.me.e).slice(0,60)},src:wh?"eng":"br"};
 if(desc)d.desc=desc;if(IMS.length||PDFS.length)d.img=1;
 const btn=document.querySelector('[data-mt="save"]');busy=true;if(btn){btn.disabled=true;btn.textContent="⏳ جارٍ الإرسال..."}
 try{const b=writeBatch(X.db);b.set(ref,d);if(IMS[0])b.set(doc(X.db,"mntimg",ref.id),{img:IMS[0]});await withTimeout(b.commit(),20000);
  let bad=0;if(EXTRA.length){if(btn)btn.textContent=`⏳ رفع المرفقات (${IMS.length+PDFS.length})...`;bad=await saveExtras(X.db,"mntimg",ref.id,EXTRA)}
  if(X.ping)X.ping([ref.id]);busy=false;MDRAFT=null;
  X.toast(bad?`أُرسل الطلب، لكن تعذّر رفع ${bad} من الصور`:wh?(br==="WH"?"✅ فُتح طلب صيانة باسم المستودع":"✅ فُتح طلب الصيانة للفرع"):"✅ أُرسل طلب الصيانة للمهندس",bad?"er":undefined);
  if(wh)closeM();else openBranch();
 }catch(e){
  try{const s=await withTimeout(getDoc(ref),8000);if(s.exists()){busy=false;MDRAFT=null;if(X.ping)X.ping([ref.id]);X.toast(EXTRA.length?"✅ أُرسل الطلب (الاتصال كان بطيئاً). إذا نقصت الصور الإضافية فأضفها من الطلب":"✅ أُرسل طلب الصيانة");if(wh)closeM();else openBranch();return}}catch(x){}
  busy=false;if(btn){btn.disabled=false;btn.textContent="إرسال الطلب"}const w=await failReason(e);X.toast(w==="denied"?"غير مسموح. ربما القواعد (Rules) لم تُحدَّث بعد":FAIL_MSG[w],"er")}
}
// المهندس: اعتماد/تعديل الموعد
function apForm(id){const r=A.get(id);if(!r)return;const pl=r.plan||{};
 openM(`<h3>🗓 ${r.st==="new"?"اعتماد وتحديد موعد":"تعديل الموعد"}</h3><div class="mt-c" style="--c:${(ST[r.st]||ST.new)[1]};margin:0"><div class="m-hd"><div><b><bdi dir="ltr">${E(r.brn)}</bdi></b><small>${CI(r.cat)} ${E(r.item)}</small></div></div></div>
 <label>موعد الزيارة</label><input id="mt-vd" type="date" value="${E(pl.vd||new Date(Date.now()+864e5).toLocaleDateString("en-CA"))}">
 <label>اسم الفني</label><input id="mt-tc" maxlength="60" value="${E(pl.tech||"")}" placeholder="من سيقوم بالإصلاح">
 <label>ملاحظة للفرع (اختياري)</label><textarea id="mt-nt" maxlength="300">${E(pl.note||"")}</textarea>
 <div class="act"><button class="p" data-mt="apsave" data-id="${E(id)}" type="button">حفظ</button><button data-mt="close" type="button">رجوع</button></div>`,"ap")}
async function upd(id,patch,okMsg){
 if(busy)return false;busy=true;
 try{await withTimeout(updateDoc(doc(X.db,"mnt",id),{...patch,upd:Date.now()}),15000);busy=false;if(X.ping)X.ping([id]);X.toast(okMsg);return true}
 catch(e){busy=false;const w=await failReason(e);X.toast(w==="denied"?"غير مسموح. ربما الطلب تغيّر أو القواعد لم تُحدَّث":FAIL_MSG[w],"er");return false}
}
const who=()=>({e:X.me.e,n:String(X.me.n||X.me.e).slice(0,60)});
async function apSave(id){const r=A.get(id);if(!r)return;
 const vd=g("mt-vd").value,tech=g("mt-tc").value.trim().slice(0,60),note=g("mt-nt").value.trim().slice(0,300);
 const plan={vd:String(vd||"").slice(0,20),at:Date.now(),...who()};if(tech)plan.tech=tech;if(note)plan.note=note;
 if(await upd(id,{plan,st:r.st==="new"?"ok":r.st},r.st==="new"?"✅ اعتُمد الطلب وأُبلغ الفرع بالموعد":"تم تعديل الموعد"))closeM();
}
function rjForm(id){const r=A.get(id);if(!r)return;
 openM(`<h3>❌ رفض طلب الصيانة</h3><p style="margin:0;color:var(--mut)"><bdi dir="ltr">${E(r.brn)}</bdi> · ${E(r.item)}</p>
 <label>سبب الرفض *</label><textarea id="mt-rn" maxlength="300" placeholder="سيصل السبب إلى الفرع"></textarea>
 <div class="act"><button class="r" data-mt="rjsave" data-id="${E(id)}" type="button">رفض</button><button data-mt="close" type="button">رجوع</button></div>`,"rj");g("mt-rn").focus()}
async function rjSave(id){const note=g("mt-rn").value.trim().slice(0,300);if(!note){X.toast("اكتب سبب الرفض");return}
 if(await upd(id,{st:"no",rj:{at:Date.now(),note,...who()}},"رُفض الطلب وأُبلغ الفرع"))closeM()}
function finForm(id){const r=A.get(id);if(!r)return;
 openM(`<h3>✅ تم الإصلاح</h3><p style="margin:0;color:var(--mut)"><bdi dir="ltr">${E(r.brn)}</bdi> · ${CI(r.cat)} ${E(r.item)}</p>
 <label>ما الذي تم؟</label><textarea id="mt-fn" maxlength="500" placeholder="مثلاً: تم تغيير الكمبروسر وتنظيف الفلاتر"></textarea>
 <label>التكلفة بالريال (اختياري)</label><input id="mt-fc" inputmode="decimal" placeholder="0">
 <label>صور بعد الإصلاح أو فاتورة PDF (اختياري)</label><div id="mt-fp"></div>
 <div class="act"><button class="p" data-mt="finsave" data-id="${E(id)}" type="button">${r.br==="WH"?"تم الإصلاح":"تم، أبلغ الفرع"}</button><button data-mt="close" type="button">رجوع</button></div>`,"fin");
 PK=multiPick(g("mt-fp"),{w:1400,cap:230000,toast:X.toast})}
async function finSave(id){const r=A.get(id);if(!r)return;if(PK&&PK.busy()){X.toast("انتظر حتى تنتهي الصور");return}
 const note=g("mt-fn").value.trim().slice(0,500),cost=Math.round(N(toEn(g("mt-fc").value))*100)/100,IMS=PK?PK.imgs():[],PDFS=PK?PK.files():[];
 const fin={at:Date.now(),...who()};if(note)fin.note=note;if(cost>0)fin.cost=cost;
 const btn=document.querySelector('[data-mt="finsave"]');if(btn){btn.disabled=true;btn.textContent="⏳ جاري الحفظ..."}
 // صور بعد الإصلاح: بعد آخر صورة موجودة (أو الأولى لو مفيش)
 if(IMS.length||PDFS.length){try{let L=IMS;if(!r.img&&IMS[0]){await setDoc(doc(X.db,"mntimg",id),{img:IMS[0]});L=IMS.slice(1)}L=L.concat(PDFS);const ex=await loadExtras(X.db,"mntimg",id);const st=ex.length?Math.max(...ex.map(x=>x.k))+1:2;if(L.length)await saveExtras(X.db,"mntimg",id,L,st)}catch(e){X.toast("تعذّر رفع بعض المرفقات","er")}}
 const ok=await upd(id,{st:"done",fin,...((IMS.length||PDFS.length)&&!r.img?{img:1}:{})},"✅ سُجّل الإصلاح وأُبلغ الفرع ليؤكد");
 if(ok)closeM();else if(btn){btn.disabled=false;btn.textContent="تم، أبلغ الفرع"}
}
// 📝 (v477) المهندس: تحديث المرحلة
function lgForm(id){const r=A.get(id);if(!r)return;const L=lgOf(r),last=L[L.length-1]||{},co=[...L].reverse().map(x=>x.co).find(Boolean)||"";
 if(L.length>=LGMAX){X.toast("وصل سجل المراحل إلى حدّه (60 تحديثاً)","er");return}
 openM(`<h3>📝 تحديث المرحلة</h3><p style="margin:0;color:var(--mut)"><bdi dir="ltr">${E(r.brn)}</bdi> · ${CI(r.cat)} ${E(r.item)}</p>
 <label>المرحلة *</label><div class="lgs" id="mt-lgs">${Object.entries(LGS).map(([k,[l,i]])=>`<button type="button" data-s="${k}">${i} ${E(l)}</button>`).join("")}</div>
 <label>التاريخ *</label><input id="mt-ld" type="date" value="${today()}" max="${today()}">
 <label>اسم الشركة الخارجية (اختياري)</label><input id="mt-lc" maxlength="60" value="${E(co)}" placeholder="مثلاً: شركة التبريد الحديثة">
 <label id="mt-lnl">ملاحظة (اختياري)</label><textarea id="mt-ln" maxlength="300" placeholder="مثلاً: سُلّم المكيف للورشة، والتسليم المتوقع بعد أسبوع"></textarea>
 <p style="margin:10px 0 0;color:var(--mut);font-size:14px">يُضاف التحديث إلى مراحل الطلب مع تاريخه ويظهر للفرع، ولا يغيّر حالة الطلب.</p>${last.s?`<p style="margin:4px 0 0;color:var(--mut);font-size:14px">آخر تحديث: <span>${E((LGS[last.s]||LGS.oth)[0])}</span> · <span>${dAgo(last.d)}</span></p>`:""}
 <div class="act"><button class="p" data-mt="lgsave" data-id="${E(id)}" type="button">حفظ التحديث</button><button data-mt="close" type="button">رجوع</button></div>`,"lg");
 lgForm.s="";g("mt-lgs").onclick=e=>{const b=e.target.closest("[data-s]");if(!b)return;lgForm.s=b.dataset.s;g("mt-lgs").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));g("mt-lnl").textContent=lgForm.s==="oth"?"اكتب التحديث *":"ملاحظة (اختياري)"}}
async function lgSave(id){const r=A.get(id);if(!r||!["new","ok","go","apr"].includes(r.st))return;
 const s=lgForm.s,d=String(g("mt-ld").value||""),co=g("mt-lc").value.trim().slice(0,60),note=g("mt-ln").value.trim().slice(0,300);
 if(!LGS[s]){X.toast("اختر المرحلة");return}
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>today()){X.toast("اختر تاريخاً صحيحاً (اليوم أو قبله)");g("mt-ld").focus();return}
 if(s==="oth"&&!note){X.toast("اكتب التحديث");g("mt-ln").focus();return}
 const L=Array.isArray(r.lg)?r.lg:[];if(L.length>=LGMAX){X.toast("وصل سجل المراحل إلى حدّه (60 تحديثاً)","er");return}
 const x={d,s,at:Date.now(),...who()};if(co)x.co=co;if(note)x.note=note;
 if(await upd(id,{lg:L.concat([x])},"📝 سُجّل تحديث المرحلة"))closeM()}
// 📤 (v473) المهندس: تحويل للتعميد
function apqForm(id){const r=A.get(id);if(!r)return;
 openM(`<h3>📤 تحويل للتعميد</h3><p style="margin:0;color:var(--mut)"><bdi dir="ltr">${E(r.brn)}</bdi> · ${CI(r.cat)} ${E(r.item)}</p>
 <label>ما الذي يحتاج تعميداً؟ *</label><textarea id="mt-aq" maxlength="300" placeholder="مثلاً: تغيير الكمبروسر بالكامل، أو شراء مكيف جديد"></textarea>
 <label>التكلفة التقديرية بالريال (اختياري)</label><input id="mt-ac" inputmode="decimal" placeholder="0">
 <label>إلى من؟ *</label><input id="mt-aw" maxlength="60" placeholder="ابحث بالاسم" autocomplete="off"><select id="mt-at" size="6" style="margin-top:6px"><option value="">⏳ جارٍ تحميل الأسماء...</option></select>
 <p style="margin:10px 0 0;color:var(--mut);font-size:14px">يصل الطلب إلى الشخص الذي تختاره من موظفي الإدارة والمستودع، وبعد قراره يرجع إليك بالحالة نفسها (${STN[r.st]||""}) لتكمل خطواتك.</p>
 <div class="act"><button style="background:#b8720f;border-color:#b8720f;color:#fff" data-mt="apqsave" data-id="${E(id)}" type="button">إرسال للتعميد</button><button data-mt="close" type="button">رجوع</button></div>`,"apq");g("mt-aq").focus();ppl()}
// 👤 (v478) أسماء كل موظفي الإدارة والمستودع من دليل الدردشة (whdir)، ما عدا صاحب الحساب
let PPL=null;
async function ppl(){const sel=g("mt-at"),q=g("mt-aw");if(!sel)return;
 try{if(!PPL){const sn=await withTimeout(getDocs(collection(X.db,"whdir")),12000);PPL=sn.docs.map(d=>({e:String(d.id||"").toLowerCase(),n:String((d.data()||{}).n||"").slice(0,60),k:String((d.data()||{}).k||"").slice(0,40)})).filter(p=>p.e&&p.n&&!/@tasooma\.app$/.test(p.e)).sort((a,b)=>a.n.localeCompare(b.n,"ar"))}}
 catch(e){PPL=null;if(g("mt-at"))g("mt-at").innerHTML=`<option value="">تعذّر تحميل الأسماء، أعد فتح النافذة</option>`;return}
 const draw=()=>{const s=g("mt-at");if(!s)return;const t=String((g("mt-aw")||{}).value||"").trim().toLowerCase(),cur=s.value;
  const L=PPL.filter(p=>p.e!==myE()&&(!t||(p.n+" "+p.k).toLowerCase().includes(t)));
  s.innerHTML=L.length?L.map(p=>`<option value="${E(p.e)}" data-notr${p.e===cur?" selected":""}>${E(p.n)}${p.k?" · "+E(p.k):""}</option>`).join(""):`<option value="">لا يوجد اسم بهذا البحث</option>`};
 draw();if(q)q.oninput=draw}
async function apqSave(id){const r=A.get(id);if(!r||!STN[r.st])return;
 const note=g("mt-aq").value.trim().slice(0,300),cost=Math.round(N(toEn(g("mt-ac").value))*100)/100;if(!note){X.toast("اكتب ما الذي يحتاج تعميداً");g("mt-aq").focus();return}
 const te=String((g("mt-at")||{}).value||"").toLowerCase(),tp=(PPL||[]).find(p=>p.e===te);if(!tp){X.toast("اختر الشخص الذي يعمّد الطلب");if(g("mt-aw"))g("mt-aw").focus();return}
 const ap={fr:r.st,at:Date.now(),note,to:{e:tp.e,n:tp.n},...who()};if(cost>0)ap.cost=Math.min(cost,1e7);
 if(await upd(id,{st:"apr",ap},"📤 حُوِّل الطلب للتعميد"))closeM()}
// 📤 (v473) صاحب «اعتماد الصيانة»: تعميد أو عدم تعميد (بسبب)، والطلب يرجع لحالته عند المهندس
function apdForm(id,ok){const r=A.get(id);if(!canDec(r))return;
 openM(`<h3>${ok?"✅ تعميد طلب الصيانة":"❌ عدم تعميد طلب الصيانة"}</h3><div class="mt-c" style="--c:#b8720f;margin:0"><div class="m-hd"><div><b><bdi dir="ltr">${E(r.brn)}</bdi></b><small>${CI(r.cat)} ${E(r.item)}</small></div></div><div class="m-bd">${apBox(r)}</div></div>
 <label>${ok?"ملاحظة لمسؤول الصيانة (اختياري)":"السبب *"}</label><textarea id="mt-ad" maxlength="300" placeholder="${ok?"":"سيصل السبب إلى مسؤول الصيانة"}"></textarea>
 <div class="act"><button class="${ok?"p":"r"}" data-mt="apdsave" data-v="${ok?1:0}" data-id="${E(id)}" type="button">${ok?"تعميد":"عدم التعميد"}</button><button data-mt="close" type="button">رجوع</button></div>`,"apd");g("mt-ad").focus()}
async function apdSave(id,ok){const r=A.get(id);if(!canDec(r)||!STN[r.ap.fr])return;
 const note=g("mt-ad").value.trim().slice(0,300);if(!ok&&!note){X.toast("اكتب السبب");g("mt-ad").focus();return}
 const ap={...r.ap};delete ap.r;ap.r={ok,at:Date.now(),...who()};if(note)ap.r.note=note;
 if(await upd(id,{st:r.ap.fr,ap},ok?"✅ عُمِّد الطلب ورجع لمسؤول الصيانة":"↩️ رجع الطلب لمسؤول الصيانة بسبب عدم التعميد"))closeM()}
// الفرع: تأكيد أو "لم يُصلح"
function cnoForm(id){const r=A.get(id);if(!r)return;
 openM(`<h3>↩️ لم يُصلح؟</h3><p style="margin:0;color:var(--mut)">${CI(r.cat)} ${E(r.item)}</p>
 <label>ما المشكلة الآن؟ *</label><textarea id="mt-cn" maxlength="300" placeholder="سيصل للمهندس"></textarea>
 <div class="act"><button class="r" data-mt="cnosave" data-id="${E(id)}" type="button">إرجاع للمهندس</button><button data-mt="${isWh()?"close":"bopen"}" type="button">رجوع</button></div>`,"cno");g("mt-cn").focus()}
async function conf(id,ok,note){
 const c={at:Date.now(),ok,n:String(X.me.n||X.brn||X.code||"").slice(0,60)};if(note)c.note=note;
 if(await upd(id,{st:ok?"conf":"ok",conf:c},ok?"✔ شكراً، تم تأكيد الإصلاح":"↩️ أُرجع الطلب للمهندس")){if(isWh()||dcvIsOpen("m"))closeM();else openBranch()}}
async function showImgs(id){
 try{const [s,ex]=await Promise.all([getDoc(doc(X.db,"mntimg",id)),loadExtras(X.db,"mntimg",id)]);const L=[];const im=s.exists()?s.data().img:"";
  if(im)L.push({src:im,del:`mntimg/${id}/img`});ex.forEach(x=>L.push({src:x.src,nm:x.nm,del:"doc:"+x.path}));
  const r=A.get(id);if(!L.length){X.toast("لا توجد صور");return}zoomGallery(L,`${r?r.no:""} · ${r?r.item:""}`,0)}
 catch(e){X.toast("تعذر تحميل الصور")}
}

// ---------- الضغطات ----------
document.addEventListener("click",e=>{
 if(!X)return;const t=e.target.closest&&e.target.closest("[data-mt]");if(!t)return;
 const a=t.dataset.mt,id=t.dataset.id;
 if(X.view&&!["fst","img","close","bopen","lgall","doc"].includes(a)&&!["apd","apdsave"].includes(a))return;
 if(a==="bopen"){if(dcvIsOpen("m")&&g("mtm")&&g("mtm").className==="on")return void closeM();dcvShut("m");return void openBranch()}
 if(a==="doc")return void docView(id);
 if(a==="close")return void closeM();
 if(a==="new")return void form();
 if(a==="save")return void save();
 if(a==="fst"){F.st=t.dataset.v;if(X.redraw)X.redraw();return}
 if(a==="img")return void showImgs(id);
 if(a==="ap")return void apForm(id);
 if(a==="apsave")return void apSave(id);
 if(a==="rj")return void rjForm(id);
 if(a==="rjsave")return void rjSave(id);
 if(a==="lg")return void lgForm(id);
 if(a==="lgsave")return void lgSave(id);
 if(a==="lgall"){if(LGOPEN.has(id))LGOPEN.delete(id);else LGOPEN.add(id);if(X.redraw&&isWh())X.redraw();else if(g("mtm")&&g("mtm").dataset.v==="list")openBranch();return}
 if(a==="apq")return void apqForm(id);
 if(a==="apqsave")return void apqSave(id);
 if(a==="apd")return void apdForm(id,t.dataset.v==="1");
 if(a==="apdsave")return void apdSave(id,t.dataset.v==="1");
 if(a==="go")return void upd(id,{st:"go"},"🔧 بدأ التنفيذ، وأُبلغ الفرع");
 if(a==="fin")return void finForm(id);
 if(a==="finsave")return void finSave(id);
 if(a==="cok")return void conf(id,true);
 if(a==="cno")return void cnoForm(id);
 if(a==="cnosave"){const n=g("mt-cn").value.trim().slice(0,300);if(!n){X.toast("اكتب ما المشكلة");return}return void conf(id,false,n)}
});
document.addEventListener("change",e=>{if(!X)return;if(e.target.id==="mt-br"){F.br=e.target.value;if(X.redraw)X.redraw()}});
document.addEventListener("input",e=>{if(!X||e.target.id!=="mt-q")return;F.q=e.target.value;const L=g("mt-list");if(!L)return;
 // بحث فوري من غير إعادة رسم الصفحة (علشان الخانة ماتفقدش التركيز)
 const q=F.q.trim().toLowerCase();L.querySelectorAll(".mt-c").forEach(c=>{c.hidden=!!q&&!c.textContent.toLowerCase().includes(q)})});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&g("mtm")&&g("mtm").className==="on")closeM()});
