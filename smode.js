// 🛠 (v481، 15 ديسمبر 2026) وضع الصيانة: كل صفحة تسأل القاعدة maint_state() عند الفتح وكل 30 ثانية (والصفحة ظاهرة فقط).
//   الصيانة شغّالة (محمد شغّلها من SQL Editor بـ priv.maint_on) ← الصفحة تنتقل لـ maint.html (وتتوقف كل مؤقتاتها) وترجع وحدها بعدها.
//   المالك الأصلي (me:true) يفضل داخل وتظهر له شارة صغيرة. القاعدة لا ترد (خطأ 5xx) 3 مرات ورا بعض ← نفس الشاشة برسالة «لا تستجيب».
//   انقطاع إنترنت الجهاز نفسه لا يحوّل لشيء (له شريطه الخاص). لا يكتب أي بيانات. ES2018 بلا ?. ولا ??
(function(){
 "use strict";
 if(window.__tzSm)return;window.__tzSm=1;
 var SB="https://kycuhijnrzoqggonrsbx.supabase.co",VP="https://tasooma-push.tasooma.workers.dev/sb",K="sb_publishable_CKCnA4MaSdGltJWsIrREaQ_guOg-CPa";
 var page=(location.pathname.split("/").pop()||"index.html");
 if(!/\.html$/i.test(page))page="index.html";
 if(/^maint\.html$/i.test(page))return;
 var via="";try{via=localStorage.getItem("tz_via")}catch(e){}
 // ext.html (السائق الخارجي) مسموح له workers.dev فقط في CSP، فيسأل من الطريق الاحتياطي
 var U=(via==="p"||/^ext\.html$/i.test(page)?VP:SB)+"/rest/v1/rpc/maint_state";
 var bad=0,gone=false,badge=null;
 function tok(){try{var v=JSON.parse(localStorage.getItem("tz-sb-admin")||"null");return v&&v.access_token||""}catch(e){return""}}
 function ask(tk){var h={apikey:K,"content-type":"application/json"};if(tk)h.authorization="Bearer "+tk;return fetch(U,{method:"POST",headers:h,body:"{}",cache:"no-store"})}
 function go(down){if(gone)return;gone=true;
  var r=page+location.search+location.hash;
  location.replace("./maint.html?r="+encodeURIComponent(r)+(down?"&d=1":""))}
 // شارة للمالك وحده: الصيانة شغّالة والكل غيرك يرى شاشة الصيانة
 function own(on){
  if(!on){if(badge){badge.remove();badge=null}return}
  if(badge||!document.body)return;
  badge=document.createElement("div");badge.id="smdown";
  badge.setAttribute("style","position:fixed;bottom:14px;left:14px;z-index:2147483000;background:#5f3a59;color:#fffaf3;font:700 12px/1.6 Cairo,sans-serif;padding:6px 14px;border-radius:999px;box-shadow:0 8px 22px -10px rgba(42,29,44,.6);pointer-events:none");
  badge.textContent="وضع الصيانة يعمل: الحفظ مقفول للجميع عداك";
  document.body.appendChild(badge);
 }
 function chk(){
  if(gone||document.hidden)return;
  var tk=tok();
  ask(tk).then(function(r){return r.status===401&&tk?ask(""):r}).then(function(r){
   if(r.status>=500){if(++bad>=3)go(true);return}
   bad=0;if(!r.ok)return;                 // 404 = القواعد لم تُلصق بعد: لا شيء
   return r.json().then(function(s){
    if(!s)return;
    if(s.on&&!s.me)return go(false);
    own(!!(s.on&&s.me));
   });
  }).catch(function(){});                 // انقطاع الشبكة: لا قرار
 }
 chk();setInterval(chk,30000);
 document.addEventListener("visibilitychange",function(){if(!document.hidden)chk()});
})();
