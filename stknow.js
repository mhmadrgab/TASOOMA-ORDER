// 📦 (v472، 14 ديسمبر 2026، طلب محمد: «عايز ابني مديول تحليل المخزون من جديد… جدول بسيط وفوق داش بورد كبيرة»، معاينة v472)
// «المخزون الآن»: لوحة مباشرة (التنبيهات العاجلة بعدّاد لكل تنبيه + في الطريق) ← 3 كروت (نواقص الفروع · التوزيع والتحويلات · مخزون الفروع) ← جدول واحد يتبع الكارت المختار.
// الحساب كله من ndCalc في stkcore.js (نفس قواعد «نواقص الفروع» v460)، وهذا الملف العرض فقط. الإرسال عبر c.send في stock.js (نفس X.dispatch/X.transfer).
// الكلاسات تبدأ بـ snw- والأزرار data-nw (data-sk للتنقّل فقط: يلتقطه مستمع stock.js).
const S={tab:"sh",F:{st:"",c:"",cl:"",z:""},sf:"",sel:{},ex:{},srch:"",lim:100,dl:60,key:"",C:null,M:null,zp:"30",zm:"on",rp:"30",rs:"ok",RC:null};// rp/rs (v484): فترة «استلامات الفروع» وعرضها// zp/zm (v476): فترة كارت الكود والرصيد/المبيعات
const RANK={out:0,low:1,gap:2};
const rk=x=>x.c+"|"+x.cl+"|"+x.z+"|"+x.st;
const zz=z=>z===""||z==null?"—":z;
const frN=(n,f)=>n===1?"فرع واحد":n===2?"فرعين":n<=10?f(n)+" فروع":f(n)+" فرعاً";
export function nowReset(){S.F={st:"",c:"",cl:"",z:""};S.sf="";S.sel={};S.ex={};S.lim=100;S.dl=60}
// كود جاي من ذيب أو رابط قديم (بطاقة الصنف / رصيد كود): يفتح «مخزون الفروع» عليه
export function nowCode(code,tab){if(!code)return;S.srch=String(code);S.F.c="";S.F.cl="";S.F.z="";S.tab=tab||"bs"}
export function nowTab(t){if(t==="sh"||t==="ds"||t==="bs"||t==="rc"){S.tab=t;S.sf=""}}

// ===== الحساب المشتق من ndCalc (مرة لكل key) =====
function model(c){
 if(S.M&&S.key===c.key)return S.M;const D=c.D,R=c.R,L=[],byCode=new Map(),cell=new Map();
 for(const x0 of R.L){const k=D.k[x0.ki],x={ki:x0.ki,ti:x0.ti,c:k[0],cl:k[1],z:k[2],st:D.st[x0.ti],vn:c.vnOf(k[3]),s:x0.s,on:x0.on,inc:x0.inc,d:x0.d,need:x0.need,wh:x0.wh,sur0:x0.sur0,fx:x0.fx,res:x0.res,left:x0.left};
  L.push(x);cell.set(x.ki*1000+x.ti,x);let a=byCode.get(x.c);if(!a){a=[];byCode.set(x.c,a)}a.push(x)}
 const B=R.B,tiW=D.sti.get(c.wh);
 // رصيد كل كود في كل فرع (كل الألوان والمقاسات) + المستودع، للأكواد اللي فيها نقص أو تكدّس
 const onC=code=>{const m=new Map();let w=0;for(const ki of D.code.get(code)||[]){const a=D.q[ki];if(!a)continue;for(let j=0;j<a.length;j+=4){const t=a[j],q=Math.max(0,+a[j+1]||0);if(t===tiW)w+=q;else m.set(t,(m.get(t)||0)+q)}}return {m,w}};
 const DS=[];
 byCode.forEach((xs,code)=>{const o=onC(code),st=new Map();
  for(const x of xs){const e=st.get(x.ti)||{nd:0,v:0};if(x.s==="over")e.v=1;else e.nd=1;st.set(x.ti,e)}
  const s=new Map(),m=[],v=[],l=[];
  for(const ti of B){const e=st.get(ti),on=o.m.get(ti)||0;const k=e&&e.nd?(on===0?"o":"l"):e&&e.v?"v":on>0?"g":"n";s.set(ti,k);if(k==="o")m.push(ti);else if(k==="v")v.push(ti);else if(k==="l")l.push(ti)}
  const tr=new Map();let whq=0;for(const x of xs){for(const f of x.fx){if(f.t==="tr"){const kk=f.ti+">"+x.ti;tr.set(kk,(tr.get(kk)||0)+f.q)}else if(f.t==="wh")whq+=f.q}}
  DS.push({code,xs,s,m,v,l,tr,whq,wh:o.w,has:B.filter(ti=>(o.m.get(ti)||0)>0).length,sc:m.length*3+tr.size*2+v.length+(o.w>0&&m.length?4:0)})});
 DS.sort((a,b)=>b.sc-a.sc||(a.code<b.code?-1:1));
 S.M={L,DS,cell,byCode};S.key=c.key;return S.M}
const okF=x=>{const F=S.F;return (!F.st||x.st===F.st)&&(!F.c||String(x.c).indexOf(F.c)===0)&&(!F.cl||x.cl===F.cl)&&(!F.z||x.z===F.z)};
const isNeed=x=>x.s==="out"||x.s==="low"||x.s==="gap";
function stat(c,M){const sh=M.L.filter(x=>isNeed(x)&&okF(x)),q={wh:0,tr:0,buy:0};for(const x of sh)for(const f of x.fx)q[f.t]+=f.q;
 let tr=0,trq=0;const pr=new Set();for(const x of M.L){if(!okF(x))continue;for(const f of x.fx)if(f.t==="tr"){tr++;trq+=f.q;pr.add(f.ti+">"+x.ti)}}
 const tiF=S.F.st?c.D.sti.get(S.F.st):undefined;let miss=0,over=0,ovp=0;
 for(const r of M.DS){if(S.F.c&&String(r.code).indexOf(S.F.c)!==0)continue;if(tiF!==undefined?r.s.get(tiF)==="o":r.m.length)miss++;if(tiF!==undefined?r.s.get(tiF)==="v":r.v.length)over++}
 for(const x of M.L)if(x.s==="over"&&okF(x))ovp+=x.sur0;
 return {n:sh.length,pcs:q.wh+q.tr+q.buy,q,tr,trq,pairs:pr.size,miss,over,ovp}}

// ===== اللوحة =====
function hero(c){const E=c.E,f=c.fmt;
 const AL=c.AL,rules=AL&&AL.l?AL.l.filter(x=>x&&x.on!==0):[],F=AL&&AL.f||{};
 const R=rules.map(x=>{const v=c.alVal(x)||{},fe=F[x.id],srv=!!(fe&&Array.isArray(fe.k)&&fe.k.length);return {x,v,on:srv||!!v.on}}).sort((a,b)=>b.on-a.on);
 const nOn=R.filter(r=>r.on).length;
 const al=!c.alCan?"":`<div class="snw-al"><div class="snw-ph"><span class="snw-ti">🚨</span><div><b>التنبيهات العاجلة</b><small>${rules.length?`<span data-notr>${f(rules.length)}</span> <span>تنبيه مفعّل · يُفحص كل دقيقة</span>`:"لا تنبيهات بعد"}</small></div><span class="snw-sp"></span>${rules.length?`<span class="snw-cnt${nOn?" on":""}"><b data-notr>${f(nOn)}</b> <span>يعمل الآن</span></span>`:""}<button class="snw-add" type="button" data-sk="tab" data-t="al">＋ تنبيه جديد</button></div>
 ${R.length?`<div class="snw-rules">${R.map(r=>{const x=r.x,v=r.v,p=Math.max(0,Math.min(1,v.p||0));return `<button type="button" class="snw-r${r.on?" on":""}" data-nw="alr" data-c="${E((x.c||[])[0]||"")}" data-b="${E(Array.isArray(x.br)&&x.br.length===1?x.br[0]:typeof x.br==="string"&&x.br!=="*"?x.br:"")}" title="اعرض في الجدول">
  <span class="snw-rh"><b>${E(x.nm||(x.c||[]).join("، "))}</b><span class="snw-rs">${r.on?"● يعمل الآن":"✓ سليم"}</span></span>
  <span class="snw-rv">${v.v==null?"—":`<b data-notr>${f(v.v)}</b>`} <small>${E(v.u||"")}</small></span><span class="snw-rb"><i style="width:${Math.round(p*100)}%"></i></span>
  <span class="snw-rd"><span>${c.alWhere(x.br)}</span> · <bdi dir="ltr" data-notr>${E((x.c||[]).slice(0,3).join("، "))}${(x.c||[]).length>3?" …":""}</bdi><br><span>${E(v.d||"")}</span></span></button>`}).join("")}</div>`
  :`<div class="snw-alm">اصنع تنبيهاً لصنف يهمّك (مثلاً «فروات» في فرع معيّن تحت حدٍّ تحدده)، ويظهر عدّاده هنا ويصلك إشعار عاجل.</div>`}${AL&&AL.err?`<div class="snw-stl">تعذّر تحميل التنبيهات الآن.</div>`:""}</div>`;
 // في الطريق: كل سطور السندات المعلّقة
 const T=c.slp&&c.slp.rows||[],to=new Map(),sl=new Set(),old=new Map();let tot=0;
 for(const r of T){const q=+r.qty||0;if(!(q>0))continue;const age=c.age(r.day);if(age>c.stl){const k=r.slip||r.day;const g=old.get(k)||{q:0,age};g.q+=q;old.set(k,g);continue}tot+=q;sl.add(r.slip||r.day+"|"+r.to);const k=r.to||"";to.set(k,(to.get(k)||0)+q)}
 const top=[...to.keys()].sort((a,b)=>to.get(b)-to.get(a)),mx=to.get(top[0])||1,oq=[...old.values()].reduce((a,g)=>a+g.q,0),oa=[...old.values()].reduce((a,g)=>Math.max(a,g.age),0);
 const trn=`<div class="snw-trn"><div class="snw-ph"><span class="snw-ti">🚚</span><div><b>في الطريق إلى الفروع</b><small>سندات خرجت ولم تُستلم بعد</small></div></div>
  ${c.slp&&c.slp.err?`<div class="snw-stl">تعذّر تحميل السندات الآن.</div>`:!c.slp?`<div class="snw-alm">جاري تحميل السندات…</div>`:`<div class="snw-rv snw-tv"><b data-notr>${f(tot)}</b> <small>قطعة · <span data-notr>${f(sl.size)}</span> سنداً · ${frN(top.length,f)}</small></div>
  <div class="snw-tl">${top.slice(0,5).map(s=>`<button type="button" data-nw="trb" data-v="${E(s)}" title="نواقص هذا الفرع"><span>${E(c.bn(s))}</span><i><em style="width:${Math.round(to.get(s)/mx*100)}%"></em></i><b data-notr>${f(to.get(s))}</b></button>`).join("")}</div>
  ${old.size?`<button type="button" class="snw-stl" data-sk="tab" data-t="slp">⚠ <span data-notr>${f(old.size)}</span> <span>سندات قديمة معلّقة</span> (<span data-notr>${f(oq)}</span> <span>قطعة</span>)، <span>أقدمها منذ</span> <span data-notr>${f(oa)}</span> <span>يوماً: تحتاج استلاماً أو إلغاءً في النظام</span></button>`:""}`}</div>`;
 return `<section class="snw-hero"><div class="snw-hd"><span class="snw-kick"><i></i>${c.live?"مباشر · يتحدّث كل دقيقة":"بيانات النظام"}</span><h2>المخزون الآن</h2><span class="snw-sp"></span><span class="snw-upd">${E(c.ago||"")}</span></div><div class="snw-body${c.alCan?"":" one"}">${al}${trn}</div></section>`}

