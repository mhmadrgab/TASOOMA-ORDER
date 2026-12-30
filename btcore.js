// 🏦 (v343) منطق التحويلات البنكية بلا واجهة (يختبره dev-tools/pg/test-btcore.mjs)
import {N,nrm,isDate,addD} from "./hrcore.js";
export const ST={wait:"بانتظار التعميد",ok:"معمّد",pr:"رُفع للبنك وجارٍ المعالجة",paid:"تم التحويل",no:"مرفوض",x:"مسحوب"};
export const KIND={sup:"مورد",srv:"خدمات",rent:"إيجار",gov:"جهة حكومية",emp:"موظف",oth:"أخرى"};
// العملة: [المفرد، المثنى، الجمع، المنصوب، مؤنث؟، أجزاؤها بنفس الترتيب]
export const CUR={SAR:["ريال سعودي","ريالان سعوديان","ريالات سعودية","ريالاً سعودياً",0,["هللة","هللتان","هللات","هللة",1]],USD:["دولار أمريكي","دولاران أمريكيان","دولارات أمريكية","دولاراً أمريكياً",0,["سنت","سنتان","سنتات","سنتاً",0]],EUR:["يورو","يورو","يورو","يورو",0,["سنت","سنتان","سنتات","سنتاً",0]],CNY:["يوان صيني","يوانان صينيان","يوانات صينية","يواناً صينياً",0,["فن","فنان","فنات","فناً",0]],TRY:["ليرة تركية","ليرتان تركيتان","ليرات تركية","ليرة تركية",1,["قرش","قرشان","قروش","قرشاً",0]],AED:["درهم إماراتي","درهمان إماراتيان","دراهم إماراتية","درهماً إماراتياً",0,["فلس","فلسان","فلوس","فلساً",0]],EGP:["جنيه مصري","جنيهان مصريان","جنيهات مصرية","جنيهاً مصرياً",0,["قرش","قرشان","قروش","قرشاً",0]],GBP:["جنيه إسترليني","جنيهان إسترلينيان","جنيهات إسترلينية","جنيهاً إسترلينياً",0,["بنس","بنسان","بنسات","بنساً",0]]};
export const CURS=Object.keys(CUR);
// رمز البنك في الآيبان السعودي (الخانتان بعد رقم التحقق). ما ليس هنا يكتبه الموظف بيده
const BANK={"05":"مصرف الإنماء","10":"البنك الأهلي السعودي","15":"بنك البلاد","20":"بنك الرياض","30":"البنك العربي الوطني","40":"البنك الأهلي السعودي","45":"البنك السعودي الأول","50":"البنك السعودي الأول","55":"البنك السعودي الفرنسي","60":"بنك الجزيرة","65":"البنك السعودي للاستثمار","80":"مصرف الراجحي","90":"بنك الخليج الدولي","95":"بنك الإمارات دبي الوطني"};
export const BANKS=[...new Set(Object.keys(BANK).map(k=>BANK[k]))];
const AR="٠١٢٣٤٥٦٧٨٩",FA="۰۱۲۳۴۵۶۷۸۹";
export const digits=s=>String(s||"").replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/[۰-۹]/g,d=>FA.indexOf(d));
export const ibanN=s=>digits(s).toUpperCase().replace(/[^0-9A-Z]/g,"");
export const ibanF=s=>ibanN(s).replace(/(.{4})(?=.)/g,(m,a)=>a+" ");
// نفس bt_iban في القواعد: باقي القسمة على 97 = 1
export function ibanOk(s){
 const t=ibanN(s);if(!/^[A-Z]{2}[0-9]{2}[0-9A-Z]{11,30}$/.test(t))return false;
 const r=t.slice(4)+t.slice(0,4);let m=0;
 for(let i=0;i<r.length;i++){const c=r.charCodeAt(i),v=c>64?String(c-55):r[i];for(let k=0;k<v.length;k++)m=(m*10+(+v[k]))%97}
 return m===1}
