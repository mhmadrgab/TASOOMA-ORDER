// ⭐ تقييم الفروع وقرارات الجزاء (v335، 30 نوفمبر 2026، طلب محمد): يكتبها من له «تقييم الفروع» (p.ev) و«قرارات الجزاء» (p.pn) والأدمن ومالك النظام (v338؛ مشرف الفروع p.hs له الاثنتان ما لم تُزل العلامة)، وتظهر للفرع في قسم «التقييمات»،
// ويراها الأدمن ومالك النظام والموارد البشرية (تسجّل تنفيذ الجزاء). البيانات brv / pnl والقواعد في 002_rules.sql (قسم v335).
// الفرع يطّلع مرة واحدة ويرد: بعدها لا يتغيّر التقييم. القرار لا يُعدَّل: يُلغى بسبب.
import {collection,doc,getDoc,setDoc,updateDoc,deleteDoc,onSnapshot,query,where,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {zoomOpen} from "./zoom.js";
import {printStmt} from "./cust.js";
import {multiPick,saveExtras,loadAtts,dropExtras,openRef} from "./att.js";
import {hrCss,hrToast} from "./hr.js";
import {N,isDate,today,diffD,addD,dmy,nrm} from "./hrcore.js";
import {fltNew,fltHit,fltBar} from "./tzflt.js";
import {imp} from "./lazy.js";
import {C_BR,critOf,SL,PT,VIO,MAXD,pct,total,grade,tone,avg,board,weak,people} from "./evcore.js";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const g=id=>document.getElementById(id);
const V$=id=>{const e=g(id);return e?String(e.value||"").trim():""};
const clean=(s,n)=>String(s||"").replace(/[<>\u0000-\u001f]/g," ").replace(/\s+/g," ").trim().slice(0,n);
const text=(s,n)=>String(s||"").replace(/[<>]/g," ").trim().slice(0,n);
const num=s=>{const x=String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g,".");return /^\d+(\.\d+)?$/.test(x)?+x:NaN};
const dtm=t=>{const d=new Date(N(t));return d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"numeric"})+" "+d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})};
const dN=n=>n===0?"اليوم":n===1?"منذ يوم":n===2?"منذ يومين":n<=10?"منذ "+n+" أيام":"منذ "+n+" يوماً";
const dayT=n=>n===.5?"نصف يوم":n===1?"يوم واحد":n===2?"يومان":n>2&&n<=10&&n%1===0?n+" أيام":n+" يوم";
const STAR='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3L2.8 9.5l6.4-.9z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const IC_E='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.2 1 5.9L12 16.5l-5.2 2.8 1-5.9L3.5 9.2l5.9-.8z"/></svg>';
const IC_P='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10.5 13h5M10.5 17h3"/></svg>';
let X=null,UN=[],VM=new Map(),PM=new Map(),EM=new Map(),RDY=false,UI={tab:"b",br:"",q:"",old:false},DET="",FD=null,BUSY=false,MP=null,ATT=new Map(),DIRTY=false;
const isBr=()=>X&&X.mode==="branch",cv=()=>!!(X&&(X.own||X.p&&X.p.ev)),cp=()=>!!(X&&(X.own||X.p&&X.p.pn)),hr=()=>!!(X&&X.p&&X.p.hr),own=()=>!!(X&&X.own);
// 🗂 (v402) أقسام المديول في القائمة الجانبية: القائمة [[المعرّف، الاسم]]، المفتوح الآن، الانتقال (اللوحة تعيد الرسم بعده)
export const evSubs=()=>X&&!isBr()?[["b","الفروع"],["v","التقييمات"],["p","قرارات الجزاء"]]:[];
export const evSub=()=>UI.tab;
export function evGo(v){if(evSubs().some(t=>t[0]===v))UI.tab=v}
const brName=c=>{const L=(X&&X.branches?X.branches():[]).map(String);return L.find(b=>b.split("-")[0]===c)||c};
const visits=()=>[...VM.values()].sort((a,b)=>b.dt.localeCompare(a.dt)||N(b.ts)-N(a.ts)),pens=()=>[...PM.values()].sort((a,b)=>N(b.ts)-N(a.ts));
const who=()=>({e:X.me.e,n:String(X.me.n||"").slice(0,60)});
const pg=s=>{try{if(X.ping)X.ping(s)}catch(e){}};
const CSS=`
.ev-g{flex:none;min-width:64px;text-align:center;border-radius:14px;padding:8px 10px;background:var(--soft)}.ev-g b{display:block;font-size:22px;line-height:1.15;font-variant-numeric:tabular-nums}.ev-g small{font-size:12.5px;color:var(--mut)}.ev-g.t-g{background:var(--hgs)}.ev-g.t-g b{color:var(--hg)}.ev-g.t-a{background:var(--has)}.ev-g.t-a b{color:var(--ha)}.ev-g.t-r{background:var(--hrs)}.ev-g.t-r b{color:var(--hr)}
.ev-c{font:inherit;color:inherit;text-align:start;width:100%;border:1px solid var(--line);background:var(--card);border-radius:16px;padding:13px 14px;cursor:pointer;display:flex;gap:14px;align-items:center}.ev-c:hover{border-color:var(--acc)}.ev-c:focus-visible{outline:3px solid var(--ring)}.ev-c.nw{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}.ev-c>div{flex:1;min-width:0}.ev-c b.h{font-size:16px;overflow-wrap:anywhere}.ev-c p{margin:2px 0 0;color:var(--mut);font-size:14px;line-height:1.6;overflow-wrap:anywhere}.ev-c .hrs-p{margin-inline-start:6px}
.ev-ic{flex:none;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--hrs);color:var(--hr)}.ev-c.x .ev-ic,.ev-c.off .ev-ic{background:var(--soft);color:var(--mut)}
.ev-hero{display:flex;gap:18px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px;margin:0 0 18px}.ev-ring{flex:none;width:104px;height:104px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--rc) calc(var(--rp)*1%),var(--line) 0)}.ev-ring>span{width:82px;height:82px;border-radius:50%;background:var(--card);display:grid;place-items:center;align-content:center;text-align:center}.ev-ring b{font-size:25px;line-height:1.1;font-variant-numeric:tabular-nums}.ev-ring small{color:var(--mut);font-size:12.5px}.ev-hero>div:not(.ev-ring){flex:1;min-width:200px}.ev-hero h3{margin:0 0 4px;font-size:18px}.ev-hero p{margin:0;color:var(--mut);font-size:14.5px;line-height:1.8}
.ev-wk{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.ev-wk span{background:var(--has);color:var(--ink);border-radius:999px;padding:3px 11px;font-size:13.5px}
.ev-r{display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}.ev-r:last-child{border-bottom:0}.ev-r>span:not(.ev-s){flex:1;min-width:150px;font-size:15px}.ev-r em{font-style:normal;min-width:66px;text-align:end;font-size:13.5px;color:var(--mut);font-weight:700}
.ev-s{display:inline-flex}.ev-s button{border:0;background:none;padding:0;width:42px;height:44px;cursor:pointer;color:color-mix(in srgb,var(--mut) 55%,transparent);display:grid;place-items:center}.ev-s button svg path{fill:transparent}.ev-s button.on{color:#d99a1c}.ev-s button.on svg path{fill:#d99a1c}.ev-s button:focus-visible{outline:3px solid var(--ring);border-radius:10px}.ev-s i{width:20px;height:22px;display:grid;place-items:center;color:color-mix(in srgb,var(--mut) 45%,transparent)}.ev-s i svg{width:18px;height:18px}.ev-s i svg path{fill:transparent}.ev-s i.on{color:#d99a1c}.ev-s i.on svg path{fill:#d99a1c}
.ev-b{border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin:0 0 12px}.ev-b>h4{margin:0 0 6px;font-size:16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.ev-b>h4 .ev-sc{margin-inline-start:auto;font-size:14px;font-weight:800;border-radius:999px;padding:2px 11px;background:var(--soft)}.ev-sc.t-g{background:var(--hgs)!important;color:var(--hg)}.ev-sc.t-a{background:var(--has)!important;color:var(--ha)}.ev-sc.t-r{background:var(--hrs)!important;color:var(--hr)}
.ev-b textarea{width:100%;margin-top:8px;min-height:56px!important}.ev-q{background:var(--soft);border-radius:12px;padding:9px 13px;margin:8px 0 0;font-size:14.5px;line-height:1.8;white-space:pre-line;overflow-wrap:anywhere}.ev-q small{display:block;color:var(--mut);font-size:13px}
.ev-nm{display:grid;grid-template-columns:minmax(0,1fr) auto 44px;gap:8px;margin:0 0 8px}.ev-nm .hrs-sg{grid-auto-columns:auto}
@media (max-width:640px){.ev-nm{grid-template-columns:minmax(0,1fr) 44px}.ev-nm .hrs-sg{grid-column:1/-1;grid-auto-columns:minmax(0,1fr)}.ev-r>span:not(.ev-s){flex-basis:100%}.ev-r em{margin-inline-start:auto}}
#bev{margin-top:20px}`;
const css=()=>{hrCss();if(!g("ev-css")){const s=document.createElement("style");s.id="ev-css";s.textContent=CSS;document.head.appendChild(s)}};
// ctx: {db,toast,mode,code?,brn?,me,own?,p?:{hs,hr},branches?,ping,redraw?,active?,badge?,logo?}
export function initEv(ctx){
 stopEv();X=Object.assign({},ctx,{toast:hrToast(ctx.toast,"evm")});css();
 document.addEventListener("click",onClick);document.addEventListener("change",onChange);document.addEventListener("input",onInput);document.addEventListener("keydown",onKey,true);
 if(isBr()){let h=g("bev");if(!h){h=document.createElement("div");h.id="bev";h.className="hrs";const w=document.querySelector(".w"),a=g("hist");if(w)w.insertBefore(h,a?a.nextSibling:null)}}
 const q=c=>isBr()?query(collection(X.db,c),where("br","==",X.code)):query(collection(X.db,c),where("ts",">=",Date.now()-(c==="brv"?200:400)*864e5));
 UN.push(onSnapshot(q("brv"),s=>{RDY=true;VM=new Map();s.docs.forEach(d=>VM.set(d.id,Object.assign({id:d.id},d.data())));live()},()=>{RDY=true;paint()}));
 UN.push(onSnapshot(q("pnl"),s=>{PM=new Map();s.docs.forEach(d=>PM.set(d.id,Object.assign({id:d.id},d.data())));live()},()=>{}));
 if(cv()||cp())UN.push(onSnapshot(collection(X.db,"hremp"),s=>{EM=new Map();s.docs.forEach(d=>EM.set(d.id,Object.assign({id:d.id},d.data())))},()=>{}));
 paint();
}
export function stopEv(){
 UN.forEach(f=>{try{f()}catch(e){}});UN=[];VM=new Map();PM=new Map();EM=new Map();ATT=new Map();RDY=false;DET="";FD=null;BUSY=false;MP=null;DIRTY=false;UI={tab:"b",br:"",q:"",old:false};
 document.removeEventListener("click",onClick);document.removeEventListener("change",onChange);document.removeEventListener("input",onInput);document.removeEventListener("keydown",onKey,true);
 const h=g("bev");if(h)h.remove();const m=g("evm");if(m)m.remove();X=null}
