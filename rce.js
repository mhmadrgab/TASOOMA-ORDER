// 🏁 (v467، 13 ديسمبر 2026) «سباق الفروع»: حدث مبيعات بتارجت يومي وشهري لكل فرع (طلب محمد: «سباق ديسمبر» 13–31 ديسمبر، 19 يوماً).
// الإدارة (الأدمن ومالك النظام وp.tg يحدّد وp.tv يشاهد): تبويب «سباق الفروع» في اللوحة: الريالات كاملة، استيراد شيت الأهداف، تشغيل وإيقاف.
// الفرع: قسم «سباق الفروع» في قائمته + شريط صغير في صفحة الطلب: هدفه ومبيعاته هو بالريال، وترتيب الكل بالنسب فقط (القاعدة rce_data).
// المبيعات بالريال: جهاز الأدمن أو مالك النظام يحوّل ملف المبيعات stkv (يصل كل ليلة من بريزم) إلى rcs/{الحدث} شاملة الضريبة (الأيام السابقة فقط).
// 🏁 (v469) ويوم اليوم يكتبه السيرفر كل دقيقة (push-server/src/rcelive.js) من برنامج الربط.
//   (المرحلة 2: السيرفر يكتب نفس rcs كل دقيقة، والصفحة لا تتغيّر.) الحساب في rcecore.js، والقواعد في القسم (v467) من القواعد.
import {doc,getDoc,setDoc,deleteDoc,onSnapshot,withTimeout} from "./fb.js";
import * as C from "./rcecore.js";
import * as F from "./rcefin.js";// 🎆 (v597) ختام الفعالية: الاحتفال بالأبطال وتذكير آخر يوم
import {posterBlob,posterName,finBlob,finName} from "./rcepost.js";// 🖼 (v471) بوستر المتصدّر لجروب المبيعات
const N=C.N,E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const g=id=>document.getElementById(id);
const NB=v=>`<bdi dir="ltr" class="rce-n" data-notr>${E(v)}</bdi>`;
const sar=v=>NB(Math.round(N(v)).toLocaleString("en-US"));
const pc=v=>v==null?NB("—"):NB((Math.round(N(v)*10)/10)+"%");
const pcI=v=>v==null?"—":String(Math.round(N(v)));
const BN=n=>`<span data-notr>${E(n)}</span>`;
const mk=n=>n===1?"مركزاً واحداً":n===2?"مركزين":n<=10?NB(n)+" مراكز":NB(n)+" مركزاً";
const dyT=d=>`${C.WD[C.wdOf(d)]} ${NB(+d.slice(8,10))} ${C.MONTHS[+d.slice(5,7)-1]}`;
const gun=async z=>{const b=atob(z),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text()};
let X=null,UN=[],RAW={},L=[],R="",PB=0,AGAIN=0,LASTJ="",META=null,BUSY=false,TRY={},YC={},SEL="",TAB="r",DAY="",SRT="p",SET=false,IMP=null,WB=false,LBR="",LBM="",TK=0,GONE=false,WALL=false,DK="",T0=0,TIN=0;
const isBr=()=>!!X&&X.mode==="branch";
// ctx: {db, toast, mode:"branch"|"wh", code?, brn?, own?, can?, me:{e,n}, redraw?, active?, sheets?(file), nav?(), go?(sec)}
export function initRce(ctx){
 stopRce();X=ctx;css();F.css();DK=C.today();T0=Date.now();TIN=0;["keydown","pointerdown","input"].forEach(k=>document.addEventListener(k,onAct,true));document.addEventListener("click",onClick);document.addEventListener("change",onChange);
 const c=ctx;pull(c);const iv=setInterval(()=>{if(X===c&&!document.hidden)pull(c)},60000);UN.push(()=>clearInterval(iv));
 TK=setInterval(tick,1000);UN.push(()=>clearInterval(TK));
 if(!isBr()&&c.own)UN.push(onSnapshot(doc(c.db,"stkv","meta"),s=>{if(X!==c)return;META=s.exists()?s.data():null;sync()},()=>{}));
}
export function stopRce(){pClose();F.closeStory();F.resetHits();WALL=false;["keydown","pointerdown","input"].forEach(k=>document.removeEventListener(k,onAct,true));UN.forEach(f=>{try{f()}catch(e){}});UN=[];RAW={};L=[];R="";PB=0;AGAIN=0;LASTJ="";META=null;BUSY=false;TRY={};YC={};SEL="";DAY="";SRT="p";SET=false;IMP=null;WB=false;LBR="";LBM="";GONE=false;
 if(X){document.removeEventListener("click",onClick);document.removeEventListener("change",onChange)}
 ["brce","brcem"].forEach(id=>{const e=g(id);if(e)e.remove()});RCL=null;X=null}
async function pull(c){
 if(!c||X!==c)return;if(PB){AGAIN=1;return}PB=1;AGAIN=0;
 try{const cl=c.db&&c.db.c;if(!cl||!cl.rpc)throw new Error("no client");
  await rclPull(c);if(X!==c)return;// 🏆 (v520)
  const r=await withTimeout(cl.rpc("rce_data"),20000);if(X!==c)return;
  if(r&&r.error){const m=String(r.error.code||"")+" "+String(r.error.message||"");if(/PGRST202|Could not find the function/i.test(m)){R="old";paint();return}throw r.error}
  const j=(r&&r.data)||{},k=JSON.stringify(j)+"|"+JSON.stringify(RCL);if(k===LASTJ&&R===true)return;LASTJ=k;
  RAW={};L=[];(Array.isArray(j.l)?j.l:[]).forEach(x=>{if(!x||!x.id||!x.ev)return;RAW[x.id]=x;L.push(C.model(x))});
  R=true;paint();sync();hits();
  // 🏁 (v468) كارت التحديث في ui.js يظهر لمن يرى سباقاً مشغّلاً فقط
  if(L.some(m=>m&&m.on)&&window.__tzRce!==true){window.__tzRce=true;try{window.dispatchEvent(new Event("tz-news-check"))}catch(e){}}
 }catch(e){if(X!==c)return;if(R!==true){R="x";paint()}}
 finally{if(X===c){PB=0;if(AGAIN)setTimeout(()=>pull(c),0)}}}
const refresh=c=>{if(c&&X===c){LASTJ="";pull(c)}};
/* ---- المزامنة (جهاز الأدمن أو مالك النظام): ملف المبيعات بالريال stkv ← rcs/{الحدث} ---- */
async function yearObj(c,y,at){const h=YC[y];if(h&&h.at===at)return h.o;const s=await withTimeout(getDoc(doc(c.db,"stkv","y"+y)),30000);if(!s.exists())return null;
 const o=JSON.parse(await gun(String(s.data().z||"")));YC[y]={at,o};return o}
async function sync(){
 if(!X||!X.own||isBr()||BUSY||R!==true||!META||!META.y)return;const c=X;BUSY=true;
 try{for(const M of L){const rec=RAW[M.id],ev=rec&&rec.ev;if(!ev||!M.full||ev.on!==true||C.today()>C.addD(ev.to,7))continue;
   const months=C.monthsFor(ev),years=[...new Set([...months].map(m=>m.slice(0,4)))];let d={},to="",txs=new Set(),src=0;
   for(const y of years){const my=META.y[y];if(!my)continue;const at=N(my.at);if(at>src)src=at;const o=await yearObj(c,y,at);if(X!==c)return;if(!o)continue;
    const r=C.salesOf(o,months,ym=>{const v=my.tx&&my.tx[ym.slice(5)];return v==null?undefined:N(v)});Object.assign(d,r.d);if(r.to>to)to=r.to;txs.add(r.tx)}
   if(!src)continue;const old=rec.s||null,td=C.today();// 🏁 (v469) يوم اليوم وما بعده يكتبه السيرفر كل دقيقة من Prism: الملف الليلي لا يلمسه
   d=C.keepLive(d,old,td);/* 🩹 (v480) أمس لا يُمسح قبل وصول الملف الليلي */to=Object.keys(d).sort().pop()||"";
   const tx=txs.size===1?[...txs][0]:txs.size?2:9,nw={v:1,d,to,tx,src,at:Date.now()};
   if(old&&C.sameSales(old,nw))continue;const k=M.id+":"+src+":"+to;if(TRY[k])continue;TRY[k]=1;
   await withTimeout(setDoc(doc(c.db,"rcs",M.id),nw),30000);if(X!==c)return;refresh(c)}
 }catch(e){}finally{if(X===c)BUSY=false}}
/* ---- 🏆 (v520، 20 ديسمبر 2026) «تحدي أكواد اليوم»: rcl/main يكتبه السيرفر من فواتير Prism كل 5 دقائق (push-server/src/rcl.js) ----
   b:{"003":[القطع المباعة − المرتجعة من الأكواد، العدد المطلوب]}. الفرع يراه يوم التحدي فقط (بعدها يختفي)، والترتيب بنسبة الإنجاز. */
let RCL=null;
async function rclPull(c){try{const br=isBr(),s=await withTimeout(getDoc(doc(c.db,"rcl",br?"b"+X.code:"main")),15000);if(X!==c)return;const v=s.exists()?s.data():null;
 RCL=v&&br?{nm:v.nm,d:v.d,cd:v.cd,at:v.at,w:v.w,r:v.r,vn:v.vn,h1:v.h1,h2:v.h2,pz:v.pz,bz:v.bz,bn:v.bn,b:{[X.code]:[v.q,v.t,v.tm]}}:v}catch(e){}}// الفرع يقرأ ملفه وحده rcl/b{كود}
function rclRows(){const b=RCL&&RCL.b&&typeof RCL.b==="object"?RCL.b:{},M=L[0];
 const a=Object.keys(b).filter(c=>/^\d{3}$/.test(c)&&Array.isArray(b[c])).map(c=>{const q=N(b[c][0]),t=N(b[c][1]),o=M?C.one(M,c):null;return {c,n:o&&o.n?o.n:"فرع "+c,q,t,w:RCL.pz&&t>0&&q>=t?String(b[c][2]||""):"",p:t>0?Math.max(0,Math.round(q*1000/t)/10):null}});
 a.sort((x,y)=>(N(y.p)-N(x.p))||(y.q-x.q)||(x.c<y.c?-1:1));
 // 👟 (v563) تحدٍّ بجوائز: من حقق الهدف أولاً بالوقت (أول bn لهم المكافأة)، ثم الباقي بنسبة الإنجاز
 if(RCL&&RCL.pz){a.sort((x,y)=>x.w&&y.w?(x.w<y.w?-1:x.w>y.w?1:N(y.p)-N(x.p)||(x.c<y.c?-1:1)):x.w?-1:y.w?1:N(y.p)-N(x.p)||y.q-x.q||(x.c<y.c?-1:1));a.forEach((x,i)=>{x.k=i+1;x.z=x.w?N(RCL.pz)+(i<N(RCL.bn)?N(RCL.bz):0):0});return a}
 let k=0;a.forEach((x,i)=>{if(!i||x.p!==a[i-1].p)k=i+1;x.k=k});return a}
