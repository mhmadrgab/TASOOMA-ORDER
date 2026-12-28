// 🔎 (v574) «بحث عن صنف» في ورقة النواقص اليدوية (sheet.html، حسابات المستودع): نفس نافذة ورقة الفرع (v573) حرفاً بحرف.
// ⚠️ ملف مولَّد: المصدر dev-tools/v573/find.js + find.css، والبناء node dev-tools/v574/shfind.cjs. لا يُعدَّل باليد.
// حالة المستودع بالكلمة من الكاش الذي تكتبه اللوحة أو ورقة الفرع على الجهاز (localStorage.tz_stkav)، والورقة نفسها بلا اتصال.
import {catCodes,catCode,catColors,catSizes,catUpc} from "./cat.js";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=x=>Number.isFinite(+x)?+x:0;
const g=id=>document.getElementById(id);
const nk=s=>String(s==null?"":s).toUpperCase().replace(/\s+/g,"");
const lc=s=>String(s==null?"":s).trim().toLowerCase();
const inp=(i,k)=>document.querySelector(`#rs input[data-i="${i}"][data-k="${k}"]`);
const LV=[["a0","غير متوفر","غير متوفر في المستودع"],["a1","كمية قليلة","كمية قليلة في المستودع"],["a2","متوفر","متوفر في المستودع"]];
let AV=null,META=null,TT=0;
function loadLv(){AV=null;META=null;try{const o=JSON.parse(localStorage.getItem("tz_stkav")||"null");if(!o||!o.c||typeof o.c!=="object")return;const m=new Map();Object.keys(o.c).forEach(c=>{const src=o.c[c],x={};if(src&&typeof src==="object")Object.keys(src).forEach(k=>{x[lc(k)]=N(src[k])});m.set(nk(c),x)});AV=m;META={v:o.v,to:o.to}}catch(e){}}
function levelOf(k,c,z){if(!AV)return null;const o=AV.get(nk(k));if(!o)return null;const v=o[lc(c)+"|"+lc(z)];return v===undefined?null:v}
const X={toast(t){let el=g("fdx-toast");if(!el){el=document.createElement("div");el.id="fdx-toast";el.setAttribute("role","status");document.body.appendChild(el)}el.textContent=t;el.className="on";clearTimeout(TT);TT=setTimeout(()=>{el.className=""},3200)}};
{const s=document.createElement("style");s.textContent=`#stfd{display:none;position:fixed;inset:0;z-index:88;background:rgba(0,0,0,.55);padding:14px;align-items:center;justify-content:center}#stfd.on{display:flex}#stfd .fdx-p{width:100%;max-width:900px;height:min(760px,calc(100dvh - 28px));display:flex;flex-direction:column;background:var(--bg,#ebe0d1);color:var(--ink,#2a1d2c);border-radius:18px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.4)}#stfd .fdx-h{display:flex;align-items:center;gap:12px;padding:13px 18px;background:#5f3a59;color:#fff}#stfd .fdx-h div{flex:1;min-width:0}#stfd .fdx-h b{display:block;font-size:18px}#stfd .fdx-h small{display:block;font-size:13px;opacity:.88}#stfd .fdx-x{font:inherit;background:transparent;color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:10px;width:40px;height:36px;cursor:pointer}#stfd .fdx-s{padding:11px 16px;background:var(--card,#fffaf3);border-bottom:1px solid var(--line,#e3d5c3)}#stfd .fdx-s input{width:100%;font:inherit;font-size:16px;border:2px solid #8a5a83;border-radius:12px;background:var(--card,#fffaf3);color:var(--ink);padding:9px 13px}#stfd .fdx-b{flex:1;min-height:0;display:flex}#stfd .fdx-r{flex:none;width:240px;overflow-y:auto;background:var(--card,#fffaf3);border-inline-end:1px solid var(--line,#e3d5c3)}#stfd .fdx-r[hidden]{display:none}#stfd .fdx-r button{display:block;width:100%;font:inherit;text-align:start;background:transparent;color:var(--ink);border:0;border-bottom:1px solid var(--line,#e3d5c3);padding:9px 14px;cursor:pointer;line-height:1.4}#stfd .fdx-r button b{display:block;font-size:15px}#stfd .fdx-r button small{display:block;color:var(--mut);font-size:12.5px}#stfd .fdx-r button.on{background:#8a5a83;color:#fff}#stfd .fdx-r button.on small{color:rgba(255,255,255,.85)}#stfd .fdx-r i{display:block;font-style:normal;color:var(--mut);font-size:13px;padding:12px 14px;line-height:1.7}#stfd .fdx-d{flex:1;min-width:0;overflow-y:auto;padding:12px 14px}#stfd .fdx-e{padding:50px 20px;text-align:center;color:var(--mut);line-height:1.9}#stfd .fdx-t b{display:block;font-size:17px}#stfd .fdx-t small{display:block;color:var(--mut);font-size:13px;margin-bottom:9px}#stfd .fdx-c{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px}#stfd .fdx-c button{font:inherit;font-size:13px;font-weight:700;border:1px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);color:var(--ink);border-radius:999px;padding:3px 14px;cursor:pointer}#stfd .fdx-c button.on{background:#8a5a83;border-color:#8a5a83;color:#fff}#stfd .fdx-c i{font-style:normal;background:#e9ecd9;color:#3f4a22;border-radius:999px;padding:0 7px;font-size:12px;margin-inline-start:6px}#stfd .fdx-w{border:1px solid var(--line,#e3d5c3);border-radius:12px;overflow:hidden;background:var(--card,#fffaf3)}#stfd table{width:100%;border-collapse:collapse;table-layout:fixed}#stfd th{background:var(--soft,#f6eee3);color:var(--mut);font-size:12.5px;font-weight:700;padding:8px 12px;border-bottom:1px solid var(--line,#e3d5c3);text-align:center}#stfd td{padding:4px 12px;border-bottom:1px solid var(--line,#e3d5c3);text-align:center;height:42px}#stfd th:first-child,#stfd td.cn{text-align:start}#stfd tr:last-child td{border-bottom:0}#stfd tr.g1 td{border-top:3px solid var(--line,#e3d5c3)}#stfd tbody tr:first-child td{border-top:0}#stfd td.cn{color:var(--mut)}#stfd tr.g1 td.cn,#stfd tr.f td.cn{color:var(--ink);font-weight:800}#stfd td b{font-size:15px}#stfd .lv{display:inline-block;font-size:12px;font-weight:800;border-radius:7px;padding:3px 9px;white-space:nowrap}#stfd .lvn{color:var(--mut)}#stfd .lv.a2{background:#e9ecd9;color:#3f4a22}#stfd .lv.a1{background:#fff1d6;color:#8a5a00}#stfd .lv.a0{background:#f8d9d5;color:#8a2218}#stfd td input{width:100%;max-width:88px;font:inherit;font-size:16px;font-weight:800;text-align:center;border:1.5px solid var(--line,#e3d5c3);border-radius:9px;padding:4px;background:var(--field,#f2e9dd);color:var(--ink)}#stfd td small{display:block;font-size:11.5px;color:#8a5a00;line-height:1.3}#stfd tr.f td{background:#e9ecd9}#stfd tr.f td input{background:var(--card,#fffaf3);border-color:#6f7d45}#stfd .fdx-m{margin:9px 2px 0;color:var(--mut);font-size:12.5px;line-height:1.7}#stfd .fdx-f{display:flex;align-items:center;gap:12px;padding:11px 16px;background:var(--card,#fffaf3);border-top:1px solid var(--line,#e3d5c3)}#stfd .fdx-f span{flex:1;font-size:14px}#stfd .fdx-ok{font:inherit;font-weight:800;background:#8a5a83;color:#fff;border:0;border-radius:12px;padding:10px 22px;cursor:pointer}#stfd .fdx-ok:disabled{opacity:.45}@media (max-width:640px){#stfd{padding:0}#stfd .fdx-p{height:100dvh;max-width:none;border-radius:0}#stfd .fdx-b{flex-direction:column}#stfd .fdx-r{width:auto;max-height:124px;border:0;border-bottom:1px solid var(--line,#e3d5c3)}#stfd th,#stfd td{padding-inline:7px}#stfd .fdx-d{padding:10px}}:where([data-theme=dark]) #stfd .lv.a2,:where([data-theme=dark]) #stfd .fdx-c i{background:#3f4a22;color:#b9c68a}:where([data-theme=dark]) #stfd .lv.a1{background:#3a2a08;color:#f6c770}:where([data-theme=dark]) #stfd .lv.a0{background:#40191a;color:#f1a5a0}:where([data-theme=dark]) #stfd tr.f td{background:#262a1b}:where([data-theme=dark]) #stfd td small{color:#f6c770}#fdx-toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:95;background:#2a1d2c;color:#fff;border-radius:10px;padding:9px 18px;font-weight:700;font-size:14px;max-width:92vw;opacity:0;pointer-events:none;transition:opacity .2s}#fdx-toast.on{opacity:1}@media print{#fnb,#stfd,#fdx-toast{display:none!important}}`;document.head.appendChild(s)}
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
function openFind(){loadLv();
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
    X.toast(`🔎 أُضيفت الأسطر إلى الورقة: ${res.a+res.u}`);
    const rs=g("rs");if(rs)rs.scrollIntoView({block:"start",behavior:"smooth"})}}

/** يُنادى من sheet.html بعد تحميل الكتالوج */
export function initShFind(){loadLv();findBtn()}
addEventListener("storage",e=>{if(e.key==="tz_stkav")loadLv()});
