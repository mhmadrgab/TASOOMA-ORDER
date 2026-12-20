// 🧾 (v519، 20 ديسمبر 2026) شاشة السند على طريقة أودو، المرحلة 2 من «السند والسيريال» (محمد: «شكل السند يكون في شكل سند حقيقي…
//   ويكون ظاهر على الجنب مين عمل إيه ومين عدّل»).
//   السند = رأس الشركة + رقم كبير + شريط الحالة + بيانات السند + جدول الأصناف + التوقيعات، وعلى الجنب «سجل السند».
//   «سجل السند» = أحداث الطلب نفسه (حقول الطلب: الإنشاء، التجهيز، السائق، التسليم، الاستلام، الإلغاء) + حركات الإدارة الحقيقية من السجل
//   (rpc doc_log: الاسم ونوع التغيير، للإدارة فقط). لو الدالة غير موجودة أو المستخدم فرع: أحداث الطلب فقط.
//   لا يكتب أي بيانات. الأزرار (بدء التجهيز، تعديل، إلغاء…) تنادي نفس أزرار الصفحة عبر ctx.act.
//   init(ctx): {role:"wh"|"br", list():كل الطلبات المحمّلة, log(id)?, acts(r)?:[[النص,الإجراء,الكلاس]], act(a,id)?, logo?, ship(br)?}
const N=v=>{v=Number(v);return isFinite(v)?v:0};
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const isObj=o=>!!o&&typeof o==="object";
const p2=n=>String(n).padStart(2,"0");
const hm=t=>{const d=new Date(t);return p2(d.getHours())+":"+p2(d.getMinutes())};
const dmy=t=>{const d=new Date(t);return p2(d.getDate())+"/"+p2(d.getMonth()+1)+"/"+d.getFullYear()};
const dayOf=t=>{const d=new Date(t),n=new Date(),y=new Date(n.getTime()-864e5);return d.toDateString()===n.toDateString()?"اليوم":d.toDateString()===y.toDateString()?"أمس":dmy(t)};
const STN={new:"جديد",prep:"قيد التجهيز",go:"في الطريق",done:"تم التسليم",recv:"تم الاستلام",cx:"ملغي"};
const ORD=["new","prep","go","done","recv"];
//   🎁 (v520) أكثر من سياق: open(id,ctx) يفتح بسياق آخر (الهدايا والعينات) غير سياق init. السياق العام يعطي ctx.model(r) =
//   {no,kind,crumb,stamp,why,steps,fields,table,notes,signs,events,say,bar,extra} ومعه same(r)، sig(r)، hold()، after(r)، onClose()، type.
let C=null,C0=null,CUR="",LOGS={},TOK=0;

