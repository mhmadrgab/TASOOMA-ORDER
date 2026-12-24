// 🎱 (v549) بلياردو تاسومة: رسم الكرات وظلالها على كارت الشاشة (WebGL) بدل حسابها نقطة نقطة على المعالج في كل لقطة (كان سبب التهنيج).
// make(canvas, cols, font) يرجع null لو الجهاز لا يدعم WebGL، فترسمها blgame.js بالطريقة العادية.
import { WOLF } from "./blskin.js";
const VS = "attribute vec2 a;uniform vec2 u_s;uniform vec4 u_p;varying vec2 v;varying vec2 w;void main(){v=a*u_p.w;w=u_p.xy+a*u_p.z*u_p.w;gl_Position=vec4(w.x/u_s.x*2.-1.,1.-w.y/u_s.y*2.,0.,1.);}";
const PR = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
// الظل: نقطة تلامس داكنة تحت الكرة + ظل ناعم ممدود بعيداً عن المصباح
const FS = PR + "varying vec2 v;uniform float u_a;void main(){float c=length(v-vec2(.07,.1)),d=length((v-vec2(.34,.44))*vec2(.92,.92));float k=.62*(1.-smoothstep(.78,1.16,c))+.36*(1.-smoothstep(.25,1.55,d));gl_FragColor=vec4(0.,0.,0.,clamp(k,0.,.78)*u_a);}";
// الكرة: سطح كروي حقيقي (الدائرة البيضاء والرقم والخط يلفّون مع الكرة)، انعكاس مصابيح الطاولة، وحافة تأخذ لون القماش
const FB = PR + `varying vec2 v;varying vec2 w;uniform mat3 u_m;uniform vec3 u_c;uniform vec3 u_t;uniform vec4 u_k;uniform vec3 u_h;uniform vec3 u_g;uniform sampler2D u_x;
// u_k: x نوع الكرة (0 بيضاء، 1 سادة، 2 مخططة)، y رقمها، z رأسية، w بكسل واحد بوحدة نصف القطر · u_h: دائرة القص (الجيب) · u_g: x الإضاءة، y الشفافية
float box(vec2 q,vec2 c,vec2 s,float b){vec2 d=abs(q-c)-s;return (1.-smoothstep(-b,b,d.x))*(1.-smoothstep(-b,b,d.y));}
void main(){float r=length(v);float al=1.-smoothstep(1.-u_k.w,1.+u_k.w*.4,r);if(al<=0.)discard;
 if(u_h.z>0.){al*=1.-smoothstep(u_h.z-1.,u_h.z+.5,length(w-u_h.xy));if(al<=0.)discard;}
 float z=sqrt(max(0.,1.-min(r*r,1.)));vec3 n=vec3(v,z);
 vec3 t=u_k.z>.5?vec3(v.y,-v.x,-z):vec3(v,-z);vec3 l=t*u_m;
 vec3 ivory=vec3(1.,.972,.925),b=ivory;float e=u_k.w*1.3;
 if(u_k.x<.5){float s=max(max(abs(l.x),abs(l.y)),abs(l.z));b=mix(ivory,vec3(.77,.21,.17),smoothstep(.986-e*.08,.986+e*.08,s));}
 else{float cap=abs(l.z);
  if(u_k.x>1.5)b=mix(u_c,ivory,smoothstep(.56-e,.56+e,abs(l.y)));else b=u_c;
  float ring=smoothstep(.856-e*.5,.856+e*.5,cap);b=mix(b,ivory,ring);
  if(cap>.8){vec2 q=vec2(l.z>0.?-l.x:l.x,l.y)/.52;float id=u_k.y-1.;if(u_k.y>7.5&&u_k.y<8.5&&l.z>0.)id=15.;vec2 uv=(vec2(mod(id,4.),floor(id/4.+.01))+clamp(q*.5+.5,.02,.98))*.25;b=mix(b,vec3(.08,.063,.082),texture2D(u_x,uv).a*ring);}}
 // الإضاءة: مصباح طويل فوق الطاولة + ضوء الغرفة + انعكاس القماش من تحت
 vec3 L=normalize(vec3(-.32,-.42,.85));float d=dot(n,L);float df=smoothstep(-.35,1.,d);
 vec3 c=b*(.2+.92*df);float rim=pow(1.-z,2.2);c*=1.-.42*rim;c+=u_t*rim*(.18+.5*max(0.,v.y*.8+v.x*.35));
 if(z>.2){vec2 p=v/z;float s=0.;s+=box(p,vec2(-.5,-.86),vec2(.15,.13),.06);s+=box(p,vec2(-.12,-.86),vec2(.15,.13),.06);s+=box(p,vec2(.26,-.86),vec2(.15,.13),.06);
  c+=vec3(1.,.97,.9)*s*.82;c+=vec3(1.,.95,.86)*exp(-dot(p-vec2(-.12,-.86),p-vec2(-.12,-.86))*2.2)*.2;}
 c+=vec3(.55,.5,.6)*pow(1.-z,4.)*.22;
 c*=u_g.x;float a=al*u_g.y;gl_FragColor=vec4(min(c,1.)*a,a);}`;
