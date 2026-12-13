// 🧺 (v457) «نواقص الفروع» الجديدة بشكل Power BI (اختيار محمد «أ»، معاينة v456): فلاتر جانبية + كروت + أعمدة + جدول.
// الحساب في stkcore.js (ndCalc)، وهذا الملف العرض فقط. كل الكلاسات تبدأ بـ nd- وكل الأزرار data-nd (لا data-s/data-t/data-a: تخص مستمع اللوحة).
// المرحلة 2 (v461): تحديد الخانات ← «سلة الاعتماد» (على الجهاز، stk_ndbk) ← «أرسل للتنفيذ»: طلب من المستودع لكل فرع وأمر تحويل لكل فرعين
// عبر c.send في stock.js (نفس X.dispatch/X.transfer وعلامات الصفحات القديمة). الشراء لا يُنشئ شيئاً: إكسل فقط. التنبيهات (المرحلة 3) لاحقاً.
const SN={out:"نفد وعليه طلب",low:"أقل من حاجته",gap:"مقاس ناقص من التشكيلة",over:"متكدّس ومطلوب في فرع آخر"};
const RN={wh:"من المستودع",tr:"تحويل من فرع",buy:"شراء من المورد"};
const DIM=[["st","الفرع"],["vn","المورد"],["cl","اللون"],["z","المقاس"]];
const S={F:{st:{},vn:{},cl:{},z:{},s:{out:1,low:1},res:{},q:""},SS:{st:"",cl:""},SO:{k:"need",d:-1},SH:50,dr:"",sl:false,mx:false,how:false,hs:false,key:"",L:[],R:null,SEL:{},BK:null,KM:null};
const has=o=>Object.keys(o).length>0;
const zz=z=>z===""||z==null?"—":z;
export function ndReset(){S.F={st:{},vn:{},cl:{},z:{},s:{out:1,low:1},res:{},q:""};S.SH=50}
export const ndDrawer=()=>S.dr;
export function ndClose(){S.dr="";S.sl=false}
// 🧺 (v461) التحديد والسلة. مفتاح الخانة = الكود|اللون|المقاس|الفرع
const rk=x=>x.c+"|"+x.cl+"|"+x.z+"|"+x.st;
const BKD=3*864e5;// ما في السلة يبقى 3 أيام (الأرصدة تتغيّر كل يوم)
function bk(){if(S.BK)return S.BK;S.BK={};try{const o=JSON.parse(localStorage.getItem("stk_ndbk")||"null"),lim=Date.now()-BKD;if(o&&typeof o==="object")for(const k in o){const e=o[k];if(e&&e.at>lim&&Array.isArray(e.fx))S.BK[k]=e}}catch(e){}return S.BK}
function bkSave(){try{localStorage.setItem("stk_ndbk",JSON.stringify(S.BK||{}))}catch(e){}}
const canDo=(x,c)=>!!(c.can&&x.fx.length&&x.fx.some(f=>f.t==="buy"?(c.can.wh||c.can.tr):c.can[f.t]));
const selOk=(x,c)=>canDo(x,c)&&!c.sent(x)&&!bk()[rk(x)];
function bkAdd(L,c){const B=bk(),at=Date.now();let n=0;for(const x of L){if(!selOk(x,c))continue;n++;
  B[rk(x)]={c:x.c,cl:x.cl,z:x.z,st:x.st,vn:x.vn,at,fx:x.fx.filter(f=>f.t==="buy"||c.can[f.t]).map(f=>({t:f.t,q:f.q,m:f.t==="wh"?Math.max(f.q,x.wh):f.q,src:f.t==="tr"?c.D.st[f.ti]:""}))}}
 bkSave();return n}
// السلة مجمّعة: طلب لكل فرع من المستودع، أمر لكل فرعين، وشراء لكل مورد
function bkGroups(){const B=bk(),G=new Map();for(const k in B){const e=B[k];e.fx.forEach((f,j)=>{if(!(f.q>0))return;const gk=f.t==="wh"?"wh|"+e.st:f.t==="tr"?"tr|"+f.src+"|"+e.st:"buy|"+e.vn;let g=G.get(gk);if(!g){g={t:f.t,fr:f.src,to:e.st,vn:e.vn,L:[],q:0};G.set(gk,g)}g.L.push({k,j,e,f});g.q+=f.q})}
 const o={wh:0,tr:1,buy:2};return [...G.values()].sort((a,b)=>o[a.t]-o[b.t]||b.q-a.q)}

// الكلمات بالعدد الصحيح
const tlb=(n,f)=>n===1?"طلب واحد":n===2?"طلبان":n<=10?f(n)+" طلبات":f(n)+" طلباً";
const kh=(n,f)=>n===1?"خانة واحدة":n===2?"خانتان":n<=10?f(n)+" خانات":f(n)+" خانة";
const fr=(n,f)=>n===1?"فرع واحد":n===2?"فرعين":n<=10?f(n)+" فروع":f(n)+" فرعاً";
const dy=(n,f)=>{const r=Math.round(n);return r<1?"أقل من يوم":r===1?"يوم واحد":r===2?"يومان":r<=10?f(r)+" أيام":f(r)+" يوماً"};

function deco(c){
 const R=c.R,D=c.D;if(!R)return;if(S.key===c.key&&S.R===R)return;S.key=c.key;S.R=R;
 const nm=new Map(),nmOf=k=>{if(!nm.has(k))nm.set(k,c.nmOf(k)||"");return nm.get(k)};
 S.L=R.L.map((x,i)=>{const k=D.k[x.ki];x.i=i;x.c=k[0];x.cl=k[1];x.z=k[2];x.st=D.st[x.ti];x.vn=k[3]>=0&&D.vn[k[3]]!==undefined?D.vn[k[3]]:"—";x.nm=nmOf(k[0]);return x});
}
function pass(x,ex){const F=S.F;
 if(ex!=="s"&&has(F.s)&&!F.s[x.s])return false;
 if(ex!=="res"&&has(F.res)&&!F.res[x.res])return false;
 for(const d of DIM){const k=d[0];if(ex!==k&&has(F[k])&&!F[k][x[k]])return false}
 if(F.q){const q=F.q.toLowerCase();if((x.c+" "+x.nm+" "+x.st+" "+x.cl).toLowerCase().indexOf(q)<0)return false}
 return true}
function rows(c){const r=S.L.filter(x=>pass(x)&&!(S.hs&&c&&c.can&&c.sent(x))),k=S.SO.k,d=S.SO.d;
 r.sort((a,b)=>{let va=a[k],vb=b[k];if(k==="cov"){va=a.on===0?-1:va;vb=b.on===0?-1:vb}return (va<vb?-1:va>vb?1:0)*d||b.ytd-a.ytd});return r}
