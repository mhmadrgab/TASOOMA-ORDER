// الدردشة الخاص: نص + رسايل صوتية. كل محادثة بين طرفين بس، ومحدش غيرهم يقدر يشوفها (ولا حتى المالك والمديرين).
// الأطراف: الفروع (b-كود)، اللي في المستودع (w-إيميل)، السائقين (d-رقم). سائق مع سائق ممنوع (نوفمبر 2026).
//   فرع مع المستودع (الشكل القديم، زي ما هو):
// كل محادثة = فرع واحد + شخص واحد من المستودع (المالك أو مدير أو موظف طلبات). محدش غيرهم يقدر يشوفها، حتى المالك والمديرين
// (firestore.rules هي اللي بتمنع ده، مش الصفحة بس). الفرع بيختار يكلّم مين من قايمة الأسماء (whdir).
//   dm/{code}__{email}  = ملخّص: {br, brn, wh:إيميل الشخص, whn:اسمه, last:{by,n,t,ts,v}, lb, lw, rb, rw, nb, nw}
//                         lb/lw = آخر رسالة من الفرع/المستودع، rb/rw = قرا إلى إمتى، nb/nw = رسايل لم تُقرأ بعد عند الفرع/المستودع
//   dm/{cid}/msgs/{id}  = رسالة: {by:"br"|"wh", n:اسم اللي كتب, t?:النص, v?+d?:صوت ومدته بالثواني, ts, rq?:{id,no} بخصوص طلب, rd?:قُرئت إمتى}
//   dm/{cid}/aud/{id}   = الصوت نفسه {a: data URL}، بيتحمّل بس لما حد يدوس تشغيل (توفير قراءات)
//   whdir/{email}       = {n, k, r}: أسماء اللي في المستودع وكنيتهم (المالك بس بيكتبها، staff.js). ava/{email} = صورهم
//   كل شخص بيظهر باسمه وكنيته وصورته بس (من غير "مدير" أو "مالك النظام")
import {collection,doc,getDoc,getDocs,setDoc,updateDoc,deleteDoc,onSnapshot,query,where,orderBy,limit,writeBatch,increment,deleteField,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {initPres,stopPres,presOf,presTxt} from "./pres.js";
import {STYLE} from "./bchat-css.js";
import {scanLinks,checkLink,shortLink,WARN} from "./bclink.js";// 🔗 (v356) الروابط الآمنة
import {openPdf,readFile,fileErr,putParts,getParts,openBytes,fileLabel,extOf,fileSrc,attMs,FILE_RAM,FILE_ACCEPT} from "./att.js";// 📎 (v175) أي ملف مسموح حتى 100 ميجا (v331)، مقسوم على أجزاء// 🟢 متصل الآن / آخر ظهور
const LEN=1000,MAXS=60,MAXB=470000,PAGE=40,SEP="__";// نفس الحدود اللي في القواعد (supabase-002_rules.sql)
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=x=>Number.isFinite(+x)?+x:0;
const g=id=>document.getElementById(id);
const isMob=()=>/android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
const SILENT="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
const QUICK={b:["نحتاج بضاعة بشكل عاجل 🙏","أين طلبنا؟","حسناً، شكراً 👍"],w:["حسناً 👍","جارٍ التجهيز ⏳","سيصلكم اليوم 🚚","الصنف غير متوفر حالياً"],d:["في الطريق 🚚","وصلت ✅","سأتأخر قليلاً ⏳","حسناً 👍"]};
// المحادثات الجديدة (سواقين، موظفين مع بعض، فروع مع بعض): dm/{طرف1}__{طرف2} مترتبين = {ps:[الطرفين], nm:{طرف:اسمه}, last:{by:الطرف,...},
//   l0/l1 آخر رسالة من الطرف 0/1، r0/r1 قرا إلى إمتى، n0/n1 لا يزال ماقراش كام}، والرسائل by = الطرف. ddir/{drv1} = {n} أسماء السائقين
const QALL=new Set([].concat(...Object.values(QUICK)));// الردود السريعة تُترجم، أما ما يكتبه الناس فلا (data-notr)
const ROLE_O={v:0,admin:1,gm:1,owner:2,req:3};// ترتيب القايمة (مش بيظهر)
// 🏛 (v363، محمد: «الأقسام في الدردشة ملخبطة… أي حساب غير المستودع والفروع والسواقين تحت الإدارة. المستودع أنا ومعايا أحمد سعيد محاسب»)
//   الأقسام: 🏭 المستودع = ثابت: المالك الأصلي (whdir.r=owner) + أحمد سعيد فقط · الفروع · السائقون · 🏛 الإدارة = أي حساب آخر (كان قسم «الموظفين» s اتشال).
//   البريد لا يُكتب نصاً في ملف منشور: بصمة 53 بت (whH) والمقارنة بها. لتغيير أعضاء المستودع: بصمة بريده في WHF.
const MGMT=["admin","gm","v"];
const whH=s=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)};
const WHF=["1qlriyup2my"];// أحمد سعيد (المحاسب)
try{window.__tzWhF=e=>WHF.indexOf(whH(String(e||"").toLowerCase()))>=0}catch(e){}// (v366) لزر «قسم الدردشة» في الموظفين: المستودع ثابت
const WHC={};
const isWhE=e=>{e=String(e||"").toLowerCase();const d=DIR[e];if(d&&d.r==="owner")return true;if(WHC[e]==null)WHC[e]=WHF.indexOf(whH(e))>=0;return WHC[e]};
// عند الفرع: يظهر المستودع + الإدارة + من علّم المالك عليه «مراسلة الفروع» (w) — كما كان، الأقسام فقط تغيّرت
const brSee=e=>{const d=DIR[e];return !!d&&(isWhE(e)||d.w===true||MGMT.includes(d.r))};
// كل شخص في قسم واحد بس: b فرع (والشخص p تحته)، d سائق، g مجموعة، w المستودع، m الإدارة (أي حساب آخر)
// 🗂 (v365، محمد: «قسم الموارد البشرية يظهر تحت هذا القسم وقسم التسويق تحت هذا القسم… والباقي في قسم الإدارة») h = الموارد البشرية، k = التسويق (whdir.d من staff.js syncDir)
const kindOf=p=>{if(p[0]==="p")return "b";if(p[0]!=="w")return p[0];const e=String(pv(p)||"").toLowerCase();if(isWhE(e))return "w";const dd=(DIR[e]||{}).d;return dd==="hr"?"h":dd==="mk"?"k":"m"};
const KLB={w:"المستودع",m:"الإدارة",h:"الموارد البشرية",k:"التسويق"};
// CUR = المحادثة المفتوحة (cid). CTX = "بخصوص طلب" لكل محادثة، PEND = طلب مستني الفرع يختار يكلّم مين عنه. AVA = الصور
let PRT=0;
let X=null,SUMS={},SO={},SN={},SG={},UNG=null,DIR={},DDIR={},AVA={},FILT="",UNR=false,CUR=null,GEN=0,UNM=null,UNS=null,UNS2=null,UND=null,UNA=null,UNDD=null,MSGS=[],LIM=PAGE,DRAFT={},CTX={},PEND=null,REC=null,PLAY={id:null,au:null},busy=false,marking=false,first=true,keepTop=null,ROOT=null,Q="";
// ⚡ (v178) الرسم بالفرق: كل رسالة/سطر عنصر محفوظ بمفتاح، ولا يُعاد بناؤه إلا لو تغيّر (كانت المحادثة كلها تُبنى من جديد مع كل تحديث صغير
// فكان فيه تقطيع، وكل الفقاعات تعيد حركة الظهور). MC = عناصر الرسائل، LC = عناصر القائمة، SEENM = الرسائل اللي اترسمت قبل كده (الحركة للجديد بس)
const MC=new Map(),LC=new Map();let SEENM=new Set(),NEWB=0;
// 💬 الرد والتعديل: RPL[cid] = {id,n,t} الرد الجاهز للإرسال، EDT = {cid,id} الرسالة اللي بتتعدّل
const RPL={};let EDT=null;
// (v179) 🔍 البحث داخل المحادثة · ✍️ يكتب الآن · ↪️ التحويل · 📌 التثبيت
let SRCH={on:false,q:"",hits:[],i:-1},TCH=null,TCID=null,TYP={},TYT=0,TYLAST=0;
const EDIT_MS=15*6e4;// التعديل خلال 15 دقيقة (نفس القاعدة msg_edit_ok)
const AUD=new Map();let SCR={t:0,end:true,l:0};
// ⚡ (v269) رسائل لم تصل القاعدة بعد: تظهر فوراً في المحادثة. st: p جاري الإرسال · s أُرسلت (بانتظار ظهورها من القاعدة) · f لم تُرسل
let PQ=[],PCH=Promise.resolve(),TOEND=false,LERR=false;
/* 🎨 (v271) التنسيق في bchat-css.js */
// ---------- مساعدات ----------
const hm=t=>new Date(N(t)).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
const dayOf=t=>{const d=new Date(N(t)),n=new Date(),y=new Date(n.getTime()-864e5);return d.toDateString()===n.toDateString()?"اليوم":d.toDateString()===y.toDateString()?"أمس":d.toLocaleDateString("ar-EG-u-nu-latn",{weekday:"long",day:"numeric",month:"long"})};
// أيقونات (SVG) زي تطبيقات التواصل
const SV=(d,sw)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw||2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// (v178) أيقونات قائمة الرسالة (رسم بسيط بلون الكلام، بلا إيموجي حتى لا يحوّلها icons.js)
const IM={reply:SV('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),copy:SV('<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>'),
  edit:SV('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),del:SV('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>'),
  more:SV('<path d="m6 9 6 6 6-6"/>',2.4),ban:SV('<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>'),x:SV('<path d="M18 6 6 18M6 6l12 12"/>',2.4),info:SV('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  search:SV('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),fwd:SV('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5V20"/>'),
  pin:SV('<path d="M12 17v5"/><path d="M9 4h6l-1 5 3 3v2H7v-2l3-3z"/>'),unpin:SV('<path d="M12 17v5M3 3l18 18"/><path d="M9 4h6l-1 5 3 3v2H8"/>'),up:SV('<path d="m18 15-6-6-6 6"/>',2.4),dn:SV('<path d="m6 9 6 6 6-6"/>',2.4)};
const IC={
  send:`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>`,
  mic:`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 0 0-7 0v6A3.5 3.5 0 0 0 12 15zm6-3.5a1 1 0 1 0-2 0 4 4 0 0 1-8 0 1 1 0 1 0-2 0 6 6 0 0 0 5 5.9V20H8.5a1 1 0 1 0 0 2h7a1 1 0 1 0 0-2H13v-2.6a6 6 0 0 0 5-5.9z"/></svg>`,
  down:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  chat:`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.6 1.3 4.9 3.4 6.5L4.6 22l4.2-2.2c1 .3 2.1.4 3.2.4 5.5 0 10-3.9 10-8.6S17.5 3 12 3zm-4 10a1.3 1.3 0 1 1 0-2.6A1.3 1.3 0 0 1 8 13zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z"/></svg>`,
  trash:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="22" height="22"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>`,
  lock:`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="11" height="11"><path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zm-7-2a2 2 0 0 1 4 0v2h-4z"/></svg>`
};
// علامة الإرسال: ✓ وصلت، ✓✓ زرقا = اتقرت
const PCLK=`<svg class="pc" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.6V8l2.2 1.6"/></svg>`;
const tick=rd=>rd?`<svg class="tk rd" viewBox="0 0 18 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6l3.2 3.2L11 2M7.5 9.2 8.3 10 16.8 1.5"/></svg>`:`<svg class="tk" viewBox="0 0 18 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l3.2 3.2L14 2"/></svg>`;
// لون ثابت للصورة الرمزية حسب الاسم
const avc=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return "c"+(h%8)};
// الصورة الرمزية لأي طرف: صورته، أو أول حرف من اسمه، أو رقم الفرع، أو 🚚 للسائق
function avHtml(p,n,cls){if(isG(p))return `<span class="av ${avc(p)} avd${cls||""}">👥</span>`;const img=ph(p),t=p[0];if(img)return `<img class="av${cls||""}" src="${img}" alt="">`;
  const txt=t==="b"?E(pv(p)):t==="d"?"🚚":E([...String(n||"").replace(/^[^\p{L}\p{N}]+/u,"")][0]||"؟");
  return `<span class="av ${avc(p)}${t==="b"?" avb":t==="d"?" avd":""}${cls||""}">${txt}</span>`}
const when=t=>{if(!t)return "";const d=new Date(N(t)),n=new Date();return d.toDateString()===n.toDateString()?hm(t):Date.now()-N(t)<6*864e5?d.toLocaleDateString("ar-EG-u-nu-latn",{weekday:"short"}):d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit"})};
const mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
// الأطراف: b-كود الفرع / w-إيميل الشخص اللي في المستودع / d-رقم السائق. X.me = طرفي أنا
const T=()=>X.me[0];
const pv=p=>String(p).slice(2);
// 👥 (v216) p-{رقم} = شخص في فرع (موظف أو مدير الفرع). BP = ملفاتهم (المستودع فقط يقرؤها) ← اسمه ودوره وفرعه
const TB=()=>T()==="b"||T()==="p";
let BP={},UNBP=null;
const bpRole=v=>{const d=BP[v];return d?(d.r==="m"?"مدير الفرع":"موظف")+" · "+(X&&X.brn?X.brn(d.br):d.br):""};
const isOld=c=>/^\d{3}__/.test(c);// فرع مع المستودع: الشكل القديم {كود}__{إيميل}
// 👥 المجموعات (نوفمبر 2026): grp/{gid} = {name, ms:[الأعضاء], ad:[مديرين الجروب], by, ts, last, u:{مفتاح:لسه ماقراش كام}, r:{مفتاح:قرا لحد إمتى}, nm:{مفتاح:اسمه}}
//   الرسايل grp/{gid}/msgs والصوت aud والصور img. اسم المحادثة جوه الصفحة = "g_"+gid. المفتاح = الطرف من غير رموز (gk)
const isG=c=>/^g_/.test(String(c||""));
const gidOf=c=>String(c).slice(2);
const gk=p=>String(p).replace(/[^A-Za-z0-9]/g,"_");
// مكان الرسايل/الصوت/الصور للمحادثة دي (خاصة أو مجموعة)
const sub=(cid,s)=>isG(cid)?collection(X.db,"grp",gidOf(cid),s):collection(X.db,"dm",cid,s);
const subDoc=(cid,s,id)=>isG(cid)?doc(X.db,"grp",gidOf(cid),s,id):doc(X.db,"dm",cid,s,id);
// اسم المحادثة مع الطرف ده: فرع مع المستودع بالشكل القديم، والباقي {طرف}__{طرف} مترتبين
function cidFor(peer){if(isG(peer))return peer;const t=[T(),peer[0]].sort().join("");if(t==="bw"){const b=T()==="b"?X.me:peer,w=T()==="w"?X.me:peer;return pv(b)+SEP+pv(w)}return [X.me,peer].sort().join(SEP)}
function peerOf(c){if(isG(c))return c;if(isOld(c)){const i=c.indexOf(SEP);return T()==="b"?"w-"+c.slice(i+SEP.length):"b-"+c.slice(0,i)}const [a,b]=c.split(SEP);return a===X.me?b:a}
const oldBy=()=>T()==="b"?"br":"wh";// اسمي جوه المحادثات القديمة
const mine=(c,by)=>isOld(c)?by===oldBy():by===X.me;// (الجروب زي الجديدة: by = الطرف)
// صاحب الرسالة (كطرف): القديمة br/wh، الجديدة الطرف نفسه
const byParty=(c,by)=>isOld(c)?(by==="br"?"b-"+c.slice(0,c.indexOf(SEP)):"w-"+c.slice(c.indexOf(SEP)+SEP.length)):String(by||"");
function pname(p,c){const t=p[0],v=pv(p),s=c&&SUMS[c];
  if(isG(p)){const G=SUMS[p];return (G&&G.name)||"مجموعة"}
  if(t==="b")return X.brn(v)||v;
  if(t==="p"){const d=BP[v];return (d&&d.n)||(s&&s.nm&&s.nm[p])||("شخص "+v)}
  if(t==="d"){const d=DDIR[v];return (d&&d.n)||(s&&s.nm&&s.nm[p])||v}
  const d=DIR[v];return (d&&d.n)||(s&&(s.whn||(s.nm&&s.nm[p])))||v.split("@")[0]}
const pk=p=>p[0]==="w"?((DIR[pv(p)]||{}).k||""):"";
const ph=p=>p&&p[0]==="w"?AVA[pv(p)]||"":"";
// ✅ (v299) حساب موثّق: الأدمن ومالك النظام فقط (whdir.vf، والقواعد ترفض كتابته لغيرهما). STA = الحالة التي كتبها كل شخص (ava.st)
let STA={};
const VFSVG=`<svg class="tzvf" viewBox="0 0 24 24" role="img" aria-label="حساب موثّق"><title>حساب موثّق</title><path fill="#3d7cc9" d="M12 1.6l2.4 1.9 3-.3 1.2 2.8 2.8 1.2-.3 3L23 12l-1.9 2.4.3 3-2.8 1.2-1.2 2.8-3-.3L12 23l-2.4-1.9-3 .3-1.2-2.8-2.8-1.2.3-3L1 12l1.9-2.4-.3-3 2.8-1.2 1.2-2.8 3 .3z"/><path fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M7.6 12.3l3 3 5.8-6.2"/></svg>`;
const isVf=p=>!!p&&p[0]==="w"&&!!(DIR[pv(p)]&&DIR[pv(p)].vf===true);
const vb=p=>isVf(p)?VFSVG:"";
const stOf=p=>p&&p[0]==="w"?String(STA[pv(p)]||""):"";
// لا يزال ماقريتش كام في المحادثة دي
function unreadOf(s){if(!s)return 0;
  if(s._g){const u=N((s.u||{})[gk(X.me)]);return u||(s.last&&s.last.by!==X.me&&N(s.last.ts)>N((s.r||{})[gk(X.me)])?1:0)}
  if(s._old)return T()==="b"?(N(s.nb)||(N(s.lw)>N(s.rb)?1:0)):(N(s.nw)||(N(s.lb)>N(s.rw)?1:0));
  const i=s.ps.indexOf(X.me),o=1-i;return N(s["n"+i])||(N(s["l"+o])>N(s["r"+i])?1:0)}
// المستودع: كام محادثة بانتظار رد. الفرع والسائق: كام رسالة جديدة
export function unreadTotal(){if(!X)return 0;return Object.values(SUMS).reduce((a,s)=>a+(T()==="w"?(unreadOf(s)?1:0):unreadOf(s)),0)}
// زرار "كلّم ... عن الطلب ده" على كارت الطلب (cls = شكل الزرار في الصفحة)
export const rqBtn=(r,cls)=>X&&T()!=="d"?`<button class="${cls||"bcrqb"}" data-bcrq="${E(r.id)}" data-no="${E(r.no||"")}" data-br="${E(r.br==="001"&&r.tr&&r.tr.fr?r.tr.fr:(r.br||""))/* 🏭 (v248) تحويل إلى المستودع: المحادثة مع الفرع المُرسِل */}" type="button" title="محادثة خاصة بخصوص هذا الطلب">💬 ${TB()?"تواصل مع المستودع":"تواصل مع الفرع"}</button>`:"";
const modal=()=>T()!=="w";// الفرع والسائق: نافذة. المستودع: تبويب
const GRP={w:[["","الكل"],["w","🏭 المستودع"],["m","🏛 الإدارة"],["h","🧑‍💼 الموارد البشرية"],["k","📣 التسويق"],["g","👥 المجموعات"],["b","الفروع"],["d","السائقين"]],b:[["","الكل"],["w","🏭 المستودع"],["m","🏛 الإدارة"],["h","🧑‍💼 الموارد البشرية"],["k","📣 التسويق"],["g","👥 المجموعات"],["d","السائقين"],["b","الفروع"]],d:[["","الكل"],["w","🏭 المستودع"],["m","🏛 الإدارة"],["h","🧑‍💼 الموارد البشرية"],["k","📣 التسويق"],["g","👥 المجموعات"],["b","الفروع"]]};
// (v175) الزر صار مشبك مرفقات: صور وملفات معاً
const IMG_IC=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.4 11.1l-9.2 9.1a6 6 0 0 1-8.5-8.4l9.2-9.2a4 4 0 0 1 5.7 5.6l-9.2 9.2a2 2 0 0 1-2.9-2.8l8.5-8.5"/></svg>`;
// ---------- المحادثة نفسها (مشتركة بين اللوحة والفرع والسائق) ----------
function convHtml(){
  return `<div class="bch"><button class="bcback" data-bcback type="button" aria-label="رجوع">→</button><span id="bcav"></span><div><b id="bct"></b><small id="bcsub"></small><small id="bcst" data-notr dir="auto" hidden></small></div><button id="bcsrb" data-bcsearch type="button" aria-label="بحث في المحادثة" title="بحث في المحادثة">${IM.search}</button><button id="bccall" data-bccall type="button" aria-label="مكالمة صوتية" title="مكالمة صوتية" hidden>📞</button>${modal()?`<button data-bcclose type="button" aria-label="إغلاق">✕</button>`:""}</div>
  <div class="bcsb" id="bcsb" hidden><input id="bcsq" type="search" placeholder="ابحث في هذه المحادثة..." autocomplete="off" aria-label="بحث في المحادثة"><small id="bcsn"></small><button data-bcsnav="-1" type="button" aria-label="السابق">${IM.up}</button><button data-bcsnav="1" type="button" aria-label="التالي">${IM.dn}</button><button data-bcsx type="button" aria-label="إغلاق البحث">${IM.x}</button></div>
  <button class="bcpin" id="bcpin" data-bcpingo type="button" hidden></button>
  <div class="bcms" id="bcms"></div>
  <button class="bcdown" id="bcdown" data-bcdown type="button" aria-label="آخر رسالة" title="آخر رسالة" hidden>${IC.down}</button>
  <div class="bcrq" id="bcrq" hidden></div>
  <div class="bcrb" id="bcrb" hidden></div>
  <div class="bcq">${(QUICK[T()==="p"?"b":T()]||[]).map(q=>`<button data-bcq="${E(q)}" type="button">${E(q)}</button>`).join("")}</div>
  <div class="bcep" id="bcep" hidden data-noico></div>
  <div class="bcf" id="bcfoot"><button class="pic" id="bcemo" type="button" title="إيموجي وملصقات" aria-label="إيموجي وملصقات" data-noico>😊</button><button class="pic" id="bcpic" type="button" title="إرسال صورة أو ملف" aria-label="إرسال صورة أو ملف">${IMG_IC}</button><input type="file" id="bcfile" accept="${FILE_ACCEPT}" multiple hidden><textarea id="bcin" rows="1" maxlength="${LEN}" placeholder="اكتب رسالة..."></textarea><button class="mic" id="bcmic" type="button" title="رسالة صوتية" aria-label="رسالة صوتية">${IC.mic}</button><button id="bcsend" type="button" title="إرسال" aria-label="إرسال">${IC.send}</button></div>
  <div class="bcr2" id="bcrec" hidden><button class="x" data-bccancel type="button" title="إلغاء" aria-label="إلغاء">${IC.trash}</button><div class="pill"><span class="dot"></span><span class="tm" id="bcrt">0:00</span></div><button class="ok" data-bcstop type="button" title="إرسال" aria-label="إرسال">${IC.send}</button></div>`;
}
const emptyTxt=()=>`<div class="bcnone"><b>💬</b>اختر من القائمة لتبدأ محادثة<br><small>🔒 محادثاتك خاصة بك، لا يراها أحد غيرك</small></div>`;
function buildRoot(){
  const r=document.createElement("div");r.className="bcw"+(modal()?" one":"");
  r.innerHTML=`<aside class="bcl"><div class="bclh"><div><b>المحادثات</b><small id="bcpend">${modal()?"":"🔒 كل محادثة خاصة بين طرفيها فقط"}</small></div>${X.canGroup?`<button class="bcng" data-bcng type="button" title="مجموعة جديدة">👥 مجموعة جديدة</button>`:""}${modal()?`<button data-bcclose type="button" aria-label="إغلاق">✕</button>`:""}</div><button class="bcself" id="bcself" data-bcself type="button" aria-label="ملفي الشخصي"></button><div class="bcs"><div class="bcseg" role="group"><button type="button" data-bcu="0" class="${UNR?"":"on"}">الكل</button><button type="button" data-bcu="1" class="${UNR?"on":""}">غير المقروءة<b id="bcuc" hidden></b></button></div><input id="bcqs" type="search" placeholder="🔎 ابحث عن اسم أو فرع" autocomplete="off"><div class="bcfl">${(GRP[T()]||[]).filter(([k])=>!(T()==="w"&&k==="b"&&!X.canBr)).map(([k,l])=>`<button type="button" data-bcf="${k}" class="${FILT===k?"on":""}">${E(l)}</button>`).join("")}</div></div><div class="bcli"></div></aside><section class="bcv empty">${convHtml()}</section>`;
  wire(r);touchWire(r.querySelector("#bcms"));
  r.addEventListener("scroll",e=>{const t=e.target;if(t.id==="bcms"){SCR={...SCR,t:t.scrollTop,end:t.scrollHeight-t.scrollTop-t.clientHeight<90};paintDown()}else if(t.classList&&t.classList.contains("bcli"))SCR.l=t.scrollTop},true);
  r.querySelector("#bcms").innerHTML=modal()?"":emptyTxt();
  return r;
}
function wire(el){
  // 🔗 (v356) الرابط لا يُفتح مباشرة أبداً (ولا بالزر الأوسط أو Ctrl): نافذة تأكيد فيها الموقع الحقيقي
  // (v368) الزر الأوسط فقط: auxclick يأتي أيضاً مع الكليك اليمين (بعد قائمة الرسالة) فكانت نافذة الرابط تُفتح بدل القائمة عند الكليك اليمين على رابط
  el.addEventListener("auxclick",e=>{if(e.button!==1)return;const a=e.target.closest&&e.target.closest("a.bclk");if(a){e.preventDefault();linkAsk(a.dataset.bclk)}});
  el.addEventListener("click",e=>{
    const t=e.target;
    {const a=t.closest("a.bclk");if(a){e.preventDefault();e.stopPropagation();return void linkAsk(a.dataset.bclk)}}
    if(t.closest("[data-bcq]")){const i=g("bcin"),q=t.closest("[data-bcq]").dataset.bcq;i.value=i.value?i.value+" "+q:q;i.focus();grow();return}
    if(t.closest("[data-epx]"))return void emoOpen(null);
    if(t.closest("#bcemo"))return void emoOpen(EP?null:"e");
    if(EP&&t.closest("#bcms"))emoOpen(null);// الضغط على الرسائل يقفل اللوحة (مثل تطبيقات التواصل)
    if(t.closest("[data-ept]"))return void emoOpen(t.closest("[data-ept]").dataset.ept);
    if(t.closest("[data-emo]")){const e0=t.closest("[data-emo]").dataset.emo,i=g("bcin");if(!i||!CUR)return;const a0=typeof i.selectionStart==="number"?i.selectionStart:i.value.length,b0=typeof i.selectionEnd==="number"?i.selectionEnd:a0;
      if((i.value.length-(b0-a0)+e0.length)>LEN)return;i.value=i.value.slice(0,a0)+e0+i.value.slice(b0);try{i.selectionStart=i.selectionEnd=a0+e0.length}catch(x){}
      i.dispatchEvent(new Event("input",{bubbles:true}));emoUse(e0);if(!isMob())focusIn();return}
    if(t.closest("[data-stk]")){if(!CUR)return;const id=t.closest("[data-stk]").dataset.stk;if(!STKM.has(id))return;emoOpen(null);pendMsg(CUR,{sk:id});return}
    if(t.closest("#bcsend")){emoOpen(null);return void sendText()}
    if(t.closest("[data-bcretry]"))return void pendRetry(t.closest("[data-bcretry]").dataset.bcretry);
    if(t.closest("[data-bcdrop]"))return void pendDrop(t.closest("[data-bcdrop]").dataset.bcdrop,true);
    // (v178) قائمة الرسالة (زر الحاسوب)، الضغط على مقتطف الرد، وإلغاء الرد/التعديل
    if(t.closest("[data-bcmenu]")){const b=t.closest("[data-bcmenu]"),el=b.closest(".bcg[data-mid]");if(el){const r=b.getBoundingClientRect();openMenu(el.dataset.mid,{x:r.left+r.width/2})}return}
    if(t.closest("[data-rpgo]"))return void goTo(t.closest("[data-rpgo]").dataset.rpgo);
    if(t.closest("[data-bcsearch]"))return void searchOpen(!SRCH.on);
    if(t.closest("[data-bcsx]"))return void searchOpen(false);
    if(t.closest("[data-bcsnav]"))return void searchNav(+t.closest("[data-bcsnav]").dataset.bcsnav);
    if(t.closest("[data-bcpingo]")){const id=g("bcpin").dataset.id;if(id)goTo(id);return}
    if(t.closest("[data-bcbarx]")){if(EDT)cancelEdit();else if(CUR){delete RPL[CUR];paintBar()}focusIn();return}
    if(t.closest("#bcpic")){const f=g("bcfile");if(f){f.value="";f.click()}return}
    if(t.closest("[data-img]"))return void viewImg(t.closest("[data-img]").dataset.img);
    // (v177) الضغط على صورة الشخص في رأس المحادثة يعرضها كبيرة
    if(CUR&&!isG(CUR)&&t.closest(".bch")&&!t.closest("button"))return void profOpen(peerOf(CUR));
    {const a0=t.closest(".bcr .avw"),r0=a0&&a0.closest("[data-bcc]");if(r0&&!isG(r0.dataset.bcc))return void profOpen(r0.dataset.bcc)}
    if(t.closest("#bcav img.av")){const src=t.closest("#bcav img.av").getAttribute("src")||"";if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src))return;
      let v=g("bciv");if(!v){v=document.createElement("div");v.id="bciv";v.addEventListener("click",e=>{if(e.target===v||e.target.closest("[data-ivx]"))v.className=""});document.body.appendChild(v)}
      v.className="on";v.innerHTML=`<div class="iv-t"><b>${E(g("bct")?g("bct").textContent:"")}</b><button data-ivx type="button" aria-label="إغلاق">✕</button></div><img src="${src}" alt="" style="width:min(320px,80vw);height:auto;border-radius:50%">`;return}
    if(t.closest("[data-file]"))return void viewFile(t.closest("[data-file]").dataset.file);
    if(t.closest("[data-bcself]"))return void profOpen(X.me);
    if(t.closest("[data-bcng]"))return void groupForm(null);
    if(isG(CUR)&&t.closest(".bch")&&!t.closest("button"))return void groupInfo();
    if(t.closest("#bcmic"))return void startRec();
    if(t.closest("[data-bcstop]"))return void stopRec(false);
    if(t.closest("[data-bccancel]"))return void stopRec(true);
    if(t.closest("[data-play]"))return void play(t.closest("[data-play]").dataset.play);
    if(t.closest("[data-bcrqx]")){if(CUR)delete CTX[CUR];paintCtx();return}
    if(t.closest("[data-bcdown]")){const b=g("bcms");if(b)b.scrollTo({top:b.scrollHeight,behavior:"smooth"});return}
    if(t.closest("[data-bcmore]")){keepTop={h:g("bcms").scrollHeight,t:g("bcms").scrollTop};LIM+=PAGE;listen(GEN);return}
    if(t.closest("[data-bccall]")){if(CUR&&!isG(CUR)){const p=peerOf(CUR);dispatchEvent(new CustomEvent("tz-call-start",{detail:{to:p,name:pname(p,CUR)}}))}return}
    if(t.closest("[data-bcback]")){if(ROOT)ROOT.classList.remove("open");setCode(null);paintList();return}    if(t.closest("[data-bcclose]"))return void closeBr();
    const uq=t.closest("[data-bcu]");if(uq){UNR=uq.dataset.bcu==="1";el.querySelectorAll("[data-bcu]").forEach(b=>b.classList.toggle("on",b===uq));paintList();return}
    const f=t.closest("[data-bcf]");if(f){FILT=f.dataset.bcf;el.querySelectorAll("[data-bcf]").forEach(b=>b.classList.toggle("on",b.dataset.bcf===FILT));paintList();return}
    const r=t.closest("[data-bcc]");if(r){setCode(cidFor(r.dataset.bcc));if(ROOT)ROOT.classList.add("open");paintList();if(!isMob())setTimeout(()=>{const i=g("bcin");if(i)i.focus()},50)}
  });
  el.addEventListener("keydown",e=>{
    // الحاسوب: Enter يبعت و Shift+Enter سطر جديد. الجوال: Enter سطر جديد عادي
    if(e.target.id==="bcin"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!isMob()){e.preventDefault();sendText()}
    // (v178) Esc يلغي الرد/التعديل أولاً (قبل قفل النافذة)، والسهم ↑ في خانة فاضية = تعديل آخر رسالة لي
    if(e.target.id==="bcsq"&&(e.key==="Enter"||e.key==="Escape")){e.preventDefault();e.stopPropagation();if(e.key==="Escape")searchOpen(false);else searchNav(e.shiftKey?1:-1);return}
    if(e.key==="Escape"&&EP){e.preventDefault();e.stopPropagation();emoOpen(null);return}
    if(e.target.id==="bcin"&&e.key==="Escape"&&CUR&&(EDT||RPL[CUR])){e.preventDefault();e.stopPropagation();if(EDT)cancelEdit();else{delete RPL[CUR];paintBar()}}
    if(e.target.id==="bcin"&&e.key==="ArrowUp"&&!e.target.value&&!isMob()&&CUR){const m=[...MSGS].reverse().find(x=>mine(CUR,x.by)&&!x.x);if(m&&canEdit(m)){e.preventDefault();setEdit(m)}}
  });
  // 📋 (v357) لصق صورة أو سكرين شوت أو ملف (Ctrl+V): نافذة معاينة ثم إرسال. لو في الحافظة نص، اللصق العادي للنص
  el.addEventListener("paste",onPaste);
  el.addEventListener("change",e=>{if(e.target.id==="bcfile"&&e.target.files&&e.target.files.length)sendFiles([...e.target.files])});
  el.addEventListener("focusin",e=>{if(EP&&e.target.id==="bcin"&&isMob())emoOpen(null)});
  el.addEventListener("input",e=>{if(e.target.id==="bcin"){grow();if(CUR&&!EDT){DRAFT[CUR]=e.target.value;typingSend(!!e.target.value.trim())}}if(e.target.id==="bcsq")searchInput(e.target.value);if(e.target.id==="bcqs"){Q=e.target.value.trim().toLowerCase();paintList()}});
}
// خانة الكتابة بتكبر مع النص، والزرار بيتبدّل: 🎤 لما فاضية، وسهم الإرسال لما فيها كلام
// ⚡ (v178) كانت كل ضغطة حرف تعمل height=auto ثم تقيس = إعادة حساب شكل المحادثة كلها مع كل حرف (سبب التقل وقت الكتابة).
// دلوقتي: المتصفحات الحديثة تكبّر الخانة بنفسها (field-sizing:content)، والقديمة نقيس بس لما السطور ممكن تتغيّر.
const FSZ=(()=>{try{return !!(window.CSS&&CSS.supports&&CSS.supports("field-sizing","content"))}catch(e){return false}})();
let GLEN=0,GH=0;
function grow(){const t=g("bcin");if(!t)return;
  if(!FSZ){const L=t.value.length;
    if(L<GLEN||t.scrollHeight>t.clientHeight+1){t.style.height="auto";const h=Math.min(130,t.scrollHeight+2);t.style.height=h+"px";GH=h}
    else if(!L&&GH){t.style.height="";GH=0}
    GLEN=L}
  const f=g("bcfoot"),h=!!t.value.trim()||!!EDT;if(f&&f.classList.contains("has")!==h)f.classList.toggle("has",h)}
