// 🔗 (v356) روابط الدردشة الآمنة، بلا واجهة (يختبره dev-tools/pg/test-bclink.mjs)
// - رابط = كلمة تبدأ حرفياً بـ http:// أو https:// أو www. فقط. أي بروتوكول آخر (javascript: data: vbscript: file: …) لا يصير رابطاً أبداً.
// - البحث بحلقة حرف بحرف (بلا تعبيرات نمطية على نص المستخدم) فلا ReDoS، والطول محدود.
// - الرابط يُفحص بـ URL ثم يُرفض لو بروتوكوله ليس http/https أو فيه % أو \ في الدومين (تمويه).
// - التحذيرات: @ قبل الدومين، دومين بحروف لغة أخرى (xn--)، رقم IP، منفذ، http غير مشفّر، الدومين الحقيقي يختلف عن المكتوب.
// - لا يُطلب الرابط أبداً من هنا (لا معاينة)، والفتح فقط بعد التأكيد في الدردشة.
export const MAXU=2048,MAXL=20,MAXS=4000;
// حروف تُنهي الرابط: المسافات وحروف التحكّم والحروف الخفية واتجاه الكتابة، و< > " ` { } | \ ^
function stop(c){
  if(c<=32||(c>=127&&c<=160))return true;
  if(c===34||c===60||c===62||c===96||c===123||c===124||c===125||c===92||c===94)return true;
  if(c===0xad||c===0x34f||c===0x61c||c===0x115f||c===0x1160||c===0x17b4||c===0x17b5||c===0x180e||c===0x3164||c===0xfeff)return true;
  if(c>=0x2000&&c<=0x200f)return true;// مسافات وحروف خفية (ZWSP ZWJ LRM RLM…)
  if(c>=0x2028&&c<=0x202f)return true;// فواصل الأسطر واتجاه الكتابة (RLO LRO…)
  if(c>=0x205f&&c<=0x206f)return true;// عازل الكلمة واتجاه الكتابة (RLI LRI PDI…)
  if(c===0x3000||(c>=0xfe00&&c<=0xfe0f)||c>=0xfff0&&c<=0xffff)return true;
  if(c>=0xd800&&c<=0xdfff)return false;// الإيموجي (أزواج) تكمل، والدومين يفحصه URL
  return false}
const lo=c=>c>=65&&c<=90?c+32:c;
// هل يبدأ s عند p بالكلمة w (حروف إنجليزية صغيرة) بلا فرق الحروف الكبيرة
function at(s,p,w){if(p+w.length>s.length)return false;for(let k=0;k<w.length;k++)if(lo(s.charCodeAt(p+k))!==w.charCodeAt(k))return false;return true}
const word=c=>(c>=48&&c<=57)||(c>=65&&c<=90)||(c>=97&&c<=122)||c===64||c===46||c===47||c===45||c===95||c===61||c===37||c===38||c===43||c===58||c===126;
// علامات في آخر الرابط تُعتبر من الجملة لا من الرابط
const TRAIL=".,;:!?'*،؛…»«؍۔";
const PAIR={41:40,93:91};// ) ← ( و ] ← [
const isIP4=h=>{const p=h.split(".");if(p.length!==4)return false;for(const x of p){if(!x||x.length>3)return false;for(let k=0;k<x.length;k++){const c=x.charCodeAt(k);if(c<48||c>57)return false}}return true};