const cvT=(x,c)=>x.on===0?"نفد":x.cov>=999?"لا يُباع":"يكفي "+dy(x.cov,c.fmt);
const cvC=x=>x.s==="out"||x.s==="low"?(x.on===0||x.cov<x.days/2?"bad":"hi"):x.s==="over"?"wh":x.s==="gap"?"hi":"ok";
const fxT=(x,c)=>x.fx.length?x.fx.map(f=>f.t==="wh"?c.fmt(f.q)+" من المستودع":f.t==="tr"?c.fmt(f.q)+" من "+c.D.st[f.ti]:"شراء "+c.fmt(f.q)).join(" + "):x.s==="over"?"يُحوَّل منه "+c.fmt(x.sur0-x.sur):x.left?"ناقص بلا حل "+c.fmt(x.left):"";
const why=(x,c)=>{const cy=c.R.cyc[x.st]||{};return "بيعه اليومي "+x.d.toFixed(2)+" × "+x.days+" يوماً (يستلم كل "+cy.gap+" + يصل في "+cy.lead+" + "+c.R.safe+" أمان) = المطلوب "+x.tgt+". عنده "+x.on+(x.inc?" وفي الطريق "+x.inc:"")+"."};

function side(c){const E=c.E;let h=`<button type="button" class="bt s nd-slx" data-nd="fb" data-close>✕ إغلاق الفلاتر</button>`;
 for(const d of DIM){const k=d[0],lst=S.L.filter(x=>pass(x,k)),m={},all={};lst.forEach(x=>{m[x[k]]=(m[x[k]]||0)+1});S.L.forEach(x=>{all[x[k]]=1});
  const vals=Object.keys(all).sort((a,b)=>(m[b]||0)-(m[a]||0)||(a<b?-1:1)),q=(S.SS[k]||"").toLowerCase();
  const sr=k==="st"||k==="cl"?`<input class="nd-sls" type="search" id="nd-ss-${k}" data-nds="${k}" placeholder="ابحث…" value="${E(S.SS[k]||"")}" aria-label="ابحث في ${d[1]}">`:"";
  h+=`<div class="nd-slb"><div class="nd-slh">${d[1]}${has(S.F[k])?`<button type="button" data-nd="clr" data-k="${k}">مسح</button>`:""}</div>${sr}<div class="nd-sli">${vals.filter(v=>!q||v.toLowerCase().indexOf(q)>=0).map(v=>`<button type="button" data-nd="f" data-k="${k}" data-v="${E(v)}" class="${S.F[k][v]?"on":""}${m[v]?"":" nd-z"}" aria-pressed="${S.F[k][v]?"true":"false"}"><i></i><span><bdi dir="ltr" data-notr>${E(zz(v))}</bdi></span><em data-notr>${c.fmt(m[v]||0)}</em></button>`).join("")}</div></div>`}
 return h}
function chips(c){const E=c.E,lab={s:SN,res:RN},R=c.R,f=c.fmt;let h="",nf=0;DIM.forEach(d=>{nf+=Object.keys(S.F[d[0]]).length});
 ["res"].concat(DIM.map(d=>d[0])).forEach(k=>Object.keys(S.F[k]).forEach(v=>{h+=`<button type="button" class="nd-chip" data-nd="f" data-k="${k}" data-v="${E(v)}">${lab[k]?E(lab[k][v]):`<bdi dir="ltr" data-notr>${E(zz(v))}</bdi>`}<u aria-hidden="true">✕</u></button>`}));
 if(S.F.q)h+=`<button type="button" class="nd-chip" data-nd="cq">بحث: <bdi data-notr>${E(S.F.q)}</bdi><u aria-hidden="true">✕</u></button>`;
 const q=R.stale.reduce((s,x)=>s+x.q,0);
 return `<div class="nd-bar0"><button type="button" class="bt s nd-fbt${nf?" on":""}" data-nd="fb">☰ الفلاتر${nf?` <b data-notr>${f(nf)}</b>`:""}</button><div class="nd-chips">${h}${h?`<button type="button" class="nd-chip nd-clr" data-nd="all">مسح الكل</button>`:""}</div>${c.can?(()=>{const n=Object.keys(bk()).length;return `<button type="button" class="bt s nd-bkb${n?" on":""}" data-nd="dr" data-v="bk">🧺 سلة الاعتماد <b data-notr>${f(n)}</b></button>`})():""}<span class="nd-lnk"><button type="button" data-nd="dr" data-v="cy">⏱ إيقاع الفروع</button>${R.stale.length?`<button type="button" class="nd-lw" data-nd="dr" data-v="stl" title="${f(q)} قطعة لا تُحسب «في الطريق»">📦 <span data-notr>${f(R.stale.length)}</span> سندات قديمة معلّقة</button>`:""}</span></div>`}
function kp(c){const a=S.L.filter(x=>pass(x,"s")),f=c.fmt;
 const n=s=>a.filter(x=>x.s===s).length;
 const K=[["s","out",SN.out,f(n("out")),"خانة","bad"],["s","low",SN.low,f(n("low")),"خانة","hi"],["s","gap",SN.gap,f(n("gap")),"خانة","mu"],["s","over",SN.over,f(n("over")),"خانة","pl"]];
 return `<div class="nd-kp">${K.map(k=>{const on=S.F[k[0]][k[1]],dim=has(S.F[k[0]])&&!on;return `<button type="button" class="nd-k nd-kc-${k[5]}${on?" on":""}${dim?" dim":""}" data-nd="kp" data-k="${k[0]}" data-v="${k[1]}" aria-pressed="${on?"true":"false"}"><small>${k[2]}</small><b data-notr>${k[3]}</b><span>${k[4]}</span></button>`}).join("")}</div>`}
function bars(c,k,lim){const E=c.E,m={};S.L.filter(x=>pass(x,k)).forEach(x=>{const r=m[x[k]]||(m[x[k]]={out:0,low:0,gap:0,over:0,t:0});r[x.s]++;r.t++});
 const vals=Object.keys(m).sort((a,b)=>m[b].t-m[a].t).slice(0,lim),mx=vals.length?m[vals[0]].t:1;
 return `<div class="nd-bars${has(S.F[k])?" sel":""}">${vals.length?vals.map(v=>{const r=m[v];return `<button type="button" class="nd-bar${S.F[k][v]?" on":""}" data-nd="f" data-k="${k}" data-v="${E(v)}" title="نفد ${r.out} · أقل من حاجته ${r.low} · التشكيلة ${r.gap} · متكدّس ${r.over}"><span><bdi dir="ltr" data-notr>${E(v)}</bdi></span><div class="nd-tk" style="width:${Math.max(4,r.t/mx*100)}%"><i class="nd-c-out" style="width:${r.out/r.t*100}%"></i><i class="nd-c-low" style="width:${r.low/r.t*100}%"></i><i class="nd-c-gap" style="width:${r.gap/r.t*100}%"></i><i class="nd-c-over" style="width:${r.over/r.t*100}%"></i></div><em data-notr>${c.fmt(r.t)}</em></button>`}).join(""):`<div class="nd-mut">لا شيء بهذه الفلاتر</div>`}</div>`}