function paintDown(){const b=g("bcdown"),m=g("bcms");if(!b||!m)return;const far=!!CUR&&m.scrollHeight-m.scrollTop-m.clientHeight>=200;if(!far)NEWB=0;
  if(b.hidden===!far&&b.dataset.n===String(NEWB))return;b.hidden=!far;b.dataset.n=String(NEWB);b.innerHTML=IC.down+(NEWB?`<b>${NEWB}</b>`:"")}
// ⚡ (v368) العنصر يُكتب فقط لو تغيّر: رأس المحادثة كان يُعاد بناؤه (والصورة تُحمَّل من جديد) مع كل حضور/غياب لأي شخص وكل تحديث في أي محادثة
const setH=(el,h)=>{if(el&&el.__h!==h){el.innerHTML=h;el.__h=h}};
function paintHead(){
  const ti=g("bct");if(!ti)return;
  const av=g("bcav"),sb=g("bcsub"),sl=g("bcst");
  {const cb=g("bccall");if(cb)cb.hidden=!CUR||!window.__tzCall||isG(CUR)}
  paintPin();
  let hT="",hS="",hA="",st="";
  if(CUR){const p=peerOf(CUR),n=pname(p,CUR);hA=avHtml(p,n," sm");
    if(isG(CUR)){const G=SUMS[CUR]||{},ms=Array.isArray(G.ms)?G.ms:[];hT=`<bdi>${E(n)}</bdi>`;hS=typingTxt()||`👥 ${ms.length} عضو · اضغط لعرض الأعضاء`}
    else{const k=pk(p),kind=p[0]==="d"?"سائق":p[0]==="b"?"فرع":p[0]==="p"?(bpRole(pv(p))||"فرع"):"";
      hT=`<bdi${p[0]==="b"?' dir="ltr"':""}>${E(n)}</bdi>${vb(p)}`;
      // 🟢 متصل الآن / آخر ظهور (لو مفيش معلومة: "محادثة خاصة" زي الأول)
      const pr=presTxt(p),on=pr&&presOf(p).on;
      hS=typingTxt()||`${k?E(k)+" · ":kind?E(kind)+" · ":""}${pr?`<span class="${on?"bcpr":""}">${on?"🟢 ":""}${E(pr)}</span>`:`${IC.lock} محادثة خاصة بينكما فقط`}`;
      // 💬 (v368، محمد: «تحت متصل تظهر الحالة اللي الشخص كاتبها لنفسه») سطر ثالث تحت الاسم والظهور: ava.st كما كتبها صاحبها (نص فقط، data-notr، ويُقطع بـ… لو طويل)
      st=stOf(p)}}
  setH(ti,hT);setH(sb,hS);if(av)setH(av,hA);
  if(sl){if(sl.textContent!==st)sl.textContent=st;if(sl.title!==st)sl.title=st;if(sl.hidden!==!st)sl.hidden=!st}
}
function paintCtx(){const b=g("bcrq");if(!b)return;const c=CUR&&CTX[CUR];b.hidden=!c;if(c)b.innerHTML=`<span>📦 بخصوص طلب <bdi dir="ltr">${E(c.no)}</bdi></span><button data-bcrqx type="button" aria-label="أزل">✕</button>`}
function paintPend(){const p=g("bcpend");if(p)p.innerHTML=PEND?`📦 بخصوص طلب <bdi dir="ltr">${E(PEND.no)}</bdi> — اختر من تريد محادثته`:"اختر من تريد محادثته · 🔒 كل محادثة خاصة"}
// كل تغيير في المحادثة المفتوحة: نقفل السماع القديم ونبدأ جديد. GEN بيتأكد إن أي رد متأخر من محادثة تانية يتجاهل (لا يوجد تداخل)
function emoOpen(k){EP=k||null;const p=g("bcep"),b=g("bcemo");if(!p)return;p.hidden=!EP;if(b)b.classList.toggle("on",!!EP);if(!EP){p.innerHTML="";return}
  if(isMob()){const i=g("bcin");if(i&&document.activeElement===i)i.blur()}
  const rec=emoRec(),tabs=`<div class="bcept"><button type="button" class="bcepx" data-epx aria-label="إغلاق" title="إغلاق">✕</button><button type="button" data-ept="e" class="${EP==="e"?"on":""}">😊 الإيموجي</button><button type="button" data-ept="s" class="${EP==="s"?"on":""}">🎨 الملصقات</button></div>`;
  const body=EP==="s"?`<div class="bceps">${STK.map(s=>`<button type="button" data-stk="${s[0]}" aria-label="${E(s[2])}">${skHtml(s[0])}</button>`).join("")}</div>`
    :EMO.map(([ic,nm,s])=>{const L=ic==="⭐"?rec:emoList(s);if(!L.length)return "";return `<div class="bcepg"><small>${ic==="⭐"?"المستخدمة مؤخراً":E(nm)}</small><div>${L.map(e=>`<button type="button" data-emo="${e}">${e}</button>`).join("")}</div></div>`}).join("");
  p.innerHTML=tabs+`<div class="bcepb">${body}</div>`;const m=g("bcms");if(m&&SCR.end)m.scrollTop=m.scrollHeight}