const STYLE=`#dcv{display:none;position:fixed;inset:0;z-index:60;background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch}
#dcv.on{display:block}#toast{z-index:99!important}
.dcv-top{position:sticky;top:0;z-index:2;background:var(--card);border-bottom:1px solid var(--line);padding:9px 18px;display:flex;align-items:center;gap:12px}
.dcv-b{font:inherit;cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:9px;padding:7px 15px;font-weight:700;white-space:nowrap}
.dcv-b:disabled{opacity:.4;cursor:default}.dcv-b.p{background:var(--acc);border-color:var(--acc);color:#fff}.dcv-b.d{color:#8a2218;border-color:#fdecea;background:#fdecea}
.dcv-cr{display:flex;flex-direction:column;line-height:1.35;min-width:0}.dcv-cr small{color:var(--acc);font-weight:700}.dcv-cr b{font-size:16px;direction:ltr;text-align:right}
.dcv-pg{margin-inline-start:auto;display:flex;align-items:center;gap:7px;color:var(--mut);font-size:13px;white-space:nowrap}.dcv-pg .dcv-b{padding:4px 12px}
.dcv-bar{display:flex;align-items:center;gap:8px;padding:12px 18px 0;flex-wrap:wrap}
.dcv-st{margin-inline-start:auto;display:flex;border:1px solid var(--line);border-radius:9px;overflow:auto;background:var(--card);max-width:100%}
.dcv-st span{padding:7px 16px;font-size:13px;color:var(--mut);font-weight:700;white-space:nowrap}.dcv-st span+span{border-inline-start:1px solid var(--line)}
.dcv-st .ok{color:var(--done,#6f7d45)}.dcv-st .on{background:var(--acc);color:#fff}.dcv-st .x{background:#8a2218;color:#fff}
.dcv-w{display:grid;grid-template-columns:minmax(0,1fr) 350px;gap:16px;padding:12px 18px 40px;align-items:start;max-width:1500px;margin:0 auto}
.dcv-sh{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:26px 30px;position:relative;overflow:hidden}
.dcv-hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid var(--acc);padding-bottom:14px;margin-bottom:18px;gap:12px}
.dcv-co{display:flex;gap:12px;align-items:center}.dcv-co img{width:48px;height:48px;border-radius:10px;object-fit:contain;background:#2a1d2c;padding:5px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.dcv-co b{display:block;font-size:15.5px}.dcv-co small{color:var(--mut)}
.dcv-kd{text-align:end}.dcv-kd small{display:block;color:var(--mut);font-weight:700}.dcv-kd h2{margin:0;font-size:30px;font-weight:800;letter-spacing:.5px;direction:ltr;line-height:1.25;border:0;padding:0}
.dcv-fs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 40px;margin-bottom:18px}
.dcv-f{display:grid;grid-template-columns:118px minmax(0,1fr);gap:8px;padding:6px 0;border-bottom:1px dashed var(--line)}.dcv-f>span{color:var(--mut);font-weight:700}.dcv-f>b{font-weight:700;overflow-wrap:anywhere}
.dcv-lk{font:inherit;font-weight:800;color:var(--acc);background:none;border:0;padding:0;cursor:pointer;direction:ltr;text-decoration:underline}
.dcv-why{background:#fdecea;color:#8a2218;border-radius:10px;padding:9px 13px;margin-bottom:14px;font-weight:700}.dcv-why small{display:block;font-weight:600;opacity:.85}
.dcv-stamp{position:absolute;top:22px;inset-inline-start:42%;transform:rotate(-12deg);border:4px solid #8a2218;color:#8a2218;font-size:42px;font-weight:800;padding:0 26px;border-radius:12px;opacity:.55;pointer-events:none}
.dcv-tw{overflow:auto;border:1px solid var(--line);border-radius:10px}
.dcv-t{width:100%;border-collapse:collapse;min-width:430px}.dcv-t th{text-align:start;font-size:12.5px;color:var(--mut);padding:9px 10px;border-bottom:1px solid var(--line);background:var(--soft);white-space:nowrap}
.dcv-t td{padding:9px 10px;border-bottom:1px solid var(--line)}.dcv-t tr:last-child td{border-bottom:0}.dcv-t .n{text-align:center}.dcv-t tfoot td{font-weight:800;background:var(--soft);border-top:1px solid var(--line)}
.dcv-t .k{font-weight:800;direction:ltr;text-align:right}.dcv-t small{display:block;color:var(--mut);font-size:12px}.dcv-t .lo{color:#8a2218;font-weight:800}.dcv-t tr.na td{color:var(--mut);text-decoration:line-through}
.dcv-tag{display:inline-block;border-radius:99px;padding:0 9px;font-size:11.5px;font-weight:700;background:var(--soft);color:var(--acc);margin-inline-start:6px;text-decoration:none}
.dcv-nt{margin-top:14px;background:var(--soft);border-radius:10px;padding:9px 13px}.dcv-nt b{color:var(--mut);font-weight:700}
.dcv-sg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:34px}.dcv-sg div{border-top:1px solid var(--mut);padding-top:6px;text-align:center;color:var(--mut);font-size:12.5px}.dcv-sg b{display:block;color:var(--ink);min-height:22px;overflow-wrap:anywhere}
.dcv-ft{margin-top:18px;color:var(--mut);font-size:12px;text-align:center}
.dcv-lg{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.dcv-lg h3{margin:0 0 6px;font-size:15px;display:flex;justify-content:space-between;align-items:baseline;border:0;padding:0}.dcv-lg h3 small{color:var(--mut);font-weight:700;font-size:12.5px}
.dcv-day{display:flex;align-items:center;gap:10px;color:var(--mut);font-size:12px;font-weight:700;margin:12px 0 6px}.dcv-day:before,.dcv-day:after{content:"";flex:1;height:1px;background:var(--line)}
.dcv-m{display:grid;grid-template-columns:34px minmax(0,1fr);gap:10px;padding:7px 0}
.dcv-av{width:34px;height:34px;border-radius:10px;background:var(--acc);color:#fff;display:grid;place-items:center;font-weight:800;font-size:15px}
.dcv-av.br{background:var(--prep,#1d8a99)}.dcv-av.dr{background:var(--done,#6f7d45)}.dcv-av.sy{background:var(--mut)}.dcv-av.cx{background:#8a2218}
.dcv-m b{font-size:13.5px}.dcv-m time{color:var(--mut);font-size:12px;margin-inline-start:9px;direction:ltr;display:inline-block}.dcv-m p{margin:1px 0 0;font-size:13.5px;line-height:1.6;overflow-wrap:anywhere}
.dcv-m p i{font-style:normal;color:var(--mut)}.dcv-m p u{text-decoration:none;color:var(--acc);font-weight:800}
.dcv-lgn{color:var(--mut);font-size:12px;margin-top:10px;border-top:1px dashed var(--line);padding-top:8px}
.dcv-nw{white-space:nowrap}.dcv-c{min-width:0}.dcv-x{margin-top:14px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}.dcv-x:empty{display:none}
.dcv-set{display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap}.dcv-set input{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:9px;padding:7px 11px;width:190px;max-width:100%}
.dcv-rep{background:var(--soft);border-radius:10px;padding:9px 13px;margin-bottom:12px;font-size:13.5px}.dcv-rep div{color:var(--mut);font-size:12.5px;margin-top:3px}
@media(max-width:980px){.dcv-w{grid-template-columns:minmax(0,1fr);padding:10px 10px 40px}.dcv-fs{grid-template-columns:minmax(0,1fr)}.dcv-sh{padding:16px 14px}.dcv-kd h2{font-size:22px}.dcv-f{grid-template-columns:100px minmax(0,1fr)}
 .dcv-top{padding:8px 10px;gap:8px}.dcv-bar{padding:10px 10px 0}.dcv-st{margin:0;width:100%}.dcv-sg{gap:8px;margin-top:24px}.dcv-stamp{font-size:26px;top:12px;inset-inline-start:auto;inset-inline-end:14px}.dcv-pg span{display:none}.dcv-hd{flex-direction:column-reverse;align-items:stretch}.dcv-kd{text-align:start}.dcv-t{min-width:0}.dcv-t th,.dcv-t td{padding:8px 5px}.dcv-t th{white-space:normal}}
@media print{body.dcv-pr>*:not(#dcv){display:none!important}body.dcv-pr{background:#fff!important}
 body.dcv-pr #dcv{position:static!important;display:block!important;overflow:visible!important;background:#fff!important}
 body.dcv-pr .dcv-top,body.dcv-pr .dcv-bar,body.dcv-pr .dcv-lg,body.dcv-pr .dcv-x{display:none!important}
 body.dcv-pr .dcv-w{display:block;padding:0;max-width:none}body.dcv-pr .dcv-sh{border:0;border-radius:0;padding:0}body.dcv-pr .dcv-tw{overflow:visible}
 body.dcv-pr .dcv-sh{background:#fff}body.dcv-pr .dcv-hd{flex-direction:row;align-items:flex-start}body.dcv-pr .dcv-kd{text-align:end}body.dcv-pr .dcv-kd h2{font-size:28px}
 body.dcv-pr .dcv-fs{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 28px}body.dcv-pr .dcv-f{grid-template-columns:104px minmax(0,1fr)}body.dcv-pr .dcv-t{min-width:0}body.dcv-pr .dcv-stamp{top:22px;inset-inline-start:42%;inset-inline-end:auto;font-size:36px}
 body.dcv-pr .dcv-t tr{break-inside:avoid}body.dcv-pr .dcv-sg{break-inside:avoid}}`;
