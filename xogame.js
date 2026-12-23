// ❌⭕ (v547) إكس أو تاسومة: الصفحة نفسها (القائمة، اللعب ضد الكمبيوتر، لاعبان على الجهاز، الأونلاين، الأصوات).
// القواعد والكمبيوتر في xocore.js، والرسم ثلاثي الأبعاد في xogl.js، والمنصة في xolink.js (window.XOP).
// الجانب 0 = X والجانب 1 = O طوال المباراة، ومن يبدأ الجولة يتبدّل (M.st). أونلاين: القاعدة هي الحكم، وما يظهر هنا يتبعها دائماً.
import {play,think,solveI,KEEP,TURN,DAYMAX} from "./xocore.js";
import {create,LOOKS} from "./xogl.js";
import {rankOf} from "./blskin.js";
import {CSS} from "./xocss.js";
import {NAMES,VARS,SR,steps} from "./xosnd.js";
const $=id=>document.getElementById(id),E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const ICX='<svg class="xo-ic xo-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
const ICO='<svg class="xo-ic xo-o" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="5"/></svg>';
const IC=[ICX,ICO];
const VF='<svg class="xo-vf" viewBox="0 0 24 24" role="img" aria-label="حساب موثّق"><path fill="#3d7cc9" d="M12 1.6l2.4 1.9 3-.3 1.2 2.8 2.8 1.2-.3 3L23 12l-1.9 2.4.3 3-2.8 1.2-1.2 2.8-3-.3L12 23l-2.4-1.9-3 .3-1.2-2.8-2.8-1.2.3-3L1 12l1.9-2.4-.3-3 2.8-1.2 1.2-2.8 3 .3z"/><path fill="none" stroke="#fffaf3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M7.6 12.3l3 3 5.8-6.2"/></svg>';
const CUP='<svg class="xo-cup" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10v1.6h3.2c.5 0 .8.4.8.9-.1 3.4-1.6 5.6-4.6 6.1-.8 1.6-1.9 2.6-3.3 3v2.6h2.1c.6 0 1 .4 1 1V20H7.800v-1.800c0-.6.4-1 1-1h2.1v-2.6c-1.400-.4-2.5-1.400-3.300-3C4.600 11.100 3.100 8.900 3 5.500c0-.5.300-.9.800-.9H7zm10 3.400v2.900c1.200-.5 1.900-1.500 2.100-2.900zM4.900 6.400c.2 1.400.9 2.400 2.100 2.900V6.400z"/></svg>';
const SND=['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a7.8 7.8 0 010 11"/></svg>'];
const LV=["مبتدئ","متوسط","محترف"],MODES=[["ai","ضد الكمبيوتر"],["two","لاعبان"],["net","أونلاين"]];
const VS=[["c","الكلاسيكية","ثلاث على خط واحد"],["i","بلا تعادل","لكل لاعب 3 قطع: الرابعة تُخفي الأقدم"]];
const ROW=["الصف الأول","الصف الثاني","الصف الثالث"],COL=["العمود الأول","العمود الثاني","العمود الثالث"];
const CODE=/^[A-Z2-9]{5}$/;

// ===== الإعدادات المحفوظة على الجهاز =====
let S={mode:"ai",v:"c",lv:1,look:0,snd:1};
try{const o=JSON.parse(localStorage.getItem("tz_xo")||"{}");if(o&&typeof o==="object"){if(MODES.some(m=>m[0]===o.mode))S.mode=o.mode;if(o.v==="i"||o.v==="c")S.v=o.v;if([0,1,2].indexOf(o.lv)>=0)S.lv=o.lv;if(LOOKS[o.look])S.look=o.look;if(o.snd===0)S.snd=0}}catch(e){}
const keep=()=>{try{localStorage.setItem("tz_xo",JSON.stringify(S))}catch(e){}};

// ===== الحالة =====
let P=null,MY=null,scr="load",G3=null,FLAT=false,M=null,TOK=0,OFF=0,ASK=null,ASKF=null,KB=false,CODEIN="",ERR="",WAITB=false;
const RM=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):{matches:false};
const now=()=>Date.now()+OFF;

// ===== الهيكل =====
{const s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s)}
$("xo").innerHTML=`<div class="xo-stage" id="xo-stage"><canvas id="xo-cv" aria-hidden="true"></canvas><div class="xo-cells" id="xo-cells" role="group" aria-label="لوحة اللعب">${[0,1,2,3,4,5,6,7,8].map(c=>`<button type="button" class="xo-c" data-c="${c}" tabindex="-1"></button>`).join("")}</div></div>
<header class="xo-top"><button type="button" class="xo-ib" id="xo-back"></button><h1 class="xo-tt">إكس أو تاسومة</h1><button type="button" class="xo-ib sq" id="xo-snd"></button><span id="xo-lang"></span></header>
<div class="xo-hud" id="xo-hud" hidden></div><div class="xo-msg" id="xo-msg" hidden></div><section id="xo-panel" class="xo-menu" hidden></section><section class="xo-end" id="xo-end" hidden></section>
<div class="xo-tst" id="xo-tst" role="status"></div><div class="xo-sr" id="xo-sr" aria-live="polite"></div><div id="xo-top2"></div>`;
if(window.TZL&&TZL.btn)$("xo-lang").innerHTML=TZL.btn();
const CEL=[].slice.call(document.querySelectorAll(".xo-c"));
const say=t=>{const e=$("xo-sr");e.textContent="";setTimeout(()=>{e.textContent=t},30)};
let tstT=0;const toast=t=>{$("xo-tst").innerHTML=t?`<span>${E(t)}</span>`:"";clearTimeout(tstT);tstT=setTimeout(()=>{$("xo-tst").innerHTML=""},3400)};

