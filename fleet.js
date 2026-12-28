// لوحة المستودع: السيارات والسائقين والرحلات والبنزين
import {makeFb,emailOf,collection,doc,getDoc,setDoc,updateDoc,deleteDoc,onSnapshot,query,where,writeBatch,getDocs,createUserWithEmailAndPassword,signInWithEmailAndPassword,updatePassword,signOut,PUSH_URL,adminSetPw,tmpPw} from "./fb.js";
import {E,N,fmt,today,stmtHtml,printStmt,ensurePrintCss} from "./cust.js";
import {notify,beep,pushOn} from "./notify.js";
import {ledger,ledgerOn} from "./ad-extra.js";
import {zoomOpen} from "./zoom.js";
import {imp} from "./lazy.js";
import {leaflet,baseMap,pin,okPt,MAP_CSS,roadRoute,glide,prepPath,pointAt,pathFrom,glideAlong,setHd,driveTo,bearing} from "./map.js";
const g=id=>document.getElementById(id);
const toEn=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g,".").replace(/[٬,]/g,"");
const dk=t=>new Date(N(t)).toLocaleDateString("en-CA"),hm=t=>new Date(N(t)).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
const dur=ms=>{const m=Math.max(0,Math.round(N(ms)/60000)),h=Math.floor(m/60);return h?`${h}س ${m%60}د`:`${m}د`};
const ago=t=>{const m=Math.round((Date.now()-N(t))/60000);return m<1?"الآن":m<60?`منذ ${m} د`:`منذ ${Math.round(m/60)} س`};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const genPw=()=>{const a="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";return [...crypto.getRandomValues(new Uint32Array(10))].map(x=>a[x%a.length]).join("")};
let X=null,CARS=[],DRV=[],TR=[],FU=[],PW={},GEOD=null,geoReady=false,un=[],pT=null,pF=null,mode="",fday="",fmon="",ctxEd=null;
// الرحلات والبنزين: TRL/FUL = اللي بيتسمع لايف (الشهر ده واللي قبله)، OLDT/OLDF = شهور أقدم اتحمّلت لما حد طلبها،
// TR/FU = الاتنين مع بعض (اللي كل الشاشات بتستخدمه)
let TRL=[],FUL=[],OLDT=new Map(),OLDF=new Map(),LOADED=new Set(),DDR=null;
let OIL=[],pO=null;// 🛢 (v232) بلاغات تغيير الزيت من السائقين (بانتظار المراجعة)
function oilHtml(){
 if(!OIL.length)return "";
 const rows=OIL.slice().sort((a,b)=>N(a.ts)-N(b.ts)).map(o=>{const c=CARS.find(x=>x.id===o.car),cur=c?N(c.oilLast):0;
  return `<tr><td class="l" style="direction:rtl">${E(o.carn||o.car)}${c?"":`<small style="display:block;color:#c4362b">السيارة محذوفة</small>`}</td><td>${E(o.drvn||o.drv)}</td><td><b>${fmt(N(o.odo))}</b>${cur?`<small class="off" style="display:block">المسجّل الآن ${fmt(cur)}</small>`:""}</td><td>${E(o.dt||"")}</td><td>${o.cost!=null?fmt(N(o.cost)):"—"}</td><td class="l" style="direction:rtl;max-width:220px"><span data-notr>${E(o.note||"")}</span></td>
  <td>${o.img?`<button class="bt s" data-fl="oilv" data-id="${E(o.id)}" type="button">📎 الصورة</button>`:"—"}</td>
  <td style="white-space:nowrap">${X.admin&&!X.view?`<button class="bt s g" data-fl="oilok" data-id="${E(o.id)}" type="button">✅ سجّله على السيارة</button> <button class="bt s r" data-fl="oilno" data-id="${E(o.id)}" type="button">❌ رفض</button>`:`<span class="off">بانتظار المدير</span>`}</td></tr>`}).join("");
 return `<div class="fl2" style="margin-top:22px"><h3 class="sub" style="margin:0">🛢 تغيير الزيت: بلاغات السائقين (${OIL.length})</h3></div>
 <p class="off" style="margin:4px 0 8px">راجع رقم العداد مع الصورة، ثم «سجّله على السيارة» فيُحدَّث عداد آخر تغيير زيت ويختفي تنبيه التأخير.</p>
 <div class="pan"><div class="tw"><table><thead><tr><th>السيارة</th><th>السائق</th><th>العداد وقت التغيير</th><th>التاريخ</th><th>المبلغ</th><th>ملاحظة</th><th>الصورة</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}
// 🛢 (v233) سجل تغيير الزيت: على السيارة نفسها cars/{id}.oh = [{odo, dt, at, s:"d"|"m", d? السائق, by? من سجّل, c? المبلغ, oid? رقم البلاغ}]
// (قبل v233 كان بيتحفظ آخر رقم بس، فالسجل يبدأ من أول تسجيل بعد التحديث)
const OH_MAX=80;
const ohOf=c=>(Array.isArray(c&&c.oh)?c.oh:[]).filter(x=>x&&N(x.odo)>0).slice().sort((a,b)=>N(a.odo)-N(b.odo)||String(a.dt||"").localeCompare(String(b.dt||"")));
const ohAdd=(c,e)=>ohOf(c).concat([e]).sort((a,b)=>N(a.odo)-N(b.odo)).slice(-OH_MAX);
function ohStat(c){
 const L=ohOf(c),ev=N(c.oilEvery||5000),y=today().slice(0,4),m=today().slice(0,7);
 const rows=L.map((x,i)=>{const gap=i?N(x.odo)-N(L[i-1].odo):null,days=i&&x.dt&&L[i-1].dt?Math.round((new Date(x.dt)-new Date(L[i-1].dt))/864e5):null;return {...x,gap,days,late:gap!=null&&gap>ev?gap-ev:0}});
 const gp=rows.filter(r=>r.gap!=null&&r.gap>0),inY=x=>String(x.dt||"").slice(0,4)===y;
 return {rows,ev,n:L.length,ny:L.filter(inY).length,nm:L.filter(x=>String(x.dt||"").slice(0,7)===m).length,last:L[L.length-1]||null,
  avg:gp.length?Math.round(gp.reduce((s,r)=>s+r.gap,0)/gp.length):null,avgD:gp.filter(r=>r.days>0).length?Math.round(gp.filter(r=>r.days>0).reduce((s,r)=>s+r.days,0)/gp.filter(r=>r.days>0).length):null,
  late:gp.filter(r=>r.late>0).length,maxLate:gp.reduce((s,r)=>Math.max(s,r.late),0),cy:L.filter(inY).reduce((s,x)=>s+N(x.c),0),ct:L.reduce((s,x)=>s+N(x.c),0)};
}
function oilLogHtml(){
 if(!CARS.length)return "";
 const S=CARS.map(c=>({c,s:ohStat(c)})),any=S.some(x=>x.s.n),y=today().slice(0,4);
 const tot=S.reduce((a,x)=>({ny:a.ny+x.s.ny,cy:a.cy+x.s.cy,late:a.late+x.s.late}),{ny:0,cy:0,late:0});
 return `<div class="fl2" style="margin-top:22px"><h3 class="sub" style="margin:0">🛢 سجل تغيير الزيت</h3>${any?`<button class="bt s" data-fl="ohx" type="button" style="margin-inline-start:auto">⬇️ إكسل</button>`:""}</div>
 <p class="off" style="margin:4px 0 8px">${any?`في ${y}: ${tot.ny} تغيير زيت · ${fmt(tot.cy)} ريال${tot.late?` · <b style="color:#c4362b">${tot.late} مرة تأخر عن موعده</b>`:""}. `:""}يبدأ السجل من 24 نوفمبر 2026 (قبله كان يُحفظ آخر رقم فقط). كل تغيير يُسجَّل من بلاغ السائق أو من «تعديل» السيارة.</p>
 <div class="pan"><div class="tw"><table><thead><tr><th>السيارة</th><th>مرات التغيير ${y}</th><th>آخر تغيير</th><th>متوسط المسافة بين تغييرين</th><th>تأخر عن موعده</th><th>تكلفة ${y}</th><th></th></tr></thead><tbody>${S.map(({c,s})=>`<tr><td class="l" style="direction:rtl">${E(c.name)}<small class="off" style="display:block;direction:ltr">${E(c.plate||"")}</small></td>
  <td><b>${s.ny}</b>${s.nm?`<small class="off" style="display:block">${s.nm} هذا الشهر</small>`:""}</td>
  <td>${s.last?`${E(s.last.dt||"")}<small class="off" style="display:block">عند ${fmt(N(s.last.odo))} كم</small>`:'<span class="off">لا يوجد بعد</span>'}</td>
  <td>${s.avg!=null?`${fmt(s.avg)} كم${s.avgD!=null?`<small class="off" style="display:block">~${s.avgD} يوم</small>`:""}`:"—"}<small class="off" style="display:block">المفروض كل ${fmt(s.ev)}</small></td>
  <td>${s.late?`<b style="color:#c4362b">${s.late} مرة</b><small class="off" style="display:block">أكثرها ${fmt(s.maxLate)} كم</small>`:s.n>1?'<span style="color:var(--olive,#6f7d45)">في موعده</span>':"—"}</td>
  <td>${s.cy?fmt(s.cy):"—"}</td><td>${s.n?`<button class="bt s" data-fl="ohv" data-id="${E(c.id)}" type="button">السجل (${s.n})</button>`:""}</td></tr>`).join("")}</tbody></table></div></div>`;
}
function oilLogM(id){
 const c=CARS.find(x=>x.id===id);if(!c)return;const s=ohStat(c);
 openM(`<h3>🛢 سجل تغيير الزيت — ${E(c.name)}</h3><p class="off" style="margin:0 0 8px">المفروض كل ${fmt(s.ev)} كم · ${s.n} تغيير مسجّل · التكلفة ${fmt(s.ct)} ريال${s.avg!=null?` · المتوسط ${fmt(s.avg)} كم بين تغييرين`:""}</p>
 <div class="tw" style="max-height:60vh;overflow:auto"><table><thead><tr><th>#</th><th>التاريخ</th><th>العداد</th><th>المسافة من التغيير السابق</th><th>المبلغ</th><th>من غيّره</th><th>سجّله</th><th>الفاتورة</th></tr></thead><tbody>${s.rows.slice().reverse().map((r,i)=>`<tr><td>${s.n-i}</td><td>${E(r.dt||"")}</td><td><b>${fmt(N(r.odo))}</b></td>
  <td>${r.gap==null?'<span class="off">أول تسجيل</span>':`${fmt(r.gap)} كم${r.days!=null?` · ${r.days} يوم`:""}${r.late?`<small style="display:block;color:#c4362b;font-weight:700">متأخر ${fmt(r.late)} كم</small>`:""}`}</td>
  <td>${r.c!=null?fmt(N(r.c)):"—"}</td><td>${r.s==="d"?E(r.d||"السائق"):'<span class="off">—</span>'}</td><td>${E(r.by||"")}<small class="off" style="display:block">${r.s==="d"?"من بلاغ السائق":"من تعديل السيارة"}</small></td><td>${r.oid&&r.im!==0?`<button class="bt s" data-fl="oilv" data-id="${E(r.oid)}" type="button">📎 الفاتورة</button>`:"—"}</td></tr>`).join("")}</tbody></table></div>
 <div class="fl2" style="margin-top:12px"><button class="bt" data-fl="ohx" data-id="${E(c.id)}" type="button">⬇️ إكسل</button><button class="bt" data-fl="cancel" type="button">إغلاق</button></div>`);
}
function oilCsv(id){
 const q=v=>{let t=String(v==null?"":v);if(/^[=+\-@]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};
 const L=[["السيارة","اللوحة","التاريخ","العداد","المسافة من التغيير السابق","الأيام","متأخر (كم)","المبلغ","من غيّره","سجّله","المصدر"]];
 CARS.filter(c=>!id||c.id===id).forEach(c=>ohStat(c).rows.forEach(r=>L.push([c.name,c.plate||"",r.dt||"",N(r.odo),r.gap==null?"":r.gap,r.days==null?"":r.days,r.late||"",r.c!=null?N(r.c):"",r.s==="d"?r.d||"":"",r.by||"",r.s==="d"?"بلاغ السائق":"تعديل السيارة"])));
 if(L.length<2){X.toast("لا يوجد تغيير زيت مسجّل بعد","er");return}
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["﻿"+L.map(r=>r.map(q).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));a.download="tasooma-oil-"+today()+".csv";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
// ddir/{drv1} = {n}: السائقين المفعّلين بس. بنكتب اللي اتغيّر بس (مش مع كل تحديث)
function syncDdir(){
 if(!X||!X.admin||!DDR||!DRV.length)return;
 const want={};DRV.forEach(d=>{if(d.enabled&&/^drv\d{1,2}$/.test(d.id))want[d.id]=String(d.name||d.id).slice(0,60)});
 Object.entries(want).forEach(([id,n])=>{if(!DDR[id]||DDR[id].n!==n){DDR[id]={n};setDoc(doc(X.db,"ddir",id),{n}).catch(()=>{})}});
 Object.keys(DDR).forEach(id=>{if(!want[id]){delete DDR[id];deleteDoc(doc(X.db,"ddir",id)).catch(()=>{})}});
}
const liveSince=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth()-1,1).getTime()};
const monthStart=m=>{const [y,mo]=String(m).split("-").map(Number);return new Date(y,mo-1,1).getTime()};
function mergeOld(){const ids=new Set(TRL.map(t=>t.id)),fid=new Set(FUL.map(f=>f.id));TR=[...[...OLDT.values()].filter(t=>!ids.has(t.id)),...TRL];FU=[...[...OLDF.values()].filter(f=>!fid.has(f.id)),...FUL]}
// أقدم شهر لا يزال ماتحمّلش (للاختيار "أيام أقدم")، إلى سنتين ورا
function oldMonth(){let s=liveSince();LOADED.forEach(m=>{s=Math.min(s,monthStart(m))});const d=new Date(s),p=new Date(d.getFullYear(),d.getMonth()-1,1);return Date.now()-p.getTime()<730*864e5?p.toLocaleDateString("en-CA").slice(0,7):""}
async function loadMonth(m){
 if(!m||!/^\d{4}-\d{2}$/.test(m)||LOADED.has(m)||monthStart(m)>=liveSince())return;
 const a=monthStart(m),[y,mo]=m.split("-").map(Number),b=new Date(y,mo,1).getTime();
 X.toast("⏳ جارٍ تحميل "+m+"...");
 try{
  const [ts,fs]=await Promise.all([getDocs(query(collection(X.db,"trips"),where("start",">=",a),where("start","<",b))),getDocs(query(collection(X.db,"fuel"),where("ts",">=",a),where("ts","<",b)))]);
  ts.docs.forEach(d=>OLDT.set(d.id,{id:d.id,...d.data()}));fs.docs.forEach(d=>OLDF.set(d.id,{id:d.id,...d.data()}));LOADED.add(m);mergeOld();
 }catch(e){X.toast("تعذر تحميل "+m+". تأكد من الإنترنت وحاول مجدداً")}
}
let BK=new Set(),bkD="",bkC="";// الطلبات المحدَّد عليها للتعيين الجماعي، والسائق والسيارة المختارين
// رقم الجوال: 05xxxxxxxx أو 5xxxxxxxx ← 9665xxxxxxxx (لواتساب)
const waNum=p=>{let d=toEn(p).replace(/\D/g,"");if(d.startsWith("00"))d=d.slice(2);if(/^05\d{8}$/.test(d))d="966"+d.slice(1);else if(/^5\d{8}$/.test(d))d="966"+d;return d};
const telBtn=d=>d&&d.phone?`<a class="bt s" href="tel:${E(toEn(d.phone).replace(/[^\d+]/g,""))}">📞 اتصال</a>`:"";
const isImg=s=>typeof s==="string"&&/^data:image\/(png|jpe?g|webp);base64,/.test(s);
const CSS=`
.rt-box{border:1.5px solid #cfb1c8;background:color-mix(in srgb,#b48aab 9%,var(--card,#fff));border-radius:14px;padding:12px 14px;margin:0 0 14px}
.rt-hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 8px}.rt-hd>b{font-size:15.5px}.rt-hd .bt{margin-inline-start:auto}
.rt-th{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--mut);margin:0}.rt-th input{width:64px!important;min-width:0!important;padding:4px 6px!important;height:auto!important;margin:0!important;text-align:center}
.rt-i{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:9px 0;border-top:1px dashed #e3c8dd}
.rt-a{flex:1 1 260px;min-width:0;display:flex;flex-direction:column;gap:2px}.rt-a b{font-size:14.5px}.rt-a small{color:var(--mut);font-size:12.5px;line-height:1.7}
.rt-a em{font-style:normal;font-size:11.5px;font-weight:700;padding:1px 8px;border-radius:99px;background:#fff1d6;color:#8a5a00;margin-inline-start:4px}.rt-a em.ok{background:#e9ecd9;color:#3f4a22}
.rt-d{display:flex;align-items:center;gap:6px;font-weight:700;white-space:nowrap}.rt-d small{font-weight:500;color:var(--mut)}.rt-d b{background:#f6eee3;color:#5f3a59;border-radius:99px;padding:2px 9px;font-size:13px}
.rt-n{margin:8px 0 0;font-size:12px}
[data-theme=dark] .rt-box{background:color-mix(in srgb,#b48aab 12%,var(--card,#2a1d2c));border-color:#5f3a59}[data-theme=dark] .rt-d b{background:#3d2b40;color:#f2e5ee}
@media(max-width:560px){.rt-i .bt{width:100%}.rt-hd .bt{margin-inline-start:0}}
.asgt td.ag-pc small{display:none}
/* 📦 (v259) تعيين التوصيلات على الكمبيوتر: أسماء خلايا خاصة (ag-) لأن .br و.sc كانت بتاخد ستايل من أماكن تانية (خط تحت الفرع، وحد سميك فوق السيارة) */
.asgt td{vertical-align:middle}.asgt td.ag-br{font-weight:800;min-width:190px;line-height:1.5}.asgt td.ag-br>span{display:block}.asgt td.ag-br b{font-weight:800}
.asgt td.ag-br .ag-tr{font-size:12px;font-weight:700;color:#1c4f86;margin-bottom:2px}.asgt td.ag-br .ag-tr em{font-style:normal;margin-inline-start:6px;padding:1px 8px;border-radius:99px;background:#fff1d6;color:#8a5a00}.asgt td.ag-br .ag-tr em.ok{background:#e9ecd9;color:#3f4a22}
.asgt td.ag-br>span:not(.ag-tr){font-size:14px}.asgt td.ag-no{white-space:nowrap;color:var(--mut);font-size:13px}.asgt td.ag-pc{white-space:nowrap;font-weight:800}
.asgt td.ag-sd select,.asgt td.ag-sc select{width:100%;min-width:130px}.asgt td.ag-as .pill{white-space:nowrap;display:inline-block}.asgt td.ag-bt2{white-space:nowrap}
[data-theme=dark] .asgt td.ag-br .ag-tr{color:#9cc7f0}[data-theme=dark] .asgt td.ag-br .ag-tr em{background:#3a2a08;color:#f6c770}[data-theme=dark] .asgt td.ag-br .ag-tr em.ok{background:#262a1b;color:#b9c68a}
@media(max-width:1100px){/* (v259) الكروت لحد 1100 (اللابتوب الصغير والتابلت: الجدول كان بيحتاج تمرير جانبي ويقص «إلغاء») · 📦 (v235) تعيين التوصيلات على الموبايل: كل طلب كارت (كان الجدول بيتزنق والأعمدة بتتقطع من الشمال) */
.tw:has(>.asgt){overflow:visible}
.asgt{min-width:0!important;width:100%;display:block}.asgt thead{display:none}.asgt tbody{display:block}
.asgt tr{display:grid;grid-template-columns:30px minmax(0,1fr) minmax(0,1fr);grid-template-areas:"ck br br" "ck no pc" ". as as" ". sd sc" ". bt bt";gap:8px 10px;align-items:center;padding:12px;margin:0 0 10px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.asgt td{display:block;padding:0!important;border:0!important;white-space:normal!important;text-align:start!important;min-width:0}
.asgt td.ag-ck{grid-area:ck;align-self:start}.asgt td.ag-br{grid-area:br;font-weight:800;font-size:15px;line-height:1.55;overflow-wrap:anywhere}
.asgt td.ag-no{grid-area:no;color:var(--mut);font-size:13px}.asgt td.ag-pc{grid-area:pc;font-weight:800;text-align:end!important;white-space:nowrap!important}.asgt td.ag-pc small{display:inline;font-weight:500;color:var(--mut)}
.asgt td.ag-as{grid-area:as}.asgt td.ag-as:has(>.off){display:none}.asgt td.ag-sd{grid-area:sd}.asgt td.ag-sc{grid-area:sc}.asgt td.ag-sd select,.asgt td.ag-sc select{width:100%;min-width:0;margin:0}
.asgt td.ag-bt2{grid-area:bt;display:flex;gap:8px}.asgt td.ag-bt2 .bt{flex:1;min-height:42px}
.asgt tbody{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:10px}.asgt tbody tr{margin:0!important}.asgt tbody tr:has(td[colspan]){grid-column:1/-1}
.asgt td[colspan]{grid-column:1/-1}.asgt td.ag-no{white-space:nowrap!important;font-size:12px}
}
.fm{display:none;position:fixed;inset:0;z-index:76;background:rgba(0,0,0,.55);overflow:auto;padding:18px}.fm.on{display:block}
.fk{max-width:560px;margin:4vh auto;background:var(--card);border-radius:18px;padding:20px 22px}.fk h3{margin:0 0 4px}.fk label{display:block;color:var(--mut);font-size:13px;margin:12px 0 4px}.fk input,.fk select{width:100%}.fk .bt{width:auto}
.al{background:#f8d9d5;color:#8a2218;border-radius:12px;padding:10px 14px;margin-bottom:8px;font-size:15px}.al.w{background:#f2e5ee;color:#5f3a59}
.tr{background:var(--card);border-radius:16px;padding:14px 18px;margin-bottom:12px;box-shadow:0 1px 2px rgba(0,0,0,.06);border-inline-start:6px solid #3d7cc9}
.tr h4{margin:0 0 4px;font-size:17px}.tr .st1 .st-x{font:inherit;font-size:12px;line-height:1;border:0;border-radius:50%;width:22px;height:22px;margin-inline-start:4px;padding:0;cursor:pointer;background:rgba(196,54,43,.12);color:#c4362b;vertical-align:middle}.st1 .st-x:hover{background:#c4362b;color:#fff}
.st1{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.tr .st1 span{background:var(--soft);border-radius:10px;padding:4px 10px;font-size:14px}.tr .st1 span.ok{background:#e9ecd9;color:#3f4a22}
.pill{border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;background:#e9ecd9;color:#3f4a22}.pill.off2{background:#f8d9d5;color:#8a2218}.pill.go{background:#f2e5ee;color:#1c4f86}
.fl2{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}.sub{margin:22px 0 8px;font-size:18px}
:where([data-theme=dark]) .al{background:#40191a;color:#f1a5a0}:where([data-theme=dark]) .al.w{background:#3d2b40;color:#e3c8dd}:where([data-theme=dark]) .pill{background:#262a1b;color:#b9c68a}:where([data-theme=dark]) .pill.go{background:#14304d;color:#9cc7f0}
@media print{.fm{display:none!important}}
:root{--flx-ok:#6f7d45;--flx-oks:#e9ecd9;--flx-am:#b8720f;--flx-ams:#fff1d6;--flx-rd:#c4362b;--flx-rds:#fdecea;--flx-tl:#1d8a99;--flx-tls:#d9ecf0}
[data-theme=dark]{--flx-ok:#a4b46e;--flx-oks:#262a1b;--flx-am:#f6c770;--flx-ams:#3a2a08;--flx-rd:#ec8070;--flx-rds:#40191a;--flx-tl:#4cc0d1;--flx-tls:#12383f}
.flx-tabs{display:flex;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:4px;margin:0 0 16px;overflow-x:auto}
.flx-tabs button{flex:1;border:0;background:none;color:var(--mut);font:inherit;font-weight:700;padding:9px 14px;border-radius:10px;cursor:pointer;white-space:nowrap}
.flx-tabs button.on{background:var(--acc);color:var(--card)}
.flx-tabs i{font-style:normal;background:var(--flx-rd);color:var(--card);border-radius:99px;font-size:11px;padding:1px 7px;margin-inline-start:6px}
.flx-tabs .on i{background:var(--card);color:var(--acc)}
.flx-cars{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:14px}
.flx-car{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;min-width:0}
.flx-side .flx-car+.flx-car{margin-top:14px}
.flx-hd{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap}.flx-hd h4{margin:0;font-size:17px}.flx-hd small{color:var(--mut);display:block;font-size:13px}.flx-hd .flx-sp{margin-inline-start:auto}
.flx-chip{display:inline-flex;align-items:center;gap:6px;border-radius:99px;padding:2px 11px;font-size:12px;font-weight:700;white-space:nowrap;background:var(--field);color:var(--mut)}
.flx-chip:before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor}
.flx-chip.tl{background:var(--flx-tls);color:var(--flx-tl)}.flx-chip.am{background:var(--flx-ams);color:var(--flx-am)}
.flx-odo{font-size:28px;font-weight:800;line-height:1.2;margin:10px 0 2px}.flx-odo small{font-size:13px;color:var(--mut);font-weight:600}
.flx-bar{height:9px;border-radius:99px;background:var(--field);overflow:hidden;margin:10px 0 4px}.flx-bar b{display:block;height:100%;border-radius:99px;background:currentColor}
.flx-ok{color:var(--flx-ok)}.flx-am{color:var(--flx-am)}.flx-rd{color:var(--flx-rd)}
.flx-st{font-size:13px;font-weight:700;margin:0 0 8px}
.flx-kv{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:6px 0;border-top:1px dashed var(--line)}.flx-kv>span:first-child{color:var(--mut)}
.flx-ft{display:flex;gap:8px;margin-top:12px}.flx-ft .bt{flex:1}
.flx-back{display:inline-block;color:var(--acc);font-weight:700;text-decoration:none;font-size:14px;margin:0 0 6px}
.flx-nums{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:12px 0 16px}
.flx-num{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.flx-num b{display:block;font-size:22px;font-weight:800;line-height:1.3}.flx-num span{color:var(--mut);font-size:12.5px}
.flx-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,360px);gap:16px;align-items:start}
.flx-sub{display:flex;gap:18px;border-bottom:1px solid var(--line);margin:0 0 12px;overflow-x:auto;overflow-y:hidden}
.flx-sub button{border:0;background:none;font:inherit;font-weight:700;color:var(--mut);padding:8px 2px;border-bottom:3px solid transparent;cursor:pointer;white-space:nowrap}
.flx-sub button.on{color:var(--acc);border-color:var(--acc)}
.flx-ban{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border-radius:12px;padding:11px 14px;margin:0 0 12px;background:var(--flx-ams);color:var(--flx-am);font-size:14px}
.flx-ban>div{flex:1 1 260px}.flx-ban .bt{color:var(--ink)}.flx-ban .bt.p{color:var(--bg)}
.flx-note{font-size:12.5px;color:var(--mut);margin:8px 0 0}
.flx-car th{border-bottom-width:1px;border-bottom-color:var(--line)}.flx-car td{font-size:14px}.flx-car tr:last-child td{border-bottom:0}
.flx-day{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,440px);gap:16px;align-items:start;margin:0 0 14px}
.flx-day.flx-one,.flx-day.flx-big{grid-template-columns:minmax(0,1fr)}
.flx-dl>.flx-car+.flx-car,#flx-asg{margin-top:14px}
.flx-dmap{position:sticky;top:78px;min-width:0}.flx-dmap .tz-map{margin:0;border:1px solid var(--line);box-shadow:none}
.flx-big .flx-dmap{order:-1;position:static}
.flx-ct{align-items:center;margin:0 0 6px}.flx-ct h4{font-size:16.5px}
.flx-need{display:flex;align-items:center;gap:12px;padding:11px 0;border-top:1px solid var(--line)}.flx-ct+.flx-need{border-top:0}
.flx-need>div{flex:1 1 220px;min-width:0}.flx-need b{display:block;font-size:14.5px;line-height:1.5}.flx-need small{display:block;color:var(--mut);font-size:12.5px;line-height:1.5}
.flx-need .bt{flex:none;white-space:nowrap;text-decoration:none}
.flx-nd{width:10px;height:10px;border-radius:50%;flex:none;background:var(--flx-tl)}.flx-nd.r{background:var(--flx-rd)}.flx-nd.a{background:var(--flx-am)}
.flx-nd0{margin:6px 0 0}#flsig:not(:empty)+.flx-nd0{display:none}
.flx-trip{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--soft)}.flx-trip+.flx-trip{margin-top:10px}
.flx-av{width:38px;height:38px;border-radius:50%;background:var(--field);color:var(--acc);display:grid;place-items:center;font-weight:800;flex:none}
.flx-stps{display:flex;overflow-x:auto;overflow-y:hidden;margin:14px 0 2px;padding-bottom:4px}
.flx-stp{flex:1 0 112px;min-width:0;text-align:center;position:relative;padding:22px 5px 0}
.flx-stp:before{content:"";position:absolute;top:6px;left:0;right:0;height:3px;background:var(--line)}
.flx-stp:first-child:before{right:50%}.flx-stp:last-child:before{left:50%}
[dir=ltr] .flx-stp:first-child:before{right:0;left:50%}[dir=ltr] .flx-stp:last-child:before{left:0;right:50%}[dir=ltr] .flx-stp:first-child:last-child:before{left:50%;right:50%}
.flx-stp>i{position:absolute;top:0;left:50%;margin-left:-8px;width:16px;height:16px;border-radius:50%;border:3px solid var(--line);background:var(--card);box-sizing:border-box}
.flx-stp.d:before{background:var(--flx-ok)}.flx-stp.d>i{border-color:var(--flx-ok);background:var(--flx-ok)}.flx-stp.n>i{border-color:var(--flx-tl)}
.flx-stp b{display:block;font-size:13px;line-height:1.4}.flx-stp.n b{color:var(--flx-tl)}.flx-stp small{display:block;color:var(--mut);font-size:12px;line-height:1.45}
.flx-stp .pill{font-size:11px;white-space:normal;margin-top:2px}
.flx-stp .st-x{font:inherit;font-size:11px;line-height:1;border:0;border-radius:50%;width:20px;height:20px;margin-inline-start:4px;padding:0;cursor:pointer;background:var(--flx-rds);color:var(--flx-rd);vertical-align:middle}
.flx-tsum{font-size:13.5px;margin-top:8px}
@media(min-width:1101px){.flx-day:not(.flx-big) .flx-dmap .tz-mapc{height:min(56vh,520px)}}
@media(max-width:1100px){.flx-day{grid-template-columns:minmax(0,1fr)}.flx-dmap{position:static}}
@media(max-width:600px){.flx-need{flex-wrap:wrap}.flx-need .bt{margin-inline-start:22px}}
.flx-dr{cursor:pointer}.flx-dr:hover td{background:var(--soft)}.flx-dr.on td{background:var(--field)}
.flx-dn{display:flex;align-items:center;gap:9px}.flx-dn .flx-av{width:32px;height:32px;font-size:14px}
.flx-qs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 14px}
.flx-q{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;text-align:start;font:inherit;color:inherit;cursor:pointer;min-width:0}
.flx-q b{display:block;font-size:14.5px}.flx-q span{display:block;color:var(--mut);font-size:12.5px;margin-top:2px}
.flx-q:hover{border-color:var(--acc)}.flx-q.on{border-color:var(--acc);background:var(--field);box-shadow:inset 0 0 0 1px var(--acc)}
.flx-flt{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px}.flx-flt select,.flx-flt input{width:auto;margin:0;padding:6px 10px;font-size:13px}
.flx-pc{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:5px 13px;font:inherit;font-size:13px;font-weight:700;color:var(--mut);cursor:pointer;white-space:nowrap}
.flx-pc.on{background:var(--acc);color:var(--card);border-color:var(--acc)}
.flx-fd{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px;color:var(--mut)}
.flx-say{font-size:15px;margin:0 0 10px;line-height:1.9}.flx-say b{font-weight:800}
@media(max-width:900px){.flx-qs{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.flx-q span{display:none}.flx-q{padding:10px 12px}.flx-q b{font-size:13.5px}}
@media(max-width:900px){.flx-g2{grid-template-columns:minmax(0,1fr)}.flx-nums{grid-template-columns:repeat(2,minmax(0,1fr))}.flx-tabs button{flex:none}.flx-hm{display:none}}
`;
export const cars=()=>CARS;
export const drivers=()=>DRV;// 🧭 (v223) للمشاوير (errand.js)
// ---------- حسابات ----------
const odoOf=c=>{let m=0;TR.filter(t=>t.car===c).forEach(t=>{m=Math.max(m,N(t.odo0),N(t.odo1))});FU.filter(f=>f.car===c).forEach(f=>{m=Math.max(m,N(f.odo))});return m};
const monthOf=t=>dk(t).slice(0,7);
function econ(c){
 const fl=FU.filter(f=>f.car===c).sort((a,b)=>N(a.odo)-N(b.odo));let last=null,acc=0,km=0,lit=0;
 fl.forEach(f=>{if(last!==null)acc+=N(f.liters);if(f.full){if(last!==null&&N(f.odo)>last){km+=N(f.odo)-last;lit+=acc}last=N(f.odo);acc=0}});
 return lit>0?km/lit:null;
}
function carStat(c){
 const m=dk(Date.now()).slice(0,7),tr=TR.filter(t=>t.car===c.id&&t.st==="done"&&monthOf(t.start)===m);
 const km=tr.reduce((a,t)=>a+Math.max(0,N(t.odo1)-N(t.odo0)),0);
 const fu=FU.filter(f=>f.car===c.id&&String(f.dt).slice(0,7)===m),fl=fu.reduce((a,f)=>a+N(f.liters),0),fc=fu.reduce((a,f)=>a+N(f.cost),0);
 const oth=ledger().filter(e=>e.type==="exp"&&e.car===c.id&&String(e.dt).slice(0,7)===m&&e.cat!=="بنزين"&&e.cat!=="محروقات").reduce((a,e)=>a+N(e.amt),0);
 return {km,fl,fc,oth,kmpl:econ(c.id),cpk:km>0?(fc+oth)/km:null,odo:odoOf(c.id),trips:tr.length};
}
// الوقت بين كل مكانين حسب "من فين لفين" (WH = المستودع): المستودع←الملقا غير غرناطة←الملقا
const bc=b=>String(b||"").split("-")[0];
function pairs(list=TR){const m={};list.filter(t=>t.st==="done").forEach(t=>{let p=N(t.start),prev="WH";(Array.isArray(t.stops)?t.stops:[]).filter(s=>s&&s.arr).sort((a,b)=>N(a.arr)-N(b.arr)).forEach(s=>{const l=N(s.arr)-p,c=bc(s.brn);if(l>0&&l<12*36e5)(m[prev+">"+c]=m[prev+">"+c]||[]).push(l);p=N(s.arr);prev=c})});
 const o={};Object.entries(m).forEach(([k,v])=>o[k]=Math.max(1,Math.round(v.reduce((a,b)=>a+b,0)/v.length/6e4)));return o}