function setCode(cid){
  if(CUR===cid)return;
  stopRec(true);stopPlay();emoOpen(null);
  if(UNM){UNM();UNM=null}
  closeMenu();if(EDT){const i0=g("bcin");if(i0&&EDT.cid===CUR)DRAFT[CUR]=EDT.draft||"";EDT=null}
  if(SRCH.on)searchOpen(false);typingSend(false);
  CUR=cid;GEN++;MSGS=[];LIM=PAGE;keepTop=null;SCR.end=true;SEENM=new Set();NEWB=0;typingJoin(cid);
  if(cid&&PEND){CTX[cid]=PEND;PEND=null;paintPend()}
  const v=ROOT&&ROOT.querySelector(".bcv");if(v)v.classList.toggle("empty",!cid);
  if(!g("bcms"))return;
  const i=g("bcin");if(i){i.value=cid?DRAFT[cid]||"":"";grow()}
  paintHead();paintCtx();paintBar();
  if(!cid){g("bcms").innerHTML=modal()?"":emptyTxt();return}
  g("bcms").innerHTML=`<div class="bcmt">⏳ لحظة...</div>`;
  listen(GEN);
}
function listen(my){
  if(UNM){UNM();UNM=null}
  const cid=CUR;if(!cid)return;
  UNM=onSnapshot(query(sub(cid,"msgs"),orderBy("ts","desc"),limit(LIM)),sn=>{
    if(my!==GEN||cid!==CUR)return;
    MSGS=sn.docs.map(d=>({id:d.id,...d.data()})).filter(m=>m&&typeof m.by==="string").sort((a,b)=>N(a.ts)-N(b.ts));LERR=false;
    if(PQ.length){const ids=new Set(MSGS.map(m=>m.id));PQ=PQ.filter(p=>!(p.cid===cid&&ids.has(p.id)))}
    paintMsgs();markRead();
  },e=>{if(my!==GEN||!g("bcms"))return;
    // محادثة جديدة لا يزال مااتعملتش (لا يوجد ولا رسالة): مش غلط
    if(e&&e.code==="permission-denied"&&!SUMS[cid]){MSGS=[];LERR=true;paintMsgs();return}
    g("bcms").innerHTML=`<div class="bcmt">⚠️ تعذر تحميل الرسائل${e&&e.code==="permission-denied"?" (غير مسموح)":"، تأكد من الإنترنت"}</div>`});
}
// قُرئت إمتى: لو نفس يوم الإرسال الساعة بس، غير كده اليوم أيضاً
const rdAt=(rd,ts)=>new Date(N(rd)).toDateString()===new Date(N(ts)).toDateString()?hm(rd):when(rd)+" "+hm(rd);
function whoHtml(ap,m){
  if(ap[0]==="w"){const img=ph(ap),k=pk(ap),n=(DIR[pv(ap)]&&DIR[pv(ap)].n)||m.n||"المستودع";return `${img?`<img src="${img}" alt="">`:""}${E(n)}${vb(ap)}${k?` · ${E(k)}`:""}`}
  if(ap[0]==="b")return `${m.n?E(m.n)+" · ":""}فرع <bdi dir="ltr">${E(X.brn(pv(ap))||pv(ap))}</bdi>`;
  return `🚚 ${E(m.n||pname(ap))}`;
}
// ⚡ (v178) يرتّب عناصر الصندوق حسب items=[{k,h}] ويعيد استخدام العنصر اللي ماتغيّرش (cache: مفتاح ← {h, el})
const TPL=document.createElement("template");
function patch(box,items,cache){
  const keep=new Set();
  const els=items.map(it=>{keep.add(it.k);let c=cache.get(it.k);
    if(!c||c.h!==it.h){TPL.innerHTML=it.h;const el=TPL.content.firstElementChild;if(!el)return null;c={h:it.h,el};cache.set(it.k,c)}
    return c.el}).filter(Boolean);
  let cur=box.firstChild;
  for(const el of els){if(el===cur)cur=cur.nextSibling;else box.insertBefore(el,cur)}
  while(cur){const n=cur.nextSibling;box.removeChild(cur);cur=n}
  if(cache.size>keep.size+200)for(const k of [...cache.keys()])if(!keep.has(k))cache.delete(k);
}
// 🔍 (v179) إبراز كلمة البحث: النص يُقسَّم على الكلمة (بلا فرق حروف كبيرة/صغيرة) وكل جزء يمر بـ E()، فلا HTML من النص أبداً
const escH=s=>{s=String(s==null?"":s);const q=SRCH.on?SRCH.q:"";if(!q)return E(s);const L=s.toLowerCase(),ql=q.toLowerCase();let o="",i=0,j;
  while((j=L.indexOf(ql,i))>=0){o+=E(s.slice(i,j))+"<mark>"+E(s.slice(j,j+q.length))+"</mark>";i=j+q.length}return o+E(s.slice(i))};
// 🔗 (v356) النص مع الروابط: كل جزء نصي يمر بـ escH، والرابط href مُسلسل من URL ثم E()، والنص الظاهر escH. الفتح بنافذة تأكيد فقط
const linkH=s=>{s=String(s==null?"":s);const P=scanLinks(s);if(P.length===1&&P[0].t!=null)return escH(s);let o="";
  for(const x of P){if(x.t!=null){o+=escH(x.t);continue}const u=x.u;
    o+=`<a class="bclk${u.w.length?" bclkw":""}" href="${E(u.href)}" target="_blank" rel="noopener noreferrer nofollow" referrerpolicy="no-referrer" draggable="false" dir="ltr" data-bclk="${E(u.raw)}">${escH(shortLink(u.raw))}</a>`}
  return o};
const hitOf=m=>{const q=SRCH.q.toLowerCase();if(!q||!m||m.x)return false;return [m.t,m.fn].some(v=>typeof v==="string"&&v.toLowerCase().indexOf(q)>=0)};
// مقتطف الرسالة (للرد وللملخّص)
// 🎨 (v304) ملصقات المنصة (تصميمها خاص بتاسومة): الرسالة {sk: رقم الملصق}. القواعد تقبل أي رقم [a-z0-9]{1,16} والعرض من هذه القائمة فقط
const STK=[["ok","✅","تم","#6f7d45"],["thanks","🙏","شكراً جزيلاً","#8a5a83"],["hello","👋","السلام عليكم","#1c4f86"],["morning","☀️","صباح الخير","#d99a1c"],["evening","🌙","مساء الخير","#1c4f86"],
  ["wait","⏳","لحظة من فضلك","#74687a"],["onway","🚚","في الطريق","#0f5357"],["arrived","📦","وصل الطلب","#8a5a00"],["recv","🤝","تم الاستلام","#6f7d45"],["urgent","⚠️","عاجل","#c4362b"],
  ["great","👏","ممتاز","#8a5a00"],["noted","📝","تمت الملاحظة","#74687a"],["sorry","🙏","نعتذر عن التأخير","#8a5a83"],["call","📞","سأتصل بك","#1c4f86"],["star","🌟","عمل رائع","#b8720f"],["heart","❤️","شكراً لكم","#8a2218"]];
const STKM=new Map(STK.map(s=>[s[0],s]));
const skHtml=(id,big)=>{const s=STKM.get(String(id||""));if(!s)return `<span class="bcsk unk" data-noico>🎨<i>ملصق</i></span>`;return `<span class="bcsk${big?" big":""}" data-noico style="--sk:${s[3]}"><b>${s[1]}</b><i>${E(s[2])}</i></span>`};
const skTxt=id=>{const s=STKM.get(String(id||""));return "🎨 "+(s?s[2]:"ملصق")};
// 😊 (v304) الإيموجي: مجموعات + آخر ما استُعمل (على الجهاز)
const EMO=[["⭐","",""],["😊","وجوه","😀😃😄😁😆😅😂🤣😊😇🙂😉😌😍🥰😘😋😎🤩🥳🤗🤔🤨😐😑😶🙄😏😴😪😮😲🥺😢😭😤😠😡🤯😳😱😓🤒🤕😷🤝"],
  ["👍","أيدٍ","👍👎👏🙌🙏🤲👋✋👌✌️🤞🤟💪☝️👆👇👈👉✍️🫡"],["❤️","قلوب","❤️🧡💛💚💙💜🤎🖤🤍💔💕💖💯✨🔥🎉🎊🎁🌹"],
  ["📦","العمل","📦🚚🚛🏭🏬🏪🛒🧾📋📝📌📎📞📱💻🖨️🔑🔒⏰⏳📅✅☑️❌⚠️❓❗🔔💰💳📈📉🔧🧹"],["☕","أخرى","☕🍵🍽️🍰🌙☀️🌤️🌧️🕌🤲🇸🇦🏆🎯🚀💡"]];
// \u064A\u0642\u0633\u0651\u0645 \u0627\u0644\u0646\u0635 \u0625\u0644\u0649 \u0625\u064A\u0645\u0648\u062C\u064A \u0643\u0627\u0645\u0644\u0629 (\u0645\u0639 \u200D \u0648\uFE0F \u0648\u0644\u0648\u0646 \u0627\u0644\u0628\u0634\u0631\u0629 \u0648\u0627\u0644\u0623\u0639\u0644\u0627\u0645) \u0628\u0644\u0627 \u062E\u0635\u0627\u0626\u0635 Unicode \u062D\u062F\u064A\u062B\u0629 (\u0627\u0644\u062C\u0648\u0627\u0644\u0627\u062A \u0627\u0644\u0642\u062F\u064A\u0645\u0629)
const isEmoCp=c=>(c>=0x1F000&&c<=0x1FAFF)||(c>=0x2600&&c<=0x27BF)||(c>=0x2B00&&c<=0x2BFF)||(c>=0x2190&&c<=0x21FF)||(c>=0x2300&&c<=0x23FF)||(c>=0x2900&&c<=0x297F)||c===0x3030||c===0x303D||c===0x3297||c===0x3299||c===0xA9||c===0xAE||c===0x203C||c===0x2049||c===0x2122||c===0x2139||c===0x24C2;
const emoList=s=>{const o=[];let cur="",join=false,ri=false;
  for(const ch of Array.from(String(s||""))){const c=ch.codePointAt(0);
    if(c===0xFE0F||(c>=0x1F3FB&&c<=0x1F3FF)||c===0x20E3){if(cur)cur+=ch;continue}
    if(c===0x200D){if(cur){cur+=ch;join=true}continue}
    const isRi=c>=0x1F1E6&&c<=0x1F1FF;
    if(!isEmoCp(c)){if(cur)o.push(cur);cur="";join=false;ri=false;continue}
    if(cur&&(join||(isRi&&ri))){cur+=ch;join=false;ri=false;continue}
    if(cur)o.push(cur);cur=ch;ri=isRi;join=false}
  if(cur)o.push(cur);return o};
const emoRec=()=>{try{const a=JSON.parse(localStorage.getItem("bc_emo_r")||"[]");return Array.isArray(a)?a.filter(x=>typeof x==="string").slice(0,24):[]}catch(e){return[]}};
const emoUse=e=>{try{const a=[e].concat(emoRec().filter(x=>x!==e)).slice(0,24);localStorage.setItem("bc_emo_r",JSON.stringify(a))}catch(x){}};
// رسالة كلها إيموجي (حتى 3): تظهر كبيرة بلا فقاعة، مثل تطبيقات التواصل
const bigEmo=t=>{t=String(t||"").replace(/\s/g,"");if(!t||t.length>40)return false;const L=emoList(t);return L.length>=1&&L.length<=3&&L.join("")===t};
let EP=null;// لوحة الإيموجي: null مقفولة، "e" إيموجي، "s" ملصقات
const snip=m=>!m?"":m.sk?skTxt(m.sk):m.x?"رسالة محذوفة":m.v?"🎤 رسالة صوتية":m.f?"📄 "+String(m.fn||"ملف"):m.img?"📷 "+String(m.t||"صورة"):String(m.t||"");
const canEdit=m=>!!m&&!m.x&&typeof m.t==="string"&&!m.img&&!m.v&&!m.f&&Date.now()-N(m.ts)<EDIT_MS-20000;
function readByOther(m){if(!m||!CUR)return true;if(!isG(CUR))return !!m.rd;const G=SUMS[CUR]||{},ms=Array.isArray(G.ms)?G.ms:[];return ms.some(p=>p!==m.by&&N((G.r||{})[gk(p)])>=N(m.ts))}
function paintMsgs(){
  const box=g("bcms");if(!box||!CUR)return;
  const atEnd=box.scrollHeight-box.scrollTop-box.clientHeight<90,firstPaint=!box.querySelector(".bcg,.bcmt.ok");
  const I=[];if(MSGS.length>=LIM)I.push({k:"more",h:`<button class="bcmore" data-bcmore type="button">⬆ رسائل أقدم</button>`});
  let d="",prev=null,added=0;const NEWIDS=[];
  // ⚡ (v269) رسائلي التي لم تظهر من القاعدة بعد
  const myBy=isOld(CUR)?oldBy():X.me,myN=String(X.name()||"").trim().slice(0,60);
  // (v368) أُرسلت فعلاً لكنها أقدم من الرسائل المعروضة (وصلت بعدها 40 رسالة): لا تظهر في آخر المحادثة كأنها جديدة. والباقي بترتيب الوقت لا في الآخر دائماً
  const PN=PQ.filter(p=>p.cid===CUR&&!MSGS.some(x=>x.id===p.id)&&!(p.st==="s"&&MSGS.length>=LIM&&N(p.ts)<N(MSGS[0].ts))).map(p=>({id:p.id,by:myBy,n:myN,ts:p.ts,...p.m,_p:p.st,_w:p.why||""})),ALL=PN.length?MSGS.concat(PN).sort((a,b)=>N(a.ts)-N(b.ts)):MSGS;
  const lastMe=[...ALL].reverse().find(m=>mine(CUR,m.by));
  const grp=isG(CUR),G=grp?SUMS[CUR]||{}:null,gms=grp&&Array.isArray(G.ms)?G.ms:[];
  // الجروب: كام عضو قرا الرسالة (من r في ملخّص الجروب)
  const readN=m=>gms.filter(p=>p!==m.by&&N((G.r||{})[gk(p)])>=N(m.ts)).length;
  if(!ALL.length)I.push({k:"empty",h:grp?`<div class="bcmt ok"><b>👥</b>لا توجد رسائل في المجموعة بعد.<br>اكتب أول رسالة، أو أرسل صورة 📷 أو رسالة صوتية 🎤.<br><small>🔒 لا يرى الرسائل إلا أعضاء الجروب (${gms.length})</small></div>`:`<div class="bcmt ok"><b>👋</b>لا توجد رسائل بعد.<br>اكتب لـ ${E(pname(peerOf(CUR),CUR))} أي شيء، أو اضغط 🎤 وسجّل رسالة صوتية.<br><small>🔒 الرسائل هنا لا يراها أحد غيركم</small></div>`});
  ALL.forEach(m=>{const dd=dayOf(m.ts);if(dd!==d){d=dd;prev=null;I.push({k:"d:"+m.id,h:`<div class="bcday">${E(dd)}</div>`})}
    // (v368) «رسائل أقدم» (keepTop): الرسائل القديمة لا تُحسب جديدة ولا تتحرك كلها مرة واحدة
    const me=mine(CUR,m.by),isNew=!firstPaint&&!SEENM.has(m.id);if(isNew){SEENM.add(m.id);if(!keepTop){added++;NEWIDS.push(m.id)}}
    // رسايل ورا بعض من نفس الشخص خلال 5 دقايق = مجموعة واحدة (من غير اسم ولا ذيل)، زي تطبيقات التواصل
    const cont=!!prev&&prev.by===m.by&&String(prev.n||"")===String(m.n||"")&&N(m.ts)-N(prev.ts)<5*6e4&&!(m.rq&&m.rq.no);prev=m;
    // 🚫 (v178) رسالة حذفها صاحبها قبل أن تُقرأ
    if(m.x){const who=!me&&!cont?`<i>${whoHtml(byParty(CUR,m.by),m)}</i>`:"";
      I.push({k:"m:"+m.id,h:`<div class="bcg del ${me?"me":"ot"}${cont?" cont":""}" data-mid="${E(m.id)}">${who}<span class="bcx">${IM.ban}${me?"حذفتَ هذه الرسالة":"حُذفت هذه الرسالة"}</span><small>${hm(m.ts)}</small></div>`});return}
    // ↩️ (v178) مقتطف الرسالة اللي بيرد عليها
    const rpq=m.rp&&m.rp.id?(()=>{const o=MSGS.find(x=>x.id===m.rp.id),rn=o?(mine(CUR,o.by)?"أنت":whoName(byParty(CUR,o.by),o)):(m.rp.n||"");return `<button class="bcrp" data-rpgo="${E(m.rp.id)}" type="button"><b data-notr>${E(rn)}</b><span data-notr>${E(o?snip(o):m.rp.t)}</span></button>`})():"";
    // gone: السيرفر مسح الصوت بعد 30 يوم (علشان مساحة Firebase المجانية)
    const body=m.sk?skHtml(m.sk):m.v&&m.gone?`<div class="bcgone">🎤 رسالة صوتية (${mmss(m.d)}) · حُذفت تلقائياً بعد 30 يوماً</div>`:m.v?`<div class="bcvo"><button data-play="${E(m.id)}" type="button" aria-label="تشغيل">${PLAY.id===m.id?"⏸":"▶"}</button><span class="bar"><b id="bcpb-${E(m.id)}"></b></span><span class="du">${mmss(m.d)}</span></div>`
      // صورة: المصغّرة جوه الرسالة، والأصلية بجودة عالية بتتحمّل لما يدوس عليها
      :m.f?`<button class="bcfile" data-file="${E(m.id)}" type="button" aria-label="فتح الملف"><i>📄</i><span><b data-notr>${escH(m.fn||"ملف.pdf")}</b><small data-notr>${E(m.fp?fileLabel(m.fn):"PDF")} · ${kbs(m.fs)}</small></span></button>`
      :m.img?`<button class="bcimg" data-img="${E(m.id)}" type="button" aria-label="فتح الصورة" style="aspect-ratio:${N(m.w)||4}/${N(m.h)||3}">${/^data:image\/jpeg;base64,/.test(m.th||"")?`<img src="${m.th}" alt="">`:"📷"}</button>${m.t?`<span class="bcx" data-notr>${linkH(m.t)}</span>`:""}`
      :QALL.has(m.t)?`<span class="bcx">${escH(m.t)}</span>`:`<span class="bcx" data-notr>${linkH(m.t||"")}</span>`;
    const rq=m.rq&&m.rq.no?`<span class="rqt">📦 بخصوص طلب <bdi dir="ltr">${E(m.rq.no)}</bdi></span>`:"";
    // اسم اللي كتب (للطرف التاني بس، وأول المجموعة) + الوقت + علامة القراءة لرسايلي (والوقت بالظبط لما تقف عليها)
    const who=!me&&!cont?`<i>${whoHtml(byParty(CUR,m.by),m)}</i>`:"";
    const rn=grp&&me?readN(m):0,allRd=grp?rn>=gms.length-1&&gms.length>1:!!m.rd;
    const rdT=me?(grp?`قرأها ${rn} من ${Math.max(0,gms.length-1)}`:m.rd?`قُرئت ${rdAt(m.rd,m.ts)}`:"لم تُقرأ بعد"):"";
    I.push({k:"m:"+m.id,h:`<div class="bcg ${me?"me":"ot"}${cont?" cont":""}${m.img?" pic":""}${m.sk?" stk":!m.img&&!m.v&&!m.f&&bigEmo(m.t)?" emo":""}${m._p==="p"?" pend":m._p==="f"?" fail":""}" data-mid="${E(m.id)}">${who}${m.fw?`<span class="bcfwd">${IM.fwd}محوَّلة</span>`:""}${rq}${rpq}${body}<small${rdT?` title="${E(rdT)}"`:""}>${m.ed?`<span class="bced">معدّلة</span>`:""}${hm(m.ts)}${me?(m._p==="p"?PCLK:m._p==="f"?"":tick(allRd)):""}</small><span class="bcsw">${IM.reply}</span><button class="bcmb" data-bcmenu type="button" aria-label="خيارات الرسالة" tabindex="-1">${IM.more}</button></div>`});
    // تحت آخر رسالة ليا: "قُرئت الساعة كام" (زي "Seen" في تطبيقات التواصل)، وفي الجروب "قرأها كام من كام"
    if(m._p==="f")I.push({k:"f:"+m.id,h:`<div class="bcfail"><span>⚠️ ${m._w==="denied"?"غير مسموح بالإرسال في هذه المحادثة":m._w==="offline"?"لم تُرسل: لا يوجد اتصال بالإنترنت":"لم تُرسل الرسالة"}</span><button data-bcretry="${E(m.id)}" type="button">إعادة المحاولة</button><button class="x" data-bcdrop="${E(m.id)}" type="button">حذف</button></div>`});
    if(m===lastMe&&m===ALL[ALL.length-1]&&m._p!=="p"&&m._p!=="f")I.push({k:"seen",h:`<div class="bcseen">${grp?`${tick(allRd)} 👁 قرأها ${rn} من ${Math.max(0,gms.length-1)}`:m.rd?`${tick(1)} قُرئت ${rdAt(m.rd,m.ts)}`:`${tick(0)} لم تُقرأ بعد`}</div>`})});
  if(firstPaint){SEENM=new Set(ALL.map(m=>m.id));MC.clear();box.textContent=""}
  patch(box,I,MC);
  // حركة الظهور للرسائل الجديدة بس (الكلاس على العنصر نفسه، فإعادة الرسم ماتقطعهاش)
  if(!document.documentElement.classList.contains("lite"))NEWIDS.forEach(id=>{const c=MC.get("m:"+id);if(!c)return;const el=c.el;el.classList.add("in");el.addEventListener("animationend",()=>el.classList.remove("in"),{once:true})});
  if(keepTop){box.scrollTop=box.scrollHeight-keepTop.h+keepTop.t;keepTop=null}
  else if(atEnd||firstPaint||TOEND)box.scrollTop=box.scrollHeight;
  else if(added){const last=MSGS[MSGS.length-1];if(last&&!mine(CUR,last.by))NEWB+=added}
  TOEND=false;
  if(SRCH.on)searchMark(false);
  paintDown();
}
function searchMark(jump){
  const box=g("bcms"),n=g("bcsn");if(!box)return;const prevId=SRCH.hits[SRCH.i];
  SRCH.hits=SRCH.q?MSGS.filter(hitOf).map(m=>m.id):[];
  let i=prevId?SRCH.hits.indexOf(prevId):-1;if(i<0||jump)i=SRCH.hits.length-1;SRCH.i=i;
  box.querySelectorAll(".bcfcur").forEach(e=>e.classList.remove("bcfcur"));
  const id=SRCH.hits[i],el=id&&box.querySelector(`[data-mid="${CSS.escape(id)}"]`);
  if(el){el.classList.add("bcfcur");if(jump)el.scrollIntoView({block:"center",behavior:"auto"})}
  if(n)n.textContent=!SRCH.q?"":SRCH.hits.length?`${i+1} / ${SRCH.hits.length}`:"لا نتائج";
  const b=g("bcsb");if(b)b.querySelectorAll("[data-bcsnav]").forEach(x=>x.disabled=SRCH.hits.length<2);
  const mb=box.querySelector("[data-bcmore]");if(mb)mb.textContent=SRCH.q?"⬆ ابحث في الرسائل الأقدم":"⬆ رسائل أقدم";
}
function searchNav(d){if(!SRCH.hits.length)return;SRCH.i=(SRCH.i+d+SRCH.hits.length)%SRCH.hits.length;const box=g("bcms");box.querySelectorAll(".bcfcur").forEach(e=>e.classList.remove("bcfcur"));
  const el=box.querySelector(`[data-mid="${CSS.escape(SRCH.hits[SRCH.i])}"]`);if(el){el.classList.add("bcfcur");el.scrollIntoView({block:"center",behavior:"smooth"})}const n=g("bcsn");if(n)n.textContent=`${SRCH.i+1} / ${SRCH.hits.length}`}
