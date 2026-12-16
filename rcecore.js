// 🏁 (v467) سباق الفروع: الحساب الخالص بلا واجهة ولا قاعدة (يُختبر وحده في dev-tools/pg/test-rcecore.mjs)
// rce/{id} = {v, nm, fr, to, mo, on, br:{"003":{n, t:[هدف كل يوم], m هدف الشهر}}, ex:[خارج السباق], tx, at, by}
// rcs/{id} = {v, d:{"YYYY-MM-DD":{"003": مبلغ شامل الضريبة}}, to آخر يوم وصل, tx, src, at}
// rce_data(): للإدارة {id, ev, s}، وللفرع {id, ev (بلا ريالات), to, p:{يوم:{كود:نسبة}}, mp الشهر, rp السباق حتى آخر يوم, rpy قبله بيوم, me:{c, t, m, d}}
export const N=v=>Number.isFinite(+v)?+v:0;
const p2=v=>(v<10?"0":"")+v;
export const R2=v=>Math.round(N(v)*100)/100;
export const VAT=1.15;
export const WD=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
export const MONTHS=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
export const isDay=s=>{const m=/^(20\d\d)-(\d\d)-(\d\d)$/.exec(String(s||""));if(!m)return false;const d=new Date(+m[1],+m[2]-1,+m[3]);return d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3]};
export const dstr=d=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
export const today=()=>dstr(new Date());
export const addD=(s,k)=>dstr(new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)+k));
export const wdOf=s=>new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)).getDay();
export const dayName=s=>+s.slice(8,10)+" "+MONTHS[+s.slice(5,7)-1];
export function dayList(fr,to){const L=[];if(!isDay(fr)||!isDay(to)||to<fr)return L;for(let d=fr;d<=to&&L.length<62;d=addD(d,1))L.push(d);return L}
export const pct=(s,t)=>N(t)>0?Math.max(0,Math.min(999.9,Math.round(N(s)/N(t)*1000)/10)):null;

// سجل واحد من rce_data ← نموذج موحّد للعرض (الإدارة تحسب من الريالات، والفرع من النسب الجاهزة + ريالاته هو)
export function model(rec){
 const ev=rec&&rec.ev||{},D=dayList(ev.fr,ev.to),ex=new Set(Array.isArray(ev.ex)?ev.ex:[]),mo=String(ev.mo||""),full=!!(rec&&rec.s)||Object.keys(ev.br||{}).some(c=>ev.br[c]&&Array.isArray(ev.br[c].t));/* الإدارة: الأهداف بالريال عندها حتى قبل وصول أي مبيعات */
 const sd=full?(rec.s&&rec.s.d||{}):null,last=String(full?(rec.s&&rec.s.to||""):(rec&&rec.to||"")),me=rec&&rec.me&&rec.me.c?String(rec.me.c):"";
 const br=Object.keys(ev.br||{}).sort().map(c=>{
  const b=ev.br[c]||{},o={c,n:String(b.n||c),out:ex.has(c),t:null,m:null,d:null,dp:{},mp:null,rp:null,rpy:null};
  if(full){o.t=Array.isArray(b.t)?b.t.map(N):[];o.m=R2(o.t.reduce((a,x)=>a+x,0));o.d={};/* (v474) هدف الشهر = مجموع أهداف أيام الفعالية */
   Object.keys(sd).forEach(k=>{if(sd[k]&&sd[k][c]!=null)o.d[k]=N(sd[k][c])});
   D.forEach((d,i)=>{if(sd[d]&&N(o.t[i])>0)o.dp[d]=pct(sd[d][c],o.t[i])});
   if(o.m>0){let s=0;D.forEach(k=>{if(sd[k])s+=N(sd[k][c])});o.mp=pct(s,o.m)}/* (v474) مبيعات أيام الفعالية فقط، لا من أول الشهر */
   let t=0,s=0,ty=0,sy=0;D.forEach((d,i)=>{if(!last||d>last)return;const v=sd[d]?N(sd[d][c]):0,x=N(o.t[i]);t+=x;s+=v;if(d<last){ty+=x;sy+=v}});o.rp=pct(s,t);o.rpy=pct(sy,ty)}
  else{D.forEach(d=>{const p=rec.p&&rec.p[d];if(p&&p[c]!=null)o.dp[d]=N(p[c])});
   if(rec.mp&&rec.mp[c]!=null)o.mp=N(rec.mp[c]);if(rec.rp&&rec.rp[c]!=null)o.rp=N(rec.rp[c]);if(rec.rpy&&rec.rpy[c]!=null)o.rpy=N(rec.rpy[c]);
   if(me===c){o.t=Array.isArray(rec.me.t)?rec.me.t.map(N):[];o.m=R2(o.t.reduce((a,x)=>a+x,0));o.d={};Object.keys(rec.me.d||{}).forEach(k=>{o.d[k]=N(rec.me.d[k])})}}
  return o});
 return {id:String(rec&&rec.id||""),nm:String(ev.nm||""),fr:String(ev.fr||""),to:String(ev.to||""),mo,on:ev.on===true,days:D,last,full,br,me};
}
export const one=(M,c)=>M.br.find(o=>o.c===c)||null;
export const racers=M=>M.br.filter(o=>!o.out);
// ترتيب بالتعادل (نفس النسبة = نفس المركز)، والأعلى أولاً
export function rankBy(L,f){const a=L.map(o=>({o,v:f(o)})).filter(x=>x.v!=null).sort((x,y)=>y.v-x.v||(x.o.c<y.o.c?-1:1));let k=0;a.forEach((x,i)=>{if(!i||x.v!==a[i-1].v)k=i+1;x.k=k});return a}
// ترتيب السباق = نسبة الإنجاز في أيام السباق حتى آخر يوم وصل، وحركته منذ اليوم الذي قبله
export function raceRank(M){const now=rankBy(racers(M),o=>o.rp),pre=rankBy(racers(M),o=>o.rpy),pk={};pre.forEach(x=>{pk[x.o.c]=x.k});
 return now.map(x=>({c:x.o.c,n:x.o.n,v:x.v,k:x.k,mv:pk[x.o.c]!=null&&M.last>M.fr?pk[x.o.c]-x.k:0}))}