// ===== الفلتر =====
function filters(c){const E=c.E,D=c.D,F=S.F,cl=new Set(),zs=new Set();
 if(F.c)for(const [code,ks] of D.code){if(String(code).indexOf(F.c)!==0)continue;for(const ki of ks){const k=D.k[ki];if(k[1])cl.add(k[1]);if(k[2]&&(!F.cl||k[1]===F.cl))zs.add(k[2])}if(cl.size>60)break}
 const o=(L,v,ph)=>`<option value="">${ph}</option>`+L.map(x=>`<option value="${E(x[0])}"${x[0]===v?" selected":""} data-notr>${E(x[1])}</option>`).join("");
 const brs=c.R?c.R.B.map(ti=>D.st[ti]):[],on=F.st||F.c||F.cl||F.z;
 return `<div class="snw-flt"><b>🔎 فلتر</b><select data-nwf="st" class="${F.st?"on":""}" aria-label="الفرع">${o(brs.map(s=>[s,s.slice(0,3)+" · "+c.bn(s)]),F.st,"كل الفروع")}</select>
 <input data-nwf="c" class="${F.c?"on":""}" type="search" inputmode="numeric" dir="ltr" placeholder="الكود" value="${E(F.c)}" aria-label="الكود" autocomplete="off" list="stk-codes">
 <select data-nwf="cl" class="${F.cl?"on":""}"${F.c?"":" disabled"} aria-label="اللون">${o([...cl].sort().map(x=>[x,x]),F.cl,F.c?"كل الألوان":"اللون (اكتب كوداً)")}</select>
 <select data-nwf="z" class="${F.z?"on":""}"${F.c?"":" disabled"} aria-label="المقاس">${o([...zs].sort((a,b)=>(+a||0)-(+b||0)||(a<b?-1:1)).map(x=>[x,x]),F.z,"كل المقاسات")}</select>
 ${on?`<button type="button" class="snw-clr" data-nw="clr">✕ مسح الفلتر</button>`:`<span class="snw-hint">الفلتر يُطبَّق على الكروت والجدول معاً</span>`}</div>`}

// ===== الكروت الثلاثة =====
function cards(c,M){const E=c.E,f=c.fmt,t=stat(c,M),q=t.q,tt=t.pcs||1,sel=k=>S.tab===k?" sel":"",RA=c.rcv?rcData(c):null;
 const lg=`<span><i class="snw-k o"></i>الكود نفد كله</span><span><i class="snw-k l"></i>مقاسات ناقصة</span><span><i class="snw-k g"></i>سليم</span><span><i class="snw-k v"></i>متكدّس</span><span><i class="snw-k n"></i>لا يبيعه</span>`;
 const top=[];c.D.code.forEach((ks,code)=>{let s=0;for(const ki of ks){const a=c.D.q[ki];if(a)for(let j=0;j<a.length;j+=4)s+=Math.max(0,+a[j+2]||0)}top.push([code,s])});top.sort((a,b)=>b[1]-a[1]);
 return `<div class="snw-cards">
 <button type="button" class="snw-c${sel("sh")}" data-nw="tab" data-v="sh"><span class="snw-ch"><span class="snw-ic">🧺</span><b>نواقص الفروع</b><span class="snw-sp"></span><span class="snw-go">اعرض ‹</span></span>
  <span class="snw-big"><b data-notr>${f(t.n)}</b> <small>خانة ناقصة · <span data-notr>${f(t.pcs)}</span> قطعة</small></span>
  <span class="snw-bar"><i class="w" style="width:${q.wh/tt*100}%"></i><i class="t" style="width:${q.tr/tt*100}%"></i><i class="b" style="width:${q.buy/tt*100}%"></i></span>
  <span class="snw-lg"><span><i class="snw-k w"></i>من المستودع <b data-notr>${f(q.wh)}</b></span><span><i class="snw-k t"></i>تحويل <b data-notr>${f(q.tr)}</b></span><span><i class="snw-k b"></i>شراء <b data-notr>${f(q.buy)}</b></span></span></button>
 <button type="button" class="snw-c${sel("ds")}" data-nw="tab" data-v="ds"><span class="snw-ch"><span class="snw-ic">⚖️</span><b>التوزيع والتحويلات</b><span class="snw-sp"></span><span class="snw-go">اعرض ‹</span></span>
  <span class="snw-big"><b data-notr>${f(t.tr)}</b> <small>تحويلاً مقترحاً · <span data-notr>${f(t.trq)}</span> قطعة</small></span>
  <span class="snw-ln"><span><i class="snw-k o"></i> <b data-notr>${f(t.miss)}</b> كوداً نفد كله من فرع يبيعه</span><span><i class="snw-k v"></i> <b data-notr>${f(t.over)}</b> كوداً متكدّساً (<span data-notr>${f(t.ovp)}</span> قطعة زائدة)</span></span>
  <span class="snw-lg">${lg}</span></button>
 <div class="snw-c${sel("bs")}" data-nw="tab" data-v="bs" role="button" tabindex="0"><span class="snw-ch"><span class="snw-ic">🏬</span><b>مخزون الفروع</b><span class="snw-sp"></span><span class="snw-go">اعرض ‹</span></span>
  <span class="snw-cs"><input id="snw-q" type="search" inputmode="numeric" dir="ltr" placeholder="اكتب الكود… مثلاً 41007" value="${E(S.srch)}" aria-label="ابحث بالكود" autocomplete="off" list="stk-codes"><button type="button" data-nw="srch">أين يوجد؟</button></span>
  <span class="snw-qk"><span>الأكثر مبيعاً:</span>${top.slice(0,5).map(x=>`<button type="button" data-nw="pick" data-v="${E(x[0])}" data-notr>${E(x[0])}</button>`).join("")}</span>
  <span class="snw-lg">المستودع وكل الفروع بكل لون ومقاس في جدول واحد</span></div>
 <button type="button" class="snw-c${sel("rc")}" data-nw="tab" data-v="rc"><span class="snw-ch"><span class="snw-ic">📥</span><b>استلامات الفروع</b><span class="snw-sp"></span><span class="snw-go">اعرض ‹</span></span>
  ${RA?`<span class="snw-big"><b data-notr>${f(RA.pcs)}</b> <small>قطعة استُلمت · <span>${RCP[S.rp]}</span></small></span>
  <span class="snw-ln"><span><i class="snw-k w"></i> <span>من المستودع</span> <b data-notr>${f(RA.wh)}</b></span><span><i class="snw-k t"></i> <span>من فروع أخرى</span> <b data-notr>${f(RA.br)}</b></span><span><i class="snw-k o"></i> <span>لم يُستلم بعد</span> <b data-notr>${f(RA.pp)}</b> <span>قطعة</span></span></span>`:`<span class="snw-big"><small>جاري تحميل تحويلات الفروع…</small></span>`}
  <span class="snw-lg">من يستلم ماذا، ومن أين، ومتى</span></button></div>`}

// ===== الجدول 1: نواقص الفروع =====
const canDo=(x,c)=>!!(c.can&&x.fx.some(f=>f.t!=="buy"&&c.can[f.t]));
const selOk=(x,c)=>canDo(x,c)&&!c.sent(x);
function fxH(x,c){const E=c.E,f=c.fmt;if(!x.fx.length)return `<span class="snw-mut">${x.s==="gap"?"لا يوجد في المستودع ولا فرع (التشكيلة بلا شراء)":"غير متوفر في أي مكان"}</span>`;
 return x.fx.map(a=>`<span class="snw-pl ${a.t}">${a.t==="wh"?`🏭 <b data-notr>${f(a.q)}</b> من المستودع`:a.t==="tr"?`🔄 <b data-notr>${f(a.q)}</b> من ${E(c.bn(c.D.st[a.ti]))}`:`🛒 شراء <b data-notr>${f(a.q)}</b>`}</span>`).join(" ")}
// (v476، طلب محمد: «اختار الفرع يقولي الكود والوصف في عمود تاني جنبه والكمية اللي عنده والكمية اللي عندي، وآخر عمود الاقتراح لو مفيش في المستودع»)
const sfOk=x=>S.sf==="out"?x.s==="out":S.sf==="whc"?x.fx.some(a=>a.t==="wh"):S.sf==="nowh"?!(x.wh>0):x.res===S.sf;
const whOnly=x=>x.fx.length&&x.fx.every(a=>a.t==="wh");
function sugH(x,c){const E=c.E,f=c.fmt;if(whOnly(x))return `<span class="snw-mut">المستودع يغطيه</span>`;if(!x.fx.length)return fxH(x,c);
 return x.fx.map(a=>`<span class="snw-pl ${a.t}">${a.t==="wh"?`🏭 <b data-notr>${f(a.q)}</b> من المستودع`:a.t==="tr"?`🔄 <b data-notr>${f(a.q)}</b> من ${E(c.bn(c.D.st[a.ti]))}`:`🛒 شراء <b data-notr>${f(a.q)}</b>`}</span>`).join(" ")}
function tSh(c,M){const E=c.E,f=c.fmt,one=!!S.F.st;
 let R=M.L.filter(x=>isNeed(x)&&okF(x));if(S.sf)R=R.filter(sfOk);
 R.sort((a,b)=>RANK[a.s]-RANK[b.s]||b.d-a.d);
 c.lastx({name:"نواقص-الفروع",head:["الفرع","الكود","الوصف","اللون","المقاس","الحالة","عنده","في الطريق","بيع يومي","المطلوب","المستودع","الحل"],rows:()=>R.map(x=>[x.st,x.c,c.nmOf(x.c),x.cl,zz(x.z),x.s==="out"?"نفد ويُباع":x.s==="low"?"أقل من حاجته":"مقاس ناقص",x.on,x.inc,Math.round(x.d*100)/100,x.need,x.wh,x.fx.map(a=>a.t==="wh"?a.q+" من المستودع":a.t==="tr"?a.q+" من "+c.D.st[a.ti]:"شراء "+a.q).join(" + ")])});
 const seg=[["","الكل"],["out","نفد"],["whc","المستودع يغطيه"],["nowh","ليس في المستودع"],["tr","تحويل"],["buy","شراء"]].map(x=>`<button type="button" data-nw="sf" data-v="${x[0]}" class="${S.sf===x[0]?"on":""}">${x[1]}</button>`).join("");
 const bo=(L,v,ph)=>`<option value="">${ph}</option>`+L.map(x=>`<option value="${E(x[0])}"${x[0]===v?" selected":""} data-notr>${E(x[1])}</option>`).join("");
 let h=`<div class="snw-th"><h3>🧺 نواقص الفروع</h3><select data-nwf="st" class="snw-bsel${one?" on":""}" aria-label="الفرع">${bo(brOpt(c),S.F.st,"اختر الفرع (كل الفروع)")}</select><span class="snw-seg">${seg}</span><span class="snw-sp"></span><button type="button" class="bt s" data-sk="xls">⬇️ إكسل</button></div>
 <div class="snw-sum">المطلوب لكل فرع = بيعه اليومي × أيام وصول التحويل إليه + <span data-notr>${f(c.R.safe)}</span> أيام أمان. الحل بالترتيب: <b>المستودع</b> ← <b>فرع عنده زيادة</b> ← <b>شراء</b>.</div>`;
 if(!R.length)return h+`<div class="snw-emp"><b>لا نواقص بهذا الفلتر 🎉</b>غيّر الفلتر أو امسحه.</div>`;
 const V=R.slice(0,S.lim),nSel=Object.keys(S.sel).length,allOn=V.filter(x=>selOk(x,c)).every(x=>S.sel[rk(x)])&&V.some(x=>selOk(x,c));
 h+=`<div class="snw-w"><table class="snw-t"><thead><tr><th>${c.can?`<input type="checkbox" class="snw-ck" data-nw="sa"${allOn?" checked":""} aria-label="تحديد الظاهر">`:""}</th>${one?"":"<th>الفرع</th>"}<th>الكود</th><th class="snw-hm">الوصف</th><th class="snw-hm">اللون · المقاس</th><th class="n">عند الفرع</th><th class="n">في المستودع</th><th class="n">المطلوب</th><th>الاقتراح</th></tr></thead><tbody>${V.map(x=>{const k=rk(x),sn=c.sent(x);
  return `<tr><td>${sn?`<span class="snw-sent" title="${E(sn.no||"")}">✓ أُرسل</span>`:selOk(x,c)?`<input type="checkbox" class="snw-ck" data-nw="sx" data-v="${E(k)}"${S.sel[k]?" checked":""} aria-label="تحديد">`:""}</td>${one?"":`<td><b>${E(c.bn(x.st))}</b></td>`}
  <td><button type="button" class="snw-code" data-nw="pick" data-v="${E(x.c)}" data-notr>${E(x.c)}</button><span class="snw-mz" data-notr>${c.nmOf(x.c)?E(c.nmOf(x.c))+"<br>":""}<bdi dir="ltr">${E(x.cl||"—")} · <b>${E(zz(x.z))}</b></bdi></span></td><td class="snw-ds snw-hm" data-notr>${E(c.nmOf(x.c)||"—")}</td><td class="snw-hm"><bdi dir="ltr" data-notr>${E(x.cl||"—")} · <b>${E(zz(x.z))}</b></bdi></td>
  <td class="n">${x.on?`<span data-notr>${f(x.on)}</span>`:`<b class="snw-bad" data-notr>0</b>`}${x.inc?`<small class="snw-inc">+<span data-notr>${f(x.inc)}</span> في الطريق</small>`:""}</td>
  <td class="n">${x.wh>0?`<b class="${x.wh>=x.need?"snw-ok2":"snw-hi2"}" data-notr>${f(x.wh)}</b>`:`<b class="snw-bad" data-notr>0</b>`}</td><td class="n" title="${x.d>0?"يبيع يومياً "+x.d.toFixed(x.d<1?2:1):""}"><b data-notr>${f(x.need)}</b></td>
  <td>${sugH(x,c)}</td></tr>`}).join("")}</tbody></table></div>
 <div class="snw-act"><span class="snw-mut">${R.length>V.length?`أول <span data-notr>${f(V.length)}</span> من <span data-notr>${f(R.length)}</span> · <button type="button" class="snw-lnk" data-nw="more">اعرض المزيد</button>`:`<span data-notr>${f(R.length)}</span> سطراً`}</span><span class="snw-sp"></span>${c.can?`<span class="snw-mut"><span data-notr>${f(nSel)}</span> محدد</span>${nSel?`<button type="button" class="bt s" data-nw="sclr">إلغاء التحديد</button>`:""}<button type="button" class="bt p" data-nw="send"${nSel?"":" disabled"}>✅ اعتمد المحدد (طلب من المستودع / تحويل)</button>`:""}</div>`;
 return h}

