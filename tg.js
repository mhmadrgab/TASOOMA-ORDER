// 🎯 تارجت الفروع (v349، 1 ديسمبر 2026، طلب محمد: «محتاج اشغل مديول تارجت الفروع زي مقولتلك قبل كدا»)
// قراراته: التارجت شهري، يحدده المدير المالي أو مالك النظام (p.tg)، والمشاهدة صلاحية منفصلة (p.tv)، والمبيعات من ملف Power BI «مبيعات الفروع بالريال».
//   الفرع يرى النسبة فقط بلا أي ريال، وقائمة كل الفروع بنسبها.
// البيانات tgt (الأهداف) وtgs (مبيعات كل فرع في الشهر) خاصتان، وtgp (النسب) للفروع. الحساب في tgcore.js والقواعد في 002_rules.sql (قسم v349).
// tgs يكتبها جهاز الأدمن/مالك النظام وحده: يسمع stkv/meta وكل ملف جديد يعيد حساب شهوره. وtgp تُنشر مع كل تغيير (القواعد تعيد حساب النسب وتقارنها).
import {collection,doc,getDoc,onSnapshot,writeBatch,setDoc,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {printStmt} from "./cust.js";
import {N,isYm,addM,ymNow,MONTHS,MAXT,parseAmt,monthsOf,clash,targeted,pubOf,samePub,paceOf,stateOf,rowsOf,ranked,totalOf,refOf,round1k,projOf,pctOf,daysIn} from "./tgcore.js";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const g=id=>document.getElementById(id);
const sar=v=>Math.round(N(v)).toLocaleString("en-US");
const NB=v=>`<bdi dir="ltr" data-notr>${E(v)}</bdi>`;
const pc=v=>NB((Math.round(N(v)*10)/10)+"%");
const dmy=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||""));return m?m[3]+"/"+m[2]+"/"+m[1]:""};
const mon=ym=>`<span>${MONTHS[+ym.slice(5,7)-1]}</span> ${NB(ym.slice(0,4))}`;
const monT=ym=>MONTHS[+ym.slice(5,7)-1]+" "+ym.slice(0,4);
const gun=async z=>{const b=atob(z),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text()};
const STT={done:"حقّق التارجت",on:"على المسار",near:"قريب من المسار",late:"متأخر عن المسار",wait:"بانتظار المبيعات",none:"بلا تارجت"};
const TXT={0:"بلا ضريبة",1:"شامل الضريبة",2:"بعض الأيام شامل الضريبة وبعضها بلا ضريبة"};
// 🗄 (v375) البيانات صارت جداول حقيقية app.tg_* في القاعدة: القراءة بـ rpc tg_data() كل دقيقة وبعد كل حفظ (بدل الاستماع اللحظي)،
//   والكتابة كما هي (tgt/tgs/tgp عبر w()، والقاعدة تحفظ في الجداول؛ النسب تُحسب ولا تُخزَّن). لو القواعد القديمة: نرجع للاستماع القديم.
let X=null,T=new Map(),S=new Map(),P=new Map(),R={},UN=[],YM="",F="",Q="",META=null,BUSY=false,TRY={},PTRY={},D=null,PB=0,AGAIN=0,LASTJ="";
const CSS=`.tgx{display:block}.tgx *{box-sizing:border-box}
.tgx-h{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;margin:0 0 14px}.tgx-h h2{margin:0;font-size:24px;flex:1 1 200px}
.tgx-m{display:inline-flex;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}.tgx-m button{font:inherit;border:0;background:none;color:var(--ink);width:44px;height:44px;font-size:20px;line-height:1;cursor:pointer}.tgx-m button svg{display:block;margin:auto}html[dir=ltr] .tgx-m svg{transform:scaleX(-1)}.tgx-m button:hover:not(:disabled){background:var(--soft)}.tgx-m button:disabled{opacity:.3;cursor:default}.tgx-m b{min-width:132px;text-align:center;font-size:17px}
.tgx-b{display:flex;gap:8px;flex-wrap:wrap}.tgx-b button,.tgxm-a button{font:inherit;font-size:15px;font-weight:700;min-height:44px;border-radius:13px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:8px 16px;cursor:pointer}.tgx-b button:hover,.tgxm-a button:hover{background:var(--soft)}.tgx-b button.p,.tgxm-a button.p{background:var(--acc);border-color:var(--acc);color:#fff}.tgx-b button.p:hover,.tgxm-a button.p:hover{filter:brightness(1.06)}:where([data-theme=dark]) .tgx-b button.p,:where([data-theme=dark]) .tgxm-a button.p{color:#1b1220}
.tgx button:focus-visible,.tgx input:focus-visible,#tgxm button:focus-visible{outline:3px solid var(--ring);outline-offset:2px}
.tgx-w{border-radius:14px;padding:12px 16px;margin:0 0 14px;font-size:15px;line-height:1.75;background:#fff3df;border:1px solid #ecd0a2;color:#64420f}:where([data-theme=dark]) .tgx-w{background:#33281a;border-color:#63491f;color:#f2d9b0}
.tgx-hero{display:grid;grid-template-columns:auto minmax(0,1fr);gap:24px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:22px 24px;margin:0 0 16px}
.tgx-r{position:relative;width:168px;height:168px;flex:none}.tgx-r svg{width:100%;height:100%;display:block}.tgx-r .tr{fill:none;stroke:var(--soft);stroke-width:13}.tgx-r .vl{fill:none;stroke:var(--k);stroke-width:13;stroke-linecap:round;transition:stroke-dashoffset .7s cubic-bezier(.16,1,.3,1)}.tgx-r .tk{stroke:var(--ink);stroke-width:3;stroke-linecap:round}
.tgx-r>div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 24px}.tgx-r b{font-size:36px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}.tgx-r small{font-size:13px;color:var(--mut);line-height:1.4}
.tgx-s{--k:#8d8390}.tgx-s.done{--k:#4d7a35}.tgx-s.on{--k:#6f7d45}.tgx-s.near{--k:#c27c22}.tgx-s.late{--k:#b5402f}:where([data-theme=dark]) .tgx-s.done{--k:#8fc873}:where([data-theme=dark]) .tgx-s.on{--k:#a4b46e}:where([data-theme=dark]) .tgx-s.near{--k:#e5a857}:where([data-theme=dark]) .tgx-s.late{--k:#ec8070}
.tgx-p{display:inline-block;border-radius:999px;padding:3px 13px;font-size:14px;font-weight:700;color:var(--k);background:color-mix(in srgb,var(--k) 15%,transparent);white-space:nowrap}
.tgx-hero h3{margin:6px 0 12px;font-size:21px;line-height:1.5}.tgx-hero p{margin:0;color:var(--mut);font-size:15px;line-height:1.75}
.tgx-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(124px,1fr));gap:14px 18px;margin:0 0 12px}.tgx-f>div{min-width:0}.tgx-f small{display:block;font-size:14px;color:var(--mut)}.tgx-f b{display:block;font-size:21px;font-weight:800;line-height:1.35;font-variant-numeric:tabular-nums}.tgx-f b bdi{unicode-bidi:isolate}
.tgx-c{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px;align-items:center}.tgx-c button{font:inherit;font-size:15px;min-height:42px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:6px 15px;cursor:pointer}.tgx-c button.on{background:var(--ink);border-color:var(--ink);color:var(--card);font-weight:700}.tgx-c input{font:inherit;flex:1 1 170px;max-width:280px;min-height:42px;margin-inline-start:auto}
.tgx-l{background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden}
.tgx-i{display:grid;grid-template-columns:38px minmax(0,1.9fr) 84px repeat(4,minmax(0,1fr));gap:6px 14px;align-items:center;padding:13px 18px;border-bottom:1px solid var(--line)}.tgx-i:last-child{border-bottom:0}.tgx-i.hd0{padding-block:10px;font-size:14px;color:var(--mut);background:var(--soft)}
.tgx-i .k{font-weight:800;color:var(--mut);text-align:center;font-variant-numeric:tabular-nums}.tgx-i .nm{min-width:0}.tgx-i .nm b{display:block;font-size:16px;line-height:1.4;overflow-wrap:anywhere}.tgx-i .pr{font-size:19px;font-weight:800;color:var(--k);font-variant-numeric:tabular-nums}.tgx-i .v{font-size:15px;font-variant-numeric:tabular-nums;min-width:0}.tgx-i .v small{display:none;color:var(--mut);font-size:13px}
.tgx-t{position:relative;height:10px;border-radius:999px;background:var(--soft);margin-top:7px}.tgx-t i{position:absolute;inset-block:0;inset-inline-start:0;border-radius:999px;background:var(--k);min-width:3px}.tgx-t u{position:absolute;top:-4px;bottom:-4px;width:2px;border-radius:2px;background:var(--ink);opacity:.75}
.tgx-n{font-size:14px;color:var(--mut);line-height:1.8;margin:12px 4px 0}.tgx-n u{display:inline-block;width:2px;height:14px;background:var(--ink);vertical-align:-2px;margin-inline-end:6px}
.tgx-e{background:var(--card);border:1px dashed var(--line);border-radius:20px;padding:34px 20px;text-align:center;color:var(--mut);font-size:16px;line-height:1.9}.tgx-e b{display:block;color:var(--ink);font-size:19px}.tgx-e .tgx-b{justify-content:center;margin-top:14px}
.tgx-bl .tgx-i{grid-template-columns:44px minmax(0,1fr) 74px;padding:12px 16px}.tgx-bl .tgx-i.me{background:color-mix(in srgb,var(--acc) 13%,var(--card))}.tgx-bl .tgx-i .pr{text-align:end}.tgx-bl .tgx-i .nm b{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.tgx-you{font-size:13px;font-weight:700;background:var(--acc);color:#fff;border-radius:999px;padding:1px 10px}:where([data-theme=dark]) .tgx-you{color:#1b1220}
.tgx-md{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;font-weight:800;font-size:15px;background:var(--soft);color:var(--mut);font-variant-numeric:tabular-nums}.tgx-md.m1{background:#e3b23c;color:#3d2b00}.tgx-md.m2{background:#c3c7cc;color:#2d3136}.tgx-md.m3{background:#cf8f5a;color:#371c05}
.tgx-li{margin:22px 0 10px;font-size:19px}
@media (max-width:900px){.tgx-i{grid-template-columns:34px minmax(0,1fr) auto;padding:14px}.tgx-i.hd0{display:none}.tgx-i .fx{grid-column:2/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px}.tgx-i .v small{display:block}}
@media (min-width:901px){.tgx-i .fx{display:contents}}
@media (max-width:620px){.tgx-hero{grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center;padding:20px 16px;gap:16px}.tgx-hero>div:last-child{width:100%}.tgx-f{grid-template-columns:repeat(2,minmax(0,1fr))}.tgx-h h2{flex:1 1 auto;font-size:21px}.tgx-m{flex:1 0 auto}.tgx-m b{flex:1;min-width:112px;white-space:nowrap;font-size:16px}.tgx-b{width:100%}.tgx-b button{flex:1 1 auto}.tgx-c input{max-width:none;flex-basis:100%}}
#tgxm{position:fixed;inset:0;z-index:79;display:none;align-items:center;justify-content:center;background:rgba(20,12,20,.55);padding:16px}#tgxm.on{display:flex}#tgxm *{box-sizing:border-box}
#tgxm>div{background:var(--card);color:var(--ink);border-radius:22px;width:min(720px,100%);max-height:94vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.35)}
.tgxm-h{padding:18px 20px 12px;border-bottom:1px solid var(--line)}.tgxm-h h3{margin:0;font-size:20px;display:flex;gap:8px;align-items:center}.tgxm-h h3 span.s{flex:1}.tgxm-h .x0{font:inherit;border:0;background:var(--soft);color:var(--ink);width:44px;height:44px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer}
.tgxm-g{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;font-size:15px}.tgxm-g .sg{display:inline-flex;background:var(--soft);border-radius:13px;padding:4px;gap:4px}.tgxm-g .sg button{font:inherit;font-size:15px;font-weight:700;border:0;background:none;color:var(--mut);border-radius:10px;min-height:38px;padding:6px 14px;cursor:pointer}.tgxm-g .sg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.14)}
.tgxm-g .qk{font:inherit;font-size:14.5px;min-height:42px;border:1px solid var(--line);background:none;color:var(--ink);border-radius:12px;padding:6px 13px;cursor:pointer}.tgxm-g .qk:hover{background:var(--soft)}.tgxm-g input{width:74px;text-align:center;min-height:42px}
.tgxm-l{overflow:auto;padding:4px 20px;flex:1;overscroll-behavior:contain}.tgxm-r{display:grid;grid-template-columns:minmax(0,1fr) 176px;gap:4px 14px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.tgxm-r:last-child{border-bottom:0}.tgxm-r b{display:block;font-size:16px;overflow-wrap:anywhere}.tgxm-r small{display:block;color:var(--mut);font-size:13.5px;line-height:1.6}.tgxm-r input{font:inherit;font-size:18px;font-weight:700;min-height:48px;width:100%;direction:ltr;text-align:center;font-variant-numeric:tabular-nums}.tgxm-r input.bad{border-color:#b5402f}
.tgxm-a{padding:14px 20px;border-top:1px solid var(--line);display:flex;gap:10px;align-items:center;flex-wrap:wrap}.tgxm-a>div{flex:1 1 160px;min-width:0;font-size:15px}.tgxm-a>div b{display:block;font-size:20px;font-variant-numeric:tabular-nums}.tgxm-er{flex:1 0 100%;color:#b5402f;font-weight:700;font-size:15px}:where([data-theme=dark]) .tgxm-er{color:#ec8070}.tgxm-er:empty{display:none}
@media (max-width:620px){#tgxm{padding:0;align-items:flex-end}#tgxm>div{border-radius:22px 22px 0 0;max-height:96vh}.tgxm-h,.tgxm-a{padding-inline:14px}.tgxm-l{padding-inline:14px}.tgxm-r{grid-template-columns:minmax(0,1fr) 132px;gap:4px 10px}}
@media (prefers-reduced-motion:reduce){.tgx-r .vl{transition:none}}`;
const css=()=>{if(!g("tgx-css")){const s=document.createElement("style");s.id="tgx-css";s.textContent=CSS;document.head.appendChild(s)}};
const isBr=()=>X&&X.mode==="branch";
const brs=()=>(X&&X.branches?X.branches():[]).map(String);
const nameOf=c=>brs().find(b=>b.split("-")[0]===c)||c;
const codes=()=>brs().map(b=>b.split("-")[0]);
// ctx: {db, toast, mode:"branch"|"wh", code?, brn?, own?, can?(تحديد), me:{e,n}, branches:()=>[...], redraw?, active?, logo?}
export function initTg(ctx){
 stopTg();X=ctx;css();YM="";F="";Q="";
 document.addEventListener("click",onClick);document.addEventListener("input",onInput);document.addEventListener("keydown",onKey);
 if(isBr()){let h=g("btgt");if(!h){h=document.createElement("div");h.id="btgt";h.className="tgx";const w=document.querySelector(".w"),a=g("hist");if(w)w.insertBefore(h,a?a.nextSibling:null)}}
 const c=ctx;
 pull(c);const iv=setInterval(()=>{if(X===c&&!document.hidden)pull(c)},60000);UN.push(()=>clearInterval(iv));
 if(!isBr()&&c.own)UN.push(onSnapshot(doc(c.db,"stkv","meta"),s=>{if(X!==c)return;META=s.exists()?s.data():null;sync()},()=>{}));
 paint();
}
// القراءة القديمة (قبل لصق قواعد v375): استماع لحظي لمستندات tgt/tgs/tgp
function legacy(c){
 const bad=k=>()=>{if(X!==c)return;R[k]="x";paint()},on=(k,M)=>UN.push(onSnapshot(collection(c.db,k),s=>{if(X!==c)return;M.clear();s.docs.forEach(d=>{if(isYm(d.id))M.set(d.id,d.data())});R[k]=true;paint();sync()},bad(k)));
 on("tgp",P);if(!isBr()){on("tgt",T);on("tgs",S)}}
