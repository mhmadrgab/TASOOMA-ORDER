// 📞 المكالمات الصوتية داخل المنصة (17 نوفمبر 2026، طلب محمد: "مكالمات بجودة خرافية ونكلم بعض")
// - الصوت WebRTC بترميز Opus بجودة عالية (48kHz، 64kbps، FEC) ومشفّر بين الطرفين (DTLS-SRTP).
// - v5 (18 نوفمبر 2026، محمد: "المكالمات لسه مش كويسة، ولو آيفون اتصل على أندرويد الاستجابة بطيئة جداً، عيد هيكلتها"):
//   السبب: كل الخطوات كانت ورا بعض قبل ما موبايل الطرف التاني يرن أصلاً: إذن الميكروفون ← خوادم الاتصال ← تجميع العناوين
//   ← كتابة المكالمة ← ثم طلب الإشعار (3–7 ثواني، وأكتر على الآيفون). وكل الصوت كان بيتجبر يعدّي على السيرفر الوسيط (relay)
//   فبيزيد تأخير الكلام نفسه. وانقطاع الشبكة لحظة (واي فاي ⇄ بيانات) كان بيقفل المكالمة.
//   1) **الرنة أولاً**: بعد إذن الميكروفون مباشرة بنكتب المكالمة (من غير offer) ونطلب الإشعار في نفس اللحظة، والتجهيز
//      (خوادم الاتصال + العناوين + الـ offer) بيتم بالتوازي والتليفون التاني بيرن، ثم يتكتب الـ offer على نفس المستند.
//      المستقبل بيرن فوراً، وبيجهّز الرد أول ما الـ offer يوصل. (لو القواعد قديمة: بنرجع للطريقة القديمة لوحدنا = LEGACY)
//   2) **أقصر طريق للصوت**: مباشر بين الجهازين لو الشبكة تسمح (أقل تأخير)، والسيرفر الوسيط (TURN المدفوع) بديل مضمون
//      لما المباشر مايتمش (iceTransportPolicy:"all"). الاشتراك هو اللي بيضمن إن المكالمة تتوصّل على أي شبكة.
//   3) خوادم الاتصال محفوظة على الجهاز 40 دقيقة (أول مكالمة مابتستناش السيرفر)، والاتصال بيبدأ يجمّع عناوينه بدري (pool).
//   4) **إعادة الاتصال**: لو الشبكة اتغيّرت أو قطعت لحظة، المتصل بيعيد التفاوض (ICE restart عبر ro/ra) بدل ما المكالمة تقفل.
//   5) الآيفون: مابنوصّلش صوت الطرف التاني بـ WebAudio (كان بيلخبط مسار الصوت)، وبنوقف مولّد الرنة أول ما المكالمة تتوصّل.
//   6) الصفحة اللي اتفتحت على مكالمة (?call=) بتبدأ المكالمات أول ما الدخول يتعرف، قبل باقي تحميل الصفحة (earlyCall).
//   7) قياس حقيقي: كل طرف بيكتب توقيتات مكالمته (mf للمتصل / mt للمستقبل) علشان نعرف التأخير فين بالأرقام.
// - من الإصدارات السابقة (لسه شغال): الرد بيتجهّز أثناء الرنة (prep)، الرد من الإشعار/التطبيق بيجيب المكالمة برقمها (fetchCall)،
//   __tzCallWarm من التطبيق وهو بيرن، زرار مكبر الصوت، الرنة مابتتكررش جوه التطبيق، إلغاء الصادرة عند قفل الصفحة.
// - الإشارة في call/{id} = {fr, to, frn, st:ring|acc|rej|busy|miss|end, ts, of?, an?, at?, en?, by?, ro?, ra?, mf?, mt?}
//   (القواعد: call_ok / sdp_ok / call_rs_ok / call_m_ok).
import {collection,doc,getDoc,setDoc,updateDoc,onSnapshot,query,where,onAuthStateChanged,PUSH_URL} from "./fb.js";
const N=x=>Number.isFinite(+x)?+x:0;
const g=id=>document.getElementById(id);
const RING_MS=45000,CONNECT_MS=30000,WIN=10*6e4,DROP_MS=45000,RS_MAX=6,ICE_TTL=40*6e4;
// v6 (22 نوفمبر 2026، محمد: «الرنة بتظهر متأخرة، والمكالمة بتفصل في نص الكلام كتير، ومفيش تبديل سماعة، وخصوصاً آيفون لآيفون»):
//   1) الرنة لها 3 طرق سريعة جنب السماع القديم: إشارة لحظية من السيرفر على قناة خاصة بالطرف (tz-c:الطرف، بلا قاعدة بيانات)،
//      وإشعار الجهاز لو المنصة مفتوحة (من fb.js ومن sw.js). أي واحدة توصل أولاً تجيب المكالمة برقمها (fetchCall).
//   2) القطع: الآيفون بيوقف الصفحة أول ما الشاشة تتقفل (القفل التلقائي 30 ثانية!) فالمكالمة كانت بتموت. دلوقتي الشاشة
//      بتفضل منوّرة طول المكالمة (Wake Lock)، ولما الصفحة ترجع قدامه بنرجّع الصوت والميكروفون ونعيد الاتصال فوراً،
//      والمهلة قبل «انقطع الاتصال» 45 ثانية ومحاولات إعادة الاتصال 6.
//   3) السماعة في متصفح أندرويد: المسار تابع للميكروفون المختار (Speakerphone / Headset earpiece) فالتبديل بتبديل الميكروفون.
//      الآيفون: المتصفح لا يتيح سماعة الأذن (الصوت من المكبّر أو السماعة المتصلة) — بنقولها للمستخدم مرة.
const RELAY_ONLY=false;// true = كل الصوت عبر السيرفر الوسيط دائماً (أبطأ؛ للتجربة فقط)
const canVib=()=>!!navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive);
const NAT=()=>window.TasoomaApp||null;
const UA=String(navigator.userAgent||"");
const IOS=/iPad|iPhone|iPod/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const PLAT=()=>NAT()?"app":IOS?"ios":/Android/i.test(UA)?"and":"pc";
let X=null,UN=null,C=null,SEEN=new Set(),ICE={t:0,v:null,turn:false},ICEP=null,AC=null,TONE=null,LV=null,QUIET="",LEGACY=false;// QUIET = مكالمة التطبيق بيرن عليها (الصفحة تجهّز الرد بصمت)
// قياس: mark(c,"اسم") = كام مللي ثانية من بداية المكالمة على الجهاز ده
const mark=(c,k)=>{if(c&&c.tm&&c.tm[k]==null)c.tm[k]=Date.now()-c.t00};

// ---------- خوادم الاتصال ----------
const STUNS=[{urls:["stun:stun.cloudflare.com:3478","stun:stun.l.google.com:19302"]}];
async function token(){const u=X&&X.auth&&X.auth.currentUser;return u?await u.getIdToken():""}
const iceKey=()=>"tz_ice_"+String(X&&X.party||"");
function iceCached(){
 if(ICE.v&&Date.now()-ICE.t<ICE_TTL)return ICE.v;
 try{const j=JSON.parse(localStorage.getItem(iceKey())||"null");if(j&&Array.isArray(j.v)&&j.v.length&&Date.now()-N(j.t)<ICE_TTL){ICE={t:N(j.t),v:j.v,turn:!!j.turn};return ICE.v}}catch(e){}
 return null;
}
// طلب واحد في نفس الوقت، وبحد أقصى 5 ثواني (المكالمة ماتقفش على السيرفر: لو اتأخر بنكمّل بـ STUN)
function iceFetch(){
 if(ICEP)return ICEP;
 ICEP=(async()=>{
  try{const t=await token(),ctl=typeof AbortController==="function"?new AbortController():null,tm=setTimeout(()=>{try{ctl&&ctl.abort()}catch(e){}},5000);
   const r=await fetch(PUSH_URL+"/ice",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:"{}",signal:ctl?ctl.signal:undefined});clearTimeout(tm);const j=await r.json();
   if(j&&Array.isArray(j.iceServers)&&j.iceServers.length){ICE={t:Date.now(),v:j.iceServers,turn:!!j.turn};try{localStorage.setItem(iceKey(),JSON.stringify(ICE))}catch(e){}}}catch(e){}
  ICEP=null;return ICE.v})();
 return ICEP;
}
async function iceServers(force){
 const c=force?null:iceCached();
 if(c){if(Date.now()-ICE.t>ICE_TTL/2)iceFetch();return c}// نجدّدها في الخلفية قبل ما تقدم
 return (await iceFetch())||STUNS;
}
// ---------- جودة الصوت: Opus fullband + FEC (تصحيح الضياع) + من غير DTX ----------
function hiq(sdp){
 const m=/a=rtpmap:(\d+) opus\/48000(\/2)?/i.exec(sdp);if(!m)return sdp;const pt=m[1];
 const want={minptime:"10",useinbandfec:"1",usedtx:"0",maxaveragebitrate:"64000",maxplaybackrate:"48000","sprop-maxcapturerate":"48000",stereo:"0","sprop-stereo":"0"};
 const re=new RegExp("a=fmtp:"+pt+" ([^\\r\\n]*)");
 if(re.test(sdp))return sdp.replace(re,(x,p)=>{const o={};String(p).split(";").forEach(kv=>{const i=kv.indexOf("=");if(i>0)o[kv.slice(0,i).trim()]=kv.slice(i+1).trim()});Object.assign(o,want);return "a=fmtp:"+pt+" "+Object.keys(o).map(k=>k+"="+o[k]).join(";")});
 return sdp.replace(m[0],m[0]+"\r\na=fmtp:"+pt+" "+Object.keys(want).map(k=>k+"="+want[k]).join(";"));
}
// تجميع العناوين (من غير trickle): بنخلص أول ما العناوين تكمل، أو بعد أول عنوان على السيرفر الوسيط بلحظة (هو الضمان)،
// أو بعد مهلة قصيرة. الاتصال بيبدأ يجمّع من لحظة إنشائه (iceCandidatePoolSize) فغالباً العناوين جاهزة قبل ما نوصل هنا.
// (v235) كانت المهلة 1.8 ثانية: على نت موبايل بطيء عنوان السيرفر الوسيط (relay) بيوصل بعدها، فالمكالمة كانت بتتبعت من غيره
// وتفضل «جارٍ توصيل الصوت» وتقطع (خصوصاً الآيفون على بيانات الموبايل). دلوقتي بنستنى أول عنوان relay لحد 6 ثواني
// (الوقت ده مستخبي: الرنة بتوصل قبل الـ offer، والمستقبل بيجهّز وهي بترن)، وأي عنوان relay موجود = نكمّل بعده بلحظة.
const hasRelay=pc=>{try{const d=pc.localDescription;return !!(d&&/ typ relay/.test(d.sdp))}catch(e){return false}};
const gathered=pc=>new Promise(ok=>{if(pc.iceGatheringState==="complete")return ok();if(ICE.turn&&hasRelay(pc))return setTimeout(ok,250);let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(t);ok()};
 const t=setTimeout(fin,ICE.turn?6000:1500);pc.addEventListener("icegatheringstatechange",()=>{if(pc.iceGatheringState==="complete")fin()});
 pc.addEventListener("icecandidate",e=>{if(!e.candidate){fin();return}if(ICE.turn&&/ typ relay/.test(e.candidate.candidate))setTimeout(fin,250)})});