// ===== الأصوات (تُحسب في xosnd.js على خطوات صغيرة بعد أول لمسة، بلا ملفات) =====
let AC=null,OUT=null,JOB=null,WINS=null;const BUF={},RV={};
function wake(){if(!S.snd)return null;try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-9;c.ratio.value=5;c.attack.value=0.004;c.release.value=0.18;OUT=AC.createGain();OUT.gain.value=0.9;OUT.connect(c);c.connect(AC.destination);prep()}if(AC.state!=="running")AC.resume();return AC}catch(e){AC=null;return null}}
function store(id,b){const q=AC.createBuffer(2,b.n,SR);q.getChannelData(0).set(b.l);q.getChannelData(1).set(b.r);BUF[id]=q}
function prep(){const L=[];NAMES.forEach(k=>{for(let v=0;v<(VARS[k]||1);v++)L.push([k,v])});const run=()=>{try{const t=performance.now();while(performance.now()-t<6){if(!JOB){let x;do{x=L.shift()}while(x&&BUF[x[0]+x[1]]);if(!x)return;JOB={id:x[0]+x[1],g:steps(x[0],x[1])}}const r=JOB.g.next();if(r.done){store(JOB.id,r.value);JOB=null}}}catch(e){JOB=null;return}setTimeout(run,14)};run()}
// صوت لم يجهز بعد: يُكمَّل حسابه فوراً
function ready(k,v){const id=k+v;if(!BUF[id]){const g=JOB&&JOB.id===id?JOB.g:steps(k,v);if(JOB&&JOB.id===id)JOB=null;for(;;){const r=g.next();if(r.done){store(id,r.value);break}}}return BUF[id]}
// p قوة الصوت 0..1، c الخانة (الصوت يأتي من جهتها)
function snd(k,p,c){if(!S.snd||!AC||AC.state!=="running")return;try{p=p==null?1:p;const n=VARS[k]||1,v=n>1?(RV[k]=((RV[k]||0)+1+Math.floor(Math.random()*(n-1)))%n):0,o=AC.createBufferSource(),g=AC.createGain();o.buffer=ready(k,v);if(n>1)o.playbackRate.value=(0.98+Math.random()*0.04)*(p<1?1.08:1);g.gain.value=p;o.connect(g);
 if(c>=0&&AC.createStereoPanner){const q=AC.createStereoPanner();q.pan.value=(c%3-1)*0.4;g.connect(q);q.connect(OUT)}else g.connect(OUT);o.start();if(k==="win")WINS=g}catch(e){}}
// لحن الفوز يخفت بسرعة لو بدأت جولة جديدة أو خرج اللاعب
function hush(){const g=WINS;WINS=null;CUE=null;if(g)try{const t=AC.currentTime;g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+0.35)}catch(e){}}
// صوت النهاية يبدأ مع إضاءة أول قطعة في الرسم (لا بمؤقّت منفصل)، وبلا رسم بعد لحظة
let CUE=null;function fire(){const k=CUE;CUE=null;if(!k)return;snd(k);if(k==="win")buzz([14,126,14,126,14,266,70])}
function cue(k,line){CUE=k;const m=M;setTimeout(()=>{if(CUE===k&&M===m)fire()},line&&G3&&!FLAT?1600:line?120:380)}
const buzz=n=>{try{if(S.snd&&navigator.vibrate&&!(navigator.userActivation&&!navigator.userActivation.hasBeenActive))navigator.vibrate(n)}catch(e){}};

// ===== اللوحة: الرسم ثلاثي الأبعاد + الأزرار التسعة (كيبورد وقارئ شاشة) =====
const cellNm=c=>ROW[Math.floor(c/3)]+"، "+COL[c%3];
const B={m:[-1,-1,-1,-1,-1,-1,-1,-1,-1],lo:-1,wn:[],
 lab(c){const e=CEL[c],m=B.m[c];e.setAttribute("aria-label",cellNm(c)+"، "+(m<0?"فارغة":m?"قطعة O":"قطعة X")+(c===B.lo?"، ستختفي":""));e.innerHTML=m<0?"":IC[m];e.classList.toggle("lo",c===B.lo);e.classList.toggle("wn",B.wn.indexOf(c)>=0)},
 all(){for(let c=0;c<9;c++)B.lab(c)},
 clear(fast){B.m=B.m.map(()=>-1);B.lo=-1;B.wn=[];if(G3)G3.clear(fast);B.all()},
 put(c,s,fast){B.m[c]=s;if(G3)G3.put(c,s,fast);B.lab(c)},
 drop(c){B.m[c]=-1;if(G3)G3.drop(c);B.lab(c)},
 low(c){const o=B.lo;B.lo=c;if(G3)G3.low(c);if(o>=0)B.lab(o);if(c>=0)B.lab(c)},
 win(l,lv){B.wn=l.slice();if(G3)G3.win(l,B.m[l[0]],lv);B.all()},
 hover(c,s){if(G3)G3.hover(c,s)}};
function start3(){try{G3=create($("xo-cv"),{low:(navigator.hardwareConcurrency||4)<=4&&/Android|iPhone|iPad/i.test(navigator.userAgent),still:RM.matches,onLost:()=>flat(true),onBack:()=>flat(false)})}catch(e){G3=null}
 if(!G3){flat(true);return}
 G3.setLook(S.look);G3.onCue=fire;G3.onHit=(p,s,c)=>{if(p===1||!WINS)snd(s?"o":"x",p,c);if(p===1&&scr==="play")buzz(12)};
 if(document.fonts&&document.fonts.load)document.fonts.load("700 58px Cairo").then(()=>{if(G3)G3.brand()},()=>{});
 G3.resize()}
function flat(v){FLAT=v;document.documentElement.classList.toggle("xo-flat",v);if(!v&&G3){G3.resize();redraw()}place()}
// إعادة بناء اللوحة من الحركات (بعد رجوع أو اختلاف عن القاعدة)
function redraw(){if(!M)return;const s=play(M.v,M.mv);M.s=s;B.clear(true);if(!s)return;s.q[0].forEach(c=>B.put(c,side(0),true));s.q[1].forEach(c=>B.put(c,side(1),true));B.low(s.old);if(s.line)B.win(s.line,0)}

