// 🖼 (v552) بوستر كأس ذيب لجروب الإدارة: صورة 1080×1350 على canvas. kind: "f" قبل النهائي (اللاعبان والموعد) · "c" البطل بعد النهائي.
// النص المرسوم عربي دائماً (صورة للجروب) فلا يمر على الترجمة. ألوان لوحة تاسومة والخط Cairo من الموقع.
const W = 1080, H = 1350, COL = ["#fffaf3", "#d99a1c", "#3d7cc9", "#c4362b", "#8a5a83", "#b8720f", "#1d8a99", "#8a2218", "#282029"];
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src });
const F = (x, z, w) => { x.font = w + " " + z + "px Cairo, Tahoma, sans-serif" };
function T(x, s, cx, y, o) { o = o || {}; let z = o.size || 40; F(x, z, o.wt || 700); while (z > 16 && x.measureText(s).width > (o.max || W - 140)) { z -= 2; F(x, z, o.wt || 700) } x.save(); x.direction = o.ltr ? "ltr" : "rtl"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = o.c || "#fffaf3"; x.fillText(s, cx, y); x.restore() }
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath() }
// كرة برقمها (مخططة من 9)
function ball(x, no, cx, cy, r) {
  const c = COL[no > 8 ? no - 8 : no] || COL[8]; x.save(); x.shadowColor = "rgba(20,16,21,.55)"; x.shadowBlur = r * 0.5; x.shadowOffsetY = r * 0.2; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = no > 8 ? "#fffaf3" : c; x.fill(); x.restore();
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); if (no > 8) { x.fillStyle = c; x.fillRect(cx - r, cy - r * 0.56, r * 2, r * 1.12) }
  const s = x.createRadialGradient(cx - r * 0.2, cy - r * 0.3, r * 0.3, cx, cy, r * 1.05); s.addColorStop(0, "rgba(20,16,21,0)"); s.addColorStop(0.7, "rgba(20,16,21,.12)"); s.addColorStop(1, "rgba(20,16,21,.6)"); x.fillStyle = s; x.fillRect(cx - r, cy - r, r * 2, r * 2);
  const g = x.createRadialGradient(cx - r * 0.38, cy - r * 0.5, 0, cx - r * 0.38, cy - r * 0.5, r * 0.5); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.25, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore();
  x.beginPath(); x.arc(cx, cy, r * 0.5, 0, 7); x.fillStyle = "#fffaf3"; x.fill(); T(x, String(no), cx, cy + r * 0.04, { size: Math.round(r * 0.6), wt: 900, c: "#141015", ltr: true });
}
function table(x, y) { // حافة طاولة في الأسفل
  x.fillStyle = "#2a1d2c"; x.fillRect(0, y, W, 34); x.fillStyle = "#d99a1c"; for (let i = 0; i < 9; i++) { x.save(); x.translate(60 + i * 120, y + 17); x.rotate(Math.PI / 4); x.fillRect(-5, -5, 10, 10); x.restore() }
  const g = x.createLinearGradient(0, y + 34, 0, H); g.addColorStop(0, "#6f7d45"); g.addColorStop(1, "#262a1b"); x.fillStyle = g; x.fillRect(0, y + 34, W, H - y - 34); x.fillStyle = "rgba(20,16,21,.35)"; x.fillRect(0, y + 34, W, 12);
}
function confetti(x) { const C = ["#f6c770", "#ec8070", "#4cc0d1", "#b9c68a", "#e3c8dd", "#fff1d6"]; let s = 11; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 }; for (let i = 0; i < 90; i++) { const px = r() * W, py = r() * 1000, w = 10 + r() * 16, a = r() * 3; if (px > 200 && px < 880 && py > 190) continue; x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = C[i % C.length]; x.globalAlpha = 0.9; rr(x, -w / 2, -w / 3, w, w * 0.66, 3); x.fill(); x.restore() } }
// d: {a:{n,no}, b:{n,no}, when, bo} أو {a:{n,no} البطل, b الوصيف, sc:"3 – 1"} ، svg = رسم الكأس من cup.js
export async function poster(kind, d, svg) {
  try { if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load("900 80px Cairo", "بطل 8"), document.fonts.load("700 40px Cairo", "بطل 8")]) } catch (e) { }
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d"), win = kind === "c";
  const g = x.createRadialGradient(W / 2, 430, 0, W / 2, 430, 1050); g.addColorStop(0, "#8a5a83"); g.addColorStop(0.4, "#5f3a59"); g.addColorStop(0.8, "#2a1d2c"); g.addColorStop(1, "#141015"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const l = x.createRadialGradient(W / 2, 430, 0, W / 2, 430, 420); l.addColorStop(0, "rgba(246,199,112,.5)"); l.addColorStop(1, "rgba(246,199,112,0)"); x.fillStyle = l; x.fillRect(0, 0, W, 900); if (win) confetti(x);
  const cup = await img("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace(/font-family="Cairo"/g, 'font-family="Arial, Tahoma, sans-serif"').replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="794"'))); if (cup) x.drawImage(cup, W / 2 - 165, 225, 330, 409);
  x.save(); try { x.letterSpacing = "8px" } catch (e) { } T(x, "TASOOMA", W / 2, 70, { size: 32, wt: 800, c: "#e3c8dd", ltr: true }); x.restore(); T(x, win ? "بطل كأس ذيب" : "نهائي كأس ذيب", W / 2, 158, { size: 84, wt: 900, c: "#f6c770" });
  if (win) {
    ball(x, 8, W / 2, 742, 78); T(x, d.a.n, W / 2, 900, { size: 88, wt: 900 }); T(x, "فاز في النهائي على " + d.b.n, W / 2, 992, { size: 38, wt: 700, c: "#e3c8dd" }); table(x, 1080);
    if (d.sc) { x.fillStyle = "#f6c770"; rr(x, W / 2 - 170, 1160, 340, 110, 26); x.fill(); T(x, d.sc, W / 2, 1218, { size: 66, wt: 900, c: "#2a1d2c", ltr: true }) }
  } else {
    ball(x, d.a.no, 800, 790, 112); ball(x, d.b.no, 280, 790, 112); T(x, "ضد", W / 2, 790, { size: 64, wt: 900, c: "#f6c770" }); T(x, d.a.n, 800, 962, { size: 54, wt: 900, max: 440 }); T(x, d.b.n, 280, 962, { size: 54, wt: 900, max: 440 }); table(x, 1080);
    x.fillStyle = "#f6c770"; rr(x, 110, 1152, 860, 120, 26); x.fill(); T(x, d.when, W / 2, 1212, { size: 54, wt: 900, c: "#2a1d2c", max: 800 }); T(x, "شاهد المباراة مباشرة وتوقّع الفائز من قسم «جيمز»", W / 2, 1310, { size: 28, wt: 700, c: "#fffaf3" });
  }
  return new Promise(r => cv.toBlob(r, "image/png"));
}