// ترتيب هدف الشهر (نسبة الشهر كاملاً)
export const monthRank=M=>rankBy(racers(M),o=>o.mp).map(x=>({c:x.o.c,n:x.o.n,v:x.v,k:x.k}));
// (v492) مبيعات الفرع بالريال: يوم بعينه، أو مجموع أيام الفعالية (للإدارة فقط؛ الفرع لا يرى ريالات غيره)
export function evSales(M,o,d){if(!o||!o.d)return null;if(d)return o.d[d]==null?null:N(o.d[d]);let s=0,h=false;M.days.forEach(k=>{if(o.d[k]!=null){s+=N(o.d[k]);h=true}});return h?R2(s):null}
export const salesRank=(M,d)=>rankBy(racers(M),o=>evSales(M,o,d)).map(x=>({c:x.o.c,n:x.o.n,v:x.v,k:x.k}));
export const dayRank=(M,d)=>rankBy(racers(M),o=>o.dp[d]==null?null:o.dp[d]).map(x=>({c:x.o.c,n:x.o.n,v:x.v,k:x.k}));
// أيام الحدث التي وصلت مبيعاتها
export const played=M=>M.days.filter(d=>M.last&&d<=M.last);
// النجوم = أيام تحقيق الهدف، والسلسلة = أيام متتالية حتى آخر يوم وصل
export function stats(M,o){let win=0,cur=0,best=0;played(M).forEach(d=>{const p=o.dp[d];if(p!=null&&p>=100){win++;cur++;if(cur>best)best=cur}else cur=0});return {win,streak:cur,best,n:played(M).length}}
// المطلوب من هدف الشهر حتى آخر يوم وصل (%) = (هدف الشهر − أهداف الأيام الباقية) ÷ هدف الشهر. يحتاج الأهداف بالريال
export function expOf(M,o){if(!o||!o.t||!(o.m>0))return null;let left=0;M.days.forEach((d,i)=>{if(!M.last||d>M.last)left+=N(o.t[i])});return pct(o.m-left,o.m)}
export const tIdx=(M,d)=>M.days.indexOf(d);
export const tOf=(M,o,d)=>{const i=tIdx(M,d);return o&&o.t&&i>=0?N(o.t[i]):null};
// أيام الذروة: أعلى 4 أيام هدفاً عند الفرع
export function peaks(M,o){if(!o||!o.t)return new Set();const a=M.days.map((d,i)=>[d,N(o.t[i])]).sort((x,y)=>y[1]-x[1]).slice(0,4);return new Set(a.map(x=>x[0]))}
// أقرب منافسين في ترتيب الشهر: الذي فوقي والذي تحتي، والفرق بنقاط النسبة
export function near(R,c){const i=R.findIndex(x=>x.c===c);if(i<0)return {up:null,dn:null};const r=R[i];
 return {up:i>0?{c:R[i-1].c,n:R[i-1].n,k:R[i-1].k,gap:Math.round((R[i-1].v-r.v)*10)/10}:null,dn:i+1<R.length?{c:R[i+1].c,n:R[i+1].n,k:R[i+1].k,gap:Math.round((r.v-R[i+1].v)*10)/10}:null}}
