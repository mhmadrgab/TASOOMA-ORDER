/* 📱🖨 (v491) الطباعة وحفظ الملفات على الآيفون.
   تطبيق الآيفون المثبّت على الشاشة الرئيسية (اللي المنصة بتطلبه للإشعارات) بيتجاهل window.print() وتنزيل الملفات (<a download>) بصمت.
   الحل: ui.js يحوّل له الطباعة والتنزيل لهنا:
   - tzPrintNow(snap): الصفحة بشكل الطباعة (قواعد @media print نفسها) ← صور بمقاس A4 (html2canvas) ← ملف PDF ← زر «طباعة أو حفظ»
     يفتح قائمة المشاركة في الآيفون (فيها «طباعة» و«حفظ في الملفات» وواتساب).
   - tzSaveFile(blob,name): نفس الزر لأي ملف (صورة، PDF، إكسل، CSV)، والصورة تظهر كمان (ضغطة مطولة ← حفظ في الصور).
   لا يغيّر أي بيانات، ولا يرسل شيئاً لأي مكان: كل شيء داخل الجهاز. سكريبت عادي (ليس module) ومكتوب ES2018. */
(function(){
 if(window.__tzPrintReady)return;
 var H2C="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
 var PW=688,PH=1033,SC=2;// عرض وطول محتوى صفحة A4 (210×297 مم بهوامش 14/12 مم) بالبكسل، والدقة ×2
 var E=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
 function loadH2C(){
  if(window.html2canvas)return Promise.resolve();
  if(loadH2C.p)return loadH2C.p;
  loadH2C.p=new Promise(function(ok,no){var s=document.createElement("script");s.src=H2C;s.onload=function(){window.html2canvas?ok():no(new Error("h2c"))};s.onerror=function(){loadH2C.p=null;no(new Error("h2c"))};document.head.appendChild(s)});
  return loadH2C.p;
 }
 // ---------- النافذة ----------
 var CSS="#tzpx{position:fixed;inset:0;z-index:2147483000;background:rgba(20,16,21,.72);display:flex;align-items:flex-end;justify-content:center;font-family:inherit;direction:rtl}"+
 "#tzpx .px-b{background:#fffaf3;color:#2a1d2c;width:100%;max-width:520px;max-height:92vh;border-radius:22px 22px 0 0;padding:18px 16px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px;box-shadow:0 -10px 40px rgba(0,0,0,.3)}"+
 "#tzpx h3{margin:0;font-size:18px;font-weight:800}#tzpx .px-s{margin:0;color:#74687a;font-size:14px;line-height:1.6}"+
 "#tzpx .px-v{overflow:auto;-webkit-overflow-scrolling:touch;flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;align-items:center;background:#f3edf1;border-radius:14px;padding:10px}"+
 "#tzpx .px-v img{max-width:100%;height:auto;background:#fff;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.15);-webkit-touch-callout:default;user-select:auto}"+
 "#tzpx .px-f{font-size:44px;line-height:1;padding:18px 0 8px}#tzpx .px-n{font-weight:700;word-break:break-all;text-align:center;font-size:14px;padding-bottom:10px}"+
 "#tzpx .px-a{display:flex;gap:10px}#tzpx .px-a button{font:inherit;font-weight:800;font-size:16px;border:0;border-radius:14px;padding:14px 12px;cursor:pointer;flex:1}"+
 "#tzpx .px-go{background:#8a5a83;color:#fff}#tzpx .px-go:disabled{opacity:.55}#tzpx .px-x{background:#f2e5ee;color:#2a1d2c;flex:0 0 34%!important}"+
 "#tzpx .px-w{display:flex;align-items:center;justify-content:center;gap:10px;padding:26px 0;color:#74687a;font-weight:700}#tzpx .px-er{color:#c4362b}";
 function css(){if(!document.getElementById("tzpx-css")){var s=document.createElement("style");s.id="tzpx-css";s.textContent=CSS;document.head.appendChild(s)}}
 function close(){var b=document.getElementById("tzpx");if(b)b.remove();document.documentElement.style.overflow=""}
 function sheet(){
  css();close();var b=document.createElement("div");b.id="tzpx";b.setAttribute("role","dialog");b.setAttribute("aria-modal","true");
  b.innerHTML='<div class="px-b"><h3></h3><p class="px-s"></p><div class="px-v"></div><div class="px-a"><button type="button" class="px-go" hidden></button><button type="button" class="px-x">إغلاق</button></div></div>';
  b.addEventListener("click",function(e){if(e.target===b)close()});
  b.querySelector(".px-x").onclick=close;
  document.body.appendChild(b);document.documentElement.style.overflow="hidden";
  return {el:b,t:b.querySelector("h3"),s:b.querySelector(".px-s"),v:b.querySelector(".px-v"),go:b.querySelector(".px-go")};
 }
 var IMG=/\.(png|jpe?g|webp|gif)$/i;
 // زر المشاركة: الملف جاهز قبل الضغط، والمشاركة نفسها في نفس الضغطة (الآيفون يرفضها لو اتأخرت)
 function shareBtn(S,file,label){
  S.go.hidden=false;S.go.textContent=label;
  var can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
  if(!can){S.go.disabled=true;S.s.textContent=IMG.test(file.name)?"اضغط مطولاً على الصورة واختر «حفظ في الصور».":"المشاركة غير مدعومة على هذا الجهاز. حدّث نظام الآيفون ثم أعد المحاولة.";return}
  S.go.onclick=function(){navigator.share({files:[file],title:file.name}).then(function(){},function(e){if(e&&e.name!=="AbortError"){S.s.textContent="تعذّرت المشاركة، حاول مرة أخرى.";S.s.className="px-s px-er"}})};
 }
 var MIME={pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",csv:"text/csv",txt:"text/plain",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",xls:"application/vnd.ms-excel",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",doc:"application/msword",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation",zip:"application/zip",json:"application/json"};
 // ---------- حفظ ملف ----------
 window.tzSaveFile=function(blob,name){
  name=String(name||"tasooma-file").replace(/[\\/:*?"<>|]+/g,"-").slice(0,120)||"tasooma-file";
  var ext=(name.split(".").pop()||"").toLowerCase(),type=MIME[ext]||blob.type||"application/octet-stream";
  if(blob.type!==type)blob=blob.slice(0,blob.size,type);
  var file;try{file=new File([blob],name,{type:type})}catch(e){file=blob;file.name=name}
  var S=sheet();S.t.textContent=IMG.test(name)?"حفظ الصورة":"حفظ الملف";
  S.s.textContent=IMG.test(name)?"اضغط «حفظ أو مشاركة» ثم اختر «حفظ الصورة»، أو اضغط مطولاً على الصورة.":ext==="pdf"?"اضغط «حفظ أو مشاركة» ثم اختر «طباعة» أو «حفظ في الملفات».":"اضغط «حفظ أو مشاركة» ثم اختر «حفظ في الملفات» أو التطبيق الذي تريد.";
  if(IMG.test(name)){var u=URL.createObjectURL(blob);S.v.innerHTML='<img alt="">';S.v.firstChild.src=u}
  else S.v.innerHTML='<div class="px-f">📄</div><div class="px-n" data-notr><bdi>'+E(name)+'</bdi></div>';
  shareBtn(S,file,"📤 حفظ أو مشاركة");
 };
 function frame(snap){
  return new Promise(function(ok){
   var f=document.createElement("iframe");f.setAttribute("aria-hidden","true");f.tabIndex=-1;
   f.style.cssText="position:fixed;left:-20000px;top:0;width:"+PW+"px;height:"+PH+"px;border:0;visibility:hidden;pointer-events:none";
   document.body.appendChild(f);
   var d=f.contentDocument,h=snap.html;
   d.open();d.write("<!DOCTYPE html><html><head><meta charset='utf-8'></head><body></body></html>");d.close();
   var de=d.documentElement;[].forEach.call(h.attributes,function(a){try{de.setAttribute(a.name,a.value)}catch(e){}});de.classList.remove("tz-ov");// نافذة كانت مفتوحة وقت الطباعة: بلا التعتيم بتاعها
   var st=d.createElement("style");st.textContent=snap.css+"\nhtml,body{background:#fff!important;width:"+PW+"px!important;min-width:0!important;max-width:none!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important;overflow:visible!important}*,*::before,*::after{animation:none!important;transition:none!important}html::before,html::after,body::before,body::after{display:none!important}*{letter-spacing:0!important}"+
    // مكتبة الصور بتحط إطارها جوه body، وقواعد الطباعة غالباً بتخفي كل أبناء body ما عدا منطقة الطباعة
    "html body>iframe.html2canvas-container:not(#tzq1):not(#tzq2){display:block!important}";
   d.head.appendChild(st);
   var b=h.querySelector("body");if(b){[].forEach.call(b.attributes,function(a){try{d.body.setAttribute(a.name,a.value)}catch(e){}});d.body.innerHTML=b.innerHTML}
   setTimeout(function(){ok(f)},60);
  });
 }
 // شعار أبيض عليه invert في الطباعة: html2canvas لا يطبّق filter، فنعكس ألوان الصورة نفسها
 function fixFilters(d){
  var ps=[];[].forEach.call(d.querySelectorAll("img"),function(im){
   var fl=(d.defaultView.getComputedStyle(im).filter||"");if(!/invert/.test(fl))return;
   ps.push(new Promise(function(ok){var go=function(){try{var c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;var x=c.getContext("2d");x.drawImage(im,0,0);var p=x.getImageData(0,0,c.width,c.height),a=p.data;for(var i=0;i<a.length;i+=4){a[i]=255-a[i];a[i+1]=255-a[i+1];a[i+2]=255-a[i+2]}x.putImageData(p,0,0);im.style.filter="none";im.src=c.toDataURL("image/png")}catch(e){}ok()};if(im.complete&&im.naturalWidth)go();else{im.onload=go;im.onerror=ok}}));
  });
  return Promise.all(ps);
 }
 // أماكن القطع بين الصفحات: نهاية صف جدول أو فقرة، وفاصل الصفحة الإجباري
 function cuts(d){
  var ys=[],force=[],B=d.body.getBoundingClientRect().top;
  [].forEach.call(d.body.querySelectorAll("tr,p,li,h1,h2,h3,h4,div,section,table,.st,.hp"),function(e){
   var r=e.getBoundingClientRect();if(!r.height)return;var cs=d.defaultView.getComputedStyle(e);
   if(/page|always/.test(cs.breakBefore+" "+cs.pageBreakBefore))force.push(Math.round(r.top-B));
   if(/page|always/.test(cs.breakAfter+" "+cs.pageBreakAfter))force.push(Math.round(r.bottom-B));
   if(e.tagName==="TR"||r.height<PH*0.5)ys.push(Math.round(r.bottom-B));
  });
  ys.sort(function(a,b){return a-b});force.sort(function(a,b){return a-b});
  return {ys:ys,force:force};
 }
 function pages(total,c){
  var out=[],y=0,n=0;
  while(y<total-2&&n<40){n++;
   var lim=y+PH,end=Math.min(total,lim),f=c.force.filter(function(v){return v>y+20&&v<end})[0];
   if(f)end=f;else if(lim<total){var best=0;for(var i=0;i<c.ys.length;i++){var v=c.ys[i];if(v>y+PH*0.55&&v<=lim)best=v}if(best)end=best}
   out.push([y,end]);y=end;
  }
  return out;
 }
 // ---------- PDF صغير: كل صفحة صورة JPEG بمقاس A4 ----------
 function pdf(imgs){
  var W=595.28,Hh=841.89,MX=39.69,MY=34.02,enc=new TextEncoder(),parts=[],off=0,xref=[];
  var push=function(x){var b=typeof x==="string"?enc.encode(x):x;parts.push(b);off+=b.length};
  var obj=function(n,body){xref[n]=off;push(n+" 0 obj\n");if(Array.isArray(body))body.forEach(push);else push(body);push("\nendobj\n")};
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  var np=imgs.length,kids=[];for(var i=0;i<np;i++)kids.push((3+i*3)+" 0 R");
  obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
  obj(2,"<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+np+" >>");
  imgs.forEach(function(im,i){var p=3+i*3,w=W-2*MX,h=im.h*(w/im.w);
   var cmd="q "+w.toFixed(2)+" 0 0 "+h.toFixed(2)+" "+MX.toFixed(2)+" "+(Hh-MY-h).toFixed(2)+" cm /I"+i+" Do Q";
   obj(p,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+W+" "+Hh+"] /Resources << /XObject << /I"+i+" "+(p+2)+" 0 R >> >> /Contents "+(p+1)+" 0 R >>");
   obj(p+1,["<< /Length "+cmd.length+" >>\nstream\n",cmd,"\nendstream"]);
   obj(p+2,["<< /Type /XObject /Subtype /Image /Width "+im.pw+" /Height "+im.ph+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+im.jpg.length+" >>\nstream\n",im.jpg,"\nendstream"]);
  });
  var n=3+np*3,xo=off;push("xref\n0 "+n+"\n0000000000 65535 f \n");
  for(var k=1;k<n;k++)push(("0000000000"+xref[k]).slice(-10)+" 00000 n \n");
  push("trailer\n<< /Size "+n+" /Root 1 0 R >>\nstartxref\n"+xo+"\n%%EOF");
  return new Blob(parts,{type:"application/pdf"});
 }
 function b64u8(d){var b=atob(d.slice(d.indexOf(",")+1)),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
 // 📄 (v591) اللقطة ← صفحات A4 ← ملف PDF. تُستعمل للطباعة على الآيفون (tzPrintNow) ولزر «تنزيل PDF» في نماذج الموارد البشرية (window.tzPdfMake).
 //   snap = {html عنصر فيه body، css نص}، step(i,n) اختياري لعرض التقدّم، opt.scale دقة الصورة (الافتراضي 2). ترجع {blob,pages}.
 function make(snap,step,opt){
  var f=null,sc=opt&&opt.scale>0?Math.min(4,opt.scale):SC,q=opt&&opt.q>0?Math.min(1,opt.q):0.9;
  return Promise.all([loadH2C(),frame(snap)]).then(function(r){
   f=r[1];var d=f.contentDocument;
   var fr=d.fonts&&d.fonts.ready?d.fonts.ready:Promise.resolve();
   return Promise.all([fr,fixFilters(d)]).then(function(){return new Promise(function(ok){setTimeout(ok,120)})}).then(function(){
    var total=Math.ceil(d.body.scrollHeight),ps=pages(total,cuts(d)),out=[],i=0;
    if(!ps.length)throw new Error("empty");
    var one=function(){
     if(i>=ps.length)return Promise.resolve();
     var a=ps[i][0],h=ps[i][1]-a;i++;if(step)try{step(i,ps.length)}catch(e){}
     return window.html2canvas(d.body,{x:0,y:a,width:PW,height:h,windowWidth:PW,windowHeight:Math.max(PH,h),scrollX:0,scrollY:0,scale:sc,backgroundColor:"#ffffff",logging:false,useCORS:true}).then(function(cv){
      var j=cv.toDataURL("image/jpeg",q);out.push({w:PW,h:h,pw:cv.width,ph:cv.height,jpg:b64u8(j),url:j});return one();
     });
    };
    return one().then(function(){return out});
   });
  }).then(function(out){if(f)f.remove();return {blob:pdf(out),pages:out}},function(e){if(f)f.remove();throw e});
 }
 window.tzPdfMake=make;
 window.tzPrintNow=function(snap){
  var S=sheet();S.t.textContent="الطباعة";S.s.textContent="نجهّز الصفحة للطباعة...";
  S.v.innerHTML='<div class="px-w">⏳ جارٍ تجهيز ملف الطباعة...</div>';
  var fail=function(){S.v.innerHTML='<div class="px-w px-er">تعذّر تجهيز الطباعة. تأكد من الإنترنت ثم أعد المحاولة.</div>';S.s.textContent=""};
  make(snap,function(i,n){S.v.innerHTML='<div class="px-w">⏳ جارٍ تجهيز الصفحات: '+i+' / '+n+'</div>'}).then(function(res){
   var out=res.pages;
   var file,blob=res.blob,nm="tasooma-"+String(snap.title||"print").replace(/[\\/:*?"<>|\s]+/g,"-").slice(0,50)+".pdf";
   try{file=new File([blob],nm,{type:"application/pdf"})}catch(e){file=blob;file.name=nm}
   S.s.textContent=(out.length>1?"الملف جاهز، عدد الصفحات: "+out.length+".":"الملف جاهز (صفحة واحدة).")+" اضغط «طباعة أو حفظ» ثم اختر «طباعة»، أو «حفظ في الملفات».";
   S.v.innerHTML="";out.forEach(function(o){var im=document.createElement("img");im.alt="";im.src=o.url;S.v.appendChild(im)});
   shareBtn(S,file,"🖨 طباعة أو حفظ");
  },fail);
 };
 window.__tzPrintReady=1;
 // طلب جه قبل ما الملف يتحمّل
 var q=window.__tzPQ;window.__tzPQ=null;if(q)q.forEach(function(x){x[0]==="p"?window.tzPrintNow(x[1]):window.tzSaveFile(x[1],x[2])});
})();
