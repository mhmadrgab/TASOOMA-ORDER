// 📦 استلام الحاويات بلا تفاصيل (18 نوفمبر 2026، محمد: "لو اتقفل علينا مديول أوامر الشراء هنقدر ندخل نستلم البضاعة؟" ← "أيوه، اعملها").
// لمن حُجب عنه قسم أوامر الشراء وأذن له مالك النظام بالاستلام (cfg/lock.po.rcv، زر 📦 في جدول «الأقسام الخاصة»).
// الشاشة لا تقرأ أمر الشراء نفسه (القواعد تمنع): تأتيها قائمة آمنة من الدالة po_rcv_list() فيها ما يلزم للاستلام فقط
// (المورد، الوصف، عدد الحاويات وأرقامها، الميناء، الأصناف والكميات، المرحلة) — بلا قيمة ولا مرفقات ولا ملاحظات الأمر.
// (v348، محمد: «استلام مبدئي وبعد كدا تأكيد الاستلام») خطوتان كما في po.js:
//   1) استلام مبدئي: po/{id} = {st:"pre", pre:{at,note?,ts,e,n}, upd, att?}   2) تأكيد: {st:"wh", rcv:{at(=pre.at),ok,q?,note?,ts,e,n}, upd, att?}
//   rcv.q = الكمية المستلمة لكل سطر في it بنفس الترتيب. جدول الكميات (rq*) هنا وتستعمله po.js أيضاً.
// وصور الاستلام في poatt/{id}/x/{ax+1..10} (ax = آخر رقم مرفق موجود، يأتي من القائمة لأن المرفقات نفسها لا تُقرأ).
// القائمة ليست لحظية (دالة لا سماع): تتحدّث عند فتح التبويب، وكل 3 دقائق والتبويب ظاهر، وبزر «تحديث».
import {doc,updateDoc,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {E} from "./cust.js";
import {catTxt} from "./cat.js";
import {fltNew,fltOn,fltHit,fltBar} from "./tzflt.js";
// (v441) الفلتر الموحّد FR: بحث (القادمة والمستلمة) + فترة الاستلام (المستلمة فقط)
const FR=fltNew();const frT=r=>[r.no,r.supn,r.desc,r.ref,r.bl,r.cnos,r.ctype,r.rcv&&r.rcv.n];
import {multiPick,saveExtras,PO_FILE_MAX} from "./att.js";
const N=x=>Number.isFinite(+x)?+x:0;
const g=id=>document.getElementById(id);
const DAY=864e5;
const dstr=t=>N(t)?new Date(N(t)).toLocaleDateString("en-CA"):"";
const dms=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||""))?new Date(v+"T12:00:00").getTime():0;
const today=()=>new Date().toLocaleDateString("en-CA");
let X=null,RQ=null,RQI="",L=[],LOADED=false,LOADING=false,ERR="",AT=0,OPEN=new Set(),PK=null,RK=true,busy=false,tm=null,wired=false;
const STG={pre:["📥","استلام مبدئي"],out:["🚚","متجه إلى المستودع"],cust:["📋","التخليص الجمركي"],port:["⚓","وصل ميناء الوصول"],ship:["🚢","تم الشحن (في البحر)"]};
/* ---------- (v348) جدول الكميات المستلمة: مشترك بين «استلام الحاويات» وأوامر الشراء ---------- */
const toEn=s=>String(s==null?"":s).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const fm=n=>N(n).toLocaleString("en-US");
const RQ_CSS=`.prq{margin-top:12px}.prq [hidden]{display:none!important}
.prq-s{position:sticky;top:0;z-index:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;background:var(--card);padding:6px 0}.prq-s.prq-st{position:static}
.prq-s>div{background:var(--field,#f2e9dd);border-radius:12px;padding:6px 4px;text-align:center;min-width:0}.prq-s small{display:block;font-size:12px;color:var(--mut)}.prq-s b{font-size:18px;font-variant-numeric:tabular-nums}
.prq-s .prq-bad b{color:#c4362b}.prq-s .prq-up b{color:#8a5a00}[data-theme=dark] .prq-s .prq-bad b{color:#ec8070}[data-theme=dark] .prq-s .prq-up b{color:#f6c770}
.prq-l{display:grid;gap:6px;margin-top:6px}
.prq-r{display:grid;grid-template-columns:minmax(0,1fr) 62px 96px;gap:4px 10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px 10px}
.prq-r.prq-df{border-color:#c4362b;background:color-mix(in srgb,#c4362b 7%,var(--card))}
.prq-d{min-width:0;overflow-wrap:anywhere;line-height:1.45}.prq-d b{font-size:15px}.prq-d small{display:block;color:var(--mut);font-size:13px}
.prq-o{text-align:center}.prq-o small{display:block;color:var(--mut);font-size:12px}.prq-o b{font-size:16px;font-variant-numeric:tabular-nums}
#pom .prq-r input,#prm .prq-r input{text-align:center;padding:8px 4px;min-height:44px;font-size:16px;font-weight:700}
.prq-f{grid-column:1/-1;font-style:normal;font-size:13px;font-weight:700;color:#c4362b}[data-theme=dark] .prq-f{color:#ec8070}
.prq-w{margin:8px 0 0;padding:8px 12px;border-radius:12px;background:color-mix(in srgb,#d99a1c 14%,transparent);font-size:14px;line-height:1.6}
.prq-rs{font:inherit;font-weight:700;border:0;background:none;color:inherit;text-decoration:underline;cursor:pointer;min-height:44px}
.prq-h{margin:10px 0 4px;font-size:14px;color:var(--mut);line-height:1.6}`;
const rqCss=()=>{if(!g("prq-css")){const st=document.createElement("style");st.id="prq-css";st.textContent=RQ_CSS;document.head.appendChild(st)}};
// ملخّص المطلوب والمستلم: o مطلوب · r مستلم · s عجز · x زيادة · n أسطر فيها فرق
export function rqSum(it,q){const R={o:0,r:0,s:0,x:0,n:0};(Array.isArray(it)?it:[]).forEach((l,i)=>{const a=N(l.q),b=N(q[i]),d=b-a;R.o+=a;R.r+=b;if(d<0)R.s-=d;if(d>0)R.x+=d;if(d)R.n++});return R}
const rqSumHtml=R=>`<div><small>المطلوبة</small><b>${fm(R.o)}</b></div><div><small>المستلمة</small><b>${fm(R.r)}</b></div><div class="${R.s?"prq-bad":""}"><small>العجز</small><b>${fm(R.s)}</b></div><div class="${R.x?"prq-up":""}"><small>الزيادة</small><b>${fm(R.x)}</b></div>`;
export const rqBox=(it,q)=>{rqCss();return `<div class="prq"><div class="prq-s prq-st" style="background:none">${rqSumHtml(rqSum(it,q))}</div></div>`};
const rqVal=v=>{const t=toEn(v).replace(/[,٬\s]/g,"");return /^\d{1,8}$/.test(t)&&+t<=1e7?+t:null};
// ما كُتب ولم يُحفظ يبقى على الجهاز (عدّ حاوية كاملة قد يأخذ وقتاً، والصفحة قد تُغلق)، ويُمسح بعد التأكيد
const rqKey=(id,me)=>"tz_rq_"+me+"_"+id;
const rqOld=(key,it)=>{try{const o=JSON.parse(localStorage.getItem(key)||"null");return o&&o.k===JSON.stringify(it)&&Array.isArray(o.q)&&o.q.length===it.length?o.q:null}catch(e){return null}};
export const rqClear=(id,me)=>{try{localStorage.removeItem(rqKey(id,me))}catch(e){}};
// يرسم الجدول في el ويرجع {sum(), read()}. read() = [كميات] أو null (ويقف على أول سطر ناقص)
export function rqMount(el,it,id,me,toast){
 rqCss();const key=rqKey(id,me),old=rqOld(key,it),V=it.map((l,i)=>old?String(old[i]):String(N(l.q)));
 el.className="prq";
 el.innerHTML=`<p class="prq-h">الكمية المطلوبة مكتوبة في كل سطر. عدّل الأسطر التي وصلت بكمية مختلفة فقط، واكتب 0 لما لم يصل.</p>${old?`<p class="prq-w"><span>استُرجعت الكميات التي كتبتها قبل إغلاق النافذة.</span> <button type="button" class="prq-rs">البدء من جديد</button></p>`:""}<div class="prq-s"></div>${it.length>8?`<input type="search" class="prq-q" placeholder="بحث بالكود أو اللون أو المقاس" aria-label="بحث في الأصناف">`:""}
 <div class="prq-l">${it.map((l,i)=>{const d=[l.cl?`<span data-notr>${E(l.cl)}</span>`:"",l.z?`<bdi dir="ltr" data-notr>${E(l.z)}</bdi>`:"",N(l.k)?`<span>الحاوية</span> ${N(l.k)}`:"",l.n?`<span data-notr>${E(l.n)}</span>`:""].filter(Boolean).join(" · ");
  return `<div class="prq-r" data-i="${i}"><div class="prq-d"><b><bdi dir="ltr" data-notr>${E(l.c||"—")}</bdi></b>${d?`<small>${d}</small>`:""}</div><span class="prq-o"><small>المطلوبة</small><b>${fm(l.q)}</b></span><span class="prq-o"><small>المستلمة</small><input inputmode="numeric" autocomplete="off" maxlength="9" dir="ltr" data-rq="${i}" aria-label="الكمية المستلمة" value="${E(V[i])}"></span><em class="prq-f" hidden></em></div>`}).join("")}</div><p class="prq-w prq-dfw" hidden>⚠️ <span>يوجد فرق في الكميات، فيُسجَّل الاستلام «بملاحظات» تلقائياً.</span></p>`;
 const rows=[...el.querySelectorAll(".prq-r")],nums=()=>V.map(rqVal),sum=()=>rqSum(it,nums());
 const row=i=>{const v=rqVal(V[i]),d=v==null?null:v-N(it[i].q),r=rows[i],f=r.querySelector(".prq-f");r.classList.toggle("prq-df",d!==0);f.hidden=d===0;f.innerHTML=v==null?"اكتب الكمية المستلمة":d<0?`<span>العجز</span> ${fm(-d)}`:`<span>الزيادة</span> ${fm(d)}`};
 const tot=()=>{const R=sum();el.querySelector(".prq-s").innerHTML=rqSumHtml(R);el.querySelector(".prq-dfw").hidden=!R.n};
 let t2=null;const keep=()=>{clearTimeout(t2);t2=setTimeout(()=>{if(!el.isConnected)return;try{if(sum().n)localStorage.setItem(key,JSON.stringify({k:JSON.stringify(it),q:V}));else localStorage.removeItem(key)}catch(e){}},250)};
 el.oninput=e=>{const t=e.target;if(t.dataset.rq!=null){const i=+t.dataset.rq;V[i]=t.value;row(i);tot();keep();return}
  if(t.classList.contains("prq-q")){const q=toEn(t.value).trim().toLowerCase();rows.forEach((r,i)=>{const l=it[i];r.hidden=!!q&&[l.c,l.cl,l.z,l.n].filter(Boolean).join(" ").toLowerCase().indexOf(q)<0})}};
 el.onclick=e=>{const t=e.target;if(t.dataset&&t.dataset.rq!=null&&t.select)t.select();if(t.classList.contains("prq-rs")){clearTimeout(t2);rqClear(id,me);rqMount(el,it,id,me,toast)}};
 el.onkeydown=e=>{if(e.key!=="Enter"||e.target.dataset.rq==null)return;e.preventDefault();const L2=rows.filter(r=>!r.hidden),nx=L2[L2.indexOf(e.target.closest(".prq-r"))+1];if(nx){const x=nx.querySelector("input");x.focus();x.select()}};
 el.__rq={sum,read:()=>{const q=nums(),b=q.findIndex(x=>x==null);if(b<0)return q;rows[b].hidden=false;toast("السطر رقم "+(b+1)+": اكتب الكمية المستلمة (0 إن لم يصل شيء)");rows[b].querySelector("input").focus();return null}};
 rows.forEach((r,i)=>row(i));tot();
 return {sum:()=>el.__rq.sum(),read:()=>el.__rq.read()};
}
const PRC_CSS=`.prc-hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 4px}.prc-hd h3{margin:0}.prc-hd .bt{margin-inline-start:auto}
.prc-c{--c:#8a5a83;border:1px solid var(--line);border-radius:18px;padding:16px 18px;margin-top:12px;background:var(--card);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 20px;align-items:center}
.prc-c.s-out{--c:#6f7d45}.prc-c.s-pre{--c:#8a5a00}.prc-c.s-cust,.prc-c.s-port{--c:#8a5a00}.prc-c.s-ship{--c:#1c4f86}
.prc-top{min-width:0;display:grid;gap:4px}.prc-top b{font-size:18px;line-height:1.4}.prc-top .prc-no{justify-self:start;color:var(--mut);font-size:14px}
.prc-sg{justify-self:end;display:inline-flex;align-items:center;gap:7px;font-size:14px;font-weight:700;line-height:1.4;border-radius:999px;padding:5px 13px;color:var(--c);color:color-mix(in srgb,var(--c) 70%,var(--ink));background:var(--field);background:color-mix(in srgb,var(--c) 14%,var(--card))}
[data-theme=dark] .prc-sg{color:color-mix(in srgb,var(--c) 45%,var(--ink));background:color-mix(in srgb,var(--c) 28%,var(--card))}
.prc-tr{grid-column:1/-1;display:flex;gap:4px;align-items:center}.prc-tr i{flex:1;height:5px;border-radius:9px;background:var(--line)}.prc-tr i.prc-on{background:var(--c)}.prc-tr i.prc-cur{height:9px}
.prc-m{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px 18px;font-size:15px;line-height:1.5}.prc-m>span{min-width:0;overflow-wrap:anywhere}.prc-m .prc-w{grid-column:1/-1}.prc-m span b{font-weight:700}.prc-m small{color:var(--mut);font-size:13px;display:block}
.prc-c .prc-it{grid-column:1/-1;margin-top:0}
.prc-ac{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap}.prc-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:8px 18px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;font:inherit;font-weight:700;font-size:15px;cursor:pointer}
.prc-b.prc-go{background:#6f7d45;border-color:#6f7d45;color:#fff}.prc-c:not(.s-out):not(.s-pre) .prc-b.prc-go{background:var(--card);color:var(--ink);border-color:var(--line)}.prc-b:disabled{opacity:.6;cursor:progress}
@media (max-width:620px){.prc-c{padding:14px;grid-template-columns:minmax(0,1fr)}.prc-sg{justify-self:start}.prc-m{grid-template-columns:repeat(2,minmax(0,1fr))}.prc-ac .prc-b{flex:1 1 100%}.prc-ac .prc-go{order:-1}}
.prc-it{margin-top:12px;overflow:auto}.prc-it table{border-collapse:collapse;width:100%;min-width:420px;font-size:14px}
.prc-it th,.prc-it td{border-bottom:1px solid var(--line);padding:7px 8px;text-align:start}.prc-it th{color:var(--mut);font-size:13px;font-weight:700}.prc-it td.q{font-weight:800}
.prc-dn{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;border-bottom:1px dashed var(--line);padding:9px 0;font-size:14px}.prc-dn:last-child{border-bottom:0}.prc-dn small{color:var(--mut)}
.prc-e{text-align:center;color:var(--mut);padding:26px 10px;line-height:2}
#prm{display:none;position:fixed;inset:0;z-index:82;background:rgba(0,0,0,.55);overflow:auto;padding:16px}#prm.on{display:block}
#prm>.mk{max-width:600px;margin:4vh auto;background:var(--card);color:var(--ink);border-radius:20px;padding:18px;box-shadow:0 30px 80px rgba(0,0,0,.35)}
#prm h3{margin:0 0 12px;font-size:20px}#prm label{display:block;font-size:14px;color:var(--mut);margin:12px 0 5px}
#prm input,#prm textarea{font:inherit;width:100%;border:1.5px solid var(--line);background:var(--field,#f2e9dd);color:var(--ink);border-radius:12px;padding:10px 12px;min-width:0}
#prm textarea{min-height:76px;resize:vertical}#prm .chs{display:flex;flex-wrap:wrap;gap:6px}
#prm .chs button{font:inherit;font-size:14px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 12px;cursor:pointer}
#prm .chs button.on{background:var(--ink);color:var(--card);border-color:var(--ink)}
#prm .act{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}#prm .act .prc-go{flex:1 1 200px}#prm .chs button{min-height:44px}`;
const css=()=>{if(!g("prc-css")){const st=document.createElement("style");st.id="prc-css";st.textContent=PRC_CSS;document.head.appendChild(st)}};
async function load(silent){
 if(!X||LOADING)return;LOADING=true;if(!silent&&X.active())X.redraw();
 try{const r=await withTimeout(X.db.c.rpc("po_rcv_list"),15000);if(!X)return;if(r&&r.error)throw r.error;
  L=Array.isArray(r&&r.data)?r.data:[];ERR=r&&r.data===null?"no":"";LOADED=true;AT=Date.now()}
 catch(e){if(!X)return;ERR="fail"}
 LOADING=false;if(X.badge)X.badge();if(X.active())X.redraw();
}
const itSum=r=>{const it=Array.isArray(r.it)?r.it:[];return {cnt:it.length,q:it.reduce((a,x)=>a+N(x.q),0)}};
function itTable(r){const it=Array.isArray(r.it)?r.it:[],hasK=it.some(x=>N(x.k)>0),hasN=it.some(x=>x.n);
 return `<div class="prc-it"><table><thead><tr><th>#</th><th>الكود</th><th>اللون</th><th>المقاس</th><th>الكمية</th>${hasK?"<th>الحاوية</th>":""}${hasN?"<th>ملاحظات</th>":""}</tr></thead><tbody>${it.map((x,i)=>`<tr><td>${i+1}</td><td><bdi dir="ltr" data-notr>${E(x.c||"")}</bdi></td><td data-notr>${E(x.cl||"—")}</td><td data-notr>${E(x.z||"—")}</td><td class="q">${N(x.q)}</td>${hasK?`<td>${N(x.k)||"—"}</td>`:""}${hasN?`<td data-notr>${E(x.n||"")}</td>`:""}</tr>`).join("")}</tbody></table></div>`}