export function css(){if(typeof document==="undefined"||document.getElementById("dcv-css"))return;const s=document.createElement("style");s.id="dcv-css";s.textContent=STYLE;document.head.appendChild(s)}

// ===== الحساب (نقي، يُختبر في node) =====
const kindOf=r=>r.tr?"سند تحويل بين الفروع":isObj(r.bo)?"سند طلب فرع · باك أوردر":"سند طلب فرع";
const brName=r=>String(r.brn||r.br||"").slice(0,60);
// الكمية المستلمة لكل سطر: من rcv.lines (i = رقم السطر) وإلا الكمية كاملة بعد تأكيد الاستلام، وإلا غير معروفة (null)
export function gotOf(r){const rows=Array.isArray(r.rows)?r.rows:[],L=isObj(r.rcv)&&Array.isArray(r.rcv.lines)?r.rcv.lines:[];
  return rows.map((x,j)=>{if(!isObj(x)||x.na)return null;if(r.st!=="recv")return null;
    const l=L.find(y=>isObj(y)&&(N(y.i)===j&&y.i!=null&&String(y.k)===String(x.k)))||L.find(y=>isObj(y)&&y.i==null&&String(y.k)===String(x.k)&&String(y.c||"")===String(x.c||"")&&String(y.z||"")===String(x.z||""));
    return l?N(l.r):N(x.q)})}
// أحداث الطلب من حقوله. كل حدث: {t,who,kd:(wh|br|dr|sy|cx),tx:HTML آمن,m:دالة تطابق حركة السجل}
export function events(r,ship){const ev=[],has=(o,x)=>Array.isArray(o.k)&&o.k.indexOf(x)>=0,stIs=s=>o=>has(o,"st")&&o.s===s;
  const wh=r.by==="wh",trn=r.tr&&r.tr.fr?String(r.tr.frn||r.tr.fr).slice(0,40):"";
  if(N(r.ts)){
    if(isObj(r.bo))ev.push({t:N(r.ts),who:"النظام",kd:"sy",tx:`أنشأ هذا السند بالباقي من <u dir="ltr">${E(r.bo.no||"")}</u> <i>(باك أوردر)</i>`,m:null});
    else ev.push({t:N(r.ts),who:wh?String(r.byn||"المستودع").slice(0,60):brName(r),kd:wh?"wh":"br",tx:r.tr?`أنشأ تحويلاً من <u dir="ltr">${E(trn)}</u> إلى <u dir="ltr">${E(brName(r))}</u>`:wh?`أنشأ الطلب للفرع <u dir="ltr">${E(brName(r))}</u>`:"أرسل الطلب إلى المستودع",m:o=>o.op==="set"})}
  if(isObj(r.prep)&&N(r.prep.at)){const nm=Array.isArray(r.prep.names)?r.prep.names.filter(Boolean).map(x=>String(x).slice(0,40)):[];
    ev.push({t:N(r.prep.at),who:"المستودع",kd:"wh",tx:"بدأ التجهيز"+(nm.length?` <i>(جهّزه: ${E(nm.join("، "))})</i>`:""),m:o=>stIs("prep")(o)||has(o,"prep")})}
  if(N(r.rdy))ev.push({t:N(r.rdy),who:trn||"الفرع المُرسِل",kd:"br",tx:"جهّز التحويل، وهو جاهز للسائق",m:null});
  if(N(r.pdn))ev.push({t:N(r.pdn),who:"المستودع",kd:"wh",tx:"تم التجهيز، وهو بانتظار السائق",m:o=>has(o,"pdn")});
  if(N(r.eat))ev.push({t:N(r.eat),who:String(r.edn||"المستودع").slice(0,60),kd:"wh",tx:"عدّل أصناف السند",m:o=>has(o,"rows")});
  if(isObj(r.asg)&&N(r.asg.at)&&r.asg.drvn)ev.push({t:N(r.asg.at),who:"المستودع",kd:"wh",tx:`عيّن السائق <u>${E(String(r.asg.drvn).slice(0,40))}</u>${r.asg.carn?` <i>(${E(String(r.asg.carn).slice(0,40))})</i>`:""}`,m:o=>has(o,"asg")});
  const drv=isObj(r.asg)&&r.asg.drvn?String(r.asg.drvn).slice(0,40):"السائق";
  if(N(r.dep))ev.push({t:N(r.dep),who:drv,kd:"dr",tx:ship?"خرج بالطلب إلى شركة الشحن":r.tr?`خرج لاستلام التحويل من <u dir="ltr">${E(trn)}</u>`:"خرج بالطلب من المستودع",m:stIs("go")});
  if(N(r.pk))ev.push({t:N(r.pk),who:drv,kd:"dr",tx:`استلم التحويل من <u dir="ltr">${E(trn)}</u>`,m:null});
  if(N(r.dlv)){const pd=isObj(r.pod)?r.pod:{};
    ev.push({t:N(r.dlv),who:drv,kd:"dr",tx:(ship?"سلّم الطلب لشركة الشحن":"سلّم الطلب")+(pd.name?` <i>(استلم: ${E(String(pd.name).slice(0,40))})</i>`:"")+(pd.co?` <i>· ${E(String(pd.co).slice(0,40))}${pd.wb?" · بوليصة "+E(String(pd.wb).slice(0,40)):""}</i>`:""),m:stIs("done")})}
  if(isObj(r.rcv)&&N(r.rcv.at)){const L=Array.isArray(r.rcv.lines)?r.rcv.lines:[],miss=L.filter(y=>isObj(y)&&y.b).reduce((s,y)=>s+Math.max(0,N(y.q)-N(y.r)),0);
    const who=isObj(r.rcv.bp)&&r.rcv.bp.n?String(r.rcv.bp.n).slice(0,40):r.br==="001"?"المستودع":brName(r);
    ev.push({t:N(r.rcv.at),who,kd:r.br==="001"?"wh":"br",tx:(r.rcv.ok===false?"أكّد الاستلام بملاحظات":"أكّد الاستلام كاملاً")+(miss?` <i>(لم يصل ${miss} قطعة${isObj(r.bk)&&r.bk.no?"، والباقي في "+`<u dir="ltr">${E(r.bk.no)}</u>`:""})</i>`:"")+(r.rcv.note?`<br><i>«<span data-notr>${E(String(r.rcv.note).slice(0,300))}</span>»</i>`:""),m:stIs("recv")})}
  if(r.st==="cx"&&isObj(r.cx)&&N(r.cx.at))ev.push({t:N(r.cx.at),who:String(r.cx.n||"المستودع").slice(0,60),kd:"cx",tx:`ألغى السند <i>(كان «${E(STN[r.cx.fr]||"جديد")}»)</i><br><i>السبب: «<span data-notr>${E(String(r.cx.why||"").slice(0,200))}</span>»</i>`,m:stIs("cx")});
  return ev.sort((a,b)=>a.t-b.t)}