// المسافة بخط مستقيم × 1.3 (تقريب للطريق الفعلي)
const kmBetween=(a,b)=>{if(!a||!b||!Number.isFinite(+a.lat)||!Number.isFinite(+b.lat))return null;const R=6371,t=x=>x*Math.PI/180,dl=t(b.lat-a.lat),dn=t(b.lng-a.lng),h=Math.sin(dl/2)**2+Math.cos(t(a.lat))*Math.cos(t(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))*1.3};
const geoPt=c=>c==="WH"||c==="001"?/* 🏭 (v248) تحويل إلى المستودع */(GEOD&&GEOD.wh)||null:(GEOD&&GEOD.br&&GEOD.br[c])||(X&&X.place?X.place(c):null)||null;// (v223) مكان المشوار: المتعلَّم من الرحلات، وإلا المحفوظ يدوياً
// 📍 (12 نوفمبر 2026) تسليم من مكان بعيد عن الفرع: لما السواق يدوس "سلّمت" المنصة بتسجّل مكانه (s.lat/s.lng).
// لو أبعد من FAR_KM عن مكان الفرع المعروف (geo/main)، بنعلّم التسليم ده (ممكن تسليم وهمي، أو الـ GPS كان ضعيف).
// مكان الفرع هنا = الوسيط (median) لأماكن **باقي** التسليمات لنفس الفرع (من غير التسليم اللي بنفحصه)، مش متوسط geo/main:
// المتوسط بيتشد ناحية التسليم البعيد نفسه فيخبّيه. ومحتاج على الأقل 3 تسليمات تانية علشان يبقى موثوق، وإلا مابنحكمش.
const FAR_KM=0.4;let FARC=null;
const brPts=()=>{if(FARC&&FARC.tr===TR)return FARC.m;const m={};
 TR.forEach(t=>(Array.isArray(t.stops)?t.stops:[]).forEach(x=>{if(x&&N(x.arr)&&Number.isFinite(+x.lat)&&Number.isFinite(+x.lng)&&(+x.lat||+x.lng))(m[bc(x.brn)]=m[bc(x.brn)]||[]).push({t:t.id,r:x.rid,lat:+x.lat,lng:+x.lng})}));
 FARC={tr:TR,m};return m};
const med=a=>{const b=a.slice().sort((x,y)=>x-y),h=b.length>>1;return b.length%2?b[h]:(b[h-1]+b[h])/2};
function farOf(s,tid){
 if(!s||!N(s.arr))return null;
 const o=(brPts()[bc(s.brn)]||[]).filter(x=>!(x.r===s.rid&&(!tid||x.t===tid)));if(o.length<3)return null;
 if(!Number.isFinite(+s.lat)||!Number.isFinite(+s.lng)||(!+s.lat&&!+s.lng))return {none:true};
 const p={lat:med(o.map(x=>x.lat)),lng:med(o.map(x=>x.lng))},k=km2r(p,{lat:+s.lat,lng:+s.lng});return k>FAR_KM?{km:k}:null;
}
const farTxt=k=>k<1?Math.round(k*1000)+" متر":(Math.round(k*10)/10)+" كم";
const farTag=(s,tid)=>{const x=farOf(s,tid);return !x?"":x.none?' <span class="pill" style="background:#f6eee3;color:#74687a" title="لم يسجّل جوال السائق موقع التسليم">📍 بدون موقع</span>':` <span class="pill" style="background:#fdecea;color:#c4362b" title="موقع التسليم بعيد عن موقع الفرع المعروف">⚠️ سُلِّم على بعد ${farTxt(x.km)} من الفرع</span>`};
// الوقت المتوقع لرحلة قصيرة: من رحلات قبل كده لنفس المشوار، ولو أول مرة نقدّره من المسافة (35 كم/س + 5 دقائق تسليم)
function legMs(prev,code,pp){if(pp[prev+">"+code])return pp[prev+">"+code]*6e4;const k=kmBetween(geoPt(prev),geoPt(code));if(k!==null)return (k/35*60+5)*6e4;const a=geoPt(code);return a&&a.avg?a.avg*6e4:null}
// المكان اللي السائق أنهى فيه الرحلة: تطبيق السائق يسجّل loc بنفس وقت الإنهاء (end) بالظبط.
// (لو المستودع اللي قفلها، أو الجوال لم يتم يدّي الموقع، يبقى لا يوجد نقطة نهاية ونقف عند آخر فرع)
const endPt=t=>t.st==="done"&&t.loc&&Number.isFinite(+t.loc.lat)&&N(t.loc.ts)===N(t.end)?{lat:+t.loc.lat,lng:+t.loc.lng}:null;
// مكان كل توصيلة: مكان التسليم الفعلي، وإلا موقع الفرع. التحويل: الفرع اللي استلم منه الأول
const stopPts=s=>[s.fr?(Number.isFinite(+s.plat)?{lat:+s.plat,lng:+s.plng}:geoPt(s.fr)):null,Number.isFinite(+s.lat)?{lat:+s.lat,lng:+s.lng}:geoPt(bc(s.brn))];
// ---------- كيلومترات كل رحلة قصيرة من العداد ----------
// السائق بيكتب العداد عند كل تسليم (stops[].odo). leg[rid] = من القراءة اللي قبلها (البداية أو التسليم اللي قبله بالترتيب) إلى التسليم ده،
// back = من آخر تسليم إلى الإنهاء (الرجوع). لو تسليم مافيهوش عداد (رحلات قديمة) السلسلة بتقف عنده، علشان مانحسبش مشوارين كأنهم واحد.
function odoLegs(t){
 const leg={},from={};let po=N(t.odo0)>0?N(t.odo0):null,pc="WH";
 (Array.isArray(t.stops)?t.stops:[]).filter(s=>s&&s.arr).sort((a,b)=>N(a.arr)-N(b.arr)).forEach(s=>{const o=N(s.odo);if(o>0&&po!==null&&o>=po){leg[s.rid]=o-po;from[s.rid]=pc}po=o>0?o:null;pc=bc(s.brn)});
 // (المستودع قفلها من غير عداد = نفس آخر قراءة، فالرجوع مش معروف)
 const back=t.st==="done"&&po!==null&&N(t.odo1)>=po&&Object.keys(leg).length&&!(t.forced&&N(t.odo1)===po)?N(t.odo1)-po:null;
 return {leg,from,back};
}
// متوسط كيلومترات كل رحلة قصيرة "من فين لفين" (بالعداد بس) من الرحلات اللي خلصت: {"WH>003":{km,n}}
function odoPairs(){const m={};TR.filter(t=>t.st==="done").forEach(t=>{const {leg,from}=odoLegs(t);(t.stops||[]).forEach(s=>{if(leg[s.rid]!==undefined){const k=from[s.rid]+">"+bc(s.brn);(m[k]=m[k]||[]).push(leg[s.rid])}})});
 const o={};Object.entries(m).forEach(([k,v])=>o[k]={km:v.reduce((a,b)=>a+b,0)/v.length,n:v.length});return o}
// الرحلة ليها خريطة؟ (فيه نقطة واحدة على الأقل: بداية / تسليم / مكانه حالياً / نهاية)
const hasMap=t=>[t.loc0,t.loc,endPt(t),...(Array.isArray(t.stops)?t.stops:[]).flatMap(stopPts)].some(okPt);
// اسم الفرع من الكود (من الطلبات والرحلات اللي عندنا)
/* 🚚 (v296، طلب محمد: «التحويلات مجمّعة على مشوار السواق») تحويلات بين الفروع لم تُعيَّن، تقع على طريق سائق عنده توصيلات اليوم.
   طريق السائق = الفروع في طلباته المعيَّنة المفتوحة + محطات رحلته الجارية التي لم تُسلَّم. تكلفة نقطة: 5 دقائق لو هو رايحها أصلاً،
   3 لو الفرع المستلم فرع شحن والسائق رايح لنفس شركة الشحن، وإلا 5 + ذهاب وعودة لأقرب نقطة في طريقه (المسافة ×1.3 بسرعة 35 كم/س).
   يُقترح التحويل للسائق الأقل زيادة لو الزيادة ≤ الحد (الافتراضي 15 دقيقة، على الجهاز fl_rt). المكان الغير معروف لا يُقترح (إلا لو هو في الطريق أصلاً). */
let RTH=null;
const rtMax=()=>{if(RTH===null){let v=15;try{v=N(localStorage.getItem("fl_rt"))||15}catch(e){}RTH=Math.max(5,Math.min(60,v))}return RTH};
function rtSugg(openR){
 const R=X.R(),act=TR.filter(t=>t.st==="active"),SHc=(X.ship&&X.ship())||{},routes=new Map(),ok=d=>DRV.some(x=>x.id===d&&x.enabled);
 const get=d=>{let e=routes.get(d);if(!e){e={drv:d,codes:new Set(),cos:new Set(),car:null};routes.set(d,e)}return e};
 for(const r of openR){const a=r.asg;if(!a||!a.drv||String(a.drv).charAt(0)==="x"||!ok(a.drv))continue;const e=get(a.drv);e.codes.add(String(r.br));if(r.tr&&r.tr.fr)e.codes.add(String(r.tr.fr));if(!r.tr&&SHc[r.br])e.cos.add(SHc[r.br]);if(!e.car&&a.car)e.car={car:a.car,carn:a.carn||""}}
 for(const t of act){if(!t.drv||String(t.drv).charAt(0)==="x"||!ok(t.drv))continue;const st=(Array.isArray(t.stops)?t.stops:[]).filter(s=>s&&!s.arr);if(!st.length)continue;const e=get(t.drv);e.trip=1;
  st.forEach(s=>{e.codes.add(bc(s.brn));if(s.fr)e.codes.add(String(s.fr));const rq=R.find(x=>x.id===s.rid);if(rq&&!rq.tr&&SHc[rq.br])e.cos.add(SHc[rq.br])});if(!e.car&&t.car)e.car={car:t.car,carn:t.carn||""}}
 const drive=(a,b)=>{const k=kmBetween(geoPt(a),geoPt(b));return k===null?null:k*1.3/35*60};
 const cost=(e,p,dst)=>{if(e.codes.has(p))return {m:5,w:"in"};if(dst&&SHc[p]&&e.cos.has(SHc[p]))return {m:3,w:"co",co:SHc[p]};let best=null,near="";for(const x of ["WH"].concat([...e.codes])){const d=drive(x,p);if(d!==null&&(best===null||d<best)){best=d;near=x}}return best===null?null:{m:5+2*best,w:"near",near}};
 const out=[],lim=rtMax();
 for(const r of openR){if(!r.tr||!r.tr.fr||(r.asg&&r.asg.drv))continue;const f=String(r.tr.fr),b=String(r.br);let best=null;
  routes.forEach(e=>{if(!e.car)return;const cf=cost(e,f,false),cb=cost(e,b,true);if(!cf||!cb)return;const m=Math.round(cf.m+cb.m);if(m<=lim&&(!best||m<best.m))best={r,e,m,cf,cb}});
  if(best)out.push(best)}
 return out.sort((a,b)=>a.m-b.m);
}
function routeHtml(openR){
 if(X.view)return "";const un=openR.filter(r=>r.tr&&r.tr.fr&&!(r.asg&&r.asg.drv));if(!un.length)return "";
 const S=rtSugg(openR),nm=brNames(),dn=d=>{const x=DRV.find(v=>v.id===d);return x?x.name:d},lb=c=>c==="WH"?"المستودع":(nm[c]||c);
 const bd=x=>'<bdi dir="ltr">'+E(x)+"</bdi>",why=s=>{const a=[],f=bd(s.r.tr.frn||lb(String(s.r.tr.fr))),t=bd(s.r.brn||lb(String(s.r.br)));
  a.push(s.cf.w==="in"?"يمرّ على "+f+" أصلاً":f+" قريب من "+bd(lb(s.cf.near)));
  a.push(s.cb.w==="in"?"رايح "+t+" أصلاً":s.cb.w==="co"?"يسلّمه لشركة "+E(s.cb.co)+" مع طلباتها":t+" قريب من "+bd(lb(s.cb.near)));return a.join(" · ")};
 const thr=`<label class="rt-th">على الطريق = لا يزيد الرحلة أكثر من <input type="number" id="flrt" min="5" max="60" step="5" value="${rtMax()}" inputmode="numeric"> دقيقة</label>`;
 if(!S.length)return `<div class="rt-box"><div class="rt-hd"><b>🚚 تحويلات على طريق السواقين</b>${thr}</div><p class="off" style="margin:0">لا يوجد تحويل مفتوح على طريق سائق الآن. عيّن طلبات المستودع للسواقين أولاً، وستظهر هنا التحويلات القريبة من طريق كل سائق.</p></div>`;
 return `<div class="rt-box"><div class="rt-hd"><b>🚚 تحويلات على طريق السواقين (${S.length})</b>${thr}${S.length>1?`<button class="bt s g" data-fl="rasgall" type="button">ضيف الكل (${S.length})</button>`:""}</div>
 ${S.map(s=>`<div class="rt-i"><span class="rt-a"><b>🔄 <bdi dir="ltr">${E(s.r.tr.frn||lb(String(s.r.tr.fr)))}</bdi> ← <bdi dir="ltr">${E(s.r.brn||lb(String(s.r.br)))}</bdi>${N(s.r.rdy)?' <em class="ok">✅ جاهز</em>':' <em>⏳ يُجهَّز</em>'}</b><small>${why(s)}</small></span><span class="rt-d">🚚 ${E(dn(s.e.drv))}${s.e.trip?" <small>(في رحلة)</small>":""}<b>+${s.m} د</b></span><button class="bt s g" data-fl="rasg" data-id="${E(s.r.id)}" data-drv="${E(s.e.drv)}" type="button">ضيفه لـ ${E(dn(s.e.drv))}</button></div>`).join("")}
 <p class="off rt-n">السائق في رحلة يجد التحويل في تطبيقه ضمن «عُيّنت لك بعد البدء». الوقت تقديري من أماكن الفروع المعروفة.</p></div>`;
}
async function rtAssign(list){
 const ts=Date.now(),b=writeBatch(X.db),ids=[];
 for(const s of list){const d=DRV.find(v=>v.id===s.e.drv);if(!d||!s.e.car)continue;const u={asg:{drv:d.id,drvn:d.name,car:s.e.car.car,carn:s.e.car.carn},upd:ts};if(s.r.st==="new")u.st="prep";b.update(doc(X.db,"requests",s.r.id),u);ids.push(s.r.id)}
 if(!ids.length){X.toast("لا يوجد ما يُعيَّن");return 0}
 await b.commit();if(X.ping)X.ping(ids);return ids.length;
}
function brNames(){const m={};const add=b=>{const c=bc(b);if(c&&!m[c])m[c]=String(b)};X.R().forEach(r=>add(r.brn));TR.forEach(t=>(Array.isArray(t.stops)?t.stops:[]).forEach(s=>{add(s.brn);if(s.fr&&s.frn)add(s.frn)}));return m}
// ---------- الخريطة اللايف: كل السائقين اللي في رحلة + الفروع + المستودع ----------
// اللوحة كلها بتترسم من الأول مع كل تحديث، فالخريطة عنصر ثابت بننقله في مكانه (flmap-slot) بعد كل رسم،
// والعلامات بتتحدّث في مكانها (من غير ما تتمسح) علشان لو فيه نافذة مفتوحة على سائق ماتتقفلش.
const LM={host:null,map:null,L:null,mk:new Map(),fitKey:"",loading:false,follow:null};
// سماع المكان اللايف بس وتبويب السيارات مفتوح (كل تحديث بيتحسب قراءة عند كل جهاز سامع). لو خرجنا من التبويب بيتقفل بعد 20 ثانية
let LVU=null,LVT=null;
function liveListen(){
 if(LVU||!X)return;
 LVU=onSnapshot(collection(X.db,"live"),sn=>{LV={};sn.docs.forEach(d=>{LV[d.id]=d.data()});if(X&&X.tab()==="fl"){if(LM.map)paintLive();paintSig()}},()=>{});
 // كل 20 ثانية: لو خرجنا من التبويب نقفل السماع، ولو لسه فيه نحدّث "متصل / انقطع الاتصال" (الوقت بيعدّي من غير أي تحديث)
 if(!LVT)LVT=setInterval(()=>{if((!X||X.tab()!=="fl")&&LVU){LVU();LVU=null;LV={}}else if(X&&X.tab()==="fl"){paintSig();if(LM.map)paintLive()}},20000);
}
// 📵 انقطاع الاتصال (نوفمبر 2026، طلب محمد: "بدخل ألاقي العربية مكانها وأكلّم السواق يقول النت فصل").
// آخر إشارة = الأحدث بين مكان الرحلة (trip.loc) واللايف (live/{السائق}، التطبيق بيبعت كل 20 ثانية، وواقف مرة في الدقيقة).
// لو عدّى 6 دقايق من غير أي إشارة والرحلة جارية: النت فصل عند السواق أو التطبيق اتقفل، والعلامة على الخريطة = آخر مكان وصل.
const SIGMS=6*6e4;
const lastSig=t=>{const lv=LV[t.drv];return Math.max(N(t.loc&&t.loc.ts),lv&&lv.trip===t.id?N(lv.ts):0)};
const sigOff=t=>t.st==="active"&&Date.now()-(lastSig(t)||N(t.start))>SIGMS;
// (v227) رحلة خارجية (شركة شحن / سيارة مؤجّرة) لم يصل منها أي موقع: السائق لم يفتح الرابط أو لم يسمح بالموقع. ليست «انقطاعاً»، فلا تُعرض بالأحمر ولا في شريط التنبيه
const noTrack=t=>!!t.ext&&t.st==="active"&&!lastSig(t);
const sigPill=t=>noTrack(t)?`<span class="pill" style="background:#f6eee3;color:#74687a" title="السائق الخارجي لم يفتح رابط الرحلة أو لم يسمح بالموقع، فلا يصل مكانه. التسليم يُسجَّل من الرابط كالمعتاد.">🔗 بلا تتبع</span>`:sigOff(t)?`<span class="pill" style="background:#fdecea;color:#c4362b">📵 انقطع الاتصال ${ago(lastSig(t)||t.start)}</span>`:`<span class="pill" style="background:#fffaf3;color:#6f7d45">🟢 متصل</span>`;
function sigBanner(){return TR.filter(t=>sigOff(t)&&!noTrack(t)).map(t=>{const l=lastSig(t);return needRow({c:"r",h:`<span data-notr>${E(t.drvn)}</span>: ${l?`لا تصل إشارة من جواله ${ago(l)}`:"لم يصل أي موقع من جواله منذ بداية الرحلة"}`,
  s:l?`آخر إشارة ${hm(l)}. غالباً انقطع الإنترنت عنده أو أُغلق التطبيق، والمكان على الخريطة هو آخر مكان وصل.`:`بدأت الرحلة ${hm(t.start)}. تأكد أن تطبيق التتبع يعمل والإنترنت متاح عنده.`,b:hasMap(t)?`<button class="bt s" data-fl="tmap" data-id="${E(t.id)}" type="button">🗺 خريطة</button>`:""})}).join("")}