function searchOpen(on){const b=g("bcsb");if(!b)return;SRCH={on:!!on,q:"",hits:[],i:-1};b.hidden=!on;const q=g("bcsq");if(q)q.value="";const n=g("bcsn");if(n)n.textContent="";
  if(CUR)paintMsgs();if(on&&q)setTimeout(()=>q.focus(),30)}
let STM=0;function searchInput(v){clearTimeout(STM);STM=setTimeout(()=>{SRCH.q=String(v||"").trim().slice(0,60);paintMsgs();searchMark(true)},140)}
// ---------- 📌 (v179) التثبيت ----------
const sumRef=cid=>isG(cid)?doc(X.db,"grp",gidOf(cid)):doc(X.db,"dm",cid);
function paintPin(){const b=g("bcpin");if(!b)return;const s=CUR&&SUMS[CUR],p=s&&s.pin&&typeof s.pin==="object"?s.pin:null;
  if(!p){if(!b.hidden){b.hidden=true;b.innerHTML="";b.dataset.h=""}return}
  const h=`${IM.pin}<span><b>رسالة مثبّتة${p.pb?` · <bdi data-notr>${E(p.pb)}</bdi>`:""}</b><i data-notr>${E(p.t)}</i></span>`;if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h;b.dataset.id=String(p.id||"")}b.hidden=false}
async function pinMsg(m,on){if(!CUR)return;const cid=CUR;
  try{await withTimeout(updateDoc(sumRef(cid),on?{pin:{id:String(m.id).slice(0,40),t:snip(m).slice(0,200),n:String(mine(cid,m.by)?(X.name()||""):whoName(byParty(cid,m.by),m)).slice(0,60),pb:String(X.myLabel?X.myLabel():X.name()||"").slice(0,60),at:Date.now()}}:{pin:deleteField()}),15000);X.toast(on?"📌 ثُبّتت الرسالة":"أُلغي التثبيت")}
  catch(x){const w=await failReason(x);X.toast(w==="denied"?"تعذّر التثبيت. ربما لم تُحدَّث القواعد بعد":FAIL_MSG[w]||"تعذّر التثبيت",true)}}
// ---------- ✍️ (v179) يكتب الآن… (قناة Realtime خاصة لطرفي المحادثة، بلا أي كتابة في القاعدة) ----------
function typingJoin(cid){
  if(TCH){const c0=X&&X.app&&X.app.sb;try{if(c0)c0.removeChannel(TCH);else TCH.unsubscribe()}catch(e){}TCH=null}TCID=null;TYP={};TYLAST=0;clearTimeout(TYT);
  const c=X&&X.app&&X.app.sb;if(!c||!cid)return;
  try{TCID=cid;TCH=c.channel("tz-t:"+cid,{config:{private:true,broadcast:{self:false}}});
    TCH.on("broadcast",{event:"ty"},m=>typingGot(cid,m&&m.payload)).subscribe(()=>{})}catch(e){TCH=null}
}
function typingGot(cid,pl){if(!X||!pl||cid!==CUR||typeof pl.p!=="string"||pl.p===X.me)return;
  if(pl.s)TYP[pl.p]={n:String(pl.n||"").slice(0,40),u:Date.now()+6000};else delete TYP[pl.p];paintHead();
  clearTimeout(TYT);TYT=setTimeout(()=>{const now=Date.now();Object.keys(TYP).forEach(k=>{if(TYP[k].u<now)delete TYP[k]});paintHead()},6200)}
function typingSend(on){if(!TCH||TCID!==CUR)return;const now=Date.now();if(on&&now-TYLAST<2500)return;if(!on&&!TYLAST)return;TYLAST=on?now:0;
  try{TCH.send({type:"broadcast",event:"ty",payload:{p:X.me,n:String(X.name()||"").slice(0,40),s:on?1:0}})}catch(e){}}
const typingTxt=()=>{const L=Object.entries(TYP).filter(e=>e[1].u>Date.now());if(!L.length)return "";
  const dots="<i><b></b><b></b><b></b></i>";return isG(CUR)?`<span class="bcty"><bdi data-notr>${E(L[0][1].n.split(" ")[0]||"عضو")}</bdi>${L.length>1?" وآخرون":""} يكتب ${dots}</span>`:`<span class="bcty">يكتب الآن ${dots}</span>`};
// ---------- ↪️ (v179) تحويل رسالة لمحادثة أخرى ----------
let FWM=null;
const kindLbl=p=>p[0]==="g"?"مجموعة":p[0]==="b"?"فرع":p[0]==="d"?"سائق":"";
function fwdOpen(m){FWM=m;let v=g("bcfw");if(v)v.remove();v=document.createElement("div");v.id="bcfw";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");
  v.innerHTML=`<div class="fwp"><div class="fwh"><b>تحويل الرسالة إلى…</b><button data-fwx type="button" aria-label="إغلاق">${IM.x}</button></div><div class="fwm" data-notr>${E(snip(m))}</div><input class="fwq" type="search" placeholder="ابحث عن اسم أو فرع" autocomplete="off"><div class="fwl"></div></div>`;
  document.body.appendChild(v);const L=v.querySelector(".fwl"),q=v.querySelector(".fwq");
  const lastTs=p=>{const s=SUMS[cidFor(p)];return N(s&&s.last&&s.last.ts)};
  const rows=()=>{const s=q.value.trim().toLowerCase();const P=people().concat(Object.keys(SUMS).filter(isG)).filter((p,i,a)=>a.indexOf(p)===i&&p!==X.me&&cidFor(p)!==CUR);
    const R=P.map(p=>({p,n:pname(p,cidFor(p))})).filter(x=>!s||x.n.toLowerCase().includes(s)||x.p.toLowerCase().includes(s))
      .sort((a,b)=>lastTs(b.p)-lastTs(a.p)||a.n.localeCompare(b.n)).slice(0,60);
    L.innerHTML=R.length?R.map(x=>`<button type="button" data-fwto="${E(x.p)}">${avHtml(x.p,x.n," sm")}<span><bdi${x.p[0]==="b"?" dir=\"ltr\"":""} data-notr>${E(x.n)}</bdi></span><small>${kindLbl(x.p)}</small></button>`).join(""):`<div class="fwe">لا توجد نتائج</div>`};
  rows();q.addEventListener("input",rows);setTimeout(()=>{if(!isMob())q.focus()},40);
  v.addEventListener("click",async e=>{if(e.target===v||e.target.closest("[data-fwx]")){v.remove();FWM=null;return}
    const b=e.target.closest("[data-fwto]");if(!b||b.disabled)return;
    if(!b.classList.contains("go")){L.querySelectorAll(".go").forEach(x=>{x.classList.remove("go");const sm=x.querySelector("small");if(sm)sm.textContent=kindLbl(x.dataset.fwto)});b.classList.add("go");const sm=b.querySelector("small");if(sm)sm.textContent="اضغط مرة أخرى للإرسال";return}
    b.disabled=true;const p=b.dataset.fwto;v.remove();const m0=FWM;FWM=null;await fwdTo(m0,p)});
  v.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();v.remove();FWM=null}})}
async function fwdTo(m,p){if(!m||!p)return;const src=CUR,cid=cidFor(p),nm=pname(p,cid),ok=()=>X.toast("↪️ حُوّلت إلى "+nm);
  for(let w=0;busy&&w<300;w++)await new Promise(r=>setTimeout(r,200));
  try{
    if(m.img){X.toast("⏳ جارٍ التحويل…");const s=await withTimeout(getDoc(subDoc(src,"img",m.id)),30000),full=s.exists()?String(s.data().i||""):"";
      const mm={img:1,w:N(m.w)||4,h:N(m.h)||3,th:String(m.th||""),fw:1};if(m.t)mm.t=String(m.t);return void deliver(cid,mm,null,ok,/^data:image\/jpeg;base64,/.test(full)?full:null)}
    if(m.v){if(m.gone)return void X.toast("انتهت مدة حفظ هذه الرسالة الصوتية، فلا يمكن تحويلها",true);X.toast("⏳ جارٍ التحويل…");const s=await withTimeout(getDoc(subDoc(src,"aud",m.id)),30000),a=s.exists()?String(s.data().a||""):"";if(!a)throw new Error("gone");return void deliver(cid,{v:true,d:N(m.d)||1,fw:1},a,ok)}
    if(m.sk)return void deliver(cid,{sk:String(m.sk).slice(0,16),fw:1},null,ok);
    if(m.f&&N(m.fp)){X.toast("⏳ جارٍ تحويل الملف…");const fv=await withTimeout(getParts(j=>subDoc(src,"fil",m.id+"_"+j),m.fp,m.fs),attMs(N(m.fs))),mid=doc(sub(cid,"msgs")).id;
      const pn=await withTimeout(putParts(j=>subDoc(cid,"fil",mid+"_"+j),fv.u8,1),attMs(N(m.fs)));return void deliver(cid,{f:1,fn:m.fn,fs:m.fs,fp:pn,fw:1},null,ok,null,mid)}
    if(m.f){X.toast("⏳ جارٍ تحويل الملف…");const s=await withTimeout(getDoc(subDoc(src,"fil",m.id)),30000),pp=s.exists()?String(s.data().p||""):"";if(!pp)throw new Error("gone");return void deliver(cid,{f:1,fn:m.fn,fs:m.fs,fw:1},null,ok,pp)}
    if(typeof m.t==="string"&&m.t)return void deliver(cid,{t:m.t.slice(0,LEN),fw:1},null,ok);
  }catch(x){const w=await failReason(x);X.toast(w==="denied"?"تعذّر التحويل. ربما لم تُحدَّث القواعد بعد":x&&x.message==="gone"?"المحتوى الأصلي لم يعد موجوداً":FAIL_MSG[w]||"تعذّر التحويل",true)}}