// جملة حركة السجل (الإدارة) التي ليس لها حدث في حقول الطلب
const KL={rows:"الأصناف",gn:"الملاحظات",asg:"السائق",prep:"من جهّز الطلب",qa:"مراجعة ملاحظات الاستلام",dr:"المسؤول",br:"الفرع",brn:"الفرع",pod:"إثبات التسليم",eta:"موعد الوصول",dt:"التاريخ"};
export function sayLog(o){const k=Array.isArray(o.k)?o.k:[];
  if(o.op==="set")return "حفظ السند";if(o.op==="del")return "حذف السند";
  if(k.indexOf("st")>=0&&STN[o.s])return `غيّر الحالة إلى <u>${E(STN[o.s])}</u>`;
  const f=[];k.forEach(x=>{const l=KL[x];if(l&&f.indexOf(l)<0)f.push(l)});
  return f.length?`عدّل: <u>${E(f.join("، "))}</u>`:"حدّث السند"}
// الدمج: حركة السجل القريبة (3 دقائق) من حدث مطابق تعطيه اسم صاحبها الحقيقي، وما بقي من السجل يُضاف سطراً
export function timeline(r,log,ship){return merge(events(r,ship),log,sayLog)}
export function merge(ev,log,say){ev=(Array.isArray(ev)?ev:[]).slice().sort((a,b)=>a.t-b.t);say=say||sayLog;const L=(Array.isArray(log)?log:[]).filter(o=>isObj(o)&&N(o.ts)).map(o=>({o,used:false}));
  ev.forEach(e=>{if(!e.m)return;let best=null;L.forEach(x=>{if(x.used)return;let ok=false;try{ok=!!e.m(x.o)}catch(z){}if(!ok)return;const d=Math.abs(N(x.o.ts)-e.t);if(d<=18e4&&(!best||d<best.d))best={x,d}});
    if(best){best.x.used=true;if(best.x.o.n&&e.kd!=="br"&&e.kd!=="dr")e.who=String(best.x.o.n).slice(0,60);else if(best.x.o.n&&(e.kd==="dr"||e.kd==="br")){e.who=String(best.x.o.n).slice(0,60);e.kd="wh"}e.real=true}});
  const out=ev.map(e=>({t:e.t,who:e.who,kd:e.kd,tx:e.tx,real:!!e.real}));
  L.forEach(x=>{if(x.used)return;if(x.o.op==="set"&&ev.length&&Math.abs(N(x.o.ts)-ev[0].t)<=18e4)return;out.push({t:N(x.o.ts),who:String(x.o.n||"المستودع").slice(0,60),kd:"wh",tx:say(x.o),real:true})});
  return out.sort((a,b)=>a.t-b.t)}
// شريط الحالة: [[النص,الكلاس]]
export function stepsOf(r){const cxd=r.st==="cx",cur=cxd?ORD.indexOf(isObj(r.cx)?r.cx.fr:"new"):ORD.indexOf(r.st),at=cur<0?0:cur;
  const a=ORD.map((s,i)=>[STN[s],cxd?(i<=at?"ok":""):(i<at||r.st==="recv"?"ok":i===at?"on":"")]);if(cxd)a.splice(at+1,ORD.length,[STN.cx,"x"]);return a}

// ===== 🎁 (v520) سند الهدية والعينة (نقي، يُختبر في node) =====
const GST={pend:"بانتظار الاعتماد",ok:"معتمدة",set:"تمت التسوية",no:"مرفوضة",cx:"ملغاة"};
const gSmp=r=>r.why==="عينة",gRet=r=>isObj(r.rb)?N(r.rb.q):0,gNet=r=>Math.max(0,N(r.pcs)-gRet(r));
// مراحل السند: التسجيل ← الاعتماد ← (رجوع العينة) ← التسوية. المرفوض والملغي يقفان عند مرحلتهما
export function giftSteps(r){if(r.st==="no")return [["تسجيل السند","ok"],[GST.no,"x"]];
  const S=[["تسجيل السند","reg"],["اعتماد السند","ap"]];if(gSmp(r)&&r.rt===true)S.push(["رجوع العينة","rb"]);S.push(["تسوية السند","set"]);
  const st=r.st==="cx"?(isObj(r.cx)&&r.cx.fr?r.cx.fr:"pend"):r.st;if(st==="no")return [["تسجيل السند","ok"],[GST.no,"ok"],[GST.cx,"x"]];
  const done={reg:true,ap:st==="ok"||st==="set",rb:isObj(r.rb)||st==="set",set:st==="set"},cur=S.findIndex(x=>!done[x[1]]);
  const a=S.map((x,i)=>[x[0],done[x[1]]?"ok":i===cur?"on":""]);
  return r.st==="cx"?a.slice(0,cur<0?S.length:cur).concat([[GST.cx,"x"]]):a}
