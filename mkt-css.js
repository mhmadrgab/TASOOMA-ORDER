// 📣 استوديو التسويق — التنسيق (v266). كل الكلاسات تبدأ بـ ms- / msd- حتى لا تتعارض مع أي كلاس في اللوحة.
export const CSS = `
.ms{--ok:#6f7d45;--w:#b8720f;--r:#c4362b;--soft:rgba(138,90,131,.08);--soft2:rgba(138,90,131,.14);--c-todo:#a498a7;--c-doing:#b8720f;--c-rev:#8a5a83;--c-done:#6f7d45;--rad:16px}
[data-theme=dark] .ms{--ok:#a4b46e;--w:#f6c770;--r:#ec8070;--soft:rgba(180,138,171,.12);--soft2:rgba(180,138,171,.2);--c-todo:#a498a7;--c-rev:#b48aab;--c-done:#a4b46e}
#mkp{display:block}#mkp *,#msd *,#mkm *{box-sizing:border-box}
.ms-sp{flex:1 1 auto}.ms-mu{color:var(--mut);font-size:13px;line-height:1.7;margin:6px 0 0}.ms-pre{white-space:pre-wrap;line-height:1.8;margin:0;font-size:14px}
/* أزرار */
.ms-b{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:0 14px;border-radius:11px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:14px;font-weight:700;white-space:nowrap;transition:background .15s,border-color .15s,transform .1s}
.ms-b:hover{border-color:var(--acc,#8a5a83)}.ms-b:active{transform:scale(.97)}.ms-b:focus-visible,.ms-ib:focus-visible,.ms-bk:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.ms-b.p{background:var(--acc,#8a5a83);border-color:transparent;color:#fff}.ms-b.p:hover{filter:brightness(1.08)}.ms-b.ok{background:var(--olive,#6f7d45);border-color:transparent;color:#fff}.ms-b.ok:hover{filter:brightness(1.08)}
.ms-b.sm{min-height:30px;padding:0 10px;font-size:13px;border-radius:9px}.ms-b.dng{color:var(--r)}
.ms-ib{all:unset;box-sizing:border-box;cursor:pointer;width:30px;height:30px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;color:var(--mut);font-size:16px;flex:0 0 30px}.ms-ib:hover{background:var(--soft2);color:var(--ink)}
.ms-bk{all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:22px;background:var(--soft);color:var(--ink);flex:0 0 34px}.ms-bk:hover{background:var(--soft2)}
html.tz-en .ms-bk,html.tz-en .ms-cn .ms-ib{transform:scaleX(-1)}
.ms-in{min-height:36px;border-radius:11px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 12px;font:inherit;font-size:14px;max-width:100%}
/* الرأس والتنقّل */
.ms-hd{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 16px}.ms-ttl{margin:0;font-size:22px}
.ms-nav,.ms-seg{display:inline-flex;gap:2px;padding:4px;border-radius:14px;background:var(--soft);max-width:100%;overflow-x:auto;scrollbar-width:none}
.ms-nav button,.ms-seg button{all:unset;box-sizing:border-box;cursor:pointer;padding:8px 14px;border-radius:11px;font-size:14px;font-weight:700;color:var(--mut);white-space:nowrap;display:inline-flex;align-items:center;gap:6px}
.ms-nav button.on,.ms-seg button.on{background:var(--card);color:var(--acc,#8a5a83);box-shadow:0 1px 4px rgba(42,29,44,.12)}.ms-nav button:focus-visible,.ms-seg button:focus-visible,.ms-vt button:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:-2px}
.ms-seg.sm button{padding:5px 11px;font-size:13px}.ms-seg i,.ms-vt i{font-style:normal;font-size:12px;background:var(--soft2);border-radius:99px;padding:0 7px;color:var(--ink)}
.ms-n{background:var(--r);color:#fff;border-radius:99px;min-width:20px;height:20px;padding:0 6px;font-size:12px;display:inline-flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums}
.ms-vt{display:flex;gap:4px;margin:0 0 14px;border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}
.ms-vt button{all:unset;box-sizing:border-box;cursor:pointer;padding:10px 14px;font-size:14px;font-weight:700;color:var(--mut);border-bottom:3px solid transparent;white-space:nowrap;display:inline-flex;gap:6px;align-items:center}.ms-vt button.on{color:var(--acc,#8a5a83);border-bottom-color:var(--acc,#8a5a83)}
.ms-fb{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px}
.ms-sk{display:grid;gap:12px}.ms-sk i{display:block;height:92px;border-radius:var(--rad);background:linear-gradient(90deg,var(--soft),var(--soft2),var(--soft));background-size:200% 100%;animation:ms-sh 1.2s linear infinite}@keyframes ms-sh{to{background-position:-200% 0}}
.ms-e{margin:14px 0;padding:34px 16px;border:1px dashed var(--line);border-radius:var(--rad);text-align:center;color:var(--mut);display:flex;flex-direction:column;align-items:center;gap:8px}.ms-e b{color:var(--ink);font-size:16px}
/* قطع صغيرة */
.ms-av{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:800;font-style:normal;flex:0 0 26px;box-shadow:0 0 0 2px var(--card)}.ms-av.big{width:38px;height:38px;flex-basis:38px;font-size:15px}.ms-av.more{background:var(--soft2);color:var(--ink);font-size:11px}
.ms-avs{display:inline-flex}.ms-avs .ms-av+.ms-av{margin-inline-start:-7px}
.ms-pl{display:inline-flex;align-items:center;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:700;white-space:nowrap;background:rgba(128,128,128,.14);color:var(--ink)}
.ms-pl.lv,.ms-pl.done,.ms-pl.paid{background:rgba(111,125,69,.18);color:var(--ok)}.ms-pl.plan,.ms-pl.rev{background:var(--soft2);color:var(--acc,#8a5a83)}.ms-pl.doing,.ms-pl.pend{background:rgba(184,114,15,.18);color:var(--w)}.ms-pl.no{background:rgba(196,54,43,.14);color:var(--r)}.ms-pl.ok{background:rgba(61,124,201,.16);color:#3d7cc9}
[data-theme=dark] .ms-pl.plan,[data-theme=dark] .ms-pl.rev{color:#cfb1c8}[data-theme=dark] .ms-pl.ok{color:#9cc7f0}
.ms-hl{display:inline-flex;align-items:center;gap:6px;padding:2px 10px 2px 8px;border-radius:99px;font-size:12px;font-weight:700;white-space:nowrap;border:1px solid var(--line);color:var(--mut)}.ms-hl i{width:8px;height:8px;border-radius:50%;background:#a498a7}
.ms-hl.ok{color:var(--ok);border-color:rgba(111,125,69,.4)}.ms-hl.ok i{background:var(--c-done)}.ms-hl.warn{color:var(--w);border-color:rgba(184,114,15,.45)}.ms-hl.warn i{background:var(--c-doing)}.ms-hl.bad{color:var(--r);border-color:rgba(196,54,43,.45);background:rgba(196,54,43,.07)}.ms-hl.bad i{background:var(--r)}
.ms-ws{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;padding:2px 9px;border-radius:99px;color:var(--wc,#8a5a83);background:var(--soft);background:color-mix(in srgb,var(--wc,#8a5a83) 13%,transparent);white-space:nowrap}
.ms-pr{font-size:11px;font-weight:800;padding:1px 8px;border-radius:99px;white-space:nowrap}.ms-pr.p0{color:var(--mut);background:rgba(128,128,128,.12)}.ms-pr.p1{color:var(--w);background:rgba(184,114,15,.16)}.ms-pr.p2{color:#fff;background:var(--r)}
.ms-rq{font-size:11px;font-weight:700;color:var(--acc,#8a5a83);border:1px dashed var(--acc,#8a5a83);border-radius:99px;padding:0 7px;white-space:nowrap}
.ms-du{font-size:12px;font-weight:700;color:var(--mut);white-space:nowrap}.ms-du.late{color:var(--r)}.ms-du.now{color:var(--w)}.ms-du.soon{color:var(--ink)}
.ms-ct{font-size:12px;color:var(--mut);white-space:nowrap;font-variant-numeric:tabular-nums}.ms-ct.ok{color:var(--ok)}.ms-ct.new{color:var(--acc,#8a5a83);font-weight:800}.ms-ct.rn{color:var(--w)}
.ms-ch{font-size:12px;font-weight:700;padding:1px 8px;border-radius:99px;background:var(--soft);white-space:nowrap}.ms-ch.r{color:var(--r);background:rgba(196,54,43,.1)}.ms-ch.wn{color:var(--w);background:rgba(184,114,15,.14)}
.ms-bar{height:7px;border-radius:99px;background:rgba(128,128,128,.16);overflow:hidden;min-width:40px}.ms-bar.xs{height:4px}.ms-bar i{display:block;height:100%;border-radius:99px;background:var(--acc,#8a5a83);transition:width .6s cubic-bezier(.16,1,.3,1)}
.ms-bar.t i{background:#a498a7}.ms-bar.k i{background:var(--c-done)}.ms-bar.wn i{background:var(--c-doing)}.ms-bar.r i{background:var(--r)}
.ms-mt{display:grid;grid-template-columns:auto minmax(40px,1fr) auto;gap:8px;align-items:center;font-size:13px;color:var(--mut)}.ms-mt b{color:var(--ink);font-variant-numeric:tabular-nums;font-size:13px}
.ms-ring{position:relative;flex:0 0 auto}.ms-ring svg{display:block;transform:rotate(-90deg)}.ms-ring .c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.15}.ms-ring .c b{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums}.ms-ring .c small{font-size:11px;color:var(--mut)}.ms-ring circle{transition:stroke-dasharray .7s cubic-bezier(.16,1,.3,1)}
/* بلاطات وصناديق */
.ms-tl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 14px}.ms-tl>div,.ms-tl>button{all:unset;box-sizing:border-box;display:block;background:var(--card);border:1px solid var(--line);border-radius:var(--rad);padding:14px 16px}
.ms-tl>button{cursor:pointer}.ms-tl>button:hover,.ms-tl>button:focus-visible{border-color:var(--acc,#8a5a83)}.ms-tl small{display:block;color:var(--mut);font-size:13px}.ms-tl b{display:block;font-size:26px;font-weight:800;margin-top:2px;font-variant-numeric:tabular-nums;line-height:1.2}.ms-tl em{display:block;font-style:normal;font-size:12px;color:var(--mut)}
.ms-tl .wn b{color:var(--w)}.ms-tl .r b{color:var(--r)}.ms-tl .k b{color:var(--ok)}.ms-tl.sm{gap:8px;margin:0 0 6px}.ms-tl.sm>div{padding:9px 12px}.ms-tl.sm b{font-size:18px}#msd .ms-tl{grid-template-columns:1fr 1fr}
.ms-2{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:14px;align-items:start}
.ms-bx{background:var(--card);border:1px solid var(--line);border-radius:var(--rad);padding:16px;margin:0 0 14px;min-width:0}.ms-bx h3{margin:0 0 12px;font-size:16px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ms-bx h3 small,.ms-gp h4 small,#msd h4 small{font-weight:600;font-size:12px;color:var(--mut)}
/* صف مهمة */
.ms-tr{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:12px;border:1px solid var(--line);margin-bottom:6px;cursor:pointer;background:var(--card);transition:border-color .15s,background .15s}.ms-tr:hover,.ms-tr:focus-visible{border-color:var(--acc,#8a5a83);background:var(--soft);outline:0}
.ms-tr .dot{width:10px;height:10px;border-radius:50%;background:var(--wc,#8a5a83);flex:0 0 10px}.ms-tr .ti{flex:1 1 180px;min-width:0}.ms-tr .ti b{display:block;font-size:14px;line-height:1.5}.ms-tr .ti small{display:block;color:var(--mut);font-size:12px}
.ms-tr .mt{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ms-tr .qa{display:flex;gap:6px}.ms-tr.dn{opacity:.6}.ms-tr.dn .ti b{text-decoration:line-through}.ms-tr.late{border-inline-start:3px solid var(--r)}
.ms-gp{margin:0 0 12px}.ms-gp h4{margin:0 0 6px;font-size:13px;color:var(--mut);display:flex;gap:6px;align-items:center}.ms-gp.late h4{color:var(--r)}.ms-gp.today h4{color:var(--w)}
/* يحتاج قرارك */
.ms-ql{display:grid;gap:8px}.ms-qi{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:12px 14px;border-radius:14px;border:1px solid var(--line);border-inline-start:4px solid var(--c-rev);cursor:pointer;background:var(--card)}
.ms-qi:hover,.ms-qi:focus-visible{background:var(--soft);outline:0}.ms-qi .k{grid-column:1/-1;font-size:12px;font-weight:800;color:var(--c-rev)}.ms-qi .t>b{display:block;font-size:15px}.ms-qi .t small{display:block;color:var(--mut);font-size:13px;line-height:1.7}.ms-qi .a{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.ms-qi.ret,.ms-qi.late{border-inline-start-color:var(--r)}.ms-qi.ret .k,.ms-qi.late .k{color:var(--r)}.ms-qi.due{border-inline-start-color:var(--c-doing)}.ms-qi.due .k{color:var(--w)}.ms-qi.pay{border-inline-start-color:#3d7cc9}.ms-qi.pay .k{color:#3d7cc9}
.ms-ok0{padding:18px;text-align:center;color:var(--ok);font-weight:700;background:rgba(111,125,69,.08);border-radius:12px}
.ms-fd{list-style:none;margin:0;padding:0;display:grid;gap:2px}.ms-fd li{display:flex;gap:10px;padding:8px;border-radius:10px;font-size:14px;line-height:1.6}.ms-fd li[data-mkq]{cursor:pointer}.ms-fd li[data-mkq]:hover,.ms-fd li:focus-visible{background:var(--soft);outline:0}.ms-fd .i{flex:0 0 22px;text-align:center}.ms-fd small{display:block;color:var(--mut);font-size:12px}

/* بطاقات الحملات */
.ms-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(310px,100%),1fr));gap:14px}
.ms-cc{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 16px 14px;cursor:pointer;transition:border-color .15s,box-shadow .2s,transform .2s}.ms-cc::before{content:"";position:absolute;inset:0 0 auto 0;height:5px;background:var(--cc,#8a5a83)}
.ms-cc:hover,.ms-cc:focus-visible{border-color:var(--cc,#8a5a83);box-shadow:0 10px 26px -10px rgba(42,29,44,.28);transform:translateY(-2px);outline:0}.ms-cc header{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}.ms-cc header b{font-size:17px;line-height:1.4;min-width:0}
.ms-cc>small{color:var(--mut);font-size:13px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.ms-ms{display:grid;gap:7px}.ms-cc footer{display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-height:26px}
.ms-tm{background:var(--card);border:1px solid var(--line);border-radius:var(--rad);padding:12px 14px;overflow-x:auto}.ms-tm .ax{position:relative;height:22px;margin-inline-start:160px;border-bottom:1px solid var(--line);font-size:12px;color:var(--mut);min-width:420px}.ms-tm .ax span{position:absolute;top:2px}
.ms-tm .rw{display:flex;align-items:center;min-height:40px;border-bottom:1px dashed var(--line);min-width:580px}.ms-tm .rn{width:160px;flex:0 0 160px;font-size:13px;padding-inline-end:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ms-tm .tr{position:relative;flex:1;height:40px}
.ms-tm .bx{all:unset;box-sizing:border-box;cursor:pointer;position:absolute;top:8px;height:24px;border-radius:8px;background:var(--cc,#8a5a83);color:#fff;font-size:12px;display:flex;align-items:center;padding:0 8px;overflow:hidden;white-space:nowrap;min-width:8px}.ms-tm .bx.cx{opacity:.4}.ms-tm .now{position:absolute;top:0;bottom:0;width:2px;background:var(--r);opacity:.7}
.ms-tw{overflow-x:auto}.ms-tb{width:100%;border-collapse:collapse;font-size:14px}.ms-tb th{text-align:start;font-size:12px;color:var(--mut);font-weight:600;padding:8px;border-bottom:1px solid var(--line);white-space:nowrap}.ms-tb td{padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:middle}
.ms-tb tr[data-mkq]{cursor:pointer}.ms-tb tr[data-mkq]:hover,.ms-tb tr:focus-visible{background:var(--soft);outline:0}.ms-tb td.n{font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}.ms-tb small{color:var(--mut);font-weight:400}.ms-tb td .ms-b+.ms-b{margin-inline-start:4px}
/* الفريق */
.ms-lg2{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--mut);margin:0 0 10px}.ms-lg2 span{display:inline-flex;gap:5px;align-items:center}.ms-lg2 i,.ms-wl .wb i,.ms-sbar i{background:var(--c-todo)}.ms-lg2 i{width:10px;height:10px;border-radius:3px}
.ms-lg2 i.doing,.ms-wl .wb i.doing,.ms-sbar i.doing{background:var(--c-doing)}.ms-lg2 i.rev,.ms-wl .wb i.rev,.ms-sbar i.rev{background:var(--c-rev)}.ms-lg2 i.done,.ms-wl .wb i.done,.ms-sbar i.done{background:var(--c-done)}
.ms-wl{border:1px solid var(--line);border-radius:14px;margin-bottom:8px;overflow:hidden}.ms-wl.on{border-color:var(--acc,#8a5a83)}.ms-wl .wh{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:auto minmax(150px,1.1fr) minmax(120px,1.4fr) auto 46px;gap:12px;align-items:center;width:100%;padding:12px 14px}
.ms-wl .wh:hover,.ms-wl .wh:focus-visible{background:var(--soft)}.ms-wl .nm b{display:block;font-size:15px}.ms-wl .nm small{display:block;color:var(--mut);font-size:12px}.ms-wl em.r{font-style:normal;color:var(--r);font-weight:700}
.ms-wl .wb,.ms-sbar{display:flex;height:10px;border-radius:99px;overflow:hidden;gap:2px;justify-self:start}.ms-sbar{height:12px;margin:0 0 8px}.ms-wl .ht{display:grid;grid-template-columns:repeat(14,9px);gap:2px}.ms-wl .ht i{height:16px;border-radius:3px;background:rgba(128,128,128,.14)}
.ms-wl .ht .h1{background:color-mix(in srgb,var(--acc,#8a5a83) 40%,transparent)}.ms-wl .ht .h2{background:color-mix(in srgb,var(--acc,#8a5a83) 70%,transparent)}.ms-wl .ht .h3{background:var(--acc,#8a5a83)}.ms-wl .pc{font-variant-numeric:tabular-nums;text-align:end;font-size:13px}.ms-wl .bd{padding:4px 12px 10px;border-top:1px dashed var(--line);background:var(--soft)}
/* رأس الحملة */
.ms-ch0{position:relative;overflow:hidden;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px 18px 16px;margin:0 0 12px;display:grid;gap:10px}.ms-ch0::before{content:"";position:absolute;inset:0 0 auto 0;height:5px;background:var(--cc,#8a5a83)}
.ms-ch0 .r1{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ms-ch0 h2{margin:0;font-size:22px;min-width:0}.ms-ch0 .r2{display:flex;gap:10px;align-items:center;flex-wrap:wrap;color:var(--mut);font-size:13px}.ms-ch0 .chs{display:inline-flex;gap:4px;flex-wrap:wrap}.ms-ch0 .chs i{font-style:normal;font-size:12px;padding:1px 8px;border-radius:99px;background:var(--soft);color:var(--ink)}
.ms-ch0 p{margin:0;font-size:14px;line-height:1.8;color:var(--mut)}.ms-ch0 .why{font-size:13px;font-weight:700;padding:7px 12px;border-radius:10px;background:rgba(184,114,15,.12);color:var(--w)}.ms-ch0 .why.bad{background:rgba(196,54,43,.1);color:var(--r)}
.ms-k4{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 22px;padding-top:10px;border-top:1px dashed var(--line)}
.ms-who{display:inline-flex;gap:4px;flex-wrap:wrap}.ms-who button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 4px;border-radius:99px;border:1px solid var(--line);font-size:13px;min-height:34px}.ms-who button:first-child{padding:3px 12px}
.ms-who button.on{border-color:var(--acc,#8a5a83);background:var(--soft2);font-weight:700}.ms-who button:focus-visible{outline:2px solid var(--acc,#8a5a83)}
/* اللوحة */
.ms-bd{display:grid;grid-template-columns:repeat(4,minmax(240px,1fr));gap:12px;align-items:start;overflow-x:auto;padding-bottom:6px}.ms-bd.inf{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.ms-col{background:var(--soft);border-radius:var(--rad);padding:10px;min-width:0;border:2px solid transparent;transition:border-color .15s,background .15s}.ms-col.over{border-color:var(--acc,#8a5a83);background:var(--soft2)}
.ms-col header{display:flex;align-items:center;gap:7px;padding:2px 4px 10px;font-size:14px}.ms-col header>i{width:10px;height:10px;border-radius:50%;background:var(--c-todo)}.ms-col header small{background:var(--card);border-radius:99px;padding:0 8px;font-weight:700;color:var(--mut);font-size:12px}.ms-col header em{font-style:normal;font-size:12px;color:var(--mut);font-variant-numeric:tabular-nums}
.ms-col.doing header>i,.ms-col.pend header>i{background:var(--c-doing)}.ms-col.rev header>i{background:var(--c-rev)}.ms-col.ok header>i{background:#3d7cc9}.ms-col.done header>i,.ms-col.paid header>i{background:var(--c-done)}.ms-col.cls header>i{background:var(--r)}
.ms-col .kl{display:grid;gap:8px;grid-auto-rows:max-content;min-height:64px;max-height:68vh;overflow-y:auto;scrollbar-width:thin}.ms-col .pho{margin:0;padding:18px 8px;text-align:center;font-size:13px;color:var(--mut);border:1px dashed var(--line);border-radius:12px}
.ms-kc{position:relative;background:var(--card);border:1px solid var(--line);border-radius:13px;padding:11px 12px;display:grid;gap:8px;cursor:pointer;border-inline-start:3px solid var(--wc,#8a5a83);transition:box-shadow .15s,transform .15s,border-color .15s}.ms-kc[draggable=true]{cursor:grab}
.ms-kc:hover,.ms-kc:focus-visible{box-shadow:0 8px 20px -8px rgba(42,29,44,.3);transform:translateY(-1px);outline:0}.ms-kc.drag{opacity:.45}.ms-kc.late{border-color:rgba(196,54,43,.5);border-inline-start-color:var(--r)}.ms-kc.dn b{color:var(--mut)}.ms-kc>b{font-size:14px;line-height:1.55}
.ms-kc .k1,.ms-kc .k2{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.ms-kc.inf{border-inline-start-color:#8a5a83}.ms-kc .amt{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums}.ms-kc .amt small{font-size:12px;font-weight:600;color:var(--mut)}.ms-kc .dl{color:var(--mut);font-size:13px;line-height:1.6;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#mkp.dragging .ms-kc:not(.drag){pointer-events:none}.ms-hint{text-align:center}
.ms-lv{border-inline-start:4px solid var(--wc,#8a5a83)}
/* التقويم */
.ms-cn{display:inline-flex;align-items:center;gap:6px}.ms-cn b{min-width:120px;text-align:center;font-size:15px}
.ms-cal{background:var(--card);border:1px solid var(--line);border-radius:var(--rad);overflow:hidden}.ms-cal .wd,.ms-cal .wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}.ms-cal .wd span{padding:8px 6px;font-size:12px;color:var(--mut);font-weight:700;text-align:center;border-bottom:1px solid var(--line)}
.ms-cal .dy{min-height:104px;padding:5px;border-bottom:1px solid var(--line);border-inline-end:1px solid var(--line);display:flex;flex-direction:column;gap:3px;min-width:0}.ms-cal .dy:nth-child(7n){border-inline-end:0}.ms-cal .wk:last-child .dy{border-bottom:0}
.ms-cal .dy[data-mkq]{cursor:cell}.ms-cal .dy.in{background:var(--soft)}.ms-cal .dy.out{opacity:.45}.ms-cal .dy .n{font-size:12px;color:var(--mut);font-weight:700;display:flex;justify-content:space-between;gap:4px}.ms-cal .dy .n em{font-style:normal;font-size:11px;color:var(--acc,#8a5a83)}
.ms-cal .dy.now .n{color:var(--r)}.ms-cal .dy.now{box-shadow:inset 0 0 0 2px var(--r)}.ms-cal .dy small{font-size:11px;color:var(--mut)}
.ms-cal .ev{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:100%;font-size:12px;line-height:1.5;padding:2px 6px;border-radius:6px;border-inline-start:3px solid var(--wc,#8a5a83);background:color-mix(in srgb,var(--wc,#8a5a83) 14%,var(--card));overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.ms-cal .ev:hover,.ms-cal .ev:focus-visible{filter:brightness(.96);outline:1px solid var(--wc,#8a5a83)}.ms-cal .ev.dn{opacity:.55;text-decoration:line-through}.ms-cal .ev.late{border-inline-start-color:var(--r);color:var(--r)}.ms-cal .ev.inf{--wc:#8a5a83}
/* الميزانية والنتائج والملخّص */
.ms-bud{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.ms-lg{flex:1;min-width:180px;display:grid;gap:7px;font-size:13px}.ms-lg div{display:flex;align-items:center;gap:8px}.ms-lg i{width:10px;height:10px;border-radius:3px;flex:0 0 10px}.ms-lg span{flex:1}.ms-lg b{font-variant-numeric:tabular-nums}
.ms-pace{display:grid;gap:10px}.ms-kp{display:grid;gap:12px}.ms-kp .k{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;font-size:14px}.ms-kp .k .ms-bar{grid-column:1/-1;height:9px}.ms-kp small{color:var(--mut);font-size:12px}.ms-kp b{font-variant-numeric:tabular-nums}
.ms-ins{display:grid;gap:8px}.ms-ins div{padding:10px 12px;border-radius:12px;font-size:14px;line-height:1.7;background:var(--soft)}.ms-ins .ok{background:rgba(111,125,69,.13);color:var(--ok)}.ms-ins .warn{background:rgba(184,114,15,.14);color:var(--w)}.ms-ins .bad{background:rgba(196,54,43,.1);color:var(--r)}
.ms-sts{display:grid;gap:9px;margin-top:12px}.ms-st{display:grid;grid-template-columns:minmax(120px,170px) auto minmax(60px,1fr) auto auto;gap:10px;align-items:center;font-size:13px}.ms-st .nm{color:var(--wc);font-weight:700}.ms-st b{font-variant-numeric:tabular-nums}
/* الدرج الجانبي */
#msd{position:fixed;inset:0;z-index:78;display:none}#msd.on{display:block}.msd-bg{position:absolute;inset:0;background:rgba(20,16,21,.42);animation:ms-fade .2s both}
.msd-p{position:absolute;top:0;bottom:0;inset-inline-end:0;width:min(520px,100%);background:var(--card);color:var(--ink);display:flex;flex-direction:column;box-shadow:0 0 50px rgba(0,0,0,.3);animation:ms-in .26s cubic-bezier(.16,1,.3,1) both}
@keyframes ms-fade{from{opacity:0}}@keyframes ms-in{from{transform:translateX(-40px);opacity:0}}html.tz-en .msd-p{animation-name:ms-in2}@keyframes ms-in2{from{transform:translateX(40px);opacity:0}}
#msd-h{padding:14px 18px 12px;border-bottom:1px solid var(--line)}.msd-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.msd-top .cn{font-size:13px;color:var(--mut);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#msd-h h3{margin:10px 0 12px;font-size:20px;line-height:1.5}
.ms-stp{list-style:none;margin:0;padding:0;display:flex;gap:4px}.ms-stp li{flex:1;font-size:12px;color:var(--mut);display:grid;gap:5px;text-align:center}.ms-stp li i{display:block;height:5px;border-radius:99px;background:rgba(128,128,128,.2)}.ms-stp li.dn i{background:var(--c-done)}.ms-stp li.on{color:var(--acc,#8a5a83);font-weight:800}.ms-stp li.on i{background:var(--acc,#8a5a83)}
.msd-s{flex:1;overflow-y:auto;padding:14px 18px 18px;display:grid;gap:12px;align-content:start;grid-auto-rows:max-content}.msd-s h4{margin:6px 0 0;font-size:14px;display:flex;gap:6px;align-items:center}.msd-ac{display:flex;gap:8px;flex-wrap:wrap}
.ms-nt{padding:11px 13px;border-radius:12px;font-size:14px;line-height:1.7;display:grid;gap:2px}.ms-nt p{margin:0;white-space:pre-wrap}.ms-nt small{color:inherit;opacity:.8;font-size:12px}.ms-nt.rev{background:var(--soft2);color:var(--acc,#8a5a83)}[data-theme=dark] .ms-nt.rev{color:#cfb1c8}.ms-nt.ok{background:rgba(111,125,69,.14);color:var(--ok)}.ms-nt.ret{background:rgba(196,54,43,.1);color:var(--r)}
.ms-meta{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;margin:0;padding:12px;border:1px solid var(--line);border-radius:12px}.ms-meta div{min-width:0}.ms-meta .wd2{grid-column:1/-1}.ms-meta dt{font-size:12px;color:var(--mut);margin-bottom:2px}.ms-meta dd{margin:0;font-size:14px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;line-height:1.6}.ms-meta dd.r{color:var(--r);font-weight:700}
.ms-cl{display:grid;gap:4px}.ms-cl label{display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:8px;cursor:pointer;font-size:14px}.ms-cl label:hover{background:var(--soft)}.ms-cl input{width:17px;height:17px;accent-color:var(--olive,#6f7d45)}.ms-cl input:checked+span{color:var(--mut);text-decoration:line-through}
.ms-at{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}.ms-at .im{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;border:1px solid var(--line)}.ms-at .im img{width:100%;height:100%;object-fit:cover;display:block}.ms-at .im .ms-ib,.ms-at .afile .ac .ms-ib{background:rgba(0,0,0,.55);color:#fff;width:24px;height:24px;flex-basis:24px;font-size:14px}.ms-at .im .ms-ib{position:absolute;top:5px;inset-inline-end:5px}
.ms-at .afile{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--line);border-radius:12px}.ms-at .afile .ext{flex:0 0 42px;height:42px;border-radius:10px;background:var(--soft2);color:var(--acc,#8a5a83);font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center}.ms-at .afile .nm{flex:1;min-width:0;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ms-at .afile .ac{display:flex;gap:6px;align-items:center}
.ms-at .add{aspect-ratio:1;border:1.5px dashed var(--line);border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;font-size:12px;color:var(--mut);cursor:pointer;padding:6px}.ms-at .add b{font-size:22px;color:var(--acc,#8a5a83)}.ms-at .add:hover,.ms-at .add:focus-visible{border-color:var(--acc,#8a5a83);color:var(--ink);outline:0}.ms-at .add.wait{cursor:progress}
.ms-rs{padding:10px 12px;border-radius:12px;background:var(--soft);font-size:14px}.ms-rs small{display:block;color:var(--mut);font-size:12px}.ms-rs p{margin:2px 0 0;white-space:pre-wrap;word-break:break-word}
.msd-tabs{margin-top:8px;justify-self:start}.ms-cm{list-style:none;margin:0;padding:0;display:grid;gap:10px}.ms-cm li{display:flex;gap:9px;align-items:flex-start}.ms-cm li>div{flex:1;min-width:0;background:var(--soft);border-radius:4px 14px 14px 14px;padding:8px 12px}.ms-cm li.me>div{background:var(--soft2)}
.ms-cm .h{display:flex;gap:8px;align-items:center}.ms-cm .h b{font-size:13px}.ms-cm .h small{color:var(--mut);font-size:12px;flex:1}.ms-cm .h .ms-ib{width:22px;height:22px;flex-basis:22px;font-size:13px;opacity:0}.ms-cm li:hover .ms-ib,.ms-cm .ms-ib:focus-visible{opacity:1}.ms-cm p{margin:2px 0 0;font-size:14px;line-height:1.75;white-space:pre-wrap;word-break:break-word}
.msd-f{display:flex;gap:8px;align-items:flex-end;padding:10px 14px;border-top:1px solid var(--line);background:var(--card)}.msd-f textarea{flex:1;resize:none;min-height:40px;max-height:140px;border-radius:12px;border:1px solid var(--line);background:var(--bg,transparent);color:var(--ink);padding:9px 12px;font:inherit;font-size:14px;line-height:1.6}.msd-f textarea:focus{outline:2px solid var(--acc,#8a5a83);outline-offset:-1px}
.ms-amt{display:flex;align-items:baseline;gap:6px}.ms-amt b{font-size:30px;font-weight:800;font-variant-numeric:tabular-nums}.ms-amt small{color:var(--mut)}.ms-amt span{margin-inline-start:auto}
.ms-ib0{font-family:ui-monospace,Consolas,monospace;direction:ltr;unicode-bidi:isolate;letter-spacing:.5px}.ms-ibx{display:grid;gap:6px;padding:12px;border:1px solid var(--line);border-radius:12px;font-size:14px}.ms-ibx b{font-size:15px}.ms-ibx div{display:flex;gap:6px}
/* 🤝 (v272) التحويلات والجهات */
.ms-ty{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:800;padding:2px 9px;border-radius:99px;white-space:nowrap;color:#8a5a00;background:rgba(184,114,15,.16)}.ms-ty.c{color:#3d7cc9;background:rgba(61,124,201,.15)}
[data-theme=dark] .ms-ty{color:#f6c770}[data-theme=dark] .ms-ty.c{color:#9cc7f0}
.ms-paid{display:grid;gap:2px;padding:14px 16px;border-radius:14px;background:linear-gradient(135deg,#6f7d45,#6f7d45);color:#fff;box-shadow:0 10px 24px -10px rgba(111,125,69,.7)}.ms-paid b{font-size:20px}.ms-paid span{font-size:14px;font-variant-numeric:tabular-nums}.ms-paid small{font-size:12px;opacity:.9;color:#fff}.ms-paid small b,.ms-wait small b{font-size:inherit}
.ms-paid.sm{display:inline-block;padding:3px 12px;border-radius:99px;font-size:13px;font-weight:800;box-shadow:none;justify-self:start}
.ms-wait{display:grid;gap:2px;padding:12px 16px;border-radius:14px;background:rgba(184,114,15,.16);color:var(--w);border:1px dashed rgba(184,114,15,.6)}.ms-wait b{font-size:16px}.ms-wait small{font-size:12px;color:inherit}
.ms-pb{padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--soft);display:grid;gap:4px}.ms-pb .h{display:flex;justify-content:space-between;gap:8px;font-size:13px}.ms-pb .h small{color:var(--mut)}.ms-pb p{margin:0;font-size:14px;line-height:1.8}.ms-pb small{color:var(--mut);font-size:12px}
.ms-pb b.wn,.ms-py .pl b.wn{color:var(--w)}.ms-pb b.k,.ms-py .pl b.k{color:var(--ok)}
.ms-in.big{flex:1 1 320px;min-height:42px;font-size:15px}.ms-tl .hot{border-color:rgba(184,114,15,.7);background:linear-gradient(180deg,rgba(184,114,15,.14),var(--card));box-shadow:0 10px 26px -14px rgba(184,114,15,.8)}
.ms-pyl{display:grid;gap:10px}
.ms-py{display:grid;grid-template-columns:170px minmax(0,1.4fr) 150px minmax(0,1.3fr) auto;gap:6px 16px;align-items:center;padding:14px 16px;border-radius:16px;border:1px solid var(--line);background:var(--card);cursor:pointer;border-inline-start:8px solid var(--c-doing);transition:box-shadow .15s,transform .15s}
.ms-py:hover,.ms-py:focus-visible{box-shadow:0 10px 24px -12px rgba(42,29,44,.35);transform:translateY(-1px);outline:0}
.ms-py .st{display:grid;gap:2px;padding:9px 12px;border-radius:12px;text-align:center;background:rgba(184,114,15,.16);color:var(--w)}.ms-py .st b{font-size:14px}.ms-py .st small{font-size:12px;color:inherit;opacity:.85}
.ms-py.paid{border-inline-start-color:var(--c-done);background:linear-gradient(90deg,rgba(111,125,69,.1),var(--card) 45%)}html[dir=ltr] .ms-py.paid{background:linear-gradient(270deg,rgba(111,125,69,.1),var(--card) 45%)}
.ms-py.paid .st{background:linear-gradient(135deg,#6f7d45,#6f7d45);color:#fff}.ms-py.paid .st b{font-size:15px}
.ms-py .nm{min-width:0;display:grid;gap:4px}.ms-py .nm>b{font-size:16px}.ms-py .nm>span{display:flex;gap:6px;flex-wrap:wrap}.ms-py .nm small{color:var(--mut);font-size:13px;line-height:1.6}
.ms-py .amo{text-align:center}.ms-py .amo b{display:block;font-size:22px;font-weight:800;font-variant-numeric:tabular-nums}.ms-py .amo small{color:var(--mut);font-size:12px}
.ms-py .pl{font-size:13px;color:var(--mut);line-height:1.8}.ms-py .pl b{color:var(--ink);font-variant-numeric:tabular-nums}

@media (max-width:1100px){.ms-py{grid-template-columns:150px minmax(0,1fr) auto}.ms-py .pl{grid-column:1/-1}.ms-py .ac{grid-column:1/-1}}
@media (max-width:760px){.ms-py{grid-template-columns:1fr auto}.ms-py .st{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center}}
/* النماذج */
#mkm{position:fixed;inset:0;z-index:79;display:none;align-items:center;justify-content:center;background:rgba(20,16,21,.5);padding:16px}#mkm.on{display:flex}
#mkm>div{background:var(--card);color:var(--ink);border-radius:18px;padding:20px;width:min(620px,100%);max-height:92vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3)}#mkm h3{margin:0 0 4px;font-size:18px}#mkm .sub{color:var(--mut);font-size:13px;margin:0 0 10px;line-height:1.7}
#mkm .lb{display:block;font-size:13px;color:var(--mut);margin:12px 0 5px}#mkm input:not([type=checkbox]):not([type=radio]),#mkm select,#mkm textarea{width:100%;min-height:40px;border-radius:11px;border:1px solid var(--line);background:var(--bg,transparent);color:var(--ink);padding:8px 12px;font:inherit;font-size:14px}#mkm textarea{line-height:1.7;resize:vertical}
#mkm input:focus,#mkm select:focus,#mkm textarea:focus{outline:2px solid var(--acc,#8a5a83);outline-offset:-1px}#mkm .row{display:flex;gap:8px;justify-content:flex-end;align-items:center;margin-top:8px;flex-wrap:wrap}#mkm .g2{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}#mkm .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 10px}
#mkm .chs{display:flex;flex-wrap:wrap;gap:6px}#mkm .chs label{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border:1px solid var(--line);border-radius:99px;font-size:13px;cursor:pointer}#mkm .chs label:has(input:checked){border-color:var(--acc,#8a5a83);background:var(--soft2)}#mkm .sw{display:inline-block;width:16px;height:16px;border-radius:5px}
#mkm .ck{display:flex;gap:10px;align-items:flex-start;margin-top:14px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;cursor:pointer}#mkm .ck input{width:18px;height:18px;margin-top:3px;accent-color:var(--acc,#8a5a83)}#mkm .ck b{display:block;font-size:14px}#mkm .ck small{display:block;color:var(--mut);font-size:12px;line-height:1.6}
#mkm .kr{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto;gap:6px;margin-bottom:6px;align-items:center}#mkm .ppl{max-height:210px;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:6px;margin-top:6px}#mkm .ppl label{display:flex;gap:8px;align-items:center;padding:6px;border-radius:8px;cursor:pointer;font-size:14px}#mkm .ppl label:hover{background:var(--soft)}
#mkm .ibh{font-size:13px;margin-top:4px;min-height:18px}#mkm .ibh.ok{color:var(--ok)}#mkm .ibh.bad,#mkm .err{color:var(--r)}#mkm .err{font-size:13px;margin-top:10px;min-height:18px}
#mkm .pay{border:1px solid var(--line);border-radius:14px;overflow:hidden;margin:8px 0}#mkm .pay>div{display:flex;justify-content:space-between;gap:10px;padding:9px 12px;border-bottom:1px solid var(--line);font-size:14px;align-items:center}#mkm .pay>div:last-child{border-bottom:0}#mkm .pay>div>span:first-child{color:var(--mut);font-size:13px}#mkm .ibr{display:flex;gap:6px;align-items:center}
#mkm .tpl{display:grid;grid-template-columns:auto minmax(0,1.4fr) minmax(0,1fr) minmax(0,.9fr);gap:6px;align-items:center;margin-bottom:6px;font-size:13px}
/* الشاشات الأصغر */
@media (max-width:1100px){.ms-2{grid-template-columns:1fr}.ms-wl .wh{grid-template-columns:auto minmax(0,1fr) 46px}.ms-wl .wb{grid-column:1/-1;width:100%!important}.ms-wl .ht{display:none}}
@media (max-width:760px){.ms-tl{grid-template-columns:1fr 1fr}.ms-hd{gap:8px}.ms-ttl{font-size:18px;flex:1 1 100%}.ms-g{grid-template-columns:1fr}
 .ms-bd{grid-template-columns:repeat(4,82vw);scroll-snap-type:x mandatory;margin-inline:-4px;padding-inline:4px}.ms-bd.inf{grid-template-columns:repeat(4,82vw)}.ms-col{scroll-snap-align:center}.ms-col .kl{max-height:none}.ms-hint{display:none}
 .ms-cal .dy{min-height:72px;padding:3px}.ms-cal .ev{font-size:11px;padding:1px 4px}.ms-cal .wd span{font-size:11px;padding:6px 2px}.ms-cal .dy .n em{display:none}
 .ms-tb thead{display:none}.ms-tb,.ms-tb tbody,.ms-tb tr,.ms-tb td{display:block;width:100%}.ms-tb tr{border-bottom:1px solid var(--line);padding:8px 2px}.ms-tb td{border:0;padding:3px 8px}.ms-tb td[data-l]::before{content:attr(data-l) ": ";color:var(--mut);font-weight:400;font-size:12px}
 .ms-st{grid-template-columns:minmax(0,1fr) auto auto}.ms-st .ms-bar{grid-column:1/-1;order:5}.ms-qi{grid-template-columns:1fr}.ms-qi .a{justify-content:flex-start}.ms-ch0{padding:16px 14px 14px}.ms-ch0 h2{font-size:18px;flex:1 1 60%}
 .msd-p{width:100%}#mkm{padding:0;align-items:flex-end}#mkm>div{border-radius:18px 18px 0 0;max-height:94vh;width:100%}#mkm .g2,#mkm .g3{grid-template-columns:1fr}#mkm .tpl{grid-template-columns:auto 1fr}#mkm .tpl select,#mkm .tpl input[type=date]{grid-column:2}
 .ms-tm .rn{width:100px;flex-basis:100px}.ms-tm .ax{margin-inline-start:100px}.ms-tr .mt{flex:1 1 100%}}
@media (prefers-reduced-motion:reduce){.msd-p,.msd-bg,.ms-sk i{animation:none}.ms-cc,.ms-kc,.ms-bar i{transition:none}}
html.lite .msd-p,html.lite .msd-bg{animation:none}
/* الطباعة */
body.mkpr>*:not(#mkpr){display:none!important}#mkpr{display:none}body.mkpr #mkpr{display:block}
/* 🤝 (v274) قائمة المؤثرين + مهمة مربوطة بمؤثر */

.ms-tp{border:1px solid rgba(184,114,15,.5);background:linear-gradient(180deg,rgba(184,114,15,.1),transparent);border-radius:14px;padding:11px 13px;margin:0 0 12px}.ms-tp .h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ms-tp .h b{font-size:15px}.ms-tp p{margin:7px 0 0;font-size:13px;line-height:1.7}.ms-tp small{display:block;margin-top:5px;color:var(--mut);font-size:12px}

/* 📢 (v275) صرف الإعلان الممول */
.mlk{border:1px solid var(--line);border-radius:14px;padding:11px 13px;margin:0 0 12px;display:flex;flex-direction:column;gap:8px}.mlk .h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.mlk .h b{font-size:15px}.mlk>p,.mlk>small{margin:0;line-height:1.7}
.mlk-l{display:grid;gap:8px}.mlk-r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;align-items:center;padding:10px 12px;border-radius:12px;background:var(--soft)}.mlk-r.off{opacity:.62}
.mlk-n{display:grid;gap:2px;min-width:0}.mlk-n b{font-size:14px;overflow-wrap:anywhere}.mlk-n small{font-size:12px;color:var(--mut)}.mlk-u{font-size:12px;color:var(--acc,#8a5a83);font-weight:700;overflow-wrap:anywhere;justify-self:start}
.mlk-c{display:grid;justify-items:end;text-align:end;gap:0}.mlk-c b{font-size:22px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}.mlk-c small{font-size:11px;color:var(--mut)}.mlk-c span{font-size:11px;color:var(--mut)}
.mlk-a{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
@media (max-width:560px){.mlk-r{grid-template-columns:minmax(0,1fr)}.mlk-c{justify-items:start;text-align:start;grid-template-columns:auto auto;justify-content:start;align-items:baseline;gap:0 6px}.mlk-c span{grid-column:1/-1}}
.ms-ad{border:1px solid rgba(61,124,201,.45);background:linear-gradient(180deg,rgba(61,124,201,.09),transparent);border-radius:14px;padding:11px 13px;margin:0 0 12px;display:flex;flex-direction:column;gap:8px}.ms-ad .h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ms-ad .h b{font-size:15px}
.ms-ad .rows{display:flex;flex-direction:column;gap:4px;max-height:260px;overflow:auto}.ms-ad .rw{display:flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:6px 10px;font-size:13px}.ms-ad .rw span{color:var(--mut);font-variant-numeric:tabular-nums;flex:0 0 auto}.ms-ad .rw b{font-variant-numeric:tabular-nums;flex:0 0 auto}.ms-ad .rw small{flex:1;min-width:0;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ms-adp{display:flex;flex-direction:column;gap:8px}.ms-adp>div{display:grid;grid-template-columns:minmax(120px,190px) 1fr auto 86px;gap:10px;align-items:center;font-size:14px}.ms-adp b{font-variant-numeric:tabular-nums}.ms-adp small{color:var(--mut);text-align:end}
@media (max-width:560px){.ms-adp>div{grid-template-columns:1fr auto;}.ms-adp .ms-bar{grid-column:1/-1;order:3}.ms-adp small{grid-column:1/-1;order:4;text-align:start}}
/* 📢 (v278) منصات الإعلان في نموذج المهمة + جدول الأيام × المنصات + نموذج صرف اليوم */
#mkm .ms-apk{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#mkm .ms-apk .apk{display:flex;align-items:center;gap:8px;min-height:42px;padding:5px 10px;border:1px solid var(--line);border-radius:12px;cursor:pointer;font-size:14px;transition:border-color .15s,background-color .15s}
#mkm .ms-apk .apk:has(input:checked){border-color:var(--acc,#8a5a83);background:var(--soft)}
#mkm .ms-apk .apk input[type=checkbox]{width:18px;height:18px;flex:0 0 auto;margin:0;accent-color:var(--acc,#8a5a83)}
#mkm .ms-apk .apk span{flex:1;min-width:0}
#mkm .ms-apk .apk .apb{flex:0 0 116px;width:116px;min-width:0;margin:0;padding:5px 8px;font-size:13px;display:none}
#mkm .ms-apk .apk input:checked~.apb{display:block}
.ms-tl.sm.ms-t2{grid-template-columns:1fr 1fr}
#mkm .ms-adf{display:flex;flex-direction:column;gap:6px}
#mkm .ms-adf .rw{display:grid;grid-template-columns:minmax(0,1fr) 104px 104px 104px;gap:2px 8px;align-items:center}
#mkm .ms-adf .rw label,#mkm .ms-adf .rw span{font-size:14px;font-weight:600}
#mkm .ms-adf .rw input{margin:0;width:100%}
#mkm .ms-adf .rw b{font-variant-numeric:tabular-nums}
#mkm .ms-adf .rw small{grid-column:1/-1;color:var(--mut);font-size:12px;line-height:1.5}
#mkm .ms-adf .rw small:empty{display:none}
.ms-adp.sm>div{grid-template-columns:minmax(96px,150px) 1fr auto 78px;font-size:13px}
.ms-adw{overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:var(--card);max-height:300px;overflow-y:auto}
.ms-adt{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}
.ms-adt th,.ms-adt td{padding:7px 10px;text-align:start;white-space:nowrap;border-bottom:1px solid var(--line)}
.ms-adt th{position:sticky;top:0;background:var(--card);color:var(--mut);font-weight:600;font-size:12px;z-index:1}
.ms-adt tfoot td{border-bottom:0;font-weight:700;background:var(--soft);position:sticky;bottom:0}
.ms-adt td:last-child:has(button){width:1%;padding:3px 6px}
@media (max-width:560px){#mkm .ms-adf .rw{grid-template-columns:1fr 1fr 1fr}#mkm .ms-adf .rw label,#mkm .ms-adf .rw>span{grid-column:1/-1}#mkm .ms-apk{grid-template-columns:1fr}.ms-adp.sm>div{grid-template-columns:1fr auto}}
@media print{#mkpr{font-size:12.5px;color:#111}#mkpr h1{font-size:20px;margin:0 0 4px}#mkpr h2{font-size:15px;margin:16px 0 6px;border-bottom:2px solid #8a5a83;padding-bottom:3px}#mkpr table{width:100%;border-collapse:collapse}#mkpr th,#mkpr td{border:1px solid #ccc;padding:5px 6px;text-align:start}#mkpr th{background:#fffaf3}
 #mkpr .kv{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#mkpr .kv div{border:1px solid #ccc;border-radius:8px;padding:6px 8px}#mkpr .kv small{display:block;color:#555}#mkpr .kv b{font-size:15px}#mkpr p{margin:4px 0}}
/* ===== (v362) إعادة هيكلة: أقسام أقل، «اليوم»، الخطوة التالية، نماذج بخطوات ===== */
.msx-hd{align-items:flex-start}.msx-tt{display:grid;gap:2px;min-width:0}.msx-tt small{color:var(--mut);font-size:13px}
.msx-nav button{padding:9px 14px}.msx-ni{font-size:15px;line-height:1}
.ms-b.msx-hb{background:transparent;border-style:dashed}
.ms-seg i.hot{background:var(--w);color:#fff}
/* الترحيب */
.msx-wel{background:linear-gradient(135deg,var(--soft2),var(--soft));border:1px solid var(--line);border-radius:var(--rad);padding:14px 16px;margin:0 0 14px}
.msx-wel .h{display:flex;align-items:center;gap:8px;margin:0 0 10px}.msx-wel .h b{font-size:16px}
.msx-wel ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:10px}
.msx-wel li{background:var(--card);border-radius:13px;padding:10px 12px;display:grid;gap:3px;align-content:start}.msx-wel li i{font-style:normal;font-size:22px}.msx-wel li b{font-size:14px}.msx-wel li small{color:var(--mut);font-size:12.5px;line-height:1.6}
/* رأس «اليوم» */
.msx-hero{display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:var(--rad);padding:16px 18px;margin:0 0 14px}
.msx-hero>div:first-child{flex:1 1 260px;min-width:0}.msx-hero h3{margin:0 0 4px;font-size:20px}.msx-hero p{margin:0;color:var(--mut);font-size:14.5px;line-height:1.8}

.msx-mini{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;flex:0 1 360px}.msx-mini div{background:var(--soft);border-radius:13px;padding:10px;text-align:center;display:grid}.msx-mini b{font-size:22px}.msx-mini small{color:var(--mut);font-size:12px}.msx-mini .r b{color:var(--r)}.msx-mini .k b{color:var(--ok)}
.msx-inb{border-color:var(--acc,#8a5a83);box-shadow:0 0 0 3px var(--soft)}
.msx-ret{border-color:var(--w);box-shadow:0 0 0 3px rgba(184,114,15,.12)}
/* الحملات (سطر مختصر) */
.msx-cl{display:grid;gap:8px}
.msx-cr{position:relative;cursor:pointer;border:1px solid var(--line);border-radius:14px;padding:10px 12px;border-inline-start:5px solid var(--cc,#8a5a83);display:grid;gap:6px;background:var(--card);transition:border-color .15s,box-shadow .15s}
.msx-cr:hover{box-shadow:0 4px 14px rgba(42,29,44,.1)}.msx-cr:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.msx-cr .r1{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.msx-cr .r1 b{flex:1 1 auto;min-width:0;font-size:15px}.msx-cr>small{color:var(--mut);font-size:12.5px}.msx-cr>small em{font-style:normal;color:var(--w)}
.msx-cr .r2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:4px 12px}
.msx-st{font-size:12px;font-weight:700;padding:3px 10px;border-radius:99px;background:var(--soft);white-space:nowrap}.msx-st.ok{background:rgba(111,125,69,.14);color:var(--ok)}.msx-st.warn{background:rgba(184,114,15,.15);color:var(--w)}.msx-st.bad{background:rgba(196,54,43,.12);color:var(--r)}.msx-st.big{font-size:13px;padding:5px 12px}
.msx-pr{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px dashed var(--line)}.msx-pr:last-child{border-bottom:0}
details.msx-dt>summary,details.msx-dt2>summary{cursor:pointer;list-style:none}details.msx-dt>summary::-webkit-details-marker,details.msx-dt2>summary::-webkit-details-marker,details.msx-lg>summary::-webkit-details-marker,details.msx-adv>summary::-webkit-details-marker{display:none}
details.msx-dt>summary{display:flex;align-items:center}details.msx-dt>summary h3{margin:0;flex:1}details.msx-dt>summary::after{content:"▾";color:var(--mut)}details.msx-dt[open]>summary::after{content:"▴"}details.msx-dt[open]>summary{margin-bottom:8px}
details.msx-dt2{margin-top:10px}details.msx-dt2>summary{font-weight:700;font-size:14px;color:var(--mut);padding:6px 0}
/* بطاقة مهمة بزر الخطوة التالية */
.msx-tl{display:grid;gap:8px}
.msx-tk{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:10px;align-items:center;cursor:pointer;border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:var(--card);border-inline-start:4px solid var(--wc,#8a5a83);transition:box-shadow .15s}
.msx-tk:hover{box-shadow:0 4px 14px rgba(42,29,44,.1)}.msx-tk:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}.msx-tk.late{background:rgba(196,54,43,.05)}
.msx-tk .ic{width:38px;height:38px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:19px;background:var(--soft)}
.msx-tk .tx{display:grid;gap:3px;min-width:0}.msx-tk .tx b{font-size:15px;overflow:hidden;text-overflow:ellipsis}.msx-tk .tx small{color:var(--mut);font-size:12.5px;line-height:1.6}
.msx-tk .mt{display:flex;gap:4px;align-items:center;flex-wrap:wrap;justify-content:flex-end}.msx-tk .msx-go{display:flex;justify-content:flex-end}
.ms-tr i.msx-ic{width:26px;height:26px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:14px;background:var(--soft);flex:0 0 26px}
/* المؤثرون والتحويلات */

/* رأس الحملة */
.msx-ch .r1 .nm{display:grid;gap:2px;min-width:0;flex:0 1 auto}.msx-ch .r1 .nm small{color:var(--mut);font-size:13px}
.ms-ch0.msx-ch{overflow:visible}
details.msx-more{position:relative}details.msx-more>summary{list-style:none}details.msx-more>summary::-webkit-details-marker{display:none}
details.msx-more>div{position:absolute;inset-inline-end:0;top:calc(100% + 6px);z-index:5;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:6px;display:grid;gap:4px;min-width:210px;box-shadow:0 12px 30px rgba(0,0,0,.16)}
details.msx-more>div .ms-b{justify-content:flex-start;border-color:transparent}details.msx-more>div .ms-b:hover{background:var(--soft)}
.msx-vt button{font-size:14.5px}
.msx-lay{margin-inline-start:4px}
/* المطلوب الآن */
.msx-nx ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.msx-nx li{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 12px;border-radius:12px;background:var(--soft);font-size:14px;border-inline-start:4px solid var(--mut)}
.msx-nx li>span{flex:1 1 220px}.msx-nx li>div{display:flex;gap:6px;flex-wrap:wrap}
.msx-nx li.warn{border-inline-start-color:var(--w)}.msx-nx li.bad{border-inline-start-color:var(--r)}.msx-nx li.info{border-inline-start-color:#3d7cc9}
.msx-gl{margin:10px 0 0;font-size:14px;line-height:1.8}.msx-chs{display:flex;gap:4px;flex-wrap:wrap;margin-top:8px}.msx-chs i{font-style:normal;font-size:12px;padding:2px 9px;border-radius:99px;background:var(--soft);color:var(--ink)}
.msx-tm{display:flex;align-items:center;gap:8px;margin-top:10px}.msx-tm small{color:var(--mut);font-size:12.5px}
/* قائمة المهام بالحالة */
.msx-lg.rev{border-color:var(--c-rev)}.msx-lg h3 .ms-mu{margin:0;font-weight:400;font-size:12.5px}
details.msx-lg>summary{cursor:pointer;list-style:none}details.msx-lg>summary h3{margin:0}details.msx-lg[open]>summary h3{margin:0 0 10px}
/* إرشاد الدرج */
.msx-gd{display:grid;gap:3px;padding:10px 12px;border-radius:12px;background:rgba(61,124,201,.1);border:1px solid rgba(61,124,201,.28);margin:0 0 10px;font-size:13.5px;line-height:1.7}.msx-gd b{font-size:14px}.msx-gd.wait{background:var(--soft);border-color:var(--line)}
/* نموذج الحملة بخطوات */
.msx-wz{list-style:none;margin:10px 0 14px;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.msx-wz button{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:flex;align-items:center;gap:7px;padding:8px 10px;border-radius:12px;background:var(--soft);font-size:13px;font-weight:700;color:var(--mut)}
.msx-wz i{font-style:normal;width:22px;height:22px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--card);font-size:12px;flex:0 0 22px}
.msx-wz li.on button{background:var(--acc,#8a5a83);color:#fff}.msx-wz li.on i{color:var(--acc,#8a5a83)}.msx-wz li.dn i{background:var(--olive,#6f7d45);color:#fff;font-size:0}.msx-wz li.dn i::after{content:"✓";font-size:12px}
.msx-wz button:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.msx-dur{font-size:13px;color:var(--mut);margin-top:6px}.msx-dur.bad{color:var(--r)}
.msx-tip{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:var(--soft);font-size:13px;line-height:1.7}
.msx-done{padding:10px 12px;border-radius:12px;background:rgba(111,125,69,.14);color:var(--ok);font-weight:700;margin:0 0 12px}
/* اختيار الحملة */
.msx-pk{display:grid;gap:8px;margin:10px 0}.msx-pkb{all:unset;box-sizing:border-box;cursor:pointer;display:grid;gap:3px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);border-inline-start:5px solid var(--cc,#8a5a83)}.msx-pkb:hover{background:var(--soft)}.msx-pkb small{color:var(--mut);font-size:12.5px}.msx-pkb:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
/* نوع المهمة */
.msx-ty{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,160px),1fr));gap:8px;margin-top:6px}
.msx-tyb{all:unset;box-sizing:border-box;cursor:pointer;display:grid;gap:3px;padding:12px;border-radius:14px;border:1px solid var(--line);border-top:4px solid var(--wc,#8a5a83);transition:background .15s,transform .1s}
.msx-tyb i{font-style:normal;font-size:24px;line-height:1.1}.msx-tyb b{font-size:14.5px}.msx-tyb small{color:var(--mut);font-size:12px;line-height:1.5}
.msx-tyb:hover{background:var(--soft)}.msx-tyb:active{transform:scale(.98)}.msx-tyb:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.msx-tyc{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:2px 0 4px}.msx-tyc .ms-in.sm{min-height:30px;font-size:13px}
details.msx-adv{margin-top:12px;border:1px dashed var(--line);border-radius:12px;padding:8px 12px}details.msx-adv>summary{cursor:pointer;font-size:13.5px;font-weight:700;color:var(--mut);list-style:none}details.msx-adv>summary::before{content:"＋ "}details.msx-adv[open]>summary::before{content:"－ "}
.msx-tpa{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:var(--soft)}.msx-tpa select{width:100%}
/* الشرح */
.msx-hlp h4{margin:16px 0 6px;font-size:15px}.msx-hlp details{margin-top:12px;border-top:1px solid var(--line);padding-top:8px}.msx-hlp summary{cursor:pointer;font-weight:700;color:var(--acc,#8a5a83)}
.msx-hl{margin:0;padding:0 18px 0 0;display:grid;gap:6px}html.tz-en .msx-hl{padding:0 0 0 18px}.msx-hl li{line-height:1.75;font-size:14px}.msx-hl li b{display:block}.msx-hl li span{color:var(--mut)}
@media (max-width:760px){.msx-wel ol{gap:6px;grid-template-columns:minmax(0,1fr)}.msx-wel li{grid-template-columns:auto minmax(0,1fr);column-gap:10px;padding:8px 10px}.msx-wel li i{grid-row:1/3;font-size:20px;align-self:center}.msx-wel .h b{font-size:14.5px}}
@media (max-width:760px){.msx-tk{grid-template-columns:auto minmax(0,1fr)}.msx-tk .mt{grid-column:2;justify-content:flex-start}.msx-tk .msx-go{grid-column:1/-1}.msx-tk .msx-go .ms-b{width:100%}.msx-hd .ms-nav{order:3;width:100%}.msx-wz button{font-size:12px;padding:7px}}
/* (v444) «اليوم»: قائمة واحدة + كروت الأداء */
.msx-hero.mtd-h{background:none;border:0;padding:2px 2px 0;margin:0 0 12px}.mtd-pf{margin:0 0 14px}.mtd-pf .mpf-hero{margin:0}
.msx-cr.mtd-cr{gap:2px;padding:11px 12px}.msx-cr.mtd-cr>small .ov{color:var(--r);font-weight:700}
details.msx-more.mtd-new>div{min-width:200px}details.msx-more.mtd-new[open]>summary{filter:brightness(.94)}
@media (max-width:1500px){.msx-hd .ms-nav{order:3;width:100%}}
@media (max-width:760px){.msx-hd details.mtd-new{order:2;flex:1 1 auto}.msx-hd details.mtd-new>summary{width:100%;justify-content:center}.msx-hd details.mtd-new>div{inset-inline:0;min-width:0}.mpf-top.mtd .ms-seg{order:3}}
/* (v445) صفحة الحملة: ثلاثة أرقام + أقسام تُفتح وتُطوى */
.mcp-k3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.mcp-k{background:var(--soft);border-radius:14px;padding:12px 14px;display:grid;gap:5px;min-width:0}
.mcp-k small{font-size:12.5px;font-weight:700;color:var(--mut)}.mcp-k b{font-size:26px;font-weight:800;line-height:1.25}.mcp-k b em{font-style:normal;font-size:13px;font-weight:600;color:var(--mut)}.mcp-k span{font-size:12.5px;color:var(--mut)}
.mcp-k.r b{color:var(--r)}.mcp-k.wn b{color:var(--w)}.mcp-k.k b{color:var(--ok)}.mcp-k.k b em,.mcp-k.r b em,.mcp-k.wn b em{color:var(--mut)}
.ms-ch0.mcp-h .why.ok,.ms-ch0.mcp-h .why.idle{background:var(--soft);color:var(--ink)}
.ms-vt.mcp-nv .mcp-bk{color:var(--ink);margin-inline-end:8px}html.tz-en .mcp-bk{direction:ltr}
.mcp-nx{margin-top:8px}.mcp-ss{background:var(--card);border:1px solid var(--line);border-radius:var(--rad);padding:2px 16px;margin:0 0 14px}
.mcp-s{border-bottom:1px solid var(--line)}.mcp-s:last-child{border-bottom:0}
.mcp-sh{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;padding:14px 0}.mcp-sh:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px;border-radius:10px}
.mcp-sh>i{font-style:normal;width:36px;height:36px;border-radius:11px;background:var(--soft);display:grid;place-items:center;flex:0 0 36px;font-size:17px}.mcp-sh>span{flex:1 1 auto;min-width:0;display:grid;gap:1px}
.mcp-sh b{font-size:15.5px}.mcp-sh small{font-size:12.5px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mcp-sh>em{font-style:normal;color:var(--mut);font-size:13px}.mcp-sh:hover b{color:var(--acc,#8a5a83)}
.mcp-sb{padding:0 0 14px;min-width:0}.mcp-ft{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px}.mcp-h4{margin:14px 0 6px;font-size:14px}
.mcp-sp{margin:0}.mcp-dl .ms-tr .mt b{font-size:14px}
@media (max-width:760px){.mcp-k3{grid-template-columns:minmax(0,1fr)}.mcp-k{grid-template-columns:minmax(0,1fr) auto;align-items:baseline}.mcp-k small{grid-column:1/-1}.mcp-k .ms-bar{grid-column:1/-1;order:3}.mcp-k span{order:2;text-align:end}.mcp-k b{font-size:22px}.mcp-ss{padding:2px 12px}.mcp-sh small{white-space:normal}}
/* (v446) المؤثرون والتحويلات: قائمة واحدة حسب الجهة */
.ms-tl.mfy-tl>button{cursor:pointer;transition:border-color .15s,box-shadow .15s}.ms-tl.mfy-tl>button:hover{border-color:var(--acc,#8a5a83)}.ms-tl.mfy-tl>button.on{border-color:var(--acc,#8a5a83);box-shadow:0 0 0 3px var(--soft2)}.ms-tl.mfy-tl>button:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.mfy-hi{margin:0 0 10px}.mfy-l{display:grid;gap:8px}.mfy-p{background:var(--card);border:1px solid var(--line);border-radius:16px;min-width:0}.mfy-p.due{border-inline-start:5px solid var(--w)}.mfy-p.on{box-shadow:0 6px 18px -12px rgba(42,29,44,.5)}
.mfy-h{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;width:100%;padding:12px 14px}.mfy-h:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:-2px;border-radius:16px}
.mfy-h .nm{flex:1 1 auto;min-width:0;display:grid;gap:1px}.mfy-h .nm b{font-size:15.5px;overflow-wrap:anywhere}.mfy-h .nm small{font-size:12.5px;color:var(--mut)}.mfy-h .cs{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;font-size:13px}.mfy-h>em{font-style:normal;color:var(--mut);font-size:13px}.mfy-h:hover .nm b{color:var(--acc,#8a5a83)}
.mfy-b{padding:0 14px 14px;display:grid;gap:8px;min-width:0}.mfy-ln{margin:0;font-size:13.5px;color:var(--mut);background:var(--soft);border-radius:10px;padding:8px 12px}.mfy-ln b{color:var(--ink)}.mfy-ln b.wn{color:var(--w)}.mfy-ln b.k{color:var(--ok)}
.mfy-b .ms-py .pl{display:none}.mfy-b .ms-py{background:var(--soft);box-shadow:none}.mfy-b .ms-tr.mfy-d{background:var(--soft)}
@media (min-width:1101px){.mfy-b .ms-py{grid-template-columns:170px minmax(0,1fr) 150px auto}}
@media (max-width:760px){.mfy-h{flex-wrap:wrap;gap:6px 10px}.mfy-h .nm{flex:1 1 60%}.mfy-h .cs{flex:1 1 100%;justify-content:flex-start;order:5}.mfy-b{padding:0 10px 12px}}
/* (v447) الفريق: الكروت هي الفلتر */
.ms-tl.mtm-tl{grid-template-columns:repeat(3,minmax(0,1fr))}.mtm-bx{padding-top:12px}.mtm-bx>.ms-wl:last-child{margin-bottom:0}
@media (max-width:760px){.ms-tl.mtm-tl{grid-template-columns:1fr 1fr}.ms-tl.mtm-tl>button:first-child{grid-column:1/-1}}
/* (جولة 2) الحملات: كارت بسيط يقول المطلوب · المطلوب منك: قائمة واحدة */
.ms-g.mcl-g{grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr));align-items:start}.mcl-inb{max-width:980px}
.mcl-c{cursor:pointer;background:var(--card);border:1px solid var(--line);border-top:5px solid var(--cc,#8a5a83);border-radius:18px;padding:16px;display:grid;gap:10px;align-content:start;min-width:0;transition:box-shadow .15s,transform .15s}.mcl-c:hover{box-shadow:0 10px 24px -14px rgba(42,29,44,.55);transform:translateY(-2px)}.mcl-c:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.mcl-c header{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.mcl-c header b{flex:1 1 auto;min-width:0;font-size:18px;font-weight:800;overflow-wrap:anywhere}.mcl-c>small{color:var(--mut);font-size:13px}
.mcl-n{background:rgba(184,114,15,.1);border-radius:12px;padding:10px 12px;display:grid;gap:4px}.mcl-c.bad .mcl-n{background:rgba(196,54,43,.08)}.mcl-n>b{font-size:13px;color:var(--w)}.mcl-c.bad .mcl-n>b{color:var(--r)}.mcl-n ul{margin:0;padding-inline-start:18px;display:grid;gap:3px;font-size:14.5px;font-weight:600;line-height:1.6}.mcl-n>small{color:var(--mut);font-size:12px}
.mcl-ok{background:rgba(111,125,69,.12);color:var(--ok);font-weight:700;font-size:14.5px;border-radius:12px;padding:10px 12px}
.mcl-m{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}.mcl-m>div{display:grid;gap:3px;min-width:0}.mcl-m small{color:var(--mut);font-size:12px}.mcl-m b{font-size:14px;font-variant-numeric:tabular-nums}.mcl-m b.ov{color:var(--r)}
.mcl-br{display:block;height:6px;border-radius:99px;background:var(--soft2);overflow:hidden}.mcl-br i{display:block;height:100%;border-radius:99px;background:var(--acc,#8a5a83)}.mcl-br.k i{background:var(--ok)}.mcl-br.ov i{background:var(--r)}
.mcl-go{justify-self:end;font-size:13px;font-weight:700;color:var(--acc,#8a5a83)}.mcl-go i{font-style:normal}html.tz-en .mcl-go i{display:inline-block;transform:scaleX(-1)}
@media (max-width:760px){.ms-g.mcl-g{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.mcl-c{transition:none}.mcl-c:hover{transform:none}}
@media (prefers-reduced-motion:reduce){.msx-tyb{transition:none}}
`;
