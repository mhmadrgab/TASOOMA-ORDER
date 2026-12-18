// 🔐 (v509، 18 ديسمبر 2026) قفل حساب الفرع على أجهزته بمفتاح الجهاز (Passkey / WebAuthn). طلب محمد: «كل حساب فرع ميفتحش غير في فرعه».
//   صفحة الفرع تسأل القاعدة dev_state() عند الفتح وكل دقيقة: لو الفرع مقفول والجلسة غير مؤكَّدة ← شاشة «تأكيد جهاز الفرع» فوق كل شيء.
//   التأكيد: السيرفر يعطي تحدياً (/devchal) ← الجهاز يوقّعه بمفتاحه المحفوظ في شريحة الأمان (PIN أو بصمة) ← السيرفر يتحقق (/devok) ويؤكّد الجلسة 16 ساعة.
//   التسجيل (مرة لكل جهاز): رمز المرة الواحدة من الإدارة ← الجهاز ينشئ مفتاحاً ← /devreg يحفظ المفتاح العام فقط.
//   لا يخزّن أي سر في المتصفح: tz_devk = رقم المفتاح (تلميح لا أكثر). القفل نفسه في القواعد (branch_on). ES2018 بلا ?. ولا ??
(function(){
 "use strict";
 if(window.tzDev)return;
 var SB="https://kycuhijnrzoqggonrsbx.supabase.co",VP="https://tasooma-push.tasooma.workers.dev/sb",WK="https://tasooma-push.tasooma.workers.dev",K="sb_publishable_CKCnA4MaSdGltJWsIrREaQ_guOg-CPa";
 var ST=null,box=null,mode="",busy=false,timer=null,fast=null,T=window.__tzDevTest||null;// T: نقاط اختبار (نسخة التجربة فقط)
 function sess(){/* (v510) صفحة الفرع تحفظ الدخول في tz-sb-branch (makeFb("branch"))، واللوحة في tz-sb-admin */try{return JSON.parse(localStorage.getItem("tz-sb-branch")||localStorage.getItem("tz-sb-admin")||"null")}catch(e){return null}}
 function tok(){var s=sess();return s&&s.access_token||""}
 function mail(){var s=sess();return String(s&&s.user&&s.user.email||"").toLowerCase()}
 function brOf(){var m=/^(\d{3})@tasooma\.app$/.exec(mail());return m?m[1]:""}
 function hint(){try{return localStorage.getItem("tz_devk")||""}catch(e){return""}}
 function E(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
 function b64u(b){var u=new Uint8Array(b),s="";for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
 function ub64(s){s=String(s||"").replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";var a=atob(s),u=new Uint8Array(a.length);for(var i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u}
 function state(){
  if(T&&T.state)return T.state();
  var via="";try{via=localStorage.getItem("tz_via")}catch(e){}
  return fetch((via==="p"?VP:SB)+"/rest/v1/rpc/dev_state",{method:"POST",headers:{apikey:K,authorization:"Bearer "+tok(),"content-type":"application/json"},body:"{}",cache:"no-store"})
   .then(function(r){return r.ok?r.json():null});
 }
 function srv(path,body){
  if(T&&T.srv)return T.srv(path,body);
  return fetch(WK+path,{method:"POST",headers:{authorization:"Bearer "+tok(),"content-type":"application/json"},body:JSON.stringify(body||{})})
   .then(function(r){return r.json().catch(function(){return {}}).then(function(j){j=j||{};j.st=r.status;return j})});
 }
 function can(){return !!(window.PublicKeyCredential&&navigator.credentials&&navigator.credentials.create)}
 var MSG={"dev/code":"الرمز غير صحيح أو انتهت صلاحيته. اطلب رمزاً جديداً من الإدارة.","dev/full":"لهذا الفرع خمسة أجهزة مسجّلة، وهو الحد الأقصى. اطلب من الإدارة حذف جهاز قديم.",
  "dev/dup":"هذا الجهاز مسجّل من قبل.","dev/unknown":"هذا الجهاز غير مسجّل لهذا الفرع.","dev/sig":"لم يتطابق مفتاح الجهاز. سجّل الجهاز من جديد برمز من الإدارة.",
  "dev/challenge":"انتهت مهلة المحاولة. حاول مرة أخرى.","dev/auth":"لم يؤكّد الجهاز هويتك. استخدم رقم PIN أو البصمة.","dev/rate":"محاولات كثيرة. انتظر قليلاً ثم حاول.",
  "dev/login":"انتهت الجلسة. سجّل الدخول من جديد.","dev/no-session":"انتهت الجلسة. سجّل الدخول من جديد."};
 function say(t,good){var e=box&&box.querySelector(".bdv-e");if(e){e.textContent=t||"";e.style.color=good?"#3f4a22":"#c4362b"}}
 function fail(e,j){
  busy=false;paint();
  if(j&&j.code)return say(MSG[j.code]||"تعذّر التأكيد. حاول مرة أخرى.");
  var n=e&&e.name||"";
  say(n==="NotAllowedError"?"أُلغيت العملية أو هذا الجهاز لا يحمل مفتاح هذا الفرع.":n==="InvalidStateError"?"هذا الجهاز مسجّل من قبل.":n==="NotSupportedError"||n==="SecurityError"?"هذا المتصفح لا يدعم مفتاح الجهاز هنا.":"تعذّر الاتصال. تأكد من الإنترنت ثم حاول.");
 }
 // ---------- التأكيد اليومي ----------
 function confirmDev(){
  if(busy)return;if(!can())return say("هذا المتصفح لا يدعم مفتاح الجهاز. استخدم Chrome أو Edge على ويندوز 10 أو 11.");
  busy=true;paint();say("");
  var ids=(ST&&ST.ids||[]),h=hint(),use=h&&ids.indexOf(h)>=0?[h]:ids;
  srv("/devchal").then(function(c){
   if(!c||!c.chal)return fail(null,c||{});
   return navigator.credentials.get({publicKey:{challenge:new TextEncoder().encode(c.chal),rpId:location.hostname,userVerification:"required",timeout:60000,
     allowCredentials:use.map(function(id){return {type:"public-key",id:ub64(id)}})}}).then(function(cr){
    var r=cr.response;
    return srv("/devok",{id:b64u(cr.rawId),cd:b64u(r.clientDataJSON),ad:b64u(r.authenticatorData),sig:b64u(r.signature)}).then(function(j){
     if(!j||!j.ok)return fail(null,j||{});
     try{localStorage.setItem("tz_devk",b64u(cr.rawId))}catch(e){}
     done("تم تأكيد جهاز الفرع.");
    });
   });
  }).catch(function(e){fail(e)});
 }
 // ---------- تسجيل جهاز جديد ----------
 function registerDev(){
  if(busy)return;if(!can())return say("هذا المتصفح لا يدعم مفتاح الجهاز. استخدم Chrome أو Edge على ويندوز 10 أو 11.");
  var code=(box.querySelector("#bdv-code").value||"").toUpperCase().replace(/[^A-Z0-9]/g,""),nm=(box.querySelector("#bdv-nm").value||"").trim().slice(0,40);
  if(code.length<8)return say("اكتب رمز التسجيل الذي أعطته لك الإدارة.");
  busy=true;paint();say("");
  var br=brOf(),uid=new Uint8Array(16);crypto.getRandomValues(uid);
  srv("/devchal").then(function(c){
   if(!c||!c.chal)return fail(null,c||{});
   return navigator.credentials.create({publicKey:{rp:{name:"TASOOMA",id:location.hostname},user:{id:uid,name:"branch-"+br,displayName:"TASOOMA "+br},
     challenge:new TextEncoder().encode(c.chal),pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],
     authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required",residentKey:"discouraged"},attestation:"none",timeout:60000}}).then(function(cr){
    var r=cr.response;
    if(!r.getPublicKey||!r.getAuthenticatorData)return fail({name:"NotSupportedError"});
    var pk=r.getPublicKey();if(!pk)return fail({name:"NotSupportedError"});
    return srv("/devreg",{code:code,n:nm,id:b64u(cr.rawId),pk:b64u(pk),alg:r.getPublicKeyAlgorithm(),cd:b64u(r.clientDataJSON),ad:b64u(r.getAuthenticatorData())}).then(function(j){
     if(!j||!j.ok)return fail(null,j||{});
     try{localStorage.setItem("tz_devk",b64u(cr.rawId))}catch(e){}
     done("تم تسجيل هذا الجهاز لفرعك.");
    });
   });
  }).catch(function(e){fail(e)});
 }
 function done(t){busy=false;say(t,true);setTimeout(function(){if(T&&T.done)return T.done();location.reload()},900)}
 // ---------- الشاشة ----------
 var CSS="#bdvlk{position:fixed;inset:0;z-index:2147482000;background:rgba(42,29,44,.94);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;font-family:Cairo,sans-serif}"
  +"#bdvlk .bdv-k{background:#fffaf3;color:#2a1d2c;border-radius:18px;max-width:440px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 24px 60px -20px rgba(20,16,21,.8)}"
  +"#bdvlk .bdv-ic{font-size:40px;line-height:1;margin-bottom:8px}#bdvlk h2{margin:0 0 8px;font-size:20px;font-weight:800}#bdvlk p{margin:0 0 14px;font-size:14px;line-height:1.9;color:#74687a}"
  +"#bdvlk .bdv-b{display:block;width:100%;border:0;border-radius:12px;padding:13px;font:800 15px Cairo,sans-serif;background:#5f3a59;color:#fffaf3;cursor:pointer;margin-top:8px}"
  +"#bdvlk .bdv-b[disabled]{opacity:.55;cursor:wait}#bdvlk .bdv-l{background:none;border:0;color:#5f3a59;font:700 13px Cairo,sans-serif;cursor:pointer;margin-top:12px;text-decoration:underline;padding:6px}"
  +"#bdvlk .bdv-f{display:block;text-align:start;font-size:13px;font-weight:700;margin:10px 0 4px}#bdvlk input{width:100%;box-sizing:border-box;border:1px solid #e3d5c3;background:#f6eee3;color:#2a1d2c;border-radius:10px;padding:11px;font:700 16px Cairo,sans-serif}"
  +"#bdvlk #bdv-code{text-align:center;letter-spacing:2px;direction:ltr}#bdvlk .bdv-e{min-height:22px;font-size:13px;font-weight:700;margin:10px 0 0}#bdvlk .bdv-br{display:inline-block;background:#f2e5ee;color:#5f3a59;border-radius:999px;padding:2px 12px;font-weight:800;font-size:13px;margin-bottom:10px}";
 function paint(){
  if(!mode){if(box){box.remove();box=null}return}
  if(!box){
   if(!document.getElementById("bdv-css")){var s=document.createElement("style");s.id="bdv-css";s.textContent=CSS;document.head.appendChild(s)}
   box=document.createElement("div");box.id="bdvlk";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");document.body.appendChild(box);
   box.addEventListener("click",function(ev){var b=ev.target.closest("[data-bdv]");if(!b)return;var a=b.getAttribute("data-bdv");
    if(a==="ok")confirmDev();else if(a==="reg")registerDev();else if(a==="toreg"){mode=mode==="free"?"free":"reg";box._v="reg";box._m="";paint()}
    else if(a==="tok"){box._v="ok";box._m="";paint()}else if(a==="x"){mode="";paint()}
    else if(a==="out"){try{localStorage.removeItem("tz-sb-branch");localStorage.removeItem("tz-sb-admin")}catch(e){}location.reload()}});
   box.addEventListener("keydown",function(ev){if(ev.key==="Enter"&&ev.target.tagName==="INPUT"){ev.preventDefault();registerDev()}});
  }
  var lock=mode!=="free",ids=ST&&ST.ids||[],v=box._v||(lock&&ids.length?"ok":"reg"),key=mode+"|"+v+"|"+(busy?1:0);
  if(box._m===key)return;
  var keep={};box.querySelectorAll("input").forEach(function(i){keep[i.id]=i.value});var err=box.querySelector(".bdv-e"),et=err?err.textContent:"",ec=err?err.style.color:"";
  box._m=key;
  var head='<div class="bdv-ic" aria-hidden="true">'+(v==="ok"?"🔒":"🖥")+'</div><div class="bdv-br" data-notr>'+E(brOf())+'</div>';
  box.innerHTML='<div class="bdv-k">'+head+(v==="ok"
   ?'<h2>تأكيد جهاز الفرع</h2><p>حساب هذا الفرع يعمل على أجهزة الفرع المسجّلة فقط. أكّد أنك على جهاز الفرع برقم PIN أو البصمة.</p>'
    +'<button type="button" class="bdv-b" data-bdv="ok"'+(busy?" disabled":"")+'>'+(busy?"جارٍ التأكيد…":"تأكيد جهاز الفرع")+'</button><p class="bdv-e" role="alert"></p>'
    +'<button type="button" class="bdv-l" data-bdv="toreg">تسجيل هذا الجهاز برمز من الإدارة</button>'
   :'<h2>تسجيل هذا الجهاز لفرعك</h2><p>'+(lock&&!ids.length?"لا يوجد جهاز مسجّل لهذا الفرع بعد. ":"")+'اطلب رمز التسجيل من الإدارة واكتبه هنا. يُسجَّل الجهاز مرة واحدة، ومفتاحه يبقى داخل الجهاز ولا يُنسخ.</p>'
    +'<label class="bdv-f" for="bdv-code">رمز التسجيل</label><input id="bdv-code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" data-notr>'
    +'<label class="bdv-f" for="bdv-nm">اسم الجهاز (اختياري)</label><input id="bdv-nm" maxlength="40" placeholder="مثال: كمبيوتر الكاشير" data-notr>'
    +'<button type="button" class="bdv-b" data-bdv="reg"'+(busy?" disabled":"")+'>'+(busy?"جارٍ التسجيل…":"تسجيل الجهاز")+'</button><p class="bdv-e" role="alert"></p>'
    +(lock&&ids.length?'<button type="button" class="bdv-l" data-bdv="tok">رجوع لتأكيد الجهاز</button>':""))
   +(lock?'<div><button type="button" class="bdv-l" data-bdv="out">تسجيل الخروج</button></div>':'<div><button type="button" class="bdv-l" data-bdv="x">إغلاق</button></div>')+'</div>';
  Object.keys(keep).forEach(function(id){var i=box.querySelector("#"+id);if(i)i.value=keep[id]});
  var e2=box.querySelector(".bdv-e");if(e2&&et){e2.textContent=et;e2.style.color=ec}
  if(window.TZL&&typeof window.TZL.apply==="function"){try{window.TZL.apply(box)}catch(e){}}
 }
 function check(){
  if(busy||!brOf()||!tok())return;
  state().then(function(s){
   if(!s||typeof s!=="object")return;
   ST=s;if(fast){clearInterval(fast);fast=null}
   if(s.lock&&!s.ok){if(mode!=="lock"&&mode!=="reg"){mode="lock";if(box)box._v="";paint()}}
   else if(mode==="lock"||mode==="reg"){mode="";paint();if(!(T&&T.done))location.reload()}
  }).catch(function(){});
 }
 // من إعدادات الفرع: تسجيل الجهاز قبل تشغيل القفل
 window.tzDev={
  row:function(row,GO){return brOf()?'<section class="tzst-s"><h4>جهاز الفرع</h4><div class="tzst-c">'+row("🖥","تسجيل هذا الجهاز لفرعك","برمز من الإدارة، ليعمل حساب الفرع على أجهزته فقط",GO,'data-tzs="ext:dev"')+'</div></section>':""},
  open:function(){if(mode)return;mode="free";if(box)box._v="reg";paint();var i=box&&box.querySelector("#bdv-code");if(i)i.focus()},
  check:check,state:function(){return ST}
 };
 function start(){check();fast=setInterval(check,5000);timer=setInterval(function(){if(!document.hidden)check()},60000);
  document.addEventListener("visibilitychange",function(){if(!document.hidden)check()})}
 if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
})();