export function giftEvents(r){const ev=[],has=(o,x)=>Array.isArray(o.k)&&o.k.indexOf(x)>=0,smp=gSmp(r),by=isObj(r.by)?r.by:{},ap=isObj(r.ap)?r.ap:null,to=isObj(r.to)?r.to:{};
  const brKd=/^\d+@tasooma\.app$/i.test(String(by.e||""))?"br":"wh",rej=!!ap&&(r.st==="no"||(r.st==="cx"&&isObj(r.cx)&&r.cx.fr==="no"));
  if(N(r.ts))ev.push({t:N(r.ts),who:String(by.n||r.brn||"—").slice(0,60),kd:brKd,tx:(smp?"سجّل العينة للمستلم":"سجّل الهدية للمستلم")+` <u data-notr>${E(String(to.n||"").slice(0,60))}</u>`,m:o=>o.op==="set"});
  if(ap&&N(ap.at))ev.push({t:N(ap.at),who:String(ap.n||"مدير التسويق").slice(0,60),kd:rej?"cx":"wh",tx:rej?`رفض السند${ap.note?`<br><i>السبب: «<span data-notr>${E(String(ap.note).slice(0,300))}</span>»</i>`:""}`:"اعتمد السند"+(smp?(r.rt===true?" <i>(العينة سترجع)</i>":r.rt===false?" <i>(العينة لا ترجع)</i>":""):""),m:o=>has(o,"st")&&(o.s==="ok"||o.s==="no")});
  if(isObj(r.rb)&&N(r.rb.at))ev.push({t:N(r.rb.at),who:String(r.rb.n||"—").slice(0,60),kd:r.br==="WH"?"wh":"br",tx:`سجّل رجوع <u>${N(r.rb.q)}</u> قطعة من العينة <i>(الصافي ${gNet(r)})</i>`+(r.rb.note?`<br><i>«<span data-notr>${E(String(r.rb.note).slice(0,200))}</span>»</i>`:""),m:o=>has(o,"rb")});
  if(isObj(r.sa)&&N(r.sa.at))ev.push({t:N(r.sa.at),who:String(r.sa.n||"المحاسب").slice(0,60),kd:"wh",tx:`سوّى السند بمرجع <u dir="ltr">${E(String(r.sa.ref||"").slice(0,60))}</u> <i>(الصافي ${N(r.sa.net!=null?r.sa.net:gNet(r))} قطعة)</i>`,m:o=>has(o,"st")&&o.s==="set"});
  if(r.st==="cx"&&isObj(r.cx)&&N(r.cx.at))ev.push({t:N(r.cx.at),who:String(r.cx.n||"—").slice(0,60),kd:"cx",tx:`ألغى السند <i>(كان «${E(GST[r.cx.fr]||GST.pend)}»)</i><br><i>السبب: «<span data-notr>${E(String(r.cx.why||"").slice(0,200))}</span>»</i>`,m:o=>has(o,"st")&&o.s==="cx"});
  return ev.sort((a,b)=>a.t-b.t)}
const GKL={rows:"الأصناف",to:"المستلم",why:"البند",note:"الملاحظات",img:"صورة السند",dt:"التاريخ",br:"الجهة الصارفة",brn:"الجهة الصارفة",rb:"رجوع العينة",rt:"رجوع العينة",sa:"تسوية السند"};
export function giftSay(o){const k=Array.isArray(o.k)?o.k:[];if(o.op==="set")return "حفظ السند";if(o.op==="del")return "حذف السند";
  if(k.indexOf("st")>=0&&GST[o.s])return `غيّر الحالة إلى <u>${E(GST[o.s])}</u>`;
  const f=[];k.forEach(x=>{const l=GKL[x];if(l&&f.indexOf(l)<0)f.push(l)});return f.length?`عدّل: <u>${E(f.join("، "))}</u>`:"حدّث السند"}
