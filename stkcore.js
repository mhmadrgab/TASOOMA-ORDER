// 📊 محرك تحليل المخزون (stkcore.js — v372، 3 ديسمبر 2026، فُصل من stock.js بلا أي تغيير في الحساب).
// نقي: لا document ولا window ولا قاعدة، فيتحمّل في node (الاختبارات وبرنامج الربط stock-agent) وفي المتصفح.
// الأقسام: 1) قراءة الملفات 2) الضغط والتخزين 3) البيانات في الذاكرة 4) المحرك (النواقص، التحويلات، «اسأل» وبطاقاته، التقارير، التاريخ، فهم السؤال).
// الواجهة (stock.js) تستورد من هنا، وتعيد تصدير كل شيء فـ import من stock.js يفضل شغال كما هو.
let SOLDC={};// كاش soldMap (الواجهة تفضّيه بـ soldReset بعد أي تحميل)
const N=v=>{const n=+v;return isFinite(n)?n:0};
// رقم من خانة في الملف: يقبل 1,234 و (5) والأرقام العربية والفراغ (= صفر)؛ غير ذلك NaN، فلا يتحول خطأ القراءة إلى صفر بصمت (v174)
export const num=v=>{if(typeof v==="number")return isFinite(v)?v:NaN;let s=String(v==null?"":v).replace(/[\s ‎‏]/g,"");if(!s)return 0;
 s=s.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/٫/g,".").replace(/٬/g,",");let neg=false;if(/^\(.+\)$/.test(s)){neg=true;s=s.slice(1,-1)}
 if(/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))s=s.split(",").join("");if(!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s))return NaN;const n=+s;return neg?-n:n};
const SEP="\u0001";
export const DEF={min:2,keep:2,slow:0,days:60,stale:5,ex:["000-SERVER"],wh:"001-WEARHOUSE",ov:[]};
/* ============ 1) قراءة الملفات ============ */
const dec=s=>s.indexOf("&")<0?s:s.replace(/&(#x?[0-9a-fA-F]+|lt|gt|quot|apos|amp);/g,(m,k)=>k==="lt"?"<":k==="gt"?">":k==="quot"?'"':k==="apos"?"'":k==="amp"?"&":k.charAt(1)==="x"||k.charAt(1)==="X"?String.fromCodePoint(parseInt(k.slice(2),16)||32):String.fromCodePoint(parseInt(k.slice(1),10)||32));
function zipDir(buf){
 const u8=new Uint8Array(buf),dv=new DataView(buf);let e=-1;
 for(let i=u8.length-22;i>=Math.max(0,u8.length-65557);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error("notzip");
 const cnt=dv.getUint16(e+10,true),td=new TextDecoder();let off=dv.getUint32(e+16,true);const F=[];
 for(let k=0;k<cnt;k++){if(off+46>u8.length||dv.getUint32(off,true)!==0x02014b50)break;
  const meth=dv.getUint16(off+10,true),csz=dv.getUint32(off+20,true),usz=dv.getUint32(off+24,true),nl=dv.getUint16(off+28,true),xl=dv.getUint16(off+30,true),cl=dv.getUint16(off+32,true),lho=dv.getUint32(off+42,true);
  F.push({name:td.decode(u8.subarray(off+46,off+46+nl)),meth,csz,usz,lho});off+=46+nl+xl+cl}
 const open=f=>{const st=f.lho+30+dv.getUint16(f.lho+26,true)+dv.getUint16(f.lho+28,true);let s=new Blob([u8.subarray(st,st+f.csz)]).stream();
  if(f.meth===8){if(typeof DecompressionStream==="undefined")throw new Error("nodecomp");s=s.pipeThrough(new DecompressionStream("deflate-raw"))}else if(f.meth!==0)throw new Error("zipmeth");return s};
 return {F,open};
}
const colIx=a=>{let n=0;for(let i=0;i<a.length;i++)n=n*26+(a.charCodeAt(i)-64);return n-1};
const RROW=/<(?:\w+:)?row\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g,RCELL=/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g,RT=/<(?:\w+:)?t\b[^>]*>([\s\S]*?)<\/(?:\w+:)?t>/g,RV=/<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/;
// نص ورقة xlsx على دفعات ← صفوف (كل صف مصفوفة خلايا نصية). يتحمّل الخلايا بلا عنوان (تصدير Power BI) وبعنوان (ملف محفوظ من إكسل)
export function rowFeeder(onRow,shared){
 let buf="";
 const cells=x=>{const out=[];let i=0,m;RCELL.lastIndex=0;
  while((m=RCELL.exec(x))){const a=m[1],b=m[2]||"",r=/\br="([A-Z]+)\d+"/.exec(a);if(r)i=colIx(r[1]);let v="";
   if(b){if(/\bt="s"/.test(a)){const q=RV.exec(b);v=q&&shared?shared[+q[1]]||"":""}
    else if(b.indexOf("<")>=0&&/<(?:\w+:)?is>/.test(b)){let t;RT.lastIndex=0;while((t=RT.exec(b)))v+=dec(t[1])}
    else{const q=RV.exec(b);v=q?dec(q[1]):""}}
   while(out.length<i)out.push("");out[i]=v;i++}
  return out};
 return {push(txt){buf+=txt;let m,last=0;RROW.lastIndex=0;while((m=RROW.exec(buf))){last=RROW.lastIndex;onRow(m[1]?cells(m[1]):[])}if(last)buf=buf.slice(last)},rest:()=>buf.length};
}
async function streamText(stream,onText,onTick){
 const rd=stream.getReader(),td=new TextDecoder("utf-8");let n=0,k=0;
 for(;;){const x=await rd.read();if(x.done)break;n+=x.value.length;onText(td.decode(x.value,{stream:true}));if(++k%24===0&&onTick){onTick(n);await new Promise(r=>setTimeout(r,0))}}
 const t=td.decode();if(t)onText(t);
}
function csvRows(txt,onRow){
 const d=(txt.split("\n")[0].split("\t").length>txt.split("\n")[0].split(",").length)?"\t":",";let row=[],cur="",q=false;
 for(let i=0;i<txt.length;i++){const ch=txt[i];
  if(q){if(ch==='"'){if(txt[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
  else if(ch==='"')q=true;else if(ch===d){row.push(cur);cur=""}else if(ch==="\n"){row.push(cur);onRow(row);row=[];cur=""}else if(ch!=="\r")cur+=ch}
 if(cur||row.length){row.push(cur);onRow(row)}
}
const HMAP={nm:["description1","description 1","description_1","اسم الصنف","الاسم","item name","item_name"],code:["description2","الكود","كود","code","item code"],color:["attribute","اللون","لون","color"],size:["item_size","المقاس","مقاس","size"],store:["store name","store_name","الفرع","المخزن","store"],vendor:["vendor name","vendor_name","المورد","vendor"],
 rc:["rcvd_qty","received_qty","المستلم","received","rcvd qty","received qty","receive qty","receive_qty","rcv qty","rcv_qty","rec qty","qty received","voucher qty","vou qty","vou_qty","purchase qty","purchased qty","purchases","الكمية المستلمة","المشتريات","الاستلام"],sold:["sold_qty","المبيعات","مبيعات","sold"],on:["oh_qty","onhand qty","on hand qty","oh qty","onhand","الكمية","الرصيد"],
 yr:["date - year","year","السنة"],mo:["date - month","month","الشهر"],dy:["date - day","day","اليوم"],dt:["date","التاريخ","voucher date","vou date","vou_date","receive date","received date","rcvd date","rcvd_date","تاريخ الاستلام","تاريخ السند","created_date","created date","post_date","post date"]};
const MON={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12,jan:1,feb:2,mar:3,apr:4,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12,
 "يناير":1,"فبراير":2,"مارس":3,"أبريل":4,"ابريل":4,"مايو":5,"يونيو":6,"يوليو":7,"أغسطس":8,"اغسطس":8,"سبتمبر":9,"أكتوبر":10,"اكتوبر":10,"نوفمبر":11,"ديسمبر":12};
const p2=n=>(n<10?"0":"")+n;
const moNum=v=>{const s=String(v).trim().toLowerCase();return MON[s]||(/^\d{1,2}$/.test(s)&&+s>=1&&+s<=12?+s:0)};
// تاريخ في خانة واحدة: 2026-11-17، 17/11/2026، أو رقم إكسل
const dateOf=v=>{const s=String(v).trim();let m=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);if(m)return [+m[1],+m[2],+m[3]];m=/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/.exec(s);if(m)return [+m[3],+m[2],+m[1]];
 if(/^\d{5}(\.\d+)?$/.test(s)){const d=new Date(Date.UTC(1899,11,30)+Math.floor(+s)*864e5);return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()]}return null};
// يجمع صفوف ملف واحد: يتعرّف على الرأس والنوع (كميات q / تاريخ d)، يجمع المكرر، ويلتقط ذيل Power BI (Total، الفترة، تحذير القطع)
export function ingest(){
 let H=null,type="",n=0;const st=[],sti=new Map(),vn=[],vni=new Map(),k=[],ki=new Map(),q=new Map(),mon={},days=new Set(),vs=[],rq=new Map(),rcC=new Set();// rq (v190): المستلم لكل (صنف*1000+فرع)
 const sum={sold:0,on:0,rc:0},tot={},R={trunc:false,from:"",to:"",bad:0,nan:0,dup:0},NM=new Map();// NM (v297): اسم كل كود من عمود Description1
 const qn=v=>{const x=num(v);if(x!==x){R.nan++;return 0}return x};// خانة كمية غير رقمية تُعدّ (والملف يُرفض عند الحفظ)
 const ix=(arr,map,v)=>{let i=map.get(v);if(i===undefined){i=arr.length;arr.push(v);map.set(v,i)}return i};
 const head=row=>{const h={},low=row.map(c=>String(c).trim().toLowerCase());for(const f in HMAP){const i=low.findIndex(c=>HMAP[f].indexOf(c)>=0);if(i>=0)h[f]=i}
  // (v253) أعمدة التاريخ بأي اسم تاريخ قبلها: «CREATED_DATE - Year» مثل «Date - Year»
  for(const [f,s] of [["yr","year"],["mo","month"],["dy","day"]])if(h[f]===undefined){const i=low.findIndex(c=>c.indexOf(" - ")>0&&c.split(" - ").pop().trim()===s);if(i>=0)h[f]=i}
  // (v248) ملف المشتريات: الكود والمخزن والتاريخ والكمية المستلمة بلا عمود مبيعات
  const dated=h=>(h.mo!==undefined&&h.dy!==undefined)||h.dt!==undefined;
  return h.code!==undefined&&h.store!==undefined&&(h.sold!==undefined||(h.rc!==undefined&&dated(h)&&h.on===undefined))?h:null};
 function row(r){
  if(!r.length)return;
  if(!H){H=head(r);if(H){const dt=(H.mo!==undefined&&H.dy!==undefined)||H.dt!==undefined;type=H.sold===undefined?"r":H.on!==undefined&&H.mo===undefined&&H.dt===undefined?"q":dt?"d":""}return}
  const c0=String(r[0]||"");
  if(r.length<=2&&c0.length>12){// ذيل Power BI
   if(/exceeded the allowed volume/i.test(c0))R.trunc=true;
   const m=/on or after (\d{1,2})-([A-Za-z]{3})-(\d{2,4}) and is before (\d{1,2})-([A-Za-z]{3})-(\d{2,4})/.exec(c0);
   if(m){const y=s=>s.length===2?2000+(+s):+s;R.from=y(m[3])+"-"+p2(MON[m[2].toLowerCase()]||1)+"-"+p2(+m[1]);R.to=y(m[6])+"-"+p2(MON[m[5].toLowerCase()]||1)+"-"+p2(+m[4])}
   return}
  const code=String(r[H.code]||"").trim(),store=String(r[H.store]||"").trim();
  if(!store){if(/^total$/i.test(code)){const a=H.sold!==undefined?num(r[H.sold]):NaN;if(a===a)tot.sold=a;if(H.on!==undefined){const b=num(r[H.on]);if(b===b)tot.on=b}if(H.rc!==undefined)tot.rc=N(r[H.rc])}else if(code)R.bad++;return}
  if(!code){R.bad++;return}
  if(H.nm!==undefined&&!NM.has(code)){const nv=String(r[H.nm]||"").replace(/\s+/g," ").trim();if(nv)NM.set(code,nv.slice(0,80))}
  // السطر يُراجَع كله قبل أن يدخل في أي مجموع: سطر تاريخه غير مفهوم لا يُحسب (فيظهر الفرق أمام سطر الإجمالي ويُرفض الملف)
  let y=0,mo=0,dy=0;
  if(type==="d"||type==="r"){if(H.dt!==undefined&&H.mo===undefined){const d=dateOf(r[H.dt]);if(!d){R.bad++;return}y=d[0];mo=d[1];dy=d[2]}else{y=H.yr!==undefined?N(r[H.yr]):new Date().getFullYear();mo=moNum(r[H.mo]);dy=N(r[H.dy])}
   if(!mo||y<2000||y>2100||dy<1||dy!==Math.floor(dy)||dy>new Date(y,mo,0).getDate()){R.bad++;return}}
  const sold=H.sold!==undefined?qn(r[H.sold]):0,rc=H.rc!==undefined?(type==="q"||type==="r"?qn(r[H.rc]):N(r[H.rc])):0;
  if(type==="r"&&!rc)return;// سطر مشتريات كميته صفر: لا معنى له
  const cl=H.color!==undefined?String(r[H.color]||"").trim():"",z=H.size!==undefined?String(r[H.size]||"").trim():"";
  const key=code+SEP+cl+SEP+z;let kk=ki.get(key);
  const vi=H.vendor!==undefined?ix(vn,vni,String(r[H.vendor]||"").trim()):-1;
  if(kk===undefined){kk=k.length;k.push([code,cl,z,vi]);ki.set(key,kk)}
  const ti=ix(st,sti,store);n++;sum.sold+=sold;sum.rc+=rc;
  // الخانة الرابعة = مورد هذا السطر (v174): في التقرير 21 صنفاً مكتوب لها موردان في فروع مختلفة، فالمورد يُحفظ لكل (صنف، فرع) لا للصنف. (كانت «المستلم»، وهو عمود غير صالح)
  if(type==="q"){const on=qn(r[H.on]);sum.on+=on;if(rc){const rk=kk*1000+ti;rq.set(rk,(rq.get(rk)||0)+rc);rcC.add(code)}let a=q.get(kk);if(!a){a=[];q.set(kk,a)}let j=0;for(;j<a.length;j+=4)if(a[j]===ti)break;if(j<a.length){a[j+1]+=on;a[j+2]+=sold;R.dup++;if(vi!==a[j+3])vs.push(kk,ti,vi,on,sold)}else a.push(ti,on,sold,vi)}// سطر ثانٍ لنفس (صنف، فرع) بمورد آخر: يُجمع في الرصيد، ونصيب المورد الثاني يُحفظ في vs
  else if(type==="d"||type==="r"){const ym=y+"-"+p2(mo);(mon[ym]||(mon[ym]=[])).push(kk,ti,dy,type==="r"?0:sold,rc);days.add(ym+"-"+p2(dy))}
 }
 // rcOk: عمود المستلم يُعتمد فقط لو فيه استلام لعشرين كوداً فأكثر (تقرير قديم كان فيه كود واحد برقم مكرر على كل الفروع: لا يُعتمد)
 return {row,done:()=>Object.assign(R,{nm:(()=>{const o={};NM.forEach((v,c)=>{o[c]=v});return o})(),ok:!!H&&!!type,type,n,st,vn,k,q,vs,mon,days:[...days].sort(),sum,tot,rq,rcn:rcC.size,rcOk:type==="q"&&rcC.size>=20})};
}
// ملف (File أو {name, arrayBuffer()}) ← ناتج ingest
export async function readFile(file,onProg){
 const name=String(file.name||"");const buf=await file.arrayBuffer();
 if(/\.csv$|\.txt$/i.test(name)){const I=ingest(),V=ingestV();let t=new TextDecoder("utf-8").decode(buf);if(t.charCodeAt(0)===0xFEFF)t=t.slice(1);csvRows(t,r=>{I.row(r);V.row(r)});const R0=I.done();if(R0.ok)return R0;const V0=V.done();return V0.ok?V0:R0}
 const Z=zipDir(buf);let shared=null;const sf=Z.F.find(f=>f.name==="xl/sharedStrings.xml");
 if(sf){let t="";await streamText(Z.open(sf),x=>{t+=x});shared=[];const re=/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g;let m;while((m=re.exec(t))){let v="",q;RT.lastIndex=0;while((q=RT.exec(m[1])))v+=dec(q[1]);shared.push(v)}}
 // أكبر الأوراق أولاً (ورقة البيانات)، وأول ورقة رأسها صحيح تُعتمد
 const sheets=Z.F.filter(f=>/^xl\/worksheets\/[^\/]+\.xml$/.test(f.name)).sort((a,b)=>b.usz-a.usz).slice(0,4);
 for(const f of sheets){const I=ingest(),V=ingestV(),fd=rowFeeder(r=>{I.row(r);V.row(r)},shared);await streamText(Z.open(f),x=>fd.push(x),n=>{if(onProg)onProg(f.usz?Math.min(1,n/f.usz):0)});const R=I.done();if(R.ok)return R;const V0=V.done();if(V0.ok)return V0}
 return {ok:false};
}
// (v251) 📥 ملف إكسل/csv ← نص كل ورقة بأعمدة مفصولة بتاب (يستعمله أمر الشراء لقراءة «البيان» بـ parseStatement)
export async function sheetTexts(file){
 const name=String(file.name||""),buf=await file.arrayBuffer(),cl=v=>String(v==null?"":v).replace(/[\t\r\n]+/g," ");
 if(/\.(csv|txt)$/i.test(name)){let t=new TextDecoder("utf-8").decode(buf);if(t.charCodeAt(0)===0xFEFF)t=t.slice(1);const L=[];csvRows(t,r=>L.push(r.map(cl).join("\t")));return [L.join("\n")]}
 const Z=zipDir(buf);let shared=null;const sf=Z.F.find(f=>f.name==="xl/sharedStrings.xml");
 if(sf){let t="";await streamText(Z.open(sf),x=>{t+=x});shared=[];const re=/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g;let m;while((m=re.exec(t))){let v="",q;RT.lastIndex=0;while((q=RT.exec(m[1])))v+=dec(q[1]);shared.push(v)}}
 const num=n=>+((/(\d+)\.xml$/.exec(n)||[0,0])[1]),sheets=Z.F.filter(f=>/^xl\/worksheets\/[^\/]+\.xml$/.test(f.name)).sort((a,b)=>num(a.name)-num(b.name)).slice(0,6),out=[];
 for(const f of sheets){if(f.usz>8e6)continue;const L=[],fd=rowFeeder(r=>L.push(r.map(cl).join("\t")),shared);await streamText(Z.open(f),x=>fd.push(x));out.push(L.join("\n"))}
 return out;
}

/* ============ 2) الضغط والتخزين ============ */
const b64=u8=>{let s="";for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)};
const unb64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
export async function gz(str){const s=new Blob([str]).stream().pipeThrough(new CompressionStream("gzip"));return b64(new Uint8Array(await new Response(s).arrayBuffer()))}
export async function gun(z){const s=new Blob([unb64(z)]).stream().pipeThrough(new DecompressionStream("gzip"));return await new Response(s).text()}
const PART=880000;// حروف base64 للجزء (حد المستند 1.2 ميجا)
const parts=z=>{const a=[];for(let i=0;i<z.length;i+=PART)a.push(z.slice(i,i+PART));return a.length?a:[""]};
// لقطة الكميات ← نص مضغوط
const rcFlat=R=>{if(!R.rcOk||!R.rq)return undefined;const a=[];R.rq.forEach((v,k)=>{if(v)a.push(Math.floor(k/1000),k%1000,v)});return a};// (v190) المستلم: [صنف، فرع، كمية، …]
export const packQ=R=>JSON.stringify({nm:R.nm||{},st:R.st,vn:R.vn,k:R.k,rv:1,vs:R.vs||[],rc:rcFlat(R),r:[...R.q].map(e=>[e[0]].concat(e[1]))});// rv:1 = الخانة الرابعة في كل سطر هي رقم المورد (لقطات v173 فيها «المستلم»)
// شهر من ملف تاريخ ← مستند مستقل بقاموسه (فلا يتأثر بتغيّر ترتيب الأصناف في رفع لاحق)
export function packMonth(k,st,flat){const km=new Map(),K=[],r=[];for(let i=0;i<flat.length;i+=5){let j=km.get(flat[i]);if(j===undefined){j=K.length;K.push(k[flat[i]].slice(0,3));km.set(flat[i],j)}r.push(j,flat[i+1],flat[i+2],flat[i+3],flat[i+4])}return {st,k:K,r}}

/* ============ 3) البيانات في الذاكرة ============ */
export function newData(){return {nm:{},st:[],sti:new Map(),vn:[],vni:new Map(),k:[],ki:new Map(),q:[],code:new Map(),d:{},vx:new Map(),rc:new Map(),hasRc:false,has:false}}
// (v190) المستلم من أول السنة لصنف في مخزن (من ملف الكميات، لو فيه عمود استلام صالح)
export const rcOf=(D,ki,ti)=>D.rc?D.rc.get(ki*1000+ti)||0:0;
const dIx=(D,arr,map,v)=>{let i=map.get(v);if(i===undefined){i=arr.length;arr.push(v);map.set(v,i)}return i};
const dKey=(D,c,cl,z,vi)=>{const key=c+SEP+cl+SEP+z;let i=D.ki.get(key);if(i===undefined){i=D.k.length;D.k.push([c,cl,z,vi==null?-1:vi]);D.ki.set(key,i);let a=D.code.get(c);if(!a){a=[];D.code.set(c,a)}a.push(i)}else if(vi!=null&&vi>=0&&D.k[i][3]<0)D.k[i][3]=vi;return i};
export function loadQ(D,P){// P = {st,vn,k,r}
 D.nm=P.nm&&typeof P.nm==="object"?P.nm:{};D.q=[];D.has=true;const sm=P.st.map(s=>dIx(D,D.st,D.sti,s)),vm=P.vn.map(v=>dIx(D,D.vn,D.vni,v));
 const km=P.k.map(x=>dKey(D,x[0],x[1],x[2],x[3]>=0?vm[x[3]]:-1));
 // مورد السطر: من اللقطة الجديدة (rv)، وفي لقطة قديمة = مورد الصنف
 for(const row of P.r){const a=[],ki=km[row[0]],kv=D.k[ki][3];for(let j=1;j<row.length;j+=4)a.push(sm[row[j]],row[j+1],row[j+2],P.rv?(row[j+3]>=0&&vm[row[j+3]]!==undefined?vm[row[j+3]]:-1):kv);D.q[ki]=a}
 // نصيب المورد الثاني لسطر مكتوب في التقرير بموردين: (صنف*1000+فرع) ← [مورد، رصيد، مبيعات، …]
 D.rc=new Map();const RC=P.rc||[];for(let i=0;i+2<RC.length;i+=3){const key=km[RC[i]]*1000+sm[RC[i+1]];D.rc.set(key,(D.rc.get(key)||0)+RC[i+2])}D.hasRc=D.rc.size>0;
 D.vx=new Map();const V=P.vs||[];for(let i=0;i+4<V.length;i+=5){const key=km[V[i]]*1000+sm[V[i+1]];let a=D.vx.get(key);if(!a){a=[];D.vx.set(key,a)}a.push(V[i+2]>=0&&vm[V[i+2]]!==undefined?vm[V[i+2]]:-1,V[i+3],V[i+4])}
}
// ⚡ (v401) «آخر العمليات بس»: P بنفس شكل packQ لأكواد كاملة اتحرّكت بعد آخر لقطة، codes = الأكواد نفسها.
// سطور هذه الأكواد القديمة كلها (كل الألوان والمقاسات والفروع والمستلم والمورد الثاني) تُشال، ثم تُحمَّل سطورها الجديدة. التطبيق مرتين = نفس النتيجة.
export function mergeQ(D,P,codes){
 for(const c of codes||[]){const a=D.code.get(c);if(!a)continue;for(const ki of a){delete D.q[ki];for(let t=0;t<D.st.length;t++){const key=ki*1000+t;D.rc.delete(key);D.vx.delete(key)}}}
 if(P.nm&&typeof P.nm==="object")for(const c in P.nm)D.nm[c]=P.nm[c];
 const sm=P.st.map(s=>dIx(D,D.st,D.sti,s)),vm=P.vn.map(v=>dIx(D,D.vn,D.vni,v)),km=P.k.map(x=>dKey(D,x[0],x[1],x[2],x[3]>=0?vm[x[3]]:-1));
 for(const row of P.r){const a=[],ki=km[row[0]],kv=D.k[ki][3];for(let j=1;j<row.length;j+=4)a.push(sm[row[j]],row[j+1],row[j+2],P.rv?(row[j+3]>=0&&vm[row[j+3]]!==undefined?vm[row[j+3]]:-1):kv);D.q[ki]=a}
 const RC=P.rc||[];for(let i=0;i+2<RC.length;i+=3){const key=km[RC[i]]*1000+sm[RC[i+1]];D.rc.set(key,(D.rc.get(key)||0)+RC[i+2])}D.hasRc=D.rc.size>0;
 const V=P.vs||[];for(let i=0;i+4<V.length;i+=5){const key=km[V[i]]*1000+sm[V[i+1]];let a=D.vx.get(key);if(!a){a=[];D.vx.set(key,a)}a.push(V[i+2]>=0&&vm[V[i+2]]!==undefined?vm[V[i+2]]:-1,V[i+3],V[i+4])}
 D.has=true;
}
export function loadMonth(D,ym,P,keep){// يضيف صفوف الشهر (keep = الصفوف القديمة الباقية بعد حذف أيام الفترة)
 const sm=P.st.map(s=>dIx(D,D.st,D.sti,s)),km=P.k.map(x=>dKey(D,x[0],x[1],x[2],null)),r=keep?keep.slice():[];
 for(let i=0;i<P.r.length;i+=5)r.push(km[P.r[i]],sm[P.r[i+1]],P.r[i+2],P.r[i+3],P.r[i+4]);D.d[ym]=r;
}
// مستند شهر من الذاكرة (لحفظه بعد الدمج)
export function monthDoc(D,ym){return packMonth(D.k,D.st,D.d[ym]||[])}

/* ============ 4) المحرك ============ */
const ORD=["XXS","XS","S","M","L","XL","XXL","2XL","3XL","4XL","5XL"];
const zk=z=>{const n=parseFloat(z);return isNaN(n)?(ORD.indexOf(String(z).toUpperCase())+1||99)+1000:n};
export const cmpK=(a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]<b[1]?-1:a[1]>b[1]?1:zk(a[2])-zk(b[2]);
const ymd=(ym,d)=>ym+"-"+p2(d);
// مبيعات فترة من ملفات التاريخ: خريطة (صنف*1000+فرع) ← كمية. الفترة {from,to} بالأيام شاملة الطرفين
export function soldMap(D,from,to){
 const key=from+"|"+to;if(SOLDC.k===key&&SOLDC.D===D)return SOLDC.m;const m=new Map();
 for(const ym in D.d){if(ym+"-31"<from||ym+"-01">to)continue;const r=D.d[ym];for(let i=0;i<r.length;i+=5){const d=ymd(ym,r[i+2]);if(d<from||d>to)continue;const kk=r[i]*1000+r[i+1];m.set(kk,(m.get(kk)||0)+r[i+3])}}
 SOLDC={k:key,D,m};return m;
}
// حد النواقص للصنف: حد خاص للكود، ثم حد خاص للمورد (مورد السطر vi لو أُعطي، وإلا مورد الصنف)، ثم الحد العام
const minOf=(C,D,ki,vi)=>{const x=D.k[ki],v=vi===undefined?x[3]:vi;for(const o of C.ov||[]){if(o.t==="c"&&o.k===x[0])return N(o.min)}for(const o of C.ov||[]){if(o.t==="v"&&v>=0&&o.k===D.vn[v])return N(o.min)}return N(C.min)};
// هل المورد fv أحد موردي هذا السطر؟ (مورد السطر، أو المورد الثاني لسطر مكتوب في التقرير بموردين)
const vHit=(D,ki,ti,vi,fv)=>{if(vi===fv)return true;const sp=D.vx?D.vx.get(ki*1000+ti):null;if(sp)for(let i=0;i<sp.length;i+=3)if(sp[i]===fv)return true;return false};
const exSet=(C,D)=>{const s=new Set();(C.ex||[]).forEach(n=>{const i=D.sti.get(n);if(i!==undefined)s.add(i)});return s};
const soldOf=(P,ki,ti,snap)=>P?(P.get(ki*1000+ti)||0):snap;
/* (v205) سياق التشغيل للنواقص والتحويلات: tr = ما في الطريق (Map صنف*1000+مخزن ← +وارد/−صادر، من طلبات أُنشئت بعد ملف الأرصدة)، nd = مخازن لا تستقبل تحويلاً (ليست فروعاً في المنصة) */
let ENV={tr:null,nd:null,days:0,rcv:null};
export function setEnv(e){ENV={tr:e&&e.tr?e.tr:null,nd:e&&e.nd?e.nd:null,days:e&&e.days>0?e.days:0,rcv:e&&e.rcv?e.rcv:null}}
/* 📥 (v248) المشتريات: صنف استلمه الفرع خلال آخر N يوماً ليس راكداً (لم يأخذ وقته ليُباع). N من «القواعد»، صفر = بلا استثناء */
export const freshOf=C=>{for(const o of (C&&C.ov)||[])if(o&&o.t==="fr")return Math.max(0,Math.min(365,N(o.min)));return 60};
// (صنف*1000+فرع) ← آخر يوم استلام (YYYY-MM-DD) من سطور المشتريات المحمّلة بين from و to
export function rcvMap(D,from,to){const m=new Map();for(const ym in D.d){if(ym+"-31"<from||ym+"-01">to)continue;const r=D.d[ym];for(let i=0;i<r.length;i+=5){if(!(r[i+4]>0))continue;const d=ymd(ym,r[i+2]);if(d<from||d>to)continue;const k=r[i]*1000+r[i+1],o=m.get(k);if(!o||d>o.d)m.set(k,{d,q:(o?o.q:0)+r[i+4]});else o.q+=r[i+4]}}return m}
/* (v260) المشتريات (ملف المشتريات = الخانة الخامسة في مستندات الشهور) لكود أو لكل الأكواد، في فترة، ولمخزن واحد اختياري:
   المجموع، لكل شهر، لكل مخزن، لكل لون ومقاس، لكل كود، وآخر يوم استلام */
export function purchStat(D,o){
 o=o||{};const from=o.from||"0000",to=o.to||"9999",fs=o.store?D.sti.get(o.store):undefined,fw=o.wh!==undefined?D.sti.get(o.wh):undefined;if(o.store&&fs===undefined)return null;
 const ids=o.code?new Set((D.code.get(String(o.code).trim())||[]).filter(ki=>(!o.cl||D.k[ki][1]===o.cl)&&(!o.z||D.k[ki][2]===o.z))):null;if(ids&&!ids.size)return null;
 let q=0,n=0,ret=0,last="";const byM={},byS=new Map(),byV=new Map(),byC=new Map();
 for(const ym in D.d){if(ym+"-31"<from||ym+"-01">to)continue;const r=D.d[ym];for(let i=0;i<r.length;i+=5){const v=r[i+4];if(!v)continue;const ki=r[i],ti=r[i+1];if(ids&&!ids.has(ki))continue;if(fs!==undefined&&ti!==fs)continue;if(o.wh!==undefined&&ti!==fw)continue;if(o.okDay&&!o.okDay(ym,r[i+2]))continue;const d=ymd(ym,r[i+2]);if(d<from||d>to)continue;
  q+=v;n++;if(v<0)ret-=v;else if(d>last)last=d;byM[ym]=(byM[ym]||0)+v;byS.set(ti,(byS.get(ti)||0)+v);byV.set(ki,(byV.get(ki)||0)+v);const c=D.k[ki][0];byC.set(c,(byC.get(c)||0)+v)}}
 const srt=m=>[...m].map(x=>({k:x[0],q:x[1]})).sort((a,b)=>b.q-a.q);
 return {q,n,ret,last,byM,stores:srt(byS),vars:srt(byV),codes:srt(byC)};
}
/* (v276) سجل المشتريات: متى اشترينا وكم مرة (المرة = يوم استلام)، أول وآخر شراء، كل يوم استلام بأصنافه، ولكل لون ومقاس ولكل كود.
   من نفس سطور ملف المشتريات (الخانة الخامسة في مستندات الشهور). vendor = مورد الصنف */
export function purchLog(D,o){
 o=o||{};const from=o.from||"0000",to=o.to||"9999",fs=o.store?D.sti.get(o.store):undefined,fw=o.wh!==undefined?D.sti.get(o.wh):undefined,fv=o.vendor?D.vn.indexOf(o.vendor):-2;if((o.store&&fs===undefined)||(o.vendor&&fv<0))return null;
 const ids=o.code?new Set((D.code.get(String(o.code).trim())||[]).filter(ki=>(!o.cl||D.k[ki][1]===o.cl)&&(!o.z||D.k[ki][2]===o.z))):null;if(ids&&!ids.size)return null;
 const fvs=o.vendors&&o.vendors.length?new Set(o.vendors.map(v=>D.vn.indexOf(v))):null;
 let q=0,n=0,ret=0,first="",last="";const byM={},byD=new Map(),V=new Map(),C=new Map();
 for(const ym in D.d){if(ym+"-31"<from||ym+"-01">to)continue;const r=D.d[ym];for(let i=0;i<r.length;i+=5){const v=r[i+4];if(!v)continue;const ki=r[i],ti=r[i+1];if(ids&&!ids.has(ki))continue;if(fs!==undefined&&ti!==fs)continue;if(o.wh!==undefined&&ti!==fw)continue;if(o.okDay&&!o.okDay(ym,r[i+2]))continue;if(fv!==-2&&D.k[ki][3]!==fv)continue;if(fvs&&!fvs.has(D.k[ki][3]))continue;const d=ymd(ym,r[i+2]);if(d<from||d>to)continue;
  const pos=v>0;q+=v;n++;if(!pos)ret-=v;else{if(!first||d<first)first=d;if(d>last)last=d}byM[ym]=(byM[ym]||0)+v;// السالب = مرتجع للمورد: يدخل الصافي ولا يُحسب «مرة شراء»
  let e=byD.get(d);if(!e){e={d,q:0,p:0,n:0,it:[]};byD.set(d,e)}e.q+=v;e.n++;if(pos)e.p+=v;if(ids)e.it.push([ki,ti,v]);
  let x=V.get(ki);if(!x){x={k:ki,q:0,last:"",ds:new Set()};V.set(ki,x)}x.q+=v;if(pos){x.ds.add(d);if(d>x.last)x.last=d}
  const c=D.k[ki][0];let y=C.get(c);if(!y){y={k:c,vi:D.k[ki][3],q:0,first:"",last:"",ds:new Set()};C.set(c,y)}y.q+=v;if(pos){y.ds.add(d);if(d>y.last)y.last=d;if(!y.first||d<y.first)y.first=d}}}
 const fin=m=>[...m.values()].map(x=>{x.times=x.ds.size;delete x.ds;return x}).sort((a,b)=>b.q-a.q);
 let times=0;byD.forEach(e=>{if(e.p>0)times++});
 return {q,n,ret,first,last,times,byM,dates:[...byD.values()].sort((a,b)=>a.d<b.d?1:-1),vars:fin(V),codes:fin(C)};
}
/* (v209) الكمية المطلوبة للفرع = ما يكفيه cov يوماً من بيعه (ولا تقل عن حد النواقص). cov من القواعد (عنصر {t:"cov",min} داخل ov، الافتراضي 14، صفر = إكمال الحد فقط).
   تعمل فقط حين يُعرف عدد أيام المبيعات (days): من النداء، أو طول الفترة، أو setEnv({days}) لمبيعات «من أول السنة». بلا أيام = إكمال الحد كما كان. */
export const covOf=C=>{for(const o of (C&&C.ov)||[])if(o&&o.t==="cov")return Math.max(0,Math.min(365,N(o.min)));return 14};
/* ترتيب أولوية الأكواد: الأكواد التي تبدأ بهذه الأرقام أولاً بهذا الترتيب، ثم الباقي. محفوظ في cfg.ov كعنصر {t:"pri",s}؛ بلا عنصر = ترتيب محمد */
export const PRI_DEF="111,13,21,22,25,41006,41007,41008";
export const priParse=s=>String(s==null?"":s).split(/[\s,،+;]+/).map(x=>x.replace(/[^0-9A-Za-z\-]/g,"").slice(0,20)).filter(Boolean).slice(0,30);
export const priList=C=>{for(const o of (C&&C.ov)||[])if(o&&o.t==="pri")return priParse(o.s);return priParse(PRI_DEF)};
export const priRank=(L,code)=>{code=String(code||"").trim();let best=L.length,bl=-1;for(let i=0;i<L.length;i++){const p=L[i];if(p.length>bl&&code.indexOf(p)===0){best=i;bl=p.length}}return best};
const spanD=p=>p&&p.from&&p.to?Math.round((new Date(p.to+"T12:00:00")-new Date(p.from+"T12:00:00"))/864e5)+1:0;
const daysOf=o=>o&&o.days>0?o.days:o&&o.period?spanD(o.period):ENV.days||0;
const tgtOf=(mn,sold,days,cov)=>days>0&&cov>0&&sold>0?Math.max(mn,Math.ceil(sold/days*cov)):mn;
// توزيع رصيد المستودع w على سطور مرتّبة (الأعلى مبيعاً أولاً): أولاً يكمل كل فرع حتى الحد (base)، ثم الباقي بنسبة ما ينقص كل فرع ليبلغ أيام التغطية
function allocW(L,w){
 let left=Math.max(0,w);for(const l of L){const g=Math.min(l.base,left);l.give=g;left-=g}
 let ext=0;for(const l of L)ext+=l.need-l.base;if(left<=0||ext<=0)return;
 if(left>=ext){for(const l of L)l.give=l.need;return}
 const pool=left;for(const l of L){const g=Math.floor(pool*(l.need-l.base)/ext);l.give+=g;left-=g}
 for(const l of L){if(left<=0)break;if(l.give<l.need){l.give++;left--}}
}
const way=(ki,ti)=>ENV.tr?ENV.tr.get(ki*1000+ti)||0:0;
// طلبات المنصة التي أُنشئت بعد لحظة ملف الأرصدة (since) لم تدخل في أرصدته: تُضاف لرصيد الفرع المستلم وتُطرح من المصدر (المستودع، أو الفرع المُرسِل في التحويل).
// reqs = [{br:"003", fr:"028"|"", ts, st, rows:[{k,c,z,q,na}]}]. الصنف غير الموجود في الملف والسطر «غير متوفر» يُتجاهلان (فلا يُخفى نقص حقيقي).
export function transitMap(D,reqs,since,whName){
 const m=new Map(),bc=new Map();D.st.forEach((nm,ti)=>{const x=/^(\d{3})-/.exec(nm||"");if(x&&!bc.has(x[1]))bc.set(x[1],ti)});
 const wh=D.sti.get(whName);let n=0,pcs=0;const add=(ki,ti,q)=>{if(ti===undefined)return;const k=ki*1000+ti;m.set(k,(m.get(k)||0)+q)};
 for(const r of reqs||[]){if(!r||!(N(r.ts)>N(since))||r.st==="x")continue;const dst=bc.get(String(r.br||""));if(dst===undefined)continue;const src=r.fr?bc.get(String(r.fr)):wh;let hit=0;
  for(const w of r.rows||[]){if(!w||w.na)continue;const q=Math.round(N(w.q));if(!(q>0))continue;const ki=D.ki.get(String(w.k||"").trim()+SEP+String(w.c||"").trim()+SEP+String(w.z||"").trim());if(ki===undefined)continue;add(ki,dst,q);add(ki,src,-q);pcs+=q;hit=1}
  n+=hit}
 return {m,n,pcs};
}
// نواقص الفروع: رصيد الفرع أقل من الحد والمستودع عنده. المقترح = ما يكمل الحد، ويُوزَّع رصيد المستودع على الأعلى مبيعاً أولاً
/* (v394) رصيد فرع واحد: كل (كود، لون، مقاس) له سجل في الفرع أو باعه، ومع بحث بالكود كل مقاسات الكود حتى ما لم يدخل الفرع قط.
   لا حد نواقص ولا شرط أن يكون في المستودع. zero=false يخفي ما رصيده (مع ما في الطريق) صفر. */
export function branchStock(D,C,o){
 o=o||{};const out=[],ti=o.store?D.sti.get(o.store):undefined;if(ti===undefined)return out;
 const wh=D.sti.get(C.wh),ex=exSet(C,D),P=o.period?soldMap(D,o.period.from,o.period.to):null,fv=o.vendor?D.vn.indexOf(o.vendor):-2,q=String(o.q||"").trim().toLowerCase();
 for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a)continue;const x=D.k[ki];if(q&&x[0].toLowerCase().indexOf(q)<0)continue;
  let on=0,ytd=0,vi=-1,has=false,w=wh===undefined?0:way(ki,wh),oth=0,va=-1;
  for(let j=0;j<a.length;j+=4){const t=a[j];if(va<0&&a[j+3]>=0)va=a[j+3];if(t===ti){on=a[j+1];ytd=a[j+2];vi=a[j+3];has=true}else if(t===wh)w+=a[j+1];else if(!ex.has(t)&&a[j+1]>0)oth+=a[j+1]}
  const wy=way(ki,ti),sold=soldOf(P,ki,ti,ytd);
  if(!q&&!has&&sold<=0&&wy<=0)continue;
  if(!o.zero&&on+wy<=0)continue;
  if(fv!==-2&&!(has?vHit(D,ki,ti,vi,fv):va===fv))continue;
  out.push({ki,ti,vi:has?vi:va,on,way:wy,sold,ytd,wh:Math.max(0,w),oth,has})}
 return out;
}
export function shortages(D,C,o){
 o=o||{};const HID=hidSet(C);const wh=D.sti.get(C.wh),ex=exSet(C,D),out=[],P=o.period?soldMap(D,o.period.from,o.period.to):null,fs=o.store?D.sti.get(o.store):undefined,fv=o.vendor?D.vn.indexOf(o.vendor):-2,q=String(o.q||"").trim().toLowerCase();
 const om=o.min!=null&&o.min!=="",dys=daysOf(o),cov=covOf(C);
 for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a)continue;const x=D.k[ki];if(HID.has(x[0]))continue;if(q&&x[0].toLowerCase().indexOf(q)<0)continue;
  let w=way(ki,wh);for(let j=0;j<a.length;j+=4)if(a[j]===wh)w+=a[j+1];if(w<=0)continue;
  const L=[];
  for(let j=0;j<a.length;j+=4){const ti=a[j];if(ti===wh||ex.has(ti))continue;const on=a[j+1],wy=way(ki,ti),ef=on+wy,vi=a[j+3],mn=om?N(o.min):minOf(C,D,ki,vi),ytd=a[j+2],sold=soldOf(P,ki,ti,ytd),tg=tgtOf(mn,sold,dys,cov);if(ef>=tg)continue;
   // (v205) فرع نفد عنده الصنف وكان يبيعه في السنة يبقى محتاجاً حتى لو مبيعاته في الفترة صفر (لا شيء عنده ليبيعه)
   if(o.sold&&sold<=0&&!(P&&ytd>0&&ef<=0))continue;L.push({ki,ti,vi,on,way:wy,sold,ytd,wh:w,mn,tg,need:tg-Math.max(0,ef),base:Math.max(0,Math.min(tg,mn)-Math.max(0,ef)),give:0})}
  if(!L.length)continue;L.sort((p,r)=>r.sold-p.sold||r.ytd-p.ytd);allocW(L,w);
  // فلترا الفرع والمورد بعد التوزيع (فلا يتغيّر «المقترح» بتغيّر الفلتر). المورد = مورد السطر في التقرير
  for(const l of L)if((fs===undefined||l.ti===fs)&&(fv===-2||vHit(D,l.ki,l.ti,l.vi,fv)))out.push(l)}
 return out;
}
// غير متاح بالمستودع ومتاح في فروع ← اقتراح تحويل: من فرع «لا يبيع» (مبيعاته ≤ slow) وعنده أكثر من keep، إلى فرع رصيده أقل من الحد ويبيع (الأعلى مبيعاً أولاً).
// لا يُسحب من فرع كل كميته أبداً: يبقى عنده keep على الأقل.
export function transfers(D,C,o){
 o=o||{};const HID=hidSet(C);const wh=D.sti.get(C.wh),ex=exSet(C,D),out=[],P=o.period?soldMap(D,o.period.from,o.period.to):null,fv=o.vendor?D.vn.indexOf(o.vendor):-2,q=String(o.q||"").trim().toLowerCase(),keep=Math.max(0,N(C.keep)),slow=N(C.slow),dys=daysOf(o),cov=covOf(C),IM=impSet(C);
 let skus=0,unmet=0;const BC=new Map(),PU=new Map(),part={skus:0,lines:0,pcs:0,unmetPcs:0};
 // BC: لكل كود خلا منه المستودع وهو في الفروع. part: (v205) أصناف المستودع عنده منها لكنه لا يكفي كل الفروع التي تبيعها: الباقي يُغطّى من فروع لا تبيع.
 for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a)continue;const x=D.k[ki];if(HID.has(x[0]))continue;if(fv!==-2&&x[3]!==fv)continue;if(q&&x[0].toLowerCase().indexOf(q)<0)continue;
  let w=way(ki,wh),any=false;for(let j=0;j<a.length;j+=4){if(a[j]===wh)w+=a[j+1];else if(a[j+1]>0&&!ex.has(a[j]))any=true}const empty=w<=0;if(!any&&empty)continue;let bc=null;
  if(empty){skus++;bc=BC.get(x[0]);if(!bc){bc={code:x[0],vi:x[3],skus:0,on:0,sold:0,st:new Set(),lines:0,pcs:0,unmet:0,unmetPcs:0};BC.set(x[0],bc)}bc.skus++}
  const mn=minOf(C,D,ki),give=[],take=[];
  for(let j=0;j<a.length;j+=4){const ti=a[j];if(ti===wh||ex.has(ti))continue;const on=a[j+1],wy=way(ki,ti),ef=on+wy,ytd=a[j+2],sold=soldOf(P,ki,ti,ytd);if(bc){bc.on+=on;bc.sold+=sold;if(sold>0)bc.st.add(ti)}
   // محتاج: رصيده (مع ما في الطريق) أقل من الحد ويبيع الصنف، أو نفد عنده وكان يبيعه في السنة. nd: مخزن ليس فرعاً في المنصة لا يُحوَّل إليه (لكنه يأخذ نصيبه من المستودع في الحساب).
   const tg=tgtOf(mn,sold,dys,cov);if(ef<tg&&(sold>0||(P&&ytd>0&&ef<=0)))take.push({ti,on,way:wy,ef,sold,ytd,tg,want:tg-Math.max(0,ef),need:tg-Math.max(0,ef),base:Math.max(0,Math.min(tg,mn)-Math.max(0,ef)),give:0,nd:!!(ENV.nd&&ENV.nd.has(ti))});
   else if(ef>keep&&sold<=slow)give.push({ti,on,sold,ytd,free:ef-keep});
   else if(IM.size&&IM.has(x[0])&&ef>Math.max(keep,tg*3))give.push({ti,on,sold,ytd,free:ef-Math.max(keep,tg*2),rich:1})}
  if(!take.length)continue;take.sort((p,r)=>r.sold-p.sold||r.ytd-p.ytd);
  if(!empty){let short=0;allocW(take,w);for(const t of take){t.want-=t.give;if(t.want>0&&!t.nd)short=1}if(!short)continue;part.skus++}
  for(const t of take){if(t.want<=0||t.nd)continue;
   // الأقل مبيعاً أولاً، ثم فرع نحوّل منه لهذا الفرع أصلاً (طلبات أقل)، ثم الأكثر فائضاً
   const G=give.filter(d=>d.free>0).sort((p,r)=>p.sold-r.sold||(PU.get(r.ti*1000+t.ti)||0)-(PU.get(p.ti*1000+t.ti)||0)||r.free-p.free);
   for(const d of G){if(t.want<=0)break;const n=Math.min(d.free,t.want);d.free-=n;t.want-=n;const pk=d.ti*1000+t.ti;PU.set(pk,(PU.get(pk)||0)+1);if(bc){bc.lines++;bc.pcs+=n}else{part.lines++;part.pcs+=n}
    // sure «مؤكد»: المُرسِل لم يبع الصنف طول السنة، والمستلم رصيده صفر (مع ما في الطريق) ويبيعه
    const rw={ki,src:d.ti,fon:d.on,fsold:d.sold,fytd:d.ytd,dst:t.ti,ton:t.on,tsold:t.sold,tytd:t.ytd,tway:t.way,ttg:t.tg,n,part:!empty,sure:d.ytd<=0&&t.ef<=0};if(d.rich)rw.rich=1;out.push(rw)}
   if(t.want>0){if(bc){unmet++;bc.unmet++;bc.unmetPcs+=t.want;if(t.ef<=0)bc.us=(bc.us||0)+Math.max(0,t.sold)}else part.unmetPcs+=t.want}}}
 const fr=o.from?D.sti.get(o.from):undefined,tt=o.to?D.sti.get(o.to):undefined;
 const codes=[...BC.values()].map(c=>({code:c.code,vi:c.vi,skus:c.skus,on:c.on,sold:c.sold,sell:c.st.size,lines:c.lines,pcs:c.pcs,unmet:c.unmet,unmetPcs:c.unmetPcs,us:c.us||0})).sort((p,r)=>r.sold-p.sold||r.on-p.on||(p.code<r.code?-1:1));
 return {rows:out.filter(l=>(fr===undefined||l.src===fr)&&(tt===undefined||l.dst===tt)),skus,unmet,codes,part};
}
/* 🗓 (v208) خطة اليوم بترتيب الأولوية: (1) need = فروع لها نواقص يغطيها المستودع، (2) tr = فروع تحتاج أصنافاً ليست في المستودع وتُحوَّل لها من فروع لا تبيعها.
   الترتيب: الفرع الذي يخسر مبيعات أكثر أولاً = مجموع معدل البيع اليومي للأصناف التي رصيده منها صفر (lost)، ثم عدد هذه الأصناف (zero)، ثم القطع. */