async function pull(c){
 if(!c||X!==c||c.old)return;if(PB){AGAIN=1;return}PB=1;AGAIN=0;
 try{
  const cl=c.db&&c.db.c;if(!cl||!cl.rpc)throw new Error("no client");
  const r=await withTimeout(cl.rpc("tg_data"),20000);if(X!==c)return;
  if(r&&r.error){const m=String(r.error.code||"")+" "+String(r.error.message||"");if(/PGRST202|Could not find the function/i.test(m)){c.old=1;legacy(c);return}throw r.error}
  const j=(r&&r.data)||{},k=JSON.stringify([j.p||null,j.t||null,j.s||null]);
  if(k===LASTJ&&R.tgp===true)return;LASTJ=k;
  const put=(M,o)=>{M.clear();Object.keys(o||{}).forEach(y=>{if(isYm(y)&&o[y])M.set(y,o[y])})};
  put(P,j.p);R.tgp=true;if(!isBr()){put(T,j.t);put(S,j.s);R.tgt=true;R.tgs=true}
  paint();sync();
 }catch(e){if(X!==c)return;if(R.tgp!==true){R.tgp="x";if(!isBr()){R.tgt="x";R.tgs="x"}paint()}}// خطأ عابر والبيانات ظاهرة = تبقى
 finally{if(X===c){PB=0;if(AGAIN)setTimeout(()=>pull(c),0)}}}
