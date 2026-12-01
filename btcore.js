// 🏦 (v343) منطق التحويلات البنكية بلا واجهة (يختبره dev-tools/pg/test-btcore.mjs)
import {N,nrm} from "./hrcore.js";
export const ST={wait:"بانتظار التعميد",ok:"معمّد",paid:"تم التحويل",no:"مرفوض",x:"مسحوب"};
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
export const STEP={new:"رفع الطلب",ok:"عمّد الطلب",no:"رفض الطلب",paid:"سجّل التحويل",x:"سحب الطلب",un:"تراجع عن الخطوة السابقة"};
// إلى أين يعود الطلب عند التراجع (نفس القاعدة)
export const undoTo=st=>st==="paid"?"ok":st==="ok"||st==="no"?"wait":"";
// آخر خطوة سارية بهذا النوع (كل «un» يلغي ما قبله)
export function lastStep(d,s){const o=[];(d.h||[]).forEach(x=>{if(x.s==="un")o.pop();else o.push(x)});for(let i=o.length-1;i>=0;i--)if(o[i].s===s)return o[i];return null}
export function urg(d,t){return d.st==="wait"||d.st==="ok"?(d.due&&d.due<t?"تجاوز موعده":d.pri===1?"عاجل":d.due===t?"مطلوب اليوم":""):""}
