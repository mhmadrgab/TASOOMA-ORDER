// 📇 دليل الفروع (v359، 2 ديسمبر 2026، طلب محمد: «عايز أرفع الملف ده لملفات الموظفين ويكون في حرية التعديل عليه وصلاحية التعديل داخل الصلاحيات»)
// قراراته: جدول مستقل أعلى «ملفات الموظفين» بنفس أعمدة ملفه (الفرع، المدير ورقمه، البديل ورقمه، ساعات العمل) ومقسّم بالمنطقة.
//   p.bd «تعديل دليل الفروع» يضيف ويعدّل ويحذف ويستورد ملف إكسل، وp.bv «مشاهدة دليل الفروع» يرى فقط، والأدمن ومالك النظام الكل.
// البيانات brdir/{id} = {g المنطقة, b الفرع, m المدير, mp رقمه, s البديل, sp رقمه, h ساعات العمل, o الترتيب, by, ts}. القواعد في 002_rules.sql (قسم v359).
// النافذة #bdm (في HOLD وOV بـ ui.js)، الكلاسات bdx-، الخصائص data-bdx.
import {collection,doc,onSnapshot,writeBatch,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {sheetTexts} from "./stock.js";// محمّلان أصلاً في لوحة المستودع
import {xlsxBlob} from "./po.js";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const g=id=>document.getElementById(id);
const CSS=`.bdx{margin:0 0 26px;border:1px solid var(--line);border-radius:20px;background:var(--card);padding:16px 18px}.bdx *{box-sizing:border-box}
.bdx>summary{list-style:none;display:flex;align-items:center;gap:10px;flex-wrap:wrap;cursor:pointer;border-radius:12px}.bdx>summary::-webkit-details-marker{display:none}.bdx>summary:focus-visible{outline:3px solid var(--ring);outline-offset:3px}
.bdx-t{flex:1;min-width:200px}.bdx-t h2{margin:0;font-size:21px;line-height:1.4;display:flex;align-items:center;gap:8px}.bdx-t h2::after{content:"▾";font-size:15px;color:var(--mut);transition:transform .2s}.bdx:not([open]) .bdx-t h2::after{transform:rotate(90deg)}.bdx-t p{margin:2px 0 0;color:var(--mut);font-size:14.5px}
.bdx-a{display:flex;gap:8px;flex-wrap:wrap}.bdx-b{font:inherit;font-weight:700;font-size:14.5px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:8px 14px;min-height:42px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.bdx-b:hover{border-color:var(--acc)}.bdx-b:focus-visible,.bdx-q:focus-visible,#bdm button:focus-visible,#bdm input:focus-visible{outline:3px solid var(--ring);outline-offset:1px}.bdx-b.p{background:var(--acc);border-color:var(--acc);color:#fff}.bdx-b.bad{color:#b03a2e;border-color:rgba(176,58,46,.45)}.bdx-b.sm{min-height:34px;padding:4px 11px;font-size:13.5px}.bdx-b:disabled{opacity:.5;cursor:default}
:where([data-theme=dark]) .bdx-b.p{color:#141015}:where([data-theme=dark]) .bdx-b.bad{color:#ef8478}
.bdx-q{font:inherit;color:var(--ink);background:var(--field);border:1.5px solid transparent;border-radius:12px;padding:9px 12px;min-height:42px;width:100%;max-width:420px;margin:14px 0 6px}
.bdx-tw{overflow-x:auto}.bdx-tb{width:100%;border-collapse:collapse;font-size:14.5px}.bdx-tb th{text-align:start;font-size:13px;color:var(--mut);font-weight:600;padding:8px;border-bottom:1px solid var(--line);white-space:nowrap}.bdx-tb td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:middle}
.bdx-tb tr.bdx-g td{background:var(--soft);font-weight:800;font-size:14px;color:var(--mut);padding:7px 10px}.bdx-tb a{color:var(--ink);text-decoration:none;font-variant-numeric:tabular-nums;white-space:nowrap}.bdx-tb a:hover{text-decoration:underline}.bdx-tb .bdx-m{color:var(--mut)}
.bdx-e{padding:26px 16px;border:1.5px dashed var(--line);border-radius:16px;text-align:center;color:var(--mut);line-height:1.9;margin-top:14px}.bdx-e b{display:block;color:var(--ink);font-size:16px}
#bdm{position:fixed;inset:0;z-index:81;display:none;align-items:center;justify-content:center;background:rgba(20,12,20,.55);padding:16px}#bdm.on{display:flex}#bdm *{box-sizing:border-box}
#bdm>div{background:var(--card);color:var(--ink);border-radius:22px;width:min(640px,100%);max-height:94vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.35)}
.bdxm-h{display:flex;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid var(--line)}.bdxm-h h3{margin:0;font-size:19px;flex:1}.bdxm-h button{font:inherit;border:0;background:var(--soft);color:var(--ink);width:44px;height:44px;border-radius:50%;font-size:19px;cursor:pointer}
.bdxm-b{padding:6px 20px 18px;overflow:auto;overscroll-behavior:contain}.bdxm-b label{display:block;font-size:14px;color:var(--mut);margin:13px 0 5px}.bdxm-b input{font:inherit;color:var(--ink);background:var(--field);border:1.5px solid transparent;border-radius:12px;padding:10px 12px;min-height:44px;width:100%}
.bdxm-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}.bdxm-a{display:flex;gap:10px;flex-wrap:wrap;padding:14px 20px;border-top:1px solid var(--line)}.bdxm-a .bdx-b{min-height:44px}.bdxm-er{color:#b03a2e;font-weight:700;font-size:14.5px;margin:12px 0 0}.bdxm-er:empty{display:none}
.bdxm-p{margin:12px 0 0;line-height:1.8}.bdxm-p .bdx-tb{font-size:13.5px}#toast{z-index:99!important}
@media (max-width:620px){.bdx{padding:14px 12px;border-radius:16px}#bdm{padding:0;align-items:flex-end}#bdm>div{border-radius:22px 22px 0 0;max-height:96vh}.bdxm-g{grid-template-columns:minmax(0,1fr)}.bdxm-a .bdx-b{flex:1}
 .bdx-tb.r thead{display:none}.bdx-tb.r,.bdx-tb.r tbody,.bdx-tb.r tr,.bdx-tb.r td{display:block}.bdx-tb.r tr{border-bottom:1px solid var(--line);padding:8px 2px}.bdx-tb.r tr.bdx-g{padding:0;border:0}.bdx-tb.r td{border:0;padding:3px 6px}.bdx-tb.r .bdx-l{display:inline;color:var(--mut);font-size:13px;margin-inline-end:6px}.bdx-tb.r td:empty{display:none}}
.bdx-l{display:none}`;
let X=null,UN=[],ROWS=[],READY=false,OPEN=true,Q="",FM=null,BUSY=false;
export function initBd(ctx){
 stopBd();X=ctx;if(!g("bdx-css")){const s=document.createElement("style");s.id="bdx-css";s.textContent=CSS;document.head.appendChild(s)}
 document.addEventListener("click",onClick);document.addEventListener("input",onInput);document.addEventListener("keydown",onKey);document.addEventListener("change",onChange);document.addEventListener("toggle",onToggle,true);
 UN.push(onSnapshot(collection(X.db,"brdir"),s=>{READY=true;ROWS=s.docs.map(d=>Object.assign({id:d.id},d.data())).sort(byO);paint()},()=>{READY=true;paint()}));
}
export function stopBd(){UN.forEach(f=>{try{f()}catch(e){}});UN=[];ROWS=[];READY=false;Q="";FM=null;BUSY=false;
 document.removeEventListener("click",onClick);document.removeEventListener("input",onInput);document.removeEventListener("keydown",onKey);document.removeEventListener("change",onChange);document.removeEventListener("toggle",onToggle,true);
 const m=g("bdm");if(m)m.remove();X=null}
const byO=(a,b)=>(Number(a.o)||0)-(Number(b.o)||0)||String(a.b).localeCompare(String(b.b),"ar");
function paint(){if(X&&X.redraw&&X.active&&X.active())X.redraw()}
const can=()=>!!(X&&X.can);
// رقم الجوال: يُحفظ أرقاماً فقط (و+ في أوله). الإكسل يحفظ 0565… رقماً فيضيع الصفر (565119751 أو 5.65119751E8) فيُرجَع
export function telOf(v){let s=String(v==null?"":v).replace(/[‎‏‪-‮⁦-⁩]/g,"").trim();if(!s)return "";
 s=s.replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632));
 if(/^\d+(\.\d+)?e\+?\d+$/i.test(s)){const n=Number(s);if(isFinite(n))s=String(Math.round(n))}else if(/^\d+\.0+$/.test(s))s=s.replace(/\.0+$/,"");
 const p=s.charAt(0)==="+";s=s.replace(/\D/g,"");if(!s)return "";if(!p&&/^5\d{8}$/.test(s))s="0"+s;return (p?"+":"")+s}