const refresh=c=>{if(c&&X===c&&!c.old){LASTJ="";pull(c)}};
export function stopTg(){UN.forEach(f=>{try{f()}catch(e){}});UN=[];T=new Map();S=new Map();P=new Map();R={};META=null;BUSY=false;TRY={};PTRY={};D=null;PB=0;AGAIN=0;LASTJ="";
 document.removeEventListener("click",onClick);document.removeEventListener("input",onInput);document.removeEventListener("keydown",onKey);
 ["btgt","tgxm"].forEach(id=>{const e=g(id);if(e)e.remove()});X=null}
function paint(){if(!X)return;if(isBr()){const h=g("btgt");if(h)h.innerHTML=brView()}else if(X.redraw&&X.active&&X.active())X.redraw()}
/* ---- المزامنة: ملف المبيعات ← tgs، والأهداف والمبيعات ← tgp ---- */
async function sync(){
 if(!X||BUSY||isBr()||!X.can||R.tgt!==true||R.tgs!==true||R.tgp!==true)return;const c=X;BUSY=true;
 try{if(c.own&&META&&META.y)for(const y of Object.keys(META.y).filter(k=>/^20\d\d$/.test(k))){const my=META.y[y],src=N(my.at);if(TRY[y]===src||[...S].some(x=>x[0].slice(0,4)===y&&N(x[1].src)===src))continue;TRY[y]=src;
   const s=await withTimeout(getDoc(doc(c.db,"stkv","y"+y)));if(X!==c)return;if(!s.exists())continue;const M=monthsOf(JSON.parse(await gun(String(s.data().z||"")))),L=Object.keys(M).sort();if(X!==c||!L.length)continue;
   const b=writeBatch(c.db);L.forEach(ym=>{const e=M[ym],v=my.tx&&my.tx[ym.slice(5)]!=null?N(my.tx[ym.slice(5)]):0,d={v:1,s:e.s,to:e.to,tx:v,src,at:Date.now()};if(e.oth)d.oth=e.oth;b.set(doc(c.db,"tgs",ym),d);if(T.has(ym))b.set(doc(c.db,"tgp",ym),Object.assign(pubOf(T.get(ym),d),{at:Date.now()}))});
   await withTimeout(b.commit());refresh(c)}
  for(const ym of T.keys()){const o=pubOf(T.get(ym),S.get(ym)),k=JSON.stringify(o);if(samePub(P.get(ym),o)||PTRY[ym]===k)continue;PTRY[ym]=k;await withTimeout(setDoc(doc(c.db,"tgp",ym),Object.assign(o,{at:Date.now()})));if(X!==c)return}
 }catch(e){}finally{if(X===c)BUSY=false}}