// النموذج العام للعرض. h: {brName(code)}
export function giftModel(r,h){h=h||{};const smp=gSmp(r),rows=Array.isArray(r.rows)?r.rows.filter(isObj):[],rl=isObj(r.rb)&&Array.isArray(r.rb.lines)?r.rb.lines:null,ap=isObj(r.ap)?r.ap:null,sa=isObj(r.sa)?r.sa:null;
  const cxd=r.st==="cx"&&isObj(r.cx),to=isObj(r.to)?r.to:{},by=isObj(r.by)?r.by:{},st=GST[r.st]?r.st:"pend",rej=!!ap&&(r.st==="no"||(cxd&&r.cx.fr==="no")),apd=!!ap&&!rej;
  const frm=String(r.brn||(h.brName?h.brName(r.br):r.br)||"").slice(0,60),when=t=>N(t)?`<span class="dcv-nw">${dmy(N(t))} · ${hm(N(t))}</span>`:"";
  const body=rows.map((x,j)=>`<tr><td class="n">${j+1}</td><td class="k"><bdi dir="ltr">${E(x.k)}</bdi>${x.n?`<small data-notr>${E(x.n)}</small>`:""}</td><td data-notr>${E(x.c||"—")}</td><td class="n" data-notr>${E(x.z||"—")}</td><td class="n"><b>${N(x.q)}</b></td>${rl?`<td class="n">${N(rl[j])}</td>`:""}</tr>`).join("");
  const table=`<table class="dcv-t"><thead><tr><th class="n">#</th><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">العدد</th>${rl?`<th class="n">رجع</th>`:""}</tr></thead><tbody>${body||`<tr><td colspan="6" class="n">لا أصناف في السند</td></tr>`}</tbody>
<tfoot><tr><td colspan="4">الإجمالي · عدد الأصناف: ${rows.length}</td><td class="n">${N(r.pcs)}</td>${rl?`<td class="n">${gRet(r)}</td>`:""}</tr>${isObj(r.rb)?`<tr><td colspan="4">الصافي بعد الرجوع</td><td class="n" colspan="${rl?2:1}">${gNet(r)}</td></tr>`:""}</tfoot></table>`;
  const why=cxd?`<div class="dcv-why">سبب الإلغاء: <span data-notr>${E(String(r.cx.why||"").slice(0,200))}</span><small>ألغاه <span data-notr>${E(String(r.cx.n||"").slice(0,60))}</span>${N(r.cx.at)?" · "+dmy(N(r.cx.at))+" "+hm(N(r.cx.at)):""} · السند محفوظ برقمه ولا يُحذف</small></div>`
    :r.st==="no"?`<div class="dcv-why">سبب الرفض: <span data-notr>${E(String(ap&&ap.note||"").slice(0,300))}</span><small>رفضه <span data-notr>${E(String(ap&&ap.n||"").slice(0,60))}</span>${ap&&N(ap.at)?" · "+dmy(N(ap.at))+" "+hm(N(ap.at)):""}</small></div>`:"";
  const retTx=!smp||r.rt==null?"":r.rt===true?(isObj(r.rb)?`رجع ${gRet(r)} من ${N(r.pcs)}${N(r.rb.at)?` <span class="dcv-tag">${dmy(N(r.rb.at))}</span>`:""}`:"سترجع · لم ترجع بعد"):"لا ترجع";
  const fields=[["المستلم",`<span data-notr>${E(String(to.n||"").slice(0,80))}</span>${to.ph?` <span class="dcv-tag"><bdi dir="ltr">${E(String(to.ph).slice(0,20))}</bdi></span>`:""}`],["الجهة الصارفة",`<bdi dir="ltr">${E(frm)}</bdi>`],
    ["النوع",smp?"عينة":"هدية"],["البند",smp?"":`<span data-notr>${E(String(r.why||"").slice(0,60))}</span>`],["تاريخ السند",when(r.ts)||E(r.dt||"")],["الحالة",E(GST[st])],
    ["أنشأه",`<span data-notr>${E(String(by.n||"").slice(0,60))}</span>`],["اعتمده",apd?`<span data-notr>${E(String(ap.n||"").slice(0,60))}</span>${N(ap.at)?` <span class="dcv-tag">${dmy(N(ap.at))}</span>`:""}`:""],
    ["رجوع العينة",retTx],["مرجع التسوية",sa?`<bdi dir="ltr" data-notr>${E(String(sa.ref||"").slice(0,60))}</bdi>${N(sa.at)?` <span class="dcv-tag">${dmy(N(sa.at))}</span>`:""}`:st==="ok"?"لم يُسوَّ بعد":""],["مرفق",r.img?"صورة السند مرفقة":""]];
  const notes=[];if(r.note)notes.push(`<b>ملاحظات السند:</b> <span data-notr>${E(String(r.note).slice(0,600))}</span>`);if(isObj(r.rb)&&r.rb.note)notes.push(`<b>ملاحظة الرجوع:</b> <span data-notr>${E(String(r.rb.note).slice(0,200))}</span>`);
  return {no:String(r.no||""),kind:smp?"سند صرف عينة":"سند صرف هدية",crumb:smp?"العينات":"الهدايا",stamp:cxd?"ملغي":r.st==="no"?"مرفوض":"",why,steps:giftSteps(r),fields,table,notes,
    signs:[[String(by.n||"").slice(0,60),"أنشأه"],[apd?String(ap.n||"").slice(0,60):"","اعتمده"],[sa?String(sa.n||"").slice(0,60):"","المحاسب"]],events:giftEvents(r),say:giftSay,
    sig:[r.st,ap?N(ap.at):0,isObj(r.rb)?N(r.rb.at):0,sa?N(sa.at):0,cxd?N(r.cx.at):0,rows.length,N(r.pcs),String(r.note||"").length,r.img?1:0].join("|")}}