function rs(c){const lst=S.L.filter(x=>pass(x,"res")&&x.need>0),q={wh:0,tr:0,buy:0},n={wh:0,tr:0,buy:0};let tot=0;
 lst.forEach(x=>{x.fx.forEach(f=>{q[f.t]+=f.q;tot+=f.q});if(x.res)n[x.res]++});
 const T={wh:"المستودع عنده نفس اللون والمقاس",tr:"فرع آخر عنده أكثر من بيع "+c.R.hi+" يوماً",buy:"لا المستودع ولا الفروع تكفي"};
 return `<div class="nd-rs${has(S.F.res)?" sel":""}">${["wh","tr","buy"].map(t=>`<button type="button" class="nd-rsb nd-r-${t}${S.F.res[t]?" on":""}" data-nd="f" data-k="res" data-v="${t}" aria-pressed="${S.F.res[t]?"true":"false"}"><b>${RN[t]}</b><strong data-notr>${c.fmt(q[t])}</strong><span><span data-notr>${c.fmt(n[t])}</span> خانة: ${T[t]}</span><div class="nd-tk"><i style="width:${tot?q[t]/tot*100:0}%"></i></div></button>`).join("")}</div>`}
function hm(c){const E=c.E,m={},cl={},zs={};S.L.filter(x=>pass(x,"cl")&&pass(x,"z")).forEach(x=>{const k=x.cl+"|"+x.z;m[k]=(m[k]||0)+1;cl[x.cl]=(cl[x.cl]||0)+1;zs[x.z]=1});
 const C=Object.keys(cl).sort((a,b)=>cl[b]-cl[a]).slice(0,8),Z=Object.keys(zs).sort((a,b)=>(parseFloat(a)||0)-(parseFloat(b)||0)||(a<b?-1:1)).slice(0,16);let mx=0;C.forEach(a=>Z.forEach(z=>{mx=Math.max(mx,m[a+"|"+z]||0)}));
 if(!C.length)return `<div class="nd-mut">لا شيء</div>`;
 let h=`<div></div>`+Z.map(z=>`<div class="nd-h"><bdi dir="ltr" data-notr>${E(zz(z))}</bdi></div>`).join("");
 C.forEach(a=>{h+=`<div class="nd-r"><bdi dir="ltr" data-notr>${E(a)}</bdi></div>`+Z.map(z=>{const v=m[a+"|"+z]||0,lv=!v?0:Math.min(4,1+Math.floor(v/mx*3.99));return `<button type="button" class="nd-h${lv}${S.F.cl[a]&&S.F.z[z]?" on":""}" data-nd="hm" data-c="${E(a)}" data-z="${E(z)}" title="${E(a)} · ${E(zz(z))}: ${v}" data-notr>${v||""}</button>`}).join("")});
 return `<div class="nd-hm" style="grid-template-columns:76px repeat(${Z.length},minmax(28px,1fr))">${h}</div>`}
const COL=[["st","الفرع"],["c","الكود واللون والمقاس"],["ytd","باع هذه السنة"],["on","عنده"],["cov","يكفي"],["wh","المستودع"],["need","الناقص"],["res","الحل"]];
function selBar(c,r){const E=c.E,f=c.fmt,ks=Object.keys(S.SEL);if(!ks.length)return "";const M=S.KM||new Map(),q={wh:0,tr:0,buy:0};let n=0;
 ks.forEach(k=>{const x=M.get(k);if(!x)return;n++;x.fx.forEach(y=>{if(y.t==="buy"||c.can[y.t])q[y.t]+=y.q})});
 const nAll=r.filter(x=>selOk(x,c)&&!S.SEL[rk(x)]).length;
 return `<div class="nd-selb" role="region" aria-label="المحدد"><span>محدد ${kh(n,x=>`<b data-notr>${f(x)}</b>`)}: ${[["wh","من المستودع"],["tr","تحويل"],["buy","شراء"]].filter(t=>q[t[0]]).map(t=>`${t[1]} <b data-notr>${f(q[t[0]])}</b>`).join(" · ")||"—"} قطعة</span><span class="nd-selx">${nAll?`<button type="button" class="bt s" data-nd="sall">حدد كل الظاهر في الفلاتر (<span data-notr>${f(Math.min(nAll+n,2000))}</span>)</button>`:""}<button type="button" class="bt s" data-nd="sclr">إلغاء التحديد</button><button type="button" class="bt nd-add" data-nd="add">🧺 أضف إلى السلة</button></span></div>`}
function tb(c,r){const E=c.E,f=c.fmt,cs=!!c.can,vis=r.slice(0,S.SH),vs=vis.filter(x=>selOk(x,c)),allOn=vs.length&&vs.every(x=>S.SEL[rk(x)]);
 const th=(cs?`<th scope="col" class="nd-sel"><button type="button" class="nd-ck${allOn?" on":""}" data-nd="sa" aria-pressed="${allOn?"true":"false"}" aria-label="حدد كل الظاهر" title="حدد كل الظاهر"${vs.length?"":" disabled"}>${allOn?"✓":""}</button></th>`:"")+COL.map(k=>`<th scope="col"><button type="button" data-nd="srt" data-k="${k[0]}" class="${S.SO.k===k[0]?"on":""}${/ytd|on|wh|need|cov/.test(k[0])?" num":""}">${k[1]}${S.SO.k===k[0]?(S.SO.d>0?" ▲":" ▼"):""}</button></th>`).join("");
 const body=vis.map(x=>{const k=rk(x),sn=cs?c.sent(x):null,ib=cs&&bk()[k],ok=cs&&selOk(x,c),on=ok&&S.SEL[k];return `<tr title="${E(why(x,c))}" class="${on?"nd-on":sn||ib?"nd-dn":""}">${cs?`<td class="nd-sel">${sn?`<span class="nd-pl nd-p-ok" title="${E((sn.t==="tr"?"أمر تحويل":"طلب من المستودع")+(sn.no?" "+sn.no:"")+" · "+c.ago(sn.at))}">✓ أُرسل</span>`:ib?`<button type="button" class="nd-pl nd-p-wh nd-inb" data-nd="dr" data-v="bk" title="افتح السلة">🧺 في السلة</button>`:ok?`<button type="button" class="nd-ck${on?" on":""}" data-nd="sx" data-v="${E(k)}" aria-pressed="${on?"true":"false"}" aria-label="حدد">${on?"✓":""}</button>`:""}</td>`:""}<td data-l="الفرع" class="nd-stc"><b><bdi dir="ltr" data-notr>${E(x.st)}</bdi></b></td><td class="nd-nm"><button type="button" class="nd-cdl" data-sk="dscd" data-v="${E(x.c)}" title="بطاقة الصنف"><b dir="ltr" data-notr>${E(x.c)}</b> <span class="nd-cz" dir="ltr" data-notr>${E(x.cl)} · ${E(zz(x.z))}</span>${x.nm?`<small data-notr>${E(x.nm)}</small>`:""}</button></td><td class="nd-num" data-l="باع"><span data-notr>${f(x.ytd)}</span></td><td class="nd-num" data-l="عنده"><span data-notr>${f(x.on)}</span>${x.inc?`<span class="nd-inc">+<span data-notr>${f(x.inc)}</span> في الطريق</span>`:""}</td><td class="nd-num"><span class="nd-pl nd-p-${cvC(x)}">${cvT(x,c)}</span></td><td class="nd-num" data-l="المستودع"><span data-notr>${f(x.wh)}</span></td><td class="nd-num" data-l="الناقص"><b data-notr>${x.need?f(x.need):x.sur0?"+"+f(x.sur0):"—"}</b></td><td class="nd-fx">${x.fx.length?x.fx.map(y=>`<span class="nd-pl nd-p-${y.t}">${y.t==="wh"?`<span data-notr>${f(y.q)}</span> من المستودع`:y.t==="tr"?`<span data-notr>${f(y.q)}</span> من <bdi dir="ltr" data-notr>${E(c.D.st[y.ti])}</bdi>`:`شراء <span data-notr>${f(y.q)}</span>`}</span>`).join(" "):x.s==="over"?`<span class="nd-pl nd-p-wh">زيادة تُحوَّل</span>`:x.left?`<span class="nd-pl nd-p-bad">ناقص بلا حل <span data-notr>${f(x.left)}</span></span>`:""}</td></tr>`}).join("");
 const nH=cs?r.filter(x=>c.sent(x)).length:0;
 return `<section class="nd-tb"><div class="nd-tbh"><h3><span data-notr>${f(r.length)}</span> خانة</h3><span class="nd-tbt"><input type="search" id="nd-q" data-ndq="1" value="${E(S.F.q)}" placeholder="ابحث بكود أو اسم أو فرع" aria-label="ابحث بكود أو اسم أو فرع">${nH||S.hs?`<button class="bt s${S.hs?" on":""}" type="button" data-nd="hs" aria-pressed="${S.hs?"true":"false"}">${S.hs?"إظهار ما أُرسل":"إخفاء ما أُرسل"} (<span data-notr>${f(nH)}</span>)</button>`:""}<button class="bt s" type="button" data-sk="xls">⬇️ إكسل</button><button class="bt s" type="button" data-sk="prn">🖨 طباعة</button></span></div>
 <div class="nd-tw"><table class="nd-t"><thead><tr>${th}</tr></thead><tbody>${body||`<tr><td colspan="${cs?9:8}" class="nd-mut nd-none">لا شيء بهذه الفلاتر</td></tr>`}</tbody></table></div>${r.length>S.SH?`<button type="button" class="nd-more" data-nd="more">اعرض المزيد (<span data-notr>${f(r.length-S.SH)}</span> خانة)</button>`:""}</section>${cs?selBar(c,r):""}`}