/* ---- عناصر مشتركة ---- */
const C=2*Math.PI*52;
function ring(pct,exp,st,cap){const v=Math.max(0,Math.min(100,N(pct))),a=exp>0&&exp<100?(exp/100*360-90)*Math.PI/180:null;
 return `<div class="tgx-r tgx-s ${st}" role="img" aria-label="${E(pct==null?STT.wait:N(pct)+"%")}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="tr" cx="60" cy="60" r="52"/>${pct==null?"":`<circle class="vl" cx="60" cy="60" r="52" transform="rotate(-90 60 60)" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-v/100)).toFixed(1)}"/>`}${a!=null&&pct!=null?`<line class="tk" x1="${(60+45*Math.cos(a)).toFixed(1)}" y1="${(60+45*Math.sin(a)).toFixed(1)}" x2="${(60+59*Math.cos(a)).toFixed(1)}" y2="${(60+59*Math.sin(a)).toFixed(1)}"/>`:""}</svg><div><b>${pct==null?"—":pc(pct)}</b><small>${cap}</small></div></div>`}
const bar=(pct,exp)=>`<div class="tgx-t" aria-hidden="true"><i style="width:${Math.min(100,N(pct))}%"></i>${exp>0&&exp<100?`<u style="inset-inline-start:${exp}%"></u>`:""}</div>`;
const lab=(st,P)=>P&&P.el&&!P.left?(st==="near"?"قريب من التارجت":st==="late"?"لم يحقّق التارجت":STT[st]):STT[st];// الشهر المنتهي
const pill=(st,P)=>`<span class="tgx-p tgx-s ${st}">${lab(st,P)}</span>`;
const CHV=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const step=(lo,hi)=>`<div class="tgx-m"><button type="button" data-tgx="pm" aria-label="الشهر السابق"${YM<=lo?" disabled":""} data-noico>${CHV("M9 5l7 7-7 7")}</button><b>${mon(YM)}</b><button type="button" data-tgx="nm" aria-label="الشهر التالي"${YM>=hi?" disabled":""} data-noico>${CHV("M15 5l-7 7 7 7")}</button></div>`;
/* ---- الفرع: نسب فقط ---- */
function brView(){
 const h=`<div class="tgx-h"><h2>🎯 التارجت</h2>`;
 if(R.tgp==="x")return h+`</div><div class="tgx-e"><b>تعذّرت قراءة التارجت</b>تحقّق من الإنترنت ثم أعد فتح الصفحة.</div>`;
 if(!R.tgp)return h+`</div><div class="tgx-e">جاري التحميل…</div>`;
 const L=[...P.keys()].filter(k=>N(P.get(k).n)>0).sort(),now=ymNow();
 if(!L.length)return h+`</div><div class="tgx-e"><b>لم يُحدَّد التارجت بعد</b>يظهر هنا تارجت فرعك ونسبة تحقيقه فور تحديده من الإدارة.</div>`;
 if(!YM||L.indexOf(YM)<0)YM=L.filter(k=>k<=now).pop()||L[0];
 const d=P.get(YM),p=d.p||{},Pc=paceOf(YM,String(d.to||"")),my=p[X.code],lst=ranked(Object.keys(p).map(c=>({c,pct:N(p[c])}))),me=lst.find(r=>r.c===X.code);
 let o=h+brStep(L)+`</div>`;
 if(!lst.length)return o+`<div class="tgx-e"><b>التارجت محدّد، والنسبة لم تظهر بعد</b>تظهر النسب فور تحديث الإدارة لمبيعات هذا الشهر.</div>`;
 const st=my==null?"none":stateOf(N(my),Pc.exp),end=Pc.left===0,pj=my==null?0:pctOf(projOf(N(my),Pc),100);
 const say=my==null?"لا يوجد تارجت لفرعك في هذا الشهر":st==="done"?"أحسنتم، حقّق فرعكم تارجت الشهر":end?"انتهى الشهر قبل تحقيق التارجت":st==="on"?"فرعكم يسير على المسار، واصلوا":st==="near"?"فرعكم قريب من المسار، دفعة بسيطة تكفي":"فرعكم متأخر عن المسار";
 o+=`<div class="tgx-hero"><div>${ring(my==null?null:my,Pc.exp,st,"من التارجت")}</div><div>${my==null?"":pill(st,Pc)}<h3>${say}</h3>${my==null?"":`<div class="tgx-f"><div><small>ترتيب فرعك</small><b>${NB(me.k+" / "+lst.length)}</b></div>${end?"":`<div><small>المفترض حتى الآن</small><b>${pc(Pc.exp)}</b></div><div><small>المتوقع بنهاية الشهر</small><b>${pc(pj)}</b></div><div><small>الأيام المتبقية</small><b>${NB(Pc.left)}</b></div>`}</div>`}<p>المبيعات محسوبة حتى ${NB(dmy(d.to))}</p></div></div>`;
 return o+`<h3 class="tgx-li">ترتيب الفروع</h3><div class="tgx-l tgx-bl">${lst.map(r=>`<div class="tgx-i tgx-s ${stateOf(r.pct,Pc.exp)}${r.c===X.code?" me":""}"><span class="tgx-md${r.k<=3?" m"+r.k:""}" data-notr>${r.k}</span><div class="nm"><b>${NB(nameOf(r.c))}${r.c===X.code?'<span class="tgx-you">فرعك</span>':""}</b>${bar(r.pct,Pc.exp)}</div><span class="pr">${pc(r.pct)}</span></div>`).join("")}</div>${Pc.exp<100?`<p class="tgx-n"><u></u>العلامة الرأسية = النسبة المفترضة حتى آخر يوم في المبيعات.</p>`:""}`}