// ===== مقاسات: مكان اللوحة بين القوائم =====
function layout(){const W=window.innerWidth,H=window.innerHeight,p=$("xo-panel"),h=$("xo-hud"),e=$("xo-end"),I={t:58,b:16,l:16,r:16};
 if(!p.hidden){const r=p.getBoundingClientRect();if(r.width>W*0.62)I.b=H-r.top+8;else if(r.left>W/2)I.r=W-r.left+8;else I.l=r.right+8}
 else{const r=h.getBoundingClientRect();if(!h.hidden){I.t=r.bottom+6;I.b=74}if(!e.hidden)I.b=Math.max(I.b,H-e.getBoundingClientRect().top+4)}
 if(H-I.t-I.b<120){I.t=Math.min(I.t,58);I.b=Math.max(8,H-I.t-120)}
 INS=I;if(G3){G3.inset(I);G3.resize()}place()}
let INS={t:58,b:16,l:16,r:16};
function place(){const box=$("xo-cells");if(FLAT||!G3){const w=window.innerWidth-INS.l-INS.r,h=window.innerHeight-INS.t-INS.b,z=Math.max(110,Math.min(w,h,520));box.style.cssText=`inset:auto;left:${Math.round(INS.l+(w-z)/2)}px;top:${Math.round(INS.t+(h-z)/2)}px;width:${Math.round(z)}px;height:${Math.round(z)}px`;return}
 if(box.style.cssText)box.style.cssText="";for(let c=0;c<9;c++){const r=G3.at(c);if(!r)return;const t=CEL[c].style;t.left=r.x.toFixed(1)+"px";t.top=r.y.toFixed(1)+"px";t.width=r.w.toFixed(1)+"px";t.height=r.h.toFixed(1)+"px"}}
let LT=0;function loop(t){requestAnimationFrame(loop);if(document.hidden){LT=0;return}const raw=LT?(t-LT)/1000:0.016;LT=t;if(G3&&!FLAT&&G3.frame(Math.min(raw,0.05),raw))place()}

// ===== المباراة =====
const side=k=>k%2===0?M.st:1-M.st;                 // جانب صاحب الحركة رقم k
const turn=()=>side(M.mv.length);
const mine=()=>!!M&&scr==="play"&&!M.over&&!M.hold&&!ASK&&(M.mode==="two"||(M.mode==="ai"&&turn()===0)||(M.mode==="net"&&turn()===M.net.me&&!M.net.busy&&M.net.m&&M.net.m.s==="play"));
function step(c,fast){const sd=turn(),mv=M.mv.concat([c]),s=play(M.v,mv);if(!s)return null;M.mv=mv;M.s=s;B.hover(-1,0);B.put(c,sd,fast);if(s.gone>=0){B.drop(s.gone);if(!fast)snd("gone")}B.low(s.old);const mine2=M.mode==="two"||sd===(M.net?M.net.me:0);
 if(s.line){M.w=sd;B.win(s.line,mine2&&!fast?2:0);if(!fast){cue(mine2?"win":"lose",true);if(mine2)paper()}}else if(s.draw){if(G3)G3.draw();if(!fast)cue("draw")}
 if(!fast){if(FLAT||!G3){snd(sd?"o":"x",1,c);buzz(12)}else if(!RM.matches)snd("air",1,c)}return s}
// قصاصات بسيطة للأجهزة بلا رسم ثلاثي الأبعاد
function paper(){if((G3&&!FLAT)||RM.matches)return;const d=document.createElement("div");d.className="xo-pp";d.setAttribute("aria-hidden","true");let h="";for(let i=0;i<34;i++)h+=`<i style="left:${(Math.random()*100).toFixed(1)}%;animation-delay:${(Math.random()*0.7).toFixed(2)}s;animation-duration:${(1.8+Math.random()*1.4).toFixed(2)}s"></i>`;d.innerHTML=h;$("xo").appendChild(d);setTimeout(()=>d.remove(),4200)}
function begin(mode,v,o){TOK++;M=Object.assign({mode,v,lv:S.lv,st:0,rd:1,mv:[],s:play(v,[]),sc:[0,0,0],over:false,hold:false,nm:["",""],vf:[false,false]},o||{});
 scr="play";WAITB=false;$("xo-panel").hidden=true;$("xo-end").hidden=true;$("xo-hud").hidden=false;$("xo-msg").hidden=false;if(G3)G3.view({auto:false});home();pushH();top();B.clear(true);paint();layout();focusCell()}
// زاوية النظر: على الشاشة الطويلة (الجوال) من أعلى أكثر حتى تملأ اللوحة العرض
const home=()=>{if(G3){G3.view({reset:true});if(window.innerHeight>window.innerWidth*1.25)G3.view({pit:1.2})}};
function local(mode){const L=mode==="ai";begin(mode,S.v,{nm:L?[P.nm,"الكمبيوتر"]:["اللاعب الأول","اللاعب الثاني"],vf:[L&&P.vf,false]});if(L&&S.v==="i")setTimeout(()=>{if(M&&M.v==="i")solveI()},60);next()}
function next(){const m=M,k=++TOK;paint();if(m.over||m.mode!=="ai"||turn()===0)return;
 setTimeout(()=>{if(k!==TOK||M!==m||m.over)return;const c=think(m.v,m.mv,m.lv,Math.random);if(c<0)return;const s=step(c);say("لعب الكمبيوتر: "+cellNm(c));if(s&&s.over)finish();else next()},620+Math.random()*420)}
function hit(c){if(!mine()||c<0||B.m[c]>=0){if(M&&scr==="play"&&!M.over&&c>=0&&M.mode==="net"&&!mine()&&B.m[c]<0)toast(M.net.busy?"لحظة، نرسل حركتك":"الدور لمنافسك الآن");return}
 if(M.mode==="net"){netMove(c);return}
 const s=step(c);if(!s)return;if(s.over)finish();else next()}