function paintSig(){const b=document.getElementById("flsig");if(b)b.innerHTML=sigBanner();document.querySelectorAll("[data-sig]").forEach(el=>{const t=TR.find(x=>x.id===el.dataset.sig);if(t)el.innerHTML=sigPill(t)})}
function liveStop(){if(LVU){LVU();LVU=null}if(LVT){clearInterval(LVT);LVT=null}LV={}}
function attachLive(){
 const slot=g("flmap-slot");if(!slot)return;liveListen();
 if(!LM.host){LM.host=document.createElement("div");LM.host.className="tz-map";LM.host.innerHTML=`<div class="tz-mapc"></div><div class="tz-bar"><button class="bt s" data-fl="mfit" type="button">⤢ أظهر الكل</button><button class="bt s" data-fl="mwh" type="button">🏭 المستودع</button><button class="bt s" data-fl="mbig" type="button">${mbig()?"تصغير الخريطة":"تكبير الخريطة"}</button><span class="tz-fw"></span><span class="tzm-sp"></span><span class="tzm-k"><i style="background:#3d7cc9"></i>سائق</span><span class="tzm-k"><i style="background:#8a5a83;border-radius:3px"></i>المستودع</span><span class="tzm-k"><i style="background:#b48aab"></i>فرع متجه إليه</span><span class="tzm-k"><i style="background:#fff;border-color:#8a5a83"></i>فرع</span></div>`;
  if(mbig())LM.host.classList.add("tz-big")}
 if(LM.host.parentNode!==slot)slot.appendChild(LM.host);
 if(LM.map){LM.map.invalidateSize();paintLive();return}
 if(LM.loading)return;LM.loading=true;
 leaflet().then(L=>{LM.loading=false;if(LM.map||!X)return;LM.L=L;LM.map=baseMap(L,LM.host.querySelector(".tz-mapc"),{coop:true});LM.map.on("dragstart",()=>{if(LM.follow){LM.follow=null;paintFollow()}});paintLive()})
  .catch(()=>{LM.loading=false;const c=LM.host&&LM.host.querySelector(".tz-mapc");if(c)c.innerHTML='<div class="off" style="padding:30px;text-align:center">تعذر تحميل الخريطة. تأكد من الإنترنت وحدّث الصفحة.</div>'});
}
// (21 نوفمبر 2026) حجم الخريطة (عادي/كبير) محفوظ على الجهاز، وعلامة المستودع أيقونة مرسومة (لا إيموجي) بلون واضح واسمه تحتها
const mbig=()=>{try{return localStorage.getItem("tz_mapbig")==="1"}catch(e){return false}};
const WH_ICON=`<div class="tz-w"><span class="tzw-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 2.4 7.4a.9.9 0 0 0-.5.8V20.2c0 .5.4.9.9.9H6V12.6c0-.5.4-.9.9-.9h10.2c.5 0 .9.4.9.9v8.5h3.2c.5 0 .9-.4.9-.9V8.2a.9.9 0 0 0-.5-.8L12 2.6Z"/><path d="M7.8 13.5h8.4v2H7.8zM7.8 16.8h8.4v2H7.8zM7.8 20.1h8.4v1H7.8z"/></svg></span><span class="tzw-l">المستودع</span></div>`;
// علامة واحدة: لو موجودة نحرّكها ونحدّث شكلها، ولو جديدة نعملها
function mark(key,pt,html,pop,tip,z,smooth){
 const L=LM.L;let m=LM.mk.get(key);
 if(!m){m=L.marker([+pt.lat,+pt.lng],{icon:pin(L,html),zIndexOffset:z||0,keyboard:false});m._h=html;if(pop)m.bindPopup(pop);if(tip)m.bindTooltip(tip,{direction:"top"});m.addTo(LM.map);LM.mk.set(key,m)}
 else{if(smooth==="keep"){}else if(smooth)glide(m,pt);else m.setLatLng([+pt.lat,+pt.lng]);if(m._h!==html){m.setIcon(pin(L,html));m._h=html;setHd(m,m._brg)}if(pop){if(m.getPopup())m.setPopupContent(pop);else m.bindPopup(pop)}}
 m._seen=1;return m;
}
// العربية ماشية على الشارع (driveTo في map.js): بنلزق الإشارة على المسار الحقيقي (RT) ونمشّيها عليه لحد الإشارة الجاية.
// 🎯 وضع "تابع السائق" (LM.follow = رقم الرحلة): الخريطة بتمشي ورا العربية خطوة بخطوة لحد ما المستخدم يسحب الخريطة أو يضغط "أظهر الكل"
function routeP(t){const rr=RT[t.id]&&RT[t.id].r;if(!rr||!rr.path||rr.path.length<2)return null;return rr._P||(rr._P=prepPath(rr.path))}
function moveCar(t,loc,html,pop,old){
 const m=mark("d_"+t.id,loc,html,pop,null,1000,"keep");let lt=0;
 driveTo(m,loc,routeP(t),{old,onMove:(pt,k)=>{
  const n=performance.now();if(n-lt>400||k>=1){lt=n;trimLine(t,m)}
  if(LM.follow===t.id&&LM.map)LM.map.panTo([pt.lat,pt.lng],{animate:false});
 }});
 return m;
}
// الخط اللي فاضل يبدأ من العربية نفسها (اللي اتمشى بيختفي، زي جوجل)
function trimLine(t,m){
 const l=LM.mk.get("p_"+t.id),P=routeP(t);if(!l||!P||!m._P||(m._P!==P&&m._P.of!==P)||m._d==null)return;
 l.setLatLngs(pathFrom(m._P,m._d));
}
function line(key,pts,opt){
 const L=LM.L;let l=LM.mk.get(key);const ll=pts.map(p=>[+p.lat,+p.lng]);
 if(!l){l=L.polyline(ll,opt).addTo(LM.map);LM.mk.set(key,l)}else l.setLatLngs(ll);
 l._seen=1;return l;
}
function paintLive(){
 if(!LM.map||!X)return;
 LM.mk.forEach(m=>{m._seen=0});
 const nm=brNames(),wh=geoPt("WH"),act=TR.filter(t=>t.st==="active"),br=(GEOD&&GEOD.br)||{},nxt=new Set(),fit=[];
 if(okPt(wh)){mark("wh",wh,WH_ICON,"<b>المستودع</b>",null,900);fit.push(wh)}
 const cols=["#6a56c9","#c4362b","#1c4f86","#6f7d45","#8a5a83","#b0478f"];
 act.forEach((t,i)=>{
  const st=Array.isArray(t.stops)?t.stops:[],done=st.filter(s=>s.arr).length,rem=st.filter(s=>!s.arr);
  const rq=s=>X.R().find(r=>r.id===s.rid),eta=s=>{const r=rq(s);return N(r&&r.eta)||N(s.eta)};
  rem.forEach(s=>{nxt.add(bc(s.brn));if(s.fr&&!s.pk)nxt.add(String(s.fr))});
  // المكان: الأحدث بين اللي على الرحلة (كل دقيقتان ونص) واللايف (live/{السائق}، كل ~20 ثانية)
  const lv=LV[t.drv],loc=lv&&lv.trip===t.id&&N(lv.ts)>N(t.loc&&t.loc.ts)&&okPt(lv)?{...lv,src:"bg"}:t.loc;
  if(!okPt(loc))return;
  const old=sigOff(t),nx=rem[0],rr=RT[t.id]&&RT[t.id].r,nxs=rr&&rr.legs&&rr.legs[0];
  const pop=`<b>🚚 ${E(t.drvn)}</b><br>${E(t.carn)}<br>سلّم ${done} من ${st.length}${nx?`<br>متجه إلى <b><bdi dir="ltr">${E(nx.fr&&!nx.pk?(nx.frn||nx.fr)+" (استلام)":nx.brn)}</bdi></b>${eta(nx)?` · متوقع ~${hm(eta(nx))}`:""}`:"<br>أنهى التوصيلات"}${nx&&nxs?`<br>🚦 مع الزحام حالياً: يصل خلال ~${Math.max(1,Math.round(nxs/60))} د${rr.delay>60?` (منهم ${Math.round(rr.delay/60)} د زحام)`:""}`:""}${lv&&lv.trip===t.id&&N(lv.spd)>0?`<br>🏎 ${N(lv.spd)} كم/س`:""}<br><span style="color:#74687a">آخر مكان: ${ago(loc.ts)} (${hm(loc.ts)})${loc.src==="bg"?" · من التطبيق":""}</span>${old?`<br><b style="color:#c4362b">📵 انقطع الاتصال: غالباً انقطع الإنترنت عند السائق</b>`:""}`;
  const car=moveCar(t,loc,`<div class="tz-d${old?" old":""}"><b>🚚<i class="tz-hd"></i></b><span>${old?"📵 ":""}${E(t.drvn)}</span></div>`,pop,old);fit.push(loc);
  // 🛰 الطريق اللي مشي فيه من أول الرحلة (خط خفيف ورا العربية)، يتحدّث كل دقيقتين
  {const tc=TRAILC[t.id];if(!tc||Date.now()-tc.at>12e4){TRAILC[t.id]={at:Date.now(),pts:tc&&tc.pts||null};loadTrail(t.id).then(p=>{TRAILC[t.id]={at:Date.now(),pts:p};if(p&&LM.map)paintLive()})}
   if(tc&&tc.pts&&tc.pts.length>1)line("tr_"+t.id,tc.pts.concat([loc]),{color:"#8a5a83",weight:3,opacity:.45,dashArray:null})}
  // الطريق اللي فاضل: من مكانه حالياً على الفروع اللي لا يزال ماسلّمهاش بالترتيب. خط متقطّع إلى ما المسار الحقيقي على الطريق يوصل (TomTom)
  const path=[loc,...rem.flatMap(s=>[s.fr&&!s.pk?geoPt(String(s.fr)):null,geoPt(bc(s.brn))])].filter(okPt);
  if(path.length>1){
   const c=cols[i%cols.length],rd=rr&&rr.path&&rr.path.length>1;
   // المسار الحقيقي بيبدأ من العربية نفسها (trimLine)، ولسه مفيش مسار: خط متقطّع مستقيم
   const P=rd?routeP(t):null;
   line("p_"+t.id,rd?(P&&car._P&&(car._P===P||car._P.of===P)&&car._d!=null?pathFrom(car._P,car._d):rr.path).map(([a,b])=>({lat:a,lng:b})):path,rd?{color:c,weight:5,opacity:.8}:{color:c,weight:4,opacity:.75,dashArray:"8 8"});
   const lp=LM.mk.get("p_"+t.id);if(lp)lp.setStyle(rd?{dashArray:null,weight:5,opacity:.8}:{dashArray:"8 8",weight:4,opacity:.75});
   path.slice(1,2).forEach(p=>fit.push(p));
   // نحسب المسار مجدداً بس لو اتحرك أكتر من 2 كيلو أو عدّى 10 دقائق أو الفروع اتغيّرت (الحد المجاني 2,500 في اليوم لكل الأجهزة)
   // أو السواق خرج عن المسار (أخد طريق تاني) أكتر من 80 متر، مرة كل دقيقة ونص بالكتير
   const sig=path.slice(1).map(p=>(+p.lat).toFixed(4)+","+(+p.lng).toFixed(4)).join("|"),o=RT[t.id];
   const offR=!old&&rd&&car._tzOff!=null&&car._tzOff>80;
   if(!o||o.busy!==true&&(o.sig!==sig||Date.now()-o.at>10*6e4||km2r(o.from,loc)>2||offR&&Date.now()-o.at>90e3)){
    RT[t.id]={...(o||{}),busy:true,sig,from:loc,at:Date.now()};
    roadRoute(path,10).then(r=>{RT[t.id]={r:r||(o&&o.sig===sig?o.r:null),sig,from:loc,at:Date.now(),busy:false};if(r)paintLive()});
   }
  }
 });
 Object.entries(br).forEach(([c,p])=>{if(!okPt(p))return;const n=nm[c]||c,on=nxt.has(c);const sn=String(n).replace(/^\d{3}\s*-\s*/,"");mark("b_"+c,p,`<div class="tz-b${on?" nx":""}" dir="ltr"><b>${E(c)}</b>${sn&&sn!==c?`<span class="tzb-n">${E(sn)}</span>`:""}</div>`,`<b><bdi dir="ltr">${E(n)}</bdi></b>${on?"<br>🚚 سائق متجه إليه حالياً":""}`,`<bdi dir="ltr">${E(n)}</bdi>`,on?800:0);if(!act.length)fit.push(p)});
 // نشيل اللي لم يعد موجوداً (رحلة خلصت مثلاً)
 [...LM.mk.entries()].forEach(([k,m])=>{if(!m._seen){LM.map.removeLayer(m);LM.mk.delete(k)}});
 // نظبط الزوم: أول مرة، ولما رحلة تبدأ أو تخلص (مش مع كل تحديث، علشان مانبوّظش الزوم اللي انت عامله)
 const key=act.map(t=>t.id).sort().join(",")+"|"+(fit.length?1:0);
 if(key!==LM.fitKey){LM.fitKey=key;if(!LM.follow)fitLive(fit)}
 paintFollow();
}
// 🎯 أزرار "تابع السائق": زرار لكل سائق في رحلة. المتابعة بتقف لو الرحلة خلصت، أو المستخدم سحب الخريطة، أو ضغط "أظهر الكل"
function paintFollow(){
 const el=LM.host&&LM.host.querySelector(".tz-fw");if(!el)return;
 const act=TR.filter(t=>t.st==="active"&&LM.mk.has("d_"+t.id));
 if(LM.follow&&!act.some(t=>t.id===LM.follow))LM.follow=null;
 const h=act.map(t=>`<button class="bt s${LM.follow===t.id?" p":""}" data-fl="mfollow" data-id="${E(t.id)}" type="button">${LM.follow===t.id?"🎯 تتابع "+E(t.drvn)+" ✕":"🎯 تابع "+E(t.drvn)}</button>`).join("");
 if(el._h!==h){el.innerHTML=h;el._h=h}
}
function followTrip(id){
 if(!LM.map)return;
 if(LM.follow===id||!id){LM.follow=null;paintFollow();return}
 const m=LM.mk.get("d_"+id);if(!m)return;
 LM.follow=id;LM.map.setView(m.getLatLng(),Math.max(LM.map.getZoom(),16),{animate:true});paintFollow();
}
function fitLive(pts){
 if(!LM.map)return;pts=pts||[...LM.mk.values()].filter(m=>m.getLatLng).map(m=>m.getLatLng());
 const ll=pts.map(p=>[+(p.lat),+(p.lng)]);if(!ll.length)return;
 if(ll.length===1)LM.map.setView(ll[0],14);else LM.map.fitBounds(ll,{padding:[40,40],maxZoom:15});
}
function dropLive(){try{if(LM.map)LM.map.remove()}catch(e){}LM.host=null;LM.map=null;LM.mk=new Map();LM.fitKey="";LM.loading=false;LM.follow=null;RT={}}
// المسار على الطريق لكل رحلة جارية (cache)، والمكان اللايف لكل سائق
let RT={},LV={};
const km2r=(a,b)=>{if(!okPt(a)||!okPt(b))return 99;const R=6371,t=x=>x*Math.PI/180,dl=t(b.lat-a.lat),dn=t(b.lng-a.lng),h=Math.sin(dl/2)**2+Math.cos(t(a.lat))*Math.cos(t(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
// ---------- 🛰 أثر الرحلة الحقيقي (v203): نقطة كل دقيقة يكتبها السيرفر في trail/{رقم الرحلة} ----------
// p = [[خط×1e5, عرض×1e5, ثواني من t0, سرعة؟]] ← [{lat,lng,t,spd}]. قراءة واحدة عند فتح خريطة الرحلة، وكل دقيقتين للرحلات الجارية.
async function loadTrail(id){
 try{const s=await getDoc(doc(X.db,"trail",id));if(!s.exists())return null;const d=s.data(),t0=N(d.t0);
  const pts=(Array.isArray(d.p)?d.p:[]).filter(x=>Array.isArray(x)&&x.length>=3).map(x=>({lat:N(x[0])/1e5,lng:N(x[1])/1e5,t:t0+N(x[2])*1000,spd:x.length>3?N(x[3]):null})).filter(okPt);
  return pts.length?pts:null}catch(e){return null}
}
const trailKm=pts=>{let k=0;for(let i=1;i<pts.length;i++){const d=km2r(pts[i-1],pts[i]);if(d<5)k+=d}return k};
const TRAILC={};// رحلة جارية ← {at, pts} (الخريطة اللايف)
// ---------- خريطة في نافذة: مسار رحلة، أو نقطة واحدة ----------
let MM=null;
const dropM=()=>{stopRP();try{if(MM)MM.remove()}catch(e){}MM=null};
function mapModal(title,sub,back,build){
 openM(`<h3>${title}</h3>${sub?`<div class="off" style="margin-bottom:8px">${sub}</div>`:""}<div class="tz-mapc" id="tzmm" style="height:min(62vh,520px)"></div><div id="tzrp"></div>
 <div class="off" id="tzmn" style="font-size:13px;margin-top:6px">الخطوط تصل الأماكن بالترتيب (مستقيمة وليست الطريق بالضبط).</div>
 <div class="fl2" style="margin-top:12px">${back?`<button class="bt" data-fl="trd" data-id="${E(back)}" type="button">↩ التفاصيل</button>`:""}<button class="bt" data-fl="cancel" type="button">إغلاق</button></div>`);
 const el=g("tzmm");// (v203) كان "tzm" = نفس اسم منطقة المحتوى في اللوحة منذ v172، فالخريطة كانت تُركَّب على الصفحة كلها
 leaflet().then(L=>{if(!el.isConnected)return;MM=baseMap(L,el);const pts=build(L,MM)||[];
  const ll=pts.filter(okPt).map(p=>[+p.lat,+p.lng]);if(ll.length===1)MM.setView(ll[0],15);else if(ll.length)MM.fitBounds(ll,{padding:[36,36],maxZoom:16});
  setTimeout(()=>{if(MM)MM.invalidateSize()},60)})
  .catch(()=>{el.innerHTML='<div class="off" style="padding:30px;text-align:center">تعذر تحميل الخريطة. تأكد من الإنترنت.</div>'});
}
function tripMapM(id){
 const t=TR.find(x=>x.id===id);if(!t)return;
 mapModal(`🗺 رحلة ${E(t.drvn)} — ${E(t.carn)}`,`${dk(t.start)} · ${hm(t.start)} ← ${t.end?hm(t.end):"جارية"}`,t.id,(L,M)=>{
  const st=(Array.isArray(t.stops)?t.stops:[]),pts=[],route=[],tl=[],add=(p,html,pop,z)=>{if(!okPt(p))return;L.marker([+p.lat,+p.lng],{icon:pin(L,html),zIndexOffset:z||0}).bindPopup(pop).addTo(M);pts.push(p)};
  const s0=okPt(t.loc0)?t.loc0:geoPt("WH");
  add(s0,`<div class="tz-s st"><b>🚩</b><span>البداية ${hm(t.start)}</span></div>`,`<b>🚩 بداية الرحلة</b><br>${hm(t.start)}${okPt(t.loc0)?"":"<br>(مكان المستودع)"}`,600);if(okPt(s0)){route.push(s0);tl.push({t:N(t.start),n:"البداية"})}
  // التوصيلات اللي سُلِّمت بترتيب التسليم، ولاحقاً اللي لا يزال
  const dn=st.filter(s=>s.arr).sort((a,b)=>N(a.arr)-N(b.arr)),wt=st.filter(s=>!s.arr);let n=0;
  dn.forEach(s=>{const [pk,dl]=stopPts(s);
   if(s.fr&&okPt(pk)){add(pk,`<div class="tz-s pk"><b>📦</b></div>`,`<b>📦 استلام التحويل</b><br><bdi dir="ltr">${E(s.frn||s.fr)}</bdi>${s.pk?"<br>"+hm(s.pk):""}`,300);route.push(pk);tl.push({t:N(s.pk),n:String(s.frn||s.fr)})}
   n++;add(dl,`<div class="tz-s"><b>${n}</b><span>${hm(s.arr)}</span></div>`,`<b>✔ ${n}. <bdi dir="ltr">${E(s.brn)}</bdi></b><br>سُلِّم ${hm(s.arr)}${s.rcvr?"<br>استلم: "+E(s.rcvr):""}${Number.isFinite(+s.lat)?"":"<br>(مكان الفرع، لم يسجّل الجوال مكان التسليم)"}`,400);if(okPt(dl)){route.push(dl);tl.push({t:N(s.arr),n:String(s.brn||"")})}});
  const e=endPt(t);let endLine=null;
  if(t.st==="active"&&okPt(t.loc)){add(t.loc,`<div class="tz-d"><b>🚚</b><span>حالياً</span></div>`,`<b>🚚 ${E(t.drvn)} حالياً</b><br>آخر مكان: ${ago(t.loc.ts)} (${hm(t.loc.ts)})`,1000);route.push(t.loc);tl.push({t:N(t.loc.ts),n:"المكان الحالي"})}
  if(route.length>1){const pl=L.polyline(route.map(p=>[+p.lat,+p.lng]),{color:"#3d7cc9",weight:4,opacity:.6,dashArray:"6 6"}).addTo(M);
   // المسار على الطريق الحقيقي (TomTom) بدل الخطوط المستقيمة، لو اتحسب
   // رحلة خلصت: المسار بيكمل لحد مكان الإنهاء، ومعاه ▶️ إعادة الرحلة (replayUI)
   const fin=t.st==="done"&&okPt(e),rp=fin?[...route,e]:route,tl2=fin?[...tl,{t:N(t.end),n:"نهاية الرحلة"}]:tl;
   roadRoute(rp,1440).then(r=>{if(r&&r.path&&MM===M){pl.setLatLngs(r.path);if(M._trail){pl.setStyle({dashArray:"6 8",opacity:.35,weight:3});return}pl.setStyle({dashArray:null,opacity:.85,weight:5});if(fin&&endLine){M.removeLayer(endLine);endLine=null}replayUI(L,M,r,tl2)}})}
  // 🛰 الأثر الحقيقي (لو اتسجّل): خط متصل بالطريق اللي مشي فيه فعلاً، والمسار المحسوب يبقى خفيفاً للمقارنة، وإعادة الرحلة تمشي عليه بأوقاته
  const named=route.map((p,i)=>({lat:+p.lat,lng:+p.lng,n:tl[i]?tl[i].n:""}));
  loadTrail(t.id).then(tr=>{if(!tr||tr.length<2||MM!==M)return;M._trail=true;
   L.polyline(tr.map(p=>[p.lat,p.lng]),{color:"#8a5a83",weight:5,opacity:.9,lineJoin:"round"}).addTo(M);
   M.eachLayer(l=>{if(l instanceof L.Polyline&&l.options.color==="#3d7cc9")l.setStyle({dashArray:"6 8",opacity:.35,weight:3})});
   if(endLine){M.removeLayer(endLine);endLine=null}
   const nt=g("tzmn");if(nt)nt.innerHTML=`<b style="color:#8a5a83">━ الطريق الفعلي</b> كما سجّله جوال السائق (${tr.length} نقطة · ${trailKm(tr).toFixed(1)} كم)${tr.length&&N(t.start)?` · من ${hm(tr[0].t)} إلى ${hm(tr[tr.length-1].t)}`:""}. الخط المتقطّع الخفيف = المسار المحسوب.`;
   try{M.fitBounds(tr.map(p=>[p.lat,p.lng]).concat(pts.filter(okPt).map(p=>[+p.lat,+p.lng])),{padding:[36,36],maxZoom:16})}catch(e){}
   trailUI(L,M,tr,named)})
  // اللي لا يزال ما اتسلّمش: خط متقطّع من آخر نقطة
  const rest=[];wt.forEach(s=>{const [pk,dl]=[s.fr&&!s.pk?geoPt(String(s.fr)):null,geoPt(bc(s.brn))];
   if(okPt(pk)){add(pk,`<div class="tz-s wait"><b>📦</b></div>`,`<b>📦 سيستلم من</b> <bdi dir="ltr">${E(s.frn||s.fr)}</bdi>`,200);rest.push(pk)}
   add(dl,`<div class="tz-s wait"><b>⏳</b><span><bdi dir="ltr">${E(bc(s.brn))}</bdi></span></div>`,`<b>⏳ <bdi dir="ltr">${E(s.brn)}</bdi></b><br>${t.st==="active"?"لم يصل بعد":"لم يُسلَّم في هذه الرحلة"}`,200);if(okPt(dl))rest.push(dl)});
  if(rest.length&&route.length&&t.st==="active")L.polyline([route[route.length-1],...rest].map(p=>[+p.lat,+p.lng]),{color:"#3d7cc9",weight:3,opacity:.6,dashArray:"8 8"}).addTo(M);
  if(t.st==="done"&&okPt(e)){add(e,`<div class="tz-s end"><b>🏁</b><span>${hm(t.end)}</span></div>`,`<b>🏁 إنهاء الرحلة</b><br>${hm(t.end)}`,700);if(route.length)endLine=L.polyline([route[route.length-1],e].map(p=>[+p.lat,+p.lng]),{color:"#c4362b",weight:3,opacity:.7,dashArray:"4 6"}).addTo(M)}
  if(!pts.length){const el=g("tzmm");if(el)el.insertAdjacentHTML("beforeend",'<div class="off" style="position:absolute;inset:auto 0 10px;text-align:center;z-index:999">لا توجد أماكن مسجّلة لهذه الرحلة</div>')}
  return pts;
 });
}
// ▶️ إعادة الرحلة (نوفمبر 2026): العربية بتمشي المشوار كله على الطريق بالأوقات الفعلية (بداية الرحلة، وقت كل تسليم، النهاية).
// r = المسار من roadRoute (cuts = آخر نقطة لكل مشوار)، tl = [{t: الوقت, n: الاسم}] لكل محطة بنفس ترتيب نقط المسار.
// ملحوظة: الطريق بين المحطتين هو الطريق المحسوب (مش أثر الـ GPS نفسه، لأننا مابنخزّنش غير آخر مكان)، والوقفة عند كل محطة تقديرية.
let RP=null;
function stopRP(){if(RP){cancelAnimationFrame(RP.raf);RP=null}}
function replayUI(L,M,r,tl){
 stopRP();const P=prepPath(r.path),box=g("tzrp");
 if(!P||!box||!Array.isArray(r.cuts)||r.cuts.length!==tl.length-1||tl.length<2)return;
 const D=[0,...r.cuts.map(i=>P.c[Math.min(i,P.c.length-1)])],T=tl.map(x=>N(x.t)),n=T.length;
 if(!T[0]||!T[n-1]||T[n-1]<=T[0])return;
 // محطة من غير وقت (أو وقتها قبل اللي قبلها): نوزّع وقتها حسب المسافة بين اللي قبلها واللي بعدها
 for(let i=1;i<n-1;i++)if(!T[i]||T[i]<T[i-1]||T[i]>T[n-1]){let j=i+1;while(j<n-1&&(!T[j]||T[j]<T[i-1]||T[j]>T[n-1]))j++;const sp=D[j]-D[i-1];T[i]=T[i-1]+(sp>0?(D[i]-D[i-1])/sp:.5)*(T[j]-T[i-1])}
 // بيتحرك من المحطة بعد وقفة تقديرية (4 دقايق بالكتير، أو ربع الوقت لحد المحطة الجاية)
 const dep=T.map((x,i)=>i&&i<n-1?x+Math.min(24e4,(T[i+1]-x)*.25):x);
 box.innerHTML=`<div class="fl2" style="margin-top:10px"><button class="bt p" data-fl="rplay" id="rpb" type="button">▶️ إعادة الرحلة</button><button class="bt" data-fl="rspd" id="rpx" type="button">السرعة ×1</button></div><input type="range" id="rps" min="0" max="1000" value="0" aria-label="وقت الرحلة" style="width:100%;margin-top:10px"><div class="off" id="rpl" style="font-size:13px;margin-top:4px">اضغط ▶️ لمشاهدة الرحلة من أولها. الحركة بين المحطات على الطريق المحسوب وبأوقات التسليم الفعلية.</div>`;
 const p0=pointAt(P,0),mk=L.marker([p0.lat,p0.lng],{icon:pin(L,`<div class="tz-d"><b>🚚<i class="tz-hd"></i></b><span class="rpc">${hm(T[0])}</span></div>`),zIndexOffset:2000,keyboard:false,interactive:false});
 RP={M,P,D,T,dep,tl,mk,tm:T[0],play:false,sp:1,raf:0,last:0,on:false};
 g("rps").oninput=e=>{if(!RP)return;RP.play=false;RP.tm=T[0]+(N(e.target.value)/1000)*(T[n-1]-T[0]);paintRP()};
}
// 🛰 إعادة الرحلة على الأثر الحقيقي: العربية بتمشي نقطة نقطة بأوقاتها الفعلية (والوقفات وقفات حقيقية)
function trailUI(L,M,tr,stops){
 stopRP();const box=g("tzrp");if(!box||tr.length<2)return;
 const T=tr.map(p=>p.t),n=T.length;if(!(T[n-1]>T[0]))return;
 box.innerHTML=`<div class="fl2" style="margin-top:10px"><button class="bt p" data-fl="rplay" id="rpb" type="button">▶️ إعادة الرحلة</button><button class="bt" data-fl="rspd" id="rpx" type="button">السرعة ×1</button></div><input type="range" id="rps" min="0" max="1000" value="0" aria-label="وقت الرحلة" style="width:100%;margin-top:10px"><div class="off" id="rpl" style="font-size:13px;margin-top:4px">اضغط ▶️ لمشاهدة الرحلة على الطريق الفعلي وبأوقاتها الحقيقية.</div>`;
 const mk=L.marker([tr[0].lat,tr[0].lng],{icon:pin(L,`<div class="tz-d"><b>🚚<i class="tz-hd"></i></b><span class="rpc">${hm(T[0])}</span></div>`),zIndexOffset:2000,keyboard:false,interactive:false});
 RP={kind:"tr",M,tr,T,stops,mk,tm:T[0],play:false,sp:1,raf:0,last:0,on:false};
 g("rps").oninput=e=>{if(!RP)return;RP.play=false;RP.tm=T[0]+(N(e.target.value)/1000)*(T[n-1]-T[0]);paintRP()};
}
function paintTR(){
 const R=RP,{tr,T,stops}=R,n=T.length,tm=Math.max(T[0],Math.min(T[n-1],R.tm));
 if(!R.on){R.mk.addTo(R.M);R.on=true}
 let i=0;while(i<n-2&&tm>T[i+1])i++;
 const a=tr[i],b=tr[i+1],k=T[i+1]>T[i]?Math.min(1,Math.max(0,(tm-T[i])/(T[i+1]-T[i]))):0,pt={lat:a.lat+(b.lat-a.lat)*k,lng:a.lng+(b.lng-a.lng)*k};
 const kmh=T[i+1]>T[i]?km2r(a,b)/((T[i+1]-T[i])/36e5):0;
 R.mk.setLatLng([pt.lat,pt.lng]);if(km2r(a,b)>.01)setHd(R.mk,bearing(a,b));
 const el=R.mk.getElement(),c=el&&el.querySelector(".rpc");if(c)c.textContent=hm(tm);
 if(!R.M.getBounds().pad(-.1).contains([pt.lat,pt.lng]))R.M.panTo([pt.lat,pt.lng],{animate:false});
 const s=g("rps");if(s&&document.activeElement!==s)s.value=String(Math.round((tm-T[0])/(T[n-1]-T[0])*1000));
 const at=(stops||[]).find(x=>okPt(x)&&km2r(x,pt)<.25);
 const l=g("rpl");if(l)l.innerHTML=tm>=T[n-1]?`🏁 آخر نقطة مسجّلة ${hm(T[n-1])}`:kmh<3?`⏸ ${hm(tm)} · متوقف${at&&at.n?` عند <bdi dir="ltr">${E(at.n)}</bdi>`:""}`:`🚚 ${hm(tm)} · ~${Math.round(kmh)} كم/س${at&&at.n?` · عند <bdi dir="ltr">${E(at.n)}</bdi>`:""}`;
 const bt=g("rpb");if(bt)bt.textContent=R.play?"⏸ إيقاف مؤقت":tm>=T[n-1]?"🔁 من البداية":"▶️ إعادة الرحلة";
}
function paintRP(){
 const R=RP;if(!R)return;if(R.kind==="tr")return paintTR();const {P,D,T,dep,tl}=R,n=T.length,tm=Math.max(T[0],Math.min(T[n-1],R.tm));
 if(!R.on){R.mk.addTo(R.M);R.on=true}
 let i=0;while(i<n-2&&tm>T[i+1])i++;
 const moving=tm>dep[i]&&T[i+1]>dep[i],d=moving?D[i]+(D[i+1]-D[i])*Math.min(1,(tm-dep[i])/(T[i+1]-dep[i])):D[i],pt=pointAt(P,d);
 R.mk.setLatLng([pt.lat,pt.lng]);setHd(R.mk,pt.brg);
 const el=R.mk.getElement(),c=el&&el.querySelector(".rpc");if(c)c.textContent=hm(tm);
 if(!R.M.getBounds().pad(-.1).contains([pt.lat,pt.lng]))R.M.panTo([pt.lat,pt.lng],{animate:false});
 const s=g("rps");if(s&&document.activeElement!==s)s.value=String(Math.round((tm-T[0])/(T[n-1]-T[0])*1000));
 const l=g("rpl");if(l)l.innerHTML=tm>=T[n-1]?`🏁 انتهت الرحلة ${hm(T[n-1])}`:moving?`🚚 ${hm(tm)} · في الطريق إلى <bdi dir="ltr">${E(tl[i+1].n)}</bdi>`:`⏸ ${hm(tm)} · متوقف عند <bdi dir="ltr">${E(tl[i].n)}</bdi>`;
 const b=g("rpb");if(b)b.textContent=R.play?"⏸ إيقاف مؤقت":tm>=T[n-1]?"🔁 من البداية":"▶️ إعادة الرحلة";
}
// الرحلة كلها في 40 ثانية على السرعة ×1 (×2 = 20 ثانية، ×4 = 10 ثوانٍ)
function playRP(){
 const R=RP;if(!R)return;const T=R.T,end=T[T.length-1];
 if(R.play){R.play=false;paintRP();return}
 if(R.tm>=end)R.tm=T[0];
 R.play=true;R.last=performance.now();cancelAnimationFrame(R.raf);
 const step=now=>{if(RP!==R||!R.play)return;R.tm+=(now-R.last)*((end-T[0])/40000)*R.sp;R.last=now;if(R.tm>=end){R.tm=end;R.play=false}paintRP();if(R.play)R.raf=requestAnimationFrame(step)};
 R.raf=requestAnimationFrame(step);paintRP();
}
function speedRP(){if(!RP)return;RP.sp=RP.sp===1?2:RP.sp===2?4:1;const b=g("rpx");if(b)b.textContent="السرعة ×"+RP.sp}
function pointM(lat,lng,title,sub,back){
 const p={lat:+lat,lng:+lng};if(!okPt(p))return;
 mapModal(`📍 ${E(title)}`,sub?E(sub):"",back,(L,M)=>{L.marker([p.lat,p.lng],{icon:pin(L,`<div class="tz-s"><b>📍</b></div>`)}).bindPopup(`<b>${E(title)}</b>${sub?"<br>"+E(sub):""}`).addTo(M);return [p]});
}
function legs(list=TR){const m={};list.filter(t=>t.st==="done").forEach(t=>{let p=N(t.start);(Array.isArray(t.stops)?t.stops:[]).filter(s=>s&&s.arr).sort((a,b)=>N(a.arr)-N(b.arr)).forEach(s=>{const l=N(s.arr)-p;p=N(s.arr);if(l>0&&l<864e5)(m[s.brn]=m[s.brn]||[]).push(l)})});const o={};Object.entries(m).forEach(([k,v])=>o[k]=v.reduce((a,b)=>a+b,0)/v.length);return o}
function alerts(){
 const A=[],now=Date.now();
 const fileB=(id,v,l)=>`<button class="bt s" data-flx="fcar" data-id="${E(id)}"${v?` data-v="${v}"`:""} type="button">${l||"افتح ملف السيارة"}</button>`,trB=id=>`<button class="bt s" data-fl="trd" data-id="${E(id)}" type="button">تفاصيل الرحلة</button>`;
 CARS.forEach(c=>{
  const odo=odoNow(c.id),due=N(c.oilLast)+N(c.oilEvery||5000);
  if(c.oilEvery&&N(c.oilLast)>=0&&odo>0){const rem=due-odo,s=`العداد ${fmt(odo)} كم · آخر تغيير عند ${fmt(N(c.oilLast))}`;
   if(rem<=0)A.push({c:"r",h:`<span data-notr>${E(c.name)}</span>: ${rem?`تغيير الزيت متأخر ${fmt(-rem)} كم`:"حان موعد تغيير الزيت"}`,s,b:fileB(c.id)});
   else if(rem<=500)A.push({c:"a",h:`<span data-notr>${E(c.name)}</span>: تبقّى ${fmt(rem)} كم على تغيير الزيت`,s,b:fileB(c.id)})}
  [["insExp","التأمين"],["licExp","رخصة السيارة"]].forEach(([k,n])=>{if(c[k]){const d=Math.ceil((new Date(c[k]).getTime()-now)/864e5),s=`<bdi dir="ltr">${E(c[k])}</bdi>`;
   if(d<0)A.push({c:"r",h:`<span data-notr>${E(c.name)}</span>: ${n} منتهٍ منذ ${-d} يوم`,s,b:fileB(c.id)});else if(d<=30)A.push({c:"a",h:`<span data-notr>${E(c.name)}</span>: ${n} ينتهي بعد ${d} يوم`,s,b:fileB(c.id)})}});
 });
 OIL.forEach(o=>A.push({c:"a",h:`<span data-notr>${E(o.drvn||o.drv)}</span> أبلغ بتغيير زيت <span data-notr>${E(o.carn||o.car)}</span>${o.img?" ومعه فاتورة":""}`,s:`عند ${fmt(N(o.odo))} كم${o.cost!=null?` · ${fmt(N(o.cost))} ريالاً`:""}${o.dt?` · <bdi dir="ltr">${E(o.dt)}</bdi>`:""}`,b:fileB(o.car,"","راجع وسجّل")}));
 OFXQ.forEach(q=>A.push({c:"a",h:`<span data-notr>${E(q.drvn||q.drv)}</span> يطلب تصحيح عداد <span data-notr>${E(q.carn||q.car)}</span>`,s:`القراءة المكتوبة ${fmt(N(q.old))} · القراءة الصحيحة ${fmt(N(q.v))}`,b:fileB(q.car,"odo","راجع الطلب")}));
 TR.filter(t=>t.st==="active").forEach(t=>{if(now-N(t.start)>10*36e5)A.push({c:"r",h:`رحلة <span data-notr>${E(t.drvn)}</span> مفتوحة منذ ${dur(now-N(t.start))}`,s:`بدأت الرحلة <bdi dir="ltr">${dk(t.start)}</bdi> ${hm(t.start)} ولم تُنهَ`,b:trB(t.id)})});
 // (12 نوفمبر 2026) المقارنة بآخر رحلة قبلها فقط، وتنبيه واحد لكل سيارة (الأحدث). الرحلات الخارجية (car:"ext") بلا عداد
 const byC={},odoA={};TR.filter(t=>t.st==="done"&&t.car!=="ext").sort((a,b)=>N(a.start)-N(b.start)).forEach(t=>{const p=byC[t.car];if(p!==undefined&&N(t.odo0)<p-1)odoA[t.car]={c:"a",h:`<span data-notr>${E(t.drvn)}</span>: عداد بداية رحلة أقل من نهاية الرحلة التي قبلها`,s:`بداية الرحلة ${fmt(t.odo0)} · نهاية السابقة ${fmt(p)}`,b:fileB(t.car,"odo","راجع قراءات العداد")};else if(odoA[t.car]&&N(t.odo0)>=p-1)delete odoA[t.car];byC[t.car]=N(t.odo1)});
 Object.values(odoA).forEach(a=>A.push(a));
 // رحلة قصيرة بالعداد أطول بكثير من المعتاد لنفس المشوار (آخر يومين): نقارن بباقي المرات، و3 مرات على الأقل
 const op=odoPairs(),nm=brNames(),lb=c=>c==="WH"?"المستودع":(nm[c]||c);
 TR.filter(t=>now-N(t.start)<2*864e5).forEach(t=>{const {leg,from}=odoLegs(t);(t.stops||[]).forEach(s=>{const k=leg[s.rid];if(k===undefined)return;const av=op[from[s.rid]+">"+bc(s.brn)];
  const on=av?av.n-(t.st==="done"?1:0):0,oa=on>0?(av.km*av.n-(t.st==="done"?k:0))/on:0;
  if(on>=3&&k>Math.max(oa*2,oa+10))A.push({c:"a",h:`<span data-notr>${E(t.drvn)}</span>: رحلة قصيرة قطعت ${fmt(k)} كم بالعداد، والمعتاد ~${fmt(Math.round(oa))} كم`,s:`<bdi dir="ltr">${E(lb(from[s.rid]))} → ${E(lb(bc(s.brn)))}</bdi>`,b:trB(t.id)})})});
 // 📍 تسليمات بعيدة عن الفرع في آخر 7 أيام (أحدث 5)
 const far=[];TR.filter(t=>now-N(t.start)<7*864e5).forEach(t=>(t.stops||[]).forEach(st=>{const x=farOf(st,t.id);if(x&&x.km)far.push({t,st,k:x.km})}));
 far.sort((a,b)=>N(b.st.arr)-N(a.st.arr)).slice(0,5).forEach(({t,st,k})=>A.push({c:"a",h:`<span data-notr>${E(t.drvn)}</span> سجّل تسليم <bdi dir="ltr" data-notr>${E(st.brn)}</bdi> على بعد ${farTxt(k)} من موقع الفرع`,s:`<bdi dir="ltr">${dk(st.arr)}</bdi> ${hm(st.arr)} · تحقّق مع الفرع من الاستلام فعلاً`,b:`<a class="bt s" href="#" data-fl="pmap" data-id="${E(t.id)}" data-lat="${N(st.lat)}" data-lng="${N(st.lng)}" data-t="${E("موقع التسليم: "+st.brn)}" data-s="${E(t.drvn+" · "+hm(st.arr))}">📍 المكان</a>`}));
 return A.slice(-14);
}
// ---------- 🧭 (v580) الصفحات الأربع (اليوم · السيارات · السائقون · التقارير) + صفحة السيارات وملف السيارة ----------
const FTS=[["day","اليوم"],["cars","السيارات"],["drv","السائقون"],["rep","التقارير"]];
let FT=(()=>{try{const v=sessionStorage.getItem("fl_tab");return FTS.some(x=>x[0]===v)?v:"day"}catch(e){return "day"}})(),FC="",FCT="oil";
let OFXQ=[],pX=null;// ✏️ طلبات السائقين تصحيح قراءة عداد (بانتظار المدير)
function flTabs(nA){return `<div class="flx-tabs">${FTS.map(([k,l])=>`<button type="button" class="${k===FT?"on":""}" data-flx="ftab" data-v="${k}">${l}${k==="day"&&nA?`<i>${nA}</i>`:""}</button>`).join("")}</div>`}
const odoNow=id=>{let m=odoOf(id);TR.forEach(t=>{if(t.car===id)(t.stops||[]).forEach(s=>{m=Math.max(m,N(s.odo))})});return m};
const daysTo=d=>{const t=d?new Date(d).getTime():NaN;return isFinite(t)?Math.ceil((t-Date.now())/864e5):null};
function docTxt(d){const n=daysTo(d);if(n===null)return '<span class="off">—</span>';if(n<0)return `<b class="flx-rd">منتهٍ منذ ${-n} يوماً</b>`;if(n<=30)return `<b class="flx-am">ينتهي بعد ${n} يوماً</b>`;return `<b><bdi dir="ltr">${E(d)}</bdi></b>`}
function oilOf(c,odo){const ev=N(c.oilEvery||5000),last=N(c.oilLast);if(!(odo>0))return null;const due=last+ev,rem=due-odo;return {due,rem,pct:Math.max(3,Math.min(100,Math.round((odo-last)/ev*100))),cl:rem<=0?"flx-rd":rem<=500?"flx-am":"flx-ok",tx:rem===0?"حان موعد تغيير الزيت":rem<0?`تغيير الزيت متأخر ${fmt(-rem)} كم`:`باقي ${fmt(rem)} كم على تغيير الزيت`}}
const carTrip=id=>TR.find(t=>t.st==="active"&&t.car===id);
const carChip=c=>{const t=carTrip(c.id);return t?`<span class="flx-chip tl"><span>على الطريق</span> · <span data-notr>${E(t.drvn||"")}</span></span>`:'<span class="flx-chip">في المستودع</span>'};
const fxLabel=q=>{const t=TR.find(x=>x.id===q.trip),k=String(q.k||"");if(k==="0")return "بداية الرحلة";if(k==="1")return "نهاية الرحلة";const s=t&&(t.stops||[]).find(x=>"s"+x.rid===k);return "تسليم"+(s?" "+E(s.brn||""):"")};
function fxBan(list){return list.slice().sort((a,b)=>N(a.ts)-N(b.ts)).map(q=>`<div class="flx-ban"><div><b>✏️ ${E(q.drvn||q.drv)} يطلب تصحيح عداد ${E(q.carn||q.car)}</b> · ${fxLabel(q)}: القراءة المكتوبة <b>${fmt(N(q.old))}</b> · القراءة الصحيحة <b>${fmt(N(q.v))}</b>${q.note?` · <span data-notr>${E(q.note)}</span>`:""}</div>${X.admin&&!X.view?`<button class="bt s p" data-fl="fxok" data-id="${E(q.id)}" type="button">وافق وصحّح</button><button class="bt s" data-fl="fxno" data-id="${E(q.id)}" type="button">ارفض</button>`:'<span class="off">بانتظار المدير</span>'}</div>`).join("")}
function carCard(c){
 const s=carStat(c),odo=odoNow(c.id),o=oilOf(c,odo),po=OIL.filter(x=>x.car===c.id).length;
 return `<div class="flx-car"><div class="flx-hd"><div><h4 data-notr>${E(c.name)}</h4><small><bdi dir="ltr" data-notr>${E(c.plate||"")}</bdi></small></div><span class="flx-sp"></span>${carChip(c)}</div>
 <div class="flx-odo">${odo?fmt(odo):"—"} <small>كم</small></div>${o?`<div class="flx-bar ${o.cl}"><b style="width:${o.pct}%"></b></div><div class="flx-st ${o.cl}">${o.tx}</div>`:'<div class="flx-st off">لا توجد قراءة عداد بعد</div>'}
 ${po?`<div class="flx-st flx-am">🛢 بلاغ تغيير زيت ينتظر التسجيل</div>`:""}
 <div class="flx-kv"><span>التأمين</span>${docTxt(c.insExp)}</div><div class="flx-kv"><span>رخصة السير</span>${docTxt(c.licExp)}</div>
 <div class="flx-kv"><span>هذا الشهر</span><b>${fmt(s.km)} كم${s.kmpl?` · ${s.kmpl.toFixed(1)} كم/لتر`:""}</b></div>
 <div class="flx-ft"><button class="bt s p" data-flx="fcar" data-id="${E(c.id)}" type="button">افتح الملف</button><button class="bt s" data-fl="fuel" data-id="${E(c.id)}" type="button">سجّل بنزيناً</button></div></div>`;
}
function carsPage(){
 const c=FC?CARS.find(x=>x.id===FC):null;if(c)return carFile(c);FC="";
 const soon=CARS.filter(x=>{const o=oilOf(x,odoNow(x.id));return o&&o.rem<=500}).length;
 return `${fxBan(OFXQ)}<div class="fl2"><h3 class="sub" style="margin:0">السيارات</h3><span class="off">${CARS.length} · ${soon?`${soon} تحتاج تغيير زيت قريباً`:"لا سيارة تحتاج تغيير زيت الآن"}</span>${X.admin?'<button class="bt s" data-fl="car" type="button" style="margin-inline-start:auto">➕ إضافة سيارة</button>':""}</div>
 ${CARS.length?`<div class="flx-cars">${CARS.map(carCard).join("")}</div>`:'<div class="pan off" style="text-align:center;padding:26px">أضف السيارات من زر "إضافة سيارة"</div>'}`;
}
function odoLog(c){
 const L=[];TR.forEach(t=>{if(t.car!==c.id)return;L.push({ts:N(t.start),v:N(t.odo0),l:"بداية رحلة",w:t.drvn,id:t.id});(t.stops||[]).forEach(s=>{if(s.arr&&N(s.odo)>0)L.push({ts:N(s.arr),v:N(s.odo),l:"تسليم",w:(s.brn||"")+" · "+(t.drvn||""),id:t.id})});if(t.st==="done")L.push({ts:N(t.end),v:N(t.odo1),l:"نهاية رحلة",w:t.drvn,id:t.id})});
 FU.forEach(f=>{if(f.car===c.id&&N(f.odo)>0)L.push({ts:N(f.ts),v:N(f.odo),l:"تعبئة بنزين",w:f.drvn||""})});
 L.sort((a,b)=>a.ts-b.ts);L.forEach((x,i)=>{x.d=i?x.v-L[i-1].v:null});return L.reverse().slice(0,60);
}
function carFile(c){
 const s=carStat(c),odo=odoNow(c.id),o=oilOf(c,odo),oh=ohStat(c),ro=X.view,adm=X.admin&&!ro;
 const tr=TR.filter(t=>t.car===c.id).sort((a,b)=>N(b.start)-N(a.start)),fu=FU.filter(f=>f.car===c.id).sort((a,b)=>N(b.ts)-N(a.ts));
 const km30=tr.filter(t=>t.st==="done"&&Date.now()-N(t.start)<30*864e5).reduce((a,t)=>a+Math.max(0,N(t.odo1)-N(t.odo0)),0),kpd=km30/30;
 const pend=OIL.filter(x=>x.car===c.id),fx=OFXQ.filter(x=>x.car===c.id),fixes=tr.filter(t=>t.ofx);
 const TB=[["oil","الزيت"],["fuel","البنزين"],["trips","الرحلات"],["odo","قراءات العداد"]];if(!TB.some(x=>x[0]===FCT))FCT="oil";
 let body="";
 if(FCT==="oil")body=`${pend.map(p=>`<div class="flx-ban"><div><b>بلاغ من ${E(p.drvn||p.drv)} ${adm?"ينتظر تسجيلك":"ينتظر تسجيل المدير"}</b> · غيّر الزيت <bdi dir="ltr" style="white-space:nowrap">${E(p.dt||"")}</bdi> عند ${fmt(N(p.odo))} كم${p.cost!=null?` · ${fmt(N(p.cost))} ريالاً`:""}${p.note?` · <span data-notr>${E(p.note)}</span>`:""}</div>${p.img?`<button class="bt s" data-fl="oilv" data-id="${E(p.id)}" type="button">📎 الفاتورة</button>`:'<span class="off">بلا فاتورة</span>'}${adm?`<button class="bt s p" data-fl="oilok" data-id="${E(p.id)}" type="button">سجّل التغيير</button><button class="bt s" data-fl="oilno" data-id="${E(p.id)}" type="button">ارفض</button>`:""}</div>`).join("")}
  <div class="tw"><table><thead><tr><th>التاريخ</th><th>العداد</th><th>منذ السابق</th><th class="flx-hm">المبلغ</th><th class="flx-hm">من غيّره</th><th>الفاتورة</th></tr></thead><tbody>${oh.rows.slice().reverse().map(r=>`<tr><td style="white-space:nowrap"><bdi dir="ltr">${E(r.dt||"")}</bdi></td><td><b>${fmt(N(r.odo))}</b></td><td>${r.gap==null?'<span class="off">أول تسجيل</span>':`${fmt(r.gap)} كم${r.late?` · <b class="flx-rd">متأخر ${fmt(r.late)}</b>`:""}`}</td><td class="flx-hm">${r.c!=null?fmt(N(r.c)):"—"}</td><td class="flx-hm">${r.s==="d"?`<span data-notr>${E(r.d||"")}</span>`:'<span class="off">من تعديل السيارة</span>'}</td><td style="white-space:nowrap">${r.oid&&r.im!==0?`<button class="bt s" data-fl="oilv" data-id="${E(r.oid)}" type="button">📎 عرض</button>`:'<span class="off">بلا فاتورة</span>'}</td></tr>`).join("")||'<tr><td colspan="6" class="off" style="text-align:center;padding:20px">لا يوجد تغيير زيت مسجّل لهذه السيارة بعد</td></tr>'}</tbody></table></div>
  ${oh.n?`<p class="flx-note">${oh.n} تغييرات مسجّلة${oh.avg!=null?` · المتوسط ${fmt(oh.avg)} كم بين تغييرين`:""} · التكلفة هذه السنة ${fmt(oh.cy)} ريالاً <a href="#" data-fl="ohx" data-id="${E(c.id)}">⬇️ إكسل</a></p>`:""}`;
 else if(FCT==="fuel")body=`<div class="tw"><table><thead><tr><th>التاريخ</th><th class="flx-hm">السائق</th><th>اللترات</th><th>المبلغ</th><th>العداد</th><th class="flx-hm">ممتلئ</th>${adm?"<th></th>":""}</tr></thead><tbody>${fu.slice(0,60).map(f=>`<tr><td style="white-space:nowrap"><bdi dir="ltr">${E(f.dt||"")}</bdi></td><td class="flx-hm" data-notr>${E(f.drvn||"")}</td><td>${fmt(f.liters)}</td><td>${fmt(f.cost)}</td><td>${fmt(f.odo)}</td><td class="flx-hm">${f.full?"✔":""}</td>${adm?`<td><button class="bt s" data-fl="fx" data-id="${E(f.id)}" type="button">حذف</button></td>`:""}</tr>`).join("")||'<tr><td colspan="7" class="off" style="text-align:center;padding:20px">لا توجد تعبئات مسجّلة</td></tr>'}</tbody></table></div>
  <p class="flx-note">هذا الشهر: ${fmt(s.fl)} لتر · ${fmt(s.fc)} ريالاً${ro?"":` <a href="#" data-fl="fuel" data-id="${E(c.id)}">سجّل بنزيناً</a>`}</p>`;
 else if(FCT==="trips")body=`<div class="tw"><table><thead><tr><th>اليوم</th><th>السائق</th><th class="flx-hm">الوقت</th><th>كم</th><th>التسليمات</th><th></th></tr></thead><tbody>${tr.slice(0,40).map(t=>{const st=Array.isArray(t.stops)?t.stops:[];return `<tr><td style="white-space:nowrap"><bdi dir="ltr">${dk(t.start)}</bdi></td><td data-notr>${E(t.drvn||"")}</td><td class="flx-hm" style="white-space:nowrap">${hm(t.start)} ← ${t.end?hm(t.end):'<span class="flx-chip tl">جارية</span>'}</td><td>${t.st==="done"?fmt(Math.max(0,N(t.odo1)-N(t.odo0))):"—"}</td><td>${st.filter(x=>x.arr).length} / ${st.length}</td><td><button class="bt s" data-fl="trd" data-id="${E(t.id)}" type="button">تفاصيل</button></td></tr>`}).join("")||'<tr><td colspan="6" class="off" style="text-align:center;padding:20px">لا توجد رحلات لهذه السيارة في آخر شهرين</td></tr>'}</tbody></table></div>`;
 else body=`${fxBan(fx)}<div class="tw"><table><thead><tr><th>الوقت</th><th>القراءة</th><th>الفرق</th><th>المصدر</th></tr></thead><tbody>${odoLog(c).map(x=>`<tr><td style="white-space:nowrap"><bdi dir="ltr">${dk(x.ts)}</bdi> ${hm(x.ts)}</td><td><b>${fmt(x.v)}</b></td><td>${x.d==null?"—":x.d<0?`<b class="flx-rd"><bdi dir="ltr">${fmt(x.d)}</bdi> · أقل من السابقة</b>`:`<bdi dir="ltr">+${fmt(x.d)}</bdi>`}</td><td><span>${x.l}</span>${x.w?` <span class="off" data-notr>${E(x.w)}</span>`:""}</td></tr>`).join("")||'<tr><td colspan="4" class="off" style="text-align:center;padding:20px">لا توجد قراءات بعد</td></tr>'}</tbody></table></div>
  <p class="flx-note">آخر 60 قراءة من الرحلات والبنزين. القراءة الخاطئة تُصحَّح من «تفاصيل» الرحلة ← «تصحيح العداد».</p>`;
 return `<a class="flx-back" href="#" data-flx="fcar" data-id="">→ كل السيارات</a>
 <div class="flx-hd" style="align-items:center"><h3 class="sub" style="margin:0"><span data-notr>${E(c.name)}</span> <small class="off" style="display:inline;font-size:14px;font-weight:500"><bdi dir="ltr" data-notr>${E(c.plate||"")}</bdi></small></h3>${carChip(c)}<span class="flx-sp"></span>${X.admin?`<button class="bt s" data-fl="car" data-id="${E(c.id)}" type="button">تعديل بيانات السيارة</button>`:""}</div>
 <div class="flx-nums"><div class="flx-num"><b>${odo?fmt(odo):"—"}</b><span>العداد الآن (كم)</span></div><div class="flx-num"><b>${fmt(s.km)}</b><span>كم هذا الشهر</span></div><div class="flx-num"><b>${s.kmpl?s.kmpl.toFixed(1):"—"}</b><span>كم لكل لتر</span></div><div class="flx-num"><b>${s.cpk!==null?s.cpk.toFixed(2):"—"}</b><span>تكلفة الكيلومتر (ريال)</span></div></div>
 <div class="flx-g2"><div class="flx-car"><div class="flx-sub">${TB.map(([k,l])=>`<button type="button" class="${k===FCT?"on":""}" data-flx="fct" data-v="${k}">${l}${k==="oil"&&pend.length||k==="odo"&&fx.length?" •":""}</button>`).join("")}</div>${body}</div>
 <div class="flx-side"><div class="flx-car"><h4 style="margin:0">تغيير الزيت القادم</h4>${o?`<div class="flx-odo" style="font-size:24px">${fmt(o.due)} <small>كم</small></div><div class="flx-bar ${o.cl}"><b style="width:${o.pct}%"></b></div><div class="flx-st ${o.cl}">${o.tx}${o.rem>0&&kpd>1?` · نحو ${Math.max(1,Math.ceil(o.rem/kpd))} يوماً بمعدل سيرها`:""}</div>`:'<p class="flx-note">لا توجد قراءة عداد بعد</p>'}<p class="flx-note">كل ${fmt(N(c.oilEvery||5000))} كم من آخر تغيير (${fmt(N(c.oilLast))})</p></div>
 <div class="flx-car"><h4 style="margin:0 0 6px">المستندات</h4><div class="flx-kv" style="border-top:0"><span>التأمين</span>${docTxt(c.insExp)}</div><div class="flx-kv"><span>رخصة السير</span>${docTxt(c.licExp)}</div>${s.oth>0?`<div class="flx-kv"><span>مصاريف أخرى هذا الشهر</span><b>${fmt(s.oth)}</b></div>`:""}</div>
 ${fixes.length?`<div class="flx-car"><h4 style="margin:0 0 6px">تصحيحات العداد</h4>${fixes.slice(0,8).map((t,i)=>`<div class="flx-kv"${i?"":' style="border-top:0"'}><span><bdi dir="ltr">${dk(t.ofx.at)}</bdi> · <span data-notr>${E(t.ofx.why||"")}</span> · <span data-notr>${E(t.ofx.n||"")}</span></span><a href="#" data-fl="trd" data-id="${E(t.id)}">تفاصيل</a></div>`).join("")}</div>`:""}</div></div>`;
}
// ---------- ☀️ (v581) صفحة «اليوم» الجديدة: مطلوب منك الآن · على الطريق الآن · الخريطة بالجانب ----------
function needRow(a){return `<div class="flx-need"><i class="flx-nd ${a.c||""}"></i><div><b>${a.h}</b>${a.s?`<small>${a.s}</small>`:""}</div>${a.b||""}</div>`}
function tripCard(t,pp){
 const st=Array.isArray(t.stops)?t.stops:[],ol=odoLegs(t).leg,done=st.filter(s=>s.arr).length,RQ=X.R();let p=N(t.start),prev="WH",nxt=null,nxtT="";
 const cells=st.map((s,si)=>{const c=bc(s.brn);let cls="",sub="",ex="";
  if(s.arr){const l=N(s.arr)-p;p=N(s.arr);prev=c;cls="d";sub=`✔ ${hm(s.arr)} · ${dur(l)}${ol[s.rid]!==undefined?" · "+fmt(ol[s.rid])+" كم":""}${farTag(s,t.id)}`}
  else{
   // الوقت المتوقع الأحدث: الذي على الطلب (تطبيق السائق يحدّثه وهو ماشٍ)، وإلا المحسوب من الرحلات السابقة
   const rq=RQ.find(r=>r.id===s.rid),eta=N(rq&&rq.eta)||N(s.eta),a=legMs(prev,c,pp);if(a&&!eta)p+=a;prev=c;const tm=eta?hm(eta):a?hm(p):"";
   if(!nxt){nxt=s;nxtT=tm;cls="n"}
   sub=`${tm?"متوقع ~"+tm:"لم يصل بعد"}${rq&&N(rq.near)>N(rq.dep)?" · 🔔 قرب":""}`;
   ex=`${st.filter(x=>x.rid===s.rid).length>1?' <span class="flx-rd">(مكرّرة)</span>':""}${X.admin&&!X.view?`<button type="button" class="st-x" data-fl="tsrm" data-id="${E(t.id)}" data-rid="${E(s.rid)}" data-i="${si}" title="إزالة هذه التوصيلة من الرحلة" aria-label="إزالة ${E(s.brn)} من الرحلة">✕</button>`:""}`}
  return `<div class="flx-stp ${cls}"><i></i><b>${s.x?"🧭 ":""}<bdi dir="ltr" data-notr>${E(s.brn)}</bdi>${ex}</b><small>${sub}</small></div>`}).join("");
 const sum=!st.length?"لا توصيلات في هذه الرحلة":`سلّم ${done} من ${st.length}${nxt?` · المحطة التالية <b><bdi dir="ltr" data-notr>${E(nxt.brn)}</bdi></b>${nxtT?` · متوقع ~${nxtT}`:""}`:st.length?" · أنهى كل التوصيلات ولم يُنهِ الرحلة بعد":""}`;
 return `<div class="flx-trip"><div class="flx-hd" style="align-items:center"><span class="flx-av" data-notr>${E((String(t.drvn||"").match(/[\u0621-\u064AA-Za-z]/)||["؟"])[0])}</span><div><h4 data-notr>${E(t.drvn)}</h4><small><span data-notr>${E(t.carn)}</span> · بدأ ${hm(t.start)} · منذ ${dur(Date.now()-N(t.start))}</small></div><span class="flx-sp"></span>${t.ext?`<span class="pill" style="background:#f2e5ee;color:#3d7cc9">${t.ext.t==="ship"?"🚚 شركة شحن":"🚐 خارجي"}${N(t.ext.cost)?" · "+fmt(t.ext.cost):""}</span>`:""}<span data-sig="${E(t.id)}">${sigPill(t)}</span></div>
 ${st.length?`<div class="flx-stps">${cells}</div>`:""}
 <div class="flx-tsum">${sum}${okPt(t.loc)?` · <a href="#" data-fl="tmap" data-id="${E(t.id)}">📍 مكانه (${ago(t.loc.ts)})</a>`:" · <span>لا يوجد موقع مسجّل بعد</span>"}</div>
 <div class="fl2" style="margin:10px 0 0">${t.ext?telBtn({phone:t.ext.ph})+`<button class="bt s g" data-fl="xlink" data-id="${E(t.id)}" type="button">🔗 رابط السائق</button>${xcoBtn(t,"s")}`:telBtn(DRV.find(d=>d.id===t.drv))}<button class="bt s" data-fl="trd" data-id="${E(t.id)}" type="button">تفاصيل</button>${hasMap(t)?`<button class="bt s" data-fl="tmap" data-id="${E(t.id)}" type="button">🗺 خريطة</button>`:""}<button class="bt s r" data-fl="tend" data-id="${E(t.id)}" type="button">⏹ إنهاء الرحلة من المستودع</button></div></div>`;
}
// التوصيلات المفتوحة التي لم يُعيَّن لها سائق (أول سطر في «مطلوب منك الآن»؛ لا تدخل عدّاد القائمة الجانبية)
function unNeed(openR){const un=openR.filter(r=>!(r.asg&&r.asg.drv));if(!un.length)return null;
 return {c:"r",h:`توصيلات بانتظار تعيين سائق: ${un.length}`,s:`أقدمها منذ ${(ms=>ms>48*36e5?Math.floor(ms/864e5)+" يوماً":dur(ms))(Date.now()-N(un[0].ts))} · <bdi dir="ltr" data-notr>${E(un[0].brn)}</bdi>`,b:'<button class="bt s p" data-flx="goasg" type="button">عيّن الآن</button>'}}
function dayTop(A,act,openR,pp){
 const u=unNeed(openR),L=u?[u].concat(A):A,hasM=!!(act.length||okPt(geoPt("WH"))||Object.keys((GEOD&&GEOD.br)||{}).length);
 if(hasM)setTimeout(attachLive,0);
 return `<div class="flx-day${hasM?"":" flx-one"}${hasM&&mbig()?" flx-big":""}"><div class="flx-dl">
 <div class="flx-car"><div class="flx-hd flx-ct"><h4>مطلوب منك الآن</h4>${L.length?`<span class="off">${L.length}</span>`:""}</div>${L.map(needRow).join("")}<div id="flsig">${sigBanner()}</div>${L.length?"":'<p class="flx-nd0 off">لا شيء يحتاج تدخلك الآن.</p>'}</div>
 <div class="flx-car"><div class="flx-hd flx-ct"><h4>على الطريق الآن</h4>${act.length?`<span class="off">${act.length}</span>`:""}</div>${act.length?act.map(t=>tripCard(t,pp)).join(""):'<p class="off" style="margin:0">لا توجد سيارة على الطريق الآن.</p>'}</div>
 </div>${hasM?'<div class="flx-dmap"><div id="flmap-slot"></div></div>':""}</div>`;
}
// ---------- 👷 (v582) صفحة «السائقون»: جدول بأرقام الشهر + ملف السائق بجانبه ----------
let FD="";
const drvTrip=id=>TR.find(t=>t.st==="active"&&t.drv===id);
const drvLast=d=>{const t=drvTrip(d.id);if(t)return lastSig(t)||N(t.start);let m=0;TR.forEach(x=>{if(x.drv===d.id)m=Math.max(m,N(x.end)||N(x.start))});return m};
const drvIni=n=>E((String(n||"").match(/[\u0621-\u064AA-Za-z]/)||["؟"])[0]);
function drvChip(d){if(!d.enabled)return '<span class="flx-chip">معطّل</span>';const t=drvTrip(d.id);return t?(sigOff(t)&&!noTrack(t)?'<span class="flx-chip am">على الطريق · بلا إشارة</span>':'<span class="flx-chip tl">على الطريق</span>'):'<span class="flx-chip">في المستودع</span>'}
function drvFile(d,r){
 const t=drvTrip(d.id),st=t&&Array.isArray(t.stops)?t.stops:[],ls=drvLast(d),oilP=OIL.filter(o=>o.drv===d.id).length,fxP=OFXQ.filter(q=>q.drv===d.id).length,fx=TR.filter(x=>x.drv===d.id&&x.ofx).length;
 const last=TR.filter(x=>x.drv===d.id).sort((a,b)=>N(b.start)-N(a.start)).slice(0,6);
 return `<div class="flx-car" id="flx-dfile"><div class="flx-hd" style="align-items:center"><span class="flx-av" data-notr>${drvIni(d.name)}</span><div><h4 data-notr>${E(d.name)}</h4><small>اسم الدخول <bdi dir="ltr" data-notr>${E(d.id)}</bdi>${d.phone?` · <bdi dir="ltr" data-notr>${E(d.phone)}</bdi>`:""}</small></div><span class="flx-sp"></span>${drvChip(d)}</div>
 <div class="flx-kv" style="margin-top:10px"><span>رحلته الآن</span><b>${t?`<span data-notr>${E(t.carn||"")}</span> · سلّم ${st.filter(s=>s.arr).length} من ${st.length} <a href="#" data-fl="trd" data-id="${E(t.id)}">تفاصيل</a>`:"لا رحلة الآن"}</b></div>
 <div class="flx-kv"><span>آخر ظهور</span><b>${ls?ago(ls):"—"}</b></div>
 <div class="flx-kv"><span>التتبع في الخلفية</span>${d.gps?'<b class="flx-ok">مفعّل</b>':'<b class="off">غير مفعّل</b>'}</div>
 <div class="flx-kv"><span>هذا الشهر</span><b>${N(r.trips)} رحلة · ${fmt(N(r.km))} كم · ${N(r.del)} توصيلة</b></div>
 <div class="flx-kv"><span>متوسط الدقائق لكل توصيلة</span><b>${r.avg!=null?Math.round(r.avg):"—"}</b></div>
 <div class="flx-kv"><span>لم تُسلَّم هذا الشهر</span>${r.miss?`<b class="flx-rd">${r.miss}</b>`:"<b>0</b>"}</div>
 <div class="flx-kv"><span>إثبات التسليم</span><b>${r.pod!=null?Math.round(r.pod*100)+"%":"—"}</b></div>
 ${oilP?`<div class="flx-kv"><span>بلاغات الزيت المنتظرة</span><b class="flx-am">${oilP}</b></div>`:""}
 ${fxP||fx?`<div class="flx-kv"><span>تصحيحات العداد</span><b>${fx}${fxP?` · <span class="flx-am">طلب ينتظر: ${fxP}</span>`:""}</b></div>`:""}
 <div class="flx-kv"><span>كلمة المرور</span><span>${PW[d.id]?`<span class="pin" data-fpw="${E(d.id)}">••••••••</span> <button class="bt s" data-fl="spw" data-id="${E(d.id)}" type="button">إظهار</button>`:'<span class="off" title="كلمة المرور لا تُحفظ: تظهر مرة واحدة بعد الإنشاء أو التغيير">لا تُحفظ</span>'}</span></div>
 <div class="fl2" style="margin:12px 0 0">${telBtn(d)}${X.admin?`<button class="bt s ${d.gps?"g":""}" data-fl="gps" data-id="${E(d.id)}" type="button" title="تتبع السائق في الخلفية">📡 التتبع${d.gps?" ✓":""}</button><button class="bt s" data-fl="dwa" data-id="${E(d.id)}" type="button">📲 واتساب</button><button class="bt s" data-fl="dedit" data-id="${E(d.id)}" type="button">تعديل</button><button class="bt s" data-fl="dtg" data-id="${E(d.id)}" type="button">${d.enabled?"تعطيل":"تفعيل"}</button><button class="bt s" data-fl="dpw" data-id="${E(d.id)}" type="button">كلمة مرور جديدة</button><button class="bt s" data-fl="dcp" data-id="${E(d.id)}" type="button">نسخ رسالة</button>`:""}</div></div>
 <div class="flx-car"><h4 style="margin:0 0 6px">آخر رحلاته</h4>${last.length?last.map((x,i)=>{const s=Array.isArray(x.stops)?x.stops:[];return `<div class="flx-kv"${i?"":' style="border-top:0"'}><span><bdi dir="ltr">${dk(x.start)}</bdi> ${hm(x.start)} · <span data-notr>${E(x.carn||"")}</span> · ${x.st==="done"?fmt(Math.max(0,N(x.odo1)-N(x.odo0)))+" كم":"جارية"} · ${s.filter(y=>y.arr).length}/${s.length}</span><a href="#" data-fl="trd" data-id="${E(x.id)}">تفاصيل</a></div>`}).join(""):'<p class="flx-note" style="margin:0">لا توجد رحلات في آخر شهرين</p>'}</div>`;
}
function drvPage(){
 const mo=dk(Date.now()).slice(0,7),by={};drvStats(mo).forEach(r=>by[r.d.id]=r);
 if(!FD||!DRV.some(d=>d.id===FD)){const a=DRV.find(d=>drvTrip(d.id))||DRV.find(d=>d.enabled)||DRV[0];FD=a?a.id:""}
 const cur=DRV.find(d=>d.id===FD);
 const rows=DRV.map(d=>{const r=by[d.id]||{},t=drvTrip(d.id),ls=drvLast(d);
  return `<tr class="flx-dr${d.id===FD?" on":""}" data-flx="fdrv" data-id="${E(d.id)}"><td><div class="flx-dn"><span class="flx-av" data-notr>${drvIni(d.name)}</span><b data-notr>${E(d.name)}</b></div></td><td>${drvChip(d)}</td><td class="flx-hm" data-notr>${t?E(t.carn||""):"—"}</td><td>${N(r.trips)}</td><td>${fmt(N(r.km))}</td><td class="flx-hm">${r.avg!=null?Math.round(r.avg):"—"}</td><td class="flx-hm">${r.miss?`<b class="flx-rd">${r.miss}</b>`:0}</td><td class="flx-hm" style="white-space:nowrap">${ls?ago(ls):"—"}</td></tr>`}).join("");
 return `<div class="flx-g2"><div class="flx-car"><div class="flx-hd flx-ct" style="margin-bottom:8px"><h4>السائقون</h4><span class="off">أرقام شهر <bdi dir="ltr">${mo}</bdi></span><span class="flx-sp"></span>${X.admin?'<button class="bt s" data-fl="drv" type="button">➕ إضافة سائق</button>':""}</div>
 <div class="tw"><table><thead><tr><th>السائق</th><th>الآن</th><th class="flx-hm">السيارة</th><th>رحلات الشهر</th><th>كم الشهر</th><th class="flx-hm">دقائق لكل توصيلة</th><th class="flx-hm">لم تُسلَّم</th><th class="flx-hm">آخر ظهور</th></tr></thead><tbody>${rows||'<tr><td colspan="8" class="off" style="text-align:center;padding:20px">لا يوجد سائقون بعد</td></tr>'}</tbody></table></div>
 ${DRV.length?'<p class="flx-note">اضغط على أي سائق ليفتح ملفه.</p>':""}</div>
 <div class="flx-side">${cur?drvFile(cur,by[cur.id]||{}):""}</div></div>`;
}
// ---------- 📊 (v583) صفحة «التقارير»: سؤال جاهز + فترة + سيارة/سائق ← جملة وجدول واحد + إكسل وطباعة ----------
const RQS=[["car","كم مشت كل سيارة وكم صرفت بنزيناً؟","الكيلومترات واللترات وتكلفة الكيلومتر"],["oil","متى تغيير الزيت القادم لكل سيارة؟","وعدد التغييرات وتكلفتها في الفترة"],["drv","كيف كان أداء كل سائق؟","الرحلات والتوصيلات وزمن التسليم"],["br","كم يأخذ الوصول إلى كل فرع؟","متوسط الزمن والمسافة لكل فرع"],["trips","سجل الرحلات كاملاً","كل رحلة بتسليماتها وعدّادها"],["fuel","تعبئات البنزين","كل تعبئة بتاريخها وسائقها"]];
const RQP=[["w","آخر 7 أيام"],["m","هذا الشهر"],["lm","الشهر الماضي"],["3m","آخر 3 أشهر"],["c","فترة أحددها"]];
let RQF=(()=>{try{const o=JSON.parse(sessionStorage.getItem("fl_rq")||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}})(),RQT=new Set(),RQB=false;
const rqSave=()=>{try{sessionStorage.setItem("fl_rq",JSON.stringify(RQF))}catch(e){}};
const rqDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||""))?new Date(s+"T00:00:00").getTime():NaN;
const r2=n=>(Math.round(N(n)*100)/100).toFixed(2);
function rqRange(){
 const d=new Date(),y=d.getFullYear(),mo=d.getMonth(),d0=new Date(y,mo,d.getDate()).getTime(),end=d0+864e5,p=RQF.p||"m";
 if(p==="w")return {a:d0-6*864e5,b:end,l:"آخر 7 أيام"};
 if(p==="lm")return {a:new Date(y,mo-1,1).getTime(),b:new Date(y,mo,1).getTime(),l:"الشهر الماضي"};
 if(p==="3m")return {a:new Date(y,mo-2,1).getTime(),b:end,l:"آخر 3 أشهر"};
 if(p==="c"){let a=rqDay(RQF.a),b=rqDay(RQF.b);if(!isFinite(a))a=new Date(y,mo,1).getTime();if(!isFinite(b))b=d0;if(b<a){const t=a;a=b;b=t}a=Math.max(a,d0-730*864e5);b=Math.min(Math.max(b,a),d0);return {a,b:b+864e5,l:"",c:1}}
 return {a:new Date(y,mo,1).getTime(),b:end,l:"هذا الشهر"};
}
// الفترة السابقة للمقارنة: للأسبوع والشهر الحالي فقط (بياناتهما محمّلة دائماً)
function rqPrev(R){const p=RQF.p||"m";if(p==="w")return {a:R.a-7*864e5,b:R.a};if(p==="m"){const d=new Date(),a=new Date(d.getFullYear(),d.getMonth()-1,1).getTime();return {a,b:Math.min(a+(R.b-R.a),R.a)}}return null}
const rqMonths=R=>{const o=[];let d=new Date(R.a);d=new Date(d.getFullYear(),d.getMonth(),1);while(d.getTime()<R.b&&d.getTime()<liveSince()){o.push(d.toLocaleDateString("en-CA").slice(0,7));d=new Date(d.getFullYear(),d.getMonth()+1,1)}return o};
function rqLoad(R){
 const need=rqMonths(R).filter(m=>!LOADED.has(m)&&!RQT.has(m));
 if(!need.length||RQB)return RQB;
 RQB=true;(async()=>{for(let i=0;i<need.length;i++){RQT.add(need[i]);await loadMonth(need[i])}RQB=false;if(X&&FT==="rep")X.redraw()})();
 return true;
}
function rqSets(R){
 const da=dk(R.a),db=dk(R.b-1),car=RQF.car&&CARS.some(c=>c.id===RQF.car)?RQF.car:"",drv=RQF.drv&&DRV.some(d=>d.id===RQF.drv)?RQF.drv:"";
 const ok=x=>(!car||x.car===car)&&(!drv||x.drv===drv);
 return {da,db,car,drv,ok,tr:TR.filter(t=>N(t.start)>=R.a&&N(t.start)<R.b&&ok(t)),fu:FU.filter(f=>{const s=String(f.dt||dk(f.ts));return s>=da&&s<=db&&ok(f)})};
}
const rqKm=l=>l.reduce((a,t)=>a+(t.st==="done"?Math.max(0,N(t.odo1)-N(t.odo0)):0),0);
const rqCarTd=c=>`<b data-notr>${E(c.name)}</b>${c.plate?`<small class="off" style="display:block" data-notr><bdi dir="ltr">${E(c.plate)}</bdi></small>`:""}`;
function rqBuild(q,S,R){
 const L=R.c?`<span>من</span> <bdi dir="ltr">${S.da}</bdi> <span>إلى</span> <bdi dir="ltr">${S.db}</bdi>`:`<span>${R.l}</span>`;
 if(q==="oil"){
  const cs=CARS.filter(c=>!S.car||c.id===S.car);let late=0,n=0,cost=0,near=null;
  const rows=cs.map(c=>{const odo=odoNow(c.id),o=oilOf(c,odo),ch=ohOf(c).filter(x=>String(x.dt||"")>=S.da&&String(x.dt||"")<=S.db),cc=ch.reduce((a,x)=>a+N(x.c),0);n+=ch.length;cost+=cc;
   if(o){if(o.rem<=0)late++;if(!near||o.rem<near.o.rem)near={c,o}}
   return {s:o?o.rem:9e9,h:[rqCarTd(c),odo?fmt(odo):"—",N(c.oilLast)?fmt(N(c.oilLast)):"—",o?fmt(o.due):"—",o?`<b class="${o.cl}">${o.tx}</b>`:'<span class="off">لا توجد قراءة عداد بعد</span>',ch.length,cc?fmt(cc):"—",`<button class="bt s" data-flx="fcar" data-id="${E(c.id)}" data-v="oil" type="button">السجل والفواتير</button>`],
    x:[c.name,c.plate||"",odo||"",N(c.oilLast)||"",o?o.due:"",o?o.rem:"",ch.length,cc]}}).sort((a,b)=>a.s-b.s);
  const x2=[["السيارة","اللوحة","التاريخ","العداد","المسافة من التغيير السابق","الأيام","متأخر (كم)","المبلغ","من غيّره","سجّله","المصدر"]];
  cs.forEach(c=>ohStat(c).rows.forEach(r=>x2.push([c.name,c.plate||"",r.dt||"",N(r.odo),r.gap==null?"":r.gap,r.days==null?"":r.days,r.late||"",r.c!=null?N(r.c):"",r.s==="d"?r.d||"":"",r.by||"",r.s==="d"?"بلاغ السائق":"تعديل السيارة"])));
  return {t:"تقرير تغيير الزيت",head:[["السيارة"],["العداد الآن",1],["آخر تغيير عند",1],["التغيير القادم عند"],["الباقي على التغيير"],["تغييرات الفترة",1],["تكلفة الفترة",1],["",2]],rows,
   xh:["السيارة","اللوحة","العداد الآن","آخر تغيير عند","التغيير القادم عند","الباقي (كم)","تغييرات الفترة","تكلفة الفترة"],x2:x2.length>1?{name:"Changes",rows:x2}:null,
   say:(late?`<span>سيارات تأخر تغيير زيتها:</span> <b class="flx-rd">${late}</b>`:near?`<span>أقرب تغيير زيت:</span> <b data-notr>${E(near.c.name)}</b> (<span>${near.o.tx}</span>)`:"<span>لا توجد قراءات عداد بعد.</span>")+` · ${L}: <span>تغييرات الزيت</span> <b>${n}</b>${cost?` · <span>التكلفة</span> <b>${fmt(cost)} ريال</b>`:""}`,empty:"لا توجد سيارات بعد"};
 }
 if(q==="drv"){
  const ds=DRV.filter(d=>!S.drv||d.id===S.drv);let top=null,tot=0,mis=0;
  const rows=ds.map(d=>{const tr=S.tr.filter(t=>t.drv===d.id&&t.st==="done"),st=tr.reduce((a,t)=>a.concat(Array.isArray(t.stops)?t.stops:[]),[]),del=st.filter(x=>x.arr),km=rqKm(tr),min=tr.reduce((a,t)=>a+(N(t.end)-N(t.start))/6e4,0),lit=S.fu.filter(f=>f.drv===d.id).reduce((a,f)=>a+N(f.liters),0),miss=st.length-del.length,avg=del.length?Math.round(min/del.length):null,pod=del.length?Math.round(del.filter(x=>x.rcvr).length/del.length*100):null;
   tot+=del.length;mis+=miss;if(del.length&&(!top||del.length>top.n))top={d,n:del.length};
   return {s:-del.length,z:!tr.length&&!d.enabled,h:[`<b data-notr>${E(d.name)}</b>`,tr.length,del.length,miss?`<b class="flx-rd">${miss}</b>`:0,fmt(km),avg!=null?avg:"—",lit?fmt(lit):"—",pod!=null?pod+"%":"—"],x:[d.name,tr.length,del.length,miss,km,avg==null?"":avg,lit,pod==null?"":pod]}}).filter(r=>!r.z).sort((a,b)=>a.s-b.s);
  return {t:"أداء السائقين",head:[["السائق"],["الرحلات المنتهية"],["التوصيلات"],["لم تُسلَّم"],["الكيلومترات المقطوعة",1],["دقائق لكل توصيلة",1],["بنزين (لتر)",1],["إثبات التسليم",1]],rows,xh:["السائق","الرحلات المنتهية","التوصيلات","لم تُسلَّم","الكيلومترات المقطوعة","دقائق لكل توصيلة","بنزين (لتر)","إثبات التسليم %"],
   say:`${L}: <span>إجمالي التوصيلات</span> <b>${tot}</b>${top?` · <span>الأكثر توصيلاً:</span> <b data-notr>${E(top.d.name)}</b> (<b>${top.n}</b>)`:""}${mis?` · <span>توصيلات لم تُسلَّم:</span> <b class="flx-rd">${mis}</b>`:""}`,note:"الدقائق لكل توصيلة = وقت الرحلات المنتهية ÷ عدد التوصيلات المسلَّمة.",empty:"لا يوجد سائقون بعد"};
 }
 if(q==="br"){
  const m={};S.tr.filter(t=>t.st==="done").forEach(t=>{let p=N(t.start),po=N(t.odo0);(Array.isArray(t.stops)?t.stops:[]).filter(s=>s&&s.arr).sort((a,b)=>N(a.arr)-N(b.arr)).forEach(s=>{const l=N(s.arr)-p,o=m[s.brn]=m[s.brn]||{n:0,t:[],k:[]};o.n++;if(l>0&&l<864e5)o.t.push(l);const so=N(s.odo);if(so>0&&po>0&&so>=po&&so-po<500)o.k.push(so-po);p=N(s.arr);if(so>0)po=so})});
  const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  const rows=Object.keys(m).map(k=>{const o=m[k],t=av(o.t),km=av(o.k);return {s:-(t||0),k,t,h:[`<b data-notr><bdi dir="ltr">${E(k)}</bdi></b>`,o.n,t!=null?dur(t):"—",o.t.length?dur(Math.min.apply(null,o.t)):"—",o.t.length?dur(Math.max.apply(null,o.t)):"—",km!=null?fmt(Math.round(km*10)/10):"—"],x:[k,o.n,t!=null?Math.round(t/6e4):"",o.t.length?Math.round(Math.min.apply(null,o.t)/6e4):"",o.t.length?Math.round(Math.max.apply(null,o.t)/6e4):"",km!=null?Math.round(km*10)/10:""]}}).sort((a,b)=>a.s-b.s);
  const wt=rows.filter(r=>r.t!=null),far=wt[0],nr=wt[wt.length-1];
  return {t:"زمن الوصول إلى الفروع",head:[["الفرع"],["عدد التسليمات"],["متوسط زمن الوصول"],["أسرع وصول",1],["أبطأ وصول",1],["متوسط الكيلومترات",1]],rows,xh:["الفرع","عدد التسليمات","متوسط زمن الوصول (دقيقة)","أسرع وصول (دقيقة)","أبطأ وصول (دقيقة)","متوسط الكيلومترات"],
   say:`${L}: ${far?`<span>أطول زمن وصول:</span> <b data-notr><bdi dir="ltr">${E(far.k)}</bdi></b> (<b>${dur(far.t)}</b>)${nr&&nr!==far?` · <span>أقصر زمن وصول:</span> <b data-notr><bdi dir="ltr">${E(nr.k)}</bdi></b> (<b>${dur(nr.t)}</b>)`:""}`:"<span>لا توجد رحلات منتهية في هذه الفترة.</span>"}`,note:"الزمن والمسافة من المحطة السابقة (المستودع أو الفرع الذي قبله في نفس الرحلة) حتى الوصول إلى الفرع، من الرحلات المنتهية.",empty:"لا توجد رحلات منتهية في هذه الفترة"};
 }
 if(q==="trips"){
  const tr=S.tr.slice().sort((a,b)=>N(b.start)-N(a.start));let del=0,all=0;
  const rows=tr.map(t=>{const st=Array.isArray(t.stops)?t.stops:[],d=st.filter(s=>s.arr).length,pcs=st.reduce((a,s)=>a+N(s.pcs),0),km=t.st==="done"?Math.max(0,N(t.odo1)-N(t.odo0)):null;del+=d;all+=st.length;
   return {h:[`<bdi dir="ltr">${dk(t.start)}</bdi>`,`<b data-notr>${E(t.drvn||"")}</b><small class="off" style="display:block" data-notr>${E(t.carn||"")}</small>`,`${hm(t.start)} ← ${t.end?hm(t.end):'<span class="pill go">جارية</span>'}`,t.end?dur(N(t.end)-N(t.start)):dur(Date.now()-N(t.start)),km!=null?fmt(km):"—",`${d}/${st.length} · ${pcs} قطعة`,`<span style="white-space:nowrap"><button class="bt s" data-fl="trd" data-id="${E(t.id)}" type="button">تفاصيل</button>${X.admin?` <button class="bt s" data-fl="trx" data-id="${E(t.id)}" type="button">حذف</button>`:""}</span>`],
    x:[dk(t.start),t.drvn||"",t.carn||"",hm(t.start),t.end?hm(t.end):"",t.end?Math.round((N(t.end)-N(t.start))/6e4):"",N(t.odo0)||"",N(t.odo1)||"",km==null?"":km,d,st.length,pcs,st.map(s=>s.brn+(s.arr?" ("+hm(s.arr)+")":"")).join(" · ")]}});
  return {t:"سجل الرحلات",head:[["التاريخ"],["السائق / السيارة"],["من ← إلى",1],["المدة",1],["كم"],["التسليمات"],["",2]],rows,xh:["التاريخ","السائق","السيارة","بداية الرحلة","نهاية الرحلة","المدة (دقيقة)","عداد البداية","عداد النهاية","كم","سُلّم","عدد التوصيلات","القطع","الفروع"],cap:300,
   say:`${L}: <span>عدد الرحلات</span> <b>${tr.length}</b> · <span>الكيلومترات المقطوعة</span> <b>${fmt(rqKm(tr))}</b> · <span>التسليمات</span> <b>${del}</b> / ${all}`,empty:"لا توجد رحلات في هذه الفترة"};
 }
 if(q==="fuel"){
  const fu=S.fu.slice().sort((a,b)=>N(b.ts)-N(a.ts)),lit=fu.reduce((a,f)=>a+N(f.liters),0),cost=fu.reduce((a,f)=>a+N(f.cost),0);
  const rows=fu.map(f=>({h:[`<bdi dir="ltr">${E(f.dt||"")}</bdi>`,`<span data-notr>${E(f.carn||"")}</span>`,`<span data-notr>${E(f.drvn||"")}</span>`,fmt(f.liters),fmt(f.cost),fmt(f.odo),f.full?"✔":"",X.admin?`<button class="bt s" data-fl="fx" data-id="${E(f.id)}" type="button">حذف</button>`:""],x:[f.dt||"",f.carn||"",f.drvn||"",N(f.liters),N(f.cost),N(f.odo)||"",f.full?"نعم":""]}));
  return {t:"تعبئات البنزين",head:[["التاريخ"],["السيارة"],["السائق",1],["لترات"],["المبلغ"],["العداد",1],["ممتلئ؟",1],["",2]],rows,xh:["التاريخ","السيارة","السائق","لترات","المبلغ","العداد","ممتلئ؟"],cap:300,
   say:`${L}: <span>عدد التعبئات</span> <b>${fu.length}</b> · <span>مجموع اللترات</span> <b>${fmt(lit)}</b> · <span>تكلفة البنزين</span> <b>${fmt(cost)} ريال</b>`,empty:"لا توجد تعبئات بنزين في هذه الفترة"};
 }
 // car
 const done=S.tr.filter(t=>t.st==="done"),P=rqPrev(R),cs=CARS.filter(c=>!S.car||c.id===S.car),led=ledger().filter(e=>e.type==="exp"&&e.cat!=="بنزين"&&e.cat!=="محروقات"&&String(e.dt)>=S.da&&String(e.dt)<=S.db);
 let K=0,C=0,T=0,O=0;
 const rows=cs.map(c=>{const tr=done.filter(t=>t.car===c.id),km=rqKm(tr),fu=S.fu.filter(f=>f.car===c.id),lit=fu.reduce((a,f)=>a+N(f.liters),0),cost=fu.reduce((a,f)=>a+N(f.cost),0),oth=led.filter(e=>e.car===c.id).reduce((a,e)=>a+N(e.amt),0);
  const pk=P?rqKm(TR.filter(t=>t.car===c.id&&N(t.start)>=P.a&&N(t.start)<P.b&&S.ok(t))):null,ch=pk?Math.round((km-pk)/pk*100):null;K+=km;C+=cost;T+=tr.length;O+=oth;
  return {s:-km,oth,h:[rqCarTd(c),tr.length,fmt(km),lit?fmt(lit):"—",cost?fmt(cost):"—",lit>0&&km>0?(km/lit).toFixed(1):"—",cost>0&&km>0?r2(cost/km):"—",oth?fmt(oth):"—",P?(ch==null?"—":`<bdi dir="ltr">${ch>0?"+":""}${ch}%</bdi><small class="off" style="display:block">${fmt(pk)} كم</small>`):""],
   x:[c.name,c.plate||"",tr.length,km,lit,cost,lit>0&&km>0?Math.round(km/lit*10)/10:"",cost>0&&km>0?Number(r2(cost/km)):"",oth,pk==null?"":pk]}}).sort((a,b)=>a.s-b.s);
 const head=[["السيارة"],["عدد الرحلات",1],["الكيلومترات المقطوعة"],["بنزين (لتر)",1],["تكلفة البنزين"],["كم لكل لتر",1],["ريال لكل كم"],["مصاريف أخرى",1],["مقارنة بالفترة السابقة",1]],xh=["السيارة","اللوحة","عدد الرحلات","الكيلومترات المقطوعة","بنزين (لتر)","تكلفة البنزين","كم لكل لتر","ريال لكل كم","مصاريف أخرى","كم الفترة السابقة"];
 const drop=[];if(!O)drop.push(7);if(!P)drop.push(8);
 if(drop.length){rows.forEach(r=>{r.h=r.h.filter((v,i)=>drop.indexOf(i)<0)});}
 return {t:"السيارات والبنزين",head:head.filter((v,i)=>drop.indexOf(i)<0),rows,xh,
  say:`${L}: <span>مشت السيارات</span> <b>${fmt(K)} كم</b> · <span>عدد الرحلات</span> <b>${T}</b>${C?` · <span>تكلفة البنزين</span> <b>${fmt(C)} ريال</b>${K>0?` · <span>تكلفة الكيلومتر</span> <b>${r2(C/K)} ريال</b>`:""}`:""}`,note:"كم لكل لتر هنا تقريبي (كيلومترات الفترة ÷ البنزين المسجَّل فيها)."+(P?" المقارنة بنفس عدد الأيام قبل الفترة.":""),empty:"لا توجد سيارات بعد"};
}
function rqNow(){const R=rqRange(),S=rqSets(R),q=RQS.some(x=>x[0]===RQF.q)?RQF.q:"car";return {R,S,q,B:rqBuild(q,S,R)}}
function repPage(){
 const {R,S,q,B}=rqNow(),busy=rqLoad(R),miss=busy?[]:rqMonths(R).filter(m=>!LOADED.has(m)),p=RQF.p||"m",cap=B.cap&&B.rows.length>B.cap?B.cap:0,rows=cap?B.rows.slice(0,cap):B.rows,td=d0=>new Date(d0).toLocaleDateString("en-CA");
 const sel=(id,cur,all,list)=>`<select id="${id}"><option value="">${all}</option>${list.map(x=>`<option value="${E(x.id)}" ${x.id===cur?"selected":""} data-notr>${E(x.name)}</option>`).join("")}</select>`;
 return `<div class="flx-qs">${RQS.map(x=>`<button class="flx-q${x[0]===q?" on":""}" data-flx="rq" data-v="${x[0]}" type="button"><b>${x[1]}</b><span>${x[2]}</span></button>`).join("")}</div>
 <div class="flx-car" style="margin-top:0"><div class="flx-flt">${RQP.map(x=>`<button class="flx-pc${x[0]===p?" on":""}" data-flx="rqp" data-v="${x[0]}" type="button">${x[1]}</button>`).join("")}
 ${p==="c"?`<span class="flx-fd"><span>من</span><input type="date" id="flrq-a" value="${td(R.a)}" max="${today()}"><span>إلى</span><input type="date" id="flrq-b" value="${td(R.b-864e5)}" max="${today()}"></span>`:""}
 ${CARS.length>1?sel("flrq-c",S.car,"كل السيارات",CARS):""}${q!=="oil"&&DRV.length>1?sel("flrq-d",S.drv,"كل السائقين",DRV):""}
 <span class="flx-sp"></span><button class="bt s" data-flx="rqx" type="button">⬇️ إكسل</button><button class="bt s" data-flx="rqpr" type="button">🖨 طباعة</button></div>
 ${busy?'<p class="flx-note" style="margin:0 0 8px">⏳ جارٍ تحميل الشهور الأقدم…</p>':miss.length?`<p class="flx-note flx-am" style="margin:0 0 8px"><span>تعذر تحميل بعض شهور هذه الفترة، فالأرقام ناقصة.</span> <button class="bt s" data-flx="rqre" type="button">أعد المحاولة</button></p>`:""}
 <p class="flx-say">${B.say}</p>
 <div class="tw"><table class="flx-rt"><thead><tr>${B.head.map(h=>`<th${h[1]===1?' class="flx-hm"':""}>${h[0]}</th>`).join("")}</tr></thead><tbody>${rows.length?rows.map(r=>`<tr>${r.h.map((c,i)=>`<td${B.head[i]&&B.head[i][1]===1?' class="flx-hm"':""}>${c}</td>`).join("")}</tr>`).join(""):`<tr><td colspan="${B.head.length}" class="off" style="text-align:center;padding:22px">${B.empty}</td></tr>`}</tbody></table></div>
 ${cap?`<p class="flx-note"><span>يظهر هنا أحدث</span> ${cap} <span>من</span> ${B.rows.length}. <span>ملف الإكسل يشمل الكل.</span></p>`:""}${B.note?`<p class="flx-note">${B.note}</p>`:""}</div>`;
}
const rqLabel=(R,S)=>R.c?`من ${S.da} إلى ${S.db}`:R.l;
function rqWho(S){const c=S.car&&CARS.find(x=>x.id===S.car),d=S.drv&&DRV.find(x=>x.id===S.drv);return [c?c.name:"",d?d.name:""].filter(Boolean).join(" · ")}
function rqPrint(){
 const {R,S,B}=rqNow(),hs=B.head.map((h,i)=>h[1]===2?-1:i).filter(i=>i>=0),who=rqWho(S);
 printStmt(`<div class="st"><div class="ph"><h2>${B.t}</h2><div>${E(rqLabel(R,S))}${who?" · "+E(who):""}</div></div><p style="margin:0 0 4mm;font-size:11pt">${B.say}</p>
 <table class="stt"><thead><tr>${hs.map(i=>`<th>${B.head[i][0]}</th>`).join("")}</tr></thead><tbody>${B.rows.length?B.rows.map(r=>`<tr>${hs.map(i=>`<td>${r.h[i]}</td>`).join("")}</tr>`).join(""):`<tr><td colspan="${hs.length}" style="text-align:center">${B.empty}</td></tr>`}</tbody></table>
 <div class="sg"><span>مسؤول المستودع</span><span>المحاسب</span><span>المدير</span></div></div>`);
}
async function rqXlsx(){
 const {R,S,q,B}=rqNow();if(!B.rows.length){X.toast("لا توجد بيانات في هذه الفترة","er");return}
 let mk=null;try{mk=(await imp("./po.js")).xlsxBlob}catch(e){mk=null}
 const rows=[B.xh].concat(B.rows.map(r=>r.x)),nm=`tasooma-fleet-${q}-${S.da}_${S.db}`,a=document.createElement("a");let b;
 if(mk){const sh=[{name:"Report",rows,w:B.xh.map((h,i)=>i?14:20),rtl:true}];if(B.x2)sh.push({name:B.x2.name,rows:B.x2.rows,w:B.x2.rows[0].map((h,i)=>i?14:20),rtl:true});b=mk(sh);a.download=nm+".xlsx"}
 else{const qv=v=>{let t=String(v==null?"":v);if(/^[=+\-@]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};b=new Blob(["\ufeff"+rows.map(r=>r.map(qv).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});a.download=nm+".csv"}
 a.href=URL.createObjectURL(b);document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);
}
function rqSet(t){
 if(t.id==="flrq-c")RQF.car=t.value;else if(t.id==="flrq-d")RQF.drv=t.value;else if(t.id==="flrq-a")RQF.a=t.value;else if(t.id==="flrq-b")RQF.b=t.value;else return false;
 rqSave();X.redraw();return true;
}
// ---------- الواجهة ----------
export function view(){
 ledgerOn();// مصاريف العربيات من العهدة (بتتقري أول مرة يفتح السيارات بس)
 const R=X.R(),A=alerts(),act=TR.filter(t=>t.st==="active"),lg=legs(),pp=pairs();
 const openR=R.filter(r=>(r.st==="new"||r.st==="prep")).sort((a,b)=>N(a.ts)-N(b.ts));
 const days=[...new Set(TR.map(t=>dk(t.start)))].sort().reverse();if(fday==="__older"||!fday||!days.includes(fday))fday=days[0]||today();
 const dTr=TR.filter(t=>dk(t.start)===fday).sort((a,b)=>N(a.start)-N(b.start));
 const dOpt=(a,sel)=>a.map(([v,l])=>`<option value="${E(v)}" ${v===sel?"selected":""}>${E(l)}</option>`).join("");
 const dr=DRV.filter(d=>d.enabled);
 BK=new Set([...BK].filter(id=>openR.some(r=>r.id===id)));
 const pDay=`${dayTop(A,act,openR,pp)}
 ${X.errands?X.errands():""}
 <div class="flx-car" id="flx-asg"><div class="flx-hd flx-ct" style="margin-bottom:10px"><h4>بانتظار التعيين</h4>${openR.length?`<span class="off">${openR.length}</span>`:""}${!X.view&&openR.length?`<button class="bt s g" data-fl="xnew" type="button" style="margin-inline-start:auto" title="سيارة مستأجرة أو شركة شحن دون تطبيق: رابط واحد للسائق">🚐 رحلة خارجية</button>`:""}</div>${routeHtml(openR)}${openR.length>1?`<div class="fl2 bk"><label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="bkall" style="width:auto" ${openR.every(r=>BK.has(r.id))?"checked":""}> الكل</label><span class="off">محدَّد <b id="bkn">${BK.size}</b></span><select id="bkd"><option value="">السائق</option>${dOpt(dr.map(d=>[d.id,d.name]),bkD)}</select><select id="bkc"><option value="">السيارة</option>${dOpt(CARS.filter(c=>c.active!==false).map(c=>[c.id,c.name+(c.plate?" "+c.plate:"")]),bkC)}</select><button class="bt s g" data-fl="bulk" type="button">تعيين المحدَّدين</button></div>`:""}<div class="tw"><table class="asgt"><thead><tr>${openR.length>1?"<th></th>":""}<th>الفرع</th><th>الطلب</th><th>قطع</th><th>المعيّن</th><th>سائق</th><th>سيارة</th><th></th></tr></thead><tbody>${openR.length?openR.map(r=>`<tr>${openR.length>1?`<td class="ag-ck"><input type="checkbox" data-bk="${E(r.id)}" style="width:20px;height:20px" ${BK.has(r.id)?"checked":""}></td>`:""}<td class="l ag-br">${r.tr?`<span class="ag-tr">🔄 تحويل ${N(r.rdy)?'<em class="ok">✅ جاهز</em>':'<em>⏳ يُجهَّز</em>'}</span><span>من <b><bdi dir="ltr">${E(r.tr.frn)}</bdi></b></span><span>إلى <b><bdi dir="ltr">${E(r.brn)}</bdi></b></span>`:`<bdi dir="ltr">${E(r.brn)}</bdi>`}</td><td class="ag-no"><bdi dir="ltr">${E(r.no)}</bdi></td><td class="ag-pc">${N(r.pcs)}<small> قطعة</small></td><td class="ag-as">${r.asg&&r.asg.drvn?`<span class="pill go">${E(r.asg.drvn)} · ${E(r.asg.carn||"")}</span>`:'<span class="off">—</span>'}</td><td class="ag-sd"><select data-asd="${E(r.id)}"><option value="">اختر السائق</option>${dOpt(dr.map(d=>[d.id,d.name]),r.asg&&r.asg.drv)}</select></td><td class="ag-sc"><select data-asc="${E(r.id)}"><option value="">اختر السيارة</option>${dOpt(CARS.filter(c=>c.active!==false).map(c=>[c.id,c.name+(c.plate?" "+c.plate:"")]),r.asg&&r.asg.car)}</select></td><td class="ag-bt2" style="white-space:nowrap"><button class="bt s g" data-fl="asg" data-id="${E(r.id)}" type="button">تعيين</button>${r.asg&&r.asg.drv?` <button class="bt s" data-fl="unasg" data-id="${E(r.id)}" type="button">إلغاء</button>`:""}</td></tr>`).join(""):'<tr><td colspan="7" class="off" style="text-align:center;padding:20px">لا توجد طلبات مفتوحة</td></tr>'}</tbody></table></div><p class="off" style="font-size:13px;margin:8px 0 0">بعد التعيين يظهر الطلب لدى السائق في تطبيقه، ويرى الفرع "في الطريق" عندما يبدأ السائق الرحلة.</p></div>`;
 const pDrv=FT==="drv"?drvPage():"";
 const pRep=FT==="rep"?repPage():"";
 return flTabs(A.length+(unNeed(openR)?1:0))+(FT==="cars"?carsPage():FT==="drv"?pDrv:FT==="rep"?pRep:pDay);
}
// ---------- تقييم السائقين الشهري ----------
// آخر 13 شهر دايماً (الشهور الأقدم من الشهرين اللي بيتسمعوا لايف بتتحمّل لما تختارها)
const months=()=>{const m=new Set(),d=new Date();for(let i=0;i<13;i++)m.add(new Date(d.getFullYear(),d.getMonth()-i,1).toLocaleDateString("en-CA").slice(0,7));TR.forEach(t=>m.add(monthOf(t.start)));return [...m].sort().reverse()};
function drvStats(mo){
 return DRV.map(d=>{
  const tr=TR.filter(t=>t.drv===d.id&&t.st==="done"&&monthOf(t.start)===mo),st=tr.flatMap(t=>Array.isArray(t.stops)?t.stops:[]);
  const del=st.filter(x=>x.arr),km=tr.reduce((a,t)=>a+Math.max(0,N(t.odo1)-N(t.odo0)),0),min=tr.reduce((a,t)=>a+(N(t.end)-N(t.start))/6e4,0);
  const lit=FU.filter(f=>f.drv===d.id&&String(f.dt).slice(0,7)===mo).reduce((a,f)=>a+N(f.liters),0);
  return {d,trips:tr.length,del:del.length,miss:st.length-del.length,km,avg:del.length?min/del.length:null,lit,kpl:lit>0&&km>0?km/lit:null,pod:del.length?del.filter(x=>x.rcvr).length/del.length:null};
 });
}
function evalView(){
 const mo=fmon&&months().includes(fmon)?fmon:months()[0],rows=drvStats(mo).sort((a,b)=>b.del-a.del);
 return `<div class="fl2" style="margin-top:22px"><h3 class="sub" style="margin:0">📊 تقييم السائقين</h3><select id="fmon" style="margin-inline-start:auto">${months().map(m=>`<option ${m===mo?"selected":""}>${m}</option>`).join("")}</select><button class="bt s" data-fl="mrep" type="button">🖨 تقرير شهري</button></div>
 <div class="pan"><div class="tw"><table><thead><tr><th>السائق</th><th>رحلات</th><th>توصيلات</th><th>لم تُسلَّم</th><th>كم</th><th>متوسط الدقائق/توصيلة</th><th>بنزين (لتر)</th><th>كم/لتر</th><th>إثبات تسليم</th></tr></thead><tbody>${rows.length?rows.map(r=>`<tr><td><b>${E(r.d.name)}</b></td><td>${r.trips}</td><td>${r.del}</td><td>${r.miss?`<span style="color:#c4362b;font-weight:700">${r.miss}</span>`:0}</td><td>${fmt(r.km)}</td><td>${r.avg!==null?Math.round(r.avg):"—"}</td><td>${fmt(r.lit)}</td><td>${r.kpl?r.kpl.toFixed(1):"—"}</td><td>${r.pod!==null?Math.round(r.pod*100)+"%":"—"}</td></tr>`).join(""):'<tr><td colspan="9" class="off" style="text-align:center;padding:20px">أضف سائقين وابدؤوا الرحلات</td></tr>'}</tbody></table></div><p class="off" style="font-size:13px;margin:8px 0 0">كم/لتر هنا تقريبي (الكيلومترات ÷ البنزين الذي سجّله السائق). المتوسط = وقت الرحلة ÷ عدد التوصيلات.</p></div>`;
}
function monthReport(){
 const mo=fmon&&months().includes(fmon)?fmon:months()[0],ds=drvStats(mo).sort((a,b)=>b.del-a.del);
 const cr=CARS.map(c=>{const s=carStat(c);return `<tr><td>${E(c.name)} ${E(c.plate||"")}</td><td class="n">${fmt(s.km)}</td><td class="n">${fmt(s.fl)}</td><td class="n">${fmt(s.fc)}</td><td class="n">${fmt(s.oth)}</td><td class="n">${s.kmpl?s.kmpl.toFixed(1):"—"}</td><td class="n">${s.cpk!==null?s.cpk.toFixed(2):"—"}</td></tr>`}).join("");
 printStmt(`<div class="st"><div class="ph"><h2>تقرير شهري — السيارات والسائقين</h2><div>${E(mo)}</div></div>
 <h3 style="margin:0 0 6px">السائقين</h3><table class="stt"><thead><tr><th>السائق</th><th>رحلات</th><th>توصيلات</th><th>لم تُسلَّم</th><th>كم</th><th>دقيقة/توصيلة</th><th>لتر</th></tr></thead><tbody>${ds.map(r=>`<tr><td>${E(r.d.name)}</td><td class="n">${r.trips}</td><td class="n">${r.del}</td><td class="n">${r.miss}</td><td class="n">${fmt(r.km)}</td><td class="n">${r.avg!==null?Math.round(r.avg):"—"}</td><td class="n">${fmt(r.lit)}</td></tr>`).join("")||'<tr><td colspan="7" style="text-align:center">—</td></tr>'}</tbody></table>
 <h3 style="margin:14px 0 6px">السيارات (الشهر الحالي)</h3><table class="stt"><thead><tr><th>السيارة</th><th>كم</th><th>لتر</th><th>تكلفة بنزين</th><th>مصاريف أخرى</th><th>كم/لتر</th><th>تكلفة/كم</th></tr></thead><tbody>${cr||'<tr><td colspan="7" style="text-align:center">—</td></tr>'}</tbody></table>
 <div class="sg"><span>مسؤول المستودع</span><span>المحاسب</span><span>المدير</span></div></div>`);
}
// ---------- مواقع الفروع ومتوسط الوصول (المستودع يحسبها، والسائق يقرأها) ----------
// مهم: Firebase بيرجّع المفاتيح مترتبة أبجدياً، فالمقارنة لازم ماتتأثرش بترتيب المفاتيح.
// المقارنة القديمة (JSON.stringify) كانت بتشوف فرق كل مرة، فتكتب، فيوصل تحديث، فتكتب مجدداً... إلى ما الحصة اليومية خلصت.
const canon=v=>v&&typeof v==="object"?"{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canon(v[k])).join(",")+"}":JSON.stringify(v);
let geoAt=0,geoBusy=false;
function syncGeo(){
 // حماية إضافية: كتابة واحدة بالكتير كل 10 دقائق من الجهاز ده (والقواعد بتمنع أكتر من كده من أي جهاز)
 if(X.view||!geoReady||!TR.length||geoBusy||Date.now()-geoAt<10*6e4)return;// المتابع مابيكتبش
 // من الرحلات اللي بتتسمع لايف بس (آخر شهرين)، مش الشهور القديمة اللي حد حمّلها: علشان كل الأجهزة تحسب نفس الأرقام
 const acc={},lg=legs(TRL),lgc={},wh={la:0,ln:0,n:0};
 TRL.filter(t=>t.st==="done").forEach(t=>{
  (Array.isArray(t.stops)?t.stops:[]).forEach(x=>{if(x&&x.arr&&Number.isFinite(+x.lat)&&Number.isFinite(+x.lng)){const c=String(x.brn||"").split("-")[0],a=acc[c]||(acc[c]={la:0,ln:0,n:0});a.la+=+x.lat;a.ln+=+x.lng;a.n++}});
  if(t.loc0&&Number.isFinite(+t.loc0.lat)){wh.la+=+t.loc0.lat;wh.ln+=+t.loc0.lng;wh.n++}
 });
 Object.entries(lg).forEach(([b,v])=>{const c=b.split("-")[0];(lgc[c]=lgc[c]||[]).push(v)});
 const br={};Object.entries(acc).forEach(([c,a])=>{const o={lat:+(a.la/a.n).toFixed(5),lng:+(a.ln/a.n).toFixed(5),n:a.n};if(lgc[c])o.avg=Math.max(1,Math.round(lgc[c].reduce((x,y)=>x+y,0)/lgc[c].length/6e4));br[c]=o});
 // الفروع والمشاوير اللي مافيش رحلات ليها في آخر شهرين بتفضل زي ما هي (مانمسحش مكان فرع لمجرد إنه ماطلبش من فترة)
 const nw={br:{...((GEOD&&GEOD.br)||{}),...br}};if(wh.n)nw.wh={lat:+(wh.la/wh.n).toFixed(5),lng:+(wh.ln/wh.n).toFixed(5)};else if(GEOD&&GEOD.wh)nw.wh=GEOD.wh;
 const pp={...((GEOD&&GEOD.pairs)||{}),...pairs(TRL)};if(Object.keys(pp).length)nw.pairs=pp;// أوقات "من فين لفين" علشان تطبيق السائق يحسب الوقت المتوقع صح
 const cur=GEOD?{br:GEOD.br||{},...(GEOD.wh?{wh:GEOD.wh}:{}),...(GEOD.pairs?{pairs:GEOD.pairs}:{})}:null;
 if(canon(cur)===canon(nw))return;
 geoBusy=true;geoAt=Date.now();
 setDoc(doc(X.db,"geo","main"),{...nw,upd:Date.now()}).catch(()=>{}).finally(()=>{geoBusy=false});
}
// ---------- 🚐 رحلة خارجية (عربية مأجّرة / شركة شحن): السيرفر بيعمل الرحلة ورابط سري للسواق (push-server: /xnew) ----------
let XT="rent";
function xForm(type){
 if(type)XT=type==="ship"?"ship":"rent";
 const keep={n:g("xn")?g("xn").value:"",ph:g("xph")?g("xph").value:"",pl:g("xpl")?g("xpl").value:"",co:g("xco")?g("xco").value:"",c:g("xc")?g("xc").value:""};
 const sel=new Set([...document.querySelectorAll("[data-xr]:checked")].map(x=>x.dataset.xr));const first=!g("xn");
 const openR=X.R().filter(r=>(r.st==="new"||r.st==="prep")&&!(r.asg&&String(r.asg.drv||"").startsWith("x"))).sort((a,b)=>N(a.ts)-N(b.ts));
 const on=r=>first?BK.has(r.id):sel.has(r.id);
 openM(`<h3>🚐 رحلة خارجية</h3><div class="off" style="font-size:14px">سائق من خارج الشركة دون تطبيق: يصله رابط واحد على الواتساب، يرى منه طلباته فقط ويسجّل التسليم ومكانه. الرابط يتوقف عند انتهاء الرحلة أو بعد 24 ساعة.</div>
 <div class="fl2" style="margin-top:12px"><button class="bt ${XT==="rent"?"p":""}" data-fl="xtype" data-v="rent" type="button">🚐 سيارة مستأجرة</button><button class="bt ${XT==="ship"?"p":""}" data-fl="xtype" data-v="ship" type="button">🚚 شركة شحن</button></div>
 ${XT==="ship"?`<label>اسم شركة الشحن *</label><input id="xco" maxlength="60" value="${E(keep.co)}" placeholder="مثلاً: سمسا">`:""}
 <label>${XT==="ship"?"اسم المندوب *":"اسم السائق *"}</label><input id="xn" maxlength="60" value="${E(keep.n)}">
 <label>جواله (لإرسال الرابط على الواتساب)</label><input id="xph" maxlength="20" inputmode="tel" dir="ltr" placeholder="05xxxxxxxx" value="${E(keep.ph)}">
 <label>رقم اللوحة (اختياري)</label><input id="xpl" maxlength="30" value="${E(keep.pl)}">
 ${XT==="rent"?`<label>تكلفة المشوار (اختياري)</label><input id="xc" inputmode="decimal" placeholder="مثلاً 150" value="${E(keep.c)}">`:""}
 <label>الطلبات التي معه *</label><div style="max-height:40vh;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:4px 10px">${openR.length?openR.map(r=>`<label style="display:flex;gap:10px;align-items:center;margin:0;padding:8px 0;border-bottom:1px solid var(--line);color:var(--ink);font-size:15px"><input type="checkbox" data-xr="${E(r.id)}" style="width:20px;height:20px" ${on(r)?"checked":""}><span>${r.tr?`🔄 من <bdi dir="ltr">${E(r.tr.frn)}</bdi> ← `:""}<b><bdi dir="ltr">${E(r.brn)}</bdi></b> · <bdi dir="ltr">${E(r.no)}</bdi> · ${N(r.pcs)} قطعة${r.asg&&r.asg.drvn?` <span class="off">(معيّن لـ ${E(r.asg.drvn)})</span>`:""}</span></label>`).join(""):'<div class="off" style="padding:12px">لا توجد طلبات مفتوحة</div>'}</div>
 <div class="fl2" style="margin-top:16px"><button class="bt p" data-fl="xsave" type="button">إنشاء الرحلة والرابط</button><button class="bt" data-fl="cancel" type="button">رجوع</button></div>`);
}
async function xSave(btn){
 const rids=[...document.querySelectorAll("[data-xr]:checked")].map(x=>x.dataset.xr);
 const body={type:XT,n:g("xn").value.trim(),ph:toEn(g("xph").value).trim(),plate:g("xpl").value.trim(),co:g("xco")?g("xco").value.trim():"",cost:g("xc")?N(toEn(g("xc").value)):0,rids};
 if(XT==="ship"&&!body.co){X.toast("اكتب اسم شركة الشحن");return}
 if(!body.n){X.toast(XT==="ship"?"اكتب اسم المندوب":"اكتب اسم السائق");return}
 if(!rids.length){X.toast("اختر طلباً واحداً على الأقل");return}
 const u=X.auth&&X.auth.currentUser;if(!u){X.toast("سجّل الدخول مجدداً");return}
 btn.disabled=true;btn.textContent="جارٍ الإنشاء…";
 try{
  const r=await fetch(PUSH_URL+"/xnew",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+await u.getIdToken()},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));
  if(!j.ok){btn.disabled=false;btn.textContent="إنشاء الرحلة والرابط";const m={"not allowed":"غير مسموح: هذه للمدير أو صلاحية السيارات","no orders":"اختر طلباً واحداً على الأقل","company":"اكتب اسم شركة الشحن","name":"اكتب الاسم","too many requests":"محاولات كثيرة، انتظر دقيقة"};
   X.toast(m[j.error]||(String(j.error||"").startsWith("busy")?"طلب منها خرج بالفعل مع سائق آخر. حدّث الصفحة":"تعذر الإنشاء، تأكد من الإنترنت وحاول مجدداً"));return}
  BK.clear();xShow({tok:j.tok,ph:body.ph,t:XT,n:body.n},(XT==="ship"?"🚚 ":"🚐 ")+body.n,true);
 }catch(e){btn.disabled=false;btn.textContent="إنشاء الرحلة والرابط";X.toast("تعذر الاتصال بالخادم، تأكد من الإنترنت")}
}
const xUrl=tok=>new URL("./ext.html",location.href).href+"#t="+tok;
function xShow(ext,name,fresh){
 const url=xUrl(ext.tok),n=waNum(ext.ph),msg=`أهلاً ${ext.n||""}\nهذه توصيلات تاسومة: افتح الرابط من جوالك (بدون تطبيق ولا تسجيل)، ستجد الطلبات والطريق لكل فرع، وعند كل ${ext.t==="ship"?"طلب سجّل رقم البوليصة":"تسليم اضغط \"سلّمت\" واكتب اسم المستلم"}.\n${url}\nالرابط خاص بك ويتوقف بعد انتهاء الرحلة.`;
 openM(`<h3>${fresh?"✅ تم إنشاء الرحلة":"🔗 رابط السائق"} — ${E(name||"")}</h3><div class="off" style="font-size:14px">أرسل الرابط للسائق. لا تنشره في مجموعة: من معه الرابط يستطيع تسجيل التسليم لهذه الرحلة.</div>
 <input readonly dir="ltr" value="${E(url)}" style="margin-top:10px;font-size:13px" onclick="this.select()">
 <div class="fl2" style="margin-top:12px">${n?`<a class="bt p" href="https://wa.me/${n}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer">📲 إرسال على الواتساب</a>`:""}<button class="bt ${n?"":"p"}" data-fl="xcp" data-v="${E(msg)}" type="button">📋 نسخ الرسالة</button><button class="bt" data-fl="cancel" type="button">إغلاق</button></div>`);
}
// ✏️ (v328) تعديل اسم شركة الشحن لرحلة خارجية (جارية أو منتهية). الاسم مكتوب في: الرحلة (ext.co و carn)، وطلباتها (asg.carn)، وإثبات التسليم (pod.co)
const xcoOk=t=>!!(t&&!X.view&&t.ext&&t.ext.t==="ship");
const xcoBtn=(t,c)=>xcoOk(t)?`<button class="bt ${c}" data-fl="xco" data-id="${E(t.id)}" type="button">✏️ تعديل شركة الشحن</button>`:"";
function xcoForm(id){
 const t=TR.find(x=>x.id===id);if(!xcoOk(t))return;ctxEd=id;
 openM(`<h3>✏️ تعديل شركة الشحن</h3><div class="off" style="font-size:14px"><span data-notr>${E(t.drvn)}</span> · <bdi dir="ltr">${dk(t.start)} ${hm(t.start)}</bdi></div>
 <label>اسم شركة الشحن *</label><input id="xco2" maxlength="60" value="${E(t.ext.co||"")}">
 <div class="off" style="font-size:14px;margin-top:8px">يتغيّر الاسم في الرحلة وطلباتها وإثبات التسليم وصفحة المندوب. لا يتأثر الرابط ولا الطلبات ولا ما سُلِّم، والإشعارات التي وصلت من قبل تبقى بالاسم القديم.</div>
 <div class="fl2" style="margin-top:16px"><button class="bt p" data-fl="xcosave" type="button">حفظ</button><button class="bt" data-fl="cancel" type="button">رجوع</button></div>`);
}
async function xcoSave(btn){
 const id=ctxEd,co=g("xco2").value.replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,60).trim();
 if(!co){X.toast("اكتب اسم شركة الشحن");return}
 if(!id||!xcoOk(TR.find(x=>x.id===id)))return;
 btn.disabled=true;btn.textContent="جارٍ الحفظ…";
 try{
  const ref=doc(X.db,"trips",id),sn=await getDoc(ref),t=sn.exists()?sn.data():null;// أحدث نسخة: الرحلة قد تتغيّر والنافذة مفتوحة
  if(!t||!t.ext||t.ext.t!=="ship"){closeM();X.toast("الرحلة لم تعد موجودة");return}
  if(co===t.ext.co){closeM();X.toast("الاسم كما هو، لم يتغيّر شيء");return}
  const carn=co+(t.ext.plate?" · "+t.ext.plate:""),b=writeBatch(X.db);
  b.update(ref,{"ext.co":co,carn});
  const ids=[...new Set((Array.isArray(t.stops)?t.stops:[]).map(s=>s&&s.rid).filter(Boolean))];
  // الطلب الذي رجع إلى المستودع أو عُيّن لسائق آخر لا يُلمس (asg.drv مختلف)
  (await Promise.all(ids.map(r=>getDoc(doc(X.db,"requests",r))))).forEach((q,i)=>{const r=q.exists()?q.data():null;if(!r||!r.asg||r.asg.drv!==t.drv)return;
   const u={"asg.carn":carn};if(r.pod&&r.pod.co)u["pod.co"]=co;b.update(doc(X.db,"requests",ids[i]),u)});
  await b.commit();closeM();X.toast("✅ تم تعديل اسم شركة الشحن");
 }catch(e){btn.disabled=false;btn.textContent="حفظ";
  X.toast(/denied/.test(String(e&&(e.code||e.message)))?"غير مسموح: هذه للمدير أو صلاحية السيارات":"تعذر الحفظ، تأكد من الإنترنت وحاول مجدداً","er")}
}
// ---------- النوافذ ----------
function box(){let m=g("flm");if(!m){m=document.createElement("div");m.id="flm";m.className="fm";m.addEventListener("click",e=>{if(e.target===m)closeM()});document.body.appendChild(m)}return m}
function closeM(){dropM();mode="";ctxEd=null;const m=box();m.className="fm";m.innerHTML=""}
const openM=h=>{dropM();mode="m";const m=box();m.className="fm on";m.innerHTML=`<div class="fk">${h}</div>`};
const sel=(id,arr,v)=>`<select id="${id}">${arr.map(([a,b])=>`<option value="${E(a)}" ${a===v?"selected":""}>${E(b)}</option>`).join("")}</select>`;
function carForm(id){
 const c=CARS.find(x=>x.id===id)||{};ctxEd=id||null;
 openM(`<h3>${id?"تعديل":"إضافة"} سيارة</h3><label>الاسم (مثلاً: سيارة 1 — دينا)</label><input id="cn" maxlength="60" value="${E(c.name||"")}"><label>رقم اللوحة</label><input id="cp" maxlength="30" value="${E(c.plate||"")}">
 <label>كل كم كيلومتراً تغيّر الزيت</label><input id="co" inputmode="numeric" value="${E(c.oilEvery||5000)}"><label>عداد آخر تغيير زيت (كم)</label><input id="cl" inputmode="numeric" value="${E(c.oilLast||"")}">
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label>تاريخ تغيير الزيت</label><input id="cld" type="date" value="${today()}" max="${today()}"></div><div><label>مبلغ تغيير الزيت (اختياري)</label><input id="clc" inputmode="decimal"></div></div>
 ${id?`<label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input id="clh" type="checkbox" style="width:auto"> أضِف هذا الرقم كتغيير زيت في السجل</label>`:""}
 <small class="off" style="display:block">إذا زِدت رقم «عداد آخر تغيير زيت» يُضاف تغيير جديد إلى «سجل تغيير الزيت» بهذا التاريخ والمبلغ. وإذا كنت تصحّح رقماً خاطئاً لا تعلّم الخانة. ولتسجيل تغييرات قديمة: علّم الخانة وسجّلها من الأقدم للأحدث.</small>
 <label>انتهاء التأمين</label><input id="ci" type="date" value="${E(c.insExp||"")}"><label>انتهاء رخصة السيارة</label><input id="cx" type="date" value="${E(c.licExp||"")}">
 <div class="fl2" style="margin-top:16px"><button class="bt p" data-fl="carsave" type="button">حفظ</button><button class="bt" data-fl="cancel" type="button">رجوع</button>${id?'<button class="bt r" style="margin-inline-start:auto" data-fl="cardel" type="button">حذف السيارة</button>':""}</div>`);
}
function fuelForm(cid){
 openM(`<h3>تسجيل بنزين</h3><label>السيارة</label>${sel("fc",CARS.map(c=>[c.id,c.name]),cid||"")}<label>السائق (اختياري)</label>${sel("fd",[["","—"]].concat(DRV.map(d=>[d.id,d.name])),"")}
 <label>اللترات</label><input id="fl" inputmode="decimal"><label>المبلغ</label><input id="fm" inputmode="decimal"><label>قراءة العداد (كم)</label><input id="fo" inputmode="numeric"><label>التاريخ</label><input id="fdt" type="date" value="${today()}">
 <label style="display:flex;gap:8px;align-items:center"><input id="ff" type="checkbox" style="width:auto"> امتلأ الخزان بالكامل (لنحسب الاستهلاك)</label>
 <div class="fl2" style="margin-top:16px"><button class="bt p" data-fl="fuelsave" type="button">حفظ</button><button class="bt" data-fl="cancel" type="button">رجوع</button></div>`);
}
// إثبات التسليم (التوقيع والصورة) محفوظ في الطلب نفسه
function podHtml(rid){
 const r=X.R().find(x=>x.id===rid),p=r&&r.pod;if(!p||typeof p!=="object")return "";
 const sg=isImg(p.sig)?`<img src="${E(p.sig)}" alt="توقيع" data-zoom data-zt="توقيع المستلم: ${E(p.name||"")}" data-zdel="requests/${E(rid)}/pod.sig" style="height:56px;background:#fff;border:1px solid var(--line);border-radius:8px">`:"";
 const im=isImg(p.img)?`<img src="${E(p.img)}" alt="صورة التسليم" data-zoom data-zt="صورة التسليم · ${E(r.brn||"")}" data-zdel="requests/${E(rid)}/pod.img" style="max-width:100%;max-height:220px;border-radius:10px">`:"";
 // الصور الجديدة في pods/{رقم الطلب}: زرار بيجيبها وقت الضغط بس (zoom.js)
 const bs=(p.sg&&!sg?`<button class="bt s" type="button" data-podv="${E(rid)}|sig" data-zt="توقيع المستلم: ${E(p.name||"")}">✍ التوقيع</button>`:"")+(p.ph&&!im?`<button class="bt s" type="button" data-podv="${E(rid)}|img" data-zt="صورة التسليم · ${E(r.brn||"")}">📷 صور التسليم</button>`:"");
 return sg||im||bs?`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;margin-top:6px">${sg}${im}${bs}</div>`:"";
}
function tripDetail(id){
 const t=TR.find(x=>x.id===id);if(!t)return;const st=Array.isArray(t.stops)?t.stops:[];let p=N(t.start);
 // كيلومترات تقريبية لكل رحلة قصيرة: من المكان اللي قبله (أول رحلة قصيرة من مكان بداية الرحلة) للفرع ده
 // (التحويل: الرحلة قصيرة بيعدّي على الفرع اللي استلم منه الأول)
 let pt=t.loc0||geoPt("WH");const kmTo=here=>{const k=kmBetween(pt,here);if(here)pt=here;return k};
 const kmLeg=s=>{let sum=null;stopPts(s).forEach(h=>{if(!h)return;const k=kmTo(h);if(k!==null)sum=(sum||0)+k});return sum},map=hasMap(t);
 // آخر رحلة قصيرة: من آخر تسليم للمكان اللي أنهى فيه الرحلة (غالباً الرجوع للمستودع)
 const e=endPt(t),lastArr=st.reduce((m,s)=>Math.max(m,N(s.arr)),N(t.start));
 const {leg:okm,back:obk}=odoLegs(t);// كيلومترات بالعداد (لو السائق كتبه عند كل تسليم)
 const fu=FU.filter(f=>f.drv===t.drv&&f.car===t.car&&N(f.ts)>=N(t.start)&&(!t.end||N(f.ts)<=N(t.end)+36e5));
 openM(`<h3>${E(t.drvn)} — ${E(t.carn)}</h3>${t.ext?`<div class="gn">${t.ext.t==="ship"?"🚚 شركة شحن: "+E(t.ext.co||""):"🚐 سيارة خارجية"}${t.ext.plate?" · لوحة "+E(t.ext.plate):""}${t.ext.ph?` · <bdi dir="ltr">${E(t.ext.ph)}</bdi>`:""}${N(t.ext.cost)?" · التكلفة "+fmt(t.ext.cost):""}${t.ext.by?" · أنشأها "+E(t.ext.by.n||t.ext.by.e||""):""}</div>`:""}<div class="off">${dk(t.start)} · ${hm(t.start)} ← ${t.end?hm(t.end):"جارية"}${t.ext?"":` · عداد ${fmt(t.odo0)}`}${t.st==="done"?` ← ${fmt(t.odo1)} (${fmt(N(t.odo1)-N(t.odo0))} كم)`:""}</div>
 <div style="margin:12px 0">${st.map(s=>{const l=s.arr?N(s.arr)-N(p):0;if(s.arr)p=N(s.arr);const k=kmLeg(s);return `<div class="le" style="display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)"><div><b>${s.x?"🧭 ":""}${E(s.brn)}</b><small class="off" style="display:block">${s.x?E(s.nt||"مشوار"):`<bdi dir="ltr">${E(s.no)}</bdi> · ${N(s.pcs)} قطعة`}${N(s.ct)>0?" · 📦 "+N(s.ct)+" كرتون":""}${s.rcvr?" · استلم: "+E(s.rcvr):""}${farTag(s,t.id)}${s.fr?` · 🔄 أُخذ من <bdi dir="ltr">${E(s.frn||s.fr)}</bdi>${s.pk?" "+hm(s.pk):""}`:""}</small>${s.x?(s.arr?`<button class="bt s" type="button" data-podv="${E(s.rid)}|img" data-zt="صورة الوصول · ${E(s.brn)}" style="margin-top:6px">📷 صورة الوصول</button>`:""):podHtml(s.rid)}</div><div style="text-align:left">${s.arr?`✔ ${hm(s.arr)}<small class="off" style="display:block">${dur(l)}${okm[s.rid]!==undefined?` · <b>${fmt(okm[s.rid])} كم</b> 🔢`:k!==null?` · ~${k.toFixed(1)} كم`:""}</small>${s.lat?`<a href="#" data-fl="pmap" data-id="${E(t.id)}" data-lat="${N(s.lat)}" data-lng="${N(s.lng)}" data-t="${E(s.brn)}" data-s="${E("سُلِّم "+hm(s.arr))}">📍</a>`:""}`:'<span class="off">لم يصل</span>'}</div></div>`}).join("")||'<div class="off">لا توجد توصيلات</div>'}
 ${t.st==="done"?(()=>{const k=e?kmTo(e):null,l=N(t.end)-lastArr;return `<div class="le" style="display:flex;justify-content:space-between;gap:8px;padding:8px 0"><div><b>🏁 إنهاء الرحلة</b><small class="off" style="display:block">${e?"المكان الذي أنهى فيه السائق الرحلة":t.forced?"أُغلقت من المستودع (لا يوجد موقع)":"لم يسجّل الجوال موقع الإنهاء"}</small></div><div style="text-align:left">${hm(t.end)}<small class="off" style="display:block">${l>0?dur(l):""}${obk!==null?` · <b>${fmt(obk)} كم</b> 🔢`:k!==null?` · ~${k.toFixed(1)} كم`:""}</small>${e?`<a href="#" data-fl="pmap" data-id="${E(t.id)}" data-lat="${N(e.lat)}" data-lng="${N(e.lng)}" data-t="إنهاء الرحلة" data-s="${E(hm(t.end))}">📍</a>`:""}</div></div>`})():""}</div>
 ${t.note?`<div class="gn">${t.forced?"⏹ ":"ملاحظة السائق: "}${E(t.note)}</div>`:""}${fu.length?`<div class="off">⛽ بنزين في الرحلة: ${fu.map(f=>fmt(f.liters)+" لتر / "+fmt(f.cost)).join(" · ")}</div>`:""}
 <div class="off" style="font-size:13px">🔢 = كيلومترات بالضبط من العداد الذي كتبه السائق عند التسليم. ~ = تقريبي من أماكن التسليم (رحلات قبل أن يصبح العداد مطلوباً عند كل فرع). الإجمالي من العداد في الأعلى.</div>
 <div class="fl2" style="margin-top:14px">${map?`<button class="bt p" data-fl="tmap" data-id="${E(t.id)}" type="button">🗺 الرحلة على الخريطة</button>`:""}${xcoBtn(t,"")}${X.admin&&!X.view&&!t.ext?`<button class="bt" data-fl="odofix" data-id="${E(t.id)}" type="button">✏️ تصحيح العداد</button>`:""}<button class="bt" data-fl="cancel" type="button">إغلاق</button></div>`);
}
// ✏️ (v579) تصحيح قراءات العداد في رحلة (السائق كتب رقماً خاطئاً فتوقف عند «يجب أن تكون القراءة … أو أكثر»). للمدير فقط.
let odoFx=null;
function odoRows(t){const r=[{k:"0",l:"بداية الرحلة",v:N(t.odo0)}];(t.stops||[]).filter(s=>s.arr&&N(s.odo)>0).sort((a,b)=>N(a.arr)-N(b.arr)).forEach(s=>r.push({k:"s"+s.rid,l:"تسليم "+(s.brn||""),v:N(s.odo),u:1}));if(t.st==="done")r.push({k:"1",l:"نهاية الرحلة",v:N(t.odo1)});return r}
function odoFixForm(id){
 const t=TR.find(x=>x.id===id);if(!t||t.ext)return;odoFx=id;const R=odoRows(t);
 openM(`<h3>✏️ تصحيح العداد — ${E(t.drvn)} · ${E(t.carn)}</h3><p class="off" style="margin:0 0 10px">عدّل القراءة الخاطئة فقط. يجب ألا تقل أي قراءة عن التي قبلها. بعد الحفظ يستطيع السائق المتابعة بالرقم الصحيح.</p>
 ${R.map((r,i)=>`<label><span${r.u?" data-notr":""}>${E(r.l)}</span></label><input class="odfx" data-k="${E(r.k)}" inputmode="numeric" value="${r.v}" data-v0="${r.v}">`).join("")}
 <label>سبب التصحيح</label><input id="odfw" maxlength="120" placeholder="مثال: السائق كتب 50 كم زيادة">
 <div class="fl2" style="margin-top:16px"><button class="bt p" data-fl="odosave" type="button">حفظ التصحيح</button><button class="bt" data-fl="trd" data-id="${E(t.id)}" type="button">رجوع</button></div>`);
}

