// 🎨 تصميم تحليل المخزون و«اسأل» وذيب (stkcss.js — v372، فُصل من stock.js كما هو). كل الكلاسات تبدأ بـ stk- أو sq أو srp- أو stl- (v391) أو tdy- (v392).
// يُحقن مرة واحدة في <style id="stk-css"> من stock.js.
export const CSS=`

#stk{display:block}.stk-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 12px}.stk-hd h2{margin:0;font-size:22px}.stk-hd small{display:block;color:var(--mut);font-size:13px;line-height:1.7}
.stk-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 0 14px;padding:4px;background:var(--card);border:1px solid var(--line);border-radius:14px}.stk-tabs::-webkit-scrollbar{display:none}
@media (hover:hover) and (pointer:fine){.stk-tabs{flex-wrap:wrap;overflow-x:visible}}/* (v226) بالماوس لا يوجد سحب: الأقسام تنزل سطراً ثانياً فتظهر كلها. باللمس تبقى شريطاً يُسحب */
.stk-tabs button{flex:none;min-height:40px;border:0;background:none;color:var(--mut);border-radius:10px;padding:0 14px;font:inherit;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap}.stk-tabs button:hover{background:var(--soft);color:var(--ink)}.stk-tabs button.on{background:var(--acc);color:#fff;font-weight:700}
.stk-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px;margin:0 0 12px}
.stk-bar label{display:flex;flex-direction:column;gap:3px;font-size:13px;color:var(--mut);margin:0;min-width:0}.stk-bar select,.stk-bar input{height:42px;min-width:0;margin:0}.stk-bar input[type=number]{width:86px}.stk-bar input[type=search],.stk-bar input[type=text]{width:150px}
.stk-bar .ck{flex-direction:row;align-items:center;gap:7px;height:42px;font-size:14px;color:var(--ink);cursor:pointer}.stk-bar .ck input{width:18px;height:18px}
.stk-bar .sp{flex:1}
.stk-t{width:100%;border-collapse:collapse;font-size:15px}.stk-t th{position:sticky;top:0;background:var(--card);text-align:start;color:var(--mut);font-weight:600;font-size:13px;padding:9px 10px;border-bottom:2px solid var(--acc);white-space:nowrap}.stk-t td{padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap}
.stk-t td.n,.stk-t th.n{text-align:center;font-variant-numeric:tabular-nums}.stk-t td.c{font-weight:700;direction:ltr;text-align:start}.stk-t tr:hover td{background:var(--soft)}
.stk-t .z{color:#c4362b;font-weight:700}.stk-t .gv{background:var(--olive-s,#e9ecd9);color:var(--olive-t,#3f4a22);font-weight:800;border-radius:8px}.stk-t .no{color:#b8720f;font-weight:700}

.stk-em{text-align:center;color:var(--mut);padding:44px 14px;line-height:1.9}.stk-more{display:block;margin:12px auto 4px}
.stk-up{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 12px}.stk-card{background:var(--card);border-radius:16px;padding:16px 18px;box-shadow:0 1px 2px rgba(0,0,0,.06)}.stk-card h3{margin:0 0 6px;font-size:17px}.stk-card p{margin:0 0 6px;color:var(--mut);font-size:14px;line-height:1.8}
.stk-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;border:2px dashed var(--acc);border-radius:18px;padding:26px 16px;background:var(--soft);margin:0 0 12px;cursor:pointer;transition:background-color .15s}.stk-drop.ov{background:var(--card)}.stk-drop b{font-size:17px}.stk-drop small{color:var(--mut);font-size:14px;line-height:1.8}.stk-drop input{display:none}
.stk-rep{border-radius:12px;padding:10px 14px;margin:0 0 8px;font-size:14px;line-height:1.8;border:1px solid var(--line);background:var(--card)}.stk-rep b{direction:ltr;unicode-bidi:isolate}.stk-rep.g{border-color:var(--olive,#6f7d45);background:var(--olive-s,#e9ecd9);color:var(--olive-t,#3f4a22)}.stk-rep.r{border-color:#c4362b;background:#fdecea;color:#8a2218}.stk-rep.w{border-color:#b8720f;background:#fff1d6;color:#8a5a00}
.stk-mo{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.stk-mo span{border-radius:999px;padding:3px 11px;font-size:13px;font-weight:700;background:var(--olive-s,#e9ecd9);color:var(--olive-t,#3f4a22);font-variant-numeric:tabular-nums}.stk-mo span.x{background:var(--soft);color:var(--mut);font-weight:500}

.stk-day{display:flex;align-items:center;gap:8px;font-size:14px;margin:3px 0}.stk-day span{width:92px;flex:none;direction:ltr;font-variant-numeric:tabular-nums;color:var(--mut)}.stk-day i{display:block;height:12px;border-radius:6px;background:var(--acc);min-width:2px}.stk-day i.m{background:#c4362b}.stk-day b{font-variant-numeric:tabular-nums}
.stk-cfg{display:grid;gap:12px}.stk-cfg .f{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 0;border-top:1px solid var(--line)}.stk-cfg .f:first-of-type{border-top:0}.stk-cfg .f>div{flex:1;min-width:220px}.stk-cfg .f b{display:block}.stk-cfg .f small{color:var(--mut);font-size:13px;line-height:1.7}.stk-cfg input[type=number]{width:96px;height:42px;text-align:center;font-weight:700;font-size:17px}
.stk-chk{display:flex;gap:6px;flex-wrap:wrap}.stk-chk label{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line);border-radius:10px;padding:5px 10px;font-size:13px;cursor:pointer;margin:0;color:var(--ink)}.stk-chk input{width:16px;height:16px}

.stk-t tr.fo>td:first-child{box-shadow:inset -4px 0 0 var(--olive,#6f7d45)}html.tz-en .stk-t tr.fo>td:first-child{box-shadow:inset 4px 0 0 var(--olive,#6f7d45)}
.stk-ask{margin:0 0 12px}

.stk-act{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}.stk-t td.n{direction:ltr}

.stk-up>.stk-card{min-width:0;overflow-x:auto}.stk-seg{display:inline-flex;gap:4px;padding:4px;background:var(--card);border:1px solid var(--line);border-radius:12px;margin:0 0 12px;max-width:100%;overflow-x:auto}.stk-seg button{border:0;background:none;color:var(--mut);border-radius:9px;padding:0 14px;min-height:38px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}.stk-seg button.on{background:var(--acc);color:#fff;font-weight:700}:where([data-theme=dark]) .stk-seg button.on{color:#141015}
.stk-bar input.cc{width:280px}.stk-t td.win{background:var(--olive-s,#e9ecd9);color:var(--olive-t,#3f4a22);font-weight:800}:where([data-theme=dark]) .stk-t td.win{background:#262a1b;color:#b9c68a}
.stk-t td.rk{color:var(--mut);width:34px}.stk-t td.up{color:var(--olive,#6f7d45);font-weight:800}.stk-t td.dn{color:#c4362b;font-weight:800}
:where([data-theme=dark]) .stk-t td.up{color:#a4b46e}:where([data-theme=dark]) .stk-t td.dn{color:#f1a5a0}

.stk-busy{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--acc);border-radius:12px;padding:10px 14px;margin:0 0 12px;font-weight:700}.stk-busy::before{content:"";width:16px;height:16px;border:2.5px solid var(--line);border-top-color:var(--acc);border-radius:50%;animation:ui-spin .7s linear infinite}
:where([data-theme=dark]) .stk-tabs button.on{color:#141015}:where([data-theme=dark]) .stk-rep.r{background:#40191a;color:#f1a5a0}:where([data-theme=dark]) .stk-rep.w{background:#3a2a08;color:#f6c770}:where([data-theme=dark]) .stk-t .z{color:#f1a5a0}:where([data-theme=dark]) .stk-t .no{color:#f6c770}
@media (max-width:760px){.stk-up{grid-template-columns:1fr}.stk-bar label{flex:1 1 calc(50% - 4px)}.stk-bar select,.stk-bar input,.stk-bar input[type=number],.stk-bar input[type=search],.stk-bar input[type=text]{width:100%}.stk-bar .sp{display:none}.stk-bar .bt{flex:1 1 calc(50% - 4px)}}

.stk-vd{display:inline-block;border-radius:999px;padding:3px 12px;font-size:13px;font-weight:700;background:var(--soft);color:var(--ink);border:1px solid var(--line);white-space:nowrap}.stk-vd.s{padding:1px 9px;font-size:12px}.stk-vd.bad{background:#f6eee3;color:#8a2218;border-color:#f8d9d5}.stk-vd.warn{background:#fff1d6;color:#8a5a00;border-color:#fff1d6}.stk-vd.good{background:#e9ecd9;color:#3f4a22;border-color:#d3dcae}

[data-theme=dark] .stk-vd.bad{background:#40191a;color:#f1a5a0;border-color:#40191a}[data-theme=dark] .stk-vd.warn{background:#3a2a08;color:#f6c770;border-color:#8a5a00}[data-theme=dark] .stk-vd.good{background:#3f4a22;color:#d3dcae;border-color:#3f4a22}

.stk-oc{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;min-width:0}.stk-oc.fo{border-inline-start:4px solid var(--olive,#6f7d45)}.stk-oc p.off{color:var(--mut);font-size:13px}
.stk-oc p{margin:0;font-size:14px;line-height:1.8}.stk-oc p.z{color:#c4362b}.stk-oc p i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:6px;background:var(--mut)}.stk-oc p i.g{background:var(--olive,#6f7d45)}.stk-oc p i.r{background:#c4362b}

.stk-selb{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px dashed var(--line);border-radius:12px;padding:8px 12px;margin:0 0 12px;font-size:14px}.stk-selb .sp{flex:1}.stk-selb small{flex-basis:100%}.stk-t th.ck,.stk-t td.ck{width:38px;text-align:center;padding-inline:6px}.stk-t td.ck input,.stk-t th.ck input{width:19px;height:19px;margin:0;cursor:pointer;accent-color:var(--acc)}

@media print{#pa.stkd{-webkit-print-color-adjust:exact;print-color-adjust:exact}#pa.stkd .pks{display:grid;grid-template-columns:repeat(6,1fr);gap:2mm;margin:0 0 3mm}#pa.stkd .pk{border:1px solid #999;border-radius:2mm;padding:2mm;border-inline-start:3mm solid #8a5a83}#pa.stkd .pk.w{border-inline-start-color:#d99a1c}#pa.stkd .pk.r{border-inline-start-color:#c4362b}#pa.stkd .pk b{display:block;font-size:14pt}#pa.stkd .pk span{font-size:8pt;color:#444}#pa.stkd .pb{border:1px solid #bbb;border-radius:2mm;padding:2mm 3mm;margin:0 0 3mm;break-inside:avoid}#pa.stkd .pb h3{margin:0 0 1.5mm;font-size:11pt;color:#5f3a59}#pa.stkd .pb ul{margin:0;padding-inline-start:5mm}#pa.stkd .pb li{font-size:9.5pt;line-height:1.6}}
@keyframes stkUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes stkRing{from{stroke-dashoffset:326.7}}@keyframes stkGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}@keyframes stkW{from{transform:scaleX(0)}to{transform:scaleX(1)}}

@property --ai-a{syntax:"<angle>";inherits:false;initial-value:0deg}

.stk-ai-hero{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:26px 12px 2px}

.stk-ai-hero h2{margin:8px 0 0;font-size:30px;line-height:1.2;font-weight:800;background:linear-gradient(100deg,var(--ai1),var(--ai2) 45%,var(--ai3));-webkit-background-clip:text;background-clip:text;color:transparent;letter-spacing:0}
.stk-ai-hero h2 small{display:block;font-size:14px;font-weight:600;color:var(--mut);-webkit-text-fill-color:var(--mut);margin-top:4px}

.stk-ai-hero p{margin:4px 0 0;max-width:560px;color:var(--mut);font-size:15px;line-height:1.9}
.stk-ai-av{position:relative;flex:0 0 auto;width:38px;height:38px;border-radius:50%;display:inline-grid;place-items:center;background:radial-gradient(120% 120% at 30% 20%,#8a5a83,#3d2b40 60%,#2a1d2c);box-shadow:0 0 0 2px color-mix(in srgb,var(--ai2) 55%,transparent),0 6px 18px -8px rgba(42,29,44,.7)}
.stk-ai-av svg{width:64%;height:64%;fill:#f6eee3;display:block}
.stk-ai-av.big{width:86px;height:86px}
.stk-ai-av.big::before,.stk-ai-av.big::after{content:"";position:absolute;inset:-10px;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--ai2) 60%,transparent);opacity:0;animation:stkAiRing 3.2s ease-out infinite}
.stk-ai-av.big::after{animation-delay:1.6s}
.stk-ai-av.sm{width:30px;height:30px}
@keyframes stkAiRing{0%{transform:scale(.86);opacity:.7}100%{transform:scale(1.35);opacity:0}}

@keyframes stkAiSpin{to{--ai-a:360deg}}
@keyframes stkAiPulse{0%,100%{filter:blur(16px)}50%{filter:blur(26px)}}
@keyframes stkAiOut{0%{opacity:.85}100%{opacity:0}}
@keyframes stkAiOutB{0%{opacity:1}100%{opacity:.38}}

@keyframes stkAiUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}

@keyframes stkAiBeat{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}

@keyframes stkAiDot{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-5px);opacity:1}}

@keyframes stkAiSh{to{background-position:-200% 0}}
@media (max-width:640px){.stk-ai-hero{padding-top:14px}.stk-ai-hero h2{font-size:26px}.stk-ai-av.big{width:70px;height:70px}}

@media print{#pa.stkr .rh{display:flex;align-items:center;gap:4mm;background:#2a1d2c;color:#fff;border-radius:3mm;padding:3mm 4mm;margin:0 0 4mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}#pa.stkr .rw{width:13mm;height:13mm;border-radius:50%;background:#5f3a59;display:grid;place-items:center;flex:0 0 auto}#pa.stkr .rw svg{width:64%;height:64%;fill:#f6eee3}#pa.stkr .rt{flex:1;display:flex;flex-direction:column;text-align:start;align-items:flex-start}#pa.stkr .rt b{font-size:15pt}#pa.stkr .rt span{font-size:9pt;opacity:.85}#pa.stkr .rd{display:flex;flex-direction:column;align-items:flex-end;font-size:8.5pt}#pa.stkr .rd b{font-size:11pt}#pa.stkr .rtt{font-size:18pt;margin:0 0 1mm;color:#2a1d2c;unicode-bidi:plaintext}#pa.stkr .rs{font-size:10pt;color:#555;margin:0 0 4mm;unicode-bidi:plaintext}#pa.stkr .pks{grid-template-columns:repeat(4,1fr)}#pa.stkr .pk.m{border-inline-start-color:#6f7d45}#pa.stkr .pk b{font-size:13pt;unicode-bidi:plaintext}#pa.stkr .pt th{background:#f6eee3;color:#2a1d2c}#pa.stkr .pt tbody tr:nth-child(even) td{background:#faf6f9}#pa.stkr .pt td:nth-child(2){font-weight:700}#pa.stkr .pb{break-inside:auto}#pa.stkr .pb h3{break-after:avoid}#pa.stkr .pt thead{display:table-header-group}#pa.stkr .pt tr{break-inside:avoid}#pa.stkr .pm{font-size:8.5pt;color:#555;margin:1.5mm 0 0}#pa.stkr .rf{font-size:8.5pt;color:#444;border-top:1px solid #bbb;padding-top:2mm;margin:4mm 0 0;line-height:1.7;unicode-bidi:plaintext}}
.stk-ai-hero h2{line-height:1.75;padding:.05em .08em .28em}

.stk-ai-av svg{transform-origin:50% 72%;animation:stkAiWolf 5.5s ease-in-out infinite}
@keyframes stkAiWolf{0%,100%{transform:rotate(0) translateY(0)}18%{transform:rotate(-6deg) translateY(-1px)}36%{transform:rotate(0) translateY(-2px)}54%{transform:rotate(6deg) translateY(-1px)}72%{transform:rotate(0) scale(1.06)}}
.stk-ai-av.big{animation:stkAiFloat 4s ease-in-out infinite}
@keyframes stkAiFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}

.stk-ai-av:hover svg{animation-duration:1.1s}

@keyframes stkAiSniff{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(10deg) translateY(-1px)}}

@keyframes stkAiNod{0%{transform:scale(.5) rotate(-24deg)}60%{transform:scale(1.18) rotate(7deg)}100%{transform:none}}

@keyframes stkAiNo{0%,100%{transform:rotate(0)}25%{transform:rotate(-16deg)}75%{transform:rotate(16deg)}}
@keyframes stkAiTilt{0%,100%{transform:rotate(11deg)}50%{transform:rotate(15deg) translateY(-1px)}}
@keyframes stkAiQm{0%{transform:scale(0) rotate(-40deg)}70%{transform:scale(1.3)}100%{transform:none}}

@keyframes stkAiShake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}

@keyframes stkObBr{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
@keyframes stkObSp{to{transform:rotate(360deg)}}
.stk-orb{position:fixed;left:0;top:0;z-index:60;width:56px;height:56px;direction:rtl;opacity:0;visibility:hidden;pointer-events:none;transition:transform 2.6s cubic-bezier(.55,.05,.2,1),opacity .45s ease,visibility .45s}
.stk-orb.on{opacity:1;visibility:visible}
.stk-orb .ob{all:unset;display:block;cursor:pointer;border-radius:50%;pointer-events:auto;filter:drop-shadow(0 14px 14px rgba(42,29,44,.38));transition:transform .2s ease}
.stk-orb .ob:hover{transform:scale(1.07)}.stk-orb .ob:active{transform:scale(.95)}
.stk-orb .ob:focus-visible{outline:2px solid #d99a1c;outline-offset:5px}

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

@media (max-width:640px){.stk-orb{width:46px;height:46px}.stk-orb .bb p{font-size:13px}}
html.lite .stk-orb{transition:opacity .3s}
@media (prefers-reduced-motion:reduce){.stk-orb{transition:opacity .3s}}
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

.sqa .z,.sqa .z b{color:#c4362b}

.sqa-mo{border:1px solid var(--line);border-radius:14px;background:var(--card)}.sqa-mo>summary{cursor:pointer;padding:11px 16px;font-size:14px;font-weight:700;color:var(--mut)}.sqa-mo>div{padding:0 14px 12px}
:where([data-theme=dark]) .sqa .z,:where([data-theme=dark]) .sqa .z b{color:#f1a5a0}
@media (max-width:640px){.sqa{padding:14px 12px;gap:10px}}
.srp-ed{border:1px solid var(--line);border-radius:14px;margin:0 0 12px;background:var(--card)}.srp-ed>summary{cursor:pointer;padding:11px 16px;font-size:14px;font-weight:700}.srp-ed[open]>summary{border-bottom:1px solid var(--line)}.srp-ed>div{padding:10px 12px}
@media (max-width:760px){.srp-h,.srp-s{padding:16px 14px}.srp-toc{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding:8px 14px}.srp-h h2{font-size:21px}.srp-h .m{align-items:flex-start}.srp-k,.srp-k.k3,.srp-k.k5,.srp-mv{grid-template-columns:repeat(2,minmax(0,1fr))}.srp-k>div>b{font-size:21px}.srp-df{grid-template-columns:minmax(0,1fr)}.srp-ld li{font-size:15px}.srp-t{font-size:14px}.srp-t td:first-child,.srp-t th:first-child{position:sticky;inset-inline-start:0;background:var(--card);z-index:1}.srp-t.ac thead{display:none}.srp-t.ac tr{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:2px 10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.srp-t.ac td,.srp-t.ac td:first-child{position:static;display:block;border:0;padding:0;min-width:0;background:none}.srp-t.ac td:nth-child(3){font-weight:800}.srp-t.ac td:last-child{grid-column:1/-1;font-size:13px;color:var(--mut)}.srp-t tfoot td:first-child{background:var(--soft)}}
@media print{#pa.srpa{font-size:9.5pt}#pa .srp{border:0;border-radius:0;overflow:visible;--card:#fff;--ink:#1d1720;--mut:#74687a;--line:#e3d5c3;--soft:#fffaf3;--s1:#8a5a83;--s2:#6f7d45;color:#1d1720;background:#fff}#pa .srp *{-webkit-print-color-adjust:exact;print-color-adjust:exact}#pa .srp-br{display:flex;justify-content:space-between;align-items:center;border-bottom:1.5pt solid #2a1d2c;padding:0 0 2mm;margin:0 0 3mm;font-size:9pt}#pa .srp-br b{font-size:13pt}#pa .srp-h{border-radius:2mm;padding:4mm 5mm;flex-wrap:nowrap}#pa .srp-h h2{font-size:17pt}#pa .srp-h p,#pa .srp-h .m{font-size:9pt}#pa .srp-h small{font-size:9pt}#pa .srp-s{padding:4mm 0 3mm;border-bottom:0}#pa .srp-s>h3{font-size:12.5pt;margin:0 0 2mm;break-after:avoid}#pa .srp-s>h3>i{font-size:9pt;min-width:6mm;height:6mm;border-radius:1.5mm;color:#fff}#pa .srp-s h4{font-size:10.5pt;margin:3mm 0 1mm;break-after:avoid}#pa .srp-ld li{font-size:10pt;line-height:1.75;padding-block:.6mm}#pa .srp-ld li::before{top:2.6mm;width:2.2mm;height:2.2mm}#pa .srp-rd{margin:0 0 2mm}#pa .srp-rd li{font-size:9.5pt;line-height:1.7}#pa .srp-k{break-inside:avoid;border-radius:2mm}#pa .srp-k>div{padding:2mm 3mm}#pa .srp-k span,#pa .srp-k small{font-size:8pt}#pa .srp-k>div>b{font-size:14pt}#pa .srp .tw{overflow:visible}#pa .srp-t{font-size:8.5pt}#pa .srp-t th{font-size:8pt;padding:1.2mm 1.4mm;white-space:normal;background:#fffaf3}#pa .srp-t td{padding:1mm 1.4mm;font-size:8.5pt}#pa .srp-t td:nth-child(2):not(.n){min-width:0}#pa .srp-t thead{display:table-header-group}#pa .srp-t tfoot{display:table-row-group}#pa .srp-t tr{break-inside:avoid}#pa .srp-t.ac thead{display:table-header-group}#pa .srp-t.ac tr{display:table-row}#pa .srp-t.ac td,#pa .srp-t.ac td:first-child{display:table-cell;border-bottom:1px solid var(--line);padding:1mm 1.4mm}#pa .srp-t td:first-child,#pa .srp-t th:first-child{position:static}#pa .srp-t .srp-bc{min-width:12mm;width:16mm}#pa .srp a{color:inherit!important;text-decoration:none}#pa .srp .stk-vd{font-size:8pt;padding:0 2mm;border:1px solid #bbb;background:#fff;color:#1d1720}#pa .srp .stk-vd.bad{background:#f6eee3;color:#8a2218}#pa .srp .stk-vd.warn{background:#fff1d6;color:#8a5a00}#pa .srp .stk-vd.good{background:#e9ecd9;color:#3f4a22}#pa .srp .srp-z{color:#c4362b}#pa .srp .srp-up{color:#6f7d45}#pa .srp .srp-w{color:#8a5a00}#pa .srp-mc{overflow:visible;break-inside:avoid;margin:0 0 3mm}#pa .srp-mc .bs{height:30mm}#pa .srp-mc small,#pa .srp-lg{font-size:8pt}#pa .srp-mv{grid-template-columns:repeat(4,1fr);gap:2mm;break-inside:avoid}#pa .srp-mv>div{padding:2mm 3mm}#pa .srp-mv span{font-size:8pt}#pa .srp-mv b{font-size:13pt}#pa .srp-ln svg{height:26mm}#pa .srp-ln{break-inside:avoid;margin:0 0 3mm}#pa .srp-ln>div{font-size:8pt}#pa .srp-hb{height:5mm;break-inside:avoid}#pa .srp-df{grid-template-columns:1fr 1fr;gap:2mm 6mm}#pa .srp-df dt{font-size:9pt}#pa .srp-df dd{font-size:8.5pt;line-height:1.6}#pa .srp-df>div{break-inside:avoid}#pa.srpa .sg{margin-top:8mm;break-inside:avoid;font-size:10pt}#pa .srp-more{font-size:8pt}}

@media print{.stk-ai-hero{display:none!important}}
html.lite .an,html.lite .an *{animation:none!important}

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

.tdy-p{display:inline-flex;align-items:center;gap:4px;padding:2px 10px;border-radius:999px;font-size:12.5px;font-weight:700;white-space:nowrap;background:var(--soft,#f2e9dd);color:var(--mut)}
.tdy-p.z{background:color-mix(in srgb,#c4362b 14%,transparent);color:#8a2218}.tdy-p.s{background:color-mix(in srgb,#d99a1c 20%,transparent);color:#8a5a00}.tdy-p.l{background:color-mix(in srgb,#d99a1c 10%,transparent);color:#8a5a00}
.tdy-p.g{background:color-mix(in srgb,#6f7d45 18%,transparent);color:#3f4a22}.tdy-p.x{background:color-mix(in srgb,var(--acc) 15%,transparent);color:var(--acc)}.tdy-p.im{background:color-mix(in srgb,#d99a1c 22%,transparent);color:#8a5a00}
.tdy-st{font-style:normal;font-size:12px;margin-inline-end:4px}

.tdy-impf{margin:0 0 12px}.tdy-impf ul{margin:4px 0 12px;padding-inline-start:20px;font-size:14px;line-height:1.9;color:var(--ink)}.tdy-add{display:flex;gap:8px;margin:0 0 6px}.tdy-add input{flex:1;min-width:0;height:44px;border:1px solid var(--line);border-radius:10px;background:var(--bg,#fff);color:var(--ink);padding:0 12px;font:inherit;font-size:15px}.tdy-impf small{color:var(--mut);font-size:12.5px}

:where([data-theme=dark]) .tdy-p.z{color:#f1a5a0}
:where([data-theme=dark]) .tdy-p.s,:where([data-theme=dark]) .tdy-p.l,:where([data-theme=dark]) .tdy-p.im{color:#f6c770}:where([data-theme=dark]) .tdy-p.g{color:#b9c68a}

/* 🪟 (v406) اللوحة الزجاجية gz- وقسم الفروع gzb- */

@keyframes gzp{50%{opacity:.25}}

.gz-c{position:relative;padding:12px 14px 14px;min-width:0;animation:gzin .45s cubic-bezier(.16,1,.3,1) both;transition:box-shadow .2s,opacity .2s,transform .2s}

.gz-c.gz-drag{opacity:.4;transform:scale(.98)}
.gz-c.gz-over{box-shadow:0 0 0 3px var(--acc,#8a5a83),0 10px 28px rgba(61,43,64,.16)}
@keyframes gzin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}

.gz-grip{cursor:grab;color:var(--mut,#74687a);font-size:18px;line-height:1;user-select:none;-webkit-user-select:none;padding:2px 4px;border-radius:8px}
.gz-grip:hover{background:var(--soft,#f6eee3)}

@media (max-width:620px){.gz-grip{display:none}}
@media print{.gz-grip{display:none!important}}
/* (v407) 📑 «التقارير»: كل الكلاسات تبدأ بـ rp- (والطباعة #pa.stkrp) */.rp-mi{display:flex;align-items:center;gap:4px;padding:3px 6px;border-radius:9px;font-size:13px}.rp-mi:hover{background:var(--soft,#f6eee3)}.rp-mi label{flex:1;display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:600}.rp-mi input{accent-color:#8a5a83;width:16px;height:16px}.rp-mi.rp-drg{opacity:.4}/* (v408) «التقارير» أبسط: كروت التقارير الجاهزة بشرحها، جملة التقرير، خطوات التعديل، أول رقم بارز */@keyframes rpIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}/* 🚨 (v418) التنبيهات العاجلة: sal- */.sal-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:12px}.sal-c{display:grid;gap:8px;align-content:start}.sal-h{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap}.sal-h b{font-size:15px;font-weight:800}.sal-d{margin:0;font-size:13.5px;line-height:1.7}.sal-cs{display:flex;gap:5px;flex-wrap:wrap}.sal-cs span{font-size:12px;font-weight:700;background:var(--soft,#f6eee3);border-radius:99px;padding:2px 9px}.sal-bg{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:4px;max-height:240px;overflow:auto;border:1px solid var(--line,#e3d5c3);border-radius:12px;padding:6px}.sal-ck{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--ink,#2a1d2c);padding:4px 6px;border-radius:8px;cursor:pointer}.sal-ck:hover{background:var(--soft,#f6eee3)}.sal-ck input{accent-color:#8a5a83;width:16px;height:16px;flex:none}.sal-bh{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.sal-bh small{color:var(--mut,#74687a);font-size:12px}.sal-vs{display:grid;gap:8px}.sal-vc{border:1px solid var(--line,#e3d5c3);border-radius:12px;padding:8px 10px;display:grid;gap:6px}.sal-vh{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px}.sal-vh b{font-size:14px}.sal-vh small{color:var(--mut,#74687a)}.sal-vr{display:flex;gap:4px 10px;align-items:center;flex-wrap:wrap}.sal-vr>em{font-style:normal;font-size:12px;font-weight:700;color:var(--mut,#74687a);min-width:52px}.sal-vr .sal-ck{padding:2px 8px;border:1px solid var(--line,#e3d5c3);border-radius:99px;font-size:12.5px}.sal-vr .sal-ck:has(input:checked){border-color:#8a5a83;background:color-mix(in srgb,#8a5a83 12%,transparent)}.sal-lvt{display:block;font-size:12px;color:var(--mut,#74687a);margin-top:2px}.sal-last{margin:0;font-size:12.5px;color:var(--mut,#74687a)}.sal-bt{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.sal-bt small{color:var(--mut,#74687a);font-size:12px}.sal-off{opacity:.6}.sal-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.sal-f h3{grid-column:1/-1;margin:0}.sal-w{grid-column:1/-1}.sal-r{display:grid;gap:5px;font-size:13px;font-weight:700;color:var(--mut,#74687a)}.sal-r small{font-weight:600}.sal-r select,.sal-r input{font:inherit;font-size:15px;font-weight:600;color:var(--ink,#2a1d2c);background:var(--card,#fffaf3);border:1px solid var(--line,#e3d5c3);border-radius:10px;height:44px;padding:0 10px;min-width:0}.sal-lv{border:1px solid var(--line,#e3d5c3);border-radius:12px;padding:8px 12px;display:flex;gap:16px;flex-wrap:wrap;margin:0}.sal-lv legend{font-size:13px;font-weight:700;color:var(--mut,#74687a);padding:0 4px}.sal-lv label{display:flex;gap:6px;align-items:center;font-size:14px;cursor:pointer}.sal-lv input{accent-color:#8a5a83;width:17px;height:17px}@media (max-width:720px){.sal-f{grid-template-columns:minmax(0,1fr)}.sal-l{grid-template-columns:minmax(0,1fr)}}
/* (v421) 🧭 الأقسام الخمسة: الرأس الموحّد والملخّص وصفحات الأساسيات (البادئة sx-) */
.sx-top{margin:0 0 12px}

.sx-pil{--c:#5f3a59;--s:#b48aab;position:relative;overflow:hidden;display:grid;gap:6px;align-content:start;padding:16px 16px 12px;border-radius:18px;border:1px solid var(--line,#e3d5c3);background:var(--card,#fffaf3);cursor:pointer;transition:transform .2s,box-shadow .2s}
.sx-pil::before{content:"";position:absolute;inset:0 0 auto 0;height:4px;background:var(--c)}
.sx-pil:hover{transform:translateY(-2px);box-shadow:0 8px 22px rgba(61,43,64,.12)}
.sx-pil:focus-visible{outline:2px solid var(--acc,#8a5a83);outline-offset:2px}

:where([data-theme=dark]) .sx-pil:hover{box-shadow:0 8px 22px rgba(0,0,0,.35)}

@media (max-width:760px){.sx-pil{padding:14px 12px 10px}}

@media print{.sx-top{display:none!important}}
/* 🔎 (v422) رصيد الكود */

/* 🧭 (v423) ذيب في الرأس + ما يحتاج انتباهك + فلاتر رصيد الكود */

.sx-top>*{min-width:0}

/* 🎨 (v423) الشكل الجديد لتحليل المخزون */

.sx-cmd{display:grid;gap:10px;min-width:0;padding:14px 16px;border-radius:22px;background:#3d2b40;box-shadow:0 14px 30px rgba(42,29,44,.2)}
.sx-cmd>*{min-width:0}

.sx-pil::before{display:none}
.sx-pil{border-radius:18px;padding:18px 18px 14px}

.stk-t th{border-bottom:1px solid var(--line,#e3d5c3);padding:11px 12px}.stk-t td{padding:10px 12px}

@media (max-width:760px){.sx-cmd{padding:12px;border-radius:18px}}
@media print{.sx-cmd{display:none!important}}
/* 🧭 (v426) الثوب الجديد، المرحلة 1: مسار اليوم + صباح الخير + نواقص الفروع */

/* ⚖️ (v427) الثوب الجديد، المرحلة 2: توزيع الأكواد على ميزان أيام التغطية */

/* (v428) خانات الفرع داخل «توزيع الأكواد» */

/* 🔄 (v429) الثوب الجديد، المرحلة 3: التحويلات المقترحة + أدواتي */

/* 🪪 (v430) بطاقة الصنف + شريط المسار بسبع صفحات */

`;
