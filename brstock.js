// 📦 (v179، 19 نوفمبر 2026، طلب محمد: «الفرع يشوف المتوفر في المستودع وهو بيكتب الطلب + طلب مقترح من مبيعاته»)
// المصدر: تحليل المخزون (inv-data.js) وبرنامج الربط ينشران بعد كل ملف كميات في stkpub:
//   stkpub/meta = {v, at, to (تاريخ التقرير), parts}، stkpub/a0..a9 = {v, c:{كود:{"لون|مقاس": 0/1/2}}} (مستويات بلا أرقام)،
//   stkpub/b{كود الفرع} = {v, at, to, l:[[كود,لون,مقاس,رصيدك,مبيعاتك,المقترح]]} (الفرع يقرأ ملفه هو بس، القواعد)
// - ورقة النواقص: جنب كل سطر «متوفر / كمية قليلة / غير متوفر في المستودع» + سطر ملخّص تحت الجدول. تحذير بس، الإرسال مسموح دايماً.
// - زر «✨ الطلب المقترح (N)» في شريط الورقة: نافذة فيها الأصناف بالكمية المقترحة، الفرع يختار ويعدّل ويضيفها للورقة.
// المتوفر بيتخزن على الجهاز (localStorage.tz_stkav) لكل نسخة (v)، فالقراءة مرة واحدة لكل تقرير جديد.
import {doc,getDoc} from "./fb.js";
import {catCodes,catCode,catColors,catSizes,catUpc} from "./cat.js";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=x=>Number.isFinite(+x)?+x:0;
const g=id=>document.getElementById(id);
const nk=s=>String(s==null?"":s).toUpperCase().replace(/\s+/g,"");
const lc=s=>String(s==null?"":s).trim().toLowerCase();
let X=null,AV=null,META=null,SUG=null,GEN=0,MO=null,TM=0,wired=false;
const LV=[["a0","غير متوفر","غير متوفر في المستودع"],["a1","كمية قليلة","كمية قليلة في المستودع"],["a2","متوفر","متوفر في المستودع"]];
const CSS=`#rs td{position:relative}
#rs .avb{position:absolute;bottom:2px;inset-inline-end:4px;font-size:11px;line-height:1;font-weight:800;border-radius:6px;padding:2px 5px;pointer-events:none;white-space:nowrap;z-index:1}
#rs .avb.a2{background:#e9ecd9;color:#3f4a22}#rs .avb.a1{background:#fff1d6;color:#8a5a00}#rs .avb.a0{background:#f8d9d5;color:#8a2218}
#stkn{margin:8px 0 0;padding:8px 12px;border-radius:12px;background:var(--soft,#f6eee3);color:var(--ink,#2a1d2c);font-size:14px;line-height:1.7}
#stkn[hidden]{display:none}#stkn b{font-weight:800}#stkn .g{color:#6f7d45}#stkn .y{color:#8a5a00}#stkn .r{color:#c4362b}#stkn small{display:block;color:var(--mut);font-size:12px}
#sgb{display:inline-flex;align-items:center;gap:6px}#sgb i{font-style:normal;background:#8a5a83;color:#fff;border-radius:999px;font-size:12px;line-height:20px;min-width:22px;padding:0 6px;text-align:center}
#stsg{display:none;position:fixed;inset:0;z-index:88;background:rgba(0,0,0,.55);padding:14px;align-items:center;justify-content:center}#stsg.on{display:flex}
#stsg .sgp{width:100%;max-width:640px;max-height:calc(100dvh - 28px);display:flex;flex-direction:column;background:var(--card,#fffaf3);color:var(--ink,#2a1d2c);border-radius:20px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.4)}
#stsg .sgh{padding:16px 18px 10px;border-bottom:1px solid var(--line,#e3d5c3)}#stsg .sgh b{display:block;font-size:18px}#stsg .sgh small{display:block;color:var(--mut);font-size:13px;line-height:1.7;margin-top:4px}
#stsg .sgt{display:flex;gap:8px;align-items:center;padding:10px 18px;flex-wrap:wrap}#stsg .sgt input[type=search]{flex:1;min-width:150px;font:inherit;font-size:15px;border:0;border-radius:999px;background:var(--field,#f2e9dd);color:var(--ink);padding:9px 14px}
#stsg .sgt button,#stsg .sgf button{font:inherit;font-weight:700;border-radius:12px;border:1.5px solid var(--line,#e3d5c3);background:var(--card);color:var(--ink);padding:8px 14px;cursor:pointer}
#stsg .sgl{overflow-y:auto;flex:1;padding:0 10px 8px}
#stsg .sgr{display:grid;grid-template-columns:28px 1fr auto 78px;gap:10px;align-items:center;padding:9px 8px;border-radius:12px;cursor:pointer}
#stsg .sgr:hover{background:var(--soft,#f6eee3)}#stsg .sgr input[type=checkbox]{width:20px;height:20px;margin:0;accent-color:#8a5a83}
#stsg .sgr b{display:block;font-size:15px}#stsg .sgr span{color:var(--mut);font-size:13px}#stsg .sgr em{font-style:normal;font-size:12px;color:var(--mut);text-align:center;line-height:1.4}
#stsg .sgr input[type=number]{width:100%;font:inherit;font-size:16px;font-weight:800;text-align:center;border:1.5px solid var(--line,#e3d5c3);border-radius:10px;padding:7px 4px;background:var(--field,#fff);color:var(--ink)}
#stsg .sgr.off{opacity:.5}#stsg .sge{padding:30px;text-align:center;color:var(--mut);line-height:1.9}
#stsg .sgf{display:flex;gap:8px;padding:12px 18px 14px;border-top:1px solid var(--line,#e3d5c3);background:var(--soft,#f6eee3)}
#stsg .sgf .ok{flex:1;background:#2a1d2c;color:#fff;border-color:#2a1d2c}#stsg .sgf .ok:disabled{opacity:.5}
@media (max-width:520px){#stsg{padding:0}#stsg .sgp{max-height:100dvh;height:100dvh;border-radius:0}#stsg .sgr{grid-template-columns:24px 1fr 64px}#stsg .sgr em{grid-column:2;text-align:start}}
:where([data-theme=dark]) #rs .avb.a2{background:#3f4a22;color:#b9c68a}:where([data-theme=dark]) #rs .avb.a1{background:#3a2a08;color:#f6c770}:where([data-theme=dark]) #rs .avb.a0{background:#40191a;color:#f1a5a0}
#stfd{display:none;position:fixed;inset:0;z-index:88;background:rgba(0,0,0,.55);padding:14px;align-items:center;justify-content:center}#stfd.on{display:flex}
#stfd .fdx-p{width:100%;max-width:900px;height:min(760px,calc(100dvh - 28px));display:flex;flex-direction:column;background:var(--bg,#ebe0d1);color:var(--ink,#2a1d2c);border-radius:18px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.4)}
#stfd .fdx-h{display:flex;align-items:center;gap:12px;padding:13px 18px;background:#5f3a59;color:#fff}#stfd .fdx-h div{flex:1;min-width:0}#stfd .fdx-h b{display:block;font-size:18px}#stfd .fdx-h small{display:block;font-size:13px;opacity:.88}
#stfd .fdx-x{font:inherit;background:transparent;color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:10px;width:40px;height:36px;cursor:pointer}
#stfd .fdx-s{padding:11px 16px;background:var(--card,#fffaf3);border-bottom:1px solid var(--line,#e3d5c3)}
#stfd .fdx-s input{width:100%;font:inherit;font-size:16px;border:2px solid #8a5a83;border-radius:12px;background:var(--card,#fffaf3);color:var(--ink);padding:9px 13px}
#stfd .fdx-b{flex:1;min-height:0;display:flex}
#stfd .fdx-r{flex:none;width:240px;overflow-y:auto;background:var(--card,#fffaf3);border-inline-end:1px solid var(--line,#e3d5c3)}#stfd .fdx-r[hidden]{display:none}
#stfd .fdx-r button{display:block;width:100%;font:inherit;text-align:start;background:transparent;color:var(--ink);border:0;border-bottom:1px solid var(--line,#e3d5c3);padding:9px 14px;cursor:pointer;line-height:1.4}
#stfd .fdx-r button b{display:block;font-size:15px}#stfd .fdx-r button small{display:block;color:var(--mut);font-size:12.5px}
#stfd .fdx-r button.on{background:#8a5a83;color:#fff}#stfd .fdx-r button.on small{color:rgba(255,255,255,.85)}
#stfd .fdx-r i{display:block;font-style:normal;color:var(--mut);font-size:13px;padding:12px 14px;line-height:1.7}
#stfd .fdx-d{flex:1;min-width:0;overflow-y:auto;padding:12px 14px}
#stfd .fdx-e{padding:50px 20px;text-align:center;color:var(--mut);line-height:1.9}
#stfd .fdx-t b{display:block;font-size:17px}#stfd .fdx-t small{display:block;color:var(--mut);font-size:13px;margin-bottom:9px}
#stfd .fdx-c{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px}
#stfd .fdx-c button{font:inherit;font-size:13px;font-weight:700;border:1px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);color:var(--ink);border-radius:999px;padding:3px 14px;cursor:pointer}
#stfd .fdx-c button.on{background:#8a5a83;border-color:#8a5a83;color:#fff}#stfd .fdx-c i{font-style:normal;background:#e9ecd9;color:#3f4a22;border-radius:999px;padding:0 7px;font-size:12px;margin-inline-start:6px}
#stfd .fdx-w{border:1px solid var(--line,#e3d5c3);border-radius:12px;overflow:hidden;background:var(--card,#fffaf3)}
#stfd table{width:100%;border-collapse:collapse;table-layout:fixed}
#stfd th{background:var(--soft,#f6eee3);color:var(--mut);font-size:12.5px;font-weight:700;padding:8px 12px;border-bottom:1px solid var(--line,#e3d5c3);text-align:center}
#stfd td{padding:4px 12px;border-bottom:1px solid var(--line,#e3d5c3);text-align:center;height:42px}
#stfd th:first-child,#stfd td.cn{text-align:start}#stfd tr:last-child td{border-bottom:0}
#stfd tr.g1 td{border-top:3px solid var(--line,#e3d5c3)}#stfd tbody tr:first-child td{border-top:0}
#stfd td.cn{color:var(--mut)}#stfd tr.g1 td.cn,#stfd tr.f td.cn{color:var(--ink);font-weight:800}#stfd td b{font-size:15px}
#stfd .lv{display:inline-block;font-size:12px;font-weight:800;border-radius:7px;padding:3px 9px;white-space:nowrap}#stfd .lvn{color:var(--mut)}
#stfd .lv.a2{background:#e9ecd9;color:#3f4a22}#stfd .lv.a1{background:#fff1d6;color:#8a5a00}#stfd .lv.a0{background:#f8d9d5;color:#8a2218}
#stfd td input{width:100%;max-width:88px;font:inherit;font-size:16px;font-weight:800;text-align:center;border:1.5px solid var(--line,#e3d5c3);border-radius:9px;padding:4px;background:var(--field,#f2e9dd);color:var(--ink)}
#stfd td small{display:block;font-size:11.5px;color:#8a5a00;line-height:1.3}
#stfd tr.f td{background:#e9ecd9}#stfd tr.f td input{background:var(--card,#fffaf3);border-color:#6f7d45}
#stfd .fdx-m{margin:9px 2px 0;color:var(--mut);font-size:12.5px;line-height:1.7}
#stfd .fdx-f{display:flex;align-items:center;gap:12px;padding:11px 16px;background:var(--card,#fffaf3);border-top:1px solid var(--line,#e3d5c3)}#stfd .fdx-f span{flex:1;font-size:14px}
#stfd .fdx-ok{font:inherit;font-weight:800;background:#8a5a83;color:#fff;border:0;border-radius:12px;padding:10px 22px;cursor:pointer}#stfd .fdx-ok:disabled{opacity:.45}
@media (max-width:640px){#stfd{padding:0}#stfd .fdx-p{height:100dvh;max-width:none;border-radius:0}#stfd .fdx-b{flex-direction:column}#stfd .fdx-r{width:auto;max-height:124px;border:0;border-bottom:1px solid var(--line,#e3d5c3)}#stfd th,#stfd td{padding-inline:7px}#stfd .fdx-d{padding:10px}}
:where([data-theme=dark]) #stfd .lv.a2,:where([data-theme=dark]) #stfd .fdx-c i{background:#3f4a22;color:#b9c68a}:where([data-theme=dark]) #stfd .lv.a1{background:#3a2a08;color:#f6c770}:where([data-theme=dark]) #stfd .lv.a0{background:#40191a;color:#f1a5a0}
:where([data-theme=dark]) #stfd tr.f td{background:#262a1b}:where([data-theme=dark]) #stfd td small{color:#f6c770}
@media print{#rs .avb,#stkn,#sgb,#stsg,#fnb,#stfd{display:none!important}}`;
const cssOn=()=>{if(!g("brs-css")){const s=document.createElement("style");s.id="brs-css";s.textContent=CSS;document.head.appendChild(s)}};
// ---------- التحميل ----------
function readCache(){try{const o=JSON.parse(localStorage.getItem("tz_stkav")||"null");return o&&o.c&&typeof o.c==="object"?o:null}catch(e){return null}}
function writeCache(o){try{localStorage.setItem("tz_stkav",JSON.stringify(o))}catch(e){}}
function index(raw){const m=new Map();Object.keys(raw.c).forEach(c=>{const src=raw.c[c],o={};if(src&&typeof src==="object")Object.keys(src).forEach(k=>{o[lc(k)]=N(src[k])});m.set(nk(c),o)});return m}
async function loadAv(my){
  const cached=readCache();let m=null;
  try{const s=await getDoc(doc(X.db,"stkpub","meta"));m=s.exists()?s.data():null}catch(e){m=null}
  if(my!==GEN)return;
  if(!m||!N(m.parts)){if(cached){AV=index(cached);META={v:cached.v,to:cached.to}}return}
  META=m;if(cached&&N(cached.v)===N(m.v)){AV=index(cached);return}
  let P=[];try{P=await Promise.all(Array.from({length:Math.min(10,N(m.parts))},(_,i)=>getDoc(doc(X.db,"stkpub","a"+i)).then(s=>s.exists()?s.data():null)))}catch(e){P=[]}
  if(my!==GEN)return;
  if(!P.length||P.some(p=>!p||N(p.v)!==N(m.v))){if(cached){AV=index(cached);META={v:cached.v,to:cached.to}}return}// نشر لم يكتمل: نكمّل بالقديم
  const raw={v:N(m.v),to:String(m.to||""),c:Object.assign.apply(Object,[{}].concat(P.map(p=>p.c||{})))};writeCache(raw);AV=index(raw);
}
async function loadSug(my){
  try{const s=await getDoc(doc(X.db,"stkpub","b"+X.code));if(my!==GEN)return;const d=s.exists()?s.data():null;
    SUG=d&&Array.isArray(d.l)?{to:String(d.to||""),at:N(d.at),l:d.l.filter(r=>Array.isArray(r)&&r.length>=6&&String(r[0]||"")&&N(r[5])>0)}:null}
  catch(e){if(my===GEN)SUG=null}
}
// ---------- مستوى سطر في الورقة ----------
export function levelOf(k,c,z){
  if(!AV)return null;const o=AV.get(nk(k));if(!o)return null;const C=lc(c),Z=lc(z);
  if(C&&Z){const v=o[C+"|"+Z];return v===undefined?null:v}
  let best=-1;for(const key in o){const p=key.split("|");if(C&&p[0]!==C)continue;if(Z&&p[1]!==Z)continue;if(o[key]>best)best=o[key]}
  return best<0?null:best;
}
const inp=(i,k)=>document.querySelector(`#rs input[data-i="${i}"][data-k="${k}"]`);
function markAll(){
  const rs=g("rs");if(!rs||!AV)return;const cnt=[0,0,0];
  rs.querySelectorAll('input[data-k="k"]').forEach(K=>{const i=K.dataset.i,td=K.parentElement,C=inp(i,"c"),Z=inp(i,"z"),Q=inp(i,"q");
    let b=td.querySelector(".avb");const lv=K.value.trim()?levelOf(K.value,C&&C.value,Z&&Z.value):null;
    if(lv==null){if(b)b.remove();return}
    if(!(Q&&N(Q.value)>0)&&!(C&&C.value.trim()))return void(b&&b.remove());
    cnt[lv]++;const L=LV[lv];if(!b){b=document.createElement("span");b.setAttribute("aria-hidden","true");td.appendChild(b)}
    if(b.className!=="avb "+L[0]){b.className="avb "+L[0];b.textContent=L[1]}K.title=L[2]+(META&&META.to?" (تقرير "+META.to+")":"")});
  const n=g("stkn");if(!n)return;const tot=cnt[0]+cnt[1]+cnt[2];n.hidden=!tot;
  if(tot)n.innerHTML=`📦 في المستودع: <b class="g">${cnt[2]} متوفر</b>${cnt[1]?` · <b class="y">${cnt[1]} كمية قليلة</b>`:""}${cnt[0]?` · <b class="r">${cnt[0]} غير متوفر</b>`:""}<small>حسب تقرير المخزون${META&&META.to?` بتاريخ <bdi dir="ltr">${E(META.to)}</bdi>`:""}. قد يتغيّر حتى يُجهَّز الطلب، والإرسال مسموح دائماً.</small>`;
}
const later=()=>{clearTimeout(TM);TM=setTimeout(markAll,120)};
function sheetWire(){
  const rs=g("rs");if(!rs)return;
  if(!g("stkn")){const tb=rs.closest("table"),host=tb&&tb.parentNode;if(host){const n=document.createElement("div");n.id="stkn";n.hidden=true;n.setAttribute("role","status");const cat=g("catn");(cat||host).parentNode.insertBefore(n,(cat||host).nextSibling)}}
  if(MO)MO.disconnect();MO=new MutationObserver(later);MO.observe(rs,{childList:true});
  if(!wired){wired=true;document.addEventListener("input",e=>{const t=e.target;if(X&&t&&t.closest&&t.closest("#rs"))later()});document.addEventListener("change",e=>{const t=e.target;if(X&&t&&t.closest&&t.closest("#rs"))later()})}
  markAll();
}
// ---------- ✨ الطلب المقترح ----------
// (v545) «مخزوني» (brmy.js) هو من يحسب ما ينقص الفرع لو وصل ملفه: نفس الأصناف والكميات في المكانين، والزر يفتح قائمته. بلا ملف الفرع = المقترح المنشور كما كان
let SEL=new Map(),SQ="",NEED=null;
export function brStockNeed(n,open){NEED=open?{n:n,open:open}:null;if(X)paintBtn()}
function paintBtn(){
  const act=document.querySelector(".act"),add=g("add");let b=g("sgb");const n=NEED?NEED.n:SUG?SUG.l.length:0;
  if(!n){if(b)b.remove();return}
  if(!b&&act){b=document.createElement("button");b.className="b";b.id="sgb";b.type="button";b.onclick=()=>NEED?NEED.open():openSug();act.insertBefore(b,add||null)}
  if(b)b.innerHTML=`✨ الطلب المقترح <i>${n}</i>`;
}
function box(){let m=g("stsg");if(!m){m=document.createElement("div");m.id="stsg";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-labelledby","stsg-h");document.body.appendChild(m);
  m.addEventListener("click",onClick);m.addEventListener("input",onInput);m.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();close()}})}return m}