// ===== الجدول 2: التوزيع والتحويلات =====
function strip(c,r){const E=c.E,D=c.D,on=new Map();
 return `<span class="snw-strip" style="grid-template-columns:repeat(${c.R.B.length},minmax(8px,1fr))">${c.R.B.map(ti=>{const k=r.s.get(ti),nm=c.bn(D.st[ti]);return `<i class="${k}${S.F.st===D.st[ti]?" f":""}" title="${E(nm+" · "+(k==="o"?"نفد":k==="l"?"مقاسات ناقصة":k==="v"?"متكدّس":k==="g"?"سليم":"لا يبيعه"))}"></i>`}).join("")}</span>`}
function tDs(c,M){const E=c.E,f=c.fmt,D=c.D,tiF=S.F.st?D.sti.get(S.F.st):undefined;
 let R=M.DS.filter(r=>{if(S.F.c&&String(r.code).indexOf(S.F.c)!==0)return false;if(tiF!==undefined){const k=r.s.get(tiF);if(k==="g"||k==="n"||k===undefined){let inv=false;r.tr.forEach((q,kk)=>{const p=kk.split(">");if(+p[0]===tiF||+p[1]===tiF)inv=true});if(!inv)return false}}return r.m.length||r.v.length||r.tr.size||r.l.length});
 if(S.sf)R=R.filter(r=>S.sf==="tr"?r.tr.size:S.sf==="m"?r.m.length:r.v.length);
 c.lastx({name:"التوزيع-والتحويلات",head:["الكود","الوصف","المستودع","نفد في","متكدّس في","مقاسات ناقصة في","التحويلات المقترحة"],rows:()=>R.map(r=>[r.code,c.nmOf(r.code),r.wh,r.m.map(t=>D.st[t]).join("، "),r.v.map(t=>D.st[t]).join("، "),r.l.length,[...r.tr].map(e=>{const p=e[0].split(">");return e[1]+" من "+D.st[+p[0]]+" إلى "+D.st[+p[1]]}).join(" | ")])});
 const seg=[["","الكل"],["m","نفد في فروع"],["tr","فيه تحويل"],["v","متكدّس"]].map(x=>`<button type="button" data-nw="sf" data-v="${x[0]}" class="${S.sf===x[0]?"on":""}">${x[1]}</button>`).join("");
 let h=`<div class="snw-th"><h3>⚖️ التوزيع والتحويلات</h3><span class="snw-seg">${seg}</span><span class="snw-sp"></span><span class="snw-lg"><span><i class="snw-k o"></i>الكود نفد كله</span><span><i class="snw-k l"></i>مقاسات ناقصة</span><span><i class="snw-k g"></i>سليم</span><span><i class="snw-k v"></i>متكدّس</span><span><i class="snw-k n"></i>لا يبيعه</span></span><button type="button" class="bt s" data-sk="xls">⬇️ إكسل</button></div>
 <div class="snw-sum">كل كود في سطر، والمربعات هي الفروع بالترتيب (قف على المربع لترى اسم الفرع). الأهم في الأعلى: نفد في فروع كثيرة وموجود في المستودع أو في فرع آخر. اضغط السطر لترى الألوان والمقاسات.</div>`;
 if(!R.length)return h+`<div class="snw-emp"><b>التوزيع سليم بهذا الفلتر 👌</b></div>`;
 const V=R.slice(0,S.dl);
 h+=`<div class="snw-w"><table class="snw-t snw-dt"><thead><tr><th>الكود</th><th>الفروع (<span data-notr>${f(c.R.B.length)}</span>)</th><th class="n">المستودع</th><th>الحكم</th><th>التحويل المقترح</th><th></th></tr></thead><tbody>${V.map(r=>{
  const open=!!S.ex[r.code],g=[...r.tr].sort((a,b)=>b[1]-a[1]);
  const say=`${r.m.length?`<em class="snw-bad">نفد في ${frN(r.m.length,f)}</em> يبيعه`:""}${r.m.length&&r.v.length?" · ":""}${r.v.length?`<u>متكدّس في ${r.v.slice(0,2).map(t=>E(c.bn(D.st[t]))).join(" و")}${r.v.length>2?` <span data-notr>+${f(r.v.length-2)}</span>`:""}</u>`:""}${!r.m.length&&!r.v.length?`مقاسات ناقصة في ${frN(r.l.length,f)}`:""}<br><span class="snw-mut">موجود في ${frN(r.has,f)}${r.l.length&&(r.m.length||r.v.length)?` · مقاسات ناقصة في ${frN(r.l.length,f)}`:""}</span>`;
  const trs=g.length?g.slice(0,2).map(e=>{const p=e[0].split(">");return `<span class="snw-tr">🔄 <b data-notr>${f(e[1])}</b> من ${E(c.bn(D.st[+p[0]]))} ← ${E(c.bn(D.st[+p[1]]))}</span>`}).join(" ")+(g.length>2?` <span class="snw-mut" data-notr>+${f(g.length-2)}</span>`:""):r.whq?`<span class="snw-pl wh">🏭 <b data-notr>${f(r.whq)}</b> من المستودع</span>`:`<span class="snw-mut">—</span>`;
  const todo=r.xs.filter(x=>isNeed(x)&&selOk(x,c)),done=!todo.length&&r.xs.some(x=>isNeed(x)&&c.sent(x));
  return `<tr class="snw-dr${open?" op":""}" data-nw="exp" data-v="${E(r.code)}"><td><button type="button" class="snw-code" data-nw="pick" data-v="${E(r.code)}" data-notr>${E(r.code)}</button><span class="snw-nm" data-notr>${E(c.nmOf(r.code))}</span></td><td>${strip(c,r)}</td><td class="n"><b data-notr>${f(r.wh)}</b></td><td class="snw-say">${say}</td><td>${trs}</td>
  <td>${done?`<span class="snw-sent">✓ أُرسل</span>`:todo.length&&(g.length||r.whq)?`<button type="button" class="snw-ok" data-nw="okc" data-v="${E(r.code)}" title="اعتمد طلبات وتحويلات هذا الكود">✅</button>`:""}</td></tr>${open?`<tr class="snw-ex"><td colspan="6">${mx(c,M,r.code,true)}</td></tr>`:""}`}).join("")}</tbody></table></div>
 <div class="snw-act"><span class="snw-mut">${R.length>V.length?`أول <span data-notr>${f(V.length)}</span> من <span data-notr>${f(R.length)}</span> كوداً · <button type="button" class="snw-lnk" data-nw="dmore">اعرض المزيد</button>`:`<span data-notr>${f(R.length)}</span> كوداً`}</span></div>`;
 return h}

// جدول الألوان والمقاسات لكود: المستودع ثم الفروع، عمود لكل لون×مقاس. الأحمر ناقص (+المطلوب) والبنفسجي زيادة يمكن تحويلها (−الكمية)
function mx(c,M,code,dist){const E=c.E,f=c.fmt,D=c.D,F=S.F,tiW=D.sti.get(c.wh);
 const ks=(D.code.get(code)||[]).filter(ki=>{const k=D.k[ki];return (!F.cl||k[1]===F.cl)&&(!F.z||k[2]===F.z)}).sort((a,b)=>{const x=D.k[a],y=D.k[b];return x[1]<y[1]?-1:x[1]>y[1]?1:((+x[2]||0)-(+y[2]||0))||(x[2]<y[2]?-1:x[2]>y[2]?1:0)});
 if(!ks.length)return `<div class="snw-emp">لا ألوان ولا مقاسات بهذا الفلتر.</div>`;
 const q=new Map();let whT=0;const wv=new Map();
 for(const ki of ks){const a=D.q[ki];if(!a)continue;for(let j=0;j<a.length;j+=4){const t=a[j],on=+a[j+1]||0,so=+a[j+2]||0;if(t===tiW){wv.set(ki,on);whT+=Math.max(0,on)}else q.set(ki*1000+t,[on,so])}}
 const brs=c.R.B.filter(ti=>{if(dist&&F.st&&D.st[ti]!==F.st){return ks.some(ki=>{const x=M.cell.get(ki*1000+ti);return x&&x.s==="over"})}return ks.some(ki=>{const v=q.get(ki*1000+ti);return (v&&(v[0]>0||v[1]>0))||M.cell.has(ki*1000+ti)})});
 return `<div class="snw-mxw"><table class="snw-mx"><thead><tr><th data-notr>${E(code)}</th>${ks.map(ki=>{const k=D.k[ki];return `<th><bdi dir="ltr" data-notr>${E(k[1]||"")}${k[1]&&k[2]?"<br>":""}${E(zz(k[2]))}</bdi></th>`}).join("")}<th>الإجمالي</th></tr></thead><tbody>
 <tr class="wh"><td class="b">🏭 المستودع</td>${ks.map(ki=>{const v=wv.get(ki)||0;return `<td data-notr>${v>0?f(v):"·"}</td>`}).join("")}<td><b data-notr>${f(whT)}</b></td></tr>
 ${brs.map(ti=>{let tot=0;return `<tr><td class="b">${E(c.bn(D.st[ti]))}</td>${ks.map(ki=>{const v=q.get(ki*1000+ti),on=v?Math.max(0,v[0]):0,x=M.cell.get(ki*1000+ti);tot+=on;
   const nd=x&&isNeed(x),ov=x&&x.s==="over";return `<td class="${nd?"z":ov?"s":on?"":"e"}"${nd?` title="ناقص ${x.need}"`:ov?` title="زيادة ${x.sur0}"`:""}><span data-notr>${on?f(on):nd?"0":"·"}</span>${nd?`<small data-notr>+${f(x.need)}</small>`:ov?`<small data-notr>−${f(x.sur0)}</small>`:""}</td>`}).join("")}<td><b data-notr>${f(tot)}</b></td></tr>`}).join("")}</tbody></table></div>
 <div class="snw-lg"><span><i class="snw-k o"></i>أحمر: ناقص (+ المطلوب)</span><span><i class="snw-k v"></i>بنفسجي: زيادة يمكن تحويلها (− الكمية)</span></div>`}

