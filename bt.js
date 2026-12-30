// 🏦 التحويلات البنكية (v343، 1 ديسمبر 2026، طلب محمد): مديول مالك النظام (المدير المالي) وحده. لا يراه أحد (ولا الأدمن) إلا من فتحه له مالك النظام بالاسم.
// من فُتح له يرفع أمر تحويل (مستفيد، آيبان، مبلغ، غرض)، ومالك النظام يعمّد أو يرفض أو يسجّل التحويل. بعد الإرسال لا يتغيّر حرف في البيانات.
// البيانات btr (الأوامر) وbtx (إيصالات التحويل) وbtacc (من فُتح له)، والقواعد في 002_rules.sql (قسم v343). المنطق الخالص في btcore.js
import {collection,doc,setDoc as fbSet,updateDoc as fbUpd,deleteDoc as fbDel,deleteField,getDocs,onSnapshot,query,where,withTimeout,failReason,FAIL_MSG} from "./fb.js";
import {zoomOpen} from "./zoom.js";
import {printStmt} from "./cust.js";
import {multiPick,saveExtras,loadAtts,dropExtras,openRef} from "./att.js";
import {hrCss,hrToast} from "./hr.js";
import {N,isDate,today,addD,dmy,nrm} from "./hrcore.js";
import {fltNew,fltOn,fltClear,fltHit,fltBar,fltLbl} from "./tzflt.js";
import {ST,KIND,CUR,CURS,BANKS,ibanN,ibanF,ibanState,bankOf,num,digits,money,accOf,sums,tafqeet,flags,payees,STEP,undoTo,lastStep,urg,isP,PC,PCS,PSN,PBL,PSV,snN,snOk,toOf,stOf,flagsP,billers,FQ,LD,addM,raiseOn,bodyOf,isC,CCX,ccOk,bens,stmt,dupOf,benKey} from "./btcore.js";
import {imp} from "./lazy.js";
import {branchName} from "./branch-names.js";
import {hpPdf,HP_CO} from "./hrprint.js";
import {cardUi,VC,I_CARD} from "./btcard.js";
// 🗄 (v379) البيانات صارت جداول حقيقية app.bt_* في القاعدة: القراءة بـ rpc bt_data() عند الفتح وكل 30 ثانية وبعد كل حفظ من هنا (بدل الاستماع اللحظي).
// الكتابة بنفس المسارات btr/btp/btacc ونفس القواعد. لو قواعد v379 لم تُلصق بعد (الدالة غير موجودة) نرجع للاستماع القديم كما كان.
// ✏️🏷📄 (v594) تعديل اسم المستفيد (أو جهة السداد) ومركز التكلفة بخطوة ed في السجل (مالك النظام في أي مرحلة، وصاحب الطلب قبل التعميد)،
// ومركز التكلفة cc إجباري في النموذج (كود فرع | 000 الإدارة | 001 المستودع | GEN عام)، وقسم «كشف حساب مستفيد» (UI.sec = s) من الطلبات المرئية
// 💳 (v369) المدفوعات (سداد الفواتير، الحكومية، الضرائب والتأمينات) في نفس الطلبات btr بـ t:"p"، و🔁 الدفعات المتكررة btp يرفعها السيرفر في موعدها
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const g=id=>document.getElementById(id);
const V$=id=>{const e=g(id);return e?String(e.value||"").trim():""};
const clean=(s,n)=>String(s||"").replace(/[<>\u0000-\u001f]/g," ").replace(/\s+/g," ").trim().slice(0,n);
const dtm=t=>{const d=new Date(N(t));return d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"numeric"})+" "+d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})};
const dN=n=>n===1?"منذ يوم":n===2?"منذ يومين":n<=10?"منذ "+n+" أيام":"منذ "+n+" يوماً";
const ago=t=>{const m=Math.max(0,Math.round((Date.now()-N(t))/60000));return m<1?"الآن":m<60?"منذ "+m+" دقيقة":m<1440?"منذ "+Math.round(m/60)+" ساعة":dN(Math.round(m/1440))};
const NT=v=>`<bdi data-notr>${E(v)}</bdi>`,LT=v=>`<bdi dir="ltr" data-notr>${E(v)}</bdi>`;
const SV=(p,w)=>`<svg viewBox="0 0 24 24" width="${w||22}" height="${w||22}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I_BANK=SV('<path d="M3.5 9.5 12 4l8.5 5.5z"/><path d="M6 12v5M10 12v5M14 12v5M18 12v5M3.5 20h17"/>'),I_GLOBE=SV('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 3.6 5.4 3.6 8.5s-1 5.9-3.6 8.5c-2.6-2.6-3.6-5.4-3.6-8.5s1-5.9 3.6-8.5z"/>'),I_COPY=SV('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',18),I_CK=SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>',20),I_X=SV('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',20),I_SEND=SV('<path d="M4 12h15M13 6l6 6-6 6"/>',20);
const I_PAY=SV('<path d="M6 3.5h12v17l-2.2-1.4-2 1.4-1.8-1.4-1.8 1.4-2-1.4L6 20.5z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/>'),I_GOV=SV('<path d="M12 3.5l7 3v5c0 4.2-3 7.4-7 9-4-1.6-7-4.8-7-9v-5z"/><path d="M9 12l2 2 4-4"/>'),I_TAX=SV('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 15l6-6"/><circle cx="9.5" cy="9.5" r="1"/><circle cx="14.5" cy="14.5" r="1"/>'),I_REP=SV('<path d="M4 11V9a3 3 0 0 1 3-3h12"/><path d="M16 3l3 3-3 3"/><path d="M20 13v2a3 3 0 0 1-3 3H5"/><path d="M8 21l-3-3 3-3"/>');
const I_STM=SV('<path d="M6 3.5h9l4 4v13H6z"/><path d="M15 3.5v4h4M9 12h7M9 15.5h7M9 8.5h3"/>');
const I_PRC=SV('<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v2.6M12 17.9v2.6M3.5 12h2.6M17.9 12h2.6M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6"/>');
const icOf=d=>isP(d)?(d.pc==="gov"?I_GOV:d.pc==="tax"?I_TAX:I_PAY):d.z==="i"?I_GLOBE:I_BANK;
// زخرفة الأوراق البنكية (خطوط متشابكة) مرسومة حسابياً، بلا صورة
const GUIL=(()=>{let p="";for(let k=0;k<9;k++){let d="";for(let i=0;i<=72;i++){const a=i/72*Math.PI*2,r=70+k*5+16*Math.sin(a*6+k*.35);d+=(i?"L":"M")+(120+r*Math.cos(a)).toFixed(1)+" "+(120+r*Math.sin(a)).toFixed(1)}p+=`<path d="${d}Z"/>`}return `<svg class="bnk-gu" viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-width=".7" aria-hidden="true">${p}</svg>`})();
// 💳 (v553) بطاقة الشركة: OPS عملياتها، C4 آخر 4 أرقام من بطاقتي (لو لي بطاقة)، ACM الأذونات كما وصلت، CD هل القواعد الجديدة ملصوقة. الواجهة في btcard.js
let OPS=new Map(),C4="",ACM={},CD=false;
const tr=()=>co()||LV==="me"||LV==="all";               // يرفع تحويلات ومدفوعات (حامل البطاقة وحدها لا)
const hasC=()=>CD&&(all()||!!C4),plc=d=>isP(d)||isC(d);  // plc: لغتها «سداد» لا «تحويل»
let X=null,UN=[],UA=null,DM=new Map(),LV="",RDY=false,UI=null,DET="",FD=null,BUSY=false,DIRTY=false,MP=null,ATT=new Map(),WANT="",ACC=null,PPL=null,AQ="",ACT="",TP=new Map(),TRDY=false,WT="";
const UI0=()=>({tab:"wait",q:"",by:"",n:40,acc:false,ty:"",rec:false,sec:"",sk:"",sq:"",sp:"",sf:"",s2:""});UI=UI0();
const co=()=>!!(X&&X.co),all=()=>LV==="own"||LV==="all",L$=()=>[...DM.values()];
const who=()=>({e:X.me.e,n:clean(X.me.n||X.me.e.split("@")[0],60)});
const pg=id=>{try{if(X.ping)X.ping(id)}catch(e){}};
const KEY=e=>"tz_bt_"+e;
// 🏷 (v594) مركز التكلفة: الإدارة والمستودع ثم الفروع (من قائمة اللوحة) ثم «عام على الشركة»
const brsL=()=>{try{return (X&&X.brs?X.brs():[])||[]}catch(e){return []}};
const ccList=()=>{const m=new Map([["000",CCX["000"]],["001",CCX["001"]]]);brsL().map(String).sort().forEach(b=>{const c=b.slice(0,3);if(/^\d{3}$/.test(c)&&!m.has(c))m.set(c,branchName(b))});m.set("GEN",CCX.GEN);return [...m]};
const ccName=c=>{if(!c)return "";if(CCX[c])return CCX[c];const b=brsL().map(String).find(x=>x.slice(0,3)===c);return branchName(b||c)};
const ccP=d=>d&&d.cc?ccName(d.cc)+(CCX[d.cc]?"":" "+d.cc):"غير محدد";
const ccT=d=>d.cc?(CCX[d.cc]?`<span>${CCX[d.cc]}</span>`:`<bdi data-notr>${E(ccName(d.cc))}</bdi> ${LT(d.cc)}`):`<span>غير محدد</span>`;
const ccSel=(v,id)=>`<select id="${id||"bnk-cc"}"><option value="">اختر مركز التكلفة</option>${ccList().map(c=>`<option value="${E(c[0])}"${v===c[0]?" selected":""}${CCX[c[0]]?"":" data-notr"}>${E(c[1])}${CCX[c[0]]?"":" · "+E(c[0])}</option>`).join("")}</select>`;
// هل يظهر القسم لهذا الحساب؟ (تلميح محفوظ حتى تصل القاعدة؛ الحماية في القواعد لا هنا)
export const btOn=()=>!!X&&(co()||!!LV);
// 🗂 (v402) أقسام المديول في القائمة الجانبية: القائمة [[المعرّف، الاسم]]، المفتوح الآن، الانتقال (اللوحة تعيد الرسم بعده)
export const btSubs=()=>{if(!btOn())return [];const L=tr()?[["home","نظرة عامة"],["t","التحويلات البنكية"],["p","المدفوعات"]].concat(hasC()?[["v","بطاقة الشركة"]]:[],[["rec","الدفعات المتكررة"],["s","كشف حساب مستفيد"]]):[["v","بطاقة الشركة"]];if(co())L.push(["acc","من يرى المديول"]);return L};
export const btSub=()=>UI.acc&&co()?"acc":UI.rec?"rec":!tr()?"v":UI.sec||"home";
// (v441) الفلتر الموحّد: F (بحث + فترة + قوائم)، والتاريخ حسب F.o._dk (ts تاريخ الطلب / pd تاريخ التنفيذ)
const F=fltNew();F.o._dk="ts";
export function btGo(v){UI.acc=v==="acc"&&co();UI.rec=v==="rec";UI.sec=v==="t"||v==="p"||v==="v"||v==="s"?v:"";if(v==="v")VU.go();UI.ty=UI.sec==="s"?"":UI.sec;UI.sk="";UI.sq="";if(UI.sec)UI.tab="wait";fltClear(F);UI.n=40}
export const btCount=()=>co()?L$().filter(d=>d.st==="wait").length:0;
export const btPaid=()=>co()?L$().filter(d=>d.st==="ok"||d.st==="pr").length:0;
const CSS=`
.bnk{--pt:#2a1d2c;--pt2:#5f3a59;--bz:#f6c770;--pi:#5f3a59;--pis:#fffaf3;--gg:#6f7d45;--ggs:#e9ecd9;--aa:#8a5a00;--aas:#fff1d6;--rr:#8a2218;--rrs:#f2e9dd}
:where([data-theme=dark]) .bnk{--pt:#3d2b40;--pt2:#5f3a59;--pi:#e3c8dd;--pis:#3d2b40;--gg:#b9c68a;--ggs:#262a1b;--aa:#f6c770;--aas:#3a2a08;--rr:#ec8070;--rrs:#40191a}
.bnk *{box-sizing:border-box}
.bnk-hero{position:relative;overflow:hidden;background:linear-gradient(120deg,var(--pt),var(--pt2));color:#f6eee3;border-radius:22px;padding:24px 26px;margin:0 0 14px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px;align-items:end}
.bnk-hero::after{content:"";position:absolute;inset-inline:0;bottom:0;height:3px;background:linear-gradient(90deg,transparent,var(--bz),transparent)}
.bnk-gu{position:absolute;width:420px;height:420px;inset-inline-end:-90px;top:-130px;color:var(--bz);opacity:.26;pointer-events:none}
.bnk-hero>div{position:relative;min-width:0}.bnk-hero small{display:block;font-size:14.5px;color:#f2e9dd}.bnk-bal{font-size:40px;font-weight:800;line-height:1.2;font-variant-numeric:tabular-nums;letter-spacing:-.5px;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.bnk-bal i{font-style:normal;font-size:16px;font-weight:600;color:var(--bz);letter-spacing:0}
.bnk-hero p{margin:6px 0 0;font-size:14.5px;color:#f2e9dd}.bnk-hero p b{color:#fff;font-variant-numeric:tabular-nums}
.bnk-b{font:inherit;font-weight:700;font-size:15.5px;border-radius:13px;min-height:48px;padding:10px 20px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:9px}
.bnk-b:hover{border-color:var(--pi)}.bnk-b:focus-visible,.bnk-row:focus-visible,.bnk-seg button:focus-visible,.bnk-cp:focus-visible{outline:3px solid var(--ring);outline-offset:1px}.bnk-b:disabled{opacity:.5;cursor:default}
.bnk-b.p{background:var(--pt2);border-color:var(--pt2);color:#fff}.bnk-b.gd{background:var(--bz);border-color:var(--bz);color:#141015}.bnk-b.ok{background:#6f7d45;border-color:#6f7d45;color:#fff}.bnk-b.no{color:var(--rr);border-color:color-mix(in srgb,var(--rr) 45%,transparent)}.bnk-b.sm{min-height:40px;font-size:14px;padding:6px 14px}.bnk-b.gw{flex:1;min-width:150px}
.bnk-seg{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0;background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;margin:0 0 14px}
.bnk-seg button{font:inherit;color:inherit;text-align:start;background:none;border:0;border-inline-end:1px solid var(--line);padding:13px 16px;cursor:pointer;position:relative;min-width:0}.bnk-seg button:last-child{border-inline-end:0}.bnk-seg button:hover{background:var(--soft)}
.bnk-seg small{display:flex;gap:7px;align-items:center;font-size:14px;color:var(--mut)}.bnk-seg small::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:var(--c)}.bnk-seg b{display:block;font-size:24px;line-height:1.3;font-variant-numeric:tabular-nums}.bnk-seg em{display:block;font-style:normal;font-size:13px;color:var(--mut);font-variant-numeric:tabular-nums;line-height:1.5}
.bnk-seg .on{background:color-mix(in srgb,var(--c) 10%,transparent)}.bnk-seg .on::after{content:"";position:absolute;inset-inline:0;bottom:0;height:3px;background:var(--c)}.bnk-seg .on small{color:var(--ink);font-weight:700}
.bnk-pr{--c:var(--pt);--cs:color-mix(in srgb,var(--pt) 13%,transparent)}
:where([data-theme=dark]) .bnk-pr{--c:#cfb1c8;--cs:color-mix(in srgb,#cfb1c8 14%,transparent)}.bnk-wait{--c:var(--aa);--cs:var(--aas)}.bnk-ok{--c:var(--pi);--cs:var(--pis)}.bnk-paid{--c:var(--gg);--cs:var(--ggs)}.bnk-no{--c:var(--rr);--cs:var(--rrs)}.bnk-x{--c:var(--mut);--cs:var(--soft)}
.bnk-f{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.bnk-f input{flex:1;min-width:200px}.bnk-f input,.bnk-f select,.bnk-fm input,.bnk-fm select,.bnk-fm textarea{font:inherit;color:var(--ink);background:var(--field);border:1.5px solid transparent;border-radius:12px;padding:10px 13px;min-height:46px;max-width:100%}.bnk-f input:focus,.bnk-f select:focus,.bnk-fm input:focus,.bnk-fm select:focus,.bnk-fm textarea:focus{outline:0;border-color:var(--pi);box-shadow:0 0 0 3px var(--ring)}
.bnk-ls{background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden}
.bnk-row{font:inherit;color:inherit;text-align:start;width:100%;background:none;border:0;border-bottom:1px solid var(--line);padding:14px 18px;cursor:pointer;display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:4px 14px;align-items:center;position:relative}.bnk-row:last-child{border-bottom:0}.bnk-row:hover{background:var(--soft)}.bnk-row::before{content:"";position:absolute;inset-block:12px;inset-inline-start:0;width:3px;border-radius:3px;background:var(--c)}
.bnk-row>i{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--cs);color:var(--c)}.bnk-row>div{min-width:0}.bnk-row .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.bnk-row .h b{font-size:16.5px;overflow-wrap:anywhere}.bnk-row p{margin:1px 0 0;font-size:14px;color:var(--mut);line-height:1.65;overflow-wrap:anywhere}
.bnk-am{text-align:end}.bnk-am b{display:block;font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.3;white-space:nowrap}.bnk-am b small{font-size:13px;font-weight:600;color:var(--mut)}
.bnk-p{display:inline-flex;align-items:center;border-radius:999px;padding:2px 11px;font-size:13px;font-weight:700;white-space:nowrap;background:var(--cs);color:var(--c)}.bnk-p.u{--c:var(--rr);--cs:var(--rrs)}
.bnk-e{padding:44px 20px;text-align:center;color:var(--mut);line-height:1.9}.bnk-e i{display:inline-grid;place-items:center;width:62px;height:62px;border-radius:20px;background:var(--pis);color:var(--pi);margin-bottom:8px}.bnk-e b{display:block;color:var(--ink);font-size:17px}
#btm.hrs-mo>div{width:min(720px,100%);overflow:clip}
.bnk-mh{position:sticky;top:-20px;z-index:4;background:linear-gradient(120deg,var(--pt),var(--pt2));color:#f6eee3;padding:18px 22px;display:flex;gap:14px;align-items:center;border-radius:22px 22px 0 0;overflow:hidden;border-bottom:3px solid var(--bz)}.bnk-mh .bnk-gu{width:230px;height:230px;top:-70px;inset-inline-end:20px}.bnk-mh>div{flex:1;min-width:0;position:relative}.bnk-mh h3{margin:0;font-size:19px;line-height:1.4}.bnk-mh small{font-size:14px;color:#f2e9dd}.bnk-cl{position:relative;flex:none;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:19px;cursor:pointer;line-height:1}.bnk-cl:focus-visible{outline:3px solid var(--bz)}
.bnk-mb{padding:20px 22px 24px}
.bnk-slip{position:relative;border:1px solid var(--line);border-radius:18px;background:var(--card);overflow:hidden}
.bnk-top{padding:20px 20px 18px;position:relative;border-bottom:2px dashed var(--line);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 16px}.bnk-top::before,.bnk-top::after{content:"";position:absolute;bottom:-9px;width:16px;height:16px;border-radius:50%;background:var(--card);border:1px solid var(--line)}.bnk-top::before{inset-inline-start:-9px}.bnk-top::after{inset-inline-end:-9px}
.bnk-top small{font-size:14px;color:var(--mut)}.bnk-top .a{font-size:34px;font-weight:800;line-height:1.25;font-variant-numeric:tabular-nums;letter-spacing:-.4px}.bnk-top .a i{font-style:normal;font-size:16px;font-weight:600;color:var(--mut);letter-spacing:0}.bnk-top .w{grid-column:1/-1;font-size:15px;line-height:1.8;color:var(--mut)}
.bnk-st{align-self:center;justify-self:end;border:3px solid var(--c);color:var(--c);border-radius:14px;padding:7px 16px;font-size:18px;font-weight:800;transform:rotate(-7deg);text-align:center;line-height:1.35;opacity:.92}.bnk-st small{display:block;font-size:12px;font-weight:600;color:var(--c)}.bnk-st.wt{transform:none;border-width:1.5px;border-style:dashed;font-size:15px}
.bnk-to{padding:18px 20px;border-bottom:1px solid var(--line)}.bnk-to small{font-size:14px;color:var(--mut)}.bnk-to h4{margin:0;font-size:20px;line-height:1.5;overflow-wrap:anywhere}.bnk-bnm{display:flex;gap:10px;align-items:center}.bnk-bnm h4{flex:1;min-width:0}.bnk-bnm .bnk-cp{background:var(--pis);flex:none}.bnk-ib{display:flex;gap:10px;align-items:center;margin-top:12px;background:var(--pis);border-radius:14px;padding:9px 14px}.bnk-ib>div{flex:1;min-width:0}.bnk-ib bdi{display:inline-block;max-width:100%;font-size:18.5px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.4px;overflow-wrap:anywhere;line-height:1.6;text-align:start}
.bnk-cp{flex:none;font:inherit;font-size:14px;font-weight:700;border:0;background:var(--card);color:var(--pi);border-radius:11px;min-height:42px;padding:0 13px;cursor:pointer;display:inline-flex;gap:7px;align-items:center}
.bnk-dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));overflow:hidden}.bnk-dl>div{padding:11px 20px;min-width:0;box-shadow:0 0 0 .5px var(--line)}.bnk-dl small{display:block;font-size:13.5px;color:var(--mut)}.bnk-dl b{font-size:15.5px;overflow-wrap:anywhere;line-height:1.6}.bnk-dl .hw{grid-column:1/-1}.bnk-dl .hw b{font-weight:500;line-height:1.8}
.bnk-fl{display:grid;gap:8px;margin:14px 0 0}.bnk-fl>div{display:flex;gap:10px;align-items:flex-start;border-radius:13px;padding:10px 14px;font-size:15px;line-height:1.7;background:var(--cs);color:var(--ink)}.bnk-fl svg{flex:none;margin-top:4px;color:var(--c)}.bnk-fl button{font:inherit;font-weight:700;color:var(--c);background:none;border:0;padding:0 4px;text-decoration:underline;cursor:pointer;min-height:28px}
.bnk-h{font-size:16px;font-weight:800;margin:22px 0 10px}
.bnk-tl{list-style:none;margin:0;padding:0}.bnk-tl li{display:flex;gap:12px;padding:0 0 14px;position:relative;font-size:15px;line-height:1.6}.bnk-tl li::before{content:"";position:absolute;inset-inline-start:6px;top:18px;bottom:-4px;width:2px;background:var(--line)}.bnk-tl li:last-child::before{content:none}.bnk-tl i{flex:none;width:14px;height:14px;border-radius:50%;background:var(--c);margin-top:6px;position:relative}.bnk-tl small{display:block;font-size:13.5px;color:var(--mut)}.bnk-tl q{display:block;quotes:none;background:var(--soft);border-radius:10px;padding:6px 12px;margin-top:4px;overflow-wrap:anywhere}
.bnk-bar{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 0}.bnk-ask{border:1.5px solid var(--c);border-radius:18px;padding:16px;margin:18px 0 0}.bnk-ask h4{margin:0 0 10px;font-size:17px}.bnk-ask p{margin:0 0 10px;font-size:15px;line-height:1.8}
.bnk-fm label.hl{display:block;font-size:14.5px;color:var(--mut);margin:16px 0 6px}#bnk-s1>label.hl:first-child{margin-top:0}.bnk-ask label.hl{margin-top:8px}.bnk-fm input:not([type=radio]):not([type=checkbox]),.bnk-fm select,.bnk-fm textarea{width:100%}.bnk-fm textarea{min-height:74px;resize:vertical}.bnk-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px}.bnk-ga{display:grid;grid-template-columns:minmax(0,1fr) 190px;gap:0 10px}
.bnk-sg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.bnk-sg label{display:flex;gap:11px;align-items:center;border:1.5px solid var(--line);border-radius:15px;padding:11px 14px;cursor:pointer;min-height:58px}.bnk-sg svg{flex:none;color:var(--pi)}.bnk-sg b{display:block;font-size:15.5px;line-height:1.4}.bnk-sg small{font-size:13.5px;color:var(--mut);line-height:1.4;display:block}.bnk-sg input{position:absolute;opacity:0;width:1px;height:1px}.bnk-sg label:has(:checked){border-color:var(--pi);background:var(--pis)}.bnk-sg label:has(:focus-visible){box-shadow:0 0 0 3px var(--ring)}
.bnk-ii{position:relative}.bnk-fm .bnk-ii input{direction:ltr;text-align:start;font-size:19px;font-weight:700;letter-spacing:.6px;font-variant-numeric:tabular-nums;padding-inline-start:13px;min-height:54px}.bnk-ii.ok input{border-color:var(--gg)!important}.bnk-ii.bad input{border-color:var(--rr)!important}.bnk-hint{font-size:14.5px;margin:6px 2px 0;min-height:24px;color:var(--mut);line-height:1.6}.bnk-hint.ok{color:var(--gg);font-weight:700}.bnk-hint.bad{color:var(--rr);font-weight:700}
.bnk-fm select.cu{min-height:60px}.bnk-fm input.am{min-height:60px!important;font-size:24px!important;font-weight:800;direction:ltr;text-align:start;font-variant-numeric:tabular-nums}
.bnk-pk{display:flex;gap:8px;overflow-x:auto;padding:2px 0 14px;scrollbar-width:none}.bnk-pk::-webkit-scrollbar{display:none}.bnk-pk button{flex:none;max-width:210px;font:inherit;text-align:start;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;padding:8px 13px;cursor:pointer;min-height:54px}.bnk-pk button:hover{border-color:var(--pi)}.bnk-pk b{display:block;font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bnk-pk small{font-size:13px;color:var(--mut)}
.bnk-ur{display:flex;gap:10px;align-items:center;min-height:46px;cursor:pointer;font-size:15.5px}.bnk-ur input{width:21px;height:21px;min-height:0!important;accent-color:var(--rr)}
.bnk-ac{display:flex;gap:12px;align-items:center;padding:11px 18px;border-bottom:1px solid var(--line);flex-wrap:wrap}.bnk-ac:last-child{border-bottom:0}.bnk-ac>div:first-child{flex:1;min-width:180px}.bnk-ac b{display:block;font-size:16px;line-height:1.5}.bnk-ac small{font-size:13.5px;color:var(--mut);overflow-wrap:anywhere}.bnk-a3{display:inline-grid;grid-auto-flow:column;border:1.5px solid var(--line);border-radius:13px;overflow:hidden}.bnk-a3 button{font:inherit;font-size:14px;font-weight:700;border:0;background:none;color:var(--mut);padding:0 14px;min-height:44px;cursor:pointer;border-inline-end:1px solid var(--line)}.bnk-a3 button:last-child{border-inline-end:0}.bnk-a3 .on{background:var(--pis);color:var(--pi)}.bnk-a3 .on.z{background:var(--soft);color:var(--ink)}.bnk-a3 button:focus-visible{outline:3px solid var(--ring);outline-offset:-3px}
.bnk-note{background:var(--pis);border-radius:14px;padding:12px 16px;font-size:15px;line-height:1.8;margin:0 0 14px}
.bnk-back{display:inline-flex;gap:8px;align-items:center;margin:0 0 12px}
.bnk-hb{display:flex;flex-direction:column;gap:10px}.bnk-b.gl{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.35);color:#fff}.bnk-b.gl:hover{background:rgba(255,255,255,.2);border-color:#fff}
.bnk-sg3{grid-template-columns:repeat(3,minmax(0,1fr))}
.bnk-rpb{border:1.5px dashed var(--line);border-radius:16px;padding:6px 14px 10px;margin:16px 0 0}.bnk-rpb .bnk-ur svg{vertical-align:-5px;color:var(--pi)}.bnk-rpb .bnk-ur small{color:var(--mut);font-size:13.5px}.bnk-rpb:has(#bnk-rp:checked){border-style:solid;border-color:var(--pi);background:color-mix(in srgb,var(--pis) 45%,transparent)}
.bnk-rsm{display:flex;gap:6px 8px;align-items:center;flex-wrap:wrap;margin:12px 0 0}.bnk-rsm svg{color:var(--pi)}
.bnk-rc{display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:6px 14px;align-items:center;padding:14px 18px;border-bottom:1px solid var(--line)}.bnk-rc:last-child{border-bottom:0}.bnk-rc>i{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--pis);color:var(--pi)}.bnk-rc.off>i{background:var(--soft);color:var(--mut)}.bnk-rc.off .m b{color:var(--mut)}
.bnk-rc .m{min-width:0}.bnk-rc .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.bnk-rc .h b{font-size:16.5px;overflow-wrap:anywhere}.bnk-rc p{margin:1px 0 0;font-size:14px;color:var(--mut);line-height:1.65;overflow-wrap:anywhere}.bnk-rb{grid-column:2/-1;display:flex;gap:8px;flex-wrap:wrap}
.bnk-rcn{display:inline-flex;align-items:center;gap:6px}.bnk-rcn svg{width:18px;height:18px}
.bnk-cds{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:0 0 14px}
.bnk-cd{font:inherit;color:inherit;text-align:start;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px 18px 14px;cursor:pointer;display:flex;flex-direction:column;gap:14px;min-width:0;transition:border-color .15s,transform .15s,box-shadow .15s}
.bnk-cd:hover{border-color:var(--pi);transform:translateY(-2px);box-shadow:0 10px 24px rgba(0,0,0,.07)}.bnk-cd:focus-visible{outline:3px solid var(--ring);outline-offset:1px}
.bnk-cdh{display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:12px;align-items:center}.bnk-cdh>i{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--soft);color:var(--pi)}
.bnk-cdh b{display:block;font-size:18px;line-height:1.35}.bnk-cdh small{display:block;font-size:13.5px;color:var(--mut);line-height:1.5}.bnk-cdh em{font-style:normal;font-size:28px;line-height:1;color:var(--mut)}html[dir=ltr] .bnk-cdh em{transform:scaleX(-1)}
.bnk-cdn{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.bnk-cdn>span{background:var(--cs);border-radius:12px;padding:8px 10px;min-width:0}
.bnk-cdn small{display:block;font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bnk-cdn b{display:block;font-size:22px;line-height:1.3;color:var(--c);font-variant-numeric:tabular-nums}
.bnk-cdf{font-size:13.5px;color:var(--mut);border-top:1px dashed var(--line);padding-top:10px}.bnk-cdf b{color:var(--ink)}
.bnk-sh{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 12px}.bnk-sh .bnk-back{margin:0}.bnk-sh h2{margin:0;font-size:20px;display:flex;gap:8px;align-items:center;color:var(--ink)}.bnk-sh h2 i{color:var(--pi);display:inline-flex}
.bnk-cdw{grid-column:1/-1}
.bnk-sheet{background:#fff;color:#141015;border:1px solid var(--line);border-radius:18px;padding:20px;overflow-x:auto;margin:0 0 14px}.bnk-sheet>div{min-width:640px}
.bnk-lk{font:inherit;font-weight:700;color:#5f3a59;background:none;border:0;padding:0;text-decoration:underline;cursor:pointer}
.bnk-dup{margin:8px 0 6px;padding:12px 14px;border-radius:14px;background:var(--aas);border:1px solid var(--bz);font-size:14px;line-height:1.7}.bnk-dup>b{display:block;color:var(--aa);font-size:15px}.bnk-dup p{margin:0}.bnk-dup .bnk-dupw{color:var(--aa);font-weight:700}.bnk-dup>div{margin-top:8px}
.bnk-sf{align-items:center}.bnk-sf select{flex:0 1 200px}.bnk-sfl{display:flex;align-items:center;gap:8px;flex:0 1 230px;font-size:14px;color:var(--mut)}.bnk-sf .bnk-sfl input{flex:1;min-width:0}
@media (max-width:600px){.bnk-sf select,.bnk-sfl{flex:1 1 100%}}
@media (max-width:980px){.bnk-cds{grid-template-columns:minmax(0,1fr)}}
.vz-top{display:grid;grid-template-columns:minmax(0,400px) minmax(0,1fr);gap:16px;margin:0 0 16px}
.vz-card{position:relative;overflow:hidden;aspect-ratio:1.586;border-radius:22px;padding:22px 24px;color:#f6eee3;background:radial-gradient(120% 140% at 100% 0,#5f3a59 0,#3d2b40 42%,#141015 100%);box-shadow:0 18px 38px -14px rgba(42,29,44,.55),inset 0 0 0 1px rgba(246,199,112,.28);display:grid;grid-template-rows:auto auto 1fr auto;gap:8px}
.vz-wv{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#f6c770;stroke-width:.8;opacity:.2}.vz-card>div,.vz-chip{position:relative}
.vz-t{display:flex;justify-content:space-between;align-items:center}.vz-t b{font-size:17px;letter-spacing:4px;color:#f6c770}.vz-t small{font-size:14px;color:#e3d5c3}
.vz-chip{width:46px;height:34px;fill:#f6c770;stroke:#8a5a00;stroke-width:1.2;margin-top:4px}
.vz-m{align-self:end}.vz-m small{display:block;font-size:14px;color:#e3d5c3;line-height:1.4}.vz-m strong{font-size:33px;line-height:1.25;font-weight:800;font-variant-numeric:tabular-nums}.vz-m em{font-style:normal;font-size:15px;color:#f6c770;margin-inline-start:8px}
.vz-n{display:flex;justify-content:space-between;align-items:center;font-size:17px}.vz-n bdi{letter-spacing:1.5px;font-variant-numeric:tabular-nums}
.vz-side{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px 22px;display:flex;flex-direction:column;gap:12px;min-width:0}.vz-side h3{margin:0;font-size:16px;font-weight:600;color:var(--mut);display:flex;justify-content:space-between;align-items:baseline;gap:10px}.vz-side h3 b{font-size:20px;color:var(--ink);font-variant-numeric:tabular-nums}
.vz-act{display:flex;gap:10px;margin-top:auto;flex-wrap:wrap}.vz .bnk-b.gd{box-shadow:0 8px 18px -8px rgba(184,114,15,.6)}
.vz-bars{display:grid;gap:8px}.vz-bars>div{display:grid;grid-template-columns:128px minmax(0,1fr) 92px;gap:12px;align-items:center;font-size:14.5px}.vz-bars i{height:9px;border-radius:9px;background:var(--soft);overflow:hidden;display:block}.vz-bars u{display:block;height:100%;border-radius:9px;background:var(--k)}.vz-bars b{text-align:end;font-variant-numeric:tabular-nums}
.vz-tb{display:flex;gap:8px;margin:0 0 12px}.vz-tb button{font:inherit;font-weight:700;font-size:15px;border:1.5px solid var(--line);background:var(--card);color:var(--mut);border-radius:999px;padding:8px 18px;min-height:44px;cursor:pointer}.vz-tb .on{background:var(--pt2);border-color:var(--pt2);color:#fff}.vz-tb b{font-variant-numeric:tabular-nums;margin-inline-start:4px}
.vz-d{padding:9px 18px;background:var(--soft);font-size:14px;color:var(--mut)}.vz-d b{color:var(--ink)}
.vz-r{font:inherit;color:inherit;text-align:start;width:100%;background:none;border:0;border-bottom:1px solid var(--line);padding:11px 18px;cursor:pointer;display:grid;grid-template-columns:44px minmax(0,1fr) auto 104px;gap:14px;align-items:center}.vz-r:hover{background:var(--soft)}.vz-r:last-child{border-bottom:0}
.vz-r>i{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:var(--k);background:color-mix(in srgb,var(--k) 14%,transparent)}.vz-w b{display:block;font-size:16.5px;line-height:1.5}.vz-w small{display:block;font-size:14px;color:var(--mut);line-height:1.6}
.vz-w{min-width:0}.vz-w b,.vz-w small{overflow-wrap:anywhere}.vz-ok{display:inline-flex;gap:5px;align-items:center;font-size:13px;font-weight:700;color:var(--gg);white-space:nowrap}.vz-no{font-size:13px;font-weight:700;color:var(--aa);background:var(--aas);border-radius:999px;padding:4px 12px;white-space:nowrap}.vz-a{text-align:end;font-size:18px;font-weight:800;font-variant-numeric:tabular-nums}
:where([data-theme=dark]) .vz-r>i,:where([data-theme=dark]) .vz-ct i{color:color-mix(in srgb,var(--k) 45%,#fff);background:color-mix(in srgb,var(--k) 38%,transparent)}
.vz-fm .vz-am{display:flex;align-items:baseline;justify-content:center;gap:10px;border-bottom:2px solid var(--line);max-width:340px;margin:4px auto 0}.vz-am:focus-within{border-color:var(--pi)}.bnk-fm .vz-am input:not([type=radio]):not([type=checkbox]){font-size:44px;font-weight:800;text-align:center;direction:ltr;background:none;border:0;box-shadow:none;width:230px;padding:0;font-variant-numeric:tabular-nums}.vz-am span{white-space:nowrap;font-size:18px;color:var(--mut)}.vz-h{text-align:center;font-size:14px;color:var(--mut);margin:8px 0 0}
.vz-ct{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.vz-ct button{font:inherit;font-size:14.5px;font-weight:600;color:var(--ink);border:1.5px solid var(--line);background:var(--card);border-radius:16px;padding:12px 6px 10px;cursor:pointer;display:grid;justify-items:center;gap:7px;line-height:1.35}.vz-ct i{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;color:var(--k);background:color-mix(in srgb,var(--k) 14%,transparent)}.vz-ct .on{border-color:var(--k);background:color-mix(in srgb,var(--k) 9%,var(--card))}.vz-ct .on i{background:var(--k);color:#fff}
.vz-dt{display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:6px}.vz-dt button{font:inherit;font-size:14.5px;font-weight:700;border:1.5px solid var(--line);background:var(--card);color:var(--mut);border-radius:12px;min-height:46px;cursor:pointer;padding:0 4px}.vz-dt .on{background:var(--pt2);border-color:var(--pt2);color:#fff}
.vz-sum{border:1px solid var(--line);border-radius:18px;padding:16px 20px}.vz-sum small{font-size:14px;color:var(--mut)}.vz-sum strong{display:block;font-size:32px;line-height:1.35;font-variant-numeric:tabular-nums;margin-bottom:8px}.vz-sum i{font-style:normal}.vz-sum strong i{font-size:16px;color:var(--mut)}
.bnk-cds.vz4{grid-template-columns:repeat(2,minmax(0,1fr))}
.vz-hs{flex-wrap:wrap}.vz-in{margin-top:12px}.vz-lk{font:inherit;font-weight:700;color:var(--pi);background:none;border:0;padding:0;text-decoration:underline;cursor:pointer;min-height:32px}
.vz-dx{position:absolute;top:-8px;inset-inline-end:-8px;width:30px;height:30px;border-radius:50%;border:0;background:var(--rr);color:var(--card);cursor:pointer;line-height:1}.bnk-fm .vz-dt+input[type=date]{margin-top:8px}
.vz-cb{font:inherit;font-size:14px;font-weight:700;display:inline-flex;gap:7px;align-items:center;border:1.5px dashed var(--line);background:none;color:var(--mut);border-radius:13px;min-height:47px;padding:0 13px;cursor:pointer}.vz-cb.on{border:1.5px solid var(--bz);background:var(--aas);color:var(--aa)}
@media (max-width:980px){.vz-top{grid-template-columns:minmax(0,1fr)}.vz-card{max-width:420px;width:100%;margin:0 auto}.bnk-cds.vz4{grid-template-columns:minmax(0,1fr)}}
@media (max-width:720px){.vz-card{padding:18px 20px}.vz-m strong{font-size:30px}.vz-act .bnk-b{padding:8px 10px;min-width:0;font-size:15px}.vz-side{padding:16px}.vz-act{order:-1;margin:0 0 4px}.vz-act .bnk-b{white-space:nowrap}.vz-bars>div{grid-template-columns:112px minmax(0,1fr) 78px;gap:8px;font-size:14px}.vz-r{grid-template-columns:42px minmax(0,1fr) auto;gap:4px 12px;padding:12px 14px}.vz-r>i{grid-row:1/3;width:42px;height:42px;align-self:start}.vz-w{grid-row:1/3}.vz-a{grid-column:3;grid-row:1;font-size:17px}.vz-ok,.vz-no{grid-column:3;grid-row:2;justify-self:end}.vz-no{font-size:12.5px;padding:2px 9px}.vz-tb button{flex:1;padding:8px 8px;font-size:14.5px}.vz-ct{gap:8px}.vz-ct button{font-size:13px;padding:10px 3px 8px}}
@media (max-width:360px){.vz-card{aspect-ratio:auto;gap:6px;padding:16px 18px}.vz-m strong{font-size:27px}.bnk-fm .vz-am input:not([type=radio]):not([type=checkbox]){font-size:36px;width:170px}}
@media (prefers-reduced-motion:no-preference){.bnk-st.pop{animation:bnk-stamp .42s cubic-bezier(.2,1.5,.4,1) both}@keyframes bnk-stamp{from{opacity:0;transform:rotate(9deg) scale(2.1)}}}
@media (max-width:720px){.bnk-hero{grid-template-columns:minmax(0,1fr);padding:20px}.bnk-hero .bnk-b{width:100%}.bnk-bal{font-size:32px}.bnk-seg{grid-template-columns:repeat(2,minmax(0,1fr))}.bnk-seg button:nth-child(2n){border-inline-end:0}.bnk-seg button:nth-child(-n+4){border-bottom:1px solid var(--line)}.bnk-seg button:last-child:nth-child(odd){grid-column:1/-1;border-inline-end:0}
 .bnk-row{grid-template-columns:44px minmax(0,1fr);padding:14px 16px}.bnk-row>i{width:44px;height:44px;align-self:start}.bnk-am{grid-column:2;text-align:start;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bnk-am b{font-size:19px}.bnk-f select{flex:1 1 45%}
 .bnk-mh{top:0;border-radius:0;padding:14px 16px;padding-top:calc(14px + env(safe-area-inset-top,0px))}.bnk-mb{padding:16px 16px calc(28px + env(safe-area-inset-bottom,0px))}.bnk-g2{grid-template-columns:minmax(0,1fr)}.bnk-ga{grid-template-columns:minmax(0,1fr) 128px}.bnk-top{padding:18px 16px}.bnk-top .a{font-size:28px}.bnk-to{padding:16px}.bnk-dl>div{padding:10px 16px}.bnk-dl{grid-template-columns:repeat(2,minmax(0,1fr))}.bnk-ib{flex-wrap:wrap;padding:12px 14px}.bnk-ib>div{flex:1 0 100%}.bnk-ib bdi{font-size:16.5px;letter-spacing:0}.bnk-ib .bnk-cp{flex:1;justify-content:center}.bnk-pri{position:sticky;bottom:0;z-index:3;background:var(--card);padding:10px 0 calc(10px + env(safe-area-inset-bottom,0px));margin-bottom:0;border-top:1px solid var(--line);flex-wrap:nowrap}.bnk-pri .bnk-b{min-width:0!important;padding:8px 10px;font-size:14.5px;gap:6px;white-space:nowrap;flex:1 1 auto}.bnk-bar .bnk-b{flex:1;min-width:130px}.bnk-a3{width:100%;grid-auto-columns:minmax(0,1fr)}.bnk-a3 button{padding:4px 6px}}
@media (max-width:720px){.bnk-hb .bnk-b{width:100%}.bnk-rc{grid-template-columns:44px minmax(0,1fr);padding:14px 16px}.bnk-rc>i{width:44px;height:44px;align-self:start}.bnk-rc .bnk-am{grid-column:2;text-align:start}.bnk-rb .bnk-b{flex:1 1 auto}.bnk-sg3{grid-template-columns:minmax(0,1fr)}.bnk-sg3 label{min-height:50px}}
@media (max-width:400px){.bnk-sg{grid-template-columns:minmax(0,1fr)}.bnk-st{font-size:15px;padding:5px 11px}}
`;
const css=()=>{hrCss();if(!g("bnk-css")){const s=document.createElement("style");s.id="bnk-css";s.textContent=CSS;document.head.appendChild(s)}};
// ctx: {db,toast,co,me:{e,n},rootEmail,rootName,logo,ping,redraw,active,badge,go}
export function initBt(ctx){
 stopBt();X=Object.assign({},ctx,{toast:hrToast(ctx.toast,"btm")});css();try{window.__tzBtPing=pg}catch(e){}/* 🔗 (v443) التسويق يبلّغ بالطلب الذي أنشأه التعميد */
 document.addEventListener("click",onClick);document.addEventListener("click",VU.click);document.addEventListener("change",onChange);document.addEventListener("input",onInput);document.addEventListener("keydown",onKey,true);
 if(co()){LV="own";window.__tzBt="own"}
 else{try{const c=localStorage.getItem(KEY(X.me.e));if(c==="me"||c==="all"||c==="card")LV=c;if(c==="card")CD=true}catch(e){}}
 pull();let PN=0;PI=setInterval(()=>{if(!X||OLD||document.hidden)return;PN++;if(X.active&&!X.active()&&PN%3)return;pull()},30000);/* ⚡ (v403) القسم مقفول: كل 90 ثانية بدل 30 (للعدّاد فقط) */document.addEventListener("visibilitychange",onVis);
}
// 🗄 (v379) القراءة من الجداول
let PI=0,PB=0,AGAIN=0,OLD=0,LASTJ="",SEQ=0;
const onVis=()=>{if(X&&!OLD&&!document.hidden)pull()};
// القراءة القديمة (قبل لصق قواعد v379): استماع لحظي لمستندات btacc/btr/btp
function legacy(){
 if(co()){listen();return}
 UA=onSnapshot(doc(X.db,"btacc",X.me.e),s=>{const v=s.exists()?s.data().lv:"",n=v==="me"||v==="all"?v:"";setLv(n)},()=>setLv(""));
 if(LV)listen();
}
function apply(j){
 const cd0=CD,o4=C4;CD=!!j.o&&typeof j.o==="object";C4=CD&&/^[0-9]{4}$/.test(j.card||"")?j.card:"";ACM=j.acc&&typeof j.acc==="object"?j.acc:{};
 if(!co()){const a=j.acc&&j.acc[X.me.e],v=a?a.lv:"";setLv(v==="me"||v==="all"||(v==="card"&&C4)?v:"")}
 if(!X)return;OPS=new Map();if(CD)Object.keys(j.o).forEach(id=>{if(j.o[id])OPS.set(id,Object.assign({id:id},j.o[id]))});
 if((cd0!==CD||o4!==C4)&&X.badge)X.badge();
 const R=LV&&j.r&&typeof j.r==="object"?j.r:{},P=LV&&j.p&&typeof j.p==="object"?j.p:{},min=Date.now()-550*864e5;
 const was=RDY,seen=DM;RDY=true;DM=new Map();Object.keys(R).forEach(id=>{const d=R[id];if(d&&(LV==="me"||N(d.ts)>=min))DM.set(id,Object.assign({id:id},d))});
 TRDY=true;TP=new Map();Object.keys(P).forEach(id=>{if(P[id])TP.set(id,Object.assign({id:id},P[id]))});
 if(was&&co()){const nw=L$().filter(d=>d.st==="wait"&&!seen.has(d.id)&&(d.rp||d.by&&d.by.e!==X.me.e));if(nw.length)X.toast(nw.some(d=>d.rp)?"🔁 طلب من دفعة متكررة بانتظار تعميدك":nw.some(isC)?"💳 كشف بطاقة جديد بانتظار تعميدك":nw.some(isP)?"💳 طلب سداد جديد بانتظار تعميدك":"🏦 طلب تحويل بنكي جديد بانتظار تعميدك")}
 if(WANT&&DM.has(WANT)){const id=WANT;WANT="";openDet(id)}
 if(WT&&TP.has(WT)){const id=WT;WT="";fromTpl(id)}
 live()}
async function pull(){
 const c=X;if(!c||OLD)return;if(PB){AGAIN=1;return}PB=1;AGAIN=0;const q0=SEQ;
 try{
  const cl=c.db&&c.db.c;if(!cl||!cl.rpc)throw new Error("no client");
  const r=await withTimeout(cl.rpc("bt_data"),20000);if(X!==c)return;
  if(r&&r.error){const m=String(r.error.code||"")+" "+String(r.error.message||"");if(/PGRST202|Could not find the function/i.test(m)){OLD=1;legacy();return}throw r.error}
  if(q0!==SEQ){AGAIN=1;return}
  const j=(r&&r.data)||{},k=JSON.stringify(j);if(k===LASTJ&&RDY)return;LASTJ=k;apply(j);
 }catch(e){if(X===c&&!RDY&&!OLD){RDY=true;TRDY=true;paint()}}
 finally{if(X===c){PB=0;if(AGAIN&&!OLD)setTimeout(pull,0)}}}
// كل حفظ/حذف من هنا: القراءة التي بدأت قبله تُرمى، وبعده قراءة جديدة فوراً (كانت تصل لحظياً قبل v379)
const track=p=>{SEQ++;const c=X,fin=()=>{SEQ++;if(X===c&&!OLD){LASTJ="";pull()}};return Promise.resolve(p).then(v=>{fin();return v},e=>{fin();throw e})};
const setDoc=(...a)=>track(fbSet(...a)),updateDoc=(...a)=>track(fbUpd(...a)),deleteDoc=(...a)=>track(fbDel(...a));
function setLv(n){
 if(!X)return;
 // 📣 (v344) كارت التحديث لمن تأكّد أن المديول مفتوح له فقط
 if(n==="card")window.__tzBt=null;else if(n&&window.__tzBt!==n){window.__tzBt=n;try{window.dispatchEvent(new CustomEvent("tz-news-check"))}catch(e){}}else if(!n)window.__tzBt=null;
try{if(n)localStorage.setItem(KEY(X.me.e),n);else localStorage.removeItem(KEY(X.me.e))}catch(e){}
 if(n===LV){if(n&&!UN.length)listen();return}
 LV=n;UN.forEach(f=>{try{f()}catch(e){}});UN=[];DM=new Map();RDY=false;TP=new Map();TRDY=false;
 if(n){listen();if(WANT&&X.go)X.go()}else{const m=g("btm");if(m&&m.classList.contains("on"))closeM();WANT=""}
 if(X.badge)X.badge();if(X.redraw)X.redraw()}
function listen(){
 if(!OLD)return;
 const c=collection(X.db,"btr"),q=LV==="me"?query(c,where("by.e","==",X.me.e)):query(c,where("ts",">=",Date.now()-550*864e5));
 UN.push(onSnapshot(q,s=>{const was=RDY,seen=DM;RDY=true;DM=new Map();s.docs.forEach(d=>DM.set(d.id,Object.assign({id:d.id},d.data())));
  if(was&&co()){const nw=L$().filter(d=>d.st==="wait"&&!seen.has(d.id)&&(d.rp||d.by&&d.by.e!==X.me.e));if(nw.length)X.toast(nw.some(d=>d.rp)?"🔁 طلب من دفعة متكررة بانتظار تعميدك":nw.some(isC)?"💳 كشف بطاقة جديد بانتظار تعميدك":nw.some(isP)?"💳 طلب سداد جديد بانتظار تعميدك":"🏦 طلب تحويل بنكي جديد بانتظار تعميدك")}
  if(WANT&&DM.has(WANT)){const id=WANT;WANT="";openDet(id)}
  live()},()=>{RDY=true;paint()}));
 // 🔁 (v369) الدفعات المتكررة: نفس من يرى الطلبات
 const t=collection(X.db,"btp");
 UN.push(onSnapshot(LV==="me"?query(t,where("by.e","==",X.me.e)):query(t,where("ts",">=",0)),s=>{TRDY=true;TP=new Map();s.docs.forEach(d=>TP.set(d.id,Object.assign({id:d.id},d.data())));
  if(WT&&TP.has(WT)){const id=WT;WT="";fromTpl(id)}
  paint();if(DET&&!DIRTY&&!BUSY&&!FD)paintDet()},()=>{TRDY=true;paint()}));
}
export function stopBt(){
 window.__tzBt=null;
 if(PI)clearInterval(PI);PI=0;PB=0;AGAIN=0;OLD=0;LASTJ="";SEQ=0;document.removeEventListener("visibilitychange",onVis);
 UN.forEach(f=>{try{f()}catch(e){}});UN=[];if(UA)try{UA()}catch(e){}UA=null;DM=new Map();LV="";RDY=false;UI=UI0();DET="";FD=null;BUSY=false;DIRTY=false;MP=null;ATT=new Map();WANT="";ACC=null;PPL=null;AQ="";ACT="";TP=new Map();TRDY=false;WT="";OPS=new Map();C4="";ACM={};CD=false;VU.reset();
 document.removeEventListener("click",onClick);document.removeEventListener("click",VU.click);document.removeEventListener("change",onChange);document.removeEventListener("input",onInput);document.removeEventListener("keydown",onKey,true);
 const m=g("btm");if(m)m.remove();X=null}
function live(){paint();if(X&&X.badge)X.badge();if(DET&&!DIRTY&&!BUSY)paintDet()}
function paint(){if(X&&X.redraw&&X.active&&X.active())X.redraw()}
const stT=d=>stOf(d);
const pill=d=>`<span class="bnk-p bnk-${E(d.st)}">${stT(d)}</span>`;
const tyOk=d=>!UI.ty||(UI.ty==="v"?isC(d):!isC(d)&&(UI.ty==="p")===isP(d));
const inTab=t=>L$().filter(d=>tyOk(d)&&(t==="all"||(t==="no"?d.st==="no"||d.st==="x":d.st===t)));
const hitR=d=>({d:F.o._dk==="pd"?d.pd&&d.pd.dt:d.ts,o:{by:d.by&&d.by.e,bk:isP(d)?d.pc:d.bk,cur:d.cur,cc:d.cc||"-"}});
const hit=d=>{const r=hitR(d);if(F.q.trim()&&accOf(d).indexOf(ibanN(F.q)||"\u0000")>=0)return fltHit(Object.assign({},F,{q:""}),r);r.t=[ccName(d.cc),d.bn,d.bk,d.bl,d.sn,snN(d.sn),d.sv,d.per,isP(d)?PC[d.pc]:"",d.why,d.ref,d.no,d.by&&d.by.n,d.amt,money(d.amt),accOf(d),d.iban,d.acc,d.pd&&d.pd.ref,d.cty,d.sw];return fltHit(F,r)};
const rank=d=>d.due&&d.due<today()?0:d.pri===1?1:d.due===today()?2:3;
const order=(L,t)=>L.sort(t==="wait"||t==="ok"||t==="pr"?(a,b)=>rank(a)-rank(b)||N(a.ts)-N(b.ts):(a,b)=>N(b.upd)-N(a.upd));
const rowH=d=>{const u=urg(d,today()),a=isP(d)?snN(d.sn):accOf(d),p=isP(d);return `<button type="button" class="bnk-row bnk-${E(d.st)}" data-bt="open" data-i="${E(d.id)}"><i>${icOf(d)}</i><div><div class="h"><b data-notr>${E(toOf(d))}</b>${u?`<span class="bnk-p u">${u}</span>`:""}${d.rp?`<span class="bnk-p bnk-ok" title="من دفعة متكررة">🔁</span>`:""}${d.mk?`<span class="bnk-p bnk-ok">التسويق</span>`:""}</div><p>${p?`<span>${PC[d.pc]||""}</span>${d.sv?` · <bdi data-notr>${E(d.sv)}</bdi>`:""}`:`<bdi data-notr>${E(d.bk)}</bdi>`} · ${LT("•••• "+a.slice(-4))} · <bdi data-notr>${E(d.why)}</bdi></p><p>${all()?`<bdi data-notr>${E(d.by&&d.by.n||"")}</bdi> · `:""}<span>${ago(d.ts)}</span>${d.due?` · <span>مطلوب</span> ${LT(dmy(d.due))}`:""}${d.cc?` · ${CCX[d.cc]?`<span>${CCX[d.cc]}</span>`:`<bdi data-notr>${E(ccName(d.cc))}</bdi>`}`:""}</p></div><div class="bnk-am"><b>${LT(money(d.amt))} <small data-notr>${E(d.cur)}</small></b>${pill(d)}</div></button>`};
const sumTxt=L=>sums(L).map(s=>LT(money(s[1])+" "+s[0])).join(" · ");
// ⚙️ (v386) الكروت: كل قسم يفتح وحده
function homeView(){
 const L=L$(),W=L.filter(d=>d.st==="wait"),S=sums(W),main=S[0]||["SAR",0],m0=today().slice(0,7),thisM=d=>d.st==="paid"&&d.pd&&String(d.pd.dt).slice(0,7)===m0,pm=L.filter(thisM);
 const n=(A,s)=>RDY?A.filter(d=>d.st===s).length:"…";
 const card=(v,ic,ti,sub)=>{const A=L.filter(d=>!isC(d)&&(v==="p")===isP(d));return `<button type="button" class="bnk-cd" data-bt="sec" data-v="${v}"><span class="bnk-cdh"><i>${ic}</i><span><b>${ti}</b><small>${sub}</small></span><em aria-hidden="true">‹</em></span><span class="bnk-cdn"><span class="bnk-wait"><small>بانتظار التعميد</small><b data-notr>${n(A,"wait")}</b></span><span class="bnk-ok"><small>بانتظار المعالجة</small><b data-notr>${n(A,"ok")}</b></span><span class="bnk-pr"><small>قيد المعالجة</small><b data-notr>${n(A,"pr")}</b></span></span><span class="bnk-cdf"><span>نُفِّذ هذا الشهر</span> <b>${sumTxt(A.filter(thisM))||"—"}</b></span></button>`};
 const TA=[...TP.values()],ON=TA.filter(p=>p.on&&!ended(p)),pmo=perMonth(ON);
 return `<div class="bnk"><section class="bnk-hero">${GUIL}<div><small>${co()?"بانتظار تعميدك":all()?"بانتظار التعميد":"طلباتك بانتظار التعميد"}</small><div class="bnk-bal"><span data-notr>${money(main[1])}</span><i data-notr>${main[0]}</i></div>${S.length>1?`<p>${S.slice(1).map(s=>`<b>${LT(money(s[1])+" "+s[0])}</b>`).join(" · ")}</p>`:""}<p><span>عدد الطلبات</span> <b data-notr>${W.length}</b>${pm.length?` · <span>نُفِّذ هذا الشهر</span> <b>${sumTxt(pm)}</b>`:""}</p></div><div class="bnk-hb"><button type="button" class="bnk-b gd" data-bt="new">${I_SEND}<span>أمر تحويل جديد</span></button><button type="button" class="bnk-b gl" data-bt="newp">${I_PAY}<span>سداد جديد</span></button></div></section>
 <div class="bnk-cds${hasC()?" vz4":""}">${card("t",I_BANK,"التحويلات البنكية","أوامر التحويل للموردين والمستفيدين محلياً ودولياً")}${card("p",I_PAY,"المدفوعات","الفواتير والمدفوعات الحكومية والضرائب والتأمينات")}${hasC()?VU.home():""}<button type="button" class="bnk-cd" data-bt="rec"><span class="bnk-cdh"><i>${I_REP}</i><span><b>الدفعات المتكررة</b><small>الإيجار والاشتراكات والفواتير الشهرية</small></span><em aria-hidden="true">‹</em></span><span class="bnk-cdn"><span class="bnk-paid"><small>تعمل</small><b data-notr>${TRDY?ON.length:"…"}</b></span><span class="bnk-x"><small>موقوفة أو منتهية</small><b data-notr>${TRDY?TA.length-ON.length:"…"}</b></span></span><span class="bnk-cdf"><span>الالتزامات الشهرية التقريبية</span> <b>${pmo.map(s=>LT(money(s[1])+" "+s[0])).join(" · ")||"—"}</b></span></button><button type="button" class="bnk-cd bnk-cdw" data-bt="sec" data-v="s"><span class="bnk-cdh"><i>${I_STM}</i><span><b>كشف حساب مستفيد</b><small>كل ما نُفِّذ لمستفيد أو جهة سداد في فترة تحددها، برصيد تراكمي وطباعة وPDF وإكسل</small></span><em aria-hidden="true">‹</em></span></button></div>
 ${co()?`<div class="bnk-f"><button type="button" class="bnk-b sm" data-bt="acc">🔑 من يرى المديول</button></div>`:""}</div>`}
export function btView(){
 if(!btOn())return "";
 if(UI.acc&&co())return accView();
 if(!tr()||UI.sec==="v"&&hasC())return VU.view();
 if(UI.rec)return recView();
 if(!UI.sec||UI.sec==="v")return homeView();
 if(UI.sec==="s")return stmView();
 const pS=UI.sec==="p",W=inTab("wait"),S=sums(W),m0=today().slice(0,7),TB=[["wait","بانتظار التعميد"],["ok","بانتظار المعالجة"],["pr","قيد المعالجة"],["paid",pS?"تم السداد":"تم التحويل"],["no","مرفوض ومسحوب"],["all","كل الحالات"]],fOn=fltOn(F);
 const main=S[0]||["SAR",0],L=order(inTab(UI.tab).filter(hit),UI.tab),pm=inTab("paid").filter(d=>d.pd&&String(d.pd.dt).slice(0,7)===m0);
 const bys=new Map();L$().forEach(d=>{if(d.by&&!isC(d))bys.set(d.by.e,d.by.n)});
 const et=fOn?["لا نتائج في هذه القائمة","غيّر البحث أو الفترة، أو انظر الأعداد على الحالات فوق، أو اختر «كل الحالات»."]:UI.tab==="wait"?["لا طلبات بانتظار التعميد",co()?"أي طلب جديد يظهر هنا ويصلك به إشعار.":"ارفع أمر تحويل أو طلب سداد، ويصل لمالك النظام فوراً."]:UI.tab==="ok"?["لا طلبات بانتظار المعالجة","الطلب المعمّد يبقى هنا حتى تبدأ معالجته في البنك."]:UI.tab==="pr"?["لا طلبات قيد المعالجة",pS?"الطلب يبقى هنا من بدء معالجته في البنك حتى يُسجَّل سداده.":"الطلب يبقى هنا من بدء معالجته في البنك حتى يُسجَّل تحويله."]:UI.tab==="paid"?["لا شيء مسجّل بعد","كل تحويل أو سداد منفّذ يظهر هنا بتاريخه وإيصاله."]:["لا طلبات مرفوضة","المرفوض والمسحوب يبقيان هنا بسببهما."];
 return `<div class="bnk"><div class="bnk-sh"><button type="button" class="bnk-b sm bnk-back" data-bt="home">رجوع إلى الأقسام</button><h2><i>${pS?I_PAY:I_BANK}</i><span>${pS?"المدفوعات":"التحويلات البنكية"}</span></h2></div><section class="bnk-hero">${GUIL}<div><small>${co()?"بانتظار تعميدك":all()?"بانتظار التعميد":"طلباتك بانتظار التعميد"}</small><div class="bnk-bal"><span data-notr>${money(main[1])}</span><i data-notr>${main[0]}</i></div>${S.length>1?`<p>${S.slice(1).map(s=>`<b>${LT(money(s[1])+" "+s[0])}</b>`).join(" · ")}</p>`:""}<p><span>عدد الطلبات</span> <b data-notr>${W.length}</b>${pm.length?` · <span>نُفِّذ هذا الشهر</span> <b>${sumTxt(pm)}</b>`:""}</p></div><div class="bnk-hb">${pS?`<button type="button" class="bnk-b gd" data-bt="newp">${I_PAY}<span>سداد جديد</span></button>`:`<button type="button" class="bnk-b gd" data-bt="new">${I_SEND}<span>أمر تحويل جديد</span></button>`}</div></section>
 <div class="bnk-seg" role="tablist">${TB.map(t=>{const A=fOn?inTab(t[0]).filter(hit):inTab(t[0]);return `<button type="button" role="tab" aria-selected="${UI.tab===t[0]}" class="bnk-${t[0]}${UI.tab===t[0]?" on":""}" data-bt="tab" data-v="${t[0]}"><small>${t[1]}</small><b data-notr>${A.length}</b><em>${t[0]==="no"?"":sumTxt(A)||"—"}</em></button>`}).join("")}</div>
 ${fltBar("bt",F,{ph:pS?"ابحث برقم الطلب أو الجهة أو رقم الفاتورة أو المرجع أو المبلغ":"ابحث برقم الطلب أو المستفيد أو الآيبان أو المرجع أو المبلغ",d:F.o._dk==="pd"?(pS?"تاريخ السداد":"تاريخ التحويل"):"تاريخ الطلب",sel:[{k:"_dk",l:"حسب تاريخ الطلب",v:[["ts","حسب تاريخ الطلب",1],["pd",pS?"حسب تاريخ السداد":"حسب تاريخ التحويل",1]]},all()?{k:"by",l:"كل مقدّمي الطلبات",v:[...bys].map(b=>[b[0],b[1]])}:null,pS?{k:"bk",l:"كل أنواع السداد",v:Object.keys(PC).filter(k=>inTab("all").some(d=>d.pc===k)).map(k=>[k,PC[k],1])}:{k:"bk",l:"كل البنوك",v:[...new Set(inTab("all").map(d=>d.bk).filter(Boolean))].sort().map(b=>[b,b])},{k:"cur",l:"كل العملات",v:[...new Set(inTab("all").map(d=>d.cur).filter(Boolean))].map(c=>[c,c])},{k:"cc",l:"كل مراكز التكلفة",v:[...new Set(inTab("all").map(d=>d.cc||"-"))].sort().map(c=>c==="-"?["-","غير محدد",1]:[c,ccP({cc:c}),CCX[c]?1:0])}],n:L.length,tot:inTab(UI.tab).length,sumH:L.length?sumTxt(L):""},paint)}<div class="bnk-f"><button type="button" class="bnk-b sm" data-bt="csv">⬇️ إكسل</button><button type="button" class="bnk-b sm" data-bt="plist">🖨 طباعة الكشف</button></div>
 <div class="bnk-ls">${!RDY?`<div class="bnk-e">جارٍ التحميل…</div>`:L.length?L.slice(0,UI.n).map(rowH).join(""):`<div class="bnk-e"><i>${I_BANK}</i><b>${et[0]}</b>${et[1]}</div>`}</div>${L.length>UI.n?`<p style="text-align:center"><button type="button" class="bnk-b sm" data-bt="more">عرض المزيد</button></p>`:""}</div>`;
}
// ---------- من يرى المديول (مالك النظام فقط) ----------
async function loadAcc(){
 try{const [a,p]=await Promise.all([getDocs(collection(X.db,"btacc")),getDocs(collection(X.db,"staff"))]);ACC=new Map();a.docs.forEach(d=>ACC.set(d.id,d.data()));
  PPL=p.docs.map(d=>Object.assign({e:d.id},d.data())).filter(s=>s.enabled===true&&s.co!==true&&!/@tasooma\.app$/.test(s.e)).map(s=>({e:s.e,n:s.name||s.e,t:s.admin===true?"مدير":s.v===true?"متابع":"موظف"}));
  PPL.sort((x,y)=>String(x.n).localeCompare(String(y.n),"ar"));if(X.rootEmail&&X.rootEmail!==X.me.e)PPL.unshift({e:X.rootEmail,n:X.rootName||"الأدمن",t:"الأدمن"})}
 catch(e){ACC=new Map();PPL=[];fail(e)}
 paint()}
function accView(){
 const lv=e=>{const a=ACC&&ACC.get(e);return a?a.lv:""},on=(PPL||[]).filter(p=>lv(p.e)).length,L=(PPL||[]).filter(p=>!AQ||nrm(p.n+" "+p.e).indexOf(nrm(AQ))>=0).sort((a,b)=>(lv(b.e)?1:0)-(lv(a.e)?1:0));
 const B=(p,v,t)=>`<button type="button" class="${lv(p.e)===v?"on":""}${v?"":" z"}" data-bt="lv" data-e="${E(p.e)}" data-v="${v}" aria-pressed="${lv(p.e)===v}">${t}</button>`;
 const cardB=p=>{const a=ACC&&ACC.get(p.e),k=a&&a.l4;return `<button type="button" class="vz-cb${k?" on":""}" data-bt="card" data-e="${E(p.e)}" aria-pressed="${!!k}">${I_CARD}<span>${k?"رقم البطاقة":"بطاقة الشركة"}</span>${k?" "+LT("•••• "+k):""}</button>`};
 return `<div class="bnk"><button type="button" class="bnk-b sm bnk-back" data-bt="accx">رجوع إلى التحويلات</button><section class="bnk-hero">${GUIL}<div><small>عدد من فُتح لهم المديول</small><div class="bnk-bal"><span data-notr>${ACC?on:"…"}</span></div><p>المديول مخفي عن كل من أمامه «لا يظهر»، حتى الأدمن. افتحه أو أغلقه لأي شخص متى شئت. التعميد والرفض والتحويل لك وحدك دائماً.</p></div></section>
 <div class="bnk-note"><b>يرفع طلباته</b>: يرفع أمر تحويل ويتابع طلباته هو فقط. <b>يرى الكل</b>: يرفع ويرى كل الطلبات والآيبانات بلا تعميد.${CD?` <b>بطاقة الشركة</b>: يسجّل ما يدفعه بفيزا الشركة ويرسله لك في كشف، ويمكن فتحها وحدها.`:""}</div>
 <div class="bnk-f"><input id="bnk-aq" type="search" value="${E(AQ)}" placeholder="ابحث بالاسم" aria-label="بحث" autocomplete="off"></div>
 <div class="bnk-ls">${!PPL?`<div class="bnk-e">جارٍ التحميل…</div>`:L.length?L.map(p=>`<div class="bnk-ac"><div><b data-notr>${E(p.n)}</b><small><span>${p.t}</span> · <span data-notr>${E(p.e)}</span>${lv(p.e)&&ACC.get(p.e).by?` · <span>فتحه</span> <bdi data-notr>${E(ACC.get(p.e).by.n||"")}</bdi>`:""}</small></div><div class="bnk-a3" role="group" aria-label="${E(p.n)}">${B(p,"","لا يظهر")}${B(p,"me","يرفع طلباته")}${B(p,"all","يرى الكل")}</div>${CD?cardB(p):""}</div>`).join(""):`<div class="bnk-e"><b>لا نتائج</b></div>`}</div></div>`}
// ---------- 🔁 (v369) الدفعات المتكررة ----------
const LDT={0:"في يوم الموعد نفسه",1:"يوم واحد",3:"3 أيام",5:"5 أيام",7:"7 أيام",10:"10 أيام",15:"15 يوماً"};
const ldTxt=v=>+v?`<span>يُرفع الطلب قبل الموعد بـ</span> <span>${LDT[+v]||""}</span>`:`<span>يُرفع الطلب في يوم الموعد نفسه</span>`;
const accTxt=d=>isP(d)?snN(d.sn):accOf(d);
// تقريب الالتزام الشهري: المبلغ ÷ عدد أشهر الدورة (للدفعات العاملة ذات المبلغ الثابت)
const perMonth=L=>{const m={};L.filter(p=>p.on&&N(p.amt)>0).forEach(p=>{m[p.cur]=Math.round(((m[p.cur]||0)+N(p.amt)/(N(p.fq)||1))*100)/100});return Object.keys(m).sort((a,b)=>CURS.indexOf(a)-CURS.indexOf(b)).map(c=>[c,m[c]])};
const ended=p=>!!p.end&&p.nx>p.end;
function recView(){
 const t=today(),L=[...TP.values()].filter(tyOk).sort((a,b)=>((b.on&&!ended(b))?1:0)-((a.on&&!ended(a))?1:0)||String(a.nx).localeCompare(String(b.nx))),A=L.filter(p=>p.on&&!ended(p)),pm=perMonth(A),m0=pm[0]||["SAR",0];
 const card=p=>{const ed=co()||(p.by&&p.by.e===X.me.e),ro=raiseOn(p),on=p.on&&!ended(p);
  return `<div class="bnk-rc${on?"":" off"}"><i>${icOf(p)}</i><div class="m"><div class="h"><b data-notr>${E(p.nm)}</b><span class="bnk-p ${on?"bnk-paid":"bnk-x"}">${on?"تعمل":ended(p)?"انتهت":"موقوفة"}</span></div>
  <p><bdi data-notr>${E(toOf(p))}</bdi> · ${isP(p)?`<span>${PC[p.pc]||""}</span>`:`<bdi data-notr>${E(p.bk)}</bdi>`} · ${LT("•••• "+accTxt(p).slice(-4))}</p>
  <p><span>${FQ[p.fq]||""}</span> · <span>الموعد القادم</span> ${LT(dmy(p.nx))}${on?` · ${ro<=t?`<span>يُرفع طلبه اليوم</span>`:`<span>يُرفع طلبه يوم</span> ${LT(dmy(ro))}`}`:""}${p.end?` · <span>تنتهي</span> ${LT(dmy(p.end))}`:""}${all()?` · <bdi data-notr>${E(p.by&&p.by.n||"")}</bdi>`:""}${N(p.cnt)?` · <span>رُفع منها</span> <b data-notr>${N(p.cnt)}</b>`:""}</p></div>
  <div class="bnk-am"><b>${N(p.amt)>0?`${LT(money(p.amt))} <small data-notr>${E(p.cur)}</small>`:`<small>مبلغ متغيّر: تذكير فقط</small>`}</b></div>
  <div class="bnk-rb">${tr()?`<button type="button" class="bnk-b sm" data-bt="tn" data-i="${E(p.id)}">${I_SEND}<span>ارفع طلباً الآن</span></button>`:""}${ed?`<button type="button" class="bnk-b sm" data-bt="tg" data-i="${E(p.id)}">${p.on?"⏸ إيقاف":"▶ تشغيل"}</button><button type="button" class="bnk-b sm" data-bt="te" data-i="${E(p.id)}">✏️ تعديل</button><button type="button" class="bnk-b sm no" data-bt="td" data-i="${E(p.id)}">حذف</button>`:""}</div></div>`};
 return `<div class="bnk"><button type="button" class="bnk-b sm bnk-back" data-bt="recx">رجوع إلى الأقسام</button><section class="bnk-hero">${GUIL}<div><small>الالتزامات الشهرية التقريبية</small><div class="bnk-bal"><span data-notr>${money(m0[1])}</span><i data-notr>${E(m0[0])}</i></div>${pm.length>1?`<p>${pm.slice(1).map(s=>`<b>${LT(money(s[1])+" "+s[0])}</b>`).join(" · ")}</p>`:""}<p><span>الدفعات العاملة</span> <b data-notr>${A.length}</b></p></div><div class="bnk-hb"><button type="button" class="bnk-b gd" data-bt="newr" data-v="t">${I_REP}<span>تحويل متكرر</span></button><button type="button" class="bnk-b gl" data-bt="newr" data-v="p">${I_REP}<span>سداد متكرر</span></button></div></section>
 <div class="bnk-note">يرفع النظام طلب الدفعة تلقائياً في موعدها باسم من أنشأها، ويصل لمالك النظام للتعميد كأي طلب. الدفعة بلا مبلغ ثابت (مثل فاتورة الكهرباء) يصل صاحبَها تذكيرٌ ليكتب مبلغ هذه المرة.</div>
 <div class="bnk-f"><select id="bnk-ty" aria-label="النوع"><option value="">التحويلات والمدفوعات</option><option value="t"${UI.ty==="t"?" selected":""}>التحويلات فقط</option><option value="p"${UI.ty==="p"?" selected":""}>المدفوعات فقط</option></select></div>
 <div class="bnk-ls">${!TRDY?`<div class="bnk-e">جارٍ التحميل…</div>`:L.length?L.map(card).join(""):`<div class="bnk-e"><i>${I_REP}</i><b>لا دفعات متكررة بعد</b>أضف الإيجار أو الاشتراكات أو الفواتير الشهرية مرة واحدة، ويرفعها النظام في موعدها.</div>`}</div></div>`}
// حقول التكرار (في النموذج الجديد وفي التعديل)
const recFields=(p,first)=>`<div class="bnk-g2"><div><label class="hl" for="bnk-fq">التكرار</label><select id="bnk-fq">${Object.keys(FQ).map(k=>`<option value="${k}"${+k===(+p.fq||1)?" selected":""}>${FQ[k]}</option>`).join("")}</select></div><div><label class="hl" for="bnk-n1">${first?"موعد أول دفعة":"الموعد القادم"}</label><input id="bnk-n1" type="date" min="${today()}" value="${E(p.nx&&p.nx>=today()?p.nx:today())}"></div></div>
<div class="bnk-g2"><div><label class="hl" for="bnk-ld">متى يُرفع الطلب؟</label><select id="bnk-ld">${LD.map(v=>`<option value="${v}"${v===(p.ld==null?3:+p.ld)?" selected":""}>${v?"قبل الموعد بـ ":""}${LDT[v]}</option>`).join("")}</select></div><div><label class="hl" for="bnk-en">تنتهي في (اختياري)</label><input id="bnk-en" type="date" min="${today()}" value="${E(p.end||"")}"></div></div>
<label class="bnk-ur"><input id="bnk-va" type="checkbox"${p.va?" checked":""}><span>المبلغ يتغيّر كل مرة: ذكّرني فقط لأكتب المبلغ</span></label><div class="bnk-hint" id="bnk-rph" aria-live="polite"></div>`;
const recBlock=(s,o)=>`<div class="bnk-rpb"><label class="bnk-ur"><input id="bnk-rp" type="checkbox"${o&&o.rec?" checked":""}><span class="bnk-rcn">${I_REP}<span>كرّرها تلقائياً</span> <small>(إيجار، اشتراك، فاتورة شهرية)</small></span></label>
<div id="bnk-rpw"${o&&o.rec?"":" hidden"}><label class="hl" for="bnk-nm">اسم الدفعة</label><input id="bnk-nm" maxlength="60" placeholder="مثال: إيجار المستودع" value="${E(s.nm||"")}">${recFields({fq:1,ld:3},1)}</div></div>`;
const recOn=()=>{const c=g("bnk-rp");return !!(c&&c.checked)||!!(FD&&FD.te)};
// الطلب يُرسَل الآن؟ (موعد أول دفعة ناقص أيام الرفع ≤ اليوم)
const recNow=()=>{const n1=V$("bnk-n1");return !isDate(n1)||addD(n1,-(+V$("bnk-ld")||0))<=today()};
function recSync(){const on=recOn(),w=g("bnk-rpw"),du=g("bnk-duw");if(w&&!(FD&&FD.te))w.hidden=!on;if(du)du.style.display=on?"none":"";recHint()}
function recHint(){const h=g("bnk-rph");if(!h)return;const n1=V$("bnk-n1"),ld=+V$("bnk-ld")||0,fq=+V$("bnk-fq")||1,en=V$("bnk-en"),va=!!(g("bnk-va")&&g("bnk-va").checked);if(!isDate(n1)){h.textContent="";return}
 const ro=addD(n1,-ld),nx=addM(n1,fq,+n1.slice(8,10)),lt=x=>LT(dmy(x<today()?today():x));
 h.innerHTML=FD&&FD.te?(va?`<span>يصلك تذكير يوم</span> ${lt(ro)} <span>لتكتب المبلغ</span>`:`<span>يُرفع طلب الموعد القادم يوم</span> ${lt(ro)}`)
  :ro<=today()?`<span>يُرسَل طلب هذه المرة الآن، ثم</span> ${en&&nx>en?`<span>لا تكرار بعده لأنه ينتهي قبل الموعد التالي</span>`:`<span>${va?"يصلك تذكير للموعد التالي":"يُرفع التالي تلقائياً لموعد"}</span> ${LT(dmy(nx))}`}`
  :va?`<span>لن يُرسَل شيء الآن. يصلك تذكير يوم</span> ${LT(dmy(ro))} <span>لتكتب المبلغ</span>`:`<span>لن يُرسَل شيء الآن. يُرفع أول طلب تلقائياً يوم</span> ${LT(dmy(ro))}`}
// يقرأ التكرار؛ يرجّع {d الطلب أو null، tp القالب أو null} أو null عند خطأ
function readRec(d){
 if(!recOn())return {d,tp:null};
 const bad=(m,id)=>{X.toast(m,"er");const f=g(id);if(f)f.focus();return null};
 const n1=V$("bnk-n1"),fq=+V$("bnk-fq")||1,ld=+V$("bnk-ld")||0,en=V$("bnk-en"),va=g("bnk-va").checked,nm=clean(V$("bnk-nm"),60)||clean(toOf(d)+(d.sv?" · "+d.sv:""),60);
 if(!isDate(n1)||n1<today())return bad("اختر موعد أول دفعة (اليوم أو بعده)","bnk-n1");
 if(en&&(!isDate(en)||en<n1))return bad("تاريخ الانتهاء يكون بعد موعد أول دفعة","bnk-en");
 if(nm.length<2)return bad("اكتب اسم الدفعة","bnk-nm");
 const now=addD(n1,-ld)<=today(),nx=now?addM(n1,fq,+n1.slice(8,10)):n1,tp=Object.assign({nm},bodyOf(d),{fq,dy:+n1.slice(8,10),nx,ld,on:true},en?{end:en}:{});
 if(va||!(N(d.amt)>0))delete tp.amt;
 const r=now?Object.assign({},d,{due:n1}):null;if(r&&r.pri!==1)delete r.pri;
 return {d:r,tp:en&&nx>en?null:tp}}
const recSum=tp=>`<div class="bnk-note bnk-rsm">${I_REP} <b data-notr>${E(tp.nm)}</b> · <span>${FQ[tp.fq]}</span> · <span>الموعد القادم</span> ${LT(dmy(tp.nx))} · ${ldTxt(tp.ld)}${tp.end?` · <span>تنتهي</span> ${LT(dmy(tp.end))}`:""}${N(tp.amt)>0?"":` · <span>مبلغ متغيّر: تذكير فقط</span>`}</div>`;
// تعديل الدفعة المتكررة: الاسم والمبلغ والمواعيد فقط (المستفيد والحساب ثابتان)
function tplEdit(id){const p=TP.get(id);if(!p)return;DET="";DIRTY=false;ACT="";FD={te:id};
 modal(`${head("تعديل الدفعة المتكررة",`<span data-notr>${E(p.nm)}</span>`)}<div class="bnk-mb bnk-fm">
 <div class="bnk-note"><b data-notr>${E(toOf(p))}</b> · ${LT(isP(p)?snN(p.sn):p.iban?ibanF(p.iban):p.acc)}<br><span>لتغيير المستفيد أو الحساب احذف هذه الدفعة وأنشئ غيرها.</span></div>
 <label class="hl" for="bnk-nm">اسم الدفعة</label><input id="bnk-nm" maxlength="60" value="${E(p.nm)}">
 <label class="hl" for="bnk-am"><span>المبلغ</span> <span data-notr>(${E(p.cur)})</span></label><input id="bnk-am" class="am" inputmode="decimal" autocomplete="off" value="${N(p.amt)>0?E(money(p.amt)):""}">
 <label class="hl" for="bnk-cc">مركز التكلفة</label>${ccSel(p.cc||"")}
 ${recFields(Object.assign({},p,{va:!(N(p.amt)>0)}),0)}
 <div class="bnk-bar hrs-btns"><button type="button" class="bnk-b ok gw" data-bt="tsv">حفظ</button><button type="button" class="bnk-b" data-bt="mx">إلغاء</button></div></div>`);
 recHint()}
async function saveTpl(t){
 const p=TP.get(FD&&FD.te);if(!p)return;const bad=(m,id)=>{X.toast(m,"er");const f=g(id);if(f)f.focus()};
 const nm=clean(V$("bnk-nm"),60),va=g("bnk-va").checked,amt=num(V$("bnk-am")),n1=V$("bnk-n1"),fq=+V$("bnk-fq")||1,ld=+V$("bnk-ld")||0,en=V$("bnk-en");
 if(nm.length<2)return bad("اكتب اسم الدفعة","bnk-nm");
 if(!va&&!(amt>0&&amt<=1e8))return bad("اكتب المبلغ، أو اختر «المبلغ يتغيّر كل مرة»","bnk-am");
 if(!isDate(n1)||n1<today()&&n1!==p.nx)return bad("اختر الموعد القادم (اليوم أو بعده)","bnk-n1");
 if(en&&(!isDate(en)||en<n1))return bad("تاريخ الانتهاء يكون بعد الموعد القادم","bnk-en");
 const cc=V$("bnk-cc");if(!ccOk(cc))return bad("اختر مركز التكلفة","bnk-cc");
 const pt={nm,fq,dy:n1===p.nx?p.dy:+n1.slice(8,10),nx:n1,ld,upd:Date.now(),amt:va?deleteField():amt,end:en?en:deleteField(),cc};
 if(await run(t,()=>withTimeout(updateDoc(doc(X.db,"btp",p.id),pt),15000),"✅ حُفظت الدفعة المتكررة")){closeM();paint()}}
// طلب الآن من دفعة متكررة (زرار «ارفع طلباً الآن» أو تذكير السيرفر للمبلغ المتغيّر)
function fromTpl(id){const p=TP.get(id);if(!p||!tr())return;const s=Object.assign({},p);delete s.nm;(isP(p)?formP:form)(s)}
// ---------- النافذة ----------
function modal(h){let m=g("btm");if(!m){m=document.createElement("div");m.id="btm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m)}m.className="hrs bnk hrs-mo on";m.innerHTML=`<div>${h}</div>`;m.scrollTop=0}
function closeM(){const m=g("btm");if(m){m.className="hrs bnk hrs-mo";m.innerHTML=""}DET="";FD=null;MP=null;BUSY=false;DIRTY=false;ACT=""}
const head=(t,s)=>`<div class="bnk-mh">${GUIL}<div><h3>${t}</h3><small>${s}</small></div><button type="button" class="bnk-cl" data-bt="mx" data-close aria-label="إغلاق">✕</button></div>`;
function onKey(e){if(e.key!=="Escape"||!X)return;const m=g("btm"),z=g("zbx");if(z&&z.classList.contains("on"))return;if(m&&m.classList.contains("on")&&!DIRTY&&!FD)closeM()}
async function fail(e){const w=await failReason(e);if(X)X.toast(w==="denied"?"غير مسموح. ربما تغيّرت حالة الطلب أو سُحب الإذن، أو لم تُحدَّث القواعد":FAIL_MSG[w]||"تعذّر الحفظ","er")}
async function run(t,fn,msg,em){if(BUSY)return false;BUSY=true;if(t)t.disabled=true;try{await fn();BUSY=false;if(msg)X.toast(msg);return true}catch(x){const m=em&&em(x);if(m)X.toast(m,"er");else fail(x)}BUSY=false;if(t)t.disabled=false;return false}
// ---------- تفاصيل الأمر ----------
export function btOpen(id){
 // 🔁 (v369) تذكير دفعة متكررة بمبلغ متغيّر: يفتح طلباً جديداً من القالب
 if(/^tpl_/.test(id)){WT=id.slice(4);if(X&&TP.has(WT)){const k=WT;WT="";fromTpl(k)}return}
 WANT=id;if(X&&DM.has(id)){WANT="";openDet(id)}}
function openDet(id){if(DIRTY&&FD&&!confirm("إغلاق؟ لن يُحفظ ما كتبته."))return;DET=id;DIRTY=false;FD=null;MP=null;ACT="";modal(`<div id="btm-t"></div>`);paintDet();
 const ld=(c,k)=>{if(!ATT.has(k))loadAtts(X.db,c,id,"x").catch(()=>[]).then(L=>{ATT.set(k,L);if(DET===id&&!DIRTY)paintDet()})};ld("btr","a"+id);ld("btx","r"+id)}
const attH=(k,t)=>{const L=ATT.get(k);return L&&L.length?`<div class="bnk-h">${t}</div><div class="hrs-at">${L.map((x,i)=>`<span><button type="button" class="v${x.file||x.pdf?" pf":""}" data-bt="att" data-k="${E(k)}" data-n="${i}">${x.file||x.pdf?`📄 <span data-notr>${E(x.nm||"ملف")}</span>`:`<img src="${E(x.src)}" alt="مرفق ${i+1}">`}</button></span>`).join("")}</div>`:""};
const FLT={dup:x=>`<span>طلب مشابه لنفس الحساب وبنفس المبلغ خلال 30 يوماً:</span> <button type="button" data-bt="open" data-i="${E(x.x.id)}" data-notr>${E(x.x.no)}</button>`,name:x=>`<span>هذا الحساب مسجّل من قبل باسم آخر:</span> <b data-notr>${E(x.x.bn)}</b>`,acc:x=>`<span>هذا المستفيد كان له حساب مختلف:</span> ${LT("•••• "+accOf(x.x).slice(-4))} <button type="button" data-bt="open" data-i="${E(x.x.id)}" data-notr>${E(x.x.no)}</button>`,new:()=>`<span>أول تحويل لهذا الحساب. تأكد من الآيبان مع المستفيد.</span>`,known:x=>`<span>حساب معروف. عدد التحويلات السابقة إليه:</span> <b data-notr>${x.n}</b>`,
 per:x=>`<span>يوجد طلب سداد آخر لنفس الرقم عن نفس الفترة:</span> <button type="button" data-bt="open" data-i="${E(x.x.id)}" data-notr>${E(x.x.no)}</button>`,pnew:()=>`<span>أول سداد لهذا الرقم. تأكد منه من الفاتورة.</span>`,pknown:x=>`<span>رقم معروف. عدد مرات السداد السابقة له:</span> <b data-notr>${x.n}</b>`};
const flH=(d,nw)=>`<div class="bnk-fl">${(isP(d)?flagsP:flags)(d,L$()).filter(f=>!nw||f.lv>1).map(f=>`<div class="bnk-${f.lv===2?"no":f.lv===1?"wait":"paid"}">${f.lv?SV('<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.4v.1"/>',18):SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>',18)}<div>${FLT[f.k](f)}</div></div>`).join("")}</div>`;
const cell=(t,v,w)=>v?`<div${w?' class="hw"':""}><small>${t}</small><b>${v}</b></div>`:"";
const copyB=(v,l,nm)=>`<button type="button" class="bnk-cp" data-bt="cp" data-c="${E(v)}"${nm?' data-k="n"':""} aria-label="${l}">${I_COPY}<span>نسخ</span></button>`;
function stamp(d,pop){const s=d.st==="paid"?lastStep(d,"paid"):d.st==="ok"?lastStep(d,"ok"):d.st==="pr"?lastStep(d,"pr"):d.st==="no"?lastStep(d,"no"):d.st==="x"?lastStep(d,"x"):null;
 return `<div class="bnk-st bnk-${E(d.st)}${d.st==="wait"?" wt":""}${pop?" pop":""}">${stT(d)}${s?`<small data-notr>${E(dmy(new Date(N(s.at)).toLocaleDateString("en-CA")))}</small>`:""}</div>`}
const slip=(d,pop,draft)=>`<div class="bnk-slip"><div class="bnk-top"><div><small>المبلغ</small><div class="a">${N(d.amt)>0?`<span data-notr>${money(d.amt)}</span> <i data-notr>${E(d.cur)}</i>`:`<i>مبلغ متغيّر يُكتب كل مرة</i>`}</div></div>${draft?"":stamp(d,pop)}<div class="w" data-notr>${N(d.amt)>0?E(tafqeet(d.amt,d.cur)):""}</div></div>${isC(d)?slipC(d):isP(d)?slipP(d,draft):slipT(d,draft)}</div>`;
const slipC=d=>`${VU.slip(d)}<div class="bnk-dl">${cell("رقم البطاقة",LT("•••• "+d.l4))}${cell("عدد العمليات",`<span data-notr>${(d.L||[]).length}</span>`)}${cell("من تاريخ إلى تاريخ",VU.span(d))}${cell("وقت الإرسال",LT(dtm(d.ts)))}${d.pd?cell("تاريخ السداد",LT(dmy(d.pd.dt)))+cell("مرجع السداد",d.pd.ref?LT(d.pd.ref):""):""}</div>`;
const tpName=d=>d.rp?(TP.get(d.rp)||{}).nm||"":"";
const slipP=(d,draft)=>`<div class="bnk-to"><small>إلى الجهة</small><h4 data-notr>${E(d.bl)}</h4><div class="bnk-ib"><div><small><span>${PC[d.pc]||""}</span>${d.sv?` · <span data-notr>${E(d.sv)}</span>`:""} · <span>${PSN[d.pc]||""}</span></small><div>${LT(snN(d.sn))}</div></div>${draft?"":copyB(snN(d.sn),"نسخ الرقم")}</div></div>
 <div class="bnk-dl">${cell("الغرض أو الملاحظة",NT(d.why),1)}${cell("مركز التكلفة",ccT(d))}${cell("نوع السداد",PC[d.pc]||"")}${cell("الخدمة",d.sv?NT(d.sv):"")}${cell("عن فترة",d.per?LT(d.per.slice(5)+"/"+d.per.slice(0,4)):"")}${cell("رقم الفاتورة أو المرجع",d.ref?NT(d.ref):"")}${cell("مطلوب قبل",d.due?LT(dmy(d.due)):"")}${d.rp?cell("دفعة متكررة",`<span class="bnk-rcn">${I_REP}<bdi data-notr>${E(tpName(d)||"—")}</bdi></span>`):""}${draft?cell("الأولوية",d.pri===1?"عاجل":""):cell("مقدّم الطلب",`${NT(d.by&&d.by.n||"")}`)+cell("وقت الطلب",LT(dtm(d.ts)))}${d.pd?cell("تاريخ السداد",LT(dmy(d.pd.dt)))+cell("مرجع السداد",d.pd.ref?LT(d.pd.ref):""):""}</div>`;
const slipT=(d,draft)=>`
 <div class="bnk-to"><small>إلى المستفيد</small><div class="bnk-bnm"><h4 data-notr>${E(d.bn)}</h4>${draft?"":copyB(d.bn,"نسخ اسم المستفيد",1)}</div><div class="bnk-ib"><div><small><span data-notr>${E(d.bk)}</span>${d.cty?` · <span data-notr>${E(d.cty)}</span>`:""} · <span>${d.iban?"الآيبان":"رقم الحساب"}</span></small><div>${LT(d.iban?ibanF(d.iban):d.acc)}</div></div>${draft?"":copyB(accOf(d),"نسخ رقم الحساب")}</div></div>
 <div class="bnk-dl">${cell("الغرض من التحويل",NT(d.why),1)}${d.mk?cell("المصدر","استوديو التسويق: أُنشئ تلقائياً عند تعميد مدير التسويق، و«تم التحويل» هنا يجعل الاتفاق مسدَّداً هناك",1):""}${cell("مركز التكلفة",ccT(d))}${cell("نوع الجهة",KIND[d.k]||"")}${cell("نوع التحويل",d.z==="i"?"دولي":"محلي")}${cell("سويفت",d.sw?LT(d.sw):"")}${cell("رقم الفاتورة أو المرجع",d.ref?NT(d.ref):"")}${cell("مطلوب قبل",d.due?LT(dmy(d.due)):"")}${d.rp?cell("دفعة متكررة",`<span class="bnk-rcn">${I_REP}<bdi data-notr>${E(tpName(d)||"—")}</bdi></span>`):""}${draft?cell("الأولوية",d.pri===1?"عاجل":""):cell("مقدّم الطلب",`${NT(d.by&&d.by.n||"")}`)+cell("وقت الطلب",LT(dtm(d.ts)))}${d.pd?cell("تاريخ التحويل",LT(dmy(d.pd.dt)))+cell("مرجع البنك",d.pd.ref?LT(d.pd.ref):""):""}</div>`;
const CS={ok:"عمّد الكشف",no:"رفض كشف البطاقة",x:"سحب كشف البطاقة"};
const stepT=(d,h)=>h.s==="new"&&d.rp&&h===d.h[0]?"رُفع تلقائياً من دفعة متكررة":isC(d)&&h.s==="new"?"أرسل الكشف":isC(d)&&CS[h.s]?CS[h.s]:h.s==="paid"&&plc(d)?"سجّل السداد":STEP[h.s]||"";
const TLC={new:"wait",ok:"ok",pr:"pr",paid:"paid",no:"no",x:"x",un:"x",ed:"pr"};
let POP="";
function paintDet(){
 const b=g("btm-t"),d=DM.get(DET);if(!b)return;if(!d){closeM();return}
 const m=g("btm"),sc=m.scrollTop,mine=d.by&&d.by.e===X.me.e,nx=co()?order(inTab("wait").filter(x=>x.id!==d.id),"wait"):[],pop=POP===d.id;POP="";
 const A=[],B=[];
 const PD=plc(d)?"تم السداد":"تم التحويل";
 if(co()&&d.st==="wait")B.push(`<button type="button" class="bnk-b ok gw" data-bt="a" data-v="ok">${I_CK}<span>تعميد</span></button>`,`<button type="button" class="bnk-b no gw" data-bt="a" data-v="no">${I_X}<span>رفض</span></button>`);
 if(co()&&d.st==="ok")B.push(`<button type="button" class="bnk-b ok gw" data-bt="a" data-v="pr">${I_PRC}<span>معالجة</span></button>`);
 if(co()&&d.st==="pr")B.push(`<button type="button" class="bnk-b ok gw" data-bt="a" data-v="paid">${I_SEND}<span>${PD}</span></button>`,`<button type="button" class="bnk-b no gw" data-bt="a" data-v="no">${I_X}<span>رفض</span></button>`);
 if(co()&&(d.st==="wait"||d.st==="ok"))A.push(`<button type="button" class="bnk-b" data-bt="a" data-v="paid">⚡ <span>${plc(d)?"سداد عاجل بلا معالجة":"تحويل عاجل بلا معالجة"}</span></button>`);
 if(co()&&d.st!=="wait"&&nx.length)B.push(`<button type="button" class="bnk-b p gw" data-bt="open" data-i="${E(nx[0].id)}"><span>الطلب التالي</span> <b data-notr>${nx.length}</b></button>`);
 if(mine&&d.st==="wait"&&!d.mk)A.push(`<button type="button" class="bnk-b no" data-bt="a" data-v="x">${isC(d)?"سحب الكشف":"سحب الطلب"}</button>`);/* 🔗 (v443) طلب التسويق يُلغى من اتفاقه هناك */
 if(tr()&&!isC(d)&&!d.mk&&(d.st==="no"||d.st==="x"||d.st==="paid"))A.push(`<button type="button" class="bnk-b" data-bt="again">طلب جديد بنفس البيانات</button>`);
 if(tr()&&!isC(d)&&!d.rp&&!d.mk&&d.st!=="no"&&d.st!=="x")A.push(`<button type="button" class="bnk-b" data-bt="mkrec"><span class="bnk-rcn">${I_REP}<span>اجعلها دفعة متكررة</span></span></button>`);
 if(!isC(d)&&(co()||mine&&d.st==="wait"&&!d.mk&&tr()))A.push(`<button type="button" class="bnk-b" data-bt="a" data-v="ed">✏️ <span>${isP(d)?"تعديل الجهة ومركز التكلفة":"تعديل المستفيد ومركز التكلفة"}</span></button>`);/* ✏️ (v594) */
 if(co()&&d.st==="paid")A.push(`<button type="button" class="bnk-b" data-bt="a" data-v="rc">📎 إضافة إيصال</button>`);
 if(co()&&undoTo(d))A.push(`<button type="button" class="bnk-b" data-bt="a" data-v="un">↩️ التراجع عن آخر خطوة</button>`);
 A.push(`<button type="button" class="bnk-b" data-bt="print">🖨 ${isC(d)?"طباعة كشف البطاقة":"طباعة الأمر"}</button>`);
 if(co()&&(d.st==="no"||d.st==="x"))A.push(`<button type="button" class="bnk-b no" data-bt="del">حذف نهائي</button>`);
 const u=urg(d,today()),rj=d.st==="no"?lastStep(d,"no"):null;
 b.innerHTML=`${head(isC(d)?"كشف بطاقة الشركة":isP(d)?"طلب سداد":"أمر تحويل بنكي",`${LT(d.no)}${u?` · <span>${u}</span>`:""}`)}<div class="bnk-mb">${rj&&rj.nt?`<div class="bnk-fl" style="margin:0 0 14px"><div class="bnk-no"><div><span>سبب الرفض:</span> <b data-notr>${E(rj.nt)}</b></div></div></div>`:""}${slip(d,pop)}${(all()||isC(d))&&(d.st==="wait"||d.st==="ok"||d.st==="pr")?isC(d)?VU.flags(d):flH(d):""}<div id="btm-x"></div>${B.length?`<div class="bnk-bar bnk-pri">${B.join("")}</div>`:""}<div class="bnk-bar" style="margin-top:10px">${A.join("")}</div>${isC(d)?VU.rows(d):""}${attH("r"+d.id,plc(d)?"إيصال السداد":"إيصال التحويل")}${attH("a"+d.id,"مرفقات الطلب")}<div class="bnk-h">${isC(d)?"سجل الكشف":"سجل الطلب"}</div><ul class="bnk-tl">${d.h.slice().reverse().map(h=>`<li class="bnk-${TLC[h.s]||"x"}"><i></i><div><b data-notr>${E(h.n)}</b> <span>${stepT(d,h)}</span><small>${LT(dtm(h.at))}${all()?` · <span data-notr>${E(h.e)}</span>`:""}</small>${h.nt?`<q data-notr>${E(h.nt)}</q>`:""}</div></li>`).join("")}</ul></div>`;
 m.scrollTop=sc;if(ACT)ask(ACT);
}
function ask(v){
 const d=DM.get(DET),w=g("btm-x");if(!d||!w)return;ACT=v;MP=null;
 const ml=isC(d)?`<b>${LT(money(d.amt))} <span data-notr>${E(d.cur)}</span></b> · <span>عدد العمليات</span> <b data-notr>${(d.L||[]).length}</b> · ${NT(toOf(d))}`:`<b>${LT(money(d.amt))} <span data-notr>${E(d.cur)}</span></b> <span>إلى</span> <b data-notr>${E(toOf(d))}</b>`,p=plc(d),cs=isC(d),bt=(t,c)=>`<div class="bnk-bar hrs-btns" style="margin-top:14px"><button type="button" class="bnk-b ${c} gw" data-bt="go" data-v="${v}">${t}</button><button type="button" class="bnk-b" data-bt="ax">إلغاء</button></div>`,nt=(l,id)=>`<label class="hl" for="bnk-nt">${l}</label><textarea id="bnk-nt" maxlength="400"></textarea>`;
 const sk=v==="paid"&&d.st!=="pr";
 w.innerHTML=`<div class="bnk-ask bnk-fm bnk-${v==="ok"?"ok":v==="pr"?"pr":v==="paid"||v==="rc"?"paid":v==="un"?"wait":v==="ed"?"ok":"no"}">${v==="ok"?`<h4>${cs?"تعميد كشف البطاقة":p?"تعميد طلب السداد":"تعميد أمر التحويل"}</h4><p>${ml}</p>${nt("ملاحظة (اختياري)")}${bt("تأكيد التعميد","ok")}`
 :v==="no"?`<h4>${cs?"رفض الكشف":"رفض الطلب"}</h4><p>${ml}</p>${cs?"<p>تعود العمليات لصاحبها، فيصحّحها ويرسلها في كشف جديد.</p>":""}${nt("سبب الرفض (يظهر لمقدّم الطلب)")}${bt("تأكيد الرفض","no")}`
 :v==="paid"?`<h4>${sk?(p?"سداد عاجل بلا معالجة":"تحويل عاجل بلا معالجة"):p?"تسجيل السداد":"تسجيل التحويل"}</h4><p>${ml}</p>${d.st==="wait"?`<p>${p?"لم يُعمَّد بعد: التسجيل الآن يُعدّ تعميداً وسداداً معاً دون خطوة المعالجة.":"لم يُعمَّد بعد: التسجيل الآن يُعدّ تعميداً وتحويلاً معاً دون خطوة المعالجة."}</p>`:d.st==="ok"?`<p>لم يمرّ الطلب بخطوة المعالجة.</p>`:""}${sk?nt("سبب الاستعجال (إجباري، يظهر في السجل)"):""}<div class="bnk-g2"><div><label class="hl" for="bnk-pd">${p?"تاريخ السداد":"تاريخ التحويل"}</label><input id="bnk-pd" type="date" max="${today()}" min="${addD(today(),-90)}" value="${today()}"></div><div><label class="hl" for="bnk-pr">${p?"مرجع السداد (اختياري)":"مرجع البنك (اختياري)"}</label><input id="bnk-pr" maxlength="60" dir="ltr" autocomplete="off"></div></div><label class="hl">${p?"إيصال السداد (اختياري، يراه مقدّم الطلب)":"إيصال التحويل (اختياري، يراه مقدّم الطلب)"}</label><div id="bnk-rc"></div>${bt(p?"تأكيد السداد":"تأكيد التحويل","ok")}`
 :v==="rc"?`<h4>${p?"إضافة إيصال السداد":"إضافة إيصال التحويل"}</h4><div id="bnk-rc"></div>${bt("حفظ الإيصال","ok")}`
 :v==="un"?`<h4>التراجع عن آخر خطوة</h4><p><span>يعود الطلب إلى:</span> <b>${ST[undoTo(d)]||""}</b>${d.st==="paid"?`<br><span>${p?"التراجع يصحّح التسجيل هنا فقط، ولا يلغي سداداً نُفّذ في البنك.":"التراجع يصحّح التسجيل هنا فقط، ولا يوقف تحويلاً نُفّذ في البنك."}</span>`:""}</p>${nt("سبب التراجع (يظهر في السجل)")}${bt("تأكيد التراجع","no")}`
 :v==="ed"?`<h4>${p?"تعديل اسم الجهة ومركز التكلفة":"تعديل اسم المستفيد ومركز التكلفة"}</h4>${d.st==="paid"||d.st==="pr"?`<p>التعديل يصحّح البيانات هنا فقط، ولا يغيّر ما نُفِّذ في البنك.</p>`:""}<label class="hl" for="bnk-enm">${p?"اسم الجهة":"اسم المستفيد كما في البنك"}</label><input id="bnk-enm" maxlength="${p?60:80}" autocomplete="off" value="${E(p?d.bl:d.bn)}"><label class="hl" for="bnk-ecc">مركز التكلفة</label>${ccSel(d.cc||"","bnk-ecc")}${nt("سبب التعديل (اختياري)")}<p class="bnk-hint">يُحفظ القديم والجديد في سجل الطلب باسمك ووقت التعديل. رقم الحساب والمبلغ لا يتغيّران.</p>${bt("حفظ التعديل","ok")}`
 :`<h4>${cs?"سحب الكشف":"سحب الطلب"}</h4><p>${cs?"تعود عملياته إليك، فتعدّلها وترسلها من جديد.":"يختفي من قائمة التعميد ويبقى في السجل."}</p>${bt("تأكيد السحب","no")}`}</div>`;
 const pb=document.querySelector("#btm .bnk-pri");if(pb)pb.style.display="none";
 if(g("bnk-rc"))MP=multiPick(g("bnk-rc"),{max:4,toast:X.toast,w:1600,cap:330000});
 try{w.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(e){}
}
async function act(v,t){
 const d=DM.get(DET);if(!d)return;const id=d.id,nt=clean(V$("bnk-nt"),400);
 if(v==="ed"){saveEd(d,t,nt);return}
 if((v==="no"||v==="un")&&nt.length<2){X.toast("اكتب السبب","er");const f=g("bnk-nt");if(f)f.focus();return}
 if(v==="paid"&&d.st!=="pr"&&nt.length<2){X.toast("اكتب سبب الاستعجال","er");const f=g("bnk-nt");if(f)f.focus();return}
 if(MP&&MP.busy()){X.toast("انتظر تجهيز المرفقات","er");return}
 const up=async()=>{if(!MP)return 0;const ex=MP.imgs().concat(MP.files());if(!ex.length)return 0;let st=2;try{(await loadAtts(X.db,"btx",id,"x")).forEach(x=>{if(x.k>=st)st=x.k+1})}catch(e){}const b=await saveExtras(X.db,"btx",id,ex,st);ATT.delete("r"+id);return b};
 const done=(msg,er)=>{ACT="";DIRTY=false;MP=null;POP=id;X.toast(msg,er);if(DET===id){paintDet();const m=g("btm");if(m)m.scrollTop=0;if(!ATT.has("r"+id))loadAtts(X.db,"btx",id,"x").catch(()=>[]).then(L=>{ATT.set("r"+id,L);if(DET===id&&!DIRTY)paintDet()})}};
 if(v==="rc"){if(!MP||!MP.imgs().length&&!MP.files().length){X.toast("اختر ملف الإيصال أولاً","er");return}let bad=0;if(await run(t,async()=>{bad=await up()},""))done(bad?"تعذّر رفع بعض الملفات":"✅ حُفظ الإيصال",bad?"er":"");return}
 const to=v==="un"?undoTo(d):v,pt={st:to,upd:Date.now(),h:d.h.concat([Object.assign({s:v},who(),{at:Date.now()},nt?{nt}:{})])};
 if(v==="paid"){const dt=V$("bnk-pd"),rf=clean(V$("bnk-pr"),60);if(!isDate(dt)||dt>today()){X.toast(plc(d)?"اختر تاريخ السداد (ليس في المستقبل)":"اختر تاريخ التحويل (ليس في المستقبل)","er");return}pt.pd=Object.assign({dt},rf?{ref:rf}:{})}
 if(v==="un"&&d.pd)pt.pd=deleteField();
 let bad=0;
 if(await run(t,async()=>{await withTimeout(updateDoc(doc(X.db,"btr",id),pt),20000);if(v==="paid")bad=await up()},"")){
  const n=Object.assign({},d,pt);if(v==="un")delete n.pd;DM.set(id,n);pg(id);
  try{if(d.mk&&v==="paid"&&window.__tzMkPing)window.__tzMkPing(["d:"+d.mk])}catch(e){}/* 🔗 (v443) «تم السداد» يصل لمن سجّل الاتفاق ومن اعتمده */
  done(bad?(plc(d)?"سُجّل السداد، وتعذّر رفع بعض الإيصال":"سُجّل التحويل، وتعذّر رفع بعض الإيصال"):v==="ok"?"✅ تم التعميد، وأُبلغ مقدّم الطلب":v==="pr"?"⚙️ رُفع الطلب للبنك، وجارٍ المعالجة":v==="no"?"تم الرفض، وأُبلغ مقدّم الطلب":v==="paid"?(plc(d)?"✅ سُجّل السداد، وأُبلغ مقدّم الطلب":"✅ سُجّل التحويل، وأُبلغ مقدّم الطلب"):v==="un"?"↩️ تم التراجع":isC(d)?"سُحب الكشف، وعادت عملياته إليك":"سُحب الطلب",bad?"er":"");if(X.badge)X.badge();paint()}
}
// ✏️ (v594) تعديل اسم المستفيد (أو الجهة) ومركز التكلفة: خطوة ed في السجل فيها القديم والجديد، والحالة كما هي
async function saveEd(d,t,why){
 const p=isP(d),k=p?"bl":"bn",o=String(d[k]||""),nm=clean(V$("bnk-enm"),p?60:80),c0=V$("bnk-ecc"),cc=ccOk(c0)?c0:d.cc||"",pt={},L=[];
 if(nm.length<(p?2:3)){X.toast(p?"اكتب اسم الجهة":"اكتب اسم المستفيد كاملاً","er");const f=g("bnk-enm");if(f)f.focus();return}
 if(nm!==o){pt[k]=nm;L.push((p?"اسم الجهة":"اسم المستفيد")+": «"+o+"» ← «"+nm+"»")}
 if(cc&&cc!==(d.cc||"")){pt.cc=cc;L.push("مركز التكلفة: "+ccP(d)+" ← "+ccP({cc}))}
 if(!L.length){X.toast("لم يتغيّر شيء","er");return}
 const now=Date.now();pt.upd=now;pt.h=d.h.concat([Object.assign({s:"ed"},who(),{at:now,nt:clean(L.join(" · ")+(why?" · السبب: "+why:""),400)})]);
 if(await run(t,()=>withTimeout(updateDoc(doc(X.db,"btr",d.id),pt),20000),"")){DM.set(d.id,Object.assign({},d,pt));ACT="";DIRTY=false;MP=null;X.toast("✅ حُفظ التعديل");if(DET===d.id)paintDet();paint()}}
// ---------- أمر جديد: نموذج ← مراجعة ← إرسال ----------
function form(src,o){
 DET="";DIRTY=false;ACT="";const s=src||{},P=payees(L$().filter(d=>!plc(d))).slice(0,14);FD={z:s.z||"l",bkA:!s.bk};
 const op=(o,v)=>Object.keys(o).map(k=>`<option value="${k}"${v===k?" selected":""}>${o[k]}</option>`).join("");
 modal(`${head("أمر تحويل جديد","يصل لمالك النظام فور الإرسال")}<div class="bnk-mb bnk-fm"><div id="bnk-s1">${P.length?`<label class="hl">مستفيد سابق</label><div class="bnk-pk">${P.map(d=>`<button type="button" data-bt="pick" data-i="${E(d.id)}"><b data-notr>${E(d.bn)}</b><small><span data-notr>${E(d.bk)}</span> ${LT("•••• "+accOf(d).slice(-4))}</small></button>`).join("")}</div>`:""}
 <div class="bnk-sg" role="radiogroup" aria-label="نوع التحويل"><label><input type="radio" name="bnk-z" value="l"${FD.z==="l"?" checked":""}>${I_BANK}<span><b>تحويل محلي</b><small>آيبان سعودي</small></span></label><label><input type="radio" name="bnk-z" value="i"${FD.z==="i"?" checked":""}>${I_GLOBE}<span><b>تحويل دولي</b><small>آيبان أو رقم حساب وسويفت</small></span></label></div>
 <label class="hl" for="bnk-bn">اسم المستفيد كما في البنك</label><input id="bnk-bn" maxlength="80" autocomplete="off" value="${E(s.bn||"")}">
 <label class="hl" for="bnk-ib" id="bnk-ibl"></label><div class="bnk-ii" id="bnk-ibw"><input id="bnk-ib" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="48" value="${E(s.iban?ibanF(s.iban):s.acc||"")}"></div><div class="bnk-hint" id="bnk-ibh" aria-live="polite"></div><div id="bnk-dup" aria-live="polite"></div>
 <div class="bnk-g2"><div><label class="hl" for="bnk-bk">البنك</label><input id="bnk-bk" maxlength="60" list="bnk-bks" autocomplete="off" value="${E(s.bk||"")}"><datalist id="bnk-bks">${BANKS.map(b=>`<option data-notr value="${E(b)}">`).join("")}</datalist></div><div><label class="hl" for="bnk-k">نوع الجهة</label><select id="bnk-k">${op(KIND,s.k||"sup")}</select></div></div>
 <div class="bnk-g2" id="bnk-int"><div><label class="hl" for="bnk-sw">سويفت (SWIFT)</label><input id="bnk-sw" maxlength="11" dir="ltr" autocapitalize="characters" autocomplete="off" value="${E(s.sw||"")}"></div><div><label class="hl" for="bnk-ct">دولة البنك</label><input id="bnk-ct" maxlength="40" autocomplete="off" value="${E(s.cty||"")}"></div></div>
 <label class="hl" for="bnk-cc">مركز التكلفة (الفرع الذي يخصه هذا التحويل)</label>${ccSel(s.cc||"")}
 <div class="bnk-ga"><div><label class="hl" for="bnk-am">المبلغ</label><input id="bnk-am" class="am" inputmode="decimal" autocomplete="off" value="${s.amt?E(money(s.amt)):""}"></div><div><label class="hl" for="bnk-cu">العملة</label><select id="bnk-cu" class="cu">${CURS.map(c=>`<option value="${c}"${(s.cur||"SAR")===c?" selected":""}>${CUR[c][0]}</option>`).join("")}</select></div></div><div class="bnk-hint" id="bnk-wd" data-notr></div>
 <label class="hl" for="bnk-why">الغرض من التحويل</label><textarea id="bnk-why" maxlength="300" placeholder="مثال: الدفعة الثانية من فاتورة رقم 1052">${E(s.why||"")}</textarea>
 <div class="bnk-g2"><div><label class="hl" for="bnk-rf">رقم الفاتورة أو المرجع (اختياري)</label><input id="bnk-rf" maxlength="60" autocomplete="off" value="${E(s.ref||"")}"></div><div id="bnk-duw"><label class="hl" for="bnk-du">مطلوب قبل (اختياري)</label><input id="bnk-du" type="date" min="${today()}"></div></div>
 <label class="bnk-ur" style="margin-top:10px"><input id="bnk-ur" type="checkbox"><span>طلب عاجل</span></label>
 ${recBlock(s,o)}
 <label class="hl">الفاتورة والمستندات (اختياري)</label><div id="bnk-at"></div>
 <div class="bnk-bar hrs-btns"><button type="button" class="bnk-b p gw" data-bt="rev">مراجعة الطلب</button></div></div><div id="bnk-s2" hidden></div></div>`);
 MP=multiPick(g("bnk-at"),{max:8,toast:X.toast,w:1600,cap:330000});zSync();words();recSync();
}
function zSync(){if(!FD)return;const l=FD.z==="l";g("bnk-ibl").textContent=l?"آيبان المستفيد":"الآيبان أو رقم الحساب";g("bnk-ib").placeholder=l?"SA00 0000 0000 0000 0000 0000":"";g("bnk-int").hidden=l;g("bnk-int").style.display=l?"none":"";ibSync()}
function ibSync(fmt){
 const i=g("bnk-ib"),w=g("bnk-ibw"),h=g("bnk-ibh");if(!i||!FD)return;const raw=i.value,l=FD.z==="l",t=ibanN(raw);
 if(fmt&&(l||/^[A-Za-z]{2}\d{2}/.test(t))&&i.selectionStart===raw.length){const f=ibanF(raw);if(f!==raw){i.value=f;try{i.setSelectionRange(f.length,f.length)}catch(e){}}}
 let s=ibanState(raw,l);
 // الدولي: لو ما كُتب لا يشبه الآيبان فهو رقم حساب (الصين وأمريكا بلا آيبان)
 if(!l&&t&&!/^[A-Z]{2}\d{2}[0-9A-Z]{4,}/.test(t))s=t.length>=4?"acc":"part";
 w.className="bnk-ii"+(s==="ok"?" ok":s==="bad"?" bad":"");
 const bk=bankOf(t);h.className="bnk-hint"+(s==="ok"?" ok":s==="bad"?" bad":"");
 h.innerHTML=s==="ok"?`<span>✔ آيبان صحيح</span>${bk?` · <span data-notr>${E(bk)}</span>`:""}`:s==="bad"?(l?(t.length&&"SA".indexOf(t.slice(0,2))!==0?"الآيبان السعودي يبدأ بـ SA":t.length>24?"الآيبان أطول من 24 خانة":t.length===24?"الآيبان غير صحيح، راجع الأرقام":"الآيبان غير صحيح"):"الآيبان غير صحيح، راجع الأرقام"):s==="part"&&l?`<span>الخانات</span> <span data-notr>${t.length} / 24</span>`:s==="acc"?"سيُحفظ كرقم حساب بلا تحقق آلي":"";
 const b=g("bnk-bk");if(b&&FD.bkA&&bk&&l)b.value=bk;
 dupSync(!!fmt);
 return s}
// 🔁 (v594) المستفيد موجود مسبقاً: تنبيه تحت الآيبان من الطلبات التي يراها المستخدم (لا يمنع الإرسال). u = يكتب الآيبان الآن فتظهر الرسالة مرة واحدة
function dupSync(u){const e=g("bnk-dup");if(!e||!FD)return;const raw=V$("bnk-ib"),t=ibanN(raw),t2=digits(raw).toUpperCase().replace(/[^0-9A-Z-]/g,""),nm=V$("bnk-bn");
 let x=dupOf(L$(),t,nm);if((!x||x.how!=="acc")&&t2&&t2!==t){const y=dupOf(L$(),t2,nm);if(y&&y.how==="acc")x=y}
 if(!x){e.innerHTML="";FD.dk="";FD.dn="";return}
 const b=x.b,acc=x.how==="acc",d0=acc?null:L$().filter(d=>benKey(d)===b.k&&d.st!=="no"&&d.st!=="x").sort((p,q)=>N(q.ts)-N(p.ts))[0];FD.dn=b.nm;
 e.innerHTML=`<div class="bnk-dup"><b>${acc?"هذا المستفيد موجود مسبقاً":"يوجد مستفيد مسجّل بالاسم نفسه بحساب آخر"}</b><p><bdi data-notr>${E(b.nm)}</bdi> · <bdi data-notr>${E(b.bk)}</bdi> · ${LT("•••• "+b.acc.slice(-4))}</p><p>${b.n?`<span>تحويلات منفَّذة</span> <b data-notr>${b.n}</b> · <span>آخر تحويل</span> ${LT(dmy(b.last))}`:"<span>له طلب لم يُنفَّذ بعد</span>"}</p>${acc&&x.diff?`<p class="bnk-dupw">الاسم المكتوب يختلف عن الاسم المسجّل لهذا الحساب.</p><div><button type="button" class="bnk-b sm" data-bt="dupn">استخدم الاسم المسجّل</button></div>`:!acc&&d0?`<p class="bnk-dupw">تأكد من الآيبان قبل الإرسال.</p><div><button type="button" class="bnk-b sm" data-bt="pick" data-i="${E(d0.id)}">استخدم بياناته المسجّلة</button></div>`:""}</div>`;
 if(u&&acc&&FD.dk!==b.k)X.toast("هذا المستفيد موجود مسبقاً");FD.dk=acc?b.k:""}
function words(){const e=g("bnk-wd");if(e){const v=num(V$("bnk-am"));e.textContent=v>0?tafqeet(v,V$("bnk-cu")):""}}
// يقرأ النموذج ويتحقق؛ يرجّع الأمر أو null
function readForm(){
 const bad=(m,id)=>{X.toast(m,"er");const f=g(id);if(f)f.focus();return null},l=FD.z==="l",s=ibSync(),t=ibanN(V$("bnk-ib")),bn=clean(V$("bnk-bn"),80),bk=clean(V$("bnk-bk"),60),amt=num(V$("bnk-am")),why=clean(V$("bnk-why"),300),rf=clean(V$("bnk-rf"),60),du=recOn()?"":V$("bnk-du"),sw=ibanN(V$("bnk-sw")),ct=clean(V$("bnk-ct"),40);
 if(bn.length<3)return bad("اكتب اسم المستفيد كاملاً","bnk-bn");
 if(s!=="ok"&&!(s==="acc"&&!l))return bad(!s?(l?"اكتب الآيبان":"اكتب الآيبان أو رقم الحساب"):s==="part"?"الآيبان ناقص":"الآيبان غير صحيح، راجع الأرقام","bnk-ib");
 if(bk.length<2)return bad("اكتب اسم البنك","bnk-bk");
 const acc=s==="acc"?digits(V$("bnk-ib")).toUpperCase().replace(/[^0-9A-Z -]/g,"").trim().slice(0,40):"";if(s==="acc"&&acc.length<4)return bad("رقم الحساب قصير","bnk-ib");
 if(!l){if(!/^[A-Z]{6}[0-9A-Z]{2}([0-9A-Z]{3})?$/.test(sw))return bad("السويفت 8 أو 11 خانة، مثال: BKCHCNBJ","bnk-sw");if(ct.length<2)return bad("اكتب دولة البنك","bnk-ct")}
 const cc=V$("bnk-cc");if(!ccOk(cc))return bad("اختر مركز التكلفة","bnk-cc");
 const na=noAmt();if(!na){if(!(amt>0))return bad("اكتب المبلغ بالأرقام، وبحد أقصى خانتان بعد الفاصلة","bnk-am");if(amt>1e8)return bad("المبلغ أكبر من الحد المسموح","bnk-am")}
 if(why.length<3)return bad("اكتب الغرض من التحويل","bnk-why");
 if(du&&!isDate(du))return bad("اختر تاريخاً صحيحاً","bnk-du");if(MP&&MP.busy())return bad("انتظر تجهيز المرفقات","");
 return Object.assign({k:V$("bnk-k"),z:FD.z,bn},s==="ok"?{iban:t}:{acc},l?{}:{sw,cty:ct},{bk},na?{}:{amt},{cur:V$("bnk-cu"),why},du?{due:du}:{},g("bnk-ur").checked?{pri:1}:{},rf?{ref:rf}:{},{cc})}
// ---------- 💳 (v369) طلب سداد جديد ----------
const noAmt=()=>recOn()&&!recNow()&&!!(g("bnk-va")&&g("bnk-va").checked)&&!V$("bnk-am");
function formP(src,o){
 DET="";DIRTY=false;ACT="";const s=src||{},P=billers(L$()).slice(0,14),pc=PC[s.pc]?s.pc:"bill";FD={p:1,pc};
 modal(`${head("طلب سداد جديد","يصل لمالك النظام فور الإرسال")}<div class="bnk-mb bnk-fm"><div id="bnk-s1">${P.length?`<label class="hl">جهة سابقة</label><div class="bnk-pk">${P.map(d=>`<button type="button" data-bt="pkp" data-i="${E(d.id)}"><b data-notr>${E(d.bl)}</b><small>${d.sv?`<span data-notr>${E(d.sv)}</span> `:""}${LT("•••• "+snN(d.sn).slice(-4))}</small></button>`).join("")}</div>`:""}
 <div class="bnk-sg bnk-sg3" role="radiogroup" aria-label="نوع السداد">${Object.keys(PC).map(k=>`<label><input type="radio" name="bnk-pc" value="${k}"${pc===k?" checked":""}>${k==="gov"?I_GOV:k==="tax"?I_TAX:I_PAY}<span><b>${PC[k]}</b><small>${PCS[k]}</small></span></label>`).join("")}</div>
 <label class="hl" for="bnk-bl">الجهة</label><input id="bnk-bl" maxlength="60" list="bnk-bls" autocomplete="off" value="${E(s.bl||"")}"><datalist id="bnk-bls"></datalist>
 <label class="hl" for="bnk-sv">الخدمة (اختياري)</label><input id="bnk-sv" maxlength="60" list="bnk-svs" autocomplete="off" value="${E(s.sv||"")}"><datalist id="bnk-svs"></datalist>
 <label class="hl" for="bnk-sn" id="bnk-snl"></label><div class="bnk-ii" id="bnk-snw"><input id="bnk-sn" dir="ltr" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="40" value="${E(s.sn||"")}"></div><div class="bnk-hint" id="bnk-snh" aria-live="polite"></div>
 <label class="hl" for="bnk-cc">مركز التكلفة (الفرع الذي يخصه هذا السداد)</label>${ccSel(s.cc||"")}
 <div class="bnk-ga"><div><label class="hl" for="bnk-am">المبلغ</label><input id="bnk-am" class="am" inputmode="decimal" autocomplete="off" value="${s.amt?E(money(s.amt)):""}"></div><div><label class="hl" for="bnk-cu">العملة</label><select id="bnk-cu" class="cu"><option value="SAR">${CUR.SAR[0]}</option></select></div></div><div class="bnk-hint" id="bnk-wd" data-notr></div>
 <div class="bnk-g2"><div><label class="hl" for="bnk-pe">عن فترة (اختياري)</label><input id="bnk-pe" type="month" placeholder="2026-11" autocomplete="off"></div><div><label class="hl" for="bnk-rf">رقم الفاتورة أو المرجع (اختياري)</label><input id="bnk-rf" maxlength="60" autocomplete="off" value="${E(s.ref||"")}"></div></div>
 <label class="hl" for="bnk-why">ملاحظة (اختياري)</label><textarea id="bnk-why" maxlength="300" placeholder="مثال: فاتورة كهرباء المستودع لشهر نوفمبر">${E(s.why||"")}</textarea>
 <div class="bnk-g2"><div id="bnk-duw"><label class="hl" for="bnk-du">مطلوب قبل (اختياري)</label><input id="bnk-du" type="date" min="${today()}"></div><div><label class="bnk-ur" style="margin-top:38px"><input id="bnk-ur" type="checkbox"><span>طلب عاجل</span></label></div></div>
 ${recBlock(s,o)}
 <label class="hl">الفاتورة أو المستند (اختياري)</label><div id="bnk-at"></div>
 <div class="bnk-bar hrs-btns"><button type="button" class="bnk-b p gw" data-bt="rev">مراجعة الطلب</button></div></div><div id="bnk-s2" hidden></div></div>`);
 MP=multiPick(g("bnk-at"),{max:8,toast:X.toast,w:1600,cap:330000});pcSync();words();recSync();
}
const dl=(id,L)=>{const e=g(id);if(e)e.innerHTML=(L||[]).map(b=>`<option data-notr value="${E(b)}">`).join("")};
function pcSync(){if(!FD||!FD.p)return;const l=g("bnk-snl");if(l)l.textContent=PSN[FD.pc];dl("bnk-bls",PBL[FD.pc]);svSync();snSync()}
function svSync(){dl("bnk-svs",PSV[V$("bnk-bl")]||[])}
function snSync(){const i=g("bnk-sn"),h=g("bnk-snh"),w=g("bnk-snw");if(!i||!h)return "";const t=snN(i.value),ok=snOk(i.value),bad=!!t&&!ok&&t.length>=3;
 w.className="bnk-ii"+(ok?" ok":bad?" bad":"");h.className="bnk-hint"+(bad?" bad":"");h.innerHTML=bad?"الرقم أرقام وحروف إنجليزية فقط، من 3 إلى 30 خانة":t&&t!==i.value.trim()?`<span>سيُحفظ هكذا:</span> ${LT(t)}`:"";return ok?"ok":""}
function readFormP(){
 const bad=(m,id)=>{X.toast(m,"er");const f=g(id);if(f)f.focus();return null},bl=clean(V$("bnk-bl"),60),sv=clean(V$("bnk-sv"),60),sn=snN(V$("bnk-sn")),amt=num(V$("bnk-am")),pe=V$("bnk-pe"),rf=clean(V$("bnk-rf"),60),du=recOn()?"":V$("bnk-du");
 if(bl.length<2)return bad("اختر الجهة أو اكتب اسمها","bnk-bl");
 if(!snOk(sn))return bad(!sn?"اكتب "+PSN[FD.pc]:"الرقم أرقام وحروف إنجليزية فقط، من 3 إلى 30 خانة","bnk-sn");
 const cc=V$("bnk-cc");if(!ccOk(cc))return bad("اختر مركز التكلفة","bnk-cc");
 const na=noAmt();if(!na){if(!(amt>0))return bad("اكتب المبلغ بالأرقام، وبحد أقصى خانتان بعد الفاصلة","bnk-am");if(amt>1e8)return bad("المبلغ أكبر من الحد المسموح","bnk-am")}
 if(pe&&!/^20\d{2}-(0[1-9]|1[0-2])$/.test(pe))return bad("اكتب الفترة بالشكل 2026-11","bnk-pe");
 if(du&&!isDate(du))return bad("اختر تاريخاً صحيحاً","bnk-du");if(MP&&MP.busy())return bad("انتظر تجهيز المرفقات","");
 let why=clean(V$("bnk-why"),300);if(why.length<3)why=clean((sv||PC[FD.pc])+" · "+bl,300);
 return Object.assign({t:"p",pc:FD.pc,bl,sn},sv?{sv}:{},na?{}:{amt},{cur:"SAR",why},pe&&!recOn()?{per:pe}:{},rf?{ref:rf}:{},du?{due:du}:{},g("bnk-ur").checked?{pri:1}:{},{cc})}
function review(){
 const d0=FD.p?readFormP():readForm();if(!d0)return;const R=readRec(d0);if(!R)return;FD.d=R.d;FD.tp=R.tp;const n=MP?MP.imgs().length+MP.files().length:0,d=R.d||d0;
 if(!R.d&&!R.tp){X.toast("لا شيء للحفظ","er");return}
 g("bnk-s1").hidden=true;const w=g("bnk-s2");w.hidden=false;w.innerHTML=`${slip(d,false,true)}${R.tp?recSum(R.tp):""}${R.d?flH(Object.assign({ts:Date.now()},R.d),true):""}${R.d?`<p class="bnk-hint"><span>المرفقات</span> <span data-notr>${n}</span></p>`:""}<div class="bnk-note" style="margin:6px 0 0">${R.d?(isP(d)?"راجع الجهة والرقم والمبلغ. بعد الإرسال يمكنك تعديل الاسم ومركز التكلفة فقط ما دام الطلب بانتظار التعميد، ولغير ذلك اسحبه وارفع غيره.":"راجع الآيبان والمبلغ. بعد الإرسال يمكنك تعديل الاسم ومركز التكلفة فقط ما دام الطلب بانتظار التعميد، ولغير ذلك اسحبه وارفع غيره."):"لن يُرسَل طلب الآن. يرفعه النظام تلقائياً في موعده، ويمكنك إيقافه أو تعديل مبلغه ومواعيده من «الدفعات المتكررة»."}</div><div class="bnk-bar hrs-btns"><button type="button" class="bnk-b ok gw" data-bt="send">${R.d?I_SEND:I_REP}<span>${R.d?"إرسال لمالك النظام":"حفظ الدفعة المتكررة"}</span></button><button type="button" class="bnk-b" data-bt="edit">تعديل</button></div>`;const m=g("btm");if(m)m.scrollTop=0}
async function send(t){
 if(!FD||!FD.d&&!FD.tp)return;const D=new Date(),z=n=>(n<10?"0":"")+n,now=Date.now(),me=who();
 const no=(FD.d&&isP(FD.d)?"PY-":"BT-")+String(D.getFullYear()).slice(2)+z(D.getMonth()+1)+z(D.getDate())+"-"+z(D.getHours())+z(D.getMinutes())+z(D.getSeconds());
 const d=FD.d?Object.assign({no},FD.d,{by:me,ts:now,upd:now,st:"wait",h:[Object.assign({s:"new"},me,{at:now})]}):null;
 // نفس المستند لو أُعيدت المحاولة بعد انقطاع: لا يتكرر الطلب ولا الدفعة المتكررة
 if(d&&!FD.ref)FD.ref=doc(collection(X.db,"btr"));if(FD.tp&&!FD.tref)FD.tref=doc(collection(X.db,"btp"));
 const ref=FD.ref,tref=FD.tref,tp=FD.tp?Object.assign({},FD.tp,{by:me,ts:now,upd:now}):null,ex=d&&MP?MP.imgs().concat(MP.files()):[];let bad=0;
 if(await run(t,async()=>{if(d&&!FD.saved){if(!DM.has(ref.id))await withTimeout(setDoc(ref,d),20000);FD.saved=true}if(tp&&!FD.tsaved){if(!TP.has(tref.id))await withTimeout(setDoc(tref,tp),20000);FD.tsaved=true}if(ex.length)bad=await saveExtras(X.db,"btr",ref.id,ex,2)},"")){
  closeM();UI.tab="wait";if(!d){UI.rec=true;UI.sec="";UI.ty=""}else{UI.rec=false;UI.sec=isP(d)?"p":"t";UI.ty=UI.sec}
  X.toast(bad?"أُرسل الطلب، وتعذّر رفع بعض المرفقات":!d?"✅ حُفظت الدفعة المتكررة، ويُرفع طلبها تلقائياً في موعده":(co()?"✅ سُجّل الطلب بانتظار تعميدك":"✅ وصل الطلب لمالك النظام")+(tp?"، وحُفظت الدفعة المتكررة":""),bad?"er":"");if(d)pg(ref.id);paint()}
}
// ---------- طباعة وإكسل ----------
const TD="border:1px solid #a498a7;padding:2.4mm 3mm",TR=(t,v)=>v?`<tr><td style="${TD};width:32%;color:#444">${t}</td><td style="${TD}"><b>${v}</b></td></tr>`:"";
const opsT=d=>{const th=t=>`<th style="${TD};background:#f3edf1;text-align:start">${t}</th>`,td=v=>`<td style="${TD}">${v}</td>`;return `<table style="width:100%;border-collapse:collapse;font-size:10pt;margin-bottom:5mm"><thead><tr>${["التاريخ","نوع المصروف","دُفع إلى","تفاصيل العملية","الفاتورة","المبلغ"].map(th).join("")}</tr></thead><tbody>${(d.L||[]).map(o=>`<tr>${td(LT(dmy(o.dt)))}${td((VC[o.c]||VC.oth)[0])}${td(NT(o.m))}${td(o.w?NT(o.w):"—")}${td(N((OPS.get(o.i)||{}).r)?"✓":"بلا فاتورة")}${td(LT(money(o.a)))}</tr>`).join("")}</tbody></table>`};
function printSlip(d){
 const ok=lastStep(d,"ok"),pd=lastStep(d,"paid"),ap=ok||pd,sg=(t,n,at)=>`<td style="${TD};height:30mm;vertical-align:top;text-align:center"><span style="color:#444">${t}</span><br><b data-notr>${E(n||"")}</b>${at?`<br><small dir="ltr" data-notr>${E(dtm(at))}</small>`:""}</td>`;
 printStmt(`<div class="st"><div class="ph">${X.logo?`<img src="${X.logo}" alt="">`:""}<h2>${isC(d)?"كشف بطاقة الشركة":isP(d)?"أمر سداد":"أمر تحويل بنكي"}</h2><div dir="ltr">${E(d.no)}</div></div><div style="border:2px solid #2a1d2c;border-radius:3mm;padding:4mm 5mm;margin-bottom:4mm;display:flex;justify-content:space-between;align-items:center;gap:6mm"><div><div style="color:#444">المبلغ</div><div style="font-size:20pt;font-weight:800" dir="ltr" data-notr>${money(d.amt)} ${E(d.cur)}</div><div data-notr>${E(tafqeet(d.amt,d.cur))}</div></div><div style="border:2px solid #2a1d2c;border-radius:2mm;padding:2mm 5mm;font-weight:800;font-size:14pt">${stT(d)}</div></div><table style="width:100%;border-collapse:collapse;font-size:11.5pt;margin-bottom:5mm">${isC(d)?TR("حامل البطاقة",NT(d.by&&d.by.n||""))+TR("رقم البطاقة",LT("•••• "+d.l4))+TR("من تاريخ إلى تاريخ",VU.span(d)):isP(d)?TR("الجهة",NT(d.bl))+TR("نوع السداد",PC[d.pc]||"")+TR("الخدمة",d.sv?NT(d.sv):"")+TR(PSN[d.pc]||"",LT(snN(d.sn)))+TR("عن فترة",d.per?LT(d.per.slice(5)+"/"+d.per.slice(0,4)):"")+TR("الغرض أو الملاحظة",NT(d.why))
  :TR("المستفيد",NT(d.bn))+TR(d.iban?"الآيبان":"رقم الحساب",LT(d.iban?ibanF(d.iban):d.acc))+TR("البنك",NT(d.bk+(d.cty?" · "+d.cty:"")))+TR("سويفت",d.sw?LT(d.sw):"")+TR("الغرض من التحويل",NT(d.why))+TR("نوع الجهة",KIND[d.k]||"")}${isC(d)?"":TR("مركز التكلفة",ccT(d))}${d.rp?TR("دفعة متكررة",NT(tpName(d)||"—")):""}${TR("رقم الفاتورة أو المرجع",d.ref?NT(d.ref):"")}${TR("مطلوب قبل",d.due?LT(dmy(d.due)):"")}${TR("وقت الطلب",LT(dtm(d.ts)))}${d.pd?TR(plc(d)?"تاريخ السداد":"تاريخ التحويل",LT(dmy(d.pd.dt)))+TR(plc(d)?"مرجع السداد":"مرجع البنك",d.pd.ref?LT(d.pd.ref):""):""}${d.st==="no"?TR("سبب الرفض",NT((lastStep(d,"no")||{}).nt||"")):""}</table>${isC(d)?opsT(d):""}<table style="width:100%;border-collapse:collapse;font-size:10.5pt;table-layout:fixed"><tr>${sg("مقدّم الطلب",d.by&&d.by.n,d.ts)}${sg("التعميد",ap&&(d.st==="ok"||d.st==="paid")?ap.n:"",ap&&(d.st==="ok"||d.st==="paid")?ap.at:0)}${sg(plc(d)?"السداد":"التحويل",d.st==="paid"&&pd?pd.n:"",d.st==="paid"&&pd?pd.at:0)}</tr></table></div>`)}
const curL=()=>order(inTab(UI.tab).filter(hit),UI.tab),tabN=()=>UI.tab==="no"?"مرفوض ومسحوب":UI.tab==="ok"?"معمّد بانتظار المعالجة":UI.tab==="pr"?"قيد المعالجة":UI.tab==="paid"?(UI.ty==="t"?"تم التحويل":UI.ty==="p"?"تم السداد":"تم التنفيذ"):ST[UI.tab];
const lsT=()=>UI.ty==="p"?"كشف المدفوعات":UI.ty==="t"?"كشف التحويلات البنكية":"كشف التحويلات والمدفوعات";
function printList(){const L=curL();if(!L.length){X.toast("لا طلبات في هذه القائمة","er");return}
 const th=t=>`<th style="${TD};background:#f3edf1;text-align:start">${t}</th>`,td=v=>`<td style="${TD}">${v}</td>`;
 printStmt(`<div class="st"><div class="ph">${X.logo?`<img src="${X.logo}" alt="">`:""}<h2>${lsT()}</h2><div>${tabN()} · <span dir="ltr">${E(dmy(today()))}</span></div>${fltOn(F)?`<div>${E(fltLbl(F,{d:F.o._dk==="pd"?"تاريخ التنفيذ":"تاريخ الطلب"}))}</div>`:""}</div><table style="width:100%;border-collapse:collapse;font-size:9.5pt"><thead><tr>${["الرقم","المستفيد أو الجهة","البنك أو نوع السداد","الحساب أو الرقم","المبلغ","الغرض","مركز التكلفة","مقدّم الطلب"].map(th).join("")}</tr></thead><tbody>${L.map(d=>`<tr>${td(LT(d.no))}${td(NT(toOf(d)))}${td(isP(d)?PC[d.pc]||"":NT(d.bk))}${td(LT(isP(d)?snN(d.sn):d.iban?ibanF(d.iban):d.acc))}${td(LT(money(d.amt)+" "+d.cur))}${td(NT(d.why))}${td(ccT(d))}${td(NT(d.by&&d.by.n||""))}</tr>`).join("")}</tbody></table><p style="margin-top:4mm;font-weight:800">الإجمالي: ${sums(L).map(s=>LT(money(s[1])+" "+s[0])).join(" · ")}</p></div>`)}
function csv(){const L=curL();if(!L.length){X.toast("لا طلبات في هذه القائمة","er");return}
 const q=v=>{let s=String(v==null?"":v);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},sn=(d,k)=>{const s=lastStep(d,k);return s?dtm(s.at):""};
 const R=[["الرقم","النوع","الحالة","المستفيد أو الجهة","نوع الجهة أو السداد","البنك","الآيبان أو الحساب أو الرقم","سويفت","الدولة","الخدمة","عن فترة","المبلغ","العملة","الغرض","مركز التكلفة","المرجع","مطلوب قبل","مقدّم الطلب","وقت الطلب","وقت التعميد","تاريخ التنفيذ","مرجع البنك أو السداد","سبب الرفض","دفعة متكررة"]].concat(L.map(d=>[d.no,isP(d)?"سداد":"تحويل",stT(d),toOf(d),isP(d)?PC[d.pc]||"":KIND[d.k],d.bk||"",(isP(d)?snN(d.sn):d.iban?ibanF(d.iban):d.acc)+" ",d.sw||"",d.cty||"",d.sv||"",d.per||"",d.amt,d.cur,d.why,isC(d)?"":ccP(d),d.ref||"",d.due?dmy(d.due):"",d.by&&d.by.n||"",dtm(d.ts),sn(d,"ok"),d.pd?dmy(d.pd.dt):"",d.pd&&d.pd.ref||"",d.st==="no"?(lastStep(d,"no")||{}).nt||"":"",d.rp?tpName(d)||"✓":""]));
 const u=URL.createObjectURL(new Blob(["﻿"+R.map(r=>r.map(q).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"})),a=document.createElement("a");a.href=u;a.download="tasooma-"+(UI.ty==="p"?"payments":UI.ty==="t"?"transfers":"transfers-payments")+"-"+UI.tab+"-"+today()+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
// ---------- 📄 (v594) كشف حساب مستفيد: من الطلبات المرئية، المنفَّذ فقط بتاريخ تنفيذه وبرصيد تراكمي، وما لم يُنفَّذ في جدول وحده ----------
const SPR=[["","كل الفترة"],["m","هذا الشهر"],["pm","الشهر الماضي"],["q","آخر 3 أشهر"],["y","هذه السنة"],["c","فترة محددة"]];
function spSet(v){const t=today(),m1=t.slice(0,8)+"01";UI.sp=v;
 if(v==="m"){UI.sf=m1;UI.s2=t}else if(v==="pm"){UI.sf=addM(m1,-1,1);UI.s2=addD(m1,-1)}else if(v==="q"){UI.sf=addM(t,-3);UI.s2=t}else if(v==="y"){UI.sf=t.slice(0,4)+"-01-01";UI.s2=t}else if(!v){UI.sf="";UI.s2=""}}
const SD="border:1px solid #a498a7;padding:1.8mm 2.4mm",SH=SD+";background:#f3edf1;font-weight:700";
const sTh=(t,e)=>`<th style="${SH};text-align:${e?"end":"start"}">${t}</th>`,sTd=(v,e,b)=>`<td style="${SD}${e?";text-align:end;white-space:nowrap":""}${b?";font-weight:800":""}">${v}</td>`;
const sDesc=d=>(isP(d)?[d.sv,snN(d.sn),d.per?d.per.slice(5)+"/"+d.per.slice(0,4):"",d.why]:[d.why,d.ref]).filter(Boolean).join(" · ");
// المستند نفسه للشاشة والطباعة وPDF (تنسيقه داخله). live = رقم الطلب زر يفتح الطلب
function stmDoc(b,S,live){
 const nb=v=>LT(money(v)),no=d=>live?`<button type="button" class="bnk-lk" data-bt="open" data-i="${E(d.id)}" dir="ltr" data-notr>${E(d.no)}</button>`:LT(d.no);
 const inf=(t,v)=>`<td style="${SD};width:17%;color:#444;background:#f3edf1">${t}</td><td style="${SD};width:33%"><b>${v}</b></td>`;
 const box=(t,v)=>`<td style="${SD};width:25%"><div style="color:#444;font-size:8.5pt">${t}</div><div style="font-size:12.5pt;font-weight:800">${v}</div></td>`;
 const per=UI.sf||UI.s2?`${UI.sf?LT(dmy(UI.sf)):"<span>من البداية</span>"} <span>إلى</span> ${LT(dmy(UI.s2||today()))}`:"<span>كل الفترة</span>";
 const cur=c=>`<div style="break-after:avoid;margin:5mm 0 2mm;font-weight:800;font-size:11.5pt;color:#2a1d2c"><span>الحركات المنفَّذة</span> · <span data-notr>${E(c.cur)}</span> <span data-notr>(${E((CUR[c.cur]||[c.cur])[0])})</span></div>
 <table style="width:100%;border-collapse:collapse;margin-bottom:3mm;break-after:avoid;break-inside:avoid"><tr>${box("المنفَّذ قبل الفترة",nb(c.open))}${box("عدد عمليات الفترة",`<span data-notr>${c.rows.length}</span>`)}${box("إجمالي الفترة",nb(c.tot))}${box("الإجمالي حتى نهاية الفترة",nb(c.close))}</tr></table>
 <table style="width:100%;border-collapse:collapse;font-size:9pt"><thead><tr>${sTh("التاريخ")}${sTh("رقم الطلب")}${sTh("البيان")}${sTh("مركز التكلفة")}${sTh("مرجع البنك")}${sTh("المبلغ",1)}${sTh("الرصيد التراكمي",1)}</tr></thead><tbody>${UI.sf?`<tr>${sTd(LT(dmy(UI.sf)))}<td colspan="5" style="${SD}">رصيد ما قبل الفترة</td>${sTd(nb(c.open),1,1)}</tr>`:""}${c.rows.length?c.rows.map(r=>`<tr style="break-inside:avoid">${sTd(LT(dmy(r.d.pd.dt)))}${sTd(no(r.d))}${sTd(NT(sDesc(r.d)))}${sTd(ccT(r.d))}${sTd(r.d.pd.ref?LT(r.d.pd.ref):"—")}${sTd(nb(r.d.amt),1)}${sTd(nb(r.run),1,1)}</tr>`).join(""):`<tr><td colspan="7" style="${SD};text-align:center;color:#444">لا عمليات منفَّذة في هذه الفترة</td></tr>`}<tr><td colspan="5" style="${SH}">الإجمالي</td>${sTd(nb(c.tot),1,1)}${sTd(nb(c.close),1,1)}</tr></tbody></table>`;
 const pend=S.pend.length?`<div style="${S.pend.length<=12?"break-inside:avoid":""}"><div style="break-after:avoid;margin:6mm 0 2mm;font-weight:800;font-size:11.5pt;color:#2a1d2c"><span>طلبات لم تُنفَّذ بعد</span> <span style="font-weight:400;color:#444;font-size:9pt">(خارج الرصيد)</span></div>
 <table style="width:100%;border-collapse:collapse;font-size:9pt"><thead><tr>${sTh("تاريخ الطلب")}${sTh("رقم الطلب")}${sTh("البيان")}${sTh("مركز التكلفة")}${sTh("الحالة")}${sTh("المبلغ",1)}</tr></thead><tbody>${S.pend.map(d=>`<tr style="break-inside:avoid">${sTd(LT(dmy(new Date(N(d.ts)).toLocaleDateString("en-CA"))))}${sTd(no(d))}${sTd(NT(sDesc(d)))}${sTd(ccT(d))}${sTd(stT(d))}${sTd(LT(money(d.amt)+" "+d.cur),1)}</tr>`).join("")}<tr><td colspan="5" style="${SH}">الإجمالي</td>${sTd(sums(S.pend).map(s=>LT(money(s[1])+" "+s[0])).join(" · "),1,1)}</tr></tbody></table></div>`:"";
 return `<div style="font-family:Cairo,system-ui,sans-serif;direction:rtl;text-align:start;color:#141015;font-size:10pt;line-height:1.6">
 <div style="background:#2a1d2c;color:#fff;padding:5mm 6mm;display:flex;justify-content:space-between;align-items:center;gap:6mm;border-bottom:1.2mm solid #f6c770"><div><div style="font-size:18pt;font-weight:800;line-height:1.4">${b.p?"كشف حساب جهة سداد":"كشف حساب مستفيد"}</div><div style="color:#f6eee3"><span>${HP_CO}</span> · <span>التحويلات البنكية</span></div></div>${X.logo?`<img src="${X.logo}" alt="" style="height:14mm">`:""}</div>
 <table style="width:100%;border-collapse:collapse;margin-top:4mm"><tr>${inf(b.p?"الجهة":"المستفيد",NT(b.nm))}${b.p?inf("نوع السداد",PC[b.pc]||"—"):inf(b.iban?"الآيبان":"رقم الحساب",LT(b.iban?ibanF(b.acc):b.acc))}</tr><tr>${b.p?inf("الفترة",per):inf("البنك",NT(b.bk))+inf("الفترة",per)}${b.p?inf("تاريخ الإصدار",LT(dtm(Date.now()))):""}</tr>${b.p?"":`<tr>${inf("تاريخ الإصدار",LT(dtm(Date.now())))}${inf("أصدره",NT(X.me.n||""))}</tr>`}${b.names.length?`<tr><td style="${SD};color:#444;background:#f3edf1">سُجّل أيضاً باسم</td><td colspan="3" style="${SD}">${NT(b.names.join(" · "))}</td></tr>`:""}</table>
 <p style="margin:2mm 0 0;font-size:8.5pt;color:#444">${all()?"هذا الكشف من سجلات المنصة لما سُجّل تنفيذه، وليس كشفاً صادراً من البنك.":"هذا الكشف من طلباتك أنت فقط في المنصة، وليس كشفاً صادراً من البنك."}</p>
 ${S.C.length?S.C.map(cur).join(""):`<p style="margin:6mm 0;text-align:center;color:#444">لم يُسجَّل تنفيذ أي عملية بعد.</p>`}${pend}</div>`}
function stmOne(b){
 const S=stmt(L$(),b.k,UI.sf,UI.s2);
 return `<div class="bnk"><div class="bnk-sh"><button type="button" class="bnk-b sm bnk-back" data-bt="skx">رجوع إلى المستفيدين</button><h2><i>${I_STM}</i><bdi data-notr>${E(b.nm)}</bdi></h2></div>
 <div class="bnk-f bnk-sf"><select id="bnk-sp" aria-label="الفترة">${SPR.map(p=>`<option value="${p[0]}"${UI.sp===p[0]?" selected":""}>${p[1]}</option>`).join("")}</select><label class="bnk-sfl"><span>من</span><input id="bnk-sf" type="date" max="${today()}" value="${E(UI.sf)}"></label><label class="bnk-sfl"><span>إلى</span><input id="bnk-s2" type="date" max="${today()}" value="${E(UI.s2)}"></label></div>
 <div class="bnk-f"><button type="button" class="bnk-b sm" data-bt="spr">🖨 طباعة الكشف</button><button type="button" class="bnk-b sm" data-bt="spdf">📄 تنزيل PDF</button><button type="button" class="bnk-b sm" data-bt="sxl">⬇️ إكسل</button></div>
 <div class="bnk-sheet">${stmDoc(b,S,true)}</div></div>`}
function stmView(){
 const B=bens(L$());
 if(UI.sk){const b=B.find(x=>x.k===UI.sk);if(b)return stmOne(b);if(RDY)UI.sk=""}
 const q=nrm(UI.sq),qa=ibanN(UI.sq),L=B.filter(b=>!q||nrm([b.nm,b.bk].concat(b.names).join(" ")).indexOf(q)>=0||(qa.length>=3&&b.acc.indexOf(qa)>=0));
 const row=b=>`<button type="button" class="bnk-row bnk-${b.n?"paid":"wait"}" data-bt="sk" data-k="${E(b.k)}"><i>${b.p?I_PAY:I_BANK}</i><div><div class="h"><b data-notr>${E(b.nm)}</b></div><p>${b.p?`<span>${PC[b.pc]||"جهة سداد"}</span>`:`<bdi data-notr>${E(b.bk)}</bdi> · ${LT("•••• "+b.acc.slice(-4))}`}</p><p><span>عمليات منفَّذة</span> <b data-notr>${b.n}</b>${b.np?` · <span>لم تُنفَّذ بعد</span> <b data-notr>${b.np}</b>`:""}${b.last?` · <span>آخر تنفيذ</span> ${LT(dmy(b.last))}`:""}</p></div><div class="bnk-am">${b.paid.length?b.paid.map(s=>`<b>${LT(money(s[1]))} <small data-notr>${E(s[0])}</small></b>`).join(""):`<span class="bnk-p bnk-wait">لم يُنفَّذ بعد</span>`}</div></button>`;
 return `<div class="bnk"><div class="bnk-sh"><button type="button" class="bnk-b sm bnk-back" data-bt="home">رجوع إلى الأقسام</button><h2><i>${I_STM}</i><span>كشف حساب مستفيد</span></h2></div>
 <div class="bnk-note">اختر مستفيداً أو جهة سداد لترى كل ما نُفِّذ له في الفترة التي تحددها، برصيد تراكمي، مع الطباعة وPDF وإكسل.${all()?"":" <span>الكشف من طلباتك أنت فقط.</span>"}</div>
 <div class="bnk-f"><input id="bnk-sq" type="search" value="${E(UI.sq)}" placeholder="ابحث باسم المستفيد أو الجهة أو البنك أو الآيبان" aria-label="بحث" autocomplete="off"></div>
 <div class="bnk-ls">${!RDY?`<div class="bnk-e">جارٍ التحميل…</div>`:L.length?L.slice(0,UI.n).map(row).join(""):`<div class="bnk-e"><i>${I_STM}</i><b>${B.length?"لا نتائج":"لا مستفيدين بعد"}</b>${B.length?"غيّر كلمة البحث.":"أي تحويل أو سداد تراه يظهر مستفيده هنا."}</div>`}</div>${L.length>UI.n?`<p style="text-align:center"><button type="button" class="bnk-b sm" data-bt="more">عرض المزيد</button></p>`:""}</div>`}
// طباعة / PDF / إكسل للكشف المفتوح
async function stmOut(a,t){
 const b=bens(L$()).find(x=>x.k===UI.sk);if(!b)return;const S=stmt(L$(),b.k,UI.sf,UI.s2);
 if(a==="spr"){printStmt(`<div class="st">${stmDoc(b,S)}</div>`);return}
 if(BUSY)return;BUSY=true;t.disabled=true;
 try{
  if(a==="spdf"){await hpPdf(stmDoc(b,S),"كشف حساب "+b.nm+" "+today());X.toast("✅ نُزّل ملف PDF")}
  else{
   const hd=["التاريخ","رقم الطلب","البيان","مركز التكلفة","مرجع البنك","العملة","المبلغ","الرصيد التراكمي"],R=[hd];
   S.C.forEach(c=>{if(UI.sf)R.push([dmy(UI.sf),"","رصيد ما قبل الفترة","","",c.cur,"",c.open]);c.rows.forEach(r=>R.push([dmy(r.d.pd.dt),r.d.no,sDesc(r.d),ccP(r.d),r.d.pd.ref||"",c.cur,N(r.d.amt),r.run]));R.push(["","","الإجمالي","","",c.cur,c.tot,c.close])});
   const sh=[{name:"الحركات المنفذة",rows:R,w:[12,20,44,18,18,8,14,16],rtl:true}];
   if(S.pend.length)sh.push({name:"لم تنفذ بعد",rows:[["تاريخ الطلب","رقم الطلب","البيان","مركز التكلفة","الحالة","العملة","المبلغ"]].concat(S.pend.map(d=>[dmy(new Date(N(d.ts)).toLocaleDateString("en-CA")),d.no,sDesc(d),ccP(d),stT(d),d.cur,N(d.amt)])),w:[12,20,44,18,22,8,14],rtl:true});
   sh.push({name:"بيانات الكشف",rows:[["البيان","القيمة"],[b.p?"الجهة":"المستفيد",b.nm]].concat(b.p?[["نوع السداد",PC[b.pc]||""]]:[[b.iban?"الآيبان":"رقم الحساب",(b.iban?ibanF(b.acc):b.acc)+" "],["البنك",b.bk]],[["من تاريخ",UI.sf?dmy(UI.sf):"من البداية"],["إلى تاريخ",dmy(UI.s2||today())],["تاريخ الإصدار",dtm(Date.now())],["أصدره",X.me.n||""]],b.names.length?[["سُجّل أيضاً باسم",b.names.join(" · ")]]:[]),w:[22,48],rtl:true});
   const bl=(await imp("./po.js")).xlsxBlob(sh),u=URL.createObjectURL(bl),e=document.createElement("a");e.href=u;e.download="tasooma-statement-"+today()+".xlsx";document.body.appendChild(e);e.click();e.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);X.toast("✅ نُزّل ملف الإكسل")}
 }catch(x){if(X)X.toast(a==="spdf"?"تعذّر تجهيز ملف PDF":"التصدير غير متاح","er")}
 BUSY=false;t.disabled=false}
async function copy(v,nm){const okT=nm?"✅ نُسخ الاسم":"✅ نُسخ الرقم";try{await navigator.clipboard.writeText(v);X.toast(okT)}catch(e){const t=document.createElement("textarea");t.value=v;t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();let k=false;try{k=document.execCommand("copy")}catch(x){}t.remove();X.toast(k?okT:"تعذّر النسخ، انسخه يدوياً",k?"":"er")}}
// ---------- 💳 (v553) بطاقة الشركة: الواجهة في btcard.js ----------
const VU=cardUi({E,LT,NT,g,V$,clean,ago,dtm,stT,head,who,co,all,x:()=>X,my4:()=>C4,acc:()=>ACM,ops:()=>OPS,dm:()=>DM,rdy:()=>RDY,only:()=>!tr(),
 lim:()=>UI.n,lim0:()=>{UI.n=40},paint,close:closeM,pull:()=>{SEQ++;LASTJ="";pull()},ping:pg,busy:()=>BUSY,dirty:()=>{DIRTY=true},cln:()=>{DIRTY=false},run,
 open:(h,ed)=>{DET="";DIRTY=false;ACT="";MP=null;FD=ed?{v:1}:null;modal(h)},
 setDoc:(...a)=>withTimeout(setDoc(...a),20000),delDoc:r=>withTimeout(deleteDoc(r),15000),
 rpc:async(n,p)=>{const r=await withTimeout(X.db.c.rpc(n,p),20000);if(!r||r.error){const k=r&&r.error||{},er=new Error(String(k.message||"rpc"));er.code=k.code==="42501"?"permission-denied":k.code;throw er}return r.data},
 // إذن البطاقة: من لا يرى غيرها lv = card، ومن له إذن سابق يبقى إذنه كما هو. l4 فارغ = إيقافها
 setCard:async(t,em,l4)=>{const o=ACC&&ACC.get(em),lv=o&&o.lv!=="card"?o.lv:l4?"card":"",cn=clean((PPL.find(p=>p.e===em)||{}).n||"",60),D=Object.assign({lv,by:who(),at:Date.now()},l4?{l4}:{},l4&&cn?{cn}:{}),rf=doc(X.db,"btacc",em);
  if(await run(t,()=>withTimeout(lv?setDoc(rf,D):deleteDoc(rf),15000),l4?"✅ حُفظت البطاقة":"أُوقفت البطاقة")){if(lv)ACC.set(em,D);else ACC.delete(em);closeM();paint()}}});
// ---------- الأحداث ----------
async function onClick(e){
 const t=e.target.closest&&e.target.closest("[data-bt]");if(!t||!X)return;const a=t.dataset.bt,id=t.dataset.i,d=DET?DM.get(DET):null;
 if(a==="mx"){if((DIRTY||FD&&(FD.d||FD.tp))&&e.isTrusted!==false&&!confirm("إغلاق؟ لن يُحفظ ما كتبته."))return;closeM();return}
 if(a==="tab"){UI.tab=t.dataset.v;UI.n=40;paint();return}
 if(a==="more"){UI.n+=60;paint();return}
 if(a==="open"&&DM.has(id)){openDet(id);return}
 if(a==="new"&&tr()){form();return}
 if(a==="newp"&&tr()){formP();return}
 if(a==="newr"&&tr()){if(t.dataset.v==="p")formP(null,{rec:1});else form(null,{rec:1});return}
 if(a==="again"&&d&&tr()&&!isC(d)){(isP(d)?formP:form)(d);return}
 if(a==="mkrec"&&d&&tr()&&!isC(d)){const s=Object.assign({},d);delete s.due;delete s.per;(isP(d)?formP:form)(s,{rec:1});return}
 if(a==="rec"){UI.rec=true;UI.sec="";UI.ty="";paint();try{window.scrollTo(0,0)}catch(e){}return}
 if(a==="recx"){UI.rec=false;UI.ty="";paint();try{window.scrollTo(0,0)}catch(e){}return}
 if(a==="sec"){UI.sec=t.dataset.v==="p"?"p":t.dataset.v==="s"?"s":t.dataset.v==="v"&&hasC()?"v":"t";if(UI.sec==="v")VU.go();UI.ty=UI.sec==="s"?"":UI.sec;UI.sk="";UI.sq="";UI.tab="wait";fltClear(F);UI.n=40;paint();try{window.scrollTo(0,0)}catch(e){}return}
 if(a==="home"){UI.sec="";UI.ty="";UI.sk="";UI.sq="";fltClear(F);UI.n=40;paint();try{window.scrollTo(0,0)}catch(e){}return}
 if(a==="tn"&&TP.has(id)){fromTpl(id);return}
 if(a==="te"&&TP.has(id)){tplEdit(id);return}
 if(a==="pkp"&&FD&&FD.p&&DM.has(id)){const s=DM.get(id);FD.pc=s.pc;DIRTY=true;const r=document.querySelector(`#btm input[name="bnk-pc"][value="${s.pc}"]`);if(r)r.checked=true;const S=(k,v)=>{const f=g(k);if(f)f.value=v||""};S("bnk-bl",s.bl);S("bnk-sv",s.sv);S("bnk-sn",s.sn);pcSync();const f=g("bnk-am");if(f)f.focus();return}
 if(a==="dupn"&&FD){const f=g("bnk-bn");if(f&&FD.dn){f.value=FD.dn;DIRTY=true;dupSync(false)}return}
 if(a==="pick"&&FD&&DM.has(id)){const s=DM.get(id);FD.z=s.z;FD.bkA=false;DIRTY=true;const r=document.querySelector(`#btm input[name="bnk-z"][value="${s.z==="i"?"i":"l"}"]`);if(r)r.checked=true;const S=(k,v)=>{const f=g(k);if(f)f.value=v||""};S("bnk-bn",s.bn);S("bnk-ib",s.iban?ibanF(s.iban):s.acc);S("bnk-bk",s.bk);S("bnk-k",s.k);S("bnk-sw",s.sw);S("bnk-ct",s.cty);S("bnk-cu",s.cur);zSync();words();const f=g("bnk-am");if(f)f.focus();return}
 if(a==="rev"&&FD){review();return}
 if(a==="edit"&&FD){if(FD.saved||FD.tsaved)return;FD.d=null;FD.tp=null;g("bnk-s2").hidden=true;g("bnk-s1").hidden=false;return}
 if(a==="sk"){UI.sk=t.dataset.k||"";UI.n=40;paint();try{window.scrollTo(0,0)}catch(e){}return}
 if(a==="skx"){UI.sk="";paint();try{window.scrollTo(0,0)}catch(e){}return}
 if(a==="spr"||a==="spdf"||a==="sxl"){stmOut(a,t);return}
 if(a==="csv"){csv();return}
 if(a==="plist"){printList();return}
 if(a==="print"&&d){printSlip(d);return}
 if(a==="cp"){copy(t.dataset.c,t.dataset.k==="n");return}
 if(a==="att"){const L=ATT.get(t.dataset.k),x=L&&L[+t.dataset.n];if(x){if(x.file)openRef(X.db,x.src,x.nm,"open",X.toast);else zoomOpen(x.src,"")}return}
 if(a==="acc"&&co()){UI.acc=true;AQ="";paint();loadAcc();return}
 if(a==="accx"){UI.acc=false;paint();return}
 if(a==="a"&&d&&t.dataset.v==="pr"){if(BUSY)return;ACT="";DIRTY=false;MP=null;act("pr",t);return}
 if(a==="a"&&d){DIRTY=false;ask(t.dataset.v);return}
 if(a==="ax"){ACT="";DIRTY=false;MP=null;const w=g("btm-x");if(w)w.innerHTML="";const pb=document.querySelector("#btm .bnk-pri");if(pb)pb.style.display="";return}
 if(BUSY)return;
 if(a==="go"&&d){act(t.dataset.v,t);return}
 if(a==="send"&&FD){send(t);return}
 if(a==="tsv"&&FD&&FD.te){saveTpl(t);return}
 if(a==="tg"&&TP.has(id)){const p=TP.get(id);if(!(co()||p.by&&p.by.e===X.me.e))return;const pt={on:!p.on,upd:Date.now()};
  // التشغيل بعد إيقاف طويل: الموعد القادم لا يكون في الماضي (لا تُرفع دورات فاتت)
  if(!p.on&&p.nx<today()){let n=p.nx,k=0;while(n<today()&&k++<600)n=addM(n,p.fq,p.dy);pt.nx=n}
  if(await run(t,()=>withTimeout(updateDoc(doc(X.db,"btp",id),pt),15000),p.on?"⏸ أُوقفت الدفعة المتكررة":"▶ عادت الدفعة المتكررة للعمل")){TP.set(id,Object.assign({},p,pt));paint()}return}
 if(a==="td"&&TP.has(id)){const p=TP.get(id);if(!(co()||p.by&&p.by.e===X.me.e))return;if(!confirm("حذف هذه الدفعة المتكررة؟ لن تُرفع منها طلبات جديدة، والطلبات السابقة تبقى كما هي."))return;
  if(await run(t,()=>withTimeout(deleteDoc(doc(X.db,"btp",id)),15000),"حُذفت الدفعة المتكررة")){TP.delete(id);paint()}return}
 if(a==="del"&&d&&co()){if(!confirm("حذف هذا الطلب نهائياً مع مرفقاته؟"))return;if(await run(t,async()=>{await dropExtras(X.db,"btr",d.id);await dropExtras(X.db,"btx",d.id);await withTimeout(deleteDoc(doc(X.db,"btr",d.id)),15000)},"حُذف الطلب"))closeM();return}
 if(a==="card"&&co()&&ACC){const em=t.dataset.e;VU.setup(em,(PPL.find(p=>p.e===em)||{}).n||em,ACC.get(em));return}
 if(a==="lv"&&co()&&ACC){const em=t.dataset.e,v=t.dataset.v,o=ACC.get(em);if((o?o.lv:"")===v)return;const n=(PPL.find(p=>p.e===em)||{}).n||"";
  if(!v&&o&&o.l4&&!confirm("سيُغلق المديول وبطاقة الشركة معاً عن هذا الموظف. متابعة؟"))return;
  if(v==="all"&&!confirm("سيرى كل الطلبات والآيبانات والمبالغ. متابعة؟"))return;
  const D=Object.assign({lv:v,by:who(),at:Date.now()},o&&o.l4?{l4:o.l4}:{},o&&o.cn?{cn:o.cn}:{});if(await run(t,()=>withTimeout(v?setDoc(doc(X.db,"btacc",em),D):deleteDoc(doc(X.db,"btacc",em)),15000),v?"✅ فُتح المديول لـ "+n:"أُغلق المديول عن "+n)){if(v)ACC.set(em,D);else ACC.delete(em);paint()}return}
}
function onChange(e){const t=e.target;if(!X||!t)return;
 if(t.id==="bnk-by"){UI.by=t.value;paint();return}
 if(t.id==="bnk-ty"){UI.ty=t.value;UI.n=40;paint();return}
 if(t.id==="bnk-sp"){spSet(t.value);paint();return}
 if(t.id==="bnk-sf"||t.id==="bnk-s2"){const v=isDate(t.value)?t.value:"";if(t.id==="bnk-sf")UI.sf=v;else UI.s2=v;UI.sp=UI.sf||UI.s2?"c":"";paint();return}
 if(t.closest&&t.closest("#btm")){DIRTY=true;if(t.name==="bnk-z"&&FD){FD.z=t.value;zSync()}if(t.name==="bnk-pc"&&FD&&FD.p){FD.pc=t.value;pcSync()}if(t.id==="bnk-cu")words();if(/^bnk-(rp|va|n1|ld|fq|en)$/.test(t.id))recSync()}}
let TM=0;
function onInput(e){const t=e.target;if(!X||!t)return;
 if(t.closest&&t.closest("#btm")){DIRTY=true;if(t.id==="bnk-ib")ibSync(true);else if(t.id==="bnk-bn")dupSync(false);else if(t.id==="bnk-am")words();else if(t.id==="bnk-sn")snSync();else if(t.id==="bnk-bl")svSync();else if(t.id==="bnk-n1"||t.id==="bnk-en")recHint();else if(t.id==="bnk-bk"&&FD)FD.bkA=!t.value;return}
 if(t.id==="bnk-q"||t.id==="bnk-aq"||t.id==="bnk-sq"){if(t.id==="bnk-q")UI.q=t.value;else if(t.id==="bnk-sq"){UI.sq=t.value;UI.n=40}else AQ=t.value;clearTimeout(TM);TM=setTimeout(()=>{const id=t.id,p=t.selectionStart;paint();setTimeout(()=>{const n=g(id);if(n&&document.activeElement!==n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}},40)},250)}
}
