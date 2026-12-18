// لوحة المستودع (للمدير فقط): إدارة المحاسبين وصلاحياتهم
import {makeFb,collection,doc,setDoc,updateDoc,deleteDoc,onSnapshot,query,where,createUserWithEmailAndPassword,signInWithEmailAndPassword,updatePassword,signOut} from "./fb.js";
import {E} from "./cust.js";
import {avatar,ownerMe,meReady} from "./prof.js";
// اسم المالك اللي بيظهر لو لا يزال ماكتبش اسمه في "ملفي الشخصي"
export const OWNER_NAME="محمد رجب";
const g=id=>document.getElementById(id);
// gift = محاسب الهدايا: يشوف الهدايا والعينات ويطلّع تقاريرها بس (الاعتماد للي معاه "الطلبات" وللمديرين)
const PERMS=[["req","الطلبات"],["cus","العهدة"],["fl","السيارات والسائقون"],["gift","🎁 الهدايا (مشاهدة وتقارير)"],["ga","✅ اعتماد الهدايا"],["mt","🔧 الصيانة"],["po","🚢 أوامر الشراء"],["rcv","📦 استلام الحاويات"]];
// مدير التسويق: الهدايا والعينات فقط (يعتمدها ويرفضها). p.gm فقط من غير أي صلاحية تانية
// 🔑 المدير اللي معاه p.pm (المالك بيحدده) يغيّر صلاحيات المحاسبين دي بس (القواعد كمان). "اعتماد الهدايا" للمالك بس
const PM_KEYS=["req","cus","fl","gift"];
// 🔧 مهندس الصيانة (13 نوفمبر 2026): p.mt بس، بيشوف مديول الصيانة لوحده
// 💼 منصب يضيفه الأدمن أو مالك النظام بنفسه (18 نوفمبر 2026، طلب محمد: "في خانة محاسب ألاقي إضافة منصب جديد").
// staff.t = اسم المنصب (نص للعرض فقط). ما يدخله الموظف يحدده p كالعادة (من النموذج ثم من جدول الصلاحيات)، فلا تغيير في القواعد ولا في الخادم.
// قائمة المناصب = المناصب المكتوبة على الموظفين الحاليين (TL)، فلا مجموعة جديدة في القاعدة.
const hasT=s=>s.v!==true&&s.admin!==true&&typeof s.t==="string"&&!!s.t.trim();
const tClean=x=>String(x||"").replace(/[\u0000-\u001f<>]/g,"").replace(/\s+/g," ").trim().slice(0,30);
const T_RES=["محاسب","مدير","متابع","مالك النظام","الأدمن","مدير تسويق","مدير التسويق","مهندس صيانة","مهندس الصيانة","مدير مشتريات","مدير المشتريات"];
const tErr=v=>!v?"اكتب اسم المنصب":T_RES.includes(v)?"هذا المنصب موجود في القائمة بالفعل، اختره منها":"";
const TL=()=>{const o=[];S.forEach(s=>{if(hasT(s)){const v=tClean(s.t);if(v&&!o.includes(v))o.push(v)}});return o.sort((a,b)=>a.localeCompare(b,"ar"))};
const tSame=v=>TL().find(x=>x.toLowerCase()===String(v).toLowerCase())||v;
const SECL={req:"الطلبات",cus:"العهدة",fl:"السيارات والسائقون",gift:"الهدايا: مشاهدة وتسوية",mt:"الصيانة",po:"أوامر الشراء",hs:"مشرف الفروع: اعتماد طلبات الموظفين وتقييم الفروع والجزاءات",ev:"تقييم الفروع",pn:"قرارات الجزاء",tg:"تحديد تارجت الفروع",tv:"مشاهدة تارجت الفروع",an:"إرسال التعميمات",hr:"الموارد البشرية",hv:"تأشيرات الخروج والعودة",hf:"تصفية وصرف مستحقات الموظفين (المالية)"};
// 🧑‍💼 (v332) «قسم الموارد البشرية» = من معه p.hr أو p.hv (غير المدير والمتابع). خيارات الإضافة الأربعة وما تمنحه:
const HRR={hr:["hr","الموارد البشرية"],hv:["hv","مسؤول التأشيرات"],hf:["hf","مالية الموظفين"],hs:["hs","مشرف الفروع"]};
const isHr=s=>s.v!==true&&s.admin!==true&&!!(s.p&&(s.p.hr===true||s.p.hv===true));
// 🔒 الأقسام الخاصة (cfg/lock): po أوامر الشراء · cus العهدة · gift الهدايا والعينات · mt الصيانة · log السجل.
// لكل قسم: hide (مخفي عنهم بالاسم) · on + al (خاص + المستثنون) · mute (جرس الإشعارات مطفأ). نفس منطق القواعد (sec_ok) والسيرفر.
const SECS=[["po","أوامر الشراء"],["cus","العهدة"],["gift","الهدايا والعينات"],["mt","الصيانة"],["log","السجل"]];
const SEC_EXP={po:["po","rcv"],cus:["cus"],gift:["gm","ga","gift"],mt:["mt"],log:[]};
const SEC_KEY={po:"po",rcv:"po",cus:"cus",ce:"cus",gm:"gift",ga:"gift",gift:"gift",mt:"mt"};
const lkArr=a=>Array.isArray(a)?a.map(x=>String(x).toLowerCase()):[];
const lkGet=()=>{const L=(X&&X.lock&&X.lock())||{},o={};SECS.forEach(a=>{const x=(L[a[0]]&&typeof L[a[0]]==="object")?L[a[0]]:{};o[a[0]]={on:x.on===true,al:lkArr(x.al),hide:lkArr(x.hide),mute:lkArr(x.mute),rcv:lkArr(x.rcv)}});return o};
// القسم محجوب عني (أو «خاص») ولست مالك النظام: لا أمنح صلاحياته لأحد (القواعد ترفض)
const secDeny=k=>{if(!X||X.co)return false;const x=lkGet()[k];return !!x&&(x.on||x.hide.includes(String(X.me||"").toLowerCase()))};
const secDenyKey=pk=>!!SEC_KEY[pk]&&secDeny(SEC_KEY[pk]);
const poDeny=()=>secDeny("po");
const LK_MSG="هذا القسم خاص الآن: صلاحيته يمنحها مالك النظام فقط";
// (v345) صلاحيات الدور الجاهز عند الإضافة: من قالب منصبه (محاسب والأربعة الخاصة بالموظفين)
const tplP=n=>{const p={};tTpl(n).forEach(k=>{if(k!=="cw"&&!secDenyKey(k))p[k]=true});return p},tplCw=n=>tTpl(n).indexOf("cw")>=0?{cw:true}:{};
const isEng=s=>!hasT(s)&&s.v!==true&&s.admin!==true&&!!(s.p&&s.p.mt===true&&!s.p.req&&!s.p.cus&&!s.p.fl&&!s.p.gift&&!s.p.gm);
// 🚢 مدير المشتريات (15 نوفمبر 2026): p.po بس، بيشوف أوامر الشراء والدردشة
const isPur=s=>!hasT(s)&&s.v!==true&&s.admin!==true&&!!(s.p&&s.p.po===true&&!s.p.req&&!s.p.cus&&!s.p.fl&&!s.p.gift&&!s.p.gm&&!s.p.mt&&!s.p.rcv);
const isMkt=s=>!hasT(s)&&s.v!==true&&s.admin!==true&&!!(s.p&&s.p.gm===true&&!s.p.req&&!s.p.cus&&!s.p.fl&&!s.p.gift);
// ga = "اعتماد الهدايا": المالك بيدّيها لأي مدير أو محاسب (غير مدير التسويق اللي بيعتمد أصلاً)
const genPw=()=>{const a="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";return [...crypto.getRandomValues(new Uint32Array(10))].map(x=>a[x%a.length]).join("")};
const EMAIL=/^[^\s@\/]+@[^\s@\/]+\.[^\s@\/]+$/;
// DV = أجهزة الإشعارات لكل إيميل [{dv:"m"|"pc"|"", ts}] (المالك بس)
let DV={},testing="";
let X=null,S=[],SL=false,WD=null,PW=()=>({}),un=[],f={e:"",n:"",p:"",r:"acc",t:"",tp:{},st:0,d:"",lv:"",sp:"",mg:"",sig:"",tpl:[],more:false},busy=false;
// قايمة أسماء المستودع للشات (whdir): المالك + كل موظف مفعّل (مش المتابع)، باسمه وكنيته. الفروع بتشوف منها owner/admin/req بس.
// المالك بس بيكتبها، وبتتظبط لوحدها كل ما الموظفين يتغيّروا (تفعيل/تعطيل/صلاحية/حذف/اسم/كنية)
// 🗂 (v365) قسم الشخص في الدردشة: hr الموارد البشرية، mk التسويق، وإلا لا شيء (الإدارة). المدير ومالك النظام والمتابع دائماً في الإدارة.
//   بالصلاحية (hr/hv، gm/mk) أو بالمنصب/الكنية (نفس كلمات T_KW: «موارد بشرية»، «معقب تأشيرات»، «مصمم»، «مصوّر»...)
const DEPT_HR=/موارد|بشري|تاشير|جوازات|معقب/,DEPT_MK=/تسويق|مصمم|تصوير|مصور|محتوي|سوشيال|مؤثر/;
// 🗂 (v366، محمد: «إيهاب وأحمد حسني خليهم في الإدارة») قسم الدردشة يختاره المالك لكل موظف: staff.cd = m الإدارة | hr | mk، وبدونه يُحسب تلقائياً
const CDN={m:"الإدارة",hr:"الموارد البشرية",mk:"التسويق"};
const isWhF=e=>{try{return typeof window!=="undefined"&&typeof window.__tzWhF==="function"&&window.__tzWhF(e)}catch(x){return false}};// المستودع ثابت في bchat.js (بصمة البريد)
function deptOf(s){if(!s)return "";if(s.cd==="m")return "";if(s.cd==="hr"||s.cd==="mk")return s.cd;return deptAuto(s)}
function deptAuto(s){if(!s||s.admin===true||s.v===true)return "";const p=s.p||{};if(p.hr===true||p.hv===true)return "hr";if(p.gm===true||p.mk===true)return "mk";
 const x=tN(String(s.t||"")+" "+String(s.k||""));return DEPT_HR.test(x)?"hr":DEPT_MK.test(x)?"mk":""}
export function syncDir(){
 if(!X||!X.owner||!SL||!WD||!X.me||(X.root&&!meReady()))return;
 // (18 نوفمبر 2026) مالك النظام كمان بيظبط الدليل (كان الأدمن بس، فالصلاحية اللي مالك النظام يدّيها ماكانتش بتظهر للفروع لحد ما الأدمن يفتح اللوحة). سطر الأدمن نفسه للأدمن بس.
 const want={};if(X.root){const me=ownerMe();want[X.me]={n:String(me.n||OWNER_NAME).slice(0,60),k:String(me.k||"").slice(0,40),r:"owner",vf:true}}
 const RT=String(X.rootEmail||"").toLowerCase();
 // كل الموظفين المفعّلين (ما عدا المتابع): r = admin/req بيكلّموا الفروع، و staff بيكلّموا السائقين والموظفين بس (نوفمبر 2026)
 // نوفمبر 2026 (طلب محمد): مدير التسويق (gm) وصاحب الشركة (v) بقوا في الشات، في قسم "الإدارة" مع المديرين، وظاهرين لكل الفروع
 // w = يظهر للفروع في قسم "المستودع" بالشات (المالك بيختاره من تبويب الموظفين، staff.cw). المالك ظاهر دايماً
 S.forEach(s=>{const id=String(s.id).toLowerCase();if((X.root?id!==X.me:id!==RT)&&s.enabled&&!(s.p&&s.p.nc===true&&s.co!==true)){want[id]={n:String(s.name||id.split("@")[0]).slice(0,60),k:String(s.k||"").slice(0,40),r:s.v===true?"v":s.admin===true?"admin":(s.p&&s.p.gm)?"gm":(s.p&&s.p.req)?"req":"staff"};if(s.cw===true)want[id].w=true;/* 🗂 (v365) قسم الدردشة: d = hr الموارد البشرية (p.hr/p.hv) أو mk التسويق (مدير التسويق gm أو فريقه p.mk). المدير ومالك النظام والمتابع في «الإدارة» */{const dd=deptOf(s);if(dd)want[id].d=dd}/* ✅ (v299) مالك النظام حساب موثّق */if(s.co===true&&s.admin===true&&s.v!==true)want[id].vf=true}});
 Object.entries(want).forEach(([id,v])=>{const o=WD[id];if(!o||o.n!==v.n||(o.k||"")!==v.k||o.r!==v.r||!!o.w!==!!v.w||!!o.vf!==!!v.vf||(o.d||"")!==(v.d||""))setDoc(doc(X.db,"whdir",id),v).catch(()=>{/* قواعد قديمة ترفض d (v365) أو vf (v299): نكتب السطر بدون d ثم بدون vf حتى لا يتعطل الدليل */const u={...v};delete u.d;const noVf=()=>{const x={...u};delete x.vf;return setDoc(doc(X.db,"whdir",id),x).catch(()=>{})};if(v.d)setDoc(doc(X.db,"whdir",id),u).catch(()=>{if(u.vf)noVf()});else if(v.vf)noVf()})});
 Object.keys(WD).forEach(id=>{if(!want[id]&&(X.root||String(id).toLowerCase()!==RT))deleteDoc(doc(X.db,"whdir",id)).catch(()=>{})});
}
export const staffName=id=>{const s=S.find(x=>x.id===id);return s?s.name||id:id};
const AERR=e=>({"auth/email-already-in-use":"هذا البريد لديه حساب في Firebase بالفعل. اكتب كلمة مروره الحالية لنربطه.","auth/operation-not-allowed":"فعّل Email/Password من Authentication في Firebase","auth/weak-password":"كلمة المرور ضعيفة (6 أحرف على الأقل)","auth/network-request-failed":"لا يوجد اتصال بالإنترنت","auth/invalid-credential":"كلمة المرور غير صحيحة","x/exists-wrong-pw":"هذا البريد لديه حساب بالفعل وكلمة المرور المكتوبة ليست كلمته الحالية. اكتب كلمته الحالية أو استخدم بريداً آخر.","auth/invalid-email":"البريد الإلكتروني غير صحيح","auth/too-many-requests":"محاولات كثيرة، انتظر قليلاً","x/not-allowed":"غير مسموح لك بتغيير كلمة مرور هذا الحساب","x/no-user":"لا يوجد حساب دخول لهذا المستخدم","x/server":"تعذّر تغيير كلمة المرور. تأكد من تحديث الخادم (wrangler deploy) وأن الإنترنت يعمل","auth/admin-restricted-operation":"التسجيل متوقف في Firebase. فعّله مؤقتاً من Authentication ← Settings ← User actions"}[e&&e.code]||("خطأ: "+(e&&e.code||e&&e.message)));
const msg=s=>`أهلاً ${s.name||""}\nلوحة المستودع:\n${new URL("./admin.html",location.href).href}\nالبريد الإلكتروني: ${s.id}\nكلمة المرور: ${PW()[s.id]||""}`;
const cpy=async t=>{try{await navigator.clipboard.writeText(t);X.toast("تم النسخ")}catch(e){prompt("انسخ الرسالة:",t)}};
// الصفحة مقسومة: مالك النظام، المديرين، المحاسبين. المالك بس اللي بيعدّل؛ المدير بيشوف بس (ويلاقي نفسه في قسم المديرين)
export function view(){// 🧭 (v503) الهرم الوظيفي بدل جداول الأدوار التسعة (خانات الصلاحيات في permView وفي ملف الموظف)
 const own=X.owner,me=X.me,mo=ownerMe(),on=mo.n||OWNER_NAME,rt=X.rootEmail||me,dvs=ogDv;
 return `${own&&SV.v==="tree"?`<div class="pan"><h3 style="margin:0 0 10px">👑 الأدمن</h3><div style="display:flex;align-items:center;flex-wrap:wrap;gap:12px">${avatar(rt,on,44)}<div><b>${E(on)}</b>${mo.k?` <span class="pill">${E(mo.k)}</span>`:""}<div class="off" dir="ltr" style="font-size:13px">${E(rt)}</div></div>${X.root?`<span class="pill go">أنت</span>`:""}<span class="off" style="font-size:14px">🔔 ${dvs(rt)}</span> <button class="bt s" data-sf="ntest" data-id="${E(rt)}" type="button" ${testing?"disabled":""}>${testing===rt?"⏳":"🔔 جرّب"}</button>${X.root?`<button class="bt s" data-pfopen type="button" style="margin-inline-start:auto">✏️ اسمي وكنيتي وصورتي</button>`:""}</div>${X.root?`<label style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:12px;font-size:14px"><b>قسمي في الهرم</b><select id="og-rtd" style="max-width:260px"><option value="">خارج الهرم</option>${dList().map(d=>`<option${ORG.some(x=>x[0]===d)?"":" data-notr"} value="${E(d)}" ${d===RTD?"selected":""}>${E(d)}</option>`).join("")}</select><span class="off" style="font-size:13px">تظهر مديراً لهذا القسم، وصلاحياتك لا تتغيّر.</span></label>`:""}</div>
 `:""}${orgView()}`;
}
// 🔐 جدول الصلاحيات (18 نوفمبر 2026، طلب محمد: "أي صلاحية حطها في الإعدادات في مكانها وأنا أختار أديها لمين، أنا أو مالك النظام").
// صف لكل موظف وعمود لكل صلاحية، والعلامة تُحفظ فوراً. قبل ذلك الخانات كانت في جدولي المديرين والمحاسبين فقط،
// فمهندس الصيانة ومدير المشتريات ومدير التسويق لم يكن لهم أي خانة (مثلاً «مراسلة الفروع» لمهندس الصيانة).
//   المدير يدخل كل الأقسام تلقائياً (خاناتها مقفولة ✓)، ومالك النظام له كل شيء، والمتابع يرى كل شيء ويعمل فقط فيما يُعلَّم له (v222).
//   من يعدّل: الأدمن ومالك النظام كل شيء (حساب مالك النظام للأدمن فقط)، والمدير الذي معه 🔑 يعدّل الأربعة الأولى للمحاسبين.
const PG=[["أقسام يدخلها",[["req","الطلبات"],["cus","العهدة"],["ce","تعديل العهدة"],["fl","السيارات والسائقون"],["gift","الهدايا: مشاهدة وتسوية"],["mt","الصيانة"],["po","أوامر الشراء"],["stk","تحليل المخزون"],["sv","مبيعات الفروع بالريال"],["sal","التنبيهات العاجلة"],["dc","يومية الفروع"]]],
 ["تارجت الفروع",[["tg","تحديد التارجت"],["tv","مشاهدة التارجت"]]],// 🎯 (v349)
 ["الحملات التسويقية",[["mk","فريق التسويق"],["mf","تحويلات المؤثرين"]]],// 📣 (v246) مدير التسويق (p.gm) يدير الحملات بحكم دوره
 ["خدمات الموظفين",[["hs","مشرف الفروع"],["hr","الموارد البشرية"],["hv","التأشيرات"],["hf","تصفية وصرف"]]],["تقييم الفروع",[["ev","تقييم الفروع"],["pn","قرارات الجزاء"]]],["خدمة العملاء",[["cs","خدمة العملاء"]]],/* 📞 (v483) */// 🧑‍💼 (v332)
 ["اعتماد واستلام",[["ga","اعتماد الهدايا"],["rcv","استلام الحاويات"]]],// (v478) «اعتماد الصيانة» ma اتشالت: المهندس يختار الشخص لكل طلب
 ["الدردشة والتعميمات",[["cw","مراسلة الفروع"],["chat","الدردشة مفتوحة"],["an","إرسال التعميمات"]]],// 📢 (v351) an
 ["إدارة",[["pm","تعديل صلاحيات المحاسبين"]]]];
