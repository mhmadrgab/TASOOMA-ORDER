// 🧾 يومية الفرع (v241، 24 نوفمبر 2026، طلب محمد: «بدل ما موظف الفرع يبعت صور سندات الشبكة للمحاسب على واتساب»):
//   الفرع: يومية لكل يوم: الشبكة لكل جهاز (من فاتورة الموازنة)، النقد في الدرج، مدفوعات أخرى، مبيعات النظام، المرتجع، ملاحظات،
//   وصور الموازنة والسندات إجبارياً (حتى 10). الفرق يُحسب وحده = (الشبكة + النقد + الأخرى) − (مبيعات النظام − المرتجع).
//   يعدّلها طول ما هي «بانتظار المراجعة» أو «مرجّعة». المحاسب (p.dc) والأدمن ومالك النظام: اعتماد وإقفال، أو إرجاع بسبب، وإعادة فتح المعتمدة بسبب.
//   (v320، محمد: «خانة واحدة يحط فيها إجمالي المبالغ بس») الفرع يكتب إجمالياً واحداً tot فقط؛ التفصيل لليوميات القديمة.
//   dclose/{فرع}_{YYYY-MM-DD} = {br, dt, tot,…} أو القديم {br, dt, net:[{n,a}], cash, oth?, sys, ret?, note?, ni, by:{e,n}, ts, upd?, st: pend|ok|back, rv?, hx?}
//   dcimg/{فرع}_{YYYY-MM-DD}_{1..10} = {img}. القواعد في 002_rules.sql (v241)، والإشعارات onDc في السيرفر.
import {collection,doc,getDoc,getDocs,setDoc,updateDoc,deleteDoc,deleteField,onSnapshot,query,where,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {zoomOpen} from "./zoom.js";
import {openBytes,blobB64,b64Bytes,putParts,getParts,FILE_RAM} from "./att.js";// (v244) فتح/تنزيل مرفق PDF
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const N=v=>Number.isFinite(+v)?+v:0;
const R2=v=>Math.round(N(v)*100)/100;
const g=id=>document.getElementById(id);
const money=v=>R2(v).toLocaleString("en-US",{minimumFractionDigits:0,maximumFractionDigits:2});
const ymd=d=>{const z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())};
const today=()=>ymd(new Date());
const dayAgo=k=>{const d=new Date();d.setDate(d.getDate()-k);return ymd(d)};
const dmy=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||""));return m?m[3]+"/"+m[2]+"/"+m[1]:""};
const WD=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const wday=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||""));return m?WD[new Date(+m[1],+m[2]-1,+m[3]).getDay()]:""};
const dts=t=>{if(!t)return "";const d=new Date(N(t));return d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit"})+" "+d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})};
const STL={pend:"بانتظار المراجعة",ok:"معتمدة ومُقفلة",back:"مُعادة للتصحيح"};
const MAXI=10,LIVE_DAYS=40;
let X=null,LIVE=new Map(),PB=new Map(),LOADED=false,HIST=new Map(),HK="",UN=[],ON=false,BUSY=false,F=null,OPEN="",IMGS=[],IMGK="";
// الحساب: المحصّل والمطلوب والفرق
export function dcCalc(r){
 const net=(Array.isArray(r&&r.net)?r.net:[]).reduce((a,x)=>a+N(x&&x.a),0);
 const got=R2(net+N(r&&r.cash)+N(r&&r.oth)),want=R2(N(r&&r.sys)-N(r&&r.ret)),diff=R2(got-want);
 return {net:R2(net),got,want,diff};
}
// (v320) الإجمالي المعروض: tot الجديد، أو المحصّل في اليومية القديمة (التي فيها تفصيل وفرق)
const isTot=r=>!!r&&r.tot!=null;
export const dcTotal=r=>isTot(r)?R2(r.tot):dcCalc(r).got;
const dcDiff=r=>isTot(r)?0:dcCalc(r).diff;
const diffTxt=d=>Math.abs(d)<0.005?"مطابقة":d<0?"عجز "+money(-d):"زيادة "+money(d);
const diffCls=d=>Math.abs(d)<0.005?"eq":d<0?"neg":"pos";
const CSS=`
.dcx{display:block}
.dcx-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px}.dcx-h h2,.dcx-h h3{margin:0;flex:1;min-width:0}
.dcx-t{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 12px}
.dcx-t>div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px}
.dcx-t>button{all:unset;cursor:pointer;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;box-sizing:border-box}
.dcx-t>button:hover,.dcx-t>button:focus-visible{border-color:var(--acc,#8a5a83)}.dcx-t>.on{box-shadow:inset 0 0 0 2px var(--acc,#8a5a83)}
.dcx-t small{display:block;color:var(--mut);font-size:13px}.dcx-t b{display:block;font-size:20px;font-weight:800;direction:ltr;text-align:right;font-variant-numeric:tabular-nums}
.dcx-t .w b{color:#b8720f}.dcx-t .r b{color:#c4362b}.dcx-t .k b{color:#6f7d45}
.dcx-f{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin:0 0 12px}
.dcx-f label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--mut)}.dcx-f select,.dcx-f input{min-width:0}
.dcx-q{display:flex;gap:6px;flex-wrap:wrap}.dcx-q .b{padding:5px 10px;font-size:13px;min-height:0}.dcx-q .b.on{background:var(--acc,#8a5a83);color:#fff;border-color:transparent}
.dcx-miss{margin:0 0 12px;padding:10px 12px;border-radius:14px;background:#f6eee3;border:1px solid #fff1d6;color:#8a5a00;font-size:14px}
.dcx-miss b{font-weight:800}.dcx-miss summary{cursor:pointer}.dcx-miss .ch{display:inline-block;margin:3px 4px 0 0;padding:1px 8px;border-radius:999px;background:#fff;border:1px solid #fff1d6;font-size:12px}
.dcx-ok{margin:0 0 12px;padding:10px 12px;border-radius:14px;background:#e9ecd9;border:1px solid #d3dcae;color:#3f4a22;font-size:14px}
.dcx-l{width:100%;border-collapse:collapse;font-size:14px;background:var(--card);border-radius:14px;overflow:hidden}
.dcx-l th{text-align:start;font-size:12px;color:var(--mut);font-weight:600;padding:8px;border-bottom:1px solid var(--line);white-space:nowrap}
.dcx-l td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:middle}
.dcx-l td.n{direction:ltr;text-align:right;font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}
.dcx-l tr[data-dco]{cursor:pointer}.dcx-l tr[data-dco]:hover td{background:rgba(138,90,131,.06)}
.dcx-d{display:inline-block;padding:1px 9px;border-radius:999px;font-size:13px;font-weight:800;white-space:nowrap;direction:rtl}
.dcx-d.eq{background:#e9ecd9;color:#3f4a22}.dcx-d.neg{background:#f8d9d5;color:#8a2218}.dcx-d.pos{background:#fffaf3;color:#1c4f86}
.dcx-s{display:inline-block;padding:1px 9px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap}
.dcx-s.pend{background:#fff1d6;color:#8a5a00}.dcx-s.ok{background:#e9ecd9;color:#3f4a22}.dcx-s.back{background:#f8d9d5;color:#8a2218}
.dcx-r{display:block;font-size:12px;color:var(--mut);margin-top:2px}.dcx-r.bad{color:#8a2218;font-weight:700}
.dcx-e{margin:14px 0;padding:14px;border:1px dashed var(--line);border-radius:14px;text-align:center;color:var(--mut)}
.dcx-a{display:flex;gap:6px;flex-wrap:wrap}.dcx-a .b,.dcx-a .bt{padding:4px 10px;font-size:13px;min-height:0}
.dcx-bk{margin:0 0 12px;padding:12px;border-radius:14px;background:#f6eee3;border:1px solid #f8d9d5}
.dcx-bk h4{margin:0 0 6px;color:#8a2218}.dcx-bk p{margin:4px 0}
.dcx-bk.dcx-dte{margin:12px 0 0;background:var(--card);border-color:var(--line)}.dcx-bk.dcx-dte h4{color:var(--ink)}.dcx-dte[hidden]{display:none}.dcx-dte p{font-size:13px;color:var(--mut)}
[data-theme=dark] .dcx-miss{background:#3a2a08;border-color:#8a5a00;color:#fff1d6}[data-theme=dark] .dcx-miss .ch{background:transparent;border-color:#8a5a00}
[data-theme=dark] .dcx-ok{background:#262a1b;border-color:#3f4a22;color:#d3dcae}[data-theme=dark] .dcx-bk{background:#40191a;border-color:#40191a}[data-theme=dark] .dcx-bk h4{color:#f1a5a0}[data-theme=dark] .dcx-bk.dcx-dte{background:var(--card);border-color:var(--line)}[data-theme=dark] .dcx-bk.dcx-dte h4{color:var(--ink)}
[data-theme=dark] .dcx-d.eq,[data-theme=dark] .dcx-s.ok{background:#3f4a22;color:#d3dcae}[data-theme=dark] .dcx-d.neg,[data-theme=dark] .dcx-s.back{background:#40191a;color:#f1a5a0}
[data-theme=dark] .dcx-d.pos{background:#14304d;color:#9cc7f0}[data-theme=dark] .dcx-s.pend{background:#3a2a08;color:#fff1d6}
#dcxm{position:fixed;inset:0;z-index:79;display:none;align-items:center;justify-content:center;background:rgba(20,16,21,.5);padding:16px}
#dcxm.on{display:flex}#dcxm>div{background:var(--card);color:var(--ink);border-radius:18px;padding:18px;width:min(560px,100%);max-height:92vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3);box-sizing:border-box}
#dcxm h3{margin:0 0 4px}#dcxm .sub{color:var(--mut);font-size:13px;margin:0 0 10px}
#dcxm label{display:block;font-size:13px;color:var(--mut);margin:10px 0 4px}#dcxm input,#dcxm select,#dcxm textarea{width:100%;box-sizing:border-box}
#dcxm .row{display:flex;gap:8px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap}
#dcxm .g2{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}
#dcxm .nt{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:6px;align-items:center;margin-bottom:6px}
#dcxm .nt button{padding:6px 10px;min-height:0}
#dcxm .sum{margin-top:12px;border-radius:14px;border:1px solid var(--line);overflow:hidden}
#dcxm .sum div{display:flex;justify-content:space-between;gap:10px;padding:7px 12px;font-size:14px;border-bottom:1px solid var(--line)}#dcxm .sum div:last-child{border-bottom:0}
#dcxm .sum b{direction:ltr;font-variant-numeric:tabular-nums}#dcxm .sum .df{font-size:16px;font-weight:800}
#dcxm .sum .df.eq{background:#e9ecd9;color:#3f4a22}#dcxm .sum .df.neg{background:#f8d9d5;color:#8a2218}#dcxm .sum .df.pos{background:#fffaf3;color:#1c4f86}
[data-theme=dark] #dcxm .sum .df.eq{background:#3f4a22;color:#d3dcae}[data-theme=dark] #dcxm .sum .df.neg{background:#40191a;color:#f1a5a0}[data-theme=dark] #dcxm .sum .df.pos{background:#14304d;color:#9cc7f0}
#dcxm .th{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:8px}
#dcxm .th button{all:unset;cursor:pointer;position:relative;display:block;border-radius:10px;overflow:hidden;border:1px solid var(--line);aspect-ratio:3/4;background:var(--bg,#f6eee3)}
#dcxm .th img{width:100%;height:100%;object-fit:cover;display:block}#dcxm .th i{position:absolute;inset-inline-start:4px;top:4px;background:rgba(0,0,0,.55);color:#fff;font-style:normal;font-size:11px;padding:0 6px;border-radius:999px}
#dcxm .th .ld{display:flex;align-items:center;justify-content:center;color:var(--mut);font-size:12px;height:100%}
#dcxm .ach{display:grid;gap:6px;margin-top:8px}#dcxm .ach button{all:unset;cursor:pointer;display:block;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card)}#dcxm .ach button:hover,#dcxm .ach button:focus-visible{border-color:var(--acc,#8a5a83)}#dcxm .ach b{display:block;font-size:15px}#dcxm .ach small{display:block;color:var(--mut);font-size:12px;margin-top:2px}
#dcxm .th .pdf{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:100%;padding:6px;box-sizing:border-box;text-align:center;background:#fdecea;color:#8a2218}#dcxm .th .pdf b{font-size:15px}#dcxm .th .pdf small{font-size:11px;word-break:break-all;line-height:1.3;max-height:4em;overflow:hidden}
[data-theme=dark] #dcxm .th .pdf{background:#40191a;color:#f1a5a0}
#dcxm input.dctot{font-size:24px;font-weight:800;text-align:center;min-height:58px}#dcxm .dctp{font-size:13.5px;color:var(--mut);margin-top:5px;min-height:20px;text-align:center}#dcxm .dctp b{color:var(--ink)}#dcxm .dctp.bad{color:#c4362b;font-weight:700}
[data-theme=dark] #dcxm .dctp.bad{color:#f1a5a0}
#dcxm .hx{margin-top:12px;font-size:13px;color:var(--mut)}#dcxm .hx p{margin:3px 0}
#dcxm .pg{font-size:13px;color:var(--mut);margin-top:8px;min-height:18px}
@media (max-width:720px){.dcx-t{grid-template-columns:1fr 1fr}.dcx-l thead{display:none}.dcx-l,.dcx-l tbody,.dcx-l tr,.dcx-l td{display:block;width:100%;box-sizing:border-box}
 .dcx-l tr{border-bottom:1px solid var(--line);padding:8px 4px;display:grid;grid-template-columns:1fr auto;gap:2px 10px}.dcx-l td{border:0;padding:2px 8px}
 .dcx-l td.n{text-align:start}.dcx-l td[data-l]::before{content:attr(data-l) ": ";color:var(--mut);font-weight:400;font-size:12px}.dcx-l td.hm{display:none}
 #dcxm .g2{grid-template-columns:1fr}.dcx-f label{flex:1 1 40%}}
@media print{.dcx .dcx-a,.dcx-h .b,.dcx-f,.dcx-q{display:none!important}}
`;
const css=()=>{if(!g("dcx-css")){const s=document.createElement("style");s.id="dcx-css";s.textContent=CSS;document.head.appendChild(s)}};
const isWh=()=>X&&X.mode==="wh";
const canAct=()=>isWh()&&X.staff===true;
const pg=id=>{try{if(X.ping&&id)X.ping(id)}catch(e){}};
const brName=c=>{const L=(X&&X.branches?X.branches():[]).map(String);return L.find(b=>b.split("-")[0]===c)||c};
const all=()=>{const m=new Map(HIST);PB.forEach((v,k)=>m.set(k,v));LIVE.forEach((v,k)=>m.set(k,v));return m};
// ctx: {db, toast, mode:"branch"|"wh", code?, brn?, me:{e,n}, staff?:bool, branches?:()=>[...], redraw?:()=>void, ping?:(id)=>void}
export function initDay(ctx){
 stopDay();X=ctx;css();F={br:"",from:dayAgo(7),to:today(),st:"",q:"7"};
 document.addEventListener("click",onClick);document.addEventListener("change",onChange);document.addEventListener("input",onInput);
 if(X.mode==="branch"){let h=g("bday");if(!h){h=document.createElement("div");h.id="bday";h.className="dcx";const w=document.querySelector(".w"),a=g("bcus")||g("hist");if(w)w.insertBefore(h,a?a.nextSibling:null)}start()}
}
export function stopDay(){UN.forEach(f=>{try{f()}catch(e){}});UN=[];ON=false;LIVE=new Map();PB=new Map();LOADED=false;HIST=new Map();HK="";BUSY=false;OPEN="";IMGS=[];
 document.removeEventListener("click",onClick);document.removeEventListener("change",onChange);document.removeEventListener("input",onInput);
 const h=g("bday");if(h)h.remove();const m=g("dcxm");if(m)m.remove();X=null}
function start(){
 if(ON||!X)return;ON=true;const from=dayAgo(LIVE_DAYS);
 const q=X.mode==="branch"?query(collection(X.db,"dclose"),where("br","==",X.code),where("dt",">=",from)):query(collection(X.db,"dclose"),where("dt",">=",from));
 UN.push(onSnapshot(q,s=>{LIVE=new Map();LOADED=true;s.docs.forEach(d=>LIVE.set(d.id,Object.assign({id:d.id},d.data())));paint();if(OPEN&&g("dcxm")&&g("dcxm").dataset.v==="view")viewForm(OPEN,true);wantOpen()},()=>{if(X)X.toast("تعذّرت قراءة اليوميات. ربما لم تُحدَّث القواعد بعد","er")}));
 // المستودع: كل ما ينتظر المراجعة أو مرجّع، مهما كان قديماً (قائمة صغيرة)
 if(X.mode!=="branch")UN.push(onSnapshot(query(collection(X.db,"dclose"),where("st","in",["pend","back"])),s=>{PB=new Map();s.docs.forEach(d=>PB.set(d.id,Object.assign({id:d.id},d.data())));paint();wantOpen()},()=>{}));
}
function paint(){if(!X)return;if(X.mode==="branch"){const h=g("bday");if(h){h.innerHTML=branchHtml();h.dataset.n=String(dayBadge())}}else if(X.redraw)X.redraw()}
// عدد ما يحتاج تصرّف الفرع (مرجّعة) للقائمة الجانبية
export const dayBadge=()=>[...LIVE.values()].filter(r=>r.st==="back").length;
// (v323) لتنبيه ذيب: ما ينتظر المراجعة، والفروع التي لم ترسل يومية أمس. القسم مفتوح = بياناته الحية، وإلا قراءة صغيرة كل 10 دقائق
let PK=null,PKT=0,PKW=null;
export function dcAlert(){
 if(!X||X.mode==="branch")return {pend:0,miss:0};const y=dayAgo(1),cs=(X.branches?X.branches():[]).map(b=>String(b).split("-")[0]);
 if(ON&&LOADED){const M=all();return {pend:dcPend(),miss:cs.filter(c=>!M.has(c+"_"+y)).length}}
 if(PKW!==X){PKW=X;PK=null;PKT=0}
 if(!ON&&Date.now()-PKT>6e5){PKT=Date.now();const x=X;Promise.all([getDocs(query(collection(x.db,"dclose"),where("st","==","pend"))),getDocs(query(collection(x.db,"dclose"),where("dt","==",y)))])
  .then(r=>{if(X===x)PK={y,pend:r[0].docs.length,has:new Set(r[1].docs.map(d=>String(d.data().br)))}}).catch(()=>{})}
 return PK?{pend:PK.pend,miss:PK.y===y?cs.filter(c=>!PK.has.has(c)).length:0}:{pend:0,miss:0}}
export const dcPend=()=>{let n=0;all().forEach(r=>{if(r.st==="pend")n++});return n};
// ---------- الفرع ----------
function branchHtml(){
 const L=[...LIVE.values()].sort((a,b)=>String(b.dt).localeCompare(String(a.dt)));
 const back=L.filter(r=>r.st==="back"),y=dayAgo(1),t=today(),hasY=LIVE.has(X.code+"_"+y),hasT=LIVE.has(X.code+"_"+t);
 const nudge=LOADED&&!hasY?`<div class="dcx-miss">⚠️ لم تُرسل يومية أمس (<b>${E(wday(y))} ${E(dmy(y))}</b>) بعد. <button type="button" class="b p" data-dc="new" data-d="${y}">أرسلها الآن</button></div>`:"";
 const bk=back.map(r=>`<div class="dcx-bk"><h4>↩️ أُرجعت يومية ${E(wday(r.dt))} ${E(dmy(r.dt))} للتصحيح</h4><p>السبب: <b data-notr>${E(r.rv&&r.rv.note||"")}</b></p><p class="dcx-r">بواسطة <bdi data-notr>${E(r.rv&&r.rv.n||"")}</bdi> · <bdi dir="ltr">${E(dts(r.rv&&r.rv.at))}</bdi></p><div class="dcx-a" style="margin-top:8px"><button type="button" class="b p" data-dc="edit" data-i="${E(r.id)}">✏️ صحّح وأعد الإرسال</button><button type="button" class="b" data-dc="open" data-i="${E(r.id)}">عرض</button></div></div>`).join("");
 return `<div class="dcx-h"><h2>🧾 اليومية</h2><button type="button" class="b p" data-dc="new" data-d="${hasT?"":t}">➕ يومية جديدة</button></div>
 <p class="off" style="margin:0 0 12px;font-size:13px">في آخر اليوم: اكتب إجمالي مبالغ اليوم في خانة واحدة، وأرفق ملفات PDF للموازنة والسندات. المحاسب يراجعها ويقفلها، أو يعيدها إليك مع السبب.</p>
 ${bk}${nudge}${rows(L,false)}`;
}
function rows(L,wh){
 if(!L.length)return `<div class="dcx-e">${wh?"لا توجد يوميات بهذا الفلتر":"لم تُسجَّل أي يومية بعد"}</div>`;
 return `<div style="overflow-x:auto"><table class="dcx-l"><thead><tr>${wh?"<th>الفرع</th>":""}<th>التاريخ</th><th>إجمالي المبالغ</th><th>الحالة</th><th class="hm"></th></tr></thead><tbody>${L.map(r=>{
  const df=dcDiff(r),why=r.st==="back"&&r.rv&&r.rv.note?`<span class="dcx-r bad" data-notr>${E(r.rv.note)}</span>`:r.st==="ok"&&r.rv&&r.rv.n?`<span class="dcx-r">اعتمدها <span data-notr>${E(r.rv.n)}</span></span>`:"";
  const acts=[`<button type="button" class="b" data-dc="open" data-i="${E(r.id)}">فتح</button>`];
  if(!wh&&(r.st==="pend"||r.st==="back"))acts.push(`<button type="button" class="b" data-dc="edit" data-i="${E(r.id)}">تعديل</button>`);
  return `<tr data-dco="${E(r.id)}" data-tzi="dc:${E(r.id)}" data-tzs="${E(r.st)}" data-tzt="${N(r.ts)}">${wh?`<td data-notr><b>‎${E(brName(r.br))}</b></td>`:""}<td><b>${E(dmy(r.dt))}</b><span class="dcx-r">${E(wday(r.dt))}</span></td><td class="n" data-l="الإجمالي">${money(dcTotal(r))}${Math.abs(df)>=0.005?`<span class="dcx-r"><span class="dcx-d ${diffCls(df)}">${diffTxt(df)}</span></span>`:""}</td><td><span class="dcx-s ${E(r.st)}">${E(STL[r.st]||r.st)}</span>${why}</td><td class="hm"><div class="dcx-a">${acts.join("")}</div></td></tr>`}).join("")}</tbody></table></div>`;
}
// ---------- المحاسب (اللوحة) ----------
function quick(q){const t=today();F.q=q;if(q==="y"){F.from=F.to=dayAgo(1)}else if(q==="t"){F.from=F.to=t}else if(q==="7"){F.from=dayAgo(7);F.to=t}else if(q==="m"){F.from=t.slice(0,8)+"01";F.to=t}else if(q==="30"){F.from=dayAgo(30);F.to=t}}
function needHist(){
 if(!X||!F.from||F.from>=dayAgo(LIVE_DAYS))return;const k=F.from+"|"+F.to;if(HK===k)return;HK=k;
 getDocs(query(collection(X.db,"dclose"),where("dt",">=",F.from),where("dt","<=",F.to))).then(s=>{if(!X||HK!==k)return;HIST=new Map();s.docs.forEach(d=>HIST.set(d.id,Object.assign({id:d.id},d.data())));if(X.redraw)X.redraw()}).catch(()=>{HK="";if(X)X.toast("تعذّرت قراءة الفترة","er")});
}
function filtered(){
 needHist();
 return [...all().values()].filter(r=>(!F.br||r.br===F.br)&&(!F.from||r.dt>=F.from)&&(!F.to||r.dt<=F.to)&&(!F.st||r.st===F.st))
  .sort((a,b)=>(a.st==="pend"?0:a.st==="back"?1:2)-(b.st==="pend"?0:b.st==="back"?1:2)||String(b.dt).localeCompare(String(a.dt))||String(a.br).localeCompare(String(b.br)));
}
export function dcView(){
 if(!X||!isWh())return "";start();
 const codes=(X.branches?X.branches():[]).map(b=>String(b).split("-")[0]),M=all(),y=dayAgo(1);
 const pend=[...M.values()].filter(r=>r.st==="pend").length,back=[...M.values()].filter(r=>r.st==="back").length;
 const L=filtered(),P=L,sumT=R2(P.reduce((a,r)=>a+dcTotal(r),0)),okN=P.filter(r=>r.st==="ok").length;
 const miss=codes.filter(c=>!M.has(c+"_"+y));
 const opt=`<option value="">كل الفروع</option>${codes.map(c=>`<option value="${E(c)}"${c===F.br?" selected":""}>‎${E(brName(c))}</option>`).join("")}`;
 const sto=[["","كل الحالات"],["pend","بانتظار المراجعة"],["back","مرجّعة"],["ok","معتمدة"]].map(s=>`<option value="${s[0]}"${s[0]===F.st?" selected":""}>${s[1]}</option>`).join("");
 const Q=[["y","أمس"],["t","اليوم"],["7","آخر 7 أيام"],["m","هذا الشهر"],["30","آخر 30 يوماً"]].map(q=>`<button type="button" class="b${F.q===q[0]?" on":""}" data-dc="q" data-q="${q[0]}">${q[1]}</button>`).join("");
 return `<div class="pan dcx"><div class="dcx-h"><h2>🧾 يومية الفروع</h2><button type="button" class="b" data-dc="csv">⬇️ إكسل</button></div>
 <div class="dcx-t"><button type="button" class="w${F.st==="pend"?" on":""}" data-dc="st" data-s="pend"><small>بانتظار المراجعة</small><b>${pend}</b></button><button type="button" class="r${F.st==="back"?" on":""}" data-dc="st" data-s="back"><small>مرجّعة للفروع</small><b>${back}</b></button><div class="k"><small>معتمدة في القائمة</small><b>${okN}</b></div><div><small>إجمالي المبالغ في القائمة</small><b>${money(sumT)}</b></div></div>
 ${miss.length?`<details class="dcx-miss"><summary>⚠️ <b>${miss.length}</b> فرع لم يرسل يومية أمس (${E(wday(y))} ${E(dmy(y))}) — اضغط للأسماء</summary>${miss.map(c=>`<span class="ch" data-notr>‎${E(brName(c))}</span>`).join("")}</details>`:`<div class="dcx-ok">✅ كل الفروع أرسلت يومية أمس.</div>`}
 <div class="dcx-f"><label>الفرع<select data-dcf="br">${opt}</select></label><label>من<input type="date" data-dcf="from" value="${E(F.from)}" max="${today()}"></label><label>إلى<input type="date" data-dcf="to" value="${E(F.to)}" max="${today()}"></label><label>الحالة<select data-dcf="st">${sto}</select></label></div>
 <div class="dcx-q" style="margin:0 0 12px">${Q}</div>
 ${rows(L,true)}
 <p class="off" style="font-size:13px;margin-top:12px">الإجمالي كما كتبه الفرع. اضغط أي يومية لفتح مرفقاتها ومراجعتها.${canAct()?"":" المراجعة لمن معه صلاحية «يومية الفروع»."}</p></div>`;
}
// ---------- النوافذ ----------
function modal(h,v){let m=g("dcxm");if(!m){m=document.createElement("div");m.id="dcxm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m)}m.innerHTML=`<div>${h}</div>`;m.className="on";m.dataset.v=v||"";return m}
const closeM=()=>{const m=g("dcxm");if(m){m.className="";m.innerHTML="";m.dataset.v=""}BUSY=false;OPEN="";IMGS=[]};
function dayForm(r,dflt){
 IMGS=[];
 modal(`<h3>${r?"تعديل يومية "+E(wday(r.dt))+" "+E(dmy(r.dt)):"يومية جديدة"}</h3>
 ${r&&r.st==="back"?`<div class="dcx-bk"><h4>↩️ سبب الإرجاع</h4><p data-notr>${E(r.rv&&r.rv.note||"")}</p></div>`:""}
 <label for="dc-d">التاريخ</label><input id="dc-d" type="date" value="${E(r?r.dt:dflt||"")}" max="${today()}" min="${dayAgo(60)}"${r?" disabled":""}>
 <label for="dc-t">إجمالي مبالغ اليوم (ريال)</label><input id="dc-t" class="dctot" type="text" inputmode="decimal" dir="ltr" autocomplete="off" value="${r?E(dcTotal(r)):""}" placeholder="0.00"><div class="dctp" id="dc-tp" aria-live="polite"></div>
 <label for="dc-n">ملاحظات (اختياري)</label><textarea id="dc-n" rows="2" maxlength="400">${r?E(r.note||""):""}</textarea>
 <label>ملفات PDF للموازنة والسندات ${r?"(أضف ملفات جديدة فقط إذا أردت استبدال الحالية: "+N(r.ni)+")":"(إجباري، حتى "+MAXI+" ملفات، كل ملف حتى 100 ميجا)"}</label>
 <button type="button" class="b p" data-dc="pdf">📑 إضافة ملف PDF</button>
 <input id="dc-p" type="file" accept="application/pdf,.pdf" multiple hidden>
 <div class="th" id="dc-th"></div><div class="pg" id="dc-pg" aria-live="polite"></div>
 <div class="row"><button type="button" class="b" data-dc="mx">إلغاء</button><button type="button" class="b p" data-dc="${r?"esave":"save"}" data-i="${r?E(r.id):""}">${r&&r.st==="back"?"حفظ وإعادة الإرسال":"حفظ وإرسال للمحاسب"}</button></div>`,"form");
 totPaint();const f=g(r||dflt?"dc-t":"dc-d");if(f)setTimeout(()=>{try{f.focus()}catch(e){}},60);
}
// (v320) قراءة المبلغ: فاصلة الآلاف (12,450 أو 12,450.75 أو ١٢٬٤٥٠٫٧٥) تُفهم صحيحة، وكان «12,450» يُقرأ 12.45. غير الواضح = NaN
export const num=s=>{let t=String(s==null?"":s).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g,".").replace(/[٬،]/g,",").replace(/[\s\u200e\u200f]/g,"");if(t==="")return 0;
 if(/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(t))t=t.replace(/,/g,"");else if(/^\d+,\d{1,2}$/.test(t))t=t.replace(",",".");
 return /^\d+(\.\d{1,2})?$/.test(t)?R2(+t):NaN};
function readForm(){const tot=num(g("dc-t").value);return {v:{dt:String(g("dc-d").value||""),tot,note:String(g("dc-n").value||"").trim().slice(0,400)},bad:isNaN(tot)}}
function totPaint(){const s=g("dc-tp"),i=g("dc-t");if(!s||!i)return;const v=num(i.value),bad=isNaN(v);s.className="dctp"+(bad?" bad":"");
 s.innerHTML=bad?"الرقم غير واضح. اكتبه هكذا: 12450.75":v>0?`سيُسجَّل: <b dir="ltr">${money(v)}</b> ريال`:"رقم واحد: مجموع كل مبالغ اليوم"}
// (v249، محمد: «المرفقات في اليوميات PDF فقط») المرفق = {k:"pdf", d: data URL, nm, sz}. الصور القديمة تُعرض كما هي.
const pdfTile=(nm,sz)=>`<span class="pdf"><b>📄 PDF</b><small data-notr>${E(nm||"")}</small>${sz?`<small dir="ltr">${sz<104858?Math.max(1,Math.round(sz/1024))+" KB":(sz/1048576).toFixed(1)+" MB"}</small>`:""}</span>`;
function thumbs(){const t=g("dc-th");if(!t)return;t.innerHTML=IMGS.map((x,k)=>`<button type="button" data-dc="irm" data-k="${k}" title="إزالة الملف">${pdfTile(x.nm,x.sz)}<i>${k+1} ×</i></button>`).join("")}
const fnm=s=>String(s||"").replace(/[<>"'&\\/:*?|\u0000-\u001f\u007f‎‏‪-‮⁦-⁩]/g,"").trim().slice(0,80);
const PDF_ONE=1150000,PDF_PART=1100000,PDF_MAX=104857600;/* (v331) حتى 100 ميجا = حتى 156 جزءاً بنفس putParts (900 ألف حرف)؛ القديم أجزاؤه 1.1 مليون ويُقرأ */// مستند واحد لحد 1.15 مليون حرف، وإلا أجزاء
// المرفق الجديد = {k, d: base64 (حتى 20 ميجا) أو f: File (الأكبر يُقرأ جزءاً جزءاً وقت الرفع), nm, sz}
function addPdfs(files){
 const L=[].slice.call(files||[]);let bad=0,big=0;
 Promise.all(L.map(f=>new Promise(ok=>{if(!/\.pdf$/i.test(f.name)&&f.type!=="application/pdf"){bad++;return ok(null)}if(f.size>PDF_MAX){big++;return ok(null)}
  const L2=f.size>FILE_RAM;if(!f.size){bad++;return ok(null)}
  blobB64(L2?f.slice(0,6):f).then(d=>{if(d.indexOf("JVBERi0")!==0){bad++;return ok(null)}ok(Object.assign({k:"pdf",nm:fnm(f.name)||"ملف.pdf",sz:f.size},L2?{f}:{d}))},()=>{bad++;ok(null)})}))).then(R=>{
  const b0=IMGS.length;R.filter(Boolean).forEach(x=>IMGS.push(x));if(IMGS.length>MAXI){IMGS=IMGS.slice(0,MAXI);X.toast("الحد "+MAXI+" ملفات","er")}
  if(big)X.toast("ملف PDF أكبر من 100 ميجا. صغّره ثم أرفقه","er");else if(bad)X.toast("الملف ليس PDF صالحاً","er");
  if(IMGS.length!==b0)thumbs()})}
// الرفع: الملف الصغير مستند واحد، والكبير أجزاء أولاً ثم الرأس {nm, pn, sz}. ترجع عدد الأجزاء لكل ملف (0 = مستند واحد)
async function upImgs(id){const P=g("dc-pg"),out=[];for(let k=0;k<IMGS.length;k++){const x=IMGS[k],nm=`جاري رفع الملف ${k+1} من ${IMGS.length}`;
  if(P)P.textContent=nm+"…";
  if(x.d&&x.d.length<=PDF_ONE){await withTimeout(setDoc(doc(X.db,"dcimg",id+"_"+(k+1)),{pdf:"data:application/pdf;base64,"+x.d,nm:x.nm}),30000);out.push(0);continue}
  const pn=await putParts(j=>doc(X.db,"dcimg",id+"_"+(k+1)+"p"+j),x.f||x.d,2,(j,m)=>{if(P)P.textContent=`${nm} (جزء ${j} من ${m})…`});
  await withTimeout(setDoc(doc(X.db,"dcimg",id+"_"+(k+1)),{nm:x.nm,pn,sz:x.sz}),30000);out.push(pn)}
 if(P)P.textContent="";return out}
// بعد التعديل: امسح أجزاء قديمة لم تعد مستخدمة (ملف استُبدل بأصغر، أو ملفات زادت عن العدد الجديد)
// old = عدد أجزاء كل ملف قديم (oldPn قبل الرفع)؛ 30 = أقصى عدد قبل v331 (أجزاء يتيمة من رفع انقطع). 10 حذف معاً بالكثير
async function oldPn(id,n0){const a=[];for(let k=1;k<=n0;k++){try{const s=await withTimeout(getDoc(doc(X.db,"dcimg",id+"_"+k)),15000);a.push(s.exists()?Math.min(156,N(s.data().pn)):0)}catch(e){a.push(0)}}return a}
async function cleanParts(id,keep,n0,old){const J=[];for(let k=1;k<=Math.max(n0,keep.length);k++)for(let j=(keep[k-1]||0)+1;j<=Math.max(30,old[k-1]||0);j++)J.push(id+"_"+k+"p"+j);
 for(let i=0;i<J.length;i+=10)await Promise.all(J.slice(i,i+10).map(p=>deleteDoc(doc(X.db,"dcimg",p)).catch(()=>{})))}
async function fail(e){const w=await failReason(e);X.toast(w==="denied"?"غير مسموح. ربما أُقفلت اليومية أو لم تُحدَّث القواعد بعد":w==="quota"?"بلغ هذا الحساب حد الرفع المسموح اليوم. أرسل الملف غداً":FAIL_MSG[w]||"تعذّر الحفظ","er")}
function check(v,isNew){
 if(isNew&&(!/^\d{4}-\d{2}-\d{2}$/.test(v.dt)||v.dt>today()||v.dt<dayAgo(60))){X.toast("اختر تاريخ اليومية (ليس في المستقبل)","er");return false}
 if(!(v.tot>0)){X.toast("اكتب إجمالي مبالغ اليوم","er");return false}
 if(v.tot>10000000){X.toast("الإجمالي أكبر من الحد المسموح (10 ملايين)","er");return false}
 return true;
}
// عند تعديل يومية قديمة (بالتفصيل) تتحول لإجمالي واحد: الحقول القديمة تُحذف
const body=(v,o)=>{const d={tot:v.tot};if(o)["net","cash","oth","sys","ret"].forEach(k=>{if(o[k]!=null)d[k]=deleteField()});if(v.note||o&&o.note!=null)d.note=v.note;return d};
// نافذة العرض (الفرع والمحاسب)
function viewForm(id,keep){
 const r=all().get(id);if(!r){closeM();return}OPEN=id;const c=dcCalc(r);
 const prev=keep&&g("dc-imgs")?g("dc-imgs").innerHTML:"",note=keep&&g("dc-rn")?g("dc-rn").value:"";
 const dtOn=keep&&g("dc-dtb")&&!g("dc-dtb").hidden,dtv=keep&&g("dc-nd")?g("dc-nd").value:r.dt;
 const acts=[];
 // 📅 (v462) تعديل التاريخ: المحاسب (p.dc) والأدمن ومالك النظام، في أي حالة (الدالة dc_redate في القواعد تنقل اليومية ومرفقاتها)
 if(canAct())acts.push(`<button type="button" class="b" data-dc="dt" data-i="${E(id)}">📅 تعديل التاريخ</button>`);
 if(canAct()&&r.st==="pend"){acts.push(`<button type="button" class="b p" data-dc="ok" data-i="${E(id)}">✅ اعتماد وإقفال</button>`);acts.push(`<button type="button" class="b" data-dc="back" data-i="${E(id)}">↩️ إرجاع للفرع</button>`)}
 if(canAct()&&r.st==="ok")acts.push(`<button type="button" class="b" data-dc="back" data-i="${E(id)}">↩️ إعادة فتح وإرجاع للفرع</button>`);
 if(!isWh()&&(r.st==="pend"||r.st==="back"))acts.push(`<button type="button" class="b p" data-dc="edit" data-i="${E(id)}">✏️ تعديل</button>`);
 const HX=Array.isArray(r.hx)?r.hx:[],hasDt=HX.some(h=>h&&h.st==="dt");
 const hx=HX.map(h=>{const m=h&&h.st==="dt"&&/^(\d{4}-\d{2}-\d{2})>(\d{4}-\d{2}-\d{2})$/.exec(String(h.note||""));
  return m?`<p>📅 <bdi dir="ltr">${E(dts(h.at))}</bdi> · <bdi data-notr>${E(h.n||"")}</bdi>: <span>عدّل التاريخ من</span> <bdi dir="ltr">${E(dmy(m[1]))}</bdi> <span>إلى</span> <bdi dir="ltr">${E(dmy(m[2]))}</bdi></p>`
   :`<p>↩️ <bdi dir="ltr">${E(dts(h.at))}</bdi> · <bdi data-notr>${E(h.n||"")}</bdi>: <span data-notr>${E(h.note||"")}</span></p>`}).join("");
 const dtb=canAct()?`<div class="dcx-bk dcx-dte" id="dc-dtb"${dtOn?"":" hidden"}><h4>📅 تعديل تاريخ اليومية</h4><p>تنتقل اليومية بمرفقاتها وحالتها كما هي إلى التاريخ الجديد، ويُسجَّل التعديل باسمك.</p>
 <label for="dc-nd">التاريخ الجديد</label><input id="dc-nd" type="date" value="${E(dtv)}" max="${today()}">
 <div class="row"><button type="button" class="b" data-dc="dtx">إلغاء</button><button type="button" class="b p" data-dc="dts" data-i="${E(id)}">حفظ التاريخ الجديد</button></div></div>`:"";
 modal(`<h3>🧾 يومية ${isWh()?`<span data-notr>‎${E(brName(r.br))}</span> · `:""}${E(wday(r.dt))} ${E(dmy(r.dt))}</h3>
 <p class="sub"><span class="dcx-s ${E(r.st)}">${E(STL[r.st]||r.st)}</span> · سجّلها <bdi data-notr>${E(r.by&&r.by.n||"")}</bdi> · <bdi dir="ltr">${E(dts(r.upd||r.ts))}</bdi>${r.st==="ok"&&r.rv?` · اعتمدها <bdi data-notr>${E(r.rv.n||"")}</bdi> <bdi dir="ltr">${E(dts(r.rv.at))}</bdi>`:""}</p>
 ${r.st==="back"&&r.rv&&r.rv.note?`<div class="dcx-bk"><h4>↩️ سبب الإرجاع</h4><p data-notr>${E(r.rv.note)}</p></div>`:""}
 <div class="sum">${isTot(r)?`<div class="df eq"><span>إجمالي المبالغ</span><b>${money(r.tot)}</b></div></div>`:`${(r.net||[]).map(x=>`<div><span data-notr>${E(x.n||"جهاز")}</span><b>${money(x.a)}</b></div>`).join("")}<div><span>النقد في الدرج</span><b>${money(r.cash)}</b></div>${N(r.oth)?`<div><span>مدفوعات أخرى</span><b>${money(r.oth)}</b></div>`:""}
 <div><span><b>المحصّل</b></span><b>${money(c.got)}</b></div><div><span>مبيعات النظام</span><b>${money(r.sys)}</b></div>${N(r.ret)?`<div><span>المرتجع</span><b dir="ltr">−${money(r.ret)}</b></div>`:""}<div><span><b>صافي النظام</b></span><b>${money(c.want)}</b></div>
 <div class="df ${diffCls(c.diff)}"><span>الفرق</span><b>${diffTxt(c.diff)}</b></div></div>`}
 ${r.note?`<label>ملاحظة الفرع</label><p style="margin:0" data-notr>${E(r.note)}</p>`:""}
 <label>المرفقات (${N(r.ni)})</label><div class="th" id="dc-imgs">${prev||Array.from({length:N(r.ni)},(_,k)=>`<button type="button" data-dc="img" data-i="${E(id)}" data-k="${k+1}"><span class="ld">جارٍ التحميل…</span><i>${k+1}</i></button>`).join("")}</div>
 ${hx?`<div class="hx"><b>${hasDt?"سجل الإرجاع وتعديل التاريخ":"سجل الإرجاع"}</b>${hx}</div>`:""}
 ${acts.length&&isWh()?`<label for="dc-rn">سبب الإرجاع (يظهر للفرع)</label><textarea id="dc-rn" rows="2" maxlength="300" placeholder="مثال: النقد ناقص 50 ريالاً، أو ملف الموازنة غير واضح">${E(note)}</textarea>`:""}
 <div class="row"><button type="button" class="b" data-dc="mx">إغلاق</button>${acts.join("")}</div>${dtb}`,"view");
 if(!prev||IMGK!==id+":"+N(r.ni)+":"+N(r.upd))loadImgs(id,N(r.ni),N(r.upd));
}
const ICACHE=new Map();
async function loadImgs(id,n,upd){IMGK=id+":"+n+":"+upd;
 for(let k=1;k<=n;k++){const key=id+"_"+k+"@"+upd;let d=ICACHE.get(key);
  if(!d){try{const s=await getDoc(doc(X.db,"dcimg",id+"_"+k)),v=s.exists()?s.data():null;d=v&&v.pdf?{pdf:String(v.pdf),nm:String(v.nm||"")}:v&&v.pn?{pn:+v.pn,nm:String(v.nm||""),sz:+v.sz||0}:v&&v.img?{img:String(v.img)}:null;if(d){if(ICACHE.size>40)ICACHE.delete(ICACHE.keys().next().value);ICACHE.set(key,d)}}catch(e){d=null}}
  if(OPEN!==id)return;const b=document.querySelector(`#dc-imgs [data-k="${k}"]`);if(b)b.innerHTML=d&&(d.pdf||d.pn)?`${pdfTile(d.nm,d.sz)}<i>${k}</i>`:d?`<img alt="صورة ${k}" src="${E(d.img)}"><i>${k}</i>`:`<span class="ld">غير موجودة</span><i>${k}</i>`}}
// (v249) فتح PDF: مستند واحد، أو تجميع الأجزاء p1..pn ثم التأكد أن أوله %PDF- (openBytes يتأكد)
async function openPdf(d,base){try{let u8;if(d.pn){X.toast("جاري تحميل الملف…");u8=(await getParts(j=>doc(X.db,"dcimg",base+"p"+j),d.pn,d.sz,null,PDF_MAX,PDF_PART)).u8}else u8=b64Bytes(d.pdf.split(",")[1]||"");
 openBytes(u8,d.nm||"yomia.pdf",X.toast)}catch(e){X.toast("تعذّر فتح الملف","er")}}
function csv(){
 const L=filtered(),q=v=>{let s=String(v==null?"":v);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 const rows=[["الفرع","التاريخ","اليوم","إجمالي المبالغ","أجهزة الشبكة","الشبكة","النقد","مدفوعات أخرى","المحصّل","مبيعات النظام","المرتجع","صافي النظام","الفرق","الحالة","سجّلها","راجعها","سبب الإرجاع","ملاحظة الفرع","عدد المرفقات"]].concat(L.map(r=>{const c=dcCalc(r);
  return [brName(r.br),dmy(r.dt),wday(r.dt),dcTotal(r)].concat(isTot(r)?["","","","","","","","",""]:[(r.net||[]).map(x=>(x.n||"")+": "+N(x.a)).join(" | "),c.net,N(r.cash),N(r.oth),c.got,N(r.sys),N(r.ret),c.want,c.diff],[STL[r.st]||r.st,r.by&&r.by.n||"",r.rv&&r.rv.n||"",r.st==="back"&&r.rv?r.rv.note||"":"",r.note||"",N(r.ni)])}));
 const blob=new Blob(["﻿"+rows.map(r=>r.map(q).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}),u=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=u;a.download=`tasooma-daily-${F.br||"all"}-${F.from}-${F.to}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
}
// 📅 (v462) تعديل التاريخ: rpc dc_redate (القواعد تتحقق من الصلاحية والتاريخ وأن اليوم غير مشغول، وتنقل المرفقات معها)
let WANT="",WANTT=0;
const wantOpen=()=>{if(!WANT||!X)return;if(Date.now()-WANTT>15000){WANT="";return}const m=g("dcxm");if(all().has(WANT)&&!(m&&m.className==="on")){const w=WANT;WANT="";viewForm(w)}};
async function redate(r,t){
 const i=g("dc-nd"),nd=String(i&&i.value||"");
 if(!/^\d{4}-\d{2}-\d{2}$/.test(nd)||nd>today()){X.toast("اختر تاريخاً صحيحاً ليس في المستقبل","er");if(i)i.focus();return}
 if(nd===r.dt){X.toast("لم يتغيّر التاريخ","er");return}
 const nid=r.br+"_"+nd;if(all().has(nid)){X.toast("لهذا الفرع يومية مسجّلة بالفعل في هذا التاريخ","er");return}
 if(!confirm("نقل يومية "+brName(r.br)+" من "+dmy(r.dt)+" إلى "+dmy(nd)+"؟"))return;
 const c=X.db&&X.db.c;if(!c||!c.rpc){X.toast("تعذّر الحفظ","er");return}
 BUSY=true;t.disabled=true;
 try{const x=await withTimeout(c.rpc("dc_redate",{p_id:r.id,p_dt:nd}),20000);
  if(!x||x.error){const k=String(x&&x.error&&x.error.code||"");BUSY=false;t.disabled=false;
   X.toast(k==="23505"?"لهذا الفرع يومية مسجّلة بالفعل في هذا التاريخ":k==="22023"?"اختر تاريخاً صحيحاً ليس في المستقبل":k==="42501"?"ليست لديك صلاحية تعديل تاريخ اليومية":k==="P0002"?"لم تعد اليومية موجودة. ربما عُدّلت للتو":k==="PGRST202"?"تعديل التاريخ يحتاج تحديث القواعد أولاً":"تعذّر الحفظ","er");return}
  if(HIST.has(r.id)){HIST.delete(r.id);HK="";needHist()}
  closeM();X.toast("✅ عُدّل تاريخ اليومية");WANT=nid;WANTT=Date.now();wantOpen();if(X&&X.redraw)X.redraw()}
 catch(e){BUSY=false;t.disabled=false;fail(e)}
}
async function onClick(e){
 const t=e.target.closest&&e.target.closest("[data-dc],[data-dco]");if(!t||!X)return;if(!t.closest("#bday,#dcxm,.dcx"))return;
 if(t.dataset.dco!==undefined&&!e.target.closest("button")){viewForm(t.dataset.dco);return}
 const a=t.dataset.dc,id=t.dataset.i,M=all(),r=id?M.get(id):null;
 if(a==="new"){const d=t.dataset.d||"";if(d&&LIVE.has(X.code+"_"+d)){const o=LIVE.get(X.code+"_"+d);if(o.st==="ok")viewForm(o.id);else dayForm(o)}else dayForm(null,d);return}
 if(a==="mx"){closeM();return}
 if(a==="open"&&r){viewForm(id);return}
 if(a==="edit"&&r&&!isWh()){dayForm(r);return}
 if(a==="irm"){IMGS.splice(+t.dataset.k,1);thumbs();return}
 if(a==="img"){const d=r?ICACHE.get(id+"_"+t.dataset.k+"@"+N(r.upd)):null;if(d&&(d.pdf||d.pn)){openPdf(d,id+"_"+t.dataset.k);return}const b=t.querySelector("img");if(b&&b.src)zoomOpen(b.src,"يومية "+(r?brName(r.br)+" "+dmy(r.dt):""));return}
 if(a==="pdf"){if(IMGS.length>=MAXI){X.toast("الحد "+MAXI+" ملفات","er");return}const i=g("dc-p");if(i)i.click();return}
 if(a==="q"){quick(t.dataset.q);if(X.redraw)X.redraw();return}
 if(a==="st"){F.st=F.st===t.dataset.s?"":t.dataset.s;if(F.st&&F.st!=="ok"){F.from="";F.to="";F.q=""}if(X.redraw)X.redraw();return}
 if(a==="csv"){csv();return}
 if(a==="dt"&&r&&canAct()){const b=g("dc-dtb");if(b){b.hidden=!b.hidden;if(!b.hidden){const i=g("dc-nd");if(i){i.max=today();i.focus()}b.scrollIntoView({block:"nearest"})}}return}
 if(a==="dtx"){const b=g("dc-dtb");if(b)b.hidden=true;return}
 if(BUSY)return;
 if(a==="dts"&&r&&canAct()){redate(r,t);return}
 if(a==="save"||a==="esave"){
  const {v,bad}=readForm();if(bad){X.toast("اكتب الإجمالي رقماً فقط، مثل 12450.75","er");return}
  const isNew=a==="save";if(!check(v,isNew))return;
  if(isNew&&!IMGS.length){X.toast("ملف PDF للموازنة والسندات إجباري","er");return}
  BUSY=true;t.disabled=true;
  try{
   if(isNew){const did=X.code+"_"+v.dt;
    const ex=await withTimeout(getDoc(doc(X.db,"dclose",did)),15000);if(ex.exists()){BUSY=false;t.disabled=false;X.toast("يومية هذا اليوم مسجّلة بالفعل. افتحها من القائمة وعدّلها","er");return}
    await upImgs(did);
    await withTimeout(setDoc(doc(X.db,"dclose",did),Object.assign({br:X.code,dt:v.dt},body(v),{ni:IMGS.length,by:{e:X.me.e,n:String(X.me.n||"").slice(0,60)},ts:Date.now(),st:"pend"})),20000);
    closeM();X.toast("✅ أُرسلت اليومية للمحاسب");pg(did)}
   else if(r){const n0=N(r.ni);let ni=n0;
    let keep=[],old=[];if(IMGS.length){old=await oldPn(id,n0);keep=await upImgs(id);ni=IMGS.length}
    await withTimeout(updateDoc(doc(X.db,"dclose",id),Object.assign(body(v,r),{ni,upd:Date.now(),st:"pend"})),20000);
    for(let k=ni+1;k<=n0;k++){try{await deleteDoc(doc(X.db,"dcimg",id+"_"+k))}catch(x){}}
    if(IMGS.length||n0>ni)await cleanParts(id,keep,n0,old);
    const was=r.st;closeM();X.toast(was==="back"?"✅ أُعيد إرسال اليومية للمحاسب":"✅ عُدّلت اليومية");if(was==="back")pg(id)}
  }catch(x){BUSY=false;t.disabled=false;const P=g("dc-pg");if(P)P.textContent="";fail(x)}
  return}
 if((a==="ok"||a==="back")&&r&&canAct()){
  let note="";if(a==="back"){note=String(g("dc-rn")&&g("dc-rn").value||"").trim().slice(0,300);if(note.length<2){X.toast("اكتب سبب الإرجاع ليصل للفرع","er");const f=g("dc-rn");if(f)f.focus();return}}
  else if(Math.abs(dcDiff(r))>=0.005&&!confirm(`في هذه اليومية ${diffTxt(dcDiff(r))} ريال. اعتمادها وإقفالها رغم الفرق؟`))return;
  const rv=Object.assign({e:X.me.e,n:String(X.me.n||"").slice(0,60),at:Date.now()},note?{note}:{}),u={st:a,rv};
  if(a==="back")u.hx=(Array.isArray(r.hx)?r.hx:[]).concat([{at:Date.now(),n:rv.n,note,st:r.st}]).slice(-30);
  BUSY=true;t.disabled=true;
  try{await withTimeout(updateDoc(doc(X.db,"dclose",id),u),15000);if(HIST.has(id)){HK="";needHist()}closeM();X.toast(a==="ok"?"✅ اعتُمدت وأُقفلت، وأُبلغ الفرع":"↩️ أُرجعت للفرع بالسبب");pg(id)}catch(x){BUSY=false;t.disabled=false;fail(x)}
  return}
}
function onChange(e){
 const t=e.target;if(!X||!t)return;
 if(t.id==="dc-p"){addPdfs(t.files);t.value="";return}
 if(t.matches&&t.matches("[data-dcf]")){const k=t.dataset.dcf;F[k]=String(t.value||"");if(k==="from"||k==="to")F.q="";if(F.from&&F.to&&F.from>F.to){const z=F.from;F.from=F.to;F.to=z}if(X.redraw)X.redraw()}
}
function onInput(e){const t=e.target;if(!X||!t||!t.closest||!t.closest("#dcxm"))return;if(t.id==="dc-t")totPaint()}