const rclShow=()=>!!RCL&&!!RCL.d&&(isBr()?RCL.d===C.today():RCL.d>=C.today());// (v598) الإدارة كذلك: ينتهي يوم التحدي فيختفي، وترجع الفعالية أول الصفحة
const hm12=s=>{const h=+s.slice(0,2);return NB((h%12||12)+":"+s.slice(3,5))+(h<12?" صباحاً":" مساءً")};
const rclOver=()=>{const t=C.today();if(RCL.d<t)return true;if(!RCL.h2||RCL.d>t)return false;const n=new Date(Date.now()+108e5);return n.toISOString().slice(11,16)>RCL.h2};// 👟 (v563) بتوقيت الرياض
const rclPz=()=>!RCL.pz?"":`<div class="rcl-pz"><span class="rce-ch rce-hi">🎁 ${NB(RCL.pz)} ريال لكل فرع يحقق هدفه</span>${RCL.bz?`<span class="rce-ch rce-md">⚡ ${NB("+"+RCL.bz)} ريالاً إضافية لأول ${NB(RCL.bn)} فروع تحقق الهدف</span>`:""}</div>`;
function rclCard(){if(!rclShow())return "";const A=rclRows();if(!A.length)return "";const br=isBr(),over=rclOver(),at=new Date(N(RCL.at)),p2=v=>String(v).padStart(2,"0");
 const cds=String(RCL.cd||"").split(",").filter(Boolean),me=br?A.find(x=>x.c===X.code):null;
 let h=`<div class="rce-c rcl"><div class="rcl-hd"><span class="rcl-ic" aria-hidden="true">🏆</span><div><b data-notr>${E(RCL.nm)}</b><small>${dyT(RCL.d)} · ${RCL.h1?`من ${hm12(RCL.h1)} إلى ${hm12(RCL.h2)} · ${over?"انتهى التحدي · ":""}`:(over?"انتهى التحدي":"اليوم كله حتى آخر فاتورة")+" · "}${RCL.at?"آخر تحديث "+NB(p2(at.getHours())+":"+p2(at.getMinutes())):"الأرقام تصل خلال دقائق"}</small></div></div>`+
  (RCL.vn?`<p class="rcl-cd">الأصناف: <span data-notr>${E(RCL.vn)}</span> <span class="rce-mut">(كل الأكواد والألوان والمقاسات)</span></p>`:`<p class="rcl-cd">الأكواد: ${cds.map(x=>NB(x)).join(" · ")} <span class="rce-mut">(كل الألوان والمقاسات)</span></p>`)+rclPz();
 if(me)h+=`<div class="rcl-me"><div><div class="rce-kv">${NB(me.q)} <em class="rcl-of">/ ${NB(me.t)}</em></div><div class="rce-mut">قطعة مباعة من العدد المطلوب</div></div><div class="rcl-pk"><span class="rce-ch rce-${cls(me.p)}">${pc(me.p)}</span></div></div>${track(me.p)}`+rclSay(me,over);
 if(!br){const win=A.filter(x=>x.p!=null&&x.p>=100),nr=A.filter(x=>x.p!=null&&x.p>=80&&x.p<100),sq=A.reduce((s,x)=>s+x.q,0),st=A.reduce((s,x)=>s+x.t,0);
  h+=`<div class="rce-row rce-k4 rcl-k4">${[["🏆","rce-kg",NB(win.length)+" من "+NB(A.length),"حققوا العدد"],["⚡","rce-ky",NB(nr.length),"قريبون (80% فأكثر)"],["📦","rce-kb",NB(sq)+" / "+NB(st),"قطع كل الفروع"],["🥇","rce-kp2",BN(A[0].n),"المتصدّر "+pc(A[0].p)]].map(x=>`<div class="rce-c rce-kp"><span class="rce-ki ${x[1]}">${x[0]}</span><div><div class="rce-kv">${x[2]}</div><div class="rce-kl">${x[3]}</div></div></div>`).join("")}</div>`+podium(A.map(x=>({n:x.n,v:x.p,k:x.k})));
  if(win.length)h+=`<div class="rcl-wins"><b>🎉 حققوا العدد المطلوب:</b> ${win.map(x=>`<span class="rce-ch rce-hi">✅ ${BN(x.n)} · ${NB(x.q)}/${NB(x.t)}</span>`).join(" ")}</div>`}
 if(!br)h+=`<p class="rce-mut rcl-tip">اضغط على عدد القطع لعرض فواتير الفرع.</p><div class="rce-tbw"><table class="rce-tb"><thead><tr><th>#</th><th>الفرع</th>${br?"":"<th>القطع المباعة</th><th>العدد المطلوب</th>"}<th>الإنجاز</th>${RCL.pz?"<th>الجائزة</th>":""}<th></th></tr></thead><tbody>`+
  A.map(x=>`<tr${x.p!=null&&x.p>=100?' class="rce-tr1"':""}><td>${NB(x.k)}</td><td class="rce-tn">${x.p!=null&&x.p>=100?"✅ ":""}${BN(x.n)}</td>${br?"":`<td><button type="button" class="rcl-q" data-rce="iv" data-k="${x.c}" title="اعرض فواتير الفرع">${NB(x.q)}</button></td><td>${NB(x.t)}</td>`}<td><span class="rce-ch rce-${cls(x.p)}">${pc(x.p)}</span></td>${RCL.pz?`<td>${x.z?`<b>${NB(x.z)} ريال</b> <span class="rce-mut">${hm12(x.w)}</span>`:"—"}</td>`:""}<td class="rce-tk2">${track(x.p)}</td></tr>`).join("")+`</tbody></table></div>`;
 if(!br)h+=RCL.pz?`<p class="rce-mut">العدد = القطع المباعة − المرتجعة من هذه الأصناف داخل وقت التحدي، من فواتير Prism كل دقيقة تقريباً. وقت تحقيق الهدف = وقت الفاتورة التي أوصلت الفرع إليه، وقد يتغيّر الترتيب لو حصل مرتجع. كل فرع يرى أرقامه وحده.</p>`:`<p class="rce-mut">العدد = قطع هذه الأكواد المباعة − المرتجعة منها في اليوم كله، من فواتير Prism كل 5 دقائق تقريباً. الترتيب بنسبة الإنجاز، ولا يظهر للفروع بعد انتهاء اليوم.</p>`;
 return h+`</div>`}
// جملة الفرع: ماذا بقي له، وهل ما زالت المكافأة الإضافية متاحة (بلا أسماء فروع أخرى)
function rclSay(me,over){if(!RCL.pz||!RCL.at)return "";const lf=N(RCL.bn)-N(RCL.w),won=N(RCL.r)>0;
 if(won)return `<div class="rcl-wins"><b>🎉 حقق فرعكم الهدف</b>${me.w?` <span class="rce-ch rce-hi">${hm12(me.w)}</span>`:""}${RCL.bz&&N(RCL.r)<=N(RCL.bn)?` <span class="rce-ch rce-hi">⚡ ضمن أول ${NB(RCL.bn)} فروع</span>`:""}</div>`;
 if(over)return "";
 return `<div class="rcl-wins"><b>المتبقي على الهدف: ${NB(Math.max(0,me.t-me.q))}</b>${RCL.bz?` <span class="rce-mut">${lf>0?`المكافأة الإضافية: بقي ${NB(lf)} من ${NB(RCL.bn)}`:"اكتملت المكافأة الإضافية، وجائزة الهدف ما زالت متاحة"}</span>`:""}</div>`}
function rclMini(){if(!rclShow()||!isBr())return "";const A=rclRows(),me=A.find(x=>x.c===X.code);if(!me)return "";
 return `<button type="button" class="rce-mini rcl-mini" data-rce="open"><span class="rce-mf" aria-hidden="true">🏆</span><span class="rce-mt"><b data-notr>${E(RCL.nm)}</b><small>المباع <b>${NB(me.q)}</b> من <b>${NB(me.t)}</b> قطعة (${pc(me.p)})</small></span><span class="rce-go">افتح التحدي ←</span></button>`}
/* ---- الرسم ---- */
function paint(){if(!X)return;if(IV)ivPaint();if(isBr())brPaint();else if(X.redraw&&X.active&&X.active())X.redraw()}
const cur=M=>{const t=C.today();return t<M.fr?M.fr:t>M.to?M.to:t};
// اليوم المعروض في الحلقة: اليوم نفسه لو وصلت مبيعاته (المرحلة 2)، وإلا آخر يوم وصل
const shownOf=M=>{const c=cur(M);if(M.last&&M.last>=c)return c;return M.last&&M.last>=M.fr?M.last:""};
function ring(p,size,sw,id,c1,c2,tr){const r=(size-sw)/2,Cc=2*Math.PI*r,o=Cc*(1-Math.max(0,Math.min(1,N(p)/100)));
 return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>`+
 `<circle class="rce-tr" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke-width="${sw}"${tr?` style="stroke:${tr}"`:""}/>`+
 `<circle class="rce-pg" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="url(#${id})" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${Cc.toFixed(1)}" style="stroke-dashoffset:${o.toFixed(1)};--c:${Cc.toFixed(1)}"/></svg>`}
const cls=p=>p==null?"lo":p>=100?"hi":p>=80?"md":"lo";
const track=p=>`<span class="rce-tk rce-${cls(p)}"><i style="width:${Math.min(100,N(p)/1.25)}%"></i><u style="left:20%"></u></span>`;
function dots(M,o){return M.days.map(d=>{const p=o?o.dp[d]:null,pl=M.last&&d<=M.last;return `<i class="${d===C.today()?"rce-dt":pl?(p!=null&&p>=100?"rce-ds":"rce-dp"):""}"></i>`}).join("")}
function cdHtml(M){const t=C.today();if(t<M.fr||t>M.to||F.phase(M))return "";/* 🎆 (v597) عدّاد واحد: كارت آخر يوم */return `<div class="rce-cd"><span>باقٍ على نهاية اليوم</span><b><bdi dir="ltr" data-notr data-rce-cd="h">--</bdi><small>ساعة</small></b><b><bdi dir="ltr" data-notr data-rce-cd="m">--</bdi><small>دقيقة</small></b><b><bdi dir="ltr" data-notr data-rce-cd="s">--</bdi><small>ثانية</small></b></div>`}
function tick(){F.tickFin();const dk=C.today();if(DK&&dk!==DK){DK=dk;LBR="";LBM="";if(X&&R===true)paint()}auto();const a=document.querySelectorAll("[data-rce-cd]");if(!a.length)return;const n=new Date(),e=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),s=Math.max(0,Math.floor((e-n)/1000)),v={h:Math.floor(s/3600),m:Math.floor(s%3600/60),s:s%60};
 a.forEach(x=>{const k=x.getAttribute("data-rce-cd"),t=(v[k]<10?"0":"")+v[k];if(x.textContent!==t)x.textContent=t})}
function confetti(){const c=["#f6c770","#d99a1c","#a4b46e","#ec8070","#cfb1c8","#4cc0d1","#fffaf3"];let h="";for(let i=0;i<60;i++){const r=((i*37)%100),d=2.4+((i*13)%26)/10,l=((i*7)%40)/10;h+=`<i style="left:${r}%;background:${c[i%c.length]};animation-duration:${d}s;animation-delay:-${l}s;transform:rotate(${(i*47)%360}deg)"></i>`}return `<span class="rce-win" aria-hidden="true">${h}</span>`}
const NOTE=M=>M.last&&M.last>=C.today()?"":`<div class="rce-note"><span>📡</span><span>مبيعات اليوم بالريال تصل من النظام كل دقيقة تقريباً، وتظهر هنا مع أول فاتورة اليوم.</span>${M.last?`<span>آخر يوم وصل: <b>${dyT(M.last)}</b></span>`:""}</div>`;
/* ---- الفرع ---- */
function brPaint(){
 const M=L[0],has=R===true&&M&&M.on;
 let h=g("brce"),m=g("brcem");
 if(!has){if(h){h.remove();if(X.nav)X.nav()}if(m)m.remove();if(R===true&&document.documentElement.getAttribute("data-bsec")==="rce"&&X.go)X.go("new");return}
 if(!h){h=document.createElement("div");h.id="brce";h.className="rce";h.setAttribute("data-noico","");const w=document.querySelector(".w"),a=g("btgt")||g("hist");if(w)w.insertBefore(h,a?a.nextSibling:null);if(X.nav)X.nav();
  if(!GONE&&/[?&]rce=1/.test(location.search)&&X.go){GONE=true;setTimeout(()=>X.go("rce"),0)}}
 if(!m){m=document.createElement("div");m.id="brcem";m.className="rce";m.setAttribute("data-noico","");const hl=g("hello");if(hl&&hl.parentNode)hl.parentNode.insertBefore(m,hl.nextSibling)}
 const a=rclCard()+brView(M),b=rclMini()+miniView(M);if(a!==LBR){LBR=a;h.innerHTML=a}if(b!==LBM){LBM=b;m.innerHTML=b}tick();
 const nw=h.querySelector(".rce-day.rce-now"),cal=nw&&nw.parentNode;if(cal&&cal.scrollWidth>cal.clientWidth){const r1=cal.getBoundingClientRect(),r2=nw.getBoundingClientRect();cal.scrollLeft+=(r2.left+r2.width/2)-(r1.left+r1.width/2)}
}
function miniView(M){const o=C.one(M,M.me);if(!o)return "";const fm=F.miniFin(M,o);if(fm)return fm;const d=cur(M),t=C.tOf(M,o,d),RR=C.raceRank(M),me=RR.find(x=>x.c===o.c),now=C.today();
 const lab=now<M.fr?`يبدأ <b>${dyT(M.fr)}</b>`:now>M.to?"انتهت الفعالية":`هدف اليوم: <b>${sar(t)}</b> ريال`;
 return `<button type="button" class="rce-mini" data-rce="open"><span class="rce-mf" aria-hidden="true">🏁</span><span class="rce-mt"><b>${E(M.nm)}</b><small>${lab}</small></span>`+
  (o.out?`<span class="rce-mk">🌐 خارج المنافسة</span>`:me?`<span class="rce-mk">مركزكم <b>${NB(me.k)}</b> من ${NB(RR.length)}</span>`:"")+`<span class="rce-go">افتح الفعالية ←</span></button>`}