const telOk=t=>!t||/^\+?\d{5,15}$/.test(t);
const telShow=t=>t?`<a href="tel:${E(t)}" dir="ltr" data-notr>${E(t)}</a>`:"";
const clean=(v,n)=>String(v==null?"":v).replace(/[<>]/g,"").replace(/\s+/g," ").trim().slice(0,n);
const nrm=s=>String(s||"").toLowerCase().replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/\s+/g," ");
function groups(L){const out=[],ix=new Map();L.forEach(r=>{const k=r.g||"";let x=ix.get(k);if(x===undefined){x=out.length;ix.set(k,x);out.push({g:k,L:[]})}out[x].L.push(r)});return out}
// عنوان الخانة نص عادي يظهر على الموبايل فقط (يُترجَم، بخلاف data-l)، ولا يظهر لخانة فارغة
const cell=(l,v,c)=>`<td${c?` class="${c}"`:""}>${v?`<span class="bdx-l">${l}</span>${v}`:""}</td>`;
const nm=v=>v?`<span data-notr>${E(v)}</span>`:"";
export function bdView(){
 if(!X)return "";const ed=can();
 const L=ROWS.filter(r=>!Q||nrm([r.g,r.b,r.m,r.mp,r.s,r.sp,r.h].join(" ")).indexOf(nrm(Q))>=0);
 const body=!READY?`<div class="bdx-e">جارٍ التحميل…</div>`:!ROWS.length?`<div class="bdx-e"><b>لا يوجد دليل بعد</b>${ed?"استورد ملف الإكسل بزر «استيراد من إكسل»، أو أضف الفروع واحداً واحداً.":"لم يُضَف أي فرع إلى الدليل حتى الآن."}</div>`
  :!L.length?`<div class="bdx-e">لا نتائج لهذا البحث</div>`
  :`<div class="bdx-tw"><table class="bdx-tb r"><thead><tr><th>الفرع</th><th>مدير الفرع</th><th>رقم التواصل</th><th>الموظف البديل</th><th>رقم التواصل</th><th>ساعات العمل</th>${ed?"<th></th>":""}</tr></thead><tbody>${groups(L).map(G=>(G.g?`<tr class="bdx-g"><td colspan="${ed?7:6}" data-notr>${E(G.g)}</td></tr>`:"")+G.L.map(r=>`<tr><td><b data-notr>${E(r.b)}</b></td>${cell("مدير الفرع",nm(r.m))}${cell("رقم التواصل",telShow(r.mp))}${cell("الموظف البديل",nm(r.s))}${cell("رقم التواصل",telShow(r.sp))}${cell("ساعات العمل",nm(r.h),"bdx-m")}${ed?`<td><button type="button" class="bdx-b sm" data-bdx="ed" data-i="${E(r.id)}">تعديل</button></td>`:""}</tr>`).join("")).join("")}</tbody></table></div>`;
 return `<details class="bdx"${OPEN?" open":""}><summary><div class="bdx-t"><h2>📇 <span>دليل الفروع</span></h2><p>مدير كل فرع ورقمه، والموظف البديل، وساعات العمل</p></div></summary>
 <div class="bdx-a" style="margin-top:12px">${ed?`<button type="button" class="bdx-b p" data-bdx="new">➕ إضافة فرع</button><button type="button" class="bdx-b" data-bdx="imp">📥 استيراد من إكسل</button>`:""}${ROWS.length?`<button type="button" class="bdx-b" data-bdx="xl">⬇ تنزيل إكسل</button>`:""}${ed?`<input type="file" id="bdx-f" accept=".xlsx,.csv" hidden>`:""}</div>
 ${ROWS.length>6?`<input type="search" class="bdx-q" id="bdx-q" value="${E(Q)}" placeholder="ابحث بالفرع أو الاسم أو الرقم" aria-label="بحث في دليل الفروع" autocomplete="off">`:""}${body}</details>`;
}
// ---------- النافذة ----------
function modal(h){let m=g("bdm");if(!m){m=document.createElement("div");m.id="bdm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-label","دليل الفروع");document.body.appendChild(m)}m.innerHTML=`<div>${h}</div>`;m.classList.add("on");document.body.style.overflow="hidden"}
function closeM(force){if(!FM)return;if(!force&&FM.dirty&&!confirm("إغلاق بلا حفظ؟ ستضيع التعديلات."))return;FM=null;BUSY=false;const m=g("bdm");if(m){m.classList.remove("on");m.innerHTML=""}document.body.style.overflow=""}
const head=t=>`<div class="bdxm-h"><h3>${t}</h3><button type="button" data-bdx="x" aria-label="إغلاق" data-noico>✕</button></div>`;
const err=t=>{const e=g("bdx-er");if(e)e.textContent=t||""};
function form(r){
 FM={k:"row",id:r?r.id:"",o:r?Number(r.o)||0:ROWS.reduce((a,x)=>Math.max(a,Number(x.o)||0),0)+1,dirty:false};r=r||{};
 const gs=[...new Set(ROWS.map(x=>x.g).filter(Boolean))];
 const f=(id,l,v,n,x)=>`<div><label for="${id}">${l}</label><input id="${id}" maxlength="${n}" value="${E(v||"")}"${x||""}></div>`;
 modal(`${head(r.id?"تعديل فرع في الدليل":"إضافة فرع إلى الدليل")}<div class="bdxm-b"><div class="bdxm-g">
 ${f("bdx-b","الفرع",r.b,60)}${f("bdx-g","المنطقة",r.g,40,' list="bdx-gl" autocomplete="off"')}
 ${f("bdx-m","مدير الفرع",r.m,60)}${f("bdx-mp","رقم التواصل",r.mp,20,' inputmode="tel" dir="ltr"')}
 ${f("bdx-s","الموظف البديل",r.s,60)}${f("bdx-sp","رقم التواصل",r.sp,20,' inputmode="tel" dir="ltr"')}</div>
 ${f("bdx-h","ساعات العمل",r.h,80)}<datalist id="bdx-gl">${gs.map(x=>`<option value="${E(x)}"></option>`).join("")}</datalist><div class="bdxm-er" id="bdx-er" role="alert"></div></div>
 <div class="bdxm-a"><button type="button" class="bdx-b p" data-bdx="save">حفظ</button>${r.id?`<button type="button" class="bdx-b bad" data-bdx="del">حذف من الدليل</button>`:""}<button type="button" class="bdx-b" data-bdx="x">إلغاء</button></div>`);
 const b=g(r.id?"bdx-m":"bdx-b");if(b)setTimeout(()=>{try{b.focus()}catch(e){}},50);
}
const who=()=>({e:X.me.e,n:String(X.me.n||"").slice(0,60)});
function rowOf(v){const o={b:clean(v.b,60),o:Math.max(0,Math.min(9999,Math.round(Number(v.o)||0))),by:who(),ts:Date.now()};
 [["g",40],["m",60],["s",60],["h",80]].forEach(([k,n])=>{const t=clean(v[k],n);if(t)o[k]=t});["mp","sp"].forEach(k=>{const t=telOf(v[k]);if(t)o[k]=t});return o}
