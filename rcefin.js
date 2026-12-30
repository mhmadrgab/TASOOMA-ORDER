// 🎆 (v597، 30 ديسمبر 2026) ختام «فعالية ديسمبر» (طلب محمد: احتفال بمن حقق التارجت على مدى أيام الفعالية + تذكير جميل بأن بكرة آخر يوم).
// يعمل وحده بالتاريخ من M.to: "t" = غداً آخر يوم · "z" = اليوم آخر يوم · "e" = انتهت (3 أيام) · "" = لا شيء.
//  - finCard: كارت العدّاد أعلى صفحة الفعالية · miniFin: شريط صفحة الطلب · wallCard: لوحة الأبطال (نجمة لكل يوم تحقق هدفه)
//  - openStory: القصة بملء الشاشة (#rcst): أيام الفرع، نجومه، الأبطال، العدّاد. تفتح وحدها مرة كل يوم على جهاز الفرع ولا تقاطع من يكتب
//  - liveHits: فرع حقق هدف اليوم الآن = شريط تهنئة صغير، والفرع نفسه = احتفال «مبروك»
// كله من rce_data الموجودة (نسب الفروع فقط، وريالات الفرع لنفسه)، بلا قواعد ولا سيرفر ولا أي كتابة. الكلاسات rcf-.
import * as C from "./rcecore.js";
const N=C.N,E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const g=id=>document.getElementById(id);
const NB=v=>`<bdi dir="ltr" class="rce-n" data-notr>${E(v)}</bdi>`,BN=n=>`<span data-notr>${E(n)}</span>`;
const sar=v=>NB(Math.round(N(v)).toLocaleString("en-US")),P0=v=>NB(Math.round(N(v))+"%");
const dyT=d=>`${C.WD[C.wdOf(d)]} ${NB(+d.slice(8,10))} ${C.MONTHS[+d.slice(5,7)-1]}`;
const calm=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches||document.documentElement.classList.contains("lite")}catch(e){return false}};
/* ---- الحساب ---- */
export function phase(M,t){t=t||C.today();if(!M||!M.on||!M.days.length)return "";if(t===M.to)return "z";if(t>=M.fr&&C.addD(t,1)===M.to)return "t";return t>M.to&&t<=C.addD(M.to,3)?"e":""}
// لوحة الأبطال: كل فرع ونجومه (أيام تحقيق الهدف). الأكثر نجوماً أولاً، والتعادل في العدد = نفس المركز، والأونلاين وحده لأنه خارج المنافسة
export function honor(M){
 const D=C.played(M),row=o=>{const s=C.stats(M,o),hits=D.filter(d=>o.dp[d]!=null&&o.dp[d]>=100);let bd="",bp=-1;D.forEach(d=>{const p=o.dp[d];if(p!=null&&p>bp){bp=p;bd=d}});return {c:o.c,n:o.n,win:s.win,best:s.best,hits,bd,bp:bd?bp:null,rp:o.rp,k:0}};
 const R=C.racers(M).map(row),A=R.filter(x=>x.win>0).sort((x,y)=>y.win-x.win||y.best-x.best||N(y.rp)-N(x.rp)||(x.c<y.c?-1:1));let k=0;A.forEach((x,i)=>{if(!i||x.win!==A[i-1].win)k=i+1;x.k=k});
 const cnt={};D.forEach(d=>{cnt[d]=0});A.forEach(x=>x.hits.forEach(d=>{cnt[d]++}));let td="",tn=0;D.forEach(d=>{if(cnt[d]>tn){tn=cnt[d];td=d}});
 return {A,out:M.br.filter(o=>o.out).map(row).filter(x=>x.win>0),n:R.length,tot:A.reduce((a,x)=>a+x.win,0),cnt,td,tn,of:c=>{const o=C.one(M,c);return o?R.find(x=>x.c===c)||row(o):null}}}
/* ---- العدّاد ---- */
const endAt=to=>new Date(+to.slice(0,4),+to.slice(5,7)-1,+to.slice(8,10)+1);
const p2=v=>(v<10?"0":"")+v;
export function tickFin(){const a=document.querySelectorAll("[data-rcf-cd]");if(!a.length)return;a.forEach(x=>{const s=Math.max(0,Math.floor((endAt(x.getAttribute("data-e"))-Date.now())/1000)),H=Math.floor(s/3600),v={h:p2(H),m:p2(Math.floor(s%3600/60)),s:p2(s%60)},k=x.getAttribute("data-rcf-cd"),t=k==="c"?v.h+":"+v.m+":"+v.s:v[k];
 if(x.textContent!==t){x.textContent=t;if(k!=="c"&&!calm()){x.classList.remove("rcf-fl");void x.offsetWidth;x.classList.add("rcf-fl")}}})}
