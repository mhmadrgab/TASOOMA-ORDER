// 🧑‍💼 (v332) منطق خدمات الموظفين (إجازات وسلف) بلا واجهة ولا قاعدة: يختبره dev-tools/pg/test-hrcore.mjs
// المسار: sup مشرف الفروع (p.hs) ← hr الموارد البشرية (p.hr) ← vf سداد رسوم الخروج والعودة (p.hf، v354) ← visa التأشيرات (p.hv) ← fin المالية (p.hf) ← ok
export const N=v=>Number.isFinite(+v)?+v:0;
export const LT={yr:"سنوية",em:"اضطرارية",sk:"مرضية",un:"بدون راتب",mr:"زواج",de:"وفاة قريب",nb:"مولود جديد",hj:"حج",ex:"اختبارات",ot:"أخرى"};
// مدد إرشادية تظهر للمدقق فقط (القرار للموارد البشرية)
export const LHINT={mr:5,de:5,nb:3,hj:15};
// المستند المطلوب عادةً مع كل نوع
export const LDOC={sk:"التقرير الطبي",mr:"عقد الزواج",de:"شهادة الوفاة",nb:"شهادة الميلاد",hj:"تصريح الحج",ex:"جدول الاختبارات"};
export const STG=["sup","hr","vf","visa","fin"];
// 🚪 (v398) أنواع الطلبات، والاستقالة: فترة الإشعار المعتادة 30 يوماً من يوم التقديم حتى آخر يوم عمل
export const KN={lv:"إجازة",adv:"سلفة",rs:"استقالة"};
export const NOTICE=30;
const ymdOf=t=>{const d=new Date(N(t));return d.getFullYear()+"-"+Z(d.getMonth()+1)+"-"+Z(d.getDate())};
export const notice=(d,asOf)=>d&&isDate(d.to)?diffD(asOf||(d.ts?ymdOf(d.ts):today()),d.to):0;
export const SN={sup:"مشرف الفروع",hr:"الموارد البشرية",vf:"رسوم التأشيرة",visa:"التأشيرات",fin:"المالية",ok:"تم"};
export const SK={sup:"hs",hr:"hr",vf:"hf",visa:"hv",fin:"hf"};
export const STL={sup:"عند مشرف الفروع",hr:"عند الموارد البشرية",vf:"عند المالية لسداد رسوم التأشيرة",visa:"عند مسؤول التأشيرات",fin:"عند المالية",ok:"مكتمل",fix:"مُعاد للفرع للاستكمال",no:"مرفوض",x:"ملغي",back:"عاد إلى العمل",end:"سُدِّدت بالكامل"};
const Z=n=>(n<10?"0":"")+n;
export const isDate=s=>/^20\d{2}-\d{2}-\d{2}$/.test(String(s||""));
const U=s=>{const a=String(s).split("-");return Date.UTC(+a[0],a[1]-1,+a[2])};
export const addD=(s,n)=>{const d=new Date(U(s)+n*864e5);return d.getUTCFullYear()+"-"+Z(d.getUTCMonth()+1)+"-"+Z(d.getUTCDate())};
export const diffD=(a,b)=>Math.round((U(b)-U(a))/864e5);// عدد الأيام من a إلى b
export const daysOf=(f,t)=>isDate(f)&&isDate(t)&&t>=f?diffD(f,t)+1:0;
export const today=()=>{const d=new Date();return d.getFullYear()+"-"+Z(d.getMonth()+1)+"-"+Z(d.getDate())};
export const ymAdd=(ym,n)=>{const a=String(ym).split("-"),k=+a[0]*12+(+a[1]-1)+n;return Math.floor(k/12)+"-"+Z(k%12+1)};
export const r2=v=>Math.round(N(v)*100)/100;
// المرحلة التالية بعد الاعتماد
// 🩺 (v397) إجازات لا تمر على المالية أبداً (محمد: «الإجازة المرضية مش عايزها تعدي على قسم المالية لأنها لا تحتاج لصرف أي شيء»)
export const NOFIN=["sk"];
export const noFin=d=>!!d&&d.k==="lv"&&NOFIN.indexOf(d.t)>=0;
export function nextOf(d,nv,nf){
 const v=nv===undefined?d.nv:nv,f=noFin(d)?false:nf===undefined?d.nf:nf;
 if(d.st==="sup")return "hr";
 if(d.st==="hr")return d.k==="adv"||d.k==="rs"?"fin":v?"vf":f?"fin":"ok";
 if(d.st==="vf")return "visa";
 if(d.st==="visa")return f?"fin":"ok";
 if(d.st==="fin")return "ok";
 return "";
}
// محطات الطلب: [{k, s: done|now|wait|fix|no, at?, n?}]
export function track(d){
 const L=d.self?["hr"]:["sup","hr"];// 🙋 (v361) طلب «لنفسي» يبدأ عند الموارد البشرية
 if(d.k==="lv"&&(d.nv===true||(d.nv===undefined&&d.dst==="out"))){if(d.vp||["visa","fin","ok","back"].indexOf(d.st)<0||(Array.isArray(d.h)&&d.h.some(x=>x.f==="vf")))L.push("vf");L.push("visa")}
 if(d.k==="adv"||(d.nf!==false&&!(noFin(d)&&d.st!=="fin")))L.push("fin");// مرضية وصلت للمالية قبل v397 تُعرض كما هي
 L.push("ok");
 const h=Array.isArray(d.h)?d.h:[],fin=d.st==="ok"||d.st==="back"||d.st==="end",cur=d.st==="fix"?d.fx:(d.st==="no"||d.st==="x")?((eff(h).pop()||{}).f||L[0]):fin?"":d.st;
 const at=cur==="fix"?L[0]:cur,ci=at?L.indexOf(at):L.length;
 const hs=eff(h);return L.map((k,i)=>{const done=fin||i<ci,e=done?hs.filter(x=>x.s==="ok"&&x.f===k).pop():null;
  return {k,s:done?"done":i===ci?(d.st==="fix"?"fix":(d.st==="no"||d.st==="x")?"no":"now"):"wait",at:e?N(e.at):0,n:e?e.n:""}});
}
// ↩️ (v341) التراجع: الخطوات السارية فقط (كل «un» يلغي ما قبله). نفس hr_top في القواعد
export function eff(h){const o=[];(Array.isArray(h)?h:[]).forEach(x=>{if(x.s==="un")o.pop();else o.push(x)});return o}
// آخر خطوة يمكن التراجع عنها: {s, f: ترجع إليها, n, del: حقول تُحذف, fx?} أو null
export function undoOf(d){const L=eff(d.h),t=L[L.length-1];if(!t||["ok","no","fix","x","back","end"].indexOf(t.s)<0||t.to!==d.st||!t.f)return null;
 const del=["fx"];if(t.s==="ok"&&t.f==="hr")del.push("nv","nf","hrc","ap");if(t.s==="ok"&&t.f==="visa")del.push("vs");if(t.s==="ok"&&t.f==="vf")del.push("vp");if(t.s==="ok"&&t.f==="fin")del.push("fn");if(t.s==="back")del.push("rt");
 const r={s:t.s,f:t.f,n:t.n,del};if(t.f==="fix"){const p=L.slice(0,-1).filter(x=>x.s==="fix").pop();if(!p)return null;r.fx=p.f;r.del=[]}return r}