function close(){const m=g("stsg");if(m){m.className="";m.innerHTML=""}}
function openSug(){
  if(!SUG||!SUG.l.length)return;SEL=new Map();SUG.l.forEach((r,i)=>SEL.set(i,N(r[5])));SQ="";
  const m=box();m.innerHTML=`<div class="sgp"><div class="sgh"><b id="stsg-h">✨ الطلب المقترح لفرعك</b><small>من تقرير المخزون${SUG.to?` بتاريخ <bdi dir="ltr">${E(SUG.to)}</bdi>`:""}: أصناف رصيدك منها أقل من الحد وكانت تُباع عندك، والمستودع عنده منها. الكمية المقترحة تكمل رصيدك للحد، ويمكنك تعديلها أو إلغاء أي صنف.</small></div>
  <div class="sgt"><input type="search" id="sgq" placeholder="ابحث بالكود أو اللون" autocomplete="off"><button type="button" data-sg="all">تحديد الكل</button><button type="button" data-sg="none">إلغاء التحديد</button></div>
  <div class="sgl" id="sgl"></div>
  <div class="sgf"><button type="button" class="ok" data-sg="add"></button><button type="button" data-sg="close">إغلاق</button></div></div>`;
  m.className="on";paintList();setTimeout(()=>{const q=g("sgq");if(q&&!/android|iphone|ipad|mobile/i.test(navigator.userAgent))q.focus()},40);
}
function paintList(){
  const L=g("sgl");if(!L||!SUG)return;const q=SQ.toLowerCase();
  const rows=SUG.l.map((r,i)=>({r,i})).filter(x=>!q||String(x.r[0]).toLowerCase().includes(q)||String(x.r[1]).toLowerCase().includes(q));
  L.innerHTML=rows.length?rows.map(({r,i})=>{const on=SEL.has(i);return `<label class="sgr${on?"":" off"}"><input type="checkbox" data-sgc="${i}" ${on?"checked":""}><div><b><bdi dir="ltr" data-notr>${E(r[0])}</bdi></b><span><bdi dir="ltr" data-notr>${E(r[1]||"-")}${r[2]?" · "+E(r[2]):""}</bdi></span></div><em>رصيدك ${N(r[3])}<br>بِعتَ ${N(r[4])}</em><input type="number" min="1" max="9999" inputmode="numeric" data-sgq="${i}" value="${on?SEL.get(i):N(r[5])}" aria-label="الكمية"></label>`}).join("")
    :`<div class="sge">لا توجد نتائج</div>`;
  paintFoot();
}
function paintFoot(){const b=document.querySelector('#stsg [data-sg="add"]');if(!b)return;let n=0,q=0;SEL.forEach(v=>{if(v>0){n++;q+=v}});b.disabled=!n;b.textContent=n?`➕ أضف ${n} صنف (${q} قطعة) إلى الورقة`:"اختر صنفاً واحداً على الأقل"}
function onInput(e){const t=e.target;
  if(t.id==="sgq"){SQ=t.value.trim();paintList();return}
  if(t.dataset.sgq!=null){const i=+t.dataset.sgq,v=Math.max(0,Math.min(9999,Math.round(N(t.value))));if(SEL.has(i)||v>0){if(v>0)SEL.set(i,v);else SEL.delete(i)}const row=t.closest(".sgr"),cb=row&&row.querySelector("[data-sgc]");if(cb)cb.checked=SEL.has(i);if(row)row.classList.toggle("off",!SEL.has(i));paintFoot()}}