const cd=M=>`<div class="rcf-cd" dir="ltr">${[["h","ساعة"],["m","دقيقة"],["s","ثانية"]].map(x=>`<span><b data-notr data-rcf-cd="${x[0]}" data-e="${M.to}">--</b><small>${x[1]}</small></span>`).join("")}</div>`;
/* ---- الصفحة ---- */
const TT={t:"غداً آخر يوم في الفعالية",z:"اليوم آخر يوم في الفعالية",e:"انتهت الفعالية، وشكراً لكل فرع"};
export function finCard(M,o,adm){const f=phase(M);if(!f)return "";const H=honor(M),me=o&&H.of(o.c),t=C.today(),won=o&&o.dp[t]!=null&&o.dp[t]>=100;
 const ln=f==="e"?"كل نجمة هنا يوم تعب فيه فريق كامل حتى تحقق الهدف.":adm?(f==="t"?"يومان على خط النهاية، وكل فرع أمامه نجمتان.":"آخر نجمة في الفعالية تُكسب اليوم."):won?(f==="t"?"نجمة اليوم في رصيدكم، وغداً آخر نجمة في الفعالية.":"أنهيتم الفعالية بنجمة، أحسنتم!"):f==="t"?"أمامكم نجمتان: واحدة اليوم والأخيرة غداً.":"آخر نجمة في الفعالية بانتظاركم اليوم.";
 return `<section class="rcf-last rcf-${f}"><span class="rcf-sh" aria-hidden="true"></span><img class="rcf-kid" src="./theeb/theeb-07-bye.webp" alt="" width="418" height="668"><div class="rcf-tx"><h2>${TT[f]}</h2><p>${ln}</p>`+
  `<div class="rcf-bt"><button type="button" class="rcf-go" data-rce="fst">▶ ${adm?"قصة الفعالية":"قصة فرعكم في الفعالية"}</button>${adm?(M.full&&H.A.length?`<button type="button" class="rcf-g2" data-rce="fps" data-k="h">🖼️ بوستر الأبطال</button>`:"")+(M.full&&f!=="e"?`<button type="button" class="rcf-g2" data-rce="fps" data-k="z">🖼️ بوستر آخر يوم</button>`:""):me&&me.win?`<button type="button" class="rcf-g2" data-rce="fps" data-k="c" data-c="${E(o.c)}">🖼️ بطاقة إنجاز فرعكم</button>`:""}</div></div>`+
  (f==="e"?"":`<div class="rcf-ct"><small>باقٍ على نهاية الفعالية</small>${cd(M)}</div>`)+`</section>`}
export function miniFin(M,o){const f=phase(M);if(!f||f==="e"||!o)return "";const t=C.today(),x=C.tOf(M,o,t),won=o.dp[t]!=null&&o.dp[t]>=100;
 return `<button type="button" class="rce-mini rcf-mini" data-rce="open"><span class="rcf-sh" aria-hidden="true"></span><span class="rce-mf" aria-hidden="true">${f==="t"?"⏳":"🔥"}</span><span class="rce-mt"><b>${TT[f]}</b><small>${won?"⭐ حققتم هدف اليوم، أحسنتم":`هدف اليوم: <b>${sar(x)}</b> ريال`}</small></span><span class="rcf-mc" dir="ltr" data-notr data-rcf-cd="c" data-e="${M.to}">--:--:--</span><span class="rce-go">افتح الفعالية ←</span></button>`}
const cells=(M,x)=>`<span class="rcf-ce" aria-hidden="true">${M.days.map(d=>`<i class="${x.hits.indexOf(d)>=0?"rcf-on":""}"></i>`).join("")}</span>`;
const TOPN=12;
export function wallCard(M,me,adm,all){if(!phase(M))return "";const H=honor(M);if(!H.A.length)return "";const tag=adm&&M.full?"button":"div";
 const one=(x,out)=>`<${tag}${tag==="button"?` type="button" data-rce="fps" data-k="c" data-c="${E(x.c)}"`:""} class="rcf-w${!out&&x.k===1?" rcf-w1":""}${x.c===me?" rcf-me":""}"><span class="rcf-wn">${BN(x.n)}${x.c===me?`<em class="rce-you">أنتم</em>`:""}${out?`<em class="rce-you">خارج المنافسة</em>`:""}</span><span class="rcf-wc">${NB(x.win)} <i>${!out&&x.k===1?"👑":"⭐"}</i></span>${cells(M,x)}</${tag}>`;
 let L=all?H.A:H.A.slice(0,TOPN);if(me&&!all){const m=H.A.find(x=>x.c===me);if(m&&L.indexOf(m)<0)L=L.slice(0,TOPN-1).concat(m)}
 return `<div class="rce-row"><div class="rce-c rcf-wall"><h3>🏆 أبطال الفعالية<span class="rce-sp"></span><small>نجمة لكل يوم تحقق فيه هدف الفرع</small></h3><div class="rcf-ws">${L.map(x=>one(x)).join("")}${all||H.A.length<=TOPN?H.out.map(x=>one(x,1)).join(""):""}</div>`+
  `<div class="rcf-wf">${H.A.length>TOPN&&!all?`<button type="button" class="rce-btn" data-rce="fwl"><span>عرض كل الأبطال (${NB(H.A.length)})</span></button>`:""}${tag==="button"?`<span class="rce-mut">اضغط على أي فرع لتجهيز بطاقة تهنئة باسمه.</span>`:""}</div></div></div>`}