// ===== العرض =====
const fld=(l,v)=>v?`<div class="dcv-f"><span>${l}</span><b>${v}</b></div>`:"";
function sheet(r){const rows=Array.isArray(r.rows)?r.rows.filter(isObj):[],got=gotOf(r),hasGot=r.st==="recv",ship=C&&C.ship?C.ship(r.br):"";
  const all=C?C.list():[],lk=(id,no)=>id&&all.some(x=>x.id===id)?`<button type="button" class="dcv-lk" data-dcv="go" data-id="${E(id)}">${E(no)}</button>`:`<bdi dir="ltr">${E(no)}</bdi>`;
  let tq=0,tg=0;const body=rows.map((x,j)=>{const q=N(x.q),g=got[j];if(!x.na){tq+=q;if(g!=null)tg+=g}
    return `<tr class="${x.na?"na":""}"><td class="n">${j+1}</td><td class="k"><bdi dir="ltr">${E(x.k)}</bdi>${x.add?`<span class="dcv-tag">مضاف</span>`:""}${x.na?`<span class="dcv-tag">غير متوفر</span>`:""}${x.n?`<small data-notr>${E(x.n)}</small>`:""}</td><td data-notr>${E(x.c||"")}</td><td class="n" data-notr>${E(x.z||"")}</td><td class="n"><b>${q}</b>${x.oq!=null&&N(x.oq)!==q?`<small>كان ${N(x.oq)}</small>`:""}</td>${hasGot?`<td class="n ${g!=null&&g<q?"lo":""}">${g==null?"—":g}</td>`:""}</tr>`}).join("");
  const cxd=r.st==="cx"&&isObj(r.cx),drv=isObj(r.asg)&&r.asg.drvn?String(r.asg.drvn).slice(0,40):"",pd=isObj(r.pod)?r.pod:{};
  const rcvBy=isObj(r.rcv)&&N(r.rcv.at)?(isObj(r.rcv.bp)&&r.rcv.bp.n?String(r.rcv.bp.n).slice(0,40):brName(r)):(pd.name?String(pd.name).slice(0,40):"");
  const prepBy=isObj(r.prep)&&Array.isArray(r.prep.names)&&r.prep.names.length?r.prep.names.map(x=>String(x).slice(0,40)).join("، "):(r.by==="wh"?String(r.byn||"").slice(0,60):"");
  return `<section class="dcv-sh">${cxd?`<div class="dcv-stamp">ملغي</div>`:""}
<div class="dcv-hd"><div class="dcv-co">${C&&C.logo?`<img src="${E(C.logo)}" alt="">`:""}<div><b>شركة تاسومة للتجارة</b><small>المستودع الرئيسي</small></div></div><div class="dcv-kd"><small>${kindOf(r)}</small><h2 data-notr>${E(r.no||"")}</h2></div></div>
${cxd?`<div class="dcv-why">سبب الإلغاء: <span data-notr>${E(String(r.cx.why||"").slice(0,200))}</span><small>ألغاه <span data-notr>${E(String(r.cx.n||"").slice(0,60))}</span>${N(r.cx.at)?" · "+dmy(N(r.cx.at))+" "+hm(N(r.cx.at)):""} · السند محفوظ برقمه ولا يُحذف</small></div>`:""}
<div class="dcv-fs">${fld("من",r.tr&&r.tr.fr?`<bdi dir="ltr">${E(String(r.tr.frn||r.tr.fr).slice(0,40))}</bdi>`:"المستودع الرئيسي")}${fld("إلى",`<bdi dir="ltr">${E(brName(r))}</bdi>`)}
${fld("تاريخ السند",N(r.ts)?`<span class="dcv-nw">${dmy(N(r.ts))} · ${hm(N(r.ts))}</span>`:E(r.dt||""))}${fld("الحالة",E(STN[r.st]||STN.new)+(ship&&!r.tr?` <span class="dcv-tag">شحن: <span data-notr>${E(String(ship).slice(0,40))}</span></span>`:""))}
${fld("أنشأه",isObj(r.bo)?"النظام (باك أوردر)":r.by==="wh"?`<span data-notr>${E(String(r.byn||"المستودع").slice(0,60))}</span>`:"الفرع")}${fld("السائق",drv?`<span data-notr>${E(drv)}</span>${r.asg.carn?" · "+`<span data-notr>${E(String(r.asg.carn).slice(0,40))}</span>`:""}`:"")}
${isObj(r.bo)?fld("المستند المصدر",lk(r.bo.of,r.bo.no||"")+(r.bo.fr&&r.bo.fr!==r.bo.of?` ← ${lk(r.bo.fr,r.bo.frn||"")}`:"")):""}${isObj(r.bk)&&r.bk.i?fld("باك أوردر بالباقي",lk(r.bk.i,r.bk.no||"")+(N(r.bk.pcs)?` <span class="dcv-tag">${N(r.bk.pcs)} قطعة</span>`:"")):""}
${r.dr?fld("المسؤول",`<span data-notr>${E(String(r.dr).slice(0,60))}</span>`):""}${pd.wb?fld("بوليصة الشحن",`<bdi dir="ltr">${E(String(pd.wb).slice(0,40))}</bdi>`):""}</div>
<div class="dcv-tw"><table class="dcv-t"><thead><tr><th class="n">#</th><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">الكمية المطلوبة</th>${hasGot?`<th class="n">الكمية المستلمة</th>`:""}</tr></thead><tbody>${body||`<tr><td colspan="6" class="n">لا أصناف في السند</td></tr>`}</tbody>
<tfoot><tr><td colspan="4">الإجمالي · عدد الأكواد: ${N(r.codes)}</td><td class="n">${tq}</td>${hasGot?`<td class="n ${tg<tq?"lo":""}">${tg}</td>`:""}</tr></tfoot></table></div>
${r.gn?`<div class="dcv-nt"><b>ملاحظات السند:</b> <span data-notr>${E(String(r.gn).slice(0,600))}</span></div>`:""}${isObj(r.rcv)&&r.rcv.note?`<div class="dcv-nt"><b>ملاحظات الاستلام:</b> <span data-notr>${E(String(r.rcv.note).slice(0,600))}</span></div>`:""}
<div class="dcv-sg"><div><b data-notr>${E(prepBy)}</b>أعدّه / جهّزه</div><div><b data-notr>${E(drv)}</b>السائق</div><div><b data-notr>${E(rcvBy)}</b>المستلم</div></div>
<div class="dcv-ft">© شركة تاسومة للتجارة · سند رقم <bdi dir="ltr" data-notr>${E(r.no||"")}</bdi> · طُبع ${dmy(Date.now())} ${hm(Date.now())}</div></section>`}
function sheetM(M){return `<div class="dcv-c"><section class="dcv-sh">${M.stamp?`<div class="dcv-stamp">${E(M.stamp)}</div>`:""}
<div class="dcv-hd"><div class="dcv-co">${C&&C.logo?`<img src="${E(C.logo)}" alt="">`:""}<div><b>شركة تاسومة للتجارة</b><small>المستودع الرئيسي</small></div></div><div class="dcv-kd"><small>${E(M.kind)}</small><h2 data-notr>${E(M.no)}</h2></div></div>
${M.why||""}<div class="dcv-fs">${(M.fields||[]).map(f=>fld(f[0],f[1])).join("")}</div>
<div class="dcv-tw">${M.table||""}</div>${(M.notes||[]).map(n=>`<div class="dcv-nt">${n}</div>`).join("")}
<div class="dcv-sg">${(M.signs||[]).map(x=>`<div><b data-notr>${E(x[0])}</b>${E(x[1])}</div>`).join("")}</div>
<div class="dcv-ft">© شركة تاسومة للتجارة · سند رقم <bdi dir="ltr" data-notr>${E(M.no)}</bdi> · طُبع ${dmy(Date.now())} ${hm(Date.now())}</div></section>${M.extra?`<div class="dcv-x">${M.extra}</div>`:""}</div>`}
const LK=id=>((C&&C.type)||"o")+":"+id;
function side(r,M){const lg=LOGS[LK(r.id)],T=M?merge(M.events,lg&&lg.rows,M.say):timeline(r,lg&&lg.rows,C&&C.ship?C.ship(r.br):"");let day="",h="";
  T.forEach(e=>{const d=dayOf(e.t);if(d!==day){day=d;h+=`<div class="dcv-day">${d}</div>`}
    const nm=String(e.who||"—");h+=`<div class="dcv-m"><div class="dcv-av ${e.kd==="br"?"br":e.kd==="dr"?"dr":e.kd==="sy"?"sy":e.kd==="cx"?"cx":""}">${E(nm.replace(/^[\d\s\-–]+/,"").replace(/^ال(?=.)/,"").charAt(0)||nm.charAt(0))}</div><div><b data-notr>${E(nm)}</b> <time>${hm(e.t)}</time><p>${e.tx}</p></div></div>`});
  const note=C&&C.role==="wh"?(lg&&lg.rows?"الأسماء من سجل المنصة: كل حركة باسم من نفّذها.":lg&&lg.rows===null?"تعذر تحميل سجل الإدارة، والمعروض من بيانات السند نفسه.":""):"";
  return `<aside class="dcv-lg"><h3>سجل السند <small>عدد الحركات: ${T.length}</small></h3>${h||`<div class="dcv-lgn">لا حركات مسجّلة بعد</div>`}${note?`<div class="dcv-lgn">${note}</div>`:""}</aside>`}