function bkView(c){const E=c.E,f=c.fmt,G=bkGroups(),n=Object.keys(bk()).length,go=G.filter(g=>g.t!=="buy"),tot=G.reduce((a,g)=>a+g.q,0);
 const nm={wh:"طلب",tr:"تحويل",buy:"شراء"},ttl=g=>g.t==="wh"?`من المستودع إلى <bdi dir="ltr" data-notr>${E(g.to)}</bdi>`:g.t==="tr"?`من <bdi dir="ltr" data-notr>${E(g.fr)}</bdi> إلى <bdi dir="ltr" data-notr>${E(g.to)}</bdi>`:`شراء من <bdi data-notr>${E(g.vn)}</bdi>`;
 const body=G.map(g=>`<div class="nd-bkg"><h4><span class="nd-pl nd-p-${g.t}">${nm[g.t]}</span> <b>${ttl(g)}</b><small>${kh(g.L.length,x=>`<span data-notr>${f(x)}</span>`)} · <span data-notr>${f(g.q)}</span> قطعة${g.L.length>400?` · يُقسَّم إلى <span data-notr>${f(Math.ceil(g.L.length/400))}</span>`:""}</small></h4>${g.L.map(l=>`<div class="nd-bkl"><span><b dir="ltr" data-notr>${E(l.e.c)}</b> <span class="nd-cz" dir="ltr" data-notr>${E(l.e.cl)} · ${E(zz(l.e.z))}</span>${g.t==="buy"?` <small>لفرع <bdi dir="ltr" data-notr>${E(l.e.st)}</bdi></small>`:""}</span><input type="number" min="0" max="${g.t==="buy"?99999:l.f.m}" step="1" value="${l.f.q}" data-ndbq="${E(l.k)}" data-j="${l.j}" aria-label="الكمية" dir="ltr"><button type="button" class="nd-x" data-nd="bkx" data-v="${E(l.k)}" data-j="${l.j}" aria-label="أخرجه من السلة" title="أخرجه من السلة">✕</button></div>`).join("")}${g.t==="buy"?`<p class="nd-mut nd-blk">الشراء لا يُنشئ أمراً من هنا: نزّل الإكسل وأرسله للمورد، أو أنشئ أمر الشراء من «أوامر الشراء».</p>`:""}</div>`).join("");
 return `<div class="nd-drh"><div><h2>سلة الاعتماد</h2><small>${kh(n,x=>`<span data-notr>${f(x)}</span>`)} · <span data-notr>${f(tot)}</span> قطعة · كل مجموعة = طلب واحد</small></div><button type="button" class="nd-x" data-nd="drc" aria-label="إغلاق">✕</button></div>${G.length?body+`<div class="nd-bka">${go.length?`<button type="button" class="bt g" data-nd="bksend">📤 أرسل للتنفيذ: ${tlb(go.reduce((a,g)=>a+Math.ceil(g.L.length/400),0),x=>`<span data-notr>${f(x)}</span>`)}</button>`:""}<button type="button" class="bt s" data-nd="bkxl">⬇️ إكسل السلة</button><button type="button" class="bt s nd-bkc" data-nd="bkclr">${S.bkc?"اضغط مرة أخرى لإفراغ السلة":"إفراغ السلة"}</button></div><p class="nd-mut nd-blk">«أرسل للتنفيذ» يُنشئ طلباً من المستودع لكل فرع وأمر تحويل لكل فرعين، فيصل إلى الفروع إشعار ويظهر في «الطلبات». ما في السلة محفوظ على هذا الجهاز <span data-notr>${f(3)}</span> أيام.</p>`:`<div class="nd-isum">السلة فارغة. حدد خانات من الجدول (المربع أول كل سطر) ثم «أضف إلى السلة».</div>`}`}
function drawer(c){if(!S.dr)return "";const E=c.E,f=c.fmt,R=c.R;let h="";
 if(S.dr==="bk")h=bkView(c);
 else if(S.dr==="cy")h=`<div class="nd-drh"><div><h2>إيقاع الفروع</h2><small>من تحويلات النظام المستلمة في آخر ${f(Math.round(105/7))} أسبوعاً</small></div><button type="button" class="nd-x" data-nd="drc" aria-label="إغلاق">✕</button></div><div class="nd-isum">الفرع يحتاج ما يكفيه حتى الاستلام القادم + مدة وصول التحويل + ${dy(R.safe,f)} أمان.</div><div class="nd-tw"><table class="nd-t nd-ct"><thead><tr><th>الفرع</th><th class="nd-num">يستلم كل</th><th class="nd-num">التحويل يصل في</th><th class="nd-num">أمان</th><th class="nd-num">يحتاج ما يكفي</th></tr></thead><tbody>${R.names.map(s=>{const y=R.cyc[s];return `<tr><td><b><bdi dir="ltr" data-notr>${E(s)}</bdi></b>${y.n?"":`<small class="nd-mut nd-blk">لا تحويلات مستلمة: افتراضي</small>`}</td><td class="nd-num">${dy(y.gap,f)}</td><td class="nd-num">${y.lead?dy(y.lead,f):"نفس اليوم"}</td><td class="nd-num">${dy(R.safe,f)}</td><td class="nd-num"><b>${dy(y.days,f)}</b></td></tr>`}).join("")}</tbody></table></div>`;
 else h=`<div class="nd-drh"><div><h2>سندات قديمة معلّقة</h2><small>أُرسلت منذ أكثر من ${dy(R.stl,f)} ولم تُستلم على النظام. تحتاج استلاماً أو إلغاءً هناك.</small></div><button type="button" class="nd-x" data-nd="drc" aria-label="إغلاق">✕</button></div><div class="nd-tw"><table class="nd-t nd-ct"><thead><tr><th>التاريخ</th><th>رقم السند</th><th>من</th><th>إلى</th><th class="nd-num">قطع</th></tr></thead><tbody>${R.stale.map(x=>`<tr><td data-notr dir="ltr">${E(x.day)}</td><td data-notr dir="ltr">${E(x.slip||"—")}</td><td><bdi dir="ltr" data-notr>${E(x.from)}</bdi></td><td><bdi dir="ltr" data-notr>${E(x.to)}</bdi></td><td class="nd-num" data-notr>${f(x.q)}</td></tr>`).join("")}</tbody></table></div>`;
 return `<div class="nd-drk" data-nd="drc"></div><aside class="nd-dr" id="ndd" role="dialog" aria-modal="true">${h}</aside>`}

