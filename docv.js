// 🧾 (v519، 20 ديسمبر 2026) شاشة السند على طريقة أودو، المرحلة 2 من «السند والسيريال» (محمد: «شكل السند يكون في شكل سند حقيقي…
//   ويكون ظاهر على الجنب مين عمل إيه ومين عدّل»).
//   السند = رأس الشركة + رقم كبير + شريط الحالة + بيانات السند + جدول الأصناف + التوقيعات، وعلى الجنب «سجل السند».
//   «سجل السند» = أحداث الطلب نفسه (حقول الطلب: الإنشاء، التجهيز، السائق، التسليم، الاستلام، الإلغاء) + حركات الإدارة الحقيقية من السجل
//   (rpc doc_log: الاسم ونوع التغيير، للإدارة فقط). لو الدالة غير موجودة أو المستخدم فرع: أحداث الطلب فقط.
//   لا يكتب أي بيانات. الأزرار (بدء التجهيز، تعديل، إلغاء…) تنادي نفس أزرار الصفحة عبر ctx.act.
//   init(ctx): {role:"wh"|"br", list():كل الطلبات المحمّلة, log(id)?, acts(r)?:[[النص,الإجراء,الكلاس]], act(a,id)?, logo?, ship(br)?}
const N=v=>{v=Number(v);return isFinite(v)?v:0};
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const isObj=o=>!!o&&typeof o==="object";
const p2=n=>String(n).padStart(2,"0");
const hm=t=>{const d=new Date(t);return p2(d.getHours())+":"+p2(d.getMinutes())};
const dmy=t=>{const d=new Date(t);return p2(d.getDate())+"/"+p2(d.getMonth()+1)+"/"+d.getFullYear()};
const dayOf=t=>{const d=new Date(t),n=new Date(),y=new Date(n.getTime()-864e5);return d.toDateString()===n.toDateString()?"اليوم":d.toDateString()===y.toDateString()?"أمس":dmy(t)};
const STN={new:"جديد",prep:"قيد التجهيز",go:"في الطريق",done:"تم التسليم",recv:"تم الاستلام",cx:"ملغي"};
const ORD=["new","prep","go","done","recv"];
//   🎁 (v520) أكثر من سياق: open(id,ctx) يفتح بسياق آخر (الهدايا والعينات) غير سياق init. السياق العام يعطي ctx.model(r) =
//   {no,kind,crumb,stamp,why,steps,fields,table,notes,signs,events,say,bar,extra} ومعه same(r)، sig(r)، hold()، after(r)، onClose()، type.
let C=null,C0=null,CUR="",LOGS={},TOK=0;

