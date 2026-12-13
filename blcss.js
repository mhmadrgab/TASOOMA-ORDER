// 🎱 (v432) بلياردو تاسومة: التصميم (صفحة اللعبة bl.html). الألوان من لوحة المنصة فقط، والوضع الليلي على [data-theme=dark].
export const CSS = `
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;overflow:hidden;overscroll-behavior:none;background:#f6eee3;color:#2a1d2c;font:16px/1.6 "Cairo",Tahoma,sans-serif;-webkit-user-select:none;user-select:none}
[data-theme=dark] body,html[data-theme=dark]{background:#141015;color:#f3edf1}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
#bl{position:fixed;inset:0;display:flex;flex-direction:column;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
.bl-top{display:flex;align-items:center;gap:8px;padding:8px 12px;min-height:52px}
.bl-tt{font-size:18px;font-weight:800;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bl-sp{display:none}
.bl-top .tzl-btn{flex:none}
.bl-ib,.bl-bk{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:6px 14px;border-radius:999px;font-size:14px;font-weight:700;text-decoration:none;color:inherit;background:#ebe0d1;border:1px solid #e3d5c3}
.bl-ib[aria-pressed=false]{opacity:.55;text-decoration:line-through}
.bl-ib:focus-visible,.bl-bk:focus-visible,.bl-btn:focus-visible,.bl-fn:focus-visible,.bl-pw:focus-visible{outline:3px solid #8a5a83;outline-offset:2px}
[data-theme=dark] .bl-ib,[data-theme=dark] .bl-bk{background:#261c28;border-color:#382d3b}
.bl-hud{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;padding:0 12px}
.bl-hud[hidden],.bl-ctl[hidden],.bl-ib[hidden]{display:none}
.bl-pl{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 8px;padding:8px 12px;border-radius:16px;background:#fffaf3;border:2px solid #e3d5c3;transition:border-color .25s,box-shadow .25s,opacity .25s;opacity:.72}
.bl-pl b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.bl-nm{display:flex;align-items:center;gap:6px;min-width:0}
.bl-vf{width:1.05em;height:1.05em;flex:none;display:inline-block;vertical-align:-.18em;margin-inline-start:4px}
.bl-lvb{flex:none;display:inline-grid;place-items:center;min-width:24px;height:24px;padding:0 6px;border-radius:999px;font-style:normal;font-size:13px;font-weight:800;line-height:1;background:#5f3a59;color:#fffaf3;font-variant-numeric:tabular-nums}
.bl-lvb[hidden]{display:none}
[data-theme=dark] .bl-lvb{background:#b48aab;color:#141015}
.bl-pl small{font-size:13px;color:#74687a;white-space:nowrap}
.bl-pl.on{opacity:1;border-color:#8a5a83;box-shadow:0 4px 16px rgba(95,58,89,.22)}
[data-theme=dark] .bl-pl{background:#1d1720;border-color:#382d3b}
[data-theme=dark] .bl-pl small{color:#a498a7}
[data-theme=dark] .bl-pl.on{border-color:#b48aab;box-shadow:0 4px 18px rgba(0,0,0,.5)}
.bl-bs{grid-column:1/-1;display:flex;gap:4px;min-height:16px;flex-wrap:wrap}
.bl-b{width:15px;height:15px;border-radius:50%;background:#74687a;box-shadow:inset -2px -2px 3px rgba(0,0,0,.28)}
.bl-b.st{border:3px solid #fffaf3;outline:1px solid #a498a7;outline-offset:-1px}
.bl-b.c1{background:#d99a1c}.bl-b.c2{background:#3d7cc9}.bl-b.c3{background:#c4362b}.bl-b.c4{background:#8a5a83}.bl-b.c5{background:#b8720f}.bl-b.c6{background:#1d8a99}.bl-b.c7{background:#8a2218}.bl-b.c8{background:#141015}
.bl-msg{min-height:30px;padding:2px 14px;text-align:center;font-size:15px;font-weight:700;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}
.bl-msg .w{color:#c4362b}
[data-theme=dark] .bl-msg .w{color:#ec8070}
.bl-stage{flex:1;min-height:0;position:relative}
#bl-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}
.bl-ctl{display:grid;grid-template-columns:52px 52px minmax(0,1fr) 52px;gap:10px;align-items:center;padding:8px 12px 12px;max-width:640px;width:100%;margin:0 auto;direction:ltr}
.bl-fn{height:52px;border-radius:16px;font-size:26px;font-weight:800;line-height:1;background:#ebe0d1;border:1px solid #e3d5c3}
[data-theme=dark] .bl-fn{background:#261c28;border-color:#382d3b}
.bl-pw{position:relative;height:52px;border-radius:16px;overflow:hidden;background:#ebe0d1;border:1px solid #e3d5c3;touch-action:none;cursor:ew-resize}
[data-theme=dark] .bl-pw{background:#261c28;border-color:#382d3b}
.bl-pw i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#a4b46e,#d99a1c 60%,#c4362b)}
.bl-pw span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;pointer-events:none;direction:rtl}
.bl-pw.off{opacity:.45;cursor:default}
.bl-ov{position:fixed;inset:0;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(20,16,21,.55);z-index:5;overflow:auto}
.bl-ov.on{display:flex}
.bl-card{width:min(430px,100%);background:#fffaf3;border-radius:24px;padding:24px 22px;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.35);animation:bl-in .28s ease-out}
[data-theme=dark] .bl-card{background:#1d1720;border:1px solid #382d3b}
@keyframes bl-in{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.bl-card{animation:none}}
.bl-card h1{margin:0 0 6px;font-size:26px;font-weight:800;color:#5f3a59}
[data-theme=dark] .bl-card h1{color:#e3c8dd}
.bl-card p{margin:0 0 16px;font-size:15px;line-height:1.8;color:#74687a}
[data-theme=dark] .bl-card p{color:#a498a7}
.bl-card small{display:block;margin-top:12px;font-size:13px;line-height:1.7;color:#74687a}
[data-theme=dark] .bl-card small{color:#a498a7}
.bl-btn{display:flex;width:100%;align-items:center;justify-content:center;min-height:52px;margin:10px 0 0;padding:10px 16px;border-radius:16px;font-size:17px;font-weight:800;background:#5f3a59;color:#fffaf3;transition:transform .12s,filter .15s}
.bl-btn:hover{filter:brightness(1.1)}.bl-btn:active{transform:scale(.98)}
.bl-btn.s{background:#ebe0d1;color:#2a1d2c}
[data-theme=dark] .bl-btn{background:#8a5a83}
[data-theme=dark] .bl-btn.s{background:#261c28;color:#f3edf1}
.bl-btn[disabled]{opacity:.5;cursor:default}
.bl-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:10px}
.bl-row .bl-btn{margin:0;width:auto;padding-inline:22px}
.bl-in{font:inherit;font-size:20px;font-weight:800;letter-spacing:4px;text-align:center;min-height:52px;border-radius:16px;border:2px solid #e3d5c3;background:#ffffff;color:#2a1d2c;text-transform:uppercase;min-width:0;width:100%;direction:ltr;-webkit-user-select:text;user-select:text}
[data-theme=dark] .bl-in{background:#141015;border-color:#382d3b;color:#f3edf1}
.bl-code{display:block;margin:6px 0 12px;font-size:40px;font-weight:800;letter-spacing:8px;color:#5f3a59;direction:ltr;-webkit-user-select:text;user-select:text}
[data-theme=dark] .bl-code{color:#e3c8dd}
.bl-er{min-height:22px;margin-top:8px;font-size:14px;font-weight:700;color:#c4362b}
[data-theme=dark] .bl-er{color:#ec8070}
.bl-win{font-size:30px}
.bl-card.w{width:min(640px,100%);max-height:100%;overflow:auto}
.bl-card h2{margin:18px 0 8px;font-size:17px;font-weight:800;text-align:start}
.bl-pf{margin:4px 0 6px;padding:12px 14px;border-radius:18px;background:#f6eee3;border:1px solid #e3d5c3;text-align:start}
.bl-pf>b{display:block;font-size:17px;font-weight:800;margin-bottom:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
[data-theme=dark] .bl-pf{background:#261c28;border-color:#382d3b}
.bl-xpw{text-align:start}
.bl-xpl{display:flex;align-items:center;gap:6px;font-size:15px;font-weight:700}
.bl-xpl i{flex:1}
.bl-xpl bdi{font-size:17px;font-weight:800;color:#5f3a59;font-variant-numeric:tabular-nums}
[data-theme=dark] .bl-xpl bdi{color:#e3c8dd}
.bl-xp{height:10px;margin-top:8px;border-radius:999px;background:#e3d5c3;overflow:hidden}
.bl-xp i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#8a5a83,#d99a1c);transition:width .8s cubic-bezier(.2,.8,.2,1)}
[dir=rtl] .bl-xp i{background:linear-gradient(270deg,#8a5a83,#d99a1c)}
[data-theme=dark] .bl-xp{background:#382d3b}
.bl-card .bl-xpw small{margin-top:6px}
.bl-gain{display:flex;align-items:baseline;justify-content:center;gap:8px;margin:2px 0 4px;color:#b8720f;font-weight:800;animation:bl-pop .5s cubic-bezier(.2,1.4,.4,1)}
.bl-gain b{font-size:46px;line-height:1.1;font-variant-numeric:tabular-nums}
.bl-gain span{font-size:18px}
[data-theme=dark] .bl-gain{color:#f6c770}
@keyframes bl-pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
.bl-parts{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0 0 12px}
.bl-parts>span{padding:3px 10px;border-radius:999px;font-size:13px;font-weight:700;background:#fff1d6;color:#8a5a00}
[data-theme=dark] .bl-parts>span{background:#3a2a08;color:#f6c770}
.bl-up{margin:0 0 10px;padding:10px 12px;border-radius:16px;background:#e9ecd9;color:#3f4a22;animation:bl-pop .5s cubic-bezier(.2,1.4,.4,1)}
.bl-up b{display:block;font-size:18px;font-weight:800}
.bl-card .bl-up small{margin-top:2px;color:inherit}.bl-up i{font-style:normal}
[data-theme=dark] .bl-up{background:#262a1b;color:#d3dcae}
.bl-its{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.bl-its.t{grid-template-columns:repeat(3,minmax(0,1fr))}
.bl-it{display:block;padding:10px;border-radius:16px;background:#f6eee3;border:2px solid #e3d5c3;text-align:center;transition:border-color .2s,transform .12s}
.bl-it:not([disabled]):hover{border-color:#b48aab}.bl-it:not([disabled]):active{transform:scale(.98)}
.bl-it:focus-visible{outline:3px solid #8a5a83;outline-offset:2px}
.bl-it.on{border-color:#8a5a83;background:#f2e5ee}
.bl-it.lk{cursor:default}.bl-it.lk .bl-pv{opacity:.5}.bl-it.lk b{opacity:.7}
.bl-it b{display:block;font-size:14px;font-weight:800;margin-top:4px}
.bl-card .bl-it small{margin-top:0;font-size:12.5px}
.bl-it.on small{color:#5f3a59;font-weight:700}
.bl-pv{display:block;width:100%;height:26px}
/* 🛒 (v461) متجر */
.bl-st{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px;padding-top:14px;border-top:2px dashed #e3d5c3}.bl-st h2{margin:0}
.bl-card .bl-sp2{margin:6px 0 4px}.bl-card h3{font-size:14px;font-weight:800;margin:12px 0 6px;color:#5f3a59}
.bl-it.bl-sh{background:#fff1d6;border-color:#f6c770}.bl-it.bl-sh.on{border-color:#b8720f;background:#fff1d6}.bl-it.bl-sh:not([disabled]):hover{border-color:#d99a1c}
.bl-card .bl-it .bl-pr{display:flex;align-items:center;justify-content:center;gap:4px;font-weight:800;color:#8a5a00}.bl-pr .bl-coin{width:16px;height:16px}
.bl-note{background:#f2e5ee;border-radius:12px;padding:8px 12px;font-weight:700;color:#5f3a59}
.bl-card .bl-bn{font-size:17px;font-weight:800;margin:2px 0}.bl-card .bl-pvb{height:40px;margin:8px 0}.bl-card .bl-pvb[data-k=tab]{height:auto;aspect-ratio:1088/588;max-width:340px;margin:8px auto}
[data-theme=dark] .bl-it.bl-sh{background:#3a2a08;border-color:#8a5a00}[data-theme=dark] .bl-it.bl-sh.on{border-color:#f6c770}[data-theme=dark] .bl-card .bl-it .bl-pr{color:#f6c770}
[data-theme=dark] .bl-st{border-color:#382d3b}[data-theme=dark] .bl-card h3{color:#e3c8dd}[data-theme=dark] .bl-note{background:#3d2b40;color:#e3c8dd}
.bl-its.t .bl-pv{height:auto;aspect-ratio:1088/588}
[data-theme=dark] .bl-it{background:#261c28;border-color:#382d3b}
[data-theme=dark] .bl-it.on{border-color:#b48aab;background:#3d2b40}
[data-theme=dark] .bl-it.on small{color:#e3c8dd}
/* 🪙 (v450) العملات: الرصيد، الطاولات، الجائزة، طيران العملات، شاشة «ضد» */
.bl-coin{width:1.15em;height:1.15em;flex:none;display:inline-block;vertical-align:-.22em}
.bl-cnr{display:inline-flex;align-items:center;gap:6px;margin-top:10px;padding:4px 14px 4px 10px;border-radius:999px;background:#fff1d6;border:1px solid #f6c770;color:#8a5a00;font-weight:800;line-height:1.5}
.bl-cnr .bl-coin{width:22px;height:22px}
.bl-cnr b{font-size:17px;font-variant-numeric:tabular-nums}
.bl-cnr span{font-size:13px}
.bl-cnr.up{animation:bl-pop .5s cubic-bezier(.2,1.4,.4,1)}
.bl-card>.bl-cnr{margin:0 0 10px}
#bl-xpb .bl-cnr{margin-top:8px}
[data-theme=dark] .bl-cnr{background:#3a2a08;border-color:#8a5a00;color:#f6c770}
.bl-tbl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 4px}
.bl-tb{display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 8px;border-radius:16px;background:#f6eee3;border:2px solid #e3d5c3;transition:border-color .2s,transform .12s}
.bl-tb:not([disabled]):hover{border-color:#d99a1c}.bl-tb:not([disabled]):active{transform:scale(.98)}
.bl-tb:focus-visible{outline:3px solid #8a5a83;outline-offset:2px}
.bl-tb b{font-size:14px;font-weight:800}
.bl-tbs{display:inline-flex;align-items:center;gap:6px;font-size:24px;font-weight:900;line-height:1.3;color:#8a5a00;font-variant-numeric:tabular-nums}
.bl-card .bl-tb small{margin-top:0;font-size:12.5px}
.bl-tb.lk{cursor:default;opacity:.55}
[data-theme=dark] .bl-tb{background:#261c28;border-color:#382d3b}
[data-theme=dark] .bl-tbs{color:#f6c770}
.bl-card p.bl-tbi{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-weight:700;color:#8a5a00}
.bl-tbi .bl-coin{width:22px;height:22px}.bl-tbi i{font-style:normal}
[data-theme=dark] .bl-card p.bl-tbi{color:#f6c770}
.bl-pot{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin:0 0 6px;color:#8a5a00;font-weight:800;animation:bl-pop .5s cubic-bezier(.2,1.4,.4,1)}
.bl-pot b{font-size:34px;line-height:1.2;font-variant-numeric:tabular-nums}
.bl-pot .bl-coin{width:34px;height:34px}
.bl-pot.lo{font-size:15px;color:#74687a}.bl-pot.lo .bl-coin{width:22px;height:22px;opacity:.6}
[data-theme=dark] .bl-pot{color:#f6c770}[data-theme=dark] .bl-pot.lo{color:#a498a7}
.bl-card p.bl-gift{display:flex;gap:8px;align-items:flex-start;text-align:start;padding:10px 12px;border-radius:14px;background:#fff1d6;color:#8a5a00;font-weight:700;font-size:14px}
.bl-gift .bl-coin{width:22px;height:22px;margin-top:2px}
[data-theme=dark] .bl-card p.bl-gift{background:#3a2a08;color:#f6c770}
.bl-fly{position:fixed;z-index:9;width:26px;height:26px;pointer-events:none;animation:bl-fly .95s cubic-bezier(.5,-.3,.6,1) both}
.bl-fly .bl-coin{width:26px;height:26px;filter:drop-shadow(0 2px 4px rgba(20,16,21,.4))}
@keyframes bl-fly{0%{transform:translate(0,0) scale(.4);opacity:0}18%{opacity:1;transform:translate(0,-30px) scale(1.15)}100%{transform:translate(var(--x),var(--y)) scale(.55);opacity:.3}}
.bl-vs{position:relative;width:min(560px,100%);display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;padding:30px 18px 24px;border-radius:28px;background:linear-gradient(135deg,#5f3a59,#2a1d2c 55%,#141015);color:#fffaf3;box-shadow:0 22px 70px rgba(0,0,0,.45);cursor:pointer;overflow:hidden;outline:none}
.bl-vs::before{content:"";position:absolute;inset:-60%;background:conic-gradient(from 0deg,rgba(246,199,112,0),rgba(246,199,112,.2),rgba(246,199,112,0) 30%);animation:bl-spin 3.2s linear infinite;pointer-events:none}
.bl-vsp{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;animation:bl-vsa .55s cubic-bezier(.2,1.2,.4,1) both}
.bl-vsp.b{animation-name:bl-vsb}
.bl-vsp b{display:flex;align-items:center;max-width:100%;font-size:19px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-vsp .bl-lvb{width:auto;min-width:34px;height:34px;font-size:16px;background:#f6c770;color:#2a1d2c}
.bl-vsp small{font-size:12px;color:#e3c8dd}
.bl-vsx{position:relative;font-style:normal;font-size:42px;font-weight:900;line-height:1;color:#f6c770;text-shadow:0 4px 18px rgba(217,154,28,.55);animation:bl-vsx .6s .3s cubic-bezier(.2,1.6,.4,1) both}
.bl-vsm{position:relative;grid-column:1/-1;display:flex;flex-direction:column;align-items:center;gap:2px;margin-top:12px;animation:bl-in .4s .65s both}
.bl-vspot{display:inline-flex;align-items:center;gap:8px;padding:4px 18px;border-radius:999px;background:rgba(246,199,112,.16);border:1px solid rgba(246,199,112,.5);font-size:26px;font-weight:900;color:#f6c770;font-variant-numeric:tabular-nums}
.bl-vspot .bl-coin{width:28px;height:28px}
.bl-vsm b{font-size:15px;font-weight:800}
.bl-vsm small{font-size:12.5px;color:#e3c8dd}
@keyframes bl-vsa{from{transform:translateX(70px);opacity:0}to{transform:none;opacity:1}}
@keyframes bl-vsb{from{transform:translateX(-70px);opacity:0}to{transform:none;opacity:1}}
@keyframes bl-vsx{from{transform:scale(2.6) rotate(-8deg);opacity:0}to{transform:none;opacity:1}}
@keyframes bl-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.bl-vs::before,.bl-vsp,.bl-vsx,.bl-vsm,.bl-pot,.bl-cnr.up{animation:none}.bl-fly{display:none}}
@media (max-width:480px){.bl-vs{padding:24px 12px 18px;gap:6px}.bl-vsx{font-size:32px}.bl-vsp b{font-size:15px}.bl-tbs{font-size:20px}.bl-pot b{font-size:28px}}
@media (prefers-reduced-motion:reduce){.bl-gain,.bl-up{animation:none}.bl-xp i{transition:none}}
@media (max-width:480px){.bl-top{gap:6px;padding:8px}.bl-tt{font-size:16px}.bl-ib,.bl-bk{padding:6px 10px;font-size:13px;min-height:38px}.bl-top .tzl-t{display:none}.bl-hud{padding:0 8px}.bl-pl{padding:6px 10px;grid-template-columns:minmax(0,1fr)}.bl-its.t{grid-template-columns:repeat(2,minmax(0,1fr))}.bl-card{padding:20px 16px}.bl-gain b{font-size:40px}}
@media (max-height:520px){.bl-top{min-height:40px;padding:4px 12px}.bl-pl{padding:4px 10px;grid-template-columns:minmax(0,auto) auto minmax(0,1fr)}.bl-bs{grid-column:auto;min-height:0;justify-content:flex-end}.bl-ctl{padding:4px 12px 6px}.bl-fn,.bl-pw{height:42px}.bl-msg{min-height:24px;font-size:14px}}

/* (v461) الدوران: زر بكرة بيضاء صغيرة ونقطة حمراء، ولوحة بكرة كبيرة تختار منها مكان الضرب */
.bl-spw{position:relative;height:52px}
.bl-spb{position:relative;width:52px;height:52px;border-radius:16px;background:#ebe0d1;border:1px solid #e3d5c3;padding:0}
.bl-spb::before{content:"";position:absolute;inset:9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffffff,#f6eee3 55%,#e3d5c3);box-shadow:inset 0 -2px 4px rgba(0,0,0,.15)}
.bl-spb i{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#c4362b;box-shadow:0 0 0 2px rgba(196,54,43,.25)}
.bl-spb.on{border-color:#d99a1c;box-shadow:0 0 0 2px rgba(217,154,28,.35)}
.bl-spb:disabled{opacity:.45}
.bl-spb:focus-visible{outline:3px solid #8a5a83;outline-offset:2px}
[data-theme=dark] .bl-spb{background:#261c28;border-color:#382d3b}
.bl-spp{position:absolute;left:0;bottom:62px;z-index:30;width:230px;padding:14px;border-radius:20px;background:#fffaf3;border:1px solid #e3d5c3;box-shadow:0 18px 40px rgba(20,16,21,.28);display:flex;flex-direction:column;align-items:center;gap:8px;direction:rtl;text-align:center}
.bl-spp[hidden]{display:none}
.bl-spp b{font-size:15px}
.bl-spp small{font-size:13px;color:#74687a;min-height:18px}
.bl-spp .bl-btn{min-height:40px;font-size:14px;width:100%}
[data-theme=dark] .bl-spp{background:#1d1720;border-color:#382d3b}
[data-theme=dark] .bl-spp small{color:#a498a7}
.bl-spg{position:relative;width:170px;height:170px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#ffffff,#f6eee3 50%,#e3d5c3 85%,#a498a7);box-shadow:inset 0 -8px 18px rgba(20,16,21,.18),0 6px 14px rgba(20,16,21,.18);touch-action:none;cursor:crosshair;direction:ltr}
.bl-spg::before,.bl-spg::after{content:"";position:absolute;background:rgba(116,104,122,.35)}
.bl-spg::before{left:50%;top:12%;bottom:12%;width:1px}
.bl-spg::after{top:50%;left:12%;right:12%;height:1px}
.bl-spg:focus-visible{outline:3px solid #8a5a83;outline-offset:3px}
.bl-spg em{position:absolute;font-style:normal;font-size:11px;font-weight:700;color:#74687a;pointer-events:none}
.bl-spg .u{top:6px;left:50%;transform:translateX(-50%)}.bl-spg .d{bottom:6px;left:50%;transform:translateX(-50%)}
.bl-spg .l{left:8px;top:50%;transform:translateY(-50%)}.bl-spg .r{right:8px;top:50%;transform:translateY(-50%)}
.bl-spg i{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#c4362b;border:3px solid #fffaf3;box-shadow:0 2px 6px rgba(20,16,21,.35);pointer-events:none;transition:left .08s,top .08s}
@media (max-height:520px){.bl-spw,.bl-spb{height:42px}.bl-spb{width:42px}.bl-spb::before{inset:7px}.bl-spp{bottom:50px}.bl-spg{width:130px;height:130px}}
@media (prefers-reduced-motion:reduce){.bl-spg i{transition:none}}
`;