async function fail(x){const w=await failReason(x);if(X)X.toast(w==="denied"?"غير مسموح. ربما لا تملك صلاحية تعديل دليل الفروع أو لم تُحدَّث القواعد":FAIL_MSG[w]||"تعذّر الحفظ","er")}
async function save(t){if(BUSY||!FM)return;const V=k=>(g("bdx-"+k)||{}).value||"";
 const v={g:V("g"),b:V("b"),m:V("m"),mp:V("mp"),s:V("s"),sp:V("sp"),h:V("h"),o:FM.o};
 if(clean(v.b,60).length<2){err("اكتب اسم الفرع");return}
 if(!telOk(telOf(v.mp))||!telOk(telOf(v.sp))){err("رقم التواصل أرقام فقط (من 5 إلى 15 رقماً)");return}
 BUSY=true;t.disabled=true;try{const id=FM.id||doc(collection(X.db,"brdir")).id,b=writeBatch(X.db);b.set(doc(X.db,"brdir",id),rowOf(v));await withTimeout(b.commit(),15000);X.toast("✅ حُفظ");closeM(true)}catch(x){BUSY=false;t.disabled=false;fail(x)}}
async function del(t){if(BUSY||!FM||!FM.id)return;if(!confirm("حذف هذا الفرع من الدليل؟"))return;BUSY=true;t.disabled=true;
 try{const b=writeBatch(X.db);b.delete(doc(X.db,"brdir",FM.id));await withTimeout(b.commit(),15000);X.toast("حُذف من الدليل");closeM(true)}catch(x){BUSY=false;t.disabled=false;fail(x)}}
