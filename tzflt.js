// (v441) tzflt.js — شريط فلتر موحّد للمديولات: بحث بكل الكلمات (والأرقام العربية) + فترة (اختصارات أو من/إلى) + قوائم اختيار.
// الاستخدام: const F=fltNew(); ... fltBar("bt",F,{ph:"…",d:"تاريخ الطلب",sel:[{k:"by",l:"كل مقدّمي الطلبات",v:[[val,txt]]}],n,tot},paint)
// ثم L.filter(r=>fltHit(F,{t:[...نصوص],d:تاريخ,o:{by:قيمة}})). الحالة في الذاكرة فقط، ولا يُحفظ شيء.
const RG={};let TM=0,LIS=false;
const AR="٠١٢٣٤٥٦٧٨٩",FA="۰۱۲۳۴۵۶۷۸۹";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const p2=n=>(n<10?"0":"")+n;
const ymd=d=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
export const fltNew=()=>({q:"",f:"",t:"",p:"",o:{},open:false});
// المفاتيح التي تبدأ بـ _ إعدادات للعرض (مثل «أي تاريخ») لا تُعدّ فلتراً ولا تُطابَق
export const fltOn=S=>!!(S&&(S.q.trim()||S.f||S.t||Object.keys(S.o).some(k=>k.charAt(0)!=="_"&&S.o[k])));
export const fltClear=S=>{S.q="";S.f="";S.t="";S.p="";Object.keys(S.o).forEach(k=>{if(k.charAt(0)!=="_")delete S.o[k]});S.open=false};
// تطبيع النص للبحث: أرقام عربية ← لاتينية، أحرف صغيرة، الألف والتاء المربوطة والياء، بلا تشكيل ولا فواصل الآلاف
export const fltN=s=>String(s==null?"":s).replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/[۰-۹]/g,d=>FA.indexOf(d)).toLowerCase().replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[ً-ْـ]/g,"").replace(/(\d)[,،٬](?=\d{3})/g,"$1");
// أي قيمة تاريخ ← "YYYY-MM-DD" بتوقيت الجهاز (رقم بالمللي ثانية، نص يبدأ بتاريخ، Date، {seconds})
export const fltD=v=>{if(v==null||v==="")return "";if(typeof v==="number"||/^\d{10,}$/.test(String(v))){const n=+v;if(!isFinite(n)||n<=0)return "";return ymd(new Date(n<1e11?n*1000:n))}if(v instanceof Date)return isNaN(v)?"":ymd(v);if(typeof v==="object"){if(typeof v.toMillis==="function")return ymd(new Date(v.toMillis()));if(v.seconds)return ymd(new Date(v.seconds*1000));return ""}const m=String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[1]+"-"+m[2]+"-"+m[3];const m2=String(v).match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);return m2?m2[3]+"-"+p2(+m2[2])+"-"+p2(+m2[1]):""};
// الاختصارات: اليوم، آخر 7 أيام، هذا الشهر، الشهر الماضي، هذه السنة
export const PRE=[["d","اليوم"],["w","آخر 7 أيام"],["m","هذا الشهر"],["pm","الشهر الماضي"],["y","هذه السنة"]];
export const fltRange=(p,now)=>{const n=now?new Date(now):new Date(),y=n.getFullYear(),mo=n.getMonth(),t=ymd(n);
 if(p==="d")return [t,t];if(p==="w"){const a=new Date(n);a.setDate(a.getDate()-6);return [ymd(a),t]}
 if(p==="m")return [ymd(new Date(y,mo,1)),t];if(p==="pm")return [ymd(new Date(y,mo-1,1)),ymd(new Date(y,mo,0))];if(p==="y")return [y+"-01-01",t];return ["",""]};
// هل السجل يطابق الفلتر؟ r = {t: نص أو مصفوفة نصوص, d: تاريخ أو مصفوفة تواريخ (يكفي واحد), o: {مفتاح: قيمة أو مصفوفة قيم}}
export function fltHit(S,r){
 if(!S)return true;r=r||{};
 const ks=Object.keys(S.o);for(let i=0;i<ks.length;i++){const k=ks[i],w=S.o[k];if(!w||k.charAt(0)==="_")continue;const v=r.o&&r.o[k];if(Array.isArray(v)?v.map(String).indexOf(String(w))<0:String(v==null?"":v)!==String(w))return false}
 if(S.f||S.t){const ds=(Array.isArray(r.d)?r.d:[r.d]).map(fltD).filter(Boolean);if(!ds.some(d=>(!S.f||d>=S.f)&&(!S.t||d<=S.t)))return false}
 const q=fltN(S.q).trim();if(q){const hay=fltN((Array.isArray(r.t)?r.t:[r.t]).filter(x=>x!=null&&x!=="").join(" ")),hz=hay.replace(/[\s\-_\/.]/g,"");
  const ws=q.split(/\s+/);for(let i=0;i<ws.length;i++){const w=ws[i];if(hay.indexOf(w)<0&&hz.indexOf(w.replace(/[\-_\/.]/g,""))<0)return false}}
 return true}
