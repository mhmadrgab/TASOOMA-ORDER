// 📄 (v399، 7 ديسمبر 2026، طلب محمد: «مديول جديد في قسم الموارد البشرية اسمه نماذج… يعبّي أي طلب يختاره قبل ما يطبعه أو يطبع النموذج بدون ما يعبّي»)
//   صفحة «النماذج» للموارد البشرية (p.hr) والأدمن ومالك النظام: 10 نماذج (الطلبات · الإجراءات · المباشرة والإنهاء).
//   لكل نموذج: «تعبئة وطباعة» (نافذة #hfm: اختيار موظف من الملفات يملأ بياناته + معاينة حيّة بشكل الورقة) أو «طباعة فارغ» للتعبئة باليد.
//   لا يُحفظ شيء: الطباعة فقط (بلا قواعد ولا سيرفر). القالب والألوان من hrprint.js.
//   📄 (v591) زر «تنزيل PDF» (المعبّأ من نافذة التعبئة، والفارغ من الكارت): نفس ورقة الطباعة ملف PDF ينزل على الجهاز (hpPdf في hrprint.js)، بلا حفظ ولا إرسال.
//   🎨 (v592) القالب الجديد: الخانات بترتيبها داخل شبكة واحدة (it)، و«المستحقات» و«الخصومات» متجاوران (half).
//   🧾 (v596) «مباشرة عمل»: خانات إضافية (الجنسية (v602)، المدير المباشر، الهوية، الجوال، البريد، المؤهل، التخصص، الآيبان، العنوان الوطني)، والفرع قائمة.
//      «حفظ في ملف الموظف» يحدّث ملف الموظف المختار بكل الخانات، أو ينشئ له ملفاً (hremp + hrfile) لو القائمة على «موظف جديد» (hrEmpPut في hr.js، retEmp في hrcore.js).
//   ✅ (v436) ما عدا «مباشرة عمل»: زر «حفظ في ملف الموظف» يضيف سطراً في hrfile/{id}.ret (و«تعيين جديد» = تاريخ التعيين) عبر hrFileAdd في hr.js.
import {collection,getDocs,failReason,FAIL_MSG} from "./fb.js";
import {retBad,retRec,retEmpIn,retEmpBad,retEmp,ibanSum,ibanOf,nrm,NATS} from "./hrcore.js";
import {printStmt} from "./cust.js";
import {hpDoc,hpCss,hpPdf,E} from "./hrprint.js";
import {hrCss,hrToast,hrEmpPut} from "./hr.js";
let X=null,EMPS=null,EMPOK=false,UI={id:null,v:{},dirty:false},TM=0;
const g=id=>document.getElementById(id);
const N=v=>{const n=parseFloat(String(v==null?"":v).replace(/,/g,""));return isFinite(n)?n:0};
const r2=v=>Math.round(N(v)*100)/100,mny=v=>r2(v).toLocaleString("en-US",{maximumFractionDigits:2});
const z=n=>(n<10?"0":"")+n,ymd=d=>d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()),today=()=>ymd(new Date());
export const dmy=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||""));return m?m[3]+"/"+m[2]+"/"+m[1]:""};
const dDiff=(a,b)=>{const p=/^\d{4}-\d{2}-\d{2}$/;if(!p.test(a)||!p.test(b))return null;return Math.round((Date.parse(b+"T00:00:00Z")-Date.parse(a+"T00:00:00Z"))/864e5)};
const nowTxt=()=>{const d=new Date();return z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear()+" "+z(d.getHours())+":"+z(d.getMinutes())};
// ---------- النماذج ----------
// الخانة: k المفتاح، l العنوان، ty: t نص · d تاريخ · n رقم · tm وقت · ta نص طويل (n أسطر) · sel اختيار واحد · chk أكثر من اختيار، o الخيارات، w صف كامل
// الجدول: tb {k, h العناوين، pre أول عمود ثابت (بنود)، rows عدد الأسطر الفاضية لو مفيش pre، num أعمدة الأرقام}
const EMP=[{k:"en",l:"اسم الموظف",ty:"t",nt:1},{k:"eno",l:"الرقم الوظيفي",ty:"t"},{k:"job",l:"الوظيفة",ty:"t",nt:1},{k:"brn",l:"الفرع أو القسم",ty:"t",nt:1}];
const EMPX=EMP.concat([{k:"iqn",l:"رقم الهوية أو الإقامة",ty:"t"},{k:"hd",l:"تاريخ التعيين",ty:"d"}]);
const S=(t,f,x)=>Object.assign({t,f:f||[]},x||{});
export const GROUPS=[["req","الطلبات"],["act","الإجراءات"],["end","المباشرة والإنهاء"]];
export const FORMS=[
 {id:"lv",gr:"req",code:"HR-01",t:"طلب إجازة",d:"نوع الإجازة ومدتها ومكانها والبديل",ic:"🗓",
  secs:[S("بيانات الموظف",EMP),S("تفاصيل الإجازة",[{k:"lt",l:"نوع الإجازة",ty:"sel",o:["سنوية","مرضية","اضطرارية","زواج","وفاة قريب","مولود","بدون راتب","أخرى"],w:1},{k:"from",l:"من تاريخ",ty:"d"},{k:"to",l:"إلى تاريخ",ty:"d"},{k:"days",l:"عدد الأيام",ty:"n",calc:1},{k:"dst",l:"مكان قضاء الإجازة",ty:"sel",o:["داخل المملكة","خارج المملكة"]},{k:"visa",l:"تأشيرة خروج وعودة",ty:"sel",o:["مطلوبة","غير مطلوبة"]},{k:"sub",l:"البديل أثناء الإجازة",ty:"t",nt:1},{k:"tel",l:"الجوال أثناء الإجازة",ty:"t"},{k:"why",l:"السبب أو الملاحظات",ty:"ta",n:2,w:1}]),
   S("للاستخدام الرسمي (الموارد البشرية)",[{k:"bal0",l:"الرصيد قبل الإجازة (يوم)",ty:"n"},{k:"bal1",l:"الرصيد بعد الإجازة (يوم)",ty:"n"}])],
  sigs:["الموظف","المدير المباشر","الموارد البشرية","المالية"]},
 {id:"adv",gr:"req",code:"HR-02",t:"طلب سلفة",d:"المبلغ وعدد الأقساط وبداية الخصم",ic:"💵",
  secs:[S("بيانات الموظف",EMP),S("تفاصيل السلفة",[{k:"amt",l:"المبلغ المطلوب (ريال)",ty:"n"},{k:"amtw",l:"المبلغ كتابةً",ty:"t"},{k:"ins",l:"عدد الأقساط (شهر)",ty:"n"},{k:"m",l:"القسط الشهري (ريال)",ty:"n",calc:1},{k:"fm",l:"بداية الخصم (الشهر)",ty:"t"},{k:"why",l:"سبب السلفة",ty:"ta",n:2,w:1}]),
   S("للاستخدام الرسمي (الموارد البشرية والمالية)",[{k:"sal",l:"الراتب الأساسي (ريال)",ty:"n"},{k:"open",l:"سلف قائمة",ty:"sel",o:["لا توجد","توجد"]},{k:"left",l:"المتبقي من السلف القائمة (ريال)",ty:"n"},{k:"apv",l:"المبلغ المعتمد (ريال)",ty:"n"}]),
   S("",[],{p:"أتعهد أنا الموقّع أدناه بسداد مبلغ السلفة على الأقساط الموضحة أعلاه، وأوافق على خصمها من راتبي الشهري، وفي حال انتهاء خدمتي يُخصم المتبقي من مستحقاتي."})],
  sigs:["الموظف","المدير المباشر","الموارد البشرية","المالية"]},
 {id:"rs",gr:"req",code:"HR-03",t:"طلب استقالة",d:"آخر يوم عمل وفترة الإشعار والسبب",ic:"🚪",
  secs:[S("بيانات الموظف",EMPX.slice(0,5)),S("تفاصيل الاستقالة",[{k:"sub",l:"تاريخ التقديم",ty:"d"},{k:"to",l:"آخر يوم عمل",ty:"d"},{k:"ntc",l:"فترة الإشعار (يوم)",ty:"n",calc:1},{k:"why",l:"سبب الاستقالة",ty:"ta",n:3,w:1}]),
   S("",[],{p:"أتقدّم أنا الموقّع أدناه بطلب الاستقالة من العمل لدى الشركة، على أن يكون آخر يوم عمل لي هو التاريخ الموضح أعلاه، وأتعهد بتسليم جميع ما بعهدتي وإخلاء طرفي قبله."}),
   S("للاستخدام الرسمي (الموارد البشرية)",[{k:"dec",l:"القرار",ty:"sel",o:["قُبلت","قُبلت مع تعديل آخر يوم","لم تُقبل"]},{k:"to2",l:"آخر يوم عمل المعتمد",ty:"d"}])],
  sigs:["الموظف","المدير المباشر","الموارد البشرية"]},
 {id:"prm",gr:"req",code:"HR-04",t:"استئذان أو مغادرة",d:"خروج أثناء الدوام بالوقت والسبب",ic:"🕘",
  secs:[S("بيانات الموظف",EMP),S("تفاصيل الاستئذان",[{k:"pt",l:"النوع",ty:"sel",o:["استئذان شخصي","مهمة عمل","مراجعة طبية","أخرى"],w:1},{k:"day",l:"التاريخ",ty:"d"},{k:"from",l:"من الساعة",ty:"tm"},{k:"to",l:"إلى الساعة",ty:"tm"},{k:"hrs",l:"المدة",ty:"t",calc:1},{k:"why",l:"السبب",ty:"ta",n:2,w:1}])],
  sigs:["الموظف","المدير المباشر","الموارد البشرية"]},
 {id:"ded",gr:"act",code:"HR-05",t:"نموذج خصم من الراتب",d:"سبب الخصم ومبلغه وشهر الخصم",ic:"➖",
  secs:[S("بيانات الموظف",EMP),S("تفاصيل الخصم",[{k:"dt",l:"سبب الخصم",ty:"sel",o:["غياب","تأخير","مخالفة","قسط سلفة","تلفيات أو عهدة","أخرى"],w:1},{k:"per",l:"التاريخ أو الفترة",ty:"t"},{k:"qty",l:"عدد الأيام أو الساعات",ty:"t"},{k:"amt",l:"مبلغ الخصم (ريال)",ty:"n"},{k:"mon",l:"شهر الخصم",ty:"t"},{k:"ref",l:"مرجع القرار",ty:"t"},{k:"det",l:"التفاصيل",ty:"ta",n:3,w:1}]),
   S("",[],{p:"اطّلع الموظف على الخصم الموضح أعلاه وسببه، ويحق له التظلم خلال المدة النظامية."})],
  sigs:["المدير المباشر","الموارد البشرية","المالية","الموظف (اطّلعت)"]},
 {id:"wrn",gr:"act",code:"HR-06",t:"لفت نظر أو إنذار",d:"المخالفة ونوع الإنذار والإجراء",ic:"⚠",
  secs:[S("بيانات الموظف",EMP),S("تفاصيل المخالفة",[{k:"wt",l:"النوع",ty:"sel",o:["لفت نظر","إنذار أول","إنذار ثانٍ","إنذار نهائي"],w:1},{k:"day",l:"تاريخ المخالفة",ty:"d"},{k:"vio",l:"المخالفة",ty:"t"},{k:"det",l:"وصف المخالفة",ty:"ta",n:3,w:1},{k:"act",l:"الإجراء المتخذ",ty:"ta",n:2,w:1}]),
   S("",[],{p:"يُنبَّه الموظف إلى عدم تكرار المخالفة، وفي حال تكرارها تُتخذ بحقه الإجراءات وفق لائحة تنظيم العمل في الشركة."})],
  sigs:["المدير المباشر","الموارد البشرية","الموظف (استلمت)"]},
 {id:"inv",gr:"act",code:"HR-07",t:"محضر تحقيق",d:"الموضوع والأسئلة والأقوال والتوصية",ic:"🗒",
  secs:[S("بيانات الموظف",EMP),S("بيانات التحقيق",[{k:"day",l:"التاريخ",ty:"d"},{k:"tm",l:"الوقت",ty:"tm"},{k:"plc",l:"المكان",ty:"t"},{k:"who",l:"المحقق",ty:"t",nt:1},{k:"sbj",l:"موضوع التحقيق",ty:"ta",n:2,w:1}]),
   S("الأسئلة والأجوبة",[],{tb:{k:"qa",h:["السؤال","الجواب"],rows:6,cw:["45%","55%"]}}),
   S("",[{k:"res",l:"النتيجة والتوصية",ty:"ta",n:3,w:1}])],
  sigs:["الموظف","المحقق","الشاهد","الموارد البشرية"]},
 {id:"ret",gr:"end",code:"HR-08",t:"مباشرة عمل",d:"تاريخ المباشرة بعد الإجازة أو التعيين",ic:"✅",
  secs:[S("بيانات الموظف",EMP.map(x=>x.k==="brn"?Object.assign({},x,{ty:"br"}):x).concat([{k:"nat",l:"الجنسية",ty:"t",nt:1},{k:"iqn",l:"رقم الهوية أو الإقامة",ty:"t"},{k:"mgr",l:"المدير المباشر",ty:"t",nt:1},{k:"mob",l:"رقم الجوال",ty:"t"},{k:"eml",l:"البريد الإلكتروني",ty:"t",w:1}])),
   S("المؤهل والحساب البنكي والعنوان",[{k:"edu",l:"آخر مؤهل دراسي",ty:"t",nt:1},{k:"maj",l:"التخصص الدراسي",ty:"t",nt:1},{k:"ibn",l:"الآيبان البنكي",ty:"t",w:1},{k:"adr",l:"العنوان الوطني",ty:"t",nt:1,w:1}]),
   S("تفاصيل المباشرة",[{k:"rt",l:"المباشرة بعد",ty:"sel",o:["إجازة","تعيين جديد","انتهاء إيقاف","أخرى"],w:1},{k:"end",l:"تاريخ نهاية الإجازة",ty:"d"},{k:"day",l:"تاريخ المباشرة الفعلي",ty:"d"},{k:"late",l:"أيام التأخير",ty:"n",calc:1},{k:"nt",l:"الملاحظات",ty:"ta",n:2,w:1}])],
  sigs:["الموظف","المدير المباشر","الموارد البشرية"]},
 {id:"clr",gr:"end",code:"HR-09",t:"إخلاء طرف",d:"توقيع كل جهة بعدم وجود عهد أو التزامات",ic:"📋",
  secs:[S("بيانات الموظف",EMPX),S("سبب إخلاء الطرف",[{k:"why",l:"السبب",ty:"sel",o:["استقالة","انتهاء العقد","إنهاء خدمة","نقل","إجازة طويلة"],w:1},{k:"to",l:"آخر يوم عمل",ty:"d"}]),
   S("الجهات",[],{tb:{k:"dp",h:["الجهة","العهد أو الالتزامات","الحالة","الاسم والتوقيع"],pre:["المدير المباشر أو الفرع","المستودع (العهد والبضاعة)","تقنية المعلومات والأجهزة","المالية (السلف والعهد النقدية)","الموارد البشرية"],cw:["26%","34%","14%","26%"]}}),
   S("",[],{p:"تشهد الجهات الموقّعة أعلاه بأنه لا توجد على الموظف أي عهد أو التزامات لديها، ما لم يُذكر خلاف ذلك في الجدول."})],
  sigs:["الموظف","الموارد البشرية","المدير العام"]},
 {id:"fs",gr:"end",code:"HR-10",t:"مخالصة نهائية",d:"المستحقات والخصومات والصافي وإقرار الاستلام",ic:"🧾",
  secs:[S("بيانات الموظف",EMPX),S("الخدمة",[{k:"to",l:"آخر يوم عمل",ty:"d"},{k:"svc",l:"مدة الخدمة",ty:"t",calc:1},{k:"why",l:"سبب انتهاء الخدمة",ty:"sel",o:["استقالة","انتهاء العقد","إنهاء من الشركة","أخرى"],w:1}]),
   S("المستحقات",[],{tb:{k:"in",h:["البند","المبلغ (ريال)"],pre:["رواتب مستحقة","مكافأة نهاية الخدمة","بدل إجازات غير مستخدمة","مستحقات أخرى"],num:[1],cw:["66%","34%"],sum:"مجموع المستحقات"},half:1}),
   S("الخصومات",[],{tb:{k:"out",h:["البند","المبلغ (ريال)"],pre:["السلف المتبقية","عهد أو تلفيات","خصومات أخرى"],num:[1],cw:["66%","34%"],sum:"مجموع الخصومات"},half:1}),
   S("",[{k:"net",l:"الصافي المستحق (ريال)",ty:"n",calc:1},{k:"pay",l:"طريقة الصرف",ty:"sel",o:["تحويل بنكي","نقداً","شيك"]}]),
   S("",[],{p:"أقر أنا الموقّع أدناه بأنني استلمت صافي مستحقاتي الموضح أعلاه، وأن ذلك يمثل كامل مستحقاتي لدى الشركة عن مدة خدمتي."})],
  sigs:["الموظف","الموارد البشرية","المالية","المدير العام"]}
];
export const formOf=id=>FORMS.find(f=>f.id===id)||null;
// ---------- الحسابات (تظهر في الخانات المحسوبة لو المستخدم ما كتبش فيها) ----------
const tbSum=(v,k,n)=>{let s=0,any=false;for(let i=0;i<n;i++){const c=((v[k]||[])[i]||[])[1];if(String(c==null?"":c).trim()!==""){s+=N(c);any=true}}return any?r2(s):null};
export function calc(id,v){
 const o={};
 if(id==="lv"){const d=dDiff(v.from,v.to);if(d!=null&&d>=0)o.days=d+1}
 if(id==="adv"&&N(v.amt)>0&&N(v.ins)>0)o.m=mny(N(v.amt)/Math.round(N(v.ins)));
 if(id==="rs"){const d=dDiff(v.sub,v.to);if(d!=null&&d>=0)o.ntc=d}
 if(id==="prm"&&/^\d\d:\d\d$/.test(v.from||"")&&/^\d\d:\d\d$/.test(v.to||"")){const a=v.from.split(":"),b=v.to.split(":"),m=(+b[0]*60+ +b[1])-(+a[0]*60+ +a[1]);if(m>0)o.hrs=(m>=60?Math.floor(m/60)+" ساعة ":"")+(m%60?(m%60)+" دقيقة":"").trim()}
 if(id==="ret"){const d=dDiff(v.end,v.day);if(d!=null)o.late=Math.max(0,d-1)}
 if(id==="fs"){const d=dDiff(v.hd,v.to);if(d!=null&&d>=0){const y=Math.floor(d/365.25),m=Math.floor((d-y*365.25)/30.44);o.svc=(y?y+" سنة ":"")+(m?m+" شهر":"")||(d+" يوم")}
  const a=tbSum(v,"in",4),b=tbSum(v,"out",3);if(a!=null||b!=null)o.net=mny((a||0)-(b||0))}
 return o;
}
// ---------- النموذج → مستند الطباعة (blank = فارغ للتعبئة باليد) ----------
export function docOf(f,v,blank,logo){
 v=blank?{}:(v||{});const c=blank?{}:calc(f.id,v),val=k=>{const x=v[k];return String(x==null?"":x).trim()!==""?x:(c[k]!=null?c[k]:"")};
 const out=x=>x.ty==="d"?dmy(val(x.k)):x.ty==="n"&&String(val(x.k))!==""&&!isNaN(N(val(x.k)))&&!/,/.test(String(val(x.k)))?mny(val(x.k)):val(x.k);
 const secs=f.secs.map(s=>{
  const it=s.f.map(x=>x.ty==="sel"||x.ty==="chk"?{y:"op",l:x.l,items:x.o,sel:[].concat(v[x.k]||[])}:x.ty==="ta"?{y:"ar",l:x.l,v:v[x.k]||"",n:x.n||2,nt:1}:{y:"f",l:x.l,v:out(x),w:x.w,nt:x.nt});
  let tb=null;if(s.tb){const t=s.tb,V=v[t.k]||[],n=t.pre?t.pre.length:t.rows;const rows=[];
   for(let i=0;i<n;i++){const r=t.h.map((h,j)=>j===0&&t.pre?t.pre[i]:((V[i]||[])[j]||""));rows.push(r.map((x,j)=>(t.num||[]).indexOf(j)>=0&&String(x).trim()!==""?mny(x):x))}
   tb={h:t.h,rows,cw:t.cw,num:t.num};if(t.sum){const sm=blank?null:tbSum(v,t.k,n);tb.foot=[t.sum,sm==null?"":mny(sm)]}}
  return {t:s.t,it,tb,p:s.p,half:s.half};
 });
 return hpDoc({title:f.t,code:f.code,no:blank?"":(v._no||""),date:blank?"":dmy(v._dt||""),logo,secs,sigs:f.sigs.map(t=>({t})),printed:nowTxt()});
}
// ---------- الصفحة ----------
const CSS=`
.hff{display:grid;gap:22px}.hff h3{margin:0 0 10px;font-size:16px;display:flex;gap:8px;align-items:center}
.hff-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
.hff-c{border:1.5px solid var(--line);background:var(--card);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:12px;min-width:0}
.hff-c:hover{border-color:var(--acc)}.hff-h{display:flex;gap:12px;align-items:center;min-width:0}
.hff-h>i{flex:none;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--acc) 14%,transparent);font-style:normal;font-size:22px}
.hff-h>div{min-width:0;flex:1}.hff-h b{display:block;font-size:16.5px;line-height:1.4}.hff-h small{display:block;color:var(--mut);font-size:13.5px;line-height:1.6}
.hff-h em{font-style:normal;font-size:12px;color:var(--mut);direction:ltr;align-self:flex-start;background:var(--soft);border-radius:999px;padding:1px 9px}
.hff-a{display:flex;gap:8px;flex-wrap:wrap}.hff-a .hrs-b{flex:1;min-width:110px}.hff-a .hrs-b.p{flex-basis:100%}
#hfm>div{width:min(1240px,100%)}
.hff-ed{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:20px;align-items:start}
.hff-fs h4{margin:16px 0 4px;font-size:15px;color:var(--acc)}.hff-fs h4:first-child{margin-top:0}
.hff-2{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.hff-2>.w{grid-column:1/-1}
.hff-op{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}.hff-op label{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line);border-radius:999px;padding:6px 12px;cursor:pointer;font-size:14px;min-height:38px}
.hff-op input{accent-color:var(--acc);width:16px;height:16px;margin:0}.hff-op label:has(input:checked){border-color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,transparent);font-weight:700}
.hff-tb{width:100%;border-collapse:collapse;font-size:14px}.hff-tb th{text-align:start;color:var(--mut);font-weight:600;padding:4px}.hff-tb td{padding:3px}.hff-tb td.pre{font-weight:700;font-size:13.5px;min-width:110px}.hff-tb input{min-height:38px!important;padding:6px 8px!important}
.hff-pv{position:sticky;top:76px;background:var(--soft);border-radius:16px;padding:12px;max-height:calc(100vh - 150px);overflow:auto}
.hff-pv>small{display:block;color:var(--mut);font-size:13px;margin:0 0 8px}
.hff-pg{background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.18);border-radius:4px;padding:9mm 10mm;width:210mm;zoom:.5}
.hff-fs input:not([type=radio]):not([type=checkbox]),.hff-fs textarea{unicode-bidi:plaintext}
.hff-hint{background:var(--soft);border-radius:12px;padding:10px 12px;font-size:14px;color:var(--mut);line-height:1.7;margin:0 0 6px}
.hff-calc{font-size:12.5px;color:var(--mut)}
@media(max-width:900px){.hff-ed{grid-template-columns:minmax(0,1fr)}.hff-pv{position:static;max-height:none}}
@media(max-width:520px){.hff-2{grid-template-columns:minmax(0,1fr)}}
@media print{#hfm{display:none!important}}
`;
const css=()=>{hrCss();hpCss();if(g("hff-css"))return;const s=document.createElement("style");s.id="hff-css";s.textContent=CSS;document.head.appendChild(s)};
export function initHf(ctx){stopHf();X=Object.assign({},ctx,{toast:hrToast(ctx.toast,"hfm")});css();document.addEventListener("click",onClick);addEventListener("resize",fit);document.addEventListener("input",onInput,true);document.addEventListener("change",onInput,true)}
export function stopHf(){document.removeEventListener("click",onClick);removeEventListener("resize",fit);document.removeEventListener("input",onInput,true);document.removeEventListener("change",onInput,true);const m=g("hfm");if(m)m.remove();X=null;EMPS=null;EMPOK=false;UI={id:null,v:{},dirty:false}}
export function hfView(){
 if(!X)return "";css();
 return `<div class="hrs hff"><div class="hrs-top"><div><h2>النماذج</h2><p>اختر نموذجاً لتعبئته ثم طباعته أو تنزيله ملف PDF، أو خذه فارغاً ليعبّئه الموظف باليد. لا يُحفظ شيء في المنصة، إلا «مباشرة عمل» فتُحفظ بياناتها في ملف الموظف (ويُنشأ له ملف إن لم يكن له ملف) عند الضغط على «حفظ في ملف الموظف».</p></div></div>
 ${GROUPS.map(gr=>`<section><h3>${E(gr[1])}</h3><div class="hff-g">${FORMS.filter(f=>f.gr===gr[0]).map(f=>`<div class="hff-c"><div class="hff-h"><i aria-hidden="true">${f.ic}</i><div><b>${E(f.t)}</b><small>${E(f.d)}</small></div><em>${E(f.code)}</em></div>
  <div class="hff-a"><button type="button" class="hrs-b p" data-hf="open" data-i="${f.id}">تعبئة وطباعة</button><button type="button" class="hrs-b" data-hf="blank" data-i="${f.id}">طباعة فارغ</button><button type="button" class="hrs-b" data-hf="bpdf" data-i="${f.id}">📄 PDF فارغ</button></div></div>`).join("")}</div></section>`).join("")}</div>`;
}
// الموظفون من الملفات (الموارد البشرية تقرأ hremp وhrfile)
async function loadEmps(){
 if(EMPS&&EMPOK)return;EMPS=[];EMPOK=false;const x=X;
 try{const [a,b]=await Promise.all([getDocs(collection(x.db,"hremp")),getDocs(collection(x.db,"hrfile")).catch(()=>null)]);if(X!==x)return;
  const F={};if(b)b.docs.forEach(d=>{F[d.id]=d.data()});
  EMPS=a.docs.map(d=>Object.assign({id:d.id},d.data(),{f:F[d.id]||{}})).filter(e=>e&&e.n).sort((p,q)=>(p.on===false)-(q.on===false)||String(p.n).localeCompare(String(q.n),"ar"));EMPOK=true;
 }catch(e){EMPS=[]}
 const s=g("hf-emp");if(s)s.outerHTML=empSel();
}
const brName=c=>{c=String(c||"");if(c==="000")return "الإدارة";if(c==="001")return "المستودع";const L=X&&X.branches?X.branches().map(String):[];return L.find(b=>b.split("-")[0]===c)||c};
const empSel=()=>`<select id="hf-emp"><option value="">${EMPS&&EMPS.length?(UI.id==="ret"?"موظف جديد (ليس له ملف بعد)":"اختر موظفاً لتعبئة بياناته (اختياري)"):EMPS?"لا موظفين في الملفات، اكتب البيانات يدوياً":"جارٍ تحميل الموظفين…"}</option>${(EMPS||[]).map(e=>`<option value="${E(e.id)}" data-notr${UI.v._emp===e.id?" selected":""}>${E(e.n)} · ${E(brName(e.br))}${e.on===false?" (غير نشط)":""}</option>`).join("")}</select>`;
const inp=(x,cv)=>{const v=UI.v[x.k],id="hf-"+x.k,ph=cv!=null&&cv!==""?` placeholder="${E(cv)}"`:"";
 if(x.ty==="sel"||x.ty==="chk")return `<div class="hff-op" role="group" aria-label="${E(x.l)}">${x.o.map(o=>`<label><input type="${x.ty==="sel"?"radio":"checkbox"}" name="${id}" data-hk="${x.k}" value="${E(o)}"${[].concat(v||[]).indexOf(o)>=0?" checked":""}>${E(o)}</label>`).join("")}</div>`;
 if(x.k==="nat")return `<input id="${id}" type="text" data-hk="nat" value="${E(v||"")}" maxlength="40" list="hf-natl" autocomplete="off"><datalist id="hf-natl" data-notr>${NATS.map(n=>`<option value="${n}"></option>`).join("")}</datalist>`;
 if(x.ty==="br"){const L=brList(),cur=String(v||"");return `<select id="${id}" data-hk="${x.k}"><option value="">اختر الفرع أو القسم</option>${(cur&&L.indexOf(cur)<0?[cur]:[]).concat(L).map(b=>`<option value="${E(b)}"${/^\d{3}-/.test(b)?" data-notr":""}${b===cur?" selected":""}>${E(b)}</option>`).join("")}</select>`}
 if(x.ty==="ta")return `<textarea id="${id}" data-hk="${x.k}" rows="${x.n||2}" maxlength="1200">${E(v||"")}</textarea>`;
 const t=x.ty==="d"?"date":x.ty==="tm"?"time":x.ty==="n"?"text\" inputmode=\"decimal":"text";
 return `<input id="${id}" type="${t}" data-hk="${x.k}" value="${E(v||"")}"${ph} maxlength="160">`;
};
function edBody(f){
 const c=calc(f.id,UI.v);
 return `<div class="hff-ed"><div class="hrs-fm hff-fs">
  <div class="hff-hint">اكتب ما تريد فقط، وما تتركه فارغاً يُطبع سطراً للكتابة باليد.</div>
  <label class="hl" for="hf-emp">الموظف</label>${empSel()}
  <div class="hff-2"><div><label class="hl" for="hf-_no">رقم المرجع (اختياري)</label><input id="hf-_no" data-hk="_no" value="${E(UI.v._no||"")}" maxlength="40"></div><div><label class="hl" for="hf-_dt">تاريخ النموذج</label><input id="hf-_dt" type="date" data-hk="_dt" value="${E(UI.v._dt||"")}"></div></div>
  ${f.secs.map(s=>`${s.t?`<h4>${E(s.t)}</h4>`:""}${s.f.length?`<div class="hff-2">${s.f.map(x=>`<div class="${x.w||x.ty==="ta"||x.ty==="sel"||x.ty==="chk"?"w":""}"><label class="hl"${x.ty==="sel"||x.ty==="chk"?"":` for="hf-${x.k}"`}>${E(x.l)}${x.calc?` <span class="hff-calc">(يُحسب تلقائياً)</span>`:""}</label>${inp(x,x.calc?c[x.k]:null)}</div>`).join("")}</div>`:""}${s.tb?tbEd(s.tb):""}${s.p?`<p class="hff-hint" style="margin-top:10px">${E(s.p)}</p>`:""}`).join("")}
  ${f.id==="ret"?`<div class="hff-hint" style="margin-top:12px">اختر الموظف من القائمة ليُحدَّث ملفه، أو اتركها على «موظف جديد» ليُنشأ له ملف في «ملفات الموظفين» بكل هذه البيانات. و«تعيين جديد» يجعل تاريخ المباشرة تاريخ تعيينه. الطباعة وحدها لا تحفظ شيئاً.</div>`:""}
  <div class="hrs-btns">${f.id==="ret"?`<button type="button" class="hrs-b p gw" data-hf="save">💾 حفظ في ملف الموظف</button>`:""}<button type="button" class="hrs-b${f.id==="ret"?"":" p"}" data-hf="print">🖨 طباعة</button><button type="button" class="hrs-b" data-hf="pdf">📄 تنزيل PDF</button><button type="button" class="hrs-b" data-hf="pblank">طباعة فارغ</button><button type="button" class="hrs-b" data-hf="clear">مسح الخانات</button></div>
 </div><div class="hff-pv" aria-label="معاينة"><small>معاينة الورقة كما ستُطبع</small><div class="hff-pg" id="hf-pv">${docOf(f,UI.v,false,X.logo)}</div></div></div>`;
}
const tbEd=t=>{const V=UI.v[t.k]||[],n=t.pre?t.pre.length:t.rows;let h=`<table class="hff-tb"><thead><tr>${t.h.map(x=>`<th>${E(x)}</th>`).join("")}</tr></thead><tbody>`;
 for(let i=0;i<n;i++)h+=`<tr>${t.h.map((x,j)=>j===0&&t.pre?`<td class="pre">${E(t.pre[i])}</td>`:`<td><input data-hk="${t.k}" data-r="${i}" data-c="${j}" aria-label="${E(x)}" value="${E((V[i]||[])[j]||"")}"${(t.num||[]).indexOf(j)>=0?` inputmode="decimal"`:""} maxlength="200"></td>`).join("")}</tr>`;
 return h+`</tbody></table>`};