// نهاية جولة على الجهاز (الكمبيوتر أو لاعبان)
function finish(){const m=M,s=m.s;m.over=true;TOK++;const w=s.win<0?-1:side(s.win);m.sc[w<0?2:w]++;paint();
 const good=w>=0&&(m.mode==="two"||w===0);
 const h=w<0?"تعادل":m.mode==="two"?(w?"فاز اللاعب الثاني":"فاز اللاعب الأول"):w===0?"فزت بالجولة":"فاز الكمبيوتر";
 setTimeout(()=>{if(M!==m||scr!=="play")return;sheet(h,"",[["again","جولة أخرى",0],["menu","القائمة",1]],good)},w<0?900:good?2500:1600)}
function rematch(){if(!M)return;if(M.mode==="net"){netAgain();return}hush();const m=M;m.w=-1;m.st=1-m.st;m.rd++;m.mv=[];m.s=play(m.v,[]);m.over=false;$("xo-end").hidden=true;B.clear();layout();focusCell();next()}
function sheet(h,p,acts,won){const e=$("xo-end");e.classList.toggle("won",!!won);e.innerHTML=`<div role="status"><h3>${won?CUP:""}<span>${h}</span></h3>${p?`<p>${p}</p>`:""}</div><div class="xo-acts">${acts.map(a=>`<button type="button" class="xo-bt${a[2]?" s":""}" data-a="${a[0]}"${a[3]?" disabled":""}>${a[1]}</button>`).join("")}</div>`;const was=e.hidden;e.hidden=false;$("xo-msg").hidden=true;layout();if(was&&KB){const b=e.querySelector("button:not(:disabled)");if(b)b.focus()}}

// ===== الأونلاين =====
function take(r,force){if(!r)return false;if(r.now)OFF=+r.now-Date.now();if(r.my)MY=r.my;if(M&&M.net){M.net.last=Date.now();M.net.fail=0}if(r.m)applyM(r.m,force);return true}
function enter(id,me,m){const net={id,me:me==="b"?1:0,m:null,busy:false,last:Date.now(),fail:0,off:null,ask:0};
 if(m.s==="open"){M={mode:"net",v:m.v,net,mv:[],st:0,sc:[0,0,0],over:false,nm:["",""],vf:[false,false],s:play(m.v,[])};net.m=m;scr="wait";pushH();panel()}
 else{begin("net",m.v,{net,rd:0});applyM(m,true)}
 net.off=P.watch(id,x=>{if(M&&M.net===net)applyM(x,false)});if(M&&M.net!==net&&net.off)net.off()}
function applyM(m,force){const N=M&&M.net,o=N&&N.m;if(!N||!m||(m.v!=="c"&&m.v!=="i"))return;
 // رسالة أقدم مما عندنا (الردود قد تصل بغير ترتيب): تُهمل
 if(o&&!force){if((+m.tm||0)<(+o.tm||0)||(+m.rd||0)<(+o.rd||0))return;if(m.rd===o.rd&&(o.s==="end"||(o.s==="done"&&m.s==="play")))return}
 N.m=m;if(scr==="wait"){if(m.s==="open")return;if(m.s==="end"){toMenu("انتهى وقت انتظار الغرفة. أنشئ غرفة جديدة.");return}
  begin("net",m.v,{net:N,rd:0});snd("join");buzz([20,40,20]);toast("بدأت المباراة")}
 M.nm=[m.an||"",m.bn||""];M.vf=[m.av===true,m.bv===true];M.sc=[+m.sa||0,+m.sb||0,+m.sd||0];
 const mv=String(m.mv||"").split("").filter(x=>x!=="").map(Number),fresh=M.rd!==m.rd,first=!o||o.s==="open";
 if(fresh){hush();M.w=-1;M.rd=m.rd;M.st=m.st==="b"?1:0;M.mv=[];M.over=false;M.s=play(M.v,[]);N.ask=0;$("xo-end").hidden=true;$("xo-msg").hidden=false;B.clear();layout();focusCell()}
 const pre=(a,b)=>a.length<=b.length&&a.every((x,i)=>x===b[i]);
 if(pre(M.mv,mv)){const k=M.mv.length;for(let i=k;i<mv.length;i++){const op=side(i)!==N.me;step(mv[i],first||i<mv.length-1);if(op&&i===mv.length-1&&!first)say("لعب منافسك: "+cellNm(mv[i]))}}
 else if(!(N.busy&&!force)){M.mv=mv;redraw()}
 if(m.s==="done"||m.s==="end")netEnd(m,o&&o.rd===m.rd&&o.s===m.s);else M.over=!!(M.s&&M.s.over);
 paint()}
