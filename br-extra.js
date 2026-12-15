// صفحة الفرع: تأكيد الاستلام + التنبيهات + تثبيت التطبيق
import {doc,getDoc,updateDoc,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {E,N} from "./cust.js";
import {regSW} from "./notify.js";
const g=id=>document.getElementById(id);
const toEn=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g,".").replace(/[٬,]/g,"");
let X=null;
const CSS=`
#me .tl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-inline-start:auto}
.xm{display:none;position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.55);overflow:auto;padding:16px}.xm.on{display:block}
.xk{max-width:520px;margin:4vh auto;background:var(--card);border-radius:18px;padding:20px}.xk h3{margin:0 0 10px}.xk label{display:block;color:var(--mut);font-size:13px;margin:12px 0 4px}
.xk textarea{width:100%;background:var(--field);border:1.5px solid transparent;border-radius:11px;padding:10px 12px;font:inherit;color:var(--ink)}
.xk .row{display:flex;gap:10px;margin-top:16px}.xk .row .b{flex:1}
.xk table{width:100%;border-collapse:collapse;font-size:14px}.xk th{text-align:right;color:var(--mut);font-weight:500;padding:4px;border-bottom:2px solid var(--acc);font-size:13px}.xk td{padding:5px 4px;border-bottom:1px solid var(--line)}.xk td input{padding:6px;text-align:center;width:64px;font-weight:700}
.mr{flex-wrap:wrap}.rcvb{background:var(--btn);color:var(--btnink);border:0;border-radius:10px;padding:7px 14px;font:inherit;font-weight:700;cursor:pointer}
.chp.recv{background:#e9ecd9;color:#3f4a22}.chp.go{background:#f2e5ee;color:#1c4f86}.rcn{font-size:13px;color:#8a2218;font-weight:700}.gon{font-size:13px;color:#1c4f86;font-weight:700;width:100%}
.bo-tr td{border-bottom:1px solid var(--line);padding:2px 4px 8px}.bo-ch{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:13px}.bo-lb{color:var(--mut)}
.bo-tg{color:#1c4f86;font-weight:700}
.bo-sum{font-size:13px;color:#1c4f86;margin-top:8px}.bo-sum:empty{display:none}
.bo-cf{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px}
.bo-cfk{width:100%;max-width:440px;max-height:86vh;overflow:auto;background:var(--card);border-radius:18px;padding:20px;text-align:start}.bo-cfk h3{margin:0 0 8px;color:#8a2218}.bo-cfk p{margin:6px 0;font-size:14px}
.bo-cfl{margin:8px 0;padding:8px 10px;border-radius:11px;background:var(--field);font-size:13px;max-height:30vh;overflow:auto}.bo-cfl div{padding:2px 0}
:where([data-theme=dark]) .bo-tg{color:#9cc7f0}:where([data-theme=dark]) .bo-cfk h3{color:#f1a5a0}:where([data-theme=dark]) .bo-sum{color:#9cc7f0}
:where([data-theme=dark]) .chp.recv{background:#262a1b;color:#b9c68a}:where([data-theme=dark]) .chp.go{background:#14304d;color:#9cc7f0}:where([data-theme=dark]) .gon{color:#9cc7f0}
`;
function ui(){
 if(g("cx-css"))return;
 const s=document.createElement("style");s.id="cx-css";s.textContent=CSS;document.head.appendChild(s);
 const mx=g("mx"),tl=document.createElement("div");tl.className="tl";
 // (v172) الجرس وزر التثبيت صارا داخل ⚙ الإعدادات (tzset.js). هنا حاوية الأزرار فقط: «المحادثات» (bchat.js) ثم ⚙ (#mx)
 mx.before(tl);tl.appendChild(mx);
 const xm=document.createElement("div");xm.id="xm";xm.className="xm";document.body.appendChild(xm);
 xm.onclick=e=>{if(e.target===xm)closeX()};
 g("ml").addEventListener("click",e=>{const b=e.target.closest("[data-rcv]");if(b)openRcv(b.dataset.rcv)});
}
const closeX=()=>{g("xm").className="xm";g("xm").innerHTML=""};
const openX=h=>{g("xm").innerHTML=`<div class="xk">${h}</div>`;g("xm").className="xm on"};
// 📦 (v482) الباك أوردر: أي سطر استُلم أقل من المطلوب = الباقي «باك أوردر» يُرسل لاحقاً (b=1)، بلا اختيار (طلب محمد: «شيل تالف أو ناقص وخلي باك أوردر بس»).
//   الطلب الجديد بالباقي تُنشئه قاعدة البيانات نفسها (priv.ord_bo) من أسطر الطلب، و i = رقم السطر في r.rows الأصلي.
const rcvVal=inp=>Math.max(0,Math.min(99999,Math.round(+toEn(inp.value)||0)));
function boPaint(rows){
 let n=0,pc=0;
 document.querySelectorAll("#xm input[data-i]").forEach(inp=>{
  const i=+inp.dataset.i,x=rows[i],v=rcvVal(inp),sh=v<N(x.q),tr=document.querySelector(`#xm tr[data-boi="${i}"]`);if(!tr)return;
  tr.style.display=sh?"":"none";
  const t=tr.querySelector(".bo-q");if(t)t.textContent=sh?String(N(x.q)-v):"";
  if(sh){n++;pc+=N(x.q)-v}
 });
 const s=g("bo-sum");if(s)s.innerHTML=n?`📦 سيُنشأ طلب «باك أوردر» بالباقي: <b>${n}</b> سطر · <b>${pc}</b> قطعة، ويظهر لك بعد التأكيد برقم الطلب نفسه مع <bdi dir="ltr">-B</bdi>`:"";
}
// 📦 (v482) قبل تسجيل استلام ناقص: نافذة في نص الشاشة تقول للفرع إنه يستلم أقل من المطلوب وإن الباقي سيصبح باك أوردر (طلب محمد)
function boAsk(r,lines,go){
 const old=document.querySelector("#xm .bo-cf");if(old)old.remove();
 const bl=lines.filter(x=>x.b),got=bl.reduce((a,x)=>a+N(x.r),0),want=bl.reduce((a,x)=>a+N(x.q),0),rest=want-got,no=(r.bo&&r.bo.no)||r.no||"";
 const d=document.createElement("div");d.className="bo-cf";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
 d.innerHTML=`<div class="bo-cfk"><h3>📦 أنت تستلم أقل من المطلوب</h3><p>في الطلب <bdi dir="ltr">${E(r.no)}</bdi> استلمت <b>${got}</b> قطعة من <b>${want}</b> في ${bl.length} سطر:</p>
 <div class="bo-cfl">${bl.map(x=>`<div><bdi dir="ltr">${E(x.k)} ${E(x.c||"")} ${E(x.z||"")}</bdi>: مطلوب ${N(x.q)} · استلمت ${N(x.r)} · الباقي <b>${N(x.q)-N(x.r)}</b></div>`).join("")}</div>
 <p class="bo-tg">سيُنشأ طلب «باك أوردر» بالباقي (${rest} قطعة) برقم <bdi dir="ltr">${E(no)}-B</bdi>، ويرسله المستودع إليك لاحقاً.</p>
 <div class="row"><button class="b" id="bo-cf0" type="button">رجوع للتعديل</button><button class="b p" id="bo-cf1" type="button">نعم، استلمت وأنشئ باك أوردر</button></div></div>`;
 g("xm").appendChild(d);
 d.onclick=e=>{e.stopPropagation();if(e.target===d||e.target.id==="bo-cf0")d.remove();else if(e.target.closest("#bo-cf1")){d.remove();go()}};
 const b=g("bo-cf1");if(b)b.focus();
}
function openRcv(id){
 const r=(X.reqs()||{})[id];if(!r||r.st!=="done")return;
 // الصنف غير المتوفر ماوصلش أصلاً، فمابيتأكدش استلامه. oi = رقم السطر في الطلب الأصلي
 const rows=(Array.isArray(r.rows)?r.rows:[]).map((x,oi)=>x&&typeof x==="object"?Object.assign({},x,{oi}):null).filter(x=>x&&!x.na).slice(0,400);
 openX(`<h3>تأكيد استلام طلب <bdi dir="ltr">${E(r.no)}</bdi></h3><p style="margin:0 0 8px;color:var(--mut);font-size:14px">إن وصل كل شيء كما هو اضغط تأكيد مباشرة. وإن وصل أقل اكتب الكمية التي استلمتها فعلاً، والباقي يصبح «باك أوردر» يُرسل لاحقاً.</p>
 <div style="max-height:46vh;overflow:auto"><table><thead><tr><th>الكود</th><th>اللون</th><th>المقاس</th><th>مطلوب</th><th>استلمت</th></tr></thead><tbody>${rows.map((x,i)=>`<tr><td><bdi dir="ltr">${E(x.k)}</bdi></td><td><bdi dir="ltr">${E(x.c||"-")}</bdi></td><td>${E(x.z||"")}</td><td><b>${N(x.q)}</b></td><td><input data-i="${i}" type="number" inputmode="numeric" min="0" max="99999" value="${N(x.q)}"></td></tr><tr class="bo-tr" data-boi="${i}" style="display:none"><td colspan="5"><div class="bo-ch"><span class="bo-tg">📦 باك أوردر:</span><span class="bo-lb">الباقي <b class="bo-q"></b> يُرسل لاحقاً</span></div></td></tr>`).join("")}</tbody></table></div>
 <div id="bo-sum" class="bo-sum"></div>
 <label for="rn">ملاحظات</label><textarea id="rn" rows="2" maxlength="500" placeholder="اختياري"></textarea>
 <div class="row"><button class="b" id="rc0" type="button">رجوع</button><button class="b p" id="rc1" type="button">✅ تأكيد الاستلام</button></div>`);
 g("rc0").onclick=closeX;
 const xk=g("xm");
 xk.oninput=e=>{if(e.target&&e.target.matches("input[data-i]"))boPaint(rows)};
 xk.onclick=e=>{if(e.target===xk)closeX()};
 g("rc1").onclick=async(ev,sure)=>{
  const lines=[];document.querySelectorAll("#xm input[data-i]").forEach(inp=>{
   const i=+inp.dataset.i,x=rows[i],v=rcvVal(inp);
   if(v===N(x.q))return;
   const ln={k:String(x.k||"").slice(0,40),c:String(x.c||"").slice(0,40),z:String(x.z||"").slice(0,20),q:N(x.q),r:v};
   if(v<N(x.q)){ln.b=1;ln.i=x.oi}
   lines.push(ln);
  });
  const nbo=lines.filter(x=>x.b).length;
  const note=g("rn").value.trim().slice(0,500),rcv={at:Date.now(),ok:!lines.length&&!note,lines,note};
  if(!note)delete rcv.note;
  // 👥 (v215) الشخص يختم الاستلام باسمه، ومن كمبيوتر الفرع المسجّل فقط
  {const bp=X.bp?X.bp():null;if(bp)rcv.bp=bp}
  if(X.devOk&&!X.devOk()){X.toast("تأكيد الاستلام يتم من كمبيوتر الفرع المسجّل فقط. افتح المنصة من كمبيوتر الفرع","er");return}
  if(nbo&&sure!==true){boAsk(r,lines,()=>g("rc1").onclick(null,true));return}
  g("rc1").disabled=true;
  try{await withTimeout(updateDoc(doc(X.db,"requests",id),{st:"recv",rcv}),15000);if(X.ping)X.ping([id]);closeX();X.toast(rcv.ok?"تم تأكيد الاستلام ✅":nbo?"تم تسجيل الاستلام ✅ وأُنشئ طلب «باك أوردر» بالباقي":"تم تسجيل الاستلام مع الملاحظات ✅")}
  catch(e){
   // 🛟 (v237) الاستلام ممكن يكون اتسجّل والرد اتأخر: لو الطلب بقى «تم الاستلام» نعتبره نجح (كان الضغط تاني بيقول «غير مسموح»)
   try{const s=await withTimeout(getDoc(doc(X.db,"requests",id)),8000);if(s.exists()&&s.data().st==="recv"){if(X.ping)X.ping([id]);closeX();X.toast("تم تأكيد الاستلام ✅");return}}catch(x){}
   const b1=g("rc1");if(b1)b1.disabled=false;/* (v185) النافذة قد تكون أُغلقت قبل وصول الرد: كان يرمي خطأ ولا تظهر رسالة الفشل */const why=await failReason(e);X.toast(why==="denied"?"غير مسموح. ربما غيّر المستودع حالة الطلب.":FAIL_MSG[why],"er")}
 };
}
export function initBranch(ctx){X=ctx;ui()}
export function stopBranch(){if(g("xm"))closeX()}
regSW();