const STYLE=`#dcv{display:none;position:fixed;inset:0;z-index:60;background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch;--dw:1220px;--dp:max(18px,calc((100% - var(--dw)) / 2))}
#dcv.on{display:block}#toast{z-index:99!important}
.dcv-top{position:sticky;top:0;z-index:2;background:var(--card);border-bottom:1px solid var(--line);padding:9px var(--dp);display:flex;align-items:center;gap:12px}
.dcv-b{font:inherit;cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:9px;padding:7px 15px;font-weight:700;white-space:nowrap}
.dcv-b:disabled{opacity:.4;cursor:default}.dcv-b.p{background:var(--acc);border-color:var(--acc);color:#fff}.dcv-b.d{color:#8a2218;border-color:#fdecea;background:#fdecea}
.dcv-cr{display:flex;flex-direction:column;line-height:1.35;min-width:0}.dcv-cr small{color:var(--acc);font-weight:700}.dcv-cr b{font-size:16px;direction:ltr;text-align:right}
.dcv-pg{margin-inline-start:auto;display:flex;align-items:center;gap:7px;color:var(--mut);font-size:13px;white-space:nowrap}.dcv-pg .dcv-b{padding:4px 12px}
.dcv-bar{display:flex;align-items:center;gap:8px;padding:14px var(--dp) 0;flex-wrap:wrap}
.dcv-st{margin-inline-start:auto;display:flex;overflow:auto;max-width:100%;padding:1px 0;scrollbar-width:none}.dcv-st::-webkit-scrollbar{display:none}
.dcv-st span{--a:11px;padding:7px 24px;font-size:13px;color:var(--mut);font-weight:700;white-space:nowrap;background:var(--card);margin-inline-start:-7px;clip-path:polygon(100% 0,var(--a) 0,0 50%,var(--a) 100%,100% 100%,calc(100% - var(--a)) 50%)}
.dcv-st span:first-child{margin-inline-start:0;border-start-start-radius:9px;border-end-start-radius:9px;clip-path:polygon(100% 0,var(--a) 0,0 50%,var(--a) 100%,100% 100%)}
.dcv-st span:last-child{border-start-end-radius:9px;border-end-end-radius:9px;clip-path:polygon(100% 0,0 0,0 100%,100% 100%,calc(100% - var(--a)) 50%)}.dcv-st span:only-child{clip-path:none}
[dir=ltr] .dcv-st span{clip-path:polygon(0 0,calc(100% - var(--a)) 0,100% 50%,calc(100% - var(--a)) 100%,0 100%,var(--a) 50%)}[dir=ltr] .dcv-st span:first-child{clip-path:polygon(0 0,calc(100% - var(--a)) 0,100% 50%,calc(100% - var(--a)) 100%,0 100%)}[dir=ltr] .dcv-st span:last-child{clip-path:polygon(0 0,100% 0,100% 100%,0 100%,var(--a) 50%)}
.dcv-st .ok{color:#3f4a22;background:#e9ecd9}.dcv-st .on{background:var(--acc);color:#fff}.dcv-st .x{background:#8a2218;color:#fff}
html[data-theme=dark] .dcv-st .ok{background:#262a1b;color:#b9c68a}
.dcv-w{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;padding:14px var(--dp) 44px;align-items:start}
.dcv-sh{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:28px 34px;position:relative;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.05),0 14px 30px -22px rgba(58,42,8,.45)}
.dcv-hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid var(--acc);padding-bottom:14px;margin-bottom:18px;gap:12px}
.dcv-co{display:flex;gap:12px;align-items:center}.dcv-co img{width:48px;height:48px;border-radius:10px;object-fit:contain;background:#2a1d2c;padding:5px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.dcv-co b{display:block;font-size:15.5px}.dcv-co small{color:var(--mut)}
.dcv-kd{text-align:end}.dcv-kd small{display:block;color:var(--mut);font-weight:700}.dcv-kd h2{margin:0;font-size:30px;font-weight:800;letter-spacing:.5px;direction:ltr;line-height:1.25;border:0;padding:0}
.dcv-fs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 40px;margin-bottom:18px}
.dcv-f{display:grid;grid-template-columns:118px minmax(0,1fr);gap:8px;padding:6px 0;border-bottom:1px dashed var(--line)}.dcv-f>span{color:var(--mut);font-weight:700}.dcv-f>b{font-weight:700;overflow-wrap:anywhere}
.dcv-lk{font:inherit;font-weight:800;color:var(--acc);background:none;border:0;padding:0;cursor:pointer;direction:ltr;text-decoration:underline}
.dcv-why{background:#fdecea;color:#8a2218;border-radius:10px;padding:9px 13px;margin-bottom:14px;font-weight:700}.dcv-why small{display:block;font-weight:600;opacity:.85}
.dcv-stamp{position:absolute;top:22px;inset-inline-start:42%;transform:rotate(-12deg);border:4px solid #8a2218;color:#8a2218;font-size:42px;font-weight:800;padding:0 26px;border-radius:12px;opacity:.55;pointer-events:none}
.dcv-tw{overflow:auto;border:1px solid var(--line);border-radius:10px}
.dcv-t{width:100%;border-collapse:collapse;min-width:430px}.dcv-t th{text-align:start;font-size:12.5px;color:var(--mut);padding:9px 10px;border-bottom:1px solid var(--line);background:var(--soft);white-space:nowrap}
.dcv-t td{padding:9px 10px;border-bottom:1px solid var(--line)}.dcv-t tr:last-child td{border-bottom:0}.dcv-t .n{text-align:center}.dcv-t tfoot td{font-weight:800;background:var(--soft);border-top:1px solid var(--line)}
.dcv-t .k{font-weight:800;direction:ltr;text-align:right}.dcv-t small{display:block;color:var(--mut);font-size:12px}.dcv-t .lo{color:#8a2218;font-weight:800}.dcv-t tbody.dcv-pp{display:none}@media print{.dcv-t tbody.dcv-pp{display:table-row-group}.dcv-t tbody:not(.dcv-pp):not(:only-of-type){display:none}}.dcv-t .dcv-kc{vertical-align:middle;border-inline-end:1px solid var(--line);white-space:nowrap}.dcv-t .dcv-cc{white-space:nowrap;font-weight:700}.dcv-t .dcv-zs{line-height:1}.dcv-t .dcv-nn{font-size:12.5px;color:var(--mut);min-width:90px}.dcv-ch{display:inline-flex;flex-direction:column;align-items:center;min-width:38px;margin:2px;border:1px solid #b48aab;border-radius:7px;overflow:hidden;vertical-align:top;text-align:center}.dcv-ch i{font-style:normal;font-size:11.5px;font-weight:700;background:#f2e5ee;color:#5f3a59;align-self:stretch;padding:2px 5px;border-bottom:1px solid #b48aab}.dcv-ch b{font-size:14px;padding:3px 6px}.dcv-ch u{text-decoration:none;font-size:12px;font-weight:800;align-self:stretch;padding:2px 5px;border-top:1px dashed #b48aab;color:var(--acc)}.dcv-ch.lo u{color:#8a2218}.dcv-ch.na{opacity:.6}.dcv-ch.na b{text-decoration:line-through}.dcv-ch.ad{border-style:dashed}.dcv-t .dcv-zs{min-width:270px}@media(max-width:640px){.dcv-t .dcv-zs{min-width:132px}.dcv-ch{min-width:29px;margin:1px}.dcv-ch i{padding:1px 3px}.dcv-ch b{padding:2px 4px}.dcv-t .dcv-nn{min-width:0;font-size:11px}.dcv-t .dcv-kc,.dcv-t .dcv-cc{font-size:12.5px}}html[data-theme=dark] .dcv-ch i{background:#3d2b40;color:#e3c8dd}@media print{.dcv-t th,.dcv-t td{padding:4px 6px!important}.dcv-ch{min-width:32px;margin:1px}.dcv-ch i{font-size:10.5px;padding:1px 4px}.dcv-ch b{font-size:12.5px;padding:1px 5px}.dcv-ch u{font-size:11px;padding:0 4px}.dcv-ch b{padding:0 5px}body.dcv-pr .dcv-hd{margin:0 0 10px!important;padding:10px 16px!important}body.dcv-pr .dcv-sg{margin-top:16px!important}body.dcv-pr .dcv-ft{margin-top:8px!important}body.dcv-pr .dcv-f{padding-top:5px!important;padding-bottom:5px!important}}.dcv-t tr.na td{color:var(--mut);text-decoration:line-through}
.dcv-tag{display:inline-block;border-radius:99px;padding:0 9px;font-size:11.5px;font-weight:700;background:var(--soft);color:var(--acc);margin-inline-start:6px;text-decoration:none}
.dcv-nt{margin-top:14px;background:var(--soft);border-radius:10px;padding:9px 13px}.dcv-nt b{color:var(--mut);font-weight:700}
.dcv-sg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:34px}.dcv-sg div{border-top:1px solid var(--mut);padding-top:6px;text-align:center;color:var(--mut);font-size:12.5px}.dcv-sg b{display:block;color:var(--ink);min-height:22px;overflow-wrap:anywhere}
.dcv-ft{margin-top:18px;color:var(--mut);font-size:12px;text-align:center}
.dcv-lg{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;position:sticky;top:66px;max-height:calc(100vh - 150px);overflow:auto;box-shadow:0 1px 2px rgba(0,0,0,.05)}
html.dcv-open #tzn,html.dcv-open #tzt{visibility:hidden!important;pointer-events:none!important}html.dcv-open,html.dcv-open body{overflow:hidden!important}
.dcl-w{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:auto;box-shadow:0 1px 2px rgba(0,0,0,.05),0 10px 26px -20px rgba(58,42,8,.45)}
.dcl{width:100%;border-collapse:collapse}.dcl th{text-align:start;font-size:12.5px;color:var(--mut);font-weight:700;padding:11px 14px;background:var(--soft);border-bottom:1px solid var(--line);white-space:nowrap;position:sticky;top:0}
.dcl td{padding:11px 14px;border-bottom:1px solid var(--line);vertical-align:middle}.dcl tbody tr{cursor:pointer;transition:background .15s}.dcl tbody tr:hover{background:var(--soft)}
.dcl tbody tr:hover .dcl-no{color:var(--acc)}.dcl .dcl-no{font-weight:800;white-space:nowrap}.dcl .dcl-br{font-weight:700}.dcl .dcl-n{text-align:center}.dcl .dcl-st{text-align:end;white-space:nowrap}.dcl small{display:block;color:var(--mut);font-size:12px}
.dcl tr.dcl-cx td{color:var(--mut)}.dcl tr.dcl-cx .dcl-no{text-decoration:line-through}.dcl tfoot td{background:var(--soft);font-weight:800;border-bottom:0;color:var(--mut)}
.dcl-gs{display:inline-flex;gap:4px;flex-wrap:wrap;margin-inline-start:8px;vertical-align:middle}.dcl-g{border-radius:99px;padding:0 8px;font-size:11.5px;font-weight:700;background:var(--soft);color:var(--mut)}.dcl-g.bo{background:#e3f0fb;color:#1c4f86}.dcl-g.cx{background:#fdecea;color:#8a2218}
.dcl-p{display:inline-block;border-radius:99px;padding:3px 13px;font-size:12.5px;font-weight:800;background:var(--soft)}.dcl-p.new{background:#f2e5ee;color:#5f3a59}.dcl-p.prep{background:#d9ecf0;color:#0f5357}.dcl-p.go{background:#e3f0fb;color:#1c4f86}.dcl-p.done,.dcl-p.recv{background:#e9ecd9;color:#3f4a22}.dcl-p.cx{background:#fdecea;color:#8a2218}
html[data-theme=dark] .dcl-p.new{background:#3d2b40;color:#e3c8dd}html[data-theme=dark] .dcl-p.prep{background:#12383f;color:#8bd3e0}html[data-theme=dark] .dcl-p.done,html[data-theme=dark] .dcl-p.recv{background:#262a1b;color:#b9c68a}
.dcl-e{background:var(--card);border:1px dashed var(--line);border-radius:16px;padding:34px;text-align:center;color:var(--mut)}
.dcl-vw{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--card)}.dcl-vw button{font:inherit;border:0;background:none;color:var(--mut);padding:7px 13px;cursor:pointer;font-weight:700}.dcl-vw button.on{background:var(--acc);color:#fff}
@media(max-width:760px){.dcl-h{display:none}.dcl{font-size:13px}.dcl th,.dcl td{padding:10px 6px}.dcl th:first-child,.dcl td:first-child{padding-inline-start:10px}.dcl th:last-child,.dcl td:last-child{padding-inline-end:10px}.dcl-gs{display:flex;margin:3px 0 0}.dcl-p{padding:2px 8px;font-size:11.5px}.dcl .dcl-br{overflow-wrap:anywhere}}
.dcv-lg h3{margin:0 0 6px;font-size:15px;display:flex;justify-content:space-between;align-items:baseline;border:0;padding:0}.dcv-lg h3 small{color:var(--mut);font-weight:700;font-size:12.5px}
.dcv-day{display:flex;align-items:center;gap:10px;color:var(--mut);font-size:12px;font-weight:700;margin:12px 0 6px}.dcv-day:before,.dcv-day:after{content:"";flex:1;height:1px;background:var(--line)}
.dcv-m{display:grid;grid-template-columns:34px minmax(0,1fr);gap:10px;padding:7px 0}
.dcv-av{width:34px;height:34px;border-radius:10px;background:var(--acc);color:#fff;display:grid;place-items:center;font-weight:800;font-size:15px}
.dcv-av.br{background:var(--prep,#1d8a99)}.dcv-av.dr{background:var(--done,#6f7d45)}.dcv-av.sy{background:var(--mut)}.dcv-av.cx{background:#8a2218}
.dcv-m b{font-size:13.5px}.dcv-m time{color:var(--mut);font-size:12px;margin-inline-start:9px;direction:ltr;display:inline-block}.dcv-m p{margin:1px 0 0;font-size:13.5px;line-height:1.6;overflow-wrap:anywhere}
.dcv-m p i{font-style:normal;color:var(--mut)}.dcv-m p u{text-decoration:none;color:var(--acc);font-weight:800}
.dcv-lgn{color:var(--mut);font-size:12px;margin-top:10px;border-top:1px dashed var(--line);padding-top:8px}
.dcv-nw{white-space:nowrap}.dcv-c{min-width:0}.dcv-x{margin-top:14px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}.dcv-x:empty{display:none}
.dcv-set{display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap}.dcv-set input{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:9px;padding:7px 11px;width:190px;max-width:100%}
.dcv-rep{background:var(--soft);border-radius:10px;padding:9px 13px;margin-bottom:12px;font-size:13.5px}.dcv-rep div{color:var(--mut);font-size:12.5px;margin-top:3px}
.dcv-top{border-bottom:2px solid var(--acc)}.dcv-cr small{color:var(--acc)}
.dcv-hd{margin:-28px -34px 20px;padding:22px 34px;background:#5f3a59;border-bottom:0;color:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.dcv-hd .dcv-co b,.dcv-hd .dcv-kd h2{color:#fff}.dcv-hd .dcv-co small,.dcv-hd .dcv-kd small{color:#e3c8dd}.dcv-hd .dcv-co img{background:#fff1;border:1px solid #e3c8dd}
.dcv-stamp{top:118px;background:var(--card)}
.dcv-f>span{color:#5f3a59}.dcv-f{border-bottom-style:solid}.dcv-sh,.dcv-lg,.dcl-w{border-color:#b48aab}
.dcv-t th,.dcl th{background:#f2e5ee;color:#5f3a59;border-bottom:2px solid var(--acc)}.dcv-t tfoot td,.dcl tfoot td{background:#f2e5ee;color:#5f3a59}.dcv-tw{border-color:#b48aab}
.dcl .dcl-no{color:#5f3a59}.dcl tbody tr:hover{background:#f2e5ee}
.dcv-lg{border-top:4px solid var(--acc);min-height:calc(100vh - 222px);max-height:calc(100vh - 86px)}.dcv-lg h3{color:#5f3a59;border-bottom:1px solid var(--line);padding-bottom:10px;margin-bottom:8px}
.dcv-sg div{border-top-color:#5f3a59}
html[data-theme=dark] .dcv-f>span,html[data-theme=dark] .dcv-lg h3,html[data-theme=dark] .dcl .dcl-no{color:#e3c8dd}html[data-theme=dark] .dcv-t th,html[data-theme=dark] .dcl th,html[data-theme=dark] .dcv-t tfoot td,html[data-theme=dark] .dcl tfoot td,html[data-theme=dark] .dcl tbody tr:hover{background:#3d2b40;color:#e3c8dd}
html[data-theme=dark] .dcv-sh,html[data-theme=dark] .dcv-lg,html[data-theme=dark] .dcl-w,html[data-theme=dark] .dcv-tw{border-color:#5f3a59}html[data-theme=dark] .dcv-sg div{border-top-color:#e3c8dd}
.dcv-w{gap:0;align-items:stretch}.dcv-c{display:flex}.dcv-c>.dcv-sh{flex:1;border-start-end-radius:0;border-end-end-radius:0;box-shadow:none}
.dcv-lg{position:static;max-height:none;border-top:1px solid #b48aab;border-inline-start:1px solid var(--line);border-start-start-radius:0;border-end-start-radius:0;box-shadow:none;padding:0 18px 18px;background:var(--card)}
.dcv-c>.dcv-sh{border-inline-end:0}
.dcv-w{filter:drop-shadow(0 14px 22px rgba(58,42,8,.13))}
.dcv-lg h3{margin:0 -18px 12px;padding:22px 18px;min-height:98px;box-sizing:border-box;align-items:center;background:#5f3a59;color:#fff;border:0;border-start-end-radius:15px}.dcv-lg h3 small{color:#e3c8dd}
html[data-theme=dark] .dcv-lg h3{color:#fff}
.dcv-at{background:var(--soft);border:1px solid #b48aab;border-radius:12px;padding:10px 12px;margin-bottom:12px}.dcv-at h4,.dcv-ah{margin:0 0 8px;font-size:13px;color:#5f3a59;font-weight:800;border:0;padding:0}.dcv-at .dcv-rep:last-child{margin-bottom:0}.dcv-at .dcv-b{width:100%}
html[data-theme=dark] .dcv-at h4,html[data-theme=dark] .dcv-ah{color:#e3c8dd}html[data-theme=dark] .dcv-at{border-color:#5f3a59}
#dcv.nar .dcv-w{grid-template-columns:minmax(0,1fr)}#dcv.nar .dcv-lg{min-height:0;border-inline-start:1px solid #b48aab;border-top:0;border-radius:0 0 16px 16px}#dcv.nar .dcv-lg h3{border-radius:0;min-height:0;padding:14px 18px}#dcv.nar .dcv-c>.dcv-sh{border-radius:16px 16px 0 0;border-inline-end:1px solid #b48aab}
@media(max-width:980px){#dcv{--dp:10px}.dcv-w{grid-template-columns:minmax(0,1fr);padding:10px 10px 40px}.dcv-st span{padding:7px 18px;--a:9px}.dcv-fs{grid-template-columns:minmax(0,1fr)}.dcv-sh{padding:16px 14px}.dcv-kd h2{font-size:22px}.dcv-f{grid-template-columns:100px minmax(0,1fr)}
 .dcv-top{padding:8px 10px;gap:8px}.dcv-bar{padding:10px 10px 0}.dcv-st{margin:0;width:100%}.dcv-sh{box-shadow:none}.dcv-hd{margin:-16px -14px 16px;padding:16px 14px}.dcv-stamp{top:150px}.dcv-lg{min-height:0;max-height:none}.dcv-sg{gap:8px;margin-top:24px}.dcv-stamp{font-size:26px;top:12px;inset-inline-start:auto;inset-inline-end:14px}.dcv-pg span{display:none}.dcv-hd{flex-direction:column-reverse;align-items:stretch}.dcv-kd{text-align:start}.dcv-t{min-width:0}.dcv-t th,.dcv-t td{padding:8px 5px}.dcv-t th{white-space:normal}}
@media print{body.dcv-pr>*:not(#dcv){display:none!important}body.dcv-pr{background:#fff!important}
 body.dcv-pr #dcv{position:static!important;display:block!important;overflow:visible!important;background:#fff!important;box-shadow:none!important}body.dcv-pr .dcv-sh{box-shadow:none}body.dcv-pr .dcv-hd{margin:0 0 18px;padding:16px 20px;border-radius:10px}
 body.dcv-pr .dcv-top,body.dcv-pr .dcv-bar,body.dcv-pr .dcv-lg,body.dcv-pr .dcv-x{display:none!important}
 body.dcv-pr .dcv-w{display:block;padding:0;max-width:none}body.dcv-pr .dcv-sh{border:0;border-radius:0;padding:0}body.dcv-pr .dcv-tw{overflow:visible}
 body.dcv-pr .dcv-sh{background:#fff}body.dcv-pr .dcv-hd{flex-direction:row;align-items:flex-start}body.dcv-pr .dcv-kd{text-align:end}body.dcv-pr .dcv-kd h2{font-size:28px}
 body.dcv-pr .dcv-fs{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 28px}body.dcv-pr .dcv-f{grid-template-columns:104px minmax(0,1fr)}body.dcv-pr .dcv-t{min-width:0}body.dcv-pr .dcv-stamp{top:22px;inset-inline-start:42%;inset-inline-end:auto;font-size:36px}
 body.dcv-pr .dcv-t tr{break-inside:avoid}body.dcv-pr .dcv-sg{break-inside:avoid}}`;