function onClick(e){const t=e.target;
  if(t.dataset&&t.dataset.sgc!=null){const i=+t.dataset.sgc,row=t.closest(".sgr"),qi=row&&row.querySelector("[data-sgq]");if(t.checked)SEL.set(i,Math.max(1,N(qi&&qi.value)||N(SUG.l[i][5])));else SEL.delete(i);if(row)row.classList.toggle("off",!t.checked);paintFoot();return}
  const b=t.closest&&t.closest("[data-sg]");if(!b)return;const a=b.dataset.sg;
  if(a==="close")return close();
  if(a==="all"){SUG.l.forEach((r,i)=>{if(!SEL.has(i))SEL.set(i,N(r[5]))});paintList();return}
  if(a==="none"){SEL.clear();paintList();return}
  if(a==="add"){const list=[];SEL.forEach((q,i)=>{const r=SUG.l[i];if(r&&q>0)list.push({k:String(r[0]),c:String(r[1]||""),z:String(r[2]||""),q})});
    const res=typeof window.__sheetAdd==="function"?window.__sheetAdd(list):null;
    if(!res){X.toast("تعذّرت الإضافة إلى الورقة. حدّث الصفحة وحاول مرة أخرى","er");return}
    close();X.toast(`✨ أُضيف ${res.a} صنف إلى الورقة${res.u?` وحُدّثت كمية ${res.u}`:""}${res.s?` (${res.s} موجود بكميته في الورقة)`:""}. راجِعها ثم «إرسال للمستودع»`);
    const rs=g("rs");if(rs)rs.scrollIntoView({block:"start",behavior:"smooth"})}}