export function dayPlan(D,C,o){
 o=o||{};const days=o.days>0?o.days:1,okB=o.isBranch||(()=>true),skip=o.skip||(()=>false),NB=new Map(),TB=new Map();
 const g=(M,ti)=>{let b=M.get(ti);if(!b){b={ti,lines:[],n:0,pcs:0,zero:0,lost:0,srcs:new Set(),sure:0,seen:new Set()};M.set(ti,b)}return b};
 for(const l of shortages(D,C,{sold:1,period:o.period,days:o.days})){if(!(l.give>0)||!okB(l.ti))continue;const b=g(NB,l.ti);b.lines.push(l);b.n++;b.pcs+=l.give;if(l.on+(l.way||0)<=0){b.zero++;b.lost+=Math.max(0,l.sold)/days}}
 const TR=transfers(D,C,{period:o.period,days:o.days});
 for(const l of TR.rows){if(!okB(l.src)||!okB(l.dst)||skip(l))continue;const b=g(TB,l.dst);b.lines.push(l);b.n++;b.pcs+=l.n;b.srcs.add(l.src);if(l.sure)b.sure+=l.n;
  if(!b.seen.has(l.ki)){b.seen.add(l.ki);if(l.ton+(l.tway||0)<=0){b.zero++;b.lost+=Math.max(0,l.tsold)/days}}}
 const ord=(p,r)=>r.lost-p.lost||r.zero-p.zero||r.pcs-p.pcs||(D.st[p.ti]<D.st[r.ti]?-1:1),fin=M=>[...M.values()].map(b=>({ti:b.ti,lines:b.lines,n:b.n,pcs:b.pcs,zero:b.zero,lost:b.lost,srcs:b.srcs.size,sure:b.sure})).sort(ord);
 const need=fin(NB),tr=fin(TB);
 need.forEach(b=>b.lines.sort((p,r)=>((p.on+(p.way||0)<=0)?0:1)-((r.on+(r.way||0)<=0)?0:1)||r.sold-p.sold||cmpK(D.k[p.ki],D.k[r.ki])));
 tr.forEach(b=>b.lines.sort((p,r)=>p.src!==r.src?(D.st[p.src]<D.st[r.src]?-1:1):cmpK(D.k[p.ki],D.k[r.ki])));
 return {need,tr,days,codes:TR.codes};
}
// 📦 (v179) ما يُنشر للفروع: (1) المتوفر في المستودع لكل صنف بمستوى فقط بلا أرقام: 2 متوفر، 1 كمية قليلة (≤ LOWQ)، 0 غير متوفر
// (2) الطلب المقترح لكل فرع = نواقصه (رصيده أقل من الحد والمستودع عنده) بالكمية الموزّعة، الأعلى مبيعاً أولاً، 200 بالكثير.
// parts = أجزاء المتوفر {كود:{"لون|مقاس":مستوى}} كل جزء ≤ 700 ألف حرف، br = {كود الفرع: [[كود،لون،مقاس،رصيده،مبيعاته،المقترح]...]}
export const LOWQ=5;
export function pubData(D,C){
 const wh=D.sti.get(C.wh),ex=exSet(C,D),av={};let n=0;
 for(let ki=0;ki<D.k.length;ki++){const a=D.q[ki];if(!a)continue;const x=D.k[ki];let w=0;for(let j=0;j<a.length;j+=4)if(a[j]===wh)w+=a[j+1];
  (av[x[0]]=av[x[0]]||{})[x[1]+"|"+x[2]]=w>LOWQ?2:w>0?1:0;n++}
 const parts=[];let cur={},sz=2,cn=0;
 for(const c of Object.keys(av).sort()){const add=JSON.stringify(c).length+JSON.stringify(av[c]).length+2;if(cn&&sz+add>700000){parts.push(cur);cur={};sz=2;cn=0}cur[c]=av[c];sz+=add;cn++}
 if(cn)parts.push(cur);
 const by={};for(const l of shortages(D,C,{})){if(l.give<=0)continue;const m=/^(\d{3})-/.exec(D.st[l.ti]||"");if(m)(by[m[1]]=by[m[1]]||[]).push(l)}
 const br={};D.st.forEach((nm,ti)=>{const m=/^(\d{3})-/.exec(nm||"");if(m&&ti!==wh&&!ex.has(ti))br[m[1]]=[]});
 Object.keys(by).forEach(code=>{br[code]=by[code].sort((p,r)=>r.sold-p.sold||r.give-p.give).slice(0,200).map(l=>{const x=D.k[l.ki];return [x[0],x[1],x[2],l.on,l.sold,l.give]})});
 return {parts,br,n};
}
// راكد: رصيد الفرع ≥ الحد ولم يبع في الفترة
export function stale(D,C,o){
 o=o||{};const HID=hidSet(C);const wh=D.sti.get(C.wh),ex=exSet(C,D),out=[],P=o.period?soldMap(D,o.period.from,o.period.to):null,fs=o.store?D.sti.get(o.store):undefined,fv=o.vendor?D.vn.indexOf(o.vendor):-2,mn=Math.max(1,N(o.min==null||o.min===""?C.stale:o.min)),q=String(o.q||"").trim().toLowerCase();
 const RV=o.rcv===undefined?ENV.rcv:o.rcv;let fr=0,frq=0;
 for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a||HID.has(D.k[ki][0]))continue;if(q&&D.k[ki][0].toLowerCase().indexOf(q)<0)continue;
  for(let j=0;j<a.length;j+=4){const ti=a[j];if(ti===wh||ex.has(ti)||(fs!==undefined&&ti!==fs)||(fv!==-2&&!vHit(D,ki,ti,a[j+3],fv)))continue;if(a[j+1]<mn)continue;const sold=soldOf(P,ki,ti,a[j+2]);if(sold>0)continue;
   if(RV&&(RV.has(ki*1000+ti)||(wh!==undefined&&RV.has(ki*1000+wh)))){fr++;frq+=a[j+1];continue}// (v251) استلمه الفرع حديثاً، أو (v252) استلمه المستودع حديثاً من المورد: بضاعة جديدة تُوزَّع على كل الفروع
   out.push({ki,ti,vi:a[j+3],on:a[j+1],sold})}}
 out.sort((p,r)=>r.on-p.on);out.fresh=fr;out.freshQ=frq;return out;
}
// تحليل صنف: كل ألوان ومقاسات الكود × كل المخازن (رصيد ومبيعات)
export function matrix(D,C,code,period){
 const ids=(D.code.get(String(code).trim())||[]).slice().sort((p,r)=>cmpK(D.k[p],D.k[r]));if(!ids.length)return null;
 const P=period?soldMap(D,period.from,period.to):null,use=new Set(),rows=[];
 for(const ki of ids){const a=D.q[ki]||[],m={};for(let j=0;j<a.length;j+=4){m[a[j]]=[a[j+1],soldOf(P,ki,a[j],a[j+2])];use.add(a[j])}
  if(P)for(let ti=0;ti<D.st.length;ti++){const s=P.get(ki*1000+ti);if(s&&!m[ti]){m[ti]=[0,s];use.add(ti)}}rows.push({ki,m})}
 const wh=D.sti.get(C.wh),st=[...use].sort((p,r)=>p===wh?-1:r===wh?1:D.st[p]<D.st[r]?-1:1);
 return {rows,st,wh};
}
// مبيعات كود (ولون ومقاس وفرع اختيارياً) من يوم إلى يوم، من ملفات التاريخ
export function salesQuery(D,o){
 const ids=new Set((D.code.get(String(o.code||"").trim())||[]).filter(ki=>(!o.cl||D.k[ki][1]===o.cl)&&(!o.z||D.k[ki][2]===o.z))),fs=o.store?D.sti.get(o.store):undefined,byDay={},bySt={},byK={};let total=0,ret=0;
 if(!ids.size)return null;
 for(const ym in D.d){if(ym+"-31"<o.from||ym+"-01">o.to)continue;const r=D.d[ym];for(let i=0;i<r.length;i+=5){if(!ids.has(r[i]))continue;if(fs!==undefined&&r[i+1]!==fs)continue;const d=ymd(ym,r[i+2]);if(d<o.from||d>o.to)continue;const n=r[i+3];if(!n)continue;
   total+=n;if(n<0)ret-=n;byDay[d]=(byDay[d]||0)+n;bySt[r[i+1]]=(bySt[r[i+1]]||0)+n;byK[r[i]]=(byK[r[i]]||0)+n}}
 return {total,ret,byDay,bySt,byK};
}
// (v276) مبيعات كل الأكواد في فترة (وفرع ومورد اختيارياً) من ملفات التاريخ: المجموع، يوماً بيوم، لكل فرع، ولكل كود
export function salesOverview(D,o){
 o=o||{};const fs=o.store?D.sti.get(o.store):undefined,fv=o.vendor?D.vn.indexOf(o.vendor):-2;if((o.store&&fs===undefined)||(o.vendor&&fv<0))return null;
 let total=0,ret=0;const byDay={},bySt={},C=new Map();
 for(const ym in D.d){if(ym+"-31"<o.from||ym+"-01">o.to)continue;const r=D.d[ym];for(let i=0;i<r.length;i+=5){const n=r[i+3];if(!n)continue;const ki=r[i],ti=r[i+1];if(fs!==undefined&&ti!==fs)continue;if(fv!==-2&&D.k[ki][3]!==fv)continue;const d=ymd(ym,r[i+2]);if(d<o.from||d>o.to)continue;
  total+=n;if(n<0)ret-=n;byDay[d]=(byDay[d]||0)+n;bySt[ti]=(bySt[ti]||0)+n;const c=D.k[ki][0];C.set(c,(C.get(c)||0)+n)}}
 return {total,ret,byDay,bySt,codes:[...C].map(x=>({k:x[0],q:x[1]})).sort((a,b)=>b.q-a.q)};
}
/* (v277) 💰 قيمة مبيعات الفروع بالريال: تقرير Power BI بأعمدة (السنة، الشهر، اليوم، الفرع، Net Sales WoTax) بلا أكواد.
   مجموعة مستقلة stkv (لمن له صلاحية sv فقط): stkv/meta + stkv/y2026 (مضغوط). كل ملف يستبدل أيام فترته فقط */
const VAMT=["net sales wotax","net sales w/o tax","net sales","net_sales","sales amount","sales_amount","net amount","amount","قيمة المبيعات","المبيعات بالريال","صافي المبيعات","القيمة"];
// (v349، محمد: «هرفعه بعد كده بالضريبة») عمود شامل الضريبة يُقدَّم لو وُجد مع غيره. الأساس: 1 شامل · 0 بلا ضريبة · 9 غير واضح من الاسم
const VTAX1=/\b(net|total|gross)?\s*sales\b.*\b(w|w\/|with|incl(uding|\.)?|inc\.?)\s*(tax|vat)|شامل.*ضريب/,VTAX0=/wo\s*tax|w\/o\s*tax|without\s*(tax|vat)|excl|بلا ضريب|بدون ضريب|غير شامل/;
export const valTaxOf=h=>{const x=String(h||"").trim().toLowerCase();return VTAX0.test(x)?0:VTAX1.test(x)?1:9};
export function ingestV(){
 let H=null,n=0,sum=0;const st=[],sti=new Map(),rows=[],days=new Set(),tot={},R={from:"",to:"",bad:0,nan:0,trunc:false};
 const head=row=>{const low=row.map(c=>String(c).trim().toLowerCase()),fi=a=>low.findIndex(c=>a.indexOf(c)>=0),h={st:fi(HMAP.store),am:fi(VAMT),dt:fi(HMAP.dt)},tx=low.findIndex(c=>VTAX1.test(c)&&!VTAX0.test(c));if(tx>=0)h.am=tx;
  for(const p of [["yr","year"],["mo","month"],["dy","day"]]){let i=fi(HMAP[p[0]]);if(i<0)i=low.findIndex(c=>c.indexOf(" - ")>0&&c.split(" - ").pop().trim()===p[1]);h[p[0]]=i}
  return fi(HMAP.code)>=0||h.st<0||h.am<0||!((h.mo>=0&&h.dy>=0)||h.dt>=0)?null:h};
 function row(r){
  if(!r.length)return;if(!H){H=head(r);if(H)R.tx=valTaxOf(r[H.am]);return}
  for(const c of r){const s=String(c==null?"":c);if(s.length<20)continue;if(/exceeded the allowed volume/i.test(s))R.trunc=true;
   let m=/on or after (\d{1,2})\/(\d{1,2})\/(\d{4}) and is before (\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s);
   if(m){const us=+m[2]>12||+m[5]>12,dm=(a,b,y)=>y+"-"+p2(us?+a:+b)+"-"+p2(us?+b:+a);R.from=dm(m[1],m[2],m[3]);R.to=dm(m[4],m[5],m[6])}
   else{m=/on or after (\d{1,2})-([A-Za-z]{3})-(\d{2,4}) and is before (\d{1,2})-([A-Za-z]{3})-(\d{2,4})/.exec(s);if(m){const y=x=>x.length===2?2000+(+x):+x;R.from=y(m[3])+"-"+p2(MON[m[2].toLowerCase()]||1)+"-"+p2(+m[1]);R.to=y(m[6])+"-"+p2(MON[m[5].toLowerCase()]||1)+"-"+p2(+m[4])}}}
  const store=String(r[H.st]==null?"":r[H.st]).trim();
  if(!store){if(r.some(c=>/^total$/i.test(String(c==null?"":c).trim()))){const a=num(r[H.am]);if(a===a)tot.am=a}return}
  let y=0,mo=0,dy=0;if(H.dt>=0&&H.mo<0){const d=dateOf(r[H.dt]);if(!d){R.bad++;return}y=d[0];mo=d[1];dy=d[2]}else{y=H.yr>=0?N(r[H.yr]):new Date().getFullYear();mo=moNum(r[H.mo]);dy=N(r[H.dy])}
  if(!(y>=2000&&y<=2100&&mo>=1&&mo<=12&&dy>=1&&dy<=new Date(y,mo,0).getDate())){R.bad++;return}
  const a=num(r[H.am]);if(a!==a){R.nan++;return}
  let ti=sti.get(store);if(ti===undefined){ti=st.length;st.push(store);sti.set(store,ti)}
  const d=y+"-"+p2(mo)+"-"+p2(dy);rows.push({d,s:store,a});sum+=a;n++;days.add(d)}
 return {row,done:()=>Object.assign(R,{ok:!!H,type:"v",n,st,rows,days:[...days].sort(),sum,tot})};
}
const r2=x=>Math.round(x*100)/100;
// صفوف سنة واحدة ← نص مضغوط الشكل: {y, st:[فروع], r:[شهر*100+يوم، فرع، مبلغ…]} (المكرر لنفس اليوم والفرع يُجمع)
export function valPack(year,rows){
 const st=[],sti=new Map(),m=new Map();for(const x of rows){if(x.d.slice(0,4)!==String(year))continue;let ti=sti.get(x.s);if(ti===undefined){ti=st.length;st.push(x.s);sti.set(x.s,ti)}const k=(+x.d.slice(5,7)*100+(+x.d.slice(8,10)))*1000+ti;m.set(k,(m.get(k)||0)+x.a)}
 const r=[];[...m.keys()].sort((a,b)=>a-b).forEach(k=>{r.push(Math.floor(k/1000),k%1000,r2(m.get(k)))});return JSON.stringify({y:+year,st,r})};
export function valUnpack(o){const out=[];if(!o||!Array.isArray(o.r)||!Array.isArray(o.st))return out;for(let i=0;i+2<o.r.length;i+=3){const md=o.r[i];out.push({d:o.y+"-"+p2(Math.floor(md/100))+"-"+p2(md%100),s:String(o.st[o.r[i+1]]||""),a:N(o.r[i+2])})}return out}
// (v349) أساس الضريبة لكل شهر بعد الرفع: {"11":0,"12":1}. شهر فيه أيام قديمة باقية على أساس مختلف = 2 (مختلط)، وما رُفع قبل v349 = بلا ضريبة
export function valTxMap(prev,y,oldRows,newRows,from,to,tx){
 const o=Object.assign({},prev),mm=new Set();for(const x of newRows||[])if(x.d.slice(0,4)===String(y))mm.add(x.d.slice(5,7));
 mm.forEach(m=>{const k=y+"-"+m,rest=(oldRows||[]).some(x=>x.d.slice(0,7)===k&&(x.d<from||x.d>to)),was=o[m]==null?0:o[m];o[m]=!rest||was===tx?tx:2});return o}
