// 🧪 (v554) المحاكي: بيئة وهمية تعمل قبل أي كود من الصفحة المفتوحة (الفرع أو اللوحة أو السائق). لا تُحمَّل إلا من brsim.html داخل إطار معزول.
// القفل الثاني (بعد منع المتصفح نفسه لأي اتصال خارجي، والإطار المعزول بلا دخول ولا تخزين):
//   التخزين (localStorage/sessionStorage) في الذاكرة، والاتصال بأي مكان خارج ملفات الموقع يرد رداً وهمياً هنا ولا يخرج من الجهاز.
// الحالة (البيانات واللغة والمظهر) تُحفظ في window.name فقط، حتى تبقى بعد إعادة تحميل الصفحة داخل المحاكي (مثل تغيير اللغة).
(function(){
 "use strict";
 if(window.top===window.self||self.origin!=="null")throw new Error("brsim: isolated frame only");
 // window.name = الحالة الصغيرة، ثم سطر جديد، ثم المستندات (منفصلة حتى لا تُعاد كتابتها مع كل حفظ صغير)
 var st=null,raw=String(window.name||""),cut=raw.indexOf("\n"),docs=cut>0?raw.slice(cut+1):"";try{st=JSON.parse(cut>0?raw.slice(0,cut):"null");if(st)st.docs=docs?JSON.parse(docs):null}catch(e){st=null}
 if(!st||st.brsim!==1){
  var q=new URLSearchParams(location.search),br=q.get("br")||"";
  st={brsim:1,code:/^\d{3}$/.test(br)?br:"003",pg:q.get("pg")||"index",who:q.get("as")||"br",ls:{},ss:{},in:1,docs:null};docs="";
  // الفروع المضافة من الإعدادات (أسماء فقط)
  try{var bx=JSON.parse(q.get("x")||"[]").filter(function(b){return /^\d{3}-[^"<>]{1,40}$/.test(b)}).filter(function(b){return !(window.__brsBR||[]).some(function(x){return x.slice(0,3)===b.slice(0,3)})}).slice(0,60);if(bx.length)st.ls.tz_brx=JSON.stringify(bx)}catch(e){}
  st.ls.tz_theme=q.get("th")==="dark"?"dark":"light";st.ls.tz_lang=q.get("l")==="en"?"en":"ar";
  st.ls.np_later=String(Date.now());// لا نسأل عن الإشعارات داخل المحاكي
 }
 // السائق الخارجي يفتح رابط آخر رحلة خارجية جارية
 if(st.pg==="ext"){var xt="simext0000000000000000000000000000000001",xs=0,dd=st.docs||{};Object.keys(dd).forEach(function(p){var t=dd[p];if(p.indexOf("trips/")===0&&t.st==="active"&&t.ext&&t.ext.tok&&t.start>xs){xs=t.start;xt=t.ext.tok}});st.ss.xt=xt}
 var SIM=window.__brsim={st:st,code:st.code,save:null,log:[]};
 // ⚠️ الحفظ فوري: ما يُكتب في window.name لحظة pagehide لا يصل بعد إعادة التحميل، وتغيير اللغة يحفظ ثم يعيد التحميل في نفس اللحظة
 SIM.save=function(){try{window.name=JSON.stringify(st,function(k,v){return k==="docs"&&this===st?undefined:v})+"\n"+docs}catch(e){}};
 SIM.setDocs=function(o){docs=o?JSON.stringify(o):"";SIM.save()};

 // --- التخزين في الذاكرة ---
 var store=function(k){var o=st[k];return new Proxy({
   getItem:function(x){x=String(x);return Object.prototype.hasOwnProperty.call(o,x)?o[x]:null},
   setItem:function(x,v){o[String(x)]=String(v);SIM.save()},
   removeItem:function(x){delete o[String(x)];SIM.save()},
   clear:function(){Object.keys(o).forEach(function(x){delete o[x]});SIM.save()},
   key:function(i){var a=Object.keys(o);return i<a.length?a[i]:null}
  },{get:function(T,x){if(x==="length")return Object.keys(o).length;if(x in T)return T[x];return typeof x==="string"&&Object.prototype.hasOwnProperty.call(o,x)?o[x]:undefined},
     set:function(T,x,v){T.setItem(x,v);return true},ownKeys:function(){return Object.keys(o)},
     getOwnPropertyDescriptor:function(T,x){return Object.prototype.hasOwnProperty.call(o,x)?{value:o[x],enumerable:true,configurable:true,writable:true}:undefined},
     deleteProperty:function(T,x){T.removeItem(x);return true}})};
 var def=function(o,k,v){try{Object.defineProperty(o,k,{configurable:true,enumerable:true,get:function(){return v}})}catch(e){try{o[k]=v}catch(x){}}};
 def(window,"localStorage",store("ls"));def(window,"sessionStorage",store("ss"));

 // --- قاعدة بيانات المتصفح والكاش: غير متاحين في الإطار المعزول، فنرد «فارغ» ---
 var later=function(f){setTimeout(f,0)};
 def(window,"indexedDB",{open:function(){var r={result:null,error:new Error("brsim"),onsuccess:null,onerror:null,onupgradeneeded:null};later(function(){if(r.onerror)r.onerror({target:r,preventDefault:function(){},stopPropagation:function(){}})});return r},deleteDatabase:function(){return {}}});
 def(window,"caches",{open:function(){return Promise.resolve({match:function(){return Promise.resolve()},keys:function(){return Promise.resolve([])},put:function(){return Promise.resolve()},add:function(){return Promise.resolve()},addAll:function(){return Promise.resolve()},delete:function(){return Promise.resolve(true)}})},match:function(){return Promise.resolve()},keys:function(){return Promise.resolve([])},has:function(){return Promise.resolve(false)},delete:function(){return Promise.resolve(true)}});

 // --- عامل الخدمة والإشعارات: لا شيء يُسجَّل ولا يُرسل ---
 var reg={scope:"./",active:null,installing:null,waiting:null,update:function(){return Promise.resolve(reg)},unregister:function(){return Promise.resolve(true)},addEventListener:function(){},removeEventListener:function(){},showNotification:function(){return Promise.resolve()},getNotifications:function(){return Promise.resolve([])},
  pushManager:{getSubscription:function(){return Promise.resolve(null)},subscribe:function(){return Promise.reject(new Error("brsim"))},permissionState:function(){return Promise.resolve("denied")}}};
 def(navigator,"serviceWorker",{controller:null,ready:new Promise(function(){}),register:function(){return Promise.resolve(reg)},getRegistration:function(){return Promise.resolve()},getRegistrations:function(){return Promise.resolve([])},addEventListener:function(){},removeEventListener:function(){},startMessages:function(){}});
 var N=function(){this.close=function(){};this.onclick=null};N.permission="default";N.requestPermission=function(){return Promise.resolve("default")};
 def(window,"Notification",N);
 try{navigator.sendBeacon=function(){return true}}catch(e){}

 // --- الموقع الجغرافي: نقطة وهمية تتحرك ببطء (لا يُطلب مكان الجهاز أبداً)، وإبقاء الشاشة مضاءة: لا شيء ---
 var gn=0,gp=function(ok){return function(){gn++;ok({coords:{latitude:24.7318-gn*.0006,longitude:46.6893-gn*.0004,accuracy:12,speed:9,heading:205,altitude:null,altitudeAccuracy:null},timestamp:Date.now()})}};
 def(navigator,"geolocation",{getCurrentPosition:function(ok){setTimeout(gp(ok),60)},watchPosition:function(ok){setTimeout(gp(ok),60);return setInterval(gp(ok),4000)},clearWatch:function(i){clearInterval(i)}});
 def(navigator,"wakeLock",{request:function(){return Promise.resolve({released:false,release:function(){return Promise.resolve()},addEventListener:function(){},removeEventListener:function(){}})}});
 // --- الاتصال: ملفات الموقع فقط. أي عنوان آخر = رد وهمي من هنا، ويُسجَّل اسمه في SIM.log لاختبار العزل ---
 var real=window.fetch.bind(window),site=new URL(document.baseURI).origin;
 var json=function(o,s){return new Response(JSON.stringify(o),{status:s||200,headers:{"content-type":"application/json"}})};
 window.fetch=function(u,o){
  var url;try{url=new URL(u&&u.url||String(u),document.baseURI)}catch(e){return Promise.reject(new TypeError("Failed to fetch"))}
  if(url.origin===site||url.protocol==="data:"||url.protocol==="blob:"){
   var m=String(o&&o.method||u&&u.method||"GET").toUpperCase();
   if(m!=="GET"&&m!=="HEAD")return Promise.resolve(json({ok:false,sim:true}));
   return real(u,o)}
  SIM.log.push(url.host+url.pathname);if(SIM.log.length>200)SIM.log.shift();
  // السيرفر: رحلة خارجية جديدة (/xnew) وصفحة السائق الخارجي (/x) يرد عليهما brsim-db.js من البيانات التجريبية
  var sv=/workers\.dev$/.test(url.host)&&/^\/(xnew|x)$/.exec(url.pathname);
  if(sv)return new Promise(function(ok){var n=0,go=function(){if(!SIM.server&&n++<200)return setTimeout(go,50);var b=null;try{b=o&&o.body?JSON.parse(o.body):null}catch(e){}ok(json(SIM.server?SIM.server(sv[1],b,url.searchParams.get("t")||""):{ok:false}))};setTimeout(go,60)});
  return new Promise(function(ok,no){setTimeout(function(){
   var rp=/\/rest\/v1\/rpc\/([a-z_]+)$/.exec(url.pathname);
   if(rp){if(rp[1]==="maint_state")return ok(json({on:false}));if(rp[1]==="dev_state")return ok(json({ok:true,lock:false}));return ok(json(null))}
   if(/\/auth\/v1\/health$/.test(url.pathname))return ok(json({}));
   if(/tomtom\.com$/.test(url.host))return no(new TypeError("Failed to fetch"));
   ok(json({ok:true,sim:true}))},60)})};
 var dead=function(){throw new Error("brsim: blocked")};
 def(window,"WebSocket",dead);def(window,"EventSource",dead);def(window,"RTCPeerConnection",undefined);def(window,"BroadcastChannel",undefined);
 var X=window.XMLHttpRequest;if(X){var op=X.prototype.open;X.prototype.open=function(m,u){var url=new URL(u,document.baseURI);if(url.origin!==site&&url.protocol!=="data:"&&url.protocol!=="blob:")throw new Error("brsim: blocked");return op.apply(this,arguments)}}
 window.open=function(){return null};

 // --- الورقة اليدوية داخل اللوحة (sheet.html): تُقرأ كنص وتُفتح داخل نفس العزل ---
 var FS=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,"src");
 Object.defineProperty(HTMLIFrameElement.prototype,"src",{configurable:true,enumerable:true,get:function(){return FS.get.call(this)},set:function(v){
  var f=this;if(!/(^|\/)sheet\.html$/.test(String(v))){FS.set.call(f,v);return}
  real("./sheet.html",{cache:"no-cache"}).then(function(r){return r.text()}).then(function(h){
   h=h.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/i,"").replace(/<script>\/\* منع فتح المنصة داخل إطار[\s\S]*?<\/script>/,"").replace(/<link rel="stylesheet"/gi,'<link crossorigin rel="stylesheet"').replace(/<script src="\.\//gi,'<script crossorigin src="./')
    .replace(/e\.origin!==location\.origin/g,"false").replace(/,location\.origin\)/g,',"*")').replace(/<head[^>]*>/i,function(x){return x+'<script src="./brsim-env.js"><\/script>'});
   f.name=JSON.stringify({brsim:1,code:st.code,pg:"sheet",ls:{tz_theme:st.ls.tz_theme,tz_lang:st.ls.tz_lang,tz_brx:st.ls.tz_brx||"[]"},ss:{},in:1})+"\n";f.srcdoc=h}).catch(function(){})}});

 // --- الصفحات الأخرى (الألعاب والشروط والواتساب) لا تُفتح من داخل المحاكي ---
 document.addEventListener("click",function(e){
  var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(!a||a.hasAttribute("download"))return;var h=a.getAttribute("href")||"";if(!h||h.charAt(0)==="#"||/^(blob|data|javascript):/i.test(h))return;
  e.preventDefault();var t=document.getElementById("toast");if(t){t.textContent="هذا الرابط يُفتح من المنصة نفسها، لا من المحاكي";t.className="on";setTimeout(function(){t.className=""},3000)}},true);
})();