function report(){
 const d=fday,tr=TR.filter(t=>dk(t.start)===d).sort((a,b)=>N(a.start)-N(b.start));
 const km=tr.reduce((a,t)=>a+(t.st==="done"?Math.max(0,N(t.odo1)-N(t.odo0)):0),0),del=tr.reduce((a,t)=>a+(Array.isArray(t.stops)?t.stops.filter(s=>s.arr).length:0),0),fu=FU.filter(f=>f.dt===d);
 const body=tr.map(t=>{const st=Array.isArray(t.stops)?t.stops:[];return `<tr><td>${E(t.drvn)}<br>${E(t.carn)}</td><td>${hm(t.start)} ← ${t.end?hm(t.end):"—"}</td><td>${t.end?dur(N(t.end)-N(t.start)):"—"}</td><td class="n">${t.st==="done"?fmt(N(t.odo1)-N(t.odo0)):"—"}</td><td>${st.map(s=>E(s.brn)+(s.arr?" ("+hm(s.arr)+")":" (لم يصل)")).join("<br>")}</td></tr>`}).join("");
 printStmt(`<div class="st"><div class="ph"><h2>تقرير حركة السيارات</h2><div>${E(d)}</div></div><div class="rt"><div><small>عدد الرحلات</small><b>${tr.length}</b></div><div><small>التسليمات</small><b>${del}</b></div><div><small>إجمالي الكيلومترات</small><b>${fmt(km)}</b></div>${(()=>{const c=tr.reduce((a,t)=>a+(t.stops||[]).reduce((b,s)=>b+N(s.ct),0),0);return c>0?`<div><small>إجمالي الكراتين</small><b>${fmt(c)}</b></div>`:""})()}<div><small>بنزين</small><b>${fmt(fu.reduce((a,f)=>a+N(f.liters),0))} لتر / ${fmt(fu.reduce((a,f)=>a+N(f.cost),0))}</b></div></div>
 <table class="stt"><thead><tr><th>السائق / السيارة</th><th>من ← إلى</th><th>المدة</th><th>كم</th><th>الفروع</th></tr></thead><tbody>${body||'<tr><td colspan="5" style="text-align:center">لا توجد رحلات</td></tr>'}</tbody></table><div class="sg"><span>مسؤول المستودع</span><span>المحاسب</span><span>المدير</span></div></div>`);
}
// ---------- حسابات السائقين ----------
async function mkDriver(name,phone){
 let n=1;const pw=genPw(),a=makeFb("sec").auth;
 for(;;){
  while(DRV.some(d=>d.id==="drv"+n))n++;if(n>99)throw new Error("max");
  // (18 نوفمبر 2026) رقم له حساب دخول قديم بدون ملف سائق ← نجرّب الرقم التالي (كنا نعرف ذلك من secrets قبل إلغائها)
  try{await createUserWithEmailAndPassword(a,emailOf("drv"+n),pw);break}
  catch(e){if(e&&e.code==="auth/email-already-in-use"&&n<99){n++;continue}throw e}
  finally{try{await signOut(a)}catch(e){}}
 }
 const code="drv"+n;tmpPw[code]=pw;// 🔑 لا تُحفظ في القاعدة
 await setDoc(doc(X.db,"drivers",code),phone?{name,phone,enabled:true}:{name,enabled:true});return code;
}
const dmsg=d=>`أهلاً ${d.name}\nتطبيق السائق:\n${new URL("./driver.html",location.href).href}\nاسم المستخدم: ${d.id}\nكلمة المرور: ${PW[d.id]}`;
const cpy=async t=>{try{await navigator.clipboard.writeText(t);X.toast("تم النسخ")}catch(e){prompt("انسخ الرسالة:",t)}};
// ---------- تتبع السائق في الخلفية ----------
// أندرويد: تطبيق TASOOMA للسائقين (tasooma-driver.apk) بيشتغل لوحده مع بدء الرحلة، ومن غير أي إعدادات.
// آيفون: تطبيق Traccar Client بالرمز السري (drivers/{id}.gps). الاتنين بيبعتوا مكانه للسيرفر كل دقيقة حتى والجوال مغلق،
// والسيرفر بيحدّث الوقت المتوقع للفروع ويبعت "اقترب السائق من الوصول إليك". الرمز الجديد بيلغي القديم.
const GPS_URL="https://tasooma-push.tasooma.workers.dev/gps";
const APK_URL="https://github.com/mhmadrgab/TASOOMA-ORDER/releases/latest/download/tasooma-driver.apk";// GitHub Releases، "latest" = آخر نسخة
const gpsTok=()=>{const a="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";return [...crypto.getRandomValues(new Uint32Array(20))].map(x=>a[x%a.length]).join("")};
const gpsMsg=(d,tok)=>`أهلاً ${d.name}\nلتعرف المنصة مكانك وتخبر الفروع بموعد وصولك، حتى والجوال في جيبك:\n\n📱 إن كان جوالك أندرويد:\nنزّل تطبيق TASOOMA للسائقين من هذا الرابط:\n${APK_URL}\nافتحه وادخل بنفس اسم المستخدم وكلمة المرور، ووافق على الموقع والإشعارات. وهكذا يعمل التتبع تلقائياً فور بدء الرحلة.\n(إن سألك الجوال، اسمح بالتثبيت من هذا المصدر)\n\n🍎 إن كان جوالك آيفون:\n1) نزّل تطبيق "Traccar Client" من App Store (مجاناً)\n2) افتحه واكتب:\nDevice identifier: ${tok}\nServer URL: ${GPS_URL}\nFrequency: 20\n3) شغّل Service status\n4) اسمح بالموقع "طوال الوقت / Always"\nواتركه يعمل دائماً، ويبقى عملك نفسه من تطبيقنا كالمعتاد.`;
function gpsForm(d){
 const tok=d.gps,row=(l,v)=>`<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><span class="off" style="min-width:130px">${l}</span><b dir="ltr" style="flex:1;word-break:break-all">${E(v)}</b><button class="bt s" data-fl="gcp" data-v="${E(v)}" type="button">نسخ</button></div>`;
 const a=TR.find(t=>t.drv===d.id&&t.st==="active"),bg=a&&a.loc&&a.loc.src==="bg"?a.loc:null;
 openM(`<h3>📡 تتبع ${E(d.name)} في الخلفية</h3>
 <p class="off" style="margin:0 0 10px">يصل مكان السائق إلى المنصة كل دقيقة <b>حتى والجوال مغلق</b>، وتحسب المنصة الوقت المتوقع لكل فرع وترسل للفرع "🔔 اقترب السائق من الوصول إليك". يُسجَّل المكان فقط أثناء الرحلة.</p>
 <div style="border:1.5px solid var(--line,#ddd);border-radius:12px;padding:10px 12px;margin:8px 0"><b>📱 أندرويد: تطبيق TASOOMA للسائقين</b><div class="off" style="margin:4px 0">ينزّله من الرابط، ويدخل بنفس اسم المستخدم وكلمة المرور. <b>لا توجد أي إعدادات</b>: يعمل التتبع تلقائياً مع بدء الرحلة ويتوقف عند إنهائها، وتصله الإشعارات والتطبيق مغلق.</div>${row("رابط التطبيق",APK_URL)}</div>
 <div style="border:1.5px solid var(--line,#ddd);border-radius:12px;padding:10px 12px;margin:8px 0"><b>🍎 آيفون: تطبيق Traccar Client</b>
 ${row("Device identifier",tok)}${row("Server URL",GPS_URL)}${row("Frequency",20)}
 <ol class="off" style="padding-inline-start:18px;line-height:1.9;margin:8px 0"><li>ينزّل <b>Traccar Client</b> من App Store</li><li>يكتب الأمور الثلاثة المذكورة أعلاه في الإعدادات</li><li>يشغّل <b>Service status</b></li><li>يسمح بالموقع <b>طوال الوقت (Always)</b></li></ol></div>
 <div class="off" style="margin:6px 0">${a?(bg?`✅ يعمل: آخر مكان وصل من التطبيق ${ago(bg.ts)}`:"⏳ لديه رحلة حالياً لكن لم يصل مكان من التطبيق بعد"):"يظهر المكان هنا فور بدء رحلة."}</div>
 <div class="fl2" style="margin-top:12px"><button class="bt p" data-fl="gmsg" data-id="${E(d.id)}" type="button">📋 نسخ رسالة للسائق</button><button class="bt" data-fl="gnew" data-id="${E(d.id)}" type="button">🔄 رمز جديد</button><button class="bt" data-fl="cancel" type="button">إغلاق</button></div>`);
}
// ---------- الأحداث ----------
async function click(e){
 const t=e.target.closest("[data-fl],[data-flx]");if(!t)return;const a=t.dataset.fl||t.dataset.flx,id=t.dataset.id;
 try{
  if(a==="goasg"){e.preventDefault();const el=g("flx-asg");if(el)el.scrollIntoView({block:"start",behavior:"smooth"});return}
   if(a==="rq"||a==="rqp"){e.preventDefault();if(a==="rq")RQF.q=t.dataset.v;else RQF.p=t.dataset.v;rqSave();X.redraw();return}
   if(a==="rqx"){await rqXlsx();return}
   if(a==="rqpr"){rqPrint();return}
   if(a==="rqre"){RQT=new Set();X.redraw();return}
   if(a==="fdrv"){if(e.target.closest("a,button"))return;FD=id||"";X.redraw();if(window.innerWidth<=900)setTimeout(()=>{const el=g("flx-dfile");if(el)el.scrollIntoView({block:"start",behavior:"smooth"})},60);return}
   if(a==="ftab"||a==="fcar"||a==="fct"){e.preventDefault();
    if(a==="ftab"){FT=FTS.some(x=>x[0]===t.dataset.v)?t.dataset.v:"day";FC="";try{sessionStorage.setItem("fl_tab",FT)}catch(x){}}
    else if(a==="fcar"){FT="cars";FC=id||"";FCT=t.dataset.v||"oil";try{sessionStorage.setItem("fl_tab",FT)}catch(x){}window.scrollTo(0,0)}
    else FCT=t.dataset.v||"oil";
    X.redraw();return}
  if(!X.admin&&["car","carsave","cardel","fx","trx","drv","dtg","dpw","dcp","spw","dedit","dsave","dwa","gps","gnew","gmsg","gcp","oilok","oilno","fxok","fxno","odofix","odosave"].includes(a)){X.toast("هذه الصلاحية للمدير فقط");return}
  if(a==="tmap"||a==="pmap"||a==="mfit"||a==="mfollow"||a==="mwh"||a==="mbig")e.preventDefault();// لينكات الخريطة (#)
  if(a==="cancel")closeM();
  else if(a==="tmap")tripMapM(id);
  else if(a==="pmap")pointM(t.dataset.lat,t.dataset.lng,t.dataset.t||"",t.dataset.s||"",id);
  else if(a==="mfit"){LM.follow=null;paintFollow();fitLive()}
  else if(a==="mwh"){const w=geoPt("WH");if(LM.map&&okPt(w)){LM.follow=null;paintFollow();LM.map.flyTo([+w.lat,+w.lng],15,{duration:.8});const m=LM.mk.get("wh");if(m)setTimeout(()=>m.openPopup(),850)}else X.toast("مكان المستودع غير محدد بعد","er")}
  else if(a==="mbig"){const big=!mbig();try{localStorage.setItem("tz_mapbig",big?"1":"0")}catch(x){}if(LM.host){LM.host.classList.toggle("tz-big",big);{const dy=LM.host.closest(".flx-day");if(dy)dy.classList.toggle("flx-big",big)}t.textContent=big?"تصغير الخريطة":"تكبير الخريطة";setTimeout(()=>{if(LM.map){LM.map.invalidateSize();if(big)LM.host.scrollIntoView({block:"start",behavior:"smooth"})}},280)}}
  else if(a==="mfollow")followTrip(id);
  else if(a==="rplay")playRP();
  else if(a==="rspd")speedRP();
  else if(a==="car")carForm(id);
  else if(a==="carsave"){
   const nm=g("cn").value.trim();if(!nm){X.toast("اكتب اسم السيارة");return}
   const d={name:nm.slice(0,60),plate:g("cp").value.trim().slice(0,30),oilEvery:N(toEn(g("co").value))||5000,oilLast:N(toEn(g("cl").value)),insExp:g("ci").value,licExp:g("cx").value,active:true};
   const c0=ctxEd?CARS.find(x=>x.id===ctxEd)||{}:{};if(Array.isArray(c0.oh))d.oh=c0.oh;if(c0.ofx)d.ofx=c0.ofx;// 🛢 (v233) السجل يفضل (setDoc بيستبدل المستند كله)
   // (v236) يتسجّل «تغيير» بس لسيارة موجودة والرقم الجديد أكبر (تصحيح رقم غلط لتحت أو أول إدخال لسيارة جديدة = تصحيح، مش تغيير زيت)
   const logIt=g("clh")&&g("clh").checked;// إدخال قديم (من الأقدم للأحدث) أو أول تسجيل: بالعلامة
   if(ctxEd&&d.oilLast>0&&d.oilLast!==N(c0.oilLast)&&(logIt||(N(c0.oilLast)>0&&d.oilLast>N(c0.oilLast)))){try{const fs=await getDoc(doc(X.db,"cars",ctxEd));if(fs.exists()&&Array.isArray(fs.data().oh))d.oh=fs.data().oh}catch(e){}const dt=/^\d{4}-\d{2}-\d{2}$/.test(g("cld").value)&&g("cld").value<=today()?g("cld").value:today(),cs=String(g("clc").value||"").trim(),me=X.me||{};
    const e={odo:d.oilLast,dt,at:Date.now(),s:"m",by:String(me.n||"").slice(0,60)};if(cs){const v=N(toEn(cs));if(!(v>=0&&v<=100000)){X.toast("مبلغ تغيير الزيت غير صحيح","er");return}e.c=v}d.oh=ohAdd(d,e)}
   await setDoc(doc(X.db,"cars",ctxEd||doc(collection(X.db,"cars")).id),d);closeM();X.toast("تم الحفظ");
  }
  else if(a==="cardel"){if(ctxEd&&confirm("حذف السيارة؟ ستبقى الرحلات القديمة في السجل."))await deleteDoc(doc(X.db,"cars",ctxEd));closeM()}
  else if(a==="ohv")oilLogM(id);
  else if(a==="ohx")oilCsv(id);
  else if(a==="oilv"){const s=await getDoc(doc(X.db,"oilimg",id));const im=s.exists()?s.data().img:"";if(im)zoomOpen(im,"🛢 فاتورة تغيير الزيت");else X.toast("لا توجد صورة","er")}
  else if(a==="oilok"||a==="oilno"){
   const o=OIL.find(x=>x.id===id);if(!o)return;let c=CARS.find(x=>x.id===o.car);const me=X.me||{},rv={e:String(me.e||"").toLowerCase(),n:String(me.n||"").slice(0,60),at:Date.now()};
   if(a==="oilno"){const why=(prompt("سبب رفض البلاغ (يصل للسائق):")||"").trim();if(why.length<2){if(why)X.toast("اكتب سبباً واضحاً","er");return}rv.note=why.slice(0,200);
    await updateDoc(doc(X.db,"oil",id),{st:"no",rv,upd:Date.now()});if(X.ping)X.ping([],[],[id]);X.toast("رُفض البلاغ وأُبلغ السائق");return}
   if(!c){X.toast("السيارة محذوفة من المنصة؛ ارفض البلاغ","er");return}
   const v=prompt(`عداد آخر تغيير زيت لـ ${c.name} (عدّله إذا كان الرقم خاطئاً):`,String(N(o.odo)));if(v===null)return;const odo=N(toEn(v));
   if(!(odo>0)||odo>9999999){X.toast("رقم العداد غير صحيح","er");return}
   if(N(c.oilLast)>odo&&!confirm(`المسجّل الآن على السيارة ${fmt(N(c.oilLast))} كم، وهذا أقل منه. تسجيله رغم ذلك؟`))return;
   try{const fs=await getDoc(doc(X.db,"cars",c.id));if(fs.exists())c=Object.assign({},c,fs.data())}catch(e){}// (v236) أحدث سجل قبل الإضافة (موافقتين في نفس اللحظة ماتمسحش بعض)
   rv.odo=odo;const he={odo,dt:/^\d{4}-\d{2}-\d{2}$/.test(o.dt||"")?o.dt:today(),at:Date.now(),s:"d",d:String(o.drvn||o.drv||"").slice(0,60),by:rv.n,oid:id,im:o.img?1:0};if(o.cost!=null)he.c=N(o.cost);
   const b=writeBatch(X.db);b.update(doc(X.db,"cars",c.id),{oilLast:odo,oh:ohAdd(c,he)});b.update(doc(X.db,"oil",id),{st:"ok",rv,upd:Date.now()});
   await b.commit();if(X.ping)X.ping([],[],[id]);X.toast(`سُجّل تغيير الزيت على ${c.name} عند ${fmt(odo)} كم ✅`);
  }
  else if(a==="fuel")fuelForm(id);
  else if(a==="fuelsave"){
   const c=CARS.find(x=>x.id===g("fc").value),dv=DRV.find(x=>x.id===g("fd").value),l=N(toEn(g("fl").value)),m=N(toEn(g("fm").value)),o=N(toEn(g("fo").value));
   if(!c||!(l>0)||!(o>0)){X.toast("اختر السيارة واكتب اللترات والعداد");return}
   await setDoc(doc(collection(X.db,"fuel")),{drv:dv?dv.id:"admin",drvn:dv?dv.name:"المستودع",car:c.id,carn:c.name,ts:Date.now(),dt:g("fdt").value||today(),liters:l,cost:m,odo:o,full:g("ff").checked});closeM();X.toast("تم التسجيل");
  }
  else if(a==="fx"){if(confirm("حذف التعبئة؟"))await deleteDoc(doc(X.db,"fuel",id))}
  else if(a==="trd")tripDetail(id);
  else if(a==="xnew")xForm();
  else if(a==="xtype")xForm(t.dataset.v);
  else if(a==="xsave")await xSave(t);
  else if(a==="xco")xcoForm(id);
  else if(a==="xcosave")await xcoSave(t);
  else if(a==="xlink"){const t0=TR.find(x=>x.id===id);if(t0&&t0.ext&&t0.ext.tok)xShow(t0.ext,t0.drvn)}
  else if(a==="xcp")cpy(t.dataset.v);
  else if(a==="trx"){if(confirm("حذف الرحلة من السجل؟"))await deleteDoc(doc(X.db,"trips",id))}
  else if(a==="rep")report();
  else if(a==="mrep")monthReport();
  else if(a==="asg"){
   const dv=DRV.find(x=>x.id===document.querySelector(`[data-asd="${id}"]`).value),c=CARS.find(x=>x.id===document.querySelector(`[data-asc="${id}"]`).value),r=X.R().find(x=>x.id===id);
   if(!dv||!c){X.toast("اختر السائق والسيارة");return}
   const u={asg:{drv:dv.id,drvn:dv.name,car:c.id,carn:c.name+(c.plate?" "+c.plate:"")},upd:Date.now()};if(r&&r.st==="new")u.st="prep";
   await updateDoc(doc(X.db,"requests",id),u);if(X.ping)X.ping([id]);X.toast("تم التعيين: "+dv.name);
  }
  else if(a==="unasg"){await updateDoc(doc(X.db,"requests",id),{asg:null,upd:Date.now()});X.toast("أُلغي التعيين")}
  else if(a==="rasg"||a==="rasgall"){if(X.view)return;const oR=X.R().filter(r=>(r.st==="new"||r.st==="prep")&&!(r.asg&&String(r.asg.drv||"").charAt(0)==="x"));const S=rtSugg(oR),L=a==="rasg"?S.filter(s=>s.r.id===id&&s.e.drv===t.dataset.drv):S;
   if(!L.length){X.toast("تغيّرت البيانات، راجع القائمة");X.redraw();return}if(a==="rasgall"&&!confirm("إضافة "+L.length+" تحويل لطرق السواقين؟"))return;t.disabled=true;
   try{const n=await rtAssign(L);if(n)X.toast(a==="rasg"?"أُضيف التحويل لـ "+(DRV.find(v=>v.id===L[0].e.drv)||{}).name:"أُضيف "+n+" تحويل")}catch(e){t.disabled=false;X.toast("تعذّر الحفظ، حاول مرة أخرى")}}
  else if(a==="bulk"){
   const dv=DRV.find(x=>x.id===bkD),c=CARS.find(x=>x.id===bkC),rs=X.R().filter(r=>BK.has(r.id)&&(r.st==="new"||r.st==="prep"));
   if(!rs.length){X.toast("حدّد طلباً واحداً على الأقل");return}
   if(!dv||!c){X.toast("اختر السائق والسيارة");return}
   const b=writeBatch(X.db),ts=Date.now(),asg={drv:dv.id,drvn:dv.name,car:c.id,carn:c.name+(c.plate?" "+c.plate:"")};
   rs.forEach(r=>{const u={asg,upd:ts};if(r.st==="new")u.st="prep";b.update(doc(X.db,"requests",r.id),u)});
   await b.commit();if(X.ping)X.ping(rs.map(r=>r.id));BK.clear();X.toast(`تم تعيين ${rs.length} طلب لـ ${dv.name}`);
  }
  else if(a==="tsrm"){
   // 🚚 (18 نوفمبر 2026، عاجل) إزالة توصيلة واحدة لم تُسلَّم من رحلة جارية. قبل كده الحل الوحيد كان إنهاء الرحلة كلها.
   // مكرّرة (نفس الطلب مرتين في الرحلة): بنشيل النسخة دي بس والطلب يفضل "في الطريق". غير كده: الطلب يرجع "قيد التجهيز" من غير سائق.
   if(!X.admin||X.view){X.toast("إزالة توصيلة من رحلة جارية للمدير فقط");return}
   const t0=TR.find(x=>x.id===id);if(!t0||t0.st!=="active"){X.toast("هذه الرحلة لم تعد جارية");return}
   const st=Array.isArray(t0.stops)?t0.stops:[],i=+t.dataset.i,s=st[i];
   if(!s||s.rid!==t.dataset.rid){X.toast("الرحلة تغيّرت الآن، أعد المحاولة");return}
   if(s.arr){X.toast("هذه التوصيلة سُلِّمت بالفعل ولا يمكن إزالتها");return}
   const twice=st.filter(x=>x.rid===s.rid).length>1,rq=X.R().find(r=>r.id===s.rid);
   if(!confirm(twice?`إزالة التوصيلة المكرّرة «${s.brn}» من رحلة ${t0.drvn}؟\n\nالنسخة الأخرى تبقى في الرحلة والطلب يبقى في الطريق.`:`إزالة «${s.brn}» (${s.no||""}) من رحلة ${t0.drvn}؟\n\nسيرجع الطلب إلى "قيد التجهيز" بدون سائق، وتستطيع تعيينه من جديد.`))return;
   const b=writeBatch(X.db),ts=Date.now();
   b.update(doc(X.db,"trips",id),{stops:st.filter((x,k)=>k!==i)});
   const back=!twice&&rq&&(rq.st==="go"||rq.st==="prep");
   if(back)b.update(doc(X.db,"requests",s.rid),{st:"prep",asg:null,upd:ts});
   await b.commit();if(s.x&&!twice&&X.errBack)await X.errBack([s.rid]);/* 🧭 (v223) المشوار يرجع «بانتظار خروج السائق» */if(X.ping)X.ping(back?[s.rid]:[],[id]);X.toast(twice?"أُزيلت التوصيلة المكرّرة من الرحلة":back?"أُزيلت من الرحلة، والطلب رجع إلى قيد التجهيز":"أُزيلت من الرحلة");
  }
  else if(a==="fxno"){
   const q=OFXQ.find(x=>x.id===id);if(!q||X.view)return;const why=(prompt("سبب رفض طلب التصحيح (يصل للسائق):")||"").trim();if(why.length<2){if(why)X.toast("اكتب سبباً واضحاً","er");return}
   const me=X.me||{};await updateDoc(doc(X.db,"odofx",id),{st:"no",rv:{e:String(me.e||"").toLowerCase(),n:String(me.n||"").slice(0,60),at:Date.now(),note:why.slice(0,200)},upd:Date.now()});X.toast("رُفض الطلب وأُبلغ السائق");
  }
  else if(a==="fxok"){
   // ✏️ (v580) الموافقة على طلب السائق: تُصحَّح القراءة في الرحلة والسيارة ويُقفل الطلب في دفعة واحدة
   const q=OFXQ.find(x=>x.id===id);if(!q||X.view)return;let t0=TR.find(x=>x.id===q.trip);
   if(!t0){try{const sn=await getDoc(doc(X.db,"trips",q.trip));if(sn.exists())t0=Object.assign({id:q.trip},sn.data())}catch(x){}}
   if(!t0){X.toast("الرحلة غير موجودة؛ ارفض الطلب","er");return}
   const R=odoRows(t0),r=R.find(x=>x.k===q.k);if(!r){X.toast("هذه القراءة لم تعد موجودة في الرحلة؛ ارفض الطلب","er");return}
   if(r.v!==N(q.old)){X.toast("القراءة تغيّرت بعد الطلب (الآن "+fmt(r.v)+")؛ صحّحها من تفاصيل الرحلة","er");return}
   r.v=N(q.v);let prev=0,bad=false;R.forEach(x=>{if(x.v<prev)bad=true;prev=x.v});
   if(bad){X.toast("الرقم المطلوب لا يتسق مع القراءات المجاورة؛ صحّحه من تفاصيل الرحلة ← تصحيح العداد","er");return}
   if(!confirm("تصحيح "+fxLabel(q).replace(/&[a-z#0-9]+;/g,"")+" من "+fmt(N(q.old))+" إلى "+fmt(N(q.v))+"؟"))return;
   const me=X.me||{},at=Date.now(),who={e:String(me.e||"").toLowerCase(),n:String(me.n||"").slice(0,60)},u={ofx:{e:who.e,n:who.n,at,why:("طلب السائق"+(q.note?": "+q.note:"")).slice(0,120)}};
   if(q.k==="0")u.odo0=r.v;else if(q.k==="1")u.odo1=r.v;else u.stops=(t0.stops||[]).map(s=>"s"+s.rid===q.k?Object.assign({},s,{odo:r.v}):s);
   const b=writeBatch(X.db);b.update(doc(X.db,"trips",t0.id),u);if(CARS.some(c=>c.id===t0.car))b.update(doc(X.db,"cars",t0.car),{ofx:{v:prev,at}});
   b.update(doc(X.db,"odofx",id),{st:"ok",rv:{e:who.e,n:who.n,at},upd:at});await b.commit();X.toast("صُحّح العداد ✅ يستطيع السائق المتابعة الآن");
  }
  else if(a==="odofix"){odoFixForm(id)}
  else if(a==="odosave"){
   const t0=TR.find(x=>x.id===odoFx);if(!t0||!X.admin||X.view)return;const ins=[].slice.call(box().querySelectorAll(".odfx")),nv={};let prev=0,bad="",chg=0;
   ins.forEach(i=>{const v=N(toEn(i.value));if(!(v>0)||v>9999999)bad=bad||"اكتب قراءة صحيحة في كل خانة";else if(v<prev)bad=bad||"لا يجوز أن تقل قراءة عن التي قبلها";prev=v;nv[i.getAttribute("data-k")]=v;if(v!==N(i.getAttribute("data-v0")))chg++});
   if(bad){X.toast(bad,"er");return}if(!chg){X.toast("لم تغيّر أي قراءة","er");return}
   const why=g("odfw").value.trim();if(why.length<2){X.toast("اكتب سبب التصحيح","er");return}
   const me=X.me||{},at=Date.now(),u={odo0:nv["0"],stops:(t0.stops||[]).map(s=>nv["s"+s.rid]!==undefined&&s.arr&&N(s.odo)>0?Object.assign({},s,{odo:nv["s"+s.rid]}):s),ofx:{e:String(me.e||"").toLowerCase(),n:String(me.n||"").slice(0,60),at,why:why.slice(0,120)}};
   if(t0.st==="done")u.odo1=nv["1"];
   const b=writeBatch(X.db);b.update(doc(X.db,"trips",t0.id),u);
   // آخر قراءة صحيحة على السيارة: جوال السائق يقرؤها ويمسح الرقم الخاطئ المحفوظ عنده
   if(CARS.some(c=>c.id===t0.car))b.update(doc(X.db,"cars",t0.car),{ofx:{v:prev,at}});
   await b.commit();odoFx=null;X.toast("صُحّح العداد ✅ يستطيع السائق المتابعة الآن");closeM();
  }
  else if(a==="tend"){
   // رحلة السائق نسي يقفلها: المستودع يقفلها، والفروع اللي ماوصلهاش ترجع "قيد التجهيز"
   const t0=TR.find(x=>x.id===id);if(!t0||t0.st!=="active")return;const left=(t0.stops||[]).filter(s=>!s.arr);
   const o=prompt(`إنهاء رحلة ${t0.drvn}.\n${left.length?`يوجد ${left.length} توصيلة لم تُسلَّم وسترجع إلى "قيد التجهيز".\n`:""}اكتب قراءة العداد في نهاية الرحلة (اتركها فارغة إن لم تكن معروفة):`,"");if(o===null)return;
   // مش معروف: آخر قراءة في الرحلة (آخر تسليم أو البداية)
   const lo=Math.max(N(t0.odo0),...(t0.stops||[]).map(s=>N(s.odo))),odo=N(toEn(o))||lo;if(odo<lo){X.toast("يجب أن يكون العداد "+fmt(lo)+" أو أكثر (آخر قراءة في الرحلة)");return}
   const b=writeBatch(X.db),ts=Date.now();
   b.update(doc(X.db,"trips",id),{st:"done",end:ts,odo1:odo,forced:true,note:"أنهاها المستودع"+(N(toEn(o))?"":" (العداد غير معروف)")});
   // (نوفمبر 2026) طلب اتمسح وهو في الرحلة: مانكتبش عليه، وإلا الإنهاء كله بيترفض (permission-denied) والرحلة بتعلق
   // (رحلة خارجية: التعيين بيتشال كمان، علشان الطلب يتعيّن لسواق تاني. وإنهاؤها بيوقّف رابط السواق)
   left.filter(s=>X.R().some(r=>r.id===s.rid)).forEach(s=>b.update(doc(X.db,"requests",s.rid),{st:"prep",upd:ts,...(t0.ext?{asg:null}:{})}));
   await b.commit();if(X.errBack)await X.errBack(left.filter(s=>s.x).map(s=>s.rid));if(X.ping)X.ping(left.map(s=>s.rid),[id]);X.toast("تم إنهاء الرحلة");
  }
  else if(a==="drv"){const nm=(prompt("اسم السائق:","")||"").trim();if(!nm)return;const ph=(prompt("رقم جوال السائق (اختياري، مثلاً 0551234567):","")||"").trim();const c=await mkDriver(nm.slice(0,60),toEn(ph).slice(0,20));X.toast("تم إنشاء حساب "+c)}
  else if(a==="dedit"){const d=DRV.find(x=>x.id===id);if(!d)return;ctxEd=id;
   openM(`<h3>تعديل بيانات السائق (${E(id)})</h3><label>الاسم</label><input id="dn" maxlength="60" value="${E(d.name||"")}"><label>رقم الجوال</label><input id="dph" maxlength="20" inputmode="tel" dir="ltr" placeholder="0551234567" value="${E(d.phone||"")}">
   <div class="fl2" style="margin-top:16px"><button class="bt p" data-fl="dsave" type="button">حفظ</button><button class="bt" data-fl="cancel" type="button">رجوع</button></div>`)}
  else if(a==="dsave"){const nm=g("dn").value.trim();if(!nm){X.toast("اكتب الاسم");return}await setDoc(doc(X.db,"drivers",ctxEd),{name:nm.slice(0,60),phone:toEn(g("dph").value).trim().slice(0,20)},{merge:true});closeM();X.toast("تم الحفظ")}
  else if(a==="dwa"){const d=DRV.find(x=>x.id===id);if(!d)return;const n=waNum(d.phone);if(!n){X.toast("سجّل رقم جوال السائق أولاً من تعديل");return}
   window.open(`https://wa.me/${n}?text=${encodeURIComponent(PW[id]?dmsg(d):"أهلاً "+d.name)}`,"_blank","noopener")}
  else if(a==="spw"){const el=document.querySelector(`[data-fpw="${id}"]`);if(el){const sh=el.dataset.v==="1";el.textContent=sh?"••••••••":PW[id];el.dataset.v=sh?"0":"1";t.textContent=sh?"إظهار":"إخفاء"}}
  else if(a==="dtg"){const d=DRV.find(x=>x.id===id);if(d&&(!d.enabled||confirm("تعطيل السائق؟")))await setDoc(doc(X.db,"drivers",id),{enabled:!d.enabled},{merge:true})}
  else if(a==="dpw"){
   const d=DRV.find(x=>x.id===id);if(!d)return;
   const q=prompt("كلمة المرور الجديدة (6 أحرف على الأقل). اتركها فارغة لتوليد واحدة:","");if(q===null)return;
   const nw=q.trim()||genPw();
   try{await adminSetPw(emailOf(id),nw)}catch(x){X.toast(x&&x.code==="x/not-allowed"?"غير مسموح لك بتغيير كلمة مرور هذا الحساب":x&&x.code==="x/no-user"?"لا يوجد حساب دخول لهذا المستخدم":x&&x.code==="auth/weak-password"?"كلمة المرور ضعيفة (6 أحرف على الأقل)":"تعذّر تغيير كلمة المرور. تأكد من تحديث الخادم (wrangler deploy) وأن الإنترنت يعمل","er");return}
   tmpPw[id]=nw;X.toast("تم تغيير كلمة المرور ✅ انسخ الرسالة الآن: الكلمة لا تُحفظ ولن تظهر بعد إغلاق الصفحة");if(X.redraw)X.redraw();
  }
  else if(a==="gps"||a==="gnew"){
   const d=DRV.find(x=>x.id===id);if(!d)return;
   if(a==="gnew"&&!confirm("رمز جديد؟ سيتوقف الرمز القديم عن العمل، ويجب على السائق كتابة الجديد في التطبيق."))return;
   if(!d.gps||a==="gnew"){const tok=gpsTok();await updateDoc(doc(X.db,"drivers",id),{gps:tok});d.gps=tok}
   gpsForm(d);
  }
  else if(a==="gcp")cpy(t.dataset.v);
  else if(a==="gmsg"){const d=DRV.find(x=>x.id===id);if(d&&d.gps)cpy(gpsMsg(d,d.gps))}
  else if(a==="dcp"){const d=DRV.find(x=>x.id===id);if(d&&PW[id])cpy(dmsg(d))}
 }catch(x){if(!(window.uiAuthErr&&uiAuthErr(x,"السائق")))X.toast("تعذر التنفيذ: "+(x&&x.code||x&&x.message))}
}
// بداية/نهاية الرحلة والتسليم: السيرفر بيبعتهم كإشعار للجهاز، فالصفحة بتعرض إشعار بس لو الجهاز ده مش متسجّل
function note(t,b,tag){X.toast(b?t+" — "+b:t);if(!pushOn())notify(t,b,tag);beep()}
export function alertsCount(){return X?alerts().length:0}
export function initFleet(ctx){
 X=ctx;stop();
 if(!g("fl-css")){const s=document.createElement("style");s.id="fl-css";s.textContent=CSS+MAP_CSS;document.head.appendChild(s);ensurePrintCss()}
 if(!window.__flc){window.__flc=1;document.addEventListener("click",click);document.addEventListener("change",e=>{const t=e.target;if(t.id&&t.id.indexOf("flrq-")===0){rqSet(t);return}if(t.id==="fday"){if(t.value==="__older"){const m=oldMonth(),fix=()=>{X.redraw();const s=g("fday");if(s&&fday)s.value=fday};// (اللوحة بتحافظ على اختيار القوائم بعد الرسم، فبنظبطه بإيدنا)
   if(m)loadMonth(m).then(()=>{const ds=[...new Set(TR.filter(x=>monthOf(x.start)===m).map(x=>dk(x.start)))].sort().reverse();if(ds.length)fday=ds[0];else X.toast("لا توجد رحلات في "+m);fix()});else fix();return}fday=t.value;X.redraw()}if(t.id==="fmon"){fmon=t.value;loadMonth(fmon).then(()=>X.redraw())}
  // التعيين الجماعي: بنحفظ الاختيار في الذاكرة علشان التحديث اللحظي مايمسحوش
  if(t.id==="bkd")bkD=t.value;if(t.id==="bkc")bkC=t.value;
  if(t.id==="flrt"){const v=Math.max(5,Math.min(60,Math.round(N(t.value)/5)*5||15));RTH=v;try{localStorage.setItem("fl_rt",String(v))}catch(e){}X.redraw()}
  if(t.dataset&&t.dataset.bk){t.checked?BK.add(t.dataset.bk):BK.delete(t.dataset.bk)}
  if(t.id==="bkall")document.querySelectorAll("[data-bk]").forEach(c=>{c.checked=t.checked;t.checked?BK.add(c.dataset.bk):BK.delete(c.dataset.bk)});
  if(t.id==="bkall"||(t.dataset&&t.dataset.bk)){const n=g("bkn");if(n)n.textContent=BK.size}})}
 pT=null;pF=null;
 const draw=()=>{if(X.tab()==="fl"&&mode==="")X.redraw()};
 un.push(onSnapshot(collection(X.db,"cars"),sn=>{CARS=sn.docs.map(d=>({id:d.id,...d.data()}));draw()},()=>{}));
 un.push(onSnapshot(collection(X.db,"drivers"),sn=>{DRV=sn.docs.map(d=>({id:d.id,...d.data()}));draw();syncDdir()},()=>{}));
 // أسماء السائقين للشات (ddir): الفروع والموظفين بيختاروا منها يكلّموا مين. بتتظبط لوحدها هنا (المدير بس)
 if(X.admin)un.push(onSnapshot(collection(X.db,"ddir"),sn=>{DDR={};sn.docs.forEach(d=>{DDR[d.id]=d.data()});syncDdir()},()=>{}));
 PW=tmpPw;// 🔑 (18 نوفمبر 2026) كلمات المرور لا تُحفظ: ما أُنشئ أو تغيّر في فتحة الصفحة هذه فقط
 // توفير القراءات: بنسمع لايف الشهر ده واللي قبله بس (كانت سنة كاملة، وده كان هيخلّص حصة القراءة اليومية مع الوقت:
 // كل فتحة للوحة = كل رحلات السنة). الشهور الأقدم بتتحمّل مرة واحدة لما حد يختارها (loadMonth).
 const since=liveSince();
 un.push(onSnapshot(query(collection(X.db,"trips"),where("start",">=",since)),sn=>{
  const nx=sn.docs.map(d=>({id:d.id,...d.data()}));
  if(pT)nx.forEach(t=>{const o=pT[t.id];if(!o){if(t.st==="active")note("🚚 بدأت رحلة",`${t.drvn} — ${t.carn}`,"t"+t.id)}else{const n=(Array.isArray(t.stops)?t.stops:[]).filter(s=>s.arr),oo=o.n;if(n.length>oo){const s=n[n.length-1];note("📦 وصلت توصيلة",`${t.drvn} → ${s.brn}`,"s"+t.id+n.length)}if(o.st==="active"&&t.st==="done")note("🏁 انتهت رحلة",`${t.drvn} — ${fmt(N(t.odo1)-N(t.odo0))} كم`,"d"+t.id)}});
  pT={};nx.forEach(t=>pT[t.id]={st:t.st,n:(Array.isArray(t.stops)?t.stops:[]).filter(s=>s.arr).length});TRL=nx;mergeOld();draw();syncGeo();
 },()=>X.toast("تعذر قراءة الرحلات. حدّث القواعد (Rules)")));
 un.push(onSnapshot(doc(X.db,"geo","main"),d=>{GEOD=d.exists()?d.data():null;geoReady=true;syncGeo()},()=>{}));
 // مكان السائقين اللايف (كل ~20 ثانية من تطبيق التتبع): بيحرّك العربيات على الخريطة بس (من غير ما اللوحة كلها تترسم مجدداً)

 un.push(onSnapshot(query(collection(X.db,"fuel"),where("ts",">=",since)),sn=>{
  FUL=sn.docs.map(d=>({id:d.id,...d.data()}));mergeOld();
  if(pF)FUL.forEach(f=>{if(!(f.id in pF)&&f.drv!=="admin")X.toast(`⛽ ${f.drvn}: ${fmt(f.liters)} لتر بنزين`)});
  pF={};FUL.forEach(f=>pF[f.id]=1);draw();
 },()=>{}));
  pX=null;un.push(onSnapshot(query(collection(X.db,"odofx"),where("st","==","pend")),sn=>{
   OFXQ=sn.docs.map(d=>({id:d.id,...d.data()}));
   if(pX)OFXQ.forEach(o=>{if(!pX[o.id])X.toast("✏️ "+(o.drvn||"")+": طلب تصحيح عداد "+(o.carn||""))});
   pX={};OFXQ.forEach(o=>pX[o.id]=1);draw();
  },()=>{}));
  pO=null;un.push(onSnapshot(query(collection(X.db,"oil"),where("st","==","pend")),sn=>{
  OIL=sn.docs.map(d=>({id:d.id,...d.data()}));
  if(pO)OIL.forEach(o=>{if(!pO[o.id])X.toast(`🛢 ${o.drvn}: غيّر زيت ${o.carn}`)});
  pO={};OIL.forEach(o=>pO[o.id]=1);draw();
 },()=>{}));
}
export function stop(){un.forEach(f=>f());un=[];OIL=[];pO=null;OFXQ=[];pX=null;FC="";FD="";RQT=new Set();RQB=false;liveStop();DDR=null;dropLive();dropM();CARS=[];DRV=[];TR=[];FU=[];TRL=[];FUL=[];OLDT=new Map();OLDF=new Map();LOADED=new Set();PW={};GEOD=null;geoReady=false;mode="";const m=g("flm");if(m){m.className="fm";m.innerHTML=""}}