// يستبدل أيام الفترة [from,to] (شاملة) بصفوف الملف الجديد ويبقي ما عداها
export const valMerge=(old,nw,from,to)=>(old||[]).filter(x=>x.d<from||x.d>to).concat((nw||[]).filter(x=>x.d>=from&&x.d<=to));
// مدى تواريخ مغطّاة (نصوص YYYY-MM-DD): يضيف [a,b] ويدمج المتلاصق
export const cvDates=(list,a,b,nextDay)=>{const L=(list||[]).filter(r=>Array.isArray(r)&&r.length===2).map(r=>[String(r[0]),String(r[1])]);if(a&&b&&a<=b)L.push([a,b]);L.sort((p,r)=>p[0]<r[0]?-1:1);const o=[];for(const r of L){const l=o[o.length-1];if(l&&r[0]<=nextDay(l[1])){if(r[1]>l[1])l[1]=r[1]}else o.push([r[0],r[1]])}return o.slice(0,24)};
// ملخّص الفترة: المجموع، يوماً بيوم، لكل شهر، لكل فرع (ومتوسط يومه)، وجدول الفرع × الشهر
export function valStats(rows,o){
 o=o||{};const from=o.from||"0000",to=o.to||"9999",byDay={},byM={},S=new Map();let total=0,n=0;
 for(const x of rows||[]){if(x.d<from||x.d>to)continue;if(o.store&&x.s!==o.store)continue;total+=x.a;n++;byDay[x.d]=(byDay[x.d]||0)+x.a;const ym=x.d.slice(0,7);byM[ym]=(byM[ym]||0)+x.a;
  let e=S.get(x.s);if(!e){e={s:x.s,a:0,ds:new Set(),m:{}};S.set(x.s,e)}e.a+=x.a;e.ds.add(x.d);e.m[ym]=(e.m[ym]||0)+x.a}
 const days=Object.keys(byDay).sort();let best="";for(const d of days)if(!best||byDay[d]>byDay[best])best=d;
 const stores=[...S.values()].map(e=>({s:e.s,a:e.a,days:e.ds.size,m:e.m})).sort((a,b)=>b.a-a.a);
 return {total,n,days,byDay,byM,months:Object.keys(byM).sort(),stores,best,avg:days.length?total/days.length:0};
}
/* ---- (v174) بطاقات «اسأل»: كل رقم هنا جمع مباشر من صفوف الملفين، بلا تقدير ---- */
// يمرّ على صفوف ملفات التاريخ داخل الفترة: fn(صنف، فرع، اليوم، الكمية)
const scan=(D,from,to,fn)=>{for(const ym in D.d){if(ym+"-31"<from||ym+"-01">to)continue;const r=D.d[ym];for(let i=0;i<r.length;i+=5){if(!r[i+3])continue;const d=ymd(ym,r[i+2]);if(d<from||d>to)continue;fn(r[i],r[i+1],d,r[i+3])}}};// (v248) سطور المشتريات (مبيعها صفر) لا تُحسب أيام بيع
// بطاقة فرع: عنده كم، باع كم، نواقصه وراكده وما نفد وهو يبيع، أعلى الأصناف مبيعاً، وترتيبه بين الفروع.
// المبيعات: من ملف الكميات (من أول السنة) أو من ملفات التاريخ لو حُدّدت فترة {from,to}
export function storeCard(D,C,store,period){
 const ti=D.sti.get(store);if(ti===undefined)return null;
 const P=period?soldMap(D,period.from,period.to):null,wh=D.sti.get(C.wh),ex=exSet(C,D),tot=[];for(let i=0;i<D.st.length;i++)tot.push(0);
 let on=0,neg=0,negN=0,skus=0,inSt=0,sold=0,rc=0;const byC=new Map(),byV=new Map(),out=[];
 for(let ki=0;ki<D.k.length;ki++){const a=D.q[ki],x=D.k[ki];let o=0,s=0,has=false,w=0,rv=x[3];
  if(a)for(let j=0;j<a.length;j+=4){if(a[j]===ti){o+=a[j+1];s+=a[j+2];has=true;rv=a[j+3]}if(a[j]===wh)w+=a[j+1];if(!P)tot[a[j]]+=a[j+2]}
  if(P)s=P.get(ki*1000+ti)||0;if(!has&&!s)continue;
  const g=rcOf(D,ki,ti);rc+=g;
  skus++;if(o>0)inSt++;else if(o<0){neg+=o;negN++}on+=o;sold+=s;
  let c=byC.get(x[0]);if(!c){c={code:x[0],on:0,sold:0,rc:0};byC.set(x[0],c)}c.on+=o;c.sold+=s;c.rc+=g;
  const vOf=i=>{const vn=i>=0?D.vn[i]:"";let v=byV.get(vn);if(!v){v={v:vn,on:0,sold:0};byV.set(vn,v)}return v},v=vOf(rv);v.on+=o;v.sold+=s;
  const sp=has?D.vx.get(ki*1000+ti):null;if(sp)for(let i=0;i<sp.length;i+=3){const v2=vOf(sp[i]);v2.on+=sp[i+1];v.on-=sp[i+1];if(!P){v2.sold+=sp[i+2];v.sold-=sp[i+2]}}// سطر بموردين في التقرير: لكل مورد نصيبه
  if(o<=0&&s>0)out.push({ki,on:o,sold:s,wh:w})}
 if(P)P.forEach((v,k)=>{tot[k%1000]+=v});
 // الترتيب بين الفروع (بلا المستودع والمخازن الخارجة عن التحليل)
 let rank=0,of=0,all=0;for(let i=0;i<tot.length;i++){if(i===wh||ex.has(i))continue;of++;all+=tot[i];if(i!==ti&&tot[i]>tot[ti])rank++}
 const inRank=ti!==wh&&!ex.has(ti);
 let ret=null,gross=null,days=null;if(period){ret=0;gross=0;const ds=new Set();scan(D,period.from,period.to,(ki,t,d,n)=>{if(t!==ti)return;if(n<0)ret-=n;else if(n>0){gross+=n;ds.add(d)}});days=ds.size}
 let short=null,idle=null;
 if(ti!==wh&&!ex.has(ti)){const L=shortages(D,C,{store,period}),S=L.filter(l=>l.sold>0);short={n:S.length,all:L.length,need:S.reduce((s,l)=>s+l.need,0),give:S.reduce((s,l)=>s+l.give,0)};
  const T=stale(D,C,{store,period});idle={n:T.length,pcs:T.reduce((s,l)=>s+l.on,0)}}
 return {ti,isWh:ti===wh,on,neg,negN,skus,inSt,sold,rc:D.hasRc?rc:null,ret,gross,days,rank:inRank&&sold>0?rank+1:0,of:inRank?of:0,share:inRank&&all>0?sold/all:null,short,idle,
  out:out.sort((p,r)=>r.sold-p.sold),top:[...byC.values()].filter(c=>c.sold>0).sort((p,r)=>r.sold-p.sold||(p.code<r.code?-1:1)),vendors:[...byV.values()].sort((p,r)=>r.sold-p.sold||r.on-p.on)};
}
// بطاقة صنف (كود، ولون ومقاس وفرع اختيارياً): الأرصدة من ملف الكميات، والمبيعات منه أو من ملفات التاريخ لو حُدّدت فترة.
// drange = مدى ملفات التاريخ المحمَّلة لحساب أيام البيع وأول وآخر بيع والمرتجع عندما لا فترة محددة
export function codeCard(D,C,code,o){
 o=o||{};const all=D.code.get(String(code||"").trim());if(!all||!all.length)return null;
 const ids=all.filter(ki=>(!o.cl||D.k[ki][1]===o.cl)&&(!o.z||D.k[ki][2]===o.z)).sort((p,r)=>cmpK(D.k[p],D.k[r]));if(!ids.length)return {none:true,ids};
 const P=o.period?soldMap(D,o.period.from,o.period.to):null,wh=D.sti.get(C.wh),fs=o.store?D.sti.get(o.store):undefined,S=new Map(),vars=[];
 const exS=exSet(C,D);// المستلم «في الفروع» = بلا مخزن المستودع والمخازن المستثناة (كالترتيب)
 const sOf=ti=>{let s=S.get(ti);if(!s){s={ti,on:0,sold:0,rc:0,last:""};S.set(ti,s)}return s};
 for(const ki of ids){const a=D.q[ki]||[],v={ki,on:0,sold:0,wh:0,br:0,rc:0};
  for(let j=0;j<a.length;j+=4){const ti=a[j],s=sOf(ti),g=rcOf(D,ki,ti);s.on+=a[j+1];s.rc+=g;if(!P)s.sold+=a[j+2];if(ti===wh)v.wh+=a[j+1];else v.br+=a[j+1];if(fs===undefined?(ti!==wh&&!exS.has(ti)):ti===fs)v.rc+=g;if(fs===undefined||ti===fs){v.on+=a[j+1];if(!P)v.sold+=a[j+2]}}
  if(P)for(let ti=0;ti<D.st.length;ti++){const x=P.get(ki*1000+ti);if(x){sOf(ti).sold+=x;if(fs===undefined||ti===fs)v.sold+=x}}
  vars.push(v)}
 let whOn=0,allOn=0,allSold=0;S.forEach(s=>{allOn+=s.on;allSold+=s.sold;if(s.ti===wh)whOn+=s.on});
 const R=o.period||o.drange||null;let ret=null,gross=null,days=null,first="",last="";
 if(R){const idset=new Set(ids),ds=new Set();ret=0;gross=0;scan(D,R.from,R.to,(ki,ti,d,n)=>{if(!idset.has(ki))return;if(n>0){const s=sOf(ti);if(d>s.last)s.last=d}if(fs!==undefined&&ti!==fs)return;
   if(n<0)ret-=n;else if(n>0){gross+=n;ds.add(d);if(!first||d<first)first=d;if(d>last)last=d}});days=ds.size}
 let rcBr=0;S.forEach(s=>{if(s.ti!==wh&&!exS.has(s.ti))rcBr+=s.rc});// المستلم في الفروع (بلا مخزن المستودع)
 const stores=[...S.values()].filter(s=>s.on!==0||s.sold!==0||s.rc!==0).sort((p,r)=>r.sold-p.sold||r.on-p.on||(D.st[p.ti]<D.st[r.ti]?-1:1));
 const me=fs!==undefined?(S.get(fs)||{ti:fs,on:0,sold:0,rc:0,last:""}):null,brs=stores.filter(s=>s.ti!==wh);
 const on=me?me.on:allOn,sold=me?me.sold:allSold;
 return {rc:D.hasRc?(me?me.rc:rcBr):null,ids,vendor:D.k[ids[0]][3],wh:whOn,br:allOn-whOn,allOn,allSold,on,sold,ret,gross,days,first,last,dated:!!R,dnet:R?gross-ret:null,stores,vars,me,
  nSold:brs.filter(s=>s.sold>0).length,rank:me&&me.ti!==wh&&me.sold>0?brs.filter(s=>s.sold>me.sold).length+1:0,of:brs.filter(s=>s.sold>0).length,share:me&&allSold>0?me.sold/allSold:null,/* الترتيب بين الفروع التي باعت، ولمن باع فقط */thru:sold+Math.max(0,on)>0&&sold>=0?sold/(sold+Math.max(0,on)):null};
}
// مطابقة الملفين: مبيعات الأيام في الفترة = مبيعات ملف الكميات لكل (صنف، فرع)
export function reconcile(D,from,to){
 const m=soldMap(D,from,to),seen=new Set(),diff=[];let pairs=0,same=0,snap=0,daily=0;
 for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a)continue;const t={};for(let j=0;j<a.length;j+=4)t[a[j]]=(t[a[j]]||0)+a[j+2];
  for(const x in t){const ti=+x,k=ki*1000+ti,d=m.get(k)||0;seen.add(k);snap+=t[x];daily+=d;if(!t[x]&&!d)continue;pairs++;if(near(t[x],d))same++;else diff.push({ki,ti,snap:t[x],daily:d})}}
 m.forEach((d,k)=>{if(seen.has(k))return;daily+=d;if(!d)return;pairs++;diff.push({ki:Math.floor(k/1000),ti:k%1000,snap:0,daily:d})});
 diff.sort((p,r)=>Math.abs(r.snap-r.daily)-Math.abs(p.snap-p.daily));return {pairs,same,n:diff.length,diff:diff.slice(0,300),snap,daily};
}
// جودة بيانات ملف الكميات: أرصدة سالبة، وصافي مبيعات سالب (مرتجع أكثر من البيع)
export function quality(D){
 const neg=[],ns=[];for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a)continue;for(let j=0;j<a.length;j+=4){if(a[j+1]<0)neg.push({ki,ti:a[j],on:a[j+1],sold:a[j+2]});if(a[j+2]<0)ns.push({ki,ti:a[j],on:a[j+1],sold:a[j+2]})}}
 return {neg:neg.sort((p,r)=>p.on-r.on),ns:ns.sort((p,r)=>p.sold-r.sold)};
}
/* ---- (v180) الترتيب، «مين عنده»، المورد، المقارنة: جمع مباشر من الصفوف كما في البطاقات ---- */
// يمرّ على كل (صنف، فرع، مورد): fn(صنف، فرع، مورد، رصيد، مبيعات). السطر المكتوب في التقرير بموردين يُقسم بنصيب كلٍّ منهما (كبطاقة الفرع).
// المبيعات من ملف الكميات، أو من ملفات التاريخ لو أُعطيت P (وتُنسب لمورد السطر، أو لمورد الصنف لو لم يكن له سطر في ملف الكميات)
function eachCell(D,P,ids,fn){
 const seen=P?new Set():null,idset=ids?new Set(ids):null;
 const one=ki=>{const a=D.q[ki];if(!a)return;for(let j=0;j<a.length;j+=4){const ti=a[j],key=ki*1000+ti,sp=D.vx?D.vx.get(key):null;let mo=a[j+1],ms=P?0:a[j+2];
   if(P&&!seen.has(key)){seen.add(key);ms=P.get(key)||0}
   if(sp)for(let i=0;i<sp.length;i+=3){mo-=sp[i+1];if(!P)ms-=sp[i+2];fn(ki,ti,sp[i],sp[i+1],P?0:sp[i+2])}
   fn(ki,ti,a[j+3],mo,ms)}};
 if(ids)ids.forEach(one);else for(let ki=0;ki<D.q.length;ki++)one(ki);
 if(P)P.forEach((v,key)=>{if(seen.has(key))return;const ki=Math.floor(key/1000);if(idset&&!idset.has(ki))return;fn(ki,key%1000,D.k[ki][3],0,v)});
}
const idsOf=(D,o)=>o.code?(D.code.get(String(o.code).trim())||[]).filter(ki=>(!o.cl||D.k[ki][1]===o.cl)&&(!o.z||D.k[ki][2]===o.z)):((o.zs&&o.zs.length)||(o.cls&&o.cls.length))?attrIds(D,o):null;
// (v210) أصناف كل الأكواد التي مقاسها/لونها من القائمة (سؤال «مقاس 40 في كل الأصناف»)
/* (v281) نصيب كود من مبيعات مورده ومن كل المبيعات، وترتيبه بين أكواد المورد وبين كل الأكواد (في فرع لو حُدّد، وفي فترة لو حُدّدت) */
export function codeShare(D,C,code,o){
 o=o||{};const ids=D.code.get(code);if(!ids||!ids.length)return null;
 const P=o.period?soldMap(D,o.period.from,o.period.to):null,fs=o.store?D.sti.get(o.store):undefined;if(o.store&&fs===undefined)return null;
 const vi=D.k[ids[0]][3],M=new Map();let all=0;
 eachCell(D,P,null,(ki,ti,v1,o1,s1)=>{if(fs!==undefined&&ti!==fs)return;all+=s1;const x=D.k[ki];let e=M.get(x[0]);if(!e){e={vi:x[3],sold:0};M.set(x[0],e)}e.sold+=s1});
 const me=M.get(code)||{sold:0};let ven=0,nV=0,rV=1,rA=1;
 M.forEach(e=>{if(e.vi===vi){ven+=e.sold;nV++;if(e.sold>me.sold)rV++}if(e.sold>me.sold)rA++});
 return {sold:me.sold,all,ven,vi,nV,nAll:M.size,rankV:rV,rankAll:rA,shareV:ven>0?me.sold/ven:null,shareAll:all>0?me.sold/all:null};
}
/* (v285) المبيعات مقابل المشتريات: لكل مورد أو كود، كم بيع وكم اشترينا ونسبة البيع من المشتريات.
   المبيعات من نفس ترتيب الأكواد (rankBy)، والمشتريات من ملف المشتريات (purchLog: استلام المستودع في الأيام المغطّاة) */
export function sellBuy(D,C,o){
 o=o||{};const by=o.by==="vendor"?"vendor":"code",L=purchLog(D,{from:o.from,to:o.to,wh:o.wh,okDay:o.okDay}),R=rankBy(D,C,{by:"code",period:o.period});if(!L||!R)return null;
 const vs=o.vendors&&o.vendors.length?new Set(o.vendors.map(v=>D.vn.indexOf(v))):null,M=new Map(),viOf=c=>{const ids=D.code.get(c);return ids&&ids.length?D.k[ids[0]][3]:-1};
 const hit=c=>(!vs||vs.has(viOf(c)))&&(!o.code||c===o.code),get=k=>{let e=M.get(k);if(!e){e={k,sold:0,buy:0,on:0};M.set(k,e)}return e};
 for(const r of R.rows){if(!hit(r.k))continue;const e=get(by==="vendor"?viOf(r.k):r.k);e.sold+=r.sold;e.on+=r.on}
 for(const c of L.codes){if(!hit(c.k))continue;get(by==="vendor"?viOf(c.k):c.k).buy+=c.q}
 const rows=[...M.values()].map(e=>Object.assign(e,{ratio:e.buy>0?e.sold/e.buy:null})),dir=o.dir===1?1:-1;let sold=0,buy=0;rows.forEach(e=>{sold+=e.sold;buy+=e.buy});
 rows.sort((p,r)=>dir*(p.sold-r.sold)||(r.buy-p.buy)||(String(p.k)<String(r.k)?-1:1));
 return {by,rows,sold,buy,ratio:buy>0?sold/buy:null,nBuy:rows.filter(e=>e.buy>0).length};
}
/* (v297) «الأكواد اللي متاح منها مقاسات 40 + 41 فقط»: أكواد كل رصيدها (في الفرع، أو في كل الفروع بلا المستودع) في المقاسات المطلوبة فقط، وعندها مقاسات أخرى نفدت.
   المتاح = رصيد > 0 لكل مقاس (مجموع الألوان). كل مقاسات الكود = من ملف الكميات. الترتيب: من عنده كل المقاسات المطلوبة أولاً ثم الأكثر رصيداً */
export function sizeOnly(D,C,o){
 o=o||{};const Z=new Set((o.zs||[]).map(String));if(!Z.size)return null;const fs=o.store?D.sti.get(o.store):undefined;if(o.store&&fs===undefined)return null;
 const wh=D.sti.get(C.wh),ex=exSet(C,D),fv=o.vendor?D.vn.indexOf(o.vendor):-2;if(o.vendor&&fv<0)return null;const M=new Map();
 for(let ki=0;ki<D.k.length;ki++){const x=D.k[ki],a=D.q[ki];if(fv!==-2&&x[3]!==fv)continue;let e=M.get(x[0]);if(!e){e={code:x[0],vi:x[3],all:new Set(),av:new Map(),on:0,sold:0};M.set(x[0],e)}if(x[2])e.all.add(String(x[2]));if(!a)continue;
  for(let j=0;j<a.length;j+=4){const ti=a[j];if(fs!==undefined?ti!==fs:(ti===wh||ex.has(ti)))continue;e.sold+=a[j+2];if(a[j+1]>0&&x[2]){e.on+=a[j+1];e.av.set(String(x[2]),(e.av.get(String(x[2]))||0)+a[j+1])}}}
 const rows=[];M.forEach(e=>{if(!e.av.size)return;for(const z of e.av.keys())if(!Z.has(z))return;const miss=[...e.all].filter(z=>!e.av.has(z));if(!miss.length)return;
  rows.push({code:e.code,vi:e.vi,av:[...e.av].sort((p,r)=>zk(p[0])-zk(r[0])),miss:miss.sort((p,r)=>zk(p)-zk(r)),on:e.on,sold:e.sold,full:[...Z].every(z=>e.av.has(z))})});
 rows.sort((p,r)=>(r.full-p.full)||(r.on-p.on)||(p.code<r.code?-1:1));
 return {rows,on:rows.reduce((s,r)=>s+r.on,0),full:rows.filter(r=>r.full).length};
}
const attrIds=(D,o)=>{const zs=o.zs&&o.zs.length?new Set(o.zs):null,cs=o.cls&&o.cls.length?new Set(o.cls):null,a=[];for(let ki=0;ki<D.k.length;ki++){const x=D.k[ki];if((!zs||zs.has(x[2]))&&(!cs||cs.has(x[1])))a.push(ki)}return a};
/* (v210) بطاقة مقاس أو لون على كل الأكواد: المبيعات والرصيد ونصيبه من كل المبيعات وترتيبه بين المقاسات، ولكل فرع ولكل كود.
   كل رقم جمع مباشر من نفس صفوف الملفين (eachCell)، فالسطر المكتوب بموردين يُقسم كما في باقي البطاقات */
export function attrCard(D,C,o){
 o=o||{};const zs=o.zs&&o.zs.length?new Set(o.zs):null,cs=o.cls&&o.cls.length?new Set(o.cls):null,pre=o.pre?String(o.pre).toLowerCase().replace(/\s+/g,""):"",cset=o.codes&&o.codes.length?new Set(o.codes):null;if(!zs&&!cs&&!pre&&!cset)return null;
 const P=o.period?soldMap(D,o.period.from,o.period.to):null,wh=D.sti.get(C.wh),ex=exSet(C,D),fs=o.store?D.sti.get(o.store):undefined,fv=o.vendor?D.vn.indexOf(o.vendor):-2;
 if((o.store&&fs===undefined)||(o.vendor&&fv<0))return null;
 const byCl=cs&&!zs,hit=ki=>{const x=D.k[ki];return (!zs||zs.has(x[2]))&&(!cs||cs.has(x[1]))&&(!pre||String(x[0]).toLowerCase().replace(/\s+/g,"").indexOf(pre)===0)&&(!cset||cset.has(x[0]))};
 let sold=0,on=0,brOn=0,whOn=0,all=0;const G=new Map(),ST=new Map(),CD=new Map(),allZ=new Map(),stAll=new Map();
 eachCell(D,P,null,(ki,ti,vi,o1,s1)=>{if(fv!==-2&&vi!==fv)return;const x=D.k[ki],br=ti!==wh&&!ex.has(ti);
  if(fs===undefined||ti===fs){all+=s1;if(x[2])allZ.set(x[2],(allZ.get(x[2])||0)+s1)}
  if(br)stAll.set(ti,(stAll.get(ti)||0)+s1);
  if(!hit(ki))return;
  let c=CD.get(x[0]);if(!c){c={code:x[0],vi:x[3],sold:0,on:0,wh:0};CD.set(x[0],c)}if(ti===wh){c.wh+=o1;whOn+=o1}
  if(br){let e=ST.get(ti);if(!e){e={ti,sold:0,on:0};ST.set(ti,e)}e.sold+=s1;e.on+=o1}
  if(fs!==undefined&&ti!==fs)return;
  sold+=s1;on+=o1;if(br)brOn+=o1;c.sold+=s1;c.on+=o1;
  const gk=byCl?x[1]:x[2];let g=G.get(gk);if(!g){g={k:gk,sold:0,on:0,wh:0};G.set(gk,g)}g.sold+=s1;g.on+=o1;if(ti===wh)g.wh+=o1});
 // ترتيب المقاس بين كل المقاسات (في نفس الفرع والمورد والفترة)
 const allL=[...allZ.values()],rankOf=v=>1+allL.filter(x=>x>v).length;
 const groups=[...G.values()].map(g=>Object.assign(g,{share:all>0?g.sold/all:null,rank:cs?0:rankOf(g.sold)}));
 groups.sort(byCl?(p,r)=>r.sold-p.sold:(p,r)=>zk(p.k)-zk(r.k)||(p.k<r.k?-1:p.k>r.k?1:0));
 const stores=[...ST.values()].map(e=>Object.assign(e,{share:stAll.get(e.ti)>0?e.sold/stAll.get(e.ti):null})).sort((p,r)=>r.sold-p.sold||r.on-p.on);
 const codes=[...CD.values()].filter(c=>c.sold!==0||c.on!==0||c.wh!==0).sort((p,r)=>r.sold-p.sold||r.on-p.on||(p.code<r.code?-1:1));
 return {sold,on,br:brOn,wh:whOn,all,share:all>0?sold/all:null,rank:!cs&&zs&&zs.size===1?rankOf(sold):0,of:allZ.size,groups,stores,codes,
  nCodes:codes.length,nSold:codes.filter(c=>c.sold>0).length,noWh:codes.filter(c=>c.sold>0&&c.wh<=0).length,byCl};
}
// ترتيب «أكثر/أقل»: by = code | store | vendor | color | size | var (لون ومقاس الكود)، m = sold | on، dir = -1 الأعلى أولاً، 1 الأقل أولاً.
// ترتيب الفروع بلا المستودع والمخازن المستثناة (كترتيب بطاقة الفرع)، ويشمل كل فرع حتى لو صفر. غير ذلك: كل المخازن (كبطاقة الصنف).
export function rankBy(D,C,o){
 o=o||{};const P=o.period?soldMap(D,o.period.from,o.period.to):null,wh=D.sti.get(C.wh),ex=exSet(C,D),fs=o.store?D.sti.get(o.store):undefined,fv=o.vendor?D.vn.indexOf(o.vendor):-2;
 if((o.store&&fs===undefined)||(o.vendor&&fv<0))return null;const ids=idsOf(D,o);if(ids&&!ids.length)return null;
 const by=o.by||(o.code?(o.store?"var":"store"):"code"),m=o.m==="on"?"on":o.m==="rc"&&D.hasRc?"rc":"sold",om=m==="sold"?"on":"sold",dir=o.dir===1?1:-1,G=new Map();// (v191) m = rc: المستلم من أول السنة (بلا مخزن المستودع والمخازن المستثناة، إلا لو المطلوب هو المستودع نفسه)
 const gk=(ki,ti,vi)=>by==="code"?D.k[ki][0]:by==="store"?ti:by==="vendor"?vi:by==="color"?D.k[ki][1]:by==="size"?D.k[ki][2]:ki;
 if(by==="store")for(let ti=0;ti<D.st.length;ti++)if(ti!==wh&&!ex.has(ti)&&(fs===undefined||ti===fs))G.set(ti,{k:ti,on:0,sold:0,rc:0});
 eachCell(D,P,ids,(ki,ti,vi,on,sold)=>{if(fs!==undefined&&ti!==fs)return;if(fv!==-2&&vi!==fv)return;if(by==="store"&&(ti===wh||ex.has(ti)))return;
  const k=gk(ki,ti,vi);let g=G.get(k);if(!g){g={k,on:0,sold:0,rc:0};G.set(k,g)}g.on+=on;g.sold+=sold});
 if(D.hasRc){const idset=ids?new Set(ids):null;D.rc.forEach((v,key)=>{const ki=Math.floor(key/1000),ti=key%1000;if(idset&&!idset.has(ki))return;if(fs!==undefined?ti!==fs:(ti===wh||ex.has(ti)))return;
   let vi=D.k[ki][3];const a=D.q[ki];if(a)for(let j=0;j<a.length;j+=4)if(a[j]===ti){vi=a[j+3];break}// المستلم يُنسب لمورد السطر
   if(fv!==-2&&vi!==fv)return;const k=gk(ki,ti,vi);let g=G.get(k);if(!g){g={k,on:0,sold:0,rc:0};G.set(k,g)}g.rc+=v})}
 const lab=g=>by==="store"?D.st[g.k]:by==="vendor"?(g.k>=0?D.vn[g.k]||"":""):by==="var"?"":String(g.k);
 const rows=[...G.values()].filter(g=>by==="store"||g.on!==0||g.sold!==0||g.rc!==0).sort((p,r)=>dir*(p[m]-r[m])||(r[om]-p[om])||(by==="var"?cmpK(D.k[p.k],D.k[r.k]):by==="size"?zk(lab(p))-zk(lab(r))||(lab(p)<lab(r)?-1:lab(p)>lab(r)?1:0):lab(p)<lab(r)?-1:lab(p)>lab(r)?1:0));
 let on=0,sold=0,rc=0;for(const g of rows){on+=g.on;sold+=g.sold;rc+=g.rc}
 return {by,m,dir,rows,on,sold,rc};
}
// «مين عنده الصنف؟»: المخازن التي لها رصيد منه (المستودع أولاً ثم الأكثر رصيداً)، والفروع التي نفد عندها وهي تبيعه
export function whoHas(D,C,code,o){
 o=o||{};const ids=idsOf(D,{code,cl:o.cl,z:o.z});if(!ids||!ids.length)return null;const P=o.period?soldMap(D,o.period.from,o.period.to):null,wh=D.sti.get(C.wh),S=new Map();
 eachCell(D,P,ids,(ki,ti,vi,on,sold)=>{let s=S.get(ti);if(!s){s={ti,on:0,sold:0};S.set(ti,s)}s.on+=on;s.sold+=sold});
 const all=[...S.values()],nm=(p,r)=>D.st[p.ti]<D.st[r.ti]?-1:1;
 const has=all.filter(s=>s.on>0).sort((p,r)=>(p.ti===wh?-1:r.ti===wh?1:0)||r.on-p.on||r.sold-p.sold||nm(p,r));
 const out=all.filter(s=>s.on<=0&&s.sold>0&&s.ti!==wh).sort((p,r)=>r.sold-p.sold||nm(p,r));
 let on=0;for(const s of has)on+=s.on;const w=S.get(wh);
 return {ids,has,out,on,wh:w?w.on:0,n:has.filter(s=>s.ti!==wh).length};
}
/* (v334) «اسأل» المبسّط: الكود في كل مكان، سطر لكل فرع: رصيده ومبيعاته، وما ينقصه بالمقاس ومن أين يُغطّى (المستودع، ثم فرع لا يبيع، ثم الشراء).
   الناقص = نفس قاعدة «نواقص الفروع» و«تحويلات مقترحة» (أقل من المطلوب ويبيعه). st: ok | low (عنده وينقصه مقاسات) | out (نفد وكان يبيعه) | never (ليس عنده ولم يبعه).
   o.isBranch(اسم): الفروع الفعلية في المنصة؛ غيرها (موقع موسمي، مخزن) يظهر لو عنده رصيد أو مبيعات، ولا يُطلب له شيء */