function brView(M){
 const o=C.one(M,M.me),now=C.today();
 if(!o)return `<div class="rce-wrap"><div class="rce-note rce-off1"><span>🏁</span><span>فرعكم ليس ضمن «<b data-notr>${E(M.nm)}</b>»، وهذا ترتيب الفروع المشاركة.</span></div>${raceBoard(M,null)}</div>`;
 const RR=C.raceRank(M),me=RR.find(x=>x.c===o.c),n=RR.length,st=C.stats(M,o),sh=shownOf(M),cd=cur(M),live=sh&&sh===cd&&now>=M.fr&&now<=M.to,tC=C.tOf(M,o,cd),tS=sh?C.tOf(M,o,sh):null,sS=sh&&o.d?N(o.d[sh]):0,pS=sh?o.dp[sh]:null,won=pS!=null&&pS>=100,idx=C.tIdx(M,cd);
 let h=F.finCard(M,o)+NOTE(M);
 if(won&&now>=M.fr)h+=`<div class="rce-banner"><span class="rce-be">🎉</span><div>${live?"مبروك! حققتم هدف اليوم":`مبروك! حققتم هدف ${dyT(sh)}`}<small>${sar(sS)} ريال من ${sar(tS)}${me?` · مركزكم في الفعالية ${NB(me.k)}`:""}</small></div><span class="rce-be">🏆</span></div>`;
 const sub=now<M.fr?`تبدأ الفعالية <b>${dyT(M.fr)}</b> · <b>${NB(M.days.length)}</b> يوماً`:now>M.to?`انتهت الفعالية · <b>${NB(M.days.length)}</b> يوماً`:`${dyT(cd)} · اليوم <b>${NB(idx+1)}</b> من <b>${NB(M.days.length)}</b>`;
 h+=`<section class="rce-hero">${won?confetti():""}<span class="rce-flag"></span><span class="rce-glow"></span><div><span class="rce-kick"><span class="rce-live"></span>${live?"مباشر":"فعالية ديسمبر"}</span>`+
  `<h1 class="rce-title" data-notr>${E(M.nm)}</h1><div class="rce-sub">فرع <b>${BN(o.n)}</b> · ${sub}</div><div class="rce-dots">${dots(M,o)}</div>${cdHtml(M)}</div>`;
 const rp=live?pS:sh?pS:0,rl=live?"هدف اليوم":sh?`نتيجة ${dyT(sh)}`:"هدف اليوم";
 h+=`<div><div class="rce-ring">${ring(rp,236,20,"rceg1","#f6c770","#a4b46e")}<div class="rce-in"><div class="rce-pc">${NB(pcI(rp))}<small>%</small></div><div class="rce-lb">${rl}</div><div class="rce-am">${sar(sh?sS:0)} <em>/ ${sar(sh?tS:tC)} ريال</em></div></div></div>`;
 h+=`<div class="rce-left">${now>M.to?`<span class="rce-pill">🏁 انتهت الفعالية · حققتم الهدف في ${NB(st.win)} من ${NB(M.days.length)} يوماً</span>`:live?(won?`<span class="rce-pill rce-won">✅ تحقق هدف اليوم، وكل ريال الآن زيادة</span>`:`<span class="rce-pill">💪 باقٍ <b>${sar(Math.max(0,N(tC)-sS))}</b> ريال لتحقيق هدف اليوم</span>`):`<span class="rce-pill">🎯 ${now<M.fr?"هدف أول يوم":"هدف اليوم"}: <b>${sar(tC)}</b> ريال</span>`}</div></div>`;
 if(o.out)h+=`<div class="rce-rank"><div class="rce-medal rce-mx"><b>🌐</b><small>خارج المنافسة</small></div><div class="rce-mo">قسمكم له هدفه الخاص ولا يدخل الترتيب</div></div>`;
 else if(me)h+=`<div class="rce-rank"><div class="rce-medal ${me.k===1?"":me.k===2?"rce-m2":me.k===3?"rce-m3":"rce-mx"}"><b>${NB(me.k)}</b><small>من ${NB(n)} فرعاً</small></div>`+
  (M.last<=M.fr||!me.mv?(M.last&&M.last>M.fr?`<span class="rce-mv">● نفس مركز اليوم السابق</span>`:`<span class="rce-mv">🏁 أول يوم في الفعالية</span>`):me.mv>0?`<span class="rce-mv">▲ صعدتم ${mk(me.mv)}</span>`:`<span class="rce-mv rce-dn">▼ نزلتم ${mk(-me.mv)}</span>`)+
  `<div class="rce-mo">إنجازكم في الفعالية: <b>${pc(me.v)}</b> من أهداف الأيام الماضية</div></div>`;
 else h+=`<div class="rce-rank"><div class="rce-medal rce-mx"><b>🏁</b><small>${now<M.fr?"لم يبدأ":"بانتظار النتائج"}</small></div></div>`;
 h+=`</section>`;
 h+=F.wallCard(M,o.c,false,WALL);
 // كروت: الشهر، السلسلة، النجوم
 let ms=0;if(o.d)M.days.forEach(k=>{if(o.d[k]!=null)ms+=o.d[k]});/* (v474) أيام الفعالية فقط */const ex=C.expOf(M,o),mpv=C.pct(ms,o.m),due=ex==null?0:o.m*ex/100,gap=ms-due;
 const mxT=Math.max.apply(null,(o.t||[0]).concat([0])),nxt=idx>=0&&idx+1<M.days.length?N(o.t[idx+1]):0;
 h+=`<div class="rce-row rce-r3"><div class="rce-c"><h3>🎯 هدف الشهر<span class="rce-sp"></span><small>أيام الفعالية فقط</small></h3>`+
  `<div class="rce-big">${pc(mpv)} <small>· ${sar(ms)} من ${sar(o.m)} ريال</small></div><div class="rce-bar"><i style="width:${Math.min(100,N(mpv))}%"></i>${ex!=null&&M.last?`<u style="right:${Math.min(100,ex)}%"></u>`:""}</div>`+
  `<div class="rce-meta">${ex!=null&&M.last?"<span>▍ = المطلوب حتى آخر يوم وصل</span>":""}<span>باقٍ للشهر: <b>${sar(Math.max(0,o.m-ms))}</b></span></div>`+
  (M.last?`<div class="rce-hint">${gap>=0?`🚀 أنتم متقدمون على المطلوب بـ ${sar(gap)} ريال`:`⏳ متأخرون عن المطلوب بـ ${sar(-gap)} ريال`}</div>`:"")+`</div>`;
 h+=`<div class="rce-c"><h3>🔥 أيام متتالية</h3><div class="rce-fire"><span class="rce-fl">🔥</span><div><div class="rce-big">${NB(st.streak)} <small>أيام متتالية</small></div><div class="rce-meta">حققتم فيها هدف اليوم بلا انقطاع</div></div></div>`+
  `<div class="rce-hint">${now>M.to?`أطول سلسلة لكم: ${NB(st.best)} أيام`:!st.streak?"حققوا هدف اليوم وابدأوا سلسلتكم 🔥":nxt&&nxt>=mxT*.86?"حافظوا عليها: غداً يوم ذروة 🔥":"حافظوا عليها حتى آخر يوم 💪"}</div></div>`;
 h+=`<div class="rce-c"><h3>⭐ النجوم<span class="rce-sp"></span><small>نجمة لكل يوم يتحقق</small></h3><div class="rce-big">${NB(st.win)} <small>من ${NB(st.n)} أيام</small></div><div class="rce-stars">${C.played(M).map(d=>`<i class="${o.dp[d]!=null&&o.dp[d]>=100?"rce-on":""}">⭐</i>`).join("")||`<small class="rce-mut">تظهر النجوم مع أول نتيجة</small>`}</div></div></div>`;
 h+=calendar(M,o);
 h+=raceBoard(M,o,RR,st);
 return `<div class="rce-wrap">${h}</div>`;
}
function calendar(M,o){const pk=C.peaks(M,o),now=C.today();
 let h=`<div class="rce-row"><div class="rce-c"><h3>🗓 أيام الفعالية<span class="rce-sp"></span><small>هدف كل يوم بالريال شامل الضريبة</small></h3><div class="rce-cal" style="--n:${M.days.length}">`;
 M.days.forEach((d,i)=>{const p=o.dp[d],pl=M.last&&d<=M.last,c=d===now?"rce-now":pl?(p!=null&&p>=100?"rce-dw":"rce-dm"):"";
  h+=`<div class="rce-day ${c}${pk.has(d)&&d>now?" rce-pk":""}"><div class="rce-dw1">${C.WD[C.wdOf(d)]}</div><div class="rce-dd">${NB(+d.slice(8,10))}</div><div class="rce-dt1">${NB((Math.round(N(o.t[i])/100)/10).toLocaleString("en-US"))} ألف</div><div class="rce-ds1">${pl?(p!=null&&p>=100?"⭐":"·"):""}</div>${pk.has(d)&&d>now?`<span class="rce-pkl">ذروة</span>`:""}${d===now?`<div class="rce-mini2"><i style="width:${Math.min(100,N(p))}%"></i></div>`:""}</div>`});
 return h+`</div><div class="rce-legend"><span><i style="background:#d3dcae"></i>تحقق الهدف</span><span><i style="background:#fdecea"></i>لم يتحقق</span><span><i style="background:#261c28"></i>اليوم</span><span><i style="background:#d99a1c"></i>يوم ذروة</span></div></div></div>`}
function podium(arr){if(arr.length<3)return "";const o=[arr[1],arr[0],arr[2]],m=["🥈","🥇","🥉"],gg=["rce-g2","rce-g1","rce-g3"];
 return `<div class="rce-pod">${o.map((s,i)=>`<div class="rce-pd ${gg[i]}"><div class="rce-md">${m[i]}</div><div class="rce-pn">${BN(s.n)}</div><div class="rce-pp">${pc(s.v)}</div><div class="rce-st">${NB(s.k)}</div></div>`).join("")}</div>`}