export function css(){if(typeof document==="undefined"||document.getElementById("dcv-css"))return;const s=document.createElement("style");s.id="dcv-css";s.textContent=STYLE;document.head.appendChild(s)}

// ===== الحساب (نقي، يُختبر في node) =====
const kindOf=r=>r.tr?"سند تحويل بين الفروع":isObj(r.bo)?"سند طلب فرع · باك أوردر":"سند طلب فرع";
const brName=r=>String(r.brn||r.br||"").slice(0,60);
// الكمية المستلمة لكل سطر: من rcv.lines (i = رقم السطر) وإلا الكمية كاملة بعد تأكيد الاستلام، وإلا غير معروفة (null)
export function gotOf(r){const rows=Array.isArray(r.rows)?r.rows:[],L=isObj(r.rcv)&&Array.isArray(r.rcv.lines)?r.rcv.lines:[];
  return rows.map((x,j)=>{if(!isObj(x)||x.na)return null;if(r.st!=="recv")return null;
    const l=L.find(y=>isObj(y)&&(N(y.i)===j&&y.i!=null&&String(y.k)===String(x.k)))||L.find(y=>isObj(y)&&y.i==null&&String(y.k)===String(x.k)&&String(y.c||"")===String(x.c||"")&&String(y.z||"")===String(x.z||""));
    return l?N(l.r):N(x.q)})}
// أحداث الطلب من حقوله. كل حدث: {t,who,kd:(wh|br|dr|sy|cx),tx:HTML آمن,m:دالة تطابق حركة السجل}
export function events(r,ship){const ev=[],has=(o,x)=>Array.isArray(o.k)&&o.k.indexOf(x)>=0,stIs=s=>o=>has(o,"st")&&o.s===s;
  const wh=r.by==="wh",trn=r.tr&&r.tr.fr?String(r.tr.frn||r.tr.fr).slice(0,40):"";
  if(N(r.ts)){
    if(isObj(r.bo))ev.push({t:N(r.ts),who:"النظام",kd:"sy",tx:`أنشأ هذا السند بالباقي من <u dir="ltr">${E(r.bo.no||"")}</u> <i>(باك أوردر)</i>`,m:null});
    else ev.push({t:N(r.ts),who:wh?String(r.byn||"المستودع").slice(0,60):brName(r),kd:wh?"wh":"br",tx:r.tr?`أنشأ تحويلاً من <u dir="ltr">${E(trn)}</u> إلى <u dir="ltr">${E(brName(r))}</u>`:wh?`أنشأ الطلب للفرع <u dir="ltr">${E(brName(r))}</u>`:"أرسل الطلب إلى المستودع",m:o=>o.op==="set"})}
  if(isObj(r.prep)&&N(r.prep.at)){const nm=Array.isArray(r.prep.names)?r.prep.names.filter(Boolean).map(x=>String(x).slice(0,40)):[];
    ev.push({t:N(r.prep.at),who:"المستودع",kd:"wh",tx:"بدأ التجهيز"+(nm.length?` <i>(جهّزه: ${E(nm.join("، "))})</i>`:""),m:o=>stIs("prep")(o)||has(o,"prep")})}
  if(N(r.rdy))ev.push({t:N(r.rdy),who:trn||"الفرع المُرسِل",kd:"br",tx:"جهّز التحويل، وهو جاهز للسائق",m:null});
  if(N(r.pdn))ev.push({t:N(r.pdn),who:"المستودع",kd:"wh",tx:"تم التجهيز، وهو بانتظار السائق",m:o=>has(o,"pdn")});
  if(N(r.eat))ev.push({t:N(r.eat),who:String(r.edn||"المستودع").slice(0,60),kd:"wh",tx:"عدّل أصناف السند",m:o=>has(o,"rows")});
  if(isObj(r.asg)&&N(r.asg.at)&&r.asg.drvn)ev.push({t:N(r.asg.at),who:"المستودع",kd:"wh",tx:`عيّن السائق <u>${E(String(r.asg.drvn).slice(0,40))}</u>${r.asg.carn?` <i>(${E(String(r.asg.carn).slice(0,40))})</i>`:""}`,m:o=>has(o,"asg")});
  const drv=isObj(r.asg)&&r.asg.drvn?String(r.asg.drvn).slice(0,40):"السائق";
  if(N(r.dep))ev.push({t:N(r.dep),who:drv,kd:"dr",tx:ship?"خرج بالطلب إلى شركة الشحن":r.tr?`خرج لاستلام التحويل من <u dir="ltr">${E(trn)}</u>`:"خرج بالطلب من المستودع",m:stIs("go")});
  if(N(r.pk))ev.push({t:N(r.pk),who:drv,kd:"dr",tx:`استلم التحويل من <u dir="ltr">${E(trn)}</u>`,m:null});
  if(N(r.dlv)){const pd=isObj(r.pod)?r.pod:{};
    ev.push({t:N(r.dlv),who:drv,kd:"dr",tx:(ship?"سلّم الطلب لشركة الشحن":"سلّم الطلب")+(pd.name?` <i>(استلم: ${E(String(pd.name).slice(0,40))})</i>`:"")+(pd.co?` <i>· ${E(String(pd.co).slice(0,40))}${pd.wb?" · بوليصة "+E(String(pd.wb).slice(0,40)):""}</i>`:""),m:stIs("done")})}
  if(isObj(r.rcv)&&N(r.rcv.at)){const L=Array.isArray(r.rcv.lines)?r.rcv.lines:[],miss=L.filter(y=>isObj(y)&&y.b).reduce((s,y)=>s+Math.max(0,N(y.q)-N(y.r)),0);
    const who=isObj(r.rcv.bp)&&r.rcv.bp.n?String(r.rcv.bp.n).slice(0,40):r.br==="001"?"المستودع":brName(r);
    ev.push({t:N(r.rcv.at),who,kd:r.br==="001"?"wh":"br",tx:(r.rcv.ok===false?"أكّد الاستلام بملاحظات":"أكّد الاستلام كاملاً")+(miss?` <i>(لم يصل ${miss} قطعة${isObj(r.bk)&&r.bk.no?"، والباقي في "+`<u dir="ltr">${E(r.bk.no)}</u>`:""})</i>`:"")+(r.rcv.note?`<br><i>«<span data-notr>${E(String(r.rcv.note).slice(0,300))}</span>»</i>`:""),m:stIs("recv")})}
  if(r.st==="cx"&&isObj(r.cx)&&N(r.cx.at))ev.push({t:N(r.cx.at),who:String(r.cx.n||"المستودع").slice(0,60),kd:"cx",tx:`ألغى السند <i>(كان «${E(STN[r.cx.fr]||"جديد")}»)</i><br><i>السبب: «<span data-notr>${E(String(r.cx.why||"").slice(0,200))}</span>»</i>`,m:stIs("cx")});
  return ev.sort((a,b)=>a.t-b.t)}
// جملة حركة السجل (الإدارة) التي ليس لها حدث في حقول الطلب
const KL={rows:"الأصناف",gn:"الملاحظات",asg:"السائق",prep:"من جهّز الطلب",qa:"مراجعة ملاحظات الاستلام",dr:"المسؤول",br:"الفرع",brn:"الفرع",pod:"إثبات التسليم",eta:"موعد الوصول",dt:"التاريخ"};
export function sayLog(o){const k=Array.isArray(o.k)?o.k:[];
  if(o.op==="set")return "حفظ السند";if(o.op==="del")return "حذف السند";
  if(k.indexOf("st")>=0&&STN[o.s])return `غيّر الحالة إلى <u>${E(STN[o.s])}</u>`;
  const f=[];k.forEach(x=>{const l=KL[x];if(l&&f.indexOf(l)<0)f.push(l)});
  return f.length?`عدّل: <u>${E(f.join("، "))}</u>`:"حدّث السند"}
// الدمج: حركة السجل القريبة (3 دقائق) من حدث مطابق تعطيه اسم صاحبها الحقيقي، وما بقي من السجل يُضاف سطراً
export function timeline(r,log,ship){return merge(events(r,ship),log,sayLog)}
export function merge(ev,log,say){ev=(Array.isArray(ev)?ev:[]).slice().sort((a,b)=>a.t-b.t);say=say||sayLog;const L=(Array.isArray(log)?log:[]).filter(o=>isObj(o)&&N(o.ts)).map(o=>({o,used:false}));
  ev.forEach(e=>{if(!e.m)return;let best=null;L.forEach(x=>{if(x.used)return;let ok=false;try{ok=!!e.m(x.o)}catch(z){}if(!ok)return;const d=Math.abs(N(x.o.ts)-e.t);if(d<=18e4&&(!best||d<best.d))best={x,d}});
    if(best){best.x.used=true;if(best.x.o.n&&e.kd!=="br"&&e.kd!=="dr")e.who=String(best.x.o.n).slice(0,60);else if(best.x.o.n&&(e.kd==="dr"||e.kd==="br")){e.who=String(best.x.o.n).slice(0,60);e.kd="wh"}e.real=true}});
  const out=ev.map(e=>({t:e.t,who:e.who,kd:e.kd,tx:e.tx,real:!!e.real}));
  L.forEach(x=>{if(x.used)return;if(x.o.op==="set"&&ev.length&&Math.abs(N(x.o.ts)-ev[0].t)<=18e4)return;out.push({t:N(x.o.ts),who:String(x.o.n||"المستودع").slice(0,60),kd:"wh",tx:say(x.o),real:true})});
  return out.sort((a,b)=>a.t-b.t)}
// شريط الحالة: [[النص,الكلاس]]
export function stepsOf(r){const cxd=r.st==="cx",cur=cxd?ORD.indexOf(isObj(r.cx)?r.cx.fr:"new"):ORD.indexOf(r.st),at=cur<0?0:cur;
  const a=ORD.map((s,i)=>[STN[s],cxd?(i<=at?"ok":""):(i<at||r.st==="recv"?"ok":i===at?"on":"")]);if(cxd)a.splice(at+1,ORD.length,[STN.cx,"x"]);return a}

