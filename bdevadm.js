// 🔐 (v509، 18 ديسمبر 2026) أجهزة الفروع وقفل الحساب (لوحة الإدارة، المالك ومالك النظام فقط). تابع bdev.js وقواعد dev_*.
//   لكل فرع: أجهزته المسجّلة (مفتاح الجهاز)، «رمز تسجيل جهاز» لمرة واحدة (يظهر مرة واحدة هنا، وبصمته فقط تُحفظ)، ومفتاح «القفل».
//   القفل لا يعمل وليس للفرع جهاز مسجّل (القاعدة ترفض)، فالترتيب: رمز ← يسجّل الفرع جهازه ← قفل. كلاسات dva-، أزرار data-dva.
//   initDevAdm({db, toast, redraw, branches:()=>["003-EL MALQA",…]}) · devAdmView() · stopDevAdm()
let X=null,D=null,ERR=false,busy=false,CODE=null,TM=0,ON=false;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const AB="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const rpc=async(f,a)=>{const cl=X&&X.db&&X.db.c;if(!cl||!cl.rpc)throw new Error("no client");const r=await cl.rpc(f,a||{});if(r.error)throw r.error;return r.data};
const dt=s=>{try{const d=new Date(s);return isNaN(d)?"":d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit"})+" "+d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}catch(e){return ""}};
async function load(){
 if(!X)return;const me=X;
 try{const d=await rpc("dev_admin");if(X!==me)return;D=d||{};ERR=false}catch(e){if(X!==me)return;ERR=true}
 if(X.redraw)X.redraw();
}
export function initDevAdm(c){X=c;D=null;ERR=false;CODE=null;load();clearInterval(TM);TM=setInterval(()=>{if(X&&ON&&!document.hidden&&!busy&&document.querySelector(".dva-t"))load()},30000);
 if(!initDevAdm.w){initDevAdm.w=1;document.addEventListener("click",onClick)}}
export function stopDevAdm(){X=null;D=null;CODE=null;clearInterval(TM)}
const CSS=`<style>.dva-t td{vertical-align:middle}.dva-k{display:inline-flex;align-items:center;gap:6px;background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:2px 4px 2px 10px;margin:2px;font-size:13px}
.dva-k small{color:var(--mut)}.dva-k button{border:0;background:none;color:#c4362b;cursor:pointer;font-weight:800;padding:2px 6px}
.dva-c{margin:0 0 12px;border:1px dashed #8a5a83;border-radius:12px;padding:12px;background:#f2e5ee;color:#3d2b40}.dva-c b.dva-n{display:inline-block;font:800 22px/1.4 monospace;letter-spacing:3px;direction:ltr;margin:4px 0}
.dva-on{color:#c4362b;font-weight:800}.dva-off{color:var(--mut)}</style>`;
export function devAdmView(){
 ON=true;
 if(!X)return "";
 const head=`<div class="pan">${CSS}<h3 style="margin:0 0 6px">🔐 أجهزة الفروع وقفل الحساب</h3><p class="off" style="margin:0 0 12px;font-size:13px">حساب الفرع المقفول يعمل على أجهزته المسجّلة فقط (مفتاح داخل الجهاز لا يُنسخ، ويؤكَّد كل يوم برقم PIN أو البصمة). الترتيب: أنشئ رمز تسجيل ← يكتبه الفرع من «الإعدادات ← تسجيل هذا الجهاز لفرعك» ← ثم اقفل الفرع.</p>`;
 if(ERR)return head+`<p class="off" style="margin:0">تعذّر تحميل أجهزة الفروع. قد تكون القواعد الجديدة لم تُنشر بعد.</p></div>`;
 if(!D)return head+`<p class="off" style="margin:0">جارٍ التحميل…</p></div>`;
 const keys={};(D.keys||[]).forEach(k=>{(keys[k.br]=keys[k.br]||[]).push(k)});
 const code=CODE?`<div class="dva-c"><div>رمز تسجيل جهاز لفرع <b data-notr>${E(CODE.name)}</b> (يظهر الآن فقط، وصالح 24 ساعة ولجهاز واحد):</div><b class="dva-n" data-notr>${E(CODE.code)}</b> <button type="button" class="bt s" data-dva="copy">نسخ</button> <button type="button" class="bt s" data-dva="hide">إخفاء</button></div>`:"";
 const rows=X.branches().map(b=>{const c=b.split("-")[0],ks=keys[c]||[],lk=!!(D.locks&&D.locks[c]),pend=!!(D.codes&&D.codes[c]);
  return `<tr><td class="l" data-notr>${E(b)}</td><td>${ks.length?ks.map(k=>`<span class="dva-k"><span data-notr>${E(k.n||"جهاز")}</span><small data-notr>${E(dt(k.last||k.at))}</small><button type="button" data-dva="del" data-id="${E(k.id)}" data-br="${c}" title="حذف هذا الجهاز" aria-label="حذف هذا الجهاز">✕</button></span>`).join(""):'<span class="off">لا يوجد</span>'}</td>
  <td><button type="button" class="bt s" data-dva="code" data-br="${c}" data-n="${E(b)}">رمز تسجيل جهاز</button>${pend?' <span class="pill">رمز سارٍ</span>':""}</td>
  <td>${lk?'<span class="dva-on">مقفول على أجهزته</span>':'<span class="dva-off">مفتوح</span>'}</td>
  <td>${lk?`<button type="button" class="bt s" data-dva="unlock" data-br="${c}">فتح القفل</button>`:`<button type="button" class="bt s p" data-dva="lock" data-br="${c}"${ks.length?"":' disabled title="سجّل جهازاً للفرع أولاً"'}>قفل الفرع</button>`}</td></tr>`}).join("");
 return head+code+`<div class="tw"><table class="dva-t"><thead><tr><th>الفرع</th><th>الأجهزة المسجّلة</th><th>تسجيل جهاز</th><th>الحالة</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}
const say=t=>{if(X&&X.toast)X.toast(t)};
async function sha(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join("")}
async function onClick(ev){
 const b=ev.target.closest&&ev.target.closest("[data-dva]");if(!b||!X||busy)return;
 const a=b.getAttribute("data-dva"),br=b.getAttribute("data-br")||"";
 if(a==="hide"){CODE=null;X.redraw();return}
 if(a==="copy"){if(CODE)try{await navigator.clipboard.writeText(CODE.code);say("نُسخ الرمز")}catch(e){say("تعذّر النسخ، اكتب الرمز يدوياً")}return}
 if(a==="lock"&&!confirm(`قفل فرع ${br} على أجهزته المسجّلة؟ لن يعمل حساب الفرع على أي جهاز آخر، وسيُطلب تأكيد الجهاز كل يوم.`))return;
 if(a==="unlock"&&!confirm(`فتح قفل فرع ${br}؟ سيعمل حساب الفرع من أي جهاز.`))return;
 if(a==="del"&&!confirm(`حذف هذا الجهاز من فرع ${br}؟ لن يستطيع تأكيد الحساب بعد الآن.`))return;
 busy=true;
 try{
  if(a==="code"){const r=new Uint8Array(10);crypto.getRandomValues(r);let c="";for(let i=0;i<10;i++)c+=AB[r[i]%AB.length];
   await rpc("dev_code_set",{p_br:br,p_h:await sha(c)});CODE={br,name:b.getAttribute("data-n")||br,code:c.slice(0,5)+"-"+c.slice(5)};say("أُنشئ رمز التسجيل")}
  else if(a==="lock"){await rpc("dev_lock_set",{p_br:br,p_on:true});say("قُفل الفرع على أجهزته")}
  else if(a==="unlock"){await rpc("dev_lock_set",{p_br:br,p_on:false});say("فُتح قفل الفرع")}
  else if(a==="del"){await rpc("dev_key_del",{p_id:b.getAttribute("data-id")});say("حُذف الجهاز")}
 }catch(e){say(/no-device/.test(String(e&&e.message))?"سجّل جهازاً للفرع أولاً ثم اقفله":"تعذّر الحفظ. تأكد من نشر القواعد الجديدة ومن الاتصال")}
 busy=false;await load();
}