// ↩️ (v370) من يتراجع: الأدمن ومالك النظام عن أي خطوة، والموارد البشرية عن قرار مرحلتها فقط (اعتماد/رفض/إعادة للفرع). طلبات «لنفسي» لا تراجع فيها
export function undoFor(d,own,hr){if(!d||d.self)return null;const u=undoOf(d);if(!u)return null;return own||(hr&&u.f==="hr"&&["ok","no","fix"].indexOf(u.s)>=0)?u:null}
export const lastAt=d=>{const h=Array.isArray(d.h)?d.h:[];return h.length?N(h[h.length-1].at):N(d.ts)};
// أيام الإجازة الفعلية (بعد تأكيد العودة) أو المطلوبة
export const realDays=d=>d.rt&&isDate(d.rt.dt)&&d.rt.dt>d.from?diffD(d.from,d.rt.dt):N(d.days);
// رصيد السنوية حتى يوم: الافتتاحي + المستحق منذ تاريخه − ما اعتُمد بعده. null = لا بيانات كافية
export function leaveBal(f,L,asOf,skip){
 if(!f)return null;const base=isDate(f.opd)?f.opd:"";if(!base||!isDate(asOf))return null;
 const ent=f.ent===undefined?21:N(f.ent),op=N(f.op),acc=Math.max(0,ent*diffD(base,asOf)/365);
 const used=(L||[]).filter(d=>d&&d.id!==skip&&d.k==="lv"&&d.t==="yr"&&["vf","visa","fin","ok","back"].indexOf(d.st)>=0&&d.from>=base).reduce((a,d)=>a+realDays(d),0);
 return {base,ent,op,acc:r2(acc),used,bal:Math.floor((op+acc-used)*10)/10};
}
// ⏳ (v364) فترة التجربة (محمد: «خانة فترة التجربة… ويبقى في عدّ تنازلي ليها»): hrfile.pb = {s بدايتها (افتراضياً تاريخ التعيين)، d المدة بالأيام 1..180،
//   d0? المدة قبل التمديد، r? القرار ok تثبيت | no لم يجتز، rd? تاريخه، rn? اسم من قرّره}. آخر يوم = s + d − 1، و«باقٍ» يشمل اليوم.
//   st: wait لم تبدأ · run جارية · due انتهت بلا قرار · ok · no. soon = تحتاج انتباه الموارد (14 يوماً أو أقل، أو انتهت بلا قرار).
export const PB_MAX=180,PB_SOON=14;
export function pbOf(f,td){const p=f&&f.pb;if(!p||!isDate(p.s)||!(N(p.d)>=1))return null;const d=Math.round(N(p.d)),end=addD(p.s,d-1),rem=diffD(td,end)+1;
 const st=p.r==="ok"||p.r==="no"?p.r:td<p.s?"wait":rem<1?"due":"run";
 return {s:p.s,d,d0:N(p.d0)>0?Math.round(N(p.d0)):0,end,rem,st,r:st==="ok"||st==="no"?p.r:"",rd:isDate(p.rd)?p.rd:"",rn:String(p.rn||""),soon:st==="due"||(st==="run"&&rem<=PB_SOON)}}