// ---------- 🔎 (v573) بحث عن صنف (طلب محمد: «زي ريتيل برو: أبحث بالكود أو الاسم ويفتح كل ألوانه ومقاساته، جنب كل سطر رصيد المستودع وخانة العدد، ولما أحفظ ترحل لورقة النواقص») ----------
// اختياري تماماً: الورقة العادية كما هي، وهذا زر واحد بجانب «+ سطر». المستودع بالكلمة فقط (متوفر / كمية قليلة / غير متوفر) كما في الورقة، بلا أرقام.
// الكميات المكتوبة تبقى في الذاكرة حتى تُضاف (البحث عن كود آخر أو إغلاق النافذة لا يمسحها).
let FV=new Map(),FQ="",FK="",FC="",FL=null,FT=0;
const FS="\u0001",fkey=(k,c,z)=>k+FS+c+FS+z;
const fnorm=s=>String(s==null?"":s).toLowerCase().replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[\u064B-\u0652\u0640]/g,"").replace(/\s+/g," ").trim();
function findBtn(){
  const act=document.querySelector(".act"),add=g("add");if(!act||g("fnb"))return;
  const b=document.createElement("button");b.className="b";b.id="fnb";b.type="button";b.textContent="🔎 بحث عن صنف";b.onclick=openFind;act.insertBefore(b,add?add.nextSibling:null);
}
function fbox(){let m=g("stfd");if(!m){m=document.createElement("div");m.id="stfd";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-labelledby","stfd-h");document.body.appendChild(m);
  m.addEventListener("click",fClick);m.addEventListener("input",fInput);m.addEventListener("keydown",fKey)}return m}
