// 🧑‍💼 خدمات الموظفين + قسم الموارد البشرية (v332، 30 نوفمبر 2026، طلب محمد: «مديول للفروع لطلب الإجازات والسلف اسمه خدمات الموظفين»)
//   الفرع يطلب ← مشرف الفروع (p.hs) ← الموارد البشرية (p.hr) ← مسؤول تأشيرات الخروج والعودة (p.hv، للسفر خارج المملكة) ← المالية (p.hf) تصفية وصرف ← تم ← تأكيد العودة.
//   📌 «قسم الموارد البشرية» = p.hr و p.hv. أي طلب جديد يخص القسم يُبنى على الصلاحيتين وفي مجموعة القائمة «الموارد البشرية» (NAV_G = hr).
//   البيانات والقواعد: hrq / hrx / hremp / hrfile في 002_rules.sql (قسم v332). كل خطوة سطر في h باسم صاحبها، ولا تُعدَّل.
//   المبالغ النهائية (hrx) للمالية والموارد البشرية والأدمن ومالك النظام فقط؛ الفرع يرى المرحلة فقط.
import {collection,doc,getDoc as fbGet,getDocs,setDoc as fbSet,updateDoc,deleteDoc,onSnapshot,query,where,writeBatch as fbBatch,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {fltNew,fltHit,fltBar} from "./tzflt.js";
import {zoomOpen} from "./zoom.js";
import {printStmt} from "./cust.js";
import {hpDoc,hpCss} from "./hrprint.js";// 🖨 (v399) قالب الطباعة بالألوان
import {multiPick,saveExtras,loadAtts,putAtt,dropAtt,openRef,attMs} from "./att.js";
import {N,LT,LHINT,LDOC,STG,SN,SK,STL,isDate,addD,diffD,daysOf,today,ymAdd,r2,nextOf,track,lastAt,realDays,leaveBal,svcYears,overlaps,sameEmp,eff,undoOf,undoFor,nrm,plan,paid,nextIns,checks,dmy,mName,telOf,telOk,staffRows,brMatch,noFin,KN,NOTICE,notice,pbOf,PB_MAX,PB_SOON,ENTF,ENT_ROWS,ENT_MAX,entNeed,entEmp,entMiss,entRec,entBad,dayRate,emOk,isDob,RET_MAX,FILEX,NATS,natSa,ibanOf,ibanOk} from "./hrcore.js";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const g=id=>document.getElementById(id);
const V=id=>{const e=g(id);return e?String(e.value||"").trim():""};
const num=s=>{const x=String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٬,\s]/g,"").replace(/٫/g,".");return /^-?\d+(\.\d+)?$/.test(x)?r2(x):NaN};
const clean=(s,n)=>String(s||"").replace(/[<>\u0000-\u001f]/g," ").replace(/\s+/g," ").trim().slice(0,n);
const mny=v=>r2(v).toLocaleString("en-US",{maximumFractionDigits:2});
const ago=t=>{const m=Math.round((Date.now()-N(t))/6e4);return m<1?"الآن":m<60?`منذ ${m} دقيقة`:m<1440?`منذ ${Math.round(m/60)} ساعة`:`منذ ${dN(Math.round(m/1440)).replace("يومان","يومين")}`};
const dtm=t=>{const d=new Date(N(t));return d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"numeric"})+" "+d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})};
const dN=n=>n===1?"يوم واحد":n===2?"يومان":n>=3&&n<=10?n+" أيام":n+" يوماً";const mN=n=>n===1?"شهر واحد":n===2?"شهران":n>=3&&n<=10?n+" أشهر":n+" شهراً";const uD=n=>n>=3&&n<=10?"أيام":n<=2?"يوم":"يوماً";
const H48=48*36e5;
let MINE=new Map(),MREADY=false;// 🙋 (v361) طلباتي
let X=null,UN=[],ON=false,RQ=new Map(),EM=new Map(),ARC=null,DOC=new Map(),FL=new Map(),FX=new Map(),ATT=new Map(),ST=[],STON=false,READY=false;
let UI={tab:"q",fk:"",fs:"mine",q:"",br:"",cm:"",eq:"",ebr:"",eoff:false},DET="",ACT="",BUSY=false,MP=null,FM=null;
const isBr=()=>X&&X.mode==="branch";
const P=k=>!!(X&&X.p&&X.p[k]===true);
const own=()=>!!(X&&X.own);
// 🗂 (v402) أقسام المديول في القائمة الجانبية: القائمة [[المعرّف، الاسم]]، المفتوح الآن، الانتقال (اللوحة تعيد الرسم بعده)
export const hrSubs=()=>!X||isBr()?[]:[["q","الطلبات"],["cal","تقويم الإجازات",own()||P("hr")||P("hs")],["adv","السلف القائمة",own()||P("hr")||P("hf")],["arc","الأرشيف"],["flow","مسار الاعتماد",own()]].filter(t=>t[2]!==false).map(t=>[t[0],t[1]]);
export const hrSub=()=>UI.tab;
// (v441) الفلتر الموحّد للطلبات: FQ (بحث + فترة + نوع + فرع)، والتاريخ حسب FQ.o._dk (ts تاريخ الطلب / lv بداية الإجازة)
const FQ=fltNew();FQ.o._dk="ts";
export function hrGo(v){if(!hrSubs().some(t=>t[0]===v))return;UI.tab=v;FQ.q=""}
const turn=d=>!!d&&STG.indexOf(d.st)>=0&&(own()||P(SK[d.st]))&&!selfReq(d);
const mine=d=>!!d&&STG.indexOf(d.st)>=0&&P(SK[d.st])&&!selfReq(d);
const finSee=()=>own()||P("hf")||P("hr");
const fileSee=()=>own()||P("hr")||P("hv")||P("hf");
// 🙋 (v361) «طلباتي»: طلب قدّمه صاحب الحساب لنفسه (hrq.self = بريده، القسم 000 أو 001، يبدأ عند الموارد البشرية).
//   صاحبه يعامَل مثل الفرع (يعيد الإرسال، يلغي، يؤكد العودة)، ولا يعتمده هو في أي مرحلة ولو كان صاحبها (والقواعد كذلك)
const meE=()=>X&&X.me?String(X.me.e||"").toLowerCase():"";
const selfReq=d=>!!(d&&d.self&&!isBr()&&String(d.self).toLowerCase()===meE());
const hrRole=()=>own()||["hs","hr","hv","hf"].some(P);
const req=d=>isBr()||selfReq(d);
// 🏢 (v337) قسمان بلا حساب فرع في ملفات الموظفين: 000 الإدارة و001 المستودع (نفس كود المستودع WHC في admin.html). لا حساب لهما فلا يقدّمان طلبات من المنصة
const DEP=[["000","الإدارة"],["001","المستودع"]],depN=c=>{const x=DEP.find(d=>d[0]===c);return x?x[1]:""};
const plOpts=v=>{const B=(X&&X.branches?X.branches():[]).map(String).filter(b=>!depN(b.split("-")[0])),o=(c,t,n)=>`<option${n?" data-notr":""} value="${E(c)}"${v===c?" selected":""}>${n?"‎":""}${E(t)}</option>`;return DEP.map(d=>o(d[0],d[1],false)).join("")+B.map(b=>o(b.split("-")[0],b,true)).join("")};
const brName=c=>{const L=(X&&X.branches?X.branches():[]).map(String);return L.find(b=>b.split("-")[0]===c)||c};
const all=()=>[...RQ.values()];
const find=id=>RQ.get(id)||MINE.get(id)||(ARC||[]).find(x=>x.id===id)||DOC.get(id)||null;
const pg=id=>{try{if(X.ping)X.ping(id)}catch(e){}};
const who=()=>({e:X.me.e,n:String(X.me.n||"").slice(0,60)});
const IC={lv:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13.5l7-1.2 3.6-8.1c.3-.7 1-1.2 1.8-1.2.9 0 1.5.9 1.2 1.7L14.4 11l5.1-.9c1-.2 2 .5 2 1.5 0 .8-.5 1.4-1.3 1.6L7 16.7 3.6 15z"/><path d="M4 21h16"/></svg>',
 adv:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/></svg>',
 rs:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H13"/><path d="M16 8l4 4-4 4M10 12h10"/></svg>'};// 🚪 (v398) استقالة
const ICE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5"/></svg>';
const CK='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const CSS=`
.hrs{--hg:#6f7d45;--ha:#b8720f;--hr:#c4362b;--hgs:#e9ecd9;--has:#fff1d6;--hrs:#f8d9d5}
:where([data-theme=dark]) .hrs{--hg:#a4b46e;--ha:#f6c770;--hr:#ec8070;--hgs:#262a1b;--has:#3a2a08;--hrs:#40191a}
.hrs *{box-sizing:border-box}
.hrs-b{font:inherit;font-weight:700;font-size:15px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:10px 16px;min-height:44px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px}
.hrs-b:hover{border-color:var(--acc)}.hrs-b:focus-visible,.hrs-c:focus-visible,.hrs-chip:focus-visible,.hrs-st:focus-visible{outline:3px solid var(--ring);outline-offset:1px}
.hrs-b:disabled{opacity:.5;cursor:default}.hrs-b.p{background:var(--acc);border-color:var(--acc);color:#fff}.hrs-b.ok{background:#6f7d45;border-color:#6f7d45;color:#fff}.hrs-b.bad{color:var(--hr);border-color:color-mix(in srgb,var(--hr) 45%,transparent)}.hrs-b.sm{min-height:36px;padding:5px 12px;font-size:13.5px}
:where([data-theme=dark]) .hrs-b.p,:where([data-theme=dark]) .hrs-b.ok{color:#141015}:where([data-theme=dark]) .hrs-b.ok{background:#a4b46e;border-color:#a4b46e}
.hrs-top{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;margin:0 0 16px}.hrs-top>div{flex:1;min-width:200px}.hrs-top h2{margin:0;font-size:23px;line-height:1.35}.hrs-top p{margin:2px 0 0;color:var(--mut);font-size:14.5px}
.hrs-new{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:0 0 20px}
.hrs-nb{font:inherit;text-align:start;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:18px;padding:18px;cursor:pointer;display:flex;gap:14px;align-items:center;min-height:88px}
.hrs-nb:hover{border-color:var(--acc)}.hrs-nb:focus-visible{outline:3px solid var(--ring)}.hrs-nb>i{flex:none;width:50px;height:50px;border-radius:15px;display:grid;place-items:center;background:color-mix(in srgb,var(--acc) 15%,transparent);color:var(--acc)}
.hrs-nb.adv>i{background:color-mix(in srgb,var(--hg) 18%,transparent);color:var(--hg)}.hrs-nb.rs>i,i.rs{background:color-mix(in srgb,var(--mut) 16%,transparent);color:var(--ink)}.hrs-c.rs .hrs-stub svg{color:var(--mut)}.hrs-nb b{display:block;font-size:17px}.hrs-nb small{display:block;color:var(--mut);font-size:13.5px;line-height:1.5;font-weight:400}
.hrs-h{font-size:15px;font-weight:800;margin:22px 0 10px;display:flex;gap:8px;align-items:center}.hrs-h span{color:var(--mut);font-weight:600}
.hrs-l{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
.hrs-c{font:inherit;color:inherit;text-align:start;width:100%;border:1px solid var(--line);background:var(--card);border-radius:18px;padding:0;cursor:pointer;display:grid;grid-template-columns:132px minmax(0,1fr);overflow:hidden;position:relative}
.hrs-c:hover{border-color:var(--acc)}.hrs-c.me{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}
.hrs-stub{padding:16px 12px;background:var(--soft);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:2px;border-inline-end:2px dashed var(--line);position:relative}
.hrs-stub::before,.hrs-stub::after{content:"";position:absolute;inset-inline-end:-8px;width:14px;height:14px;border-radius:50%;background:var(--bg);border:1px solid var(--line)}.hrs-stub::before{top:-8px}.hrs-stub::after{bottom:-8px}
.hrs-stub svg{color:var(--acc)}.hrs-c.adv .hrs-stub svg{color:var(--hg)}.hrs-stub b{font-size:25px;line-height:1.15;font-weight:800;font-variant-numeric:tabular-nums}.hrs-stub small{font-size:13px;color:var(--mut);line-height:1.5}
.hrs-in{padding:14px 16px;min-width:0}.hrs-r1{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.hrs-r1 b{font-size:16.5px;min-width:0;overflow-wrap:anywhere}.hrs-r1 .hrs-p{margin-inline-start:auto}
.hrs-r2{color:var(--mut);font-size:14px;line-height:1.7;margin:2px 0 12px}
.hrs-p{display:inline-block;border-radius:999px;padding:2px 11px;font-size:13px;font-weight:700;white-space:nowrap;background:color-mix(in srgb,var(--acc) 14%,transparent);color:var(--acc)}
.hrs-p.s-ok,.hrs-p.s-back,.hrs-p.s-end{background:var(--hgs);color:var(--hg)}.hrs-p.s-fix{background:var(--has);color:var(--ha)}.hrs-p.s-no,.hrs-p.s-x{background:var(--hrs);color:var(--hr)}.hrs-p.late{background:var(--hrs);color:var(--hr)}
.hrs-t{display:flex;align-items:flex-start;margin:0;padding:0;list-style:none}.hrs-t li{flex:1;min-width:0;text-align:center;position:relative;font-size:12.5px;color:var(--mut);line-height:1.4}
.hrs-t li::before{content:"";position:absolute;top:11px;inset-inline-start:-50%;width:100%;height:2px;background:var(--line)}.hrs-t li:first-child::before{content:none}.hrs-t li.done::before,.hrs-t li.now::before,.hrs-t li.fix::before,.hrs-t li.no::before{background:var(--hg)}
.hrs-t i{font-style:normal;position:relative;z-index:1;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;margin:0 auto 4px;background:var(--card);border:2px solid var(--line);color:var(--mut);font-size:12px;font-weight:800}
.hrs-t .done i{background:var(--hg);border-color:var(--hg);color:var(--card)}.hrs-t .now i{border-color:var(--acc);color:var(--acc);box-shadow:0 0 0 4px var(--ring)}.hrs-t .now{color:var(--ink);font-weight:700}.hrs-t .fix i{border-color:var(--ha);color:var(--ha);background:var(--has)}.hrs-t .no i{border-color:var(--hr);color:var(--hr);background:var(--hrs)}
.hrs-t.big{margin:6px 0 4px}.hrs-t.big li{font-size:13.5px}.hrs-t.big i{width:34px;height:34px;font-size:15px}.hrs-t.big li::before{top:16px}.hrs-t.big small{display:block;font-size:12px;color:var(--mut);font-weight:400}
.hrs-e{padding:34px 18px;border:1.5px dashed var(--line);border-radius:18px;text-align:center;color:var(--mut);line-height:1.9}.hrs-e b{display:block;color:var(--ink);font-size:16px}
.hrs-pipe{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin:0 0 16px;background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden}
.hrs-st{font:inherit;color:inherit;background:none;border:0;border-inline-end:1px solid var(--line);padding:14px 12px;cursor:pointer;text-align:start;position:relative;min-width:0}.hrs-st:last-child{border-inline-end:0}.hrs-st:hover{background:var(--soft)}
.hrs-st small{display:block;color:var(--mut);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hrs-st b{font-size:27px;line-height:1.2;font-variant-numeric:tabular-nums}.hrs-st em{font-style:normal;font-size:12.5px;font-weight:700;color:var(--hr);margin-inline-start:8px}
.hrs-st.my small::after{content:"دورك";margin-inline-start:6px;background:var(--acc);color:#fff;border-radius:999px;padding:0 8px;font-weight:700;font-size:12px}.hrs-st.on{background:color-mix(in srgb,var(--acc) 12%,transparent)}.hrs-st.on::after{content:"";position:absolute;inset-inline:0;bottom:0;height:3px;background:var(--acc)}
.hrs-warn{background:var(--has);color:var(--ink);border-radius:14px;padding:11px 14px;margin:0 0 14px;font-size:14.5px;line-height:1.8}.hrs-warn button{margin-inline-start:8px}
.hrs-pb{border:1.5px solid var(--line);border-radius:16px;padding:12px 14px;margin:14px 0 6px}.hrs-pb h4{margin:0 0 8px;font-size:16px}.hrs-pbq{display:flex;gap:8px;flex-wrap:wrap;margin:2px 0 10px}.hrs-pbi{font-size:14.5px;line-height:1.8}.hrs-pbh{display:block;color:var(--mut);font-size:13px;margin-top:6px;line-height:1.7}
.hrs-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px}.hrs-chip{font:inherit;font-size:14.5px;font-weight:700;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:7px 15px;min-height:40px;cursor:pointer}.hrs-chip.on{background:var(--ink);color:var(--card);border-color:var(--ink)}.hrs-chip span{opacity:.75;font-variant-numeric:tabular-nums}
.hrs-f{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.hrs-f input{flex:1;min-width:180px}.hrs-f input,.hrs-f select,.hrs-fm input,.hrs-fm select,.hrs-fm textarea{font:inherit;color:var(--ink);background:var(--field);border:1.5px solid transparent;border-radius:12px;padding:10px 12px;min-height:44px;max-width:100%}
.hrs-f input:focus,.hrs-f select:focus,.hrs-fm input:focus,.hrs-fm select:focus,.hrs-fm textarea:focus{outline:0;border-color:var(--acc);box-shadow:0 0 0 3px var(--ring)}
.hrs-f select{max-width:240px}
.hrs-cal{overflow-x:auto;border:1px solid var(--line);border-radius:16px;background:var(--card)}.hrs-cg{display:grid;min-width:720px}.hrs-cg>div{border-bottom:1px solid var(--line);min-height:38px;position:relative}.hrs-cn{position:sticky;inset-inline-start:0;background:var(--card);z-index:2;padding:7px 12px;border-inline-end:1px solid var(--line);font-size:13.5px;line-height:1.4;min-width:0}.hrs-cn small{display:block;color:var(--mut)}
.hrs-cd{font-size:12px;text-align:center;color:var(--mut);padding:6px 0;font-variant-numeric:tabular-nums}.hrs-cd.td{color:var(--acc);font-weight:800}.hrs-cd.fr{background:var(--soft)}.hrs-bar{align-self:center;height:24px;border-radius:8px;background:var(--acc);color:#fff;font-size:12px;line-height:24px;padding:0 8px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;cursor:pointer;border:0;font-family:inherit;text-align:start;margin:7px 2px}.hrs-bar.hw{background:transparent;border:1.5px dashed var(--acc);color:var(--ink);line-height:21px}
.hrs-mo{position:fixed;inset:0;z-index:81;display:none;background:rgba(20,16,21,.5);padding:20px;overflow:auto;overscroll-behavior:contain}.hrs-mo.on{display:block}
.hrs-mo>div{background:var(--card);color:var(--ink);border-radius:22px;width:min(760px,100%);margin:0 auto;box-shadow:0 24px 70px rgba(0,0,0,.35)}
.hrs-mh{display:flex;gap:12px;align-items:center;padding:18px 20px;border-bottom:1px solid var(--line);position:sticky;top:-20px;background:var(--card);border-radius:22px 22px 0 0;z-index:3}.hrs-mh>i{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--acc) 15%,transparent);color:var(--acc)}.hrs-mh>i.adv{background:color-mix(in srgb,var(--hg) 18%,transparent);color:var(--hg)}.hrs-mh>div{flex:1;min-width:0}.hrs-mh h3{margin:0;font-size:18px;line-height:1.4;overflow-wrap:anywhere}.hrs-mh small{color:var(--mut);font-size:13.5px}
.hrs-x{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:var(--soft);color:var(--ink);font-size:20px;cursor:pointer;line-height:1}
.hrs-mb{padding:18px 20px 22px}.hrs-sec{margin:20px 0 0}.hrs-sec>h4{margin:0 0 10px;font-size:15px}
.hrs-dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:0;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden;margin:16px 0 0}.hrs-dl>div{box-shadow:0 0 0 .5px var(--line);padding:10px 14px;min-width:0}.hrs-dl small{display:block;color:var(--mut);font-size:13px}.hrs-dl b{font-size:15.5px;overflow-wrap:anywhere;font-weight:700}.hrs-dl .hw{grid-column:1/-1}.hrs-dl .hw b{font-weight:500;line-height:1.8;white-space:pre-line}
.hrs-tl{list-style:none;margin:0;padding:0}.hrs-tl li{display:flex;gap:12px;padding:0 0 14px;position:relative;font-size:14.5px;line-height:1.6}.hrs-tl li::before{content:"";position:absolute;inset-inline-start:5px;top:16px;bottom:-4px;width:2px;background:var(--line)}.hrs-tl li:last-child::before{content:none}.hrs-tl i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--hg);margin-top:6px;position:relative}.hrs-tl .s-fix i,.hrs-tl .s-un i{background:var(--ha)}.hrs-tl .s-no i,.hrs-tl .s-x i{background:var(--hr)}.hrs-tl small{display:block;color:var(--mut);font-size:13px}.hrs-tl q{display:block;quotes:none;background:var(--soft);border-radius:10px;padding:6px 12px;margin-top:4px;overflow-wrap:anywhere}
.hrs-act{border:1.5px solid var(--acc);border-radius:18px;padding:16px;margin:20px 0 0}.hrs-act>h4{margin:0 0 12px;font-size:16px}.hrs-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.hrs-btns .gw{flex:1;min-width:150px}
.hrs-ck{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:13px;margin:0 0 8px;cursor:pointer;min-height:48px}.hrs-ck:has(input:checked){border-color:var(--hg);background:color-mix(in srgb,var(--hg) 8%,transparent)}.hrs-ck input{width:21px;height:21px;min-height:0;flex:none;margin:2px 0 0;accent-color:var(--hg)}.hrs-ck div{flex:1;min-width:0}.hrs-ck b{font-size:15px;display:block}.hrs-ck small{color:var(--mut);font-size:13.5px;display:block;overflow-wrap:anywhere}.hrs-ck u{flex:none;text-decoration:none;font-size:12.5px;font-weight:700;border-radius:999px;padding:1px 9px;margin-top:2px}.hrs-ck u.c-g{background:var(--hgs);color:var(--hg)}.hrs-ck u.c-a{background:var(--has);color:var(--ha)}.hrs-ck u.c-r{background:var(--hrs);color:var(--hr)}.hrs-ck u.c-n{background:var(--soft);color:var(--mut)}
.hrs-fm label.hl{display:block;font-size:14px;color:var(--mut);margin:14px 0 5px}.hrs-fm input:not([type=checkbox]):not([type=radio]),.hrs-fm select,.hrs-fm textarea{width:100%}.hrs-fm textarea{resize:vertical;min-height:76px}.hrs-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}.hrs-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 12px}
.hrs-ty{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}.hrs-ty label,.hrs-sg label{position:relative;display:flex;align-items:center;gap:8px;border:1.5px solid var(--line);border-radius:13px;padding:10px 12px;min-height:46px;cursor:pointer;font-size:14.5px;font-weight:700}.hrs-ty input,.hrs-sg input{flex:none;width:18px!important;height:18px;min-height:0!important;padding:0!important;margin:0;accent-color:var(--acc);cursor:pointer}.hrs-ty label:has(:checked),.hrs-sg label:has(:checked){border-color:var(--acc);background:color-mix(in srgb,var(--acc) 13%,transparent)}.hrs-ty label:has(:focus-visible),.hrs-sg label:has(:focus-visible){box-shadow:0 0 0 3px var(--ring)}
.hrs-sg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px}.hrs-sg label{justify-content:center;text-align:center}
.hrs-sum{margin:16px 0 0;border-radius:16px;padding:14px 16px;background:var(--soft);display:flex;gap:6px 22px;flex-wrap:wrap;align-items:baseline;font-size:14.5px}.hrs-sum b{font-size:21px;font-variant-numeric:tabular-nums}.hrs-sum .er{color:var(--hr);font-weight:700}
.hrs-ent{margin:14px 0 0;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--card)}.hrs-ent h4{margin:0 0 6px}.hrs-ent h4 small{color:var(--mut);font-weight:400;font-size:13.5px}.hrs-eg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px;margin:0 0 10px}.hrs-eg input:disabled{opacity:.75}.hrs-rq{color:var(--hr);font-style:normal}.hrs-eh{margin:4px 0 10px;color:var(--mut);font-size:14px}
@media (max-width:560px){.hrs-eg{grid-template-columns:minmax(0,1fr)}}
.hrs-ln{display:grid;grid-template-columns:minmax(0,1fr) 150px 44px;gap:8px;margin:0 0 8px}.hrs-ln input{min-height:44px}.hrs-ln .a{direction:ltr;text-align:end}
.hrs-tb{width:100%;border-collapse:collapse;font-size:14.5px}.hrs-tb th{text-align:start;font-size:13px;color:var(--mut);font-weight:600;padding:8px;border-bottom:1px solid var(--line)}.hrs-tb td{padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:middle}.hrs-tb .n{font-variant-numeric:tabular-nums;direction:ltr;text-align:end;white-space:nowrap}.hrs-tb tfoot td{font-weight:800;border:0}
.hrs-tw{overflow-x:auto;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:4px 8px}
.hrs-at{display:flex;gap:8px;flex-wrap:wrap}.hrs-at>span{position:relative;display:inline-flex}.hrs-at button.v{font:inherit;font-size:13px;border:1px solid var(--line);background:var(--soft);color:var(--ink);border-radius:12px;min-height:64px;min-width:64px;max-width:200px;padding:0;overflow:hidden;cursor:pointer}.hrs-at button.v.pf{padding:8px 12px;text-align:start;overflow-wrap:anywhere}.hrs-at img{width:72px;height:72px;object-fit:cover;display:block}.hrs-at .d{position:absolute;top:-6px;inset-inline-end:-6px;width:26px;height:26px;border-radius:50%;border:0;background:var(--hr);color:#fff;cursor:pointer;line-height:1}
.hrs-prog{height:10px;border-radius:999px;background:var(--line);overflow:hidden;margin:8px 0}.hrs-prog i{display:block;height:100%;background:var(--hg)}
.hrs-flow{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}.hrs-fb{border:1px solid var(--line);border-radius:18px;background:var(--card);padding:16px;min-width:0}.hrs-fb h4{margin:0;font-size:16px;display:flex;gap:10px;align-items:center}.hrs-fb h4 i{font-style:normal;flex:none;width:28px;height:28px;border-radius:50%;background:var(--acc);color:#fff;display:grid;place-items:center;font-size:14px}.hrs-fb p{color:var(--mut);font-size:13.5px;line-height:1.7;margin:6px 0 12px}.hrs-fp{display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:6px 10px;margin:0 0 8px;min-height:44px}.hrs-fp div{flex:1;min-width:0;line-height:1.4;overflow-wrap:anywhere}.hrs-fp small{display:block;color:var(--mut);font-size:13px}.hrs-fp button{border:0;background:none;color:var(--hr);font:inherit;font-size:18px;min-width:40px;min-height:40px;cursor:pointer}.hrs-fb select{font:inherit;color:var(--ink);background:var(--field);border:1.5px solid transparent;border-radius:12px;padding:9px 10px;width:100%;min-height:44px}
@media (max-width:640px){.hrs-c{grid-template-columns:minmax(0,1fr)}.hrs-stub{flex-direction:row;justify-content:flex-start;gap:10px;border-inline-end:0;border-bottom:2px dashed var(--line);padding:10px 16px}.hrs-stub::before,.hrs-stub::after{top:auto;bottom:-8px;inset-inline-end:auto}.hrs-stub::before{inset-inline-start:-8px}.hrs-stub::after{inset-inline-end:-8px}.hrs-stub b{font-size:20px}.hrs-new{grid-template-columns:minmax(0,1fr)}.hrs-nb{min-height:72px;padding:14px}
 .hrs-pipe{grid-template-columns:repeat(2,minmax(0,1fr))}.hrs-st:nth-child(2){border-inline-end:0}.hrs-st:nth-child(-n+2){border-bottom:1px solid var(--line)}.hrs-mo{padding:0}.hrs-mo>div{border-radius:0;min-height:100%}.hrs-mh{top:0;border-radius:0;padding:14px 16px;padding-top:calc(14px + env(safe-area-inset-top,0px))}.hrs-mh .hrs-p{white-space:normal;max-width:98px;text-align:center;line-height:1.4}.hrs-mb{padding:14px 16px calc(28px + env(safe-area-inset-bottom,0px))}.hrs-g2,.hrs-g3{grid-template-columns:minmax(0,1fr)}.hrs-ln{grid-template-columns:minmax(0,1fr) 110px 40px}.hrs-f input{flex:1 1 100%}.hrs-f select{max-width:none;flex:1 1 40%}.hrs-btns .hrs-b{flex:1;min-width:130px}
 .hrs-tb.r thead{display:none}.hrs-tb.r,.hrs-tb.r tbody,.hrs-tb.r tr,.hrs-tb.r td{display:block}.hrs-tb.r tr{border-bottom:1px solid var(--line);padding:8px 4px}.hrs-tb.r td{border:0;padding:3px 6px}.hrs-tb.r td::before{content:attr(data-l) " ";color:var(--mut);font-size:13px}}
@media (prefers-reduced-motion:no-preference){.hrs-mo.on>div{animation:hrs-in .22s cubic-bezier(.2,.8,.2,1) both}@keyframes hrs-in{from{opacity:0;transform:translateY(10px)}}}
#bhr{margin-top:20px}#toast{z-index:99!important}.hrs-err{background:var(--hrs);color:var(--hr);border-radius:12px;padding:10px 14px;margin:14px 0 0;font-size:15px;font-weight:700;line-height:1.7}.hrs-nw{white-space:nowrap}
@media print{.hrs-mo{display:none!important}}
html.hrv-open #tzn,html.hrv-open #tzt{visibility:hidden!important;pointer-events:none!important}html.hrv-open,html.hrv-open body{overflow:hidden!important}
.hrs-mo.hrs-pg{background:var(--bg);padding:0;z-index:60;--dp:max(18px,calc((100% - 1220px) / 2))}.hrs-mo.hrs-pg>div{background:none;box-shadow:none;border-radius:0;width:100%;min-height:100%;animation:none}
.hrv-top{position:sticky;top:0;z-index:4;background:var(--card);border-bottom:2px solid var(--acc);padding:9px var(--dp);display:flex;align-items:center;gap:12px}
.hrv-cr{display:flex;flex-direction:column;line-height:1.35;min-width:0;margin-inline-end:auto}.hrv-cr small{color:var(--acc);font-weight:700}.hrv-cr b{font-size:16px;text-align:right}
.hrv-w{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:0;align-items:stretch;padding:14px var(--dp) 44px;filter:drop-shadow(0 14px 22px rgba(58,42,8,.13))}
.hrv-sh{background:var(--card);border:1px solid #b48aab;border-inline-end:0;border-radius:16px;border-start-end-radius:0;border-end-end-radius:0;overflow:hidden;min-width:0}
.hrv-hd{display:flex;gap:12px;align-items:center;background:#5f3a59;color:#fff;padding:20px 22px;min-height:98px;box-sizing:border-box}.hrv-hd>i{flex:none;width:48px;height:48px;border-radius:12px;display:grid;place-items:center;background:#fff1;border:1px solid #e3c8dd;font-style:normal;font-size:22px}
.hrv-hd b{display:block;font-size:17px;overflow-wrap:anywhere}.hrv-hd small{color:#e3c8dd;display:block}.hrv-hd>div{min-width:0}.hrv-no{margin-inline-start:auto;text-align:end;flex:none}.hrv-no bdi{display:block;font-size:24px;font-weight:800;line-height:1.25}
.hrv-lg{background:var(--card);border:1px solid #b48aab;border-inline-start:1px solid var(--line);border-radius:16px;border-start-start-radius:0;border-end-start-radius:0;padding:0 18px 18px;min-width:0}
.hrv-lg h3{margin:0 -18px 12px;padding:22px 18px;min-height:98px;box-sizing:border-box;display:flex;justify-content:space-between;align-items:center;background:#5f3a59;color:#fff;font-size:15px;border:0;border-start-end-radius:15px}.hrv-lg h3 small{color:#e3c8dd;font-weight:700;font-size:12.5px}
.hrv-at{background:var(--soft);border:1px solid #b48aab;border-radius:12px;padding:10px 12px;margin-bottom:14px}.hrv-at h4,.hrv-ah{margin:0 0 8px;font-size:13px;color:#5f3a59;font-weight:800;border:0;padding:0}
:where([data-theme=dark]) .hrv-at h4,:where([data-theme=dark]) .hrv-ah{color:#e3c8dd}:where([data-theme=dark]) .hrv-sh,:where([data-theme=dark]) .hrv-lg,:where([data-theme=dark]) .hrv-at{border-color:#5f3a59}
@media (max-width:1090px){.hrs-mo.hrs-pg{--dp:10px}.hrv-w{grid-template-columns:minmax(0,1fr)}.hrv-sh{border-inline-end:1px solid #b48aab;border-radius:16px 16px 0 0}.hrv-lg{border-top:0;border-inline-start:1px solid #b48aab;border-radius:0 0 16px 16px}.hrv-lg h3{border-radius:0;min-height:0;padding:14px 18px}.hrv-hd{flex-wrap:wrap;padding:16px 14px}.hrv-no bdi{font-size:19px}}
`;
const css=()=>{if(!g("hrs-css")){const s=document.createElement("style");s.id="hrs-css";s.textContent=CSS;document.head.appendChild(s)}};
// (v339، محمد: «مش راضي») رسالة الخطأ كانت تظهر خلف النافذة (toast z 80 ونافذتنا 81): صارت فوقها، ومكتوبة أيضاً داخل النموذج فوق الأزرار حتى يبدأ التصحيح
export function hrToast(toast,mid){return (m,er)=>{toast(m,er);const w=g(mid);if(!w)return;const o=w.querySelector(".hrs-err");if(o)o.remove();if(er!=="er"||!w.classList.contains("on"))return;
 const bs=w.querySelectorAll(".hrs-btns"),act=w.querySelector(".hrs-act .hrs-btns"),b=act||bs[bs.length-1];if(!b)return;const d=document.createElement("div");d.className="hrs-err";d.setAttribute("role","alert");d.textContent=m;b.parentNode.insertBefore(d,b);try{d.scrollIntoView({block:"nearest"})}catch(e){}
 const off=()=>{d.remove();w.removeEventListener("input",off);w.removeEventListener("change",off)};w.addEventListener("input",off);w.addEventListener("change",off)}}
export const hrCss=()=>css();// ⭐ (v335) نفس أنماط hrs- في ev.js
// ctx: {db, toast, mode:"branch"|"wh", code?, brn?, me:{e,n}, own?, p?:{hs,hr,hv,hf}, branches?, ping, redraw?, logo?, badge?}
export function initHr(ctx){
 stopHr();X=Object.assign({},ctx,{toast:hrToast(ctx.toast,"hrm")});css();
 document.addEventListener("click",onClick);document.addEventListener("change",onChange);document.addEventListener("input",onInput);document.addEventListener("keydown",onKey,true);
 if(isBr()){let h=g("bhr");if(!h){h=document.createElement("div");h.id="bhr";h.className="hrs";const w=document.querySelector(".w"),a=g("hist");if(w)w.insertBefore(h,a?a.nextSibling:null)}paint()}
 start();
}
export function stopHr(){
 if(PI)clearInterval(PI);PI=0;PB=0;AGAIN=0;OLD=0;LASTJ="";SEQ=0;document.removeEventListener("visibilitychange",onVis);
 UN.forEach(f=>{try{f()}catch(e){}});UN=[];ON=false;READY=false;RQ=new Map();MINE=new Map();MREADY=false;EM=new Map();ARC=null;DOC=new Map();FL=new Map();FX=new Map();ATT=new Map();ST=[];STON=false;DET="";ACT="";BUSY=false;MP=null;FM=null;FLQ=0;FLP=0;LINK.clear();
 UI={tab:"q",fk:"",fs:"mine",q:"",br:"",cm:"",eq:"",ebr:"",eoff:false};
 document.removeEventListener("click",onClick);document.removeEventListener("change",onChange);document.removeEventListener("input",onInput);document.removeEventListener("keydown",onKey,true);
 const h=g("bhr");if(h)h.remove();const m=g("hrm");if(m)m.remove();X=null}
// 🗄 (v380) البيانات صارت جداول حقيقية app.hr_* في القاعدة: القراءة بـ rpc hr_data() عند الفتح وكل 30 ثانية وبعد كل حفظ من هنا (بدل الاستماع اللحظي)،
// والمستند الواحد (طلب، ملف، تصفية) بـ rpc hr_one(). الكتابة بنفس المسارات ونفس القواعد. لو قواعد v380 لم تُلصق بعد (الدالة غير موجودة) نرجع للقراءة القديمة كما كانت.
let PI=0,PB=0,AGAIN=0,OLD=0,LASTJ="",SEQ=0;
const onVis=()=>{if(X&&!OLD&&!document.hidden)pull()};
const noFn=e=>/PGRST202|Could not find the function/i.test(String(e&&e.code||"")+" "+String(e&&e.message||""));
function start(){
 if(ON||!X)return;ON=true;
 pull();let PN=0;PI=setInterval(()=>{if(!X||OLD||document.hidden)return;PN++;if(X.active&&!X.active()&&PN%3)return;pull()},30000);/* ⚡ (v403) القسم مقفول: كل 90 ثانية بدل 30 (للعدّاد فقط) */document.addEventListener("visibilitychange",onVis);
 if(!isBr()&&!hrRole())return;// حساب بلا دور في القسم: طلباته فقط
 if(!isBr()&&(own()||P("hr")))needPb();// ⏳ (v364) عدّاد فترات التجربة يحتاج ملفات الموظفين من البداية (hrfile فقط، الأرشيف يبقى عند فتح التبويب)
 if(!isBr()&&own()){STON=true;UN.push(onSnapshot(collection(X.db,"staff"),s=>{ST=s.docs.map(d=>Object.assign({id:d.id},d.data()));if(UI.tab==="flow"||UI.tab==="q")paint()},()=>{}))}
}
function apply(j){
 const q=j.q&&typeof j.q==="object"?j.q:{},em=j.emp&&typeof j.emp==="object"?j.emp:{},me=meE(),br=isBr();
 if(!br&&X.self&&me){MREADY=true;MINE=new Map();Object.keys(q).forEach(id=>{const d=q[id];if(d&&d.self===me)MINE.set(id,Object.assign({id:id},d))})}
 if(br||hrRole()){READY=true;RQ=new Map();Object.keys(q).forEach(id=>{const d=q[id];if(d&&(br||d.o===1))RQ.set(id,Object.assign({id:id},d))});
  EM=new Map();Object.keys(em).forEach(id=>{if(em[id])EM.set(id,Object.assign({id:id},em[id]))})}
 live()}
async function pull(){
 const c=X;if(!c||OLD)return;if(PB){AGAIN=1;return}PB=1;AGAIN=0;const q0=SEQ;
 try{
  const cl=c.db&&c.db.c;if(!cl||!cl.rpc)throw new Error("no client");
  const r=await withTimeout(cl.rpc("hr_data"),20000);if(X!==c)return;
  if(r&&r.error){if(noFn(r.error)){OLD=1;legacy();return}throw r.error}
  if(q0!==SEQ){AGAIN=1;return}
  const j=(r&&r.data)||{},k=JSON.stringify(j);if(k===LASTJ&&(READY||MREADY))return;LASTJ=k;apply(j);
 }catch(e){if(X===c&&!OLD&&!READY&&!MREADY){if(isBr()||hrRole())READY=true;MREADY=true;if(isBr())X.toast("تعذّرت قراءة الطلبات. ربما لم تُحدَّث القواعد بعد","er");paint()}}
 finally{if(X===c){PB=0;if(AGAIN&&!OLD)setTimeout(pull,0)}}}
// كل حفظ من هنا: القراءة التي بدأت قبله تُرمى، وبعده قراءة جديدة فوراً (كانت تصل لحظياً قبل v380)
const wtrack=p=>{SEQ++;const c=X,fin=()=>{SEQ++;if(X===c&&!OLD){LASTJ="";pull()}};return Promise.resolve(p).then(v=>{fin();return v},e=>{fin();throw e})};
const setDoc=(...a)=>wtrack(fbSet(...a));
const writeBatch=db=>{const b=fbBatch(db),go=b.commit.bind(b);b.commit=()=>wtrack(go());return b};
// مستند واحد من الجداول بنفس صلاحية القراءة (كان يُقرأ من docs مباشرة)
const getDoc=r=>{const p=String(r&&r.path||"").split("/"),c=X,cl=c&&c.db&&c.db.c;
 if(OLD||!cl||!cl.rpc||p.length!==2||!/^(hrq|hrx|hremp|hrfile)$/.test(p[0]))return fbGet(r);
 return cl.rpc("hr_one",{p_c:p[0],p_i:p[1]}).then(x=>{if(x&&x.error){if(noFn(x.error))return fbGet(r);throw x.error}const d=x&&x.data&&typeof x.data==="object"?x.data:null;return {id:p[1],exists:()=>!!d,data:()=>d||undefined}})};
// القراءة القديمة (قبل لصق قواعد v380): استماع لحظي
function legacy(){
 if(!X)return;
 if(!isBr()&&X.self&&meE())UN.push(onSnapshot(query(collection(X.db,"hrq"),where("self","==",meE())),s=>{MREADY=true;MINE=new Map();s.docs.forEach(d=>MINE.set(d.id,Object.assign({id:d.id},d.data())));live()},()=>{MREADY=true;paint()}));
 if(!isBr()&&!hrRole())return;// حساب بلا دور في القسم: طلباته فقط
 const qr=isBr()?query(collection(X.db,"hrq"),where("br","==",X.code)):query(collection(X.db,"hrq"),where("o","==",1));
 const qe=isBr()?query(collection(X.db,"hremp"),where("br","==",X.code)):collection(X.db,"hremp");
 UN.push(onSnapshot(qr,s=>{READY=true;RQ=new Map();s.docs.forEach(d=>RQ.set(d.id,Object.assign({id:d.id},d.data())));live()},()=>{READY=true;if(X&&isBr())X.toast("تعذّرت قراءة الطلبات. ربما لم تُحدَّث القواعد بعد","er");paint()}));
 UN.push(onSnapshot(qe,s=>{EM=new Map();s.docs.forEach(d=>EM.set(d.id,Object.assign({id:d.id},d.data())));paint()},()=>{}));
}
function live(){paint();if(X&&X.badge)X.badge();if(DET&&find(DET))paintDet()}
function paint(){if(!X)return;if(isBr()){const h=g("bhr");if(h){h.innerHTML=branchHtml();h.dataset.n=String(all().filter(d=>d.st==="fix").length)}}else if(X.redraw&&X.active&&X.active())X.redraw()}
// عدّاد القائمة: ما ينتظر المستخدم نفسه. الأدمن ومالك النظام: ما تأخر أكثر من يومين في أي مرحلة (وما أُسند لهما صراحةً)
export const hrCount=()=>all().filter(d=>STG.indexOf(d.st)>=0&&(mine(d)||(own()&&Date.now()-lastAt(d)>H48))).length;
const lateBack=d=>d.k==="lv"&&d.st==="ok"&&today()>addD(d.to,3);
// ---------- عناصر مشتركة ----------
const trackHtml=(d,big)=>`<ol class="hrs-t${big?" big":""}">${track(d).map((s,i)=>`<li class="${s.s}"><i>${s.s==="done"?CK:s.s==="no"?"✕":s.s==="fix"?"↩":i+1}</i>${E(SN[s.k])}${big&&s.at?`<small data-notr dir="ltr">${E(dtm(s.at).slice(0,5))}</small>`:""}</li>`).join("")}</ol>`;
const ttl=d=>d.k==="lv"?"إجازة "+(LT[d.t]||""):KN[d.k]||"سلفة";
const pill=d=>`<span class="hrs-p s-${E(d.st)}">${E(d.k==="rs"&&d.st==="ok"?(today()>d.to?"انتهت خدمته":"معتمدة"):d.k==="adv"&&d.st==="ok"?"صُرفت، قيد السداد":d.k==="lv"&&d.st==="ok"?(today()<d.from?"معتمدة":today()>d.to?"بانتظار تأكيد العودة":"في إجازة الآن"):STL[d.st]||d.st)}</span>`;
function card(d){
 const p=d.k==="adv"?plan(d):null,wait=STG.indexOf(d.st)>=0,late=wait&&Date.now()-lastAt(d)>H48;
 const fx=d.st==="fix"||d.st==="no"?eff(d.h).filter(x=>x.to===d.st).pop()||null:null;
 return `<button type="button" class="hrs-c ${d.k}${mine(d)?" me":""}" data-hr="open" data-i="${E(d.id)}"><span class="hrs-stub">${IC[d.k]}${d.k==="lv"?`<b data-notr>${N(d.days)}</b><small>${uD(N(d.days))}</small><small data-notr dir="ltr">${E(dmy(d.from).slice(0,5))} – ${E(dmy(d.to).slice(0,5))}</small>`:d.k==="rs"?`<small>آخر يوم</small><b data-notr dir="ltr" style="font-size:17px">${E(dmy(d.to).slice(0,5))}</b><small data-notr dir="ltr">${E(dmy(d.to).slice(6))}</small>`:`<b data-notr>${mny(p.amt)}</b><small>ريال</small><small>${mN(p.ins)}</small>`}</span>
 <span class="hrs-in"><span class="hrs-r1"><b data-notr>${E(d.en)}</b>${pill(d)}</span><span class="hrs-r2" style="display:block">${E(ttl(d))}${isBr()?"":` · <bdi class="hrs-nw" data-notr dir="ltr">${E(d.brn)}</bdi>`} · <bdi class="hrs-nw" data-notr dir="ltr">${E(d.no)}</bdi>${wait?` · <span${late?' class="hrs-p late"':""}>${E(ago(lastAt(d)))}</span>`:""}${fx?`<span style="display:block">السبب: <span data-notr>${E(fx.nt||"")}</span></span>`:""}</span>${trackHtml(d)}</span></button>`;
}
const list=L=>`<div class="hrs-l">${L.map(card).join("")}</div>`;
const byNew=(a,b)=>N(b.ts)-N(a.ts);
// ---------- صفحة الفرع ----------
function branchHtml(){
 const L=all().sort(byNew),fix=L.filter(d=>d.st==="fix"),act=L.filter(d=>STG.indexOf(d.st)>=0),on=L.filter(d=>d.st==="ok"&&d.o),old=L.filter(d=>!d.o&&d.st!=="fix");
 const sec=(t,A)=>A.length?`<h3 class="hrs-h">${t} <span data-notr>${A.length}</span></h3>${list(A)}`:"";
 return `<div class="hrs-top"><div><h2>خدمات الموظفين</h2><p>قدّم طلب الإجازة أو السلفة من هنا وتابع مراحله حتى الصرف.</p></div></div>
 <div class="hrs-new"><button type="button" class="hrs-nb" data-hr="newlv"><i>${IC.lv}</i><span><b>طلب إجازة</b><small>سنوية، مرضية، اضطرارية، زواج وغيرها</small></span></button><button type="button" class="hrs-nb adv" data-hr="newadv"><i>${IC.adv}</i><span><b>طلب سلفة</b><small>اختر المبلغ وعدد أشهر السداد</small></span></button><button type="button" class="hrs-nb rs" data-hr="newrs"><i>${IC.rs}</i><span><b>طلب استقالة</b><small>آخر يوم عمل وسبب الاستقالة وخطابها</small></span></button></div>
 ${sec("تحتاج استكمالاً منك",fix)}${sec("قيد الاعتماد",act)}${sec("معتمدة وجارية",on)}${old.length?`<h3 class="hrs-h">السابقة <span data-notr>${old.length}</span></h3>${list(old.slice(0,UI.more?200:6))}${old.length>6&&!UI.more?`<p style="text-align:center"><button type="button" class="hrs-b" data-hr="more">عرض الكل</button></p>`:""}`:""}
 ${L.length?"":READY?`<div class="hrs-e"><b>لا طلبات بعد</b>المسار: مشرف الفروع، ثم الموارد البشرية، ثم التأشيرات عند السفر، ثم المالية للتصفية والصرف.</div>`:`<div class="hrs-e">جارٍ التحميل…</div>`}`;
}
// ---------- 🙋 (v361) طلباتي (لوحة المستودع، لكل حساب) ----------
export const hrMyCount=()=>[...MINE.values()].filter(d=>d.st==="fix").length;
export function myView(){
 if(!X||isBr())return "";
 const L=[...MINE.values()].sort(byNew),fix=L.filter(d=>d.st==="fix"),act=L.filter(d=>STG.indexOf(d.st)>=0),on=L.filter(d=>d.st==="ok"&&d.o),old=L.filter(d=>!d.o&&d.st!=="fix");
 const sec=(t,A)=>A.length?`<h3 class="hrs-h">${t} <span data-notr>${A.length}</span></h3>${list(A)}`:"";
 return `<div class="hrs"><div class="hrs-top"><div><h2>طلباتي</h2><p>قدّم طلب إجازة أو سلفة لنفسك وتابع مراحله حتى الصرف.</p></div></div>
 <div class="hrs-new"><button type="button" class="hrs-nb" data-hr="mylv"><i>${IC.lv}</i><span><b>طلب إجازة</b><small>سنوية، مرضية، اضطرارية، زواج وغيرها</small></span></button><button type="button" class="hrs-nb adv" data-hr="myadv"><i>${IC.adv}</i><span><b>طلب سلفة</b><small>اختر المبلغ وعدد أشهر السداد</small></span></button><button type="button" class="hrs-nb rs" data-hr="myrs"><i>${IC.rs}</i><span><b>طلب استقالة</b><small>آخر يوم عمل وسبب الاستقالة وخطابها</small></span></button></div>
 ${sec("تحتاج استكمالاً منك",fix)}${sec("قيد الاعتماد",act)}${sec("معتمدة وجارية",on)}${old.length?`<h3 class="hrs-h">السابقة <span data-notr>${old.length}</span></h3>${list(old.slice(0,UI.more?200:6))}${old.length>6&&!UI.more?`<p style="text-align:center"><button type="button" class="hrs-b" data-hr="more">عرض الكل</button></p>`:""}`:""}
 ${L.length?"":MREADY?`<div class="hrs-e"><b>لا طلبات بعد</b>${X.be?"المسار: مشرف الفروع، ثم ":"المسار: "}الموارد البشرية، ثم التأشيرات عند السفر، ثم المالية للتصفية والصرف. لا يعتمد أحد طلبه بنفسه.</div>`:`<div class="hrs-e">جارٍ التحميل…</div>`}</div>`;
}
// ---------- اللوحة: الطلبات ----------
const holders=k=>ST.filter(s=>s.enabled===true&&s.p&&s.p[k]===true);
export function hrView(){
 if(!X||isBr())return "";
 const L=all().filter(d=>STG.indexOf(d.st)>=0),my=L.filter(mine);
 if(UI.tab==="q"&&UI.fs==="mine"&&!STG.some(s=>P(SK[s])))UI.fs="";
 const T=[["q","الطلبات",L.length],["cal","تقويم الإجازات",0,own()||P("hr")||P("hs")],["adv","السلف القائمة",all().filter(d=>d.k==="adv"&&d.st==="ok").length,own()||P("hr")||P("hf")],["arc","الأرشيف",0],["flow","مسار الاعتماد",0,own()]].filter(t=>t[3]!==false);
 const miss=own()&&ST.length?STG.filter(s=>!holders(SK[s]).length):[];
 return `<div class="hrs">${miss.length&&UI.tab!=="flow"?`<div class="hrs-warn">لا يوجد موظف معيّن لمرحلة: <b>${miss.map(s=>SN[s]).join("، ")}</b>. طلباتها تصل إليك حتى تعيّن مسؤولها.<button type="button" class="hrs-b sm" data-hr="tab" data-v="flow">تعيين المسؤولين</button></div>`:""}
 <div class="hrs-tabs" role="tablist">${T.map(t=>`<button type="button" role="tab" aria-selected="${UI.tab===t[0]}" class="hrs-chip${UI.tab===t[0]?" on":""}" data-hr="tab" data-v="${t[0]}">${t[1]}${t[2]?` <span data-notr>${t[2]}</span>`:""}</button>`).join("")}</div>
 ${UI.tab==="q"?qView(L,my):UI.tab==="cal"?calView():UI.tab==="adv"?advView():UI.tab==="arc"?arcView():flowView()}</div>`;
}
const filt=(L,noD)=>L.filter(d=>fltHit(noD?Object.assign({},FQ,{f:"",t:""}):FQ,{t:[d.en,d.no,d.brn,d.br,d.eno,d.job,d.amt],d:FQ.o._dk==="lv"?d.from:d.ts,o:{k:d.k,br:d.br}}));
function filters(id,noD){const B=(X.branches?X.branches():[]);
 return fltBar("hr",FQ,{ph:"ابحث باسم الموظف أو رقم الطلب أو الرقم الوظيفي",d:noD?false:FQ.o._dk==="lv"?"بداية الإجازة":"تاريخ الطلب",sel:[noD?null:{k:"_dk",l:"حسب تاريخ الطلب",v:[["ts","حسب تاريخ الطلب",1],["lv","حسب بداية الإجازة",1]]},{k:"k",l:"كل الأنواع",v:[["lv","الإجازات",1],["adv","السلف",1],["rs","الاستقالات",1]]},{k:"br",l:"كل الفروع",v:B.map(b=>[String(b).split("-")[0],"\u200e"+b])}]},paint)}
function qView(L,my){
 const A=all(),F=filt(UI.fs==="mine"?my:STG.indexOf(UI.fs)>=0?L.filter(d=>d.st===UI.fs):UI.fs==="fix"?A.filter(d=>d.st==="fix"):UI.fs==="out"?A.filter(d=>d.k==="lv"&&d.st==="ok"):L).sort((a,b)=>lastAt(a)-lastAt(b));
 const out=A.filter(d=>d.k==="lv"&&d.st==="ok"),fix=A.filter(d=>d.st==="fix"),lb=out.filter(lateBack);
 const vis=s=>own()||P("hr")||P("hs")||P(SK[s]);
 return `<div class="hrs-pipe" style="grid-template-columns:repeat(${STG.filter(vis).length>1?"auto-fit,minmax(150px,1fr)":"1,minmax(0,1fr)"})">${STG.filter(vis).map(s=>{const l=L.filter(d=>d.st===s),lt=l.filter(d=>Date.now()-lastAt(d)>H48).length;return `<button type="button" class="hrs-st${P(SK[s])?" my":""}${UI.fs===s?" on":""}" data-hr="fs" data-v="${s}" aria-pressed="${UI.fs===s}"><small>${SN[s]}</small><b data-notr>${l.length}</b>${lt?`<em>${lt} متأخر</em>`:""}</button>`}).join("")}</div>
 <div class="hrs-tabs">${my.length||UI.fs==="mine"?`<button type="button" class="hrs-chip${UI.fs==="mine"?" on":""}" data-hr="fs" data-v="mine">تنتظر إجراءك <span data-notr>${my.length}</span></button>`:""}<button type="button" class="hrs-chip${UI.fs===""?" on":""}" data-hr="fs" data-v="">كل الجارية <span data-notr>${L.length}</span></button>${fix.length?`<button type="button" class="hrs-chip${UI.fs==="fix"?" on":""}" data-hr="fs" data-v="fix">عند الفرع للاستكمال <span data-notr>${fix.length}</span></button>`:""}${out.length?`<button type="button" class="hrs-chip${UI.fs==="out"?" on":""}" data-hr="fs" data-v="out">إجازات معتمدة <span data-notr>${out.length}</span></button>`:""}</div>
 ${lb.length?`<div class="hrs-warn">تجاوزوا موعد العودة بأكثر من 3 أيام ولم يؤكد الفرع عودتهم: <b data-notr>${E(lb.map(d=>d.en).slice(0,6).join("، "))}</b></div>`:""}
 ${filters("hrq-s")}${F.length?list(F):`<div class="hrs-e"><b>${READY?(UI.fs==="mine"?"لا شيء ينتظر إجراءك":"لا طلبات هنا"):"جارٍ التحميل…"}</b>${READY&&UI.fs==="mine"?"يصلك إشعار فور وصول طلب إلى مرحلتك.":""}</div>`}`;
}
function calView(){
 const ym=UI.cm||today().slice(0,7),first=ym+"-01",nx=ymAdd(ym,1)+"-01",n=diffD(first,nx),td=today();
 const L=filt(all().concat(ARC||[]),true).filter((d,i,a)=>a.findIndex(x=>x.id===d.id)===i&&d.k==="lv"&&["no","x","fix"].indexOf(d.st)<0&&d.from<nx&&d.to>=first).sort((a,b)=>a.br.localeCompare(b.br)||a.from.localeCompare(b.from));
 const days=[...Array(n)].map((_,i)=>addD(first,i));
 const row=d=>{const s=Math.max(0,diffD(first,d.from)),e=Math.min(n-1,diffD(first,d.to)),ov=overlaps(d,L).length;return `<div class="hrs-cn" style="grid-column:1"><b data-notr>${E(d.en)}</b><small data-notr>‎${E(brName(d.br))}${ov?" ⚠️":""}</small></div><div style="grid-column:2/-1;display:grid;grid-template-columns:repeat(${n},minmax(0,1fr))"><button type="button" class="hrs-bar${STG.indexOf(d.st)>=0?" hw":""}" style="grid-column:${s+1}/${e+2}" data-hr="open" data-i="${E(d.id)}" title="${E(d.en)}">${E(LT[d.t]||"")} · ${dN(N(d.days))}</button></div>`};
 return `<div class="hrs-f"><button type="button" class="hrs-b sm" data-hr="cm" data-v="${ymAdd(ym,-1)}" aria-label="الشهر السابق">›</button><b style="align-self:center;min-width:130px;text-align:center">${E(mName(ym))}</b><button type="button" class="hrs-b sm" data-hr="cm" data-v="${ymAdd(ym,1)}" aria-label="الشهر التالي">‹</button></div>${filters("hrc-s")}
 ${L.length?`<div class="hrs-cal"><div class="hrs-cg" style="grid-template-columns:170px repeat(${n},minmax(22px,1fr))"><div class="hrs-cn">الموظف</div>${days.map(x=>`<div class="hrs-cd${x===td?" td":""}${new Date(x+"T12:00:00").getDay()===5?" fr":""}" data-notr>${+x.slice(8)}</div>`).join("")}${L.map(row).join("")}</div></div><p style="color:var(--mut);font-size:13.5px">المتصل: معتمدة. المتقطع: قيد الاعتماد. ⚠️ زميلان أو أكثر من نفس الفرع في الوقت نفسه.</p>`:`<div class="hrs-e"><b>لا إجازات في هذا الشهر</b></div>`}`;
}
function advView(){
 const L=filt(all().filter(d=>d.k==="adv"&&d.st==="ok")).sort(byNew);L.forEach(d=>needFx(d.id));
 const tot=L.reduce((a,d)=>a+plan(d).amt,0),pd=L.reduce((a,d)=>a+paid(FX.get(d.id)),0);
 return `${filters("hra-s")}${L.length?`<div class="hrs-sum" style="margin:0 0 14px"><span>إجمالي السلف القائمة <b data-notr>${mny(tot)}</b></span><span>سُدِّد <b data-notr>${mny(pd)}</b></span><span>المتبقي <b data-notr>${mny(tot-pd)}</b> ريال</span></div><div class="hrs-tw"><table class="hrs-tb r"><thead><tr><th>الموظف</th><th>الفرع</th><th>السلفة</th><th>سُدِّد</th><th>المتبقي</th><th>القسط التالي</th><th></th></tr></thead><tbody>${L.map(d=>{const x=FX.get(d.id)||null,p=plan(d),ni=nextIns(d,x);return `<tr><td><b data-notr>${E(d.en)}</b></td><td data-l="الفرع" data-notr>‎${E(d.brn)}</td><td class="n" data-l="السلفة">${mny(p.amt)}</td><td class="n" data-l="سُدِّد">${mny(paid(x))}</td><td class="n" data-l="المتبقي">${mny(ni.left)}</td><td data-l="القسط التالي">${ni.left>0?`<span data-notr>${mny(ni.a)}</span> · ${E(mName(ni.m))}`:"—"}</td><td><button type="button" class="hrs-b sm" data-hr="open" data-i="${E(d.id)}">فتح</button></td></tr>`}).join("")}</tbody></table></div>`:`<div class="hrs-e"><b>لا سلف قائمة</b></div>`}`;
}
function arcView(){
 if(!ARC){loadArc();return `<div class="hrs-e">جارٍ التحميل…</div>`}
 const L=filt(ARC.filter(d=>N(d.upd)>Date.now()-366*864e5)).sort((a,b)=>lastAt(b)-lastAt(a));
 return `${filters("hrr-s")}<div class="hrs-f"><button type="button" class="hrs-b sm" data-hr="csv">⬇️ إكسل</button><span style="align-self:center;color:var(--mut);font-size:14px">المنتهية خلال آخر 12 شهراً: ${L.length}</span></div>${L.length?list(L.slice(0,120)):`<div class="hrs-e"><b>لا طلبات منتهية</b></div>`}`;
}
async function loadArc(){if(ARC!==null&&ARC!==undefined)return;ARC=[];try{const s=await getDocs(query(collection(X.db,"hrq"),where("o","==",0)));if(!X)return;ARC=s.docs.map(d=>Object.assign({id:d.id},d.data()))}catch(e){if(X)X.toast("تعذّرت قراءة الأرشيف","er")}paint()}
const FT={sup:["اعتماد أول لكل طلب يصل من الفروع","hs"],hr:["التدقيق في الرصيد والمستندات، وتحديد الحاجة إلى تأشيرة وتصفية","hr"],vf:["سداد رسوم تأشيرة الخروج والعودة قبل إصدارها","hf"],visa:["إصدار تأشيرة الخروج والعودة لمن يسافر خارج المملكة","hv"],fin:["تصفية المستحقات وصرف المبلغ وتسجيل أقساط السلف","hf"]};
const SUG={hs:/مشرف/,hr:/موارد|بشري|شؤون|HR/i,hv:/تأشير|تاشير|جواز|معقب/,hf:/مالي|محاسب|رواتب/};
function flowView(){
 const all=ST.filter(s=>s.enabled===true).sort((a,b)=>String(a.name||"").localeCompare(String(b.name||""),"ar"));
 return `<p style="margin:0 0 14px;color:var(--mut);line-height:1.9">عيّن مسؤول كل مرحلة. من تعيّنه يظهر له القسم ويصله إشعار بكل طلب يصل إلى مرحلته، وتبقى هذه الصلاحيات ظاهرة أيضاً في «الصلاحيات».</p><div class="hrs-flow">${STG.map((s,i)=>{const k=SK[s],H=holders(k),R=all.filter(x=>!(x.p&&x.p[k]===true)),sg=R.filter(x=>SUG[k].test(String(x.t||"")+" "+String(x.k||"")));
  const pr=x=>x.co===true&&!X.root;return `<section class="hrs-fb"><h4><i data-notr>${i+1}</i>${SN[s]}</h4><p>${FT[s][0]}</p>${H.map(x=>`<div class="hrs-fp"><div><b data-notr>${E(x.name||x.id)}</b>${x.t||x.k?`<small data-notr>${E(x.t||x.k)}</small>`:""}</div>${pr(x)?"":`<button type="button" data-hr="unset" data-k="${k}" data-e="${E(x.id)}" aria-label="إزالة ${E(x.name||"")}">✕</button>`}</div>`).join("")||`<div class="hrs-fp" style="border-style:dashed"><div style="color:var(--hr)">لا أحد بعد</div></div>`}
  ${sg.slice(0,3).map(x=>pr(x)?"":`<button type="button" class="hrs-b sm" style="width:100%;margin:0 0 8px" data-hr="set" data-k="${k}" data-e="${E(x.id)}">تعيين <span data-notr>${E(x.name||x.id)}</span></button>`).join("")}
  <select data-hrset="${k}" aria-label="إضافة مسؤول: ${SN[s]}"><option value="">إضافة شخص…</option>${R.filter(x=>!pr(x)).map(x=>`<option data-notr value="${E(x.id)}">${E(x.name||x.id)}${x.t?" · "+E(x.t):""}</option>`).join("")}</select></section>`}).join("")}</div>
  <p style="color:var(--mut);font-size:14px;line-height:1.9">«قسم الموارد البشرية» هو كل من يُعيَّن في الموارد البشرية أو التأشيرات، ويرى «ملفات الموظفين». الأدمن ومالك النظام يستطيعان اعتماد أي مرحلة عند غياب صاحبها، ويُسجَّل ذلك باسمهما.</p>`;
}
async function setPerm(k,e,on){const s=ST.find(x=>x.id===e);if(!s||!own())return;
 if(!on&&!confirm(`إزالة ${s.name||e} من مرحلة ${SN[STG.slice().reverse().find(x=>SK[x]===k)]}؟`))return;
 try{await withTimeout(updateDoc(doc(X.db,"staff",e),{["p."+k]:on}),15000);X.toast(on?"✅ عُيِّن "+(s.name||""):"أُزيل "+(s.name||""))}catch(x){fail(x)}}
// ---------- ملفات الموظفين ----------
// ⏳ (v364) فترة التجربة: من تحتاج انتباه الموارد (على رأس العمل، 14 يوماً أو أقل أو انتهت بلا قرار)، والعدّاد لمن يقرر فقط (المالك وp.hr)
const pbSoon=()=>{const td=today();return [...EM.values()].filter(e=>e.on===true).map(e=>({e,p:pbOf(FL.get(e.id),td)})).filter(x=>x.p&&x.p.soon)};
export const hrPbCount=()=>X&&!isBr()&&(own()||P("hr"))?pbSoon().length:0;
const pbLeft=p=>p.st==="ok"?"ثُبِّت الموظف":p.st==="no"?"لم يجتز التجربة":p.st==="due"?"انتهت فترة التجربة · بانتظار القرار":p.st==="wait"?`تبدأ <span data-notr dir="ltr">${E(dmy(p.s))}</span>`:p.rem===1?"اليوم آخر يوم فيها":`باقٍ <b data-notr>${p.rem}</b> ${uD(p.rem)}`;
const pbTag=p=>!p?"—":`<span class="hrs-p${p.st==="ok"?" s-ok":p.st==="no"||p.st==="due"?" s-no":p.soon?" s-fix":""}">${pbLeft(p)}</span>`;
export function hrEmpView(){
 if(!X||isBr())return "";const ed=own()||P("hr"),td=today();
 const L=[...EM.values()].filter(e=>(UI.eoff||e.on===true)&&(!UI.ebr||e.br===UI.ebr)&&(!UI.eq||nrm([e.n,e.no,e.job,(FL.get(e.id)||{}).mob].join(" ")).indexOf(nrm(UI.eq))>=0)).sort((a,b)=>a.br.localeCompare(b.br)||String(a.n).localeCompare(String(b.n),"ar"));
 needFiles();const soon=L.map(e=>({e,f:FL.get(e.id)})).filter(x=>x.f&&[x.f.iq,x.f.ps].some(v=>isDate(v)&&diffD(td,v)<60));
 const pbs=ed?pbSoon():[];
 const exp=v=>!isDate(v)?"—":`<span data-notr dir="ltr"${diffD(td,v)<0?' class="hrs-p s-no"':diffD(td,v)<60?' class="hrs-p s-fix"':""}>${E(dmy(v))}</span>`;
 return `<div class="hrs"><div class="hrs-top"><div><h2>ملفات الموظفين</h2><p>تُستعمل لحساب رصيد الإجازات والتأكد من الجواز والإقامة عند كل طلب.</p></div>${ed?`<div class="hrs-btns" style="margin:0"><button type="button" class="hrs-b p" data-hr="emnew">➕ موظف جديد</button>${X.sheets?`<button type="button" class="hrs-b" data-hr="emimp">📥 استيراد من إكسل</button><input type="file" id="hre-f" accept=".xlsx,.csv" hidden>`:""}</div>`:""}</div>
 ${soon.length?`<div class="hrs-warn">جواز أو إقامة تنتهي خلال 60 يوماً أو انتهت: <b data-notr>${E(soon.map(x=>x.e.n).slice(0,8).join("، "))}</b>${soon.length>8?` +${soon.length-8}`:""}</div>`:""}
 ${pbs.length?`<div class="hrs-warn"><span aria-hidden="true">⏳</span> <span>فترة تجربة تنتهي خلال 14 يوماً أو انتهت بلا قرار:</span> <b data-notr>${E(pbs.map(x=>x.e.n).slice(0,8).join("، "))}</b>${pbs.length>8?` +${pbs.length-8}`:""}</div>`:""}
 <div class="hrs-f"><input id="hre-s" type="search" data-hrf="eq" value="${E(UI.eq)}" placeholder="ابحث بالاسم أو الرقم الوظيفي أو الجوال" aria-label="بحث" autocomplete="off"><select data-hrf="ebr" aria-label="الفرع أو القسم"><option value="">كل الفروع والأقسام</option>${plOpts(UI.ebr)}</select><button type="button" class="hrs-chip${UI.eoff?" on":""}" data-hr="eoff" aria-pressed="${UI.eoff}">مع غير النشطين</button></div>
 ${L.length?`<div class="hrs-tw"><table class="hrs-tb r"><thead><tr><th>الموظف</th><th>الفرع أو القسم</th><th>التعيين</th><th>فترة التجربة</th><th>رصيد السنوية اليوم</th><th>الإقامة</th><th>الجواز</th><th></th></tr></thead><tbody>${L.slice(0,400).map(e=>{const f=FL.get(e.id),b=f&&ed?leaveBal(f,all().concat(ARC||[]).filter(x=>x.emp===e.id),td):null;return `<tr><td><b data-notr>${E(e.n)}</b>${e.on?"":' <span class="hrs-p s-x">غير نشط</span>'}<div style="color:var(--mut);font-size:13.5px" data-notr>${E([e.job,e.no,f&&f.mob].filter(Boolean).join(" · "))}</div></td>${depN(e.br)?`<td data-l="القسم">${depN(e.br)}</td>`:`<td data-l="الفرع" data-notr>‎${E(brName(e.br))}</td>`}<td data-l="التعيين">${f&&isDate(f.hd)?`<span data-notr dir="ltr">${E(dmy(f.hd))}</span>`:"—"}</td><td data-l="فترة التجربة">${pbTag(pbOf(f,td))}</td><td data-l="الرصيد">${b?`<b data-notr>${b.bal}</b> يوم`:"—"}</td><td data-l="الإقامة">${e.sa?"سعودي":exp(f&&f.iq)}</td><td data-l="الجواز">${exp(f&&f.ps)}</td><td><button type="button" class="hrs-b sm" data-hr="emopen" data-i="${E(e.id)}">${ed?"تعديل":"عرض"}</button></td></tr>`}).join("")}</tbody></table></div>`:`<div class="hrs-e"><b>لا ملفات بعد</b>${ed?"أضف الموظفين من هنا، أو من داخل أي طلب بزر «إنشاء ملف من الطلب».":""}</div>`}</div>`;
}
let FLP=0;function needPb(){if(FLP||FLQ===2||!fileSee())return;FLP=1;const x=X;getDocs(collection(x.db,"hrfile")).then(s=>{if(X!==x)return;s.docs.forEach(d=>{if(!FL.has(d.id))FL.set(d.id,d.data())});paint();if(X.badge)X.badge()}).catch(()=>{FLP=0})}
let FLQ=0;function needFiles(){if(FLQ===2||!fileSee())return;if(FLQ===1)return;FLQ=1;const x=X;Promise.all([getDocs(collection(x.db,"hrfile")),getDocs(query(collection(x.db,"hrq"),where("o","==",0)))]).then(r=>{if(X!==x)return;r[0].docs.forEach(d=>FL.set(d.id,d.data()));if(!ARC)ARC=r[1].docs.map(d=>Object.assign({id:d.id},d.data()));FLQ=2;paint();if(X.badge)X.badge()}).catch(()=>{FLQ=0})}
async function emForm(e,from){
 DET="";
 const ed=own()||P("hr");let f=e?FL.get(e.id):null;if(e&&!f){try{const s=await getDoc(doc(X.db,"hrfile",e.id));f=s.exists()?s.data():null;if(f)FL.set(e.id,f)}catch(x){}}
 f=f||{};const s=e||from||{},d=ed?"":" disabled";
 FM={k:"emp",id:e?e.id:"",rq:from&&from.rq||"",ts:e?e.ts:0,pb:f.pb&&typeof f.pb==="object"?f.pb:null};
 modal(`<div class="hrs-mh"><i>${ICE}</i><div><h3>${e?"ملف الموظف":"موظف جديد"}</h3><small>البيانات الخاصة لا يراها الفرع</small></div><button type="button" class="hrs-x" data-hr="mx" data-close aria-label="إغلاق">✕</button></div><div class="hrs-mb hrs-fm">
 <div class="hrs-g2"><div><label class="hl" for="em-n">الاسم</label><input id="em-n" maxlength="60" value="${E(s.n||"")}"${d}></div><div><label class="hl" for="em-br">الفرع أو القسم</label><select id="em-br"${d}><option value="">اختر الفرع أو القسم</option>${plOpts(s.br||(e?"":UI.ebr))}</select></div>
 <div><label class="hl" for="em-job">الوظيفة</label><input id="em-job" maxlength="40" value="${E(s.job||"")}"${d}></div><div><label class="hl" for="em-no">الرقم الوظيفي</label><input id="em-no" maxlength="20" dir="ltr" value="${E(s.no||"")}"${d}></div>
 <div><label class="hl" for="em-hd">تاريخ التعيين</label><input id="em-hd" type="date" value="${E(f.hd||"")}"${d}></div><div><label class="hl" for="em-ent">أيام السنوية في السنة</label><input id="em-ent" type="number" min="0" max="90" inputmode="numeric" value="${f.ent===undefined?21:N(f.ent)}"${d}></div>
 <div><label class="hl" for="em-op">رصيد الإجازات الحالي (يوم)</label><input id="em-op" inputmode="decimal" dir="ltr" value="${f.op===undefined?"":N(f.op)}"${d}></div><div><label class="hl" for="em-opd">الرصيد حتى تاريخ</label><input id="em-opd" type="date" value="${E(f.opd||(e?"":today()))}"${d}></div>
 <div><label class="hl" for="em-iqn">رقم الإقامة أو الهوية</label><input id="em-iqn" maxlength="10" inputmode="numeric" dir="ltr" value="${E(f.iqn||"")}"${d}></div><div><label class="hl" for="em-mob">رقم الجوال</label><input id="em-mob" maxlength="20" inputmode="tel" dir="ltr" value="${E(f.mob||"")}"${d}></div>
 <div><label class="hl" for="em-dob">تاريخ الميلاد</label><input id="em-dob" type="date" value="${E(f.dob||"")}"${d}></div><div><label class="hl" for="em-em">البريد الإلكتروني</label><input id="em-em" type="email" maxlength="80" dir="ltr" value="${E(f.em||"")}"${d}></div>
 <div><label class="hl" for="em-wh">ساعات العمل</label><input id="em-wh" maxlength="40" placeholder="مثال: 8 ساعات يومياً" value="${E(f.wh||"")}"${d}></div>${finSee()?`<div><label class="hl" for="em-sal">الراتب الإجمالي (ريال)</label><input id="em-sal" inputmode="decimal" dir="ltr" value="${f.sal===undefined?"":N(f.sal)}"${d}></div>`:""}
 <div><label class="hl" for="em-nat">الجنسية</label><input id="em-nat" maxlength="40" list="em-natl" autocomplete="off" value="${E(f.nat||"")}"${d}><datalist id="em-natl" data-notr>${NATS.map(x=>`<option value="${x}"></option>`).join("")}</datalist></div><div><label class="hl" for="em-edu">آخر مؤهل دراسي</label><input id="em-edu" maxlength="60" value="${E(f.edu||"")}"${d}></div>
 <div><label class="hl" for="em-maj">التخصص الدراسي</label><input id="em-maj" maxlength="60" value="${E(f.maj||"")}"${d}></div><div><label class="hl" for="em-mgr">المدير المباشر</label><input id="em-mgr" maxlength="60" value="${E(f.mgr||"")}"${d}></div>${finSee()?`<div style="grid-column:1/-1"><label class="hl" for="em-ibn">الآيبان البنكي</label><input id="em-ibn" maxlength="42" dir="ltr" value="${E(f.ibn||"")}"${d}></div>`:""}
 <div style="grid-column:1/-1"><label class="hl" for="em-adr">العنوان الوطني</label><input id="em-adr" maxlength="160" value="${E(f.adr||"")}"${d}></div>
 <div><label class="hl" for="em-iq">انتهاء الإقامة</label><input id="em-iq" type="date" value="${E(f.iq||"")}"${d}></div><div><label class="hl" for="em-ps">انتهاء الجواز</label><input id="em-ps" type="date" value="${E(f.ps||"")}"${d}></div></div>
 ${pbBox(f,e,ed,d)}
 <label class="hrs-ck" style="margin-top:14px"><input type="checkbox" id="em-sa"${s.sa?" checked":""}${d}><div><b>سعودي الجنسية</b><small>لا يحتاج تأشيرة خروج وعودة</small></div></label><label class="hrs-ck"><input type="checkbox" id="em-on"${!e||s.on?" checked":""}${d}><div><b>على رأس العمل</b><small id="em-onh"${depN(s.br||(e?"":UI.ebr))?" style=display:none":""}>يظهر للفرع عند تقديم الطلب</small></div></label>
 <label class="hl" for="em-nt">ملاحظات القسم</label><textarea id="em-nt" maxlength="400"${d}>${E(f.nt||"")}</textarea>
 ${retBox(f)}
 ${ed?`<div class="hrs-btns"><button type="button" class="hrs-b p gw" data-hr="emsave">حفظ</button>${e?`<button type="button" class="hrs-b bad" data-hr="emdel" data-i="${E(e.id)}">حذف الملف</button>`:""}</div>`:""}</div>`);
}
// ✅ (v436) سجل مباشرة العمل من صفحة «النماذج» (للقراءة هنا، الأحدث أولاً)
function retBox(f){const L=Array.isArray(f.ret)?f.ret:[];if(!L.length)return "";
 return `<div class="hrs-sec"><h4>سجل مباشرة العمل <small style="color:var(--mut);font-weight:400">من نموذج «مباشرة عمل» في النماذج</small></h4><div class="hrs-tw"><table class="hrs-tb r"><thead><tr><th>المباشرة بعد</th><th>نهاية الإجازة</th><th>المباشرة الفعلية</th><th>التأخير</th><th>الملاحظات</th><th>سجّلها</th></tr></thead><tbody>${L.map(r=>`<tr><td>${E(r.rt||"")}</td><td dir="ltr">${E(dmy(r.end||""))}</td><td dir="ltr"><b>${E(dmy(r.day||""))}</b></td><td>${r.late==null?"":`<span data-notr>${E(String(r.late))}</span> يوم`}</td><td data-notr>${E(r.nt||"")}</td><td data-notr>${E(r.by||"")}</td></tr>`).join("")}</tbody></table></div></div>`}
// صفحة «النماذج» تكتب في ملف الموظف من هنا (نفس الحساب X.me والكاش FL): تقرأ آخر نسخة، fn(القديم، الكاتب {e,n}) ترجع الملف الجديد
export async function hrFileAdd(id,fn){if(!X||!X.me||!id)throw new Error("hr-off");const s=await withTimeout(getDoc(doc(X.db,"hrfile",id)),15000);
 const w=who(),f=fn(s.exists()?s.data():{},w);f.by=w;f.ts=Date.now();await withTimeout(setDoc(doc(X.db,"hrfile",id),f),15000);FL.set(id,f);if(X.badge)X.badge();return f}
// 🧾 (v596) صفحة «النماذج» تنشئ ملف موظف أو تحدّثه من نموذج «مباشرة عمل» (hremp + hrfile في كتابة واحدة، نفس X.me والكاش):
//   id فارغ = موظف جديد. fn(الموظف القديم أو null، ملفه القديم، الكاتب {e,n}، الآن) ترجع {a,f}
export async function hrEmpPut(id,fn){if(!X||!X.me)throw new Error("hr-off");let e=null,o={};
 if(id){const r=await withTimeout(Promise.all([getDoc(doc(X.db,"hremp",id)),getDoc(doc(X.db,"hrfile",id))]),15000);if(!r[0].exists())throw new Error("hr-noemp");e=r[0].data();o=r[1].exists()?r[1].data():{}}
 else id=doc(collection(X.db,"hremp")).id;
 const w=who(),now=Date.now(),x=fn(e,o,w,now),a=x.a,f=x.f;a.by=w;a.upd=now;if(!a.ts)a.ts=now;f.by=w;f.ts=now;
 const b=writeBatch(X.db);b.set(doc(X.db,"hremp",id),a);b.set(doc(X.db,"hrfile",id),f);await withTimeout(b.commit(),15000);
 FL.set(id,f);EM.set(id,Object.assign({id},a));if(X.badge)X.badge();return {id,a,f}}
// ⏳ (v364) فترة التجربة داخل ملف الموظف: المدة بالأيام (90/180 بضغطة، حتى 180)، تبدأ افتراضياً من تاريخ التعيين وتتبعه ما لم تُغيَّر يدوياً،
//   والسطر الحي يحسب آخر يوم والعدّ التنازلي. القرار (تثبيت / لم يجتز) يُحفظ مع الملف باسم من ضغط، والتمديد = مدة أطول (تُحفظ الأولى في d0).
function pbBox(f,e,ed,d){const o=FM.pb||{};
 return `<div class="hrs-pb"><h4><span aria-hidden="true">⏳</span> <span>فترة التجربة</span></h4><div class="hrs-g2"><div><label class="hl" for="em-pbd">المدة بالأيام</label><input id="em-pbd" type="number" min="1" max="${PB_MAX}" inputmode="numeric" dir="ltr" placeholder="بلا فترة تجربة" value="${o.d?N(o.d):""}"${d}></div><div><label class="hl" for="em-pbs">تبدأ من</label><input id="em-pbs" type="date" data-auto="${o.s?"":"1"}" value="${E(o.s||f.hd||"")}"${d}></div></div>
 ${ed?`<div class="hrs-pbq"><button type="button" class="hrs-chip" data-hr="pbset" data-v="90">90 يوماً</button><button type="button" class="hrs-chip" data-hr="pbset" data-v="180">180 يوماً</button><button type="button" class="hrs-chip" data-hr="pbset" data-v="">بلا فترة تجربة</button></div>`:""}
 <div class="hrs-pbi" id="em-pbi">${pbInfo()}</div>
 ${ed&&e&&o.d&&!o.r?`<div class="hrs-btns" style="margin-top:10px"><button type="button" class="hrs-b" data-hr="pbdec" data-v="ok"><span aria-hidden="true">✅</span> <span>تثبيت الموظف</span></button><button type="button" class="hrs-b bad" data-hr="pbdec" data-v="no">لم يجتز التجربة</button></div><small class="hrs-pbh">يُحفظ القرار مع الملف باسمك. للتمديد اكتب المدة الجديدة (حتى 180 يوماً) ثم اضغط «حفظ».</small>`:""}
 ${ed&&e&&o.r?`<div class="hrs-btns" style="margin-top:10px"><button type="button" class="hrs-b sm" data-hr="pbdec" data-v="un">إلغاء القرار</button></div>`:""}</div>`}
// السطر الحي من الخانتين (قبل الحفظ) + القرار المحفوظ
function pbInfo(){const o=FM&&FM.pb||{},dd=num(V("em-pbd")),s=V("em-pbs");
 if(!g("em-pbd")&&o.d)return pbInfoOf(pbOf({pb:o},today()));
 if(V("em-pbd")==="")return '<span style="color:var(--mut)">لا فترة تجربة لهذا الموظف.</span>';
 if(!(dd>=1&&dd<=PB_MAX)||dd!==Math.round(dd))return '<span style="color:var(--hr)">المدة عدد أيام من 1 إلى 180</span>';
 if(!isDate(s))return '<span style="color:var(--hr)">اختر تاريخ البداية</span>';
 const base=N(o.d0)||N(o.d);return pbInfoOf(pbOf({pb:Object.assign({},o,{s,d:dd,d0:base&&dd>base?base:0})},today()))}
function pbInfoOf(p){if(!p)return "";
 return `<div>من <b data-notr dir="ltr">${E(dmy(p.s))}</b> إلى <b data-notr dir="ltr">${E(dmy(p.end))}</b> (<span data-notr>${p.d}</span> ${uD(p.d)})${p.d0&&p.d0<p.d?` · مُدِّدت من <span data-notr>${p.d0}</span> ${uD(p.d0)}`:""}</div><div style="margin-top:6px">${pbTag(p)}${p.r&&p.rd?` <span style="color:var(--mut);font-size:13.5px">${p.rn?`<span data-notr>${E(p.rn)}</span> · `:""}<span data-notr dir="ltr">${E(dmy(p.rd))}</span></span>`:""}</div>`}
function pbLive(id){if(id==="em-nat"){const n=V("em-nat").trim(),c=g("em-sa");if(n&&c)c.checked=natSa(n);return}const s=g("em-pbs");if(id==="em-pbs"&&s)s.dataset.auto="";if(id==="em-hd"&&s&&s.dataset.auto==="1")s.value=V("em-hd");const b=g("em-pbi");if(b)b.innerHTML=pbInfo()}
async function emSave(t,dec){
 const n=clean(V("em-n"),60),br=V("em-br"),op=V("em-op"),opv=op===""?null:num(op),ent=Math.round(num(V("em-ent")));
 if(n.length<3){X.toast("اكتب اسم الموظف كاملاً","er");return}if(!br){X.toast("اختر الفرع أو القسم","er");return}
 if(opv!==null&&(isNaN(opv)||!isDate(V("em-opd")))){X.toast("اكتب الرصيد رقماً ومعه تاريخه","er");return}
 const id=FM.id||doc(collection(X.db,"hremp")).id,w=who(),now=Date.now();
 const a=Object.assign({n,br,on:g("em-on").checked,sa:g("em-sa").checked,by:w,ts:FM.ts||now,upd:now},V("em-job")?{job:clean(V("em-job"),40)}:{},V("em-no")?{no:clean(V("em-no"),20)}:{});
 const f={by:w,ts:now};if(isDate(V("em-hd")))f.hd=V("em-hd");if(ent>=0&&ent<=90)f.ent=ent;if(opv!==null){f.op=opv;f.opd=V("em-opd")}const iqn=V("em-iqn").replace(/\s/g,"");if(iqn&&!/^[12]\d{9}$/.test(iqn)){X.toast("رقم الإقامة أو الهوية 10 أرقام يبدأ بـ 1 أو 2","er");return}if(iqn)f.iqn=iqn;const mob=telOf(V("em-mob"));if(!telOk(mob)){X.toast("رقم الجوال أرقام فقط (من 5 إلى 15 رقماً)","er");return}if(mob)f.mob=mob;if(isDob(V("em-dob")))f.dob=V("em-dob");const em=V("em-em").trim();if(!emOk(em)){X.toast("البريد الإلكتروني غير صحيح","er");return}if(em)f.em=em;if(V("em-wh").trim())f.wh=clean(V("em-wh"),40);
 if(g("em-sal")){const sv=V("em-sal").trim();if(sv!==""){const n=num(sv);if(!(n>0&&n<=1000000)){X.toast("الراتب الإجمالي مبلغ أكبر من صفر","er");return}f.sal=r2(n)}}else{const o=FL.get(FM.id);if(o&&o.sal!==undefined)f.sal=o.sal}// 💰 (v434)
 FILEX.forEach(x=>{const v=clean(V("em-"+x[0]),x[2]);if(v)f[x[0]]=v});// 🧾 (v596) الجنسية (v602) والمؤهل والتخصص والمدير المباشر والعنوان الوطني
 if(g("em-ibn")){const ib=ibanOf(V("em-ibn"));if(!ibanOk(ib)){X.toast("رقم الآيبان غير صحيح. اكتبه كاملاً بلا رموز (مثال: SA ثم 22 رقماً)","er");return}if(ib)f.ibn=ib}else{const o=FL.get(FM.id);if(o&&o.ibn!==undefined)f.ibn=o.ibn}// 🧾 (v596) الآيبان مثل الراتب
 if(isDate(V("em-iq")))f.iq=V("em-iq");if(isDate(V("em-ps")))f.ps=V("em-ps");if(V("em-nt"))f.nt=clean(V("em-nt"),400);
 {const o=FM.pb||{},pd=V("em-pbd");// ⏳ (v364) فترة التجربة
  if(pd!==""){const dd=num(pd),s0=V("em-pbs");if(!(dd>=1&&dd<=PB_MAX)||dd!==Math.round(dd)){X.toast("مدة فترة التجربة عدد أيام من 1 إلى 180","er");return}if(!isDate(s0)){X.toast("اختر تاريخ بداية فترة التجربة","er");return}
   const pb={s:s0,d:dd},base=N(o.d0)||N(o.d);if(base&&dd>base)pb.d0=base;
   if(dec==="ok"||dec==="no"){pb.r=dec;pb.rd=today();if(who().n)pb.rn=who().n}else if(dec!=="un"&&(o.r==="ok"||o.r==="no")){pb.r=o.r;if(isDate(o.rd))pb.rd=o.rd;if(o.rn)pb.rn=String(o.rn).slice(0,60)}
   f.pb=pb}else if(dec==="ok"||dec==="no"){X.toast("اكتب مدة فترة التجربة أولاً","er");return}}
 BUSY=true;t.disabled=true;try{if(FM.id){let r=null;try{const s=await withTimeout(getDoc(doc(X.db,"hrfile",FM.id)),15000);r=s.exists()?s.data():{}}catch(x){r=null}const o=r||FL.get(FM.id)||{};if(Array.isArray(o.ret)&&o.ret.length)f.ret=o.ret.slice(0,RET_MAX)}// ✅ (v436) سجل المباشرات يبقى
  const b=writeBatch(X.db);b.set(doc(X.db,"hremp",id),a);b.set(doc(X.db,"hrfile",id),f);await withTimeout(b.commit(),15000);FL.set(id,f);EM.set(id,Object.assign({id},a));X.toast(dec?"✅ حُفظ القرار مع الملف":"✅ حُفظ الملف");if(X.badge)X.badge();
  const rq=FM.rq;BUSY=false;if(rq){LINK.set(rq,id);openDet(rq)}else{closeM();paint()}}catch(x){BUSY=false;t.disabled=false;fail(x)}
}
// ---------- 📥 (v360) استيراد الموظفين من ملف إكسل (محمد: «عايز أضيف الموظفين دول لملف الموظفين بدل ما أضيف موظف موظف») ----------
// الملف يُقرأ على الجهاز (X.sheets = sheetTexts في sheets.js من لوحة المستودع)، وstaffRows/brMatch في hrcore.js. الفرع يُختار من أسماء الفروع بالعربي (X.alias = branch-names.js)
// ويُعدَّل من القائمة أمام كل موظف. الموجود بنفس الاسم والفرع لا يُعلَّم. الرقم الوظيفي والإقامة والتواريخ تُضاف بعدها من «تعديل».
async function impPick(file){if(!file||!X||!X.sheets)return;if(file.size>8e6){X.toast("الملف أكبر من 8 ميجا","er");return}
 let L=null;try{const T=await X.sheets(file);for(const t of T){const p=staffRows(String(t).split("\n"));if(p&&p.length){L=p;break}}}catch(e){L=null}
 if(!L){X.toast("لا يوجد في الملف جدول فيه عمودا «الفرع» و«مدير الفرع» أو «الاسم»","er");return}
 const codes=(X.branches?X.branches():[]).map(b=>String(b).split("-")[0]),al=X.alias?X.alias():{},E0=[...EM.values()];
 L.forEach(r=>{r.br=r.br0||brMatch(r.bn,al,codes);r.bad=clean(r.n,60).length<3;r.dup=!!(r.br&&E0.some(e=>e.br===r.br&&nrm(e.n)===nrm(r.n)));r.on=!r.dup&&!r.bad;if(!telOk(r.mob))r.mob=""});
 FM={k:"imp",L,t:1};DET="";
 modal(`<div class="hrs-mh"><i>${ICE}</i><div><h3>استيراد الموظفين من إكسل</h3><small><span>وُجد في الملف</span> <span data-notr>${L.length}</span> <span>موظفاً</span></small></div><button type="button" class="hrs-x" data-hr="mx" data-close aria-label="إغلاق">✕</button></div><div class="hrs-mb hrs-fm">
 <p style="margin:0 0 12px;color:var(--mut);font-size:14.5px;line-height:1.8">${L.some(r=>r.br0)?"نموذج بيانات الموظفين: الكل في «الإدارة»، ويمكن تغيير القسم أمام كل موظف. يُحفظ الاسم والمسمى والجوال وتاريخ المباشرة ورقم الهوية وتاريخا انتهاء الهوية والجواز فقط، ولا يُحفظ غيرها (الاسم الإنجليزي والجنسية والبنك والآيبان وغيرها).":"تأكد من الفرع أمام كل موظف. الرقم الوظيفي ورقم الإقامة والتواريخ تُضاف بعد ذلك من «تعديل»."}</p>
 ${L.some(r=>r.dup)?`<div class="hrs-warn">من عليهم «موجود» لهم ملف بنفس الاسم والفرع، ولن يُضافوا إلا لو علّمتهم.</div>`:""}
 <div class="hrs-tw"><table class="hrs-tb r"><thead><tr><th></th><th>الموظف</th><th>الفرع في الملف</th><th>الفرع في المنصة</th><th>الجوال</th></tr></thead><tbody>${L.map((r,i)=>`<tr><td><input type="checkbox" data-hrimp="${i}"${r.on?" checked":""}${r.bad?" disabled":""} aria-label="إضافة هذا الموظف"></td><td><b data-notr>${E(r.n)}</b>${r.job?`<div style="color:var(--mut);font-size:13px">${E(r.job)}</div>`:""}${r.hd||r.iqn?`<div style="color:var(--mut);font-size:13px">${r.hd?`<span>المباشرة</span> <span data-notr>${E(dmy(r.hd))}</span>`:""}${r.hd&&r.iqn?" · ":""}${r.iqn?`<span>الهوية</span> <span data-notr>${E(r.iqn)}</span>`:""}</div>`:""}${r.bad?'<div style="color:var(--hr);font-size:13px">الاسم أقصر من 3 أحرف</div>':""}</td><td data-l="الفرع في الملف" data-notr>${E(r.bn||"—")}</td><td data-l="الفرع في المنصة" style="min-width:170px"><select data-hrimb="${i}" aria-label="الفرع في المنصة"><option value="">اختر الفرع</option>${plOpts(r.br)}</select>${r.dup?' <span class="hrs-p s-x">موجود</span>':""}</td><td class="n" data-l="الجوال" data-notr>${E(r.mob||"—")}</td></tr>`).join("")}</tbody></table></div>
 <div id="hq-impf"></div></div>`);impFoot()}
function impFoot(){const e=g("hq-impf");if(!e||!FM||FM.k!=="imp")return;const L=FM.L,n=L.filter(r=>r.on).length,miss=L.filter(r=>r.on&&!r.br).length;
 e.innerHTML=`${miss?`<div class="hrs-err" style="margin-top:14px"><span>اختر الفرع لـ</span> <span data-notr>${miss}</span> <span>من الموظفين المعلَّمين</span></div>`:""}<div class="hrs-btns"><button type="button" class="hrs-b p gw" data-hr="impok"><span>إضافة</span> <span data-notr>${n}</span> <span>موظفاً</span></button><button type="button" class="hrs-b" data-hr="mx">رجوع</button></div>`}
async function impSave(t){if(BUSY||!FM||FM.k!=="imp")return;const L=FM.L.filter(r=>r.on);if(!L.length){X.toast("علّم موظفاً واحداً على الأقل","er");return}if(L.some(r=>!r.br)){X.toast("اختر الفرع لكل موظف معلَّم","er");return}
 BUSY=true;t.disabled=true;try{const w=who(),now=Date.now(),b=writeBatch(X.db),add=[];
  L.forEach((r,k)=>{const id=doc(collection(X.db,"hremp")).id,a=Object.assign({n:clean(r.n,60),br:r.br,on:true,sa:false,by:w,ts:now+k,upd:now+k},r.job?{job:clean(r.job,40)}:{}),f={by:w,ts:now};if(r.mob)f.mob=r.mob;if(r.nt)f.nt=clean(r.nt,400);["hd","iq","ps"].forEach(k=>{if(isDate(r[k]))f[k]=r[k]});if(/^[12]\d{9}$/.test(r.iqn||""))f.iqn=r.iqn;b.set(doc(X.db,"hremp",id),a);b.set(doc(X.db,"hrfile",id),f);add.push([id,a,f])});
  await withTimeout(b.commit(),30000);add.forEach(x=>{EM.set(x[0],Object.assign({id:x[0]},x[1]));FL.set(x[0],x[2])});X.toast("✅ أُضيف الموظفون إلى الملفات");BUSY=false;closeM();paint()}catch(x){BUSY=false;t.disabled=false;fail(x)}}
// ---------- نافذة ----------
function modal(h){let m=g("hrm");if(!m){m=document.createElement("div");m.id="hrm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m)}m.className="hrs hrs-mo on";m.innerHTML=`<div>${h}</div>`;m.scrollTop=0;pgMode(false)}
const hdSync=()=>{const m=g("hrm");if(!m)return;const h=m.querySelector(".hrv-hd"),t=m.querySelector(".hrv-lg h3");if(h&&t)t.style.minHeight=document.documentElement.clientWidth<=1090?"":Math.max(0,h.getBoundingClientRect().bottom-t.getBoundingClientRect().top)+"px"};
const pgMode=on=>{try{document.documentElement.classList.toggle("hrv-open",!!on);const m=g("hrm");if(m)m.classList.toggle("hrs-pg",!!on)}catch(e){}};
function closeM(){const m=g("hrm");if(m){m.className="hrs hrs-mo";m.innerHTML=""}pgMode(false);DET="";ACT="";BUSY=false;MP=null;FM=null}
function onKey(e){if(e.key!=="Escape"||!X)return;const m=g("hrm"),z=g("zbx");if(z&&z.classList.contains("on"))return;if(m&&m.classList.contains("on")&&!dirty())closeM()}
const dirty=()=>!!(FM&&FM.t);
async function fail(e){const w=await failReason(e);if(X)X.toast(w==="denied"?"غير مسموح. ربما تغيّرت مرحلة الطلب أو لم تُحدَّث القواعد":FAIL_MSG[w]||"تعذّر الحفظ","er")}
// ---------- نموذج الطلب (الفرع) ----------
function reqForm(k,r,self){
 DET="";const sf=!!self||selfReq(r);
 FM={k,id:r?r.id:"",r:r||null,t:0,self:sf};const A=[...EM.values()].filter(e=>e.on===true).sort((a,b)=>String(a.n).localeCompare(String(b.n),"ar")),d=r||{};
 const sel=d.emp||"",ot=!A.length||(r&&!d.emp);
 modal(`<div class="hrs-mh"><i class="${k}">${IC[k]}</i><div><h3>${k==="lv"?(r?"تعديل طلب الإجازة":"طلب إجازة"):k==="rs"?(r?"تعديل طلب الاستقالة":"طلب استقالة"):(r?"تعديل طلب السلفة":"طلب سلفة")}</h3><small>${sf&&!X.be?"يصل مباشرة إلى الموارد البشرية":"يصل مباشرة إلى مشرف الفروع"}</small></div><button type="button" class="hrs-x" data-hr="mx" data-close aria-label="إغلاق">✕</button></div><div class="hrs-mb hrs-fm">
 ${sf?`<p style="margin:0 0 4px">باسم: <b data-notr>${E(r?r.en:X.me.n)}</b></p><div class="hrs-g2">${X.be?`<div><span class="hl">الفرع</span><p style="margin:6px 0 0"><b data-notr><bdi>${E(X.be.brn)}</bdi></b></p></div>`:`<div><label class="hl" for="hq-dep">القسم</label><select id="hq-dep"${r?" disabled":""}>${DEP.map(x=>`<option value="${x[0]}"${(r?r.br:"000")===x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></div>`}<div><label class="hl" for="hq-sj">الوظيفة (اختياري)</label><input id="hq-sj" maxlength="40" value="${E(d.job||"")}" autocomplete="off"></div></div>`:""}
 ${!sf&&A.length?`<label class="hl" for="hq-e" style="margin-top:0">الموظف</label><select id="hq-e"><option value="">اختر الموظف</option>${A.map(e=>`<option data-notr value="${E(e.id)}"${sel===e.id?" selected":""}>${E(e.n)}${e.job?" · "+E(e.job):""}</option>`).join("")}<option value="_"${r&&!d.emp?" selected":""}>موظف غير موجود في القائمة</option></select>`:""}
 <div id="hq-ow"${ot&&!sf?"":" hidden"}><div class="hrs-g2"><div><label class="hl" for="hq-n">اسم الموظف كاملاً</label><input id="hq-n" maxlength="60" value="${E(d.emp?"":d.en||"")}" autocomplete="off"></div><div><label class="hl" for="hq-job">الوظيفة (اختياري)</label><input id="hq-job" maxlength="40" value="${E(d.emp?"":d.job||"")}" autocomplete="off"></div></div></div>
 ${k==="rs"?`<div class="hrs-g2"><div><label class="hl" for="hq-to">آخر يوم عمل</label><input id="hq-to" type="date" value="${E(d.to||"")}"></div></div>`:k==="lv"?`<label class="hl">نوع الإجازة</label><div class="hrs-ty">${Object.keys(LT).map(t=>`<label><input type="radio" name="hq-t" value="${t}"${(d.t||"yr")===t?" checked":""}>${LT[t]}</label>`).join("")}</div>
 <div class="hrs-g2"><div><label class="hl" for="hq-f">أول يوم إجازة</label><input id="hq-f" type="date" value="${E(d.from||"")}"></div><div><label class="hl" for="hq-to">آخر يوم إجازة</label><input id="hq-to" type="date" value="${E(d.to||"")}"></div></div>
 <label class="hl">مكان الإجازة</label><div class="hrs-sg"><label><input type="radio" name="hq-d" value="in"${d.dst!=="out"?" checked":""}>داخل المملكة</label><label><input type="radio" name="hq-d" value="out"${d.dst==="out"?" checked":""}>خارج المملكة</label></div>
 <div class="hrs-g2"><div id="hq-cw"${d.dst==="out"?"":" hidden"}><label class="hl" for="hq-c">بلد السفر</label><input id="hq-c" maxlength="60" value="${E(d.city||"")}"></div><div><label class="hl" for="hq-s">من يغطي مكانه (اختياري)</label><input id="hq-s" maxlength="60" value="${E(d.sub||"")}"></div></div>`
 :`<div class="hrs-g3"><div><label class="hl" for="hq-a">مبلغ السلفة (ريال)</label><input id="hq-a" inputmode="decimal" dir="ltr" value="${r?N(d.amt):""}"></div><div><label class="hl" for="hq-i">أشهر السداد</label><select id="hq-i">${[1,2,3,4,5,6,8,10,12,18,24].map(n=>`<option value="${n}"${(r?N(d.ins):3)===n?" selected":""}>${mN(n)}</option>`).join("")}</select></div><div><label class="hl" for="hq-m">أول شهر خصم</label><select id="hq-m">${[...Array(6)].map((_,i)=>{const m=ymAdd(today().slice(0,7),i+(r?0:1));return `<option value="${m}"${d.fm===m?" selected":""}>${E(mName(m))}</option>`}).join("")}</select></div></div>`}
 <div class="hrs-sum" id="hq-sum" aria-live="polite"></div>
 <div class="hrs-g2"><div><label class="hl" for="hq-tel">جوال الموظف${k==="lv"?" أثناء الإجازة":""} (اختياري)</label><input id="hq-tel" type="tel" maxlength="20" dir="ltr" value="${E(d.tel||"")}"></div></div>
 <label class="hl" for="hq-w">${k==="rs"?"سبب الاستقالة":"السبب"+(k==="lv"?" أو ملاحظة (اختياري)":"")}</label><textarea id="hq-w" maxlength="500">${E(d.why||"")}</textarea>
 ${k!=="adv"||!r?`<label class="hl" id="hq-dl">${k==="rs"?"خطاب الاستقالة (مطلوب)":"المرفقات"+(k==="lv"?"":" (اختياري)")}</label><div id="hq-at"></div>`:""}
 <div class="hrs-btns"><button type="button" class="hrs-b p gw" data-hr="send">${r?"إعادة الإرسال":"إرسال الطلب"}</button><button type="button" class="hrs-b" data-hr="mx">إلغاء</button></div></div>`);
 const at=g("hq-at");MP=at?multiPick(at,{max:6,toast:X.toast,w:1400,cap:300000}):null;sumPaint();
}
const rad=n=>{const e=document.querySelector(`#hrm input[name="${n}"]:checked`);return e?e.value:""};
function sumPaint(){const s=g("hq-sum");if(!s||!FM)return;
 if(FM.k==="lv"){const f=V("hq-f"),t=V("hq-to"),d=daysOf(f,t),tp=rad("hq-t"),out=rad("hq-d")==="out",cw=g("hq-cw");if(cw)cw.hidden=!out;
  const dl=g("hq-dl");if(dl)dl.textContent=LDOC[tp]?"المرفقات (مطلوب: "+LDOC[tp]+")":out?"المرفقات (صورة الجواز إن لزم)":"المرفقات (اختياري)";
  s.innerHTML=!f||!t?"اختر تاريخ البداية والنهاية ليظهر عدد الأيام وموعد العودة.":!d?`<span class="er">آخر يوم قبل أول يوم. راجع التاريخين.</span>`:`<span><b data-notr>${d}</b> ${uD(d)}</span><span>العودة إلى العمل <b data-notr dir="ltr" style="font-size:16px">${E(dmy(addD(t,1)))}</b></span>${out?"<span>يمر على مسؤول التأشيرات</span>":""}${f<today()?`<span class="er">تاريخ البداية مضى</span>`:""}`}
 else if(FM.k==="rs"){const t=V("hq-to"),nd=notice(Object.assign({},FM.r||{},{to:t}));// 🚪 (v398) فترة الإشعار من يوم التقديم
  s.innerHTML=!isDate(t)?"اختر آخر يوم عمل لتظهر فترة الإشعار.":`<span>فترة الإشعار <b data-notr>${Math.max(0,nd)}</b> ${uD(Math.max(0,nd))}</span>${nd<NOTICE?`<span class="er">أقل من المعتاد (<span data-notr>${NOTICE}</span> يوماً)</span>`:""}${t<today()?`<span class="er">آخر يوم مضى</span>`:""}<span>يمر على المالية للمخالصة النهائية</span>`}
 else{const a=num(V("hq-a")),p=plan({amt:a>0?a:0,ins:+V("hq-i"),fm:V("hq-m")});s.innerHTML=!(a>0)?"اكتب المبلغ ليظهر القسط الشهري.":`<span>القسط <b data-notr>${mny(p.m)}</b> ريال شهرياً</span><span>من ${E(mName(p.fm))} إلى ${E(mName(p.to))}</span>${p.last!==p.m?`<span>آخر قسط <b data-notr style="font-size:16px">${mny(p.last)}</b></span>`:""}`}
}
async function send(t){
 const k=FM.k,r=FM.r,sf=!!FM.self,es=sf?"":V("hq-e"),em=es&&es!=="_"?EM.get(es):null,en=sf?clean(r?r.en:X.me&&X.me.n,60):em?em.n:clean(V("hq-n"),60),sbr=sf?(r?r.br:X.be?X.be.br:V("hq-dep")):"";// 👤 (v511) X.be = موظف فرع بحسابه: فرعه ثابت ويبدأ عند مشرف الفروع
 if(!sf&&!em&&g("hq-e")&&!es){X.toast("اختر الموظف","er");return}
 if(en.length<3){X.toast(sf?"اسمك في الحساب أقصر من 3 أحرف. اطلب من الأدمن تعديله":"اكتب اسم الموظف كاملاً","er");return}
 if(sf&&!X.be&&!depN(sbr)){X.toast("اختر القسم","er");return}
 const o={en};if(sf){if(V("hq-sj"))o.job=clean(V("hq-sj"),40);if(r&&r.emp){o.emp=r.emp;if(r.eno)o.eno=r.eno}else if(!r&&X.be&&X.be.emp)o.emp=X.be.emp}else if(em){o.emp=em.id;if(em.job)o.job=em.job;if(em.no)o.eno=em.no}else if(V("hq-job"))o.job=clean(V("hq-job"),40);
 if(r&&em&&r.emp===em.id)["en","job","eno"].forEach(f=>{if(r[f]!==undefined)o[f]=r[f];else delete o[f]});// نفس الموظف: بياناته كما قُدّمت
 if(k==="lv"){o.t=rad("hq-t");o.from=V("hq-f");o.to=V("hq-to");o.days=daysOf(o.from,o.to);o.dst=rad("hq-d");
  if(!o.days||o.days>366){X.toast("اختر تاريخي البداية والنهاية","er");return}
  if(o.dst==="out"){if(!V("hq-c")){X.toast("اكتب بلد السفر","er");return}o.city=clean(V("hq-c"),60)}if(V("hq-s"))o.sub=clean(V("hq-s"),60);
  if(LDOC[o.t]&&!r&&MP&&!MP.imgs().length&&!MP.files().length&&!confirm(`لم ترفق ${LDOC[o.t]}. قد يُعاد الطلب لاستكماله. إرسال بدونه؟`))return}
 else if(k==="rs"){o.to=V("hq-to");if(!isDate(o.to)){X.toast("اختر آخر يوم عمل","er");return}if(String(V("hq-w")).trim().length<3){X.toast("اكتب سبب الاستقالة","er");return}
  if(!r&&MP&&!MP.imgs().length&&!MP.files().length){X.toast("أرفق خطاب الاستقالة","er");return}
  if(o.to<today()&&!confirm("آخر يوم عمل مضى. إرسال الطلب؟"))return}
 else{o.amt=num(V("hq-a"));o.ins=+V("hq-i");o.fm=V("hq-m");if(!(o.amt>0)||o.amt>1000000){X.toast("اكتب مبلغ السلفة رقماً","er");return}if(V("hq-w").length<3){X.toast("اكتب سبب السلفة","er");return}}
 if(V("hq-tel"))o.tel=clean(V("hq-tel"),20);if(V("hq-w"))o.why=String(V("hq-w")).replace(/[<>]/g," ").slice(0,500);
 if(MP&&MP.busy()){X.toast("انتظر تجهيز المرفقات","er");return}
 const dup=(sf?[...MINE.values()]:all()).find(x=>x.id!==FM.id&&x.k===k&&x.o&&x.st!=="ok"&&nrm(x.en)===nrm(en));if(!r&&dup&&!confirm(`للموظف طلب جارٍ بالفعل (${dup.no}). تقديم طلب آخر؟`))return;
 const now=Date.now(),w=who();BUSY=true;t.disabled=true;
 try{
  let id=FM.id,to=sf&&!X.be?"hr":"sup";
  if(!r){const ref=doc(collection(X.db,"hrq"));id=ref.id;const D=new Date(),z=n=>(n<10?"0":"")+n;
   const bc=sf?sbr:X.code,no=({lv:"LV",adv:"AD",rs:"RS"}[k]||"AD")+"-"+bc+"-"+String(D.getFullYear()).slice(2)+z(D.getMonth()+1)+z(D.getDate())+"-"+z(D.getHours())+z(D.getMinutes())+z(D.getSeconds());
   await withTimeout(setDoc(ref,Object.assign({k,no,br:bc,brn:sf?(X.be?String(X.be.brn||bc).slice(0,60):depN(bc)):String(X.brn||X.code).slice(0,60)},o,sf?{self:meE()}:{},{st:to,o:1,by:w,ts:now,upd:now,h:[{s:"new",f:"",to,e:w.e,n:w.n,at:now}]})),20000)}
  else{const keep={};["k","no","br","brn","by","ts","nv","nf","hrc","ap","o","self"].forEach(f=>{if(r[f]!==undefined)keep[f]=r[f]});
   const same=["t","from","to","days","dst","city","amt","ins","fm","en","emp","job","eno"].every(f=>(o[f]===undefined?"":o[f])===(r[f]===undefined?"":r[f])),nto=same?r.fx:(sf&&!X.be?"hr":"sup");to=nto;
   await withTimeout(setDoc(doc(X.db,"hrq",id),Object.assign(keep,o,r.vs?{vs:r.vs}:{},{st:to,upd:now,h:r.h.concat([{s:"re",f:"fix",to,e:w.e,n:w.n,at:now}])})),20000)}
  let bad=0;if(MP){const ex=MP.imgs().concat(MP.files());if(ex.length){let st=2;if(r){try{const l=await loadAtts(X.db,"hrq",id,"x");st=l.reduce((a,x)=>Math.max(a,x.k+1),2)}catch(e){}}bad=await saveExtras(X.db,"hrq",id,ex,st);ATT.delete(id)}}
  closeM();X.toast(bad?`أُرسل الطلب، وتعذّر حفظ ${bad} من المرفقات. افتح الطلب وأضفها`:"✅ أُرسل الطلب إلى "+SN[to],bad?"er":"");pg(id);
 }catch(x){BUSY=false;t.disabled=false;fail(x)}
}
// ---------- تفاصيل الطلب ----------
const LINK=new Map();// ربط مؤقت: طلب ← ملف موظف (قبل اعتماد الموارد البشرية)
export function hrOpen(id){if(!X)return;let n=0;const iv=setInterval(()=>{if(!X||++n>40){clearInterval(iv);return}if(find(id)){clearInterval(iv);openDet(id);return}if(n===8)getDoc(doc(X.db,"hrq",id)).then(s=>{if(s.exists())DOC.set(id,Object.assign({id},s.data()))}).catch(()=>{})},400)}
function openDet(id){const d=find(id);if(!d)return;DET=id;ACT="";FM=null;MP=null;DOC.set(id,d);modal(`<div id="hrm-t"></div>`);pgMode(true);ensure(d);paintDet()}
function ensure(d){
 if(!isBr()&&(own()||P("hr")||P("hv")||P("hf")||P("hs"))&&!ARC)loadArc();
 const e=LINK.get(d.id)||d.emp;if(e&&fileSee()&&!FL.has(e))getDoc(doc(X.db,"hrfile",e)).then(s=>{FL.set(e,s.exists()?s.data():{});if(DET===d.id)paintDet(true)}).catch(()=>{});
 if(finSee()){if(d.fn||d.nv)needFx(d.id);else FX.delete(d.id)}
 if(!ATT.has(d.id))loadAt(d.id);
}
function needFx(id){if(!finSee()||FX.has(id))return;FX.set(id,null);getDoc(doc(X.db,"hrx",id)).then(s=>{FX.set(id,s.exists()?s.data():null);if(DET===id)paintDet(true);else paint()}).catch(()=>FX.delete(id))}
async function loadAt(id){try{const a=await loadAtts(X.db,"hrq",id,"x");let b=[];const d=find(id);if(finSee()&&d&&d.fn){try{b=await loadAtts(X.db,"hrx",id,"x")}catch(e){}}ATT.set(id,{a,b})}catch(e){ATT.set(id,{a:[],b:[]})}if(DET===id)paintDet()}
const atHtml=(id,L,del,w)=>`<div class="hrs-at">${L.map((x,i)=>`<span><button type="button" class="v${x.file||x.pdf?" pf":""}" data-hr="att" data-i="${E(id)}" data-w="${w}" data-n="${i}">${x.file||x.pdf?"📄 "+`<span data-notr>${E(x.nm||"ملف")}</span>`:`<img src="${E(x.src)}" alt="مرفق ${i+1}">`}</button>${del?`<button type="button" class="d" data-hr="attdel" data-i="${E(id)}" data-w="${w}" data-n="${i}" aria-label="حذف المرفق">✕</button>`:""}</span>`).join("")}</div>`;
const HL={new:"قدّم الطلب",ok:"اعتمد",no:"رفض الطلب",fix:"أعاده للفرع",re:"أعاد الإرسال",x:"ألغى الطلب",back:"أكّد العودة إلى العمل",end:"أقفل السلفة",un:"تراجع عن خطوة، وعاد الطلب إلى"};
const unTo=(d,f)=>f==="ok"?(d.k==="adv"?"قيد السداد":"معتمدة"):f==="fix"?"مُعاد للفرع للاستكمال":SN[f]||"";
const hl=h=>h.s==="ok"?(h.f==="vf"?"سدّد رسوم التأشيرة":h.f==="visa"?"أصدر التأشيرة":h.f==="fin"?"أنهى التصفية والصرف":"اعتمد"):HL[h.s]||"";
function paintDet(force){
 const b=g("hrm-t"),d=find(DET);if(!b||!d)return;DOC.set(d.id,d);
 const cell=(t,v,w,nt)=>v===""||v==null?"":`<div${w?' class="hw"':""}><small>${t}</small><b${nt?" data-notr":""}>${v}</b></div>`,p=d.k==="adv"?plan(d):null,f=fileSee()?FL.get(LINK.get(d.id)||d.emp):null,x=FX.get(d.id);
 const at=ATT.get(d.id),bal=d.k==="lv"&&d.t==="yr"&&f&&(own()||P("hr"))?leaveBal(f,all().concat(ARC||[]).filter((q,i,a)=>a.findIndex(z=>z.id===q.id)===i&&sameEmp(q,d)),d.from,d.id):null;
 const canAdd=at&&at.a.length<9&&(req(d)?["sup","hr","fix"].indexOf(d.st)>=0:own()||(P("hr")&&d.o)||(P("hv")&&d.nv&&["visa","fin","ok"].indexOf(d.st)>=0)||(P("hf")&&d.st==="vf")),canDel=req(d)?["sup","fix"].indexOf(d.st)>=0:own()||(P("hr")&&["sup","fix","visa","fin"].indexOf(d.st)>=0)||(P("hv")&&["visa","fin"].indexOf(d.st)>=0)||(P("hf")&&d.st==="vf");
 const top=`<div class="hrv-top"><button type="button" class="hrs-b" data-hr="mx" data-close>→ رجوع</button><div class="hrv-cr"><small>خدمات الموظفين</small><b data-notr dir="ltr">${E(d.no)}</b></div>${pill(d)}</div>
<div class="hrv-w"><section class="hrv-sh"><div class="hrv-hd"><i class="${d.k}">${IC[d.k]}</i><div><b data-notr>${E(d.en)}</b><small>${E(ttl(d))} · <bdi class="hrs-nw" data-notr dir="ltr">${E(d.brn)}</bdi></small></div><div class="hrv-no"><small>رقم الطلب</small><bdi data-notr dir="ltr">${E(d.no)}</bdi></div></div><div class="hrs-mb">${trackHtml(d,true)}
 <div class="hrs-dl">${d.k==="rs"?cell("آخر يوم عمل",E(dmy(d.to)),0,1)+cell("قُدِّم في",E(dtm(d.ts).slice(0,10)),0,1)+cell("فترة الإشعار",`<span data-notr>${Math.max(0,notice(d))}</span> ${uD(Math.max(0,notice(d)))}${notice(d)<NOTICE?` · أقل من المعتاد`:""}`):d.k==="lv"?cell("المدة",dN(N(d.days)))+cell("من",E(dmy(d.from)),0,1)+cell("إلى",E(dmy(d.to)),0,1)+cell("المكان",d.dst==="out"?`خارج المملكة${d.city?` · <span data-notr>${E(d.city)}</span>`:""}`:"داخل المملكة")+cell("يغطي مكانه",E(d.sub||""),0,1):cell("المبلغ المطلوب",`<span data-notr>${mny(d.amt)}</span> ريال · ${mN(N(d.ins))}`)+(d.ap?cell("المعتمد",`<span data-notr>${mny(p.amt)}</span> ريال · ${mN(p.ins)}`):"")+cell("القسط",`<span data-notr>${mny(p.m)}</span> ريال`)+cell("الخصم",`${E(mName(p.fm))} ← ${E(mName(p.to))}`)}
 ${cell("الوظيفة",E(d.job||""),0,1)}${cell("الرقم الوظيفي",E(d.eno||""),0,1)}${cell("الجوال",d.tel?`<bdi dir="ltr">${E(d.tel)}</bdi>`:"",0,1)}${bal?cell("رصيده عند بدايتها",`<span data-notr>${bal.bal}</span> يوم`):""}${f&&isDate(f.hd)?cell("سنوات الخدمة",`<span data-notr>${svcYears(f.hd,today())}</span>`):""}${f&&isDate(f.ps)&&d.dst==="out"?cell("الجواز حتى",E(dmy(f.ps)),0,1):""}${f&&f.iqn&&d.dst==="out"?cell("رقم الإقامة",`<bdi dir="ltr">${E(f.iqn)}</bdi>`,0,1):""}${f&&isDate(f.iq)&&d.dst==="out"?cell("الإقامة حتى",E(dmy(f.iq)),0,1):""}${d.vp?cell("رسوم التأشيرة",req(d)?"سُدِّدت":`<span data-notr>${mny(d.vp.a)}</span> ريال · <span data-notr>${E(dmy(d.vp.dt))}</span>${d.vp.ref?` · <span data-notr dir="ltr">${E(d.vp.ref)}</span>`:""}`):""}${d.vs?cell("التأشيرة",`${d.vs.kind==="has"?"لديه تأشيرة سارية":d.vs.kind==="multi"?"متعددة":"مفردة"}${d.vs.no?` · <span data-notr dir="ltr">${E(d.vs.no)}</span>`:""} · العودة قبل <span data-notr dir="ltr">${E(dmy(d.vs.until))}</span>`):""}${d.rt?cell("باشر العمل",`<span data-notr>${E(dmy(d.rt.dt))}</span>${diffD(addD(d.to,1),d.rt.dt)>0?` · تأخر ${diffD(addD(d.to,1),d.rt.dt)} يوم`:""}`):""}${cell("السبب والملاحظات",E(d.why||""),1,1)}</div>
 <div id="hrm-a"></div>
 ${finSee()&&x&&x.ent?entHtml(x.ent):""}${finSee()&&x&&x.ln?fxHtml(d,x):""}
 <div class="hrs-btns">${req(d)?`${d.st==="fix"?`<button type="button" class="hrs-b p gw" data-hr="edit" data-i="${E(d.id)}">استكمال وإعادة الإرسال</button>`:""}${d.k==="lv"&&d.st==="ok"&&today()>d.from?`<button type="button" class="hrs-b ok gw" data-hr="back" data-i="${E(d.id)}">تأكيد العودة إلى العمل</button>`:""}${["sup","fix","hr"].indexOf(d.st)>=0?`<button type="button" class="hrs-b bad" data-hr="cancel" data-i="${E(d.id)}">إلغاء الطلب</button>`:""}`
 :`${(own()||P("hr"))&&d.k==="lv"&&d.st==="ok"&&today()>d.from?`<button type="button" class="hrs-b ok" data-hr="back" data-i="${E(d.id)}">تأكيد العودة إلى العمل</button>`:""}${(own()||P("hr"))&&d.o&&!d.fn?`<button type="button" class="hrs-b bad" data-hr="cancel" data-i="${E(d.id)}">إلغاء الطلب</button>`:""}`}${!req(d)&&undoFor(d,own(),P("hr"))?`<button type="button" class="hrs-b" data-hr="undo" data-i="${E(d.id)}">↩️ التراجع عن آخر خطوة</button>`:""}<button type="button" class="hrs-b" data-hr="print" data-i="${E(d.id)}">🖨 طباعة النموذج</button></div></div></section>
<aside class="hrv-lg"><h3>سجل الطلب <small>عدد الحركات: ${d.h.length}</small></h3>
 <div class="hrv-at"><h4>📎 مرفقات الطلب</h4>${!at?"جارٍ التحميل…":at.a.length?atHtml(d.id,at.a,canDel,"a"):`<span style="color:var(--mut)">لا مرفقات</span>`}${canAdd?`<div style="margin-top:10px"><button type="button" class="hrs-b sm" data-hr="atadd" data-i="${E(d.id)}" data-w="a">📎 إضافة مرفق</button></div>`:""}</div>
 <h4 class="hrv-ah">حركات الطلب</h4><div><ol class="hrs-tl">${d.h.slice().reverse().map(h=>`<li class="s-${E(h.s)}"><i></i><div><b data-notr>${E(h.n)}</b> ${hl(h)}${h.s==="ok"||h.s==="fix"||h.s==="no"?` <span style="color:var(--mut)">(${E(SN[h.f]||"")})</span>`:""}${h.s==="un"?` <b>${E(unTo(d,h.to))}</b>`:""}<small data-notr><bdi dir="ltr">${E(dtm(h.at))}</bdi></small>${h.nt?`<q data-notr>${E(h.nt)}</q>`:""}</div></li>`).join("")}</ol></div>
</aside></div>`;
 // لوحة الإجراء لا يعاد رسمها ما دام صاحبها يكتب فيها والمرحلة لم تتغيّر
 const key=d.id+"|"+d.st+"|"+d.h.length+"|"+(d.st==="ok"&&x?(x.pd||[]).length:""),old=g("hrm-a"),keep=old&&ACT===key&&!(force&&!dirty())?old:null,m=g("hrm"),sc=m.scrollTop;
 b.innerHTML=top;const a=g("hrm-a");
 if(keep&&dirty())a.replaceWith(keep);else{ACT=key;FM={k:"act",t:0};a.innerHTML=actHtml(d,f,x);const w=g("ha-at");MP=w?multiPick(w,{max:5,toast:X.toast,w:1400,cap:300000}):null;if(g("ha-net"))netPaint()}
 m.scrollTop=sc;hdSync();setTimeout(hdSync,350);setTimeout(hdSync,1500);
}
const ntBox=(ph)=>`<label class="hl" for="ha-n">ملاحظة${ph||""}</label><textarea id="ha-n" maxlength="400"></textarea>`;
const btns=(ok,d)=>`<div class="hrs-btns"><button type="button" class="hrs-b ok gw" data-hr="ok" data-i="${E(d.id)}">${ok}</button><button type="button" class="hrs-b" data-hr="fix" data-i="${E(d.id)}">إعادة للفرع</button><button type="button" class="hrs-b bad" data-hr="no" data-i="${E(d.id)}">رفض</button></div>`;
function actHtml(d,f,x){
 if(req(d))return "";
 if(d.k==="adv"&&d.st==="ok"&&(own()||P("hf"))){const ni=nextIns(d,x||null),n0=x&&Array.isArray(x.pd)?x.pd.length:0;if(!FX.get(d.id))return "";
  return `<div class="hrs-act hrs-fm"><h4>سداد السلفة</h4>${ni.left>0?`<div class="hrs-g2"><div><label class="hl" for="ha-m">شهر القسط</label><select id="ha-m">${[...Array(6)].map((_,i)=>{const m=ymAdd(ni.m,i-1);return `<option value="${m}"${i===1?" selected":""}>${E(mName(m))}</option>`}).join("")}</select></div><div><label class="hl" for="ha-a">المبلغ المخصوم</label><input id="ha-a" inputmode="decimal" dir="ltr" value="${ni.a}"></div></div><div class="hrs-btns"><button type="button" class="hrs-b p gw" data-hr="ins" data-i="${E(d.id)}">تسجيل القسط</button>${n0?`<button type="button" class="hrs-b bad" data-hr="insx" data-i="${E(d.id)}">حذف آخر قسط</button>`:""}</div>`:`<p style="margin:0">سُدِّدت السلفة بالكامل.</p><div class="hrs-btns"><button type="button" class="hrs-b ok gw" data-hr="end" data-i="${E(d.id)}">إقفال السلفة</button><button type="button" class="hrs-b bad" data-hr="insx" data-i="${E(d.id)}">حذف آخر قسط</button></div>`}</div>`}
 if(!turn(d))return "";
 const sub=mine(d)?"":`<p style="margin:-6px 0 10px;color:var(--mut);font-size:14px">تعتمد بدلاً من صاحب المرحلة، ويُسجَّل ذلك باسمك.</p>`;
 if(d.st==="sup"){const ov=d.k==="lv"?overlaps(d,all()):[];return `<div class="hrs-act hrs-fm"><h4>قرار مشرف الفروع</h4>${sub}${ov.length?`<div class="hrs-warn">إجازات أخرى في الفرع بالفترة نفسها: <b data-notr>${E(ov.map(o=>o.en+" ("+dmy(o.from)+" – "+dmy(o.to)+")").join("، "))}</b></div>`:d.k==="lv"?`<p style="margin:0 0 4px;color:var(--mut)">لا إجازات أخرى في الفرع بالفترة نفسها.</p>`:""}${ntBox(" (إجبارية عند الرفض أو الإعادة)")}${btns("اعتماد وإرسال للموارد البشرية",d)}</div>`}
 if(d.st==="hr"){const lk=LINK.get(d.id)||d.emp||"",dd=Object.assign({},d,lk?{emp:lk}:{}),A=all().concat(ARC||[]).filter((q,i,a)=>a.findIndex(z=>z.id===q.id)===i),C=checks(dd,lk?FL.get(lk):null,A,A.filter(q=>q.k==="adv")),em=lk?EM.get(lk):null;
  const opts=[...EM.values()].filter(e=>e.br===d.br).sort((a,b)=>(nrm(b.n)===nrm(d.en)?1:0)-(nrm(a.n)===nrm(d.en)?1:0)||String(a.n).localeCompare(String(b.n),"ar")),lb={g:"مطابق",a:"انتبه",r:"مشكلة",n:"يدوي"},p=d.k==="adv"?plan(d):null;
  return `<div class="hrs-act hrs-fm"><h4>تدقيق الموارد البشرية</h4>${sub}<div class="hrs-g2" style="align-items:end;margin-bottom:12px"><div><label class="hl" for="ha-e" style="margin-top:0">ملف الموظف</label><select id="ha-e" data-hrlink="${E(d.id)}"><option value="">غير مربوط</option>${opts.map(e=>`<option data-notr value="${E(e.id)}"${lk===e.id?" selected":""}>${E(e.n)}${e.no?" · "+E(e.no):""}</option>`).join("")}</select></div><div>${lk?"":`<button type="button" class="hrs-b" style="width:100%" data-hr="emfrom" data-i="${E(d.id)}">إنشاء ملف من الطلب</button>`}</div></div>
  ${C.map(c=>`<label class="hrs-ck"><input type="checkbox" data-hck="${c.k}"><div><b>${E(c.t)}</b><small>${E(c.d)}</small></div><u class="c-${c.s}">${lb[c.s]}</u></label>`).join("")}
  ${d.k==="rs"?`<div class="hrs-g2"><div><label class="hl" for="ha-to">آخر يوم عمل المعتمد</label><input id="ha-to" type="date" value="${E(d.to)}"></div></div><p style="margin:0 0 10px;color:var(--mut);font-size:14px">بعد الاعتماد يذهب الطلب إلى المالية للمخالصة النهائية، ويُقفل ملف الموظف تلقائياً بعد آخر يوم عمل.</p>`:d.k==="lv"?`<label class="hrs-ck"><input type="checkbox" id="ha-nv"${d.dst==="out"&&!(em&&em.sa)?" checked":""}><div><b>يحتاج تأشيرة خروج وعودة</b><small>تسدّد المالية الرسوم، ثم يصدرها مسؤول التأشيرات</small></div></label>${noFin(d)?`<label class="hrs-ck"><input type="checkbox" id="ha-nf" disabled><div><b>يحتاج تصفية وصرف</b><small>الإجازة المرضية لا تمر على المالية</small></div></label>`:`<label class="hrs-ck"><input type="checkbox" id="ha-nf" checked><div><b>يحتاج تصفية وصرف</b><small>يُرسل للمالية. أزلها للإجازات القصيرة بلا مستحقات</small></div></label>`}${entBox(d,lk,em,d.dst==="out"&&!(em&&em.sa))}`
  :`<div class="hrs-g3"><div><label class="hl" for="ha-am">المبلغ المعتمد</label><input id="ha-am" inputmode="decimal" dir="ltr" value="${p.amt}"></div><div><label class="hl" for="ha-in">أشهر السداد</label><input id="ha-in" type="number" min="1" max="36" inputmode="numeric" value="${p.ins}"></div><div><label class="hl" for="ha-fm">أول شهر خصم</label><select id="ha-fm">${[...new Set([p.fm].concat([...Array(6)].map((_,i)=>ymAdd(today().slice(0,7),i))))].sort().map(m=>`<option value="${m}"${m===p.fm?" selected":""}>${E(mName(m))}</option>`).join("")}</select></div></div>`}
  ${ntBox(" (إجبارية إذا تركت بنداً بلا علامة)")}${btns("اعتماد وتحويل",d)}</div>`}
 if(d.st==="vf")return `<div class="hrs-act hrs-fm"><h4>سداد رسوم الخروج والعودة</h4>${sub}${f&&f.iqn?`<p style="margin:0 0 10px">رقم الإقامة: <b data-notr dir="ltr">${E(f.iqn)}</b></p>`:`<div class="hrs-warn">رقم الإقامة غير مسجّل في ملف الموظف.</div>`}<div class="hrs-g3"><div><label class="hl" for="ha-fa">المبلغ المسدَّد (ريال)</label><input id="ha-fa" inputmode="decimal" dir="ltr"></div><div><label class="hl" for="ha-fd">تاريخ السداد</label><input id="ha-fd" type="date" value="${today()}"></div><div><label class="hl" for="ha-fr">رقم العملية (اختياري)</label><input id="ha-fr" maxlength="60" dir="ltr"></div></div><label class="hl">إيصال السداد (اختياري)</label><div id="ha-at"></div>${ntBox(" (إجبارية عند الرفض أو الإعادة)")}${btns("تم السداد، تحويل للتأشيرات",d)}</div>`;
 if(d.st==="visa")return `<div class="hrs-act hrs-fm"><h4>تأشيرة الخروج والعودة</h4>${sub}<div class="hrs-sg"><label><input type="radio" name="ha-v" value="one" checked>مفردة</label><label><input type="radio" name="ha-v" value="multi">متعددة</label><label><input type="radio" name="ha-v" value="has">لديه سارية</label></div><div class="hrs-g2"><div><label class="hl" for="ha-vu">العودة قبل تاريخ</label><input id="ha-vu" type="date" min="${E(addD(d.to,1))}"></div><div><label class="hl" for="ha-vn">رقم التأشيرة (اختياري)</label><input id="ha-vn" maxlength="30" dir="ltr"></div></div><label class="hl">صورة التأشيرة (تظهر للفرع)</label><div id="ha-at"></div>${ntBox(" (إجبارية عند الرفض أو الإعادة)")}${btns("صدرت التأشيرة، تحويل",d)}</div>`;
 if(d.st==="fin"){const p=d.k==="adv"?plan(d):null,od=d.k!=="adv"?all().filter(q=>q.k==="adv"&&q.st==="ok"&&sameEmp(q,d)):[];od.forEach(q=>needFx(q.id));
  const owe=od.reduce((a,q)=>a+nextIns(q,FX.get(q.id)).left,0);
  const en=!p&&x&&x.ent&&Array.isArray(x.ent.ln)?x.ent.ln:null;
  const rows=p?[["قيمة السلفة",p.amt]]:en?en.map(l=>[l.t,l.a]).concat(owe&&!en.some(l=>/سلف/.test(l.t))?[["خصم سلف",-owe]]:[],[["خصومات أخرى",""]]):d.k==="rs"?[["رواتب مستحقة",""],["مكافأة نهاية الخدمة",""],["بدل إجازات غير مستخدمة",""],["خصم سلف",owe?-owe:""],["خصومات أخرى",""]]:[["راتب الإجازة",""],["رواتب مستحقة",""],["تذاكر السفر",""],["خصم سلف",owe?-owe:""],["خصومات أخرى",""]];
  return `<div class="hrs-act hrs-fm"><h4>${p?"صرف السلفة":d.k==="rs"?"المخالصة النهائية والصرف":"تصفية المستحقات والصرف"}</h4>${sub}${od.length?`<div class="hrs-warn">على الموظف سلف قائمة، المتبقي <b data-notr>${mny(owe)}</b> ريال. عدّل خصمها أو احذفه حسب الاتفاق.</div>`:""}${en?`<p style="margin:0 0 10px;font-size:14px">البنود من حساب الموارد البشرية للمستحقات (الإجمالي <b data-notr>${mny(x.ent.net)}</b> ريال). راجعها قبل الصرف.</p>`:""}<p style="margin:0 0 10px;color:var(--mut);font-size:14px">اكتب الخصم بعلامة سالبة. البنود الفارغة لا تُحفظ. هذه المبالغ لا يراها الفرع.</p><div id="ha-ls">${rows.map(r=>lnHtml(r[0],r[1])).join("")}</div><button type="button" class="hrs-b sm" data-hr="lnadd">➕ بند</button><div class="hrs-sum"><span>الصافي <b data-notr id="ha-net">0</b> ريال</span></div>
  <label class="hl">طريقة الصرف</label><div class="hrs-sg"><label><input type="radio" name="ha-p" value="bank" checked>تحويل بنكي</label><label><input type="radio" name="ha-p" value="cash">نقداً</label><label><input type="radio" name="ha-p" value="roll">مع الراتب</label></div><div class="hrs-g2"><div><label class="hl" for="ha-d">تاريخ الصرف</label><input id="ha-d" type="date" value="${today()}"></div><div><label class="hl" for="ha-r">رقم السند أو التحويل (اختياري)</label><input id="ha-r" maxlength="60" dir="ltr"></div></div><label class="hl">مستندات الصرف (خاصة بالمالية والموارد البشرية)</label><div id="ha-at"></div>${ntBox(" (إجبارية عند الرفض أو الإعادة)")}${btns("تم الصرف، إقفال الطلب",d)}</div>`}
 return "";
}
// 💰 (v434) المستحقات: بيانات الموظف من ملفه (الناقص يُكتب هنا ويُحفظ في الملف) + بنود يكتبها الموارد البشرية والإجمالي يُحسب وحده
function entBox(d,lk,em,on){const f=lk?FL.get(lk):null,o=entEmp(em,f,d.brn),dd=N(d.days);
 const fld=x=>{const v=o[x.k]==null?"":o[x.k],id="ha-x-"+x.k,lb=`<label class="hl" for="${id}">${x.l}${x.req?' <i class="hrs-rq" aria-hidden="true">*</i>':""}</label>`;
  return `<div>${lb}<input id="${id}"${x.ro?" disabled":""}${x.d?' type="date"':x.k==="em"?' type="email" maxlength="80" dir="ltr"':x.n?' inputmode="decimal" dir="ltr"':x.k==="iqn"?' inputmode="numeric" maxlength="10" dir="ltr"':x.k==="mob"?' inputmode="tel" maxlength="20" dir="ltr"':x.k==="no"?' maxlength="20" dir="ltr"':x.k==="job"?' maxlength="40"':' maxlength="40"'}${x.ro?' dir="auto"':""}${x.ro||x.k==="job"||x.k==="wh"?" data-notr":""} value="${E(v)}"></div>`};
 return `<div class="hrs-ent" id="ha-ent"${on?"":" hidden"}><h4><span aria-hidden="true">💰</span> <span>المستحقات</span> <small>لا يراها الفرع ولا مسؤول التأشيرات</small></h4>
 ${lk?`<p class="hrs-eh">البيانات من ملف الموظف، والناقص منها يُحفظ في ملفه عند الاعتماد.</p>`:`<div class="hrs-warn">اربط الطلب بملف الموظف أعلاه لتظهر بياناته.</div>`}
 <div class="hrs-eg">${ENTF.map(fld).join("")}</div>
 <p class="hrs-eh">الأجر اليومي (الراتب ÷ 30): <b data-notr id="ha-dr">${o.sal?mny(dayRate(o.sal)):"—"}</b> ريال · أيام الإجازة <b data-notr>${dd}</b></p>
 <p class="hrs-eh">اكتب الخصم بعلامة سالبة. البنود الفارغة لا تُحفظ، وتظهر للمالية عند التصفية.</p>
 <div id="ha-ls" data-max="${ENT_MAX}">${ENT_ROWS.map(t=>lnHtml(t,"")).join("")}</div><button type="button" class="hrs-b sm" data-hr="lnadd">➕ بند</button><div class="hrs-sum"><span>إجمالي المستحقات <b data-notr id="ha-net">0</b> ريال</span></div></div>`}
function drPaint(){const e=g("ha-dr"),v=num(V("ha-x-sal"));if(e)e.textContent=v>0?mny(dayRate(v)):"—"}
// يجمع الصندوق ويجهّز الكتابة: {pre(b), post()} أو null (مع رسالة)
async function entCollect(d,id){
 if(!id){X.toast("اربط الطلب بملف الموظف أولاً لحساب المستحقات","er");const e=g("ha-e");if(e)e.focus();return null}
 const e=EM.get(id);if(!e){X.toast("ملف الموظف غير متاح. أعد فتح الطلب","er");return null}
 let f={};try{const s=await withTimeout(getDoc(doc(X.db,"hrfile",id)),15000);f=s.exists()?s.data():{}}catch(x){X.toast("تعذّر قراءة ملف الموظف. أعد المحاولة","er");return null}
 const o=entEmp(e,f,d.brn);
 ENTF.forEach(x=>{if(x.ro)return;const el=g("ha-x-"+x.k);if(!el)return;let v=String(el.value).trim();if(x.k==="iqn")v=v.replace(/\s/g,"");if(x.k==="mob")v=telOf(v);if(v==="")delete o[x.k];else o[x.k]=x.n?num(v):v});
 const m=entMiss(o).concat(o.job&&o.job.length>40?[{k:"job",l:"مسمى الوظيفة",why:"40 حرفاً على الأكثر"}]:[],o.no&&o.no.length>20?[{k:"no",l:"الرقم الوظيفي",why:"20 حرفاً على الأكثر"}]:[],o.wh&&o.wh.length>40?[{k:"wh",l:"ساعات العمل",why:"40 حرفاً على الأكثر"}]:[]);
 if(m.length){X.toast("المستحقات: "+m.map(z=>z.l+" ("+z.why+")").join("، "),"er");const el=g("ha-x-"+m[0].k);if(el)el.focus();return null}
 const L=lines(),bad=entBad(L);if(bad){X.toast("المستحقات: "+bad,"er");return null}
 const w=who(),now=Date.now(),rec=entRec(o,L,w,now),nf=Object.assign({},f),ne=Object.assign({},e);let cf=false,ce=false;delete ne.id;
 ENTF.forEach(x=>{if(x.ro||o[x.k]==null||o[x.k]==="")return;const v=o[x.k],t=x.src==="f"?nf:ne,old=t[x.k];if(String(old==null?"":old)!==String(v)){t[x.k]=v;if(x.src==="f")cf=true;else ce=true}});
 if(cf){nf.by=w;nf.ts=now}if(ce){ne.by=w;ne.upd=now}
 const x={br:d.br,k:"lv",ent:rec};
 return {pre:b=>{if(cf)b.set(doc(X.db,"hrfile",id),nf);if(ce)b.set(doc(X.db,"hremp",id),ne);b.set(doc(X.db,"hrx",d.id),x)},
  post:()=>{if(cf)FL.set(id,nf);if(ce)EM.set(id,Object.assign({id},ne));FX.set(d.id,x)}}}
// عرض المستحقات المحفوظة (الموارد البشرية والمالية وإدارة المنصة)
function entHtml(t){const o=t.emp||{},c=(l,v,nt)=>v===""||v==null?"":`<div><small>${l}</small><b${nt?" data-notr":""}>${v}</b></div>`;
 return `<div class="hrs-sec"><h4>المستحقات <small style="color:var(--mut);font-weight:400">من الموارد البشرية · لا يراها الفرع</small></h4><div class="hrs-dl" style="margin:0 0 10px">${ENTF.map(x=>{const v=o[x.k];if(v==null||v==="")return "";return c(x.l,x.n?`<span data-notr>${mny(v)}</span> ريال`:x.d?E(dmy(v)):`<bdi${/^(iqn|mob|em|no)$/.test(x.k)?' dir="ltr"':""}>${E(v)}</bdi>`,1)}).join("")}</div>
 <div class="hrs-tw"><table class="hrs-tb"><tbody>${(t.ln||[]).map(l=>`<tr><td data-notr>${E(l.t)}</td><td class="n" data-notr>${mny(l.a)}</td></tr>`).join("")}</tbody><tfoot><tr><td>إجمالي المستحقات</td><td class="n" data-notr>${mny(t.net)}</td></tr></tfoot></table></div>
 ${t.by?`<p style="color:var(--mut);font-size:14px;margin:8px 0 0"><span data-notr>${E(t.by.n)}</span> · <bdi data-notr dir="ltr">${E(dtm(t.at))}</bdi></p>`:""}</div>`}
const lnHtml=(t,a)=>`<div class="hrs-ln"><input class="t" maxlength="60" value="${E(t)}" aria-label="البند" placeholder="البند"><input class="a" inputmode="decimal" value="${E(a)}" aria-label="المبلغ" placeholder="0"><button type="button" class="hrs-x" data-hr="lnx" aria-label="حذف البند">✕</button></div>`;
const lines=()=>[...document.querySelectorAll("#ha-ls .hrs-ln")].map(r=>({t:clean(r.querySelector(".t").value,60),s:String(r.querySelector(".a").value).trim()})).filter(x=>x.s!=="").map(x=>({t:x.t,a:num(x.s)}));
function netPaint(){const e=g("ha-net");if(e){const L=lines(),n=L.some(x=>isNaN(x.a))?NaN:r2(L.reduce((a,x)=>a+x.a,0));e.textContent=isNaN(n)?"—":mny(n)}}
const PAY={bank:"تحويل بنكي",cash:"نقداً",roll:"مع الراتب"};
function fxHtml(d,x){const at=ATT.get(d.id),p=d.k==="adv"?plan(d):null,pdv=paid(x);
 return `<div class="hrs-sec"><h4>التصفية والصرف <small style="color:var(--mut);font-weight:400">لا يراها الفرع</small></h4><div class="hrs-tw"><table class="hrs-tb"><tbody>${x.ln.map(l=>`<tr><td data-notr>${E(l.t)}</td><td class="n" data-notr>${mny(l.a)}</td></tr>`).join("")}</tbody><tfoot><tr><td>الصافي المصروف</td><td class="n" data-notr>${mny(x.net)}</td></tr></tfoot></table></div><p style="color:var(--mut);font-size:14px;margin:8px 0">${E(PAY[x.pay]||"")} · <span data-notr>${E(dmy(x.dt))}</span>${x.ref?` · <span data-notr dir="ltr">${E(x.ref)}</span>`:""}${x.by?` · <span data-notr>${E(x.by.n)}</span>`:""}${x.nt?`<br><span data-notr>${E(x.nt)}</span>`:""}</p>${at&&at.b.length?atHtml(d.id,at.b,false,"b"):""}
 ${p?`<div class="hrs-prog" role="img" aria-label="نسبة السداد"><i style="width:${Math.min(100,Math.round(pdv/p.amt*100))}%"></i></div><p style="margin:0 0 8px;font-size:14.5px">سُدِّد <b data-notr>${mny(pdv)}</b> من <b data-notr>${mny(p.amt)}</b> ريال</p>${(x.pd||[]).length?`<div class="hrs-tw"><table class="hrs-tb"><tbody>${x.pd.map(q=>`<tr><td>${E(mName(q.m))}</td><td class="n" data-notr>${mny(q.a)}</td><td style="color:var(--mut)" data-notr>${E(q.n||"")}</td></tr>`).join("")}</tbody></table></div>`:""}`:""}</div>`}
// خطوة على الطلب: نقرأ أحدث نسخة أولاً، فلو سبقنا غيرنا نقول ذلك
async function step(id,s,to,extra,nt,pre,del){
 const snap=await withTimeout(getDoc(doc(X.db,"hrq",id)),15000);if(!snap.exists())throw new Error("gone");
 const cur=snap.data(),d0=find(id);if(d0&&cur.st!==d0.st){X.toast("تغيّرت مرحلة الطلب قبل قليل. راجعها ثم أعد المحاولة","er");DOC.set(id,Object.assign({id},cur));paintDet(true);return false}
 const w=who(),now=Date.now(),n=Object.assign({},cur,extra||{},{st:to,o:["no","x","back","end"].indexOf(to)>=0||(cur.k==="rs"&&to==="ok")?0:1,upd:now,h:cur.h.concat([Object.assign({s,f:cur.st,to,e:w.e,n:w.n,at:now},nt?{nt:clean(nt,400)}:{})])});
 (del||[]).forEach(k=>delete n[k]);
 const b=writeBatch(X.db);if(pre)pre(b);b.set(doc(X.db,"hrq",id),n);await withTimeout(b.commit(),20000);
 DOC.set(id,Object.assign({id},n));if(n.o&&ARC)ARC=ARC.filter(x=>x.id!==id);if(!n.o&&ARC&&!ARC.some(x=>x.id===id))ARC.push(Object.assign({id},n));else if(!n.o&&ARC)ARC=ARC.map(x=>x.id===id?Object.assign({id},n):x);
 if(RQ.has(id)){if(n.o||isBr())RQ.set(id,Object.assign({id},n));else RQ.delete(id)}
 pg(id);return true}
async function run(t,fn,msg){if(BUSY)return;BUSY=true;if(t)t.disabled=true;try{const r=await fn();if(r!==false){if(msg)X.toast(msg);BUSY=false;return true}}catch(x){fail(x)}BUSY=false;if(t)t.disabled=false;return false}
async function putFiles(col,id,ex){if(!ex.length)return 0;let st=2;try{const l=await loadAtts(X.db,col,id,"x");st=l.reduce((a,x)=>Math.max(a,x.k+1),2)}catch(e){}const bad=await saveExtras(X.db,col,id,ex,st);ATT.delete(id);return bad}
async function approve(d,t){
 const nt=V("ha-n"),ex=MP?MP.imgs().concat(MP.files()):[];if(MP&&MP.busy()){X.toast("انتظر تجهيز المرفقات","er");return}
 let extra={},pre=null,post=null,col="";
 if(d.st==="hr"){
  const ck=[...document.querySelectorAll("#hrm [data-hck]")],on=ck.filter(c=>c.checked).map(c=>c.dataset.hck);
  if(on.length<ck.length&&nt.length<3){X.toast("علّم كل بنود التدقيق، أو اكتب ملاحظة بسبب ما تركته","er");const e=g("ha-n");if(e)e.focus();return}
  extra.hrc=on;const lk=V("ha-e");if(lk){const e=EM.get(lk);extra.emp=lk;if(e&&e.no)extra.eno=e.no}
  if(d.k==="lv"){extra.nv=g("ha-nv").checked;extra.nf=noFin(d)?false:g("ha-nf").checked
   if(entNeed(d,extra.nv)){const r=await entCollect(d,lk||d.emp);if(!r)return;pre=r.pre;post=r.post}}// 💰 (v434)
  else if(d.k==="rs"){if(!extra.emp&&!d.emp){X.toast("اربط الطلب بملف الموظف أولاً، ليُقفل بعد آخر يوم عمل","er");const e=g("ha-e");if(e)e.focus();return}// 🚪 (v398)
   const lt=V("ha-to");if(!isDate(lt)){X.toast("اختر آخر يوم عمل","er");return}if(lt!==d.to)extra.to=lt;extra.nf=true}
  else{const a=num(V("ha-am")),i=Math.round(num(V("ha-in")));if(!(a>0)||!(i>=1&&i<=36)){X.toast("راجع المبلغ المعتمد وعدد الأشهر","er");return}extra.nf=true;extra.ap={amt:a,ins:i,fm:V("ha-fm")}}
 }
 if(d.st==="vf"){const a=num(V("ha-fa")),dt=V("ha-fd");if(!(a>0&&a<=10000)){X.toast("اكتب المبلغ المسدَّد","er");return}if(!isDate(dt)){X.toast("اختر تاريخ السداد","er");return}const w=who();extra.vp=Object.assign({a:r2(a),dt,e:w.e,n:w.n,at:Date.now()},V("ha-fr")?{ref:clean(V("ha-fr"),60)}:{});col="hrq"}
 if(d.st==="visa"){const u=V("ha-vu");if(!isDate(u)){X.toast("اختر آخر تاريخ للعودة","er");return}if(u<addD(d.to,1)&&!confirm("تاريخ انتهاء التأشيرة قبل موعد عودته من الإجازة. متابعة؟"))return;extra.vs=Object.assign({kind:rad("ha-v"),until:u},V("ha-vn")?{no:clean(V("ha-vn"),30)}:{});col="hrq"}
 if(d.st==="fin"){const L=lines();if(!L.length||L.some(x=>isNaN(x.a)||!x.t||Math.abs(x.a)>1000000)){X.toast("راجع البنود: اسم البند والمبلغ رقماً","er");return}if(L.length>14){X.toast("الحد 14 بنداً","er");return}
  const net=r2(L.reduce((a,x)=>a+x.a,0)),dt=V("ha-d");if(!isDate(dt)){X.toast("اختر تاريخ الصرف","er");return}
  if(d.k==="adv"&&Math.abs(net-plan(d).amt)>=.01&&!confirm(`الصافي ${mny(net)} لا يساوي السلفة المعتمدة ${mny(plan(d).amt)}. متابعة؟`))return;
  if(!confirm(`تسجيل صرف ${mny(net)} ريال وإقفال مرحلة المالية؟ لا يمكن تعديل المبلغ بعدها.`))return;
  let ent0=null;try{const s=await withTimeout(getDoc(doc(X.db,"hrx",d.id)),15000);if(s.exists()&&s.data().ent)ent0=s.data().ent}catch(e){X.toast("تعذّر التحقق من المستحقات. أعد المحاولة","er");return}// 💰 (v434)
  const w=who(),rec=Object.assign({br:d.br,k:d.k,ln:L,net,pay:rad("ha-p"),dt,by:w,ts:Date.now()},V("ha-r")?{ref:clean(V("ha-r"),60)}:{},nt?{nt:clean(nt,400)}:{},ent0?{ent:ent0}:{});
  extra.fn={e:w.e,n:w.n,at:Date.now()};pre=b=>b.set(doc(X.db,"hrx",d.id),rec);FX.set(d.id,rec);col="hrx"}
 const to=nextOf(d,extra.nv,extra.nf);
 // صورة التأشيرة قبل الاعتماد (بعده تتغيّر المرحلة)؛ مستندات الصرف بعده
 const ok=await run(t,async()=>{if(col==="hrq"&&ex.length){const bad=await putFiles("hrq",d.id,ex);if(bad){X.toast(d.st==="vf"?"تعذّر حفظ الإيصال. أعد المحاولة":"تعذّر حفظ صورة التأشيرة. أعد المحاولة","er");return false}MP=null}
  const r=await step(d.id,"ok",to,extra,d.st==="fin"?"":nt,pre);if(r===false){if(d.st==="fin")FX.delete(d.id);return false}
  if(col==="hrx"&&ex.length){const bad=await putFiles("hrx",d.id,ex);if(bad)X.toast("تم الصرف، وتعذّر حفظ بعض المستندات","er")}},to==="ok"?"✅ اكتمل الطلب وأُبلغ الفرع":"✅ حُوّل إلى "+(to==="vf"?"المالية لسداد رسوم التأشيرة":SN[to]));
 if(!ok&&d.st==="fin"&&!RQ.has(d.id))FX.delete(d.id);
 if(ok){if(post)post();LINK.delete(d.id);closeM();paint()}
}
function ask(title,body,okT,cb){FM={k:"ask",t:0};modal(`<div class="hrs-mh"><i>${ICE}</i><div><h3>${title}</h3></div><button type="button" class="hrs-x" data-hr="mx" data-close aria-label="إغلاق">✕</button></div><div class="hrs-mb hrs-fm">${body}<div class="hrs-btns"><button type="button" class="hrs-b p gw" data-hr="askok">${okT}</button><button type="button" class="hrs-b" data-hr="mx">رجوع</button></div></div>`);ASK=cb;DET=""}
let ASK=null;
function csv(){
 const L=filt(ARC||[]),q=v=>{let s=String(v==null?"":v);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 const rows=[["الرقم","النوع","الموظف","الفرع","الحالة","من","إلى","الأيام","المبلغ","الأشهر","تاريخ الطلب","آخر خطوة","باسم"]].concat(L.map(d=>{const p=d.k==="adv"?plan(d):null,h=d.h[d.h.length-1];return [d.no,ttl(d),d.en,d.brn,STL[d.st]||"",d.k==="lv"?dmy(d.from):"",d.k!=="adv"?dmy(d.to):"",d.k==="lv"?realDays(d):"",p?p.amt:"",p?p.ins:"",dtm(d.ts),dtm(h.at),h.n]}));
 const blob=new Blob(["﻿"+rows.map(r=>r.map(q).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="tasooma-hr-"+today()+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
}
function printForm(d){
 // 🖨 (v399) نفس المحتوى بقالب الألوان (hrprint.js): رأس بالشعار، أقسام، توقيعات بأسماء أصحابها وتواريخها
 const p=d.k==="adv"?plan(d):null,x=finSee()&&!isBr()?FX.get(d.id):null,F=(l,v,w,nt)=>({l,v,w,nt});
 const sg=(k,t)=>{const e=eff(d.h).filter(h=>h.s==="ok"&&h.f===k).pop();return {t,n:e?e.n:"",d:e?dtm(e.at):""}};
 const det=d.k==="rs"?[F("آخر يوم عمل",dmy(d.to)),F("تاريخ التقديم",dtm(d.ts).slice(0,10)),F("فترة الإشعار",Math.max(0,notice(d))+" يوماً")]
  :d.k==="lv"?[F("نوع الإجازة",LT[d.t]||""),F("المدة",N(d.days)+" يوماً"),F("من",dmy(d.from)),F("إلى",dmy(d.to)),F("المكان",d.dst==="out"?"خارج المملكة"+(d.city?" · "+d.city:""):"داخل المملكة"),F("يغطي مكانه",d.sub||"",0,1)].concat(d.vs?[F("التأشيرة",(d.vs.kind==="multi"?"متعددة":d.vs.kind==="has"?"سارية":"مفردة")+(d.vs.no?" · "+d.vs.no:"")+" · العودة قبل "+dmy(d.vs.until),1)]:[])
  :[F("المبلغ المطلوب",mny(d.amt)+" ريال")].concat(d.ap?[F("المبلغ المعتمد",mny(p.amt)+" ريال")]:[]).concat([F("السداد",mN(p.ins)+" · القسط "+mny(p.m)+" ريال"),F("من / إلى",mName(p.fm)+" — "+mName(p.to))]);
 const secs=[{t:"بيانات الموظف",f:[F("الموظف",d.en,0,1),F("الفرع أو القسم",d.brn,0,1),F("الوظيفة",d.job||"",0,1),F("الرقم الوظيفي",d.eno||"")]},
  {t:d.k==="lv"?"تفاصيل الإجازة":d.k==="rs"?"تفاصيل الاستقالة":"تفاصيل السلفة",f:det,ar:[{l:d.k==="rs"?"سبب الاستقالة":"السبب",v:d.why||"",n:2,nt:1}]}];
 if(x&&x.ent){const o=x.ent.emp||{};secs.push({t:"المستحقات",f:ENTF.filter(k=>o[k.k]!=null&&o[k.k]!=="").map(k=>F(k.l,k.n?mny(o[k.k])+" ريال":k.d?dmy(o[k.k]):String(o[k.k]),0,1)),tb:{h:["البند","المبلغ (ريال)"],cw:["70%","30%"],num:[1],rows:(x.ent.ln||[]).map(r=>[r.t,mny(r.a)]),foot:["إجمالي المستحقات",mny(x.ent.net)]}})}// 💰 (v434)
 if(x&&x.ln){const ln=(x.ln||[]).map(r=>[r.t,mny(r.a)]);secs.push({t:d.k==="rs"?"المخالصة النهائية":"التصفية والصرف",tb:{h:["البند","المبلغ (ريال)"],cw:["70%","30%"],num:[1],rows:ln,foot:["الصافي",mny(x.net)]},f:[F("طريقة الصرف",PAY[x.pay]||""),F("تاريخ الصرف",dmy(x.dt)),F("رقم السند أو التحويل",x.ref||"")]})}
 const sigs=[{t:"توقيع الموظف"}].concat(d.self?[]:[sg("sup","مشرف الفروع")],[sg("hr","الموارد البشرية")],d.nv&&d.vp?[sg("vf","سداد الرسوم")]:[],d.nv?[sg("visa","التأشيرات")]:[],d.nf===false?[]:[sg("fin","المالية")]);
 hpCss();printStmt(hpDoc({title:d.k==="lv"?"نموذج طلب إجازة":d.k==="rs"?"نموذج طلب استقالة":"نموذج طلب سلفة",code:d.k==="lv"?"HR-01":d.k==="adv"?"HR-02":"HR-03",no:d.no,date:dtm(d.ts).slice(0,10),logo:X.logo,tags:[STL[d.st]||""].filter(Boolean),secs,sigs,printed:dtm(Date.now())}));
}
async function onClick(e){
 const t=e.target.closest&&e.target.closest("[data-hr]");if(!t||!X)return;
 const a=t.dataset.hr,id=t.dataset.i,d=id?find(id):null;
 if(a==="mx"){if(dirty()&&e.isTrusted!==false&&!confirm("إغلاق؟ لن يُحفظ ما كتبته."))return;closeM();return}
 if(a==="more"){UI.more=true;paint();return}
 if(a==="newlv"||a==="newadv"||a==="newrs"){reqForm(a.slice(3),null);return}
 if(a==="mylv"||a==="myadv"||a==="myrs"){reqForm(a.slice(2),null,true);return}
 if(a==="open"&&d){openDet(id);return}
 if(a==="edit"&&d&&req(d)){reqForm(d.k,d);return}
 if(a==="tab"){UI.tab=t.dataset.v;FQ.q="";paint();return}
 if(a==="fs"){UI.fs=UI.fs===t.dataset.v&&STG.indexOf(t.dataset.v)>=0?"":t.dataset.v;paint();return}
 if(a==="cm"){UI.cm=t.dataset.v;if(!ARC)loadArc();paint();return}
 if(a==="eoff"){UI.eoff=!UI.eoff;paint();return}
 if(a==="csv"){csv();return}
 if(a==="set"){setPerm(t.dataset.k,t.dataset.e,true);return}
 if(a==="unset"){setPerm(t.dataset.k,t.dataset.e,false);return}
 if(a==="emnew"){emForm(null);return}
 if(a==="emimp"){const f=g("hre-f");if(f){f.value="";f.click()}return}
 if(a==="impok"){impSave(t);return}
 if(a==="emopen"&&EM.get(id)){emForm(EM.get(id));return}
 if(a==="emfrom"&&d){emForm(null,{n:d.en,br:d.br,job:d.job||"",no:d.eno||"",rq:d.id});return}
 if(a==="print"&&d){printForm(d);return}
 if(a==="lnadd"){const L=g("ha-ls");if(L&&L.children.length<(+L.dataset.max||14)){L.insertAdjacentHTML("beforeend",lnHtml("",""));const i=L.lastElementChild.querySelector(".t");if(i)i.focus()}return}
 if(a==="lnx"){const r=t.closest(".hrs-ln");if(r)r.remove();if(FM)FM.t=1;netPaint();return}
 if(a==="att"){const A=ATT.get(id),x=A&&A[t.dataset.w][+t.dataset.n];if(!x)return;if(x.file)openRef(X.db,x.src,x.nm,"open",X.toast);else zoomOpen(x.src,d?d.en:"");return}
 if(BUSY)return;
 if(a==="attdel"){const A=ATT.get(id),x=A&&A[t.dataset.w][+t.dataset.n];if(!x||!confirm("حذف هذا المرفق؟"))return;await run(t,()=>dropAtt(X.db,x.path,x.file?x.src:""),"حُذف المرفق");ATT.delete(id);loadAt(id);return}
 if(a==="atadd"&&d){const i=document.createElement("div");i.id="hrm-mp";t.parentNode.replaceChild(i,t);const bx=document.createElement("div");i.appendChild(bx);const M=multiPick(bx,{max:Math.max(1,9-(ATT.get(id)?ATT.get(id).a.length:0)),toast:X.toast,w:1400,cap:300000});const s=document.createElement("button");s.type="button";s.className="hrs-b p sm";s.style.marginTop="10px";s.textContent="رفع المرفقات";i.appendChild(s);
  s.onclick=()=>{const ex=M.imgs().concat(M.files());if(!ex.length||M.busy()){X.toast("اختر ملفاً أولاً","er");return}run(s,async()=>{const bad=await putFiles("hrq",id,ex);if(bad)X.toast(`تعذّر رفع ${bad} من المرفقات`,"er");loadAt(id)},"")};return}
 if(a==="send"&&FM){send(t);return}
 if(a==="emsave"){emSave(t);return}
 if(a==="pbset"){const i=g("em-pbd");if(i&&!i.disabled){i.value=t.dataset.v||"";if(FM)FM.t=1;const s=g("em-pbs");if(s&&!s.value&&V("em-hd"))s.value=V("em-hd");pbLive()}return}// ⏳ (v364)
 if(a==="pbdec"&&FM&&FM.k==="emp"){const v=t.dataset.v;if(!confirm(v==="ok"?"تثبيت الموظف وإنهاء فترة التجربة؟ يُحفظ الملف بما فيه.":v==="no"?"تسجيل أن الموظف لم يجتز فترة التجربة؟ حالة «على رأس العمل» لا تتغيّر تلقائياً.":"إلغاء قرار فترة التجربة؟"))return;emSave(t,v);return}
 if(a==="emdel"){if(!confirm("حذف ملف الموظف نهائياً؟ طلباته السابقة تبقى."))return;if(await run(t,async()=>{const b=writeBatch(X.db);b.delete(doc(X.db,"hrfile",id));b.delete(doc(X.db,"hremp",id));await withTimeout(b.commit(),15000);FL.delete(id);EM.delete(id)},"حُذف الملف")){closeM();paint()}return}
 if(a==="askok"&&ASK){ASK(t);return}
 if(!d)return;
 if(a==="ok"){approve(d,t);return}
 if(a==="no"||a==="fix"){const nt=V("ha-n");if(nt.length<2){X.toast(a==="no"?"اكتب سبب الرفض ليصل للفرع":"اكتب المطلوب استكماله ليصل للفرع","er");const f=g("ha-n");if(f)f.focus();return}if(a==="no"&&!confirm("رفض الطلب نهائياً؟"))return;
  if(await run(t,()=>step(id,a,a,a==="fix"?{fx:d.st}:{},nt),a==="no"?"رُفض الطلب وأُبلغ الفرع":"أُعيد للفرع لاستكماله")){closeM();paint()}return}
 if(a==="cancel"){if(req(d)){if(confirm("إلغاء هذا الطلب؟")&&await run(t,()=>step(id,"x","x",{},"",null,["fx"]),"أُلغي الطلب")){closeM();paint()}return}
  ask("إلغاء الطلب",`<label class="hl" for="ak-n" style="margin-top:0">سبب الإلغاء (يظهر للفرع)</label><textarea id="ak-n" maxlength="400"></textarea>`,"إلغاء الطلب",async b=>{const nt=V("ak-n");if(nt.length<2){X.toast("اكتب السبب","er");return}if(await run(b,()=>step(id,"x","x",{},nt,null,["fx"]),"أُلغي الطلب وأُبلغ الفرع")){closeM();paint()}});return}
 if(a==="undo"){const u=undoFor(d,own(),P("hr"));if(!u)return;
  // الصرف: لو سُجّلت أقساط نحذفها أولاً (القاعدة ترفض). التراجع لا يسترد مبلغاً صُرف فعلاً
  if(u.s==="ok"&&u.f==="fin"){let x=null;try{const s=await getDoc(doc(X.db,"hrx",id));x=s.exists()?s.data():null}catch(e){}if(x&&(x.pd||[]).length){X.toast("على السلفة أقساط مسجلة. احذفها من «سداد السلفة» أولاً","er");return}}
  const what=hl({s:u.s,f:u.f});
  ask("التراجع عن آخر خطوة",`<div class="hrs-sum" style="margin:0 0 4px"><span>آخر خطوة: <b data-notr style="font-size:16px">${E(u.n)}</b> ${what}</span><span>يعود الطلب إلى: <b style="font-size:16px">${E(unTo(d,u.f))}</b></span></div>${u.s==="ok"&&u.f==="fin"?`<div class="hrs-warn" style="margin:12px 0 0">المالية سجّلت الصرف. التراجع يفتح المرحلة من جديد ولا يسترد مبلغاً صُرف فعلاً.</div>`:""}<label class="hl" for="ak-n">سبب التراجع (يظهر في سجل الطلب وللفرع)</label><textarea id="ak-n" maxlength="400"></textarea>`,"تأكيد التراجع",async b=>{const nt=V("ak-n");if(nt.length<2){X.toast("اكتب السبب","er");return}if(await run(b,()=>step(id,"un",u.f,u.fx?{fx:u.fx}:{},nt,null,u.del),"↩️ تم التراجع، وأُبلغت المرحلة والفرع")){FX.delete(id);closeM();paint()}});return}
 if(a==="back"){const df=today()<addD(d.to,1)?today():addD(d.to,1);ask("تأكيد العودة إلى العمل",`<p style="margin:0 0 4px">متى باشر <b data-notr>${E(d.en)}</b> العمل فعلياً؟ موعد عودته <b data-notr dir="ltr">${E(dmy(addD(d.to,1)))}</b></p><label class="hl" for="ak-d">تاريخ المباشرة</label><input id="ak-d" type="date" min="${E(addD(d.from,1))}" max="${today()}" value="${E(df)}">`,"تأكيد العودة",async b=>{const v=V("ak-d");if(!isDate(v)||v<=d.from||v>today()){X.toast("اختر تاريخاً صحيحاً بعد بداية الإجازة وليس في المستقبل","er");return}const w=who();if(await run(b,()=>step(id,"back","back",{rt:{dt:v,e:w.e,n:w.n,at:Date.now()}},""),"✅ سُجّلت العودة")){closeM();paint()}});return}
 if(a==="ins"||a==="insx"){const x=FX.get(id);if(!x)return;let pd=(x.pd||[]).slice();
  if(a==="ins"){const v=num(V("ha-a")),left=nextIns(d,x).left;if(!(v>0)||v>left+.009){X.toast(`اكتب مبلغاً حتى ${mny(left)}`,"er");return}const w=who();pd.push({m:V("ha-m"),a:v,at:Date.now(),e:w.e,n:w.n})}
  else{if(!pd.length||!confirm("حذف آخر قسط مسجل؟"))return;pd.pop()}
  if(await run(t,async()=>{const s=await getDoc(doc(X.db,"hrx",id)),c=s.exists()?s.data():null;if(!c||(c.pd||[]).length!==(x.pd||[]).length){FX.set(id,c);X.toast("تغيّرت الأقساط قبل قليل. راجعها ثم أعد المحاولة","er");paintDet(true);return false}
   const n=Object.assign({},c,{pd,upd:Date.now()});await withTimeout(setDoc(doc(X.db,"hrx",id),n),15000);FX.set(id,n)},a==="ins"?"✅ سُجّل القسط":"حُذف القسط")){if(FM)FM.t=0;paintDet(true);paint()}return}
 if(a==="end"){if(confirm("إقفال السلفة؟")&&await run(t,()=>step(id,"end","end",{},""),"✅ أُقفلت السلفة")){closeM();paint()}return}
}
function onChange(e){
 const t=e.target;if(!X||!t)return;
 if(t.id==="hre-f"){if(t.files&&t.files[0])impPick(t.files[0]);return}
 if(t.closest&&t.closest("#hrm")){if(FM)FM.t=1;
  if(FM&&FM.k==="imp"){const i=t.dataset.hrimp!==undefined?+t.dataset.hrimp:t.dataset.hrimb!==undefined?+t.dataset.hrimb:-1,r=FM.L[i];if(r){if(t.dataset.hrimp!==undefined)r.on=t.checked;else{r.br=t.value;if(t.value)r.on=true;const c=g("hrm").querySelector('[data-hrimp="'+i+'"]');if(c)c.checked=r.on}impFoot()}return}
  if(FM&&FM.k==="emp"&&/^em-(pbd|pbs|hd|nat)$/.test(t.id))pbLive(t.id);
  if(t.id==="em-br"&&g("em-onh"))g("em-onh").style.display=depN(t.value)?"none":"";
  if(t.id==="hq-e"){const w=g("hq-ow");if(w)w.hidden=t.value!=="_"}
  if(t.id==="ha-nv"){const b=g("ha-ent");if(b)b.hidden=!t.checked;return}
  if(t.dataset.hrlink){const id=t.dataset.hrlink;if(t.value)LINK.set(id,t.value);else LINK.delete(id);FM.t=0;const d=find(id);if(d){ensure(d);paintDet(true)}return}
  if(FM&&(FM.k==="lv"||FM.k==="adv"||FM.k==="rs"))sumPaint();return}
 if(t.dataset&&t.dataset.hrf&&t.tagName==="SELECT"){UI[t.dataset.hrf]=t.value;paint();return}
 if(t.dataset&&t.dataset.hrset&&t.value){const v=t.value;t.value="";setPerm(t.dataset.hrset,v,true)}
}
let TM=0;
function onInput(e){
 const t=e.target;if(!X||!t)return;
 if(t.closest&&t.closest("#hrm")){if(FM)FM.t=1;if(FM&&FM.k==="emp"&&/^em-(pbd|pbs|hd)$/.test(t.id))pbLive(t.id);else if(FM&&(FM.k==="lv"||FM.k==="adv"||FM.k==="rs"))sumPaint();else if(t.closest("#ha-ls"))netPaint();else if(t.id==="ha-x-sal")drPaint();return}
 if(t.dataset&&t.dataset.hrf&&t.tagName==="INPUT"){UI[t.dataset.hrf]=t.value;clearTimeout(TM);TM=setTimeout(()=>{const id=t.id,p=t.selectionStart;paint();setTimeout(()=>{const n=g(id);if(n&&document.activeElement!==n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}},40)},250)}
}
