// 🚢 أوامر الشراء والحاويات (15 نوفمبر 2026، طلب محمد): مسؤول المشتريات (staff.p.po، حساب مالوش غير المديول ده) بيعمل أمر الشراء
// ويتابع المورد بالجوال ويحدّث المرحلة بنفسه لحد ما الحاوية تبقى "متجهة للمستودع". الاستلام في المستودع للمالك واللي المالك
// اداله "📦 استلام الحاويات" (staff.p.rcv، زي أحمد سعيد) بس. والمنصة بتحسب كل أمر/حاوية لكل مورد وصل في كام يوم،
// علشان الشركة تعرف تطلب من كل مورد قبل احتياجها بقد إيه.
// البيانات: po/{id} (الأمر + سجل المراحل h)، posup/{id} (الموردين)، poatt/{id}/x/2..10 (المرفقات، att.js).
// القواعد: supabase/002_rules.sql (po_ok / po_rcv_ok / posup_ok). الإشعارات: ping(...,pos) ← السيرفر onPo.
import {collection,doc,getDoc,setDoc,updateDoc,deleteDoc,onSnapshot,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {multiPick,saveExtras,loadExtras,dropExtras,PO_FILE_MAX} from "./att.js";
import {zoomGallery} from "./zoom.js";
import {fltD,fltRange,PRE as FPRE} from "./tzflt.js";
import {rqMount,rqSum,rqBox,rqClear} from "./porcv.js";
import {catLoad,catNow,catCode,catColors,catSizes,catUpc,catColorKey,catCodes,catCheck,catUpcOf,catName,catTxt} from "./cat.js";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=x=>Number.isFinite(+x)?+x:0;
const g=id=>document.getElementById(id);
const toEn=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const DAY=864e5;
// المراحل بالترتيب (الحاوية من أمر الشراء لحد المستودع). pre = استلام مبدئي ثم wh = تأكيد الاستلام (للمالك و rcv بس)، x = ملغى
export const STG=[
 ["new","أمر شراء جديد","📋","#8a5a83","أُنشئ أمر الشراء"],
 ["sent","أُرسل للمورد","📤","#1c4f86","وصل الأمر إلى المورد"],
 ["conf","أكّد المورد","🤝","#8a5a00","أكّد المورد الأمر والسعر"],
 ["prod","قيد التجهيز عند المورد","🏭","#b8720f","يجهّز المورد البضاعة أو يصنّعها"],
 ["ready","جاهز للشحن","📦","#b8720f","البضاعة جاهزة بانتظار الحاوية"],
 ["ship","تم الشحن (في البحر)","🚢","#3d7cc9","غادرت الحاوية ميناء التحميل"],
 ["port","وصل ميناء الوصول","⚓","#1d8a99","وصلت الحاوية إلى الميناء في السعودية"],
 ["cust","التخليص الجمركي","🧾","#3d7cc9","الحاوية لدى الجمارك"],
 ["out","متجه إلى المستودع","🚚","#6f7d45","خرجت من الميناء في الطريق إلى المستودع"],
 ["pre","استلام مبدئي","📥","#8a5a00","وصلت الحاوية المستودع وتنتظر المطابقة وتأكيد الاستلام"],// (v348) يكتبها من يستلم فقط، ومنها تأكيد الاستلام (wh) بالكميات
 ["wh","وصل المستودع","✅","#6f7d45","تم الاستلام في المستودع"]
];
const SI={};STG.forEach((s,i)=>{SI[s[0]]=i});// (من غير Object.fromEntries: الموبايلات القديمة)
const XST=["x","ملغى","❌","#c4362b"];
const stOf=k=>k==="x"?XST:(STG[SI[k]]||STG[0]);
export const CTY=[["tr","تركيا","🇹🇷"],["cn","الصين","🇨🇳"],["es","إسبانيا","🇪🇸"],["it","إيطاليا","🇮🇹"],["ot","أخرى","🌍"]];
const ctyOf=k=>CTY.find(c=>c[0]===k)||CTY[4];
const PODS=["الدمام","جدة","الرياض (الميناء الجاف)","أخرى"];
const CTYPE=[["20","20 قدم"],["40","40 قدم"],["40HC","40 قدم عالية (HC)"],["LCL","شحنة جزئية (LCL)"]];
const CUR=["USD","EUR","CNY","TRY","SAR"];
const INC=["FOB","CIF","CFR","EXW","DAP","DDP"];
let X=null,A=new Map(),S=new Map(),RD={},un=[],F={st:"open",sup:"",cty:"",q:"",more:false,df:"",dt:"",dp:"",dk:"dt"},V="list",PK=null,busy=false,openH=new Set();
// 🗂 (v402) أقسام المديول في القائمة الجانبية: القائمة [[المعرّف، الاسم]]، المفتوح الآن، الانتقال (اللوحة تعيد الرسم بعده)
export const poSubs=()=>X?[["list","الأوامر"],["stats","مدة الوصول"]]:[];
export const poSub=()=>V;
export function poGo(v){V=v==="stats"?"stats":"list"}
const all=()=>[...A.values()].sort((a,b)=>N(b.dt||b.ts)-N(a.dt||a.ts));
const canEdit=()=>!!X&&X.edit===true;
const canRcv=()=>!!X&&X.rcv===true;
const isOpen=r=>r.st!=="wh"&&r.st!=="x";
const days=ms=>Math.round(ms/DAY);
const dstr=t=>N(t)?new Date(N(t)).toLocaleDateString("en-CA"):"";
const dms=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||""))?new Date(v+"T12:00:00").getTime():0;// تاريخ اليوم (12 الظهر علشان فرق التوقيت)
const today=()=>new Date().toLocaleDateString("en-CA");
const who=()=>({e:X.me.e,n:String(X.me.n||X.me.e).slice(0,60)});
const dd=n=>n==null?"—":`${Math.round(n)} يوم`;

// ---------- الحسابات ----------
// تاريخ كل مرحلة (آخر مرة اتسجّلت فيها). البداية = تاريخ أمر الشراء، والوصول = تاريخ الاستلام
// (v348) استلام مبدئي مسجّل وسارٍ (لو المالك رجّع المرحلة لا يُحسب). الأوامر المستلمة قبل v348 بلا pre
const hasPre=r=>(r.st==="pre"||r.st==="wh")&&!!r.pre&&N(r.pre.at)>0;
export function tl(r){const m={};(Array.isArray(r.h)?r.h:[]).forEach(x=>{if(x&&SI[x.s]!=null&&N(x.at))m[x.s]=N(x.at)});
 m.new=N(r.dt)||m.new||N(r.ts);if(r.rcv&&N(r.rcv.at))m.wh=N(r.rcv.at);else delete m.wh;if(hasPre(r))m.pre=N(r.pre.at);else delete m.pre;return m}
// المدد بالأيام: الإجمالي، والتجهيز عند المورد (للشحن)، والبحر، والميناء والجمارك، والطريق للمستودع
export function segs(r){const m=tl(r),d=(a,b)=>m[a]&&m[b]&&m[b]>=m[a]?(m[b]-m[a])/DAY:null;
 return {total:d("new","wh"),prep:d("new","ship"),sea:d("ship","port"),port:m.out?d("port","out"):d("port","wh"),inland:m.out?d("out","wh"):null,
  late:r.eta&&m.port?(m.port-dms(r.eta))/DAY:null}}