async function mic(dev){const a={echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1,sampleRate:48000};if(dev)a.deviceId={exact:dev};return navigator.mediaDevices.getUserMedia({audio:a,video:false})}
// ---------- 🔆 الشاشة منوّرة طول المكالمة (قفل الشاشة على الآيفون بيوقف الصفحة فالمكالمة بتقطع) ----------
let WL=null;
function awake(on){
 if(!on){if(WL){const l=WL;WL=null;try{l.release()}catch(e){}}return}
 if(NAT()||WL||!("wakeLock" in navigator)||document.visibilityState!=="visible")return;// التطبيق له خدمته
 try{navigator.wakeLock.request("screen").then(l=>{if(!C||WL){try{l.release()}catch(e){}return}WL=l;l.addEventListener("release",()=>{if(WL===l)WL=null})}).catch(()=>{})}catch(e){}
}
// ---------- 🎤 الميكروفون وقف (مكالمة هاتف، سيري، رجوع من الخلفية): نفتحه من جديد على نفس الاتصال ----------
const micWatch=c=>{try{const t=c.stream&&c.stream.getAudioTracks()[0];if(t)t.onended=()=>{if(document.visibilityState==="visible")micFix(c)}}catch(e){}};
async function micSwap(c,dev){
 const old=c.stream,ot=old&&old.getAudioTracks()[0],s=await mic(dev);
 if(C!==c){s.getTracks().forEach(x=>{try{x.stop()}catch(e){}});return false}
 const nt=s.getAudioTracks()[0];nt.enabled=!c.mute;
 const sd=c.pc?c.pc.getSenders().find(x=>x.track&&(x.track===ot||x.track.kind==="audio"))||(c.tr&&c.tr.sender):null;if(sd)await sd.replaceTrack(nt);
 c.stream=s;if(old)old.getTracks().forEach(x=>{try{x.onended=null;x.stop()}catch(e){}});micWatch(c);return true;
}
async function micFix(c){
 if(C!==c||!c.stream||c.micBusy||!c.pc)return;const t=c.stream.getAudioTracks()[0];if(t&&t.readyState==="live")return;
 c.micBusy=true;try{await micSwap(c)}catch(e){}c.micBusy=false;
}
const failMsg=()=>ICE.turn?"تعذّر توصيل الصوت بسبب ضعف الإنترنت عند أحد الطرفين. حاول مرة أخرى":"تعذّر توصيل الصوت: شبكة أحد الطرفين تمنع الاتصال المباشر";
function mkPc(servers){
 const pc=new RTCPeerConnection({iceServers:servers&&servers.length?servers:STUNS,bundlePolicy:"max-bundle",iceCandidatePoolSize:1,iceTransportPolicy:RELAY_ONLY&&ICE.turn?"relay":"all"});
 pc.ontrack=e=>{const a=g("tzc-au");if(!a)return;const st=e.streams&&e.streams[0]?e.streams[0]:new MediaStream([e.track]);a.srcObject=st;const p=a.play();if(p&&p.catch)p.catch(()=>{if(C){C.tap=true;status("اضغط على الشاشة لتشغيل الصوت")}});level(st)};
 pc.onconnectionstatechange=()=>connState(pc);pc.oniceconnectionstatechange=()=>connState(pc);
 return pc;
}
// حالة الاتصال: متوصّل / ضعيف (نحاول نرجّعه) / فشل
function connState(pc){
 const c=C;if(!c||c.pc!==pc)return;const s=pc.connectionState,ic=pc.iceConnectionState,bad=s==="failed"||ic==="failed",weak=bad||s==="disconnected"||ic==="disconnected";
 if(s==="connected"&&!weak){
  if(c.inc&&c.st==="ring")return;// اتجهّز قبل الرد: مانبدأش العداد إلا بعد ما يرد
  clearTimeout(c.dropT);c.dropT=0;clearTimeout(c.rsT);c.rsT=0;clearInterval(c.rpoll);c.rpoll=0;clearTimeout(c.ct);
  if(!c.t0){c.t0=Date.now();mark(c,"con");tone(null);if(IOS&&AC){try{AC.suspend()}catch(e){}}paint();try{const A=NAT();if(A&&A.callOn)A.callOn(String(c.name||""))}catch(e){}spkInit(c);awake(true);iosHint();setTimeout(()=>pairInfo(c),2500)}
  status("");return}
 // قبل أول توصيل: المهلة (connectWatch) هي الحكم. (v236) الفشل المبكر ماعادش بيقفل على طول: المتصل يجرّب مرة عبر السيرفر الوسيط
 // (كان hang("fail") بيسبق محاولة الـ 8 ثواني، وده بالظبط حالة «عرض من غير عنوان relay»)، والمستقبل يستنى العرض الجديد
 if(!c.t0){if(bad){if(!c.ans&&!c.inc)return;if(!c.inc&&ICE.turn&&!c.relayTry){c.relayTry=1;status("جارٍ توصيل الصوت عبر خادم المنصة",true);if(!c.rpoll)c.rpoll=setInterval(()=>docPoll(c),1000);restart(c,true);return}
   if(c.inc&&ICE.turn){if(!c.rpoll)c.rpoll=setInterval(()=>docPoll(c),1000);return}if(c.relayTry&&c.rsBusy)return;hang("fail")}return}
 if(!weak)return;
 // 🔁 الاتصال ضعف أو قطع والمكالمة شغالة: مانقفلش. المتصل يعيد التفاوض، والطرفان يتابعان المستند كل ثانية لحد ما يرجع
 status("الاتصال ضعيف… جارٍ إعادة الاتصال",true);
 // المهلة: لو المؤقّت نفسه اتأخر (الصفحة كانت واقفة في الخلفية ورجعت) بندّي فرصة 15 ثانية لإعادة الاتصال بدل القفل فوراً
 if(!c.dropT){const due=Date.now()+DROP_MS,fire=()=>{c.dropT=0;if(C!==c||c.pc!==pc||pc.connectionState==="connected")return;
   if(Date.now()-due>3000&&!c.dropX){c.dropX=1;c.dropT=setTimeout(fire,15000);if(!c.inc)restart(c);docPoll(c);return}hang("drop")};c.dropT=setTimeout(fire,DROP_MS)}
 if(!c.rpoll)c.rpoll=setInterval(()=>docPoll(c),1000);
 if(!c.inc){if(bad)restart(c);else if(!c.rsT)c.rsT=setTimeout(()=>{c.rsT=0;if(C===c&&pc.connectionState!=="connected")restart(c)},2500)}
}
// (v235) بعد الرد: لو الصوت ماتوصّلش في 8 ثواني، المتصل يعيد التفاوض مرة عبر السيرفر الوسيط بس (relay) بدل ما يستنى ويقفل
function connectWatch(){if(!C)return;const c=C,id=C.id;clearTimeout(C.ct);clearTimeout(C.ct8);
 C.ct8=setTimeout(()=>{if(C!==c||c.t0)return;if(!c.rpoll)c.rpoll=setInterval(()=>docPoll(c),1000);// الطرفان يتابعان المستند (العرض الجديد والرد عليه)
  if(!c.inc&&ICE.turn&&!c.relayTry){c.relayTry=1;status("جارٍ توصيل الصوت عبر خادم المنصة",true);restart(c,true)}},8000);
 C.ct=setTimeout(()=>{if(C&&C.id===id&&!C.t0)hang("fail")},CONNECT_MS)}