export function make(cv, cols) {
  let g = null; const o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: false };
  try { g = cv.getContext("webgl", o) || cv.getContext("experimental-webgl", o) } catch (e) { } if (!g) return null;
  const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255], C = cols.map(hex);
  let S = null, B = null, tex = null, buf = null, cur = null, cloth = [0.4, 0.45, 0.3], dead = false;
  function prog(fs, un) {
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(h) || "shader"); g.attachShader(p, h) }
    g.bindAttribLocation(p, 0, "a"); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error("link"); const u = { pr: p }; un.forEach(n => { u[n] = g.getUniformLocation(p, "u_" + n) }); return u;
  }
  // ورقة الأرقام 1–15، والخانة 16 شعار الذيب للوجه الثاني من الكرة السوداء (v555) (تُرسم مرة، وتُعاد بعد تحميل الخط)
  function digits() {
    const n = 512, k = n / 4, d = document.createElement("canvas"); d.width = d.height = n; const c = d.getContext("2d"); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#141015";
    for (let i = 0; i < 15; i++) { c.font = "800 " + Math.round(k * (i > 8 ? 0.58 : 0.68)) + "px Cairo,Tahoma,sans-serif"; c.fillText(String(i + 1), (i % 4 + 0.5) * k, (Math.floor(i / 4) + 0.54) * k); if (i === 5 || i === 8) c.fillRect((i % 4 + 0.34) * k, (Math.floor(i / 4) + 0.86) * k, k * 0.32, k * 0.06) }
    c.save(); c.translate(3.5 * k, 3.5 * k); c.scale(k * 0.94 / 390, k * 0.94 / 390); c.translate(-256, -255); c.fill(new Path2D(WOLF)); c.restore();
    if (!tex) tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, d); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
  }
  function init() {
    S = prog(FS, ["s", "p", "a"]); B = prog(FB, ["s", "p", "m", "c", "t", "k", "h", "g", "x"]); buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); tex = null; digits();
  }
  try { init() } catch (e) { try { console.warn("bl gl", e.message) } catch (x) { } return null }
  const A = {
    onback: null,
    get dead() { return dead },
    cloth(h) { cloth = hex(h) },
    font() { if (!dead) try { digits() } catch (e) { } },
    begin() { cur = null; g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT) },
    // كل الأرقام بالبكسل الفعلي
    shadow(x, y, r, a) { if (cur !== S) { cur = S; g.useProgram(S.pr); g.uniform2f(S.s, cv.width, cv.height) } g.uniform4f(S.p, x, y, r, 2.1); g.uniform1f(S.a, a == null ? 1 : a); g.drawArrays(g.TRIANGLE_STRIP, 0, 4) },
    // q = {x, y, r, id, m (مصفوفة الدوران 9), port, dim, a, hx, hy, hr (دائرة القص)}
    ball(q) {
      if (cur !== B) { cur = B; g.useProgram(B.pr); g.uniform2f(B.s, cv.width, cv.height); g.uniform1i(B.x, 0); g.uniform3f(B.t, cloth[0], cloth[1], cloth[2]) }
      const m = q.m, id = q.id, c = C[id > 8 ? id - 8 : id]; g.uniform4f(B.p, q.x, q.y, q.r, 1.08);
      // m مخزّنة صفاً صفاً (عالم ← الكرة)، وGLSL تقرأ عموداً عموداً: t*u_m تعطي منقولها مضروباً في t
      g.uniformMatrix3fv(B.m, false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
      g.uniform3f(B.c, c[0], c[1], c[2]); g.uniform4f(B.k, id === 0 ? 0 : id > 8 ? 2 : 1, id, q.port ? 1 : 0, 1.3 / q.r);
      g.uniform3f(B.h, q.hx || 0, q.hy || 0, q.hr || 0); g.uniform3f(B.g, q.dim == null ? 1 : q.dim, q.a == null ? 1 : q.a, 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }
  };
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true });
  cv.addEventListener("webglcontextrestored", () => { try { init(); dead = false; if (A.onback) A.onback() } catch (e) { } });
  return A;
}