const SECK=["req","cus","fl","gift","mt","po"];
// 🔐 (v340، محمد: «شكله مش أحسن حاجة، ولو نزلت لتحت مش بشوف اسم الصلاحية») بدل الجدول العريض: عرضان بسيطان
//   «حسب الموظف»: قائمة الأشخاص + صلاحيات المختار بمجموعات ومفاتيح وشرح لكل صلاحية. «حسب الصلاحية»: اختر صلاحية فترى كل الأشخاص ومفاتيحهم.
//   الاسم المختار مثبّت أعلى اللوحة دائماً. القواعد والحفظ كما هما (data-sp2 / data-scw / data-snc). كلاسات pmx-، الحالة PX (لا تُحفظ).
const PD={req:"الطلبات الواردة من الفروع وتجهيزها، والورقة اليدوية",cus:"عهدة المستودع وعهدة الفروع ومراجعة المصروفات",ce:"حذف حركات عهدة المستودع وإقفال العهدة وترحيل الرصيد، وتُفتح معها «العهدة». تصحيح الافتتاحي وإعادة فتح الإقفال لمالك النظام فقط",fl:"الرحلات والسائقون والمشاوير وتعيين التوصيلات",gift:"مشاهدة الهدايا المعتمدة وتسويتها وتقاريرها، وتسوية «يوني فورم» بعد استلامه",mt:"بلاغات الصيانة: الاعتماد والجدولة والإصلاح",po:"إنشاء أوامر الشراء وتحديث مراحل الحاويات",stk:"المشاهدة والتحليل والإكسل. رفع الملفات للأدمن ومالك النظام",sv:"قيمة مبيعات الفروع بالريال في التقارير",sal:"يضع تنبيهاته العاجلة في تحليل المخزون ويصله إشعار على الموبايل. تحتاج صلاحية تحليل المخزون",dc:"مراجعة يوميات الفروع واعتمادها أو إرجاعها",tg:"يحدّد هدف مبيعات كل فرع شهرياً، ويرى المبيعات بالريال ونسب التحقيق",tv:"يرى تارجت الفروع ومبيعاتها بالريال ونسب التحقيق بلا تعديل",an:"يرسل تعميماً لكل الفروع والموظفين والسائقين، ويحذف تعميماته فقط",
 mk:"حملاته ومهامه المسندة إليه",mf:"تسجيل تحويلات المؤثرين (المالية)",hs:"الاعتماد الأول لطلبات الإجازات والسلف، واعتماد طلبات «يوني فورم»، ومعه التقييم والجزاء تلقائياً",hr:"تدقيق الطلبات وملفات الموظفين وتنفيذ قرارات الجزاء",hv:"إصدار تأشيرات الخروج والعودة",hf:"تصفية المستحقات وصرفها وأقساط السلف",ev:"تقييم الفرع ومديره وموظفيه بعد الزيارة",pn:"إصدار قرارات الجزاء على موظفي الفروع",cs:"تذاكر شكاوى العملاء: يفتحها ويستلمها ويحوّلها للفرع ويغلقها بالحل، ويرى كل الشكاوى وتقاريرها",ga:"اعتماد الهدايا والعينات أو رفضها",rcv:"تأكيد وصول الحاويات إلى المستودع",cw:"يرى الفروع في الدردشة ويراسلها ويظهر لها",chat:"إيقافها يقفل الدردشة كلها عن الموظف",pm:"مدير يعدّل الطلبات والعهدة والسيارات والهدايا للمحاسبين"};
const PX={v:"u",t:"",id:"",k:"req",q:"",off:false,d:false,st:0};
const PMX_CSS=`.pmx{--pt:64px}.pmx *{box-sizing:border-box}
.pmx-h{display:flex;gap:12px 18px;align-items:center;flex-wrap:wrap;margin:0 0 14px}.pmx-h>div:first-child{flex:1;min-width:220px}.pmx-h h3{margin:0;font-size:21px}.pmx-h p{margin:2px 0 0;color:var(--mut);font-size:14.5px;line-height:1.7}
.pmx-sg{display:inline-flex;background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:4px;gap:4px}.pmx-sg button{font:inherit;font-size:15px;font-weight:700;border:0;background:none;color:var(--mut);border-radius:11px;padding:8px 16px;min-height:42px;cursor:pointer}.pmx-sg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.14)}
.pmx-g{display:grid;grid-template-columns:300px minmax(0,1fr);gap:16px;align-items:start}
.pmx-a{position:sticky;top:calc(var(--pt) + 10px);background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:flex;flex-direction:column;max-height:calc(100vh - var(--pt) - 24px)}
.pmx-s{padding:12px;border-bottom:1px solid var(--line);display:grid;gap:8px}.pmx-s input[type=search]{font:inherit;width:100%;background:var(--field);border:1.5px solid transparent;border-radius:12px;padding:9px 12px;min-height:44px;color:var(--ink)}.pmx-s input[type=search]:focus{outline:0;border-color:var(--acc);box-shadow:0 0 0 3px var(--ring)}.pmx-s label{display:flex;gap:8px;align-items:center;font-size:14px;color:var(--mut);cursor:pointer;min-height:28px}.pmx-s label input{width:18px;height:18px;margin:0;accent-color:var(--acc)}
.pmx-l{overflow:auto;padding:6px;overscroll-behavior:contain}.pmx-l h5{margin:12px 10px 4px;font-size:13px;color:var(--mut);font-weight:700}.pmx-l h5:first-child{margin-top:4px}
.pmx-i{font:inherit;color:inherit;width:100%;text-align:start;border:0;background:none;border-radius:13px;padding:8px 10px;display:flex;gap:10px;align-items:center;cursor:pointer;min-height:52px}.pmx-i:hover{background:var(--soft)}.pmx-i:focus-visible,.pmx-sg button:focus-visible,.pmx-bk:focus-visible{outline:3px solid var(--ring);outline-offset:-2px}.pmx-i.on{background:color-mix(in srgb,var(--acc) 15%,transparent)}.pmx-i>div{flex:1;min-width:0}.pmx-i b{display:block;font-size:15px;line-height:1.4;overflow-wrap:anywhere}.pmx-i small{display:block;color:var(--mut);font-size:13px;line-height:1.4}.pmx-i.on b{color:var(--acc)}.pmx-i.dis{opacity:.55}
.pmx-n{flex:none;min-width:30px;text-align:center;background:var(--soft);border-radius:999px;padding:1px 9px;font-size:13.5px;font-weight:700;font-variant-numeric:tabular-nums}.pmx-i.on .pmx-n{background:var(--card)}
.pmx-d{background:var(--card);border:1px solid var(--line);border-radius:18px;min-width:0}
.pmx-dh{position:sticky;top:var(--pt);z-index:5;background:var(--card);border-bottom:1px solid var(--line);border-radius:18px 18px 0 0;padding:14px 18px;display:flex;gap:12px;align-items:center}.pmx-dh>div{flex:1;min-width:0}.pmx-dh b{display:block;font-size:18px;line-height:1.4;overflow-wrap:anywhere}.pmx-dh small{display:block;color:var(--mut);font-size:14px;line-height:1.5}
.pmx-bk{display:none;font:inherit;border:0;background:var(--soft);color:var(--ink);width:44px;height:44px;border-radius:50%;font-size:22px;line-height:1;cursor:pointer;flex:none}
.pmx-b{padding:4px 18px 18px}.pmx-b h4{margin:20px 0 4px;font-size:14px;color:var(--mut);font-weight:700}
.pmx-r{display:flex;gap:14px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line);min-height:58px}.pmx-r:last-child{border-bottom:0}label.pmx-r{cursor:pointer}.pmx-r>div{flex:1;min-width:0}.pmx-r b{display:block;font-size:16px;line-height:1.45;font-weight:700;overflow-wrap:anywhere}.pmx-r small{display:block;color:var(--mut);font-size:14px;line-height:1.55}.pmx-r.dis{opacity:.55}
.pmx-sw{-webkit-appearance:none;appearance:none;flex:none;width:50px!important;height:30px!important;min-height:0!important;padding:0!important;margin:0;border:0!important;border-radius:999px!important;background:color-mix(in srgb,var(--mut) 38%,transparent)!important;position:relative;cursor:pointer;transition:background .18s}.pmx-sw::before{content:"";position:absolute;top:3px;inset-inline-start:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:inset-inline-start .18s}.pmx-sw:checked{background:var(--olive,#6f7d45)!important}.pmx-sw:checked::before{inset-inline-start:23px}.pmx-sw:disabled{cursor:default;opacity:.55}.pmx-sw:focus-visible{outline:3px solid var(--ring);outline-offset:2px}
.pmx-c{flex:none;min-width:86px;display:flex}.pmx-t{flex:none;font-size:13.5px;font-weight:700;border-radius:999px;padding:3px 12px;white-space:nowrap}.pmx-t.au{background:color-mix(in srgb,var(--olive,#6f7d45) 18%,transparent);color:var(--olive,#6f7d45)}.pmx-t.no{background:var(--soft);color:var(--mut)}:where([data-theme=dark]) .pmx-t.au{color:#b9c68a}
.pmx-p{display:inline-block;font-size:13.5px;font-weight:700;border-radius:999px;padding:2px 10px;margin:4px 0 0;margin-inline-end:6px;background:var(--soft);color:var(--mut)}.pmx-p.ad{background:color-mix(in srgb,var(--olive,#6f7d45) 18%,transparent);color:var(--olive,#6f7d45)}.pmx-p.de{background:rgba(196,54,43,.12);color:#c4362b}:where([data-theme=dark]) .pmx-p.ad{color:#b9c68a}:where([data-theme=dark]) .pmx-p.de{color:#ec8070}.pmx-ps{display:block}.pmx-ac{display:flex;gap:6px;flex-wrap:wrap;flex:none;justify-content:flex-end}.pmx-x{color:var(--mut);font-size:14.5px;line-height:1.7;margin:8px 0}.pmx-dh .bt{flex:none}.pmx-sug{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:12px 16px;margin:0 0 14px;font-size:15px;line-height:1.7}.pmx-sug span{flex:1;min-width:220px}
@media (max-width:640px){.pmx-r:has(.pmx-ac){flex-wrap:wrap}.pmx-ac{width:100%;justify-content:flex-start}}
.pmx-e{padding:26px 14px;text-align:center;color:var(--mut)}.pmx-na{color:var(--mut);opacity:.5}
@media (max-width:900px){.pmx-g{grid-template-columns:minmax(0,1fr)}.pmx-a{position:static;max-height:none}.pmx-l{overflow:visible}.pmx-g.d .pmx-a{display:none}.pmx-g:not(.d) .pmx-d{display:none}.pmx-bk{display:grid;place-items:center}.pmx-dh{padding:12px 14px}.pmx-b{padding:2px 14px 14px}.pmx-sg{display:flex;width:100%}.pmx-sg button{flex:1;padding:8px 6px}.pmx-i{min-height:58px}}
@media (prefers-reduced-motion:reduce){.pmx-sw,.pmx-sw::before{transition:none}}`;
const roleLbl=s=>s.co===true&&s.admin===true?"👑 مالك نظام":s.v===true?"👁 متابع":s.admin===true?"🛡 مدير":isMkt(s)?"📣 مدير تسويق":isEng(s)?"🔧 مهندس صيانة":isPur(s)?"🚢 مدير مشتريات":isHr(s)&&!hasT(s)?"🧑‍💼 موارد بشرية":hasT(s)?'💼 <span data-notr>'+E(s.t)+"</span>":"🧾 محاسب";
// ⭐ (v338) تقييم الفروع وقرارات الجزاء: مشرف الفروع (hs) له الاثنتان ما لم تُزل العلامة (false صريحة)
const pOn=(s,k)=>!!s.p&&(s.p[k]===true||((k==="ev"||k==="pn")&&s.p.hs===true&&s.p[k]!==false));
// حالة صلاحية لشخص: {t: au تلقائياً | na لا تنطبق | sw مفتاح, on, can, why, at}
function pmSt(s,k){
 const own=X.owner,me=X.me,co=s.co===true&&s.admin===true,vw=s.v===true,adm=s.admin===true&&!vw,id=E(s.id),sw=(on,can,at,why)=>({t:"sw",on,can,at,why:why||""}),au=w=>({t:"au",on:true,why:w}),na={t:"na",on:false};
 if(k==="chat")return co?au("مالك النظام"):sw(!(s.p&&s.p.nc===true),own||dmKey(s,"chat"),`data-snc="${id}"`);
 if(k==="cw")return vw?au("بحكم دوره"):sw(s.cw===true,own&&!(co&&!X.root),`data-scw="${id}"`);// حساب مالك النظام يعدّله الأدمن فقط
 const at=`data-sp2="${k}" data-id="${id}"`,lk=secDenyKey(k),lw=lk?"قسم خاص: يعدّلها مالك النظام فقط":"";// 🔒 قسم محجوب عني أو «خاص»
 // 👁 (v222) المتابع: يرى كل الأقسام، والقسم الذي يُعلَّم له يعمل فيه فعلاً. يمنحها الأدمن ومالك النظام فقط
 if(vw)return k==="pm"?na:sw(pOn(s,k),own&&!lk,at,lw);
 if(co)return au("مالك النظام");
 if(k==="pm")return adm?sw(!!s.p&&s.p.pm===true,own,at):na;
 if(adm&&(SECK.includes(k)||k==="ce"))return au("المدير يدخل كل الأقسام");// ✏️ (v363) المدير يحذف ويقفل العهدة بحكم دوره
 if(lvOf(s)==="w"&&!adm&&W_OK.indexOf(k)<0&&!pOn(s,k))return sw(false,false,at,"غير متاحة للعامل");// 🧭 (v503)
 return sw(pOn(s,k),!lk&&(own||dmKey(s,k)||(X.pm&&PM_KEYS.includes(k)&&!adm&&!(s.p&&s.p.gm)&&s.id!==me)),at,lw);
}
const PK=PG.reduce((a,gp)=>a.concat(gp[1].map(c=>c[0])),[]);
const pLab=k=>PG.reduce((a,gp)=>a||((gp[1].find(x=>x[0]===k)||[])[1]),"")||k;
// 💼 (v345، محمد: «كل منصب مربوط بصلاحياته») صلاحيات المنصب: cfg/ttl = {L:[{n: المنصب, p:[مفاتيح]}], at, by}، يكتبها الأدمن ومالك النظام.
// المنصب قالب فقط: الصلاحية الفعلية تبقى staff.p (والقواعد كما هي)، وتُطبَّق بضغطة بعد عرض الفرق. لا يشمل التحويلات البنكية (مالك النظام يفتحها بنفسه).
const TK=PK.filter(k=>k!=="chat"&&k!=="pm"),ACC_T="محاسب";
let TT=new Map(),TTR=false,TD=new Map(),RTD="";// RTD (v509) قسم الأدمن في الهرم
const tBase={"محاسب":["req","cus","fl"],"الموارد البشرية":["hr"],"مسؤول التأشيرات":["hv"],"مالية الموظفين":["hf"],"مشرف الفروع":["hs","ev","pn"]};
const tN=x=>tClean(x).replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").toLowerCase();
const T_KW=[[/مشرف.*فروع|فروع.*مشرف/,["hs","ev","pn"]],[/موارد|بشري/,["hr"]],[/تاشير|جوازات|معقب/,["hv"]],[/مالي/,["cus","dc","hf","mf"]],[/مخزن|مستودع|مخازن|تجهيز/,["req"]],[/سيارات|حركه|اسطول|نقل|توصيل|لوجست/,["fl"]],[/صيانه|فني/,["mt"]],[/مشتريات/,["po"]],[/استلام|حاويات/,["rcv"]],[/تسويق|مصمم|تصوير|مصور|محتوي|سوشيال|مؤثر/,["mk"]],[/هدايا/,["gift"]],[/عهد/,["cus"]],[/يوميه|مراجع/,["dc"]],[/تحليل|محلل|مخزون/,["stk"]],[/مبيعات/,["stk","sv"]],[/محاسب/,["cus","dc"]],[/خدمه العملاء|علاقات/,["cw"]]];
const tHold=n=>S.filter(s=>hasT(s)&&tSameN(s.t,n)),tSameN=(a,b)=>tClean(a).toLowerCase()===tClean(b).toLowerCase();
const tSaved=n=>{for(const [k,v] of TT)if(tSameN(k,n))return v;return null};
// المقترح: الأساسي، ثم كلمات الاسم، ثم ما يشترك فيه كل من يشغله الآن
const tSug=n=>{if(tBase[n])return tBase[n];const x=tN(n),o=[];T_KW.forEach(r=>{if(r[0].test(x))r[1].forEach(k=>{if(o.indexOf(k)<0)o.push(k)})});if(o.length)return o;const H=tHold(n);return H.length?TK.filter(k=>H.every(s=>pmSt(s,k).on)):[]};
const tTpl=n=>{const s=tSaved(n);return s||tSug(n)};
const tCur=n=>TD.get(n)||tTpl(n);
const tDirty=n=>{const s=tSaved(n),d=TD.get(n);return !s||!!d&&d.slice().sort().join()!==s.slice().sort().join()};
const tAll=()=>{const o=[ACC_T];[...TT.keys(),...Object.keys(tBase),...TL()].forEach(n=>{if(!o.some(x=>tSameN(x,n)))o.push(n)});return [o[0]].concat(o.slice(1).sort((a,b)=>tHold(b).length-tHold(a).length||a.localeCompare(b,"ar")))};
// الفرق بين صلاحيات الشخص وقالب منصبه: add تُمنح · del تُسحب · lk لا أستطيع تغييرها (قسم خاص)
function tDiff(s,P){const r={add:[],del:[],lk:[]};TK.forEach(k=>{const st=pmSt(s,k),w=P.indexOf(k)>=0;if(st.t!=="sw"||st.on===w)return;if(!st.can){r.lk.push(k);return}(w?r.add:r.del).push(k)});return r}
const tPatch=(A,D)=>{const o={};A.forEach(k=>{if(k==="cw")o.cw=true;else o["p."+k]=true});D.forEach(k=>{if(k==="cw")o.cw=false;else o["p."+k]=false});return o};
const tNames=L=>L.map(pLab).join("، ");
async function tStore(){const L=[...TT].map(x=>({n:x[0],p:x[1].filter(k=>TK.indexOf(k)>=0)})).slice(0,60);await setDoc(doc(X.db,"cfg","ttl"),Object.assign({L,at:Date.now(),by:String(X.me||"").slice(0,120)},RTD?{rt:{d:RTD}}:{}))}
async function tPut(list){const old=new Map(TT);list.forEach(x=>{[...TT.keys()].forEach(k=>{if(k!==x[0]&&tSameN(k,x[0]))TT.delete(k)});TT.set(x[0],x[1].slice())});try{await tStore();list.forEach(x=>TD.delete(x[0]));return true}catch(e){TT=old;X.toast(e&&e.code==="permission-denied"?"لم تُحدَّث القواعد بعد. الصق ملف القواعد الجديد ثم أعد المحاولة":"تعذر الحفظ: "+(e&&e.code||e&&e.message));return false}}
const tPill=(L,c,sg)=>L.map(k=>`<span class="pmx-p ${c}">${sg}${pLab(k)}</span>`).join("");
function ttlSide(){return `<h5>المناصب</h5>${tAll().map(n=>{const H=tHold(n).filter(s=>s.enabled),bad=n!==ACC_T&&H.some(s=>{const d=tDiff(s,tTpl(n));return d.add.length||d.del.length});return `<button type="button" class="pmx-i${n===PX.t?" on":""}" data-pmx="t" data-n="${E(n)}" data-s="${E((n+" "+H.map(s=>s.name||"").join(" ")).toLowerCase())}"${n===PX.t?' aria-current="true"':""}><div><b data-notr>${E(n)}</b><small>${!tSaved(n)?"مقترح، لم يُربط بعد":bad?"يوجد من لا تطابق صلاحياته":"مربوط"}</small></div><span class="pmx-n" data-notr title="عدد من يشغل المنصب">${H.length}</span></button>`}).join("")}`}
function ttlBody(){
 const n=PX.t,P=tCur(n),H=tHold(n).filter(s=>PX.off||s.enabled),sv=tSaved(n),dt=tDirty(n),acc=n===ACC_T;
 const R=acc?[]:H.map(s=>({s,d:tDiff(s,tTpl(n))})),ch=R.filter(x=>x.d.add.length||x.d.del.length);
 return `<div class="pmx-dh"><button type="button" class="pmx-bk" data-pmx="bk" aria-label="رجوع">‹</button><div><b data-notr>${E(n)}</b><small>${sv?dt?"عدّلت القالب ولم تحفظه":"مربوط بصلاحياته":"قالب مقترح: راجعه ثم احفظه"}</small></div>${dt?`<button type="button" class="bt p" data-pmx="tsave">حفظ وربط</button>`:""}</div><div class="pmx-b">
 ${acc?`<p class="pmx-x">صلاحيات من يُضاف «محاسب» من الآن. لا يغيّر المحاسبين الحاليين.</p>`:`<h4>من يشغل المنصب (${H.length})</h4>${dt&&H.length?`<p class="pmx-x">احفظ القالب أولاً، ثم طبّقه على من يشغل المنصب.</p>`:""}${ch.length>1&&!dt?`<p><button type="button" class="bt p" data-pmx="tall">تطبيق على الكل (${ch.length})</button></p>`:""}${R.map(x=>{const c=x.d.add.length||x.d.del.length;return `<div class="pmx-r${x.s.enabled?"":" dis"}"><div><b data-notr>${E(x.s.name||x.s.id)}</b>${c||x.d.lk.length?`<span class="pmx-ps">${tPill(x.d.add,"ad","+ ")}${tPill(x.d.del,"de","− ")}${tPill(x.d.lk,"lk","🔒 ")}</span>`:`<small>صلاحياته مطابقة للمنصب</small>`}</div>${c&&!dt?`<span class="pmx-ac"><button type="button" class="bt s p" data-pmx="tap" data-id="${E(x.s.id)}">تطبيق</button>${x.d.add.length&&x.d.del.length?`<button type="button" class="bt s" data-pmx="tad" data-id="${E(x.s.id)}">منح الناقص فقط</button>`:""}</span>`:""}</div>`}).join("")||`<p class="pmx-x">لا أحد يشغله الآن. يظهر في نموذج إضافة الموظف.</p>`}`}
 ${PG.map(gp=>{const A=gp[1].filter(c=>TK.indexOf(c[0])>=0);return A.length?`<h4>${gp[0]}</h4>${A.map(c=>`<label class="pmx-r"><span class="pmx-c"><input type="checkbox" role="switch" class="pmx-sw" data-ttk="${c[0]}" ${P.indexOf(c[0])>=0?"checked":""} aria-label="${c[1]}"></span><div><b>${c[1]}</b><small>${PD[c[0]]||""}</small></div></label>`).join("")}`:""}).join("")}
 ${!acc&&!tBase[n]&&sv&&!tHold(n).length?`<p><button type="button" class="bt r" data-pmx="tdel">حذف المنصب</button></p>`:""}</div>`}
