// 🧪 (v554) محاكي الفرع: بيئة وهمية تعمل قبل أي كود من صفحة الفرع. لا تُحمَّل إلا من brsim.html داخل إطار معزول.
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
  st={brsim:1,code:/^\d{3}$/.test(br)?br:"003",ls:{},ss:{},in:1,docs:null};docs="";
  st.ls.tz_theme=q.get("th")==="dark"?"dark":"light";st.ls.tz_lang=q.get("l")==="en"?"en":"ar";
  st.ls.np_later=String(Date.now());// لا نسأل عن الإشعارات داخل المحاكي
 }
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

 // --- الاتصال: ملفات الموقع فقط. أي عنوان آخر = رد وهمي من هنا، ويُسجَّل اسمه في SIM.log لاختبار العزل ---
 var real=window.fetch.bind(window),site=new URL(location.href).origin;
 var json=function(o,s){return new Response(JSON.stringify(o),{status:s||200,headers:{"content-type":"application/json"}})};
 window.fetch=function(u,o){
  var url;try{url=new URL(u&&u.url||String(u),document.baseURI)}catch(e){return Promise.reject(new TypeError("Failed to fetch"))}
  if(url.origin===site||url.protocol==="data:"||url.protocol==="blob:"){
   var m=String(o&&o.method||u&&u.method||"GET").toUpperCase();
   if(m!=="GET"&&m!=="HEAD")return Promise.resolve(json({ok:false,sim:true}));
   return real(u,o)}
  SIM.log.push(url.host+url.pathname);if(SIM.log.length>200)SIM.log.shift();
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
})();