// ===== الجدول 3: مخزون الفروع =====
// (v476) اختر فرعاً وابحث بكود: كارت الكود الموجز (zcView) بنفس فلتر الصفحة. فرع بلا كود = كل ما عند الفرع
const brOpt=c=>(c.R?c.R.B:[]).map(ti=>c.D.st[ti]).map(s=>[s,s.slice(0,3)+" · "+c.bn(s)]);
const ZAT={st:'data-nwf="st"',cl:'data-nwf="cl"',z:'data-nwf="z"',per:v=>`data-nw="zper" data-v="${v}"`,m:v=>`data-nw="zm" data-v="${v}"`,pick:v=>`data-nw="zst" data-v="${String(v).replace(/"/g,"&quot;")}"`};
function brAll(c,M,ti){const E=c.E,f=c.fmt,D=c.D,tiW=D.sti.get(c.wh),m=new Map();
 for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a)continue;let on=0,so=0,w=0;for(let j=0;j<a.length;j+=4){if(a[j]===ti){on+=+a[j+1]||0;so+=+a[j+2]||0}else if(a[j]===tiW)w+=Math.max(0,+a[j+1]||0)}if(on<=0)continue;const code=D.k[ki][0],e=m.get(code)||{code,on:0,so:0,w:0};e.on+=on;e.so+=so;e.w+=w;m.set(code,e)}
 const L=[...m.values()].sort((a,b)=>b.on-a.on||b.so-a.so),V=L.slice(0,S.lim),tot=L.reduce((s,e)=>s+e.on,0);
 c.lastx({name:"مخزون-"+cd3(D.st[ti]),head:["الكود","الوصف","عند الفرع","مبيعاته من أول السنة","في المستودع"],rows:()=>L.map(e=>[e.code,c.nmOf(e.code),e.on,e.so,e.w])});
 if(!L.length)return `<div class="snw-emp"><b>لا رصيد عند هذا الفرع</b></div>`;
 return `<div class="snw-sum"><b>${E(c.bn(D.st[ti]))}</b>: <span data-notr>${f(L.length)}</span> <span>كوداً عند الفرع</span>، <span data-notr>${f(tot)}</span> <span>قطعة</span>. <span>اضغط الكود لترى ألوانه ومقاساته عنده.</span></div>
 <div class="snw-w"><table class="snw-t"><thead><tr><th>الكود</th><th>الوصف</th><th class="n">عند الفرع</th><th class="n">مبيعاته من أول السنة</th><th class="n">في المستودع</th></tr></thead><tbody>${V.map(e=>`<tr><td><button type="button" class="snw-code" data-nw="pick" data-v="${E(e.code)}" data-notr>${E(e.code)}</button></td><td class="snw-ds" data-notr>${E(c.nmOf(e.code)||"—")}</td><td class="n"><b data-notr>${f(e.on)}</b></td><td class="n" data-notr>${f(e.so)}</td><td class="n" data-notr>${f(e.w)}</td></tr>`).join("")}</tbody></table></div>
 ${L.length>V.length?`<div class="snw-act"><span class="snw-mut">أول <span data-notr>${f(V.length)}</span> من <span data-notr>${f(L.length)}</span> · <button type="button" class="snw-lnk" data-nw="more">اعرض المزيد</button></span></div>`:""}`}
function tBs(c,M){const E=c.E,f=c.fmt,D=c.D,q=String(S.srch||S.F.c||"").trim(),tiF=S.F.st?D.sti.get(S.F.st):undefined;
 const o=(L,v,ph)=>`<option value="">${ph}</option>`+L.map(x=>`<option value="${E(x[0])}"${x[0]===v?" selected":""} data-notr>${E(x[1])}</option>`).join("");
 let h=`<div class="snw-th"><h3>🏬 مخزون الفروع</h3><span class="snw-bsr"><select data-nwf="st" class="${S.F.st?"on":""}" aria-label="الفرع">${o(brOpt(c),S.F.st,"كل الفروع")}</select><input id="snw-bq" type="search" inputmode="numeric" dir="ltr" placeholder="الكود" value="${E(q)}" aria-label="الكود" autocomplete="off" list="stk-codes"><button type="button" class="bt s" data-nw="bsr">اعرض</button>${q?`<button type="button" class="snw-clr" data-nw="bsx">✕ الكود</button>`:""}</span><span class="snw-sp"></span><button type="button" class="bt s" data-sk="xls">⬇️ إكسل</button></div>`;
 if(!q&&tiF!==undefined)return h+brAll(c,M,tiF);
 if(q){const ex=D.code.has(q),L=[];D.code.forEach((v,code)=>{if(L.length<8&&code!==q&&String(code).indexOf(q)===0)L.push(code)});
  if(!ex&&!L.length){c.lastx(null);return h+`<div class="snw-emp"><b>لا يوجد كود يبدأ بـ «<span data-notr>${E(q)}</span>»</b></div>`}
  const code=ex?q:L[0],pp=c.zc?c.zc.per(S.zp):{pk:"y",P:null},B=new Set(c.R?c.R.B:[]);
  return h+(L.length?`<div class="snw-qk"><span>${ex?"أكواد قريبة:":"أقرب الأكواد:"}</span>${L.map(x=>`<button type="button" data-nw="pick" data-v="${E(x)}" class="${x===code?"on":""}" data-notr>${E(x)}</button>`).join("")}</div>`:"")+
   zcView(c,{code,st:S.F.st,cl:S.F.cl,z:S.F.z,pk:pp.pk,from:pp.from,to:pp.to,P:pp.P,wait:pp.wait,m:S.zm,isB:ti=>B.has(ti),brs:brOpt(c),ret:c.zc&&!pp.wait?c.zc.ret(code,pp.from,pp.to):{s:pp.wait?"wait":"no"},at:ZAT})}
 {const top=[];D.code.forEach((ks,code)=>{let s=0,w=0,on=0;const tiW=D.sti.get(c.wh);for(const ki of ks){const a=D.q[ki];if(a)for(let j=0;j<a.length;j+=4){s+=Math.max(0,+a[j+2]||0);if(a[j]===tiW)w+=Math.max(0,+a[j+1]||0);else on+=Math.max(0,+a[j+1]||0)}}top.push({code,s,w,on})});top.sort((a,b)=>b.s-a.s);
  c.lastx(null);
  return h+`<div class="snw-sum">اختر فرعاً لترى كل ما عنده، أو اكتب الكود لترى ألوانه ومقاساته في المستودع والفروع، أو اختر من الأكثر مبيعاً:</div><div class="snw-w"><table class="snw-t"><thead><tr><th>الكود</th><th class="n">المستودع</th><th class="n">في الفروع</th><th>فروع نفد منها الكود كله</th></tr></thead><tbody>${top.slice(0,12).map(o=>{const r=M.DS.find(x=>x.code===o.code);
   return `<tr><td><button type="button" class="snw-code" data-nw="pick" data-v="${E(o.code)}" data-notr>${E(o.code)}</button><span class="snw-nm" data-notr>${E(c.nmOf(o.code))}</span></td><td class="n"><b data-notr>${f(o.w)}</b></td><td class="n" data-notr>${f(o.on)}</td><td>${r&&r.m.length?`<span class="snw-bad">${r.m.slice(0,4).map(t=>E(c.bn(D.st[t]))).join("، ")}${r.m.length>4?` <span data-notr>+${f(r.m.length-4)}</span>`:""}</span>`:`<span class="snw-mut">—</span>`}</td></tr>`}).join("")}</tbody></table></div>`}}