const avg=L=>{const v=L.filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
// إحصائيات مجموعة أوامر مستلمة (مورد أو دولة)
function agg(L){const S2=L.map(segs),T=S2.map(s=>s.total).filter(x=>x!=null);
 const a=avg(T),mx=T.length?Math.max(...T):null,mn=T.length?Math.min(...T):null;
 // المقترح: المتوسط + نص المسافة لأطول مرة، علشان تبقى في الأمان من غير مبالغة
 return {n:L.length,cn:L.reduce((s,r)=>s+Math.max(1,N(r.cn)),0),avg:a,min:mn,max:mx,plan:a==null?null:Math.ceil(a+(mx-a)/2),
  prep:avg(S2.map(s=>s.prep)),sea:avg(S2.map(s=>s.sea)),port:avg(S2.map(s=>s.port)),inland:avg(S2.map(s=>s.inland)),late:avg(S2.map(s=>s.late))}}
const supDone=sid=>all().filter(r=>r.sup===sid&&r.st==="wh");
// المتوقع لأمر مفتوح: تاريخ الأمر + متوسط المورد (لو عنده أوامر وصلت قبل كده)
function expect(r){const a=agg(supDone(r.sup));if(a.avg==null)return null;const t=N(r.dt||r.ts)+a.avg*DAY;return {t,late:Date.now()-t>DAY?days(Date.now()-t):0,n:a.n}}

// ---------- الشكل ----------
const CSS=`
/* (v330) الشكل الجديد: بادئة pq- خاصة بالمديول (الأسماء القصيرة القديمة كانت تتصادم مع أنماط صفحات أخرى) */
.pq,#pom{--pq-ok:#6f7d45;--pq-bad:#c4362b;--pq-wn:#8a5a00}
[data-theme=dark] .pq,[data-theme=dark] #pom{--pq-ok:#b9c68a;--pq-bad:#ec8070;--pq-wn:#f6c770}
.pq button{font-family:inherit}
.pq-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 16px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;font:inherit;font-weight:700;font-size:15px;line-height:1.3;cursor:pointer;text-decoration:none;white-space:nowrap}
.pq-b.pq-pri{background:#8a5a83;border-color:#8a5a83;color:#fff}
.pq-b.pq-grn{background:#6f7d45;border-color:#6f7d45;color:#fff}
.pq-b.pq-dng{color:#c4362b}.pq-b.pq-dngf{background:#c4362b;border-color:#c4362b;color:#fff}
[data-theme=dark] .pq-b.pq-dng{color:#ec8070}
.pq-b.pq-ico{min-width:44px;padding:8px}
.pq-b:disabled{opacity:.6;cursor:progress}.pq-b[hidden],#pom [data-fs][hidden],#pom .it-sum[hidden]{display:none!important}
.pq button:focus-visible,.pq a:focus-visible,.pq summary:focus-visible,#pom .pq-b:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.pq-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:2px 0 14px}
.pq-seg{display:inline-flex;gap:4px;padding:4px;border-radius:15px;background:var(--field)}
.pq-seg button{border:0;background:transparent;color:var(--mut);border-radius:11px;min-height:44px;padding:6px 16px;font-weight:700;font-size:15px;cursor:pointer}
.pq-seg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.14)}
.pq-acts{display:flex;gap:8px;flex-wrap:wrap}
/* خط الرحلة: من المورد إلى المستودع، وكل محطة تصفية */
.pq-rt{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));background:var(--card);border:1px solid var(--line);border-radius:20px;padding:14px 6px 8px;margin-bottom:12px}
.pq-rt button{position:relative;display:grid;justify-items:center;align-content:start;gap:2px;border:0;background:none;color:var(--ink);padding:2px 4px 8px;cursor:pointer;min-width:0;border-radius:14px}
.pq-rt button::before{content:"";position:absolute;top:22px;inset-inline-start:calc(50% + 25px);width:calc(100% - 50px);height:3px;border-radius:9px;background:var(--line)}
.pq-rt button:last-child::before{display:none}
.pq-rt .pq-nd{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:19px;color:var(--c);background:var(--field);border:2px solid transparent}
.pq-rt .pq-has .pq-nd{background:color-mix(in srgb,var(--c) 16%,var(--card))}
.pq-rt b{font-size:24px;line-height:1.2;margin-top:4px;font-variant-numeric:tabular-nums}
.pq-rt .pq-zr b{color:var(--mut);font-weight:500}
.pq-rt small{font-size:13px;line-height:1.35;color:var(--mut);text-align:center}
.pq-rt .on .pq-nd{background:var(--c);color:#fff;border-color:var(--c);box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 24%,transparent)}
.pq-rt .on small{color:var(--ink);font-weight:700}
.pq-fl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}
.pq-dd{display:flex;align-items:center;gap:6px;font-size:14px;color:var(--mut);min-width:0}.pq-dd input{flex:1;width:100%}
.pq-fl input,.pq-fl select{font:inherit;font-size:15px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;padding:8px 12px;min-height:44px;min-width:0;max-width:100%}
.pq-fl input{flex:1 1 220px}
.pq-fl .pq-x{display:flex;gap:8px;flex-wrap:wrap}
.pq-fl .pq-ftb{display:none}
.pq-lt{display:flex;align-items:center;gap:10px;width:100%;text-align:start;min-height:46px;padding:8px 14px;margin-bottom:12px;border-radius:14px;border:1.5px solid color-mix(in srgb,#c4362b 34%,var(--line));background:color-mix(in srgb,#c4362b 7%,var(--card));color:var(--ink);font-weight:700;font-size:15px;cursor:pointer}
.pq-lt b{color:var(--pq-bad);font-size:18px}.pq-lt span:last-child{margin-inline-start:auto;color:var(--mut);font-weight:600;font-size:14px}
.pq-lt.on{border-color:#c4362b;box-shadow:0 0 0 3px color-mix(in srgb,#c4362b 18%,transparent)}
/* الكارت */
.pq-c{--c:#8a5a83;position:relative;display:grid;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr) 150px 158px;gap:8px 20px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 18px;margin-bottom:10px;transition:border-color .18s ease,box-shadow .18s ease}
.pq-c:hover{border-color:color-mix(in srgb,var(--c) 55%,var(--line));box-shadow:0 10px 24px -16px rgba(42,29,44,.5)}
.pq-c.pq-dim{opacity:.72}
.pq-i{min-width:0;display:grid;gap:3px}
.pq-n{display:flex;align-items:center;gap:8px;min-width:0}
.pq-n .pq-open{border:0;background:none;color:inherit;padding:0;font-weight:700;font-size:18px;line-height:1.4;text-align:start;cursor:pointer;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transform:none!important}
.pq-open::after{content:"";position:absolute;inset:0;border-radius:18px}
.pq .pq-open:focus-visible{outline:0}.pq .pq-open:focus-visible::after{outline:3px solid var(--acc);outline-offset:2px}
.pq-cy{flex:none;font-size:13px;color:var(--mut)}
.pq-d{font-size:15px;line-height:1.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pq-m{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:13px;line-height:1.6;color:var(--mut)}
.pq-m>span{display:inline-flex;align-items:center;gap:4px;min-width:0}
.pq-m .pq-no0{color:var(--pq-bad)}
.pq-s{display:grid;gap:9px;min-width:0}
.pq-st{justify-self:start;display:inline-flex;align-items:center;gap:7px;font-size:14px;font-weight:700;line-height:1.4;padding:4px 12px;border-radius:999px;color:var(--c);color:color-mix(in srgb,var(--c) 70%,var(--ink));background:var(--field);background:color-mix(in srgb,var(--c) 14%,var(--card));max-width:100%}
[data-theme=dark] .pq-st,[data-theme=dark] .pq-tl li.pq-cu b,[data-theme=dark] .pq-rt .pq-nd{color:color-mix(in srgb,var(--c) 45%,var(--ink))}[data-theme=dark] .pq-st,[data-theme=dark] .pq-rt .pq-has .pq-nd{background:color-mix(in srgb,var(--c) 28%,var(--card))}[data-theme=dark] .pq-rt .on .pq-nd{background:var(--c);color:#fff}[data-theme=dark] .pq-tr i.on,[data-theme=dark] .pq-tl .pq-dn .pq-dt{background:color-mix(in srgb,var(--c) 82%,#fff)}
.pq-tr{display:flex;gap:3px;align-items:center}
.pq-tr i{flex:1;height:5px;border-radius:9px;background:var(--line)}
.pq-tr i.on{background:var(--c)}.pq-tr i.pq-cur{height:9px}
.pq-e{display:grid;gap:1px;min-width:0}
.pq-e small{font-size:13px;color:var(--mut);line-height:1.4}
.pq-e b{font-size:16px;font-variant-numeric:tabular-nums}
.pq-e em{font-style:normal;font-size:14px;font-weight:700;line-height:1.4}
.pq-k-ok em{color:var(--pq-ok)}.pq-k-bad em{color:var(--pq-bad)}.pq-k-wn em{color:var(--pq-wn)}.pq-k-go em{color:var(--mut);font-weight:600}
.pq-a{position:relative;z-index:1;display:grid}
.pq-a:empty{pointer-events:none}
.pq-a .pq-b{width:100%;padding-inline:10px}
.pq-a .pq-b.pq-soft{border-color:color-mix(in srgb,var(--c) 40%,var(--line));background:color-mix(in srgb,var(--c) 8%,var(--card))}
.pq-a .pq-wait{font-size:13px;color:var(--mut);text-align:center;line-height:1.5;pointer-events:none}
@media (max-width:1240px){.pq-c{grid-template-columns:minmax(0,1fr) minmax(0,220px);gap:12px 18px}.pq-c .pq-e{grid-template-columns:auto auto auto;justify-content:start;align-items:baseline;gap:0 8px}}
@media (max-width:760px){
 .pq-top{gap:8px}.pq-seg{width:100%}.pq-seg button{flex:1;padding-inline:6px}
 .pq-acts{width:100%;display:grid;grid-template-columns:minmax(0,1fr) auto auto}.pq-acts .pq-tx{display:none}.pq-acts .pq-b{padding-inline:13px}.pq-acts .pq-b:only-child{justify-self:start}
 .pq-rt{padding:12px 2px 6px;border-radius:18px}.pq-rt .pq-nd{width:38px;height:38px;font-size:17px}.pq-rt button{padding-inline:1px}.pq-rt button::before{top:20px;inset-inline-start:calc(50% + 22px);width:calc(100% - 44px)}.pq-rt b{font-size:21px}.pq-rt small{font-size:12px}
 .pq-fl input{flex:1 1 0}.pq-fl .pq-ftb{display:inline-flex}.pq-fl .pq-x{display:none;width:100%}.pq-fl.on .pq-x{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.pq-fl .pq-x select:first-child{grid-column:1/-1}
 .pq-c{grid-template-columns:minmax(0,1fr);gap:10px;padding:14px;border-radius:16px}
 .pq-c .pq-d{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
 .pq-c .pq-e{grid-template-columns:auto auto minmax(0,1fr)}.pq-c .pq-e em{text-align:end}.pq-a:empty{display:none}
 .pq-a .pq-wait{text-align:start}
}
/* صفحة تفاصيل الأمر (v527: صفحة سند مستقلة) */
html.pov-open #tzn,html.pov-open #tzt{visibility:hidden!important;pointer-events:none!important}html.pov-open,html.pov-open body{overflow:hidden!important}
#pov.on{background:var(--bg);--dp:max(18px,calc((100% - 1220px) / 2))}#pov.on .pq-dk{position:static;width:100%;height:100%;box-shadow:none;animation:none}
#pov .pq-dh{border-bottom:2px solid var(--acc);padding-inline:var(--dp)}.pov-cr small{color:var(--acc)!important;font-weight:700}.pov-cr b{display:block;font-size:16px;line-height:1.35}
#pov .pq-db{display:block;padding:14px var(--dp) calc(44px + env(safe-area-inset-bottom,0px))}
.pov-w{display:grid;grid-template-columns:minmax(0,1fr) 340px;align-items:stretch;filter:drop-shadow(0 14px 22px rgba(58,42,8,.13))}
.pov-sh{background:var(--card);border:1px solid #b48aab;border-inline-end:0;border-radius:16px;border-start-end-radius:0;border-end-end-radius:0;overflow:hidden;min-width:0}
.pov-hd{display:flex;gap:12px;align-items:center;background:#5f3a59;color:#fff;padding:20px 22px;min-height:98px;box-sizing:border-box}.pov-hd>i{flex:none;width:48px;height:48px;border-radius:12px;display:grid;place-items:center;border:1px solid #e3c8dd;font-style:normal;font-size:22px}
.pov-hd b{display:block;font-size:17px;overflow-wrap:anywhere}.pov-hd small{color:#e3c8dd;display:block}.pov-hd>div{min-width:0}.pov-no{margin-inline-start:auto;text-align:end;flex:none}.pov-no bdi{display:block;font-size:24px;font-weight:800;line-height:1.25}
.pov-b{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;padding:18px}
.pov-lg{background:var(--card);border:1px solid #b48aab;border-inline-start:1px solid var(--line);border-radius:16px;border-start-start-radius:0;border-end-start-radius:0;padding:0 18px 18px;min-width:0}
.pov-lg h3{margin:0 -18px 12px;padding:22px 18px;min-height:98px;box-sizing:border-box;display:flex;justify-content:space-between;align-items:center;background:#5f3a59;color:#fff;font-size:15px;border:0;border-start-end-radius:15px}.pov-lg h3 small{color:#e3c8dd;font-weight:700;font-size:12.5px}
.pov-at{background:var(--soft);border:1px solid #b48aab;border-radius:12px;padding:10px 12px;margin-bottom:14px}.pov-at h4,.pov-ah{margin:0 0 8px;font-size:13px;color:#5f3a59;font-weight:800}.pov-at .pq-mt{margin:0 0 8px}
:where([data-theme=dark]) .pov-at h4,:where([data-theme=dark]) .pov-ah{color:#e3c8dd}:where([data-theme=dark]) .pov-sh,:where([data-theme=dark]) .pov-lg,:where([data-theme=dark]) .pov-at{border-color:#5f3a59}
@media (max-width:1090px){#pov.on{--dp:10px}.pov-w{grid-template-columns:minmax(0,1fr)}.pov-sh{border-inline-end:1px solid #b48aab;border-radius:16px 16px 0 0}.pov-lg{border-top:0;border-inline-start:1px solid #b48aab;border-radius:0 0 16px 16px}.pov-lg h3{border-radius:0;min-height:0;padding:14px 18px}.pov-hd{flex-wrap:wrap;padding:16px 14px}.pov-no bdi{font-size:19px}.pov-b{padding:12px}}
#pov{display:none;position:fixed;inset:0;z-index:81;background:rgba(20,16,21,.5);overflow:hidden}
#pov.on{display:block}
#pov .pq-dk{position:absolute;top:0;bottom:0;inset-inline-end:0;width:min(1000px,100%);background:var(--bg);color:var(--ink);display:flex;flex-direction:column;box-shadow:0 0 60px rgba(0,0,0,.35)}
#pov.pq-in .pq-dk{animation:pq-in .26s cubic-bezier(.16,1,.3,1) both}
@keyframes pq-in{from{transform:translateY(18px);opacity:0}}
html.lite #pov.pq-in .pq-dk{animation:none}html.lite .pq-c{transition:none}
@media (prefers-reduced-motion:reduce){#pov.pq-in .pq-dk{animation:none}.pq-c{transition:none}}
.pq-dh{flex:none;display:flex;align-items:center;gap:12px;padding:12px 18px;padding-top:calc(12px + env(safe-area-inset-top,0px));background:var(--card);border-bottom:1px solid var(--line)}
.pq-dh .pq-tt{flex:1;min-width:0}.pq-dh h3{margin:0;font-size:19px;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pq-dh .pq-tt small{display:block;color:var(--mut);font-size:14px;line-height:1.5}
.pq-db{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:18px;padding-bottom:calc(24px + env(safe-area-inset-bottom,0px));display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-content:start}
.pq-sec{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 18px;min-width:0}
.pq-sec>h4{margin:0 0 12px;font-size:16px;display:flex;align-items:center;gap:8px}.pq-sec>h4 small{margin-inline-start:auto;color:var(--mut);font-weight:600;font-size:14px}
.pq-nx{--c:#8a5a83;display:flex;flex-wrap:wrap;align-items:center;gap:14px 18px;background:var(--card);background:color-mix(in srgb,var(--c) 10%,var(--card));border:1.5px solid color-mix(in srgb,var(--c) 34%,var(--line));border-radius:20px;padding:18px}
.pq-nx .pq-nt{flex:1 1 260px;min-width:0;display:grid;gap:8px}.pq-nx .pq-nt p{margin:0;font-size:15px;line-height:1.6}.pq-nx .pq-nt p b{font-size:18px}
.pq-nx .pq-tr{max-width:520px}.pq-nx .pq-nb{display:flex;flex-wrap:wrap;gap:8px}
.pq-nx .pq-b.pq-pri,.pq-nx .pq-b.pq-grn{min-height:50px;font-size:16px;padding-inline:22px}
.pq-fx{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.pq-fx>div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px;min-width:0}
.pq-fx small{display:block;font-size:13px;color:var(--mut);line-height:1.5}.pq-fx b{display:block;font-size:18px;line-height:1.45;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.pq-fx em{font-style:normal;font-size:13px;font-weight:700;color:var(--mut)}
.pq-fx .pq-k-bad{border-color:color-mix(in srgb,#c4362b 45%,var(--line))}.pq-fx .pq-k-bad em{color:var(--pq-bad)}.pq-fx .pq-k-ok em{color:var(--pq-ok)}.pq-fx .pq-k-wn em{color:var(--pq-wn)}
.pq-2{display:grid;grid-template-columns:minmax(0,330px) minmax(0,1fr);gap:14px;align-items:start}.pq-2>div{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;min-width:0}.pq-2>div:only-child{grid-column:1/-1}
.pq-tl{list-style:none;margin:0;padding:0}
.pq-tl li{--c:#8a5a83;position:relative;display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:10px;align-items:start;padding-bottom:13px;font-size:15px;line-height:1.5}
.pq-tl li::before{content:"";position:absolute;inset-inline-start:12px;top:24px;bottom:-2px;width:2px;background:var(--line)}
.pq-tl li.pq-dn::before{background:var(--c)}.pq-tl li:last-child{padding-bottom:0}.pq-tl li:last-child::before{display:none}
.pq-tl .pq-dt{width:22px;height:22px;margin:1px 2px;border-radius:50%;border:2px solid var(--line);background:var(--card);display:grid;place-items:center;font-size:12px;color:#fff;line-height:1}
.pq-tl .pq-dn .pq-dt{background:var(--c);border-color:var(--c)}
.pq-tl .pq-cu .pq-dt{border:6px solid var(--c)}
.pq-tl li b{font-weight:600}.pq-tl li.pq-cu b{font-weight:800;color:color-mix(in srgb,var(--c) 70%,var(--ink))}
.pq-tl .pq-fu{color:var(--mut)}.pq-tl li.pq-fu b{font-weight:500}
.pq-tl small{font-size:13px;color:var(--mut);white-space:nowrap;font-variant-numeric:tabular-nums}
.pq-dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px 18px;margin:0}
.pq-dl div{min-width:0}.pq-dl dt{font-size:13px;color:var(--mut);line-height:1.5}.pq-dl dd{margin:0;font-size:15px;font-weight:600;line-height:1.5;overflow-wrap:anywhere}
.pq-dl .pq-w{grid-column:1/-1}.pq-dl .pq-w dd{white-space:pre-wrap}
.pq-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.pq-sec .pq-av{margin-top:12px;padding-top:10px;border-top:1px dashed var(--line);font-size:13px}.pq-mt{margin:0;color:var(--mut);font-size:15px;line-height:1.6}
.pq-sec details{padding:0}.pq-sec details summary{font-weight:700;font-size:16px;min-height:44px;display:flex;align-items:center;gap:8px;color:var(--ink);padding:0}
.pq-sec details summary::after{content:"";margin-inline-start:auto;width:9px;height:9px;border:solid var(--mut);border-width:0 2px 2px 0;transform:rotate(45deg)}.pq-sec details[open] summary::after{transform:rotate(225deg)}
.pq-lg{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:10px}
.pq-lg li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;font-size:15px;line-height:1.5}.pq-lg small{color:var(--mut);font-size:13px}
.pq-ed{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}
@media (max-width:860px){.pq-2{grid-template-columns:minmax(0,1fr)}}
@media (max-width:620px){.pq-dh{padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top,0px));gap:8px}.pq-db{padding:12px;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px));gap:12px}.pq-fx{grid-template-columns:repeat(2,minmax(0,1fr))}.pq-nx{padding:16px}.pq-nx .pq-nb{width:100%}.pq-nx .pq-nb .pq-b{flex:1 1 100%}.pq-ed .pq-b{flex:1 1 0}.pq-sec{padding:14px}.pq-dh .pq-b .pq-tx{display:none}.pq-dl{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* مدة الوصول: كارت لكل مورد */
.pq-sg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(290px,100%),1fr));gap:12px;margin-bottom:14px}
.pq-sc{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;display:grid;grid-template-columns:minmax(0,1fr);gap:12px;min-width:0}
.pq-sc .pq-sh{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.pq-sc .pq-sh b{font-size:17px;line-height:1.4}.pq-sc .pq-sh small{display:block;color:var(--mut);font-size:13px}
.pq-sc .pq-pl{text-align:center;flex:none;border-radius:14px;padding:6px 14px;background:color-mix(in srgb,#6f7d45 15%,var(--card))}.pq-sc .pq-pl b{font-size:19px;display:block}.pq-sc .pq-pl small{font-size:13px}
.pq-sc .pq-dl{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.po-e{text-align:center;color:var(--mut);padding:40px 12px;border:1.5px dashed var(--line);border-radius:18px;line-height:1.8}.po-e .pq-b{margin-top:10px}
.p-cy{display:inline-block;font-size:12px;font-weight:600;color:var(--mut);border:1px solid var(--line);border-radius:999px;padding:0 8px;vertical-align:middle}
/* نموذج الخطوات */
.pq-wz{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:0 0 6px}
#pom .pq-wz button{display:flex;align-items:center;gap:9px;min-height:54px;border:0;border-bottom:3px solid var(--line);background:none;color:var(--mut);padding:6px 4px;text-align:start;cursor:pointer;font:inherit;font-size:15px;font-weight:700;min-width:0;border-radius:8px 8px 0 0}
.pq-wz i{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:14px;background:var(--field);color:var(--mut)}
.pq-wz span{min-width:0;line-height:1.35}.pq-wz small{display:block;font-size:12px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#pom .pq-wz button.on{border-color:#8a5a83;color:var(--ink)}.pq-wz .on i{background:#8a5a83;color:#fff}
#pom .pq-wz button.pq-ok1{border-color:color-mix(in srgb,#6f7d45 60%,var(--line))}.pq-wz .pq-ok1 i{background:#6f7d45;color:#fff}
#pom .pq-ft{position:sticky;bottom:0;z-index:2;display:flex;gap:8px;flex-wrap:wrap;margin:18px -18px -18px;padding:12px 18px;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));background:var(--card);border-top:1px solid var(--line);border-radius:0 0 20px 20px}
.pq-ft .pq-sp{flex:1}
.pq-wys{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
#pom .pq-wys button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;padding:8px}
#pom .pq-wys .pq-hot{border-color:#8a5a83;background:color-mix(in srgb,#8a5a83 9%,var(--card))}
.pq-rv{border-radius:14px;background:var(--field);padding:10px 14px;font-size:15px;line-height:1.6;margin-top:12px}
.pq-now{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;background:var(--field);border-radius:16px;padding:14px;margin:4px 0 0;font-size:15px}.pq-now .pq-st{font-size:15px}
#pom details.pq-ot{margin-top:6px;padding:0}#pom details.pq-ot summary{cursor:pointer;font-size:15px;font-weight:600;color:var(--acc);min-height:44px;display:flex;align-items:center}
@media (max-width:620px){.pq-wys{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}#pom .pq-wys .pq-hot{grid-column:1/-1}.pq-wz small{display:none}#pom .pq-wz button{font-size:14px;gap:6px}.pq-ft .pq-b{flex:1 1 auto}.pq-ft .pq-sp{display:none}}
.po-s{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.05)}
.po-s h3{margin:0 0 4px;font-size:17px}.po-s p.hint{margin:0 0 10px;color:var(--mut);font-size:14px}
.po-tw{overflow-x:auto;-webkit-overflow-scrolling:touch}
.po-t{width:100%;border-collapse:collapse;font-size:14px;min-width:640px}
.po-t th,.po-t td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:start;white-space:nowrap}
.po-t th{font-size:13px;color:var(--mut);font-weight:600}
.po-t td.n{font-variant-numeric:tabular-nums}
.po-t .pl{background:color-mix(in srgb,#6f7d45 14%,transparent);color:var(--ink);border-radius:999px;padding:2px 10px;font-weight:700}
.po-bar{display:flex;height:10px;border-radius:99px;overflow:hidden;background:var(--line);min-width:120px}
.po-bar i{display:block;height:100%}
.po-lg{display:flex;flex-wrap:wrap;gap:10px;font-size:13px;color:var(--mut);margin-top:8px}.po-lg span{display:inline-flex;align-items:center;gap:5px}.po-lg i{width:10px;height:10px;border-radius:3px;display:inline-block}
#pom{display:none;position:fixed;inset:0;z-index:82;background:rgba(0,0,0,.55);overflow:auto;padding:16px}
#pom.on{display:block}
#pom>.mk.wide{max-width:860px}
#pom .it-tb input.catw{box-shadow:inset 0 0 0 2px #d99a1c;background:color-mix(in srgb,#d99a1c 12%,var(--field,#f2e9dd))}
.po-acy{color:#3f4a22;font-weight:800}.po-acn{color:#8a2218;font-weight:700}[data-theme=dark] .po-acy{color:#b9c68a}[data-theme=dark] .po-acn{color:#f1a5a0}
#pom .it-sum{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:8px 0 2px;padding:9px 12px;border-radius:10px;background:color-mix(in srgb,var(--acc,#8a5a83) 10%,transparent);border:1px solid color-mix(in srgb,var(--acc,#8a5a83) 30%,transparent);font-size:14px}
.it-sum b{font-size:20px;font-variant-numeric:tabular-nums;color:var(--ink,#2a1d2c)}
.po-sum{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 10px}
.po-sum>div{background:color-mix(in srgb,var(--acc,#8a5a83) 9%,transparent);border-radius:10px;padding:8px 6px;text-align:center}
.po-sum b{display:block;font-size:20px;font-variant-numeric:tabular-nums}.po-sum small{color:var(--mut,#74687a);font-size:12px}
.po-sum>div:first-child{background:color-mix(in srgb,var(--acc,#8a5a83) 20%,transparent)}
.po-bycode{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.po-bycode span{border:1px solid color-mix(in srgb,var(--acc,#8a5a83) 30%,transparent);border-radius:99px;padding:3px 10px;font-size:13px}
.po-bycode b{font-variant-numeric:tabular-nums}
.po-t tr.po-st td{background:color-mix(in srgb,var(--acc,#8a5a83) 7%,transparent);font-weight:700;font-size:13px}
.po-t tr.po-gt td{background:color-mix(in srgb,var(--acc,#8a5a83) 16%,transparent);font-weight:800;font-size:15px;border-top:2px solid var(--acc,#8a5a83)}
@media (max-width:480px){.po-sum{grid-template-columns:repeat(2,1fr)}}
.it-w{margin-top:8px;padding:8px 12px;border-radius:12px;background:color-mix(in srgb,#d99a1c 14%,transparent);font-size:13px;line-height:1.6}#pom .it-w[hidden]{display:none}
#pom>.mk{max-width:600px;margin:4vh auto;transition:max-width .25s ease;background:var(--card);color:var(--ink);border-radius:20px;padding:18px;box-shadow:0 30px 80px rgba(0,0,0,.35)}
#pom h3{margin:0 0 12px;font-size:20px}
#pom label{display:block;font-size:14px;color:var(--mut);margin:12px 0 5px}
#pom input,#pom textarea,#pom select{font:inherit;width:100%;border:1.5px solid var(--line);background:var(--field,#f2e9dd);color:var(--ink);border-radius:12px;padding:10px 12px;min-width:0}
#pom textarea{min-height:76px;resize:vertical}
#pom .row{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}
@media (max-width:520px){#pom .row{grid-template-columns:1fr}}
#pom .chs{display:flex;flex-wrap:wrap;gap:6px}
#pom .chs button{font:inherit;font-size:14px;min-height:44px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 12px;cursor:pointer}
#pom .chs button.on{background:var(--ink);color:var(--card);border-color:var(--ink)}
#pom .chs button.pa{opacity:.55}
#pom .sub{border:1px dashed var(--line);border-radius:14px;padding:4px 12px 12px;margin-top:12px}
#pom .sl{display:grid;gap:8px;margin:0 0 12px}
#pom .sl>div{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border:1px solid var(--line);border-radius:14px;padding:10px 12px}
#pom .sl b{font-size:16px}#pom .sl small{color:var(--mut);font-size:13px;display:block}
#pom .sl .sp{flex:1;min-width:150px}
#pom .sl a,#pom .sl button{font:inherit;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;font-size:14px;font-weight:600;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:6px 10px;cursor:pointer;text-decoration:none}
#pom .warn{background:color-mix(in srgb,#b8720f 14%,transparent);border-radius:12px;padding:8px 12px;font-size:14px;margin-top:10px}
#pom .it{margin-top:14px}
#pom .it-bx{border:1.5px solid #8a5a83;border-radius:14px;padding:10px 8px;margin-top:8px}
#pom .it-tw{overflow-x:auto}
.po-op{margin-top:14px;border-radius:16px;border:1px solid var(--line);overflow:hidden}.po-op[hidden]{display:none}
.po-op header{display:flex;align-items:center;gap:10px;padding:10px 14px;background:color-mix(in srgb,#8a5a83 9%,var(--card))}.po-op header img{width:40px;height:40px;object-fit:cover;object-position:50% 12%;border-radius:50%;background:var(--card)}.po-op header b{font-size:16px}
.po-op1{display:grid;grid-template-columns:minmax(0,1.5fr) 92px minmax(0,1.25fr);gap:4px 14px;align-items:center;padding:11px 14px;border-top:1px solid var(--line)}
.po-op1 small{display:block;font-size:13px;color:var(--mut);line-height:1.6}.po-op1 span{font-size:14px;font-weight:700;white-space:nowrap}.po-op1 em{font-style:normal;font-weight:700;font-size:14px}
.po-op1 em::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:7px;background:var(--pq-ok)}
.po-op1.good em{color:var(--pq-ok)}.po-op1.warn em{color:var(--pq-wn)}.po-op1.warn em::before{background:#d99a1c}.po-op1.bad em{color:var(--pq-bad)}.po-op1.bad em::before{background:var(--pq-bad)}.po-op1.new em::before{background:#8a5a83}
@media (max-width:620px){.po-op1{grid-template-columns:minmax(0,1fr) auto}.po-op1>div:last-child{grid-column:1/-1}}
#pom .it-tb{width:100%;border-collapse:collapse;font-size:14px}
#pom .it-tb th{font-size:12px;color:var(--mut);font-weight:600;text-align:start;padding:2px 3px 6px;white-space:nowrap}
#pom .it-tb td{padding:3px}
#pom .it-tb td.n{color:var(--mut);font-size:12px;text-align:center;width:22px}
#pom .it-tb td.iq{width:84px}#pom .it-tb td.iz{width:92px}#pom .it-tb td.it-k{width:76px}#pom .it-tb td.ix{width:58px;white-space:nowrap}
#pom .it-tb input,#pom .it-tb select{padding:7px 8px;font-size:14px;border-radius:9px}
#pom .it-tb.nok .it-k,#pom .it-tb.nok .it-kh{display:none}
#pom .it-tb .ix button{font:inherit;border:0;background:none;color:#c4362b;font-size:20px;line-height:1;cursor:pointer;padding:4px}#pom .it-tb .ix button.dup{color:#8a5a83;font-size:18px}
#pom .it-tb tr.nw td{background:color-mix(in srgb,#6f7d45 16%,transparent);transition:background .8s ease}
#pom .it-h{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
#pom .it-h button,#pom .it-p button{font:inherit;min-height:44px;font-size:14px;font-weight:600;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:6px 12px;cursor:pointer}
#pom .it-p{margin-top:8px}#pom .it-p textarea{min-height:90px;direction:ltr;text-align:left}
@media (max-width:620px){#pom{padding:0}#pom>.mk{margin:0;border-radius:0;min-height:100%;max-width:none;display:flex;flex-direction:column}#pom .pq-ft{border-radius:0;margin-top:auto}#pom>.mk>.pq-ft{margin-top:auto}}
@media (max-width:560px){#pom .it-tb thead{display:none}#pom .it-tb,#pom .it-tb tbody{display:block}
 #pom .it-tb tr{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:6px;border:1px solid var(--line);border-radius:12px;padding:8px;margin-bottom:8px;position:relative}
 #pom .it-tb td{padding:0;width:auto!important}#pom .it-tb td.n{display:none}
 #pom .it-tb td.ic{grid-column:1/-1;margin-inline-end:88px}#pom .it-tb .ix button{min-width:40px;min-height:44px}
 #pom .it-tb td.icl{grid-column:1}#pom .it-tb td.iz{grid-column:2}#pom .it-tb td.iq{grid-column:3}
 #pom .it-tb td.it-k{grid-column:1}#pom .it-tb td.in{grid-column:2/-1}#pom .it-tb.nok td.in{grid-column:1/-1}
 #pom .it-tb td.ix{position:absolute;top:2px;inset-inline-end:2px}}
`;
function css(){if(!g("po-css")){const s=document.createElement("style");s.id="po-css";s.textContent=CSS;document.head.appendChild(s)}}

// ---------- البداية ----------
// ctx: {db, toast, me:{e,n}, owner, edit (مسؤول المشتريات/المالك), rcv (يستلم في المستودع), redraw(), active(), ping(ids), badge()}
export function initPo(ctx){
 stopPo();X=ctx;css();
 catLoad(X.db).then(()=>{if(g("po-itb"))itRender()}).catch(()=>{});// 📦 كتالوج الأصناف (من الكاش غالباً)
 const err=()=>{RD.bad=1;if(X&&X.changed)X.changed();if(X&&X.toast)X.toast("تعذر قراءة أوامر الشراء")};
 RD={v:0};const re=k=>{if(!X)return;RD[k]=1;RD.v++;if(X.changed)X.changed();if(X.badge)X.badge();paintD();if(X.redraw&&X.active&&X.active())X.redraw()};
 un.push(onSnapshot(collection(X.db,"po"),sn=>{A=new Map(sn.docs.map(d=>[d.id,{id:d.id,...d.data()}]));re("po")},err));
 un.push(onSnapshot(collection(X.db,"posup"),sn=>{S=new Map(sn.docs.map(d=>[d.id,{id:d.id,...d.data()}]));re("sup");if(g("pom")&&g("pom").dataset.v==="sups")supList()},err));
}
export function stopPo(){un.forEach(f=>f());un=[];A=new Map();S=new Map();closeM();closeD();X=null}
// 📦 ما تحتاجه خطة الشراء في «تحليل المخزون»: مدة كل مورد من أوامره التي وصلت، وأكواده، وأصناف الأوامر المفتوحة بيوم وصولها.
// null = هذا الحساب لا يرى أوامر الشراء (أو تعذّرت قراءتها)، و"wait" = لم تصل بعد
const DONE_DAYS=14;// أمر استُلم قريباً: ما لم يدخل رصيد النظام منه بعد ما زال محسوباً
export function poPlan(){if(!X||RD.bad)return null;if(!RD.po||!RD.sup)return "wait";
 const L=all().filter(r=>r.st!=="x"),its=r=>(Array.isArray(r.it)?r.it:[]).filter(x=>x&&x.c);
 const due=r=>{const a=agg(supDone(r.sup)),m=tl(r);if(r.eta||m.port)return dstr((m.port||dms(r.eta))+((a.port==null?7:a.port)+(a.inland||0))*DAY);const e=expect(r);return e?dstr(e.t):""};
 const lines=r=>{const q=rqOf(r);return (Array.isArray(r.it)?r.it:[]).map((x,i)=>({c:x.c||"",cl:x.cl||"",z:x.z||"",q:q?N(q[i]):N(x.q)})).filter(x=>x.c&&x.q>0)};// المستلم لو سُجّل، وإلا المطلوب
 const inStore=r=>r.st==="wh"?N(r.rcv&&r.rcv.at):hasPre(r)?N(r.pre.at):0;
 return {version:RD.v,create:canEdit(),
  suppliers:[...S.values()].map(s=>{const a=agg(supDone(s.id)),codes={};L.forEach(r=>{if(r.sup===s.id)its(r).forEach(x=>{codes[x.c]=(codes[x.c]||0)+N(x.q)})});return {id:s.id,name:String(s.n||""),days:a.plan?Math.max(1,a.plan):0,n:a.n,codes}}),
  orders:L.filter(r=>isOpen(r)||Date.now()-inStore(r)<DONE_DAYS*DAY).map(r=>({id:r.id,due:inStore(r)?dstr(inStore(r)):due(r),from:dstr(r.dt||r.ts),stored:inStore(r)?dstr(inStore(r)):"",lines:lines(r)}))}}
// أمر جديد معبّأ من الخطة. supplier فارغ = مورد النظام غير مربوط بعد، فيختاره المستخدم مرة ويُربط بأول أمر يُحفظ له
export function poDraft({supplier,vendor,lines,desc,saved}){if(!canEdit())return;
 IT=lines.map(x=>({c:x.c,cl:x.cl,z:x.z,q:String(x.q),k:"",n:""}));KEEP=true;form(undefined,1);PLAN=saved||(()=>{});
 const su=g("po-su");if(supplier&&S.has(supplier))su.value=supplier;
 else if(su){const p=document.createElement("div");p.className="warn";p.innerHTML=vendor?`اسم المورد في نظام الشركة <b data-notr>${E(vendor)}</b>. اختر مقابله هنا مرة واحدة، ويُختار وحده في المرات القادمة.`:"هذه الأصناف بلا مورد في نظام الشركة، فاختر المورد.";su.parentNode.insertAdjacentElement("afterend",p)}
 g("po-ds").value=String(desc||"").slice(0,1000)}
// الرقم على التبويب: للي بيستلم = الحاويات المتجهة للمستودع، ولمسؤول المشتريات = الأوامر المتأخرة عن المعتاد
export const poCount=()=>{if(!X)return 0;const L=[...A.values()];
 if(canRcv())return L.filter(r=>r.st==="out"||r.st==="pre").length;
 if(canEdit())return L.filter(r=>isLate(r)>0).length;return 0};

// ---------- الصفحة (v330: إعادة هيكلة الواجهة، طلب محمد: «أبسط وأكثر احترافية ومريحة للعين») ----------
// القائمة: خط الرحلة (مورد ← بحر ← ميناء ← طريق ← مستودع) أرقام وتصفية معاً، وكارت قصير لكل أمر بزر واحد هو الخطوة التالية.
// باقي المعلومات والأزرار في «تفاصيل الأمر» (#pov). المراحل العشر STG كما هي، وPH تجميع للعرض فقط.
const PH=[["psup","عند المورد","🏭","#8a5a83",["new","sent","conf","prod","ready"]],["sea","في البحر","🚢","#1c4f86",["ship"]],["port","الميناء والجمارك","⚓","#8a5a00",["port","cust"]],["out","متجهة للمستودع","🚚","#6f7d45",["out"]],["pre","بانتظار التأكيد","📥","#8a5a00",["pre"]],["whm","وصلت هذا الشهر","✅","#6f7d45",["wh"]]];
const phCol=k=>{if(k==="x")return "#a498a7";const p=PH.find(x=>x[4].indexOf(k)>=0);return p?p[3]:"#8a5a83"};
const dn=n=>{n=Math.abs(Math.round(n));const r=n%100;return n===1?"يوم واحد":n===2?"يومين":r>=3&&r<=10?n+" أيام":n+" يوماً"};
const monStart=()=>{const m=new Date();m.setDate(1);m.setHours(0,0,0,0);return m.getTime()};
const isLate=r=>{if(!isOpen(r)||r.st==="pre")return 0;const e=expect(r);return e?e.late:0};
// التصفية الواحدة: «خط الرحلة» والحالة والمتأخرة كلها قيم لـ F.st
function inSt(r,k){if(k==="all")return true;if(k==="open")return isOpen(r);if(k==="late")return isLate(r)>0;
 if(k==="whm")return r.st==="wh"&&!!r.rcv&&N(r.rcv.at)>=monStart();
 const p=PH.find(x=>x[0]===k);return p?p[4].indexOf(r.st)>=0:r.st===k}
const inQ=(r,q)=>!q||[r.no,r.supn,r.desc,r.ref,r.bl,r.cnos,r.line,r.ves,r.by&&r.by.n,stOf(r.st)[1],ctyOf(r.cty)[1],Array.isArray(r.it)?r.it.map(x=>[x.c,x.cl,x.z,x.n].filter(Boolean).join(" ")).join(" "):""].join(" ").toLowerCase().indexOf(q)>=0;
// (v441) الفترة: dk = dt تاريخ الأمر / wh تاريخ الاستلام في المستودع
const inD=r=>{if(!F.df&&!F.dt)return true;const d=fltD(F.dk==="wh"?r.rcv&&r.rcv.at:r.dt||r.ts);return !!d&&(!F.df||d>=F.df)&&(!F.dt||d<=F.dt)};
const shown=L=>{const q=toEn(F.q).trim().toLowerCase();return L.filter(r=>inSt(r,F.st)&&(!F.sup||r.sup===F.sup)&&(!F.cty||r.cty===F.cty)&&inD(r)&&inQ(r,q))};
export function poView(){
 if(!X)return "";
 const L=all();
 return `<div class="pq"><div class="pq-top"><div class="pq-seg" role="tablist"><button type="button" role="tab" aria-selected="${V!=="stats"}" data-po="v" data-v="list" class="${V==="stats"?"":"on"}">📋 الأوامر</button><button type="button" role="tab" aria-selected="${V==="stats"}" data-po="v" data-v="stats" class="${V==="stats"?"on":""}">📊 مدة الوصول</button></div>
 <div class="pq-acts">${canEdit()?`<button class="pq-b pq-pri" data-po="new" type="button">➕ أمر شراء جديد</button><button class="pq-b" data-po="newxl" type="button" aria-label="أمر شراء من ملف إكسل" title="بيان الأصناف من إكسل (المقاسات أعمدة، أو كود ولون ومقاس وكمية)">📥<span class="pq-tx">من ملف إكسل</span></button>`:""}<button class="pq-b" data-po="sups" type="button" aria-label="الموردون" title="الموردون">🏭<span class="pq-tx">الموردون</span> <span>${S.size}</span></button></div></div>${V==="stats"?statsView(L):listView(L)}</div>`;
}
function listView(L){
 const cnt=k=>L.filter(r=>inSt(r,k)).length,late=cnt("late"),sups=[...S.values()].sort((a,b)=>String(a.n).localeCompare(String(b.n),"ar"));
 const ST=[["open","المفتوحة"],["wh","المستلمة"],["x","الملغاة"],["all","كل الأوامر"]],cur=ST.some(s=>s[0]===F.st)?F.st:"",nf=(F.sup?1:0)+(F.cty?1:0)+(F.df||F.dt?1:0);
 return `<div class="pq-rt" role="group" aria-label="مراحل الأوامر">${PH.map(p=>{const n=cnt(p[0]);return `<button type="button" data-po="fst" data-v="${p[0]}" aria-pressed="${F.st===p[0]}" class="${F.st===p[0]?"on ":""}${n?"pq-has":"pq-zr"}" style="--c:${p[3]}"><span class="pq-nd">${p[2]}</span><b>${n}</b><small>${p[1]}</small></button>`}).join("")}</div>
 ${late||F.st==="late"?`<button type="button" class="pq-lt ${F.st==="late"?"on":""}" data-po="fst" data-v="late" aria-pressed="${F.st==="late"}"><span>⚠️</span><span>أوامر متأخرة عن المعتاد</span><b>${late}</b><span>${F.st==="late"?"عرض كل المفتوحة":"عرضها فقط"}</span></button>`:""}
 <div class="pq-fl ${F.more?"on":""}" id="pq-fl"><input id="po-q" type="search" placeholder="بحث: رقم الأمر، المورد، الكود، البوليصة..." aria-label="بحث في أوامر الشراء" value="${E(F.q)}"><button type="button" class="pq-b pq-ftb" data-po="more" aria-expanded="${!!F.more}" aria-controls="pq-fl">🗂 <span>تصفية</span>${nf?` <span>(${nf})</span>`:""}</button>
 <div class="pq-x"><select id="po-fst" aria-label="حالة الأوامر">${cur?"":`<option value="" selected>حسب المرحلة</option>`}${ST.map(s=>`<option value="${s[0]}" ${cur===s[0]?"selected":""}>${s[1]}</option>`).join("")}</select>
 <select id="po-fs" aria-label="المورد"><option value="">كل الموردين</option>${sups.map(s=>`<option value="${E(s.id)}" ${F.sup===s.id?"selected":""}>${E(s.n)}</option>`).join("")}</select>
 <select id="po-fc" aria-label="الدولة"><option value="">كل الدول</option>${CTY.map(c=>`<option value="${c[0]}" ${F.cty===c[0]?"selected":""}>${c[1]}</option>`).join("")}</select>
 <select id="po-fdk" data-st="1" aria-label="نوع التاريخ"><option value="dt"${F.dk!=="wh"?" selected":""}>حسب تاريخ الأمر</option><option value="wh"${F.dk==="wh"?" selected":""}>حسب تاريخ الاستلام</option></select><select id="po-fdp" data-st="1" aria-label="الفترة"><option value="">كل الفترات</option>${FPRE.map(p=>`<option value="${p[0]}"${F.dp===p[0]?" selected":""}>${p[1]}</option>`).join("")}<option value="c"${F.dp==="c"?" selected":""}>فترة محددة</option></select><label class="pq-dd"><span>من</span><input type="date" id="po-fdf" data-st="1" value="${E(F.df)}"></label><label class="pq-dd"><span>إلى</span><input type="date" id="po-fdt" data-st="1" value="${E(F.dt)}"></label></div></div>
 <div id="po-list">${listHtml(L)}</div>`;
}
function listHtml(L){const R=shown(L);if(R.length)return R.map(card).join("");
 const fil=F.q||F.sup||F.cty||F.df||F.dt||F.st!=="open";
 return `<div class="po-e">🚢<br>${L.length&&fil?`لا توجد أوامر بهذه التصفية<br><button type="button" class="pq-b" data-po="clr">عرض كل المفتوحة</button>`:L.length?"لا توجد أوامر مفتوحة الآن":canEdit()?"لا توجد أوامر شراء بعد. ابدأ بـ «➕ أمر شراء جديد»":"لا توجد أوامر شراء بعد"}</div>`}
// الموعد: ما يهم الآن (المتوقع، المتأخر، أو متى وصل)
function eta(r){
 if(r.st==="wh"){const s=segs(r);return {k:r.rcv&&r.rcv.ok===false?"wn":"ok",l:"وصل المستودع",d:dstr(r.rcv&&r.rcv.at),s:(s.total!=null?"خلال "+dn(s.total):"")+(r.rcv&&r.rcv.ok===false?" · بملاحظات":"")}}
 if(r.st==="pre")return {k:"wn",l:"وصلت المستودع",d:dstr(r.pre&&r.pre.at),s:"بانتظار تأكيد الاستلام"};
 if(r.st==="x")return {k:"go",l:"أُلغي",d:r.x?dstr(r.x.at):"",s:""};
 const e=expect(r);if(e){const left=days(e.t-Date.now());return e.late?{k:"bad",l:"الموعد المعتاد",d:dstr(e.t),s:"متأخر "+dn(e.late),n:e.n}:{k:"go",l:"الوصول المتوقع",d:dstr(e.t),s:left>0?"باقٍ "+dn(left):"موعده الآن",n:e.n}}
 if(r.eta)return {k:"go",l:"وصول الميناء المتوقع",d:r.eta,s:""};
 return {k:"go",l:"الوصول المتوقع",d:"",s:"لم يُحدَّد بعد"}}
const etaHtml=e=>`<small>${e.l}</small>${e.d?`<b><bdi dir="ltr">${E(e.d)}</bdi></b>`:""}${e.s?`<em>${e.s}</em>`:""}`;
const track=r=>{const i=SI[r.st];return r.st==="x"?"":`<div class="pq-tr" role="img" aria-label="المرحلة ${i+1} من ${STG.length}">${STG.map((x,k)=>`<i class="${k<=i?"on":""}${k===i?" pq-cur":""}"></i>`).join("")}</div>`};
const stTag=k=>{const s=stOf(k);return `<span class="pq-st" style="--c:${phCol(k)}">${s[2]} <span>${s[1]}</span></span>`};
// 📎 (v263) فيه مرفقات ولا لأ (العدد من ac، والأوامر القديمة اللي عليها att بس «يوجد مرفقات» لحد ما حد يفتح مرفقاتها)
const attTx=r=>N(r.ac)?`${N(r.ac)} ${N(r.ac)===1?"مرفق":"مرفقات"}`:r.att&&r.ac==null?"يوجد مرفقات":"";
const qty=r=>Array.isArray(r.it)?r.it.reduce((s,x)=>s+N(x.q),0):0;
// الخطوة التالية الواحدة لهذا الشخص على هذا الأمر
const nextOf=r=>!isOpen(r)?"":(r.st==="out"||r.st==="pre")&&canRcv()?"rcv":r.st==="out"||r.st==="pre"?"":canEdit()?"up":"";
function card(r){
 const c=ctyOf(r.cty),e=eta(r),q=qty(r),n=nextOf(r),id=E(r.id),at=attTx(r);
 return `<article class="pq-c${r.st==="x"?" pq-dim":""}" style="--c:${phCol(r.st)}"><div class="pq-i"><div class="pq-n"><button type="button" class="pq-open" data-po="open" data-id="${id}"><bdi data-notr>${E(r.supn||"")}</bdi></button><span class="pq-cy">${E(c[1])}</span></div>
 <div class="pq-d" data-notr>${E(r.desc||"")}</div>
 <div class="pq-m"><span><bdi dir="ltr">${E(r.no||"")}</bdi></span><span>📦 ${Math.max(1,N(r.cn))} × <bdi dir="ltr">${E(r.ctype||"")}</bdi></span>${q?`<span>${q.toLocaleString("en-US")} قطعة</span>`:""}<span class="${at?"":"pq-no0"}">📎 <span>${at||"بلا مرفقات"}</span></span>${r.by&&r.by.n?`<span>👤 <span>أنشأه:</span> <bdi data-notr>${E(r.by.n)}</bdi></span>`:""}</div></div>
 <div class="pq-s">${stTag(r.st)}${track(r)}</div><div class="pq-e pq-k-${e.k}">${etaHtml(e)}</div>
 <div class="pq-a">${n==="rcv"?`<button class="pq-b pq-grn" data-po="rcv" data-id="${id}" type="button">${r.st==="pre"?"تأكيد الاستلام":"استلام مبدئي"}</button>`:n==="up"?`<button class="pq-b pq-soft" data-po="up" data-id="${id}" type="button">تحديث المرحلة</button>`:(r.st==="out"||r.st==="pre")&&canEdit()?`<span class="pq-wait">بانتظار تأكيد المستودع</span>`:""}</div></article>`;
}

// ---------- تفاصيل الأمر (نافذة واسعة #pov، وكل النماذج تفتح فوقها في #pom) ----------
let DID="",DBACK="";
function dbox(){let m=g("pov");if(!m){m=document.createElement("div");m.id="pov";m.addEventListener("click",e=>{if(e.target===m)closeD()});document.body.appendChild(m)}return m}
const povPg=on=>{try{document.documentElement.classList.toggle("pov-open",!!on)}catch(e){}};
const povSy=()=>{const m=g("pov");if(!m)return;const h=m.querySelector(".pov-hd"),t=m.querySelector(".pov-lg h3");if(h&&t)t.style.minHeight=document.documentElement.clientWidth<=1090?"":Math.max(0,h.getBoundingClientRect().bottom-t.getBoundingClientRect().top)+"px"};
const povFit=()=>{povSy();setTimeout(povSy,350);setTimeout(povSy,1500)};
function openD(id){if(!A.has(id))return;DBACK=id;DID=id;const m=dbox();m.className="on pq pq-in";m.innerHTML=dHtml(A.get(id));povPg(true);povFit();const b=m.querySelector(".pq-cls");if(b)b.focus({preventScroll:true})}
function closeD(){const m=g("pov");DID="";povPg(false);if(!m||!m.classList.contains("on"))return;m.className="";m.innerHTML="";
 const b=[...document.querySelectorAll(".pq-open")].find(x=>x.dataset.id===DBACK);if(b)b.focus({preventScroll:true});DBACK=""}
// تحديث لحظي: نفس المكان في التمرير والسجل المفتوح يبقى مفتوحاً
function paintD(){const m=g("pov");if(!DID||!m)return;const r=A.get(DID);if(!r){closeD();return}
 const b=m.querySelector(".pq-db"),y=b?b.scrollTop:0,f=document.activeElement&&m.contains(document.activeElement)?document.activeElement.dataset.po:"";
 m.className="on pq";m.innerHTML=dHtml(r);const nb=m.querySelector(".pq-db");if(nb)nb.scrollTop=y;
 if(f){const x=m.querySelector(`[data-po="${f}"]`);if(x)x.focus({preventScroll:true})}povFit()}
function dHtml(r){
 const id=E(r.id),s=stOf(r.st),i=SI[r.st],m=tl(r),e=eta(r),open=isOpen(r),c=ctyOf(r.cty),age=days(Date.now()-N(r.dt||r.ts)),nx=STG[i+1];
 const sup=S.get(r.sup),ph=sup&&sup.ph?String(sup.ph).replace(/[^\d+]/g,""):"";
 const bt=(k,l,cl)=>`<button type="button" class="pq-b ${cl||""}" data-po="${k}" data-id="${id}">${l}</button>`;
 // 1) الخطوة التالية
 let say="",btn="";const rq=rqOf(r),SL=STG.filter(x=>x[0]!=="pre"||r.st!=="wh"||hasPre(r));// (v348) الأوامر المستلمة قبل الخطوتين: بلا مرحلة «استلام مبدئي»
 if(r.st==="x")say=`<p><b>أُلغي هذا الأمر</b></p>${r.x?`<p data-notr>${E(r.x.note||"")}</p>`:""}`;
 else if(r.st==="wh"){const g2=segs(r);say=`<p><b>اكتمل الأمر ووصل المستودع</b></p>${g2.total!=null?`<p>من الأمر حتى الاستلام: ${dn(g2.total)}${g2.prep!=null?` · عند المورد ${dn(g2.prep)}`:""}${g2.sea!=null?` · في البحر ${dn(g2.sea)}`:""}${g2.port!=null?` · الميناء والجمارك ${dn(g2.port)}`:""}${g2.inland!=null?` · الطريق للمستودع ${dn(g2.inland)}`:""}</p>`:""}${r.rcv&&r.rcv.ok===false?`<p>⚠️ <span>استُلم بملاحظات</span>${r.rcv.note?`: <span data-notr>${E(r.rcv.note)}</span>`:""}</p>`:""}${rq?rqBox(r.it,rq):""}`}
 else if(r.st==="pre"){say=`${canRcv()?"<p>الخطوة التالية</p>":""}<p><b>${canRcv()?"مطابقة الكميات وتأكيد الاستلام":"بانتظار تأكيد المستودع"}</b></p>${preLine(r)}`;
  if(canRcv())btn+=bt("rcv","✅ <span>تأكيد الاستلام</span>","pq-grn");if(X.owner)btn+=bt("up","تصحيح المرحلة")}
 else if(r.st==="out"){say=`<p>الخطوة التالية</p><p><b>${canRcv()?"📥 استلام مبدئي":"بانتظار تأكيد المستودع"}</b></p>`;
  if(canRcv())btn+=bt("rcv","📥 <span>استلام مبدئي</span>","pq-grn");if(canEdit())btn+=bt("up","تحديث المرحلة")}
 else{say=canEdit()&&nx?`<p>الخطوة التالية</p><p><b>${nx[2]} ${nx[1]}</b></p>`:`<p>${s[4]}</p>`;
  if(canEdit())btn+=bt("up","⏭ تحديث المرحلة","pq-pri");if(canRcv())btn+=bt("rcv","📥 <span>استلام مبدئي</span>")}
 // 2) المراحل العشر
 const stages=r.st==="x"?"":`<section class="pq-sec"><h4>🧭 <span>المراحل</span> <small>${SL.findIndex(x=>x[0]===r.st)+1} من ${SL.length}</small></h4><ol class="pq-tl">${SL.map(x=>{const d=x[0]==="wh"&&hasPre(r)&&r.rcv?N(r.rcv.ts)||m.wh:m[x[0]],done=SI[x[0]]<i||r.st==="wh",cu=x[0]===r.st&&!done;return `<li class="${done?"pq-dn":cu?"pq-cu":"pq-fu"}" style="--c:${phCol(x[0])}"><span class="pq-dt" data-noico aria-hidden="true">${done?"✓":""}</span><span><b>${x[1]}</b></span><small>${done||cu?(d?`<bdi dir="ltr">${dstr(d)}</bdi>`:"لم تُسجَّل"):""}</small></li>`}).join("")}</ol>${e.n?`<p class="pq-mt pq-av">الموعد حسب متوسط هذا المورد · عدد الأوامر السابقة: ${e.n}</p>`:""}</section>`;
 // 3) البيانات
 const D=[],add=(l,v,ltr,w)=>{if(v)D.push(`<div${w?' class="pq-w"':""}><dt>${l}</dt><dd data-notr>${ltr?`<bdi dir="ltr">${E(v)}</bdi>`:E(v)}</dd></div>`)};
 add("البضاعة",r.desc,0,1);add("ملاحظة",r.note,0,1);add("الحاويات",Math.max(1,N(r.cn))+" × "+(r.ctype||""),1);add("تاريخ الأمر",dstr(r.dt||r.ts),1);add("أنشأه",r.by&&r.by.n);add("فاتورة المورد (PI)",r.ref,1);add("شرط التسليم",r.inc,1);add("ميناء التحميل",r.pol);add("ميناء الوصول",r.pod);add("شركة الشحن",r.line);add("اسم السفينة",r.ves);add("رقم البوليصة (B/L)",r.bl,1);add("أرقام الحاويات",r.cnos,1);add("تاريخ الإبحار (ETD)",r.etd,1);add("الوصول المتوقع للميناء (ETA)",r.eta,1);
 // 4) الأصناف
 const IL=Array.isArray(r.it)?r.it:[],sm=IL.length?itSums(IL):null,by=sm?[...sm.by]:[];
 const items=`<section class="pq-sec"><h4>📋 <span>الأصناف</span></h4>${sm?`<div class="po-sum"><div><b>${fmt(sm.tot)}</b><small>إجمالي القطع</small></div><div><b>${sm.by.size}</b><small>كود</small></div><div><b>${sm.cl}</b><small>لون</small></div><div><b>${IL.length}</b><small>سطر</small></div></div>${by.length>1?`<div class="po-bycode">${by.slice(0,12).map(([k,o])=>`<span><bdi dir="ltr" data-notr>${E(k)}</bdi> <b>${fmt(o.q)}</b></span>`).join("")}${by.length>12?`<span>+${by.length-12}</span>`:""}</div>`:""}<div class="pq-row">${bt("items","📋 عرض الأصناف")}${bt("xlsx","📥 تصدير إكسل (مع UPC)")}${bt("txt","📄 ملف نصي TXT")}${rqDf(r)?bt("txtr","📄 TXT بالكمية المستلمة"):""}</div>`:`<p class="pq-mt">لم تُكتب أصناف في هذا الأمر.</p>${open&&canEdit()?`<div class="pq-row">${bt("edit2","➕ إضافة أصناف")}</div>`:""}`}</section>`;
 // 5) المرفقات + السجل
 const at=attTx(r),add9=(open&&(canEdit()||canRcv()))||X.owner;
 const H=(Array.isArray(r.h)?r.h:[]).slice().sort((a,b)=>N(a.at)-N(b.at)||N(a.ts)-N(b.ts));
 const li=(ic,l,t2,nm,nt)=>`<li><span>${ic}</span><div><b>${l}</b> · <bdi dir="ltr">${dstr(t2)}</bdi><br><small><bdi data-notr>${E(nm||"")}</bdi>${nt?` · <span data-notr>${E(nt)}</span>`:""}</small></div></li>`;
 const hist=H.map(x=>{const t=stOf(x.s);return li(t[2],t[1],x.at,x.n,x.note)}).join("")+(hasPre(r)?li("📥","استلام مبدئي",r.pre.at,r.pre.n,r.pre.note):"")+(r.rcv?hasPre(r)?li("✅","تأكيد الاستلام",N(r.rcv.ts)||r.rcv.at,r.rcv.n,r.rcv.note):li("✅","استُلم في المستودع",r.rcv.at,r.rcv.n,r.rcv.note):"")+(r.st==="x"&&r.x?li("❌","ملغى",r.x.at,r.x.n,r.x.note):"");
 const hn=H.length+(hasPre(r)?1:0)+(r.rcv?1:0)+(r.st==="x"&&r.x?1:0);
 const side=`<aside class="pov-lg"><h3>سجل الأمر <small>عدد الحركات: ${hn}</small></h3><div class="pov-at"><h4>📎 مرفقات الأمر</h4><p class="pq-mt">${at||"لا توجد مرفقات بعد."}</p><div class="pq-row">${bt("att",add9?at?"عرض أو إضافة":"➕ إضافة مرفقات":"عرض المرفقات")}</div></div><h4 class="pov-ah">حركات الأمر</h4>${hist?`<ul class="pq-lg">${hist}</ul>`:`<p class="pq-mt">لا حركات بعد.</p>`}</aside>`;
 const ed=(open&&canEdit()?bt("edit","✏️ تعديل")+(r.st==="pre"&&!X.owner?"":bt("cx","إلغاء الأمر","pq-dng")):"")+(r.st==="x"&&canEdit()?bt("copy","📄 استنساخ الأمر"):"")+(X.owner?bt("del","🗑 حذف","pq-dng"):"");
 const dSec=`<section class="pq-sec"><h4>🚢 <span>البيانات والشحن</span></h4><dl class="pq-dl">${D.join("")}</dl></section>`;
 return `<div class="pq-dk" role="dialog" aria-modal="true" aria-label="تفاصيل أمر الشراء"><header class="pq-dh"><button type="button" class="pq-b pq-cls" data-po="closeD">→ رجوع</button>
 <div class="pq-tt pov-cr"><small>أوامر الشراء</small><b><bdi dir="ltr" data-notr>${E(r.no||"")}</bdi></b></div>${ph?`<a class="pq-b" href="tel:${E(ph)}" aria-label="اتصال بالمورد" title="اتصال بالمورد">📞<span class="pq-tx">المورد</span></a><a class="pq-b" href="https://wa.me/${E(ph.replace(/^\+/,""))}" target="_blank" rel="noopener" aria-label="واتساب" title="واتساب">💬<span class="pq-tx">واتساب</span></a>`:""}</header>
 <div class="pq-db"><div class="pov-w"><section class="pov-sh"><div class="pov-hd"><i aria-hidden="true">🚢</i><div><b><bdi data-notr>${E(r.supn||"")}</bdi></b><small><span>أمر شراء</span> · <span>${E(c[1])}</span></small></div><div class="pov-no"><small>رقم الأمر</small><bdi dir="ltr" data-notr>${E(r.no||"")}</bdi></div></div><div class="pov-b"><section class="pq-nx" style="--c:${phCol(r.st)}"><div class="pq-nt">${stTag(r.st)}${say}${track(r)}</div>${btn?`<div class="pq-nb">${btn}</div>`:""}</section>
 <div class="pq-fx"><div class="pq-k-${e.k}">${etaHtml(e)}</div><div><small>عمر الأمر</small><b>${open?(age<1?"اليوم":dn(age)):"—"}</b></div><div><small>الكمية</small><b>${sm?`${fmt(sm.tot)} قطعة`:"—"}</b></div><div><small>قيمة الأمر</small><b>${N(r.val)?`<bdi dir="ltr">${N(r.val).toLocaleString("en-US")} ${E(r.cur||"")}</bdi>`:"—"}</b></div></div>
 <div class="pq-2">${stages?`<div>${stages}</div>`:""}<div>${items}${dSec}</div></div>
 ${ed?`<div class="pq-ed">${ed}</div>`:""}</div></section>${side}</div></div></div>`;
}

// ---------- التحليل: كل مورد بيوصل في قد إيه ----------
function statsView(L){
 const done=L.filter(r=>r.st==="wh");
 if(!done.length)return `<div class="po-e">📊<br>لا توجد حاويات وصلت المستودع بعد.<br>بعد أول استلام ستظهر هنا مدة الوصول لكل مورد وكل دولة، وكم يوماً قبل احتياجكم يجب أن تطلبوا.</div>`;
 const bySup=new Map();done.forEach(r=>{const k=r.sup||r.supn;if(!bySup.has(k))bySup.set(k,[]);bySup.get(k).push(r)});
 const sups=[...bySup.entries()].map(([k,rs])=>({k,n:(S.get(k)||{}).n||rs[0].supn,cty:(S.get(k)||{}).cty||rs[0].cty,a:agg(rs)})).sort((a,b)=>(a.a.avg||0)-(b.a.avg||0));
 const ctys=CTY.map(c=>({c,a:agg(done.filter(r=>(r.cty||"ot")===c[0]))})).filter(x=>x.a.n);
 const COL={prep:"#8a5a83",sea:"#1c4f86",port:"#b8720f",inland:"#6f7d45"};
 const bar=a=>{const t=(a.prep||0)+(a.sea||0)+(a.port||0)+(a.inland||0);if(!t)return "";return `<div class="po-bar" title="عند المورد ${dd(a.prep)} · في البحر ${dd(a.sea)} · الميناء والجمارك ${dd(a.port)} · الطريق للمستودع ${dd(a.inland)}">${["prep","sea","port","inland"].map(k=>a[k]?`<i style="width:${(a[k]/t*100).toFixed(1)}%;background:${COL[k]}"></i>`:"").join("")}</div>`};
 const lg=`<div class="po-lg"><span><i style="background:${COL.prep}"></i>عند المورد حتى الشحن</span><span><i style="background:${COL.sea}"></i>في البحر</span><span><i style="background:${COL.port}"></i>الميناء والجمارك</span><span><i style="background:${COL.inland}"></i>الطريق للمستودع</span></div>`;
 const recent=done.slice().sort((a,b)=>N(b.rcv&&b.rcv.at)-N(a.rcv&&a.rcv.at)).slice(0,40);
 return `<div class="pq-sg">${sups.map(x=>`<article class="pq-sc"><div class="pq-sh"><div><b><bdi data-notr>${E(x.n)}</bdi></b><small>${ctyOf(x.cty)[1]} · الأوامر: ${x.a.n} · الحاويات: ${x.a.cn}</small></div><div class="pq-pl"><small>اطلب قبل</small><b>${x.a.plan==null?"—":dn(x.a.plan)}</b></div></div>${bar(x.a)}<dl class="pq-dl"><div><dt>المتوسط</dt><dd>${dd(x.a.avg)}</dd></div><div><dt>الأسرع</dt><dd>${dd(x.a.min)}</dd></div><div><dt>الأبطأ</dt><dd>${dd(x.a.max)}</dd></div><div class="pq-w"><dt>تأخير عن موعد الميناء</dt><dd>${x.a.late==null?"—":x.a.late>0.5?`⚠️ ${dd(x.a.late)}`:"في الموعد"}</dd></div></dl></article>`).join("")}</div>
 <div class="po-s"><p class="hint" style="margin:0">من تاريخ أمر الشراء حتى الاستلام في المستودع. «اطلب قبل» = كم يوماً قبل احتياجكم يجب أن يخرج الأمر لهذا المورد (المتوسط مع هامش أمان نحو أطول مرة).</p>${lg}</div>
 <div class="po-s"><h3>🌍 حسب الدولة</h3><div class="po-tw"><table class="po-t"><thead><tr><th>الدولة</th><th>الأوامر</th><th>الحاويات</th><th>المتوسط</th><th>الأسرع</th><th>الأبطأ</th><th>عند المورد</th><th>في البحر</th><th>الميناء والجمارك</th><th>اطلب قبل</th></tr></thead><tbody>
 ${ctys.map(x=>`<tr><td><b>${x.c[1]}</b></td><td class="n">${x.a.n}</td><td class="n">${x.a.cn}</td><td class="n"><b>${dd(x.a.avg)}</b></td><td class="n">${dd(x.a.min)}</td><td class="n">${dd(x.a.max)}</td><td class="n">${dd(x.a.prep)}</td><td class="n">${dd(x.a.sea)}</td><td class="n">${dd(x.a.port)}</td><td><span class="pl">${dd(x.a.plan)}</span></td></tr>`).join("")}
 </tbody></table></div></div>
 <div class="po-s"><h3>📦 كل أمر وصل: كم استغرق</h3><p class="hint">أحدث الأوامر المستلمة (${recent.length}) <button class="bt s" data-po="csv" type="button">⬇️ إكسل</button></p>
 <div class="po-tw"><table class="po-t"><thead><tr><th>رقم الأمر</th><th>المورد</th><th>الحاويات</th><th>تاريخ الأمر</th><th>تاريخ الاستلام</th><th>الإجمالي</th><th>عند المورد</th><th>في البحر</th><th>الميناء والجمارك</th><th>الطريق للمستودع</th></tr></thead><tbody>
 ${recent.map(r=>{const s=segs(r);return `<tr><td><bdi dir="ltr">${E(r.no)}</bdi></td><td><bdi data-notr>${E(r.supn)}</bdi></td><td class="n">${Math.max(1,N(r.cn))} × ${E(r.ctype||"")}</td><td class="n"><bdi dir="ltr">${dstr(r.dt||r.ts)}</bdi></td><td class="n"><bdi dir="ltr">${dstr(r.rcv&&r.rcv.at)}</bdi></td><td class="n"><b>${dd(s.total)}</b></td><td class="n">${dd(s.prep)}</td><td class="n">${dd(s.sea)}</td><td class="n">${dd(s.port)}</td><td class="n">${dd(s.inland)}</td></tr>`}).join("")}
 </tbody></table></div></div>`;
}
function csv(){
 const rows=[["رقم الأمر","المورد","الدولة","عدد الحاويات","النوع","تاريخ الأمر","تاريخ الشحن","وصول الميناء","تاريخ الاستلام","الإجمالي (يوم)","عند المورد","في البحر","الميناء والجمارك","الطريق","البوليصة","أرقام الحاويات"]];
 all().filter(r=>r.st==="wh").forEach(r=>{const m=tl(r),s=segs(r),R=x=>x==null?"":Math.round(x);
  rows.push([r.no,r.supn,ctyOf(r.cty)[1],Math.max(1,N(r.cn)),r.ctype||"",dstr(r.dt||r.ts),dstr(m.ship),dstr(m.port),dstr(m.wh),R(s.total),R(s.prep),R(s.sea),R(s.port),R(s.inland),r.bl||"",r.cnos||""])});
 // خانة بتبدأ بـ = + - @ ممكن إكسل يشغّلها كمعادلة: بنحط قبلها ' (اسم مورد أو بوليصة مكتوبة بإيد حد)
 const q=v=>{let s=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
 const b=new Blob(["﻿"+rows.map(r=>r.map(q).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");
 a.href=URL.createObjectURL(b);a.download=`أوامر-الشراء-${today()}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}

// ---------- النوافذ ----------
function box(){let m=g("pom");if(!m){m=document.createElement("div");m.id="pom";m.addEventListener("click",e=>{if(e.target===m)closeM()});document.body.appendChild(m)}return m}
function openM(html,v){const m=box();m.innerHTML=`<div class="mk">${html}</div>`;m.dataset.v=v||"";m.className="on"}
function closeM(){const m=g("pom");if(m){m.className="";m.innerHTML="";m.dataset.v=""}PK=null;RQ=null;RQI="";busy=false;PDRAFT=null;PLAN=null;clearTimeout(OPT)}
let PLAN=null,OPT=0;// PLAN = النموذج مفتوح من خطة الشراء: بعد الحفظ تُبلَّغ الخطة ويُفتح الأمر نفسه
let PDRAFT=null;// 🛟 (v238) رقم أمر الشراء الجديد ثابت طول ما النموذج مفتوح (الضغط تاني بعد رد متأخر مابيعملش أمر تاني)
const err=async e=>{const w=await failReason(e);X.toast(w==="denied"?"غير مسموح. ربما القواعد (Rules) لم تُحدَّث بعد أو تغيّرت الحالة":FAIL_MSG[w],"er")};
const btnBusy=(sel,t)=>{const b=document.querySelector(sel);if(b){b.disabled=!!t;if(t){b.dataset.t=b.dataset.t||b.textContent;b.textContent=t}else if(b.dataset.t)b.textContent=b.dataset.t}};

// أمر شراء جديد / تعديل (v330: ثلاث خطوات قصيرة. كل الخانات موجودة من البداية ومخفية بالخطوة، فالقراءة والحفظ كما كانا)
let FST=1,FID="";
function goStep(n){const m=g("pom");if(!m||m.dataset.v!=="form")return;FST=n;
 m.querySelectorAll("[data-fs]").forEach(x=>{x.hidden=+x.dataset.fs!==n});
 m.querySelectorAll(".pq-wz button").forEach(b=>{const k=+b.dataset.n;b.className=k===n?"on":k<n?"pq-ok1":"";if(k===n)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")});
 const q=k=>m.querySelector(`[data-po="${k}"]`),pv=q("fprev"),nx=q("fnext"),sv=q("save");
 if(pv)pv.hidden=n===1;if(nx)nx.hidden=n===3;if(sv)sv.hidden=!FID&&n!==3;
 if(n===2){ITO=true;itRender()}
 if(n===3){const rv=g("po-rv"),L=IT.filter(x=>!itEmpty(x)),sp=S.get(g("po-su").value);if(rv)rv.innerHTML=`🏭 <bdi data-notr>${E(sp?sp.n:"—")}</bdi> · 📦 ${itCn()} × <bdi dir="ltr">${E(g("po-ct").value)}</bdi>${L.length?` · 📋 ${L.length} صنف · ${L.reduce((s,x)=>s+Math.round(N(toEn(x.q).replace(/,/g,""))),0).toLocaleString("en-US")} قطعة`:""}`}
 m.scrollTop=0}
// الخطوة الأولى كاملة؟ (نفس شروط الحفظ)
function step1Ok(){if(!S.get(g("po-su").value)){goStep(1);X.toast("اختر المورد");g("po-su").focus();return false}
 const dt=dms(g("po-dt").value);if(!dt||dt>Date.now()+DAY){goStep(1);X.toast("اكتب تاريخ أمر الشراء");g("po-dt").focus();return false}
 const cn=Math.round(N(toEn(g("po-cn").value)));if(cn<1||cn>50){goStep(1);X.toast("عدد الحاويات من 1 إلى 50");g("po-cn").focus();return false}
 return true}
function form(id,step){
 const r=id?A.get(id):null;if(id&&!r)return;
 const sups=[...S.values()].sort((a,b)=>String(a.n).localeCompare(String(b.n),"ar"));
 const o=r||{dt:Date.now(),cn:1,ctype:"40HC",cur:"USD",pod:"الدمام"};FID=id||"";
 if(!KEEP){IT=(r&&Array.isArray(r.it)?r.it:[]).map(x=>({c:x.c||"",cl:x.cl||"",z:x.z||"",q:String(x.q||""),k:x.k?String(x.k):"",n:x.n||""}));ITO=false}KEEP=false;
 openM(`<h3>${r?`✏️ <span>تعديل أمر الشراء</span>`:`➕ <span>أمر شراء جديد</span>`}</h3>
 <div class="pq-wz">${[["المورد والبضاعة","من نشتري وماذا"],["الأصناف","اختياري"],["الشحن والقيمة","اختياري"]].map((x,k)=>`<button type="button" data-po="fstep" data-n="${k+1}"><i>${k+1}</i><span>${x[0]}<small>${x[1]}</small></span></button>`).join("")}</div>
 <div data-fs="1">
 <label for="po-su">المورد *</label><div style="display:flex;gap:8px"><select id="po-su" style="flex:1"><option value="">اختر المورد</option>${sups.map(s=>`<option value="${E(s.id)}" ${o.sup===s.id?"selected":""}>${E(s.n)} (${ctyOf(s.cty)[1]})</option>`).join("")}</select><button type="button" class="pq-b" data-po="supnew">➕ مورد</button></div>
 ${sups.length?"":`<div class="warn">أضف المورد أولاً من زر «مورد» بجانب القائمة (الاسم والدولة ورقم الجوال).</div>`}
 <label for="po-ds">وصف البضاعة * (يُكتب تلقائياً إن أضفت أصنافاً وتركته فارغاً)</label><textarea id="po-ds" maxlength="1000" placeholder="مثلاً: أحذية رجالية شتوية، 4,800 زوج">${E(o.desc||"")}</textarea>
 <div class="row"><div><label for="po-cn">عدد الحاويات *</label><input id="po-cn" inputmode="numeric" value="${E(o.cn||1)}"></div>
 <div><label for="po-ct">نوع الحاوية</label><select id="po-ct">${CTYPE.map(([k,l])=>`<option value="${k}" ${o.ctype===k?"selected":""}>${l}</option>`).join("")}</select></div></div>
 <div class="row"><div><label for="po-dt">تاريخ أمر الشراء *</label><input id="po-dt" type="date" value="${E(dstr(o.dt||o.ts))}" max="${today()}"></div>
 <div><label for="po-ref">رقم فاتورة المورد (PI)</label><input id="po-ref" maxlength="60" dir="ltr" value="${E(o.ref||"")}"></div></div></div>
 <div data-fs="2" hidden>${r&&r.st==="pre"&&Array.isArray(r.it)&&r.it.length?`<div class="warn">الحاوية في مرحلة الاستلام المبدئي: الأصناف لا تُعدَّل، وأي فرق في الكميات يُكتب عند تأكيد الاستلام.</div><fieldset disabled style="border:0;padding:0;margin:0;min-width:0">`:`<fieldset style="border:0;padding:0;margin:0;min-width:0">`}
 <div class="pq-wys"><button type="button" class="pq-hot" data-po="itfile">📥 من ملف إكسل</button><button type="button" data-po="itpaste">📋 لصق من إكسل</button><button type="button" data-po="itclr">مسح الأصناف</button></div><input type="file" id="po-itf" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" hidden>
 <div class="it-p" id="po-itpw" hidden><label for="po-itp">انسخ البيان من إكسل كما هو من صف العناوين (المقاسات أعمدة، أو سطر لكل مقاس فيه عمودا «المقاس» و«الكمية») والصقه هنا، أو سطراً لكل صنف: الكود، اللون، المقاس، الكمية، رقم الحاوية (اختياري)</label><textarea id="po-itp" placeholder="A1023&#9;أسود&#9;42&#9;120&#9;1"></textarea><button type="button" data-po="itparse">إضافة الأسطر</button></div>
 <div class="it"><small id="po-itt" style="color:var(--mut);font-size:14px"></small>
 <div class="it-bx" id="po-itbx"><div class="it-tw"><table class="it-tb"><thead><tr><th>#</th><th>الكود</th><th>اللون</th><th>المقاس</th><th>الكمية</th><th class="it-kh">الحاوية</th><th>ملاحظات</th><th></th></tr></thead><tbody id="po-itb"></tbody></table><datalist id="po-dk"></datalist><datalist id="po-dc"></datalist><datalist id="po-dz"></datalist></div>
 <div class="it-h"><button type="button" data-po="itadd">＋ سطر</button></div></div></div></fieldset></div>
 <div data-fs="3" hidden><div class="pq-rv" id="po-rv"></div>
 <div class="row"><div><label for="po-val">قيمة الأمر (اختياري)</label><input id="po-val" inputmode="decimal" dir="ltr" value="${N(o.val)?E(o.val):""}"></div>
 <div><label for="po-cur">العملة</label><select id="po-cur">${CUR.map(c=>`<option ${o.cur===c?"selected":""}>${c}</option>`).join("")}</select></div></div>
 <div class="row"><div><label for="po-inc">شرط التسليم (Incoterm)</label><select id="po-inc"><option value="">—</option>${INC.map(c=>`<option ${o.inc===c?"selected":""}>${c}</option>`).join("")}</select></div>
 <div><label for="po-pod">ميناء الوصول</label><select id="po-pod">${PODS.map(p=>`<option ${o.pod===p?"selected":""}>${E(p)}</option>`).join("")}</select></div></div>
 <label for="po-pol">ميناء التحميل (اختياري)</label><input id="po-pol" maxlength="60" placeholder="مثلاً: إسطنبول، نينغبو، فالنسيا، جنوة" value="${E(o.pol||"")}">
 ${r?`<div class="sub"><label>بيانات الشحن</label><div class="row"><div><label for="po-line">شركة الشحن</label><input id="po-line" maxlength="60" value="${E(o.line||"")}"></div><div><label for="po-ves">اسم السفينة</label><input id="po-ves" maxlength="60" value="${E(o.ves||"")}"></div></div>
 <div class="row"><div><label for="po-bl">رقم البوليصة (B/L)</label><input id="po-bl" maxlength="60" dir="ltr" value="${E(o.bl||"")}"></div><div><label for="po-cnos">أرقام الحاويات</label><input id="po-cnos" maxlength="200" dir="ltr" value="${E(o.cnos||"")}"></div></div>
 <div class="row"><div><label for="po-etd">تاريخ الإبحار (ETD)</label><input id="po-etd" type="date" value="${E(o.etd||"")}"></div><div><label for="po-eta">الوصول المتوقع للميناء (ETA)</label><input id="po-eta" type="date" value="${E(o.eta||"")}"></div></div></div>`:""}
 <label for="po-nt">ملاحظة (اختياري)</label><textarea id="po-nt" maxlength="500">${E(o.note||"")}</textarea>
 ${r?"":`<label>مرفقات: فاتورة المورد أو صور (اختياري)</label><div id="po-mp"></div>`}</div>
 <div class="pq-ft"><button class="pq-b" data-po="close" type="button">إلغاء</button><span class="pq-sp"></span><button class="pq-b" data-po="fprev" type="button">السابق</button><button class="pq-b ${r?"":"pq-pri"}" data-po="fnext" type="button">التالي</button><button class="pq-b ${r?"pq-pri":"pq-grn"}" data-po="save" ${r?`data-id="${E(r.id)}"`:""} type="button">${r?"حفظ التعديل":"إنشاء أمر الشراء"}</button></div>`,"form");
 if(!r)PK=multiPick(g("po-mp"),{w:1600,cap:280000,max:9,fmax:PO_FILE_MAX,toast:X.toast});
 itRender();goStep(step||1);
}
/* 📄 (v569) استنساخ أمر ملغي: نموذج «أمر شراء جديد» معبّأ بمورد الأمر الملغي وأصنافه وبياناته (بلا بيانات الشحن ولا المرفقات)، ورقمه جديد */
function poCopy(id){const r=A.get(id);if(!r||r.st!=="x"||!canEdit())return;
 IT=(Array.isArray(r.it)?r.it:[]).map(x=>({c:x.c||"",cl:x.cl||"",z:x.z||"",q:String(x.q||""),k:x.k?String(x.k):"",n:x.n||""}));KEEP=true;form(undefined,1);
 const set=(i,v)=>{const e=g(i);if(e&&v!=null&&v!=="")e.value=String(v)};
 if(r.sup&&S.has(r.sup))set("po-su",r.sup);set("po-ds",r.desc);set("po-cn",r.cn);set("po-ct",r.ctype);set("po-ref",r.ref);
 if(N(r.val))set("po-val",r.val);set("po-cur",r.cur);set("po-inc",r.inc);set("po-pod",r.pod);set("po-pol",r.pol);
 set("po-nt",[("نسخة من الأمر الملغي "+(r.no||"")),String(r.note||"").replace(/^نسخة من (?:السند|الطلب|الأمر) الملغي \S+(?: · )?/,"")].filter(Boolean).join(" · ").slice(0,500))}
function readForm(){
 if(!step1Ok())return null;
 const sid=g("po-su").value,s=S.get(sid),dt=dms(g("po-dt").value),cn=Math.round(N(toEn(g("po-cn").value)));
 const its=itRead(cn);if(its===false){goStep(2);return null}
 let desc=g("po-ds").value.trim().slice(0,1000);
 if(!desc&&its.length)desc=`${its.length} صنف · إجمالي ${its.reduce((s,x)=>s+x.q,0).toLocaleString("en-US")} قطعة`;
 if(!desc){goStep(1);X.toast("اكتب البضاعة أو أضف أصنافاً");g("po-ds").focus();return null}
 const val=Math.round(N(toEn(g("po-val").value).replace(/,/g,""))*100)/100;
 const d={sup:sid,supn:String(s.n).slice(0,80),cty:CTY.some(c=>c[0]===s.cty)?s.cty:"ot",dt,desc,cn,ctype:g("po-ct").value,cur:g("po-cur").value,pod:g("po-pod").value};
 const opt=(k,id,mx)=>{const el=g(id);if(!el)return;const v=el.value.trim().slice(0,mx);if(v)d[k]=v;else d[k]=null};
 opt("ref","po-ref",60);opt("pol","po-pol",60);opt("note","po-nt",500);opt("inc","po-inc",10);
 opt("line","po-line",60);opt("ves","po-ves",60);opt("bl","po-bl",60);opt("cnos","po-cnos",200);opt("etd","po-etd",10);opt("eta","po-eta",10);
 if(val>0)d.val=val;else d.val=null;
 d.it=its.length?its:null;
 return d;
}
const openSoon=(id,n)=>{if(!X)return;if(A.has(id))openD(id);else if(n<20)setTimeout(()=>openSoon(id,n+1),200)};// الأمر يصل القائمة بعد الحفظ بلحظة
// 🐺 رأي ذيب تحت جدول الأصناف: سطر لكل كود بمجموع مقاساته. لمن يرى المخزون فقط (X.opinions ترجع null لغيره)، وقبل أن تبدأ البضاعة رحلتها
const opLater=()=>{clearTimeout(OPT);OPT=setTimeout(opBox,250)};
const OPN={bad:0,warn:1,new:2,good:3};
function opBox(){const bx=g("po-itbx"),r=FID?A.get(FID):null;if(!X||!bx||!X.opinions||(r&&SI[r.st]>SI.conf))return;
 const M=new Map();IT.forEach(x=>{const c=String(x.c||"").trim().toUpperCase(),q=Math.round(N(toEn(x.q).replace(/,/g,"")));if(c&&q>0)M.set(c,(M.get(c)||0)+q)});
 let b=g("po-op");if(!b){b=document.createElement("div");b.id="po-op";b.className="po-op";b.setAttribute("aria-live","polite");bx.insertAdjacentElement("afterend",b)}
 const R=M.size?X.opinions({lines:[...M].map(([c,q])=>({c,q})),supplier:g("po-su").value,except:FID}):null;
 if(!R){b.hidden=true;return}
 b.hidden=false;if(R.wait){b.innerHTML='<header><img src="theeb/theeb-05-found.webp" alt=""><b>يقرأ ذيب المخزون والمبيعات…</b></header>';OPT=setTimeout(opBox,900);return}
 const L=R.list.slice().sort((a,z)=>OPN[a.tone]-OPN[z.tone]||z.qty-a.qty),no=L.filter(x=>x.tone==="bad").length,wn=L.filter(x=>x.tone==="warn").length;
 const hd=no?no===1?"راجع صنفاً واحداً قبل أن تطلب":no===2?"راجع صنفين قبل أن تطلب":"راجع "+no+(no<=10?" أصناف":" صنفاً")+" قبل أن تطلب":wn?"انتبه للكميات المعلّمة بالأصفر":L.every(x=>x.tone==="new")?"أصناف جديدة لا بيع سابق لها":"الكميات مناسبة";
 b.innerHTML=`<header><img src="theeb/theeb-${no?"09-point":"05-found"}.webp" alt=""><b>${hd}</b></header>`+L.map(x=>`<div class="po-op1 ${x.tone}"><div><b data-notr>${E(x.code)} ${E(x.name)}</b><small>${E(x.facts)}</small></div><div><span>تطلب ${x.qty.toLocaleString("en-US")}</span></div><div><em>${E(x.head)}</em><small>${E(x.text)}</small></div></div>`).join("")}
const clean=d=>{const o={};Object.keys(d).forEach(k=>{if(d[k]!=null&&d[k]!=="")o[k]=d[k]});return o};
async function save(id){
 if(busy)return;if(PK&&PK.busy()){X.toast("انتظر حتى تنتهي الصور والملفات");return}
 const d=readForm();if(!d)return;
 busy=true;btnBusy('[data-po="save"]',"⏳ جاري الحفظ...");
 try{
  if(id){let r=A.get(id);if(!r)throw new Error("gone");
   // 🛟 (v238) نقرا الأمر من القاعدة قبل الحفظ: النسخة اللي في الصفحة ممكن تكون أقدم من تحديث مرحلة عمله حد تاني، فالحفظ كان بيرجّعه
   try{const f=await withTimeout(getDoc(doc(X.db,"po",id)),10000);if(f.exists())r=Object.assign({id},f.data())}catch(x){}
   // التعديل: من غير ما نلمس المرحلة والسجل. الحقول اللي اتمسحت بتتشال
   const patch={upd:Date.now()};Object.keys(d).forEach(k=>{patch[k]=d[k]==null?null:d[k]});
   const nx={...r,...patch};delete nx.id;if(r.st==="pre"&&Array.isArray(r.it)&&r.it.length)nx.it=r.it;Object.keys(nx).forEach(k=>{if(nx[k]==null)delete nx[k]});
   await withTimeout(setDoc(doc(X.db,"po",id),nx),15000);busy=false;X.toast("✅ حُفظ التعديل");closeM();return}
  const ts=Date.now(),t=new Date(ts),p=n=>String(n).padStart(2,"0");
  if(!PDRAFT)PDRAFT=doc(collection(X.db,"po")).id;
  const ref=doc(X.db,"po",PDRAFT);
  const IMS=PK?PK.imgs():[],PDFS=PK?PK.files():[],ATT=IMS.concat(PDFS);
  const o=clean({...d,no:`PO-${String(t.getFullYear()).slice(2)}${p(t.getMonth()+1)}${p(t.getDate())}-${p(t.getHours())}${p(t.getMinutes())}`,st:"new",ts,by:who(),
   h:[{s:"new",at:d.dt,ts,...who()}]});
  if(ATT.length)o.att=1;
  await withTimeout(setDoc(ref,o),20000);
  let bad=0;if(ATT.length){btnBusy('[data-po="save"]',`⏳ رفع المرفقات (${ATT.length})...`);bad=await saveExtras(X.db,"poatt",ref.id,ATT,2);await setAc(ref.id,ATT.length-bad)}
  busy=false;PDRAFT=null;if(X.ping)X.ping([ref.id]);
  X.toast(bad?`أُنشئ الأمر، لكن تعذّر رفع ${bad} من المرفقات`:"✅ أُنشئ أمر الشراء "+o.no,bad?"er":undefined);const pl=PLAN;closeM();if(pl){pl();openSoon(ref.id,0)}
 }catch(e){
  if(!id&&PDRAFT){try{const s=await withTimeout(getDoc(doc(X.db,"po",PDRAFT)),8000);if(s.exists()){const pid=PDRAFT;busy=false;PDRAFT=null;if(X.ping)X.ping([pid]);X.toast("✅ أُنشئ أمر الشراء "+(s.data().no||"")+" (الاتصال كان بطيئاً). إذا نقصت المرفقات فأضفها من الأمر");const pl=PLAN;closeM();if(pl){pl();openSoon(pid,0)}return}}catch(x){}}
  busy=false;btnBusy('[data-po="save"]',"");err(e)}
}
// تحديث المرحلة (مسؤول المشتريات): المرحلة + تاريخ حصولها الفعلي + ملاحظة، ولو "تم الشحن" بيانات الشحن
let UPS="";
function upForm(id){const r=A.get(id);if(!r)return;const cur=SI[r.st];
 const nx=STG.find((x,k)=>k>cur&&x[0]!=="wh"&&x[0]!=="pre");UPS=nx?nx[0]:"";
 const m=tl(r),last=Math.max(...Object.values(m).filter(Boolean));
 openM(`<h3>⏭ <span>تحديث المرحلة</span></h3><p style="margin:0 0 10px;color:var(--mut)"><bdi data-notr>${E(r.supn)}</bdi> · <bdi dir="ltr">${E(r.no)}</bdi></p>
 <div class="pq-now"><span>الآن</span>${stTag(r.st)}<span>←</span><span id="po-to"></span></div>
 <p id="po-sd" style="margin:8px 0 0;color:var(--mut);font-size:14px"></p>
 <details class="pq-ot" ${nx?"":"open"}><summary>اختيار مرحلة أخرى</summary><div class="chs" id="po-stg">${STG.filter(x=>x[0]!=="wh"&&x[0]!=="pre"&&x[0]!==r.st).map(x=>`<button type="button" data-s="${x[0]}" class="${x[0]===UPS?"on":""} ${SI[x[0]]<cur?"pa":""}">${x[2]} ${x[1]}</button>`).join("")}</div></details>
 <div class="warn" id="po-bk" hidden>⚠️ اخترت مرحلة سابقة. استخدمها فقط لتصحيح خطأ.</div><div id="po-sh"></div>
 <label for="po-at">متى حدثت؟ *</label><input id="po-at" type="date" value="${today()}" max="${today()}">
 <label for="po-un">ملاحظة (اختياري)</label><input id="po-un" maxlength="200" placeholder="مثلاً: المورد أرسل صورة البوليصة على الواتساب">
 <p style="margin:12px 0 0;color:var(--mut);font-size:13px">آخر تاريخ مسجّل: <bdi dir="ltr">${dstr(last)}</bdi>. «استلام مبدئي» و«تأكيد الاستلام» يسجّلهما المسؤولون عن الاستلام فقط.</p>
 <div class="pq-ft"><button class="pq-b" data-po="close" type="button">رجوع</button><span class="pq-sp"></span><button class="pq-b pq-pri" data-po="upsave" data-id="${E(id)}" type="button">حفظ المرحلة</button></div>`,"up");
 const paint=()=>{g("po-to").innerHTML=UPS?stTag(UPS):"—";g("po-stg").querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.s===UPS));g("po-bk").hidden=!(SI[UPS]<cur);g("po-sd").textContent=UPS?stOf(UPS)[4]||"":"";
  // بيانات الشحن بتظهر لما المرحلة "تم الشحن" ولسه مش مكتوبة
  g("po-sh").innerHTML=UPS==="ship"?`<div class="sub"><label>بيانات الشحن (اختياري، تُستكمل لاحقاً من «تعديل»)</label><div class="row"><div><label>شركة الشحن</label><input id="po-line" maxlength="60" value="${E(r.line||"")}"></div><div><label>رقم البوليصة (B/L)</label><input id="po-bl" maxlength="60" dir="ltr" value="${E(r.bl||"")}"></div></div>
   <label>أرقام الحاويات</label><input id="po-cnos" maxlength="200" dir="ltr" value="${E(r.cnos||"")}"><label>الوصول المتوقع للميناء (ETA)</label><input id="po-eta" type="date" value="${E(r.eta||"")}"></div>`:UPS==="conf"?`<label>رقم فاتورة المورد (PI)</label><input id="po-ref" maxlength="60" dir="ltr" value="${E(r.ref||"")}">`:""};
 g("po-stg").onclick=e=>{const b=e.target.closest("[data-s]");if(!b)return;UPS=b.dataset.s;paint()};paint();
}
async function upSave(id){const r=A.get(id);if(!r||busy)return;
 if(!UPS||UPS==="wh"||UPS==="pre"||SI[UPS]==null){X.toast("اختر المرحلة");return}
 const at=dms(g("po-at").value);if(!at||at>Date.now()+DAY){X.toast("اختر التاريخ (لا يمكن أن يكون في المستقبل)");return}
 if(at<N(r.dt)){X.toast("التاريخ قبل تاريخ أمر الشراء");return}
 const note=g("po-un").value.trim().slice(0,200);
 const h=(Array.isArray(r.h)?r.h:[]).slice(-38);const e={s:UPS,at,ts:Date.now(),...who()};if(note)e.note=note;h.push(e);
 const patch={st:UPS,h,upd:Date.now()};
 const v=(k,id,mx)=>{const el=g(id);if(el){const x=el.value.trim().slice(0,mx);if(x)patch[k]=x}};
 v("line","po-line",60);v("bl","po-bl",60);v("cnos","po-cnos",200);v("eta","po-eta",10);v("ref","po-ref",60);
 if(UPS==="ship"&&!r.etd)patch.etd=dstr(at);
 busy=true;btnBusy('[data-po="upsave"]',"⏳ جاري الحفظ...");
 try{await withTimeout(updateDoc(doc(X.db,"po",id),patch),15000);busy=false;if(X.ping)X.ping([id]);X.toast(`✅ ${stOf(UPS)[1]}`);closeM()}
 catch(x){busy=false;btnBusy('[data-po="upsave"]',"");err(x)}
}
// الاستلام في المستودع (المالك و rcv بس) على خطوتين (v348): مبدئي (وصلت الحاوية) ثم تأكيد بالكميات المستلمة
let RCVOK=true,RQ=null,RQI="";
// الكميات المستلمة المسجّلة (مع التأكيد) لو مطابقة لعدد الأسطر
function rqOf(r){const q=r&&r.st==="wh"&&r.rcv&&r.rcv.q;return Array.isArray(q)&&Array.isArray(r.it)&&q.length===r.it.length?q:null}
const preLine=r=>r.pre?`<p style="margin:8px 0 0">📥 <span>استلام مبدئي</span>: <bdi dir="ltr">${dstr(r.pre.at)}</bdi>${r.pre.n?` · <span data-notr>${E(r.pre.n)}</span>`:""}${r.pre.note?` · <span data-notr>${E(r.pre.note)}</span>`:""}</p>`:"";
function rcvForm(id){const r=A.get(id);if(!r||!isOpen(r))return;const fin=r.st==="pre",its=Array.isArray(r.it)?r.it:[];RCVOK=true;
 openM(`<h3>${fin?"✅ <span>تأكيد الاستلام في المستودع</span>":"📥 <span>استلام مبدئي</span>"}</h3><p style="margin:0;color:var(--mut)"><bdi dir="ltr">${E(r.no)}</bdi> · 🏭 <bdi data-notr>${E(r.supn)}</bdi> · 📦 ${Math.max(1,N(r.cn))} × ${E(r.ctype||"")}${r.cnos?` · <bdi dir="ltr">${E(r.cnos)}</bdi>`:""}</p>
 ${fin?`${preLine(r)}${its.length?`<div id="po-rq"></div>`:`<p class="warn">لم تُكتب أصناف في هذا الأمر، فيُؤكَّد بلا كميات.</p>`}
 <label>حالة البضاعة</label><div class="chs" id="po-rk"><button type="button" data-k="1" class="on">✅ سليمة</button><button type="button" data-k="0">⚠️ بملاحظات</button></div>`
 :`<p style="margin:8px 0 0;color:var(--mut);line-height:1.7">يُسجَّل وصول الحاوية الآن. بعد العدّ والمطابقة تُكتب الكميات ويُؤكَّد الاستلام.</p><label for="po-ra">تاريخ الوصول للمستودع *</label><input id="po-ra" type="date" value="${today()}" max="${today()}">`}
 <label for="po-rn">ملاحظة</label><textarea id="po-rn" maxlength="500" placeholder="مثلاً: كرتونتان تالفتان، أو نقص في الكمية"></textarea>
 <label>صور الاستلام (اختياري)</label><div id="po-rp"></div>
 <div class="pq-ft"><button class="pq-b pq-grn" data-po="rcvsave" data-id="${E(id)}" type="button">${fin?"تأكيد الاستلام":"حفظ الاستلام المبدئي"}</button><button class="pq-b" data-po="close" type="button">رجوع</button></div>`,"rcv");
 RQ=null;RQI=fin?JSON.stringify(its):"";
 PK=multiPick(g("po-rp"),{w:1600,cap:280000,max:9,fmax:PO_FILE_MAX,toast:X.toast});
 if(fin&&its.length)RQ=rqMount(g("po-rq"),its,id,X.me.e,X.toast);
 if(g("po-rk"))g("po-rk").onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;RCVOK=b.dataset.k==="1";g("po-rk").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))};
}
async function rcvSave(id){const r=A.get(id);if(!r||busy)return;if(PK&&PK.busy()){X.toast("انتظر حتى تنتهي الصور");return}
 const fin=RQI!=="";
 if(!isOpen(r)||fin!==(r.st==="pre")){X.toast("تغيّرت حالة الأمر منذ فتح النافذة. أغلقها وافتحها من جديد","er");return}
 if(fin&&JSON.stringify(Array.isArray(r.it)?r.it:[])!==RQI){X.toast("تغيّرت أصناف الأمر منذ فتح النافذة. أغلقها وافتحها من جديد","er");return}
 const note=g("po-rn").value.trim().slice(0,500),now=Date.now();let patch,T;
 if(fin){const q=RQ?RQ.read():null;if(RQ&&!q)return;const df=RQ?RQ.sum().n:0;
  if(!RCVOK&&!note&&!df){X.toast("اكتب الملاحظات");g("po-rn").focus();return}
  // تاريخ الوصول = تاريخ الاستلام المبدئي (فمدة الوصول لا تتأثر بوقت العدّ)، ووقت التأكيد = ts
  const rcv={at:N(r.pre&&r.pre.at),ok:RCVOK&&!df,ts:now,...who()};if(note)rcv.note=note;if(q)rcv.q=q;patch={st:"wh",rcv,upd:now};
  const s=segs({...r,st:"wh",rcv});T=`✅ تأكّد الاستلام في المستودع${s.total!=null?` · مدة الوصول: ${Math.round(s.total)} يوم`:""}`}
 else{const at=dms(g("po-ra").value);if(!at||at>now+DAY){X.toast("اختر تاريخ الوصول");return}
  if(at<N(r.dt)){X.toast("التاريخ قبل تاريخ أمر الشراء");return}
  const pre={at,ts:now,...who()};if(note)pre.note=note;patch={st:"pre",pre,upd:now};T="📥 سُجّل الاستلام المبدئي"}
 const ATT=PK?PK.imgs().concat(PK.files()):[];if(ATT.length)patch.att=1;
 busy=true;btnBusy('[data-po="rcvsave"]',"⏳ جاري الحفظ...");
 try{await withTimeout(updateDoc(doc(X.db,"po",id),patch),15000);
  if(fin)rqClear(id,X.me.e);
  if(ATT.length){const ex=await loadExtras(X.db,"poatt",id),st=ex.length?Math.max(...ex.map(x=>x.k))+1:2;const bad=await saveExtras(X.db,"poatt",id,ATT,st);await setAc(id,ex.length+ATT.length-bad);if(bad)X.toast(`سُجّل الاستلام، لكن تعذّر رفع ${bad} من الصور`,"er")}
  busy=false;if(X.ping)X.ping([id]);X.toast(T);closeM()}
 catch(x){busy=false;btnBusy('[data-po="rcvsave"]',"");err(x)}
}
function cxForm(id){const r=A.get(id);if(!r)return;
 openM(`<h3>إلغاء أمر الشراء</h3><p style="margin:0;color:var(--mut)"><bdi dir="ltr">${E(r.no)}</bdi> · 🏭 <bdi data-notr>${E(r.supn)}</bdi></p>
 <label>سبب الإلغاء *</label><textarea id="po-xn" maxlength="300"></textarea>
 <div class="pq-ft"><button class="pq-b pq-dngf" data-po="cxsave" data-id="${E(id)}" type="button">إلغاء الأمر</button><button class="pq-b" data-po="close" type="button">رجوع</button></div>`,"cx");g("po-xn").focus()}
async function cxSave(id){if(busy)return;const note=g("po-xn").value.trim().slice(0,300);if(!note){X.toast("اكتب سبب الإلغاء");return}
 busy=true;try{await withTimeout(updateDoc(doc(X.db,"po",id),{st:"x",x:{at:Date.now(),note,...who()},upd:Date.now()}),15000);busy=false;X.toast("أُلغي أمر الشراء");closeM()}
 catch(x){busy=false;err(x)}}
async function del(id){const r=A.get(id);if(!r)return;
 if(!confirm(`حذف أمر الشراء ${r.no} نهائياً مع مرفقاته؟ لا يمكن استعادته.`))return;
 try{await dropExtras(X.db,"poatt",id);await withTimeout(deleteDoc(doc(X.db,"po",id)),15000);X.toast("حُذف أمر الشراء")}catch(x){err(x)}}
// المرفقات: عرض + إضافة (مسؤول المشتريات طول ما الأمر مفتوح، واللي بيستلم)
// 📎 (v263) عدد المرفقات على الأمر (ac) علشان الكارت يبيّن «في مرفقات ولا لأ» من غير ما ينزّلها. الخطأ مايوقفش حاجة
async function setAc(id,n){n=Math.max(0,Math.min(10,Math.round(N(n))));const r=A.get(id);if(r&&N(r.ac)===n&&r.ac!=null&&(r.att||!n))return;try{await updateDoc(doc(X.db,"po",id),Object.assign({ac:n},n?{att:1}:{}))}catch(e){}}
async function showAtt(id){const r=A.get(id);if(!r)return;
 let L=[];try{L=await loadExtras(X.db,"poatt",id)}catch(e){}
 const add=(isOpen(r)&&(canEdit()||canRcv()))||X.owner;
 openM(`<h3>📎 المرفقات · <bdi dir="ltr">${E(r.no)}</bdi></h3>
 ${L.length?`<div class="pq-row" style="margin:0 0 8px"><button class="pq-b pq-pri" data-po="gal" data-id="${E(id)}" type="button">🖼 عرض المرفقات (${L.length})</button></div>`:`<p style="color:var(--mut)">لا توجد مرفقات بعد.</p>`}
 ${add&&L.length<9?`<label>إضافة مرفقات (فاتورة، بوليصة، شهادة منشأ، صور)</label><div id="po-ap"></div><div class="pq-ft"><button class="pq-b pq-pri" data-po="attsave" data-id="${E(id)}" type="button">رفع</button><button class="pq-b" data-po="close" type="button">إغلاق</button></div>`:`<div class="pq-ft"><button class="pq-b" data-po="close" type="button">إغلاق</button></div>`}`,"att");
 if(add&&L.length<9)PK=multiPick(g("po-ap"),{w:1600,cap:280000,max:9-L.length,fmax:PO_FILE_MAX,toast:X.toast});
 // 📎 (v263) العدد على الأمر يطابق المرفقات الفعلية (يصلّح الأوامر القديمة ولو مرفق اتحذف)
 if(N(r.ac)!==L.length&&(canEdit()||canRcv()||X.owner)&&r.st!=="x")setAc(id,L.length);
 showAtt.L=L;
}
async function attSave(id){if(busy)return;if(!PK){closeM();return}if(PK.busy()){X.toast("انتظر حتى تنتهي الصور والملفات");return}
 const ATT=PK.imgs().concat(PK.files());if(!ATT.length){X.toast("اختر صورة أو ملفاً واحداً على الأقل");return}
 busy=true;btnBusy('[data-po="attsave"]',"⏳ جارٍ الرفع...");
 try{const ex=await loadExtras(X.db,"poatt",id),st=ex.length?Math.max(...ex.map(x=>x.k))+1:2;const bad=await saveExtras(X.db,"poatt",id,ATT,st);
  await setAc(id,ex.length+ATT.length-bad);
  busy=false;X.toast(bad?`تعذّر رفع ${bad} من المرفقات`:"✅ رُفعت المرفقات",bad?"er":undefined);showAtt(id)}
 catch(x){busy=false;err(x)}}
function gallery(id){const r=A.get(id),L=showAtt.L||[];if(!L.length)return;
 zoomGallery(L.map(x=>({src:x.src,nm:x.nm,del:"doc:"+x.path})),`${r?r.no:""} · ${r?r.supn:""}`,0)}

// ---------- الموردون ----------
function supList(){
 const L=[...S.values()].sort((a,b)=>String(a.n).localeCompare(String(b.n),"ar"));
 openM(`<h3>🏭 الموردون (${L.length})</h3>
 ${canEdit()?`<div class="pq-row" style="margin:0 0 12px"><button class="pq-b pq-pri" data-po="supnew" type="button">➕ مورد جديد</button><button class="pq-b" data-po="close" type="button">إغلاق</button></div>`:""}
 <div class="sl">${L.length?L.map(s=>{const a=agg(supDone(s.id)),open=all().filter(r=>r.sup===s.id&&isOpen(r)).length,ph=String(s.ph||"").replace(/[^\d+]/g,"");
  return `<div><div class="sp"><b><bdi data-notr>${E(s.n)}</bdi></b><small>${E(ctyOf(s.cty)[1])}${s.ct?` · ${E(s.ct)}`:""}${ph?` · <bdi dir="ltr">${E(s.ph)}</bdi>`:""}</small><small>${open?`أوامر مفتوحة: ${open} · `:""}${a.n?`مستلمة: ${a.n} · المتوسط: ${dd(a.avg)}`:"لم يصل منه شيء بعد"}</small></div>
  ${ph?`<a href="tel:${E(ph)}">📞</a><a href="https://wa.me/${E(ph.replace(/^\+/,""))}" target="_blank" rel="noopener">💬</a>`:""}${canEdit()?`<button type="button" data-po="supedit" data-id="${E(s.id)}">✏️</button>`:""}</div>`}).join(""):`<div class="po-e">🏭<br>لا يوجد موردون بعد</div>`}</div>
 ${canEdit()?"":`<div class="pq-ft"><button class="pq-b" data-po="close" type="button">إغلاق</button></div>`}`,"sups");
}
let SUPBACK="";
function supForm(id,back){const s=id?S.get(id):null;SUPBACK=back||"";
 openM(`<h3>${s?"✏️ تعديل المورد":"➕ مورد جديد"}</h3>
 <label>اسم المورد *</label><input id="ps-n" maxlength="80" value="${E(s?s.n:"")}">
 <label>الدولة *</label><div class="chs" id="ps-c">${CTY.map(c=>`<button type="button" data-c="${c[0]}" class="${(s?s.cty:"")===c[0]?"on":""}">${c[1]}</button>`).join("")}</div>
 <div class="row"><div><label>جوال المورد (مع رمز الدولة)</label><input id="ps-ph" maxlength="30" dir="ltr" inputmode="tel" placeholder="+90 5xx xxx xx xx" value="${E(s?s.ph||"":"")}"></div>
 <div><label>اسم الشخص المسؤول</label><input id="ps-ct" maxlength="60" value="${E(s?s.ct||"":"")}"></div></div>
 <label>ملاحظة</label><input id="ps-nt" maxlength="200" value="${E(s?s.note||"":"")}">
 <div class="pq-ft"><button class="pq-b pq-pri" data-po="supsave" ${s?`data-id="${E(s.id)}"`:""} type="button">حفظ</button><button class="pq-b" data-po="supback" type="button">رجوع</button></div>`,"supf");
 g("ps-c").onclick=e=>{const b=e.target.closest("[data-c]");if(!b)return;g("ps-c").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))};
 g("ps-n").focus();
}
async function supSave(id){if(busy)return;
 const n=g("ps-n").value.trim().slice(0,80),cb=g("ps-c").querySelector(".on"),cty=cb?cb.dataset.c:"";
 if(!n){X.toast("اكتب اسم المورد");return}if(!cty){X.toast("اختر الدولة");return}
 if(!id&&[...S.values()].some(s=>String(s.n).trim().toLowerCase()===n.toLowerCase())){X.toast("هذا المورد مضاف بالفعل");return}
 const d={n,cty};const ph=toEn(g("ps-ph").value).replace(/[^\d+ ]/g,"").trim().slice(0,30),ct=g("ps-ct").value.trim().slice(0,60),nt=g("ps-nt").value.trim().slice(0,200);
 if(ph)d.ph=ph;if(ct)d.ct=ct;if(nt)d.note=nt;
 busy=true;
 try{const ref=id?doc(X.db,"posup",id):doc(collection(X.db,"posup"));const old=id?S.get(id):null;
  await withTimeout(setDoc(ref,{...d,by:old&&old.by?old.by:who(),ts:old&&old.ts?old.ts:Date.now()}),15000);busy=false;X.toast("✅ حُفظ المورد");
  if(SUPBACK==="form"){S.set(ref.id,{id:ref.id,...d});backToForm(ref.id)}else supList()}
 catch(x){busy=false;err(x)}}
// الرجوع لنموذج أمر الشراء بنفس اللي كان مكتوب (FS)، والمورد الجديد مختار
let SUPBACK_ID="",FS=null;
function stash(){FS={};const m=g("pom");if(m)m.querySelectorAll("input[id],select[id],textarea[id]").forEach(el=>{if(el.type!=="file")FS[el.id]=el.value})}
function backToForm(sel){KEEP=true;form(SUPBACK_ID||undefined,1);if(FS)Object.keys(FS).forEach(k=>{const el=g(k);if(el&&el.type!=="file")el.value=FS[k]});FS=null;if(sel&&g("po-su"))g("po-su").value=sel;itRender()}


// ---------- الأصناف داخل أمر الشراء (16 نوفمبر 2026، طلب محمد: "إضافة أصناف وتفتح في قايمة منسدلة زي ورقة نواقص الفروع") ----------
// po/{id}.it = [{c:الكود, cl?:اللون, z?:المقاس, q:الكمية, k?:رقم الحاوية, n?:ملاحظات}] لحد 200 صنف.
// زرار "📦 إضافة أصناف" بيفتح جدول تحته (زي ورقة الفرع): # · الكود · اللون · المقاس · الكمية · الحاوية · ملاحظات · ×.
// الكتابة في آخر سطر بتزوّد سطر فاضي لوحدها، وEnter بينزل للسطر اللي تحته. "لصق من إكسل" للكميات الكبيرة.
let IT=[],KEEP=false,ITO=false;const MAXIT=200;
const ITF=["c","cl","z","q","k","n"];
// اختيارات زي ورقة الفرع (16 نوفمبر 2026): الألوان والمقاسات نفس قايمة ورقة النواقص + اللي اتكتب قبل كده في أوامر الشراء، والأكواد من الأوامر القديمة
const PO_COL=["Black","Brown","Blue","Green","BEIGE","White","CAMEL","Grey","D.BLUE","GRAY","D Brown","Navy","Olive","Bordo","Khaki","D Blue","L Brown","RED","BEIG","Havan","D.BROWN","CUOIO","PINK","L.BROWN","OF White","L Grey","D Grey","Yellow","LT.GREY","TURQUOIS","CRÈME","L.GRAY","STONE","BLACK+BL","TAN","BEGE.PIN","اسود","Coffee","D.GRAY","NAVY MAT","DK.BROWN","ابيض","BROWEN","زيتي","CAMAL","LINEN","BLACK-GR","أبيض","NUEZ","GR PLUE","L Blue","L.BEIGE","B LBROWN","L Beige","D GRAY","L.GREEN","زيتى","Jeans","TAUPE.GR","كحلي","Kakhi","NAVY/B","كريمى","BLUE-BL","WHITE.LT","بني","BEIGE-W","KHAKI-BG","GREY-BL","BRWON","BEIGE.PN","NAVY NU","D GREEN","WHITE/G","GRAY/W","D.GREEN","GREY.BLU","كريمي","كحلى","D. Blue","SAND WOL","KHAKI-B","NAVY-W","KHAKI-W","BLACK-W","Honey","WHIET","بيج","B Grey","BEIEGE","W Green","KAHKI","BLACK-K","S Blue","O Green","بنى","orange","B Brown","WAHITE","BLUE.M","BLACK.M","عنابي","TAUPE","NAVY-K","O BROWN","MOSS","R BLACK","NAVY-G","G Orange","GRAY-K","BLACK-G","G Green","GRAY-M","DK GREY","B Orange","BROWN-M","رمادي","تيتانيوم","DBLUE","فضي","رصاصى","اصفر","L-GRAY","YE Brown","Kaky","جملى","WHITEE","برتقالى","سماوى","احمر","Bige","SKY BLUE","OFF WHIT","BEGE","هافان","Ice","D.ORANGE","Br Brown","أسود","L.YELLOW","4BLUE-BR","5GRY-BIG","1GREN-BR","3BLUE-GR","6BIG-BLU","2BLCK-BR","1","رمادي كا","F","3","2","هافان z","رمادي غ","رمادي ف","بنى منقش","2-1","2-3","5-2","1-3","2-2","1-1","3-2","5-1","4-2","1-2","3-3","4-4","5-3","3-1","4-1","3-4","D Blu Gr","4-3","BROWN- B","اسود كار","Flands","أزرق-بنى","ازرق-اسو","اصفر-ابي","اصفر ش","Bordo CR","Blak Gry","اصفرغامق","رصاصى غ","بنى غامق","اسود ش","Bordo LO","Black CR","هافان كا","جملي","بترولي","BABY BLU","D GRY","PURPLE","B D Grey","READ","WAIHT","Black LO","Blue CR","Blue LO","B Green","GERY","عودى","L PINK","R BLUE","Beige CR","Green LO","رمادى","BA POWDR","L GREEN","N COLOR","Lodo","SUOIO","Forest","Black Bo","y Green","POWDER","KAHIKE","H POWDER","BO Black","B Red","فضى","CREME","SO Brown","DK BEIGE","LT BEIGE","CU Brown","D BL Blk","BLACK/WH","LT GREY","رصاصي","BBrown *","B Grey *","OLIV","NIGER","BLUE/W","GREEN-GR","تركواز","بني/اصفر","أزرق","ازرق","MAROON","L GRAY"],PO_SZ=["40","41","43","45","44","42","46","58","60","48","F","37","38","47","36","39","M","55","XL","2XL","L","3.5","35","S","3XL","54","56","50","52","1","75 ML","75ML","طويل","62","80ML","قصير","75","34","2","52/5","51/5","21","21.5","22","23","22.5","53/5","54/5","50/5","100ML","51/4.5","28 K","52/4.5","54/4.5","26 K","30 K","53/4.5","22 K","24 K","50/4.5","49","20.5","18 K","20 K","18 R","20 R","30 R","22 R","24 R","28 R","26 R","63","20","XXL","61","52/5.5","53/5.5","50/5.5","51/5.5","0","54/5.5"];
let DC0="",DZ0="";// القايمة العامة (كود مش في السيستم)
function itLists(){const dk=g("po-dk"),dc=g("po-dc"),dz=g("po-dz");if(!dk||dk.dataset.ok===String(catNow()?catNow().v:0))return;dk.dataset.ok=String(catNow()?catNow().v:0);
 const K=new Set(),C=new Set(),Z=new Set();[...A.values()].forEach(r=>(Array.isArray(r.it)?r.it:[]).forEach(x=>{if(x.c)K.add(String(x.c));if(x.cl)C.add(String(x.cl));if(x.z)Z.add(String(x.z))}));
 PO_COL.forEach(x=>C.add(x));PO_SZ.forEach(x=>Z.add(x));
 const op=S=>[...S].slice(0,1500).map(x=>`<option value="${E(x)}">`).join("");DC0=op(C);DZ0=op(Z);dc.innerHTML=DC0;dz.innerHTML=DZ0;
 // 📦 كتالوج الشركة: كل الأكواد باسم الصنف، وبعدها أكواد الأوامر القديمة اللي مش في الكتالوج
 const CC=catCodes(),seen=new Set(CC.map(x=>String(x[0]).toUpperCase()));
 dk.innerHTML=CC.map(x=>`<option value="${E(x[0])}"${x[1]?` label="${E(x[1])}"`:""}>`).join("")+op([...K].filter(k=>!seen.has(String(k).toUpperCase())))}
// 📦 الربط بالكتالوج (17 نوفمبر 2026، محمد: "ورقة أوامر الشراء ماوصلهاش ربط الأصناف بالألوان والمقاسات"):
// اللون = ألوان الكود ده بس، والمقاس = مقاسات الكود واللون دول بس، والـ UPC بيملّى الصنف، واللي مش في السيستم بيتعلّم بالأصفر (تحذير بس: ممكن يبقى صنف جديد)
const itEl=(i,f)=>document.querySelector(`#po-itb tr[data-i="${i}"] [data-f="${f}"]`);
const itSet=(i,f,v)=>{if(!IT[i])return;IT[i][f]=v;const el=itEl(i,f);if(el&&el.value!==v)el.value=v};
let MKT=0;
function itMark(){
 const b=g("po-itb");if(!b)return;let bad=0,nw=0;const has=!!catNow();
 IT.forEach((x,i)=>{const K=itEl(i,"c"),C=itEl(i,"cl"),Z=itEl(i,"z");if(!K)return;
  const r=has?catCheck(x.c,x.cl,x.z):{k:false,c:false,z:false,o:null};
  const w=(el,on,t)=>{if(!el)return;el.classList.toggle("catw",!!on);if(on)el.title=t;else if(el===K)el.title=r.o&&r.o.n?r.o.n:"";else el.removeAttribute("title")};
  w(K,r.k,"الكود غير موجود في نظام الشركة (ربما صنف جديد)");w(C,r.c,"هذا اللون غير موجود لهذا الكود في النظام");w(Z,r.z,"هذا المقاس غير موجود لهذا الكود واللون في النظام");
  if(r.k)nw++;else if(r.c||r.z)bad++});
 let n=g("po-itw");const bx=g("po-itbx");if(!n&&bx){n=document.createElement("div");n.id="po-itw";n.className="it-w";n.setAttribute("role","status");const tw=bx.querySelector(".it-tw");if(tw)tw.insertAdjacentElement("afterend",n)}
 if(n){const P=[];if(nw)P.push(`${nw} ${nw===1?"كود غير موجود":"أكواد غير موجودة"} في نظام الشركة (صنف جديد؟)`);if(bad)P.push(`${bad} ${bad===1?"سطر فيه":"أسطر فيها"} لون أو مقاس غير مسجّل لهذا الكود`);n.hidden=!P.length;n.textContent=P.length?"⚠️ "+P.join(" · ")+". مُعلَّمة بالأصفر، ويمكنك الحفظ.":""}
}
const itMarkLater=()=>{clearTimeout(MKT);MKT=setTimeout(itMark,150)};
// الكود اتكتب/اتغيّر: نكتبه زي السيستم، ولو ليه لون واحد أو مقاس واحد والخانة فاضية نملاها
function itAuto(i,f){
 const x=IT[i];if(!x||!catNow())return;const o=catCode(x.c);if(!o)return;
 if(f==="c"&&o.c!==x.c)itSet(i,"c",o.c);
 const cols=catColors(x.c)||[];
 if(!String(x.cl||"").trim()&&cols.length===1)itSet(i,"cl",cols[0]);
 else if(String(x.cl||"").trim()){const k=catColorKey(x.c,x.cl);if(k&&k!==x.cl)itSet(i,"cl",k)}
 const S=catSizes(x.c,IT[i].cl)||[];if(!String(x.z||"").trim()&&S.length===1)itSet(i,"z",S[0]);
}
const itEmpty=x=>!x||!(String(x.c||"").trim()||String(x.cl||"").trim()||String(x.z||"").trim()||String(x.q||"").trim()||String(x.n||"").trim()||x.k);
const itCn=()=>Math.max(1,Math.min(50,Math.round(N(toEn((g("po-cn")||{value:"1"}).value)))||1));
function itRow(x,i,cn){
 return `<tr data-i="${i}"><td class="n">${i+1}</td>`
 +`<td class="ic"><input data-f="c" list="po-dk" autocomplete="off" maxlength="40" dir="ltr" placeholder="الكود" aria-label="الكود" value="${E(x.c)}"></td>`
 +`<td class="icl"><input data-f="cl" list="po-dc" autocomplete="off" maxlength="40" placeholder="اللون" aria-label="اللون" value="${E(x.cl)}"></td>`
 +`<td class="iz"><input data-f="z" list="po-dz" autocomplete="off" maxlength="20" dir="ltr" placeholder="المقاس" aria-label="المقاس" value="${E(x.z)}"></td>`
 +`<td class="iq"><input data-f="q" inputmode="numeric" placeholder="الكمية" aria-label="الكمية" value="${E(x.q)}"></td>`
 +`<td class="it-k">${cn>1?`<select data-f="k" aria-label="الحاوية"><option value="">الحاوية</option>${Array.from({length:cn},(_,j)=>`<option value="${j+1}" ${String(x.k)===String(j+1)?"selected":""}>${j+1}</option>`).join("")}</select>`:""}</td>`
 +`<td class="in"><input data-f="n" autocomplete="off" maxlength="100" placeholder="ملاحظات" aria-label="ملاحظات" value="${E(x.n)}"></td>`
 +`<td class="ix"><button type="button" class="dup" data-po="itdup" data-i="${i}" aria-label="تكرار السطر" title="سطر مشابه (نفس الكود واللون والمقاس والكمية)">⧉</button><button type="button" data-po="itdel" data-i="${i}" aria-label="حذف السطر" title="حذف السطر">×</button></td></tr>`}
function itPad(){if(!ITO)return;while(IT.length<5)IT.push({c:"",cl:"",z:"",q:"",k:"",n:""});if(!itEmpty(IT[IT.length-1])&&IT.length<MAXIT)IT.push({c:"",cl:"",z:"",q:"",k:"",n:""})}
function itRender(){const b=g("po-itb");if(!b)return;const cn=itCn();itPad();if(ITO)itLists();
 b.innerHTML=IT.map((x,i)=>itRow(x,i,cn)).join("");
 const tb=b.closest("table");if(tb)tb.classList.toggle("nok",cn<2);
 const bx=g("po-itbx"),tg=document.querySelector('[data-po="ittog"]');if(bx)bx.hidden=!ITO;if(tg)tg.setAttribute("aria-expanded",ITO?"true":"false");
 const mk=b.closest(".mk");if(mk)mk.classList.add("wide");
 itTot();itMark();opLater()}
function itTot(){const t=g("po-itt");if(!t)return;const L=IT.filter(x=>!itEmpty(x)),q=L.reduce((s,x)=>s+Math.round(N(toEn(x.q))),0);t.textContent=L.length?`${L.length} صنف · إجمالي ${q.toLocaleString("en-US")} قطعة`:(ITO?"اكتب الأصناف في الجدول":"اضغط لكتابة الأصناف")
 // 🔢 (v255) الإجمالي تحت الجدول مباشرة (مع 100 سطر كان الرقم فوق بعيداً)
 const tw=document.querySelector("#po-itbx .it-tw");if(!tw)return;let s=g("po-its");if(!s){s=document.createElement("div");s.id="po-its";s.className="it-sum";s.setAttribute("aria-live","polite");tw.insertAdjacentElement("afterend",s)}
 const codes=new Set(L.map(x=>String(x.c||"").trim().toUpperCase()).filter(Boolean)).size;s.hidden=!L.length;s.innerHTML=L.length?`<span>الإجمالي</span><b>${q.toLocaleString("en-US")}</b><span>قطعة · ${codes} كود · ${L.length} سطر</span>`:""}
function itRead(cn){const out=[];for(let i=0;i<IT.length;i++){const x=IT[i];if(itEmpty(x))continue;
  const c=String(x.c||"").trim().slice(0,40),cl=String(x.cl||"").trim().slice(0,40),z=String(x.z||"").trim().slice(0,20),n=String(x.n||"").trim().slice(0,100),qs=toEn(x.q).replace(/,/g,"").trim();
  if(!c&&!n){ITO=true;itRender();X.toast("السطر رقم "+(i+1)+" في الأصناف: اكتب الكود");return false}
  const q=Math.round(N(qs));if(!(q>=1)||q>1e7){ITO=true;itRender();X.toast("السطر رقم "+(i+1)+" في الأصناف: اكتب الكمية");return false}
  const o={q};if(c)o.c=c;if(cl)o.cl=cl;if(z)o.z=z;if(n)o.n=n;
  if(x.k){const k=Math.round(N(toEn(x.k)));if(k<1||k>cn){X.toast("السطر رقم "+(i+1)+": رقم الحاوية أكبر من عدد الحاويات");return false}o.k=k}
  out.push(o)}
 if(out.length>MAXIT){X.toast("الحد الأقصى "+MAXIT+" صنف في الأمر الواحد");return false}
 return out}
/* 📥 (v251) بيان الحاوية من إكسل (محمد: «أي حد ليه صلاحية أوامر الشراء ياخد كوبي من ملف زي ده ويتحول لأمر شراء»):
   صف لكل (كود، لون) وعمود لكل مقاس، وعنوان فوق، وملاحظات لكل كود، وسطر إجمالي. القراءة بقارئ البيان في sheets.js (parseStatement وparseList)
   والملف يُقرأ على الجهاز فقط (sheets.js يتحمّل عند الحاجة). كل خانة = سطر صنف (كود، لون، مقاس، كمية)، وملاحظة الكود على أول سطر منه */
let STK=null;const stk=()=>STK||(STK=import("./sheets.js"));
// (v256) شكلان للبيان: بالطول (سطر لكل مقاس، فيه عمودا «المقاس» و«الكمية»: بيان الشال) ثم بالعرض (المقاسات أعمدة: بيان النعال)
const xlStOf=(S,t)=>{const a=S.parseList?S.parseList(t):null;if(a&&a.ok)return a;const b=S.parseStatement(t);return b.ok?b:null};
function itStatement(st,src){
 const L=st.lines.map((x,i)=>({c:x.c,cl:x.cl||"",z:x.z||"",q:String(x.q),k:"",n:""}));const seen=new Set();
 L.forEach(x=>{if(!seen.has(x.c)){seen.add(x.c);if(st.notes&&st.notes[x.c])x.n=String(st.notes[x.c]).slice(0,100)}});
 const old=IT.filter(x=>!itEmpty(x));
 if(old.length+L.length>MAXIT){X.toast(`البيان فيه ${L.length} سطراً (كل لون × مقاس سطر)، والحد ${MAXIT} سطر في الأمر الواحد${old.length?" مع الأصناف المكتوبة":""}. قسّمه على أمرين`,"er");return false}
 if(old.length&&!confirm(`في الأمر ${old.length} صنف مكتوب بالفعل.\nOK = أضف أصناف البيان بعدها\nإلغاء = لا تضف شيئاً`))return false;
 IT=old.concat(L);ITO=true;itRender();
 const q=L.reduce((s,x)=>s+N(x.q),0),codes=seen.size,ctn=Object.keys(st.ctn||{}).reduce((s,k)=>s+N(st.ctn[k]),0);
 const ds=g("po-ds");if(ds&&!ds.value.trim())ds.value=`${st.title?st.title+" · ":""}${codes} كود · ${q.toLocaleString("en-US")} قطعة${ctn?" · "+ctn.toLocaleString("en-US")+" كرتون":""}`.slice(0,1000);
 X.toast(`✅ أُضيف ${L.length} سطراً من ${src}: ${codes} كود · ${st.colors} لون · ${q.toLocaleString("en-US")} قطعة${ctn?" · "+ctn.toLocaleString("en-US")+" كرتون":""}. راجع ثم احفظ`);
 return true}
async function itFile(f){
 if(!f)return;if(f.size>8e6){X.toast("الملف كبير جداً. البيان عادةً أقل من 1 ميجا","er");return}
 if(/\.xls$/i.test(f.name)){X.toast("هذا ملف إكسل قديم (.xls). افتحه في إكسل واحفظه بصيغة .xlsx ثم ارفعه، أو انسخ البيان والصقه","er");return}
 try{const S=await stk(),T=await S.sheetTexts(f);let st=null;for(const t of T){const s=xlStOf(S,t);if(s){st=s;break}}
  if(st){itStatement(st,"الملف");return}
  // ليس بياناً بالعرض: نجرّب الأعمدة (الكود، اللون، المقاس، الكمية) عبر نفس لصق الجدول
  const t=g("po-itp");if(t&&T[0]){t.value=T[0].split("\n").filter(l=>/\d/.test(l)&&!/(الكود|code|اجمال|الأجمال|total)/i.test(l)).join("\n");if(t.value.trim()){itParse();return}}
  X.toast("لم أجد أصنافاً في الملف. المطلوب: الكود واللون ثم المقاسات أعمدة (مثل بيان الحاوية)، أو أعمدة الكود واللون والمقاس والكمية","er")}
 catch(e){X.toast(e&&e.message==="notzip"?"تعذّرت قراءة الملف. تأكد أنه ملف إكسل .xlsx":"تعذّرت قراءة الملف على هذا الجهاز","er")}}
async function itParse(){const t=g("po-itp");if(!t)return;
 if(t.value.indexOf("\t")>=0){try{const S=await stk(),st=xlStOf(S,t.value);if(st){if(itStatement(st,"البيان")){t.value="";if(g("po-itpw"))g("po-itpw").hidden=true}return}}catch(e){}}
 const lines=t.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);let add=0;
 IT=IT.filter(x=>!itEmpty(x));
 const isN=s=>/^[\d٠-٩۰-۹,]+$/.test(String(s||"").trim());
 for(const ln of lines){if(IT.length>=MAXIT)break;const C=ln.split(/\t|;|,|،/).map(s=>s.trim());let o;
  if(C.length>=4)o={c:C[0],cl:C[1],z:C[2],q:C[3],k:isN(C[4])?C[4]:"",n:isN(C[4])?(C[5]||""):(C[4]||"")};
  else if(C.length===3)o=isN(C[2])?{c:C[0],cl:C[1],z:"",q:C[2]}:{c:C[0],cl:C[1],z:C[2],q:""};
  else if(C.length===2)o=isN(C[1])?{c:C[0],q:C[1]}:{c:C[0],cl:C[1],q:""};
  else o={c:C[0],q:""};
  IT.push({c:String(o.c||"").slice(0,40),cl:String(o.cl||"").slice(0,40),z:String(o.z||"").slice(0,20),q:String(o.q||""),k:String(o.k||""),n:String(o.n||"").slice(0,100)});add++}
 t.value="";if(g("po-itpw"))g("po-itpw").hidden=true;ITO=true;itRender();X.toast(add?"أُضيف "+add+" سطر. راجع الكميات ثم احفظ":"لا يوجد أسطر")}
/* 📥 (v261) تصدير أمر الشراء لإكسل (محمد: «مديري يصدّر أمر الشراء علشان يرفعه على سيستم الشركة، ويطلع معاه الـ UPC»):
   ملف .xlsx حقيقي (مش csv: الإكسل بيحوّل الـ UPC الطويل لـ 6.29E+12 ويشيل الأصفار اللي على الشمال، فهنا كل UPC وكود خانة «نص»).
   الورقة الأولى «Items» صف عناوين بأسماء أعمدة سيستم الشركة (UPC, DESCRIPTION2, ATTRIBUTE, ITEM_SIZE, QTY…) وسطر لكل صنف، والتانية «PO» بيانات الأمر.
   الـ UPC من كتالوج الأصناف (cat.js catUpcOf: الكود+اللون+المقاس). من غير كتالوج أو صنف مش فيه = خانة فاضية + تنبيه بالعدد */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
function zipStore(files){// [{name, data:Uint8Array}] ← zip بدون ضغط
 const enc=new TextEncoder(),parts=[],cen=[];let off=0;
 const u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255];
 files.forEach(f=>{const nm=enc.encode(f.name),d=f.data,c=crc32(d);
  const lh=new Uint8Array([].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(c),u32(d.length),u32(d.length),u16(nm.length),u16(0)));
  parts.push(lh,nm,d);
  cen.push(new Uint8Array([].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(c),u32(d.length),u32(d.length),u16(nm.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off))),nm);
  off+=lh.length+nm.length+d.length});
 const cs=cen.reduce((s,a)=>s+a.length,0);
 return new Blob(parts.concat(cen,[new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(cs),u32(off),u16(0)))]),{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
const xe=s=>String(s==null?"":s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const colL=i=>{let s="";i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
// sheets: [{name, rows:[[قيمة...]], w:[عرض الأعمدة], rtl}] — الرقم (number) خانة رقم، وأي حاجة تانية نص. الصف الأول عريض
export function xlsxBlob(sheets){
 const enc=new TextEncoder(),F=[],add=(n,s)=>F.push({name:n,data:enc.encode(s)});
 add("[Content_Types].xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`);
 add("_rels/.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
 add("xl/workbook.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xe(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets></workbook>`);
 add("xl/_rels/workbook.xml.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
 // الأنماط: 0 عادي، 1 عريض (العناوين)، 2 نص «@» (UPC والكود)
 add("xl/styles.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`);
 sheets.forEach((s,i)=>{
  const body=s.rows.map((r,ri)=>`<row r="${ri+1}">${r.map((v,ci)=>{const ref=colL(ci)+(ri+1);if(v===""||v==null)return "";
   if(typeof v==="number"&&isFinite(v))return `<c r="${ref}"${ri===0?' s="1"':""}><v>${v}</v></c>`;
   return `<c r="${ref}" t="inlineStr" s="${ri===0?1:2}"><is><t xml:space="preserve">${xe(v)}</t></is></c>`}).join("")}</row>`).join("");
  const cols=s.w&&s.w.length?`<cols>${s.w.map((w,ci)=>`<col min="${ci+1}" max="${ci+1}" width="${w}" customWidth="1"/>`).join("")}</cols>`:"";
  add(`xl/worksheets/sheet${i+1}.xml`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${s.rtl?' rightToLeft="1"':""}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>${cols}<sheetData>${body}</sheetData></worksheet>`)});
 return zipStore(F)}
// 📄 (v535) ملف نصي UPC,الكمية (cat.js catTxt). المطلوبة، ولو المستلم اختلف بعد التأكيد يظهر زر ثانٍ بالمستلمة
const rqDf=r=>{const Q=rqOf(r);return !!Q&&r.it.some((x,i)=>N(x.q)!==N(Q[i]))};
function poTxt(id,rc){const r=A.get(id);if(!r||!Array.isArray(r.it)||!r.it.length){X.toast("لا توجد أصناف في هذا الأمر");return}const Q=rc?rqOf(r):null;if(rc&&!Q)return;
 return catTxt(X.db,r.it.map((x,i)=>({k:x.c,c:x.cl,z:x.z,q:Q?N(Q[i]):N(x.q)})),String(r.no||"PO")+(Q?"-received":""),X.toast)}
async function poXlsx(id){
 const r=A.get(id);if(!r||!Array.isArray(r.it)||!r.it.length){X.toast("لا توجد أصناف في هذا الأمر");return}
 try{await catLoad(X.db,true)}catch(e){}// force: لو الكتالوج اترفع والصفحة مفتوحة ناخد الجديد (قراءة meta واحدة، والأجزاء من الكاش لو نفس النسخة)
 const has=!!catNow();let miss=0;
 const items=r.it.map(x=>{const u=has?catUpcOf(x.c,x.cl,x.z):"";if(!u)miss++;return [u,String(x.c||""),String(x.cl||""),String(x.z||""),N(x.q),catName(x.c)||"",x.k?N(x.k):"",String(x.n||"")]});
 const tot=r.it.reduce((s,x)=>s+N(x.q),0);
 const rows=[["UPC","DESCRIPTION2","ATTRIBUTE","ITEM_SIZE","QTY","Description1","CONTAINER","NOTES"]].concat(items),Q=rqOf(r),QT=Q?rqSum(r.it,Q):null;
 if(Q)rows.forEach((x,i)=>{if(!i)x.push("RECEIVED_QTY","DIFF");else x.push(N(Q[i-1]),N(Q[i-1])-N(r.it[i-1].q))});
 const info=[["البيان","القيمة"],["رقم الأمر",String(r.no||"")],["المورد",String(r.supn||"")],["تاريخ الأمر",dstr(r.dt||r.ts)],["فاتورة المورد (PI)",String(r.ref||"")],["عدد الحاويات",N(r.cn)||1],["نوع الحاوية",String(r.ctype||"")],["ميناء الوصول",String(r.pod||"")],["وصف البضاعة",String(r.desc||"")],["عدد السطور",r.it.length],["إجمالي القطع",tot],...(QT?[["إجمالي المستلم",QT.r],["العجز",QT.s],["الزيادة",QT.x]]:[]),...(hasPre(r)?[["استلام مبدئي",dstr(r.pre.at)]]:[]),...(hasPre(r)&&r.rcv?[["تأكيد الاستلام",dstr(r.rcv.ts)]]:[]),["أنشأه",String(r.by&&r.by.n||"")],["سطور بلا UPC",miss],["تاريخ التصدير",today()]];
 const b=xlsxBlob([{name:"Items",rows,w:[17,16,14,11,9,30,11,24,14,9]},{name:"PO",rows:info,w:[22,46],rtl:true}]);
 const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`${String(r.no||"PO").replace(/[^\w\-]+/g,"_")}.xlsx`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);
 X.toast(!has?`⚠️ نُزّل الملف لكن بلا UPC: كتالوج الأصناف غير مرفوع (⚙ الإعدادات ← كتالوج الأصناف)`:miss?`📥 نُزّل الملف · ⚠️ ${miss} من ${r.it.length} سطر بلا UPC (ليس في كتالوج الأصناف أو اللون/المقاس مكتوب بشكل مختلف)`:`✅ نُزّل الملف: ${r.it.length} سطر · ${tot.toLocaleString("en-US")} قطعة، وكلها بـ UPC`,!has||miss?"er":undefined)}
// 🔢 (v255) الإجمالي (محمد: «عايزين يظهر الإجمالي في أمر الشراء علشان نعرف العدد»): ملخّص فوق + إجمالي بعد كل كود + سطر الإجمالي آخر الجدول
const fmt=n=>N(n).toLocaleString("en-US");
function itSums(L){const by=new Map();L.forEach(x=>{const c=String(x.c||x.n||"—"),o=by.get(c)||{q:0,n:0,cl:new Set()};o.q+=N(x.q);o.n++;if(x.cl)o.cl.add(String(x.cl));by.set(c,o)});return {by,tot:L.reduce((s,x)=>s+N(x.q),0),cl:new Set(L.map(x=>String(x.c||"")+"\u0001"+String(x.cl||""))).size}}
function showItems(id){const r=A.get(id);if(!r||!Array.isArray(r.it)||!r.it.length)return;const L=r.it,hk=L.some(x=>x.k),hn=L.some(x=>x.n),S=itSums(L),tot=S.tot,Q=rqOf(r),QT=Q?rqSum(L,Q):null,df=d=>`<td class="n">${d?`<b class="${d<0?"po-acn":"po-acy"}"><bdi dir="ltr">${d>0?"+":""}${fmt(d)}</bdi></b>`:"0"}</td>`,nc=4+(hk?1:0)+(hn?1:0);
 let body="";L.forEach((x,i)=>{body+=`<tr><td>${i+1}</td><td><bdi dir="ltr" data-notr>${E(x.c||"")}</bdi></td><td data-notr>${E(x.cl||"")}</td><td><bdi dir="ltr" data-notr>${E(x.z||"")}</bdi></td><td class="n">${fmt(x.q)}</td>${Q?`<td class="n">${fmt(Q[i])}</td>${df(N(Q[i])-N(x.q))}`:""}${hk?`<td>${x.k?E(x.k):""}</td>`:""}${hn?`<td style="white-space:normal" data-notr>${E(x.n||"")}</td>`:""}</tr>`;
  const c=String(x.c||x.n||"—"),nx=L[i+1],o=S.by.get(c);if(S.by.size>1&&o&&o.n>1&&(!nx||String(nx.c||nx.n||"—")!==c))body+=`<tr class="po-st"><td></td><td colspan="${nc-2}">إجمالي الكود <bdi dir="ltr" data-notr>${E(c)}</bdi>${o.cl.size>1?` · ${o.cl.size} لون`:""}</td><td class="n">${fmt(o.q)}</td>${Q?(t=>`<td class="n">${fmt(t)}</td>${df(t-o.q)}`)(L.reduce((a,y,j)=>a+(String(y.c||y.n||"—")===c?N(Q[j]):0),0)):""}${hk||hn?`<td colspan="${(hk?1:0)+(hn?1:0)}"></td>`:""}</tr>`});
 body+=`<tr class="po-gt"><td></td><td colspan="${nc-2}">الإجمالي</td><td class="n">${fmt(tot)}</td>${QT?`<td class="n">${fmt(QT.r)}</td>${df(QT.r-QT.o)}`:""}${hk||hn?`<td colspan="${(hk?1:0)+(hn?1:0)}"></td>`:""}</tr>`;
 openM(`<h3>📋 أصناف الأمر</h3><p style="margin:0 0 10px;color:var(--mut)"><bdi dir="ltr">${E(r.no)}</bdi> · 🏭 <bdi data-notr>${E(r.supn)}</bdi></p>
 ${Q?rqBox(L,Q):""}<div class="po-sum"><div><b>${fmt(tot)}</b><small>إجمالي القطع</small></div><div><b>${S.by.size}</b><small>كود</small></div><div><b>${S.cl}</b><small>لون</small></div><div><b>${L.length}</b><small>سطر</small></div></div>
 ${S.by.size>1?`<div class="po-bycode">${[...S.by].map(([c,o])=>`<span><bdi dir="ltr" data-notr>${E(c)}</bdi> <b>${fmt(o.q)}</b></span>`).join("")}</div>`:""}
 <div class="po-tw"><table class="po-t" style="min-width:0"><thead><tr><th>#</th><th>الكود</th><th>اللون</th><th>المقاس</th><th>الكمية</th>${Q?"<th>المستلمة</th><th>الفرق</th>":""}${hk?"<th>الحاوية</th>":""}${hn?"<th>ملاحظات</th>":""}</tr></thead><tbody>${body}</tbody></table></div>
 <div class="pq-ft"><button class="pq-b" data-po="xlsx" data-id="${E(r.id)}" type="button">📥 تصدير إكسل (مع UPC)</button><button class="pq-b" data-po="txt" data-id="${E(r.id)}" type="button">📄 ملف نصي TXT</button>${rqDf(r)?`<button class="pq-b" data-po="txtr" data-id="${E(r.id)}" type="button">📄 TXT بالكمية المستلمة</button>`:""}<button class="pq-b" data-po="close" type="button">رجوع</button></div>`,"items")}
document.addEventListener("input",e=>{if(!X)return;const t=e.target;if(!t||!t.closest)return;
 if(t.id==="po-cn"&&g("po-itb")){itRender();return}
 const row=t.closest("#po-itb tr");if(!row||!t.dataset.f)return;const i=+row.dataset.i;if(!IT[i])return;IT[i][t.dataset.f]=t.value;
 // UPC (مسدس الباركود أو كتابة) في خانة الكود ← الكود واللون والمقاس، وننزل على الكمية
 if(t.dataset.f==="c"&&/^\d{8,20}$/.test(t.value.trim())){const h=catUpc(t.value);if(h){itSet(i,"c",h.c);itSet(i,"cl",h.cl||"");itSet(i,"z",h.z||"");const q=itEl(i,"q");if(q)q.focus()}}
 itMarkLater();
 // الكتابة في آخر سطر: سطر فاضي جديد تحته (من غير ما نرسم الجدول من الأول علشان التركيز مايضيعش)
 if(i===IT.length-1&&!itEmpty(IT[i])&&IT.length<MAXIT){IT.push({c:"",cl:"",z:"",q:"",k:"",n:""});row.insertAdjacentHTML("afterend",itRow(IT[IT.length-1],IT.length-1,itCn()))}
 itTot()});
document.addEventListener("change",e=>{if(!X)return;const t=e.target;if(!t||!t.closest)return;
 if(t.id==="po-su"){opLater();return}
 if(t.id==="po-itf"){if(canEdit()&&t.files&&t.files[0])itFile(t.files[0]);return}
 const row=t.closest("#po-itb tr");if(!row||!t.dataset.f)return;const i=+row.dataset.i;if(!IT[i])return;
 if(t.tagName==="SELECT"){IT[i][t.dataset.f]=t.value;itTot();return}
 if(t.dataset.f==="c"||t.dataset.f==="cl"){itAuto(i,t.dataset.f);itTot();itMarkLater()}opLater()});
// التركيز على اللون/المقاس: اختيارات الكود ده بس (كود مش في السيستم ← القايمة العامة)
document.addEventListener("focusin",e=>{if(!X)return;const t=e.target;if(!t||!t.closest||!t.dataset||!t.dataset.f)return;const row=t.closest("#po-itb tr");if(!row)return;const x=IT[+row.dataset.i];if(!x)return;
 const op=L=>L.map(v=>`<option value="${E(v)}">`).join("");
 if(t.dataset.f==="cl"){const dc=g("po-dc"),L=catColors(x.c);if(dc)dc.innerHTML=L?op(L):DC0}
 if(t.dataset.f==="z"){const dz=g("po-dz"),L=catSizes(x.c,x.cl);if(dz)dz.innerHTML=L?op(L):DZ0}},true);
// Enter: نفس الخانة في السطر اللي تحته (زي ورقة الفرع)
document.addEventListener("keydown",e=>{if(!X||e.key!=="Enter")return;const t=e.target;if(!t||!t.closest||t.tagName!=="INPUT")return;const row=t.closest("#po-itb tr");if(!row)return;e.preventDefault();
 let nx=row.nextElementSibling;if(!nx&&IT.length<MAXIT){IT.push({c:"",cl:"",z:"",q:"",k:"",n:""});row.insertAdjacentHTML("afterend",itRow(IT[IT.length-1],IT.length-1,itCn()));nx=row.nextElementSibling}
 if(nx){const f=nx.querySelector(`[data-f="${t.dataset.f}"]`)||nx.querySelector("input");if(f)f.focus()}});

// ---------- الضغطات ----------
document.addEventListener("click",e=>{
 if(!X)return;const t=e.target.closest&&e.target.closest("[data-po]");if(!t)return;
 const a=t.dataset.po,id=t.dataset.id;
 const RO=["fst","v","sups","att","gal","close","csv","supback","items","xlsx","txt","txtr","open","closeD","more","clr"];
 if(!canEdit()&&!canRcv()&&!X.owner&&!RO.includes(a))return;
 if(a==="close")return void closeM();
 if(a==="v"){V=t.dataset.v==="stats"?"stats":"list";if(X.redraw)X.redraw();return}
 if(a==="fst"){F.st=F.st===t.dataset.v?"open":t.dataset.v;if(X.redraw)X.redraw();return}// الضغط على المختار يرجع للمفتوحة
 if(a==="clr"){F.st="open";F.sup="";F.cty="";F.q="";F.df="";F.dt="";F.dp="";const q=g("po-q");if(q)q.value="";if(X.redraw)X.redraw();return}
 if(a==="more"){F.more=!F.more;const w=g("pq-fl");if(w)w.classList.toggle("on",F.more);t.setAttribute("aria-expanded",F.more?"true":"false");return}
 if(a==="open")return void openD(id);
 if(a==="closeD")return void closeD();
 if(a==="csv")return void csv();
 if(a==="sups")return void supList();
 if(a==="att")return void showAtt(id);
 if(a==="gal")return void gallery(id);
 if(a==="items")return void showItems(id);
 if(a==="xlsx")return void poXlsx(id);
 if(a==="txt"||a==="txtr")return void poTxt(id,a==="txtr");
 if(a==="supback"){if(SUPBACK==="form")return void backToForm("");return void supList()}
 if(a==="rcv"){if(canRcv())rcvForm(id);return}
 if(a==="rcvsave"){if(canRcv())rcvSave(id);return}
 if(a==="attsave"){if(canEdit()||canRcv())attSave(id);return}
 if(a==="del"){if(X.owner)del(id);return}
 if(!canEdit())return;
 if(a==="fstep"||a==="fnext"||a==="fprev"){const n=a==="fstep"?+t.dataset.n:FST+(a==="fnext"?1:-1);if(n>1&&FST===1&&!step1Ok())return;if(n>=1&&n<=3)goStep(n);return}
 if(a==="itadd"){if(IT.length>=MAXIT){X.toast("الحد الأقصى "+MAXIT+" صنف");return}ITO=true;IT.push({c:"",cl:"",z:"",q:"",k:"",n:""});itRender();const rs=document.querySelectorAll("#po-itb tr"),l=rs[rs.length-1];if(l){const f=l.querySelector("input");if(f)f.focus()}return}
 if(a==="itdel"){IT.splice(+t.dataset.i,1);itRender();return}
 if(a==="itdup"){const i=+t.dataset.i;if(!IT[i])return;if(IT.filter(x=>!itEmpty(x)).length>=MAXIT){X.toast("الحد الأقصى "+MAXIT+" صنف");return}IT.splice(i+1,0,{...IT[i]});itRender();const r=document.querySelector(`#po-itb tr[data-i="${i+1}"]`),z=r&&r.querySelector('[data-f="z"]');if(z){z.focus();z.select&&z.select()}if(r){r.classList.add("nw");setTimeout(()=>r.classList.remove("nw"),900)}return}
 if(a==="itclr"){if(IT.some(x=>!itEmpty(x))&&!confirm("مسح كل الأصناف المكتوبة في هذا الأمر؟"))return;IT=[];itRender();return}
 if(a==="itpaste"){const w=g("po-itpw");if(w){w.hidden=!w.hidden;if(!w.hidden)g("po-itp").focus()}return}
 if(a==="itparse")return void itParse();
 if(a==="itfile"){const f=g("po-itf");if(f){f.value="";f.click()}return}
 if(a==="newxl"){form(undefined,2);const f=g("po-itf");if(f){f.value="";f.click()}return}// 📥 (v251) أمر شراء جديد من بيان إكسل
 if(a==="new")return void form();
 if(a==="edit")return void form(id);
 if(a==="copy")return void poCopy(id);
 if(a==="edit2")return void form(id,2);
 if(a==="save")return void save(id);
 if(a==="up")return void upForm(id);
 if(a==="upsave")return void upSave(id);
 if(a==="cx")return void cxForm(id);
 if(a==="cxsave")return void cxSave(id);
 if(a==="supnew"){const inForm=g("pom")&&g("pom").dataset.v==="form";if(inForm){SUPBACK_ID=(document.querySelector('[data-po="save"]')||{dataset:{}}).dataset.id||"";stash()}return void supForm("",inForm?"form":"")}
 if(a==="supedit")return void supForm(id);
 if(a==="supsave")return void supSave(id);
});
document.addEventListener("change",e=>{if(!X)return;const t=e.target;
 if(t.id==="po-fst"){if(t.value){F.st=t.value;if(X.redraw)X.redraw()}}else if(t.id==="po-fs"){F.sup=t.value;if(X.redraw)X.redraw()}else if(t.id==="po-fc"){F.cty=t.value;if(X.redraw)X.redraw()}
 else if(t.id==="po-fdk"){F.dk=t.value;if(X.redraw)X.redraw()}
 else if(t.id==="po-fdp"){F.dp=t.value;if(t.value!=="c"){const r=fltRange(t.value);F.df=r[0];F.dt=r[1]}if(X.redraw)X.redraw()}
 else if(t.id==="po-fdf"||t.id==="po-fdt"){F[t.id==="po-fdf"?"df":"dt"]=t.value;F.dp=F.df||F.dt?"c":"";if(F.df&&F.dt&&F.df>F.dt){const x=F.df;F.df=F.dt;F.dt=x}if(X.redraw)X.redraw()}});
document.addEventListener("toggle",e=>{const d=e.target;if(!d||!d.dataset||!d.dataset.poH)return;if(d.open)openH.add(d.dataset.poH);else openH.delete(d.dataset.poH)},true);
document.addEventListener("input",e=>{if(!X||e.target.id!=="po-q")return;F.q=e.target.value;const L=g("po-list");if(!L)return;
 // بحث فوري من غير إعادة رسم الصفحة (علشان الخانة ماتفقدش التركيز). في كل بيانات الأمر لا في نص الكارت
 L.innerHTML=listHtml(all())});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const z=g("zbx");if(z&&z.classList.contains("on"))return;if(g("pom")&&g("pom").className==="on")closeM();else if(DID)closeD()});
