// 🎨 تصميم تحليل المخزون و«اسأل» وذيب (stkcss.js — v372، فُصل من stock.js كما هو). كل الكلاسات تبدأ بـ stk- أو sq أو srp- أو stl- (v391) أو tdy- (v392).
// يُحقن مرة واحدة في <style id="stk-css"> من stock.js.
export const CSS=`.stk-lqn{margin:8px 0 0;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--acc,#8a5a83) 10%,transparent);font-size:13px}
.stk-lqp{margin-top:10px;padding:12px;border:1px solid var(--line,#e3d5c3);border-radius:12px;background:var(--card,#fffaf3)}
.stk-lql{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}
.stk-lql li{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:4px 10px;padding:8px 10px;border-radius:10px;border:1px solid var(--line,#e3d5c3)}
.stk-lql li.ok{opacity:.62}.stk-lql li>b{font-weight:600;overflow-wrap:anywhere}.stk-lql li>small{grid-column:2;opacity:.7}
.stk-lqk{font-size:12px;white-space:nowrap;opacity:.85}.stk-lqb{grid-row:1/3;grid-column:3;display:flex;gap:4px}
@media(max-width:560px){.stk-lql li{grid-template-columns:1fr auto}.stk-lqk{grid-column:1}.stk-lql li>b,.stk-lql li>small{grid-column:1}.stk-lqb{grid-row:1/4;grid-column:2;flex-direction:column}}
#stk{display:block}.stk-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 12px}.stk-hd h2{margin:0;font-size:22px}.stk-hd small{display:block;color:var(--mut);font-size:13px;line-height:1.7}
.stk-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 0 14px;padding:4px;background:var(--card);border:1px solid var(--line);border-radius:14px}.stk-tabs::-webkit-scrollbar{display:none}
@media (hover:hover) and (pointer:fine){.stk-tabs{flex-wrap:wrap;overflow-x:visible}}/* (v226) بالماوس لا يوجد سحب: الأقسام تنزل سطراً ثانياً فتظهر كلها. باللمس تبقى شريطاً يُسحب */
.stk-tabs button{flex:none;min-height:40px;border:0;background:none;color:var(--mut);border-radius:10px;padding:0 14px;font:inherit;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap}.stk-tabs button:hover{background:var(--soft);color:var(--ink)}.stk-tabs button.on{background:var(--acc);color:#fff;font-weight:700}
.stk-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px;margin:0 0 12px}
.stk-bar label{display:flex;flex-direction:column;gap:3px;font-size:13px;color:var(--mut);margin:0;min-width:0}.stk-bar select,.stk-bar input{height:42px;min-width:0;margin:0}.stk-bar input[type=number]{width:86px}.stk-bar input[type=search],.stk-bar input[type=text]{width:150px}
.stk-bar .ck{flex-direction:row;align-items:center;gap:7px;height:42px;font-size:14px;color:var(--ink);cursor:pointer}.stk-bar .ck input{width:18px;height:18px}
.stk-bar .sp{flex:1}.stk-sum{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}.stk-sum span{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:7px 13px;font-size:14px;color:var(--mut)}.stk-sum b{color:var(--ink);font-size:16px;font-variant-numeric:tabular-nums;margin-inline-end:5px}
.stk-t{width:100%;border-collapse:collapse;font-size:15px}.stk-t th{position:sticky;top:0;background:var(--card);text-align:start;color:var(--mut);font-weight:600;font-size:13px;padding:9px 10px;border-bottom:2px solid var(--acc);white-space:nowrap}.stk-t td{padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap}
.stk-t td.n,.stk-t th.n{text-align:center;font-variant-numeric:tabular-nums}.stk-t td.c{font-weight:700;direction:ltr;text-align:start}.stk-t tr:hover td{background:var(--soft)}
.stk-t .z{color:#c4362b;font-weight:700}.stk-t .gv{background:var(--olive-s,#e9ecd9);color:var(--olive-t,#3f4a22);font-weight:800;border-radius:8px}.stk-t .no{color:#b8720f;font-weight:700}
.stk-pan{background:var(--card);border-radius:16px;padding:6px 8px 10px;box-shadow:0 1px 2px rgba(0,0,0,.06)}.stk-pan .tw{overflow:auto;max-width:100%}
.stk-prs{padding:14px 16px;margin:0 0 4px}.stk-prs h3{margin:0 0 4px;font-size:17px}.stk-prs p{margin:0 0 8px;font-size:13px;line-height:1.8}.stk-pr{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--line)}.stk-pr>span{flex:1;min-width:200px;font-weight:700}.stk-pr>span i{font-style:normal;color:var(--mut);margin:0 6px}.stk-pr>b{font-size:14px;color:var(--mut);font-weight:600;font-variant-numeric:tabular-nums}.stk-t tr.snt td{opacity:.6}.stk-t tr.snt td:nth-child(6){opacity:1}
.stk-em{text-align:center;color:var(--mut);padding:44px 14px;line-height:1.9}.stk-more{display:block;margin:12px auto 4px}
.stk-up{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 12px}.stk-card{background:var(--card);border-radius:16px;padding:16px 18px;box-shadow:0 1px 2px rgba(0,0,0,.06)}.stk-card h3{margin:0 0 6px;font-size:17px}.stk-card p{margin:0 0 6px;color:var(--mut);font-size:14px;line-height:1.8}
.stk-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;border:2px dashed var(--acc);border-radius:18px;padding:26px 16px;background:var(--soft);margin:0 0 12px;cursor:pointer;transition:background-color .15s}.stk-drop.ov{background:var(--card)}.stk-drop b{font-size:17px}.stk-drop small{color:var(--mut);font-size:14px;line-height:1.8}.stk-drop input{display:none}
.stk-rep{border-radius:12px;padding:10px 14px;margin:0 0 8px;font-size:14px;line-height:1.8;border:1px solid var(--line);background:var(--card)}.stk-rep b{direction:ltr;unicode-bidi:isolate}.stk-rep.g{border-color:var(--olive,#6f7d45);background:var(--olive-s,#e9ecd9);color:var(--olive-t,#3f4a22)}.stk-rep.r{border-color:#c4362b;background:#fdecea;color:#8a2218}.stk-rep.w{border-color:#b8720f;background:#fff1d6;color:#8a5a00}
.stk-mo{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.stk-mo span{border-radius:999px;padding:3px 11px;font-size:13px;font-weight:700;background:var(--olive-s,#e9ecd9);color:var(--olive-t,#3f4a22);font-variant-numeric:tabular-nums}.stk-mo span.x{background:var(--soft);color:var(--mut);font-weight:500}
.stk-mx td.s{position:sticky;inset-inline-start:0;background:var(--card);z-index:1;font-weight:700}.stk-mx th.s{position:sticky;inset-inline-start:0;z-index:2}.stk-mx th{font-size:12px;max-width:92px;white-space:normal;line-height:1.35;vertical-align:bottom;text-align:center}.stk-mx td{text-align:center;padding:6px 8px;font-variant-numeric:tabular-nums}
.stk-mx td b{display:block;font-size:15px;line-height:1.25}.stk-mx td i{display:block;font-style:normal;color:var(--mut);font-size:12px;line-height:1.3}.stk-mx td.need i,.stk-mx td.idle i{color:inherit;opacity:.8}.stk-mx td.need{background:#fdecea;color:#8a2218;font-weight:800}.stk-mx td.idle{background:#fff1d6;color:#8a5a00}.stk-mx td.wh{background:var(--soft);font-weight:800}.stk-mx tr.tot td{border-top:2px solid var(--acc);font-weight:800}.stk-mx td.e{color:var(--line)}
.stk-day{display:flex;align-items:center;gap:8px;font-size:14px;margin:3px 0}.stk-day span{width:92px;flex:none;direction:ltr;font-variant-numeric:tabular-nums;color:var(--mut)}.stk-day i{display:block;height:12px;border-radius:6px;background:var(--acc);min-width:2px}.stk-day i.m{background:#c4362b}.stk-day b{font-variant-numeric:tabular-nums}
.stk-cfg{display:grid;gap:12px}.stk-cfg .f{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 0;border-top:1px solid var(--line)}.stk-cfg .f:first-of-type{border-top:0}.stk-cfg .f>div{flex:1;min-width:220px}.stk-cfg .f b{display:block}.stk-cfg .f small{color:var(--mut);font-size:13px;line-height:1.7}.stk-cfg input[type=number]{width:96px;height:42px;text-align:center;font-weight:700;font-size:17px}
.stk-chk{display:flex;gap:6px;flex-wrap:wrap}.stk-chk label{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line);border-radius:10px;padding:5px 10px;font-size:13px;cursor:pointer;margin:0;color:var(--ink)}.stk-chk input{width:16px;height:16px}
.stk-askb{display:flex;gap:8px;margin:10px 0 4px}.stk-askb input{flex:1;min-width:0;height:50px;font-size:17px;margin:0}.stk-askb .bt{height:50px;padding:0 24px;font-size:16px}
.stk-chips{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}
.stk-fo{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin:0 0 12px}.stk-foh{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.stk-foh .sp{flex:1}.stk-fon{color:var(--mut);font-size:14px}.stk-foe{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin-top:12px;padding-top:12px;border-top:1px dashed var(--line)}.stk-foe>div{min-width:0}.stk-foe label{display:block;font-size:13px;color:var(--mut)}.stk-foe select,.stk-foe input{display:block;width:100%;margin-top:4px}.stk-t tr.fo>td:first-child{box-shadow:inset -4px 0 0 var(--olive,#6f7d45)}html.tz-en .stk-t tr.fo>td:first-child{box-shadow:inset 4px 0 0 var(--olive,#6f7d45)}.stk-chips i{font-style:normal;color:var(--mut);font-size:13px;margin-inline-end:2px}.stk-chips button{border:1.5px solid var(--line);background:var(--soft);color:var(--ink);border-radius:999px;padding:4px 13px;font:inherit;font-size:14px;cursor:pointer;min-height:34px;unicode-bidi:plaintext}.stk-chips button:hover{border-color:var(--acc)}
.stk-ask{margin:0 0 12px}.stk-und .stk-undt{flex:1 1 100%;font-size:13px;color:var(--mut);font-weight:600}
.stk-ttl{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:6px 4px 10px}.stk-ttl h3{margin:0;font-size:22px}.stk-ttl small{color:var(--mut);font-size:14px}
.stk-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:10px;margin:0 0 12px}.stk-tile{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:3px;min-width:0}
.stk-tile b{font-size:26px;line-height:1.2;font-variant-numeric:tabular-nums}.stk-tile span{color:var(--mut);font-size:13px;line-height:1.5}.stk-tile.dt b{font-size:18px;white-space:nowrap;line-height:1.7}.stk-tile.k{border-color:var(--acc)}.stk-tile.k b{color:var(--acc)}.stk-tile.bad b{color:#c4362b}
.stk-tile.go{cursor:pointer;background:var(--soft)}.stk-tile.go:hover{border-color:var(--acc)}.stk-tile.go span::after{content:" ‹";font-weight:800}
.stk-act{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}.stk-src{color:var(--mut);font-size:13px;line-height:1.9;margin:12px 4px 0}.stk-ph{margin:8px 10px 6px;font-size:16px}.stk-t td.n{direction:ltr}
:where([data-theme=dark]) .stk-tile.bad b{color:#f1a5a0}
.stk-ins{list-style:none;margin:0;padding:0}.stk-ins li{padding:9px 0;border-top:1px solid var(--line);font-size:15px;line-height:1.85}.stk-ins li:first-child{border-top:0}.stk-ins .bt.s{margin-inline-start:4px;vertical-align:middle}
.stk-crvl{display:flex;gap:14px;font-size:13px;color:var(--mut);margin:0 0 8px}.stk-crvl i{display:inline-block;width:12px;height:8px;border-radius:4px;margin-inline-end:5px;vertical-align:middle}
.stk-crv{display:grid;grid-template-columns:minmax(44px,auto) 1fr auto;gap:7px 10px;align-items:center}.stk-crv>b{font-size:14px}.stk-crv .bars{display:flex;flex-direction:column;gap:3px;min-width:0}.stk-crv .bars i{display:block;height:8px;border-radius:4px;min-width:2px}.stk-crv>span{font-size:12px;color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap}
.stk-crv i.s,.stk-crvl i.s{background:var(--acc)}.stk-crv i.o,.stk-crvl i.o{background:var(--olive,#6f7d45)}:where([data-theme=dark]) .stk-crv i.o,:where([data-theme=dark]) .stk-crvl i.o{background:#a4b46e}
.stk-piv{margin-top:12px}.stk-pvb{box-shadow:none;border:0;padding:8px 6px 4px;margin:0}.stk-mx td.t{font-weight:800;border-inline-start:2px solid var(--line)}.stk-mx tr.whr td.s{background:var(--soft)}
.stk-lg{border-radius:6px;padding:1px 8px;font-weight:700}.stk-lg.need{background:#fdecea;color:#8a2218}.stk-lg.idle{background:#fff1d6;color:#8a5a00}.stk-lg.wh{background:var(--soft);color:var(--ink)}:where([data-theme=dark]) .stk-lg.need{background:#40191a;color:#f1a5a0}:where([data-theme=dark]) .stk-lg.idle{background:#3a2a08;color:#f6c770}
.stk-t input.stk-tq{width:74px;height:36px;margin:0;text-align:center;font-weight:800}.stk-dl td{padding:4px 5px}.stk-dl input,.stk-dl select{height:38px;margin:0;width:118px;min-width:0}.stk-dl input.sm{width:78px;text-align:center}.stk-dl select{width:104px}
.stk-dg th{font-size:12px;padding:6px 4px}.stk-dg th.rt{border-inline:2px solid var(--line);background:var(--soft);font-size:13px;color:var(--ink)}.stk-dg th.on,.stk-dg td.on{background:var(--soft)}.stk-dg th.off{opacity:.45;text-decoration:line-through}
.stk-dg td{padding:3px 2px}.stk-dg td.s{padding:6px 10px;text-align:start;min-width:120px}.stk-dg td.s i,.stk-dg td.t i{white-space:nowrap}.stk-dg td.t,.stk-dg td.wh{padding:6px 10px}
.stk-dg .dgi{width:44px;height:34px;margin:0;padding:0 2px;text-align:center;border:1px solid transparent;background:transparent;border-radius:8px;font:inherit;font-weight:700;font-variant-numeric:tabular-nums;color:inherit;-moz-appearance:textfield}.stk-dg .dgi::-webkit-outer-spin-button,.stk-dg .dgi::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.stk-dg .dgi:hover{border-color:var(--line)}.stk-dg .dgi:focus{border-color:var(--acc);background:var(--card);outline:0}.stk-dg td.ov .dgi{border-color:var(--acc);background:var(--card)}.stk-dg .dgi::placeholder{color:var(--line);font-weight:400}
.stk-lvg{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}.stk-lvg>b{flex:0 0 100%;font-size:13px;color:var(--mut)}.stk-lvg label{display:inline-flex;align-items:center;gap:6px;font-size:14px;margin:0}.stk-lvg select{height:36px;margin:0;width:auto;min-width:0;padding-inline:8px}
.stk-up>.stk-card{min-width:0;overflow-x:auto}.stk-seg{display:inline-flex;gap:4px;padding:4px;background:var(--card);border:1px solid var(--line);border-radius:12px;margin:0 0 12px;max-width:100%;overflow-x:auto}.stk-seg button{border:0;background:none;color:var(--mut);border-radius:9px;padding:0 14px;min-height:38px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}.stk-seg button.on{background:var(--acc);color:#fff;font-weight:700}:where([data-theme=dark]) .stk-seg button.on{color:#141015}
.stk-t tr.stk-dx>td{background:var(--soft);padding:8px 12px 12px;white-space:normal}.stk-t tr.stk-dx:hover>td{background:var(--soft)}.stk-dx .stk-t{background:var(--card);border-radius:10px}.stk-bar .stk-fx{height:42px;white-space:nowrap}.stk-bar input.cc{width:280px}.stk-cbar{display:block;height:8px;border-radius:4px;background:var(--acc);min-width:2px;margin-top:4px}.stk-t td.win{background:var(--olive-s,#e9ecd9);color:var(--olive-t,#3f4a22);font-weight:800}:where([data-theme=dark]) .stk-t td.win{background:#262a1b;color:#b9c68a}
.stk-t td.rk{color:var(--mut);width:34px}.stk-t td.up{color:var(--olive,#6f7d45);font-weight:800}.stk-t td.dn{color:#c4362b;font-weight:800}.stk-cmp td.best{background:var(--olive-s,#e9ecd9);color:var(--olive-t,#3f4a22);font-weight:800;border-radius:8px}.stk-cmp th a{font-weight:700}.stk-cmp td:first-child{white-space:normal;min-width:96px;line-height:1.5}.stk-cmp th{white-space:normal}@media (max-width:560px){.stk-cmp td,.stk-cmp th{padding:7px 6px;font-size:13px}}.stk-und+.stk-und{margin-top:-4px}
:where([data-theme=dark]) .stk-t td.up{color:#a4b46e}:where([data-theme=dark]) .stk-t td.dn{color:#f1a5a0}:where([data-theme=dark]) .stk-cmp td.best{background:#262a1b;color:#b9c68a}
@media (max-width:760px){.stk-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.stk-tile b{font-size:22px}.stk-askb .bt{padding:0 16px}}
.stk-busy{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--acc);border-radius:12px;padding:10px 14px;margin:0 0 12px;font-weight:700}.stk-busy::before{content:"";width:16px;height:16px;border:2.5px solid var(--line);border-top-color:var(--acc);border-radius:50%;animation:ui-spin .7s linear infinite}
:where([data-theme=dark]) .stk-tabs button.on{color:#141015}:where([data-theme=dark]) .stk-rep.r,:where([data-theme=dark]) .stk-mx td.need{background:#40191a;color:#f1a5a0}:where([data-theme=dark]) .stk-rep.w,:where([data-theme=dark]) .stk-mx td.idle{background:#3a2a08;color:#f6c770}:where([data-theme=dark]) .stk-t .z{color:#f1a5a0}:where([data-theme=dark]) .stk-t .no{color:#f6c770}
@media (max-width:760px){.stk-up{grid-template-columns:1fr}.stk-bar label{flex:1 1 calc(50% - 4px)}.stk-bar select,.stk-bar input,.stk-bar input[type=number],.stk-bar input[type=search],.stk-bar input[type=text]{width:100%}.stk-bar .sp{display:none}.stk-bar .bt{flex:1 1 calc(50% - 4px)}}
.stk-lxf{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-top:10px;padding:10px 12px;border:1.5px solid var(--acc);border-radius:12px;background:var(--soft)}.stk-lxf label{display:block;font-size:13px;color:var(--mut)}.stk-lxf input,.stk-lxf select{display:block;margin-top:3px;min-width:150px}.stk-lxf small{flex-basis:100%}.stk-lxl{margin-top:10px;padding-top:10px;border-top:1px dashed var(--line)}.stk-chips button.stk-lxu{padding:4px 8px;min-width:0;margin-inline-start:-4px;color:var(--mut)}
.stk-dw th,.stk-dw td{text-align:center;padding:5px 6px}.stk-dw td.c,.stk-dw th:first-child{text-align:start}.stk-dw input.sm{width:62px;text-align:center;padding:4px 2px}.stk-dw tr.tot td{font-weight:700;background:var(--soft)}.stk-dw td.t{background:var(--soft)}
.stk-ih{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:0 0 12px}.stk-iht{display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap}.stk-iht h3{margin:0;font-size:24px}.stk-iht h3 small{font-size:14px;color:var(--mut);font-weight:600}.stk-iht>small{color:var(--mut);font-size:13px}.stk-ihv{margin:8px 0 0;font-size:15px;line-height:1.9;color:var(--ink)}
.stk-vd{display:inline-block;border-radius:999px;padding:3px 12px;font-size:13px;font-weight:700;background:var(--soft);color:var(--ink);border:1px solid var(--line);white-space:nowrap}.stk-vd.s{padding:1px 9px;font-size:12px}.stk-vd.bad{background:#f6eee3;color:#8a2218;border-color:#f8d9d5}.stk-vd.warn{background:#fff1d6;color:#8a5a00;border-color:#fff1d6}.stk-vd.good{background:#e9ecd9;color:#3f4a22;border-color:#d3dcae}
.stk-iac h3{margin:0 0 10px}.stk-iac{margin:0 0 12px}.stk-ial{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px}.stk-ia{display:flex;gap:12px;align-items:center;border:1px solid var(--line);border-inline-start:5px solid var(--mut);border-radius:12px;padding:10px 12px;background:var(--soft)}.stk-ia.bad{border-inline-start-color:#c4362b}.stk-ia.warn{border-inline-start-color:#d99a1c}.stk-ia.good{border-inline-start-color:var(--olive,#6f7d45)}.stk-ia b.n{font-size:22px;font-weight:800;min-width:54px;text-align:center}.stk-ia div{flex:1;min-width:0}.stk-ia strong{display:block;font-size:15px}.stk-ia span{display:block;font-size:13px;color:var(--mut);line-height:1.6}.stk-iok{margin:0;color:var(--mut)}
.stk-itr{margin:0 0 8px;font-size:14px;line-height:1.8}.stk-itr .up{color:var(--olive,#6f7d45);font-weight:700}.stk-itr .dn{color:#c4362b;font-weight:700}.stk-wk{direction:ltr;display:flex;align-items:flex-end;gap:3px;height:120px;border-bottom:1px solid var(--line);padding-top:16px}.stk-wb{flex:1;min-width:4px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;position:relative}.stk-wb i{display:block;width:100%;max-width:26px;background:var(--acc);opacity:.55;border-radius:4px 4px 0 0}.stk-wb i.l{opacity:1}.stk-wb:hover i{opacity:1}.stk-wb em{position:absolute;bottom:calc(100% - 16px);font-style:normal;font-size:11px;color:var(--mut);white-space:nowrap}.stk-wkx{display:flex;justify-content:space-between;font-size:11px;color:var(--mut);margin-top:3px}
.stk-ist{display:flex;gap:6px 16px;flex-wrap:wrap;margin:0 0 10px;font-size:13px;color:var(--mut)}.stk-it td.stk-ibr{width:22%;min-width:70px;padding-inline:4px}.stk-it td.stk-ibr i{display:block;height:8px;border-radius:0 4px 4px 0;background:var(--acc);opacity:.75;min-width:1px}html.tz-en .stk-it td.stk-ibr i{border-radius:4px 0 0 4px}.stk-it td.stk-isg{font-size:13px;color:var(--mut);white-space:normal;min-width:130px}.stk-it tr.whr td{background:var(--soft)}.stk-it tr.stk-irw{cursor:pointer}.stk-it tr.stk-irw:hover td,.stk-it tr.stk-irw.op td{background:var(--soft)}.stk-it tr.stk-irw.op td{font-weight:700}.stk-icv{display:inline-block;width:0;height:0;border:5px solid transparent;border-inline-start-color:var(--mut);margin-inline-end:4px;vertical-align:middle;transition:transform .15s}tr.op .stk-icv{transform:rotate(-90deg) translateX(-3px)}html.tz-en tr.op .stk-icv{transform:rotate(90deg) translateX(3px)}.stk-iw{display:block;margin-top:3px;font-size:12px;color:var(--mut);white-space:normal;max-width:230px;line-height:1.5}.stk-ifl{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:4px 12px 4px 6px;font:inherit;color:inherit;cursor:pointer;display:inline-flex;gap:6px;align-items:center}.stk-ifl.on{border-color:var(--acc);background:var(--soft);color:var(--ink);font-weight:700}.stk-it tr.stk-idr>td{padding:0;background:var(--soft);white-space:normal}.stk-idb{padding:10px 12px 14px;border-inline-start:3px solid var(--acc)}.stk-idb .stk-ist{margin:0 0 8px}.stk-idt{background:var(--card)}.stk-idt td,.stk-idt th{padding:6px 10px;font-size:13px}@media print{.stk-icv,.stk-ifl{display:none}}
.stk-hm td,.stk-hm th{text-align:center;padding:6px 8px}.stk-hm td:first-child,.stk-hm th:first-child{text-align:start}.stk-hm td.dk{color:#fff}.stk-hm td.out{box-shadow:inset 0 0 0 2px #c4362b}.stk-hm tr.tot td,.stk-hm td.t{background:var(--soft);font-weight:700}
[data-theme=dark] .stk-vd.bad{background:#40191a;color:#f1a5a0;border-color:#40191a}[data-theme=dark] .stk-vd.warn{background:#3a2a08;color:#f6c770;border-color:#8a5a00}[data-theme=dark] .stk-vd.good{background:#3f4a22;color:#d3dcae;border-color:#3f4a22}
@media (max-width:640px){.stk-iht h3{font-size:20px}.stk-ia b.n{font-size:20px;min-width:44px}.stk-wk{height:96px}}
.stk-pls{display:flex;width:100%;margin:0 0 12px}.stk-pls button{flex:1;display:flex;gap:8px;align-items:center;justify-content:center;padding:12px 10px;font-size:15px;white-space:normal}.stk-pls button>b{display:inline-flex;width:24px;height:24px;border-radius:50%;align-items:center;justify-content:center;background:var(--line);font-size:13px;flex:none}.stk-pls button.on>b{background:rgba(255,255,255,.25)}.stk-pls button small{opacity:.75;font-weight:400}
.stk-ox tr.oxr{cursor:pointer}.stk-ox tr.oxr:hover td,.stk-ox tr.oxr:focus-visible td{background:var(--soft)}.stk-ox tr.oxo td{background:var(--soft);border-bottom-color:transparent}.stk-ox td.oxc{width:22px;color:var(--mut);text-align:center}.stk-ox tr.oxdr>td{padding:0 10px 14px;background:var(--soft);white-space:normal}
.stk-oxd{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}.stk-oxts{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}.stk-oxt{flex:1 1 130px;border:1px solid var(--line);border-radius:10px;padding:8px 12px;min-width:0}.stk-oxt b{display:block;font-size:20px;font-weight:800}.stk-oxt span{font-size:12px;color:var(--mut)}.stk-oxt.bad b{color:#c4362b}.stk-oxt.good b{color:var(--olive,#6f7d45)}
.stk-oxl td.oxa{color:var(--mut);text-align:center;padding-inline:2px}.stk-oxl tr[data-g] td{border-top:2px solid var(--line)}.stk-oxl tbody tr:first-child td{border-top:0}
.stk-ocs{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}.stk-oc{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;min-width:0}.stk-oc.fo{border-inline-start:4px solid var(--olive,#6f7d45)}.stk-och{display:flex;gap:6px 10px;align-items:baseline;flex-wrap:wrap}.stk-och a{font-size:20px;font-weight:800;color:inherit}.stk-och small,.stk-oc p.off{color:var(--mut);font-size:13px}.stk-och .sp,.stk-ocf .sp{flex:1}
.stk-oc p{margin:0;font-size:14px;line-height:1.8}.stk-oc p.z{color:#c4362b}.stk-oc p i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:6px;background:var(--mut)}.stk-oc p i.g{background:var(--olive,#6f7d45)}.stk-oc p i.r{background:#c4362b}.stk-ocf{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:auto;padding-top:6px}
@media (max-width:640px){.stk-ocs{grid-template-columns:1fr}}
.stk-zb{display:block;height:8px;border-radius:4px;background:var(--acc)}
.stk-selb{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px dashed var(--line);border-radius:12px;padding:8px 12px;margin:0 0 12px;font-size:14px}.stk-selb .sp{flex:1}.stk-selb small{flex-basis:100%}.stk-t th.ck,.stk-t td.ck{width:38px;text-align:center;padding-inline:6px}.stk-t td.ck input,.stk-t th.ck input{width:19px;height:19px;margin:0;cursor:pointer;accent-color:var(--acc)}.stk-rvh{margin:14px 0 6px;font-size:15px}.stk-rvh small{color:var(--mut);font-weight:400;margin-inline-start:8px}
.stk-dhero{display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap;background:linear-gradient(135deg,var(--acc),#5f3a59);color:#fff;border-radius:18px;padding:16px 18px;margin:0 0 12px;box-shadow:0 6px 18px rgba(61,43,64,.18)}.stk-dhero h2{margin:0;font-size:22px;color:#fff}.stk-dhero small{color:rgba(255,255,255,.82);font-size:13px}.stk-dhero small b{color:#fff}.stk-dhero .sp{flex:1}.stk-dhero .bt.p{background:#fff;color:#5f3a59;border-color:#fff}
.stk-dseg{margin:0!important;background:rgba(255,255,255,.14)!important;border-color:transparent!important}.stk-dseg button{color:#fff!important}.stk-dseg button.on{background:#fff!important;color:#5f3a59!important}
.stk-dks{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin:0 0 12px}.stk-dk{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:2px;min-width:0;position:relative;overflow:hidden;transition:transform .15s,border-color .15s}
.stk-dk::before{content:"";position:absolute;inset-inline-start:0;top:0;bottom:0;width:4px;background:var(--line)}.stk-dk.k::before{background:var(--acc)}.stk-dk.warn::before{background:#d99a1c}.stk-dk.bad::before{background:#c4362b}.stk-dk.good::before{background:var(--olive,#6f7d45)}
.stk-dk b{font-size:28px;line-height:1.15;font-variant-numeric:tabular-nums}.stk-dk.bad b{color:#c4362b}.stk-dk.k b{color:var(--acc)}.stk-dk span{color:var(--mut);font-size:13px;line-height:1.5}.stk-dk small{font-size:12px;font-weight:800}.stk-dk small.up{color:var(--olive,#6f7d45)}.stk-dk small.dn{color:#c4362b}
.stk-dk[role=button]{cursor:pointer}.stk-dk[role=button]:hover{transform:translateY(-2px);border-color:var(--acc)}.stk-dk[role=button] span::after{content:" ‹";font-weight:800}
.stk-dtip ul{margin:4px 0 0;padding-inline-start:20px}.stk-dtip li{margin:4px 0;line-height:1.9;font-size:14px}
.stk-dgrid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:12px;margin:0 0 12px;align-items:start}.stk-dcol{display:flex;flex-direction:column;gap:12px;min-width:0}
.stk-dstep{display:flex;align-items:center;gap:8px;margin:12px 0 6px;font-weight:800}.stk-dstep b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--acc);color:#fff;font-size:13px}.stk-dstep small{color:var(--mut);font-weight:600;margin-inline-start:auto}
.stk-dl2{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-direction:column;gap:6px}.stk-dl2 li{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:12px;padding:8px 10px;background:var(--soft,transparent)}.stk-dl2 li.dn{opacity:.55}.stk-dl2 li.dn .stk-dt b{text-decoration:line-through}
.stk-dcb input{width:20px;height:20px;margin:0;accent-color:var(--olive,#6f7d45);cursor:pointer}.stk-dn{font-weight:800;color:var(--mut);min-width:16px;text-align:center}.stk-dt{flex:1;min-width:0;display:flex;flex-direction:column}.stk-dt a{color:inherit;text-decoration:none}.stk-dt small{color:var(--mut);font-size:13px;line-height:1.7}
.stk-dtb td.w,.stk-dbr td.w{width:34%;min-width:90px}.stk-db{display:block;height:9px;border-radius:5px;background:linear-gradient(90deg,var(--acc),#b48aab)}.stk-db.lw{background:linear-gradient(90deg,#d99a1c,#f6c770)}.stk-dtb td.c small{display:block;color:var(--mut);font-size:12px;white-space:normal}
.stk-dbw{display:flex;align-items:center;gap:8px}.stk-dbw .stk-db{flex:none}.stk-dbw em{font-style:normal;font-variant-numeric:tabular-nums;font-size:13px;color:var(--mut)}
.stk-dgrid>*,.stk-dcol>*,.stk-dks>*{min-width:0}.stk-drow{cursor:pointer}.stk-drow:hover td{background:var(--soft,rgba(0,0,0,.03))}
@media (max-width:1100px){.stk-dks{grid-template-columns:repeat(3,minmax(0,1fr))}.stk-dgrid{grid-template-columns:1fr}}
@media (max-width:640px){.stk-dks{grid-template-columns:repeat(2,minmax(0,1fr))}.stk-dk b{font-size:22px}.stk-dhero .bt.p{flex:1 1 100%}.stk-dseg{flex:1 1 100%}.stk-dtb td.w,.stk-dbr td.w{min-width:56px;width:26%}.stk-dtb th:nth-child(5),.stk-dtb td:nth-child(5),.stk-dbr th:nth-child(5),.stk-dbr td:nth-child(5),.stk-dbr th:nth-child(6),.stk-dbr td:nth-child(6){display:none}}
:where([data-theme=dark]) .stk-dk.bad b{color:#f1a5a0}:where([data-theme=dark]) .stk-dhero{background:linear-gradient(135deg,#5f3a59,#3d2b40)}
@media print{#pa.stkd{-webkit-print-color-adjust:exact;print-color-adjust:exact}#pa.stkd .pks{display:grid;grid-template-columns:repeat(6,1fr);gap:2mm;margin:0 0 3mm}#pa.stkd .pk{border:1px solid #999;border-radius:2mm;padding:2mm;border-inline-start:3mm solid #8a5a83}#pa.stkd .pk.w{border-inline-start-color:#d99a1c}#pa.stkd .pk.r{border-inline-start-color:#c4362b}#pa.stkd .pk b{display:block;font-size:14pt}#pa.stkd .pk span{font-size:8pt;color:#444}#pa.stkd .pb{border:1px solid #bbb;border-radius:2mm;padding:2mm 3mm;margin:0 0 3mm;break-inside:avoid}#pa.stkd .pb h3{margin:0 0 1.5mm;font-size:11pt;color:#5f3a59}#pa.stkd .pb ul{margin:0;padding-inline-start:5mm}#pa.stkd .pb li{font-size:9.5pt;line-height:1.6}#pa.stkd .pg2{display:grid;grid-template-columns:1fr 1fr;gap:3mm}#pa.stkd .pg2 .pb{margin:0 0 3mm}}
@keyframes stkUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes stkRing{from{stroke-dashoffset:326.7}}@keyframes stkGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}@keyframes stkW{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.stk-dhero{display:grid;grid-template-columns:1fr auto;grid-template-areas:"x s" "a a";gap:14px 18px;background:radial-gradient(120% 140% at 0% 0%,#b48aab 0%,#8a5a83 38%,#3d2b40 100%);color:#fff;border-radius:22px;padding:20px 22px;margin:0 0 14px;box-shadow:0 14px 30px -12px rgba(61,43,64,.55);position:relative;overflow:hidden}
.stk-dhero::after{content:"";position:absolute;width:260px;height:260px;border-radius:50%;background:rgba(255,255,255,.07);inset-inline-start:-80px;bottom:-140px;pointer-events:none}
.stk-dhero .hx{grid-area:x;min-width:0}.stk-dhero .hx small{opacity:.85;font-size:13px}.stk-dhero h2{margin:2px 0 4px;font-size:26px;color:#fff;letter-spacing:0}.stk-dhero p{margin:0;font-size:13px;opacity:.85}.stk-dhero p b{opacity:1}
.stk-dhero .hs{grid-area:s;display:flex;gap:12px;align-items:stretch}.stk-dhero .hn{background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:10px 16px;min-width:120px;display:flex;flex-direction:column;backdrop-filter:blur(4px)}.stk-dhero .hn b{font-size:28px;line-height:1.1;font-variant-numeric:tabular-nums}.stk-dhero .hn span{font-size:12px;opacity:.85}.stk-dhero .hn em{font-style:normal;font-size:12px;font-weight:800;margin-top:2px}.stk-dhero .hn em.up{color:#d3dcae}.stk-dhero .hn em.dn{color:#f1a5a0}
.stk-dhero .ha{grid-area:a;display:flex;gap:10px;align-items:center;flex-wrap:wrap;position:relative;z-index:1}.stk-dhero .ha .stk-seg{flex:1 1 auto}.stk-dhero .bt.p{background:#fff;color:#3d2b40;border-color:#fff;font-weight:800}
.stk-rgs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 12px}.stk-rg{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:16px 10px 12px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;min-width:0;transition:transform .2s,box-shadow .2s}.stk-rg.go{cursor:pointer}.stk-rg:hover{transform:translateY(-3px);box-shadow:0 10px 22px -14px rgba(0,0,0,.35)}
.stk-rg .rw{position:relative;width:min(128px,100%);aspect-ratio:1}.stk-rg svg,.stk-bc .mr svg{width:100%;height:100%;transform:rotate(-90deg)}.stk-rg circle,.stk-bc .mr circle{fill:none;stroke-width:11}.stk-rg circle.b,.stk-bc .mr circle.b{stroke:var(--line)}.stk-rg circle.f,.stk-bc .mr circle.f{stroke-linecap:round}.stk-rg circle.f.an,.stk-bc .mr circle.f.an{animation:stkRing 1.4s cubic-bezier(.16,1,.3,1) both}
.stk-rg .v{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}.stk-rg .v b{font-size:24px;font-variant-numeric:tabular-nums;line-height:1.1}.stk-rg .v small{font-size:11px;color:var(--mut);line-height:1.4;max-width:80%}.stk-rg>span{font-size:13px;font-weight:700;line-height:1.5}.stk-rg.go>span::after{content:" ‹"}
.stk-mks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 12px}.stk-mk{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px;min-width:0;cursor:pointer;transition:transform .2s,border-color .2s}.stk-mk:hover{transform:translateY(-2px);border-color:var(--acc)}
.stk-mk>i{font-style:normal;width:42px;height:42px;flex:none;border-radius:12px;display:grid;place-items:center;font-size:20px;background:color-mix(in srgb,var(--acc) 14%,transparent)}.stk-mk.bad>i{background:color-mix(in srgb,#c4362b 14%,transparent)}.stk-mk.warn>i{background:color-mix(in srgb,#d99a1c 16%,transparent)}.stk-mk b{display:block;font-size:22px;line-height:1.1;font-variant-numeric:tabular-nums}.stk-mk.bad b{color:#c4362b}.stk-mk span{font-size:12px;color:var(--mut)}
.stk-dch .chh{display:flex;align-items:baseline;gap:6px 14px;flex-wrap:wrap}.stk-dch .chh small{color:var(--mut);font-size:13px}.stk-dch .cols{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:3px;align-items:end;height:130px;margin-top:10px;direction:ltr}.stk-dch .c{height:100%;display:flex;align-items:flex-end;cursor:default}.stk-dch .c i{display:block;width:100%;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,#b48aab,var(--acc));transform-origin:bottom}.stk-dch .c.hi i{background:linear-gradient(180deg,#a4b46e,#6f7d45)}.stk-dch .c:hover i{filter:brightness(1.15)}.stk-dch.an .c i{animation:stkGrow .7s cubic-bezier(.16,1,.3,1) both}.stk-dch .cx{display:flex;justify-content:space-between;font-size:11px;color:var(--mut);margin-top:4px}
.stk-sec{margin:0 0 14px}.stk-sec>h3{margin:4px 2px 10px;font-size:17px;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px}.stk-sec>h3 small,.stk-hb h3 small{font-size:12px;color:var(--mut);font-weight:500}
.stk-bcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.stk-bc{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;cursor:pointer;position:relative;overflow:hidden;transition:transform .2s,box-shadow .2s,border-color .2s;min-width:0}
.stk-bc::before{content:"";position:absolute;top:0;inset-inline:0;height:4px;background:var(--olive,#6f7d45)}.stk-bc.warn::before{background:#d99a1c}.stk-bc.bad::before{background:#c4362b}.stk-bc:hover{transform:translateY(-3px);box-shadow:0 12px 24px -16px rgba(0,0,0,.4)}.stk-bc.on{border-color:var(--acc);box-shadow:0 0 0 2px var(--acc)}.stk-bc.dn{opacity:.6}.stk-bc.an{animation:stkUp .5s cubic-bezier(.16,1,.3,1) both}
.stk-bc .bt1{display:flex;align-items:center;gap:8px}.stk-bc .bt1 b{flex:1;min-width:0;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.stk-bc .rk{width:24px;height:24px;border-radius:8px;display:grid;place-items:center;font-size:12px;font-weight:800;background:var(--soft,rgba(0,0,0,.05));flex:none}.stk-bc.bad .rk{background:#c4362b;color:#fff}.stk-bc.warn .rk{background:#d99a1c;color:#fff}
.stk-bc .ck input{width:19px;height:19px;margin:0;accent-color:var(--olive,#6f7d45);cursor:pointer}.stk-bc .okb{color:var(--olive,#6f7d45);font-weight:900}
.stk-bc .bt2{display:flex;align-items:center;gap:12px}.stk-bc .mr{position:relative;width:62px;height:62px;flex:none}.stk-bc .mr circle{stroke-width:13}.stk-bc .mr circle.f{stroke:var(--acc)}.stk-bc.bad .mr circle.f{stroke:#c4362b}.stk-bc.warn .mr circle.f{stroke:#d99a1c}.stk-bc.good .mr circle.f{stroke:var(--olive,#6f7d45)}.stk-bc .mr em{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:800}
.stk-bc ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px;font-size:13px;color:var(--mut)}.stk-bc ul b{color:var(--ink,inherit);font-variant-numeric:tabular-nums;font-size:14px}.stk-bc ul li.z b{color:#c4362b}
.stk-bc .bt3{display:flex;gap:6px;flex-wrap:wrap}.stk-bc .tg{font-size:12px;border-radius:999px;padding:2px 9px;background:var(--soft,rgba(0,0,0,.05))}.stk-bc .tg.n{background:color-mix(in srgb,var(--acc) 13%,transparent)}.stk-bc .tg.t{background:color-mix(in srgb,#4cc0d1 15%,transparent)}.stk-bc .tg.g{color:var(--olive,#6f7d45)}
.stk-bd{margin-top:12px;border:1.5px solid var(--acc)}.stk-bd.an{animation:stkUp .35s cubic-bezier(.16,1,.3,1) both}.stk-bd .bdh{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 10px}.stk-bd .bdh h3{margin:0}.stk-bd .bdh .stk-seg{margin:0}.stk-bd .bdh .sp{flex:1}
.stk-hb .hbr{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-top:1px solid var(--line)}.stk-hb .hbr:first-of-type{border-top:0}.stk-hb.an .hbr{animation:stkUp .45s cubic-bezier(.16,1,.3,1) both}.stk-hb .m{width:28px;text-align:center;font-size:20px;flex:none}.stk-hb .m i{font-style:normal;font-size:13px;font-weight:800;color:var(--mut)}
.stk-hb .hbx{flex:1;min-width:0}.stk-hb .hbt{display:flex;align-items:baseline;gap:8px}.stk-hb .hbt a{font-weight:800}.stk-hb .hbt small{flex:1;min-width:0;color:var(--mut);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.stk-hb .hbt>b{font-variant-numeric:tabular-nums}
.stk-hb .tr{height:8px;border-radius:5px;background:var(--line);margin:5px 0 3px;overflow:hidden}.stk-hb .tr i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,var(--acc),#b48aab);transform-origin:right}.stk-hb.lw .tr i{background:linear-gradient(90deg,#d99a1c,#f6c770)}.stk-hb.an .tr i{animation:stkW .9s cubic-bezier(.16,1,.3,1) both}.stk-hb .hbx>small{font-size:12px;color:var(--mut)}.stk-hb small.z,.stk-hb b.z{color:#c4362b}
.stk-tcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin:0 0 8px}.stk-tc{display:grid;grid-template-columns:1fr auto 1fr;grid-template-areas:"f a t" "s s s";gap:6px 8px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px;cursor:pointer;transition:transform .2s,border-color .2s;min-width:0}.stk-tc:hover{transform:translateY(-2px);border-color:#4cc0d1}.stk-tc.an{animation:stkUp .45s cubic-bezier(.16,1,.3,1) both}
.stk-tc .fr{grid-area:f;font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.stk-tc .to{grid-area:t;font-size:13px;font-weight:800;text-align:end;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.stk-tc .ar{grid-area:a;display:flex;flex-direction:column;align-items:center;background:color-mix(in srgb,#4cc0d1 14%,transparent);border-radius:12px;padding:4px 10px;line-height:1.2}.stk-tc .ar b{font-size:17px}.stk-tc .ar span{font-size:10px;color:var(--mut)}.stk-tc .ar i{font-style:normal;color:#4cc0d1;font-weight:900}.stk-tc>small{grid-area:s;color:var(--mut);font-size:12px}.stk-tc .ok{color:var(--olive,#6f7d45)}
.stk-chs{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.stk-chip{display:inline-flex;gap:8px;align-items:baseline;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:6px 14px;color:inherit;text-decoration:none;font-weight:800}.stk-chip:hover{border-color:var(--acc)}.stk-chip small{font-weight:500;color:var(--mut)}
@media (max-width:1100px){.stk-rgs,.stk-mks{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.stk-dhero{grid-template-columns:1fr;grid-template-areas:"x" "s" "a";padding:16px}.stk-dhero .hs{flex-wrap:wrap}.stk-dhero .hn{flex:1 1 40%;min-width:0}.stk-dhero .hn b{font-size:22px}.stk-dhero .bt.p,.stk-dhero .ha .stk-seg{flex:1 1 100%}.stk-rg .rw{width:104px}.stk-rg .v b{font-size:20px}.stk-mk{padding:10px}.stk-mk>i{width:36px;height:36px;font-size:17px}.stk-mk b{font-size:20px}.stk-bcs,.stk-tcs{grid-template-columns:1fr}}
@property --ai-a{syntax:"<angle>";inherits:false;initial-value:0deg}
.stk-ai{--ai1:#8a5a83;--ai2:#b48aab;--ai3:#6f7d45;--ai4:#d99a1c;max-width:1040px;margin:0 auto 14px;display:flex;flex-direction:column;gap:14px;min-width:0}
.stk-ai-hero{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:26px 12px 2px}
.stk-ai:not(.idle) .stk-ai-hero{flex-direction:row;text-align:start;padding:2px 4px 0;gap:10px;align-items:center}
.stk-ai:not(.idle) .stk-ai-hero p{display:none}
.stk-ai-hero h2{margin:8px 0 0;font-size:30px;line-height:1.2;font-weight:800;background:linear-gradient(100deg,var(--ai1),var(--ai2) 45%,var(--ai3));-webkit-background-clip:text;background-clip:text;color:transparent;letter-spacing:0}
.stk-ai-hero h2 small{display:block;font-size:14px;font-weight:600;color:var(--mut);-webkit-text-fill-color:var(--mut);margin-top:4px}
.stk-ai:not(.idle) .stk-ai-hero h2{font-size:20px;margin:0}
.stk-ai:not(.idle) .stk-ai-hero h2 small{display:inline;font-size:13px;margin:0 8px}
.stk-ai-hero p{margin:4px 0 0;max-width:560px;color:var(--mut);font-size:15px;line-height:1.9}
.stk-ai-av{position:relative;flex:0 0 auto;width:38px;height:38px;border-radius:50%;display:inline-grid;place-items:center;background:radial-gradient(120% 120% at 30% 20%,#8a5a83,#3d2b40 60%,#2a1d2c);box-shadow:0 0 0 2px color-mix(in srgb,var(--ai2) 55%,transparent),0 6px 18px -8px rgba(42,29,44,.7)}
.stk-ai-av svg{width:64%;height:64%;fill:#f6eee3;display:block}
.stk-ai-av.big{width:86px;height:86px}
.stk-ai-av.big::before,.stk-ai-av.big::after{content:"";position:absolute;inset:-10px;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--ai2) 60%,transparent);opacity:0;animation:stkAiRing 3.2s ease-out infinite}
.stk-ai-av.big::after{animation-delay:1.6s}
.stk-ai-av.sm{width:30px;height:30px}
@keyframes stkAiRing{0%{transform:scale(.86);opacity:.7}100%{transform:scale(1.35);opacity:0}}
.stk-ai-box{position:relative;display:flex;align-items:center;gap:8px;background:var(--card);border-radius:22px;padding:8px 8px 8px 8px;padding-inline-start:16px;isolation:isolate;box-shadow:0 10px 30px -18px rgba(42,29,44,.45)}
.stk-ai-box::before{content:"";position:absolute;inset:-2px;border-radius:24px;z-index:-1;background:conic-gradient(from var(--ai-a),var(--ai1),var(--ai2),var(--ai4),var(--ai3),var(--ai1));opacity:.38;transition:opacity .25s ease}
.stk-ai-box::after{content:"";position:absolute;inset:-6px;border-radius:28px;z-index:-2;background:conic-gradient(from var(--ai-a),var(--ai1),var(--ai2),var(--ai4),var(--ai3),var(--ai1));filter:blur(18px);opacity:0;transition:opacity .35s ease}
.stk-ai-box>*{position:relative}
.stk-ai-box .stk-ai-bg{position:absolute;inset:0;border-radius:22px;background:var(--card);z-index:-1}
.stk-ai-box:focus-within::before{opacity:.9}
.stk-ai-box:focus-within::after{opacity:.35}
.stk-ai-box.go::before{opacity:1;animation:stkAiSpin 1.5s linear infinite}
.stk-ai-box.go::after{opacity:.85;animation:stkAiSpin 1.5s linear infinite,stkAiPulse 1.1s ease-in-out infinite}
.stk-ai-box.lit::after{animation:stkAiOut 1.4s ease-out both}
.stk-ai-box.lit::before{animation:stkAiOutB 1.4s ease-out both}
@keyframes stkAiSpin{to{--ai-a:360deg}}
@keyframes stkAiPulse{0%,100%{filter:blur(16px)}50%{filter:blur(26px)}}
@keyframes stkAiOut{0%{opacity:.85}100%{opacity:0}}
@keyframes stkAiOutB{0%{opacity:1}100%{opacity:.38}}
.stk-ai-box input{flex:1;min-width:0;height:52px;margin:0;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;font:inherit;font-size:17px;color:var(--ink);padding:0 4px}
.stk-ai-box input::placeholder{color:var(--mut);opacity:.85}
.stk-ai-box input::-webkit-search-cancel-button{display:none}
.stk-ai-spark{flex:0 0 auto;width:22px;height:22px;fill:var(--ai1)}
:where([data-theme=dark]) .stk-ai-spark{fill:var(--ai2)}
.stk-ai-send{flex:0 0 auto;display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 20px;border:0;border-radius:16px;cursor:pointer;font:inherit;font-size:16px;font-weight:700;color:#fff;background:linear-gradient(120deg,var(--ai1),#5f3a59);box-shadow:0 8px 18px -10px var(--ai1);transition:transform .15s ease,filter .15s ease}
.stk-ai-send:hover{filter:brightness(1.08)}
.stk-ai-send:active{transform:scale(.96)}
.stk-ai-send svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
html:not(.tz-en) .stk-ai-send svg{transform:scaleX(-1)}
.stk-ai-sug{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.stk-ai-sug button{display:flex;align-items:center;gap:10px;text-align:start;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:16px;padding:12px 14px;font:inherit;font-size:15px;line-height:1.6;cursor:pointer;min-height:56px;transition:transform .16s ease,border-color .16s ease,box-shadow .16s ease;unicode-bidi:plaintext}
.stk-ai-sug button:hover{border-color:var(--ai2);transform:translateY(-2px);box-shadow:0 10px 22px -16px rgba(42,29,44,.6)}
.stk-ai-sug button i{flex:0 0 auto;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;font-style:normal;background:color-mix(in srgb,var(--ai2) 22%,transparent);color:var(--ai1);font-weight:800;font-size:13px}
:where([data-theme=dark]) .stk-ai-sug button i{color:var(--ai2)}
.stk-ai-lbl{display:flex;align-items:center;gap:8px;margin:4px 4px -4px;color:var(--mut);font-size:13px;font-weight:700}
.stk-ai-lbl::after{content:"";flex:1;height:1px;background:var(--line)}
.stk-ai-more{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:10px 14px 12px}
.stk-ai-more .stk-chips:first-child{margin-top:2px}
.stk-ai-q{align-self:flex-start;max-width:min(100%,720px);display:flex;flex-direction:column;gap:2px;background:linear-gradient(120deg,var(--ai1),#5f3a59);color:#fff;border-radius:18px;border-start-start-radius:6px;padding:10px 16px;box-shadow:0 10px 22px -16px var(--ai1)}
.stk-ai-q small{font-size:12px;opacity:.8;font-weight:600}
.stk-ai-q b{font-size:16px;font-weight:600;line-height:1.7;unicode-bidi:plaintext;overflow-wrap:anywhere}
.stk-ai-ans{position:relative;background:color-mix(in srgb,var(--card) 70%,transparent);border:1px solid var(--line);border-radius:22px;padding:14px 14px 12px;min-width:0}
.stk-ai-ans::before{content:"";position:absolute;inset-inline:22px;top:-1px;height:3px;border-radius:3px;background:linear-gradient(90deg,var(--ai1),var(--ai2),var(--ai3))}
.stk-ai-ah{display:flex;align-items:center;gap:10px;margin:2px 2px 12px}
.stk-ai-ah b{font-size:16px}
.stk-ai-ah small{color:var(--mut);font-size:13px}
.stk-ai-ah .ok{margin-inline-start:auto;display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--olive,#6f7d45);background:color-mix(in srgb,var(--olive,#6f7d45) 14%,transparent);border-radius:999px;padding:4px 10px}
.stk-ai-ans.rev>*{animation:stkAiUp .5s cubic-bezier(.16,1,.3,1) both}
.stk-ai-ans.rev>*:nth-child(2){animation-delay:.05s}.stk-ai-ans.rev>*:nth-child(3){animation-delay:.1s}.stk-ai-ans.rev>*:nth-child(4){animation-delay:.15s}.stk-ai-ans.rev>*:nth-child(5){animation-delay:.2s}.stk-ai-ans.rev>*:nth-child(n+6){animation-delay:.25s}
@keyframes stkAiUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.stk-ai-ans .stk-und{background:color-mix(in srgb,var(--ai2) 9%,var(--card));border-style:dashed}
.stk-ai-ans .stk-src{display:flex;gap:8px;align-items:flex-start;border-top:1px dashed var(--line);padding-top:10px;margin:14px 4px 0}
.stk-ai-ans .stk-src::before{content:"";flex:0 0 auto;width:8px;height:8px;margin-top:8px;border-radius:50%;background:var(--olive,#6f7d45)}
.stk-ai-fu{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 2px 0}
.stk-ai-fu i{font-style:normal;color:var(--mut);font-size:13px;font-weight:700}
.stk-ai-fu button{border:1px solid color-mix(in srgb,var(--ai2) 55%,var(--line));background:color-mix(in srgb,var(--ai2) 10%,var(--card));color:var(--ink);border-radius:999px;padding:6px 14px;font:inherit;font-size:14px;cursor:pointer;min-height:36px;unicode-bidi:plaintext;transition:background .15s ease,transform .15s ease}
.stk-ai-fu button:hover{background:color-mix(in srgb,var(--ai2) 24%,var(--card));transform:translateY(-1px)}
.stk-ai-th{display:flex;flex-direction:column;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:16px}
.stk-ai-th .r{display:flex;align-items:center;gap:10px;font-weight:700}
.stk-ai-th .r .stk-ai-av{animation:stkAiBeat 1s ease-in-out infinite}
@keyframes stkAiBeat{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}
.stk-ai-dots{display:inline-flex;gap:4px;margin-inline-start:2px}
.stk-ai-dots i{width:6px;height:6px;border-radius:50%;background:var(--ai1);animation:stkAiDot 1s ease-in-out infinite}
.stk-ai-dots i:nth-child(2){animation-delay:.15s}.stk-ai-dots i:nth-child(3){animation-delay:.3s}
@keyframes stkAiDot{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-5px);opacity:1}}
.stk-ai-sk{height:14px;border-radius:8px;background:linear-gradient(90deg,var(--soft) 25%,color-mix(in srgb,var(--ai2) 26%,var(--soft)) 50%,var(--soft) 75%);background-size:200% 100%;animation:stkAiSh 1.1s linear infinite}
.stk-ai-sk.a{width:72%}.stk-ai-sk.b{width:54%}.stk-ai-sk.c{width:38%}
@keyframes stkAiSh{to{background-position:-200% 0}}
@media (max-width:640px){.stk-ai-hero{padding-top:14px}.stk-ai-hero h2{font-size:26px}.stk-ai-av.big{width:70px;height:70px}.stk-ai-box{border-radius:20px;padding-inline-start:12px}.stk-ai-box input{font-size:16px;height:48px}.stk-ai-send{padding:0 14px;height:46px}.stk-ai-send span{display:none}.stk-ai-spark{display:none}.stk-ai-sug{grid-template-columns:1fr}.stk-ai-ans{padding:12px 10px;border-radius:18px}.stk-ai:not(.idle) .stk-ai-hero h2 small{display:none}.stk-ai-ah .ok{display:none}}
.stk-ai-rep{display:flex;align-items:center;gap:12px;flex-wrap:wrap;border-radius:16px;padding:12px 14px;margin:0 0 12px;background:linear-gradient(120deg,color-mix(in srgb,var(--ai2) 22%,var(--card)),color-mix(in srgb,var(--ai3) 14%,var(--card)));border:1px solid color-mix(in srgb,var(--ai2) 60%,var(--line))}
.stk-ai-rep .tx{flex:1 1 240px;min-width:0;display:flex;flex-direction:column;gap:2px}
.stk-ai-rep .tx b{font-size:16px;unicode-bidi:plaintext}
.stk-ai-rep .tx small{color:var(--mut);font-size:13px;line-height:1.7}
.stk-ai-rb{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border:0;border-radius:14px;cursor:pointer;font:inherit;font-size:15px;font-weight:700;color:#fff;background:linear-gradient(120deg,var(--ai1),#5f3a59);box-shadow:0 8px 18px -10px var(--ai1)}
.stk-ai-rb:hover{filter:brightness(1.08)}
.stk-ai-ah .rp{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;min-height:32px}
.stk-ai-ah .rp:hover{border-color:var(--ai2)}
.stk-ai-ah .ok{margin-inline-start:0}.stk-ai-ah .sp{flex:1}
@media print{#pa.stkr .rh{display:flex;align-items:center;gap:4mm;background:#2a1d2c;color:#fff;border-radius:3mm;padding:3mm 4mm;margin:0 0 4mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}#pa.stkr .rw{width:13mm;height:13mm;border-radius:50%;background:#5f3a59;display:grid;place-items:center;flex:0 0 auto}#pa.stkr .rw svg{width:64%;height:64%;fill:#f6eee3}#pa.stkr .rt{flex:1;display:flex;flex-direction:column;text-align:start;align-items:flex-start}#pa.stkr .rt b{font-size:15pt}#pa.stkr .rt span{font-size:9pt;opacity:.85}#pa.stkr .rd{display:flex;flex-direction:column;align-items:flex-end;font-size:8.5pt}#pa.stkr .rd b{font-size:11pt}#pa.stkr .rtt{font-size:18pt;margin:0 0 1mm;color:#2a1d2c;unicode-bidi:plaintext}#pa.stkr .rs{font-size:10pt;color:#555;margin:0 0 4mm;unicode-bidi:plaintext}#pa.stkr .pks{grid-template-columns:repeat(4,1fr)}#pa.stkr .pk.m{border-inline-start-color:#6f7d45}#pa.stkr .pk b{font-size:13pt;unicode-bidi:plaintext}#pa.stkr .pt th{background:#f6eee3;color:#2a1d2c}#pa.stkr .pt tbody tr:nth-child(even) td{background:#faf6f9}#pa.stkr .pt td:nth-child(2){font-weight:700}#pa.stkr .pb{break-inside:auto}#pa.stkr .pb h3{break-after:avoid}#pa.stkr .pt thead{display:table-header-group}#pa.stkr .pt tr{break-inside:avoid}#pa.stkr .pm{font-size:8.5pt;color:#555;margin:1.5mm 0 0}#pa.stkr .rf{font-size:8.5pt;color:#444;border-top:1px solid #bbb;padding-top:2mm;margin:4mm 0 0;line-height:1.7;unicode-bidi:plaintext}}
.stk-ai-hero h2{line-height:1.75;padding:.05em .08em .28em}
.stk-ai:not(.idle) .stk-ai-hero h2{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 8px;line-height:1.75}
.stk-ai:not(.idle) .stk-ai-hero h2 small{margin:0}
.stk-ai-av svg{transform-origin:50% 72%;animation:stkAiWolf 5.5s ease-in-out infinite}
@keyframes stkAiWolf{0%,100%{transform:rotate(0) translateY(0)}18%{transform:rotate(-6deg) translateY(-1px)}36%{transform:rotate(0) translateY(-2px)}54%{transform:rotate(6deg) translateY(-1px)}72%{transform:rotate(0) scale(1.06)}}
.stk-ai-av.big{animation:stkAiFloat 4s ease-in-out infinite}
@keyframes stkAiFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.stk-ai:focus-within .stk-ai-hero .stk-ai-av svg{animation-duration:2.2s}
.stk-ai-av:hover svg{animation-duration:1.1s}
.stk-ai-th .stk-ai-av svg{animation:stkAiSniff .65s ease-in-out infinite}
@keyframes stkAiSniff{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(10deg) translateY(-1px)}}
.stk-ai-ans.rev .stk-ai-ah .stk-ai-av svg{animation:stkAiNod .75s cubic-bezier(.16,1,.3,1) 1,stkAiWolf 5.5s ease-in-out .75s infinite}
@keyframes stkAiNod{0%{transform:scale(.5) rotate(-24deg)}60%{transform:scale(1.18) rotate(7deg)}100%{transform:none}}
.stk-ai-snd{margin-inline-start:auto;flex:0 0 auto;width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--mut);cursor:pointer;display:grid;place-items:center;padding:0}
.stk-ai-snd:hover{border-color:var(--ai2);color:var(--ai1)}
.stk-ai-snd svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.stk-ai.idle .stk-ai-hero{position:relative}.stk-ai.idle .stk-ai-snd{position:absolute;top:10px;inset-inline-end:4px;margin:0}
.stk-ai-av .qm{position:absolute;top:-6px;inset-inline-end:-6px;width:18px;height:18px;border-radius:50%;background:#d99a1c;color:#2a1d2c;font-style:normal;font-weight:800;font-size:12px;line-height:1;display:grid;place-items:center;box-shadow:0 0 0 2px var(--card)}
.stk-ai-ans.nope::before{background:linear-gradient(90deg,#c4362b,#d99a1c)}
.stk-ai-ans.nope .stk-ai-ah .stk-ai-av svg{animation:stkAiTilt 3.2s ease-in-out infinite}
.stk-ai-ans.nq .stk-ai-ah .stk-ai-av svg{animation:stkAiNo .42s ease-in-out 3,stkAiTilt 3.2s ease-in-out 1.3s infinite}
.stk-ai-ans.nq .stk-ai-av .qm{animation:stkAiQm .6s cubic-bezier(.16,1,.3,1) 1.2s both}
@keyframes stkAiNo{0%,100%{transform:rotate(0)}25%{transform:rotate(-16deg)}75%{transform:rotate(16deg)}}
@keyframes stkAiTilt{0%,100%{transform:rotate(11deg)}50%{transform:rotate(15deg) translateY(-1px)}}
@keyframes stkAiQm{0%{transform:scale(0) rotate(-40deg)}70%{transform:scale(1.3)}100%{transform:none}}
.stk-ai-box.no{animation:stkAiShake .5s cubic-bezier(.36,.07,.19,.97) 1}
.stk-ai-box.no::before{background:linear-gradient(90deg,#c4362b,#d99a1c,#c4362b);animation:stkAiOutB 1.8s ease-out both}
.stk-ai-box.no::after{background:#c4362b;animation:stkAiOut 1.8s ease-out both}
@keyframes stkAiShake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}
.stk-ob{position:relative;display:block;width:56px;height:56px;border-radius:50%;isolation:isolate;animation:stkObBr 4.4s ease-in-out infinite}
.stk-ob i{position:absolute;display:block;border-radius:50%;pointer-events:none}
.stk-ob .glw{inset:-9px;background:conic-gradient(#b48aab,#d99a1c,#6f7d45,#8a5a83,#f2e5ee,#b48aab);filter:blur(13px);opacity:.42;z-index:-1;animation:stkObSp 8s linear infinite}
.stk-ob .rim{inset:-3px;background:conic-gradient(#b48aab,#d99a1c,#6f7d45,#8a5a83,#f2e5ee,#b48aab);-webkit-mask:radial-gradient(closest-side,transparent calc(100% - 3.6px),#000 calc(100% - 3px));mask:radial-gradient(closest-side,transparent calc(100% - 3.6px),#000 calc(100% - 3px));animation:stkObSp 8s linear infinite}
.stk-ob .cr{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;background:radial-gradient(118% 118% at 32% 22%,#b48aab 0%,#8a5a83 26%,#3d2b40 58%,#1d1720 100%);box-shadow:inset 0 -8px 14px rgba(0,0,0,.55),inset 0 2px 3px rgba(255,255,255,.25)}
.stk-ob .cr svg{width:58%;height:58%;display:block;fill:#fffaf3;filter:drop-shadow(0 0 5px rgba(242,229,238,.6)) drop-shadow(0 2px 1px rgba(0,0,0,.45))}
.stk-ob .gl{left:15%;top:6%;width:54%;height:34%;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0));transform:rotate(-20deg)}
.stk-ob.big{width:98px;height:98px;margin:4px auto 2px}
.stk-ob.big .glw{inset:-16px;filter:blur(22px);opacity:.5}.stk-ob.big .rim{inset:-4px}
@keyframes stkObBr{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
@keyframes stkObSp{to{transform:rotate(360deg)}}
.stk-orb{position:fixed;left:0;top:0;z-index:60;width:56px;height:56px;direction:rtl;opacity:0;visibility:hidden;pointer-events:none;transition:transform 2.6s cubic-bezier(.55,.05,.2,1),opacity .45s ease,visibility .45s}
.stk-orb.on{opacity:1;visibility:visible}
.stk-orb .ob{all:unset;display:block;cursor:pointer;border-radius:50%;pointer-events:auto;filter:drop-shadow(0 14px 14px rgba(42,29,44,.38));transition:transform .2s ease}
.stk-orb .ob:hover{transform:scale(1.07)}.stk-orb .ob:active{transform:scale(.95)}
.stk-orb .ob:focus-visible{outline:2px solid #d99a1c;outline-offset:5px}
.stk-orb.mv .glw{opacity:.75}.stk-orb.th .glw,.stk-orb.th .rim{animation-duration:1.1s}.stk-orb.th .glw{opacity:.85}
.stk-orb .hd{all:unset;position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:50%;background:var(--card,#fffaf3);color:var(--ink,#2a1d2c);border:1px solid var(--line,#e3d5c3);font:700 13px/20px inherit;text-align:center;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .15s}
.stk-orb.on:hover .hd,.stk-orb.on .hd:focus-visible{opacity:1;pointer-events:auto}
.stk-orb .bb{position:absolute;left:calc(100% + 13px);top:2px;width:max-content;box-sizing:border-box;background:color-mix(in srgb,var(--card,#fffaf3) 94%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:var(--ink,#2a1d2c);border:1px solid color-mix(in srgb,#b48aab 55%,var(--line,#e3d5c3));border-radius:16px;border-top-left-radius:5px;padding:10px 30px 10px 14px;box-shadow:0 22px 40px -22px rgba(42,29,44,.6);opacity:0;visibility:hidden;transform:translateX(-8px) scale(.94);transform-origin:left top;transition:opacity .25s ease,transform .3s cubic-bezier(.16,1,.3,1),visibility .25s;pointer-events:none}
.stk-orb .stk-oal{all:unset;position:absolute;top:-4px;left:-6px;min-width:22px;height:22px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:#c4362b;color:#fff;font-size:13px;font-weight:800;line-height:22px;text-align:center;cursor:pointer;pointer-events:auto;box-shadow:0 2px 8px rgba(42,29,44,.35)}
.stk-orb .stk-oal[hidden]{display:none}.stk-orb .stk-oal:after{content:"";position:absolute;inset:-9px}.stk-orb .stk-oal:focus-visible{outline:2px solid #d99a1c;outline-offset:2px}
.stk-orb .stk-oar{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:10px;width:calc(100% + 18px);margin:6px -18px 0 0;padding:8px 10px;min-height:38px;border-radius:11px;background:color-mix(in srgb,#8a5a83 11%,transparent);font-size:13px;font-weight:600;line-height:1.55;cursor:pointer}
.stk-orb .stk-oar:hover,.stk-orb .stk-oar:focus-visible{background:color-mix(in srgb,#8a5a83 22%,transparent)}.stk-orb .stk-oar:focus-visible{outline:2px solid #d99a1c}
.stk-orb .stk-oar span{min-width:0}.stk-orb .stk-oar b{flex:none;min-width:24px;padding:0 6px;box-sizing:border-box;border-radius:999px;background:#5f3a59;color:#fff;font-size:13px;line-height:22px;text-align:center}
.stk-orb .stk-oam{all:unset;display:block;margin-top:7px;padding:4px 2px;font-size:13px;font-weight:700;color:color-mix(in srgb,#8a5a83 70%,var(--ink,#2a1d2c));cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.stk-orb.up .bb{top:auto;bottom:2px;border-top-left-radius:16px;border-bottom-left-radius:5px;transform-origin:left bottom}
.stk-orb.on.say .bb{opacity:1;visibility:visible;transform:none;pointer-events:auto}
.stk-orb .bb p{margin:0;font-size:14px;line-height:1.75;font-weight:600}
.stk-orb .bb .go{all:unset;display:inline-block;margin-top:7px;padding:5px 13px;border-radius:999px;background:linear-gradient(120deg,#8a5a83,#5f3a59);color:#fff;font-size:13px;font-weight:700;cursor:pointer;unicode-bidi:plaintext;line-height:1.6}
.stk-orb .bb .go:hover{filter:brightness(1.1)}
.stk-orb .bb .x{all:unset;position:absolute;top:5px;right:8px;width:20px;height:20px;line-height:20px;text-align:center;border-radius:50%;cursor:pointer;color:var(--mut,#74687a);font-size:15px}
.stk-orb .bb .x:hover{background:var(--soft,#f2e9dd)}
.stk-ai-snd.b2{margin-inline-start:6px}.stk-ai-snd.b2.on{color:var(--ai1);border-color:var(--ai2)}
.stk-ai.idle .stk-ai-snd.b2{inset-inline-end:48px}
@media (max-width:640px){.stk-orb,.stk-orb .stk-ob{width:46px;height:46px}.stk-orb .bb p{font-size:13px}.stk-ob.big{width:84px;height:84px}}
html.lite .stk-ob,html.lite .stk-ob i{animation:none!important}html.lite .stk-orb{transition:opacity .3s}html.lite .stk-ob .glw{display:none}
@media (prefers-reduced-motion:reduce){.stk-ob,.stk-ob i{animation:none!important}.stk-orb{transition:opacity .3s}}
@media print{.stk-orb{display:none!important}}
/* (v307) 🧒 ذيب الجديد: صورة لكل وضعية + حركة هادية من القدمين (تنفّس، تلفّت وهو بيدوّر، نطّة الفرحة، ميلة الحيرة، مشي) */
.stk-kid{position:relative;display:inline-block;line-height:0;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.stk-kid .fx{position:relative;display:block;height:100%;transform-origin:50% 100%;animation:stkKidBr 3.8s ease-in-out infinite;will-change:transform}
.stk-kid img{display:block;height:100%;width:auto;pointer-events:none}
.stk-kid img.in{animation:stkKidIn .34s cubic-bezier(.2,.8,.2,1)}
.stk-kid .sh{position:absolute;left:50%;bottom:-1.5%;width:60%;height:7%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(42,29,44,.3),rgba(42,29,44,0));animation:stkKidSh 3.8s ease-in-out infinite}
:where([data-theme=dark]) .stk-kid .sh{background:radial-gradient(closest-side,rgba(0,0,0,.55),rgba(0,0,0,0))}
.stk-kid.big{height:230px;margin:2px auto 0;cursor:pointer}
.stk-kid.mini{height:140px}
.stk-kid[data-kp=search] .fx{animation:stkKidSr 2.6s ease-in-out infinite}
.stk-kid[data-kp=think] .fx{animation:stkKidTh 3.2s ease-in-out infinite}
.stk-kid[data-kp=found] .fx,.stk-kid[data-kp=yay] .fx{animation:stkKidHop .8s cubic-bezier(.3,.7,.4,1) 2,stkKidBr 3.8s ease-in-out 1.6s infinite}
.stk-kid[data-kp=found] .sh,.stk-kid[data-kp=yay] .sh{animation:stkKidShH .8s cubic-bezier(.3,.7,.4,1) 2}
.stk-kid[data-kp=confused] .fx{animation:stkKidCf 1.9s ease-in-out infinite}
.stk-kid[data-kp=walk] .fx{animation:stkKidWk .46s ease-in-out infinite}
.stk-kid[data-kp=wave] .fx{animation:stkKidWv 1.1s ease-in-out infinite}
.stk-kid[data-kp=point] .fx{animation:stkKidPt 2s ease-in-out infinite}
.stk-kid[data-kp=sleep] .fx{animation:stkKidSl 4.2s ease-in-out infinite}
@keyframes stkKidBr{0%,100%{transform:scale(1,1)}50%{transform:scale(.993,1.016)}}
@keyframes stkKidSh{0%,100%{opacity:1;transform:translateX(-50%) scaleX(1)}50%{opacity:.85;transform:translateX(-50%) scaleX(.97)}}
@keyframes stkKidShH{0%,100%{opacity:1;transform:translateX(-50%) scaleX(1)}55%{opacity:.45;transform:translateX(-50%) scaleX(.72)}}
@keyframes stkKidIn{from{opacity:.3;transform:scale(.965) translateY(2%)}to{opacity:1;transform:none}}
@keyframes stkKidSr{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-2.2deg) translateY(-1%)}50%{transform:rotate(0) translateY(0)}75%{transform:rotate(2deg) translateY(-1.2%)}}
@keyframes stkKidTh{0%,100%{transform:rotate(0)}50%{transform:rotate(-1.6deg) translateY(-.6%)}}
@keyframes stkKidHop{0%,100%{transform:translateY(0) scale(1,1)}20%{transform:translateY(0) scale(1.03,.96)}55%{transform:translateY(-9%) scale(.98,1.03)}80%{transform:translateY(0) scale(1.02,.98)}}
@keyframes stkKidCf{0%,100%{transform:rotate(0)}30%{transform:rotate(-3deg)}60%{transform:rotate(2.2deg)}}
@keyframes stkKidWk{0%,100%{transform:translateY(0) rotate(-1.2deg)}50%{transform:translateY(-4%) rotate(1.2deg)}}
@keyframes stkKidWv{0%,100%{transform:rotate(0)}50%{transform:rotate(1.8deg) translateY(-1%)}}
@keyframes stkKidPt{0%,100%{transform:translateX(0)}50%{transform:translateX(2%) rotate(1deg)}}
@keyframes stkKidSl{0%,100%{transform:rotate(0) scale(1,1)}50%{transform:rotate(1.6deg) scale(.99,1.01)}}
/* وش ذيب في الدايرة الصغيرة */
.stk-ai-av.kf{background:radial-gradient(120% 120% at 30% 20%,#fffaf3,#f2e5ee 65%,#e3c8dd)}
:where([data-theme=dark]) .stk-ai-av.kf{background:radial-gradient(120% 120% at 30% 20%,#5f3a59,#3d2b40 65%,#2a1d2c)}
.stk-ai-av.kf .fc{position:absolute;inset:0;border-radius:50%;overflow:hidden}
.stk-ai-av.kf .fc img{position:absolute;width:175%;max-width:none;height:auto;left:-37.5%;top:-27%;pointer-events:none}
.stk-ai-av.kf .fc .an{position:absolute;display:none;width:175%;height:296.5%;left:-37.5%;top:-27%;background-repeat:no-repeat;background-position:0 0;pointer-events:none}.stk-ai-av.anim .fc .an{display:block}.stk-ai-av.anim .fc img{opacity:0}
/* المتجوّل: الولد صغير، بيبص ناحية ما هو ماشي */
.stk-orb{width:80px;height:140px}
.stk-orb .ob{border-radius:14px}
.stk-orb.lt .stk-kid{transform:scaleX(-1)}
.stk-orb .bb{top:8px}.stk-orb.up .bb{bottom:18px}
@media (max-width:640px){.stk-orb{width:54px;height:94px}.stk-kid.mini{height:94px}.stk-kid.big{height:180px}}
.stk-kid .an{position:absolute;inset:0;display:none;background-repeat:no-repeat;background-position:0 0;pointer-events:none}
.stk-kid.anim .an{display:block}.stk-kid.anim img{opacity:0}.stk-kid.anim .fx{animation:none}
html.lite .stk-kid .fx,html.lite .stk-kid .sh,html.lite .stk-kid img.in{animation:none!important}
@media (prefers-reduced-motion:reduce){.stk-kid .fx,.stk-kid .sh,.stk-kid img.in{animation:none!important}}
.stk-rt{display:inline-block;font-size:12px;font-weight:700;color:#3f4a22;background:#e9ecd9;border-radius:99px;padding:2px 9px;white-space:nowrap}
.stk-ai-ans .stk-src{display:block;position:relative;padding-inline-start:16px}.stk-ai-ans .stk-src::before{position:absolute;inset-inline-start:0;top:16px;margin:0}
.srp{--s1:#8a5a83;--s2:#6f7d45;background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden;min-width:0}:where([data-theme=dark]) .srp{--s1:#b48aab;--s2:#a4b46e}
.srp-act{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}
.srp-h{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:20px 24px;background:#2a1d2c;color:#fffaf3}.srp-h .t{min-width:0;flex:1 1 280px}.srp-h small{font-size:13px;opacity:.8;display:block}.srp-h h2{margin:2px 0 4px;font-size:26px;line-height:1.4;font-weight:800;overflow-wrap:anywhere;color:#fff}.srp-h p{margin:0;font-size:14px;line-height:1.8;opacity:.92}.srp-h a{color:inherit!important}.srp-h .m{display:flex;flex-direction:column;align-items:flex-end;gap:6px;font-size:13px;line-height:1.6}
.srp-toc{display:flex;flex-wrap:wrap;gap:6px;padding:10px 24px;border-bottom:1px solid var(--line);scrollbar-width:thin}.srp-toc a{flex:0 0 auto;font-size:13px;font-weight:600;color:var(--ink);text-decoration:none;padding:6px 12px;border-radius:999px;background:var(--soft)}.srp-toc a:hover,.srp-toc a:focus-visible{background:var(--s1);color:#fff;outline:0}:where([data-theme=dark]) .srp-toc a:hover{color:#1d1720}
.srp-s{padding:20px 24px;border-bottom:1px solid var(--line);min-width:0;scroll-margin-top:80px}.srp-s.last{border-bottom:0}.srp-s>h3{scroll-margin-top:84px;display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:18px;font-weight:800;line-height:1.5}.srp-s>h3>i{font-style:normal;font-size:13px;font-weight:800;min-width:26px;height:26px;border-radius:8px;background:var(--s1);color:#fff;display:grid;place-items:center;font-variant-numeric:tabular-nums}:where([data-theme=dark]) .srp-s>h3>i{color:#1d1720}
.srp-s h4{margin:16px 0 6px;font-size:15px;font-weight:800}
.srp-ld,.srp-rd{list-style:none;margin:0;padding:0}.srp-ld li{position:relative;padding:5px 0;padding-inline-start:20px;font-size:15.5px;line-height:1.95}.srp-ld li::before{content:"";position:absolute;inset-inline-start:2px;top:16px;width:9px;height:9px;border-radius:3px;background:var(--mut)}.srp-ld li.good::before{background:#6f7d45}.srp-ld li.warn::before{background:#d99a1c}.srp-ld li.bad::before{background:#c4362b}.srp-ld b{font-weight:800}
.srp-rd{margin:0 0 10px}.srp-rd li{font-size:14.5px;line-height:1.9;color:var(--ink)}.srp-rd li+li{margin-top:2px}
.srp-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}.srp-k.k3{grid-template-columns:repeat(3,minmax(0,1fr))}.srp-k.k5{grid-template-columns:repeat(5,minmax(0,1fr))}.srp-k>div{background:var(--card);outline:1px solid var(--line);align-items:flex-start;padding:12px 14px;display:flex;flex-direction:column;gap:2px;min-width:0;box-shadow:inset 0 3px 0 var(--srk,transparent)}.srp-k>div.m{--srk:var(--s1)}.srp-k>div.good{--srk:#6f7d45}.srp-k>div.warn{--srk:#d99a1c}.srp-k>div.bad{--srk:#c4362b}.srp-k span{font-size:13px;color:var(--mut);line-height:1.5}.srp-k>div>b{font-size:25px;font-weight:800;line-height:1.35;font-variant-numeric:tabular-nums;text-align:start;unicode-bidi:isolate;overflow-wrap:anywhere}.srp-k small{unicode-bidi:isolate;text-align:right;font-size:12px;color:var(--mut);line-height:1.6}html[dir=ltr] .srp-k small{text-align:left}.srp-k small b{font-weight:700;color:var(--ink)}
.srp .tw{overflow-x:auto;max-width:100%}.srp-t{width:100%;border-collapse:collapse;font-size:14.5px}.srp-t th{text-align:start;font-size:12.5px;font-weight:700;color:var(--mut);padding:8px 9px;border-bottom:2px solid var(--s1);white-space:nowrap;vertical-align:bottom}.srp-t td{padding:7px 9px;border-bottom:1px solid var(--line);white-space:nowrap}.srp-t .n{text-align:center;font-variant-numeric:tabular-nums;direction:ltr}.srp-t td:nth-child(2):not(.n),.srp-t.ac td{white-space:normal;min-width:110px;line-height:1.6}.srp-t.ac td:first-child{min-width:0;white-space:nowrap}.srp-t tfoot td{font-weight:800;border-top:2px solid var(--s1);border-bottom:0;background:var(--soft)}.srp-t tbody tr:hover td{background:var(--soft)}.srp-t tr.fo td{background:color-mix(in srgb,var(--s1) 14%,var(--card));font-weight:700}.srp-t i{font-style:normal}.srp-t small{color:var(--mut)}
.srp-z{color:#c4362b;font-weight:800}.srp-w{color:#8a5a00;font-weight:700}.srp-up{color:#6f7d45;font-weight:700}:where([data-theme=dark]) .srp-z{color:#f1a5a0}:where([data-theme=dark]) .srp-w{color:#f6c770}:where([data-theme=dark]) .srp-up{color:#a4b46e}
.srp-b{display:block;height:8px;border-radius:0 4px 4px 0;background:var(--s1);min-width:2px}html[dir=rtl] .srp-b{border-radius:4px 0 0 4px}.srp-t .srp-bc{min-width:70px;width:90px}
.srp-more{font-size:12.5px;color:var(--mut);margin:6px 0 0}.srp .tw+.bt{margin-top:10px}
.srp-lg{display:flex;gap:18px;font-size:13px;margin:4px 0 8px}.srp-lg span::before{content:"";display:inline-block;width:11px;height:11px;border-radius:3px;margin-inline-end:6px;vertical-align:-1px;background:var(--s1)}.srp-lg .s2::before{background:var(--s2)}
.srp-mc{display:flex;gap:6px;align-items:stretch;border-bottom:1px solid var(--line);margin:0 0 14px;overflow-x:auto}.srp-mc .c{flex:1 1 0;min-width:38px;display:flex;flex-direction:column;align-items:center;gap:4px}.srp-mc .bs{height:130px;width:100%;display:flex;align-items:flex-end;justify-content:center;gap:2px}.srp-mc .bs i{display:block;width:min(20px,42%);border-radius:4px 4px 0 0;background:var(--s1)}.srp-mc .bs .s2{background:var(--s2)}.srp-mc .c:hover i{filter:brightness(1.12)}.srp-mc small{font-size:12px;color:var(--mut);padding-bottom:4px}
.srp-mv{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.srp-mv>div{display:flex;flex-direction:column;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:10px 14px}.srp-mv span{display:block;font-size:13px;color:var(--mut)}.srp-mv b{display:block;font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;text-align:start}.srp-mv .t{background:var(--soft);border-color:var(--s1)}
.srp-ln{margin:2px 0 14px}.srp-ln svg{display:block;width:100%;height:130px;overflow:visible}.srp-ln .a{fill:var(--s1);opacity:.1}.srp-ln .l{fill:none;stroke:var(--s1);stroke-width:2;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}.srp-ln .b{stroke:var(--line);stroke-width:1;vector-effect:non-scaling-stroke}.srp-ln>div{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mut);margin-top:4px}.srp-ln>div b{color:var(--ink)}.srp-hb{display:flex;gap:2px;height:18px;margin:2px 0 12px}.srp-hb i{min-width:3px;flex:0 1 0;border-radius:4px}.srp-hb .low,.srp-dt.low{background:#c4362b}.srp-hb .ok,.srp-dt.ok{background:#6f7d45}.srp-hb .slow,.srp-dt.slow{background:#f6c770}.srp-hb .over,.srp-dt.over{background:#b8720f}.srp-hb .dead,.srp-dt.dead{background:#a498a7}.srp-dt{display:inline-block;width:11px;height:11px;border-radius:3px;margin-inline-end:8px;vertical-align:-1px}
.srp-df{margin:12px 0 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 24px}.srp-df dt{font-weight:800;font-size:13.5px}.srp-df dd{margin:0;font-size:13px;line-height:1.8;color:var(--mut)}.srp-df dd b{color:inherit}
/* (v334) «اسأل» المبسّط */
.sqa{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:12px;min-width:0}
.stk-ai-ans>.sqa{border:0;background:none;padding:4px 2px}
.sqa-h{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.sqa-h h3{margin:0;font-size:26px;line-height:1.3;font-weight:800;overflow-wrap:anywhere}.sqa-h h3 small{font-size:16px;color:var(--mut)}.sqa-h p{margin:2px 0 0;color:var(--mut);font-size:14px;line-height:1.7}.sqa-per{flex:0 0 auto;font-size:12.5px;color:var(--mut);background:var(--soft);border-radius:999px;padding:4px 12px}
.sqa-n{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.sqa-n>div{background:var(--soft);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:2px;min-width:0}.sqa-n span{font-size:13px;color:var(--mut);line-height:1.5}.sqa-n>div>b{font-size:28px;line-height:1.25;font-weight:800;font-variant-numeric:tabular-nums;text-align:start;align-self:flex-start}.sqa-n small{font-size:12px;color:var(--mut);line-height:1.6}.sqa-n .sqak{background:color-mix(in srgb,var(--acc) 12%,var(--card))}.sqa-n .bad>b{color:#c4362b}
.sqa-top{display:flex;align-items:center;gap:14px;width:100%;text-align:start;border:1px solid var(--line);background:none;color:inherit;font:inherit;border-radius:16px;padding:10px 16px;cursor:pointer}.sqa-top .sqac{font-size:24px}.sqa-top .sqanm{flex:1;min-width:0;font-weight:800;font-size:16px;display:flex;flex-direction:column;align-items:flex-start}.sqa-top .sqav{display:flex;flex-direction:column;align-items:center}.sqa-top .sqav b{font-size:17px;font-variant-numeric:tabular-nums}.sqa-top small{font-size:12px;font-weight:500;color:var(--mut)}.sqa-top:hover{border-color:var(--acc)}
.sqa-do{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.sqa-do>i{font-style:normal;font-weight:800;font-size:14px;margin-inline-end:4px}.sqa-do button{display:inline-flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:9px 16px;min-height:42px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;background:color-mix(in srgb,var(--acc) 14%,var(--card));color:inherit}.sqa-do button b{font-size:16px;font-variant-numeric:tabular-nums}.sqa-do button.sqar{background:color-mix(in srgb,#c4362b 13%,var(--card))}.sqa-do button:hover{filter:brightness(.97)}.sqa-dx{display:inline-flex;align-items:center;gap:10px;border-radius:999px;padding:9px 16px;font-size:14px;font-weight:700;background:color-mix(in srgb,var(--acc) 14%,var(--card))}.sqa-dx.sqar{background:color-mix(in srgb,#c4362b 13%,var(--card))}.sqa-ok{font-size:14px;color:var(--mut)}
.sqa-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;scroll-margin-top:80px}.sqa-tabs button{border:2px solid transparent;background:var(--soft);color:inherit;font:inherit;border-radius:16px;padding:10px 8px;min-height:64px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:1px}.sqa-tabs b{font-size:22px;line-height:1.2;font-weight:800;font-variant-numeric:tabular-nums}.sqa-tabs span{font-size:13px;line-height:1.4;text-align:center}.sqa-tabs .sqar b{color:#c4362b}.sqa-tabs .sqaw b{color:#8a5a00}.sqa-tabs .sqag b{color:#6f7d45}.sqa-tabs button.on{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 10%,var(--card))}
.sqa-l{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:16px;overflow:hidden}.sqa-r,.sqa-v{display:grid;align-items:center;gap:10px;padding:11px 14px;min-height:52px;border:0;border-bottom:1px solid var(--line);background:none;color:inherit;font:inherit;text-align:start;width:100%}.sqa-r{grid-template-columns:10px minmax(0,1fr) 70px 70px;cursor:pointer}.sqa-r:hover{background:var(--soft)}.sqa-l>:last-child{border-bottom:0}.sqa-r>i{width:10px;height:10px;border-radius:50%;background:var(--line)}.sqa-r>i.sqag{background:#a4b46e}.sqa-r>i.sqaw{background:#d99a1c}.sqa-r>i.sqar{background:#c4362b}
.sqa .sqa-l .sqasr{margin:-4px 0 0}.sqa .sqasr small{color:var(--mut);font-size:12.5px}.sqa-r .sqanm,.sqa-v .sqanm{min-width:0;font-weight:700;font-size:15px;line-height:1.7}.sqa .sqanm small{font-weight:500;color:var(--mut);font-size:12.5px}.sqa-tp{font-size:12px;font-weight:700;white-space:nowrap;background:color-mix(in srgb,#d99a1c 22%,var(--card));border-radius:999px;padding:1px 9px}.sqa-r .sqann{display:flex;flex-direction:column;align-items:center;font-size:17px;font-variant-numeric:tabular-nums}.sqa-r .sqann small{font-size:11.5px;color:var(--mut)}.sqa .z,.sqa .z b{color:#c4362b}
.sqa-r>.sqasr{grid-column:2/-1}.sqa-v>.sqasr{grid-column:1/-1}.sqa .sqasr{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:3px}.sqa .sqasr>bdi{font-size:12.5px;font-weight:700;border:1px solid var(--line);border-radius:8px;padding:0 8px}.sqa .sqasr em{font-style:normal;flex:0 0 auto;width:auto;font-size:12.5px;font-weight:600;border-radius:999px;padding:1px 10px;background:var(--soft)}.sqa .sqasr u{text-decoration:none}.sqa .sqasr .sqag{background:color-mix(in srgb,#a4b46e 17%,var(--card))}.sqa .sqasr .sqat{background:color-mix(in srgb,#4cc0d1 17%,var(--card))}.sqa .sqasr .sqar{background:color-mix(in srgb,#c4362b 13%,var(--card))}
.sqa-vh,.sqa-v{display:grid;grid-template-columns:minmax(0,1fr) 70px 70px 70px;gap:10px}.sqa-vh{padding:0 14px 4px;font-size:12.5px;color:var(--mut)}.sqa-vh span:not(:first-child),.sqa-v>b{text-align:center;font-variant-numeric:tabular-nums}.sqa-v>b{font-size:17px}
.sqa-t{margin:4px 2px -4px;font-size:15px;font-weight:800}.sqa-t.sqar{color:#c4362b}.sqa-em{margin:0;padding:18px;text-align:center;color:var(--mut);background:var(--soft);border-radius:16px}.sqa-all{align-self:center}.sqa-br{display:flex;align-items:center;gap:12px;font-size:17px}.sqa-f{display:flex;flex-wrap:wrap;gap:8px;border-top:1px dashed var(--line);padding-top:12px}.sqa-f.top{border:0;padding:0;margin:0 0 10px}
.sqa-h .sqa-ds{margin:2px 0 0;color:inherit;font-size:17px;font-weight:700;line-height:1.6}.sqa-h .sqa-ds.no{color:var(--mut);font-size:13.5px;font-weight:500}.sqa-t small{font-size:13px;font-weight:500;color:var(--mut);margin-inline-start:6px}.sqa .sqa-w{margin:0 2px;gap:6px}.sqa .sqa-w small{font-size:12.5px;color:var(--mut)}
.sqa-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}.sqa-2 .sqa-l{margin-top:2px}.sqa-b{display:grid;grid-template-columns:20px minmax(0,1fr) 58px 58px;gap:8px;align-items:center;width:100%;padding:8px 12px;min-height:44px;border:0;border-bottom:1px solid var(--line);background:none;color:inherit;font:inherit;font-size:14.5px;text-align:start}button.sqa-b{cursor:pointer}button.sqa-b:hover{background:var(--soft)}.sqa-b>i{font-style:normal;font-size:12.5px;color:var(--mut);text-align:center}.sqa-b>span{min-width:0;font-weight:700;overflow-wrap:anywhere}.sqa-b>b,.sqa-b>small{text-align:center;font-variant-numeric:tabular-nums}.sqa-b>small{font-size:12px;color:var(--mut)}.sqa-bh{min-height:0;padding:6px 12px 0;border:0}
.sqa-m{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;padding:10px 14px;border-bottom:1px solid var(--line);font-size:14.5px}.sqa-m>b{font-size:17px;font-variant-numeric:tabular-nums}.sqa .sqa-m .sqasr{grid-column:1/-1}.sqa .sqa-m .sqanm{font-weight:700}.sqa-ml{margin:8px 0 6px}.sqa-tb{min-width:0}.sqa-tb .tw{overflow-x:auto}@media (max-width:640px){.sqa-2{grid-template-columns:minmax(0,1fr)}}
.sqa-ld{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}.sqa-ld li{position:relative;padding-inline-start:18px;font-size:15px;line-height:1.9}.sqa-ld li::before{content:"";position:absolute;inset-inline-start:2px;top:12px;width:7px;height:7px;border-radius:50%;background:var(--acc)}
.sqa-mo{border:1px solid var(--line);border-radius:14px;background:var(--card)}.sqa-mo>summary{cursor:pointer;padding:11px 16px;font-size:14px;font-weight:700;color:var(--mut)}.sqa-mo>div{padding:0 14px 12px}.stk-ai-ans>.srp-ed{margin:12px 0 0}
:where([data-theme=dark]) .sqa .z,:where([data-theme=dark]) .sqa .z b,:where([data-theme=dark]) .sqa-n .bad>b,:where([data-theme=dark]) .sqa-tabs .sqar b,:where([data-theme=dark]) .sqa-t.sqar{color:#f1a5a0}:where([data-theme=dark]) .sqa-tabs .sqaw b{color:#f6c770}:where([data-theme=dark]) .sqa-tabs .sqag b{color:#a4b46e}
@media (max-width:640px){.sqa{padding:14px 12px;gap:10px}.stk-ai-ans>.sqa{padding:2px 0}.sqa-n{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.sqa-n>div>b{font-size:24px}.sqa-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}.sqa-r{grid-template-columns:10px minmax(0,1fr) 50px 50px;gap:8px;padding:10px}.sqa-vh,.sqa-v{grid-template-columns:minmax(0,1fr) 50px 50px 58px;gap:6px}.sqa-v{padding:10px}.sqa-vh{padding:0 10px 4px}.sqa-top{padding:10px 12px;gap:10px}.sqa-do button{flex:1 1 100%;justify-content:space-between}.sqa-do>i{flex-basis:100%}}
.srp-ed{border:1px solid var(--line);border-radius:14px;margin:0 0 12px;background:var(--card)}.srp-ed>summary{cursor:pointer;padding:11px 16px;font-size:14px;font-weight:700}.srp-ed[open]>summary{border-bottom:1px solid var(--line)}.srp-ed>div{padding:10px 12px}
@media (max-width:760px){.srp-h,.srp-s{padding:16px 14px}.srp-toc{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding:8px 14px}.srp-h h2{font-size:21px}.srp-h .m{align-items:flex-start}.srp-k,.srp-k.k3,.srp-k.k5,.srp-mv{grid-template-columns:repeat(2,minmax(0,1fr))}.srp-k>div>b{font-size:21px}.srp-df{grid-template-columns:minmax(0,1fr)}.srp-ld li{font-size:15px}.srp-t{font-size:14px}.srp-t td:first-child,.srp-t th:first-child{position:sticky;inset-inline-start:0;background:var(--card);z-index:1}.srp-t.ac thead{display:none}.srp-t.ac tr{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:2px 10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.srp-t.ac td,.srp-t.ac td:first-child{position:static;display:block;border:0;padding:0;min-width:0;background:none}.srp-t.ac td:nth-child(3){font-weight:800}.srp-t.ac td:last-child{grid-column:1/-1;font-size:13px;color:var(--mut)}.srp-t tfoot td:first-child{background:var(--soft)}}
@media print{#pa.srpa{font-size:9.5pt}#pa .srp{border:0;border-radius:0;overflow:visible;--card:#fff;--ink:#1d1720;--mut:#74687a;--line:#e3d5c3;--soft:#fffaf3;--s1:#8a5a83;--s2:#6f7d45;color:#1d1720;background:#fff}#pa .srp *{-webkit-print-color-adjust:exact;print-color-adjust:exact}#pa .srp-br{display:flex;justify-content:space-between;align-items:center;border-bottom:1.5pt solid #2a1d2c;padding:0 0 2mm;margin:0 0 3mm;font-size:9pt}#pa .srp-br b{font-size:13pt}#pa .srp-h{border-radius:2mm;padding:4mm 5mm;flex-wrap:nowrap}#pa .srp-h h2{font-size:17pt}#pa .srp-h p,#pa .srp-h .m{font-size:9pt}#pa .srp-h small{font-size:9pt}#pa .srp-s{padding:4mm 0 3mm;border-bottom:0}#pa .srp-s>h3{font-size:12.5pt;margin:0 0 2mm;break-after:avoid}#pa .srp-s>h3>i{font-size:9pt;min-width:6mm;height:6mm;border-radius:1.5mm;color:#fff}#pa .srp-s h4{font-size:10.5pt;margin:3mm 0 1mm;break-after:avoid}#pa .srp-ld li{font-size:10pt;line-height:1.75;padding-block:.6mm}#pa .srp-ld li::before{top:2.6mm;width:2.2mm;height:2.2mm}#pa .srp-rd{margin:0 0 2mm}#pa .srp-rd li{font-size:9.5pt;line-height:1.7}#pa .srp-k{break-inside:avoid;border-radius:2mm}#pa .srp-k>div{padding:2mm 3mm}#pa .srp-k span,#pa .srp-k small{font-size:8pt}#pa .srp-k>div>b{font-size:14pt}#pa .srp .tw{overflow:visible}#pa .srp-t{font-size:8.5pt}#pa .srp-t th{font-size:8pt;padding:1.2mm 1.4mm;white-space:normal;background:#fffaf3}#pa .srp-t td{padding:1mm 1.4mm;font-size:8.5pt}#pa .srp-t td:nth-child(2):not(.n){min-width:0}#pa .srp-t thead{display:table-header-group}#pa .srp-t tfoot{display:table-row-group}#pa .srp-t tr{break-inside:avoid}#pa .srp-t.ac thead{display:table-header-group}#pa .srp-t.ac tr{display:table-row}#pa .srp-t.ac td,#pa .srp-t.ac td:first-child{display:table-cell;border-bottom:1px solid var(--line);padding:1mm 1.4mm}#pa .srp-t td:first-child,#pa .srp-t th:first-child{position:static}#pa .srp-t .srp-bc{min-width:12mm;width:16mm}#pa .srp a{color:inherit!important;text-decoration:none}#pa .srp .stk-vd{font-size:8pt;padding:0 2mm;border:1px solid #bbb;background:#fff;color:#1d1720}#pa .srp .stk-vd.bad{background:#f6eee3;color:#8a2218}#pa .srp .stk-vd.warn{background:#fff1d6;color:#8a5a00}#pa .srp .stk-vd.good{background:#e9ecd9;color:#3f4a22}#pa .srp .srp-z{color:#c4362b}#pa .srp .srp-up{color:#6f7d45}#pa .srp .srp-w{color:#8a5a00}#pa .srp-mc{overflow:visible;break-inside:avoid;margin:0 0 3mm}#pa .srp-mc .bs{height:30mm}#pa .srp-mc small,#pa .srp-lg{font-size:8pt}#pa .srp-mv{grid-template-columns:repeat(4,1fr);gap:2mm;break-inside:avoid}#pa .srp-mv>div{padding:2mm 3mm}#pa .srp-mv span{font-size:8pt}#pa .srp-mv b{font-size:13pt}#pa .srp-ln svg{height:26mm}#pa .srp-ln{break-inside:avoid;margin:0 0 3mm}#pa .srp-ln>div{font-size:8pt}#pa .srp-hb{height:5mm;break-inside:avoid}#pa .srp-df{grid-template-columns:1fr 1fr;gap:2mm 6mm}#pa .srp-df dt{font-size:9pt}#pa .srp-df dd{font-size:8.5pt;line-height:1.6}#pa .srp-df>div{break-inside:avoid}#pa.srpa .sg{margin-top:8mm;break-inside:avoid;font-size:10pt}#pa .srp-more{font-size:8pt}}
html.lite .stk-ai-box::after{display:none}html.lite .stk-ai *,html.lite .stk-ai *::before,html.lite .stk-ai *::after{animation:none!important}
@media (prefers-reduced-motion:reduce){.stk-ai *,.stk-ai *::before,.stk-ai *::after{animation:none!important;transition:none!important}}
@media print{.stk-ai-hero,.stk-ai-box,.stk-ai-sug,.stk-ai-more,.stk-ai-fu,.stk-ai-lbl{display:none!important}}
html.lite .an,html.lite .an *,html.lite .stk-rg circle.f.an{animation:none!important}@media (prefers-reduced-motion:reduce){.stk-dch .c i,.stk-bc,.stk-hb .hbr,.stk-hb .tr i,.stk-tc,.stk-bd,.stk-rg circle.f,.stk-bc .mr circle.f{animation:none!important}}
:where([data-theme=dark]) .stk-dhero{background:radial-gradient(120% 140% at 0% 0%,#8a5a83 0%,#5f3a59 40%,#2a1d2c 100%)}:where([data-theme=dark]) .stk-mk.bad b,:where([data-theme=dark]) .stk-bc ul li.z b{color:#f1a5a0}
/* (v391) «الربط مع النظام» */
.stl-hero{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:12px;margin:0 0 6px}
.stl-r{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.stl-r h3{margin:0}.stl-r .stl-p{margin-inline-start:auto}
.stl-dot{width:12px;height:12px;border-radius:50%;flex:none;background:#a498a7}.stl-dot.ok{background:#6f7d45;box-shadow:0 0 0 5px rgba(111,125,69,.18)}.stl-dot.late{background:#d99a1c;box-shadow:0 0 0 5px rgba(217,154,28,.2)}
.stl-p{display:inline-flex;align-items:center;gap:3px;padding:2px 10px;border-radius:999px;font-size:12.5px;font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}
.stl-p.ok{background:var(--olive-s,#e9ecd9);color:var(--olive-t,#3f4a22)}.stl-p.late{background:#fff1d6;color:#8a5a00}.stl-p.no{background:var(--soft,#f6eee3);color:var(--mut)}.stl-p.nx{background:color-mix(in srgb,var(--acc,#8a5a83) 14%,transparent);color:var(--acc,#8a5a83)}
:where([data-theme=dark]) .stl-p.late{background:#3a2a08;color:#f6c770}
.stl-flow{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;margin-top:12px}
.stl-flow>div{border:1px solid var(--line,#e3d5c3);background:var(--soft,#f6eee3);border-radius:12px;padding:9px 8px;text-align:center;min-width:0}
.stl-flow>div.me{background:color-mix(in srgb,var(--acc,#8a5a83) 12%,transparent);border-color:color-mix(in srgb,var(--acc,#8a5a83) 35%,transparent)}
.stl-flow b{display:block;font-size:14px}.stl-flow small{display:block;color:var(--mut);font-size:12px}.stl-flow>span{color:var(--acc,#8a5a83);font-size:20px;font-weight:800}
.stl-sch h3{margin:0 0 6px}.stl-sch>div{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed var(--line,#e3d5c3);font-size:14px}.stl-sch>div:last-child{border:0}.stl-sch small{color:var(--mut);font-size:13px;text-align:end}
.stl-sch span em{display:block;font-style:normal;color:var(--mut);font-size:12px;margin-top:2px}
.stl-sch select{height:auto;min-height:36px;padding-top:4px;padding-bottom:4px;line-height:1.5;width:auto;min-width:0;max-width:160px;font-size:13px}
.stl-sch .stl-hr{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--mut);flex-wrap:wrap;justify-content:flex-end}
.stl-sch .stl-hr select{max-width:84px}
.stl-sch>.stl-sv{justify-content:flex-start;gap:8px}
.stl-sch .stl-nt{margin:8px 0 0;color:var(--mut);font-size:12px;line-height:1.7}
.stl-sec{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:16px 2px 8px}.stl-sec h3{margin:0;font-size:17px}.stl-sec small{color:var(--mut);font-size:13px}
.stl-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.stl-s{display:flex;flex-direction:column;gap:8px;min-width:0}.stl-t{display:flex;align-items:center;gap:8px}.stl-t b{font-size:16px}.stl-t .stl-p{margin-inline-start:auto}
.stl-big b{font-size:24px;font-weight:800;font-variant-numeric:tabular-nums}.stl-big small{color:var(--mut);font-size:13px}
.stl-kv{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 12px;font-size:13px}.stl-kv span{color:var(--mut)}.stl-kv b{font-weight:700;text-align:end;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.stl-w{display:flex;gap:5px;flex-wrap:wrap}.stl-w i,.stl-w button{font:inherit;font-style:normal;font-size:12.5px;padding:3px 9px;border-radius:7px;background:var(--soft,#f6eee3);border:1px solid var(--line,#e3d5c3);color:inherit}
.stl-w button{cursor:pointer;color:var(--acc,#8a5a83);font-weight:600}.stl-w button:hover{border-color:var(--acc,#8a5a83)}
.stl-src{margin-top:auto;font-size:12px;color:var(--mut);border-top:1px dashed var(--line,#e3d5c3);padding-top:7px}
.stl-s>.bt{align-self:flex-start}
.stl-cv{display:grid;grid-template-columns:48px repeat(12,minmax(0,1fr));gap:4px;font-size:12px;align-items:center}
.stl-cv .h{color:var(--mut);text-align:center}.stl-cv .y{font-weight:800;font-variant-numeric:tabular-nums}
.stl-cv .c{height:28px;border-radius:7px;display:flex;gap:2px;padding:4px;background:var(--soft,#f6eee3);border:1px solid var(--line,#fff1d6)}.stl-cv .c.no{background:transparent;border-style:dashed}
.stl-cv .c i{flex:1;border-radius:3px}.stl-cv i.a,.stl-lg i.a{background:var(--acc,#8a5a83)}.stl-cv i.b,.stl-lg i.b{background:var(--olive,#6f7d45)}.stl-cv i.v,.stl-lg i.v{background:#b8720f}
.stl-cv i.p{opacity:.45}.stl-cv i.z{background:transparent!important;border:1px dashed var(--line,#e3d5c3)}
.stl-lg{display:flex;flex-wrap:wrap;gap:14px;font-size:12.5px;color:var(--mut);margin-top:10px}.stl-lg i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-inline-end:5px}.stl-lg i.no{border:1px dashed var(--line,#e3d5c3)}
.stl-two{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:12px;margin-top:16px}
.stl-log>div{display:grid;grid-template-columns:92px 24px minmax(0,1fr);gap:8px;padding:9px 0;border-bottom:1px solid var(--line,#f2e9dd);align-items:start}.stl-log>div:last-child{border:0}
.stl-log span{color:var(--mut);font-size:13px;font-variant-numeric:tabular-nums}.stl-log em{font-style:normal}.stl-log p{margin:0;font-size:14px;color:inherit}.stl-log p small{display:block;color:var(--mut);font-size:12.5px;overflow-wrap:anywhere}
.stl-man{margin-top:14px;padding:0}.stl-mh{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:0 18px;border:0;background:none;font:inherit;font-size:15px;font-weight:700;color:inherit;cursor:pointer;text-align:start}.stl-mh small{margin-inline-start:auto;color:var(--acc,#8a5a83);font-size:13px}
.stl-mb{padding:0 14px 14px}.stl-mb>.stk-up{margin-top:12px}
@media (max-width:900px){.stl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){.stl-hero,.stl-two,.stl-grid{grid-template-columns:1fr}.stl-flow{grid-template-columns:1fr;gap:4px}.stl-flow>span{transform:rotate(-90deg);text-align:center}
.stl-cv{grid-template-columns:34px repeat(12,minmax(0,1fr));gap:2px}.stl-cv .c{height:22px;padding:2px;gap:1px;border-radius:5px}.stl-cv .h{font-size:0}.stl-cv .h::after{content:attr(data-n);font-size:10.5px}.stl-cv .y{font-size:11px}.stl-log>div{grid-template-columns:78px 22px minmax(0,1fr)}}
@media print{.stk-tabs,.stk-bar,.stk-drop,.stk-more{display:none!important}#pa.stkp{font-size:10pt}#pa.stkp .ph h2{font-size:17pt}#pa.stkp .ps{font-size:14pt;font-weight:700;margin:0 0 2mm;unicode-bidi:plaintext}#pa.stkp .pi{font-size:9pt;color:#444;margin:0 0 3mm}#pa.stkp .pt{width:100%;border-collapse:collapse}#pa.stkp .pt th,#pa.stkp .pt td{border:1px solid #777;padding:1.3mm 1.6mm;text-align:center;font-size:9.5pt;unicode-bidi:plaintext}#pa.stkp .pt th{background:#eee;font-size:9pt}#pa.stkp .pt td.bl{min-width:26mm}}
/* (v392) 🎯 «المطلوب اليوم» + ⭐ الأصناف المهمة: كل الكلاسات تبدأ بـ tdy- */
.tdy-sub{display:flex;margin:-6px 0 14px}
.tdy-hero{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;align-items:start;margin:0 0 12px}
.tdy-hero .hv{display:flex;flex-direction:column;gap:2px;min-width:0}.tdy-hero .hv>span{font-size:13px;color:var(--mut)}.tdy-hero .hv>b{font-size:27px;line-height:1.25;font-weight:800}.tdy-hero .hv>b u{text-decoration:none;font-size:13px;font-weight:600;color:var(--mut)}
.tdy-hero .hv small{font-size:12.5px;color:var(--mut);line-height:1.5}.tdy-hero .hv.r>b{color:#c4362b}.tdy-hero .hv.o>b{color:#b8720f}
.tdy-tr{height:8px;border-radius:99px;background:var(--soft,#f2e9dd);overflow:hidden;margin-top:6px}.tdy-tr i{display:block;height:100%;background:var(--olive,#6f7d45);border-radius:99px;transition:width .4s}
.tdy-imp{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 16px;margin:0 0 12px;font-size:14px}.tdy-imp>b{white-space:nowrap}.tdy-imp>span{color:var(--mut);min-width:0}.tdy-imp .sp{flex:1}
.tdy-myc{padding:12px 16px;margin:0 0 12px;font-size:14px}.tdy-done{padding:12px 16px;margin:0 0 12px;font-size:14px}.tdy-done .h{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.tdy-done .h>b{white-space:nowrap}.tdy-done .h>span{color:var(--mut,#74687a);min-width:0}.tdy-done .h .sp{flex:1}.tdy-done .gz-flt{margin-top:12px}.tdy-gd{border:0;background:none;cursor:pointer;font:inherit;padding:0;font-size:13px;font-weight:600;color:var(--acc,#8a5a83);text-decoration:none}.tdy-fc{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}.tdy-fc .gz-chip b{font-weight:800}.gz-top .tdy-myc{margin:12px 0 0}.tdy-myc .h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 8px}.tdy-myc .h>b{white-space:nowrap}.tdy-myc .h>span{color:var(--mut);min-width:0}.tdy-myc .h .sp{flex:1}.tdy-myc.on{border:1.5px solid var(--acc);background:color-mix(in srgb,var(--acc) 7%,var(--card))}.tdy-myc.on .h>span{color:var(--ink)}.tdy-myc>small{display:block;color:var(--mut);font-size:12.5px}.tdy-myc>small.z{color:#8a2218;margin:0 0 6px}.tdy-mycl{margin:0 0 8px}.tdy-mycl .tdy-ch{display:inline-flex;align-items:center;gap:4px}.tdy-mycl .tdy-ch button{border:0;background:none;color:inherit;font:inherit;font-size:12px;cursor:pointer;padding:0 2px;opacity:.7}.tdy-mycl .tdy-ch button:hover{opacity:1}.tdy-myc .tdy-add{flex-wrap:wrap}.tdy-myc .tdy-add input{flex:1 1 220px}
.stk-hidn{margin:0 4px 10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.stk-hidn a{color:inherit;font-weight:700}
.tdy-imp.hot{border:1.5px solid #d99a1c;background:color-mix(in srgb,#d99a1c 9%,var(--card))}.tdy-imp.hot>span{color:var(--ink)}
.tdy-ch{display:inline-block;margin:2px 2px;padding:1px 9px;border-radius:999px;font-size:13px;font-weight:700;text-decoration:none;color:inherit;border:1px solid var(--line)}
.tdy-ch.z{background:color-mix(in srgb,#c4362b 14%,transparent);border-color:transparent;color:#8a2218}.tdy-ch.s,.tdy-ch.l{background:color-mix(in srgb,#d99a1c 18%,transparent);border-color:transparent;color:#8a5a00}
.tdy-qs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 14px}
.tdy-q{display:flex;flex-direction:column;gap:4px;text-align:start;font:inherit;color:inherit;border:2px solid transparent;cursor:pointer;padding:13px 15px;min-width:0;transition:border-color .15s,box-shadow .15s,transform .15s}
.tdy-q:hover{transform:translateY(-1px)}.tdy-q.on{border-color:var(--acc);box-shadow:0 6px 18px color-mix(in srgb,var(--acc) 22%,transparent)}
.tdy-q .n{display:flex;align-items:baseline;gap:6px}.tdy-q .n>b{font-size:28px;font-weight:800;line-height:1.1}.tdy-q .n small{font-size:13px;color:var(--mut)}.tdy-q .n em{white-space:nowrap;font-style:normal;margin-inline-start:auto;font-size:12px;font-weight:700;padding:1px 8px;border-radius:999px;background:color-mix(in srgb,#d99a1c 20%,transparent)}
.tdy-q>b{font-size:14.5px;line-height:1.45}.tdy-q p{margin:0;font-size:12.5px;color:var(--mut);line-height:1.5}.tdy-q p.m{color:var(--ink);font-weight:700}.tdy-q .do{margin-top:auto;padding-top:4px;font-size:12.5px;font-weight:700;color:var(--acc)}
.tdy-q.a .n>b{color:#c4362b}.tdy-q.b .n>b{color:var(--acc)}.tdy-q.c .n>b{color:#b8720f}.tdy-q.d .n>b{color:#1d8a99}
.tdy-vb{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:2px 0 8px}.tdy-vb h3{margin:0;font-size:17px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.tdy-vb .sp{flex:1}.tdy-vb .stk-seg{margin:0}.tdy-vb small{color:var(--mut);font-size:13px}
.tdy-hint{margin:0 2px 10px;font-size:13.5px;color:var(--mut)}
.tdy-p{display:inline-flex;align-items:center;gap:4px;padding:2px 10px;border-radius:999px;font-size:12.5px;font-weight:700;white-space:nowrap;background:var(--soft,#f2e9dd);color:var(--mut)}
.tdy-p.z{background:color-mix(in srgb,#c4362b 14%,transparent);color:#8a2218}.tdy-p.s{background:color-mix(in srgb,#d99a1c 20%,transparent);color:#8a5a00}.tdy-p.l{background:color-mix(in srgb,#d99a1c 10%,transparent);color:#8a5a00}
.tdy-p.g{background:color-mix(in srgb,#6f7d45 18%,transparent);color:#3f4a22}.tdy-p.x{background:color-mix(in srgb,var(--acc) 15%,transparent);color:var(--acc)}.tdy-p.im{background:color-mix(in srgb,#d99a1c 22%,transparent);color:#8a5a00}
.tdy-st{font-style:normal;font-size:12px;margin-inline-end:4px}
.tdy-dr{padding:0;margin:0 0 8px;overflow:hidden;border:1.5px solid transparent}.tdy-dr.on{border-color:var(--acc)}.tdy-dr.dn{opacity:.7}
.tdy-dr .dh{display:grid;grid-template-columns:30px minmax(0,1.1fr) minmax(0,1.7fr) 120px auto;gap:12px;align-items:center;padding:11px 14px;cursor:pointer}.tdy-dr .dh:hover{background:color-mix(in srgb,var(--acc) 5%,transparent)}
.tdy-dr .rk{width:27px;height:27px;border-radius:50%;background:var(--soft,#f2e9dd);display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:800}
.tdy-dr .nm>b{font-size:15.5px;display:block}.tdy-dr .nm small,.tdy-dr .ls small{font-size:12.5px;color:var(--mut);display:block}.tdy-chs{display:flex;gap:5px;flex-wrap:wrap}
.tdy-dr .ls>b{font-size:19px;font-weight:800;color:#c4362b;display:block;line-height:1.2}.tdy-dr .ac{display:flex;gap:8px;align-items:center;justify-content:flex-end}
.tdy-dr .ck input{width:19px;height:19px;margin:0;accent-color:var(--olive,#6f7d45);cursor:pointer}.tdy-dr .ck{display:inline-flex;padding:6px}
.tdy-det{padding:0 14px 14px;border-top:1px solid var(--line)}.tdy-t tr.im td{background:color-mix(in srgb,#d99a1c 7%,transparent)}.tdy-t td small{color:var(--mut)}
.tdy-list{padding:2px 14px}.tdy-it{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,2.4fr) auto;gap:14px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line)}.tdy-it:last-child{border:0}
.tdy-it .c{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 6px;min-width:0}.tdy-it .c a,.tdy-it .c>b{font-size:15px;font-weight:800;color:inherit;text-decoration:none}.tdy-it .c a:hover{text-decoration:underline}.tdy-it .c span{flex-basis:100%;font-size:12.5px;color:var(--mut)}
.tdy-it .why{font-size:13.5px;line-height:1.6;min-width:0}.tdy-it .why em{display:block;font-style:normal;font-size:12.5px;color:var(--mut)}.tdy-it .why em.z,.tdy-it .ls{color:#c4362b;font-weight:700}
.tdy-it .mv{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}.tdy-it .mv i{font-style:normal;font-size:12px;padding:1px 8px;border-radius:7px;background:var(--soft,#f2e9dd)}.tdy-it .mv i.z{background:color-mix(in srgb,#c4362b 13%,transparent)}.tdy-it .mv i.s{background:color-mix(in srgb,#d99a1c 18%,transparent)}
.tdy-it .a{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.tdy-impf{margin:0 0 12px}.tdy-impf ul{margin:4px 0 12px;padding-inline-start:20px;font-size:14px;line-height:1.9;color:var(--ink)}.tdy-add{display:flex;gap:8px;margin:0 0 6px}.tdy-add input{flex:1;min-width:0;height:44px;border:1px solid var(--line);border-radius:10px;background:var(--bg,#fff);color:var(--ink);padding:0 12px;font:inherit;font-size:15px}.tdy-impf small{color:var(--mut);font-size:12.5px}
.tdy-ans td.tdy-wr{white-space:normal;min-width:150px;line-height:1.6}.tdy-ans h3{margin:0 0 8px;font-size:18px}.tdy-ans .say{padding:11px 13px;border-radius:12px;background:color-mix(in srgb,var(--acc) 10%,transparent);font-size:14.5px;line-height:1.8;margin:0 0 12px}.tdy-ans .tdy-list{padding:0}
:where([data-theme=dark]) .tdy-p.z,:where([data-theme=dark]) .tdy-ch.z,:where([data-theme=dark]) .tdy-it .ls,:where([data-theme=dark]) .tdy-it .why em.z,:where([data-theme=dark]) .tdy-dr .ls>b,:where([data-theme=dark]) .tdy-hero .hv.r>b,:where([data-theme=dark]) .tdy-q.a .n>b{color:#f1a5a0}
:where([data-theme=dark]) .tdy-p.s,:where([data-theme=dark]) .tdy-p.l,:where([data-theme=dark]) .tdy-p.im,:where([data-theme=dark]) .tdy-ch.s,:where([data-theme=dark]) .tdy-ch.l,:where([data-theme=dark]) .tdy-hero .hv.o>b,:where([data-theme=dark]) .tdy-q.c .n>b{color:#f6c770}:where([data-theme=dark]) .tdy-p.g{color:#b9c68a}:where([data-theme=dark]) .tdy-q.d .n>b{color:#8bd3e0}
@media (max-width:900px){.tdy-hero,.tdy-qs{grid-template-columns:repeat(2,minmax(0,1fr))}.tdy-dr .dh{grid-template-columns:30px minmax(0,1fr) auto}.tdy-dr .dh .tdy-chs{grid-column:1/-1;grid-row:2}.tdy-dr .dh .ac{grid-column:1/-1;grid-row:3;justify-content:space-between}.tdy-it{grid-template-columns:1fr;gap:6px}.tdy-it .a{justify-content:flex-start}.tdy-vb .stk-seg{flex:1 1 100%}}
@media (max-width:480px){.tdy-hero{gap:12px}.tdy-hero .hv>b{font-size:22px}.tdy-q{padding:11px 12px}.tdy-q .n>b{font-size:23px}.tdy-q>b{font-size:13.5px}.tdy-det{padding:0 8px 12px}}
@media print{.tdy-sub,.tdy-qs,.tdy-vb,.tdy-imp,.tdy-myc{display:none!important}}
/* 🪟 (v406) اللوحة الزجاجية gz- وقسم الفروع gzb- */
.gz-wrap{position:relative;isolation:isolate;padding:2px 0 8px}
.gz-wrap::before{content:"";position:absolute;inset:-14px -10px;z-index:-1;border-radius:28px;pointer-events:none;background:radial-gradient(620px 360px at 92% 0,rgba(207,177,200,.55),transparent 70%),radial-gradient(520px 380px at 0 42%,rgba(211,220,174,.5),transparent 70%),radial-gradient(640px 420px at 62% 100%,rgba(139,211,224,.38),transparent 70%)}
:where([data-theme=dark]) .gz-wrap::before{opacity:.22}
.gz-g{background:var(--card,#fffaf3);background:color-mix(in srgb,var(--card,#fffaf3) 64%,transparent);-webkit-backdrop-filter:blur(16px) saturate(1.3);backdrop-filter:blur(16px) saturate(1.3);border:1px solid color-mix(in srgb,var(--card,#fffaf3) 85%,transparent);box-shadow:0 10px 28px rgba(61,43,64,.08),inset 0 1px 0 rgba(255,250,243,.55);border-radius:20px}
:where([data-theme=dark]) .gz-g{box-shadow:0 10px 28px rgba(20,16,21,.35),inset 0 1px 0 rgba(255,250,243,.06)}
.gz-top{padding:12px 14px;display:grid;gap:10px;margin-bottom:12px}
.gz-r1{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.gz-ttl{margin:0;font-size:18px;font-weight:800}
.gz-live{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#3f4a22;background:#e9ecd9;border-radius:999px;padding:3px 10px}
.gz-live i{width:8px;height:8px;border-radius:50%;background:#6f7d45;animation:gzp 1.6s ease-in-out infinite}
.gz-live.gz-off{color:var(--mut,#74687a);background:var(--soft,#f6eee3)}.gz-live.gz-off i{background:var(--mut,#74687a);animation:none}
:where([data-theme=dark]) .gz-live{background:#262a1b;color:#b9c68a}
@keyframes gzp{50%{opacity:.25}}
.gz-ask{display:flex;gap:8px;align-items:center}
.gz-ask input{flex:1;min-width:0;font:inherit;font-size:15px;padding:10px 14px;border-radius:14px;border:1.5px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);color:var(--ink,#2a1d2c)}
.gz-ask input:focus{border-color:var(--acc,#8a5a83);outline:0}
.gz-flt{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.gz-flt label{display:inline-flex;align-items:center;gap:6px;margin:0;font-size:13px;color:var(--mut,#74687a);background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:999px;padding:3px 6px 3px 10px}
.gz-flt select,.gz-flt input{font:inherit;font-size:13px;border:0;background:transparent;color:var(--ink,#2a1d2c);padding:4px 2px;max-width:170px}
.gz-flt input{width:110px}
.gz-chip{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:13px;font-weight:600;background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:999px;padding:4px 12px;cursor:pointer;color:var(--ink,#2a1d2c)}
.gz-chip a{color:inherit;text-decoration:none}.gz-chip button{border:0;background:transparent;color:var(--mut,#74687a);cursor:pointer;padding:0 2px;font:inherit}
.gz-chip.gz-on{background:var(--acc,#8a5a83);border-color:var(--acc,#8a5a83);color:#fffaf3}.gz-chip.gz-on button{color:#fffaf3}
.gz-chip.gz-chid{background:#fdecea;border-color:#f1a5a0;color:#8a2218}
:where([data-theme=dark]) .gz-chip.gz-chid{background:#40191a;border-color:#8a2218;color:#f1a5a0}
.gz-chip.gz-add{border-style:dashed}
.gz-sv{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.gz-sv>small{color:var(--mut,#74687a)}
.gz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;grid-auto-flow:row dense;align-items:stretch}
.gz-c{position:relative;padding:12px 14px 14px;min-width:0;animation:gzin .45s cubic-bezier(.16,1,.3,1) both;transition:box-shadow .2s,opacity .2s,transform .2s}
.gz-c.gz-w2{grid-column:span 2}.gz-c.gz-h2{grid-row:span 2}
.gz-c.gz-drag{opacity:.4;transform:scale(.98)}
.gz-c.gz-over{box-shadow:0 0 0 3px var(--acc,#8a5a83),0 10px 28px rgba(61,43,64,.16)}
@keyframes gzin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.gz-h{display:flex;align-items:center;gap:6px;margin:0 0 6px}
.gz-grip{cursor:grab;color:var(--mut,#74687a);font-size:18px;line-height:1;user-select:none;-webkit-user-select:none;padding:2px 4px;border-radius:8px}
.gz-grip:hover{background:var(--soft,#f6eee3)}
.gz-tt{flex:1;min-width:0;font-size:15px;font-weight:800;color:var(--ink,#2a1d2c);text-decoration:none}
.gz-tt i{font-style:normal;font-size:12px;color:var(--acc,#8a5a83);opacity:.55;transition:opacity .2s}
.gz-tt:hover{color:var(--acc,#8a5a83)}.gz-tt:hover i{opacity:1}
.gz-mv{display:none;gap:2px}.gz-mv button,.gz-x{border:0;background:transparent;color:var(--mut,#74687a);cursor:pointer;font:inherit;font-size:13px;border-radius:8px;padding:2px 6px}
.gz-x:hover{background:#fdecea;color:#c4362b}
.gz-big{margin:2px 0 4px;line-height:1.15}.gz-big>b{font-size:30px;font-weight:800}.gz-big small{font-size:13px;font-weight:600;color:var(--mut,#74687a)}
.gz-big.gzt-r>b,.gz-pc.gzt-r{color:#c4362b}.gz-big.gzt-w>b,.gz-pc.gzt-w{color:#b8720f}.gz-big.gzt-o>b,.gz-pc.gzt-o{color:#6f7d45}.gz-big.gzt-t>b{color:#1d8a99}
:where([data-theme=dark]) .gz-big.gzt-r>b,:where([data-theme=dark]) .gz-pc.gzt-r{color:#f1a5a0}:where([data-theme=dark]) .gz-big.gzt-w>b,:where([data-theme=dark]) .gz-pc.gzt-w{color:#f6c770}:where([data-theme=dark]) .gz-big.gzt-o>b,:where([data-theme=dark]) .gz-pc.gzt-o{color:#b9c68a}:where([data-theme=dark]) .gz-big.gzt-t>b{color:#8bd3e0}
.gz-p{margin:0 0 6px;color:var(--mut,#74687a);font-size:13px}.gz-p b{color:var(--ink,#2a1d2c)}
.gz-ok{margin:6px 0;color:#6f7d45;font-weight:700;font-size:13px}
.gz-act{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.gz-tr{height:8px;border-radius:99px;background:var(--soft,#f6eee3);overflow:hidden}.gz-tr i{display:block;height:100%;border-radius:99px;background:#6f7d45}.gz-tr i.gzt-w{background:#d99a1c}.gz-tr i.gzt-r{background:#c4362b}
.gz-nl{display:grid;gap:6px;margin-top:6px}
.gz-n{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) auto;gap:10px;align-items:center;background:color-mix(in srgb,var(--card,#fffaf3) 70%,transparent);border:1px solid var(--line,#e3d5c3);border-radius:14px;padding:7px 10px;cursor:pointer;transition:border-color .15s,transform .15s}
.gz-n:hover{border-color:var(--acc,#8a5a83);transform:translateX(-2px)}
.gz-nn b{font-size:14px}.gz-nn small{display:block;color:var(--mut,#74687a);font-size:12px}
.gz-bar{height:8px;border-radius:99px;background:var(--soft,#f6eee3);overflow:hidden}.gz-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#c4362b,#d99a1c)}.gz-bar i.gz-gg{background:linear-gradient(90deg,#8a5a83,#cfb1c8)}
.gz-st{font-size:11px;font-weight:700;border-radius:99px;padding:2px 8px;background:var(--soft,#f6eee3);color:var(--mut,#74687a);white-space:nowrap}.gz-st.gz-stok{background:#e9ecd9;color:#3f4a22}
.gz-t{width:100%;border-collapse:collapse;font-size:13px;margin-top:4px}.gz-t td{padding:5px 4px;border-bottom:1px solid var(--line,#e3d5c3)}.gz-t td.gz-tn{text-align:end;white-space:nowrap}.gz-t small{color:var(--mut,#74687a)}
.gz-code{direction:ltr;unicode-bidi:isolate;font-weight:700;color:inherit}
.gz-bl{display:grid;gap:6px}.gz-bi{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto auto;gap:8px;align-items:center;font-size:13px}.gz-bi .gz-m{min-width:22px;text-align:center}.gz-bi small{color:var(--mut,#74687a)}
.gz-bg{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}
.gz-bb{display:grid;gap:2px;padding:8px 10px;border-radius:14px;border:1px solid var(--line,#e3d5c3);background:color-mix(in srgb,var(--card,#fffaf3) 70%,transparent);cursor:pointer;min-width:0}
.gz-bb:hover{border-color:var(--acc,#8a5a83)}.gz-bb b{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gz-bb small{color:var(--mut,#74687a);font-size:11px}
.gz-pc{font-size:20px;font-weight:800}
.gz-tray{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px;color:var(--mut,#74687a)}
.gzb-top{padding:12px 14px;margin-bottom:12px;display:grid;gap:12px}
.gzb-ks{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.gzb-k{padding:10px 12px;border-radius:16px;background:color-mix(in srgb,var(--card,#fffaf3) 70%,transparent);border:1px solid var(--line,#e3d5c3)}.gzb-k b{display:block;font-size:24px;font-weight:800}.gzb-k span{font-size:12px;color:var(--mut,#74687a)}
.gzb-k.gzt-r b{color:#c4362b}.gzb-k.gzt-w b{color:#b8720f}.gzb-k.gzt-o b{color:#6f7d45}
:where([data-theme=dark]) .gzb-k.gzt-r b{color:#f1a5a0}:where([data-theme=dark]) .gzb-k.gzt-w b{color:#f6c770}:where([data-theme=dark]) .gzb-k.gzt-o b{color:#b9c68a}
.gzb-ctl{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.gzb-ctl .stk-seg{margin:0}
.gzb-ctl label{display:grid;gap:2px;font-size:12px;color:var(--mut,#74687a);margin:0}.gzb-ctl select,.gzb-ctl input{font:inherit;font-size:13px;padding:6px 10px;border-radius:10px;border:1px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);color:var(--ink,#2a1d2c)}
.gzb-l{padding:6px}
.gzb-r{display:grid;grid-template-columns:34px minmax(0,1.6fr) minmax(0,1.3fr) repeat(5,minmax(0,.8fr)) 18px;gap:10px;align-items:center;padding:9px 10px;border-radius:14px;cursor:pointer;transition:background .15s;border-inline-start:4px solid transparent}
.gzb-r+.gzb-r{margin-top:2px}
.gzb-r:not(.gzb-hh):hover{background:color-mix(in srgb,var(--acc,#8a5a83) 9%,transparent)}
.gzb-r.gzb-bad{border-inline-start-color:#c4362b}.gzb-r.gzb-warn{border-inline-start-color:#d99a1c}.gzb-r.gzb-good{border-inline-start-color:#a4b46e}
.gzb-r.gzb-hh{cursor:default;font-size:12px;font-weight:700;color:var(--mut,#74687a);padding-block:4px}
.gzb-r .gzb-rk{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:var(--soft,#f6eee3)}
.gzb-r.gzb-hh .gzb-rk{background:transparent}
.gzb-r .gzb-nm b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gzb-s{font-size:11px;font-weight:700;color:var(--mut,#74687a)}.gzb-s.gzb-bad{color:#c4362b}.gzb-s.gzb-warn{color:#b8720f}.gzb-s.gzb-good{color:#6f7d45}
.gzb-r .gzb-av{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center}.gzb-r .gzb-av b{font-size:14px}
.gzb-r .gzb-n{text-align:center}.gzb-r .gzb-n b{display:block;font-size:14px}.gzb-r .gzb-n small{display:none}.gzb-r .gzb-n.gzb-z b{color:#c4362b}
:where([data-theme=dark]) .gzb-r .gzb-n.gzb-z b{color:#f1a5a0}
.gzb-r .gzb-go{color:var(--mut,#74687a);font-size:18px}
.gzb-ph{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.gzb-ph h2{margin:0;font-size:22px}.gzb-ph small{color:var(--mut,#74687a)}
.gzb-ph .gzb-s{font-size:12px;padding:3px 10px;border-radius:99px;background:var(--soft,#f6eee3)}
@media (max-width:820px){.gzb-r{display:flex;flex-wrap:wrap;gap:6px 12px}.gzb-r.gzb-hh{display:none}.gzb-r .gzb-nm{flex:1 1 0;min-width:0}.gzb-r .gzb-av{flex:1 1 100%;order:3}.gzb-r .gzb-n{flex:1 1 28%;order:4;text-align:start}.gzb-r .gzb-n b{display:inline}.gzb-r .gzb-n small{display:inline;font-size:11px;color:var(--mut,#74687a);margin-inline-start:3px}.gzb-r .gzb-go{display:none}}
@media (max-width:620px){.gz-grid{grid-template-columns:minmax(0,1fr)}.gz-c.gz-w2{grid-column:auto}.gz-c.gz-h2{grid-row:auto}.gz-grip{display:none}.gz-mv{display:inline-flex}.gz-g{-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}.gz-n{grid-template-columns:minmax(0,1fr) auto}.gz-n .gz-bar{display:none}.gz-flt label{flex:1 1 140px}.gz-flt select,.gz-flt input{max-width:none;width:100%}}
@media print{.gz-wrap::before,.gz-grip,.gz-x,.gz-mv,.gz-tray,.gz-ask,.gz-flt,.gz-sv{display:none!important}.gz-g{backdrop-filter:none;-webkit-backdrop-filter:none;background:#fff;box-shadow:none}}
/* (v407) 📑 «التقارير»: كل الكلاسات تبدأ بـ rp- (والطباعة #pa.stkrp) */.rp-wrap{display:grid;gap:12px}.rp-wrap>.gz-top{margin:0}.rp-subj{display:flex;gap:8px;flex-wrap:wrap}.rp-subj button,.rp-subj .rp-off{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:14px;font-weight:800;padding:8px 14px;border-radius:14px;cursor:pointer;color:var(--ink,#2a1d2c);background:color-mix(in srgb,var(--card,#fffaf3) 70%,transparent);border:1px solid var(--line,#e3d5c3)}.rp-subj small{font-size:11px;font-weight:600;color:var(--mut,#74687a)}.rp-subj button.rp-on{background:var(--ink,#2a1d2c);border-color:var(--ink,#2a1d2c);color:var(--card,#fffaf3)}.rp-subj button.rp-on small{color:var(--line,#e3d5c3)}.rp-subj .rp-off{opacity:.55;cursor:default}.rp-wt{font-size:10px!important;font-weight:700!important;color:#8a5a00!important;background:#fff1d6;border-radius:99px;padding:1px 7px}.rp-rdy{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.rp-rdy>small{font-size:12px;font-weight:700;color:var(--mut,#74687a)}.rp-rdy .rp-myl{margin-inline-start:8px}.rp-my{border-style:dashed}.rp-flt{padding:12px 14px;display:grid;gap:10px}.rp-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.rp-r2{border-top:1px solid var(--line,#e3d5c3);padding-top:10px}.rp-l{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--mut,#74687a)}.rp-l select,.rp-l input,.rp-r2 select{font:inherit;font-size:13px;font-weight:600;color:var(--ink,#2a1d2c);background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:10px;padding:5px 8px;max-width:220px}.rp-l input[type=search]{width:170px}.rp-lb{font-size:12px;font-weight:700;color:var(--mut,#74687a)}.rp-pr{display:inline-flex;align-items:center;gap:6px}.rp-seg{display:inline-flex;background:var(--soft,#f6eee3);border-radius:12px;padding:3px}.rp-seg button{font:inherit;font-size:13px;font-weight:700;border:0;background:transparent;color:var(--mut,#74687a);padding:4px 12px;border-radius:9px;cursor:pointer}.rp-seg button.rp-on{background:var(--card,#fffaf3);color:var(--ink,#2a1d2c);box-shadow:0 1px 3px rgba(61,43,64,.15)}.rp-pan{border:1px solid var(--line,#e3d5c3);border-radius:14px;padding:10px;background:var(--card,#fffaf3)}.rp-pnh{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.rp-stl{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:4px;max-height:260px;overflow:auto}.rp-stl label{display:flex;align-items:center;gap:6px;font-size:13px;padding:4px 6px;border-radius:8px;cursor:pointer}.rp-stl label:hover{background:var(--soft,#f6eee3)}.rp-stl input{accent-color:#8a5a83;width:16px;height:16px}.rp-kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}.rp-k{padding:12px 16px;min-width:0}.rp-k small{display:block;font-size:12px;color:var(--mut,#74687a);font-weight:700}.rp-k b{display:block;font-size:24px;font-weight:800;line-height:1.3;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rp-k i{font-style:normal;font-size:12px;font-weight:700}.rp-up{color:#6f7d45}.rp-dn{color:#c4362b}.rp-mu{color:var(--mut,#74687a);font-style:normal}td.rp-up,td.rp-dn{font-weight:700}.rp-mid{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:12px}.rp-cd2{padding:14px 16px;min-width:0}.rp-cd2 h3{margin:0 0 2px;font-size:15px;font-weight:800}.rp-cd2>p{margin:0;color:var(--mut,#74687a);font-size:12px}.rp-ch{display:flex;gap:4px;align-items:flex-end;height:170px;margin-top:12px;overflow-x:auto;padding-bottom:2px}.rp-dy{flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end;min-width:12px}.rp-p{display:flex;gap:2px;align-items:flex-end;height:140px;width:100%;justify-content:center}.rp-p i{display:block;width:42%;max-width:14px;border-radius:5px 5px 2px 2px;min-height:2px}i.rp-a{background:linear-gradient(180deg,#8a5a83,#5f3a59)}i.rp-c{background:#cfb1c8}.rp-dy span{font-size:10px;color:var(--mut,#74687a);font-weight:700;white-space:nowrap}.rp-lg{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--mut,#74687a);font-weight:700;margin-top:6px}.rp-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;vertical-align:middle;margin-inline-end:4px}.rp-hb{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,2fr) auto;gap:8px;align-items:center;font-size:13px;margin-top:8px}.rp-hb span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:ltr;text-align:end}.rp-hb i{display:block;height:9px;border-radius:99px;background:linear-gradient(90deg,#8a5a83,#cfb1c8)}.rp-ins{display:grid;gap:8px;margin-top:10px}.rp-in{display:flex;gap:10px;align-items:flex-start;background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:14px;padding:8px 10px;font-size:13px;line-height:1.6}.rp-in em{font-style:normal;font-size:16px}.rp-in i{font-style:normal;font-weight:700}.rp-cd{color:inherit;font-weight:800}.rp-nm{color:var(--mut,#74687a);font-weight:600}.rp-tbx{padding:0;position:relative;min-width:0}.rp-tbh{display:flex;align-items:center;gap:8px;padding:12px 16px;flex-wrap:wrap}.rp-tbh h3{margin:0;font-size:15px;font-weight:800}.rp-tbh small{color:var(--mut,#74687a);font-size:12px}.rp-find{font:inherit;font-size:13px;border:1px solid var(--line,#e3d5c3);border-radius:10px;padding:5px 10px;background:var(--card,#fffaf3);color:var(--ink,#2a1d2c);width:180px}.rp-tw2{overflow-x:auto}.rp-t{width:100%;border-collapse:collapse;font-size:13.5px}.rp-t th{font-size:12px;color:var(--mut,#74687a);font-weight:800;text-align:start;padding:9px 12px;border-bottom:2px solid #cfb1c8;white-space:nowrap}.rp-t th a{color:inherit;text-decoration:none}.rp-t th.rp-so a{color:var(--acc,#8a5a83)}.rp-t th.n,.rp-t td.n{text-align:end}.rp-t td{padding:8px 12px;border-bottom:1px solid var(--line,#e3d5c3);white-space:nowrap;font-variant-numeric:tabular-nums}.rp-t tbody tr:hover td{background:color-mix(in srgb,var(--soft,#f6eee3) 70%,transparent)}.rp-t tr.rp-cl,.rp-t tr.rp-ex{cursor:pointer}.rp-t td.rp-g1{font-weight:700;white-space:normal;min-width:120px}.rp-tw{display:inline-block;width:14px;color:var(--acc,#8a5a83)}.rp-t tr.rp-sub td{background:color-mix(in srgb,var(--soft,#f6eee3) 60%,transparent);font-size:13px}.rp-t tr.rp-sub td:first-child{padding-inline-start:34px}.rp-t tfoot td{font-weight:800;background:var(--soft,#f6eee3);border-top:2px solid #cfb1c8}.rp-bar{display:inline-block;height:7px;border-radius:99px;background:linear-gradient(90deg,#8a5a83,#cfb1c8);vertical-align:middle;margin-inline-end:8px}.rp-menu{position:absolute;top:52px;inset-inline-end:16px;width:290px;padding:12px;z-index:5;background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:18px;box-shadow:0 22px 50px -18px rgba(42,29,44,.5)}.rp-menu h4{margin:0 4px 8px;font-size:13px;font-weight:800}.rp-mi{display:flex;align-items:center;gap:4px;padding:3px 6px;border-radius:9px;font-size:13px}.rp-mi:hover{background:var(--soft,#f6eee3)}.rp-mi label{flex:1;display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:600}.rp-mi input{accent-color:#8a5a83;width:16px;height:16px}.rp-mi.rp-drg{opacity:.4}.rp-mv button{border:0;background:transparent;color:var(--mut,#74687a);cursor:pointer;font-size:11px;padding:2px 4px}.rp-mv button:disabled{opacity:.3;cursor:default}.rp-dr{color:var(--mut,#74687a);cursor:grab;user-select:none;-webkit-user-select:none}.rp-mft{display:flex;gap:6px;border-top:1px solid var(--line,#e3d5c3);margin-top:8px;padding-top:8px}:where([data-theme=dark]) .rp-wt{background:#3a2a08;color:#f6c770!important}:where([data-theme=dark]) .rp-up{color:#b9c68a}:where([data-theme=dark]) .rp-dn{color:#ec8070}:where([data-theme=dark]) i.rp-c{background:#5f3a59}:where([data-theme=dark]) i.rp-a{background:linear-gradient(180deg,#cfb1c8,#b48aab)}@media (max-width:720px){.rp-dy{flex:0 0 34px;min-width:34px}.rp-dy span{font-size:9px}.rp-subj,.rp-rdy{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}.rp-subj>*,.rp-rdy>*{flex:0 0 auto}.rp-r2 .rp-pr{width:100%}.rp-r2 select{flex:1;max-width:none}.rp-l{flex:1 1 100%}.rp-l select,.rp-l input{flex:1;max-width:none}.rp-mid{grid-template-columns:minmax(0,1fr)}.rp-kp{grid-template-columns:repeat(2,minmax(0,1fr))}.rp-k b{font-size:20px}.rp-l input[type=search]{width:130px}.rp-find{width:100%;order:9}.rp-menu{position:fixed;inset:auto 8px 8px 8px;width:auto;max-height:70vh;overflow:auto}.rp-dr{display:none}.rp-t{font-size:12.5px}.rp-t td,.rp-t th{padding:7px 8px}.rp-subj button,.rp-subj .rp-off{padding:6px 10px;font-size:13px}.rp-subj small{display:none}}@media print{#pa.stkrp{font-size:10pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}#pa.stkrp *{-webkit-print-color-adjust:exact;print-color-adjust:exact}#pa.stkrp .rph{display:flex;align-items:center;gap:5mm;background:#5f3a59;color:#fffaf3;border-radius:4mm;padding:4mm 6mm}#pa.stkrp .rph img{width:15mm;height:15mm;border-radius:3mm;background:#fffaf3}#pa.stkrp .rpco{flex:1;display:flex;flex-direction:column}#pa.stkrp .rpco b{font-size:14pt}#pa.stkrp .rpco small,#pa.stkrp .rptt small{opacity:.85;font-size:9pt}#pa.stkrp .rptt{display:flex;flex-direction:column;align-items:flex-end}#pa.stkrp .rptt b{font-size:13pt}#pa.stkrp .rpbar{height:1.6mm;background:linear-gradient(90deg,#d3dcae,#8bd3e0);border-radius:1mm;margin:1.8mm 0 4mm}#pa.stkrp .rppm{display:flex;gap:2mm;flex-wrap:wrap;margin:0 0 4mm}#pa.stkrp .rppm span{border:1px solid #e3c8dd;border-radius:99px;padding:.8mm 3mm;font-size:8.5pt}#pa.stkrp .rppk{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin:0 0 4mm}#pa.stkrp .rppk div{border:1px solid #e3c8dd;border-radius:3mm;padding:2.5mm 3mm}#pa.stkrp .rppk small{display:block;color:#74687a;font-size:8.5pt}#pa.stkrp .rppk b{font-size:13pt}#pa.stkrp .rppt{width:100%;border-collapse:collapse;font-size:9pt}#pa.stkrp .rppt th{background:#f3edf1;border-bottom:1.5px solid #8a5a83;color:#5f3a59;padding:5px 7px;text-align:start}#pa.stkrp .rppt td{padding:5px 7px;border-bottom:1px solid #ebe0d1}#pa.stkrp .rppt td.n{text-align:end}#pa.stkrp .rppt tbody tr:nth-child(even) td{background:#fffaf3}#pa.stkrp .rppt tr.rps td{color:#5f3a59;font-size:8.5pt}#pa.stkrp .rppt tr.rps td:first-child{padding-inline-start:6mm}#pa.stkrp .rppt tfoot td{font-weight:800;background:#f2e5ee;border-top:1.5px solid #8a5a83}#pa.stkrp thead{display:table-header-group}#pa.stkrp tr{break-inside:avoid}#pa.stkrp .rpin{border:1px solid #e3c8dd;border-radius:3mm;padding:2mm 4mm;margin-top:4mm;break-inside:avoid}#pa.stkrp .rpin ul{margin:1mm 0 0;padding-inline-start:5mm}#pa.stkrp .rpin li{font-size:9pt;line-height:1.6}#pa.stkrp .rpf{display:flex;justify-content:space-between;color:#74687a;font-size:8.5pt;border-top:1px solid #e3c8dd;margin-top:6mm;padding-top:2mm}}@media print{.rp-wrap .rp-menu,.rp-wrap .rp-pan{display:none!important}}/* (v408) «التقارير» أبسط: كروت التقارير الجاهزة بشرحها، جملة التقرير، خطوات التعديل، أول رقم بارز */.rp-hint{margin:-4px 0 0;font-size:13px;color:var(--mut,#74687a)}.rp-qs{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}.rp-q{display:grid;grid-template-columns:40px minmax(0,1fr);column-gap:10px;row-gap:2px;align-items:center;text-align:start;font:inherit;color:var(--ink,#2a1d2c);background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:16px;padding:10px 12px;cursor:pointer;transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}.rp-q em{grid-row:1/3;font-style:normal;font-size:19px;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--soft,#f6eee3);transition:background .18s ease}.rp-q b{font-size:14px;font-weight:800;line-height:1.35}.rp-q small{font-size:12px;line-height:1.5;color:var(--mut,#74687a)}.rp-q:hover{transform:translateY(-2px);border-color:#cfb1c8;box-shadow:0 10px 22px -14px rgba(42,29,44,.45)}.rp-q.rp-on{border-color:#8a5a83;background:color-mix(in srgb,#8a5a83 9%,var(--card,#fffaf3));box-shadow:inset 0 0 0 1px #8a5a83}.rp-q.rp-on em{background:linear-gradient(135deg,#8a5a83,#5f3a59)}.rp-sen{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.rp-sl{font-size:13px;font-weight:800;color:var(--mut,#74687a);margin-inline-end:2px}.rp-sc{display:inline-flex;align-items:center;gap:5px;font:inherit;font-size:13.5px;font-weight:700;color:var(--ink,#2a1d2c);background:var(--soft,#f6eee3);border:1px solid transparent;border-radius:99px;padding:6px 12px;cursor:pointer;transition:border-color .15s ease,background .15s ease}.rp-sc i{font-style:normal}.rp-sc u{text-decoration:none;font-size:10px;color:var(--mut,#74687a);margin-inline-start:2px}.rp-sc:hover{border-color:#cfb1c8;background:var(--card,#fffaf3)}.rp-sc.rp-son{background:var(--ink,#2a1d2c);color:var(--card,#fffaf3)}.rp-sc.rp-son u{color:var(--line,#e3d5c3)}.rp-sc.rp-sf{background:color-mix(in srgb,#8a5a83 14%,var(--card,#fffaf3));border-color:#cfb1c8}.rp-sc.rp-soff{color:var(--mut,#74687a)}.rp-sc bdi{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rp-ed{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;border-top:1px solid var(--line,#e3d5c3);padding-top:12px;animation:rpIn .22s ease}@keyframes rpIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}.rp-stp{display:flex;gap:10px;align-items:flex-start;background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:16px;padding:12px;min-width:0;transition:box-shadow .3s ease,border-color .3s ease}.rp-stp.rp-fl{border-color:#8a5a83;box-shadow:0 0 0 3px color-mix(in srgb,#8a5a83 22%,transparent)}.rp-n{flex:0 0 26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:800;color:#fffaf3;background:linear-gradient(135deg,#8a5a83,#5f3a59)}.rp-sb{flex:1;min-width:0;display:grid;gap:8px}.rp-sh{font-size:14px;font-weight:800}.rp-stp .rp-r2{border:0;padding:0}.rp-edf{grid-column:1/-1;display:flex;gap:8px;align-items:center}.rp-nts{display:grid;gap:6px}.rp-nts .stk-rep{margin:0;padding:6px 12px;font-size:12.5px;border-radius:12px}.rp-acts{display:inline-flex;gap:6px;flex-wrap:wrap}.rp-k.rp-k1{background:linear-gradient(135deg,#8a5a83,#5f3a59)!important;color:#fffaf3;border-color:transparent!important}.rp-k1 small,.rp-k1 .rp-mu{color:#e3d5c3}.rp-k1 .rp-up{color:#b9c68a}.rp-k1 .rp-dn{color:#ec8070}@media (max-width:720px){.rp-qs{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(230px,78%);overflow-x:auto;scrollbar-width:none;padding-bottom:4px}.rp-ed{grid-template-columns:minmax(0,1fr)}.rp-sc{font-size:13px;padding:6px 10px}.rp-acts{width:100%}.rp-acts .bt{flex:1}}@media (prefers-reduced-motion:reduce){.rp-q,.rp-ed{transition:none;animation:none}.rp-q:hover{transform:none}}@media print{.rp-qs,.rp-sen,.rp-ed,.rp-hint{display:none!important}}.slp-cr{cursor:pointer}.slp-cr:hover td{background:rgba(138,90,131,.08)}.slp-cr:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:-2px}.slp-ar::before{content:"←"}:where([dir=ltr]) .slp-ar::before{content:"→"}.slp-ft{white-space:normal;font-size:12px}.slp-late{color:#c4362b;font-weight:700}:where([data-theme=dark]) .slp-late{color:#f1a5a0}tr.slp-d>td{padding:0 6px 10px;background:rgba(138,90,131,.05)}tr.slp-d .stk-t{margin:0}/* 🚨 (v418) التنبيهات العاجلة: sal- */.sal-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}.sal-c{display:grid;gap:8px;align-content:start}.sal-h{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap}.sal-h b{font-size:15px;font-weight:800}.sal-d{margin:0;font-size:13.5px;line-height:1.7}.sal-cs{display:flex;gap:5px;flex-wrap:wrap}.sal-cs span{font-size:12px;font-weight:700;background:var(--soft,#f6eee3);border-radius:99px;padding:2px 9px}.sal-bg{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:4px;max-height:240px;overflow:auto;border:1px solid var(--line,#e3d5c3);border-radius:12px;padding:6px}.sal-ck{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--ink,#2a1d2c);padding:4px 6px;border-radius:8px;cursor:pointer}.sal-ck:hover{background:var(--soft,#f6eee3)}.sal-ck input{accent-color:#8a5a83;width:16px;height:16px;flex:none}.sal-bh{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.sal-bh small{color:var(--mut,#74687a);font-size:12px}.sal-vs{display:grid;gap:8px}.sal-vc{border:1px solid var(--line,#e3d5c3);border-radius:12px;padding:8px 10px;display:grid;gap:6px}.sal-vh{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px}.sal-vh b{font-size:14px}.sal-vh small{color:var(--mut,#74687a)}.sal-vr{display:flex;gap:4px 10px;align-items:center;flex-wrap:wrap}.sal-vr>em{font-style:normal;font-size:12px;font-weight:700;color:var(--mut,#74687a);min-width:52px}.sal-vr .sal-ck{padding:2px 8px;border:1px solid var(--line,#e3d5c3);border-radius:99px;font-size:12.5px}.sal-vr .sal-ck:has(input:checked){border-color:#8a5a83;background:color-mix(in srgb,#8a5a83 12%,transparent)}.sal-lvt{display:block;font-size:12px;color:var(--mut,#74687a);margin-top:2px}.sal-last{margin:0;font-size:12.5px;color:var(--mut,#74687a)}.sal-bt{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.sal-bt small{color:var(--mut,#74687a);font-size:12px}.sal-off{opacity:.6}.sal-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.sal-f h3{grid-column:1/-1;margin:0}.sal-w{grid-column:1/-1}.sal-r{display:grid;gap:5px;font-size:13px;font-weight:700;color:var(--mut,#74687a)}.sal-r small{font-weight:600}.sal-r select,.sal-r input{font:inherit;font-size:15px;font-weight:600;color:var(--ink,#2a1d2c);background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:10px;height:44px;padding:0 10px;min-width:0}.sal-lv{border:1px solid var(--line,#e3d5c3);border-radius:12px;padding:8px 12px;display:flex;gap:16px;flex-wrap:wrap;margin:0}.sal-lv legend{font-size:13px;font-weight:700;color:var(--mut,#74687a);padding:0 4px}.sal-lv label{display:flex;gap:6px;align-items:center;font-size:14px;cursor:pointer}.sal-lv input{accent-color:#8a5a83;width:17px;height:17px}@media (max-width:720px){.sal-f{grid-template-columns:minmax(0,1fr)}.sal-l{grid-template-columns:minmax(0,1fr)}}
/* (v421) 🧭 الأقسام الخمسة: الرأس الموحّد والملخّص وصفحات الأساسيات (البادئة sx-) */
.sx-top{margin:0 0 12px}
.sx-r1{display:flex;gap:8px;align-items:center}
.sx-r1 .sx-ask{flex:1;min-width:0}
.sx-ib{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:4px;height:44px;min-width:44px;padding:0 12px;border-radius:14px;border:1.5px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);color:var(--ink,#2a1d2c);font:inherit;font-size:16px;font-weight:700;cursor:pointer;transition:border-color .2s,color .2s}
.sx-ib b{font-size:13px;font-weight:800}
.sx-ib:hover,.sx-ib.on{border-color:var(--acc,#8a5a83);color:var(--acc,#8a5a83)}
.sx-ib:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.sx-flt{margin:0}
.sx-flt .gz-live{white-space:nowrap}
.sx-more{border-style:dashed;border-color:#b48aab;color:#5f3a59;font-weight:700}
.sx-age{display:flex;justify-content:flex-end}
.sx-nav{margin:0}
.sx-chips{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.sx-chips .gz-chip{min-height:34px}
.sx-st{font-size:13px;font-weight:800;color:var(--mut,#74687a);margin-inline-end:4px}
.sx-cn{display:inline-block;min-width:20px;padding:0 6px;border-radius:99px;background:color-mix(in srgb,#c4362b 14%,transparent);color:#8a2218;font-size:11.5px;font-weight:800;line-height:18px;text-align:center}
.gz-on .sx-cn{background:#fffaf3;color:#8a2218}
.sx-wrap{display:grid;gap:12px}
.sx-p4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.sx-pil{--c:#5f3a59;--s:#b48aab;position:relative;overflow:hidden;display:grid;gap:6px;align-content:start;padding:16px 16px 12px;border-radius:18px;border:1px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);cursor:pointer;transition:transform .2s,box-shadow .2s}
.sx-pil::before{content:"";position:absolute;inset:0 0 auto 0;height:4px;background:var(--c)}
.sx-pil:hover{transform:translateY(-2px);box-shadow:0 8px 22px rgba(61,43,64,.12)}
.sx-pil:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.sx-k2{--c:#1d8a99;--s:#4cc0d1}
.sx-k3{--c:#b8720f;--s:#f6c770}
.sx-k4{--c:#3d7cc9;--s:#9cc7f0}
.sx-pt{display:flex;align-items:center;gap:8px;font-weight:800;font-size:15px;color:var(--ink,#2a1d2c)}
.sx-pt i{font-style:normal;font-size:18px}
.sx-pn{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;line-height:1.1}
.sx-pn b{font-size:30px;font-weight:800;color:var(--c)}
.sx-pn small{font-size:13px;font-weight:600;color:var(--mut,#74687a)}
.sx-ps{font-size:12.5px;font-weight:600;color:var(--mut,#74687a);line-height:1.6}
.sx-ps b{color:var(--ink,#2a1d2c)}
.sx-spk{display:block;width:100%;height:34px}
.sx-spk polyline{fill:none;stroke:var(--s);stroke-width:2;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}
.sx-av{display:grid;gap:5px;font-size:12px;font-weight:600;color:var(--mut,#74687a);align-self:end}
.sx-av b{color:var(--ink,#2a1d2c)}
.sx-av .gz-tr{height:7px}
.sx-pf{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:2px;padding-top:8px;border-top:1px dashed var(--line,#e3d5c3);font-size:12.5px;font-weight:700}
.sx-go{color:var(--acc,#8a5a83);white-space:nowrap}
.sx-pf .tdy-p{max-width:100%;white-space:normal}
.sx-tools{display:flex;justify-content:flex-end;gap:8px}
.sx-ctl{display:flex;gap:10px 18px;flex-wrap:wrap;align-items:center;padding:10px 14px;border-radius:16px;border:1px solid var(--line,#e3d5c3);background:var(--card,#fffaf3)}
.sx-src{margin:0 4px}
.sx-tot{font-size:13px;font-weight:700;color:var(--mut,#74687a)}
.sx-tot b{color:var(--ink,#2a1d2c);font-size:15px}
.sx-tot small{font-weight:600}
:where([data-theme=dark]) .sx-pil.sx-k1{--c:#e3c8dd}
:where([data-theme=dark]) .sx-pil.sx-k2{--c:#8bd3e0}
:where([data-theme=dark]) .sx-pil.sx-k3{--c:#f6c770}
:where([data-theme=dark]) .sx-pil.sx-k4{--c:#9cc7f0}
:where([data-theme=dark]) .sx-more{color:#e3c8dd;border-color:#8a5a83}
:where([data-theme=dark]) .sx-cn{color:#f1a5a0}
:where([data-theme=dark]) .gz-on .sx-cn{background:#141015;color:#f1a5a0}
:where([data-theme=dark]) .sx-pil:hover{box-shadow:0 8px 22px rgba(0,0,0,.35)}
@media (max-width:980px){.sx-p4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){.stk-tabs.sx-nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.stk-tabs.sx-nav button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;height:auto;min-height:54px;padding:6px 2px;font-size:12px;line-height:1.25;white-space:nowrap;min-width:0}.sx-r1,.sx-ask{gap:6px}.sx-ask .bt{padding-inline:12px}.sx-bl{display:none}.sx-ib{height:42px;min-width:42px;padding:0 9px;border-radius:12px}.sx-pil{padding:14px 12px 10px}.sx-pn b{font-size:24px}.sx-pf{flex-direction:column;align-items:flex-start}.sx-flt .sp{display:none}.sx-flt label{flex:1 1 140px}.sx-flt select,.sx-flt input{max-width:none;width:100%}.sx-ctl{padding:10px 12px}.sx-ctl .rp-pr{flex-wrap:wrap}.sx-ctl .rp-seg{flex-wrap:wrap}}
@media (max-width:420px){.sx-p4{gap:8px}.sx-pt{font-size:14px}.sx-pn b{font-size:22px}}
@media print{.sx-top,.sx-tools,.sx-ctl{display:none!important}}
/* 🔎 (v422) رصيد الكود */
.scd-hd .scd-ttl{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.scd-hd h3{margin:0}.scd-act{display:flex;gap:6px;flex-wrap:wrap}.scd-hd h3 small{font-size:14px;color:var(--mut);font-weight:600}.scd-sum{margin:10px 0 0}.scd-cls{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.scd-pan{margin-bottom:12px}.scd-pan h3 small{font-size:13px;color:var(--mut);font-weight:600;margin-inline-start:6px}.scd-t th:first-child,.scd-t td:first-child{position:sticky;inset-inline-start:0;background:var(--card);z-index:1;white-space:nowrap}.scd-t td.scd-z{color:var(--mut);opacity:.5}.scd-t td.scd-neg{color:#c4362b}.scd-tot td{font-weight:800;border-top:2px solid var(--line)}
/* 🧭 (v423) ذيب في الرأس + ما يحتاج انتباهك + فلاتر رصيد الكود */
.sx-th,.sx-bi{flex:none;border-radius:50%;border:2px solid var(--acc,#8a5a83);background:var(--card,#fffaf3) url(theeb/theeb-01-wave.webp) 50% 8%/190% no-repeat;padding:0}
.sx-th{width:48px;height:48px;cursor:pointer;transition:transform .2s}.sx-th:hover{transform:scale(1.07)}.sx-th:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.sx-bi{display:block;width:44px;height:44px}
.sx-qs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px;color:var(--mut)}
.sx-brf{padding:14px 16px;margin:0 0 12px}.sx-bh{display:flex;gap:10px;align-items:center;margin-bottom:12px}.sx-bh h3{margin:0;font-size:17px}.sx-bh small{color:var(--mut);font-size:13px}
.sx-acs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.sx-ac{display:flex;align-items:center;gap:8px;min-width:0;padding:12px 14px;border-radius:14px;border:1px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);color:var(--ink,#2a1d2c);font:inherit;text-align:start;cursor:pointer;transition:transform .2s,border-color .2s,box-shadow .2s}
.sx-ac b{font-size:20px;font-weight:800}.sx-ac span{flex:1;min-width:0;font-size:13px;line-height:1.5}.sx-ac em{font-style:normal;color:var(--acc,#8a5a83);font-weight:800}
.sx-ac:hover{transform:translateY(-2px);border-color:var(--acc,#8a5a83);box-shadow:0 8px 22px rgba(61,43,64,.12)}.sx-ac:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}
.sx-ac.sx-ar b{color:#c4362b}
.scd-flt{margin:0 0 12px}.scd-ck{display:inline-flex;align-items:center;gap:6px;font-size:13px;cursor:pointer}
.sx-top>*{min-width:0}
@media (max-width:760px){.sx-acs{grid-template-columns:minmax(0,1fr)}.sx-th{width:40px;height:40px}.sx-qs>span{display:none}.sx-qs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.sx-qs .gz-chip{flex:none}.sx-r1{gap:6px}}
@media print{.sx-qs,.sx-th,.scd-flt{display:none!important}}
/* 🎨 (v423) الشكل الجديد لتحليل المخزون */
.sx-top.gz-g{background:none;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;padding:0;border-radius:0;gap:12px}
.sx-cmd{display:grid;gap:10px;min-width:0;padding:14px 16px;border-radius:22px;background:#3d2b40;box-shadow:0 14px 30px rgba(42,29,44,.2)}
.sx-cmd>*{min-width:0}
.sx-cmd .sx-th{width:54px;height:54px;border-color:#b48aab;background-color:#f2e5ee}
.sx-cmd .gz-ask input{height:48px;font-size:16px;border-color:transparent;background:#fffaf3;color:#2a1d2c}
.sx-cmd .gz-ask input:focus{border-color:#b48aab}
.sx-cmd .gz-ask .bt{height:48px;border:0;border-radius:14px;background:#8a5a83;color:#fffaf3;font-weight:800}
.sx-cmd .sx-ib{height:48px;background:transparent;border-color:#5f3a59;color:#f2e5ee}
.sx-cmd .sx-ib:hover,.sx-cmd .sx-ib.on{border-color:#cfb1c8;color:#fffaf3}
.sx-cmd .sx-qs{color:#cfb1c8}
.sx-cmd .sx-qs .gz-chip{background:transparent;border:1px solid #5f3a59;color:#f2e5ee}
.sx-cmd .sx-qs .gz-chip:hover{border-color:#cfb1c8;color:#fffaf3}
.stk-tabs.sx-nav{background:none;border:0;border-bottom:1px solid var(--line,#e3d5c3);border-radius:0;padding:0;gap:2px}
.stk-tabs.sx-nav button{min-height:46px;border-radius:0;border-bottom:3px solid transparent;margin-bottom:-1px;padding:0 14px;color:var(--mut,#74687a)}
.stk-tabs.sx-nav button:hover{background:none;color:var(--ink,#2a1d2c)}
.stk-tabs.sx-nav button.on,:where([data-theme=dark]) .stk-tabs.sx-nav button.on{background:none;box-shadow:none;color:var(--ink,#2a1d2c);font-weight:800;border-bottom-color:var(--acc,#8a5a83)}
.stk-tabs.sx-nav tz-g{display:none!important}
.sx-wrap.gz-wrap::before{display:none}
.sx-wrap .gz-g,.sx-brf.gz-g{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);box-shadow:0 1px 2px rgba(42,29,44,.05);border-radius:18px}
.sx-pil::before{display:none}
.sx-pil{border-radius:18px;padding:18px 18px 14px}
.sx-dir{margin:18px 0 6px}.sx-dir h3{margin:0 0 12px;font-size:17px}
.sx-dg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 22px}
.sx-dc{display:grid;gap:2px;align-content:start;min-width:0}
.sx-dc h4{margin:0 0 6px;padding-bottom:8px;border-bottom:2px solid var(--acc,#8a5a83);font-size:15px;font-weight:800;display:flex;align-items:center;gap:6px}.sx-dc h4 i{font-style:normal}
.sx-dc button{display:grid;gap:1px;text-align:start;padding:8px 8px;border:0;border-radius:10px;background:none;color:var(--ink,#2a1d2c);font:inherit;cursor:pointer;min-width:0}
.sx-dc button b{font-size:14px;font-weight:700}.sx-dc button small{font-size:12px;color:var(--mut,#74687a);line-height:1.5}
.sx-dc button:hover{background:var(--soft,#f2e9dd)}.sx-dc button:hover b{color:var(--acc,#8a5a83)}.sx-dc button:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:1px}
.stk-t th{border-bottom:1px solid var(--line,#e3d5c3);padding:11px 12px}.stk-t td{padding:10px 12px}
.rp-t th{border-bottom:1px solid var(--line,#e3d5c3);padding:11px 12px;font-size:13px}.rp-t td{padding:10px 12px}
@media (max-width:1100px){.sx-dg{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){.sx-cmd{padding:12px;border-radius:18px}.sx-cmd .sx-th{width:44px;height:44px}.sx-cmd .gz-ask input,.sx-cmd .gz-ask .bt,.sx-cmd .sx-ib{height:44px}.stk-tabs.sx-nav{border-bottom:0}.stk-tabs.sx-nav button{border-bottom-width:2px;margin:0;padding:6px 2px}.sx-dg{gap:14px 12px}}
@media print{.sx-cmd,.sx-dir{display:none!important}}
/* 🧭 (v426) الثوب الجديد، المرحلة 1: مسار اليوم + صباح الخير + نواقص الفروع */
.dyp-path{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) auto;background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:18px;padding:5px;align-items:stretch;gap:0;min-width:0}
.dyp-st{border:0;background:none;font:inherit;color:var(--ink,#2a1d2c);cursor:pointer;text-align:start;padding:9px 12px;border-radius:14px;display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:10px;align-items:center;min-width:0;height:auto}
.dyp-n{grid-row:span 2;width:28px;height:28px;border-radius:50%;border:1.5px solid var(--line,#e3d5c3);display:grid;place-items:center;font-weight:800;font-size:13px;color:var(--mut,#74687a)}
.dyp-st>b{font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dyp-st small{color:var(--mut,#74687a);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dyp-st small b{font-weight:700}
.dyp-st:hover{background:var(--soft,#f6eee3)}
.dyp-st.on,.dyp-st.on:hover{background:#3d2b40;color:#fffaf3}.dyp-st.on .dyp-n{background:#fffaf3;color:#3d2b40;border-color:#fffaf3}.dyp-st.on small{color:#cfb1c8}
.dyp-side{display:flex;gap:6px;align-items:center;padding-inline-start:8px;margin-inline-start:4px;border-inline-start:1px solid var(--line,#e3d5c3)}
.dyp-side button{font:inherit;font-weight:700;cursor:pointer;border:1px solid var(--line,#e3d5c3);background:var(--soft,#f6eee3);color:var(--ink,#2a1d2c);border-radius:11px;padding:8px 13px;white-space:nowrap;height:auto}
.dyp-side button.on{background:#3d2b40;color:#fffaf3;border-color:#3d2b40}
:where([data-theme=dark]) .dyp-st.on,:where([data-theme=dark]) .dyp-side button.on{background:#5f3a59;border-color:#5f3a59}
.dyp-w{display:grid;gap:14px}.dyp-w>*{min-width:0}
.dyp-hello h3{margin:0;font-size:22px;font-weight:800;line-height:1.35}.dyp-hello p{margin:2px 0 0;color:var(--mut,#74687a)}
.dyp-big{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:18px;overflow:hidden}
.dyp-bg{border:0;border-radius:0;background:none;font:inherit;color:var(--ink,#2a1d2c);cursor:pointer;text-align:start;padding:20px 22px;display:grid;gap:2px;align-content:start;border-inline-start:1px solid var(--line,#e3d5c3);min-width:0;height:auto}
.dyp-bg:first-child{border-inline-start:0}.dyp-bg:hover{background:var(--soft,#f6eee3)}
.dyp-v{font-size:54px;font-weight:800;line-height:1.05;font-variant-numeric:tabular-nums}
.dyp-bg.r .dyp-v{color:#c4362b}.dyp-bg.y .dyp-v{color:#b8720f}.dyp-bg.p .dyp-v{color:#5f3a59}
:where([data-theme=dark]) .dyp-bg.r .dyp-v{color:#f1a5a0}:where([data-theme=dark]) .dyp-bg.y .dyp-v{color:#f6c770}:where([data-theme=dark]) .dyp-bg.p .dyp-v{color:#cfb1c8}
.dyp-l{font-weight:800;font-size:16px}.dyp-d{color:var(--mut,#74687a);font-size:13px}.dyp-a{margin-top:8px;font-weight:800;color:var(--acc,#8a5a83);font-size:13.5px}
.dyp-two{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px}.dyp-two>*{min-width:0}
.dyp-c{background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:18px;padding:16px 18px;min-width:0}
.dyp-c h3{margin:0 0 6px;font-size:16px;font-weight:800}
.dyp-li{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line,#e3d5c3)}.dyp-c h3+.dyp-li{border-top:0}
.dyp-li>span:first-child{flex:1;min-width:0}.dyp-li small{display:block;color:var(--mut,#74687a);font-size:12.5px}.dyp-li a{color:inherit}
.dyp-flt{margin:0}.dyp-flt select:disabled{opacity:.55}
.dyp-sh{display:grid;grid-template-columns:260px minmax(0,1fr);gap:14px;align-items:start}.dyp-sh>*{min-width:0}
.dyp-brs{padding:6px;display:grid;gap:2px}
.dyp-br{border:0;background:none;font:inherit;color:var(--ink,#2a1d2c);cursor:pointer;border-radius:11px;padding:8px 11px;display:flex;align-items:center;gap:8px;text-align:start;min-width:0;height:auto}
.dyp-br>b{flex:1;min-width:0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dyp-br>i{font-style:normal;font-weight:800;min-width:30px;text-align:center;border-radius:8px;padding:0 6px;background:#fdecea;color:#c4362b}
.dyp-br:hover{background:var(--soft,#f6eee3)}
.dyp-br.on,.dyp-br.on:hover{background:#3d2b40;color:#fffaf3}.dyp-br.on>i{background:#fffaf3;color:#3d2b40}
:where([data-theme=dark]) .dyp-br.on{background:#5f3a59}:where([data-theme=dark]) .dyp-br>i{background:#40191a;color:#f1a5a0}
.dyp-ph{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.dyp-ph h3{margin:0;font-size:18px}
.dyp-acts{margin:10px 0 4px;padding-bottom:10px;border-bottom:1px solid var(--line,#e3d5c3)}
.dyp-rw{display:grid;grid-template-columns:minmax(0,1.4fr) 124px minmax(0,1.3fr) 84px;gap:12px;align-items:center;padding:11px 0;border-top:1px solid var(--line,#e3d5c3)}
.dyp-rw:first-child{border-top:0}.dyp-rw a{color:inherit}
.dyp-nm small{display:block;color:var(--mut,#74687a);font-size:12.5px;text-align:start}
.dyp-q{display:grid;justify-items:center;gap:2px;text-align:center}.dyp-q>b{font-size:20px;font-weight:800;line-height:1.1}.dyp-q>b.z{color:#c4362b}.dyp-q small{color:var(--mut,#74687a);font-size:11.5px}
:where([data-theme=dark]) .dyp-q>b.z{color:#f1a5a0}
.dyp-src{font-size:13px;min-width:0}
.dyp-n2{text-align:center}.dyp-n2 b{display:block;font-size:18px;font-weight:800;color:var(--acc,#8a5a83)}.dyp-n2 small{color:var(--mut,#74687a);font-size:11.5px}
.dyp-more{margin:0}
@media(max-width:820px){
.dyp-path{grid-template-columns:repeat(4,minmax(0,1fr))}.dyp-st{grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center;padding:8px 3px;row-gap:3px}.dyp-n{grid-row:auto}.dyp-st small{display:none}.dyp-st>b{font-size:12px;white-space:normal;line-height:1.35}
.dyp-side{grid-column:1/-1;border:0;border-top:1px solid var(--line,#e3d5c3);padding:6px 0 0;margin:6px 0 0}.dyp-side button{flex:1}
.dyp-hello h3{font-size:19px}
.dyp-big{grid-template-columns:minmax(0,1fr)}.dyp-bg{border-inline-start:0;border-top:1px solid var(--line,#e3d5c3);grid-template-columns:auto minmax(0,1fr);column-gap:14px;align-items:center;padding:14px 16px}.dyp-bg:first-child{border-top:0}.dyp-v{grid-row:span 3;font-size:42px;min-width:64px}.dyp-a{margin-top:2px}
.dyp-two,.dyp-sh{grid-template-columns:minmax(0,1fr)}
.dyp-brs{grid-auto-flow:column;grid-auto-columns:max-content;overflow-x:auto}
.dyp-rw{grid-template-columns:minmax(0,1fr) 110px;row-gap:6px}.dyp-src{grid-column:1}.dyp-n2{grid-column:2}
}
@media print{.dyp-path,.dyp-flt{display:none!important}}
/* ⚖️ (v427) الثوب الجديد، المرحلة 2: توزيع الأكواد على ميزان أيام التغطية */
.dsb-list{display:grid;gap:10px}.dsb-list>*{min-width:0}
.dsb-c{padding:0;overflow:hidden}
.dsb-hd{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1.6fr) auto;gap:16px;align-items:center;width:100%;border:0;background:none;font:inherit;color:var(--ink,#2a1d2c);cursor:pointer;text-align:start;padding:13px 18px;height:auto;border-radius:0}
.dsb-hd:hover{background:var(--soft,#f6eee3)}.dsb-c.on>.dsb-hd{border-bottom:1px solid var(--line,#e3d5c3)}
.dsb-nm{min-width:0}.dsb-nm>b{font-size:16px;font-weight:800}.dsb-nm small{display:block;color:var(--mut,#74687a);font-size:12.5px;margin-top:2px}
.dsb-c.g0 .dsb-nm small{color:#8a2218;font-weight:700}.dsb-c.g1 .dsb-nm small{color:#8a5a00;font-weight:700}
:where([data-theme=dark]) .dsb-c.g0 .dsb-nm small{color:#f1a5a0}:where([data-theme=dark]) .dsb-c.g1 .dsb-nm small{color:#f6c770}
.dsb-trk{position:relative;display:block;height:22px;border-radius:7px;overflow:hidden;min-width:0}
.dsb-z{position:absolute;top:0;bottom:0}.dsb-z.b{background:#fdecea}.dsb-z.o{background:#e9ecd9}.dsb-z.h{background:#fff1d6}
:where([data-theme=dark]) .dsb-z.b{background:#40191a}:where([data-theme=dark]) .dsb-z.o{background:#262a1b}:where([data-theme=dark]) .dsb-z.h{background:#3a2a08}
.dsb-d{position:absolute;top:50%;width:12px;height:12px;margin-top:-6px;margin-inline-start:-6px;border-radius:50%;border:2px solid var(--card,#fffaf3);box-sizing:border-box}
.dsb-d.b{background:#c4362b}.dsb-d.o{background:#6f7d45}.dsb-d.h{background:#d99a1c}
.dsb-cn{display:flex;gap:5px}.dsb-cn i{font-style:normal;font-weight:800;font-size:13px;min-width:30px;text-align:center;border-radius:8px;padding:2px 6px}
.dsb-cn .b{background:#fdecea;color:#8a2218}.dsb-cn .o{background:#e9ecd9;color:#3f4a22}.dsb-cn .h{background:#fff1d6;color:#8a5a00}
:where([data-theme=dark]) .dsb-cn .b{background:#40191a;color:#f1a5a0}:where([data-theme=dark]) .dsb-cn .o{background:#262a1b;color:#b9c68a}:where([data-theme=dark]) .dsb-cn .h{background:#3a2a08;color:#f6c770}
.dsb-both{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:12px 18px 0}
.dsb-both>div{border-radius:12px;padding:9px 12px;font-weight:700;font-size:13.5px;min-width:0}.dsb-both small{display:block;font-weight:800;font-size:12px;margin-bottom:2px}
.dsb-both>div:first-child{background:#fff1d6;color:#8a5a00}.dsb-both>div:last-child{background:#fdecea;color:#8a2218}
:where([data-theme=dark]) .dsb-both>div:first-child{background:#3a2a08;color:#f6c770}:where([data-theme=dark]) .dsb-both>div:last-child{background:#40191a;color:#f1a5a0}
.dsb-acts{padding:12px 18px 0;margin:0}
.dsb-rows{padding:8px 18px 14px}
.dsb-rw{display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr) 128px 56px 84px;gap:12px;align-items:center;padding:7px 0;border-top:1px solid var(--line,#e3d5c3)}
.dsb-rw>b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dsb-rw>b[data-notr]{text-align:center;font-size:16px}.dsb-rw>b.z{color:#c4362b}
:where([data-theme=dark]) .dsb-rw>b.z{color:#f1a5a0}
.dsb-rw small{color:var(--mut,#74687a);font-size:12px;text-align:center}.dsb-rw .tdy-p{justify-self:start}
.dsb-rw.hh{border-top:0;color:var(--mut,#74687a);font-size:12px;font-weight:700;padding-bottom:3px}.dsb-rw.hh span:nth-child(n+4){text-align:center}
.dsb-rw.wh{background:var(--soft,#f6eee3);border-radius:10px;border-top:0;padding:8px 10px;margin:0 -10px}.dsb-wn{color:var(--mut,#74687a);font-size:13px}
.dsb-lg{padding:12px 18px}.dsb-lg p{margin:8px 0 0;color:var(--mut,#74687a);font-size:12.5px}
.dsb-lt{position:relative;height:22px;font-size:12px;font-weight:800}.dsb-lt>span{position:absolute;top:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsb-lt .b{color:#8a2218}.dsb-lt .o{color:#3f4a22}.dsb-lt .h{color:#8a5a00}
:where([data-theme=dark]) .dsb-lt .b{color:#f1a5a0}:where([data-theme=dark]) .dsb-lt .o{color:#b9c68a}:where([data-theme=dark]) .dsb-lt .h{color:#f6c770}
@media(max-width:820px){
.dsb-hd{grid-template-columns:minmax(0,1fr) auto;gap:8px 10px;padding:12px 14px}.dsb-hd .dsb-trk{grid-column:1/-1;grid-row:2}
.dsb-both{grid-template-columns:minmax(0,1fr);padding:12px 14px 0}.dsb-acts{padding:12px 14px 0}.dsb-rows{padding:8px 14px 12px}
.dsb-rw{grid-template-columns:minmax(0,1fr) auto 44px;gap:4px 8px}.dsb-rw .dsb-trk{grid-column:1/-1;grid-row:2}.dsb-rw small,.dsb-rw.hh{display:none}
.dsb-rw.wh{grid-template-columns:minmax(0,1fr) 44px}.dsb-rw.wh .dsb-wn,.dsb-rw.wh>span{display:none}
.dsb-lt{font-size:11.5px;height:auto;display:flex;flex-wrap:wrap;gap:2px 12px;margin-bottom:6px}.dsb-lt>span{position:static;width:auto!important}
}
/* (v428) خانات الفرع داخل «توزيع الأكواد» */
.dsb-bn{border:0;background:none;font:inherit;font-weight:700;color:var(--ink,#2a1d2c);cursor:pointer;text-align:start;padding:2px 0;height:auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:underline dotted;text-underline-offset:4px}
.dsb-bn:hover,.dsb-rw.op .dsb-bn{color:var(--acc,#8a5a83)}
.dsb-rw.op{border-bottom:0}
.dsb-mx{background:var(--soft,#f6eee3);border-radius:12px;padding:10px 12px;margin:0 0 8px}
.dsb-mt{margin:0;background:var(--card,#fffaf3)}.dsb-mt td,.dsb-mt th{padding:5px 9px}
.dsb-mt td.dsb-cz{background:#fdecea;color:#8a2218;font-weight:800}.dsb-mt td.dsb-ch{background:#fff1d6;color:#8a5a00;font-weight:800}.dsb-mt td.dsb-c0{color:var(--mut,#74687a);opacity:.6}
:where([data-theme=dark]) .dsb-mt td.dsb-cz{background:#40191a;color:#f1a5a0}:where([data-theme=dark]) .dsb-mt td.dsb-ch{background:#3a2a08;color:#f6c770}
.dsb-mn{margin:8px 0 0;color:var(--mut,#74687a);font-size:12px}
.dsb-mn i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-inline:8px 3px}.dsb-mn i:first-child{margin-inline-start:0}
.dsb-mn i.dsb-cz{background:#f1a5a0}.dsb-mn i.dsb-ch{background:#f6c770}
/* 🔄 (v429) الثوب الجديد، المرحلة 3: التحويلات المقترحة + أدواتي */
.trp-list{display:grid;gap:12px}.trp-list>*{min-width:0}
.trp-bulk{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:var(--soft,#f6eee3);border-radius:14px;padding:10px 14px}
.trp-bb{display:flex;flex-wrap:wrap;gap:6px}
.trp-c{display:grid;gap:12px}.trp-c.ig{opacity:.7}
.trp-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px;align-items:center}
.trp-say{font-size:16px;font-weight:700;line-height:1.7}.trp-say b{font-weight:800}
.trp-qn{font-size:26px;color:var(--acc,#8a5a83);vertical-align:-2px;margin-inline:2px}
.trp-why{display:flex;flex-wrap:wrap;gap:6px}.trp-why .tdy-p{white-space:normal}.trp-why .tdy-st{margin:0}
.trp-acts{display:flex;flex-wrap:wrap;gap:8px;border-top:1px solid var(--line,#e3d5c3);padding-top:12px}
.trp-lines{display:grid}
.trp-ln{display:grid;grid-template-columns:minmax(0,1.1fr) 62px minmax(0,1.2fr) minmax(0,1.5fr) auto;gap:12px;align-items:center;padding:9px 0;border-top:1px solid var(--line,#e3d5c3)}
.trp-ln a{color:inherit}.trp-lk small{display:block;color:var(--mut,#74687a);font-size:12.5px;text-align:start}
.trp-lq{text-align:center}.trp-lq b{display:block;font-size:18px;font-weight:800;color:var(--acc,#8a5a83)}.trp-lq small{color:var(--mut,#74687a);font-size:11.5px}
.trp-lw{display:grid;gap:1px;font-size:12.5px;color:var(--mut,#74687a)}.trp-lw b{color:var(--ink,#2a1d2c)}.trp-lw b.z{color:#c4362b}
:where([data-theme=dark]) .trp-lw b.z{color:#f1a5a0}
.trp-ef{display:grid;grid-template-columns:auto minmax(40px,1fr) auto;gap:3px 8px;align-items:center;font-size:12px;color:var(--mut,#74687a)}
.trp-ef i{display:block;height:8px;border-radius:999px;background:var(--soft,#f6eee3);overflow:hidden}
.trp-ef u{display:block;height:100%;border-radius:999px;text-decoration:none}.trp-ef u.b{background:#c4362b}.trp-ef u.o{background:#6f7d45}
.trp-ef em{font-style:normal;font-weight:700;color:var(--ink,#2a1d2c);white-space:nowrap}
.trp-rev h3{margin:0 0 4px}
.trp-done .dyp-li>span:first-child{line-height:1.7}
.myt-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.myt-g>*{min-width:0}
.myt-c{display:grid;gap:2px;align-content:start}.myt-c p{margin:2px 0 10px;color:var(--mut,#74687a);font-size:13px}.myt-c .bt{justify-self:start}
.myt-v{font-size:44px;font-weight:800;line-height:1.1;color:#5f3a59;font-variant-numeric:tabular-nums}
:where([data-theme=dark]) .myt-v{color:#cfb1c8}
@media(max-width:820px){
.trp-top{grid-template-columns:minmax(0,1fr)}.trp-acts .bt{flex:1 1 auto}
.trp-ln{grid-template-columns:minmax(0,1fr) 62px;gap:6px 10px}.trp-lw,.trp-ef{grid-column:1/-1}.trp-ln>.stk-vd{justify-self:start}
.myt-g{grid-template-columns:minmax(0,1fr)}
}
@media print{.trp-acts,.trp-bulk{display:none!important}}
/* 🪪 (v430) بطاقة الصنف + شريط المسار بسبع صفحات */
.dyp-side{flex-wrap:wrap}
@media(max-width:1500px){.dyp-path{grid-template-columns:repeat(4,minmax(0,1fr))}.dyp-side{grid-column:1/-1;border:0;border-top:1px solid var(--line,#e3d5c3);padding:6px 0 0;margin:6px 0 0}}
.crd-tt{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}.crd-tt h3{margin:0;font-size:20px}.crd-tt h3 small{font-size:14px;font-weight:600;color:var(--mut,#74687a)}
.crd-big{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px;border-top:1px solid var(--line,#e3d5c3)}
.crd-big>div{padding:14px 14px 4px;display:grid;gap:1px;align-content:start;border-inline-start:1px solid var(--line,#e3d5c3);min-width:0}.crd-big>div:first-child{border-inline-start:0;padding-inline-start:0}
.crd-big span{font-size:34px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums;color:#5f3a59}.crd-big .wh span{color:#3f4a22}
:where([data-theme=dark]) .crd-big span{color:#cfb1c8}:where([data-theme=dark]) .crd-big .wh span{color:#b9c68a}
.crd-big b{font-size:14px}.crd-big small{color:var(--mut,#74687a);font-size:12px}
.crd-tb{padding-top:8px;padding-bottom:8px}
.crd-rw{display:grid;grid-template-columns:minmax(0,1.4fr) 84px 84px 84px minmax(0,1fr) 138px;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line,#e3d5c3)}
.crd-rw>b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.crd-n{text-align:center;font-weight:700;font-size:16px;font-variant-numeric:tabular-nums}.crd-on{font-weight:800;font-size:18px}.crd-on.z{color:#c4362b}
:where([data-theme=dark]) .crd-on.z{color:#f1a5a0}
.crd-w{color:var(--mut,#74687a);font-size:12px}.crd-rw .tdy-p{justify-self:start}
.crd-rw.hh{border-top:0;color:var(--mut,#74687a);font-size:12.5px;font-weight:700;padding-bottom:4px}.crd-rw.hh span:nth-child(2),.crd-rw.hh span:nth-child(3),.crd-rw.hh span:nth-child(4){text-align:center}
.crd-rw.op .dsb-bn{color:var(--acc,#8a5a83)}
@media(max-width:820px){
.crd-big{grid-template-columns:repeat(2,minmax(0,1fr))}.crd-big>div{padding:12px 10px 6px}.crd-big>div:nth-child(odd){border-inline-start:0;padding-inline-start:0}.crd-big>div:nth-child(n+3){border-top:1px solid var(--line,#e3d5c3)}.crd-big span{font-size:28px}
.crd-rw{grid-template-columns:minmax(0,1fr) 52px 52px 52px;gap:4px 6px}.crd-w{display:none}.crd-rw .tdy-p{grid-column:1/-1}.crd-rw.hh span:nth-child(n+5){display:none}
}
`;