// ---------- 💬 (v178) قائمة الرسالة: رد · نسخ · تعديل · حذف ----------
let MENU=null;
function closeMenu(){const v=g("bcamv"),m=g("bcam");if(v)v.remove();if(m)m.remove();if(MENU&&MENU.el)MENU.el.classList.remove("sel");MENU=null}
function openMenu(id,at){
  closeMenu();const m=MSGS.find(x=>x.id===id),box=g("bcms");if(!m||!box||!CUR)return;
  const el=box.querySelector(`[data-mid="${CSS.escape(id)}"]`);if(!el)return;
  const me=mine(CUR,m.by),rd=readByOther(m),grp=isG(CUR);
  const it=[];
  if(!m.x)it.push(`<button type="button" data-am="reply">${IM.reply}<span>ردّ</span></button>`);
  if(!m.x&&typeof m.t==="string"&&m.t&&!m.v&&touchUI())it.push(`<button type="button" data-am="sel">${IM.copy}<span>تحديد النص</span></button>`);
  if(!m.x&&(m.t||m.f))it.push(`<button type="button" data-am="copy">${IM.copy}<span>${m.f?"نسخ اسم الملف":"نسخ النص"}</span></button>`);
  if(!m.x&&!(m.v&&m.gone))it.push(`<button type="button" data-am="fwd">${IM.fwd}<span>تحويل لمحادثة أخرى</span></button>`);
  if(!m.x){const pd=SUMS[CUR]&&SUMS[CUR].pin&&SUMS[CUR].pin.id===m.id;it.push(`<button type="button" data-am="${pd?"unpin":"pin"}">${pd?IM.unpin:IM.pin}<span>${pd?"إلغاء التثبيت":"تثبيت الرسالة"}</span></button>`)}
  if(me&&canEdit(m))it.push(`<button type="button" data-am="edit">${IM.edit}<span>تعديل</span><small>${Math.max(1,Math.ceil((EDIT_MS-(Date.now()-N(m.ts)))/6e4))} د</small></button>`);
  if(me&&!m.x&&!rd)it.push(`<hr><button type="button" class="rd" data-am="del">${IM.del}<span>حذف</span></button>`);
  if(me&&!m.x)it.push(`<span class="inf">${rd?(grp?"قرأها بعض الأعضاء، فلا يمكن حذفها.":"قرأها الطرف الآخر، فلا يمكن حذفها."):(grp?"يمكنك حذفها حتى يقرأها أحد الأعضاء.":"يمكنك حذفها حتى يقرأها الطرف الآخر.")}${canEdit(m)?"":m.t&&!m.img&&!m.v&&!m.f?" انتهت مهلة التعديل (15 دقيقة).":""}</span>`);
  if(!it.length)return;
  const v=document.createElement("div");v.id="bcamv";v.addEventListener("click",closeMenu);v.addEventListener("contextmenu",e=>{e.preventDefault();closeMenu()});
  const p=document.createElement("div");p.id="bcam";p.setAttribute("role","menu");p.innerHTML=it.join("");
  document.body.appendChild(v);document.body.appendChild(p);
  el.classList.add("sel");MENU={id,el,st:box.scrollTop};
  // المكان: تحت الفقاعة (أو فوقها لو مفيش مكان)، ومن ناحية الفقاعة
  const r=el.getBoundingClientRect(),pw=p.offsetWidth,ph=p.offsetHeight,W=innerWidth,H=innerHeight;
  let x=at&&at.x!=null?at.x-pw/2:(me===(document.documentElement.dir!=="ltr")?r.right-pw:r.left);x=Math.max(10,Math.min(W-pw-10,x));
  let y=r.bottom+8;if(y+ph>H-10)y=Math.max(10,r.top-ph-8);
  p.style.left=x+"px";p.style.top=y+"px";p.style.setProperty("--ox",(Math.max(0,Math.min(pw,(r.left+r.width/2)-x)))+"px");p.style.setProperty("--oy",y>r.top?"0":"100%");
  if(navigator.vibrate&&at&&at.touch)try{navigator.vibrate(8)}catch(e){}
  p.addEventListener("click",e=>{const b=e.target.closest("[data-am]");if(!b)return;const a=b.dataset.am;
    if(a==="del"&&!b.classList.contains("cf")){b.classList.add("cf");b.querySelector("span").textContent="تأكيد الحذف";return}
    closeMenu();if(a==="reply")setReply(m);else if(a==="fwd")fwdOpen(m);else if(a==="pin")pinMsg(m,true);else if(a==="unpin")pinMsg(m,false);else if(a==="copy")copyMsg(m);else if(a==="sel")selOpen(m);else if(a==="edit")setEdit(m);else if(a==="del")delMsg(m)});
  const f=p.querySelector("button");if(f&&!(at&&at.touch))f.focus({preventScroll:true});
  p.addEventListener("keydown",e=>{const bs=[...p.querySelectorAll("button")],i=bs.indexOf(document.activeElement);
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const j=(i+(e.key==="ArrowDown"?1:-1)+bs.length)%bs.length;bs[j].focus()}
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeMenu()}});
}
// تتقفل لو اتغيّر عرض الشاشة (لف الجوال)، مش لو ظهر الكيبورد (الارتفاع بس)
let LW=innerWidth;addEventListener("resize",()=>{if(MENU&&Math.abs(innerWidth-LW)>40)closeMenu();LW=innerWidth});
function copyMsg(m){const t=m.sk?skTxt(m.sk):m.f?String(m.fn||""):String(m.t||"");const ok=()=>X.toast("📋 نُسخ");
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,()=>fallbackCopy(t)&&ok());return}}catch(e){}if(fallbackCopy(t))ok()}
function fallbackCopy(t){try{const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0;top:0";document.body.appendChild(a);a.select();const r=document.execCommand("copy");a.remove();return r}catch(e){return false}}
// شريط الرد/التعديل فوق الخانة
function paintBar(){const b=g("bcrb");if(!b)return;const r=CUR&&RPL[CUR],ed=EDT&&EDT.cid===CUR?EDT:null;
  b.hidden=!r&&!ed;if(b.hidden){b.innerHTML="";return}
  b.innerHTML=ed?`<div><b>${IM.edit} تعديل الرسالة</b><span data-notr>${E(ed.orig)}</span></div><button data-bcbarx type="button" aria-label="إلغاء التعديل">${IM.x}</button>`
    :`<div><b>${IM.reply} ردّ على <bdi data-notr>${E(r.n||"")}</bdi></b><span data-notr>${E(r.t)}</span></div><button data-bcbarx type="button" aria-label="إلغاء الرد">${IM.x}</button>`}
function focusIn(){const i=g("bcin");if(i)try{i.focus({preventScroll:true})}catch(e){i.focus()}}
function setReply(m){if(!m||!CUR||m.x)return;if(EDT)cancelEdit();
  RPL[CUR]={id:String(m.id).slice(0,40),n:String(mine(CUR,m.by)?"أنت":whoName(byParty(CUR,m.by),m)).slice(0,60),t:snip(m).slice(0,200)};paintBar();focusIn()}
function setEdit(m){if(!m||!CUR||!canEdit(m))return void X.toast("انتهت مهلة التعديل (15 دقيقة)",true);
  if(RPL[CUR])delete RPL[CUR];const i=g("bcin");EDT={cid:CUR,id:m.id,orig:String(m.t),draft:i?i.value:""};
  if(i){i.value=String(m.t);GLEN=0;grow()}paintBar();focusIn();if(i)i.setSelectionRange(i.value.length,i.value.length)}
function cancelEdit(){if(!EDT)return;const i=g("bcin"),d=EDT.draft;EDT=null;if(i){i.value=d||"";GLEN=Infinity;grow()}paintBar()}
async function saveEdit(){
  const e=EDT,i=g("bcin");if(!e||e.cid!==CUR||!i)return;const t=i.value.trim().slice(0,LEN),m=MSGS.find(x=>x.id===e.id);
  if(!m)return void cancelEdit();if(!t)return void X.toast("لا يمكن أن تكون الرسالة فارغة. للحذف استخدم «حذف»",true);
  if(t===String(m.t))return void cancelEdit();if(!canEdit(m)){cancelEdit();return void X.toast("انتهت مهلة التعديل (15 دقيقة)",true)}
  const cid=CUR,b=writeBatch(X.db),now=Date.now();b.update(subDoc(cid,"msgs",m.id),{t,ed:now});lastFix(b,cid,m,t);
  EDT=null;i.value=e.draft||"";GLEN=Infinity;grow();paintBar();
  try{await withTimeout(b.commit(),20000);X.toast("✏️ عُدّلت الرسالة")}catch(x){const w=await failReason(x);X.toast(w==="denied"?"تعذّر التعديل: انتهت المهلة أو لم تُحدَّث القواعد بعد":FAIL_MSG[w]||"تعذّر التعديل",true)}
}
// لو الرسالة هي آخر رسالة في المحادثة: نحدّث سطرها في القائمة كمان
function lastFix(b,cid,m,t){const s=SUMS[cid],l=s&&s.last;if(!l||N(l.ts)!==N(m.ts)||!mine(cid,l.by))return;
  const last={by:l.by,n:String(l.n||"").slice(0,60),t:String(t).slice(0,200),ts:N(l.ts),v:false};
  if(isG(cid))b.update(doc(X.db,"grp",gidOf(cid)),{last});else b.update(doc(X.db,"dm",cid),{last})}
async function delMsg(m){
  if(!m||!CUR||m.x)return;if(readByOther(m))return void X.toast("قُرئت الرسالة، فلم يعد حذفها ممكناً",true);
  const cid=CUR,b=writeBatch(X.db);b.set(subDoc(cid,"msgs",m.id),{by:m.by,n:m.n,ts:m.ts,x:1});lastFix(b,cid,m,"🚫 حُذفت رسالة");
  if(EDT&&EDT.id===m.id)cancelEdit();if(RPL[cid]&&RPL[cid].id===m.id){delete RPL[cid];paintBar()}
  try{await withTimeout(b.commit(),20000);X.toast("🗑 حُذفت الرسالة")}
  catch(x){const w=await failReason(x);return void X.toast(w==="denied"?"تعذّر الحذف: ربما قرأها الطرف الآخر للتو":FAIL_MSG[w]||"تعذّر الحذف",true)}
  // المحتوى نفسه (الصورة/الصوت/الملف) يُمسح بعد الحذف
  const subs=[];if(m.img)subs.push(["img",m.id]);if(m.v)subs.push(["aud",m.id]);
  if(m.f){if(N(m.fp))for(let k=1;k<=N(m.fp);k++)subs.push(["fil",m.id+"_"+k]);else subs.push(["fil",m.id])}
  for(const [s,id] of subs)try{await deleteDoc(subDoc(cid,s,id))}catch(e){}
}
function goTo(id){const box=g("bcms"),el=box&&box.querySelector(`[data-mid="${CSS.escape(id)}"]`);
  if(!el)return void X.toast(MSGS.length>=LIM?"الرسالة الأصلية أقدم من المعروض. اضغط «رسائل أقدم» للوصول إليها":"الرسالة الأصلية غير موجودة");
  el.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  el.classList.remove("bchl");void el.offsetWidth;el.classList.add("bchl");setTimeout(()=>el.classList.remove("bchl"),1500)}
// 👆 لمس: ضغطة طويلة = القائمة، وسحب الفقاعة للداخل = رد (زي تطبيقات أبل وواتساب)
function touchWire(box){
  let S=null;
  const end=()=>{if(!S)return;clearTimeout(S.lp);const el=S.el;if(S.sw){el.classList.remove("sw");el.style.transform="";const ic=el.querySelector(".bcsw");if(ic)ic.className="bcsw";if(S.go){const m=MSGS.find(x=>x.id===el.dataset.mid);if(m)setReply(m)}}S=null};
  box.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"||MENU)return;const el=e.target.closest(".bcg[data-mid]");if(!el||e.target.closest(".bcvo,.bcmb"))return;
    const me=el.classList.contains("me"),rtl=document.documentElement.dir!=="ltr";
    S={el,x:e.clientX,y:e.clientY,dir:(me===rtl)?-1:1,sw:false,go:false,id:e.pointerId,lp:setTimeout(()=>{if(S&&!S.sw){const id=el.dataset.mid,p={x:S.x,touch:true};S=null;openMenu(id,p)}},430)}},{passive:true});
  box.addEventListener("pointermove",e=>{if(!S||e.pointerId!==S.id)return;const dx=(e.clientX-S.x)*S.dir,dy=e.clientY-S.y;
    if(!S.sw){if(Math.abs(dy)>10||Math.abs(e.clientX-S.x)>10)clearTimeout(S.lp);if(dx>12&&Math.abs(dy)<dx*.6&&!S.el.classList.contains("del")){S.sw=true;S.el.classList.add("sw")}else{if(Math.abs(dy)>12)S=null;return}}
    const d=Math.max(0,Math.min(80,dx*.65));S.el.style.transform=`translateX(${d*S.dir}px)`;const go=d>=52,ic=S.el.querySelector(".bcsw");
    if(ic)ic.className="bcsw on"+(go?" go":"");if(go&&!S.go&&navigator.vibrate)try{navigator.vibrate(6)}catch(x){}S.go=go},{passive:true});
  ["pointerup","pointercancel","pointerleave"].forEach(t=>box.addEventListener(t,end,{passive:true}));
  // (v357) كليك يمين على كلام كان محدداً قبل الضغط = قائمة المتصفح (نسخ). التحديد يُقرأ عند ضغط الزر لأن المتصفح قد يحدد الكلمة تحت الماوس قبل القائمة
  box.addEventListener("mousedown",e=>{RSEL=e.button===2&&selIn(box)},true);
  box.addEventListener("contextmenu",e=>{const el=e.target.closest(".bcg[data-mid]");if(!el)return;if(RSEL){RSEL=false;return}e.preventDefault();if(S){clearTimeout(S.lp);S=null}openMenu(el.dataset.mid,{x:e.clientX,touch:e.pointerType==="touch"})});
  // التمرير الفعلي يقفل القائمة (اللوحة بترجّع مكان التمرير بعد كل رسم، وده مش تمرير من المستخدم)
  box.addEventListener("scroll",()=>{if(MENU&&Math.abs(box.scrollTop-MENU.st)>40)closeMenu()},{passive:true});
}
const whoName=(ap,m)=>ap[0]==="w"?((DIR[pv(ap)]&&DIR[pv(ap)].n)||m.n||"المستودع"):ap[0]==="b"?(m.n||X.brn(pv(ap))||pv(ap)):(m.n||pname(ap));
// "قُرئت": لما المحادثة مفتوحة قدامه فعلاً. بنسجّل وقت القراية على كل رسالة من الطرف المجدداً (rd) + نصفّر العدّاد
function markRead(){
  if(!X||!CUR||document.hidden||marking||!X.visible())return;
  // الجروب: مابنعلّمش كل رسالة، بنحدّث "قرأ لحد إمتى" بتاعي في ملخّص الجروب بس (كتابة واحدة)
  if(isG(CUR)){const s=SUMS[CUR],k=gk(X.me);if(!s||!(N((s.u||{})[k])||N(s.last&&s.last.ts)>N((s.r||{})[k])))return;
    marking=true;updateDoc(doc(X.db,"grp",gidOf(CUR)),{["u."+k]:0,["r."+k]:Date.now()}).catch(()=>{}).finally(()=>{marking=false});return}
  const s=SUMS[CUR],un=MSGS.filter(m=>!mine(CUR,m.by)&&!m.rd).slice(-100);
  if(!(s&&unreadOf(s))&&!un.length)return;
  marking=true;const cid=CUR,now=Date.now(),b=writeBatch(X.db);
  if(s&&unreadOf(s)){if(s._old)b.update(doc(X.db,"dm",cid),T()==="b"?{rb:now,nb:0}:{rw:now,nw:0});else{const i=s.ps.indexOf(X.me);b.update(doc(X.db,"dm",cid),{["r"+i]:now,["n"+i]:0})}}
  un.forEach(m=>b.update(doc(X.db,"dm",cid,"msgs",m.id),{rd:now}));
  b.commit().catch(()=>{}).finally(()=>{marking=false});
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)markRead()});
// ---------- 👤 (v299) بطاقة الشخص: الصورة كبيرة، الاسم والتوثيق، الصفة، الحالة، آخر ظهور، مراسلة ومكالمة ----------
const AVF=new Map();// 🖼 (v301) الصور العالية التي فُتحت (بريد|بصمة المصغّرة ← الصورة)
async function bigPhoto(src,title,em){const OKJ=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;if(!OKJ.test(src||""))return;
  let v=g("bciv");if(!v){v=document.createElement("div");v.id="bciv";v.addEventListener("click",e=>{if(e.target===v||e.target.closest("[data-ivx]"))v.className=""});document.body.appendChild(v)}
  const key=String(em||"")+"|"+src.length+"|"+src.slice(-24);v.dataset.k=key;
  v.className="on";v.innerHTML=`<div class="iv-t"><b data-notr>${E(title||"")}</b><button data-ivx type="button" aria-label="إغلاق">✕</button></div><img src="${src}" alt="" style="width:min(92vw,78vh,720px);height:auto;border-radius:16px">${em?`<div class="iv-l">⏳ تحميل الجودة الكاملة...</div>`:""}`;
  if(!em||!X)return;
  let hd=AVF.get(key);
  if(hd===undefined){try{const s0=await withTimeout(getDoc(doc(X.db,"avaf",em)),20000);hd=s0.exists()?String(s0.data().ph||""):""}catch(e){hd=null}
    if(hd!==null){AVF.set(key,hd);if(AVF.size>12)AVF.delete(AVF.keys().next().value)}}
  if(v.className!=="on"||v.dataset.k!==key)return;
  const l=v.querySelector(".iv-l");if(l)l.remove();
  if(hd&&OKJ.test(hd)){const im=v.querySelector("img");if(im)im.src=hd}}
function profOpen(p){if(!X||!p||isG(p))return;
  let v=g("bcpf");if(!v){v=document.createElement("div");v.id="bcpf";document.body.appendChild(v);
    v.addEventListener("click",e=>{const t=e.target,q=v.dataset.p||"";
      if(t===v||t.closest("[data-pfx]")){v.className="";return}
      if(t.closest("[data-pfsave]"))return void stSave();
      if(t.closest("[data-pfx2]")){v.className="";return}// «حسابي» يفتح من مستمع prof.js (data-pfopen)
      if(t.closest("[data-pfimg]")){bigPhoto(ph(q),pname(q,cidFor(q)),q[0]==="w"?pv(q):"");return}
      if(t.closest("[data-pfmsg]")){v.className="";setCode(cidFor(q));if(ROOT)ROOT.classList.add("open");paintList();return}
      if(t.closest("[data-pfcall]")){v.className="";dispatchEvent(new CustomEvent("tz-call-start",{detail:{to:q,name:pname(q,cidFor(q))}}))}})}
  v.dataset.p=p;v.dataset.h="";v.className="on";profPaint()}
// حفظ حالتي من داخل الدردشة (نفس مستند ava الذي يكتبه «حسابي»؛ الصورة تبقى كما هي)
async function stSave(){const i=g("bpfst");if(!i||!X||T()!=="w")return;const em=pv(X.me),st=i.value.replace(/[<>]/g,"").trim().slice(0,80),p0=AVA[em]||"",had=!!STA[em];
  try{if(!st&&!p0){if(had)await withTimeout(deleteDoc(doc(X.db,"ava",em)),15000)}else await withTimeout(setDoc(doc(X.db,"ava",em),{...(p0?{ph:p0}:{}),...(st?{st}:{}),ts:Date.now()}),15000);
    if(st)STA[em]=st;else delete STA[em];i.blur();X.toast(st?"حُفظت حالتك":"أُزيلت الحالة");again0()}
  catch(x){const w=await failReason(x);X.toast(w==="denied"?"تعذّر الحفظ. ربما لم تتحدّث القواعد بعد":FAIL_MSG[w]||"تعذّر الحفظ",true)}}
const again0=()=>{paintList();paintHead();profPaint()};
function profPaint(){const v=g("bcpf");if(!v||!X||v.className!=="on")return;const p=v.dataset.p||"";if(!p)return;
  if(document.activeElement&&document.activeElement.id==="bpfst")return;// يكتب حالته الآن: لا نعيد الرسم
  const self=p===X.me,canEd=self&&T()==="w";
  const cid=cidFor(p),n=pname(p,cid),t=p[0],d=t==="w"?DIR[pv(p)]:null,img=ph(p),st=stOf(p),pr=presTxt(p),on=!!pr&&presOf(p).on;
  const kind=t==="b"?"فرع":t==="d"?"سائق":t==="p"?(bpRole(pv(p))||"فرع"):(d?(d.k||KLB[kindOf(p)]||"الإدارة"):"لم يعد في المستودع");
  const h=`<div class="bpfc"><button class="bpfx" data-pfx type="button" aria-label="إغلاق">✕</button>
  <button class="bpfa${img?" has":""}" data-pfimg type="button" aria-label="عرض الصورة"${img?"":" disabled"}>${avHtml(p,n," xl")}</button>
  <h3><bdi${t==="b"?' dir="ltr"':""} data-notr>${E(n)}</bdi>${vb(p)}</h3>
  ${isVf(p)?`<div class="bpfv">حساب موثّق · إدارة المنصة</div>`:""}
  <div class="bpfk">${E(kind)}</div>
  ${canEd?`<div class="bpfe"><label for="bpfst">حالتك (تظهر لمن يراسلك)</label><input id="bpfst" type="text" maxlength="80" data-notr placeholder="مثلاً: متاح · في اجتماع · في إجازة حتى الأحد" value="${E(st)}"></div>`:st?`<div class="bpfs"><small>الحالة</small><span data-notr>${E(st)}</span></div>`:""}
  ${self&&!canEd?`<div class="bpfp">هذه بطاقتك كما يراها الآخرون</div>`:""}
  ${pr?`<div class="bpfp${on?" on":""}">${on?"🟢 ":""}${E(pr)}</div>`:""}
  ${canEd?`<div class="bpfb"><button data-pfsave type="button">حفظ الحالة</button>${g("pfme")?`<button data-pfopen data-pfx2 type="button">📷 تغيير الصورة</button>`:""}</div>`:""}
  <div class="bpfb">${p!==X.me&&cid!==CUR?`<button data-pfmsg type="button">💬 مراسلة</button>`:""}${p!==X.me&&window.__tzCall?`<button data-pfcall type="button">📞 مكالمة صوتية</button>`:""}</div></div>`;
  if(v.dataset.h!==h){v.innerHTML=h;v.dataset.h=h}}
// ---------- الإرسال ----------
function write(cid,m,a,full,mid,pre){
  // mid = رقم رسالة محجوز مسبقاً (ملف مقسوم: أجزاؤه fil/{mid}_{k} رُفعت قبل الرسالة)
  const ts=Date.now(),n=String(X.name()||"").trim().slice(0,60),b=writeBatch(X.db),ref=mid?subDoc(cid,"msgs",mid):doc(sub(cid,"msgs"));
  const old=isOld(cid),by=old?oldBy():X.me,rq=(pre||m.fw)?null:CTX[cid],msg={by,n,ts,...m,...(rq?{rq:{id:String(rq.id).slice(0,40),no:String(rq.no).slice(0,40)}}:{})};
  // ↩️ (v178) الرد على رسالة: يُرسل مع أول رسالة بعده (نص أو صورة أو صوت أو ملف) ثم يختفي
  const rp=(pre||m.fw)?null:RPL[cid];if(rp){msg.rp={id:rp.id,t:rp.t,...(rp.n?{n:rp.n}:{})};delete RPL[cid];if(CUR===cid)paintBar()}
  if(a)b.set(subDoc(cid,"aud",ref.id),{a});
  if(full)b.set(subDoc(cid,m.f?"fil":"img",ref.id),m.f?{p:full}:{i:full});// الصورة بجودتها الكاملة لوحدها (بتتحمّل بس لما حد يفتحها)
  b.set(ref,msg);
  const last={by,n,t:m.sk?skTxt(m.sk):m.v?"🎤 رسالة صوتية":m.f?("📄 "+String(m.fn||"ملف").slice(0,180)):m.img?(m.t?"📷 "+String(m.t).slice(0,190):"📷 صورة"):String(m.t).slice(0,200),ts,v:!!m.v};
  if(isG(cid)){
    // الجروب: آخر رسالة + العدّاد يزيد لكل الأعضاء غيري + أنا قريت لحد دلوقتي
    const G=SUMS[cid]||{},up={last,["r."+gk(X.me)]:ts,["u."+gk(X.me)]:0,["nm."+gk(X.me)]:String(X.myLabel?X.myLabel():n||pname(X.me)).slice(0,60)};
    (Array.isArray(G.ms)?G.ms:[]).forEach(p=>{if(p!==X.me)up["u."+gk(p)]=increment(1)});
    b.update(doc(X.db,"grp",gidOf(cid)),up);
    return b.commit();
  }
  if(old){
    const code=cid.slice(0,cid.indexOf(SEP)),wh=cid.slice(cid.indexOf(SEP)+SEP.length),sum={brn:String(X.brn(code)||code).slice(0,40),last};
    // اسم الشخص: المستودع بيحدّثه دايماً، والفرع بيكتبه بس في أول رسالة (القواعد مش بتسمح للفرع يغيّره)
    if(by==="wh")Object.assign(sum,{br:code,wh,whn:n||"المستودع",lw:ts,rw:ts,nb:increment(1)});
    else Object.assign(sum,SUMS[cid]?{}:{br:code,wh,whn:String(pname("w-"+wh,cid)).slice(0,60)},{lb:ts,rb:ts,nw:increment(1)});
    b.set(doc(X.db,"dm",cid),sum,{merge:true});
  }else{
    // الجديدة: الطرفين مترتبين، وأنا الطرف رقم i. اسمي في nm (كل واحد بيكتب اسمه هو بس)
    const peer=peerOf(cid),ps=[X.me,peer].sort(),i=ps.indexOf(X.me),o=1-i;
    b.set(doc(X.db,"dm",cid),{ps,nm:{[X.me]:String(X.myLabel?X.myLabel():n||pname(X.me)).slice(0,60)},last,["l"+i]:ts,["r"+i]:ts,["n"+o]:increment(1)},{merge:true});
  }
  return b.commit();
}
async function deliver(cid,m,a,onOk,full,mid){
  busy=true;mid=mid||doc(sub(cid,"msgs")).id;
  try{await withTimeout(write(cid,m,a,full,mid),full?45000:20000);onOk&&onOk();X.ping(cid)}
  catch(x){
    // 🛟 (v269) المهلة انتهت أو الاتصال انقطع: نسأل القاعدة هل الرسالة وصلت فعلاً. (كانت تقول «سترسل تلقائياً» ولا شيء يعيد الإرسال، فتضيع)
    let there=false;try{const s0=await withTimeout(getDoc(subDoc(cid,"msgs",mid)),8000);there=s0.exists()}catch(e){}
    const w=there?"":await failReason(x);
    if(there){onOk&&onOk();X.ping(cid)}
    else if(w==="slow"||w==="offline")X.toast(w==="offline"?FAIL_MSG.offline:"الإنترنت بطيء: لم تُرسل. حاول مجدداً",true);
    else{const p=peerOf(cid),gone=(p[0]==="w"&&!DIR[pv(p)])||(p[0]==="d"&&!DDIR[pv(p)]);
      X.toast(w==="denied"?(gone?"هذا الشخص لم يعد موجوداً. اختر شخصاً آخر":"غير مسموح لك بالإرسال في هذه المحادثة (ربما لم تُحدَّث القواعد بعد)"):FAIL_MSG[w]||"تعذر الإرسال",true)}
  }
  busy=false;
}
function sendText(){
  if(EDT&&EDT.cid===CUR)return void saveEdit();
  typingSend(false);
  const i=g("bcin");if(!i||!CUR)return;
  const t=i.value.trim().slice(0,LEN),cid=CUR;if(!t)return;
  // ⚡ (v269) الرسالة تظهر فوراً والخانة تفرغ؛ الإرسال في الخلفية بالترتيب
  if(!pendMsg(cid,{t}))return;
  i.value="";DRAFT[cid]="";grow();
}
// ⚡ (v271) أي رسالة (نص، صورة، صوت، ملف): تأخذ الرد و«بخصوص طلب» لحظة الإرسال، وتظهر فوراً. a = الصوت، full = الصورة الكاملة، mid = رقم محجوز (ملف رُفعت أجزاؤه)
function pendMsg(cid,m,a,full,mid){
  if(!X||!cid)return false;
  if(PQ.filter(p=>p.st!=="s").length>=30){X.toast("انتظر حتى تُرسل الرسائل السابقة",true);return false}
  const rq=CTX[cid],rp=RPL[cid];
  if(rq)m.rq={id:String(rq.id).slice(0,40),no:String(rq.no).slice(0,40)};
  if(rp){m.rp={id:rp.id,t:rp.t,...(rp.n?{n:rp.n}:{})};delete RPL[cid];if(CUR===cid)paintBar()}
  pendAdd(cid,m,a,full,mid);return true;
}
function pendAdd(cid,m,a,full,mid){
  const now=Date.now();PQ=PQ.filter(p=>!(p.st==="s"&&now-p.ts>6e5));
  const p={id:mid||doc(sub(cid,"msgs")).id,cid,m,a:a||null,full:full||null,ts:now,st:"p"};PQ.push(p);
  // الصوت والصورة الكاملة يُفتحان من الجهاز فوراً (بلا قراءة من القاعدة)
  if(a){AUD.set(cid+"/"+p.id,a);if(AUD.size>40)AUD.delete(AUD.keys().next().value)}
  if(full&&m.img){IMGC.set(cid+"/"+p.id,full);if(IMGC.size>20)IMGC.delete(IMGC.keys().next().value)}
  if(CUR===cid){TOEND=true;paintMsgs()}
  pendRun(p);
}
function pendRun(p){p.st="p";p.why="";PCH=PCH.then(()=>pendSend(p)).catch(()=>{})}
async function pendSend(p){
  if(!X||PQ.indexOf(p)<0)return;
  let ok=false,why="";
  try{await withTimeout(write(p.cid,p.m,p.a,p.full,p.id,true),(p.a||p.full)?45000:20000);ok=true}
  catch(x){
    // لم نتأكد (مهلة أو انقطاع): نسأل القاعدة هل وصلت فعلاً قبل أن نقول «لم تُرسل»
    try{const s0=await withTimeout(getDoc(subDoc(p.cid,"msgs",p.id)),8000);ok=s0.exists()}catch(e){}
    if(!ok)why=await failReason(x);
  }
  if(!X||PQ.indexOf(p)<0)return;
  if(ok){p.st="s";p.a=p.full=null;X.ping(p.cid)}
  else{p.st="f";p.why=why;
    if(why==="denied"){const pr=peerOf(p.cid),gone=(pr[0]==="w"&&!DIR[pv(pr)])||(pr[0]==="d"&&!DDIR[pv(pr)]);X.toast(gone?"هذا الشخص لم يعد موجوداً. اختر شخصاً آخر":"غير مسموح لك بالإرسال في هذه المحادثة (ربما لم تُحدَّث القواعد بعد)",true)}
    else if(why==="quota")X.toast(FAIL_MSG.quota,true)}
  if(MSGS.some(x=>x.id===p.id))PQ=PQ.filter(q=>q!==p);
  if(CUR===p.cid){if(p.st==="f")TOEND=SCR.end;paintMsgs()}
}
function pendRetry(id){const p=PQ.find(q=>q.id===id);if(!p||p.st!=="f")return;pendRun(p);if(CUR===p.cid)paintMsgs()}
function pendDrop(id,back){const p=PQ.find(q=>q.id===id);if(!p||p.st!=="f")return;PQ=PQ.filter(q=>q!==p);
  // النص يرجع لخانة الكتابة لو فاضية، حتى لا يضيع ما كُتب
  if(back&&CUR===p.cid){const i=g("bcin");if(i&&!i.value&&p.m&&p.m.t&&!p.m.img&&!p.m.v&&!p.m.f){i.value=p.m.t;DRAFT[p.cid]=p.m.t;grow()}paintMsgs()}}
