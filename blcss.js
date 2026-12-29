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
.bl-wrn{position:absolute;left:50%;bottom:26px;z-index:4;width:max-content;max-width:min(330px,calc(100% - 40px));padding:8px 16px;border-radius:14px;background:rgba(29,23,32,.94);border:1px solid #ec8070;color:#fffaf3;font-size:15px;box-shadow:0 10px 30px rgba(0,0,0,.45);font-weight:700;line-height:1.5;text-align:center;pointer-events:none;opacity:0;visibility:hidden;transform:translate(-50%,0);transition:opacity .15s}.bl-wrn.on{opacity:1;visibility:visible}
.bl-msg{min-height:30px;padding:2px 14px;text-align:center;font-size:15px;font-weight:700;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}
.bl-msg .w{color:#c4362b}
[data-theme=dark] .bl-msg .w{color:#ec8070}
.bl-stage{flex:1;min-height:0;position:relative}
.bl-tw{position:absolute;inset:0}
.bl-tw canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.bl-tw #bl-cv{touch-action:none;cursor:crosshair;pointer-events:auto}
/* (v549) الماسورة الشفافة: الخلفية تحت الكرات، والزجاج والأغطية النحاسية فوقها */
.bl-tube,.bl-tubef{position:absolute;pointer-events:none;border-radius:999px;transition:opacity .4s}
.bl-tube{background:linear-gradient(90deg,rgba(20,16,21,.85),rgba(56,45,59,.62) 30%,rgba(56,45,59,.5) 60%,rgba(20,16,21,.88));box-shadow:0 10px 26px rgba(0,0,0,.5)}
.bl-tubef{background:linear-gradient(90deg,rgba(255,250,243,.1),rgba(255,250,243,.44) 13%,rgba(255,250,243,.07) 25%,rgba(255,250,243,0) 58%,rgba(255,250,243,.16) 84%,rgba(255,250,243,.05));box-shadow:inset 0 0 0 1.5px rgba(255,250,243,.3),inset 0 0 10px rgba(20,16,21,.55)}
.bl-tubef i{position:absolute;left:-2px;right:-2px;height:calc(var(--d)*.55 + 5px);background:linear-gradient(90deg,#8a5a00,#f6c770 22%,#fff1d6 32%,#d99a1c 55%,#8a5a00 88%,#3a2a08);box-shadow:0 2px 5px rgba(0,0,0,.5)}
.bl-tubef .t{top:-3px;border-radius:999px 999px 4px 4px}.bl-tubef .b{bottom:-3px;height:10px;border-radius:4px 4px 999px 999px}
.bl-tubef .j{top:calc(var(--d)*.1);left:calc(-1*var(--g));right:auto;width:calc(var(--g) + 2px);height:calc(var(--d)*.4 + 4px);border-radius:3px;background:linear-gradient(#8a5a00,#f6c770 25%,#fff1d6 36%,#d99a1c 60%,#3a2a08);z-index:-1}
.bl-clk{position:absolute;left:0;bottom:0;height:4px;border-radius:0 4px 4px 0;background:#a4b46e;transition:width .5s linear}
.bl-clk.w{background:#ec8070}.bl-clk[hidden]{display:none}
.bl-tst{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:8;width:max-content;max-width:calc(100vw - 32px);padding:10px 18px;border-radius:14px;background:#fffaf3;color:#2a1d2c;font-size:15px;font-weight:700;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.bl-tst[hidden]{display:none}
.bl-ctl{display:grid;grid-template-columns:52px 52px minmax(0,1fr) 52px;gap:10px;align-items:center;padding:8px 12px 12px;max-width:640px;width:100%;margin:0 auto;direction:ltr}
.bl-fn{height:52px;border-radius:16px;font-size:26px;font-weight:800;line-height:1;background:#ebe0d1;border:1px solid #e3d5c3}
[data-theme=dark] .bl-fn{background:#261c28;border-color:#382d3b}
.bl-pw{position:relative;height:52px;border-radius:16px;overflow:hidden;background:#ebe0d1;border:1px solid #e3d5c3;touch-action:none;cursor:ew-resize}
[data-theme=dark] .bl-pw{background:#261c28;border-color:#382d3b}
.bl-pw i{position:absolute;left:0;top:0;bottom:0;width:calc(var(--p,0)*100%);background:linear-gradient(90deg,#a4b46e,#d99a1c 60%,#c4362b)}
.bl-pw span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;pointer-events:none;direction:rtl}
.bl-pw.off{opacity:.45;cursor:default}
.bl-ov{position:fixed;inset:0;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(20,16,21,.55);z-index:5;overflow:auto}
.bl-ov.on{display:flex}
.bl-card{width:min(430px,100%);background:#fffaf3;border-radius:24px;padding:24px 22px;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.35);animation:bl-in .28s ease-out}
[data-theme=dark] .bl-card{background:#1d1720;border:1px solid #382d3b}
@keyframes bl-in{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.bl-card{animation:none}}
/* 💬🪪 (v465) رسائل الماتش وبطاقة اللاعب */
.bl-pl{position:relative;cursor:pointer;overflow:hidden}
.bl-pl:focus-visible,.bl-pf[data-a]:focus-visible,.bl-chp button:focus-visible,.bl-pcx:focus-visible{outline:3px solid #b48aab;outline-offset:2px}
.bl-pf[data-a]{cursor:pointer;position:relative}
.bl-pfc{position:absolute;top:10px;inset-inline-end:12px;font-size:12px;font-weight:700;color:#b48aab}
#bl-chb{gap:6px}
#bl-chb svg{flex:none}
@media (max-width:520px){#bl-chb span{display:none}#bl-chb{padding-inline:12px}}
.bl-hud{position:relative}
#bl-u1{inset-inline-start:calc(50% + 12px)}
.bl-bub{position:absolute;bottom:6px;inset-inline-start:22px;z-index:4;max-width:calc(50% - 32px);padding:4px 12px;border-radius:14px;font-size:14px;font-weight:700;line-height:1.4;background:#fffaf3;color:#2a1d2c;box-shadow:0 8px 24px rgba(0,0,0,.45);pointer-events:none}
.bl-bub.on{animation:bl-bub .25s ease-out}
@keyframes bl-bub{from{transform:translateY(-6px) scale(.85)}to{transform:none}}
.bl-chp{position:fixed;top:58px;inset-inline-end:12px;z-index:7;display:grid;grid-template-columns:1fr 1fr;gap:6px;width:min(330px,calc(100vw - 24px));padding:10px;border-radius:18px;background:rgba(29,23,32,.95);border:1px solid #5f3a59;box-shadow:0 18px 50px rgba(0,0,0,.55);animation:bl-in .2s ease-out}
.bl-chp[hidden]{display:none}
.bl-chp button{min-height:44px;padding:6px 10px;border-radius:12px;font-size:14px;font-weight:700;background:#261c28;color:#f3edf1;border:1px solid #382d3b;transition:background .15s,transform .1s}
.bl-chp button:hover{background:#3d2b40}.bl-chp button:active{transform:scale(.97)}
.bl-pc{position:fixed;inset:0;z-index:7;display:flex;align-items:center;justify-content:center;padding:18px;pointer-events:none}
.bl-pc[hidden]{display:none}
.bl-pcc{pointer-events:auto;position:relative;width:min(340px,100%);padding:26px 20px 18px;border-radius:24px;text-align:center;color:#f3edf1;background:linear-gradient(160deg,#3d2b40,#1d1720 60%);border:1px solid #5f3a59;box-shadow:0 24px 70px rgba(0,0,0,.65);animation:bl-in .25s ease-out}
.bl-pcx{position:absolute;top:10px;inset-inline-end:10px;width:36px;height:36px;border-radius:50%;font-size:22px;line-height:1;background:#261c28;color:#e3c8dd}
.bl-pca{width:84px;height:84px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;font-size:38px;font-weight:800;color:#2a1d2c;background:radial-gradient(circle at 35% 30%,#fff1d6,#f6c770 45%,#b8720f);box-shadow:0 0 0 4px #5f3a59,0 10px 26px rgba(0,0,0,.5)}
.bl-pca.e8{background:radial-gradient(circle at 35% 30%,#5f3a59,#141015 60%)}
.bl-pca.e8 b{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#fffaf3;color:#141015;font-size:24px}
.bl-pcc h2{margin:0;font-size:20px;font-weight:800;line-height:1.4;color:#fffaf3}
.bl-pcr{margin:4px 0 0;font-size:14px;font-weight:700;color:#e3c8dd}
.bl-pcr .bl-lvb{vertical-align:middle}
.bl-pcs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:16px 0 10px}
.bl-pcs div{padding:8px 2px;border-radius:14px;background:rgba(20,16,21,.55);border:1px solid #382d3b}
.bl-pcs b{display:block;font-size:18px;font-weight:800;color:#f6c770;line-height:1.3}
.bl-pcs span{font-size:12px;color:#a498a7}
.bl-pcb{height:6px;border-radius:999px;background:#382d3b;overflow:hidden}
.bl-pcb i{display:block;height:100%;background:linear-gradient(90deg,#8a5a83,#f6c770)}
.bl-pcm{display:inline-flex;align-items:center;gap:6px;margin:12px 0 0;padding:4px 12px;border-radius:999px;background:#3a2a08;color:#f6c770;font-weight:800}
.bl-pcq{margin:10px 0 0;font-size:13px;color:#a498a7}
.bl-pcw{margin:14px 0 0;font-size:14px;color:#a498a7}
@media (prefers-reduced-motion:reduce){.bl-bub.on{animation:none}.bl-chp,.bl-pcc{animation:none}}
/* 🎱 (صالة) غرفة داكنة ومصباح فوق الطاولة */
#bl{overflow:hidden;background:radial-gradient(ellipse 75% 65% at 50% 55%,#3d2b40 0%,#261c28 40%,#141015 80%)}
.bl-stage::before{content:"";position:absolute;inset:-4% 2%;pointer-events:none;background:radial-gradient(ellipse 52% 48% at 50% 52%,rgba(246,199,112,.14),rgba(246,199,112,0) 72%)}
/* (v555) الصالة: صورة مجسّمة خلف القائمة */
#bl .bl-top{position:relative}#bl.bl-tilt .bl-top{z-index:6}
.bl-hero{position:absolute;inset:0;opacity:0;visibility:hidden;pointer-events:none;background:#141015;transition:opacity .5s,visibility 0s .5s}
#bl.bl-tilt .bl-hero,#bl.bl-intro .bl-hero{opacity:1;visibility:visible;transition:opacity .5s}
.bl-hero img{display:block;width:100%;height:100%;object-fit:cover;object-position:36% 60%}
.bl-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,16,21,0) 48%,rgba(20,16,21,.62) 82%)}
.bl-tw{transition:opacity .5s}#bl.bl-tilt .bl-tw,#bl.bl-intro .bl-tw{opacity:0}
.bl-mn{display:flex;flex-direction:column;align-items:center;gap:14px;width:min(430px,100%);max-height:100%}.bl-mn .bl-card{width:100%;min-height:0;overflow:auto;padding:16px 18px}
.bl-card .bl-logo,.bl-mn .bl-logo{margin:0;flex:none;line-height:0}.bl-logo img,.bl-itl img{display:block;width:min(290px,60vw);height:auto;filter:drop-shadow(0 10px 22px rgba(0,0,0,.45))}
.bl-how{margin-top:12px;text-align:start}.bl-how summary{cursor:pointer;text-align:center;min-height:40px;line-height:40px;font-size:15px;font-weight:700;color:#cfb1c8;list-style:none}.bl-how summary::-webkit-details-marker{display:none}.bl-how summary:focus-visible{outline:3px solid #b48aab;border-radius:12px}.bl-card .bl-how small{margin-top:8px}
#bl .bl-ov{transition:opacity .5s}
#bl.bl-tilt .bl-ov{background:none}
#bl.bl-tilt .bl-card{background:rgba(29,23,32,.84);border-color:#5f3a59;box-shadow:0 24px 70px rgba(0,0,0,.6);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
#bl.bl-tilt .bl-card h1{font-size:28px;background:linear-gradient(100deg,#d99a1c,#fff1d6 45%,#f6c770 60%,#d99a1c);-webkit-background-clip:text;background-clip:text;color:transparent}
@media (max-width:899px){#bl.bl-tilt .bl-ov{align-items:flex-end}#bl.bl-tilt .bl-ov>.bl-card{max-height:62vh;overflow:auto}.bl-mn{height:100%;justify-content:space-between;padding-top:46px}.bl-mn .bl-card{max-height:56vh;padding:14px 16px}.bl-mn .bl-btn{min-height:48px;margin-top:8px}
.bl-hero img{height:50%;object-position:25% 50%}.bl-hero::after{background:linear-gradient(rgba(20,16,21,.5) 6%,rgba(20,16,21,.42) 22%,rgba(20,16,21,0) 30%,rgba(20,16,21,0) 38%,#141015 50%)}}
@media (min-width:900px){#bl.bl-tilt .bl-ov{justify-content:flex-start;padding-inline:6vw}[dir=ltr] #bl.bl-tilt .bl-ov{justify-content:flex-end}}
/* الافتتاحية */
.bl-intro{position:fixed;inset:0;z-index:9;display:none;cursor:pointer}
#bl.bl-intro .bl-intro{display:block}
.bl-icv{position:absolute;inset:0;background:#141015;transition:opacity .9s ease-out}
#bl.bl-in1 .bl-icv{opacity:0;animation:bl-lit 1s linear}
@keyframes bl-lit{0%{opacity:1}10%{opacity:.45}18%{opacity:.92}30%{opacity:.2}40%{opacity:.7}100%{opacity:0}}
.bl-itl{position:absolute;top:0;bottom:0;right:6vw;width:min(430px,88vw);display:flex;align-items:center;justify-content:center;opacity:0;transform:scale(1.12);transition:opacity .45s,transform .7s cubic-bezier(.2,.8,.2,1)}
#bl.bl-in3 .bl-itl{opacity:1;transform:none}.bl-itl img{width:min(430px,70vw)}
@media (max-width:899px){.bl-itl{right:0;left:0;width:auto;bottom:auto;top:64px}}
.bl-iskip{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:0;right:0;text-align:center;font-size:13px;color:#a498a7}
#bl.bl-intro .bl-top,#bl.bl-intro .bl-ov{opacity:0;pointer-events:none}
#bl .bl-top{transition:opacity .6s}
@media (prefers-reduced-motion:reduce){.bl-tw,.bl-itl,.bl-hero,#bl .bl-ov{transition:none!important}}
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
.bl-card .bl-bn{font-size:17px;font-weight:800;margin:2px 0}.bl-card .bl-pvb{height:40px;margin:8px 0}.bl-card .bl-pvb[data-k=tab]{height:auto;aspect-ratio:1092/592;max-width:340px;margin:8px auto}
[data-theme=dark] .bl-it.bl-sh{background:#3a2a08;border-color:#8a5a00}[data-theme=dark] .bl-it.bl-sh.on{border-color:#f6c770}[data-theme=dark] .bl-card .bl-it .bl-pr{color:#f6c770}
[data-theme=dark] .bl-st{border-color:#382d3b}[data-theme=dark] .bl-card h3{color:#e3c8dd}[data-theme=dark] .bl-note{background:#3d2b40;color:#e3c8dd}
.bl-its.t .bl-pv{height:auto;aspect-ratio:1092/592}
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
/* (v549) لا يتداخل العنوان مع بطاقة القائمة، والجوال بالعرض: شريط واحد أعلى الشاشة، والأزرار عمود بالجانب، فتكبر الطاولة */
#bl.bl-tilt .bl-tt{visibility:hidden}.bl-pw span{text-align:center;line-height:1.25;padding:0 8px}@media (max-width:480px){.bl-tt{visibility:hidden}}
@media (max-height:520px) and (orientation:landscape){
#bl.bl-tilt .bl-ov>.bl-card{max-height:92vh}#bl.bl-tilt .bl-ov{padding:10px 14px;align-items:center}.bl-mn{flex-direction:row;justify-content:space-between;width:100%;height:100%;padding-top:0}.bl-mn .bl-card{width:min(400px,50vw);max-height:calc(100% - 46px);align-self:flex-end}.bl-mn .bl-logo{order:2;align-self:flex-start;margin-top:46px}[dir=ltr] .bl-mn .bl-logo{order:0}.bl-logo img{width:25vw}.bl-hero img{height:100%;object-position:36% 60%}.bl-hero::after{background:linear-gradient(90deg,rgba(20,16,21,0) 40%,rgba(20,16,21,.62) 80%)}
/* (v556) بالعرض: القوة بطول الشاشة لليد اليسرى، والدوران والتصويب الدقيق لليمنى، وشريط واحد فوق، والطاولة تأخذ الباقي */
#bl:not(.bl-tilt){direction:ltr;display:grid;grid-template-columns:62px minmax(0,1fr) 62px;grid-template-rows:46px 56px minmax(0,1fr) 54px 62px;grid-template-areas:"h h h" "p s q" "p s ." "p s r" "p s l"}
[dir=rtl] #bl:not(.bl-tilt)>:not(.bl-ctl){direction:rtl}
#bl:not(.bl-tilt) .bl-top,#bl:not(.bl-tilt) .bl-hud,#bl:not(.bl-tilt) .bl-msg{grid-area:h}#bl:not(.bl-tilt) .bl-stage{grid-area:s}
#bl:not(.bl-tilt) .bl-hud{margin-inline:96px 142px}
#bl:not(.bl-tilt) .bl-hud{padding:3px 0 0;grid-template-columns:minmax(0,1fr) 168px minmax(0,1fr);align-items:center}#bl:not(.bl-tilt) #bl-p1{grid-column:3}
#bl:not(.bl-tilt) .bl-msg{min-height:0;padding:0;margin-inline:calc(50% - 107px) calc(50% - 61px);font-size:13.5px;line-height:1.35;gap:0 6px;pointer-events:none}
#bl:not(.bl-tilt) .bl-ctl:not([hidden]){display:contents}
#bl:not(.bl-tilt) .bl-pw{grid-area:p;width:46px;height:auto;margin:6px 8px 10px;cursor:ns-resize}
#bl:not(.bl-tilt) .bl-spw{grid-area:q;width:46px;height:46px;margin:6px 8px 4px}#bl:not(.bl-tilt) #bl-r{grid-area:r;margin:0 8px 8px}#bl:not(.bl-tilt) #bl-l{grid-area:l;margin:0 8px 10px}
#bl:not(.bl-tilt) .bl-spb{width:46px;height:46px}#bl:not(.bl-tilt) .bl-fn{width:46px;height:46px}
#bl:not(.bl-tilt) .bl-pw i{right:0;width:auto;bottom:auto;height:calc(var(--p,0)*100%);background:linear-gradient(#a4b46e,#d99a1c 60%,#c4362b)}#bl:not(.bl-tilt) .bl-pw span{display:none}
#bl:not(.bl-tilt) .bl-pq{display:block}#bl:not(.bl-tilt) .bl-pw em{inset:auto 0 6px}
#bl:not(.bl-tilt) .bl-spp{bottom:auto;top:0;left:auto;right:54px}#bl:not(.bl-tilt) .bl-chp{top:48px}
#bl:not(.bl-tilt) .bl-tst{bottom:18px}#bl:not(.bl-tilt) .bl-eye{display:none}
}
@media (max-height:520px) and (max-width:739px) and (orientation:landscape){
#bl:not(.bl-tilt){grid-template-columns:62px minmax(0,1fr);grid-template-rows:46px 54px minmax(0,1fr) 52px 60px;grid-template-areas:"h h" "q s" "p s" "r s" "l s"}
#bl:not(.bl-tilt) .bl-pw{margin:2px 8px 8px}#bl:not(.bl-tilt) .bl-spp{right:auto;left:54px}#bl:not(.bl-tilt) .bl-hud{grid-template-columns:minmax(0,1fr) 128px minmax(0,1fr)}#bl:not(.bl-tilt) .bl-msg{margin-inline:calc(50% - 87px) calc(50% - 41px);font-size:12.5px}
}
/* (v556) الجوال في الاتجاهين: أيقونات بدل الكلمات، وبطاقة لاعب بسطرين */
.bl-ic{display:none;width:20px;height:20px;flex:none}#bl-trn .bl-ic{display:block}[dir=ltr] #bl-bk .bl-ic{transform:scaleX(-1)}
.bl-tip{display:none}
.bl-pq{display:none;position:absolute;left:50%;top:10px;bottom:34px;width:9px;margin-left:-4.5px;border-radius:3px 3px 5px 5px;pointer-events:none;transform:translateY(calc(var(--p,0)*46%));background:linear-gradient(#3d7cc9 0 3%,#fffaf3 3% 7%,#ebe0d1 7% 52%,#d99a1c 52% 55%,#5f3a59 55% 78%,#d99a1c 78% 81%,#8a5a83 81%);box-shadow:0 2px 6px rgba(0,0,0,.45);clip-path:polygon(24% 0,76% 0,100% 100%,0 100%)}
.bl-pw em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:15px;font-weight:800;pointer-events:none;direction:ltr;font-variant-numeric:tabular-nums}.bl-pw.go span{display:none}
@media (max-width:520px),(max-height:520px){
#bl:not(.bl-tilt) .bl-msg .x{display:none}#bl:not(.bl-tilt) .bl-tip{display:flex;flex-direction:column;position:absolute;left:50%;bottom:26px;z-index:3;width:max-content;max-width:min(330px,calc(100% - 40px));padding:8px 16px;border-radius:14px;background:rgba(29,23,32,.94);border:1px solid #5f3a59;color:#fffaf3;font-size:14px;font-weight:700;line-height:1.5;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.45);pointer-events:none;opacity:0;visibility:hidden;transform:translate(-50%,8px);transition:opacity .25s,transform .25s,visibility 0s .25s}
#bl:not(.bl-tilt) .bl-tip.on{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .25s,transform .25s}#bl:not(.bl-tilt) .bl-tip .w{color:#ec8070}
#bl:not(.bl-tilt) .bl-top{min-height:46px;padding:4px 8px;gap:5px}#bl:not(.bl-tilt) .bl-tt{visibility:hidden;order:1}#bl:not(.bl-tilt) .bl-ib,#bl:not(.bl-tilt) .bl-bk{width:38px;min-height:38px;padding:0}#bl:not(.bl-tilt) .bl-ib,#bl:not(.bl-tilt) .bl-eye,#bl:not(.bl-tilt) .bl-sp{order:2}#bl:not(.bl-tilt) #bl-menu{order:0}
#bl:not(.bl-tilt) .bl-top .bl-ic{display:block}#bl:not(.bl-tilt) .bl-ib span,#bl:not(.bl-tilt) .bl-bk span,#bl:not(.bl-tilt) #bl-lang{display:none}
#bl:not(.bl-tilt) .bl-pl{grid-template-columns:auto minmax(0,1fr);gap:0 8px;padding:2px 10px 3px;border-radius:13px;min-height:40px}#bl:not(.bl-tilt) .bl-pl b{font-size:14px;line-height:1.45}#bl:not(.bl-tilt) .bl-nm{grid-column:1/-1}#bl:not(.bl-tilt) .bl-pl small{font-size:12px;line-height:1.3}
#bl:not(.bl-tilt) .bl-bs{gap:3px;min-height:12px;flex-wrap:nowrap;grid-column:2;align-items:center;justify-content:flex-start}#bl:not(.bl-tilt) .bl-b{width:11px;height:11px;flex:none}#bl:not(.bl-tilt) .bl-b.st{border-width:2px}
}
@media (max-width:520px) and (orientation:portrait){
#bl:not(.bl-tilt) .bl-msg{height:28px;min-height:0;flex-wrap:nowrap;white-space:nowrap;font-size:14px}#bl:not(.bl-tilt) .bl-ctl{padding:4px 10px 10px;gap:8px}#bl:not(.bl-tilt) .bl-ctl:not([hidden]){grid-template-columns:50px 50px minmax(0,1fr) 50px}#bl:not(.bl-tilt) .bl-spb{width:50px}
}
/* (v556) لحظة القلب: الطاولة تكبر أو تصغر من مقاسها السابق، والأزرار تدخل من حوافها */
#bl.bl-turn .bl-tw{animation:bl-tz .42s cubic-bezier(.2,.8,.2,1)}#bl.bl-turn .bl-top,#bl.bl-turn .bl-hud,#bl.bl-turn .bl-msg{animation:bl-tt .36s .06s cubic-bezier(.2,.8,.2,1) backwards}#bl.bl-turn .bl-ctl>*{animation:bl-tb .36s .06s cubic-bezier(.2,.8,.2,1) backwards}
#bl.bl-turn .bl-mn>*,#bl.bl-turn .bl-ov>.bl-card{animation:bl-tb .36s cubic-bezier(.2,.8,.2,1) backwards}
@keyframes bl-tz{from{transform:scale(var(--z,1))}}@keyframes bl-tt{from{transform:translateY(-46px);opacity:0}}@keyframes bl-tb{from{transform:translateY(46px);opacity:0}}
@media (prefers-reduced-motion:reduce){#bl.bl-turn *{animation:none!important}}
/* 👀 (v552) المشاهدة: لوحة ذيب */
a.bl-btn{text-decoration:none}
.bl-eye{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:700;color:#e3c8dd}.bl-eye[hidden],.bl-see[hidden]{display:none}
@media (max-width:760px){.bl-eye span{display:none}}
.bl-see{flex:none;height:252px;padding:6px 14px 12px;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px;min-width:0}
.bl-see p{margin:0}.bl-sel{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:15px}.bl-sel em{display:inline-flex;align-items:center;gap:7px;background:#c4362b;color:#fffaf3;border-radius:99px;padding:2px 14px;font-style:normal;font-weight:800;font-size:14px}.bl-sel em::before{content:"";width:8px;height:8px;border-radius:50%;background:#fffaf3}.bl-sel .n{margin-inline-start:auto;color:#cfb1c8;font-weight:700}
.bl-set{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:18px;min-height:0}.bl-set img{height:100%;max-height:132px;width:auto;display:block}[dir=ltr] .bl-set img{transform:scaleX(-1)}
.bl-seb{position:relative;align-self:center;background:#fffaf3;color:#2a1d2c;border-radius:18px;padding:12px 16px;font-size:15.5px;line-height:1.7;font-weight:600;overflow-wrap:anywhere}.bl-seb::after{content:"";position:absolute;inset-inline-end:-9px;top:50%;margin-top:-10px;border-block:10px solid transparent;border-inline-start:10px solid #fffaf3}
.bl-sev p{display:flex;justify-content:space-between;gap:12px;font-size:15px}.bl-sev p>span{min-width:0;overflow-wrap:anywhere}.bl-sev .b{height:12px;border-radius:99px;background:#8a5a83;overflow:hidden;margin:4px 0}.bl-sev .b i{display:block;height:100%;background:#f6c770;border-inline-end:3px solid #141015}.bl-sev small{color:#cfb1c8;font-size:13.5px}
@media (min-width:900px) and (min-height:521px){#bl.bl-sees:not(.bl-tilt){display:grid;grid-template-columns:minmax(0,1fr) 340px;grid-template-rows:auto auto auto minmax(0,1fr)}#bl.bl-sees .bl-top,#bl.bl-sees .bl-hud,#bl.bl-sees .bl-msg{grid-column:1/-1}#bl.bl-sees .bl-stage{grid-column:1}#bl.bl-sees .bl-see{grid-column:2;height:auto;align-self:center;grid-template-rows:auto auto auto;gap:22px;padding:10px 6px 24px 22px}#bl.bl-sees .bl-set{grid-template-columns:minmax(0,1fr);justify-items:center;gap:16px}#bl.bl-sees .bl-set img{height:min(300px,34vh);max-height:none}#bl.bl-sees .bl-seb{font-size:17px;width:100%;min-height:112px;display:flex;align-items:center}#bl.bl-sees .bl-seb::after{inset-inline-end:auto;inset-inline-start:50%;top:auto;bottom:-19px;margin:0;border:10px solid transparent;border-top-color:#fffaf3}}
@media (max-height:520px){.bl-see{display:none}}
/* 🏆 (v550) كأس ذيب: المباراة الرسمية */
.bl-ks{flex:none;display:inline-grid;place-items:center;min-width:30px;height:30px;border-radius:10px;font-style:normal;font-size:19px;font-weight:800;line-height:1;background:#f6c770;color:#2a1d2c;font-variant-numeric:tabular-nums}
.bl-ks[hidden],.bl-bkt[hidden]{display:none}
.bl-bkt{flex:none;font-size:14px;font-weight:700;color:#a498a7;font-variant-numeric:tabular-nums;margin-inline-start:auto}
.bl-bkt.w{color:#ec8070}
.bl-hud.k .bl-nm{grid-column:1/-1}.bl-hud.k .bl-pl{grid-template-columns:auto minmax(0,1fr)}.bl-hud.k .bl-bs{grid-column:2;justify-content:flex-end;align-items:center}
.bl-kup{display:grid;gap:4px;width:100%;margin:0 0 10px;padding:14px 16px;border:2px solid #f6c770;border-radius:18px;background:#261c28;color:#fffaf3;font:inherit;text-align:start;cursor:pointer}
.bl-kup b{font-size:17px}.bl-kup small{color:#ebe0d1;font-size:14px}.bl-kup em{justify-self:start;margin-top:6px;padding:8px 20px;border-radius:999px;background:#f6c770;color:#2a1d2c;font-style:normal;font-weight:800;font-size:16px}
.bl-kal{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin:0 6px 8px;padding:0 6px;border:0;background:none;color:#e3c8dd;font:inherit;font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:5px;cursor:pointer}.bl-kup:focus-visible{outline:3px solid #b48aab;outline-offset:2px}
.bl-kbo{font-weight:700}.bl-ov .bl-card{scrollbar-width:thin;scrollbar-color:#382d3b transparent}
.bl-krd{display:flex;align-items:center;gap:6px;padding:12px 16px;margin:0 0 8px;border-radius:14px;background:#261c28;border:1px solid #382d3b;font-size:17px;text-align:start}
.bl-krd b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bl-krd small{margin-inline-start:auto;flex:none;color:#a498a7}.bl-krd.on small{color:#a4b46e;font-weight:700}
.bl-ksc{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto minmax(0,1fr);align-items:center;gap:10px;margin:14px 0}
.bl-ksc>span{min-width:0;overflow-wrap:anywhere;font-size:16px}.bl-ksc>b{font-size:46px;line-height:1;font-weight:800;color:#f6c770;font-variant-numeric:tabular-nums}.bl-ksc>i{font-style:normal;color:#a498a7;font-size:24px}
.bl-kfr{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:4px;font-size:15px}.bl-kfr small{color:#a498a7;margin-inline-start:6px}
.bl-card .bl-krd small{margin-block:0}
@media (max-width:520px){.bl-hud.k .bl-nm{gap:5px}.bl-ks{min-width:24px;height:24px;font-size:16px;border-radius:8px}.bl-bkt{font-size:12.5px}}
@media (max-height:520px){.bl-hud.k .bl-nm{grid-column:auto}.bl-hud.k .bl-pl{grid-template-columns:minmax(0,1fr) auto}.bl-hud.k .bl-pl small{display:none}.bl-ks{min-width:24px;height:24px;font-size:16px}}
`;
