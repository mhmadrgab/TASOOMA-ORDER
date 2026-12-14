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
const isCus=()=>f.r==="new"||f.r.indexOf("t:")===0;
// 🔒 الأقسام الخاصة (cfg/lock): po أوامر الشراء · cus العهدة · gift الهدايا والعينات · mt الصيانة · log السجل.
// لكل قسم: hide (مخفي عنهم بالاسم) · on + al (خاص + المستثنون) · mute (جرس الإشعارات مطفأ). نفس منطق القواعد (sec_ok) والسيرفر.
const SECS=[["po","أوامر الشراء"],["cus","العهدة"],["gift","الهدايا والعينات"],["mt","الصيانة"],["log","السجل"]];
const SEC_EXP={po:["po","rcv"],cus:["cus"],gift:["gm","ga","gift"],mt:["mt","ma"],log:[]};
const SEC_KEY={po:"po",rcv:"po",cus:"cus",ce:"cus",gm:"gift",ga:"gift",gift:"gift",mt:"mt",ma:"mt"};
const lkArr=a=>Array.isArray(a)?a.map(x=>String(x).toLowerCase()):[];
const lkGet=()=>{const L=(X&&X.lock&&X.lock())||{},o={};SECS.forEach(a=>{const x=(L[a[0]]&&typeof L[a[0]]==="object")?L[a[0]]:{};o[a[0]]={on:x.on===true,al:lkArr(x.al),hide:lkArr(x.hide),mute:lkArr(x.mute),rcv:lkArr(x.rcv)}});return o};
// القسم محجوب عني (أو «خاص») ولست مالك النظام: لا أمنح صلاحياته لأحد (القواعد ترفض)
const secDeny=k=>{if(!X||X.co)return false;const x=lkGet()[k];return !!x&&(x.on||x.hide.includes(String(X.me||"").toLowerCase()))};
const secDenyKey=pk=>!!SEC_KEY[pk]&&secDeny(SEC_KEY[pk]);
const poDeny=()=>secDeny("po");
const LK_MSG="هذا القسم خاص الآن: صلاحيته يمنحها مالك النظام فقط";
const tP=()=>{const p={};TK.forEach(k=>{if(k!=="cw"&&f.tp[k]&&!secDenyKey(k))p[k]=true});return p};
// (v345) صلاحيات الدور الجاهز عند الإضافة: من قالب منصبه (محاسب والأربعة الخاصة بالموظفين)
const tplP=n=>{const p={};tTpl(n).forEach(k=>{if(k!=="cw"&&!secDenyKey(k))p[k]=true});return p},tplCw=n=>tTpl(n).indexOf("cw")>=0?{cw:true}:{};
const tOfRole=r=>r==="acc"?ACC_T:HRR[r]?HRR[r][1]:"";
const isEng=s=>!hasT(s)&&s.v!==true&&s.admin!==true&&!!(s.p&&s.p.mt===true&&!s.p.req&&!s.p.cus&&!s.p.fl&&!s.p.gift&&!s.p.gm);
// 🚢 مدير المشتريات (15 نوفمبر 2026): p.po بس، بيشوف أوامر الشراء والدردشة
const isPur=s=>!hasT(s)&&s.v!==true&&s.admin!==true&&!!(s.p&&s.p.po===true&&!s.p.req&&!s.p.cus&&!s.p.fl&&!s.p.gift&&!s.p.gm&&!s.p.mt&&!s.p.rcv);
const isMkt=s=>!hasT(s)&&s.v!==true&&s.admin!==true&&!!(s.p&&s.p.gm===true&&!s.p.req&&!s.p.cus&&!s.p.fl&&!s.p.gift);
// ga = "اعتماد الهدايا": المالك بيدّيها لأي مدير أو محاسب (غير مدير التسويق اللي بيعتمد أصلاً)
const genPw=()=>{const a="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";return [...crypto.getRandomValues(new Uint32Array(10))].map(x=>a[x%a.length]).join("")};
const EMAIL=/^[^\s@\/]+@[^\s@\/]+\.[^\s@\/]+$/;
// DV = أجهزة الإشعارات لكل إيميل [{dv:"m"|"pc"|"", ts}] (المالك بس)
let DV={},testing="";
let X=null,S=[],SL=false,WD=null,PW=()=>({}),un=[],f={e:"",n:"",p:"",r:"acc",t:"",tp:{}},busy=false;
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
// صندوق المنصب تحت نموذج الإضافة: اسم المنصب (للجديد) + الأقسام التي يدخلها
const ttlBox=()=>{const tr=tOfRole(f.r);if(tr)return `<p class="off" style="margin:10px 0 0;font-size:14px;line-height:1.8"><span>صلاحيات هذا المنصب:</span> <b>${tNames(tTpl(tr).filter(k=>!secDenyKey(k)))||"الدردشة فقط"}</b></p>`;if(!isCus())return "";const nw=f.r==="new";
 return `<div class="sft-box" style="margin-top:10px;padding:12px 14px;border:1px dashed var(--line);border-radius:12px">${nw?`<input id="sft" placeholder="اسم المنصب (مثلاً: أمين مخزن)" value="${E(f.t)}" maxlength="30" autocomplete="off" style="display:block;width:100%;max-width:340px;margin:0 0 12px">`:""}<div style="font-size:14px;margin:0 0 8px"><b>الأقسام التي يدخلها صاحب هذا المنصب</b></div><div style="display:flex;flex-wrap:wrap;gap:10px 20px">${TK.filter(k=>!secDenyKey(k)).map(k=>`<label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer;font-size:14px"><input type="checkbox" data-stp="${k}" ${f.tp[k]?"checked":""} style="width:19px;height:19px;margin:0;accent-color:var(--acc)">${pLab(k)}</label>`).join("")}</div><p class="off" style="margin:10px 0 0;font-size:13px;line-height:1.8">${nw?"يُحفظ المنصب مربوطاً بهذه الصلاحيات، ومن تضيفه عليه لاحقاً يأخذها تلقائياً.":"مأخوذة من المنصب. تغييرها هنا لهذا الموظف فقط؛ وصلاحيات المنصب من «🔐 الصلاحيات» ← «حسب المنصب»."}</p></div>`};
export function view(){// (خانات الصلاحيات انتقلت إلى permView: جدول الصلاحيات)
 // V = المتابعين (صاحب الشركة): بيشوفوا كل حاجة من غير تعديل
 const pw=PW(),own=X.owner,me=X.me,V=S.filter(s=>s.v===true),M=S.filter(s=>s.v!==true&&s.admin===true&&s.co!==true),C=S.filter(s=>s.v!==true&&s.admin===true&&s.co===true),G=S.filter(s=>isMkt(s)),T=S.filter(s=>isEng(s)),U=S.filter(s=>isPur(s)),HRL=S.filter(isHr),O=S.filter(s=>hasT(s)&&!isHr(s)),A=S.filter(s=>s.v!==true&&s.admin!==true&&!hasT(s)&&!isHr(s)&&!isMkt(s)&&!isEng(s)&&!isPur(s));
 const you=id=>id===me?' <span class="pill go">أنت</span>':"";
 const st=s=>`<span class="pill ${s.enabled?"":"off2"}">${s.enabled?"مفعّل":"معطّل"}</span>`;
 const pwc=s=>`<td>${pw[s.id]?`<span class="pin" data-spc="${E(s.id)}">••••••••</span> <button class="bt s" data-sf="show" data-id="${E(s.id)}" type="button">إظهار</button>`:'<span class="off" title="كلمة المرور لا تُحفظ: تظهر مرة واحدة بعد الإنشاء أو التغيير">لا تُحفظ</span>'}</td>`;
 const acts=(s,role)=>s.co&&!X.root?'<td></td>':`<td style="white-space:nowrap">${role}${s.co?"":`<button class="bt s ${s.p&&s.p.nc===true?"r":""}" data-sf="chat" data-id="${E(s.id)}" type="button" title="فتح أو قفل الدردشة لهذا الموظف">${s.p&&s.p.nc===true?"💬 الدردشة مقفلة":"💬 الدردشة مفتوحة"}</button> ${isWhF(s.id)?`<span class="pill" title="قسمه في الدردشة">🏭 المستودع</span> `:`<button class="bt s" data-sf="cdep" data-id="${E(s.id)}" type="button" title="قسمه في الدردشة">🗂 ${CDN[deptOf(s)||"m"]}${s.cd?"":" (تلقائي)"}</button> `}`}<button class="bt s" data-sf="tg" data-id="${E(s.id)}" type="button">${s.enabled?"تعطيل":"تفعيل"}</button> <button class="bt s" data-sf="pw" data-id="${E(s.id)}" type="button">كلمة مرور جديدة</button> <button class="bt s" data-sf="cp" data-id="${E(s.id)}" type="button">نسخ رسالة</button> <button class="bt s r" data-sf="del" data-id="${E(s.id)}" type="button">حذف</button></td>`;
 const empty=(n,t)=>`<tr><td colspan="${n}" class="off" style="text-align:center;padding:18px">${t}</td></tr>`;
 // قسم مالك النظام وخانة الإضافة بيظهروا للمالك بس؛ المديرين بيشوفوا المديرين والمحاسبين بس
 // الاسم بالصورة + الكنية (المالك بيكتبها، وبتظهر جنب الاسم في الدردشة)
 const who=s=>`<td><span style="display:inline-flex;align-items:center;gap:8px">${avatar(s.id,s.name,30)}<b>${E(s.name||"")}</b></span>${you(s.id)}</td>`;
 const kc=s=>`<td>${own&&!(s.co&&!X.root)?`<input data-sk="${E(s.id)}" value="${E(s.k||"")}" maxlength="40" placeholder="مثلاً: مسؤول الطلبات" style="min-width:150px">`:E(s.k||"—")}</td>`;
 const mo=ownerMe(),on=mo.n||OWNER_NAME,rt=X.rootEmail||me;
 // صلاحية المحاسب دي: المالك، أو مدير معاه 🔑 (مش لمدير التسويق، ومش "اعتماد الهدايا")
 const canP=(s,k)=>own||(X.pm&&PM_KEYS.includes(k)&&!(s.p&&s.p.gm)&&s.id!==me);
 // يظهر للفروع في "المستودع" بالدردشة (المالك بيختار)
 const cwc=s=>`<td><input type="checkbox" data-scw="${E(s.id)}" ${s.cw===true?"checked":""} ${own?"":"disabled"}></td>`;
 // الإشعارات: الأجهزة المتسجّلة للشخص ده + زرار تجربة (المالك بس)
 const dvs=id=>{const L=DV[String(id).toLowerCase()]||[],m=L.filter(x=>x.dv==="m").length,pc=L.filter(x=>x.dv==="pc").length,o=L.length-m-pc;
  return L.length?[m?`📱 جوال${m>1?" ×"+m:""}`:"",pc?`💻 حاسوب${pc>1?" ×"+pc:""}`:"",o?`❔ جهاز${o>1?" ×"+o:""}`:""].filter(Boolean).join(" · "):`<span style="color:#c4362b">⚠️ لا يوجد جهاز</span>`};
 const nc=s=>own?`<td style="white-space:nowrap">${dvs(s.id)} <button class="bt s" data-sf="ntest" data-id="${E(s.id)}" type="button" ${testing?"disabled":""}>${testing===s.id?"⏳":"🔔 جرّب"}</button></td>`:"";
 return `${own?`<div class="pan"><h3 style="margin:0 0 10px">👑 الأدمن</h3><div style="display:flex;align-items:center;flex-wrap:wrap;gap:12px">${avatar(rt,on,44)}<div><b>${E(on)}</b>${mo.k?` <span class="pill">${E(mo.k)}</span>`:""}<div class="off" dir="ltr" style="font-size:13px">${E(rt)}</div></div>${X.root?`<span class="pill go">أنت</span>`:""}<span class="off" style="font-size:14px">🔔 ${dvs(rt)}</span> <button class="bt s" data-sf="ntest" data-id="${E(rt)}" type="button" ${testing?"disabled":""}>${testing===rt?"⏳":"🔔 جرّب"}</button>${X.root?`<button class="bt s" data-pfopen type="button" style="margin-inline-start:auto">✏️ اسمي وكنيتي وصورتي</button>`:""}</div></div>
 <div class="pan" style="margin-top:12px"><h3 style="margin:0 0 10px">➕ إضافة موظف</h3>
 <div class="fl" style="margin:0"><input id="sfe" type="email" dir="ltr" placeholder="البريد الإلكتروني" value="${E(f.e)}" autocomplete="off" style="flex:1;min-width:190px"><input id="sfn" placeholder="الاسم" value="${E(f.n)}" maxlength="40" style="flex:1;min-width:140px"><input id="sfp" dir="ltr" placeholder="كلمة المرور (اختياري)" value="${E(f.p)}" autocomplete="off" style="flex:1;min-width:150px"><select id="sfr"><option value="acc" ${f.r==="acc"?"selected":""}>محاسب</option><option value="adm" ${f.r==="adm"?"selected":""}>مدير</option>${secDeny("gift")?"":`<option value="mkt" ${f.r==="mkt"?"selected":""}>📣 مدير تسويق (الهدايا فقط)</option>`}${secDeny("mt")?"":`<option value="eng" ${f.r==="eng"?"selected":""}>🔧 مهندس صيانة (الصيانة فقط)</option>`}${poDeny()?"":`<option value="pur" ${f.r==="pur"?"selected":""}>🚢 مدير المشتريات (أوامر الشراء فقط)</option>`}<option value="hr" ${f.r==="hr"?"selected":""}>🧑‍💼 الموارد البشرية</option><option value="hv" ${f.r==="hv"?"selected":""}>🛂 مسؤول التأشيرات (خروج وعودة)</option><option value="hs" ${f.r==="hs"?"selected":""}>🧭 مشرف الفروع (طلبات الموظفين والتقييم والجزاءات)</option><option value="hf" ${f.r==="hf"?"selected":""}>💵 مالية الموظفين (تصفية وصرف)</option>${tAll().filter(x=>x!==ACC_T&&!Object.keys(HRR).some(k=>HRR[k][1]===x)).map(x=>`<option data-notr value="t:${E(x)}" ${f.r==="t:"+x?"selected":""}>💼 ${E(x)}</option>`).join("")}${X.root?`<option value="co" ${f.r==="co"?"selected":""}>👑 مالك النظام (كل الصلاحيات)</option>`:""}<option value="view" ${f.r==="view"?"selected":""}>👁 متابع (صاحب الشركة)</option><option value="new" ${f.r==="new"?"selected":""}>➕ إضافة منصب جديد…</option></select><button class="bt p" data-sf="add" type="button" ${busy?"disabled":""}>إضافة</button></div>${ttlBox()}</div>`:""}
 ${own||V.length?`<div class="pan" style="margin-top:12px"><h3 style="margin:0 0 4px">👁 المتابعين (${V.length})</h3><p class="off" style="margin:0 0 8px;font-size:13px">مثل صاحب الشركة: يرى لوحة الأداء والطلبات والتحويلات والعهدة والسيارات والعمال والسجل، ولا يستطيع تعديل أو حذف أي شيء. وليس له دردشة ولا كلمات مرور.</p><div class="tw"><table><thead><tr><th>الاسم</th><th>الكنية</th><th>البريد الإلكتروني</th><th>الحالة</th>${own?"<th>الإشعارات</th><th>كلمة المرور</th><th></th>":""}</tr></thead><tbody>
 ${V.length?V.map(s=>`<tr>${who(s)}${kc(s)}<td class="l" dir="ltr">${E(s.id)}</td><td>${st(s)}</td>${own?nc(s)+pwc(s)+acts(s,""):""}</tr>`).join(""):empty(own?7:4,"لا يوجد متابعون بعد. أضفه من الأعلى واختر \"👁 متابع\"")}</tbody></table></div></div>`:""}
 ${own||G.length?`<div class="pan" style="margin-top:12px"><h3 style="margin:0 0 4px">📣 مديرو التسويق (${G.length})</h3><p class="off" style="margin:0 0 8px;font-size:13px">يدخل ويرى قسم الهدايا والعينات فقط، ويعتمد هدايا الفروع والمستودع أو يرفضها. إذا أردت أن يعتمد شخص آخر، فعّل له "✅ اعتماد الهدايا" في جدول المديرين أو المحاسبين.</p><div class="tw"><table><thead><tr><th>الاسم</th><th>الكنية</th><th>البريد الإلكتروني</th><th>الحالة</th>${own?"<th>الإشعارات</th><th>كلمة المرور</th><th></th>":""}</tr></thead><tbody>
 ${G.length?G.map(s=>`<tr>${who(s)}${kc(s)}<td class="l" dir="ltr">${E(s.id)}</td><td>${st(s)}</td>${own?nc(s)+pwc(s)+acts(s,""):""}</tr>`).join(""):empty(own?7:4,"لا يوجد مديرو تسويق بعد. أضفه من الأعلى واختر \"📣 مدير تسويق\"")}</tbody></table></div></div>`:""}
 ${own||T.length?`<div class="pan" style="margin-top:12px"><h3 style="margin:0 0 4px">🔧 مهندسو الصيانة (${T.length})</h3><p class="off" style="margin:0 0 8px;font-size:13px">يدخل ويرى قسم الصيانة فقط: يعتمد طلبات الفروع ويحدد الموعد والفني، ويسجّل الإصلاح، ويستطيع فتح طلب صيانة لأي فرع بنفسه.</p><div class="tw"><table><thead><tr><th>الاسم</th><th>الكنية</th><th>البريد الإلكتروني</th><th>الحالة</th>${own?"<th>الإشعارات</th><th>كلمة المرور</th><th></th>":""}</tr></thead><tbody>
 ${T.length?T.map(s=>`<tr>${who(s)}${kc(s)}<td class="l" dir="ltr">${E(s.id)}</td><td>${st(s)}</td>${own?nc(s)+pwc(s)+acts(s,""):""}</tr>`).join(""):empty(own?7:4,"لا يوجد مهندسو صيانة بعد. أضفه من الأعلى واختر \"🔧 مهندس صيانة\"")}</tbody></table></div></div>`:""}
  ${own||U.length?`<div class="pan" style="margin-top:12px"><h3 style="margin:0 0 4px">🚢 مديرو المشتريات (${U.length})</h3><p class="off" style="margin:0 0 8px;font-size:13px">يدخل ويرى أوامر الشراء فقط: يُنشئ أمر الشراء للمورد ويحدّث مراحل الحاوية حتى «متجه إلى المستودع». تأكيد الاستلام في المستودع لك ولمن تفعّل له «📦 استلام الحاويات» في جدول المديرين أو المحاسبين.</p><div class="tw"><table><thead><tr><th>الاسم</th><th>الكنية</th><th>البريد الإلكتروني</th><th>الحالة</th>${own?"<th>الإشعارات</th><th>كلمة المرور</th><th></th>":""}</tr></thead><tbody>
  ${U.length?U.map(s=>`<tr>${who(s)}${kc(s)}<td class="l" dir="ltr">${E(s.id)}</td><td>${st(s)}</td>${own?nc(s)+pwc(s)+acts(s,""):""}</tr>`).join(""):empty(own?7:4,"لا يوجد مديرو مشتريات بعد. أضفه من الأعلى واختر \"🚢 مدير المشتريات\"")}</tbody></table></div></div>`:""}
  ${own||HRL.length?`<div class="pan" style="margin-top:12px"><h3 style="margin:0 0 4px">🧑‍💼 قسم الموارد البشرية (${HRL.length})</h3><p class="off" style="margin:0 0 8px;font-size:13px">يدققون طلبات الإجازات والسلف ويصدرون التأشيرات، ويرون «ملفات الموظفين». مشرف الفروع والمالية يُعيَّنان من «خدمات الموظفين» ← «مسار الاعتماد» أو من جدول الصلاحيات.</p><div class="tw"><table><thead><tr><th>الاسم</th><th>المنصب</th><th>الكنية</th><th>البريد الإلكتروني</th><th>الحالة</th>${own?"<th>الإشعارات</th><th>كلمة المرور</th><th></th>":""}</tr></thead><tbody>
  ${HRL.length?HRL.map(s=>`<tr>${who(s)}<td><span class="pill" style="white-space:nowrap">${hasT(s)?`<span data-notr>${E(s.t)}</span>`:s.p.hr===true?"الموارد البشرية":"التأشيرات"}</span></td>${kc(s)}<td class="l" dir="ltr">${E(s.id)}</td><td>${st(s)}</td>${own?nc(s)+pwc(s)+acts(s,`<button class="bt s" data-sf="ttl" data-id="${E(s.id)}" type="button">✏️ تغيير المنصب</button> `):""}</tr>`).join(""):empty(own?8:5,"لا أحد بعد. أضفه من الأعلى واختر «الموارد البشرية» أو «مسؤول التأشيرات»، أو عيّن موظفاً موجوداً من «خدمات الموظفين» ← «مسار الاعتماد»")}</tbody></table></div></div>`:""}
  ${O.length?`<div class="pan" style="margin-top:12px"><h3 style="margin:0 0 4px">💼 مناصب أخرى (${O.length})</h3><p class="off" style="margin:0 0 8px;font-size:13px">مناصب أُضيفت من نموذج الإضافة. ما يدخله كل موظف يُعدَّل من «🔐 الصلاحيات» في القائمة.</p><div class="tw"><table><thead><tr><th>الاسم</th><th>المنصب</th><th>الكنية</th><th>البريد الإلكتروني</th><th>الحالة</th>${own?"<th>الإشعارات</th><th>كلمة المرور</th><th></th>":""}</tr></thead><tbody>
  ${O.map(s=>`<tr>${who(s)}<td><span class="pill" data-notr style="white-space:nowrap">${E(s.t)}</span></td>${kc(s)}<td class="l" dir="ltr">${E(s.id)}</td><td>${st(s)}</td>${own?nc(s)+pwc(s)+acts(s,`<button class="bt s" data-sf="ttl" data-id="${E(s.id)}" type="button">✏️ تغيير المنصب</button> <button class="bt s g" data-sf="toadm" data-id="${E(s.id)}" type="button">ترقية لمدير</button> `):""}</tr>`).join("")}</tbody></table></div></div>`:""}
   ${own||C.length?`<div class="pan" style="margin-top:12px"><h3 style="margin:0 0 4px">👑 ملّاك النظام (${C.length})</h3>${X.root?`<p class="off" style="margin:0 0 8px;font-size:13px">لهم كل الصلاحيات (الطلبات والعهدة والموظفين والإعدادات وغيرها)، لكنهم لا يستطيعون تعيين مالك نظام آخر ولا لمس حسابك ولا حسابات ملّاك النظام الآخرين. التعيين والإزالة لك وحدك.</p>`:""}<div class="tw"><table><thead><tr><th>الاسم</th><th>الكنية</th><th>البريد الإلكتروني</th><th>الحالة</th>${own?"<th>الإشعارات</th><th>كلمة المرور</th><th></th>":""}</tr></thead><tbody>
  ${C.length?C.map(s=>`<tr>${who(s)}${kc(s)}<td class="l" dir="ltr">${E(s.id)}</td><td>${st(s)}</td>${own?nc(s)+pwc(s)+acts(s,X.root?`<button class="bt s r" data-sf="unco" data-id="${E(s.id)}" type="button">إزالة صلاحية المالك</button> `:""):""}</tr>`).join(""):empty(own?7:4,X.root?'لا يوجد ملّاك نظام بعد. أضف من الأعلى واختر "👑 مالك النظام"، أو رقِّ مديراً من جدول المديرين.':'لا يوجد ملّاك نظام آخرون.')}</tbody></table></div></div>`:""}
  <div class="pan" style="margin-top:12px"><h3 style="margin:0 0 4px">🛡 المديرين (${M.length})</h3><p class="off" style="margin:0 0 8px;font-size:13px">صلاحيات كل موظف تُعدَّل من «🔐 الصلاحيات» في القائمة.</p><div class="tw"><table><thead><tr><th>الاسم</th><th>الكنية</th><th>البريد الإلكتروني</th><th>الحالة</th>${own?"<th>الإشعارات</th><th>كلمة المرور</th><th></th>":""}</tr></thead><tbody>
 ${M.length?M.map(s=>`<tr>${who(s)}${kc(s)}<td class="l" dir="ltr">${E(s.id)}</td><td>${st(s)}</td>${own?nc(s)+pwc(s)+acts(s,`${X.root?`<button class="bt s g" data-sf="tocoo" data-id="${E(s.id)}" type="button">👑 ترقية لمالك نظام</button> `:""}<button class="bt s" data-sf="toacc" data-id="${E(s.id)}" type="button">تحويل لمحاسب</button> `):""}</tr>`).join(""):empty(own?7:4,"لا يوجد مديرون بعد")}</tbody></table></div></div>
 <div class="pan" style="margin-top:12px"><h3 style="margin:0 0 4px">🧾 المحاسبين (${A.length})</h3><p class="off" style="margin:0 0 8px;font-size:13px">صلاحيات كل موظف تُعدَّل من «🔐 الصلاحيات» في القائمة.</p><div class="tw"><table><thead><tr><th>الاسم</th><th>الكنية</th><th>البريد الإلكتروني</th><th>الحالة</th>${own?"<th>الإشعارات</th><th>كلمة المرور</th><th></th>":""}</tr></thead><tbody>
 ${A.length?A.map(s=>`<tr>${who(s)}${kc(s)}<td class="l" dir="ltr">${E(s.id)}</td><td>${st(s)}</td>${own?nc(s)+pwc(s)+acts(s,`<button class="bt s" data-sf="ttl" data-id="${E(s.id)}" type="button">💼 تحديد منصب</button> <button class="bt s g" data-sf="toadm" data-id="${E(s.id)}" type="button">ترقية لمدير</button> `):""}</tr>`).join(""):empty(own?7:4,"لا يوجد محاسبون بعد")}</tbody></table></div></div>`;
}
// 🔐 جدول الصلاحيات (18 نوفمبر 2026، طلب محمد: "أي صلاحية حطها في الإعدادات في مكانها وأنا أختار أديها لمين، أنا أو مالك النظام").
// صف لكل موظف وعمود لكل صلاحية، والعلامة تُحفظ فوراً. قبل ذلك الخانات كانت في جدولي المديرين والمحاسبين فقط،
// فمهندس الصيانة ومدير المشتريات ومدير التسويق لم يكن لهم أي خانة (مثلاً «مراسلة الفروع» لمهندس الصيانة).
//   المدير يدخل كل الأقسام تلقائياً (خاناتها مقفولة ✓)، ومالك النظام له كل شيء، والمتابع يرى كل شيء ويعمل فقط فيما يُعلَّم له (v222).
//   من يعدّل: الأدمن ومالك النظام كل شيء (حساب مالك النظام للأدمن فقط)، والمدير الذي معه 🔑 يعدّل الأربعة الأولى للمحاسبين.
const PG=[["أقسام يدخلها",[["req","الطلبات"],["cus","العهدة"],["ce","تعديل العهدة"],["fl","السيارات والسائقون"],["gift","الهدايا: مشاهدة وتسوية"],["mt","الصيانة"],["po","أوامر الشراء"],["stk","تحليل المخزون"],["sv","مبيعات الفروع بالريال"],["sal","التنبيهات العاجلة"],["dc","يومية الفروع"]]],
 ["تارجت الفروع",[["tg","تحديد التارجت"],["tv","مشاهدة التارجت"]]],// 🎯 (v349)
 ["الحملات التسويقية",[["mk","فريق التسويق"],["mf","تحويلات المؤثرين"]]],// 📣 (v246) مدير التسويق (p.gm) يدير الحملات بحكم دوره
 ["خدمات الموظفين",[["hs","مشرف الفروع"],["hr","الموارد البشرية"],["hv","التأشيرات"],["hf","تصفية وصرف"]]],["تقييم الفروع",[["ev","تقييم الفروع"],["pn","قرارات الجزاء"]]],// 🧑‍💼 (v332)
 ["اعتماد واستلام",[["ga","اعتماد الهدايا"],["ma","اعتماد الصيانة"],["rcv","استلام الحاويات"]]],// 📤 (v473) ma
 ["الدردشة والتعميمات",[["cw","مراسلة الفروع"],["chat","الدردشة مفتوحة"],["an","إرسال التعميمات"]]],// 📢 (v351) an
 ["إدارة",[["pm","تعديل صلاحيات المحاسبين"]]]];
const SECK=["req","cus","fl","gift","mt","po"];
// 🔐 (v340، محمد: «شكله مش أحسن حاجة، ولو نزلت لتحت مش بشوف اسم الصلاحية») بدل الجدول العريض: عرضان بسيطان
//   «حسب الموظف»: قائمة الأشخاص + صلاحيات المختار بمجموعات ومفاتيح وشرح لكل صلاحية. «حسب الصلاحية»: اختر صلاحية فترى كل الأشخاص ومفاتيحهم.
//   الاسم المختار مثبّت أعلى اللوحة دائماً. القواعد والحفظ كما هما (data-sp2 / data-scw / data-snc). كلاسات pmx-، الحالة PX (لا تُحفظ).
const PD={req:"الطلبات الواردة من الفروع وتجهيزها، والورقة اليدوية",cus:"عهدة المستودع وعهدة الفروع ومراجعة المصروفات",ce:"حذف حركات عهدة المستودع وإقفال العهدة وترحيل الرصيد، وتُفتح معها «العهدة». تصحيح الافتتاحي وإعادة فتح الإقفال لمالك النظام فقط",fl:"الرحلات والسائقون والمشاوير وتعيين التوصيلات",gift:"مشاهدة الهدايا المعتمدة وتسويتها وتقاريرها، وتسوية «يوني فورم» بعد استلامه",mt:"بلاغات الصيانة: الاعتماد والجدولة والإصلاح",po:"إنشاء أوامر الشراء وتحديث مراحل الحاويات",stk:"المشاهدة والتحليل والإكسل. رفع الملفات للأدمن ومالك النظام",sv:"قيمة مبيعات الفروع بالريال في التقارير",sal:"يضع تنبيهاته العاجلة في تحليل المخزون ويصله إشعار على الموبايل. تحتاج صلاحية تحليل المخزون",dc:"مراجعة يوميات الفروع واعتمادها أو إرجاعها",tg:"يحدّد هدف مبيعات كل فرع شهرياً، ويرى المبيعات بالريال ونسب التحقيق",tv:"يرى تارجت الفروع ومبيعاتها بالريال ونسب التحقيق بلا تعديل",an:"يرسل تعميماً لكل الفروع والموظفين والسائقين، ويحذف تعميماته فقط",
 mk:"حملاته ومهامه المسندة إليه",mf:"تسجيل تحويلات المؤثرين (المالية)",hs:"الاعتماد الأول لطلبات الإجازات والسلف، واعتماد طلبات «يوني فورم»، ومعه التقييم والجزاء تلقائياً",hr:"تدقيق الطلبات وملفات الموظفين وتنفيذ قرارات الجزاء",hv:"إصدار تأشيرات الخروج والعودة",hf:"تصفية المستحقات وصرفها وأقساط السلف",ev:"تقييم الفرع ومديره وموظفيه بعد الزيارة",pn:"إصدار قرارات الجزاء على موظفي الفروع",ga:"اعتماد الهدايا والعينات أو رفضها",ma:"تعميد طلبات الصيانة التي يحوّلها مسؤول الصيانة، أو عدم تعميدها بسبب، فترجع إليه ليكمل",rcv:"تأكيد وصول الحاويات إلى المستودع",cw:"يرى الفروع في الدردشة ويراسلها ويظهر لها",chat:"إيقافها يقفل الدردشة كلها عن الموظف",pm:"مدير يعدّل الطلبات والعهدة والسيارات والهدايا للمحاسبين"};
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
 if(k==="chat")return co?au("مالك النظام"):sw(!(s.p&&s.p.nc===true),own,`data-snc="${id}"`);
 if(k==="cw")return vw?au("بحكم دوره"):sw(s.cw===true,own&&!(co&&!X.root),`data-scw="${id}"`);// حساب مالك النظام يعدّله الأدمن فقط
 const at=`data-sp2="${k}" data-id="${id}"`,lk=secDenyKey(k),lw=lk?"قسم خاص: يعدّلها مالك النظام فقط":"";// 🔒 قسم محجوب عني أو «خاص»
 // 👁 (v222) المتابع: يرى كل الأقسام، والقسم الذي يُعلَّم له يعمل فيه فعلاً. يمنحها الأدمن ومالك النظام فقط
 if(vw)return k==="pm"?na:sw(pOn(s,k),own&&!lk,at,lw);
 if(co)return au("مالك النظام");
 if(k==="pm")return adm?sw(!!s.p&&s.p.pm===true,own,at):na;
 if(adm&&k==="ma")return au("المدير يعمّد الصيانة بحكم دوره");// 📤 (v473)
 if(adm&&(SECK.includes(k)||k==="ce"))return au("المدير يدخل كل الأقسام");// ✏️ (v363) المدير يحذف ويقفل العهدة بحكم دوره
 return sw(pOn(s,k),!lk&&(own||(X.pm&&PM_KEYS.includes(k)&&!adm&&!(s.p&&s.p.gm)&&s.id!==me)),at,lw);
}
const PK=PG.reduce((a,gp)=>a.concat(gp[1].map(c=>c[0])),[]);
const pLab=k=>PG.reduce((a,gp)=>a||((gp[1].find(x=>x[0]===k)||[])[1]),"")||k;
// 💼 (v345، محمد: «كل منصب مربوط بصلاحياته») صلاحيات المنصب: cfg/ttl = {L:[{n: المنصب, p:[مفاتيح]}], at, by}، يكتبها الأدمن ومالك النظام.
// المنصب قالب فقط: الصلاحية الفعلية تبقى staff.p (والقواعد كما هي)، وتُطبَّق بضغطة بعد عرض الفرق. لا يشمل التحويلات البنكية (مالك النظام يفتحها بنفسه).
const TK=PK.filter(k=>k!=="chat"&&k!=="pm"),ACC_T="محاسب";
let TT=new Map(),TTR=false,TD=new Map();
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
async function tStore(){const L=[...TT].map(x=>({n:x[0],p:x[1].filter(k=>TK.indexOf(k)>=0)})).slice(0,60);await setDoc(doc(X.db,"cfg","ttl"),{L,at:Date.now(),by:String(X.me||"").slice(0,120)})}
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
const secNtf=(u,k)=>!u.vw&&(k==="po"?(u.root||u.adm||["rcv","po","req","cus","fl","gift"].some(x=>u.p[x]===true)):k==="gift"?["gm","ga","gift"].some(x=>u.p[x]===true):k==="mt"?(u.root||u.p.mt===true||u.p.ma===true):false);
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
async function add(){
 const e=f.e.trim().toLowerCase(),n=f.n.trim().slice(0,40);
 if(f.r==="co"&&!X.root){X.toast("تعيين مالك النظام للأدمن فقط");return}
  if(!EMAIL.test(e)||e.length>120||e.endsWith("@tasooma.app")){X.toast("اكتب بريداً إلكترونياً صحيحاً");return}
 if(!n){X.toast("اكتب اسم المحاسب");return}
 if(S.some(s=>s.id===e)){X.toast("هذا المحاسب مضاف بالفعل");return}
 // 💼 منصب جديد أو منصب أُضيف من قبل
 if((f.r==="pur"&&secDeny("po"))||(f.r==="mkt"&&secDeny("gift"))||(f.r==="eng"&&secDeny("mt"))){X.toast(LK_MSG);return}
 const cus=isCus();let ttl="";
 if(cus){ttl=tClean(f.r==="new"?f.t:f.r.slice(2));const te=tErr(ttl);if(te){X.toast(te);const el=g("sft");if(el)el.focus();return}ttl=f.r==="new"?(tAll().find(x=>tSameN(x,ttl))||ttl):ttl}
 busy=true;X.redraw();
 try{
  const a=makeFb("sec").auth;let pw=f.p.trim();
  // كلمة مرور مكتوبة: ننشئ الحساب بها، ولو البريد له حساب بالفعل نربطه بنفس كلمة المرور (لازم تكون كلمته الحالية)
  if(pw){
   try{await createUserWithEmailAndPassword(a,e,pw)}
   catch(x){if(x&&x.code==="auth/email-already-in-use"){try{await signInWithEmailAndPassword(a,e,pw)}catch(y){if(y&&(y.code==="auth/invalid-credential"||y.code==="auth/wrong-password"))throw {code:"x/exists-wrong-pw"};throw y}}else throw x}
   finally{try{await signOut(a)}catch(x){}}
  }
  // 🛟 (v239) محاولة سابقة عملت الحساب وفشلت قبل ملف الموظف: البريد «موجود» وكلمة المرور الجديدة غلط فكانت الإضافة بتقف للأبد.
  // دلوقتي (البريد مش موظف عندنا أصلاً) بنظبط كلمة المرور من السيرفر ونكمّل
  else{pw=genPw();try{await createUserWithEmailAndPassword(a,e,pw)}catch(x){if(x&&x.code==="auth/email-already-in-use"&&X.setPw)await X.setPw(e,pw);else throw x}finally{try{await signOut(a)}catch(x){}}}
  X.tmpPw[e]=pw;// 🔑 لا تُحفظ في القاعدة: تظهر في فتحة الصفحة هذه فقط
  const adm=f.r==="adm",vw=f.r==="view",mk=f.r==="mkt",eg=f.r==="eng",pu=f.r==="pur",co=f.r==="co"&&X.root===true,hx=HRR[f.r];
  // المتابع: من غير أي صلاحية تعديل (v = يشوف بس)
  await setDoc(doc(X.db,"staff",e),co?{name:n,enabled:true,admin:true,co:true,p:{}}:vw?{name:n,enabled:true,admin:false,v:true,p:{}}:mk?{name:n,enabled:true,admin:false,p:{gm:true}}:eg?{name:n,enabled:true,admin:false,cw:true,p:{mt:true}}:pu?{name:n,enabled:true,admin:false,p:{po:true}}:cus?Object.assign({name:n,enabled:true,admin:false,t:ttl,p:tP()},f.tp.cw?{cw:true}:{}):hx?Object.assign({name:n,enabled:true,admin:false,t:hx[1],p:tplP(hx[1])},tplCw(hx[1])):f.r==="acc"?Object.assign({name:n,enabled:true,admin:false,p:tplP(ACC_T)},tplCw(ACC_T)):{name:n,enabled:true,admin:adm,p:secDeny("cus")?{req:true,fl:true}:{req:true,cus:true,fl:true}});
  if(cus&&!tSaved(ttl))await tPut([[ttl,f.r==="new"?TK.filter(k=>f.tp[k]):tTpl(ttl)]]);// (v345) المنصب الجديد يُربط بما اخترته
  f={e:"",n:"",p:"",r:"acc",t:"",tp:{}};X.toast("تمت إضافة "+n+(co?" كمالك نظام (كل الصلاحيات)":vw?" كمتابع (للمشاهدة فقط)":mk?" كمدير تسويق (الهدايا فقط)":eg?" كمهندس صيانة (الصيانة فقط)":pu?" كمدير مشتريات (أوامر الشراء فقط)":cus?" بمنصب «"+ttl+"» — راجع الصلاحيات":hx?" بمنصب «"+hx[1]+"»":adm?" كمدير":" — راجع الصلاحيات"));
 }catch(x){if(!(window.uiAuthErr&&uiAuthErr(x,"الموظف")))X.toast(AERR(x))}
 busy=false;X.redraw();
}
async function click(e){
 const px=e.target.closest("[data-pmx]");if(px&&X){pmClick(px);return}
 const lk=e.target.closest("[data-lkc],[data-lkb],[data-lkon],[data-lkr]");if(lk&&X){lockClick(lk);return}
 const t=e.target.closest("[data-sf]");if(!t||!X)return;
 const a=t.dataset.sf,id=t.dataset.id,s=S.find(x=>x.id===id);
 if(!X.owner&&a!=="show"){X.toast("التعديل لمالك النظام فقط");return}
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
  document.addEventListener("input",e=>{if(e.target.id==="pmx-q"){PX.q=e.target.value;pmSearch();return}const k={sfe:"e",sfn:"n",sfp:"p",sft:"t"}[e.target.id];if(k)f[k]=e.target.value});
  document.addEventListener("change",async e=>{const t=e.target;if(!X||!t.dataset)return;
   if(t.id==="sfr"){const was=isCus();f.r=t.value;f.tp={};
    // منصب أُضيف من قبل: نبدأ بنفس أقسام من يشغله الآن (تظهر في الخانات قبل الإضافة)
    if(f.r.indexOf("t:")===0)tTpl(f.r.slice(2)).forEach(k=>{f.tp[k]=true});// (v345) من قالب المنصب
    {X.redraw();if(f.r==="new")setTimeout(()=>{const el=g("sft");if(el)el.focus()},260)}return}
   if(t.dataset.ttk){if(X.owner){const n=PX.t,L=tCur(n).slice(),k=t.dataset.ttk,i=L.indexOf(k);if(t.checked&&i<0)L.push(k);if(!t.checked&&i>=0)L.splice(i,1);if(t.checked&&k==="hs")["ev","pn"].forEach(x=>{if(L.indexOf(x)<0)L.push(x)});TD.set(n,L);X.redraw()}return}
   if(t.dataset.pmoff!==undefined){PX.off=t.checked;X.redraw();return}
   if(t.dataset.stp){if(X.owner)f.tp[t.dataset.stp]=t.checked;return}
   if(t.dataset.sp2&&secDenyKey(t.dataset.sp2)){t.checked=!t.checked;X.toast(LK_MSG);return}
   // الكنية: بتتحفظ أول ما تخلّص كتابة (وبتظهر للفروع في الدردشة لوحدها)
   if(t.dataset.sk&&X.owner){try{await updateDoc(doc(X.db,"staff",t.dataset.sk),{k:t.value.trim().slice(0,40)});X.toast("حُفظت الكنية")}catch(x){X.toast("تعذر الحفظ: "+(x&&x.code||x&&x.message))}return}
   if(t.dataset.scw&&X.owner){try{await updateDoc(doc(X.db,"staff",t.dataset.scw),{cw:t.checked});X.toast(t.checked?"💬 يستطيع مراسلة الفروع ويظهر لها":"لن يراسل الفروع ولن يظهر لها")}catch(x){X.toast("تعذر الحفظ: "+(x&&x.code||x&&x.message));X.redraw()}return}
   if(t.dataset.snc&&X.owner){const off=!t.checked,s=S.find(x=>x.id===t.dataset.snc);
    if(off&&!confirm(`قفل الدردشة لـ ${s&&s.name||""}؟\nلن يرى المحادثات ولا يستطيع المراسلة حتى تفتحها له مرة أخرى.`)){t.checked=true;return}
    try{await updateDoc(doc(X.db,"staff",t.dataset.snc),{"p.nc":off});X.toast(off?"🔒 أُقفلت الدردشة":"💬 فُتحت الدردشة")}catch(x){X.toast("تعذر الحفظ: "+(x&&x.code||x&&x.message));X.redraw()}return}
   if(!t.dataset.sp2||!(X.owner||(X.pm&&PM_KEYS.includes(t.dataset.sp2))))return;
   try{const k2=t.dataset.sp2,up={["p."+k2]:t.checked};/* ✏️ (v363) «تعديل العهدة» لا تعمل بلا «العهدة»: تُفتح معها، وإغلاق «العهدة» يغلقها */if(k2==="ce"&&t.checked)up["p.cus"]=true;if(k2==="cus"&&!t.checked&&X.owner&&S.some(x=>String(x.id)===t.dataset.id&&x.p&&x.p.ce===true))up["p.ce"]=false;await updateDoc(doc(X.db,"staff",t.dataset.id),up);X.toast("تم حفظ الصلاحية")}catch(x){X.toast("تعذر الحفظ: "+(x&&x.code||x&&x.message));X.redraw()}});
 }
 un.push(onSnapshot(collection(X.db,"staff"),sn=>{S=sn.docs.map(d=>({id:d.id,...d.data()}));SL=true;syncDir();if(X.tab()==="stf"&&!busy)X.redraw()},()=>X.toast("تعذر قراءة الموظفين. حدّث القواعد (Rules)")));
 if(X.owner)un.push(onSnapshot(doc(X.db,"cfg","ttl"),d=>{const v=d.exists()?d.data():{};TT=new Map();(Array.isArray(v.L)?v.L:[]).forEach(x=>{const n=tClean(x&&x.n);if(n&&Array.isArray(x.p))TT.set(n,x.p.filter(k=>TK.indexOf(k)>=0))});TTR=true;if(X&&X.tab()==="stf"&&!busy)X.redraw()},()=>{TTR=true}));// 💼 (v345)
 if(X.owner)un.push(onSnapshot(collection(X.db,"whdir"),sn=>{WD={};sn.docs.forEach(d=>{WD[d.id]=d.data()});syncDir()},()=>{}));
 // أجهزة الإشعارات (جوال/حاسوب) لكل واحد في المستودع
 if(X.owner)un.push(onSnapshot(query(collection(X.db,"push"),where("role","==","staff")),sn=>{DV={};sn.docs.forEach(d=>{const x=d.data(),k=String(x.email||"").toLowerCase();(DV[k]=DV[k]||[]).push({dv:x.dv||"",ts:x.ts||0})});if(X.tab()==="stf"&&!busy)X.redraw()},()=>{}));
}
export function stop(){un.forEach(x=>x());un=[];TT=new Map();TTR=false;TD=new Map();S=[];SL=false;WD=null;DV={};testing="";busy=false}