function raceBoard(M,o,RR,st){
 RR=RR||C.raceRank(M);const sh=shownOf(M),tabs=[["r","الفعالية"],["d",sh?dyT(sh):"اليوم"],["m","الشهر"]],tb=TAB==="d"&&!sh?"r":TAB==="r"&&!RR.length&&C.monthRank(M).length?"m":TAB;
 const arr=tb==="d"?C.dayRank(M,sh):tb==="m"?C.monthRank(M):RR,meC=o?o.c:"";
 let h=`<div class="rce-row rce-r2"><div class="rce-c"><h3>🏁 ترتيب الفروع<span class="rce-sp"></span><span class="rce-tabs">${tabs.map(t=>`<button type="button" data-rce="tab" data-k="${t[0]}" class="${t[0]===tb?"rce-on":""}">${t[1]}</button>`).join("")}</span></h3>`;
 if(!arr.length)h+=`<p class="rce-mut">يظهر الترتيب مع أول نتيجة تصل من النظام.</p>`;
 else{h+=podium(arr)+`<div class="rce-lanes">`;(arr.length<3?arr:arr.slice(3)).forEach(s=>{h+=`<div class="rce-ln${s.c===meC?" rce-me":""}"><span class="rce-k">${NB(s.k)}</span><span class="rce-nm">${BN(s.n)}${s.c===meC?`<em class="rce-you">أنتم</em>`:""}</span>${track(s.v)}<span class="rce-p">${pc(s.v)}</span></div>`});
  h+=`</div><div class="rce-legend"><span>الخط المتقطع = 100% من الهدف</span><span>${tb==="r"?"الترتيب بنسبة الإنجاز في أيام الفعالية حتى آخر يوم وصل":tb==="m"?"نسبة هدف الشهر من مبيعات أيام الفعالية فقط":"نسبة هدف ذلك اليوم"}، فكل فرع ينافس على هدفه هو</span></div>`}
 h+=`</div>`;
 if(!o||o.out)return h+`</div>`;
 const me=RR.find(x=>x.c===o.c),nb=C.near(RR,o.c);let tt=0;M.days.forEach((d,i)=>{if(M.last&&d<=M.last)tt+=N(o.t[i])});
 h+=`<div class="rce-col"><div class="rce-c"><h3>⚔️ أقرب منافسيكم</h3><div class="rce-nb">`;
 if(!me)h+=`<div><span class="rce-ic">⏳</span><span>يظهر منافسوكم مع أول نتيجة.</span></div>`;
 else{h+=nb.up?`<div class="rce-up"><span class="rce-ic">⬆️</span><span>فرع <b>${BN(nb.up.n)}</b> فوقكم بـ <b>${pc(Math.max(nb.up.gap,.1))}</b>${tt?`، ويحتاج اللحاق به نحو <b>${sar(nb.up.gap/100*tt)}</b> ريال`:""}</span></div>`:`<div class="rce-up"><span class="rce-ic">👑</span><span>أنتم في الصدارة!</span></div>`;
  if(nb.dn)h+=`<div class="rce-dn"><span class="rce-ic">⬇️</span><span>فرع <b>${BN(nb.dn.n)}</b> خلفكم${nb.dn.gap<1?" <b>بفارق أقل من 1%</b>، احذروا!":`، والفارق <b>${pc(nb.dn.gap)}</b>`}</span></div>`}
 const mx=Object.keys(o.dp).some(d=>o.dp[d]>=120);
 h+=`</div></div><div class="rce-c"><h3>🏅 الشارات</h3><div class="rce-bd">`+
  [["🔥","3 أيام متتالية",st.best>=3],["⭐","5 نجوم",st.win>=5],["🚀","قفزة 3 مراكز",!!me&&me.mv>=3],["🥇","صدارة الفعالية",!!me&&me.k===1],["💎","120% في يوم",mx],["🏆","هدف الشهر",o.mp!=null&&o.mp>=100]]
  .map(x=>`<div class="rce-b ${x[2]?"rce-on":"rce-off"}"><div class="rce-bi">${x[0]}</div><div class="rce-bt">${x[1]}</div><div class="rce-bs">${x[2]?"حققتموها":"🔒 لم تتحقق بعد"}</div></div>`).join("")+`</div></div></div></div>`;
 return h}
/* ---- الإدارة ---- */
export function rceView(){
 if(!X)return "";
 const can=X.can===true,hd=t=>`<div class="rce-top"><h2>🏁 فعالية ديسمبر</h2><span class="rce-sp"></span>${t||""}</div>`;
 if(R==="old")return `<div class="rce" data-noico>${hd()}<div class="rce-c rce-empty"><b>لم تُلصق قواعد «فعالية ديسمبر» بعد</b><p>بعد لصق القواعد في Supabase يعمل هذا القسم مباشرة.</p></div></div>`;
 if(R==="x")return `<div class="rce" data-noico>${hd()}<div class="rce-c rce-empty"><b>تعذّرت قراءة الفعالية</b><p>تحقّق من الإنترنت ثم أعد فتح الصفحة.</p></div></div>`;
 if(R!==true)return `<div class="rce" data-noico>${hd()}<p class="rce-mut">جارٍ التحميل…</p></div>`;
 if(!L.find(m=>m.id===SEL))SEL=(L.find(m=>m.on)||L[L.length-1]||{}).id||"";
 const M=L.find(m=>m.id===SEL);
 const sel=L.length>1?`<select data-rce="sel" aria-label="الحدث">${L.map(m=>`<option value="${E(m.id)}"${m.id===SEL?" selected":""}>${E(m.nm)}</option>`).join("")}</select>`:"";
 const top=hd(sel+(can&&M?`<button type="button" class="rce-btn" data-rce="set">${SET?"✕ إغلاق الإعداد":"⚙ إعداد الفعالية"}</button>`:""));
 let h=top+rclCard();
 if(can&&(SET||!M))h+=setup(M);
 if(!M)return `<div class="rce" data-noico>${h}${can?"":`<div class="rce-c rce-empty"><b>لا توجد فعالية بعد</b><p>تظهر هنا الفعالية فور إنشائها من صاحب صلاحية تحديد التارجت.</p></div>`}</div>`;
 h+=NOTE(M)+(M.on?"":`<div class="rce-note rce-off1"><span>⏸</span><span>الفعالية متوقفة: لا تظهر للفروع الآن.</span></div>`)+F.finCard(M,null,true)+adminBoard(M);
 return `<div class="rce" data-noico><div class="rce-wrap">${h}</div></div>`;
}
function adminBoard(M){
 const days=C.played(M),sh=DAY&&days.indexOf(DAY)>=0?DAY:shownOf(M),RR=C.raceRank(M),SRTS=[["p","نسبة الإنجاز في الفعالية","الترتيب بنسبة الإنجاز في أيام الفعالية"]].concat(sh?[["dp","إنجاز اليوم","الترتيب بنسبة إنجاز هدف اليوم المختار"]]:[]).concat(M.full&&sh?[["ds","مبيعات اليوم: من الأعلى للأقل","الترتيب بمبيعات اليوم المختار من الأعلى للأقل"]]:[]).concat(M.full?[["es","مبيعات الفعالية: من الأعلى للأقل","الترتيب بمجموع مبيعات أيام الفعالية من الأعلى للأقل"]]:[]),srt=SRTS.some(x=>x[0]===SRT)?SRT:"p",T=C.totals(M,sh||cur(M)),out=M.br.filter(o=>o.out),now=C.today();
 let evT=0,evS=0;C.racers(M).forEach(o=>{M.days.forEach((d,i)=>{evT+=N(o.t[i]);if(o.d&&o.d[d]!=null)evS+=o.d[d]})});
 const sub=now<M.fr?`يبدأ <b>${dyT(M.fr)}</b>`:now>M.to?"انتهت الفعالية":`${dyT(cur(M))} · اليوم <b>${NB(C.tIdx(M,cur(M))+1)}</b> من <b>${NB(M.days.length)}</b>`;
 let h=`<section class="rce-hero rce-adm"><span class="rce-flag"></span><span class="rce-glow"></span><div><span class="rce-kick"><span class="rce-live"></span>لوحة الإدارة</span><h1 class="rce-title" data-notr>${E(M.nm)}</h1>`+
  `<div class="rce-sub">${NB(RR.length||C.racers(M).length)} فرعاً · ${sub}</div><div class="rce-dots">${dots(M,null)}</div>`+
  `<div class="rce-sub">هدف الفعالية للفروع: <b>${sar(evT)}</b> ريال · المحقق: <b>${sar(evS)}</b> (${pc(C.pct(evS,evT))})</div>${cdHtml(M)}</div>`+
  `<div><div class="rce-ring">${ring(T.p,236,20,"rceg1","#f6c770","#a4b46e")}<div class="rce-in"><div class="rce-pc">${NB(pcI(T.p))}<small>%</small></div><div class="rce-lb">${sh?`الفروع · ${dyT(sh)}`:"الفروع اليوم"}</div><div class="rce-am">${sar(T.s)} <em>/ ${sar(T.t)}</em></div></div></div></div>`;
 h+=`<div class="rce-ons">${out.map(o=>{const t=C.tOf(M,o,sh||cur(M)),s=sh&&o.d?N(o.d[sh]):0,p=sh?o.dp[sh]:null;
  return `<div class="rce-on1"><h4>🌐 ${BN(o.n)} <em>خارج المنافسة</em></h4><div class="rce-orow"><div class="rce-mr">${ring(p,96,10,"rceg2"+o.c,"#8bd3e0","#4cc0d1","rgba(255,250,243,.12)")}<b>${p==null?NB("—"):NB(pcI(p))+"%"}</b></div>`+
   `<div class="rce-oc"><div class="rce-ov">${sar(s)} <small>/ ${sar(t)} ريال</small></div><div class="rce-ob"><i style="width:${Math.min(100,N(o.mp))}%"></i></div><div class="rce-om">الشهر ${pc(o.mp)}</div></div></div></div>`}).join("")}</div></section>`;
 h+=F.wallCard(M,"",true,WALL);
 const L2=C.racers(M).map(o=>sh?o.dp[sh]:null),hit=L2.filter(p=>p!=null&&p>=100).length,nr=L2.filter(p=>p!=null&&p>=80&&p<100).length,lo=L2.filter(p=>p!=null&&p<80).length;
 h+=`<div class="rce-row rce-k4">${[["🏆","rce-kg",hit,"حققوا هدف اليوم"],["⚡","rce-ky",nr,"قريبون من الهدف"],["⏳","rce-kp2",lo,"بعيدون عن الهدف"],["🎯","rce-kb",pc(T.mp),"هدف الشهر للفروع"]]
  .map(x=>`<div class="rce-c rce-kp"><span class="rce-ki ${x[1]}">${x[0]}</span><div><div class="rce-kv">${typeof x[2]==="number"?NB(x[2]):x[2]}</div><div class="rce-kl">${x[3]}</div></div></div>`).join("")}</div>`;
 const opt=days.slice().reverse().map(d=>`<option value="${d}"${d===sh?" selected":""}>${C.WD[C.wdOf(d)]} ${+d.slice(8,10)} ${C.MONTHS[+d.slice(5,7)-1]}</option>`).join("");
 h+=`<div class="rce-row"><div class="rce-c"><h3>🏁 ترتيب الفروع<span class="rce-sp"></span>${days.length?`<label class="rce-dl">اليوم <select data-rce="day">${opt}</select></label>`:""}${days.length&&M.full&&RR.length?`<span class="rce-pbs"><button type="button" class="rce-btn rce-pb" data-rce="pst" data-k="d" data-d="${E(sh)}">🖼 بوستر بطل اليوم</button><button type="button" class="rce-btn rce-pb" data-rce="pst" data-k="l" data-d="${E(sh)}">🖼 بوستر المتصدّر</button></span>`:""}${SRTS.length>1?`<label class="rce-dl">ترتيب حسب <select data-rce="srt">${SRTS.map(x=>`<option value="${x[0]}"${x[0]===srt?" selected":""}>${x[1]}</option>`).join("")}</select></label>`:""}<small>${SRTS.find(x=>x[0]===srt)[2]} · المبالغ شاملة الضريبة</small></h3>`;
 /* (v492) ترتيب الجدول: نسبة الفعالية أو إنجاز اليوم أو المبيعات من الأعلى للأقل */
 const evS1=o=>C.evSales(M,o,""),SR=srt==="ds"?C.salesRank(M,sh):srt==="es"?C.salesRank(M,""):srt==="dp"?C.dayRank(M,sh):RR,mvOf={};RR.forEach(x=>{mvOf[x.c]=x.mv});
 const seen={},rows=SR.map(x=>{seen[x.c]=1;return {c:x.c,n:x.n,v:x.v,k:x.k,mv:mvOf[x.c]||0}});C.racers(M).forEach(o=>{if(!seen[o.c])rows.push({c:o.c,n:o.n,v:null,k:null,mv:mvOf[o.c]||0})});
 const rpOf={};RR.forEach(x=>{rpOf[x.c]=x.v});
 h+=`<div class="rce-tbw"><table class="rce-tb"><thead><tr><th>#</th><th>الفرع</th><th>هدف اليوم</th><th>المبيعات</th><th>إنجاز اليوم</th><th></th><th>الفعالية</th>${M.full?"<th>مبيعات الفعالية</th>":""}<th>الشهر</th><th>⭐</th><th>🔥</th><th>الحركة</th></tr></thead><tbody>`;
 rows.forEach(x=>{const o=C.one(M,x.c),st=C.stats(M,o),p=sh?o.dp[sh]:null,t=C.tOf(M,o,sh||cur(M)),s=sh&&o.d&&o.d[sh]!=null?o.d[sh]:null;
  const es=M.full?evS1(o):null;
  h+=`<tr${(srt==="ds"||srt==="es")&&x.k===1?' class="rce-tr1"':""}><td>${x.k==null?"—":NB(x.k)}</td><td class="rce-tn">${BN(o.n)}</td><td>${sar(t)}</td><td>${s==null?"—":sar(s)}</td><td><span class="rce-ch rce-${cls(p)}">${pc(p)}</span></td><td class="rce-tk2">${track(p)}</td><td>${pc(rpOf[x.c])}</td>${M.full?`<td>${es==null?"—":sar(es)}</td>`:""}<td>${pc(o.mp)}</td><td>${NB(st.win)}</td><td>${st.streak?NB(st.streak):"–"}</td><td><span class="rce-mvs ${x.mv>0?"rce-u":x.mv<0?"rce-d":"rce-z"}">${x.mv>0?"▲ "+NB(x.mv):x.mv<0?"▼ "+NB(-x.mv):"–"}</span></td></tr>`});
 h+=`</tbody></table></div></div></div>`;
 return h}