// ===== 🔎 (v476، طلب محمد: «كود 13039 يجبلي مبيعاته كام ومرتجعاته وعندي منه كام والفروع كام… الوانه ومقاساته كلها… وفلتر الفرع أو اللون أو المقاس») =====
// كارت الكود الموجز: 4 أرقام + فلتر ظاهر + جدول الألوان والمقاسات. يستعمله ذيب (stock.js) و«مخزون الفروع» هنا، وكل مضيف يعطي أسماء أزراره في o.at.
// o = {code, st, cl, z, pk ("7"|"30"|"90"|"y"|"c"), from, to, P (المبيعات في الفترة، أو null = من أول السنة من ملف الكميات), wait, m ("on"|"sold"), isB(ti), brs [[اسم,عنوان]], ret {s:"ok"|"wait"|"none"|"no"|"err", rows [[يوم,مخزن,لون,باع,مرتجع]], last}, at {st,cl,z,per(v),m(v)}}
const zszs=(a,b)=>((+a||0)-(+b||0))||(a<b?-1:a>b?1:0);
const cd3=s=>String(s||"").slice(0,3);
const PKL={"7":"آخر 7 أيام","30":"آخر 30 يوماً","90":"آخر 90 يوماً","y":"من أول السنة"};
export function zcView(c,o){
 const E=c.E,f=c.fmt,D=c.D,code=String(o.code||""),all=(D.code.get(code)||[]).slice(),tiW=D.sti.get(c.wh),tiF=o.st?D.sti.get(o.st):undefined,isB=o.isB||(ti=>ti!==tiW);
 if(!all.length)return `<div class="snw-emp"><b>لا يوجد الكود «<span data-notr>${E(code)}</span>» في ملف الكميات</b></div>`;
 const cls=[...new Set(all.map(ki=>D.k[ki][1]))].sort(),zsA=[...new Set(all.filter(ki=>!o.cl||D.k[ki][1]===o.cl).map(ki=>D.k[ki][2]))].sort(zszs);
 const ks=all.filter(ki=>{const k=D.k[ki];return (!o.cl||k[1]===o.cl)&&(!o.z||k[2]===o.z)}).sort((a,b)=>{const x=D.k[a],y=D.k[b];return x[1]<y[1]?-1:x[1]>y[1]?1:zszs(x[2],y[2])});
 const ON=new Map(),SO=new Map(),add=(m,k,v)=>m.set(k,(m.get(k)||0)+v),tis=new Set();
 for(const ki of ks){const a=D.q[ki];if(a)for(let j=0;j<a.length;j+=4){const k=ki*1000+a[j];tis.add(a[j]);add(ON,k,+a[j+1]||0);if(!o.P)add(SO,k,+a[j+2]||0)}}
 if(o.P)for(const ki of ks)for(let ti=0;ti<D.st.length;ti++){const v=o.P.get(ki*1000+ti);if(v){add(SO,ki*1000+ti,v);tis.add(ti)}}
 const cell=(m,ki,ti)=>m.get(ki*1000+ti)||0,sumT=(m,ti)=>ks.reduce((s,ki)=>s+cell(m,ki,ti),0);
 let wh=0,brOn=0,brSo=0;for(const ki of ks)wh+=Math.max(0,cell(ON,ki,tiW));
 const BR=[...tis].filter(ti=>ti!==tiW&&isB(ti));for(const ti of BR){for(const ki of ks)brOn+=Math.max(0,cell(ON,ki,ti));brSo+=sumT(SO,ti)}
 const fOn=tiF!==undefined?ks.reduce((s,ki)=>s+Math.max(0,cell(ON,ki,tiF)),0):0,fSo=tiF!==undefined?sumT(SO,tiF):0;
 // المرتجع: من مبيعات النظام الليلية (بالكود واللون، بلا مقاس)
 const R=o.ret||{s:"no"},rBy=new Map();let ret=0;
 if(R.s==="ok")for(const r of R.rows){if(o.cl&&r[2]!==o.cl)continue;if(tiF!==undefined&&cd3(r[1])!==cd3(o.st))continue;ret+=+r[4]||0;add(rBy,cd3(r[1]),+r[4]||0)}
 const pl=o.pk==="c"?`<bdi dir="ltr" data-notr>${E(o.from)} → ${E(o.to)}</bdi>`:`<span>${PKL[o.pk]||PKL.y}</span>`,bn=tiF!==undefined?E(c.bn(o.st)):"";
 const num=(v,l,s,k)=>`<div class="snw-zn${k?" "+k:""}"><span>${l}</span><b data-notr>${v}</b><small>${s||""}</small></div>`;
 const rv=R.s==="ok"?f(ret):R.s==="wait"?"…":"—",rs=R.s==="ok"?`${pl}${o.z?"<span>، لكل المقاسات</span>":""}`:R.s==="wait"?"جاري التحميل":R.s==="no"?"يحتاج صلاحية المبيعات بالريال":R.s==="err"?"تعذّر التحميل":"لم تصل من النظام بعد";
 const nums=`<div class="snw-zns">${num(o.wait?"…":f(tiF!==undefined?fSo:brSo),tiF!==undefined?"مبيعات الفرع":"المبيعات",o.wait?"جاري التحميل":pl,o.m==="sold"?"sel":"")}${num(rv,"المرتجعات",rs,"r")}${num(f(wh),"عندي في المستودع","",wh>0?"":"bad")}${tiF!==undefined?num(f(fOn),"عند الفرع",`باقي الفروع <span data-notr>${f(brOn-Math.max(0,fOn))}</span>`,(fOn>0?"":"bad")+(o.m==="on"?" sel":"")):num(f(brOn),"في الفروع",`<span data-notr>${f(BR.filter(ti=>sumT(ON,ti)>0).length)}</span> <span>فرعاً عنده رصيد</span>`,o.m==="on"?"sel":"")}</div>`;
 const op=(L,v,ph)=>`<option value="">${ph}</option>`+L.map(x=>`<option value="${E(x[0])}"${x[0]===v?" selected":""} data-notr>${E(x[1])}</option>`).join("");
 const at=o.at,chip=(v,l)=>`<button type="button" ${at.per(v)} class="${o.pk===v?"on":""}">${l}</button>`,mb=(v,l)=>`<button type="button" ${at.m(v)} class="${o.m===v?"on":""}">${l}</button>`;
 const flt=`<div class="snw-zf"><label><span>الفرع</span><select ${at.st} class="${o.st?"on":""}">${op(o.brs||[],o.st||"","كل الفروع")}</select></label><label><span>اللون</span><select ${at.cl} class="${o.cl?"on":""}">${op(cls.filter(Boolean).map(x=>[x,x]),o.cl||"","كل الألوان")}</select></label><label><span>المقاس</span><select ${at.z} class="${o.z?"on":""}">${op(zsA.filter(Boolean).map(x=>[x,x]),o.z||"","كل المقاسات")}</select></label>
  <span class="snw-zp">${chip("7","7 أيام")}${chip("30","30 يوماً")}${chip("90","90 يوماً")}${chip("y","من أول السنة")}${o.pk==="c"?`<button type="button" class="on" disabled>${pl}</button>`:""}</span><span class="snw-sp"></span><span class="snw-seg">${mb("on","الرصيد")}${mb("sold","المبيعات")}</span></div>`;
 const sold=o.m==="sold",val=(ki,ti)=>sold?cell(SO,ki,ti):Math.max(0,cell(ON,ki,ti)),hot=(ki,ti)=>!sold&&cell(ON,ki,ti)<=0&&cell(SO,ki,ti)>0;
 let tb="";
 if(sold&&o.wait)tb=`<div class="snw-emp">جاري تحميل المبيعات…</div>`;
 else if(!ks.length)tb=`<div class="snw-emp">لا ألوان ولا مقاسات بهذا الفلتر.</div>`;
 else if(tiF!==undefined){// فرع واحد: الألوان صفوف والمقاسات أعمدة، والرقم الصغير رصيد المستودع
  const CL=[...new Set(ks.map(ki=>D.k[ki][1]))],ZS=[...new Set(ks.map(ki=>D.k[ki][2]))].sort(zszs),K=new Map(ks.map(ki=>[D.k[ki][1]+"|"+D.k[ki][2],ki]));
  const colT=ZS.map(z=>CL.reduce((s,cl)=>{const ki=K.get(cl+"|"+z);return s+(ki===undefined?0:val(ki,tiF))},0));
  tb=`<div class="snw-mxw"><table class="snw-mx snw-zg"><thead><tr><th>${bn} · <span>${sold?"المبيعات":"الرصيد"}</span></th>${ZS.map(z=>`<th><bdi dir="ltr" data-notr>${E(zz(z))}</bdi></th>`).join("")}<th>الإجمالي</th></tr></thead><tbody>${CL.map(cl=>{let t=0;
   return `<tr><td class="b"><bdi dir="ltr" data-notr>${E(cl||"—")}</bdi></td>${ZS.map(z=>{const ki=K.get(cl+"|"+z);if(ki===undefined)return `<td class="x"></td>`;const v=val(ki,tiF),w=Math.max(0,cell(ON,ki,tiW));t+=v;
    return `<td class="${hot(ki,tiF)?"z":v?"":"e"}"><span data-notr>${v?f(v):"0"}</span>${sold?"":`<small class="w" data-notr title="في المستودع">${w?f(w):"·"}</small>`}</td>`}).join("")}<td><b data-notr>${f(t)}</b></td></tr>`}).join("")}
   <tr class="tt"><td class="b">الإجمالي</td>${colT.map(v=>`<td><b data-notr>${f(v)}</b></td>`).join("")}<td><b data-notr>${f(colT.reduce((a,b)=>a+b,0))}</b></td></tr></tbody></table></div>
   <div class="snw-lg">${sold?`<span>مبيعات الفرع في الفترة:</span> ${pl}`:`<span>الرقم الكبير عند الفرع، والصغير <b>في المستودع</b></span><span><i class="snw-k o"></i>أحمر: نفد عند الفرع وكان يبيعه</span>`}</div>`}
 else{// كل الفروع: المخازن صفوف والألوان والمقاسات أعمدة
  const grp=[];for(const ki of ks){const cl=D.k[ki][1],g=grp[grp.length-1];if(g&&g.cl===cl)g.n++;else grp.push({cl,n:1})}
  const rows=BR.map(ti=>({ti,t:ks.reduce((s,ki)=>s+val(ki,ti),0),o:ks.reduce((s,ki)=>s+(sold?0:Math.abs(cell(ON,ki,ti)))+Math.abs(cell(SO,ki,ti)),0)+(sold?rBy.get(cd3(D.st[ti]))||0:0)})).filter(r=>r.o).sort((a,b)=>b.t-a.t||(D.st[a.ti]<D.st[b.ti]?-1:1));
  const tr=(ti,lb,cls2)=>{let t=0;const tds=ks.map(ki=>{const v=val(ki,ti);t+=v;return `<td class="${hot(ki,ti)?"z":v?"":"e"}"><span data-notr>${v?f(v):"·"}</span></td>`}).join("");
   return `<tr class="${cls2||""}"><td class="b">${lb}</td>${tds}<td><b data-notr>${f(t)}</b></td>${sold&&R.s==="ok"?`<td data-notr>${ti===tiW?"":f(rBy.get(cd3(D.st[ti]))||0)}</td>`:""}</tr>`};
  tb=`<div class="snw-mxw"><table class="snw-mx snw-za"><thead><tr><th rowspan="2">${sold?"المبيعات":"الرصيد"}</th>${grp.map(g=>`<th colspan="${g.n}" class="cg"><bdi dir="ltr" data-notr>${E(g.cl||"—")}</bdi></th>`).join("")}<th rowspan="2">الإجمالي</th>${sold&&R.s==="ok"?`<th rowspan="2">مرتجع</th>`:""}</tr><tr>${ks.map(ki=>`<th><bdi dir="ltr" data-notr>${E(zz(D.k[ki][2]))}</bdi></th>`).join("")}</tr></thead><tbody>
   ${sold?"":tr(tiW,"🏭 المستودع","wh")}${rows.map(r=>tr(r.ti,`<button type="button" class="snw-zb" ${at.pick(D.st[r.ti])}>${E(c.bn(D.st[r.ti]))}</button>`)).join("")}</tbody></table></div>
   <div class="snw-lg"><span>اضغط اسم الفرع لترى ألوانه ومقاساته وحده</span>${sold?"":`<span><i class="snw-k o"></i>أحمر: نفد وكان يبيعه في الفترة</span>`}</div>`}
 if(c.lastx)c.lastx({name:"الكود-"+code+(o.st?"-"+cd3(o.st):""),head:["المخزن","اللون","المقاس","الرصيد","المبيعات ("+(PKL[o.pk]||(o.from+" → "+o.to))+")"],rows:()=>{const out=[];for(const ti of [tiW].concat(BR)){if(tiF!==undefined&&ti!==tiF&&ti!==tiW)continue;for(const ki of ks){const a=cell(ON,ki,ti),s=cell(SO,ki,ti);if(a||s)out.push([D.st[ti],D.k[ki][1],zz(D.k[ki][2]),a,s])}}return out}});
 const vn=c.vnOf?c.vnOf(D.k[all[0]][3]):"";
 return `<div class="snw-zc"><div class="snw-zh"><b data-notr dir="ltr">${E(code)}</b><span data-notr>${E(c.nmOf(code)||"")}</span>${vn?`<small data-notr>${E(vn)}</small>`:""}${tiF!==undefined?`<span class="snw-zt">🏬 ${bn}</span>`:""}</div>${nums}${flt}${tb}</div>`}

// ===== الصفحة =====
// c = {D, R (ndCalc أو null وقت التحميل), key, wait, E, fmt, nmOf, vnOf, bn, wh, can, sent, send, xls, lastx, toast, AL, alCan, alVal, alWhere, slp, stl, age, live, ago}

// ===== الجدول 4: استلامات الفروع (v484) =====
// المستلَم من ملف التحويلات الليلي (stk/xtrf، نفس NDT في stock.js): السطر المستلم st=4 بتاريخ استلامه rday والكمية rcvd من المرسل sent.
// «لم يُستلم بعد» من السندات المعلّقة الحية (c.slp، تتحدّث كل دقيقة) برقم السند.
const RCP={"7":"آخر 7 أيام","30":"آخر 30 يوماً","90":"آخر 90 يوماً"};
const dAdd=(d,n)=>{const t=new Date(String(d).slice(0,10)+"T12:00:00Z");t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const rcF=r=>{const F=S.F;return (!F.c||String(r.code||"").indexOf(F.c)===0)&&(!F.cl||String(r.color||"")===F.cl)&&(!F.z||String(r.size||"")===F.z)};
export function rcData(c){const R=c.rcv||[],P=c.slp&&c.slp.rows||[],td=c.td||new Date().toISOString().slice(0,10),from=dAdd(td,-(+S.rp-1)),stc=S.F.st?cd3(S.F.st):"",whc=cd3(c.wh);
 const key=[R.length,P.length,c.slp&&c.slp.at,td,S.rp,S.F.st,S.F.c,S.F.cl,S.F.z,c.wh].join("|");if(S.RC&&S.RC.key===key&&S.RC.R===R&&S.RC.P===P)return S.RC;
 const BR=new Set((c.R?c.R.B:[]).map(ti=>cd3(c.D.st[ti]))),isB=s=>{const k=cd3(s);return k!==whc&&BR.has(k)};
 const G=new Map(),Pd=new Map(),by=new Map(),codes=new Set();let pcs=0,wh=0,br=0,short=0,pp=0;
 for(const r of R){if(+r.st!==4||!(+r.rcvd>0))continue;const d=String(r.rday||"");if(!d||d<from||d>td)continue;if(!isB(r.to)||(stc&&cd3(r.to)!==stc)||!rcF(r))continue;
  const k=[d,r.from,r.to,r.code,r.color,r.size].join("|");let x=G.get(k);if(!x){x={d,fr:String(r.from||""),to:String(r.to||""),c:String(r.code||""),cl:String(r.color||""),z:String(r.size||""),q:0,s:0};G.set(k,x)}
  x.q+=+r.rcvd||0;x.s+=+r.sent||0}
 const L=[...G.values()];for(const x of L){pcs+=x.q;codes.add(x.c);if(cd3(x.fr)===whc)wh+=x.q;else br+=x.q;if(x.s>x.q)short++;by.set(x.to,(by.get(x.to)||0)+x.q)}
 L.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(a.to<b.to?-1:a.to>b.to?1:(a.c<b.c?-1:a.c>b.c?1:0)));
 for(const r of P){const q=+r.qty||0;if(!(q>0)||!isB(r.to)||(stc&&cd3(r.to)!==stc)||!rcF(r))continue;const k=[r.slip||r.day,r.from,r.to,r.code,r.color,r.size].join("|");let x=Pd.get(k);if(!x){x={d:String(r.day||""),no:String(r.slip||""),fr:String(r.from||""),to:String(r.to||""),c:String(r.code||""),cl:String(r.color||""),z:String(r.size||""),q:0};Pd.set(k,x)}x.q+=q;pp+=q}
 const PL=[...Pd.values()].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
 S.RC={key,R,P,from,to:td,L,PL,pcs,wh,br,short,pp,codes:codes.size,by};return S.RC}
