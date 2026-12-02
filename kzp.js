// 🗝 (v350) قسم «كنز الذيب» في لوحة المستودع: موعد الباب، زر الدخول، لوحة الأبطال، وإعداد الموسم للأدمن ومالك النظام.
// البيانات kzc/main (الإعداد) وkzr (المحاولات المحسوبة)، والقواعد في 002_rules.sql (قسم v350). اللعبة نفسها في kz.html.
import {collection,doc,onSnapshot,setDoc,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {DOORS,kzState,kzWhen,kzNext,kzBoard,doorName,kzOpen} from "./kzcore.js";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const g=id=>document.getElementById(id),NB=v=>`<bdi dir="ltr" data-notr>${E(v)}</bdi>`;
const mmss=s=>Math.floor(s/60)+":"+(s%60<10?"0":"")+s%60;
let X=null,C=null,L=[],R={},UN=[],TM=0,ED=false;
const CSS=`.kzp{display:block}.kzp *{box-sizing:border-box}
.kzp-hero{position:relative;overflow:hidden;border-radius:24px;min-height:300px;padding:28px;display:flex;flex-direction:column;justify-content:flex-end;color:#f6ead4;background:#090b12 url(./kz/cover.webp) center/cover no-repeat;margin:0 0 16px;isolation:isolate}
.kzp-hero::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(5,7,12,.15),rgba(5,7,12,.35) 40%,rgba(5,7,12,.92))}
.kzp-hero h2{margin:0;font-size:clamp(34px,6vw,52px);line-height:1.2;font-weight:800;background:linear-gradient(180deg,#fff3cf 8%,#eec46d 46%,#a8681f 62%,#f2cf83 92%);-webkit-background-clip:text;background-clip:text;color:transparent}
.kzp-hero p{margin:4px 0 16px;font-size:16px;color:#e8dcc4;max-width:560px;line-height:1.75}.kzp-st{display:inline-flex;align-items:center;gap:8px;font-weight:700;color:#ffd98a;margin:0 0 14px;font-size:16px}.kzp-st i{width:10px;height:10px;border-radius:50%;background:#ffb845;box-shadow:0 0 12px #ffb845}.kzp-st.off i{background:#8b8170;box-shadow:none}
.kzp-go{align-self:flex-start;font:inherit;font-size:18px;font-weight:800;color:#2b1803;min-height:54px;padding:10px 40px;border:0;border-radius:999px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;background:linear-gradient(180deg,#ffe9b4,#e7ad4a 60%,#c98a2b);box-shadow:0 0 0 1px rgba(255,240,200,.7) inset,0 10px 34px rgba(231,160,60,.35)}.kzp-go:hover{filter:brightness(1.06)}.kzp-go:focus-visible{outline:3px solid #fff0c4;outline-offset:3px}
.kzp-cd{font-variant-numeric:tabular-nums;font-size:20px;font-weight:800;color:#fff;margin:0 0 14px}
.kzp-g{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:16px;align-items:start}.kzp-c{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px}.kzp-c h3{margin:0 0 12px;font-size:19px}
.kzp-r{display:grid;grid-template-columns:40px minmax(0,1fr) auto auto;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.kzp-r:last-child{border-bottom:0}.kzp-r b{display:block;font-size:16px;overflow-wrap:anywhere}.kzp-r small{display:block;color:var(--mut);font-size:13.5px}.kzp-r.me{background:color-mix(in srgb,var(--acc) 12%,transparent);border-radius:12px;padding-inline:8px;margin-inline:-8px}
.kzp-k{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;font-weight:800;background:var(--soft);color:var(--mut);font-variant-numeric:tabular-nums}.kzp-k.m1{background:#e3b23c;color:#3d2b00}.kzp-k.m2{background:#c3c7cc;color:#2d3136}.kzp-k.m3{background:#cf8f5a;color:#371c05}
.kzp-x{font-size:18px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--acc)}.kzp-s{color:#d49a2a;letter-spacing:1px;white-space:nowrap}
.kzp-e{color:var(--mut);text-align:center;padding:22px 8px;line-height:1.9}
.kzp-f label{display:block;font-size:14px;color:var(--mut);margin:12px 0 4px}.kzp-f input[type=date]{width:100%}.kzp-sw{display:flex;align-items:center;gap:10px;font-size:16px;cursor:pointer}.kzp-sw input{width:20px;height:20px;accent-color:var(--acc)}.kzp-f .bt{margin-top:16px;width:100%}.kzp-f p{color:var(--mut);font-size:14px;line-height:1.7;margin:10px 0 0}.kzp-er{color:#b03a2e;font-weight:700;font-size:14px;margin-top:8px}.kzp-er:empty{display:none}
@media (max-width:860px){.kzp-g{grid-template-columns:minmax(0,1fr)}.kzp-hero{min-height:340px;padding:22px}.kzp-go{align-self:stretch;justify-content:center}}`;
// ctx: {db, toast, own:bool, me:{e,n}, redraw, active}
export function initKz(ctx){stopKz();X=ctx;if(!g("kzp-css")){const s=document.createElement("style");s.id="kzp-css";s.textContent=CSS;document.head.appendChild(s)}document.addEventListener("click",onClick);document.addEventListener("change",onChange);
 const c=ctx;UN.push(onSnapshot(doc(c.db,"kzc","main"),s=>{if(X!==c)return;C=s.exists()?s.data():null;R.c=true;paint()},()=>{if(X===c){R.c="x";paint()}}));
 UN.push(onSnapshot(collection(c.db,"kzr"),s=>{if(X!==c)return;L=s.docs.map(d=>d.data());R.r=true;paint()},()=>{if(X===c){R.r="x";paint()}}));
 TM=setInterval(()=>{if(X&&X.active&&X.active()){const e=g("kzp-cd");if(e)e.textContent=cd();if(st().cur!==(e&&+e.dataset.c||0))paint()}},1000)}
export function stopKz(){UN.forEach(f=>{try{f()}catch(e){}});UN=[];clearInterval(TM);document.removeEventListener("click",onClick);document.removeEventListener("change",onChange);X=null;C=null;L=[];R={};ED=false}
const paint=()=>{if(X&&X.redraw&&X.active&&X.active()&&!ED)X.redraw()};
const st=()=>kzState(C,Date.now());
function cd(){const s=st(),t=Date.now();if(s.cur){const left=kzOpen(C.d0,s.cur)+864e5-t;return "يُغلق خلال "+hms(left)}if(s.next&&s.next.ready)return "يُفتح خلال "+hms(s.next.at-t);return ""}
const hms=ms=>{const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),z=v=>(v<10?"0":"")+v;return h+":"+z(m)+":"+z(s%60)};
export function kzView(){
 if(!X)return "";if(R.c==="x"||R.r==="x")return `<div class="kzp"><div class="kzp-c kzp-e">تعذّرت قراءة كنز الذيب. تأكّد من الإنترنت ومن لصق القواعد الجديدة.</div></div>`;
 if(!R.c||!R.r)return `<div class="kzp"><div class="kzp-c kzp-e">جاري التحميل…</div></div>`;
 const s=st(),t=Date.now(),me=X.me.e,B=kzBoard(L),mine=L.find(r=>r.e===me&&r.d===(s.cur||1)),on=C&&C.on===true;
 const line=!C?"لم يبدأ الموسم بعد":!on?"اللعبة متوقفة الآن":s.cur?(mine&&mine.st==="ok"?"لعبت "+doorName(s.cur)+": "+mine.xp+" نقطة":doorName(s.cur)+" مفتوح الآن"):kzNext(C,t)||"انتهت الأبواب الجاهزة";
 let o=`<div class="kzp"><div class="kzp-hero"><span class="kzp-st${s.cur?"":" off"}"><i></i><span>${E(line)}</span></span><div class="kzp-cd" id="kzp-cd" data-c="${s.cur}" dir="ltr">${E(cd())}</div><h2>كنز الذيب</h2><p>كل ليلة الساعة 9 يُفتح باب جديد لمدة 24 ساعة. أول محاولة في وقت الباب هي المحسوبة في لوحة الأبطال، وبعدها تستطيع اللعب للتدريب.</p><a class="kzp-go" href="./kz.html">${s.cur&&!(mine&&mine.st==="ok")?"ادخل الباب الآن":"العب للتدريب"}</a></div>`;
 o+=`<div class="kzp-g"><div class="kzp-c"><h3>🏆 لوحة الأبطال</h3>${B.length?B.slice(0,50).map(r=>`<div class="kzp-r${r.e===me?" me":""}"><span class="kzp-k${r.k<=3?" m"+r.k:""}" data-notr>${r.k}</span><div><b data-notr>${E(r.nm)}</b><small><span>${r.n}</span> <span>${r.n===1?"باب":"أبواب"}</span> · <span dir="ltr">${E(mmss(r.sec))}</span></small></div><span class="kzp-s" aria-label="${r.stars}">${"★".repeat(Math.min(r.stars,30))}</span><span class="kzp-x" dir="ltr" data-notr>${r.xp}</span></div>`).join(""):`<div class="kzp-e">لا توجد نتائج بعد.<br>كن أول من يفتح الباب.</div>`}</div>`;
 o+=X.own?`<div class="kzp-c kzp-f"><h3>⚙ إعداد الموسم</h3><label class="kzp-sw"><input type="checkbox" id="kzp-on"${on?" checked":""}><span>اللعبة متاحة للموظفين</span></label><label for="kzp-d0">يوم فتح الباب الأول (9 مساءً بتوقيت الرياض)</label><input type="date" id="kzp-d0" value="${E(C&&C.d0||"")}"><p>الأبواب الجاهزة الآن: ${NB(DOORS)} من 10. الباب الذي لم يُبنَ بعد يظهر «قريباً» ولا يُفتح.</p><button type="button" class="bt p" data-kzp="save">حفظ</button><div class="kzp-er" id="kzp-er" role="alert"></div>${C&&C.by&&C.by.n?`<p><span>آخر تعديل:</span> <span data-notr>${E(C.by.n)}</span></p>`:""}</div>`:`<div class="kzp-c"><h3>كيف تُحسب النقاط</h3><p style="margin:0;color:var(--mut);line-height:1.9">الوقت من دخولك الباب حتى فتح الصندوق، تحسبه ساعة المنصة نفسها. الأسرع بلا أخطاء ولا تلميحات يحصل على 3 نجوم ونقاط أكثر.</p></div>`;
 return o+`</div></div>`}
function onChange(e){if(e.target&&(e.target.id==="kzp-on"||e.target.id==="kzp-d0"))ED=true}
async function onClick(e){const b=e.target.closest&&e.target.closest("[data-kzp]");if(!b||!X||!X.own)return;
 const d0=String((g("kzp-d0")||{}).value||""),on=!!(g("kzp-on")||{}).checked,er=g("kzp-er");if(!/^20\d\d-\d\d-\d\d$/.test(d0)){if(er)er.textContent="اختر يوم فتح الباب الأول";return}
 b.disabled=true;try{await withTimeout(setDoc(doc(X.db,"kzc","main"),{on,d0,n:DOORS,at:Date.now(),by:{e:X.me.e,n:String(X.me.n||X.me.e).slice(0,60)}}),12000);ED=false;X.toast("تم الحفظ ✅");paint()}
 catch(x){b.disabled=false;const k=await failReason(x);if(er)er.textContent=k==="denied"?"رُفض الحفظ. ربما لم تُحدَّث القواعد بعد.":FAIL_MSG[k]||"تعذّر الحفظ"}}