export const svcYears=(hd,asOf)=>isDate(hd)&&isDate(asOf)&&asOf>hd?Math.floor(diffD(hd,asOf)/365.25*10)/10:0;
// زملاء الفرع الذين تتقاطع إجازاتهم
export const overlaps=(d,L)=>(L||[]).filter(x=>x&&x.id!==d.id&&x.k==="lv"&&x.br===d.br&&["sup","hr","vf","visa","fin","ok"].indexOf(x.st)>=0&&x.from<=d.to&&x.to>=d.from);
export const sameEmp=(a,b)=>!!(a&&b&&a.br===b.br&&(a.emp&&b.emp?a.emp===b.emp:nrm(a.en)===nrm(b.en)));
export const nrm=s=>String(s||"").toLowerCase().replace(/[ً-ْـ]/g,"").replace(/[إأآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ").trim();
export const plan=d=>{const p=d.ap||d,amt=r2(p.amt),ins=Math.max(1,Math.round(N(p.ins))),m=Math.floor(amt/ins*100)/100;return {amt,ins,fm:p.fm,m,last:r2(amt-m*(ins-1)),to:ymAdd(p.fm,ins-1)}};
export const paid=x=>r2((x&&Array.isArray(x.pd)?x.pd:[]).reduce((a,p)=>a+N(p.a),0));
// القسط التالي: الشهر والمبلغ المتبقي
export function nextIns(d,x){const p=plan(d),L=x&&Array.isArray(x.pd)?x.pd:[],left=r2(p.amt-paid(x));return {left,m:L.length?ymAdd(L[L.length-1].m,1):p.fm,a:Math.min(left,L.length>=p.ins-1?left:p.m)}}
// إضاءات التدقيق للموارد البشرية: [{k, t, s: g|a|r|n, d}] (g تمام · a انتبه · r مشكلة · n لا بيانات)
export function checks(d,f,L,advs){
 const o=[],ret=d.k==="lv"?addD(d.to,1):"";
 if(d.k==="lv"){
  const b=leaveBal(f,(L||[]).filter(x=>sameEmp(x,d)),d.from,d.id);
  o.push({k:"id",t:"بيانات الموظف مطابقة لملفه",s:d.emp?"g":"a",d:d.emp?"مربوط بملفه":"غير مربوط بملف بعد"});
  if(d.t==="yr")o.push({k:"bal",t:"رصيد الإجازات يكفي",s:!b?"n":b.bal>=d.days?"g":"r",d:b?`الرصيد عند بدايتها ${b.bal} يوم والمطلوب ${d.days}`:"لا رصيد مسجل في ملفه"});
  else o.push({k:"bal",t:"المدة مناسبة لنوع الإجازة",s:!LHINT[d.t]?"n":d.days<=LHINT[d.t]?"g":"a",d:LHINT[d.t]?`المعتاد حتى ${LHINT[d.t]} يوم والمطلوب ${d.days}`:"لا مدة معتادة لهذا النوع"});
  o.push({k:"doc",t:LDOC[d.t]?"المستند المطلوب مرفق":"المرفقات مكتملة",s:"n",d:LDOC[d.t]||"راجع المرفقات"});
  if(d.dst==="out"){const ps=f&&f.ps,iq=f&&f.iq,bad=(ps&&ps<ret)||(iq&&iq<ret),near=(ps&&diffD(ret,ps)<90)||(iq&&diffD(ret,iq)<30);
   o.push({k:"pass",t:"الجواز والإقامة ساريان حتى العودة",s:!ps&&!iq?"n":bad?"r":near?"a":"g",d:!ps&&!iq?"لا تواريخ في ملفه":[ps?"الجواز حتى "+dmy(ps):"",iq?"الإقامة حتى "+dmy(iq):""].filter(Boolean).join(" · ")})}
  const ov=overlaps(d,L);o.push({k:"cov",t:"لا تعارض مع زملائه في الفرع",s:ov.length?"a":"g",d:ov.length?ov.map(x=>x.en+" "+dmy(x.from)+" ← "+dmy(x.to)).slice(0,3).join("، "):"لا إجازات متقاطعة"});
  const od=(advs||[]).filter(x=>sameEmp(x,d)&&x.st==="ok");o.push({k:"adv",t:"السلف القائمة مراجَعة",s:od.length?"a":"g",d:od.length?"عليه سلفة قائمة، تُراعى في التصفية":"لا سلف قائمة"});
 }else if(d.k==="rs"){// 🚪 (v398)
  const od=(advs||[]).filter(x=>sameEmp(x,d)&&x.st==="ok"),nd=notice(d),y=f&&isDate(f.hd)?svcYears(f.hd,d.to):-1;
  o.push({k:"id",t:"مربوط بملف الموظف",s:d.emp?"g":"r",d:d.emp?"يُقفل ملفه تلقائياً بعد آخر يوم عمل":"اربطه بملفه أولاً، فلا يُعتمد بدونه"});
  o.push({k:"ntc",t:"فترة الإشعار "+NOTICE+" يوماً",s:nd>=NOTICE?"g":"a",d:nd>=NOTICE?nd+" يوماً من التقديم حتى آخر يوم":"فقط "+Math.max(0,nd)+" يوماً من التقديم حتى آخر يوم"});
  o.push({k:"doc",t:"خطاب الاستقالة مرفق",s:"n",d:"راجع المرفقات"});
  o.push({k:"adv",t:"السلف القائمة مراجَعة",s:od.length?"a":"g",d:od.length?"عليه سلفة قائمة، تُخصم في المخالصة":"لا سلف قائمة"});
  o.push({k:"svc",t:"سنوات الخدمة لمكافأة نهاية الخدمة",s:y<0?"n":"g",d:y<0?"لا تاريخ تعيين في ملفه":"سنوات الخدمة حتى آخر يوم "+y});
 }else{
  const p=plan(d),od=(advs||[]).filter(x=>x.id!==d.id&&sameEmp(x,d)&&["hr","fin","ok"].indexOf(x.st)>=0),y=f&&isDate(f.hd)?svcYears(f.hd,today()):-1;
  o.push({k:"id",t:"بيانات الموظف مطابقة لملفه",s:d.emp?"g":"a",d:d.emp?"مربوط بملفه":"غير مربوط بملف بعد"});
  o.push({k:"adv",t:"لا سلفة سابقة قائمة",s:od.length?"r":"g",d:od.length?`عليه ${od.length} سلفة لم تُقفل`:"لا سلف قائمة"});
  o.push({k:"svc",t:"مدة خدمته تسمح",s:y<0?"n":y>=1?"g":"a",d:y<0?"لا تاريخ تعيين في ملفه":`سنوات الخدمة ${y}`});
  o.push({k:"pay",t:"القسط الشهري يناسب راتبه",s:"n",d:`القسط ${p.m} ريال، من ${mName(p.fm)} إلى ${mName(p.to)}`});
 }
 return o;
}
export const dmy=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||""));return m?m[3]+"/"+m[2]+"/"+m[1]:""};
export const mName=ym=>{const a=String(ym||"").split("-"),M=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];return a.length>1?M[a[1]-1]+" "+a[0]:""};
// ---------- 📥 (v360) استيراد الموظفين من ملف إكسل (محمد: «عايز أضيف الموظفين دول لملف الموظفين بدل ما أضيف موظف موظف») ----------
// رقم الجوال: أرقام فقط و+ في أوله. الإكسل يحفظ 0565… رقماً فيضيع الصفر (565119751 أو 5.65119751E8) فيُرجَع، وتُشال علامات الاتجاه والمسافات
export function telOf(v){let s=String(v==null?"":v).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,"").trim();if(!s)return "";
 s=s.replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632));
 if(/^\d+(\.\d+)?e\+?\d+$/i.test(s)){const n=Number(s);if(isFinite(n))s=String(Math.round(n))}else if(/^\d+\.0+$/.test(s))s=s.replace(/\.0+$/,"");
 const p=s.charAt(0)==="+";s=s.replace(/\D/g,"");if(!s)return "";if(!p&&/^5\d{8}$/.test(s))s="0"+s;return (p?"+":"")+s}
