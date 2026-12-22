// لوحة المستودع: عهدة المستودع (تسجيل العهدة + الفواتير + كشف الحساب + الإقفال)
import {collection,doc,setDoc,updateDoc,deleteDoc,onSnapshot,writeBatch,deleteField} from "./fb.js";
import {calc,CATS,E,N,fmt,today,shrink,stmtHtml,itemHtml,itemInfo,printStmt,stmtCsv,ensurePrintCss} from "./cust.js";
import {regSW,badge} from "./notify.js";
import {zoomOpen,zoomGallery} from "./zoom.js";
import {multiPick,saveExtras,loadExtras,dropExtras} from "./att.js";
import {fltNew,fltOn,fltHit,fltBar,fltLbl} from "./tzflt.js";
// (v441) الفلتر الموحّد FX: بحث + فترة (تاريخ الحركة) + النوع + البند. الرصيد الجاري يُحسب على كل الحركات ويُخفى عند الفلترة
const FX=fltNew();
const hitX=e=>fltHit(FX,{t:[e.note,e.inv,e.carn,e.cat,e.amt,fmt(e.amt),e.by&&e.by.n],d:e.dt,o:{ty:e.type,cat:e.cat}});
const selX=k=>[{k:"ty",l:"عهدة ومصروفات",v:[["in","العهدة المستلمة فقط",1],["exp","المصروفات فقط",1]]},{k:"cat",l:"كل البنود",v:allCats().concat(["عهدة"]).concat([...new Set(k.open.map(e=>e.cat).filter(c=>c&&!allCats().includes(c)&&c!=="عهدة"))]).map(c=>[c,c,1])}];
// (v533، طلب محمد) الفلتر مفعّل = زر الكشف يطبع الحركات المختارة فقط (كشف البند)، وبلا فلتر الكشف الكامل بالرصيد كما كان. كشف الإقفال دائماً كامل
const stLbl=()=>!fltOn(FX)?"🖨 كشف الحساب":FX.o.cat?"🖨 كشف حساب البند المختار":"🖨 كشف الحركات المختارة";
const g=id=>document.getElementById(id);
const toEn=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g,".").replace(/[٬,]/g,"");
const WH="المستودع الرئيسي";
let XC=[];// بنود العهدة اللي اتضافت من المنصة (cfg/cus)
const allCats=()=>{const o=CATS.filter(c=>c!=="أخرى");XC.forEach(c=>{if(c&&!o.includes(c)&&c!=="عهدة")o.push(c)});o.push("أخرى");return o};
let X=null,LA=[],SA=[],un=[],mode="",edit=null,img="",imgBusy=false,fc="";
const CSS=`
.cm{display:none;position:fixed;inset:0;z-index:75;background:rgba(0,0,0,.55);overflow:auto;padding:18px}.cm.on{display:block}
.ck2{max-width:520px;margin:4vh auto;background:var(--card);border-radius:18px;padding:20px 22px}.ck2 h3{margin:0 0 4px}.ck2 label{display:block;color:var(--mut);font-size:13px;margin:12px 0 4px}.ck2 input,.ck2 select{width:100%}
.bal{background:#2a1d2c;color:#fff;border-radius:16px;padding:18px 22px;margin-bottom:14px;display:flex;gap:26px;flex-wrap:wrap;align-items:center}.bal b{font-size:38px;direction:ltr;display:block;line-height:1.2}.bal small{color:#cfb1c8;display:block}.bal.neg b{color:#ec8070}
.am{font-weight:700;direction:ltr;white-space:nowrap}.am.in{color:var(--done)}.am.ex{color:#c4362b}
.ck2 .bt,.pan .bt,.bt.g,.fk .bt{width:auto}
img.rc{max-width:100%;border-radius:10px}
.nb2:empty{display:none}.nb2{background:#c4362b;color:#fff;border-radius:999px;font-size:12px;padding:0 7px;margin-inline-start:6px;font-weight:700}
.rcb{background:#f8d9d5;color:#8a2218;border-radius:10px;padding:8px 12px;margin:0 18px 12px;font-size:14px}.rcb.ok{background:#e9ecd9;color:#3f4a22}
.rq.recv{border-inline-start-color:var(--done);opacity:.85}.rq.recv .chp{background:#e9ecd9;color:#3f4a22}
.rq.go{border-inline-start-color:#3d7cc9}.rq.go .chp{background:#f2e5ee;color:#1c4f86}
.tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.tools button{white-space:nowrap}.tools button{background:none;border:1.5px solid #444;color:#ddd;border-radius:999px;padding:6px 14px;cursor:pointer;font:inherit;font-size:14px}
:where([data-theme=dark]) .rcb{background:#40191a;color:#f1a5a0}:where([data-theme=dark]) .rcb.ok{background:#262a1b;color:#b9c68a}:where([data-theme=dark]) .rq.go .chp{background:#14304d;color:#9cc7f0}
@media print{.cm{display:none!important}}
`;
let SAL=false;// (v238) الإقفالات اتقرت
const cur=()=>calc(LA,SA,SAL);
export function hdr(){if(!X)return;badge(X.newReqs())}
function sync(){if(X.tab()==="cus"||X.tab()==="fl")X.redraw();hdr()}
// ---------- التبويب ----------
// ✏️ (v363، محمد: «صلاحية التعديل على العهدة علشان أقدر أفتحها لأي حد») حذف الحركة والإقفال: المدير أو صاحب «تعديل العهدة» (p.ce مع p.cus)
const canEd=()=>!!X&&(X.admin===true||X.ce===true);
export function view(){
 ledgerOn();
 const k=cur(),pr=SA.filter(s=>s.st==="approved").sort((a,b)=>N(b.ts)-N(a.ts));
 const bycat={};k.open.filter(e=>e.type==="exp").forEach(e=>bycat[e.cat]=(bycat[e.cat]||0)+N(e.amt));
 const cats=Object.entries(bycat).sort((a,b)=>b[1]-a[1]),mx=cats.length?cats[0][1]:1;
 let run=k.opening;
 const fo=fltOn(FX),rows=k.open.map(e=>{run+=e.type==="in"?N(e.amt):-N(e.amt);return {e,run}}).filter(x=>hitX(x.e)),fsum=fo?rows.reduce((a,x)=>a+(x.e.type==="exp"?N(x.e.amt):0),0):0;
 return `<div class="bal ${k.bal<0?"neg":""}"><div><small>رصيد العهدة الحالي</small><b>${fmt(k.bal)}</b></div><div><small>الافتتاحي${k.last&&k.last.adj?" (مُصحَّح)":""}</small><b style="font-size:22px">${fmt(k.opening)}</b>${X.owner&&k.last?`<button class="bt s" data-cx="adj" type="button" style="margin-top:6px">✏️ تصحيح الافتتاحي</button>`:""}</div><div><small>عهدة مستلمة</small><b style="font-size:22px">${fmt(k.ins)}</b></div><div><small>مصروفات</small><b style="font-size:22px">${fmt(k.exps)}</b></div></div>
 <div class="fl"><button class="bt p" data-cx="in" type="button">💵 استلمت عهدة</button><button class="bt g" data-cx="exp" type="button">🧾 تسجيل فاتورة / مصروف</button><button class="bt" data-cx="stmt" type="button">${stLbl()}</button>${canEd()?`<button class="bt" data-cx="close" type="button" ${k.open.length?"":"disabled"}>🔒 إقفال العهدة وترحيل الرصيد</button>`:""}</div>
 <div class="row2"><div class="pan"><h3>المصروفات حسب البند</h3>${cats.length?cats.map(([n,v])=>`<div class="bar"><span style="direction:rtl">${E(n)}</span><i style="width:${Math.max(4,v/mx*55)}%"></i><em>${fmt(v)}</em></div>`).join(""):'<div class="off">لا توجد مصروفات في الفترة</div>'}</div>
 <div class="pan"><h3>الفترات المغلقة</h3>${pr.length?pr.map(s=>`<div class="bar" style="justify-content:space-between"><span style="direction:ltr;width:auto">${E(s.no)}</span><span style="width:auto;direction:rtl;color:var(--mut)">${E(s.from)} ← ${E(s.to)} · ${fmt(s.bal)}${s.adj?" · مُصحَّح":""}</span><span style="width:auto;display:inline-flex;gap:6px">${X.owner&&k.last&&s.id===k.last.id?`<button class="bt s" data-cx="ro" type="button" title="إعادة فتح هذا الإقفال لتعديل حركاته">↩️ إعادة فتح</button>`:""}<button class="bt s" data-cx="ps" data-id="${E(s.id)}" type="button" title="طباعة أو حفظ PDF">🖨 PDF</button><button class="bt s" data-cx="px" data-id="${E(s.id)}" type="button" title="تنزيل إكسل">⬇️ إكسل</button></span></div>`).join(""):'<div class="off">لا توجد فترة مغلقة بعد</div>'}${SA.filter(s=>s.st==="reopened").sort((a,b)=>N(b.ts)-N(a.ts)).slice(0,5).map(s=>`<div class="bar" style="justify-content:space-between;opacity:.6"><span style="direction:ltr;width:auto;text-decoration:line-through">${E(s.no)}</span><span style="width:auto;direction:rtl;color:var(--mut);white-space:normal">أُعيد فتحه${s.ro&&s.ro.note?": "+E(s.ro.note):""}</span></div>`).join("")}</div></div>
 <div class="pan"><div class="fl" style="margin:0 0 10px"><h3 style="margin:0">حركات الفترة الحالية</h3>${fo&&rows.length?`<button class="bt s" data-cx="stmt" type="button">${stLbl()}</button>`:""}</div>
 ${fltBar("cus",FX,{ph:"ابحث في البيان أو رقم الفاتورة أو المبلغ",d:"تاريخ الحركة",sel:selX(k),n:rows.length,tot:k.open.length,sumH:fo&&fsum?`<span>المصروفات</span>: <bdi data-notr>${fmt(fsum)}</bdi>`:""},X.redraw)}
 <div class="tw"><table><thead><tr><th>التاريخ</th><th>البند</th><th>البيان / الفاتورة</th><th>عهدة</th><th>مصروف</th><th>الرصيد</th><th></th></tr></thead><tbody>${rows.length?rows.map(({e,run})=>`<tr><td>${E(e.dt)}</td><td><b>${E(e.cat)}</b></td><td>${E([e.note,e.inv?"فاتورة "+e.inv:"",e.carn].filter(Boolean).join(" — "))}</td><td class="am in">${e.type==="in"?fmt(e.amt):""}</td><td class="am ex">${e.type==="exp"?fmt(e.amt):""}</td><td class="am">${fo?"":fmt(run)}</td><td style="white-space:nowrap">${e.img||e.att?`<button class="bt s" data-cx="img" data-id="${E(e.id)}" type="button">📎</button> `:""}<button class="bt s" data-cx="edit" data-id="${E(e.id)}" type="button">تعديل</button>${canEd()?` <button class="bt s" data-cx="del" data-id="${E(e.id)}" type="button">حذف</button>`:""}</td></tr>`).join(""):'<tr><td colspan="7" class="off" style="text-align:center;padding:26px">لا توجد حركات بعد. ابدأ بـ "استلمت عهدة".</td></tr>'}</tbody></table></div></div>`;
}
// ---------- النماذج ----------
function box(){let m=g("cmx");if(!m){m=document.createElement("div");m.id="cmx";m.className="cm";m.addEventListener("click",e=>{if(e.target===m)closeM()});document.body.appendChild(m)}return m}
let PKL=null;
function closeM(){mode="";edit=null;img="";PKL=null;const m=box();m.className="cm";m.innerHTML=""}
function form(type,e){
 mode="form";edit=e||null;const ex=type==="exp";img=e&&e.img||"";imgBusy=false;const cars=X.cars?X.cars():[];
 const m=box();m.className="cm on";
 m.innerHTML=`<div class="ck2"><h3>${e?"تعديل":""} ${ex?"فاتورة / مصروف":"استلام عهدة"}</h3>
 <label>المبلغ</label><input id="fa" type="text" inputmode="decimal" placeholder="0.00" autocomplete="off" value="${e?E(e.amt):""}">
 ${ex?`<label>البند</label><select id="fcat">${allCats().concat(e&&e.cat&&!allCats().includes(e.cat)&&e.cat!=="عهدة"?[e.cat]:[]).map(c=>`<option ${e&&e.cat===c?"selected":""}>${E(c)}</option>`).join("")}<option value="__new">➕ إضافة بند جديد…</option></select><div id="fcatw" hidden><label>اسم البند الجديد</label><input id="fcatn" type="text" maxlength="40" placeholder="مثلاً: صيانة المستودع، أدوات مكتبية"><small class="off">يُحفظ البند ويظهر في القائمة في المرات القادمة.</small></div>`:""}
 <label>التاريخ</label><input id="fdt" type="date" value="${E(e?e.dt:today())}">
 ${ex?`<label>رقم الفاتورة / المورّد (اختياري)</label><input id="finv" type="text" maxlength="60" value="${E(e&&e.inv||"")}">
 <label>مرتبط بسيارة (اختياري — يدخل في تكلفة السيارة)</label><select id="fcar"><option value="">—</option>${cars.map(c=>`<option value="${E(c.id)}" ${e&&e.car===c.id?"selected":""}>${E(c.name)} ${E(c.plate||"")}</option>`).join("")}</select>`:""}
 <label>${ex?"البيان":"استلمتها من / ملاحظة"}</label><input id="fnote" type="text" maxlength="300" value="${E(e&&e.note||"")}">
 ${ex?`<label>صور أو ملف الفاتورة PDF (اختياري)</label>${img||(e&&e.att)?`<small class="off">${X.owner?"توجد صور محفوظة ✅ (إن اخترت صوراً جديدة فستستبدلها كلها)":"توجد صور محفوظة ✅ (تغييرها أو حذفها للمالك فقط، ويمكنك إضافة صور أخرى)"}</small>`:""}<div id="fmp"></div>`:""}
 <div class="fl" style="margin-top:16px"><button class="bt p" data-cx="save" data-type="${type}" type="button">حفظ</button><button class="bt" data-cx="cancel" type="button">رجوع</button></div></div>`;
 g("fa").focus();
 PKL=ex&&g("fmp")?multiPick(g("fmp"),{w:1200,cap:200000,toast:X.toast,add:img&&!X.owner?"إضافة صور أو ملفات":"صور أو ملفات للفاتورة"}):null;
}
async function save(type){
 if(imgBusy||(PKL&&PKL.busy())){X.toast("انتظر حتى تنتهي الصور");return}
 const IMS=PKL?PKL.imgs():[],PDFS=PKL?PKL.files():[],NEW=IMS.length+PDFS.length,keep=!!(edit&&(edit.img||edit.att)),addOnly=keep&&!X.owner&&NEW>0,replace=NEW>0&&!addOnly;
 // replace = الصور الجديدة مكان القديمة (تسجيل جديد، أو المالك، أو مفيش صورة قبل كده) / addOnly = صور زيادة بعد الموجودة
 const amt=Math.round(N(toEn(g("fa").value))*100)/100;
 if(!(amt>0)||amt>10000000){X.toast("اكتب مبلغاً صحيحاً");return}
 const ex=type==="exp",car=ex?g("fcar").value:"",c=(X.cars?X.cars():[]).find(x=>x.id===car);
 let cat=ex?g("fcat").value:"عهدة";
 if(ex&&cat==="__new"){cat=String(g("fcatn").value||"").replace(/\s+/g," ").trim().slice(0,40);
  if(!cat){X.toast("اكتب اسم البند الجديد");g("fcatn").focus();return}
  if(cat==="عهدة"){X.toast("اختر اسماً آخر للبند");return}
  const ex0=allCats().find(x=>x.toLowerCase()===cat.toLowerCase());
  if(ex0)cat=ex0;
  else if(XC.length>=40){X.toast("وصلت للحد الأقصى من البنود (40)");return}
  else{try{await setDoc(doc(X.db,"cfg","cus"),{cats:XC.concat([cat]),at:Date.now()});XC=XC.concat([cat])}catch(x){X.toast("تعذر حفظ البند الجديد. ربما القواعد (Rules) لم تُحدَّث بعد","er");return}}}
 const d={br:"WH",type,amt,cat,dt:g("fdt").value||today(),st:"approved",ts:edit?edit.ts:Date.now()};
 const note=g("fnote").value.trim().slice(0,300);d.note=note;
 if(ex){d.inv=g("finv").value.trim().slice(0,60);d.car=car;d.carn=c?c.name+(c.plate?" "+c.plate:""):""}
 if(replace){if(IMS[0])d.img=IMS[0]}else if(img)d.img=img;
 if(PDFS.length||(!replace&&edit&&edit.att))d.att=1;
 try{
  const ref=edit?doc(X.db,"ledger",edit.id):doc(collection(X.db,"ledger"));
  await setDoc(ref,edit?{...d,...(edit.sid?{sid:edit.sid}:{})}:d);
  let bad=0;
  if(replace){if(edit&&keep)await dropExtras(X.db,"ledger",ref.id,true);bad=await saveExtras(X.db,"ledger",ref.id,IMS.slice(1).concat(PDFS))}
  else if(addOnly){const ex0=await loadExtras(X.db,"ledger",ref.id);const st=ex0.length?Math.max(...ex0.map(x=>x.k))+1:2;bad=await saveExtras(X.db,"ledger",ref.id,IMS.concat(PDFS),st)}
  closeM();X.toast(bad?`تم الحفظ، لكن تعذّر رفع ${bad} من المرفقات`:"تم الحفظ",bad?"er":undefined)
 }catch(x){X.toast("تعذر الحفظ: "+(x&&x.code||x&&x.message))}
}
function stmt(k,title,from,to,rows,opening){printStmt(stmtHtml({brn:WH,lbl:"الجهة",sg1:"أمين العهدة",title,opening,rows,from,to},X.logo))}
async function closePeriod(){
 const k=cur();if(!k.open.length)return;
 if(!confirm(`إقفال العهدة؟\nعهدة ${fmt(k.ins)} · مصروفات ${fmt(k.exps)} · الرصيد المرحّل ${fmt(k.bal)}\nبعد الإقفال لا يمكن تعديل هذه الحركات، ويصبح الرصيد افتتاحياً للفترة القادمة.`))return;
 const d=new Date(),p=n=>String(n).padStart(2,"0"),id=doc(collection(X.db,"settlements")).id;
 const s={br:"WH",no:`C-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`,from:k.open[0].dt,to:today(),opening:k.opening,ins:k.ins,exps:k.exps,bal:Math.round(k.bal*100)/100,ids:k.open.map(e=>e.id),st:"approved",ts:Date.now()};
 // 🛟 (v238) ضغطتين = إقفالين، والفشل في النص كان بيضيّع الحركات من الرصيد من غير رسالة. دلوقتي: قفل للضغط المكرر، ورسالة واضحة،
 // والحركات اللي اتعلّمت من غير إقفال بتفضل محسوبة مفتوحة (cust.calc) فإعادة الضغط بتكمّل الإقفال صح
 if(CLOSING)return;CLOSING=true;
 try{
  for(let i=0;i<k.open.length;i+=400){const bt=writeBatch(X.db);k.open.slice(i,i+400).forEach(e=>bt.update(doc(X.db,"ledger",e.id),{sid:id}));await bt.commit()}
  await setDoc(doc(X.db,"settlements",id),s);
  X.toast("تم الإقفال. الرصيد المرحّل "+fmt(s.bal));stmt(k,"كشف حساب العهدة — "+s.no,s.from,s.to,k.open,k.opening);
 }catch(x){X.toast("لم يكتمل الإقفال (الاتصال أو الصلاحية). الحركات لا تزال مفتوحة ومحسوبة، اضغط إقفال مرة أخرى بعد قليل")}
 finally{CLOSING=false}
}
let CLOSING=false;
// ✏️ تصحيح الرصيد الافتتاحي (16 نوفمبر 2026، طلب محمد: "المبلغ اللي استلمته غلط"): الافتتاحي = رصيد آخر فترة مقفولة،
// فالتصحيح بيتكتب على الفترة دي نفسها (bal) مع سجل بالقديم والجديد والسبب (adj) علشان يفضل واضح. للمالك بس (القواعد كمان).
function adjForm(){
 const k=cur();if(!k.last)return;mode="adj";
 const m=box();m.className="cm on";
 m.innerHTML=`<div class="ck2"><h3>✏️ تصحيح الرصيد الافتتاحي</h3>
 <p class="off" style="margin:0 0 6px">الرصيد الحالي: <b dir="ltr">${fmt(k.opening)}</b> (رصيد الفترة المُقفلة <bdi dir="ltr">${E(k.last.no||"")}</bdi>)</p>
 <label>الرصيد الافتتاحي الصحيح</label><input id="adn" type="text" inputmode="decimal" placeholder="0.00" autocomplete="off" value="${E(k.opening)}">
 <label>سبب التصحيح *</label><input id="adt" type="text" maxlength="200" placeholder="مثلاً: المبلغ المستلم كان 5,000 وليس 50,000">
 <p class="off" style="margin:8px 0 0;font-size:13px">يُسجَّل التصحيح بالقيمة القديمة والجديدة واسم من صحّحه، ويتغيّر رصيد العهدة الحالي بفرق المبلغ.</p>
 <div class="fl" style="margin-top:16px"><button class="bt p" data-cx="adjsave" type="button">حفظ التصحيح</button><button class="bt" data-cx="cancel" type="button">رجوع</button></div></div>`;
 g("adn").focus();g("adn").select&&g("adn").select();
}
async function adjSave(){
 const k=cur(),s=k.last;if(!s)return;
 const raw=String(g("adn").value||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g,".").replace(/[,٬\s]/g,"");
 const nv=Math.round(parseFloat(raw)*100)/100,note=String(g("adt").value||"").trim().slice(0,200);
 if(!isFinite(nv)||Math.abs(nv)>1e9){X.toast("اكتب الرصيد الصحيح");return}
 if(nv===Math.round(N(s.bal)*100)/100){X.toast("الرقم نفسه، لا يوجد تغيير");return}
 if(!note){X.toast("اكتب سبب التصحيح");g("adt").focus();return}
 const old=Math.round(N(s.bal)*100)/100,adj=(Array.isArray(s.adj)?s.adj:[]).slice(-9).concat([{at:Date.now(),from:old,to:nv,note}]);
 if(!confirm("تصحيح الرصيد الافتتاحي من "+fmt(old)+" إلى "+fmt(nv)+"؟"))return;
 await updateDoc(doc(X.db,"settlements",s.id),{bal:nv,adj});
 closeM();X.toast("✅ صُحِّح الرصيد الافتتاحي إلى "+fmt(nv));
}
// ↩️ (v189، 21 نوفمبر 2026، محمد: «عملت إقفال واكتشفت أخطاء، ينفع نرجع نعدّلها؟») إعادة فتح آخر إقفال فقط:
// حركاته ترجع للفترة المفتوحة (تتعدّل وتُحذف ويُضاف عليها)، والإقفال نفسه لا يُمسح بل يُعلَّم st:"reopened" مع السبب ومن فتحه (يبقى في السجل).
// الافتتاحي يرجع لرصيد الإقفال الذي قبله. الأقدم لا يُفتح إلا بعد فتح الأحدث (كل رصيد مبني على ما قبله). لمالك النظام والأدمن فقط.
function roForm(){
 const k=cur(),s=k.last;if(!s)return;mode="ro";const n=LA.filter(e=>e.sid===s.id).length;
 const m=box();m.className="cm on";
 m.innerHTML=`<div class="ck2"><h3>↩️ إعادة فتح آخر إقفال</h3>
 <p class="off" style="margin:0 0 6px">الإقفال <bdi dir="ltr">${E(s.no||"")}</bdi> · من <bdi dir="ltr">${E(s.from||"")}</bdi> إلى <bdi dir="ltr">${E(s.to||"")}</bdi> · ${fmt(n)} حركة · الرصيد المرحّل <b dir="ltr">${fmt(s.bal)}</b></p>
 <p style="margin:8px 0;font-size:14px;line-height:1.8">ترجع حركات هذا الإقفال إلى الفترة المفتوحة فتستطيع تعديلها أو حذفها أو الإضافة عليها، ثم تُقفل من جديد. يبقى الإقفال القديم مسجَّلاً «أُعيد فتحه» مع السبب.${s.adj?" <b>تصحيح الرصيد الافتتاحي المسجَّل على هذا الإقفال يُلغى</b> (الرصيد سيُحسب من الحركات عند الإقفال الجديد).":""}${k.open.length?` في الفترة المفتوحة الآن ${fmt(k.open.length)} حركة ستُضم إليها.`:""}</p>
 <label>سبب إعادة الفتح *</label><input id="rot" type="text" maxlength="200" placeholder="مثلاً: فاتورة مسجَّلة بمبلغ خطأ">
 <div class="fl" style="margin-top:16px"><button class="bt p" data-cx="rosave" type="button">إعادة الفتح</button><button class="bt" data-cx="cancel" type="button">رجوع</button></div></div>`;
 g("rot").focus();
}
async function roSave(){
 const k=cur(),s=k.last;if(!s)return;const note=String(g("rot").value||"").trim().slice(0,200);
 if(!note){X.toast("اكتب سبب إعادة الفتح");g("rot").focus();return}
 const L=LA.filter(e=>e.sid===s.id);
 if(!confirm("إعادة فتح الإقفال "+(s.no||"")+"؟\n"+fmt(L.length)+" حركة تعود قابلة للتعديل، والرصيد الافتتاحي يعود إلى ما قبل هذا الإقفال."))return;
 // الحركات أولاً ثم علامة الإقفال في آخر دفعة: لو انقطع النت في المنتصف يبقى الإقفال كما هو والزر يكمل ما بقي
 const ro={at:Date.now(),note,bal:Math.round(N(s.bal)*100)/100,cnt:L.length};
 for(let i=0;i<L.length||i===0;i+=399){const bt=writeBatch(X.db),part=L.slice(i,i+399);part.forEach(e=>bt.update(doc(X.db,"ledger",e.id),{sid:deleteField()}));if(i+399>=L.length)bt.update(doc(X.db,"settlements",s.id),{st:"reopened",ro});await bt.commit();if(i+399>=L.length)break}
 closeM();X.toast("↩️ أُعيد فتح الإقفال. عدّل الحركات ثم أقفل من جديد");
}
async function click(e){
 const t=e.target.closest("[data-cx]");if(!t)return;
 const a=t.dataset.cx,id=t.dataset.id;
 try{
  if(!canEd()&&(a==="del"||a==="close")){X.toast("حذف الحركات والإقفال للمدير ولمن له صلاحية «تعديل العهدة»");return}
  if((a==="adj"||a==="adjsave")&&!X.owner){X.toast("تصحيح الرصيد الافتتاحي لمالك النظام فقط");return}
  if((a==="ro"||a==="rosave")&&!X.owner){X.toast("إعادة فتح الإقفال لمالك النظام فقط");return}
  if(a==="ro"){roForm();return}
  if(a==="rosave"){await roSave();return}
  if(a==="in"||a==="exp")form(a);
  else if(a==="adj")adjForm();
  else if(a==="adjsave")await adjSave();
  else if(a==="edit"){const en=LA.find(x=>x.id===id);if(en)form(en.type,en)}
  else if(a==="cancel")closeM();
  else if(a==="save")await save(t.dataset.type);
  else if(a==="del"){if(confirm("حذف الحركة نهائياً؟")){await deleteDoc(doc(X.db,"ledger",id));if(X.owner)dropExtras(X.db,"ledger",id)}}
  else if(a==="img"){const en=LA.find(x=>x.id===id);if(en&&(en.img||en.att)){const ex=await loadExtras(X.db,"ledger",en.id);zoomGallery([...(en.img?[{src:en.img,del:"ledger/"+en.id+"/img"}]:[]),...ex.map(x=>({src:x.src,nm:x.nm,del:"doc:"+x.path}))],`${en.cat} — ${fmt(en.amt)}${en.inv?" · فاتورة "+en.inv:""}`,0)}}// كبيرة على الشاشة، والحذف للمالك فقط
  else if(a==="stmt"){const k=cur();if(fltOn(FX)){const R=k.open.filter(hitX);if(!R.length){X.toast("لا حركات بهذا الفلتر","er");return}
   printStmt(itemHtml(Object.assign({brn:WH,lbl:"الجهة",sg1:"أمين العهدة",rows:R},itemInfo(FX,selX(k),k.open,fltLbl)),X.logo));return}
   stmt(k,"كشف حساب العهدة (الفترة الحالية)",k.open[0]?k.open[0].dt:today(),today(),k.open,k.opening)}
  else if(a==="close")await closePeriod();
  else if(a==="ps"){const s=SA.find(x=>x.id===id);if(s)stmt(null,"كشف حساب العهدة — "+s.no,s.from,s.to,LA.filter(e=>e.sid===id),N(s.opening))}
  else if(a==="px"){const s=SA.find(x=>x.id===id);if(s)stmtCsv({brn:WH,lbl:"الجهة",title:"كشف حساب العهدة — "+s.no,opening:N(s.opening),rows:LA.filter(e=>e.sid===id),from:s.from,to:s.to},"tasooma-custody-"+s.no)}
 }catch(x){X.toast("تعذر التنفيذ: "+(x&&x.code||x&&x.message))}
}
export function initExtra(ctx){
 X=ctx;stop();
 if(!g("ax-css")){const s=document.createElement("style");s.id="ax-css";s.textContent=CSS;document.head.appendChild(s);ensurePrintCss()}
 if(!window.__axc){window.__axc=1;document.addEventListener("click",click);document.addEventListener("change",e=>{if(e.target.id==="cfc"){fc=e.target.value;X.redraw()}if(e.target.id==="fcat"){const w=g("fcatw");if(w){w.hidden=e.target.value!=="__new";if(!w.hidden)g("fcatn").focus()}}})}
 regSW();
}
// توفير القراءات (نوفمبر 2026): العهدة كلها (من أول يوم) بتتقري بس لما حد يفتح تبويب العهدة أو السيارات (مصاريف العربيات)،
// مش مع كل دخول للوحة
let LON=false;
export function ledgerOn(){
 if(!X||LON)return;LON=true;
 un.push(onSnapshot(collection(X.db,"ledger"),sn=>{LA=sn.docs.map(d=>({id:d.id,...d.data()}));sync()},()=>X.toast("تعذر قراءة العهدة. تأكد من تحديث القواعد (Rules)")));
 un.push(onSnapshot(collection(X.db,"settlements"),sn=>{SA=sn.docs.map(d=>({id:d.id,...d.data()}));SAL=true;sync()},()=>{}));
 un.push(onSnapshot(doc(X.db,"cfg","cus"),s=>{const v=s.exists()?s.data():{};XC=Array.isArray(v.cats)?v.cats.filter(c=>typeof c==="string"&&c.trim()):[];sync()},()=>{}));
}
export function stop(){un.forEach(f=>f());un=[];LA=[];SA=[];SAL=false;XC=[];mode="";LON=false;const m=g("cmx");if(m){m.className="cm";m.innerHTML=""}}
export const ledger=()=>LA;
export {hdr as adminHdr};
