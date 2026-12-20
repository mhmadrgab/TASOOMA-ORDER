// 🔄 (v367، 3 ديسمبر 2026) مديول «التحويلات بين الفروع» في لوحة المستودع، تحت «الطلبات» في القائمة.
// طلب محمد: «التحويلات مهمة ولازم تكون في مديول لوحدها… مبسطة وأعرف منها التحويلات اللي عملتها واللي الفروع جهّزتها
// واللي السائق استلمها… وبعد كده أطلع تقرير يومي أو أسبوعي أو شهري».
// نفس بيانات الطلبات (requests بحقل tr) بلا قواعد ولا سيرفر جديد. الأزرار data-a (طباعة/تعديل/حذف/استلمه المستودع) يعالجها admin.html كما في «الطلبات».
import {printStmt} from "./cust.js";
import {fltNew,fltClear,fltHit,fltBar} from "./tzflt.js";
// (v441) الفلتر الموحّد FT: بحث + فترة (ts الإنشاء / ok الاكتمال) + فرع (المُرسِل أو المستلم)
const FT=fltNew();FT.o._dk="ts";
import {N,H,D,isTr,STAGES,stageOf,stageAt,lateOf,needsMe,toWh,stepsOf,dursOf,periodOf,shiftRef,reportOf,dayStart} from "./trfcore.js";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const g=id=>document.getElementById(id);
const NB=v=>`<bdi dir="ltr" data-notr>${E(v)}</bdi>`;
const BN=v=>`<bdi data-notr>${E(v)}</bdi>`;const PN=v=>`<bdi data-notr>${E(v)}</bdi>`;// اسم شخص: لا يُترجم
// اسم فرع: اتجاهه من أول حرف (001-المستودع يبقى صحيحاً)
const fmt=n=>Math.round(N(n)).toLocaleString("en-US");
const cd=s=>String(s||"").split("-")[0];
const nm=s=>{const x=String(s||""),i=x.indexOf("-");return i>0?x.slice(i+1):""};
const hm=t=>new Date(t).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
const dmy=t=>new Date(t).toLocaleDateString("en-GB");
const ymd=t=>new Date(t).toLocaleDateString("en-CA");
const when=t=>!t?"":dayStart(t)===dayStart(Date.now())?hm(t):dmy(t).slice(0,5)+" "+hm(t);
// المدة بالعربية (تُترجم عبارةً عبارة)
const dur=ms=>{ms=N(ms);if(ms<=0)return "—";const m=Math.max(1,Math.round(ms/6e4));if(m<60)return m+" دقيقة";const h=Math.floor(m/60);if(h<48){const r=m%60;return h+" ساعة"+(r&&h<10?" و"+r+" دقيقة":"")}return (Math.round(ms/D*10)/10)+" يوم"};
const SL={prep:"عند الفرع المُرسِل",drv:"جاهز بلا سائق",pick:"بانتظار استلام السائق",road:"مع السائق",ack:"سُلِّم وبانتظار التأكيد",ok:"مكتمل"};
const SS={prep:"لم يجهّزه الفرع بعد",drv:"ينتظر تعيين سائق",pick:"السائق في طريقه للاستلام",road:"في الطريق إلى المستلم",ack:"ينتظر تأكيد المستلم",ok:"اكتمل التحويل"};
const SI={prep:"📭",drv:"✅",pick:"🚗",road:"🚚",ack:"📦",ok:"🔒"};
let X=null,F="need",Q="",BF="",VW="list",OPEN=new Set(),FOC="",REP={k:"day",ref:0,a:"",b:""},CSSON=false;
// 🗂 (v402) أقسام المديول في القائمة الجانبية: القائمة [[المعرّف، الاسم]]، المفتوح الآن، الانتقال (اللوحة تعيد الرسم بعده)
export const trfSubs=()=>X?[["list","التحويلات"],["rep","التقارير"]]:[];
export const trfSub=()=>VW;
export function trfGo(v){VW=v==="rep"?"rep":"list"}
const STY=`.trf{display:block}.trf *{box-sizing:border-box}
.trf-h{display:flex;align-items:flex-start;gap:10px 16px;flex-wrap:wrap;margin:0 0 14px}.trf-h>div:first-child{flex:1 1 260px;min-width:0}.trf-h h2{margin:0;font-size:24px;line-height:1.35}.trf-h p{margin:4px 0 0;color:var(--mut);font-size:15px;line-height:1.7}
.trf-hb{display:flex;gap:8px;flex-wrap:wrap}.trf button,.trf select,.trf input{font:inherit}
.trf-bt{font-size:15px;font-weight:700;min-height:44px;border-radius:13px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:8px 16px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.trf-bt:hover{background:var(--soft)}.trf-bt.p{background:var(--acc);border-color:var(--acc);color:#fff}.trf-bt.p:hover{filter:brightness(1.06)}:where([data-theme=dark]) .trf-bt.p{color:#1d1720}.trf-bt.s{min-height:38px;font-size:14px;padding:5px 12px;border-radius:11px}
.trf button:focus-visible,.trf select:focus-visible,.trf input:focus-visible,.trf summary:focus-visible{outline:3px solid var(--ring);outline-offset:2px}
.trf-how{background:var(--card);border:1px solid var(--line);border-radius:16px;margin:0 0 14px}.trf-how>summary{cursor:pointer;padding:12px 16px;font-weight:700;font-size:15px;list-style:none}.trf-how>summary::-webkit-details-marker{display:none}.trf-how>summary:after{content:"▾";float:left;color:var(--mut)}html[dir=ltr] .trf-how>summary:after{float:right}.trf-how[open]>summary:after{content:"▴"}
.trf-how ol{margin:0;padding:0 16px 14px;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.trf-how li{background:var(--soft);border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.7}.trf-how li b{display:block;font-size:15px}.trf-how li i{font-style:normal;display:inline-block;min-width:24px;height:24px;line-height:24px;text-align:center;border-radius:50%;background:var(--acc);color:#fff;font-weight:800;font-size:13px;margin-inline-end:6px}:where([data-theme=dark]) .trf-how li i{color:#1d1720}
.trf-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 14px}
.trf-kc{--k:#a498a7;text-align:start;background:var(--card);border:1px solid var(--line);border-top:4px solid var(--k);border-radius:14px;padding:10px 14px;cursor:pointer;color:var(--ink);min-width:0}.trf-kc:hover{background:var(--soft)}.trf-kc.on{outline:2px solid var(--k);outline-offset:-1px}
.trf-kc b{display:block;font-size:28px;font-weight:800;line-height:1.2;font-variant-numeric:tabular-nums}.trf-kc span{display:block;font-size:15px;font-weight:700;line-height:1.4}.trf-kc small{display:block;font-size:13px;color:var(--mut);line-height:1.5;margin-top:2px}.trf-kc small.l{color:#c4362b;font-weight:700}:where([data-theme=dark]) .trf-kc small.l{color:#ec8070}
.trf .s-prep{--k:#3d7cc9}.trf .s-drv{--k:#b8720f}.trf .s-pick{--k:#3d7cc9}.trf .s-road{--k:#1d8a99}.trf .s-ack{--k:#6f7d45}.trf .s-ok{--k:#6f7d45}
:where([data-theme=dark]) .trf .s-prep{--k:#9cc7f0}:where([data-theme=dark]) .trf .s-drv{--k:#f6c770}:where([data-theme=dark]) .trf .s-pick{--k:#9cc7f0}:where([data-theme=dark]) .trf .s-road{--k:#4cc0d1}:where([data-theme=dark]) .trf .s-ack{--k:#a4b46e}:where([data-theme=dark]) .trf .s-ok{--k:#a4b46e}
.trf-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}.trf-ch{font-size:15px;min-height:42px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:6px 15px;cursor:pointer;white-space:nowrap}.trf-ch.on{background:var(--ink);border-color:var(--ink);color:var(--card);font-weight:700}.trf-ch em{font-style:normal;font-variant-numeric:tabular-nums;opacity:.8}
.trf-f2{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.trf-f2 input{flex:1 1 200px;min-height:42px;max-width:340px}.trf-f2 select{flex:0 1 220px;min-height:42px}
.trf-c{--k:#a498a7;background:var(--card);border:1px solid var(--line);border-inline-start:5px solid var(--k);border-radius:16px;padding:14px 16px;margin:0 0 12px}.trf-c.late{border-color:#f1a5a0;border-inline-start-color:#c4362b}:where([data-theme=dark]) .trf-c.late{border-color:#40191a;border-inline-start-color:#ec8070}.trf-c.tzflash{animation:trffl 1.2s ease 3}@keyframes trffl{50%{box-shadow:0 0 0 4px var(--ring)}}
.trf-ct{display:flex;align-items:flex-start;gap:8px 12px;flex-wrap:wrap}.trf-rt{flex:1 1 260px;display:flex;align-items:center;gap:10px;min-width:0}
.trf-br{min-width:0}.trf-br b{display:block;font-size:20px;font-weight:800;line-height:1.2}.trf-br small{display:block;font-size:13px;color:var(--mut);line-height:1.4;overflow-wrap:anywhere}.trf-br small:before{content:attr(data-r);display:block;font-size:12px}
.trf-ar{font-size:22px;color:var(--k);flex:none;line-height:1}html[dir=ltr] .trf-ar{transform:scaleX(-1)}
.trf-st{display:inline-block;border-radius:999px;padding:4px 13px;font-size:14px;font-weight:700;color:var(--k);background:color-mix(in srgb,var(--k) 15%,transparent);white-space:nowrap}
.trf-mt{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 0;font-size:14px;color:var(--mut)}.trf-mt b{color:var(--ink)}
.trf-lt{margin:10px 0 0;border-radius:12px;padding:8px 12px;font-size:14px;font-weight:700;background:#fdecea;color:#8a2218}:where([data-theme=dark]) .trf-lt{background:#40191a;color:#f1a5a0}
.trf-tl{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));margin:14px 0 4px;position:relative}
.trf-tl>div{position:relative;text-align:center;padding:0 2px;min-width:0}.trf-tl>div:before{content:"";position:absolute;top:11px;inset-inline-start:50%;width:100%;height:4px;border-radius:4px;background:color-mix(in srgb,var(--mut) 22%,transparent)}.trf-tl>div:last-child:before{display:none}.trf-tl>div.on:before{background:var(--k)}
.trf-tl i{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:26px;height:26px;margin:0 auto 6px;border-radius:50%;border:3px solid color-mix(in srgb,var(--mut) 35%,transparent);background:var(--card);font-style:normal}.trf-tl .on i{background:var(--k);border-color:var(--k)}.trf-tl .on i:after{content:"";width:6px;height:11px;border:solid #fff;border-width:0 3px 3px 0;transform:translateY(-1px) rotate(45deg)}:where([data-theme=dark]) .trf-tl .on i:after{border-color:#1d1720}.trf-tl .cur i{border-color:var(--k);background:var(--card);box-shadow:0 0 0 5px color-mix(in srgb,var(--k) 22%,transparent);animation:trfpl 1.8s ease-in-out infinite}.trf-tl .cur i:after{content:"";width:10px;height:10px;border-radius:50%;background:var(--k)}.trf-tl .cur b{color:var(--k)!important;font-weight:800!important}@keyframes trfpl{50%{box-shadow:0 0 0 9px color-mix(in srgb,var(--k) 8%,transparent)}}@media(prefers-reduced-motion:reduce){.trf-tl .cur i{animation:none}}
.trf-tl b{display:block;font-size:13px;line-height:1.35}.trf-tl small{display:block;font-size:12px;color:var(--mut);line-height:1.4;overflow-wrap:anywhere}.trf-tl .on b{color:var(--ink)}.trf-tl>div:not(.on) b{color:var(--mut);font-weight:600}
.trf-nx{margin:8px 0 0;font-size:15px;line-height:1.7}.trf-nx b{color:var(--k)}
.trf-as{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 0;padding:10px 12px;border-radius:12px;background:var(--soft)}.trf-as span{font-weight:700;font-size:14px}.trf-as select{flex:1 1 150px;min-height:40px;max-width:240px}
.trf-a{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}.trf-a .bt{min-height:38px}
.trf-dt{margin:10px 0 0}.trf-dt .grp{overflow-x:auto}.trf-dt .gn{margin:0 0 8px}
.trf-rc{margin:10px 0 0;border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.7;background:color-mix(in srgb,var(--k) 12%,transparent)}
.trf-em{background:var(--card);border:1px dashed var(--line);border-radius:18px;padding:30px 18px;text-align:center;color:var(--mut);font-size:16px;line-height:1.9}.trf-em b{display:block;color:var(--ink);font-size:18px}
.trf-mo{margin:4px 0 14px;font-size:14px;color:var(--mut)}
.trf-rp .trf-pr{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}.trf-pk{display:inline-flex;border:1px solid var(--line);border-radius:13px;overflow:hidden;background:var(--card)}.trf-pk button{border:0;background:none;color:var(--ink);min-height:42px;padding:6px 14px;font-size:15px;cursor:pointer}.trf-pk button.on{background:var(--ink);color:var(--card);font-weight:700}
.trf-nv{display:inline-flex;align-items:center;gap:4px}.trf-nv button{width:42px;height:42px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:18px;cursor:pointer}.trf-nv b{min-width:170px;text-align:center;font-size:16px}html[dir=ltr] .trf-nv button{transform:scaleX(-1)}
.trf-rp input[type=date]{min-height:42px}
.trf-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:0 0 14px}.trf-sum>div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 14px}.trf-sum small{display:block;font-size:13px;color:var(--mut)}.trf-sum b{display:block;font-size:24px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.3}.trf-sum b.r{color:#c4362b}:where([data-theme=dark]) .trf-sum b.r{color:#ec8070}
.trf-pn{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin:0 0 14px}.trf-pn h3{margin:0 0 10px;font-size:17px}.trf-pn .tw{overflow-x:auto}
.trf-tb{width:100%;border-collapse:collapse;font-size:14px}.trf-tb th,.trf-tb td{padding:7px 8px;border-bottom:1px solid var(--line);text-align:start;vertical-align:top}.trf-tb th{font-size:13px;color:var(--mut);font-weight:700;white-space:nowrap;background:var(--soft)}.trf-tb td.n{font-variant-numeric:tabular-nums;white-space:nowrap}.trf-tb tr:last-child td{border-bottom:0}.trf-tb bdi{white-space:nowrap}
.trf-md{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.trf-md>div{background:var(--soft);border-radius:12px;padding:8px 12px}.trf-md small{display:block;font-size:13px;color:var(--mut)}.trf-md b{font-size:18px}
@media print{#pa .trf-sum>div,#pa .trf-pn,#pa .trf-md>div{background:#fff!important;border:1px solid #bbb!important;color:#000!important;break-inside:avoid}#pa .trf-tb th{background:#eee!important;color:#000!important}#pa .trf-tb th,#pa .trf-tb td{border:1px solid #bbb!important;padding:4px 6px}#pa .trf-sum{grid-template-columns:repeat(4,1fr)}#pa .trf-md{grid-template-columns:repeat(5,1fr)}#pa .trf-sum b{font-size:15pt}#pa .trf-pn h3{font-size:12pt}#pa small{color:#444!important}}
@media(max-width:560px){.trf-h h2{font-size:21px}.trf-k{grid-template-columns:repeat(2,minmax(0,1fr))}.trf-kc b{font-size:24px}
 .trf-tl{grid-template-columns:1fr;gap:0}.trf-tl>div{display:grid;grid-template-columns:26px minmax(0,1fr);column-gap:10px;text-align:start;padding:0 0 10px}.trf-tl>div:before{top:26px;inset-inline-start:11px;width:4px;height:calc(100% - 20px)}.trf-tl i{grid-row:span 2;margin:0}.trf-tl b{font-size:14px}.trf-tl small{font-size:13px}
 .trf-nv b{min-width:0;flex:1}.trf-nv{flex:1 1 100%}}`;