function sameKind(r){if(C&&C.same)return C.same(r)||[];return (C?C.list():[]).filter(x=>!!x.tr===!!r.tr).sort((a,b)=>N(b.ts)-N(a.ts))}
function render(){const el=document.getElementById("dcv");if(!el||!C)return;const r=C.list().find(x=>x.id===CUR);
  if(!r){el.innerHTML=`<div class="dcv-top"><button type="button" class="dcv-b" data-dcv="close" data-close>→ رجوع</button></div><div class="dcv-w"><div class="dcv-lg">هذا السند غير ظاهر في قائمتك الآن.</div></div>`;return}
  const M=C.model?C.model(r):null,S=sameKind(r),i=S.findIndex(x=>x.id===r.id),acts=C.acts?C.acts(r)||[]:[],sc=el.scrollTop;
  el.innerHTML=`<div class="dcv-top"><button type="button" class="dcv-b" data-dcv="close" data-close>→ رجوع</button><div class="dcv-cr"><small>${M?E(M.crumb||""):r.tr?"تحويلات الفروع":"طلبات الفروع"}</small><b data-notr>${E(r.no||"")}</b></div>
<div class="dcv-pg"><span>${i+1} / ${S.length}</span><button type="button" class="dcv-b" data-dcv="go" data-id="${i>0?E(S[i-1].id):""}" ${i>0?"":"disabled"} aria-label="السند الأحدث">‹</button><button type="button" class="dcv-b" data-dcv="go" data-id="${i>=0&&i<S.length-1?E(S[i+1].id):""}" ${i>=0&&i<S.length-1?"":"disabled"} aria-label="السند الأقدم">›</button></div></div>
<div class="dcv-bar">${M&&M.bar?M.bar:""}${acts.map(a=>`<button type="button" class="dcv-b ${a[2]||""}" data-dcv="act" data-x="${E(a[1])}">${E(a[0])}</button>`).join("")}<button type="button" class="dcv-b" data-dcv="print">🖨 طباعة السند</button>
<div class="dcv-st">${(M?M.steps:stepsOf(r)).map(s=>`<span class="${s[1]}">${s[1]==="ok"?"✓ ":""}${s[0]}</span>`).join("")}</div></div>
<div class="dcv-w">${M?sheetM(M):sheet(r)}${side(r,M)}</div>`;el.scrollTop=sc;if(C.after){try{C.after(r)}catch(e){}}}
const held=()=>{try{return !!(C&&C.hold&&C.hold())}catch(e){return false}};
const sigOf=r=>r&&C&&C.sig?String(C.sig(r)):r?String(r.st)+"|"+N(r.upd)+"|"+N(r.eat)+"|"+(isObj(r.asg)?N(r.asg.at):0):"";
async function loadLog(id){if(!C||!C.log)return;const X=C,K=LK(id),cur=LOGS[K],sig=sigOf(C.list().find(x=>x.id===id));if(cur&&cur.sig===sig&&Date.now()-cur.at<60000)return;if(cur&&cur.busy===sig)return;LOGS[K]={at:cur?cur.at:0,rows:cur?cur.rows:undefined,sig:cur?cur.sig:"",busy:sig};const tk=++TOK;let rows=null;
  try{rows=await X.log(id)}catch(e){rows=null}
  LOGS[K]={at:Date.now(),rows:Array.isArray(rows)?rows:null,sig};if(CUR===id&&C===X&&!held())render()}
function close(quiet){const el=document.getElementById("dcv"),X=C,was=CUR;if(el){el.classList.remove("on");el.innerHTML=""}CUR="";if(was&&quiet!==true&&X&&X.onClose){try{X.onClose()}catch(e){}}}
// 🎁 (v520) إغلاق من الخارج بلا onClose: shut(type) يغلق فقط لو المفتوح من هذا النوع
export function shut(type){if(CUR&&(!type||(C&&C.type===type)))close(true)}
function doPrint(){document.body.classList.add("dcv-pr");const off=()=>{document.body.classList.remove("dcv-pr");window.removeEventListener("afterprint",off)};window.addEventListener("afterprint",off);
  try{window.print()}catch(e){}setTimeout(off,60000)}
function onClick(e){const t=e.target.closest&&e.target.closest("[data-dcv]");if(!t)return;const a=t.dataset.dcv;
  if(a==="close")close();
  else if(a==="go"){if(t.dataset.id)open(t.dataset.id,C)}
  else if(a==="print")doPrint();
  else if(a==="act"&&C&&C.act)C.act(t.dataset.x,CUR,close)}
export function init(ctx){C0=ctx;if(!CUR)C=ctx;css()}
export function open(id,ctx){const nx=ctx||C0;if(!nx||!id)return;if(C!==nx)CUR="";C=nx;css();let el=document.getElementById("dcv");
  if(!el){el=document.createElement("div");el.id="dcv";el.setAttribute("role","dialog");el.setAttribute("aria-label","السند");el.addEventListener("click",onClick);document.body.appendChild(el)}
  const same=CUR===id;CUR=id;el.classList.add("on");render();if(!same)el.scrollTop=0;loadLog(id)}
export function refresh(){if(!CUR)return;const el=document.getElementById("dcv");if(!el||!el.classList.contains("on")||held())return;render();loadLog(CUR)}
export function isOpen(type){return !!CUR&&(!type||!!(C&&C.type===type))}