// ===== 🎁 (v520) سند الهدية والعينة (نقي، يُختبر في node) =====
const GST={pend:"بانتظار الاعتماد",ok:"معتمدة",set:"تمت التسوية",no:"مرفوضة",cx:"ملغاة"};
const gSmp=r=>r.why==="عينة",gRet=r=>isObj(r.rb)?N(r.rb.q):0,gNet=r=>Math.max(0,N(r.pcs)-gRet(r));
// مراحل السند: التسجيل ← الاعتماد ← (رجوع العينة) ← التسوية. المرفوض والملغي يقفان عند مرحلتهما
export function giftSteps(r){if(r.st==="no")return [["تسجيل السند","ok"],[GST.no,"x"]];
  const S=[["تسجيل السند","reg"],["اعتماد السند","ap"]];if(gSmp(r)&&r.rt===true)S.push(["رجوع العينة","rb"]);S.push(["تسوية السند","set"]);
  const st=r.st==="cx"?(isObj(r.cx)&&r.cx.fr?r.cx.fr:"pend"):r.st;if(st==="no")return [["تسجيل السند","ok"],[GST.no,"ok"],[GST.cx,"x"]];
  const done={reg:true,ap:st==="ok"||st==="set",rb:isObj(r.rb)||st==="set",set:st==="set"},cur=S.findIndex(x=>!done[x[1]]);
  const a=S.map((x,i)=>[x[0],done[x[1]]?"ok":i===cur?"on":""]);
  return r.st==="cx"?a.slice(0,cur<0?S.length:cur).concat([[GST.cx,"x"]]):a}
export function giftEvents(r){const ev=[],has=(o,x)=>Array.isArray(o.k)&&o.k.indexOf(x)>=0,smp=gSmp(r),by=isObj(r.by)?r.by:{},ap=isObj(r.ap)?r.ap:null,to=isObj(r.to)?r.to:{};
  const brKd=/^\d+@tasooma\.app$/i.test(String(by.e||""))?"br":"wh",rej=!!ap&&(r.st==="no"||(r.st==="cx"&&isObj(r.cx)&&r.cx.fr==="no"));
  if(N(r.ts))ev.push({t:N(r.ts),who:String(by.n||r.brn||"—").slice(0,60),kd:brKd,tx:(smp?"سجّل العينة للمستلم":"سجّل الهدية للمستلم")+` <u data-notr>${E(String(to.n||"").slice(0,60))}</u>`,m:o=>o.op==="set"});
  if(ap&&N(ap.at))ev.push({t:N(ap.at),who:String(ap.n||"مدير التسويق").slice(0,60),kd:rej?"cx":"wh",tx:rej?`رفض السند${ap.note?`<br><i>السبب: «<span data-notr>${E(String(ap.note).slice(0,300))}</span>»</i>`:""}`:"اعتمد السند"+(smp?(r.rt===true?" <i>(العينة سترجع)</i>":r.rt===false?" <i>(العينة لا ترجع)</i>":""):""),m:o=>has(o,"st")&&(o.s==="ok"||o.s==="no")});
  if(isObj(r.rb)&&N(r.rb.at))ev.push({t:N(r.rb.at),who:String(r.rb.n||"—").slice(0,60),kd:r.br==="WH"?"wh":"br",tx:`سجّل رجوع <u>${N(r.rb.q)}</u> قطعة من العينة <i>(الصافي ${gNet(r)})</i>`+(r.rb.note?`<br><i>«<span data-notr>${E(String(r.rb.note).slice(0,200))}</span>»</i>`:""),m:o=>has(o,"rb")});
  if(isObj(r.sa)&&N(r.sa.at))ev.push({t:N(r.sa.at),who:String(r.sa.n||"المحاسب").slice(0,60),kd:"wh",tx:`سوّى السند بمرجع <u dir="ltr">${E(String(r.sa.ref||"").slice(0,60))}</u> <i>(الصافي ${N(r.sa.net!=null?r.sa.net:gNet(r))} قطعة)</i>`,m:o=>has(o,"st")&&o.s==="set"});
  if(r.st==="cx"&&isObj(r.cx)&&N(r.cx.at))ev.push({t:N(r.cx.at),who:String(r.cx.n||"—").slice(0,60),kd:"cx",tx:`ألغى السند <i>(كان «${E(GST[r.cx.fr]||GST.pend)}»)</i><br><i>السبب: «<span data-notr>${E(String(r.cx.why||"").slice(0,200))}</span>»</i>`,m:o=>has(o,"st")&&o.s==="cx"});
  return ev.sort((a,b)=>a.t-b.t)}
const GKL={rows:"الأصناف",to:"المستلم",why:"البند",note:"الملاحظات",img:"صورة السند",dt:"التاريخ",br:"الجهة الصارفة",brn:"الجهة الصارفة",rb:"رجوع العينة",rt:"رجوع العينة",sa:"تسوية السند"};
export function giftSay(o){const k=Array.isArray(o.k)?o.k:[];if(o.op==="set")return "حفظ السند";if(o.op==="del")return "حذف السند";
  if(k.indexOf("st")>=0&&GST[o.s])return `غيّر الحالة إلى <u>${E(GST[o.s])}</u>`;
  const f=[];k.forEach(x=>{const l=GKL[x];if(l&&f.indexOf(l)<0)f.push(l)});return f.length?`عدّل: <u>${E(f.join("، "))}</u>`:"حدّث السند"}
// النموذج العام للعرض. h: {brName(code)}
export function giftModel(r,h){h=h||{};const smp=gSmp(r),rows=Array.isArray(r.rows)?r.rows.filter(isObj):[],rl=isObj(r.rb)&&Array.isArray(r.rb.lines)?r.rb.lines:null,ap=isObj(r.ap)?r.ap:null,sa=isObj(r.sa)?r.sa:null;
  const cxd=r.st==="cx"&&isObj(r.cx),to=isObj(r.to)?r.to:{},by=isObj(r.by)?r.by:{},st=GST[r.st]?r.st:"pend",rej=!!ap&&(r.st==="no"||(cxd&&r.cx.fr==="no")),apd=!!ap&&!rej;
  const frm=String(r.brn||(h.brName?h.brName(r.br):r.br)||"").slice(0,60),when=t=>N(t)?`<span class="dcv-nw">${dmy(N(t))} · ${hm(N(t))}</span>`:"";
  const body=rows.map((x,j)=>`<tr><td class="n">${j+1}</td><td class="k"><bdi dir="ltr">${E(x.k)}</bdi>${x.n?`<small data-notr>${E(x.n)}</small>`:""}</td><td data-notr>${E(x.c||"—")}</td><td class="n" data-notr>${E(x.z||"—")}</td><td class="n"><b>${N(x.q)}</b></td>${rl?`<td class="n">${N(rl[j])}</td>`:""}</tr>`).join("");
  const table=`<table class="dcv-t"><thead><tr><th class="n">#</th><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">العدد</th>${rl?`<th class="n">رجع</th>`:""}</tr></thead><tbody>${body||`<tr><td colspan="6" class="n">لا أصناف في السند</td></tr>`}</tbody>
<tfoot><tr><td colspan="4">الإجمالي · عدد الأصناف: ${rows.length}</td><td class="n">${N(r.pcs)}</td>${rl?`<td class="n">${gRet(r)}</td>`:""}</tr>${isObj(r.rb)?`<tr><td colspan="4">الصافي بعد الرجوع</td><td class="n" colspan="${rl?2:1}">${gNet(r)}</td></tr>`:""}</tfoot></table>`;
  const why=cxd?`<div class="dcv-why">سبب الإلغاء: <span data-notr>${E(String(r.cx.why||"").slice(0,200))}</span><small>ألغاه <span data-notr>${E(String(r.cx.n||"").slice(0,60))}</span>${N(r.cx.at)?" · "+dmy(N(r.cx.at))+" "+hm(N(r.cx.at)):""} · السند محفوظ برقمه ولا يُحذف</small></div>`
    :r.st==="no"?`<div class="dcv-why">سبب الرفض: <span data-notr>${E(String(ap&&ap.note||"").slice(0,300))}</span><small>رفضه <span data-notr>${E(String(ap&&ap.n||"").slice(0,60))}</span>${ap&&N(ap.at)?" · "+dmy(N(ap.at))+" "+hm(N(ap.at)):""}</small></div>`:"";
  const retTx=!smp||r.rt==null?"":r.rt===true?(isObj(r.rb)?`رجع ${gRet(r)} من ${N(r.pcs)}${N(r.rb.at)?` <span class="dcv-tag">${dmy(N(r.rb.at))}</span>`:""}`:"سترجع · لم ترجع بعد"):"لا ترجع";
  const fields=[["المستلم",`<span data-notr>${E(String(to.n||"").slice(0,80))}</span>${to.ph?` <span class="dcv-tag"><bdi dir="ltr">${E(String(to.ph).slice(0,20))}</bdi></span>`:""}`],["الجهة الصارفة",`<bdi dir="ltr">${E(frm)}</bdi>`],
    ["النوع",smp?"عينة":"هدية"],["البند",smp?"":`<span data-notr>${E(String(r.why||"").slice(0,60))}</span>`],["تاريخ السند",when(r.ts)||E(r.dt||"")],["الحالة",E(GST[st])],
    ["أنشأه",`<span data-notr>${E(String(by.n||"").slice(0,60))}</span>`],["اعتمده",apd?`<span data-notr>${E(String(ap.n||"").slice(0,60))}</span>${N(ap.at)?` <span class="dcv-tag">${dmy(N(ap.at))}</span>`:""}`:""],
    ["رجوع العينة",retTx],["مرجع التسوية",sa?`<bdi dir="ltr" data-notr>${E(String(sa.ref||"").slice(0,60))}</bdi>${N(sa.at)?` <span class="dcv-tag">${dmy(N(sa.at))}</span>`:""}`:st==="ok"?"لم يُسوَّ بعد":""],["مرفق",r.img?"صورة السند مرفقة":""]];
  const notes=[];if(r.note)notes.push(`<b>ملاحظات السند:</b> <span data-notr>${E(String(r.note).slice(0,600))}</span>`);if(isObj(r.rb)&&r.rb.note)notes.push(`<b>ملاحظة الرجوع:</b> <span data-notr>${E(String(r.rb.note).slice(0,200))}</span>`);
  return {no:String(r.no||""),kind:smp?"سند صرف عينة":"سند صرف هدية",crumb:smp?"العينات":"الهدايا",stamp:cxd?"ملغي":r.st==="no"?"مرفوض":"",why,steps:giftSteps(r),fields,table,notes,
    signs:[[String(by.n||"").slice(0,60),"أنشأه"],[apd?String(ap.n||"").slice(0,60):"","اعتمده"],[sa?String(sa.n||"").slice(0,60):"","المحاسب"]],events:giftEvents(r),say:giftSay,
    sig:[r.st,ap?N(ap.at):0,isObj(r.rb)?N(r.rb.at):0,sa?N(sa.at):0,cxd?N(r.cx.at):0,rows.length,N(r.pcs),String(r.note||"").length,r.img?1:0].join("|")}}