const brStep=L=>step(L[0],L[L.length-1]);
/* ---- الإدارة ---- */
export function tgView(){
 if(!X||isBr())return "";const h=`<div class="tgx"><div class="tgx-h"><h2>🎯 تارجت الفروع</h2>`;
 if(R.tgt==="x"||R.tgs==="x"||R.tgp==="x")return h+`</div><div class="tgx-e"><b>تعذّرت قراءة التارجت</b>تأكّد من الإنترنت ومن لصق القواعد الجديدة.</div></div>`;
 if(!R.tgt||!R.tgs)return h+`</div><div class="tgx-e">جاري التحميل…</div></div>`;
 const now=ymNow();if(!YM)YM=now;const ks=[...T.keys(),...S.keys(),now].sort(),lo=ks[0],hi=addM(now,2);
 const t=T.get(YM),s=S.get(YM),n=targeted(t).length,L=rowsOf(codes(),t,s),bad=clash(t,s),Pc=paceOf(YM,s?String(s.to):""),tot=totalOf(L);
 let o=h+step(lo,hi)+`<div class="tgx-b">${X.can?`<button type="button" class="p" data-tgx="edit">${n?"✏️ تعديل التارجت":"➕ تحديد التارجت"}</button>`:""}${n?`<button type="button" data-tgx="csv">📊 إكسل</button><button type="button" data-tgx="print">🖨 طباعة</button>`:""}</div></div>`;
 if(!n)return o+`<div class="tgx-e"><b>لم يُحدَّد تارجت ${mon(YM)} بعد</b>${X.can?"حدّد هدف مبيعات كل فرع، ثم تُحسب نسبة التحقيق من ملف مبيعات الفروع بالريال.":"يظهر هنا فور تحديده."}</div></div>`;
 if(bad)o+=`<div class="tgx-w">⚠️ <span>التارجت ${TXT[N(t.tx)]}، ومبيعات هذا الشهر المرفوعة ${TXT[N(s.tx)]}.</span> <span>لذلك لا تُحسب النسب ولا تظهر للفروع. ارفع ملف المبيعات على الأساس نفسه للشهر كله، أو غيّر أساس التارجت.</span></div>`;
 else if(!s)o+=`<div class="tgx-w">لم تُرفع مبيعات هذا الشهر بعد. تُحسب النسب فور رفع ملف قيمة المبيعات من «تحليل المخزون».</div>`;
 else if(N(s.tx)===9)o+=`<div class="tgx-w">⚠️ لم يتضح من اسم عمود المبيعات هل هي شاملة الضريبة أم لا. تأكّد أنها على أساس التارجت نفسه.</div>`;
 const no=codes().filter(c=>!(t.t&&N(t.t[c])>0)),sellNo=L.filter(r=>!r.t&&r.s>0);
 const pr=s&&!bad?pctOf(projOf(tot.s,Pc),tot.t):null,st=!s||bad?"wait":stateOf(tot.pct,Pc.exp);
 o+=`<div class="tgx-hero"><div>${ring(s&&!bad?tot.pct:null,Pc.exp,st,"من إجمالي التارجت")}</div><div>${pill(st,Pc)}<div class="tgx-f" style="margin-top:12px"><div><small>التارجت</small><b>${NB(sar(tot.t))}</b></div><div><small>المبيعات</small><b>${s?NB(sar(tot.s)):"—"}</b></div>${s&&!bad?`<div><small>باقي التارجت</small><b>${NB(sar(Math.max(0,tot.t-tot.s)))}</b></div>${Pc.left>0?`<div><small>المطلوب يومياً</small><b>${NB(sar(Math.max(0,tot.t-tot.s)/Pc.left))}</b></div>`:""}<div><small>المفترض حتى الآن</small><b>${pc(Pc.exp)}</b></div>${Pc.left>0?`<div><small>المتوقع بنهاية الشهر</small><b>${pc(pr)}</b></div>`:""}`:""}</div><p>${s?`<span>المبيعات محسوبة حتى</span> ${NB(dmy(s.to))} · `:""}<span>التارجت ${TXT[N(t.tx)]}</span> · <span>${n}</span> <span>فرع له تارجت</span>${no.length?` · <span>${no.length}</span> <span>بلا تارجت</span>`:""}${t.by&&t.by.n?` · <span>حدّده</span> <span data-notr>${E(t.by.n)}</span> ${NB(new Date(N(t.at)).toLocaleDateString("en-GB"))}`:""}</p></div></div>`;
 const A=ranked(L),W=L.filter(r=>r.pct==null&&r.t),all=A.concat(W),cnt=k=>all.filter(r=>r.st===k).length,f=F==="none"||cnt(F)?F:"",qq=Q.trim().toLowerCase();
 const chip=(k,x,m)=>`<button type="button" data-tgx="f" data-k="${k}" class="${f===k?"on":""}" aria-pressed="${f===k}">${x} ${NB(m)}</button>`;
 o+=`<div class="tgx-c">${chip("","الكل",all.length)}${["done","on","near","late"].map(k=>cnt(k)?chip(k,lab(k,Pc),cnt(k)):"").join("")}${no.length?chip("none",STT.none,no.length):""}<input type="search" id="tgx-q" placeholder="ابحث عن فرع" value="${E(Q)}" data-notr-v></div>`;
 const list=(f==="none"?L.filter(r=>!r.t):all.filter(r=>!f||r.st===f)).filter(r=>!qq||nameOf(r.c).toLowerCase().indexOf(qq)>=0);
 o+=list.length?`<div class="tgx-l"><div class="tgx-i hd0"><span></span><span>الفرع</span><span>النسبة</span><span>المبيعات</span><span>التارجت</span><span>المطلوب يومياً</span><span>المتوقع بنهاية الشهر</span></div>${list.map(r=>row(r,Pc,!!s)).join("")}</div>`:`<div class="tgx-e">لا توجد فروع بهذا الاختيار.</div>`;
 const cs=new Set(codes()),xc=s&&s.s?Object.keys(s.s).filter(c=>!cs.has(c)&&N(s.s[c])).sort():[],oth=(s?N(s.oth):0)+xc.reduce((a,c)=>a+N(s.s[c]),0);
 return o+`<p class="tgx-n">${Pc.exp>0&&Pc.exp<100?"<u></u><span>العلامة الرأسية = النسبة المفترضة حتى آخر يوم في المبيعات.</span> ":""}<span>الفروع ترى النسب والترتيب فقط، ولا ترى أي مبلغ.</span>${sellNo.length?` <span>فروع لها مبيعات بلا تارجت:</span> ${NB(sellNo.length)} <span>(لا تدخل في الإجمالي).</span>`:""}${oth?` <span>مبيعات في الملف خارج قائمة فروع المنصة:</span> ${NB(sar(oth))} <span>ريال (لا تدخل في الإجمالي).</span>${xc.length?` ${NB(xc.join(" "))}`:""}`:""}</p></div>`}