function closeFind(){const m=g("stfd");if(m){m.className="";m.innerHTML=""}}
function openFind(){
  if(!X)return;const L=catCodes();
  if(!L.length){X.toast("لم يُحمَّل كتالوج الأصناف بعد. حاول بعد لحظات","er");return}
  FL=L.map(x=>({k:String(x[0]),n:String(x[1]||""),h:fnorm(x[0]+" "+(x[1]||""))}));
  const m=fbox();m.innerHTML=`<div class="fdx-p"><div class="fdx-h"><div><b id="stfd-h">بحث عن صنف</b><small>اكتب الكمية أمام اللون والمقاس، ثم «أضف إلى الورقة».</small></div><button type="button" class="fdx-x" data-fd="close" aria-label="إغلاق">✕</button></div>
  <div class="fdx-s"><input type="search" id="fdq" placeholder="الكود أو اسم الصنف أو الباركود" autocomplete="off" enterkeyhint="search"></div>
  <div class="fdx-b"><div class="fdx-r" id="fdr"></div><div class="fdx-d" id="fdd"></div></div>
  <div class="fdx-f"><span id="fdn"></span><button type="button" class="fdx-ok" data-fd="add">أضف إلى الورقة</button></div></div>`;
  m.className="on";const q=g("fdq");q.value=FQ;fSearch(true);setTimeout(()=>{if(g("fdq"))g("fdq").focus()},40);
}
// ما في الورقة الآن من هذا الصنف (للتنبيه بجانب السطر فقط)
function inSheet(){const M=new Map();document.querySelectorAll('#rs input[data-k="k"]').forEach(K=>{const i=K.dataset.i,k=nk(K.value);if(!k)return;const C=inp(i,"c"),Z=inp(i,"z"),Q=inp(i,"q"),q=N(Q&&Q.value);if(q>0)M.set(k+FS+lc(C&&C.value)+FS+lc(Z&&Z.value),q)});return M}
function fSearch(keep){
  const R=g("fdr");if(!R||!FL)return;const q=fnorm(FQ);
  if(!q){R.innerHTML="";R.hidden=true;FK=keep?FK:"";fDetail();return}
  let focus=null;
  if(/^\d{8,20}$/.test(q)){const h=catUpc(q);if(h){FK=String(h.c);FC="";focus=[String(h.cl||""),String(h.z||"")]}}
  const T=q.split(" "),hit=[];
  for(let i=0;i<FL.length;i++){const x=FL[i];if(T.every(t=>x.h.indexOf(t)>=0)||(focus&&nk(x.k)===nk(FK))){const c=x.k.toLowerCase();hit.push({x,s:c===q?0:c.indexOf(q)===0?1:2})}}
  hit.sort((a,b)=>a.s-b.s||a.x.k.localeCompare(b.x.k,undefined,{numeric:true}));
  const top=hit.slice(0,40);
  if(!top.some(h=>h.x.k===FK)){FK=top.length?top[0].x.k:"";FC=""}
  R.hidden=false;R.innerHTML=top.length?top.map(h=>`<button type="button" class="${h.x.k===FK?"on":""}" data-fdk="${E(h.x.k)}"><b><bdi dir="ltr" data-notr>${E(h.x.k)}</bdi></b><small data-notr>${E(h.x.n)}</small></button>`).join("")+(hit.length>40?`<i>نتائج أخرى لم تُعرض: ${hit.length-40}. اكتب أكثر لتضييق البحث</i>`:""):`<i>لا توجد نتائج</i>`;
  fDetail(focus);
}
function fDetail(focus){
  const D=g("fdd");if(!D)return;
  if(!FK){D.innerHTML=`<div class="fdx-e">${fnorm(FQ)?"لا يوجد صنف بهذا الكود أو الاسم":"اكتب كود الصنف أو جزءاً من اسمه لتظهر ألوانه ومقاساته"}</div>`;fFoot();return}
  const cols=catColors(FK)||[],CL=cols.length?cols:[""],o=catCode(FK),name=o&&o.n?o.n:"";
  if(FC&&CL.indexOf(FC)<0)FC="";
  const cnt=cl=>{let n=0;FV.forEach((v,key)=>{const p=key.split(FS);if(p[0]===FK&&p[1]===cl&&v>0)n++});return n};
  const S=inSheet();let nz=0,h="";
  CL.forEach(cl=>{if(FC&&FC!==cl)return;const Z=catSizes(FK,cl)||[],ZL=Z.length?Z:[""];nz=Math.max(nz,Z.length);
    ZL.forEach((z,i)=>{const lv=levelOf(FK,cl,z),q=FV.get(fkey(FK,cl,z))||"",was=S.get(nk(FK)+FS+lc(cl)+FS+lc(z));
      h+=`<tr class="${q?"f":""}${i===0?" g1":""}${lv===0?" z0":""}"><td class="cn"><bdi dir="ltr" data-notr>${E(cl||"—")}</bdi></td><td><b><bdi dir="ltr" data-notr>${E(z||"—")}</bdi></b></td><td>${lv==null?'<span class="lvn">—</span>':`<span class="lv ${LV[lv][0]}">${LV[lv][1]}</span>`}</td><td><input type="number" min="0" max="9999" inputmode="numeric" enterkeyhint="next" placeholder="0" value="${q}" data-fdc="${E(cl)}" data-fdz="${E(z)}" aria-label="الكمية">${was?`<small>مكتوب في الورقة: ${was}</small>`:""}</td></tr>`})});
  D.innerHTML=`<div class="fdx-t"><b><bdi dir="ltr" data-notr>${E(FK)}</bdi>${name?` · <span data-notr>${E(name)}</span>`:""}</b><small>${cols.length?"عدد الألوان: "+cols.length:""}${cols.length&&nz?" · ":""}${nz?"عدد المقاسات: "+nz:""}</small></div>
  ${CL.length>1?`<div class="fdx-c"><button type="button" class="${FC?"":"on"}" data-fdl="">كل الألوان</button>${CL.map(cl=>{const n=cnt(cl);return `<button type="button" class="${FC===cl?"on":""}" data-fdl="${E(cl)}"><bdi dir="ltr" data-notr>${E(cl)}</bdi>${n?`<i>${n}</i>`:""}</button>`}).join("")}</div>`:""}
  <div class="fdx-w"><table><thead><tr><th>اللون</th><th>المقاس</th><th>في المستودع</th><th>الكمية</th></tr></thead><tbody>${h}</tbody></table></div>${AV&&META&&META.to?`<p class="fdx-m">حالة المستودع حسب تقرير المخزون بتاريخ <bdi dir="ltr">${E(META.to)}</bdi>، وقد تتغيّر حتى يُجهَّز الطلب.</p>`:""}`;
  D.scrollTop=0;fFoot();
  if(focus){const el=[].slice.call(D.querySelectorAll("input[data-fdz]")).find(x=>lc(x.dataset.fdc)===lc(focus[0])&&lc(x.dataset.fdz)===lc(focus[1]));if(el){el.focus();el.scrollIntoView({block:"center"})}}
}
// عدد الأسطر المكتوبة لكل لون على زر اللون
function fChips(){document.querySelectorAll("#fdd [data-fdl]").forEach(b=>{const cl=b.dataset.fdl;if(!cl)return;let n=0;FV.forEach((v,key)=>{const p=key.split(FS);if(p[0]===FK&&p[1]===cl&&v>0)n++});let i=b.querySelector("i");if(n){if(!i){i=document.createElement("i");b.appendChild(i)}i.textContent=n}else if(i)i.remove()})}
function fFoot(){const n=g("fdn"),b=document.querySelector('#stfd [data-fd="add"]');if(!n||!b)return;let c=0,q=0;FV.forEach(v=>{if(v>0){c++;q+=v}});
  n.innerHTML=c?`الأسطر المختارة: <b>${c}</b> · عدد القطع: <b>${q}</b>`:"لم تكتب أي كمية بعد";b.disabled=!c}