function setup(M){
 const ym=C.today().slice(0,7);
 let h=`<div class="rce-c rce-set"><h3>⚙ إعداد الفعالية</h3>`;
 if(M){h+=`<div class="rce-srow"><span>«<b data-notr>${E(M.nm)}</b>» · ${dyT(M.fr)} ← ${dyT(M.to)} · ${NB(M.br.length)} فرعاً</span><span class="rce-sp"></span>`+
  `<button type="button" class="rce-btn ${M.on?"":"rce-pri"}" data-rce="tog" ${WB?"disabled":""}>${M.on?"⏸ إيقاف الفعالية":"▶ تشغيل الفعالية"}</button>`+`<button type="button" class="rce-btn" data-rce="ren" ${WB?"disabled":""}>✎ تعديل الاسم</button>`+
  (X.own?`<button type="button" class="rce-btn rce-del" data-rce="del" ${WB?"disabled":""}>🗑 حذف</button>`:"")+`</div>`}
 h+=`<p class="rce-mut">استيراد شيت الأهداف (إكسل): ورقة فيها «رقم | الفرع | 13 الأحد | 14 الاثنين …» للهدف اليومي، وهدف الشهر = مجموع أهداف أيام الفعالية. الأهداف شاملة الضريبة، والأونلاين يدخل كارتاً وحده خارج الترتيب.</p>`+
  `<div class="rce-srow"><label>شهر الأيام <input type="month" data-rce="ym" value="${E(IMP&&IMP.ym||ym)}"></label><label class="rce-btn rce-pri">📥 اختر ملف الأهداف<input type="file" data-rce="file" accept=".xlsx,.csv" hidden></label></div>`;
 if(IMP&&IMP.err)h+=`<p class="rce-err">${E(IMP.err)}</p>`;
 if(IMP&&IMP.p){const P=IMP.p,cs=Object.keys(P.br).sort(),inT=cs.filter(c=>P.ex.indexOf(c)<0).reduce((a,c)=>a+P.br[c].t.reduce((x,y)=>x+y,0),0),exT=P.ex.reduce((a,c)=>a+P.br[c].t.reduce((x,y)=>x+y,0),0);
  h+=`<div class="rce-prev"><div class="rce-srow"><label>اسم الفعالية <input type="text" data-rce="nm" maxlength="60" value="${E(IMP.nm)}"></label></div>`+
   `<p><b>${NB(cs.length-P.ex.length)}</b> فرعاً في الفعالية · ${dyT(P.fr)} ← ${dyT(P.to)} (<b>${NB(C.dayList(P.fr,P.to).length)}</b> يوماً) · هدف الفروع: <b>${sar(inT)}</b> ريال${P.ex.length?` · خارج المنافسة: ${P.ex.map(c=>BN(P.br[c].n)).join("، ")} (${sar(exT)} ريال)`:""}${P.bad?` · <span class="rce-err">${NB(P.bad)} سطر فيه رقم غير صالح ولم يُقرأ</span>`:""}</p>`+
   `<div class="rce-chips">${cs.map(c=>`<span class="${P.ex.indexOf(c)>=0?"rce-cx":""}"><bdi dir="ltr" data-notr>${c}</bdi> ${BN(P.br[c].n)}</span>`).join("")}</div>`+
   `<div class="rce-srow"><button type="button" class="rce-btn rce-pri" data-rce="save" ${WB?"disabled":""}>✅ حفظ الفعالية وتشغيلها</button><button type="button" class="rce-btn" data-rce="cancel">إلغاء</button>`+
   `${L.find(m=>m.id===IMP.id)?`<span class="rce-mut">سيحلّ محل أهداف الفعالية الحالية لهذا الشهر.</span>`:""}</div></div>`}
 return h+`</div>`}
async function importFile(f){
 if(!f||!X||!X.sheets)return;if(f.size>8e6){X.toast("الملف أكبر من 8 ميجا","er");return}
 const inp=document.querySelector('[data-rce="ym"]'),ym=inp&&inp.value||C.today().slice(0,7);
 let P=null;try{P=C.parseSheet(await X.sheets(f),ym)}catch(e){P={ok:false,err:"read"}}
 const ER={ym:"اختر شهر الأيام",days:"أيام الشيت غير متتالية أو خارج الشهر المختار",none:"لم أجد في الملف ورقة الأهداف اليومية (صف «رقم | الفرع | 13 الأحد …»)",read:"تعذّرت قراءة الملف"};
 IMP=P&&P.ok?{p:P,ym,id:"r"+ym.replace("-",""),nm:(L.find(m=>m.id==="r"+ym.replace("-",""))||{}).nm||("فعالية "+C.MONTHS[+ym.slice(5,7)-1])}:{ym,err:ER[P&&P.err]||ER.read};
 paint()}
async function save(){
 if(!X||!IMP||!IMP.p||WB)return;const P=IMP.p,c=X,nmI=document.querySelector('[data-rce="nm"]'),nm=String(nmI&&nmI.value||IMP.nm).replace(/\s+/g," ").trim().slice(0,60)||IMP.nm;
 const br={};Object.keys(P.br).forEach(k=>{br[k]={n:P.br[k].n,t:P.br[k].t,m:P.br[k].m}});
 const d={v:1,nm,fr:P.fr,to:P.to,mo:P.mo,on:true,tx:1,br,ex:P.ex,at:Date.now(),by:{e:c.me.e,n:String(c.me.n||"").slice(0,60)}};
 WB=true;paint();
 try{await withTimeout(setDoc(doc(c.db,"rce",IMP.id),d),30000);if(X!==c)return;SEL=IMP.id;IMP=null;SET=false;c.toast("✅ حُفظت الفعالية، وتظهر للفروع الآن","ok");refresh(c);setTimeout(()=>{if(X===c)sync()},1500)}
 catch(e){if(X===c)c.toast("تعذّر الحفظ، تحقّق من الاتصال","er")}finally{if(X===c){WB=false;paint()}}}
async function rename(){
 const rec=RAW[SEL];if(!X||!rec||WB)return;const v=prompt("اسم الفعالية كما تراه الفروع:",String(rec.ev.nm||""));if(v===null)return;
 const nm=String(v).replace(/\s+/g," ").trim().slice(0,60);if(!nm||nm===rec.ev.nm)return;
 const c=X,ev=Object.assign({},rec.ev,{nm,at:Date.now(),by:{e:c.me.e,n:String(c.me.n||"").slice(0,60)}});
 WB=true;paint();
 try{await withTimeout(setDoc(doc(c.db,"rce",SEL),ev),30000);if(X!==c)return;c.toast("✅ تغيّر الاسم عند الفروع","ok");refresh(c)}
 catch(e){if(X===c)c.toast("تعذّر الحفظ، تحقّق من الاتصال","er")}finally{if(X===c){WB=false;paint()}}}
async function toggle(){
 const rec=RAW[SEL];if(!X||!rec||WB)return;const c=X,ev=Object.assign({},rec.ev,{on:rec.ev.on!==true,at:Date.now(),by:{e:c.me.e,n:String(c.me.n||"").slice(0,60)}});
 WB=true;paint();
 try{await withTimeout(setDoc(doc(c.db,"rce",SEL),ev),30000);if(X!==c)return;c.toast(ev.on?"▶ الفعالية تعمل وتظهر للفروع":"⏸ أُوقفت الفعالية","ok");refresh(c)}
 catch(e){if(X===c)c.toast("تعذّر الحفظ، تحقّق من الاتصال","er")}finally{if(X===c){WB=false;paint()}}}
async function remove(){
 const rec=RAW[SEL];if(!X||!rec||WB||!X.own)return;if(!confirm("حذف الفعالية «"+rec.ev.nm+"» ومبيعاتها نهائياً؟"))return;const c=X,id=SEL;
 WB=true;paint();
 try{await withTimeout(deleteDoc(doc(c.db,"rcs",id)),30000);await withTimeout(deleteDoc(doc(c.db,"rce",id)),30000);if(X!==c)return;SEL="";c.toast("حُذفت الفعالية","ok");refresh(c)}
 catch(e){if(X===c)c.toast("تعذّر الحذف، تحقّق من الاتصال","er")}finally{if(X===c){WB=false;paint()}}}
function onClick(e){
 const t=e.target.closest&&e.target.closest("[data-rce]");if(!t||!X)return;const a=t.getAttribute("data-rce");
 if(a==="open"){if(X.go)X.go("rce");return}
 if(a==="tab"){TAB=t.getAttribute("data-k")||"r";LBR="";paint();return}
 if(a==="set"){SET=!SET;if(!SET)IMP=null;paint();return}
 if(a==="cancel"){IMP=null;paint();return}
 if(a==="save"){save();return}
 if(a==="tog"){toggle();return}
 if(a==="ren"){rename();return}
 if(a==="del"){remove();return}
 if(a==="iv"){ivOpen(t.getAttribute("data-k"));return}
 if(a==="ivd"){ivItems(t.getAttribute("data-k"));return}
 if(a==="ivx"){pClose();return}
 if(a==="fst"){story();return}
 if(a==="fwl"){WALL=true;LBR="";paint();return}
 if(a==="fps"){finPost(t.getAttribute("data-k"),t.getAttribute("data-c"));return}
 if(a==="pst"){poster(t.getAttribute("data-k"),t.getAttribute("data-d"));return}
}
// 🖼 (v471) نافذة البوستر: معاينة + تنزيل + مشاركة (الموبايل يفتح واتساب مباشرة). الصورة بالنسب فقط بلا ريالات
// 🧾 (v564) فواتير الفرع في التحدي (الإدارة): من rcl/main.iv، وأصناف الفاتورة من «عرض الفاتورة» csinv (المالك فقط، 60 طلباً في اليوم) بلا جوال العميل
let IV=null,IVD={};
function ivOpen(c){if(!X||isBr()||!/^\d{3}$/.test(String(c))||!RCL)return;pClose();IV={c,o:"",d:RCL.d};
 const m=document.createElement("div");m.id="rcpm";m.className="on rce";m.setAttribute("data-noico","");document.body.appendChild(m);
 const esc=e=>{if(e.key==="Escape"&&g("rcpm")===m){e.preventDefault();pClose()}if(g("rcpm")!==m)document.removeEventListener("keydown",esc)};document.addEventListener("keydown",esc);
 m.addEventListener("click",e=>{if(e.target===m)pClose()});ivPaint();const x=m.querySelector(".rcpm-x");if(x)x.focus()}
function ivPaint(){const m=g("rcpm");if(!IV||!m||!RCL)return;const x=rclRows().find(z=>z.c===IV.c);if(!x||RCL.d!==IV.d){pClose();return}
 const l=RCL.iv&&Array.isArray(RCL.iv[IV.c])?RCL.iv[IV.c]:[],own=X.own===true;let run=0,at=-1;const R=l.map((r,i)=>{const o=run;run+=N(r[2])-N(r[3]);if(run<x.t)at=-1;else if(o<x.t)at=i;return {no:String(r[0]),h:String(r[1]),s:N(r[2]),r:N(r[3]),run}});
 const rows=R.map((r,i)=>`<tr class="${i===at?"rce-tr1":r.r&&!r.s?"rcl-rt":""}"><td>${own?`<button type="button" class="rcl-q" data-rce="ivd" data-k="${E(r.no)}" title="اعرض أصناف الفاتورة">${NB(r.no)}</button>`:NB(r.no)}</td><td>${hm12(r.h)}</td><td>${r.s?NB(r.s):"—"}</td><td>${r.r?NB(r.r):"—"}</td><td><b>${NB(r.run)}</b>${i===at?" 🎯":""}</td></tr>${IV.o===r.no?`<tr class="rcl-ir"><td colspan="5">${ivDet(r.no)}</td></tr>`:""}`).reverse().join("");
 const b=m.querySelector(".rcl-ivs"),top=b?b.scrollTop:0;
 m.innerHTML=`<div class="rcpm-b rcl-ivb" role="dialog" aria-modal="true" aria-label="فواتير الفرع"><div class="rcpm-h"><b>🧾 فواتير <span data-notr>${E(x.n)}</span></b><button type="button" class="rcpm-x" data-rce="ivx" aria-label="إغلاق">✕</button></div>`+
  `<div class="rcl-pz"><span class="rce-ch rce-${cls(x.p)}">${NB(x.q)} من ${NB(x.t)} قطعة</span><span class="rce-ch rce-lo">عدد الفواتير: ${NB(R.length)}</span></div>`+
  (R.length?`<div class="rcl-ivs"><table class="rce-tb"><thead><tr><th>رقم الفاتورة</th><th>الوقت</th><th>مباع</th><th>مرتجع</th><th>المجموع بعدها</th></tr></thead><tbody>${rows}</tbody></table></div><p class="rce-mut">القطع هنا من أصناف التحدي فقط، والأحدث أولاً.${at>=0?" 🎯 الفاتورة التي حقق بها الفرع الهدف.":""}${own?" اضغط على رقم الفاتورة لعرض أصنافها.":""}</p>`
   :`<p class="rce-mut">${RCL.iv||!RCL.at?"لا توجد فواتير لهذا الفرع في وقت التحدي حتى الآن.":"تظهر الفواتير مع التحديث القادم للأرقام."}</p>`)+"</div>";
 const n=m.querySelector(".rcl-ivs");if(n)n.scrollTop=top}