function row(r,Pc,hs){const v=(l,x)=>`<span class="v"><small>${l}</small>${x}</span>`;
 return `<div class="tgx-i tgx-s ${r.st}"><span class="k" data-notr>${r.k||""}</span><div class="nm"><b>${NB(nameOf(r.c))}</b>${r.pct==null?"":bar(r.pct,Pc.exp)}</div><span class="pr">${r.pct==null?"—":pc(r.pct)}</span><div class="fx">${v("المبيعات",hs?NB(sar(r.s)):"—")}${v("التارجت",r.t?NB(sar(r.t)):"—")}${v("المطلوب يومياً",r.st==="done"?"تحقّق":r.day?NB(sar(r.day)):"—")}${v("المتوقع بنهاية الشهر",r.proj==null||!Pc.left?"—":pc(r.proj))}</div></div>`}
/* ---- نافذة التحديد ---- */
function openEdit(){
 const t=T.get(YM)||{t:{}},nw=!T.has(YM);D={ym:YM,tx:nw?1:N(t.tx),v:{},base:JSON.stringify(T.get(YM)||null),dirty:false};codes().forEach(c=>{D.v[c]=N(t.t&&t.t[c])>0?sar2(t.t[c]):""});
 let m=g("tgxm");if(!m){m=document.createElement("div");m.id="tgxm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-label","تحديد تارجت الفروع");document.body.appendChild(m)}
 m.classList.add("on");drawEdit();try{document.body.style.overflow="hidden"}catch(e){}}