function netEnd(m,seen){const N=M.net,me=N.me?"b":"a",fresh=!M.over||!M.ended||M.ended!==m.rd;M.over=true;const w=m.wn||null,on=N.me?m.an:m.bn;
 const nm=`<span data-notr>${E(on)}</span>`;let h,p="";
 if(!w){h="أُلغيت الجولة";p="انتهت قبل أن يلعب كل منكما، فلا نتيجة لها."}
 else if(w==="d"){h="تعادل"}
 else if(w===me){h="فزت بالجولة";p=m.wy==="time"?"انتهى وقت منافسك":m.wy==="quit"?"انسحب منافسك":""}
 else{h=`<span>الفائز:</span> ${nm}`;p=m.wy==="time"?"انتهى وقتك":""}
 const pt=+m.p||0;if(w&&(w==="d"||w===me)){if(pt)p=`<span class="pt"><bdi dir="ltr" data-notr>+${pt}</bdi> <span>نقطة</span></span>${p?" · <span>"+p+"</span>":""}`;else p+=(p?" · ":"")+`<span>بلا نقاط: لعبتما اليوم</span> <bdi data-notr>${DAYMAX}</bdi> <span>جولات بنقاط معاً</span>`}
 const op=+m[N.me?"ra":"rb"]||0,my=+m[N.me?"rb":"ra"]||0,L=120000,asked=now()-my<L,want=now()-op<L;let acts;
 if(m.s==="end"){if(w&&m.wy!=="quit")p+=(p?" · ":"")+"<span>غادر منافسك الغرفة</span>";acts=[["menu","القائمة",0]]}
 else{if(want&&!asked)p=(p?p+" · ":"")+"<span>منافسك يريد جولة أخرى</span>";acts=[["again",asked?"بانتظار منافسك…":"جولة أخرى",0,asked||N.ask],["menu","القائمة",1]]}
 const show=()=>{if(M&&M.net===N&&M.over&&scr==="play"&&N.m===m)sheet(h,p,acts,w===me)};
 if(w&&w!=="d")M.w=w==="b"?1:0;
 if(M.ended!==m.rd){M.ended=m.rd;const ln=m.wy==="line"||w==="d";M.endAt=Date.now()+(w===me?(ln?2300:2000):ln?(w==="d"?800:1500):300);
  // انتهت بالوقت أو بالانسحاب (بلا خط على اللوحة): الصوت والكأس من هنا
  if(!ln){if(w===me){if(G3)G3.win(null,N.me,2);cue("win",true);paper()}else snd(w?"lose":"draw")}}
 const d=M.endAt-Date.now();if(d>0)setTimeout(show,d);else show()}
async function netMove(c){const m=M,N=m.net,n=m.mv.length,rd=N.m.rd;if(!step(c))return;N.busy=true;paint();const r=await P.move(N.id,rd,n,c);if(M!==m)return;N.busy=false;
 if(!r){N.fail++;N.last=0;toast("الاتصال ضعيف، نعيد المحاولة");poll(true);paint();return}
 take(r,true);if(!r.ok){if(r.why==="who"||r.why==="none"){toMenu("انتهت هذه المباراة.");return}if(r.why==="cell"||r.why==="turn")redraw()}paint()}
async function netAgain(){const m=M,N=m.net;if(N.ask)return;N.ask=1;netEnd(N.m,true);const r=await P.act(N.id,"again");if(M!==m)return;N.ask=0;if(!r){toast("تعذّر الاتصال. حاول مرة أخرى.");netEnd(N.m,true);return}if(r.why==="busy")toast("لديك جولة أخرى جارية");take(r,true)}
let POLL=false;
async function poll(force){const m=M,N=m&&m.net;if(!N||POLL||N.busy)return;POLL=true;const r=await P.act(N.id,"get");POLL=false;if(M!==m||N.busy)return;N.last=Date.now();
 if(!r){N.fail++;paint();return}if(!r.m){toMenu(scr==="wait"?"أُغلقت الغرفة.":"انتهت هذه المباراة.");return}const f=N.fail>0||force===true;N.fail=0;take(r,f)}
async function goOnline(id){if(WAITB)return;ERR="";WAITB=true;panel();const r=await P.open(id,id?null:S.v);WAITB=false;if(scr!=="menu")return;
 if(!r){ERR="تعذّر الاتصال بالمنصة. تأكّد من الإنترنت ثم أعد المحاولة.";panel();return}
 if(r.now)OFF=+r.now-Date.now();if(r.my)MY=r.my;
 if(r.why==="busy"&&r.m){toast("عدت إلى جولتك التي لم تنتهِ");enter(r.id,r.me,r.m);return}
 if(!r.ok||!r.m){ERR=r.why==="none"?"لا توجد غرفة بهذا الرمز، أو انتهى وقتها.":r.why==="full"?"الغرفة مكتملة: دخلها لاعب آخر.":r.why==="who"?"اللعبة غير متاحة لحسابك الآن.":"تأكّد من رمز الغرفة: 5 أحرف وأرقام.";panel();return}
 enter(r.id,r.me,r.m)}
// كل ثانية: عدّاد الدور، وسؤال القاعدة لو تأخر التحديث اللحظي
setInterval(()=>{const N=M&&M.net;if(!N||!N.m||(scr!=="wait"&&scr!=="play"))return;const s=N.m.s;if(s==="play")paint();if(document.hidden||s==="end")return;const q=Date.now()-N.last,late=s==="play"&&now()-(+N.m.tm||0)>33300;if(q>(late?1800:N.fail?2500:s==="done"?5000:6000))poll()},1000);