function ivDet(no){const v=IVD[IV.c+"|"+no];if(!v||v.st==="w")return `<span class="rce-mut">⏳ جارٍ قراءة الفاتورة من النظام…</span>`;
 if(v.st!=="ok")return `<span class="rce-mut">${v.st==="nf"?"لم تُوجد الفاتورة في هذا الفرع.":v.st==="er"?"تعذّر طلب الفاتورة (الحد 60 طلباً في اليوم). حاول لاحقاً.":"جهاز الربط لا يستجيب الآن (يجب أن يكون جهاز المدير شغّالاً). حاول بعد قليل."}</span>`;
 return v.d.map(d=>`<div class="rcl-its">${d.l.map(z=>`<div><b>${NB(z[0])}</b> <span data-notr>${E([z[1],z[2],z[3]].filter(Boolean).join(" · "))}</span> <span class="rce-ch rce-${z[4]<0?"md":"hi"}">${NB(z[4])}</span></div>`).join("")}</div>`).join("")+`<span class="rce-mut">كل أصناف الفاتورة، ومنها ما ليس ضمن التحدي.</span>`}
async function ivItems(no){if(!IV||!X||X.own!==true)return;if(IV.o===no){IV.o="";ivPaint();return}IV.o=no;const c=X,br=IV.c,k=br+"|"+no,v=IVD[k];
 if(v&&(v.st==="ok"||v.st==="nf"||v.st==="w")){ivPaint();return}
 if(!/^\d{1,12}$/.test(no)){IVD[k]={st:"nf"};ivPaint();return}
 IVD[k]={st:"w"};ivPaint();let out={st:"to"};
 try{const u=new Uint8Array(16);crypto.getRandomValues(u);const id=[...u].map(z=>(z%36).toString(36)).join("");await withTimeout(setDoc(doc(c.db,"csinv",id),{br,no,by:c.me.e,at:Date.now(),st:"w"}),15000);
  const t0=Date.now();while(Date.now()-t0<150000){await new Promise(r=>setTimeout(r,3000));if(X!==c)return;let r=null;try{const s=await withTimeout(getDoc(doc(c.db,"csinv",id)),10000);if(s.exists())r=s.data()}catch(e){}
   if(r&&r.st&&r.st!=="w"){out=r.st==="ok"?{st:"ok",d:((r.r&&r.r.d)||[]).filter(d=>String(d.dt||"").slice(0,10)===RCL.d).map(d=>({l:Array.isArray(d.l)?d.l:[]}))}:{st:r.st};if(out.st==="ok"&&!out.d.length)out={st:"nf"};break}}
 }catch(e){out={st:"er"}}
 if(X!==c)return;IVD[k]=out;ivPaint()}
let PURL="";
function pClose(){IV=null;const m=g("rcpm");if(m)m.remove();if(PURL){try{URL.revokeObjectURL(PURL)}catch(e){}PURL=""}}
/* ---- 🎆 (v597) ختام الفعالية ---- */
const curM=()=>isBr()?L[0]:L.find(m=>m.id===SEL);
const onAct=()=>{TIN=Date.now()};
function story(){const M=curM();if(!M)return false;const br=isBr(),S=F.slides(M,br?M.me:"",!br);return F.openStory(S,{go:()=>{if(br&&X&&X.go)X.go("rce")},card:()=>finPost("c",M.me)})}
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return v===undefined?"-":null}};
// لا تقاطع أحداً: لا نافذة مفتوحة، ولا كتابة، ولا لمس في آخر 6 ثوانٍ
const free=()=>{const a=document.activeElement,H=document.documentElement;return !document.hidden&&!F.storyOn()&&!H.classList.contains("tz-ov")&&!["boot","tz-news","bdvlk","rcpm"].some(g)&&Date.now()-T0>5000&&Date.now()-TIN>6000&&!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))&&!(a&&a.isContentEditable)};
// القصة تفتح وحدها عند الفرع فقط، مرة كل يوم على كل جهاز، ثم «مبروك» مرة لو تحقق هدف اليوم بعدها
function auto(){if(!X||!isBr()||R!==true)return;const M=L[0],f=M&&F.phase(M),o=M&&C.one(M,M.me);if(!f||!o||!free())return;const t=C.today(),k=M.id+"|"+M.me+"|"+(f==="e"?"e":t),won=o.dp[t]!=null&&o.dp[t]>=100;
 if(ls("tz_rcf")!==k&&ls("tz_rcf")!=="-"){if(story()){ls("tz_rcf",k);if(won)ls("tz_rcfw",k)}return}
 if(f!=="e"&&won&&ls("tz_rcfw")!==k&&ls("tz_rcfw")!=="-"){ls("tz_rcfw",k);F.openStory(F.winSlide(M,o),{card:()=>finPost("c",M.me)})}}
function hits(){const M=curM();if(!M||!M.on)return;const n=F.newHits(M).filter(c=>c!==M.me);if(n.length&&!document.hidden&&(isBr()||(X.active&&X.active())))F.hitBar(n.map(c=>C.one(M,c).n))}
function finPost(k,c){const M=curM();if(!X||!M)return;const H=F.honor(M),D={k,nm:M.nm,to:M.to,fr:M.fr,f:F.phase(M),days:M.days,A:H.A,x:c?H.of(c):null,rk:c?(C.raceRank(M).find(z=>z.c===c)||{}).k:null,last:M.last};if(k==="h"&&!H.A.length||k==="c"&&!(D.x&&D.x.win)){X.toast("لا توجد نجوم لعرضها بعد","er");return}
 pWin(k==="h"?"بوستر أبطال الفعالية":k==="z"?"بوستر آخر يوم":"بطاقة إنجاز الفرع",()=>finBlob(D),finName(D))}
async function poster(k,d){if(!X)return;const M=L.find(m=>m.id===SEL),I=M&&C.posterInfo(M,d);
 if(!I||(k==="d"?!I.day.length:!I.lead.length)){X.toast("لا توجد نتائج لهذا اليوم بعد","er");return}
 pWin(k==="d"?"بوستر بطل اليوم":"بوستر المتصدّر",()=>posterBlob(I,k),posterName(I,k))}
async function pWin(tt,make,nm){
 pClose();const m=document.createElement("div");m.id="rcpm";m.className="on rce";m.setAttribute("data-noico","");
 m.innerHTML=`<div class="rcpm-b" role="dialog" aria-modal="true" aria-label="البوستر"><div class="rcpm-h"><b>${tt}</b><button type="button" class="rcpm-x" data-rcp="x" aria-label="إغلاق">✕</button></div><div class="rcpm-i"><span class="rce-mut">جارٍ تجهيز الصورة…</span></div><p class="rcpm-n">النسب فقط بلا مبالغ، ومناسبة لجروب واتساب.</p><div class="rcpm-a"><button type="button" class="rce-btn rce-pri" data-rcp="dl" disabled>⬇ تنزيل الصورة</button><button type="button" class="rce-btn" data-rcp="sh" disabled hidden>📤 مشاركة</button></div></div>`;
 document.body.appendChild(m);let blob=null;const esc=e=>{if(e.key==="Escape"&&g("rcpm")===m){e.preventDefault();pClose()}if(!g("rcpm"))document.removeEventListener("keydown",esc)};document.addEventListener("keydown",esc);
 m.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-rcp]");if(e.target===m||(b&&b.getAttribute("data-rcp")==="x")){pClose();return}if(!b||!blob)return;const a=b.getAttribute("data-rcp");
  if(a==="dl"){const l=document.createElement("a");l.href=PURL;l.download=nm;document.body.appendChild(l);l.click();l.remove();X&&X.toast("✅ نُزّلت الصورة","ok");return}
  if(a==="sh"){try{await navigator.share({files:[new File([blob],nm,{type:"image/png"})]})}catch(x){}}});
 try{blob=await make()}catch(e){blob=null}
 if(!g("rcpm")||g("rcpm")!==m)return;if(!blob){m.querySelector(".rcpm-i").innerHTML='<span class="rce-mut">تعذّر تجهيز الصورة</span>';return}
 PURL=URL.createObjectURL(blob);m.querySelector(".rcpm-i").innerHTML=`<img src="${PURL}" alt="البوستر">`;m.querySelector('[data-rcp="dl"]').disabled=false;
 let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[new File([blob],"x.png",{type:"image/png"})]}))}catch(e){}
 if(can){const sb=m.querySelector('[data-rcp="sh"]');sb.hidden=false;sb.disabled=false}}