const fromH=(c,s)=>cd3(s)===cd3(c.wh)?"🏭 المستودع":c.E(c.bn(s));
const codeTd=(c,x)=>{const E=c.E,nm=c.nmOf(x.c);return `<td><button type="button" class="snw-code" data-nw="pick" data-v="${E(x.c)}" data-notr>${E(x.c)}</button><span class="snw-mz" data-notr>${nm?E(nm)+"<br>":""}<bdi dir="ltr">${E(x.cl||"—")} · <b>${E(zz(x.z))}</b></bdi></span></td><td class="snw-ds snw-hm" data-notr>${E(nm||"—")}</td><td class="snw-hm"><bdi dir="ltr" data-notr>${E(x.cl||"—")} · <b>${E(zz(x.z))}</b></bdi></td>`};
function tRc(c){const E=c.E,f=c.fmt,one=!!S.F.st;
 const bo=(L,v,ph)=>`<option value="">${ph}</option>`+L.map(x=>`<option value="${E(x[0])}"${x[0]===v?" selected":""} data-notr>${E(x[1])}</option>`).join("");
 const per=["7","30","90"].map(k=>`<button type="button" data-nw="rp" data-v="${k}" class="${S.rp===k?"on":""}">${RCP[k]}</button>`).join("");
 const head=X=>`<div class="snw-th"><h3>📥 استلامات الفروع</h3><select data-nwf="st" class="snw-bsel${one?" on":""}" aria-label="الفرع">${bo(brOpt(c),S.F.st,"اختر الفرع (كل الفروع)")}</select>${X||""}<span class="snw-sp"></span><button type="button" class="bt s" data-sk="xls">⬇️ إكسل</button></div>`;
 if(!c.rcv&&!c.rcvErr)return head()+`<div class="snw-emp"><b>جاري تحميل تحويلات الفروع…</b></div>`;
 const A=rcData(c),seg=[["ok","ما استُلم"],["short","استُلم أقل من المرسل"],["pend","لم يُستلم بعد"]].map(x=>`<button type="button" data-nw="rs" data-v="${x[0]}" class="${S.rs===x[0]?"on":""}">${x[1]}${x[0]==="short"&&A.short?` <b data-notr>${f(A.short)}</b>`:x[0]==="pend"&&A.pp?` <b data-notr>${f(A.pp)}</b>`:""}</button>`).join("");
 let h=head(`<span class="snw-seg">${seg}</span>${S.rs==="pend"?"":`<span class="snw-seg">${per}</span>`}`);
 const who=one?`<b>${E(c.bn(S.F.st))}</b>`:"<b>كل الفروع</b>";
 if(c.rcvErr)h+=`<div class="snw-stl">تعذّر تحميل تحويلات الفروع الآن. تأكد من الإنترنت وأعد فتح الصفحة.</div>`;
 if(S.rs==="pend"){const V=A.PL.slice(0,S.lim);
  c.lastx({name:"لم-يستلم-بعد",head:["رقم السند","خرج في","من","إلى","الكود","الوصف","اللون","المقاس","الكمية","منذ (يوم)"],rows:()=>A.PL.map(x=>[x.no,x.d,x.fr,x.to,x.c,c.nmOf(x.c),x.cl,zz(x.z),x.q,c.age?c.age(x.d):""])});
  h+=`<div class="snw-sum">${who}: <b data-notr>${f(A.pp)}</b> <span>قطعة خرجت ولم تُستلم بعد</span>. <span>السندات تتحدّث كل دقيقة من النظام.</span></div>`;
  if(!V.length)return h+`<div class="snw-emp"><b>لا شيء معلّق 🎉</b>كل ما خرج إلى الفروع بهذا الفلتر استُلم.</div>`;
  return h+`<div class="snw-w"><table class="snw-t snw-rct"><thead><tr><th>السند</th><th>خرج في</th>${one?"":"<th>إلى</th>"}<th>من</th><th>الكود</th><th class="snw-hm">الوصف</th><th class="snw-hm">اللون · المقاس</th><th class="n">الكمية</th><th class="n">منذ</th></tr></thead><tbody>${V.map(x=>{const ag=c.age?c.age(x.d):0;
   return `<tr><td data-notr>${E(x.no||"—")}</td><td><bdi dir="ltr" data-notr>${E(x.d)}</bdi></td>${one?"":`<td><b>${E(c.bn(x.to))}</b></td>`}<td>${fromH(c,x.fr)}</td>${codeTd(c,x)}<td class="n"><b data-notr>${f(x.q)}</b></td><td class="n"><span class="${ag>c.stl?"snw-bad":ag>=3?"snw-hi2":""}" data-notr>${f(ag)}</span> <small>يوماً</small></td></tr>`}).join("")}</tbody></table></div>
  <div class="snw-act"><span class="snw-mut">${A.PL.length>V.length?`أول <span data-notr>${f(V.length)}</span> من <span data-notr>${f(A.PL.length)}</span> · <button type="button" class="snw-lnk" data-nw="more">اعرض المزيد</button>`:`<span data-notr>${f(A.PL.length)}</span> سطراً`}</span></div>`}
 const R=S.rs==="short"?A.L.filter(x=>x.s>x.q):A.L,V=R.slice(0,S.lim);
 c.lastx({name:"استلامات-الفروع",head:["تاريخ الاستلام","الفرع","من","الكود","الوصف","اللون","المقاس","استلم","أُرسل"],rows:()=>R.map(x=>[x.d,x.to,x.fr,x.c,c.nmOf(x.c),x.cl,zz(x.z),x.q,x.s])});
 h+=`<div class="snw-sum">${who} <span>استلم في</span> <span>${RCP[S.rp]}</span>: <b data-notr>${f(A.pcs)}</b> <span>قطعة</span> · <span data-notr>${f(A.codes)}</span> <span>كوداً</span> — <span>من المستودع</span> <b data-notr>${f(A.wh)}</b>، <span>ومن فروع أخرى</span> <b data-notr>${f(A.br)}</b>.${A.short?` <button type="button" class="snw-lnk" data-nw="rs" data-v="short">⚠ <span data-notr>${f(A.short)}</span> <span>سطراً استُلم أقل من المرسل</span></button>`:""} <small class="snw-mut">من ملف النظام الليلي: استلام اليوم يظهر غداً.</small></div>`;
 if(!one&&A.by.size){const T=[...A.by].sort((a,b)=>b[1]-a[1]).slice(0,14);h+=`<div class="snw-rcb"><span class="snw-mut">حسب الفرع:</span>${T.map(e=>`<button type="button" data-nw="zst" data-v="${E(e[0])}"><span>${E(c.bn(e[0]))}</span> <b data-notr>${f(e[1])}</b></button>`).join("")}</div>`}
 if(!c.rcv||!c.rcv.length)return h+`<div class="snw-emp"><b>لم تصل بيانات التحويلات من النظام بعد</b>تصل كل ليلة مع مبيعات الأيام.</div>`;
 if(!V.length)return h+`<div class="snw-emp"><b>${S.rs==="short"?"لا شيء استُلم أقل من المرسل 🎉":"لا استلامات بهذا الفلتر في هذه الفترة"}</b>غيّر الفترة أو الفلتر.</div>`;
 h+=`<div class="snw-w"><table class="snw-t snw-rct"><thead><tr><th>تاريخ الاستلام</th>${one?"":"<th>الفرع</th>"}<th>من</th><th>الكود</th><th class="snw-hm">الوصف</th><th class="snw-hm">اللون · المقاس</th><th class="n">استلم</th></tr></thead><tbody>${V.map(x=>`<tr><td><bdi dir="ltr" data-notr>${E(x.d)}</bdi></td>${one?"":`<td><b>${E(c.bn(x.to))}</b></td>`}<td>${fromH(c,x.fr)}</td>${codeTd(c,x)}<td class="n"><b data-notr>${f(x.q)}</b>${x.s>x.q?`<small class="snw-hi2 snw-rcs"><span>من</span> <span data-notr>${f(x.s)}</span> <span>أُرسلت</span></small>`:""}</td></tr>`).join("")}</tbody></table></div>
 <div class="snw-act"><span class="snw-mut">${R.length>V.length?`أول <span data-notr>${f(V.length)}</span> من <span data-notr>${f(R.length)}</span> · <button type="button" class="snw-lnk" data-nw="more">اعرض المزيد</button>`:`<span data-notr>${f(R.length)}</span> سطراً`}</span></div>`;
 return h}

export function nowView(c){S.C=c;
 const top=hero(c);
 if(!c.R)return `<div class="snw">${top}<div class="stk-busy">${c.E(c.wait||"جاري الحساب…")}</div></div>`;
 const M=model(c);
 const tb=S.tab==="ds"?tDs(c,M):S.tab==="bs"?tBs(c,M):S.tab==="rc"?tRc(c):tSh(c,M);
 return `<div class="snw">${top}${filters(c)}${cards(c,M)}<section class="snw-tb">${tb}</section></div>`}

// الإرسال: طلب من المستودع لكل فرع، وأمر تحويل لكل فرعين (الشراء لا يُنشئ شيئاً: يظهر في «الشراء المقترح» والإكسل)
function groups(c,L){const G=new Map();for(const x of L)for(const a of x.fx){if(a.t==="buy"||!c.can[a.t]||!(a.q>0))continue;const fr=a.t==="tr"?c.D.st[a.ti]:"",k=a.t+"|"+fr+"|"+x.st;let g=G.get(k);if(!g){g={t:a.t,fr,to:x.st,L:[]};G.set(k,g)}g.L.push({ki:x.ki,q:a.q})}
 const o={wh:0,tr:1};return [...G.values()].sort((a,b)=>o[a.t]-o[b.t])}
function sendL(c,L,paint){const P=groups(c,L);if(!P.length){if(c.toast)c.toast("لا شيء يُرسل: الحل شراء فقط أو أُرسل من قبل");return}
 c.send(P).then(done=>{if(done&&done.length){S.sel={};paint()}})}