// ---------- الاستيراد من الإكسل ----------
// الصف الذي فيه «الفرع» و«مدير» هو الرأس. صف فيه اسم في عمود الفرع فقط (الرياض، خارج الرياض) = عنوان منطقة. أي عمود خارج الجدول (مثل «جرد») يُترك.
export function parseDir(lines){
 const R=lines.map(l=>String(l).split("\t").map(c=>c.replace(/\s+/g," ").trim()));let h=-1,H=null;
 for(let i=0;i<R.length&&i<60;i++){const r=R[i],b=r.findIndex(c=>/^الفرع$|^اسم الفرع$/.test(c)),m=r.findIndex(c=>/مدير/.test(c));if(b>=0&&m>=0){h=i;H={b,m};break}}
 if(!H)return null;const r=R[h],tel=[],s=r.findIndex(c=>/بديل/.test(c)),w=r.findIndex(c=>/ساعات|الدوام|الوقت/.test(c));
 r.forEach((c,i)=>{if(/رقم|جوال|هاتف|تواصل|موبايل/.test(c))tel.push(i)});
 H.mp=tel.find(i=>i>H.m&&(s<0||i<s));if(H.mp===undefined)H.mp=-1;H.s=s;H.sp=s>=0?tel.find(i=>i>s):undefined;if(H.sp===undefined)H.sp=-1;H.h=w;
 const at=(x,i)=>i>=0?(x[i]||""):"",out=[];let grp="",o=0;
 for(let i=h+1;i<R.length;i++){const x=R[i],b=at(x,H.b);if(!b)continue;const rest=[H.m,H.mp,H.s,H.sp,H.h].some(j=>at(x,j));
  if(!rest){grp=b.slice(0,40);continue}
  out.push({g:grp,b,m:at(x,H.m),mp:at(x,H.mp),s:at(x,H.s),sp:at(x,H.sp),h:at(x,H.h),o:++o})}
 return out.slice(0,300);
}
async function pick(file){if(!file)return;
 if(file.size>8e6){X.toast("الملف أكبر من 8 ميجا","er");return}
 let L=null;try{const T=await sheetTexts(file);for(const t of T){const p=parseDir(String(t).split("\n"));if(p&&p.length){L=p;break}}}catch(e){L=null}
 if(!L){X.toast("لا يوجد في الملف جدول فيه عمودا «الفرع» و«مدير الفرع»","er");return}
 const bad=L.filter(r=>!telOk(telOf(r.mp))||!telOk(telOf(r.sp))).length,gs=[...new Set(L.map(r=>r.g).filter(Boolean))];
 FM={k:"imp",L,dirty:true};
 modal(`${head("استيراد دليل الفروع")}<div class="bdxm-b"><div class="bdxm-p"><b><span>وُجد في الملف</span> <span data-notr>${L.length}</span> <span>فرعاً</span></b>${gs.length?` · <span>المناطق:</span> <span data-notr>${E(gs.join("، "))}</span>`:""}
 ${ROWS.length?`<div class="bdxm-er" style="display:block"><span>سيُستبدل الدليل الحالي كله</span> (<span data-notr>${ROWS.length}</span> <span>صفاً</span>)</div>`:""}${bad?`<div class="bdxm-er" style="display:block"><span>أرقام غير مفهومة ستُترك فارغة:</span> <span data-notr>${bad}</span></div>`:""}
 <div class="bdx-tw" style="margin-top:10px"><table class="bdx-tb"><thead><tr><th>الفرع</th><th>مدير الفرع</th><th>رقم التواصل</th><th>الموظف البديل</th><th>ساعات العمل</th></tr></thead><tbody>${L.map(r=>`<tr><td data-notr>${E(r.b)}</td><td data-notr>${E(r.m)}</td><td dir="ltr" data-notr>${E(telOf(r.mp))}</td><td data-notr>${E([r.s,telOf(r.sp)].filter(Boolean).join(" · "))}</td><td data-notr>${E(r.h)}</td></tr>`).join("")}</tbody></table></div></div><div class="bdxm-er" id="bdx-er" role="alert"></div></div>
 <div class="bdxm-a"><button type="button" class="bdx-b p" data-bdx="impok">حفظ الدليل</button><button type="button" class="bdx-b" data-bdx="x">إلغاء</button></div>`);
}
async function impSave(t){if(BUSY||!FM||FM.k!=="imp")return;BUSY=true;t.disabled=true;
 try{const b=writeBatch(X.db);ROWS.forEach(r=>b.delete(doc(X.db,"brdir",r.id)));FM.L.forEach(v=>{const r=Object.assign({},v);if(!telOk(telOf(r.mp)))r.mp="";if(!telOk(telOf(r.sp)))r.sp="";b.set(doc(collection(X.db,"brdir")),rowOf(r))});
  await withTimeout(b.commit(),30000);X.toast("✅ حُفظ دليل الفروع");closeM(true)}catch(x){BUSY=false;t.disabled=false;fail(x)}}