export function codeWhere(D,C,code,o){
 o=o||{};const list=Array.isArray(code)?code:[code],ids=[],zs=o.zs&&o.zs.length?o.zs:null,cs=o.cls&&o.cls.length?o.cls:null,fv=o.vendor?D.vn.indexOf(o.vendor):-2;// (v336) كود أو مجموعة أكواد
 for(const c of list)for(const ki of idsOf(D,{code:c,cl:o.cl,z:o.z})||[]){const x=D.k[ki];if((!zs||zs.indexOf(x[2])>=0)&&(!cs||cs.indexOf(x[1])>=0)&&(fv===-2||x[3]===fv))ids.push(ki)}
 if(!ids.length)return null;
 const P=o.period?soldMap(D,o.period.from,o.period.to):null,wh=D.sti.get(C.wh),ex=exSet(C,D),dys=daysOf(o),cov=covOf(C),S=new Map(),V=new Map(),idset=new Set(ids),isB=ti=>ti!==wh&&!ex.has(ti)&&(!o.isBranch||!!o.isBranch(D.st[ti]));
 const sOf=ti=>{let s=S.get(ti);if(!s){s={ti,on:0,sold:0,way:0,br:isB(ti),need:0,give:0,tr:0,buy:0,miss:[],vars:new Map(),share:null,rank:0,st:"never"};S.set(ti,s)}return s};
 eachCell(D,P,ids,(ki,ti,vi,on,sold)=>{const s=sOf(ti);s.on+=on;s.sold+=sold;let v=s.vars.get(ki);if(!v){v={ki,on:0,sold:0};s.vars.set(ki,v)}v.on+=on;v.sold+=sold;
  let w=V.get(ki);if(!w){w={ki,wh:0,br:0,sold:0};V.set(ki,w)}if(ti===wh)w.wh+=on;else if(isB(ti)){w.br+=on;w.sold+=sold}});// (v451) الفروع بس، زي «بطاقة الصنف»
 for(let ti=0;ti<D.st.length;ti++)if(isB(ti))sOf(ti);
 const M=new Map();
 for(const ki of ids){const a=D.q[ki];if(a)for(let j=0;j<a.length;j+=4){const ti=a[j];if(ti===wh||ex.has(ti))continue;const s=sOf(ti);if(!s.br)continue;const on=a[j+1],ef=on+way(ki,ti),ytd=a[j+2],sold=soldOf(P,ki,ti,ytd),tg=tgtOf(minOf(C,D,ki,a[j+3]),sold,dys,cov);
  if(ef>=tg||(sold<=0&&!(P&&ytd>0&&ef<=0)))continue;const k=ki*1000+ti,m=M.get(k),nd=tg-Math.max(0,ef);if(m){m.need+=nd;m.on+=on;m.sold+=sold;continue}
  const e={ki,on,sold,need:nd,give:0,buy:0,tr:[]};M.set(k,e);s.miss.push(e)}
  if(ENV.tr)S.forEach(s=>{s.way+=way(ki,s.ti)})}
 const qs=list.length>12?[""]:list,once=new Set(),fresh=k=>once.has(k)?false:(once.add(k),true);// الكود قد يبدأ به كود آخر في المجموعة: كل سطر مرة واحدة
 for(const q of qs)for(const l of shortages(D,C,{q,sold:1,period:o.period,days:o.days})){if(!fresh("s"+l.ki+"|"+l.ti+"|"+l.vi))continue;if(!idset.has(l.ki))continue;const e=M.get(l.ki*1000+l.ti);if(e)e.give+=l.give}
 for(const q of qs)for(const l of transfers(D,C,{q,period:o.period,days:o.days}).rows){if(!fresh("t"+l.ki+"|"+l.src+"|"+l.dst))continue;if(!idset.has(l.ki))continue;const e=M.get(l.ki*1000+l.dst);if(e)e.tr.push([l.src,l.n])}
 let on=0,sold=0,brOn=0,give=0,tr=0,buy=0;
 S.forEach(s=>{if(s.ti===wh)on+=s.on;else if(s.br){const p=Math.max(0,s.on);on+=p;sold+=s.sold;brOn+=p}s.miss.sort((p,r)=>cmpK(D.k[p.ki],D.k[r.ki]));
  for(const e of s.miss){const t=e.tr.reduce((x,y)=>x+y[1],0);e.buy=Math.max(0,e.need-e.give-t);s.need+=e.need;s.give+=e.give;s.tr+=t;s.buy+=e.buy}
  give+=s.give;tr+=s.tr;buy+=s.buy;s.st=s.on>0?(s.miss.length?"low":"ok"):s.sold>0||s.miss.length?"out":"never"});
 const nm=(p,r)=>D.st[p.ti]<D.st[r.ti]?-1:1,rows=[...S.values()].filter(s=>s.ti!==wh&&s.br).sort((p,r)=>r.sold-p.sold||r.on-p.on||nm(p,r)),xs=[...S.values()].filter(s=>s.ti!==wh&&!s.br&&(s.on!==0||s.sold!==0)).sort((p,r)=>r.sold-p.sold||r.on-p.on||nm(p,r));// (v451) xs = مخازن برّه الفروع (مستبعدة أو مش فرع)
 const sellers=rows.filter(s=>s.sold>0);sellers.forEach(s=>{s.rank=1+sellers.filter(x=>x.sold>s.sold).length;s.share=sold>0?s.sold/sold:null});
 const w=S.get(wh);
 return {ids,rows,xs,on,sold,wh:w?w.on:0,br:brOn,give,tr,buy,need:give+tr+buy,top:sellers[0]||null,nSell:sellers.length,cover:dys>0&&sold>0?Math.max(0,on)/(sold/dys):null,
  has:rows.filter(s=>s.on>0),low:rows.filter(s=>s.br&&s.st==="low"),out:rows.filter(s=>s.br&&s.st==="out"),never:rows.filter(s=>s.br&&s.st==="never"),
  vars:[...V.values()].filter(v=>v.wh||v.br||v.sold).sort((p,r)=>cmpK(D.k[p.ki],D.k[r.ki]))};
}
// بطاقة مورد: رصيده ومبيعاته (في كل الفروع أو فرع واحد)، أكواده، كل فرع، ترتيبه بين الموردين، نواقصه وراكده، وما نفد من المستودع وهو يُباع
export function vendorCard(D,C,vendor,o){
 o=o||{};const fv=D.vn.indexOf(vendor);if(fv<0||!vendor)return null;const P=o.period?soldMap(D,o.period.from,o.period.to):null,wh=D.sti.get(C.wh),fs=o.store?D.sti.get(o.store):undefined;if(o.store&&fs===undefined)return null;
 let on=0,sold=0,whOn=0;const byC=new Map(),byS=new Map(),ks=new Set(),ksOn=new Map();
 eachCell(D,P,null,(ki,ti,vi,o1,s1)=>{if(vi!==fv)return;const x=D.k[ki];let c=byC.get(x[0]);if(!c){c={code:x[0],on:0,sold:0,wh:0};byC.set(x[0],c)}if(ti===wh)c.wh+=o1;
  if(fs!==undefined&&ti!==fs)return;on+=o1;sold+=s1;if(ti===wh)whOn+=o1;c.on+=o1;c.sold+=s1;
  let s=byS.get(ti);if(!s){s={ti,on:0,sold:0};byS.set(ti,s)}s.on+=o1;s.sold+=s1;if(o1!==0||s1!==0)ks.add(ki);ksOn.set(ki,(ksOn.get(ki)||0)+o1)});
 const codes=[...byC.values()].filter(c=>c.on!==0||c.sold!==0).sort((p,r)=>r.sold-p.sold||r.on-p.on||(p.code<r.code?-1:1));
 const reorder=codes.filter(c=>c.sold>0&&c.wh<=0);
 const RV=rankBy(D,C,{by:"vendor",store:o.store,period:o.period}),sv=RV?RV.rows.filter(r=>r.sold>0):[],me=sv.findIndex(r=>r.k===fv);
 const SH=shortages(D,C,{vendor,store:o.store,period:o.period,sold:1}),ST=stale(D,C,{vendor,store:o.store,period:o.period});
 let inSt=0;ksOn.forEach(v=>{if(v>0)inSt++});
 return {fv,on,sold,wh:whOn,br:on-whOn,skus:ks.size,inSt,codes,reorder,stores:[...byS.values()].filter(s=>s.on!==0||s.sold!==0).sort((p,r)=>r.sold-p.sold||r.on-p.on||(D.st[p.ti]<D.st[r.ti]?-1:1)),
  rank:me>=0?me+1:0,of:sv.length,share:RV&&RV.sold>0?sold/RV.sold:null,short:{n:SH.length,need:SH.reduce((s,l)=>s+l.need,0)},idle:{n:ST.length,pcs:ST.reduce((s,l)=>s+l.on,0)}};
}
// مقارنة فروع (2–4) جنباً إلى جنب: لكل فرع رصيده ومبيعاته وأصنافه، ولكل كود (أو لكل لون ومقاس لو حُدّد كود) رصيده ومبيعاته في كل فرع (الأعلى مبيعاً في الفروع معاً أولاً)
export function cmpStores(D,C,stores,o){
 o=o||{};const tis=[];for(const s of stores||[]){const ti=D.sti.get(s);if(ti!==undefined&&tis.indexOf(ti)<0)tis.push(ti)}if(tis.length<2)return null;
 const ids=idsOf(D,o);if(ids&&!ids.length)return null;const fv=o.vendor?D.vn.indexOf(o.vendor):-2;if(o.vendor&&fv<0)return null;
 const P=o.period?soldMap(D,o.period.from,o.period.to):null,col=new Map(tis.map((t,i)=>[t,i])),tot=tis.map(ti=>({ti,on:0,sold:0})),cell=new Map(),byC=new Map();
 eachCell(D,P,ids,(ki,ti,vi,on,sold)=>{const i=col.get(ti);if(i===undefined||(fv!==-2&&vi!==fv))return;tot[i].on+=on;tot[i].sold+=sold;
  const k=ki*8+i;let c=cell.get(k);if(!c){c=[0,0];cell.set(k,c)}c[0]+=on;c[1]+=sold;
  const gk=ids?ki:D.k[ki][0];let r=byC.get(gk);if(!r){r={k:gk,v:tis.map(()=>({on:0,sold:0})),sold:0};byC.set(gk,r)}r.v[i].on+=on;r.v[i].sold+=sold;r.sold+=sold});
 tot.forEach(t=>{t.inSt=0;t.out=0});cell.forEach((c,k)=>{const t=tot[k%8];if(c[0]>0)t.inSt++;if(c[0]<=0&&c[1]>0)t.out++});
 const rows=[...byC.values()].filter(r=>r.v.some(x=>x.on!==0||x.sold!==0)).sort((p,r)=>r.sold-p.sold||(ids?cmpK(D.k[p.k],D.k[r.k]):p.k<r.k?-1:1));
 return {tis,tot,rows,by:ids?"var":"code"};
}
// مقارنة فترتين (أ = الفترة المسؤول عنها، ب = التي تُقارن بها) من ملفات التاريخ: المجموع والمرتجع وأيام البيع، والأكثر صعوداً وهبوطاً.
// التجميع: بالكود؛ ولكود بعينه: بالفرع؛ ولكود في فرع: باللون والمقاس
export function cmpPeriods(D,C,o){
 o=o||{};const A=o.a,B=o.b;if(!A||!B)return null;const fs=o.store?D.sti.get(o.store):undefined;if(o.store&&fs===undefined)return null;const ids=idsOf(D,o);if(ids&&!ids.length)return null;
 const idset=ids?new Set(ids):null,fv=o.vendor?D.vn.indexOf(o.vendor):-2;if(o.vendor&&fv<0)return null;
 let vm=null;if(fv!==-2){vm=new Map();for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(a)for(let j=0;j<a.length;j+=4)if(!vm.has(ki*1000+a[j]))vm.set(ki*1000+a[j],a[j+3])}}
 const by=o.code?(o.store?"var":"store"):"code",S={a:{sold:0,ret:0,days:new Set()},b:{sold:0,ret:0,days:new Set()}},G=new Map();
 const from=A.from<B.from?A.from:B.from,to=A.to>B.to?A.to:B.to;
 scan(D,from,to,(ki,ti,d,n)=>{if(idset&&!idset.has(ki))return;if(fs!==undefined&&ti!==fs)return;if(vm){const v=vm.has(ki*1000+ti)?vm.get(ki*1000+ti):D.k[ki][3];if(v!==fv)return}
  const inA=d>=A.from&&d<=A.to,inB=d>=B.from&&d<=B.to;if(!inA&&!inB)return;const k=by==="code"?D.k[ki][0]:by==="store"?ti:ki;let g=G.get(k);if(!g){g={k,a:0,b:0};G.set(k,g)}
  if(inA){g.a+=n;S.a.sold+=n;if(n<0)S.a.ret-=n;else if(n>0)S.a.days.add(d)}if(inB){g.b+=n;S.b.sold+=n;if(n<0)S.b.ret-=n;else if(n>0)S.b.days.add(d)}});
 const rows=[...G.values()].filter(g=>g.a!==0||g.b!==0);rows.forEach(g=>{g.d=g.a-g.b});
 const key=g=>by==="store"?D.st[g.k]:by==="var"?D.k[g.k].join(" "):String(g.k),kc=(p,r)=>key(p)<key(r)?-1:key(p)>key(r)?1:0;
 return {by,a:{sold:S.a.sold,ret:S.a.ret,days:S.a.days.size},b:{sold:S.b.sold,ret:S.b.ret,days:S.b.days.size},rows:rows.sort((p,r)=>r.a-p.a||r.b-p.b||kc(p,r)),
  up:rows.filter(g=>g.d>0).sort((p,r)=>r.d-p.d||kc(p,r)),down:rows.filter(g=>g.d<0).sort((p,r)=>p.d-r.d||kc(p,r))};
}
/* ---- (v182) مقارنة أكواد (2–15): أيها الأعلى مبيعاً، ورصيد كلٍّ منها، ومن الأعلى في كل فرع ---- */
export function cmpCodes(D,C,codes,o){
 o=o||{};const P=o.period?soldMap(D,o.period.from,o.period.to):null,wh=D.sti.get(C.wh),ex=exSet(C,D),fs=o.store?D.sti.get(o.store):undefined;if(o.store&&fs===undefined)return null;
 const L=[];for(const code of codes||[]){const ids=D.code.get(code);if(!ids||!ids.length||L.some(r=>r.code===code))continue;const r={code,on:0,sold:0,wh:0,st:new Map()};
  eachCell(D,P,ids,(ki,ti,vi,on,sold)=>{if(ti===wh)r.wh+=on;let s=r.st.get(ti);if(!s){s={on:0,sold:0};r.st.set(ti,s)}s.on+=on;s.sold+=sold;if(fs!==undefined&&ti!==fs)return;r.on+=on;r.sold+=sold});
  r.nSold=0;r.st.forEach((s,ti)=>{if(ti!==wh&&s.sold>0)r.nSold++});r.thru=r.sold+Math.max(0,r.on)>0&&r.sold>=0?r.sold/(r.sold+Math.max(0,r.on)):null;L.push(r)}
 if(L.length<2)return null;let tot=0;for(const r of L)tot+=r.sold;
 const rows=L.sort((p,r)=>r.sold-p.sold||r.on-p.on||(p.code<r.code?-1:1));rows.forEach(r=>{r.share=tot>0?r.sold/tot:null;r.wins=0});
 const stores=[];for(let ti=0;ti<D.st.length;ti++){if(ti===wh||ex.has(ti)||(fs!==undefined&&ti!==fs))continue;const v=rows.map(r=>r.st.get(ti)||{on:0,sold:0});if(!v.some(x=>x.on||x.sold))continue;
  const mx=Math.max.apply(null,v.map(x=>x.sold));if(mx>0)v.forEach((x,i)=>{if(x.sold===mx)rows[i].wins++});stores.push({ti,v,sold:v.reduce((s,x)=>s+x.sold,0),mx})}
 stores.sort((p,r)=>r.sold-p.sold||(D.st[p.ti]<D.st[r.ti]?-1:1));
 return {rows,stores,tot};
}
/* ---- (v186) الشراء المقترح ---- */
// كود يُباع، وله كمية مطلوبة، و(المستودع خالٍ منه أو رصيده كله يكفي أقل من alert يوماً بمعدل بيعه).
// الكمية لكل لون ومقاس = ما يكفي horizon يوماً بمعدل بيع هذا اللون والمقاس نفسه − رصيده الحالي (مستودع + فروع)، فالأكثر مبيعاً يأخذ أكثر.
// المعدل = المبيعات ÷ days (طول الفترة). المخازن المستثناة خارج الحساب. تقدير من معدل البيع الماضي، لا توقّع.
export function reorder(D,C,o){
 o=o||{};const HID=hidSet(C);const P=o.period?soldMap(D,o.period.from,o.period.to):null,wh=D.sti.get(C.wh),ex=exSet(C,D),days=Math.max(1,N(o.days)),H=Math.max(1,N(o.horizon)||60),AL=Math.max(1,N(o.alert)||30),fv=o.vendor?D.vn.indexOf(o.vendor):-2,q=String(o.q||"").trim().toLowerCase();
 if(o.vendor&&fv<0)return null;const V=new Map();
 eachCell(D,P,null,(ki,ti,vi,on,sold)=>{if(ex.has(ti)||HID.has(D.k[ki][0]))return;let v=V.get(ki);if(!v){v={ki,on:0,wh:0,sold:0};V.set(ki,v)}v.on+=on;v.sold+=sold;if(ti===wh)v.wh+=on});
 const BC=new Map();V.forEach(v=>{const x=D.k[v.ki];if(q&&x[0].toLowerCase().indexOf(q)<0)return;let c=BC.get(x[0]);if(!c){c={code:x[0],vi:x[3],wh:0,on:0,sold:0,qty:0,vars:[]};BC.set(x[0],c)}
  v.qty=v.sold>0?Math.max(0,Math.ceil(v.sold/days*H-Math.max(0,v.on)-1e-9)):0;c.wh+=v.wh;c.on+=v.on;c.sold+=v.sold;c.qty+=v.qty;c.vars.push(v)});
 const rows=[];BC.forEach(c=>{if(fv!==-2&&c.vi!==fv)return;if(c.sold<=0||c.qty<=0)return;c.rate=c.sold/days;c.cover=Math.max(0,c.on)/c.rate;c.br=c.on-c.wh;if(c.wh>0&&c.cover>=AL)return;c.vars.sort((p,r)=>cmpK(D.k[p.ki],D.k[r.ki]));rows.push(c)});
 rows.sort((p,r)=>p.cover-r.cover||r.qty-p.qty||(p.code<r.code?-1:1));let qty=0;for(const c of rows)qty+=c.qty;
 return {rows,qty,H,AL,days};
}
/* ---- (v187) توزيع حاوية على الفروع ---- */
// يوزّع كمية سطر واحد (total بوحدة السطر: كرتون أو حبة) على: الأونلاين (نسبة ثابتة) + المستودع (نسبة احتياطي) + الفروع بأوزانها.
// الحساب بـ«خطوات» صحيحة (step = أصغر وحدة توزيع: كرتون، نصف كرتون، حبة، 5 حبات…) فلا كسور ضائعة والمجموع = الكمية بالضبط.
// brs = [{id, w}] (w = وزن الفرع ≥ 0؛ صفر = لا يأخذ). r = {on %, wh %, min, max, hasOnline}. الأقل نصيباً يُعطى للأعلى وزناً أولاً لو الكمية لا تكفي الكل،
// والباقي بالأوزان (أكبر باقٍ)، وما يزيد على الحد الأقصى يُعاد توزيعه، وما لا يجد مكاناً يبقى في المستودع.
export function distribute(total,step,brs,r){
 r=r||{};step=N(step)>0?N(step):1;const tot=Math.max(0,N(total)),Tt=Math.floor(tot/step+1e-9);
 const on=r.hasOnline?Math.min(Tt,Math.round(Tt*Math.max(0,Math.min(100,N(r.on)))/100)):0,whT=Math.min(Tt-on,Math.round(Tt*Math.max(0,Math.min(100,N(r.wh)))/100));let R=Tt-on-whT;
 const act=(brs||[]).map(b=>({id:b.id,w:Math.max(0,N(b.w)),t:0})).filter(b=>b.w>0).sort((p,q)=>q.w-p.w||(p.id<q.id?-1:1));
 const mB=Math.max(0,Math.ceil(N(r.min)/step-1e-9)),cap=r.max!==""&&r.max!=null&&N(r.max)>0?Math.max(0,Math.floor(N(r.max)/step+1e-9)):Infinity;
 if(mB>0){const g=Math.min(mB,cap);for(const b of act){if(R<g||g<=0)break;b.t=g;R-=g}}
 let guard=0;while(R>0&&guard++<60){const pool=act.filter(b=>b.t<cap);if(!pool.length)break;let sw=0;for(const b of pool)sw+=b.w;if(sw<=0)break;let used=0;const fr=[];
  for(const b of pool){const x=R*b.w/sw,f=Math.floor(x+1e-9),g=Math.min(f,cap-b.t);b.t+=g;used+=g;fr.push([x-f,b])}
  let left=R-used;fr.sort((p,q)=>q[0]-p[0]||q[1].w-p[1].w||(p[1].id<q[1].id?-1:1));for(const e of fr){if(left<=0)break;if(e[1].t<cap){e[1].t++;left--}}
  if(left===R)break;R=left}
 const a={};let sum=0;for(const b of act){a[b.id]=b.t*step;sum+=b.t}
 return {on:on*step,a,wh:Math.round((tot-on*step-sum*step)*1e6)/1e6};
}
// وزن كل فرع = مبيعاته. mode: smart = مبيعات «الكود المرجعي» لو كُتب، وإلا مبيعات الكود نفسه لو له سجل كافٍ (≥ 20 قطعة في الفروع)، وإلا مبيعات الفرع كلها · all = مبيعات الفرع كلها
export function distWeights(D,C,o){
 o=o||{};const P=o.period?soldMap(D,o.period.from,o.period.to):null,wh=D.sti.get(C.wh),m=new Map();
 const run=ids=>{m.clear();let t=0;eachCell(D,P,ids,(ki,ti,vi,on,sold)=>{if(ti===wh)return;m.set(ti,(m.get(ti)||0)+sold);t+=sold});return t};
 if(o.mode!=="all"){const ref=String(o.ref||"").trim(),code=String(o.code||"").trim(),ir=ref?D.code.get(ref)||D.code.get(ref.toUpperCase()):null,ic=code?D.code.get(code)||D.code.get(code.toUpperCase()):null;
  if(ir&&ir.length&&run(ir)>0)return {m:new Map(m),src:"ref"};if(ic&&ic.length&&run(ic)>=20)return {m:new Map(m),src:"code"}}
 run(null);return {m:new Map(m),src:"all"};
}
/* ---- (v181) «تحليل صنف» v2: جدول محوري لصنف واحد بدل جداول إكسل المحورية ---- */
// خانات الصنف: (لون ومقاس، مخزن) ← {رصيد، مبيعات، ناقص؟، راكد؟}. ناقص = فرع يبيعه ورصيده أقل من الحد، راكد = فرع عنده ≥ حد الراكد ولم يبع (كجدول الصنف القديم)
function itemAtoms(D,C,code,o){
 const ids=idsOf(D,{code,cl:o.cl,z:o.z});if(!ids||!ids.length)return null;const P=o.period?soldMap(D,o.period.from,o.period.to):null,wh=D.sti.get(C.wh),ex=exSet(C,D),A=new Map();
 eachCell(D,P,ids,(ki,ti,vi,on,sold)=>{const k=ki*1000+ti;let a=A.get(k);if(!a){a={ki,ti,on:0,sold:0};A.set(k,a)}a.on+=on;a.sold+=sold});
 const stl=Math.max(1,N(C.stale));A.forEach(a=>{a.rc=rcOf(D,a.ki,a.ti);const br=a.ti!==wh&&!ex.has(a.ti);a.need=br&&a.sold>0&&a.on<minOf(C,D,a.ki);a.idle=br&&a.on>=stl&&a.sold<=0});
 return {ids,A,wh,ex};
}
// الجدول المحوري: rows/cols = store | color | size | var | "" (بلا أعمدة). كل خانة {on,sold,need,idle} = مجموع خاناتها. الإجماليات للصفوف والأعمدة والكل
export function itemPivot(D,C,code,o){
 o=o||{};const T=itemAtoms(D,C,code,o);if(!T)return null;const rd=o.rows||"store",cd=o.cols===undefined?"size":o.cols,wh=T.wh;
 const key=(d,a)=>d==="store"?a.ti:d==="color"?D.k[a.ki][1]:d==="size"?D.k[a.ki][2]:d==="var"?a.ki:"";
 const cells=new Map(),R=new Map(),Cc=new Map(),tot={on:0,sold:0,rc:0,need:0,idle:0},add=(m,k,a)=>{let c=m.get(k);if(!c){c={k,on:0,sold:0,rc:0,need:0,idle:0};m.set(k,c)}c.on+=a.on;c.sold+=a.sold;c.rc+=a.rc;if(a.need)c.need++;if(a.idle)c.idle++;return c};
 T.A.forEach(a=>{if(a.on===0&&a.sold===0&&!a.rc)return;const r=key(rd,a),c=key(cd,a);add(R,r,a);add(Cc,c,a);const x=add(cells,JSON.stringify([r,c]),a);x.r=r;x.c=c;tot.on+=a.on;tot.sold+=a.sold;tot.rc+=a.rc;if(a.need)tot.need++;if(a.idle)tot.idle++});
 const nm=(d,k)=>d==="store"?D.st[k]:String(k);
 const ord=(d,m)=>{const L=[...m.values()];if(d==="size")return L.sort((p,r)=>zk(p.k)-zk(r.k)||(p.k<r.k?-1:p.k>r.k?1:0));if(d==="var")return L.sort((p,r)=>cmpK(D.k[p.k],D.k[r.k]));
  return L.sort((p,r)=>(d==="store"?(p.k===wh?-1:r.k===wh?1:0):0)||r.sold-p.sold||r.on-p.on||(nm(d,p.k)<nm(d,r.k)?-1:1))};
 return {rows:ord(rd,R),cols:ord(cd,Cc),cell:(r,c)=>cells.get(JSON.stringify([r,c]))||null,tot,rd,cd,wh};
}
// ملخّص الصنف: الأرصدة والمبيعات ونسبة ما بيع، وكم يوماً يكفي الرصيد بمعدل البيع، ومنحنى المقاسات والألوان (نصيب المبيعات مقابل نصيب الرصيد)، وما يُستنتج منها
export function itemInfo(D,C,code,o){
 o=o||{};const T=itemAtoms(D,C,code,o);if(!T)return null;const wh=T.wh;let whOn=0,brOn=0,sold=0,need=0,needWh=0,idle=0,idlePcs=0;const sell=new Set(),hold=new Set(),bz=new Map(),bc=new Map(),needSt=new Map();
 const cur=(m,k)=>{let c=m.get(k);if(!c){c={k,on:0,sold:0};m.set(k,c)}return c};
 const whK=new Map();T.A.forEach(a=>{if(a.ti===wh)whK.set(a.ki,(whK.get(a.ki)||0)+a.on)});
 let rcBr=0;T.A.forEach(a=>{const x=D.k[a.ki];if(a.ti===wh)whOn+=a.on;else{brOn+=a.on;if(!T.ex.has(a.ti))rcBr+=a.rc}sold+=a.sold;if(a.ti!==wh&&a.sold>0)sell.add(a.ti);if(a.ti!==wh&&a.on>0)hold.add(a.ti);
  const z=cur(bz,x[2]),c=cur(bc,x[1]);z.on+=a.on;z.sold+=a.sold;c.on+=a.on;c.sold+=a.sold;
  if(a.need){need++;if((whK.get(a.ki)||0)>0)needWh++;needSt.set(a.ti,1)}if(a.idle){idle++;idlePcs+=a.on}});
 const days=o.days>0?o.days:0,rate=days?sold/days:0,on=whOn+brOn,cover=rate>0?Math.max(0,on)/rate:null;
 const curve=m=>{const L=[...m.values()],ts=L.reduce((s,x)=>s+Math.max(0,x.sold),0),to=L.reduce((s,x)=>s+Math.max(0,x.on),0);L.forEach(x=>{x.ss=ts>0?Math.max(0,x.sold)/ts:0;x.os=to>0?Math.max(0,x.on)/to:0;x.gap=x.ss-x.os});return L};
 const sizes=curve(bz).sort((p,r)=>zk(p.k)-zk(r.k)||(p.k<r.k?-1:p.k>r.k?1:0)),colors=curve(bc).sort((p,r)=>r.sold-p.sold||(p.k<r.k?-1:1));
 return {ids:T.ids,rc:D.hasRc?rcBr:null,wh:whOn,br:brOn,on,sold,thru:sold+Math.max(0,on)>0&&sold>=0?sold/(sold+Math.max(0,on)):null,rate,cover,sell:sell.size,hold:hold.size,need,needWh,needSt:needSt.size,idle,idlePcs,sizes,colors,vendor:D.k[T.ids[0]][3]};
}

/* ---- (v204) تقرير الصنف: الخلاصة، أداء كل فرع، والقرارات المقترحة. كله جمع من دوال المحرك المختبَرة (لا تقدير جديد) ---- */
// حالة الصنف من أرقامه: hot يُباع بسرعة والمستودع خالٍ · fast سينفد قريباً · nowh المستودع خالٍ · sold نفد · ok متوازن · slow بطيء · over مخزون زائد · dead راكد · none بلا حركة
export function itemVerdict(I,alert){
 const AL=Math.max(1,N(alert)||30),c=I.cover;
 if(I.sold<=0)return I.on>0?"dead":"none";if(I.on<=0)return "sold";
 const noWh=I.wh<=Math.max(0,(I.rate||0)*7);// المستودع خالٍ أو لا يكفي أسبوعاً من البيع
 if(c!=null&&c<AL)return noWh?"hot":"fast";if(noWh)return "nowh";if(c!=null&&c>365)return "over";if(c!=null&&c>150)return "slow";return "ok";
}
export function itemReport(D,C,code,o){
 o=o||{};const I=itemInfo(D,C,code,o);if(!I)return null;
 const wh=D.sti.get(C.wh),ex=exSet(C,D),ids=new Set(I.ids),days=o.days>0?o.days:0,stl=Math.max(1,N(C.stale));
 const K=codeCard(D,C,code,{cl:o.cl,z:o.z,period:o.period}),PV=itemPivot(D,C,code,{cl:o.cl,z:o.z,period:o.period,rows:"store",cols:""}),cells=new Map();PV.rows.forEach(r=>cells.set(r.k,r));
 const inC=l=>ids.has(l.ki),SH=shortages(D,C,{q:code,period:o.period,days:o.days}).filter(inC),TR=transfers(D,C,{q:code,period:o.period,days:o.days}).rows.filter(inC),ST=stale(D,C,{q:code,period:o.period}).filter(inC);
 const add=(m,k,v)=>m.set(k,(m.get(k)||0)+v),give=new Map(),unmet=new Map(),tin=new Map(),tout=new Map(),idl=new Map();
 let sendPcs=0,sendLines=0,unmetPcs=0,trPcs=0,pullPcs=0;
 SH.forEach(l=>{if(l.give>0){add(give,l.ti,l.give);sendPcs+=l.give;sendLines++}const u=Math.max(0,l.need-l.give);if(u>0&&l.sold>0){add(unmet,l.ti,u);unmetPcs+=u}});
 TR.forEach(l=>{add(tin,l.dst,l.n);add(tout,l.src,l.n);trPcs+=l.n});ST.forEach(l=>{add(idl,l.ti,l.on);pullPcs+=l.on});
 // فرع لا رصيد عنده ولا مبيعات من الصنف لكنه في النواقص أو التحويلات: يُضاف بأصفار حتى يطابق مجموع الفروع الإجمالي
 const KS=K.stores.slice(),hasS=new Set(KS.map(s=>s.ti));[give,tin,tout,idl,unmet].forEach(m=>m.forEach((v,ti)=>{if(!hasS.has(ti)){hasS.add(ti);KS.push({ti,on:0,sold:0,rc:D.hasRc?I.ids.reduce((a,ki)=>a+rcOf(D,ki,ti),0):0})}}));
 const stores=KS.filter(s=>!ex.has(s.ti)).map(s=>{const c=cells.get(s.ti)||{need:0,idle:0},isWh=s.ti===wh,rate=days?s.sold/days:0,cover=rate>0?Math.max(0,s.on)/rate:null,
   thru=s.sold+Math.max(0,s.on)>0&&s.sold>=0?s.sold/(s.sold+Math.max(0,s.on)):null,ip=idl.get(s.ti)||0;
  const st=isWh?"wh":s.on<=0&&s.sold>0?"out":c.need>0||give.get(s.ti)>0?"low":ip>0&&s.sold<=0?"idle":cover!=null&&cover>365&&s.on>=stl?"over":s.on<=0&&s.sold<=0?"none":"ok";
  return {ti:s.ti,isWh,on:s.on,sold:s.sold,rc:s.rc||0,thru,cover,need:c.need,idle:c.idle,give:give.get(s.ti)||0,unmet:unmet.get(s.ti)||0,tin:tin.get(s.ti)||0,tout:tout.get(s.ti)||0,idlePcs:ip,st}});
 // (v395) أين: حالة كل لون ومقاس داخل كل فرع، من نفس سطور النواقص والتحويلات والراكد
 const PX=itemPivot(D,C,code,{cl:o.cl,z:o.z,period:o.period,rows:"var",cols:"store"}),lk=(ki,ti)=>ki*1000+ti,g2=new Map(),u2=new Map(),i2=new Map(),o2=new Map(),d2=new Map(),ordA={out:0,low:1,idle:2,over:3,nos:4,ok:5,none:6};
 SH.forEach(l=>{if(l.give>0)add(g2,lk(l.ki,l.ti),l.give);const u=Math.max(0,l.need-l.give);if(u>0&&l.sold>0)add(u2,lk(l.ki,l.ti),u)});TR.forEach(l=>{add(i2,lk(l.ki,l.dst),l.n);add(o2,lk(l.ki,l.src),l.n)});ST.forEach(l=>add(d2,lk(l.ki,l.ti),l.on));
 stores.forEach(s=>{s.det=[];if(s.isWh)return;PX.rows.forEach(r=>{const ki=r.k,x=PX.cell(ki,s.ti),k=lk(ki,s.ti),on=x?x.on:0,sold=x?x.sold:0,give=g2.get(k)||0,un=u2.get(k)||0,tin=i2.get(k)||0,tout=o2.get(k)||0,ip=d2.get(k)||0;
   if(!x&&!give&&!un&&!tin&&!tout&&!ip)return;const w=wh===undefined?null:PX.cell(ki,wh),rate=days?sold/days:0,cover=rate>0?Math.max(0,on)/rate:null;
   const st=on<=0&&sold>0?"out":(x&&x.need>0)||give>0?"low":ip>0&&sold<=0?"idle":cover!=null&&cover>365&&on>0?"over":on>0&&sold<=0?"nos":on<=0&&sold<=0?"none":"ok";
   s.det.push({ki,on,sold,cover,wh:w?w.on:0,give,unmet:un,tin,tout,idlePcs:ip,st})});
  s.det.sort((p,r)=>ordA[p.st]-ordA[r.st]||r.sold-p.sold||r.on-p.on||cmpK(D.k[p.ki],D.k[r.ki]))});
 // الشراء: من reorder لنفس الكود (وبفلتر اللون والمقاس لو حُدّدا)
 const RO=reorder(D,C,{period:o.period,days:days||1,horizon:o.horizon,alert:o.alert,q:code}),B=RO?RO.rows.find(r=>r.code===code):null;let buy=0;if(B)B.vars.forEach(v=>{if(ids.has(v.ki))buy+=v.qty});
 const cnt=k=>stores.filter(s=>s.st===k).length;
 return {I,stores,verdict:itemVerdict(I,o.alert),send:{pcs:sendPcs,lines:sendLines,br:give.size},unmet:{pcs:unmetPcs,br:unmet.size},tr:{pcs:trPcs,lines:TR.length},pull:{pcs:pullPcs,lines:ST.length,br:idl.size},buy:{qty:buy,H:RO?RO.H:60,AL:RO?RO.AL:30},
  n:{out:cnt("out"),low:cnt("low"),idle:cnt("idle"),over:cnt("over"),ok:cnt("ok")}};
}
// مبيعات الصنف أسبوعاً بأسبوع (من ملفات التاريخ)، الأقدم أولاً، وآخر أسبوع ينتهي عند to
export function weekSeries(D,code,o){
 o=o||{};const R=salesQuery(D,{code,cl:o.cl,z:o.z,store:o.store,from:o.from,to:o.to});if(!R)return null;const dn=x=>Math.round(new Date(x+"T12:00:00").getTime()/864e5),a=dn(o.from),b=dn(o.to),nw=Math.max(1,Math.min(53,Math.ceil((b-a+1)/7))),W=[];
 const iso=d=>{const t=new Date(d*864e5);return t.getUTCFullYear()+"-"+p2(t.getUTCMonth()+1)+"-"+p2(t.getUTCDate())};
 for(let i=0;i<nw;i++){const e=b-(nw-1-i)*7;W.push({from:iso(Math.max(a,e-6)),to:iso(e),sold:0})}
 for(const d in R.byDay){const i=nw-1-Math.floor((b-dn(d))/7);if(i>=0&&i<nw)W[i].sold+=R.byDay[d]}
 return W;
}

/* ---- (v324) التقرير التفصيلي الموحّد: أي نطاق (كود، لون ومقاس، مورد، اسم، بداية كود، مقاس، فرع، أو الشركة كلها) ← كل أرقام التقرير بمرور واحد على نفس صفوف الملفين ----
   o = {code,cl,z,codes,pre,zs,cls,vendor,store,period,days,horizon,alert}. لا تقدير: المجاميع جمع مباشر، والقرارات من نفس دوال النواقص والتحويلات والراكد والشراء المقترح */
export const stkHit=(D,o)=>{const zs=o.zs&&o.zs.length?new Set(o.zs):null,cs=o.cls&&o.cls.length?new Set(o.cls):null,pre=o.pre?String(o.pre).toLowerCase().replace(/\s+/g,""):"",set=o.codes&&o.codes.length?new Set(o.codes):null,code=o.code?String(o.code).trim():"";
 return ki=>{const x=D.k[ki];return (!code||x[0]===code)&&(!o.cl||x[1]===o.cl)&&(!o.z||x[2]===o.z)&&(!zs||zs.has(x[2]))&&(!cs||cs.has(x[1]))&&(!pre||String(x[0]).toLowerCase().replace(/\s+/g,"").indexOf(pre)===0)&&(!set||set.has(x[0]))}};