export const telOk=t=>!t||/^\+?\d{5,15}$/.test(t);
// lines = أسطر الورقة بأعمدة مفصولة بتاب. الرأس = أول صف فيه «الفرع» وعمود فيه «مدير» أو «الاسم/الموظف».
// كل صف يعطي موظفاً لمدير الفرع وآخر للبديل لو موجود. صف فيه اسم الفرع وحده (الرياض، خارج الرياض) = عنوان منطقة يُترك. أي عمود خارج الجدول (مثل «جرد») يُترك.
export function staffRows(lines){
 const R=(lines||[]).map(l=>String(l).split("\t").map(c=>c.replace(/\s+/g," ").trim()));let h=-1,H=null;
 for(let i=0;i<R.length&&i<60;i++){const r=R[i],b=r.findIndex(c=>/^(اسم )?الفرع$/.test(c)),m=r.findIndex(c=>/مدير|^الاسم$|^اسم الموظف$|^الموظف$/.test(c));if(b>=0&&m>=0){h=i;H={b,m};break}}
 if(!H)return formRows(R);const r=R[h],tel=[];r.forEach((c,i)=>{if(/رقم|جوال|هاتف|تواصل|موبايل/.test(c)&&!/وظيفي|اقامة|إقامة|هوية/.test(c))tel.push(i)});
 const s=r.findIndex(c=>/بديل/.test(c)),w=r.findIndex(c=>/ساعات|الدوام/.test(c)),jb=r.findIndex(c=>/^الوظيفة$|^المسمى/.test(c));
 const mp=tel.find(i=>i>H.m&&(s<0||i<s)),sp=s>=0?tel.find(i=>i>s):undefined,at=(x,i)=>i!==undefined&&i>=0?(x[i]||""):"",out=[];
 for(let i=h+1;i<R.length;i++){const x=R[i],b=at(x,H.b);if(!b)continue;const hrs=at(x,w),nt=hrs?"ساعات العمل: "+hrs:"";
  if(at(x,H.m))out.push({n:at(x,H.m).slice(0,60),bn:b,job:(at(x,jb)||(r[H.m].indexOf("مدير")>=0?"مدير فرع":"")).slice(0,40),mob:telOf(at(x,mp)),raw:at(x,mp),nt});
  if(s>=0&&at(x,s))out.push({n:at(x,s).slice(0,60),bn:b,job:"موظف بديل",mob:telOf(at(x,sp)),raw:at(x,sp),nt})}
 return out.slice(0,400);
}
// 📝 (v396) شكل ثانٍ: ردود نموذج «بيانات الموظفين» (صف لكل موظف، بلا عمود فرع). محمد: «المرة السابقة كان الشيت أعمدته مختلفة».
// الرأس = عمود «الاسم/الإسم …» (لا الإنجليزي) + عمود واحد على الأقل من الجوال/المسمى/المباشرة/الهوية. الكل في «الإدارة» 000 (يُغيَّر من القائمة).
// يُحفظ ما له خانة في الملف فقط: الاسم، المسمى، الجوال، تاريخ المباشرة hd، رقم الهوية iqn، انتهاء الهوية iq، انتهاء الجواز ps، الملاحظات nt.
// الإنجليزي والجنسية والميلاد والإيميل والحالة والقسم والمدير ورقم الجواز والبنك والآيبان لا تُقرأ أصلاً.
export function xlDate(v){const s=String(v==null?"":v).trim();if(!s)return "";let m;const p=n=>(n<10?"0":"")+n,ok=(y,mo,d)=>{const t=new Date(Date.UTC(y,mo-1,d));return t.getUTCFullYear()===y&&t.getUTCMonth()===mo-1&&t.getUTCDate()===d?y+"-"+p(mo)+"-"+p(d):""};
 if(/^\d{4,5}(\.\d+)?$/.test(s)){const n=Math.floor(Number(s));if(n<20000||n>80000)return "";const t=new Date(Date.UTC(1899,11,30)+n*864e5);return ok(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate())}
 if((m=/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/.exec(s)))return ok(+m[1],+m[2],+m[3]);
 if((m=/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/.exec(s))){const a=+m[1],b=+m[2];if(a>12&&b<=12)return ok(+m[3],b,a);if(b>12&&a<=12)return ok(+m[3],a,b);return ""}// يوم/شهر غير واضح (3/4) = فارغ، يُكتب من «تعديل»
 return ""}
