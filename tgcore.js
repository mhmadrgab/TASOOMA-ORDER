// 🎯 (v349) تارجت الفروع: الحساب الخالص بلا واجهة ولا قاعدة (يُختبر وحده في supabase/test-tgcore.mjs)
// tgt/{YYYY-MM} = {v, t:{"003": هدف بالريال}, tx: 1 شامل الضريبة | 0 بلا ضريبة, at, by}   (خاص: p.tg / p.tv / المالك)
// tgs/{YYYY-MM} = {v, s:{"003": مبيعات بالريال}, to: آخر يوم, tx: 0|1|2 مختلط|9 غير معروف, oth?, src, at}   (خاص، من ملف مبيعات الفروع بالريال)
// tgp/{YYYY-MM} = {v, p:{"003": نسبة}, to, n: عدد الفروع التي لها هدف, at}   (للفروع: نسب فقط بلا ريالات)
export const N=v=>Number.isFinite(+v)?+v:0;
const p2=v=>(v<10?"0":"")+v;
export const R2=v=>Math.round(N(v)*100)/100;
export const isYm=s=>/^20\d\d-(0[1-9]|1[0-2])$/.test(String(s||""));
export const daysIn=ym=>new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate();
export const addM=(ym,k)=>{const d=new Date(+ym.slice(0,4),+ym.slice(5,7)-1+k,1);return d.getFullYear()+"-"+p2(d.getMonth()+1)};
export const ymNow=()=>{const d=new Date();return d.getFullYear()+"-"+p2(d.getMonth()+1)};
export const MONTHS=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
export const VAT=1.15,MAXT=100000000;
// الأرقام العربية وفواصل الآلاف. الفارغ = null، وما ليس رقماً صحيحاً = NaN
export function parseAmt(s){
 const x=String(s==null?"":s).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[\s٬]/g,"").replace(/٫/g,".");
 if(!x)return null;if(!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(x))return NaN;return R2(x.replace(/,/g,""))}
// stkv/yYYYY المفكوك {y, st:[أسماء], r:[شهر×100+يوم، رقم الفرع، المبلغ…]} ← {ym:{s:{كود:مبلغ}, to, oth}}. الفرع = أول 3 أرقام من اسمه
export function monthsOf(o){
 const M={};if(!o||!Array.isArray(o.r)||!Array.isArray(o.st))return M;const cd=o.st.map(s=>{const m=/^\s*(\d{3})(?!\d)/.exec(String(s||""));return m?m[1]:""});
 for(let i=0;i+2<o.r.length;i+=3){const md=N(o.r[i]),mo=Math.floor(md/100),dy=md%100;if(mo<1||mo>12||dy<1||dy>31)continue;const ym=o.y+"-"+p2(mo),d=ym+"-"+p2(dy),a=N(o.r[i+2]),c=cd[o.r[i+1]];
  const e=M[ym]||(M[ym]={s:{},to:"",oth:0});if(d>e.to)e.to=d;if(c)e.s[c]=(e.s[c]||0)+a;else e.oth+=a}
 Object.keys(M).forEach(k=>{const e=M[k];Object.keys(e.s).forEach(c=>{e.s[c]=R2(e.s[c])});e.oth=R2(e.oth)});return M}
export const pctOf=(s,t)=>N(t)>0?Math.max(0,Math.min(999.9,Math.round(N(s)/N(t)*1000)/10)):0;
// أساس المبيعات لا يطابق أساس الهدف (أو الشهر مختلط) ⇒ لا تُنشر نسب
export const clash=(T,S)=>!!T&&!!S&&(N(S.tx)===2||((N(S.tx)===0||N(S.tx)===1)&&N(S.tx)!==N(T.tx)));
export const targeted=T=>T&&T.t?Object.keys(T.t).filter(c=>N(T.t[c])>0):[];
// ما يُنشر للفروع (القواعد تعيد الحساب وتقارنه)
export function pubOf(T,S){
 const L=targeted(T),o={v:1,to:S&&S.to?String(S.to):"",p:{},n:L.length};if(!S||!S.to||clash(T,S))return o;
 L.forEach(c=>{o.p[c]=pctOf(S.s&&S.s[c],T.t[c])});return o}
export const samePub=(a,b)=>!!a&&!!b&&String(a.to||"")===String(b.to||"")&&N(a.n)===N(b.n)&&(()=>{const x=a.p||{},y=b.p||{},k=Object.keys(x);return k.length===Object.keys(y).length&&k.every(c=>N(x[c])===N(y[c])&&y[c]!=null)})();
// المسار: كم يوماً من الشهر تغطيه المبيعات، والنسبة المفترضة حتى آخر يوم
export function paceOf(ym,to){const n=daysIn(ym),el=to&&to.slice(0,7)===ym?Math.min(n,+to.slice(8,10)):0;return {days:n,el,left:n-el,exp:Math.round(el/n*1000)/10}}
// done حقّق الهدف · on على المسار أو أسرع · near أبطأ بأقل من 15% · late متأخر · wait لا مبيعات بعد
export function stateOf(pct,exp){if(!(exp>0))return "wait";if(pct>=100)return "done";if(pct>=exp)return "on";return pct>=exp*.85?"near":"late"}
export const projOf=(v,P)=>P.el>0?v/P.el*P.days:0;
// صفوف اللوحة: كل فرع له هدف أو مبيعات
export function rowsOf(codes,T,S){
 const ym=S&&S.to?S.to.slice(0,7):"",P=ym?paceOf(ym,S.to):{days:0,el:0,left:0,exp:0},bad=clash(T,S);
 return codes.map(c=>{const t=N(T&&T.t&&T.t[c]),s=N(S&&S.s&&S.s[c]),pct=t&&!bad?pctOf(s,t):null,rem=t?Math.max(0,R2(t-s)):0;
  return {c,t,s,pct,rem,day:t&&P.left>0&&!bad?rem/P.left:0,proj:t&&!bad?pctOf(projOf(s,P),t):null,st:!t?"none":bad?"wait":stateOf(pct,P.exp)}})}
export function ranked(L){const a=L.filter(r=>r.pct!=null).sort((x,y)=>y.pct-x.pct||(x.c<y.c?-1:1));let k=0;a.forEach((r,i)=>{if(!i||r.pct!==a[i-1].pct)k=i+1;r.k=k});return a}
export function totalOf(L){let t=0,s=0;L.forEach(r=>{if(r.t){t+=r.t;s+=r.s}});return {t:R2(t),s:R2(s),pct:pctOf(s,t)}}
// مرجع لتحديد الهدف: مبيعات شهر سابق محوَّلة إلى أساس الهدف (15%) مع علامة أنها تقريبية
export function refOf(S,c,tx){if(!S||!S.s||S.s[c]==null)return null;const b=N(S.tx),v=N(S.s[c]);if(b===0&&tx===1)return {v:R2(v*VAT),x:1};if(b===1&&tx===0)return {v:R2(v/VAT),x:1};return {v,x:0}}
export const round1k=v=>Math.max(0,Math.round(N(v)/1000)*1000);