// ⌨️ (v269) الكيبورد على الجوال: نافذة الدردشة تتبع المساحة الظاهرة (visualViewport) بدل ارتفاع الشاشة كله
let VVR=0;
function vvSync(){VVR=0;const vv=window.visualViewport,de=document.documentElement;if(!vv)return;
  const bm=g("bcm"),open=!!X&&((bm&&bm.className==="on")||(!modal()&&ROOT&&ROOT.classList.contains("open")));
  const kb=open&&innerWidth<=820&&(innerHeight-vv.height>120||vv.offsetTop>1);
  if(kb){de.style.setProperty("--bcvh",Math.round(vv.height)+"px");de.style.setProperty("--bcvt",Math.round(vv.offsetTop)+"px");de.classList.add("bc-kb")}
  else if(de.classList.contains("bc-kb")){de.classList.remove("bc-kb");de.style.removeProperty("--bcvh");de.style.removeProperty("--bcvt")}
  else return;
  const b=g("bcms");if(b&&SCR.end)b.scrollTop=b.scrollHeight}
if(typeof window!=="undefined"&&window.visualViewport){const f=()=>{if(!VVR)VVR=requestAnimationFrame(vvSync)};visualViewport.addEventListener("resize",f);visualViewport.addEventListener("scroll",f)}

// ---------- 📷 الصور (بأعلى جودة تنفع في الخطة المجانية) ----------
// الأصلية: أطول ضلع لحد 2048 بكسل وJPEG بأعلى جودة تدخل في مستند واحد (أقل من 950 كيلو حرف)، والمصغّرة 420 بكسل جوه الرسالة
const IMG_MAX=950000;
function loadImg(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("img"))};im.src=u})}
function toJpeg(im,side,q){const s=Math.min(1,side/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*s)),h=Math.max(1,Math.round(im.naturalHeight*s));
  const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);x.imageSmoothingQuality="high";x.drawImage(im,0,0,w,h);return {d:c.toDataURL("image/jpeg",q),w,h}}
// 📎 (v175) صور وملفات معاً: الصور كما هي (كل صورة رسالة)، وأي ملف مسموح (PDF، إكسل، وورد...) حتى 100 ميجا (v331) يُرسل كرسالة ملف:
// أجزاؤه fil/{رقم الرسالة}_{k} = {d} تُرفع أولاً واحداً واحداً، ثم الرسالة {f:1, fn, fs, fp} مع ملخّص المحادثة في دفعة واحدة.
// (الشكل القديم: PDF كامل في fil/{رقم الرسالة} = {p} والرسالة بلا fp، ما زال يُفتح)
const kbs=n=>{n=N(n);return n>=1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB"};
const isImgF=f=>!!f&&/^image\//.test(f.type||"");
async function sendFiles(files){
  const P=files.filter(f=>!isImgF(f)),I=files.filter(isImgF);
  if(P.length>5)X.toast("الحد الأقصى 5 ملفات في المرة، سيُرسل أول 5");
  if(I.length)await sendImages(I);
  const cid=CUR;
  for(const f of P.slice(0,5)){
    for(let w=0;busy&&w<300;w++)await new Promise(r=>setTimeout(r,200));
    if(CUR!==cid)return;
    let x;try{x=await readFile(f)}catch(e){X.toast(fileErr(e),true);continue}
    const mid=doc(sub(cid,"msgs")).id;let pn=0;
    busy=true;X.toast("⏳ جارٍ إرسال الملف...");
    try{pn=await withTimeout(putParts(j=>subDoc(cid,"fil",mid+"_"+j),fileSrc(x),1,(a,n)=>{if(n>1&&n<8&&a<n)X.toast(`⏳ جارٍ إرسال الملف... ${a} من ${n}`)}),attMs(x))}
    catch(e){busy=false;const w=await failReason(e);X.toast(w==="denied"?"غير مسموح لك بالإرسال في هذه المحادثة (ربما لم تُحدَّث القواعد بعد)":w==="quota"?"بلغ هذا الحساب حد الرفع المسموح اليوم. أرسل الملف غداً":w==="slow"?"الإنترنت بطيء: تعذّر رفع الملف، حاول مجدداً":FAIL_MSG[w]||"تعذّر رفع الملف",true);continue}
    busy=false;
    pendMsg(cid,{f:1,fn:x.nm,fs:x.sz,fp:pn},null,null,mid);
  }
}
const FILC=new Map(),FILN=new Map();let FBUSY=false;
async function viewFile(id){
  const m=MSGS.find(x=>x.id===id),cid=CUR;if(!m)return;
  if(m.fp){
    // ملف مقسوم: ننزّل الأجزاء ونجمعها، ثم PDF يُفتح في تبويب جديد وأي نوع آخر يُنزَّل (لا يُعرض داخل الصفحة أبداً)
    const key=cid+"/"+id;let v=FILN.get(key);
    if(!v){
      if(FBUSY)return;FBUSY=true;X.toast("⏳ جارٍ تحميل الملف...");
      try{v=await withTimeout(getParts(j=>subDoc(cid,"fil",id+"_"+j),m.fp,m.fs,(a,n)=>{if(n>1&&a<n&&X)X.toast(`⏳ جارٍ تحميل الملف... ${a} من ${n}`)}),attMs(N(m.fs)));if(N(m.fs)>FILE_RAM)FILN.clear();FILN.set(key,v);if(FILN.size>3)FILN.delete(FILN.keys().next().value)}
      catch(e){FBUSY=false;if(!X)return;X.toast(e&&e.message==="gone"?"الملف غير مكتمل أو حُذف":e&&e.message==="bad"?"الملف تالف ولا يمكن فتحه":"تعذر تحميل الملف",true);return}
      FBUSY=false;
    }
    if(!X)return;// (v417) الدردشة اتقفلت أثناء التحميل
    if(openBytes(v.u8,m.fn,X.toast)&&extOf(m.fn)!=="pdf")X.toast("⬇️ نُزِّل الملف");
    return;
  }
  let p=FILC.get(cid+"/"+id);
  if(!p){X.toast("⏳ جارٍ تحميل الملف...");try{const s=await withTimeout(getDoc(subDoc(cid,"fil",id)),30000);p=s.exists()?String(s.data().p||""):""}catch(e){p=""}
    if(/^data:application\/pdf;base64,/.test(p)){FILC.set(cid+"/"+id,p);if(FILC.size>5)FILC.delete(FILC.keys().next().value)}}
  if(!X)return;if(!/^data:application\/pdf;base64,/.test(p)){X.toast("تعذر تحميل الملف",true);return}
  openPdf(p,m.fn);
}
async function sendImages(files){
  files=files.filter(f=>/^image\//.test(f.type||""));if(!files.length){X.toast("اختر صورة فقط");return}
  if(files.length>10){X.toast("الحد الأقصى 10 صور في المرة، سيُرسل أول 10");files=files.slice(0,10)}
  const cid=CUR;
  for(let k=0;k<files.length;k++){
    for(let w=0;busy&&w<300;w++)await new Promise(r=>setTimeout(r,200));// نستنى الرسالة اللي قبلها تخلص
    if(CUR!==cid)return;// قفل المحادثة أو فتح غيرها: نوقف
    await sendImage(files[k],k===0,files.length>1?`${k+1}/${files.length}`:"");
  }
}
async function sendImage(file,withCap=true,lbl=""){
  if(!CUR)return;const cid=CUR,i=withCap?g("bcin"):null;
  if(!/^image\//.test(file.type||"")){X.toast("اختر صورة فقط");return}
  X.toast(lbl?`⏳ جارٍ تجهيز الصورة ${lbl}...`:"⏳ جارٍ تجهيز الصورة بأعلى جودة...");
  let im;try{im=await loadImg(file)}catch(e){X.toast("تعذر قراءة الصورة",true);return}
  // نبدأ بأعلى جودة ونقلّل لحد ما تدخل في المساحة
  let best=null;
  for(const [side,q] of [[2048,.92],[2048,.85],[1800,.85],[1600,.82],[1600,.75],[1400,.75],[1200,.72],[1000,.7]]){const r=toJpeg(im,side,q);if(r.d.length<=IMG_MAX){best=r;break}}
  if(!best){X.toast("الصورة كبيرة جداً، جرّب صورة أخرى",true);return}
  const th=toJpeg(im,420,.72);
  const cap=i?String(i.value||"").trim().slice(0,LEN):"";
  const m={img:1,w:best.w,h:best.h,th:th.d};if(cap)m.t=cap;
  if(pendMsg(cid,m,null,best.d)&&cap){DRAFT[cid]="";if(CUR===cid&&i){i.value="";grow()}}
}
const IMGC=new Map();
async function viewImg(id){
  const pq=PQ.find(x=>x.id===id&&x.cid===CUR),m=MSGS.find(x=>x.id===id)||(pq&&{...pq.m,n:String(X.name()||""),ts:pq.ts}),cid=CUR;if(!m)return;
  let v=g("bciv");if(!v){v=document.createElement("div");v.id="bciv";v.addEventListener("click",e=>{if(e.target===v||e.target.closest("[data-ivx]"))v.className=""});document.body.appendChild(v)}
  v.className="on";v.innerHTML=`<div class="iv-t"><b>${E(m.n||"")}</b><small>${hm(m.ts)}</small><button data-ivx type="button" aria-label="إغلاق">✕</button></div><img src="${m.th||""}" alt=""><div class="iv-l">⏳ تحميل الجودة الكاملة...</div>`;
  let full=IMGC.get(cid+"/"+id);
  if(!full){try{const s=await withTimeout(getDoc(subDoc(cid,"img",id)),20000);full=s.exists()?String(s.data().i||""):""}catch(e){full=""}
    if(/^data:image\/jpeg;base64,/.test(full)){IMGC.set(cid+"/"+id,full);if(IMGC.size>20)IMGC.delete(IMGC.keys().next().value)}}
  if(!v.classList.contains("on"))return;
  if(!/^data:image\/jpeg;base64,/.test(full)){const l=v.querySelector(".iv-l");if(l)l.textContent="تعذر تحميل الصورة الأصلية";return}
  v.querySelector("img").src=full;const l=v.querySelector(".iv-l");
  if(l)l.innerHTML=`<a href="${full}" download="tasooma-${new Date(N(m.ts)).toISOString().slice(0,10)}.jpg">⬇️ حفظ الصورة</a>${m.t?`<div data-notr>${E(m.t)}</div>`:""}`;
}

// ---------- 👥 إنشاء/تعديل مجموعة (المالك والمديرين) ----------
let GF=null;// {gid, name, sel:Set}
function allParties(){
  const out=[];(X.codes||[]).forEach(b=>out.push({p:"b-"+String(b).split("-")[0],n:String(b),t:"b"}));
  Object.entries(DIR).forEach(([e,d])=>out.push({p:"w-"+e,n:(d&&d.n)||e.split("@")[0],t:"w"}));
  Object.entries(DDIR).forEach(([k,d])=>out.push({p:"d-"+k,n:(d&&d.n)||k,t:"d"}));
  return out;
}
function groupForm(gid){
  if(!X||!X.canGroup)return;const G=gid?SUMS["g_"+gid]:null;
  GF={gid,name:G?G.name:"",sel:new Set(G&&Array.isArray(G.ms)?G.ms:[X.me]),q:""};paintGF();
}
function paintGF(){
  let m=g("bcgm");if(!m){m=document.createElement("div");m.id="bcgm";m.addEventListener("click",gfClick);m.addEventListener("input",e=>{if(e.target.id==="gfq"){GF.q=e.target.value.trim().toLowerCase();paintGFList()}if(e.target.id==="gfn")GF.name=e.target.value});document.body.appendChild(m)}
  m.className="on";
  m.innerHTML=`<div class="gfk2"><div class="gfh"><b>${GF.gid?"✏️ تعديل المجموعة":"👥 مجموعة جديدة"}</b><button data-gfx type="button" aria-label="إغلاق">✕</button></div>
  <div class="gfb"><label>اسم المجموعة</label><input id="gfn" maxlength="60" value="${E(GF.name)}" placeholder="مثلاً: فروع الرياض + المستودع">
  <div class="gfr"><label>الأعضاء <b id="gfc"></b></label><input id="gfq" type="search" placeholder="🔎 ابحث بالاسم أو رقم الفرع"></div>
  <div class="gfs"><button type="button" data-gfall="b">+ كل الفروع</button><button type="button" data-gfall="w">+ كل المستودع</button><button type="button" data-gfall="d">+ كل السائقين</button><button type="button" data-gfnone>إلغاء الكل</button></div>
  <div id="gfl" class="gfl"></div></div>
  <div class="gff"><button class="ok" data-gfsave type="button">${GF.gid?"💾 حفظ":"✅ إنشاء المجموعة"}</button>${GF.gid?`<button class="del" data-gfdel type="button">🗑 حذف المجموعة</button>`:""}<button data-gfx type="button">إلغاء</button></div></div>`;
  paintGFList();
}
function paintGFList(){
  const l=g("gfl");if(!l)return;const P=allParties(),T0={b:"🏬 الفروع",w:"🏭 المستودع",d:"🚚 السائقون"};
  l.innerHTML=["w","b","d"].map(t=>{const L=P.filter(x=>x.t===t&&(!GF.q||x.n.toLowerCase().includes(GF.q)||x.p.toLowerCase().includes(GF.q)));if(!L.length)return "";
    return `<div class="gft">${T0[t]}</div>${L.map(x=>`<label class="gfi${GF.sel.has(x.p)?" on":""}"><input type="checkbox" data-gfp="${E(x.p)}" ${GF.sel.has(x.p)?"checked":""} ${x.p===X.me?"disabled":""}>${avHtml(x.p,x.n," sm")}<span><bdi${t==="b"?' dir="ltr"':""}>${E(x.n)}</bdi>${x.p===X.me?" (أنت)":""}</span></label>`).join("")}`}).join("");
  const c=g("gfc");if(c)c.textContent=`(${GF.sel.size})`;
}
async function gfClick(e){
  const t=e.target,m=g("bcgm");
  if(e.target===m||t.closest("[data-gfx]")){m.className="";GF=null;return}
  const cb=t.closest("[data-gfp]");if(cb){cb.checked?GF.sel.add(cb.dataset.gfp):GF.sel.delete(cb.dataset.gfp);cb.closest(".gfi").classList.toggle("on",cb.checked);const c=g("gfc");if(c)c.textContent=`(${GF.sel.size})`;return}
  const al=t.closest("[data-gfall]");if(al){allParties().filter(x=>x.t===al.dataset.gfall).forEach(x=>GF.sel.add(x.p));paintGFList();return}
  if(t.closest("[data-gfnone]")){GF.sel=new Set([X.me]);paintGFList();return}
  if(t.closest("[data-gfdel]")){if(!confirm(`حذف المجموعة "${GF.name}" نهائياً؟ ستختفي المحادثة عند كل الأعضاء.`))return;
    try{await withTimeout(deleteDoc(doc(X.db,"grp",GF.gid)),15000);if(CUR==="g_"+GF.gid){setCode(null);if(ROOT)ROOT.classList.remove("open")}m.className="";GF=null;X.toast("🗑 حُذفت المجموعة")}catch(x){X.toast("تعذر الحذف (غير مسموح؟)",true)}return}
  if(t.closest("[data-gfsave]")){
    const name=String(GF.name||"").trim().slice(0,60);if(!name){X.toast("اكتب اسم المجموعة");return}
    GF.sel.add(X.me);const ms=[...GF.sel].slice(0,80);if(ms.length<2){X.toast("اختر عضواً واحداً على الأقل");return}
    try{
      if(GF.gid){const G=SUMS["g_"+GF.gid]||{},ad=(Array.isArray(G.ad)?G.ad:[X.me]).filter(p=>ms.includes(p));
        await withTimeout(updateDoc(doc(X.db,"grp",GF.gid),{name,ms,ad:ad.length?ad:[X.me]}),15000);X.toast("💾 تم حفظ المجموعة")}
      else{const ref=doc(collection(X.db,"grp")),ts=Date.now(),n=String(X.myLabel?X.myLabel():X.name()||"").slice(0,60);
        await withTimeout(setDoc(ref,{name,ms,ad:[X.me],by:X.me,ts,last:{by:X.me,n,t:"👥 أنشأ المجموعة",ts,v:false},u:{},r:{[gk(X.me)]:ts},nm:{[gk(X.me)]:n}}),15000);
        X.toast("✅ أُنشئت المجموعة");m.className="";GF=null;setCode("g_"+ref.id);if(ROOT)ROOT.classList.add("open");X.ping("g_"+ref.id);return}
      m.className="";GF=null;
    }catch(x){const w=await failReason(x);X.toast(w==="denied"?"غير مسموح. ربما القواعد (Rules) لم تُحدَّث بعد":FAIL_MSG[w]||"تعذر الحفظ",true)}
  }
}
// معلومات الجروب: الأعضاء (ولمدير الجروب: تعديل)
function groupInfo(){
  const G=SUMS[CUR];if(!G)return;const ms=Array.isArray(G.ms)?G.ms:[],ad=Array.isArray(G.ad)?G.ad:[],canEd=X.canGroup&&(ad.includes(X.me)||X.owner);
  let m=g("bcgi");if(!m){m=document.createElement("div");m.id="bcgi";m.addEventListener("click",e=>{if(e.target===m||e.target.closest("[data-gix]"))m.className="";if(e.target.closest("[data-gied]")){m.className="";groupForm(gidOf(CUR))}});document.body.appendChild(m)}
  m.className="on";
  m.innerHTML=`<div class="gfk2"><div class="gfh"><b>👥 ${E(G.name||"")}</b><button data-gix type="button" aria-label="إغلاق">✕</button></div>
  <div class="gfb"><div class="off" style="font-size:13px;margin-bottom:8px">${ms.length} عضو · لا يرى الرسائل إلا أعضاء المجموعة</div>
  ${ms.map(p=>{const n=pname(p,CUR)||(G.nm||{})[gk(p)]||pv(p);return `<div class="gfi">${avHtml(p,n," sm")}<span><bdi${p[0]==="b"?' dir="ltr"':""}>${E(n)}</bdi>${p===X.me?" (أنت)":""}${ad.includes(p)?' <small class="gfa">مدير المجموعة</small>':""}</span></div>`}).join("")}</div>
  ${canEd?`<div class="gff"><button class="ok" data-gied type="button">✏️ تعديل الأعضاء والاسم</button></div>`:""}</div>`;
}

// ---------- الرسائل الصوتية ----------
function paintRec(){
  const r=g("bcrec"),f=g("bcfoot"),q=ROOT&&ROOT.querySelector(".bcq");if(!r)return;
  r.hidden=!REC;f.hidden=!!REC;if(q)q.hidden=!!REC;
  if(REC)g("bcrt").innerHTML=`${mmss((Date.now()-REC.t0)/1000)} <small>/ ${mmss(MAXS)} · يسجّل…</small>`;
}
async function startRec(){
  if(!CUR||REC||busy)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder)return void X.toast("هذا المتصفح لا يدعم تسجيل الصوت. جرّب Chrome أو حدّث المتصفح.",true);
  const cid=CUR,my=GEN;let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}
  catch(e){return void X.toast(e&&(e.name==="NotAllowedError"||e.name==="SecurityError")?(isMob()?"اسمح للمنصة باستخدام الميكروفون: من إعدادات الموقع أو التطبيق ← الميكروفون ← سماح":"اسمح للمنصة باستخدام الميكروفون: علامة القفل 🔒 بجانب الرابط ← الميكروفون ← سماح"):"لا يوجد ميكروفون يعمل على هذا الجهاز",true)}
  if(my!==GEN||cid!==CUR||REC){stream.getTracks().forEach(t=>t.stop());return}
  const type=["audio/webm;codecs=opus","audio/mp4","audio/ogg;codecs=opus","audio/webm"].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||"";
  let mr;try{mr=new MediaRecorder(stream,{...(type?{mimeType:type}:{}),audioBitsPerSecond:24000})}catch(e){mr=new MediaRecorder(stream)}
  const r={cid,my,mr,stream,chunks:[],size:0,t0:Date.now(),cancel:false,done:false};REC=r;
  mr.ondataavailable=e=>{if(e.data&&e.data.size){r.chunks.push(e.data);r.size+=e.data.size;if(r.size>MAXB&&REC===r)stopRec(false)}};
  mr.onstop=()=>finishRec(r);
  try{mr.start(1000)}catch(e){stream.getTracks().forEach(t=>t.stop());REC=null;return void X.toast("تعذر بدء التسجيل",true)}
  r.timer=setInterval(()=>{if(REC!==r)return;if((Date.now()-r.t0)/1000>=MAXS)stopRec(false);else paintRec()},250);
  paintRec();
}
function stopRec(cancel){
  const r=REC;if(!r)return;REC=null;r.cancel=!!cancel;r.dur=(Date.now()-r.t0)/1000;clearInterval(r.timer);
  try{if(r.mr.state!=="inactive")r.mr.stop();else finishRec(r)}catch(e){finishRec(r)}
  paintRec();
}
async function finishRec(r){
  if(r.done)return;r.done=true;try{r.stream.getTracks().forEach(t=>t.stop())}catch(e){}
  if(r.cancel)return;
  if(r.my!==GEN||r.cid!==CUR)return;// المحادثة اتغيّرت أثناء التسجيل: نلغي
  if(N(r.dur)<1)return void X.toast("الرسالة قصيرة جداً. اضغط 🎤 وتحدّث، ثم اضغط إرسال");
  const blob=new Blob(r.chunks,{type:String(r.mr.mimeType||(r.chunks[0]&&r.chunks[0].type)||"audio/webm").split(";")[0]||"audio/webm"});
  if(blob.size>MAXB*1.05)return void X.toast("الرسالة الصوتية طويلة. سجّل رسالة أقصر",true);
  let a="";try{a=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(String(f.result||""));f.onerror=no;f.readAsDataURL(blob)})}catch(e){}
  if(!/^data:audio\/[a-z0-9.+-]+;base64,/.test(a))return void X.toast("تعذر تجهيز الرسالة الصوتية",true);
  pendMsg(r.cid,{v:true,d:Math.max(1,Math.round(r.dur))},a);
}
// ---------- تشغيل الصوت ----------
function stopPlay(){const p=PLAY;PLAY={id:null,au:null};if(p.au){try{p.au.pause()}catch(e){}}if(p.id){const b=document.querySelector(`[data-play="${p.id}"]`);if(b)b.textContent="▶";const bar=g("bcpb-"+p.id);if(bar)bar.style.width="0"}}
async function play(id){
  if(PLAY.id===id)return void stopPlay();
  stopPlay();
  const cid=CUR,my=GEN,key=cid+"/"+id,btn=()=>document.querySelector(`[data-play="${id}"]`);
  // بنجهّز الصوت جوه الضغطة نفسها (الآيفون مش بيشغّل صوت إلا من ضغطة مباشرة)
  const au=new Audio();PLAY={id,au};au.src=SILENT;au.play().catch(()=>{});
  let a=AUD.get(key);
  if(!a){
    const b=btn();if(b)b.textContent="⏳";
    let none=false;
    try{const s=await withTimeout(getDoc(subDoc(cid,"aud",id)),15000);none=!s.exists();a=none?"":String(s.data().a||"")}catch(e){a=""}
    if(my!==GEN||PLAY.au!==au)return;
    if(!/^data:audio\//.test(a)){stopPlay();return void X.toast(none?"حُذفت هذه الرسالة الصوتية (أقدم من 30 يوماً)":"تعذر تحميل الرسالة الصوتية",true)}
    AUD.set(key,a);if(AUD.size>40)AUD.delete(AUD.keys().next().value);
  }
  au.src=a;
  au.ontimeupdate=()=>{const bar=g("bcpb-"+id);if(bar&&au.duration&&isFinite(au.duration))bar.style.width=Math.min(100,au.currentTime/au.duration*100)+"%"};
  au.onended=()=>{if(PLAY.au===au)stopPlay()};
  au.onerror=()=>{if(PLAY.au===au){stopPlay();X.toast("هذا الجهاز غير قادر على تشغيل هذه الرسالة الصوتية",true)}};
  try{await au.play();const b=btn();if(b&&PLAY.au===au)b.textContent="⏸"}catch(e){if(PLAY.au===au){stopPlay();X.toast("اضغط ▶ مجدداً لتسمع الرسالة")}}
}
// ---------- القايمة: كل اللي أقدر أكلّمهم ----------
// المستودع: الفروع (لو معاه الطلبات أو مدير) + السائقين + الموظفين. الفرع: المستودع (اللي بيرد على الفروع بس) + السائقين + الفروع.
// السائق: المستودع + الفروع. (سائق مع سائق ممنوع)
function people(){
  const out=[],seen=new Set(),add=p=>{if(p&&p!==X.me&&!seen.has(p)){seen.add(p);out.push(p)}};
  const brs=()=>(X.codes||[]).forEach(b=>{const c=String(b).split("-")[0];if(T()==="p"&&X.home===c)return;add("b-"+c)});// (v216) الشخص لا يراسل حساب فرعه المشترك
  if(T()==="w"){if(X.canBr){brs();Object.keys(BP).forEach(i=>{if(BP[i]&&BP[i].on===true)add("p-"+i)})}Object.keys(DDIR).forEach(d=>add("d-"+d));Object.keys(DIR).forEach(e=>add("w-"+e))}
  else if(TB()){Object.keys(DIR).forEach(e=>{if(brSee(e))add("w-"+e)});Object.keys(DDIR).forEach(d=>add("d-"+d));brs()}
  else{Object.keys(DIR).forEach(e=>add("w-"+e));brs()}// السواق: كل المستودع زي ما هو (بيتنسّق مع مسؤولين السيارات)
  Object.values(SUMS).forEach(s=>add(s._peer));// محادثات مع ناس مابقوش في القايمة بتفضل ظاهرة
  return out;
}
function paintSelf(){const b=g("bcself");if(!b||!X)return;const n=pname(X.me),st=stOf(X.me),w=T()==="w";
  const h=`${avHtml(X.me,n," sm")}<span class="nm"><b><bdi${T()==="b"?' dir="ltr"':""} data-notr>${E(n)}</bdi>${vb(X.me)}</b><small${st?" data-notr":""}>${st?E(st):w?"ملفي الشخصي · أضف صورة وحالة":"ملفي الشخصي"}</small></span><i aria-hidden="true">${IM.more}</i>`;
  if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}}