// c = {D, R (ndCalc)، key، E، fmt، nmOf، wait (نص التحميل)، lastx(o)}
export function ndView(c){
 if(!c.R)return `<div class="nd"><div class="stk-busy">${c.E(c.wait||"جاري الحساب…")}</div></div>`;
 S.C=c;deco(c);const r=rows(c),f=c.fmt;S.KM=new Map();S.L.forEach(x=>S.KM.set(rk(x),x));
 c.lastx({name:"نواقص-الفروع",head:["الفرع","الكود","اللون","المقاس","الحالة","باع هذه السنة","عنده","في الطريق","بيع يومي","أيام الفرع","المطلوب","المستودع","الناقص","الحل"],
  rows:()=>r.map(x=>[x.st,x.c,x.cl,zz(x.z),SN[x.s]||"",x.ytd,x.on,x.inc,Math.round(x.d*100)/100,x.days,x.tgt,x.wh,x.need||(x.sur0?"+"+x.sur0:0),fxT(x,c)]),
  prn:{ttl:"نواقص الفروع",sub:f(r.length)+" خانة · حتى "+c.R.today}});
 return `<div class="nd">${S.sl?`<aside class="nd-sl open" aria-label="الفلاتر">${side(c)}</aside>`:""}<div class="nd-main">${chips(c)}${kp(c)}
 <div class="nd-vz"><section class="nd-box nd-vb"><h3>الخانات الناقصة حسب الفرع <small>اضغط على فرع</small></h3>${bars(c,"st",10)}<div class="nd-lg"><span><i class="nd-c-out"></i>نفد وعليه طلب</span><span><i class="nd-c-low"></i>أقل من حاجته</span><span><i class="nd-c-gap"></i>التشكيلة</span><span><i class="nd-c-over"></i>متكدّس</span></div></section>
 <section class="nd-box"><h3>كيف يُحل النقص <small>بالقطعة</small></h3>${rs(c)}</section>${S.mx?`<section class="nd-box"><h3>حسب المورد</h3>${bars(c,"vn",8)}</section>
 <section class="nd-box nd-w2"><h3>الألوان × المقاسات <small>عدد الخانات في الفروع · اضغط على خانة</small></h3>${hm(c)}</section>`:""}</div><button type="button" class="nd-mx" data-nd="mx" aria-expanded="${S.mx?"true":"false"}">${S.mx?"▴ إخفاء المورد والألوان والمقاسات":"▾ المورد والألوان والمقاسات"}</button>
 ${tb(c,r)}<button type="button" class="nd-mx" data-nd="how" aria-expanded="${S.how?"true":"false"}">${S.how?"▴ كيف يُحسب «المطلوب»؟":"▾ كيف يُحسب «المطلوب»؟"}</button>${S.how?`<p class="nd-foot">«المطلوب» لكل فرع = بيعه اليومي (صافي آخر <span data-notr>${f(c.R.win)}</span> يوماً × موسم نفس الأسابيع من السنة الماضية) × أيامه (كل كم يوماً يستلم + مدة وصول التحويل + <span data-notr>${f(c.R.safe)}</span> أيام أمان). «في الطريق» = سندات عمرها <span data-notr>${f(c.R.stl)}</span> يوماً أو أقل. «متكدّس» = عنده أكثر من بيع <span data-notr>${f(c.R.hi)}</span> يوماً وفرع آخر يحتاج نفس المقاس. الشراء للأصناف النشطة فقط، ولا شراء لمقاس التشكيلة. مرّر الماوس على أي سطر لترى حسابه.</p>`:""}</div>${drawer(c)}</div>`}

// يرجع true لو الضغطة تخصّ هذه الصفحة (والصفحة تُرسم من جديد بـ paint)
export function ndClick(e,paint){const t=e.target.closest&&e.target.closest("[data-nd]");if(!t)return false;const a=t.dataset.nd,k=t.dataset.k,v=t.dataset.v,F=S.F;
 if(a==="f"){if(F[k][v])delete F[k][v];else F[k][v]=1;S.SH=50}
 else if(a==="kp"){if(F[k][v]&&Object.keys(F[k]).length===1)F[k]=k==="s"?{out:1,low:1}:{};else{F[k]={};F[k][v]=1}if(k==="res"&&!F.s.out&&!F.s.low&&!F.s.gap)F.s={out:1,low:1};S.SH=50}
 else if(a==="hm"){const on=F.cl[t.dataset.c]&&F.z[t.dataset.z];F.cl={};F.z={};if(!on){F.cl[t.dataset.c]=1;F.z[t.dataset.z]=1}S.SH=50}
 else if(a==="clr")F[k]={};
 else if(a==="cq")F.q="";
 else if(a==="all"){ndReset()}
 else if(a==="srt"){if(S.SO.k===k)S.SO.d=-S.SO.d;else S.SO={k,d:/^(st|c|cl|z|res)$/.test(k)?1:-1}}
 else if(a==="more")S.SH+=100;
 else if(a==="fb")S.sl=!S.sl;
 else if(a==="mx")S.mx=!S.mx;
 else if(a==="how")S.how=!S.how;
 else if(a==="dr")S.dr=v;
 else if(a==="drc"){S.dr="";S.bkc=0}
 else if(a==="hs"){S.hs=!S.hs;S.SH=50}
 else if(a==="sx"){if(S.SEL[v])delete S.SEL[v];else S.SEL[v]=1}
 else if(a==="sa"){const c=S.C,vs=rows(c).slice(0,S.SH).filter(x=>selOk(x,c)),all=vs.length&&vs.every(x=>S.SEL[rk(x)]);vs.forEach(x=>{if(all)delete S.SEL[rk(x)];else S.SEL[rk(x)]=1})}
 else if(a==="sall"){const c=S.C;let n=Object.keys(S.SEL).length;for(const x of rows(c)){if(n>=2000)break;if(selOk(x,c)&&!S.SEL[rk(x)]){S.SEL[rk(x)]=1;n++}}}
 else if(a==="sclr")S.SEL={};
 else if(a==="add"){const c=S.C,L=Object.keys(S.SEL).map(k=>S.KM&&S.KM.get(k)).filter(Boolean),n=bkAdd(L,c);S.SEL={};if(c.toast)c.toast(n?"🧺 أُضيف إلى سلة الاعتماد: "+kh(n,c.fmt):"لا شيء جديد يُضاف")}
 else if(a==="bkx"){const B=bk(),e=B[v];if(e){e.fx.splice(+t.dataset.j,1);if(!e.fx.length)delete B[v];bkSave()}}
 else if(a==="bkclr"){if(S.bkc){S.BK={};bkSave();S.bkc=0}else{S.bkc=1;setTimeout(()=>{S.bkc=0},5000)}}
 else if(a==="bkxl"||a==="bksend")return bkAct(a,paint);
 else return false;
 paint(a==="f"||a==="kp"||a==="hm"?false:undefined);return true}