function openEd(id){
 const f=formOf(id);if(!f||!X)return;css();UI={id,v:{_dt:today()},dirty:false};
 let m=g("hfm");if(!m){m=document.createElement("div");m.id="hfm";m.className="hrs hrs-mo";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m)}
 m.innerHTML=`<div><div class="hrs-mh"><i aria-hidden="true" style="font-style:normal;font-size:22px">${f.ic}</i><div><h3>${E(f.t)}</h3><small dir="ltr">${E(f.code)}</small></div><button type="button" class="hrs-x" data-hf="mx" data-close aria-label="إغلاق">✕</button></div><div class="hrs-mb" id="hf-b">${edBody(f)}</div></div>`;
 m.classList.add("on");m.setAttribute("aria-label",f.t);loadEmps();fit();
 setTimeout(()=>{const s=g("hf-emp");if(s)try{s.focus({preventScroll:true})}catch(e){}},60);
}
function closeEd(){const m=g("hfm");if(m)m.classList.remove("on");UI={id:null,v:{},dirty:false}}
// المعاينة تصغر على قد مكانها (الورقة A4 = 210 مم)
const fit=()=>{const p=g("hf-pv");if(!p||!p.parentNode)return;const w=p.parentNode.clientWidth-24;if(w>0)p.style.zoom=String(Math.max(.25,Math.min(.75,w/(210*96/25.4))))};
const pv=()=>{clearTimeout(TM);TM=setTimeout(()=>{const f=formOf(UI.id),p=g("hf-pv");if(!f||!p)return;p.innerHTML=docOf(f,UI.v,false,X&&X.logo);fit();
 const c=calc(f.id,UI.v);Object.keys(c).forEach(k=>{const i=g("hf-"+k);if(i&&i.tagName==="INPUT")i.placeholder=String(c[k])})},120)};