async function tApply(s,only){const n=tAll().find(x=>tSameN(x,s.t));if(!n)return false;const d=tDiff(s,tTpl(n)),D=only?[]:d.del;if(!d.add.length&&!D.length)return true;await updateDoc(doc(X.db,"staff",s.id),tPatch(d.add,D));return true}
const tMsg=(s,d,only)=>`${s.name||s.id}${d.add.length?"\n+ تُمنح: "+tNames(d.add):""}${!only&&d.del.length?"\n− تُسحب: "+tNames(d.del):""}`;
async function ttlClick(t){
 const a=t.dataset.pmx,n=PX.t,own=X.owner===true;if(!own)return;
 try{
  if(a==="tsave"){const P=tCur(n);if(!P.length&&!confirm("المنصب بلا أي صلاحية: يدخل الدردشة فقط. حفظ؟"))return;if(await tPut([[n,P]]))X.toast("✅ رُبط المنصب بصلاحياته")}
  else if(a==="tsug"){const L=tAll().filter(x=>!tSaved(x)).map(x=>[x,tCur(x)]);if(L.length&&confirm("ربط المناصب بالقوالب المقترحة؟\n\n"+L.map(x=>"• "+x[0]+": "+(tNames(x[1])||"الدردشة فقط")).join("\n")+"\n\nلا تتغيّر صلاحيات أحد حتى تضغط «تطبيق».")&&await tPut(L))X.toast("✅ رُبطت المناصب بصلاحياتها")}
  else if(a==="tnew"){const q=prompt("اسم المنصب الجديد (مثلاً: أمين مخزن):","");if(q===null)return;const v=tClean(q),er=tErr(v);if(er||tAll().some(x=>tSameN(x,v))){X.toast(er||"هذا المنصب موجود في القائمة بالفعل، اختره منها");return}TD.set(v,tSug(v).slice());TT.set(v,tSug(v).slice());if(await tPut([[v,TD.get(v)]])){PX.t=v;PX.d=true;X.toast("أُضيف المنصب. راجع صلاحياته")}}
  else if(a==="tdel"){if(confirm("حذف المنصب «"+n+"» من القائمة؟")){const o=new Map(TT);[...TT.keys()].forEach(k=>{if(tSameN(k,n))TT.delete(k)});TD.delete(n);try{await tStore();PX.t="";PX.d=false;X.toast("حُذف المنصب")}catch(e){TT=o;throw e}}}
  else if(a==="tap"||a==="tad"){const s=S.find(x=>x.id===t.dataset.id),only=a==="tad";if(!s)return;const d=tDiff(s,tTpl(n));if(!confirm("تطبيق صلاحيات «"+n+"»؟\n\n"+tMsg(s,d,only)))return;await tApply(s,only);X.toast("✅ طُبّقت صلاحيات المنصب")}
  else if(a==="tall"){const L=tHold(n).filter(s=>s.enabled).map(s=>({s,d:tDiff(s,tTpl(n))})).filter(x=>x.d.add.length||x.d.del.length);if(!L.length||!confirm("تطبيق صلاحيات «"+n+"» على:\n\n"+L.map(x=>tMsg(x.s,x.d)).join("\n\n")))return;let k=0;for(const x of L){try{await tApply(x.s);k++}catch(e){}}X.toast(k===L.length?"✅ طُبّقت على الكل":"طُبّقت على "+k+" من "+L.length)}
 }catch(e){X.toast("تعذر الحفظ: "+(e&&e.code||e&&e.message))}
 X.redraw()}
const pmCtl=(st,lab)=>st.t==="au"?`<span class="pmx-t au">تلقائياً</span>`:st.t==="na"?`<span class="pmx-t no">لا تنطبق</span>`:`<input type="checkbox" role="switch" class="pmx-sw" ${st.at} ${st.on?"checked":""} ${st.can?"":"disabled"} aria-label="${lab}">`;
const pmRow=(st,title,sub,cls,lab)=>{const t=st.t==="sw"&&st.can?"label":"div";return `<${t} class="pmx-r${cls||""}"><span class="pmx-c">${pmCtl(st,lab)}</span><div><b>${title}</b>${sub||st.why?`<small>${sub||""}${sub&&st.why?" · ":""}${st.why||""}</small>`:""}</div></${t}>`};
const pmCnt=s=>PK.filter(k=>k!=="chat"&&pmSt(s,k).on).length;
export function permView(){
 if(!X)return "";
 if(!g("pmx-css")){const st=document.createElement("style");st.id="pmx-css";st.textContent=PMX_CSS;document.head.appendChild(st)}
 const own=X.owner,me=X.me,ord=s=>s.co&&s.admin?0:s.admin&&!s.v?1:s.v?3:2,ALL=S.slice().sort((a,b)=>ord(a)-ord(b)||String(a.name||"").localeCompare(String(b.name||""),"ar")),L=ALL.filter(s=>PX.off||s.enabled);
 if(!L.some(s=>s.id===PX.id))PX.id=L.length?(L.find(s=>ord(s)===2)||L[0]).id:"";
 if(PK.indexOf(PX.k)<0)PX.k=PK[0];
 const you=s=>s.id===me?' <span class="pill go">أنت</span>':"",dis=s=>s.enabled?"":" dis",nm=s=>`<span data-notr>${E(s.name||s.id)}</span>${you(s)}`;
 const src=s=>E(String((s.name||"")+" "+(s.t||"")+" "+(s.k||"")+" "+s.id).toLowerCase());
 let side="",body="";
 const GR=[[0,"ملّاك النظام"],[1,"المديرون"],[2,"الموظفون"],[3,"المتابعون"]];
 if(PX.v==="t"&&!own)PX.v="u";
 if(PX.v==="t"){const A=tAll();if(A.indexOf(PX.t)<0)PX.t=A.find(n=>n!==ACC_T&&tHold(n).length)||A[0];side=ttlSide()+`<p style="padding:8px 10px;margin:0"><button type="button" class="bt s" data-pmx="tnew">➕ منصب جديد</button></p>`;body=ttlBody()}
 else if(PX.v==="u"){
  side=GR.map(gr=>{const A=L.filter(s=>ord(s)===gr[0]);return A.length?`<h5>${gr[1]}</h5>${A.map(s=>`<button type="button" class="pmx-i${s.id===PX.id?" on":""}${dis(s)}" data-pmx="u" data-id="${E(s.id)}" data-s="${src(s)}"${s.id===PX.id?' aria-current="true"':""}>${avatar(s.id,s.name,36)}<div><b>${nm(s)}</b><small>${roleLbl(s)}${s.enabled?"":" · معطّل"}</small></div><span class="pmx-n" data-notr title="عدد الصلاحيات">${pmCnt(s)}</span></button>`).join("")}`:""}).join("");
  const s=L.find(x=>x.id===PX.id);
  body=s?`<div class="pmx-dh"><button type="button" class="pmx-bk" data-pmx="bk" aria-label="رجوع">‹</button>${avatar(s.id,s.name,44)}<div><b>${nm(s)}</b><small>${roleLbl(s)}${s.enabled?"":" · معطّل"} · الصلاحيات: <span data-notr>${pmCnt(s)}</span></small></div></div><div class="pmx-b">${PG.map(gp=>`<h4>${gp[0]}</h4>${gp[1].map(c=>pmRow(pmSt(s,c[0]),c[1],PD[c[0]]||"","",c[1])).join("")}`).join("")}</div>`:`<div class="pmx-e">لا يوجد موظفون بعد. أضفهم من «👥 الموظفون والحسابات».</div>`;
 }else{
  side=PG.map(gp=>`<h5>${gp[0]}</h5>${gp[1].map(c=>{const n=L.filter(s=>pmSt(s,c[0]).on).length;return `<button type="button" class="pmx-i${c[0]===PX.k?" on":""}" data-pmx="k" data-k="${c[0]}" data-s="${E((c[1]+" "+(PD[c[0]]||"")).toLowerCase())}"${c[0]===PX.k?' aria-current="true"':""}><div><b>${c[1]}</b></div><span class="pmx-n" data-notr title="عدد من معهم الصلاحية">${n}</span></button>`}).join("")}`).join("");
  const R=L.map(s=>({s,st:pmSt(s,PX.k)})),row=x=>pmRow(x.st,nm(x.s),roleLbl(x.s)+(x.s.enabled?"":" · معطّل"),dis(x.s),E(x.s.name||x.s.id)+": "+pLab(PX.k)),sec=(t,A)=>A.length?`<h4>${t} (${A.length})</h4>${A.map(row).join("")}`:"";
  const on=R.filter(x=>x.st.t==="sw"&&x.st.on),no=R.filter(x=>x.st.t==="sw"&&!x.st.on),au=R.filter(x=>x.st.t==="au");
  body=`<div class="pmx-dh"><button type="button" class="pmx-bk" data-pmx="bk" aria-label="رجوع">‹</button><div><b>${pLab(PX.k)}</b><small>${PD[PX.k]||""}</small></div><span class="pmx-n" data-notr>${on.length+au.length}</span></div><div class="pmx-b">${sec("معهم الصلاحية",on)}${sec("ليست معهم",no)}${sec("تلقائياً بحكم الدور",au)}${R.length?"":`<div class="pmx-e">لا يوجد موظفون بعد. أضفهم من «👥 الموظفون والحسابات».</div>`}</div>`;
 }
 requestAnimationFrame(pmFix);
 return `<div class="pmx"><div class="pmx-h"><div><h3>🔐 الصلاحيات</h3><p>${own?"شغّل المفتاح لمنح الصلاحية وأوقفه لسحبها. يُحفظ فوراً ويصل الموظف خلال لحظات.":X.pm?"🔑 يمكنك تعديل الطلبات والعهدة والسيارات والهدايا للمحاسبين. باقي الصلاحيات للأدمن ومالك النظام.":"للمشاهدة. التعديل للأدمن ومالك النظام."}</p></div><div class="pmx-sg" role="tablist"><button type="button" role="tab" data-pmx="vu" aria-selected="${PX.v==="u"}" class="${PX.v==="u"?"on":""}">حسب الموظف</button><button type="button" role="tab" data-pmx="vk" aria-selected="${PX.v==="k"}" class="${PX.v==="k"?"on":""}">حسب الصلاحية</button>${own?`<button type="button" role="tab" data-pmx="vt" aria-selected="${PX.v==="t"}" class="${PX.v==="t"?"on":""}">حسب المنصب</button>`:""}</div></div>${PX.v==="t"&&TTR&&tAll().some(n=>!tSaved(n))?`<div class="pmx-sug"><span>مناصب لم تُربط بعد. اقترحت لها صلاحيات من اسمها: راجعها واحداً واحداً، أو اربطها كلها. لا تتغيّر صلاحيات أحد حتى تضغط «تطبيق».</span><button type="button" class="bt p" data-pmx="tsug">ربط الكل بالمقترح</button></div>`:""}
 <div class="pmx-g${PX.d?" d":""}" id="pmx-g"><aside class="pmx-a"><div class="pmx-s"><input type="search" id="pmx-q" value="${E(PX.q)}" placeholder="${PX.v==="u"?"ابحث باسم الموظف أو منصبه":PX.v==="t"?"ابحث عن منصب":"ابحث عن صلاحية"}" aria-label="بحث" autocomplete="off">${ALL.some(s=>!s.enabled)?`<label><input type="checkbox" data-pmoff ${PX.off?"checked":""}>إظهار الحسابات المعطّلة</label>`:""}</div><div class="pmx-l" id="pmx-l">${side}<div class="pmx-e" id="pmx-no" hidden>لا نتائج</div></div></aside><section class="pmx-d" id="pmx-d">${body}</section></div></div>`;
}
// بعد كل رسم: موضع التمرير في القائمة، والبحث، وارتفاع الشريط العلوي (ليثبت الاسم تحته تماماً)
function pmFix(){const r=document.querySelector(".pmx");if(!r)return;const t=document.querySelector(".tzt");if(t){const p=getComputedStyle(t).position;r.style.setProperty("--pt",(p==="sticky"||p==="fixed"?t.offsetHeight:0)+"px")}const l=g("pmx-l");if(l&&PX.st)l.scrollTop=PX.st;pmSearch()}
function pmSearch(){const l=g("pmx-l");if(!l)return;const q=PX.q.trim().toLowerCase();let n=0;l.querySelectorAll(".pmx-i").forEach(b=>{const h=!!q&&b.dataset.s.indexOf(q)<0;b.hidden=h;b.style.display=h?"none":"";if(!h)n++});
 l.querySelectorAll("h5").forEach(h=>{let e=h.nextElementSibling,v=false;while(e&&e.tagName!=="H5"){if(e.classList.contains("pmx-i")&&!e.hidden)v=true;e=e.nextElementSibling}h.style.display=v?"":"none"});const e=g("pmx-no");if(e)e.hidden=n>0}