// إكسل السلة، والإرسال عبر stock.js (c.send يعيد أرقام المجموعات التي نجحت)
function bkAct(a,paint){const c=S.C,G=bkGroups();if(!c||!G.length)return true;
 if(a==="bkxl"){c.xls({name:"سلة-الاعتماد",head:["النوع","من","إلى","المورد","الكود","اللون","المقاس","الكمية"],rows:()=>{const o=[];G.forEach(g=>g.L.forEach(l=>{o.push([g.t==="wh"?"من المستودع":g.t==="tr"?"تحويل":"شراء",g.t==="wh"?"المستودع":g.t==="tr"?g.fr:"",l.e.st,l.e.vn,l.e.c,l.e.cl,zz(l.e.z),l.f.q])}));return o}});return true}
 const P=[];G.filter(g=>g.t!=="buy").forEach(g=>{for(let i=0;i<g.L.length;i+=400){const part=g.L.slice(i,i+400),L=[];part.forEach(l=>{const ki=c.kiOf(l.e.c,l.e.cl,l.e.z);if(ki!==undefined&&l.f.q>0)L.push({ki,q:l.f.q})});if(L.length)P.push({t:g.t,fr:g.fr,to:g.to,L,src:part})}});
 if(!P.length){if(c.toast)c.toast("لا كميات أكبر من صفر");return true}
 c.send(P).then(done=>{if(!done||!done.length)return;const B=bk();done.forEach(i=>P[i].src.forEach(l=>{const e=B[l.k];if(e){e.fx[l.j]=null}}));for(const k in B){B[k].fx=B[k].fx.filter(Boolean);if(!B[k].fx.length)delete B[k]}bkSave();paint()});return true}
// البحث في الجدول والفلاتر الجانبية
export function ndInput(e,later){const t=e.target;if(!t||!t.dataset)return false;
 if(t.dataset.ndbq){const e2=bk()[t.dataset.ndbq],f=e2&&e2.fx[+t.dataset.j];if(f){const mx=+t.max||0,v=Math.max(0,Math.min(mx||1e9,Math.floor(+t.value||0)));f.q=v;bkSave()}return true}
 if(t.dataset.ndq){S.F.q=String(t.value||"").trim();S.SH=50;later();return true}
 if(t.dataset.nds){S.SS[t.dataset.nds]=String(t.value||"");later();return true}
 return false}