/* ---- القصة ---- */
let ST=null;
export function closeStory(){if(!ST)return;const s=ST;ST=null;clearTimeout(s.tm);if(s.fx)s.fx();document.removeEventListener("keydown",s.key,true);s.el.remove();if(s.back&&s.back.focus)try{s.back.focus({preventScroll:true})}catch(e){}}
export const storyOn=()=>!!ST;
const beads=(M,hit,sub)=>`<div class="rcf-bd">${M.days.map((d,i)=>{const on=hit(d),pl=M.last&&d<=M.last;return `<span class="${on?"rcf-on":pl?"rcf-of":""}${d===C.today()?" rcf-td":""}" style="--i:${i}"><i>${on?"⭐":""}</i><b>${NB(+d.slice(8,10))}</b>${sub?`<small>${pl?NB(sub(d)):""}</small>`:""}</span>`}).join("")}</div>`;
const chip=(e,t,v)=>`<div class="rcf-ch"><i>${e}</i><span>${t}</span><b>${v}</b></div>`;
function lastSlide(M,o,adm,f,win){const t=C.today(),nx=C.addD(t,1);
 if(f==="e")return {ms:0,fx:"conf",h:`<img class="rcf-hero" src="./theeb/theeb-07-bye.webp" alt=""><h1 class="rcf-hg">شكراً لكم</h1><h2>انتهت الفعالية، وبقيت نجومها لأصحابها</h2><div class="rcf-ac"><button type="button" class="rcf-go" data-rcf="go">شاهد النتائج</button>${!adm&&win?`<button type="button" class="rcf-g2" data-rcf="cd">🖼️ بطاقة إنجاز فرعكم</button>`:""}</div>`};
 const L=C.racers(M),sum=d=>{let s=0;L.forEach(x=>{s+=N(C.tOf(M,x,d))});return s},T=d=>adm?sum(d):C.tOf(M,o,d),who=adm?"هدف الفروع":"هدفكم";
 return {ms:0,fx:"dust",h:`<img class="rcf-hero" src="./theeb/theeb-07-bye.webp" alt=""><h1 class="rcf-hg rcf-xl">${f==="t"?"غداً":"اليوم"}</h1><h2>آخر يوم في الفعالية</h2>${cd(M)}<div class="rcf-tg">${f==="t"?`<span>${who} اليوم <b>${sar(T(t))}</b> ريال</span><span>${who} غداً <b>${sar(T(nx))}</b> ريال</span>`:`<span>${who} اليوم <b>${sar(T(t))}</b> ريال</span>`}</div><p>${f==="t"?"يوم واحد يكفي لنجمة جديدة، فلنجعل النهاية أجمل من البداية.":"آخر نجمة في الفعالية تنتظر من يأخذها."}</p><div class="rcf-ac"><button type="button" class="rcf-go" data-rcf="go">هيا بنا</button>${!adm&&win?`<button type="button" class="rcf-g2" data-rcf="cd">🖼️ بطاقة إنجاز فرعكم</button>`:""}</div>`}}
function wallSlide(M,H,me){const T=H.A.slice(0,5),R=H.A.slice(5);
 return {ms:9000,fx:"conf",h:`<h2 class="rcf-hg rcf-md">أبطال الفعالية</h2><p>نجمة لكل يوم تحقق فيه هدف الفرع</p><div class="rcf-rk">${T.map((x,i)=>`<div class="${x.k===1?"rcf-r1":""}${x.c===me?" rcf-me":""}" style="--i:${i}"><span>${x.k===1?"👑":NB(x.k)}</span><b>${BN(x.n)}</b>${cells(M,x)}<em>${NB(x.win)} ⭐</em></div>`).join("")}</div>${R.length?`<div class="rcf-rs">${R.map((x,i)=>`<span class="${x.c===me?"rcf-me":""}" style="--i:${i}">${BN(x.n)} <b>${NB(x.win)}</b></span>`).join("")}</div>`:""}`}}
export function slides(M,code,adm){const f=phase(M);if(!f)return [];const o=code?C.one(M,code):null,H=honor(M),S=[];if(!adm&&!o)return [];
 const span=`<p>من ${dyT(M.fr)} إلى ${dyT(M.to)}</p>`;
 if(adm){S.push({ms:6500,fx:"dust",h:`<small class="rcf-kk">قصة الفروع في</small><h1 class="rcf-hg" data-notr>${E(M.nm)}</h1>${beads(M,d=>N(H.cnt[d])>0,d=>N(H.cnt[d]))}<p>الرقم تحت كل يوم = عدد الفروع التي حققت هدفه</p>`});
  if(H.tot)S.push({ms:7500,fx:"fire",h:`<h2>مجموع النجوم التي كسبتها الفروع</h2><div class="rcf-medal"><b data-up="${H.tot}">${NB(H.tot)}</b><i>⭐</i></div><div class="rcf-cs">${chip("🏬","فروع حققت الهدف مرة على الأقل",NB(H.A.length+" / "+H.n))}${H.td?chip("🚀","أكثر يوم حققت فيه الفروع هدفها",dyT(H.td)):""}</div><p>شكراً لكل موظف وقف خلف نجمة من هذه النجوم.</p>`})}
 else{const me=H.of(o.c),RR=C.raceRank(M),rk=RR.find(x=>x.c===o.c);
  S.push({ms:6000,fx:"dust",h:`<small class="rcf-kk" data-notr>${E(M.nm)}</small><h2>قصة فرع</h2><h1 class="rcf-hg" data-notr>${E(o.n)}</h1>${beads(M,d=>me.hits.indexOf(d)>=0)}${span}`});
  if(me.win)S.push({ms:7500,fx:"fire",h:`<h2>عدد المرات التي حققتم فيها هدف اليوم</h2><div class="rcf-medal"><b data-up="${me.win}">${NB(me.win)}</b><i>⭐</i></div><div class="rcf-cs">${me.bd?chip("🚀",`أفضل يوم لكم: ${dyT(me.bd)}`,P0(me.bp)):""}${me.best>1?chip("🔥","أطول سلسلة أيام متتالية",NB(me.best)):""}${rk?chip("🏁","مركزكم في الفعالية",NB(rk.k+" / "+RR.length)):""}</div><p>شكراً لكل واحد في الفرع، هذه النجوم من صنعكم.</p>`});
  else if(me.bd)S.push({ms:6500,fx:"dust",h:`<h2>أقرب يوم وصلتم فيه إلى الهدف</h2><div class="rcf-medal rcf-m2"><b>${P0(me.bp)}</b></div><p>${dyT(me.bd)}</p><h2>${f==="e"?"شكراً لجهدكم طوال أيام الفعالية":"نجمتكم الأولى ما زالت ممكنة"}</h2>`})}
 if(H.A.length)S.push(wallSlide(M,H,o?o.c:""));
 S.push(lastSlide(M,o,adm,f,!!(o&&H.of(o.c).win)));return S}