// ===== العرض =====
let TICK=-1;
function paint(){if(!M||scr!=="play")return;const N=M.net,t=turn(),me=N?N.me:0,A=N&&me?[1,0]:[0,1];let left=-1,fr=0;
 if(N&&N.m&&N.m.s==="play"&&!M.over){const g=TURN*1000-(now()-(+N.m.tm||0));left=Math.max(0,Math.min(TURN,Math.ceil(g/1000)));fr=Math.max(0,Math.min(1,g/(TURN*1000)))}
 const box=s=>{const on=!M.over&&t===s,you=M.mode==="ai"?s===0:N?s===me:false,hot=on&&left>=0&&left<=8,wn=M.over&&M.w===s;let b;
  if(on)b=N&&N.busy&&s===me?"نرسل حركتك":M.mode==="two"?"دورك":you?"دورك":M.mode==="ai"?"يفكّر":"دوره الآن";else if(wn)b=CUP+"<span>فائز هذه الجولة</span>";else if(M.over&&M.mode==="two")b="انتهت الجولة";else b=M.mode==="ai"&&s===1?`<span>المستوى:</span> <span>${LV[M.lv]}</span>`:you?"أنت":M.mode==="net"?"منافسك":"بانتظار دوره";
  return `<div class="xo-pl${on?" on":""}${hot?" hot":""}${wn?" won":""}">${IC[s]}<b><span${M.mode==="two"||(M.mode==="ai"&&s===1)?"":" data-notr"}>${E(M.nm[s])}</span>${M.vf[s]?VF:""}</b><small>${b}${on&&left>=0?` · <bdi data-notr>${left}</bdi>`:""}</small>${on&&left>=0?`<u style="transform:scaleX(${fr.toFixed(3)})"></u>`:""}</div>`};
 const h=box(A[0])+`<div class="xo-sc" data-notr aria-label="${M.sc[A[0]]} - ${M.sc[A[1]]}"><span>${M.sc[A[0]]}</span><i>:</i><span>${M.sc[A[1]]}</span></div>`+box(A[1]);
 if($("xo-hud").__h!==h){$("xo-hud").__h=h;$("xo-hud").innerHTML=h}
 if(left>=0&&left<=5&&left>0&&t===me&&left!==TICK)snd("tick");TICK=left;
 const lo=M.s&&M.s.old>=0&&!M.over,my=mine();let q="";
 if(!M.over){q=N&&N.fail>1?"الاتصال ضعيف، نعيد المحاولة":my&&M.mv.length<2&&M.rd<2?"اختر خانة":"";if(lo&&(my||M.mode==="two"))q+="<small>قطعتك الشفافة ستختفي مع هذه الحركة</small>"}
 if($("xo-msg").__h!==q){$("xo-msg").__h=q;$("xo-msg").innerHTML=q}
 $("xo-msg").hidden=!q||!$("xo-end").hidden;$("xo-stage").style.cursor=my?"pointer":"default"}
function top(){const b=$("xo-back"),g=scr==="play"||scr==="wait";b.innerHTML=g?"القائمة":"رجوع";b.setAttribute("aria-label",g?"العودة إلى قائمة اللعبة":"العودة إلى قسم جيمز");const s=$("xo-snd");s.innerHTML=SND[S.snd?1:0];s.setAttribute("aria-label",S.snd?"كتم الصوت":"تشغيل الصوت");s.setAttribute("aria-pressed",S.snd?"true":"false")}
const seg=(k,L,cur,lab)=>`<div class="xo-seg" role="radiogroup" aria-label="${lab}">${L.map(x=>`<button type="button" role="radio" data-s="${k}:${x[0]}" aria-checked="${x[0]===cur}" tabindex="${x[0]===cur?0:-1}">${x[1]}</button>`).join("")}</div>`;
function panel(){const p=$("xo-panel");top();if(scr!=="menu"&&scr!=="wait"){p.hidden=true;return}
 const fc=document.activeElement&&p.contains(document.activeElement)?(document.activeElement.getAttribute("data-s")||document.activeElement.id||""):"",sel=fc==="xo-code"?[$("xo-code").selectionStart,$("xo-code").selectionEnd]:null;
 p.classList.toggle("xo-wait",scr==="wait");let h;
 if(scr==="wait"){const id=M.net.id;h=`<h2>أرسل الرمز لزميلك</h2><div class="xo-code" data-notr>${E(id)}</div><p class="xo-nt" style="margin-top:0;text-align:center"><span>بانتظار دخوله</span><span class="xo-dots" aria-hidden="true"><i></i><i></i><i></i></span></p><div class="xo-row"><button type="button" class="xo-bt" data-a="${navigator.share?"share":"copy"}">${navigator.share?"أرسل الرابط":"انسخ الرابط"}</button><button type="button" class="xo-bt s" data-a="menu">إلغاء</button></div><p class="xo-nt">يفتح زميلك الرابط، أو يكتب الرمز في «أونلاين». اترك هذه الصفحة مفتوحة.</p>`}
 else{const r=rankOf(MY?MY.p:0);
  h=`<h2>إكس أو تاسومة</h2><p class="xo-me"><span data-notr>${E(P.nm)}</span> · <b><bdi dir="ltr" data-notr>${MY?MY.p:0}</bdi></b> <span>نقطة</span> · <span>${E(r.name)}</span></p>`;
  h+=seg("mode",MODES,S.mode,"طريقة اللعب");
  h+=`<div class="xo-vs" role="radiogroup" aria-label="نوع اللعبة">${VS.map(v=>`<button type="button" role="radio" data-s="v:${v[0]}" aria-checked="${v[0]===S.v}" tabindex="${v[0]===S.v?0:-1}"><b>${v[1]}</b><small>${v[2]}</small></button>`).join("")}</div>`;
  if(S.mode==="ai")h+=seg("lv",LV.map((x,i)=>[i,x]),S.lv,"مستوى الكمبيوتر");
  h+=`<span class="xo-lb">شكل اللوحة</span><div class="xo-lk" role="radiogroup" aria-label="شكل اللوحة">${LOOKS.map((l,i)=>`<button type="button" role="radio" data-s="look:${i}" aria-checked="${i===S.look}" tabindex="${i===S.look?0:-1}" aria-label="${l.n}" title="${l.n}" style="background:linear-gradient(135deg,${l.tile} 0 50%,${l.x} 50% 74%,${l.o} 74%)"></button>`).join("")}</div>`;
  if(S.mode==="net")h+=`<button type="button" class="xo-bt" data-a="room"${WAITB?" disabled":""}>${WAITB?"لحظة…":"أنشئ غرفة"}</button><div class="xo-join"><input id="xo-code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" enterkeyhint="go" placeholder="أو اكتب رمز زميلك" aria-label="رمز الغرفة" value="${E(CODEIN)}"><button type="button" class="xo-bt s" data-a="join"${WAITB?" disabled":""}>ادخل</button></div><div class="xo-er" role="alert">${ERR}</div><p class="xo-nt">الفوز 30 نقطة والتعادل 10. لكل دور 30 ثانية.</p>`;
  else h+=`<button type="button" class="xo-bt" data-a="start">ابدأ اللعب</button>`}
 p.innerHTML=h;const was=p.hidden;p.hidden=false;if(fc){const e=fc==="xo-code"?$("xo-code"):p.querySelector(`[data-s="${fc}"]`);if(e){e.focus({preventScroll:true});if(sel)try{e.setSelectionRange(sel[0],sel[1])}catch(x){}}}
 layout();if(was&&G3)G3.view({auto:true})}