function onChange(e){
 const t=e.target;if(!t||!t.getAttribute||!X)return;const a=t.getAttribute("data-rce");
 if(a==="file"){const f=t.files&&t.files[0];t.value="";importFile(f);return}
 if(a==="sel"){SEL=t.value;DAY="";paint();return}
 if(a==="day"){DAY=t.value;paint();return}
 if(a==="srt"){SRT=t.value;paint();return}
}
/* ---- التصميم (ألوان لوحة تاسومة فقط) ---- */
function css(){if(g("rce-css"))return;const s=document.createElement("style");s.id="rce-css";s.textContent=CSS;document.head.appendChild(s)}
const CSS=`
.rcl{margin-bottom:14px}.rcl-hd{display:flex;align-items:center;gap:12px;margin-bottom:6px}.rcl-hd b{font-size:18px}.rcl-hd small{display:block;color:var(--mut);font-size:13px;font-weight:700}.rcl-ic{font-size:30px;line-height:1}.rcl-cd{margin:4px 0 10px;font-weight:700}.rcl-me{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:6px 0}.rcl-of{font-size:16px;font-style:normal;color:var(--mut)}.rcl-pk{display:flex;align-items:center;gap:10px;font-weight:700}.rcl-mini{margin-bottom:8px}.rcl-k4{margin:10px 0}.rcl-tip{margin:0 0 6px}.rcl-q{border:0;background:var(--mv);color:var(--plum);border-radius:9px;min-width:44px;padding:5px 10px;font:inherit;font-weight:900;cursor:pointer;text-decoration:underline;text-underline-offset:3px}.rcl-q:hover{background:var(--plum4)}.rcl-ivb{max-width:620px}.rcl-ivs{overflow:auto;flex:1;min-height:0}.rcl-ivs .rce-tb th,.rcl-ivs .rce-tb td{white-space:nowrap;padding:7px 8px}.rcl-ivs .rcl-ir td{white-space:normal;text-align:start}.rcl-rt td{color:var(--bad)}.rcl-its{display:grid;gap:6px;margin-bottom:6px}.rcl-pz{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.rcl-pz .rce-ch{white-space:normal;line-height:1.7}.rcl-wins{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0}
.rce{--ink:#2a1d2c;--plum:#5f3a59;--plum2:#8a5a83;--plum3:#b48aab;--plum4:#cfb1c8;--mv:#f2e5ee;--dk:#3d2b40;--dk2:#261c28;--dk3:#382d3b;
 --card:#fffaf3;--soft:#f6eee3;--line2:#ebe0d1;--mut:#74687a;--mut2:#a498a7;--ok:#6f7d45;--ok2:#a4b46e;--ok3:#d3dcae;--okbg:#e9ecd9;--okd:#3f4a22;--bad:#c4362b;--bad2:#ec8070;--badbg:#fdecea;
 --gold:#d99a1c;--gold2:#f6c770;--goldbg:#fff1d6;--gold3:#b8720f;--golddk:#3a2a08;--teal3:#8bd3e0;--wt:#fffaf3;color:var(--ink)}
[data-theme=dark] .rce{--ink:#f2e9dd;--card:#2a1d2c;--soft:#382d3b;--line2:#3d2b40;--mut:#a498a7;--mv:#3d2b40;--okbg:#3f4a22;--goldbg:#3a2a08;--badbg:#3d2b40}
.rce *{box-sizing:border-box}
.rce .rce-n{font-variant-numeric:tabular-nums}
.rce-wrap{max-width:1280px;margin:0 auto}
.rce-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px}.rce-top h2{margin:0;font-size:20px;font-weight:900}
.rce-sp{flex:1}
.rce-pbs{display:inline-flex;gap:6px;flex-wrap:wrap}.rce-pb{background:linear-gradient(135deg,#f6c770,#d99a1c);color:#3a2a08;border-color:#d99a1c}
#rcpm{position:fixed;inset:0;z-index:9000;background:rgba(20,16,21,.72);display:flex;align-items:center;justify-content:center;padding:16px}
.rcpm-b{background:var(--card);color:var(--ink);border-radius:20px;max-width:440px;width:100%;max-height:96vh;display:flex;flex-direction:column;gap:10px;padding:14px;box-shadow:0 20px 60px rgba(20,16,21,.5)}
.rcpm-h{display:flex;align-items:center;gap:8px}.rcpm-h b{flex:1;font-size:16px}.rcpm-x{border:0;background:var(--line);color:var(--ink);width:34px;height:34px;border-radius:10px;font:inherit;font-size:16px;cursor:pointer}
.rcpm-i{flex:1;min-height:200px;display:flex;align-items:center;justify-content:center;overflow:auto}.rcpm-i img{width:100%;height:auto;max-height:70vh;object-fit:contain;border-radius:12px;display:block}
.rcpm-n{margin:0;font-size:12px;color:var(--mut);text-align:center}.rcpm-a{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.rce-btn{border:1px solid var(--line2);background:var(--card);color:var(--ink);border-radius:12px;padding:6px 14px;font:inherit;font-weight:800;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.rce-btn.rce-pri{background:var(--plum);color:var(--wt);border-color:var(--plum)}.rce-btn.rce-del{color:var(--bad)}.rce-btn[disabled]{opacity:.55;cursor:wait}
.rce select,.rce input[type=text],.rce input[type=month]{font:inherit;border:1px solid var(--line2);background:var(--card);color:var(--ink);border-radius:10px;padding:4px 10px}
.rce-note{background:var(--goldbg);color:var(--gold3);border-radius:12px;padding:6px 14px;font-size:12.5px;font-weight:700;margin-bottom:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.rce-note b{color:var(--ink)}.rce-note.rce-off1{background:var(--mv);color:var(--plum)}
.rce-mut{color:var(--mut);font-size:13px;font-weight:700}.rce-err{color:var(--bad);font-weight:800;font-size:13px}
.rce-empty{text-align:center;padding:28px 18px}.rce-empty b{display:block;font-size:16px;margin-bottom:4px}.rce-empty p{margin:0;color:var(--mut)}
.rce-set{margin-bottom:14px}.rce-srow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0}.rce-srow label{display:inline-flex;gap:8px;align-items:center;font-weight:800;font-size:13px}
.rce-prev{border-top:1px dashed var(--line2);margin-top:10px;padding-top:10px}.rce-prev p{margin:6px 0;font-size:13px}
.rce-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.rce-chips span{background:var(--soft);border-radius:999px;padding:1px 10px;font-size:12px;font-weight:700}.rce-chips span.rce-cx{background:var(--mv);color:var(--plum)}
.rce-hero{position:relative;overflow:hidden;border-radius:28px;padding:22px 30px 22px 74px;color:var(--mv);
 background:radial-gradient(900px 380px at 88% -30%,#5f3a59 0%,transparent 62%),radial-gradient(700px 300px at 10% 130%,#3f4a22 0%,transparent 60%),linear-gradient(135deg,#261c28 0%,#3d2b40 100%);
 display:grid;grid-template-columns:1.15fr auto 1fr;gap:26px;align-items:center;box-shadow:0 18px 40px -22px rgba(29,23,32,.7)}
.rce-hero>div{position:relative;z-index:1}
.rce-flag{position:absolute;inset:0 auto 0 0;width:44px;background:repeating-conic-gradient(#fffaf3 0 25%,#261c28 0 50%) 0 0/22px 22px;opacity:.13;-webkit-mask:linear-gradient(90deg,#000 40%,transparent);mask:linear-gradient(90deg,#000 40%,transparent)}
.rce-glow{position:absolute;width:420px;height:420px;border-radius:50%;left:38%;top:-260px;background:radial-gradient(circle,rgba(246,199,112,.22),transparent 65%);pointer-events:none}
.rce-kick{display:inline-flex;align-items:center;gap:6px;background:rgba(246,199,112,.14);color:#f6c770;border:1px solid rgba(246,199,112,.35);border-radius:999px;padding:2px 12px;font-size:12.5px;font-weight:800}
.rce-live{width:8px;height:8px;border-radius:50%;background:#a4b46e;animation:rce-pulse 1.8s infinite}
@keyframes rce-pulse{0%{box-shadow:0 0 0 0 rgba(164,180,110,.65)}70%{box-shadow:0 0 0 9px rgba(164,180,110,0)}100%{box-shadow:0 0 0 0 rgba(164,180,110,0)}}
.rce-title{margin:8px 0 2px;font-size:40px;line-height:1.15;font-weight:900;background:linear-gradient(180deg,#fff1d6 0%,#f6c770 45%,#d99a1c 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.rce-sub{color:#cfb1c8;font-weight:700;font-size:14px;margin-top:4px}.rce-sub b{color:#fffaf3}
.rce-dots{display:flex;gap:4px;margin:14px 0 12px;flex-wrap:wrap}
.rce-dots i{width:14px;height:6px;border-radius:4px;background:#382d3b}.rce-dots i.rce-dp{background:#8a5a83}.rce-dots i.rce-ds{background:#f6c770}.rce-dots i.rce-dt{background:#fffaf3;box-shadow:0 0 10px rgba(255,250,243,.6)}
.rce-cd{display:flex;gap:8px;align-items:center;margin-top:8px}.rce-cd>span{font-size:12.5px;color:#cfb1c8;font-weight:700;margin-inline-end:4px}
.rce-cd b{display:grid;place-items:center;min-width:52px;padding:4px 8px;border-radius:12px;background:rgba(255,250,243,.07);border:1px solid rgba(255,250,243,.12);font-size:22px;font-weight:900;color:#fffaf3;line-height:1.2}
.rce-cd b small{display:block;font-size:10.5px;font-weight:700;color:#b48aab}
.rce-ring{position:relative;width:236px;height:236px;justify-self:center}
.rce-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.rce-tr{stroke:#382d3b}.rce-pg{animation:rce-grow 1.3s cubic-bezier(.2,.8,.2,1)}
@keyframes rce-grow{from{stroke-dashoffset:var(--c)}}
.rce-in{position:absolute;inset:0;display:grid;place-content:center;text-align:center}
.rce-pc{font-size:52px;font-weight:900;color:#fffaf3;line-height:1}.rce-pc small{font-size:24px;color:#f6c770}
.rce-lb{font-size:12.5px;color:#cfb1c8;font-weight:700;margin-top:6px}
.rce-am{font-size:17px;font-weight:900;color:#fffaf3}.rce-am em{font-style:normal;color:#b48aab;font-weight:700;font-size:12.5px}
.rce-left{margin-top:10px;text-align:center}
.rce-pill{display:inline-flex;gap:6px;align-items:center;background:#fffaf3;color:#2a1d2c;border-radius:999px;padding:6px 16px;font-weight:800;font-size:14px;box-shadow:0 6px 18px -8px rgba(0,0,0,.6)}
.rce-pill b{color:#c4362b}.rce-pill.rce-won{background:linear-gradient(90deg,#f6c770,#d99a1c);color:#3a2a08}
.rce-rank{justify-self:end;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.rce-medal{position:relative;width:132px;height:132px;border-radius:50%;display:grid;place-content:center;background:radial-gradient(circle at 35% 30%,#fff1d6 0%,#f6c770 30%,#d99a1c 70%,#b8720f 100%);color:#3a2a08;box-shadow:0 0 0 6px rgba(246,199,112,.16),0 0 40px rgba(246,199,112,.35)}
.rce-medal:before{content:"";position:absolute;inset:8px;border-radius:50%;border:2px dashed rgba(58,42,8,.25)}
.rce-medal.rce-m2{background:radial-gradient(circle at 35% 30%,#f2e5ee 0%,#cfb1c8 35%,#8a5a83 100%);color:#2a1d2c;box-shadow:0 0 0 6px rgba(207,177,200,.16),0 0 40px rgba(207,177,200,.3)}
.rce-medal.rce-m3{background:radial-gradient(circle at 35% 30%,#fff1d6 0%,#f6c770 25%,#b8720f 100%)}
.rce-medal.rce-mx{background:radial-gradient(circle at 35% 30%,#8a5a83 0%,#5f3a59 60%,#3d2b40 100%);color:#fffaf3;box-shadow:0 0 0 6px rgba(138,90,131,.22),0 0 34px rgba(138,90,131,.35)}
.rce-medal.rce-mx:before{border-color:rgba(255,250,243,.22)}
.rce-medal b{font-size:58px;font-weight:900;line-height:.9}.rce-medal small{font-size:12px;font-weight:800}
.rce-mv{display:inline-flex;gap:4px;align-items:center;border-radius:999px;padding:2px 12px;font-weight:800;font-size:13px;background:rgba(164,180,110,.18);color:#d3dcae}
.rce-mv.rce-dn{background:rgba(236,128,112,.16);color:#ec8070}
.rce-mo{font-size:12.5px;color:#cfb1c8;font-weight:700;max-width:220px}.rce-mo b{color:#fffaf3}
.rce-row{display:grid;gap:14px;margin-top:14px}.rce-r3{grid-template-columns:1.5fr 1fr 1fr}.rce-r2{grid-template-columns:1.55fr 1fr}.rce-col{display:flex;flex-direction:column;gap:14px}
.rce-c{background:var(--card);border:1px solid var(--line2);border-radius:20px;padding:16px 18px;position:relative;overflow:hidden}
.rce-c h3{margin:0 0 10px;font-size:15px;font-weight:900;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rce-c h3 small{font-size:12px;color:var(--mut);font-weight:700}
.rce-big{font-size:30px;font-weight:900;line-height:1.1}.rce-big small{font-size:13px;color:var(--mut);font-weight:700}
.rce-bar{position:relative;height:16px;border-radius:999px;background:var(--soft);margin:14px 0 8px}
.rce-bar>i{position:absolute;inset:0 0 0 auto;border-radius:999px;background:linear-gradient(270deg,#8a5a83,#d99a1c)}
.rce-bar>u{position:absolute;top:-7px;bottom:-7px;width:3px;border-radius:3px;background:var(--ink)}
.rce-meta{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mut);font-weight:700;gap:10px;flex-wrap:wrap}.rce-meta b{color:var(--ink)}
.rce-hint{margin-top:10px;background:var(--mv);color:var(--plum);border-radius:12px;padding:7px 12px;font-weight:800;font-size:13px}
.rce-fire{display:flex;align-items:center;gap:14px}
.rce-fl{font-size:44px;line-height:1;filter:drop-shadow(0 6px 10px rgba(217,154,28,.45));animation:rce-flick 1.6s ease-in-out infinite}
@keyframes rce-flick{0%,100%{transform:scale(1) rotate(-2deg)}50%{transform:scale(1.08) rotate(2deg)}}
.rce-stars{display:flex;gap:3px;font-size:22px;margin-top:6px;flex-wrap:wrap}.rce-stars i{font-style:normal;filter:grayscale(1);opacity:.25}.rce-stars i.rce-on{filter:none;opacity:1}
.rce-cal{display:grid;grid-template-columns:repeat(var(--n,19),minmax(0,1fr));gap:6px}
.rce-day{border-radius:14px;padding:8px 4px 7px;text-align:center;background:var(--soft);border:1px solid var(--line2);position:relative;min-width:0}
.rce-dw1{font-size:11px;color:var(--mut);font-weight:700;white-space:nowrap}.rce-dd{font-size:20px;font-weight:900;line-height:1.1}.rce-dt1{font-size:10.5px;color:var(--mut);font-weight:700;white-space:nowrap}.rce-ds1{font-size:17px;line-height:1.2;height:22px}
.rce-day.rce-dw{background:linear-gradient(180deg,#e9ecd9,#d3dcae);border-color:#a4b46e;color:#3f4a22}
.rce-day.rce-dm{background:#fdecea;border-color:#f8d9d5;color:#c4362b}
.rce-day.rce-dw .rce-dw1,.rce-day.rce-dw .rce-dt1,.rce-day.rce-dm .rce-dw1,.rce-day.rce-dm .rce-dt1{color:#74687a}
.rce-day.rce-now{background:#261c28;border-color:#261c28;color:#fffaf3;box-shadow:0 10px 22px -10px rgba(38,28,40,.8);transform:translateY(-4px)}
.rce-day.rce-now .rce-dw1,.rce-day.rce-now .rce-dt1{color:#b48aab}
.rce-mini2{height:5px;border-radius:4px;background:#382d3b;margin:4px 6px 0;overflow:hidden}.rce-mini2 i{display:block;height:100%;margin-inline-start:auto;background:#f6c770;border-radius:4px}
.rce-pkl{position:absolute;top:-8px;left:50%;transform:translateX(-50%);background:#d99a1c;color:#fffaf3;font-size:10px;font-weight:800;border-radius:999px;padding:0 7px;line-height:16px}
.rce-legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--mut);font-weight:700;margin-top:10px}
.rce-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-inline-end:5px;vertical-align:-1px}
.rce-tabs{display:inline-flex;background:var(--soft);border-radius:999px;padding:3px;flex-wrap:wrap}
.rce-tabs button{border:0;background:transparent;border-radius:999px;padding:3px 14px;font:inherit;font-weight:800;font-size:12.5px;color:var(--mut);cursor:pointer}
.rce-tabs button.rce-on{background:#3d2b40;color:#fffaf3}
.rce-pod{display:grid;grid-template-columns:1fr 1.15fr 1fr;align-items:end;gap:10px;margin:6px 0 14px}
.rce-pd{text-align:center;min-width:0}.rce-pn{font-weight:900;font-size:14px;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rce-pp{font-weight:900;font-size:13px;color:var(--mut)}
.rce-st{margin-top:6px;border-radius:14px 14px 6px 6px;display:grid;place-items:center;font-size:30px;font-weight:900;color:#fffaf3}
.rce-g1 .rce-st{height:110px;background:linear-gradient(180deg,#f6c770,#d99a1c);color:#3a2a08}.rce-g2 .rce-st{height:84px;background:linear-gradient(180deg,#cfb1c8,#8a5a83)}.rce-g3 .rce-st{height:66px;background:linear-gradient(180deg,#f6c770,#b8720f)}
.rce-md{font-size:34px;line-height:1}
.rce-lanes{display:flex;flex-direction:column;gap:3px}
.rce-ln{display:grid;grid-template-columns:26px minmax(0,108px) minmax(0,1fr) 58px;gap:8px;align-items:center;padding:4px 8px;border-radius:10px;font-size:13px}
.rce-k{font-weight:900;color:var(--mut);text-align:center}.rce-nm{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rce-p{font-weight:900;text-align:left}
.rce-tk{position:relative;height:10px;border-radius:999px;background:var(--soft);display:block}
.rce-tk>i{position:absolute;inset:0 0 0 auto;border-radius:999px;animation:rce-wid 1.3s cubic-bezier(.2,.8,.2,1)}
@keyframes rce-wid{from{width:0}}
.rce-tk>u{position:absolute;top:-4px;bottom:-4px;width:2px;background:repeating-linear-gradient(180deg,#2a1d2c 0 3px,transparent 3px 5px);opacity:.55}
.rce-tk.rce-hi>i{background:linear-gradient(270deg,#a4b46e,#6f7d45)}.rce-tk.rce-md>i{background:linear-gradient(270deg,#f6c770,#d99a1c)}.rce-tk.rce-lo>i{background:linear-gradient(270deg,#cfb1c8,#8a5a83)}
.rce-ln.rce-me{background:var(--mv);outline:2px solid #8a5a83}
.rce-you{font-style:normal;margin-inline-start:6px;background:#5f3a59;color:#fffaf3;border-radius:999px;font-size:10.5px;padding:0 7px}
.rce-bd{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.rce-b{border-radius:16px;padding:12px 8px;text-align:center;background:var(--soft);border:1px solid var(--line2)}
.rce-bi{font-size:30px;line-height:1.1}.rce-bt{font-weight:900;font-size:12.5px;margin-top:4px}.rce-bs{font-size:11px;color:var(--mut);font-weight:700}
.rce-b.rce-on{background:linear-gradient(180deg,#fff1d6,#fffaf3);border-color:#f6c770;color:#2a1d2c}.rce-b.rce-off .rce-bi{filter:grayscale(1);opacity:.35}.rce-b.rce-off .rce-bt{color:var(--mut2)}
.rce-nb{display:flex;flex-direction:column;gap:8px}
.rce-nb>div{display:flex;align-items:center;gap:10px;border-radius:14px;padding:9px 12px;background:var(--soft);font-weight:700;font-size:13px}
.rce-nb .rce-up{border-inline-start:4px solid #6f7d45}.rce-nb .rce-dn{border-inline-start:4px solid #ec8070}.rce-ic{font-size:20px}
.rce-win{position:absolute;z-index:0;inset:0;pointer-events:none;overflow:hidden}
.rce-win i{position:absolute;top:-20px;width:9px;height:15px;border-radius:2px;animation:rce-fall linear infinite;opacity:.95}
@keyframes rce-fall{0%{transform:translateY(-30px) rotate(0)}100%{transform:translateY(330px) rotate(540deg)}}
.rce-banner{display:flex;align-items:center;gap:14px;justify-content:center;margin-bottom:14px;padding:12px 18px;border-radius:20px;background:linear-gradient(90deg,#d99a1c,#f6c770,#d99a1c);color:#3a2a08;font-weight:900;font-size:20px;box-shadow:0 14px 30px -16px rgba(184,114,15,.8);text-align:center}
.rce-be{font-size:32px}.rce-banner small{display:block;font-size:13px;font-weight:800;opacity:.8}
.rce-hero.rce-adm{grid-template-columns:1.1fr auto 1.05fr}
.rce-ons{display:flex;flex-direction:column;gap:10px}
.rce-on1{border-radius:22px;padding:16px 18px;background:linear-gradient(135deg,#12383f,#0f5357);color:#fffaf3;border:1px solid rgba(139,211,224,.25)}
.rce-on1 h4{margin:0;font-size:15px;font-weight:900;display:flex;gap:8px;align-items:center}
.rce-on1 h4 em{font-style:normal;font-size:11px;font-weight:800;background:rgba(139,211,224,.18);color:#8bd3e0;border-radius:999px;padding:0 9px}
.rce-orow{display:flex;gap:14px;align-items:center;margin-top:10px}.rce-oc{flex:1;min-width:0}
.rce-mr{width:96px;height:96px;flex:none;position:relative}.rce-mr svg{width:100%;height:100%;transform:rotate(-90deg)}
.rce-mr b{position:absolute;inset:0;display:grid;place-content:center;font-size:22px;font-weight:900}
.rce-ov{font-size:20px;font-weight:900}.rce-ov small{font-size:12px;color:#8bd3e0;font-weight:700}
.rce-ob{height:8px;border-radius:999px;background:rgba(255,250,243,.12);margin-top:8px;position:relative}.rce-ob i{position:absolute;inset:0 0 0 auto;border-radius:999px;background:linear-gradient(270deg,#8bd3e0,#4cc0d1)}
.rce-om{font-size:12px;color:#8bd3e0;font-weight:700;margin-top:4px}
.rce-k4{grid-template-columns:repeat(4,minmax(0,1fr))}
.rce-kp{display:flex;align-items:center;gap:12px}
.rce-ki{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:24px;flex:none}
.rce-kg{background:#e9ecd9}.rce-ky{background:#fff1d6}.rce-kp2{background:#f2e5ee}.rce-kb{background:#e3f0fb}
.rce-kv{font-size:26px;font-weight:900;line-height:1.1}.rce-kl{font-size:12.5px;color:var(--mut);font-weight:700}
.rce-dl{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;font-weight:800}
.rce-tbw{overflow-x:auto}
.rce-tb{width:100%;border-collapse:separate;border-spacing:0 4px;font-size:13px}
.rce-tb th{font-size:12px;color:var(--mut);font-weight:800;text-align:right;padding:2px 10px;white-space:nowrap}
.rce-tb td{background:var(--soft);padding:7px 10px;white-space:nowrap}
.rce-tb tr td:first-child{border-radius:0 12px 12px 0;font-weight:900;color:var(--mut);text-align:center;width:36px}
.rce-tb tr td:last-child{border-radius:12px 0 0 12px}
.rce-tb tr.rce-tr1 td{background:var(--goldbg)}.rce-tb tr.rce-tr1 td:first-child{color:var(--gold3)}
.rce-tn{font-weight:900}.rce-tk2{width:22%;min-width:90px}
.rce-ch{display:inline-block;border-radius:999px;padding:0 9px;font-weight:900;font-size:12px}
.rce-ch.rce-hi{background:#e9ecd9;color:#6f7d45}.rce-ch.rce-md{background:#fff1d6;color:#b8720f}.rce-ch.rce-lo{background:#f2e5ee;color:#5f3a59}
.rce-mvs{font-weight:900;font-size:12px}.rce-mvs.rce-u{color:#6f7d45}.rce-mvs.rce-d{color:#c4362b}.rce-mvs.rce-z{color:var(--mut2)}
#brce{margin:12px 0}
#brcem{margin:10px 0}
.rce-mini{width:100%;display:flex;align-items:center;gap:12px;border:0;border-radius:18px;padding:10px 16px;cursor:pointer;font:inherit;text-align:start;color:#fffaf3;
 background:radial-gradient(500px 160px at 90% -40%,#5f3a59 0%,transparent 60%),linear-gradient(135deg,#261c28,#3d2b40);box-shadow:0 10px 24px -16px rgba(29,23,32,.8)}
.rce-mf{font-size:26px}.rce-mt{flex:1;min-width:0;display:flex;flex-direction:column}.rce-mt b{font-size:16px;font-weight:900;color:#f6c770}.rce-mt small{font-size:12.5px;color:#cfb1c8;font-weight:700}.rce-mt small b{font-size:13px;color:#fffaf3}
.rce-mk{background:rgba(255,250,243,.08);border-radius:999px;padding:2px 12px;font-size:12.5px;font-weight:800;color:#cfb1c8;white-space:nowrap}.rce-mk b{color:#fffaf3}
.rce-go{font-weight:900;font-size:13px;color:#f6c770;white-space:nowrap}
@media (max-width:900px){.rce-hero,.rce-hero.rce-adm{grid-template-columns:1fr 1fr}.rce-hero>div:first-of-type{grid-column:1/-1}}
@media (max-width:760px){
 .rce-hero,.rce-hero.rce-adm{grid-template-columns:1fr;padding:18px 16px 20px;gap:14px;border-radius:24px;text-align:center}
 .rce-flag{width:100%;height:26px;inset:0 0 auto 0;-webkit-mask:linear-gradient(180deg,#000,transparent);mask:linear-gradient(180deg,#000,transparent)}
 .rce-title{font-size:32px}.rce-dots,.rce-cd{justify-content:center}.rce-cd{flex-wrap:wrap}.rce-cd>span{width:100%;text-align:center;margin:0}
 .rce-ring{width:210px;height:210px}.rce-rank{justify-self:center;flex-direction:row;flex-wrap:wrap;justify-content:center;gap:14px}
 .rce-medal{width:92px;height:92px}.rce-medal b{font-size:40px}
 .rce-r3,.rce-r2,.rce-k4{grid-template-columns:1fr}
 .rce-cal{grid-template-columns:repeat(var(--n,19),58px);overflow-x:auto;padding:8px 2px 4px}
 .rce-ln{grid-template-columns:24px 92px minmax(0,1fr) 52px}
 .rce-banner{font-size:16px}.rce-mk{display:none}.rce-go{font-size:12px}
}
@media (prefers-reduced-motion:reduce){.rce *{transition:none!important;animation:none!important}}
html.lite .rce *{animation:none!important}
`;