export function winSlide(M,o){const t=C.today(),f=phase(M),H=honor(M),me=H.of(o.c);return [{ms:0,fx:"fire",h:`<img class="rcf-hero" src="./theeb/theeb-07-bye.webp" alt=""><h1 class="rcf-hg rcf-xl">مبروك!</h1><h2>${BN(o.n)}</h2><div class="rcf-tg"><span>حققتم هدف اليوم بنسبة <b>${P0(o.dp[t])}</b></span><span>رصيدكم من النجوم <b>${NB(me.win)} ⭐</b></span></div><p>${f==="z"?"ختمتم الفعالية بنجمة، أحسنتم!":"وغداً آخر يوم في الفعالية، فرصتكم لنجمة أخيرة."}</p><div class="rcf-ac"><button type="button" class="rcf-go" data-rcf="x">شكراً</button><button type="button" class="rcf-g2" data-rcf="cd">🖼️ بطاقة إنجاز فرعكم</button></div>`}]}
// ctx: {go(), card()} · الأسهم والضغط على الجانبين للتنقل، والضغط المطوّل يوقف، وEsc أو ✕ يقفل
export function openStory(S,ctx){if(!S||!S.length)return false;closeStory();css();const el=document.createElement("div");el.id="rcst";el.className="on rce";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","قصة الفعالية");el.setAttribute("data-noico","");el.tabIndex=-1;
 el.innerHTML=`<span class="rcf-ray" aria-hidden="true"></span><canvas class="rcf-cv" aria-hidden="true"></canvas><div class="rcf-pg" aria-hidden="true">${S.length>1?S.map(()=>"<i><u></u></i>").join(""):""}</div><button type="button" class="rcf-x" data-rcf="x" aria-label="إغلاق">✕</button><div class="rcf-sg" aria-live="polite"></div>${S.length>1?`<div class="rcf-nv"><button type="button" data-rcf="pv">السابق</button><button type="button" data-rcf="nx">التالي</button></div>`:""}`;
 const s=ST={el,i:-1,tm:0,back:document.activeElement,fx:null,left:0,t0:0};document.body.appendChild(el);const box=el.querySelector(".rcf-sg"),bars=el.querySelectorAll(".rcf-pg i");
 const arm=ms=>{clearTimeout(s.tm);s.left=ms;s.t0=performance.now();if(ms)s.tm=setTimeout(()=>{if(ST===s)show(s.i+1)},ms)};
 const show=i=>{if(i<0||i>=S.length)return;s.i=i;const x=S[i];bars.forEach((b,k)=>{b.className=k<i?"rcf-dn":k===i?"rcf-cu":"";b.firstChild.style.animationDuration=(x.ms||1)+"ms"});
  box.innerHTML=`<div class="rcf-sl">${x.h}</div>`;box.scrollTop=0;if(s.fx)s.fx();s.fx=fx(el.querySelector("canvas"),x.fx);el.classList.toggle("rcf-z",i===S.length-1);const pv=el.querySelector('[data-rcf="pv"]');if(pv)pv.disabled=i===0;countUp(box);tickFin();arm(x.ms)};
 el.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-rcf]"),a=b&&b.getAttribute("data-rcf");if(window.__tzBk){closeStory();return}
  if(a==="x"){closeStory();return}if(a==="go"){closeStory();if(ctx.go)ctx.go();return}if(a==="cd"){closeStory();if(ctx.card)ctx.card();return}if(a==="pv"){show(s.i-1);return}if(a==="nx"){show(s.i+1);return}
  if(S.length>1&&!s.held)show(s.i+(e.clientX<innerWidth*.65?1:-1))});
 let hd=0;const hold=on=>{if(on){hd=setTimeout(()=>{s.held=true;clearTimeout(s.tm);s.left=Math.max(0,s.left-(performance.now()-s.t0));el.classList.add("rcf-ps")},260)}else{clearTimeout(hd);if(s.held){el.classList.remove("rcf-ps");if(S[s.i].ms)arm(Math.max(300,s.left));setTimeout(()=>{s.held=false},30)}}};
 el.addEventListener("pointerdown",e=>{if(!(e.target.closest&&e.target.closest("button")))hold(true)});["pointerup","pointercancel","pointerleave"].forEach(k=>el.addEventListener(k,()=>hold(false)));
 s.key=e=>{if(ST!==s)return;if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeStory()}else if(e.key==="ArrowLeft"){e.preventDefault();show(s.i+1)}else if(e.key==="ArrowRight"){e.preventDefault();show(s.i-1)}else if(e.key==="Tab"){const B=[].slice.call(el.querySelectorAll("button")).filter(b=>!b.disabled&&b.offsetParent!==null),k=B.indexOf(document.activeElement);if(B.length){e.preventDefault();B[(k+(e.shiftKey?-1:1)+B.length)%B.length].focus()}}};
 document.addEventListener("keydown",s.key,true);show(0);el.focus({preventScroll:true});return true}