// ===== 🧾 (v523، المرحلة 4 من «السند والسيريال») اليوني فورم والصيانة: نفس شاشة السند وسجله =====
const whenH=t=>N(t)?`<span class="dcv-nw">${dmy(N(t))} · ${hm(N(t))}</span>`:"",tagD=t=>N(t)?` <span class="dcv-tag">${dmy(N(t))}</span>`:"",nmH=(s,n)=>`<bdi data-notr>${E(String(s||"").slice(0,n||60))}</bdi>`;
const UST={pend:"بانتظار الاعتماد",ok:"معتمد · بانتظار الاستلام",rcv:"استُلم · بانتظار التسوية",set:"تمت التسوية",no:"مرفوض",cx:"ملغي"};
const uSrc=s=>!isObj(s)?"":s.t==="wh"?"المستودع":String(s.n||"").slice(0,60);
export function unfSteps(r){const st=r.st==="cx"?(isObj(r.cx)&&UST[r.cx.fr]?r.cx.fr:"pend"):(UST[r.st]?r.st:"pend");
  if(st==="no")return r.st==="cx"?[["تسجيل الطلب","ok"],[UST.no,"ok"],[UST.cx,"x"]]:[["تسجيل الطلب","ok"],[UST.no,"x"]];
  const S=[["تسجيل الطلب",true],["اعتماد المشرف",st!=="pend"],["استلام الزي",st==="rcv"||st==="set"],["تسوية الطلب",st==="set"]],cur=S.findIndex(x=>!x[1]);
  const a=S.map((x,i)=>[x[0],x[1]?"ok":i===cur?"on":""]);return r.st==="cx"?a.slice(0,cur<0?S.length:cur).concat([[UST.cx,"x"]]):a}
export function unfEvents(r){const ev=[],has=(o,x)=>Array.isArray(o.k)&&o.k.indexOf(x)>=0,by=isObj(r.by)?r.by:{},ap=isObj(r.ap)?r.ap:null,kd=r.br==="WH"?"wh":"br";
  const rej=!!ap&&(r.st==="no"||(r.st==="cx"&&isObj(r.cx)&&r.cx.fr==="no"));
  if(N(r.ts))ev.push({t:N(r.ts),who:String(by.n||r.brn||"—").slice(0,60),kd,tx:`طلب يوني فورم <i>(${N(r.pcs)} قطعة)</i>`,m:o=>o.op==="set"});
  if(ap&&N(ap.at))ev.push({t:N(ap.at),who:String(ap.n||"مشرف الفروع").slice(0,60),kd:rej?"cx":"wh",tx:rej?`رفض الطلب${ap.note?`<br><i>السبب: «${nmH(ap.note,300)}»</i>`:""}`:"اعتمد الطلب",m:o=>has(o,"st")&&(o.s==="ok"||o.s==="no")});
  if(isObj(r.rc)&&N(r.rc.at))ev.push({t:N(r.rc.at),who:String(r.rc.n||by.n||"—").slice(0,60),kd,tx:"أكّد استلام الزي",m:o=>has(o,"st")&&o.s==="rcv"});
  if(isObj(r.sa)&&N(r.sa.at))ev.push({t:N(r.sa.at),who:String(r.sa.n||"المحاسب").slice(0,60),kd:"wh",tx:`سوّى الطلب بمرجع <u dir="ltr" data-notr>${E(String(r.sa.ref||"").slice(0,60))}</u>${uSrc(r.sa.src)?` <i>(خُصم من: ${nmH(uSrc(r.sa.src))})</i>`:""}`,m:o=>has(o,"st")&&o.s==="set"});
  if(r.st==="cx"&&isObj(r.cx)&&N(r.cx.at))ev.push({t:N(r.cx.at),who:String(r.cx.n||"—").slice(0,60),kd:"cx",tx:`ألغى الطلب <i>(كان «${E(UST[r.cx.fr]||UST.pend)}»)</i><br><i>السبب: «${nmH(r.cx.why,200)}»</i>`,m:o=>has(o,"st")&&o.s==="cx"});
  return ev.sort((a,b)=>a.t-b.t)}
export function unfSay(o){const k=Array.isArray(o.k)?o.k:[];if(o.op==="set")return "حفظ الطلب";if(k.indexOf("st")>=0&&UST[o.s])return `غيّر الحالة إلى <u>${E(UST[o.s])}</u>`;return "حدّث الطلب"}
// h: {brName(code)}
export function unfModel(r,h){h=h||{};const rows=Array.isArray(r.rows)?r.rows.filter(isObj):[],ap=isObj(r.ap)?r.ap:null,sa=isObj(r.sa)?r.sa:null,rc=isObj(r.rc)?r.rc:null,by=isObj(r.by)?r.by:{};
  const cxd=r.st==="cx"&&isObj(r.cx),st=UST[r.st]?r.st:"pend",rej=!!ap&&(r.st==="no"||(cxd&&r.cx.fr==="no")),apd=!!ap&&!rej;
  const frm=String(r.brn||(h.brName?h.brName(r.br):r.br)||"").slice(0,60);
  const body=rows.map((x,j)=>`<tr><td class="n">${j+1}</td><td class="k"><bdi dir="ltr">${E(x.k)}</bdi>${x.nm?`<small data-notr>${E(x.nm)}</small>`:""}</td><td data-notr>${E(x.c||"—")}</td><td class="n" data-notr>${E(x.z||"—")}</td><td class="n"><b>${N(x.q)}</b></td></tr>`).join("");
  const table=`<table class="dcv-t"><thead><tr><th class="n">#</th><th>الكود</th><th>اللون</th><th class="n">المقاس</th><th class="n">العدد</th></tr></thead><tbody>${body||`<tr><td colspan="5" class="n">لا أصناف في السند</td></tr>`}</tbody>
<tfoot><tr><td colspan="4">الإجمالي · عدد الأصناف: ${rows.length}</td><td class="n">${N(r.pcs)}</td></tr></tfoot></table>`;
  const why=cxd?`<div class="dcv-why">سبب الإلغاء: ${nmH(r.cx.why,200)}<small>ألغاه ${nmH(r.cx.n)}${N(r.cx.at)?" · "+dmy(N(r.cx.at))+" "+hm(N(r.cx.at)):""} · السند محفوظ برقمه ولا يُحذف</small></div>`
    :r.st==="no"?`<div class="dcv-why">سبب الرفض: ${nmH(ap&&ap.note,300)}<small>رفضه ${nmH(ap&&ap.n)}${ap&&N(ap.at)?" · "+dmy(N(ap.at))+" "+hm(N(ap.at)):""}</small></div>`:"";
  const fields=[["الجهة الطالبة",`<bdi dir="ltr" data-notr>${E(frm)}</bdi>`],["صاحب الطلب",nmH(by.n)],["تاريخ السند",whenH(r.ts)||E(r.dt||"")],["الحالة",E(UST[st])],
    ["اعتمده",apd?nmH(ap.n)+tagD(ap.at):""],["استلم الزي",rc?nmH(rc.n)+tagD(rc.at):""],["خُصم من",sa&&uSrc(sa.src)?nmH(uSrc(sa.src)):""],
    ["مرجع التسوية",sa?`<bdi dir="ltr" data-notr>${E(String(sa.ref||"").slice(0,60))}</bdi>`+tagD(sa.at):st==="rcv"?"لم يُسوَّ بعد":""]];
  const notes=[];if(r.note)notes.push(`<b>ملاحظات السند:</b> ${nmH(r.note,600)}`);
  return {no:String(r.no||""),kind:"سند طلب يوني فورم",crumb:"يوني فورم",stamp:cxd?"ملغي":r.st==="no"?"مرفوض":"",why,steps:unfSteps(r),fields,table,notes,
    signs:[[String(by.n||"").slice(0,60),"صاحب الطلب"],[apd?String(ap.n||"").slice(0,60):"","مشرف الفروع"],[sa?String(sa.n||"").slice(0,60):"","المحاسب"]],events:unfEvents(r),say:unfSay,
    sig:[r.st,ap?N(ap.at):0,rc?N(rc.at):0,sa?N(sa.at):0,cxd?N(r.cx.at):0,rows.length,N(r.pcs),String(r.note||"").length,String(r.no||"")].join("|")}}

const MST={new:"جديد",ok:"مجدول",go:"قيد التنفيذ",done:"تم الإصلاح",conf:"أكّده الفرع",no:"مرفوض",apr:"بانتظار التعميد"},MORD=["new","ok","go","done","conf"];
const MPR={n:"عادي",u:"عاجل",x:"طارئ"},MLG={ext:"أُرسل لشركة خارجية",vis:"زيارة ومعاينة",qt:"بانتظار عرض سعر",prt:"بانتظار قطع غيار",sch:"بانتظار موعد الشركة",wk:"جارٍ العمل",oth:"تحديث آخر"};
const mLg=r=>(Array.isArray(r.lg)?r.lg:[]).filter(isObj).map((x,i)=>Object.assign({},x,{i})).sort((a,b)=>String(a.d).localeCompare(String(b.d))||N(a.at)-N(b.at)||a.i-b.i);
export function mntSteps(r){const lab=k=>k==="conf"&&r.br==="WH"?"أُكِّد الإصلاح":MST[k];
  if(r.st==="no")return [[MST.new,"ok"],[MST.no,"x"]];
  const apr=r.st==="apr",base=apr?(isObj(r.ap)&&MORD.indexOf(r.ap.fr)>=0?r.ap.fr:"new"):r.st,at=Math.max(0,MORD.indexOf(base)),out=[];
  MORD.forEach((k,i)=>{out.push([lab(k),i<at||(apr&&i===at)||(i===at&&k==="conf")?"ok":i===at?"on":""]);if(apr&&i===at)out.push([MST.apr,"on"])});return out}
// h: {wh:true} المستودع يرى التعميد (لا يظهر للفرع)
export function mntEvents(r,h){h=h||{};const ev=[],has=(o,x)=>Array.isArray(o.k)&&o.k.indexOf(x)>=0,by=isObj(r.by)?r.by:{},pl=isObj(r.plan)?r.plan:null,fn=isObj(r.fin)?r.fin:null,cf=isObj(r.conf)?r.conf:null,rj=isObj(r.rj)?r.rj:null,ap=isObj(r.ap)?r.ap:null;
  if(N(r.ts))ev.push({t:N(r.ts),who:String(by.n||r.brn||"—").slice(0,60),kd:r.src==="eng"?"wh":"br",tx:`فتح طلب الصيانة <i>(${nmH(r.item,100)})</i>`,m:o=>o.op==="set"});
  if(pl&&N(pl.at))ev.push({t:N(pl.at),who:String(pl.n||"مسؤول الصيانة").slice(0,60),kd:"wh",tx:`حدّد الموعد${pl.vd?` <u dir="ltr">${E(String(pl.vd).slice(0,20))}</u>`:""}${pl.tech?` <i>(اسم الفني: ${nmH(pl.tech)})</i>`:""}${pl.note?`<br><i>«${nmH(pl.note,300)}»</i>`:""}`,m:o=>has(o,"plan")});
  if(h.wh&&ap&&N(ap.at)){ev.push({t:N(ap.at),who:String(ap.n||"مسؤول الصيانة").slice(0,60),kd:"wh",tx:`حوّل الطلب للتعميد${isObj(ap.to)&&ap.to.n?` · المعمِّد: ${nmH(ap.to.n)}`:""}${N(ap.cost)?` <i>(التكلفة ${N(ap.cost)} ريال)</i>`:""}<br><i>«${nmH(ap.note,300)}»</i>`,m:o=>has(o,"st")&&o.s==="apr"});
    const d=isObj(ap.r)?ap.r:null;if(d&&N(d.at))ev.push({t:N(d.at),who:String(d.n||"—").slice(0,60),kd:d.ok?"wh":"cx",tx:(d.ok?"عمّد الطلب":"لم يعمّد الطلب")+(d.note?`<br><i>«${nmH(d.note,300)}»</i>`:""),m:o=>has(o,"ap")&&has(o,"st")&&o.s!=="apr"})}
  mLg(r).forEach(x=>{if(N(x.at))ev.push({t:N(x.at),who:String(x.n||"مسؤول الصيانة").slice(0,60),kd:"wh",tx:`تحديث المرحلة: <u>${E(MLG[x.s]||MLG.oth)}</u> <i>(بتاريخ <bdi dir="ltr">${E(String(x.d||"").slice(0,10))}</bdi>)</i>${x.co?` · ${nmH(x.co)}`:""}${x.note?`<br><i>«${nmH(x.note,300)}»</i>`:""}`,m:o=>has(o,"lg")})});
  if(fn&&N(fn.at))ev.push({t:N(fn.at),who:String(fn.n||"مسؤول الصيانة").slice(0,60),kd:"wh",tx:`سجّل تمام الإصلاح${N(fn.cost)?` <i>(التكلفة ${N(fn.cost)} ريال)</i>`:""}${fn.note?`<br><i>«${nmH(fn.note,500)}»</i>`:""}`,m:o=>has(o,"st")&&o.s==="done"});
  if(cf&&N(cf.at))ev.push({t:N(cf.at),who:String(cf.n||r.brn||"—").slice(0,60),kd:cf.ok===false?"cx":(r.br==="WH"?"wh":"br"),tx:cf.ok===false?`أفاد بأن المشكلة لم تُحل${cf.note?`<br><i>«${nmH(cf.note,300)}»</i>`:""}`:"أكّد الإصلاح",m:o=>has(o,"conf")});
  if(rj&&N(rj.at)&&r.st==="no")ev.push({t:N(rj.at),who:String(rj.n||"مسؤول الصيانة").slice(0,60),kd:"cx",tx:`رفض الطلب<br><i>السبب: «${nmH(rj.note,300)}»</i>`,m:o=>has(o,"st")&&o.s==="no"});
  return ev.sort((a,b)=>a.t-b.t)}
