// ❌⭕ (v547) إكس أو تاسومة: الرسم ثلاثي الأبعاد بـ WebGL مباشرة (بلا مكتبات). اللوحة خشب وجلد مخيط، والقطع معدن وخزف.
// إضاءة استوديو محسوبة (GGX + صناديق ضوء)، ظل حقيقي (خريطة ظل)، وانعكاس على الأرضية اللامعة. لا قواعد لعب هنا: xogame.js يأمر وهذا يرسم.
// create(canvas) يرجع null لو الجهاز بلا WebGL (الصفحة تعرض عندها لوحة عادية بنفس الأزرار).

// ===== الأشكال (كلها ألوان لوحة المنصة) =====
// wood/wood2 خشب الإطار، tile/tile2 وجه الخانة، th الخيط، trim الحافة المعدنية، bg/bg2 الخلفية، x/o لون القطعتين، xm/om معدن 0..1، xr/or خشونة، pat نقش الخانة (2 جلد، 3 رخام، 4 شماغ)
export const LOOKS = [
  { k: "tas", n: "جلد تاسومة", wood: "#2a1d2c", wood2: "#141015", tile: "#5f3a59", tile2: "#2a1d2c", th: "#f6c770", trim: "#d99a1c", bg: "#5f3a59", bg2: "#141015", x: "#f6c770", xm: 1, xr: 0.2, o: "#fffaf3", om: 0, or: 0.12, pat: 2 },
  { k: "ngt", n: "ليل الصحراء", wood: "#141015", wood2: "#282029", tile: "#14304d", tile2: "#141015", th: "#9cc7f0", trim: "#9cc7f0", bg: "#1c4f86", bg2: "#141015", x: "#e3f0fb", xm: 1, xr: 0.16, o: "#d99a1c", om: 0, or: 0.14, pat: 2 },
  { k: "mrb", n: "الرخام", wood: "#3a2a08", wood2: "#141015", tile: "#fffaf3", tile2: "#e3d5c3", th: "#a498a7", trim: "#d99a1c", bg: "#8a5a00", bg2: "#141015", x: "#0f5357", xm: 0, xr: 0.12, o: "#d99a1c", om: 1, or: 0.2, pat: 3 },
  { k: "shm", n: "الشماغ", wood: "#282029", wood2: "#141015", tile: "#fffaf3", tile2: "#c4362b", th: "#c4362b", trim: "#e3d5c3", bg: "#8a2218", bg2: "#141015", x: "#141015", xm: 0, xr: 0.14, o: "#d99a1c", om: 1, or: 0.2, pat: 4 }
];
const PITCH = 1.1, TILE = 0.5, TOP = 0.13, FLOOR = -0.42;      // المسافة بين الخانات، نصف عرض الخانة، سطحها، الأرضية
export const cellPos = c => [(c % 3 - 1) * PITCH, (Math.floor(c / 3) - 1) * PITCH];

// ===== رياضيات (مصفوفات 4×4 بالأعمدة) =====
const lin = h => { const f = i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }; return [f(1), f(3), f(5)] };
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s } return o };
const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const persp = (f, asp, n, r) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]) };
const ortho = (s, n, r) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, 2 / (n - r), 0, 0, 0, (r + n) / (n - r), 1]);
const look = (e, c, up) => { const z = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]) };
// موضع + دوران (Y ثم X ثم Z) + مقاس
const trs = (p, r, s) => { const cy = Math.cos(r[1]), sy = Math.sin(r[1]), cx = Math.cos(r[0]), sx = Math.sin(r[0]), cz = Math.cos(r[2]), sz = Math.sin(r[2]);
  return new Float32Array([(cy * cz + sy * sx * sz) * s[0], cx * sz * s[0], (-sy * cz + cy * sx * sz) * s[0], 0, (-cy * sz + sy * sx * cz) * s[1], cx * cz * s[1], (sy * sz + cy * sx * cz) * s[1], 0, sy * cx * s[2], -sx * s[2], cy * cx * s[2], 0, p[0], p[1], p[2], 1]) };
const xf = (m, v) => { const o = [0, 0, 0, 0]; for (let j = 0; j < 4; j++) o[j] = m[j] * v[0] + m[4 + j] * v[1] + m[8 + j] * v[2] + m[12 + j]; return o };