function fInput(e){const t=e.target;
  if(t.id==="fdq"){FQ=t.value;clearTimeout(FT);FT=setTimeout(()=>fSearch(false),130);return}
  if(t.dataset&&t.dataset.fdz!=null){const v=Math.max(0,Math.min(9999,Math.round(N(t.value)))),key=fkey(FK,t.dataset.fdc,t.dataset.fdz);if(v>0)FV.set(key,v);else FV.delete(key);
    const tr=t.closest("tr");if(tr)tr.classList.toggle("f",v>0);fChips();fFoot()}}
function fKey(e){
  if(e.key==="Escape"){e.stopPropagation();closeFind();return}
  if(e.key!=="Enter")return;const t=e.target;
  if(t.id==="fdq"){e.preventDefault();clearTimeout(FT);fSearch(false);const f=document.querySelector("#fdd input[data-fdz]");if(f)f.focus();return}
  if(t.dataset&&t.dataset.fdz!=null){e.preventDefault();const A=[].slice.call(document.querySelectorAll("#fdd input[data-fdz]")),i=A.indexOf(t);if(A[i+1]){A[i+1].focus();A[i+1].select()}}}
function fClick(e){const t=e.target;
  const k=t.closest&&t.closest("[data-fdk]");if(k){FK=k.dataset.fdk;FC="";document.querySelectorAll("#fdr button").forEach(b=>b.classList.toggle("on",b===k));fDetail();return}
  const l=t.closest&&t.closest("[data-fdl]");if(l){FC=l.dataset.fdl;fDetail();return}
  const b=t.closest&&t.closest("[data-fd]");if(!b)return;
  if(b.dataset.fd==="close")return closeFind();
  if(b.dataset.fd==="add"){const list=[];FV.forEach((q,key)=>{const p=key.split(FS);if(q>0)list.push({k:p[0],c:p[1],z:p[2],q})});if(!list.length)return;
    const res=typeof window.__sheetAdd==="function"?window.__sheetAdd(list,true):null;
    if(!res){X.toast("تعذّرت الإضافة إلى الورقة. حدّث الصفحة وحاول مرة أخرى","er");return}
    FV=new Map();FQ="";FK="";FC="";closeFind();
    X.toast(`🔎 أُضيفت الأسطر إلى الورقة: ${res.a+res.u}. راجِعها ثم «إرسال للمستودع»`);
    const rs=g("rs");if(rs)rs.scrollIntoView({block:"start",behavior:"smooth"})}}
// ---------- التشغيل ----------
export async function initBrStock(ctx){
  stopBrStock();X=ctx;const my=++GEN;cssOn();findBtn();
  await Promise.all([loadAv(my),loadSug(my)]);if(my!==GEN)return;
  if(AV)sheetWire();paintBtn();
}
export function stopBrStock(){GEN++;X=null;NEED=null;AV=null;META=null;SUG=null;if(MO){MO.disconnect();MO=null}close();closeFind();const fb=g("fnb");if(fb)fb.remove();const b=g("sgb");if(b)b.remove();const n=g("stkn");if(n)n.remove();document.querySelectorAll("#rs .avb").forEach(x=>x.remove())}
export const brStockState=()=>({av:!!AV,n:AV?AV.size:0,meta:META,sug:SUG?SUG.l.length:0});