function paintList(){
  paintSelf();if(!ROOT)return;const box=ROOT.querySelector(".bcli");if(!box)return;
  const PPL=people();
  // 🗂 (v365) قسما «الموارد البشرية» و«التسويق» يختفيان لو مفيش حد فيهم (مثلاً عند الفرع)
  ROOT.querySelectorAll('[data-bcf="h"],[data-bcf="k"]').forEach(b=>{const on=FILT===b.dataset.bcf||PPL.some(p=>kindOf(p)===b.dataset.bcf);if(b.hidden===on)b.hidden=!on});
  const rows=PPL.filter(p=>!FILT||kindOf(p)===FILT).map(p=>{
    const cid=cidFor(p),s=SUMS[cid],n=pname(p,cid),t=p[0],d=t==="w"?DIR[pv(p)]:null;
    const role=t==="g"?`${(s&&Array.isArray(s.ms)?s.ms.length:0)} عضو`:t==="p"?(bpRole(pv(p))||"لم يعد في الفرع"):t==="w"?(d?d.k||(kindOf(p)!=="w"?KLB[kindOf(p)]:""):"لم يعد في المستودع"):t==="d"?(DDIR[pv(p)]?"سائق":"لم يعد موجوداً"):"";
    return {p,cid,s,u:unreadOf(s),n,img:ph(p),av:t==="b"?E(pv(p)):t==="d"?"🚚":E([...n][0]||"؟"),cls:t==="b"?"":" p",role,o:t==="g"?0:t==="w"?(d?(ROLE_O[d.r]==null?3:ROLE_O[d.r]):9):t==="d"?4:5,gk:t==="b"?pv(p)+"0":t==="p"?(((BP[pv(p)]||{}).br)||"")+"1":""};
  }).filter(x=>!Q||x.n.toLowerCase().includes(Q)||x.p.toLowerCase().includes(Q)||String(x.role||"").toLowerCase().includes(Q))
    .filter(x=>!UNR||x.u>0||x.cid===CUR)/* 💬 (v411) «غير المقروءة» (المفتوحة الآن تبقى) */
    .sort((a,b)=>(b.u>0)-(a.u>0)||N(b.s&&b.s.last&&b.s.last.ts)-N(a.s&&a.s.last&&a.s.last.ts)||a.o-b.o||a.gk.localeCompare(b.gk)||a.n.localeCompare(b.n));
  // ⚡ (v178) القائمة بالفرق أيضاً (كانت تُبنى كلها مع كل دخول/خروج لأي شخص)
  const LI=rows.map(x=>{const l=x.s&&x.s.last,my=l&&mine(x.cid,l.by);
    // آخر رسالة: لو مني بعلامة ✓/✓✓ (اتقرت لو الطرف التاني فتح بعدها)
    const seen=my&&x.s?(x.s._g?false:x.s._old?(T()==="b"?N(x.s.rw)>=N(l.ts):N(x.s.rb)>=N(l.ts)):N(x.s["r"+(1-x.s.ps.indexOf(X.me))])>=N(l.ts)):false;
    // الجروب: اسم اللي كتب قبل الرسالة
    const gw=x.s&&x.s._g&&l&&!my&&l.n?`<b class="gwho">${E(String(l.n).split(" ")[0])}:</b> `:"";
    // ✏️ (v368) مسودة لم تُرسل (بعد Esc أو فتح محادثة أخرى): تظهر مكان آخر رسالة مثل واتساب
    const dr=x.cid!==CUR&&String(DRAFT[x.cid]||"").trim();
    const pvw=dr?`<b class="bcdft">مسودة:</b> <span data-notr>${E(dr.slice(0,120))}</span>`:l?`${my?tick(seen):""}${gw}${l.v?"🎤 ":""}<span data-notr>${E(l.v?String(l.t).replace(/^🎤\s*/,""):l.t)}</span>`:(stOf(x.p)?`<span data-notr>${E(stOf(x.p))}</span>`:`<span>${E("ابدأ محادثة")}</span>`);
    return {k:"r:"+x.p,h:`<button class="bcr${x.cid===CUR?" on":""}${x.u?" nw":""}" data-bcc="${E(x.p)}" type="button"><span class="avw">${avHtml(x.p,x.n)}${x.p[0]!=="g"&&presOf(x.p)&&presOf(x.p).on?'<i class="bcon" title="متصل الآن"></i>':""}</span><span class="nm"><b><bdi${x.p[0]==="b"?' dir="ltr"':""}>${E(x.n)}</bdi>${vb(x.p)}${x.role?`<u>${E(x.role)}</u>`:""}</b><small>${pvw}</small></span><span class="mt"><small>${l?when(l.ts):""}</small>${x.u?`<i>${x.u}</i>`:""}</span></button>`}});
  {const uc=ROOT.querySelector("#bcuc");if(uc){const n=PPL.reduce((a,p)=>a+(unreadOf(SUMS[cidFor(p)])?1:0),0);uc.hidden=!n;uc.textContent=n>99?"99+":String(n)}}
  if(!LI.length)LI.push({k:"none:"+(Q?1:UNR?2:0),h:`<div class="bcnone"><b>🔎</b>${Q?"لا توجد نتائج بهذا الاسم":UNR?"لا توجد محادثات غير مقروءة":"لا يوجد أحد هنا بعد"}</div>`});
  patch(box,LI,LC);
}
// الصفحة بتعيد رسم نفسها كتير، فالدردشة عنصر ثابت بنحطّه في مكانه كل مرة (الكتابة والتسجيل مايضيعوش)
export function mountWh(host){
  if(!X||!host||modal())return;
  if(!ROOT)ROOT=buildRoot();
  // نقل العنصر بيصفّر مكان السكرول، فبنرجّعه زي ما كان
  host.appendChild(ROOT);paintList();
  const ms=ROOT.querySelector("#bcms"),li=ROOT.querySelector(".bcli");ms.scrollTop=SCR.end?ms.scrollHeight:SCR.t;li.scrollTop=SCR.l;
  if(CUR){paintHead();markRead()}
}
// خرجنا من تبويب الدردشة: نقفل المحادثة المفتوحة (توفير قراءات + وقف أي تسجيل)
export function hideWh(){if(CUR&&X&&!modal()){setCode(null);if(ROOT)ROOT.classList.remove("open")}}
// المستودع: يفتح محادثة مع طرف (rq = بخصوص طلب)
export function openPeer(p,rq){
  if(!X||!/^([bdpw]-.|g_.)/.test(String(p||""))||p===X.me)return;
  if(modal())return void openBr(p,rq);
  if(!ROOT)ROOT=buildRoot();
  const cid=cidFor(p);if(rq)CTX[cid]=rq;setCode(cid);paintCtx();ROOT.classList.add("open");paintList();
}
export function openWh(code,rq){if(/^\d{3}$/.test(String(code||"")))openPeer("b-"+code,rq)}
// ---------- الفرع والسائق: زرار عائم + نافذة ----------
function paintFab(){
  if(!X||!modal())return;const n=unreadTotal();
  const f=g("bcfab");if(f){f.innerHTML=`${IC.chat}${n?`<i>${n}</i>`:""}`;f.classList.toggle("nw",!!n);f.title=n?`${n} رسالة جديدة`:"المحادثات"}
  const m=g("bcme");if(m)m.innerHTML=`💬 ${TB()?"المحادثات":"الرسائل"}${n?` <i>${n}</i>`:""}`;
  if(X.onBadge)X.onBadge(n);
}
// peer = الطرف (أو إيميل الشخص من إشعارات قديمة)، rq = بخصوص طلب (الفرع يختار يكلّم مين عنه)
export function openBr(peer,rq){
  if(!X||!modal())return;
  if(typeof peer==="string"&&peer.includes("@")&&!/^w-/.test(peer))peer="w-"+peer;
  let m=g("bcm");
  if(!m){m=document.createElement("div");m.id="bcm";m.innerHTML=`<div class="bcp"></div>`;document.body.appendChild(m);ROOT=buildRoot();m.firstChild.appendChild(ROOT);
    m.addEventListener("click",e=>{if(e.target===m)closeBr()})}// ⌨️ (v368) Esc صار في onEsc (مستمع واحد للصفحة؛ كان يُضاف مستمع جديد مع كل تسجيل دخول، ويقفل الدردشة كلها حتى لو صورة أو بطاقة مفتوحة فوقها)
  m.className="on";
  if(rq){PEND=rq;setCode(null);ROOT.classList.remove("open");if(TB()){FILT="w";ROOT.querySelectorAll("[data-bcf]").forEach(b=>b.classList.toggle("on",b.dataset.bcf===FILT))}}
  else if(peer&&typeof peer==="string"&&/^([bdpw]-.|g_.)/.test(peer)&&peer!==X.me){setCode(cidFor(peer));ROOT.classList.add("open")}
  else if(!CUR)ROOT.classList.remove("open");
  paintPend();paintList();markRead();
  if(CUR&&!isMob())setTimeout(()=>{const i=g("bcin");if(i)i.focus()},60);
}
// (v286) زرار الرجوع: ui.js (tzBack) بيسجّل أي نافذة مفتوحة كخطوة في السجل وبينادي دي الأول: من المحادثة للقائمة، وإلا تتقفل النافذة
// 🔗 (v356) نافذة تأكيد فتح الرابط: تُبنى بعناصر DOM و textContent فقط (لا innerHTML من نص المستخدم)، ولا طلب للرابط قبل «فتح»
function linkClose(){const v=g("bclkc");if(v){v.remove();return true}return false}
function linkAsk(raw){const r=checkLink(raw);if(!r)return;linkClose();
  const mk=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  const v=mk("div");v.id="bclkc";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");
  const b=mk("div","bclkb"),warn=r.w.length>0;
  {const t=mk("b","bclkt");t.appendChild(mk("span","",warn?"⚠️":"🔗"));t.appendChild(document.createTextNode(" "));t.appendChild(mk("span","",warn?"رابط يحتاج انتباهاً":"فتح رابط خارج المنصة؟"));b.appendChild(t)}
  b.appendChild(mk("p","bclkp","سيُفتح الرابط خارج المنصة. لا تُدخل كلمة مرور أو بيانات إلا في موقع تثق به."));
  b.appendChild(mk("small","bclkl","الموقع الحقيقي:"));
  const h=mk("div","bclkh",r.host);h.dir="ltr";h.setAttribute("data-notr","");b.appendChild(h);
  if(warn){const ul=mk("ul","bclkwl");r.w.forEach(k=>{if(WARN[k])ul.appendChild(mk("li","",WARN[k]))});b.appendChild(ul)}
  b.appendChild(mk("small","bclkl","الرابط كاملاً:"));
  const u=mk("div","bclku",r.href);u.dir="ltr";u.setAttribute("data-notr","");b.appendChild(u);
  const row=mk("div","bclkr"),go=mk("button",warn?"bclkgo bclkgw":"bclkgo",warn?"فتح رغم التحذير":"فتح الرابط"),cp=mk("button","bclkcp","نسخ الرابط"),no=mk("button","bclkno","إلغاء");
  [go,cp,no].forEach(x=>{x.type="button";row.appendChild(x)});b.appendChild(row);v.appendChild(b);
  v.addEventListener("click",e=>{const t=e.target;
    if(t===v||t===no)return void linkClose();
    if(t===go){const a=document.createElement("a");a.href=r.href;a.target="_blank";a.rel="noopener noreferrer nofollow";a.referrerPolicy="no-referrer";a.style.display="none";
      document.body.appendChild(a);try{a.click()}finally{a.remove()}return void linkClose()}
    if(t===cp){const done=()=>{cp.textContent="✓ نُسخ"};try{navigator.clipboard.writeText(r.href).then(done,()=>{})}catch(x){}}});
  v.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();linkClose()}});
  document.body.appendChild(v);try{(warn?no:go).focus()}catch(x){}}
