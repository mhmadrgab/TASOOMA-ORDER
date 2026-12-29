// 🖨 (v399) قالب طباعة نماذج الموارد البشرية بالألوان: رأس فيه شعار تاسومة واسم الشركة، أقسام، خانات، جداول، توقيعات، وتذييل.
// نفس القالب لطلبات الإجازة والسلفة والاستقالة (hr.js) وصفحة «النماذج» (hrforms.js). نص فقط بلا صفحة: يتحمّل في node للاختبار.
// الخانة الفاضية = سطر للكتابة باليد. الألوان من لوحة المنصة، والورقة بيضاء في الوضع الليلي كمان.
export const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const HP_CO="شركة تاسومة للتجارة";
// ⚠️ trf.js فيه قاعدة طباعة عامة `#pa small{color:#444!important}` كانت تُخفي النص الأبيض في رأس النموذج: آخر HP_CSS يغلبها.
// 🎨 (v592، طلب محمد: «عايزين تعديل قوي احترافي… الخط مش كويس والألوان تحتاج تظبيط وفي نصوص خارج الخانة… تصميم يليق بالموارد البشرية») القالب من جديد:
//   ورقة رسمية بيضاء (حبر أقل): ترويسة بالشعار واسم الشركة وعنوان النموذج ورمزه، شريط المرجع والتاريخ، أقسام مرقّمة بعنوان غامق،
//   وكل خانة داخل خلية بحدود (العنوان فوق والقيمة تحته) فلا يخرج نص عن خانته، والاختيارات ومساحات الكتابة خلايا في نفس الشبكة بترتيبها،
//   التوقيعات والتذييل لا ينفصلان في صفحة وحدهما. بلا عناصر وهمية ولا تدرّجات مكررة (تخرج كما هي في PDF). نفس الألوان من لوحة المنصة.
export const HP_CSS=`
.hp{--hp1:#3d2b40;--hp2:#5f3a59;--hp3:#8a5a83;--hp4:#cfb1c8;--hp5:#f2e5ee;--hp6:#f3edf1;--hpm:#74687a;--hpok:#6f7d45;background:#fff;color:#141015;font-family:Cairo,system-ui,sans-serif;font-size:10.5pt;line-height:1.5;direction:rtl;text-align:right;-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}
.hp *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.hp-hd{display:flex;align-items:center;gap:4mm;padding:0 0 3.2mm;border-bottom:1.1mm solid var(--hp1)}
.hp-lg{flex:none;width:17mm;height:17mm;border-radius:3.5mm;background:var(--hp1);display:flex;align-items:center;justify-content:center}
.hp-lg img{height:12.5mm;width:auto;display:block}
.hp-co{flex:1;min-width:0}.hp-co b{display:block;font-size:14pt;font-weight:800;color:var(--hp1);line-height:1.4}.hp-co small{display:block;font-size:8.5pt;font-weight:600;color:var(--hp2);line-height:1.5}
.hp-tt{flex:none;max-width:50%;text-align:left}.hp-tt b{display:block;font-size:19pt;font-weight:800;color:var(--hp1);line-height:1.35;overflow-wrap:anywhere}
.hp-tt small{display:inline-block;margin-top:.8mm;font-size:8.5pt;font-weight:700;color:#fff;background:var(--hp2);border-radius:1.2mm;padding:.1mm 3mm;line-height:1.6}
.hp-bar{height:.45mm;background:var(--hp4);margin:.8mm 0 3.2mm}
.hp-meta{display:flex;border:1px solid var(--hp4);border-radius:1.8mm;margin:0 0 3.4mm;overflow:hidden}
.hp-meta span{flex:1;min-width:0;display:flex;align-items:center;gap:2.2mm;padding:1.3mm 3.5mm;font-size:10.5pt;font-weight:700;color:var(--hp1);border-inline-end:1px solid var(--hp4)}
.hp-meta span:last-child{border-inline-end:0}
.hp-meta span i{flex:none;font-style:normal;font-weight:700;font-size:8.5pt;color:var(--hp2)}
.hp-meta span.hp-ln{flex:1;display:block;min-width:16mm;padding:0;border:0;border-bottom:1px dotted var(--hp3);height:5mm}
.hp-meta span.tg{flex:none;background:var(--hp5);color:var(--hp2);justify-content:center}
.hp-sec{margin:0 0 3.4mm;break-inside:avoid}
.hp-sec h3{display:flex;align-items:center;gap:2.4mm;margin:0;background:var(--hp2);color:#fff;font-size:10.5pt;font-weight:700;line-height:1.5;padding:.9mm 2.6mm;border-radius:1.6mm 1.6mm 0 0}
.hp-sec h3 i{flex:none;width:4.6mm;height:4.6mm;border-radius:50%;background:#fff;color:var(--hp2);font-style:normal;font-size:8pt;font-weight:800;line-height:4.6mm;text-align:center}
.hp-sec>div+div,.hp-sec>div+p,.hp-sec>p+div,.hp-sec>p+p{margin-top:2mm}
.hp-g{display:flex;flex-wrap:wrap;border-top:1px solid var(--hp4);border-inline-start:1px solid var(--hp4)}
.hp-f{flex:1 1 50%;min-width:0;padding:.9mm 2.6mm 1.1mm;border-bottom:1px solid var(--hp4);border-inline-end:1px solid var(--hp4)}.hp-f.w{flex-basis:100%}
.hp-f small{display:block;font-size:8pt;font-weight:700;color:var(--hp2);line-height:1.45}
.hp-f b{display:block;unicode-bidi:plaintext;min-height:6.4mm;font-size:11pt;font-weight:700;line-height:1.5;overflow-wrap:anywhere}
.hp-op{display:flex;flex-wrap:wrap;gap:.6mm 6mm;align-items:center;padding:.5mm 0 .3mm;min-height:6.4mm}
.hp-op span{display:inline-flex;align-items:center;gap:1.6mm;font-size:10.5pt}.hp-op i{flex:none;width:3.9mm;height:3.9mm;border:1.3px solid var(--hp3);border-radius:.9mm;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:8pt;line-height:1;color:#fff}
.hp-op span.on i{background:var(--hp2);border-color:var(--hp2)}.hp-op span.on{font-weight:800}
.hp-av{white-space:pre-wrap;unicode-bidi:plaintext;font-size:10.5pt;font-weight:700;line-height:6.3mm;min-height:6.4mm;overflow-wrap:anywhere}
.hp-al u{display:block;height:7.2mm;border-bottom:1px dotted var(--hp3);text-decoration:none}.hp-al{padding-bottom:1.2mm}
.hp-tb{width:100%;border-collapse:collapse;font-size:10pt;table-layout:fixed}.hp-tb th{background:var(--hp5);color:var(--hp1);font-size:9.5pt;font-weight:700;border:1px solid var(--hp4);padding:1.1mm 2.4mm;text-align:right}
.hp-tb td{border:1px solid var(--hp4);padding:1.1mm 2.4mm;height:7.4mm;overflow-wrap:anywhere}.hp-tb td.n{direction:ltr;text-align:left;font-weight:700}.hp-tb tr{break-inside:avoid}.hp-tb tfoot td{background:var(--hp6);font-weight:800;color:var(--hp1)}
.hp-p{margin:0;font-size:10pt;line-height:1.8;background:var(--hp6);border:1px solid var(--hp4);border-inline-start:1.2mm solid var(--hp3);border-radius:1.5mm;padding:1.6mm 4mm}
.hp-2{display:flex;gap:4mm;align-items:flex-start}.hp-2>.hp-sec{flex:1;min-width:0}
.hp-end{break-inside:avoid}
.hp-sg{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:3mm;margin-top:4.4mm}
.hp-sg div{border:1px solid var(--hp4);border-radius:1.8mm;overflow:hidden;min-height:25mm;display:flex;flex-direction:column}
.hp-sg div>small{display:block;background:var(--hp5);color:var(--hp1);font-weight:700;font-size:9pt;line-height:1.5;text-align:center;padding:.8mm 1mm;border-bottom:1px solid var(--hp4)}
.hp-sg div>span{flex:1;display:flex;flex-direction:column;justify-content:flex-end;padding:1.2mm 2.6mm 2.2mm}
.hp-sg div>span b{color:#141015;font-size:10pt;overflow-wrap:anywhere}.hp-sg div>span em{display:block;font-style:normal;font-size:8pt;font-weight:600;color:var(--hp2);border-bottom:1px dotted var(--hp3);padding-bottom:.5mm;margin-top:3.6mm}
.hp-ft{display:flex;justify-content:space-between;gap:4mm;margin-top:4mm;padding-top:1.4mm;border-top:.5mm solid var(--hp1);font-size:8pt;font-weight:600;color:var(--hpm)}
.hp-ok{color:var(--hpok)}
@media print{#pa .hp{width:auto}#pa .hp-f small,#pa .hp-co small{color:var(--hp2)!important}#pa .hp-tt small{color:#fff!important}#pa .hp-sg div>small{color:var(--hp1)!important}}
`;
// الخانة: v فاضية = خلية فارغة للكتابة. w = عرض الصف كاملاً
const fld=f=>{const v=f.v==null?"":String(f.v);return `<div class="hp-f${f.w?" w":""}"><small>${E(f.l)}</small><b${v.trim()?"":` class="e"`}${f.nt?" data-notr":""}>${v.trim()?(f.html?v:E(v)):"&nbsp;"}</b></div>`};
const opts=o=>`<div class="hp-f${o.w||o.items.length>4||o.items.join("").length>34?" w":""}">${o.l?`<small>${E(o.l)}</small>`:""}<div class="hp-op">${o.items.map(t=>{const on=(o.sel||[]).indexOf(t)>=0;return `<span${on?` class="on"`:""}><i>${on?"✓":""}</i>${E(t)}</span>`}).join("")}</div></div>`;
const table=t=>{const rows=(t.rows||[]).slice();const n=Math.max(0,(t.min||0)-rows.length);for(let i=0;i<n;i++)rows.push(t.h.map(()=>""));
 const cw=t.cw?`<colgroup>${t.cw.map(w=>`<col style="width:${E(w)}">`).join("")}</colgroup>`:"";
 return `<table class="hp-tb">${cw}<thead><tr>${t.h.map(h=>`<th>${E(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${(t.num||[]).indexOf(i)>=0&&String(c)!==""?` class="n"`:""}>${E(c)}</td>`).join("")}</tr>`).join("")}</tbody>${t.foot?`<tfoot><tr>${t.foot.map((c,i)=>`<td${(t.num||[]).indexOf(i)>=0?` class="n"`:""}>${E(c)}</td>`).join("")}</tr></tfoot>`:""}</table>`};
// مساحة الكتابة: فاضية = n سطور منقّطة (عناصر حقيقية لتظهر في PDF)، مكتوبة = النص كما هو
const area=a=>{const v=String(a.v==null?"":a.v).trim();let ln="";if(!v)for(let i=0;i<Math.max(1,a.n||3);i++)ln+="<u></u>";return `<div class="hp-f w"><small>${E(a.l)}</small>${v?`<div class="hp-av"${a.nt?" data-notr":""}>${E(v)}</div>`:`<div class="hp-al">${ln}</div>`}</div>`};
// القسم: it = عناصر بترتيبها ({y:"f"|"op"|"ar", …})، أو f خانات ثم op اختيارات ثم ar مساحات كتابة؛ بعدها tb جدول ثم p فقرة. no = رقم القسم (اختياري)
export function hpSec(s,no){
 const it=s.it||(s.f||[]).map(x=>Object.assign({y:"f"},x)).concat((s.op||[]).map(x=>Object.assign({y:"op"},x)),(s.ar||[]).map(x=>Object.assign({y:"ar"},x)));
 return `<div class="hp-sec">${s.t?`<h3>${no?`<i>${E(no)}</i>`:""}${E(s.t)}</h3>`:""}${it.length?`<div class="hp-g">${it.map(x=>x.y==="op"?opts(x):x.y==="ar"?area(x):fld(x)).join("")}</div>`:""}${s.tb?`<div>${table(s.tb)}</div>`:""}${s.p?`<p class="hp-p">${E(s.p)}</p>`:""}</div>`}
// التوقيعات: {t العنوان، n الاسم لو معروف، d التاريخ لو معروف}
export function hpSigs(L){return `<div class="hp-sg" style="--n:${Math.min(5,Math.max(1,L.length))}">${L.map(s=>`<div><small>${E(s.t)}</small><span>${s.n?`<b data-notr>${E(s.n)}</b>`:""}<em>التوقيع${s.d?` · <bdi dir="ltr">${E(s.d)}</bdi>`:""}</em>${s.d?"":`<em>التاريخ</em>`}</span></div>`).join("")}</div>`}
// المستند كاملاً: {title, code, no, date, logo, sub, tags[], secs[] (half = قسمان متجاوران), sigs[], printed}
export function hpDoc(o){
 const ln=v=>v?`<bdi dir="ltr">${E(v)}</bdi>`:`<span class="hp-ln">&nbsp;</span>`;
 const S=o.secs||[];let n=0,body="";
 for(let i=0;i<S.length;i++){const a=S[i],b=S[i+1];
  if(a.half&&b&&b.half){body+=`<div class="hp-2">${hpSec(a,a.t?++n:0)}${hpSec(b,b.t?++n:0)}</div>`;i++}
  else body+=hpSec(a,a.t?++n:0)}
 return `<div class="hp"><div class="hp-hd">${o.logo?`<div class="hp-lg"><img src="${E(o.logo)}" alt=""></div>`:""}<div class="hp-co"><b>${E(HP_CO)}</b><small>TASOOMA · ${E(o.sub||"إدارة الموارد البشرية")}</small></div><div class="hp-tt"><b>${E(o.title)}</b>${o.code?`<small dir="ltr">${E(o.code)}</small>`:""}</div></div><div class="hp-bar"></div>
 <div class="hp-meta"><span><i>الرقم</i>${ln(o.no)}</span><span><i>التاريخ</i>${ln(o.date)}</span>${(o.tags||[]).map(t=>`<span class="tg">${E(t)}</span>`).join("")}</div>
 ${body}<div class="hp-end">${o.sigs&&o.sigs.length?hpSigs(o.sigs):""}
 <div class="hp-ft"><span>${E(HP_CO)} · TASOOMA</span><span>${o.code?`<bdi dir="ltr">${E(o.code)}</bdi> · `:""}${o.printed?`طُبع في <bdi dir="ltr">${E(o.printed)}</bdi>`:""}</span></div></div></div>`;
}
export function hpCss(){if(typeof document==="undefined"||document.getElementById("hp-css"))return;const s=document.createElement("style");s.id="hp-css";s.textContent=HP_CSS;document.head.appendChild(s)}
// 📄 (v591، طلب محمد: «النماذج الموجودة في قسم الموارد البشرية نحتاج أنها تتصدّر PDF») تنزيل المستند ملف PDF بنفس شكل الطباعة.
//   tzprint.js (محرّك طباعة الآيفون v491) يصوّر المستند صفحات A4 ويبني الملف داخل الجهاز: لا يُرسل شيء لأي مكان. كل صفحة صورة (النص لا يُحدَّد ولا يُنسخ).
//   على تطبيق الآيفون المثبّت: التنزيل نفسه يفتح نافذة «حفظ أو مشاركة» (ui.js). يرجع عدد الصفحات.
export const pdfName=s=>(String(s==null?"":s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g," ").replace(/\s+/g," ").trim().replace(/ /g,"-").slice(0,90)||"tasooma")+".pdf";
// خط المنصة (Cairo) بروابط كاملة ليتحمّل داخل إطار التصوير
const fontCss=()=>{const out=[];try{const L=document.styleSheets;for(let i=0;i<L.length;i++){let rl=null;try{rl=L[i].cssRules}catch(e){}if(!rl)continue;const base=L[i].href||location.href;
  for(let j=0;j<rl.length;j++)if(rl[j].type===5)out.push(rl[j].cssText.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,(m,q,u)=>{if(/^(data:|blob:)/i.test(u))return m;try{return 'url("'+new URL(u,base).href+'")'}catch(e){return m}}))}}catch(e){}return out.join("\n")};
let PDFLIB=null;
const pdfLib=()=>{if(window.tzPdfMake)return Promise.resolve();if(PDFLIB)return PDFLIB;
 PDFLIB=new Promise((ok,no)=>{let s=document.getElementById("tzprint-js");const bad=()=>{PDFLIB=null;no(new Error("tzprint"))},fin=()=>window.tzPdfMake?ok():bad();
  if(s&&window.__tzPrintReady){fin();return}
  if(!s){s=document.createElement("script");s.id="tzprint-js";s.src="./tzprint.js";document.head.appendChild(s)}
  s.addEventListener("load",fin);s.addEventListener("error",()=>{s.remove();bad()})});
 return PDFLIB};
// الواجهة بالإنجليزية: المترجم يعمل على الصفحة الحية فقط، فنمرّ المستند عليها لحظة (خارج الشاشة) ليخرج مثل الطباعة
const trHtml=html=>{if(!document.documentElement.classList.contains("tz-en"))return Promise.resolve(html);
 return new Promise(ok=>{const h=document.createElement("div");h.setAttribute("aria-hidden","true");h.style.cssText="position:fixed;left:-30000px;top:0;width:688px;visibility:hidden;pointer-events:none";h.innerHTML=html;document.body.appendChild(h);
  setTimeout(()=>{const o=h.innerHTML;h.remove();ok(o)},60)})};
export function hpPdf(html,name){
 return Promise.all([pdfLib(),trHtml(html)]).then(r=>{const h=document.createElement("html");h.setAttribute("lang","ar");h.setAttribute("dir","rtl");const b=document.createElement("body");b.innerHTML='<div style="padding:0 3px">'+r[1]+"</div>";h.appendChild(b);// 3 بكسل حتى لا يُقص أول حرف عند حافة الصورة
  
  return window.tzPdfMake({html:h,css:fontCss()+"\n"+HP_CSS},null,{scale:3,q:.92})}).then(r=>{
  const u=URL.createObjectURL(r.blob),a=document.createElement("a");a.href=u;a.download=pdfName(name);document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
  return r.pages.length});
}