// كل الاتصال عبر السيرفر الوسيط (لإعادة الاتصال: أثبت لما الشبكة تتغيّر أو الطريق المباشر يقطع)
function relayOnly(pc){try{if(!ICE.turn||!pc||!pc.setConfiguration)return;const cf=pc.getConfiguration();if(cf.iceTransportPolicy==="relay")return;cf.iceTransportPolicy="relay";pc.setConfiguration(cf)}catch(e){}}
// نوع المسار اللي الصوت ماشي عليه فعلاً (hh مباشر على نفس الشبكة، ss مباشر عبر الإنترنت، r = عبر السيرفر الوسيط) + زمن الذهاب والعودة
function pairInfo(c){
 if(!c||!c.pc||C!==c)return;
 c.pc.getStats().then(r=>{const by={};let sel=null,p=null;r.forEach(x=>{by[x.id]=x;if(x.type==="transport"&&x.selectedCandidatePairId)sel=x.selectedCandidatePairId});
  p=sel&&by[sel];if(!p)r.forEach(x=>{if(!p&&x.type==="candidate-pair"&&x.state==="succeeded"&&(x.nominated||x.selected))p=x});
  if(p){const l=by[p.localCandidateId],m=by[p.remoteCandidateId];c.pair=String((l&&l.candidateType)||"?").slice(0,1)+String((m&&m.candidateType)||"?").slice(0,1);if(p.currentRoundTripTime!=null)c.rtt=Math.round(p.currentRoundTripTime*1000)}}).catch(()=>{});
}
// ---------- مستوى صوت الطرف التاني (الهالة حوالين الصورة بتتحرك معاه) ----------
function level(st){
 levelStop();if(IOS)return;const a=ac();if(!a)return;
 try{const src=a.createMediaStreamSource(st),an=a.createAnalyser();an.fftSize=512;src.connect(an);const buf=new Uint8Array(an.fftSize);let sm=0;
  LV={src,an,iv:setInterval(()=>{an.getByteTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++){const v=(buf[i]-128)/128;s+=v*v}const r=Math.min(1,Math.sqrt(s/buf.length)*4);sm=sm*.6+r*.4;const el=g("tzc");if(el)el.style.setProperty("--lv",sm.toFixed(3))},80)}}catch(e){}
}
// ---------- 🔊 السماعة: سماعة الأذن ⇄ مكبر الصوت ----------
// في تطبيق تاسومة: TasoomaApp.speaker(true|false) بترجّع "spk" | "ear" | "ext" (سماعة خارجية/بلوتوث متصلة) | "" (غير مدعوم).
// في المتصفح: لو فيه setSinkId والمتصفح بيعرض مخرجين (سماعة أذن + مكبر) بنبدّل بينهم؛ غير كده الزرار مابيظهرش.
async function spkInit(c){
 if(!c||c.spkInit)return;c.spkInit=true;
 try{const A=NAT();
  if(A&&typeof A.speaker==="function"){const r=String(A.speaker(false)||"");c.spkCan=r==="ear"||r==="spk";c.spk=r==="spk";c.spkNat=true;if(C===c)buttons();return}
  const au=g("tzc-au"),md=navigator.mediaDevices;
  if(IOS||!md||!md.enumerateDevices)return;
  const D=await md.enumerateDevices();if(C!==c)return;
  if(au&&typeof au.setSinkId==="function"){
   const L=D.filter(d=>d.kind==="audiooutput"&&d.deviceId&&d.label);
   const ear=L.find(d=>/earpiece|handset|receiver/i.test(d.label)),sp=L.find(d=>/speaker/i.test(d.label)&&!/earpiece|handset/i.test(d.label));
   if(ear&&sp){c.sinks={ear:ear.deviceId,spk:sp.deviceId};c.spkCan=true;c.spk=true;buttons();return}}
  // متصفح أندرويد: مفيش مخارج بأسمائها، لكن الميكروفونات «Speakerphone» و«Headset earpiece» هي اللي بتحدد مخرج الصوت
  const I=D.filter(d=>d.kind==="audioinput"&&d.deviceId&&d.label),ei=I.find(d=>/earpiece|handset/i.test(d.label)),si=I.find(d=>/speakerphone/i.test(d.label));
  if(!ei||!si)return;
  const t=c.stream&&c.stream.getAudioTracks()[0],cur=t&&t.getSettings?String(t.getSettings().deviceId||""):"";
  c.ins={ear:ei.deviceId,spk:si.deviceId};c.spkCan=true;c.spk=cur!==ei.deviceId;buttons();
 }catch(e){}
}
// الآيفون: نقولها مرة واحدة على الجهاز
function iosHint(){
 if(!IOS||NAT())return;try{if(localStorage.getItem("tz_call_ios"))return;localStorage.setItem("tz_call_ios","1")}catch(e){return}
 if(X&&X.toast)X.toast("على الآيفون يخرج صوت المكالمة من مكبّر الجوال أو من السماعة المتصلة (AirPods)، وأبقِ المنصة مفتوحة أمامك طوال المكالمة");
}
async function spkToggle(){
 const c=C;if(!c||!c.spkCan)return;const want=!c.spk;
 try{
  if(c.spkNat){const r=String(NAT().speaker(want)||"");if(r!=="ear"&&r!=="spk"){c.spkCan=false;buttons();if(r==="ext"&&X&&X.toast)X.toast("الصوت يخرج من السماعة المتصلة");return}c.spk=r==="spk"}
  else if(c.sinks){await g("tzc-au").setSinkId(want?c.sinks.spk:c.sinks.ear);c.spk=want}
  else if(c.ins){if(c.micBusy)return;c.micBusy=true;try{if(await micSwap(c,want?c.ins.spk:c.ins.ear))c.spk=want}finally{c.micBusy=false}}
 }catch(e){c.spkCan=false;if(X&&X.toast)X.toast("تعذّر تبديل السماعة على هذا الجهاز")}
 if(C===c)buttons();
}
function levelStop(){if(LV){clearInterval(LV.iv);try{LV.src.disconnect()}catch(e){}LV=null;const el=g("tzc");if(el)el.style.setProperty("--lv","0")}}
// ---------- الرنة (من غير ملفات صوت) ----------
function ac(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume().catch(()=>{});return AC}catch(e){return null}}
// 🎵 رنة تاسومة (17 نوفمبر 2026، طلب محمد "رنة خاصة"): لحن ماريمبا قصير (مي-صول-سي-مي…) بيتولّد بالصوت من غير ملفات،
// ونغمة انتظار هادية للمتصل (425 هرتز زي شبكات السعودية).
const RING=[[659.25,0,.55],[783.99,.16,.55],[987.77,.32,.55],[1318.51,.48,.9],[987.77,.92,.45],[1318.51,1.08,1.1]];
function pluck(a,out,f,t,dur,vol){
 const g1=a.createGain(),o1=a.createOscillator(),o2=a.createOscillator(),g2=a.createGain();
 o1.type="sine";o1.frequency.value=f;o2.type="sine";o2.frequency.value=f*3.99;g2.gain.value=.12;
 o1.connect(g1);o2.connect(g2);g2.connect(g1);g1.connect(out);
 g1.gain.setValueAtTime(0,t);g1.gain.linearRampToValueAtTime(vol,t+.006);g1.gain.exponentialRampToValueAtTime(.0006,t+dur);
 g2.gain.setValueAtTime(.12,t);g2.gain.exponentialRampToValueAtTime(.0005,t+.18);
 o1.start(t);o2.start(t);o1.stop(t+dur+.05);o2.stop(t+dur+.05);
}
function tone(kind){
 if(TONE){clearInterval(TONE.iv);try{TONE.out.gain.setValueAtTime(0,TONE.a.currentTime)}catch(e){}try{TONE.out.disconnect()}catch(e){}TONE=null}
 if(!kind){try{canVib()&&navigator.vibrate(0)}catch(e){}return}
 const a=ac();if(!a)return;const out=a.createGain();out.gain.value=1;
 // ضغط خفيف علشان الرنة تبقى واضحة من غير ما تخرّف على سماعة الموبايل
 let dest=out;try{const cp=a.createDynamicsCompressor();cp.threshold.value=-18;cp.ratio.value=4;out.connect(cp);cp.connect(a.destination)}catch(e){out.connect(a.destination)}
 const beat=()=>{const t=a.currentTime+.05;
  if(kind==="in"){RING.forEach(([f,d,len])=>pluck(a,dest,f,t+d,len,.32));try{canVib()&&navigator.vibrate([400,200,400,200,900])}catch(e){}}
  else{const o=a.createOscillator(),gn=a.createGain();o.type="sine";o.frequency.value=425;o.connect(gn);gn.connect(dest);gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(.09,t+.04);gn.gain.setValueAtTime(.09,t+1.2);gn.gain.linearRampToValueAtTime(0,t+1.25);o.start(t);o.stop(t+1.3)}};
 beat();TONE={a,out,iv:setInterval(beat,kind==="in"?2600:4500)};
}
// ---------- الشاشة ----------
const SV=(w,p)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="currentColor" aria-hidden="true"><path d="${p}"/></svg>`;
const P={call:"M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z",
 end:"M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85a1 1 0 0 1-1.4-.02L.29 13.08a1 1 0 0 1 0-1.41A16.9 16.9 0 0 1 12 7c4.57 0 8.71 1.81 11.71 4.67a1 1 0 0 1 0 1.41l-2.48 2.48a1 1 0 0 1-1.4.02 11.3 11.3 0 0 0-2.67-1.85 1 1 0 0 1-.56-.9v-3.1A15 15 0 0 0 12 9z",
 mic:"M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11z",
 micOff:"M19 11h-2c0 .74-.16 1.43-.43 2.05l1.47 1.47A6.9 6.9 0 0 0 19 11zM15 11.16V5a3 3 0 0 0-5.94-.6zM4.27 3 3 4.27l6 6V11a3 3 0 0 0 4.47 2.6l1.66 1.66A5 5 0 0 1 7 11H5a7 7 0 0 0 6 6.92V21h2v-3.08a6.9 6.9 0 0 0 2.57-.9L19.73 21 21 19.73z",
 down:"M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z",
 spk:"M3 10v4h4l5 5V5L7 10H3zm13.5 2a4.5 4.5 0 0 0-2.5-4.03v8.05A4.5 4.5 0 0 0 16.5 12zM14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54z",
 lock:"M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3z"};
const CSS=`#tzc{--lv:0;position:fixed;inset:0;z-index:99995;display:none;overflow:hidden;color:#fff;font-family:"IBM Plex Sans Arabic",Tahoma,sans-serif;direction:rtl;text-align:center;background:#1b1220}
#tzc.on{display:block;animation:tzc-in .28s cubic-bezier(.16,1,.3,1) both}@keyframes tzc-in{from{opacity:0;transform:scale(1.02)}}
#tzc *{box-sizing:border-box}
#tzc .tzc-bg{position:absolute;inset:-20%;background:radial-gradient(40% 35% at 30% 25%,rgba(180,138,171,.55),transparent 70%),radial-gradient(45% 40% at 75% 70%,rgba(111,125,69,.35),transparent 70%),radial-gradient(60% 50% at 50% 40%,#3a2540,#1b1220 75%);filter:blur(24px);animation:tzc-bg 18s ease-in-out infinite alternate}
@keyframes tzc-bg{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(-4%,3%) rotate(8deg)}}
#tzc .tzc-k{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(18px + env(safe-area-inset-top,0px)) 22px calc(30px + env(safe-area-inset-bottom,0px));max-width:440px;margin:0 auto}
#tzc .tzc-hd{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px}
#tzc .tzc-sec{display:flex;align-items:center;gap:6px;font-size:13px;color:rgba(255,255,255,.72);background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:5px 11px}
#tzc .tzc-mn{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.1);color:#fff;border-radius:50%;cursor:pointer;padding:0;min-height:0;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
#tzc .tzc-mid{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;margin-top:-4vh}
#tzc .tzc-ava{position:relative;width:148px;height:148px;margin-bottom:22px;display:flex;align-items:center;justify-content:center}
#tzc .tzc-ava i{position:absolute;inset:0;border-radius:50%;border:1.5px solid rgba(227,200,221,.35);opacity:0}
#tzc.ring .tzc-ava i{animation:tzc-w 2.4s ease-out infinite}#tzc.ring .tzc-ava i:nth-child(2){animation-delay:.8s}#tzc.ring .tzc-ava i:nth-child(3){animation-delay:1.6s}
@keyframes tzc-w{0%{transform:scale(1);opacity:.75}100%{transform:scale(1.75);opacity:0}}
#tzc .tzc-halo{position:absolute;inset:-10px;border-radius:50%;background:radial-gradient(closest-side,rgba(164,180,110,.55),rgba(164,180,110,0));opacity:calc(var(--lv)*1.4);transform:scale(calc(1 + var(--lv)*.35));transition:opacity .12s linear,transform .12s linear}
#tzc .tzc-av{position:relative;width:132px;height:132px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:52px;font-weight:700;line-height:1;background:linear-gradient(150deg,#c9a3c0 0%,#8a5a83 55%,#5b3a58 100%);box-shadow:0 18px 40px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.25)}
#tzc .tzc-nm{font-size:28px;font-weight:700;line-height:1.3;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:-.2px}
#tzc .tzc-sub{font-size:14px;color:rgba(255,255,255,.62)}
#tzc-bz{position:absolute;top:calc(64px + env(safe-area-inset-top,0px));left:50%;transform:translate(-50%,-12px);max-width:min(88vw,420px);padding:10px 16px;border-radius:14px;background:rgba(196,54,43,.92);color:#fff;font-size:15px;font-weight:700;line-height:1.5;text-align:center;opacity:0;pointer-events:none;transition:opacity .25s,transform .35s cubic-bezier(.16,1,.3,1);z-index:3}#tzc-bz.on{opacity:1;transform:translate(-50%,0)}
#tzc .tzc-st{margin-top:10px;font-size:15px;color:#f0dcea;min-height:24px;line-height:1.6;max-width:330px}
#tzc .tzc-st .dots::after{content:"";display:inline-block;width:1.1em;text-align:start;animation:tzc-d 1.4s steps(4,end) infinite}@keyframes tzc-d{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}
#tzc .tzc-tm{margin-top:10px;display:inline-flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.12);font-size:17px;font-variant-numeric:tabular-nums;letter-spacing:.6px;direction:ltr}
#tzc .tzc-tm[hidden]{display:none}
#tzc .tzc-q{display:inline-flex;gap:3px;align-items:flex-end;height:14px}#tzc .tzc-q i{display:block;width:4px;border-radius:2px;background:rgba(255,255,255,.28)}#tzc .tzc-q i:nth-child(1){height:5px}#tzc .tzc-q i:nth-child(2){height:9px}#tzc .tzc-q i:nth-child(3){height:14px}
#tzc .tzc-q.l3 i{background:#a4d36e}#tzc .tzc-q.l2 i:nth-child(-n+2){background:#f0c35a}#tzc .tzc-q.l1 i:nth-child(1){background:#ff8a80}
#tzc .tzc-bar{width:100%;display:flex;justify-content:center;gap:34px;padding:18px 20px;border-radius:30px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
#tzc .tzc-bar.inc{background:none;border-color:transparent;-webkit-backdrop-filter:none;backdrop-filter:none;gap:70px}
#tzc .tzc-bar.three{gap:22px}@media (max-width:360px){#tzc .tzc-bar.three{gap:12px;padding:16px 10px}}
#tzc .tzc-b{display:flex;flex-direction:column;align-items:center;gap:9px;font-size:13px;color:rgba(255,255,255,.8);background:none;border:0;padding:0;margin:0;font-family:inherit;cursor:pointer;width:auto;min-height:0;box-shadow:none}
#tzc .tzc-b>span:first-child{width:66px;height:66px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;background:rgba(255,255,255,.14);transition:transform .14s cubic-bezier(.16,1,.3,1),background .18s ease;box-shadow:0 8px 20px rgba(0,0,0,.25)}
#tzc .tzc-bar.inc .tzc-b>span:first-child{width:76px;height:76px}
#tzc .tzc-b:hover>span:first-child{transform:translateY(-2px)}#tzc .tzc-b:active>span:first-child{transform:scale(.92)}
#tzc .tzc-b.on>span:first-child{background:#fff;color:#2a1d2c}
#tzc .tzc-b.red>span:first-child{background:linear-gradient(160deg,#ff5a4f,#d92d22)}#tzc .tzc-b.green>span:first-child{background:linear-gradient(160deg,#4cd964,#22a447)}
#tzc .tzc-b.green.ring>span:first-child{animation:tzc-j 1.4s cubic-bezier(.16,1,.3,1) infinite}@keyframes tzc-j{0%,100%{transform:translateY(0)}40%{transform:translateY(-7px)}60%{transform:translateY(0)}}
#tzc .tzc-b:focus-visible>span:first-child{outline:3px solid #f0dcea;outline-offset:3px}
#tzcp{position:fixed;z-index:99994;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);display:none;align-items:center;gap:10px;background:rgba(27,18,32,.92);color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:7px 8px 7px 16px;font:600 14px/1.3 "IBM Plex Sans Arabic",Tahoma,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.35);cursor:pointer;direction:rtl;max-width:calc(100% - 24px);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
#tzcp.on{display:flex;animation:tzc-in .25s cubic-bezier(.16,1,.3,1) both}
#tzcp .dot{width:28px;height:28px;border-radius:50%;background:#34c759;display:flex;align-items:center;justify-content:center;flex:none}
#tzcp b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px}#tzcp .t{font-variant-numeric:tabular-nums;direction:ltr;color:#c9f2b8}#tzcp .mu{color:#ff8a80;display:none}#tzcp.muted .mu{display:inline-flex}
@media (max-height:640px){#tzc .tzc-ava{width:120px;height:120px;margin-bottom:12px}#tzc .tzc-av{width:108px;height:108px;font-size:42px}#tzc .tzc-mid{margin-top:0}}
/* (v285) حبة المكالمة كانت بتغطي زرار ✕ ورأس النوافذ اللي بتملا الشاشة على الموبايل */
@media (max-width:600px){html.tzcp-on #bcm .bcp{padding-top:calc(54px + env(safe-area-inset-top,0px))}}
html.tz-ov #tzcp b{display:none}/* (v286) نافذة مفتوحة: الحبة تصغر (علامة ومؤقّت بس) علشان ماتغطيش رأس النافذة */
@media (prefers-reduced-motion:reduce){#tzc .tzc-bg,#tzc.ring .tzc-ava i,#tzc .tzc-b.green.ring>span:first-child,#tzc.on,#tzcp.on{animation:none}}`;
function ui(){
 if(g("tzc"))return;const s=document.createElement("style");s.id="tzc-css";s.textContent=CSS;document.head.appendChild(s);
 const d=document.createElement("div");d.id="tzc";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-labelledby","tzc-n");d.setAttribute("data-noico","");
 d.innerHTML=`<div class="tzc-bg"></div><div class="tzc-k"><div class="tzc-hd"><span class="tzc-sec">${SV(13,P.lock)}<span>مكالمة صوتية مشفّرة</span></span><button class="tzc-mn" type="button" data-tzc="min" aria-label="تصغير" title="تصغير">${SV(22,P.down)}</button></div>
 <div class="tzc-mid"><div class="tzc-ava"><i></i><i></i><i></i><span class="tzc-halo"></span><div class="tzc-av" id="tzc-av"></div></div><div class="tzc-nm" id="tzc-n" data-notr></div><div class="tzc-sub" id="tzc-sub"></div><div class="tzc-st" id="tzc-st" role="status"></div><div class="tzc-tm" id="tzc-tm" hidden></div></div>
 <div class="tzc-bar" id="tzc-bt"></div></div><audio id="tzc-au" autoplay playsinline></audio>`;
 document.body.appendChild(d);
 const p=document.createElement("div");p.id="tzcp";p.setAttribute("role","button");p.setAttribute("tabindex","0");p.setAttribute("data-noico","");p.dataset.tzc="max";
 p.innerHTML=`<span class="dot">${SV(15,P.call)}</span><b id="tzcp-n" data-notr></b><span class="mu">${SV(16,P.micOff)}</span><span class="t" id="tzcp-t"></span>`;document.body.appendChild(p);try{new MutationObserver(()=>document.documentElement.classList.toggle("tzcp-on",p.classList.contains("on"))).observe(p,{attributes:true,attributeFilter:["class"]})}catch(e){}
}
const initial=s=>{const t=String(s||"").replace(/^[^0-9A-Za-z؀-ۿ]+/,"").trim(),m=/[A-Za-zء-ي]/.exec(t);return m?m[0].toUpperCase():t?t.slice(0,1):"?"};// (v235) «029-ALAJAWEED» ← A مش 0
const kindOf=p=>{p=String(p||"");return p[0]==="b"?"فرع":p[0]==="d"?"سائق":"المستودع"};
// ✅ (v299) علامة التوثيق بجوار اسم الطرف الآخر (من دليل الأسماء، لا مما يرسله المتصل)
function vfTag(){const el=g("tzc-n");if(!el||!C)return;const p=String(C.to||""),h=p.slice(0,2)==="w-"&&window.__tzVf?window.__tzVf(p.slice(2)):"";if(h)el.insertAdjacentHTML("beforeend",h)}
function paint(){
 if(!C)return;ui();const d=g("tzc");d.className="on"+(C.st==="ring"?" ring":"");g("tzcp").className="";
 g("tzc-n").textContent=C.name||"";vfTag();g("tzc-av").textContent=initial(C.name);g("tzc-sub").textContent=kindOf(C.to);buttons();
}
function status(t,dots){const el=g("tzc-st");if(el)el.innerHTML=t?`<span class="${dots?"dots":""}">${String(t).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}</span>`:""}
const btn=(a,cls,ic,lbl)=>`<button class="tzc-b ${cls}" type="button" data-tzc="${a}" aria-label="${lbl}"><span>${ic}</span><span>${lbl}</span></button>`;
function buttons(){
 const b=g("tzc-bt");if(!b||!C)return;
 if(C.inc&&C.st==="ring"){b.className="tzc-bar inc";b.innerHTML=btn("rej","red",SV(32,P.end),"رفض")+btn("acc","green ring",SV(30,P.call),"رد")}
 else{const sp=!!C.spkCan;b.className="tzc-bar"+(sp?" three":"");b.innerHTML=btn("mute",C.mute?"on":"",SV(26,C.mute?P.micOff:P.mic),C.mute?"إلغاء الكتم":"كتم")+(sp?btn("spk",C.spk?"on":"",SV(26,P.spk),"مكبر الصوت"):"")+btn("end","red",SV(30,P.end),"إنهاء")}
 {const sb=b.querySelector('[data-tzc="spk"]');if(sb)sb.setAttribute("aria-pressed",String(!!C.spk))}
 const pp=g("tzcp");if(pp)pp.classList.toggle("muted",!!C.mute);
}
const mmss=ms=>{const s=Math.max(0,Math.floor(ms/1000));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};
function tick(){
 if(!C)return;const tm=g("tzc-tm"),pt=g("tzcp-t");
 if(C.t0){const txt=mmss(Date.now()-C.t0);if(tm){tm.hidden=false;tm.innerHTML=`<span>${txt}</span><span class="tzc-q ${C.q?"l"+C.q:""}" title="جودة الخط"><i></i><i></i><i></i></span>`}if(pt)pt.textContent=txt}
 else if(tm)tm.hidden=true;
 if(C.pc&&C.t0&&(!C.qt||Date.now()-C.qt>2000)){C.qt=Date.now();C.pc.getStats().then(r=>{let rtt=0,loss=0,rec=0;r.forEach(x=>{if(x.type==="candidate-pair"&&x.state==="succeeded"&&x.currentRoundTripTime!=null)rtt=Math.max(rtt,x.currentRoundTripTime);if(x.type==="inbound-rtp"&&x.kind==="audio"){loss+=N(x.packetsLost);rec+=N(x.packetsReceived)}});
  const lr=rec?loss/(loss+rec):0;if(C)C.q=rtt>.45||lr>.08?1:rtt>.25||lr>.03?2:3}).catch(()=>{})}
}
function closeUi(msg){
 tone(null);levelStop();const d=g("tzc");if(!d)return;
 if(msg){status(msg);const tm=g("tzc-tm");if(tm)tm.hidden=true;g("tzc-bt").innerHTML="";g("tzc-bt").className="tzc-bar inc";d.className="on";g("tzcp").className="";setTimeout(()=>{if(!C){d.className="";g("tzcp").className=""}},msg.length>45?4500:2200)}
 else{d.className="";g("tzcp").className=""}
}
// ---------- إنهاء وتنظيف ----------
// 📊 توقيتات المكالمة على الجهاز ده، مرة واحدة لكل طرف (mf للمتصل / mt للمستقبل). للتشخيص فقط، وفشل كتابتها لا يؤثر على شيء
function metrics(c,why){
 if(!X||!c||!c.id||c.msent||(!c.inc&&!c.docOk))return;c.msent=true;
 const m={v:5,u:PLAT(),e:String(why||c.st||"").slice(0,8)};
 Object.keys(c.tm||{}).forEach(k=>{const v=Math.round(N(c.tm[k]));if(v>=0&&v<6e5)m[k]=v});
 if(c.t0)m.dur=Math.round((Date.now()-c.t0)/1000);if(ICE.turn)m.tn=1;if(c.rs)m.rs=c.rs;if(c.relayTry)m.rl=1;if(c.via)m.w=c.via;if(c.pair)m.p=c.pair;if(c.rtt!=null)m.rtt=c.rtt;if(c.pn!=null)m.pn=c.pn;
 updateDoc(doc(X.db,"call",c.id),{[c.inc?"mt":"mf"]:m}).catch(()=>{});
}
function cleanup(why){
 if(!C)return;const c=C;C=null;
 clearInterval(c.iv);clearInterval(c.poll);clearInterval(c.opoll);clearInterval(c.rpoll);clearTimeout(c.rt);clearTimeout(c.dropT);clearTimeout(c.ct);clearTimeout(c.ct8);clearTimeout(c.rsT);if(c.un)try{c.un()}catch(e){}
 if(c.ofRes){try{c.ofRes()}catch(e){}c.ofRes=null}
 if(c.stream)c.stream.getTracks().forEach(t=>{try{t.stop()}catch(e){}});
 if(c.pc)try{c.pc.close()}catch(e){}
 const a=g("tzc-au");if(a)a.srcObject=null;tone(null);levelStop();awake(false);
 try{const A=NAT();if(A&&A.callOff)A.callOff()}catch(e){}
 metrics(c,why);
}
async function hang(why){
 if(!C)return;const c=C,id=c.id,st=c.st;let msg="انتهت المكالمة",up=null;
 if(why==="rej"){up={st:"rej"};msg="تم الرفض"}
 else if(why==="miss"){up={st:"miss"};msg="لم يتم الرد"}
 else if(st==="ring"&&!c.inc)up={st:"end",en:Date.now(),by:X.party};
 else if(st==="acc")up={st:"end",en:Date.now(),by:X.party};
 if(why==="drop")msg="انقطع الاتصال";
 if(why==="fail")msg=failMsg();
 if(c.t0&&why==="end")msg="انتهت المكالمة · "+mmss(Date.now()-c.t0);
 if(why==="fail"||why==="drop")try{console.warn("📞 call",why,{turn:ICE.turn,ice:c.pc&&c.pc.iceConnectionState,conn:c.pc&&c.pc.connectionState,pair:c.pair||""})}catch(e){}
 cleanup(why);closeUi(msg);
 if(up&&id&&X){try{await updateDoc(doc(X.db,"call",id),up)}catch(e){}if(st==="ring"&&!c.inc)pushEnd(id)}
}
// ---------- 🔁 إعادة الاتصال والمكالمة شغالة (ICE restart) ----------
// المتصل (صاحب الـ offer) وحده يبدأ: offer جديد بعناوين جديدة في ro = {t,s,n}، والمستقبل يرد في ra بنفس الرقم n. بحد أقصى RS_MAX مرات.
async function restart(c,pre){
 if(C!==c||c.inc||c.rsBusy||(!c.t0&&!pre)||!c.pc||(c.rs||0)>=RS_MAX)return;c.rsBusy=true;const n=(c.rs||0)+1;
 relayOnly(c.pc);// (v235) إعادة الاتصال عبر السيرفر الوسيط
 try{const of=await c.pc.createOffer({iceRestart:true});await c.pc.setLocalDescription({type:"offer",sdp:hiq(of.sdp)});await gathered(c.pc);
  if(C===c){c.rs=n;await updateDoc(doc(X.db,"call",c.id),{ro:{t:"offer",s:c.pc.localDescription.sdp,n}})}}catch(e){}
 c.rsBusy=false;
}
async function reAnswer(c,ro){
 const n=N(ro&&ro.n);if(!n||n<=(c.rn||0)||c.raBusy||!c.pc||typeof ro.s!=="string")return;c.raBusy=true;c.rn=n;
 try{await c.pc.setRemoteDescription({type:"offer",sdp:hiq(ro.s)});const an=await c.pc.createAnswer();await c.pc.setLocalDescription({type:"answer",sdp:hiq(an.sdp)});await gathered(c.pc);
  if(C===c)await updateDoc(doc(X.db,"call",c.id),{ra:{t:"answer",s:c.pc.localDescription.sdp,n}})}catch(e){}
 c.raBusy=false;
}
function reApply(c,ra){
 const n=N(ra&&ra.n);if(!n||n!==(c.rs||0)||c.raN===n||!c.pc||typeof ra.s!=="string")return;c.raN=n;
 c.pc.setRemoteDescription({type:"answer",sdp:hiq(ra.s)}).catch(()=>{});
}
// ---------- متابعة مستند المكالمة (سماع لحظي + سؤال دوري: نفس المعالجة) ----------
function docPoll(c){if(C!==c||!X)return;getDoc(doc(X.db,"call",c.id)).then(s=>{if(C===c&&s.exists())onDoc(c,s.data())}).catch(()=>{})}
function onDoc(c,x){
 if(C!==c||!x||!X)return;
 if(c.inc){
  if(!c.of&&x.of&&x.st==="ring")gotOffer(c,x.of);
  if(c.st==="ring"&&(x.st==="end"||x.st==="miss")){cleanup("miss");closeUi("مكالمة فائتة من "+(c.name||x.frn||""))}
  else if(c.st==="ring"&&(x.st==="acc"||x.st==="rej")){cleanup("other");closeUi(x.st==="acc"?"تم الرد من جهاز آخر":"تم الرفض من جهاز آخر")}
  else if((c.st==="acc"||c.st==="conn")&&x.st==="end"&&x.by!==X.party){const t0=c.t0;cleanup("end");closeUi(t0?"انتهت المكالمة · "+mmss(Date.now()-t0):"انتهت المكالمة")}
  else if(c.st==="acc"&&x.st==="acc"&&x.ro)reAnswer(c,x.ro);
  return}
 if(x.st==="acc"&&x.an&&!c.ans){c.ans=true;c.st="acc";mark(c,"acc");clearTimeout(c.rt);clearInterval(c.poll);c.poll=0;tone(null);status("جارٍ توصيل الصوت",true);paint();connectWatch();
  c.pc.setRemoteDescription({type:"answer",sdp:hiq(x.an.s)}).catch(()=>hang("fail"))}
 else if(x.st==="rej"){cleanup("rej");closeUi("رفض المكالمة")}
 else if(x.st==="busy"){cleanup("busy");closeUi("مشغول في مكالمة أخرى")}
 else if(x.st==="end"&&x.by!==X.party){const t0=c.t0;cleanup("end");closeUi(t0?"انتهت المكالمة · "+mmss(Date.now()-t0):"انتهت المكالمة")}
 else if(x.st==="acc"&&c.ans&&x.ra)reApply(c,x.ra);
}
// ---------- مكالمة صادرة ----------
// نوقّف الرنة على أجهزة التطبيق عند الطرف التاني (اتلغت / اترد عليها / خلصت)
const pushEnd=id=>{if(!X||!id)return;token().then(t=>fetch(PUSH_URL+"/call",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({id,end:true})})).catch(()=>{})};
// إشعار الرنة لأجهزة الطرف التاني. السيرفر بيرد بعدد الأجهزة المسجّلة عنده: لو صفر بنقول للمتصل
// لو السيرفر رفض (الطلب سبق كتابة المكالمة بلحظة والسيرفر نسخة قديمة) أو النت قطع: نعيد المحاولة مرتين وهي لسه بترن
function pushRing(c,n){
 const again=ms=>{if((n||0)<2&&C===c&&(c.st==="ring"||c.st==="init")&&!c.ans)setTimeout(()=>{if(C===c&&!c.ans)pushRing(c,(n||0)+1)},ms)};
 token().then(t=>fetch(PUSH_URL+"/call",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({id:c.id})})).then(r=>r.json().catch(()=>({}))).then(j=>{
  if(C!==c)return;if(!(j&&j.ok===true)){again(700);return}
  mark(c,"push");c.pn=N(j.n);if(c.pn===0&&c.st==="ring"&&!c.ans)status("يرن… لا توجد إشعارات مفعّلة عند الطرف الآخر، وسيرن فقط إن كانت المنصة مفتوحة أمامه",true)}).catch(()=>again(1200));
}
function ringing(c){
 if(C!==c||c.st!=="init")return;c.st="ring";c.docOk=true;mark(c,"doc");paint();status("يرن",true);tone("out");
 const id=c.id;
 c.rt=setTimeout(()=>{if(C===c&&c.st==="ring")hang("miss")},RING_MS);
 c.iv=setInterval(tick,500);
 c.un=onSnapshot(doc(X.db,"call",id),s=>{if(s.exists())onDoc(c,s.data())},()=>{});
 // أمان: لو السماع اللحظي اتأخر، بنسأل عن الرد كل 0.4 ثانية وهي بترن (طلب صغير جداً، ولمدة الرنة بس)
 c.poll=setInterval(()=>{if(C!==c||c.ans)return;docPoll(c)},400);
}
export async function startCall(to,name){
 if(!X)return;if(C){X.toast&&X.toast("أنت في مكالمة الآن");paint();return}
 if(!window.RTCPeerConnection||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){X.toast&&X.toast("هذا المتصفح لا يدعم المكالمات. استخدم Chrome أو Safari حديث","er");return}
 ac();const id=doc(collection(X.db,"call")).id,ref=doc(X.db,"call",id);
 const c={id,inc:false,to,name:String(name||"").slice(0,60),st:"init",mute:false,tm:{},t00:Date.now()};C=c;paint();status("جارٍ الاتصال",true);
 const pIce=iceServers().catch(()=>null);// خوادم الاتصال بالتوازي مع إذن الميكروفون
 try{c.stream=await mic()}catch(e){if(C===c){cleanup();closeUi("اسمح للمنصة باستخدام الميكروفون ثم حاول مرة أخرى")}return}
 if(C!==c){c.stream.getTracks().forEach(t=>{try{t.stop()}catch(e){}});return}
 mark(c,"mic");micWatch(c);awake(true);
 const base=()=>({fr:X.party,to,frn:String(X.name()||"").slice(0,60),st:"ring",ts:Date.now()});
 // 1) الرنة أولاً: المستند من غير offer + الإشعار، والتجهيز بالتوازي. لو المتصل لغى قبل ما الكتابة تخلص: نقفلها عند الطرف التاني
 let first=!LEGACY,pDoc=null;
 if(first){pDoc=setDoc(ref,base()).then(()=>{if(C===c){ringing(c);return true}updateDoc(ref,{st:"end",en:Date.now(),by:X?X.party:""}).catch(()=>{});pushEnd(id);return true},e=>e);pushRing(c)}
 try{
  const pc=mkPc(await pIce);if(C!==c){pc.close();return}c.pc=pc;c.stream.getTracks().forEach(t=>pc.addTrack(t,c.stream));
  const of=await pc.createOffer({offerToReceiveAudio:true});await pc.setLocalDescription({type:"offer",sdp:hiq(of.sdp)});await gathered(pc);
  if(C!==c)return;mark(c,"of");const offer={t:"offer",s:pc.localDescription.sdp};
  if(first){const r=await pDoc;if(C!==c)return;
   if(r!==true){if(String(r&&r.code)!=="permission-denied")throw r;LEGACY=true;first=false}}// قواعد قديمة لا تقبل مكالمة من غير offer: الطريقة القديمة
  if(first)await updateDoc(ref,{of:offer});
  else{await setDoc(ref,Object.assign(base(),{of:offer}));if(C!==c){updateDoc(ref,{st:"end",en:Date.now(),by:X?X.party:""}).catch(()=>{});pushEnd(id);return}ringing(c);pushRing(c)}
  mark(c,"ofw");
 }catch(e){if(C!==c)return;const denied=String(e&&e.code)==="permission-denied";
  if(c.st==="ring"){await hang("end");closeUi("تعذّر بدء المكالمة")}else{cleanup();closeUi(denied?"لا يمكنك الاتصال بهذا الشخص":"تعذّر بدء المكالمة")}}
}
// ---------- مكالمة واردة ----------
// أثناء الرنة بنجهّز الرد كله في الخلفية (الاتصال والعناوين والـ answer)، والميكروفون بيتضاف لحظة الضغط على "رد"
async function prep(c){
 try{const pc=mkPc(await iceServers());if(C!==c){pc.close();return}c.pc=pc;
  await pc.setRemoteDescription({type:"offer",sdp:hiq(c.of.s)});
  const tr=pc.getTransceivers().find(t=>t.receiver&&t.receiver.track&&t.receiver.track.kind==="audio");if(tr)tr.direction="sendrecv";c.tr=tr;
  const an=await pc.createAnswer();await pc.setLocalDescription({type:"answer",sdp:hiq(an.sdp)});await gathered(pc);
  if(C===c){c.ready=pc.localDescription.sdp;mark(c,"rdy")}
 }catch(e){c.prepErr=e}
}
// الـ offer وصل (مع المكالمة نفسها، أو بعدها بلحظة في «الرنة أولاً»): نبدأ التجهيز فوراً
function gotOffer(c,of){
 if(C!==c||c.of||!of||typeof of.s!=="string")return;c.of=of;mark(c,"ofs");c.prep=prep(c);
 if(c.ofRes){const f=c.ofRes;c.ofRes=null;f()}
}
let PEND_ACT=null;// {id, act:"acc"|"rej"} من إشعار المكالمة
// 📵 (v235) مكالمة جت وانت في مكالمة: شريط صغير جوه شاشة المكالمة 6 ثواني + سطر في الجرس (المتصل بيشوف «مشغول»)
function busyNote(nm,fr){
 const t="📵 "+nm+" اتصل بك وأنت في مكالمة";
 try{if(window.__tzNote)window.__tzNote(t,"اتصل به بعد انتهاء مكالمتك",fr?(location.pathname.split("/").pop()||"index.html")+"?chat="+encodeURIComponent(fr):"")}catch(e){}
 try{const box=g("tzc");if(!box)return;let b=g("tzc-bz");if(!b){b=document.createElement("div");b.id="tzc-bz";b.setAttribute("role","status");box.appendChild(b)}
  b.textContent=t;b.className="on";clearTimeout(b._t);b._t=setTimeout(()=>{b.className=""},6000)}catch(e){}
 try{if(navigator.vibrate&&canVib())navigator.vibrate([60,80,60])}catch(e){}
}
function incoming(id,d,via){
 if(SEEN.has(id))return;SEEN.add(id);
 if(PEND_ACT&&PEND_ACT.id===id&&PEND_ACT.act==="rej"){PEND_ACT=null;updateDoc(doc(X.db,"call",id),{st:"rej"}).catch(()=>{});return}
 if(C){updateDoc(doc(X.db,"call",id),{st:"busy"}).catch(()=>{});
  // (v235) كان بيترفض «مشغول» من غير ما اللي في المكالمة يعرف: دلوقتي بيظهرله سطر وبيتسجّل في الجرس كمكالمة فائتة
  // 🛡 (v236) الاسم من الدليل زي المكالمة العادية (frn ممكن يتزوّر): الفرع بكوده، والموظف/السائق من whdir/ddir
  {const fr=String(d.fr||""),k=fr.slice(0,1),idp=fr.slice(2);
   if(k==="b"){const f=String(d.frn||"").slice(0,50);busyNote((f&&f.indexOf(idp)>=0?f:(f?f+" · ":"فرع ")+idp).slice(0,60),fr)}// نفس قاعدة incoming(): كود الفرع يظهر دايماً
   else if((k==="w"||k==="d")&&idp)getDoc(doc(X.db,k==="w"?"whdir":"ddir",idp)).then(s=>{const n=s.exists()?String((s.data()||{}).n||"").trim():"";busyNote((n||idp).slice(0,60),fr)}).catch(()=>busyNote(idp.slice(0,60),fr));
   else busyNote("شخص",fr)}
  return}
 const c={id,inc:true,to:d.fr,name:String(d.frn||(String(d.fr||"").slice(0,1)==="b"?"فرع "+String(d.fr).slice(2):"مكالمة")),st:"ring",of:null,mute:false,tm:{},t00:Date.now(),via:via||"rt"};C=c;
 {const lag=Date.now()-N(d.ts);if(lag>=0&&lag<6e5)c.tm.lag=lag}// من لحظة الاتصال لحد ما وصلت الجهاز ده (بساعة الجهازين، تقريبي)
 // 🛡 (17 نوفمبر 2026) الاسم اللي المتصل بعته (frn) ممكن يتزوّر، فالاسم الحقيقي من الدليل (الموظف من whdir، السائق من ddir)، وكود الفرع بيظهر دايماً
 {const fr=String(d.fr||""),k=fr.slice(0,1),idp=fr.slice(2);
  if(k==="b"&&idp&&c.name.indexOf(idp)<0)c.name=(c.name+" · "+idp).slice(0,70);
  else if((k==="w"||k==="d"||k==="p")&&idp)getDoc(doc(X.db,k==="w"?"whdir":k==="p"?"bper":"ddir",idp)).then(s=>{if(C!==c||!s.exists())return;const sd=s.data()||{};const n=(String(sd.n||"").trim()+(k==="p"&&sd.br?" · فرع "+sd.br:"")).slice(0,70);/* (v216) الشخص: اسمه وفرعه من ملفه (المستودع يقرؤه) */
   if(n&&n!==c.name){c.name=n;const el=g("tzc-n"),av=g("tzc-av"),pn=g("tzcp-n");if(el){el.textContent=n;vfTag()}if(av)av.textContent=initial(n);if(pn)pn.textContent=n}}).catch(()=>{})}
 const quiet=QUIET===id||(!!NAT()&&document.hidden);// التطبيق هو اللي بيرن (الصفحة في الخلفية): مانكررش الرنة
 if(QUIET===id)QUIET="";
 paint();status("مكالمة واردة",true);if(!quiet)tone("in");c.iv=setInterval(tick,500);
 if(d.of)gotOffer(c,d.of);
 c.rt=setTimeout(()=>{if(C===c&&c.st==="ring"){cleanup("miss");closeUi("مكالمة فائتة")}},RING_MS+5000);
 c.un=onSnapshot(doc(X.db,"call",id),s=>{if(s.exists())onDoc(c,s.data())},()=>{});
 // والسماع اللحظي ممكن يكون نايم (الصفحة في الخلفية): بنسأل كل 0.7 ثانية وهي بترن، فالـ offer والإلغاء يوصلوا في كل الأحوال
 c.opoll=setInterval(()=>{if(C!==c)return;if(c.st!=="ring"&&c.of){clearInterval(c.opoll);c.opoll=0;return}docPoll(c)},700);
 if(!quiet&&document.hidden&&"Notification" in window&&Notification.permission==="granted"){try{new Notification("📞 "+c.name+" يتصل بك",{body:"اضغط للرد",tag:"call"+id})}catch(e){}}
 if(PEND_ACT&&PEND_ACT.id===id&&PEND_ACT.act==="acc"){PEND_ACT=null;setTimeout(()=>{if(C===c&&c.st==="ring")accept()},0)}
}
// 📱 تطبيق تاسومة: "رد" من شاشة الاتصال على القفل بينادي دي (لو الصفحة مفتوحة أصلاً)، ونفس المسار لرسالة الـ SW
// ⚡ نجيب المكالمة برقمها فوراً (من غير انتظار السماع اللحظي: والصفحة في الخلفية الاتصال اللحظي بيكون نايم فالرد كان بيتأخر)
function fetchCall(id){
 if(!X||!id||SEEN.has(id)||!/^[A-Za-z0-9_-]{8,64}$/.test(String(id)))return Promise.resolve();
 return getDoc(doc(X.db,"call",id)).then(s=>{if(!X||!s.exists())return;const d=s.data();if(d&&d.to===X.party&&d.st==="ring"&&Math.abs(Date.now()-N(d.ts))<WIN)incoming(id,d,"fx")}).catch(()=>{});
}
const callAct=(id,act)=>{if(!X||!id)return;if(C&&C.id===id&&C.st==="ring"){if(act==="rej")hang("rej");else accept()}else if(!C){PEND_ACT={id,act};fetchCall(id)}};
window.__tzCallAct=callAct;
// 📱 تطبيق تاسومة وهو بيرن (والصفحة في الخلفية) بينادي دي: نجهّز الرد بصمت، فلما يضغط «رد» الصوت يتوصّل فوراً
window.__tzCallWarm=id=>{if(!X||!id||C||SEEN.has(id))return;QUIET=String(id);fetchCall(id)};
// رسالة من الـ SW (المنصة مفتوحة وضغط رد/رفض من الإشعار)
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener("message",e=>{const m=e.data;if(m&&m.t==="tz-call")callAct(m.id,m.act);else if(m&&m.t==="tz-call-in")callIn(m.id)});
// ⚡ (v6) مكالمة واردة وصل خبرها من طريق سريع (قناة السيرفر اللحظية، أو إشعار الجهاز والمنصة مفتوحة): نجيبها برقمها فوراً
const callIn=id=>{if(X&&id&&!C)fetchCall(String(id))};
window.__tzCallIn=callIn;
let RCH=null;
function rtLeave(c0){if(!RCH)return;const ch=RCH;RCH=null;try{if(c0&&c0.removeChannel)c0.removeChannel(ch);else ch.unsubscribe()}catch(e){}}
function rtJoin(){
 const c=X&&X.db&&X.db.c;rtLeave(c);if(!c||typeof c.channel!=="function")return;
 try{RCH=c.channel("tz-c:"+X.party,{config:{private:true,broadcast:{self:false}}});
  RCH.on("broadcast",{event:"ring"},m=>{const p=m&&m.payload;if(p&&p.id)callIn(p.id)}).subscribe(()=>{})}catch(e){RCH=null}
}
// الصفحة رجعت قدام المستخدم والمكالمة شغالة: الشاشة تفضل منوّرة، والصوت والميكروفون يرجعوا، ولو الاتصال واقع نعيده فوراً
document.addEventListener("visibilitychange",()=>{const c=C;if(!c||document.visibilityState!=="visible")return;awake(true);
 const au=g("tzc-au");if(au&&au.srcObject&&au.paused){const p=au.play();if(p&&p.catch)p.catch(()=>{if(C===c){c.tap=true;status("اضغط على الشاشة لتشغيل الصوت")}})}
 micFix(c);if(c.t0&&c.pc&&c.pc.connectionState!=="connected"&&!c.inc)restart(c);docPoll(c)});
async function accept(){
 const c=C;if(!c||!c.inc||c.st!=="ring")return;tone(null);c.st="conn";mark(c,"tap");paint();status("جارٍ توصيل الصوت",true);
 try{c.stream=await mic()}catch(e){if(C===c){hang("rej");closeUi("اسمح للمنصة باستخدام الميكروفون للرد")}return}
 if(C!==c){c.stream.getTracks().forEach(t=>{try{t.stop()}catch(e){}});return}
 mark(c,"mic");micWatch(c);awake(true);
 try{
  // «الرنة أولاً»: لو ضغط رد قبل ما الـ offer يوصل بنستناه (لحد 12 ثانية) بدل ما نفشل
  if(!c.of){await new Promise(ok=>{c.ofRes=ok;setTimeout(ok,12000)});if(C!==c)return;if(!c.of)throw new Error("no-offer")}
  await c.prep;if(C!==c)return;
  let sdp=c.ready;
  if(sdp&&c.tr){await c.tr.sender.replaceTrack(c.stream.getAudioTracks()[0])}
  else{// التجهيز المسبق فشل: الطريقة العادية
   if(c.pc)try{c.pc.close()}catch(e){}
   const pc=mkPc(await iceServers());c.pc=pc;c.stream.getTracks().forEach(t=>pc.addTrack(t,c.stream));
   await pc.setRemoteDescription({type:"offer",sdp:hiq(c.of.s)});const an=await pc.createAnswer();await pc.setLocalDescription({type:"answer",sdp:hiq(an.sdp)});await gathered(pc);sdp=pc.localDescription.sdp}
  if(C!==c)return;
  await updateDoc(doc(X.db,"call",c.id),{st:"acc",an:{t:"answer",s:sdp},at:Date.now()});if(C!==c)return;c.st="acc";mark(c,"anw");clearTimeout(c.rt);connectWatch();pushEnd(c.id);
  if(c.pc)connState(c.pc);
 }catch(e){if(C===c){cleanup("fail");closeUi("تعذّر الرد على المكالمة")}}
}
// ---------- الضغطات ----------
document.addEventListener("click",e=>{if(C&&C.tap){C.tap=false;const au=g("tzc-au");if(au){const p=au.play();if(p&&p.catch)p.catch(()=>{})}if(!IOS)ac();status("")}const t=e.target.closest&&e.target.closest("[data-tzc]");if(!t||!X)return;const a=t.dataset.tzc;
 if(a==="acc")accept();else if(a==="rej")hang("rej");else if(a==="end")hang("end");
 else if(a==="mute"&&C&&C.stream){C.mute=!C.mute;C.stream.getAudioTracks().forEach(x=>x.enabled=!C.mute);buttons()}
 else if(a==="spk")spkToggle()
 else if(a==="min"){if(C){g("tzc").className="";g("tzcp-n").textContent=C.name;g("tzcp").className="on"+(C.mute?" muted":"")}else closeUi()}
 else if(a==="max")paint()});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="tzcp")paint()});