const sar2=v=>N(v).toLocaleString("en-US",{maximumFractionDigits:2});
const refM=()=>{const k=[...S.keys()].filter(x=>x<D.ym).sort().pop();return k||""};
function drawEdit(){const m=g("tgxm");if(!m||!D)return;const pm=addM(D.ym,-1),rm=refM(),rs=rm?S.get(rm):null,pt=T.get(pm),sc=m.querySelector(".tgxm-l"),top=sc?sc.scrollTop:0;let apx=false;
 const rows=codes().map(c=>{const r=refOf(rs,c,D.tx),pv=pt&&N(pt.t&&pt.t[c]);if(r&&r.x)apx=true;return `<div class="tgxm-r"><div><b id="tgx-l${c}">${NB(nameOf(c))}</b><small>${rm&&r?`<span>مبيعات</span> ${mon(rm)}: ${NB((r.x?"≈ ":"")+sar(r.v))}`:`<span>لا مبيعات سابقة</span>`}${pv?` · <span>تارجت</span> ${mon(pm)}: ${NB(sar(pv))}`:""}</small></div><input inputmode="decimal" autocomplete="off" data-tgv="${c}" aria-labelledby="tgx-l${c}" placeholder="0" value="${E(D.v[c])}"></div>`}).join("");
 const part=rm&&rs&&rs.to&&+rs.to.slice(8,10)<daysIn(rm);
 m.innerHTML=`<div><div class="tgxm-h"><h3><span class="s">🎯 <span>تارجت</span> ${mon(D.ym)}</span><button type="button" class="x0" data-tgx="close" aria-label="إغلاق" data-noico>✕</button></h3>
 <div class="tgxm-g"><span>المبالغ</span><div class="sg" role="group" aria-label="أساس التارجت"><button type="button" data-tgx="tx" data-k="1" class="${D.tx===1?"on":""}" aria-pressed="${D.tx===1}">شامل الضريبة</button><button type="button" data-tgx="tx" data-k="0" class="${D.tx===0?"on":""}" aria-pressed="${D.tx===0}">بلا ضريبة</button></div></div>
 <div class="tgxm-g">${rm?`<button type="button" class="qk" data-tgx="fill"><span>املأ من مبيعات</span> ${mon(rm)}</button><span>بزيادة</span><input id="tgx-pl" inputmode="decimal" dir="ltr" value="${E(D.pl==null?"10":D.pl)}" aria-label="نسبة الزيادة"><span>%</span>`:""}${pt&&targeted(pt).length?`<button type="button" class="qk" data-tgx="copy"><span>انسخ تارجت</span> ${mon(pm)}</button>`:""}</div>
 ${part?`<div class="tgxm-g"><small style="color:var(--mut)"><span>مبيعات</span> ${mon(rm)} <span>حتى</span> ${NB(dmy(rs.to))} <span>فقط، والملء يحسبها للشهر كله بنفس المعدل.</span></small></div>`:""}${apx?`<div class="tgxm-g"><small style="color:var(--mut)">${D.tx===1?"الملف السابق بلا ضريبة، فأُضيفت 15% للمقارنة (تقريبي).":"الملف السابق شامل الضريبة، فخُصمت 15% للمقارنة (تقريبي)."}</small></div>`:""}</div>
 <div class="tgxm-l">${rows}</div><div class="tgxm-a"><div><span>الإجمالي</span><b id="tgx-sum"></b></div><button type="button" data-tgx="close">إلغاء</button><button type="button" class="p" data-tgx="save" id="tgx-sv">حفظ ونشر النسب</button><div class="tgxm-er" id="tgx-er" role="alert"></div></div></div>`;
 const s2=m.querySelector(".tgxm-l");if(s2)s2.scrollTop=top;sumEdit()}
function sumEdit(){let a=0,n=0;Object.keys(D.v).forEach(c=>{const v=parseAmt(D.v[c]);if(v>0){a+=v;n++}});const e=g("tgx-sum");if(e)e.innerHTML=`${NB(sar(a))} <small style="font-size:14px;font-weight:400;color:var(--mut)"><span>ريال</span> · <span data-notr>${n}</span> <span>فرع</span></small>`}
const err=x=>{const e=g("tgx-er");if(e)e.textContent=x};
function closeEdit(force){if(!D)return;if(!force&&D.dirty&&!confirm("إغلاق بلا حفظ؟ ستضيع التعديلات."))return;D=null;const m=g("tgxm");if(m){m.classList.remove("on");m.innerHTML=""}document.body.style.overflow=""}
function fill(){const rm=refM(),rs=S.get(rm);if(!rs)return;const pl=parseAmt((g("tgx-pl")||{}).value),k=1+(pl>0?pl:0)/100,Pc=paceOf(rm,String(rs.to||""));if(!(pl===null||pl>=0)||pl>300){err("اكتب نسبة زيادة من 0 إلى 300");return}
 if(Object.values(D.v).some(v=>v)&&!confirm("سيُستبدل كل ما كُتب. متابعة؟"))return;codes().forEach(c=>{const r=refOf(rs,c,D.tx),v=r?round1k(projOf(r.v,Pc)*k):0;D.v[c]=v?sar2(v):""});D.dirty=true;D.pl=String(pl===null?0:pl);drawEdit()}
