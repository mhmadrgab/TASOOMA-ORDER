// خدمة بسيطة: من الجهاز أولاً (ملفات المنصة محفوظة لكل نسخة V)، والشبكة لما الملف غير محفوظ، ولو النت قطع تفتح آخر نسخة من الصفحة. لا تخزين لبيانات المنصة.
const V="tasooma-v607";
const SHELL=["./index.html","./admin.html","./lazy.js","./ui.css","./ui.js","./icons.js","./mnt.js","./mkt.js","./mkt-core.js","./mkt-views.js","./mkt-css.js","./mkt-perf.js","./i18n.js","./i18n-en.js","./maint.html","./smode.js","./bdev.js","./bdevadm.js","./tzprint.js","./cs.js","./ivl.js","./ivlcore.js","./workers.js","./clean.js","./bchat.js","./bchat-css.js","./bclink.js","./prof.js","./audit.js","./backup.js","./dash.js","./fb.js","./sb-lib.js","./sbcore.js","./sb-config.js","./cust.js","./notify.js","./br-extra.js","./ad-extra.js","./fleet.js","./map.js","./zoom.js","./att.js","./gifts.js","./unf.js","./brsheet.js","./boh.js","./docv.js","./po.js","./porcv.js","./privacy.html","./terms.html","./legal.css","./cat.js","./health.js","./pwself.js","./tzset.js","./inv.js","./inv.css","./inv-ui.js","./inv-chart.js","./inv-data.js","./inv-model.js","./inv-rules.js","./inv-query.js", "./inv-life.js", "./inv-branch-card.js", "./inv-why.js", "./inv-buying.js", "./inv-brief.js","./inv-report.js","./inv-pivot.js","./inv-desk.js","./inv-desk-settings.js","./inv-home.js","./inv-short.js","./inv-piles.js","./inv-move.js","./inv-bar.js","./inv-sales.js","./inv-slips.js","./inv-purch.js","./inv-pivot-grid.js","./inv-pivot-fields.js","./inv-pivot-saved.js","./inv-pivot-page.js","./inv-table.js","./inv-ask.js","./inv-lexicon.js","./inv-search.js","./inv-filters.js","./inv-picker.js","./inv-parts.js","./inv-orders.js","./inv-summary.js", "./inv-why-page.js", "./inv-branches.js", "./inv-buying-page.js","./inv-needs.js","./inv-items.js","./inv-item.js","./inv-alerts.js","./inv-settings.js","./inv-link.js","./inv-files.js","./inv-history.js","./inv-pack.js","./sheets.js","./branch-names.js","./theeb.js","./theeb.css","./call.js","./staff.js","./ann.js","./short.js","./pres.js","./track.js","./notes.js","./brstock.js","./shfind.js","./dmap.js","./brnav.js","./bcus.js","./bday.js","./hr.js","./hrcore.js","./hrprint.js","./hrforms.js","./ev.js","./evcore.js","./bt.js","./btcard.js","./tzflt.js","./btcore.js","./tg.js","./tgcore.js","./rce.js","./rcepost.js","./rcefin.js","./brmy.js","./brmycore.js","./rcecore.js","./trf.js","./trfcore.js","./games.js","./cupadm.js","./brsimadm.js","./cupcore.js","./cup.html","./cup.js","./cupfilm.js","./cupsay.js","./cuppost.js","./blskin.js","./blsnd.js","./tasks.js","./space.js","./pimg.js","./errand.js","./driver.html","./ext.html","./manifest-driver.json","./icon-192.png"];
// (15 نوفمبر 2026) لو التنزيل فشل (نت ضعيف) التثبيت بيفشل والنسخة القديمة الكاملة بتفضل شغّالة، والمتصفح بيحاول تاني بعدين.
// (كان الفشل بيتبلع فالنسخة الجديدة تشتغل بكاش ناقص وتمسح القديم ← كل ملف من النت ← شاشة بيضا طويلة)
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"}))).then(()=>Promise.all(EXTRA.map(u=>c.add(new Request(u,{cache:"reload"})).catch(()=>{}))))).then(()=>self.skipWaiting()))});
// ملفات مفيدة بلا نت (أيقونات التطبيق المثبّت وبياناته): لو واحد منها غير موجود لا يفشل التثبيت
const EXTRA=["./manifest.json","./manifest-admin.json","./icon-512.png"];
// (16 نوفمبر 2026) الصفحة بتسأل "إنت أنهي نسخة؟" علشان تعرض رقم النسخة بعد التحديث
let PENDC=null;// {id,act,ts}: ضغطة "رد/رفض" على إشعار مكالمة والمنصة مقفولة (17 نوفمبر 2026)
self.addEventListener("message",e=>{const d=e.data;if(d&&d.t==="ver"&&e.source)e.source.postMessage({t:"ver",v:V});
 if(d&&d.t==="call-pend"&&e.source&&PENDC){const p=PENDC;PENDC=null;if(Date.now()-p.ts<60000)e.source.postMessage({t:"tz-call",id:p.id,act:p.act})}});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);if(u.origin!==location.origin||/\.(apk|mp4)$/.test(u.pathname))return;// ملف تطبيق السواقين: تحميل عادي من غير تخزين
 // (14 نوفمبر 2026، "المنصة تقيلة") من الجهاز الأول: ملفات المنصة بتتنزّل مرة واحدة لكل نسخة (V) وقت التثبيت، وبعدها بتفتح من الجهاز فوراً
 // من غير ما تستنى النت (كان كل ملف بيسأل GitHub كل فتحة، ~36 ملف = ثواني على شبكة الموبايل).
 // التحديث: أي رفع جديد بيغيّر V هنا ← المتصفح بيلاحظ إن sw.js اتغيّر ← بينزّل النسخة الجديدة كلها في الخلفية ← ui.js بيعمل ريفرش مرة واحدة.
 // ⚠️ لازم V يتغيّر مع كل رفع (وإلا الأجهزة هتفضل بالنسخة القديمة).
 const nav=r.mode==="navigate",key=nav?(/\/$/.test(u.pathname)?new URL("./index.html",self.registration.scope).href:u.origin+u.pathname):r;
 e.respondWith(caches.open(V).then(c=>c.match(key,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&res.type==="basic"&&!res.redirected)c.put(key,res.clone());return res})))
  .catch(()=>caches.match(key,{ignoreSearch:true}).then(h=>h||(nav?offPage():fetch(r)))));
});
// 📡 (21 نوفمبر 2026) صفحة غير محفوظة والنت مقطوع: بدل صفحة المتصفح البيضاء نعرض صفحة بهوية المنصة تعيد المحاولة وحدها
function offPage(){
 const h='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#2a1d2c"><title>تاسومة</title>'+
  '<style>body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#2a1d2c;color:#f3edf1;font:17px/1.8 Tahoma,sans-serif;text-align:center;padding:24px}b{font-size:13px;letter-spacing:.5em;color:#b48aab}p{margin:0;color:#b9a9ba;font-size:15px}a{background:#b48aab;color:#2a1d2c;text-decoration:none;font-weight:700;padding:12px 28px;border-radius:14px}</style></head>'+
  '<body><b>TASOOMA</b><div>لا يوجد اتصال بالإنترنت</div><p>ستفتح المنصة تلقائياً فور عودة الاتصال</p><a href="">إعادة المحاولة</a>'+
  '<script>addEventListener("online",function(){location.reload()});setInterval(function(){if(navigator.onLine)location.reload()},15000)</script></body></html>';
 return new Response(h,{status:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
}
// الإشعارات اللي الصفحة نفسها بتعرضها (لما تكون مفتوحة ومش قدامه): الضغط عليها بيفتح الرابط
// 📞 (17 نوفمبر 2026) إشعار المكالمة: "رد" بيفتح المنصة ويرد على طول، "رفض" بيرفض (لو المنصة مفتوحة من غير ما تظهر قدامه)
// إشعارات Firebase نفسها شايلة الرابط جوه FCM_MSG، فبنقراه من هناك ونوقف معالج Firebase علشان مايفتحش مرتين
self.addEventListener("notificationclick",e=>{
 const nd=e.notification.data||{},fm=nd.FCM_MSG||null;
 let l=nd.link||(fm&&((fm.data&&fm.data.link)||(fm.fcmOptions&&fm.fcmOptions.link)||(fm.notification&&fm.notification.click_action)))||"";
 if(!l||typeof l!=="string")return;
 if(/[?&]call=/.test(l)){
  e.notification.close();if(fm)e.stopImmediatePropagation();
  const act=e.action==="reject"?"rej":"acc",id=(l.match(/[?&]call=([^&#]+)/)||[])[1]||"";
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
   const c=cs.find(w=>w.url.split("?")[0]===l.split("?")[0]);
   if(c){c.postMessage({t:"tz-call",act,id});return act==="rej"?null:c.focus().catch(()=>{})}
   PENDC={id,act,ts:Date.now()};return clients.openWindow(l);
  }));
  return;
 }
 if(fm){e.notification.close();e.stopImmediatePropagation();e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{const c=cs.find(w=>w.url.split("?")[0]===l.split("?")[0]);return c?c.focus().then(w=>w&&w.navigate?w.navigate(l):w).catch(()=>clients.openWindow(l)):clients.openWindow(l)}));return}
 e.notification.close();
 e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{const c=cs.find(w=>w.url.split("?")[0]===l.split("?")[0]);return c?c.focus().then(w=>w&&w.navigate?w.navigate(l):w).catch(()=>clients.openWindow(l)):clients.openWindow(l)}));
});
// إشعارات الموبايل والتطبيق مقفول (Firebase Cloud Messaging): المكتبة بتعرض الإشعار لوحدها، والضغط عليه بيفتح الصفحة
// 🔔 (v179) سجل الإشعارات: كل إشعار يوصل الجهاز يتحفظ في IndexedDB (tz-notes)، وصفحة المنصة بتنقله للسجل (notes.js) أول ما تفتح.
// ماعدا المكالمات. مابنعرضش حاجة هنا (Firebase هي اللي بتعرض الإشعار).
self.addEventListener("push",e=>{let d=null;try{d=e.data&&e.data.json()}catch(x){d=null}if(!d||typeof d!=="object")return;
 const n=d.notification||{},dt=d.data||{},tag=String(dt.tag||"");
 // ⚡ (v213) مكالمة واردة والمنصة مفتوحة: نبلّغ الصفحة فوراً برقم المكالمة (ترن من غير انتظار السماع اللحظي)
 if(tag.indexOf("call")===0&&dt.type!=="callend"&&/^[A-Za-z0-9_-]{8,64}$/.test(tag.slice(4)))e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{cs.forEach(c=>{try{c.postMessage({t:"tz-call-in",id:tag.slice(4)})}catch(x){}})}).catch(()=>{}));
 if(dt.type==="call"||dt.type==="callend"||tag.indexOf("call")===0)return;
 const t=String(n.title||dt.t||"").slice(0,140),b=String(n.body||dt.b||"").slice(0,400),l=String((d.fcmOptions&&d.fcmOptions.link)||dt.link||n.click_action||"").slice(0,300);if(!t&&!b)return;
 e.waitUntil(new Promise(ok=>{try{const r=indexedDB.open("tz-notes",1);r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains("n"))db.createObjectStore("n",{keyPath:"id",autoIncrement:true})};r.onerror=()=>ok();
  r.onsuccess=()=>{const db=r.result;try{const tx=db.transaction("n","readwrite"),s=tx.objectStore("n");s.add({t,b,l,at:Date.now()});tx.oncomplete=()=>{db.close();ok()};tx.onerror=()=>{db.close();ok()}}catch(x){db.close();ok()}}}catch(x){ok()}}));
});
try{
 importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");
 firebase.initializeApp({apiKey:"AIzaSyDSMJmTT9Ed3hQYIe2zGhEUKKt0qTL3ZwM",authDomain:"tasooma-ad4fe.firebaseapp.com",projectId:"tasooma-ad4fe",storageBucket:"tasooma-ad4fe.firebasestorage.app",messagingSenderId:"463966731953",appId:"1:463966731953:web:6b43696b49837494d82c90"});
 firebase.messaging();
}catch(e){}
