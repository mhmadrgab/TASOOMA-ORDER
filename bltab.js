// 🎱 (v555) بلياردو تاسومة: رسم الطاولة على كارت الشاشة مرة واحدة عند كل تغيير مقاس (خشب بورنيش، قماش، حواف مجسّمة، جيوب جلد بأطواق معدنية تحت مصباح واحد طويل).
// make() يرجع null لو الجهاز لا يدعم WebGL، فترسمها drawTable في blskin.js بالطريقة العادية. الهندسة نفس أرقام المحاكاة (POCKETS و CUSH).
const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec4 u_t;uniform vec2 u_o;uniform float u_h;uniform vec2 u_dn;uniform float u_px;uniform vec2 u_j;
uniform vec3 u_f,u_hi,u_lo,u_r0,u_r1,u_tr;uniform vec3 u_pk[6];uniform sampler2D u_d;uniform vec4 u_c0[6];uniform vec4 u_c1[6];
const vec2 TS=vec2(1000.,500.);const float M=46.,CU=15.,RO=30.,TH=12.;
float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.31);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
float w1(vec2 p){p*=vec2(.018,.035);return .6*vn(p)+.4*vn(p*2.7);}
float sb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float sg(vec2 p,vec2 a,vec2 b){vec2 v=b-a,w=p-a;return length(w-v*clamp(dot(w,v)/dot(v,v),0.,1.));}
float quad(vec2 p,vec4 q,vec4 r){vec2 a=q.xy,b=q.zw,c=r.xy,d=r.zw;float m=min(min(sg(p,a,b),sg(p,b,c)),min(sg(p,c,d),sg(p,d,a)));
 vec4 s=vec4((b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x),(c.x-b.x)*(p.y-b.y)-(c.y-b.y)*(p.x-b.x),(d.x-c.x)*(p.y-c.y)-(d.y-c.y)*(p.x-c.x),(a.x-d.x)*(p.y-d.y)-(a.y-d.y)*(p.x-d.x));
 bool i=(s.x>=0.&&s.y>=0.&&s.z>=0.&&s.w>=0.)||(s.x<=0.&&s.y<=0.&&s.z<=0.&&s.w<=0.);return i?-m:m;}
float cush(vec2 p){float d=1e4;for(int i=0;i<6;i++)d=min(d,quad(p,u_c0[i],u_c1[i]));return d;}
// ضوء ثلاثة مصابيح متقاربة فوق خط الوسط: بقعة واحدة ناعمة بلا شرائط
vec3 lampAt(int i){return vec3(i==0?270.:i==1?500.:730.,250.,360.);}
float irr(vec3 p,vec3 n){float s=0.;for(int i=0;i<3;i++){vec3 v=lampAt(i)-p;float d=dot(v,v);s+=max(0.,dot(n,v)/sqrt(d))*129600./d*(v.z/sqrt(d));}return s*.36;}
// انعكاس المصابيح والغرفة على الورنيش والمعدن
float box(vec2 q,vec2 s,float b){vec2 d=abs(q)-s;return (1.-smoothstep(-b,b,d.x))*(1.-smoothstep(-b,b,d.y));}
vec3 refl(vec3 p,vec3 n,float b){vec3 e=vec3(500.,250.,1500.),v=normalize(p-e),r=reflect(v,n);vec3 c=mix(vec3(.030,.020,.034),vec3(.16,.11,.17),smoothstep(.2,1.,r.z));if(r.z<=.02)return c*.4;
 for(int i=0;i<3;i++){vec3 L=lampAt(i);vec2 q=p.xy+r.xy*((L.z-p.z)/r.z)-L.xy;c+=vec3(1.,.86,.64)*box(q,vec2(92.,46.),b)*2.6;}
 c+=vec3(.50,.36,.58)*box(vec2(r.x*.6,r.y+.62),vec2(.7,.10),.16)*.5;return c;}