// ===== المجسّمات =====
// صندوق بحواف مستديرة: كل وجه شبكة تُضغط نقاطها حول الحافة
function roundBox(hx, hy, hz, r, n) {
  const P = [], I = [], H = [hx, hy, hz], ax = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const g = h => { const a = []; for (let i = 0; i <= n; i++) a.push(-h - 0 + 0, 0); a.length = 0; for (let i = 0; i <= n; i++) a.push(-h + r - r * Math.cos(i / n * Math.PI / 2)); const b = a.map(v => -v).reverse(); return a.concat(b) };
  for (let f = 0; f < 6; f++) { const [w, u, v] = ax[f % 3], sg = f < 3 ? 1 : -1, U = g(H[u]), V = g(H[v]), b = P.length / 6;
    for (const a of U) for (const c of V) { const p = [0, 0, 0]; p[w] = sg * H[w]; p[u] = a; p[v] = c;
      const q = p.map((x, i) => Math.max(-(H[i] - r), Math.min(H[i] - r, x))), d = norm([p[0] - q[0], p[1] - q[1], p[2] - q[2]]);
      P.push(q[0] + d[0] * r, q[1] + d[1] * r, q[2] + d[2] * r, d[0], d[1], d[2]) }
    const m = V.length; for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < m - 1; j++) { const k = b + i * m + j; if (sg > 0) I.push(k, k + m, k + 1, k + 1, k + m, k + m + 1); else I.push(k, k + 1, k + m, k + 1, k + m + 1, k + m) } }
  return { P, I };
}
// حلقة بمقطع مربّع مستدير (e = قوة التربيع)
function ring(R, rx, ry, e, a, b) {
  const P = [], I = [], S = (c, p) => Math.sign(c) * Math.pow(Math.abs(c), p);
  for (let i = 0; i <= a; i++) { const t = i / a * Math.PI * 2, ct = Math.cos(t), st = Math.sin(t);
    for (let j = 0; j <= b; j++) { const s = j / b * Math.PI * 2, x = rx * S(Math.cos(s), e), y = ry * S(Math.sin(s), e), m = norm([S(Math.cos(s), 2 - e) / rx, S(Math.sin(s), 2 - e) / ry, 0]);
      P.push((R + x) * ct, y, (R + x) * st, m[0] * ct, m[1], m[0] * st) } }
  const m = b + 1; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const k = i * m + j; I.push(k, k + 1, k + m, k + 1, k + m + 1, k + m) }
  return { P, I };
}
// إطار (حافة معدنية حول اللوحة): صندوق مستدير الزوايا مفرّغ = حلقة على مسار مربّع
function rimGeo(h, cr, rx, ry, a, b) {
  const P = [], I = [], C = []; const seg = 10;
  [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([x, z, q]) => { for (let i = 0; i <= seg; i++) { const t = (q + i / seg) * Math.PI / 2; C.push([x * (h - cr) + cr * Math.cos(t), z * (h - cr) + cr * Math.sin(t), Math.cos(t), Math.sin(t)]) } }); C.push(C[0]);
  C.forEach(c => { for (let j = 0; j <= b; j++) { const s = j / b * Math.PI * 2, x = rx * Math.cos(s), y = ry * Math.sin(s); P.push(c[0] + c[2] * x, y, c[1] + c[3] * x, c[2] * Math.cos(s), Math.sin(s), c[3] * Math.cos(s)) } });
  const m = b + 1; for (let i = 0; i < C.length - 1; i++) for (let j = 0; j < b; j++) { const k = i * m + j; I.push(k, k + 1, k + m, k + 1, k + m + 1, k + m) }
  return { P, I };
}
// كأس الفوز: جسم مخروط (كل مقطع ناعم وحده)، ومقبضان، ونجمة بارزة
function lathe(L, a) {
  const P = [], I = []; L.forEach(C => { const b0 = P.length / 6, m = C.length; for (let i = 0; i <= a; i++) { const t = i / a * Math.PI * 2, ct = Math.cos(t), st = Math.sin(t); for (let j = 0; j < m; j++) { const p = C[Math.max(0, j - 1)], q = C[Math.min(m - 1, j + 1)], n = norm([q[1] - p[1], -(q[0] - p[0]), 0]); P.push(C[j][0] * ct, C[j][1], C[j][0] * st, n[0] * ct, n[1], n[0] * st) } }
    for (let i = 0; i < a; i++) for (let j = 0; j < m - 1; j++) { const k = b0 + i * m + j; I.push(k, k + 1, k + m, k + 1, k + m + 1, k + m) } }); return { P, I };
}
const curve = (C, n) => { const o = []; for (let i = 0; i < C.length - 1; i++) { const p = [C[Math.max(0, i - 1)], C[i], C[i + 1], C[Math.min(C.length - 1, i + 2)]]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(d => 0.5 * (2 * p[1][d] + (p[2][d] - p[0][d]) * t + (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * t * t + (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * t * t * t))) } } o.push(C[C.length - 1]); return o };
function cupGeo(low) {
  const g = lathe([[[0.14, 0.2], [0.33, 0.2]].reverse().map(v => v), curve([[0.33, 0.2], [0.3, 0.26], [0.13, 0.33], [0.075, 0.44], [0.115, 0.51], [0.075, 0.58], [0.16, 0.68], [0.4, 0.84], [0.53, 1.08], [0.57, 1.36], [0.6, 1.6], [0.645, 1.66], [0.625, 1.7], [0.57, 1.66], [0.53, 1.38], [0.46, 1.1], [0.3, 0.92], [0.001, 0.86]], low ? 3 : 5)], low ? 32 : 56), n = low ? 12 : 22, b = 10, r = 0.05;
  const C = curve([[0.55, 1.52], [0.78, 1.6], [0.97, 1.48], [0.95, 1.22], [0.76, 1.03], [0.47, 0.96]], n / 2 | 0);
  [1, -1].forEach(sd => { const b0 = g.P.length / 6; C.forEach((c, i) => { const p = C[Math.max(0, i - 1)], q = C[Math.min(C.length - 1, i + 1)], t = norm([q[0] - p[0], q[1] - p[1], 0]); for (let j = 0; j <= b; j++) { const a = j / b * Math.PI * 2, u = Math.cos(a), w = Math.sin(a), nx = -t[1] * u, ny = t[0] * u; g.P.push(sd * (c[0] + nx * r), c[1] + ny * r, sd * w * r * 1.25, sd * nx, ny, sd * w) } });
    for (let i = 0; i < C.length - 1; i++) for (let j = 0; j < b; j++) { const k = b0 + i * (b + 1) + j, m = b + 1; g.I.push(k, k + 1, k + m, k + 1, k + m + 1, k + m) } });
  return g;
}
// نجمة خماسية منفوخة، مرة لكل وجه من وجهي الكأس
function starGeo() {
  const P = [], I = []; [1, -1].forEach(sd => { const y0 = 1.24, z0 = 0.535, tz = 0.10; for (let i = 0; i < 10; i++) { const pt = k => { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.095 : 0.225; return [Math.cos(a) * r, Math.sin(a) * r, 0] }, A = [0, 0, 0.085], B = pt(i), C = pt(i + 1), n = norm(cross([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [C[0] - A[0], C[1] - A[1], C[2] - A[2]])), k = P.length / 6;
      [A, B, C].forEach(v => { const z = z0 + v[2] + v[1] * tz; P.push(sd * v[0], y0 + v[1], sd * z, sd * n[0], n[1], sd * n[2]) }); I.push(k, k + 1, k + 2) } }); return { P, I };
}
const quad = () => ({ P: [-1, 0, -1, 0, 1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], I: [0, 2, 1, 1, 2, 3] });

// ===== المظلّلات =====
const VS = `attribute vec3 aP,aN;uniform mat4 uM,uVP,uLV;uniform vec3 uS;varying vec3 vW,vN,vO,vQ;varying vec4 vL;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*(aN/(uS*uS));vO=aP;vQ=aN;vL=uLV*w;gl_Position=uVP*w;}`;
const FS = `precision highp float;
varying vec3 vW,vN,vO,vQ;varying vec4 vL;
uniform vec3 uC,uC2,uC3,uCam,uKey,uFill,uEm;uniform float uRo,uMe,uPat,uAl,uMir,uSoft,uSeed,uPx;uniform sampler2D uSh;
float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
float unp(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
float shade(float nl){vec3 p=vL.xyz/vL.w*.5+.5;if(p.x<.0||p.x>1.||p.y<.0||p.y>1.||p.z>1.)return 1.;
 float b=.0012+.004*(1.-nl),s=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 o=vec2(float(i),float(j))*uPx*1.15;s+=step(p.z-b,unp(texture2D(uSh,p.xy+o)));}return s/25.;}
float soft(vec3 r,vec3 d,vec3 t,vec2 h,float ro){float k=dot(r,d);if(k<=.001)return 0.;vec3 b=cross(d,t);vec2 q=abs(vec2(dot(r,t),dot(r,b))/k)-h;float e=mix(.05,1.3,ro);return (1.-smoothstep(-e,e,max(q.x,q.y)))*smoothstep(0.,.25,k);}
vec3 env(vec3 r,float ro){float u=r.y*.5+.5;vec3 c=mix(uFill*.10,uFill*.55+vec3(.05),smoothstep(.15,1.,u));
 float g=mix(1.,.42,ro);
 c+=vec3(1.,.96,.90)*soft(r,normalize(vec3(-.35,.9,-.35)),normalize(vec3(.9,.35,.0)),vec2(.55,.22),ro)*2.9*g;
 c+=vec3(1.,.93,.85)*soft(r,normalize(vec3(.95,.38,.15)),vec3(0.,0.,1.)*1.,vec2(.75,.10),ro)*2.2*g;
 c+=(uFill*1.4+.25)*soft(r,normalize(vec3(-.8,.25,.75)),normalize(vec3(.75,.0,.8)),vec2(.5,.35),ro)*1.1*g;
 c+=vec3(1.,.95,.88)*soft(r,normalize(vec3(.1,.35,-1.)),vec3(1.,0.,0.),vec2(1.1,.08),ro)*1.6*g;return c;}
float box2(vec2 p,float h,float r){vec2 q=abs(p)-(h-r);return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
 vec3 N=normalize(vN),V=normalize(uCam-vW),col=uC;float ro=uRo,me=uMe,spA=1.;vec2 s=vO.xz+uSeed;
 if(uPat>.5&&uPat<1.5){ // خشب
  vec2 q=abs(vQ.y)>.5?vO.xz:(abs(vQ.z)>.5?vO.xy:vO.zy);float w=fb(vec2(q.x*1.1,q.y*9.)+fb(q*1.6)*2.2);float gr=fb(vec2(q.x*3.,q.y*70.));
  col=mix(uC2,uC,smoothstep(.2,.8,w));col*=.78+.44*gr;ro=mix(.34,.5,gr);}
 else if(uPat>1.5&&uPat<2.5&&vQ.y>.35){ // جلد مخيط
  float a=vn(s*62.),b=vn(s*62.+vec2(.35,0.)),c=vn(s*62.+vec2(0.,.35)),big=fb(s*3.);N=normalize(N+vec3(a-b,0.,a-c)*.34);
  float d=box2(vO.xz,.385,.09);vec2 p=abs(vO.xz);float al=(p.x>p.y?vO.z:vO.x)*30.;float on=smoothstep(-.35,.1,sin(al)),w=1.-smoothstep(.008,.017,abs(d));
  float edge=smoothstep(.0,.10,abs(d));col=mix(uC2,uC,.45+.75*big)*mix(.55,1.,edge);ro=.52+.16*a;
  float th=w*on;col=mix(col,uC3,th);ro=mix(ro,.55,th);spA=mix(.75,.5,th);}
 else if(uPat>2.5&&uPat<3.5){ // رخام
  vec2 q=s*1.7;float w=fb(q*1.3+fb(q*2.+5.)*2.4);float ve=pow(1.-abs(w*2.-1.),7.);float v2=pow(1.-abs(fb(q*3.1+9.)*2.-1.),12.);col=mix(uC,uC2,.55*fb(q*2.));col=mix(col,uC3,clamp(ve*.55+v2*.3,0.,.8));ro=.10;}
 else if(uPat>3.5&&uPat<4.5&&vQ.y>.35){ // شماغ
  vec2 q=vO.xz*13.;vec2 f=fract(q)-.5;vec2 id=floor(q);float ck=mod(id.x+id.y,2.);float m=ck*step(max(abs(f.x),abs(f.y)),.40);float sp=step(abs(f.x+f.y),.12)*(1.-ck);
  float d=box2(vO.xz,.43,.05);float in1=1.-smoothstep(-.012,.0,d);float bd=1.-smoothstep(.010,.018,abs(d-.012));
  float we=.88+.12*sin(vO.x*420.)*sin(vO.z*420.);col=mix(uC,uC2,clamp(max(m,sp*.8)*in1+bd,0.,1.))*we;ro=.78;spA=.35;}
 float nv=max(dot(N,V),.001);vec3 L=uKey,H=normalize(L+V);float nl=max(dot(N,L),0.),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
 float sh=uMir>.5?1.:(nl>0.?shade(nl):0.);
 vec3 F0=mix(vec3(.045),col,me);float a=max(ro*ro,.02),a2=a*a,dn=nh*nh*(a2-1.)+1.,D=a2/(3.1416*dn*dn),k=(ro+1.)*(ro+1.)/8.,G=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k));
 vec3 F=F0+(1.-F0)*pow(1.-vh,5.),Fv=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
 if(uPat>1.5&&uPat<2.5)col=mix(vec3(dot(col,vec3(.3,.55,.15))),col,.72);
 vec3 dif=col*(1.-me);float hemi=N.y*.5+.5;
 vec3 lit=dif*(vec3(1.,.955,.89)*nl*sh*1.75+mix(uFill*.07+.02,uFill*.16+vec3(.12),hemi));
 lit+=vec3(1.,.96,.9)*min(D*G/(4.*nl*nv+.001),24.)*F*nl*sh*2.*spA;
 vec3 R=reflect(-V,N);float oc=mix(.55,1.,sh);lit+=env(R,ro)*Fv*oc*spA*mix(mix(1.,.28,smoothstep(.15,.5,ro)),1.,me);lit+=uEm;
 if(uPat>4.5){ // الكأس: صناديق ضوء أمامية طويلة
  float m=soft(R,normalize(vec3(-.62,.12,.75)),vec3(0.,1.,0.),vec2(1.3,.13),ro)*2.3+soft(R,normalize(vec3(.66,.05,.72)),vec3(0.,1.,0.),vec2(1.3,.30),ro)*1.0+soft(R,normalize(vec3(.05,-.1,1.)),vec3(0.,1.,0.),vec2(1.,.05),ro)*1.1;lit+=col*(m+.16+.14*hemi);}
 lit=lit*(2.51*lit+.03)/(lit*(2.43*lit+.59)+.14);lit=pow(clamp(lit,0.,1.),vec3(1./2.2));
 float al=uAl;if(uMir>.5)al*=.34*(1.-smoothstep(0.,.95,vW.y-(${FLOOR.toFixed(2)})));
 gl_FragColor=vec4(lit*al,al);}`;
const DVS = `attribute vec3 aP;uniform mat4 uM,uLV;varying float vZ;void main(){vec4 p=uLV*uM*vec4(aP,1.);vZ=p.z/p.w*.5+.5;gl_Position=p;}`;
const DFS = `precision highp float;varying float vZ;void main(){vec4 c=fract(vZ*vec4(1.,255.,65025.,16581375.));c-=c.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=c;}`;
// الخلفية (توهّج خلف اللوحة) والأرضية (ظل فقط) والتوهّجات المضافة (شعاع الفوز، حلقة الارتطام) والشرر
const BVS = `attribute vec3 aP;varying vec2 vU;void main(){vU=aP.xz;gl_Position=vec4(aP.xz,.9999,1.);}`;
const BFS = `precision highp float;varying vec2 vU;uniform vec3 uC,uC2;uniform vec2 uA,uO;uniform float uK,uW,uT;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=(vU-uO)*uA;float d=length(p*vec2(.82,1.));vec3 c=mix(uC*uK,uC2,smoothstep(0.,1.25,d));c=mix(c,uC2*.35,smoothstep(.7,2.1,length(vU*vec2(.9,1.))));if(uW>.001){vec2 q=p-vec2(0.,.10);float a=atan(q.y,q.x),r=length(q);float y=pow(.5+.5*sin(a*9.+uT*.35),3.)*.6+pow(.5+.5*sin(a*14.-uT*.22),4.)*.4;c+=(vec3(.95,.55,.18)*.30*y+vec3(.95,.60,.25)*.16)*uW*exp(-r*1.55)*smoothstep(.02,.35,r+.1);}
 c=pow(c,vec3(1./2.2))+(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);}`;
const GVS = `attribute vec3 aP;uniform mat4 uM,uVP,uLV;varying vec4 vL;varying vec3 vW,vO;void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vO=aP;vL=uLV*w;gl_Position=uVP*w;}`;
const GFS = `precision highp float;varying vec4 vL;varying vec3 vW,vO;uniform sampler2D uSh;uniform float uPx,uKind,uAl,uT;uniform vec3 uC;
float unp(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
void main(){if(uKind<.5){vec3 p=vL.xyz/vL.w*.5+.5;float s=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){vec2 o=vec2(float(i),float(j))*uPx*2.4;s+=step(p.z-.002,unp(texture2D(uSh,p.xy+o)));}
  float in1=step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);float q=max(abs(vW.x),abs(vW.z));float ao=1.-smoothstep(1.75,2.5,length(max(abs(vW.xz)-1.35,0.))+1.35);
  float a=max((1.-s/49.)*.62*in1,ao*.55)*(1.-smoothstep(3.2,5.5,length(vW.xz)));gl_FragColor=vec4(0.,0.,0.,a);return;}
 float a=0.;if(uKind<1.5){float y=abs(vO.z);float x=1.-smoothstep(uT-.12,uT,vO.x*.5+.5);a=(exp(-y*y*16.)*.55+exp(-y*y*220.)*1.)*x*smoothstep(1.,.90,abs(vO.x));}
 else {float d=length(vO.xz);float w=.10;a=exp(-pow((d-uT*.92)/w,2.))*(1.-smoothstep(.86,1.,d))+exp(-d*d*5.)*(1.-uT)*.5;}
 gl_FragColor=vec4(uC*a*uAl,0.);}`;
const PVS = `attribute vec3 aP,aN;uniform mat4 uVP;varying vec3 vC;void main(){vC=aN;gl_Position=uVP*vec4(aP,1.);}`;
const PFS = `precision mediump float;varying vec3 vC;void main(){gl_FragColor=vec4(pow(vC,vec3(1./2.2)),1.);}`;
const TVS = `attribute vec3 aP;uniform mat4 uM,uVP;varying vec2 vU;void main(){vU=vec2(aP.x*.5+.5,.5+aP.z*.5);gl_Position=uVP*uM*vec4(aP,1.);}`;
const TFS = `precision mediump float;varying vec2 vU;uniform sampler2D uSh;uniform vec3 uC;uniform float uAl;void main(){float a=texture2D(uSh,vU).a*uAl;gl_FragColor=vec4(uC*a,a);}`;

// ===== الإنشاء =====
export function create(cv, opt) {
  opt = opt || {}; let gl = null; const at = { antialias: true, alpha: false, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: !!opt.keep, powerPreference: "high-performance" };
  try { gl = cv.getContext("webgl", at) || cv.getContext("experimental-webgl", at) } catch (e) { gl = null }
  if (!gl) return null;
  const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); if (!hp || !hp.precision) return null;
  const SM = opt.low ? 1024 : 2048; let PR = {}, MS = {}, FB = null, TX = null, TT = null, PB = null, dead = false;
  const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(q => { const s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("xogl: " + gl.getShaderInfoLog(s)); gl.attachShader(p, s) });
    gl.bindAttribLocation(p, 0, "aP"); gl.bindAttribLocation(p, 1, "aN"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("xogl link: " + gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a) } return { p, u } };
  const mesh = g => { const v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.P), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.I), gl.STATIC_DRAW); return { v, i, n: g.I.length } };
  function init() {
    PR = { main: prog(VS, FS), dep: prog(DVS, DFS), bg: prog(BVS, BFS), glow: prog(GVS, GFS), part: prog(PVS, PFS), txt: prog(TVS, TFS) };
    MS = { base: mesh(roundBox(1.86, 0.2, 1.86, 0.09, 5)), tile: mesh(roundBox(TILE, 0.09, TILE, 0.055, 5)), bar: mesh(roundBox(0.47, 0.115, 0.125, 0.085, 6)), ring: mesh(ring(0.315, 0.108, 0.115, 0.72, 72, 24)), cup: mesh(cupGeo(opt.low)), star: mesh(starGeo()), foot: mesh(lathe([[[0, 0], [0.42, 0]], [[0.42, 0], [0.44, 0.02], [0.44, 0.15], [0.42, 0.17]], [[0.42, 0.17], [0.36, 0.175]], [[0.36, 0.175], [0.35, 0.21], [0.33, 0.215]], [[0.33, 0.215], [0, 0.215]]], opt.low ? 32 : 56)), trim: mesh(rimGeo(1.735, 0.10, 0.022, 0.02, 0, 10)), quad: mesh(quad()) };
    TX = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, TX); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SM, SM, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]));
    FB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, FB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, TX, 0);
    const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SM, SM); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); PB = gl.createBuffer(); TT = gl.createTexture(); brand();
    gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.enableVertexAttribArray(0);
  }
  // اسم تاسومة محفوراً على حافة اللوحة (يُعاد رسمه بعد تحميل خط Cairo)
  function brand() { if (dead) return; const c = document.createElement("canvas"); c.width = 1024; c.height = 96; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 58px Cairo,Tahoma,sans-serif"; const t = "TASOOMA", w = 74; for (let i = 0; i < t.length; i++) x.fillText(t[i], 512 + (i - 3) * w, 52);
    gl.bindTexture(gl.TEXTURE_2D, TT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); need = true }

  // ===== المشهد =====
  let T = null, K = null, need = true, W = 1, H = 1, cssW = 1, cssH = 1, dpr = 1, scale = 1, slow = 0, tm = 0;
  const setLook = i => { K = LOOKS[i] || LOOKS[0]; T = {}; ["wood", "wood2", "tile", "tile2", "th", "trim", "bg", "bg2", "x", "o"].forEach(k => { T[k] = lin(K[k]) }); T.beam = lin(K.th === "#c4362b" || K.th === "#a498a7" ? "#f6c770" : K.th); T.cup = lin("#f6c770"); T.cup2 = lin("#5f3a59"); T.star = lin("#fffaf3"); T.fill = T.bg.map(v => v * 0.8 + 0.12); need = true };
  const key = norm([-0.52, 1.0, -0.30]);
  const LV = mul(ortho(3.1, 1, 14), look([key[0] * 7, key[1] * 7, key[2] * 7], [0, 0, 0], [0, 0, 1]));
  // القطع: st = fall نازلة، rest ثابتة، out تختفي · wob اهتزاز بعد الارتطام · low شفافية «ستختفي»
  let PC = [], TL = [], FX = [], SP = [], BEAM = null, ghost = null, ghT = 0, WIN = null, CUP = null, SV = null, INT = null, sc0 = 0, onCue = null; for (let i = 0; i < 9; i++) TL.push({ y: 0, v: 0 });
  let cam = { yaw: 0, pit: 0.98, yaw0: 0, pit0: 0.98, d: 9, zoom: 1, zoom0: 1, sh: 0, par: 0, par0: 0 }, inset = { t: 0, b: 0, l: 0, r: 0 }, auto = false, still = !!opt.still, eye = [0, 5, 5], VP = null, onHit = null, tgt = [0, 0, 0];
  const byCell = c => PC.find(p => p.c === c && p.st !== "out");
  const api = {
    LOOKS, setLook,
    set still(v) { still = v }, set onHit(f) { onHit = f }, set onCue(f) { onCue = f }, get party() { return !!CUP },
    get busy() { return PC.some(p => p.st !== "rest") || FX.length > 0 || SP.length > 0 },
    clear(fast) { PC.forEach(p => { p.st = "out"; p.t = fast ? 9 : -p.c * 0.025 }); if (fast) PC = []; BEAM = null; WIN = null; if (CUP) { CUP.out = fast ? 9 : 0.0001; if (fast) CUP = null } cam.par0 = 0; if (sc0) { scale = sc0; sc0 = 0; slow = 0; api.resize() } if (SV) { cam.yaw0 = SV[0]; cam.pit0 = SV[1]; SV = null } SP = []; FX = []; ghost = null; need = true },
    put(c, m, fast) { const [x, z] = cellPos(c); PC = PC.filter(p => p.c !== c || p.st === "out"); PC.push({ c, m, x, z, y: fast || still ? 0 : 3.1, vy: 0, ry: m ? 0 : Math.PI / 4, sp: fast || still ? 0 : (Math.random() < 0.5 ? -1 : 1) * 7, tx: fast || still ? 0 : 0.5, tz: fast || still ? 0 : 0.35, s: 1, a: 1, st: fast || still ? "rest" : "fall", t: 0, b: 0, lo: 0, low: 0, win: -1, dim: 0, dm: 0 }); if (ghost && ghost.c === c) ghost = null; if (still && !fast && onHit) onHit(1); need = true },
    drop(c) { const p = byCell(c); if (p) { p.st = "out"; p.t = 0 } need = true },
    low(c) { PC.forEach(p => { p.lo = p.c === c && p.st !== "out" ? 1 : 0 }); need = true },
    hover(c, m) { const g = c >= 0 && !byCell(c) ? { c, m } : null; if ((g && ghost && g.c === ghost.c && g.m === ghost.m) || (!g && !ghost)) return; ghost = g; ghT = 0; need = true },
    win(line, m, lv) { const D = PC.some(p => p.st === "fall") ? 0.52 : 0.1, a = line ? cellPos(line[0]) : [0, 0], b = line ? cellPos(line[2]) : [0, 0]; lv = lv === undefined ? 1 : lv;
      PC.forEach(p => { const i = p.st === "out" || !line ? -1 : line.indexOf(p.c); if (i >= 0) { p.win = 0; p.wd = D + 0.06 + i * 0.14; p.wi = i } else p.dim = 1; p.lo = 0 }); BEAM = line ? { a, b, t: -D - 0.06, m } : null; WIN = { t: 0, lv, D: D + 0.06, cue: false, big: false, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, sal: 0, rain: 0 }; need = true },
    draw() { PC.forEach(p => { p.dim = 0.6 }); need = true },
    view(o) { if (o.auto !== undefined) auto = !!o.auto; if (o.zoom) cam.zoom0 = o.zoom; if (o.reset) { cam.yaw0 = 0; cam.pit0 = 0.98 } if (o.pit) cam.pit0 = o.pit; if (o.from) { cam.yaw = o.from[0]; cam.pit = o.from[1]; cam.zoom = o.from[2] } need = true },
    orbit(dx, dy) { cam.yaw0 = Math.max(-0.75, Math.min(0.75, cam.yaw0 - dx * 0.006)); cam.pit0 = Math.max(0.5, Math.min(1.45, cam.pit0 + dy * 0.005)); need = true },
    lean(x, y) { if (!still && !auto) { cam.lx = x; cam.ly = y; need = true } },
    inset(o) { INT = o; if (still || cam.par < 0.01) inset = o; need = true },
    resize() { const r = cv.getBoundingClientRect(); cssW = Math.max(1, r.width); cssH = Math.max(1, r.height); dpr = Math.min(opt.dpr || 2, window.devicePixelRatio || 1) * scale; W = Math.max(1, Math.round(cssW * dpr)); H = Math.max(1, Math.round(cssH * dpr)); if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H; need = true },
    // الخانة تحت نقطة على الشاشة (أو -1)
    pick(px, py) { if (!VP) return -1; const x = px / cssW * 2 - 1, y = 1 - py / cssH * 2, r = ray(x, y); if (!r || Math.abs(r[1]) < 1e-4) return -1; const t = (TOP - eye[1]) / r[1]; if (t < 0) return -1; const a = Math.round((eye[0] + r[0] * t) / PITCH + 1), b = Math.round((eye[2] + r[2] * t) / PITCH + 1); return a >= 0 && a < 3 && b >= 0 && b < 3 ? b * 3 + a : -1 },
    // مكان الخانة على الشاشة {x,y,w} لأزرار لوحة المفاتيح وقارئ الشاشة
    at(c) { if (!VP) return null; const [x, z] = cellPos(c), p = proj([x, TOP, z]), q = proj([x + TILE, TOP, z]), u = proj([x, TOP, z + TILE]); return { x: p[0], y: p[1], w: Math.abs(q[0] - p[0]) * 2, h: Math.abs(u[1] - p[1]) * 2 } },
    frame, brand, get lost() { return gl.isContextLost() }, set need(v) { need = v }, get scale() { return scale },
    destroy() { dead = true; const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext() }
  };
  const proj = v => { const p = xf(VP, v); return [(p[0] / p[3] * 0.5 + 0.5) * cssW, (0.5 - p[1] / p[3] * 0.5) * cssH] };
  let BX = null;                                       // محاور الكاميرا لشعاع الالتقاط
  const ray = (x, y) => { if (!BX) return null; const a = (x - BX.ox) * BX.tx, b = (y - BX.oy) * BX.ty; return norm([BX.f[0] + BX.r[0] * a + BX.u[0] * b, BX.f[1] + BX.r[1] * a + BX.u[1] * b, BX.f[2] + BX.r[2] * a + BX.u[2] * b]) };
  function camera() {
    const fov = 0.52, L = inset.l / cssW, R = inset.r / cssW, Tt = inset.t / cssH, B = inset.b / cssH, fw = Math.max(0.2, 1 - L - R), fh = Math.max(0.2, 1 - Tt - B), ox = L - R, oy = B - Tt, asp = cssW / cssH;
    const yaw = cam.yaw + (cam.lx1 || 0) * 0.10, pit = Math.max(0.35, Math.min(1.5, cam.pit + (cam.ly1 || 0) * 0.05)), dir = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)];
    const f = [-dir[0], -dir[1], -dir[2]], r = norm(cross(f, [0, 1, 0])), u = cross(r, f), ty = Math.tan(fov / 2), tx = ty * asp;
    // أقرب مسافة تظهر عندها اللوحة كاملة داخل المساحة الخالية من القوائم
    let d = 0; for (const x of [-1.86, 1.86]) for (const z of [-1.86, 1.86]) for (const y of [-0.42, 0.62]) { const p = [x, y, z], a = Math.abs(dot(p, r)), b = Math.abs(dot(p, u)), c = dot(p, f); d = Math.max(d, a / (tx * fw) - c, b / (ty * fh) - c) }
    const pr = cam.par; if (pr > 0.001) { const q = 0.80 * pr; let e = 0, cn = 0; for (const p of [[1.35, 1.25], [-1.35, 1.25], [0.6, 2.32], [-0.6, 2.32], null, null, null, null]) { let v; if (p) v = [r[0] * p[0], p[1] - q, r[2] * p[0]]; else { v = [cn & 1 ? 1.8 : -1.8, -0.34 - q, cn & 2 ? 1.8 : -1.8]; cn++ } const  a = Math.abs(dot(v, r)), b = Math.abs(dot(v, u)), c = dot(v, f); e = Math.max(e, a / (tx * fw) - c, b / (ty * fh) - c) } d += (e * 0.95 - d) * pr }
    cam.d = d * 1.04 / cam.zoom; const s = cam.sh > 0 ? Math.sin(tm * 70) * cam.sh * 0.035 : 0;
    eye = [dir[0] * cam.d + r[0] * s, dir[1] * cam.d + s * 0.7 + 0.80 * cam.par, dir[2] * cam.d]; const P = persp(fov, asp, 0.5, 60); P[8] = -ox; P[9] = -oy;
    VP = mul(P, look(eye, [eye[0] + f[0], eye[1] + f[1], eye[2] + f[2]], [0, 1, 0])); BX = { f, r, u, tx, ty, ox, oy };
  }
  const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  function step(dt) {
    let mv = false; const near = (a, b) => Math.abs(a - b) > 0.0008;
    if (auto) { cam.yaw0 = still ? 0.35 : Math.sin(tm * 0.22) * 0.5; cam.pit0 = still ? 0.8 : 0.80 + Math.sin(tm * 0.17) * 0.10; mv = !still }
    for (const q of [["yaw", "yaw0"], ["pit", "pit0"], ["zoom", "zoom0"], ["lx1", "lx"], ["ly1", "ly"], ["par", "par0"]]) { const b = cam[q[1]] || 0, a = cam[q[0]] || 0; if (near(a, b)) { cam[q[0]] = still ? b : ease(a, b, q[0] === "zoom" || q[0] === "par" ? 3 : WIN && WIN.big ? 2.2 : 5, dt); mv = true } }
    if (INT && inset !== INT) { const o = {}; let go = false; ["t", "b", "l", "r"].forEach(k => { o[k] = ease(inset[k], INT[k], 6, dt); if (Math.abs(o[k] - INT[k]) > 0.4) go = true }); inset = go ? o : INT; mv = true }
    if (WIN) mv = party(dt) || mv;
    if (cam.sh > 0) { cam.sh = Math.max(0, cam.sh - dt * 5); mv = true }
    TL.forEach(t => { if (t.dl > 0) { t.dl -= dt; mv = true; if (t.dl <= 0) { t.dl = 0; t.v -= 2.6 } } if (Math.abs(t.y) > 0.0004 || Math.abs(t.v) > 0.004) { t.v += (-t.y * 420 - t.v * 17) * dt; t.y += t.v * dt; mv = true } else { t.y = 0; t.v = 0 } });
    PC.forEach(p => {
      if (p.st === "fall") { mv = true; p.t += dt; p.vy -= 26 * dt; p.y += p.vy * dt; const k = Math.max(0, Math.min(1, p.y / 3.1)); if (!p.b) { p.tx = 0.5 * k; p.tz = 0.35 * k }
        const g = p.m ? 0 : Math.PI / 4; if (!p.b) { p.ry = g + p.sp * k * k * 0.5 }
        if (p.y <= 0) { p.y = 0; const v = -p.vy; p.b++; if (p.b === 1) { TL[p.c].v -= v * 0.16; cam.sh = Math.min(1, v / 13); FX.push({ k: "ring", t: 0, x: p.x, z: p.z, m: p.m }); p.wob = 1; p.ry = g } if (onHit) onHit(p.b === 1 ? 1 : 0.35 / p.b, p.m, p.c); if (p.b >= 3 || v < 1.4) { p.st = "rest"; p.vy = 0 } else p.vy = v * 0.30 } }
      if (p.wob > 0) { p.wob = Math.max(0, p.wob - dt * 2.6); mv = true }
      if (p.st === "out") { p.t += dt; mv = true; if (p.t > 0) { const k = Math.min(1, p.t / 0.32); p.s = 1 - k * k; p.y = k * 0.55; p.ry += dt * 9 * k } }
      if (near(p.low, p.lo)) { p.low = still ? p.lo : ease(p.low, p.lo, 7, dt); mv = true } if (p.low > 0.01 && !still) mv = true;
      if (near(p.dm, p.dim)) { p.dm = still ? p.dim : ease(p.dm, p.dim, 4, dt); mv = true }
      if (p.win >= 0) { p.win += dt; const t = p.win - p.wd; if (still) p.y = 0.16; else if (t > 0) { if (p.st === "fall") { p.st = "rest"; p.vy = 0; p.tx = p.tz = 0 } if (WIN && WIN.big && WIN.lv === 2) { p.orb = ease(p.orb || 0, 1, 3.2, dt); p.oa = (p.oa === undefined ? p.wi * 2.094 + 0.5 : p.oa) + dt * 1.25 } p.y = 0.20 + Math.abs(Math.sin(Math.min(1, t / 0.55) * Math.PI)) * 0.55 + Math.sin(t * 2.4) * 0.05; p.ry += dt * (1.0 + 7 * Math.exp(-t * 3)) } if (!still) mv = true }
    });
    PC = PC.filter(p => !(p.st === "out" && p.t > 0.32));
    if (CUP) { mv = true; CUP.t += dt; CUP.ry += dt * (0.75 + 8.5 * Math.exp(-CUP.t * 2.1)); if (CUP.out) { CUP.out += dt; if (CUP.out > 0.4) CUP = null } }
    if (BEAM) { BEAM.t = still ? 1 : BEAM.t + dt; mv = mv || !still }
    if (ghost) { ghT += dt; if (ghT < 0.5) mv = true }
    FX = FX.filter(f => { f.t += dt; mv = true; if (f.k === "burst" && f.t >= 0) { burst(f.x, f.z); return false } return f.t < 0.55 });
    if (SP.length) { mv = true; SP = SP.filter(s => { s.t += dt; s.v[1] -= (s.f ? 6.4 : 5.2) * dt; const dr = Math.exp(-(s.f ? 2.1 : 1.5) * dt); if (s.f && s.w) { s.p[0] += Math.sin(s.t * 3.1 + s.h) * s.f * 0.45 * dt; s.p[2] += Math.cos(s.t * 2.6 + s.h) * s.f * 0.35 * dt } s.v[0] *= dr; s.v[1] *= dr; s.v[2] *= dr; for (let i = 0; i < 3; i++) s.p[i] += s.v[i] * dt; if (s.p[1] < FLOOR + 0.02) { s.p[1] = FLOOR + 0.02; s.v = [0, 0, 0]; s.w = 0 } s.a += s.w * dt; return s.t < s.l }) }
    return mv;
  }
  // الاحتفال: 1) إضاءة القطع (مع أول نغمة) 2) الضربة الكبيرة: الكأس والمدافع وموجة الخانات 3) دفعة ثانية ومطر ذهبي
  function party(dt) {
    const w = WIN; w.t += dt; let mv = false;
    if (!w.cue && w.t >= w.D) { w.cue = true; if (onCue) onCue() }
    if (still) return !w.cue;
    if (!w.big && w.t >= w.D + (w.lv === 2 ? 0.56 : 0.45)) { w.big = true; if (w.lv === 1) burst(w.x, w.z);
      if (w.lv === 2) { CUP = { t: 0, ry: -0.9, out: 0 }; SV = [cam.yaw0, cam.pit0]; cam.par0 = 1; cam.pit0 = 0.52; cam.yaw0 = 0.32; cam.sh = 0.8; FX.push({ k: "ring", t: 0, x: 0, z: 0, m: 0, s: 2.6 }); TL.forEach((t, i) => { const p = cellPos(i); t.dl = Math.hypot(p[0], p[1]) * 0.075 + 0.001 }); cannon(1); cannon(-1) } }
    if (w.big && w.lv === 2) { const e = w.t - w.D - 0.56; if (e > 0.8 && !w.sal) { w.sal = 1; cannon(1); cannon(-1) } if (e > 0.5 && e < 3.4) { w.rain += dt * (opt.low ? 18 : 42); while (w.rain > 1) { w.rain--; bit([(Math.random() - 0.5) * 4.4, 3.6 + Math.random(), (Math.random() - 0.6) * 3], [0, -0.6, 0], 3.2) } } if (e < 3.5) mv = true }
    return mv || !w.big;
  }
  const PAL = () => [T.cup, T.star, T.trim, T.th, T.x, T.o, T.bg.map(v => v * 1.8 + 0.1)];
  function bit(p, v, l) { if (SP.length > (opt.low ? 170 : 420)) return; const C = PAL(), k = Math.random(); SP.push({ p, v, a: Math.random() * 6, w: 4 + Math.random() * 9, ax: norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), s: 0.032 + Math.random() * 0.035, e: k < 0.22 ? 2.6 : k < 0.6 ? 1 : 0.55, c: C[Math.floor(Math.random() * C.length)], t: 0, l: l + Math.random(), f: 0.6 + Math.random(), h: Math.random() * 6 }) }
  function cannon(sd) { for (let i = 0; i < (opt.low ? 45 : 105); i++) { const u = 6.5 + Math.random() * 7.5, a = (0.02 + Math.random() * 0.46) * sd; bit([sd * 2.15, -0.2, 0.7 + Math.random() * 0.2], [-Math.sin(a) * u, Math.cos(a) * u, (Math.random() - 0.62) * 2.6], 3.0) } }
  function burst(x, z) { const C = [T.x, T.o, T.trim, T.th, T.bg.map(v => v * 1.8 + 0.1)]; for (let i = 0; i < (opt.low ? 90 : 170); i++) { const a = Math.random() * 6.283, r = Math.random(), u = 3.2 + Math.random() * 4.6; SP.push({ p: [x, 0.5, z], v: [Math.cos(a) * r * 3.4, u, Math.sin(a) * r * 3.4], a: Math.random() * 6, w: 4 + Math.random() * 12, ax: norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), s: 0.03 + Math.random() * 0.045, c: C[i % C.length], t: 0, l: 2.4 + Math.random() * 1.6 }) } }

  // ===== الرسم =====
  const bind = m => { gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i) };
  const matOf = m => m ? { c: T.o, ro: K.or, me: K.om } : { c: T.x, ro: K.xr, me: K.xm };
  function pieces(L, p, al, em) {
    const mt = matOf(p.m), w = p.wob ? Math.sin(p.wob * 22) * p.wob * p.wob * 0.09 : 0, s = Math.max(0.001, p.s * (1 - 0.10 * p.low)), y = TOP + 0.115 * s + p.y + TL[p.c].y, r = [p.tx + w, p.ry, p.tz - w * 0.7], a = al * p.a * (1 - p.low * (still ? 0.62 : 0.55 + 0.16 * Math.sin(tm * 5))) * (1 - p.dm * 0.0);
    if (p.orb > 0.001) { const o = p.orb, sx = Math.cos(p.oa) * 1.18, sz = Math.sin(p.oa) * 1.18, k = s * (1 - 0.14 * o), P = [p.x + (sx - p.x) * o, y + (1.22 + Math.sin(p.oa * 2 + p.wi) * 0.10 - y) * o + Math.sin(o * Math.PI) * 0.5, p.z + (sz - p.z) * o], th = Math.PI / 2 - p.oa, A = mul(trs(P, [0, th * o, 0], [1, 1, 1]), trs([0, 0, 0], [o * 1.42, 0, 0], [1, 1, 1])), em1 = { c: mt.c, ro: mt.ro, me: mt.me, al: 1, em: em || 0, cast: true, S: [k, k, k] };
      if (p.m) L.push(Object.assign({ g: MS.ring, M: mul(A, trs([0, 0, 0], [0, p.ry * (1 - o), 0], [k, k, k])) }, em1)); else { const ry = p.ry * (1 - o) + Math.PI / 4 * o; [0, Math.PI / 2].forEach(t => L.push(Object.assign({ g: MS.bar, M: mul(A, trs([0, 0, 0], [0, ry + t, 0], [k, k, k])) }, em1))) } return }
    const q = { c: mt.c.map(v => v * (1 - 0.62 * p.dm)), ro: Math.min(1, mt.ro + p.dm * 0.25), me: mt.me, al: a, em: em || 0, cast: a > 0.6 };
    if (p.m) L.push(Object.assign({ g: MS.ring, M: trs([p.x, y, p.z], r, [s, s, s]), S: [s, s, s] }, q));
    else { const k = [s, s, s]; const M = trs([p.x, y, p.z], r, k); L.push(Object.assign({ g: MS.bar, M, S: k }, q)); L.push(Object.assign({ g: MS.bar, M: mul(M, trs([0, 0, 0], [0, Math.PI / 2, 0], [1, 1, 1])), S: k }, q)) }
  }
  function list() {
    const L = [], I = [1, 1, 1]; L.push({ g: MS.base, M: trs([0, -0.21, 0], [0, 0, 0], I), S: I, c: T.wood, c2: T.wood2, ro: 0.35, me: 0, pat: 1, cast: true });
    L.push({ g: MS.trim, M: trs([0, -0.008, 0], [0, 0, 0], I), S: I, c: T.trim, ro: 0.24, me: 1 });
    for (let i = 0; i < 9; i++) { const [x, z] = cellPos(i), h = ghost && ghost.c === i ? 1 : 0; L.push({ g: MS.tile, M: trs([x, TOP - 0.09 + TL[i].y, z], [0, 0, 0], I), S: I, c: T.tile, c2: T.tile2, c3: T.th, ro: 0.55, me: 0, pat: K.pat, seed: i * 3.7, em: h * 0.035, cast: true }) }
    PC.forEach(p => pieces(L, p, 1, p.win >= 0 ? 0.10 + 0.05 * Math.sin(tm * 4) : 0));
    if (CUP) { const t = Math.min(1, CUP.t / 0.75), b = t - 1, k0 = Math.max(0.001, 1 + 2.4 * b * b * b + 1.4 * b * b), k = CUP.out ? Math.max(0.001, k0 * (1 - Math.min(1, CUP.out / 0.4))) : k0, q = [k, k, k], M = trs([0, TOP + 0.02 + 0.34 * k + Math.sin(CUP.t * 1.7) * 0.035 * t, 0], [0, CUP.ry, 0], [k * 1.02, k * 1.02, k * 1.02]);
      L.push({ g: MS.foot, M, S: q, c: T.cup2, ro: 0.22, me: 0, cast: true }); L.push({ g: MS.cup, M, S: q, c: T.cup, ro: 0.16, me: 1, pat: 5, em: 0.03, cast: true }); L.push({ g: MS.star, M, S: q, c: T.star, ro: 0.2, me: 0, em: 0.12, cast: true }) }
    if (ghost) { const [x, z] = cellPos(ghost.c), k = still ? 1 : 1 - Math.exp(-ghT * 12); pieces(L, { c: ghost.c, m: ghost.m, x, z, y: 0.10 * k, ry: ghost.m ? 0 : Math.PI / 4, tx: 0, tz: 0, s: 0.94 * k + 0.001, a: 0.42, low: 0, dm: 0 }, 1, 0.05) }
    return L;
  }
  function drawMain(L, vp, mir) {
    const P = PR.main, u = P.u; gl.useProgram(P.p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uLV, false, LV); gl.uniform3fv(u.uCam, mir ? [eye[0], 2 * FLOOR - eye[1], eye[2]] : eye); gl.uniform3fv(u.uKey, key); gl.uniform3fv(u.uFill, T.fill); gl.uniform1f(u.uPx, 1 / SM); gl.uniform1f(u.uMir, mir ? 1 : 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX); gl.uniform1i(u.uSh, 0);
    L.forEach(o => { const al = o.al === undefined ? 1 : o.al; if (mir || al < 0.995) gl.enable(gl.BLEND); else gl.disable(gl.BLEND); bind(o.g); gl.uniformMatrix4fv(u.uM, false, o.M); gl.uniform3fv(u.uS, o.S); gl.uniform3fv(u.uC, o.c); gl.uniform3fv(u.uC2, o.c2 || o.c); gl.uniform3fv(u.uC3, o.c3 || o.c); gl.uniform1f(u.uRo, o.ro); gl.uniform1f(u.uMe, o.me); gl.uniform1f(u.uPat, o.pat || 0); gl.uniform1f(u.uSeed, o.seed || 0); gl.uniform1f(u.uAl, al); const e = o.em || 0; gl.uniform3f(u.uEm, o.c[0] * e, o.c[1] * e, o.c[2] * e); gl.drawElements(gl.TRIANGLES, o.g.n, gl.UNSIGNED_SHORT, 0) });
  }
  function glow(kind, M, c, al, t) { const u = PR.glow.u; gl.uniformMatrix4fv(u.uM, false, M); gl.uniform1f(u.uKind, kind); gl.uniform3fv(u.uC, c || [0, 0, 0]); gl.uniform1f(u.uAl, al); gl.uniform1f(u.uT, t || 0); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0) }
  function render() {
    camera(); const L = list(), solid = L.filter(o => o.al === undefined || o.al >= 0.995), clear = L.filter(o => !(o.al === undefined || o.al >= 0.995));
    gl.enableVertexAttribArray(1);
    // 1) خريطة الظل
    gl.bindFramebuffer(gl.FRAMEBUFFER, FB); gl.viewport(0, 0, SM, SM); gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(PR.dep.p); gl.uniformMatrix4fv(PR.dep.u.uLV, false, LV); gl.frontFace(gl.CCW);
    L.forEach(o => { if (!o.cast) return; bind(o.g); gl.uniformMatrix4fv(PR.dep.u.uM, false, o.M); gl.drawElements(gl.TRIANGLES, o.g.n, gl.UNSIGNED_SHORT, 0) });
    // 2) الخلفية
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    { const u = PR.bg.u, a = cssW / cssH; gl.useProgram(PR.bg.p); bind(MS.quad); gl.uniform3fv(u.uC, T.bg); gl.uniform3fv(u.uC2, T.bg2); gl.uniform2f(u.uA, a > 1 ? a / 1.35 : 0.9, a > 1 ? 1 : 0.9 / a * 0.62); gl.uniform2f(u.uO, BX.ox, BX.oy + 0.12); gl.uniform1f(u.uK, 0.62); gl.uniform1f(u.uW, cam.par); gl.uniform1f(u.uT, tm); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0) }
    // 3) الانعكاس على الأرضية ثم ظل اللوحة عليها
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (!opt.low) { const MI = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * FLOOR, 0, 1]); gl.frontFace(gl.CW); drawMain(solid, mul(VP, MI), true); gl.frontFace(gl.CCW); gl.clear(gl.DEPTH_BUFFER_BIT) }
    gl.enable(gl.BLEND); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.useProgram(PR.glow.p); gl.uniformMatrix4fv(PR.glow.u.uVP, false, VP); gl.uniformMatrix4fv(PR.glow.u.uLV, false, LV); gl.uniform1i(PR.glow.u.uSh, 0); gl.uniform1f(PR.glow.u.uPx, 1 / SM); bind(MS.quad); glow(0, trs([0, FLOOR, 0], [0, 0, 0], [6, 1, 6]), null, 1, 0);
    // 4) اللوحة والقطع
    gl.depthMask(true); gl.enable(gl.CULL_FACE); drawMain(solid, VP, false);
    // 5) الاسم على الحافة
    gl.enable(gl.BLEND); gl.depthMask(false); { const u = PR.txt.u; gl.useProgram(PR.txt.p); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uM, false, trs([0, -0.215, 1.862], [Math.PI / 2, 0, 0], [1.0, 1, 0.094])); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TT); gl.uniform1i(u.uSh, 0); gl.uniform3fv(u.uC, T.trim); gl.uniform1f(u.uAl, 0.9); gl.disable(gl.CULL_FACE); bind(MS.quad); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0) }
    // 6) التوهّجات: حلقة الارتطام وشعاع الفوز
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX); gl.useProgram(PR.glow.p); FX.forEach(f => { if (f.k === "ring") glow(2, trs([f.x, TOP + 0.012, f.z], [0, 0, 0], [f.s || 0.72, 1, f.s || 0.72]), T.beam, (f.s ? 0.95 : 0.5) * (1 - f.t / 0.55), f.t / 0.55) });
    if (BEAM && BEAM.t > 0) { const a = BEAM.a, b = BEAM.b, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) / 2 + 0.62; glow(1, trs([(a[0] + b[0]) / 2, TOP + 0.014, (a[1] + b[1]) / 2], [0, Math.atan2(-dz, dx), 0], [l, 1, 0.42]), T.beam, 0.85 + (still ? 0 : 0.2 * Math.sin(tm * 4)), Math.min(1.13, BEAM.t / 0.4)) }
    // 7) القطع الشفافة (ستختفي / الظل قبل اللعب): العمق أولاً حتى لا يظهر داخل القطعة
    gl.enable(gl.CULL_FACE); clear.forEach(o => { gl.depthMask(true); gl.colorMask(false, false, false, false); drawMain([o], VP, false); gl.colorMask(true, true, true, true) }); gl.depthFunc(gl.LEQUAL); drawMain(clear, VP, false); gl.depthFunc(gl.LESS);
    // 8) القصاصات
    if (SP.length) { const A = new Float32Array(SP.length * 36); let n = 0; SP.forEach(s => { const x = s.ax, y = norm(cross(x, [0.3, 1, 0.2])), z = cross(x, y), ca = Math.cos(s.a), sa = Math.sin(s.a), u = [0, 1, 2].map(i => y[i] * ca + z[i] * sa), v = x, nn = cross(u, v), lt = 0.35 + 0.9 * Math.abs(dot(nn, key)), f = Math.min(1, (s.l - s.t) * 2) * s.s; [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]].forEach(q => { for (let i = 0; i < 3; i++) A[n++] = s.p[i] + (u[i] * q[0] + v[i] * q[1] * (s.e || 0.62)) * f; for (let i = 0; i < 3; i++) A[n++] = Math.min(1, s.c[i] * lt) }) });
      gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.useProgram(PR.part.p); gl.uniformMatrix4fv(PR.part.u.uVP, false, VP); gl.bindBuffer(gl.ARRAY_BUFFER, PB); gl.bufferData(gl.ARRAY_BUFFER, A, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.drawArrays(gl.TRIANGLES, 0, SP.length * 6); gl.enable(gl.CULL_FACE) }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  // إطار واحد. يرجع true لو رُسم. dt بالثواني. الجهاز البطيء تُخفَّض دقته وحده
  function frame(dt, raw) {
    if (dead || gl.isContextLost()) return false; dt = Math.min(0.05, Math.max(0, dt)); tm += dt; const mv = step(dt); if (!mv && !need) { slow = 0; return false } need = false; render();
    if (!opt.fix && mv && raw) { slow = raw > 0.030 ? slow + 1 : Math.max(0, slow - 2); const mn = CUP ? 0.66 : 0.5; if (slow > 24 && scale > mn) { if (CUP && !sc0) sc0 = scale; scale = Math.max(mn, scale * 0.8); slow = 0; api.resize() } }
    return true;
  }
  try { init() } catch (e) { try { console.warn(String(e && e.message || e)) } catch (x) { } return null }
  setLook(0);
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); if (opt.onLost) opt.onLost() });
  cv.addEventListener("webglcontextrestored", () => { if (dead) return; try { init(); need = true; if (opt.onBack) opt.onBack() } catch (e) { if (opt.onLost) opt.onLost(true) } });
  return api;
}
