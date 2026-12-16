// 📞 (v483) تذاكر شكاوى العملاء: أول جزء من «خدمة العملاء» (طلب محمد، 15 ديسمبر 2026).
// يفتح التذكرة الفرع (لعميل عنده) أو صاحب صلاحية «خدمة العملاء» p.cs، ويستلمها ويحلّها p.cs (والأدمن ومالك النظام).
// cst/{id} = {no, ts, dt, br, brn, cu:{n,ph}, ty, hi?, k?, nm?, cl?, sz?, inv?, ivd?, tx, by:{e,n,src:"br"|"cs"}, st:"nw"|"wk"|"br"|"dn",
//             as?:{e,n,at}, rs?:{e,n,at,nt}, h:[{s,e,n,at,nt?}]}  — كل خطوة = سطر واحد جديد في h (القواعد cs_write)
// 🧾 (v485) «عرض الفاتورة»: csinv/{id} = {br,no,by,at,st:"w"} ← برنامج الربط يرد {st:"ok"|"nf"|"to", r:{tx,at,d:[{dt,s,t?,ph?,l:[[كود,صنف,لون,مقاس,كمية,مبلغ]]}]}}
// (v486) t = إجمالي الفاتورة (يُحفظ في التذكرة ivt)، ph = جوال العميل من الفاتورة (يملأ خانة الجوال؛ لا اسم ولا عنوان)
// الصور: cst/{id}/x/2..5 (صاحب التذكرة وهي جديدة). كلاسات هذا الملف تبدأ بـ cs- والنافذة #csm. المتأخرة = مفتوحة منذ أكثر من 48 ساعة (عرض فقط).
import {collection,doc,getDoc,setDoc,deleteDoc,onSnapshot,query,where,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {E,N,fmt,today} from "./cust.js";
import {multiPick,saveExtras,loadAtts} from "./att.js";
import {zoomGallery} from "./zoom.js";
import {fltNew,fltBar,fltHit,fltOn} from "./tzflt.js";
const g=id=>document.getElementById(id);
const lc=s=>String(s||"").toLowerCase();
const toEn=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const H=36e5,D=864e5,LATE=48*H,LIVE=400;
let X=null,un=[],ALL=new Map(),VID=null,VSIG="",ACT="",MP=null,DRAFT=null,BUSY=false,SUB="l",SHOWN=40,ATT=new Map(),DEEP="";
const F=fltNew();
// الأنواع: [الأيقونة، الاسم]
const TY={ex:["🔁","استبدال أو استرجاع"],df:["⚠","عيب في المنتج"],sz:["📏","مقاس أو لون غير متوفر"],on:["🚚","تأخر طلب أونلاين"],sv:["🙋","تعامل الموظف"],pr:["🏷","سعر أو عرض"],ot:["💬","شكوى أخرى"]};
const TYK=Object.keys(TY);
// الحالات: [الاسم، الكلاس]
const ST={nw:["جديدة","cs-nw"],wk:["قيد المعالجة","cs-wk"],br:["عند الفرع","cs-br"],dn:["تم الحل","cs-dn"]};
const HS={new:"فُتحت التذكرة",tk:"استلمها",tr:"حُوّلت إلى الفرع",rp:"ردّ الفرع",nt:"ملاحظة",dn:"تم الحل",ro:"أُعيد فتحها",hi:"صارت عاجلة",lo:"صارت عادية"};
const CSS=`
.cs{display:grid;gap:14px}
.cs-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.cs-top h2{margin:0;font-size:22px;flex:1;min-width:0}
.cs-bt{font:inherit;font-weight:700;border-radius:12px;padding:10px 16px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;min-height:42px}
.cs-bt.cs-p{background:#2a1d2c;border-color:#2a1d2c;color:#fff}.cs-bt.cs-g{background:#6f7d45;border-color:#6f7d45;color:#fff}.cs-bt.cs-r{color:#c4362b;border-color:#c4362b}.cs-bt.cs-s{padding:6px 12px;font-size:14px;min-height:36px}.cs-bt:disabled{opacity:.6;cursor:default}
.cs-tabs{display:flex;gap:6px;flex-wrap:wrap}.cs-tabs button{font:inherit;font-weight:700;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:7px 16px;cursor:pointer}.cs-tabs button.on{background:#2a1d2c;border-color:#2a1d2c;color:#fff}
.cs-kp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.cs-kp button{font:inherit;text-align:start;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:16px;padding:12px 14px;cursor:pointer;display:grid;gap:2px}
.cs-kp button b{font-size:28px;line-height:1.2}.cs-kp button small{color:var(--mut);font-size:14px}.cs-kp button.on{border-color:#8a5a83;box-shadow:inset 0 0 0 1.5px #8a5a83}
.cs-kp .cs-nw b{color:#3d7cc9}.cs-kp .cs-wk b{color:#b8720f}.cs-kp .cs-br b{color:#8a5a83}.cs-kp .cs-lt b{color:#c4362b}
.cs-list{display:grid;gap:8px}
.cs-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;border:1.5px solid var(--line);background:var(--card);border-radius:14px;padding:12px 14px;cursor:pointer;text-align:start;font:inherit;color:var(--ink);width:100%}
.cs-row:hover{border-color:#b48aab}.cs-row.cs-hi{border-inline-start:5px solid #c4362b}.cs-row.cs-lt{background:#fdecea}
.cs-row .cs-m{min-width:0}.cs-row .cs-m b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cs-row .cs-m small{display:block;color:var(--mut);font-size:13px;line-height:1.7}
.cs-row .cs-e{display:grid;gap:4px;justify-items:end}
.cs-tg{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:800;border-radius:999px;padding:2px 10px;white-space:nowrap;background:#f3edf1;color:#5f3a59}
.cs-tg.cs-nw{background:#e3f0fb;color:#1c4f86}.cs-tg.cs-wk{background:#fff1d6;color:#8a5a00}.cs-tg.cs-br{background:#f2e5ee;color:#5f3a59}.cs-tg.cs-dn{background:#e9ecd9;color:#3f4a22}.cs-tg.cs-r{background:#fdecea;color:#8a2218}
.cs-tgs{display:flex;gap:5px;flex-wrap:wrap;margin-top:4px}
.cs-empty{text-align:center;padding:26px 10px;color:var(--mut);border:1.5px dashed var(--line);border-radius:14px}
.cs-more{font:inherit;width:100%;padding:10px;border:1.5px dashed var(--line);border-radius:12px;background:none;color:var(--ink);cursor:pointer}
#csm{position:fixed;inset:0;z-index:70;background:rgba(20,16,21,.55);display:none;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto}
#csm.on{display:flex}
.cs-k{background:var(--card);color:var(--ink);border-radius:20px;width:min(640px,100%);padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.3);display:grid;gap:12px}
.cs-k h3{margin:0;font-size:20px}.cs-k label{font-weight:700;font-size:14px;display:block;margin-bottom:4px}
.cs-k input,.cs-k select,.cs-k textarea{font:inherit;width:100%;box-sizing:border-box;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg);color:var(--ink)}
.cs-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.cs-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.cs-ty{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}
.cs-ty button{font:inherit;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:9px 10px;cursor:pointer;text-align:start}.cs-ty button.on{border-color:#8a5a83;background:#f2e5ee}
.cs-prev{border-radius:12px;padding:9px 12px;background:#fff1d6;color:#8a5a00;font-size:14px;line-height:1.7}.cs-prev button{font:inherit;font-weight:700;border:0;background:none;color:#1c4f86;cursor:pointer;padding:0 4px;text-decoration:underline}
.cs-chk{display:flex!important;align-items:center;gap:8px;font-weight:700}.cs-chk input{width:20px;height:20px}
.cs-act{display:flex;gap:8px;flex-wrap:wrap}
.cs-hd{display:flex;align-items:flex-start;gap:10px}.cs-hd .cs-t{flex:1;min-width:0}.cs-hd small{color:var(--mut)}
.cs-in{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.cs-in div{background:var(--bg);border-radius:12px;padding:8px 12px}.cs-in small{display:block;color:var(--mut);font-size:12px}.cs-in b{font-size:15px;word-break:break-word}
.cs-in a{color:#1c4f86;font-weight:800;text-decoration:none}
.cs-tx{background:var(--bg);border-radius:12px;padding:10px 12px;line-height:1.8;white-space:pre-wrap;word-break:break-word}
.cs-rs{border-radius:12px;padding:10px 12px;background:#e9ecd9;color:#3f4a22;line-height:1.8}
.cs-ims{display:flex;gap:8px;flex-wrap:wrap}.cs-ims img{width:84px;height:84px;object-fit:cover;border-radius:10px;cursor:zoom-in;border:1px solid var(--line)}
.cs-tl{display:grid;gap:0;border-inline-start:2px solid var(--line);margin-inline-start:8px;padding-inline-start:14px}
.cs-tl div{position:relative;padding:6px 0;font-size:14px;line-height:1.7}.cs-tl div::before{content:"";position:absolute;inset-inline-start:-21px;top:12px;width:12px;height:12px;border-radius:50%;background:#b48aab}
.cs-tl div.cs-h-dn::before{background:#6f7d45}.cs-tl div.cs-h-tr::before{background:#8a5a83}.cs-tl div.cs-h-rp::before{background:#3d7cc9}.cs-tl div.cs-h-ro::before,.cs-tl div.cs-h-hi::before{background:#c4362b}
.cs-tl small{color:var(--mut)}.cs-tl q{display:block;quotes:none;color:var(--ink);background:var(--bg);border-radius:10px;padding:4px 10px;margin-top:2px}
.cs-nb{border:1.5px solid #b48aab;border-radius:14px;padding:12px;display:grid;gap:8px}
.cs-err{border-radius:10px;padding:8px 12px;background:#fdecea;color:#8a2218;font-weight:700}
.cs-rp{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:12px}
.cs-rc{border:1.5px solid var(--line);background:var(--card);border-radius:16px;padding:14px;display:grid;gap:8px;align-content:start}.cs-rc h4{margin:0;font-size:16px}
.cs-rt{width:100%;border-collapse:collapse;font-size:14px}.cs-rt th,.cs-rt td{padding:6px 4px;border-bottom:1px solid var(--line);text-align:start}.cs-rt td.cs-n{text-align:center;font-weight:700}
.cs-bar{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) auto;gap:8px;align-items:center;font-size:14px}.cs-bar i{display:block;height:10px;border-radius:6px;background:#b48aab}
#bcs{margin-top:20px}
.cs-ivb{display:flex;gap:8px;align-items:stretch}.cs-ivb input{flex:1;min-width:0}.cs-ivb .cs-bt{white-space:nowrap}
.cs-ivw{border-radius:12px;padding:9px 12px;background:var(--bg);color:var(--mut);font-size:14px;line-height:1.7;margin-top:6px}
.cs-ivw button{font:inherit;font-weight:700;border:0;background:none;color:#1c4f86;cursor:pointer;padding:0 4px;text-decoration:underline}
.cs-ivd{margin-top:8px;border:1.5px solid var(--line);border-radius:12px;overflow:hidden}
.cs-ivd>b{display:block;padding:8px 12px;background:var(--bg);font-size:14px}
.cs-ivh{display:flex;flex-wrap:wrap;gap:4px 14px;padding:8px 12px;border-top:1px solid var(--line);font-size:14px}.cs-ivh b{font-size:16px}.cs-ivhn{display:block;margin-top:4px;font-size:13px;color:var(--mut)}
.cs-ivl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;width:100%;font:inherit;text-align:start;border:0;border-top:1px solid var(--line);background:var(--card);color:var(--ink);padding:8px 12px;cursor:pointer}
.cs-ivl small{color:var(--mut);font-size:12px}.cs-ivl em{font-style:normal;font-weight:700;grid-row:span 2;align-self:center}
.cs-ivl.on{background:#f2e5ee;box-shadow:inset 4px 0 0 #8a5a83}.cs-ivl.cs-rt em{color:#c4362b}
@media (max-width:620px){.cs-kp{grid-template-columns:repeat(2,minmax(0,1fr))}.cs-g3{grid-template-columns:minmax(0,1fr)}.cs-in{grid-template-columns:minmax(0,1fr)}}
:where([data-theme=dark]) .cs-bt.cs-p,:where([data-theme=dark]) .cs-tabs button.on{background:#b48aab;border-color:#b48aab;color:#2a1d2c}
:where([data-theme=dark]) .cs-row.cs-lt{background:#40191a}:where([data-theme=dark]) .cs-prev{background:#3a2a08;color:#f6c770}:where([data-theme=dark]) .cs-rs{background:#262a1b;color:#d3dcae}
:where([data-theme=dark]) .cs-ty button.on{background:#382d3b}:where([data-theme=dark]) .cs-err{background:#40191a;color:#f1a5a0}
:where([data-theme=dark]) .cs-tg.cs-nw{background:#14304d;color:#9cc7f0}:where([data-theme=dark]) .cs-tg.cs-wk{background:#3a2a08;color:#f6c770}:where([data-theme=dark]) .cs-tg.cs-br{background:#382d3b;color:#e3c8dd}:where([data-theme=dark]) .cs-tg.cs-dn{background:#262a1b;color:#d3dcae}:where([data-theme=dark]) .cs-tg.cs-r{background:#40191a;color:#f1a5a0}
`;
const isBr=()=>!!X&&X.mode==="branch";
const meE=()=>lc(X&&X.me&&X.me.e);
const meN=()=>String(isBr()?(X.brn||X.code):(X.me&&(X.me.n||X.me.e))||"").slice(0,60)||meE().slice(0,60);
const canAct=()=>!!X&&!isBr()&&X.can===true;
const isOwner=()=>!!X&&X.owner===true;
const hm=t=>new Date(N(t)).toLocaleString("en-GB",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
const brName=c=>(X&&X.branches?X.branches():[]).map(String).find(b=>b.slice(0,3)===c)||c;
const rowsAll=()=>[...ALL.values()];
const isLate=r=>r.st!=="dn"&&Date.now()-N(r.ts)>LATE;
const ageTxt=t=>{const h=Math.max(0,Math.floor((Date.now()-N(t))/H));return h<1?"الآن":h<48?`منذ ${h} ساعة`:`منذ ${Math.floor(h/24)} يوم`};
const tyOf=r=>TY[r&&r.ty]||TY.ot;
const stOf=r=>ST[r&&r.st]||ST.nw;
const lastH=r=>(Array.isArray(r.h)&&r.h.length?r.h[r.h.length-1]:{})||{};
const prevOf=(ph,id)=>!ph?[]:rowsAll().filter(r=>r.id!==id&&r.cu&&r.cu.ph===ph).sort((a,b)=>N(b.ts)-N(a.ts));
const clean=r=>{const o=Object.assign({},r);delete o.id;return o};
// ما ينتظر إجرائي: جديدة (لخدمة العملاء)، أو رد الفرع على تذكرة استلمتُها أو بلا مستلم. والفرع: ما حُوّل إليه
const mine=r=>isBr()?r.st==="br":canAct()&&(r.st==="nw"||(r.st==="wk"&&lastH(r).s==="rp"&&(!r.as||lc(r.as.e)===meE())));
export const csCount=()=>X?rowsAll().filter(mine).length:0;
export const csLate=()=>X&&!isBr()?rowsAll().filter(isLate).length:0;
export const csOn=()=>!!X;
// 🗂 أقسام القائمة الجانبية
export const csSubs=()=>X&&!isBr()?[["l","التذاكر"],["r","التقارير"]]:[];
export const csSub=()=>SUB;
export function csGo(v){if(v==="l"||v==="r")SUB=v}
// ---------- البداية ----------
// ctx (اللوحة): {db,toast,mode:"wh",me:{e,n},can,owner,branches(),redraw,active(),ping(id),badge()}
// ctx (الفرع):  {db,toast,mode:"branch",code,brn,me:{e,n},ping(id)}
export function initCs(ctx){
 stopCs();X=ctx;
 if(!g("cs-css")){const s=document.createElement("style");s.id="cs-css";s.textContent=CSS;document.head.appendChild(s)}
 if(isBr()){let h=g("bcs");if(!h){h=document.createElement("div");h.id="bcs";const w=document.querySelector(".w"),a=g("hist");if(w)w.insertBefore(h,a?a.nextSibling:null)}}
 const col=collection(X.db,"cst"),qq=isBr()?query(col,where("br","==",X.code)):query(col,where("ts",">=",Date.now()-LIVE*D));
 un.push(onSnapshot(qq,sn=>{ALL=new Map(sn.docs.map(d=>[d.id,Object.assign({id:d.id},d.data())]));changed()},()=>{}));
 if(!window.__csc){window.__csc=1;document.addEventListener("click",click);document.addEventListener("input",input);document.addEventListener("change",input)}
 paintBr();
}
export function stopCs(){un.forEach(f=>{try{f()}catch(e){}});un=[];ALL=new Map();ATT=new Map();closeM();const h=g("bcs");if(h)h.remove();SHOWN=40;DEEP="";X=null}
export function csOpen(id){if(!X)return;if(ALL.has(id))view(id);else DEEP=id}
function changed(){
 if(!X)return;
 if(DEEP&&ALL.has(DEEP)){const d=DEEP;DEEP="";view(d)}
 paintBr();
 if(!isBr()){if(X.active&&X.active()){if(X.redraw)X.redraw()}else if(X.badge)X.badge()}
 liveView();
}
// ---------- القائمة ----------
function row(r,i){
 const t=tyOf(r),s=stOf(r),lt=isLate(r),pv=prevOf(r.cu&&r.cu.ph,r.id).length,l=lastH(r);
 const tags=[`<span class="cs-tg ${s[1]}">${s[0]}</span>`];
 if(N(r.hi))tags.push('<span class="cs-tg cs-r">🔥 عاجلة</span>');
 if(lt)tags.push(`<span class="cs-tg cs-r">⏰ متأخرة</span>`);
 if(pv)tags.push(`<span class="cs-tg">🔁 له ${pv} شكوى سابقة</span>`);
 if(r.st==="wk"&&l.s==="rp")tags.push('<span class="cs-tg cs-br">💬 ردّ الفرع</span>');
 if(mine(r)&&!isBr())tags.push('<span class="cs-tg cs-nw">👤 بانتظارك</span>');
 const who=isBr()?(r.as?`<bdi data-notr>${E(r.as.n)}</bdi>`:"لم تُستلم بعد"):`<bdi dir="ltr" data-notr>${E(r.brn||brName(r.br))}</bdi>`;
 return `<button type="button" class="cs-row${N(r.hi)?" cs-hi":""}${lt?" cs-lt":""}" data-cs="view" data-id="${E(r.id)}" style="--i:${Math.min(i,10)}">
 <span class="cs-m"><b>${t[0]} <bdi data-notr>${E(r.cu&&r.cu.n||"")}</bdi> · ${t[1]}</b><small><bdi dir="ltr">${E(r.no||"")}</bdi> · ${who} · ${ageTxt(r.ts)}${r.k?` · <bdi dir="ltr" data-notr>${E(r.k)}</bdi>`:""}</small><span class="cs-tgs">${tags.join("")}</span></span>
 <span class="cs-e">${r.as&&!isBr()?`<small><bdi data-notr>${E(r.as.n)}</bdi></small>`:""}</span></button>`;
}
// 🔎 (v486) الجوال بكل صيغه: المحفوظ 05xxxxxxxx، ويُبحث عنه أيضاً بـ 966… و+966… (وبلا الصفر يطابق تلقائياً)
const phAlt=p=>{p=String(p||"");return /^05[0-9]{8}$/.test(p)?["966"+p.slice(1),"+966"+p.slice(1)]:[]};
const hitOf=r=>fltHit(F,{t:[r.no,r.brn,r.br,r.cu&&r.cu.n,r.cu&&r.cu.ph].concat(phAlt(r.cu&&r.cu.ph),[r.k,r.nm,r.cl,r.sz,r.inv,r.ivs,r.tx,tyOf(r)[1],r.as&&r.as.n]),d:r.ts,o:{st:r.st,br:r.br,ty:r.ty,lt:isLate(r)?"1":""}});
function fltOpt(A){
 const brs=new Map();A.forEach(r=>{if(!brs.has(r.br))brs.set(r.br,String(r.brn||brName(r.br)))});
 return {ph:"ابحث برقم الجوال أو رقم الفاتورة أو رقم الشكوى أو اسم العميل أو الكود",d:"تاريخ الشكوى",sel:[
  {k:"st",l:"كل الحالات",v:Object.keys(ST).map(k=>[k,ST[k][0],1])},
  {k:"ty",l:"كل الأنواع",v:TYK.map(k=>[k,TY[k][1],1])},
  {k:"br",l:"كل الفروع",v:[...brs].sort((a,b)=>a[0]<b[0]?-1:1).map(x=>[x[0],x[1],0])}]};
}
function kpis(A){
 const c=k=>A.filter(r=>r.st===k).length,lt=A.filter(isLate).length,on=k=>(k==="lt"?F.o.lt==="1":F.o.st===k&&!F.o.lt)?" on":"";
 return `<div class="cs-kp">${["nw","wk","br"].map(k=>`<button type="button" class="cs-${k}${on(k)}" data-cs="kp" data-id="${k}"><b>${c(k)}</b><small>${ST[k][0]}</small></button>`).join("")}<button type="button" class="cs-lt${on("lt")}" data-cs="kp" data-id="lt"><b>${lt}</b><small>⏰ متأخرة (أكثر من 48 ساعة)</small></button></div>`;
}
function listHtml(){
 const A=rowsAll(),vis=A.filter(hitOf).sort((a,b)=>(a.st==="dn")-(b.st==="dn")||N(b.hi)-N(a.hi)||N(b.ts)-N(a.ts)),opt=fltOpt(A);opt.n=vis.length;opt.tot=A.length;
 return `${kpis(A)}${fltBar("cs",F,opt,()=>{SHOWN=40;if(X&&X.redraw)X.redraw()})}
 ${vis.length?`<div class="cs-list">${vis.slice(0,SHOWN).map(row).join("")}</div>${vis.length>SHOWN?`<button type="button" class="cs-more" data-cs="more">عرض المزيد (${vis.length-SHOWN})</button>`:""}`:`<div class="cs-empty">${fltOn(F)?"لا توجد نتائج بهذه الفلاتر":"لا توجد شكاوى بعد"}</div>`}`;
}
// ---------- التقارير (على نفس الفلاتر) ----------
function repHtml(){
 const A=rowsAll(),vis=A.filter(hitOf),opt=fltOpt(A);opt.n=vis.length;opt.tot=A.length;
 const by=new Map();vis.forEach(r=>{const k=r.br;if(!by.has(k))by.set(k,{n:String(r.brn||brName(k)),t:0,o:0,l:0,d:0,h:0});const b=by.get(k);b.t++;if(r.st!=="dn")b.o++;if(isLate(r))b.l++;if(r.st==="dn"&&r.rs){b.d++;b.h+=Math.max(0,N(r.rs.at)-N(r.ts))/H}});
 const brs=[...by.values()].sort((a,b)=>b.t-a.t);
 const ty=TYK.map(k=>[k,vis.filter(r=>r.ty===k).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),mx=ty.length?ty[0][1]:1;
 const ks=new Map();vis.forEach(r=>{if(r.k){const k=String(r.k).trim().toUpperCase();ks.set(k,(ks.get(k)||0)+1)}});
 const kl=[...ks].sort((a,b)=>b[1]-a[1]).slice(0,10);
 const ph=new Map();vis.forEach(r=>{const p=r.cu&&r.cu.ph;if(p)ph.set(p,(ph.get(p)||0)+1)});const rep=[...ph.values()].filter(n=>n>1).length;
 const dn=vis.filter(r=>r.st==="dn"&&r.rs),avg=dn.length?dn.reduce((s,r)=>s+Math.max(0,N(r.rs.at)-N(r.ts)),0)/dn.length/H:0;
 return `${fltBar("cs",F,opt,()=>{if(X&&X.redraw)X.redraw()})}
 <div class="cs-kp"><button type="button" class="cs-nw" disabled><b>${vis.length}</b><small>شكوى</small></button><button type="button" class="cs-wk" disabled><b>${vis.filter(r=>r.st!=="dn").length}</b><small>مفتوحة</small></button><button type="button" class="cs-br" disabled><b>${dn.length?fmt(Math.round(avg*10)/10):"—"}</b><small>متوسط ساعات الحل</small></button><button type="button" class="cs-lt" disabled><b>${rep}</b><small>🔁 عملاء اشتكوا أكثر من مرة</small></button></div>
 ${vis.length?`<div class="cs-rp">
 <div class="cs-rc"><h4>🏬 حسب الفرع</h4><table class="cs-rt"><thead><tr><th>الفرع</th><th>الكل</th><th>مفتوحة</th><th>متأخرة</th><th>متوسط الحل</th></tr></thead><tbody>${brs.map(b=>`<tr><td><bdi dir="ltr" data-notr>${E(b.n)}</bdi></td><td class="cs-n">${b.t}</td><td class="cs-n">${b.o}</td><td class="cs-n">${b.l}</td><td class="cs-n">${b.d?fmt(Math.round(b.h/b.d*10)/10)+" ساعة":"—"}</td></tr>`).join("")}</tbody></table></div>
 <div class="cs-rc"><h4>📊 حسب النوع</h4>${ty.map(x=>`<div class="cs-bar"><span>${TY[x[0]][0]} ${TY[x[0]][1]}</span><i style="width:${Math.max(4,Math.round(x[1]/mx*100))}%"></i><b>${x[1]}</b></div>`).join("")}</div>
 <div class="cs-rc"><h4>🏷 أكثر الأكواد شكوى</h4>${kl.length?`<table class="cs-rt"><thead><tr><th>الكود</th><th>الشكاوى</th></tr></thead><tbody>${kl.map(x=>`<tr><td><bdi dir="ltr" data-notr>${E(x[0])}</bdi></td><td class="cs-n">${x[1]}</td></tr>`).join("")}</tbody></table>`:`<div class="cs-empty">لم يُكتب كود في هذه الشكاوى</div>`}</div>
 </div>`:`<div class="cs-empty">لا توجد شكاوى في هذه الفترة</div>`}`;
}
export function csView(){
 if(!X||isBr())return "";
 return `<div class="cs"><div class="cs-top"><h2>📞 تذاكر الشكاوى</h2>${canAct()?`<button type="button" class="cs-bt cs-p" data-cs="new">➕ تذكرة جديدة</button>`:""}<button type="button" class="cs-bt cs-s" data-cs="csv" title="ملف إكسل">📥 إكسل</button></div>
 <div class="cs-tabs" role="tablist">${csSubs().map(t=>`<button type="button" role="tab" aria-selected="${SUB===t[0]}" class="${SUB===t[0]?"on":""}" data-cs="sub" data-id="${t[0]}">${t[0]==="r"?"📊 ":"📋 "}${t[1]}</button>`).join("")}</div>
 ${SUB==="r"?repHtml():listHtml()}</div>`;
}
// ---------- الفرع ----------
function paintBr(){
 if(!isBr())return;const h=g("bcs");if(!h)return;
 const A0=rowsAll(),A=A0.filter(hitOf).sort((a,b)=>(b.st==="br")-(a.st==="br")||(a.st==="dn")-(b.st==="dn")||N(b.ts)-N(a.ts)),n=A0.filter(mine).length;
 const opt=fltOpt(A0);opt.sel=opt.sel.filter(x=>x.k==="st");opt.n=A.length;opt.tot=A0.length;// 🔎 (v486) بحث الفرع
 h.dataset.n=String(n);
 h.innerHTML=`<div class="cs"><div class="cs-top"><h2>📞 شكاوى العملاء</h2><button type="button" class="cs-bt cs-p" data-cs="new">➕ شكوى جديدة</button></div>
 <div class="cs-sub" style="color:var(--mut);line-height:1.8">سجّل شكوى أي عميل في فرعك (الاسم والجوال إجباريان)، وتتابعها خدمة العملاء. ما يُحوَّل إليكم يظهر أولاً، اكتبوا ما فعلتم وأرسلوا الرد.</div>
 ${n?`<div class="cs-prev">💬 لديكم ${n} شكوى تنتظر ردّكم</div>`:""}
 ${A0.length?fltBar("csb",F,opt,()=>{SHOWN=40;paintBr()}):""}
 ${A.length?`<div class="cs-list">${A.slice(0,SHOWN).map(row).join("")}</div>${A.length>SHOWN?`<button type="button" class="cs-more" data-cs="more">عرض المزيد (${A.length-SHOWN})</button>`:""}`:`<div class="cs-empty">${fltOn(F)?"لا توجد نتائج بهذه الفلاتر":"لا توجد شكاوى بعد"}</div>`}</div>`;
}
// ---------- النافذة ----------
function box(){let m=g("csm");if(!m){m=document.createElement("div");m.id="csm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.addEventListener("click",e=>{if(e.target===m&&m.dataset.v==="view"&&!ACT)closeM()});document.body.appendChild(m)}return m}
function openM(h,v){const m=box();m.innerHTML=`<div class="cs-k">${h}</div>`;m.className="on";m.dataset.v=v||""}
function closeM(){const m=g("csm");if(m){m.className="";m.innerHTML="";m.dataset.v=""}IVQ="";IVR=null;IVD="";IVK="";IVT=null;IVP="";IVS="";VID=null;VSIG="";ACT="";MP=null;DRAFT=null;BUSY=false}
function err(m){X.toast(m,"er");const w=g("csm");if(!w||!w.classList.contains("on"))return;const o=w.querySelector(".cs-err");if(o)o.remove();const a=w.querySelector(".cs-act:last-of-type");if(!a)return;const d=document.createElement("div");d.className="cs-err";d.setAttribute("role","alert");d.textContent=m;a.parentNode.insertBefore(d,a)}
// ---------- تذكرة جديدة ----------
let FT="",IVQ="",IVR=null,IVD="",IVK="",IVT=null,IVP="",IVS="",IVA=false;// (v488) IVA بحث في كل الفروع// (v487) IVS اسم البائع// 🧾 (v486) IVT إجمالي الفاتورة المختارة، IVP الجوال اللي اتملى من الفاتورة
// 🧾 (v485) رقم عشوائي لطلب الفاتورة (csinv/{id}، القواعد: 8–24 حرفاً صغيراً ورقماً)
const rid=()=>{const a="abcdefghijklmnopqrstuvwxyz0123456789";let o="";try{const u=crypto.getRandomValues(new Uint8Array(14));for(let i=0;i<u.length;i++)o+=a[u[i]%36]}catch(e){for(let i=0;i<14;i++)o+=a[Math.floor(Math.random()*36)]}return o};
function form(){
 if(!(isBr()||canAct()))return;DRAFT=null;FT="";IVQ="";IVR=null;IVD="";IVK="";IVT=null;IVP="";IVS="";
 const brs=isBr()?[]:(X.branches?X.branches():[]).map(String).filter(b=>/^\d{3}/.test(b));
 openM(`<h3>📞 ${isBr()?"شكوى عميل جديدة":"تذكرة شكوى جديدة"}</h3>
 ${isBr()?`<div style="color:var(--mut)">الفرع: <bdi dir="ltr" data-notr>${E(X.brn||X.code)}</bdi></div>`:`<div><label for="cs-br">الفرع *</label><select id="cs-br"><option value="">اختر الفرع</option>${brs.map(b=>`<option value="${E(b.slice(0,3))}" data-notr>${E(b)}</option>`).join("")}</select></div>`}
 <div class="cs-g2"><div><label for="cs-cn">اسم العميل *</label><input id="cs-cn" maxlength="60" autocomplete="off" data-notr></div><div><label for="cs-ph">الجوال *</label><input id="cs-ph" maxlength="16" inputmode="tel" dir="ltr" autocomplete="off" placeholder="05xxxxxxxx"></div></div>
 <div id="cs-pv"></div>
 <div><label>نوع الشكوى *</label><div class="cs-ty">${TYK.map(k=>`<button type="button" data-cs="ty" data-id="${k}">${TY[k][0]} ${TY[k][1]}</button>`).join("")}</div></div>
 <div><label for="cs-inv">رقم الفاتورة</label><div class="cs-ivb"><input id="cs-inv" maxlength="40" inputmode="numeric" dir="ltr" autocomplete="off" placeholder="اختياري"><button type="button" class="cs-bt" data-cs="ivget">🔍 عرض الفاتورة</button></div>${isBr()?"":`<small class="cs-ivhn">لا تعرف الفرع؟ اترك الفرع فارغاً واضغط «عرض الفاتورة»، فنبحث في كل الفروع ونختار الفرع وحده.</small>`}<div id="cs-ivr"></div></div>
 <div class="cs-g2"><div><label for="cs-k">الكود</label><input id="cs-k" maxlength="40" dir="ltr" autocomplete="off" placeholder="اختياري"></div><div><label for="cs-nm">الصنف</label><input id="cs-nm" maxlength="80" autocomplete="off" placeholder="اختياري"></div></div>
 <div class="cs-g2"><div><label for="cs-cl">اللون</label><input id="cs-cl" maxlength="40" dir="ltr" autocomplete="off" placeholder="اختياري"></div><div><label for="cs-sz">المقاس</label><input id="cs-sz" maxlength="20" dir="ltr" autocomplete="off" placeholder="اختياري"></div></div>
 <div><label for="cs-tx">تفاصيل الشكوى *</label><textarea id="cs-tx" rows="4" maxlength="1000" placeholder="ماذا حدث؟ وماذا يطلب العميل؟"></textarea></div>
 <label class="cs-chk"><input type="checkbox" id="cs-hi"> 🔥 عاجلة</label>
 <div><label>صور (اختياري، حتى 4)</label><div id="cs-at"></div></div>
 <div class="cs-act"><button type="button" class="cs-bt cs-p" data-cs="save">✅ إرسال الشكوى</button><button type="button" class="cs-bt" data-cs="close">إلغاء</button></div>`,"form");
 MP=multiPick(g("cs-at"),{max:4,toast:X.toast,w:1400,cap:300000,pdf:false});
}
// ---------- 🧾 (v485) عرض الفاتورة: نكتب طلباً، وبرنامج الربط على جهاز المدير يقرؤها من النظام ويرد (عادةً خلال دقيقة) ----------
function ivPaint(r){
 const el=g("cs-ivr");if(!el)return;
 if(!r){el.innerHTML="";return}
 if(r.st==="w"){el.innerHTML=`<div class="cs-ivw">⏳ ${IVA?"نبحث عن الفاتورة في كل الفروع":"نطلب الفاتورة من النظام"}... قد يستغرق ذلك دقيقة${r.s?` (<bdi dir="ltr">${N(r.s)}</bdi> ثانية)`:""} <button type="button" data-cs="ivx">إلغاء</button></div>`;return}
 if(r.st==="nf"){el.innerHTML=`<div class="cs-ivw">لا توجد فاتورة بهذا الرقم ${IVA?"في أي فرع":"في هذا الفرع"} خلال آخر 400 يوم. تأكّد من الرقم، أو اكتب الصنف بنفسك.</div>`;return}
 if(r.st!=="ok"||!r.r||!Array.isArray(r.r.d)||!r.r.d.length){el.innerHTML=`<div class="cs-ivw">⚠ جهاز الربط لا يستجيب الآن. اكتب الصنف بنفسك، ويُحفظ رقم الفاتورة مع الشكوى.</div>`;return}
 const D=r.r.d;
 el.innerHTML=`<div class="cs-ivw">اضغط على الصنف الذي يشتكي منه العميل${D.length>1?`. يوجد ${D.length} فواتير بهذا الرقم، الأحدث أولاً`:""}</div>`+D.map((d,i)=>`<div class="cs-ivd"><b>🧾 <bdi dir="ltr">${E(d.dt)}</bdi> · <bdi dir="ltr" data-notr>${E(d.s)}</bdi></b>${IVA?`<div class="cs-ivh"><span>🏬 الفرع الذي اشترى منه: <b><bdi dir="ltr" data-notr>${E(d.s)}</bdi></b></span></div>`:""}${typeof d.t==="number"||d.ph||d.sp?`<div class="cs-ivh">${typeof d.t==="number"?`<span>إجمالي الفاتورة: <b><bdi dir="ltr">${fmt(d.t)}</bdi> ر.س</b></span>`:""}${d.ph?`<span>📱 جوال العميل: <b><bdi dir="ltr" data-notr>${E(d.ph)}</bdi></b></span>`:""}${d.sp?`<span>👤 البائع: <b data-notr>${E(d.sp)}</b></span>`:""}</div>`:""}${(d.l||[]).map((l,j)=>{const k=i+":"+j,cz=[l[2],l[3]].filter(Boolean).join(" · ");
  return `<button type="button" class="cs-ivl${IVK===k?" on":""}${N(l[4])<0?" cs-rt":""}" data-cs="ivl" data-id="${k}"><span><bdi dir="ltr" data-notr>${E(l[0])}</bdi> <span data-notr>${E(l[1])}</span></span><em><bdi dir="ltr">${N(l[4])<0?"مرتجع ":""}${Math.abs(N(l[4]))} ×${l[5]==null?"":" "+fmt(Math.abs(N(l[5])))+" ر.س"}</bdi></em><small>${cz?`<bdi dir="ltr" data-notr>${E(cz)}</bdi>`:"—"}</small></button>`}).join("")}</div>`).join("");
}
async function ivGet(){
 if(!X)return;
 const br0=String(isBr()?X.code:(g("cs-br")||{}).value||"").slice(0,3),br=!isBr()&&!br0?"*":br0,inp=g("cs-inv"),no=toEn(inp&&inp.value||"").replace(/\s/g,"");
 if(!/^[0-9]{3}$/.test(br)&&br!=="*"){err("اختر الفرع أولاً");return}// 🏬 (v488) بلا فرع = كل الفروع
 if(!/^[0-9]{1,12}$/.test(no)){err("اكتب رقم الفاتورة بالأرقام فقط");if(inp)inp.focus();return}
 if(inp)inp.value=no;
 const id=rid();IVQ=id;IVR=null;IVD="";IVK="";IVA=br==="*";ivPaint({st:"w"});
 try{await withTimeout(setDoc(doc(X.db,"csinv",id),{br,no,by:meE(),at:Date.now(),st:"w"}),15000)}
 catch(e){if(IVQ===id){IVQ="";ivPaint(null)}const w=await failReason(e);err(w==="denied"?"غير مسموح. ربما القواعد (Rules) لم تُحدَّث بعد":FAIL_MSG[w]);return}
 const t0=Date.now();
 const tick=async()=>{
  if(IVQ!==id||!g("cs-ivr"))return;let r=null;
  try{const s=await withTimeout(getDoc(doc(X.db,"csinv",id)),10000);if(s.exists())r=s.data()}catch(e){}
  if(IVQ!==id||!g("cs-ivr"))return;
  if(r&&r.st&&r.st!=="w"){IVQ="";if(r.st==="ok"){IVR=r;const D=r.r&&r.r.d||[];if(D.length===1){ivPhone(D[0].ph);ivBr(D[0].s)}}ivPaint(r);return}
  if(Date.now()-t0>150000){IVQ="";ivPaint({st:"to"});return}
  ivPaint({st:"w",s:Math.round((Date.now()-t0)/1000)});setTimeout(tick,3000)};
 setTimeout(tick,2500);
}
// يملأ خانة الجوال من الفاتورة لو فاضية أو لو كان اتملى قبل كده من الفاتورة (ما يمسحش رقم كتبه الموظف)
function ivPhone(ph){const e=g("cs-ph");if(!e||!ph||!/^\+?[0-9]{7,15}$/.test(String(ph)))return;const cur=phOf(e.value);if(cur&&cur!==IVP)return;e.value=String(ph);IVP=String(ph);pvPaint()}
// 🏬 (v488) يختار فرع الفاتورة في قائمة الفروع (خدمة العملاء فقط، ولو الفرع موجود في القائمة)
function ivBr(s){if(isBr())return;const e=g("cs-br"),b=String(s||"").slice(0,3);if(!e||!/^[0-9]{3}$/.test(b)||e.value===b)return;if([].some.call(e.options,o=>o.value===b))e.value=b}
function ivPick(k){
 const p=String(k||"").split(":"),d=IVR&&IVR.r&&IVR.r.d[+p[0]],l=d&&d.l&&d.l[+p[1]];if(!l)return;
 const put=(id,v)=>{const e=g(id);if(e)e.value=String(v==null?"":v)};
 put("cs-k",String(l[0]||"").slice(0,40));put("cs-nm",String(l[1]||"").slice(0,80));put("cs-cl",String(l[2]||"").slice(0,40));put("cs-sz",String(l[3]||"").slice(0,20));
 IVD=String(d.dt||"").slice(0,16);IVK=k;IVT=typeof d.t==="number"?d.t:null;IVS=String(d.sp||"").slice(0,60);ivPhone(d.ph);ivBr(d.s);ivPaint(IVR);X.toast("✅ اختير الصنف من الفاتورة");
}
const phOf=v=>{v=toEn(v).replace(/[\s\-().]/g,"");return v};
function pvPaint(){
 const el=g("cs-pv");if(!el)return;const ph=phOf((g("cs-ph")||{}).value||"");
 const L=/^\+?[0-9]{7,15}$/.test(ph)?prevOf(ph,""):[];
 el.innerHTML=L.length?`<div class="cs-prev">🔁 لهذا العميل ${L.length} شكوى سابقة: ${L.slice(0,3).map(r=>`<button type="button" data-cs="peek" data-id="${E(r.id)}"><bdi dir="ltr">${E(r.no)}</bdi></button> (${stOf(r)[0]})`).join(" · ")}</div>`:"";
}
async function save(){
 if(BUSY)return;
 const br=isBr()?X.code:(g("cs-br")||{}).value||"",cn=g("cs-cn").value.trim().slice(0,60),ph=phOf(g("cs-ph").value),tx=g("cs-tx").value.trim().slice(0,1000);
 if(!br){err("اختر الفرع");return}
 if(!cn){err("اكتب اسم العميل");g("cs-cn").focus();return}
 if(!/^\+?[0-9]{7,15}$/.test(ph)){err("اكتب رقم جوال صحيحاً (أرقام فقط)");g("cs-ph").focus();return}
 if(!FT){err("اختر نوع الشكوى");return}
 if(!tx){err("اكتب تفاصيل الشكوى");g("cs-tx").focus();return}
 if(MP&&MP.busy()){err("انتظر حتى تجهز الصور");return}
 const ts=Date.now(),dd=new Date(ts),p=n=>String(n).padStart(2,"0"),brn=isBr()?String(X.brn||X.code).slice(0,60):String(brName(br)).slice(0,60);
 const d={no:`CS-${br}-${p(dd.getMonth()+1)}${p(dd.getDate())}-${p(dd.getHours())}${p(dd.getMinutes())}`,ts,dt:today(),br,brn,cu:{n:cn,ph},ty:FT,tx,
  by:{e:X.me.e,n:meN(),src:isBr()?"br":"cs"},st:"nw",h:[{s:"new",e:X.me.e,n:meN(),at:ts}]};
 const k=g("cs-k").value.trim().slice(0,40),nm=g("cs-nm").value.trim().slice(0,80),inv=g("cs-inv").value.trim().slice(0,40);
 if(k)d.k=k;if(nm)d.nm=nm;if(inv)d.inv=inv;if(g("cs-hi").checked)d.hi=1;
 const cl=g("cs-cl").value.trim().slice(0,40),sz=g("cs-sz").value.trim().slice(0,20);if(cl)d.cl=cl;if(sz)d.sz=sz;if(inv&&IVD)d.ivd=IVD;if(inv&&IVD&&IVT!==null)d.ivt=IVT;if(inv&&IVD&&IVS)d.ivs=IVS;// 🧾 (v485، v486 الإجمالي)
 BUSY=true;const btn=document.querySelector('[data-cs="save"]');if(btn){btn.disabled=true;btn.textContent="⏳ جارٍ الإرسال..."}
 if(!DRAFT)DRAFT=doc(collection(X.db,"cst")).id;const id=DRAFT;
 const fin=async()=>{let bad=0;const im=MP?MP.imgs():[];if(im.length)bad=await saveExtras(X.db,"cst",id,im,2);ALL.set(id,Object.assign({id},d));if(X.ping)X.ping(id);closeM();
  X.toast(bad?"وصلت الشكوى، وتعذّر رفع بعض الصور":isBr()?"✅ وصلت الشكوى إلى خدمة العملاء":"✅ فُتحت التذكرة",bad?"er":"");paintBr();if(!isBr()&&X.redraw)X.redraw()};
 try{await withTimeout(setDoc(doc(X.db,"cst",id),d),20000);await fin()}
 catch(e){
  try{const s=await withTimeout(getDoc(doc(X.db,"cst",id)),8000);if(s.exists()){await fin();return}}catch(x){}
  BUSY=false;if(btn){btn.disabled=false;btn.textContent="✅ إرسال الشكوى"}const w=await failReason(e);err(w==="denied"?"غير مسموح. ربما القواعد (Rules) لم تُحدَّث بعد":FAIL_MSG[w])}
}
// ---------- التذكرة ----------
const vsig=r=>{try{return JSON.stringify(r)}catch(e){return ""}};
// الإجراءات المتاحة لي على هذه التذكرة: [المفتاح، النص، الكلاس، يحتاج نصاً؟]
function acts(r){
 const a=[],st=r.st,mineBr=isBr()&&r.br===X.code,creator=lc(r.by&&r.by.e)===meE();
 if(canAct()){
  if(st!=="dn"&&!(r.as&&lc(r.as.e)===meE()))a.push(["tk",r.as?"🙋 استلمها أنا":"🙋 استلمها","g",0]);
  if(st==="nw"||st==="wk")a.push(["tr","🏬 حوّلها إلى الفرع","",1]);
  if(st!=="dn")a.push(["dn","✅ تم الحل","g",1]);
  if(st==="dn")a.push(["ro","🔄 إعادة فتح","r",1]);
  if(st!=="dn")a.push([N(r.hi)?"lo":"hi",N(r.hi)?"عادية":"🔥 عاجلة","",0]);
 }
 if(mineBr&&st==="br")a.push(["rp","💬 أرسل ردّ الفرع","g",1]);
 if(st!=="dn"&&(canAct()||mineBr||(!isBr()&&creator)))a.push(["nt","📝 ملاحظة","",1]);
 return a;
}
const ASK={tr:["ماذا يجب على الفرع أن يفعل؟","مثال: استبدلوا الحذاء للعميل واتصلوا به"],rp:["ماذا فعل الفرع؟","مثال: استبدلنا الحذاء وأبلغنا العميل"],nt:["الملاحظة",""],dn:["كيف حُلّت الشكوى؟ (يظهر للفرع)","مثال: استلم العميل حذاءً جديداً"],ro:["لماذا تُعاد فتحها؟",""]};
function view(id){
 const r=ALL.get(id);if(!r)return;if(VID!==id)ACT="";VID=id;VSIG=vsig(r);
 const t=tyOf(r),s=stOf(r),pv=prevOf(r.cu&&r.cu.ph,r.id),A=acts(r),at=ATT.get(id),i=E(id);
 if(!ATT.has(id)){ATT.set(id,null);loadAtts(X.db,"cst",id,"x").catch(()=>[]).then(L=>{ATT.set(id,L||[]);if(VID===id&&!ACT)view(id)})}
 const ims=(at||[]).filter(x=>x&&x.src&&!x.file&&!x.pdf);
 const tl=(Array.isArray(r.h)?r.h:[]).map(x=>`<div class="cs-h-${E(x.s)}"><b>${HS[x.s]||""}</b> · <bdi data-notr>${E(x.n||"")}</bdi> · <small><bdi dir="ltr">${hm(x.at)}</bdi></small>${x.nt?`<q data-notr>${E(x.nt)}</q>`:""}</div>`).join("");
 const ask=ACT&&ASK[ACT];
 openM(`<div class="cs-hd"><div class="cs-t"><h3>${t[0]} ${t[1]}</h3><small><bdi dir="ltr">${E(r.no)}</bdi> · <bdi dir="ltr" data-notr>${E(r.brn||brName(r.br))}</bdi> · ${ageTxt(r.ts)}</small><div class="cs-tgs"><span class="cs-tg ${s[1]}">${s[0]}</span>${N(r.hi)?'<span class="cs-tg cs-r">🔥 عاجلة</span>':""}${isLate(r)?'<span class="cs-tg cs-r">⏰ متأخرة</span>':""}</div></div></div>
 <div class="cs-in"><div><small>العميل</small><b data-notr>${E(r.cu&&r.cu.n||"")}</b></div><div><small>الجوال</small><b><a href="tel:${E(r.cu&&r.cu.ph||"")}" dir="ltr">📞 ${E(r.cu&&r.cu.ph||"")}</a></b></div>
 ${r.k||r.nm?`<div><small>الصنف</small><b><bdi dir="ltr" data-notr>${E(r.k||"")}</bdi> <span data-notr>${E(r.nm||"")}</span>${r.cl||r.sz?` · <bdi dir="ltr" data-notr>${E([r.cl,r.sz].filter(Boolean).join(" · "))}</bdi>`:""}</b></div>`:""}${r.inv?`<div><small>رقم الفاتورة</small><b><bdi dir="ltr" data-notr>${E(r.inv)}</bdi>${r.ivd?` · <bdi dir="ltr">${E(r.ivd)}</bdi>`:""}${typeof r.ivt==="number"?` · <bdi dir="ltr">${fmt(r.ivt)}</bdi> ر.س`:""}${r.ivs?`<br>👤 البائع: <span data-notr>${E(r.ivs)}</span>`:""}</b></div>`:""}
 <div><small>فتحها</small><b><bdi data-notr>${E(r.by&&r.by.n||"")}</bdi> · ${r.by&&r.by.src==="br"?"الفرع":"خدمة العملاء"}</b></div><div><small>المسؤول عنها</small><b>${r.as?`<bdi data-notr>${E(r.as.n)}</bdi>`:"لم تُستلم بعد"}</b></div></div>
 ${pv.length?`<div class="cs-prev">🔁 لهذا العميل ${pv.length} شكوى سابقة: ${pv.slice(0,4).map(x=>`<button type="button" data-cs="view" data-id="${E(x.id)}"><bdi dir="ltr">${E(x.no)}</bdi></button> (${stOf(x)[0]})`).join(" · ")}</div>`:""}
 <div class="cs-tx" data-notr>${E(r.tx||"")}</div>
 ${at===null||at===undefined?"":ims.length?`<div class="cs-ims">${ims.map((x,k)=>`<img src="${E(x.src)}" alt="" data-cs="zoom" data-id="${k}">`).join("")}</div>`:""}
 ${r.st==="dn"&&r.rs?`<div class="cs-rs">✅ <b>الحل:</b> <span data-notr>${E(r.rs.nt||"")}</span><br><small><bdi data-notr>${E(r.rs.n||"")}</bdi> · <bdi dir="ltr">${hm(r.rs.at)}</bdi></small></div>`:""}
 <div><b>📋 ماذا حدث</b><div class="cs-tl">${tl}</div></div>
 ${ask?`<div class="cs-nb"><label for="cs-nt">${ask[0]} *</label><textarea id="cs-nt" rows="3" maxlength="600" placeholder="${E(ask[1])}"></textarea><div class="cs-act"><button type="button" class="cs-bt cs-p" data-cs="go" data-id="${i}">✅ تأكيد</button><button type="button" class="cs-bt" data-cs="cancel" data-id="${i}">رجوع</button></div></div>`
 :`<div class="cs-act">${A.map(a=>`<button type="button" class="cs-bt${a[2]?" cs-"+a[2]:""}" data-cs="act" data-a="${a[0]}" data-id="${i}">${a[1]}</button>`).join("")}${isOwner()?`<button type="button" class="cs-bt cs-r" data-cs="del" data-id="${i}">🗑 حذف</button>`:""}<button type="button" class="cs-bt" data-cs="close">إغلاق</button></div>`}`,"view");
 if(ask){const t2=g("cs-nt");if(t2)setTimeout(()=>{try{t2.focus()}catch(e){}},30)}
}
function liveView(){
 const m=g("csm");if(!X||!VID||!m||m.dataset.v!=="view")return;
 const r=ALL.get(VID);if(!r){closeM();return}
 if(vsig(r)===VSIG)return;if(ACT){VSIG=vsig(r);return}/* لا نمسح ما يكتبه */const top=m.scrollTop;view(VID);m.scrollTop=top;
}
async function step(id,s){
 const r=ALL.get(id);if(!r||BUSY)return;
 const need=ASK[s]&&s!=="nt"?1:s==="nt"?1:0,nt=need?String((g("cs-nt")||{}).value||"").trim().slice(0,600):"";
 if(need&&!nt){err("اكتب النص أولاً");return}
 const now=Date.now(),x={s,e:X.me.e,n:meN(),at:now};if(nt)x.nt=nt;
 const n=clean(r);n.h=(Array.isArray(r.h)?r.h:[]).concat([x]);
 if(s==="tk"){n.st="wk";n.as={e:X.me.e,n:meN(),at:now}}
 else if(s==="tr")n.st="br";
 else if(s==="rp")n.st="wk";
 else if(s==="dn"){n.st="dn";n.rs={e:X.me.e,n:meN(),at:now,nt}}
 else if(s==="ro"){n.st="wk";delete n.rs}
 else if(s==="hi")n.hi=1;else if(s==="lo")n.hi=0;
 BUSY=true;document.querySelectorAll('#csm [data-cs="go"],#csm [data-cs="act"]').forEach(b=>b.disabled=true);
 try{await withTimeout(setDoc(doc(X.db,"cst",id),n),15000);ALL.set(id,Object.assign({id},n));ACT="";BUSY=false;if(X.ping)X.ping(id);
  X.toast(s==="tr"?"🏬 حُوّلت إلى الفرع وأُبلغ":s==="rp"?"💬 وصل ردّكم إلى خدمة العملاء":s==="dn"?"✅ أُغلقت التذكرة":s==="tk"?"🙋 استلمتَ التذكرة":s==="ro"?"🔄 أُعيد فتح التذكرة":"✅ حُفظ");
  view(id);paintBr();if(!isBr()&&X.redraw)X.redraw()}
 catch(e){BUSY=false;document.querySelectorAll('#csm [data-cs="go"],#csm [data-cs="act"]').forEach(b=>b.disabled=false);const w=await failReason(e);err(w==="denied"?"غير مسموح (ربما تغيّرت التذكرة الآن، أغلقها وافتحها من جديد)":FAIL_MSG[w])}
}
async function del(id){
 const r=ALL.get(id);if(!r||!isOwner())return;
 if(!confirm(`حذف التذكرة ${r.no} نهائياً؟`))return;
 try{await withTimeout(deleteDoc(doc(X.db,"cst",id)),15000);ALL.delete(id);closeM();X.toast("حُذفت التذكرة");if(X.redraw)X.redraw()}
 catch(e){const w=await failReason(e);err(w==="denied"?"غير مسموح":FAIL_MSG[w])}
}
// ---------- إكسل ----------
function csv(){
 const A=rowsAll().filter(hitOf).sort((a,b)=>N(b.ts)-N(a.ts)),q=v=>{const s=String(v==null?"":v);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s},dt=t=>t?new Date(N(t)).toLocaleString("en-GB"):"";
 if(!A.length){X.toast("لا توجد شكاوى للتصدير");return}
 const head=["الرقم","التاريخ","الوقت","الفرع","العميل","الجوال","النوع","عاجلة","الكود","الصنف","اللون","المقاس","رقم الفاتورة","تاريخ الفاتورة","إجمالي الفاتورة","البائع","التفاصيل","فتحها","من","الحالة","المسؤول","الحل","حلّها","وقت الحل","ساعات الحل","شكاوى سابقة للعميل"];
 const lines=A.map(r=>[r.no,r.dt,new Date(N(r.ts)).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}),r.brn||brName(r.br),r.cu&&r.cu.n,r.cu&&r.cu.ph,tyOf(r)[1],N(r.hi)?"نعم":"",r.k,r.nm,r.cl,r.sz,r.inv,r.ivd,r.ivt,r.ivs,r.tx,r.by&&r.by.n,r.by&&r.by.src==="br"?"الفرع":"خدمة العملاء",stOf(r)[0],r.as&&r.as.n,r.rs&&r.rs.nt,r.rs&&r.rs.n,dt(r.rs&&r.rs.at),r.rs?Math.round((N(r.rs.at)-N(r.ts))/H*10)/10:"",prevOf(r.cu&&r.cu.ph,r.id).length||""].map(q).join(","));
 const blob=new Blob(["﻿"+[head.join(","),...lines].join("\r\n")],{type:"text/csv;charset=utf-8"});
 const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=`tasooma-complaints-${today()}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
}
// ---------- الأحداث ----------
function click(e){
 const t=e.target&&e.target.closest&&e.target.closest("[data-cs]");if(!t||!X)return;const a=t.dataset.cs,id=t.dataset.id;
 if(a==="sub"){if(id==="l"||id==="r"){SUB=id;if(X.redraw)X.redraw()}return}
 if(a==="kp"){if(id==="lt"){const on=F.o.lt==="1";delete F.o.st;if(on)delete F.o.lt;else F.o.lt="1"}else{const on=F.o.st===id&&!F.o.lt;delete F.o.lt;if(on)delete F.o.st;else F.o.st=id}SHOWN=40;if(X.redraw)X.redraw();return}
 if(a==="more"){SHOWN+=60;if(isBr())paintBr();else if(X.redraw)X.redraw();return}
 if(a==="new")return void form();
 if(a==="ty"){FT=id;document.querySelectorAll('#csm [data-cs="ty"]').forEach(b=>b.classList.toggle("on",b.dataset.id===id));return}
 if(a==="save")return void save();
 if(a==="ivget")return void ivGet();
 if(a==="ivx"){IVQ="";ivPaint(null);return}
 if(a==="ivl")return void ivPick(id);
 if(a==="close")return void closeM();
 if(a==="view"){ACT="";return void view(id)}
 if(a==="peek"){const r=ALL.get(id);if(r)X.toast(`${r.no} · ${tyOf(r)[1]} · ${stOf(r)[0]}`);return}
 if(a==="act"){const s=t.dataset.a;if(ASK[s]){ACT=s;view(id)}else step(id,s);return}
 if(a==="go")return void step(id,ACT);
 if(a==="cancel"){ACT="";return void view(id)}
 if(a==="del")return void del(id);
 if(a==="csv")return void csv();
 if(a==="zoom"){const L=(ATT.get(VID)||[]).filter(x=>x&&x.src&&!x.file&&!x.pdf).map(x=>({src:x.src}));if(L.length)zoomGallery(L,"صور الشكوى",+id||0);return}
}
function input(e){const t=e.target;if(!X||!t)return;if(t.id==="cs-ph")pvPaint();if((t.id==="cs-inv"||t.id==="cs-br")&&(IVR||IVQ||IVD)){IVQ="";IVR=null;IVD="";IVK="";IVT=null;IVS="";ivPaint(null)}if(t.id==="cs-ph")IVP="";}
