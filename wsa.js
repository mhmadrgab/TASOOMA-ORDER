// 🧭 (v489) «تحليل المستودع والمبيعات»: قسم مستقل بجانب «تحليل المخزون» (الذي لم يتغيّر).
// الحساب في wsacore.js، والداتا نفسها المحمّلة في تحليل المخزون (stock.js stockApi: اللقطة + آخر العمليات + سطور الأيام + التحويلات + السندات).
// الإرسال بنفس طريقة «نواقص الفروع» (ndSend ← X.dispatch / X.transfer)، والتنبيهات العاجلة والربط مع النظام والقواعد هي صفحات تحليل المخزون نفسها معروضة هنا.
// ES2018 فقط. الأزرار data-w* (لا data-t/data-a/data-s: مستمع اللوحة يلتقطها). الكلاسات wsa- أو w*.
import W from "./wsacore.js";
import {nmIdx} from "./stkcore.js";
import {xlsxBlob} from "./po.js";

let C=null,ROOT=null,M=null,A=null,D=null,I=null,KEY="",TM=0,MSG="",LAST="",EMB="",PREVT="",SENDING=false,NMI=null;
const S={pg:"dist",tab:"sh",br:0,code:"",vn:"",cl:"",z:"",per:"ytd",chip:"all",sp:"C",lim:200,tfr:"all",ok:{},no:{},qx:{},fo:0,cs:null,nm:"br",nsel:null,nt:"u",nl:30,nop:0,ts:"",sk:{},ex:"",dh:1,dd:"",off:{},lkF:"",
 lkB:0,lkC:"",lkW:1,lkL:"",lkZ:"",lkH:1,sf:"30",sbr:0,scode:"",svn:"",scl:"",sz:"",pvn:"",pcode:"",pcl:"",pz:"",pf:"120",rp:"30",rbr:0,rcode:"",rtab:"rc",set:"up"};
const PG=[["dist","🧺","التوزيع والمخزون"],["lk","🔎","تحليل صنف"],["rc","📥","الاستلامات"],["sal","📈","المبيعات"],["pur","📦","المشتريات"],["ask","💬","اسأل"],["al","🔔","التنبيهات العاجلة"],["set","⚙","الإعدادات"]];

/* ===== أدوات ===== */
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const fm=n=>(Math.round(n)||0).toLocaleString("en-US");
const N=(n,c)=>`<span class="wn${c?" "+c:""}" data-notr>${fm(n)}</span>`;
const bn=s=>D&&D.st[s]?D.st[s][2]:"";
const at=t=>{if(!t)return "—";const d=new Date(+t+3*36e5);return d.toISOString().slice(0,10)+" "+d.toISOString().slice(11,16)};
const toast=m=>{try{if(A&&A.X&&A.X.toast)A.X.toast(m)}catch(e){}};
const opts=(list,v,all,tr)=>(all?`<option value="">${all}</option>`:"")+list.map(x=>`<option${tr?"":" data-notr"} value="${esc(x[0])}"${String(x[0])===String(v)?" selected":""}>${esc(x[1])}</option>`).join("");
const opts1=(l,v)=>opts(l,v,"",1);
const brOpts=(v,all)=>opts(I.br.map(s=>[s,bn(s)+" · "+D.st[s][0]]),v,all);
const cd3=s=>String(s||"").slice(0,3);
const SRC=()=>`<span>المصدر: Prism — الرصيد حتى</span> <b class="wn" data-notr>${at(D.at)}</b><span>، والمبيعات اليومية من</span> <b class="wn" data-notr>${D.sFrom}</b> <span>إلى</span> <b class="wn" data-notr>${D.sTo}</b>`;
let VN=[],CL=[],ZS=[];
function lists(){const v={},c={},z={};Object.keys(D.items).forEach(k=>{const x=D.items[k][1];if(x)v[x]=1});Object.keys(I.cells).forEach(k=>{const o=I.cells[k];if(o.l)c[o.l]=1;if(o.z)z[o.z]=1});
 VN=Object.keys(v).sort();CL=Object.keys(c).sort();ZS=Object.keys(z).sort((a,b)=>{const x=parseFloat(a),y=parseFloat(b);return !isNaN(x)&&!isNaN(y)?x-y:a<b?-1:1})}
const can=()=>!!(A&&A.X&&!A.X.ro&&(A.X.dispatch||A.X.transfer));
let OP={safe:3,win:56,hi:60,stale:14,cov:30};
const pkey=p=>p.o.k+"#"+p.to+"#"+p.fr;

/* ===== الداتا: من تحليل المخزون نفسه ===== */
const SALES_DAYS=()=>S.pg==="sal"?(S.sf==="7"?14:S.sf==="90"?180:S.sf==="all"?180:60):S.pg==="pur"?120:Math.max(56,(A&&A.nd&&A.nd.win)||56);
function ensure(){
 M=C&&C.stk?C.stk():null;if(!M||!M.stockApi){if(C&&C.open)C.open();MSG="جاري تحميل بيانات المخزون…";return false}
 A=M.stockApi();if(!A){MSG="جاري تحميل بيانات المخزون…";return false}
 if(A.live)A.live();if(!A.loaded){A.load();MSG="جاري تحميل بيانات المخزون…";return false}
 if(!A.data||!A.data.has){MSG="nodata";return false}
 const ndt=A.trf(),td=A.today(),from=A.addDays(A.addDays(td,-1),-(SALES_DAYS()-1)),need=[];
 for(let m=from.slice(0,7);m<=td.slice(0,7);m=W.addD(m+"-01",32).slice(0,7))if(A.meta&&A.meta.d&&A.meta.d[m]&&!A.data.d[m]&&!A.mfail[m])need.push(m);
 if(need.length){if(!A.busy)A.months(need);MSG="جاري تحميل مبيعات الفترة…";return false}
 if(A.busy){MSG=A.busy;return false}
 if(!ndt){MSG="جاري تحميل تحويلات الفروع…";return false}
 if(!A.slp){MSG="جاري تحميل السندات…";return false}
 const key=[A.data.q.length,A.qd?A.qd.at:"",Object.keys(A.data.d).sort().join(","),ndt.at,A.slp.at,(A.slp.rows||[]).length,td,A.wh,(A.cfg.ex||[]).join(","),[...A.hid].join(","),JSON.stringify(A.nd||{})].join("|");
 if(key!==KEY){let act=null;try{const ix=A.X&&A.X.names?nmIdx(A.X.names()):null;if(ix&&ix.nm&&ix.nm.size>50)act=c=>ix.nm.has(String(c))}catch(e){}
  D=W.fromStock(A,{act,opt:A.nd||null});I=W.build(D);OP=W.opt();lists();KEY=key;
  if(!S.br){const m=I.br.find(s=>D.st[s][0]==="003");S.br=0}}
 MSG="";return true}

/* ===== الهيكل ===== */
function side(){const P=I?W.plan(I):null,n=P?P.rows.filter(p=>!S.ok[pkey(p)]&&!S.no[pkey(p)]).length:0,alN=alOn();
 return `<aside class="wsa-sd"><div class="wsa-st"><b>تحليل المخزون</b><small data-notr>Stock &amp; Sales Analytics</small></div>`+
 PG.filter(x=>x[0]!=="al"||(A&&A.alCan)).map(x=>`<button type="button" data-wpg="${x[0]}" class="${S.pg===x[0]?"on":""}"><i>${x[1]}</i><span>${x[2]}</span>${x[0]==="dist"&&n>0?`<em data-notr>${fm(n)}</em>`:x[0]==="al"&&alN?`<em class="wal" data-notr>${fm(alN)}</em>`:""}</button>`).join("")+
 (D?`<div class="wsa-ft"><span>البيانات من Prism</span><br><span class="wsep">·</span><span>الرصيد:</span> <span class="wn" data-notr>${at(D.at)}</span><br><span class="wsep">·</span><span>المبيعات حتى</span> <span class="wn" data-notr>${D.sTo}</span></div>`:"")+`</aside>`}
function head(t,sub){return `<div class="wsa-hd"><h2>${t}</h2>${sub?`<span class="wm">${sub}</span>`:""}</div>`}
const more=(n,tot)=>tot>n?`<button type="button" class="wsa-mr" data-wa="more"><span>عرض المزيد</span> (<span data-notr>${fm(tot-n)}</span>)</button>`:"";
const note=h=>`<div class="wsa-nt">${h}</div>`;

/* ===== 1) التوزيع والمخزون ===== */
const SPC=()=>[["C","ناقص في فروع وزائد في فروع أخرى","فروع رصيدها صفر وتبيعه أو كانت تبيعه قبل أن ينفد، وفروع أخرى عندها أكثر من حاجتها (3 قطع أو بيع "+OP.hi+" يوماً)"],["A","في المستودع وناقص في فروع","الصنف عند المستودع، وفروع عليها طلب رصيدها صفر"],["B","راكد هنا ومطلوب هناك","فرع عنده 3 قطع أو أكثر ولم يبع اللون آخر "+OP.win+" يوماً، وفرع آخر يبيعه ورصيده أقل من قطعتين"],["D","زائد عن مبيعاته","الرصيد 5 قطع أو أكثر ويكفي أكثر من 90 يوماً بمعدل بيع الفرع"]];
const fl0=()=>({code:S.code,vn:S.vn,cl:S.cl,z:S.z});
function trAll(P){const f=fl0();return P.rows.filter(p=>(!S.br||p.to===S.br)&&W.okF(I,p.o,f))}/* (v493) فلاتر الكود والمورد واللون والمقاس كانت لا تصل للتحويلات */
function vDist(){const f={br:S.br,code:S.code,vn:S.vn,cl:S.cl,z:S.z},O=flOpts();if(S.tab!=="sp"&&S.tab!=="tr"&&S.tab!=="cv")S.tab="sh";
 const nu=dItm(dcRows()),nt=nRoutes().list.length,sp=S.tab==="sp"?W.spread(I,f):null;
 let h=head("التوزيع والمخزون","نواقص الفروع ← التحويلات المقترحة");
 h+=`<div class="wsa-tb">${[["sh","نواقص الفروع",nu,1],["tr","التحويلات المقترحة",nt,2],["cv","تشكيلة مكسورة",cvG().length,0],["sp","توزيع الأصناف",sp?sp.A.length+sp.B.length+sp.C.length+sp.D.length:null,0]].map(x=>`<button type="button" data-wtab="${x[0]}" class="${S.tab===x[0]?"on":""}">${x[3]?`<i class="wsn-n" data-notr>${x[3]}</i>`:""}<span>${x[1]}</span>${x[2]==null?"":`<b data-notr>${fm(x[2])}</b>`}</button>`).join("")}</div>`;
 h+=`<form class="wsa-fl${S.fo?" op":""}" data-wf="fl"><label class="wsn-fc"><span>الكود أو الاسم</span><input class="wcd" id="wsa-fcode" value="${esc(S.code)}" placeholder="31002 أو KASHMIR" autocomplete="off"></label><label><span>اللون</span><select id="wsa-fcl">${opts(O.cl.map(v=>[v,v]),S.cl,"كل الألوان")}</select></label><label><span>المقاس</span><select id="wsa-fz">${opts(O.z.map(v=>[v,v]),S.z,"كل المقاسات")}</select></label><label><span>الفرع</span><select id="wsa-fbr">${brOpts(S.br,"كل الفروع")}</select></label><label class="wx"><span>المورد</span><select id="wsa-fvn">${opts(VN.map(v=>[v,v]),S.vn,"كل الموردين")}</select></label>`+
  `<span class="wsp"><button class="wbt wsa-fo" type="button" data-wa="fo">${S.fo?"إخفاء الفلاتر":"☰ فلاتر أخرى"}</button><button class="wbt" type="button" data-wa="clr">مسح الفلاتر</button><button class="wbt" type="button" data-wa="xl">⬇ Excel</button></span></form>`;
 return h+(S.tab==="sh"?tSh():S.tab==="sp"?tSp(sp):S.tab==="cv"?tCv():tTr())+okBar()}
function stTxt(r){if(r.sg.length)return r.sg.map(p=>p.fr?`<span class="wpl tr"><span>من</span> <span data-notr>${esc(bn(p.fr))}</span> ${N(p.q)}</span>`:`<span class="wpl wh"><span>من المستودع</span> ${N(p.q)}</span>`).join(" ");
 return r.st==="xs"?(r.wh?`<span class="wm"><span>المستودع عنده</span> ${N(r.wh)} <span>واقتُرحت كلها لفروع تبيعه أسرع</span></span>`:`<span class="wm">موجود في فروع أخرى لكن في حدود حاجتها</span>`):`<span class="wm">غير متوفر في المستودع ولا الفروع</span>`}
function shRows(sh){return sh.rows.filter(r=>S.chip==="all"||(S.chip==="z0"?!r.on:S.chip==="z1"?r.on===1:r.st===S.chip))}
const perL=()=>S.per==="ytd"?"المقاس من 1 يناير":S.per==="30"?"المقاس آخر 30 يوماً":"المقاس آخر 56 يوماً";
const brL=(a,max)=>{max=max||4;return `<span data-notr>${a.slice(0,max).map(s=>esc(bn(s))).join("، ")}</span>`+(a.length>max?` <span class="wm" data-notr>+${a.length-max}</span>`:"")};
const cellTd=o=>{const it=I.item(o.c);return `<td class="wc" data-notr>${esc(o.c)}<span class="wsm">${esc(it[0])}</span></td><td class="wnm whm" data-notr>${esc(it[0])}</td><td data-notr>${esc(o.l||"—")}</td><td class="wn" data-notr>${esc(o.z||"—")}</td>`};
const trOf=k=>{const P=W.plan(I);if(!P.byO){P.byO={};P.rows.forEach(p=>{const a=P.byO[p.o.k]||(P.byO[p.o.k]=[0,0]);a[0]++;a[1]+=p.q})}return P.byO[k]||[0,0]};
function spCols(){
 if(S.sp==="A")return {th:"<th>الكود</th><th class=whm>الصنف</th><th>اللون</th><th>المقاس</th><th>في المستودع</th><th>فروع ناقصة</th><th>أين</th><th>الإجراء</th>",tr:r=>cellTd(r.o)+`<td class="wq">${N(r.wh,"wok")}</td><td class="wq">${N(r.miss.length,"wz0")}</td><td class="wy">${brL(r.miss)}</td><td><span class="wpl wh">من المستودع</span></td>`};
 if(S.sp==="B")return {th:"<th>الكود</th><th class=whm>الصنف</th><th>اللون</th><th>المقاس</th><th>راكد عند</th><th>مطلوب في</th><th>المستودع</th><th>السبب</th>",tr:r=>cellTd(r.o)+`<td class="wy">${r.dead.slice(0,3).map(s=>`<span data-notr>${esc(bn(s))}</span> ${N(r.o.on[s])}`).join("، ")}</td><td class="wy">${brL(r.want)}</td><td class="wq">${N(r.wh,r.wh?"wok":"wm")}</td><td class="wy"><span>لم يبع اللون آخر ${OP.win} يوماً في</span> ${brL(r.dead,2)}<span>، ويبيعه</span> ${N(r.want.length)} <span>فرعاً رصيده أقل من قطعتين</span></td>`};
 if(S.sp==="C")return {th:"<th>الكود</th><th class=whm>الصنف</th><th>اللون</th><th>المقاس</th><th>نفد عند</th><th>زائد عند</th><th>المستودع</th><th>المقترح</th>",tr:r=>{const p=trOf(r.o.k);return cellTd(r.o)+`<td class="wy">${N(r.miss.length,"wz0")} ${brL(r.miss,5)}</td><td class="wy">${r.sur.slice(0,4).map(x=>`<span data-notr>${esc(bn(x.s))}</span> ${N(x.sp,"wok")}`).join("، ")}${r.sur.length>4?` <span class="wm" data-notr>+${r.sur.length-4}</span>`:""}</td><td class="wq">${N(r.wh,r.wh?"wok":"wm")}</td><td>${p[0]?`<button type="button" class="wbt" data-wgo="trc" data-wc="${esc(r.o.c)}"><span>تحويل</span> ${N(p[1])} <span>قطعة ←</span></button>`:`<span class="wm">في الطريق ما يكفيها</span>`}</td>`}};
 return {th:"<th>الفرع</th><th>الكود</th><th class=whm>الصنف</th><th>اللون</th><th>المقاس</th><th>الرصيد</th><th>بيع يومي</th><th>يكفي</th><th>باع من 1 يناير</th>",tr:r=>`<td data-notr>${esc(bn(r.s))}</td>`+cellTd(r.o)+`<td class="wq">${N(r.on)}</td><td class="wq wn" data-notr>${r.r.toFixed(2)}</td><td class="wq">${N(r.cov,"wz1")} <span>يوماً</span></td><td class="wq">${N(r.sold)}</td>`}}
function tSp(sp){const L=sp[S.sp],x=SPC().find(c=>c[0]===S.sp),c=spCols();
 let h=`<div class="wsa-ch">${SPC().map(c=>`<button type="button" data-wsp="${c[0]}" class="${S.sp===c[0]?"on":""}"><span>${c[1]}</span> <b data-notr>${fm(sp[c[0]].length)}</b></button>`).join("")}</div>`;
 {const X=S.code?W.dist(I,S.code):null;if(X){const d=dstCard(X,S.br);h=wrapA(d.say,d.go,d.body,DNT())+h}}
 return h+`<div class="wsa-cd"><h3>${x[1]} <span class="wm">${x[2]}</span></h3><div class="wsa-sc"><table class="wsa-t"><thead><tr>${c.th}</tr></thead><tbody>${L.slice(0,S.lim).map(r=>`<tr>${c.tr(r)}</tr>`).join("")}</tbody></table></div>`+more(S.lim,L.length)+
 note(`<b>الطلب</b> <span>= بيع الفرع للون نفسه آخر ${OP.win} يوماً (من سطور المبيعات اليومية).</span> <b>معدل البيع اليومي</b> <span>= بيع اللون آخر ${OP.win} يوماً ÷ ${OP.win}، موزّعاً على المقاسات بنسبة بيع كل مقاس في الفرع هذه السنة. لا يُعدّ أي رصيد فائضاً قبل مقارنته بالمبيعات.</span> ${SRC()}.`)+`</div>`}
function trRows(all){return all.filter(p=>{const k=pkey(p);return !S.no[k]&&!S.ok[k]&&(S.tfr==="all"||(S.tfr==="wh"?!p.fr:p.fr))})}
/* ===== (v496) نواقص الفروع والتحويلات المقترحة: قائمة + تفاصيل + شريط المقاسات (نفس حساب wsacore.js) ===== */
const ZR={XXS:1,XS:2,S:3,M:4,L:5,XL:6,XXL:7,"2XL":7,XXXL:8,"3XL":8,"4XL":9,"5XL":10,"6XL":11},zr=z=>ZR[String(z).toUpperCase().trim()]||0;
const zs=(a,b)=>{const p=zr(a),q=zr(b);if(p&&q)return p-q;const x=parseFloat(a),y=parseFloat(b);return !isNaN(x)&&!isNaN(y)&&!p&&!q?x-y:a<b?-1:a>b?1:0};
const UP=s=>String(s==null?"":s).trim().toUpperCase(),nz=x=>x>0?x:0;
const onl=()=>D.st.findIndex(x=>x[0]==="015");
// (v532) الباقي من السطر بعد ما أُرسل للخانة نفسها آخر 14 يوماً: نفس المصدر لا يُقترح مرة أخرى، ومصدر آخر يكمّل ما بقي فقط من المطلوب
const allow=p=>{const v=sentMap().get(sentK(p.o.c,p.o.l,p.o.z,p.to));if(!v)return p.q;if(!v.l||p.cv)return 0;const src=x=>x.fr?cd3(D.st[x.fr][1]):"wh",was=x=>v.l.some(e=>e.f===src(x)),P=W.plan(I);if(!P.byT){P.byT={};P.rows.forEach(x=>{const k=x.o.k+"#"+x.to;(P.byT[k]=P.byT[k]||[]).push(x)})}
 const L=P.byT[p.o.k+"#"+p.to]||[p];let left=L.reduce((t,x)=>t+x.q,0)-v.l.reduce((t,e)=>t+e.q,0);for(const x of L){const q=was(x)?0:nz(Math.min(x.q,left));if(x===p)return q;left-=q}return 0};
const pOpen=p=>{const k=pkey(p);return !S.ok[k]&&!S.no[k]&&allow(p)>0};
const qOf=p=>{const k=pkey(p);return S.qx[k]!=null?S.qx[k]:allow(p)};
// شريط المقاسات: خانة لكل مقاس فيها رصيد المخزن s، وتحتها ما سيصله (fill) لو وُجد
// (v504) wh = جدول صغير بـ 4 صفوف في كارت النواقص (اختيار محمد «الشكل 2»): المقاس · عند الفرع · المستودع · المقترح، والمقاس الناقص عموده ملوّن
function rail(cl,s,fill,need,wh){const L=(I.byCL[cl]||[]).slice().sort((a,b)=>zs(a.z,b.z));need=need||{};
 if(wh){const C=(wh===2?L.filter(c=>need[UP(c.z)]):L).map(c=>{const on=nz(c.on[s]),z=UP(c.z),fl=fill&&fill[z],nd=need[z];return {c,on,z,fl,w0:nz(c.on[0]),k:on===0&&(nd||fl)?"e":on<2&&(nd||fl)?"l":"",h:S.z&&UP(S.z)===z}});
  const cc=x=>(x.k?" "+x.k:"")+(x.h?" hl":"");
  return `<div class="wsn-tbw"><table class="wsn-tb"><thead><tr><th class="rh">المقاس</th>${C.map(x=>`<th class="${cc(x)}" data-notr>${esc(x.c.z||"—")}</th>`).join("")}</tr></thead><tbody>`+
   `<tr><td class="rh">عند الفرع</td>${C.map(x=>`<td class="pb${cc(x)}">${fm(x.on)}</td>`).join("")}</tr>`+
   `<tr><td class="rh">المستودع</td>${C.map(x=>`<td class="pw${x.w0>0?" y":""}">${fm(x.w0)}</td>`).join("")}</tr>`+
   `<tr><td class="rh">المقترح</td>${C.map(x=>`<td class="ps${x.fl?" f"+x.fl.k:""}">${x.fl?(x.fl.k==="x"?"—":`<bdi dir="ltr">+${fm(x.fl.q)}</bdi>`):""}</td>`).join("")}</tr></tbody></table></div>`}
 return `<div class="wsn-rl" data-notr>${L.map(c=>{const on=nz(c.on[s]),z=UP(c.z),fl=fill&&fill[z],nd=need[z];
  return `<span class="wsn-z${on===0?(nd||fl?" e":" z"):on<2&&(nd||fl)?" l":""}${fl?" f"+fl.k:""}${S.z&&UP(S.z)===z?" hl":""}"><s>${esc(c.z||"—")}</s><b>${fm(on)}</b><u>${fl?(fl.k==="x"?"—":"+"+fm(fl.q)):""}</u></span>`}).join("")}</div>`}
const colT=l=>`<span class="wsn-cl" data-notr>${esc(l||"—")}</span>`;
const undoB=()=>{const n=Object.keys(S.no).length+Object.keys(S.sk).length;return n?`<button type="button" class="wbt" data-wa="unno">↺ <span>أعد ما تخطّيته</span> <b data-notr>${fm(n)}</b></button>`:""};
// التحويلات المقترحة من فرع إلى فرع: كل سطر في القائمة = سند واحد
function nTrRows(){const f=fl0();return W.plan(I).rows.filter(p=>p.fr>0&&W.okF(I,p.o,f)&&(!S.br||p.to===S.br||p.fr===S.br)&&pOpen(p))}
function nRoutes(){const R=nTrRows(),M={},list=[],ON=onl();R.forEach(p=>{const k=p.fr+">"+p.to;let m=M[k];if(!m){m=M[k]={k,fr:p.fr,to:p.to,q:0,cl:{}};list.push(m)}m.q+=qOf(p);(m.cl[p.o.cl]=m.cl[p.o.cl]||[]).push(p)});
 list.sort((a,b)=>(b.to===ON?1:0)-(a.to===ON?1:0)||b.q-a.q);if(!S.ts||!M[S.ts])S.ts=list.length?list[0].k:"";return {R,list,m:M[S.ts],ON}}