// ✅ (v436) حفظ «مباشرة عمل» في ملف الموظف · 🧾 (v596) بكل خانات النموذج، وينشئ الملف لو الموظف جديد (القائمة على «موظف جديد»)
const brCode=n=>{n=String(n||"").trim();if(n==="الإدارة")return "000";if(n==="المستودع")return "001";const m=/^(\d{3})(-|$)/.exec(n);return m?m[1]:""};
const brList=()=>["الإدارة","المستودع"].concat((X&&X.branches?X.branches().map(String):[]).filter(b=>["000","001"].indexOf(b.split("-")[0])<0));
let SAVING=false;
async function retSave(t){if(SAVING||!X)return;
 if(!EMPOK||!EMPS){X.toast("ملفات الموظفين لم تُحمَّل بعد. انتظر لحظة ثم أعد المحاولة","er");return}
 const id=UI.v._emp||"",e=id?EMPS.find(x=>x.id===id):null,sel=()=>{const s=g("hf-emp");if(s)s.focus()};
 if(id&&!e){X.toast("اختر الموظف من القائمة مرة أخرى","er");sel();return}
 const c=calc("ret",UI.v),lt=String(UI.v.late==null?"":UI.v.late).trim(),v=Object.assign({},UI.v,{late:lt!==""?lt:(c.late!=null?c.late:"")});
 const p=retEmpIn(v,e?e.br:brCode(v.brn)),bad=retEmpBad(p,!e)||retBad(v);if(bad){X.toast(bad,"er");return}
 if(!e){const d=EMPS.find(x=>nrm(x.n)===nrm(p.n));if(d){X.toast("لهذا الاسم ملف موجود في «"+brName(d.br)+"». اختره من قائمة «الموظف» أعلى النموذج","er");sel();return}}
 if(p.iqn){const d=EMPS.find(x=>x.id!==id&&x.f&&x.f.iqn===p.iqn);if(d){X.toast("رقم الهوية مسجّل في ملف "+d.n,"er");return}}
 if(p.ibn&&!ibanSum(p.ibn)&&!confirm("رقم الآيبان لا يجتاز فحص الصحة. هل تريد الحفظ على أي حال؟"))return;
 if(e&&v.rt==="تعيين جديد"&&e.f.hd&&e.f.hd!==v.day&&!confirm("تاريخ التعيين في ملفه "+dmy(e.f.hd)+" وسيصبح "+dmy(v.day)+". متابعة؟"))return;
 const x=X;SAVING=true;t.disabled=true;
 try{const r=await hrEmpPut(id,(oe,of,w,now)=>retEmp(p,oe,of,retRec(v,w.n,now)));if(X!==x)return;
  const ne=Object.assign({id:r.id},r.a,{f:r.f}),k=e?EMPS.indexOf(e):-1;if(k>=0)EMPS[k]=ne;else EMPS.push(ne);
  UI.v._emp=r.id;UI.dirty=false;const s=g("hf-emp");if(s)s.outerHTML=empSel();
  X.toast(e?"✅ حُدِّث ملف "+ne.n+" وحُفظت المباشرة":"✅ أُنشئ ملف "+ne.n+" في ملفات الموظفين")}
 catch(err){if(X===x){const w=await failReason(err);X.toast(w==="denied"?"غير مسموح. ربما لم تُحدَّث القواعد":FAIL_MSG[w]||"تعذّر الحفظ","er")}}
 finally{SAVING=false;t.disabled=false}}
