// 👔 (v458) يوني فورم: قسم داخل الهدايا. الفرع (من صفحته) أو أي موظف له حساب في اللوحة يطلب زياً،
// مشرف الفروع (p.hs) يعتمد أو يرفض بسبب، صاحب الطلب يضغط «تم الاستلام»، ثم المحاسب (p.gift) أو المدير يسوّي
// ويحدد المخزن الذي خُصم منه الزي (المستودع، فرع، أو جهة أخرى بالاسم).
// unf/{id} = {br:"003"|"WH", brn, no, ts, dt, rows:[{k,nm?,c?,z?,q}], pcs, note?, by:{e,n}, st:"pend"|"ok"|"no"|"rcv"|"set",
//             ap?:{e,n,at,note?,src?:{t,c?,n} (v529) من أين يُصرف، يحدده مشرف الفروع عند الاعتماد}, rc?:{e,n,at}, sa?:{e,n,at,ref,src:{t:"wh"|"br"|"ot",c?,n}}, sm?:"YYYY-MM"}
// 🧾 (v523) الرقم no من القاعدة (UNF/00001) عند الإنشاء ولا يتغيّر. لا حذف: الإلغاء st:"cx" + cx:{e,n,at,why,fr} والطلب يبقى برقمه.
// الشكل من تصميم الهدايا نفسه (g5-/gs-/gf-)؛ كلاسات هذا الملف تبدأ بـ uf-. القواعد: unf_read / unf_write.
import {collection,doc,getDoc,setDoc,updateDoc,onSnapshot,query,where,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {E,N,fmt,today} from "./cust.js";
import {giftsCss,giftSegs,giftsRefresh} from "./gifts.js";
import {catLoad,catNow,catCode,catName,catColors,catSizes,catColorKey,catTxt} from "./cat.js";
import {fltNew,fltBar,fltHit,fltOn} from "./tzflt.js";
import {open as dcvOpen,refresh as dcvRefresh,shut as dcvShut,isOpen as dcvIsOpen,unfModel} from "./docv.js";/* 🧾 (v523) شاشة السند */
const g=id=>document.getElementById(id);
const lc=s=>String(s||"").toLowerCase();
const toEn=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g,".").replace(/[٬,]/g,"");
const D=864e5,LIVE=400;// الطلبات قليلة: نسمع آخر 400 يوم كلها
let X=null,un=[],ALL=new Map(),SEL=false,SEC="",SECu=false,SWAP=false,SHOWN=40,DRAFT=null,DEEP=false,RN=0;
const F=fltNew();
const UIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 3.5 4 6 2.5 10l3 1.2V20a.5.5 0 0 0 .5.5h12a.5.5 0 0 0 .5-.5v-8.8l3-1.2L20 6l-4.5-2.5a3.5 3.5 0 0 1-7 0z"/></svg>';
const CSS=`
#ufm .bt{font:inherit;font-weight:700;border-radius:12px;padding:10px 16px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}#ufm .bt.s{padding:6px 12px;font-size:14px}
#ufm .bt.p{background:#2a1d2c;border-color:#2a1d2c;color:#fff}#ufm .bt.g{background:#b48aab;border-color:#b48aab;color:#2a1d2c}#ufm .bt.r{color:#c4362b;border-color:#c4362b}#ufm .bt:disabled{opacity:.6}
.uf-sub{color:var(--mut);font-size:14px;line-height:1.7}
.uf-rows{display:grid;gap:8px}
.uf-row{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1.6fr) minmax(0,1fr) minmax(0,.8fr) minmax(0,.7fr) auto;gap:6px;align-items:center}
.uf-row input{padding:9px 8px;text-align:center;min-width:0}
.uf-row button{border:0;background:none;font-size:18px;cursor:pointer;color:var(--mut);min-width:32px;min-height:38px}
.uf-row .uf-w{grid-column:1/-1;font-size:13px;color:#8a5a00;background:#fff1d6;border-radius:9px;padding:4px 10px;margin:0}
.uf-row .uf-w[hidden]{display:none}
.uf-hic{display:grid;place-items:center}.uf-hic svg{width:40px;height:40px;display:block}
.uf-bx{display:flex;align-items:center;gap:12px;width:100%;margin-top:10px;font:inherit;text-align:start;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--card);color:var(--ink);cursor:pointer}
.uf-bx .ic{width:42px;height:42px;border-radius:13px;background:rgba(138,90,131,.12);color:var(--acc,#8a5a83);display:grid;place-items:center;flex:none}.uf-bx .ic svg{width:22px;height:22px;display:block}
.uf-bx .tx{flex:1;min-width:0}.uf-bx b{display:block;font-size:16px}.uf-bx small{display:block;color:var(--mut);font-size:13px;line-height:1.6}
.uf-bx i{font-style:normal;font-size:12px;font-weight:800;border-radius:999px;padding:2px 9px;background:#c4362b;color:#fff;flex:none}
.uf-aps{grid-column:1/-1;font-size:14px;font-weight:700;line-height:1.6;border-radius:11px;padding:7px 12px;background:#fffaf3;color:#1c4f86}:where([data-theme=dark]) .uf-aps{background:#14304d;color:#9cc7f0}
.uf-src{margin-top:12px;padding:10px 14px;border-radius:12px;background:#fffaf3;color:#1c4f86;font-size:15px;line-height:1.8;border-inline-start:4px solid #3d7cc9}
.uf-tools{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 12px}.uf-tools .g5-sum{flex:1;min-width:0;margin:0}
.gs-tb td.uf-nm{font-size:14px}
.gs-tl.uf-tl div{min-width:96px}
@media (max-width:560px){.uf-row+.uf-row{border-top:1px dashed var(--line);padding-top:8px}.uf-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,.8fr) auto}.uf-row [data-r="k"]{grid-column:1/3}.uf-row [data-r="nm"]{grid-column:3/-1}}
:where([data-theme=dark]) .uf-row .uf-w{background:#3a2a08;color:#f6c770}:where([data-theme=dark]) .uf-src{background:#14304d;color:#9cc7f0}
:where([data-theme=dark]) #ufm .bt.p{background:#b48aab;border-color:#b48aab;color:#2a1d2c}
`;
const meE=()=>lc(X&&X.me&&X.me.e);
const meN=()=>String(X&&(X.mode==="branch"?(X.brn||X.code):X.me&&(X.me.n||X.me.e))||"").slice(0,60);
const hm=t=>new Date(N(t)).toLocaleString("en-GB",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
const ymOf=t=>new Date(N(t)).toLocaleDateString("en-CA").slice(0,7);
const ageOf=t=>Math.max(0,Math.floor((Date.now()-N(t))/D));
const brName=c=>c==="WH"?"المستودع":((X&&X.branches||[]).find(b=>String(b).split("-")[0]===c)||c);
const itemTxt=x=>[x.k,x.nm,x.c,x.z].filter(Boolean).join(" ")+" × "+N(x.q);
const itemsTxt=r=>(Array.isArray(r.rows)?r.rows:[]).map(itemTxt).join(" · ");
const cut=(s,n)=>{s=String(s||"");return s.length>n?s.slice(0,n-1)+"…":s};
const who=r=>r.br==="WH"?String(r.by&&r.by.n||"المستودع"):String(r.brn||brName(r.br));
const srcTxt=s=>!s?"":s.t==="wh"?"المستودع":String(s.n||"");
const apSrc=r=>r&&r.ap&&r.ap.src&&r.st!=="no"?srcTxt(r.ap.src):"";
const apTag=r=>{const t=apSrc(r);return t&&r.st!=="set"?`<span class="g5-tag">📍 يُصرف من: <bdi data-notr>${E(t)}</bdi></span>`:""};
const srcKey=r=>{const s=r&&r.sa&&r.sa.src;return !s?"":s.t==="br"?"br:"+s.c:s.t==="wh"?"wh":"ot:"+String(s.n||"")};
const rowsAll=()=>[...ALL.values()];
const mineReq=r=>!!X&&!!r&&(X.mode==="branch"?r.br===X.code:(r.br==="WH"&&lc(r.by&&r.by.e)===meE()));
const canNew=()=>!!X&&(X.mode==="branch"||X.canNew===true);
const isOwner=()=>!!(X&&X.owner&&X.owner());
const canCx=r=>!!r&&r.st!=="cx"&&r.st!=="set"&&(isOwner()||(r.st==="pend"&&mineReq(r)&&lc(r.by&&r.by.e)===meE()&&canNew()));/* 🧾 (v523) الإلغاء بدل الحذف */
// الحالة: [الأيقونة، النص، لون الشارة في القوائم، كلاس الكارت والسند]
const STL={pend:["⏳","بانتظار الاعتماد","w","pend"],ok:["📦","معتمد · بانتظار الاستلام","ok","ok"],rcv:["🧾","استُلم · بانتظار التسوية","b","set"],set:["✔","تمت التسوية","b","set"],no:["❌","مرفوض","r","no"],cx:["🚫","ملغي","r","no"]};
const stOf=r=>STL[r&&r.st]||STL.pend;
// المراحل: من فيها، منذ متى (الأقدم أولاً)، وهل الإجراء عندي
const SD={
 ap:{ic:"⏳",t:"بانتظار الاعتماد",at:()=>"عند مشرف الفروع",f:r=>r.st==="pend",t0:r=>N(r.ts),mine:()=>!!(X&&X.approver),
  hint:()=>X&&X.approver?"الأقدم أولاً. اعتمد أو ارفض من هنا، أو اضغط على السطر لترى الطلب كاملاً.":"هذه الطلبات بانتظار اعتماد مشرف الفروع."},
 rc:{ic:"📦",t:"بانتظار الاستلام",at:r=>r.br==="WH"?"عند صاحب الطلب":"عند الفرع",f:r=>r.st==="ok",t0:r=>N(r.ap&&r.ap.at),mine:r=>mineReq(r),
  hint:()=>"طلبات معتمدة. صاحب الطلب يضغط «تم الاستلام» عندما يصله الزي."},
 set:{ic:"🧾",t:"بانتظار التسوية",at:()=>"عند المحاسب",f:r=>r.st==="rcv",t0:r=>N(r.rc&&r.rc.at),mine:()=>!!(X&&X.settler),
  hint:()=>X&&X.settler?"استُلمت وبانتظار التسوية في النظام. عند التسوية اختر المخزن الذي خُصم منه الزي واكتب مرجع السند.":"استُلمت وبانتظار تسوية المحاسب."},
 log:{ic:"📋",t:"السجل"}};
const SECS=["ap","rc","set","log"];
const qList=s=>rowsAll().filter(SD[s].f).sort((a,b)=>SD[s].t0(a)-SD[s].t0(b));
const qMine=s=>s==="log"?0:qList(s).filter(r=>SD[s].mine(r)).length;
// ---------- البداية ----------
// ctx (اللوحة): {db,toast,mode:"wh",me:{e,n},approver,settler,canNew,owner(),branches,redraw,active(),ping(ids),badge()}
// ctx (الفرع):  {db,toast,mode:"branch",code,brn,me:{e,n},ping(ids)}
export function initUnf(ctx){
 stopUnf();X=ctx;giftsCss();
 if(!g("uf-css")){const s=document.createElement("style");s.id="uf-css";s.textContent=CSS;document.head.appendChild(s)}
 try{const q=new URLSearchParams(location.search);if(q.get("uf")){DEEP=true;SEL=true;q.delete("uf");const r=q.toString();history.replaceState(history.state,"",location.pathname+(r?"?"+r:"")+location.hash)}}catch(e){}
 const col=collection(X.db,"unf"),qq=X.mode==="branch"?query(col,where("br","==",X.code)):query(col,where("ts",">=",Date.now()-LIVE*D));
 un.push(onSnapshot(qq,sn=>{ALL=new Map(sn.docs.map(d=>[d.id,Object.assign({id:d.id},d.data())]));changed()},()=>{}));
 if(!window.__ufc){window.__ufc=1;document.addEventListener("click",capture,true);document.addEventListener("click",click);document.addEventListener("change",change);document.addEventListener("input",input)}
}
export function stopUnf(){un.forEach(f=>{try{f()}catch(e){}});un=[];ALL=new Map();SEL=false;SEC="";SECu=false;SHOWN=40;DEEP=false;closeM();dcvShut("u");{const m=g("gfm");if(m)m.style.display=""}X=null}
function changed(){
 if(!X)return;
 if(X.mode==="branch"){giftsRefresh();const m=g("ufm");if(m&&m.dataset.v==="list")paintList();if(DEEP){DEEP=false;paintList()}}
 else if(X.active&&X.active()){if(X.redraw)X.redraw()}else if(X.badge)X.badge();
 liveView();
}
// عدد ما ينتظر إجرائي أنا (للقائمة الجانبية وكارت الفرع)
export const unfCount=()=>X?SECS.reduce((n,s)=>n+qMine(s),0):0;
export const unfOn=()=>!!X;
export const unfSel=v=>{if(v!==undefined){v=!!v&&!!X;if(v!==SEL){SEL=v;SWAP=true}}return SEL&&!!X};
const kOpen=()=>rowsAll().filter(r=>r.st==="pend"||r.st==="ok"||r.st==="rcv").length;
export function unfSeg(on){
 if(!X)return "";const m=unfCount(),o=kOpen();
 return `<button type="button" role="tab" aria-selected="${!!on}" class="${on?"on":""}${m?" has":""}" data-uf="seg"><span class="ic" data-noico>${UIC}</span><span class="tx"><b>يوني فورم</b><small>${m?`${m} بانتظار إجرائك`:o?`${o} قيد المتابعة`:"لا جديد"}</small></span></button>`;
}
// ---------- الفرع: مدخل داخل نافذة الهدايا + شارة على كارت الهدايا ----------
export function unfBranchCard(){
 if(!X||X.mode!=="branch")return "";const n=qMine("rc"),p=qList("ap").length;
 return `<button class="uf-bx" data-uf="bopen" type="button"><span class="ic" data-noico>${UIC}</span><span class="tx"><b>يوني فورم</b><small>${n?"لديك زي معتمد بانتظار تأكيد الاستلام":p?"طلبك بانتظار اعتماد مشرف الفروع":"اطلب زي الموظفين وتابع طلباتك من هنا"}</small></span>${n?`<i>${n}</i>`:""}</button>`;
}
export function unfBranchBadge(){
 if(!X||X.mode!=="branch")return "";const n=qMine("rc");
 return n?`<span>📦 ${n} يوني فورم بانتظار الاستلام</span>`:"";
}
function paintList(){
 const L=rowsAll().sort((a,b)=>N(b.ts)-N(a.ts)),c=k=>L.filter(r=>r.st===k).length;
 openM(`<div class="gf-hero"><span class="ic uf-hic" data-noico>${UIC}</span><div><h3>يوني فورم</h3><p>اطلب زي الموظفين من هنا. يعتمد الطلب مشرف الفروع، وعندما يصلك الزي اضغط «تم الاستلام».</p></div></div>
 <div class="gf-stats"><div><b>${c("pend")}</b><small>⏳ بانتظار الاعتماد</small></div><div><b>${c("ok")}</b><small>📦 بانتظار استلامك</small></div><div><b>${c("rcv")+c("set")}</b><small>✅ استُلمت</small></div></div>
 <button class="gf-new" data-uf="new" type="button">➕ طلب يوني فورم جديد</button>
 <div style="margin-top:14px">${L.length?L.slice(0,60).map(card).join(""):'<div class="m" style="text-align:center;padding:20px;color:var(--mut)">لا توجد طلبات يوني فورم بعد</div>'}</div>
 <div class="gf-act"><button class="bt" data-uf="close" type="button">إغلاق</button></div>`,"list");
}
function card(r){
 const s=stOf(r),ap=r.ap||{};
 return `<div class="gfc ${s[3]}" data-uf="view" data-id="${E(r.id)}" role="button" tabindex="0">
 <span class="gfc-ic" data-noico>${UIC}</span>
 <div class="gfc-m"><b data-notr>${E(cut(itemsTxt(r),70))}</b><small><bdi dir="ltr">${E(r.no||"")}</bdi> · <bdi dir="ltr">${E(r.dt||"")}</bdi></small>${r.st==="no"&&ap.note?`<small class="gfc-rj">سبب الرفض: <span data-notr>${E(ap.note)}</span></small>`:""}${r.st==="cx"&&r.cx&&r.cx.why?`<small class="gfc-rj">سبب الإلغاء: <span data-notr>${E(r.cx.why)}</span></small>`:""}</div>
 <div class="gfc-e"><b>${N(r.pcs)}<small> قطعة</small></b><span class="gfc-st">${s[0]} ${s[1]}</span></div>
 ${apSrc(r)&&(r.st==="ok"||r.st==="rcv")?`<div class="uf-aps">📍 يُصرف من: <bdi data-notr>${E(apSrc(r))}</bdi></div>`:""}
 ${r.st==="ok"&&mineReq(r)?`<button class="gfc-ret" data-uf="rcv" data-id="${E(r.id)}" type="button">📦 تم الاستلام</button>`:""}</div>`;
}
// ---------- اللوحة: القسم الثالث في الهدايا ----------
function pick(){
 if(SECS.indexOf(SEC)<0)SEC="";
 if(!SECu&&(SEC===""||SEC==="log"))SEC=SECS.find(s=>s!=="log"&&qMine(s)>0)||SECS.find(s=>s!=="log"&&qList(s).length>0)||"log";
}
const av=r=>r.br==="WH"?`<span class="g5-av wh">🏭</span>`:`<span class="g5-av">${E(String(r.br||"").slice(0,3))}</span>`;
function qRow(r,s,i){
 const d=SD[s],mine=d.mine(r),id=E(r.id);
 const act=!mine?`<span class="g5-at">${d.at(r)}</span>`
  :`<div class="g5-act" data-uf="noop">${s==="ap"?`<button class="bt s g" data-uf="ok" data-id="${id}" type="button">✅ اعتماد</button><button class="bt s r" data-uf="no" data-id="${id}" type="button">رفض</button>`
  :s==="rc"?`<button class="bt s g" data-uf="rcv" data-id="${id}" type="button">📦 تم الاستلام</button>`
  :`<button class="bt s g" data-uf="setf" data-id="${id}" type="button">🧾 تسوية</button>`}</div>`;
 const age=ageOf(d.t0(r)||r.ts);
 const tags=(age>=3?`<span class="g5-tag r">⏰ منذ ${age} يوم</span>`:"")+apTag(r)+(mineReq(r)&&X.mode!=="branch"?'<span class="g5-tag me">👤 طلبك</span>':"");
 return `<div class="g5-row q" data-uf="view" data-id="${id}" style="--i:${Math.min(i,10)}">${av(r)}<div class="g5-mid"><b><bdi data-notr>${E(who(r))}</bdi></b><small><bdi dir="ltr" data-notr>${E(r.no||"")}</bdi> · <span data-notr>${E(cut(itemsTxt(r),80))}</span> · ${N(r.pcs)} قطعة · <bdi dir="ltr">${hm(r.ts)}</bdi></small>${tags?`<div class="g5-tags">${tags}</div>`:""}</div>${act}</div>`;
}
function queueHtml(){
 const d=SD[SEC],L=qList(SEC);
 return `<div class="g5-hint"><span>${d.hint()}</span></div>
 ${L.length?`<div class="g5-list">${L.map((r,i)=>qRow(r,SEC,i)).join("")}</div>`:`<div class="g5-empty"><span>👌</span>لا يوجد شيء هنا الآن</div>`}`;
}
const hitOf=r=>fltHit(F,{t:[r.no,who(r),r.brn,r.by&&r.by.n,r.note,itemsTxt(r),r.sa&&r.sa.ref,srcTxt(r.sa&&r.sa.src),apSrc(r),r.ap&&r.ap.n],d:r.ts,o:{st:r.st,br:r.br,src:srcKey(r)}});
const fltOpt=A=>{
 const brs=new Map(),srcs=new Map();
 A.forEach(r=>{if(!brs.has(r.br))brs.set(r.br,r.br==="WH"?"المستودع والإدارة":String(r.brn||brName(r.br)));const k=srcKey(r);if(k&&!srcs.has(k))srcs.set(k,srcTxt(r.sa.src))});
 return {ph:"ابحث بالرقم أو الاسم أو الكود أو مرجع السند",d:"تاريخ الطلب",sel:[
  {k:"st",l:"كل الحالات",v:Object.keys(STL).map(k=>[k,STL[k][1],1])},
  {k:"br",l:"كل الجهات الطالبة",v:[...brs].map(x=>[x[0],x[1],x[0]==="WH"?1:0])},
  {k:"src",l:"كل المخازن المسحوب منها",v:[...srcs].map(x=>[x[0],x[1],x[0]==="wh"?1:0])}]};
};
const logRow=(r,i)=>{const s=stOf(r);return `<div class="g5-row" data-uf="view" data-id="${E(r.id)}" style="--i:${Math.min(i,10)}">${av(r)}<div class="g5-mid"><b><bdi data-notr>${E(who(r))}</bdi></b><small><bdi dir="ltr" data-notr>${E(r.no||"")}</bdi> · <span data-notr>${E(cut(itemsTxt(r),80))}</span> · <bdi dir="ltr">${hm(r.ts)}</bdi></small></div>
 <div class="g5-end"><b>${N(r.pcs)}<small> قطعة</small></b><div class="g5-tags"><span class="g5-tag ${s[2]}">${s[0]} ${s[1]}</span>${r.st==="set"&&r.sa&&r.sa.src?`<span class="g5-tag">من: <bdi data-notr>${E(srcTxt(r.sa.src))}</bdi></span>`:""}</div></div></div>`};
function logHtml(){
 const A=rowsAll().sort((a,b)=>N(b.ts)-N(a.ts)),vis=A.filter(hitOf),opt=fltOpt(A);opt.n=vis.length;opt.tot=A.length;
 const done=vis.filter(r=>r.st==="set"),by=new Map();
 done.forEach(r=>{const k=srcTxt(r.sa&&r.sa.src)||"—";by.set(k,(by.get(k)||0)+N(r.pcs))});
 const sum=[...by].sort((a,b)=>b[1]-a[1]);
 return `${fltBar("unf",F,opt,()=>{SHOWN=40;if(X&&X.redraw)X.redraw()})}
 <div class="uf-tools"><div class="g5-sum"><span><b>${vis.length}</b>طلب</span><span><b>${fmt(vis.reduce((n,r)=>n+N(r.pcs),0))}</b>قطعة</span>${sum.length?`<span>المسحوب بعد التسوية:</span>${sum.slice(0,6).map(x=>`<span><b>${fmt(x[1])}</b><bdi data-notr>${E(x[0])}</bdi></span>`).join("")}`:""}</div>
 <div class="g5-exp"><button class="bt s" data-uf="csv" type="button" title="ملف إكسل">⬇️<span class="tx">إكسل</span></button><button class="bt s" data-uf="txt" type="button" title="ملف نصي TXT بالـ UPC والكمية (المعتمد فقط)">📄<span class="tx">TXT</span></button></div></div>
 ${vis.length?`<div class="g5-list">${vis.slice(0,SHOWN).map(logRow).join("")}</div>${vis.length>SHOWN?`<button type="button" class="g5-more" data-uf="more">عرض المزيد (${vis.length-SHOWN})</button>`:""}`:`<div class="g5-empty"><span>📋</span>${fltOn(F)?"لا توجد نتائج بهذه الفلاتر":"لا توجد طلبات يوني فورم بعد"}</div>`}`;
}
export function unfView(){
 if(!X)return "";
 pick();
 const tab=s=>{const n=s==="log"?0:qList(s).length,m=qMine(s);return `<button type="button" role="tab" aria-selected="${SEC===s}" class="${SEC===s?"on":""}${m?" mine":""}" data-uf="sec" data-id="${s}">${SD[s].ic} ${SD[s].t}${s==="log"?"":`<i class="${n?"":"z"}">${n}</i>`}</button>`};
 const out=`<div class="g5 uf">
 <div class="g5-top"><div class="g5-seg" role="tablist" aria-label="النوع">${giftSegs()}${unfSeg(true)}</div>${canNew()?`<button class="bt p g5-new" data-uf="new" type="button">＋ طلب يوني فورم</button>`:""}</div>
 <div class="g5-card"><div class="g5-tabs" role="tablist">${SECS.map(tab).join("")}</div>
 <div class="g5-body${SWAP?" swap":""}">${SEC==="log"?logHtml():queueHtml()}</div></div></div>`;
 SWAP=false;return out;
}
// ---------- النافذة ----------
function box(){let m=g("ufm");if(!m){m=document.createElement("div");m.id="ufm";m.className="gfm";m.addEventListener("click",e=>{if(e.target===m&&m.dataset.v!=="form"&&m.dataset.v!=="set")closeM()})}if(m!==document.body.lastElementChild)document.body.appendChild(m);/* فوق نافذة الهدايا دائماً */return m}
function openM(h,v){const m=box();m.innerHTML=`<div class="gfk">${h}</div>`;m.className="gfm on";m.dataset.v=v||""}
function closeM(){const m=g("ufm");if(m){m.className="gfm";m.innerHTML="";m.dataset.v=""}DRAFT=null}
const back=()=>{if(X&&X.mode==="branch")paintList();else closeM()};
// ---------- نموذج الطلب (الألوان والمقاسات من الكتالوج إن وُجد الكود فيه) ----------
const rowHtml=()=>{const n=++RN;return `<div class="uf-row" data-n="${n}"><input data-r="k" placeholder="الكود" dir="ltr" maxlength="40" autocomplete="off" aria-label="الكود"><input data-r="nm" placeholder="الصنف" maxlength="80" autocomplete="off" aria-label="الصنف"><input data-r="c" placeholder="اللون" maxlength="40" list="ufc${n}" autocomplete="off" aria-label="اللون"><input data-r="z" placeholder="المقاس" maxlength="20" list="ufz${n}" autocomplete="off" aria-label="المقاس"><input data-r="q" placeholder="العدد" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="العدد"><button type="button" data-uf="rmrow" title="حذف السطر" aria-label="حذف السطر">✕</button><datalist id="ufc${n}"></datalist><datalist id="ufz${n}"></datalist><small class="uf-w" hidden></small></div>`};
/* 📄 (v569) src = استنساخ طلب ملغي: النموذج يُفتح معبّأً بأصنافه، والطلب جديد برقم جديد */
const canCopy=r=>!!r&&r.st==="cx"&&canNew()&&(X.mode==="branch"?r.br===X.code:r.br==="WH");
let CPV=false;/* النموذج مفتوح من سند ملغي: بعد الإرسال يُقفل السند الملغي لتظهر القائمة وفيها الطلب الجديد */
function form(src){
 if(!src)CPV=false;DRAFT=null;const wh=X.mode!=="branch";
 openM(`<h3>طلب يوني فورم</h3><div class="uf-sub">${wh?`من <bdi data-notr>${E(meN())}</bdi>`:`من <bdi dir="ltr" data-notr>${E(X.brn||X.code)}</bdi>`} — يُرسل إلى مشرف الفروع ليعتمده</div>
 <label>الأصناف (الكود، الصنف، اللون، المقاس، العدد)</label><div class="uf-rows" id="ufrows">${rowHtml()}</div>
 <button class="bt s" data-uf="addrow" type="button" style="margin-top:8px;width:auto">➕ صنف</button>
 <label>ملاحظة</label><textarea id="ufnote" rows="2" maxlength="300" placeholder="اختياري: لمن الزي أو أي توضيح"></textarea>
 <div class="gf-act"><button class="bt p" data-uf="save" type="button">✅ إرسال الطلب</button><button class="bt" data-uf="${wh?"close":"bopen"}" type="button">رجوع</button></div>`,"form");
 if(src&&Array.isArray(src.rows)&&src.rows.length){const bx=g("ufrows");bx.innerHTML=src.rows.slice(0,60).map(()=>rowHtml()).join("");
  [...bx.querySelectorAll(".uf-row")].forEach((el,i)=>{const x=src.rows[i]||{},set=(k,v)=>{const e=el.querySelector(`[data-r="${k}"]`);if(e)e.value=v==null?"":String(v)};set("k",x.k);set("nm",x.nm);set("c",x.c);set("z",x.z);set("q",x.q)});
  g("ufnote").value=[("نسخة من الطلب الملغي "+src.no),String(src.note||"").replace(/^نسخة من (?:السند|الطلب|الأمر) الملغي \S+(?: · )?/,"")].filter(Boolean).join(" · ").slice(0,300);
  const h=document.querySelector("#ufm .uf-sub");if(h)h.insertAdjacentHTML("afterend",`<div class="uf-sub"><span>نسخة من الطلب الملغي</span> <bdi dir="ltr" data-notr>${E(src.no)}</bdi> — <span>طلب جديد برقم جديد</span></div>`)}
 try{const p=catLoad(X.db);if(p&&p.catch)p.catch(()=>{})}catch(e){}
}
const fillDl=(id,L)=>{const d=g(id);if(d)d.innerHTML=(L||[]).slice(0,200).map(v=>`<option value="${E(v)}"></option>`).join("")};
// كود مكتوب: نملأ اسم الصنف والألوان والمقاسات من الكتالوج، وننبّه (بلا منع) لو الكود أو اللون أو المقاس غير معروف
function rowSync(row,f){
 const v=k=>{const el=row.querySelector(`[data-r="${k}"]`);return el?el.value.trim():""},n=row.dataset.n,w=row.querySelector(".uf-w");
 const set=(k,x)=>{const el=row.querySelector(`[data-r="${k}"]`);if(el)el.value=x};
 const code=v("k");let warn="";
 if(!code||!catNow()){fillDl("ufc"+n,[]);fillDl("ufz"+n,[]);if(w)w.hidden=true;return}
 const cols=catColors(code);
 if(!cols){fillDl("ufc"+n,[]);fillDl("ufz"+n,[]);warn="هذا الكود غير موجود في كتالوج الأصناف. تأكد منه، ويمكنك إرسال الطلب كما هو."}
 else{
  if(f==="k"){const o=catCode(code);if(o&&o.c&&o.c!==code)set("k",String(o.c).slice(0,40));/* كتابة الكود كما في النظام */const nm=catName(code);if(nm)set("nm",String(nm).slice(0,80));if(cols.length===1&&!v("c"))set("c",cols[0])}
  fillDl("ufc"+n,cols);
  const c=v("c"),ck=c?catColorKey(code,c):null;if(c&&ck&&ck!==c)set("c",ck);
  const zs=catSizes(code,ck||c)||[];fillDl("ufz"+n,zs);
  if(f!=="z"&&zs.length===1&&!v("z")&&(ck||cols.length===1))set("z",zs[0]);
  const z=v("z");
  if(c&&!ck)warn="هذا اللون غير موجود لهذا الكود في الكتالوج.";
  else if(z&&zs.length&&zs.map(lc).indexOf(lc(z))<0)warn="هذا المقاس غير موجود لهذا الكود واللون في الكتالوج.";
 }
 if(w){w.textContent=warn;w.hidden=!warn}
}
async function save(){
 const rows=[...document.querySelectorAll("#ufrows .uf-row")].map(el=>{const v=k=>el.querySelector(`[data-r="${k}"]`).value.trim();return {k:v("k").slice(0,40),nm:v("nm").slice(0,80),c:v("c").slice(0,40),z:v("z").slice(0,20),q:Math.min(99999,Math.round(N(toEn(v("q")))))}});
 const half=rows.find(x=>(x.k&&!(x.q>0))||(!x.k&&(x.q>0||x.nm||x.c||x.z)));
 if(half){X.toast(half.k?"اكتب العدد لكل صنف":"اكتب الكود لكل صنف","er");return}
 const good=rows.filter(x=>x.k&&x.q>0).map(x=>{const o={k:x.k,q:x.q};if(x.nm)o.nm=x.nm;if(x.c)o.c=x.c;if(x.z)o.z=x.z;return o});
 if(!good.length){X.toast("اكتب صنفاً واحداً على الأقل (الكود والعدد)","er");return}
 if(good.length>60){X.toast("الأصناف كثيرة جداً (أكثر من 60)","er");return}
 const note=g("ufnote").value.trim().slice(0,300),wh=X.mode!=="branch",ts=Date.now(),dd=new Date(ts),p=n=>String(n).padStart(2,"0"),br=wh?"WH":X.code;
 const btn=document.querySelector('[data-uf="save"]');if(btn){btn.disabled=true;btn.textContent="⏳ جارٍ الإرسال..."}
 if(!DRAFT)DRAFT=doc(collection(X.db,"unf")).id;
 const id=DRAFT,d={br,brn:wh?"المستودع":String(X.brn||br).slice(0,40),no:`U-${br}-${p(dd.getMonth()+1)}${p(dd.getDate())}-${p(dd.getHours())}${p(dd.getMinutes())}`,ts,dt:today(),rows:good,pcs:good.reduce((s,x)=>s+x.q,0),by:{e:X.me.e,n:(wh?meN():String(X.brn||X.code).slice(0,60))||X.me.e},st:"pend"};
 if(note)d.note=note;
 const done=()=>{if(CPV){CPV=false;try{dcvShut("u");if(X.mode==="branch")gfHide(false)}catch(e){}}DRAFT=null;if(X.ping)X.ping([id]);ALL.set(id,Object.assign({id},d));X.toast("أُرسل الطلب ✅ وهو بانتظار اعتماد مشرف الفروع");if(wh){closeM();SEC="ap";SECu=true;if(X.redraw)X.redraw()}else paintList();if(X.mode==="branch")giftsRefresh()};
 try{await withTimeout(setDoc(doc(X.db,"unf",id),d),20000);done()}
 catch(e){
  try{const s=await withTimeout(getDoc(doc(X.db,"unf",id)),8000);if(s.exists()){done();return}}catch(x){}
  if(btn){btn.disabled=false;btn.textContent="✅ إرسال الطلب"}const w=await failReason(e);X.toast(w==="denied"?"غير مسموح. ربما القواعد (Rules) لم تُحدَّث بعد":FAIL_MSG[w],"er")}
}
// ---------- اختيار المخزن (الاعتماد والتسوية) ----------
const srcVal=s=>!s?"":s.t==="wh"?"wh":s.t==="br"?"br:"+s.c:"ot";
function srcSel(lbl,cur){
 const brs=(X.branches||[]).map(b=>String(b)).filter(b=>/^\d{3}/.test(b)),v=srcVal(cur),o=(k,t,nt)=>`<option value="${E(k)}"${k===v?" selected":""}${nt?" data-notr":""}>${E(t)}</option>`;
 return `<label>${lbl} *</label><select id="ufsrc"><option value="">اختر المخزن</option>${o("wh","المستودع")}${brs.map(b=>o("br:"+b.slice(0,3),b,1)).join("")}${o("ot","جهة أخرى (اكتب الاسم)")}</select>
 <div id="ufotb"${v==="ot"?"":" hidden"}><label>اسم الجهة أو الشخص *</label><input id="ufot" maxlength="60" autocomplete="off" value="${v==="ot"?E(cur.n||""):""}"></div>`;
}
function srcRead(miss){
 const sv=g("ufsrc").value;
 if(sv==="wh")return {t:"wh",n:"المستودع"};
 if(sv.indexOf("br:")===0){const c=sv.slice(3),nm=(X.branches||[]).map(String).find(b=>b.slice(0,3)===c)||c;return {t:"br",c,n:nm.slice(0,60)}}
 if(sv==="ot"){const n=g("ufot").value.trim().slice(0,60);if(!n){X.toast("اكتب اسم الجهة أو الشخص","er");g("ufot").focus();return null}return {t:"ot",n}}
 X.toast(miss,"er");g("ufsrc").focus();return null;
}
// ---------- الاعتماد / الرفض / الاستلام ----------
const stamp=()=>({e:X.me.e,n:meN()||X.me.e,at:Date.now()});
async function put(id,u,okMsg){
 try{await withTimeout(updateDoc(doc(X.db,"unf",id),u),15000);const r=ALL.get(id);if(r)ALL.set(id,Object.assign({},r,u));if(X.ping)X.ping([id]);X.toast(okMsg);return true}
 catch(e){const w=await failReason(e);X.toast(w==="denied"?"غير مسموح (ربما تغيّرت حالة الطلب، أو القواعد لم تُحدَّث بعد)":FAIL_MSG[w],"er");return false}
}
async function decide(id,ok){
 const r=ALL.get(id);if(!r||r.st!=="pend"||!X.approver)return;
 const ap=stamp();
 if(!ok){const note=(prompt(`سبب رفض طلب ${r.no}؟`)||"").trim().slice(0,300);if(!note){X.toast("يجب كتابة سبب الرفض");return}ap.note=note}
 else return void apForm(id);
 if(await put(id,{st:ok?"ok":"no",ap},ok?"اعتُمد ✅ وأُبلغ صاحب الطلب":"رُفض الطلب وأُبلغ صاحبه"))after(id);
}
// (v529) المشرف يحدد عند الاعتماد من أين يُصرف الزي، فيعرفه صاحب الطلب ومن يجهّزه، ويتملّى عند التسوية
function apForm(id){
 const r=ALL.get(id);if(!r||r.st!=="pend"||!X.approver)return;
 openM(`<h3>✅ اعتماد يوني فورم <bdi dir="ltr">${E(r.no)}</bdi></h3><div class="uf-sub"><bdi data-notr>${E(who(r))}</bdi> · ${N(r.pcs)} قطعة · <span data-notr>${E(cut(itemsTxt(r),160))}</span></div>
 ${srcSel("من أين يُصرف الزي؟",r.br!=="WH"?null:{t:"wh"})}
 <div class="uf-sub" style="margin-top:8px">يظهر لصاحب الطلب، ويُملأ تلقائياً للمحاسب عند التسوية (ويستطيع تغييره إن اختلف).</div>
 <div class="gf-act"><button class="bt p" data-uf="apsave" data-id="${E(id)}" type="button">✅ اعتماد</button><button class="bt" data-uf="close" type="button">رجوع</button></div>`,"set");
}
async function apSave(id){
 const r=ALL.get(id);if(!r||r.st!=="pend"||!X.approver)return;
 const src=srcRead("اختر من أين يُصرف الزي");if(!src)return;
 const btn=document.querySelector('[data-uf="apsave"]');if(btn)btn.disabled=true;
 const ap=Object.assign(stamp(),{src});
 if(await put(id,{st:"ok",ap},"اعتُمد ✅ وأُبلغ صاحب الطلب")){closeM();after(id)}else if(btn)btn.disabled=false;
}
async function receive(id){
 const r=ALL.get(id);if(!r||r.st!=="ok"||!mineReq(r))return;
 if(!confirm(`تأكيد استلام يوني فورم ${r.no} (${N(r.pcs)} قطعة)؟\nسيصل إشعار إلى المحاسبين لتسويته.`))return;
 if(await put(id,{st:"rcv",rc:stamp()},"تم تأكيد الاستلام ✅ وأُبلغ المحاسبون"))after(id);
}
function after(id){const m=g("ufm");if(X.mode==="branch"){giftsRefresh();if(m&&m.dataset.v==="list")paintList()}else if(X.redraw)X.redraw();liveView()}
// ---------- التسوية: المخزن الذي خُصم منه الزي + مرجع السند ----------
function setForm(id){
 const r=ALL.get(id);if(!r||r.st!=="rcv"||!X.settler)return;
 const pre=r.sa&&r.sa.src||r.ap&&r.ap.src||null;
 openM(`<h3>🧾 تسوية يوني فورم <bdi dir="ltr">${E(r.no)}</bdi></h3><div class="uf-sub"><bdi data-notr>${E(who(r))}</bdi> · ${N(r.pcs)} قطعة · <span data-notr>${E(cut(itemsTxt(r),160))}</span></div>
 ${srcSel("المخزن الذي خُصم منه الزي",pre)}${r.ap&&r.ap.src?`<div class="uf-sub" style="margin-top:6px">حدده مشرف الفروع عند الاعتماد: <bdi data-notr>${E(srcTxt(r.ap.src))}</bdi></div>`:""}
 <label>مرجع السند في النظام *</label><input id="ufref" maxlength="60" dir="ltr" autocomplete="off" placeholder="رقم السند في النظام">
 <div class="gf-act"><button class="bt p" data-uf="setsave" data-id="${E(id)}" type="button">✔ تمت التسوية</button><button class="bt" data-uf="view" data-id="${E(id)}" type="button">رجوع</button></div>`,"set");
}
async function setSave(id){
 const r=ALL.get(id);if(!r||r.st!=="rcv")return;
 const ref=g("ufref").value.trim().slice(0,60);
 const src=srcRead("اختر المخزن الذي خُصم منه الزي");if(!src)return;
 if(!ref){X.toast("اكتب رقم أو مرجع السند في النظام","er");g("ufref").focus();return}
 const dup=rowsAll().find(x=>x.id!==id&&x.sa&&lc(String(x.sa.ref||"").trim())===lc(ref));
 if(dup&&!confirm(`⚠️ المرجع ${ref} مستخدم من قبل في طلب ${dup.no}.\n\nهل أنت متأكد أنه المرجع نفسه؟`))return;
 const btn=document.querySelector('[data-uf="setsave"]');if(btn)btn.disabled=true;
 const sa=Object.assign(stamp(),{ref,src});
 if(await put(id,{st:"set",sa,sm:ymOf(r.ts)},"🧾 تمت التسوية")){closeM();if(X.redraw)X.redraw();liveView()}else if(btn)btn.disabled=false;
}
// ---------- 🧾 (v523) سند الطلب: شاشة السند الموحّدة (docv.js) برقمه من القاعدة UNF/… وسجل السند على الجنب ----------
//   الأزرار نفسها (data-uf) فتعمل بنفس الكود والقواعد. لا حذف: «إلغاء الطلب» بسبب مكتوب، والطلب يبقى محفوظاً برقمه.
let DVX=null;
// عند الفرع نافذة الهدايا (#gfm) تحت قائمة اليوني فورم وفوق السند: تُخفى والسند مفتوح وترجع عند إغلاقه
const gfHide=on=>{const m=g("gfm");if(m)m.style.display=on?"none":""};
function dvBar(r){const st=r.st||"pend",i=E(r.id),b=(a,t,c)=>`<button type="button" class="dcv-b ${c||""}" data-uf="${a}" data-id="${i}">${t}</button>`;
 return (X.approver&&st==="pend"?b("ok","✅ اعتماد","p")+b("no","❌ رفض","d"):"")+(st==="ok"&&mineReq(r)?b("rcv","📦 تم الاستلام","p"):"")+(X.settler&&st==="rcv"?b("setf","🧾 تسوية","p"):"")+(X.mode!=="branch"&&txOk(r)?b("txt","📄 ملف نصي TXT"):"")+(canCx(r)?b("del","✕ إلغاء الطلب","d"):"")+(canCopy(r)?b("copy","📄 استنساخ الطلب","p"):"")}
function dvCtx(){if(DVX&&DVX.x===X)return DVX;const br=X.mode==="branch";
 return DVX={x:X,type:"u",role:br?"br":"wh",logo:"./icon-192.png",list:()=>rowsAll(),same:()=>rowsAll().sort((a,b)=>N(b.ts)-N(a.ts)),
  model:r=>{const M=unfModel(r,{brName});M.bar=dvBar(r);return M},sig:r=>unfModel(r,{}).sig,
  log:br?null:async id=>{const c=X.db&&X.db.c;if(!c||!c.rpc)return null;const q=await withTimeout(c.rpc("doc_log",{p_c:"unf",p_id:id}),15000);return q&&!q.error&&Array.isArray(q.data)?q.data:null},
  onClose:()=>{gfHide(false);if(X&&X.mode==="branch")paintList()}}}
function view(id){const r=ALL.get(id);if(!r)return;closeM();if(X.mode==="branch")gfHide(true);dcvOpen(id,dvCtx())}
// السند المفتوح يتحدّث لايف (اعتماد، استلام، تسوية، إلغاء) بلا قفله وفتحه
function liveView(){if(X&&dcvIsOpen("u"))dcvRefresh()}
async function del(id){
 const r=ALL.get(id);if(!r||!canCx(r))return;
 const why=String(prompt(`إلغاء طلب يوني فورم ${r.no}\n\nالطلب لا يُحذف: يبقى محفوظاً برقمه بحالة «ملغي» ولا يمكن التراجع.\nاكتب سبب الإلغاء:`)||"").trim().slice(0,200);
 if(why.length<3){if(why)X.toast("اكتب سبب الإلغاء (3 أحرف على الأقل)");return}
 if(await put(id,{st:"cx",cx:{e:X.me.e,n:meN()||X.me.e,at:Date.now(),why,fr:r.st}},"🚫 أُلغي الطلب وبقي محفوظاً برقمه"))after(id);
}
// ---------- إكسل: سطر لكل صنف، ومعه المخزن المسحوب منه ----------
// 📄 (v535) ملف نصي UPC,الكمية (cat.js catTxt): سند واحد أو القائمة بفلاترها، المعتمد فقط
const txOk=r=>r.st==="ok"||r.st==="rcv"||r.st==="set";
const txRows=r=>(Array.isArray(r.rows)?r.rows:[]).map(x=>({k:x.k,c:x.c,z:x.z,q:N(x.q)}));
function txt(id){if(id){const r=ALL.get(id);return r&&txOk(r)?catTxt(X.db,txRows(r),r.no||"uniform",X.toast):null}
 return catTxt(X.db,[].concat.apply([],rowsAll().filter(hitOf).filter(txOk).map(txRows)),"tasooma-uniform-"+today(),X.toast)}
function csv(){
 const A=rowsAll().sort((a,b)=>N(b.ts)-N(a.ts)).filter(hitOf),q=v=>{const s=String(v==null?"":v);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s},dt=t=>t?new Date(N(t)).toLocaleString("en-GB"):"";
 const head=["التاريخ","الوقت","الجهة الطالبة","صاحب الطلب","الرقم","الكود","الصنف","اللون","المقاس","العدد","الحالة","اعتمده/رفضه","وقت الاعتماد","يُصرف من (عند الاعتماد)","سبب الرفض","استلمه","وقت الاستلام","المخزن المسحوب منه","مرجع السند في النظام","سوّاه","وقت التسوية","ملاحظة"];
 const lines=[];
 A.forEach(r=>(Array.isArray(r.rows)?r.rows:[]).forEach(x=>lines.push([r.dt,new Date(N(r.ts)).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}),r.brn||brName(r.br),r.by&&r.by.n,r.no,x.k,x.nm,x.c,x.z,N(x.q),stOf(r)[1],r.ap&&r.ap.n,dt(r.ap&&r.ap.at),apSrc(r),r.st==="no"&&r.ap?r.ap.note:"",r.rc&&r.rc.n,dt(r.rc&&r.rc.at),srcTxt(r.sa&&r.sa.src),r.sa?r.sa.ref:"",r.sa?r.sa.n:"",dt(r.sa&&r.sa.at),r.note].map(q).join(","))));
 if(!lines.length){X.toast("لا توجد طلبات للتصدير");return}
 const blob=new Blob(["﻿"+[head.join(","),...lines].join("\r\n")],{type:"text/csv;charset=utf-8"});
 const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=`tasooma-uniform-${today()}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
}
// ---------- الأحداث ----------
// أي ضغطة على «الهدايا/العينات» تخرج من قسم اليوني فورم قبل أن يعيد ملف الهدايا الرسم
function capture(e){if(!X||!SEL)return;const t=e.target&&e.target.closest&&e.target.closest('[data-gf="kind"]');if(t){SEL=false;SWAP=true}}
function click(e){
 const t=e.target&&e.target.closest&&e.target.closest("[data-uf]");if(!t||!X)return;const a=t.dataset.uf,id=t.dataset.id;
 if(a==="noop")return;
 if(a==="seg"){if(!SEL){SEL=true;SWAP=true}if(X.redraw)X.redraw();return}
 if(a==="sec"){if(!SD[id])return;if(SEC!==id){SEC=id;SHOWN=40;SWAP=true}SECu=true;if(X.redraw)X.redraw();return}
 if(a==="more"){SHOWN+=60;if(X.redraw)X.redraw();return}
 if(a==="bopen"){dcvShut("u");gfHide(false);return void paintList()}
 if(a==="close")return void closeM();
 if(a==="new"){if(canNew())form();return}
 if(a==="copy"){const r=ALL.get(id);if(canCopy(r)){CPV=true;form(r)}return}
 if(a==="addrow"){const w=g("ufrows");if(w&&w.children.length<60)w.insertAdjacentHTML("beforeend",rowHtml());return}
 if(a==="rmrow"){const w=g("ufrows"),row=t.closest(".uf-row");if(w&&row&&w.children.length>1)row.remove();return}
 if(a==="save")return void save();
 if(a==="ok"||a==="no")return void decide(id,a==="ok");
 if(a==="rcv")return void receive(id);
 if(a==="setf")return void setForm(id);
 if(a==="setsave")return void setSave(id);
 if(a==="apsave")return void apSave(id);
 if(a==="view")return void view(id);
 if(a==="del")return void del(id);
 if(a==="csv")return void csv();
 if(a==="txt")return void txt(id);
}
function change(e){
 const t=e.target;if(!X||!t)return;
 if(t.id==="ufsrc"){const b=g("ufotb");if(b){b.hidden=t.value!=="ot";if(t.value==="ot"){const i=g("ufot");if(i)i.focus()}}return}
 const row=t.closest&&t.closest(".uf-row");if(row&&t.dataset&&t.dataset.r)rowSync(row,t.dataset.r);
}
function input(e){
 const t=e.target;if(!X||!t||!t.dataset||!t.dataset.r)return;const row=t.closest&&t.closest(".uf-row");if(!row)return;
 if(t.dataset.r==="q"){const v=toEn(t.value).replace(/[^\d]/g,"");if(v!==t.value)t.value=v;return}
 if(t.dataset.r==="c")rowSync(row,"c");
}
// 🗂 أقسام القائمة الجانبية (تُضاف تحت «الهدايا»)
export const unfOpen=()=>{if(!X)return;if(X.mode==="branch")paintList();else{SEL=true;SWAP=true}};