function countUp(box){const b=box.querySelector("[data-up]");if(!b||calm())return;const n=+b.getAttribute("data-up"),t0=performance.now()+500,D=1300,f=b.querySelector("bdi")||b;f.textContent="0";const st=()=>{if(!b.isConnected)return;const k=Math.max(0,Math.min(1,(performance.now()-t0)/D)),v=String(Math.round(n*(1-Math.pow(1-k,3))));if(f.textContent!==v)f.textContent=v;if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
/* ---- الألعاب النارية والقصاصات (canvas خفيف: حتى 260 جسيماً، ويتوقف مع القفل أو الصفحة المخفية) ---- */
const CO=["#f6c770","#fff1d6","#d99a1c","#ec8070","#cfb1c8","#8bd3e0","#d3dcae"];
function fx(cv,kind){if(!cv)return null;const x=cv.getContext("2d");let W=0,H=0,r=0,off=false,P=[],last=performance.now(),nxt=0;const R=(a,b)=>a+Math.random()*(b-a);
 const size=()=>{const d=Math.min(1.5,window.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0)};size();if(calm()||!kind){x.clearRect(0,0,W,H);return null}
 addEventListener("resize",size);
 const burst=(bx,by)=>{const c=CO[Math.floor(R(0,CO.length))],c2=CO[Math.floor(R(0,CO.length))],n=Math.min(60,260-P.length),sp=R(150,260);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R(-.05,.05),v=sp*(i%3?1:.6)*R(.85,1.1);P.push({k:0,x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R(1,1.7),t:0,c:i%3?c:c2,s:R(1.4,2.6)})}};
 const st=now=>{if(off)return;r=requestAnimationFrame(st);const dt=Math.min(.05,(now-last)/1000);last=now;nxt-=dt;
  if(kind==="fire"&&nxt<=0){nxt=R(.45,.95);P.push({k:1,x:R(W*.12,W*.88),y:H+8,vx:R(-18,18),vy:-Math.sqrt(2*240*H*R(.62,.88)),l:9,t:0,c:"#fff1d6",s:2.2})}
  if(kind==="conf"&&nxt<=0){nxt=.09;if(P.length<130)P.push({k:2,x:R(0,W),y:-14,vx:R(-22,22),vy:R(70,150),l:9,t:R(0,6),c:CO[Math.floor(R(0,CO.length))],s:R(5,9)})}
  if(kind==="dust"&&nxt<=0){nxt=.12;if(P.length<70)P.push({k:3,x:R(0,W),y:H+6,vx:R(-8,8),vy:-R(22,60),l:R(6,11),t:0,c:CO[Math.floor(R(0,3))],s:R(.8,2.4)})}
  x.globalCompositeOperation="source-over";x.clearRect(0,0,W,H);if(kind!=="conf")x.globalCompositeOperation="lighter";const Q=[];
  P.forEach(p=>{p.t+=dt;if(p.k===0){p.vx*=1-1.5*dt;p.vy=p.vy*(1-1.5*dt)+95*dt}else if(p.k===1){p.vy+=240*dt;if(p.vy>-24){burst(p.x,p.y);return}}p.x+=p.vx*dt;p.y+=p.vy*dt;const a=p.k===0?Math.max(0,1-p.t/p.l):p.k===3?Math.sin(Math.min(1,p.t/p.l)*Math.PI)*(.55+.45*Math.sin(p.t*5)):1;if(p.t>p.l&&p.k!==2||p.y>H+20||p.y<-30&&p.k===3)return;Q.push(p);
   x.globalAlpha=Math.max(0,a);x.fillStyle=p.c;if(p.k===2){x.save();x.translate(p.x+Math.sin(p.t*2)*10,p.y);x.rotate(p.t*2.2);x.scale(1,Math.cos(p.t*4));x.fillRect(-p.s/2,-p.s*.8,p.s,p.s*1.6);x.restore()}
   else{if(p.k<2){x.strokeStyle=p.c;x.lineWidth=p.s;x.lineCap="round";x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);x.stroke()}else{x.beginPath();x.arc(p.x,p.y,p.s,0,6.3);x.fill()}}});
  P=Q.concat(P.filter(p=>p.k===0&&p.t===0));x.globalAlpha=1};
 r=requestAnimationFrame(st);return ()=>{off=true;cancelAnimationFrame(r);removeEventListener("resize",size);x.globalCompositeOperation="source-over";x.clearRect(0,0,W,H)}}
/* ---- «حقق الهدف الآن» ---- */
let HK="",HS=null;
export function resetHits(){HK="";HS=null}
// يرجع الفروع التي عبرت 100% منذ آخر قراءة (أول قراءة لا تُعلن شيئاً)
export function newHits(M){const t=C.today(),f=phase(M);if(f!=="t"&&f!=="z"){HS=null;return []}const now=C.racers(M).filter(o=>o.dp[t]!=null&&o.dp[t]>=100).map(o=>o.c),k=M.id+t;if(HK!==k||!HS){const first=HK!==k;HK=k;if(first||!HS){HS=new Set(now);return []}}
 const nw=now.filter(c=>!HS.has(c));nw.forEach(c=>HS.add(c));return nw}