const thruOf=(sold,on)=>sold>=0&&sold+Math.max(0,on)>0?sold/(sold+Math.max(0,on)):null;
export function stkReport(D,C,o){
 o=o||{};const wh=D.sti.get(C.wh),ex=exSet(C,D),fs=o.store?D.sti.get(o.store):undefined,fv=o.vendor?D.vn.indexOf(o.vendor):-2;if((o.store&&fs===undefined)||(o.vendor&&fv<0))return null;
 const P=o.period?soldMap(D,o.period.from,o.period.to):null,hit=stkHit(D,o),days=o.days>0?o.days:0,AL=Math.max(1,N(o.alert)||30),isBr=ti=>ti!==wh&&!ex.has(ti),one=!!o.code,okB=o.isBranch||(()=>true);
 const PR=new Map(),CL=new Map(),VV=new Map(),WK=new Map(),VW=new Map();let all=0,on=0,sold=0,whOn=0;
 eachCell(D,P,null,(ki,ti,vi,o1,s1)=>{const inS=fs===undefined||ti===fs;if(inS)all+=s1;if((fv!==-2&&vi!==fv)||!hit(ki))return;
  const k=ki*1000+ti;let p=PR.get(k);if(!p){p={ki,ti,on:0,sold:0};PR.set(k,p)}p.on+=o1;p.sold+=s1;if(ti===wh){whOn+=o1;WK.set(ki,(WK.get(ki)||0)+o1);VW.set(vi,(VW.get(vi)||0)+o1)}
  if(!inS)return;on+=o1;sold+=s1;let v=VV.get(vi);if(!v){v={vi,on:0,sold:0};VV.set(vi,v)}v.on+=o1;v.sold+=s1});
 if(!PR.size)return null;
 // المستلم في الفروع (لا يُحسب لمورد: سطر المستلم في الملف قد يجمع موردين) (بلا المستودع والمخازن المستثناة، إلا لو السؤال عن المستودع نفسه)
 const rcS=new Map(),rcC=new Map();let rc=0;
 if(D.hasRc&&fv===-2)D.rc.forEach((v,key)=>{const ki=Math.floor(key/1000),ti=key%1000;if(!hit(ki))return;
  rcS.set(ti,(rcS.get(ti)||0)+v);if(fs===undefined?isBr(ti):ti===fs){rc+=v;const c=D.k[ki][0];rcC.set(c,(rcC.get(c)||0)+v)}});
 const S=new Map(),K=new Map(),Z=new Map(),L=new Map(),SK=new Map(),out=[],av={sell:0,inn:0,aSell:0,aInn:0};let neg=0,negN=0;
 const g=(m,k,mk)=>{let e=m.get(k);if(!e){e=mk();m.set(k,e)}return e};
 PR.forEach(p=>{const x=D.k[p.ki],br=isBr(p.ti);
  const s=g(S,p.ti,()=>({ti:p.ti,on:0,sold:0,skus:0,sell:0,inn:0}));s.on+=p.on;s.sold+=p.sold;if(p.on!==0||p.sold!==0)s.skus++;if(p.sold>0){s.sell++;if(p.on>0)s.inn++}
  if(fs!==undefined&&p.ti!==fs)return;
  const c=g(K,x[0],()=>({code:x[0],vi:x[3],on:0,sold:0,wh:0,sell:0,hold:0,out:0}));c.on+=p.on;c.sold+=p.sold;if(br&&p.sold>0){c.sell++;if(p.on<=0)c.out++}if(br&&p.on>0)c.hold++;
  const z=g(Z,x[2],()=>({k:x[2],on:0,sold:0,wh:0}));z.on+=p.on;z.sold+=p.sold;const l=g(L,x[1],()=>({k:x[1],on:0,sold:0,wh:0}));l.on+=p.on;l.sold+=p.sold;
  const u=g(SK,p.ki,()=>({ki:p.ki,on:0,sold:0,wh:WK.get(p.ki)||0}));u.on+=p.on;u.sold+=p.sold;
  if(p.on<0){neg+=p.on;negN++}
  if((fs===undefined?br:true)&&p.sold>0){av.sell++;if(p.on>0)av.inn++;else out.push({ki:p.ki,ti:p.ti,sold:p.sold,on:p.on,wh:WK.get(p.ki)||0})}});
 WK.forEach((v,ki)=>{const x=D.k[ki],c=K.get(x[0]),z=Z.get(x[2]),l=L.get(x[1]);if(c)c.wh+=v;if(z)z.wh+=v;if(l)l.wh+=v});VV.forEach(v=>{v.wh=VW.get(v.vi)||0});
 const rateOf=s=>days?Math.max(0,s)/days:0,covOf2=(o1,s1)=>{const r=rateOf(s1);return r>0?Math.max(0,o1)/r:null};
 const stL=[...S.values()].map(s=>Object.assign(s,{isWh:s.ti===wh,ex:ex.has(s.ti),rc:rcS.get(s.ti)||0,thru:thruOf(s.sold,s.on),cover:covOf2(s.on,s.sold)}));let brSold=0;stL.forEach(s=>{if(!s.isWh&&!s.ex)brSold+=Math.max(0,s.sold)});
 stL.forEach(s=>{s.share=!s.isWh&&!s.ex&&brSold>0?Math.max(0,s.sold)/brSold:null;s.st=s.isWh?"wh":s.on<=0&&s.sold>0?"out":s.sold<=0?(s.on>0?"idle":"none"):s.cover!=null&&s.cover<14?"low":s.cover!=null&&s.cover>365?"over":s.cover!=null&&s.cover>150?"slow":"ok"});
 stL.sort((p,r)=>(p.isWh?1:0)-(r.isWh?1:0)||r.sold-p.sold||r.on-p.on||(D.st[p.ti]<D.st[r.ti]?-1:1));
 const codes=[...K.values()].filter(c=>c.on!==0||c.sold!==0||c.wh!==0).sort((p,r)=>r.sold-p.sold||r.on-p.on||(p.code<r.code?-1:1));
 // تصنيف ABC: أ = الأكواد التي تصنع أول 80% من المبيعات، ب = حتى 95%، ج = الباقي، د = بلا مبيعات
 let tot=0,cum=0;codes.forEach(c=>{tot+=Math.max(0,c.sold)});const abc={A:{n:0,sold:0,on:0,wh:0},B:{n:0,sold:0,on:0,wh:0},C:{n:0,sold:0,on:0,wh:0},D:{n:0,sold:0,on:0,wh:0}};
 codes.forEach(c=>{c.abc=c.sold<=0||tot<=0?"D":cum<tot*0.8-1e-9?"A":cum<tot*0.95-1e-9?"B":"C";cum+=Math.max(0,c.sold);c.share=tot>0?Math.max(0,c.sold)/tot:null;c.cum=tot>0?cum/tot:null;c.rc=rcC.get(c.code)||0;c.thru=thruOf(c.sold,c.on);c.cover=covOf2(c.on,c.sold);
  c.v=itemVerdict({sold:c.sold,on:c.on,wh:fs===undefined?c.wh:c.on,rate:rateOf(c.sold),cover:c.cover},AL);const a=abc[c.abc];a.n++;a.sold+=c.sold;a.on+=c.on;a.wh+=c.wh});
 PR.forEach(p=>{if(p.sold>0&&(fs===undefined?isBr(p.ti):p.ti===fs)){const c=K.get(D.k[p.ki][0]);if(c&&c.abc==="A"){av.aSell++;if(p.on>0)av.aInn++}}});// توفر أصناف الفئة «أ»
 // صحة الرصيد بالقطع: كل كود (أو كل لون ومقاس لكود واحد) في خانة واحدة حسب كم يوماً يكفي رصيده
 const hl={neg:{n:0,pcs:0},low:{n:0,pcs:0},ok:{n:0,pcs:0},slow:{n:0,pcs:0},over:{n:0,pcs:0},dead:{n:0,pcs:0}};let hPcs=0;
 (one?[...SK.values()]:codes).forEach(u=>{if(u.on<=0){if(u.sold>0)hl.neg.n++;return}const c=covOf2(u.on,u.sold),h=u.sold<=0?hl.dead:c==null?hl.ok:c<AL?hl.low:c>365?hl.over:c>150?hl.slow:hl.ok;h.n++;h.pcs+=u.on;hPcs+=u.on});
 const curve=m=>{const A=[...m.values()].filter(x=>x.on!==0||x.sold!==0),ts=A.reduce((s,x)=>s+Math.max(0,x.sold),0),to=A.reduce((s,x)=>s+Math.max(0,x.on),0);A.forEach(x=>{x.ss=ts>0?Math.max(0,x.sold)/ts:0;x.os=to>0?Math.max(0,x.on)/to:0;x.gap=x.ss-x.os});return A};
 const sizes=curve(Z).sort((p,r)=>zk(p.k)-zk(r.k)||(p.k<r.k?-1:p.k>r.k?1:0)),colors=curve(L).sort((p,r)=>r.sold-p.sold||r.on-p.on||(p.k<r.k?-1:1));
 const skus=[...SK.values()].filter(u=>u.on!==0||u.sold!==0||u.wh!==0).map(u=>Object.assign(u,{cover:covOf2(u.on,u.sold),thru:thruOf(u.sold,u.on)})).sort((p,r)=>cmpK(D.k[p.ki],D.k[r.ki]));
 // القرارات: النواقص والتحويلات والراكد والشراء من دوالها، مقصورة على النطاق
 const q=one?o.code:"",SH=shortages(D,C,{q,store:o.store,vendor:o.vendor,period:o.period,days:o.days,sold:1}).filter(l=>hit(l.ki)&&okB(l.ti)),TR=transfers(D,C,{q,vendor:o.vendor,period:o.period,days:o.days}).rows.filter(l=>hit(l.ki)&&okB(l.src)&&okB(l.dst)&&(fs===undefined||l.src===fs||l.dst===fs)),ST=stale(D,C,{q,store:o.store,vendor:o.vendor,period:o.period}).filter(l=>hit(l.ki));
 const gv=SH.filter(l=>l.give>0),give=new Map(),tin=new Map(),tout=new Map(),idl=new Map(),un=new Map(),add=(m,k,v)=>m.set(k,(m.get(k)||0)+v);let unmet=0;
 gv.forEach(l=>add(give,l.ti,l.give));SH.forEach(l=>{const u=Math.max(0,l.need-l.give);if(u>0){unmet+=u;add(un,l.ti,u)}});TR.forEach(l=>{add(tin,l.dst,l.n);add(tout,l.src,l.n)});ST.forEach(l=>add(idl,l.ti,l.on));
 stL.forEach(s=>{s.give=give.get(s.ti)||0;s.tin=tin.get(s.ti)||0;s.tout=tout.get(s.ti)||0;s.idle=idl.get(s.ti)||0});
 const RO=fs===undefined?reorder(D,C,{period:o.period,days:days||1,horizon:o.horizon,alert:o.alert,q,vendor:o.vendor}):null,buy=[];let buyQ=0;
 if(RO)RO.rows.forEach(r=>{let n=0;r.vars.forEach(v=>{if(hit(v.ki))n+=v.qty});if(n>0&&(!one||r.code===o.code)){buy.push({code:r.code,vi:r.vi,wh:r.wh,on:r.on,sold:r.sold,cover:r.cover,qty:n});buyQ+=n}});
 const sc=new Map();ST.forEach(l=>{const x=D.k[l.ki];const e=g(sc,x[0],()=>({code:x[0],vi:x[3],pcs:0,st:new Set()}));e.pcs+=l.on;e.st.add(l.ti)});
 const nc=new Map();gv.forEach(l=>{const x=D.k[l.ki];const e=g(nc,x[0],()=>({code:x[0],pcs:0,st:new Set()}));e.pcs+=l.give;e.st.add(l.ti)});
 const oc=new Map();out.forEach(l=>{const x=D.k[l.ki];const e=g(oc,x[0],()=>({code:x[0],vi:x[3],n:0,sold:0,wh:0,st:new Set(),ks:new Set()}));e.n++;e.sold+=l.sold;e.st.add(l.ti);if(!e.ks.has(l.ki)){e.ks.add(l.ki);e.wh+=Math.max(0,l.wh)}});
 const srt=(m,f)=>[...m.values()].map(e=>{e.nst=e.st.size;delete e.st;delete e.ks;return e}).sort((p,r)=>r[f]-p[f]||(p.code<r.code?-1:1));
 const rate=rateOf(sold),cover=covOf2(on,sold),brR=stL.filter(s=>!s.isWh&&!s.ex),idlePcs=ST.reduce((s,l)=>s+l.on,0);
 return {fs,isWh:fs!==undefined&&fs===wh,on,wh:whOn,br:on-whOn,sold,all,share:all>0?sold/all:null,rc:D.hasRc&&fv===-2?rc:null,neg,negN,days,rate,cover,thru:thruOf(sold,on),turn:on>0&&rate>0?rate*365/on:null,
  nCodes:codes.length,nSold:codes.filter(c=>c.sold>0).length,nSku:skus.length,skuIn:skus.filter(u=>u.on>0).length,av,out:out.sort((p,r)=>r.sold-p.sold||p.ki-r.ki||p.ti-r.ti),outC:srt(oc,"sold"),
  stores:stL,nSell:brR.filter(s=>s.sold>0).length,nHold:brR.filter(s=>s.on>0).length,nOut:brR.filter(s=>s.st==="out").length,codes,abc,hl,hPcs,sizes,colors,skus,vendors:[...VV.values()].filter(v=>v.on!==0||v.sold!==0).sort((p,r)=>r.sold-p.sold||r.on-p.on),
  verdict:itemVerdict({sold,on,wh:fs===undefined?whOn:on,rate,cover},AL),noWh:codes.filter(c=>c.sold>0&&c.wh<=0).length,
  send:{pcs:gv.reduce((s,l)=>s+l.give,0),lines:gv.length,br:give.size,codes:srt(nc,"pcs")},need:{n:SH.length,pcs:SH.reduce((s,l)=>s+l.need,0)},unmet:{pcs:unmet,br:un.size},
  tr:{pcs:TR.reduce((s,l)=>s+l.n,0),lines:TR.length,rows:TR},idle:{pcs:idlePcs,n:ST.length,br:idl.size,codes:srt(sc,"pcs")},buy:{qty:buyQ,rows:buy,H:RO?RO.H:60,AL}};
}
/* الحركة اليومية للنطاق من ملفات التاريخ والمشتريات المحمّلة: مبيعات كل شهر (صافي وإجمالي ومرتجع) ومشترياته، ومشتريات كل كود وكل يوم استلام.
   المبيعات بمورد السطر (كباقي البطاقات)، والمشتريات = استلام المستودع في الأيام المغطّاة (wh, okDay) ولا تُحسب لفرع */
// (v329) متوسط الشهر من الشهور المكتملة فقط، من أول شهر فيه بيع. ms=[{ym,sold}] كل شهور المدى، full(ym)=مكتمل في ملفات التاريخ
export function avgMonths(ms,full){
 const i=ms.findIndex(m=>m.sold>0);if(i<0)return null;const L=ms.slice(i),ok=L.filter(m=>full(m.ym)),part=L.filter(m=>!full(m.ym)).map(m=>m.ym);if(!ok.length)return {n:0,part};
 let tot=0,days=0;ok.forEach(m=>{tot+=m.sold;days+=dim(m.ym)});const s=ok.slice().sort((p,r)=>r.sold-p.sold);
 return {n:ok.length,tot,days,m:tot/ok.length,d:tot/days,w:tot/days*7,hi:s[0],lo:s[s.length-1],from:ok[0].ym,to:ok[ok.length-1].ym,part};
}
export function stkFlow(D,C,o){
 o=o||{};const fs=o.store?D.sti.get(o.store):undefined,fv=o.vendor?D.vn.indexOf(o.vendor):-2,fw=D.sti.get(o.wh),hit=stkHit(D,o);if((o.store&&fs===undefined)||(o.vendor&&fv<0))return null;
 let vm=null;if(fv!==-2){vm=new Map();for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(a)for(let j=0;j<a.length;j+=4)if(!vm.has(ki*1000+a[j]))vm.set(ki*1000+a[j],a[j+3])}}
 const M={},byDay={},buyC=new Map(),buyD=new Map();let sold=0,gross=0,ret=0,buy=0,buyRet=0;const mk=ym=>M[ym]||(M[ym]={ym,sold:0,gross:0,ret:0,buy:0}),sd=new Set();
 for(const ym in D.d){if(ym+"-31"<o.from||ym+"-01">o.to)continue;const r=D.d[ym];for(let i=0;i<r.length;i+=5){const ki=r[i],ti=r[i+1],n=r[i+3],v=r[i+4];if(!n&&!v)continue;if(!hit(ki))continue;const d=ymd(ym,r[i+2]);if(d<o.from||d>o.to)continue;
  if(n&&(fs===undefined||ti===fs)&&(!vm||(vm.has(ki*1000+ti)?vm.get(ki*1000+ti):D.k[ki][3])===fv)){const m=mk(ym);sold+=n;m.sold+=n;byDay[d]=(byDay[d]||0)+n;if(n>0){gross+=n;m.gross+=n;sd.add(d)}else{ret-=n;m.ret-=n}}
  if(v&&fs===undefined&&ti===fw&&(!vm||D.k[ki][3]===fv)&&(!o.okDay||o.okDay(ym,r[i+2]))){mk(ym).buy+=v;buy+=v;if(v<0)buyRet-=v;const c=D.k[ki][0];let e=buyC.get(c);if(!e){e={code:c,vi:D.k[ki][3],q:0,ds:new Set(),first:"",last:""};buyC.set(c,e)}e.q+=v;if(v>0){e.ds.add(d);if(!e.first||d<e.first)e.first=d;if(d>e.last)e.last=d}const b=buyD.get(d)||{d,q:0,p:0};b.q+=v;if(v>0)b.p+=v;buyD.set(d,b)}}}
 const bd=[...buyD.values()].sort((p,r)=>p.d<r.d?1:-1);
 return {months:Object.keys(M).sort().map(k=>M[k]),byDay,sold,gross,ret,days:sd.size,buy,buyRet,buyDays:bd,times:bd.filter(x=>x.p>0).length,buyLast:bd.filter(x=>x.p>0).map(x=>x.d)[0]||"",buyC:[...buyC.values()].map(e=>{e.times=e.ds.size;delete e.ds;return e}).sort((p,r)=>r.q-p.q)};
}

/* ---- (v326) 🕰 تاريخ المخزون: لقطة ملخصة ليوم ملف الكميات. كل رقم من stkReport للشركة كلها (نفس أرقام «تقرير المخزون») ----
   stkh/y2026 = {v,d:[{d يوم البيانات, at وقت رفع الملف, f بداية مبيعات الملف, n عدد الأيام, t أرقام الشركة, s {فرع:[رصيد، مبيعات السنة، أصناف بيعت، لها رصيد، راكد]}, v {مورد:[رصيد، مبيعات السنة]}}]}
   stkh/m2026-11 = {v,days:[يوم], c:{كود:[[رصيد لكل يوم],[المستودع],[مبيعات السنة]]}} */
export function histSnap(D,C,o){
 const R=stkReport(D,C,{days:o.days});if(!R)return null;const h=R.hl,s={},v={},c={};
 R.stores.forEach(x=>{if(x.on||x.sold)s[D.st[x.ti]]=[x.on,x.sold,x.sell,x.inn,x.idle]});R.vendors.forEach(x=>{const n=x.vi>=0?D.vn[x.vi]:"";if(n)v[n]=[x.on,x.sold]});R.codes.forEach(x=>{c[x.code]=[x.on,x.wh,x.sold]});
 return {row:{d:o.day,at:N(o.at),f:o.from||"",n:N(o.days),t:{on:R.on,wh:R.wh,br:R.br,sold:R.sold,sell:R.av.sell,inn:R.av.inn,as:R.av.aSell,ai:R.av.aInn,idle:R.idle.pcs,low:h.low.pcs,ok:h.ok.pcs,slow:h.slow.pcs,over:h.over.pcs,dead:h.dead.pcs,nowh:R.noWh,neg:R.negN,nc:R.nCodes},s,v},codes:c};
}
// يضيف لقطة اليوم (أو يستبدلها لو رُفع ملف أحدث لنفس اليوم). لا يمسّ أي يوم آخر
export function histPut(doc,row){const L=doc&&Array.isArray(doc.d)?doc.d.filter(x=>x&&x.d!==row.d):[];L.push(row);L.sort((a,b)=>a.d<b.d?-1:1);return {v:1,d:L}}
export function histPutC(doc,day,codes){
 const days=doc&&Array.isArray(doc.days)?doc.days.slice():[],c={};let i=days.indexOf(day),ins=false;if(i<0){ins=true;i=0;while(i<days.length&&days[i]<day)i++;days.splice(i,0,day)}
 const zero=()=>days.map(()=>0);if(doc&&doc.c)for(const k in doc.c){c[k]=doc.c[k].map(a=>{const b=a.slice();if(ins)b.splice(i,0,0);else b[i]=0;return b})}
 for(const k in codes){const e=c[k]||(c[k]=[zero(),zero(),zero()]);for(let j=0;j<3;j++)e[j][i]=codes[k][j]}
 for(const k in c)if(!c[k].some(a=>a.some(x=>x)))delete c[k];
 return {v:1,days,c};
}
// لو كبر مستند السنة: ما قبل آخر 120 يوماً يبقى منه آخر لقطة في كل أسبوع
export function histThin(doc){const L=doc.d,last=L.length?L[L.length-1].d:"",lim=last?new Date(new Date(last+"T12:00:00").getTime()-120*864e5).toISOString().slice(0,10):"",wk=d=>Math.floor((new Date(d+"T12:00:00").getTime()/864e5+4)/7),keep=new Map();L.forEach(x=>keep.set(x.d>lim?x.d:"w"+wk(x.d),x));return {v:1,d:[...keep.values()].sort((a,b)=>a.d<b.d?-1:1)}}
// صفوف النطاق من الملخص: الشركة، أو فرع، أو مورد
export function histRows(days,o){
 return (days||[]).map(x=>{if(o.store){const e=x.s&&x.s[o.store];return e?{d:x.d,f:x.f,on:e[0],sold:e[1],sell:e[2],inn:e[3],idle:e[4]}:null}
  if(o.vendor){const e=x.v&&x.v[o.vendor];return e?{d:x.d,f:x.f,on:e[0],sold:e[1]}:null}
  const t=x.t;return t?{d:x.d,f:x.f,on:t.on,wh:t.wh,sold:t.sold,sell:t.as||t.sell,inn:t.as?t.ai:t.inn,idle:t.idle,slow:t.slow+t.over+t.dead}:null}).filter(Boolean);
}
// صفوف مجموعة أكواد من مستندات الشهور (fOf: بداية مبيعات ملف ذلك اليوم)
export function histRowsC(docs,test,fOf){
 const out=[];for(const doc of docs||[]){if(!doc||!doc.days)continue;const S0=doc.days.map(d=>({d,f:fOf(d),on:0,wh:0,sold:0}));for(const k in doc.c){if(!test(k))continue;const e=doc.c[k];for(let i=0;i<S0.length;i++){S0[i].on+=N(e[0][i]);S0[i].wh+=N(e[1][i]);S0[i].sold+=N(e[2][i])}}S0.forEach(x=>out.push(x))}
 return out.sort((a,b)=>a.d<b.d?-1:1);
}
/* الأرقام الفعلية من اللقطات: مبيعات ما بين كل لقطتين (فرق مبيعات السنة لو بدايتهما واحدة)، متوسط الرصيد الموزون بالأيام، والدوران الفعلي (لو المدة 28 يوماً فأكثر وكل الفترات معروفة) */
export function histStats(rows){
 const dn=d=>Math.round(new Date(d+"T12:00:00").getTime()/864e5),L=(rows||[]).map((r,i)=>{const p=i?rows[i-1]:null;return Object.assign({},r,{gap:p?dn(r.d)-dn(p.d):0,flow:p&&p.f&&p.f===r.f?r.sold-p.sold:null})});
 if(L.length<2)return {L,n:L.length,span:0,avg:null,flow:null,turn:null,ref:null};
 let area=0,flow=0,known=true;for(let i=1;i<L.length;i++){area+=(Math.max(0,L[i].on)+Math.max(0,L[i-1].on))/2*L[i].gap;if(L[i].flow==null)known=false;else flow+=L[i].flow}
 const span=dn(L[L.length-1].d)-dn(L[0].d),avg=span>0?area/span:null,last=dn(L[L.length-1].d);let ref=null;for(const x of L){const g=last-dn(x.d);if(g>=25&&g<=45)ref=x}
 return {L,n:L.length,span,avg,flow:known?flow:null,turn:known&&span>=28&&avg>0?flow/avg*365/span:null,ref:ref};
}
// للعرض: كل اللقطات لو 14 أو أقل، وإلا آخر لقطة في كل أسبوع، وإلا آخر لقطة في كل شهر
export function histPick(L,max){const m=max||14;if(L.length<=m)return L.slice();const by=f=>{const M=new Map();L.forEach(x=>M.set(f(x.d),x));return [...M.values()]},w=by(d=>Math.floor((new Date(d+"T12:00:00").getTime()/864e5+4)/7));if(w.length<=m)return w;const mo=by(d=>d.slice(0,7));return mo.slice(-m)}

