// 🗝 (v350) كنز الذيب: الحساب المشترك بين اللعبة واللوحة (نفس معادلات القواعد kz_open / kz_stars / kz_xp)
export const DOORS=1;// عدد الأبواب المبنية في اللعبة حتى الآن
// (v353) الباب الأول أطول وأصعب
export const kzStars=(t,e,h)=>e+h<=2&&t<=480?3:e+h<=6&&t<=720?2:1;
export const kzXp=(t,e,h)=>Math.max(250,300+Math.max(0,600-t)+kzStars(t,e,h)*100-h*40-e*15);
// الباب d يُفتح يوم d0+(d-1) الساعة 9 مساءً بتوقيت الرياض (UTC+3 بلا توقيت صيفي)
export function kzOpen(d0,d){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d0||""));if(!m)return 0;return Date.UTC(+m[1],+m[2]-1,+m[3]+(d-1),18,0,0)}
const DN=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],ORD=["","الأول","الثاني","الثالث","الرابع","الخامس","السادس","السابع","الثامن","التاسع","العاشر"];
export const doorName=d=>"الباب "+(ORD[d]||d);
// حالة الأبواب الآن: {cur: الباب المفتوح أو 0, next: {d,at} القادم أو null}
export function kzState(C,t){const o={cur:0,next:null};if(!C||C.on!==true)return o;const n=Math.min(+C.n||0,DOORS);for(let d=1;d<=10;d++){const a=kzOpen(C.d0,d);if(!a)break;if(t>=a&&t<a+864e5&&d<=n)o.cur=d;if(a>t&&!o.next){o.next={d,at:a,ready:d<=n};break}}return o}
export function kzWhen(at,t){const r=new Date(at+3*36e5),dd=Math.round((Math.floor((at+3*36e5)/864e5)-Math.floor((t+3*36e5)/864e5)));return (dd===0?"اليوم":dd===1?"غداً":DN[r.getUTCDay()])+" الساعة 9 مساءً"}
export function kzNext(C,t){const s=kzState(C,t);if(!s.next)return C&&C.on===true?"الأبواب القادمة قريباً":"";return s.next.ready?doorName(s.next.d)+" يُفتح "+kzWhen(s.next.at,t):doorName(s.next.d)+" قريباً"}
// لوحة الأبطال: مجموع نقاط كل لاعب في كل الأبواب، ثم الأقل وقتاً
export function kzBoard(L){const m=new Map();(L||[]).filter(r=>r&&r.st==="ok").forEach(r=>{const k=r.e;let x=m.get(k);if(!x){x={e:k,nm:r.nm||k,xp:0,sec:0,n:0,stars:0,doors:{}};m.set(k,x)}x.xp+=+r.xp||0;x.sec+=+r.sec||0;x.n++;x.stars+=+r.stars||0;x.doors[r.d]=r});
 const a=[...m.values()].sort((p,q)=>q.xp-p.xp||p.sec-q.sec);let k=0;a.forEach((r,i)=>{if(!i||r.xp!==a[i-1].xp||r.sec!==a[i-1].sec)k=i+1;r.k=k});return a}
