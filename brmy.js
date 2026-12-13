// 🧺 (v470، 13 ديسمبر 2026، طلب محمد: «مديول دايم عند الفروع وهو تحليل المخزون لكن بقدر حجم الفرع بتاعه فقط… ملخص جميل تفاعلي كل يوم
//   بالاكواد الي اتباعت وافضلهم والبضاعه الراكده» + «يشوف مبيعات كل فرع لحاله بالريال بس» + «ذيب يكون في محرك البحث من فوق… ويفهم الاسئله»)
// قسم «مخزوني» في صفحة الفرع (index.html، يظهر لما يصل ملف الفرع). المصدر stkpub/s{كود الفرع} وحده (القواعد لا تعطي الفرع غيره)،
// يكتبه السيرفر من برنامج الربط كل ساعة. الحساب والأسئلة في brmycore.js. المستودع مستويات بلا أرقام. كلاسات bmy-، أزرار data-bmy.
import {doc,getDoc} from "./fb.js";
import * as M from "./brmycore.js";
const g=id=>document.getElementById(id);
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const F=n=>Math.round(+n||0).toLocaleString("en-US"),Q=n=>M.pcs(n);
let X=null,U=null,AT=0,P="m",TAB="sum",ANS=null,CODE="",TM=0,BUSY=false,LAST="";
const WL=[["غير متوفر في المستودع","n"],["قليل في المستودع","l"],["متوفر في المستودع","y"]];
const SUG=["أكثر الأكواد مبيعاً هذا الأسبوع","أقل الأكواد مبيعاً","مبيعات اليوم","الأكثر مبيعاً بالريال هذا الشهر","الراكد عندي","ما الذي نفد؟"];
export function initBrMy(ctx){stopBrMy();X=ctx;css();document.addEventListener("click",onClick);document.addEventListener("keydown",onKey);pull();TM=setInterval(()=>{if(X&&!document.hidden)pull()},10*60000)}
export function stopBrMy(){if(TM)clearInterval(TM);TM=0;document.removeEventListener("click",onClick);document.removeEventListener("keydown",onKey);const h=g("bmy");if(h)h.remove();X=null;U=null;AT=0;ANS=null;CODE="";LAST="";TAB="sum";P="m"}
async function pull(){
 if(!X||BUSY)return;BUSY=true;const c=X;
 try{const s=await getDoc(doc(c.db,"stkpub","s"+c.code));if(X!==c)return;const d=s.exists()?s.data():null;
  if(!d){if(U){U=null;draw()}return}
  if(+d.at===AT&&U)return;AT=+d.at||0;U=M.unpack(d);draw();
 }catch(e){}finally{BUSY=false}
}
function mount(){
 let h=g("bmy");
 if(!U){if(h){h.remove();if(X&&X.nav)X.nav()}return null}
 if(!h){h=document.createElement("div");h.id="bmy";h.className="bmy";h.setAttribute("data-noico","");const w=document.querySelector(".w"),a=g("brce")||g("btgt")||g("hist");if(w)w.insertBefore(h,a?a.nextSibling:null);if(X&&X.nav)X.nav()}
 return h;
}
const pIx=()=>M.PER.findIndex(x=>x[0]===P);
const tm=t=>{try{return new Date(t).toLocaleTimeString("ar-SA-u-nu-latn",{hour:"numeric",minute:"2-digit"})}catch(e){return ""}};
function draw(){
 const h=mount();if(!h)return;
 const html=head()+ansCard()+codeCard()+body();if(html===LAST)return;LAST=html;
 const q=g("bmyq"),v=q?q.value:"",foc=document.activeElement===q;h.innerHTML=html;const q2=g("bmyq");if(q2){q2.value=v;if(foc)q2.focus()}
}
// ———— رأس الصفحة: ذيب في محرك البحث ————
function head(){
 const img=!ANS?"02-idle":ANS.k==="none"||ANS.k==="nf"?"06-confused":"05-found";
 return `<div class="bmy-top"><div class="bmy-th"><img src="./theeb/theeb-${img}.webp" alt="" width="56" height="56"></div>
 <div class="bmy-qw"><b>اسأل ذيب عن مبيعاتكم ومخزونكم</b><div class="bmy-q"><input id="bmyq" type="search" autocomplete="off" enterkeyhint="search" placeholder="مثلاً: أكثر الأكواد مبيعاً، مبيعات 41006، الراكد عندي"><button type="button" data-bmy="ask">اسأل</button></div>
 <div class="bmy-sg">${SUG.map(s=>`<button type="button" data-bmy="sg" data-q="${E(s)}">${E(s)}</button>`).join("")}</div></div></div>
 <p class="bmy-up">🔒 بيانات فرعكم فقط · آخر تحديث ${E(tm(AT))}${U&&!U.amt?" · المبالغ بالريال لم تصل بعد":""}</p>`;
}
const pill=(p,on)=>`<button type="button" class="${on?"on":""}" data-bmy="per" data-p="${p[0]}">${p[1]}</button>`;
function codeRow(x,i,extra){
 const cv=M.cover(x);
 return `<tr><td><button type="button" class="bmy-c" data-bmy="code" data-c="${E(x.c)}">${E(x.c)}</button><small data-notr>${E(x.nm)}</small></td><td>${F(x.q[i])}</td><td>${F(x.a[i])}</td><td>${F(Math.max(0,x.on))}${cv>=0&&x.on>0?`<small class="bmy-cv ${cv<7?"r":cv<21?"w":"g"}">يكفي ${cv>99?"+99":cv} يوماً</small>`:""}</td>${extra||""}</tr>`;
}
const thC=i=>`<thead><tr><th>الكود</th><th>قطع · ${M.PER[i][1]}</th><th>ريال</th><th>رصيدكم</th></tr></thead>`;
function outRows(L,n){
 return `<table class="bmy-t"><thead><tr><th>الكود</th><th>اللون والمقاس</th><th>بيع 30 يوماً</th><th>المستودع</th><th></th></tr></thead><tbody>`+
  L.slice(0,n).map(r=>`<tr><td><button type="button" class="bmy-c" data-bmy="code" data-c="${E(r.c)}">${E(r.c)}</button><small data-notr>${E(r.nm)}</small></td><td data-notr>${E(r.cl||"—")} · ${E(r.z||"—")}</td><td>${F(r.q[3])}</td><td><span class="bmy-wl ${WL[r.wl][1]}">${WL[r.wl][0]}</span></td><td>${r.wl?`<button type="button" class="bmy-add" data-bmy="add" data-c="${E(r.c)}" data-cl="${E(r.cl)}" data-z="${E(r.z)}">＋ للطلب</button>`:""}</td></tr>`).join("")+`</tbody></table>`;
}
const ago=d=>d<0?"لا بيع منذ أكثر من 120 يوماً":"آخر بيع قبل "+d+" يوماً";
function staleRows(L,n,slow){
 return `<table class="bmy-t"><thead><tr><th>الكود</th><th>اللون</th><th>رصيدكم</th><th>${slow?"يكفي":"آخر بيع"}</th></tr></thead><tbody>`+
  L.slice(0,n).map(r=>`<tr><td><button type="button" class="bmy-c" data-bmy="code" data-c="${E(r.c)}">${E(r.c)}</button><small data-notr>${E(r.nm)}</small></td><td data-notr>${E(r.cl||"—")}</td><td>${F(r.on)}</td><td>${slow?`${F(r.cov)} يوماً`:ago(r.ls)}</td></tr>`).join("")+`</tbody></table>`;
}
// ———— جواب ذيب ————
function ansCard(){
 if(!ANS)return "";const A=ANS,i=M.PER.findIndex(x=>x[0]===A.p);let t="";
 if(A.k==="rank"||A.k==="item"||A.k==="stock"||A.k==="soon")t=`<table class="bmy-t">${thC(i)}<tbody>${A.L.slice(0,30).map(x=>codeRow(x,i)).join("")}</tbody></table>`+(A.L.length>30?`<p class="bmy-more">وغيرها: ${M.cds(A.L.length-30)}</p>`:"");
 if(A.k==="item"&&A.L.length===1){const x=A.L[0];t=`<div class="bmy-pg">${M.PER.map((p,j)=>`<div><small>${p[1]}</small><b>${Q(x.q[j])}</b><span>${F(x.a[j])} ريال</span></div>`).join("")}</div>`+t}
 if(A.k==="out")t=outRows(A.L,30);
 if(A.k==="stale")t=staleRows(A.L,30)+(A.B&&A.B.length?`<h4 class="bmy-h4">بطيء الحركة (رصيده يكفي أكثر من 6 أشهر)</h4>`+staleRows(A.B,15,true):"");
 if(A.k==="total")t=`<div class="bmy-pg">${M.PER.map((p,j)=>`<div class="${j===i?"on":""}"><small>${p[1]}</small><b>${F(A.tot.a[j])} ريال</b><span>${Q(A.tot.q[j])}</span></div>`).join("")}</div>`;
 if(A.k==="none")return `<section class="bmy-ans"><div class="bmy-ah"><b>لم أفهم السؤال</b><button type="button" class="bmy-x" data-bmy="clr" aria-label="إغلاق">✕</button></div><p>جرّب سؤالاً من الأسئلة الجاهزة، أو اكتب الكود أو اسم الصنف.</p></section>`;
 return `<section class="bmy-ans"><div class="bmy-ah"><b>${E(A.t)}</b><button type="button" class="bmy-x" data-bmy="clr" aria-label="إغلاق">✕</button></div><p class="bmy-s">${E(A.s)}</p>${t}</section>`;
}
// ———— بطاقة كود: الألوان × المقاسات ————
function codeCard(){
 if(!CODE||!U)return "";const rows=U.rows.filter(r=>r.c===CODE);if(!rows.length)return "";
 const G=M.byCode({rows})[0],cls=[...new Set(rows.map(r=>r.cl))],zs=[...new Set(rows.map(r=>r.z))].sort((a,b)=>(parseFloat(a)||0)-(parseFloat(b)||0)||String(a).localeCompare(b));
 const cell=(cl,z)=>{const r=rows.find(x=>x.cl===cl&&x.z===z);if(!r)return "<td>·</td>";return `<td class="${r.on<=0?"z":""}"><b>${F(r.on)}</b><i class="bmy-dot ${WL[r.wl][1]}" title="${WL[r.wl][0]}"></i></td>`};
 return `<section class="bmy-ans bmy-cd"><div class="bmy-ah"><b><span data-notr>${E(G.c)} · ${E(G.nm)}</span></b><button type="button" class="bmy-x" data-bmy="cx" aria-label="إغلاق">✕</button></div>
 <div class="bmy-pg">${M.PER.map((p,j)=>`<div><small>${p[1]}</small><b>${Q(G.q[j])}</b><span>${F(G.a[j])} ريال</span></div>`).join("")}</div>
 <div class="bmy-mx"><table><thead><tr><th>اللون \\ المقاس</th>${zs.map(z=>`<th data-notr>${E(z||"—")}</th>`).join("")}</tr></thead><tbody>${cls.map(cl=>`<tr><th data-notr>${E(cl||"—")}</th>${zs.map(z=>cell(cl,z)).join("")}</tr>`).join("")}</tbody></table></div>
 <p class="bmy-lg">الرقم = رصيدكم · <i class="bmy-dot y"></i> متوفر في المستودع · <i class="bmy-dot l"></i> قليل · <i class="bmy-dot n"></i> غير متوفر</p></section>`;
}
// ———— الصفحة ————
const TABS=[["sum","الملخّص"],["top","الأكثر مبيعاً"],["out","نفد ويُطلب"],["stale","الراكد"]];
function body(){
 const i=pIx(),T=M.totals(U),out=M.outList(U),st=M.staleList(U),top=M.rank(U,P,"q",1,TAB==="top"?40:6);
 let h=`<div class="bmy-per">${M.PER.map(p=>pill(p,p[0]===P)).join("")}</div>
 <section class="bmy-hero"><div class="bmy-k big"><small>مبيعاتكم ${M.PER[i][1]}</small><b>${F(T.a[i])} <em>ريال</em></b><span>${Q(T.q[i])}</span></div>
 <div class="bmy-k"><small>رصيدكم الآن</small><b>${F(T.on)}</b><span>قطعة في ${M.cds(T.codes)}</span></div>
 <div class="bmy-k r"><small>نفد ويُطلب</small><b>${F(out.length)}</b><span>مقاساً</span></div>
 <div class="bmy-k w"><small>راكد</small><b>${F(st.reduce((t,x)=>t+x.on,0))}</b><span>قطعة في ${F(st.length)} صنفاً (كود ولون)</span></div></section>
 <div class="bmy-tabs">${TABS.map(t=>`<button type="button" class="${t[0]===TAB?"on":""}" data-bmy="tab" data-t="${t[0]}">${t[1]}</button>`).join("")}</div>`;
 if(TAB==="sum"){
  const o=out.find(r=>r.wl>0),s=st[0],t=top[0],soon=M.soonList(U)[0];const todo=[];
  if(o)todo.push(`📦 اطلبوا <b data-notr>${E(o.nm)}</b> (${E(o.c)} · <span data-notr>${E(o.cl)} ${E(o.z)}</span>): نفد عندكم وبيع منه ${Q(o.q[3])} آخر 30 يوماً، وهو ${o.wl===2?"متوفر":"قليل"} في المستودع.`);
  if(soon)todo.push(`⏳ <b data-notr>${E(soon.nm)}</b> (${E(soon.c)}) سينفد خلال ${soon.cov<=1?"يوم":soon.cov+" أيام"} تقريباً: أضيفوه إلى طلبكم القادم.`);
  if(s)todo.push(`✨ اعرضوا <b data-notr>${E(s.nm)}</b> (${E(s.c)}${s.cl?` · <span data-notr>${E(s.cl)}</span>`:""}) في الواجهة: عندكم منه ${Q(s.on)} · ${s.ls<0?"لم يُبع منذ أكثر من 120 يوماً":"آخر بيع قبل "+s.ls+" يوماً"}.`);
  if(t)todo.push(`🔥 ركّزوا على <b data-notr>${E(t.nm)}</b> (${E(t.c)}): الأكثر مبيعاً عندكم ${M.PER[i][1]}.`);
  h+=(todo.length?`<section class="bmy-card"><h3>المطلوب منكم اليوم</h3><ul class="bmy-todo">${todo.map(x=>`<li>${x}</li>`).join("")}</ul></section>`:"")+
   `<div class="bmy-grid"><section class="bmy-card"><h3>الأكثر مبيعاً · ${M.PER[i][1]}</h3>${top.length?`<table class="bmy-t">${thC(i)}<tbody>${top.map(x=>codeRow(x,i)).join("")}</tbody></table>`:`<p class="bmy-e">لا توجد مبيعات ${M.PER[i][1]}.</p>`}</section>
   <section class="bmy-card"><h3>نفد ويُطلب</h3>${out.length?outRows(out,6):`<p class="bmy-e">لا يوجد ما نفد ويُطلب.</p>`}</section></div>
   <section class="bmy-card"><h3>الراكد عندكم</h3><p class="bmy-e">رصيده 3 قطع أو أكثر، لم تُبع منه قطعة آخر 60 يوماً، ولم يُستلم آخر 30 يوماً.</p>${st.length?staleRows(st,6):""}</section>`;
 }
 if(TAB==="top")h+=`<section class="bmy-card">${top.length?`<table class="bmy-t">${thC(i)}<tbody>${top.map(x=>codeRow(x,i)).join("")}</tbody></table>`:`<p class="bmy-e">لا توجد مبيعات ${M.PER[i][1]}.</p>`}</section>`;
 if(TAB==="out")h+=`<section class="bmy-card"><p class="bmy-e">رصيده صفر وبيع منه قطعتان أو أكثر آخر 30 يوماً.</p>${out.length?outRows(out,200):""}</section>`;
 if(TAB==="stale"){const sl=M.slowList(U);h+=`<section class="bmy-card"><p class="bmy-e">رصيده 3 قطع أو أكثر، لم تُبع منه قطعة آخر 60 يوماً، ولم يُستلم آخر 30 يوماً.</p>${st.length?staleRows(st,200):`<p class="bmy-e">لا يوجد راكد.</p>`}${sl.length?`<h4 class="bmy-h4">بطيء الحركة (رصيده يكفي أكثر من 6 أشهر)</h4>`+staleRows(sl,100,true):""}</section>`}
 return h;
}
function askNow(q){q=String(q||"").trim().slice(0,200);if(!q||!U)return;const q0=g("bmyq");if(q0)q0.value=q;ANS=M.ask(U,q);if(ANS.k==="stock"&&ANS.L.length===1){CODE=ANS.L[0].c}LAST="";draw();const a=document.querySelector("#bmy .bmy-ans");if(a&&a.scrollIntoView)try{a.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(e){}}
function onKey(e){if(e.key==="Enter"&&e.target&&e.target.id==="bmyq"){e.preventDefault();askNow(e.target.value)}}
function onClick(e){
 const b=e.target.closest&&e.target.closest("#bmy [data-bmy]");if(!b||!X)return;const k=b.dataset.bmy;
 if(k==="ask")return askNow((g("bmyq")||{}).value);
 if(k==="sg")return askNow(b.dataset.q);
 if(k==="clr"){ANS=null;LAST="";draw();return}
 if(k==="cx"){CODE="";LAST="";draw();return}
 if(k==="per"){P=b.dataset.p||"m";LAST="";draw();return}
 if(k==="tab"){TAB=b.dataset.t||"sum";LAST="";draw();return}
 if(k==="code"){CODE=b.dataset.c||"";LAST="";draw();const c=document.querySelector("#bmy .bmy-cd");if(c&&c.scrollIntoView)try{c.scrollIntoView({block:"start",behavior:"smooth"})}catch(x){}return}
 if(k==="add"){const f=window.__sheetAdd;if(typeof f!=="function")return;const r=f([{k:b.dataset.c,c:b.dataset.cl,z:b.dataset.z,q:1}]);
  if(X.toast)X.toast(r&&r.a?"✅ أُضيف إلى ورقة الطلب":"الصنف موجود في ورقة الطلب",r&&r.a?"ok":"");b.textContent="✓ في الطلب";b.disabled=true;return}
}
function css(){if(g("bmy-css"))return;const s=document.createElement("style");s.id="bmy-css";s.textContent=CSS;document.head.appendChild(s)}
const CSS=`
#bmy{margin:12px 0}
.bmy-top{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;background:linear-gradient(135deg,#2a1d2c,#3d2b40 60%,#5f3a59);color:#f3edf1;border-radius:20px;padding:14px 16px}
.bmy-th{width:64px;height:64px;border-radius:50%;background:#261c28;border:2px solid #5f3a59;display:grid;place-items:center;overflow:hidden}
.bmy-th img{width:120%;height:auto;margin-top:12px}
.bmy-qw>b{display:block;font-size:15px;margin-bottom:6px}
.bmy-q{display:flex;gap:6px}
.bmy-q input{flex:1;min-width:0;border:0;border-radius:12px;padding:10px 12px;font:inherit;font-size:15px;background:#fffaf3;color:#2a1d2c}
.bmy-q button{border:0;border-radius:12px;padding:0 16px;font:inherit;font-weight:700;background:#d99a1c;color:#2a1d2c;cursor:pointer}
.bmy-sg{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.bmy-sg button{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#f3edf1;border-radius:999px;padding:4px 10px;font:inherit;font-size:12px;cursor:pointer}
.bmy-up{margin:6px 4px 10px;color:var(--mut);font-size:12px}
.bmy-ans{background:var(--card);border:1px solid #b48aab;border-radius:16px;padding:12px 14px;margin:0 0 12px;box-shadow:0 6px 18px rgba(42,29,44,.08)}
.bmy-ah{display:flex;align-items:center;gap:8px}.bmy-ah b{flex:1;font-size:16px}
.bmy-x{border:0;background:var(--field);color:var(--ink);border-radius:10px;width:30px;height:30px;cursor:pointer;font:inherit}
.bmy-s{margin:6px 0 8px;font-size:15px}
.bmy-pg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:8px 0}
.bmy-pg div{background:var(--field);border-radius:12px;padding:8px;text-align:center}.bmy-pg div.on{outline:2px solid #8a5a83}
.bmy-pg small{display:block;color:var(--mut);font-size:11px}.bmy-pg b{display:block;font-size:14px}.bmy-pg span{font-size:12px;color:#5f3a59}
.bmy-per,.bmy-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
.bmy-per button,.bmy-tabs button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.bmy-per button.on,.bmy-tabs button.on{background:#8a5a83;border-color:#8a5a83;color:#fff}
.bmy-hero{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:10px}
.bmy-k{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:10px 12px}
.bmy-k small{display:block;color:var(--mut);font-size:12px}.bmy-k b{display:block;font-size:22px}.bmy-k b em{font-style:normal;font-size:13px}.bmy-k span{font-size:12px;color:var(--mut)}
.bmy-k.big{background:linear-gradient(135deg,#5f3a59,#8a5a83);color:#fff;border-color:#5f3a59}.bmy-k.big small,.bmy-k.big span{color:#f2e5ee}
.bmy-k.r b{color:#c4362b}.bmy-k.w b{color:#b8720f}
.bmy-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin-bottom:10px;min-width:0}
.bmy-card h3{margin:0 0 6px;font-size:15px}
.bmy-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.bmy-todo{margin:0;padding:0;list-style:none;display:grid;gap:6px}.bmy-todo li{background:var(--field);border-radius:12px;padding:8px 10px;font-size:14px}
.bmy-t{width:100%;border-collapse:collapse;font-size:13px}
.bmy-t th{color:var(--mut);font-weight:700;font-size:12px;text-align:start;padding:6px 4px;border-bottom:1px solid var(--line)}
.bmy-t td{padding:7px 4px;border-bottom:1px solid var(--line);vertical-align:middle}
.bmy-t td small{display:block;color:var(--mut);font-size:11px;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bmy-c{border:0;background:none;padding:0;font:inherit;font-weight:700;color:#8a5a83;cursor:pointer;text-decoration:underline dotted}
.bmy-cv{display:inline-block!important;border-radius:999px;padding:0 6px;margin-top:2px}.bmy-cv.r{background:#fdecea;color:#8a2218!important}.bmy-cv.w{background:#fff1d6;color:#8a5a00!important}.bmy-cv.g{background:#e9ecd9;color:#3f4a22!important}
.bmy-wl{font-size:12px;border-radius:999px;padding:1px 8px;white-space:nowrap}.bmy-wl.y{background:#e9ecd9;color:#3f4a22}.bmy-wl.l{background:#fff1d6;color:#8a5a00}.bmy-wl.n{background:#fdecea;color:#8a2218}
.bmy-add{border:1px solid #8a5a83;background:transparent;color:#8a5a83;border-radius:10px;padding:3px 8px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
.bmy-add:disabled{background:#8a5a83;color:#fff}
.bmy-mx{overflow:auto}.bmy-mx table{border-collapse:collapse;width:100%;font-size:13px}
.bmy-mx th,.bmy-mx td{border:1px solid var(--line);padding:6px;text-align:center}.bmy-mx th{background:var(--field)}
.bmy-mx td.z b{color:#c4362b}.bmy-mx td b{display:block}
.bmy-dot{display:inline-block;width:9px;height:9px;border-radius:50%;vertical-align:middle}.bmy-dot.y{background:#6f7d45}.bmy-dot.l{background:#d99a1c}.bmy-dot.n{background:#c4362b}
.bmy-lg{font-size:12px;color:var(--mut);margin:6px 0 0}
.bmy-e,.bmy-more{color:var(--mut);font-size:13px;margin:4px 0 8px}.bmy-h4{margin:12px 0 4px;font-size:14px}
@media (max-width:700px){.bmy-hero{grid-template-columns:repeat(2,minmax(0,1fr))}.bmy-grid{grid-template-columns:minmax(0,1fr)}.bmy-pg{grid-template-columns:repeat(3,minmax(0,1fr))}.bmy-th{width:48px;height:48px}.bmy-t td small{max-width:140px}}
`;