// مجاميع الإدارة (فروع السباق فقط): هدف اليوم ومبيعاته، والشهر
export function totals(M,d,L){L=L||racers(M);const i=tIdx(M,d);let t=0,s=0,mt=0,ms=0,has=false;
 L.forEach(o=>{if(!o.t)return;if(i>=0)t+=N(o.t[i]);if(o.d&&o.d[d]!=null){s+=o.d[d];has=true}mt+=N(o.m);if(o.d)M.days.forEach(k=>{if(o.d[k]!=null)ms+=o.d[k]})});
 return {t:R2(t),s:R2(s),has,p:pct(s,t),mt:R2(mt),ms:R2(ms),mp:pct(ms,mt)}}

// 📥 ملف المبيعات بالريال stkv/yYYYY المفكوك {y, st:[أسماء], r:[شهر×100+يوم، رقم الفرع، المبلغ…]} ← مبيعات أيام الشهور المطلوبة لكل فرع
//   txOf(ym) = 1 الملف شامل الضريبة | 0 بلا ضريبة | غير معروف. الأهداف شاملة الضريبة، فما ليس شاملاً يُضرب في 1.15
export function salesOf(o,months,txOf){
 const d={},seen=new Set();let to="";if(!o||!Array.isArray(o.r)||!Array.isArray(o.st))return {d,to,tx:9};
 const cd=o.st.map(s=>{const m=/^\s*(\d{3})(?!\d)/.exec(String(s||""));return m?m[1]:""});
 for(let i=0;i+2<o.r.length;i+=3){const md=N(o.r[i]),mo=Math.floor(md/100),dy=md%100;if(mo<1||mo>12||dy<1||dy>31)continue;
  const ym=o.y+"-"+p2(mo);if(!months.has(ym))continue;const c=cd[o.r[i+1]];if(!c)continue;const day=ym+"-"+p2(dy);if(!isDay(day))continue;
  const x=txOf?txOf(ym):undefined;seen.add(x===1?1:x===0?0:9);const v=N(o.r[i+2])*(x===1?1:VAT);
  const e=d[day]||(d[day]={});e[c]=(e[c]||0)+v;if(day>to)to=day}
 Object.keys(d).forEach(k=>{Object.keys(d[k]).forEach(c=>{d[k][c]=R2(d[k][c])})});
 const tx=seen.size>1?2:seen.has(1)?1:seen.has(0)?0:9;return {d,to,tx};
}
// الشهور التي يحتاجها الحدث: شهر الهدف الشهري + شهور أيام الحدث
export const monthsFor=ev=>{const s=new Set();if(/^20\d\d-\d\d$/.test(String(ev&&ev.mo||"")))s.add(ev.mo);dayList(ev&&ev.fr,ev&&ev.to).forEach(d=>s.add(d.slice(0,7)));return s};
// 🩹 (v480) دمج الملف الليلي مع ما كتبه السيرفر مباشرةً: يوم اليوم وما بعده من السيرفر دائماً، وأي يوم ليس في الملف الليلي بعد (مثل أمس قبل وصول ملف 2 الصبح) يبقى كما هو.
// قبلها كان أمس يُمسح لو فتح الأدمن الصفحة بعد منتصف الليل وقبل وصول الملف (شكوى محمد 15 ديسمبر: «برجع لليوم اللي قبله مش بيجيب حاجة»).
export function keepLive(d,old,td){const o={};Object.keys(d||{}).forEach(k=>{if(k<td)o[k]=d[k]});const od=old&&old.d&&typeof old.d==="object"?old.d:{};
 Object.keys(od).forEach(k=>{if(k>=td||!Object.prototype.hasOwnProperty.call(o,k))o[k]=od[k]});const r={};Object.keys(o).sort().forEach(k=>{r[k]=o[k]});return r}
export const sameSales=(a,b)=>!!a&&!!b&&String(a.to||"")===String(b.to||"")&&JSON.stringify(a.d||{})===JSON.stringify(b.d||{});