function pmClick(t){const a=t.dataset.pmx;
 if(["tsave","tsug","tnew","tdel","tap","tad","tall"].indexOf(a)>=0){ttlClick(t);return}
 if(a==="vu"||a==="vk"||a==="vt"){PX.v=a[1];PX.q="";PX.st=0;PX.d=false;X.redraw();return}
 if(a==="bk"){PX.d=false;X.redraw();return}
 if(a==="u")PX.id=t.dataset.id;else if(a==="t")PX.t=t.dataset.n;else PX.k=t.dataset.k;
 PX.d=true;X.redraw();
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const d=g("pmx-d"),r=document.querySelector(".pmx");if(!d||!r)return;const pt=parseFloat(r.style.getPropertyValue("--pt"))||0,y=d.getBoundingClientRect().top;if(y<pt-2||innerWidth<=900)window.scrollTo(0,Math.max(0,scrollY+y-pt-10))}))}
// 🔒 الأقسام الخاصة v2 (18 نوفمبر 2026): جدول الأشخاص × الأقسام. مالك النظام يضغط العين ليخفي القسم عن شخص بعينه أو يظهره،
// والجرس ليوقف إشعارات القسم عنه أو يشغّلها، و«خاص» في رأس العمود ليحجبه عن كل من ليس له صلاحيته صراحةً. الأدمن يرى الجدول للعرض فقط.
const LKM_CSS=`.lkm-t{border-collapse:separate;border-spacing:0;width:100%;min-width:620px}.lkm-t th,.lkm-t td{text-align:center;padding:9px 6px;border-bottom:1px solid var(--line)}
.lkm-t thead th{font-size:13px;color:var(--ink);font-weight:700;vertical-align:bottom;line-height:1.5}.lkm-t thead th span{display:block}.lkm-t thead th small{display:block;color:var(--acc);font-size:12px}
.lkm-t th.pn,.lkm-t td.pn{text-align:start;position:sticky;inset-inline-start:0;background:var(--card);z-index:1;min-width:130px;max-width:190px}.lkm-t td.pn small{display:block;color:var(--mut);font-size:12px;margin-top:2px}
.lkm-on{font:inherit;font-size:12px;font-weight:700;margin-top:5px;padding:3px 10px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--mut);cursor:pointer}.lkm-on.on{background:var(--acc);border-color:var(--acc);color:#fff}
.lkm-c{display:inline-flex;gap:6px;align-items:center;justify-content:center}
.lkm-b{font:inherit;font-size:16px;line-height:1;width:38px;height:36px;padding:0;border-radius:10px;border:1px solid var(--line);background:transparent;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.lkm-b:disabled{cursor:default}.lkm-b.v{background:color-mix(in srgb,var(--olive,#6f7d45) 14%,transparent);border-color:color-mix(in srgb,var(--olive,#6f7d45) 45%,transparent);color:var(--olive,#6f7d45)}
.lkm-b.h{background:rgba(196,54,43,.12);border-color:rgba(196,54,43,.4);color:#c4362b}.lkm-b.r{background:color-mix(in srgb,var(--acc) 16%,transparent);border-color:var(--acc);color:var(--acc)}.lkm-b.x{color:var(--mut);opacity:.5;border-style:dashed}.lkm-b.n{color:var(--ink)}.lkm-b.m{color:var(--mut);opacity:.6;border-style:dashed}
.lkm-leg{display:flex;gap:6px 18px;flex-wrap:wrap;color:var(--mut);font-size:13px;margin:12px 0 0}.lkm-n{color:var(--mut);font-size:13px;line-height:1.9;margin:10px 0 0}
@media (max-width:760px){.lkm-t{min-width:0}.lkm-t thead{display:none}.lkm-t tr{display:block;border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin-bottom:10px}
 .lkm-t td{display:flex;align-items:center;justify-content:space-between;gap:8px;border:0;border-bottom:1px dashed var(--line);padding:8px 0;text-align:start}.lkm-t td:last-child{border-bottom:0}
 .lkm-t td::before{content:attr(data-l);font-size:14px;color:var(--ink)}.lkm-t td.pn{position:static;max-width:none;border-bottom:1px solid var(--line);padding-bottom:10px}.lkm-t td.pn::before{content:none}
 .lkm-mode{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.lkm-mode span{display:inline-flex;align-items:center;gap:6px;font-size:13px}}
@media (min-width:761px){.lkm-mode{display:none}}`;
const lkPeople=()=>{const rt=String(X.rootEmail||"").toLowerCase(),L=[{id:rt,n:ownerMe().n||OWNER_NAME,r:"👑 الأدمن",root:true,adm:true,vw:false,p:{}}];
 S.filter(s=>s.enabled&&!(s.admin===true&&s.co===true&&s.v!==true)).sort((a,b)=>{const r=s=>s.admin&&!s.v?0:s.v?1:2;return r(a)-r(b)||String(a.name||"").localeCompare(String(b.name||""),"ar")})
  .forEach(s=>L.push({id:String(s.id).toLowerCase(),n:s.name||s.id,r:roleLbl(s),root:false,adm:s.v!==true&&s.admin===true,vw:s.v===true,p:s.p||{}}));return L};// (v222) صلاحيات المتابع المعلَّمة تُحسب كما في القواعد
