// 🖨 (v399) قالب طباعة نماذج الموارد البشرية بالألوان: رأس فيه شعار تاسومة واسم الشركة، أقسام، خانات، جداول، توقيعات، وتذييل.
// نفس القالب لطلبات الإجازة والسلفة والاستقالة (hr.js) وصفحة «النماذج» (hrforms.js). نص فقط بلا صفحة: يتحمّل في node للاختبار.
// الخانة الفاضية = سطر للكتابة باليد. الألوان من لوحة المنصة، والورقة بيضاء في الوضع الليلي كمان.
export const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const HP_CO="شركة تاسومة للتجارة";
export const HP_CSS=`
.hp{--hp1:#3d2b40;--hp2:#5f3a59;--hp3:#8a5a83;--hp4:#cfb1c8;--hp5:#f2e5ee;--hp6:#f3edf1;--hpm:#74687a;--hpok:#6f7d45;background:#fff;color:#141015;font-family:Cairo,system-ui,sans-serif;font-size:11pt;line-height:1.55;direction:rtl;text-align:right;-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}
.hp *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.hp-hd{display:flex;align-items:center;gap:5mm;background:var(--hp1);color:#fff;border-radius:4mm;padding:4mm 6mm;position:relative;overflow:hidden}
.hp-hd::after{content:"";position:absolute;inset-inline-end:-14mm;top:-14mm;width:46mm;height:46mm;border-radius:50%;background:var(--hp2);opacity:.55}
.hp-hd img{height:17mm;width:auto;flex:none;position:relative;z-index:1}
.hp-co{flex:1;min-width:0;position:relative;z-index:1}.hp-co b{display:block;font-size:13pt;line-height:1.3}.hp-co small{display:block;font-size:8.5pt;color:var(--hp4);letter-spacing:.3mm}
.hp-tt{text-align:left;position:relative;z-index:1}.hp-tt b{display:block;font-size:17pt;line-height:1.25}.hp-tt small{display:block;font-size:8.5pt;color:var(--hp4)}
.hp-bar{height:1.6mm;background:linear-gradient(90deg,var(--hp3),var(--hp4));border-radius:1mm;margin:1.8mm 0 4mm}
.hp-meta{display:flex;gap:3mm;flex-wrap:wrap;margin:0 0 4mm}.hp-meta span{background:var(--hp5);color:var(--hp2);border-radius:999px;padding:.8mm 4mm;font-size:9.5pt;font-weight:700}
.hp-meta span i{font-style:normal;font-weight:400;color:var(--hpm);margin-inline-end:1.5mm}.hp-meta .hp-ln{display:inline-block;min-width:26mm;border-bottom:1px dotted var(--hp3)}
.hp-sec{margin:0 0 4mm;break-inside:avoid}
.hp-sec h3{margin:0 0 2mm;font-size:11.5pt;color:var(--hp2);border-inline-start:1.6mm solid var(--hp3);padding:.4mm 3mm;background:var(--hp6);border-radius:0 1.5mm 1.5mm 0}
.hp-g{display:grid;grid-template-columns:1fr 1fr;gap:2mm 6mm}.hp-f{min-width:0}.hp-f.w{grid-column:1/-1}
.hp-f small{display:block;font-size:8.5pt;color:var(--hpm);line-height:1.3}
.hp-f b{display:block;unicode-bidi:plaintext;min-height:7.5mm;border-bottom:1px solid var(--hp4);padding:.6mm 1mm 0;font-size:11pt;font-weight:700;overflow-wrap:anywhere}
.hp-f b.e{border-bottom:1px dotted var(--hp3)}
.hp-op{display:flex;flex-wrap:wrap;gap:1.5mm 6mm;align-items:center}.hp-op>small{font-size:8.5pt;color:var(--hpm);margin-inline-end:2mm}
.hp-op span{display:inline-flex;align-items:center;gap:1.6mm;font-size:10.5pt}.hp-op i{width:4mm;height:4mm;border:1.3px solid var(--hp3);border-radius:1mm;display:inline-grid;place-items:center;font-style:normal;font-size:8pt;line-height:1;color:#fff}
.hp-op span.on i{background:var(--hp2);border-color:var(--hp2)}.hp-op span.on{font-weight:700}
.hp-tb{width:100%;border-collapse:collapse;font-size:10pt;table-layout:fixed}.hp-tb th{background:var(--hp5);color:var(--hp1);font-weight:700;border:1px solid var(--hp4);padding:1.6mm 2mm;text-align:right}
.hp-tb td{border:1px solid var(--hp4);padding:1.6mm 2mm;height:8mm;overflow-wrap:anywhere}.hp-tb td.n{direction:ltr;text-align:left;font-weight:700}.hp-tb tr{break-inside:avoid}.hp-tb tfoot td{background:var(--hp6);font-weight:800;color:var(--hp1)}
.hp-p{margin:0;font-size:10.5pt;line-height:1.9;background:var(--hp6);border-radius:2mm;padding:2.5mm 4mm}
.hp-ar{border:1px solid var(--hp4);border-radius:2mm;padding:1mm 3mm}.hp-ar small{display:block;font-size:8.5pt;color:var(--hpm)}.hp-ar div{white-space:pre-wrap;unicode-bidi:plaintext;font-size:10.5pt;font-weight:700;line-height:8mm;min-height:8mm}
.hp-ar div.e{background-image:repeating-linear-gradient(transparent 0,transparent 7.6mm,var(--hp4) 7.6mm,var(--hp4) 8mm)}
.hp-sg{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:3mm;margin-top:5mm;break-inside:avoid}
.hp-sg div{border:1px solid var(--hp4);border-radius:2.5mm;overflow:hidden;min-height:27mm;display:flex;flex-direction:column}
.hp-sg div>small{display:block;background:var(--hp5);color:var(--hp1);font-weight:700;font-size:9pt;text-align:center;padding:1mm}
.hp-sg div>span{flex:1;display:flex;flex-direction:column;justify-content:flex-end;padding:1.5mm 2mm;font-size:8.5pt;color:var(--hpm);gap:1mm}
.hp-sg div>span b{color:#141015;font-size:10pt}.hp-sg div>span em{font-style:normal;border-top:1px dotted var(--hp4);padding-top:.8mm}
.hp-ft{display:flex;justify-content:space-between;gap:4mm;margin-top:5mm;padding-top:2mm;border-top:1.2px solid var(--hp4);font-size:8pt;color:var(--hpm)}
.hp-ok{color:var(--hpok)}
@media print{#pa .hp{width:auto}}
`;
// الخانة: v فاضية = سطر للكتابة. w = عرض الصف كاملاً
const fld=f=>{const v=f.v==null?"":String(f.v);return `<div class="hp-f${f.w?" w":""}"><small>${E(f.l)}</small><b${v.trim()?"":` class="e"`}${f.nt?" data-notr":""}>${v.trim()?(f.html?v:E(v)):"&nbsp;"}</b></div>`};
const opts=o=>`<div class="hp-op">${o.l?`<small>${E(o.l)}</small>`:""}${o.items.map(t=>{const on=(o.sel||[]).indexOf(t)>=0;return `<span${on?` class="on"`:""}><i>${on?"✓":""}</i>${E(t)}</span>`}).join("")}</div>`;
const table=t=>{const rows=(t.rows||[]).slice();const n=Math.max(0,(t.min||0)-rows.length);for(let i=0;i<n;i++)rows.push(t.h.map(()=>""));
 const cw=t.cw?`<colgroup>${t.cw.map(w=>`<col style="width:${E(w)}">`).join("")}</colgroup>`:"";
 return `<table class="hp-tb">${cw}<thead><tr>${t.h.map(h=>`<th>${E(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${(t.num||[]).indexOf(i)>=0&&String(c)!==""?` class="n"`:""}>${E(c)}</td>`).join("")}</tr>`).join("")}</tbody>${t.foot?`<tfoot><tr>${t.foot.map((c,i)=>`<td${(t.num||[]).indexOf(i)>=0?` class="n"`:""}>${E(c)}</td>`).join("")}</tr></tfoot>`:""}</table>`};
const area=a=>{const v=String(a.v==null?"":a.v).trim();return `<div class="hp-ar"><small>${E(a.l)}</small><div${v?(a.nt?" data-notr":""):` class="e" style="height:${8*Math.max(1,a.n||3)}mm"`}>${v?E(v):""}</div></div>`};
// القسم: f خانات · op اختيارات · tb جدول · p فقرة · ar مساحة كتابة (أي ترتيب، بالترتيب ده)
export function hpSec(s){return `<div class="hp-sec">${s.t?`<h3>${E(s.t)}</h3>`:""}${s.f&&s.f.length?`<div class="hp-g">${s.f.map(fld).join("")}</div>`:""}${(s.op||[]).map(o=>`<div style="margin-top:2mm">${opts(o)}</div>`).join("")}${s.tb?`<div style="margin-top:2mm">${table(s.tb)}</div>`:""}${s.p?`<p class="hp-p" style="margin-top:2mm">${E(s.p)}</p>`:""}${(s.ar||[]).map(a=>`<div style="margin-top:2mm">${area(a)}</div>`).join("")}</div>`}
// التوقيعات: {t العنوان، n الاسم لو معروف، d التاريخ لو معروف}
export function hpSigs(L){return `<div class="hp-sg" style="--n:${Math.min(5,Math.max(1,L.length))}">${L.map(s=>`<div><small>${E(s.t)}</small><span>${s.n?`<b data-notr>${E(s.n)}</b>`:""}<em>التوقيع${s.d?` · <bdi dir="ltr">${E(s.d)}</bdi>`:""}</em>${s.d?"":`<em>التاريخ</em>`}</span></div>`).join("")}</div>`}
// المستند كاملاً: {title, code, no, date, logo, sub, secs[], sigs[], printed}
export function hpDoc(o){
 const ln=v=>v?`<bdi dir="ltr">${E(v)}</bdi>`:`<span class="hp-ln">&nbsp;</span>`;
 return `<div class="hp"><div class="hp-hd">${o.logo?`<img src="${E(o.logo)}" alt="">`:""}<div class="hp-co"><b>${E(HP_CO)}</b><small>TASOOMA · ${E(o.sub||"إدارة الموارد البشرية")}</small></div><div class="hp-tt"><b>${E(o.title)}</b>${o.code?`<small dir="ltr">${E(o.code)}</small>`:""}</div></div><div class="hp-bar"></div>
 <div class="hp-meta"><span><i>الرقم</i>${ln(o.no)}</span><span><i>التاريخ</i>${ln(o.date)}</span>${(o.tags||[]).map(t=>`<span>${E(t)}</span>`).join("")}</div>
 ${(o.secs||[]).map(hpSec).join("")}${o.sigs&&o.sigs.length?hpSigs(o.sigs):""}
 <div class="hp-ft"><span>${E(HP_CO)} · TASOOMA</span><span>${o.code?`<bdi dir="ltr">${E(o.code)}</bdi> · `:""}${o.printed?`طُبع في <bdi dir="ltr">${E(o.printed)}</bdi>`:""}</span></div></div>`;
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
