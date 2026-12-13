// 🎱 (v432) قسم «البلياردو» في لوحة المستودع: زر اللعب، لوحة الأبطال، ومفتاح «مفتوحة لكل الإدارة» للأدمن وحده.
// البيانات blc/main (الإعداد) و blr (سجل كل لاعب: فوز وخسارة)، والقواعد في 002_rules.sql (قسم v432). اللعبة نفسها في bl.html.
import {collection,doc,onSnapshot,setDoc,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {rankOf} from "./blskin.js";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const g=id=>document.getElementById(id);
let X=null,C=null,L=[],R={},UN=[],ED=false,WD={};
// (v449) الاسم المعروض وعلامة التوثيق من دليل الدردشة (فالسجلات القديمة بالاسم العام تظهر بالاسم الحقيقي)
const VFB=`<svg class="blp-vf" viewBox="0 0 24 24" role="img" aria-label="حساب موثّق"><title>حساب موثّق</title><path fill="#3d7cc9" d="M12 1.6l2.4 1.9 3-.3 1.2 2.8 2.8 1.2-.3 3L23 12l-1.9 2.4.3 3-2.8 1.2-1.2 2.8-3-.3L12 23l-2.4-1.9-3 .3-1.2-2.8-2.8-1.2.3-3L1 12l1.9-2.4-.3-3 2.8-1.2 1.2-2.8 3 .3z"/><path fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M7.6 12.3l3 3 5.8-6.2"/></svg>`;
const CSS=`.blp{display:block}.blp-vf{width:1.05em;height:1.05em;flex:none;display:inline-block;vertical-align:-.18em;margin-inline-start:4px}.blp *{box-sizing:border-box}
.blp-hero{position:relative;overflow:hidden;border-radius:24px;min-height:250px;padding:28px;display:flex;flex-direction:column;justify-content:flex-end;color:#fffaf3;margin:0 0 16px;isolation:isolate;background:radial-gradient(120% 140% at 30% 20%,#a4b46e 0,#6f7d45 38%,#3f4a22 100%);border:10px solid #3d2b40;box-shadow:inset 0 0 0 3px #5f3a59}
.blp-hero::before{content:"";position:absolute;z-index:-1;width:150px;height:150px;border-radius:50%;top:26px;inset-inline-end:36px;background:radial-gradient(circle at 34% 30%,#74687a 0,#141015 55%);box-shadow:8px 14px 22px rgba(0,0,0,.35)}
.blp-hero::after{content:"8";position:absolute;z-index:-1;top:69px;inset-inline-end:79px;width:64px;height:64px;border-radius:50%;background:#fffaf3;color:#141015;font-size:38px;font-weight:800;display:grid;place-items:center;line-height:1}
.blp-hero h2{margin:0;font-size:clamp(30px,5vw,44px);line-height:1.25;font-weight:800}
.blp-hero p{margin:4px 0 16px;font-size:16px;max-width:520px;line-height:1.75}
.blp-st{display:inline-flex;align-items:center;gap:8px;font-weight:700;margin:0 0 10px;font-size:15px}.blp-st i{width:10px;height:10px;border-radius:50%;background:#f6c770}
.blp-go{align-self:flex-start;font:inherit;font-size:18px;font-weight:800;color:#2a1d2c;min-height:52px;padding:10px 40px;border-radius:999px;text-decoration:none;display:inline-flex;align-items:center;background:#fffaf3;box-shadow:0 10px 30px rgba(0,0,0,.3)}.blp-go:hover{background:#f6eee3}.blp-go:focus-visible{outline:3px solid #f6c770;outline-offset:3px}
.blp-g{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:16px;align-items:start}.blp-c{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px}.blp-c h3{margin:0 0 12px;font-size:19px}
.blp-r{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.blp-r:last-child{border-bottom:0}.blp-r b{display:block;font-size:16px;overflow-wrap:anywhere}.blp-r small{display:block;color:var(--mut);font-size:13.5px}.blp-r.me{background:color-mix(in srgb,var(--acc) 12%,transparent);border-radius:12px;padding-inline:8px;margin-inline:-8px}
.blp-k{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;font-weight:800;background:var(--soft);color:var(--mut);font-variant-numeric:tabular-nums}.blp-k.m1{background:#d99a1c;color:#3a2a08}.blp-k.m2{background:#a498a7;color:#141015}.blp-k.m3{background:#b8720f;color:#fff1d6}
.blp-x{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--acc);text-align:center;line-height:1.2}.blp-x small{font-size:12px;font-weight:700}
.blp-lv{font-style:normal;font-weight:700;color:var(--acc);display:inline-block;padding:0 8px;margin-inline-end:4px;border-radius:999px;background:color-mix(in srgb,var(--acc) 12%,transparent)}
.blp-e{color:var(--mut);text-align:center;padding:22px 8px;line-height:1.9}
.blp-sw{display:flex;align-items:center;gap:10px;font-size:16px;cursor:pointer}.blp-sw input{width:20px;height:20px;accent-color:var(--acc)}.blp-f .bt{margin-top:16px;width:100%}.blp-c p{color:var(--mut);font-size:14px;line-height:1.8;margin:10px 0 0}.blp-er{color:#c4362b;font-weight:700;font-size:14px;margin-top:8px}.blp-er:empty{display:none}
@media (max-width:860px){.blp-g{grid-template-columns:minmax(0,1fr)}.blp-hero{min-height:280px;padding:124px 20px 20px}.blp-hero::before{width:96px;height:96px;top:18px;inset-inline-end:18px}.blp-hero::after{top:44px;inset-inline-end:44px;width:44px;height:44px;font-size:26px}.blp-go{align-self:stretch;justify-content:center}}`;
// ctx: {db, toast, root:bool (الأدمن وحده يفتحها ويقفلها), me:{e,n}, redraw, active}
export function initBl(ctx){stopBl();X=ctx;if(!g("blp-css")){const s=document.createElement("style");s.id="blp-css";s.textContent=CSS;document.head.appendChild(s)}document.addEventListener("click",onClick);document.addEventListener("change",onChange);
 const c=ctx;UN.push(onSnapshot(doc(c.db,"blc","main"),s=>{if(X!==c)return;C=s.exists()?s.data():null;R.c=true;if(c.root||(C&&C.pub===true))lb(c);else{L=[];R.r=true}paint()},()=>{if(X===c){R.c="x";paint()}}))}
// لوحة الأبطال تُقرأ فقط لمن يحق له اللعب (غيره ترفضه القاعدة)
function lb(c){if(R.l)return;R.l=true;UN.push(onSnapshot(collection(c.db,"whdir"),s=>{if(X!==c)return;const o={};s.docs.forEach(d=>{o[String(d.id).toLowerCase()]=d.data()||{}});WD=o;paint()},()=>{}));UN.push(onSnapshot(collection(c.db,"blr"),s=>{if(X!==c)return;L=s.docs.map(d=>d.data());R.r=true;paint()},()=>{if(X===c){R.r="x";paint()}}))}
export function stopBl(){UN.forEach(f=>{try{f()}catch(e){}});UN=[];document.removeEventListener("click",onClick);document.removeEventListener("change",onChange);X=null;C=null;L=[];R={};ED=false;WD={}}
const paint=()=>{if(X&&X.redraw&&X.active&&X.active()&&!ED)X.redraw()};
// الترتيب: الأكثر نقاطاً، ثم الأكثر فوزاً، ثم الأقل خسارة
export function blBoard(L){const a=(L||[]).filter(r=>r&&r.e).map(r=>({e:r.e,nm:r.nm||r.e,w:+r.w||0,l:+r.l||0,p:Math.max(0,Math.floor(+r.p||0)),cn:r.cn!=null&&isFinite(+r.cn)?Math.max(0,Math.floor(+r.cn)):1000})).sort((x,y)=>y.p-x.p||y.w-x.w||x.l-y.l);let k=0;a.forEach((r,i)=>{if(!i||r.p!==a[i-1].p||r.w!==a[i-1].w||r.l!==a[i-1].l)k=i+1;r.k=k;r.rk=rankOf(r.p)});return a}
export function blView(){
 if(!X)return "";if(R.c==="x"||R.r==="x")return `<div class="blp"><div class="blp-c blp-e">تعذّرت قراءة البلياردو. تأكّد من الإنترنت ومن لصق القواعد الجديدة.</div></div>`;
 if(!R.c||!R.r)return `<div class="blp"><div class="blp-c blp-e">جاري التحميل…</div></div>`;
 const pub=!!(C&&C.pub===true);
 if(!X.root&&!pub)return `<div class="blp"><div class="blp-hero"><span class="blp-st"><i></i><span>قريباً</span></span><h2>بلياردو تاسومة</h2><p>لعبة بلياردو للإدارة: العب ضد الكمبيوتر أو مع زميل، وتابع ترتيبك في لوحة الأبطال. تُفتح قريباً.</p></div></div>`;
 const me=X.me.e,B=blBoard(L);
 let o=`<div class="blp"><div class="blp-hero"><h2>بلياردو تاسومة</h2><p>العب ضد الكمبيوتر، أو مع زميل على نفس الجهاز، أو أونلاين برمز غرفة. الفوز يمنحك نقاطاً ترفع مستواك وتفتح عِصِيّاً وطاولات جديدة.</p><a class="blp-go" href="./bl.html">العب الآن</a></div>`;
 o+=`<div class="blp-g"><div class="blp-c"><h3>لوحة الأبطال</h3>${B.length?B.slice(0,50).map(r=>`<div class="blp-r${r.e===me?" me":""}"><span class="blp-k${r.k<=3?" m"+r.k:""}" data-notr>${r.k}</span><div><b data-notr>${E((WD[r.e]&&WD[r.e].n)||r.nm)}${WD[r.e]&&WD[r.e].vf===true?VFB:""}</b><small><em class="blp-lv"><span>المستوى</span> <bdi dir="ltr" data-notr>${r.rk.lv}</bdi> · <span>${r.rk.name}</span></em> <span>فوز</span> <bdi dir="ltr" data-notr>${r.w}</bdi> · <span>خسارة</span> <bdi dir="ltr" data-notr>${r.l}</bdi> · <span>العملات</span> <bdi dir="ltr" data-notr>${r.cn}</bdi></small></div><span class="blp-x"><bdi dir="ltr" data-notr>${r.p}</bdi><small>نقطة</small></span></div>`).join(""):`<div class="blp-e">لا توجد نتائج بعد.<br>كن أول من يفوز.</div>`}</div>`;
 o+=`<div class="blp-c blp-f"><h3>كيف تُحسب النقاط</h3><p style="margin-top:0">الفوز على اللاعب المتوسط 25 نقطة، وعلى المحترف 40 نقطة، ومكافأة 10 نقاط للمباراة النظيفة (بلا أخطاء). الخاسر لا يأخذ شيئاً.</p><p>وأونلاين تلعب على العملات: يبدأ كل لاعب بـ 1000 عملة، ويختار صاحب الغرفة طاولة برهان 50 أو 100 أو 250 أو 500، فيدفع كل منكما الرهان ويأخذ الفائز الرهانين و60 نقطة وزيادة حسب الطاولة (حتى 40). وإن نفدت عملاتك فالفوز على الكمبيوتر يمنحك 25 أو 50 عملة.</p><p>النقاط ترفع مستواك (8 مستويات من «ناشئ» إلى «أسطورة») وتفتح عِصِيّاً وطاولات جديدة. مستوى المبتدئ واللعب على نفس الجهاز للتدريب فقط.</p>`;
 if(X.root)o+=`<h3 style="margin-top:18px">من يرى اللعبة</h3><label class="blp-sw"><input type="checkbox" id="blp-pub"${pub?" checked":""}><span>مفتوحة لكل الإدارة</span></label><p>${pub?"كل حسابات الإدارة ترى اللعبة وتلعب.":"مقفولة: لا يلعبها أحد غيرك، ويظهر للباقين «قريباً»."}</p><button type="button" class="bt p" data-blp="save">حفظ</button><div class="blp-er" id="blp-er" role="alert"></div>`;
 return o+`</div></div></div>`}
function onChange(e){if(e.target&&e.target.id==="blp-pub")ED=true}
async function onClick(e){const b=e.target.closest&&e.target.closest("[data-blp]");if(!b||!X||!X.root)return;
 const pub=!!(g("blp-pub")||{}).checked,er=g("blp-er");
 b.disabled=true;try{await withTimeout(setDoc(doc(X.db,"blc","main"),{pub,at:Date.now(),by:{e:X.me.e,n:String(X.me.n||X.me.e).slice(0,60)}}),12000);ED=false;X.toast("تم الحفظ ✅");paint()}
 catch(x){b.disabled=false;const k=await failReason(x);if(er)er.textContent=k==="denied"?"رُفض الحفظ. ربما لم تُحدَّث القواعد بعد.":FAIL_MSG[k]||"تعذّر الحفظ"}}