/* ---- (v174) فهم السؤال: قواعد ثابتة، لا تخمين. ما لم يُفهم يُعاد في unk، وما يحتمل أكثر من معنى في amb ---- */
const arDig=s=>s.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776));
export const normAr=s=>arDig(String(s==null?"":s)).toLowerCase().replace(/[ً-ْـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي");
// كلمة بلا «ال» وحروف الجر الملتصقة (بالملقا، للملقا، والملقا ← ملقا)
const bare=w=>w.length>=5?w.replace(/^لل/,"").replace(/^[وفبلك]?ال/,""):w;
const wkey=s=>normAr(s).split(/[\s\-_]+/).filter(Boolean).map(bare).join(" ");
// أسماء عربية معروفة لمخازن التقرير (بأول 3 أرقام من اسم المخزن). ما يضيفه المستخدم من «القواعد» يغلبها
export const ALIAS={"000":["السيرفر","سيرفر"],"001":["المستودع","مستودع","المخزن الرئيسي","warehouse"],"002":["الباحه"],"003":["الملقا","الملقي"],"004":["غرناطه"],"005":["المدار"],"006":["الملك عبدالله","الملك عبد الله","طريق الملك عبدالله"],"007":["الربيع"],"008":["الازدهار"],
 "009":["ظهره لبن","لبن"],"010":["الروابي"],"011":["السعاده","الصدي"],"012":["بارك","بارك افينو","بارك افنيو","بارك افينيو","بارك ايفينيو","park","park avenue"],"013":["ابها"],"014":["رافال"],"015":["اونلاين","اون لاين","المتجر الالكتروني"],"016":["ايفنت 1","ايفنت1"],"017":["القصيم"],"018":["قطر"],"019":["العقيق"],"020":["ايفنت 2","ايفنت2"],
 "021":["الحمدانيه"],"022":["حفر الباطن"],"023":["الاحساء","الاحسا","الحسا"],"024":["السامر","جده"],"025":["ايفنت 3","ايفنت3"],"026":["ايفنت 4","ايفنت4"],"027":["حايل"],"028":["خميس مشيط","خميس"],"029":["الاجاويد"],"030":["تبوك"],"031":["الخبر"],"032":["جيزان","جازان"],"033":["السويدي"],"034":["دارين مول","دارين"]};
let ATT=null;// (v210) جدول المقاسات وكلمات الألوان من الملف
const attrTable=K=>{if(ATT&&ATT.K===K)return ATT;const sz=new Map(),cw=new Map();for(const x of K){const z=String(x[2]||"").trim();if(z){const k=normAr(z).replace(/\s+/g,"");if(!sz.has(k))sz.set(k,z)}
  const c=String(x[1]||"").trim();if(c)normAr(c).split(/[^a-z\u0621-\u064A]+/).forEach(wd=>{if(wd.length<3)return;let a=cw.get(wd);if(!a){a=[];cw.set(wd,a)}if(a.indexOf(c)<0)a.push(c)})}
 ATT={K,sz,cw};return ATT};
const CLW=new Set(["لون","اللون","بلون","باللون","الوان","الالوان","color","colour"]);
const ARCOL={"سوداء":["black"],"سودا":["black"],"بيضاء":["white"],"بيضا":["white"],"زرقاء":["blue"],"زرقا":["blue"],"خضراء":["green"],"خضرا":["green"],"حمراء":["red"],"حمرا":["red"],"صفراء":["yellow"],"صفرا":["yellow"],"اسود":["black"],"بني":["brown"],"ازرق":["blue"],"اخضر":["green"],"رمادي":["grey","gray"],"رصاصي":["grey","gray"],"ابيض":["white"],"بيج":["beige","beig"],"جملي":["camel"],"كحلي":["navy"],"زيتي":["olive"],"خاكي":["khaki","kakhi","kahki"],"احمر":["red"],"اصفر":["yellow"],"وردي":["pink"],"عنابي":["bordo"],"هافان":["havan"],"بلاك":["black"],"براون":["brown"],"وايت":["white"],"جراي":["grey","gray"],"قراي":["grey","gray"],"نيفي":["navy"],"كاميل":["camel"],"بلو":["blue"],"جرين":["green"],"كوفي":["coffee"],"قهوي":["coffee"]};
const MONN={};Object.keys(MON).forEach(k=>{MONN[normAr(k)]=MON[k]});
const SKA={"ب":"b","ت":"t","ث":"t","ج":"j","خ":"k","د":"d","ذ":"d","ر":"r","ز":"z","س":"s","ش":"s","ص":"s","ض":"d","ط":"t","ظ":"z","غ":"g","ف":"f","ق":"k","ك":"k","ل":"l","م":"m","ن":"n"};
const skAr=w=>{let o="";for(const c of w)o+=SKA[c]||"";return o.replace(/(.)\1+/g,"$1")};
const skLa=w=>w.toLowerCase().replace(/kh/g,"k").replace(/gh/g,"g").replace(/sh/g,"s").replace(/th/g,"t").replace(/[^a-z]/g,"").replace(/[aeiouyh]/g,"").replace(/[qc]/g,"k").replace(/(.)\1+/g,"$1");
const GEN=new Set(["el","al","z","the"]),GEN1=new Set(["city","mall","plaza","branch","store","shop","king","jed"]);// كلمات عامة لا تدل وحدها على مخزن
let ASKC=null;// جدول العبارات ← المخازن (يُبنى مرة لكل قائمة مخازن وأسماء مضافة)
function askTable(ctx){
 const sig=ctx.stores.join("|")+"#"+(ctx.alias||[]).map(a=>a.k+">"+a.s).join("|");if(ASKC&&ASKC.sig===sig)return ASKC;
 const ph=new Map(),pre=new Map(),sk=new Map(),add=(k,s)=>{if(!k)return;let a=ph.get(k);if(!a){a=[];ph.set(k,a)}if(a.indexOf(s)<0)a.push(s)};
 for(const s of ctx.stores){const m=/^(\d{3})\s*-\s*(.+)$/.exec(s),nm=normAr(m?m[2]:s).replace(/[^a-z0-9؀-ۿ]+/g," ").trim(),ws=nm.split(" ").filter(Boolean);
  if(m)pre.set(m[1],s);const core=ws.filter(w=>!GEN.has(w));if(ws.length>1)add(ws.join(" "),s);if(core.length>1)add(core.join(" "),s);
  for(const w of core){if(GEN1.has(w))continue;if(w.length>=3)add(w,s);const b=w.replace(/\d+$/,"");if(b!==w&&b.length>=3&&!GEN1.has(b))add(b,s)}
  const k=skLa(core.join(""));if(k.length>=3){let a=sk.get(k);if(!a){a=[];sk.set(k,a)}a.push(s)}for(const w of core){const k2=skLa(w);if(k2.length>=3&&k2!==k){let a=sk.get(k2);if(!a){a=[];sk.set(k2,a)}if(a.indexOf(s)<0)a.push(s)}}
  if(m&&ALIAS[m[1]])for(const al of ALIAS[m[1]])add(wkey(al),s)}
 // «ايفنت» وحدها = كل مخازن الإيفنت (يُسأل المستخدم أيها)
 const ev=ctx.stores.filter(s=>/event/i.test(s));ev.forEach(s=>add("ايفنت",s));ev.forEach(s=>add("الايفنت",s));
 const cust=new Map();for(const a of ctx.alias||[]){if(a&&a.k&&a.s&&ctx.stores.indexOf(a.s)>=0)cust.set(wkey(a.k),[a.s])}
 cust.forEach((v,k)=>ph.set(k,v));
 let mx=1;ph.forEach((v,k)=>{const n=k.split(" ").length;if(n>mx)mx=n});
 // اسم المخزن كاملاً كما في التقرير («003-EL MALQA»): كلماته المتتالية
 const full=ctx.stores.map(s=>({s,w:normAr(s).split(/\s+/).filter(Boolean)})).sort((p,r)=>r.w.length-p.w.length);
 ASKC={sig,ph,pre,sk,mx,full};return ASKC;
}
const STW=new Set(["برع","فرع","الفرع","بفرع","لفرع","محل","المحل","مخزن","المخزن","معرض","branch","store","shop"]),CDW=new Set(["كود","الكود","صنف","الصنف","موديل","الموديل","code","item","model","sku"]),SZW=new Set(["مقاس","المقاس","مقاسات","المقاسات","بمقاس","لمقاس","قياس","نمره","سايز","السايز","size"]);
const UNITS={"يوم":1,"ايام":1,"يوما":1,"day":1,"days":1,"اسبوع":7,"اسابيع":7,"week":7,"weeks":7,"شهر":30,"شهور":30,"اشهر":30,"month":30,"months":30},DUAL={"يومين":2,"اسبوعين":14,"شهرين":60};
// حشو الأسئلة بالعربية (بعد توحيد الحروف): لا يُسأل المستخدم عن معناه
const ARFILL=new Set("يوجد توجد يتواجد تتواجد متواجد متواجده موجودين منتج المنتج منتجات المنتجات بالمنتجات سلع السلع احتاج محتاج نحتاج محتاجين معرفه لمعرفه بدايه البدايه البضاعه بضاعه البضائع كيف معدل لشهر بشهر بكميات بكميه كميات بمبيعاته بمبيعاتهم اعملي اعمل اعملى اعمللي سوي سويلي جهز جهزلي طلع طلعلي اطبع اطبعلي احترافي مفصل تفصيلي كامل شامل بمبيعات لمبيعات ينطبع للطباعه طباعه معين معينه بدون اخري الاخري باقي الباقي غيرها غيره كام كم وكام وكم باع باعت بيع بيعت اتباع اتباعت مباع مبيعات مبيعاته مبيعاتها مبيعا عنده عندها عندنا عندهم وعنده رصيد رصيده رصيدها رصيدا موجود متوفر متاح من في الي علي عن مع هل ايه ايش وش ما ماذا هو هي ده دي دا هذا هذه اللي الذي التي عايز عاوز اريد ابغي ابي اعرف اشوف شوف شوفلي وريني هات هاتلي قولي قلي كل منه منها فيه فيها بتاع بتاعه بتاعت سمحت ممكن طيب قطعه قطع حبه حبات عدد كميه كميات اجمالي مجموع لون الوان خلال فتره يوم ايام اسبوع شهر سنه بين حتي لحد الان دلوقتي حاليا كمان وكمان بس فقط ايضا تم قد كان كانت يكون نفس واحد منهم لنا لها عليه عليها اللى هناك هنا جدا اوي قوي حاجه شي شيء بقي يعني مثلا اذا لما عند الفتره المده وصل وصلت نزل نزلت دخل دخلت خرج طلع طلعت اجيب جيب جبلي عرفني اعطني اعطيني وريني خليني ابغا تبع حق حقه مال ماله استلم استلمت استلموا استلام مستلم وارد حلل حللي تحليل اعلي اقل اكثر اكتر ترتيب رتب رتبلي قارن مقارنه مقابل مين فين وين اين بيتباع يتباع تتباع بتتباع بيبيع بتبيع يبيع تبيع بيبيعوا بيتبيع قد اد قداش اصناف الاصناف بالاصناف الموديلات موديلات كله كلها جميع احذيه الاحذيه بالاحذيه حذاء الحذاء جزم نسبه النسبه بنسبه نصيب مخزون المخزون للكود بالكود للصنف بالصنف الاكواد بالاكواد".split(" "));
const ENSTOP=new Set(["the","in","of","at","for","from","to","and","how","many","much","sold","sales","sale","stock","has","have","did","does","on","hand","qty","quantity","last","this","year","since","until","till","show","me","what","is","was","by","with","between","received","receive","inventory"]);
/* (v180) نوع السؤال: ترتيب «أكثر/أقل»، «مين عنده»، المقارنة، والمورد */
const RK_D=new Set(["انجح","الانجح","احسن","الاحسن","اقوي","الاقوي","اشطر","اكتر","اكثر","الاكتر","الاكثر","اعلي","الاعلي","افضل","الافضل","اكبر","الاكبر","ترتيب","رتب","رتبلي","top","most","best","highest","rank","ranking"]),RK_A=new Set(["افشل","الافشل","اسوء","الاسوء","اقل","الاقل","اضعف","الاضعف","اسوا","الاسوا","اصغر","least","lowest","worst","bottom"]);
const ENT_P={"اكواد":"code","الاكواد":"code","اكوار":"code","الاكوار":"code","كودات":"code","اصناف":"code","الاصناف":"code","موديلات":"code","الموديلات":"code","منتجات":"code","المنتجات":"code","سلع":"code","السلع":"code","codes":"code","items":"code","products":"code","models":"code","skus":"code","فروع":"store","الفروع":"store","محلات":"store","المحلات":"store","معارض":"store","المعارض":"store","branches":"store","stores":"store","shops":"store","موردين":"vendor","الموردين":"vendor","vendors":"vendor","suppliers":"vendor","الوان":"color","الالوان":"color","colors":"color","colours":"color","مقاسات":"size","المقاسات":"size","sizes":"size"};
const ENT_S={"كود":"code","الكود":"code","صنف":"code","الصنف":"code","موديل":"code","منتج":"code","المنتج":"code","code":"code","item":"code","product":"code","فرع":"store","الفرع":"store","محل":"store","معرض":"store","branch":"store","store":"store","shop":"store","مورد":"vendor","المورد":"vendor","vendor":"vendor","supplier":"vendor","لون":"color","اللون":"color","color":"color","colour":"color","مقاس":"size","المقاس":"size","size":"size"};
const MS_SOLD=new Set(["بعنا","بعناه","بعناها","بيعنا","بعتوا","بعتو","مبيعا","مبيعات","المبيعات","بالمبيعات","بيعا","بيع","مبيع","باع","باعو","باعوا","اتباع","اتباعت","sold","selling","sales","seller","sellers"]),MS_ON=new Set(["رصيد","رصيدا","الرصيد","بالرصيد","مخزون","مخزونا","المخزون","عنده","عندها","عندهم","stock","inventory","onhand"]);
const CMPW=new Set(["قارن","قارنلي","قارني","قارنه","مقارنه","المقارنه","بمقارنه","مقابل","بالمقابل","ضد","vs","vs.","versus","compare","comparison","compared"]),WHW=new Set(["مين","فين","وين","اين","where","who"]);
/* (v260) نواقص، مشتريات، وما لا يتحرك */
const NEEDW=new Set(["ناقص","ناقصه","ناقصين","نواقص","النواقص","نقص","النقص","ينقص","تنقص","shortage","shortages","missing","short"]),BUYW=new Set(["اشترينا","اشتري","اشتريت","اشتروا","اشترت","مشتريات","المشتريات","مشترياتنا","شراء","الشراء","استوردنا","purchase","purchases","purchased","bought"]);
const NEEDX=new Set(["ينقصه","ينقصها","ينقصهم","تنقصه","تنقصها","ناقصها","ناقصهم"]);
const STLW=new Set(["راكد","راكده","الراكد","الراكده","رواكد","الرواكد","مابيتباعش","ماتباعش","مبيتباعش","مابتتباعش","ميتباعش","واقف","واقفه","stale","dead","idle"]),NEGW=new Set(["مش","مو","مب","غير","ما","لا","مابقاش","not"]),MOVW=new Set(["شغال","شغاله","شغالين","ماشي","ماشيه","ماشيين","بيتباع","يتباع","بتتباع","تتباع","بيتحرك","متحرك","متحركه","بيمشي","moving","selling"]);
const PREW=new Set(["تبدا","يبدا","بتبدا","بيبدا","تبتدي","يبتدي","بتبتدي","بيبتدي","بادئه","بادئته","بدايته","بدايتها","اوله","اولها","starts","start","starting","begin","begins","beginning","prefix"]),PRESK=new Set(["ب","بـ","برقم","رقم","بالرقم","من","with"]);
const MONW=new Set(["بكام","بكم","فلوس","الفلوس","بالفلوس","ريال","الريال","بالريال","ريالات","قيمه","بقيمه","القيمه","مبلغ","بمبلغ","المبلغ","ايراد","الايراد","ايرادات","sar","riyal","riyals","money","revenue","amount","value"]),SHRW=new Set(["مسبه","نسبة","نسبت","نسبته","نسبتها","نسبه","النسبه","بنسبه","نصيب","نصيبه","حصه","حصته","share","percent","percentage"]),CATW=new Set(["الرياضيه","رياضيه","الرياضي","رياضي","الكلاسيك","كلاسيك","الكاجوال","كاجوال","الرسميه","رسميه","sport","sports","casual","classic"]);
const mnyK=a=>!!(a&&a.money&&!a.code&&!a.pre&&!a.vendor&&!(a.vgrp&&a.vgrp.length)&&!(a.zs&&a.zs.length)&&!(a.cls&&a.cls.length)&&!a.need&&!a.buy&&!a.stale&&!a.where&&(!a.rank||!a.rank.by||a.rank.by==="store"));
const AVGW=new Set(["متوسط","المتوسط","بمتوسط","average","avg"]),AVGP={"الشهري":"m","شهري":"m","شهريا":"m","الشهريه":"m","شهريه":"m","monthly":"m","الاسبوعي":"w","اسبوعي":"w","اسبوعيا":"w","الاسبوعيه":"w","اسبوعيه":"w","weekly":"w","اليومي":"d","يومي":"d","يوميا":"d","اليوميه":"d","يوميه":"d","daily":"d"},AVGK=new Set(["c","cs","v","nm","pf","z","s","g"]);// (v329)
const REPW=new Set(["تقرير","التقرير","بتقرير","تقريرا","تقارير","كشف","بكشف","report","reports"]);
const WANTR=/^و?(?:ب?[يت]حتاج(?:ه|ها|هم|و|وا|ون|ونه|ونها|ين)?|(?:ال)?احتياج(?:ات)?(?:ه|ها|هم)?)$/,WANTP=/^(?:محتاج|محتاجه|محتاجين|محتاجها|محتاجينه)$/,WANTB=new Set(["مين","وين","فرع","فروع","الفرع","الفروع","فرعنا","فروعنا","محل","معرض","branch","branches"]),SELLR=/^و?ب?[يت]بيع(?:ه|ها|و|وا|ون|ونه|ونها)?$/;// (v346) «اي فرع يبيع منها ويحتاج»
const TURNW=new Set(["دوران","الدوران","بالدوران","دورانه","turnover"]),AVW=new Set(["يتوفر","تتوفر","يتوافر","تتوافر","بيتوفر","متوافر","متوافره","متوفرين","التوفر","متاح","متاحه","المتاح","متوفر","متوفره","المتوفر","موجود","موجوده","available"]),ONLYW=new Set(["فقط","بس","only"]);
const VMK=new Set(["مورد","المورد","للمورد","لمورد","بمورد","والمورد","vendor","supplier"]);
// كلمات عامة في أسماء الموردين لا تدل وحدها على مورد بعينه
const VGEN=new Set(["مورد","شركه","متنوع","تركي","تركيا","صيني","الصين","اسباني","اسبانيا","اسبانى","محلي","وطني","داخلي","قديم","ملابس","للملابس","مريح","مصنع","ابو","علي","احذيه","الاحذيه","حذاء","الحذاء","جزم","شنط","الشنط","عطور","العطور","شموع","الشموع","اكسسوارات"]);
let VTC=null;
const vsk=w=>bare(w).replace(/^(.{3,})ات$/,"$1").replace(/[اوي]/g,"");// (v293) «شماغات» = «شماغ»: جمع المؤنث يتشال من الطرفين
function vendTable(vs){
 const sig=vs.join("|");if(VTC&&VTC.sig===sig)return VTC;const list=[],cnt=new Map();
 vs.forEach(v=>{if(!v)return;const raw=normAr(v).replace(/[^a-z0-9؀-ۿ]+/g," ").trim().split(" ").filter(Boolean),ws=new Set();raw.forEach(w=>{ws.add(w);ws.add(bare(w))});list.push({v,raw,bw:raw.map(bare),ws});new Set(raw).forEach(w=>cnt.set(w,(cnt.get(w)||0)+1))});
 const uniq=new Map();for(const e of list)for(const w of e.raw){if(cnt.get(w)!==1||w.length<4||VGEN.has(w)||/^\d+$/.test(w)||ARCOL[w]||STW.has(w)||CDW.has(w)||SZW.has(w)||UNITS[w]||ENSTOP.has(w)||MONN[w])continue;uniq.set(w,e.v);const b=bare(w);if(b!==w&&b.length>=4&&!uniq.has(b))uniq.set(b,e.v)}
 // (v260) هيكل الكلمة بلا حروف المد: «شربات» = «شرابات»، فكلمة تطابق أكثر من مورد = مجموعة موردين
 const sk=new Map();for(const e of list){e.sk=new Set();for(const w of e.raw){if(VGEN.has(w)||/^\d+$/.test(w)||ARCOL[w]||STW.has(w))continue;const s=vsk(w);if(s.length<3)continue;e.sk.add(s);let a=sk.get(s);if(!a){a=[];sk.set(s,a)}if(a.indexOf(e.v)<0)a.push(e.v)}}
 VTC={sig,list:list.slice().sort((p,r)=>r.raw.length-p.raw.length),uniq,sk};return VTC;
}
const okDate=(y,m,d)=>y>=2000&&y<=2100&&m>=1&&m<=12&&d>=1&&d<=new Date(y,m,0).getDate();
const ds=(y,m,d)=>y+"-"+p2(m)+"-"+p2(d);
// سؤال حر ← {kind, store, code, cl, z, per:"ytd"|"c", from, to, amb:{store,code,cl}, unk, rc}
// ctx = {stores:[أسماء المخازن], codes:Map(كود←أصنافه), k:[[كود،لون،مقاس]], alias:[{k,s}], today, end (آخر يوم في البيانات), wh}
export function parseAsk(text,ctx){
 const out={kind:"",store:"",code:"",cl:"",z:"",vendor:"",per:"ytd",from:"",to:"",amb:{store:[],code:[],cl:[],vendor:[]},unk:[],rc:false,rank:null,where:false,cmp:null,txt:String(text||"").slice(0,200),pre:"",money:false,share:false,cat:"",report:false,turn:false,av:false,only:false,nm:null,avg:""};
 // (v183) «13038+13040+13037» و«13038,13040»: الزائد يفصل دائماً (لا كود فيه +)، والفاصلة بين رقمين تفصل لو كل جزء كود موجود (وإلا فهي رقم مثل 1,234)
 const isC=s=>ctx.codes.has(s)||ctx.codes.has(s.toUpperCase());
 const t=normAr(out.txt).replace(/((?:^|\s)[وب]?(?:شهر|month)\s+\d{1,2})\s*[-–—\/]+\s*(20\d{2})(?=\s|$)/g,(m,p,y)=>p+" "+y).replace(/(^|\s)[-–—\/]+(20\d{2})(?=\s|$)/g,(m,p,y)=>p+y).replace(/[،؛؟?!()«»"'`:\[\]{}+]|,(?!\d)/g," ").split(/\s+/).map(w=>{if(w.indexOf(",")<0)return w;const p=w.split(",").filter(Boolean);return p.length>1&&p.every(isC)?p.join(" "):w}).join(" ").replace(/(\d)([ء-ي])/g,"$1 $2").replace(/([ء-ي])(\d)/g,"$1 $2").replace(/\s+/g," ").trim();if(!t)return out;// (v260) «13027اعلى» ملتصقة: الرقم والكلمة العربية كلمتان
 out.rc=/استلم|مستلم|استلام|وارد|received|receiv/.test(t);
 const W=t.split(" ").map(w=>/^و./.test(w)&&(STW.has(w.slice(1))||CDW.has(w.slice(1))||VMK.has(w.slice(1)))?w.slice(1):/^[بل]./.test(w)&&CDW.has(w.slice(1))?w.slice(1):w),U=W.map(()=>false),B=W.map(bare),end=ctx.end||ctx.today,ey=+end.slice(0,4),T=askTable(ctx);
 const isNum=w=>/^\d+$/.test(w);
 /* 1) التواريخ */
 const avQ=W.some(w=>AVGW.has(w));for(let i=0;i<W.length;i++){if(AVGW.has(W[i])){out.avg=out.avg||"m";U[i]=true}else if(AVGP[W[i]]){out.avg=AVGP[W[i]];U[i]=true}
  else if(avQ&&/^(ال|بال)(شهر|يوم)$/.test(W[i])&&!/^(ده|دا|الحالي|هذا|الجاري|اللي|الماضي|السابق|الفايت|فات)$/.test(W[i+1]||"")&&W[i-1]!=="هذا"){out.avg=/شهر/.test(W[i])?"m":"d";U[i]=true}}// (v329) «متوسط … الشهري»، «متوسط … في الشهر»
 const dts=[];let lastN=0,ytd=false;
 const dayTok=w=>{let m=/^(20\d{2})-(\d{1,2})-(\d{1,2})$/.exec(w);if(m)return okDate(+m[1],+m[2],+m[3])?ds(+m[1],+m[2],+m[3]):"";
  m=/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2}|\d{4})$/.exec(w);if(m){const y=m[3].length===2?2000+(+m[3]):+m[3];return okDate(y,+m[2],+m[1])?ds(y,+m[2],+m[1]):""}
  m=/^(\d{1,2})\/(\d{1,2})$/.exec(w);if(m){let y=ey;if(!okDate(y,+m[2],+m[1]))return "";if(ds(y,+m[2],+m[1])>ctx.today)y--;return okDate(y,+m[2],+m[1])?ds(y,+m[2],+m[1]):""}return ""};
 const monRange=(mo,y)=>{if(!y){y=ey;if(ds(y,mo,1)>ctx.today)y--}return {from:ds(y,mo,1),to:ds(y,mo,new Date(y,mo,0).getDate())}};
 for(let i=0;i<W.length;i++){if(U[i])continue;const w=W[i],nx=W[i+1]||"",n2=W[i+2]||"",pv=W[i-1]||"";
  if(w==="اخر"||w==="last"||w==="past"||w==="اخير"){if(DUAL[nx]){lastN=DUAL[nx];U[i]=U[i+1]=true;continue}if(isNum(nx)&&UNITS[n2]){lastN=Math.min(3660,(+nx)*UNITS[n2]);U[i]=U[i+1]=U[i+2]=true;continue}if(UNITS[nx]){lastN=UNITS[nx];U[i]=U[i+1]=true;continue}}
  if(DUAL[w]&&(pv==="اخر")){lastN=DUAL[w];U[i]=true;continue}
  const d=dayTok(w);if(d){dts.push({i,from:d,to:d,kind:"d"});U[i]=true;continue}
  if((w==="شهر"||w==="بشهر"||w==="وشهر"||w==="month")&&isNum(nx)&&+nx>=1&&+nx<=12){const y=/^20\d{2}$/.test(n2)?+n2:0;dts.push(Object.assign({i,kind:"m"},monRange(+nx,y)));U[i]=U[i+1]=true;if(y)U[i+2]=true;continue}
  const mw=MONN[w]||(/^[وب][؀-ۿ]{3,}$/.test(w)?MONN[w.slice(1)]:0);// «بأكتوبر»، «وسبتمبر»
  if(mw&&!isNum(w)){const y=/^20\d{2}$/.test(nx)?+nx:0;dts.push(Object.assign({i,kind:"m"},monRange(mw,y)));U[i]=true;if(y)U[i+1]=true;if(pv==="شهر"||pv==="month")U[i-1]=true;continue}
  if(w==="اليوم"||w==="النهارده"||w==="today"){dts.push({i,from:ctx.today,to:ctx.today,kind:"d"});U[i]=true;continue}
  if(w==="امس"||w==="امبارح"||w==="yesterday"){const y=addDays(ctx.today,-1);dts.push({i,from:y,to:y,kind:"d"});U[i]=true;continue}
  if(w==="الشهر"||w==="بالشهر"||w==="والشهر"||w==="للشهر"){const prev=/^(اللي|الماضي|السابق|الفايت|فات)$/.test(nx);U[i]=true;if(/^(ده|دا|الحالي|هذا|الجاري|اللي|الماضي|السابق|الفايت)$/.test(nx))U[i+1]=true;if(nx==="اللي"&&n2==="فات")U[i+2]=true;
   const y0=+end.slice(0,4),m0=+end.slice(5,7);if(prev){const pm=m0===1?12:m0-1,py=m0===1?y0-1:y0;dts.push(Object.assign({i,kind:"m"},monRange(pm,py)))}else dts.push({i,kind:"m",from:ds(y0,m0,1),to:end});continue}
  if((w==="الاسبوع"||w==="بالاسبوع"||w==="للاسبوع"||w==="والاسبوع"||(w==="week"&&pv==="this"))&&!avQ){const prev=/^(اللي|الماضي|السابق|الفايت|فات)$/.test(nx);U[i]=true;if(pv==="هذا"||pv==="this")U[i-1]=true;if(/^(ده|دا|الحالي|هذا|الجاري|اللي|الماضي|السابق|الفايت|فات)$/.test(nx))U[i+1]=true;if(nx==="اللي"&&n2==="فات")U[i+2]=true;
   const s0=addDays(ctx.today,-new Date(ctx.today+"T12:00:00").getDay());dts.push(prev?{i,kind:"w",from:addDays(s0,-7),to:addDays(s0,-1)}:{i,kind:"w",from:s0,to:end>=s0&&end<ctx.today?end:ctx.today});continue}// (v336)
  if(w==="السنه"||w==="سنه"||w==="العام"||w==="ytd"||(w==="year"&&pv==="this")){ytd=true;U[i]=true;continue}}
 if(lastN){out.per="c";out.to=end;out.from=addDays(end,-(lastN-1))}
 else if(dts.length>=2){const a=dts[0],b=dts[1];out.per="c";out.from=a.from<b.from?a.from:b.from;out.to=a.to>b.to?a.to:b.to}
 else if(dts.length===1){const a=dts[0],pv=W[a.i-1]||"";out.per="c";out.from=a.from;out.to=a.to;
  for(let j=a.i-1;j>=0&&j>=a.i-2;j--)if(/^(بدايه|اول)$/.test(W[j])){U[j]=true;if(a.kind==="m"&&end>a.from)out.to=end;break}// (v325)
  if(a.kind==="d"){if(/^(من|منذ|from|since)$/.test(pv))out.to=end>a.from?end:a.from;else if(/^(حتي|لحد|لغايه|الي|to|until|till)$/.test(pv))out.from=a.from.slice(0,4)+"-01-01"}}
 else if(ytd){out.per="ytd";for(let j=1;j<W.length;j++)if((W[j]==="السنه"||W[j]==="العام")&&W[j-1]==="اول")U[j-1]=true}
 if(out.per==="c"&&out.to>end&&out.from<=end&&dts.every(d=>d.kind==="m"))out.to=end;// شهر لم يكتمل: حتى آخر يوم في البيانات
 /* 1ب) (v180) نوع السؤال: «أكثر/أقل» (ترتيب)، «قارن/مقابل»، «مين عنده/فين» */
 let rk=0,rkI=-1,rkN=0,rkBy="",rkM="",cmpW=false,want="";
 for(let i=0;i<W.length;i++){if(U[i])continue;const w=W[i];
  if(RK_D.has(w)||RK_A.has(w)){if(!rk){rk=RK_A.has(w)?1:-1;rkI=i}U[i]=true}
  else if(CMPW.has(w)){cmpW=true;U[i]=true}
  else if(WHW.has(w)){out.where=true;U[i]=true}
  else if(PREW.has(w)||PREW.has(B[i])){let j=i+1;while(j<W.length&&j<=i+2&&PRESK.has(W[j]))j++;const v=W[j];if(v&&!U[j]&&/^[0-9a-z-]{1,8}$/.test(v)&&/\d/.test(v)){out.pre=v;for(let q=i;q<=j;q++)U[q]=true;if(i>0&&!U[i-1]&&(CDW.has(W[i-1])||ENT_P[W[i-1]]==="code"||W[i-1]==="اللي"))U[i-1]=true;if(i>1&&U[i-1]&&!U[i-2]&&(CDW.has(W[i-2])||ENT_P[W[i-2]]==="code"))U[i-2]=true}}
  else if(REPW.has(w)||REPW.has(B[i])){out.report=true;U[i]=true}
  else if(TURNW.has(w)||TURNW.has(B[i])){out.turn=true;U[i]=true}
  else if(AVW.has(w)||AVW.has(B[i])){out.av=true;U[i]=true}
  else if(ONLYW.has(w)){out.only=true;U[i]=true}
  else if(MONW.has(w)||MONW.has(B[i])){out.money=true;U[i]=true}
  else if(SHRW.has(w)){out.share=true;U[i]=true}
  else if(CATW.has(w)||CATW.has(B[i])){out.cat=w;U[i]=true}
  else if(WANTR.test(w)||(WANTP.test(w.replace(/^و/,""))&&(WANTB.has(W[i-1])||(w[0]==="و"&&i>0)||out.where))){want=want||w;out.need=true;U[i]=true}
  else if(NEEDW.has(w)||NEEDW.has(B[i])||(w[0]==="و"&&(NEEDW.has(w.slice(1))||NEEDX.has(w.slice(1))))||NEEDX.has(w)){out.need=true;U[i]=true}
  else if(BUYW.has(w)||BUYW.has(B[i])||/^[وبل]?(ال)?(مشتري|مشرتي|مشترو|مشترى|مشتراه)/.test(w)){out.buy=true;U[i]=true}
  else if(STLW.has(w)||STLW.has(B[i])){out.stale=true;U[i]=true}
  else if(NEGW.has(w)&&W[i+1]&&MOVW.has(W[i+1])){out.stale=true;U[i]=U[i+1]=true}}
 if(out.need||out.buy||out.stale)out.where=false;// «ناقص فين» = النواقص، لا «مين عنده»
 if(rk){for(const j of [rkI+1,rkI+2,rkI-1]){const w=W[j];if(w&&!U[j]&&/^\d{1,3}$/.test(w)&&+w>=1&&+w<=500){rkN=+w;U[j]=true;break}}
  for(let i=0;i<W.length;i++){if(U[i]||rkBy)continue;const e=ENT_P[W[i]]||(i>rkI&&i<=rkI+3?ENT_S[W[i]]:"");if(e){rkBy=e;U[i]=true}}
  for(let i=0;i<W.length;i++){if(U[i])continue;if(MS_SOLD.has(W[i])){rkM="sold";U[i]=true}else if(MS_ON.has(W[i])){if(!rkM)rkM="on";U[i]=true}}
  out.rank={dir:rk,n:rkN||10,by:rkBy,m:rkM||(out.rc?"rc":"sold")}}// (v191) «أكثر فرع استلم» = ترتيب بالمستلم
 // مقارنة فترتين: «أكتوبر مقابل سبتمبر»، «قارن الشهر ده بالشهر اللي فات»، أو فترة واحدة تُقارن بالتي قبلها مباشرة
 if(cmpW){const cut=x=>({from:x.from,to:x.kind==="m"&&x.to>end&&x.from<=end?end:x.to});let A=null,Bp=null;
  if(dts.length>=2){A=cut(dts[0]);Bp=cut(dts[1]);
   // الشهر الحالي لم يكتمل (حتى آخر يوم في البيانات) ويُقارن بشهر كامل: نفس الأيام منه (1–18 مقابل 1–18)
   const dimOf=s=>new Date(+s.slice(0,4),+s.slice(5,7),0).getDate();
   if(dts[0].kind==="m"&&dts[1].kind==="m"&&+A.to.slice(8,10)<dimOf(A.to)&&A.from.slice(8)==="01"&&Bp.from.slice(8)==="01"&&+Bp.to.slice(8,10)===dimOf(Bp.to)){const y=+Bp.from.slice(0,4),m=+Bp.from.slice(5,7);Bp={from:Bp.from,to:ds(y,m,Math.min(+A.to.slice(8,10),new Date(y,m,0).getDate()))}}}
  if(A&&Bp&&dts[0].kind==="w"&&dts[1].kind==="w"){const dl=x=>Math.round((new Date(x.to+"T12:00:00")-new Date(x.from+"T12:00:00"))/864e5);if(dl(A)<dl(Bp))Bp={from:Bp.from,to:addDays(Bp.from,dl(A))}}
  else if(dts.length===1&&dts[0].kind==="w"&&!lastN){A=cut(dts[0]);Bp={from:addDays(A.from,-7),to:addDays(A.to,-7)}}
  else if(dts.length<2&&(dts.length===1||lastN)){A=lastN?{from:addDays(end,-(lastN-1)),to:end}:cut(dts[0]);
   if(!lastN&&dts[0].kind==="m"){const y=+A.from.slice(0,4),m=+A.from.slice(5,7),py=m===1?y-1:y,pm=m===1?12:m-1,dd=Math.min(+A.to.slice(8,10),new Date(py,pm,0).getDate());Bp={from:ds(py,pm,1),to:ds(py,pm,A.to.slice(0,7)===A.from.slice(0,7)&&+A.to.slice(8,10)===new Date(y,m,0).getDate()?new Date(py,pm,0).getDate():dd)}}
   else{const len=Math.round((new Date(A.to+"T12:00:00")-new Date(A.from+"T12:00:00"))/864e5)+1;Bp={from:addDays(A.from,-len),to:addDays(A.from,-1)}}}
  if(A&&Bp&&A.from<=A.to&&Bp.from<=Bp.to){out.per="c";out.from=A.from;out.to=A.to;out.cmp={a:A,b:Bp}}}
 /* 2) المخازن: أطول عبارة أولاً */
 const lower=new Map();ctx.codes.forEach((v,c)=>{lower.set(String(c).toLowerCase().replace(/\s+/g,""),c)});// الكود بحروف صغيرة وبلا مسافات ← الكود كما في السيستم
 const stores=[],pushSt=a=>{for(const s of a)if(stores.indexOf(s)<0)stores.push(s)},ambSt=[];
 for(const f of T.full)for(let i=0;i+f.w.length<=W.length;i++){let eq=true;for(let j=0;j<f.w.length;j++)if(U[i+j]||W[i+j]!==f.w[j]){eq=false;break}if(!eq)continue;pushSt([f.s]);for(let j=0;j<f.w.length;j++)U[i+j]=true;if(i>0&&STW.has(W[i-1]))U[i-1]=true}
 // «003-» في أول كلمة (اسم مخزن مكتوب ناقصاً): الرقم يكفي
 for(let i=0;i<W.length;i++){if(U[i])continue;const m=/^(\d{3})-[^\d]/.exec(W[i]),s=m?T.pre.get(m[1]):null;if(s&&!lower.has(W[i])){pushSt([s]);U[i]=true}}
 for(let n=Math.min(T.mx,4);n>=1;n--)for(let i=0;i+n<=W.length;i++){let free=true;for(let j=i;j<i+n;j++)if(U[j])free=false;if(!free)continue;
  const k=B.slice(i,i+n).join(" "),k0=W.slice(i,i+n).join(" ");let hit=T.ph.get(k)||T.ph.get(k0);
  if(!hit&&n===1&&W[i].length>=4&&/^[وفبل][؀-ۿ]+$/.test(W[i]))hit=T.ph.get(W[i].slice(1));// بتبوك، لتبوك، وتبوك
  if(!hit)continue;
  if(n===1&&isNum(W[i]))continue;if(n===1&&/^[a-z]+$/.test(W[i])&&ctx.codes.has(W[i].toUpperCase()))continue;
  if(hit.length===1)pushSt(hit);else for(const s of hit)if(ambSt.indexOf(s)<0)ambSt.push(s);for(let j=i;j<i+n;j++)U[j]=true;if(i>0&&STW.has(W[i-1]))U[i-1]=true}
 for(let i=0;i<W.length;i++){if(U[i]||!isNum(W[i])||W[i].length>3)continue;const pv=W[i-1]||"",p=("00"+W[i]).slice(-3),s=T.pre.get(p);if(!s)continue;
  if(STW.has(pv)){pushSt([s]);U[i]=U[i-1]=true}else if(W[i].length===3&&!CDW.has(pv)){if(lower.has(W[i])){if(ambSt.indexOf(s)<0)ambSt.push(s)}else{pushSt([s]);U[i]=true}}}
 // اسم بعد كلمة «فرع» لم يُعرف: اقتراح بالهيكل الصوتي (اقتراح فقط، لا يُعتمد وحده)
 for(let i=1;i<W.length;i++){if(U[i]||U[i-1]||!STW.has(W[i-1])||!/[؀-ۿ]/.test(W[i])||SELLR.test(W[i])||MS_SOLD.has(W[i])||(ARFILL.has(W[i])&&!NEGW.has(W[i])))continue;const k=skAr(B[i]),hit=k.length>=3?T.sk.get(k):null;U[i]=U[i-1]=true;
  if(hit){for(const s of hit)if(ambSt.indexOf(s)<0)ambSt.push(s)}else out.unk.push(W[i])}
 // (v180) فرعان أو أكثر مكتوبان صراحة = مقارنة بينهم (حتى 4)، لا سؤال «أيهما؟»
 if(stores.length){out.store=stores[0];if(stores.length>1&&!out.cmp)out.cmp={st:stores.slice(0,4)}}else if(ambSt.length)out.amb.store=ambSt.slice(0,8);
 if(stores.length&&ambSt.length)for(const s of ambSt)if(out.amb.store.indexOf(s)<0&&s!==out.store){if(!out.amb.store.length)out.amb.store.push(out.store);out.amb.store.push(s)}
 /* 3) الأكواد: مطابقة تامة (حتى 3 كلمات متتالية للأكواد التي فيها مسافات مثل «31001 - T») */
 const codes=[];
 for(let n=3;n>=1;n--)for(let i=0;i+n<=W.length;i++){let free=true;for(let j=i;j<i+n;j++)if(U[j])free=false;if(!free)continue;const c=lower.get(W.slice(i,i+n).join(""))||(n===1&&/^و[0-9a-z]/.test(W[i])?lower.get(W[i].slice(1)):undefined);if(!c)continue;// «و15002»
  if(n>1&&!/\s/.test(c))continue;// ضمّ كلمتين لا يُقبل إلا لكود مكتوب في السيستم بمسافات (فلا يُركَّب كود من رقمين متجاورين)
  if(n===1&&W[i].length<3&&!CDW.has(W[i-1]||""))continue;if(codes.indexOf(c)<0)codes.push(c);for(let j=i;j<i+n;j++)U[j]=true}
 for(let i=0;i<W.length;i++)if(!U[i]&&/^20\d{2}$/.test(W[i])&&!lower.has(W[i]))U[i]=true;// سنة مكتوبة وحدها
 if(!codes.length)for(let i=0;i<W.length;i++){if(U[i]||!isNum(W[i]))continue;const pv=W[i-1]||"";
  if(CDW.has(pv)&&W[i].length<5){const c=lower.get(("00000"+W[i]).slice(-5));if(c){codes.push(c);U[i]=true;continue}}
  if(W[i].length>=3){const sug=[],pad=W[i].length<5?("00000"+W[i]).slice(-5):"";lower.forEach((c,k)=>{if(sug.length<8&&(k.indexOf(W[i])===0||(pad&&k===pad)))sug.push(c)});if(!sug.length&&W[i].length>=5)for(let L2=W[i].length-1;L2>=Math.max(4,W[i].length-2)&&!sug.length;L2--){const p2=W[i].slice(0,L2);lower.forEach((c,k)=>{if(sug.length<8&&k.indexOf(p2)===0)sug.push(c)});if(sug.length)out.near=W[i]}
   if(W[i].length>=5&&(!sug.length||out.near===W[i])){const one=[];lower.forEach((c,k)=>{if(one.length<6&&k.length===W[i].length&&k!==W[i]&&sug.indexOf(c)<0){let d=0;for(let q=0;q<k.length&&d<2;q++)if(k[q]!==W[i][q])d++;if(d===1)one.push(c)}});if(one.length){sug.unshift(...one);sug.length=Math.min(sug.length,8);out.near=W[i]}}
   if(sug.length){out.amb.code=sug;U[i]=true}}}
 if(out.pre){let ok=false;lower.forEach((c,k)=>{if(!ok&&k.indexOf(out.pre)===0)ok=true});if(!ok){out.unk.push(out.pre);out.pre=""}else if(!codes.length)out.amb.code=[]}
 // (v182) كودان أو أكثر = مقارنة أكواد (حتى 15)، إلا لو السؤال مقارنة فترات أو فروع فيُسأل «أي كود؟» كما كان
 if(codes.length){out.code=codes[0];if(codes.length>1){if(!out.cmp){out.cmp={codes:codes.slice(0,15)};out.code=""}else out.amb.code=codes.slice()}}
 /* 3ب) (v180) المورد: بعد كلمة «مورد» تكفي كلمة أو أكثر من اسمه؛ وبلا «مورد» يُقبل اسمه كاملاً أو كلمة لا توجد إلا في اسمه */
 if(ctx.vendors&&ctx.vendors.length){const VT=vendTable(ctx.vendors),has=(e,j)=>e.ws.has(W[j])||e.ws.has(B[j])||(e.sk&&/^[ء-ي]{3,}$/.test(W[j])&&e.sk.has(vsk(W[j])));let vh=null;
  // الاسم كاملاً أولاً (الأطول أولاً): «مورد شربات» لا يلتبس بـ«مورد شربات اسباني»
  for(const e of VT.list){if(e.raw.length<2)continue;const n=e.raw.length;for(let i=0;i+n<=W.length&&!vh;i++){let eq=true;for(let j=0;j<n;j++)if(U[i+j]||(W[i+j]!==e.raw[j]&&B[i+j]!==e.bw[j])){eq=false;break}if(eq){vh=[e.v];for(let j=0;j<n;j++)U[i+j]=true;if(i>0&&VMK.has(W[i-1]))U[i-1]=true}}if(vh)break}
  for(let i=0;i<W.length&&!vh;i++){if(U[i]||!VMK.has(W[i]))continue;U[i]=true;
   for(let n=Math.min(4,W.length-i-1);n>=1&&!vh;n--){let free=true;for(let j=i+1;j<=i+n;j++)if(U[j])free=false;if(!free)continue;
    const hit=VT.list.filter(e=>{for(let j=i+1;j<=i+n;j++)if(!has(e,j))return false;return true});
    if(hit.length){vh=hit.map(e=>e.v);for(let j=i+1;j<=i+n;j++)U[j]=true}}
   if(!vh){const nx=W[i+1];if(nx&&!U[i+1]&&!isNum(nx)){out.unk.push(nx);U[i+1]=true}}}
  if(!vh)for(let i=0;i<W.length;i++){if(U[i])continue;const v=VT.uniq.get(W[i])||VT.uniq.get(B[i]);if(v){vh=[v];U[i]=true;break}}
  if(!vh)for(let i=0;i<W.length;i++){if(U[i]||!/^[ء-ي]{4,}$/.test(W[i])||ARFILL.has(W[i])||ARFILL.has(B[i])||VGEN.has(W[i])||VGEN.has(B[i]))continue;const h=VT.sk.get(vsk(W[i]));if(h&&h.length){vh=h.slice();U[i]=true;break}}// «شربات» بلا كلمة «مورد»
  if(vh){if(vh.length===1)out.vendor=vh[0];else{out.vgrp=vh.slice(0,12);out.amb.vendor=vh.slice(0,8)}}}
 /* 4) اللون والمقاس: من ألوان ومقاسات هذا الكود فقط */
 if(out.code){const ids=ctx.codes.get(out.code)||[],cols=[],szs=[];for(const ki of ids){const x=ctx.k[ki];if(cols.indexOf(x[1])<0)cols.push(x[1])}
  const cl=new Map();cols.forEach(c=>{if(c)cl.set(normAr(c).replace(/\s+/g," ").trim(),c)});
  for(let n=3;n>=1&&!out.cl;n--)for(let i=0;i+n<=W.length;i++){let free=true;for(let j=i;j<i+n;j++)if(U[j])free=false;if(!free)continue;const c=cl.get(W.slice(i,i+n).join(" "));if(c){out.cl=c;for(let j=i;j<i+n;j++)U[j]=true;break}}
  if(!out.cl)for(let i=0;i<W.length;i++){if(U[i])continue;const en=ARCOL[B[i]]||ARCOL[W[i]];if(!en)continue;let hit=cols.filter(c=>en.indexOf(normAr(c).trim())>=0);if(!hit.length)hit=cols.filter(c=>normAr(c).split(/[^a-z]+/).some(x=>en.indexOf(x)>=0));U[i]=true;if(hit.length===1)out.cl=hit[0];else if(hit.length>1)out.amb.cl=hit;else out.unk.push(W[i]);break}
  for(const ki of ids){const x=ctx.k[ki];if((!out.cl||x[1]===out.cl)&&szs.indexOf(x[2])<0)szs.push(x[2])}
  const sz=new Map();szs.forEach(z=>{if(z)sz.set(normAr(z).replace(/\s+/g,""),z)});
  for(let i=0;i<W.length&&!out.z;i++){if(U[i])continue;const z=sz.get(W[i])||(W[i+1]&&!U[i+1]?sz.get(W[i]+W[i+1]):undefined);if(!z)continue;if(/^[a-z]+$/.test(W[i])&&!SZW.has(W[i-1]||""))continue;out.z=z;U[i]=true;if(!sz.get(W[i]))U[i+1]=true}}
 /* 4ب) (v210) المقاس واللون بلا كود: «مقاس 40 في كل الأصناف»، «مقاس 40 و41 و42»، «اللون الأسود». المقاس من مقاسات الملف نفسه؛
    الرقم وحده يُقبل مقاساً لو خانتين أو ثلاث (الأكواد والفروع وأعداد الترتيب والتواريخ أُخذت قبله)، والحروف (XL…) بعد كلمة «مقاس» أو لو خانتين فأكثر */
 out.zs=[];out.cls=[];out.cn="";
 if(!out.code&&!(out.cmp&&out.cmp.codes)&&ctx.k){const T2=attrTable(ctx.k);let lastZ=-9;
  for(let i=0;i<W.length;i++){if(U[i])continue;let w=W[i];if(/^و./.test(w)&&!T2.sz.has(w)&&T2.sz.has(w.slice(1)))w=w.slice(1);const z=T2.sz.get(w);if(!z)continue;
   const pv=W[i-1]||"",mark=SZW.has(pv)||SZW.has(B[i-1]||""),list=lastZ>=0&&(i-lastZ===1||(i-lastZ===2&&/^(و|،|,|او)$/.test(pv)));
   if(!(mark||list||(/^\d{2,3}$/.test(w))||(/[a-z]/.test(w)&&w.length>=2)))continue;
   if(out.zs.indexOf(z)<0&&out.zs.length<12)out.zs.push(z);U[i]=true;if(mark)U[i-1]=true;lastZ=i}
  const clM=x=>!!x&&(CLW.has(x)||(x[0]==="و"&&CLW.has(x.slice(1)))),clA=new Set(),clN=[];// (v325) «لون بلاك ولون بني»: كل الألوان المكتوبة معاً
  for(let i=0;i<W.length;i++){if(U[i])continue;const w=W[i],b=B[i],mark=clM(W[i-1]);let ws=ARCOL[b]||ARCOL[w]||(w.length>3&&w[0]==="و"&&clA.size?ARCOL[w.slice(1)]:null)||null;
   if(!ws&&mark&&/^[a-z]{3,}$/.test(w)&&T2.cw.has(w))ws=[w];if(!ws)continue;const set=new Set();ws.forEach(x=>(T2.cw.get(x)||[]).forEach(c=>set.add(c)));
   U[i]=true;if(mark)U[i-1]=true;if(set.size){set.forEach(c=>clA.add(c));clN.push(clN.length&&w.length>3&&w[0]==="و"&&ARCOL[w.slice(1)]?w.slice(1):w)}else out.unk.push(W[i])}
  if(clA.size){out.cls=[...clA].sort();out.cn=clN.map(x=>x.replace(/^و(?=ال)/,"")).join(" و")}
  for(let i=0;i<W.length;i++)if(!U[i]&&(SZW.has(W[i])||clM(W[i]))&&(out.zs.length||out.cls.length))U[i]=true;
  if(out.cmp&&out.cmp.need&&out.zs.length>1)out.cmp=null}
 /* 4ج) (v297) اسم الصنف من الكتالوج: كلمة عربية لم تُستعمل تطابق جذر كلمة في أسماء الأصناف («الفروة» ← «فروة دبل فيس»). أكثر من كلمة = تقاطع */
 if(!out.code&&!(out.cmp&&out.cmp.codes)&&ctx.names){const I=nmIdx(ctx.names);if(I){let hit=null,w0="";const shoe=x=>/^(احذيه|حذاء|جزم|جزمه)$/.test(x),shI=W.findIndex((x,i)=>!U[i]&&(shoe(x)||shoe(B[i]))),shS=()=>{const st=I.st.get(nmStem("حذاء"));return st?[...st].filter(c=>ctx.codes.has(c)):[]};for(let i=0;i<W.length;i++){if((U[i]&&!(out.cat&&!out.pre&&W[i]===out.cat))||!/^[ء-ي]{3,}$/.test(W[i])||ARFILL.has(W[i])||ARFILL.has(B[i])||ENT_P[W[i]]||ENT_S[W[i]]||STW.has(W[i])||CDW.has(W[i])||SZW.has(W[i]))continue;const s=I.st.get(nmStem(W[i]));if(!s)continue;const cs=[...s].filter(c=>ctx.codes.has(c));if(!cs.length)continue;const nx=hit?hit.filter(c=>cs.indexOf(c)>=0):cs;if(!nx.length)continue;hit=nx;w0=w0?w0+" "+W[i]:W[i];U[i]=true}
  if(hit&&shI>=0){const ss=new Set(shS()),x=hit.filter(c=>ss.has(c));if(x.length){hit=x;w0="حذاء + "+w0;U[shI]=true}}
  else if(!hit&&shI>=0&&!out.pre&&!out.vendor&&!out.store&&!out.zs.length&&!out.cls.length&&!out.rank&&!(out.vgrp&&out.vgrp.length)&&!out.where&&!out.need&&!out.stale&&!out.buy&&!out.cmp&&!out.cat){const x=shS();if(x.length){hit=x;w0="حذاء";U[shI]=true}}
  if(hit&&out.pre){const p0=String(out.pre).toLowerCase(),x=hit.filter(c=>String(c).toLowerCase().indexOf(p0)===0);hit=x.length?x:null}
  if(hit&&(out.where||out.need)&&(out.zs.length||out.cls.length)&&ctx.k){const m=new Map();for(const c of hit){const ks=(ctx.codes.get(c)||[]).filter(ki=>(!out.zs.length||out.zs.indexOf(ctx.k[ki][2])>=0)&&(!out.cls.length||out.cls.indexOf(ctx.k[ki][1])>=0));if(ks.length)m.set(c,ks)}
   if(m.size){hit=[...m.keys()];if(m.size===1){const ks=m.get(hit[0]),u=j=>[...new Set(ks.map(ki=>ctx.k[ki][j]))],cl=u(1),z=u(2);if(out.cls.length&&cl.length===1)out.cl=cl[0];if(out.zs.length&&z.length===1)out.z=z[0];if((!out.cls.length||out.cl)&&(!out.zs.length||out.z)){out.zs=[];out.cls=[]}else{out.cl="";out.z=""}}}}// (v336)
  if(hit){out.nm={w:w0,codes:hit.slice(0,300)};if(hit.length===1&&!((out.zs.length||out.cls.length)&&(out.where||out.need)))out.code=hit[0]}}}
 /* 5) ما لم يُفهم: الكلمات التي فيها أرقام أو حروف لاتينية فقط (الكلمات العربية الباقية حشو السؤال) */
 for(let i=0;i<W.length;i++){if(U[i])continue;const w=W[i];if(/[a-z0-9]/.test(w)&&!ENSTOP.has(w)&&!STW.has(w)&&!CDW.has(w)&&!SZW.has(w)&&!UNITS[w]&&out.unk.indexOf(w)<0)out.unk.push(w)}
 // (v196) كلمات عربية بقيت بلا استعمال وليست من حشو الأسئلة المعروف: تُعرض بهدوء ليعلّم المستخدم المنصةَ معناها (لا تُعدّ خطأ)
 let soldW=false;if(out.buy)for(let i=0;i<W.length;i++){if(!U[i]&&MS_SOLD.has(W[i])){soldW=true;U[i]=true}}// (v293) «كم اشترينا من كود X وكم بعنا» = المبيعات مقابل المشتريات
 out.left=[];for(let i=0;i<W.length;i++){if(U[i])continue;const w=W[i],b0=bare(w);if(/^[\u0621-\u064A]{3,}$/.test(w)&&!ARFILL.has(w)&&!ARFILL.has(b0)&&!(SELLR.test(w)&&!NEGW.has(W[i-1]))&&!ENT_P[w]&&!ENT_S[w]&&!ENT_P[b0]&&!ENT_S[b0]&&!STW.has(w)&&!CDW.has(w)&&!SZW.has(w)&&out.left.indexOf(w)<0&&out.unk.indexOf(w)<0)out.left.push(w)}
 if(out.cmp&&out.cmp.codes){out.rank=null;out.where=false}// «13016 و15002 مين الأعلى» = مقارنة أكواد، لا ترتيب ولا «مين عنده»
 out.sp=!!(out.buy&&(out.rank||out.share||cmpW||soldW));// «أفضل الموردين مبيعاً مقارنة بمشترياته»، «نسبة مبيعات … من المشتريات»
 if(cmpW&&!out.cmp&&!out.sp)out.cmp={need:1};// «قارن» بلا فرعين ولا فترة: يُطلب منه ما يقارنه
 if(out.rc&&out.where&&!out.rank&&out.code&&!(out.cmp&&!out.cmp.need)){out.where=false;out.rank={dir:-1,n:40,by:"store",m:"rc"}}// (v191) «مين استلم الكود» = الفروع مرتّبة بالمستلم
 if(out.need&&(want||W.some((w,i)=>SELLR.test(w)&&!NEGW.has(W[i-1])))){if(!out.store)out.sn=1;if(want&&out.rank&&(out.code||out.nm)&&!out.store&&(!out.rank.by||out.rank.by==="store")){if(out.rank.dir>0)out.sn=2;out.rank=null}}
 if(out.vendor||out.code)out.vgrp=null;
 out.kind=out.cmp&&!out.cmp.need?"x":out.av&&out.only&&out.zs&&out.zs.length&&!out.code?"zo":out.nm&&!out.code?"nm":out.pre&&!out.code?"pf":mnyK(out)?"m":out.sp?"sp":out.rank?"r":out.buy?"p":out.need&&(out.code||out.store||out.vendor)?"n":out.stale?"st":out.where&&out.code&&!out.store?"w":out.vgrp&&out.vgrp.length&&!out.zs.length&&!out.cls.length?"vg":(out.zs.length||out.cls.length)&&!out.code?"z":out.vendor&&!out.code?"v":out.code&&out.store?"cs":out.code?"c":out.store?"s":"";
 if(out.sn&&!(out.kind==="n"&&out.code)&&out.kind!=="nm"){delete out.sn}if(want&&out.kind!=="n"&&out.kind!=="nm"&&out.left.indexOf(want)<0)out.left.push(want);
 if(!out.kind&&(out.report||out.avg||W.some(w=>w==="المخزون"||w==="مخزون"||w==="inventory"))&&!out.unk.length&&!out.left.length&&!out.where&&!(out.cmp&&out.cmp.need)&&!out.need&&!out.money&&!out.amb.store.length&&!out.amb.code.length&&!(out.amb.vendor&&out.amb.vendor.length)){out.gen=true;out.kind="g"}if(out.avg&&!AVGK.has(out.kind)){if(out.kind&&out.left.indexOf("متوسط")<0)out.left.push("متوسط");out.avg=""}return out;
}
const near=(a,b)=>Math.abs(N(a)-N(b))<1e-6;
const dim=ym=>new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate();// عدد أيام الشهر
// يضيف مدى أيام [a,b] إلى قائمة مدى الشهر ويدمج المتلاصق (حتى 8 مدى)
export const cvAdd=(list,a,b)=>{const L=(list||[]).filter(r=>Array.isArray(r)&&r.length===2).map(r=>[N(r[0]),N(r[1])]);if(a>=1&&b>=a)L.push([a,b]);L.sort((p,r)=>p[0]-r[0]);const o=[];for(const r of L){const l=o[o.length-1];if(l&&r[0]<=l[1]+1)l[1]=Math.max(l[1],r[1]);else o.push([r[0],r[1]])}return o.slice(0,8)};
// تغطية ملفات التاريخ لفترة: الشهور الناقصة كلها، والأيام الناقصة داخل شهر مرفوع. approx = شهر رُفع قبل v174 (بلا مدى محفوظ) فيُقدَّر من أول وآخر يوم فيه بيع
export function coverage(M,P){
 const out={mon:[],days:[],approx:false,ok:true};if(!P)return out;const d=M&&M.d?M.d:{};
 for(const ym of months(P.from,P.to)){const a=P.from.slice(0,7)===ym?+P.from.slice(8):1,b=P.to.slice(0,7)===ym?+P.to.slice(8):dim(ym),x=d[ym];if(!x||(Array.isArray(x.cv)&&!x.cv.length)){out.mon.push(ym);continue}// (v248) شهر فيه مشتريات فقط = مبيعاته لم تُرفع
  let cv=x.cv;if(!Array.isArray(cv)||!cv.length){cv=[[N(x.dmin)||1,N(x.dmax)||dim(ym)]];out.approx=true}
  let c=a;for(const r of cvAdd(cv,0,0)){if(r[1]<c)continue;if(r[0]>b)break;if(r[0]>c)out.days.push([ymd(ym,c),ymd(ym,Math.min(b,r[0]-1))]);c=Math.max(c,r[1]+1);if(c>b)break}
  if(c<=b)out.days.push([ymd(ym,c),ymd(ym,b)])}
 out.ok=!out.mon.length&&!out.days.length;return out;
}
export const months=(from,to)=>{const a=[];let y=+from.slice(0,4),m=+from.slice(5,7);const ey=+to.slice(0,4),em=+to.slice(5,7);while(y<ey||(y===ey&&m<=em)){a.push(y+"-"+p2(m));if(++m>12){m=1;y++}if(a.length>60)break}return a};

const addDays=(s,n)=>{const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+n);return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())};
const nmStem=w=>{let x=bare(normAr(String(w||"")));x=x.replace(/(يات|ات|يه|ه|ي|ا)$/,"");return x.replace(/ا/g,"")};
let NMI=null;
function nmIdx(L){if(!Array.isArray(L)||!L.length)return null;const sig=[0,L.length>>1,L.length-1].map(i=>L[i]?L[i][0]+"="+L[i][1]:"").join("|")+"|"+L.length;if(NMI&&NMI.sig===sig)return NMI;
 const st=new Map(),nm=new Map();for(const e of L){if(!e||!e[0])continue;const c=String(e[0]),n=String(e[1]||"");if(!n)continue;nm.set(c,n);
  for(const w of normAr(n).replace(/[^ء-ي]+/g," ").split(" ")){if(w.length<3)continue;const k=nmStem(w);if(k.length<3)continue;let s=st.get(k);if(!s){s=new Set();st.set(k,s)}s.add(c)}}
 NMI={sig,st,nm};return NMI}