function copyPrev(){const pt=T.get(addM(D.ym,-1));if(!pt)return;if(Object.values(D.v).some(v=>v)&&!confirm("سيُستبدل كل ما كُتب. متابعة؟"))return;codes().forEach(c=>{const v=N(pt.t&&pt.t[c]);D.v[c]=v>0?sar2(v):""});D.tx=N(pt.tx);D.dirty=true;drawEdit()}
async function save(){
 const t={};for(const c of Object.keys(D.v)){const v=parseAmt(D.v[c]),e=document.querySelector(`[data-tgv="${c}"]`);if(v!==null&&!(v>=0&&v<=MAXT)){if(e){e.classList.add("bad");e.focus()}err("اكتب المبلغ أرقاماً فقط، مثل 300,000");return}if(v>0)t[c]=v}
 const ym=D.ym,cur=T.get(ym);if(JSON.stringify(cur||null)!==D.base){err("عدّل شخص آخر تارجت هذا الشهر. أغلق النافذة وافتحها من جديد.");return}
 // فروع خرجت من القائمة: يبقى هدفها كما هو
 if(cur&&cur.t)Object.keys(cur.t).forEach(c=>{if(D.v[c]===undefined)t[c]=cur.t[c]});
 if(!Object.keys(t).length&&!(cur&&targeted(cur).length)){err("لم تُكتب أي مبالغ");return}
 const d={v:1,t,tx:D.tx,at:Date.now(),by:{e:X.me.e,n:String(X.me.n||X.me.e).slice(0,60)}},o=Object.assign(pubOf(d,S.get(ym)),{at:Date.now()}),c=X,b=g("tgx-sv");if(b){b.disabled=true;b.textContent="جاري الحفظ…"}
 try{const w=writeBatch(c.db);w.set(doc(c.db,"tgt",ym),d);w.set(doc(c.db,"tgp",ym),o);await withTimeout(w.commit());if(X!==c)return;T.set(ym,d);P.set(ym,o);closeEdit(true);paint();c.toast("تم حفظ التارجت ✅");refresh(c)}
 catch(e){if(X!==c||!D)return;if(b){b.disabled=false;b.textContent="حفظ ونشر النسب"}const k=await failReason(e);err(k==="denied"?"رُفض الحفظ. ربما لم تُحدَّث القواعد بعد أو ليست لك صلاحية.":FAIL_MSG[k]||"تعذّر الحفظ")}}
/* ---- إكسل وطباعة ---- */
const expRows=()=>{const t=T.get(YM),s=S.get(YM),L=rowsOf(codes(),t,s);return {t,s,L:ranked(L).concat(L.filter(r=>r.pct==null&&r.t)),tot:totalOf(L),P:paceOf(YM,s?String(s.to):"")}};
function csv(){const o=expRows(),q=v=>{let s=String(v==null?"":v);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},rows=[["الترتيب","الفرع","التارجت","المبيعات","النسبة %","باقي التارجت","المطلوب يومياً","المتوقع بنهاية الشهر %","الحالة"]];
 o.L.forEach(r=>rows.push([r.k||"",nameOf(r.c),r.t,o.s?r.s:"",r.pct==null?"":r.pct,r.rem,Math.round(r.day)||"",r.proj==null?"":r.proj,lab(r.st,o.P)]));rows.push(["","الإجمالي",o.tot.t,o.s?o.tot.s:"",o.s&&!clash(o.t,o.s)?o.tot.pct:"","","","",""]);
 const u=URL.createObjectURL(new Blob(["﻿"+rows.map(r=>r.map(q).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"})),a=document.createElement("a");a.href=u;a.download="tasooma-targets-"+YM+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
function print(){const o=expRows(),td='style="border:1px solid #bbb;padding:5px 8px;text-align:start"',h=["#","الفرع","التارجت","المبيعات","النسبة","باقي التارجت","المتوقع"].map(x=>`<th ${td}>${x}</th>`).join("");
 printStmt(`<div dir="rtl" style="font-family:inherit;color:#111;padding:8px"><div style="display:flex;align-items:center;gap:14px;margin-bottom:10px">${X.logo?`<img src="${E(X.logo)}" alt="" style="height:46px">`:""}<div><b style="font-size:20px">تارجت الفروع · ${E(monT(YM))}</b><div style="font-size:13px">${o.s?"المبيعات محسوبة حتى "+E(dmy(o.s.to))+" · ":""}${TXT[N(o.t&&o.t.tx)]}</div></div></div><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr>${h}</tr></thead><tbody>${o.L.map(r=>`<tr><td ${td}>${r.k||""}</td><td ${td}>${NB(nameOf(r.c))}</td><td ${td}>${NB(sar(r.t))}</td><td ${td}>${o.s?NB(sar(r.s)):"—"}</td><td ${td}><b>${r.pct==null?"—":pc(r.pct)}</b></td><td ${td}>${NB(sar(r.rem))}</td><td ${td}>${r.proj==null?"—":pc(r.proj)}</td></tr>`).join("")}<tr><td ${td}></td><td ${td}><b>الإجمالي</b></td><td ${td}><b>${NB(sar(o.tot.t))}</b></td><td ${td}><b>${o.s?NB(sar(o.tot.s)):"—"}</b></td><td ${td}><b>${o.s&&!clash(o.t,o.s)?pc(o.tot.pct):"—"}</b></td><td ${td}></td><td ${td}></td></tr></tbody></table></div>`)}
/* ---- الأحداث ---- */
function onClick(e){
 const t=e.target.closest&&e.target.closest("[data-tgx]");if(!t||!X)return;const a=t.dataset.tgx;
 if(a==="pm"||a==="nm"){if(isBr()){const L=[...P.keys()].filter(k=>N(P.get(k).n)>0).sort(),i=L.indexOf(YM)+(a==="pm"?-1:1);if(L[i])YM=L[i]}else YM=addM(YM,a==="pm"?-1:1);F="";paint();return}
 if(isBr())return;
 if(a==="f"){F=t.dataset.k||"";paint()}
 else if(a==="csv")csv();else if(a==="print")print();
 else if(!X.can)return;
 else if(a==="edit")openEdit();else if(a==="close")closeEdit();
 else if(!D)return;
 else if(a==="tx"){D.tx=+t.dataset.k;D.dirty=true;keepPl();drawEdit()}else if(a==="fill")fill();else if(a==="copy")copyPrev();else if(a==="save")save()}
const keepPl=()=>{const e=g("tgx-pl");if(e)D.pl=e.value};
function onInput(e){const t=e.target;if(!X||!t)return;
 if(t.id==="tgx-q"){Q=t.value;const p=t.selectionStart;paint();const n=g("tgx-q");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}return}
 if(D&&t.dataset&&t.dataset.tgv){D.v[t.dataset.tgv]=t.value;D.dirty=true;t.classList.remove("bad");err("");sumEdit()}}
function onKey(e){if(e.key==="Escape"&&D){e.preventDefault();closeEdit()}}