export function nowClick(e,paint){const t=e.target.closest&&e.target.closest("[data-nw]");if(!t)return false;const a=t.dataset.nw,v=t.dataset.v,c=S.C;if(!c)return false;
 if(a==="exp"&&e.target.closest("button,a,input"))return false;
 if(a==="tab"){if(e.target.closest("input,[data-nw=srch],[data-nw=pick]"))return false;if(S.tab!==v){S.tab=v;S.sf="";S.lim=100;S.dl=60}}
 else if(a==="sf"){S.sf=v||"";S.lim=100;S.dl=60}
 else if(a==="clr"){S.F={st:"",c:"",cl:"",z:""};S.lim=100;S.dl=60}
 else if(a==="pick"){if(S.srch!==v){S.F.cl="";S.F.z=""}S.srch=v;S.tab="bs";paint();setTimeout(()=>{const el=document.querySelector(".snw-tb");if(el&&el.scrollIntoView)el.scrollIntoView({behavior:"smooth",block:"start"})},30);return true}
 else if(a==="srch"){const el=document.getElementById("snw-q");S.srch=el?String(el.value||"").trim():"";S.tab="bs"}
 else if(a==="zper")S.zp=v==="7"||v==="90"||v==="y"?v:"30";// 🔎 (v476) كارت الكود
 else if(a==="zm")S.zm=v==="sold"?"sold":"on";
 else if(a==="rp"){S.rp=v==="7"||v==="90"?v:"30";S.lim=100}// 📥 (v484) استلامات الفروع
 else if(a==="rs"){S.rs=v==="short"||v==="pend"?v:"ok";S.tab="rc";S.lim=100}
 else if(a==="zst"){S.F.st=v||"";S.lim=100}
 else if(a==="bsr"){const el=document.getElementById("snw-bq");S.srch=el?String(el.value||"").trim():"";S.F.cl="";S.F.z="";S.tab="bs";S.lim=100}
 else if(a==="bsx"){S.srch="";S.F.c="";S.F.cl="";S.F.z="";S.lim=100}
 else if(a==="alr"){S.F={st:t.dataset.b||"",c:t.dataset.c||"",cl:"",z:""};S.tab="sh";S.sf=""}
 else if(a==="trb"){S.F.st=v;S.tab="sh";S.sf=""}
 else if(a==="more")S.lim+=200;
 else if(a==="dmore")S.dl+=100;
 else if(a==="exp"){if(S.ex[v])delete S.ex[v];else S.ex[v]=1}
 else if(a==="sx"){if(S.sel[v])delete S.sel[v];else S.sel[v]=1}
 else if(a==="sa"){const M=model(c),V=M.L.filter(x=>isNeed(x)&&okF(x));let R=V;if(S.sf)R=R.filter(sfOk);R.sort((p,q)=>RANK[p.s]-RANK[q.s]||q.d-p.d);const vs=R.slice(0,S.lim).filter(x=>selOk(x,c)),all=vs.length&&vs.every(x=>S.sel[rk(x)]);vs.forEach(x=>{if(all)delete S.sel[rk(x)];else S.sel[rk(x)]=1})}
 else if(a==="sclr")S.sel={};
 else if(a==="send"){const M=model(c),L=M.L.filter(x=>S.sel[rk(x)]&&selOk(x,c));sendL(c,L,paint);return true}
 else if(a==="okc"){const M=model(c),L=(M.byCode.get(v)||[]).filter(x=>isNeed(x)&&selOk(x,c));sendL(c,L,paint);return true}
 else return false;
 paint(a==="sx"||a==="sa"?false:undefined);return true}
export function nowInput(e,later){const t=e.target;if(!t||!t.dataset)return false;
 const k=t.dataset.nwf;if(k){const v=String(t.value||"").trim();if(S.F[k]===v)return true;S.F[k]=v;if(k==="c"){S.F.cl="";S.F.z=""}if(k==="cl")S.F.z="";S.lim=100;S.dl=60;if(t.tagName==="INPUT")later();else later(0);return true}
 return false}
export function nowKey(e,paint){const t=e.target;if(e.key==="Enter"&&t&&t.id==="snw-bq"){S.srch=String(t.value||"").trim();S.tab="bs";S.lim=100;paint();return true}
 if(e.key==="Enter"&&t&&t.id==="snw-q"){S.srch=String(t.value||"").trim();S.tab="bs";paint();return true}
 if((e.key==="Enter"||e.key===" ")&&t&&t.classList&&t.classList.contains("snw-c")&&t.dataset.nw==="tab"){S.tab=t.dataset.v;paint();return true}return false}