function card(r){const sg=STG[r.st]||["📦",""],s=itSum(r),op=OPEN.has(r.id);
 const st=["ship","port","cust","out","pre","wh"],at=st.indexOf(r.st);
 return `<article class="prc-c s-${E(r.st)}"><div class="prc-top"><b><bdi data-notr>${E(r.supn||"")}</bdi></b><bdi dir="ltr" class="prc-no">${E(r.no||"")}</bdi></div><span class="prc-sg">${sg[0]} <span>${sg[1]}</span></span>
 <div class="prc-tr" aria-hidden="true">${st.map((x,k)=>`<i class="${k<=at?"prc-on":""}${k===at?" prc-cur":""}"></i>`).join("")}</div>
 <div class="prc-m">${r.desc?`<span class="prc-w"><small>البضاعة</small><span data-notr>${E(r.desc)}</span></span>`:""}<span><small>الحاويات</small><b>${Math.max(1,N(r.cn))} × <bdi dir="ltr">${E(r.ctype||"")}</bdi></b></span>${r.pod?`<span><small>ميناء الوصول</small><span data-notr>${E(r.pod)}</span></span>`:""}${r.eta?`<span><small>الوصول المتوقع</small><bdi dir="ltr">${E(r.eta)}</bdi></span>`:""}${r.cnos?`<span class="prc-w"><small>أرقام الحاويات</small><bdi dir="ltr" data-notr>${E(r.cnos)}</bdi></span>`:""}${r.st==="pre"&&r.pre?`<span class="prc-w"><small>استلام مبدئي</small><bdi dir="ltr">${dstr(r.pre.at)}</bdi>${r.pre.n?` · <span data-notr>${E(r.pre.n)}</span>`:""}${r.pre.note?` · <span data-notr>${E(r.pre.note)}</span>`:""}</span>`:""}</div>
 ${op&&s.cnt?itTable(r):""}
 <div class="prc-ac"><button class="prc-b prc-go" data-prc="rcv" data-id="${E(r.id)}" type="button">${r.st==="pre"?"✅ <span>تأكيد الاستلام</span>":"📥 <span>استلام مبدئي</span>"}</button>${s.cnt?`<button class="prc-b" data-prc="it" data-id="${E(r.id)}" type="button" aria-expanded="${op}">📋 ${op?"إخفاء الأصناف":`الأصناف (${s.cnt} صنف · ${s.q} قطعة)`}</button><button class="prc-b" data-prc="txt" data-id="${E(r.id)}" type="button">📄 ملف نصي TXT</button>`:""}</div></article>`}