const secRole=(u,k)=>k==="log"?(u.root||u.vw):(u.root||u.adm||u.vw||(k==="gift"&&u.p.req===true)||SEC_EXP[k].some(x=>u.p[x]===true));
const secExpU=(u,k)=>!u.root&&SEC_EXP[k].some(x=>u.p[x]===true);
const secVis=(o,u,k)=>!o[k].hide.includes(u.id)&&(!o[k].on||o[k].al.includes(u.id)||secExpU(u,k));
// من تصله إشعارات القسم أصلاً (نفس جمهور السيرفر): الحاويات للأدمن والمديرين والمحاسبين ومن يستلم؛ الهدايا لمن يعتمد ويسوّي؛ الصيانة للأدمن والمهندس
const secNtf=(u,k)=>!u.vw&&(k==="po"?(u.root||u.adm||["rcv","po","req","cus","fl","gift"].some(x=>u.p[x]===true)):k==="gift"?["gm","ga","gift"].some(x=>u.p[x]===true):k==="mt"?(u.root||u.p.mt===true):false);
export function lockView(){
 if(!X||!X.owner)return "";
 if(!g("lkm-css")){const st=document.createElement("style");st.id="lkm-css";st.textContent=LKM_CSS;document.head.appendChild(st)}
 const o=lkGet(),P=lkPeople(),co=X.co===true,dis=co?"":"disabled",me=String(X.me||"").toLowerCase();
 const modeBtn=k=>co?`<button type="button" class="lkm-on ${o[k].on?"on":""}" data-lkon="${k}" title="خاص: يُحجب عن كل من ليس له صلاحية القسم صراحةً، حتى من يُضاف لاحقاً">${o[k].on?"🔒 خاص":"عادي"}</button>`:o[k].on?"<small>🔒 خاص</small>":"";
 const cell=(u,a)=>{const k=a[0],l=a[1],role=secRole(u,k),ntf=secNtf(u,k);
  const vis=role&&secVis(o,u,k),mu=o[k].mute.includes(u.id),nm=E(u.n)+" · "+l;
  // 📦 استلام الحاويات بلا تفاصيل (عمود أوامر الشراء فقط): لمن لا يستلم من القسم نفسه. المتابع لا يستلم
  const rOn=k==="po"&&o.po.rcv.includes(u.id),rc=k==="po"&&!u.vw&&!(vis&&(u.root||u.p.rcv===true))&&(co||rOn);
  if(!role&&!ntf&&!rc)return `<td data-l="${l}"><span class="pmx-na" style="color:var(--mut);opacity:.5">—</span></td>`;
  return `<td data-l="${l}"><span class="lkm-c">${role?`<button type="button" class="lkm-b ${vis?"v":"h"}" data-lkc="${E(u.id)}|${k}" ${dis} aria-label="${nm}: ${vis?"يرى":"مخفي عنه"}" title="${vis?"يرى القسم":"مخفي عنه"}">${vis?"👁":"🚫"}</button>`:""}${ntf?`<button type="button" class="lkm-b ${mu?"m":"n"}" data-lkb="${E(u.id)}|${k}" ${dis} aria-label="${nm}: ${mu?"الإشعارات متوقفة":"تصله الإشعارات"}" title="${mu?"الإشعارات متوقفة":"تصله الإشعارات"}">${mu?"🔕":"🔔"}</button>`:""}${rc?`<button type="button" class="lkm-b ${rOn?"r":"x"}" data-lkr="${E(u.id)}|po" ${dis} aria-label="${nm}: ${rOn?"يستلم الحاويات بلا تفاصيل":"لا يستلم الحاويات"}" title="${rOn?"يستلم الحاويات بلا تفاصيل":"لا يستلم الحاويات"}">📦</button>`:""}</span></td>`};
 const rows=P.map(u=>`<tr><td class="pn"><b data-notr>${E(u.n)}</b>${u.id===me?' <span class="pill go">أنت</span>':""}<small>${u.r}</small></td>${SECS.map(a=>cell(u,a)).join("")}</tr>`).join("");
 const mine=SECS.filter(a=>{const u=P.find(p=>p.id===me);return u&&secRole(u,a[0])&&!secVis(o,u,a[0])}).map(a=>a[1]);
 return `<div class="pan"><h3 style="margin:0 0 4px">🔒 الأقسام الخاصة</h3>
 <p class="off" style="margin:0 0 10px;font-size:14px;line-height:1.8">${co?"اضغط العين لتخفي القسم عن الشخص أو تظهره له، والجرس لتوقف إشعاراته عنه أو تشغّلها. يُحفظ فوراً، والتعديل هنا لك وحدك.":"للعرض فقط. الإخفاء والإظهار والإشعارات يحددها مالك النظام."}</p>
 ${co?`<div class="lkm-mode">${SECS.map(a=>`<span>${a[1]} ${modeBtn(a[0])}</span>`).join("")}</div>`:""}
 <div class="tw"><table class="lkm-t"><thead><tr><th class="pn">الشخص</th>${SECS.map(a=>`<th><span>${a[1]}</span>${modeBtn(a[0])}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
 <div class="lkm-leg"><span>👁 يرى القسم</span><span>🚫 مخفي عنه</span><span>🔔 تصله إشعاراته</span><span>🔕 إشعاراته متوقفة</span><span>📦 يستلم الحاويات بلا تفاصيل</span><span>— ليس من صلاحيته</span></div>
 ${co?`<p class="lkm-n">«خاص» يحجب القسم عن كل من ليس له صلاحيته صراحةً (الأدمن والمديرون والمتابع)، حتى من يُضاف لاحقاً، ثم تُظهره لمن تريد من الجدول. والإخفاء بالاسم يغلب أي صلاحية.<br>الإخفاء لا يوقف الإشعارات: أطفئ الجرس لمن لا تريد أن تصله. لا أسعار ولا مرفقات في أي إشعار.<br>📦 في عمود أوامر الشراء يفتح للشخص شاشة «استلام الحاويات» فقط، حتى لو كان القسم مخفياً عنه: يرى المورد والوصف وأرقام الحاويات والأصناف ويؤكد الاستلام، بلا قيمة ولا مرفقات.<br>القسم المحجوب عن شخص لا يدخل نسخته الاحتياطية، فخذ نسختك من زر «📥 نسخة». كل تغيير هنا يُسجَّل في «📜 السجل».</p>`
 :mine.length?`<p class="lkm-n">ما حُجب عنك (${mine.join("، ")}) لا يدخل في النسخة الاحتياطية التي تأخذها. النسخة الكاملة عند مالك النظام.</p>`:""}</div>`;
}
async function lockSave(o){const out={at:Date.now(),by:String(X.me||"").slice(0,120)};SECS.forEach(a=>{const x=o[a[0]];if(x.on||x.al.length||x.hide.length||x.mute.length||x.rcv.length){out[a[0]]={on:x.on,al:x.al.slice(0,80),hide:x.hide.slice(0,80),mute:x.mute.slice(0,80)};if(a[0]==="po"&&x.rcv.length)out.po.rcv=x.rcv.slice(0,80)}});await setDoc(doc(X.db,"cfg","lock"),out)}
async function lockClick(t){
 if(!X.co){X.toast("قفل الأقسام وفتحها لمالك النظام فقط");return}
 const o=lkGet(),P=lkPeople();
 try{
  if(t.dataset.lkon){const k=t.dataset.lkon,nm=(SECS.find(a=>a[0]===k)||[])[1],x=o[k];if(!x)return;
   if(!confirm(x.on?`إلغاء «خاص» عن ${nm}؟\n\nسيراه كل من يسمح له دوره، إلا من أخفيته عنه بالاسم.`:`جعل ${nm} قسماً خاصاً؟\n\nسيُحجب عن كل من ليس له صلاحيته صراحةً (الأدمن والمديرون والمتابع)، حتى من يُضاف لاحقاً. بعدها أظهره لمن تريد من الجدول.\n\nتذكّر: خذ نسختك الاحتياطية بنفسك، فنسخة غيرك لن تشمل هذا القسم.`))return;
   x.on=!x.on;await lockSave(o);X.toast(x.on?"🔒 أصبح القسم خاصاً":"🔓 أُلغي «خاص» عن القسم");return}
  if(t.dataset.lkr){const rid=t.dataset.lkr.split("|")[0],ru=P.find(p=>p.id===rid),rx=o.po;if(!ru)return;const ri=rx.rcv.indexOf(rid);if(ri>=0)rx.rcv.splice(ri,1);else rx.rcv.push(rid);await lockSave(o);
   X.toast(ri>=0?"أُلغي استلام الحاويات عن "+ru.n:"📦 أصبح "+ru.n+" يستلم الحاويات من شاشة الاستلام، بلا قيمة ولا مرفقات");return}
  const parts=String(t.dataset.lkc||t.dataset.lkb||"").split("|"),id=parts[0],k=parts[1],u=P.find(p=>p.id===id),x=o[k],nm=(SECS.find(a=>a[0]===k)||[])[1];if(!u||!x)return;
  if(t.dataset.lkb){const i=x.mute.indexOf(id);if(i>=0)x.mute.splice(i,1);else x.mute.push(id);await lockSave(o);X.toast(i>=0?"🔔 عادت إشعارات «"+nm+"» إلى "+u.n:"🔕 أُوقفت إشعارات «"+nm+"» عن "+u.n);return}
  const vis=secVis(o,u,k);
  if(vis){if(x.on&&x.al.includes(id)&&!secExpU(u,k))x.al=x.al.filter(v=>v!==id);else x.hide.push(id)}
  else{x.hide=x.hide.filter(v=>v!==id);if(x.on&&!secExpU(u,k)&&!x.al.includes(id))x.al.push(id)}
  await lockSave(o);
  X.toast(vis?("أُخفي «"+nm+"» عن "+u.n+(secNtf(u,k)&&!x.mute.includes(id)?". الإشعارات ما زالت تصله: اضغط الجرس لإيقافها":"")):"أصبح "+u.n+" يرى «"+nm+"»");
 }catch(e){X.toast("تعذر الحفظ: "+(e&&e.code||e&&e.message));X.redraw()}
}
// 🧭 (v503، محمد: «محتاج تعديل كامل على الصلاحيات ويكون في هرم وظيفي… ولما موظف جديد يضاف أحدد منصبه وصلاحياته») الهرم الوظيفي
//   staff.d = القسم (اسم ≤30) · staff.lv = m مدير قسم | e موظف | w عامل · staff.mg = بريد المدير المباشر (فارغ = مدير القسم) · staff.t = المنصب.
//   هذه الحقول تنظيم وعرض فقط: ما يدخله الشخص يحدده staff.p كما كان (والقواعد كما هي). الدور لا يُخمَّن من تركيبة الصلاحيات في هذه الصفحة.
//   الأقسام = الثابتة (ORG) + أي اسم قسم مكتوب على موظف (بلا مجموعة جديدة في القاعدة). كلاسات og-، أزرار data-so، خانات data-oe / data-om.
const ORG=[["المستودع والطلبات","📦",["req","fl","rcv","stk","sal"]],["المالية والعهدة","💰",["cus","ce","dc","sv","hf","mf","gift"]],["المشتريات","🚢",["po","rcv"]],["التسويق","📣",["mk","gift","ga","mf"]],["الموارد البشرية","🧑‍💼",["hr","hv","hs","ev","pn","tg","tv"]],["الصيانة","🔧",["mt"]],["خدمة العملاء","📞",["cs","cw"]]];
const LVN={m:"مدير قسم",e:"موظف",w:"عامل"},LVD={m:"يدير فريقه في القسم",e:"يعمل في الأقسام التي تُفتح له",w:"حساب بسيط بصلاحيات محدودة"};
// العامل: هذه الصلاحيات فقط تُفتح له (والدردشة). غيرها يظهر مقفلاً
const W_OK=["req","rcv","fl","mt","cs"],GEN_K=["cw","chat","an"];
const T_TOP=["مالك النظام","الأدمن","متابع"];
const isTop=s=>s.v===true||(s.admin===true&&s.co===true);
const dOf=s=>isTop(s)?"":tClean(s.d);
const lvOf=s=>s.admin===true?"m":s.lv==="m"||s.lv==="w"?s.lv:"e";
const dKeys=d=>{const o=ORG.find(x=>x[0]===d);return o?o[2]:[]},dIc=d=>{const o=ORG.find(x=>x[0]===d);return o?o[1]:"🗂"};
const dList=()=>{const o=ORG.map(x=>x[0]);S.forEach(s=>{const d=dOf(s);if(d&&o.indexOf(d)<0)o.push(d)});if(f.d&&o.indexOf(f.d)<0)o.push(f.d);Object.keys(SV.mg).forEach(k=>{const d=SV.mg[k].d;if(d&&o.indexOf(d)<0)o.push(d)});if(SV.ed&&SV.ed.d&&o.indexOf(SV.ed.d)<0)o.push(SV.ed.d);return o};
const dMem=d=>S.filter(s=>dOf(s)===d);
const byName=(a,b)=>String(a.name||"").localeCompare(String(b.name||""),"ar");
const rtV=()=>RTD&&X&&X.rootEmail?{id:X.rootEmail,name:ownerMe().n||OWNER_NAME,enabled:true,admin:true,d:RTD,lv:"m",p:{},_rt:1}:null;// 🧭 (v509)
const dMgr=d=>(RTD===d&&rtV())||dMem(d).filter(s=>lvOf(s)==="m"&&s.enabled).sort((a,b)=>(a.lv==="m"?0:1)-(b.lv==="m"?0:1)||byName(a,b))[0]||null;
const lc=x=>String(x||"").toLowerCase();
// المدير المباشر: المكتوب له (لو في نفس القسم)، وإلا مدير القسم
const bossOf=s=>{const d=dOf(s);if(!d)return null;const m=lc(s.mg),b=m&&m!==lc(s.id)?dMem(d).find(x=>lc(x.id)===m):null;if(b)return b;if(lvOf(s)==="m")return null;return dMgr(d)};
const teamOf=s=>S.filter(x=>x.id!==s.id&&!isTop(x)&&bossOf(x)===s);
const ttlOf=s=>hasT(s)||(s.admin===true&&s.v!==true&&s.co!==true&&tClean(s.t))?'<span data-notr>'+E(tClean(s.t))+"</span>":roleLbl(s);
// اقتراح القسم والمستوى والمنصب لحساب قائم (لا يغيّر شيئاً حتى يُعتمد)
const D_KW=[[/موارد|بشري|تاشير|جوازات|معقب|مشرف.*فروع/,4],[/تسويق|مصمم|تصوير|مصور|محتوي|سوشيال|مؤثر/,3],[/مشتريات|شحن|حاويات/,2],[/صيانه|فني/,5],[/خدمه العملاء|علاقات/,6],[/مالي|محاسب|عهد|يوميه|مراجع|حسابات/,1],[/مخزن|مستودع|مخازن|تجهيز|سيارات|حركه|اسطول|نقل|توصيل|لوجست|مخزون/,0]];
function orgSug(s){
 const p=s.p||{},adm=s.admin===true,x=tN(String(s.t||"")+" "+String(s.k||""));let d="",lv=adm?"m":"e",t=tClean(s.t);
 if(isMkt(s)){d=ORG[3][0];lv="m";t=t||"مدير التسويق"}
 else if(isEng(s)){d=ORG[5][0];lv="m";t=t||"مهندس الصيانة"}
 else if(isPur(s)){d=ORG[2][0];lv="m";t=t||"مدير المشتريات"}
 else{const kw=D_KW.find(r=>r[0].test(x));
  if(kw)d=ORG[kw[1]][0];
  else if(adm)d="";
  else if(p.hr===true||p.hv===true||p.hs===true)d=ORG[4][0];
  else if(p.gm===true||p.mk===true)d=ORG[3][0];
  else if(p.cs===true)d=ORG[6][0];
  else if(p.mt===true)d=ORG[5][0];
  else if(p.po===true)d=ORG[2][0];
  else if((p.cus===true||p.dc===true||p.hf===true||p.mf===true)&&!p.req&&!p.fl)d=ORG[1][0];
  else if((p.req===true||p.fl===true||p.rcv===true||p.stk===true)&&!p.cus&&!p.dc)d=ORG[0][0];
  if(!t&&!adm)t=p.hr===true?"الموارد البشرية":p.hv===true?"مسؤول التأشيرات":p.hs===true?"مشرف الفروع":""}
 return {d,lv,t};
}
// قالب صلاحيات الإضافة: قالب المنصب المحفوظ، ثم كلمات اسمه، ثم (لمدير القسم) صلاحيات قسمه. العامل: المسموح له فقط
function orgTpl(d,lv,t){
 let L=t&&tSaved(t)?tSaved(t).slice():t?tSug(t).slice():[];
 if(!L.length&&lv==="m")L=dKeys(d).slice();
 if(lv==="w")L=L.filter(k=>W_OK.indexOf(k)>=0);
 return L.filter(k=>!secDenyKey(k)&&(X.owner||OGK(d).indexOf(k)>=0));
}
const mktMgr=()=>f.d===ORG[3][0]&&f.lv==="m"&&!secDeny("gift");
function wizFill(){const sig=f.d+"|"+f.lv+"|"+tClean(f.t);if(f.sig===sig)return;f.sig=sig;f.tp={chat:true};f.tpl=orgTpl(f.d,f.lv,tClean(f.t));f.tpl.forEach(k=>{f.tp[k]=true});if(mktMgr())f.tp.gm=true}
const wizKeys=()=>TK.filter(k=>f.tp[k]&&!secDenyKey(k)&&!(f.lv==="w"&&W_OK.indexOf(k)<0)&&(X.owner||OGK(f.d).indexOf(k)>=0));
const F0=()=>({e:"",n:"",p:"",r:"acc",t:"",tp:{},st:0,d:"",lv:"",sp:"",mg:"",sig:"",tpl:[],more:false});
let SV={v:"tree",id:"",q:"",f:"all",ed:null,mg:{},more:false};
const OG_CSS=`
.og-h{display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap;margin:14px 0 12px}.og-h>div:first-child{flex:1;min-width:220px}.og-h h3{margin:0;font-size:21px}.og-h p{margin:2px 0 0;color:var(--mut);font-size:14.5px;line-height:1.7}
.og-kp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 12px}.og-kp>div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:10px 14px}.og-kp b{display:block;font-size:24px;line-height:1.3}.og-kp span{color:var(--mut);font-size:14px;font-weight:700}
.og-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:10px 12px;margin:0 0 12px}.og-f input{flex:1;min-width:170px;margin:0}
.og-ch{font:inherit;font-size:14px;font-weight:700;border:1px solid var(--line);background:var(--soft);color:var(--mut);border-radius:999px;padding:5px 13px;cursor:pointer;white-space:nowrap}.og-ch.on{background:var(--acc);border-color:var(--acc);color:#fff}
.og-d{background:var(--card);border:1px solid var(--line);border-radius:18px;margin:0 0 12px;overflow:hidden}
.og-dh{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:11px 16px;background:var(--soft);border-bottom:1px solid var(--line)}.og-dh b{font-size:16.5px}.og-dh small{color:var(--mut);font-size:13.5px}.og-dh .og-ch{margin-inline-start:auto}
.og-db{padding:8px 12px 10px}
.og-r{font:inherit;color:inherit;display:flex;gap:10px;align-items:center;width:100%;text-align:start;background:none;border:0;border-radius:12px;padding:7px 8px;cursor:pointer;min-height:52px}.og-r:hover{background:var(--soft)}.og-r.dis{opacity:.55}
.og-n{flex:1;min-width:0}.og-n b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.og-n small{display:block;color:var(--mut);font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.og-lv{flex:none;font-size:13px;font-weight:700;border-radius:999px;padding:2px 11px;white-space:nowrap;background:var(--soft);color:var(--mut)}.og-lv.m{background:color-mix(in srgb,var(--acc) 16%,transparent);color:var(--acc)}.og-lv.w{background:color-mix(in srgb,var(--olive,#6f7d45) 18%,transparent);color:var(--olive,#6f7d45)}
.og-c{flex:none;color:var(--mut);font-size:13.5px;white-space:nowrap;min-width:46px;text-align:end}
.og-k{margin-inline-start:24px;border-inline-start:2px solid var(--line);padding-inline-start:10px}
.og-w{background:var(--soft);border:1px dashed var(--line);border-radius:12px;padding:9px 12px;font-size:14px;color:var(--mut);line-height:1.7;margin:4px 0}
.og-b{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:color-mix(in srgb,var(--acc) 10%,var(--card));border:1px solid var(--acc);border-radius:16px;padding:12px 16px;margin:0 0 12px;font-size:15px;line-height:1.7}.og-b span{flex:1;min-width:220px}
.og-2{display:grid;grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:14px;align-items:start}
.og-p{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 18px}.og-p h4{margin:14px 0 6px;font-size:14.5px;color:var(--mut)}.og-p h4:first-child{margin-top:0}
.og-hd{display:flex;gap:12px;align-items:center;margin:0 0 12px}.og-hd b{font-size:18px}.og-hd small{display:block;color:var(--mut);font-size:14px}
.og-fl{margin:0 0 10px}.og-fl label{display:block;font-size:14px;font-weight:700;margin:0 0 4px}.og-fl input,.og-fl select{display:block;width:100%;margin:0}.og-fl small{display:block;color:var(--mut);font-size:13px;margin-top:3px;line-height:1.6}
.og-ac{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 0}
.og-wz{max-width:700px;margin:0 auto;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px 20px}
.og-st{display:flex;gap:6px;margin:0 0 16px}.og-st span{flex:1;text-align:center;font-size:13.5px;font-weight:700;color:var(--mut);border-bottom:3px solid var(--line);padding-bottom:6px}.og-st .on{color:var(--acc);border-color:var(--acc)}.og-st .dn{color:var(--olive,#6f7d45);border-color:var(--olive,#6f7d45)}
.og-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}
.og-os{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(150px,100%),1fr));gap:8px}
.og-o{font:inherit;color:inherit;text-align:start;border:1.5px solid var(--line);background:var(--soft);border-radius:14px;padding:9px 12px;font-weight:700;font-size:14.5px;cursor:pointer;min-height:46px}.og-o small{display:block;font-weight:400;color:var(--mut);font-size:13px;line-height:1.5}.og-o.on{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,var(--card));color:var(--acc)}
.og-ft{display:flex;gap:8px;align-items:center;margin:16px 0 0}.og-ft .sp{flex:1}
.og-tg{display:inline-block;font-size:12.5px;font-weight:700;border-radius:999px;padding:0 9px;margin-inline-start:6px;background:color-mix(in srgb,var(--acc) 14%,transparent);color:var(--acc)}
.og-sm{display:grid;grid-template-columns:130px minmax(0,1fr);gap:8px 12px;font-size:15px;margin:0}.og-sm dt{color:var(--mut);font-weight:700}.og-sm dd{margin:0;font-weight:700;min-width:0;overflow-wrap:anywhere}
.og-m{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,.8fr) minmax(0,1fr);gap:8px 10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line)}.og-m select,.og-m input{margin:0;width:100%;min-width:0}.og-m small{display:block;color:var(--mut);font-size:13px}.og-m .q{border-color:var(--acc)}
@media (max-width:820px){.og-kp{grid-template-columns:repeat(2,minmax(0,1fr))}.og-2{grid-template-columns:minmax(0,1fr)}.og-g2{grid-template-columns:minmax(0,1fr)}.og-c{display:none}.og-k{margin-inline-start:12px;padding-inline-start:8px}.og-wz{padding:14px 12px}.og-sm{grid-template-columns:100px minmax(0,1fr)}.og-m{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.og-m>div:first-child{grid-column:1/3}}`;
const ogSrc=s=>E(lc((s.name||"")+" "+(s.t||"")+" "+(s.k||"")+" "+s.id+" "+dOf(s)));
const ogDv=id=>{const L=DV[lc(id)]||[],m=L.filter(x=>x.dv==="m").length,pc=L.filter(x=>x.dv==="pc").length,o=L.length-m-pc;
 return L.length?[m?`📱 جوال${m>1?" ×"+m:""}`:"",pc?`💻 حاسوب${pc>1?" ×"+pc:""}`:"",o?`❔ جهاز${o>1?" ×"+o:""}`:""].filter(Boolean).join(" · "):`<span style="color:#c4362b">⚠️ لا يوجد جهاز</span>`};
function ogRow(s){const top=isTop(s),lv=lvOf(s),gen=!top&&s.admin===true;
 return `<button type="button" class="og-r${s.enabled?"":" dis"}" data-so="open" data-id="${E(s.id)}" data-s="${ogSrc(s)}">${avatar(s.id,s.name,34)}<span class="og-n"><b><span data-notr>${E(s.name||s.id)}</span>${s.id===X.me?' <span class="pill go">أنت</span>':""}</b><small>${ttlOf(s)}${gen&&dOf(s)?" · 🛡 مدير":""}</small></span>${s.enabled?"":`<span class="pill off2">معطّل</span>`}${top?"":`<span class="og-lv ${lv}">${LVN[lv]}</span>`}<span class="og-c" data-notr title="عدد الصلاحيات">🔐 ${pmCnt(s)}</span></button>`}
function ogDep(d,L){
 const M=L.filter(s=>dOf(s)===d).sort(byName),rv=RTD===d&&(SV.f==="all"||SV.f==="m")?rtV():null;if(!M.length&&!rv)return "";
 const mg=M.filter(s=>lvOf(s)==="m"),rest=M.filter(s=>lvOf(s)!=="m"),inR=id=>rest.find(x=>lc(x.id)===lc(id));
 const bs=s=>{const b=s.mg?inR(s.mg):null;return b&&b!==s?b:null},isSub=s=>{const b=bs(s);return !!b&&!bs(b)};
 const l1=rest.filter(s=>!isSub(s));
 return `<div class="og-d" data-og><div class="og-dh"><span style="font-size:20px">${dIc(d)}</span><b${ORG.some(x=>x[0]===d)?"":" data-notr"}>${E(d)}</b><small data-notr>${M.length+(rv?1:0)}</small>${X.owner||d===X.dm?`<button type="button" class="og-ch" data-so="addd" data-d="${E(d)}">＋ إضافة لهذا القسم</button>`:""}</div><div class="og-db">
 ${rv?`<div class="og-r" style="cursor:default">${avatar(rv.id,rv.name,34)}<span class="og-n"><b><span data-notr>${E(rv.name)}</span>${X.root?' <span class="pill go">أنت</span>':""}</b><small>👑 الأدمن</small></span><span class="og-lv m">${LVN.m}</span></div>`:""}${mg.length?mg.map(ogRow).join(""):rv?"":`<div class="og-w">⚠️ هذا القسم بلا مدير بعد.</div>`}
 ${l1.length?`<div class="og-k">${l1.map(s=>{const K=rest.filter(x=>isSub(x)&&bs(x)===s);return ogRow(s)+(K.length?`<div class="og-k">${K.map(ogRow).join("")}</div>`:"")}).join("")}</div>`:""}</div></div>`}
function ogTree(){
 const own=X.owner,N=S.filter(s=>!isTop(s)),flt=s=>SV.f==="off"?!s.enabled:s.enabled&&(SV.f==="all"||(!isTop(s)&&lvOf(s)===SV.f));
 const L=S.filter(flt),top=L.filter(s=>isTop(s)||(s.admin===true&&!dOf(s))).sort((a,b)=>{const r=s=>s.co&&s.admin&&!s.v?0:s.v?2:1;return r(a)-r(b)||byName(a,b)});
 const un=L.filter(s=>!isTop(s)&&s.admin!==true&&!dOf(s)).sort(byName),unAll=S.filter(s=>!isTop(s)&&!dOf(s)&&s.enabled);
 const cnt=k=>N.filter(s=>s.enabled&&dOf(s)&&lvOf(s)===k).length,nd=dList().filter(d=>dMem(d).length).length;
 const chip=(k,t)=>`<button type="button" class="og-ch${SV.f===k?" on":""}" data-so="flt" data-k="${k}">${t}</button>`;
 const deps=dList().map(d=>ogDep(d,L)).join("");
 return `<div class="og-h"><div>${!own&&dmOn()?`<h3>👥 فريقي</h3><p>أضف موظفاً لقسمك، وعدّل صلاحيات فريقك في صلاحيات القسم. اضغط على أي اسم لترى ملفه.</p>`:`<h3>🧭 الهرم الوظيفي</h3><p>كل شخص له قسم ومستوى ومدير مباشر. اضغط على أي اسم لترى ملفه وصلاحياته.</p>`}</div>${canAdd()?`<button type="button" class="bt p" data-so="add">＋ إضافة موظف</button>`:""}</div>
 <div class="og-kp"><div><b data-notr>${nd}</b><span>أقسام</span></div><div><b data-notr>${cnt("m")}</b><span>مديرو أقسام</span></div><div><b data-notr>${cnt("e")}</b><span>موظفون</span></div><div><b data-notr>${cnt("w")}</b><span>عمال</span></div></div>
 ${own&&unAll.length?`<div class="og-b"><span>🗂 <b data-notr>${unAll.length}</b> <span>حساباً لم يُحدَّد قسمه بعد. رتّبهم مرة واحدة، ولن تتغيّر صلاحيات أحد.</span></span><button type="button" class="bt p" data-so="mig">ترتيب الموظفين الحاليين</button></div>`:""}
 <div class="og-f"><input type="search" id="og-q" value="${E(SV.q)}" placeholder="ابحث بالاسم أو المنصب أو القسم" aria-label="بحث" autocomplete="off">${chip("all","الكل")}${chip("m","مديرو الأقسام")}${chip("e","الموظفون")}${chip("w","العمال")}${S.some(s=>!s.enabled)?chip("off","المعطّلون"):""}</div>
 ${top.length?`<div class="og-d" data-og><div class="og-dh"><span style="font-size:20px">👑</span><b>الإدارة العليا</b><small data-notr>${top.length}</small></div><div class="og-db">${top.map(ogRow).join("")}</div></div>`:""}
 ${deps}
 ${un.length?`<div class="og-d" data-og><div class="og-dh"><span style="font-size:20px">🗂</span><b>بلا قسم بعد</b><small data-notr>${un.length}</small></div><div class="og-db">${un.map(ogRow).join("")}</div></div>`:""}
 ${top.length||deps||un.length?"":`<div class="og-w" style="text-align:center;padding:22px">لا يوجد أحد هنا.</div>`}
 <div class="og-w" id="og-no" hidden style="text-align:center;padding:22px">لا نتيجة لهذا البحث.</div>`}
function ogSearch(){const q=lc(SV.q).trim();let n=0;document.querySelectorAll(".og-r[data-s]").forEach(b=>{const h=!!q&&b.dataset.s.indexOf(q)<0;b.style.display=h?"none":"";if(!h)n++});
 document.querySelectorAll("[data-og]").forEach(d=>{let v=false;d.querySelectorAll(".og-r[data-s]").forEach(b=>{if(b.style.display!=="none")v=true});d.style.display=v?"":"none"});const e=g("og-no");if(e)e.hidden=!q||n>0}
const dOpts=(cur,emp)=>(emp?`<option value="">${emp}</option>`:"")+dList().map(d=>`<option${ORG.some(x=>x[0]===d)?"":" data-notr"} value="${E(d)}" ${d===cur?"selected":""}>${E(d)}</option>`).join("")+`<option value="+">＋ قسم جديد…</option>`;
const lvOpts=(cur,noM)=>(noM?["e","w"]:["m","e","w"]).map(k=>`<option value="${k}" ${k===cur?"selected":""}>${LVN[k]}</option>`).join("");
const mgOpts=(d,cur,self)=>`<option value="">تلقائياً: مدير القسم</option>`+dMem(d).filter(s=>s.enabled&&lc(s.id)!==lc(self)&&lvOf(s)!=="w").sort(byName).map(s=>`<option data-notr value="${E(s.id)}" ${lc(s.id)===lc(cur)?"selected":""}>${E(s.name||s.id)}${s.t?" · "+E(tClean(s.t)):""}</option>`).join("");
const tList=d=>{const o=[];dMem(d).forEach(s=>{const v=tClean(s.t);if(v&&o.indexOf(v)<0)o.push(v)});tAll().forEach(v=>{if(o.indexOf(v)<0)o.push(v)});return `<datalist id="og-tl">${o.map(v=>`<option value="${E(v)}">`).join("")}</datalist>`};
// صفوف الصلاحيات في ملف الموظف: قسمه أولاً، ثم العامة، ثم باقي الأقسام (مطوية)
function ogPerms(s){
 const top=isTop(s)||(s.admin===true&&!dOf(s)),d=dOf(s),tp=hasT(s)?tTpl(s.t):[],row=k=>pmRow(pmSt(s,k),pLab(k)+(tp.indexOf(k)>=0?`<span class="og-tg">من المنصب</span>`:""),PD[k]||"","",pLab(k));
 if(top)return PG.map(gp=>`<h4>${gp[0]}</h4>${gp[1].map(c=>row(c[0])).join("")}`).join("");
 const A=dKeys(d).filter(k=>PK.indexOf(k)>=0),B=GEN_K,C=PK.filter(k=>A.indexOf(k)<0&&B.indexOf(k)<0),on=C.filter(k=>pmSt(s,k).on);
 return `${A.length?`<h4>${dIc(d)} <span>صلاحيات قسمه</span></h4>${A.map(row).join("")}`:""}<h4>الدردشة والتعميمات</h4>${B.map(row).join("")}
 <h4>صلاحيات من أقسام أخرى <span data-notr>(${on.length})</span></h4>${(SV.more&&X.owner?C:on).map(row).join("")}${X.owner?`<p style="margin:8px 0 0"><button type="button" class="og-ch" data-so="more">${SV.more?"إخفاء غير الممنوحة":"عرض كل الصلاحيات"}</button></p>`:""}`}
function ogEmp(){
 const s=S.find(x=>x.id===SV.id);if(!s){if(SV.wait===SV.id)return `<div class="og-w" style="text-align:center;padding:22px">⏳</div>`;SV.v="tree";return ogTree()}SV.wait="";// 🧭 (v508) الموظف المضاف لتوّه: ننتظر وصول مستنده
 const own=X.owner,top=isTop(s),acc=own&&!(s.co&&!X.root),can=canEd(s),ed=SV.ed||{d:dOf(s),lv:lvOf(s),t:tClean(s.t),mg:s.mg||""},adm=s.admin===true,pw=PW(),T=teamOf(s),b=bossOf(s);
 const diff=hasT(s)&&tSaved(s.t)?tDiff(s,tTpl(s.t)):null;
 return `<div class="og-h"><div><h3>${!own&&dmOn()?"👥 فريقي":"🧭 الهرم الوظيفي"}</h3></div><button type="button" class="bt s" data-so="back">${!own&&dmOn()?"→ رجوع لفريقي":"→ رجوع للهرم"}</button></div>
 <div class="og-2"><div class="og-p"><div class="og-hd">${avatar(s.id,s.name,48)}<div style="min-width:0"><b data-notr>${E(s.name||s.id)}</b><small>${ttlOf(s)}${s.enabled?"":" · معطّل"}</small><small dir="ltr" data-notr style="overflow-wrap:anywhere">${E(s.id)}</small></div></div>
 ${top?`<div class="og-w">${s.v===true?"متابع: يرى كل شيء، ويعمل فقط في ما يُفتح له من الصلاحيات.":"مالك النظام: له كل الصلاحيات."}</div>`:can?`
 ${acc?`<div class="og-fl"><label for="og-ed-d">القسم</label><select id="og-ed-d" data-oe="d">${dOpts(ed.d,adm?"الإدارة العليا (بلا قسم)":"اختر القسم")}</select></div>`:`<div class="og-fl"><label>القسم</label><b>${dIc(ed.d)} <span${ORG.some(x=>x[0]===ed.d)?"":" data-notr"}>${E(ed.d)}</span></b></div>`}
 <div class="og-fl"><label for="og-ed-l">المستوى</label><select id="og-ed-l" data-oe="lv" ${adm?"disabled":""}>${lvOpts(ed.lv,!acc)}</select>${adm?`<small>مدير: يدخل الأقسام الأساسية بحكم دوره.</small>`:""}</div>
 <div class="og-fl"><label for="og-ed-t">المنصب</label><input id="og-ed-t" data-oe="t" list="og-tl" value="${E(ed.t)}" maxlength="30" placeholder="مثلاً: أمين مخزن" autocomplete="off">${tList(ed.d)}</div>
 ${ed.d&&ed.lv!=="m"?`<div class="og-fl"><label for="og-ed-m">المدير المباشر</label><select id="og-ed-m" data-oe="mg">${mgOpts(ed.d,ed.mg,s.id)}</select></div>`:""}
 ${acc?`<div class="og-fl"><label>الكنية (تظهر بجوار اسمه في الدردشة)</label><input data-sk="${E(s.id)}" value="${E(s.k||"")}" maxlength="40" placeholder="مثلاً: مسؤول الطلبات"></div>`:""}
 <div class="og-ac"><button type="button" class="bt p" data-so="save">حفظ القسم والمنصب</button></div>`:`<dl class="og-sm"><dt>القسم</dt><dd${ORG.some(x=>x[0]===dOf(s))?"":" data-notr"}>${E(dOf(s))||"—"}</dd><dt>المستوى</dt><dd>${LVN[lvOf(s)]}</dd><dt>المدير المباشر</dt><dd data-notr>${b?E(b.name||b.id):"—"}</dd></dl>`}
 ${!top&&can&&b?`<p class="off" style="margin:10px 0 0;font-size:14px"><span>مديره المباشر الآن:</span> <b data-notr>${E(b.name||b.id)}</b></p>`:""}
 ${T.length?`<h4>فريقه <span data-notr>(${T.length})</span></h4>${T.sort(byName).map(ogRow).join("")}`:""}
 ${acc?`<h4>الحساب</h4><p class="off" style="margin:0 0 6px;font-size:14px">🔔 ${ogDv(s.id)}</p>
 <p style="margin:0 0 6px;font-size:14px">${pw[s.id]?`<span>كلمة المرور:</span> <span class="pin" data-spc="${E(s.id)}">••••••••</span> <button class="bt s" data-sf="show" data-id="${E(s.id)}" type="button">إظهار</button>`:`<span class="off">كلمة المرور لا تُحفظ: تظهر مرة واحدة بعد الإنشاء أو التغيير.</span>`}</p>
 <div class="og-ac"><button class="bt s" data-sf="pw" data-id="${E(s.id)}" type="button">كلمة مرور جديدة</button><button class="bt s" data-sf="cp" data-id="${E(s.id)}" type="button">نسخ رسالة</button><button class="bt s" data-sf="ntest" data-id="${E(s.id)}" type="button" ${testing?"disabled":""}>${testing===s.id?"⏳":"🔔 جرّب"}</button><button class="bt s" data-sf="tg" data-id="${E(s.id)}" type="button">${s.enabled?"تعطيل":"تفعيل"}</button>
 ${s.co?"":isWhF(s.id)?"":`<button class="bt s" data-sf="cdep" data-id="${E(s.id)}" type="button" title="قسمه في الدردشة">🗂 ${CDN[deptOf(s)||"m"]}${s.cd?"":" (تلقائي)"}</button>`}
 ${top?(s.co&&X.root?`<button class="bt s r" data-sf="unco" data-id="${E(s.id)}" type="button">إزالة صلاحية المالك</button>`:""):adm?`${X.root?`<button class="bt s g" data-sf="tocoo" data-id="${E(s.id)}" type="button">👑 ترقية لمالك نظام</button>`:""}<button class="bt s" data-sf="toacc" data-id="${E(s.id)}" type="button">إلغاء صفة المدير</button>`:`<button class="bt s g" data-sf="toadm" data-id="${E(s.id)}" type="button">ترقية لمدير</button>`}
 <button class="bt s r" data-sf="del" data-id="${E(s.id)}" type="button">حذف</button></div>`:can?`<h4>الحساب</h4><div class="og-ac"><button class="bt s" data-sf="tg" data-id="${E(s.id)}" type="button">${s.enabled?"تعطيل":"تفعيل"}</button></div><p class="off" style="margin:8px 0 0;font-size:14px">كلمة المرور والحذف من مالك النظام.</p>`:""}</div>
 <div class="og-p"><div class="og-hd" style="margin-bottom:4px"><div style="flex:1"><b>🔐 الصلاحيات <span data-notr>(${pmCnt(s)})</span></b><small>${own?"شغّل المفتاح لمنح الصلاحية وأوقفه لسحبها. يُحفظ فوراً.":can?"تعدّل صلاحيات قسمك فقط. يُحفظ فوراً.":"للعرض. التعديل للأدمن ومالك النظام."}</small></div>${acc&&diff&&(diff.add.length||diff.del.length)?`<button type="button" class="og-ch" data-so="tpl">تطبيق قالب المنصب</button>`:""}</div>${ogPerms(s)}</div></div>`}
const wizSteps=i=>`<div class="og-st">${["1 · البيانات","2 · القسم والمنصب","3 · الصلاحيات","4 · المراجعة"].map((x,j)=>`<span class="${j<i?"dn":j===i?"on":""}">${x}</span>`).join("")}</div>`;
function wizRow(k,lab,sub){const lkW=f.lv==="w"&&W_OK.indexOf(k)<0&&k!=="chat",inT=f.tpl.indexOf(k)>=0;
 return `<label class="pmx-r"><span class="pmx-c"><input type="checkbox" role="switch" class="pmx-sw" data-stp="${k}" ${f.tp[k]&&!lkW?"checked":""} ${lkW?"disabled":""} aria-label="${lab}"></span><div><b>${lab}${inT?`<span class="og-tg">من المنصب</span>`:""}</b><small>${sub||""}${lkW?(sub?" · ":"")+"غير متاحة للعامل":""}</small></div></label>`}
function ogWiz(){
 const i=f.st,sp=f.sp,noOrg=sp==="view"||sp==="co";let b="";
 if(i===0)b=`<div class="og-fl"><label for="sfn">الاسم</label><input id="sfn" value="${E(f.n)}" maxlength="40" placeholder="الاسم" autocomplete="off"></div>
 <div class="og-g2"><div class="og-fl"><label for="sfe">البريد الإلكتروني</label><input id="sfe" type="email" dir="ltr" value="${E(f.e)}" placeholder="name@example.com" autocomplete="off"></div>
 <div class="og-fl"><label for="sfp">كلمة المرور (اختياري)</label><input id="sfp" dir="ltr" value="${E(f.p)}" autocomplete="off"><small>اتركها فارغة لتُنشأ تلقائياً. تظهر لك مرة واحدة بعد الإضافة لتسلّمها له.</small></div></div>`;
 else if(i===1)b=`${X.owner?`<div class="og-fl"><label for="og-sp">نوع الحساب</label><select id="og-sp"><option value="" ${sp?"":"selected"}>موظف في قسم (مدير قسم، موظف، عامل)</option><option value="adm" ${sp==="adm"?"selected":""}>🛡 مدير: يدخل الأقسام الأساسية كلها</option><option value="view" ${sp==="view"?"selected":""}>👁 متابع (صاحب الشركة): يرى ولا يعدّل</option>${X.root?`<option value="co" ${sp==="co"?"selected":""}>👑 مالك النظام (كل الصلاحيات)</option>`:""}</select></div>`:""}
 ${noOrg?"":`<div class="og-fl"><label>القسم${sp==="adm"?" (اختياري)":""}</label><div class="og-os">${(X.owner?dList():[X.dm]).map(d=>`<button type="button" class="og-o${f.d===d?" on":""}" data-so="wd" data-d="${E(d)}">${dIc(d)} <span${ORG.some(x=>x[0]===d)?"":" data-notr"}>${E(d)}</span></button>`).join("")}${X.owner?`<button type="button" class="og-o" data-so="wdn">＋ قسم جديد…</button>`:""}</div></div>
 ${sp==="adm"?"":`<div class="og-fl"><label>المستوى</label><div class="og-os">${(X.owner?["m","e","w"]:["e","w"]).map(k=>`<button type="button" class="og-o${f.lv===k?" on":""}" data-so="wl" data-l="${k}">${LVN[k]}<small>${LVD[k]}</small></button>`).join("")}</div></div>`}
 <div class="og-g2"><div class="og-fl"><label for="sft">المنصب${sp==="adm"?" (اختياري)":""}</label><input id="sft" list="og-tl" value="${E(f.t)}" maxlength="30" placeholder="مثلاً: أمين مخزن" autocomplete="off">${tList(f.d)}<small>اختر منصباً موجوداً أو اكتب منصباً جديداً.</small></div>
 ${sp==="adm"||f.lv==="m"||!f.d?"":`<div class="og-fl"><label for="og-mg">المدير المباشر</label><select id="og-mg">${mgOpts(f.d,f.mg,"")}</select></div>`}</div>`}`;
 else if(i===2){const A=dKeys(f.d).filter(k=>TK.indexOf(k)>=0&&!secDenyKey(k)&&(X.owner||k!=="cw")),C=(X.owner?TK:[]).filter(k=>A.indexOf(k)<0&&GEN_K.indexOf(k)<0&&!secDenyKey(k)),on=C.filter(k=>f.tp[k]);
  b=`<div class="og-w" style="margin:0 0 10px">${f.tpl.length?"صلاحيات هذا المنصب مُعلَّمة تلقائياً. غيّر ما تريد قبل الحفظ.":"لا قالب لهذا المنصب بعد: اختر صلاحياته، وسيُحفظ المنصب مربوطاً بها."}</div>
  ${A.length||mktMgr()?`<h4 style="margin:10px 0 4px;color:var(--mut);font-size:14.5px">${dIc(f.d)} <span>صلاحيات قسمه</span></h4>${mktMgr()?wizRow("gm","إدارة التسويق","يدير الحملات ويعتمد هدايا الفروع والمستودع"):""}${A.map(k=>wizRow(k,pLab(k),PD[k])).join("")}`:""}
  <h4 style="margin:10px 0 4px;color:var(--mut);font-size:14.5px">الدردشة والتعميمات</h4>${X.owner?wizRow("cw",pLab("cw"),PD.cw):""}${wizRow("chat",pLab("chat"),PD.chat)}${X.owner?wizRow("an",pLab("an"),PD.an):""}
  ${X.owner?`<h4 style="margin:10px 0 4px;color:var(--mut);font-size:14.5px">صلاحيات من أقسام أخرى <span data-notr>(${on.length})</span></h4>${(f.more?C:on).map(k=>wizRow(k,pLab(k),PD[k])).join("")}<p style="margin:8px 0 0"><button type="button" class="og-ch" data-so="wmore">${f.more?"إخفاء غير المختارة":"عرض كل الصلاحيات"}</button></p>`:`<p class="off" style="margin:10px 0 0;font-size:14px">صلاحيات الأقسام الأخرى يمنحها مالك النظام.</p>`}`}
 else{const K=wizKeys(),bm=f.mg?S.find(x=>lc(x.id)===lc(f.mg)):f.lv==="m"?null:dMgr(f.d);
  b=`<dl class="og-sm"><dt>الاسم</dt><dd data-notr>${E(f.n.trim())}</dd><dt>البريد الإلكتروني</dt><dd data-notr dir="ltr" style="text-align:start">${E(lc(f.e).trim())}</dd>
  ${sp==="co"?`<dt>نوع الحساب</dt><dd>👑 مالك النظام (كل الصلاحيات)</dd>`:sp==="view"?`<dt>نوع الحساب</dt><dd>👁 متابع (صاحب الشركة): يرى ولا يعدّل</dd>`:`${sp==="adm"?`<dt>نوع الحساب</dt><dd>🛡 مدير: يدخل الأقسام الأساسية كلها</dd>`:""}
  <dt>القسم</dt><dd>${f.d?dIc(f.d)+" <span"+(ORG.some(x=>x[0]===f.d)?"":" data-notr")+">"+E(f.d)+"</span>":"—"}</dd>${sp==="adm"?"":`<dt>المستوى</dt><dd><span class="og-lv ${f.lv}">${LVN[f.lv]}</span></dd>`}
  <dt>المنصب</dt><dd data-notr>${E(tClean(f.t))||"—"}</dd>${sp==="adm"?"":`<dt>المدير المباشر</dt><dd data-notr>${bm?E(bm.name||bm.id):"—"}</dd>
  <dt>الصلاحيات <span data-notr>(${K.length+(f.tp.gm&&mktMgr()?1:0)})</span></dt><dd>${(f.tp.gm&&mktMgr()?`<span class="pmx-p ad">إدارة التسويق</span>`:"")+K.map(k=>`<span class="pmx-p ad">${pLab(k)}</span>`).join("")||`<span class="off">بلا صلاحيات أقسام</span>`}</dd>
  <dt>الدردشة</dt><dd>${f.tp.chat?"مفتوحة":"مقفلة"}</dd>`}`}</dl>`}
 return `<div class="og-h"><div><h3>＋ إضافة موظف جديد</h3></div><button type="button" class="bt s" data-so="back">إلغاء</button></div>
 <div class="og-wz" id="og-wz">${wizSteps(i)}${b}<div class="og-ft">${i?`<button type="button" class="bt s" data-so="wprev">→ السابق</button>`:""}<span class="sp"></span>${i<3?`<button type="button" class="bt p" data-so="wnext">التالي ←</button>`:`<button type="button" class="bt p" data-sf="add" ${busy?"disabled":""}>${busy?"⏳":"✓ إضافة الموظف"}</button>`}</div></div>`}
function wizNext(){
 const sp=f.sp;
 if(f.st===0){const e=lc(f.e).trim();if(!f.n.trim()){X.toast("اكتب اسم الموظف");return}if(!EMAIL.test(e)||e.length>120||e.endsWith("@tasooma.app")){X.toast("اكتب بريداً إلكترونياً صحيحاً");return}if(S.some(s=>s.id===e)){X.toast("هذا الموظف مضاف بالفعل");return}if(f.p.trim()&&f.p.trim().length<6){X.toast("كلمة المرور ضعيفة (6 أحرف على الأقل)");return}f.st=1}
 else if(f.st===1){
  if(sp==="co"&&!X.root){X.toast("تعيين مالك النظام للأدمن فقط");return}
  if(sp==="view"||sp==="co"){f.st=3;return}
  const t=tClean(f.t);
  if(sp==="adm"){if(t&&T_TOP.indexOf(t)>=0){X.toast("اكتب منصباً آخر");return}f.st=3;return}
  if(!f.d){X.toast("اختر القسم");return}if(!f.lv){X.toast("اختر المستوى");return}
  if(!t){X.toast("اكتب اسم المنصب");const el=g("sft");if(el)el.focus();return}if(T_TOP.indexOf(t)>=0||t==="مدير"){X.toast("اكتب منصباً آخر");return}
  f.t=tAll().find(x=>tSameN(x,t))||t;wizFill();f.st=2}
 else if(f.st===2)f.st=3}
function wizPrev(){const sp=f.sp;f.st=f.st===3&&(sp==="view"||sp==="co"||sp==="adm")?1:Math.max(0,f.st-1)}
function ogMig(){
 const L=S.filter(s=>!isTop(s)&&!dOf(s)&&s.enabled).sort(byName);
 L.forEach(s=>{if(!SV.mg[s.id])SV.mg[s.id]=orgSug(s)});
 const ok=L.filter(s=>SV.mg[s.id].d).length;
 return `<div class="og-h"><div><h3>🗂 ترتيب الموظفين الحاليين</h3><p>اقترحنا لكل شخص قسمه ومستواه من وضعه الحالي. راجع وعدّل ثم اعتمد. لن تتغيّر صلاحيات أي شخص.</p></div><button type="button" class="bt s" data-so="back">→ رجوع للهرم</button></div>
 <div class="og-kp"><div><b data-notr>${L.length}</b><span>بلا قسم بعد</span></div><div><b data-notr>${ok}</b><span>لها قسم مقترح</span></div><div><b data-notr>${L.length-ok}</b><span>تحتاج اختيارك</span></div><div><b data-notr>0</b><span>صلاحيات ستتغيّر</span></div></div>
 <div class="og-p">${L.length?L.map(s=>{const m=SV.mg[s.id],adm=s.admin===true;return `<div class="og-m"><div style="display:flex;gap:8px;align-items:center;min-width:0">${avatar(s.id,s.name,30)}<div style="min-width:0"><b data-notr>${E(s.name||s.id)}</b><small><span>الآن:</span> ${roleLbl(s)}</small></div></div>
 <select data-om="d" data-id="${E(s.id)}" class="${m.d?"":"q"}" aria-label="القسم">${dOpts(m.d,adm?"الإدارة العليا (بلا قسم)":"اختر القسم")}</select>
 <select data-om="lv" data-id="${E(s.id)}" ${adm?"disabled":""} aria-label="المستوى">${lvOpts(m.lv)}</select>
 <input data-om="t" data-id="${E(s.id)}" value="${E(m.t)}" maxlength="30" placeholder="المنصب" aria-label="المنصب" autocomplete="off"></div>`}).join(""):`<div class="og-w" style="text-align:center;padding:22px">كل الحسابات لها قسم.</div>`}
 ${L.length?`<div class="og-ft"><span class="off" style="font-size:14px">من يبقى بلا قسم لا يتغيّر فيه شيء.</span><span class="sp"></span><button type="button" class="bt p" data-so="migok" ${busy?"disabled":""}>✓ اعتماد الترتيب</button></div>`:""}</div>`}
function orgView(){
 if(!g("og-css")){const st=document.createElement("style");st.id="og-css";st.textContent=OG_CSS;document.head.appendChild(st)}
 if(!g("pmx-css")){const st=document.createElement("style");st.id="pmx-css";st.textContent=PMX_CSS;document.head.appendChild(st)}
 if((!X.owner&&SV.v==="mig")||(!canAdd()&&SV.v==="add"))SV.v="tree";
 requestAnimationFrame(ogSearch);
 return SV.v==="emp"?ogEmp():SV.v==="add"?ogWiz():SV.v==="mig"?ogMig():ogTree()}
const newDept=()=>{const q=prompt("اسم القسم الجديد:","");if(q===null)return "";const v=tClean(q);if(!v||/[<>]/.test(v)){X.toast("اكتب اسم القسم");return ""}return dList().find(x=>tSameN(x,v))||v};
const ogTop=()=>{try{const e=document.querySelector(".og-h");if(e){const y=e.getBoundingClientRect().top;if(y<0)window.scrollTo(0,Math.max(0,scrollY+y-70))}}catch(x){}};
async function ogClick(t){
 const a=t.dataset.so,own=X.owner===true;
 if(a==="open"){SV.id=t.dataset.id;SV.v="emp";SV.ed=null;SV.more=false;X.redraw();requestAnimationFrame(ogTop);return}
 if(a==="back"){SV.v="tree";SV.ed=null;X.redraw();return}
 if(a==="flt"){SV.f=t.dataset.k;X.redraw();return}
 if(a==="more"){SV.more=!SV.more;X.redraw();return}
 if(!own&&!(dmOn()&&["add","addd","wd","wl","wnext","wprev","save"].indexOf(a)>=0)){X.toast("التعديل لمالك النظام فقط");return}
 if(a==="add"||a==="addd"){f=F0();if(a==="addd")f.d=t.dataset.d;if(!own)f.d=X.dm;SV.v="add";X.redraw();requestAnimationFrame(ogTop);return}
 if(a==="mig"){SV.mg={};SV.v="mig";X.redraw();requestAnimationFrame(ogTop);return}
 if(a==="wd"){if(!own&&t.dataset.d!==X.dm)return;f.d=t.dataset.d;f.mg="";X.redraw();return}
 if(a==="wdn"){const v=newDept();if(v){f.d=v;f.mg="";X.redraw()}return}
 if(a==="wl"){f.lv=t.dataset.l;X.redraw();return}
 if(a==="wmore"){f.more=!f.more;X.redraw();return}
 if(a==="wnext"){wizNext();X.redraw();return}
 if(a==="wprev"){wizPrev();X.redraw();return}
 const s=S.find(x=>x.id===SV.id);
 try{
  if(a==="save"&&s){
   if(s.co&&!X.root){X.toast("حسابات ملّاك النظام للأدمن فقط");return}
   if(!canEd(s)){X.toast("التعديل لمالك النظام فقط");return}
   const ed=SV.ed||{d:dOf(s),lv:lvOf(s),t:tClean(s.t),mg:s.mg||""},adm=s.admin===true,t2=tClean(ed.t),nt=t2?(tAll().find(x=>tSameN(x,t2))||t2):"";
   if(!ed.d&&!adm){X.toast("اختر القسم");return}
   if(nt&&(T_TOP.indexOf(nt)>=0||nt==="مدير")){X.toast("اكتب منصباً آخر");return}
   const lv=adm?"m":ed.lv,up={d:ed.d||null,lv:ed.d?lv:null,t:nt,mg:ed.d&&lv!=="m"&&ed.mg&&dMem(ed.d).some(x=>lc(x.id)===lc(ed.mg))?lc(ed.mg):null};
   // العامل: ما معه خارج المسموح له يُسحب بموافقة
   if(lv==="w"&&!adm){const bad=TK.filter(k=>W_OK.indexOf(k)<0&&k!=="cw"&&pmSt(s,k).t==="sw"&&pmSt(s,k).on&&(own||OGK(X.dm).indexOf(k)>=0));
    if(bad.length){if(!confirm("هذه الصلاحيات غير متاحة للعامل وستُسحب منه:\n\n"+tNames(bad)+"\n\nمتابعة؟"))return;Object.assign(up,tPatch([],bad))}}
   await updateDoc(doc(X.db,"staff",s.id),up);SV.ed=null;X.toast("حُفظ القسم والمنصب");
   if(nt&&!tSameN(nt,s.t||"")&&tSaved(nt)&&!adm){const s2=Object.assign({},s,{t:nt,lv}),d=tDiff(s2,tTpl(nt));if((d.add.length||d.del.length)&&confirm("تطبيق صلاحيات «"+nt+"»؟\n\n"+tMsg(s2,d))){await updateDoc(doc(X.db,"staff",s.id),tPatch(d.add,d.del));X.toast("✅ طُبّقت صلاحيات المنصب")}}
  }
  else if(a==="tpl"&&s&&hasT(s)){const d=tDiff(s,tTpl(s.t));if(confirm("تطبيق صلاحيات «"+tClean(s.t)+"»؟\n\n"+tMsg(s,d))){await updateDoc(doc(X.db,"staff",s.id),tPatch(d.add,d.del));X.toast("✅ طُبّقت صلاحيات المنصب")}}
  else if(a==="migok"){
   const L=S.filter(x=>!isTop(x)&&!dOf(x)&&x.enabled&&SV.mg[x.id]&&SV.mg[x.id].d);
   if(!L.length){X.toast("اختر القسم");return}
   if(!confirm("اعتماد القسم والمستوى لـ "+L.length+"؟\n\nلن تتغيّر صلاحيات أي شخص."))return;
   busy=true;X.redraw();let k=0;
   for(const x of L){const m=SV.mg[x.id],up={d:m.d,lv:x.admin===true?"m":m.lv},t2=tClean(m.t);if(t2&&T_TOP.indexOf(t2)<0&&t2!=="مدير"&&!tSameN(t2,x.t||""))up.t=tAll().find(v=>tSameN(v,t2))||t2;try{await updateDoc(doc(X.db,"staff",x.id),up);k++}catch(e){}}
   busy=false;SV.mg={};X.toast(k===L.length?"✅ اعتُمد الترتيب":"اعتُمد "+k+" من "+L.length);if(k===L.length)SV.v="tree"}
 }catch(e){busy=false;X.toast("تعذر الحفظ: "+(e&&e.code||e&&e.message))}
 X.redraw()}
function ogChange(t){
 if(t.id==="og-rtd"){if(!X.root)return true;RTD=tClean(t.value);tStore().then(()=>X.toast(RTD?"تم. تظهر الآن في الهرم":"تم")).catch(()=>X.toast("تعذّر الحفظ. تأكد من نشر القواعد الجديدة"));X.redraw();return true}// 🧭 (v509)
 if(t.id==="og-sp"){f.sp=t.value;f.sig="";X.redraw();return true}
 if(t.id==="og-mg"){f.mg=t.value;return true}
 if(t.dataset.oe){const s=S.find(x=>x.id===SV.id);if(!s)return true;if(!SV.ed)SV.ed={d:dOf(s),lv:lvOf(s),t:tClean(s.t),mg:s.mg||""};const k=t.dataset.oe;let v=t.value;
  if(k==="d"&&v==="+"){v=newDept();if(!v)v=SV.ed.d}
  SV.ed[k]=v;if(k==="d")SV.ed.mg="";if(k!=="t")X.redraw();return true}
 if(t.dataset.om){const m=SV.mg[t.dataset.id];if(!m)return true;const k=t.dataset.om;let v=t.value;if(k==="d"&&v==="+"){v=newDept();if(!v)v=m.d}m[k]=v;if(k!=="t")X.redraw();return true}
 return false}
// لا نعيد الرسم والمستخدم يكتب في نموذج (تحديث لحظي من القاعدة كان يُفقده التركيز)
// 🧭 (v508) مدير القسم (staff.lv = m وقسمه مكتوب): يضيف لقسمه ويعدّل فريقه (موظف/عامل) في صلاحيات قسمه فقط. القواعد og_staff_ok والسيرفر isDeptMgr
const OGK=d=>dKeys(d).filter(k=>k!=="cw");
const dmOn=()=>!!(X&&X.dm);
const dmCan=s=>!!s&&dmOn()&&dOf(s)===X.dm&&lvOf(s)!=="m"&&s.admin!==true&&s.v!==true&&s.co!==true&&s.id!==X.me;
const dmKey=(s,k)=>dmCan(s)&&(k==="chat"||OGK(X.dm).indexOf(k)>=0);
const canEd=s=>!!s&&((X.owner===true&&!(s.co&&!X.root))||dmCan(s));
const canAdd=()=>X.owner===true||dmOn();
const ogTyping=()=>{try{const a=document.activeElement;return !!a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&!!a.closest(".og-wz,.og-p,.og-f")}catch(e){return false}};
async function add(){// 🧭 (v503) من نافذة الخطوات الأربع
 const e=lc(f.e).trim(),n=f.n.trim().slice(0,40),sp=f.sp,norm=!sp,ttl=tClean(f.t);
 if(sp==="co"&&!X.root){X.toast("تعيين مالك النظام للأدمن فقط");return}
 if(!EMAIL.test(e)||e.length>120||e.endsWith("@tasooma.app")){X.toast("اكتب بريداً إلكترونياً صحيحاً");return}
 if(!n){X.toast("اكتب اسم الموظف");return}
 if(S.some(s=>s.id===e)){X.toast("هذا الموظف مضاف بالفعل");return}
 if(norm&&(!f.d||!f.lv||!ttl)){X.toast("اختر القسم");return}
 busy=true;X.redraw();
 try{
  const a=makeFb("sec").auth;let pw=f.p.trim();
  // كلمة مرور مكتوبة: ننشئ الحساب بها، ولو البريد له حساب بالفعل نربطه بنفس كلمة المرور (لازم تكون كلمته الحالية)
  if(pw){
   try{await createUserWithEmailAndPassword(a,e,pw)}
   catch(x){if(x&&x.code==="auth/email-already-in-use"){try{await signInWithEmailAndPassword(a,e,pw)}catch(y){if(y&&(y.code==="auth/invalid-credential"||y.code==="auth/wrong-password"))throw {code:"x/exists-wrong-pw"};throw y}}else throw x}
   finally{try{await signOut(a)}catch(x){}}
  }
  // 🛟 (v239) محاولة سابقة عملت الحساب وفشلت قبل ملف الموظف: نظبط كلمة المرور من السيرفر ونكمّل
  else{pw=genPw();try{await createUserWithEmailAndPassword(a,e,pw)}catch(x){if(x&&x.code==="auth/email-already-in-use"&&X.setPw)await X.setPw(e,pw);else throw x}finally{try{await signOut(a)}catch(x){}}}
  X.tmpPw[e]=pw;// 🔑 لا تُحفظ في القاعدة: تظهر في فتحة الصفحة هذه فقط
  let dv;const K=norm?wizKeys():[];
  if(sp==="co")dv={name:n,enabled:true,admin:true,co:true,p:{}};
  else if(sp==="view")dv={name:n,enabled:true,admin:false,v:true,p:{}};// المتابع: بلا أي صلاحية تعديل
  else if(sp==="adm"){dv={name:n,enabled:true,admin:true,p:secDeny("cus")?{req:true,fl:true}:{req:true,cus:true,fl:true}};if(f.d){dv.d=f.d;dv.lv="m"}if(ttl)dv.t=ttl}
  else{const p={};K.forEach(k=>{if(k!=="cw")p[k]=true});if(p.ce&&!secDenyKey("cus"))p.cus=true;if(f.tp.gm&&mktMgr())p.gm=true;if(!f.tp.chat)p.nc=true;
   dv={name:n,enabled:true,admin:false,d:f.d,lv:f.lv,t:ttl,p};if(K.indexOf("cw")>=0)dv.cw=true;
   if(f.lv!=="m"&&f.mg&&dMem(f.d).some(x=>lc(x.id)===lc(f.mg)))dv.mg=lc(f.mg)}
  await setDoc(doc(X.db,"staff",e),dv);
  if(norm&&X.owner&&!tSaved(ttl))await tPut([[ttl,K]]);// (v345) المنصب الجديد يُربط بما اخترته
  f=F0();SV.v="emp";SV.id=e;SV.wait=e;SV.ed=null;X.toast("تمت إضافة "+n+". انسخ كلمة المرور الآن: لن تظهر بعد إغلاق الصفحة");
 }catch(x){if(!(window.uiAuthErr&&uiAuthErr(x,"الموظف")))X.toast(AERR(x))}
 busy=false;X.redraw();
}
async function click(e){
 const so=e.target.closest("[data-so]");if(so&&X){ogClick(so);return}// 🧭 (v503)
 const px=e.target.closest("[data-pmx]");if(px&&X){pmClick(px);return}
 const lk=e.target.closest("[data-lkc],[data-lkb],[data-lkon],[data-lkr]");if(lk&&X){lockClick(lk);return}
 const t=e.target.closest("[data-sf]");if(!t||!X)return;
 const a=t.dataset.sf,id=t.dataset.id,s=S.find(x=>x.id===id);
 if(!X.owner&&a!=="show"&&!(a==="add"&&dmOn())&&!(a==="tg"&&dmCan(s))){X.toast("التعديل لمالك النظام فقط");return}
  if(s&&s.co&&!X.root&&a!=="show"){X.toast("حسابات ملّاك النظام للأدمن فقط");return}
  if((a==="tocoo"||a==="unco")&&!X.root){X.toast("تعيين ملّاك النظام وإزالتهم للأدمن فقط");return}
 try{
  if(a==="add")await add();
  else if(a==="cdep"&&s){// 🗂 (v366)
   const au=CDN[deptAuto(s)||"m"],q=prompt(`قسم الدردشة لـ ${s.name}:\n1 = تلقائي (حسب صلاحياته ومنصبه: «${au}»)\n2 = الإدارة\n3 = الموارد البشرية\n4 = التسويق\n\nاكتب الرقم:`,s.cd==="m"?"2":s.cd==="hr"?"3":s.cd==="mk"?"4":"1");if(q===null)return;
   const k={"1":"","2":"m","3":"hr","4":"mk"}[String(q).trim().replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))];if(k==null){X.toast("اكتب رقماً من 1 إلى 4");return}
   await updateDoc(doc(X.db,"staff",id),{cd:k||null});X.toast("🗂 "+s.name+": "+(k?CDN[k]:"تلقائي («"+au+"»)"))}
  else if(a==="chat"&&s){const off=!(s.p&&s.p.nc===true);if(!off||confirm(`قفل الدردشة لـ ${s.name}؟\nلن يرى المحادثات ولا يستطيع المراسلة حتى تفتحها له مرة أخرى.`)){await updateDoc(doc(X.db,"staff",id),{"p.nc":off});X.toast(off?"🔒 أُقفلت الدردشة لـ "+s.name:"💬 فُتحت الدردشة لـ "+s.name)}}
   else if(a==="tocoo"&&s){if(confirm(`ترقية ${s.name} لمالك نظام؟\n\nسيحصل على كل صلاحياتك تقريباً: الموظفين والعهدة والطلبات والإعدادات وغيرها. ولن يستطيع لمس حساب الأدمن ولا تعيين ملّاك آخرين.`)){await updateDoc(doc(X.db,"staff",id),{co:true,admin:true});X.toast("👑 أصبح مالك نظام");
    // 🛡 (17 نوفمبر 2026) كلمة مروره الحالية كان أي مدير يقدر يشوفها قبل الترقية، فبنعرض على الأدمن تغييرها فوراً
    if(confirm(`يُنصح بتغيير كلمة مرور ${s.name} الآن، فقد تكون معروفة لغيره.\n\nهل تريد تغييرها الآن؟ بعدها اضغط «إظهار» لنسخ الكلمة الجديدة وإرسالها له.`)){
     const nw=genPw();await X.setPw(id,nw);X.tmpPw[id]=nw;X.toast("تم تغيير كلمة المرور. اضغط «إظهار» لنسخها");X.redraw()}}}
   else if(a==="unco"&&s){if(confirm(`إزالة صلاحية مالك النظام من ${s.name}؟\nسيعود مديراً عادياً.`)){await updateDoc(doc(X.db,"staff",id),{co:false});X.toast("عاد مديراً عادياً")}}
   else if((a==="toadm"||a==="toacc")&&s){const up=a==="toadm";
   if(confirm(up?`ترقية ${s.name} لمدير؟`:`تحويل ${s.name} لمحاسب؟`)){await updateDoc(doc(X.db,"staff",id),{admin:up});X.toast(up?"أصبح مديراً 🛡":"أصبح محاسباً")}}
  else if(a==="ttl"&&s){
   const q=prompt(hasT(s)?"اكتب المنصب الجديد، أو اتركه فارغاً لإزالة المنصب وإرجاعه محاسباً:":"اكتب منصب "+s.name+" (مثلاً: أمين مخزن):",s.t||"");if(q===null)return;
   const v=tClean(q);if(v){const te=tErr(v);if(te){X.toast(te);return}}else if(!hasT(s))return;
   const nt=v?(tAll().find(x=>tSameN(x,v))||v):"";await updateDoc(doc(X.db,"staff",id),{t:nt});X.toast(v?"حُفظ المنصب":"أُزيل المنصب");
   // (v345) المنصب المربوط: نعرض الفرق ونطبّقه بموافقة
   if(nt&&tSaved(nt)){const s2=Object.assign({},s,{t:nt}),d=tDiff(s2,tTpl(nt));if((d.add.length||d.del.length)&&confirm("تطبيق صلاحيات «"+nt+"»؟\n\n"+tMsg(s2,d))){await updateDoc(doc(X.db,"staff",id),tPatch(d.add,d.del));X.toast("✅ طُبّقت صلاحيات المنصب")}}
  }
  else if(a==="show"){const el=document.querySelector(`[data-spc="${id}"]`);if(el){const sh=el.dataset.v==="1";el.textContent=sh?"••••••••":PW()[id];el.dataset.v=sh?"0":"1";t.textContent=sh?"إظهار":"إخفاء"}}
  else if(a==="tg"&&s){if(!s.enabled||confirm(`تعطيل ${s.name}؟ سيتم فصله فوراً ولن يتمكن من الدخول.`)){await updateDoc(doc(X.db,"staff",id),{enabled:!s.enabled});X.toast(s.enabled?"تم التعطيل":"تم التفعيل")}}
  else if(a==="pw"&&s){
   const q=prompt("كلمة المرور الجديدة (6 أحرف على الأقل). اتركها فارغة لتوليد واحدة:","");if(q===null)return;
   const nw=q.trim()||genPw();await X.setPw(id,nw);X.tmpPw[id]=nw;X.toast("تم تغيير كلمة المرور ✅ انسخ الرسالة الآن: الكلمة لا تُحفظ ولن تظهر بعد إغلاق الصفحة");X.redraw();
  }
  // إشعار تجربة لأجهزة الشخص ده، ونقول وصل لأنهي جهاز
  else if(a==="ntest"&&X.test){
   testing=id;X.redraw();
   try{const r=await X.test(id),nm=id===X.me?"لك":"لـ "+(s&&s.name||id);
    if(!r.n)X.toast(`⚠️ لا يوجد أي جهاز مسجّل ${nm}. عليه فتح المنصة من الجوال أو الحاسوب والضغط على "🔔 فعّل الإشعارات"`);
    else X.toast(`أُرسل ${nm}: `+r.dev.map(d=>`${d.dv==="m"?"📱":d.dv==="pc"?"💻":"❔"} ${d.ok?"✅ وصل":d.gone?"❌ هذا الجهاز لم يعد يستقبل (أُزيل)":"❌ لم يتم"}`).join(" · "))}
   catch(x){X.toast("تعذر الإرسال. تأكد من تحديث الخادم (wrangler deploy) وأن الإنترنت يعمل")}
   testing="";X.redraw();return;
  }
  else if(a==="cp"&&s){if(!PW()[id]){X.toast("كلمة المرور لا تُحفظ. غيّرها أولاً ثم انسخ الرسالة");return}cpy(msg(s))}
  else if(a==="del"&&s){if(confirm(`حذف المحاسب ${s.name}؟ سيفقد كل الصلاحيات.`)){await deleteDoc(doc(X.db,"staff",id));delete X.tmpPw[id];X.toast("تم الحذف")}}
 }catch(x){X.toast(AERR(x))}
}
export function initStaff(ctx){
 X=ctx;stop();PW=ctx.pw;
 if(!window.__stc){window.__stc=1;
  document.addEventListener("click",click);
  document.addEventListener("scroll",e=>{if(e.target&&e.target.id==="pmx-l")PX.st=e.target.scrollTop},true);
  document.addEventListener("input",e=>{if(e.target.id==="og-q"){SV.q=e.target.value;ogSearch();return}if(e.target.dataset&&(e.target.dataset.oe==="t"||e.target.dataset.om==="t")){ogChange(e.target);return}if(e.target.id==="pmx-q"){PX.q=e.target.value;pmSearch();return}const k={sfe:"e",sfn:"n",sfp:"p",sft:"t"}[e.target.id];if(k)f[k]=e.target.value});
  document.addEventListener("change",async e=>{const t=e.target;if(!X||!t.dataset)return;
   if(ogChange(t))return;// 🧭 (v503)
   if(t.dataset.ttk){if(X.owner){const n=PX.t,L=tCur(n).slice(),k=t.dataset.ttk,i=L.indexOf(k);if(t.checked&&i<0)L.push(k);if(!t.checked&&i>=0)L.splice(i,1);if(t.checked&&k==="hs")["ev","pn"].forEach(x=>{if(L.indexOf(x)<0)L.push(x)});TD.set(n,L);X.redraw()}return}
   if(t.dataset.pmoff!==undefined){PX.off=t.checked;X.redraw();return}
   if(t.dataset.stp){if(X.owner||dmOn())f.tp[t.dataset.stp]=t.checked;return}
   if(t.dataset.sp2&&secDenyKey(t.dataset.sp2)){t.checked=!t.checked;X.toast(LK_MSG);return}
   // الكنية: بتتحفظ أول ما تخلّص كتابة (وبتظهر للفروع في الدردشة لوحدها)
   if(t.dataset.sk&&X.owner){try{await updateDoc(doc(X.db,"staff",t.dataset.sk),{k:t.value.trim().slice(0,40)});X.toast("حُفظت الكنية")}catch(x){X.toast("تعذر الحفظ: "+(x&&x.code||x&&x.message))}return}
   if(t.dataset.scw&&X.owner){try{await updateDoc(doc(X.db,"staff",t.dataset.scw),{cw:t.checked});X.toast(t.checked?"💬 يستطيع مراسلة الفروع ويظهر لها":"لن يراسل الفروع ولن يظهر لها")}catch(x){X.toast("تعذر الحفظ: "+(x&&x.code||x&&x.message));X.redraw()}return}
   if(t.dataset.snc&&(X.owner||dmKey(S.find(x=>x.id===t.dataset.snc),"chat"))){const off=!t.checked,s=S.find(x=>x.id===t.dataset.snc);
    if(off&&!confirm(`قفل الدردشة لـ ${s&&s.name||""}؟\nلن يرى المحادثات ولا يستطيع المراسلة حتى تفتحها له مرة أخرى.`)){t.checked=true;return}
    try{await updateDoc(doc(X.db,"staff",t.dataset.snc),{"p.nc":off});X.toast(off?"🔒 أُقفلت الدردشة":"💬 فُتحت الدردشة")}catch(x){X.toast("تعذر الحفظ: "+(x&&x.code||x&&x.message));X.redraw()}return}
   if(!t.dataset.sp2||!(X.owner||dmKey(S.find(x=>x.id===t.dataset.id),t.dataset.sp2)||(X.pm&&PM_KEYS.includes(t.dataset.sp2))))return;
   try{const k2=t.dataset.sp2,up={["p."+k2]:t.checked};/* ✏️ (v363) «تعديل العهدة» لا تعمل بلا «العهدة»: تُفتح معها، وإغلاق «العهدة» يغلقها */if(k2==="ce"&&t.checked)up["p.cus"]=true;if(k2==="cus"&&!t.checked&&X.owner&&S.some(x=>String(x.id)===t.dataset.id&&x.p&&x.p.ce===true))up["p.ce"]=false;await updateDoc(doc(X.db,"staff",t.dataset.id),up);X.toast("تم حفظ الصلاحية")}catch(x){X.toast("تعذر الحفظ: "+(x&&x.code||x&&x.message));X.redraw()}});
 }
 un.push(onSnapshot(collection(X.db,"staff"),sn=>{S=sn.docs.map(d=>({id:d.id,...d.data()}));if(!X.owner&&!X.adm)S=S.filter(s=>s.id===X.me||(!!X.dm&&dOf(s)===X.dm));// 🧭 (v508)
  SL=true;syncDir();if(X.tab()==="stf"&&!busy&&!ogTyping())X.redraw()},()=>X.toast("تعذر قراءة الموظفين. حدّث القواعد (Rules)")));
 if(X.owner)un.push(onSnapshot(doc(X.db,"cfg","ttl"),d=>{const v=d.exists()?d.data():{};TT=new Map();(Array.isArray(v.L)?v.L:[]).forEach(x=>{const n=tClean(x&&x.n);if(n&&Array.isArray(x.p))TT.set(n,x.p.filter(k=>TK.indexOf(k)>=0))});RTD=tClean(v.rt&&v.rt.d);TTR=true;if(X&&X.tab()==="stf"&&!busy&&!ogTyping())X.redraw()},()=>{TTR=true}));// 💼 (v345)
 if(X.owner)un.push(onSnapshot(collection(X.db,"whdir"),sn=>{WD={};sn.docs.forEach(d=>{WD[d.id]=d.data()});syncDir()},()=>{}));
 // أجهزة الإشعارات (جوال/حاسوب) لكل واحد في المستودع
 if(X.owner)un.push(onSnapshot(query(collection(X.db,"push"),where("role","==","staff")),sn=>{DV={};sn.docs.forEach(d=>{const x=d.data(),k=String(x.email||"").toLowerCase();(DV[k]=DV[k]||[]).push({dv:x.dv||"",ts:x.ts||0})});if(X.tab()==="stf"&&!busy&&!ogTyping())X.redraw()},()=>{}));
}
export function stop(){un.forEach(x=>x());un=[];TT=new Map();TTR=false;TD=new Map();RTD="";S=[];SL=false;WD=null;DV={};testing="";busy=false}