function live(){paint();if(X&&X.badge)X.badge();if(DET&&!DIRTY)paintDet()}
function paint(){if(!X)return;if(isBr()){const h=g("bev");if(h){h.innerHTML=branchHtml();h.dataset.n=String(news())}}else if(X.redraw&&X.active&&X.active())X.redraw()}
const news=()=>visits().filter(d=>!d.ack).length+pens().filter(p=>!p.ack&&p.st==="on").length;
// عدّاد القائمة: للموارد البشرية قرارات خصم/إيقاف لم تُنفَّذ بعد
export const evCount=()=>hr()?pens().filter(p=>p.st==="on"&&!p.ex&&(p.t==="ded"||p.t==="sus")).length:0;
const gaugeOf=p=>`<span class="ev-g t-${tone(p)}"><b data-notr>${p===null?"—":p+"%"}</b><small>${grade(p)||"بلا درجة"}</small></span>`;
const stars=v=>`<span class="ev-s" role="img" aria-label="${v} من 5">${[1,2,3,4,5].map(i=>`<i class="${i<=v?"on":""}">${STAR}</i>`).join("")}</span>`;
const cardV=d=>`<button type="button" class="ev-c${isBr()&&!d.ack?" nw":""}" data-ev="v" data-i="${E(d.id)}">${gaugeOf(total(d))}<div><b class="h">${isBr()?`زيارة <span data-notr>${E(dmy(d.dt))}</span>`:`<span data-notr>‎${E(d.brn)}</span>`}</b>${!d.ack?`<span class="hrs-p ${isBr()?"":"s-fix"}">${isBr()?"جديد":"لم يطّلع الفرع"}</span>`:""}<p>${isBr()?"":`<span data-notr>${E(dmy(d.dt))}</span> · `}<span data-notr>${E(d.by&&d.by.n||"")}</span>${(d.ppl||[]).length?` · ${d.ppl.length} من الموظفين`:""}${d.nt?` · <span data-notr>${E(String(d.nt).slice(0,90))}</span>`:""}</p></div></button>`;
const penTxt=p=>PT[p.t]+(p.days?" · "+dayT(N(p.days)):"");
const penSt=p=>p.st==="x"?`<span class="hrs-p s-x">ملغي</span>`:p.ex?`<span class="hrs-p s-ok">نُفِّذ</span>`:!p.ack?`<span class="hrs-p ${isBr()?"":"s-fix"}">${isBr()?"جديد":"لم يطّلع الفرع"}</span>`:"";
const cardP=p=>`<button type="button" class="ev-c${isBr()&&!p.ack&&p.st==="on"?" nw":""}${p.st==="x"?" off":""}" data-ev="p" data-i="${E(p.id)}"><span class="ev-ic">${IC_P}</span><div><b class="h" data-notr>${E(p.en)}</b>${penSt(p)}<p>${E(penTxt(p))} · <span data-notr>${E(p.vio)}</span><br>${isBr()?"":`<span data-notr>‎${E(p.brn)}</span> · `}<span data-notr>${E(dmy(p.dt))}</span> · <span data-notr>${E(p.by&&p.by.n||"")}</span></p></div></button>`;
// ---------- الفرع ----------
function hero(V,P,t){
 const R=V.filter(d=>diffD(d.dt,today())<=90),a=avg(R.map(total)),w=weak(R,3),c={g:"var(--hg)",a:"var(--ha)",r:"var(--hr)",n:"var(--line)"}[tone(a)];
 return `<div class="ev-hero"><div class="ev-ring" style="--rp:${a===null?0:a};--rc:${c};flex:none"><span><b data-notr>${a===null?"—":a+"%"}</b><small>${grade(a)||"بلا درجة"}</small></span></div><div><h3>${t}</h3><p>متوسط آخر 90 يوماً من ${R.length} زيارة${P.filter(p=>p.st==="on").length?` · قرارات جزاء سارية: ${P.filter(p=>p.st==="on").length}`:""}</p>${w.length?`<div class="ev-wk">${w.map(x=>`<span>${E(x.t)} <b data-notr>${x.p}%</b></span>`).join("")}</div>`:R.length?`<p>كل البنود 80% فأكثر.</p>`:""}</div></div>`;
}
function branchHtml(){
 const V=visits(),P=pens();
 return `<div class="hrs-top"><div><h2>التقييمات</h2><p>تقييمات مشرف الفروع لفرعك وموظفيه، وقرارات الجزاء. افتح كل جديد واضغط «اطّلعنا».</p></div></div>
 ${!RDY?`<div class="hrs-e">جارٍ التحميل…</div>`:!V.length&&!P.length?`<div class="hrs-e"><b>لا تقييمات بعد</b>تظهر هنا بعد زيارة مشرف الفروع.</div>`:`${V.length?hero(V,P,"مستوى الفرع"):""}${P.length?`<h3 class="hrs-h">قرارات الجزاء <span data-notr>${P.length}</span></h3><div class="hrs-l">${P.slice(0,UI.old?200:5).map(cardP).join("")}</div>`:""}${V.length?`<h3 class="hrs-h">الزيارات <span data-notr>${V.length}</span></h3><div class="hrs-l">${V.slice(0,UI.old?200:8).map(cardV).join("")}</div>`:""}${!UI.old&&(V.length>8||P.length>5)?`<p style="text-align:center"><button type="button" class="hrs-b" data-ev="more">عرض الكل</button></p>`:""}`}`;
}
// ---------- اللوحة ----------
// (v441) الفلتر الموحّد FE: بحث + فرع (+ الفترة والحالة في التقييمات والقرارات)
const FE=fltNew();
const hit=(t,br,dt,st)=>fltHit(UI.tab==="b"?Object.assign({},FE,{f:"",t:""}):FE,{t:[t,br],d:dt,o:{br:br,st:st===undefined?FE.o.st:st}});
const hitV=d=>hit([d.brn,d.by&&d.by.n].concat((d.ppl||[]).map(p=>p.n)).join(" "),d.br,d.dt),hitP=p=>hit([p.brn,p.en,p.vio,p.no,p.desc,PT[p.t]].join(" "),p.br,p.dt,p.st==="x"?"x":p.ex?"ex":"on");
export function evView(){
 if(!X||isBr())return "";
 const V=visits(),P=pens(),B=(X.branches?X.branches():[]);
 const T=[["b","الفروع",0],["v","التقييمات",V.length],["p","قرارات الجزاء",P.filter(p=>p.st==="on").length]];
 const fl=fltBar("ev",FE,{ph:UI.tab==="p"?"ابحث برقم القرار أو اسم الموظف أو المخالفة أو الفرع":"ابحث بالفرع أو اسم الموظف",d:UI.tab==="b"?false:UI.tab==="p"?"تاريخ القرار":"تاريخ الزيارة",sel:[{k:"br",l:"كل الفروع",v:B.map(b=>[String(b).split("-")[0],"\u200e"+b])},UI.tab==="p"?{k:"st",l:"كل الحالات",v:[["on","ساري",1],["ex","نُفِّذ",1],["x","ملغي",1]]}:null]},paint);
 let body="";
 if(UI.tab==="b"){
  const L=board(B.map(b=>String(b).split("-")[0]),V,P,today(),diffD).filter(x=>hit(brName(x.br),x.br)).sort((a,b)=>(a.avg===null?999:a.avg)-(b.avg===null?999:b.avg)),late=L.filter(x=>x.since===null||x.since>30).length;
  body=`${late?`<div class="hrs-warn">فروع لم تُزر منذ أكثر من 30 يوماً: <b data-notr>${late}</b></div>`:""}<div class="hrs-tw"><table class="hrs-tb r"><thead><tr><th>الفرع</th><th>متوسط 90 يوماً</th><th>آخر زيارة</th><th>عدد الزيارات</th><th>جزاءات 90 يوماً</th><th></th></tr></thead><tbody>${L.map(x=>`<tr><td><b data-notr>‎${E(brName(x.br))}</b></td><td data-l="المتوسط">${x.avg===null?"—":`<span class="ev-sc t-${tone(x.avg)}" style="border-radius:999px;padding:2px 11px;font-weight:800"><span data-notr>${x.avg}%</span> ${grade(x.avg)}</span>`}</td><td data-l="آخر زيارة">${x.last?`<span data-notr>${E(dmy(x.last))}</span> · <span${x.since>30?' class="hrs-p s-fix"':""}>${dN(Math.max(0,x.since))}</span>`:`<span class="hrs-p s-fix">لم يُزر بعد</span>`}</td><td data-l="الزيارات" data-notr>${x.n}</td><td data-l="الجزاءات" data-notr>${x.pn||"—"}</td><td><button type="button" class="hrs-b sm" data-ev="br" data-b="${E(x.br)}">التفاصيل</button>${cv()?` <button type="button" class="hrs-b sm p" data-ev="newv" data-b="${E(x.br)}">تقييم</button>`:""}</td></tr>`).join("")}</tbody></table></div>`;
 }else if(UI.tab==="v"){const L=V.filter(hitV);body=L.length?`<div class="hrs-l">${L.slice(0,150).map(cardV).join("")}</div>`:`<div class="hrs-e"><b>${RDY?"لا تقييمات":"جارٍ التحميل…"}</b>${RDY&&cv()?"ابدأ بزر «تقييم زيارة».":""}</div>`}
 else{const L=P.filter(hitP);body=L.length?`<div class="hrs-l">${L.slice(0,200).map(cardP).join("")}</div>`:`<div class="hrs-e"><b>لا قرارات جزاء</b></div>`}
 return `<div class="hrs"><div class="hrs-top"><div><h2>تقييم الفروع</h2><p>${cv()||cp()?"قيّم الفرع ومديره وموظفيه بعد كل زيارة. التقييم والقرار يصلان للفرع فوراً.":"للمشاهدة. التقييم وقرارات الجزاء لمن له صلاحيتهما في «الصلاحيات»."}</p></div>${cv()?`<button type="button" class="hrs-b p" data-ev="newv">⭐ تقييم زيارة</button>`:""}${cp()?`<button type="button" class="hrs-b bad" data-ev="newp">قرار جزاء</button>`:""}<button type="button" class="hrs-b" data-ev="xl">📥 ${UI.tab==="p"?"تصدير الجزاءات إكسل":UI.tab==="v"?"تصدير التقييمات إكسل":"تصدير إكسل"}</button></div>
 <div class="hrs-tabs" role="tablist">${T.map(t=>`<button type="button" role="tab" aria-selected="${UI.tab===t[0]}" class="hrs-chip${UI.tab===t[0]?" on":""}" data-ev="tab" data-v="${t[0]}">${t[1]}${t[2]?` <span data-notr>${t[2]}</span>`:""}</button>`).join("")}</div>${fl}${body}</div>`;
}
// ---------- النافذة ----------
function modal(h){let m=g("evm");if(!m){m=document.createElement("div");m.id="evm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m)}m.className="hrs hrs-mo on";m.innerHTML=`<div>${h}</div>`;m.scrollTop=0}
function closeM(){const m=g("evm");if(m){m.className="hrs hrs-mo";m.innerHTML=""}DET="";FD=null;MP=null;BUSY=false;DIRTY=false}
const head=(ic,t,s,adv)=>`<div class="hrs-mh"><i class="${adv?"adv":""}">${ic}</i><div><h3>${t}</h3><small>${s}</small></div><button type="button" class="hrs-x" data-ev="mx" data-close aria-label="إغلاق">✕</button></div>`;
function onKey(e){if(e.key!=="Escape"||!X)return;const m=g("evm"),z=g("zbx");if(z&&z.classList.contains("on"))return;if(m&&m.classList.contains("on")&&!DIRTY)closeM()}
async function fail(e){const w=await failReason(e);if(X)X.toast(w==="denied"?"غير مسموح. ربما اطّلع الفرع عليه، أو لا حساب لهذا الفرع، أو لم تُحدَّث القواعد":FAIL_MSG[w]||"تعذّر الحفظ","er")}
async function run(t,fn,msg){if(BUSY)return false;BUSY=true;if(t)t.disabled=true;try{const r=await fn();if(r!==false){BUSY=false;if(msg)X.toast(msg);return true}}catch(x){fail(x)}BUSY=false;if(t)t.disabled=false;return false}
const brOpts=sel=>`<option value="">اختر الفرع</option>${(X.branches?X.branches():[]).map(b=>{const c=String(b).split("-")[0];return `<option data-notr value="${E(c)}"${sel===c?" selected":""}>‎${E(b)}</option>`}).join("")}`;
const emOf=br=>[...EM.values()].filter(e=>e.br===br&&e.on===true).sort((a,b)=>String(a.n).localeCompare(String(b.n),"ar"));
const pick=(sc,i)=>critOf(i<0?"br":FD.ppl[i].r).map(c=>{const v=N((sc||{})[c[0]]);return `<div class="ev-r"><span>${c[1]}</span><span class="ev-s" style="flex:none;min-width:0" role="group" aria-label="${c[1]}">${[1,2,3,4,5].map(n=>`<button type="button" data-ev="st" data-p="${i}" data-k="${c[0]}" data-v="${n}" class="${n<=v?"on":""}" aria-label="${c[1]}: ${n} ${SL[n]}" aria-pressed="${n===v}">${STAR}</button>`).join("")}</span><em data-sl="${i}|${c[0]}">${SL[v]||"—"}</em></div>`}).join("");
const scPill=(sc,i)=>{const p=pct(sc);return `<span class="ev-sc t-${tone(p)}" data-sc="${i}" data-notr>${p===null?"—":p+"%"}</span>`};
function pplHtml(){const A=emOf(FD.br),used=FD.ppl.map(p=>p.emp);
 return FD.ppl.map((p,i)=>`<div class="ev-b"><div class="ev-nm">${A.length?`<select data-evp="emp" data-p="${i}" aria-label="الموظف"><option value="">اختر الموظف</option>${A.map(e=>used.indexOf(e.id)>=0&&p.emp!==e.id?"":`<option data-notr value="${E(e.id)}"${p.emp===e.id?" selected":""}>${E(e.n)}${e.job?" · "+E(e.job):""}</option>`).join("")}<option value="_"${p.typed?" selected":""}>موظف غير موجود في القائمة</option></select>`:`<input data-evp="n" data-p="${i}" maxlength="60" value="${E(p.n||"")}" placeholder="اسم الموظف" aria-label="اسم الموظف" autocomplete="off">`}<div class="hrs-sg"><label><input type="radio" name="evr${i}" data-evp="r" data-p="${i}" value="em"${p.r==="em"?" checked":""}>موظف</label><label><input type="radio" name="evr${i}" data-evp="r" data-p="${i}" value="mg"${p.r==="mg"?" checked":""}>مدير الفرع</label></div><button type="button" class="hrs-x" data-ev="pdel" data-p="${i}" aria-label="حذف الشخص">✕</button></div>${A.length&&p.typed?`<input data-evp="n" data-p="${i}" maxlength="60" value="${E(p.n||"")}" placeholder="اسم الموظف" aria-label="اسم الموظف" autocomplete="off" style="margin-bottom:8px">`:""}<h4 style="margin:0">تقييمه ${scPill(p.sc,i)}</h4>${pick(p.sc,i)}<textarea data-evp="nt" data-p="${i}" maxlength="400" placeholder="ملاحظة عنه (اختياري)" aria-label="ملاحظة">${E(p.nt||"")}</textarea></div>`).join("")}
function visitForm(br,r){
 DET="";DIRTY=false;FD=r?{k:"v",id:r.id,br:r.br,dt:r.dt,sc:Object.assign({},r.sc),nt:r.nt||"",ppl:(r.ppl||[]).map(p=>Object.assign({},p,{sc:Object.assign({},p.sc),typed:!p.emp}))}:{k:"v",id:"",br:br||"",dt:today(),sc:{},nt:"",ppl:[]};
 modal(`${head(IC_E,r?"تعديل التقييم":"تقييم زيارة","يصل للفرع فور الحفظ")}<div class="hrs-mb hrs-fm"><div class="hrs-g2"><div><label class="hl" for="ev-br" style="margin-top:0">الفرع</label><select id="ev-br"${r?" disabled":""}>${brOpts(FD.br)}</select></div><div><label class="hl" for="ev-dt" style="margin-top:0">تاريخ الزيارة</label><input id="ev-dt" type="date" max="${today()}" min="${addD(today(),-60)}" value="${E(FD.dt)}"></div></div>
 <h3 class="hrs-h">الفرع</h3><div class="ev-b"><h4>تقييم الفرع ${scPill(FD.sc,-1)}</h4>${pick(FD.sc,-1)}<textarea id="ev-nt" maxlength="1000" placeholder="ملاحظات الزيارة والمطلوب من الفرع (اختياري)" aria-label="ملاحظات الزيارة">${E(FD.nt)}</textarea></div>
 <h3 class="hrs-h">المدير والموظفون</h3><div id="ev-pp">${pplHtml()}</div><button type="button" class="hrs-b" data-ev="padd">➕ إضافة شخص</button>
 <div class="hrs-sum"><span>الدرجة الكلية <b data-notr id="ev-tot">—</b></span><span style="color:var(--mut)">البند الذي لا تقيّمه لا يُحسب.</span></div>
 <label class="hl">صور (اختياري)</label><div id="ev-at"></div><div class="hrs-btns"><button type="button" class="hrs-b p gw" data-ev="vsave">${r?"حفظ التعديل":"حفظ وإرسال للفرع"}</button>${r?`<button type="button" class="hrs-b bad" data-ev="vdel" data-i="${E(r.id)}">حذف التقييم</button>`:""}</div></div>`);
 MP=multiPick(g("ev-at"),{max:6,toast:X.toast,w:1400,cap:300000,pdf:false});totPaint();
}
function totPaint(){const e=g("ev-tot");if(e&&FD){const t=total(FD);e.textContent=t===null?"—":t+"% "+grade(t)}}
async function putFiles(col,id){if(!MP)return 0;const ex=MP.imgs().concat(MP.files());if(!ex.length)return 0;let st=2;try{const l=await loadAtts(X.db,col,id,"x");st=l.reduce((a,x)=>Math.max(a,x.k+1),2)}catch(e){}ATT.delete(id);return saveExtras(X.db,col,id,ex,st)}
async function vsave(t){
 const ed=FD.id,dt=V$("ev-dt");if(!FD.br){X.toast("اختر الفرع","er");return}if(!isDate(dt)||dt>today()){X.toast("اختر تاريخ الزيارة (ليس في المستقبل)","er");return}
 const ppl=[];for(let i=0;i<FD.ppl.length;i++){const p=FD.ppl[i],n=clean(p.n,60);if(pct(p.sc)===null&&!n)continue;if(n.length<3){X.toast("اكتب أو اختر اسم كل شخص قيّمته","er");return}if(pct(p.sc)===null){X.toast("قيّم بنداً واحداً على الأقل لـ "+n,"er");return}ppl.push(Object.assign({r:p.r,n,sc:p.sc},p.emp&&!p.typed?{emp:p.emp}:{},text(p.nt,400)?{nt:text(p.nt,400)}:{}))}
 if(pct(FD.sc)===null&&!ppl.length){X.toast("قيّم الفرع أو شخصاً واحداً على الأقل","er");return}
 if(MP&&MP.busy()){X.toast("انتظر تجهيز الصور","er");return}
 const now=Date.now(),nt=text(V$("ev-nt"),1000),o=ed?VM.get(ed):null;if(ed&&!o){X.toast("حُذف التقييم","er");return}
 const d=Object.assign({br:FD.br,brn:String(ed?o.brn:brName(FD.br)).slice(0,60),dt,sc:FD.sc,ppl,by:ed?o.by:who(),ts:ed?o.ts:now},nt?{nt}:{},ed?{upd:now}:{});
 const ref=ed?doc(X.db,"brv",ed):doc(collection(X.db,"brv"));let bad=0;
 if(await run(t,async()=>{await withTimeout(setDoc(ref,d),20000);bad=await putFiles("brv",ref.id)},"")){closeM();X.toast(bad?"حُفظ التقييم، وتعذّر رفع بعض الصور":ed?"✅ حُفظ التعديل":"✅ وصل التقييم للفرع",bad?"er":"");if(!ed)pg("v:"+ref.id)}
}
function penForm(br,n,emp){
 DET="";DIRTY=false;FD={k:"p",br:br||"",emp:emp||""};
 modal(`${head(IC_P,"قرار جزاء","يصل للفرع والموارد البشرية فور الإصدار")}<div class="hrs-mb hrs-fm"><div class="hrs-g2"><div><label class="hl" for="ev-br" style="margin-top:0">الفرع</label><select id="ev-br">${brOpts(FD.br)}</select></div><div><label class="hl" for="ev-dt" style="margin-top:0">تاريخ المخالفة</label><input id="ev-dt" type="date" max="${today()}" min="${addD(today(),-60)}" value="${today()}"></div></div><div id="ev-pe">${penEmp(n)}</div>
 <label class="hl" for="ev-vio">المخالفة</label><select id="ev-vio"><option value="">اختر المخالفة</option>${VIO.map(v=>`<option>${v}</option>`).join("")}<option value="_">مخالفة أخرى</option></select><input id="ev-vo" maxlength="60" placeholder="اكتب المخالفة" aria-label="المخالفة" hidden style="margin-top:8px">
 <label class="hl">القرار</label><div class="hrs-ty">${Object.keys(PT).map((k,i)=>`<label><input type="radio" name="ev-t" value="${k}"${i===0?" checked":""}>${PT[k]}</label>`).join("")}</div>
 <div id="ev-dw" hidden><label class="hl" for="ev-d">عدد الأيام (حتى ${MAXD})</label><input id="ev-d" inputmode="decimal" dir="ltr" value="1"></div>
 <label class="hl" for="ev-de">تفاصيل ما حدث (5 أحرف على الأقل)</label><textarea id="ev-de" maxlength="1000" placeholder="مثال: رفع صوته على عميل يوم السبت أمام الكاشير"></textarea><label class="hl">مستندات أو صور (اختياري، يراها الفرع)</label><div id="ev-at"></div>
 <div class="hrs-warn" style="margin:14px 0 0">يظهر القرار في حساب الفرع المشترك، فيراه كل من يفتحه. ولا يُعدَّل بعد الإصدار، بل يُلغى بسبب.</div>
 <div class="hrs-btns"><button type="button" class="hrs-b p gw" data-ev="psave">إصدار القرار</button><button type="button" class="hrs-b" data-ev="mx">إلغاء</button></div></div>`);
 MP=multiPick(g("ev-at"),{max:6,toast:X.toast,w:1400,cap:300000});
}
function penEmp(n){const A=emOf(FD.br),L=A.length&&!(n&&!FD.emp);return `${A.length?`<label class="hl" for="ev-e">الموظف</label><select id="ev-e"><option value="">اختر الموظف</option>${A.map(e=>`<option data-notr value="${E(e.id)}"${FD.emp===e.id?" selected":""}>${E(e.n)}${e.job?" · "+E(e.job):""}</option>`).join("")}<option value="_"${L?"":" selected"}>موظف غير موجود في القائمة</option></select>`:""}<div id="ev-ew"${L?" hidden":""}><label class="hl" for="ev-en">اسم الموظف كاملاً</label><input id="ev-en" maxlength="60" value="${E(FD.emp?"":n||"")}" autocomplete="off"></div>`}
const rad=n=>{const e=document.querySelector(`#evm input[name="${n}"]:checked`);return e?e.value:""};
async function psave(t){
 const es=V$("ev-e"),em=es&&es!=="_"?EM.get(es):null,en=em?em.n:clean(V$("ev-en"),60),vv=V$("ev-vio"),vio=vv==="_"?clean(V$("ev-vo"),60):vv,ty=rad("ev-t"),dt=V$("ev-dt"),desc=text(V$("ev-de"),1000),dd=num(V$("ev-d")),need=ty==="ded"||ty==="sus";
 if(!FD.br){X.toast("اختر الفرع","er");return}if(en.length<3){X.toast("اختر الموظف أو اكتب اسمه كاملاً","er");return}if(!isDate(dt)||dt>today()){X.toast("اختر تاريخ المخالفة (ليس في المستقبل)","er");return}if(!vio){X.toast("اختر المخالفة","er");return}if(desc.length<5){X.toast("اكتب تفاصيل ما حدث (5 أحرف على الأقل)","er");const f=g("ev-de");if(f)f.focus();return}
 if(need&&!(dd>0&&dd<=MAXD)){X.toast("اكتب عدد الأيام من نصف يوم حتى "+MAXD,"er");return}if(MP&&MP.busy()){X.toast("انتظر تجهيز الصور","er");return}
 if(!confirm(`إصدار قرار «${PT[ty]}${need?" · "+dayT(dd):""}» على ${en}؟\nيصل للفرع والموارد البشرية الآن، ولا يُعدَّل بعدها.`))return;
 const D=new Date(),z=n=>(n<10?"0":"")+n,no="PN-"+FD.br+"-"+String(D.getFullYear()).slice(2)+z(D.getMonth()+1)+z(D.getDate())+"-"+z(D.getHours())+z(D.getMinutes())+z(D.getSeconds());
 const d=Object.assign({no,br:FD.br,brn:brName(FD.br).slice(0,60),en,t:ty,vio,dt,desc,by:who(),ts:Date.now(),st:"on"},em?{emp:em.id}:{},em&&em.job?{job:em.job}:{},need?{days:dd}:{}),ref=doc(collection(X.db,"pnl"));let bad=0;
 if(await run(t,async()=>{await withTimeout(setDoc(ref,d),20000);bad=await putFiles("pnl",ref.id)},"")){closeM();X.toast(bad?"صدر القرار، وتعذّر رفع بعض المستندات":"✅ صدر القرار ووصل للفرع",bad?"er":"");pg("p:"+ref.id)}
}
// ---------- التفاصيل ----------
export function evOpen(id){if(!X)return;let n=0;const iv=setInterval(()=>{if(!X||++n>40){clearInterval(iv);return}const k=VM.has(id)?"v":PM.has(id)?"p":"";if(k){clearInterval(iv);openDet(k+":"+id)}},400)}
function openDet(k){DET=k;DIRTY=false;FD=null;MP=null;modal(`<div id="evm-t"></div>`);const id=k.slice(2);if(k[0]!=="b"&&!ATT.has(id))loadAtts(X.db,k[0]==="v"?"brv":"pnl",id,"x").catch(()=>[]).then(L=>{ATT.set(id,L);if(DET===k&&!DIRTY)paintDet()});paintDet()}
const atts=id=>{const L=ATT.get(id);return L&&L.length?`<div class="hrs-sec"><h4>المرفقات</h4><div class="hrs-at">${L.map((x,i)=>`<span><button type="button" class="v${x.file||x.pdf?" pf":""}" data-ev="att" data-i="${E(id)}" data-n="${i}">${x.file||x.pdf?`📄 <span data-notr>${E(x.nm||"ملف")}</span>`:`<img src="${E(x.src)}" alt="مرفق ${i+1}">`}</button></span>`).join("")}</div></div>`:""};
const rows=(sc,r)=>critOf(r).filter(c=>N((sc||{})[c[0]])).map(c=>`<div class="ev-r"><span>${c[1]}</span>${stars(N(sc[c[0]]))}<em>${SL[N(sc[c[0]])]||""}</em></div>`).join("");
const ackBox=(d,k,ph)=>isBr()&&!d.ack&&d.st!=="x"?`<div class="hrs-act hrs-fm"><h4>${k==="v"?"اطّلاع الفرع":"اطّلاع الفرع وإفادة الموظف"}</h4><textarea id="ev-ak" maxlength="600" placeholder="${ph}" aria-label="${ph}"></textarea><div class="hrs-btns"><button type="button" class="hrs-b ok gw" data-ev="ack" data-k="${k}" data-i="${E(d.id)}">اطّلعنا</button></div></div>`:d.ack?`<div class="ev-q"><small>${k==="v"?"اطّلع الفرع":"اطّلع الفرع، وإفادة الموظف"} · <bdi dir="ltr" data-notr>${E(dtm(d.ack.at))}</bdi></small><span data-notr>${E(d.ack.nt||"")}</span>${d.ack.nt?"":"بلا رد"}</div>`:"";
function paintDet(){
 const b=g("evm-t");if(!b)return;const id=DET.slice(2),k=DET[0],m=g("evm"),sc=m.scrollTop;
 if(k==="b"){const V=visits().filter(d=>d.br===id),P=pens().filter(p=>p.br===id),L=people(V,P);
  b.innerHTML=`${head(IC_E,`<span data-notr>‎${E(brName(id))}</span>`,"سجل التقييمات وقرارات الجزاء")}<div class="hrs-mb">${hero(V,P,"مستوى الفرع")}${cv()||cp()?`<div class="hrs-btns" style="margin:0 0 6px">${cv()?`<button type="button" class="hrs-b p gw" data-ev="newv" data-b="${E(id)}">⭐ تقييم زيارة</button>`:""}${cp()?`<button type="button" class="hrs-b bad" data-ev="newp" data-b="${E(id)}">قرار جزاء</button>`:""}</div>`:""}${L.length?`<h3 class="hrs-h">الأشخاص</h3><div class="hrs-tw"><table class="hrs-tb r"><thead><tr><th>الاسم</th><th>المتوسط</th><th>عدد التقييمات</th><th>الجزاءات</th></tr></thead><tbody>${L.map(p=>`<tr><td><b data-notr>${E(p.n)}</b> ${p.r==="mg"?'<span class="hrs-p">مدير الفرع</span>':""}</td><td data-l="المتوسط">${p.p===null?"—":`<span data-notr>${p.p}%</span> ${grade(p.p)}`}</td><td data-l="التقييمات" data-notr>${p.c}</td><td data-l="الجزاءات" data-notr>${p.pn||"—"}</td></tr>`).join("")}</tbody></table></div>`:""}${P.length?`<h3 class="hrs-h">قرارات الجزاء</h3><div class="hrs-l">${P.slice(0,30).map(cardP).join("")}</div>`:""}${V.length?`<h3 class="hrs-h">الزيارات</h3><div class="hrs-l">${V.slice(0,30).map(cardV).join("")}</div>`:`<div class="hrs-e">لا زيارات بعد</div>`}</div>`;m.scrollTop=sc;return}
 if(k==="v"){const d=VM.get(id);if(!d){closeM();return}const bs=rows(d.sc,"br"),t=total(d);
  b.innerHTML=`${head(IC_E,isBr()?`زيارة <span data-notr>${E(dmy(d.dt))}</span>`:`<span data-notr>‎${E(d.brn)}</span>`,`${isBr()?"":`<span data-notr>${E(dmy(d.dt))}</span> · `}قيّمها <span data-notr>${E(d.by&&d.by.n||"")}</span>`)}<div class="hrs-mb"><div class="hrs-sum" style="margin:0 0 14px"><span>الدرجة الكلية <b data-notr>${t===null?"—":t+"%"}</b> ${grade(t)}</span></div>${bs?`<div class="ev-b"><h4>الفرع ${scPill(d.sc,-1)}</h4>${bs}${d.nt?`<div class="ev-q"><small>ملاحظات الزيارة</small><span data-notr>${E(d.nt)}</span></div>`:""}</div>`:d.nt?`<div class="ev-q" style="margin:0 0 12px"><small>ملاحظات الزيارة</small><span data-notr>${E(d.nt)}</span></div>`:""}${(d.ppl||[]).map((p,i)=>`<div class="ev-b"><h4><span data-notr>${E(p.n)}</span> <span class="hrs-p">${p.r==="mg"?"مدير الفرع":"موظف"}</span>${scPill(p.sc,i)}</h4>${rows(p.sc,p.r)}${p.nt?`<div class="ev-q"><small>ملاحظة</small><span data-notr>${E(p.nt)}</span></div>`:""}</div>`).join("")}${atts(id)}${ackBox(d,"v","رد الفرع أو ما سيُعالج (اختياري)")}<div class="hrs-btns">${cv()&&!d.ack&&d.by&&d.by.e===X.me.e?`<button type="button" class="hrs-b" data-ev="vedit" data-i="${E(id)}">تعديل التقييم</button>`:""}${cv()&&!d.ack&&d.by&&d.by.e===X.me.e?`<button type="button" class="hrs-b bad" data-ev="vdel" data-i="${E(id)}">حذف التقييم</button>`:own()?`<button type="button" class="hrs-b bad" data-ev="vdel" data-i="${E(id)}">حذف التقييم</button>`:""}</div></div>`;m.scrollTop=sc;return}
 const p=PM.get(id);if(!p){closeM();return}const cell=(t,v,w)=>v?`<div${w?' class="hw"':""}><small>${t}</small><b>${v}</b></div>`:"",mineP=cp()&&p.by&&p.by.e===X.me.e;
 b.innerHTML=`${head(IC_P,`<span data-notr>${E(p.en)}</span>`,`<bdi data-notr dir="ltr">${E(p.no)}</bdi> · <bdi data-notr dir="ltr">${E(p.brn)}</bdi>`)}<div class="hrs-mb"><div class="hrs-dl" style="margin-top:0">${cell("القرار",E(penTxt(p)))}${cell("المخالفة",`<span data-notr>${E(p.vio)}</span>`)}${cell("تاريخ المخالفة",`<span data-notr>${E(dmy(p.dt))}</span>`)}${cell("الوظيفة",p.job?`<span data-notr>${E(p.job)}</span>`:"")}${cell("أصدره",`<span data-notr>${E(p.by&&p.by.n||"")}</span>`)}${cell("وقت الإصدار",`<bdi dir="ltr" data-notr>${E(dtm(p.ts))}</bdi>`)}${cell("تفاصيل ما حدث",`<span data-notr>${E(p.desc)}</span>`,1)}</div>
 ${p.xn?`<div class="ev-q" style="background:var(--hrs)"><small>أُلغي القرار · <span data-notr>${E(p.xn.n)}</span> · <bdi dir="ltr" data-notr>${E(dtm(p.xn.at))}</bdi></small><span data-notr>${E(p.xn.nt||"")}</span></div>`:""}${p.ex?`<div class="ev-q" style="background:var(--hgs)"><small>نفّذته الموارد البشرية · <span data-notr>${E(p.ex.n)}</span> · <bdi dir="ltr" data-notr>${E(dtm(p.ex.at))}</bdi></small></div>`:""}${atts(id)}${ackBox(p,"p","إفادة الموظف أو رد الفرع (اختياري)")}
 <div id="ev-xw"></div><div class="hrs-btns">${(hr()||own())&&p.st==="on"&&!p.ex?`<button type="button" class="hrs-b ok" data-ev="ex" data-i="${E(id)}">تسجيل التنفيذ</button>`:""}${(mineP||hr()||own())&&p.st==="on"&&!p.ex?`<button type="button" class="hrs-b bad" data-ev="xn" data-i="${E(id)}">إلغاء القرار</button>`:""}<button type="button" class="hrs-b" data-ev="print" data-i="${E(id)}">🖨 طباعة القرار</button>${own()?`<button type="button" class="hrs-b bad" data-ev="pdelq" data-i="${E(id)}">حذف نهائي</button>`:""}</div></div>`;m.scrollTop=sc;
}
function printPen(p){const NT=v=>v?`<span data-notr>${E(v)}</span>`:"";const TR=(t,v)=>v?`<tr><td style="width:30%;color:#444;border:1px solid #999;padding:2.5mm 3mm">${t}</td><td style="border:1px solid #999;padding:2.5mm 3mm"><b>${v}</b></td></tr>`:"",sg=(t,v)=>`<td style="border:1px solid #999;padding:3mm;height:28mm;vertical-align:top;text-align:center"><span style="color:#444">${t}</span><br>${v?`<b>${E(v)}</b>`:""}</td>`;
 printStmt(`<div class="st"><div class="ph">${X.logo?`<img src="${X.logo}" alt="">`:""}<h2>قرار جزاء</h2><div dir="ltr">${E(p.no)}</div></div><table style="width:100%;border-collapse:collapse;font-size:11.5pt;margin-bottom:6mm">${TR("الموظف",NT(p.en))}${TR("الوظيفة",NT(p.job))}${TR("الفرع",E(p.brn))}${TR("المخالفة",NT(p.vio))}${TR("تاريخ المخالفة",E(dmy(p.dt)))}${TR("القرار",E(penTxt(p)))}${TR("التفاصيل",NT(p.desc))}${TR("إفادة الموظف",NT(p.ack&&p.ack.nt))}${TR("الحالة",p.st==="x"?"ملغي: "+NT(p.xn&&p.xn.nt):p.ex?"نُفِّذ":"ساري")}</table><table style="width:100%;border-collapse:collapse;font-size:10.5pt;table-layout:fixed"><tr>${sg("توقيع الموظف","")}${sg("مشرف الفروع",p.by&&p.by.n)}${sg("الموارد البشرية",p.ex&&p.ex.n)}</tr></table></div>`)}
// 📥 (v537) إكسل حقيقي (.xlsx): تبويب «قرارات الجزاء» ورقة الجزاءات، و«التقييمات» ورقتها، و«الفروع» الورقتان معاً. بنفس الفلتر الظاهر
function xlPen(){return [["الرقم","الموظف","الوظيفة","الفرع","القرار","الأيام","المخالفة","تاريخ المخالفة","التفاصيل","الحالة","اطّلع الفرع","إفادة الموظف","أصدره","وقت الإصدار","نفّذه","وقت التنفيذ","سبب الإلغاء"]].concat(pens().filter(hitP).map(p=>[p.no,p.en,p.job,p.brn,PT[p.t],N(p.days)||"",p.vio,dmy(p.dt),p.desc,p.st==="x"?"ملغي":p.ex?"نُفِّذ":"ساري",p.ack?dtm(p.ack.at):"",p.ack&&p.ack.nt,p.by&&p.by.n,dtm(p.ts),p.ex&&p.ex.n,p.ex?dtm(p.ex.at):"",p.xn&&p.xn.nt]))}
function xlVis(){
 const M=critOf("mg"),R=[["الفرع","التاريخ","من","الدور","الدرجة %"].concat(C_BR.map(c=>c[1]),M.map(c=>c[1]),["ملاحظة","المشرف","رد الفرع"])];
 visits().filter(hitV).forEach(d=>{const add=(n,r,sc,nt)=>{const p=pct(sc);R.push([d.brn,dmy(d.dt),n,r==="br"?"الفرع":r==="mg"?"مدير الفرع":"موظف",p===null?"":p].concat(C_BR.map(c=>r==="br"?N(sc[c[0]])||"":""),M.map(c=>r==="br"?"":N(sc[c[0]])||""),[nt,d.by&&d.by.n,d.ack&&d.ack.nt]))};if(pct(d.sc)!==null)add("","br",d.sc,d.nt);(d.ppl||[]).forEach(p=>add(p.n,p.r,p.sc||{},p.nt))});
 return R}
async function xlOut(t){
 const k=UI.tab,S=[];if(k!=="v")S.push({name:"قرارات الجزاء",rows:xlPen(),w:[26,24,16,18,16,8,24,15,44,10,17,34,20,17,20,17,30],rtl:true});if(k!=="p")S.push({name:"التقييمات",rows:xlVis(),w:[18,12,24,12,10].concat(C_BR.map(()=>13),critOf("mg").map(()=>13),[34,20,34]),rtl:true});
 if(!S.some(x=>x.rows.length>1)){X.toast("لا توجد بيانات للتصدير","er");return}
 t.disabled=true;try{const b=(await imp("./po.js")).xlsxBlob(S),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="tasooma-"+(k==="p"?"penalties":k==="v"?"visits":"branches")+"-"+today()+".xlsx";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);if(X)X.toast("✅ نُزّل ملف الإكسل")}catch(e){if(X)X.toast("التصدير غير متاح","er")}t.disabled=false}
async function onClick(e){
 const t=e.target.closest&&e.target.closest("[data-ev]");if(!t||!X)return;const a=t.dataset.ev,id=t.dataset.i;
 if(a==="st"&&FD){const i=+t.dataset.p,k=t.dataset.k,v=+t.dataset.v,sc=i<0?FD.sc:FD.ppl[i]&&FD.ppl[i].sc;if(!sc)return;DIRTY=true;if(sc[k]===v)delete sc[k];else sc[k]=v;const c=N(sc[k]);t.parentNode.querySelectorAll("button").forEach(b=>{const n=+b.dataset.v;b.className=n<=c?"on":"";b.setAttribute("aria-pressed",String(n===c))});const l=document.querySelector(`#evm [data-sl="${i}|${k}"]`);if(l)l.textContent=SL[c]||"—";const s=document.querySelector(`#evm [data-sc="${i}"]`),p=pct(sc);if(s){s.textContent=p===null?"—":p+"%";s.className="ev-sc t-"+tone(p)}totPaint();return}
 if(a==="mx"){if(DIRTY&&e.isTrusted!==false&&!confirm("إغلاق؟ لن يُحفظ ما كتبته."))return;closeM();return}
 if(a==="more"){UI.old=true;paint();return}
 if(a==="tab"){UI.tab=t.dataset.v;paint();return}
 if(a==="v"&&VM.has(id)){openDet("v:"+id);return}
 if(a==="p"&&PM.has(id)){openDet("p:"+id);return}
 if(a==="br"){openDet("b:"+t.dataset.b);return}
 if(a==="xl"){xlOut(t);return}
 if(a==="att"){const L=ATT.get(id),x=L&&L[+t.dataset.n];if(x){if(x.file)openRef(X.db,x.src,x.nm,"open",X.toast);else zoomOpen(x.src,"")}return}
 if(a==="print"&&PM.has(id)){printPen(PM.get(id));return}
 if(a==="newv"&&cv()){visitForm(t.dataset.b||"");return}
 if(a==="newp"&&cp()){penForm(t.dataset.b||"");return}
 if(a==="vedit"&&cv()&&VM.has(id)){visitForm("",VM.get(id));return}
 if(a==="padd"&&FD){if(!FD.br){X.toast("اختر الفرع أولاً","er");return}if(FD.ppl.length>=20){X.toast("الحد 20 شخصاً","er");return}DIRTY=true;FD.ppl.push({r:"em",n:"",sc:{}});g("ev-pp").innerHTML=pplHtml();const l=g("ev-pp").lastElementChild;if(l)l.scrollIntoView({block:"nearest"});return}
 if(a==="pdel"&&FD){FD.ppl.splice(+t.dataset.p,1);g("ev-pp").innerHTML=pplHtml();totPaint();return}
 if(BUSY)return;
 if(a==="vsave"&&FD){vsave(t);return}
 if(a==="psave"&&FD){psave(t);return}
 if(a==="vdel"){if(!confirm("حذف هذا التقييم نهائياً؟"))return;if(await run(t,async()=>{await dropExtras(X.db,"brv",id);await withTimeout(deleteDoc(doc(X.db,"brv",id)),15000)},"حُذف التقييم"))closeM();return}
 if(a==="pdelq"&&own()){if(!confirm("حذف القرار نهائياً؟ الأفضل إلغاؤه بسبب ليبقى في السجل."))return;if(await run(t,async()=>{await dropExtras(X.db,"pnl",id);await withTimeout(deleteDoc(doc(X.db,"pnl",id)),15000)},"حُذف القرار"))closeM();return}
 if(a==="ack"){const c=t.dataset.k==="v"?"brv":"pnl",nt=text(V$("ev-ak"),600);if(await run(t,()=>withTimeout(updateDoc(doc(X.db,c,id),{ack:Object.assign(who(),{at:Date.now()},nt?{nt}:{})}),15000),"✅ سُجّل اطّلاع الفرع")){DIRTY=false;paintDet();pg(t.dataset.k+":"+id)}return}
 if(a==="ex"){if(confirm("تسجيل أن القرار نُفِّذ؟")&&await run(t,()=>withTimeout(updateDoc(doc(X.db,"pnl",id),{ex:Object.assign(who(),{at:Date.now()})}),15000),"✅ سُجّل التنفيذ"))paintDet();return}
 if(a==="xn"){const w=g("ev-xw");if(w&&!w.firstChild){DIRTY=true;w.innerHTML=`<div class="hrs-act hrs-fm"><h4>إلغاء القرار</h4><textarea id="ev-xr" maxlength="600" placeholder="سبب الإلغاء (يظهر للفرع)" aria-label="سبب الإلغاء"></textarea><div class="hrs-btns"><button type="button" class="hrs-b bad gw" data-ev="xn2" data-i="${E(id)}">تأكيد الإلغاء</button></div></div>`;g("ev-xr").focus()}return}
 if(a==="xn2"){const nt=text(V$("ev-xr"),600);if(nt.length<2){X.toast("اكتب السبب","er");return}if(await run(t,()=>withTimeout(updateDoc(doc(X.db,"pnl",id),{st:"x",xn:Object.assign(who(),{at:Date.now(),nt})}),15000),"أُلغي القرار وأُبلغ الفرع")){DIRTY=false;paintDet();pg("p:"+id)}return}
}
function onChange(e){
 const t=e.target;if(!X||!t)return;
 if(t.closest&&t.closest("#evm")){DIRTY=true;
  if(t.id==="ev-br"&&FD){if(FD.k==="v"&&FD.ppl.length){FD.ppl.forEach(p=>{if(p.emp){p.emp="";p.n=""}})}FD.br=t.value;if(FD.k==="v")g("ev-pp").innerHTML=pplHtml();else{FD.emp="";g("ev-pe").innerHTML=penEmp("")}return}
  if(t.id==="ev-e"){const w=g("ev-ew");if(w)w.hidden=t.value!=="_";return}
  if(t.id==="ev-vio"){const w=g("ev-vo");if(w)w.hidden=t.value!=="_";return}
  if(t.name==="ev-t"){const w=g("ev-dw");if(w)w.hidden=t.value!=="ded"&&t.value!=="sus";return}
  if(t.dataset.evp&&FD){const p=FD.ppl[+t.dataset.p];if(!p)return;if(t.dataset.evp==="emp"){const m=t.value==="_"?null:EM.get(t.value);p.emp=m?m.id:"";p.typed=t.value==="_";p.n=m?m.n:"";if(m&&/مدير/.test(m.job||""))p.r="mg";g("ev-pp").innerHTML=pplHtml()}else if(t.dataset.evp==="r"){p.r=t.value;if(p.r==="em")["led","fol"].forEach(k=>delete p.sc[k]);g("ev-pp").innerHTML=pplHtml();totPaint()}}
  return}
 if(t.dataset&&t.dataset.evf&&t.tagName==="SELECT"){UI[t.dataset.evf]=t.value;paint()}
}
let TM=0;
function onInput(e){
 const t=e.target;if(!X||!t)return;
 if(t.closest&&t.closest("#evm")){DIRTY=true;if(t.dataset.evp&&FD&&t.tagName!=="SELECT"&&t.type!=="radio"){const p=FD.ppl[+t.dataset.p];if(p)p[t.dataset.evp]=t.value}return}
 if(t.dataset&&t.dataset.evf&&t.tagName==="INPUT"){UI[t.dataset.evf]=t.value;clearTimeout(TM);TM=setTimeout(()=>{const id=t.id,p=t.selectionStart;paint();setTimeout(()=>{const n=g(id);if(n&&document.activeElement!==n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}},40)},250)}
}