export function poRcvView(){
 if(!X)return "";css();
 if(LOADED&&!LOADING&&Date.now()-AT>60000)setTimeout(()=>load(true),0);// فُتح التبويب والقائمة قديمة: نحدّثها في الخلفية
 const fo=fltOn(FR),open=L.filter(r=>r.st!=="wh"&&fltHit(Object.assign({},FR,{f:"",t:""}),{t:frT(r)})&&!(fo&&(FR.f||FR.t))),done=L.filter(r=>r.st==="wh"&&fltHit(FR,{t:frT(r),d:r.rcv&&r.rcv.at}));
 const body=!LOADED&&ERR!=="fail"?`<div class="prc-e">⏳ جاري تحميل الحاويات…</div>`
  :ERR==="fail"&&!LOADED?`<div class="prc-e">تعذّر تحميل الحاويات. تأكد من الاتصال ثم أعد المحاولة.<br><button class="bt p" data-prc="reload" type="button">إعادة المحاولة</button></div>`
  :ERR==="no"?`<div class="prc-e">لم يعد استلام الحاويات متاحاً لحسابك. راجع مالك النظام.</div>`
  :open.length?open.map(card).join(""):fo?`<div class="prc-e">لا حاويات قادمة بهذا الفلتر</div>`:`<div class="prc-e">📦<br>لا توجد حاويات قادمة الآن.<br>عند شحن حاوية ستظهر هنا، ويصلك إشعار عند وصولها الميناء وعند توجهها إلى المستودع.</div>`;
 return `<div class="pan prc"><div class="prc-hd"><h3>📦 استلام الحاويات</h3><button class="bt s" data-prc="reload" type="button" ${LOADING?"disabled":""}>${LOADING?"⏳":"🔄"} تحديث</button></div>
 <p class="off" style="margin:0;font-size:14px;line-height:1.8">تظهر هنا الحاويات القادمة إلى المستودع وما يلزم لاستلامها. عند وصول الحاوية اضغط «استلام مبدئي»، وبعد العدّ والمطابقة اكتب الكميات واضغط «تأكيد الاستلام».</p>
 ${LOADED&&L.length?fltBar("prc",FR,{ph:"ابحث برقم الأمر أو المورد أو رقم الحاوية أو البوليصة",d:"تاريخ الاستلام"},()=>{if(X&&X.redraw)X.redraw()}):""}${body}</div>
 ${done.length?`<div class="pan" style="margin-top:12px"><h3 style="margin:0 0 6px">استُلمت مؤخراً</h3>${done.map(r=>`<div class="prc-dn"><span>✅</span><b>🏭 <bdi data-notr>${E(r.supn||"")}</bdi></b><bdi dir="ltr" class="off">${E(r.no||"")}</bdi><span>${Math.max(1,N(r.cn))} × <bdi dir="ltr">${E(r.ctype||"")}</bdi></span><small><bdi dir="ltr">${dstr(r.rcv&&r.rcv.at)}</bdi>${r.rcv&&r.rcv.n?` · <span data-notr>${E(r.rcv.n)}</span>`:""}${r.rcv&&r.rcv.ok===false?" · ⚠️ بملاحظات":""}</small></div>`).join("")}</div>`:""}`;
}
// ---------- نافذة التأكيد ----------
function box(){let m=g("prm");if(!m){m=document.createElement("div");m.id="prm";m.addEventListener("click",e=>{if(e.target===m)closeM()});document.body.appendChild(m)}return m}
function closeM(){const m=g("prm");if(m){m.className="";m.innerHTML=""}PK=null;RQ=null;RQI="";busy=false}
function rcvForm(id){const r=L.find(x=>x.id===id);if(!r||!X||r.st==="wh")return;css();RK=true;const fin=r.st==="pre",its=Array.isArray(r.it)?r.it:[];
 const slots=Math.max(0,10-Math.max(1,N(r.ax))),m=box();
 m.innerHTML=`<div class="mk"><h3>${fin?"✅ <span>تأكيد الاستلام في المستودع</span>":"📥 <span>استلام مبدئي</span>"}</h3><p style="margin:0;color:var(--mut)"><bdi dir="ltr">${E(r.no||"")}</bdi> · 🏭 <bdi data-notr>${E(r.supn||"")}</bdi> · 📦 ${Math.max(1,N(r.cn))} × ${E(r.ctype||"")}${r.cnos?` · <bdi dir="ltr">${E(r.cnos)}</bdi>`:""}</p>
 ${fin?`<p style="margin:8px 0 0">📥 <span>استلام مبدئي</span>: <bdi dir="ltr">${dstr(r.pre&&r.pre.at)}</bdi>${r.pre&&r.pre.n?` · <span data-notr>${E(r.pre.n)}</span>`:""}${r.pre&&r.pre.note?` · <span data-notr>${E(r.pre.note)}</span>`:""}</p>${its.length?`<div id="prc-rq"></div>`:`<p class="prq-w">لم تُكتب أصناف في هذا الأمر، فيُؤكَّد بلا كميات.</p>`}
 <label>حالة البضاعة</label><div class="chs" id="prc-rk"><button type="button" data-k="1" class="on">✅ سليمة</button><button type="button" data-k="0">⚠️ بملاحظات</button></div>`
 :`<p style="margin:8px 0 0;color:var(--mut);line-height:1.7">يُسجَّل وصول الحاوية الآن. بعد العدّ والمطابقة تُكتب الكميات ويُؤكَّد الاستلام.</p><label>تاريخ الوصول للمستودع *</label><input id="prc-ra" type="date" value="${today()}" max="${today()}">`}
 <label>ملاحظة</label><textarea id="prc-rn" maxlength="500" placeholder="مثلاً: كرتونتان تالفتان، أو نقص في الكمية"></textarea>
 ${slots?`<label>صور الاستلام (اختياري)</label><div id="prc-rp"></div>`:""}
 <div class="act"><button class="prc-b prc-go" data-prc="save" data-id="${E(id)}" type="button">${fin?"تأكيد الاستلام":"حفظ الاستلام المبدئي"}</button><button class="prc-b" data-prc="close" type="button">رجوع</button></div></div>`;
 m.className="on";
 PK=slots?multiPick(g("prc-rp"),{w:1600,cap:280000,max:Math.min(9,slots),fmax:PO_FILE_MAX,toast:X.toast}):null;
 RQ=null;RQI=fin?JSON.stringify(its):"";if(fin&&its.length)RQ=rqMount(g("prc-rq"),its,id,X.me.e,X.toast);
 if(g("prc-rk"))g("prc-rk").onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;RK=b.dataset.k==="1";g("prc-rk").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))};
}
async function rcvSave(id){const r=L.find(x=>x.id===id);if(!r||!X||busy)return;if(PK&&PK.busy()){X.toast("انتظر حتى تنتهي الصور");return}
 const fin=RQI!=="";
 if(r.st==="wh"||fin!==(r.st==="pre")){X.toast("تغيّرت حالة الأمر منذ فتح النافذة. أغلقها وافتحها من جديد","er");return}
 if(fin&&JSON.stringify(Array.isArray(r.it)?r.it:[])!==RQI){X.toast("تغيّرت أصناف الأمر منذ فتح النافذة. أغلقها وافتحها من جديد","er");return}
 const note=g("prc-rn").value.trim().slice(0,500),now=Date.now(),by={ts:now,e:X.me.e,n:String(X.me.n||X.me.e).slice(0,60)};let patch,T;
 if(fin){const q=RQ?RQ.read():null;if(RQ&&!q)return;const df=RQ?RQ.sum().n:0;
  if(!RK&&!note&&!df){X.toast("اكتب الملاحظات");g("prc-rn").focus();return}
  const rcv={at:N(r.pre&&r.pre.at),ok:RK&&!df,...by};if(note)rcv.note=note;if(q)rcv.q=q;patch={st:"wh",rcv,upd:now};T="✅ تأكّد الاستلام في المستودع"}
 else{const at=dms(g("prc-ra").value);if(!at||at>now+DAY){X.toast("اختر تاريخ الوصول");return}
  if(at<N(r.dt)){X.toast("التاريخ قبل تاريخ أمر الشراء");return}
  const pre={at,...by};if(note)pre.note=note;patch={st:"pre",pre,upd:now};T="📥 سُجّل الاستلام المبدئي"}
 const ATT=PK?PK.imgs().concat(PK.files()):[],btn=document.querySelector('[data-prc="save"]');
 const lbl=btn?btn.textContent:"";busy=true;if(btn){btn.disabled=true;btn.textContent="⏳ جاري الحفظ..."}
 try{await withTimeout(updateDoc(doc(X.db,"po",id),Object.assign(patch,ATT.length?{att:1}:{})),15000);
  if(ATT.length){const bad=await saveExtras(X.db,"poatt",id,ATT,Math.max(1,N(r.ax))+1);/* 📎 (v263) العدد التقريبي (ax = آخر رقم موجود)، ويتصلّح أول ما حد يفتح المرفقات من أوامر الشراء */try{const n=Math.min(10,(N(r.ax)>=2?N(r.ax)-1:0)+ATT.length-bad);if(n>0)await updateDoc(doc(X.db,"po",id),{ac:n,att:1})}catch(e){}if(bad)X.toast(`سُجّل الاستلام، لكن تعذّر رفع ${bad} من الصور`,"er")}
  busy=false;if(X.ping)X.ping([id]);if(fin)rqClear(id,X.me.e);X.toast(T);OPEN.delete(id);closeM();load(true)}
 catch(x){busy=false;if(btn){btn.disabled=false;btn.textContent=lbl}
  const w=await failReason(x);if(X)X.toast(w==="denied"?"غير مسموح. ربما استُلمت الحاوية بالفعل أو تغيّر الإذن. حدّث القائمة":FAIL_MSG[w],"er");if(w==="denied")load(true)}
}
function click(e){const t=e.target.closest("[data-prc]");if(!t||!X)return;const a=t.dataset.prc,id=t.dataset.id;
 if(a==="txt"){/* 📄 (v535) UPC,الكمية */const r=L.find(x=>x.id===id);if(r&&Array.isArray(r.it))catTxt(X.db,r.it.map(x=>({k:x.c,c:x.cl,z:x.z,q:N(x.q)})),r.no||"PO",X.toast);return}
 if(a==="reload")load();
 else if(a==="it"){if(OPEN.has(id))OPEN.delete(id);else OPEN.add(id);X.redraw()}
 else if(a==="rcv")rcvForm(id);
 else if(a==="save")rcvSave(id);
 else if(a==="close")closeM();
}
// ctx: {db, toast, me:{e,n}, redraw(), active(), ping(ids), badge()}
export function initPoRcv(ctx){
 X=ctx;L=[];LOADED=false;ERR="";AT=0;OPEN=new Set();
 if(!wired){wired=true;document.addEventListener("click",click);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&g("prm")&&g("prm").className==="on"&&!busy)closeM()});
  document.addEventListener("visibilitychange",()=>{if(X&&!document.hidden&&Date.now()-AT>60000)load(true)})}
 clearInterval(tm);tm=setInterval(()=>{if(X&&!document.hidden&&X.active()&&!(g("prm")&&g("prm").className==="on"))load(true)},180000);
 load(true);
}
export function stopPoRcv(){clearInterval(tm);tm=null;closeM();X=null;L=[];LOADED=false;LOADING=false;ERR=""}
// الرقم على التبويب: الحاويات المتجهة إلى المستودع، وما ينتظر تأكيد الاستلام
export const poRcvCount=()=>X?L.filter(r=>r.st==="out"||r.st==="pre").length:0;