function css(){if(CSSON||document.getElementById("trf-css"))return;CSSON=true;const s=document.createElement("style");s.id="trf-css";s.textContent=STY;document.head.appendChild(s)}
const TR=()=>(X&&X.R()||[]).filter(isTr);
const myName=()=>String(X&&X.me&&X.me.n||"").trim();
const mine=r=>{const n=myName();return !!n&&String(r.byn||"").trim()===n};
const brLine=(label,full)=>`<div class="trf-br"><small data-r="${E(label)}"><b>${NB(cd(full))}</b>${nm(full)?BN(nm(full)):""}</small></div>`;
// الخطوة التالية بالفصحى
function nextOf(r){
 const s=stageOf(r),fr=String(r.tr.frn||r.tr.fr),to=String(r.brn||r.br),d=r.asg&&r.asg.drvn?String(r.asg.drvn):"";
 if(s==="prep")return r.st==="prep"?`بدأ فرع ${BN(fr)} التجهيز، وننتظر أن يضغط «جاهز للسائق».`:`ننتظر أن يجهّزه فرع ${BN(fr)} ويضغط «جاهز للسائق».`;
 if(s==="drv")return X&&X.canAsg?`جاهز في فرع ${BN(fr)}: عيّن سائقاً ليستلمه.`:`جاهز في فرع ${BN(fr)}، وننتظر أن يعيّن مسؤول السيارات سائقاً.`;
 if(s==="pick")return r.st==="go"?`السائق ${PN(d)} في رحلته، وسيمر على فرع ${BN(fr)} لاستلامه.`:`عُيّن السائق ${PN(d)}، وسيستلمه من فرع ${BN(fr)} عند خروجه.`;
 if(s==="road")return `مع السائق ${PN(d)} في الطريق إلى ${BN(to)}.`;
 if(s==="ack")return toWh(r)?"وصل المستودع: أكّد استلامه من الزر أدناه.":`سُلِّم إلى ${BN(to)}، وننتظر أن يؤكد الفرع الاستلام.`;
 return r.rcv&&r.rcv.ok===false?"اكتمل التحويل بملاحظات على الاستلام.":"اكتمل التحويل وأكّد المستلم الاستلام كاملاً.";
}
// الخط الزمني: 6 خطوات بأوقاتها ومن قام بها
function tlHtml(r){
 const s=stageOf(r),fr=cd(r.tr.frn||r.tr.fr),to=cd(r.brn||r.br),S=stepsOf(r),cur={prep:1,drv:2,pick:3,road:4,ack:5,ok:-1}[s];
 const rv=r.rcv&&typeof r.rcv==="object"?r.rcv:null;
 const L={mk:["أُنشئ",r.byn?E(r.byn):""],rdy:[`جهّزه ${fr}`,""],asg:["السائق",r.asg&&r.asg.drvn?E(r.asg.drvn):""],pk:["استلمه السائق",""],dlv:[`سُلِّم إلى ${to}`,r.pod&&r.pod.name?E(r.pod.name):""],rcv:[`أكّد ${to}`,rv&&rv.ok===false?"بملاحظات":rv&&rv.bp&&rv.bp.n?E(rv.bp.n):""]};
 return `<div class="trf-tl" role="list">${S.map((x,i)=>{const l=L[x.k],t=x.t?`<small>${NB(when(x.t))}</small>`:"";return `<div role="listitem" class="${x.on?"on":""}${i===cur?" cur":""}"><i aria-hidden="true"></i><div><b>${E(l[0])}</b>${t}${l[1]?`<small data-notr>${l[1]}</small>`:""}</div></div>`}).join("")}</div>`;
}
// تعيين السائق من الكارت نفسه (نفس ما يكتبه «السيارات ← تعيين التوصيلات»)
function asgHtml(r){
 const s=stageOf(r);if(!X.canAsg||!(r.st==="new"||r.st==="prep")||N(r.pk))return "";
 const dr=X.drivers().filter(d=>d&&d.enabled!==false),cs=X.cars().filter(c=>c&&c.active!==false);if(!dr.length||!cs.length)return "";
 const cur=r.asg&&r.asg.drv?r.asg:null;if(s!=="drv"&&!OPEN.has("a:"+r.id))return "";
 // السيارة المقترحة: آخر سيارة عُيّنت لهذا السائق
 const lastCar=dv=>{const x=X.R().find(q=>q.asg&&q.asg.drv===dv&&q.asg.car);return x?x.asg.car:""};
 const dSel=cur?cur.drv:"",cSel=cur?cur.car:"";
 return `<div class="trf-as"><span>🚗 ${cur?"تغيير السائق":"عيّن سائقاً"}</span><select data-trfd="${E(r.id)}" aria-label="السائق"><option value="">اختر السائق</option>${dr.map(d=>`<option value="${E(d.id)}" data-car="${E(lastCar(d.id))}" ${d.id===dSel?"selected":""} data-notr>${E(d.name)}</option>`).join("")}</select><select data-trfc="${E(r.id)}" aria-label="السيارة"><option value="">اختر السيارة</option>${cs.map(c=>`<option value="${E(c.id)}" ${c.id===cSel?"selected":""} data-notr>${E(c.name+(c.plate?" "+c.plate:""))}</option>`).join("")}</select><button type="button" class="trf-bt s p" data-trf="asg" data-id="${E(r.id)}">تعيين</button></div>`;
}
function cardHtml(r,now){
 const s=stageOf(r),lt=lateOf(r,now),rv=r.rcv&&typeof r.rcv==="object"?r.rcv:null,op=OPEN.has(r.id);
 const ls=Array.isArray(rv&&rv.lines)?rv.lines.filter(x=>x&&typeof x==="object"):[];
 const chg=X.canAsg&&(r.st==="new"||r.st==="prep")&&!N(r.pk)&&s!=="drv"&&X.drivers().length>0,hasD=!!(r.asg&&r.asg.drv);
 return `<article class="trf-c s-${s}${lt?" late":""}" data-trfi="${E(r.id)}">
 <div class="trf-ct"><div class="trf-rt">${brLine("من",r.tr.frn||r.tr.fr)}<span class="trf-ar" aria-hidden="true">←</span>${brLine("إلى",r.brn||r.br)}</div><span class="trf-st">${SI[s]} ${E(SL[s])}</span></div>
 <div class="trf-mt"><span>${NB(r.no||"")}</span><span><b>${fmt(r.codes)}</b> صنف</span><span><b>${fmt(r.pcs)}</b> قطعة</span>${r.byn?`<span>أنشأه <b data-notr>${E(r.byn)}</b></span>`:""}<span>${NB(dmy(N(r.ts)))} ${NB(hm(N(r.ts)))}</span>${r.asg&&r.asg.carn?`<span>🚗 <span data-notr>${E(r.asg.carn)}</span></span>`:""}</div>
 ${lt?`<div class="trf-lt">⚠ متأخر: في مرحلة «${E(SL[s])}» منذ ${dur(now-stageAt(r))}</div>`:""}
 ${tlHtml(r)}
 <div class="trf-nx">⏭ <b>الخطوة التالية:</b> ${nextOf(r)}</div>
 ${rv&&(rv.ok===false||rv.note)?`<div class="trf-rc"><b>⚠ ملاحظات الاستلام</b>${ls.map(x=>`<div>${NB([x.k,x.c,x.z].filter(Boolean).join(" "))}: مطلوب ${fmt(x.q)} · استلم ${fmt(x.r)}</div>`).join("")}${rv.note?`<div data-notr>${E(rv.note)}</div>`:""}</div>`:""}
 ${asgHtml(r)}
 <div class="trf-a"><button type="button" class="bt" data-trf="det" data-id="${E(r.id)}" aria-expanded="${op?"true":"false"}">${op?"إخفاء الأصناف":"📋 الأصناف"}</button>${X.rqBtn?X.rqBtn(r,"bt"):""}${chg&&!OPEN.has("a:"+r.id)?`<button type="button" class="bt" data-trf="chg" data-id="${E(r.id)}">${hasD?"🚗 تغيير السائق":"🚗 عيّن سائقاً مسبقاً"}</button>`:""}${toWh(r)&&r.st==="done"&&X.canReq?`<button type="button" class="bt g" data-a="whrcv" data-id="${E(r.id)}">✅ استلمه المستودع</button>`:""}<button type="button" class="bt" data-a="doc" data-id="${E(r.id)}">🧾 السند</button><button type="button" class="bt" data-a="print" data-id="${E(r.id)}">🖨 طباعة</button>${X.canReq&&r.st!=="recv"?`<button type="button" class="bt" data-a="edit" data-id="${E(r.id)}">✏️ تعديل</button>`:""}${X.admin&&r.st!=="recv"?`<button type="button" class="bt r" data-a="del" data-id="${E(r.id)}">✕ إلغاء السند</button>`:""}</div>
 ${op?`<div class="trf-dt">${r.gn?`<div class="gn">ملاحظات: <span data-notr>${E(r.gn)}</span></div>`:""}<div class="grp">${X.gHtml(r.rows)}</div></div>`:""}
</article>`;
}
const HOW=[["أنشئ التحويل","من «ورقة يدوية» ← «تحويل بين الفروع»، أو من «تحليل المخزون». يصل إشعار للفرعين."],["الفرع المُرسِل يجهّز","يجهّز الأصناف ثم يضغط «جاهز للسائق»، فيصلك إشعار."],["عيّن سائقاً","من هذا القسم أو من «السيارات». يظهر التحويل للسائق محطتين: الاستلام ثم التسليم."],["السائق يستلم ويسلّم","يضغط «استلمت من الفرع» ثم «وصلت وسلّمت» عند المستلم."],["المستلم يؤكد","يؤكد الاستلام كاملاً أو بملاحظات، فيكتمل التحويل."]];
function listView(){
 const now=Date.now(),A=TR(),open=A.filter(r=>stageOf(r)!=="ok"),t0=dayStart(now);
 const cnt={need:A.filter(r=>stageOf(r)!=="ok"&&needsMe(r,now)).length,open:open.length,mine:A.filter(r=>mine(r)&&stageOf(r)!=="ok").length,done:A.filter(r=>stageOf(r)==="ok").length,all:A.length};
 if(F==="need"&&!cnt.need&&!FOC)F="open";
 let L=A.filter(r=>{const s=stageOf(r);
  if(F==="need"&&!(s!=="ok"&&needsMe(r,now)))return false;if(F==="open"&&s==="ok")return false;if(F==="mine"&&!(mine(r)&&s!=="ok"))return false;if(F==="done"&&s!=="ok")return false;
  if(STAGES.includes(F)&&s!==F)return false;
  return fltHit(FT,{t:[r.no,r.brn,r.br,r.tr.frn,r.tr.fr,r.byn,r.asg&&r.asg.drvn,SL[s]],d:FT.o._dk==="ok"?r.rcv&&r.rcv.at:r.ts,o:{br:[cd(r.brn||r.br),cd(r.tr.frn||r.tr.fr)]}})});
 // المفتوحة: الأقدم في مرحلته أولاً (الأحوج للمتابعة)، والمكتملة: الأحدث أولاً
 L.sort((a,b)=>{const sa=stageOf(a),sb=stageOf(b);if((sa==="ok")!==(sb==="ok"))return sa==="ok"?1:-1;if(sa==="ok")return N(b.rcv&&b.rcv.at)-N(a.rcv&&a.rcv.at);const la=lateOf(a,now),lb=lateOf(b,now);if(!!la!==!!lb)return la?-1:1;return stageAt(a)-stageAt(b)});
 const brs=[...new Set(A.reduce((o,r)=>o.concat([String(r.tr.frn||r.tr.fr),String(r.brn||r.br)]),[]))].sort((a,b)=>a.localeCompare(b,"en",{numeric:true}));
 const tile=s=>{const T=open.filter(r=>stageOf(r)===s),lt=T.filter(r=>lateOf(r,now)).length;return `<button type="button" class="trf-kc s-${s}${F===s?" on":""}" data-trf="f" data-v="${s}" aria-pressed="${F===s}"><b>${fmt(T.length)}</b><span>${SI[s]} ${E(SL[s])}</span><small${lt?' class="l"':""}>${lt?`⚠ ${fmt(lt)} متأخر`:E(SS[s])}</small></button>`};
 const okToday=A.filter(r=>stageOf(r)==="ok"&&N(r.rcv&&r.rcv.at)>=t0).length;
 const chip=(k,l)=>`<button type="button" class="trf-ch${F===k?" on":""}" data-trf="f" data-v="${k}" aria-pressed="${F===k}">${l} <em>(${fmt(cnt[k])})</em></button>`;
 return `<div class="trf-h"><div><h2>🔄 التحويلات بين الفروع</h2><p>تابع كل تحويل من إنشائه حتى تأكيد استلامه، ومن عليه الدور الآن.</p></div><div class="trf-hb">${X.canReq?`<button type="button" class="trf-bt p" data-trf="new">➕ تحويل جديد</button>`:""}<button type="button" class="trf-bt" data-trf="rep">📊 التقارير</button></div></div>
 <details class="trf-how"><summary>❔ كيف يعمل التحويل؟ (5 خطوات)</summary><ol>${HOW.map((x,i)=>`<li><b><i>${i+1}</i>${E(x[0])}</b>${E(x[1])}</li>`).join("")}</ol></details>
 <div class="trf-k">${["prep","drv","pick","road","ack"].map(tile).join("")}<button type="button" class="trf-kc s-ok${F==="done"?" on":""}" data-trf="f" data-v="done" aria-pressed="${F==="done"}"><b>${fmt(okToday)}</b><span>${SI.ok} اكتمل اليوم</span><small>المكتملة كلها: ${fmt(cnt.done)}</small></button></div>
 <div class="trf-f" role="group" aria-label="عرض">${chip("need","⚡ تحتاج إجراءً")}${chip("open","المفتوحة")}${chip("mine","أنشأتُها أنا")}${chip("done","المكتملة")}${chip("all","الكل")}</div>
  ${fltBar("trf",FT,{ph:"ابحث برقم التحويل أو الفرع أو السائق أو من أنشأه",d:FT.o._dk==="ok"?"تاريخ الاكتمال":"تاريخ الإنشاء",sel:[{k:"_dk",l:"حسب تاريخ الإنشاء",v:[["ts","حسب تاريخ الإنشاء",1],["ok","حسب تاريخ الاكتمال",1]]},{k:"br",l:"كل الفروع",v:brs.map(b=>[cd(b),b])}],n:L.length,tot:A.length},X.redraw)}
 ${X.older?`<div class="trf-mo">${X.older()}</div>`:""}
 ${L.length?L.map(r=>cardHtml(r,now)).join(""):`<div class="trf-em"><b>${A.length?"لا توجد تحويلات مطابقة":"لا توجد تحويلات بعد"}</b>${A.length?"غيّر الفلتر أو البحث لترى غيرها.":"أنشئ أول تحويل من «➕ تحويل جديد»، وسيظهر هنا وتتابعه خطوة بخطوة."}</div>`}`;
}
// ---------- التقارير ----------
const KN={day:"يومي",week:"أسبوعي",month:"شهري",custom:"فترة محددة"};
const MON=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function perOf(){const ref=N(REP.ref)||Date.now(),a=REP.a?new Date(REP.a+"T00:00:00").getTime():0,b=REP.b?new Date(REP.b+"T00:00:00").getTime():0;return periodOf(REP.k,ref,a,b)}
function perText(p){const e=p.b-D;if(REP.k==="month"){const d=new Date(p.a);return MON[d.getMonth()]+" "+d.getFullYear()}return p.b-p.a<=D?dmy(p.a):dmy(p.a)+" – "+dmy(e)}
const stTxt=r=>{const s=stageOf(r);return SL[s]+(s==="ok"&&r.rcv&&r.rcv.ok===false?" (بملاحظات)":"")};
function repData(){const p=perOf(),now=Date.now();if(X.since)X.since(p.a);return {p,now,...reportOf(X.R(),p.a,p.b,now)}}
function repBody(d,pr){
 const S=d.S,th=a=>`<tr>${a.map(x=>`<th>${E(x)}</th>`).join("")}</tr>`,tb=pr?'class="trf-tb" style="width:100%;border-collapse:collapse;font-size:10pt"':'class="trf-tb"';
 const box=(l,v,r)=>`<div><small>${E(l)}</small><b${r?' class="r"':""}>${v}</b></div>`;
 const sum=`<div class="trf-sum">${box("التحويلات",fmt(S.n))}${box("القطع",fmt(S.pcs))}${box("مكتملة",fmt(S.ok))}${box("سُلِّمت بانتظار التأكيد",fmt(S.ack))}${box("ما زالت مفتوحة",fmt(S.open))}${box("متأخرة الآن",fmt(S.late),S.late>0)}${box("استلام بملاحظات",fmt(S.okNote),S.okNote>0)}</div>`;
 const md=`<div class="trf-pn"><h3>⏱ متوسط زمن كل مرحلة <small style="font-weight:400;color:var(--mut)">(الوسيط)</small></h3><div class="trf-md"><div><small>من الإنشاء حتى جهّزه الفرع</small><b>${dur(S.med.prep)}</b></div><div><small>من جاهز حتى استلمه السائق</small><b>${dur(S.med.wait)}</b></div><div><small>الطريق حتى التسليم</small><b>${dur(S.med.road)}</b></div><div><small>من التسليم حتى التأكيد</small><b>${dur(S.med.ack)}</b></div><div><small>الإجمالي حتى التسليم</small><b>${dur(S.med.total)}</b></div></div></div>`;
 const brT=d.br.length?`<div class="trf-pn"><h3>🏬 الفروع</h3><div class="tw"><table ${tb}><thead>${th(["الفرع","أرسل (تحويل)","أرسل (قطعة)","استلم (تحويل)","استلم (قطعة)","متوسط التجهيز"])}</thead><tbody>${d.br.map(x=>`<tr><td>${BN(x.nm)}</td><td class="n">${fmt(x.out)}</td><td class="n">${fmt(x.outP)}</td><td class="n">${fmt(x.in)}</td><td class="n">${fmt(x.inP)}</td><td class="n">${x.prep?dur(x.prep):"—"}</td></tr>`).join("")}</tbody></table></div></div>`:"";
 const dvT=d.dv.length?`<div class="trf-pn"><h3>🚚 السائقون</h3><div class="tw"><table ${tb}><thead>${th(["السائق","التحويلات","القطع","سلّمها","متوسط الطريق"])}</thead><tbody>${d.dv.map(x=>`<tr><td data-notr>${E(x.nm)}</td><td class="n">${fmt(x.n)}</td><td class="n">${fmt(x.p)}</td><td class="n">${fmt(x.done)}</td><td class="n">${x.road?dur(x.road):"—"}</td></tr>`).join("")}</tbody></table></div></div>`:"";
 const byT=d.by.length?`<div class="trf-pn"><h3>👤 من أنشأها</h3><div class="tw"><table ${tb}><thead>${th(["الاسم","التحويلات","القطع"])}</thead><tbody>${d.by.map(x=>`<tr><td data-notr>${E(x.nm)}</td><td class="n">${fmt(x.n)}</td><td class="n">${fmt(x.p)}</td></tr>`).join("")}</tbody></table></div></div>`:"";
 const lT=`<div class="trf-pn"><h3>📋 تفاصيل التحويلات (${fmt(d.L.length)})</h3>${d.L.length?`<div class="tw"><table ${tb}><thead>${th(["الرقم","التاريخ","من","إلى","القطع","أنشأه","السائق","الحالة الآن","التجهيز","الطريق"])}</thead><tbody>${d.L.map(r=>{const u=dursOf(r);return `<tr><td class="n">${NB(r.no||"")}</td><td class="n">${NB(dmy(N(r.ts))+" "+hm(N(r.ts)))}</td><td>${BN(r.tr.frn||r.tr.fr)}</td><td>${BN(r.brn||r.br)}</td><td class="n">${fmt(r.pcs)}</td><td data-notr>${E(r.byn||"")}</td><td data-notr>${E(r.asg&&r.asg.drvn||"—")}</td><td>${E(stTxt(r))}${lateOf(r,d.now)?" ⚠":""}</td><td class="n">${dur(u.prep)}</td><td class="n">${dur(u.road)}</td></tr>`}).join("")}</tbody></table></div>`:`<div class="off" style="padding:8px 0">لا توجد تحويلات أُنشئت في هذه الفترة.</div>`}</div>`;
 return sum+md+brT+dvT+byT+lT;
}
function repView(){
 const d=repData(),p=d.p,from=X.from?X.from():0,miss=from&&p.a<from;
 return `<div class="trf-rp"><div class="trf-h"><div><h2>📊 تقرير التحويلات</h2><p>التحويلات التي أُنشئت في الفترة المختارة، وحالة كل منها الآن.</p></div><div class="trf-hb"><button type="button" class="trf-bt" data-trf="back">↩ رجوع إلى التحويلات</button></div></div>
 <div class="trf-pr"><div class="trf-pk" role="group" aria-label="نوع التقرير">${["day","week","month","custom"].map(k=>`<button type="button" data-trf="rk" data-v="${k}" class="${REP.k===k?"on":""}" aria-pressed="${REP.k===k}">${E(KN[k])}</button>`).join("")}</div>
 ${REP.k==="custom"?`<label>من <input type="date" id="trfa" data-st value="${E(REP.a||ymd(p.a))}"></label><label>إلى <input type="date" id="trfz" data-st value="${E(REP.b||ymd(p.b-D))}"></label>`:`<div class="trf-nv"><button type="button" data-trf="rp" data-v="-1" aria-label="الفترة السابقة">›</button><b>${E(KN[REP.k])}: ${NB(perText(p))}</b><button type="button" data-trf="rp" data-v="1" aria-label="الفترة التالية" ${p.b>Date.now()?"disabled":""}>‹</button></div>`}
 <button type="button" class="trf-bt" data-trf="rprint">🖨 طباعة</button><button type="button" class="trf-bt" data-trf="rxl">📥 تصدير إكسل</button></div>
 ${miss?`<div class="trf-lt" style="background:var(--soft);color:var(--ink)">⏳ جارٍ تحميل التحويلات الأقدم لهذه الفترة…</div>`:""}
 ${repBody(d,false)}</div>`;
}
function repPrint(){
 const d=repData(),p=d.p;
 printStmt(`<div dir="rtl" style="color:#111;padding:6px"><div style="display:flex;align-items:center;gap:14px;margin-bottom:10px">${X.logo?`<img src="${E(X.logo)}" alt="" style="height:46px">`:""}<div><h2 style="margin:0;font-size:17pt">تقرير التحويلات بين الفروع</h2><div style="font-size:10.5pt">${E(KN[REP.k])}: ${NB(perText(p))} · طُبع ${NB(dmy(Date.now())+" "+hm(Date.now()))}${myName()?" · "+E(myName()):""}</div></div></div><div class="trf-print">${repBody(d,true)}</div></div>`);
}
function repXlsx(){
 if(!X.xlsx){X.toast("التصدير غير متاح");return}
 const d=repData(),p=d.p,S=d.S;
 const info=[["البيان","القيمة"],["نوع التقرير",KN[REP.k]],["الفترة",perText(p)],["التحويلات",S.n],["القطع",S.pcs],["مكتملة",S.ok],["سُلِّمت بانتظار التأكيد",S.ack],["ما زالت مفتوحة",S.open],["متأخرة الآن",S.late],["استلام بملاحظات",S.okNote],["متوسط التجهيز",dur(S.med.prep)],["متوسط انتظار السائق",dur(S.med.wait)],["متوسط الطريق",dur(S.med.road)],["متوسط التأكيد",dur(S.med.ack)],["تاريخ التصدير",dmy(Date.now())+" "+hm(Date.now())]];
 const rows=[["الرقم","تاريخ الإنشاء","من","إلى","الأصناف","القطع","أنشأه","السائق","السيارة","الحالة الآن","جهّزه الفرع","استلمه السائق","سُلِّم","أكّد المستلم","ملاحظات الاستلام"]].concat(d.L.map(r=>{const t=x=>N(x)?dmy(N(x))+" "+hm(N(x)):"";return [String(r.no||""),t(r.ts),String(r.tr.frn||r.tr.fr),String(r.brn||r.br),N(r.codes),N(r.pcs),String(r.byn||""),String(r.asg&&r.asg.drvn||""),String(r.asg&&r.asg.carn||""),stTxt(r),t(r.rdy),t(r.pk),t(r.dlv),t(r.rcv&&r.rcv.at),String(r.rcv&&r.rcv.note||"")]}));
 const items=[["الرقم","من","إلى","الكود","اللون","المقاس","الكمية","غير متوفر"]];d.L.forEach(r=>(Array.isArray(r.rows)?r.rows:[]).forEach(x=>{if(x)items.push([String(r.no||""),String(r.tr.frn||r.tr.fr),String(r.brn||r.br),String(x.k||""),String(x.c||""),String(x.z||""),N(x.q),x.na?"نعم":""])}));
 const brs=[["الفرع","أرسل (تحويل)","أرسل (قطعة)","استلم (تحويل)","استلم (قطعة)","متوسط التجهيز"]].concat(d.br.map(x=>[x.nm,x.out,x.outP,x.in,x.inP,x.prep?dur(x.prep):""]));
 const dvs=[["السائق","التحويلات","القطع","سلّمها","متوسط الطريق"]].concat(d.dv.map(x=>[x.nm,x.n,x.p,x.done,x.road?dur(x.road):""]));
 const b=X.xlsx([{name:"الملخص",rows:info,w:[28,30],rtl:true},{name:"التحويلات",rows,w:[22,17,22,22,9,9,18,16,18,22,17,17,17,17,30],rtl:true},{name:"الأصناف",rows:items,w:[22,22,22,14,12,10,9,10],rtl:true},{name:"الفروع",rows:brs,w:[26,14,14,14,14,16],rtl:true},{name:"السائقون",rows:dvs,w:[22,12,12,12,16],rtl:true}]);
 const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`تقرير-التحويلات-${KN[REP.k]}-${ymd(p.a)}.xlsx`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);
}
// ---------- الأحداث ----------
function onClick(e){
 if(!X||!X.active())return;const t=e.target.closest("[data-trf]");if(!t||!t.closest(".trf"))return;
 const a=t.dataset.trf,id=t.dataset.id||"";
 if(a==="f"){F=t.dataset.v;FOC="";X.redraw()}
 else if(a==="det"){OPEN.has(id)?OPEN.delete(id):OPEN.add(id);X.redraw()}
 else if(a==="chg"){OPEN.add("a:"+id);X.redraw()}
 else if(a==="rep"){VW="rep";X.redraw();window.scrollTo(0,0)}
 else if(a==="back"){VW="list";X.redraw();window.scrollTo(0,0)}
 else if(a==="new"){if(X.newTr)X.newTr()}
 else if(a==="rk"){REP.k=t.dataset.v;REP.ref=0;X.redraw()}
 else if(a==="rp"){const nx=shiftRef(REP.k,N(REP.ref)||Date.now(),+t.dataset.v);if(nx>Date.now()&&+t.dataset.v>0)return;REP.ref=nx;X.redraw()}
 else if(a==="rprint")repPrint();
 else if(a==="rxl")repXlsx();
 else if(a==="asg")assign(id,t);
}
async function assign(id,btn){
 if(!X.canAsg)return;const ds=document.querySelector(`[data-trfd="${CSS.escape(id)}"]`),cs=document.querySelector(`[data-trfc="${CSS.escape(id)}"]`);
 const dv=X.drivers().find(d=>d.id===(ds&&ds.value)),c=X.cars().find(x=>x.id===(cs&&cs.value)),r=X.R().find(x=>x.id===id);
 if(!dv||!c){X.toast("اختر السائق والسيارة");return}
 if(!r||!(r.st==="new"||r.st==="prep")||N(r.pk)){X.toast("تغيّرت حالة التحويل، راجعه");X.redraw();return}
 btn.disabled=true;try{await X.assign(id,dv,c);OPEN.delete("a:"+id);X.toast(`✅ عُيّن السائق ${dv.name} للتحويل ${r.no}`)}catch(x){btn.disabled=false;X.toast("تعذّر الحفظ: "+(x&&x.code||x&&x.message||""))}
}
function onChange(e){
 if(!X||!X.active())return;const t=e.target;if(!t||!t.closest||!t.closest(".trf"))return;
 if(t.id==="trfb"){BF=t.value;X.redraw()}
 else if(t.id==="trfa"||t.id==="trfz"){if(t.id==="trfa")REP.a=t.value;else REP.b=t.value;X.redraw()}
 else if(t.dataset&&t.dataset.trfd){const o=t.selectedOptions&&t.selectedOptions[0],car=o&&o.getAttribute("data-car"),cs=document.querySelector(`[data-trfc="${CSS.escape(t.dataset.trfd)}"]`);if(car&&cs&&!cs.value&&[...cs.options].some(x=>x.value===car))cs.value=car}
}
let qT=0;
function onInput(e){if(!X||!X.active())return;const t=e.target;if(t&&t.id==="trfq"){Q=t.value;clearTimeout(qT);qT=setTimeout(()=>{X.redraw();const i=g("trfq");if(i){i.focus();try{i.setSelectionRange(Q.length,Q.length)}catch(x){}}},250)}}
// ---------- الواجهة العامة ----------
export function initTrf(ctx){
 X=ctx;css();
 if(!initTrf.on){initTrf.on=true;document.addEventListener("click",onClick);document.addEventListener("change",onChange);document.addEventListener("input",onInput)}
}
export function stopTrf(){X=null;F="need";Q="";BF="";fltClear(FT);VW="list";OPEN=new Set();FOC="";REP={k:"day",ref:0,a:"",b:""}}
export function trfView(){if(!X)return "";css();return `<section class="trf" aria-label="التحويلات بين الفروع">${VW==="rep"?repView():listView()}</section>`}
// العدد في القائمة الجانبية: ما يحتاج إجراءً من المستودع
export function trfCount(){if(!X)return 0;const now=Date.now();return TR().filter(r=>stageOf(r)!=="ok"&&needsMe(r,now)).length}
// المتأخرة عن مرحلتها (عدا «جاهز بلا سائق» فله تنبيه خاص)
export function trfLate(){if(!X)return 0;const now=Date.now();return TR().filter(r=>{const s=stageOf(r);return s!=="ok"&&s!=="drv"&&lateOf(r,now)>0}).length}
// فتح تحويل بعينه (من إشعار): يظهر في «الكل» ويلمع
export function trfFocus(id){if(!X)return;VW="list";F="all";Q="";BF="";fltClear(FT);FOC=id;OPEN.add(id);
 setTimeout(()=>{const a=document.querySelector(`[data-trfi="${CSS.escape(id)}"]`);if(a){a.scrollIntoView({block:"center"});a.classList.add("tzflash");setTimeout(()=>a.classList.remove("tzflash"),3600)}},350)}