export function hitBar(names){if(!names.length)return;css();const o=g("rcfl");if(o)o.remove();const d=document.createElement("div");d.id="rcfl";d.className="rce";d.setAttribute("role","status");d.setAttribute("data-noico","");d.innerHTML=`<i>🎉</i><span>${names.length===1?`<b>${BN(names[0])}</b> <span>حقق هدف اليوم الآن</span>`:`<span>حققت هدف اليوم الآن:</span> <b>${names.slice(0,4).map(BN).join("، ")}</b>`}</span>`;document.body.appendChild(d);setTimeout(()=>{if(d.isConnected)d.remove()},8000)}
/* ---- التصميم (ألوان لوحة تاسومة فقط) ---- */
export function css(){if(g("rcf-css"))return;const s=document.createElement("style");s.id="rcf-css";s.textContent=CSS;document.head.appendChild(s)}
const CSS=`
.rcf-last{position:relative;overflow:hidden;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:22px;align-items:center;margin-bottom:14px;padding:16px 26px;border-radius:26px;color:#3a2a08;background:linear-gradient(110deg,#fff1d6 0%,#f6c770 42%,#d99a1c 100%);box-shadow:0 18px 36px -22px #8a5a00}
.rcf-last.rcf-z{color:#fff1d6;background:radial-gradient(620px 260px at 92% 0,#c4362b 0,transparent 70%),linear-gradient(110deg,#8a2218,#40191a)}
.rcf-last.rcf-e{color:#fff1d6;background:radial-gradient(620px 260px at 92% 0,#8a5a83 0,transparent 70%),linear-gradient(110deg,#5f3a59,#261c28)}
.rcf-kid{height:150px;width:auto;margin:-4px 0 -22px;filter:drop-shadow(0 10px 12px rgba(58,42,8,.35));animation:rcf-hop 1.9s cubic-bezier(.4,0,.3,1) infinite}
@keyframes rcf-hop{0%,55%,100%{transform:translateY(0)}25%{transform:translateY(-12px) rotate(-1.5deg)}}
.rcf-tx{position:relative;min-width:0}.rcf-tx h2{margin:0;font-size:30px;font-weight:900;line-height:1.25;text-wrap:balance}.rcf-tx p{margin:2px 0 12px;font-size:15px;font-weight:700}
.rcf-bt,.rcf-ac{display:flex;gap:8px;flex-wrap:wrap}
.rcf-go,.rcf-g2{border:0;border-radius:999px;padding:9px 20px;font:inherit;font-size:14px;font-weight:900;cursor:pointer;min-height:44px}
.rcf-go{background:#2a1d2c;color:#f6c770}.rcf-g2{background:rgba(255,250,243,.62);color:#3a2a08}
.rcf-z .rcf-tx .rcf-go,.rcf-e .rcf-tx .rcf-go{background:#f6c770;color:#3a2a08}.rcf-z .rcf-tx .rcf-g2,.rcf-e .rcf-tx .rcf-g2{background:rgba(255,250,243,.16);color:#fff1d6}
.rcf-go:focus-visible,.rcf-g2:focus-visible,.rcf-x:focus-visible,.rcf-nv button:focus-visible{outline:3px solid #8bd3e0;outline-offset:2px}
.rcf-ct{position:relative;text-align:center}.rcf-ct>small{display:block;font-weight:800;font-size:13px;margin-bottom:6px}
.rcf-cd{display:flex;gap:8px;justify-content:center}.rcf-cd span{display:grid;justify-items:center;gap:3px}
.rcf-cd b{display:grid;place-items:center;width:68px;height:68px;border-radius:16px;background:linear-gradient(180deg,#3d2b40 0 49%,#141015 49% 51%,#2a1d2c 51%);color:#fff1d6;font-size:36px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums;box-shadow:0 8px 16px -8px #141015}
.rcf-cd small{font-size:12px;font-weight:800}
.rcf-fl{animation:rcf-flip .42s cubic-bezier(.2,.8,.3,1)}@keyframes rcf-flip{0%{transform:perspective(260px) rotateX(-58deg);opacity:.35}100%{transform:none;opacity:1}}
.rcf-sh{position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 42%,rgba(255,250,243,.6) 50%,transparent 58%);transform:translateX(-100%);animation:rcf-shine 4.6s ease-in-out infinite}
@keyframes rcf-shine{0%,55%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
.rce-mini.rcf-mini{position:relative;overflow:hidden;color:#3a2a08;background:linear-gradient(110deg,#fff1d6,#f6c770 45%,#d99a1c)}
.rcf-mini .rce-mt b,.rcf-mini .rce-mt small,.rcf-mini .rce-mt small b,.rcf-mini .rce-go{color:#3a2a08}
.rcf-mc{background:#2a1d2c;color:#f6c770;border-radius:12px;padding:5px 12px;font-size:19px;font-weight:900;font-variant-numeric:tabular-nums;white-space:nowrap}
.rcf-ws{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr));gap:10px}
.rcf-w{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 10px;align-items:center;padding:11px 14px;border-radius:16px;border:1px solid var(--line2);background:var(--soft);color:var(--ink);font:inherit;text-align:start}
button.rcf-w{cursor:pointer;transition:transform .15s}button.rcf-w:hover{transform:translateY(-2px)}
.rcf-wn{font-weight:900;font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rcf-wc{font-weight:900;font-size:22px;line-height:1.1;white-space:nowrap}.rcf-wc i{font-style:normal;font-size:16px}
.rcf-w1{background:linear-gradient(120deg,#fff1d6,#f6c770);border-color:#d99a1c;color:#3a2a08}.rcf-w.rcf-me{outline:2px solid #8a5a83;outline-offset:1px}
.rcf-ce{grid-column:1/-1;display:flex;gap:3px}.rcf-ce i{flex:1;height:6px;border-radius:3px;background:rgba(116,104,122,.22)}.rcf-ce i.rcf-on{background:#d99a1c}
.rcf-w1 .rcf-ce i{background:rgba(58,42,8,.16)}.rcf-w1 .rcf-ce i.rcf-on{background:#8a5a00}
.rcf-wf{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.rcf-wf>*{margin-top:12px}
#rcst{outline:0;position:fixed;inset:0;z-index:9600;overflow:hidden;color:#fffaf3;direction:rtl;font-family:Cairo,Tahoma,sans-serif;background:radial-gradient(120% 80% at 50% 28%,#5f3a59 0,#3d2b40 38%,#1d1720 78%,#141015 100%);user-select:none;-webkit-user-select:none;animation:rcf-in .35s ease-out;touch-action:manipulation}
@keyframes rcf-in{from{opacity:0}}
.rcf-ray{position:absolute;left:50%;top:36%;width:190vmax;height:190vmax;margin:-95vmax 0 0 -95vmax;background:repeating-conic-gradient(rgba(246,199,112,.075) 0 6deg,transparent 6deg 15deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 58%);mask:radial-gradient(circle,#000 0,transparent 58%);animation:rcf-spin 90s linear infinite}
@keyframes rcf-spin{to{transform:rotate(360deg)}}
.rcf-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.rcf-pg{position:absolute;z-index:3;top:calc(12px + env(safe-area-inset-top));left:16px;right:16px;display:flex;gap:6px}
.rcf-pg i{flex:1;height:4px;border-radius:4px;background:rgba(255,250,243,.24);overflow:hidden}.rcf-pg u{display:block;height:100%;width:0;background:#f6c770;border-radius:4px}
.rcf-pg .rcf-dn u{width:100%}.rcf-pg .rcf-cu u{width:100%;animation:rcf-fill linear}@keyframes rcf-fill{from{width:0}}
.rcf-ps .rcf-pg u{animation-play-state:paused!important}
.rcf-x{position:absolute;z-index:4;top:calc(26px + env(safe-area-inset-top));left:16px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,250,243,.14);color:#fffaf3;font:inherit;font-size:18px;cursor:pointer}
.rcf-sg{position:absolute;z-index:2;inset:0;overflow-y:auto;display:grid;padding:calc(76px + env(safe-area-inset-top)) 20px calc(76px + env(safe-area-inset-bottom))}
.rcf-sl{margin:auto;width:100%;max-width:760px;display:grid;justify-items:center;gap:14px;text-align:center}
.rcf-sl>*{animation:rcf-up .7s cubic-bezier(.16,1,.3,1) both}.rcf-sl>*:nth-child(2){animation-delay:.12s}.rcf-sl>*:nth-child(3){animation-delay:.24s}.rcf-sl>*:nth-child(4){animation-delay:.36s}.rcf-sl>*:nth-child(n+5){animation-delay:.48s}
@keyframes rcf-up{from{opacity:0;transform:translateY(26px)}}
.rcf-sl h1,.rcf-sl h2,.rcf-sl p{margin:0}.rcf-sl h2{font-size:25px;font-weight:800;line-height:1.4;text-wrap:balance}.rcf-sl p{font-size:16px;font-weight:700;color:#e3c8dd;text-wrap:balance;max-width:34em}.rcf-kk{font-size:17px;font-weight:800;color:#e3c8dd}
.rcf-hg{font-size:clamp(50px,11vw,92px);font-weight:900;line-height:1.25;background:linear-gradient(180deg,#fff1d6 10%,#f6c770 50%,#d99a1c 90%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.rcf-sl .rcf-xl{font-size:clamp(76px,19vw,148px);line-height:1.1}.rcf-sl .rcf-md{font-size:clamp(38px,8vw,58px)}
.rcf-bd{display:flex;flex-wrap:wrap;justify-content:center;gap:9px 7px;margin:12px 0}
.rcf-bd span{display:grid;justify-items:center;gap:2px;width:48px;animation:rcf-up .5s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(.5s + var(--i)*.11s)}
.rcf-bd i{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;border:2px dashed rgba(255,250,243,.3);font-style:normal;font-size:21px;line-height:1}
.rcf-bd .rcf-of i{border-style:solid;border-color:rgba(255,250,243,.12);background:rgba(255,250,243,.07)}
.rcf-bd .rcf-on i{border:0;background:radial-gradient(circle at 35% 30%,#fff1d6,#f6c770 45%,#b8720f);box-shadow:0 0 20px rgba(246,199,112,.55)}
.rcf-bd .rcf-td i{outline:3px solid #fffaf3;outline-offset:2px}
.rcf-bd b{font-size:14px;font-weight:800;color:#e3c8dd}.rcf-bd small{font-size:15px;font-weight:900;color:#f6c770;min-height:20px}
.rcf-sl .rcf-medal{position:relative;display:grid;place-content:center;justify-items:center;width:210px;height:210px;margin:10px 0;border-radius:50%;color:#3a2a08;background:radial-gradient(circle at 34% 26%,#fff1d6 0,#f6c770 32%,#d99a1c 66%,#8a5a00 100%);box-shadow:0 0 0 10px rgba(246,199,112,.18),0 0 80px rgba(246,199,112,.5);animation:rcf-coin 1.2s cubic-bezier(.2,.9,.3,1) both}
@keyframes rcf-coin{from{opacity:0;transform:perspective(700px) rotateY(-540deg) scale(.3)}}
.rcf-medal:before{content:"";position:absolute;inset:14px;border-radius:50%;border:2px dashed rgba(58,42,8,.34)}
.rcf-medal b{font-size:96px;font-weight:900;line-height:1}.rcf-medal i{font-style:normal;font-size:32px;line-height:1.1}
.rcf-sl .rcf-m2{color:#fff1d6;background:radial-gradient(circle at 34% 26%,#b48aab,#8a5a83 45%,#3d2b40)}.rcf-m2 b{font-size:58px}
.rcf-cs{display:grid;gap:8px;width:100%;max-width:460px}
.rcf-ch{display:flex;align-items:center;gap:10px;padding:9px 16px;border-radius:14px;background:rgba(255,250,243,.09);font-size:15px;font-weight:700;text-align:start}.rcf-ch i{font-style:normal;font-size:20px}.rcf-ch span{flex:1;min-width:0}.rcf-ch>b{color:#f6c770;font-weight:900;font-size:17px;white-space:nowrap}
.rcf-rk{display:grid;gap:7px;width:100%;max-width:540px}
.rcf-rk>div{display:grid;grid-template-columns:36px minmax(0,1fr) minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 14px;border-radius:15px;background:rgba(255,250,243,.09);text-align:start;animation:rcf-up .55s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(.45s + var(--i)*.12s)}
.rcf-rk>div>span:first-child{font-weight:900;font-size:19px;text-align:center}.rcf-rk>div>b{font-size:18px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rcf-rk em{font-style:normal;font-weight:900;font-size:18px;color:#f6c770;white-space:nowrap}
.rcf-rk .rcf-ce{grid-column:auto;gap:2px}.rcf-rk .rcf-ce i{background:rgba(255,250,243,.16)}.rcf-rk .rcf-ce i.rcf-on{background:#f6c770}
.rcf-rk .rcf-r1{background:linear-gradient(110deg,#fff1d6,#f6c770 50%,#d99a1c);color:#3a2a08}.rcf-rk .rcf-r1 em{color:#3a2a08}.rcf-rk .rcf-r1 .rcf-ce i{background:rgba(58,42,8,.18)}.rcf-rk .rcf-r1 .rcf-ce i.rcf-on{background:#8a5a00}
.rcf-rk .rcf-me,.rcf-rs .rcf-me{outline:2px solid #8bd3e0}
.rcf-rs{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;max-width:600px}.rcf-rs>span{padding:3px 13px;border-radius:999px;background:rgba(255,250,243,.1);font-size:14px;font-weight:800;animation:rcf-up .5s both;animation-delay:calc(1s + var(--i)*.05s)}.rcf-rs b{color:#f6c770}
.rcf-hero{height:min(210px,25vh);width:auto;filter:drop-shadow(0 18px 22px rgba(20,16,21,.55))}.rcf-sl>.rcf-hero{animation:rcf-hop 1.9s cubic-bezier(.4,0,.3,1) infinite;margin-bottom:-6px}
.rcf-tg{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.rcf-tg span{font-weight:800;font-size:16px}.rcf-tg>span{padding:6px 16px;border-radius:999px;background:rgba(255,250,243,.1)}.rcf-tg b{color:#f6c770;font-size:18px}
#rcst .rcf-ac{justify-content:center;margin-top:4px}#rcst .rcf-go{background:linear-gradient(180deg,#f6c770,#d99a1c);color:#3a2a08;font-size:17px;padding:11px 34px}#rcst .rcf-g2{background:rgba(255,250,243,.14);color:#fffaf3}
#rcst .rcf-cd b{width:80px;height:80px;font-size:44px;background:linear-gradient(180deg,#5f3a59 0 49%,#141015 49% 51%,#3d2b40 51%)}
.rcf-nv{position:absolute;z-index:4;bottom:calc(16px + env(safe-area-inset-bottom));left:16px;right:16px;display:flex;justify-content:space-between;pointer-events:none}
.rcf-nv button{pointer-events:auto;border:0;border-radius:999px;min-height:44px;padding:8px 20px;background:rgba(255,250,243,.12);color:#fffaf3;font:inherit;font-weight:800;font-size:14px;cursor:pointer}.rcf-nv button[disabled]{visibility:hidden}.rcf-z .rcf-nv [data-rcf=nx]{visibility:hidden}
#rcfl{position:fixed;z-index:9500;top:calc(14px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:min(560px,calc(100vw - 24px));padding:11px 22px;border-radius:999px;color:#3a2a08;background:linear-gradient(110deg,#fff1d6,#f6c770 50%,#d99a1c);font:700 15px/1.6 Cairo,Tahoma,sans-serif;direction:rtl;box-shadow:0 16px 34px -14px #141015;pointer-events:none;animation:rcf-drop .5s cubic-bezier(.16,1,.3,1)}
#rcfl i{font-style:normal;font-size:24px}#rcfl b{font-weight:900}@keyframes rcf-drop{from{opacity:0;transform:translate(-50%,-70px)}}
@media (max-width:760px){
 .rcf-last{grid-template-columns:auto minmax(0,1fr);gap:4px 12px;padding:14px 16px}.rcf-kid{height:112px;margin:0;align-self:end}.rcf-tx h2{font-size:21px}.rcf-tx p{font-size:14px;margin-bottom:0}
 .rcf-last .rcf-tx{display:contents}.rcf-tx h2{align-self:end}.rcf-tx p{grid-column:2;align-self:start}.rcf-kid{grid-row:1/3}.rcf-last .rcf-ct{grid-column:1/-1;margin:8px 0 4px}.rcf-last .rcf-bt{grid-column:1/-1;order:5;justify-content:center;margin-top:8px}
 .rcf-ws{grid-template-columns:1fr 1fr}.rcf-w.rcf-me .rce-you{display:none}.rcf-wn{white-space:normal;font-size:14px;line-height:1.3}.rcf-w{padding:10px 11px}.rcf-ce{gap:2px}.rcf-mc{font-size:16px;padding:4px 9px}.rcf-mini .rce-go{display:none}
 .rcf-sl{gap:11px}.rcf-sl h2{font-size:20px}.rcf-sl p{font-size:15px}.rcf-bd span{width:42px}.rcf-bd i{width:38px;height:38px;font-size:19px}.rcf-sl .rcf-medal{width:170px;height:170px}.rcf-medal b{font-size:76px}.rcf-m2 b{font-size:46px}
 #rcst .rcf-cd b{width:72px;height:72px;font-size:38px}.rcf-rk>div{grid-template-columns:28px minmax(0,1.1fr) minmax(0,1fr) auto;gap:8px;padding:8px 11px}.rcf-rk>div>b{font-size:16px}
}
@media (max-height:700px){.rcf-sg{padding-top:70px;padding-bottom:66px}.rcf-sl{gap:8px}.rcf-hero{height:16vh}.rcf-sl .rcf-xl{font-size:64px}.rcf-sl .rcf-medal{width:140px;height:140px;margin:2px 0}.rcf-medal b{font-size:62px}#rcst .rcf-cd b{width:58px;height:54px;font-size:30px}.rcf-tg>span{padding:2px 14px}.rcf-bd{margin:4px 0}}
@media (prefers-reduced-motion:reduce){#rcst *,#rcst,#rcfl,.rcf-last *,.rcf-mini *{animation:none!important}.rcf-sh{display:none}}
html.lite #rcst *,html.lite #rcst,html.lite .rcf-last *,html.lite .rcf-mini *{animation:none!important}html.lite .rcf-sh,html.lite .rcf-ray{display:none}
`;