// 📥 شيت الأهداف (نص كل ورقة بأعمدة مفصولة بتاب): ورقة فيها صف «رقم | الفرع | 13 الأحد | 14 الاثنين …» = الأهداف اليومية،
//   وورقة فيها عمود «… المتوقع كامل» أو «هدف الشهر» = الهدف الشهري لكل فرع (وإلا = مجموع الأيام). ym = شهر الأيام YYYY-MM
const num=x=>{const s=String(x==null?"":x).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[,\s٬]/g,"").replace(/٫/g,".");if(!s)return null;const v=+s;return Number.isFinite(v)?v:NaN};
const FIX={"السعاده":"السعادة"};
export function nameOf(n,c){n=String(n||"").replace(/\s+/g," ").trim();n=FIX[n]||n;if(!/[ء-ي]/.test(n))n="فرع "+c;return n.slice(0,40)}
export function parseSheet(T,ym){
 if(!/^20\d\d-(0[1-9]|1[0-2])$/.test(String(ym||"")))return {ok:false,err:"ym"};
 let days=null,br={},full={},bad=0;
 for(const t of (T||[])){const L=String(t||"").split("\n").map(l=>l.split("\t").map(x=>String(x).trim()));
  const hi=L.findIndex(r=>r[0]==="رقم");if(hi<0)continue;const H=L[hi];
  const dc=[];H.forEach((h,j)=>{const m=/^(\d{1,2})(?:\s|$)/.exec(h);if(m&&j>=2)dc.push([j,+m[1]])});
  const fc=H.findIndex(h=>/المتوقع كامل|هدف الشهر/.test(h)),isD=!days&&dc.length>0;
  if(isD){for(let i=1;i<dc.length;i++)if(dc[i][1]!==dc[i-1][1]+1)return {ok:false,err:"days"};days=dc.map(x=>x[1])}
  for(let r=hi+1;r<L.length;r++){const row=L[r];if(!/^\d{1,3}$/.test(row[0]||""))continue;const c=("00"+row[0]).slice(-3);
   if(isD){const t2=dc.map(([j])=>num(row[j]));if(t2.some(v=>v==null||!(v>=0)||v>1e8)){bad++;continue}br[c]={n:nameOf(row[1],c),t:t2.map(R2)}}
   if(fc>=0){const v=num(row[fc]);if(v!=null&&v>=0&&v<=1e9)full[c]=R2(v)}}}
 if(!days||!Object.keys(br).length)return {ok:false,err:"none"};
 const dim=new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate();if(days[0]<1||days[days.length-1]>dim)return {ok:false,err:"days"};
 Object.keys(br).forEach(c=>{br[c].m=R2(br[c].t.reduce((a,b)=>a+b,0))});/* (v474) هدف الشهر = مجموع أيام الفعالية؛ «المتوقع كامل» لا يُستعمل (فيه فعلي أول الشهر) */
 const ex=Object.keys(br).filter(c=>c==="015"||/أونلاين|اونلاين|online/i.test(br[c].n));
 return {ok:true,fr:ym+"-"+p2(days[0]),to:ym+"-"+p2(days[days.length-1]),mo:ym,br,ex,bad,n:Object.keys(br).length};
}
// 🖼 (v471) بوستر المتصدّر لجروب المبيعات: بطل يوم d (نسبة هدف اليوم) + ترتيب الفعالية حتى يوم d. النسب فقط بلا ريالات (الفروع لا ترى ريالات بعضها)
//   يحتاج الأهداف والمبيعات بالريال (نموذج الإدارة). اليوم الجاري = «حتى الآن».
export function posterInfo(M,d){
 if(!M||!M.full||!d||M.days.indexOf(d)<0)return null;
 const L=racers(M),D=M.days.filter(x=>x<=d&&(!M.last||x<=M.last)),prev=D.length>1?D[D.length-2]:"";
 const upTo=(o,e)=>{let t=0,s=0;M.days.forEach((x,i)=>{if(x>e)return;t+=N(o.t&&o.t[i]);if(o.d&&o.d[x]!=null)s+=N(o.d[x])});return pct(s,t)};
 const day=rankBy(L,o=>o.dp[d]==null?null:o.dp[d]).map(x=>({c:x.o.c,n:x.o.n,v:x.v,k:x.k}));
 const now=rankBy(L,o=>upTo(o,d)),pre={};if(prev)rankBy(L,o=>upTo(o,prev)).forEach(x=>{pre[x.o.c]=x.k});
 const lead=now.map(x=>({c:x.o.c,n:x.o.n,v:x.v,k:x.k,mv:prev&&pre[x.o.c]!=null?pre[x.o.c]-x.k:0}));
 const w=day[0]?one(M,day[0].c):null;let streak=0;if(w)for(let i=D.length-1;i>=0;i--){const p=w.dp[D[i]];if(p!=null&&p>=100)streak++;else break}
 return {d,nm:M.nm,live:d===today(),n:D.length,of:M.days.length,day:day.slice(0,3),streak,lead:lead.slice(0,5),
  gap:lead[0]&&lead[1]?Math.round((lead[0].v-lead[1].v)*10)/10:null}}