const MKL={plan:"موعد الزيارة",lg:"مراحل المتابعة",ap:"حالة التعميد",fin:"بيانات الإصلاح",conf:"تأكيد الإصلاح",rj:"سبب الرفض",img:"الصور"};
export function mntSay(o){const k=Array.isArray(o.k)?o.k:[];if(o.op==="set")return "حفظ الطلب";if(k.indexOf("st")>=0&&MST[o.s])return `غيّر الحالة إلى <u>${E(MST[o.s])}</u>`;
  const f=[];k.forEach(x=>{const l=MKL[x];if(l&&f.indexOf(l)<0)f.push(l)});return f.length?`عدّل: <u>${E(f.join("، "))}</u>`:"حدّث الطلب"}
export function mntModel(r,h){h=h||{};const by=isObj(r.by)?r.by:{},pl=isObj(r.plan)?r.plan:{},fn=isObj(r.fin)?r.fin:null,cf=isObj(r.conf)?r.conf:null,rj=isObj(r.rj)?r.rj:{},ap=h.wh&&isObj(r.ap)&&N(r.ap.at)?r.ap:null,d=ap&&isObj(ap.r)?ap.r:null,L=mLg(r);
  const st=MST[r.st]?r.st:"new",stTx=st==="conf"&&r.br==="WH"?"أُكِّد الإصلاح":MST[st];
  const lgT=L.length?`<table class="dcv-t" style="margin-top:14px"><thead><tr><th class="n">#</th><th>تاريخ المرحلة</th><th>مرحلة المتابعة</th><th>الشركة الخارجية</th><th>ملاحظة المرحلة</th><th>سجّل التحديث</th></tr></thead><tbody>${L.map((x,j)=>`<tr><td class="n">${j+1}</td><td><bdi dir="ltr">${E(String(x.d||"").slice(0,10))}</bdi></td><td class="k">${E(MLG[x.s]||MLG.oth)}</td><td>${x.co?nmH(x.co):"—"}</td><td>${x.note?nmH(x.note,300):"—"}</td><td>${nmH(x.n)}</td></tr>`).join("")}</tbody>
<tfoot><tr><td colspan="6">مراحل المتابعة · عدد التحديثات: ${L.length}</td></tr></tfoot></table>`:"";
  const table=`<table class="dcv-t"><thead><tr><th>المطلوب صيانته</th><th>نوع العطل</th><th class="n">درجة الأولوية</th></tr></thead><tbody><tr><td class="k">${nmH(r.item,100)}${r.desc?`<small data-notr>${E(String(r.desc).slice(0,1000))}</small>`:""}</td><td>${E(String(r.cat||"").slice(0,40))}</td><td class="n">${E(MPR[r.pri]||MPR.n)}</td></tr></tbody></table>${lgT}`;
  const why=r.st==="no"?`<div class="dcv-why">سبب الرفض: ${nmH(rj.note,300)}<small>رفضه ${nmH(rj.n)}${N(rj.at)?" · "+dmy(N(rj.at))+" "+hm(N(rj.at)):""} · الطلب محفوظ برقمه ولا يُحذف</small></div>`:"";
  const fields=[["الجهة الطالبة",`<bdi dir="ltr" data-notr>${E(String(r.brn||r.br||"").slice(0,60))}</bdi>`],["تاريخ الطلب",whenH(r.ts)||E(r.dt||"")],["الحالة",E(stTx)],["فتح الطلب",nmH(by.n)+(r.src==="eng"?` <span class="dcv-tag">من المستودع</span>`:"")],
    ["موعد الزيارة",pl.vd?`<bdi dir="ltr">${E(String(pl.vd).slice(0,20))}</bdi>`:""],["اسم الفني",pl.tech?nmH(pl.tech):""],["تكلفة الإصلاح",fn&&N(fn.cost)?`${N(fn.cost)} ريال`:ap&&N(ap.cost)?`${N(ap.cost)} ريال <span class="dcv-tag">تكلفة تقديرية</span>`:""],
    ["حالة التعميد",ap?(d?(d.ok?"عُمِّد الطلب":"لم يُعتمد الطلب")+" · "+nmH(d.n)+tagD(d.at):"بانتظار التعميد"+(isObj(ap.to)&&ap.to.n?" · "+nmH(ap.to.n):"")):""],
    ["تم الإصلاح",fn&&N(fn.at)?nmH(fn.n)+tagD(fn.at):""],["تأكيد الإصلاح",cf&&N(cf.at)?(cf.ok===false?"أفاد بأنه لم يُصلح":nmH(cf.n))+tagD(cf.at):""],["مرفقات الطلب",r.img?"صور مرفقة":""]];
  const notes=[];if(pl.note)notes.push(`<b>ملاحظة الموعد:</b> ${nmH(pl.note,300)}`);if(ap)notes.push(`<b>المطلوب تعميده:</b> ${nmH(ap.note,300)}${d&&d.note?` · <b>${d.ok?"ملاحظة التعميد":"سبب عدم التعميد"}:</b> ${nmH(d.note,300)}`:""}`);
  if(fn&&fn.note)notes.push(`<b>ملاحظة الإصلاح:</b> ${nmH(fn.note,500)}`);if(cf&&cf.ok===false&&cf.note)notes.push(`<b>ملاحظة الجهة:</b> ${nmH(cf.note,300)}`);
  return {no:String(r.no||""),kind:"سند طلب صيانة",crumb:"الصيانة",stamp:r.st==="no"?"مرفوض":"",why,steps:mntSteps(r),fields,table,notes,
    signs:[[String(by.n||"").slice(0,60),"فتح الطلب"],[String((fn&&fn.n)||pl.n||"").slice(0,60),"مسؤول الصيانة"],[cf&&cf.ok!==false?String(cf.n||"").slice(0,60):"",r.br==="WH"?"أكّد الإصلاح":"الفرع"]],events:mntEvents(r,h),say:mntSay,
    sig:[r.st,N(r.upd),N(pl.at),fn?N(fn.at):0,cf?N(cf.at):0,N(rj.at),ap?N(ap.at):0,d?N(d.at):0,L.length,r.img?1:0,String(r.no||"")].join("|")}}

// ===== 🧾 (v523) قائمة السندات كجدول على طريقة أودو: سطر لكل سند برقمه، والضغطة تفتح السند =====
// h: {ship(br), act:"اسم data-a"} · الصف: data-a="doc" data-id (نفس زر «السند» في الكارت)
export function listHtml(L,h){h=h||{};L=Array.isArray(L)?L:[];
  if(!L.length)return `<div class="dcl-e">لا توجد سندات مطابقة</div>`;
  const row=r=>{const cxd=r.st==="cx",st=STN[r.st]?r.st:"new",na=(Array.isArray(r.rows)?r.rows:[]).filter(x=>x&&x.na).length,drv=isObj(r.asg)&&r.asg.drvn?String(r.asg.drvn).slice(0,40):"",src=isObj(r.bo)?String(r.bo.no||"").slice(0,24):"";
    const tags=(isObj(r.bo)?`<span class="dcl-g bo">باك أوردر</span>`:"")+(isObj(r.bk)&&r.bk.i?`<span class="dcl-g bo">له باك أوردر</span>`:"")+(r.by==="wh"?`<span class="dcl-g">من المستودع</span>`:"")+(r.edited?`<span class="dcl-g">تم تعديله</span>`:"")+(na?`<span class="dcl-g cx">${na} غير متوفر</span>`:"");
    return `<tr class="${cxd?"dcl-cx":""}" data-a="${E(h.act||"doc")}" data-id="${E(r.id)}"><td class="dcl-no"><bdi dir="ltr" data-notr>${E(r.no||"")}</bdi></td><td class="dcl-br"><bdi dir="ltr" data-notr>${E(brName(r))}</bdi>${tags?`<span class="dcl-gs">${tags}</span>`:""}</td>
<td class="dcl-h"><span class="dcv-nw">${N(r.ts)?dmy(N(r.ts))+" · "+hm(N(r.ts)):E(r.dt||"")}</span><small>${N(r.ts)&&typeof h.ago==="function"?E(h.ago(N(r.ts))):""}</small></td><td class="dcl-n dcl-h">${N(r.codes)}</td><td class="dcl-n"><b>${N(r.pcs)}</b></td>
<td class="dcl-h">${drv?`<span data-notr>${E(drv)}</span>`:"—"}</td><td class="dcl-h">${src?`<bdi dir="ltr" data-notr>${E(src)}</bdi>`:"—"}</td><td class="dcl-st"><span class="dcl-p ${st}">${E(STN[st])}</span></td></tr>`};
  return `<div class="dcl-w"><table class="dcl"><thead><tr><th>رقم السند</th><th>الفرع</th><th class="dcl-h">تاريخ السند</th><th class="dcl-n dcl-h">الأصناف</th><th class="dcl-n">القطع</th><th class="dcl-h">السائق</th><th class="dcl-h">المستند المصدر</th><th class="dcl-st">الحالة</th></tr></thead><tbody>${L.map(row).join("")}</tbody>
<tfoot><tr><td colspan="2">عدد السندات: ${L.length}</td><td class="dcl-h"></td><td class="dcl-n dcl-h"></td><td class="dcl-n">${L.reduce((s,r)=>s+(r.st==="cx"?0:N(r.pcs)),0)}</td><td class="dcl-h" colspan="2"></td><td></td></tr></tfoot></table></div>`}
// 🧾 (v524) السند صفحة مستقلة: ملء الشاشة، والقائمة الجانبية والشريط العلوي يختفيان ما دام مفتوحاً (html.dcv-open)، وأي انتقال لقسم آخر يقفله
function fit(){const el=document.getElementById("dcv");if(!el)return;el.classList.toggle("nar",document.documentElement.clientWidth<1090);
 /* رأس السجل بنفس ارتفاع رأس السند بالضبط (شريط واحد) مهما كان الخط أو التكبير */
 const sy=()=>{const h=el.querySelector(".dcv-hd"),t=el.querySelector(".dcv-lg h3");if(h&&t)t.style.minHeight=el.classList.contains("nar")?"":Math.max(0,h.getBoundingClientRect().bottom-t.getBoundingClientRect().top)+"px"};
 if(typeof requestAnimationFrame==="function")requestAnimationFrame(sy);setTimeout(sy,350);setTimeout(sy,1500)}