vec3 lin(vec3 c){return c*c;}vec3 sat(vec3 c,float k){return max(vec3(0.),mix(vec3(dot(c,vec3(.3,.59,.11))),c,k));}
// كل منطقة تحدد خامتها فقط (اللون D، الميل n، الارتفاع z، اللمعة Sp…) والإضاءة تُحسب مرة واحدة في الآخر: برنامج أصغر يجهز أسرع
vec4 shade(vec2 p){
 vec2 c=p-TS*.5;float o=sb(c,TS*.5+M,RO);
 if(o>0.){ // جانب الطاولة ثم ظلها على الأرض
  float s=sb(c-u_dn*TH,TS*.5+M,RO);if(s<0.){float k=clamp(o/TH,0.,1.);vec3 w=lin(u_r1)*(.75-.62*k);w+=lin(u_tr)*.10*smoothstep(.16,.0,abs(k-.12));return vec4(w,1.);}
  float g=sb(c-u_dn*(TH+12.),TS*.5+M-6.,RO+10.);return vec4(0.,0.,0.,.36*exp(-max(0.,s)*.16)+.46*(1.-smoothstep(-6.,46.,g)));}
 vec2 q=max(-p,p-TS);bool ver=q.x>q.y;float out1=max(q.x,q.y);vec2 dir=ver?vec2(p.x<0.?1.:-1.,0.):vec2(0.,p.y<0.?1.:-1.); // نحو الداخل
 float hp=1e4,hr=17.;vec2 hc=vec2(0.);for(int i=0;i<6;i++){float d=length(p-u_pk[i].xy)-u_pk[i].z;if(d<hp){hp=d;hc=u_pk[i].xy;hr=u_pk[i].z;}}
 vec4 dc=texture2D(u_d,vec2((p.x+M)/(TS.x+2.*M),(p.y+M)/(TS.y+2.*M)));vec3 da=dc.a>.003?lin(dc.rgb/dc.a):vec3(0.);
 vec3 TR=lin(u_tr),HI=lin(u_hi);vec2 rd=normalize(p-hc+.001);float an=atan(rd.y,rd.x);
 // عروق الخشب (تُحسب للإطار) أو جلد الجيب: نفس الضوضاء بإحداثيات مختلفة
 vec2 u=ver?p.yx:p;float seed=ver?(p.x<0.?3.:7.):(p.y<0.?0.:5.);float w0=fbm(hp<0.?vec2(an*9.,length(p-hc)*.3):vec2(u.x*.0042+seed*3.1,out1*.055+seed));
 // ===== داخل الجيب: جدار جلد يضيئه المصباح من الجهة البعيدة ثم ظلام =====
 if(hp<0.){vec2 v=p-hc;vec2 tc=normalize(TS*.5-hc+.01);float in2=length(v-tc*hr*.26)-hr*.70;float w=smoothstep(-1.,hr*.40,in2);
  vec3 l=mix(vec3(.052,.034,.044),vec3(.105,.066,.07),w0)*(.55-.45*dot(rd,tc));l*=.8+.35*smoothstep(.3,.9,abs(fract(an*4.775)-.5)*2.);
  vec3 r=mix(vec3(.0035,.0025,.004),l*1.6,w*w);r*=.35+.65*smoothstep(0.,-2.2,hp);r+=TR*.16*smoothstep(1.4,0.,abs(hp+.7))*max(0.,.25-dot(rd,tc));return vec4(r,1.);}
 float cd=cush(p);vec3 D,A=vec3(0.),Sp=vec3(0.),n=vec3(0.,0.,1.);float z=24.,a=1.,b=0.,bl=46.,K=1.,sq=0.;float gr=vn(p*u_px*.85);
 if(cd<0.){ // ===== الحافة المطاطية المكسوّة بالقماش =====
  float t=clamp(out1/CU,0.,1.);n=normalize(vec3(dir*mix(.10,1.9,pow(clamp(1.-t/.52,0.,1.),1.7)),1.));z=20.;
  D=sat(lin(mix(u_f,u_hi,.05)),1.3)*(.92+.16*gr)*(1.-.55*smoothstep(1.6,0.,out1))*(1.-.5*smoothstep(.80,1.,t))+HI*.26*exp(-pow((out1-4.2)/2.4,2.));a=.92;b=.13;
  float je=ver?min(abs(p.y-32.+out1*1.28),abs(TS.y-32.-p.y+out1*1.28)):min(min(abs(p.x-32.+out1*1.28),abs(TS.x-32.-p.x+out1*1.28)),min(abs(p.x-473.5-out1*.25),abs(p.x-526.5+out1*.25)));K=1.-.42*smoothstep(2.6,.2,je);}
 else if(out1>CU){ // ===== الإطار: معدن حول الجيوب، خشب، علامات صدفية =====
  float aw=hr>17.?9.5:8.;vec2 od=normalize(c-clamp(c,-(TS*.5+M-RO),TS*.5+M-RO)+.001);
  if(hp<aw&&o<-1.6){float k=clamp(min(hp,min(aw-hp,-1.6-o))/3.2,0.,1.);float tl=(1.-k)*(1.-k)*1.25*(hp<aw*.5?-1.:1.);
   float br=vn(vec2(an*150.,hp*.35))*.6+vn(vec2(an*60.,hp*.6))*.4;n=normalize(vec3(o>-5.5&&-1.6-o<aw-hp?od*abs(tl):rd*tl,1.));n=normalize(n+vec3(rd.y,-rd.x,0.)*(br-.5)*.13);
   float sk=smoothstep(.05,.75,dot(n.xy,-u_dn)+.15*sin(an*3.+1.2)+.12),f=.62+.5*(.5+.5*sin(an*2.+.7));D=TR*(.75+.35*br)*f;a=.30;b=.10;A=mix(TR,vec3(1.,.95,.85),.45)*sk*(.55+.2*br)*f;Sp=mix(TR,vec3(1.),.3)*.9*f;K=(.55+.45*smoothstep(0.,1.6,hp))*(.6+.4*smoothstep(0.,.9,aw-hp));}
  else{float ac=(out1-CU)/(M-CU);float ri=fbm(vec2(u.x*.010+seed*9.,out1*.16)+w0*2.2);float bd=smoothstep(.0,1.,.5+.5*sin(ri*17.+out1*.10));float st=.6*vn(vec2(u.x*.045+seed,out1*1.5))+.4*vn(vec2(u.x*.09+seed,out1*3.1)),fi=vn(vec2(u.x*.11+seed,out1*4.2));
   vec3 al=mix(lin(u_r1)*1.25,lin(u_r0)*1.05,clamp(.12+.42*bd+.5*(st-.45),0.,1.));al*=.86+.22*fi;al=mix(al,da,dc.a);
   float bo=clamp(1.+o/8.,0.,1.),bi=clamp(1.-(out1-CU)/4.5,0.,1.);n=normalize(vec3((o>-9.?od:-dir)*bo*bo*1.3+dir*(bi*bi*1.1+(.5-ac)*.34)+(vec2(fi,st)-.5)*.012,1.));
   float il=abs(o+10.5);bl=52.;if(il<1.05){D=TR;a=.735;b=.36;Sp=TR*.9;K=1.-.4*smoothstep(.5,1.05,il);}
   else{D=al*1.25;a=1.05;b=.16;Sp=vec3((.05+.35*pow(1.-n.z,3.))*2.4);K=1.-.4*smoothstep(2.2,1.05,il);}
   float m=mod(u.x+62.5,125.)-62.5,ix=floor(u.x/125.+.5);bool ok=ix>.5&&ix<(ver?4.:8.)-.5&&!(!ver&&abs(ix-4.)<.5);float dd=abs(m)/6.2+abs(out1-30.5)/3.9; // العلامات الصدفية
   if(ok&&dd<1.35){Sp=vec3(0.);if(dd<1.){D=mix(vec3(.90,.82,.80),mix(vec3(.72,.80,.86),vec3(.95,.78,.86),gr),.55);a=.65;b=.40;A=vec3(.12*smoothstep(.25,.0,abs(m/6.2+(out1-30.5)/3.9-.25)));}else{D=mix(TR,al*.4,smoothstep(1.16,1.35,dd));a=.73;b=.46;}}
   if(q.x>CU&&q.y>CU)K*=1.-.45*smoothstep(1.1,.2,abs(q.x-q.y)); // وصلة الركن
   K*=(.45+.55*smoothstep(CU,CU+1.8,out1))*(.70+.30*smoothstep(0.,-1.8,o))*(1.-.45*exp(-max(0.,hp-aw)*.30));}}
 else{ // ===== القماش =====
  D=mix(sat(lin(u_f),1.32),da,dc.a)*(.90+.13*(.6*gr+.4*h21(floor(p*u_px))))*(.95+.10*w1(p));z=0.;b=.10;sq=1.;
  // ظل الحواف: تلامس حاد + ظل أنعم يميل بعيداً عن المصباح
  K=(1.-.62*exp(-max(cd,0.)*.42))*(1.-.34*exp(-max(cd-dot(dir,u_dn)*3.,0.)*.17))*(1.-.55*exp(-max(hp,0.)*.34));}
 float E=irr(vec3(p,z),n);vec3 r=D*(E*a+b)+A+Sp*refl(vec3(p,z),n,bl)+HI*.05*sq*E*E*E;return vec4(r*K,1.);}