/* ---- (v392) 🎯 «المطلوب اليوم»: المشكلات الأربع، «سينفد قريباً»، نسبة التوفر، و⭐ الأصناف المهمة ---- */
// ⭐ الأصناف المهمة: أكواد يختارها المستخدم (حتى لو جديدة). محفوظة في cfg.ov كعنصر {t:"imp",k:"imp",s:"كود,كود"}. المطابقة بالكود كاملاً.
// أثرها: (1) أولاً في كل قائمة، (2) التنبيه أبكر (soonImp يوماً بدل soon)، (3) لو المستودع خالٍ منها يُقترح التحويل حتى من فرع يبيعها وعنده ما يزيد كثيراً عن حاجته.
// 🚫 (v405) الأكواد المخفية: أكواد يعلّم عليها المستخدم (بضاعة تحتاج جرداً، أو في النظام وليست في الواقع). محفوظة في cfg.ov كعنصر {t:"hid",k:"hid",s:"كود,كود"}.
// تختفي من: النواقص، التحويلات، الراكد، الشراء المقترح، المطلوب اليوم (كل الكروت)، نسبة التوفر، والمقترح المنشور للفروع. تبقى في: تقارير المبيعات، تحليل صنف، رصيد فرع.
export const HID_MAX=300;
export const hidList=C=>{for(const o of (C&&C.ov)||[])if(o&&o.t==="hid")return impParse(o.s).slice(0,HID_MAX);return []};
let HIDC={s:null,set:new Set()};
export const hidSet=C=>{let s="";for(const o of (C&&C.ov)||[])if(o&&o.t==="hid"){s=String(o.s||"");break}if(HIDC.s!==s)HIDC={s,set:new Set(impParse(s).slice(0,HID_MAX))};return HIDC.set};
export const IMP_MAX=300;
export const impParse=s=>{const o=[];for(const x of String(s==null?"":s).split(/[\s,،+;]+/)){const c=x.replace(/[^0-9A-Za-z\-_.\/]/g,"").slice(0,24);if(c&&o.indexOf(c)<0)o.push(c);if(o.length>=IMP_MAX)break}return o};
export const impList=C=>{for(const o of (C&&C.ov)||[])if(o&&o.t==="imp")return impParse(o.s);return []};
export const impSet=C=>new Set(impList(C));
// نسبة التوفر: من كل (صنف × فرع) باعه الفرع من أول السنة، كم منها رصيده (مع ما في الطريق) أكبر من صفر
export function availability(D,C,o){
 o=o||{};const HID=hidSet(C);const wh=D.sti.get(C.wh),ex=exSet(C,D),okB=o.isBranch||(()=>true),by=new Map(),only=o.only||null;let sell=0,out=0;
 for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a||HID.has(D.k[ki][0])||(only&&!only.has(D.k[ki][0])))continue;for(let j=0;j<a.length;j+=4){const ti=a[j];if(ti===wh||ex.has(ti)||!(a[j+2]>0)||!okB(ti))continue;let b=by.get(ti);if(!b){b={sell:0,out:0};by.set(ti,b)}b.sell++;sell++;if(a[j+1]+way(ki,ti)<=0){b.out++;out++}}}
 return {sell,out,pct:sell?1-out/sell:1,by};
}
// (v400) حصر خطة اليوم في أكواد يختارها المستخدم: نفس سطور dayPlan لهذه الأكواد فقط، ومجاميع كل فرع تُعاد بنفس تعريفها
export function planOnly(D,PL,only){
 const days=PL.days>0?PL.days:1,ok=l=>only.has(D.k[l.ki][0]),need=[],tr=[];
 for(const b of PL.need){const lines=b.lines.filter(ok);if(!lines.length)continue;let pcs=0,zero=0,lost=0;for(const l of lines){pcs+=l.give;if(l.on+(l.way||0)<=0){zero++;lost+=Math.max(0,l.sold)/days}}need.push({ti:b.ti,lines,n:lines.length,pcs,zero,lost,srcs:0,sure:0})}
 for(const b of PL.tr){const lines=b.lines.filter(ok);if(!lines.length)continue;let pcs=0,zero=0,lost=0,sure=0;const srcs=new Set(),seen=new Set();for(const l of lines){pcs+=l.n;srcs.add(l.src);if(l.sure)sure+=l.n;if(!seen.has(l.ki)){seen.add(l.ki);if(l.ton+(l.tway||0)<=0){zero++;lost+=Math.max(0,l.tsold)/days}}}tr.push({ti:b.ti,lines,n:lines.length,pcs,zero,lost,srcs:srcs.size,sure})}
 return {need,tr,days:PL.days,codes:(PL.codes||[]).filter(c=>only.has(c.code))};
}
/* يصنّف ناتج dayPlan إلى المشكلات الأربع:
   a = المستودع عنده والفرع ناقص (يُرسل من المستودع)   b = المستودع خالٍ والصنف عند فرع (تحويل بين الفروع)
   c = المستودع عنده لكنه لا يكفي الكل، والباقي من فرع عنده فائض (إعادة توزيع)   d = لا مستودع ولا فائض عند أي فرع (شراء)
   حالة السطر st: z نفد (الرصيد مع ما في الطريق ≤ صفر) · s سينفد خلال soon يوماً بمعدل بيعه (soonImp للمهم) · l ناقص عن الحد
   lost = قطع تضيع يومياً = معدل بيع الفرع للصنف النافد (تُحسب مرة لكل صنف × فرع). تقدير من معدل البيع الماضي. */
export function todayPlan(D,C,PL,o){
 o=o||{};const HID=hidSet(C);const days=o.days>0?o.days:1,IM=impSet(C),sn=o.soon>0?o.soon:3,si=o.soonImp>0?o.soonImp:7,B=new Map(),IT=new Map(),seen=new Set(),seenC=new Set(),wh=D.sti.get(C.wh),ex=exSet(C,D),okB=o.isBranch||(()=>true),P=o.period?soldMap(D,o.period.from,o.period.to):null;
 const mk=()=>({n:0,z:0,s:0,pcs:0,lost:0,imp:0}),cat={a:mk(),b:mk(),c:mk(),d:mk()};
 const gb=ti=>{let b=B.get(ti);if(!b){b={ti,L:[],n:0,z:0,s:0,tr:0,pw:0,pt:0,lost:0,imp:0,cats:{},srcs:new Set()};B.set(ti,b)}return b};
 const gi=code=>{let x=IT.get(code);if(!x){x={code,imp:IM.has(code),cats:{},brs:new Map(),n:0,z:0,s:0,pcs:0,lost:0};IT.set(code,x)}return x};
 const add=(c,ti,ki,on,wy,sold,n,src,more)=>{const ef=on+wy,rate=Math.max(0,sold)/days,code=D.k[ki][0],im=IM.has(code),left=rate>0?Math.max(0,ef)/rate:Infinity,st=ef<=0?"z":left<=(im?si:sn)?"s":"l",k=ki*1000+ti,first=!seen.has(k),fc=!seenC.has(c+k);
  const l=Object.assign({cat:c,ki,ti,on,way:wy,sold,rate,n,src,st,left,imp:im,lost:first&&st==="z"?rate:0},more);seen.add(k);seenC.add(c+k);
  const b=gb(ti),x=gi(code),t=cat[c];b.L.push(l);b.cats[c]=1;x.cats[c]=1;t.pcs+=n;x.pcs+=n;if(c==="a")b.pw+=n;else{b.pt+=n;b.tr++;b.srcs.add(src)}
  if(fc){t.n++;if(im)t.imp++;if(st==="z")t.z++;else if(st==="s")t.s++}
  if(first){b.n++;x.n++;if(im)b.imp++;if(st==="z"){b.z++;x.z++}else if(st==="s"){b.s++;x.s++}b.lost+=l.lost;t.lost+=l.lost;x.lost+=l.lost}
  let e=x.brs.get(ti);if(!e){e={ti,st,n:0,src:[]};x.brs.set(ti,e)}e.n+=n;if(e.src.indexOf(src)<0)e.src.push(src);if(st==="z"||(st==="s"&&e.st==="l"))e.st=st};
 for(const b of PL.need)for(const l of b.lines)add("a",l.ti,l.ki,l.on,l.way||0,l.sold,l.give,-1,{wh:l.wh});
 for(const b of PL.tr)for(const l of b.lines)add(l.part?"c":"b",l.dst,l.ki,l.ton,l.tway||0,l.tsold,l.n,l.src,{fon:l.fon,fsold:l.fsold,sure:!!l.sure,rich:!!l.rich});
 const DM=new Map();for(const c of PL.codes||[])if(c.unmet>0)DM.set(c.code,{code:c.code,vi:c.vi,sold:c.sold,on:c.on,unmet:c.unmet,pcs:c.unmetPcs,lost:N(c.us)/days,imp:IM.has(c.code)});
 // صنف رصيده صفر في المستودع وفي كل الفروع، وفرع كان يبيعه: لا تراه transfers (لا شيء يُحوَّل)، وحله الشراء
 for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a||HID.has(D.k[ki][0])||(o.only&&!o.only.has(D.k[ki][0])))continue;let w=way(ki,wh),any=false;for(let j=0;j<a.length;j+=4){if(a[j]===wh)w+=a[j+1];else if(a[j+1]>0&&!ex.has(a[j]))any=true}if(w>0||any)continue;
  for(let j=0;j<a.length;j+=4){const ti=a[j];if(ti===wh||ex.has(ti)||!okB(ti)||a[j+1]+way(ki,ti)>0)continue;const sold=soldOf(P,ki,ti,a[j+2]);if(!(sold>0||(P&&a[j+2]>0)))continue;const code=D.k[ki][0];
   let e=DM.get(code);if(!e){e={code,vi:D.k[ki][3],sold:0,on:0,unmet:0,pcs:0,lost:0,imp:IM.has(code)};DM.set(code,e)}e.unmet++;e.sold+=Math.max(0,sold);e.pcs+=minOf(C,D,ki);e.lost+=Math.max(0,sold)/days}}
 const d=[...DM.values()].sort((p,r)=>(r.imp?1:0)-(p.imp?1:0)||r.lost-p.lost||r.sold-p.sold||(p.code<r.code?-1:1));
 for(const c of d){cat.d.n++;cat.d.z+=c.unmet;cat.d.pcs+=c.pcs;cat.d.lost+=c.lost;if(c.imp)cat.d.imp++}
 const so={z:0,s:1,l:2},ord=(p,r)=>(r.imp?1:0)-(p.imp?1:0)||so[p.st]-so[r.st]||r.rate-p.rate||cmpK(D.k[p.ki],D.k[r.ki]);
 const br=[...B.values()].map(b=>{b.L.sort(ord);b.srcs=b.srcs.size;return b}).sort((p,r)=>r.lost-p.lost||r.z-p.z||(r.pw+r.pt)-(p.pw+p.pt)||(D.st[p.ti]<D.st[r.ti]?-1:1));
 const items=[...IT.values()].map(x=>{x.brs=[...x.brs.values()].sort((p,r)=>so[p.st]-so[r.st]||r.n-p.n);return x}).sort((p,r)=>(r.imp?1:0)-(p.imp?1:0)||r.lost-p.lost||r.z-p.z||r.pcs-p.pcs||(p.code<r.code?-1:1));
 let lost=0,z=0,s=0;for(const k of ["a","b","c"]){lost+=cat[k].lost;z+=cat[k].z;s+=cat[k].s}lost+=cat.d.lost;
 return {br,items,d,cat,lost,z,s,days,soon:sn,soonImp:si,impN:IM.size};
}
// حالة كود في كل فرع (لسؤال «لماذا نفد؟» وصفحة الصنف): الرصيد، ما في الطريق، المبيعات، عدد أصنافه النافدة، وما اقترحته الخطة له ومن أين
/* 🧭 (v426) توزيع كل كود على الفروع بأيام التغطية (الرصيد مع ما في الطريق ÷ معدل البيع اليومي):
   b ناقص (أقل من lo يوماً، أو نفد وكان يُباع) · o مضبوط · h متكدّس (أكثر من hi يوماً ورصيده فوق keep). pile = أكواد فيها متكدّس، both = متكدّس هنا وناقص هناك */
export function spreadAll(D,C,o){
 o=o||{};const HID=hidSet(C),wh=D.sti.get(C.wh),ex=exSet(C,D),okB=o.isBranch||(()=>true),P=o.period?soldMap(D,o.period.from,o.period.to):null,days=o.days>0?o.days:1,lo=o.lo>0?o.lo:14,hi=o.hi>0?o.hi:60,keep=Math.max(0,N(C.keep)),only=o.only||null,okK=o.okK||null,out=[];
 D.code.forEach((ids,code)=>{if(HID.has(code)||(only&&!only.has(code)))return;const M=new Map();let whOn=0;
  for(const ki of ids){const a=D.q[ki];if(!a||(okK&&!okK(ki)))continue;for(let j=0;j<a.length;j+=4){const ti=a[j];if(ti===wh){whOn+=a[j+1]+way(ki,ti);continue}if(ex.has(ti)||!okB(ti))continue;let b=M.get(ti);if(!b){b={ti,on:0,sold:0,ytd:0};M.set(ti,b)}b.on+=a[j+1]+way(ki,ti);b.sold+=Math.max(0,soldOf(P,ki,ti,a[j+2]));b.ytd+=a[j+2]}}
  const rows=[];let nb=0,no=0,nh=0;
  M.forEach(b=>{const rate=b.sold/days,ef=Math.max(0,b.on);let st,cov;if(ef<=0){if(!(b.sold>0||b.ytd>0))return;st="b";cov=0}else{cov=rate>0?ef/rate:Infinity;st=cov<lo?"b":(cov<=hi||ef<=keep)?"o":"h"}b.cov=cov;b.st=st;rows.push(b);if(st==="b")nb++;else if(st==="o")no++;else nh++});
  if(rows.length)out.push({code,wh:Math.max(0,whOn),rows,b:nb,o:no,h:nh})});
 let pile=0,both=0;for(const c of out){if(c.h)pile++;if(c.h&&c.b)both++}
 return {codes:out,pile,both,lo,hi};
}
/* (v428) خانات كود واحد في فرع واحد: لكل لون ومقاس الرصيد (مع ما في الطريق) والمبيع وحالته بنفس قاعدة spreadAll:
   z صفر وكان يُباع · h متكدّس (أكثر من hi يوماً، أو لم يُبع في الفترة، ورصيده فوق keep) · "" غير ذلك */