// يفحص رابطاً واحداً (النص كما كتبه المرسل). يرجع null لو ليس رابطاً آمناً، وإلا {href, host, raw, w:[تحذيرات]}
export function checkLink(raw){
  raw=String(raw==null?"":raw);if(!raw||raw.length>MAXU)return null;
  for(let k=0;k<raw.length;k++)if(stop(raw.charCodeAt(k)))return null;
  let src=raw;
  if(at(raw,0,"www."))src="https://"+raw;
  else if(!at(raw,0,"http://")&&!at(raw,0,"https://"))return null;
  const a0=src.indexOf("//")+2;let a1=src.length;
  for(let k=a0;k<src.length;k++){const c=src.charCodeAt(k);if(c===47||c===63||c===35){a1=k;break}}
  const auth=src.slice(a0,a1);
  if(!auth||auth.indexOf("%")>=0||auth.indexOf("\\")>=0)return null;// دومين بأكواد % أو \ = تمويه
  let u;try{u=new URL(src)}catch(e){return null}
  if(u.protocol!=="http:"&&u.protocol!=="https:")return null;
  const href=u.href,host=u.hostname;
  if(!host||href.length>MAXU*3||!(href.indexOf("http://")===0||href.indexOf("https://")===0))return null;
  const ip=isIP4(host)||host.charAt(0)==="[";
  if(!ip&&host.indexOf(".")<0)return null;// اسم بلا نقطة (localhost، شبكة داخلية) ليس رابطاً
  const w=[],dot=host.charAt(host.length-1)==="."?host.slice(0,-1):host;
  if(u.username||u.password||auth.indexOf("@")>=0)w.push("at");
  if(dot.split(".").some(x=>x.indexOf("xn--")===0))w.push("idn");
  if(ip)w.push("ip");
  if(u.port)w.push("port");
  if(u.protocol==="http:")w.push("http");
  // الدومين كما يظهر في النص (بعد @ لو موجودة) يختلف عن الحقيقي؟ (IDN مذكور وحده)
  const shown=auth.slice(auth.lastIndexOf("@")+1).toLowerCase().replace(/:\d*$/,"");
  if(shown!==host&&shown!==host+"."&&w.indexOf("idn")<0&&w.indexOf("ip")<0)w.push("txt");
  else if(w.indexOf("ip")>=0&&shown!==host)w.push("txt");
  return {href,host,raw,w}}

// يقسّم نص الرسالة إلى أجزاء: {t:نص} أو {u:رابط مفحوص}. الحلقة خطية في طول النص
export function scanLinks(s){
  s=String(s==null?"":s);if(!s||s.length>MAXS)return [{t:s}];
  const out=[];let last=0,p=0,n=0;
  while(p<s.length&&n<MAXL){
    const c=lo(s.charCodeAt(p));
    if((c===104||c===119)&&(p===0||!word(s.charCodeAt(p-1)))){
      const pre=at(s,p,"https://")?8:at(s,p,"http://")?7:at(s,p,"www.")?4:0;
      if(pre){
        let e=p;while(e<s.length&&!stop(s.charCodeAt(e))&&e-p<=MAXU)e++;
        if(e-p>MAXU){while(e<s.length&&!stop(s.charCodeAt(e)))e++;p=e;continue}// أطول من الحد: يبقى نصاً
        // الأقواس: عدّها مرة واحدة ثم قصّ الزائد من الآخر
        const cnt={40:0,41:0,91:0,93:0};for(let k=p;k<e;k++){const d=s.charCodeAt(k);if(d in cnt)cnt[d]++}
        while(e>p+pre){const d=s.charCodeAt(e-1);
          if(TRAIL.indexOf(s.charAt(e-1))>=0){e--;continue}
          if(PAIR[d]&&cnt[d]>cnt[PAIR[d]]){cnt[d]--;e--;continue}
          break}
        const r=e>p+pre?checkLink(s.slice(p,e)):null;
        if(r){if(p>last)out.push({t:s.slice(last,p)});out.push({u:r});n++;last=p=e;continue}
        p=e>p?e:p+1;continue}
    }
    p++}
  if(last<s.length)out.push({t:s.slice(last)});
  return out.length?out:[{t:s}]}

// النص الظاهر للرابط: الطويل يُختصر من الوسط (الدومين الحقيقي يظهر كاملاً في نافذة التأكيد)
export const shortLink=r=>r.length>70?r.slice(0,48)+"…"+r.slice(-16):r;
// نصوص التحذير (فصحى، ولها ترجمة في i18n-en.js)
export const WARN={
  at:"في الرابط علامة @: كل ما قبلها تمويه، والموقع الحقيقي هو ما بعدها.",
  idn:"اسم الموقع مكتوب بحروف من لغة أخرى قد تشبه الحروف الإنجليزية.",
  ip:"الرابط رقم IP لا اسم موقع.",
  port:"الرابط يستخدم منفذاً غير معتاد.",
  http:"الرابط غير مشفّر (http)؛ لا تُدخل فيه أي بيانات.",
  txt:"الموقع الحقيقي يختلف عن المكتوب في الرسالة."};