// 📋 (v357) النسخ واللصق
let RSEL=false;
const touchUI=()=>{try{return matchMedia("(hover:none)").matches}catch(e){return isMob()}};
// كلام محدد بالماوس داخل الرسائل؟ (كليك يمين يفتح قائمة المتصفح فيها «نسخ» بدل قائمة الرسالة)
function selIn(box){try{const s=getSelection();if(!s||s.isCollapsed||!String(s).trim())return false;const r=s.getRangeAt(0);return box.contains(r.commonAncestorContainer)}catch(e){return false}}
function onPaste(e){if(!CUR||REC)return;const t=e.target;if(t&&t.id!=="bcin"&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.isContentEditable))return;
  const d=e.clipboardData;if(!d)return;let txt="";try{txt=d.getData("text/plain")||""}catch(x){}
  if(txt.trim())return;// نص (حتى لو معه صورة مثل خلايا إكسل): اللصق العادي
  const fs=[];try{for(const it of [].slice.call(d.items||[]))if(it.kind==="file"){const f=it.getAsFile();if(f)fs.push(f)}}catch(x){}
  if(!fs.length)try{for(const f of [].slice.call(d.files||[]))fs.push(f)}catch(x){}
  if(!fs.length)return;e.preventDefault();pasteAsk(fs)}
function pasteClose(){const v=g("bcpst");if(!v)return false;[].forEach.call(v.querySelectorAll("img"),i=>{try{URL.revokeObjectURL(i.src)}catch(x){}});v.remove();return true}
function pasteAsk(fs){pasteClose();const cid=CUR,img=fs.filter(isImgF),oth=fs.filter(f=>!isImgF(f));fs=img.slice(0,10).concat(oth.slice(0,5));
  const mk=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  const v=mk("div");v.id="bcpst";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");const b=mk("div","bcpsb");
  b.appendChild(mk("b","bcpst",fs.length>1?"إرسال ما لصقته؟":isImgF(fs[0])?"إرسال الصورة؟":"إرسال الملف؟"));
  const gr=mk("div","bcpsg");fs.forEach(f=>{if(isImgF(f)){const im=mk("img");im.alt="";try{im.src=URL.createObjectURL(f)}catch(x){}gr.appendChild(im)}else{const p=mk("div","bcpsf");p.appendChild(mk("span","","📄"));const n=mk("span","",String(f.name||"ملف"));n.setAttribute("data-notr","");p.appendChild(n);gr.appendChild(p)}});b.appendChild(gr);
  const i=g("bcin");if(img.length&&i&&i.value.trim())b.appendChild(mk("small","bcpsn","النص المكتوب سيُرسل تعليقاً على الصورة."));
  const row=mk("div","bcpsr"),go=mk("button","bcpsgo","إرسال"),no=mk("button","bcpsno","إلغاء");[go,no].forEach(x=>{x.type="button";row.appendChild(x)});b.appendChild(row);v.appendChild(b);
  v.addEventListener("click",e=>{const t=e.target;if(t===v||t===no){pasteClose();focusIn();return}if(t===go){pasteClose();if(CUR===cid)sendFiles(fs);focusIn()}});
  v.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();pasteClose();focusIn()}});
  document.body.appendChild(v);try{go.focus()}catch(x){}}
// تحديد جزء من الرسالة على الموبايل (الضغطة الطويلة للقائمة، فالنص يُعرض هنا قابلاً للتحديد)
function selClose(){const v=g("bcsel");if(v){v.remove();return true}return false}
function selOpen(m){selClose();const mk=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  const v=mk("div");v.id="bcsel";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");const b=mk("div","bcslb");
  b.appendChild(mk("b","bcslt","حدّد ما تريد نسخه"));const tx=mk("div","bcslx",String(m.t||""));tx.dir="auto";tx.setAttribute("data-notr","");b.appendChild(tx);
  const row=mk("div","bcpsr"),cp=mk("button","bcpsgo","نسخ الكل"),no=mk("button","bcpsno","إغلاق");[cp,no].forEach(x=>{x.type="button";row.appendChild(x)});b.appendChild(row);v.appendChild(b);
  v.addEventListener("click",e=>{const t=e.target;if(t===v||t===no)return void selClose();if(t===cp){copyMsg(m);selClose()}});
  v.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();selClose()}});
  document.body.appendChild(v);
  try{const r=document.createRange();r.selectNodeContents(tx);const s=getSelection();s.removeAllRanges();s.addRange(r)}catch(x){}}
window.__tzBackBcIn=()=>{if(!X)return false;if(linkClose()||pasteClose()||selClose())return true;if(EP){emoOpen(null);return true}if(SRCH.on){searchOpen(false);return true}if(MENU){closeMenu();return true}return false};
window.__tzBackBc=()=>{const m=g("bcm");if(!m||!m.classList.contains("on"))return false;if(window.__tzBackBcIn())return true;const l=ROOT&&ROOT.querySelector(".bcl");
  if(ROOT&&ROOT.classList.contains("open")&&l&&!l.getBoundingClientRect().width){ROOT.classList.remove("open");setCode(null);paintList();return true}
  closeBr();return true};
function closeBr(){const m=g("bcm");if(m)m.className="";PEND=null;setCode(null);if(ROOT)ROOT.classList.remove("open");paintFab()}
// ⌨️ (v368، محمد: «الإغلاق بـ Esc زي واتساب») كل ضغطة Esc تقفل خطوة واحدة بالترتيب:
//   نافذة فوق الدردشة (تأكيد رابط، لصق، تحديد نص، تحويل، قائمة رسالة، صورة، مجموعة، بطاقة شخص) ← الإيموجي ← البحث في المحادثة
//   ← إلغاء التعديل/الرد ← مسح بحث القائمة ← قفل المحادثة والرجوع للقائمة (المسودة تبقى في DRAFT وتظهر «مسودة:» في القائمة)
//   ← لو مفيش محادثة مفتوحة: قفل الدردشة كلها (الفرع والسائق: النافذة، لوحة المستودع: الرجوع للقسم السابق X.leave).
//   لا يعمل: والدردشة مش ظاهرة، أو نافذة غير الدردشة فوقها (مكالمة، «حسابي»…)، أو القائمة الجانبية مفتوحة، أو ضغطة مكررة (زر مضغوط)، أو حدث من سكريبت
//   (زر الرجوع tzBack يرسل Escape مصطنعاً لنوافذ أخرى، فكان يقفل الدردشة معها). أثناء تسجيل رسالة صوتية لا يقفل شيئاً (الإلغاء بزر 🗑).
const BCOV=["bcm","bciv","bcfw","bcamv","bcam","bcpf","bclkc","bcpst","bcsel","bcgm","bcgi"];
const isBcEl=el=>!!el&&(BCOV.indexOf(el.id)>=0||!!(el.classList&&el.classList.contains("bcv")));
function bcShown(){if(!X||!ROOT)return false;if(modal()){const m=g("bcm");return !!m&&m.classList.contains("on")}return ROOT.isConnected&&ROOT.getClientRects().length>0}
function escStep(t){
  if(linkClose()||pasteClose()||selClose())return true;
  {const v=g("bcfw");if(v){v.remove();FWM=null;return true}}
  if(MENU||g("bcam")){closeMenu();return true}
  for(const id of ["bciv","bcgm","bcgi","bcpf"]){const v=g(id);if(v&&v.classList.contains("on")){v.className="";if(id==="bcgm")GF=null;return true}}
  if(EP){emoOpen(null);return true}
  if(SRCH.on){searchOpen(false);return true}
  if(REC)return true;
  if(CUR&&EDT&&EDT.cid===CUR){cancelEdit();return true}
  if(CUR&&RPL[CUR]){delete RPL[CUR];paintBar();return true}
  if(t&&t.id==="bcqs"&&t.value){t.value="";Q="";paintList();return true}
  if(CUR){const p=peerOf(CUR);setCode(null);if(ROOT)ROOT.classList.remove("open");paintList();
    // لوحة المفاتيح: التركيز على سطر نفس الشخص في القائمة (Enter يرجع للمحادثة، وEsc تاني يقفل الدردشة)
    if(!touchUI())setTimeout(()=>{const r=ROOT&&ROOT.querySelector(`[data-bcc="${CSS.escape(p)}"]`);if(r)try{r.focus({preventScroll:true})}catch(x){}},0);
    return true}
  if(modal()){closeBr();const f=g("bcfab");if(f&&!touchUI())try{f.focus({preventScroll:true})}catch(x){}return true}
  if(X.leave){X.leave();return true}
  return false}
function onEsc(e){
  if(e.key!=="Escape"&&e.key!=="Esc")return;
  if(!X||e.defaultPrevented||!e.isTrusted||e.isComposing||e.repeat||!bcShown())return;
  const H=document.documentElement;if(["bnv-open","tzn-open","tzn-more"].some(c=>H.classList.contains(c))||g("tz-news"))return;
  try{const L=window.tzBack&&window.tzBack.list?window.tzBack.list():[],top=L[L.length-1];if(top&&!isBcEl(top))return}catch(x){}
  if(escStep(e.target)){e.preventDefault();e.stopPropagation()}}
if(typeof document!=="undefined")document.addEventListener("keydown",onEsc);
// ---------- التشغيل ----------
// ctx = {db, party:"b-003"|"w-email"|"d-drv1", name:()=>اسم الكاتب, myLabel?:()=>اسمي في القايمة عند المجدداً, brn:code=>اسم الفرع,
//        codes:[قائمة الفروع], canBr (المستودع: يقدر يكلّم الفروع؟), toast, beep, notify, ping:cid=>..., visible:()=>المحادثة قدامه؟,
//        onBadge(n), show:()=>يفتح تبويب الدردشة (المستودع)}
export function initBChat(ctx){
  stopBChat();
  // (توافق: الصفحات القديمة كانت بتبعت by + me/code)
  const party=ctx.party||(ctx.by==="br"?"b-"+ctx.code:ctx.by==="wh"?"w-"+String(ctx.me||"").toLowerCase():"");
  if(!/^[bdpw]-./.test(party))return;
  X={...ctx,me:party,by:party[0]==="b"?"br":party[0]==="w"?"wh":"d",canBr:party[0]==="w"?ctx.canBr!==false:false,brn:ctx.brn||(c=>c)};
  first=true;SUMS={};SO={};SN={};SG={};DIR={};DDIR={};FILT="";STA={};
  window.__tzVf=em=>{const d=DIR[String(em||"").toLowerCase()];return d&&d.vf===true?VFSVG:""};
  window.__tzVfN=nm=>{nm=String(nm||"").trim();return nm&&Object.keys(DIR).some(k=>DIR[k].vf===true&&String(DIR[k].n||"").trim()===nm)?VFSVG:""};
  if(window.__mock)window.__bcTyping=(p,n,s)=>typingGot(CUR,{p,n,s});// نسخة التجربة فقط (لا Realtime فيها)
  if(!g("bc-css")){const s=document.createElement("style");s.id="bc-css";s.textContent=STYLE;document.head.appendChild(s)}
  if(!window.__bcrq){window.__bcrq=1;document.addEventListener("click",e=>{const b=e.target.closest("[data-bcrq]");if(!b||!X)return;
    const rq={id:b.dataset.bcrq,no:b.dataset.no};if(T()==="w"){if(X.show)X.show();openWh(b.dataset.br,rq)}else openBr(null,rq)})}
  const onSum=()=>{
    const old=SUMS;SUMS={};
    Object.entries(SO).forEach(([cid,s])=>{if(s&&s.br&&s.wh)SUMS[cid]={...s,cid,_old:true,_peer:peerOf(cid)}});
    Object.entries(SN).forEach(([cid,s])=>{if(s&&Array.isArray(s.ps)&&s.ps.includes(X.me))SUMS[cid]={...s,cid,_peer:peerOf(cid)}});
    // 👥 المجموعات اللي أنا عضو فيها
    Object.entries(SG).forEach(([id,s])=>{if(s&&Array.isArray(s.ms)&&s.ms.includes(X.me)){const cid="g_"+id;SUMS[cid]={...s,cid,_g:true,_peer:cid}}});
    if(!first)Object.entries(SUMS).forEach(([cid,s])=>{const l=s.last,o=old[cid]&&old[cid].last;
      if(l&&!mine(cid,l.by)&&N(l.ts)>N(o&&o.ts)&&!(CUR===cid&&X.visible()&&!document.hidden)){
        const who=pname(s._peer,cid);X.toast(`💬 ${who}: ${String(l.t).slice(0,70)}`);if(X.beep)X.beep();
        if(X.notify)X.notify("💬 "+who,String(l.t).slice(0,140),"g"+cid);
      }});
    if(LERR&&CUR&&SUMS[CUR]){LERR=false;listen(GEN)}
    first=false;paintHead();if(CUR)paintMsgs();paintList();paintFab();markRead();
    if(!modal()&&X.onBadge)X.onBadge(unreadTotal());
  };
  let gotO=T()==="d"||T()==="p"||(T()==="w"&&!X.canBr),gotN=false,gotG=false;
  const fire=()=>{if(gotO&&gotN&&gotG)onSum()};
  // أسماء وكنيات وصور اللي في المستودع، وأسماء السائقين
  const again=()=>{paintList();paintHead();if(CUR)paintMsgs();profPaint();try{dispatchEvent(new Event("tz-dir"))}catch(e){}};
  // الحضور: لو أي حد فتح أو قفل، نحدّث القايمة والعنوان بس (مش الرسايل)
  // ⚡ (v368) تغييرات الحضور تأتي متلاحقة (كل دخول/خروج لأي شخص): رسمة واحدة لكل دفعة بدل رسمة لكل حدث
  if(X.app){let pt=0;initPres(X.app,X.me,()=>{if(pt)return;pt=setTimeout(()=>{pt=0;if(!X)return;paintList();paintHead();profPaint()},150)})}
  // "آخر ظهور منذ X د" بيتغيّر مع الوقت
  PRT=setInterval(()=>{if(CUR)paintHead()},60000);
  UND=onSnapshot(collection(X.db,"whdir"),sn=>{DIR={};sn.docs.forEach(d=>{DIR[d.id]=d.data()});again()},()=>{});
  UNA=onSnapshot(collection(X.db,"ava"),sn=>{AVA={};STA={};sn.docs.forEach(d=>{const p=d.data().ph,s0=d.data().st;if(typeof p==="string"&&/^data:image\/jpeg;base64,/.test(p))AVA[d.id]=p;if(typeof s0==="string"&&s0.trim())STA[d.id]=s0.trim().slice(0,80)});again()},()=>{});
  // 👥 (v216) أشخاص الفروع: المستودع اللي بيكلّم الفروع يشوفهم تحت فروعهم
  /* ⛔ (v217) أشخاص الفروع أُلغوا: لا نقرأ bper ولا يظهر أحد منهم في القائمة */
  UNDD=onSnapshot(collection(X.db,"ddir"),sn=>{DDIR={};sn.docs.forEach(d=>{DDIR[d.id]=d.data()});again()},()=>{});
  // محادثاتي: القديمة (فرع مع المستودع) + الجديدة (ps فيها أنا)
  if(T()==="b")UNS=onSnapshot(query(collection(X.db,"dm"),where("br","==",pv(X.me))),sn=>{SO={};sn.docs.forEach(d=>SO[d.id]=d.data());gotO=true;fire()},()=>{gotO=true;fire()});
  else if(T()==="w"&&X.canBr)UNS=onSnapshot(query(collection(X.db,"dm"),where("wh","==",pv(X.me))),sn=>{SO={};sn.docs.forEach(d=>SO[d.id]=d.data());gotO=true;fire()},()=>{gotO=true;fire()});
  UNS2=onSnapshot(query(collection(X.db,"dm"),where("ps","array-contains",X.me)),sn=>{SN={};sn.docs.forEach(d=>SN[d.id]=d.data());gotN=true;fire()},()=>{gotN=true;fire()});
  UNG=onSnapshot(query(collection(X.db,"grp"),where("ms","array-contains",X.me)),sn=>{SG={};sn.docs.forEach(d=>SG[d.id]=d.data());gotG=true;fire()},()=>{gotG=true;fire()});
  if(modal()){
    if(!g("bcfab")){const f=document.createElement("button");f.id="bcfab";f.type="button";f.setAttribute("aria-label","المحادثات");f.onclick=()=>openBr();document.body.appendChild(f)}
    const at=g("mx")||g("out");if(at&&!g("bcme")){const b=document.createElement("button");b.id="bcme";b.type="button";b.onclick=()=>openBr();at.parentNode.insertBefore(b,at)}
    paintFab();
  }
}
export function stopBChat(){
  if(!X)return;stopRec(true);stopPlay();stopPres();clearInterval(PRT);[UNM,UNS,UNS2,UND,UNA,UNDD,UNG,UNBP].forEach(f=>f&&f());UNM=UNS=UNS2=UND=UNA=UNDD=UNG=UNBP=null;BP={};
  CUR=null;GEN++;MSGS=[];SUMS={};SO={};SN={};SG={};DIR={};DDIR={};AVA={};DRAFT={};CTX={};PEND=null;AUD.clear();
  closeMenu();MC.clear();LC.clear();SEENM=new Set();EDT=null;PQ=[];LERR=false;document.documentElement.classList.remove("bc-kb");Object.keys(RPL).forEach(k=>delete RPL[k]);
  typingJoin(null);SRCH={on:false,q:"",hits:[],i:-1};FILT="";UNR=false;Q="";// (v368) بعد الخروج والدخول بحساب آخر: لا تبقى نوافذ الدردشة السابقة ولا فلتر/بحث القائمة
  ["bcfw","bciv","bcgm","bcgi","bclkc","bcpst","bcsel"].forEach(id=>{const v=g(id);if(v)v.remove()});GF=null;FWM=null;
  const m=g("bcm");if(m)m.remove();["bcfab","bcme"].forEach(id=>{const e=g(id);if(e)e.remove()});
  if(ROOT){ROOT.remove();ROOT=null}
  {const v0=g("bcpf");if(v0)v0.remove()}STA={};try{delete window.__tzVf;delete window.__tzVfN}catch(e){}
  X=null;
}

// ---------- مسح الدردشة القديم المشترك (مرة واحدة، من جهاز المالك) ----------
// الدردشة قبل كده كان مشترك (chats/{code} و msgs جوه كل طلب)، فبنمسحه كله علشان محدش يشوف رسايل حد مجدداً.
export async function wipeOldChat(db){
  try{
    if((await getDoc(doc(db,"meta","chatv2"))).exists())return;
    let n=0;const del=async refs=>{for(let i=0;i<refs.length;i+=400){const b=writeBatch(db);refs.slice(i,i+400).forEach(r=>b.delete(r));await b.commit()}n+=refs.length};
    const cs=await getDocs(collection(db,"chats"));
    for(const c of cs.docs)for(const sub of ["msgs","aud"])await del((await getDocs(collection(db,"chats",c.id,sub))).docs.map(d=>doc(db,"chats",c.id,sub,d.id)));
    await del(cs.docs.map(d=>doc(db,"chats",d.id)));
    const rq=(await getDocs(query(collection(db,"requests"),where("msgs","!=",null)))).docs;
    for(let i=0;i<rq.length;i+=400){const b=writeBatch(db);rq.slice(i,i+400).forEach(d=>b.update(doc(db,"requests",d.id),{msgs:deleteField()}));await b.commit()}
    await setDoc(doc(db,"meta","chatv2"),{at:Date.now(),n:n+rq.length});
  }catch(e){console.warn("wipe old chat",e&&(e.code||e.message))}
}
