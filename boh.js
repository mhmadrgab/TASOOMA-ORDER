// 📦 (v517، 19 ديسمبر 2026) الباك أوردر على طريقة أودو (طلب محمد: «مش بنكون عارفين استلم كام في كل مرة، والملاحظات الحمرا شكلها وحش،
//   ومفيش رقم الطلب الأصلي نضغط عليه نروح له»).
//   بلا قواعد ولا سيرفر: «العائلة» = الطلب الأصلي + كل طلب فيه bo.of = معرّف الأصل (B1، B2…) من الطلبات المحمّلة في الصفحة،
//   والمستلم في كل دفعة = كمية السطر في طلبها، إلا السطر المذكور في rcv.lines فكميته r.
//   chain(): سطر «الطلب الأصلي › B1 › B2» كل رقم زر يفتح طلبه (data-boh = المعرّف). hist(): «سجل الاستلام» جدول كل دفعة في عمود (زي Demand / Quantity في أودو).
const N=v=>{v=Number(v);return isFinite(v)?v:0};
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY=x=>[x.k,x.c,x.z].map(v=>String(v==null?"":v)).join("|");
const isObj=o=>o&&typeof o==="object";
const rowsOf=o=>(Array.isArray(o&&o.rows)?o.rows:[]).filter(x=>isObj(x)&&!x.na);
const dd=t=>{t=N(t);if(!t)return "";const d=new Date(t);return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")};
// فيه باك أوردر؟ (هو باك أوردر، أو اتعمل منه باك أوردر)
export const inFam=r=>isObj(r)&&(isObj(r.bo)||isObj(r.bk));
// كل طلبات العائلة مرتبة: الأصل أولاً ثم B1، B2… (الأصل ممكن يكون مش محمّل: خارج الفترة المعروضة)
export function fam(all,r){
 if(!inFam(r))return null;
 const rid=isObj(r.bo)&&r.bo.of?String(r.bo.of):r.id;
 const L=(Array.isArray(all)?all:[]).filter(o=>isObj(o)&&(o.id===rid||(isObj(o.bo)&&String(o.bo.of)===rid)));
 if(!L.some(o=>o.id===r.id))L.push(r);
 L.sort((a,b)=>(isObj(a.bo)?N(a.bo.n):0)-(isObj(b.bo)?N(b.bo.n):0));
 const root=L.find(o=>o.id===rid)||null;
 return {rid,root,rno:root?String(root.no||""):String(isObj(r.bo)&&r.bo.no||""),L};
}
// المستلم في هذا الطلب لكل صنف (لو الطلب استُلم)
export function got(o){
 const m=new Map();if(!isObj(o)||o.st!=="recv")return null;
 const ls=isObj(o.rcv)&&Array.isArray(o.rcv.lines)?o.rcv.lines.filter(isObj):[];
 rowsOf(o).forEach(x=>{const k=KEY(x),l=ls.find(y=>KEY(y)===k);m.set(k,(m.get(k)||0)+(l?Math.max(0,N(l.r)):N(x.q)))});
 return m;
}
// ملخص العائلة: المطلوب، المستلم، قادم في باك أوردر مفتوح، أُلغي
export function sum(F){
 if(!F)return null;const base=F.root||F.L[0];
 const want=rowsOf(base).reduce((s,x)=>s+N(x.q),0);
 let rec=0,open=0,dn=0,cx=0;F.L.forEach(o=>{const g=got(o);if(g){dn++;g.forEach(v=>rec+=v)}else if(o.st==="cx")cx+=rowsOf(o).reduce((s,x)=>s+N(x.q),0);/* 🧾 (v518) الملغي لا يُحذف: كميته «أُلغي» لا «قادم» */else open+=rowsOf(o).reduce((s,x)=>s+N(x.q),0)});
 const ids=new Set(F.L.map(o=>o.id));
 // باك أوردر اتعمل واتمسح (اتلغى): آخر طلب مستلم عليه bk لطلب مش موجود
 const cut=F.L.filter(o=>o.st==="recv"&&isObj(o.bk)&&o.bk.i&&!ids.has(o.bk.i)).reduce((s,o)=>s+N(o.bk.pcs),0)+cx;
 return {want,rec,open,dn,cut,left:Math.max(0,want-rec-open)};
}
const lblOf=(o,F)=>o.id===F.rid?"الطلب الأصلي":"B"+(isObj(o.bo)?N(o.bo.n):"");
const stOf=o=>o.st==="cx"?"ملغي":o.st==="recv"?"تم الاستلام":o.st==="done"?"تم التسليم":o.st==="go"?"في الطريق":o.st==="prep"?"قيد التجهيز":"جديد";
// سطر السلسلة: كل رقم زر (data-boh) والطلب الحالي مميّز
export function chain(F,cur){
 if(!F)return "";
 const it=[];
 if(!F.root)it.push(`<button type="button" class="boh-c" data-boh="${E(F.rid)}" title="افتح الطلب الأصلي"><small>الطلب الأصلي</small><bdi dir="ltr">${E(F.rno)}</bdi></button>`);
 F.L.forEach(o=>{const on=o.id===cur,dn=o.st==="recv";
  it.push(`<button type="button" class="boh-c${on?" on":""}${dn?" dn":" op"}" data-boh="${E(o.id)}"${on?' aria-current="true"':""} title="${on?"هذا الطلب":"افتح هذا الطلب"}">${o.id===F.rid?`<small>الطلب الأصلي</small><bdi dir="ltr">${E(o.no)}</bdi>`:`<bdi dir="ltr">${/-B\d+$/.test(String(o.no||""))?"B"+(isObj(o.bo)?N(o.bo.n):""):E(o.no)}</bdi>`}<i>${dn?"✓ ":""}${stOf(o)}</i></button>`)});
 return `<div class="boh-ch"><span class="boh-t">📦 باك أوردر</span>${it.join('<span class="boh-a" aria-hidden="true">‹</span>')}</div>`;
}
// جملة الحالة تحت السلسلة
export function line(F){
 const s=sum(F);if(!s)return "";
 return `<div class="boh-s">المطلوب <b>${s.want}</b> · استُلم <b>${s.rec}</b>${s.dn>1?` <small>(عدد الدفعات: ${s.dn})</small>`:""}${s.open?` · لم يصل بعد <b>${s.open}</b>`:""}${s.cut?` · <span class="boh-x">أُلغي <b>${s.cut}</b></span>`:""}${!s.open&&!s.cut&&s.rec>=s.want?` · <span class="boh-ok">✓ اكتمل الاستلام</span>`:""}</div>`;
}
// سجل الاستلام: صنف × دفعة (المستلم فعلاً، والقادم بين قوسين)
export function hist(F,cur,open){
 if(!F)return "";const base=F.root||F.L[0],s=sum(F);
 const keys=[],W=new Map(),T=new Map();
 const add=x=>{const k=KEY(x);if(!W.has(k)){keys.push(x);W.set(k,0)}};
 rowsOf(base).forEach(x=>{add(x);W.set(KEY(x),W.get(KEY(x))+N(x.q))});
 F.L.forEach(o=>rowsOf(o).forEach(add));
 const G=F.L.map(o=>({o,g:got(o),q:new Map(rowsOf(o).map(x=>[KEY(x),N(x.q)]))}));
 const tot=G.map(()=>0);let tw=0,tr=0,tl=0;
 const body=keys.map(x=>{const k=KEY(x),w=W.get(k)||0;let r=0;
  const cells=G.map((c,i)=>{if(c.g){const v=c.g.has(k)?c.g.get(k):null;if(v==null)return `<td class="boh-n">—</td>`;r+=v;tot[i]+=v;const sh=c.q.get(k)-v;return `<td class="${sh>0?"boh-lo":""}">${v}${sh>0?`<small>من ${c.q.get(k)}</small>`:""}</td>`}
   return c.q.has(k)?`<td class="boh-p">${c.q.get(k)}<small>لم يصل بعد</small></td>`:`<td class="boh-n">—</td>`}).join("");
  const l=Math.max(0,w-r);tw+=w;tr+=r;tl+=l;
  return `<tr><td class="boh-k"><bdi dir="ltr">${E(x.k)}</bdi> <small><bdi dir="ltr">${E(x.c||"")} ${E(x.z||"")}</bdi></small></td><td>${w}</td>${cells}<td class="boh-r"><b>${r}</b></td><td class="${l?"boh-l":"boh-0"}">${l?l:"✓"}</td></tr>`}).join("");
 const head=G.map(c=>{const o=c.o,on=o.id===cur;return `<th class="${on?"on":""}"><button type="button" data-boh="${E(o.id)}">${lblOf(o,F)}</button><small>${c.g?"استُلم في "+dd(o.rcv&&o.rcv.at):stOf(o)}</small></th>`}).join("");
 const foot=G.map((c,i)=>c.g?`<td>${tot[i]}</td>`:`<td class="boh-p">${rowsOf(c.o).reduce((t,x)=>t+N(x.q),0)}<small>لم يصل بعد</small></td>`).join("");
 const who=G.filter(c=>c.g&&isObj(c.o.rcv)&&isObj(c.o.rcv.bp)&&c.o.rcv.bp.n).map(c=>`${lblOf(c.o,F)}: <b data-notr>${E(c.o.rcv.bp.n)}</b>`).join(" · ");
 return `<details class="boh-h"${open?" open":""}><summary>📋 سجل الاستلام <small>الدفعات المستلمة: ${s.dn} من ${F.L.length}</small></summary>
<div class="boh-w"><table><thead><tr><th>الصنف</th><th>المطلوب</th>${head}<th>المستلم</th><th>الباقي</th></tr></thead><tbody>${body}</tbody>
<tfoot><tr><td>الإجمالي</td><td>${tw}</td>${foot}<td class="boh-r"><b>${tr}</b></td><td class="${tl?"boh-l":"boh-0"}">${tl?tl:"✓"}</td></tr></tfoot></table></div>
${!F.root?`<p class="boh-m">الطلب الأصلي خارج الفترة المعروضة، فالمطلوب هنا = كميات أول دفعة ظاهرة.</p>`:""}${s.cut?`<p class="boh-m">أُلغي باك أوردر بالباقي (${s.cut} قطعة)، فلن يُرسل.</p>`:""}${who?`<p class="boh-m">أكّد الاستلام: ${who}</p>`:""}</details>`;
}
// كل اللي يتعرض في كارت الطلب
export function block(all,r,open){const F=fam(all,r);return F?`<div class="boh">${chain(F,r.id)}${line(F)}${hist(F,r.id,open)}</div>`:""}
// سطور الاستلام اللي مش باك أوردر (زيادة عن المطلوب) — دي بس اللي تفضل في «ملاحظات الاستلام»
export const extraLines=v=>(isObj(v)&&Array.isArray(v.lines)?v.lines:[]).filter(x=>isObj(x)&&!x.b);
let done=false;
export function css(){if(done||typeof document==="undefined")return;done=true;const s=document.createElement("style");s.id="boh-css";s.textContent=`
.boh{margin:0 18px 10px;display:grid;grid-template-columns:minmax(0,1fr);gap:6px;min-width:0}.boh-h{min-width:0}
#ml .boh-ch{flex-basis:100%}
.boh-ch{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}
.boh-t{font-size:13px;font-weight:700;color:var(--mut,#74687a);margin-inline-end:4px}
.boh-a{color:var(--mut,#a498a7);font-size:14px}
.boh-c{font:inherit;display:inline-grid;grid-auto-flow:column;align-items:baseline;gap:6px;border:1px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);color:var(--ink,#261c28);border-radius:8px;padding:3px 10px;cursor:pointer;font-size:13px;line-height:1.5}
.boh-c small{font-size:11px;color:var(--mut,#74687a)}.boh-c bdi{font-weight:700}
.boh-c i{font-style:normal;font-size:11px;border-radius:999px;padding:0 7px;background:#f6eee3;color:#5f3a59}
.boh-c.dn i{background:#e9ecd9;color:#3f4a22}.boh-c.op i{background:#e3f0fb;color:#1c4f86}
.boh-c:hover{border-color:#b48aab}.boh-c.on{border-color:#8a5a83;box-shadow:inset 0 0 0 1px #8a5a83;cursor:default}
.boh-s{font-size:13px;color:var(--mut,#74687a)}.boh-s b{color:var(--ink,#261c28)}.boh-ok{color:#6f7d45;font-weight:700}.boh-x{color:#8a2218}
.boh-h{border:1px solid var(--line,#e3d5c3);border-radius:10px;padding:4px 10px}
.boh-h summary{cursor:pointer;font-size:13px;font-weight:700;padding:3px 0}.boh-h summary small{font-weight:400;color:var(--mut,#74687a);margin-inline-start:6px}
.boh-w{overflow-x:auto;margin:6px 0}
.boh-w table{border-collapse:collapse;width:100%;font-size:13px;min-width:420px}
.boh-w th,.boh-w td{border-bottom:1px solid var(--line,#ebe0d1);padding:5px 8px;text-align:center;white-space:nowrap}
.boh-w th{font-size:12px;color:var(--mut,#74687a);font-weight:700;vertical-align:bottom}
.boh-w th small,.boh-w td small{display:block;font-size:10.5px;font-weight:400;color:var(--mut,#74687a)}
.boh-w th button{font:inherit;font-weight:700;border:0;background:none;color:#8a5a83;cursor:pointer;padding:0;text-decoration:underline;text-underline-offset:3px}
.boh-w th.on button{color:var(--ink,#261c28);text-decoration:none}
.boh-w th.on,.boh-w td.on{background:#f2e5ee}
.boh-w .boh-k{text-align:start}.boh-w .boh-k small{display:inline;font-size:12px}
.boh-w .boh-n{color:var(--mut,#a498a7)}.boh-w .boh-p{color:#1c4f86}.boh-w .boh-lo{color:#b8720f;font-weight:700}
.boh-w .boh-r{background:#f3edf1}.boh-w .boh-l{color:#8a2218;font-weight:700}.boh-w .boh-0{color:#6f7d45;font-weight:700}
.boh-w tfoot td{font-weight:700;border-bottom:0}
.boh-m{margin:4px 0;font-size:12px;color:var(--mut,#74687a)}
.rcb.bo{background:transparent;color:var(--mut,#74687a);padding:0;margin:0 18px 6px;font-size:13px}
:where([data-theme=dark]) .boh-c i{background:#382d3b;color:#cfb1c8}:where([data-theme=dark]) .boh-c.dn i{background:#262a1b;color:#b9c68a}:where([data-theme=dark]) .boh-c.op i{background:#14304d;color:#9cc7f0}
:where([data-theme=dark]) .boh-w th.on,:where([data-theme=dark]) .boh-w .boh-r{background:#282029}:where([data-theme=dark]) .boh-w .boh-p{color:#9cc7f0}:where([data-theme=dark]) .boh-x,:where([data-theme=dark]) .boh-w .boh-l{color:#f1a5a0}:where([data-theme=dark]) .boh-w th button{color:#cfb1c8}
#osh .boh{margin:0 0 14px}#osh .boh-c{background:#fffaf3;color:#261c28;border-color:#e3d5c3}#osh .boh-c.on{border-color:#8a5a83}#osh .boh-s b{color:#261c28}#osh .boh-h{border-color:#e3d5c3}
@media print{.boh-h{border:0}.boh-c{border:0}}`;document.head.appendChild(s)}