function tTr(){const X=nRoutes(),R=X.R,list=X.list,m=X.m,gv={},rc={},ro=!can()||!A.X.transfer;let tq=0;R.forEach(p=>{tq+=qOf(p);gv[p.fr]=1;rc[p.to]=1});
 let h=`<p class="wsn-say"><b class="b" data-notr>${fm(tq)}</b> <span>قطعة زائدة في</span> <b data-notr>${Object.keys(gv).length}</b> <span>فرعاً، يطلبها</span> <b data-notr>${Object.keys(rc).length}</b> <span>فرعاً وليست عنده.</span> <span class="wm">كل سطر في القائمة = سند تحويل واحد من فرع إلى فرع.</span></p>`+(undoB()?`<div class="wsn-lg">${undoB()}</div>`:"");
 const li=list.slice(0,200).map(x=>`<button type="button" class="wsn-li${x.k===S.ts?" on":""}" data-wts="${x.k}"><span class="r1"><span class="nm" data-notr>${esc(bn(x.fr))} ← ${esc(bn(x.to))}</span><span class="big b" data-notr>${fm(x.q)}</span></span><span class="r2"><span data-notr>${Object.keys(x.cl).length}</span><span>صنفاً</span><span>·</span><span data-notr>${fm(x.q)}</span><span>قطعة</span>${x.to===X.ON?`<span class="st" data-notr>★</span>`:""}</span></button>`).join("");
 let dt=`<div class="wsn-em"><b>لا تحويلات مقترحة</b><span>لا يوجد صنف زائد في فرع ومطلوب في آخر بهذه الفلاتر.</span></div>`;
 if(m){const sum=cl=>m.cl[cl].reduce((t,p)=>t+qOf(p),0),cls=Object.keys(m.cl).sort((a,b)=>sum(b)-sum(a));
  dt=`<div class="wsn-dh"><button type="button" class="wbt wsn-bk" data-wa="nback">→ <span>القائمة</span></button><h3><span>من</span> <span data-notr>${esc(bn(m.fr))}</span> <span>إلى</span> <span data-notr>${esc(bn(m.to))}</span></h3><div class="wm"><span data-notr>${cls.length}</span> <span>صنفاً ·</span> <span data-notr>${fm(m.q)}</span> <span>قطعة · الفرع المانح يحتفظ بما يكفيه</span> <span data-notr>${OP.hi}</span> <span>يوماً</span></div>`+
   (ro?"":`<div class="wsn-ac"><button type="button" class="wbt p" data-wa="okr"><span>اعتمد السند كله ·</span> <span data-notr>${fm(m.q)}</span> <span>قطعة</span></button><button type="button" class="wbt" data-wa="nor">تجاهل اليوم</button></div>`)+`</div>`+
   cls.slice(0,S.nl).map(cl=>{const P=m.cl[cl],o=P[0].o,get={};P.forEach(p=>{get[UP(p.o.z)]={k:"t",q:qOf(p)}});const s1=nz(I.cl56[m.fr][cl]||0),s2=nz(I.cl56[m.to][cl]||0),ed=S.ex===m.k+"#"+cl&&!ro;
    return `<div class="wsn-it"><div class="who"><span class="wc" data-notr>${esc(o.c)}</span><span class="n" data-notr>${esc(I.item(o.c)[0]||"")}</span>${colT(o.l)}</div>`+
     `<div><div class="wsn-rt"><span>المانح:</span> <span data-notr>${esc(bn(m.fr))}</span> <span>· باع</span> <span data-notr>${fm(s1)}</span> <span>في</span> <span data-notr>${OP.win}</span> <span>يوماً</span></div>${rail(cl,m.fr)}<div class="wsn-rt"><span>المستلم:</span> <span data-notr>${esc(bn(m.to))}</span> <span>· باع</span> <span data-notr>${fm(s2)}</span> <span>في</span> <span data-notr>${OP.win}</span> <span>يوماً</span></div>${rail(cl,m.to,get,get)}${ed?`<div class="wsn-ed">${P.map(p=>`<label><span data-notr>${esc(p.o.z||"—")}</span><input class="wqty" type="number" min="0" max="${p.frOn}" data-wq="${esc(pkey(p))}" value="${qOf(p)}" aria-label="الكمية"></label>`).join("")}</div>`:""}</div>`+
     `<div class="sol"><span class="ln"><span class="wpl tr">يُحوَّل</span> ${N(sum(cl))} <span>قطعة</span></span><span class="ln wm">${s1===0?"واقف عند المانح بلا بيع":"زائد عن حاجة المانح"}</span>${ro?"":`<span class="ln"><button type="button" class="wsn-sb" data-wne="${esc(m.k+"#"+cl)}">${ed?"تم":"عدّل الكمية"}</button><button type="button" class="wsn-sb" data-wtk="${esc(cl)}">استبعد</button></span>`}</div></div>`}).join("")+
   (cls.length>S.nl?`<button type="button" class="wsa-mr wsn-mr" data-wa="nmore"><span>عرض المزيد</span> (<span data-notr>${fm(cls.length-S.nl)}</span>)</button>`:"")}
 return h+`<div class="wsn-md${S.nop?" open":""}"><div class="wsn-ls"><div class="sc">${li||`<div class="wsn-em"><span>لا تحويلات</span></div>`}</div></div><div class="wsn-dt">${dt}</div></div>`+
  `<details class="wsa-dc"><summary>كيف يُحسب؟</summary>`+note(`<b>هدف الفرع</b> <span>= قطعتان على الأقل، أو بيعه اليومي × ${OP.cov} يوماً (أو أيام إيقاعه لو كانت أطول: كل كم يوماً يستلم + مدة وصول التحويل + ${OP.safe} أيام أمان). يتغيّر من «الإعدادات ← القواعد». المطلوب = الهدف − رصيده − ما في الطريق.</span> <b>المصدر:</b> <span>المستودع يرسل ما عنده أولاً، والباقي من الفروع صاحبة أكبر فائض.</span> <b>الفرع المانح لا يُستنزف:</b> <span>يبقى له دائماً 3 قطع على الأقل أو بيع ${OP.hi} يوماً (الأكبر). لا يُنفَّذ أي تحويل إلا بعد اعتمادك وإرساله.</span> ${SRC()}.`)+`</details>`}
/* ===== (v497) تشكيلة مكسورة: رصيد موجود لكن المقاسات المطلوبة نفدت (curve في wsacore.js) ===== */
let CVC=null;
function cvAll(){const f={br:S.br,code:S.code,vn:S.vn,cl:S.cl,z:S.z},k=KEY+"|"+JSON.stringify(f);if(!CVC||CVC.k!==k)CVC={k,v:W.curve(I,f)};return CVC.v}
function cvG(){return cvAll().filter(g=>!S.sk["cv"+g.k]).map(g=>{g.ps=g.fix.filter(x=>x.p&&pOpen(x.p)).map(x=>x.p);g.done=g.fix.filter(x=>x.p&&!pOpen(x.p)).length;return g}).filter(g=>g.ps.length||!g.done)}
function tCv(){const G=cvG(),M={},ON=onl(),ro=!can(),cw=!ro&&A.X.dispatch,ct=!ro&&A.X.transfer;let tot=0,dead=0,live=0;
 G.forEach(g=>{const m=M[g.s]||(M[g.s]={s:g.s,n:0,tot:0,dead:0});m.n++;m.tot+=g.tot;m.dead+=g.dead;tot+=g.tot;dead+=g.dead;live+=g.live});
 const list=Object.keys(M).map(k=>M[k]).sort((a,b)=>(b.s===ON?1:0)-(a.s===ON?1:0)||b.n-a.n);if(S.cs==null||!M[S.cs])S.cs=list.length?list[0].s:null;
 const m=M[S.cs],V=G.filter(g=>g.s===S.cs).sort((a,b)=>a.cov-b.cov||b.tot-a.tot);
 let h=`<p class="wsn-say"><b class="r" data-notr>${fm(G.length)}</b> <span>صنفاً رصيدها موجود لكن المقاسات التي يطلبها العملاء نفدت منها.</span> <span class="wm">الرصيد يبدو جيداً على الورق لكنه لا يبيع.</span></p>`+
  `<div class="wsa-k"><div><small>الرصيد على الورق</small><b data-notr>${fm(tot)}</b> <span class="wm">قطعة في هذه الأصناف</span></div><div><small>القابل للبيع فعلاً</small><b class="wok" data-notr>${fm(live)}</b> <span class="wm">قطعة في المقاسات المطلوبة</span></div><div><small>واقف في مقاسات لا تُطلب</small><b class="wz0" data-notr>${fm(dead)}</b> <span class="wm">قطعة</span></div></div>`+
  `<div class="wsn-lg"><span><i class="c1"></i><span>عمود بارز = مقاس مطلوب</span></span><span><i class="c2"></i><span>عمود باهت = مقاس أطراف</span></span><span><i class="x1"></i><span>مطلوب ونفد</span></span><span><i class="w"></i><span>مطلوب وموجود</span></span>${undoB()}</div>`;
 const li=list.map(x=>`<button type="button" class="wsn-li${x.s===S.cs?" on":""}" data-wcs="${x.s}"><span class="r1">${x.s===ON?`<span class="st" data-notr>★</span>`:""}<span class="nm" data-notr>${esc(bn(x.s))}</span><span class="cd" data-notr>${esc(D.st[x.s][0])}</span><span class="big r" data-notr>${fm(x.n)}</span></span><span class="r2"><span>واقف</span><span data-notr>${fm(x.dead)}</span><span>من</span><span data-notr>${fm(x.tot)}</span><span>قطعة</span></span></button>`).join("");
 let dt=`<div class="wsn-em"><b>لا تشكيلات مكسورة</b><span>كل الأصناف التي عند الفروع فيها المقاسات المطلوبة بهذه الفلاتر.</span></div>`;
 if(m){let w=0,t=0;V.forEach(g=>g.ps.forEach(p=>{if(p.fr)t+=qOf(p);else w+=qOf(p)}));
  dt=`<div class="wsn-dh"><button type="button" class="wbt wsn-bk" data-wa="nback">→ <span>القائمة</span></button><h3 data-notr>${esc(bn(S.cs))}</h3><div class="wm"><span data-notr>${fm(m.n)}</span> <span>صنفاً تشكيلته مكسورة ·</span> <span data-notr>${fm(m.tot)}</span> <span>قطعة على الورق، منها</span> <span data-notr>${fm(m.dead)}</span> <span>في مقاسات لا تُطلب</span></div>`+
   (ro?"":`<div class="wsn-ac">${cw?`<button type="button" class="wbt wsn-g" data-wa="cvw"${w?"":" disabled"}><span>اعتمد تكملة المستودع ·</span> <span data-notr>${fm(w)}</span> <span>قطعة</span></button>`:""}${ct?`<button type="button" class="wbt p" data-wa="cvt"${t?"":" disabled"}><span>اعتمد التحويلات ·</span> <span data-notr>${fm(t)}</span> <span>قطعة</span></button>`:""}</div>`)+`</div>`+
   V.slice(0,S.nl).map(g=>{const C=g.cells.slice().sort((a,b)=>zs(a.o.z,b.o.z)),mx=Math.max.apply(null,C.map(c=>c.sh))||1,it=I.item(g.c),ed=S.ex===g.k&&!ro&&g.ps.length,by={};g.fix.forEach(x=>{by[x.k]=(by[x.k]||0)+1});const inf=g.fix.find(x=>x.k==="i"),trf=g.fix.find(x=>x.k==="t");
    return `<div class="wsn-it"><div class="who"><span class="wc" data-notr>${esc(g.c)}</span><span class="n" data-notr>${esc(it[0]||"")}</span>${colT(g.l)}</div>`+
     `<div><div class="wcv" data-notr>${C.map(c=>`<span class="wcv-z ${c.core?"c":"n"} ${c.on?"h":c.inc?"h":"e"}"><span class="d"><i style="height:${Math.max(2,Math.round(c.sh/mx*32))}px"></i></span><span class="p">${Math.round(c.sh*100)}%</span><span class="bx"><s>${esc(c.o.z||"—")}</s><b>${fm(c.on)}</b></span></span>`).join("")}</div>${ed?`<div class="wsn-ed">${g.ps.map(p=>`<label><span data-notr>${esc(p.o.z||"—")} ← ${esc(bn(p.fr))}</span><input class="wqty" type="number" min="0" max="${p.frOn}" data-wq="${esc(pkey(p))}" value="${qOf(p)}" aria-label="الكمية"></label>`).join("")}</div>`:""}</div>`+
     `<div class="sol"><span class="ln"><span>عنده</span> ${N(g.tot)} <span>قطعة، تخدم</span> <b class="wz0" data-notr>${Math.round(g.cov*100)}%</b> <span>فقط من الطلب</span></span><span class="wcv-g"><i style="width:${Math.round(g.cov*100)}%"></i></span>`+
     `<span class="ln"><span>ينقصه:</span> ${g.fix.map(x=>`<span class="wcv-p ${x.k}${x.p&&!pOpen(x.p)?" ok":""}" data-notr>${x.p&&!pOpen(x.p)?"✓ ":""}${esc(x.o.z||"—")}</span>`).join("")}</span>`+
     `<span class="ln wm">${[by.w?`<span class="wok"><span>المستودع يكمّل</span> <span data-notr>${by.w}</span></span>`:"",by.t?`<span class="wbl"><span data-notr>${by.t}</span> <span>تحويل من</span> <span data-notr>${esc(bn(trf.fr))}</span></span>`:"",by.i?`<span><span data-notr>${by.i}</span> <span>موجود عند</span> <span data-notr>${esc(bn(inf.fr))}</span> <span>(للعلم)</span></span>`:"",by.x?`<span><span data-notr>${by.x}</span> <span>بلا مصدر</span></span>`:""].filter(Boolean).join(" · ")}</span>`+
     `<span class="ln">${!ro&&g.ps.length?`<button type="button" class="wsn-sb y" data-wcg="${esc(g.k)}">✓ <span>اعتمد</span></button><button type="button" class="wsn-sb" data-wne="${esc(g.k)}">${ed?"تم":"عدّل الكمية"}</button>`:""}<button type="button" class="wsn-sb" data-wck="${esc(g.k)}">تخطَّ</button></span></div></div>`}).join("")+
   (V.length>S.nl?`<button type="button" class="wsa-mr wsn-mr" data-wa="nmore"><span>عرض المزيد</span> (<span data-notr>${fm(V.length-S.nl)}</span>)</button>`:"")}
 const K=W.CV;
 return h+`<div class="wsn-md${S.nop?" open":""}"><div class="wsn-ls"><div class="sc">${li||`<div class="wsn-em"><span>لا تشكيلات مكسورة</span></div>`}</div></div><div class="wsn-dt">${dt}</div></div>`+
  `<details class="wsa-dc"><summary>كيف يُحسب؟</summary>`+note(`<b>كيف يُحسب:</b> <span>لكل لون نحسب نصيب كل مقاس من بيع كل الفروع هذه السنة (الأعمدة فوق الخانات). المقاسات الأعلى نصيباً حتى ${Math.round(K.core*100)}% من بيع اللون = «المطلوبة». الصنف «تشكيلته مكسورة» في الفرع لو عنده ${K.minOn} قطع أو أكثر وباع اللون، والمقاسات الموجودة عنده (أو في الطريق إليه) تخدم أقل من ${Math.round(K.bad*100)}% من الطلب وينقصه مقاسان مطلوبان أو أكثر. الألوان التي باعت أقل من ${K.minT} قطعة هذه السنة لا تدخل.</span> <b>التكملة:</b> <span>لو المقاس الناقص له اقتراح في «نواقص الفروع» أو «التحويلات» يُستعمل نفسه، وإلا تُقترح قطعة واحدة مما بقي في المستودع بعد اقتراحات النواقص. «موجود عند فرع» معلومة فقط بلا اعتماد حتى لا يُستنزف المانح.</span> ${SRC()}.`)+`</details>`}
// شريط الإرسال: ما اعتُمد ينتظر «أرسل للتنفيذ» (نفس الإرسال القديم)
function okBar(){const okN=Object.keys(S.ok).length;if(!okN||!can())return "";const ok=Object.keys(S.ok).map(k=>S.ok[k]),pcs=ok.reduce((t,p)=>t+qOf(p),0),grp={};ok.forEach(p=>{grp[p.fr+">"+p.to]=1});
 return `<div class="wsa-bk"><b><span>المعتمد:</span> <span data-notr>${fm(okN)}</span> <span>سطراً ·</span> <span data-notr>${fm(pcs)}</span> <span>قطعة</span></b><span class="wm">= <span data-notr>${Object.keys(grp).length}</span> <span>أمر (مصدر ← فرع)</span></span><span class="wsp"></span><button type="button" class="wbt" data-wa="unok">إلغاء</button><button type="button" class="wbt p" data-wa="send"${SENDING?" disabled":""}>${SENDING?"جاري الإرسال…":"أرسل للتنفيذ"}</button></div>`}
// خيارات اللون والمقاس تتبع الكود المكتوب
function flOpts(){const c=S.code&&I.byCode[S.code]?I.byCode[S.code]:null;let cl=CL,z=ZS;if(c){const a={},b={};c.forEach(o=>{if(o.l)a[o.l]=1;if(o.z&&(!S.cl||UP(o.l)===UP(S.cl)))b[o.z]=1});cl=Object.keys(a).sort();z=Object.keys(b).sort(zs)}
 if(S.cl&&cl.indexOf(S.cl)<0)cl=[S.cl].concat(cl);if(S.z&&z.indexOf(S.z)<0)z=[S.z].concat(z);return {cl,z}}
// ما أُرسل من قبل (من هنا أو من «المخزون الآن»): نفس سجل تحليل المخزون
const sentK=(c,l,z,s)=>[c,l,z,cd3(D.st[s]?D.st[s][1]:"")].join("|");
let SM=null,SMT=0;
function sentMap(){if(SM&&Date.now()-SMT<5000)return SM;let m=new Map();try{const x=A.sent();if(x)x.forEach((v,k)=>{const p=k.split("|");p[0]=String(p[0]).toUpperCase();m.set(p.join("|"),v)})}catch(e){}SM=m;SMT=Date.now();return m}
async function send(){
 if(SENDING||!can())return;const ok=Object.keys(S.ok).map(k=>S.ok[k]).filter(Boolean);if(!ok.length)return;
 const G=new Map();ok.forEach(p=>{const q=qOf(p);if(!(q>0)){delete S.ok[pkey(p)];return}const kk=D.kk[p.o.k];if(!kk)return;const ki=A.data.ki.get(kk.join(A.sep));if(ki===undefined)return;
  const gk=(p.fr||"wh")+">"+p.to;let g=G.get(gk);if(!g){g={t:p.fr?"tr":"wh",to:D.st[p.to][1],L:[],keys:[]};if(p.fr)g.fr=D.st[p.fr][1];G.set(gk,g)}g.L.push({ki,q});g.keys.push(pkey(p))});
 const P=[...G.values()];if(!P.length){toast("لا كميات للإرسال");return}
 if(P.some(g=>g.t==="wh")&&!A.X.dispatch||P.some(g=>g.t==="tr")&&!A.X.transfer){toast("ليس لديك صلاحية هذا النوع");return}
 SENDING=true;draw();let done=[];try{done=await A.send(P)||[]}catch(e){done=[]}SENDING=false;
 done.forEach(i=>{const g=P[i];if(g)g.keys.forEach(k=>{delete S.ok[k];delete S.qx[k]})});SM=null;
 if(done.length)toast("✓ أُرسل "+done.length+" من "+P.length);draw()}

/* ===== (v532) صفحات القرار: «نواقص الفروع» و«تحليل صنف» (اختيار محمد من المعاينة، 22 ديسمبر) =====
   الحساب كله من wsacore.js (plan/shortages/dist/rate)؛ هنا عرض واعتماد فقط بنفس S.ok وشريط «أرسل للتنفيذ» و send().
   «المؤثر» = مقاس يبيع منه الفرع قطعة أو أكثر في 30 يوماً · البيع الضائع = معدل بيع المقاس × 30 لما رصيده صفر (تقدير). */
const HOT=1;let DCC=null;
function dcAll(){if(DCC&&DCC.I===I)return DCC.R;const non={};W.plan(I).none.forEach(x=>{non[x.o.k+"#"+x.s]=x.q});
 const R=W.shortages(I,{}).rows.map(r=>{const o=I.cells[r.c+"|"+UP(r.l)+"|"+UP(r.z)];let co=0;for(let j=1;j<I.NS;j++)if(j!==r.s)co+=nz(o.on[j]);return {s:r.s,c:r.c,nm:r.nm,l:r.l,z:r.z,o,on:r.on,wh:r.wh,inc:r.inc,m:W.rate(I,o,r.s)*30,sg:r.sg,buy:non[o.k+"#"+r.s]||0,co}});
 DCC={I,R};return R}
// السطور الظاهرة: ما اعتُمد أو أُرسل يخرج، وما يحتاج شراء يبقى
function dcRows(){const f=fl0();return dcAll().filter(r=>(!S.dh||r.m>=HOT)&&W.okF(I,r.o,f)).map(r=>{const g=r.sg.filter(pOpen);return Object.assign({},r,{g,gone:r.sg.length>0&&!g.length&&!r.buy})}).filter(r=>!r.gone)}
const dLost=a=>a.reduce((t,r)=>t+(r.on?0:r.m),0),dSum=(a,f)=>a.reduce((t,r)=>t+r.g.reduce((x,p)=>x+(f(p)?qOf(p):0),0),0),dItm=a=>{const m={};a.forEach(r=>{m[r.c]=1});return Object.keys(m).length};
const cnT=(v,one,two,few,many)=>v===1?`<span>${one}</span>`:v===2?`<span>${two}</span>`:`${N(v)} <span>${v%100>=3&&v%100<=10?few:many}</span>`;
const cSz=v=>cnT(v,"مقاس واحد","مقاسان","مقاسات","مقاساً"),cIt=v=>cnT(v,"صنف واحد","صنفان","أصناف","صنفاً"),cBr=v=>cnT(v,"فرع واحد","فرعان","فروع","فرعاً"),cPc=v=>cnT(v,"قطعة واحدة","قطعتان","قطع","قطعة");
const inDc=(r,d)=>d==="wh"?r.g.some(p=>!p.fr):d==="br"?r.g.some(p=>p.fr):d==="buy"?r.buy>0:!r.sg.length&&!r.buy;
const DCD=[["wh","أرسل من المستودع"],["br","حوّل من فرع آخر"],["buy","يحتاج شراء"],["way","في الطريق إليه"]];
function dcGroups(a){const M={},out=[];a.forEach(r=>{const k=r.s+"#"+r.o.cl;let g=M[k];if(!g){g=M[k]={k,s:r.s,c:r.c,nm:r.nm,l:r.l,cl:r.o.cl,r:[],m:0,t:0,ps:[]};out.push(g)}g.r.push(r);g.t+=r.m;if(!r.on)g.m+=r.m;g.ps=g.ps.concat(r.g)});
 return out.sort((x,y)=>y.m-x.m||y.t-x.t)}
const dcPs=g=>g.ps.filter(p=>(S.dd==="wh"?!p.fr:S.dd==="br"?p.fr>0:true)&&(p.fr?A.X.transfer:A.X.dispatch));
function dcView(){const all=dcRows(),ON=onl(),by={},it={};all.forEach(r=>{const b=by[r.s]||(by[r.s]={s:r.s,n:0,m:0});b.n++;const x=it[r.c]||(it[r.c]={c:r.c,nm:r.nm,b:{},m:0});x.b[r.s]=1;if(!r.on){b.m+=r.m;x.m+=r.m}});
 const L=Object.keys(by).map(k=>by[k]).sort((a,b)=>(b.s===ON?1:0)-(a.s===ON?1:0)||b.m-a.m),T=Object.keys(it).map(k=>it[k]).sort((a,b)=>b.m-a.m);
 let sel=S.br||(S.nsel==null?(by[ON]?ON:L.length?L[0].s:0):+S.nsel);if(sel&&!by[sel]&&!S.br)sel=L.length?L[0].s:0;
 const a=sel?all.filter(r=>r.s===sel):all,v=S.dd?a.filter(r=>inDc(r,S.dd)):a,G=dcGroups(v);return {all,L,T,sel,a,v,G,ON}}
const dcPick=X=>X.G.filter(g=>!S.off[g.k]).map(g=>({g,ps:dcPs(g)})).filter(x=>x.ps.length);
function dcSay(g){const by={};let ks=[],buy=0,way=0;g.r.forEach(r=>{buy+=r.buy;if(inDc(r,"way"))way+=r.inc});g.ps.forEach(p=>{if(by[p.fr]===undefined){by[p.fr]=0;ks.push(p.fr)}by[p.fr]+=qOf(p)});ks.sort((a,b)=>a-b);
 const fr=ks.filter(f=>f>0).sort((a,b)=>by[b]-by[a]);if(fr.length>2)ks=ks.filter(f=>!f);
 return ks.map(f=>f?`<b class="wdc-tr"><span>حوّل</span> ${N(by[f])} <span>من</span> <span data-notr>${esc(bn(f))}</span></b>`:`<b class="wh"><span>أرسل</span> ${N(by[f])} <span>من المستودع</span></b>`).join("")+(fr.length>2?`<b class="wdc-tr"><span>حوّل</span> ${N(fr.reduce((t,f)=>t+by[f],0))} <span>من</span> ${N(fr.length)} <span>${fr.length>10?"فرعاً":"فروع"}</span></b><small data-notr>${fr.slice(0,3).map(f=>esc(bn(f))+" "+fm(by[f])).join("، ")}${fr.length>3?"…":""}</small>`:"")+
  (buy?`<b class="by"><span>اشترِ</span> ${N(buy)}</b><small>${g.r.some(r=>r.buy&&r.wh>0&&!r.sg.some(p=>!p.fr))?"رصيد المستودع خُصّص لفرع أسرع بيعاً":g.r.some(r=>r.buy&&r.co>0)?"الموجود عند الفروع بقدر بيعها":"لا يوجد عند أي فرع"}</small>`:"")+(way?`<b class="wy">${N(way)} <span>في الطريق إليه</span></b>`:"")}
function tSh(){const X=dcView(),it=S.nm==="it",ro=!can(),mxB=Math.max.apply(null,[1].concat(X.L.map(b=>b.m))),mxT=X.T.length?Math.max(1,X.T[0].m):1;
 const bar=(m,mx)=>`<span class="wsn-b3 wdc-b"><i style="width:${Math.round(m/mx*100)}%"></i></span>`;
 const li=it?X.T.slice(0,150).map(x=>`<button type="button" class="wsn-li" data-wgo="lk" data-wc="${esc(x.c)}"><span class="r1"><span class="nm" data-notr>${esc(x.c)}</span><span class="cd wdc-cd" data-notr>${esc(x.nm||"")}</span><span class="big r" data-notr>${fm(x.m)}</span></span><span class="r2"><span>ناقص في</span> ${cBr(Object.keys(x.b).length)}</span>${bar(x.m,mxT)}</button>`).join("")
  :`<button type="button" class="wsn-li${X.sel?"":" on"}" data-wns="0"><span class="r1"><span class="nm">كل الفروع</span><span class="big" data-notr>${fm(X.L.reduce((t,b)=>t+b.m,0))}</span></span></button>`+X.L.map(b=>`<button type="button" class="wsn-li${b.s===X.sel?" on":""}" data-wns="${b.s}"><span class="r1">${b.s===X.ON?`<span class="st" data-notr>★</span>`:""}<span class="nm" data-notr>${esc(bn(b.s))}</span><span class="cd wdc-cd" data-notr>${esc(D.st[b.s][0])}</span><span class="big r" data-notr>${fm(b.m)}</span></span>${bar(b.m,mxB)}</button>`).join("");
 const a=X.a,nm=X.sel?`<span data-notr>${esc(bn(X.sel))}</span>`:"<span>كل الفروع</span>",pk=dcPick(X),pq=pk.reduce((t,x)=>t+x.ps.reduce((z,p)=>z+qOf(p),0),0),n0=dcAll().filter(r=>(!X.sel||r.s===X.sel)&&W.okF(I,r.o,fl0())).length;
 let h=`<section class="wsa-cd wdc"><header class="wdc-h"><button type="button" class="wbt wsn-bk" data-wa="nback">→ <span>القائمة</span></button><div class="t"><h3>${nm}${a.length?`<span>: ينقصه</span> ${cSz(a.length)} <span>في</span> ${cIt(dItm(a))}`:"<span>: لا نواقص بهذه الفلاتر</span>"}</h3><p>${a.length?`<span>تقدير البيع الضائع:</span> <b class="wz0">${N(dLost(a))} <span>قطعة في الشهر.</span></b> `:""}<span>${S.dh?"يظهر المؤثر فقط: مقاس يبيع منه الفرع قطعة أو أكثر شهرياً.":"يظهر كل مقاس ناقص حتى قليل البيع."}</span></p></div>`+
  `<div class="wsn-sg wdc-tg"><button type="button" data-wdt="1" class="${S.dh?"on":""}">المؤثر فقط</button><button type="button" data-wdt="0" class="${S.dh?"":"on"}"><span>كل النواقص</span> <span data-notr>${fm(n0)}</span></button></div></header>`+
  `<div class="wdc-c">${DCD.map(d=>{const x=a.filter(r=>inDc(r,d[0])),q=d[0]==="wh"?dSum(a,p=>!p.fr):d[0]==="br"?dSum(a,p=>p.fr>0):x.reduce((t,r)=>t+(d[0]==="buy"?r.buy:r.inc),0);return `<button type="button" data-wdd="${d[0]}" class="k${d[0]}${S.dd===d[0]?" on":""}" aria-pressed="${S.dd===d[0]?"true":"false"}"><span class="n">${d[1]}</span><b data-notr>${fm(q)}</b><small><span>قطعة</span> · ${cIt(dItm(x))}</small></button>`}).join("")}</div>`;
 if(!ro&&X.G.length)h+=`<div class="wdc-a">${X.sel?`<button type="button" class="wbt p" data-wa="dcok"${pq?"":" disabled"}><span>اعتماد المختار ·</span> <span data-notr>${fm(pq)}</span> <span>قطعة</span></button><span class="wm"><span>في</span> ${cIt(pk.length)}<span>، ولا يُرسل شيء قبل الضغط على «أرسل للتنفيذ».</span></span>`:`<span class="wm">اختر فرعاً من القائمة لاعتماد طلبه.</span>`}${undoB()}</div>`;
 h+=X.G.length?`<div class="wdc-l"><div class="wdc-r wdc-hd"><span></span><span>الصنف</span><span>المقاسات الناقصة</span><span>البيع الضائع شهرياً</span><span>القرار</span></div>`+X.G.slice(0,S.nl).map(g=>{const fill={},need={};g.r.forEach(r=>{const z=UP(r.z);need[z]=1;const q=r.g.reduce((t,p)=>t+qOf(p),0);fill[z]=q?{k:r.g[0].fr?"t":"w",q}:{k:"x",q:0}});const ck=!ro&&X.sel&&dcPs(g).length,ed=S.ex===g.k&&!ro&&g.ps.length;
   return `<div class="wdc-r"><span class="ck">${ck?`<input type="checkbox" data-wdk="${esc(g.k)}"${S.off[g.k]?"":" checked"} aria-label="اختيار الصنف">`:""}</span><div class="who"><button type="button" class="wlnk wc" data-wgo="lk" data-wc="${esc(g.c)}" data-wb="${g.s}" title="تحليل الصنف على كل الفروع" data-notr>${esc(g.c)}</button><span class="n" data-notr>${esc(g.nm||"")}</span>${colT(g.l)}${X.sel?"":` <small data-notr>${esc(bn(g.s))}</small>`}</div>`+
    `<div class="rl">${rail(g.cl,g.s,fill,need,2)}${ed?`<div class="wsn-ed">${g.ps.map(p=>`<label><span data-notr>${esc(p.o.z||"—")} ← ${esc(p.fr?bn(p.fr):bn(0))}</span><input class="wqty" type="number" min="0" max="${p.frOn}" data-wq="${esc(pkey(p))}" value="${qOf(p)}" aria-label="الكمية"></label>`).join("")}</div>`:""}</div>`+
    `<div class="ls"><b data-notr>${g.m>=.5?fm(g.m):g.m>0?"&lt;1":"0"}</b> <small>قطعة ضائعة</small></div><div class="dc">${dcSay(g)}${!ro&&g.ps.length?`<button type="button" class="wsn-sb" data-wne="${esc(g.k)}">${ed?"تم":"عدّل الكمية"}</button>`:""}</div></div>`}).join("")+(X.G.length>S.nl?`<button type="button" class="wsa-mr" data-wa="nmore"><span>عرض المزيد</span> (<span data-notr>${fm(X.G.length-S.nl)}</span>)</button>`:"")+`</div>`:(Object.keys(S.ok).length?`<div class="wsn-em"><b>اعتُمد كل المقترح هنا</b><span>اضغط «أرسل للتنفيذ» في الشريط أسفل الشاشة.</span></div>`:`<div class="wsn-em"><b>لا شيء هنا</b><span>غيّر الفرع أو القرار أو الفلاتر.</span></div>`);
 h+="</section>";
 return `<div class="wsn-md${S.nop?" open":""}"><div class="wsn-ls"><div class="wsn-sg"><button type="button" class="${it?"":"on"}" data-wnm="br">حسب الفرع</button><button type="button" class="${it?"on":""}" data-wnm="it">حسب الصنف</button></div><p class="wdc-n">${it?"الأكثر بيعاً ضائعاً في كل الفروع، اضغط لتحليل الصنف":"الرقم = قطع البيع الضائعة شهرياً (تقدير)"}</p><div class="wdc-sc">${X.L.length?li:`<div class="wsn-em"><span>لا نواقص بهذه الفلاتر</span></div>`}</div></div><div class="wsn-dt">${h}</div></div>`+
  `<details class="wsa-dc"><summary>كيف يُحسب؟</summary>`+note(`<b>الناقص:</b> <span>مقاس رصيده صفر أو قطعة واحدة في فرع باع هذا اللون آخر ${OP.win} يوماً، أو نفد عنده من فترة وما زالت فروع أخرى تبيعه.</span> <b>الكمية:</b> <span>بيع الفرع اليومي × ${OP.cov} يوماً (قطعتان على الأقل) ناقص رصيده وما في الطريق.</span> <b>المصدر:</b> <span>المستودع يرسل ما عنده أولاً، والباقي يُحوَّل من الفروع صاحبة الفائض، ويبقى لكل فرع مانح 3 قطع أو بيع ${OP.hi} يوماً.</span> <b>يحتاج شراء:</b> <span>ما لا يغطيه المستودع ولا فائض الفروع، ولا تُخصم منه أوامر الشراء المفتوحة.</span> <span>السندات الأقدم من ${OP.stale} يوماً لا تُحسب في الطريق:</span> ${N(I.stale.length)} <span>سطراً.</span> ${SRC()}.`)+`</details>`}
function dcTop(){const m={};dcAll().forEach(r=>{if(!r.on&&r.m>=HOT)m[r.c]=(m[r.c]||0)+r.m});return Object.keys(m).sort((a,b)=>m[b]-m[a])}
/* ===== 2) تحليل صنف على كل الفروع ===== */
const DKS={z:["نفد","wdz"],m:["ناقص مقاسات","wdm"],x:["زائد","wdx"],d:["راكد","wdd"],k:["متوازن","wdk"]};
function lkCalc(c){const d=W.dist(I,c);if(!d)return null;const L=I.byCode[c],P=d.plan.filter(pOpen),ms=dcAll().filter(r=>r.c===c),ad=(o,k,q)=>{o[k]=(o[k]||0)+q};
 const rows=d.rows.map(r=>{const hot=ms.filter(x=>x.s===r.s&&x.m>=HOT),any=ms.some(x=>x.s===r.s),cov=r.s56>0?r.on/(r.s56/OP.win):null,get={},give={};P.forEach(p=>{if(p.to===r.s)ad(get,p.fr,qOf(p));if(p.fr===r.s)ad(give,p.to,qOf(p))});
  return {s:r.s,on:r.on,y:r.y,s56:r.s56,cov,inc:r.inc,sp:r.sp,hot,get,give,buy:hot.reduce((t,x)=>t+x.buy,0),st:r.on<=0&&(any||r.y>=3)?"z":hot.length?"m":r.on>0&&r.s56<=0?"d":cov>OP.hi&&r.sp>0?"x":"k"}});
 const O={z:0,m:1,x:2,d:3,k:4};rows.sort((a,b)=>(b.s===S.lkB?1:0)-(a.s===S.lkB?1:0)||O[a.st]-O[b.st]||b.s56-a.s56);const sm=f=>rows.reduce((t,r)=>t+f(r),0),q=f=>P.reduce((t,p)=>t+(f(p)?qOf(p):0),0);
 return {c,L,P,rows,wh:d.wh,idle:I.br.filter(s=>!rows.some(r=>r.s===s)),br:sm(r=>nz(r.on)),s56:sm(r=>r.s56),y:sm(r=>r.y),inc:sm(r=>r.inc),wq:q(p=>!p.fr),bq:q(p=>p.fr>0),buy:sm(r=>r.buy),n:k=>rows.filter(r=>k.indexOf(r.st)>=0).length}}
function lkSay(x){const bad=x.n("zm"),over=x.n("xd"),B2=cBr(bad).replace("فرعان","فرعين"),O2=cBr(over).replace("فرعان","فرعين"),S0=[];
 if(!x.rows.length)return ["d","<span>لم يصل إلى أي فرع</span>",x.wh?"<span>كل رصيده في المستودع.</span>":"<span>ولا رصيد له في المستودع.</span>"];
 if(x.wq)S0.push(`<span>أرسل</span> ${N(x.wq)} <span>من المستودع</span>`);if(x.bq)S0.push(`<span>حوّل</span> ${N(x.bq)} <span>بين الفروع</span>`);if(x.buy)S0.push(`<span>اشترِ</span> ${N(x.buy)} <span>لا فائض منها عند أحد</span>`);const go=S0.length?`<span>الحل:</span> ${S0.join(" · ")}`:"<span>لا يحتاج إجراءً الآن.</span>";
 if(!bad)return over?["x",`<span>متوفر في كل فرع يبيعه، وزائد في</span> ${O2}`,go]:["k","<span>متوزع جيداً على فروعه</span>",go];
 return [x.wq+x.bq?"m":"z",(x.wq+x.bq?"<span>غير متوزع جيداً: ناقص في</span> ":"<span>ناقص في</span> ")+B2+(over?` <span>وزائد في</span> ${O2}`:""),go]}
const lkBal=c=>c==null?`<span class="wm">لا يبيعه</span>`:`<span class="wdc-bl"><i class="${c<14?"r":c<=60?"g":"b"}" style="inset-inline-start:${Math.min(96,c/120*100)}%"></i></span> <b data-notr>${c>999?"+999":fm(c)}</b>`;
const lkFrom=(o,t,k)=>{const a=Object.keys(o).sort((x,y)=>o[y]-o[x]),q=a.reduce((n,x)=>n+o[x],0);return a.length?`<div><b class="${k}"><span>${t}</span> ${N(q)}</b> <small><span data-notr>${a.slice(0,2).map(s=>esc(bn(+s))+" "+fm(o[s])).join("، ")}</span>${a.length>2?" <span>وغيرها</span>":""}</small></div>`:""};
function lkCols(x){const M={},out=[];x.L.forEach(o=>{const l=UP(o.l);let c=M[l];if(!c){c=M[l]={l,nm:o.l,o:[],h:0,y:0};out.push(c)}c.o.push(o);c.y+=o.ytd.reduce((t,v,i)=>t+(i?nz(v):0),0)});x.rows.forEach(r=>r.hot.forEach(h=>{M[UP(h.l)].h++}));return out.sort((a,b)=>b.h-a.h||b.y-a.y)}
function vLk(){const top=dcTop(),c=S.lkC||top[0]||"",L=c?I.byCode[c]:null;
 let h=head("تحليل صنف","هل هو متوزع جيداً؟ وأين ينقص، ومن أين يُغطّى؟")+`<form class="wsa-fl" data-wf="lk"><label class="wsn-fc wdc-q"><span>الكود أو الاسم</span><input class="wcd" id="wsa-lkc" autocomplete="off" value="${esc(S.lkC)}" placeholder="31002 أو KASHMIR"><div class="wdc-sg"></div></label><label><span>الفرع</span><select id="wsa-lkb">${brOpts(S.lkB,"كل الفروع")}</select></label><span class="wsp"><button class="wbt p">بحث</button>${L?`<button class="wbt" type="button" data-wa="xl">⬇ Excel</button>`:""}</span>${top.length?`<div class="wdc-tp"><span>الأكثر بيعاً ضائعاً الآن:</span>${top.slice(0,8).map(k=>`<button type="button" class="${k===c?"on":""}" data-wlk="${esc(k)}" title="${esc(I.item(k)[0])}" data-notr>${esc(k)}</button>`).join("")}</div>`:""}</form>`;
 if(!c)return h+`<div class="wsn-em"><b>اكتب كود الصنف أو اسمه</b><span>ترى وضعه في كل فرع والمطلوب عمله.</span></div>`;
 if(!L){const near=Object.keys(I.byCode).filter(x=>x.indexOf(c)===0).slice(0,10);
  return h+`<div class="wsn-em"><b><span>لا يوجد كود</span> <span data-notr>${esc(c)}</span></b><span>${near.length?"أقرب الأكواد:":"تأكد من الرقم أو اكتب الاسم."}</span>${near.length?`<div class="wiq-nr">${near.map(x=>`<button type="button" class="wbt" data-wlk="${esc(x)}" data-notr>${esc(x)}</button>`).join("")}</div>`:""}</div>`}
 const x=lkCalc(c),V=lkSay(x),it=I.item(c),ro=!can(),pk=x.P.filter(p=>p.fr?A.X.transfer:A.X.dispatch),pq=pk.reduce((t,p)=>t+qOf(p),0),cov=x.s56>0?(x.br+x.wh)/(x.s56/OP.win):null;
 h+=`<section class="wsa-cd wdc-v s${V[0]}"><div class="t"><div><b class="wc" data-notr>${esc(c)}</b> <span data-notr>${esc(it[0]||"")}</span> <span class="wm" data-notr>${esc(it[1]||"")}</span></div><h3>${V[1]}</h3><p>${V[2]}</p></div><dl><div><dt>المستودع</dt><dd data-notr>${fm(x.wh)}</dd></div><div><dt>عند الفروع</dt><dd data-notr>${fm(x.br)}</dd></div><div><dt><span>باع آخر</span> <span data-notr>${OP.win}</span> <span>يوماً</span></dt><dd data-notr>${fm(x.s56)}</dd></div><div><dt>يكفي (يوماً)</dt><dd data-notr>${cov==null?"—":fm(cov)}</dd></div>${x.inc?`<div><dt>في الطريق</dt><dd data-notr>${fm(x.inc)}</dd></div>`:""}</dl>${ro?"":`<button type="button" class="wbt p" data-wa="lkok"${pq?"":" disabled"}><span>اعتماد التوزيع المقترح ·</span> <span data-notr>${fm(pq)}</span> <span>قطعة</span></button>`}</section>`;
 const F=[["","الكل",x.rows.length],["zm","ناقص",x.n("zm")],["xd","زائد أو راكد",x.n("xd")],["k","متوازن",x.n("k")]],rs=x.rows.filter(r=>!S.lkF||S.lkF.indexOf(r.st)>=0);
 h+=`<div class="wdc-g"><section class="wsa-cd"><h3><span>وضعه في كل فرع</span> ${F.map(f=>`<button type="button" class="wdc-f${S.lkF===f[0]?" on":""}" data-wdf="${f[0]}"><span>${f[1]}</span> <span data-notr>${fm(f[2])}</span></button>`).join("")}</h3><div class="wsa-sc"><table class="wsa-t wdc-t"><thead><tr><th>الفرع</th><th>الحالة</th><th>القرار</th><th class="wcen">الرصيد</th><th class="wcen"><span>باع</span> <span data-notr>${OP.win}</span> <span>يوماً</span></th><th title="المنطقة المظللة من 14 إلى 60 يوماً هي المضبوطة">يكفي كم يوماً</th><th class="wcen">زائد عنده</th><th class="wcen">بيع السنة</th></tr></thead><tbody>`+
  rs.map(r=>`<tr class="${r.s===S.lkB?"sel":""}"><td><b data-notr>${esc(bn(r.s))}</b></td><td><span class="wds ${DKS[r.st][1]}">${DKS[r.st][0]}</span>${r.hot.length?`<small class="wdc-hn" title="${esc(r.hot.map(m=>(m.l||"")+" "+(m.z||"")).join("، "))}">${cSz(r.hot.length)}</small>`:""}</td><td class="dc">${lkFrom(r.get,"يستلم","wh")+lkFrom(r.give,"يعطي","wdc-tr")+(r.buy?`<div><b class="by"><span>يحتاج شراء</span> ${N(r.buy)}</b></div>`:"")+(r.inc?`<div><small><span>في الطريق إليه</span> ${N(r.inc)}</small></div>`:"")||`<span class="wm">لا شيء</span>`}</td><td class="wcen">${N(r.on,r.on?"":"wz0")}</td><td class="wcen">${N(r.s56)}</td><td>${lkBal(r.cov)}</td><td class="wcen">${r.sp?N(r.sp):`<span class="wm">–</span>`}</td><td class="wcen wm">${N(r.y)}</td></tr>`).join("")+`</tbody></table></div>${x.idle.length?`<div class="wsa-nt"><b>لم يصل إلى:</b> <span data-notr>${x.idle.map(s=>esc(bn(s))).join("، ")}</span></div>`:""}</section>`;
 const CL=lkCols(x),cu=S.lkL==="*"?null:CL.find(k=>k.l===S.lkL)||CL[0],O=cu?cu.o:x.L,Z=[];O.forEach(o=>{const z=UP(o.z);if(Z.indexOf(z)<0)Z.push(z)});Z.sort(zs);const hot={};x.rows.forEach(r=>r.hot.forEach(m=>{if(!cu||UP(m.l)===cu.l)hot[r.s+"|"+UP(m.z)]=1}));
 const at=(s,z)=>O.reduce((t,o)=>UP(o.z)===z?t+nz(o.on[s]):t,0),kp=(s,z)=>O.reduce((t,o)=>UP(o.z)===z&&nz(o.on[s])>3?t+nz(nz(o.on[s])-Math.max(3,Math.ceil(W.rate(I,o,s)*OP.hi))):t,0),ys=s=>O.reduce((t,o)=>t+nz(o.ytd[s]),0),tt=s=>Z.reduce((t,z)=>t+at(s,z),0),RS=I.br.filter(s=>tt(s)||ys(s)).sort((a,b)=>(b===S.lkB?1:0)-(a===S.lkB?1:0)||ys(b)-ys(a));
 h+=`<section class="wsa-cd"><h3>المقاسات</h3><div class="wsa-ch wdc-cl">${CL.map(k=>`<button type="button" data-wlkl="${esc(k.l)}" class="${cu===k?"on":""}"><span data-notr>${esc(k.nm||"—")}</span>${k.h?`<em title="مقاسات ناقصة في الفروع" data-notr>${fm(k.h)}</em>`:""}</button>`).join("")}${CL.length>1?`<button type="button" data-wlkl="*" class="${cu?"":"on"}">كل الألوان</button>`:""}</div><div class="wsa-sc"><table class="wsa-t wdc-m"><thead><tr><th>المخزن</th>${Z.map(z=>`<th class="wcen" data-notr>${esc(z||"—")}</th>`).join("")}<th class="wcen">الإجمالي</th></tr></thead><tbody><tr class="whr"><td>المستودع</td>${Z.map(z=>`<td class="wcen">${N(at(0,z))}</td>`).join("")}<td class="wcen">${N(tt(0))}</td></tr>`+
  RS.map(s=>`<tr class="${s===S.lkB?"sel":""}"><td data-notr>${esc(bn(s))}</td>${Z.map(z=>{const v=at(s,z),k=hot[s+"|"+z]?"hm":v&&kp(s,z)?"hx":v?"":"z";return `<td class="wcen ${k}" data-notr>${v||k==="hm"?fm(v):"·"}</td>`}).join("")}<td class="wcen"><b>${N(tt(s))}</b></td></tr>`).join("")+`</tbody></table></div><div class="wsa-nt wdc-lg"><span><i class="hm"></i><span>ناقص ويُباع</span></span><span><i class="hx"></i><span>زائد عن بيع</span> <span data-notr>${OP.hi}</span> <span>يوماً</span></span></div></section></div>`;
 return h+`<details class="wsa-dc"><summary>كيف يُحسب؟</summary>`+note(`<b>نفد</b> <span>= رصيده صفر وكان يبيعه.</span> <b>ناقص مقاسات</b> <span>= مقاس يبيع منه الفرع قطعة أو أكثر شهرياً ورصيده صفر أو قطعة.</span> <b>زائد</b> <span>= يكفي أكثر من ${OP.hi} يوماً وفوق حاجته.</span> <b>راكد</b> <span>= عنده رصيد ولم يبع منه آخر ${OP.win} يوماً.</span> ${SRC()}.`)+`</details>`+okBar()}

/* ===== 3) الاستلامات (نفس حساب «استلامات الفروع» v484: تحويلات النظام آخر 110 أيام + السندات الحية) ===== */
function rcCalc(){const R=A.ndt&&!A.ndt.err?A.ndt.rows||[]:[],P=A.slp&&A.slp.rows||[],td=D.td,from=W.addD(td,-(+S.rp-1)),whc=cd3(A.wh),bset=new Set(I.br.map(s=>D.st[s][0]));
 const stc=S.rbr?D.st[S.rbr][0]:"",isB=s=>{const k=cd3(s);return k!==whc&&bset.has(k)},okC=c=>!S.rcode||String(c||"").toUpperCase().indexOf(S.rcode.toUpperCase())===0;
 const G=new Map(),Pd=new Map(),by=new Map();let pcs=0,wh=0,br=0,short=0,pp=0;const codes=new Set();
 for(const r of R){if(+r.st!==4||!(+r.rcvd>0))continue;const d=String(r.rday||"").slice(0,10);if(!d||d<from||d>td)continue;if(!isB(r.to)||(stc&&cd3(r.to)!==stc)||!okC(r.code))continue;
  const k=[d,r.from,r.to,r.code,r.color,r.size].join("|");let x=G.get(k);if(!x){x={d,fr:String(r.from||""),to:String(r.to||""),c:String(r.code||""),cl:String(r.color||""),z:String(r.size||""),q:0,s:0};G.set(k,x)}x.q+=+r.rcvd||0;x.s+=+r.sent||0}
 const L=[...G.values()];for(const x of L){pcs+=x.q;codes.add(x.c);if(cd3(x.fr)===whc)wh+=x.q;else br+=x.q;if(x.s>x.q)short++;by.set(cd3(x.to),(by.get(cd3(x.to))||0)+x.q)}
 L.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(a.to<b.to?-1:a.to>b.to?1:(a.c<b.c?-1:a.c>b.c?1:0)));
 for(const r of P){const q=+r.qty||0;if(!(q>0)||!isB(r.to)||(stc&&cd3(r.to)!==stc)||!okC(r.code))continue;const k=[r.slip||r.day,r.from,r.to,r.code,r.color,r.size].join("|");let x=Pd.get(k);if(!x){x={d:String(r.day||"").slice(0,10),no:String(r.slip||""),fr:String(r.from||""),to:String(r.to||""),c:String(r.code||""),cl:String(r.color||""),z:String(r.size||""),q:0};Pd.set(k,x)}x.q+=q;pp+=q}
 const PL=[...Pd.values()].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
 return {from,to:td,L,PL,pcs,wh,br,short,pp,codes:codes.size,by}}
const stN=s=>{const k=cd3(s);if(k===cd3(A.wh))return "المستودع";const i=D.st.findIndex(x=>x[0]===k);return i>=0?D.st[i][2]:String(s||"")};
function vRc(){const R=rcCalc(),E=A.ndt&&A.ndt.err;let h=head("الاستلامات","ما استلمته الفروع من المستودع ومن فروع أخرى، وما لم يُستلم بعد");
 h+=`<form class="wsa-fl" data-wf="rc"><label><span>الفرع</span><select id="wsa-rbr">${brOpts(S.rbr,"كل الفروع")}</select></label><label><span>الفترة</span><select id="wsa-rp">${opts1([["7","آخر 7 أيام"],["30","آخر 30 يوماً"],["90","آخر 90 يوماً"]],S.rp)}</select></label><label><span>كود الصنف</span><input class="wcd" id="wsa-rcode" value="${esc(S.rcode)}" inputmode="numeric" autocomplete="off"></label><span class="wsp"><button class="wbt" type="button" data-wa="rclr">مسح</button><button class="wbt" type="button" data-wa="xl">⬇ Excel</button></span></form>`;
 if(E)return h+`<div class="wsa-cd">${note("تعذّر تحميل تحويلات الفروع الآن. تأكد من الإنترنت وأعد فتح الصفحة.")}</div>`;
 const old=R.PL.filter(x=>W.ageD(x.d,D.td)>3).length;
 h+=`<div class="wsa-k"><div><small>قطعة استُلمت</small><b data-notr>${fm(R.pcs)}</b><div class="wsub"><span>من المستودع</span> ${N(R.wh)} · <span>من فروع أخرى</span> ${N(R.br)}</div></div><div><small>استُلم أقل من المرسل</small><b data-notr>${fm(R.short)}</b><div class="wsub">سطراً</div></div><div><small>لم يُستلم بعد</small><b data-notr>${fm(R.pp)}</b><div class="wsub"><span>قطعة في</span> ${N(R.PL.length)} <span>سطراً ·</span> ${N(old)} <span>أقدم من 3 أيام</span></div></div></div>`;
 h+=`<div class="wsa-tb">${[["rc","ما استُلم",R.L.length],["sh","استُلم أقل من المرسل",R.short],["pd","لم يُستلم بعد",R.PL.length]].map(x=>`<button type="button" data-wrt="${x[0]}" class="${S.rtab===x[0]?"on":""}"><span>${x[1]}</span><b data-notr>${fm(x[2])}</b></button>`).join("")}</div>`;
 if(S.rtab==="pd"){const L=R.PL;h+=`<div class="wsa-cd"><h3>لم يُستلم بعد <span class="wm">السندات تتحدّث كل دقيقة من النظام.</span></h3><div class="wsa-sc"><table class="wsa-t"><thead><tr><th>السند</th><th>خرج في</th><th>منذ</th><th>من</th><th>إلى</th><th>الكود</th><th class="whm">الصنف</th><th>اللون</th><th>المقاس</th><th>الكمية</th></tr></thead><tbody>`+
  L.slice(0,S.lim).map(x=>{const a=W.ageD(x.d,D.td);return `<tr><td class="wn" data-notr>${esc(x.no||"—")}</td><td class="wn" data-notr>${esc(x.d)}</td><td class="wq">${N(a,a>3?"wz0":a>1?"wz1":"")} <span>يوماً</span></td><td data-notr>${esc(stN(x.fr))}</td><td data-notr><b>${esc(stN(x.to))}</b></td>${rcCode(x)}<td class="wq"><b>${N(x.q)}</b></td></tr>`}).join("")+`</tbody></table></div>`+more(S.lim,L.length)+note(L.length?`<span>«منذ» من تاريخ خروج السند حتى اليوم. الأحمر = أكثر من 3 أيام.</span> ${SRC()}.`:"لا شيء معلّق 🎉")+`</div>`;return h}
 const L=S.rtab==="sh"?R.L.filter(x=>x.s>x.q):R.L;
 h+=`<div class="wsa-cd"><h3>${S.rtab==="sh"?"استُلم أقل من المرسل":"ما استُلم"} <span class="wm"><span data-notr>${R.from}</span> <span>إلى</span> <span data-notr>${R.to}</span></span></h3><div class="wsa-sc"><table class="wsa-t"><thead><tr><th>تاريخ الاستلام</th><th>من</th><th>إلى</th><th>الكود</th><th class="whm">الصنف</th><th>اللون</th><th>المقاس</th><th>المرسل</th><th>المستلم</th></tr></thead><tbody>`+
 L.slice(0,S.lim).map(x=>`<tr><td class="wn" data-notr>${esc(x.d)}</td><td data-notr>${esc(stN(x.fr))}</td><td data-notr><b>${esc(stN(x.to))}</b></td>${rcCode(x)}<td class="wq">${N(x.s)}</td><td class="wq"><b>${N(x.q,x.s>x.q?"wz0":"")}</b></td></tr>`).join("")+`</tbody></table></div>`+more(S.lim,L.length)+
 note(L.length?`<span>من ملف النظام الليلي: استلام اليوم يظهر غداً.</span> ${SRC()}.`:"لا استلامات بهذا الفلتر")+`</div>`;return h}
const rcCode=x=>{const it=I.item(String(x.c).toUpperCase());return `<td class="wc" data-notr>${esc(x.c)}<span class="wsm">${esc(it[0])}</span></td><td class="wnm whm" data-notr>${esc(it[0])}</td><td data-notr>${esc(x.cl||"—")}</td><td class="wn" data-notr>${esc(x.z||"—")}</td>`};

/* ===== 4) المبيعات (بالكميات، من سطور الأيام بالمقاس) ===== */
function per(){const to=D.sTo;let f=S.sf==="all"?D.sFrom:W.addD(to,-(+S.sf-1));if(f<D.sFrom)f=D.sFrom;return {from:f,to}}
/* ===== 4) المبيعات · 5) المشتريات (v498: فلتر الكود واللون والمقاس والفرع، أشرطة تُضغط فتصير فلتراً، وجدول اللون × المقاس للكود) ===== */
// ألوان ومقاسات الكود المكتوب فقط (وإلا الكل)
const fo2=(code,cl)=>{const c=code&&I.byCode[code]?I.byCode[code]:null;if(!c)return {cl:CL,z:ZS,one:0};const a={},b={};c.forEach(o=>{if(o.l)a[o.l]=1;if(o.z&&(!cl||UP(o.l)===UP(cl)))b[o.z]=1});return {cl:Object.keys(a).sort(),z:Object.keys(b).sort(zs),one:1}};
const dl=c=>c==null?"":`<span class="${c>=0?"wup":"wdn"}" data-notr>${c>=0?"▲":"▼"} ${Math.abs(c)}%</span>`;
const hbar=(attr,on,nm,sub,q,mx,tail)=>`<button type="button" class="wsl-r${on?" on":""}" ${attr}><span class="nm">${nm}${sub?` <small>${sub}</small>`:""}</span><span class="tk"><i style="width:${Math.max(1.5,nz(q)/mx*100).toFixed(1)}%"></i></span><b class="wn" data-notr>${fm(q)}</b><span class="tl">${tail||""}</span></button>`;
const perCh=(attr,list,v)=>`<div class="wsa-ch wsl-pr">${list.map(x=>`<button type="button" ${attr}="${x[0]}" class="${String(v)===x[0]?"on":""}">${x[1]}</button>`).join("")}</div>`;
const SFL=[["7","آخر 7 أيام"],["30","آخر 30 يوماً"],["90","آخر 90 يوماً"]],PFL=[["30","آخر 30 يوماً"],["60","آخر 60 يوماً"],["120","آخر 4 أشهر"]],lbl=(L,v)=>(L.find(x=>x[0]===String(v))||L[1])[1];
const emS=(t,d)=>`<div class="wsn-em"><b>${t}</b><span>${d}</span></div>`;
// جدول اللون × المقاس لكود واحد: cz = {"لون|مقاس": كمية}، ex = أعمدة إضافية [[العنوان، دالة(اللون) ← رقم]]
function czTbl(code,cz,selL,selZ,ex){const L=I.byCode[code],cols=[],nm={},zz=[];L.forEach(o=>{const l=UP(o.l),z=UP(o.z);if(cols.indexOf(l)<0){cols.push(l);nm[l]=o.l}if(zz.indexOf(z)<0)zz.push(z)});zz.sort(zs);
 let mx=1;Object.keys(cz).forEach(k=>{if(cz[k]>mx)mx=cz[k]});const sl=selL?UP(selL):"",sz=selZ?UP(selZ):"";
 const rows=cols.map(l=>{let t=0;const tds=zz.map(z=>{const v=cz[l+"|"+z]||0;t+=v;return v?`<td class="wiq-c"><i class="${v<0?"hw":"h"+Math.min(4,1+Math.floor(v/mx*3.999))}" data-notr>${fm(v)}</i></td>`:`<td class="wiq-c z">·</td>`}).join("");return {l,t,tds,x:ex.map(e=>e[1](l))}}).filter(r=>(!sl||r.l===sl)&&(r.t||r.x.some(v=>v))).sort((a,b)=>b.t-a.t);
 if(!rows.length)return "";
 return `<div class="wsa-sc"><table class="wsa-t wiq-t"><thead><tr><th>اللون</th>${zz.map(z=>`<th class="wcen${sz&&sz!==z?" dm":""}" data-notr>${esc(z||"—")}</th>`).join("")}<th class="wcen">الإجمالي</th>${ex.map(e=>`<th class="wcen">${e[0]}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr><td class="nm"><button type="button" class="wlnk" data-wzl="${esc(nm[r.l])}" data-notr>${esc(nm[r.l]||"—")}</button></td>${r.tds}<td class="wq"><b>${N(r.t)}</b></td>${r.x.map(v=>`<td class="wq wm">${N(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}
const onCl=(code,l,s0,s1,z)=>I.byCode[code].reduce((t,o)=>{if(UP(o.l)!==l||(z&&UP(o.z)!==UP(z)))return t;for(let s=s0;s<s1;s++)t+=nz(o.on[s]);return t},0);

function vSal(){const p=per(),f={from:p.from,to:p.to,br:S.sbr,code:S.scode,vn:S.svn,cl:S.scl,z:S.sz},R=W.sales(I,f),RA=S.sbr?W.sales(I,Object.assign({},f,{br:0})):R,O=fo2(S.scode,S.scl);
 const chg=R.prev?Math.round((R.net-R.prev)/Math.abs(R.prev)*100):null,one=!!(S.scode&&I.byCode[S.scode]);let pk=null;R.days.forEach(d=>{if(!pk||d[1]>pk[1])pk=d});
 let h=head("المبيعات","بالكميات: الصافي = المباع − المرتجع");
 h+=`<form class="wsa-fl" data-wf="sal"><label class="wsn-fc"><span>الكود أو الاسم</span><input class="wcd" id="wsa-scode" value="${esc(S.scode)}" placeholder="31002 أو KASHMIR" autocomplete="off"></label><label><span>اللون</span><select id="wsa-scl">${opts(O.cl.map(v=>[v,v]),S.scl,"كل الألوان")}</select></label><label><span>المقاس</span><select id="wsa-sz">${opts(O.z.map(v=>[v,v]),S.sz,"كل المقاسات")}</select></label><label><span>الفرع</span><select id="wsa-sbr">${brOpts(S.sbr,"كل الفروع")}</select></label><label><span>المورد</span><select id="wsa-svn">${opts(VN.map(v=>[v,v]),S.svn,"كل الموردين")}</select></label><span class="wsp"><button class="wbt" type="button" data-wa="sclr">مسح الفلاتر</button><button class="wbt" type="button" data-wa="xl">⬇ Excel</button></span></form>`;
 h+=perCh("data-wsf",SFL,S.sf);
 if(!R.cur.sold&&!R.cur.ret)return h+emS("لا مبيعات بهذه الفلاتر","غيّر الفترة أو امسح الفلاتر.")+`<div class="wsa-cd">${note(SRC()+".")}</div>`;
 h+=`<p class="wsn-say"><span>صافي المبيعات</span> <b data-notr>${fm(R.net)}</b> <span>قطعة في</span> <span>${lbl(SFL,S.sf)}</span>${chg==null?"":`<span>،</span> <b class="${chg>=0?"wup":"wdn"}"><span>${chg>=0?"أعلى بنسبة":"أقل بنسبة"}</span> <span data-notr>${Math.abs(chg)}%</span></b> <span>من الأيام نفسها قبلها</span>`}<span>.</span> <span class="wm"><span>القطع المباعة:</span> <span data-notr>${fm(R.cur.sold)}</span> · <span>القطع المرتجعة:</span> <span data-notr>${fm(R.cur.ret)}</span>${pk&&pk[1]>0?` · <span>أعلى يوم</span> <span data-notr>${pk[0]} (${fm(pk[1])})</span>`:""}</span></p>`;
 if(one){const s0=S.sbr||1,s1=S.sbr?S.sbr+1:I.NS,t=czTbl(S.scode,R.cz,S.scl,S.sz,[[S.sbr?"رصيد الفرع الآن":"رصيد الفروع الآن",l=>onCl(S.scode,l,s0,s1,S.sz)],["المستودع الآن",l=>onCl(S.scode,l,0,1,S.sz)]]);
  if(t)h+=`<div class="wsa-cd"><h3><span class="wc" data-notr>${esc(S.scode)}</span> <span data-notr>${esc(I.item(S.scode)[0]||"")}</span> <span class="wm">المباع حسب اللون والمقاس، والرصيد الآن بجانبه</span></h3>${t}</div>`}
 const mx=Math.max.apply(null,R.days.map(d=>d[1]).concat([1])),Wd=1000,H=120,bw=Wd/Math.max(1,R.days.length);
 h+=`<div class="wsa-cd"><h3>البيع يوماً بيوم <span class="wm">صافي القطع</span></h3><div class="wsa-ch2"><svg viewBox="0 0 ${Wd} ${H}" preserveAspectRatio="none" aria-hidden="true">${R.days.map((d,i)=>{const bh=Math.max(0,d[1])/mx*H;return `<rect class="wsl-b${pk&&d===pk?" pk":""}" x="${(Wd-(i+1)*bw+bw*.12).toFixed(1)}" y="${(H-bh).toFixed(1)}" width="${(bw*.76).toFixed(1)}" height="${bh.toFixed(1)}" rx="2"><title>${d[0]}: ${d[1]}</title></rect>`}).join("")}</svg><div class="wax"><span data-notr>${p.from}</span><span data-notr>${p.to}</span></div></div></div>`;
 const bm=Math.max.apply(null,RA.rank.map(x=>x.q).concat([1])),tm=Math.max.apply(null,R.top.map(x=>x.q).concat([1]));
 h+=`<div class="wsa-g2"><div class="wsa-cd"><h3>الفروع من الأعلى للأقل <span class="wm">اضغط فرعاً ليصير فلتراً</span></h3>${RA.rank.map(x=>hbar(`data-wsb="${x.s}"`,x.s===S.sbr,`<span data-notr>${esc(bn(x.s))}</span>`,"",x.q,bm,dl(x.p?Math.round((x.q-x.p)/Math.abs(x.p)*100):null))).join("")}</div><div class="wsl-col">`;
 if(one){const by={},nm={};I.byCode[S.scode].forEach(o=>{nm[UP(o.l)]=o.l});Object.keys(R.cz).forEach(k=>{const l=k.split("|")[0];by[l]=(by[l]||0)+R.cz[k]});const cl=Object.keys(by).map(l=>({l,q:by[l]})).sort((a,b)=>b.q-a.q),cm=Math.max.apply(null,cl.map(x=>x.q).concat([1]));
  h+=`<div class="wsa-cd"><h3>الألوان من الأعلى للأقل <span class="wm">اضغط لوناً ليصير فلتراً</span></h3>${cl.map(x=>hbar(`data-wzl="${esc(nm[x.l]||x.l)}"`,S.scl&&UP(S.scl)===x.l,`<span data-notr>${esc(nm[x.l]||x.l||"—")}</span>`,"",x.q,cm,"")).join("")}</div>`}
 else{h+=`<div class="wsa-cd"><h3>الأكثر مبيعاً <span class="wm">اضغط صنفاً لترى ألوانه ومقاساته</span></h3>${R.top.slice(0,12).map(x=>hbar(`data-wsc="${esc(x.c)}"`,0,`<span class="wc" data-notr>${esc(x.c)}</span>`,x.nm?`<span data-notr>${esc(x.nm)}</span>`:"",x.q,tm,"")).join("")}</div>`;
  if(R.low.length)h+=`<div class="wsa-cd"><h3>رصيده موجود ولا يُباع <span class="wm"><span>3 قطع أو أكثر في</span> <span data-notr>${S.sbr?esc(bn(S.sbr)):"الفروع"}</span></span></h3><div class="wsa-sc"><table class="wsa-t"><thead><tr><th>الكود</th><th>الصنف</th><th class="wcen">الرصيد الآن</th><th class="wcen">بيع الفترة</th></tr></thead><tbody>${R.low.slice(0,10).map(x=>`<tr><td class="wc"><button type="button" class="wlnk" data-wsc="${esc(x.c)}" data-notr>${esc(x.c)}</button></td><td class="wnm" data-notr>${esc(x.nm)}</td><td class="wq">${N(x.on)}</td><td class="wq">${N(x.q,x.q<=0?"wz0":"")}</td></tr>`).join("")}</tbody></table></div></div>`}
 h+=`</div></div><div class="wsa-cd">${note(`<span>المقارنة = نفس عدد الأيام قبل الفترة مباشرة. الأرقام بالقطع لا بالريال.</span> ${SRC()}.`)}</div>`;
 return h}

function pper(){const to=D.sTo;let f=W.addD(to,-(+S.pf-1));if(f<D.sFrom)f=D.sFrom;return {from:f,to}}
function vPur(){const p=pper(),R=W.purch(I,{from:p.from,to:p.to,vn:S.pvn,code:S.pcode,cl:S.pcl,z:S.pz}),O=fo2(S.pcode,S.pcl),one=!!(S.pcode&&I.byCode[S.pcode]);
 let h=head("المشتريات","ما استلمناه من الموردين فعلاً");
 h+=`<form class="wsa-fl" data-wf="pur"><label class="wsn-fc"><span>الكود أو الاسم</span><input class="wcd" id="wsa-pcode" value="${esc(S.pcode)}" placeholder="31002 أو KASHMIR" autocomplete="off"></label><label><span>اللون</span><select id="wsa-pcl">${opts(O.cl.map(v=>[v,v]),S.pcl,"كل الألوان")}</select></label><label><span>المقاس</span><select id="wsa-pz">${opts(O.z.map(v=>[v,v]),S.pz,"كل المقاسات")}</select></label><label><span>المورد</span><select id="wsa-pvn">${opts(VN.map(v=>[v,v]),S.pvn,"كل الموردين")}</select></label><span class="wsp"><button class="wbt" type="button" data-wa="pclr">مسح الفلاتر</button><button class="wbt" type="button" data-wa="xl">⬇ Excel</button></span></form>`;
 h+=perCh("data-wpf",PFL,S.pf);
 if(!R.tot)return h+emS("لا استلام من الموردين بهذه الفلاتر","غيّر الفترة أو امسح الفلاتر.")+`<div class="wsa-cd">${note(SRC()+".")}</div>`;
 const last=R.log.length?R.log[0].d:"";
 h+=`<p class="wsn-say"><span>المستلم من الموردين:</span> <b data-notr>${fm(R.tot)}</b> <span>قطعة في</span> <span>${lbl(PFL,S.pf)}</span><span>.</span> <span class="wm"><span>الموردون:</span> <span data-notr>${fm(R.vl.length)}</span> · <span>أيام الاستلام:</span> <span data-notr>${fm(R.nv)}</span> · <span>من</span> <span data-notr>${p.from}</span> <span>إلى</span> <span data-notr>${p.to}</span>${last?` · <span>آخر استلام</span> <span data-notr>${last}</span>`:""}</span></p>`;
 if(one){const t=czTbl(S.pcode,R.cz,S.pcl,S.pz,[["المستودع الآن",l=>onCl(S.pcode,l,0,1,S.pz)],["الفروع الآن",l=>onCl(S.pcode,l,1,I.NS,S.pz)]]);
  if(t)h+=`<div class="wsa-cd"><h3><span class="wc" data-notr>${esc(S.pcode)}</span> <span data-notr>${esc(I.item(S.pcode)[0]||"")}</span> <span class="wm">المستلم حسب اللون والمقاس، والرصيد الآن بجانبه</span></h3>${t}</div>`}
 const vm=Math.max.apply(null,R.vl.map(x=>x.q).concat([1]));
 h+=`<div class="wsa-g2"><div class="wsa-cd"><h3>الموردون من الأعلى للأقل <span class="wm">اضغط مورداً ليصير فلتراً</span></h3>${R.vl.map(x=>hbar(`data-wpv="${esc(x.vn)}"`,S.pvn&&x.vn===S.pvn,x.vn?`<span data-notr>${esc(x.vn)}</span>`:"<span>بلا مورد</span>",`<span>الأكواد:</span> <span data-notr>${fm(x.nc)}</span>`,x.q,vm,`<span data-notr>${x.last.slice(5)}</span>`)).join("")}</div>`;
 h+=`<div class="wsa-cd"><h3>سجل الاستلام <span class="wm">الأحدث أولاً</span></h3><div class="wsa-sc wsa-sc2"><table class="wsa-t"><thead><tr><th>التاريخ</th><th>المورد</th><th class="wcen">القطع</th><th class="wcen">الأكواد</th></tr></thead><tbody>${R.log.slice(0,60).map(x=>`<tr><td class="wn" data-notr>${x.d}</td><td>${x.vn?`<span data-notr>${esc(x.vn)}</span>`:"بلا مورد"}</td><td class="wq"><b>${N(x.q)}</b></td><td class="wq wm">${N(x.nc)}</td></tr>`).join("")}</tbody></table></div></div></div>`;
 const st=(c,a,b)=>I.byCode[c]?I.byCode[c].reduce((t,o)=>{for(let s=a;s<b;s++)t+=nz(o.on[s]);return t},0):0;
 h+=`<div class="wsa-cd"><h3>الأصناف المستلمة <span class="wm">الأكثر أولاً، ومعها أين هي الآن</span></h3><div class="wsa-sc wsa-sc2"><table class="wsa-t"><thead><tr><th>الكود</th><th>الصنف</th><th>المورد</th><th class="wcen">المستلم</th><th class="wcen">آخر استلام</th><th class="wcen">المستودع الآن</th><th class="wcen">الفروع الآن</th></tr></thead><tbody>${R.il.slice(0,S.lim).map(x=>`<tr><td class="wc"><button type="button" class="wlnk" data-wpc="${esc(x.c)}" data-notr>${esc(x.c)}</button></td><td class="wnm" data-notr>${esc(x.nm)}</td><td data-notr>${esc(x.vn)}</td><td class="wq"><b>${N(x.q)}</b></td><td class="wq wn" data-notr>${x.last}</td><td class="wq">${N(st(x.c,0,1))}</td><td class="wq wm">${N(st(x.c,1,I.NS))}</td></tr>`).join("")}</tbody></table></div>${R.il.length>S.lim?`<button type="button" class="wsa-mr" data-wa="more"><span>اعرض المزيد</span> (<span data-notr>${fm(R.il.length-S.lim)}</span>)</button>`:""}</div>`;
 h+=`<div class="wsa-cd">${note(`<span>«المستلم» = ما دخل من الموردين في Prism خلال الفترة، لكل كود ولون ومقاس. أوامر الشراء المفتوحة لا تُعرض هنا. الفرع ليس فلتراً هنا لأن الاستلام من المورد لا يخص فرعاً.</span> ${SRC()}.`)}</div>`;
 return h}

/* ===== 6) اسأل ===== */
// 🐺 (v493) «اسأل» القوي (parseAsk في stkcore.js وواجهته في stock.js) معروض داخل صفحته وحدها؛ محرك v489 المختصر (6 أنواع أسئلة) خرج
const B=s=>`<b data-notr>${esc(bn(s))}</b>`,T=x=>`<span data-notr>${esc(x)}</span>`;
function tbl(cols,rows,max){return `<div class="wsa-sc wsa-sc2"><table class="wsa-t"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.slice(0,max).map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`+(rows.length>max?note(`<span>يظهر أول</span> ${N(max)} <span>من</span> ${N(rows.length)} <span>— الكل في الصفحة نفسها.</span>`):"")}
const Cd=c=>`<span class="wc" data-notr>${esc(c)}</span>`,wrapA=(say,go,body,nt)=>`<div class="wsa-cd wsa-ac"><div class="wsa-an"><div>${say}</div>${go?`<div class="wgo">${go}</div>`:""}</div>${body}${nt?note(nt+" "+SRC()+"."):""}</div>`;
// بطاقة توزيع كود واحد: أين نفد وأين ينقص وأين يزيد، ومن أين يُحوَّل (في «توزيع الأصناف» وفي «اسأل»)
const DS={z:["نفد","wdz"],m:["ناقص","wdm"],x:["زائد","wdx"],k:["مضبوط","wdk"]};
function dstCard(X,br){const by=k=>X.rows.filter(r=>r.st===k),z=by("z"),m=by("m"),x=by("x"),L=br?X.rows.filter(r=>r.s===br).concat(X.rows.filter(r=>r.s!==br)):X.rows;
 const say=`<span>الكود</span> ${Cd(X.c)}${X.nm?` <b data-notr>${esc(X.nm)}</b>`:""}<span>: نفد في</span> ${N(z.length,z.length?"wz0":"")} <span>فرعاً</span>${z.length?` (${brL(z.map(r=>r.s),5)})`:""}<span>، وناقص في</span> ${N(m.length,m.length?"wz1":"")}${m.length?` (${brL(m.map(r=>r.s),5)})`:""}<span>، وزائد عن الحاجة في</span> ${N(x.length,x.length?"wok":"")}${x.length?` (${x.slice(0,4).map(r=>`<span data-notr>${esc(bn(r.s))}</span> ${N(r.sp)}`).join("، ")}${x.length>4?` <span data-notr>+${x.length-4}</span>`:""})`:""}<span>. المستودع عنده</span> ${N(X.wh)}<span>. المقترح:</span> ${X.q?`${N(X.plan.length)} <span>تحويلات مجموعها</span> ${N(X.q)} <span>قطعة.</span>`:"<span>لا تحويل الآن.</span>"}`;
 const go=X.plan.length?`<button type="button" class="wbt p" data-wgo="trc" data-wc="${esc(X.c)}">افتح التحويلات للاعتماد ←</button> <button type="button" class="wbt" data-wgo="lk" data-wb="${br||0}" data-wc="${esc(X.c)}">بالألوان والمقاسات ←</button>`:`<button type="button" class="wbt" data-wgo="lk" data-wb="${br||0}" data-wc="${esc(X.c)}">بالألوان والمقاسات ←</button>`;
 const one=X.nv===1,act=r=>{if(r.miss.length){const a=r.miss.slice(0,6).map(q=>{const src=q.sg.map(p=>p.fr?`<span data-notr>${esc(bn(p.fr))}</span> ${N(p.q)}`:`<span>المستودع</span> ${N(p.q)}`).join(" + ");return `<span class="wpl ${q.sg.length?(q.sg[0].fr?"tr":"wh"):""}">${one?"":`<span data-notr>${esc([q.l,q.z].filter(Boolean).join(" "))}</span> `}${src?`<span>${one?"من":"←"}</span> ${src}`:`<span>${q.inc?"في الطريق":"بلا مصدر"}</span>`}</span>`}).join(" ");return a+(r.miss.length>6?` <span class="wm" data-notr>+${r.miss.length-6}</span>`:"")}
  return r.give?`<span>يُرسل منه</span> ${N(r.give,"wok")}`:r.st==="z"?'<span class="wm">لم تبعه الفروع مؤخراً</span>':"—"};
 return {say,go,body:tbl(["الفرع","الرصيد","الحالة","باع من 1 يناير",`<span>باع آخر</span> <span data-notr>${OP.win}</span> <span>يوماً</span>`,"في الطريق","ما ينقصه ومن أين"],L.map(r=>[`<b data-notr>${esc(bn(r.s))}</b>`,N(r.on,r.on?"":"wz0"),`<span class="wds ${DS[r.st][1]}">${DS[r.st][0]}${r.st==="x"?` ${N(r.sp)}`:r.st==="m"&&!one?` ${N(r.miss.length)}`:""}</span>`,N(r.y),N(r.s56),r.inc?N(r.inc,"wok"):"—",act(r)]),40)}}
const DNT=()=>`<b>نفد</b> <span>= رصيده صفر وكان يبيعه.</span> <b>ناقص</b> <span>= مقاس عليه طلب ورصيده صفر أو قطعة.</span> <b>زائد</b> <span>= ما فوق 3 قطع أو بيع ${OP.hi} يوماً (الأكبر).</span>`;
// 🐺 (v499) تقرير «اسأل» الموحّد: كل جواب بنفس الشكل — رأس فيه السؤال وتاريخ البيانات ← الجواب بجملة ← الأرقام ← جدول واحد ← الخطوة التالية ← المصدر.
const aqHd=q=>`<header class="aqr-h"><b>تقرير ذيب</b><span class="aqr-q" data-notr>${esc(q)}</span>${D?`<span class="aqr-d"><span>البيانات حتى</span> <span class="wn" data-notr>${at(D.at)}</span></span>`:""}</header>`;
// o = {ans, nums:[[العنوان، الرقم، اللون r/g/b]], tt, cols, rows, max, nx, ft}
function aqRep(q,o){const mx=o.max||10,rows=o.rows||[];
 return `<article class="aqr">${aqHd(q)}<div class="aqr-b"><p class="aqr-ans">${o.ans}</p>`+
  (o.nums&&o.nums.length?`<div class="aqr-ns">${o.nums.map(n=>`<div><small>${n[0]}</small><b class="${n[2]||""}" data-notr>${fm(n[1])}</b></div>`).join("")}</div>`:"")+
  (rows.length?`<h4 class="aqr-tt">${o.tt}</h4><div class="wsa-sc"><table class="wsa-t"><thead><tr>${o.cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.slice(0,mx).map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${rows.length>mx?`<p class="aqr-mr"><span>يظهر أول</span> ${N(mx)} <span>من</span> ${N(rows.length)}<span>. افتح الصفحة لتراها كلها.</span></p>`:""}`:"")+
  (o.nx?`<div class="aqr-nx">${o.nx}</div>`:"")+`<p class="aqr-ft">${o.ft?o.ft+" ":""}${SRC()}.</p></div></article>`}
const NOX="<span>لا يُنفَّذ شيء قبل اعتمادك.</span>";
// ما يجيبه هذا القسم من جداوله (نواقص فرع، تحويلات فرع، توزيع كود، المطلوب اليوم، يبيعه فرع ولا يتوفر في آخر)، والباقي لـ«اسأل» الكامل
function newAns(q){if(!I)return "";const K=W.ask(I,q);if(!K)return "";
 if(K.k==="dst"){const X=W.dist(I,K.code);if(!X)return "";const c=dstCard(X,K.br),by=k=>X.rows.filter(r=>r.st===k).length,L=(K.br?X.rows.filter(r=>r.s===K.br):[]).concat(X.rows.filter(r=>r.s!==K.br&&r.st!=="k"));
  return aqRep(q,{ans:c.say,nums:[["نفد في (فرعاً)",by("z"),"r"],["ناقص في (فرعاً)",by("m")],["زائد في (فرعاً)",by("x"),"g"],["في المستودع",X.wh],["المقترح تحويله (قطعة)",X.q,"b"]],tt:"الفروع التي تحتاج قراراً",
   cols:["الفرع","الحالة","الرصيد","باع من 1 يناير","في الطريق","الزائد عن حاجته"],rows:L.map(r=>[B(r.s),`<span class="wds ${DS[r.st][1]}">${DS[r.st][0]}</span>`,N(r.on,r.on?"":"wz0"),N(r.y),r.inc?N(r.inc,"wok"):"—",r.sp?N(r.sp,"wok"):"—"]),nx:c.go,ft:DNT()})}
 if(K.k==="sh"){const sh=W.shortages(I,{br:K.br,per:"ytd"}).rows,z=sh.filter(r=>!r.on).length,w=sh.filter(r=>r.st==="wh").length,b=sh.filter(r=>r.st==="br").length;
  return aqRep(q,{ans:`<span>نواقص</span> ${B(K.br)}: ${N(sh.length)} <span>مقاساً رصيدها صفر أو قطعة واحدة، منها</span> ${N(z,"wz0")} <span>نفد تماماً.</span>`,nums:[["كل النواقص",sh.length],["نفد تماماً",z,"r"],["يغطيه المستودع",w,"g"],["من فرع عنده فائض",b,"b"]],tt:"الأكثر مبيعاً أولاً",
   cols:["الكود","الصنف","اللون","المقاس","عنده","المستودع","باع من 1 يناير","الحل"],rows:sh.slice().sort((a,b)=>b.sold-a.sold).map(r=>[Cd(r.c),T(r.nm),T(r.l),T(r.z),N(r.on,r.on?"wz1":"wz0"),N(r.wh),N(r.sold),stTxt(r)]),
   nx:`<button type="button" class="wbt p" data-wgo="sh" data-wb="${K.br}">افتح النواقص كلها ←</button> <button type="button" class="wbt" data-wgo="tr" data-wb="${K.br}">التحويلات المقترحة ←</button>`})}
 if(K.k==="trp"){const P=W.plan(I).rows.filter(p=>p.to===K.br),sm=a=>a.reduce((t,p)=>t+p.q,0),w=sm(P.filter(p=>!p.fr)),b=sm(P.filter(p=>p.fr));
  return aqRep(q,{ans:`<span>لتغطية نواقص</span> ${B(K.br)}: ${N(w+b)} <span>قطعة في</span> ${N(P.length)} <span>سطراً.</span> ${NOX}`,nums:[["السطور",P.length],["من المستودع (قطعة)",w,"g"],["من فروع أخرى (قطعة)",b,"b"]],tt:"الأكبر كمية أولاً",
   cols:["الكود","الصنف","اللون","المقاس","رصيده","من","الكمية"],rows:P.slice().sort((x,y)=>y.q-x.q).map(p=>[Cd(p.o.c),T(I.item(p.o.c)[0]),T(p.o.l),T(p.o.z),N(p.on),p.fr?T(bn(p.fr)):"المستودع",`<b>${N(p.q)}</b>`]),
   nx:`<button type="button" class="wbt p" data-wgo="tr" data-wb="${K.br}">افتح التحويلات للاعتماد ←</button>`})}
 if(K.k==="day"){const P=W.plan(I).rows,SH=W.shortages(I,{per:"ytd"}).rows,by={},g=s=>by[s]||(by[s]={s,z:0,o:0,w:0,b:0});SH.forEach(r=>{const x=g(r.s);if(r.on)x.o++;else x.z++});P.forEach(p=>{const x=g(p.to);if(p.fr)x.b+=p.q;else x.w+=p.q});
  const L=I.br.filter(s=>by[s]).map(s=>by[s]).sort((a,b)=>b.w+b.b-a.w-a.b),t=k=>L.reduce((n,x)=>n+x[k],0);
  return aqRep(q,{ans:`${N(t("z"),"wz0")} <span>مقاساً نفد في</span> ${N(L.filter(x=>x.z).length)} <span>فرعاً، والمقترح اليوم</span> ${N(t("w")+t("b"))} <span>قطعة.</span> ${NOX}`,nums:[["مقاسات نفدت",t("z"),"r"],["بقيت قطعة واحدة",t("o")],["من المستودع (قطعة)",t("w"),"g"],["بين الفروع (قطعة)",t("b"),"b"]],tt:"الفروع: الأكثر احتياجاً أولاً",
   cols:["الفرع","نفد","قطعة واحدة","من المستودع","من فروع أخرى",""],rows:L.map(x=>[B(x.s),N(x.z,x.z?"wz0":""),N(x.o),N(x.w),N(x.b),`<button type="button" class="wlnk" data-wgo="tr" data-wb="${x.s}">تحويلاته ←</button>`]),
   nx:'<button type="button" class="wbt p" data-wgo="sh" data-wb="0">افتح نواقص الفروع ←</button> <button type="button" class="wbt" data-wgo="tr" data-wb="0">التحويلات المقترحة ←</button>'})}
 if(K.k==="gap"){const G=W.gap(I,K.a,K.b),wh=G.rows.filter(r=>r.wh>0).length;
  return aqRep(q,{ans:`${N(G.rows.length)} <span>صنفاً يبيعها</span> ${B(K.a)} <span>(قطعتان أو أكثر آخر ${OP.win} يوماً) ورصيدها صفر في</span> ${B(K.b)}.`,nums:[["الأصناف",G.rows.length],["منها في المستودع",wh,"g"],["ليست في المستودع",G.rows.length-wh,"r"]],tt:"الأكثر مبيعاً أولاً",
   cols:["الكود","الصنف","باع","رصيده","الرصيد في الفرع الآخر","في المستودع"],rows:G.rows.map(r=>[Cd(r.c),T(r.nm),N(r.sa),N(r.ona),N(0,"wz0"),N(r.wh,r.wh?"wok":"")])})}
 return ""}
// ما يستدعيه stock.js عند كل سؤال: الاسم بالعربي لصنف اسمه إنجليزي ← كوده، ثم الجواب من هذا القسم إن كان له، وإطار التقرير لباقي الأجوبة
const ASKH={pre:q=>{try{ensure();if(!I)return null;const r=W.nameQ(I,q);if(!r)return null;
  return r.q?{q:r.q,nt:`<span>فهمتُ أنك تقصد</span> ${Cd(r.h.one)} <b data-notr>${esc(I.item(r.h.one)[0])}</b>`}:{q:"",nt:`<span>هل تقصد:</span> ${r.opt.map(o=>`<button type="button" class="wbt" data-sk="ex" data-x="${esc(o.q)}" data-notr>${esc(o.c)} · ${esc(o.nm)}</button>`).join(" ")}`}}catch(e){console.error(e);return null}},
 ans:q=>{try{return I?newAns(q):""}catch(e){console.error(e);return ""}},
 frame:(q,h)=>{try{return `<article class="aqr">${aqHd(q)}<div class="aqr-b aqr-old">${h}</div></article>`}catch(e){console.error(e);return h}},
 rep:c=>{try{ensure();return I?repView(c):""}catch(e){console.error(e);return ""}},
 card:(c,st)=>{try{if(!I)return "";const X=W.dist(I,c);if(!X)return "";const br=st?I.br.find(i=>D.st[i][1]===st||D.st[i][0]===String(st).slice(0,3))||0:0;if(st&&!br)return "";const d=dstCard(X,br);return `<div class="wsa-dc"><div class="wsa-an"><div>${d.say}</div><div class="wgo">${d.go}</div></div><details><summary>توزيعه على الفروع</summary>${d.body}${note(DNT())}</details></div>`}catch(e){console.error(e);return ""}}};
/* ===== 📄 (19 ديسمبر) «تقرير الصنف» البسيط مكان «التقرير الكامل» في ذيب (اختيار محمد بعد المعاينة) =====
   4 أجزاء بنفس محرك القسم (W.plan و I): خلاصة + 4 أرقام · الألوان والمقاسات · المطلوب عمله (اعتماد بنفس send()) · أداء الفروع.
   يُستدعى من stock.js عبر ASKH.rep(code). الأزرار data-wrc (لون) data-wra (اعتماد) data-wrp (طباعة) data-wrx (إكسل). */
const WRP_LO=14,WRP_HI=60;
function repData(c){c=UP(c);const L=I&&I.byCode[c];if(!L)return null;
 const cols=[],sizes=[];L.forEach(o=>{if(cols.indexOf(o.l)<0)cols.push(o.l);if(sizes.indexOf(o.z)<0)sizes.push(o.z)});sizes.sort(zs);
 const sm=a=>a.reduce((t,v)=>t+(+v||0),0),s56=s=>cols.reduce((t,l)=>t+(+((I.cl56[s]||{})[c+"|"+l])||0),0),inc=s=>L.reduce((t,o)=>t+(+((I.inc[s]||{})[o.k])||0),0);
 const K={wh:sm(L.map(o=>o.on[0])),br:0,nb:0,ytd:sm(L.map(o=>sm(o.ytd))),w:0,tr:0},perf=[];
 for(let s=1;s<I.NS;s++){const on=sm(L.map(o=>o.on[s])),y=sm(L.map(o=>o.ytd[s])),w=s56(s),t=inc(s);K.br+=nz(on);if(on>0)K.nb++;K.w+=w;K.tr+=t;
  if(!on&&!y&&!t)continue;const miss=L.filter(o=>!((+o.on[s]||0)>0)&&L.some(x=>x.l===o.l&&(+x.ytd[s]||0)>0)).length;
  perf.push({s,on,y,w,t,miss,cov:w>0?Math.round(nz(on)/(w/56)):(on>0?999:0)})}
 perf.sort((a,b)=>b.y-a.y||b.on-a.on);
 const mx={};cols.forEach(l=>{const R=[];for(let s=0;s<I.NS;s++){const cells=sizes.map(z=>{const o=L.find(x=>x.l===l&&x.z===z);return o?(+o.on[s]||0):null}),y=sm(L.filter(o=>o.l===l).map(o=>o.ytd[s])),tot=sm(cells);
  if(s>0&&!tot&&!y)continue;R.push({s,cells,tot,y})}const wh=R.find(r=>r.s===0)||{s:0,cells:sizes.map(()=>0),tot:0,y:0};mx[l]=[wh].concat(R.filter(r=>r.s>0).sort((a,b)=>b.tot-a.tot))});
 const P=W.plan(I),act=P.rows.filter(p=>p.o.c===c&&pOpen(p)),none=(P.none||[]).filter(p=>p.o.c===c);
 const ycol=cols.map(l=>({l,y:sm(L.filter(o=>o.l===l).map(o=>sm(o.ytd)))})).sort((a,b)=>b.y-a.y);
 const oz=sizes.length===1&&cols.length>1;let cm=null;if(oz){cm=[];for(let s=0;s<I.NS;s++){const cells=ycol.map(cc=>{const o=L.find(x=>x.l===cc.l);return o?(+o.on[s]||0):null}),y=sm(L.map(o=>o.ytd[s])),tot=sm(cells);if(s>0&&!tot&&!y)continue;cm.push({s,cells,tot,y,ys:ycol.map(cc=>sm(L.filter(o=>o.l===cc.l).map(o=>o.ytd[s])))})}cm=[cm.find(r=>r.s===0)||{s:0,cells:ycol.map(()=>0),tot:0,y:0,ys:[]}].concat(cm.filter(r=>r.s>0).sort((a,b)=>b.tot-a.tot))}
 return {c,nm:(I.item(c)||[""])[0]||"",vn:(I.item(c)||["",""])[1]||"",K,cols:ycol,sizes,mx,cm,act,none,perf,one:sizes.length===1&&cols.length===1,oz}}
function repView(c){const x=repData(c);if(!x)return "";const K=x.K,one=x.one;
 const whA=x.act.filter(p=>!p.fr),trA=x.act.filter(p=>p.fr),whQ=whA.reduce((t,p)=>t+qOf(p),0),trQ=trA.reduce((t,p)=>t+qOf(p),0),nTo=new Set(whA.map(p=>p.to)).size;
 const cov=K.w>0?Math.round((K.wh+K.br)/(K.w/56)):0,u=one?"فرعاً":x.oz?"لوناً":"مقاساً";
 let say=`<span>باع</span> <b>${fm(K.ytd)}</b> <span>قطعة من أول السنة، منها</span> <b>${fm(K.w)}</b> <span>آخر 56 يوماً.</span> <span>الرصيد</span> <b>${fm(K.wh+K.br)}</b> <span>قطعة</span> ${K.w>0?(cov>999?"<span>يكفي أكثر من سنة بمعدل البيع الحالي.</span>":`<span>يكفي</span> <b>${fm(cov)}</b> <span>يوماً بمعدل البيع الحالي.</span>`):"<span>ولم يُبع آخر 56 يوماً.</span>"}<br>`;
 const parts=[];if(whA.length)parts.push(`<b>${fm(whQ)}</b> <span>قطعة من المستودع لـ</span> <b>${fm(nTo)}</b> <span>فرعاً</span>`);if(trA.length)parts.push(`<b>${fm(trQ)}</b> <span>قطعة تحويل بين الفروع</span>`);if(x.none.length)parts.push(`<b>${fm(x.none.length)}</b> <span>${u} بلا مصدر</span>`);
 say+=parts.length?`<span>المطلوب الآن:</span> ${parts.join("، ")}.`:"<span>لا يوجد إجراء مطلوب الآن.</span>";
 const kp=(t,v,k)=>`<div class="wrp-k${k?" "+k:""}"><em>${t}</em><b data-notr>${fm(v)}</b></div>`;
 // 1) الألوان والمقاسات: جدول لكل لون، الظاهر الأكثر بيعاً
 const tb=l=>{const M=x.mx[l],mx=Math.max(1,...M.filter(r=>r.s>0).map(r=>Math.max(0,...r.cells.map(v=>v||0)))),ht=v=>v>=mx*.6?" wrp-h3":v>=mx*.3?" wrp-h2":"";
  return `<div class="wrp-tw" data-wrl="${esc(l)}"${l===x.cols[0].l?"":" hidden"}><table class="wrp-t"><thead><tr><th>المخزن</th>${x.sizes.map(z=>`<th data-notr dir="ltr">${esc(z)}</th>`).join("")}<th>الإجمالي</th><th>بيع السنة</th></tr></thead><tbody>${M.map(r=>`<tr class="${r.s===0?"wrp-wh":""}"><td>${r.s===0?"📦 ":""}${B(r.s)}</td>${r.cells.map(v=>v==null?`<td class="wrp-mu">·</td>`:r.s>0&&v<=0&&r.y>0?`<td class="wrp-z" data-notr>0</td>`:`<td class="${r.s>0?ht(v):""}" data-notr>${fm(v)}</td>`).join("")}<td class="wrp-tt" data-notr>${fm(r.tot)}</td><td class="wrp-mu" data-notr>${r.s===0?"—":fm(r.y)}</td></tr>`).join("")}</tbody></table></div>`};
 const tc=()=>{const M=x.cm,mx=Math.max(1,...M.filter(r=>r.s>0).map(r=>Math.max(0,...r.cells.map(v=>v||0)))),ht=v=>v>=mx*.6?" wrp-h3":v>=mx*.3?" wrp-h2":"";
  return `<div class="wrp-tw"><table class="wrp-t"><thead><tr><th>المخزن</th>${x.cols.map(cc=>`<th data-notr dir="ltr">${esc(cc.l||"—")}</th>`).join("")}<th>الإجمالي</th><th>بيع السنة</th></tr></thead><tbody>${M.map(r=>`<tr class="${r.s===0?"wrp-wh":""}"><td>${r.s===0?"📦 ":""}${B(r.s)}</td>${r.cells.map((v,i)=>v==null?`<td class="wrp-mu">·</td>`:r.s>0&&v<=0&&(r.ys[i]||0)>0?`<td class="wrp-z" data-notr>0</td>`:`<td class="${r.s>0?ht(v):""}" data-notr>${fm(v)}</td>`).join("")}<td class="wrp-tt" data-notr>${fm(r.tot)}</td><td class="wrp-mu" data-notr>${r.s===0?"—":fm(r.y)}</td></tr>`).join("")}</tbody></table></div>`};
 const sec1=one?"":x.oz?`<section class="wrp-s"><h4><u>1</u> الألوان</h4><p class="wrp-sub">مقاس واحد؛ الأعمدة ألوان من الأكثر بيعاً. المستودع أول صف، ثم الفروع من الأكثر رصيداً. الأحمر = صفر في فرع باع هذا اللون.</p>${tc()}</section>`:`<section class="wrp-s"><h4><u>1</u> الألوان والمقاسات</h4><p class="wrp-sub">المستودع أول صف، ثم الفروع من الأكثر رصيداً. الأحمر = صفر في فرع باع هذا اللون، والأغمق = رصيد أكبر.</p>
  ${x.cols.length>1?`<div class="wrp-ch">${x.cols.map((c2,i)=>`<button type="button" data-wrc="${esc(c2.l)}" class="${i?"":"on"}"><span data-notr dir="ltr">${esc(c2.l||"—")}</span><small><span>باع</span> <span data-notr>${fm(c2.y)}</span></small></button>`).join("")}</div>`:""}${x.cols.map(c2=>tb(c2.l)).join("")}</section>`;
 // 2) المطلوب عمله
 const grp=(A,f)=>{const G=new Map();A.forEach(p=>{const k=f(p);if(!G.has(k))G.set(k,[]);G.get(k).push(p)});return [...G.entries()].sort((a,b)=>b[1].length-a[1].length)};
 const pc=(o,q)=>`<span data-notr dir="ltr">${[x.cols.length>1?esc(o.l||"—"):"",x.sizes.length>1?esc(o.z||"—"):""].filter(Boolean).join(" · ")||esc(o.z||"—")}${q?` <i>×${fm(q)}</i>`:""}</span>`;
 const blk=(cls,ic,ttl,A,isNone)=>{if(!A.length)return "";const G=grp(A,p=>isNone?p.s:p.to),tot=isNone?0:A.reduce((t,p)=>t+qOf(p),0);
  return `<section class="wrp-g ${cls}"><header>${ic} <span>${ttl}</span><b>${tot?`<span data-notr>${fm(tot)}</span> <span>قطعة</span>`:`<span data-notr>${fm(A.length)}</span> <span>${one?"فرع":x.oz?"لون":"مقاس"}</span>`}</b></header><div class="wrp-gb">${G.map(([s,L])=>{const fr=isNone?[]:[...new Set(L.filter(p=>p.fr).map(p=>p.fr))];
   return `<div class="wrp-r">${B(s)}<div class="wrp-ps">${L.slice(0,10).map(p=>pc(p.o,isNone?0:qOf(p))).join("")}${L.length>10?`<span data-notr dir="ltr">+${fm(L.length-10)}</span>`:""}</div>${fr.length?`<small><span>من</span> ${fr.slice(0,3).map(B).join("، ")}${fr.length>3?` <span>و</span><span data-notr>${fm(fr.length-3)}</span> <span>غيرها</span>`:""}</small>`:""}</div>`}).join("")}</div></section>`};
 const ok=can(),go=ok&&(whA.length||trA.length)?`<div class="wrp-go">${whA.length&&A.X.dispatch?`<button type="button" class="wbt p" data-wra="wh" data-wc="${esc(x.c)}"><span>✓ اعتمد من المستودع</span> (<span data-notr>${fm(whQ)}</span>)</button>`:""}${trA.length&&A.X.transfer?`<button type="button" class="wbt" data-wra="tr" data-wc="${esc(x.c)}"><span>🔄 اعتمد التحويلات</span> (<span data-notr>${fm(trQ)}</span>)</button>`:""}</div>`:"";
 const acts=blk("wrp-gw","📦","من المستودع",whA)+blk("wrp-gt","🔄","تحويل بين الفروع",trA)+blk("wrp-gn","⛔","بلا مصدر (ليس في المستودع ولا يفيض عند فرع)",x.none,1);
 const sec2=`<section class="wrp-s"><h4><u>${one?1:2}</u> المطلوب عمله</h4><p class="wrp-sub">نفس اقتراحات «نواقص الفروع» و«التحويلات المقترحة»: المستودع أولاً، ثم فرع عنده فائض.</p>${acts?`<div class="wrp-gs">${acts}</div>${go}`:`<p class="wrp-sub">لا يوجد إجراء مطلوب الآن.</p>`}</section>`;
 // 3) أداء الفروع
 const ymx=Math.max(1,...x.perf.map(p=>p.y));
 const pill=p=>p.on<=0?`<span class="wrp-p wrp-lo">نفد</span>`:p.w===0?`<span class="wrp-p wrp-nn">لا يُباع</span>`:p.cov<WRP_LO?`<span class="wrp-p wrp-lo"><span>ناقص</span> · <span data-notr>${fm(p.cov)}</span> <span>يوماً</span></span>`:p.cov>WRP_HI?(p.cov>365?`<span class="wrp-p wrp-hi"><span>متكدّس · أكثر من سنة</span></span>`:`<span class="wrp-p wrp-hi"><span>متكدّس</span> · <span data-notr>${fm(p.cov)}</span> <span>يوماً</span></span>`):`<span class="wrp-p wrp-ok"><span>مضبوط</span> · <span data-notr>${fm(p.cov)}</span> <span>يوماً</span></span>`;
 const sec3=`<section class="wrp-s"><h4><u>${one?2:3}</u> ${one?"رصيد الفروع وأداؤها":"أداء الفروع"}</h4><p class="wrp-sub">من الأكثر بيعاً. «يكفي» = الرصيد ÷ بيع آخر 56 يوماً: ناقص أقل من 14 يوماً، ومتكدّس أكثر من 60.</p>
  <div class="wrp-tw"><table class="wrp-t"><thead><tr><th>الفرع</th><th>بيع السنة</th><th>آخر 56 يوماً</th><th>عنده</th><th>يكفي</th>${one?"":`<th>${x.oz?"ألوان ناقصة":"مقاسات ناقصة"}</th>`}</tr></thead><tbody>${x.perf.map(p=>`<tr><td>${B(p.s)}</td><td class="wrp-y"><span data-notr>${fm(p.y)}</span><i style="width:${Math.round(p.y/ymx*64)}px"></i></td><td data-notr>${fm(p.w)}</td><td class="wrp-tt" data-notr>${fm(p.on)}</td><td>${pill(p)}</td>${one?"":`<td class="${p.miss?"wrp-zt":"wrp-mu"}" data-notr>${p.miss?fm(p.miss):"—"}</td>`}</tr>`).join("")}</tbody></table></div></section>`;
 return `<article class="wrp wrp-nofr" data-wrcode="${esc(x.c)}"><header class="wrp-h"><div class="wrp-ht"><small>تقرير الصنف</small><h3><b data-notr dir="ltr">${esc(x.c)}</b><span data-notr>${esc(x.nm)}</span></h3></div>
  <div class="wrp-m"><span>المورد:</span> <span data-notr>${esc(x.vn||"—")}</span><br><span>البيانات من Prism حتى</span> <span data-notr>${esc(D.td||"")}</span></div>
  <button type="button" class="wrp-hb" data-wrp="1">🖨 طباعة</button><button type="button" class="wrp-hb" data-wrx="1">⬇️ إكسل</button></header>
 <div class="wrp-b"><div class="wrp-say"><div class="wrp-sy"><i>🐺</i><p>${say}</p></div><div class="wrp-kp">${kp("في المستودع",K.wh,"wrp-kw")}${kp(`<span>في الفروع ·</span> <span data-notr>${fm(K.nb)}</span> <span>فرعاً</span>`,K.br)}${kp(`<span>بيع السنة · آخر 56 يوماً</span> <span data-notr>${fm(K.w)}</span>`,K.ytd)}${kp("في الطريق للفروع",K.tr)}</div></div>
 ${sec1}${sec2}${sec3}</div></article>`}
// الضغط: لون / اعتماد / طباعة / إكسل
function repClick(b){const g=k=>b.getAttribute(k),art=b.closest(".wrp");if(!art)return false;
 if(g("data-wrc")!=null){const l=g("data-wrc");art.querySelectorAll("[data-wrc]").forEach(x=>x.classList.toggle("on",x===b));art.querySelectorAll("[data-wrl]").forEach(x=>{x.hidden=x.getAttribute("data-wrl")!==l});return true}
 if(g("data-wra")){const m=g("data-wra"),x=repData(g("data-wc"));if(!x||!can())return true;const L=x.act.filter(p=>m==="wh"?!p.fr:p.fr);if(!L.length)return true;
  const keep=S.ok;S.ok={};L.forEach(p=>{if(p.fr?A.X.transfer:A.X.dispatch)S.ok[pkey(p)]=p});
  send().then(()=>{S.ok=Object.assign({},keep,S.ok)},()=>{S.ok=Object.assign({},keep,S.ok)});return true}
 if(g("data-wrp")){repPrint(art);return true}
 if(g("data-wrx")){repXl(art.getAttribute("data-wrcode"));return true}
 return false}
function repPrint(art){const pa=document.getElementById("pa");if(!pa){toast("الطباعة غير متاحة هنا");return}
 const cl=art.cloneNode(true);cl.querySelectorAll("button,.wrp-ch").forEach(e=>e.remove());cl.querySelectorAll("[data-wrl]").forEach(e=>{e.hidden=false;const l=e.getAttribute("data-wrl"),h=document.createElement("h5");h.className="wrp-pl";h.textContent=l;e.parentNode.insertBefore(h,e)});
 pa.className="srpa wrpa";pa.innerHTML="";pa.appendChild(cl);const off=()=>{pa.className="";pa.innerHTML="";window.removeEventListener("afterprint",off)};window.addEventListener("afterprint",off);setTimeout(()=>window.print(),80)}
function repXl(c){const x=repData(c);if(!x){toast("لا صفوف للتنزيل");return}
 const s1=x.oz?[["المخزن"].concat(x.cols.map(cc=>cc.l),["الإجمالي","بيع السنة"])].concat(x.cm.map(r=>[bn(r.s)].concat(r.cells.map(v=>v==null?"":v),[r.tot,r.s===0?"":r.y]))):[["المخزن","اللون"].concat(x.sizes,["الإجمالي","بيع السنة"])];if(!x.oz)x.cols.forEach(cc=>x.mx[cc.l].forEach(r=>s1.push([bn(r.s),cc.l].concat(r.cells.map(v=>v==null?"":v),[r.tot,r.s===0?"":r.y]))));
 const s2=[["النوع","إلى الفرع","من","اللون","المقاس","الكمية"]];x.act.forEach(p=>s2.push([p.fr?"تحويل بين الفروع":"من المستودع",bn(p.to),p.fr?bn(p.fr):"المستودع",p.o.l,p.o.z,qOf(p)]));x.none.forEach(p=>s2.push(["بلا مصدر",bn(p.s),"",p.o.l,p.o.z,""]));
 const s3=[["الفرع","بيع السنة","آخر 56 يوماً","عنده","يكفي (يوماً)","مقاسات ناقصة"]];x.perf.forEach(p=>s3.push([bn(p.s),p.y,p.w,p.on,p.w>0?(p.cov>365?"أكثر من سنة":p.cov):"",p.miss]));
 const sh=(n,r)=>({name:n,rows:r,rtl:true,w:r[0].map(()=>14)});
 const b=xlsxBlob([sh(x.oz?"الألوان":"الألوان والمقاسات",s1),sh("المطلوب عمله",s2),sh("أداء الفروع",s3)]),a=document.createElement("a");
 a.href=URL.createObjectURL(b);a.download="تقرير-الصنف-"+x.c+"-"+D.td+".xlsx";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function vAsk(){return head("اسأل","اكتب سؤالك بالعربي: كود، فرع، مورد، أو فترة")+'<div class="wsa-emb wsa-emq"></div>'}
// زر داخل إجابة «اسأل» كان يفتح صفحة قديمة ← مكانها الجديد
function goOld(t,c){const code=String(c.code||"").trim().toUpperCase(),st=String(c.st||""),br=st&&I?I.br.find(i=>D.st[i][1]===st||D.st[i][0]===st.slice(0,3))||0:0;let pg="dist";
 if(/^(item|crd|cod|bst|brh)$/.test(t)&&(code||t!=="brh")){pg="lk";if(code)S.lkC=code;if(br)S.lkB=br}
 else if(/^(sales|sal|val|best)$/.test(t)){pg="sal";S.scode=code;S.sbr=br}
 else if(/^(buy|prc|pur)$/.test(t)){pg="pur";S.pcode=code}
 else if(t==="slp"||t==="rcv")pg="rc";
 else{S.tab=t==="tr"||t==="trp"?"tr":t==="stale"||t==="stl"||t==="dsb"||t==="bal"?"sp":"sh";if(t==="stale"||t==="stl")S.sp="D";S.code=code;S.br=br;S.vn=S.cl=S.z="";S.chip="all"}
 S.lim=200;go(pg)}

/* ===== 7) التنبيهات العاجلة و8) الإعدادات: صفحات تحليل المخزون نفسها ===== */
function alOn(){try{if(!A||!A.alCan||!A.AL||!A.AL.l)return 0;const F=A.AL.f||{};return A.AL.l.filter(x=>{if(!x||x.on===0)return false;const fe=F[x.id];if(fe&&Array.isArray(fe.k)&&fe.k.length)return true;const v=A.alVal(x)||{};return !!v.on}).length}catch(e){return 0}}
const SETS=()=>[["up","🔌","الربط مع النظام"]].concat(A&&A.X&&!A.X.ro?[["cfg","⚙","القواعد"]]:[]).concat([["codes","⭐","الأكواد المهمة والمخفية"]]);
function vAl(){const n=alOn();return head("التنبيهات العاجلة","تنبيه على الموبايل لما رصيد كود ينزل لحد تحدده أو ينفد أو تصل مبيعات اليوم لعدد")+
 (n?`<div class="wsa-pv wal2">🔔 ${N(n)} <span>تنبيهاً يعمل الآن</span></div>`:"")+`<div class="wsa-emb"></div>`}
function vSet(){const L=SETS();if(!L.some(x=>x[0]===S.set))S.set=L[0][0];
 return head("الإعدادات","الربط مع النظام والقواعد والأكواد")+
 `<div class="wsa-tb">${L.map(x=>`<button type="button" data-wset="${x[0]}" class="${S.set===x[0]?"on":""}"><span>${x[1]}</span> <span>${x[2]}</span></button>`).join("")}</div><div class="wsa-emb"></div>`}
function embed(){const host=ROOT&&ROOT.querySelector(".wsa-emb"),id=S.pg==="al"?"al":S.pg==="ask"?"ask":S.pg==="set"?S.set:"";if(!host||!id||!M)return;
 try{if(!EMB){const st=M.stockState();PREVT=st&&st.ui?st.ui.tab:""}M.stockMount(host);if(EMB!==id||((M.stockState()||{}).ui||{}).tab!==id)M.stockGo(id);EMB=id;if(A&&A.onGo)A.onGo(goOld,ASKH);if(id==="ask"&&ASKQ!=null&&A&&A.ask){const q=ASKQ;ASKQ=null;A.ask(q)}}catch(e){console.error(e)}}
function unembed(){if(!EMB)return;try{const r=document.getElementById("stk");if(r&&ROOT&&ROOT.contains(r))r.remove();if(M&&PREVT)M.stockGo(PREVT)}catch(e){}EMB=""}

const EMP={al:1,set:1,ask:1};let ASKQ=null;// الصفحات المعروضة من stock.js، وسؤال ينتظر فتح «اسأل»
/* ===== الرسم ===== */
function view(){
 if(MSG==="nodata")return head("تحليل المخزون")+`<div class="wsa-cd">${note("لا توجد بيانات مخزون بعد. افتح «الإعدادات ← الربط مع النظام» لمعرفة حالة الربط.")}</div>`+(S.pg==="set"?vSet():"");
 if(MSG&&!EMP[S.pg])return `<div class="wsa-wait"><i></i><span>${esc(MSG)}</span></div>`;
 try{return S.pg==="lk"?vLk():S.pg==="rc"?vRc():S.pg==="sal"?vSal():S.pg==="pur"?vPur():S.pg==="ask"?vAsk():S.pg==="al"?vAl():S.pg==="set"?vSet():vDist()}
 catch(e){console.error(e);return `<div class="wsa-cd">${note("تعذّر عرض هذه الصفحة: "+esc(String(e&&e.message||e).slice(0,90)))}</div>`}}
function draw(){if(!ROOT)return;const a=document.activeElement,id=a&&ROOT.contains(a)?a.id:"",sel=a&&id&&a.selectionStart!=null?[a.selectionStart,a.selectionEnd]:null;
 if(!EMP[S.pg])unembed();
 ROOT.innerHTML=`<div class="wsa-in">${side()}<div class="wsa-mn">${view()}</div></div>`;LAST=KEY+"|"+MSG;
 if(EMP[S.pg])embed();
 if(id){const e=document.getElementById(id);if(e){try{e.focus();if(sel&&e.setSelectionRange)e.setSelectionRange(sel[0],sel[1])}catch(x){}}}
 if(C&&C.nav)try{C.nav()}catch(e){}}
function tick(){if(!ROOT||!ROOT.isConnected){if(TM){clearInterval(TM);TM=0}unembed();return}
 if(EMP[S.pg]&&EMB&&ROOT.querySelector(".wsa-emb #stk")){LAST="";if(S.pg==="ask"&&!I)ensure();return}/* (v493) الإعدادات والتنبيهات و«اسأل» تحدّث نفسها؛ إعادة رسمها كانت تقطع الكتابة */
 const ok=ensure(),st=KEY+"|"+MSG;if(st!==LAST){const a=document.activeElement;if(!(ok&&LAST.indexOf(KEY+"|")!==0&&a&&ROOT.contains(a)&&/INPUT|SELECT/.test(a.tagName)))draw()}}

/* ===== Excel ===== */
function xlRows(){const P=W.plan(I),f={br:S.br,code:S.code,vn:S.vn,cl:S.cl,z:S.z};
 if(S.pg==="dist"&&S.tab==="sh"){const X=dcView(),mv=[],by={};X.G.forEach(g=>g.r.forEach(r=>{r.g.forEach(p=>mv.push([p.fr?bn(p.fr):"المستودع",bn(r.s),r.c,r.nm,r.l,r.z,qOf(p),r.on,Math.round(r.m*10)/10]));if(r.buy){const k=r.o.k,b=by[k]||(by[k]=[r.c,r.nm,I.item(r.c)[1],r.l,r.z,0,0]);b[5]+=r.buy;b[6]++}}));
  mv.sort((a,b)=>a[0]===b[0]?(a[1]<b[1]?-1:a[1]>b[1]?1:0):a[0]==="المستودع"?-1:b[0]==="المستودع"?1:a[0]<b[0]?-1:1);
  return {n:"نواقص "+(X.sel?bn(X.sel):"الفروع"),sh:[{n:"كل النواقص",h:["الفرع","الكود","الصنف","اللون","المقاس","عند الفرع","في المستودع","في الطريق","بيعه الشهري المتوقع","من المستودع","من فروع","شراء"],r:X.v.map(r=>[bn(r.s),r.c,r.nm,r.l,r.z,r.on,r.wh,r.inc||0,Math.round(r.m*10)/10,dSum([r],p=>!p.fr),dSum([r],p=>p.fr>0),r.buy])},{n:"المطلوب إرساله",h:["من","إلى","الكود","الصنف","اللون","المقاس","الكمية","رصيد الفرع","بيعه الشهري المتوقع"],r:mv},{n:"يحتاج شراء",h:["الكود","الصنف","المورد","اللون","المقاس","الكمية","عدد الفروع"],r:Object.keys(by).map(k=>by[k]).sort((a,b)=>b[5]-a[5])}]}}
 if(S.pg==="dist"&&S.tab==="cv"){return {n:"تشكيلة مكسورة",h:["الفرع","الكود","الصنف","اللون","الرصيد","يخدم من الطلب %","في مقاسات لا تُطلب","المقاسات الناقصة","الحل"],r:cvG().map(x=>[bn(x.s),x.c,I.item(x.c)[0],x.l,x.tot,Math.round(x.cov*100),x.dead,x.fix.map(y=>y.o.z).join(" "),x.fix.map(y=>y.o.z+": "+(y.k==="w"?"المستودع":y.k==="t"?"تحويل من "+bn(y.fr):y.k==="i"?"موجود عند "+bn(y.fr):"بلا مصدر")).join(" · ")])}}
 if(S.pg==="dist"&&S.tab==="sp"){const L=W.spread(I,f)[S.sp],x=SPC().find(c=>c[0]===S.sp),it=o=>I.item(o.c)[0];
  return {n:x[1],h:["الفرع","الكود","الصنف","اللون","المقاس","الرصيد/المستودع","الفروع","ملاحظة"],r:L.map(r=>S.sp==="D"?[bn(r.s),r.o.c,it(r.o),r.o.l,r.o.z,r.on,"","بيع يومي "+r.r.toFixed(2)+" · يكفي "+r.cov+" يوماً"]:[S.sp==="B"?r.dead.map(bn).join("، "):"",r.o.c,it(r.o),r.o.l,r.o.z,r.wh||0,(r.miss||r.want||[]).map(bn).join("، "),S.sp==="C"?"موجود عند: "+r.has.map(bn).join("، "):""])}}
 if(S.pg==="dist"){const L=trRows(trAll(P));return {n:"التحويلات المقترحة",h:["إلى","الكود","الصنف","اللون","المقاس","رصيده","من","رصيد المانح","الكمية","السبب"],r:L.map(p=>[bn(p.to),p.o.c,I.item(p.o.c)[0],p.o.l,p.o.z,p.on,p.fr?bn(p.fr):"المستودع",p.frOn,qOf(p),p.why])}}
 if(S.pg==="lk"){const c=S.lkC||dcTop()[0],L=c?I.byCode[c]:null;if(!L)return null;const x=lkCalc(c),r=[],sm=o=>Object.keys(o).reduce((t,k)=>t+o[k],0);[0].concat(I.br).forEach(s=>L.forEach(o=>{const on=o.on[s]>0?o.on[s]:0,ic=s&&I.inc[s]&&I.inc[s][o.k]||0;if(on||ic)r.push([s?bn(s):"المستودع",o.l,o.z,on,ic])}));
  return {n:"تحليل "+c,sh:[{n:"الفروع",h:["الفرع","الحالة","الرصيد","باع "+OP.win+" يوماً","بيع السنة","يكفي أياماً","مقاسات ناقصة","زائد","يستلم","يعطي","شراء"],r:x.rows.map(q=>[bn(q.s),DKS[q.st][0],q.on,q.s56,q.y,q.cov==null?"":Math.round(q.cov),q.hot.length,q.sp,sm(q.get),sm(q.give),q.buy])},{n:"التوزيع المقترح",h:["من","إلى","اللون","المقاس","الكمية"],r:x.P.map(p=>[p.fr?bn(p.fr):"المستودع",bn(p.to),p.o.l,p.o.z,qOf(p)])},{n:"الرصيد بالمقاس",h:["المخزن","اللون","المقاس","الرصيد","في الطريق"],r}]}}
 if(S.pg==="rc"){const R=rcCalc();if(S.rtab==="pd")return {n:"لم يُستلم بعد",h:["السند","خرج في","من","إلى","الكود","اللون","المقاس","الكمية"],r:R.PL.map(x=>[x.no,x.d,stN(x.fr),stN(x.to),x.c,x.cl,x.z,x.q])};
  const L=S.rtab==="sh"?R.L.filter(x=>x.s>x.q):R.L;return {n:"الاستلامات",h:["تاريخ الاستلام","من","إلى","الكود","الصنف","اللون","المقاس","المرسل","المستلم"],r:L.map(x=>[x.d,stN(x.fr),stN(x.to),x.c,I.item(String(x.c).toUpperCase())[0],x.cl,x.z,x.s,x.q])}}
 if(S.pg==="sal"){const p=per(),R=W.sales(I,{from:p.from,to:p.to,br:S.sbr,code:S.scode,vn:S.svn,cl:S.scl,z:S.sz});if(S.scode&&I.byCode[S.scode])return {n:"مبيعات "+S.scode+" "+p.from+" "+p.to,h:["اللون","المقاس","صافي القطع"],r:Object.keys(R.cz).map(k=>{const x=k.split("|");return [x[0],x[1],R.cz[k]]}).sort((a,b)=>b[2]-a[2])};return {n:"المبيعات "+p.from+" "+p.to,h:["الفرع","صافي القطع","الفترة السابقة"],r:R.rank.map(x=>[bn(x.s),x.q,x.p])}}
 if(S.pg==="pur"){const p=pper(),R=W.purch(I,{from:p.from,to:p.to,vn:S.pvn,code:S.pcode,cl:S.pcl,z:S.pz});return S.pvn||S.pcode?{n:"الأصناف المستلمة",h:["الكود","الصنف","المورد","المستلم","آخر استلام"],r:R.il.map(x=>[x.c,x.nm,x.vn,x.q,x.last])}:{n:"الموردون",h:["المورد","المستلم"].concat(R.months),r:R.vl.map(v=>[v.vn,v.q].concat(R.months.map(m=>(v.m||{})[m]||0)))}}
 return null}
function xl(){let X=null;try{X=xlRows()}catch(e){}const Q=X?X.sh||[X]:[];if(!Q.length||!Q.some(x=>x.r.length)){toast("لا صفوف للتنزيل");return}
 const b=xlsxBlob(Q.map(x=>({name:x.n.slice(0,30).replace(/[\\/?*\[\]:]/g," "),rows:[x.h].concat(x.r),rtl:true,w:x.h.map(()=>16)}))),a=document.createElement("a");
 a.href=URL.createObjectURL(b);a.download="تحليل-المستودع-"+X.n.replace(/\s+/g,"-")+"-"+D.td+".xlsx";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}

/* ===== الأحداث ===== */
const sCode=v=>{const c=codeOf(v);if(c!==S.scode){S.scl="";S.sz=""}S.scode=c},pCode=v=>{const c=codeOf(v);if(c!==S.pcode){S.pcl="";S.pz=""}S.pcode=c;S.lim=200};
const codeOf=v=>{v=String(v||"").trim();if(!I||!v||/^[\d-]+$/.test(v)||I.byCode[v.toUpperCase()])return v.toUpperCase();const h=W.nameHit(I,v);return h&&h.one?h.one:v.toUpperCase()};/* (v493) «كشمير» ← 31002 */
const val=id=>{const e=document.getElementById(id);return e?e.value:""};
function wire(){
 ROOT.addEventListener("submit",e=>{const f=e.target.getAttribute("data-wf");if(!f)return;e.preventDefault();
  if(f==="lk"){const c=codeOf(val("wsa-lkc"));if(c!==S.lkC){S.lkL="";S.lkZ=""}S.lkB=+val("wsa-lkb");S.lkC=c}else if(f==="fl"){S.code=codeOf(val("wsa-fcode"));S.lim=200;S.nl=30}
  else if(f==="sal")sCode(val("wsa-scode"));else if(f==="pur")pCode(val("wsa-pcode"));else if(f==="rc")S.rcode=val("wsa-rcode").trim();
  draw()});
 ROOT.addEventListener("change",e=>{const t=e.target,id=t.id||"",v=t.value;if(!ROOT.querySelector(".wsa-mn")||!ROOT.querySelector(".wsa-mn").contains(t)||t.closest(".wsa-emb"))return;
  if(t.getAttribute("data-wq")){S.qx[t.getAttribute("data-wq")]=Math.max(0,Math.min(+t.max,Math.round(+v)||0));t.value=S.qx[t.getAttribute("data-wq")];if(S.ok[t.getAttribute("data-wq")])draw();return}
 if(t.getAttribute("data-wdk")){const k=t.getAttribute("data-wdk");if(t.checked)delete S.off[k];else S.off[k]=1;draw();return}
  const map={"wsa-fbr":()=>{S.br=+v;S.lim=200;S.nl=30;if(S.nm==="br")S.nsel=S.br||null},"wsa-fvn":()=>{S.vn=v},"wsa-fcl":()=>{S.cl=v},"wsa-fz":()=>{S.z=v},"wsa-fper":()=>{S.per=v},"wsa-fcode":()=>{S.code=codeOf(v);S.nl=30},
   "wsa-sf":()=>{S.sf=v},"wsa-sbr":()=>{S.sbr=+v},"wsa-svn":()=>{S.svn=v},"wsa-scl":()=>{S.scl=v;S.sz=""},"wsa-sz":()=>{S.sz=v},"wsa-scode":()=>{sCode(v)},"wsa-pvn":()=>{S.pvn=v},"wsa-pcl":()=>{S.pcl=v;S.pz=""},"wsa-pz":()=>{S.pz=v},"wsa-pcode":()=>{pCode(v)},
   "wsa-lkw":()=>{S.lkW=t.checked?1:0},"wsa-lkb":()=>{S.lkB=+v},"wsa-lkz":()=>{S.lkZ=v},"wsa-lkc":()=>{const c=codeOf(v);if(c!==S.lkC){S.lkL="";S.lkZ=""}S.lkC=c},"wsa-rbr":()=>{S.rbr=+v;S.lim=200},"wsa-rp":()=>{S.rp=v},"wsa-rcode":()=>{S.rcode=v.trim()}};
  if(!map[id])return;map[id]();if(id==="wsa-sf"){LAST="";tick()}draw()});
 ROOT.addEventListener("mousedown",e=>{if(e.target.closest(".wdc-sg"))e.preventDefault()});/* الضغط على اقتراح كان يُخرج التركيز من الخانة فتُعاد الصفحة قبل الضغطة */
 ROOT.addEventListener("input",e=>{const t=e.target;if(t.id!=="wsa-lkc"||!I)return;const g=ROOT.querySelector(".wdc-sg"),v=UP(t.value),w=W.norm(t.value);if(!g)return;const a=v?Object.keys(I.byCode).filter(c=>c.indexOf(v)===0||(w.length>1&&W.norm(I.item(c)[0]).indexOf(w)>=0)).slice(0,8):[];g.innerHTML=a.map(c=>`<button type="button" data-wlk="${esc(c)}" data-notr><b>${esc(c)}</b> ${esc(I.item(c)[0]||"")}</button>`).join("")});/* (v532) اقتراحات البحث */
 ROOT.addEventListener("click",e=>{const b=e.target.closest("[data-wdt],[data-wdd],[data-wdf],[data-wpg],[data-wtab],[data-wchip],[data-wsp],[data-wtf],[data-wok],[data-wno],[data-wa],[data-wgo],[data-wrc],[data-wra],[data-wrp],[data-wrx],[data-wlk],[data-wsc],[data-wpv],[data-wrt],[data-wset],[data-wsb],[data-wsf],[data-wpf],[data-wpc],[data-wzl],[data-wcs],[data-wcg],[data-wck],[data-wlkl],[data-wns],[data-wnm],[data-wts],[data-wne],[data-wtk]");if(!b||!ROOT.contains(b))return;
  const g=k=>b.getAttribute(k);e.preventDefault();if(repClick(b))return;
  if(g("data-wpg")){go(g("data-wpg"));return}
  if(g("data-wset")){S.set=g("data-wset");draw();return}
  if(!I)return;const P=W.plan(I),byK=k=>P.rows.find(p=>pkey(p)===k);
  const okP=p=>{if(p.fr?A.X.transfer:A.X.dispatch)S.ok[pkey(p)]=p},rt=()=>nTrRows().filter(p=>p.fr+">"+p.to===S.ts);
  if(g("data-wns")!=null){S.nsel=+g("data-wns");S.br=0;S.nop=1;S.nl=30;S.ex=""}
  else if(g("data-wdt")){S.dh=+g("data-wdt");S.nl=30}else if(g("data-wdd")){const d=g("data-wdd");S.dd=S.dd===d?"":d;S.nl=30}else if(g("data-wdf")!=null)S.lkF=g("data-wdf")
  else if(g("data-wcs")){S.cs=+g("data-wcs");S.nop=1;S.nl=30;S.ex=""}
  else if(g("data-wcg")){if(!can())return;const x=cvG().find(y=>y.k===g("data-wcg"));if(x){x.ps.forEach(okP);toast("✓ اعتُمد — في شريط الإرسال")}}
  else if(g("data-wck")){S.sk["cv"+g("data-wck")]=1}
  else if(g("data-wnm")){S.nm=g("data-wnm");S.nsel=null;S.nl=30;S.nop=0}
  else if(g("data-wts")){S.ts=g("data-wts");S.nop=1;S.nl=30;S.ex=""}
  else if(g("data-wne")){const k=g("data-wne");S.ex=S.ex===k?"":k}
  else if(g("data-wtk")){const cl=g("data-wtk");rt().forEach(p=>{if(p.o.cl===cl)S.no[pkey(p)]=1})}
  else if(g("data-wtab")){S.tab=g("data-wtab");S.lim=200;S.nl=30;S.nop=0;S.ex=""}else if(g("data-wrt")){S.rtab=g("data-wrt");S.lim=200}else if(g("data-wchip"))S.chip=g("data-wchip");else if(g("data-wsp")){S.sp=g("data-wsp");S.lim=200}else if(g("data-wtf"))S.tfr=g("data-wtf");
  else if(g("data-wok")){S.ok[g("data-wok")]=byK(g("data-wok"));toast("✓ اعتُمد — في شريط الإرسال")}else if(g("data-wno")){S.no[g("data-wno")]=1;toast("✕ رُفض الاقتراح")}
  else if(g("data-wlk")){S.lkC=g("data-wlk");S.lkL="";S.lkF="";S.lkZ="";if(b.closest(".wdc-sg")){const i=document.getElementById("wsa-lkc");if(i)i.id=""}}/* حتى لا يكتب ما في الخانة فوق الاختيار */else if(g("data-wlkl")!=null){S.lkL=g("data-wlkl");S.lkZ=""}else if(g("data-wsc"))sCode(g("data-wsc"));else if(g("data-wpv")!=null)S.pvn=S.pvn===g("data-wpv")?"":g("data-wpv");
  else if(g("data-wsb")){const v=+g("data-wsb");S.sbr=S.sbr===v?0:v}else if(g("data-wsf")){S.sf=g("data-wsf");LAST="";tick()}else if(g("data-wpf")){S.pf=g("data-wpf");S.lim=200}
  else if(g("data-wpc"))pCode(g("data-wpc"));else if(g("data-wzl")!=null){const l=g("data-wzl");if(S.pg==="pur"){S.pcl=S.pcl===l?"":l;S.pz=""}else{S.scl=S.scl===l?"":l;S.sz=""}}
  else if(g("data-wgo")){const t=g("data-wgo");if(t==="trc"){S.pg="dist";S.nop=0;S.ts="";S.tab="tr";S.code=g("data-wc")||"";S.br=0;S.tfr="all";S.lim=200}else if(t==="lk"){S.pg="lk";S.lkB=+g("data-wb")||0;S.lkC=g("data-wc");S.lkL="";S.lkF="";try{window.scrollTo(0,0)}catch(e){}}else{S.pg="dist";S.tab=t;S.br=+g("data-wb");S.chip="all";S.lim=200}}
  else{const a=g("data-wa");
   if(a==="more")S.lim+=200;else if(a==="fo")S.fo=!S.fo;else if(a==="clr"){S.code=S.vn=S.cl=S.z="";S.per="ytd";S.lim=200}else if(a==="sclr"){S.scode=S.svn=S.scl=S.sz="";S.sbr=0}else if(a==="pclr"){S.pvn=S.pcode=S.pcl=S.pz="";S.lim=200}else if(a==="rclr"){S.rcode="";S.rbr=0}
   else if(a==="unno"){S.no={};S.sk={}}
   else if(a==="nmore")S.nl+=30;else if(a==="nback")S.nop=0;
   else if(a==="dcok"||a==="lkok"){if(!can())return;let n=0;const go1=p=>{if(p.fr?A.X.transfer:A.X.dispatch){okP(p);n++}};if(a==="dcok"){const X=dcView();if(X.sel)dcPick(X).forEach(x=>x.ps.forEach(go1))}else{const c=S.lkC||dcTop()[0];P.rows.filter(p=>p.o.c===c&&pOpen(p)).forEach(go1)}if(n)toast("✓ اعتُمد — في شريط الإرسال")}
   else if(a==="cvw"||a==="cvt"){if(!can())return;let n=0;cvG().filter(x=>x.s===S.cs).forEach(x=>x.ps.forEach(p=>{if(a==="cvw"?!p.fr:p.fr){okP(p);n++}}));if(n)toast("✓ اعتُمد — في شريط الإرسال")}
   else if(a==="okr"){if(!can())return;rt().forEach(okP);S.ts="";S.nop=0;toast("✓ اعتُمد — في شريط الإرسال")}
   else if(a==="nor"){rt().forEach(p=>{S.no[pkey(p)]=1});S.ts="";S.nop=0}else if(a==="unok")S.ok={};
   else if(a==="okall"){trRows(trAll(P)).slice(0,S.lim).forEach(p=>{S.ok[pkey(p)]=p});toast("✓ اعتُمد كل الظاهر")}
   else if(a==="orb"){if(A&&A.orbSet)A.orbSet(!A.orbOn())}else if(a==="send"){send();return}else if(a==="xl"){xl();return}}
  draw()});
}
function go(id){if(!PG.some(x=>x[0]===id))return;if(S.pg!==id){S.pg=id;S.lim=200;LAST="";tick()}draw();try{window.scrollTo(0,0)}catch(e){}}

/* ===== المديول ===== */
export function initWsa(ctx){C=ctx}
export function stopWsa(){if(TM){clearInterval(TM);TM=0}unembed();if(ROOT){ROOT.remove();ROOT=null}C=null;M=null;A=null;D=null;I=null;KEY="";LAST="";MSG="";SM=null;S.ok={};S.no={};S.qx={};S.sk={};S.off={};DCC=null}
export function wsaMount(host){if(!C||!host)return;if(!ROOT){ROOT=document.createElement("div");ROOT.id="wsa";wire();css()}
 if(!window.__tzAlQ){window.__tzAlQ=1;try{const q=window.__tzAlQ0||new URLSearchParams(location.search).get("al");if(q&&/^[a-z0-9]{1,12}$/.test(q)){S.pg="al";window.__tzAlGo=q;LAST=""}}catch(e){}}// (v512) من إشعار التنبيه العاجل
 if(C.q0){const q=C.q0();if(q!=null){ASKQ=String(q).trim().slice(0,200);S.pg="ask";LAST=""}}if(ROOT.parentNode!==host){host.appendChild(ROOT);LAST=""}tick();if(LAST==="")draw();if(!TM)TM=setInterval(tick,1500)}
export const wsaTabs=()=>C?PG.filter(x=>x[0]!=="al"||(A&&A.alCan)).map(x=>[x[0],x[1],x[2]]):[];
export const wsaTab=()=>S.pg;
export const wsaGo=id=>{if(C)go(id)};
export const wsaAsk=q=>{if(!C)return;ASKQ=String(q||"").trim().slice(0,200);const no=!ASKQ;go("ask");setTimeout(()=>{const el=document.getElementById("stk-ask");if(el&&no)try{el.focus()}catch(e){}},400)};/* ذيب المتجوّل */

/* ===== التصميم (ألوان اللوحة فقط) ===== */
function css(){if(document.getElementById("wsa-css"))return;const s=document.createElement("style");s.id="wsa-css";s.textContent=`
#wsa{--ink:#2a1d2c;--plum:#5f3a59;--plum2:#8a5a83;--plum3:#b48aab;--mv:#f2e5ee;--mv2:#f3edf1;--dk:#3d2b40;--card:#fffaf3;--soft:#f6eee3;--line:#e3d5c3;--line2:#ebe0d1;--mut:#74687a;--fld:#fffaf3;--on:#fffaf3;
--ok:#6f7d45;--okbg:#e9ecd9;--bad:#c4362b;--badbg:#fdecea;--hi:#b8720f;--hibg:#fff1d6;--hi2:#f6c770;--bl:#3d7cc9;--blbg:#e3f0fb;color:var(--ink)}
[data-theme=dark] #wsa{--ink:#f2e5ee;--plum:#cfb1c8;--plum2:#8a5a83;--plum3:#74687a;--mv:#382d3b;--mv2:#261c28;--dk:#1d1720;--card:#282029;--soft:#1d1720;--line:#382d3b;--line2:#2a1d2c;--mut:#a498a7;--fld:#1d1720;--on:#fffaf3;
--ok:#b9c68a;--okbg:#262a1b;--bad:#f1a5a0;--badbg:#40191a;--hi:#f6c770;--hibg:#3a2a08;--hi2:#8a5a00;--bl:#9cc7f0;--blbg:#14304d}
#wsa .wsa-in{display:flex;flex-direction:column;gap:12px;min-width:0}
#wsa .wsa-sd{background:#3d2b40;color:#f2e5ee;border-radius:18px;padding:8px;display:flex;flex-wrap:wrap;align-items:center;gap:3px}
#wsa .wsa-st{padding:0 8px;margin-inline-end:6px}#wsa .wsa-st b{display:block;font-size:14px;line-height:1.3;color:#fffaf3}#wsa .wsa-st small{font-size:10.5px;color:#b48aab}
#wsa .wsa-sd button{display:flex;align-items:center;gap:8px;border:0;background:transparent;color:#f2e5ee;text-align:start;padding:8px 10px;border-radius:12px;font:inherit;font-weight:700;font-size:13.5px;cursor:pointer}
#wsa .wsa-sd button:hover{background:#5f3a59}#wsa .wsa-sd button.on{background:#8a5a83;color:#fffaf3}
#wsa .wsa-sd button i{font-style:normal;width:22px;text-align:center}
#wsa .wsa-sd button em{margin-inline-start:auto;font-style:normal;font-size:11px;background:#c4362b;color:#fffaf3;border-radius:999px;padding:0 7px}
#wsa .wsa-ft{margin-inline-start:auto;font-size:11px;color:#b48aab;padding:2px 8px;line-height:1.6;text-align:end}#wsa .wsa-ft br{display:none}#wsa .wsa-ft .wsep{margin:0 4px}
#wsa .wsa-mn{display:flex;flex-direction:column;gap:12px;min-width:0}
#wsa .wsa-hd{display:flex;align-items:center;gap:10px 12px;flex-wrap:wrap}#wsa .wsa-hd h2{margin:0;font-size:20px}#wsa .wsa-hd .wm{font-size:12.5px}
#wsa input,#wsa select{font:inherit;color:var(--ink);border:1px solid var(--line);background:var(--fld);border-radius:10px;padding:6px 10px}
#wsa .wbt{font:inherit;font-weight:800;font-size:13px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:6px 12px;cursor:pointer;white-space:nowrap}
#wsa .wbt.p{background:#5f3a59;border-color:#5f3a59;color:#fffaf3}#wsa .wbt:disabled{opacity:.6;cursor:default}
#wsa .wsa-tb{display:flex;gap:4px;border-bottom:1px solid var(--line);overflow-x:auto}
#wsa .wsa-tb button{font:inherit;border:0;background:transparent;padding:8px 14px;font-weight:800;color:var(--mut);border-bottom:3px solid transparent;margin-bottom:-1px;cursor:pointer;white-space:nowrap}
#wsa .wsa-tb button.on{color:var(--plum);border-color:var(--plum)}
#wsa .wsa-tb button b{font-weight:800;color:var(--ink);background:var(--mv2);border-radius:999px;padding:0 8px;margin-inline-start:6px;font-size:12px}
#wsa .wsa-fl{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin:0}
#wsa .wsa-fl label{display:flex;flex-direction:column;gap:2px;font-size:11.5px;color:var(--mut);font-weight:700}
#wsa .wsa-fl select,#wsa .wsa-fl input{min-width:120px;font-size:13.5px}#wsa .wsa-fl input.wcd{width:120px;min-width:0;direction:ltr;text-align:center}
#wsa .wsp{margin-inline-start:auto;display:flex;gap:6px;flex-wrap:wrap}
#wsa .wsa-ch{display:flex;flex-wrap:wrap;gap:6px}
#wsa .wsa-ch button{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:4px 12px;font-weight:700;font-size:13px;display:flex;gap:6px;align-items:center;cursor:pointer}
#wsa .wsa-ch button.on{background:#5f3a59;border-color:#5f3a59;color:#fffaf3}#wsa .wsa-ch button i{width:8px;height:8px;border-radius:50%}
#wsa .wsa-cd{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
#wsa .wsa-cd>h3{margin:0;padding:10px 14px;font-size:15px;border-bottom:1px solid var(--line2);display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#wsa .wsa-cd>h3 .wm{font-size:12px;font-weight:600}#wsa .wsa-cd>h3 .wbt{margin-inline-start:auto}
#wsa .wsa-sc{overflow:auto;max-height:620px}#wsa .wsa-sc2{max-height:440px}
#wsa table.wsa-t{width:100%;border-collapse:collapse;font-size:13px}
#wsa .wsa-t th{position:sticky;top:0;background:var(--soft);text-align:start;padding:7px 10px;font-size:12px;color:var(--mut);font-weight:800;white-space:nowrap;border-bottom:1px solid var(--line);z-index:1}
#wsa .wsa-t td{padding:6px 10px;border-bottom:1px solid var(--line2);white-space:nowrap;vertical-align:middle}
#wsa .wsa-t tr:hover td{background:var(--mv2)}
#wsa .wnm{white-space:normal!important;min-width:150px;max-width:240px;color:var(--mut);font-size:12.5px}
#wsa .wy{white-space:normal!important;min-width:200px;font-size:12.5px;color:var(--mut)}
#wsa .wc{font-weight:800;color:var(--plum);direction:ltr;unicode-bidi:isolate}
#wsa .wn{font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}
#wsa .wm{color:var(--mut)}#wsa .wz0{color:var(--bad);font-weight:800}#wsa .wz1{color:var(--hi);font-weight:800}#wsa .wok{color:var(--ok);font-weight:800}
#wsa .wq{text-align:center}#wsa .wcen{text-align:center}#wsa .wsub{display:block;font-size:11px;color:var(--mut);font-weight:600}
#wsa .wqty{width:64px;text-align:center;padding:3px 6px;border-radius:8px}
#wsa .wab{display:flex;gap:4px}#wsa .wab button{font:inherit;border:1px solid var(--line);border-radius:8px;background:var(--fld);padding:2px 9px;font-weight:800;cursor:pointer;color:var(--ink)}
#wsa .wab .y{color:var(--ok);background:var(--okbg)}#wsa .wab .x{color:var(--bad)}
#wsa .wpl{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:1px 10px;font-weight:800;font-size:12.5px;white-space:nowrap}
#wsa .wpl.bad{background:var(--badbg);color:var(--bad)}#wsa .wpl.ok{background:var(--okbg);color:var(--ok)}#wsa .wpl.wh{background:var(--mv);color:var(--plum)}#wsa .wpl.tr{background:var(--blbg);color:var(--bl)}
#wsa .wsa-nt{padding:8px 14px;font-size:12px;color:var(--mut);background:var(--soft);border-top:1px solid var(--line2);line-height:1.8}#wsa .wsa-nt b{color:var(--ink)}
#wsa .wsa-mr{font:inherit;display:block;width:100%;border:0;border-top:1px solid var(--line2);background:var(--card);padding:8px;font-weight:800;color:var(--plum);cursor:pointer}
#wsa .wsa-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
#wsa .wsa-k>div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 14px}
#wsa .wsa-k small{display:block;color:var(--mut);font-weight:700;font-size:12px}#wsa .wsa-k b{font-size:24px;font-weight:800}#wsa .wsa-k i{font-style:normal;font-size:12px;font-weight:800;margin-inline-start:6px}
#wsa .wup{color:var(--ok)}#wsa .wdn{color:var(--bad)}
#wsa .wsa-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
#wsa .wbar{display:inline-block;height:8px;border-radius:4px;background:#8a5a83;vertical-align:middle;margin-inline-start:6px}
#wsa .wsa-ch2{padding:10px 14px 4px}#wsa .wsa-ch2 svg{width:100%;height:140px;display:block}#wsa .wax{display:flex;justify-content:space-between;font-size:11.5px;color:var(--mut);padding:2px 0 6px}
#wsa .wlnk{font:inherit;border:0;background:transparent;color:var(--plum);padding:0;cursor:pointer;font-weight:800;text-decoration:underline}
#wsa .wsm{display:none}#wsa .wsa-fo{display:none}
#wsa .wsa-lk{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;padding:14px;margin:0}
#wsa .wsa-lk label{display:flex;flex-direction:column;font-size:12px;color:var(--mut);font-weight:700;gap:3px}
#wsa .wsa-lk select,#wsa .wsa-lk #wsa-lkc{border-radius:12px;padding:10px 14px;font-size:16px;min-width:180px}
#wsa .wsa-lk #wsa-lkc{width:160px;min-width:0;direction:ltr;text-align:center;font-weight:800}
#wsa .wsa-lk .wbt{padding:10px 26px;font-size:15px}#wsa .wsa-lk .wck{flex-direction:row;align-items:center;gap:6px;margin-inline-start:auto}
#wsa .wsa-res{padding:14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;border-bottom:1px solid var(--line2)}#wsa .wbig{font-size:24px;font-weight:800}
#wsa .wsa-mx td.wq{min-width:56px;font-size:15px;font-weight:800}#wsa .wsa-mx td.wq small{display:block;font-size:10.5px;color:var(--mut);font-weight:600}
#wsa .wsa-mx td.we{color:var(--bad);background:var(--badbg)}#wsa .wsa-mx td.wo{color:var(--hi)}#wsa .wsa-mx td.wna{color:var(--line)}
#wsa .wsa-ask{display:flex;gap:8px}#wsa .wsa-ask input{flex:1;border-radius:14px;padding:12px 16px;font-size:16px}#wsa .wsa-ask .wbt{padding:0 22px;font-size:15px;border-radius:14px}
#wsa .wsa-ex{display:flex;flex-wrap:wrap;gap:6px}#wsa .wsa-ex button{font:inherit;border:1px dashed var(--plum3);background:var(--mv2);color:var(--plum);border-radius:999px;padding:4px 12px;font-weight:700;font-size:12.5px;cursor:pointer}
#wsa .wsa-an{padding:12px 14px;font-size:15px;line-height:1.9;border-bottom:1px solid var(--line2)}#wsa .wsa-an .wm{font-size:12.5px}#wsa .wgo{margin-top:6px}
#wsa .wsa-bk{position:sticky;bottom:10px;z-index:3;background:#3d2b40;color:#fffaf3;border-radius:14px;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;box-shadow:0 6px 20px rgba(42,29,44,.25)}
#wsa .wsa-bk .wm{color:#cfb1c8}#wsa .wsa-bk .wbt{border:0}
#wsa .wds{display:inline-block;border:0;border-radius:99px;padding:2px 10px;font-weight:700;font-size:12.5px;white-space:nowrap;background:var(--line2)}#wsa .wds.wdz{background:var(--badbg);color:var(--bad)}#wsa .wds.wdm{background:var(--hibg);color:var(--hi)}#wsa .wds.wdx{background:var(--blbg);color:var(--bl)}#wsa .wds.wdk{background:var(--mv2);color:var(--plum)}#wsa .wds b{color:inherit}#wsa .wsa-ac{margin:0 0 12px}#wsa .wsa-dc{border:1px solid var(--line2);border-radius:14px;overflow:hidden;margin:10px 0}#wsa .wsa-dc summary{cursor:pointer;padding:10px 14px;font-weight:700;color:var(--plum)}#wsa .stk-ai-nt{margin:0 0 10px;font-size:14px;color:var(--plum);display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.wsa-pv{background:var(--hibg);color:var(--hi);border:1px solid var(--hi2);border-radius:12px;padding:6px 12px;font-size:12.5px;font-weight:700}
#wsa .wsa-pv.wal2{background:var(--badbg);color:var(--bad);border-color:var(--bad)}
#wsa .wsa-wait{display:flex;gap:10px;align-items:center;justify-content:center;padding:60px 10px;color:var(--mut);font-weight:700}
#wsa .wsa-wait i{width:18px;height:18px;border-radius:50%;border:3px solid var(--line);border-top-color:#8a5a83;animation:wsaspin 1s linear infinite}
@keyframes wsaspin{to{transform:rotate(360deg)}}
#wsa .wsa-emb #stk>.sx-top,#wsa .wsa-emb #stk>.stk-hd,#wsa .wsa-emb #stk>.sx-cmd{display:none!important}
#wsa .wsn-n{font-style:normal;display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--mv2);color:var(--ink);font-size:11.5px;font-weight:800;margin-inline-end:6px}#wsa .wsa-tb button.on .wsn-n{background:var(--plum);color:var(--card)}
#wsa .wsn-say{margin:0;font-size:16.5px;font-weight:700;line-height:1.8}#wsa .wsn-say b{font-weight:800}#wsa .wsn-say .r{color:var(--bad)}#wsa .wsn-say .b{color:var(--bl)}#wsa .wsn-say .wm{font-weight:600;font-size:13.5px}
#wsa .wsn-lg{display:flex;gap:6px 16px;flex-wrap:wrap;align-items:center;font-size:12.5px;color:var(--mut)}#wsa .wsn-lg b{color:var(--ink);font-weight:800}#wsa .wsn-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-inline-end:5px;vertical-align:-1px}#wsa .wsn-lg .wbt{margin-inline-start:auto;padding:3px 10px;font-size:12px}
#wsa .wsn-lg i.w,#wsa .wsn-b3 .w{background:var(--ok)}#wsa .wsn-lg i.t,#wsa .wsn-b3 .t{background:var(--bl)}#wsa .wsn-lg i.x,#wsa .wsn-b3 .x{background:var(--mut)}
#wsa .wsn-md{display:grid;grid-template-columns:300px minmax(0,1fr);gap:12px;align-items:start}
#wsa .wsn-ls{background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden;position:sticky;top:8px;max-height:calc(100vh - 24px);display:flex;flex-direction:column}
#wsa .wsn-ls .sc{overflow:auto}
#wsa .wsn-sg{display:flex;gap:2px;margin:8px;padding:2px;background:var(--soft);border-radius:10px}#wsa .wsn-sg button{flex:1;font:inherit;border:0;background:transparent;border-radius:8px;padding:4px 8px;font-size:12.5px;font-weight:700;color:var(--mut);cursor:pointer}#wsa .wsn-sg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 2px rgba(42,29,44,.1)}
#wsa .wsn-li{display:block;width:100%;font:inherit;color:var(--ink);text-align:start;border:0;border-top:1px solid var(--line2);background:transparent;padding:9px 12px;cursor:pointer;position:relative}
#wsa .wsn-li:hover{background:var(--mv2)}#wsa .wsn-li.on{background:var(--mv)}#wsa .wsn-li.on:before{content:"";position:absolute;inset-inline-start:0;top:0;bottom:0;width:3px;background:var(--plum)}
#wsa .wsn-li .r1{display:flex;align-items:baseline;gap:6px}#wsa .wsn-li .nm{font-weight:800;font-size:14px;unicode-bidi:isolate}#wsa .wsn-li .cd{color:var(--mut);font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}#wsa .wsn-li .big{margin-inline-start:auto;font-weight:800;font-size:16px;color:var(--mut)}#wsa .wsn-li .big.r{color:var(--bad)}#wsa .wsn-li .big.b{color:var(--bl)}
#wsa .wsn-li .r2{display:flex;gap:4px;font-size:11.5px;color:var(--mut);margin-top:1px}#wsa .wsn-li .st{color:var(--hi)}
#wsa .wsn-b3{display:flex;height:6px;border-radius:3px;overflow:hidden;background:var(--line2);margin-top:6px}#wsa .wsn-b3 i{display:block}
#wsa .wsn-dt{min-width:0;display:flex;flex-direction:column;gap:8px}
#wsa .wsn-dh{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:8px}#wsa .wsn-dh h3{margin:0;font-size:19px;font-weight:800}
#wsa .wsn-ac{display:flex;gap:8px;flex-wrap:wrap}#wsa .wsn-ac .wbt{padding:9px 16px;font-size:14px;white-space:normal}#wsa .wbt.wsn-g{background:var(--ok);border-color:var(--ok);color:var(--card)}
#wsa .wsn-bk{display:none;align-self:flex-start}
#wsa .wsn-it{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 14px;display:grid;grid-template-columns:minmax(130px,200px) minmax(0,1fr) minmax(130px,190px);gap:12px;align-items:center}
#wsa .wsn-it .who{min-width:0}#wsa .wsn-it .who .wc,#wsa .wsn-it .who b{font-size:15px;font-weight:800;display:block}#wsa .wsn-it .who .wc{text-align:right}#wsa .wsn-it .who .n{display:block;font-size:12.5px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#wsa .wsn-cl{display:inline-block;font-size:12px;font-weight:700;background:var(--soft);border-radius:999px;padding:1px 9px;margin-top:3px;direction:ltr}
#wsa .wsn-it .sol{font-size:12.5px;line-height:1.9}#wsa .wsn-it .sol .ln{display:block}#wsa .wpl.wsn-x{background:var(--line2);color:var(--mut)}
#wsa .wsn-sb{font:inherit;font-size:12px;font-weight:700;border:1px solid var(--line);background:var(--fld);color:var(--ink);border-radius:8px;padding:1px 9px;margin-inline-end:4px;cursor:pointer}#wsa .wsn-sb.y{background:var(--okbg);color:var(--ok);border-color:var(--ok)}
#wsa .wsn-rl{display:flex;gap:4px;flex-wrap:wrap}
#wsa .wsn-z{width:40px;border:1px solid var(--line);border-radius:7px;text-align:center;background:var(--soft);padding:2px 0 3px}
#wsa .wsn-z s{display:block;text-decoration:none;font-size:10px;color:var(--mut);line-height:1.3;white-space:nowrap;overflow:hidden}#wsa .wsn-z b{display:block;font-size:15px;font-weight:800;line-height:1.25}#wsa .wsn-z u{display:block;text-decoration:none;font-size:11px;font-weight:800;line-height:1.2;min-height:13px;direction:ltr}
#wsa .wsn-z.e{background:var(--badbg);border-color:var(--bad)}#wsa .wsn-z.e b{color:var(--bad)}#wsa .wsn-z.l{background:var(--hibg);border-color:var(--hi)}#wsa .wsn-z.l b{color:var(--hi)}
#wsa .wsn-z.z{background:transparent;border-style:dashed}#wsa .wsn-z.z b{color:var(--mut);font-weight:600}
#wsa .wsn-z.fw u{color:var(--ok)}#wsa .wsn-z.ft u{color:var(--bl)}#wsa .wsn-z.fx u{color:var(--mut)}#wsa .wsn-z.hl{outline:2px solid var(--plum2);outline-offset:1px}
#wsa .wsn-rt{font-size:11.5px;color:var(--mut);font-weight:700;margin:2px 0}#wsa .wsn-rl+.wsn-rt{margin-top:8px}
#wsa .wsn-ed{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)}#wsa .wsn-ed label{display:flex;flex-direction:column;font-size:11px;color:var(--mut);font-weight:700;gap:2px}
#wsa .wsn-em{background:var(--card);border:1px dashed var(--line);border-radius:14px;padding:30px 16px;text-align:center;color:var(--mut)}#wsa .wsn-em b{display:block;color:var(--ink);font-size:15px;margin-bottom:2px}#wsa .wsn-ls .wsn-em{border:0}
#wsa .wsn-mr{border:1px solid var(--line);border-radius:999px;width:auto;margin:0 auto;padding:6px 18px}
#wsa .wsa-fl .wsn-fc{flex:1 1 200px}#wsa .wsa-fl .wsn-fc input.wcd{width:100%}
/* (v504) كارت النواقص: جدول صغير بـ 4 صفوف (المقاس · عند الفرع · المستودع · المقترح) */
#wsa .wsn-tbw{overflow-x:auto;max-width:100%}
#wsa .wsn-tb{border-collapse:separate;border-spacing:0;font-size:13px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--card);font-variant-numeric:tabular-nums}
#wsa .wsn-tb th,#wsa .wsn-tb td{padding:5px 0;min-width:48px;text-align:center;border-inline-start:1px solid var(--line2)}
#wsa .wsn-tb .rh{position:sticky;inset-inline-start:0;z-index:1;min-width:0;padding:5px 10px;text-align:start;font-weight:800;color:var(--mut);font-size:12px;white-space:nowrap;background:var(--soft);border-inline-start:0}
#wsa .wsn-tb thead th{background:var(--soft);font-weight:800;color:var(--ink)}
#wsa .wsn-tb tbody td{border-top:1px solid var(--line2)}
#wsa .wsn-tb td.pb{font-size:17px;font-weight:800}
#wsa .wsn-tb .e{background:var(--badbg)}#wsa .wsn-tb td.pb.e{color:var(--bad)}#wsa .wsn-tb .l{background:var(--hibg)}#wsa .wsn-tb td.pb.l{color:var(--hi)}
#wsa .wsn-tb th.hl{box-shadow:inset 0 -3px 0 var(--plum2)}
#wsa .wsn-tb td.pw{color:var(--mut)}#wsa .wsn-tb td.pw.y{color:var(--ok);font-weight:800}
#wsa .wsn-tb td.ps{font-weight:800}#wsa .wsn-tb td.ps.fw{color:var(--ok)}#wsa .wsn-tb td.ps.ft{color:var(--bl)}#wsa .wsn-tb td.ps.fx{color:var(--mut)}
#wsa .wiq-hd{padding:12px 14px;display:flex;flex-direction:column;gap:10px}#wsa .wiq-hd .t{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}#wsa .wiq-hd .t b{font-size:22px}#wsa .wiq-hd .t .n{font-size:16px;font-weight:700}
#wsa .wiq-ns{display:flex;gap:10px 28px;flex-wrap:wrap}#wsa .wiq-ns small{display:block;font-size:12px;color:var(--mut);font-weight:700}#wsa .wiq-ns b{font-size:22px;font-weight:800}#wsa .wiq-ns b.bl{color:var(--bl)}#wsa .wiq-ns .wm{font-size:12px}
#wsa .wiq-t td.nm{font-weight:800;position:sticky;inset-inline-start:0;background:var(--card);z-index:1}#wsa .wiq-t th:first-child{position:sticky;inset-inline-start:0;z-index:2}
#wsa .wiq-t tr.whr td{background:var(--mv);border-bottom:2px solid var(--plum2)}#wsa .wiq-t tr.whr td.nm{color:var(--plum)}#wsa .wiq-t tr.sel td{background:var(--hibg)}
#wsa .wiq-c{text-align:center;padding:4px 3px!important;min-width:44px}#wsa .wiq-c.z{color:var(--line)}#wsa .wiq-t .dm{opacity:.3}
#wsa .wiq-c i{font-style:normal;display:block;border-radius:7px;padding:3px 0;font-weight:800;font-size:14px}
#wsa .wiq-c i.h1{background:var(--mv2)}#wsa .wiq-c i.h2{background:var(--mv)}#wsa .wiq-c i.h3{background:var(--plum3);color:var(--on)}#wsa .wiq-c i.h4{background:var(--plum2);color:var(--on)}#wsa .wiq-c i.hw{background:var(--card);border:1px solid var(--plum3)}
#wsa .wiq-nr{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:10px}
#wsa .wsn-lg i.c1{background:var(--plum)}#wsa .wsn-lg i.c2{background:var(--plum3)}#wsa .wsn-lg i.x1{background:var(--bad)}
#wsa .wcv{display:flex;gap:4px;flex-wrap:wrap;align-items:flex-end}
#wsa .wcv-z{width:40px;text-align:center;display:block}#wsa .wcv-z>span{display:block}
#wsa .wcv-z .d{height:32px;display:flex;align-items:flex-end;justify-content:center}#wsa .wcv-z .d i{display:block;width:24px;border-radius:4px 4px 0 0;background:var(--plum3)}#wsa .wcv-z.c .d i{background:var(--plum)}
#wsa .wcv-z .p{font-size:9.5px;color:var(--mut);line-height:1.3}#wsa .wcv-z.c .p{color:var(--plum);font-weight:800}
#wsa .wcv-z .bx{border:1px solid var(--line);border-radius:7px;background:var(--soft);padding:2px 0 3px;margin-top:1px}#wsa .wcv-z .bx s{display:block;text-decoration:none;font-size:10px;color:var(--mut);line-height:1.3}#wsa .wcv-z .bx b{display:block;font-size:15px;font-weight:800;line-height:1.25}
#wsa .wcv-z.c.e .bx{background:var(--badbg);border-color:var(--bad)}#wsa .wcv-z.c.e .bx b{color:var(--bad)}#wsa .wcv-z.c.h .bx{background:var(--okbg);border-color:var(--ok)}#wsa .wcv-z.c.h .bx b{color:var(--ok)}
#wsa .wcv-z.n.e .bx{border-style:dashed;background:transparent}#wsa .wcv-z.n.e .bx b{color:var(--mut);font-weight:600}
#wsa .wcv-g{display:block;height:8px;border-radius:4px;background:var(--badbg);overflow:hidden;margin:3px 0 4px}#wsa .wcv-g i{display:block;height:100%;background:var(--ok)}
#wsa .wcv-p{display:inline-block;border-radius:999px;padding:0 9px;font-weight:800;font-size:12px;margin-inline-end:3px;direction:ltr;background:var(--line2);color:var(--mut)}#wsa .wcv-p.w{background:var(--okbg);color:var(--ok)}#wsa .wcv-p.t{background:var(--blbg);color:var(--bl)}#wsa .wcv-p.ok{outline:1px solid var(--ok)}
#wsa .wbl{color:var(--bl)}
#wsa .wsl-r{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1.3fr) 64px 58px;gap:10px;align-items:center;width:100%;font:inherit;color:var(--ink);background:transparent;border:0;border-bottom:1px solid var(--line2);padding:8px 14px;cursor:pointer;text-align:start}
#wsa .wsl-r:last-child{border-bottom:0}#wsa .wsl-r:hover{background:var(--mv2)}#wsa .wsl-r.on{background:var(--hibg)}
#wsa .wsl-r .nm{font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#wsa .wsl-r .nm small{font-weight:600;color:var(--mut);font-size:12px}
#wsa .wsl-r .tk{display:flex;justify-content:flex-start;direction:inherit;height:8px;border-radius:4px;background:var(--line2);overflow:hidden}#wsa .wsl-r .tk i{display:block;height:100%;border-radius:4px;background:var(--plum2)}#wsa .wsl-r.on .tk i{background:var(--plum)}
#wsa .wsl-r>b{font-size:15px;font-weight:800;text-align:end}#wsa .wsl-r .tl{font-size:12px;font-weight:800;text-align:end;color:var(--mut);white-space:nowrap}
#wsa .wsl-b{fill:var(--plum3)}#wsa .wsl-b.pk{fill:var(--plum)}
#wsa .wsl-col{display:flex;flex-direction:column;gap:12px;min-width:0}
#wsa .aqr{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;text-align:start}
#wsa .aqr-h{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 16px;background:var(--mv);border-bottom:1px solid var(--line)}
#wsa .aqr-h>b{font-size:12px;font-weight:800;color:var(--on);background:var(--plum2);border-radius:999px;padding:3px 10px;white-space:nowrap}
#wsa .aqr-q{font-weight:800;font-size:15px;flex:1;min-width:120px}#wsa .aqr-q:before{content:"«"}#wsa .aqr-q:after{content:"»"}
#wsa .aqr-d{font-size:12px;color:var(--mut);font-weight:600;white-space:nowrap}
#wsa .aqr-b{padding:14px 16px;display:flex;flex-direction:column;gap:12px;min-width:0}
#wsa .aqr-ans{margin:0;font-size:16px;font-weight:700;line-height:1.9}
#wsa .aqr-ns{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:8px}
#wsa .aqr-ns>div{background:var(--mv2);border-radius:12px;padding:8px 12px}#wsa .aqr-ns small{display:block;font-size:12px;color:var(--mut);font-weight:700}
#wsa .aqr-ns b{font-size:22px;font-weight:800}#wsa .aqr-ns b.r{color:var(--bad)}#wsa .aqr-ns b.g{color:var(--ok)}#wsa .aqr-ns b.b{color:var(--bl)}
#wsa .aqr-tt{margin:0;font-size:13px;font-weight:800;color:var(--mut)}
#wsa .aqr .aqr-b>.wsa-sc{border:1px solid var(--line2);border-radius:12px}
#wsa .aqr-mr{margin:0;font-size:12.5px;color:var(--mut);font-weight:600}
#wsa .aqr-nx{display:flex;gap:8px;flex-wrap:wrap}
#wsa .aqr-ft{margin:0;padding-top:10px;border-top:1px solid var(--line2);font-size:12px;color:var(--mut);line-height:1.8}
#wsa .aqr-old .stk-ai-ans{background:transparent;border:0;border-radius:0;padding:0;margin:0}#wsa .aqr-old .stk-ai-ans::before{display:none}
#wsa .aqr-old .stk-ttl{margin:0 0 10px}#wsa .aqr-old .stk-ttl h3,#wsa .aqr-old .sqa-h h3{font-size:18px;font-weight:800}
#wsa .aqr-old .stk-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:8px}
#wsa .aqr-old .stk-tile,#wsa .aqr-old .sqa-n>div{background:var(--mv2);border:0;border-radius:12px;padding:8px 12px}
#wsa .aqr-old .stk-tile b,#wsa .aqr-old .sqa-n>div b{font-size:22px;font-weight:800}
#wsa .aqr-old .stk-tile span,#wsa .aqr-old .sqa-n>div span{font-size:12px;font-weight:700;color:var(--mut)}
#wsa .aqr-old .stk-pan{background:transparent;border:1px solid var(--line2);border-radius:12px}
#wsa .aqr-old .stk-src{font-size:12px;color:var(--mut)}
#wsa .aqr-old .tw{max-height:460px;overflow:auto}#wsa .aqr-old .tw thead th{position:sticky;top:0;z-index:1;background:var(--card)}
@media (max-width:820px){
 #wsa .wsn-md{grid-template-columns:minmax(0,1fr)}#wsa .wsn-ls{position:static;max-height:none}#wsa .wsn-md.open .wsn-ls{display:none}#wsa .wsn-md:not(.open) .wsn-dt{display:none}#wsa .wsn-bk{display:inline-block}
 #wsa .wsn-it{grid-template-columns:minmax(0,1fr);gap:8px}#wsa .wsn-say{font-size:15px}#wsa .wsn-ac .wbt{flex:1 1 100%}#wsa .wsa-fl .wsn-fc{flex:1 1 100%}
#wsa .wsn-tb th,#wsa .wsn-tb td{min-width:36px}#wsa .wsn-tb .rh{padding:5px 6px;font-size:11px}#wsa .wsn-tb td.pb{font-size:15px}
#wsa .wsl-r{grid-template-columns:minmax(0,1fr) minmax(0,.7fr) 54px 50px;gap:6px;padding:8px 10px}
 #wsa .wsa-sd{flex-wrap:nowrap;overflow-x:auto;padding:6px;border-radius:14px;gap:2px}
 #wsa .wsa-st,#wsa .wsa-ft{display:none}#wsa .wsa-sd button{white-space:nowrap;padding:7px 10px;font-size:13px}
 #wsa .wsa-g2{grid-template-columns:minmax(0,1fr)}
 #wsa .wsa-fl select,#wsa .wsa-fl input{min-width:0;width:100%}#wsa .wsa-fl input.wcd{width:100%}#wsa .wsa-fl label{flex:1 1 44%}
 #wsa .whm{display:none}#wsa .wsm{display:block;font-size:11px;color:var(--mut);font-weight:600;max-width:140px;white-space:normal;direction:rtl}
 #wsa .wsa-fl:not(.op) .wx{display:none}#wsa .wsa-fo{display:inline-block}
 #wsa .wsa-lk label{flex:1 1 100%}#wsa .wsa-lk select,#wsa .wsa-lk #wsa-lkc{width:100%}#wsa .wsa-lk .wck{margin:0}
 #wsa .wsa-k{grid-template-columns:repeat(2,minmax(0,1fr))}
}
/* 📄 (19 ديسمبر) تقرير الصنف البسيط: كلاسات wrp- ، ألوان متغيرات #wsa (وللطباعة على #pa.wrpa) */
#pa.wrpa{--ink:#2a1d2c;--plum:#5f3a59;--plum2:#8a5a83;--mv:#f2e5ee;--card:#fffaf3;--soft:#f6eee3;--line:#e3d5c3;--line2:#ebe0d1;--mut:#74687a;--ok:#6f7d45;--okbg:#e9ecd9;--bad:#c4362b;--badbg:#fdecea;--hi:#b8720f;--hibg:#fff1d6;--bl:#3d7cc9;--blbg:#e3f0fb;color:#2a1d2c}
.wrp{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;text-align:start;color:var(--ink)}
.wrp-h{background:#3d2b40;color:#fffaf3;padding:14px 18px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.wrp-ht{flex:1;min-width:200px}
.wrp-ht small{display:block;font-size:12px;color:#cfb1c8;font-weight:600}
.wrp-ht h3{margin:2px 0 0;font-size:21px;font-weight:800;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;color:#fffaf3}
.wrp-ht h3 b{font-variant-numeric:tabular-nums;unicode-bidi:isolate}
.wrp-ht h3 span{font-weight:600;color:#e3c8dd;font-size:16px}
.wrp-m{font-size:12px;color:#cfb1c8;font-weight:600;line-height:1.7}
.wrp-hb{font:inherit;font-size:13px;font-weight:700;border-radius:10px;padding:7px 13px;background:rgba(255,250,243,.1);border:1px solid rgba(255,250,243,.22);color:#fffaf3;cursor:pointer}
.wrp-hb:hover{background:rgba(255,250,243,.18)}
.wrp-b{padding:18px;display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
.wrp-say{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:14px;align-items:stretch}
.wrp-sy{background:var(--mv);border-radius:14px;padding:12px 16px;display:flex;gap:10px}
.wrp-sy i{font-style:normal;font-size:21px;line-height:1.7}
.wrp-sy p{margin:0;font-size:15px;line-height:2;font-weight:600}
.wrp-sy p b{font-weight:800;font-variant-numeric:tabular-nums}
.wrp-kp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.wrp-k{background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.wrp-k em{display:block;font-style:normal;font-size:12px;color:var(--mut);font-weight:600}
.wrp-k b{display:block;font-size:24px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.25}
.wrp-k.wrp-kw b{color:var(--ok)}
.wrp-s h4{margin:0 0 2px;font-size:16px;font-weight:800;display:flex;align-items:center;gap:8px}
.wrp-s h4 u{text-decoration:none;background:var(--plum);color:var(--card);border-radius:50%;width:23px;height:23px;display:inline-grid;place-items:center;font-size:12.5px}
.wrp-sub{margin:0 0 10px;font-size:12.5px;color:var(--mut);font-weight:600}
.wrp-ch{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.wrp-ch button{font:inherit;font-size:12.5px;font-weight:700;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:4px 12px;cursor:pointer}
.wrp-ch button small{color:var(--mut);font-weight:600;margin-inline-start:6px}
.wrp-ch button.on{background:var(--plum);border-color:var(--plum);color:var(--card)}
.wrp-ch button.on small{color:var(--card);opacity:.8}
.wrp-tw{overflow:auto;border:1px solid var(--line);border-radius:12px;background:var(--card);max-height:480px}
.wrp-tw[hidden]{display:none}
.wrp-t{border-collapse:separate;border-spacing:0;width:100%;font-size:13px}
.wrp-t th{position:sticky;top:0;background:var(--soft);font-size:12px;color:var(--mut);font-weight:700;padding:8px 10px;text-align:center;white-space:nowrap;z-index:1}
.wrp-t td{padding:7px 10px;border-top:1px solid var(--line2);text-align:center;font-variant-numeric:tabular-nums;white-space:nowrap;background:var(--card)}
.wrp-t th:first-child,.wrp-t td:first-child{text-align:start;position:sticky;inset-inline-start:0;font-weight:700;z-index:2}
.wrp-t th:first-child{z-index:3}
.wrp-t tr.wrp-wh td{background:var(--mv);font-weight:800;border-bottom:2px solid var(--plum2)}
.wrp-t td.wrp-z{color:var(--bad);font-weight:800;background:var(--badbg)}
.wrp-t td.wrp-h2{background:var(--mv)}
.wrp-t td.wrp-h3{background:var(--plum2);color:#fffaf3}
.wrp-t td.wrp-tt{font-weight:800}
.wrp-t td.wrp-mu{color:var(--mut)}
.wrp-t td.wrp-zt{color:var(--bad);font-weight:800}
.wrp-y{text-align:start!important}
.wrp-y i{display:inline-block;height:6px;border-radius:3px;background:var(--plum2);vertical-align:middle;margin-inline-start:6px}
.wrp-gs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:10px;align-items:start}
.wrp-g{border:1px solid var(--line);border-radius:12px;background:var(--card);overflow:hidden}
.wrp-g>header{display:flex;align-items:center;gap:6px;padding:9px 12px;font-weight:800;font-size:13.5px}
.wrp-g>header>b{margin-inline-start:auto;font-variant-numeric:tabular-nums;white-space:nowrap}
.wrp-gw>header{background:var(--okbg);color:var(--ok)}
.wrp-gt>header{background:var(--blbg);color:var(--bl)}
.wrp-gn>header{background:var(--badbg);color:var(--bad)}
.wrp-gb{max-height:340px;overflow:auto}
.wrp-r{display:grid;grid-template-columns:minmax(0,104px) minmax(0,1fr);gap:4px 8px;padding:7px 12px;border-top:1px solid var(--line2);align-items:start;font-size:12.5px}
.wrp-ps{display:flex;flex-wrap:wrap;gap:4px}
.wrp-ps>span{border-radius:7px;padding:1px 7px;background:var(--soft);font-size:12px;font-weight:700}
.wrp-ps>span i{font-style:normal;color:var(--mut);font-weight:600}
.wrp-r small{grid-column:2;color:var(--mut);font-size:12px;font-weight:600}
.wrp-go{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.wrp-p{display:inline-block;border-radius:999px;padding:1px 9px;font-size:12px;font-weight:700;white-space:nowrap}
.wrp-p.wrp-lo{background:var(--badbg);color:var(--bad)}.wrp-p.wrp-ok{background:var(--okbg);color:var(--ok)}.wrp-p.wrp-hi{background:var(--hibg);color:var(--hi)}.wrp-p.wrp-nn{background:var(--soft);color:var(--mut)}
.wrp-pl{margin:10px 0 4px;font-size:13px;direction:ltr;text-align:end}
#pa.wrpa .wrp-tw{max-height:none;overflow:visible}#pa.wrpa .wrp-gb{max-height:none;overflow:visible}#pa.wrpa .wrp{border:0}
@media (max-width:1000px){.wrp-say{grid-template-columns:minmax(0,1fr)}}
@media (max-width:560px){.wrp-h{padding:12px}.wrp-b{padding:12px;gap:16px}.wrp-ht h3{font-size:18px}.wrp-sy p{font-size:14px}.wrp-k b{font-size:20px}.wrp-r{grid-template-columns:minmax(0,1fr)}.wrp-r small{grid-column:1}}
#wsa .wdc{overflow:visible}#wsa .wdc-n{margin:0;padding:0 14px 8px;font-size:11.5px;color:var(--mut)}#wsa .wdc-b{margin-top:5px;height:4px}#wsa .wdc-b i{background:var(--bad)}
#wsa .wdc-h{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:flex-start;padding:12px 16px 10px}#wsa .wdc-h .t{flex:1 1 320px;min-width:0}#wsa .wdc-h h3{margin:0;font-size:18px;font-weight:800;line-height:1.5}#wsa .wdc-h p{margin:0;font-size:13px;color:var(--mut);line-height:1.7}
#wsa .wdc-tg{margin:0;flex:0 0 230px}
#wsa .wdc-c{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:0 16px 12px}#wsa .wdc-c button{font:inherit;color:var(--ink);text-align:start;border:1px solid var(--line);background:var(--fld);border-radius:12px;padding:8px 12px;cursor:pointer;min-width:0}#wsa .wdc-c button:hover{border-color:var(--k)}#wsa .wdc-c button.on{border-color:var(--k);box-shadow:0 0 0 1px var(--k)}
#wsa .wdc-c .n{display:block;font-weight:700;font-size:13px}#wsa .wdc-c .n:before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--k);margin-inline-end:6px}#wsa .wdc-c button>b{font-size:23px;font-weight:800;margin-inline-end:6px}#wsa .wdc-c small{font-size:12px;color:var(--mut)}
#wsa .wdc-c .kwh{--k:var(--ok)}#wsa .wdc-c .kbr{--k:var(--bl)}#wsa .wdc-c .kbuy{--k:var(--bad)}#wsa .wdc-c .kway{--k:var(--mut)}
#wsa .wdc-a{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:0 16px 12px;font-size:12.5px}#wsa .wdc-a .wbt.p{padding:8px 18px;font-size:14px}
#wsa .wdc-l{border-top:1px solid var(--line)}#wsa .wdc-r{display:grid;grid-template-columns:20px minmax(110px,.9fr) minmax(0,2.3fr) 72px minmax(140px,1fr);gap:10px;align-items:center;padding:9px 16px;border-bottom:1px solid var(--line2)}#wsa .wdc-r.wdc-hd{font-size:12px;font-weight:800;color:var(--mut);padding-block:6px;background:var(--soft)}
#wsa .wdc-r .ck input{width:18px;height:18px;padding:0;accent-color:#5f3a59}#wsa .wdc-r .who{min-width:0}#wsa .wdc-r .who .wc{font-size:15px;text-align:start}#wsa .wdc-r .who .n{display:block;font-size:12.5px;color:var(--mut);overflow:hidden;text-overflow:ellipsis}#wsa .wdc-r .who small{font-weight:700}
#wsa .wdc-r .rl{min-width:0}#wsa .wdc-r .wsn-tb th,#wsa .wdc-r .wsn-tb td{padding-block:2px;min-width:40px}#wsa .wdc-r .wsn-tb .rh{padding:2px 10px}#wsa .wdc-r .wsn-tb td.pb{font-size:15px}#wsa .wdc-r .ls b{font-size:17px;font-weight:800}#wsa .wdc-r .ls small{display:none}
#wsa .wdc-r .dc,#wsa .wdc-t .dc{font-size:13px;line-height:1.7}#wsa .wdc-r .dc b{display:block}#wsa .dc small{color:var(--mut);font-size:12px}#wsa .wdc-r .dc small{display:block}#wsa .dc b.wh{color:var(--ok)}#wsa .dc b.wdc-tr{color:var(--bl)}#wsa .dc b.by{color:var(--bad)}#wsa .dc b.wy{color:var(--mut)}#wsa .wdc-r .dc .wsn-sb{margin-top:3px}
#wsa .wdc-q{position:relative}#wsa .wdc-sg{position:absolute;top:100%;inset-inline:0;z-index:5;background:var(--card);border-radius:12px;box-shadow:0 8px 24px rgba(42,29,44,.22);overflow:hidden;margin-top:4px}#wsa .wdc-sg:empty{display:none}#wsa .wdc-sg button{font:inherit;font-size:13.5px;color:var(--ink);display:block;width:100%;text-align:start;border:0;border-bottom:1px solid var(--line2);background:transparent;padding:9px 12px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#wsa .wdc-sg button:hover{background:var(--mv2)}
#wsa .wdc-tp{flex:1 0 100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;color:var(--mut);font-weight:700}#wsa .wdc-tp button,#wsa .wdc-f{font:inherit;font-size:12.5px;font-weight:700;border:1px solid var(--line);background:var(--fld);color:var(--ink);border-radius:8px;padding:2px 10px;cursor:pointer}#wsa .wdc-tp button.on,#wsa .wdc-f.on{background:var(--mv);color:var(--plum);border-color:var(--plum3)}
#wsa .wdc-v{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;padding:14px 18px;border-inline-start:5px solid var(--k)}#wsa .wdc-v .t{flex:1 1 340px;min-width:0;font-size:13px}#wsa .wdc-v h3{margin:2px 0;font-size:20px;font-weight:800;line-height:1.45}#wsa .wdc-v p{margin:0;font-size:14px;font-weight:700}#wsa .wdc-v dl{display:flex;flex-wrap:wrap;gap:8px 22px;margin:0}#wsa .wdc-v dt{font-size:12px;color:var(--mut);font-weight:700}#wsa .wdc-v dd{margin:0;font-size:20px;font-weight:800}#wsa .wdc-v>.wbt{padding:9px 16px;font-size:14px;white-space:normal}
#wsa .wdc-v.sz{--k:var(--bad)}#wsa .wdc-v.sm{--k:var(--hi)}#wsa .wdc-v.sx{--k:var(--bl)}#wsa .wdc-v.sk{--k:var(--ok)}#wsa .wdc-v.sd{--k:var(--mut)}
#wsa .wdc-g{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(0,1fr);gap:12px;align-items:start}#wsa .wdc-t .dc{min-width:160px;white-space:normal}#wsa .wdc-t th,#wsa .wdc-t td{padding-inline:8px}#wsa .wdc-hn{display:block;font-size:11.5px;color:var(--mut);margin-top:2px}#wsa .wds.wdd{background:var(--line2);color:var(--mut)}#wsa .wdc-t tr.sel td,#wsa .wdc-m tr.sel td{background:var(--mv)}
#wsa .wdc-bl{display:inline-block;width:72px;height:8px;border-radius:4px;position:relative;background:linear-gradient(to left,var(--line2) 11.6%,var(--okbg) 11.6% 50%,var(--line2) 50%)}[dir=ltr] #wsa .wdc-bl{background:linear-gradient(to right,var(--line2) 11.6%,var(--okbg) 11.6% 50%,var(--line2) 50%)}#wsa .wdc-bl i{position:absolute;top:-2px;width:4px;height:12px;border-radius:2px;background:var(--ok)}#wsa .wdc-bl i.r{background:var(--bad)}#wsa .wdc-bl i.b{background:var(--bl)}
#wsa .wdc-cl{padding:8px 14px}#wsa .wdc-cl em{font-style:normal;font-size:11px;background:var(--badbg);color:var(--bad);border-radius:999px;padding:0 6px}#wsa .wdc-m td:first-child,#wsa .wdc-m th:first-child{position:sticky;inset-inline-start:0;background:var(--card);z-index:1}#wsa .wdc-m th:first-child{background:var(--soft);z-index:2}#wsa .wdc-m .whr td{background:var(--soft);font-weight:800}
#wsa .wdc-m td.hm,#wsa .wdc-lg .hm{background:var(--badbg);color:var(--bad);font-weight:800}#wsa .wdc-m td.hx,#wsa .wdc-lg .hx{background:var(--blbg);color:var(--bl);font-weight:700}#wsa .wdc-m td.z{color:var(--mut)}#wsa .wdc-lg{display:flex;gap:16px}#wsa .wdc-lg i{display:inline-block;width:13px;height:13px;border-radius:4px;vertical-align:-2px;margin-inline-end:5px}
@media(max-width:1240px){#wsa .wdc-g{grid-template-columns:minmax(0,1fr)}}
@media(max-width:1020px){#wsa .wdc-r.wdc-hd{display:none}#wsa .wdc-r{grid-template-columns:20px minmax(0,1fr) auto;align-items:start;gap:6px 10px}#wsa .wdc-r .ck{grid-area:1/1}#wsa .wdc-r .who{grid-area:1/2}#wsa .wdc-r .ls{grid-area:1/3;text-align:end}#wsa .wdc-r .ls small{display:inline;color:var(--mut);font-size:11.5px}#wsa .wdc-r .rl{grid-area:2/2/3/-1}#wsa .wdc-r .dc{grid-area:3/2/4/-1}}
@media(max-width:700px){#wsa .wdc-c{grid-template-columns:repeat(2,minmax(0,1fr));padding-inline:12px}#wsa .wdc-h,#wsa .wdc-a,#wsa .wdc-r{padding-inline:12px}#wsa .wdc-tg{flex:1 0 100%}#wsa .wdc-v{padding:12px 14px}#wsa .wdc-v>.wbt{width:100%}}
/* .cd و.sc متاخدان في اللوحة (كارت بحشو ومحاذاة وسط) */#wsa .wdc-sc{overflow:auto}#wsa .wsn-li .wdc-cd{text-align:start;min-width:0}
#wsa .wsn-tb th.rh,#wsa .wsn-tb td.rh{display:table-cell}/* .rh عامة في اللوحة = flex */
`;document.head.appendChild(s)}