function fillEmp(id){const e=(EMPS||[]).find(x=>x.id===id);UI.v._emp=id||"";if(!e){pv();return}
 const f=e.f||{},set={en:e.n,eno:e.no||"",job:e.job||"",brn:brName(e.br),nat:f.nat||"",iqn:f.iqn||"",hd:f.hd||"",mob:f.mob||"",eml:f.em||"",ibn:f.ibn||"",edu:f.edu||"",maj:f.maj||"",mgr:f.mgr||"",adr:f.adr||""};
 Object.keys(set).forEach(k=>{UI.v[k]=set[k];const i=g("hf-"+k);if(!i)return;if(i.tagName==="SELECT"&&set[k]&&![].some.call(i.options,o=>o.value===set[k]))i.add(new Option(set[k],set[k]));i.value=set[k]});UI.dirty=true;pv()}
function onInput(e){
 const t=e.target;if(!t||!t.closest||!t.closest("#hfm"))return;
 if(t.id==="hf-emp"){if(e.type==="change")fillEmp(t.value);return}
 const k=t.dataset&&t.dataset.hk;if(!k)return;
 if(t.dataset.r!=null){const r=+t.dataset.r,c=+t.dataset.c,V=(UI.v[k]=UI.v[k]||[]);V[r]=V[r]||[];V[r][c]=t.value}
 else if(t.type==="radio"){if(t.checked)UI.v[k]=t.value}
 else if(t.type==="checkbox"){const L=[].concat(UI.v[k]||[]).filter(x=>x!==t.value);if(t.checked)L.push(t.value);UI.v[k]=L}
 else{UI.v[k]=t.value;if(k==="ibn"&&e.type==="change"){const z=ibanOf(t.value);if(z!==t.value){t.value=z;UI.v[k]=z}}}
 UI.dirty=true;pv();
}
function doPrint(f,blank){css();printStmt(docOf(f,UI.v,blank,X&&X.logo))}
// 📄 (v591) نفس الورقة ملف PDF: اسم الملف = رمز النموذج واسمه واسم الموظف (أو «فارغ»)
let PDFING=false;
function doPdf(f,blank,t){if(PDFING||!X)return;css();const x=X,v=blank?{}:UI.v,old=t.innerHTML,en=String(v.en==null?"":v.en).trim();PDFING=true;t.disabled=true;t.textContent="⏳ جارٍ تجهيز الملف…";
 const end=()=>{PDFING=false;t.disabled=false;t.innerHTML=old};
 hpPdf(docOf(f,v,blank,X.logo),f.code+" "+f.t+(blank?" فارغ":en?" "+en:"")).then(()=>{end();if(X===x)X.toast("✅ نُزّل ملف PDF على جهازك")},()=>{end();if(X===x)X.toast("تعذّر تجهيز ملف PDF. تأكد من الإنترنت ثم أعد المحاولة","er")})}
function onClick(e){
 const t=e.target.closest&&e.target.closest("[data-hf]");if(!t||!X)return;
 const a=t.dataset.hf,f=formOf(t.dataset.i||UI.id);
 if(a==="open"){openEd(t.dataset.i);return}
 if(a==="blank"){if(f){const keep=UI;UI={id:null,v:{}};doPrint(f,true);UI=keep}return}
 if(a==="bpdf"){if(f)doPdf(f,true,t);return}
 if(a==="mx"){if(UI.dirty&&e.isTrusted!==false&&!confirm("إغلاق؟ لن يُحفظ ما كتبته."))return;closeEd();return}
 if(!f)return;
 if(a==="save"&&f.id==="ret"){retSave(t);return}
 if(a==="print"){doPrint(f,false);return}
 if(a==="pdf"){doPdf(f,false,t);return}
 if(a==="pblank"){doPrint(f,true);return}
 if(a==="clear"){if(!confirm("مسح كل الخانات؟"))return;UI.v={_dt:today()};UI.dirty=false;const b=g("hf-b");if(b)b.innerHTML=edBody(f);fit();return}
}
