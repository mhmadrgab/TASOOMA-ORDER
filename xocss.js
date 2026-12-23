// ❌⭕ (v547) إكس أو تاسومة: التصميم (صفحة اللعبة xo.html). داكنة دائماً، والألوان من لوحة المنصة فقط.
export const CSS = `
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;overflow:hidden;overscroll-behavior:none;background:#141015;color:#f3edf1;font:16px/1.6 "Cairo",Tahoma,sans-serif;-webkit-user-select:none;user-select:none;color-scheme:dark}
button,input{font:inherit;color:inherit}
button{cursor:pointer;border:0;background:none;padding:0;touch-action:manipulation}
#xo{position:fixed;inset:0;overflow:hidden}
.xo-stage{position:absolute;inset:0;touch-action:none}
#xo-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.xo-cells{position:absolute;inset:0;pointer-events:none}
.xo-c{position:absolute;transform:translate(-50%,-50%);border-radius:16px;pointer-events:none;outline:0}
.xo-c:focus-visible{box-shadow:0 0 0 3px #fffaf3,0 0 0 6px #8a5a83}
.xo-c svg{display:none}
/* لوحة عادية للأجهزة التي لا ترسم ثلاثي الأبعاد: نفس الأزرار التسعة */
.xo-flat #xo-cv{display:none}
.xo-flat .xo-stage{background:radial-gradient(90% 70% at 50% 45%,#3d2b40,#141015)}
.xo-flat .xo-cells{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:14px;direction:ltr;border-radius:24px;background:#2a1d2c;border:2px solid #d99a1c}
.xo-flat .xo-c{position:relative;transform:none;left:auto!important;top:auto!important;width:auto!important;height:auto!important;aspect-ratio:1;pointer-events:auto;background:#5f3a59;border:2px dashed rgba(246,199,112,.55);display:grid;place-items:center}
.xo-flat .xo-c svg{display:block;width:70%;height:70%}
.xo-flat .xo-c.lo svg{opacity:.38}.xo-flat .xo-c.wn{background:#8a5a00;border-style:solid;border-color:#f6c770}
.xo-x{color:#f6c770}.xo-o{color:#fffaf3}
.xo-ic{width:1em;height:1em;flex:none;display:block;overflow:visible}
/* الشريط العلوي */
.xo-top{position:absolute;inset-inline:0;top:0;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) calc(14px + env(safe-area-inset-right)) 0 calc(14px + env(safe-area-inset-left));pointer-events:none;z-index:3}
.xo-top>*{pointer-events:auto}
.xo-tt{flex:1;min-width:0;font-size:18px;font-weight:800;margin:0;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
.xo-ib,.xo-top .tzl-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;min-width:40px;padding:0 14px;border-radius:999px;font-size:14px;font-weight:700;text-decoration:none;color:#f3edf1;background:rgba(38,28,40,.9);border:1px solid #382d3b;flex:none}
.xo-ib:hover,.xo-top .tzl-btn:hover{background:#382d3b}
.xo-ib svg{width:20px;height:20px;display:block}
.xo-ib.sq{padding:0;width:40px}
/* لوحة اللاعبين */
.xo-hud{position:absolute;z-index:2;top:calc(62px + env(safe-area-inset-top));inset-inline:0;margin:0 auto;width:min(620px,calc(100% - 24px));display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;pointer-events:none}
.xo-pl{position:relative;overflow:hidden;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:0 10px;padding:8px 14px;min-height:58px;border-radius:18px;background:rgba(29,23,32,.9);border:2px solid #382d3b;transition:border-color .25s}
.xo-pl.on{border-color:#f6c770}
.xo-pl .xo-ic{font-size:26px;grid-row:1/3}
.xo-pl b{display:flex;align-items:center;gap:4px;font-size:15px;line-height:1.4;min-width:0}
.xo-pl b>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.xo-pl small{font-size:13px;line-height:1.4;color:#a498a7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.xo-pl.on small{color:#f6c770}
.xo-pl u{position:absolute;inset-inline:0;bottom:0;height:4px;background:#f6c770;transform-origin:100% 50%;transform:scaleX(0);text-decoration:none}
html[dir=ltr] .xo-pl u{transform-origin:0 50%}
.xo-pl.hot u{background:#ec8070}.xo-pl.hot.on{border-color:#ec8070}.xo-pl.hot.on small{color:#ec8070}
.xo-sc{display:flex;align-items:center;gap:6px;font-size:28px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;text-shadow:0 1px 6px #141015}
.xo-sc i{font-style:normal;color:#a498a7;font-size:20px}
.xo-vf{width:1.05em;height:1.05em;flex:none}
/* جملة الحالة أسفل الشاشة */
.xo-msg{position:absolute;z-index:2;inset-inline:0;bottom:calc(20px + env(safe-area-inset-bottom));text-align:center;padding:0 16px;pointer-events:none;font-size:17px;font-weight:700;text-shadow:0 1px 6px #141015}
.xo-msg small{display:block;font-size:14px;font-weight:600;color:#cfb1c8}
/* القائمة */
.xo-menu{position:absolute;z-index:2;inset-inline-start:max(28px,calc((100% - 1320px)/2));top:50%;transform:translateY(-50%);width:400px;max-height:calc(100% - 96px);overflow:auto;padding:24px;border-radius:26px;background:rgba(29,23,32,.94);border:1px solid #382d3b;box-shadow:0 24px 60px rgba(20,16,21,.6);margin-top:20px}
.xo-menu h2{margin:0 0 2px;font-size:28px;line-height:1.35;font-weight:800}
.xo-me{margin:0 0 16px;color:#a498a7;font-size:14px}.xo-me b{color:#f6c770}
.xo-seg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;padding:4px;border-radius:16px;background:#141015;margin:0 0 14px}
.xo-seg button{min-height:42px;border-radius:12px;font-size:15px;font-weight:700;color:#cfb1c8;padding:0 6px}
.xo-seg button[aria-checked=true]{background:#5f3a59;color:#fffaf3}
.xo-lb{display:block;margin:0 0 6px;font-size:14px;font-weight:700;color:#cfb1c8}
.xo-vs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 14px}
.xo-vs button{text-align:start;padding:10px 12px;border-radius:16px;border:2px solid #382d3b;background:#261c28;line-height:1.5}
.xo-vs b{display:block;font-size:16px}.xo-vs small{display:block;font-size:13px;color:#a498a7}
.xo-vs button[aria-checked=true]{border-color:#f6c770;background:#3d2b40}.xo-vs button[aria-checked=true] small{color:#cfb1c8}
.xo-lk{display:flex;gap:10px;margin:0 0 18px;flex-wrap:wrap}
.xo-lk button{width:44px;height:44px;border-radius:14px;border:2px solid #382d3b;position:relative;overflow:hidden}
.xo-lk button[aria-checked=true]{border-color:#f6c770;box-shadow:0 0 0 2px #1d1720 inset}
.xo-bt{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;border-radius:16px;font-size:18px;font-weight:800;background:#f6c770;color:#2a1d2c;text-decoration:none;padding:0 18px}
.xo-bt:hover{background:#fff1d6}.xo-bt:disabled{opacity:.55;cursor:default}
.xo-bt.s{background:#261c28;color:#f3edf1;border:1px solid #382d3b;font-size:16px;min-height:48px}.xo-bt.s:hover{background:#382d3b}
.xo-join{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:10px}
.xo-join input{min-width:0;width:100%;min-height:48px;border-radius:16px;border:1px solid #382d3b;background:#141015;text-align:center;font-size:20px;font-weight:800;letter-spacing:.24em;text-transform:uppercase;direction:ltr;-webkit-user-select:text;user-select:text;outline:0}
.xo-join input::placeholder{text-transform:none;font-size:15px;font-weight:600;letter-spacing:0;color:#a498a7}
.xo-join .xo-bt{width:auto}
.xo-nt{margin:10px 0 0;font-size:13.5px;line-height:1.7;color:#a498a7}
.xo-er{margin:10px 0 0;font-size:14px;font-weight:700;color:#ec8070}.xo-er:empty{display:none}
button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #fffaf3;outline-offset:2px}
.xo-c:focus-visible{outline:0}
/* غرفة الانتظار */
.xo-code{direction:ltr;text-align:center;font-size:44px;font-weight:800;letter-spacing:.2em;padding-inline-start:.2em;color:#f6c770;line-height:1.5;-webkit-user-select:all;user-select:all}
.xo-row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;margin-top:10px}
.xo-dots{display:inline-flex;gap:5px;margin-inline-start:8px}.xo-dots i{width:7px;height:7px;border-radius:50%;background:#f6c770;animation:xoD 1.2s infinite both}.xo-dots i:nth-child(2){animation-delay:.2s}.xo-dots i:nth-child(3){animation-delay:.4s}
@keyframes xoD{0%,100%{opacity:.25}40%{opacity:1}}
/* نتيجة الجولة: شريط أسفل الشاشة لا يغطي اللوحة */
.xo-end{position:absolute;z-index:4;inset-inline:0;bottom:calc(16px + env(safe-area-inset-bottom));margin:0 auto;width:min(560px,calc(100% - 24px));display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 16px;align-items:center;padding:16px 18px;border-radius:22px;background:rgba(29,23,32,.96);border:1px solid #382d3b;box-shadow:0 18px 50px rgba(20,16,21,.7);animation:xoU .35s cubic-bezier(.2,.8,.3,1) both}
.xo-cup{width:1.25em;height:1.25em;flex:none;color:#f6c770}
.xo-pl.won{border-color:#d99a1c;background:rgba(61,43,64,.96);animation:xoW 1s ease-out .6s}.xo-pl.won b{color:#f6c770}.xo-pl.won small{color:#f6c770}.xo-pl.won .xo-cup{display:inline-block;vertical-align:-3px;margin-inline-end:4px}
@keyframes xoW{0%{box-shadow:0 0 0 0 rgba(246,199,112,.75)}100%{box-shadow:0 0 0 22px rgba(246,199,112,0)}}
.xo-end.won{border-color:#d99a1c;background:linear-gradient(180deg,rgba(61,43,64,.97),rgba(29,23,32,.97))}.xo-end.won h3{font-size:25px;font-weight:800;color:#f6c770}
.xo-pp{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:3}.xo-pp i{position:absolute;top:-24px;width:9px;height:15px;background:#f6c770;animation:xoP 2.4s cubic-bezier(.3,.3,.6,1) both}.xo-pp i:nth-child(3n){background:#fffaf3;width:12px;height:8px}.xo-pp i:nth-child(3n+1){background:#b48aab}
@keyframes xoP{to{transform:translate3d(24px,105vh,0) rotate3d(1,.6,.3,900deg)}}
.xo-end h3{display:flex;align-items:center;gap:8px;margin:0;font-size:21px;line-height:1.4;overflow-wrap:anywhere}
.xo-end p{margin:2px 0 0;font-size:14px;color:#cfb1c8;line-height:1.6}
.xo-end .pt{color:#f6c770;font-weight:800}
.xo-end .xo-acts{display:flex;gap:8px}
.xo-end .xo-bt{width:auto;white-space:nowrap;font-size:16px;min-height:48px}
@keyframes xoU{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
/* تأكيد الخروج */
.xo-ask{position:absolute;inset:0;z-index:6;display:grid;place-items:center;padding:18px;background:rgba(20,16,21,.7)}
.xo-ask>div{width:min(380px,100%);padding:22px;border-radius:24px;background:#1d1720;border:1px solid #382d3b}
.xo-ask h3{margin:0 0 6px;font-size:20px}.xo-ask p{margin:0 0 16px;color:#cfb1c8;font-size:15px}
.xo-tst{position:absolute;z-index:8;inset-inline:0;top:calc(136px + env(safe-area-inset-top));display:flex;justify-content:center;padding:0 16px;pointer-events:none}
.xo-tst span{padding:8px 18px;border-radius:999px;background:#fffaf3;color:#2a1d2c;font-size:15px;font-weight:700;box-shadow:0 8px 30px rgba(20,16,21,.6);text-align:center}
.xo-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.xo-blk{position:absolute;inset:0;display:grid;place-items:center;padding:20px;text-align:center;background:radial-gradient(90% 70% at 50% 40%,#3d2b40,#141015);z-index:9}
.xo-blk>div{width:min(360px,100%)}.xo-blk h2{margin:0 0 6px;font-size:26px}.xo-blk p{margin:0 0 18px;color:#cfb1c8}
[hidden]{display:none!important}
@media (max-width:859px){
 .xo-menu{inset-inline:10px;width:auto;max-width:520px;margin:0 auto;top:auto;bottom:calc(10px + env(safe-area-inset-bottom));transform:none;max-height:calc(100% - 210px);padding:16px;border-radius:22px}
 .xo-menu h2{display:none}.xo-me{margin-bottom:10px}.xo-seg{margin-bottom:10px}.xo-vs{margin-bottom:10px}.xo-vs button{padding:8px 10px}.xo-lk{margin-bottom:12px}.xo-lk button{width:40px;height:40px}
 .xo-menu.xo-wait h2{display:block;font-size:20px}
 .xo-sc{font-size:22px;gap:4px}.xo-hud{gap:6px}.xo-pl{padding:6px 10px;min-height:52px;gap:0 8px}.xo-pl .xo-ic{font-size:22px}
}
@media (max-width:520px){.xo-end{grid-template-columns:minmax(0,1fr)}.xo-end .xo-acts .xo-bt{flex:1}}
@media (max-width:430px){.xo-top .tzl-btn .tzl-t{display:none}.xo-top .tzl-btn{padding:0;width:40px}}
@media (max-height:560px) and (min-width:560px){.xo-menu{top:8px;bottom:8px;transform:none;margin-top:0;max-height:none;width:46%;max-width:none;inset-inline:auto 10px;padding:14px}.xo-menu h2{display:none}.xo-hud{top:10px;width:300px}.xo-tst{top:80px}.xo-end{width:min(460px,calc(100% - 24px));padding:10px 14px}.xo-msg{bottom:8px}}
@media (prefers-reduced-motion:reduce){.xo-end{animation:none}.xo-dots i{animation:none;opacity:1}.xo-pl{transition:none}.xo-pl.won{animation:none}}
`;