vec3 tone(vec3 x){x*=1.08;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=vec2(gl_FragCoord.x,u_h-gl_FragCoord.y)+u_j-u_o;vec4 k=shade(vec2(u_t.x*d.x+u_t.y*d.y,u_t.z*d.x+u_t.w*d.y));gl_FragColor=vec4(sqrt(tone(k.rgb))*k.a,k.a);}`;
const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
let G = null, bad = false, W8 = null, CB = null, LN = 0;
// (v556) لو أوقف الجوال كارت الشاشة تضيع صورة الطاولة: ننادي cb لتُرسم من جديد، وبعد 3 مرات نكمل بالرسم العادي
export function onlost(cb) { CB = cb }
// يبدأ تجهيز البرنامج دون انتظار (يكمله كارت الشاشة في الخلفية والقائمة مفتوحة)
export function warm(done) {
  if (G || W8 || bad) return; try { W8 = begin(); if (!W8) { bad = true; return } } catch (e) { bad = true; return }
  const w = W8; if (!w.par) return; let n = 0; const t = setInterval(() => { try { if (W8 !== w || ++n > 100) { clearInterval(t); return } if (!w.g.getProgramParameter(w.p, 0x91B1)) return; clearInterval(t); G = init(); if (G) { G.g.drawArrays(G.g.TRIANGLES, 0, 3); G.g.flush(); if (done) setTimeout(done, 30) } } catch (e) { clearInterval(t); bad = true } }, 80); // أول رسمة صغيرة تُكمل التجهيز
}
function begin() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 8; const o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: true };
  let g = null; try { g = cv.getContext("webgl", o) || cv.getContext("experimental-webgl", o) } catch (e) { } if (!g) return null;
  if (!(g.getShaderPrecisionFormat(g.FRAGMENT_SHADER, g.HIGH_FLOAT) || {}).precision) return null; // الحساب يحتاج دقة عالية
  const par = !!g.getExtension("KHR_parallel_shader_compile"), p = g.createProgram(), sh = []; for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); sh.push(h) }
  g.bindAttribLocation(p, 0, "a"); g.linkProgram(p); return { cv, g, p, sh, par };
}
function init() {
  if (!W8) W8 = begin(); const w = W8; W8 = null; if (!w) return null; const { cv, g, p, sh } = w;
  if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(sh.map(h => g.getShaderInfoLog(h)).join(" ") + g.getProgramInfoLog(p)); g.useProgram(p);
  const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const U = {}; for (const n of ["t", "o", "h", "dn", "px", "j", "f", "hi", "lo", "r0", "r1", "tr", "pk", "d", "c0", "c1"]) U[n] = g.getUniformLocation(p, "u_" + n);
  const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); cv.addEventListener("webglcontextlost", () => { if (G && G.cv === cv) G = null; if (++LN > 3) bad = true; if (CB) CB() }); return { cv, g, U, max: g.getParameter(g.MAX_TEXTURE_SIZE) };
}
// يرسم الطاولة T في c (سياق 2D)، و m = تحويل وحدات الطاولة إلى بكسل [a,b,c,d,e,f]. decal(ctx) يرسم نقوش القماش والإطار بوحدات الطاولة. يرجع false لو تعذّر
export function table(c, T, K, m, decal) {
  if (bad) return false;
  try {
    if (!G) G = init(); if (!G) { bad = true; return false }
    const { cv, g, U } = G, W = K.W, H = K.H, M = K.M, w = c.canvas.width, h = c.canvas.height, px = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])); if (Math.max(w, h) > G.max) return false;
    if (cv.width < w) cv.width = w; if (cv.height < h) cv.height = h; // (v589) تكبر فقط: تغيير المقاس كان ينتظر كارت الشاشة ويوقف الصفحة
    const ds = Math.min(2, Math.max(0.25, px), G.max / (W + 2 * M)), dv = document.createElement("canvas"); dv.width = Math.round((W + 2 * M) * ds); dv.height = Math.round((H + 2 * M) * ds); const dc = dv.getContext("2d"); dc.setTransform(ds, 0, 0, ds, M * ds, M * ds); decal(dc);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, dv);
    const D = m[0] * m[3] - m[1] * m[2]; g.viewport(0, 0, w, h); g.uniform4f(U.t, m[3] / D, -m[2] / D, -m[1] / D, m[0] / D); g.uniform2f(U.o, m[4], m[5]); g.uniform1f(U.h, h); g.uniform2f(U.dn, K.dn[0], K.dn[1]); g.uniform1f(U.px, px); g.uniform1i(U.d, 0);
    for (const k of ["f", "hi", "lo", "r0", "r1", "tr"]) { const v = hex(T[k]); if (k === "r0") { const z = hex(T.r1); if (z[0] + z[1] + z[2] > 1.5) for (let i = 0; i < 3; i++) v[i] = z[i] + (v[i] - z[i]) * 0.35 } // الخشب الفاتح: عروق أهدأ
      if (k !== "tr" && k[0] !== "r" && v[1] > v[0] && v[0] > v[2]) { v[0] *= 0.84; v[2] *= 1.05 } if (k === "f" || k === "hi") { const y = v[0] * v[0] * 0.3 + v[1] * v[1] * 0.59 + v[2] * v[2] * 0.11, u = y < 0.09 ? Math.pow(0.09 / Math.max(y, 0.004), T.pat === "ngt" ? 0.16 : 0.42) : 1; for (let i = 0; i < 3; i++) v[i] = Math.min(1, v[i] * u) } g.uniform3fv(U[k], v) } // الزيتوني تحت المصباح الدافئ يصفرّ، فنبرّده قليلاً
    g.uniform3fv(U.pk, [].concat.apply([], K.POCKETS)); g.uniform4fv(U.c0, [].concat.apply([], K.CUSH.map(q => q.slice(0, 4)))); g.uniform4fv(U.c1, [].concat.apply([], K.CUSH.map(q => q.slice(4, 8))));
    // أربع لقطات بإزاحة أقل من بكسل ومتوسطها: حواف ناعمة بلا تكبير (وأسرع أربع مرات في التجهيز من حلقة داخل البرنامج)
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.CONSTANT_ALPHA, g.ONE_MINUS_CONSTANT_ALPHA); [[-0.125, -0.375], [0.375, -0.125], [0.125, 0.375], [-0.375, 0.125]].forEach((q, i) => { g.blendColor(0, 0, 0, 1 / (i + 1)); g.uniform2f(U.j, q[0], q[1]); g.drawArrays(g.TRIANGLES, 0, 3) }); if (g.isContextLost()) { G = null; return false }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h); c.restore(); if (seen(c.canvas, m, K)) return true; G = null; if (++LN > 3) bad = true; return false;
  } catch (e) { bad = true; try { console.warn("bl table", e.message) } catch (x) { } return false }
}
// هل ظهرت الطاولة فعلاً؟ نقرأ نقطة واحدة من وسط القماش (بلوحة 1×1 حتى تبقى لوحة الطاولة سريعة)
let ONE = null;
export function seen(cv, m, K) { try { if (!ONE) { ONE = document.createElement("canvas"); ONE.width = ONE.height = 1; ONE = ONE.getContext("2d", { willReadFrequently: true }) } const x = K.W * 0.31, y = K.H * 0.27; ONE.clearRect(0, 0, 1, 1); ONE.drawImage(cv, Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5]), 1, 1, 0, 0, 1, 1); return ONE.getImageData(0, 0, 1, 1).data[3] > 200 } catch (e) { return true } }
// بعد الانتهاء من صور المتجر: نرجع اللوحة صغيرة حتى لا تحجز ذاكرة
export function rest() { if (G) { G.cv.width = G.cv.height = 8 } }