addEventListener("tz-call-start",e=>{const d=e.detail||{};if(d.to)startCall(d.to,d.name)});
// قفل الصفحة: المكالمة الشغالة بتتقفل، والصادرة اللي لسه بترن بتتلغي (كانت بتفضل ترن عند الطرف التاني 45 ثانية)
addEventListener("pagehide",e=>{if(C&&!e.persisted&&(C.st==="acc"||(C.st==="ring"&&!C.inc)))hang("end")});
// النت رجع والمكالمة شغالة ومقطوعة: نحاول فوراً بدل انتظار المهلة
addEventListener("online",()=>{const c=C;if(c&&c.t0&&c.pc&&c.pc.connectionState!=="connected"){if(!c.inc)restart(c);docPoll(c)}});

// ---------- البداية ----------
// ctx: {db, auth, party:"w-…"|"b-…"|"d-…", name:()=>اسمي, toast}
export function initCall(ctx){
 if(!ctx||!ctx.db||!/^[bdpw]-./.test(String(ctx.party||""))){stopCall();return}
 // نفس الحساب اتبدأ قبل كده (earlyCall أو رسمة تانية): نحدّث البيانات بس، من غير ما نقفل مكالمة شغالة ولا نعيد السماع
 if(X&&UN&&X.party===ctx.party&&X.db===ctx.db){X=ctx;window.__tzCall=!!(window.RTCPeerConnection&&navigator.mediaDevices);return}
 stopCall();
 X=ctx;window.__tzCall=!!(window.RTCPeerConnection&&navigator.mediaDevices);
 // مكالمات آخر 10 دقايق (بساعة الجهاز ده)، والفلترة الحقيقية بالحالة "بترن" + الرنة من لحظة الوصول، فاختلاف ساعة الموبايل مايضيّعش المكالمة
 UN=onSnapshot(query(collection(X.db,"call"),where("to","==",X.party),where("ts",">=",Date.now()-WIN)),sn=>{
  sn.docs.forEach(s=>{const d=s.data();if(d&&d.st==="ring"&&Math.abs(Date.now()-N(d.ts))<WIN)incoming(s.id,d,"rt")})},()=>{});
 rtJoin();
 iceCached();setTimeout(()=>{if(X)iceServers()},1200);// خوادم الاتصال: من المحفوظ على الجهاز فوراً، ونجدّدها بعد لحظة
 // 🛡 (17 نوفمبر 2026) الرد التلقائي من الرابط (act=acc) كان يخلّي أي حد يبعت رابط "…?call=رقم&act=acc" ثم يتصل، فالمكالمة تترد لوحدها والمايك يفتح.
 // دلوقتي: الرابط بيتقبل جوه تطبيق تاسومة بس ولما التطبيق نفسه هو اللي فتح الصفحة (من غير referrer؛ الضغط على رابط جوه الصفحة له referrer).
 // في المتصفح: "رد/رفض" من الإشعار بيوصل من الـ SW نفسه (call-pend) مش من الرابط.
 try{const u=new URL(location.href);const cid=u.searchParams.get("call"),act=u.searchParams.get("act");if(cid&&(act==="acc"||act==="rej")&&window.TasoomaApp&&!document.referrer)PEND_ACT={id:cid,act};
  if(cid){iceServers();fetchCall(cid)}// ⚡ الصفحة اتفتحت على مكالمة: نجيبها ونجهّز خوادم الاتصال فوراً
  if(u.searchParams.has("call")||u.searchParams.has("act")){u.searchParams.delete("call");u.searchParams.delete("act");history.replaceState(null,"",u.pathname+(u.search||"")+u.hash)}}catch(e){}
 try{const sw=navigator.serviceWorker;if(sw&&sw.controller)sw.controller.postMessage({t:"call-pend"})}catch(e){}
}
// ⚡ الصفحة اتفتحت على مكالمة (?call=، من إشعار أو من زر «رد» في التطبيق): نبدأ المكالمات أول ما الدخول يتعرف،
// من غير انتظار باقي تحميل الصفحة (قراءة الدور والوحدات). الطرف من بريد الدخول نفسه؛ والقواعد هي اللي بتحكم مين يقرا المكالمة.
// الصفحة بتنادي initCall بعدها عادي (بنفس الطرف) فبتحدّث الاسم والتنبيهات بس.
export function earlyCall(ctx){
 try{if(X||!ctx||!ctx.db||!ctx.auth||!new URL(location.href).searchParams.get("call"))return;
  let un=null,done=false;
  un=onAuthStateChanged(ctx.auth,u=>{
   if(done||!u||!u.email)return;done=true;setTimeout(()=>{try{if(typeof un==="function")un()}catch(e){}},0);
   if(X)return;const em=String(u.email).toLowerCase(),b=em.match(/^(\d{3})@tasooma\.app$/),d=em.match(/^(drv\d{1,2})@tasooma\.app$/);
   const pp=em.match(/^p([0-9]{4,6})@tasooma\.app$/);// (v216) شخص في فرع
   const party=b?"b-"+b[1]:d?"d-"+d[1]:pp?"p-"+pp[1]:em.indexOf("@tasooma.app")>0?"":"w-"+em;
   if(party)initCall({db:ctx.db,auth:ctx.auth,party,name:()=>"",toast:ctx.toast||(()=>{})})});
 }catch(e){}
}
export const callState=()=>C?{id:C.id,st:C.st,inc:C.inc,conn:C.pc?C.pc.connectionState:"",t0:!!C.t0,ready:!!C.ready,of:!!(C.of||(!C.inc&&C.tm&&C.tm.ofw!=null)),spkCan:!!C.spkCan,spk:!!C.spk,rs:C.rs||0,rn:C.rn||0,pair:C.pair||"",tm:Object.assign({},C.tm),legacy:LEGACY}:null;// للتشخيص والاختبار
export const callRestart=()=>{if(C&&!C.inc)return restart(C)};// للاختبار: إعادة التفاوض يدوياً
export function stopCall(){if(C)hang("end");if(UN){try{UN()}catch(e){}UN=null}rtLeave(X&&X.db&&X.db.c);X=null;window.__tzCall=false}