export function spreadCells(D,C,code,ti,o){
 o=o||{};const ids=D.code.get(code)||[],P=o.period?soldMap(D,o.period.from,o.period.to):null,days=o.days>0?o.days:1,hi=o.hi>0?o.hi:60,keep=Math.max(0,N(C.keep)),out=[];
 for(const ki of ids){const a=D.q[ki],x=D.k[ki];let on=way(ki,ti),sold=0,ytd=0,any=false;
  if(a)for(let j=0;j<a.length;j+=4)if(a[j]===ti){on+=a[j+1];sold+=Math.max(0,soldOf(P,ki,ti,a[j+2]));ytd+=a[j+2];any=true}
  const ef=Math.max(0,on),rate=sold/days;out.push({cl:String(x[1]||""),z:String(x[2]||""),on,sold,any,st:ef<=0?(sold>0||ytd>0?"z":""):(ef>keep&&(rate<=0||ef/rate>hi)?"h":"")})}
 return out;
}
/* 🪪 (v430) بطاقة الصنف: لكل فرع ما استلمه وما باعه (من لقطة الأرصدة نفسها: D.rc والخانة الثالثة، نفس نافذة اللقطة) ورصيده وما في الطريق، و ps = مباع الفترة المختارة (لأيام التغطية). المستودع وحده في wh، و pur = ما استلمه من المورد في الفترة (الخانة الخامسة في سطور الأيام) */
export function crdCalc(D,C,code,o){
 o=o||{};const wh=D.sti.get(C.wh),ex=exSet(C,D),okB=o.isBranch||(()=>true),okK=o.okK||null,P=o.period||null,SM=P?soldMap(D,P.from,P.to):null,ids=(D.code.get(code)||[]).filter(ki=>!okK||okK(ki)),KS=new Set(ids),M=new Map(),W={ti:wh,rcv:0,pur:0,sold:0,ps:0,on:0,way:0};
 const g=ti=>{if(ti===wh)return W;if(ex.has(ti)||!okB(ti))return null;let r=M.get(ti);if(!r){r={ti,rcv:0,sold:0,ps:0,on:0,way:0};M.set(ti,r)}return r};
 for(const ki of ids){const a=D.q[ki];if(!a)continue;const seen=new Set();for(let j=0;j<a.length;j+=4){const ti=a[j],r=g(ti);if(!r)continue;r.on+=a[j+1];r.sold+=a[j+2];if(seen.has(ti))continue;seen.add(ti);r.rcv+=rcOf(D,ki,ti);r.way+=way(ki,ti);r.ps+=SM?(SM.get(ki*1000+ti)||0):a[j+2]}}
 if(P&&wh!==undefined)for(const ym in D.d){if(ym+"-31"<P.from||ym+"-01">P.to)continue;const x=D.d[ym];for(let i=0;i<x.length;i+=5){if(x[i+1]!==wh||!x[i+4]||!KS.has(x[i]))continue;const d=ymd(ym,x[i+2]);if(d<P.from||d>P.to)continue;W.pur+=x[i+4]}}
 return {rows:[...M.values()].filter(r=>r.rcv||r.sold||r.ps||r.on||r.way),wh:W,rc:!!D.hasRc};
}
export function codeStatus(D,C,T,code,o){
 o=o||{};const ids=D.code.get(String(code))||[];if(!ids.length)return null;const wh=D.sti.get(C.wh),ex=exSet(C,D),okB=o.isBranch||(()=>true),keep=Math.max(0,N(C.keep)),slow=N(C.slow),P=o.period?soldMap(D,o.period.from,o.period.to):null,M=new Map(),WK=new Map();let whOn=0,whWay=0;
 for(const ki of ids){const a=D.q[ki];if(!a)continue;for(let j=0;j<a.length;j+=4){const ti=a[j],on=a[j+1];if(ti===wh){whOn+=on;whWay+=way(ki,ti);WK.set(ki,(WK.get(ki)||0)+on);continue}if(ex.has(ti)||!okB(ti))continue;const sold=soldOf(P,ki,ti,a[j+2]),wy=way(ki,ti);
   let b=M.get(ti);if(!b){b={ti,on:0,way:0,sold:0,ytd:0,zero:0,fw:0,ft:[],sz:[],st:"ok"};M.set(ti,b)}b.on+=on;b.way+=wy;b.sold+=sold;b.ytd+=a[j+2];if(on+wy<=0&&a[j+2]>0){b.zero++;b.sz.push({ki,on,way:wy,st:"z",n:0,src:[]})}}}
 const so={z:0,s:1,l:2,ok:3,x:4};
 for(const b of (T&&T.br)||[]){const e=M.get(b.ti);if(!e)continue;for(const l of b.L){if(D.k[l.ki][0]!==String(code))continue;{let z=e.sz.find(x=>x.ki===l.ki);if(!z){z={ki:l.ki,on:l.on,way:l.way||0,st:l.st,n:0,src:[]};e.sz.push(z)}else if(so[l.st]<so[z.st])z.st=l.st;z.n+=l.n;const sr=l.cat==="a"?-1:l.src;if(z.src.indexOf(sr)<0)z.src.push(sr)}if(l.cat==="a")e.fw+=l.n;else{const f=e.ft.find(x=>x.src===l.src);if(f)f.n+=l.n;else e.ft.push({src:l.src,n:l.n})}if(so[l.st]<so[e.st])e.st=l.st}}
 const rows=[...M.values()].map(b=>{if(b.st==="ok"&&b.zero>0)b.st="z";if(b.st==="ok"&&b.on>keep&&b.sold<=slow)b.st="x";for(const z of b.sz)z.wh=WK.get(z.ki)||0;b.sz.sort((p,r)=>{const x=D.k[p.ki],y=D.k[r.ki];return ((r.wh>0)-(p.wh>0))||(x[1]<y[1]?-1:x[1]>y[1]?1:0)||(parseFloat(x[2])-parseFloat(y[2]))||(x[2]<y[2]?-1:x[2]>y[2]?1:0)});return b}).sort((p,r)=>so[p.st]-so[r.st]||r.sold-p.sold||(D.st[p.ti]<D.st[r.ti]?-1:1));
 const n={z:0,s:0,l:0,ok:0,x:0};let on=0,sold=0;for(const b of rows){n[b.st]++;on+=b.on;sold+=b.sold}
 const dd=((T&&T.d)||[]).find(c=>c.code===String(code))||null;
 return {code:String(code),wh:whOn,whWay,on,sold,rows,n,buy:dd,imp:impSet(C).has(String(code))};
}
// (v392) أسئلة «اسأل» الجديدة: تُلتقط قبل الفهم العادي. why = لماذا نفد/لم يتوزع · today = المطلوب اليوم · soon = ما سينفد · imp = الأصناف المهمة · avail = نسبة التوفر
export function askToday(text){
 const t=" "+normAr(text).replace(/[؟?!.،,]/g," ").replace(/\s+/g," ").trim()+" ";
 if(/ (ليه|ليش|لماذا|السبب|سبب|why) /.test(t)||/ (مش|غير|ليس) (متوزع|موزع|متوازن)/.test(t)||/ (توزيع|توزيعه|متوزع|موزع) /.test(t))return "why";
 if(/ (المهمه|مهمه|اصنافي|المميزه|النجمه) /.test(t))return "imp";
 if(/ (هيخلص|هتخلص|حيخلص|سينفد|ستنفد|هينفد|قرب يخلص|قربت تخلص|قريب يخلص|علي وشك) /.test(t))return "soon";
 if(/ (نسبه التوفر|التوفر) /.test(t))return "avail";
 if(/ (المطلوب|مطلوب مني|اعمل ايه|ابدا بايه|ابدا من فين|ابدا بماذا|خطه اليوم|شغل اليوم|مشاكل المخزون|مشاكل اليوم) /.test(t))return "today";
 return "";
}
/* ============ (v407) 📑 محرك «التقارير» ============
   تقرير واحد مرن: الموضوع (s المبيعات، b الرصيد، p المشتريات، z الراكد) × الفلاتر × التجميع على مستويين × المقارنة بفترة أخرى.
   كل رقم جمع مباشر من نفس البيانات التي تعرضها باقي الصفحات (ملفات التاريخ، ملف الكميات، ملف قيمة المبيعات)، بلا تقدير.
   o = {subj, from, to, cmp:{from,to}|null, st:[أسماء مخازن]، vn، codes:[أكواد أو بدايات أكواد]، cl، z، hid، g1، g2، tb (d/w/m/y)، val:[{d,s,a}]، min}
   الريال من ملف قيمة المبيعات (لكل فرع ولكل يوم فقط): يُحسب حين لا فلتر كود/مورد/لون/مقاس ولا تجميع بالكود/الصنف/المورد */
export const RP_G=["st","c","k","v","t"];
export const rpStoreKey=s=>{const m=/^(\d{3})/.exec(String(s==null?"":s).trim());return m?m[1]:String(s==null?"":s).trim()};
// بداية الأسبوع = الأحد (أسبوع العمل في السعودية)
const wkStart=d=>{const x=new Date(d+"T12:00:00");x.setDate(x.getDate()-x.getDay());return x.getFullYear()+"-"+p2(x.getMonth()+1)+"-"+p2(x.getDate())};
export const rpBucket=(d,tb)=>tb==="y"?d.slice(0,4):tb==="m"?d.slice(0,7):tb==="w"?wkStart(d):d;
export const rpDays=(a,b)=>Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5)+1;
// فترة المقارنة: «y» نفس الأيام من السنة الماضية، «p» الفترة السابقة مباشرة بنفس الطول
export const rpCmp=(from,to,m)=>{if(!from||!to||!(from<=to))return null;if(m==="p"){const n=rpDays(from,to);return {from:addDays(from,-n),to:addDays(from,-1)}}if(m==="y"){const y=s=>{const a=+s.slice(0,4)-1,mo=s.slice(5,7);let d=+s.slice(8,10);const mx=new Date(a,+mo,0).getDate();if(d>mx)d=mx;return a+"-"+mo+"-"+p2(d)};return {from:y(from),to:y(to)}}return null};
// الأكواد المسموحة: كود موجود بالضبط، وإلا كل كود يبدأ بما كُتب (مثلاً 111 = كل أكواد 111…)
export function rpCodes(D,toks){const out=new Set(),bad=[];for(const t0 of toks||[]){const t=String(t0||"").trim();if(!t)continue;if(D.code.has(t)){out.add(t);continue}let hit=false;for(const c of D.code.keys())if(c.indexOf(t)===0){out.add(c);hit=true}if(!hit)bad.push(t)}return {set:out,bad}}
export function repCalc(D,C,o){
 o=o||{};const subj=o.subj||"s",HID=o.hid?hidSet(C):null,tb=o.tb||"d";
 const snap=subj==="b"||subj==="z";let g1=RP_G.indexOf(o.g1)>=0?o.g1:"st",g2=RP_G.indexOf(o.g2)>=0&&o.g2!==g1?o.g2:"";if(snap){if(g1==="t")g1="st";if(g2==="t")g2=""}
 // المخازن المختارة (بالاسم أو برقم الفرع)
 let SK=null;if(o.st&&o.st.length){SK=new Set(o.st.map(rpStoreKey))}
 const stOk=new Uint8Array(D.st.length);for(let i=0;i<D.st.length;i++)stOk[i]=!SK||SK.has(rpStoreKey(D.st[i]))?1:0;
 // الأصناف المسموحة
 const CS=o.codes&&o.codes.length?rpCodes(D,o.codes):null,fv=o.vn?D.vn.indexOf(o.vn):-2,fcl=String(o.cl||""),fz=String(o.z||"");
 const kf=!!(CS||fv!==-2||fcl||fz||(HID&&HID.size));let kOk=null;
 if(kf){kOk=new Uint8Array(D.k.length);for(let ki=0;ki<D.k.length;ki++){const x=D.k[ki];kOk[ki]=(!CS||CS.set.has(x[0]))&&(fv===-2||x[3]===fv)&&(!fcl||x[1]===fcl)&&(!fz||x[2]===fz)&&!(HID&&HID.has(x[0]))?1:0}}
 const okK=ki=>!kOk||kOk[ki]===1;
 const from=o.from||"0000-01-01",to=o.to||"9999-12-31",cp=o.cmp&&o.cmp.from&&o.cmp.to?o.cmp:null,shift=cp?rpDays(cp.from,from)-1:0,len=o.from&&o.to?rpDays(from,to):0;
 const lab=new Map();
 const keyOf=(g,ki,ti,d)=>{if(g==="st"){const k=rpStoreKey(D.st[ti]);if(!lab.has("st|"+k))lab.set("st|"+k,D.st[ti]);return k}if(g==="c")return D.k[ki][0];if(g==="k")return ki;if(g==="v")return D.k[ki][3];return rpBucket(d,tb)};
 const nE=k=>({k,q:0,cq:0,ret:0,a:0,ca:0,on:0,rc:0,crc:0,n:0,out:0,cs:null,ccs:null,ds:null,sub:null});
 const G=new Map(),T=nE("");
 const at=(M,k)=>{let e=M.get(k);if(!e){e=nE(k);M.set(k,e)}return e};
 const each=(k1,k2,fn)=>{const e=at(G,k1);fn(e);if(g2){if(!e.sub)e.sub=new Map();fn(at(e.sub,k2))}fn(T)};
 const addS=(e,f,v)=>{if(!e[f])e[f]=new Set();e[f].add(v)};
 const ser={cur:new Map(),cmp:new Map(),acur:new Map(),acmp:new Map()},byDay=new Map(),code=new Map();
 const hasT=g1==="t"||g2==="t";
 // مبيعات/مشتريات الأيام: كل سطر في الفترة أو في فترة المقارنة
 if(subj==="s"||subj==="p"){const col=subj==="s"?3:4;
  const inC=d=>cp&&d>=cp.from&&d<=cp.to,lo=cp&&cp.from<from?cp.from:from,hi=cp&&cp.to>to?cp.to:to;
  for(const ym in D.d){if(ym+"-31"<lo||ym+"-01">hi)continue;const r=D.d[ym];for(let i=0;i<r.length;i+=5){const v=r[i+col];if(!v)continue;const ki=r[i],ti=r[i+1];if(!stOk[ti]||!okK(ki))continue;const d=ymd(ym,r[i+2]),cur=d>=from&&d<=to,cm=inC(d);if(!cur&&!cm)continue;
   if(cur){const k1=keyOf(g1,ki,ti,d),k2=g2?keyOf(g2,ki,ti,d):undefined,c=D.k[ki][0];
    if(subj==="s")each(k1,k2,e=>{e.q+=v;if(v<0)e.ret-=v;addS(e,"cs",c);addS(e,"ds",d)});
    else each(k1,k2,e=>{e.rc+=v;if(v<0)e.ret-=v;else{addS(e,"ds",d);addS(e,"cs",c)}});
    const b=rpBucket(d,tb);ser.cur.set(b,(ser.cur.get(b)||0)+v);byDay.set(d,(byDay.get(d)||0)+v);
    if(subj==="s"&&g1!=="c"){let x=code.get(c);if(!x){x={q:0,st:new Set()};code.set(c,x)}x.q+=v;if(v>0)x.st.add(ti)}}
   if(cm){const dd=addDays(d,shift),k1=keyOf(g1,ki,ti,dd),k2=g2?keyOf(g2,ki,ti,dd):undefined,c=D.k[ki][0];
    if(subj==="s")each(k1,k2,e=>{e.cq+=v;addS(e,"ccs",c)});else each(k1,k2,e=>{e.crc+=v});
    const b=rpBucket(dd,tb);ser.cmp.set(b,(ser.cmp.get(b)||0)+v)}}}}
 // الرصيد الآن (ومبيعات الفترة لصفحة الرصيد): من ملف الكميات
 let fr=0,frq=0;
 if((subj==="s"||subj==="b")&&!(g1==="t"&&!g2)){const P=subj==="b"&&o.from&&o.to?soldMap(D,from,to):null;
  for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a||!okK(ki))continue;for(let j=0;j<a.length;j+=4){const ti=a[j];if(!stOk[ti])continue;const on=a[j+1];
   if(subj==="s"){if(g1==="t"||g2==="t"){T.on+=on;continue}each(keyOf(g1,ki,ti,""),g2?keyOf(g2,ki,ti,""):undefined,e=>{e.on+=on});continue}
   const sold=P?(P.get(ki*1000+ti)||0):a[j+2],c=D.k[ki][0];
   each(keyOf(g1,ki,ti,""),g2?keyOf(g2,ki,ti,""):undefined,e=>{e.on+=on;e.q+=sold;if(on>0){e.n++;addS(e,"cs",c)}if(on<=0&&sold>0)e.out++})}}}
 else if(subj==="s"&&g1==="t"){for(let ki=0;ki<D.q.length;ki++){const a=D.q[ki];if(!a||!okK(ki))continue;for(let j=0;j<a.length;j+=4)if(stOk[a[j]])T.on+=a[j+1]}}
 // الراكد: نفس قاعدة صفحة الراكد (رصيد ≥ الحد ولم يُبع في الفترة، والمستلم حديثاً مستثنى)
 if(subj==="z"){const L=stale(D,C,{vendor:o.vn||"",min:o.min,period:o.from&&o.to?{from,to}:null});fr=L.fresh||0;frq=L.freshQ||0;
  for(const l of L){if(!stOk[l.ti]||!okK(l.ki))continue;const c=D.k[l.ki][0];each(keyOf(g1,l.ki,l.ti,""),g2?keyOf(g2,l.ki,l.ti,""):undefined,e=>{e.on+=l.on;e.n++;addS(e,"cs",c)})}}
 // الريال: لكل فرع ولكل يوم فقط
 const valWhy=subj!=="s"?"subj":!o.val?"none":(CS||fv!==-2||fcl||fz)?"flt":["c","k","v"].indexOf(g1)>=0||["c","k","v"].indexOf(g2)>=0?"grp":"";
 const valOk=!valWhy;
 if(valOk){for(const x of o.val){const sk=rpStoreKey(x.s);if(SK&&!SK.has(sk))continue;const d=x.d,cur=d>=from&&d<=to,cm=cp&&d>=cp.from&&d<=cp.to;if(!cur&&!cm)continue;
   const kk=(g,dd)=>g==="st"?(lab.has("st|"+sk)||lab.set("st|"+sk,x.s),sk):rpBucket(dd,tb);
   if(cur){each(kk(g1,d),g2?kk(g2,d):undefined,e=>{e.a+=x.a});const b=rpBucket(d,tb);ser.acur.set(b,(ser.acur.get(b)||0)+x.a)}
   if(cm){const dd=addDays(d,shift);each(kk(g1,dd),g2?kk(g2,dd):undefined,e=>{e.ca+=x.a});const b=rpBucket(dd,tb);ser.acmp.set(b,(ser.acmp.get(b)||0)+x.a)}}}
 // الشكل النهائي
 const lbOf=(g,k)=>g==="st"?(lab.get("st|"+k)||k):g==="c"?k:g==="k"?D.k[k].slice(0,3).join(" · "):g==="v"?(k>=0?D.vn[k]:""):k;
 const main=subj==="s"?(o.unit==="r"&&valOk?"a":"q"):subj==="p"?"rc":"on";
 const fin=(e,g)=>{const r={k:e.k,lb:lbOf(g,e.k),code:g==="c"?e.k:g==="k"?D.k[e.k][0]:"",q:e.q,cq:e.cq,ret:e.ret,a:Math.round(e.a*100)/100,ca:Math.round(e.ca*100)/100,on:e.on,rc:e.rc,crc:e.crc,n:e.n,out:e.out,nc:e.cs?e.cs.size:0,cnc:e.ccs?e.ccs.size:0,days:e.ds?e.ds.size:0};return r};
 const srt=(arr,g)=>g==="t"?arr.sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:0):arr.sort((a,b)=>b[main]-a[main]||(a.lb<b.lb?-1:1));
 const live=r=>subj==="s"?!!(r.q||r.cq||r.a||r.ca||r.ret):subj==="p"?!!(r.rc||r.crc):subj==="b"?!!(r.on||r.q||r.n):r.n>0;// صف بلا أي رقم في موضوع التقرير لا يظهر (مثلاً المستودع في المبيعات)
 const rows=srt([...G.values()].map(e=>{const r=fin(e,g1);if(e.sub){const s=srt([...e.sub.values()].map(x=>fin(x,g2)).filter(live),g2);r.subN=s.length;r.sub=s}return r}).filter(live),g1);
 const tot=fin(T,"");
 const keys=[...new Set([...ser.cur.keys(),...ser.cmp.keys(),...ser.acur.keys(),...ser.acmp.keys()])].sort();
 // ملاحظات ذيب: أعلى نمو وأكبر تراجع، أكثر كود، أفضل يوم في الأسبوع، المرتجع
 const ins=[];const mc=main==="a"?"ca":main==="q"?"cq":main==="rc"?"crc":"";
 if(cp&&mc&&g1!=="t"&&rows.length>1){const base=rows.filter(r=>r[mc]>0&&r[main]!==undefined),avg=base.reduce((s,r)=>s+r[mc],0)/Math.max(1,base.length),big=base.filter(r=>r[mc]>=avg*0.25);
  if(big.length>1){const ch=r=>(r[main]-r[mc])/r[mc],s2=big.slice().sort((a,b)=>ch(b)-ch(a));if(ch(s2[0])>0)ins.push({t:"up",lb:s2[0].lb,g:g1,p:ch(s2[0])});const l=s2[s2.length-1];if(ch(l)<0)ins.push({t:"dn",lb:l.lb,g:g1,p:ch(l)})}}
 if(subj==="s"&&code.size){let bc="",bq=0;code.forEach((x,c)=>{if(x.q>bq){bq=x.q;bc=c}});if(bc)ins.push({t:"top",c:bc,q:bq,n:code.get(bc).st.size})}
 else if(subj==="s"&&g1==="c"&&rows.length&&rows[0].q>0)ins.push({t:"top",c:rows[0].k,q:rows[0].q,n:0});
 if((subj==="s"||subj==="p")&&byDay.size>=14){const W=[0,0,0,0,0,0,0],WN=[0,0,0,0,0,0,0];let s=0;byDay.forEach((v,d)=>{const w=new Date(d+"T12:00:00").getDay();W[w]+=v;WN[w]++;s+=v});const av=s/byDay.size;let bw=-1,bv=0;for(let w=0;w<7;w++)if(WN[w]>=2&&W[w]/WN[w]>bv){bv=W[w]/WN[w];bw=w}if(bw>=0&&av>0)ins.push({t:"wd",w:bw,p:bv/av-1})}
 if(subj==="s"&&T.ret>0&&T.q+T.ret>0)ins.push({t:"ret",q:T.ret,p:T.ret/(T.q+T.ret)});
 if(subj==="b"&&T.out>0)ins.push({t:"out",n:T.out});
 if(subj==="z"&&fr)ins.push({t:"fresh",n:fr,q:frq});
 return {subj,g1,g2,tb,main,rows,tot,len,cmp:cp,valOk,valWhy,ser:{keys,cur:ser.cur,cmp:ser.cmp,acur:ser.acur,acmp:ser.acmp},ins,bad:CS?CS.bad:[],codesN:CS?CS.set.size:-1};
}
export const soldReset=()=>{SOLDC={}};
export const askReset=()=>{ASKC=null};// جدول العبارات يُبنى من جديد بعد تعديل الحدود الخاصة والأسماء
export {ENV,N,SEP,addDays,arDig,dIx,daysOf,dim,eachCell,exSet,minOf,mnyK,near,nmIdx,nmStem,p2,parts,r2,rcFlat,soldOf,thruOf,way,wkey,ymd,zk};

/* ============ 🧮 (v457) «النواقص» بالحساب المتفق عليه مع محمد (13 ديسمبر، معاينة v456) ============
   المطلوب لكل فرع × كود × لون × مقاس = بيعه اليومي × أيام الفرع.
   • البيع اليومي = صافي مبيعات الكود واللون في الفرع آخر 56 يوماً ÷ 56 × موسم السنة الماضية (الأسابيع الثلاثة الجاية ÷ الثمانية قبلها،
     للكود واللون لو باع 20+، وإلا لكل أصناف المورد لو باعت 60+، وإلا 1؛ بين 0.6 و2)، موزّعاً على المقاسات بنسبة بيع الفرع من أول السنة (أو كل الفروع لو بيعه أقل من 3).
   • أيام الفرع = كل كم يوماً يستلم (الوسيط) + مدة وصول التحويل (أبطأ 10%) + 3 أيام أمان، من تحويلات آخر 15 أسبوعاً.
   • المطلوب حقيقي لو المتوقع نصف قطعة أو أكثر؛ وإلا «مقاس ناقص من التشكيلة»: قطعة لمقاس بيع في الفرع هذه السنة والكود واللون باع قطعتين+ آخر 56 يوماً (بلا شراء).
   • في الطريق = سندات عمرها 14 يوماً أو أقل؛ الأقدم «سندات قديمة معلّقة» لا تُحسب.
   • الحل: المستودع ← فرع عنده أكثر من بيع 60 يوماً ← شراء (الأصناف النشطة فقط). المتكدّس = فرع أُخذ منه لفرع آخر. */
export const ND={safe:3,win:56,hi:60,stale:14,ly:21,cyw:105,notbr:/SERVER|EVENT|QATAR|DEFAULT|ABHA/i};
const ndT=s=>Date.parse(s+"T00:00:00Z"),ndDD=(a,b)=>Math.round((ndT(b)-ndT(a))/864e5);
const ndMed=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:null},ndPct=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(a.length*p))]:null};
export const ndSc=s=>String(s==null?"":s).split("-")[0].trim();
// إيقاع كل فرع من سطور التحويلات {to, st (4 = استُلم), day, rday}
export function ndCycle(trf,today,names,o){
 o=Object.assign({},ND,o||{});const from=addDays(today,-o.cyw),rd={},ld={};
 for(const r of trf||[]){if(!r||N(r.st)!==4||!r.rday)continue;const rday=String(r.rday).slice(0,10);if(rday<from||rday>today)continue;const t=ndSc(r.to);(rd[t]=rd[t]||new Set()).add(rday);(ld[t]=ld[t]||[]).push(Math.max(0,ndDD(String(r.day).slice(0,10),rday)))}
 const out={};for(const s of names){const k=ndSc(s),d=[...(rd[k]||[])].sort(),g=[];for(let i=1;i<d.length;i++)g.push(ndDD(d[i-1],d[i]));
  const m=ndMed(g),p=ndPct(ld[k]||[],0.9),gap=Math.min(14,m||7),lead=Math.min(10,p==null?3:p);out[s]={gap,lead,days:gap+lead+o.safe,n:d.length}}
 return out;
}
// D = بيانات تحليل المخزون (اللقطة + شهور المبيعات المحمّلة). o = {today, end (آخر يوم مبيعات، افتراضياً today), wh, ex:Set, trf:[...], tr:[سطور السندات], act:code=>bool, hid:Set, brOk:name=>bool}
// الشهور اللازمة: آخر 56 يوماً حتى end + نفس الأسابيع من السنة الماضية
export function ndMonths(today,end,o){o=Object.assign({},ND,o||{});end=end||today;const y0=addDays(today,-365),a=months(addDays(y0,-o.win),addDays(y0,o.ly-1)),b=months(addDays(end,-(o.win-1)),end);return a.concat(b.filter(m=>a.indexOf(m)<0))}
export function ndCalc(D,o){
 o=Object.assign({},ND,o||{});const today=o.today,end=o.end||today,ex=o.ex||new Set(),hid=o.hid||new Set(),act=o.act||(()=>true),brOk=o.brOk||(()=>true),tiW=D.sti.get(o.wh);
 const isBr=ti=>ti!==tiW&&!ex.has(D.st[ti])&&!o.notbr.test(D.st[ti]||"")&&brOk(D.st[ti]);
 const w0=addDays(end,-(o.win-1)),y0=addDays(today,-365),yN1=addDays(y0,o.ly-1),yP0=addDays(y0,-o.win),yP1=addDays(y0,-1);
 const cc=ki=>{const k=D.k[ki];return k[0]+SEP+k[1]},rate=new Map(),brs=new Set(),yN=new Map(),yP=new Map(),gN=new Map(),gP=new Map(),inc=(m,k,n)=>m.set(k,(m.get(k)||0)+n);
 for(const ym of Object.keys(D.d)){if(ym<yP0.slice(0,7)||ym>today.slice(0,7))continue;const r=D.d[ym];
  for(let i=0;i<r.length;i+=5){const ti=r[i+1];if(!isBr(ti))continue;const ki=r[i],day=ym+"-"+p2(r[i+2]),n=N(r[i+3]);
   if(day>=w0&&day<=end){if(n>0)brs.add(ti);inc(rate,ti+"#"+cc(ki),n)}
   else if(day>=yP0&&day<=yN1){const g=D.k[ki][3],ny=day>=y0;inc(ny?yN:yP,cc(ki),n);if(g>=0)inc(ny?gN:gP,g,n)}}}
 const cl=f=>Math.max(0.6,Math.min(2,f)),sea=(k,g)=>{const p=yP.get(k)||0;if(p>=20)return cl(((yN.get(k)||0)/o.ly)/(p/o.win));const q=g>=0?gP.get(g)||0:0;return q>=60?cl(((gN.get(g)||0)/o.ly)/(q/o.win)):1};
 const B=[...brs].sort((a,b)=>D.st[a]<D.st[b]?-1:1),names=B.map(ti=>D.st[ti]),cyc=ndCycle(o.trf,today,names,o);
 // السندات: في الطريق (14 يوماً أو أقل) والقديمة المعلّقة
 const scTi=new Map();D.st.forEach((s,ti)=>{const k=ndSc(s);if(!scTi.has(k))scTi.set(k,ti)});
 const tiOf=s=>{const t=D.sti.get(s);return t!==undefined?t:scTi.get(ndSc(s))},INC=new Map(),SG=new Map();
 for(const r of o.tr||[]){if(!r||!(N(r.qty)>0))continue;const day=String(r.day||"").slice(0,10),age=/^\d{4}-\d{2}-\d{2}$/.test(day)?ndDD(day,today):0;
  if(age<=o.stale){const ti=tiOf(r.to),ki=D.ki.get(r.code+SEP+r.color+SEP+r.size);if(ti!==undefined&&ki!==undefined)inc(INC,ki*1000+ti,N(r.qty))}
  else{const k=(r.slip||"@"+day)+"|"+r.from+"|"+r.to;let g=SG.get(k);if(!g){g={slip:r.slip||"",day,from:r.from,to:r.to,q:0,age};SG.set(k,g)}g.q+=N(r.qty)}}
 const stale=[...SG.values()].sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:0);
 // الخانات
 const all=[],pool=new Map(),sur=new Map(),codes=[...D.code.keys()].filter(c=>!hid.has(c));
 for(const c of codes){const ks=D.code.get(c),byC=new Map(),isAct=!!act(c);
  for(const ki of ks){const a=D.q[ki],m=new Map();let w=0;if(a)for(let j=0;j<a.length;j+=4){m.set(a[j],[Math.max(0,N(a[j+1])),Math.max(0,N(a[j+2]))]);if(a[j]===tiW)w=Math.max(0,N(a[j+1]))}
   pool.set(ki,w);const cl=D.k[ki][1];let L=byC.get(cl);if(!L){L=[];byC.set(cl,L)}L.push({ki,m,w})}
  for(const [cl,L] of byC){const k=c+SEP+cl,s1=sea(k,D.k[L[0].ki][3]),allS=L.map(v=>B.reduce((t,ti)=>t+((v.m.get(ti)||[0,0])[1]),0)),allT=allS.reduce((a,b)=>a+b,0);
   for(const ti of B){const r56=Math.max(0,rate.get(ti+"#"+k)||0),st=L.map(v=>(v.m.get(ti)||[0,0])[1]),stT=st.reduce((a,b)=>a+b,0),cy=cyc[D.st[ti]];
    L.forEach((v,j)=>{const q=v.m.get(ti)||[0,0],on=q[0],ytd=q[1],ic=INC.get(v.ki*1000+ti)||0;
     const sh=stT>=3?st[j]/stT:allT>0?allS[j]/allT:1/L.length,d=r56/o.win*sh*s1,ex2=d*cy.days,tgt=ex2>=0.5?Math.ceil(ex2):0,gp0=!tgt&&r56>=2&&ytd>0;
     if(!on&&!ytd&&!tgt&&!ic)return;
     const need=Math.max(0,tgt-on-ic),gp=!need&&gp0&&!on&&!ic,keep=d>0?Math.max(tgt,Math.ceil(d*o.hi)):0,sp=Math.max(0,on-keep);
     const x={ki:v.ki,ti,on,inc:ic,ytd,d,cov:d>0?on/d:on>0?9999:0,tgt,days:cy.days,s:need>0?(on===0?"out":"low"):gp?"gap":"ok",wh:v.w,need:need||(gp?1:0),sur:sp,sur0:sp,fx:[],left:0,res:"",act:isAct};
     all.push(x);if(sp>0){let a=sur.get(v.ki);if(!a){a=[];sur.set(v.ki,a)}a.push(x)}})}}}
 sur.forEach(a=>a.sort((p,q)=>q.sur-p.sur));
 const rk={out:0,low:1,gap:2},T={out:0,low:0,gap:0,over:0,need:0,wh:0,tr:0,buy:0,left:0};
 all.filter(x=>x.need>0).sort((a,b)=>rk[a.s]-rk[b.s]||b.d-a.d).forEach(x=>{let r=x.need;const w=Math.min(r,pool.get(x.ki)||0);
  if(w>0){pool.set(x.ki,pool.get(x.ki)-w);r-=w;x.fx.push({t:"wh",q:w})}
  for(const y of sur.get(x.ki)||[]){if(r<=0)break;if(y.ti===x.ti||y.sur<=0)continue;const t=Math.min(r,y.sur);y.sur-=t;r-=t;y.used=1;x.fx.push({t:"tr",q:t,ti:y.ti})}
  if(r>0&&x.s!=="gap"&&x.act){x.fx.push({t:"buy",q:r});r=0}x.left=r;
  if(x.fx.length)x.res=x.fx.slice().sort((a,b)=>b.q-a.q)[0].t});
 const L=all.filter(x=>{if(x.used&&x.s==="ok")x.s="over";return x.s!=="ok"});
 for(const x of L){T[x.s]++;if(x.s!=="over")T.need+=x.need;for(const f of x.fx)T[f.t]+=f.q;T.left+=x.left}
 return {L,B,names,cyc,stale,T,today,win:o.win,hi:o.hi,safe:o.safe,stl:o.stale};
}