// ===== القائمة: لوحة تلعب وحدها في الخلفية =====
let DT=0;
function demo(){clearTimeout(DT);if(scr!=="menu"&&scr!=="wait")return;const D=demo.d&&demo.d.v===S.v?demo.d:(demo.d={v:S.v,mv:[],st:0});if(!D.mv.length){B.clear()}
 if(document.hidden){DT=setTimeout(demo,1200);return}
 const s0=play(D.v,D.mv);if(s0.over||D.mv.length>16){D.mv=[];D.st=1-D.st;B.clear();DT=setTimeout(demo,900);return}
 const c=think(D.v,D.mv,1,Math.random),sd=D.mv.length%2===0?D.st:1-D.st;D.mv=D.mv.concat([c]);const s=play(D.v,D.mv);B.put(c,sd,false);if(s.gone>=0)B.drop(s.gone);B.low(s.old);if(s.line)B.win(s.line,1);DT=setTimeout(demo,s.over?3600:1050)}
function toMenu(t){hush();const N=M&&M.net;if(N&&N.off)try{N.off()}catch(e){}TOK++;M=null;scr="menu";closeAsk();$("xo-hud").hidden=true;$("xo-msg").hidden=true;$("xo-end").hidden=true;CEL.forEach(c=>{c.tabIndex=-1});B.clear(true);demo.d=null;if(G3)G3.view({auto:true});popH();panel();demo();if(t)toast(t)}
function leave(){if(scr==="wait"){const id=M.net.id;P.act(id,"quit");toMenu();return}if(scr!=="play")return;
 const N=M.net;if(N&&N.m&&N.m.s==="play"&&M.mv.length>=2){ask("هل تنسحب من الجولة؟","الخروج الآن يُحسب خسارة، والجولة لمنافسك.",[["quit","انسحب",1],["stay","أكمل اللعب",0]]);return}
 if(N)P.act(N.id,"quit");toMenu()}
function ask(h,p,acts){ASKF=document.activeElement;ASK=true;$("xo-top2").innerHTML=`<div class="xo-ask" role="dialog" aria-modal="true" aria-labelledby="xo-ah"><div><h3 id="xo-ah">${h}</h3><p>${p}</p><div class="xo-row">${acts.map(a=>`<button type="button" class="xo-bt${a[2]?" s":""}" data-a="${a[0]}">${a[1]}</button>`).join("")}</div></div></div>`;const b=$("xo-top2").querySelector('[data-a="stay"]');if(b)b.focus()}
function closeAsk(){if(!ASK)return;ASK=null;$("xo-top2").innerHTML="";if(ASKF&&ASKF.focus)try{ASKF.focus()}catch(e){}paint()}

// ===== زر الرجوع في الجوال =====
let HS=false,SKIP=0;
function pushH(){if(HS)return;HS=true;try{history.pushState({xo:1},"")}catch(e){}}
function popH(){if(!HS)return;HS=false;SKIP++;try{history.back()}catch(e){SKIP=0}}
window.addEventListener("popstate",()=>{if(SKIP>0){SKIP--;return}if(!HS)return;HS=false;if(ASK){closeAsk();pushH();return}const w=scr;leave();if(scr===w&&(scr==="play"||scr==="wait"))pushH()});

// ===== اللمس والماوس والكيبورد =====
let PD=null;const stg=$("xo-stage");
const cellAt=e=>{if(FLAT||!G3){const b=e.target&&e.target.closest?e.target.closest(".xo-c"):null;return b?+b.getAttribute("data-c"):-1}return G3.pick(e.clientX,e.clientY)};
stg.addEventListener("pointerdown",e=>{KB=false;wake();if(FLAT||!G3||e.isPrimary===false||(e.button!=null&&e.button>0))return;/* اللوحة العادية أزرارها تستقبل الضغط بنفسها */PD={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,mv:false};try{stg.setPointerCapture(e.pointerId)}catch(x){}});
stg.addEventListener("pointermove",e=>{if(PD&&PD.id===e.pointerId){if(!PD.mv&&Math.hypot(e.clientX-PD.x,e.clientY-PD.y)>12)PD.mv=true;if(PD.mv){if(G3&&!FLAT&&scr==="play"){G3.orbit(e.clientX-PD.lx,e.clientY-PD.ly);B.hover(-1,0)}PD.lx=e.clientX;PD.ly=e.clientY}return}
 if(e.pointerType==="mouse"&&G3&&!FLAT){G3.lean((e.clientX/window.innerWidth)*2-1,(e.clientY/window.innerHeight)*2-1);if(mine()){const c=cellAt(e);B.hover(c>=0&&B.m[c]<0?c:-1,turn())}else B.hover(-1,0)}});
