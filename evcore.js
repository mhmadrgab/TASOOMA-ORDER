// ⭐ (v335) منطق تقييم الفروع وقرارات الجزاء بلا واجهة (يختبره dev-tools/pg/test-evcore.mjs)
import {N,nrm} from "./hrcore.js";
// المعايير: [المفتاح، الاسم]
export const C_BR=[["cln","نظافة الفرع"],["dsp","ترتيب العرض والبضاعة"],["frt","الواجهة والإضاءة"],["str","ترتيب المخزن"],["prc","الأسعار والملصقات"],["csh","الكاشير والسندات"],["tim","الالتزام بمواعيد العمل"]];
export const C_EM=[["hyg","نظافة الموظف ومظهره"],["unf","اللباس والزي"],["mnr","طريقة التعامل والأسلوب"],["srv","خدمة العميل"],["prd","معرفة المنتجات"],["dis","الانضباط والالتزام"]];
export const C_MG=C_EM.concat([["led","قيادة الفريق"],["fol","متابعة الفرع وحل المشكلات"]]);
export const critOf=r=>r==="br"?C_BR:r==="mg"?C_MG:C_EM;
export const SL=["","ضعيف","مقبول","جيد","جيد جداً","ممتاز"];
export const PT={warn:"تنبيه",note:"إنذار كتابي",fin:"إنذار نهائي",ded:"خصم من الراتب",sus:"إيقاف عن العمل",oth:"إجراء آخر"};
export const VIO=["تأخر عن الدوام","غياب بلا عذر","ترك موقع العمل","مخالفة الزي أو المظهر","سوء تعامل مع عميل","سوء تعامل مع زميل","إهمال النظافة أو الترتيب","عدم تنفيذ التعليمات","استخدام الجوال أثناء العمل","عجز أو خطأ في العهدة"];
export const MAXD=5;// أقصى أيام للخصم أو الإيقاف (نفس القاعدة في 002_rules.sql)
const vals=sc=>Object.keys(sc||{}).map(k=>N(sc[k])).filter(v=>v>=1&&v<=5);
export const pct=sc=>{const v=vals(sc);return v.length?Math.round(v.reduce((a,x)=>a+x,0)/v.length/5*100):null};
// درجة الزيارة كلها: كل بند بوزن واحد (الفرع والأشخاص)
export const total=d=>{const v=vals(d.sc);(d.ppl||[]).forEach(p=>vals(p.sc).forEach(x=>v.push(x)));return v.length?Math.round(v.reduce((a,x)=>a+x,0)/v.length/5*100):null};
export const grade=p=>p===null||p===undefined?"":p>=90?"ممتاز":p>=75?"جيد جداً":p>=60?"جيد":p>=45?"مقبول":"ضعيف";
export const tone=p=>p===null||p===undefined?"n":p>=75?"g":p>=60?"a":"r";
export const avg=A=>{const v=A.filter(x=>x!==null&&x!==undefined);return v.length?Math.round(v.reduce((a,x)=>a+x,0)/v.length):null};
// ملخص كل فرع: [{br, n عدد الزيارات, last التاريخ, avg آخر 90 يوماً, lastPct, pn الجزاءات السارية}]
export function board(codes,V,P,today,diff){
 return codes.map(br=>{const L=V.filter(d=>d.br===br).sort((a,b)=>b.dt.localeCompare(a.dt)||N(b.ts)-N(a.ts)),R=L.filter(d=>diff(d.dt,today)<=90);
  return {br,n:L.length,last:L.length?L[0].dt:"",since:L.length?diff(L[0].dt,today):null,lastPct:L.length?total(L[0]):null,prev:L.length>1?total(L[1]):null,avg:avg(R.map(total)),pn:P.filter(p=>p.br===br&&p.st==="on"&&diff(p.dt,today)<=90).length}});
}
// أضعف البنود في زيارات الفرع: [{k, t, p}] من الأضعف، أقل من 80%
export function weak(V,n){
 const m={};V.forEach(d=>{const add=(r,sc)=>critOf(r).forEach(c=>{const v=N((sc||{})[c[0]]);if(v){const k=(r==="br"?"b:":"p:")+c[0];(m[k]=m[k]||{k,t:c[1],a:[]}).a.push(v)}});add("br",d.sc);(d.ppl||[]).forEach(p=>add(p.r,p.sc))});
 return Object.keys(m).map(k=>({k,t:m[k].t,p:Math.round(m[k].a.reduce((a,x)=>a+x,0)/m[k].a.length/5*100)})).filter(x=>x.p<80).sort((a,b)=>a.p-b.p).slice(0,n||3);
}
// أشخاص الفرع: متوسط تقييم كل شخص وجزاءاته السارية
export function people(V,P){
 const m={};const key=x=>x.emp||nrm(x.n||x.en);
 V.slice().sort((a,b)=>b.dt.localeCompare(a.dt)).forEach(d=>(d.ppl||[]).forEach(p=>{const k=key(p);const o=m[k]=m[k]||{n:p.n,r:p.r,a:[],pn:0};o.a.push(pct(p.sc))}));
 P.filter(p=>p.st==="on").forEach(p=>{const k=key({emp:p.emp,n:p.en});const o=m[k]=m[k]||{n:p.en,r:"em",a:[],pn:0};o.pn++});
 return Object.keys(m).map(k=>({n:m[k].n,r:m[k].r,c:m[k].a.length,p:avg(m[k].a),pn:m[k].pn})).sort((a,b)=>(b.p===null?-1:b.p)-(a.p===null?-1:a.p));
}
