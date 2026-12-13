// 🖼 (v471، 13 ديسمبر 2026) بوستر المتصدّر لجروب المبيعات: صورة 1080×1350 مرسومة على canvas من posterInfo (rcecore.js).
// نوعان: "d" بطل اليوم · "l" المتصدّر في الفعالية. النسب فقط بلا ريالات. ألوان لوحة تاسومة فقط، والخط Cairo من الموقع.
// النصوص المرسومة لا تمر على الترجمة (صورة للجروب)، فتُكتب بالعربية دائماً.
const W=1080,H=1350;
const MON=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"],WD=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const dayT=d=>{const x=new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10));return WD[x.getDay()]+" "+(+d.slice(8,10))+" "+MON[+d.slice(5,7)-1]};
const shortT=d=>(+d.slice(8,10))+" "+MON[+d.slice(5,7)-1];
const P0=v=>v==null?"—":Math.round(v)+"%";
const CF=["#f6c770","#ec8070","#4cc0d1","#b9c68a","#e3c8dd","#fff1d6","#9cc7f0"];
const img=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
async function fonts(){try{if(document.fonts&&document.fonts.load)await Promise.all([document.fonts.load("900 80px Cairo","بطل 1%"),document.fonts.load("700 40px Cairo","بطل 1%")])}catch(e){}}
function F(x,size,wt){x.font=wt+" "+size+"px Cairo, Tahoma, sans-serif"}
// نص في المنتصف/يمين/يسار، ويصغر حتى يدخل العرض
function T(x,s,cx,y,o){o=o||{};let size=o.size||40;F(x,size,o.wt||700);const mw=o.max||W-120;while(size>14&&x.measureText(s).width>mw){size-=2;F(x,size,o.wt||700)}
 x.save();x.direction=o.ltr?"ltr":"rtl";x.textAlign=o.al||"center";x.textBaseline="middle";if(o.sh){x.shadowColor=o.sh;x.shadowBlur=o.blur||0;x.shadowOffsetY=o.oy||0}
 x.fillStyle=o.c||"#fffaf3";if(o.a!=null)x.globalAlpha=o.a;x.fillText(s,cx,y);x.restore();return size}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.lineTo(a+w-r,b);x.quadraticCurveTo(a+w,b,a+w,b+r);x.lineTo(a+w,b+h-r);x.quadraticCurveTo(a+w,b+h,a+w-r,b+h);x.lineTo(a+r,b+h);x.quadraticCurveTo(a,b+h,a,b+h-r);x.lineTo(a,b+r);x.quadraticCurveTo(a,b,a+r,b);x.closePath()}
function bg(x,cy,lite){const g=x.createRadialGradient(W/2,cy,0,W/2,cy,1100);
 if(lite){g.addColorStop(0,"#5f3a59");g.addColorStop(.45,"#3d2b40");g.addColorStop(1,"#1d1720")}else{g.addColorStop(0,"#8a5a83");g.addColorStop(.35,"#5f3a59");g.addColorStop(.72,"#2a1d2c");g.addColorStop(1,"#141015")}
 x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.translate(W/2,cy);x.fillStyle="rgba(246,199,112,"+(lite?0.06:0.1)+")";for(let i=0;i<30;i++){x.beginPath();x.moveTo(0,0);x.arc(0,0,1600,i*Math.PI/15,i*Math.PI/15+Math.PI/30);x.closePath();x.fill()}x.restore()}
function confetti(x,hole){let s=7;const r=()=>{s=(s*9301+49297)%233280;return s/233280};
 for(let i=0;i<80;i++){const px=r()*W,py=r()*H,w=8+r()*16,h=6+r()*10,a=r()*Math.PI;if(py<250||py>1230||hole(px,py))continue;
  x.save();x.translate(px,py);x.rotate(a);x.fillStyle=CF[i%CF.length];x.globalAlpha=.9;rr(x,-w/2,-h/2,w,h,3);x.fill();x.restore()}}
async function head(x,I,sub){const logo=await img("./icon-192.png");
 if(logo){x.save();rr(x,W-118,46,62,62,16);x.clip();x.drawImage(logo,W-118,46,62,62);x.restore()}
 x.save();try{x.letterSpacing="6px"}catch(e){}T(x,"TASOOMA",W-136,78,{size:30,wt:800,c:"#e3c8dd",al:"right",ltr:true,max:300});x.restore();
 F(x,28,800);const nm=String(I.nm||"فعالية ديسمبر").replace(/^سباق/,"فعالية"),nw=Math.min(420,x.measureText(nm).width+56);rr(x,56,48,nw,58,29);x.fillStyle="rgba(255,250,243,.12)";x.fill();x.lineWidth=2;x.strokeStyle="rgba(246,199,112,.6)";x.stroke();
 T(x,nm,56+nw/2,77,{size:28,wt:800,c:"#f6c770",max:nw-30});
 T(x,sub,W/2,190,{size:28,wt:600,c:"#cfb1c8"})}