// حالة الآيبان أثناء الكتابة: "" فارغ · part ناقص · bad خطأ · ok سليم (loc = تحويل محلي، سعودي فقط)
export function ibanState(s,loc){
 const t=ibanN(s);if(!t)return "";
 if(loc){if("SA".indexOf(t.slice(0,2))!==0)return "bad";if(/[^0-9]/.test(t.slice(2,4)))return "bad";if(t.length<24)return "part";if(t.length>24)return "bad"}
 else if(t.length<15)return "part";
 return ibanOk(t)?"ok":"bad"}
export const bankOf=s=>{const t=ibanN(s);return /^SA\d{4}/.test(t)?BANK[t.slice(4,6)]||"":""};
export function num(s){const x=digits(s).replace(/٫/g,".").replace(/[,٬\s]/g,"");return /^\d+(\.\d{1,2})?$/.test(x)?+x:NaN}
export const money=v=>N(v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
// حساب المستفيد: الآيبان، أو رقم الحساب للدولي
export const accOf=d=>d.iban||String(d.acc||"").toUpperCase().replace(/\s/g,"");
export const sums=L=>{const m={};L.forEach(d=>{m[d.cur]=Math.round(((m[d.cur]||0)+N(d.amt))*100)/100});return Object.keys(m).sort((a,b)=>CURS.indexOf(a)-CURS.indexOf(b)).map(c=>[c,m[c]])};
// ---------- التفقيط ----------
const M1=["","واحد","اثنان","ثلاثة","أربعة","خمسة","ستة","سبعة","ثمانية","تسعة","عشرة"],F1=["","واحدة","اثنتان","ثلاث","أربع","خمس","ست","سبع","ثمان","تسع","عشر"],T10=["","","عشرون","ثلاثون","أربعون","خمسون","ستون","سبعون","ثمانون","تسعون"],H1=["","مئة","مئتان","ثلاثمئة","أربعمئة","خمسمئة","ستمئة","سبعمئة","ثمانمئة","تسعمئة"];
function w99(n,f){const A=f?F1:M1;if(n<=10)return A[n];
 if(n<20){const u=n-10;if(u===1)return f?"إحدى عشرة":"أحد عشر";if(u===2)return f?"اثنتا عشرة":"اثنا عشر";return (f&&u===8?"ثماني":A[u])+(f?" عشرة":" عشر")}
 const u=n%10;return (u?(f&&u===8?"ثمانٍ":A[u])+" و":"")+T10[Math.floor(n/10)]}
function w999(n,f){const h=Math.floor(n/100),r=n%100;return [H1[h],r?w99(r,f):""].filter(Boolean).join(" و")}
function scale(n,S){if(n===1)return S[0];if(n===2)return S[1];const r=n%100;let w=w999(n,0);if(r===0)w=w.replace(/مئتان$/,"مئتا");return w+" "+(r>=3&&r<=10?S[2]:r>=11?S[3]:S[0])}
function words(n,f){const P=[],b=Math.floor(n/1e9),m=Math.floor(n/1e6)%1000,t=Math.floor(n/1000)%1000,r=n%1000;
 if(b)P.push(scale(b,["مليار","ملياران","مليارات","ملياراً"]));if(m)P.push(scale(m,["مليون","مليونان","ملايين","مليوناً"]));if(t)P.push(scale(t,["ألف","ألفان","آلاف","ألفاً"]));if(r)P.push(w999(r,f));return P.join(" و")}
function count(n,U){if(n===1)return U[0]+" "+(U[4]?"واحدة":"واحد");if(n===2&&U[1]!==U[0])return U[1];
 const r=n%100,un=r>=3&&r<=10?U[2]:r>=11?U[3]:U[0];let w=words(n,U[4]);
 // المضاف: تسقط نون المثنى والتنوين قبل اسم العملة (ألفا ريال، خمسة عشر ألف ريال)
 if(r===0)w=w.replace(/(مئت|ألف|مليون|مليار)ان$/,(m,a)=>a+"ا").replace(/(ألف|مليون|مليار)اً$/,(m,a)=>a);
 if(U[4]&&r===8)w=w.replace(/ثمان$/,"ثماني");
 return w+" "+un}
export function tafqeet(v,cur){const U=CUR[cur]||CUR.SAR,c=Math.round(N(v)*100),n=Math.floor(c/100),s=c%100;if(c<=0)return "";
 const P=[];if(n)P.push(count(n,U));if(s)P.push(count(s,U[5]));return "فقط "+P.join(" و")+" لا غير"}
// ---------- تنبيهات المراجعة: من الطلبات التي يراها المستخدم فقط ----------
const DAY=864e5,live=d=>d.st!=="no"&&d.st!=="x";
export function flags(d,L){
 const a=accOf(d),o=L.filter(x=>x.id!==d.id),F=[],same=o.filter(x=>a&&accOf(x)===a);
 const t=N(d.ts)||Date.now(),dup=same.filter(x=>live(x)&&x.cur===d.cur&&N(x.amt)===N(d.amt)&&Math.abs(N(x.ts)-t)<30*DAY);
 if(dup.length)F.push({k:"dup",lv:2,x:dup[0]});
 const mm=same.filter(x=>live(x)&&nrm(x.bn)!==nrm(d.bn));if(mm.length)F.push({k:"name",lv:2,x:mm[0]});
 const ch=o.filter(x=>live(x)&&nrm(x.bn)===nrm(d.bn)&&accOf(x)&&accOf(x)!==a).sort((p,q)=>N(q.ts)-N(p.ts));if(ch.length&&!same.some(x=>nrm(x.bn)===nrm(d.bn)&&x.st==="paid"))F.push({k:"acc",lv:2,x:ch[0]});
 const pd=same.filter(x=>x.st==="paid").length;F.push(pd?{k:"known",lv:0,n:pd}:{k:"new",lv:1});
 return F}
// المستفيدون السابقون (بلا تكرار، الأحدث أولاً) لتعبئة النموذج
export function payees(L){const m=new Map();L.slice().sort((a,b)=>N(b.ts)-N(a.ts)).forEach(d=>{if(d.st==="no")return;const k=accOf(d)+"|"+nrm(d.bn);if(!m.has(k))m.set(k,d)});return [...m.values()]}
export const STEP={new:"رفع الطلب",ok:"عمّد الطلب",pr:"رفع الطلب للبنك (معالجة)",no:"رفض الطلب",paid:"سجّل التحويل",x:"سحب الطلب",ed:"عدّل بيانات الطلب",un:"تراجع عن الخطوة السابقة"};
// إلى أين يعود الطلب عند التراجع (نفس القاعدة). ⚙️ (v386) قيد المعالجة ← معمّد، وتم التحويل ← قيد المعالجة لو مرّ بها (وإلا معمّد)
export const undoTo=x=>{const st=typeof x==="string"?x:x&&x.st;if(st==="no"&&isC(x))return "";/* 💳 (v553) رفض كشف البطاقة أعاد عملياته لصاحبها */if(st==="paid"){if(x&&typeof x==="object"){const o=eff(x.h),p=o[o.length-2];if(p&&p.s==="pr")return "pr"}return "ok"}return st==="pr"?"ok":st==="ok"||st==="no"?"wait":""};
// السجل الساري: كل «un» يلغي الخطوة السابقة له
// ✏️ (v594) خطوة «ed» (تعديل الاسم أو مركز التكلفة) لا تغيّر الحالة، فلا تدخل السجل الساري ولا يلغيها «un»
export function eff(h){const o=[];(h||[]).forEach(x=>{if(x.s==="ed")return;if(x.s==="un")o.pop();else o.push(x)});return o}
// آخر خطوة سارية بهذا النوع (كل «un» يلغي ما قبله)
export function lastStep(d,s){const o=eff(d.h);for(let i=o.length-1;i>=0;i--)if(o[i].s===s)return o[i];return null}
// ---------- 💳 (v369) المدفوعات: سداد الفواتير والمدفوعات الحكومية والضرائب والتأمينات ----------
// نفس الطلب في btr بنفس المراحل، وفيه t:"p" و pc نوع السداد، bl الجهة، sn رقم الاشتراك/الحساب/السداد، sv الخدمة، per الفترة (سنة-شهر)
export const isP=d=>!!d&&d.t==="p";
export const PC={bill:"سداد فاتورة",gov:"مدفوعات حكومية",tax:"الضرائب والتأمينات"};
export const PCS={bill:"كهرباء، مياه، اتصالات، إنترنت",gov:"الجوازات، مكتب العمل، المرور، البلدية",tax:"الزكاة والضريبة، التأمينات الاجتماعية"};
export const PSN={bill:"رقم الحساب أو الاشتراك",gov:"رقم الإقامة أو الهوية أو رقم السداد",tax:"رقم السداد أو الرقم المميز"};
export const PBL={bill:["الشركة السعودية للكهرباء","شركة المياه الوطنية","stc","موبايلي","زين","سلام"],gov:["الجوازات","وزارة الموارد البشرية (مكتب العمل)","المرور","البلدية","وزارة التجارة","الغرفة التجارية","الأحوال المدنية"],tax:["هيئة الزكاة والضريبة والجمارك","المؤسسة العامة للتأمينات الاجتماعية"]};
export const PSV={"الجوازات":["تجديد إقامة","تأشيرة خروج وعودة","تأشيرة خروج نهائي","نقل خدمات","إصدار إقامة"],"وزارة الموارد البشرية (مكتب العمل)":["رخصة عمل","المقابل المالي","تغيير مهنة"],"المرور":["مخالفات مرورية","تجديد رخصة سير","تجديد رخصة قيادة","نقل ملكية"],"البلدية":["رخصة محل","رخصة لوحة","غرامة"],"وزارة التجارة":["تجديد السجل التجاري","تسجيل علامة تجارية"],"الغرفة التجارية":["تجديد الاشتراك"],"الأحوال المدنية":["تجديد هوية"],"هيئة الزكاة والضريبة والجمارك":["ضريبة القيمة المضافة","الزكاة","ضريبة الاستقطاع","رسوم جمركية"],"المؤسسة العامة للتأمينات الاجتماعية":["الاشتراكات الشهرية","غرامة تأخير"]};
export const snN=s=>digits(s).toUpperCase().replace(/[^0-9A-Z-]/g,"").slice(0,30);
export const snOk=s=>/^[0-9A-Z-]{3,30}$/.test(snN(s))&&/[0-9]/.test(snN(s));
// اسم الطرف الآخر في القوائم: المستفيد أو الجهة
export const toOf=d=>isC(d)?String(d.by&&d.by.n||""):isP(d)?d.bl:d.bn;
// ---------- 💳 (v553) كشف بطاقة الشركة: طلب في btr بـ t:"c"، وعملياته L كما أُرسلت [{i,dt,c,m,w,a}] ----------
export const isC=d=>!!d&&d.t==="c";
export const opSum=L=>Math.round((L||[]).reduce((s,o)=>s+N(o.a),0)*100)/100;
// مجموع كل نوع، الأكبر أولاً: [[النوع، المجموع]]
export const opCats=L=>{const m={};(L||[]).forEach(o=>{m[o.c]=(m[o.c]||0)+N(o.a)});return Object.keys(m).map(k=>[k,Math.round(m[k]*100)/100]).sort((a,b)=>b[1]-a[1])};
// الحالة بحسب النوع: «تم السداد» للمدفوعات
export const stOf=d=>(isP(d)||isC(d))&&d.st==="paid"?"تم السداد":(isP(d)||isC(d))&&d.st==="ok"?"معمّد لم يُسدَّد":ST[d.st]||"";
const pkey=d=>nrm(d.bl)+"|"+snN(d.sn);
// تنبيهات المراجعة للمدفوعات: نفس الرقم ونفس المبلغ خلال 30 يوماً، نفس الرقم عن نفس الفترة، وعدد مرات السداد السابقة
export function flagsP(d,L){
 const k=pkey(d),o=L.filter(x=>x.id!==d.id&&isP(x)&&pkey(x)===k),F=[],t=N(d.ts)||Date.now();
 const dup=o.filter(x=>live(x)&&N(x.amt)===N(d.amt)&&Math.abs(N(x.ts)-t)<30*DAY);if(dup.length)F.push({k:"dup",lv:2,x:dup[0]});
 const pr=d.per?o.filter(x=>live(x)&&x.per===d.per&&dup.indexOf(x)<0):[];if(pr.length)F.push({k:"per",lv:2,x:pr[0]});
 const pd=o.filter(x=>x.st==="paid").length;F.push(pd?{k:"pknown",lv:0,n:pd}:{k:"pnew",lv:1});
 return F}
// الجهات السابقة (بلا تكرار، الأحدث أولاً) لتعبئة نموذج السداد
export function billers(L){const m=new Map();L.filter(isP).sort((a,b)=>N(b.ts)-N(a.ts)).forEach(d=>{if(d.st==="no")return;const k=pkey(d);if(!m.has(k))m.set(k,d)});return [...m.values()]}
// ---------- 🔁 (v369) الدفعات المتكررة btp/{id} ----------
// {nm, محتوى الطلب نفسه (amt اختياري: بلا مبلغ = تذكير فقط), fq أشهر 1|3|6|12, dy يوم الشهر, nx الموعد القادم, ld يُرفع قبله بكم يوم, end?, on, by, ts, upd, cnt?, lst?}
// السيرفر (push-server btRecur) يرفع الطلب يوم nx − ld بنفس الحساب، ثم ينقل nx للدورة التالية
export const FQ={1:"شهرياً",3:"كل 3 أشهر",6:"كل 6 أشهر",12:"سنوياً"};
export const LD=[0,1,3,5,7,10,15];
const p2=n=>(n<10?"0":"")+n;
// يضيف m شهراً ويثبّت اليوم dy (آخر الشهر لو أقصر: 31 ← 28 فبراير)
export function addM(ds,m,dy){const y=+ds.slice(0,4),mo=+ds.slice(5,7)-1+(+m||0),Y=y+Math.floor(mo/12),M=(mo%12+12)%12,last=new Date(Date.UTC(Y,M+1,0)).getUTCDate();return Y+"-"+p2(M+1)+"-"+p2(Math.min(+dy||+ds.slice(8,10),last))}
// أول موعد بعد اليوم t (يتخطّى الدورات الفائتة)
export function nextAfter(nx,fq,dy,t){let n=nx,k=0;while(n<=t&&k++<600)n=addM(n,fq,dy);return n}
// يوم رفع الطلب
export const raiseOn=p=>addD(p.nx,-(+p.ld||0));
export const tplDue=(p,t)=>p.on===true&&isDate(p.nx)&&raiseOn(p)<=t&&(!p.end||p.nx<=p.end);
// الحقول التي تنتقل من القالب للطلب
export const BODY=["t","pc","bl","sn","sv","k","z","bn","iban","acc","sw","bk","cty","amt","cur","why","ref","cc"];
export const bodyOf=d=>{const o={};BODY.forEach(k=>{if(d[k]!==undefined&&d[k]!=="")o[k]=d[k]});return o};
// ---------- 🏷 (v594) مركز التكلفة + كشف حساب المستفيد ----------
// cc = كود الفرع (3 أرقام) أو 000 الإدارة أو 001 المستودع أو GEN عام على الشركة. الطلبات الأقدم بلا cc = «غير محدد»
export const CCX={"000":"الإدارة","001":"المستودع",GEN:"عام على الشركة"};
export const ccOk=s=>/^([0-9]{3}|GEN)$/.test(String(s||""));
// مفتاح المستفيد: التحويل بحسابه (فتعديل الاسم لا يقسم الكشف)، والسداد بجهته. كشف البطاقة بلا مستفيد
export const benKey=d=>!d||isC(d)?"":isP(d)?"p|"+nrm(d.bl):"t|"+accOf(d);
const r2=v=>Math.round(N(v)*100)/100,alive=d=>d.st!=="no"&&d.st!=="x",pdt=d=>String(d.pd&&d.pd.dt||"");
// المستفيدون من الطلبات المرئية: {k,p سداد؟,nm آخر اسم,bk,acc,names أسماء أخرى سُجّل بها,n المنفَّذ,np تحت الإجراء,last آخر تنفيذ,paid وpend [[عملة,مجموع]]}، الأحدث حركة أولاً
export function bens(L){const m=new Map();
 (L||[]).filter(d=>benKey(d)&&alive(d)).sort((a,b)=>N(b.ts)-N(a.ts)).forEach(d=>{const k=benKey(d),nm=toOf(d);let o=m.get(k);
  if(!o){o={k,p:isP(d),nm,bk:isP(d)?"":d.bk||"",acc:isP(d)?"":accOf(d),iban:!isP(d)&&!!d.iban,pc:d.pc||"",names:[],n:0,np:0,last:"",ts:N(d.ts),P:[],W:[]};m.set(k,o)}
  if(nm&&nrm(nm)!==nrm(o.nm)&&!o.names.some(x=>nrm(x)===nrm(nm)))o.names.push(nm);
  if(d.st==="paid"){o.n++;o.P.push(d);if(pdt(d)>o.last)o.last=pdt(d)}else{o.np++;o.W.push(d)}});
 return [...m.values()].map(o=>{const x=Object.assign({},o,{paid:sums(o.P),pend:sums(o.W)});delete x.P;delete x.W;return x}).sort((a,b)=>(b.last||"").localeCompare(a.last||"")||b.ts-a.ts)}
// 🔁 (v594) مستفيد موجود مسبقاً (تحويلات فقط): بالآيبان/رقم الحساب أولاً (diff = الاسم المكتوب غير المسجّل)، وإلا بالاسم نفسه لحساب آخر. يرجع {b من bens, how:"acc"|"nm", diff} أو null
export function dupOf(L,acc,name){const a=String(acc||"").toUpperCase().replace(/\s/g,""),q=nrm(name||""),B=bens(L).filter(b=>!b.p),has=(b,x)=>nrm(b.nm)===x||b.names.some(n=>nrm(n)===x);
 if(a.length>=4){const b=B.find(x=>x.acc===a);if(b)return {b,how:"acc",diff:q.length>=3&&!has(b,q)}}
 if(q.length>=3){const b=B.find(x=>has(x,q));if(b)return {b,how:"nm",diff:false}}
 return null}
// كشف حساب مستفيد: المنفَّذ فقط بتاريخ تنفيذه، لكل عملة {open ما قبل الفترة, rows [{d,run الرصيد التراكمي}], tot مجموع الفترة, close}. pend = ما لم يُنفَّذ بعد (خارج الرصيد)
export function stmt(L,k,from,to){
 const A=(L||[]).filter(d=>benKey(d)===k&&alive(d)),P=A.filter(d=>d.st==="paid"&&pdt(d)).sort((a,b)=>pdt(a)<pdt(b)?-1:pdt(a)>pdt(b)?1:N(a.ts)-N(b.ts)),cs=[];
 P.forEach(d=>{if(cs.indexOf(d.cur)<0)cs.push(d.cur)});cs.sort((a,b)=>CURS.indexOf(a)-CURS.indexOf(b));
 const C=cs.map(c=>{let open=0,tot=0;const rows=[];P.forEach(d=>{if(d.cur!==c)return;const t=pdt(d);if(from&&t<from){open=r2(open+N(d.amt));return}if(to&&t>to)return;tot=r2(tot+N(d.amt));rows.push({d,run:r2(open+tot)})});return {cur:c,open,rows,tot,close:r2(open+tot)}});
 return {C,pend:A.filter(d=>d.st!=="paid").sort((a,b)=>N(a.ts)-N(b.ts)),n:C.reduce((s,c)=>s+c.rows.length,0)}}
export function urg(d,t){return d.st==="wait"||d.st==="ok"?(d.due&&d.due<t?"تجاوز موعده":d.pri===1?"عاجل":d.due===t?"مطلوب اليوم":""):""}