// ---------- التنزيل ----------
async function xl(){try{const rows=[["الفرع","مدير الفرع","رقم التواصل","الموظف البديل","رقم التواصل","ساعات العمل"]];
 groups(ROWS).forEach(G=>{if(G.g)rows.push([G.g]);G.L.forEach(r=>rows.push([r.b,r.m||"",r.mp||"",r.s||"",r.sp||"",r.h||""]))});
 const u=URL.createObjectURL(xlsxBlob([{name:"دليل الفروع",rows,w:[24,26,16,22,16,26],rtl:true}])),a=document.createElement("a");a.href=u;a.download="tasooma-branch-directory.xlsx";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}catch(e){if(X)X.toast("تعذّر تجهيز ملف الإكسل","er")}}
// ---------- الأحداث ----------
function onClick(e){if(!X)return;const t=e.target.closest("[data-bdx]");if(!t)return;const a=t.dataset.bdx;
 if(a==="x"){closeM();return}if(a==="xl"){xl();return}if(!can())return;
 if(a==="new"){form(null);return}if(a==="ed"){const r=ROWS.find(x=>x.id===t.dataset.i);if(r)form(r);return}
 if(a==="imp"){const f=g("bdx-f");if(f){f.value="";f.click()}return}
 if(a==="save"){save(t);return}if(a==="del"){del(t);return}if(a==="impok")impSave(t)}
function onInput(e){const t=e.target;if(!X||!t)return;if(t.id==="bdx-q"){Q=t.value;const p=t.selectionStart;paint();const n=g("bdx-q");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}return}
 if(FM&&t.closest&&t.closest("#bdm")){FM.dirty=true;err("")}}
function onChange(e){const t=e.target;if(X&&t&&t.id==="bdx-f"&&t.files&&t.files[0])pick(t.files[0])}
function onToggle(e){const t=e.target;if(t&&t.classList&&t.classList.contains("bdx"))OPEN=t.open}
function onKey(e){if(e.key==="Escape"&&FM){const z=g("zbx");if(z&&z.classList.contains("on"))return;e.preventDefault();closeM()}}