// (أ) بطل اليوم
async function dayPoster(x,I){const w=I.day[0];bg(x,600);
 const gl=x.createRadialGradient(W/2,600,0,W/2,600,380);gl.addColorStop(0,"rgba(246,199,112,.55)");gl.addColorStop(.4,"rgba(246,199,112,.18)");gl.addColorStop(1,"rgba(246,199,112,0)");x.fillStyle=gl;x.fillRect(0,0,W,H);
 confetti(x,(px,py)=>py>300&&py<1100&&px>230&&px<850||py>1080);
 await head(x,I,(I.live?"حتى الآن · يوم ":"نتيجة يوم ")+dayT(I.d));
 T(x,I.live?"متصدّر اليوم":"بطل اليوم",W/2,270,{size:86,wt:900,c:"#fff1d6",sh:"#8a5a00",oy:6});
 [[262,"rgba(246,199,112,.10)"],[248,"rgba(246,199,112,.25)"]].forEach(r=>{x.beginPath();x.arc(W/2,598,r[0],0,Math.PI*2);x.fillStyle=r[1];x.fill()});
 const mg=x.createRadialGradient(W/2-80,520,10,W/2,598,230);mg.addColorStop(0,"#fff1d6");mg.addColorStop(.3,"#f6c770");mg.addColorStop(.62,"#d99a1c");mg.addColorStop(1,"#8a5a00");
 x.save();x.shadowColor="rgba(20,16,21,.5)";x.shadowBlur=60;x.shadowOffsetY=24;x.beginPath();x.arc(W/2,598,230,0,Math.PI*2);x.fillStyle=mg;x.fill();x.restore();
 T(x,"👑",W/2,400,{size:120,wt:400,c:"#d99a1c",sh:"rgba(20,16,21,.4)",blur:10,oy:8});
 T(x,"فرع "+w.c,W/2,540,{size:44,wt:800,c:"#3a2a08",a:.8,max:360});
 T(x,w.n,W/2,630,{size:104,wt:900,c:"#3a2a08",max:390});
 F(x,34,800);rr(x,W/2-110,692,220,58,29);x.fillStyle="#3a2a08";x.fill();T(x,w.k===1&&I.day[1]&&I.day[1].k===1?"المركز الأول مكرر":"المركز الأول",W/2,721,{size:32,wt:800,c:"#f6c770",max:200});
 T(x,P0(w.v),W/2,960,{size:150,wt:900,c:"#fff1d6",sh:"rgba(217,154,28,.6)",blur:30,ltr:true});
 T(x,"من هدف اليوم"+(I.streak>1?" · "+I.streak+" أيام متتالية 🔥":""),W/2,1066,{size:38,wt:700,c:"#f2e5ee"});
 const th=await img("./theeb/theeb-08-celebrate.webp");if(th){const tw=200,tH=tw*th.height/th.width;x.save();x.shadowColor="rgba(20,16,21,.45)";x.shadowBlur=22;x.shadowOffsetY=12;x.drawImage(th,14,H-282-tH,tw,tH);x.restore()}
 const rest=I.day.slice(1,3);rest.forEach((o,i)=>{const bw=rest.length>1?450:600,bx=rest.length>1?(i?70:W-70-bw):(W-bw)/2,by=1106;
  rr(x,bx,by,bw,118,26);x.fillStyle="rgba(255,250,243,.10)";x.fill();x.lineWidth=2;x.strokeStyle="rgba(255,250,243,.22)";x.stroke();
  T(x,o.k===2?"🥈":"🥉",bx+bw-52,by+59,{size:52,wt:400});T(x,o.n,bx+bw-100,by+40,{size:34,wt:800,al:"right",max:bw-130});
  T(x,P0(o.v)+" من الهدف",bx+bw-100,by+84,{size:28,wt:700,c:"#e3c8dd",al:"right",max:bw-130})});
 T(x,I.live?"اليوم لم ينتهِ بعد… الصدارة لمن يبيع أكثر 🔥":"من سيأخذ المركز الأول غداً؟ 🔥",W/2,1300,{size:40,wt:900,c:"#f6c770"})}