function formRows(R){let h=-1,C=null;
 for(let i=0;i<R.length&&i<30;i++){const r=R[i],f=re=>r.findIndex(c=>re.test(c)),n=r.findIndex(c=>/^(ال)?[اإ]سم/.test(c)&&!/نجليز|english|بنك/i.test(c));if(n<0)continue;
  const c={n,mob:f(/جوال|هاتف|موبايل/),job:f(/المسمى|^الوظيفة$/),hd:f(/تاريخ.*(المباشرة|التعيين)/),iqn:r.findIndex(c=>/رقم.*(هوية|إقامة|اقامة)/.test(c)&&!/انتهاء|إنتهاء/.test(c)),iq:r.findIndex(c=>/(انتهاء|إنتهاء).*(هوية|إقامة|اقامة)/.test(c)),ps:f(/(انتهاء|إنتهاء).*جواز/),nt:f(/ملاحظ/)};
  if(c.mob>=0||c.job>=0||c.hd>=0||c.iqn>=0){h=i;C=c;break}}
 if(!C)return null;const at=(x,i)=>i>=0?(x[i]||""):"",out=[];
 for(let i=h+1;i<R.length;i++){const x=R[i],n=at(x,C.n);if(!n)continue;let iqn=at(x,C.iqn).replace(/[‎‏‪-‮⁦-⁩\s]/g,"").replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632));if(/^\d+(\.\d+)?(e\+?\d+)?$/i.test(iqn)){const v=Number(iqn);iqn=isFinite(v)&&v===Math.round(v)?String(v):""}if(!/^[12]\d{9}$/.test(iqn))iqn="";
  const o={n:n.slice(0,60),bn:"",br0:"000",job:at(x,C.job).slice(0,40),mob:telOf(at(x,C.mob)),raw:at(x,C.mob),nt:at(x,C.nt).slice(0,400)},hd=xlDate(at(x,C.hd)),iq=xlDate(at(x,C.iq)),ps=xlDate(at(x,C.ps));
  if(hd)o.hd=hd;if(iqn)o.iqn=iqn;if(iq)o.iq=iq;if(ps)o.ps=ps;out.push(o)}
 return out.slice(0,400);
}
// اسم الفرع بالعربي ← رقمه، من أسماء الفروع بالعربي (branch-names.js) بعد تطبيع الحروف. الأطول تطابقاً يغلب (جدة - الأجاويد ← الأجاويد لا جدة)،
// والتطابق كلمات كاملة (رافالا ≠ رافال). تعادل بين فرعين = لا اختيار (يختار المستخدم). codes = الفروع الموجودة فعلاً في المنصة
const nAr=s=>String(s==null?"":s).toLowerCase().replace(/[ً-ْـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي");
const bareW=w=>w.length>=5?w.replace(/^لل/,"").replace(/^[وفبلك]?ال/,""):w;
const words=s=>nAr(s).split(/[\s\-_.,،]+/).filter(Boolean).map(bareW);
export function brMatch(name,alias,codes){const W=words(name),has=c=>!codes||codes.indexOf(c)>=0;let best=0,hit=[];
 Object.keys(alias||{}).forEach(c=>{if(!has(c))return;(alias[c]||[]).forEach(a=>{const A=words(a);if(!A.length)return;
  for(let i=0;i+A.length<=W.length;i++){if(A.every((x,j)=>W[i+j]===x)){const L=A.join(" ").length;if(L>best){best=L;hit=[c]}else if(L===best&&hit.indexOf(c)<0)hit.push(c);break}}})});
 return hit.length===1?hit[0]:""}
// 💰 (v434) المستحقات داخل خطوة الموارد البشرية لكل إجازة رايحة للتأشيرات (محمد: «خطوة للموارد البشرية فايز قبل ما يعمّد للتأشيرات وهي المستحقات»).
//   بيانات الموظف بنفس ترتيب نموذج الشركة (req = البنود المرقّمة في النموذج، إجبارية)، والبنود يكتبها الموارد البشرية والإجمالي يُحسب وحده.
//   تُحفظ في hrx/{id}.ent (لا يراها الفرع ولا التأشيرات)، والناقص من بيانات الموظف يُحفظ في ملفه (hremp: job,no · hrfile: iqn,dob,mob,em,hd,wh,sal).
export const ENTF=[{k:"n",l:"اسم الموظف",req:1,ro:1},{k:"iqn",l:"رقم الهوية",req:1,src:"f"},{k:"dob",l:"تاريخ الميلاد",src:"f",d:1},{k:"mob",l:"رقم الجوال",src:"f"},
 {k:"em",l:"البريد الإلكتروني",src:"f"},{k:"job",l:"مسمى الوظيفة",req:1,src:"e"},{k:"hd",l:"تاريخ المباشرة",req:1,src:"f",d:1},{k:"wp",l:"مكان العمل",req:1,ro:1},
 {k:"wh",l:"ساعات العمل",req:1,src:"f"},{k:"sal",l:"الراتب الإجمالي",req:1,src:"f",n:1},{k:"no",l:"الرقم الوظيفي",req:1,src:"e"}];
export const ENT_ROWS=["راتب الإجازة","رواتب مستحقة","بدل تذاكر السفر","خصم سلف","خصومات أخرى"];
export const ENT_MAX=20;
export const entNeed=(d,nv)=>!!d&&d.k==="lv"&&!!nv;// تشمل طلبات «لنفسي» (لا يكتب أحد مستحقات طلبه هو: القواعد)
export const isDob=s=>/^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(String(s||""));// تاريخ الميلاد يقبل 19xx (isDate لا يقبل إلا 20xx)
export const emOk=s=>!s||(String(s).length<=80&&/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(String(s)));
// البيانات من ملف الموظف (e = hremp، f = hrfile)، والمكان من اسم فرع الطلب
export function entEmp(e,f,brn){e=e||{};f=f||{};const o={n:String(e.n||""),wp:String(brn||"")};
 ENTF.forEach(x=>{if(x.src==="e"&&e[x.k]!=null&&e[x.k]!=="")o[x.k]=String(e[x.k]);if(x.src==="f"&&f[x.k]!=null&&f[x.k]!=="")o[x.k]=x.n?N(f[x.k]):String(f[x.k])});return o}
// الناقص أو الغلط في البيانات: [{k,l,why}]
export function entMiss(o){const out=[];ENTF.forEach(x=>{const v=o[x.k],emp=v==null||v==="";
  if(emp){if(x.req)out.push({k:x.k,l:x.l,why:"مطلوب"});return}
  if(x.k==="iqn"&&!/^[12]\d{9}$/.test(String(v)))out.push({k:x.k,l:x.l,why:"10 أرقام تبدأ بـ 1 أو 2"});
  else if(x.d&&!(x.k==="dob"?isDob(v):isDate(v)))out.push({k:x.k,l:x.l,why:"تاريخ غير صحيح"});
  else if(x.k==="sal"&&!(N(v)>0&&N(v)<=1000000))out.push({k:x.k,l:x.l,why:"مبلغ أكبر من صفر"});
  else if(x.k==="em"&&!emOk(v))out.push({k:x.k,l:x.l,why:"بريد غير صحيح"});
  else if(x.k==="mob"&&!telOk(String(v)))out.push({k:x.k,l:x.l,why:"أرقام فقط"});
  else if(!x.n&&String(v).length>(x.k==="em"?80:60))out.push({k:x.k,l:x.l,why:"طويل"})});return out}
export const entNet=L=>r2((L||[]).reduce((a,x)=>a+N(x.a),0));
export const dayRate=sal=>N(sal)>0?r2(N(sal)/30):0;// الأجر اليومي إرشاد فقط
// السجل المحفوظ: {emp, ln:[{t,a}], net, by:{e,n}, at}. نفس فحص hr_ent_ok في القواعد
export function entRec(emp,ln,w,at){const o={};ENTF.forEach(x=>{const v=emp[x.k];if(v!=null&&v!=="")o[x.k]=x.n?r2(v):String(v).slice(0,x.k==="em"?80:60)});
 const L=(ln||[]).map(x=>({t:String(x.t||"").slice(0,60),a:r2(x.a)}));return {emp:o,ln:L,net:entNet(L),by:{e:w.e,n:w.n},at}}
export function entBad(ln){if(!ln.length)return "اكتب بنداً واحداً على الأقل";if(ln.length>ENT_MAX)return "الحد "+ENT_MAX+" بنداً";
 if(ln.some(x=>!x.t||/[<>]/.test(x.t)||!Number.isFinite(x.a)||Math.abs(x.a)>1000000))return "راجع البنود: اسم البند والمبلغ رقماً";return ""}
// ✅ (v436، 12 ديسمبر 2026، طلب محمد: «نموذج مباشرة العمل في النماذج لما الموارد البشرية تعبّيه يتسجّل في ملف الموظفين»)
//   سجل المباشرات في hrfile/{id}.ret: [{rt, end?, day, late?, nt?, by, at}] الأحدث أولاً وحتى RET_MAX. «تعيين جديد» يجعل تاريخ المباشرة تاريخ التعيين (hd).
//   نفس فحص hr_ret_ok في القواعد.
export const RET_T=["إجازة","تعيين جديد","انتهاء إيقاف","أخرى"],RET_MAX=60;
export function retBad(v){v=v||{};if(RET_T.indexOf(v.rt)<0)return "اختر «المباشرة بعد»";if(!isDate(v.day))return "اكتب تاريخ المباشرة الفعلي";
 if(v.end&&!isDate(v.end))return "تاريخ نهاية الإجازة غير صحيح";const l=v.late;if(l!=null&&l!==""&&!(Number.isInteger(N(l))&&Math.abs(N(l))<=999))return "أيام التأخير عدد صحيح";
 if(/[<>]/.test(String(v.nt||"")))return "الملاحظات لا تقبل الرمزين < و >";return ""}
export function retRec(v,by,at){const o={rt:v.rt,day:v.day};if(isDate(v.end))o.end=v.end;if(v.late!=null&&v.late!=="")o.late=Math.round(N(v.late));
 const nt=String(v.nt||"").trim().slice(0,600);if(nt)o.nt=nt;o.by=String(by||"").slice(0,60);o.at=at;return o}
export function retAdd(list,rec){return [rec].concat(Array.isArray(list)?list:[]).slice(0,RET_MAX)}
// الملف بعد الحفظ: نسخة من القديم + السجل الجديد، و«تعيين جديد» يكتب تاريخ التعيين
export function retFile(f,rec){const n=Object.assign({},f||{});n.ret=retAdd(n.ret,rec);if(rec.rt==="تعيين جديد")n.hd=rec.day;return n}
// 🧾 (v596، 30 ديسمبر 2026، طلب محمد: «خلي ملف المباشرة يعمل ملف في ملفات الموظفين بكل البيانات دي»)
//   «حفظ في ملف الموظف» في نموذج «مباشرة عمل» ينشئ ملف الموظف (hremp + hrfile) إن لم يكن له ملف، أو يحدّث ملفه، بكل خانات النموذج.
//   الجديد في hrfile: ibn الآيبان البنكي (للموارد والمالية فقط، مثل الراتب) · adr العنوان الوطني · edu آخر مؤهل · maj التخصص · mgr المدير المباشر.
//   نفس فحص hr_write في القواعد. الموظف الموجود: اسمه وفرعه لا يتغيّران من النموذج، والخانة الفارغة لا تمسح ما في ملفه.
//   🌍 (v602) nat الجنسية: من النموذج ومن «ملف الموظف»، و«سعودي الجنسية» (hremp.sa) يتبعها.
export const NATS=["سعودي","مصري","يمني","سوداني","سوري","أردني","لبناني","فلسطيني","تونسي","مغربي","هندي","باكستاني","بنغلاديشي","نيبالي","فلبيني","إندونيسي","سريلانكي","إثيوبي","تركي"];
export const natSa=s=>/^(ال)?سعودي(ة|ه)?$|^saudi/i.test(String(s||"").trim());
export const FILEX=[["nat","الجنسية",40],["edu","آخر مؤهل دراسي",60],["maj","التخصص الدراسي",60],["mgr","المدير المباشر",60],["adr","العنوان الوطني",160]];
export const ibanOf=s=>String(s==null?"":s).replace(/[\s\u200e\u200f\u202a-\u202e\u2066-\u2069-]/g,"").toUpperCase();
export const ibanOk=s=>!s||(/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)&&(s.slice(0,2)!=="SA"||s.length===24));
// فحص الصحة (mod 97): تنبيه فقط، لا يمنع الحفظ
export function ibanSum(s){s=ibanOf(s);if(!s||!ibanOk(s))return false;const t=s.slice(4)+s.slice(0,4);let r=0;
 for(let i=0;i<t.length;i++){const c=t.charCodeAt(i),v=c>=65?String(c-55):t[i];for(let j=0;j<v.length;j++)r=(r*10+ +v[j])%97}return r===1}
const retTx=s=>String(s==null?"":s).replace(/[<>\u0000-\u001f]/g," ").replace(/\s+/g," ").trim();
// خانات النموذج (en,eno,job,nat,iqn,mob,eml,ibn,edu,maj,mgr,adr) + كود الفرع ← بيانات نظيفة بمفاتيح الملف
export function retEmpIn(v,br){v=v||{};const o={n:retTx(v.en),br:String(br||""),job:retTx(v.job),no:retTx(v.eno),iqn:String(v.iqn==null?"":v.iqn).replace(/\s/g,""),mob:telOf(v.mob),em:String(v.eml==null?"":v.eml).trim(),ibn:ibanOf(v.ibn)};
 FILEX.forEach(x=>{o[x[0]]=retTx(v[x[0]])});return o}
export function retEmpBad(p,isNew){
 if(isNew){if(p.n.length<3)return "اكتب اسم الموظف كاملاً";if(!/^\d{3}$/.test(p.br))return "اختر الفرع أو القسم"}
 const b=[["n","اسم الموظف",60],["job","الوظيفة",40],["no","الرقم الوظيفي",20]].concat(FILEX).find(x=>p[x[0]].length>x[2]);
 if(b)return "«"+b[1]+"» أطول من المسموح، الحد الأقصى "+b[2];
 if(p.iqn&&!/^[12]\d{9}$/.test(p.iqn))return "رقم الإقامة أو الهوية 10 أرقام يبدأ بـ 1 أو 2";
 if(!telOk(p.mob))return "رقم الجوال أرقام فقط (من 5 إلى 15 رقماً)";
 if(!emOk(p.em))return "البريد الإلكتروني غير صحيح";
 if(!ibanOk(p.ibn))return "رقم الآيبان غير صحيح. اكتبه كاملاً بلا رموز (مثال: SA ثم 22 رقماً)";
 return ""}
// e الموظف الموجود (أو null لموظف جديد)، o ملفه القديم، rec سطر المباشرة ← {a مستند hremp، f مستند hrfile} بلا by/ts/upd (يضيفها الكاتب)
export function retEmp(p,e,o,rec){const a={};
 if(e){["n","br","job","no","ts"].forEach(k=>{if(e[k]!==undefined&&e[k]!==null)a[k]=e[k]});if(typeof e.sa==="boolean")a.sa=e.sa;a.on=e.on!==false}
 else{a.n=p.n;a.br=p.br;a.on=true;a.sa=/^1/.test(p.iqn)}
 if(p.nat)a.sa=natSa(p.nat);// 🌍 (v602)
 if(p.job)a.job=p.job;if(p.no)a.no=p.no;
 const f=retFile(o,rec);["iqn","mob","em","ibn"].concat(FILEX.map(x=>x[0])).forEach(k=>{if(p[k])f[k]=p[k]});return {a,f}}