const CSS=`.snw{display:grid;gap:12px;margin-top:6px}.snw>*{min-width:0}
.snw-sp{flex:1}
.snw-hero{position:relative;overflow:hidden;border-radius:24px;padding:18px 20px;color:#f2e5ee;background:radial-gradient(120% 140% at 85% 0%,#8a5a83 0%,#5f3a59 30%,#3d2b40 62%,#261c28 100%);box-shadow:0 14px 34px rgba(42,29,44,.25)}
.snw-hd{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.snw-kick{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(246,199,112,.5);color:#f6c770;border-radius:999px;padding:2px 12px;font-weight:800;font-size:12.5px}
.snw-kick i{width:8px;height:8px;border-radius:50%;background:#a4b46e;animation:snwp 1.6s infinite}
@keyframes snwp{0%{box-shadow:0 0 0 0 rgba(164,180,110,.7)}70%{box-shadow:0 0 0 9px rgba(164,180,110,0)}100%{box-shadow:0 0 0 0 rgba(164,180,110,0)}}
.snw-hd h2{margin:0;font-size:26px;font-weight:900;color:#fff1d6}
.snw-upd{font-size:12.5px;color:#cfb1c8}
.snw-body{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:14px;margin-top:14px}.snw-body.one{grid-template-columns:minmax(0,1fr)}
.snw-al,.snw-trn{background:rgba(255,250,243,.06);border:1px solid rgba(255,250,243,.12);border-radius:18px;padding:12px;min-width:0}
.snw-ph{display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap}
.snw-ph b{display:block;color:#fffaf3;font-size:15px}.snw-ph small{color:#cfb1c8;font-size:12px}
.snw-ti{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:19px;flex:none;background:rgba(255,250,243,.1)}
.snw-cnt{white-space:nowrap;background:rgba(255,250,243,.1);color:#fff1d6;border-radius:999px;padding:3px 12px;font-weight:800}.snw-cnt.on{background:rgba(196,54,43,.32)}
.snw-cnt b{font-size:19px;color:#fffaf3}
.snw-add{border:1px solid rgba(246,199,112,.5);background:transparent;color:#f6c770;border-radius:12px;padding:5px 12px;font:inherit;font-weight:800;cursor:pointer}
.snw-rules{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.snw-r{display:block;text-align:right;font:inherit;color:inherit;cursor:pointer;background:rgba(255,250,243,.06);border:1px solid rgba(255,250,243,.1);border-radius:14px;padding:9px 11px;min-width:0;transition:background .15s}
.snw-r:hover{background:rgba(255,250,243,.12)}
.snw-r.on{background:rgba(196,54,43,.22);border-color:rgba(236,128,112,.6);animation:snwr 2s infinite}
@keyframes snwr{50%{box-shadow:0 0 0 4px rgba(236,128,112,.18)}}
.snw-rh{display:flex;justify-content:space-between;gap:6px;align-items:center}.snw-rh b{color:#fffaf3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.snw-rs{font-size:11.5px;font-weight:800;color:#a4b46e;white-space:nowrap}.snw-r.on .snw-rs{color:#ec8070}
.snw-rv{display:block;color:#fffaf3;line-height:1.25}.snw-rv b{font-size:26px;font-weight:900}.snw-rv small{font-size:12px;color:#cfb1c8;font-weight:700}
.snw-tv b{font-size:34px}
.snw-rb{display:block;height:6px;border-radius:999px;background:rgba(255,250,243,.12);overflow:hidden;margin:4px 0 6px}.snw-rb i{display:block;height:100%;background:#a4b46e;border-radius:999px}.snw-r.on .snw-rb i{background:#ec8070}
.snw-rd{display:block;font-size:11.5px;color:#e3c8dd;line-height:1.5}
.snw-alm{font-size:13px;color:#e3c8dd;background:rgba(255,250,243,.05);border-radius:12px;padding:10px}
.snw-tl{display:grid;gap:5px;margin-top:6px}
.snw-tl button{display:grid;grid-template-columns:96px minmax(0,1fr) 46px;gap:8px;align-items:center;font:inherit;font-size:12.5px;color:#f2e5ee;background:none;border:0;padding:2px 0;cursor:pointer;text-align:right}
.snw-tl span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.snw-tl i{height:8px;border-radius:999px;background:rgba(255,250,243,.1);overflow:hidden;display:block}
.snw-tl em{display:block;height:100%;background:#9cc7f0;border-radius:999px}.snw-tl b{color:#fffaf3;text-align:left}
.snw-stl{display:block;width:100%;text-align:right;margin-top:10px;background:rgba(246,199,112,.14);color:#f6c770;border:0;border-radius:12px;padding:6px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.snw-flt{display:flex;gap:8px;flex-wrap:wrap;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:8px 10px}
.snw-flt b{font-size:13px;color:var(--mut)}
.snw-flt select,.snw-flt input{border:1px solid var(--line);background:var(--soft,#f6eee3);border-radius:10px;padding:5px 9px;min-width:0;font:inherit;color:inherit}
.snw-flt input{width:140px}.snw-flt .on{border-color:#b48aab;background:color-mix(in srgb,#8a5a83 12%,transparent)}
.snw-clr{border:0;background:none;color:var(--acc,#8a5a83);font:inherit;font-weight:800;text-decoration:underline;cursor:pointer}
.snw-hint{font-size:12.5px;color:var(--mut)}
.snw-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.snw-c{display:flex;flex-direction:column;gap:8px;text-align:right;font:inherit;color:inherit;cursor:pointer;background:var(--card);border:2px solid var(--line);border-radius:18px;padding:12px 14px;min-width:0;transition:border-color .15s,box-shadow .15s,transform .15s}
.snw-c:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(42,29,44,.1)}
.snw-c.sel{border-color:#8a5a83;box-shadow:0 8px 22px rgba(95,58,89,.18)}
.snw-ch{display:flex;align-items:center;gap:10px}.snw-ch b{font-size:15.5px}
.snw-ic{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:19px;background:color-mix(in srgb,#8a5a83 14%,transparent)}
.snw-go{font-size:12px;color:var(--acc,#8a5a83);font-weight:800;white-space:nowrap}.snw-c.sel .snw-go{visibility:hidden}
.snw-big b{font-size:28px;font-weight:900;line-height:1.1}.snw-big small{font-size:13px;color:var(--mut);font-weight:700}
.snw-bar{display:flex;height:9px;border-radius:999px;overflow:hidden;background:var(--line)}.snw-bar i{display:block;height:100%}
.snw-bar .w,.snw-k.w{background:#8a5a83}.snw-bar .t,.snw-k.t{background:#3d7cc9}.snw-bar .b,.snw-k.b{background:#d99a1c}
.snw-lg{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--mut)}.snw-lg>span{display:inline-flex;align-items:center;gap:5px}
.snw-k{width:10px;height:10px;border-radius:3px;display:inline-block}
.snw-k.o{background:#c4362b}.snw-k.l{background:#f6c770}.snw-k.g{background:#a4b46e}.snw-k.v{background:#8a5a83}.snw-k.n{background:var(--line)}
.snw-ln{display:grid;gap:2px;font-size:13px}
.snw-cs{display:flex;gap:6px}
.snw-cs input{flex:1;min-width:0;border:1px solid var(--line);background:var(--soft,#f6eee3);border-radius:12px;padding:7px 11px;font:inherit;font-size:15px;color:inherit}
.snw-cs button{border:0;border-radius:12px;background:#5f3a59;color:#fffaf3;font:inherit;font-weight:800;padding:7px 13px;cursor:pointer;white-space:nowrap}
.snw-qk{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:12.5px;color:var(--mut)}
.snw-qk button{border:1px solid var(--line);background:var(--soft,#f6eee3);border-radius:999px;padding:0 10px;font:inherit;font-size:12.5px;color:inherit;cursor:pointer}
.snw-tb{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden}
.snw-th{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid var(--line)}.snw-th h3{margin:0;font-size:16px}
.snw-seg{display:inline-flex;flex-wrap:wrap;background:var(--soft,#f6eee3);border-radius:12px;padding:3px;gap:2px}
.snw-seg button{border:0;background:transparent;border-radius:9px;padding:3px 11px;font:inherit;font-weight:700;font-size:13px;color:inherit;cursor:pointer}
.snw-seg button.on{background:var(--card);box-shadow:0 1px 4px rgba(42,29,44,.12);color:var(--acc,#8a5a83)}
.snw-sum{padding:7px 14px;background:var(--soft,#f6eee3);font-size:12.5px;color:var(--mut);border-bottom:1px solid var(--line)}.snw-sum b{color:var(--txt,inherit)}
.snw-w{overflow:auto;max-height:640px}
.snw-t{width:100%;border-collapse:separate;border-spacing:0;font-size:13px}
.snw-t th{position:sticky;top:0;background:var(--card);z-index:1;text-align:right;font-size:12px;color:var(--mut);font-weight:800;padding:7px 9px;border-bottom:2px solid var(--line);white-space:nowrap}
.snw-t td{padding:7px 9px;border-bottom:1px solid var(--line);vertical-align:middle}
.snw-t tr:hover td{background:color-mix(in srgb,#8a5a83 5%,transparent)}
.snw-t .n{text-align:center;font-variant-numeric:tabular-nums}
.snw-code{font:inherit;font-weight:900;color:var(--acc,#8a5a83);border:0;background:none;padding:0;cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}
.snw-nm{display:block;font-size:11.5px;color:var(--mut);max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.snw-ck{width:18px;height:18px;accent-color:#5f3a59;cursor:pointer}
.snw-inc{display:block;color:var(--mut);font-size:11px}
.snw-bad{color:#c4362b;font-weight:800;font-style:normal}
.snw-mut{color:var(--mut);font-size:12.5px}
.snw-pl{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:1px 9px;font-weight:800;font-size:12px;white-space:nowrap;margin:1px 0}
.snw-pl.bad{background:#fdecea;color:#c4362b}.snw-pl.hi{background:#fff1d6;color:#b8720f}
.snw-pl.wh{background:color-mix(in srgb,#8a5a83 14%,transparent);color:#5f3a59}.snw-pl.tr{background:#e3f0fb;color:#3d7cc9}.snw-pl.buy{background:#fff1d6;color:#b8720f}
.snw-sent{font-size:12px;font-weight:800;color:#6f7d45;white-space:nowrap}
.snw-act{display:flex;gap:8px;align-items:center;padding:9px 14px;border-top:1px solid var(--line);background:var(--soft,#f6eee3);flex-wrap:wrap}
.snw-lnk{border:0;background:none;color:var(--acc,#8a5a83);font:inherit;font-weight:800;cursor:pointer;text-decoration:underline;padding:0}
.snw-emp{padding:34px 14px;text-align:center;color:var(--mut)}.snw-emp b{display:block;font-size:16px;color:var(--txt,inherit);margin-bottom:4px}
.snw-strip{display:grid;gap:2px;min-width:260px}
.snw-strip i{height:18px;border-radius:4px;display:block;background:var(--line)}
.snw-strip i.o{background:#c4362b}.snw-strip i.l{background:#f6c770}.snw-strip i.g{background:#a4b46e}.snw-strip i.v{background:#8a5a83}.snw-strip i.f{outline:2px solid #2a1d2c;outline-offset:1px}
.snw-dr{cursor:pointer}.snw-dr.op td{background:color-mix(in srgb,#8a5a83 7%,transparent)}
.snw-say{font-size:12.5px}.snw-say u{text-decoration:none;color:var(--acc,#8a5a83);font-weight:800}
.snw-tr{display:inline-flex;align-items:center;gap:5px;background:#e3f0fb;color:#3d7cc9;border-radius:10px;padding:2px 9px;font-weight:800;font-size:12px;white-space:nowrap;margin:1px 0}
.snw-ok{width:30px;height:30px;border-radius:9px;border:0;background:#5f3a59;color:#fffaf3;font-weight:900;cursor:pointer}
.snw-ex td{background:var(--soft,#f6eee3)!important}
.snw-mxw{overflow:auto;max-width:100%}
.snw-mx{border-collapse:collapse;font-size:12px;margin:4px 0}
.snw-mx th,.snw-mx td{border:1px solid var(--line);padding:3px 7px;text-align:center;min-width:42px}
.snw-mx th{background:var(--card);color:var(--mut);font-weight:800}
.snw-mx td.b{text-align:right;font-weight:800;white-space:nowrap;background:var(--card)}
.snw-mx td.z{background:#fdecea;color:#c4362b;font-weight:800}
.snw-mx td.s{background:color-mix(in srgb,#8a5a83 12%,transparent);color:#5f3a59;font-weight:800}
.snw-mx td.e{color:var(--mut)}.snw-mx td small{display:block;font-size:10.5px}
.snw-mx tr.wh td{background:color-mix(in srgb,#8a5a83 14%,transparent);font-weight:900}
.snw-bsc{padding:10px 14px;border-bottom:1px solid var(--line)}.snw-bsh{margin-bottom:6px}.snw-bsh>b{color:var(--acc,#8a5a83);font-size:15px}
[data-theme=dark] .snw-pl.bad,[data-theme=dark] .snw-mx td.z{background:#40191a;color:#f1a5a0}[data-theme=dark] .snw-pl.hi,[data-theme=dark] .snw-pl.buy{background:#3a2a08;color:#f6c770}[data-theme=dark] .snw-pl.tr,[data-theme=dark] .snw-tr{background:#14304d;color:#9cc7f0}
/* 🔎 (v476) النواقص بعمود المستودع والوصف + كارت الكود الموجز (ذيب ومخزون الفروع) */
.snw-ds{font-size:12.5px;color:var(--mut);min-width:140px;max-width:260px;line-height:1.35}.snw-mz{display:none}
.snw-ok2{color:#3f4a22;background:#e9ecd9;border-radius:8px;padding:1px 8px}.snw-hi2{color:#b8720f;background:#fff1d6;border-radius:8px;padding:1px 8px}
.snw-bsel{font:inherit;font-size:13.5px;font-weight:800;border:1.5px solid #8a5a83;border-radius:10px;padding:4px 10px;background:var(--card);color:var(--txt,inherit);max-width:260px}
.snw-bsr{display:inline-flex;gap:6px;flex-wrap:wrap;align-items:center}.snw-bsr select,.snw-bsr input{font:inherit;font-size:13px;border:1px solid var(--line);border-radius:10px;padding:4px 10px;background:var(--card);color:var(--txt,inherit)}.snw-bsr input{width:140px}.snw-bsr .on{border-color:#8a5a83;font-weight:800}
.snw-zc{display:grid;gap:10px;padding:12px 14px;min-width:0}
.snw-zh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.snw-zh>b{font-size:22px;font-weight:900;letter-spacing:.5px}.snw-zh>span{font-size:14px;font-weight:700}.snw-zh small{color:var(--mut)}
.snw-zh .snw-zt{background:color-mix(in srgb,#8a5a83 14%,transparent);color:#5f3a59;border-radius:999px;padding:1px 10px;font-size:13px}
.snw-zns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.snw-zn{border:1px solid var(--line);border-radius:14px;padding:9px 12px;background:var(--card);display:flex;flex-direction:column;gap:1px;min-width:0}
.snw-zn span{font-size:12px;color:var(--mut);font-weight:700}.snw-zn b{font-size:24px;font-weight:900;font-variant-numeric:tabular-nums;line-height:1.2}.snw-zn small{font-size:11.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.snw-zn.sel{border-color:#8a5a83;box-shadow:inset 0 0 0 1px #8a5a83}.snw-zn.bad b{color:#c4362b}.snw-zn.r b{color:#b8720f}
.snw-zf{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;padding:8px 10px;border-radius:14px;background:var(--soft,#f6eee3)}
.snw-zf label{display:flex;flex-direction:column;gap:2px;font-size:11.5px;color:var(--mut);font-weight:700}
.snw-zf select{font:inherit;font-size:13px;border:1px solid var(--line);border-radius:10px;padding:4px 8px;background:var(--card);color:var(--txt,inherit);min-width:120px;max-width:220px}.snw-zf select.on{border-color:#8a5a83;font-weight:800}
.snw-zp{display:inline-flex;gap:4px;flex-wrap:wrap}.snw-zp button{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:3px 11px;font:inherit;font-size:12.5px;font-weight:700;color:inherit;cursor:pointer}.snw-zp button.on{background:#5f3a59;border-color:#5f3a59;color:#fffaf3}
.snw-zg td{min-width:48px}.snw-zg td span{font-size:14px;font-weight:800}.snw-zg td small.w{color:#5f3a59;font-weight:700}.snw-zg td.x{background:color-mix(in srgb,#74687a 10%,transparent)}
.snw-mx tr.tt td{background:var(--soft,#f6eee3);font-weight:900}
.snw-za th.cg{color:#5f3a59;background:color-mix(in srgb,#8a5a83 8%,transparent)}
.snw-zb{border:0;background:none;padding:0;font:inherit;font-weight:800;color:inherit;cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}
.snw-zq{border:1px solid var(--line);border-radius:20px;background:var(--card);margin-top:8px}.snw-zx{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:0 14px 12px}
[data-theme=dark] .snw-ok2{background:color-mix(in srgb,#6f7d45 30%,transparent);color:#b9c68a}[data-theme=dark] .snw-hi2{background:#3a2a08;color:#f6c770}[data-theme=dark] .snw-zh .snw-zt,[data-theme=dark] .snw-zg td small.w,[data-theme=dark] .snw-za th.cg{color:#cfb1c8}[data-theme=dark] .snw-zn.r b{color:#f6c770}
@media (max-width:600px){.snw-zns{grid-template-columns:repeat(2,minmax(0,1fr))}.snw-zn b{font-size:20px}.snw-zf select{min-width:0;max-width:150px}.snw-zh>b{font-size:19px}.snw-zc{padding:10px}.snw-ds{min-width:110px}.snw-bsr input{width:110px}.snw-t .snw-hm{display:none}.snw-mz{display:block;font-size:11.5px;color:var(--mut);line-height:1.35;margin-top:2px}}
/* 📥 (v484) استلامات الفروع: كارت رابع */
.snw-cards{grid-template-columns:repeat(4,minmax(0,1fr))}
.snw-rcb{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:0 2px 8px}
.snw-rcb button{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:3px 10px;font:inherit;font-size:12.5px;color:inherit;cursor:pointer}
.snw-rcb button:hover{border-color:#8a5a83;color:#8a5a83}.snw-rcb b{color:#8a5a83}
.snw-rcs{display:block;font-size:11.5px;font-weight:700;padding:1px 6px;border-radius:8px;margin-top:2px}
.snw-rct td:first-child{white-space:nowrap}
@media (max-width:1300px){.snw-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:1050px){.snw-body{grid-template-columns:minmax(0,1fr)}.snw-rules{grid-template-columns:repeat(2,minmax(0,1fr))}.snw-cards{grid-template-columns:minmax(0,1fr)}}
@media (max-width:600px){.snw-hero{padding:14px;border-radius:20px}.snw-hd h2{font-size:21px}.snw-rv b{font-size:22px}.snw-tv b{font-size:28px}.snw-al,.snw-trn{padding:10px}.snw-flt input{width:110px}.snw-big b{font-size:24px}.snw-t{font-size:12.5px}.snw-t td,.snw-t th{padding:6px}.snw-nm{max-width:130px}}`;
if(typeof document!=="undefined"&&!document.getElementById("snw-css")){const st=document.createElement("style");st.id="snw-css";st.textContent=CSS;document.head.appendChild(st)}
if(typeof window!=="undefined")window.__tzNow={nowView,nowClick,nowInput,nowKey,nowReset,nowCode,nowTab,zcView};
