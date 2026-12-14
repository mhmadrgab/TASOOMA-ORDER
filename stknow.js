// 📦 (v472، 14 ديسمبر 2026، طلب محمد: «عايز ابني مديول تحليل المخزون من جديد… جدول بسيط وفوق داش بورد كبيرة»، معاينة v472)
// «المخزون الآن»: لوحة مباشرة (التنبيهات العاجلة بعدّاد لكل تنبيه + في الطريق) ← 3 كروت (نواقص الفروع · التوزيع والتحويلات · مخزون الفروع) ← جدول واحد يتبع الكارت المختار.
// الحساب كله من ndCalc في stkcore.js (نفس قواعد «نواقص الفروع» v460)، وهذا الملف العرض فقط. الإرسال عبر c.send في stock.js (نفس X.dispatch/X.transfer).
// الكلاسات تبدأ بـ snw- والأزرار data-nw (data-sk للتنقّل فقط: يلتقطه مستمع stock.js).
const S={tab:"sh",F:{st:"",c:"",cl:"",z:""},sf:"",sel:{},ex:{},srch:"",lim:100,dl:60,key:"",C:null,M:null};
const RANK={out:0,low:1,gap:2};
const rk=x=>x.c+"|"+x.cl+"|"+x.z+"|"+x.st;
const zz=z=>z===""||z==null?"—":z;
const frN=(n,f)=>n===1?"فرع واحد":n===2?"فرعين":n<=10?f(n)+" فروع":f(n)+" فرعاً";
export function nowReset(){S.F={st:"",c:"",cl:"",z:""};S.sf="";S.sel={};S.ex={};S.lim=100;S.dl=60}
// كود جاي من ذيب أو رابط قديم (بطاقة الصنف / رصيد كود): يفتح «مخزون الفروع» عليه
export function nowCode(code,tab){if(!code)return;S.srch=String(code);S.F.c="";S.F.cl="";S.F.z="";S.tab=tab||"bs"}
export function nowTab(t){if(t==="sh"||t==="ds"||t==="bs"){S.tab=t;S.sf=""}}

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
function cards(c,M){const E=c.E,f=c.fmt,t=stat(c,M),q=t.q,tt=t.pcs||1,sel=k=>S.tab===k?" sel":"";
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
  <span class="snw-lg">المستودع وكل الفروع بكل لون ومقاس في جدول واحد</span></div></div>`}

// ===== الجدول 1: نواقص الفروع =====
const canDo=(x,c)=>!!(c.can&&x.fx.some(f=>f.t!=="buy"&&c.can[f.t]));
const selOk=(x,c)=>canDo(x,c)&&!c.sent(x);
function fxH(x,c){const E=c.E,f=c.fmt;if(!x.fx.length)return `<span class="snw-mut">${x.s==="gap"?"لا يوجد في المستودع ولا فرع (التشكيلة بلا شراء)":"غير متوفر في أي مكان"}</span>`;
 return x.fx.map(a=>`<span class="snw-pl ${a.t}">${a.t==="wh"?`🏭 <b data-notr>${f(a.q)}</b> من المستودع`:a.t==="tr"?`🔄 <b data-notr>${f(a.q)}</b> من ${E(c.bn(c.D.st[a.ti]))}`:`🛒 شراء <b data-notr>${f(a.q)}</b>`}</span>`).join(" ")}
function tSh(c,M){const E=c.E,f=c.fmt;
 let R=M.L.filter(x=>isNeed(x)&&okF(x));if(S.sf)R=R.filter(x=>S.sf==="out"?x.s==="out":S.sf==="whc"?x.fx.some(a=>a.t==="wh"):x.res===S.sf);
 R.sort((a,b)=>RANK[a.s]-RANK[b.s]||b.d-a.d);
 c.lastx({name:"نواقص-الفروع",head:["الفرع","الكود","الوصف","اللون","المقاس","الحالة","عنده","في الطريق","بيع يومي","المطلوب","المستودع","الحل"],rows:()=>R.map(x=>[x.st,x.c,c.nmOf(x.c),x.cl,zz(x.z),x.s==="out"?"نفد ويُباع":x.s==="low"?"أقل من حاجته":"مقاس ناقص",x.on,x.inc,Math.round(x.d*100)/100,x.need,x.wh,x.fx.map(a=>a.t==="wh"?a.q+" من المستودع":a.t==="tr"?a.q+" من "+c.D.st[a.ti]:"شراء "+a.q).join(" + ")])});
 const seg=[["","الكل"],["out","نفد"],["whc","المستودع يغطيه"],["tr","تحويل"],["buy","شراء"]].map(x=>`<button type="button" data-nw="sf" data-v="${x[0]}" class="${S.sf===x[0]?"on":""}">${x[1]}</button>`).join("");
 let h=`<div class="snw-th"><h3>🧺 نواقص الفروع</h3><span class="snw-seg">${seg}</span><span class="snw-sp"></span><button type="button" class="bt s" data-sk="xls">⬇️ إكسل</button></div>
 <div class="snw-sum">المطلوب لكل فرع = بيعه اليومي × أيام وصول التحويل إليه + <span data-notr>${f(c.R.safe)}</span> أيام أمان. الحل بالترتيب: <b>المستودع</b> ← <b>فرع عنده زيادة</b> ← <b>شراء</b>.</div>`;
 if(!R.length)return h+`<div class="snw-emp"><b>لا نواقص بهذا الفلتر 🎉</b>غيّر الفلتر أو امسحه.</div>`;
 const V=R.slice(0,S.lim),nSel=Object.keys(S.sel).length,allOn=V.filter(x=>selOk(x,c)).every(x=>S.sel[rk(x)])&&V.some(x=>selOk(x,c));
 h+=`<div class="snw-w"><table class="snw-t"><thead><tr><th>${c.can?`<input type="checkbox" class="snw-ck" data-nw="sa"${allOn?" checked":""} aria-label="تحديد الظاهر">`:""}</th><th>الفرع</th><th>الكود</th><th>اللون · المقاس</th><th class="n">عنده</th><th class="n">يبيع يومياً</th><th class="n">المطلوب</th><th>الحل</th><th>الحالة</th></tr></thead><tbody>${V.map(x=>{const k=rk(x),sn=c.sent(x);
  return `<tr><td>${sn?`<span class="snw-sent" title="${E(sn.no||"")}">✓ أُرسل</span>`:selOk(x,c)?`<input type="checkbox" class="snw-ck" data-nw="sx" data-v="${E(k)}"${S.sel[k]?" checked":""} aria-label="تحديد">`:""}</td><td><b>${E(c.bn(x.st))}</b></td>
  <td><button type="button" class="snw-code" data-nw="pick" data-v="${E(x.c)}" data-notr>${E(x.c)}</button><span class="snw-nm" data-notr>${E(c.nmOf(x.c))}</span></td><td><bdi dir="ltr" data-notr>${E(x.cl||"—")} · <b>${E(zz(x.z))}</b></bdi></td>
  <td class="n">${x.on?`<span data-notr>${f(x.on)}</span>`:`<b class="snw-bad" data-notr>0</b>`}${x.inc?`<small class="snw-inc">+<span data-notr>${f(x.inc)}</span> في الطريق</small>`:""}</td><td class="n" data-notr>${x.d>0?x.d.toFixed(x.d<1?2:1):"—"}</td><td class="n"><b data-notr>${f(x.need)}</b></td>
  <td>${fxH(x,c)}</td><td><span class="snw-pl ${x.s==="out"?"bad":"hi"}">${x.s==="out"?"نفد ويُباع":x.s==="low"?"أقل من حاجته":"مقاس ناقص"}</span></td></tr>`}).join("")}</tbody></table></div>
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
function tBs(c,M){const E=c.E,f=c.fmt,D=c.D,q=String(S.srch||S.F.c||"").trim();
 let h=`<div class="snw-th"><h3>🏬 مخزون الفروع</h3><span class="snw-sp"></span>${q?`<span class="snw-mut">نتيجة «<span data-notr>${E(q)}</span>»</span>`:""}</div>`;
 if(!q){const top=[];D.code.forEach((ks,code)=>{let s=0,w=0,on=0;const tiW=D.sti.get(c.wh);for(const ki of ks){const a=D.q[ki];if(a)for(let j=0;j<a.length;j+=4){s+=Math.max(0,+a[j+2]||0);if(a[j]===tiW)w+=Math.max(0,+a[j+1]||0);else on+=Math.max(0,+a[j+1]||0)}}top.push({code,s,w,on})});top.sort((a,b)=>b.s-a.s);
  c.lastx(null);
  return h+`<div class="snw-sum">اكتب الكود في كارت «مخزون الفروع» أو في الفلتر، أو اختر من الأكثر مبيعاً:</div><div class="snw-w"><table class="snw-t"><thead><tr><th>الكود</th><th class="n">المستودع</th><th class="n">في الفروع</th><th>فروع نفد منها الكود كله</th></tr></thead><tbody>${top.slice(0,12).map(o=>{const r=M.DS.find(x=>x.code===o.code);
   return `<tr><td><button type="button" class="snw-code" data-nw="pick" data-v="${E(o.code)}" data-notr>${E(o.code)}</button><span class="snw-nm" data-notr>${E(c.nmOf(o.code))}</span></td><td class="n"><b data-notr>${f(o.w)}</b></td><td class="n" data-notr>${f(o.on)}</td><td>${r&&r.m.length?`<span class="snw-bad">${r.m.slice(0,4).map(t=>E(c.bn(D.st[t]))).join("، ")}${r.m.length>4?` <span data-notr>+${f(r.m.length-4)}</span>`:""}</span>`:`<span class="snw-mut">—</span>`}</td></tr>`}).join("")}</tbody></table></div>`}
 const L=[];if(D.code.has(q))L.push(q);D.code.forEach((v,code)=>{if(L.length<4&&code!==q&&String(code).indexOf(q)===0)L.push(code)});
 if(!L.length){c.lastx(null);return h+`<div class="snw-emp"><b>لا يوجد كود يبدأ بـ «<span data-notr>${E(q)}</span>»</b></div>`}
 const tiW=D.sti.get(c.wh);
 c.lastx({name:"مخزون-الفروع-"+L[0],head:["الكود","المخزن","اللون","المقاس","الرصيد"],rows:()=>{const o=[];for(const code of L)for(const ki of D.code.get(code)||[]){const k=D.k[ki],a=D.q[ki];if(a)for(let j=0;j<a.length;j+=4)if(+a[j+1])o.push([code,D.st[a[j]],k[1],zz(k[2]),+a[j+1]])}return o}});
 return h+L.map(code=>{let w=0,on=0;for(const ki of D.code.get(code)||[]){const a=D.q[ki];if(a)for(let j=0;j<a.length;j+=4){const v=Math.max(0,+a[j+1]||0);if(a[j]===tiW)w+=v;else on+=v}}
  return `<div class="snw-bsc"><div class="snw-bsh"><b data-notr>${E(code)}</b> · <span data-notr>${E(c.nmOf(code))}</span> <span class="snw-mut">· المستودع <b data-notr>${f(w)}</b> · الفروع <b data-notr>${f(on)}</b></span></div>${mx(c,M,code,false)}</div>`}).join("")}

// ===== الصفحة =====
// c = {D, R (ndCalc أو null وقت التحميل), key, wait, E, fmt, nmOf, vnOf, bn, wh, can, sent, send, xls, lastx, toast, AL, alCan, alVal, alWhere, slp, stl, age, live, ago}
export function nowView(c){S.C=c;
 const top=hero(c);
 if(!c.R)return `<div class="snw">${top}<div class="stk-busy">${c.E(c.wait||"جاري الحساب…")}</div></div>`;
 const M=model(c);
 const tb=S.tab==="ds"?tDs(c,M):S.tab==="bs"?tBs(c,M):tSh(c,M);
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
 else if(a==="pick"){S.srch=v;S.tab="bs";paint();setTimeout(()=>{const el=document.querySelector(".snw-tb");if(el&&el.scrollIntoView)el.scrollIntoView({behavior:"smooth",block:"start"})},30);return true}
 else if(a==="srch"){const el=document.getElementById("snw-q");S.srch=el?String(el.value||"").trim():"";S.tab="bs"}
 else if(a==="alr"){S.F={st:t.dataset.b||"",c:t.dataset.c||"",cl:"",z:""};S.tab="sh";S.sf=""}
 else if(a==="trb"){S.F.st=v;S.tab="sh";S.sf=""}
 else if(a==="more")S.lim+=200;
 else if(a==="dmore")S.dl+=100;
 else if(a==="exp"){if(S.ex[v])delete S.ex[v];else S.ex[v]=1}
 else if(a==="sx"){if(S.sel[v])delete S.sel[v];else S.sel[v]=1}
 else if(a==="sa"){const M=model(c),V=M.L.filter(x=>isNeed(x)&&okF(x));let R=V;if(S.sf)R=R.filter(x=>S.sf==="out"?x.s==="out":S.sf==="whc"?x.fx.some(q=>q.t==="wh"):x.res===S.sf);R.sort((p,q)=>RANK[p.s]-RANK[q.s]||q.d-p.d);const vs=R.slice(0,S.lim).filter(x=>selOk(x,c)),all=vs.length&&vs.every(x=>S.sel[rk(x)]);vs.forEach(x=>{if(all)delete S.sel[rk(x)];else S.sel[rk(x)]=1})}
 else if(a==="sclr")S.sel={};
 else if(a==="send"){const M=model(c),L=M.L.filter(x=>S.sel[rk(x)]&&selOk(x,c));sendL(c,L,paint);return true}
 else if(a==="okc"){const M=model(c),L=(M.byCode.get(v)||[]).filter(x=>isNeed(x)&&selOk(x,c));sendL(c,L,paint);return true}
 else return false;
 paint(a==="sx"||a==="sa"?false:undefined);return true}
export function nowInput(e,later){const t=e.target;if(!t||!t.dataset)return false;
 const k=t.dataset.nwf;if(k){const v=String(t.value||"").trim();if(S.F[k]===v)return true;S.F[k]=v;if(k==="c"){S.F.cl="";S.F.z=""}if(k==="cl")S.F.z="";S.lim=100;S.dl=60;if(t.tagName==="INPUT")later();else later(0);return true}
 return false}
export function nowKey(e,paint){const t=e.target;if(e.key==="Enter"&&t&&t.id==="snw-q"){S.srch=String(t.value||"").trim();S.tab="bs";paint();return true}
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
@media (max-width:1050px){.snw-body{grid-template-columns:minmax(0,1fr)}.snw-rules{grid-template-columns:repeat(2,minmax(0,1fr))}.snw-cards{grid-template-columns:minmax(0,1fr)}}
@media (max-width:600px){.snw-hero{padding:14px;border-radius:20px}.snw-hd h2{font-size:21px}.snw-rv b{font-size:22px}.snw-tv b{font-size:28px}.snw-al,.snw-trn{padding:10px}.snw-flt input{width:110px}.snw-big b{font-size:24px}.snw-t{font-size:12.5px}.snw-t td,.snw-t th{padding:6px}.snw-nm{max-width:130px}}`;
if(typeof document!=="undefined"&&!document.getElementById("snw-css")){const st=document.createElement("style");st.id="snw-css";st.textContent=CSS;document.head.appendChild(st)}
if(typeof window!=="undefined")window.__tzNow={nowView,nowClick,nowInput,nowKey,nowReset,nowCode,nowTab};