function page(on){try{document.documentElement.classList.toggle("dcv-open",!!on)}catch(e){}}
let FITON=false;function fitOn(){if(FITON||typeof window==="undefined")return;FITON=true;window.addEventListener("resize",()=>{if(CUR)fit()});
  document.addEventListener("click",e=>{if(!CUR)return;const t=e.target&&e.target.closest?e.target.closest("[data-t],[data-bcrq]"):null;if(!t)return;if(t.dataset.bcrq)setTimeout(()=>close(true),0);else if(!t.closest("#dcv"))close(true)},true)}

// ===== العرض =====
const fld=(l,v)=>v?`<div class="dcv-f"><span>${l}</span><b>${v}</b></div>`:"";
function sheet(r){const rows=Array.isArray(r.rows)?r.rows.filter(isObj):[],got=gotOf(r),hasGot=r.st==="recv",ship=C&&C.ship?C.ship(r.br):"";
  const all=C?C.list():[],lk=(id,no)=>id&&all.some(x=>x.id===id)?`<button type="button" class="dcv-lk" data-dcv="go" data-id="${E(id)}">${E(no)}</button>`:`<bdi dir="ltr">${E(no)}</bdi>`;
  let tq=0,tg=0;const GR=[];rows.forEach((x,j)=>{const k=String(x.k||""),c=String(x.c||"");let a=GR.find(y=>y.k===k);if(!a){a={k:k,cols:[]};GR.push(a)}let b=a.cols.find(y=>y.c===c);if(!b){b={c:c,rs:[]};a.cols.push(b)}b.rs.push({x:x,j:j})});
  const mk=pr=>{let body="";GR.forEach(a0=>{const a={k:a0.k,cols:a0.cols.map(b=>({c:b.c,rs:pr?b.rs.filter(o=>!o.x.na):b.rs})).filter(b=>b.rs.length)};a.cols.forEach((b,ci)=>{let cq=0,cg=0,anyG=false;const nts=[];
    const chips=b.rs.map(o=>{const x=o.x,q=N(x.q),g=got[o.j];if(!x.na){cq+=q;if(!pr)tq+=q;if(g!=null){cg+=g;anyG=true;if(!pr)tg+=g}}if(x.n&&nts.indexOf(String(x.n))<0)nts.push(String(x.n));
      return `<span class="dcv-ch${x.na?" na":""}${x.add?" ad":""}${hasGot&&!x.na&&g!=null&&g<q?" lo":""}"${x.na?` title="غير متوفر"`:x.add?` title="أضافه المستودع"`:""}>${x.z?`<i><bdi dir="ltr" data-notr>${E(x.z)}</bdi></i>`:""}<b>${q}</b>${hasGot&&!x.na?`<u>${g==null?"—":g}</u>`:""}</span>`}).join("");
    const nas=b.rs.filter(o=>o.x.na).map(o=>String(o.x.z||"")).filter(Boolean),ads=b.rs.some(o=>o.x.add&&!o.x.na),was=b.rs.filter(o=>o.x.oq!=null&&!o.x.na&&N(o.x.oq)!==N(o.x.q));
    body+=`<tr>${ci===0?`<td class="k dcv-kc" rowspan="${a.cols.length}"><bdi dir="ltr">${E(a.k)}</bdi></td>`:""}<td class="dcv-cc" data-notr>${E(b.c)}</td><td class="dcv-zs">${chips}</td><td class="n"><b>${cq}</b></td>${hasGot?`<td class="n ${anyG&&cg<cq?"lo":""}">${anyG?cg:"—"}</td>`:""}<td class="dcv-nn">${nts.length?`<span data-notr>${E(nts.join(" · "))}</span>`:""}${nas.length?`<small>غير متوفر: <span data-notr>${E(nas.join("، "))}</span></small>`:""}${ads?`<small>مضاف من المستودع</small>`:""}${was.length?`<small>عُدّلت الكمية: ${was.map(o=>`<span data-notr>${E(String(o.x.z||""))}</span> (${N(o.x.oq)} ← ${N(o.x.q)})`).join("، ")}</small>`:""}</td></tr>`})});return body};const body=mk(false),bodyP=rows.some(x=>x.na)?mk(true):"";
  const cxd=r.st==="cx"&&isObj(r.cx),drv=isObj(r.asg)&&r.asg.drvn?String(r.asg.drvn).slice(0,40):"",pd=isObj(r.pod)?r.pod:{};
  const rcvBy=isObj(r.rcv)&&N(r.rcv.at)?(isObj(r.rcv.bp)&&r.rcv.bp.n?String(r.rcv.bp.n).slice(0,40):brName(r)):(pd.name?String(pd.name).slice(0,40):"");
  const prepBy=isObj(r.prep)&&Array.isArray(r.prep.names)&&r.prep.names.length?r.prep.names.map(x=>String(x).slice(0,40)).join("، "):(r.by==="wh"?String(r.byn||"").slice(0,60):"");
  return `<section class="dcv-sh">${cxd?`<div class="dcv-stamp">ملغي</div>`:""}
<div class="dcv-hd"><div class="dcv-co">${C&&C.logo?`<img src="${E(C.logo)}" alt="">`:""}<div><b>شركة تاسومة للتجارة</b><small>المستودع الرئيسي</small></div></div><div class="dcv-kd"><small>${kindOf(r)}</small><h2 data-notr>${E(r.no||"")}</h2></div></div>
${cxd?`<div class="dcv-why">سبب الإلغاء: <span data-notr>${E(String(r.cx.why||"").slice(0,200))}</span><small>ألغاه <span data-notr>${E(String(r.cx.n||"").slice(0,60))}</span>${N(r.cx.at)?" · "+dmy(N(r.cx.at))+" "+hm(N(r.cx.at)):""} · السند محفوظ برقمه ولا يُحذف</small></div>`:""}
<div class="dcv-fs">${fld("من",r.tr&&r.tr.fr?`<bdi dir="ltr">${E(String(r.tr.frn||r.tr.fr).slice(0,40))}</bdi>`:"المستودع الرئيسي")}${fld("إلى",`<bdi dir="ltr">${E(brName(r))}</bdi>`)}
${fld("تاريخ السند",N(r.ts)?`<span class="dcv-nw">${dmy(N(r.ts))} · ${hm(N(r.ts))}</span>`:E(r.dt||""))}${fld("الحالة",E(STN[r.st]||STN.new)+(ship&&!r.tr?` <span class="dcv-tag">شحن: <span data-notr>${E(String(ship).slice(0,40))}</span></span>`:""))}
${fld("أنشأه",isObj(r.bo)?"النظام (باك أوردر)":r.by==="wh"?`<span data-notr>${E(String(r.byn||"المستودع").slice(0,60))}</span>`:"الفرع")}${fld("السائق",drv?`<span data-notr>${E(drv)}</span>${r.asg.carn?" · "+`<span data-notr>${E(String(r.asg.carn).slice(0,40))}</span>`:""}`:"")}
${isObj(r.bo)?fld("المستند المصدر",lk(r.bo.of,r.bo.no||"")+(r.bo.fr&&r.bo.fr!==r.bo.of?` ← ${lk(r.bo.fr,r.bo.frn||"")}`:"")):""}${isObj(r.bk)&&r.bk.i?fld("باك أوردر بالباقي",lk(r.bk.i,r.bk.no||"")+(N(r.bk.pcs)?` <span class="dcv-tag">${N(r.bk.pcs)} قطعة</span>`:"")):""}
${r.dr?fld("المسؤول",`<span data-notr>${E(String(r.dr).slice(0,60))}</span>`):""}${pd.wb?fld("بوليصة الشحن",`<bdi dir="ltr">${E(String(pd.wb).slice(0,40))}</bdi>`):""}</div>
<div class="dcv-tw"><table class="dcv-t"><thead><tr><th>الكود</th><th>اللون</th><th>${hasGot?"المقاس / المطلوب / المستلم":"المقاس / الكمية"}</th><th class="n">الإجمالي</th>${hasGot?`<th class="n">الكمية المستلمة</th>`:""}<th>ملاحظات</th></tr></thead><tbody>${body||`<tr><td colspan="6" class="n">لا أصناف في السند</td></tr>`}</tbody>${bodyP?`<tbody class="dcv-pp">${bodyP}</tbody>`:""}
<tfoot><tr><td colspan="3">الإجمالي · عدد الأكواد: ${N(r.codes)}</td><td class="n">${tq}</td>${hasGot?`<td class="n ${tg<tq?"lo":""}">${tg}</td>`:""}<td></td></tr></tfoot></table></div>
${r.gn?`<div class="dcv-nt"><b>ملاحظات السند:</b> <span data-notr>${E(String(r.gn).slice(0,600))}</span></div>`:""}${isObj(r.rcv)&&r.rcv.note?`<div class="dcv-nt"><b>ملاحظات الاستلام:</b> <span data-notr>${E(String(r.rcv.note).slice(0,600))}</span></div>`:""}
<div class="dcv-sg"><div><b data-notr>${E(prepBy)}</b>أعدّه / جهّزه</div><div><b data-notr>${E(drv)}</b>السائق</div><div><b data-notr>${E(rcvBy)}</b>المستلم</div></div>
<div class="dcv-ft">© شركة تاسومة للتجارة · سند رقم <bdi dir="ltr" data-notr>${E(r.no||"")}</bdi> · طُبع ${dmy(Date.now())} ${hm(Date.now())}</div></section>`}
function sheetM(M){return `<div class="dcv-c"><section class="dcv-sh">${M.stamp?`<div class="dcv-stamp">${E(M.stamp)}</div>`:""}
<div class="dcv-hd"><div class="dcv-co">${C&&C.logo?`<img src="${E(C.logo)}" alt="">`:""}<div><b>شركة تاسومة للتجارة</b><small>المستودع الرئيسي</small></div></div><div class="dcv-kd"><small>${E(M.kind)}</small><h2 data-notr>${E(M.no)}</h2></div></div>
${M.why||""}<div class="dcv-fs">${(M.fields||[]).map(f=>fld(f[0],f[1])).join("")}</div>
<div class="dcv-tw">${M.table||""}</div>${(M.notes||[]).map(n=>`<div class="dcv-nt">${n}</div>`).join("")}
<div class="dcv-sg">${(M.signs||[]).map(x=>`<div><b data-notr>${E(x[0])}</b>${E(x[1])}</div>`).join("")}</div>
<div class="dcv-ft">© شركة تاسومة للتجارة · سند رقم <bdi dir="ltr" data-notr>${E(M.no)}</bdi> · طُبع ${dmy(Date.now())} ${hm(Date.now())}</div></section></div>`}
const LK=id=>((C&&C.type)||"o")+":"+id;
function side(r,M){const lg=LOGS[LK(r.id)],T=M?merge(M.events,lg&&lg.rows,M.say):timeline(r,lg&&lg.rows,C&&C.ship?C.ship(r.br):"");let day="",h="";
  T.forEach(e=>{const d=dayOf(e.t);if(d!==day){day=d;h+=`<div class="dcv-day">${d}</div>`}
    const nm=String(e.who||"—");h+=`<div class="dcv-m"><div class="dcv-av ${e.kd==="br"?"br":e.kd==="dr"?"dr":e.kd==="sy"?"sy":e.kd==="cx"?"cx":""}">${E(nm.replace(/^[\d\s\-–]+/,"").replace(/^ال(?=.)/,"").charAt(0)||nm.charAt(0))}</div><div><b data-notr>${E(nm)}</b> <time>${hm(e.t)}</time><p>${e.tx}</p></div></div>`});
  const note=C&&C.role==="wh"?(lg&&lg.rows?"الأسماء من سجل المنصة: كل حركة باسم من نفّذها.":lg&&lg.rows===null?"تعذر تحميل سجل الإدارة، والمعروض من بيانات السند نفسه.":""):"";
  const xh=M?M.extra:(C&&C.extra?C.extra(r):"");return `<aside class="dcv-lg"><h3>سجل السند <small>عدد الحركات: ${T.length}</small></h3>${xh?`<div class="dcv-at"><h4>📎 مرفقات السند</h4>${xh}</div><h4 class="dcv-ah">حركات السند</h4>`:""}${h||`<div class="dcv-lgn">لا حركات مسجّلة بعد</div>`}${note?`<div class="dcv-lgn">${note}</div>`:""}</aside>`}