const ND_CSS=`.nd{--nd-p:var(--acc,#8a5a83);--nd-mv:color-mix(in srgb,var(--acc,#8a5a83) 14%,transparent);--nd-mv2:color-mix(in srgb,var(--acc,#8a5a83) 7%,transparent);--nd-ln:var(--line,#e3d5c3);--nd-ln2:color-mix(in srgb,var(--line,#e3d5c3) 65%,transparent);--nd-mut:var(--mut,#74687a);--nd-cd:var(--card,#fffaf3);--nd-sf:var(--soft,#f6eee3);
 --nd-bad:#c4362b;--nd-hi:#b8720f;--nd-hi2:#f6c770;--nd-bl:#3d7cc9;--nd-ok:#6f7d45;--nd-pl:#8a5a83;--nd-pl3:#b48aab;display:grid;gap:12px;margin-top:4px}
.nd>*,.nd-main>*{min-width:0}
.nd-main{display:grid;gap:12px}
.nd-sl{background:var(--nd-cd);border-inline-start:1px solid var(--nd-ln);padding:12px;display:grid;gap:10px;align-content:start;position:fixed;inset:0 0 0 auto;width:min(300px,86vw);z-index:8999;overflow:auto;box-sizing:border-box;box-shadow:0 0 0 100vmax color-mix(in srgb,#261c28 45%,transparent);animation:nd-sin .2s ease-out}
@keyframes nd-sin{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}
.nd-slb{border-bottom:1px solid var(--nd-ln2);padding-bottom:8px}.nd-slb:last-child{border:0}
.nd-slh{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:13px;margin-bottom:4px}
.nd-slh button{border:0;background:none;color:var(--nd-p);font-size:12px;padding:0;cursor:pointer;font:inherit;font-weight:700}
.nd-sls{width:100%;box-sizing:border-box;border:1px solid var(--nd-ln);border-radius:8px;padding:3px 9px;margin-bottom:4px;background:var(--nd-sf);font:inherit;font-size:12.5px;color:inherit}
.nd-sli{max-height:168px;overflow:auto;display:grid;gap:1px}
.nd-sli button{display:grid;grid-template-columns:16px minmax(0,1fr) auto;gap:7px;align-items:center;border:0;background:none;text-align:right;padding:3px 4px;border-radius:7px;font:inherit;font-size:12.5px;color:inherit;cursor:pointer}
.nd-sli button:hover{background:var(--nd-sf)}
.nd-sli i{width:14px;height:14px;border-radius:4px;border:1.5px solid var(--nd-pl3);display:block;box-sizing:border-box}
.nd-sli .on i{background:var(--nd-p);border-color:var(--nd-p)}.nd-sli .on{font-weight:800}
.nd-sli span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nd-sli em{font-style:normal;color:var(--nd-mut);font-size:11.5px}.nd-sli .nd-z{opacity:.45}
.nd-bar0{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.nd-fbt.on{border-color:var(--nd-p);color:var(--nd-p)}
.nd-chips{display:flex;gap:6px;flex-wrap:wrap;align-items:center;flex:1;min-width:0}
.nd-lnk{display:flex;gap:4px;flex-wrap:wrap}
.nd-lnk button{border:0;background:none;font:inherit;font-size:12.5px;font-weight:700;color:var(--nd-mut);padding:4px 8px;border-radius:8px;cursor:pointer}
.nd-lnk button:hover{background:var(--nd-sf);color:var(--nd-p)}
.nd-lnk .nd-lw{color:var(--nd-hi)}
.nd-mx{justify-self:center;border:0;background:none;font:inherit;font-size:12.5px;font-weight:800;color:var(--nd-mut);padding:4px 12px;border-radius:8px;cursor:pointer}
.nd-mx:hover{color:var(--nd-p);background:var(--nd-sf)}
.nd-chips>b{font-size:12.5px;color:var(--nd-mut);font-weight:700}
.nd-chip{display:inline-flex;gap:6px;align-items:center;background:var(--nd-mv);color:var(--nd-p);border:0;border-radius:999px;padding:3px 6px 3px 12px;font:inherit;font-weight:800;font-size:12.5px;cursor:pointer}
.nd-chip u{text-decoration:none;width:18px;height:18px;border-radius:50%;background:var(--nd-cd);display:grid;place-items:center;font-size:11px}
.nd-chip.nd-clr{background:none;color:var(--nd-bad);padding:3px 8px}
.nd-kp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.nd-k{--c:var(--nd-p);background:var(--nd-cd);border:1px solid var(--nd-ln);border-radius:16px;padding:10px 14px;text-align:right;display:grid;gap:2px;position:relative;overflow:hidden;transition:transform .15s;font:inherit;color:inherit;cursor:pointer;align-content:start}
.nd-k:hover{transform:translateY(-2px)}
.nd-k::before{content:"";position:absolute;inset:0 0 auto 0;height:4px;background:var(--c)}
.nd-k small{color:var(--nd-mut);font-size:12px;font-weight:700}
.nd-k b{font-size:26px;line-height:1.2;color:var(--c)}
.nd-k span{font-size:11.5px;color:var(--nd-mut)}
.nd-k.on{border-color:var(--c);box-shadow:0 0 0 2px var(--c) inset}.nd-k.dim{opacity:.5}
.nd-kc-bad{--c:var(--nd-bad)}.nd-kc-hi{--c:var(--nd-hi)}.nd-kc-mu{--c:var(--nd-mut)}.nd-kc-pl{--c:var(--nd-pl)}.nd-kc-bl{--c:var(--nd-bl)}
.nd-vz{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}
.nd-vz>*{min-width:0}
.nd-box{background:var(--nd-cd);border:1px solid var(--nd-ln);border-radius:16px;padding:12px 14px}
.nd-box h3{margin:0 0 8px;font-size:14px;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.nd-box h3 small{font-weight:600;color:var(--nd-mut);font-size:11.5px}
.nd-w2{grid-column:1/-1;overflow:auto}
.nd-bars{display:grid;gap:3px}
.nd-bar{display:grid;grid-template-columns:118px minmax(0,1fr) 38px;gap:8px;align-items:center;border:0;background:none;padding:2px 4px;border-radius:7px;text-align:right;font:inherit;font-size:12.5px;color:inherit;cursor:pointer}
.nd-bar:hover{background:var(--nd-sf)}
.nd-bar span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}
.nd-tk{height:14px;display:flex;border-radius:4px;overflow:hidden;background:var(--nd-sf)}.nd-tk i{display:block;height:100%}
.nd-bar em{font-style:normal;font-weight:800;text-align:left}
.nd-bars.sel .nd-bar:not(.on){opacity:.35}.nd-bar.on{background:var(--nd-mv)}
.nd-c-out{background:var(--nd-bad)}.nd-c-low{background:var(--nd-hi2)}.nd-c-gap{background:var(--nd-ln)}.nd-c-over{background:var(--nd-pl3)}
.nd-lg{display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;color:var(--nd-mut);margin-top:6px}
.nd-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-left:4px;vertical-align:-1px}
.nd-rs{display:grid;gap:8px}
.nd-rsb{--c:var(--nd-pl);border:1px solid var(--nd-ln2);background:var(--nd-sf);border-radius:12px;padding:8px 12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;text-align:right;font:inherit;color:inherit;cursor:pointer}
.nd-rsb.nd-r-tr{--c:var(--nd-bl)}.nd-rsb.nd-r-buy{--c:var(--nd-hi)}
.nd-rsb:hover{border-color:var(--nd-pl3)}.nd-rsb b{font-size:13px}
.nd-rsb strong{font-size:20px;grid-row:span 2;align-self:center;color:var(--c)}
.nd-rsb>span{font-size:11.5px;color:var(--nd-mut)}
.nd-rsb .nd-tk{grid-column:1/-1;height:6px;border-radius:3px;background:var(--nd-ln2)}.nd-rsb .nd-tk i{background:var(--c)}
.nd-rs.sel .nd-rsb:not(.on){opacity:.4}.nd-rsb.on{border-color:var(--nd-p);background:var(--nd-mv)}
.nd-hm{display:grid;gap:3px;font-size:11.5px}
.nd-hm button{border:0;border-radius:6px;min-width:0;height:30px;font:inherit;font-weight:800;font-size:12px;padding:0;cursor:pointer}
.nd-hm .nd-h{color:var(--nd-mut);font-weight:700;text-align:center;align-self:end}
.nd-hm .nd-r{color:var(--nd-mut);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;align-self:center}
.nd-hm .on{outline:2px solid var(--nd-p);outline-offset:-2px}
.nd-h0{background:var(--nd-sf);color:var(--nd-pl3)}.nd-h1{background:color-mix(in srgb,#f6c770 22%,transparent);color:var(--nd-hi)}.nd-h2{background:var(--nd-hi2);color:#2a1d2c}.nd-h3{background:color-mix(in srgb,#c4362b 22%,transparent);color:var(--nd-bad)}.nd-h4{background:var(--nd-bad);color:#fffaf3}
.nd-tb{background:var(--nd-cd);border:1px solid var(--nd-ln);border-radius:16px;overflow:hidden}
.nd-tbh{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;gap:10px;flex-wrap:wrap}
.nd-tbh h3{margin:0;font-size:15px}
.nd-tbt{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.nd-tbt input{border:1px solid var(--nd-ln);border-radius:10px;padding:5px 12px;background:var(--nd-sf);width:220px;font:inherit;color:inherit}
.nd-tw{overflow:auto}
.nd-t{width:100%;border-collapse:collapse;font-size:13px}
.nd-t th{background:var(--nd-sf);color:var(--nd-mut);font-size:12px;font-weight:800;text-align:right;padding:0;white-space:nowrap;border-block:1px solid var(--nd-ln2)}
.nd-t th button{border:0;background:none;font:inherit;font-weight:800;color:inherit;padding:7px 10px;cursor:pointer;width:100%;text-align:inherit}
.nd-t th button:hover,.nd-t th button.on{color:var(--nd-p)}
.nd-t th.nd-num,.nd-t th button.num{text-align:left}
.nd-ct th{padding:7px 8px}.nd-blk{display:block;font-size:11px}.nd-dr .nd-t td{padding:6px 8px}
.nd-t td{padding:7px 8px;border-bottom:1px solid var(--nd-ln2);white-space:nowrap}
.nd-t tr:hover td{background:var(--nd-mv2)}
.nd-num{text-align:left;font-variant-numeric:tabular-nums}
.nd-nm small{display:block;color:var(--nd-mut);font-size:11.5px;max-width:180px;overflow:hidden;text-overflow:ellipsis}
.nd-cdl{border:0;background:none;padding:0;text-align:right;color:inherit;cursor:pointer;font:inherit}
.nd-cdl:hover b{color:var(--nd-p);text-decoration:underline}
.nd-cz{color:var(--nd-mut);font-weight:700;font-size:12px;margin-inline-start:4px}
.nd-inc{display:block;font-size:11px;color:var(--nd-bl);font-weight:700}
.nd-fx{white-space:normal!important;min-width:130px}
.nd-pl{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:1px 10px;font-weight:800;font-size:12.5px;white-space:nowrap;margin:1px 0}
.nd-fx .nd-pl{display:flex;width:max-content;max-width:100%}
.nd-p-bad{background:color-mix(in srgb,#c4362b 13%,transparent);color:var(--nd-bad)}.nd-p-hi,.nd-p-buy{background:color-mix(in srgb,#f6c770 25%,transparent);color:var(--nd-hi)}
.nd-p-ok{background:color-mix(in srgb,#6f7d45 15%,transparent);color:var(--nd-ok)}.nd-p-wh{background:var(--nd-mv);color:var(--nd-p)}.nd-p-tr{background:color-mix(in srgb,#3d7cc9 13%,transparent);color:var(--nd-bl)}
.nd-more{display:block;width:100%;border:0;border-top:1px solid var(--nd-ln2);background:var(--nd-sf);padding:9px;font:inherit;font-weight:800;color:var(--nd-p);cursor:pointer}
.nd-mut{color:var(--nd-mut)}.nd-none{text-align:center;padding:24px!important}
.nd-foot{color:var(--nd-mut);font-size:12px;margin:0;padding:0 6px;line-height:1.7}
.nd-slx{display:block}
.nd-drk{position:fixed;inset:0;background:#261c28;opacity:.45;z-index:9000}
.nd-dr{position:fixed;inset:0 auto 0 0;width:min(560px,100vw);background:var(--bg,#f2e9dd);z-index:9001;overflow:auto;padding:14px;display:grid;gap:12px;align-content:start;border-left:1px solid var(--nd-ln);box-sizing:border-box;animation:nd-in .25s ease-out}
@keyframes nd-in{from{transform:translateX(-30px);opacity:0}to{transform:none;opacity:1}}
.nd-drh{display:flex;gap:10px;align-items:flex-start}.nd-drh>div{flex:1;min-width:0}
.nd-drh h2{margin:0;font-size:22px}.nd-drh small{color:var(--nd-mut)}
.nd-x{border:1px solid var(--nd-ln);background:var(--nd-cd);border-radius:10px;width:34px;height:34px;font-weight:800;cursor:pointer;color:inherit}
.nd-isum{background:#3d2b40;color:#f2e5ee;border-radius:12px;padding:9px 12px;font-weight:700;font-size:13.5px}
.nd-sel{width:34px;text-align:center}.nd-t th.nd-sel{padding:0 8px}.nd-t th .nd-ck{width:22px;padding:0;border:1.5px solid var(--nd-ln);background:var(--nd-cd);color:#fff}.nd-t th .nd-ck.on{background:var(--nd-p);border-color:var(--nd-p)}
.nd-ck{width:22px;height:22px;border:1.5px solid var(--nd-ln);border-radius:6px;background:var(--nd-cd);color:#fff;font-weight:900;font-size:13px;line-height:1;padding:0;cursor:pointer;display:inline-grid;place-items:center}
.nd-ck.on{background:var(--nd-p);border-color:var(--nd-p)}.nd-ck:disabled{opacity:.35;cursor:default}
.nd-ck:focus-visible,.nd-bkb:focus-visible,.nd-inb:focus-visible{outline:2px solid var(--nd-p);outline-offset:2px}
.nd-t tr.nd-on td{background:var(--nd-mv2)}.nd-t tr.nd-dn td{opacity:.62}.nd-t tr.nd-dn td.nd-sel{opacity:1}
.nd-inb{border:0;cursor:pointer;font:inherit;font-size:12px}
.nd-bkb.on{background:var(--nd-p);color:#fff;border-color:var(--nd-p)}
.nd-selb{position:sticky;bottom:12px;z-index:5;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between;background:var(--nd-p);color:#fff;border-radius:14px;padding:9px 14px;box-shadow:0 8px 24px color-mix(in srgb,#261c28 28%,transparent);font-size:13.5px;animation:nd-sin .18s ease-out}
.nd-selb .bt{background:color-mix(in srgb,#fff 16%,transparent);color:#fff;border-color:color-mix(in srgb,#fff 30%,transparent)}.nd-selb .bt.nd-add{background:#fff;color:var(--nd-p);border-color:#fff;font-weight:800}
.nd-selx{display:flex;flex-wrap:wrap;gap:6px}
.nd-bkg{background:var(--nd-cd);border:1px solid var(--nd-ln);border-radius:12px;padding:10px 12px;display:grid;gap:4px}
.nd-bkg h4{margin:0 0 4px;font-size:13.5px;display:flex;flex-wrap:wrap;align-items:center;gap:6px}.nd-bkg h4 small{margin-inline-start:auto;color:var(--nd-mut);font-weight:600;font-size:12px}
.nd-bkl{display:grid;grid-template-columns:minmax(0,1fr) 80px 30px;gap:8px;align-items:center;font-size:13px;border-top:1px solid var(--nd-ln2);padding-top:4px}
.nd-bkl input{width:100%;box-sizing:border-box;border:1px solid var(--nd-ln);border-radius:8px;padding:3px 6px;background:var(--nd-sf);font:inherit;color:inherit;text-align:center}
.nd-bka{display:flex;flex-wrap:wrap;gap:8px;position:sticky;bottom:0;background:var(--bg,#f2e9dd);padding:8px 0}
.nd-bkc{margin-inline-start:auto}
@media (max-width:900px){
 .nd-kp{grid-template-columns:repeat(2,minmax(0,1fr))}
 .nd-vz{grid-template-columns:1fr}
 .nd-tbt,.nd-tbt input{width:100%}
 .nd-t:not(.nd-ct) thead{display:none}
 .nd-t:not(.nd-ct) tr{display:flex;flex-wrap:wrap;gap:4px 10px;padding:10px 12px;border-bottom:1px solid var(--nd-ln2);align-items:center}
 .nd-t:not(.nd-ct) td{border:0;padding:0;white-space:normal;background:none!important}
 .nd-t:not(.nd-ct) td[data-l]::before{content:attr(data-l) " ";color:var(--nd-mut);font-size:11px;font-weight:600}
 .nd-t:not(.nd-ct) td{order:3}.nd-t:not(.nd-ct) td.nd-sel{order:0}.nd-t:not(.nd-ct) td.nd-nm{order:1;flex:1 1 60%}.nd-t:not(.nd-ct) td.nd-stc{order:2;flex-basis:100%}.nd-t:not(.nd-ct) td.nd-fx{order:4;flex-basis:100%;max-width:none}
 .nd-selb{bottom:8px}.nd-selx{width:100%}.nd-bkl{grid-template-columns:minmax(0,1fr) 72px 30px}
}
@media (prefers-reduced-motion:reduce){.nd-k,.nd-dr,.nd-sl{transition:none;animation:none}}`;

// يتسجّل للصفحة (stock.js يحمّله بـ <script type="module"> وقت فتح «نواقص الفروع») ويضيف تصميمه مرة واحدة
if(typeof window!=="undefined"){window.__tzNd={ndView,ndClick,ndInput};if(typeof document!=="undefined"&&!document.getElementById("nd-css")){const st=document.createElement("style");st.id="nd-css";st.textContent=ND_CSS;document.head.appendChild(st)}}
