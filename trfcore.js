// 🔄 (v367) حسابات «التحويلات بين الفروع» بلا واجهة (تُختبر في Node: supabase/test-trf.mjs).
// التحويل = طلب في requests فيه tr {fr,frn}. الحقول: ts الإنشاء، byn من أنشأه، rdy جهّزه الفرع المُرسِل، asg السائق،
// dep خرج السائق في رحلته، pk استلمه السائق من المُرسِل، dlv سلّمه، rcv.at أكّد المستلم (rcv.ok=false = بملاحظات).
export const N=x=>Number.isFinite(+x)?+x:0;
export const H=36e5,D=864e5;
export const isTr=r=>!!(r&&r.tr&&typeof r.tr==="object"&&r.tr.fr);
// المرحلة الحالية (من عليه الدور): prep الفرع المُرسِل · drv المستودع يعيّن سائقاً · pick السائق يستلم · road مع السائق · ack المستلم يؤكد · ok مكتمل
export const STAGES=["prep","drv","pick","road","ack","ok"];
export function stageOf(r){
 const st=r&&r.st;
 if(st==="recv")return "ok";
 if(st==="done")return "ack";
 if(N(r.pk))return "road";
 if(st==="go")return "pick";
 if(!N(r.rdy))return "prep";
 if(!(r.asg&&r.asg.drv))return "drv";
 return "pick";
}
// بداية المرحلة الحالية (لحساب مدة الانتظار فيها)
export function stageAt(r){
 const s=stageOf(r);
 if(s==="prep")return N(r.ts);
 if(s==="drv")return N(r.rdy)||N(r.ts);
 if(s==="pick")return Math.max(N(r.rdy),N(r.dep))||N(r.ts);
 if(s==="road")return N(r.pk);
 if(s==="ack")return N(r.dlv)||N(r.pk)||N(r.ts);
 return N(r.rcv&&r.rcv.at)||N(r.dlv)||N(r.ts);
}
// الحد المسموح لكل مرحلة قبل أن يُعلَّم التحويل «متأخراً»
export const LIMIT={prep:24*H,drv:3*H,pick:6*H,road:12*H,ack:48*H};
export function lateOf(r,now){const s=stageOf(r),l=LIMIT[s];if(!l)return 0;const w=N(now)-stageAt(r);return w>l?w:0}
// يحتاج إجراءً من المستودع: جاهز بلا سائق، أو وصل المستودع ولم يؤكّد، أو متأخر في أي مرحلة
export const toWh=r=>String(r&&r.br)==="001";
export function needsMe(r,now){const s=stageOf(r);return s==="drv"||(s==="ack"&&toWh(r))||lateOf(r,now)>0}
// خطوات الخط الزمني: [المفتاح، الوقت أو 0، تمّت؟]
export function stepsOf(r){
 const asg=!!(r.asg&&r.asg.drv),rv=r.rcv&&typeof r.rcv==="object"?r.rcv:null,dn=r.st==="done"||r.st==="recv";
 return [
  {k:"mk",t:N(r.ts),on:true},
  {k:"rdy",t:N(r.rdy),on:N(r.rdy)>0||N(r.pk)>0||dn},
  {k:"asg",t:0,on:asg||N(r.pk)>0||dn},
  {k:"pk",t:N(r.pk),on:N(r.pk)>0||dn},
  {k:"dlv",t:N(r.dlv),on:dn},
  {k:"rcv",t:N(rv&&rv.at),on:r.st==="recv"}];
}
// مُدد المراحل (بالمللي ثانية، 0 = غير معروفة)
export function dursOf(r){
 const ts=N(r.ts),rdy=N(r.rdy),pk=N(r.pk),dlv=N(r.dlv),rc=N(r.rcv&&r.rcv.at),d=(a,b)=>a&&b&&b>=a?b-a:0;
 return {prep:d(ts,rdy),wait:d(rdy,pk),road:d(pk,dlv),ack:d(dlv,rc),total:d(ts,dlv)};
}
// الوسيط (لا يتأثر بتحويل واحد تأخّر أياماً)
export function median(a){a=a.filter(x=>x>0&&x<30*D).sort((x,y)=>x-y);if(!a.length)return 0;const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2}
// بداية اليوم ونهايته بتوقيت الجهاز
export const dayStart=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
export const addDays=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return d.getTime()};
// الفترة: day يوم واحد · week 7 أيام تنتهي بالتاريخ · month الشهر الميلادي كاملاً · custom من/إلى
export function periodOf(kind,ref,from,to){
 const r=dayStart(N(ref)||Date.now());
 if(kind==="week")return {a:addDays(r,-6),b:addDays(r,1)};
 if(kind==="month"){const d=new Date(r);d.setDate(1);const a=d.getTime();d.setMonth(d.getMonth()+1);return {a,b:d.getTime()}}
 if(kind==="custom"){let a=dayStart(N(from)||r),b=dayStart(N(to)||r);if(b<a){const x=a;a=b;b=x}return {a,b:addDays(b,1)}}
 return {a:r,b:addDays(r,1)};
}
// الانتقال للفترة السابقة/التالية
export function shiftRef(kind,ref,dir){
 if(kind==="week")return addDays(ref,7*dir);
 if(kind==="month"){const d=new Date(ref);d.setDate(1);d.setMonth(d.getMonth()+dir);return d.getTime()}
 return addDays(ref,dir);
}
const top=(m,k)=>[...m.values()].sort((a,b)=>b[k]-a[k]||b.n-a.n);
// التقرير: التحويلات التي أُنشئت في الفترة [a,b)، وحالتها الآن
export function reportOf(R,a,b,now){
 const L=(Array.isArray(R)?R:[]).filter(r=>isTr(r)&&N(r.ts)>=a&&N(r.ts)<b).sort((x,y)=>N(x.ts)-N(y.ts));
 const S={n:L.length,pcs:0,codes:0,ok:0,okNote:0,ack:0,open:0,late:0,byStage:{prep:0,drv:0,pick:0,road:0,ack:0,ok:0}};
 const br=new Map(),dv=new Map(),by=new Map(),pr=[],wt=[],rd=[],ak=[],tt=[];
 const brOf=(c,n)=>{if(!br.has(c))br.set(c,{c,nm:n||c,out:0,outP:0,in:0,inP:0,prep:[],n:0});const x=br.get(c);if(n&&x.nm===c)x.nm=n;return x};
 L.forEach(r=>{
  const s=stageOf(r),p=N(r.pcs),du=dursOf(r);S.pcs+=p;S.codes+=N(r.codes);S.byStage[s]++;
  if(s==="ok"){S.ok++;if(r.rcv&&r.rcv.ok===false)S.okNote++}else if(s==="ack")S.ack++;else S.open++;
  if(lateOf(r,now))S.late++;
  const f=brOf(String(r.tr.fr),String(r.tr.frn||"")),t=brOf(String(r.br||""),String(r.brn||""));
  f.out++;f.outP+=p;f.n++;if(du.prep)f.prep.push(du.prep);t.in++;t.inP+=p;t.n++;
  if(r.asg&&r.asg.drvn){const k=String(r.asg.drvn);if(!dv.has(k))dv.set(k,{nm:k,n:0,p:0,road:[],done:0});const x=dv.get(k);x.n++;x.p+=p;if(du.road)x.road.push(du.road);if(r.st==="done"||r.st==="recv")x.done++}
  {const k=String(r.byn||"—");if(!by.has(k))by.set(k,{nm:k,n:0,p:0});const x=by.get(k);x.n++;x.p+=p}
  pr.push(du.prep);wt.push(du.wait);rd.push(du.road);ak.push(du.ack);tt.push(du.total);
 });
 S.med={prep:median(pr),wait:median(wt),road:median(rd),ack:median(ak),total:median(tt)};
 return {L,S,br:top(br,"n").map(x=>({...x,prep:median(x.prep)})),dv:top(dv,"n").map(x=>({...x,road:median(x.road)})),by:top(by,"n")};
}