function sameKind(r){if(C&&C.same)return C.same(r)||[];return (C?C.list():[]).filter(x=>!!x.tr===!!r.tr).sort((a,b)=>N(b.ts)-N(a.ts))}
function render(){const el=document.getElementById("dcv");if(!el||!C)return;fit();fitOn();const r=C.list().find(x=>x.id===CUR);
  if(!r){el.innerHTML=`<div class="dcv-top"><button type="button" class="dcv-b" data-dcv="close" data-close>→ رجوع</button></div><div class="dcv-w"><div class="dcv-lg">هذا السند غير ظاهر في قائمتك الآن.</div></div>`;return}
  const M=C.model?C.model(r):null,S=sameKind(r),i=S.findIndex(x=>x.id===r.id),acts=C.acts?C.acts(r)||[]:[],sc=el.scrollTop;
  el.innerHTML=`<div class="dcv-top"><button type="button" class="dcv-b" data-dcv="close" data-close>→ رجوع</button><div class="dcv-cr"><small>${M?E(M.crumb||""):r.tr?"تحويلات الفروع":"طلبات الفروع"}</small><b data-notr>${E(r.no||"")}</b></div>
<div class="dcv-pg"><span>${i+1} / ${S.length}</span><button type="button" class="dcv-b" data-dcv="go" data-id="${i>0?E(S[i-1].id):""}" ${i>0?"":"disabled"} aria-label="السند الأحدث">‹</button><button type="button" class="dcv-b" data-dcv="go" data-id="${i>=0&&i<S.length-1?E(S[i+1].id):""}" ${i>=0&&i<S.length-1?"":"disabled"} aria-label="السند الأقدم">›</button></div></div>
<div class="dcv-bar">${M&&M.bar?M.bar:""}${!M&&C.bar?C.bar(r)||"":""}${acts.map(a=>`<button type="button" class="dcv-b ${a[2]||""}" data-dcv="act" data-x="${E(a[1])}">${E(a[0])}</button>`).join("")}${!M&&C.xl?`<button type="button" class="dcv-b" data-dcv="xl">📥 إكسل بالـ UPC</button><button type="button" class="dcv-b" data-dcv="txt">📄 ملف نصي TXT</button>`:""}<button type="button" class="dcv-b" data-dcv="print">🖨 طباعة السند</button>
<div class="dcv-st">${(M?M.steps:stepsOf(r)).map(s=>`<span class="${s[1]}">${s[1]==="ok"?"✓ ":""}${s[0]}</span>`).join("")}</div></div>
<div class="dcv-w">${M?sheetM(M):sheet(r)}${side(r,M)}</div>`;el.scrollTop=sc;if(C.after){try{C.after(r)}catch(e){}}}
const held=()=>{try{return !!(C&&C.hold&&C.hold())}catch(e){return false}};
const sigOf=r=>r&&C&&C.sig?String(C.sig(r)):r?String(r.st)+"|"+N(r.upd)+"|"+N(r.eat)+"|"+(isObj(r.asg)?N(r.asg.at):0):"";
async function loadLog(id){if(!C||!C.log)return;const X=C,K=LK(id),cur=LOGS[K],sig=sigOf(C.list().find(x=>x.id===id));if(cur&&cur.sig===sig&&Date.now()-cur.at<60000)return;if(cur&&cur.busy===sig)return;LOGS[K]={at:cur?cur.at:0,rows:cur?cur.rows:undefined,sig:cur?cur.sig:"",busy:sig};const tk=++TOK;let rows=null;
  try{rows=await X.log(id)}catch(e){rows=null}
  LOGS[K]={at:Date.now(),rows:Array.isArray(rows)?rows:null,sig};if(CUR===id&&C===X&&!held())render()}
function close(quiet){const el=document.getElementById("dcv"),X=C,was=CUR;if(el){el.classList.remove("on");el.innerHTML=""}CUR="";page(false);if(was&&quiet!==true&&X&&X.onClose){try{X.onClose()}catch(e){}}}
// 🎁 (v520) إغلاق من الخارج بلا onClose: shut(type) يغلق فقط لو المفتوح من هذا النوع
export function shut(type){if(CUR&&(!type||(C&&C.type===type)))close(true)}
function doPrint(){document.body.classList.add("dcv-pr");const off=()=>{document.body.classList.remove("dcv-pr");window.removeEventListener("afterprint",off)};window.addEventListener("afterprint",off);
  try{window.print()}catch(e){}setTimeout(off,60000)}
async function xlOut(id,kd){const X=C,r=X&&X.list().find(x=>x.id===id);if(!r||!X.xl||!X.xl.mk)return;const T=(m,t)=>{try{X.xl.toast(m,t)}catch(e){}};
  const rows=(Array.isArray(r.rows)?r.rows:[]).map((x,j)=>({x:x,j:j})).filter(o=>isObj(o.x)&&!o.x.na);if(!rows.length){T("لا توجد أصناف في هذا السند","er");return}
  const K=X.xl.cat;if(!K){T("تعذر تحميل كتالوج الأصناف","er");return}try{if(X.xl.db)await K.catLoad(X.xl.db,true)}catch(e){}
  const has=!!K.catNow(),got=gotOf(r),hasGot=r.st==="recv";let miss=0,tq=0,tg=0;
  const it=[["UPC","DESCRIPTION2","ATTRIBUTE","ITEM_SIZE","QTY","Description1","NOTES"].concat(hasGot?["RECEIVED_QTY","DIFF"]:[])];
  rows.forEach(o=>{const x=o.x,q=N(x.q),u=has?K.catUpcOf(x.k,x.c,x.z):"";if(!u)miss++;tq+=q;const ln=[u,String(x.k||""),String(x.c||""),String(x.z||""),q,(has&&K.catName(x.k))||"",String(x.n||"")];
    if(hasGot){const g=got[o.j]==null?q:N(got[o.j]);tg+=g;ln.push(g,g-q)}it.push(ln)});
  if(kd==="t"){if(!has){T("⚠️ لم يُنزّل الملف النصي: كتالوج الأصناف غير مرفوع (⚙ الإعدادات ← كتالوج الأصناف)","er");return}
    const U=[],UQ={};it.slice(1).forEach(l=>{if(!l[0]||!(l[4]>0))return;if(UQ[l[0]]==null){UQ[l[0]]=0;U.push(l[0])}UQ[l[0]]+=l[4]});
    if(!U.length){T("⚠️ لم يُنزّل الملف النصي: لا يوجد أي سطر بـ UPC","er");return}
    const bt=new Blob([U.map(u=>u+","+UQ[u]).join("\r\n")+"\r\n"],{type:"text/plain"}),tp=U.reduce((t,u)=>t+UQ[u],0);
    const at=document.createElement("a");at.href=URL.createObjectURL(bt);at.download=String(r.no||"order").replace(/[^\w\-]+/g,"_")+".txt";document.body.appendChild(at);at.click();at.remove();setTimeout(()=>URL.revokeObjectURL(at.href),8000);
    T(miss?`📄 نُزّل الملف · ⚠️ ${miss} من ${rows.length} سطر بلا UPC لم يدخل الملف (ليس في كتالوج الأصناف أو اللون/المقاس مكتوب بشكل مختلف)`:`✅ نُزّل الملف: ${U.length} سطر · ${tp.toLocaleString("en-US")} قطعة، وكلها بـ UPC`,miss?"er":undefined);return}
  const dt=N(r.ts)?dmy(N(r.ts))+" "+hm(N(r.ts)):String(r.dt||""),drv=isObj(r.asg)&&r.asg.drvn?String(r.asg.drvn):"";
  const info=[["البيان","القيمة"],["رقم السند",String(r.no||"")],["النوع",r.tr?"تحويل فرع":"طلب فرع"],["من",r.tr&&r.tr.fr?String(r.tr.frn||r.tr.fr):"المستودع الرئيسي"],["إلى",String(brName(r)||"")],["تاريخ السند",dt],["الحالة",String(STN[r.st]||STN.new||"")],["السائق",drv],["عدد السطور",rows.length],["إجمالي القطع",tq]]
    .concat(hasGot?[["إجمالي المستلم",tg],["الفرق",tg-tq]]:[]).concat([["سطور بلا UPC",miss],["تاريخ التصدير",dmy(Date.now())+" "+hm(Date.now())]]);
  const b=X.xl.mk([{name:"Items",rows:it,w:[17,16,14,11,8,30,24,14,8]},{name:"Order",rows:info,w:[20,40],rtl:true}]);
  const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=String(r.no||"order").replace(/[^\w\-]+/g,"_")+".xlsx";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);
  T(!has?"⚠️ نُزّل الملف لكن بلا UPC: كتالوج الأصناف غير مرفوع (⚙ الإعدادات ← كتالوج الأصناف)":miss?`📥 نُزّل الملف · ⚠️ ${miss} من ${rows.length} سطر بلا UPC (ليس في كتالوج الأصناف أو اللون/المقاس مكتوب بشكل مختلف)`:`✅ نُزّل الملف: ${rows.length} سطر · ${tq.toLocaleString("en-US")} قطعة، وكلها بـ UPC`,!has||miss?"er":undefined)}
function onClick(e){const t=e.target.closest&&e.target.closest("[data-dcv]");if(!t)return;const a=t.dataset.dcv;
  if(a==="close")close();
  else if(a==="go"){if(t.dataset.id)open(t.dataset.id,C)}
  else if(a==="print")doPrint();
  else if(a==="xl")xlOut(CUR,"x");
  else if(a==="txt")xlOut(CUR,"t");
  else if(a==="act"&&C&&C.act)C.act(t.dataset.x,CUR,close)}
export function init(ctx){C0=ctx;if(!CUR)C=ctx;css()}
export function open(id,ctx){const nx=ctx||C0;if(!nx||!id)return;if(C!==nx)CUR="";C=nx;css();let el=document.getElementById("dcv");
  if(!el){el=document.createElement("div");el.id="dcv";el.setAttribute("role","dialog");el.setAttribute("aria-label","السند");el.addEventListener("click",onClick);document.body.appendChild(el)}
  const same=CUR===id;CUR=id;el.classList.add("on");page(true);render();if(!same)el.scrollTop=0;loadLog(id)}
export function refresh(){if(!CUR)return;const el=document.getElementById("dcv");if(!el||!el.classList.contains("on")||held())return;render();loadLog(CUR)}
export function isOpen(type){return !!CUR&&(!type||!!(C&&C.type===type))}