const pend=e=>{if(!PD||PD.id!==e.pointerId)return;const d=PD;PD=null;if(e.type==="pointercancel"||d.mv||FLAT||!G3)return;hit(cellAt(e))};
stg.addEventListener("pointerup",pend);stg.addEventListener("pointercancel",pend);stg.addEventListener("pointerleave",()=>B.hover(-1,0));
stg.addEventListener("dblclick",()=>{if(scr==="play")home()});stg.addEventListener("contextmenu",e=>e.preventDefault());
let FC=4;function focusCell(){CEL.forEach((b,i)=>{b.tabIndex=i===FC?0:-1});if(KB)CEL[FC].focus()}
$("xo-cells").addEventListener("click",e=>{const b=e.target.closest(".xo-c");if(b){wake();hit(+b.getAttribute("data-c"))}});
$("xo-cells").addEventListener("focusin",e=>{const b=e.target.closest(".xo-c");if(!b)return;FC=+b.getAttribute("data-c");if(KB&&mine()&&B.m[FC]<0)B.hover(FC,turn())});
document.addEventListener("keydown",e=>{const k=e.key;KB=true;if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(k==="Escape"){if(ASK)closeAsk();else if(scr==="play"||scr==="wait")leave();e.preventDefault();return}
 if(ASK){if(k==="Tab"){const L=[].slice.call($("xo-top2").querySelectorAll("button")),i=L.indexOf(document.activeElement);e.preventDefault();L[(i+(e.shiftKey?L.length-1:1))%L.length].focus()}return}
 const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];if(!d)return;const a=document.activeElement;
 if(a&&a.getAttribute&&a.getAttribute("role")==="radio"){const L=[].slice.call(a.parentNode.querySelectorAll("[role=radio]")),fwd=d[1]?d[1]:(getComputedStyle(a.parentNode).direction==="rtl"?-d[0]:d[0]),n=L[(L.indexOf(a)+fwd+L.length)%L.length];e.preventDefault();n.focus();n.click();return}
 if(scr==="play"&&!(a&&a.tagName==="INPUT")){e.preventDefault();const x=(FC%3+d[0]+3)%3,y=(Math.floor(FC/3)+d[1]+3)%3;FC=y*3+x;focusCell()}});
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){try{const i=document.createElement("textarea");i.value=t;i.style.cssText="position:fixed;opacity:0";document.body.appendChild(i);i.select();const ok=document.execCommand("copy");i.remove();return ok}catch(x){return false}}}
const link=()=>new URL("./xo.html?r="+M.net.id,location.href).href;
document.addEventListener("click",async e=>{const t=e.target&&e.target.closest?e.target:null;if(!t)return;wake();
 if(t.closest("#xo-back")){if(scr==="play"||scr==="wait")leave();else location.href=(P&&P.back)||"./admin.html?tab=gmz";return}
 if(t.closest("#xo-snd")){S.snd=S.snd?0:1;keep();top();if(OUT)OUT.gain.value=S.snd?0.9:0;if(S.snd){wake();setTimeout(()=>snd("tap"),60)}return}
 const s=t.closest("[data-s]");if(s&&scr==="menu"){const q=s.getAttribute("data-s").split(":"),v=q[0]==="lv"||q[0]==="look"?+q[1]:q[1];snd("tap");if(S[q[0]]===v)return;S[q[0]]=v;ERR="";keep();if(q[0]==="look"&&G3)G3.setLook(v);panel();if(q[0]==="v"){demo.d=null;demo()}return}
 const b=t.closest("[data-a]");if(!b||b.disabled)return;const a=b.getAttribute("data-a");snd("tap");
 if(a==="start"&&scr==="menu"){clearTimeout(DT);local(S.mode)}
 else if(a==="room"&&scr==="menu")goOnline(null);
 else if(a==="join"&&scr==="menu")join();
 else if(a==="again")rematch();else if(a==="menu")leave();else if(a==="stay")closeAsk();
 else if(a==="quit"&&M&&M.net){const id=M.net.id;P.act(id,"quit");toMenu("انسحبت من الجولة")}
 else if(a==="reload")location.reload();
 else if((a==="copy"||a==="share")&&M&&M.net){const u=link();if(a==="share"){try{await navigator.share({title:"إكس أو تاسومة",url:u});return}catch(x){if(x&&x.name==="AbortError")return}}toast(await copy(u)?"نُسخ الرابط":"تعذّر النسخ. اكتب الرمز لزميلك.")}});
function join(){const c=CODEIN.trim().toUpperCase();if(!CODE.test(c)){ERR="تأكّد من رمز الغرفة: 5 أحرف وأرقام.";panel();return}goOnline(c)}
document.addEventListener("input",e=>{if(e.target&&e.target.id==="xo-code"){const v=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,5);CODEIN=v;if(e.target.value!==v)e.target.value=v}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="xo-code"){e.preventDefault();join()}});
let RT=0;window.addEventListener("resize",()=>{cancelAnimationFrame(RT);RT=requestAnimationFrame(layout)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&M&&M.net){M.net.last=0;poll()}});window.addEventListener("online",()=>{if(M&&M.net)poll()});
if(RM.addEventListener)RM.addEventListener("change",()=>{if(G3)G3.still=RM.matches});
document.addEventListener("tz-lang",()=>layout());

// ===== البداية =====
function block(t,back){scr="block";top();$("xo-top2").innerHTML=`<div class="xo-blk"><div><h2>إكس أو تاسومة</h2><p>${t}</p><a class="xo-bt" href="${E(back||"./admin.html")}">رجوع</a><div class="xo-row"><button type="button" class="xo-bt s" data-a="reload">إعادة المحاولة</button></div></div></div>`}
(async()=>{top();start3();layout();B.all();requestAnimationFrame(loop);
 const p=await window.XOP;if(!p||p.block){block(p&&p.block||"تعذّر الاتصال بالمنصة. تأكّد من الإنترنت ثم أعد المحاولة.",p&&p.back);return}
 P=p;scr="menu";let r="";try{r=(new URLSearchParams(location.search).get("r")||"").toUpperCase()}catch(e){}
 if(CODE.test(r)){CODEIN=r;S.mode="net"}if(r)try{history.replaceState(null,"","./xo.html")}catch(e){}
 panel();demo();
 // جولة أونلاين لم تنتهِ (أُغلقت الصفحة مثلاً): نرجع إليها
 const g=await P.act(null,"get");if(!g)return;if(g.now)OFF=+g.now-Date.now();if(g.my)MY=g.my;
 if(scr!=="menu"||WAITB)return;if(g.m&&(g.m.s==="play"||(g.m.s==="open"&&!CODEIN))){clearTimeout(DT);if(g.m.s==="play")toast("عدت إلى جولتك التي لم تنتهِ");enter(g.id,g.me,g.m)}else panel()})();
export {KEEP};