// (ب) المتصدّر في الفعالية
async function leadPoster(x,I){const L=I.lead,l=L[0];bg(x,0,true);confetti(x,(px,py)=>py>300&&py<1260&&px>60&&px<1020);
 await head(x,I,"الترتيب بعد "+I.n+(I.n===1?" يوم":I.n===2?" يومين":I.n<=10?" أيام":" يوماً")+" · حتى "+shortT(I.d));
 T(x,"المتصدّر 🏆",W/2,268,{size:76,wt:900,c:"#fff1d6",sh:"#8a5a00",oy:6});
 const g=x.createLinearGradient(70,300,1010,630);g.addColorStop(0,"#fff1d6");g.addColorStop(.45,"#f6c770");g.addColorStop(1,"#d99a1c");
 x.save();x.shadowColor="rgba(20,16,21,.45)";x.shadowBlur=60;x.shadowOffsetY=26;rr(x,70,300,940,330,40);x.fillStyle=g;x.fill();x.restore();
 x.beginPath();x.arc(905,465,95,0,Math.PI*2);x.fillStyle="#3a2a08";x.fill();T(x,"1",905,450,{size:104,wt:900,c:"#f6c770",ltr:true});T(x,"المركز",905,520,{size:30,wt:800,c:"#f6c770"});
 T(x,"فرع "+l.c,775,390,{size:34,wt:800,c:"#3a2a08",al:"right",a:.8,max:330});T(x,l.n,775,470,{size:92,wt:900,c:"#3a2a08",al:"right",max:400});
 T(x,(l.mv>0?"▲ "+l.mv+" · ":"")+"في الصدارة",775,550,{size:34,wt:800,c:"#3a2a08",al:"right",max:400});
 T(x,P0(l.v),275,450,{size:110,wt:900,c:"#3a2a08",ltr:true,max:330});T(x,"من أهداف الأيام",275,545,{size:28,wt:800,c:"#3a2a08",max:330});
 const top=Math.max(100,l.v||0),RK={2:"#e3d5c3",3:"#ec8070"};
 L.slice(1,5).forEach((r,i)=>{const y=668+i*102;rr(x,70,y,940,88,28);x.fillStyle="rgba(255,250,243,.09)";x.fill();x.lineWidth=2;x.strokeStyle="rgba(255,250,243,.16)";x.stroke();
  x.beginPath();x.arc(980-32,y+44,32,0,Math.PI*2);x.fillStyle=RK[r.k]||"#cfb1c8";x.fill();T(x,String(r.k),948,y+44,{size:34,wt:900,c:r.k===3?"#40191a":"#2a1d2c",ltr:true});
  T(x,r.n,890,y+44,{size:40,wt:800,al:"right",max:300});
  T(x,r.mv>0?"▲ "+r.mv:r.mv<0?"▼ "+(-r.mv):"—",570,y+44,{size:30,wt:800,c:r.mv>0?"#a4b46e":r.mv<0?"#ec8070":"#a498a7",ltr:true});
  rr(x,290,y+35,170,18,9);x.fillStyle="rgba(255,250,243,.14)";x.fill();const bw=Math.max(18,170*Math.min(1,(r.v||0)/top)),bg2=x.createLinearGradient(290,0,460,0);bg2.addColorStop(0,"#4cc0d1");bg2.addColorStop(1,"#a4b46e");
  rr(x,460-bw,y+35,bw,18,9);x.fillStyle=bg2;x.fill();T(x,P0(r.v),180,y+44,{size:44,wt:900,c:"#fff1d6",ltr:true})});
 if(I.gap!=null&&L[1]){const y=1130;rr(x,70,y,940,84,26);x.fillStyle="rgba(246,199,112,.12)";x.fill();x.setLineDash([10,8]);x.lineWidth=2;x.strokeStyle="rgba(246,199,112,.5)";x.stroke();x.setLineDash([]);
  T(x,I.gap>0?"الفارق بين الأول والثاني "+I.gap+" نقطة فقط!":"الأول والثاني متعادلان!",W/2,y+42,{size:36,wt:800,c:"#f6c770"})}
 T(x,"كل يوم فرصة جديدة للمركز الأول 🔥",W/2,1300,{size:40,wt:900,c:"#f6c770"})}
// يرسم ويرجع PNG
export async function posterBlob(I,k){if(!I)return null;if(k==="d"&&!I.day.length)return null;if(k!=="d"&&!I.lead.length)return null;
 await fonts();const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
 if(k==="d")await dayPoster(x,I);else await leadPoster(x,I);
 return await new Promise(r=>c.toBlob(b=>r(b),"image/png"))}
export const posterName=(I,k)=>(k==="d"?"بطل-اليوم-":"المتصدر-")+I.d+".png";
