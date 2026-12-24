// 🎮 (v547) قسم «جيمز» في لوحة المستودع: كل الألعاب في مكان واحد (إكس أو تاسومة + بلياردو تاسومة)، لوحة أبطال لكل لعبة، ومفتاح «مفتوحة لكل الإدارة» لكل لعبة للأدمن وحده.
// البيانات: blc/xo و blc/main (الإعداد {pub}) · xor (سجل إكس أو) · blr (سجل البلياردو) · whdir (الاسم وعلامة التوثيق). القواعد في 002_rules.sql (قسما v432 و v547).
// اللعبتان نفساهما في xo.html و bl.html. لعبة جديدة = سطر في GM + مستند إعدادها في القواعد.
import {collection,doc,onSnapshot,setDoc,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {rankOf} from "./blskin.js";
import {initCup,stopCup,cupView} from "./cupadm.js";// 🏆 (v550) كأس ذيب: الإدارة (الأدمن وحده)
import {ball,whenTxt,meIx,nextOf} from "./cupcore.js";// (v551) صفحة الكأس نفسها: cup.html
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const G=[
 {k:"xo",cfg:"xo",col:"xor",n:"إكس أو تاسومة",d:"ثلاثية الأبعاد: ضد الكمبيوتر، أو مع زميل أونلاين.",url:"./xo.html",img:"./xo-cover.jpg",alt:"لوحة إكس أو من جلد وخشب بقطع ذهبية وبيضاء",
  how:["نقاط لوحة الأبطال من مباريات الأونلاين فقط: الفوز 30 نقطة، والتعادل 10، والخاسر لا يأخذ شيئاً.","أول 10 جولات في اليوم مع الزميل نفسه بنقاط، وما بعدها للمتعة.","اللعب ضد الكمبيوتر أو على الجهاز نفسه للتدريب."]},
 {k:"bl",cfg:"main",col:"blr",n:"بلياردو تاسومة",d:"ضد الكمبيوتر، أو مع زميل أونلاين على العملات.",url:"./bl.html",img:"./bl-cover.jpg",alt:"بلياردو تاسومة: الكرة السوداء بشعار الذيب على الطاولة",
  how:["الفوز على اللاعب المتوسط 25 نقطة، وعلى المحترف 40 نقطة، ومكافأة 10 نقاط للمباراة النظيفة (بلا أخطاء). الخاسر لا يأخذ شيئاً.","وأونلاين تلعب على العملات: يبدأ كل لاعب بـ 1000 عملة، ويختار صاحب الغرفة طاولة برهان 50 أو 100 أو 250 أو 500، فيدفع كل منكما الرهان ويأخذ الفائز الرهانين و60 نقطة وزيادة حسب الطاولة (حتى 40). وإن نفدت عملاتك فالفوز على الكمبيوتر يمنحك 25 أو 50 عملة.","النقاط ترفع مستواك (8 مستويات من «ناشئ» إلى «أسطورة») وتفتح عِصِيّاً وطاولات جديدة. مستوى المبتدئ واللعب على نفس الجهاز للتدريب فقط.","قواعد الضربة: المس كرة من مجموعتك أولاً، ثم تدخل كرة أو تلمس أي كرة حافة الطاولة، وإلا فالدور لخصمك والكرة البيضاء بيده. وفي الأونلاين 60 ثانية لكل ضربة.","الانسحاب من مباراة ضد الكمبيوتر أو تركها ساعتين يُحسب خسارة. وإن أُغلقت الصفحة تتابع المباراة من نفس الضربة."]}];
const TOP=10;
let X=null,UN=[],C={},R={},L={},WD={},B="xo",ALL=false,HOW=false,BUSY={},CT=null,TR=null;
const VFB=`<span role="img" aria-label="حساب موثّق" title="حساب موثّق"><svg class="gmz-vf" viewBox="0 0 24 24" aria-hidden="true"><path fill="#3d7cc9" d="M12 1.6l2.4 1.9 3-.3 1.2 2.8 2.8 1.2-.3 3L23 12l-1.9 2.4.3 3-2.8 1.2-1.2 2.8-3-.3L12 23l-2.4-1.9-3 .3-1.2-2.8-2.8-1.2.3-3L1 12l1.9-2.4-.3-3 2.8-1.2 1.2-2.8 3 .3z"/><path fill="none" stroke="#fffaf3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M7.6 12.3l3 3 5.8-6.2"/></svg></span>`;
const CSS=`.gmz{display:grid;gap:16px}.gmz *{box-sizing:border-box}
.gmz-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.gmz-c{position:relative;display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:#141015;color:#fffaf3;text-decoration:none;isolation:isolate;box-shadow:inset 0 0 0 1px rgba(246,199,112,.16)}
.gmz-i{overflow:hidden;aspect-ratio:16/10;background:#1d1720}.gmz-c img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.2,.7,.2,1)}
.gmz-x{padding:16px 20px 20px;flex:1;background:#1d1720;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 16px;align-items:end}
.gmz-x h2{margin:0;font-size:26px;line-height:1.35;font-weight:800;color:#fffaf3}.gmz-x p{margin:0;font-size:15px;line-height:1.7;color:#ebe0d1}
.gmz-go{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 28px;border-radius:999px;background:#f6c770;color:#2a1d2c;font-size:17px;font-weight:800}
.gmz-sn{background:rgba(255,250,243,.16);color:#fffaf3}
a.gmz-c:focus-visible{outline:3px solid #d99a1c;outline-offset:3px}
@media (hover:hover){a.gmz-c:hover img{transform:scale(1.04)}a.gmz-c:hover .gmz-go{background:#fff1d6}}
.gmz-b{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px}
.gmz-h{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 8px}.gmz-h h3,.gmz-b>h3{margin:0;font-size:19px}
.gmz-sg{display:inline-grid;grid-auto-flow:column;gap:4px;padding:4px;border-radius:14px;background:var(--soft)}
.gmz-sg button{font:inherit;font-size:15px;font-weight:700;min-height:40px;padding:0 18px;border:0;border-radius:11px;background:none;color:var(--mut);cursor:pointer}.gmz-sg button[aria-pressed=true]{background:var(--card);color:var(--acc);box-shadow:0 1px 4px rgba(42,29,44,.16)}
.gmz-r{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.gmz-r:last-of-type{border-bottom:0}
.gmz-r b{display:block;font-size:16px;overflow-wrap:anywhere}.gmz-r small{display:block;color:var(--mut);font-size:13.5px}.gmz-r.me{background:color-mix(in srgb,var(--acc) 12%,transparent);border-radius:12px;padding-inline:8px;margin-inline:-8px}
.gmz-k{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;font-weight:800;background:var(--soft);color:var(--mut);font-variant-numeric:tabular-nums}.gmz-k.m1{background:#d99a1c;color:#3a2a08}.gmz-k.m2{background:#a498a7;color:#141015}.gmz-k.m3{background:#b8720f;color:#fff1d6}
.gmz-p{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--acc);text-align:center;line-height:1.2}.gmz-p small{display:block;font-size:12px;font-weight:700;color:var(--mut)}
.gmz-e{color:var(--mut);text-align:center;padding:22px 8px;line-height:1.9;margin:0}
.gmz-vf{width:1.05em;height:1.05em;flex:none;display:inline-block;vertical-align:-.18em;margin-inline-start:4px}
.gmz-m{display:flex;gap:8px 20px;flex-wrap:wrap;margin-top:8px}.gmz-m button{font:inherit;font-size:15px;font-weight:700;min-height:44px;padding:0;border:0;background:none;color:var(--acc);cursor:pointer;text-decoration:underline;text-underline-offset:5px}
.gmz-w{margin:4px 0 0;padding-inline-start:20px;color:var(--mut);font-size:14.5px;line-height:1.85;max-width:76ch}
.gmz-sw{display:flex;align-items:center;gap:12px;min-height:48px;font-size:16px;cursor:pointer}.gmz-sw input{width:22px;height:22px;accent-color:var(--acc);flex:none}.gmz-sw small{display:block;color:var(--mut);font-size:13.5px}
a.gmz-cup{display:flex;align-items:center;gap:18px;padding:18px 22px;border-radius:24px;text-decoration:none;color:#fffaf3;background:radial-gradient(80% 160% at 12% 0,rgba(246,199,112,.22),transparent 70%),linear-gradient(120deg,#3f4a22,#262a1b);box-shadow:inset 0 0 0 1px rgba(246,199,112,.35)}.gmz-cup>div{flex:1;min-width:0}.gmz-cup h2{margin:0;font-size:22px;font-weight:900;color:#f6c770}.gmz-cup p{margin:0;font-size:16px;line-height:1.7;color:#fffaf3}a.gmz-cup:focus-visible{outline:3px solid #d99a1c;outline-offset:3px}
.gmz-cup .ball{width:var(--s);height:var(--s);border-radius:50%;flex:none;display:inline-grid;place-items:center;background:radial-gradient(circle at 34% 24%,rgba(255,255,255,.9) 0 4%,rgba(255,255,255,.28) 12%,transparent 34%),radial-gradient(circle at 50% 40%,var(--c) 40%,#141015 130%)}.gmz-cup .ball i{width:52%;height:52%;border-radius:50%;background:#fffaf3;color:#141015;font:900 calc(var(--s)*.29)/1 Cairo;display:grid;place-items:center;direction:ltr}.gmz-cup .ball.st{background:radial-gradient(circle at 34% 24%,rgba(255,255,255,.9) 0 4%,rgba(255,255,255,.28) 12%,transparent 34%),linear-gradient(#fffaf3 20%,var(--c) 21% 79%,#e3d5c3 80%)}
@media (max-width:760px){a.gmz-cup{flex-wrap:wrap;padding:16px;gap:12px}.gmz-cup .gmz-go{width:100%}.gmz-g{grid-template-columns:minmax(0,1fr)}.gmz-c{min-height:270px}.gmz-x{padding:16px}.gmz-x h2{font-size:23px}.gmz-sg{width:100%;grid-auto-columns:minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.gmz-c img{transition:none}a.gmz-c:hover img{transform:none}}`;
const paint=()=>{if(X&&X.redraw&&X.active&&X.active())X.redraw()};
const own=()=>!!(X&&(X.root||X.co));// (v560) مالك النظام يرى كأس ذيب ويديره مثل الأدمن، قبل فتح البلياردو للإدارة
const open=x=>!!(X&&X.root)||x.k==="bl"&&own()||!!(C[x.k]&&C[x.k].pub===true);
// ctx: {db, toast, root:bool (الأدمن وحده يفتح اللعبة ويقفلها), co:bool (مالك النظام), me:{e,n}, redraw, active}
export function initGames(ctx){stopGames();X=ctx;const c=ctx;if(!document.getElementById("gmz-css")){const s=document.createElement("style");s.id="gmz-css";s.textContent=CSS;document.head.appendChild(s)}
 document.addEventListener("click",onClick);document.addEventListener("change",onChange);if(own())initCup({db:c.db,toast:c.toast,root:!!c.root,me:c.me,redraw:paint,people:()=>WD,pub:()=>!C.bl||C.bl.pub===true});
 G.forEach(x=>UN.push(onSnapshot(doc(c.db,"blc",x.cfg),s=>{if(X!==c)return;C[x.k]=s.exists()?s.data()||{}:{};board(c,x);paint()},()=>{if(X===c){C[x.k]={er:1};paint()}})))}
// لوحة الأبطال تُقرأ فقط لمن يحق له اللعب (غيره ترفضه القاعدة)
function board(c,x){if(R[x.k]||!open(x))return;R[x.k]=1;
 if(x.k==="bl"&&!R.cup){R.cup=1;UN.push(onSnapshot(doc(c.db,"blt","main"),s=>{if(X!==c)return;CT=s.exists()?s.data()||null:null;paint()},()=>{R.cup=0}));UN.push(onSnapshot(doc(c.db,"blt","try"),s=>{if(X!==c)return;TR=s.exists()?s.data()||null:null;paint()},()=>{}))}
 if(!R.wd){R.wd=1;UN.push(onSnapshot(collection(c.db,"whdir"),s=>{if(X!==c)return;const o={};s.docs.forEach(d=>{o[String(d.id).toLowerCase()]=d.data()||{}});WD=o;paint()},()=>{}))}
 UN.push(onSnapshot(collection(c.db,x.col),s=>{if(X!==c)return;L[x.k]=s.docs.map(d=>d.data()||{});paint()},()=>{if(X===c){L[x.k]="x";R[x.k]=0;paint()}}))}
export function stopGames(){stopCup();UN.forEach(f=>{try{f()}catch(e){}});UN=[];document.removeEventListener("click",onClick);document.removeEventListener("change",onChange);X=null;C={};R={};L={};WD={};B="xo";ALL=false;HOW=false;BUSY={};CT=TR=null}
// الترتيب: الأكثر نقاطاً، ثم الأكثر فوزاً، ثم الأقل خسارة، والمتساوون في مركز واحد
const N=v=>Math.max(0,Math.floor(+v||0));
export function rankList(rows){const a=(rows||[]).filter(r=>r&&r.e).map(r=>({e:String(r.e),nm:r.nm||String(r.e).split("@")[0],w:N(r.w),l:N(r.l),d:N(r.d),p:N(r.p),cn:r.cn!=null?N(r.cn):1000})).sort((x,y)=>y.p-x.p||y.w-x.w||x.l-y.l);let k=0;a.forEach((r,i)=>{const q=a[i-1];if(!q||r.p!==q.p||r.w!==q.w||r.l!==q.l)k=i+1;r.k=k;r.rk=rankOf(r.p)});return a}
const card=x=>{const c=C[x.k],in1=`<div class="gmz-i"><img src="${x.img}" alt="${x.alt}" loading="lazy" decoding="async"></div><div class="gmz-x"><div><h2>${x.n}</h2><p>${x.d}</p></div>`;
 return open(x)?`<a class="gmz-c" href="${x.url}">${in1}<span class="gmz-go">العب الآن</span></div></a>`:`<div class="gmz-c">${in1}<span class="gmz-go gmz-sn">${!c?"لحظة…":c.er?"تعذّر الاتصال":"قريباً"}</span></div></div>`};
const st=(t,v)=>`<span>${t}</span> <bdi dir="ltr" data-notr>${v}</bdi>`;
const row=r=>{const w=WD[r.e]||{},nm=w.n&&w.n!=="المالك"?w.n:r.nm;return `<div class="gmz-r${r.e===X.me.e?" me":""}"><span class="gmz-k${r.k<=3?" m"+r.k:""}" data-notr>${r.k}</span><div><b><span data-notr>${E(nm)}</span>${w.vf===true?VFB:""}</b><small><span>${r.rk.name}</span> · ${st("فوز",r.w)}${B==="xo"?" · "+st("تعادل",r.d):""} · ${st("خسارة",r.l)}${B==="bl"?" · "+st("العملات",r.cn):""}</small></div><span class="gmz-p"><bdi dir="ltr" data-notr>${r.p}</bdi><small>نقطة</small></span></div>`};
// 🏆 (v551) سطر واحد حسب الحالة: سجّل، أو مباراتك القادمة، أو البطل
function cupBar(){const T=CT;if(!T||!T.pl||T.st==="off")return "";const i=meIx(T,X.me.e),en=!!(window.TZL&&window.TZL.lang==="en"),w=ms=>`<bdi data-notr>${E(whenTxt(ms,en,Date.now()))}</bdi>`,n=k=>`<span data-notr>${E((T.pl[k]||{}).n)}</span>`,nu=v=>`<bdi dir="ltr" data-notr>${v}</bdi>`;let t="",go="افتح الكأس",url="./cup.html",no=i>=0?T.pl[i].no:8;
 if(T.st==="reg"){const op=Date.now()<T.rc;t=(i>=0?"<span>أنت في البطولة.</span> ":"")+(op?`<span>التسجيل مفتوح حتى</span> ${w(T.rc)} · <span>المسجّلون</span> ${nu(T.pl.length)} <span>من</span> ${nu(T.cap)}`:"<span>أُغلق التسجيل، والقرعة قريباً.</span>");if(i<0&&op&&T.pl.length<T.cap)go="سجّل الآن"}
 else if(T.st==="done"){t=`<span>البطل:</span> ${n(T.ch)}`;no=8}
 else{const m=i>=0?nextOf(T,i):null,a=m||nextOf(T,null);if(!m&&a&&a.st==="play"){go="شاهد المباراة";url="./bl.html?see="+E(a.id)}t=!a?"":m?`<span>${m.st==="play"?"مباراتك جارية ضد":"مباراتك القادمة ضد"}</span> ${n(m.a===i?m.b:m.a)}${m.st==="play"?"":" · "+w(m.at)}`:`<span>${a.st==="play"?"المباراة الجارية:":"المباراة القادمة:"}</span> ${n(a.a)} <span>ضد</span> ${n(a.b)}${a.st==="play"?"":" · "+w(a.at)}`}
 return `<a class="gmz-cup" href="${url}">${ball(no,52)}<div><h2>كأس ذيب</h2><p>${t}</p></div><span class="gmz-go">${go}</span></a>`}
// 🧪 (v560) تجربة البطولة: تظهر لطرفيها فقط
function tryBar(){const T=TR;if(!T||T.st==="off"||!(T.who||[]).includes(X.me.e))return "";const p=T.pl.find(q=>q.e===X.me.e),m=T.st==="on"?nextOf(T,meIx(T,X.me.e)):null,t=T.st==="reg"?p?"بانتظار أن يختار زميلك كرته، ثم تبدأ القرعة وحدها.":"اختر كرتك لتبدأ التجربة بينك وبين زميلك.":T.st==="done"?"اكتملت التجربة. شاهد التتويج.":m&&m.st==="play"?"مباراتك التجريبية جارية الآن.":m&&m.ph==="f"?"النهائي التجريبي جاهز.":"مباراتك التجريبية جاهزة.";
 return `<a class="gmz-cup" href="./cup.html?try=1">${ball(p?p.no:1,52)}<div><h2>تجربة كأس ذيب</h2><p>${t}</p></div><span class="gmz-go">ادخل التجربة</span></a>`}
export function gamesView(){if(!X)return "";const on=G.filter(open);
 let o=`<div class="gmz">${open(G[1])?tryBar()+cupBar():""}<div class="gmz-g">${G.map(card).join("")}</div>`;
 if(on.length){if(!on.some(x=>x.k===B))B=on[0].k;const x=G.find(q=>q.k===B),q=L[B],a=Array.isArray(q)?rankList(q):[],S=ALL?a.slice(0,100):a.slice(0,TOP);
  o+=`<section class="gmz-b"><div class="gmz-h"><h3>لوحة الأبطال</h3>${on.length>1?`<div class="gmz-sg" role="group" aria-label="اختر اللعبة">${on.map(y=>`<button type="button" data-gmz="b:${y.k}" aria-pressed="${y.k===B}">${y.k==="xo"?"إكس أو":"البلياردو"}</button>`).join("")}</div>`:""}</div>`;
  o+=q==="x"?`<p class="gmz-e">تعذّرت قراءة لوحة الأبطال. تأكّد من الإنترنت ومن لصق القواعد الجديدة.</p>`:!q?`<p class="gmz-e">جاري التحميل…</p>`:a.length?S.map(row).join(""):`<p class="gmz-e">لا توجد نتائج بعد. كن أول من يفوز.</p>`;
  o+=`<div class="gmz-m">${a.length>TOP&&!ALL?`<button type="button" data-gmz="all">عرض كل اللاعبين</button>`:""}<button type="button" data-gmz="how" aria-expanded="${HOW}">كيف تُحسب النقاط</button></div>${HOW?`<ul class="gmz-w">${x.how.map(h=>`<li>${h}</li>`).join("")}</ul>`:""}</section>`}
 if(own())o+=cupView();
 if(X.root)o+=`<section class="gmz-b"><h3>من يرى الألعاب</h3>${G.map(x=>{const p=!!(C[x.k]&&C[x.k].pub===true);return `<label class="gmz-sw"><input type="checkbox" data-gmzp="${x.k}"${p?" checked":""}${BUSY[x.k]||!C[x.k]?" disabled":""}><span><span>${x.n}</span><small>${p?"مفتوحة لكل حسابات الإدارة":x.k==="bl"?"مقفولة: لك ولمالك النظام، ويظهر للباقين «قريباً»":"مقفولة: لك وحدك، ويظهر للباقين «قريباً»"}</small></span></label>`}).join("")}</section>`;
 return o+`</div>`}
function onClick(e){const b=e.target.closest&&e.target.closest("[data-gmz]");if(!b||!X)return;const v=b.getAttribute("data-gmz");
 if(v==="all")ALL=true;else if(v==="how")HOW=!HOW;else if(v==="b:xo"||v==="b:bl"){B=v.slice(2);ALL=false}paint();
 const n=document.querySelector(`[data-gmz="${v}"]`);if(n)n.focus({preventScroll:true})}
async function onChange(e){const t=e.target,k=t&&t.getAttribute&&t.getAttribute("data-gmzp"),x=G.find(q=>q.k===k);if(!x||!X||!X.root||BUSY[k])return;const c=X,pub=!!t.checked;BUSY[k]=1;t.disabled=true;
 try{await withTimeout(setDoc(doc(c.db,"blc",x.cfg),{pub,at:Date.now(),by:{e:c.me.e,n:String(c.me.n||c.me.e).slice(0,60)}}),12000);if(X===c){C[k]={pub};c.toast(pub?"فُتحت اللعبة لكل الإدارة ✅":"أُقفلت اللعبة ✅")}}
 catch(err){const w=await failReason(err);if(X===c)c.toast(w==="denied"?"رُفض الحفظ. ربما لم تُحدَّث القواعد بعد.":FAIL_MSG[w]||"تعذّر الحفظ")}
 delete BUSY[k];if(X===c){t.checked=!!(C[k]&&C[k].pub===true);t.disabled=false;paint()}}