const dmy=s=>s?s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(0,4):"";
// وصف الفلتر بجملة (للطباعة والإكسل)
export function fltLbl(S,opt){if(!fltOn(S))return "";const a=[];opt=opt||{};
 if(S.f||S.t){const pl=PRE.find(x=>x[0]===S.p);a.push((opt.d||"الفترة")+": "+(pl?pl[1]+" ("+dmy(S.f)+(S.t!==S.f?" – "+dmy(S.t):"")+")":(S.f?"من "+dmy(S.f):"")+(S.f&&S.t?" ":"")+(S.t?"إلى "+dmy(S.t):"")))}
 (opt.sel||[]).forEach(s=>{const w=S.o[s.k];if(w){const o=(s.v||[]).find(x=>String(x[0])===String(w));a.push(o?o[1]:w)}});
 if(S.q.trim())a.push("بحث: «"+S.q.trim()+"»");return a.join(" · ")}
const CSS=`.tzf{margin:0 0 14px;display:grid;gap:8px}
.tzf-r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.tzf-q{flex:1 1 220px;min-width:0;position:relative;display:flex}
.tzf-q svg{position:absolute;inset-inline-start:12px;top:50%;transform:translateY(-50%);width:18px;height:18px;color:var(--mut);pointer-events:none}
.tzf input,.tzf select{font:inherit;font-size:14px;color:var(--ink);background:var(--field);border:1.5px solid var(--line);border-radius:12px;padding:9px 12px;min-height:44px;max-width:100%}
.tzf-q input{width:100%;padding-inline-start:38px}
.tzf input:focus,.tzf select:focus{outline:0;border-color:var(--acc);box-shadow:0 0 0 3px var(--ring)}
.tzf select{flex:0 1 auto;min-width:0;max-width:220px}
.tzf-b{flex:none;font:inherit;font-size:14px;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 13px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;white-space:nowrap}
.tzf-b:hover{border-color:var(--acc)}
.tzf-b.on{border-color:var(--acc);background:var(--soft);color:var(--acc);font-weight:700}
.tzf-b svg{width:17px;height:17px}
.tzf-x{color:var(--acc);border-style:dashed}
.tzf-p{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px;border:1.5px solid var(--line);border-radius:14px;background:var(--card)}
.tzf-c{font:inherit;font-size:13px;padding:6px 12px;min-height:36px;border-radius:999px;border:1.5px solid var(--line);background:var(--field);color:var(--ink);cursor:pointer}
.tzf-c.on{background:var(--acc);border-color:var(--acc);color:var(--card);font-weight:700}
.tzf-dd{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--mut)}
.tzf-dd input{min-height:38px;padding:6px 10px}
.tzf-n{font-size:13px;color:var(--mut)}
.tzf-n b{color:var(--ink)}
@media (max-width:620px){.tzf select{max-width:none;flex:1 1 140px}.tzf-dd{flex:1 1 100%}.tzf-dd input{flex:1}}`;
const css=()=>{if(typeof document==="undefined"||document.getElementById("tzf-css"))return;const s=document.createElement("style");s.id="tzf-css";s.textContent=CSS;document.head.appendChild(s)};
const IQ='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
const ID='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
// opt.sumH = HTML جاهز من المديول نفسه (موثوق)، opt.sum نص عادي.
// data-st: لوحة المستودع لا ترجّع قيمة الخانة القديمة بعد إعادة الرسم (القيمة من الحالة S)
// يرسم الشريط ويسجّله؛ go() = إعادة رسم المديول بعد أي تغيير
export function fltBar(id,S,opt,go){
 opt=opt||{};RG[id]={S:S,go:go};css();listen();
 const dOn=!!(S.f||S.t),pl=PRE.find(x=>x[0]===S.p),dl=dOn?(pl?pl[1]:(S.f?dmy(S.f):"…")+" – "+(S.t?dmy(S.t):"…")):"";
 const sel=(opt.sel||[]).filter(s=>s&&s.v&&s.v.length>1).map(s=>`<select data-st="1" data-tzf="o" data-k="${E(s.k)}" aria-label="${E(s.l)}"><option value="">${E(s.l)}</option>${s.v.map(o=>`<option value="${E(o[0])}"${String(S.o[s.k]||"")===String(o[0])?" selected":""}${o[2]?"":" data-notr"}>${E(o[1])}</option>`).join("")}</select>`).join("");
 return `<div class="tzf" data-tzf-id="${E(id)}"><div class="tzf-r"><label class="tzf-q">${IQ}<input type="search" id="tzf-q-${E(id)}" data-st="1" data-tzf="q" value="${E(S.q)}" placeholder="${E(opt.ph||"ابحث بالرقم أو الاسم أو أي كلمة")}" aria-label="بحث" autocomplete="off"></label>${sel}${opt.d===false?"":`<button type="button" class="tzf-b${dOn||S.open?" on":""}" data-tzf="dt" aria-expanded="${S.open?"true":"false"}">${ID}<span>${dOn?`<span>${E(opt.d||"الفترة")}</span>: <bdi data-notr>${E(dl)}</bdi>`:E(opt.d||"الفترة")}</span></button>`}${fltOn(S)?`<button type="button" class="tzf-b tzf-x" data-tzf="x">✕ <span>مسح الفلتر</span></button>`:""}</div>
${S.open&&opt.d!==false?`<div class="tzf-p">${PRE.map(p=>`<button type="button" class="tzf-c${S.p===p[0]?" on":""}" data-tzf="pr" data-v="${p[0]}">${p[1]}</button>`).join("")}<span class="tzf-dd"><span>من</span><input type="date" data-st="1" data-tzf="f" value="${E(S.f)}" aria-label="من تاريخ"><span>إلى</span><input type="date" data-st="1" data-tzf="t" value="${E(S.t)}" aria-label="إلى تاريخ"></span></div>`:""}
${fltOn(S)&&opt.n!=null?`<div class="tzf-n" aria-live="polite"><span>النتائج</span>: <b data-notr>${Number(opt.n)}</b>${opt.tot!=null?` <span>من</span> <b data-notr>${Number(opt.tot)}</b>`:""}${opt.sum?` · <b data-notr>${E(opt.sum)}</b>`:opt.sumH?` · <b>${opt.sumH}</b>`:""}</div>`:""}</div>`}
const reg=n=>{const w=n&&n.closest&&n.closest("[data-tzf-id]");return w?RG[w.getAttribute("data-tzf-id")]:null};
const redraw=(R,focus)=>{try{R.go()}catch(x){console.error(x)}if(focus){const n=document.getElementById(focus.id);if(n&&document.activeElement!==n){n.focus();try{n.setSelectionRange(focus.p,focus.p)}catch(x){}}}};
function listen(){if(LIS||typeof document==="undefined")return;LIS=true;
 document.addEventListener("input",e=>{const t=e.target;if(!t||t.getAttribute("data-tzf")!=="q")return;const R=reg(t);if(!R)return;R.S.q=t.value;clearTimeout(TM);const f={id:t.id};TM=setTimeout(()=>{const n=document.getElementById(f.id);f.p=n?n.selectionStart:R.S.q.length;redraw(R,f)},250)});
 document.addEventListener("change",e=>{const t=e.target,k=t&&t.getAttribute&&t.getAttribute("data-tzf");if(!k||k==="q")return;const R=reg(t);if(!R)return;const S=R.S;
  if(k==="o")S.o[t.getAttribute("data-k")]=t.value;else if(k==="f"||k==="t"){S[k]=t.value;S.p="";if(S.f&&S.t&&S.f>S.t){const x=S.f;S.f=S.t;S.t=x}}else return;redraw(R)});
 document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-tzf]");if(!b||b.tagName!=="BUTTON")return;const R=reg(b);if(!R)return;const S=R.S,k=b.getAttribute("data-tzf");
  if(k==="dt")S.open=!S.open;else if(k==="x")fltClear(S);else if(k==="pr"){const v=b.getAttribute("data-v");if(S.p===v){S.p="";S.f="";S.t=""}else{const r=fltRange(v);S.p=v;S.f=r[0];S.t=r[1]}}else return;e.preventDefault();redraw(R)});
 document.addEventListener("keydown",e=>{const t=e.target;if(e.key==="Escape"&&t&&t.getAttribute&&t.getAttribute("data-tzf")==="q"&&t.value){const R=reg(t);if(!R)return;e.preventDefault();e.stopPropagation();R.S.q="";redraw(R,{id:t.id,p:0})}},true)}
