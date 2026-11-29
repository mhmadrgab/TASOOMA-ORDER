// الملف الشخصي لحسابات المستودع: صورة لكل واحد (ava/{email}) + اسم وكنية مالك النظام (meta/me).
// كل واحد بيرفع صورته هو بس (بيقصها بنفسه في نافذة "ضبط الصورة" وبتتحفظ 320×320). اسم وكنية الموظفين والمديرين بيحددهم المالك من تبويب "الموظفين".
// ctx = {db, me:إيميلي, owner, name:()=>اسمي, k:()=>كنيتي, toast, redraw, onMe(ME) للمالك}
import {collection,doc,onSnapshot,setDoc,deleteDoc} from "./fb.js";
import {E} from "./cust.js";
const STYLE=`.pfa{border-radius:50%;object-fit:cover;flex:none;display:inline-block;vertical-align:middle;background:#2a1d2c}
.pfi{display:inline-grid;place-items:center;color:#b48aab;font-weight:800;line-height:1}
.pfme{display:inline-flex!important;align-items:center;gap:7px;padding:3px 12px 3px 4px!important}.pfme span{max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:600px){.pfme span{display:none}.pfme{padding:3px!important}}
#pfm{display:none;position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.55);padding:16px;align-items:center;justify-content:center}
#pfm.on{display:flex}#pfm .bx{background:var(--card);color:var(--ink);border-radius:20px;width:100%;max-width:400px;padding:22px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35)}
#pfm h3{margin:12px 0 2px;font-size:20px}#pfm .k{color:var(--acc);font-weight:700;min-height:22px}#pfm .off{font-size:13px}
#pfm .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px}
#pfm input[type=text]{width:100%;font:inherit;font-size:15px;border-radius:12px;border:1.5px solid var(--line);background:var(--field,#f2e9dd);color:var(--ink);padding:9px 12px;margin-top:8px}
#pfm label{display:block;text-align:start;font-size:13px;color:var(--mut);margin-top:10px}`;
let X=null,AV={},ME=null,un=[],busy=false;
let STM={};// 💬 (v299) الحالة التي كتبها كل شخص (ava.st)
export const photo=em=>AV[String(em||"").toLowerCase()]||"";
// صورة الشخص، ولو لا يوجد: أول حرف من اسمه
export function avatar(em,name,sz){
  sz=sz||36;const p=photo(em),st=`width:${sz}px;height:${sz}px`;
  return p?`<img class="pfa" src="${p}" alt="" style="${st}">`:`<span class="pfa pfi" style="${st};font-size:${Math.round(sz*.44)}px">${E([...String(name||"؟").trim()][0]||"؟")}</span>`;
}
export const ownerMe=()=>ME||{};
export const meReady=()=>ME!==null;// اسم المالك اتحمّل؟
// زرار "أنا" في شريط اللوحة
// أيقونة "حسابي" (راس وكتفين) زي أي تطبيق، ولو رفع صورته بتظهر بدلها. الاسم بيظهر جوه نافذة الحساب مش على الزرار
const ICON=sz=>`<span class="pfa pfi" style="width:${sz}px;height:${sz}px"><svg viewBox="0 0 24 24" width="${Math.round(sz*.62)}" height="${Math.round(sz*.62)}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg></span>`;
export const chip=()=>X?`<button id="pfme" class="pfme" type="button" title="حسابي: ${E(X.name())}" aria-label="حسابي">${photo(X.me)?avatar(X.me,X.name(),28):ICON(28)}<span>حسابي</span></button>`:"";
// ✂️ قص الصورة (نوفمبر 2026): كانت بتتقص من النص على 160 بكسل فتطلع صغيرة ومش واضحة.
// دلوقتي بتفتح نافذة: الشخص يحرّك الصورة بصباعه/الماوس ويكبّرها لحد ما وشه يملا الدايرة، وبعدين تتحفظ 320×320 بأعلى جودة تحت حد Firebase (80 ألف حرف)
const VP=260;let CR=null;
const CSTYLE=`#pfc{display:none;position:fixed;inset:0;z-index:92;background:rgba(0,0,0,.7);padding:16px;align-items:center;justify-content:center}#pfc.on{display:flex}
#pfc .bx{background:var(--card);color:var(--ink);border-radius:20px;width:100%;max-width:360px;padding:20px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4)}
#pfc h3{margin:0 0 4px;font-size:18px}#pfc p{margin:0 0 12px;font-size:13px;color:var(--mut)}
.pfcv{width:${VP}px;height:${VP}px;max-width:100%;margin:0 auto;border-radius:50%;overflow:hidden;position:relative;background:#111;touch-action:none;cursor:grab;box-shadow:0 0 0 4px #b48aab}
.pfcv:active{cursor:grabbing}.pfcv img{position:absolute;left:0;top:0;transform-origin:0 0;user-select:none;-webkit-user-drag:none;pointer-events:none;max-width:none}
#pfc input[type=range]{width:100%;margin:16px 0 4px;accent-color:#b48aab}#pfc .zl{display:flex;justify-content:space-between;font-size:12px;color:var(--mut)}
#pfc .row{display:flex;gap:8px;justify-content:center;margin-top:14px}
.pfcp{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:12px;font-size:12px;color:var(--mut)}
.pfcp canvas{border-radius:50%;width:50px;height:50px;background:#2a1d2c;flex:none}.pfcp canvas+canvas{width:40px;height:40px}.pfcp span{text-align:start;max-width:150px;line-height:1.4}`;
function cropOpen(file){
  return new Promise((done,fail)=>{
    const url=URL.createObjectURL(file),img=new Image();
    img.onerror=()=>{URL.revokeObjectURL(url);fail(new Error("img"))};
    img.onload=()=>{
      let m=document.getElementById("pfc");if(!m){m=document.createElement("div");m.id="pfc";document.body.appendChild(m)}
      m.innerHTML=`<div class="bx"><h3>ضبط الصورة</h3><p>اسحب الصورة لتحريكها، وكبّرها حتى يملأ الوجه الدائرة</p>
      <div class="pfcv" id="pfcv"><img id="pfci" src="${url}" alt=""></div>
      <div class="pfcp"><canvas id="pfcp1" width="100" height="100"></canvas><canvas id="pfcp2" width="80" height="80"></canvas><span>هكذا ستظهر صورتك في الدردشة عند الفروع</span></div>
      <input id="pfcz" type="range" min="1" max="4" step="0.01" value="1" aria-label="تكبير"><div class="zl"><span>➖</span><span>🔍 تكبير</span><span>➕</span></div>
      <div class="row"><button class="bt p" id="pfcok" type="button">✅ حفظ الصورة</button><button class="bt" id="pfcno" type="button">إلغاء</button></div></div>`;
      m.className="on";
      const W=img.naturalWidth,H=img.naturalHeight,v=document.getElementById("pfcv"),el=document.getElementById("pfci"),z=document.getElementById("pfcz");
      const vp=()=>v.clientWidth||VP,base=()=>vp()/Math.min(W,H);
      // نبدأ والصورة مالية الدايرة، ومايلة لفوق شوية (الوش غالباً في التلت الأعلاني)
      CR={x:0,y:0,k:1};const sc=()=>base()*CR.k;
      const clamp=()=>{const s=sc(),V=vp();CR.x=Math.min(0,Math.max(V-W*s,CR.x));CR.y=Math.min(0,Math.max(V-H*s,CR.y))};
      // (v177، محمد: «صور الناس في الدردشة عند الفروع بتطلع وحشة») معاينة بالحجم الحقيقي في الدردشة (50 و40 بكسل) وقت الضبط،
      // علشان اللي بيرفع صورته يشوف إن وشه صغير جداً قبل ما يحفظ، فيكبّرها.
      const pv=()=>{const s=sc();["pfcp1","pfcp2"].forEach(id=>{const c=document.getElementById(id);if(!c)return;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality="high";try{g.drawImage(img,-CR.x/s,-CR.y/s,vp()/s,vp()/s,0,0,c.width,c.height)}catch(e){}})};
      const draw=()=>{clamp();el.style.transform=`translate(${CR.x}px,${CR.y}px) scale(${sc()})`;pv()};
      CR.x=(vp()-W*sc())/2;CR.y=H>W?-(H*sc()-vp())*.22:(vp()-H*sc())/2;draw();
      z.oninput=()=>{const V=vp(),cx=(V/2-CR.x)/sc(),cy=(V/2-CR.y)/sc();CR.k=+z.value;CR.x=V/2-cx*sc();CR.y=V/2-cy*sc();draw()};
      const P=new Map();let last=null,dist=0;
      v.onpointerdown=e=>{v.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});last=null;dist=0};
      v.onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});const ps=[...P.values()];
        if(ps.length===2){// قرصة بصباعين للتكبير
          const d=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);if(dist){z.value=String(Math.min(4,Math.max(1,CR.k*d/dist)));z.oninput()}dist=d;return}
        const p=ps[0];if(last){CR.x+=p.x-last.x;CR.y+=p.y-last.y;draw()}last=p};
      const up=e=>{P.delete(e.pointerId);last=null;dist=0};v.onpointerup=up;v.onpointercancel=up;
      v.onwheel=e=>{e.preventDefault();z.value=String(Math.min(4,Math.max(1,CR.k*(e.deltaY<0?1.08:1/1.08))));z.oninput()};
      const end=r=>{m.className="";m.innerHTML="";URL.revokeObjectURL(url);CR=null;r()};
      document.getElementById("pfcno").onclick=()=>end(()=>done(null));
      document.getElementById("pfcok").onclick=()=>{
        const s=sc(),S=320,c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d");g.imageSmoothingQuality="high";
        g.fillStyle="#fff";g.fillRect(0,0,S,S);g.drawImage(img,-CR.x/s,-CR.y/s,vp()/s,vp()/s,0,0,S,S);
        let q=.92,d=c.toDataURL("image/jpeg",q);while(d.length>78000&&q>.4){q-=.06;d=c.toDataURL("image/jpeg",q)}
        // 🖼 (v301) نسخة عالية الجودة لنفس القصّ (حتى 1080 بكسل، بلا تكبير فوق أصل الصورة): تُحفظ وحدها وتُعرض عند فتح الصورة
        const S2=Math.round(Math.max(S,Math.min(1080,vp()/s))),c2=document.createElement("canvas");c2.width=c2.height=S2;const g2=c2.getContext("2d");g2.imageSmoothingQuality="high";
        g2.fillStyle="#fff";g2.fillRect(0,0,S2,S2);g2.drawImage(img,-CR.x/s,-CR.y/s,vp()/s,vp()/s,0,0,S2,S2);
        let q2=.93,hd=c2.toDataURL("image/jpeg",q2);while(hd.length>880000&&q2>.5){q2-=.07;hd=c2.toDataURL("image/jpeg",q2)}
        end(()=>done({d,hd:hd.length<=880000?hd:""}));
      };
    };
    img.src=url;
  });
}
function paint(){
  const m=document.getElementById("pfm");if(!m||!X)return;
  const own=X.owner,n=X.name(),k=X.k?X.k():"";
  m.innerHTML=`<div class="bx">${avatar(X.me,n,96)}<h3>${E(n)}</h3><div class="k">${E(k)}</div><div class="off" dir="ltr">${E(X.me)}</div>
  ${own?`<label for="pfn">اسمك (يظهر للفروع في الدردشة)</label><input id="pfn" type="text" maxlength="60" value="${E(ME&&ME.n||n)}">
  <label for="pfk">كنيتك (تظهر بجانب اسمك)</label><input id="pfk" type="text" maxlength="40" placeholder="مثلاً: المدير العام" value="${E(ME&&ME.k||"")}">`
  :`<p class="off" style="margin:12px 0 0">يحدد الأدمن الاسم والكنية.</p>`}
  <label for="pfst">حالتك (تظهر في بطاقتك لمن يراسلك)</label><input id="pfst" type="text" maxlength="80" data-notr placeholder="مثلاً: متاح · في اجتماع · في إجازة حتى الأحد" value="${E(STM[String(X.me).toLowerCase()]||"")}">
  <div class="row"><button class="bt g" data-pf="st" type="button">حفظ الحالة</button></div>
  <input id="pff" type="file" accept="image/*" hidden>
  <div class="row"><button class="bt p" data-pf="up" type="button" ${busy?"disabled":""}>${busy?"⏳ جارٍ الرفع...":photo(X.me)?"📷 غيّر الصورة":"📷 ارفع صورتك"}</button>${photo(X.me)?`<button class="bt" data-pf="rm" type="button">🗑 إزالة الصورة</button>`:""}</div>
  <div class="row">${own?`<button class="bt g" data-pf="save" type="button">حفظ الاسم والكنية</button>`:""}<button class="bt" data-pwself type="button">🔑 تغيير كلمة المرور</button><button class="bt" data-pf="x" type="button">إغلاق</button></div></div>`;
}
function open(){let m=document.getElementById("pfm");if(!m){m=document.createElement("div");m.id="pfm";document.body.appendChild(m);m.addEventListener("click",e=>{if(e.target===m)m.className=""})}m.className="on";paint()}
async function click(e){
  if(!X)return;
  if(e.target.closest("#pfme,[data-pfopen]"))return void open();
  const b=e.target.closest("[data-pf]");if(!b)return;const a=b.dataset.pf,m=document.getElementById("pfm");
  if(a==="x"){m.className="";return}
  if(a==="up"){document.getElementById("pff").click();return}
  try{
    const st0=STM[String(X.me).toLowerCase()]||"";
    if(a==="rm"&&confirm("هل تريد إزالة صورتك؟")){if(st0)await setDoc(doc(X.db,"ava",X.me),{st:st0,ts:Date.now()});else await deleteDoc(doc(X.db,"ava",X.me));deleteDoc(doc(X.db,"avaf",X.me)).catch(()=>{});X.toast("أُزيلت الصورة")}
    if(a==="st"){const st=document.getElementById("pfst").value.replace(/[<>]/g,"").trim().slice(0,80),p0=photo(X.me);
      if(!st&&!p0){if(st0)await deleteDoc(doc(X.db,"ava",X.me))}else await setDoc(doc(X.db,"ava",X.me),{...(p0?{ph:p0}:{}),...(st?{st}:{}),ts:Date.now()});
      X.toast(st?"حُفظت حالتك":"أُزيلت الحالة")}
    if(a==="save"&&X.owner){
      const n=document.getElementById("pfn").value.trim().slice(0,60),k=document.getElementById("pfk").value.trim().slice(0,40);
      if(!n)return void X.toast("اكتب اسمك");
      await setDoc(doc(X.db,"meta","me"),{n,k});X.toast("حُفظ الاسم والكنية");m.className="";
    }
  }catch(x){X.toast("تعذر الحفظ: "+(x&&x.code||x&&x.message))}
}
async function pick(e){
  if(!X||e.target.id!=="pff")return;const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;
  if(!/^image\//.test(f.type))return void X.toast("اختر صورة");
  let ph,hd="";try{const r0=await cropOpen(f);ph=r0&&r0.d;hd=(r0&&r0.hd)||""}catch(x){return void X.toast("تعذر فتح الصورة، جرّب صورة أخرى")}
  if(!ph)return;
  busy=true;paint();
  try{if(ph.length>78000)throw new Error("big");const st1=STM[String(X.me).toLowerCase()]||"";await setDoc(doc(X.db,"ava",X.me),{ph,ts:Date.now(),...(st1?{st:st1}:{})});let hdOk=!hd;if(hd)try{await setDoc(doc(X.db,"avaf",X.me),{ph:hd,ts:Date.now()});hdOk=true}catch(e2){}
    X.toast(hdOk?"✅ رُفعت صورتك":"✅ رُفعت صورتك بالجودة العادية (الجودة العالية تحتاج تحديث القواعد)")}
  catch(x){X.toast(x&&x.message==="big"?"الصورة كبيرة، جرّب صورة أخرى":"تعذر رفع الصورة: "+(x&&x.code||x&&x.message))}
  busy=false;paint();
}
export function initProf(ctx){
  stopProf();X=ctx;
  if(!document.getElementById("pf-css")){const s=document.createElement("style");s.id="pf-css";s.textContent=STYLE+CSTYLE;document.head.appendChild(s)}
  if(!window.__pfc){window.__pfc=1;document.addEventListener("click",click);document.addEventListener("change",pick)}
  un.push(onSnapshot(collection(X.db,"ava"),sn=>{AV={};STM={};sn.docs.forEach(d=>{const p=d.data().ph,s0=d.data().st;if(typeof p==="string"&&/^data:image\/jpeg;base64,/.test(p))AV[d.id]=p;if(typeof s0==="string"&&s0.trim())STM[d.id]=s0.trim().slice(0,80)});if(!document.getElementById("pfst")||document.activeElement!==document.getElementById("pfst"))paint();X.redraw()},()=>{}));
  if(X.owner||X.readMe)un.push(onSnapshot(doc(X.db,"meta","me"),d=>{ME=d.exists()?d.data():{};if(X.onMe)X.onMe(ME);paint()},()=>{}));
}
export function stopProf(){un.forEach(f=>f());un=[];AV={};ME=null;X=null;const m=document.getElementById("pfm");if(m)m.remove()}
