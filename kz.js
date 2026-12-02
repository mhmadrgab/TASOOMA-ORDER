(()=>{var $c="170";var Bd=0,jh=1,zd=2;var df=0,ua=1,Kc=2,Qn=3,Bn=0,ze=1,Je=2,Fn=0,Ts=1,ni=2,Qh=3,tu=4,kd=5,qi=100,Hd=101,Vd=102,Gd=103,Wd=104,Xd=200,qd=201,Yd=202,Zd=203,Sl=204,wl=205,Jd=206,$d=207,Kd=208,jd=209,Qd=210,tp=211,ep=212,np=213,ip=214,El=0,Tl=1,Al=2,Is=3,Rl=4,Cl=5,Il=6,Pl=7,pf=0,sp=1,rp=2,On=0,op=1,ap=2,lp=3,cp=4,hp=5,up=6,fp=7;var mf=300,Ps=301,Ls=302,Ll=303,Dl=304,fa=306,br=1e3,Ji=1001,Ul=1002,ln=1003,dp=1004;var so=1005;var Un=1006,Va=1007;var $i=1008;var ii=1009,gf=1010,xf=1011,Sr=1012,jc=1013,Ki=1014,Nn=1015,cn=1016,Qc=1017,th=1018,Ds=1020,_f=35902,vf=1021,yf=1022,bn=1023,Mf=1024,bf=1025,As=1026,Us=1027,eh=1028,nh=1029,Sf=1030,ih=1031;var sh=1033,Do=33776,Uo=33777,No=33778,Fo=33779,Nl=35840,Fl=35841,Ol=35842,Bl=35843,zl=36196,kl=37492,Hl=37496,Vl=37808,Gl=37809,Wl=37810,Xl=37811,ql=37812,Yl=37813,Zl=37814,Jl=37815,$l=37816,Kl=37817,jl=37818,Ql=37819,tc=37820,ec=37821,Oo=36492,nc=36494,ic=36495,wf=36283,sc=36284,rc=36285,oc=36286;var Bo=2300,ac=2301,Ga=2302,eu=2400,nu=2401,iu=2402;var pp=3200,mp=3201;var Ef=0,gp=1,Dn="",Ye="srgb",Ti="srgb-linear",da="linear",ue="srgb";var cs=7680;var su=519,xp=512,_p=513,vp=514,Tf=515,yp=516,Mp=517,bp=518,Sp=519,ru=35044;var ou="300 es",ti=2e3,zo=2001,_i=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Xe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Wa=Math.PI/180,lc=180/Math.PI;function zs(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Xe[i&255]+Xe[i>>8&255]+Xe[i>>16&255]+Xe[i>>24&255]+"-"+Xe[t&255]+Xe[t>>8&255]+"-"+Xe[t>>16&15|64]+Xe[t>>24&255]+"-"+Xe[e&63|128]+Xe[e>>8&255]+"-"+Xe[e>>16&255]+Xe[e>>24&255]+Xe[n&255]+Xe[n>>8&255]+Xe[n>>16&255]+Xe[n>>24&255]).toLowerCase()}function Oe(i,t,e){return Math.max(t,Math.min(e,i))}function wp(i,t){return(i%t+t)%t}function Xa(i,t,e){return(1-e)*i+e*t}function cr(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Qe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var ct=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Gt=class i{constructor(t,e,n,s,r,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],p=n[5],g=n[8],x=s[0],m=s[3],f=s[6],A=s[1],v=s[4],_=s[7],z=s[2],P=s[5],N=s[8];return r[0]=o*x+a*A+l*z,r[3]=o*m+a*v+l*P,r[6]=o*f+a*_+l*N,r[1]=c*x+h*A+u*z,r[4]=c*m+h*v+u*P,r[7]=c*f+h*_+u*N,r[2]=d*x+p*A+g*z,r[5]=d*m+p*v+g*P,r[8]=d*f+p*_+g*N,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,d=a*l-h*r,p=c*r-o*l,g=e*u+n*d+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=u*x,t[1]=(s*c-h*n)*x,t[2]=(a*n-s*o)*x,t[3]=d*x,t[4]=(h*e-s*l)*x,t[5]=(s*r-a*e)*x,t[6]=p*x,t[7]=(n*l-c*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(qa.makeScale(t,e)),this}rotate(t){return this.premultiply(qa.makeRotation(-t)),this}translate(t,e){return this.premultiply(qa.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},qa=new Gt;function Af(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function wr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ep(){let i=wr("canvas");return i.style.display="block",i}var au={};function xr(i){i in au||(au[i]=!0,console.warn(i))}function Tp(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Ap(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Rp(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var ie={enabled:!0,workingColorSpace:Ti,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ue&&(i.r=ei(i.r),i.g=ei(i.g),i.b=ei(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ue&&(i.r=Rs(i.r),i.g=Rs(i.g),i.b=Rs(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Dn?da:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function ei(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Rs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var lu=[.64,.33,.3,.6,.15,.06],cu=[.2126,.7152,.0722],hu=[.3127,.329],uu=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),fu=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ie.define({[Ti]:{primaries:lu,whitePoint:hu,transfer:da,toXYZ:uu,fromXYZ:fu,luminanceCoefficients:cu,workingColorSpaceConfig:{unpackColorSpace:Ye},outputColorSpaceConfig:{drawingBufferColorSpace:Ye}},[Ye]:{primaries:lu,whitePoint:hu,transfer:ue,toXYZ:uu,fromXYZ:fu,luminanceCoefficients:cu,outputColorSpaceConfig:{drawingBufferColorSpace:Ye}}});var hs,cc=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement=="undefined")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{hs===void 0&&(hs=wr("canvas")),hs.width=t.width,hs.height=t.height;let n=hs.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=hs}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement!="undefined"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&t instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&t instanceof ImageBitmap){let e=wr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ei(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ei(e[n]/255)*255):e[n]=ei(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Cp=0,ko=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Cp++}),this.uuid=zs(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Ya(s[o].image)):r.push(Ya(s[o]))}else r=Ya(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Ya(i){return typeof HTMLImageElement!="undefined"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&i instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&i instanceof ImageBitmap?cc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Ip=0,tn=class i extends _i{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Ji,s=Ji,r=Un,o=$i,a=bn,l=ii,c=i.DEFAULT_ANISOTROPY,h=Dn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ip++}),this.uuid=zs(),this.name="",this.source=new ko(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ct(0,0),this.repeat=new ct(1,1),this.center=new ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==mf)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case br:t.x=t.x-Math.floor(t.x);break;case Ji:t.x=t.x<0?0:1;break;case Ul:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case br:t.y=t.y-Math.floor(t.y);break;case Ji:t.y=t.y<0?0:1;break;case Ul:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};tn.DEFAULT_IMAGE=null;tn.DEFAULT_MAPPING=mf;tn.DEFAULT_ANISOTROPY=1;var fe=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],p=l[5],g=l[9],x=l[2],m=l[6],f=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(c+1)/2,_=(p+1)/2,z=(f+1)/2,P=(h+d)/4,N=(u+x)/4,F=(g+m)/4;return v>_&&v>z?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=P/n,r=N/n):_>z?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=P/s,r=F/s):z<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(z),n=N/r,s=F/r),this.set(n,s,r,e),this}let A=Math.sqrt((m-g)*(m-g)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(A)<.001&&(A=1),this.x=(m-g)/A,this.y=(u-x)/A,this.z=(d-h)/A,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},hc=class extends _i{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new fe(0,0,t,e),this.scissorTest=!1,this.viewport=new fe(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Un,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new tn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new ko(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ke=class extends hc{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ho=class extends tn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=Ji,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var uc=class extends tn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=Ji,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var vi=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[o+0],p=r[o+1],g=r[o+2],x=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=d,t[e+1]=p,t[e+2]=g,t[e+3]=x;return}if(u!==x||l!==d||c!==p||h!==g){let m=1-a,f=l*d+c*p+h*g+u*x,A=f>=0?1:-1,v=1-f*f;if(v>Number.EPSILON){let z=Math.sqrt(v),P=Math.atan2(z,f*A);m=Math.sin(m*P)/z,a=Math.sin(a*P)/z}let _=a*A;if(l=l*m+d*_,c=c*m+p*_,h=h*m+g*_,u=u*m+x*_,m===1-a){let z=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=z,c*=z,h*=z,u*=z}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],d=r[o+1],p=r[o+2],g=r[o+3];return t[e]=a*g+h*u+l*p-c*d,t[e+1]=l*g+h*d+c*u-a*p,t[e+2]=c*g+h*p+a*d-l*u,t[e+3]=h*g-a*u-l*d-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),d=l(n/2),p=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u-d*p*g;break;case"YXZ":this._x=d*h*u+c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u+d*p*g;break;case"ZXY":this._x=d*h*u-c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u-d*p*g;break;case"ZYX":this._x=d*h*u-c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u+d*p*g;break;case"YZX":this._x=d*h*u+c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u-d*p*g;break;case"XZY":this._x=d*h*u-c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u+d*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(o-s)*p}else if(n>a&&n>u){let p=2*Math.sqrt(1+n-a-u);this._w=(h-l)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+c)/p}else if(a>u){let p=2*Math.sqrt(1+a-n-u);this._w=(r-c)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-n-a);this._w=(o-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Oe(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let p=1-e;return this._w=p*o+e*this._w,this._x=p*n+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(du.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(du.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Za.copy(this).projectOnVector(t),this.sub(Za)}reflect(t){return this.sub(Za.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Za=new H,du=new vi,en=class{constructor(t=new H(1/0,1/0,1/0),e=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(vn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(vn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=vn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,vn):vn.fromBufferAttribute(r,o),vn.applyMatrix4(t.matrixWorld),this.expandByPoint(vn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ro.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ro.copy(n.boundingBox)),ro.applyMatrix4(t.matrixWorld),this.union(ro)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,vn),vn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(hr),oo.subVectors(this.max,hr),us.subVectors(t.a,hr),fs.subVectors(t.b,hr),ds.subVectors(t.c,hr),ui.subVectors(fs,us),fi.subVectors(ds,fs),zi.subVectors(us,ds);let e=[0,-ui.z,ui.y,0,-fi.z,fi.y,0,-zi.z,zi.y,ui.z,0,-ui.x,fi.z,0,-fi.x,zi.z,0,-zi.x,-ui.y,ui.x,0,-fi.y,fi.x,0,-zi.y,zi.x,0];return!Ja(e,us,fs,ds,oo)||(e=[1,0,0,0,1,0,0,0,1],!Ja(e,us,fs,ds,oo))?!1:(ao.crossVectors(ui,fi),e=[ao.x,ao.y,ao.z],Ja(e,us,fs,ds,oo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,vn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(vn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Yn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Yn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Yn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Yn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Yn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Yn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Yn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Yn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Yn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Yn=[new H,new H,new H,new H,new H,new H,new H,new H],vn=new H,ro=new en,us=new H,fs=new H,ds=new H,ui=new H,fi=new H,zi=new H,hr=new H,oo=new H,ao=new H,ki=new H;function Ja(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ki.fromArray(i,r);let a=s.x*Math.abs(ki.x)+s.y*Math.abs(ki.y)+s.z*Math.abs(ki.z),l=t.dot(ki),c=e.dot(ki),h=n.dot(ki);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Pp=new en,ur=new H,$a=new H,yi=class{constructor(t=new H,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Pp.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ur.subVectors(t,this.center);let e=ur.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ur,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):($a.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ur.copy(t.center).add($a)),this.expandByPoint(ur.copy(t.center).sub($a))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Zn=new H,Ka=new H,lo=new H,di=new H,ja=new H,co=new H,Qa=new H,Er=class{constructor(t=new H,e=new H(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Zn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Zn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Zn.copy(this.origin).addScaledVector(this.direction,e),Zn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Ka.copy(t).add(e).multiplyScalar(.5),lo.copy(e).sub(t).normalize(),di.copy(this.origin).sub(Ka);let r=t.distanceTo(e)*.5,o=-this.direction.dot(lo),a=di.dot(this.direction),l=-di.dot(lo),c=di.lengthSq(),h=Math.abs(1-o*o),u,d,p,g;if(h>0)if(u=o*l-a,d=o*a-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let x=1/h;u*=x,d*=x,p=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),p=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),p=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),p=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),p=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Ka).addScaledVector(lo,d),p}intersectSphere(t,e){Zn.subVectors(t.center,this.origin);let n=Zn.dot(this.direction),s=Zn.dot(Zn)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Zn)!==null}intersectTriangle(t,e,n,s,r){ja.subVectors(e,t),co.subVectors(n,t),Qa.crossVectors(ja,co);let o=this.direction.dot(Qa),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;di.subVectors(this.origin,t);let l=a*this.direction.dot(co.crossVectors(di,co));if(l<0)return null;let c=a*this.direction.dot(ja.cross(di));if(c<0||l+c>o)return null;let h=-a*di.dot(Qa);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},de=class i{constructor(t,e,n,s,r,o,a,l,c,h,u,d,p,g,x,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,u,d,p,g,x,m)}set(t,e,n,s,r,o,a,l,c,h,u,d,p,g,x,m){let f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=s,f[1]=r,f[5]=o,f[9]=a,f[13]=l,f[2]=c,f[6]=h,f[10]=u,f[14]=d,f[3]=p,f[7]=g,f[11]=x,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/ps.setFromMatrixColumn(t,0).length(),r=1/ps.setFromMatrixColumn(t,1).length(),o=1/ps.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=o*h,p=o*u,g=a*h,x=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=p+g*c,e[5]=d-x*c,e[9]=-a*l,e[2]=x-d*c,e[6]=g+p*c,e[10]=o*l}else if(t.order==="YXZ"){let d=l*h,p=l*u,g=c*h,x=c*u;e[0]=d+x*a,e[4]=g*a-p,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=p*a-g,e[6]=x+d*a,e[10]=o*l}else if(t.order==="ZXY"){let d=l*h,p=l*u,g=c*h,x=c*u;e[0]=d-x*a,e[4]=-o*u,e[8]=g+p*a,e[1]=p+g*a,e[5]=o*h,e[9]=x-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let d=o*h,p=o*u,g=a*h,x=a*u;e[0]=l*h,e[4]=g*c-p,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=p*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let d=o*l,p=o*c,g=a*l,x=a*c;e[0]=l*h,e[4]=x-d*u,e[8]=g*u+p,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=p*u+g,e[10]=d-x*u}else if(t.order==="XZY"){let d=o*l,p=o*c,g=a*l,x=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=o*h,e[9]=p*u-g,e[2]=g*u-p,e[6]=a*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Lp,t,Dp)}lookAt(t,e,n){let s=this.elements;return on.subVectors(t,e),on.lengthSq()===0&&(on.z=1),on.normalize(),pi.crossVectors(n,on),pi.lengthSq()===0&&(Math.abs(n.z)===1?on.x+=1e-4:on.z+=1e-4,on.normalize(),pi.crossVectors(n,on)),pi.normalize(),ho.crossVectors(on,pi),s[0]=pi.x,s[4]=ho.x,s[8]=on.x,s[1]=pi.y,s[5]=ho.y,s[9]=on.y,s[2]=pi.z,s[6]=ho.z,s[10]=on.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],p=n[13],g=n[2],x=n[6],m=n[10],f=n[14],A=n[3],v=n[7],_=n[11],z=n[15],P=s[0],N=s[4],F=s[8],T=s[12],b=s[1],B=s[5],q=s[9],K=s[13],D=s[2],W=s[6],k=s[10],G=s[14],L=s[3],Q=s[7],rt=s[11],mt=s[15];return r[0]=o*P+a*b+l*D+c*L,r[4]=o*N+a*B+l*W+c*Q,r[8]=o*F+a*q+l*k+c*rt,r[12]=o*T+a*K+l*G+c*mt,r[1]=h*P+u*b+d*D+p*L,r[5]=h*N+u*B+d*W+p*Q,r[9]=h*F+u*q+d*k+p*rt,r[13]=h*T+u*K+d*G+p*mt,r[2]=g*P+x*b+m*D+f*L,r[6]=g*N+x*B+m*W+f*Q,r[10]=g*F+x*q+m*k+f*rt,r[14]=g*T+x*K+m*G+f*mt,r[3]=A*P+v*b+_*D+z*L,r[7]=A*N+v*B+_*W+z*Q,r[11]=A*F+v*q+_*k+z*rt,r[15]=A*T+v*K+_*G+z*mt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],p=t[14],g=t[3],x=t[7],m=t[11],f=t[15];return g*(+r*l*u-s*c*u-r*a*d+n*c*d+s*a*p-n*l*p)+x*(+e*l*p-e*c*d+r*o*d-s*o*p+s*c*h-r*l*h)+m*(+e*c*u-e*a*p-r*o*u+n*o*p+r*a*h-n*c*h)+f*(-s*a*h-e*l*u+e*a*d+s*o*u-n*o*d+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],p=t[11],g=t[12],x=t[13],m=t[14],f=t[15],A=u*m*c-x*d*c+x*l*p-a*m*p-u*l*f+a*d*f,v=g*d*c-h*m*c-g*l*p+o*m*p+h*l*f-o*d*f,_=h*x*c-g*u*c+g*a*p-o*x*p-h*a*f+o*u*f,z=g*u*l-h*x*l-g*a*d+o*x*d+h*a*m-o*u*m,P=e*A+n*v+s*_+r*z;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let N=1/P;return t[0]=A*N,t[1]=(x*d*r-u*m*r-x*s*p+n*m*p+u*s*f-n*d*f)*N,t[2]=(a*m*r-x*l*r+x*s*c-n*m*c-a*s*f+n*l*f)*N,t[3]=(u*l*r-a*d*r-u*s*c+n*d*c+a*s*p-n*l*p)*N,t[4]=v*N,t[5]=(h*m*r-g*d*r+g*s*p-e*m*p-h*s*f+e*d*f)*N,t[6]=(g*l*r-o*m*r-g*s*c+e*m*c+o*s*f-e*l*f)*N,t[7]=(o*d*r-h*l*r+h*s*c-e*d*c-o*s*p+e*l*p)*N,t[8]=_*N,t[9]=(g*u*r-h*x*r-g*n*p+e*x*p+h*n*f-e*u*f)*N,t[10]=(o*x*r-g*a*r+g*n*c-e*x*c-o*n*f+e*a*f)*N,t[11]=(h*a*r-o*u*r-h*n*c+e*u*c+o*n*p-e*a*p)*N,t[12]=z*N,t[13]=(h*x*s-g*u*s+g*n*d-e*x*d-h*n*m+e*u*m)*N,t[14]=(g*a*s-o*x*s-g*n*l+e*x*l+o*n*m-e*a*m)*N,t[15]=(o*u*s-h*a*s+h*n*l-e*u*l-o*n*d+e*a*d)*N,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,d=r*c,p=r*h,g=r*u,x=o*h,m=o*u,f=a*u,A=l*c,v=l*h,_=l*u,z=n.x,P=n.y,N=n.z;return s[0]=(1-(x+f))*z,s[1]=(p+_)*z,s[2]=(g-v)*z,s[3]=0,s[4]=(p-_)*P,s[5]=(1-(d+f))*P,s[6]=(m+A)*P,s[7]=0,s[8]=(g+v)*N,s[9]=(m-A)*N,s[10]=(1-(d+x))*N,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=ps.set(s[0],s[1],s[2]).length(),o=ps.set(s[4],s[5],s[6]).length(),a=ps.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],yn.copy(this);let c=1/r,h=1/o,u=1/a;return yn.elements[0]*=c,yn.elements[1]*=c,yn.elements[2]*=c,yn.elements[4]*=h,yn.elements[5]*=h,yn.elements[6]*=h,yn.elements[8]*=u,yn.elements[9]*=u,yn.elements[10]*=u,e.setFromRotationMatrix(yn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=ti){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),p,g;if(a===ti)p=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===zo)p=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=ti){let l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(o-r),d=(e+t)*c,p=(n+s)*h,g,x;if(a===ti)g=(o+r)*u,x=-2*u;else if(a===zo)g=r*u,x=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=x,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},ps=new H,yn=new de,Lp=new H(0,0,0),Dp=new H(1,1,1),pi=new H,ho=new H,on=new H,pu=new de,mu=new vi,zn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(Oe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Oe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Oe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Oe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Oe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return pu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(pu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return mu.setFromEuler(this),this.setFromQuaternion(mu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};zn.DEFAULT_ORDER="XYZ";var Tr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Up=0,gu=new H,ms=new vi,Jn=new de,uo=new H,fr=new H,Np=new H,Fp=new vi,xu=new H(1,0,0),_u=new H(0,1,0),vu=new H(0,0,1),yu={type:"added"},Op={type:"removed"},gs={type:"childadded",child:null},tl={type:"childremoved",child:null},Ne=class i extends _i{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Up++}),this.uuid=zs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new H,e=new zn,n=new vi,s=new H(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new de},normalMatrix:{value:new Gt}}),this.matrix=new de,this.matrixWorld=new de,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Tr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ms.setFromAxisAngle(t,e),this.quaternion.multiply(ms),this}rotateOnWorldAxis(t,e){return ms.setFromAxisAngle(t,e),this.quaternion.premultiply(ms),this}rotateX(t){return this.rotateOnAxis(xu,t)}rotateY(t){return this.rotateOnAxis(_u,t)}rotateZ(t){return this.rotateOnAxis(vu,t)}translateOnAxis(t,e){return gu.copy(t).applyQuaternion(this.quaternion),this.position.add(gu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(xu,t)}translateY(t){return this.translateOnAxis(_u,t)}translateZ(t){return this.translateOnAxis(vu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Jn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?uo.copy(t):uo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),fr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Jn.lookAt(fr,uo,this.up):Jn.lookAt(uo,fr,this.up),this.quaternion.setFromRotationMatrix(Jn),s&&(Jn.extractRotation(s.matrixWorld),ms.setFromRotationMatrix(Jn),this.quaternion.premultiply(ms.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(yu),gs.child=t,this.dispatchEvent(gs),gs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Op),tl.child=t,this.dispatchEvent(tl),tl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Jn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Jn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Jn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(yu),gs.child=t,this.dispatchEvent(gs),gs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,t,Np),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,Fp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),p=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Ne.DEFAULT_UP=new H(0,1,0);Ne.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ne.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Mn=new H,$n=new H,el=new H,Kn=new H,xs=new H,_s=new H,Mu=new H,nl=new H,il=new H,sl=new H,rl=new fe,ol=new fe,al=new fe,Yi=class i{constructor(t=new H,e=new H,n=new H){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Mn.subVectors(t,e),s.cross(Mn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Mn.subVectors(s,e),$n.subVectors(n,e),el.subVectors(t,e);let o=Mn.dot(Mn),a=Mn.dot($n),l=Mn.dot(el),c=$n.dot($n),h=$n.dot(el),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,p=(c*l-a*h)*d,g=(o*h-a*l)*d;return r.set(1-p-g,g,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Kn)===null?!1:Kn.x>=0&&Kn.y>=0&&Kn.x+Kn.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,Kn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Kn.x),l.addScaledVector(o,Kn.y),l.addScaledVector(a,Kn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return rl.setScalar(0),ol.setScalar(0),al.setScalar(0),rl.fromBufferAttribute(t,e),ol.fromBufferAttribute(t,n),al.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(rl,r.x),o.addScaledVector(ol,r.y),o.addScaledVector(al,r.z),o}static isFrontFacing(t,e,n,s){return Mn.subVectors(n,e),$n.subVectors(t,e),Mn.cross($n).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Mn.subVectors(this.c,this.b),$n.subVectors(this.a,this.b),Mn.cross($n).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;xs.subVectors(s,n),_s.subVectors(r,n),nl.subVectors(t,n);let l=xs.dot(nl),c=_s.dot(nl);if(l<=0&&c<=0)return e.copy(n);il.subVectors(t,s);let h=xs.dot(il),u=_s.dot(il);if(h>=0&&u<=h)return e.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(n).addScaledVector(xs,o);sl.subVectors(t,r);let p=xs.dot(sl),g=_s.dot(sl);if(g>=0&&p<=g)return e.copy(r);let x=p*c-l*g;if(x<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(_s,a);let m=h*g-p*u;if(m<=0&&u-h>=0&&p-g>=0)return Mu.subVectors(r,s),a=(u-h)/(u-h+(p-g)),e.copy(s).addScaledVector(Mu,a);let f=1/(m+x+d);return o=x*f,a=d*f,e.copy(n).addScaledVector(xs,o).addScaledVector(_s,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Rf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},mi={h:0,s:0,l:0},fo={h:0,s:0,l:0};function ll(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Ht=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ye){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ie.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=ie.workingColorSpace){return this.r=t,this.g=e,this.b=n,ie.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=ie.workingColorSpace){if(t=wp(t,1),e=Oe(e,0,1),n=Oe(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=ll(o,r,t+1/3),this.g=ll(o,r,t),this.b=ll(o,r,t-1/3)}return ie.toWorkingColorSpace(this,s),this}setStyle(t,e=Ye){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ye){let n=Rf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ei(t.r),this.g=ei(t.g),this.b=ei(t.b),this}copyLinearToSRGB(t){return this.r=Rs(t.r),this.g=Rs(t.g),this.b=Rs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ye){return ie.fromWorkingColorSpace(qe.copy(this),t),Math.round(Oe(qe.r*255,0,255))*65536+Math.round(Oe(qe.g*255,0,255))*256+Math.round(Oe(qe.b*255,0,255))}getHexString(t=Ye){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ie.workingColorSpace){ie.fromWorkingColorSpace(qe.copy(this),e);let n=qe.r,s=qe.g,r=qe.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ie.workingColorSpace){return ie.fromWorkingColorSpace(qe.copy(this),e),t.r=qe.r,t.g=qe.g,t.b=qe.b,t}getStyle(t=Ye){ie.fromWorkingColorSpace(qe.copy(this),t);let e=qe.r,n=qe.g,s=qe.b;return t!==Ye?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(mi),this.setHSL(mi.h+t,mi.s+e,mi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(mi),t.getHSL(fo);let n=Xa(mi.h,fo.h,e),s=Xa(mi.s,fo.s,e),r=Xa(mi.l,fo.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},qe=new Ht;Ht.NAMES=Rf;var Bp=0,Mi=class extends _i{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Bp++}),this.uuid=zs(),this.name="",this.blending=Ts,this.side=Bn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Sl,this.blendDst=wl,this.blendEquation=qi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ht(0,0,0),this.blendAlpha=0,this.depthFunc=Is,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=su,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=cs,this.stencilZFail=cs,this.stencilZPass=cs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ts&&(n.blending=this.blending),this.side!==Bn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Sl&&(n.blendSrc=this.blendSrc),this.blendDst!==wl&&(n.blendDst=this.blendDst),this.blendEquation!==qi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Is&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==su&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==cs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==cs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==cs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},kn=class extends Mi{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Ht(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.combine=pf,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Te=new H,po=new ct,be=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ru,this.updateRanges=[],this.gpuType=Nn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)po.fromBufferAttribute(this,e),po.applyMatrix3(t),this.setXY(e,po.x,po.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Te.fromBufferAttribute(this,e),Te.applyMatrix3(t),this.setXYZ(e,Te.x,Te.y,Te.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Te.fromBufferAttribute(this,e),Te.applyMatrix4(t),this.setXYZ(e,Te.x,Te.y,Te.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Te.fromBufferAttribute(this,e),Te.applyNormalMatrix(t),this.setXYZ(e,Te.x,Te.y,Te.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Te.fromBufferAttribute(this,e),Te.transformDirection(t),this.setXYZ(e,Te.x,Te.y,Te.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=cr(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Qe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=cr(e,this.array)),e}setX(t,e){return this.normalized&&(e=Qe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=cr(e,this.array)),e}setY(t,e){return this.normalized&&(e=Qe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=cr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Qe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=cr(e,this.array)),e}setW(t,e){return this.normalized&&(e=Qe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Qe(e,this.array),n=Qe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Qe(e,this.array),n=Qe(n,this.array),s=Qe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Qe(e,this.array),n=Qe(n,this.array),s=Qe(s,this.array),r=Qe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ru&&(t.usage=this.usage),t}};var Vo=class extends be{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Go=class extends be{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ne=class extends be{constructor(t,e,n){super(new Float32Array(t),e,n)}},zp=0,fn=new de,cl=new Ne,vs=new H,an=new en,dr=new en,De=new H,Se=class i extends _i{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:zp++}),this.uuid=zs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Af(t)?Go:Vo)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Gt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return fn.makeRotationFromQuaternion(t),this.applyMatrix4(fn),this}rotateX(t){return fn.makeRotationX(t),this.applyMatrix4(fn),this}rotateY(t){return fn.makeRotationY(t),this.applyMatrix4(fn),this}rotateZ(t){return fn.makeRotationZ(t),this.applyMatrix4(fn),this}translate(t,e,n){return fn.makeTranslation(t,e,n),this.applyMatrix4(fn),this}scale(t,e,n){return fn.makeScale(t,e,n),this.applyMatrix4(fn),this}lookAt(t){return cl.lookAt(t),cl.updateMatrix(),this.applyMatrix4(cl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(vs).negate(),this.translate(vs.x,vs.y,vs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ne(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new en);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];an.setFromBufferAttribute(r),this.morphTargetsRelative?(De.addVectors(this.boundingBox.min,an.min),this.boundingBox.expandByPoint(De),De.addVectors(this.boundingBox.max,an.max),this.boundingBox.expandByPoint(De)):(this.boundingBox.expandByPoint(an.min),this.boundingBox.expandByPoint(an.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new yi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new H,1/0);return}if(t){let n=this.boundingSphere.center;if(an.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];dr.setFromBufferAttribute(a),this.morphTargetsRelative?(De.addVectors(an.min,dr.min),an.expandByPoint(De),De.addVectors(an.max,dr.max),an.expandByPoint(De)):(an.expandByPoint(dr.min),an.expandByPoint(dr.max))}an.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)De.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(De));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)De.fromBufferAttribute(a,c),l&&(vs.fromBufferAttribute(t,c),De.add(vs)),s=Math.max(s,n.distanceToSquared(De))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new be(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let F=0;F<n.count;F++)a[F]=new H,l[F]=new H;let c=new H,h=new H,u=new H,d=new ct,p=new ct,g=new ct,x=new H,m=new H;function f(F,T,b){c.fromBufferAttribute(n,F),h.fromBufferAttribute(n,T),u.fromBufferAttribute(n,b),d.fromBufferAttribute(r,F),p.fromBufferAttribute(r,T),g.fromBufferAttribute(r,b),h.sub(c),u.sub(c),p.sub(d),g.sub(d);let B=1/(p.x*g.y-g.x*p.y);isFinite(B)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(u,-p.y).multiplyScalar(B),m.copy(u).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(B),a[F].add(x),a[T].add(x),a[b].add(x),l[F].add(m),l[T].add(m),l[b].add(m))}let A=this.groups;A.length===0&&(A=[{start:0,count:t.count}]);for(let F=0,T=A.length;F<T;++F){let b=A[F],B=b.start,q=b.count;for(let K=B,D=B+q;K<D;K+=3)f(t.getX(K+0),t.getX(K+1),t.getX(K+2))}let v=new H,_=new H,z=new H,P=new H;function N(F){z.fromBufferAttribute(s,F),P.copy(z);let T=a[F];v.copy(T),v.sub(z.multiplyScalar(z.dot(T))).normalize(),_.crossVectors(P,T);let B=_.dot(l[F])<0?-1:1;o.setXYZW(F,v.x,v.y,v.z,B)}for(let F=0,T=A.length;F<T;++F){let b=A[F],B=b.start,q=b.count;for(let K=B,D=B+q;K<D;K+=3)N(t.getX(K+0)),N(t.getX(K+1)),N(t.getX(K+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new be(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);let s=new H,r=new H,o=new H,a=new H,l=new H,c=new H,h=new H,u=new H;if(t)for(let d=0,p=t.count;d<p;d+=3){let g=t.getX(d+0),x=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,p=e.count;d<p;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)De.fromBufferAttribute(t,e),De.normalize(),t.setXYZ(e,De.x,De.y,De.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),p=0,g=0;for(let x=0,m=l.length;x<m;x++){a.isInterleavedBufferAttribute?p=l[x]*a.data.stride+a.offset:p=l[x]*h;for(let f=0;f<h;f++)d[g++]=c[p++]}return new be(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],p=t(d,n);l.push(p)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let p=c[u];h.push(p.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},bu=new de,Hi=new Er,mo=new yi,Su=new H,go=new H,xo=new H,_o=new H,hl=new H,vo=new H,wu=new H,yo=new H,se=class extends Ne{constructor(t=new Se,e=new kn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){vo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(hl.fromBufferAttribute(u,t),o?vo.addScaledVector(hl,h):vo.addScaledVector(hl.sub(e),h))}e.add(vo)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),mo.copy(n.boundingSphere),mo.applyMatrix4(r),Hi.copy(t.ray).recast(t.near),!(mo.containsPoint(Hi.origin)===!1&&(Hi.intersectSphere(mo,Su)===null||Hi.origin.distanceToSquared(Su)>(t.far-t.near)**2))&&(bu.copy(r).invert(),Hi.copy(t.ray).applyMatrix4(bu),!(n.boundingBox!==null&&Hi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Hi)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=d.length;g<x;g++){let m=d[g],f=o[m.materialIndex],A=Math.max(m.start,p.start),v=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let _=A,z=v;_<z;_+=3){let P=a.getX(_),N=a.getX(_+1),F=a.getX(_+2);s=Mo(this,f,t,n,c,h,u,P,N,F),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),x=Math.min(a.count,p.start+p.count);for(let m=g,f=x;m<f;m+=3){let A=a.getX(m),v=a.getX(m+1),_=a.getX(m+2);s=Mo(this,o,t,n,c,h,u,A,v,_),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,x=d.length;g<x;g++){let m=d[g],f=o[m.materialIndex],A=Math.max(m.start,p.start),v=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let _=A,z=v;_<z;_+=3){let P=_,N=_+1,F=_+2;s=Mo(this,f,t,n,c,h,u,P,N,F),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let m=g,f=x;m<f;m+=3){let A=m,v=m+1,_=m+2;s=Mo(this,o,t,n,c,h,u,A,v,_),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function kp(i,t,e,n,s,r,o,a){let l;if(t.side===ze?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Bn,a),l===null)return null;yo.copy(a),yo.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(yo);return c<e.near||c>e.far?null:{distance:c,point:yo.clone(),object:i}}function Mo(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,go),i.getVertexPosition(l,xo),i.getVertexPosition(c,_o);let h=kp(i,t,e,n,go,xo,_o,wu);if(h){let u=new H;Yi.getBarycoord(wu,go,xo,_o,u),s&&(h.uv=Yi.getInterpolatedAttribute(s,a,l,c,u,new ct)),r&&(h.uv1=Yi.getInterpolatedAttribute(r,a,l,c,u,new ct)),o&&(h.normal=Yi.getInterpolatedAttribute(o,a,l,c,u,new H),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new H,materialIndex:0};Yi.getNormal(go,xo,_o,d.normal),h.face=d,h.barycoord=u}return h}var si=class i extends Se{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,p=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ne(c,3)),this.setAttribute("normal",new ne(h,3)),this.setAttribute("uv",new ne(u,2));function g(x,m,f,A,v,_,z,P,N,F,T){let b=_/N,B=z/F,q=_/2,K=z/2,D=P/2,W=N+1,k=F+1,G=0,L=0,Q=new H;for(let rt=0;rt<k;rt++){let mt=rt*B-K;for(let vt=0;vt<W;vt++){let St=vt*b-q;Q[x]=St*A,Q[m]=mt*v,Q[f]=D,c.push(Q.x,Q.y,Q.z),Q[x]=0,Q[m]=0,Q[f]=P>0?1:-1,h.push(Q.x,Q.y,Q.z),u.push(vt/N),u.push(1-rt/F),G+=1}}for(let rt=0;rt<F;rt++)for(let mt=0;mt<N;mt++){let vt=d+mt+W*rt,St=d+mt+W*(rt+1),I=d+(mt+1)+W*(rt+1),E=d+(mt+1)+W*rt;l.push(vt,St,E),l.push(St,I,E),L+=6}a.addGroup(p,L,T),p+=L,d+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Ns(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function $e(i){let t={};for(let e=0;e<i.length;e++){let n=Ns(i[e]);for(let s in n)t[s]=n[s]}return t}function Hp(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Cf(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ie.workingColorSpace}var ks={clone:Ns,merge:$e},Vp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Gp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,_e=class extends Mi{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Vp,this.fragmentShader=Gp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ns(t.uniforms),this.uniformsGroups=Hp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Wo=class extends Ne{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new de,this.projectionMatrix=new de,this.projectionMatrixInverse=new de,this.coordinateSystem=ti}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},gi=new H,Eu=new ct,Tu=new ct,Ze=class extends Wo{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=lc*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Wa*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return lc*2*Math.atan(Math.tan(Wa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){gi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(gi.x,gi.y).multiplyScalar(-t/gi.z),gi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gi.x,gi.y).multiplyScalar(-t/gi.z)}getViewSize(t,e){return this.getViewBounds(t,Eu,Tu),e.subVectors(Tu,Eu)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Wa*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},ys=-90,Ms=1,fc=class extends Ne{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ze(ys,Ms,t,e);s.layers=this.layers,this.add(s);let r=new Ze(ys,Ms,t,e);r.layers=this.layers,this.add(r);let o=new Ze(ys,Ms,t,e);o.layers=this.layers,this.add(o);let a=new Ze(ys,Ms,t,e);a.layers=this.layers,this.add(a);let l=new Ze(ys,Ms,t,e);l.layers=this.layers,this.add(l);let c=new Ze(ys,Ms,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===ti)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===zo)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,p),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Xo=class extends tn{constructor(t,e,n,s,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Ps,super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},dc=class extends ke{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Xo(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Un}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new si(5,5,5),r=new _e({name:"CubemapFromEquirect",uniforms:Ns(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:ze,blending:Fn});r.uniforms.tEquirect.value=e;let o=new se(s,r),a=e.minFilter;return e.minFilter===$i&&(e.minFilter=Un),new fc(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},ul=new H,Wp=new H,Xp=new Gt,Be=class{constructor(t=new H(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=ul.subVectors(n,e).cross(Wp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(ul),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Xp.getNormalMatrix(t),s=this.coplanarPoint(ul).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Vi=new yi,bo=new H,Ar=class{constructor(t=new Be,e=new Be,n=new Be,s=new Be,r=new Be,o=new Be){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=ti){let n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],p=s[8],g=s[9],x=s[10],m=s[11],f=s[12],A=s[13],v=s[14],_=s[15];if(n[0].setComponents(l-r,d-c,m-p,_-f).normalize(),n[1].setComponents(l+r,d+c,m+p,_+f).normalize(),n[2].setComponents(l+o,d+h,m+g,_+A).normalize(),n[3].setComponents(l-o,d-h,m-g,_-A).normalize(),n[4].setComponents(l-a,d-u,m-x,_-v).normalize(),e===ti)n[5].setComponents(l+a,d+u,m+x,_+v).normalize();else if(e===zo)n[5].setComponents(a,u,x,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Vi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Vi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Vi)}intersectsSprite(t){return Vi.center.set(0,0,0),Vi.radius=.7071067811865476,Vi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Vi)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(bo.x=s.normal.x>0?t.max.x:t.min.x,bo.y=s.normal.y>0?t.max.y:t.min.y,bo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(bo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function If(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function qp(i){let t=new WeakMap;function e(a,l){let c=a.array,h=a.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),a.onUploadCallback();let p;if(c instanceof Float32Array)p=i.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=i.SHORT;else if(c instanceof Uint32Array)p=i.UNSIGNED_INT;else if(c instanceof Int32Array)p=i.INT;else if(c instanceof Int8Array)p=i.BYTE;else if(c instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((p,g)=>p.start-g.start);let d=0;for(let p=1;p<u.length;p++){let g=u[d],x=u[p];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++d,u[d]=x)}u.length=d+1;for(let p=0,g=u.length;p<g;p++){let x=u[p];i.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var bi=class i extends Se{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=t/a,d=e/l,p=[],g=[],x=[],m=[];for(let f=0;f<h;f++){let A=f*d-o;for(let v=0;v<c;v++){let _=v*u-r;g.push(_,-A,0),x.push(0,0,1),m.push(v/a),m.push(1-f/l)}}for(let f=0;f<l;f++)for(let A=0;A<a;A++){let v=A+c*f,_=A+c*(f+1),z=A+1+c*(f+1),P=A+1+c*f;p.push(v,_,P),p.push(_,z,P)}this.setIndex(p),this.setAttribute("position",new ne(g,3)),this.setAttribute("normal",new ne(x,3)),this.setAttribute("uv",new ne(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Yp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Zp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Jp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$p=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Kp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,jp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Qp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,tm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,em=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,nm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,im=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,sm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,rm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,om=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,am=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,lm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,cm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,um=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,fm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,dm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,pm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,mm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,gm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,xm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,_m=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,vm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ym=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Mm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,bm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Sm="gl_FragColor = linearToOutputTexel( gl_FragColor );",wm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Em=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Tm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Am=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Rm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Cm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Im=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Pm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Lm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Dm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Um=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Nm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Fm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Om=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Bm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,zm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,km=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Hm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Vm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Gm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Wm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Xm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,qm=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Ym=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Zm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Jm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,$m=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Km=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Qm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,eg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,ng=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ig=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,og=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ag=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,cg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ug=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,fg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,dg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,mg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,gg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,xg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,_g=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,vg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,yg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Mg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,bg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Sg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,wg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Eg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Tg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ag=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Rg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Cg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Ig=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Pg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Lg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Dg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ug=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ng=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Fg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Og=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Bg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,zg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,kg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Hg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Vg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Gg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Wg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Xg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,qg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Yg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$g=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Kg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Qg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,t0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,e0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,n0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,i0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,s0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,r0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,o0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,a0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,l0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,c0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,h0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,u0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,f0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,d0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,p0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,m0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,g0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,x0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,v0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,y0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,M0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,b0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,S0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,w0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,E0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Kt={alphahash_fragment:Yp,alphahash_pars_fragment:Zp,alphamap_fragment:Jp,alphamap_pars_fragment:$p,alphatest_fragment:Kp,alphatest_pars_fragment:jp,aomap_fragment:Qp,aomap_pars_fragment:tm,batching_pars_vertex:em,batching_vertex:nm,begin_vertex:im,beginnormal_vertex:sm,bsdfs:rm,iridescence_fragment:om,bumpmap_pars_fragment:am,clipping_planes_fragment:lm,clipping_planes_pars_fragment:cm,clipping_planes_pars_vertex:hm,clipping_planes_vertex:um,color_fragment:fm,color_pars_fragment:dm,color_pars_vertex:pm,color_vertex:mm,common:gm,cube_uv_reflection_fragment:xm,defaultnormal_vertex:_m,displacementmap_pars_vertex:vm,displacementmap_vertex:ym,emissivemap_fragment:Mm,emissivemap_pars_fragment:bm,colorspace_fragment:Sm,colorspace_pars_fragment:wm,envmap_fragment:Em,envmap_common_pars_fragment:Tm,envmap_pars_fragment:Am,envmap_pars_vertex:Rm,envmap_physical_pars_fragment:zm,envmap_vertex:Cm,fog_vertex:Im,fog_pars_vertex:Pm,fog_fragment:Lm,fog_pars_fragment:Dm,gradientmap_pars_fragment:Um,lightmap_pars_fragment:Nm,lights_lambert_fragment:Fm,lights_lambert_pars_fragment:Om,lights_pars_begin:Bm,lights_toon_fragment:km,lights_toon_pars_fragment:Hm,lights_phong_fragment:Vm,lights_phong_pars_fragment:Gm,lights_physical_fragment:Wm,lights_physical_pars_fragment:Xm,lights_fragment_begin:qm,lights_fragment_maps:Ym,lights_fragment_end:Zm,logdepthbuf_fragment:Jm,logdepthbuf_pars_fragment:$m,logdepthbuf_pars_vertex:Km,logdepthbuf_vertex:jm,map_fragment:Qm,map_pars_fragment:tg,map_particle_fragment:eg,map_particle_pars_fragment:ng,metalnessmap_fragment:ig,metalnessmap_pars_fragment:sg,morphinstance_vertex:rg,morphcolor_vertex:og,morphnormal_vertex:ag,morphtarget_pars_vertex:lg,morphtarget_vertex:cg,normal_fragment_begin:hg,normal_fragment_maps:ug,normal_pars_fragment:fg,normal_pars_vertex:dg,normal_vertex:pg,normalmap_pars_fragment:mg,clearcoat_normal_fragment_begin:gg,clearcoat_normal_fragment_maps:xg,clearcoat_pars_fragment:_g,iridescence_pars_fragment:vg,opaque_fragment:yg,packing:Mg,premultiplied_alpha_fragment:bg,project_vertex:Sg,dithering_fragment:wg,dithering_pars_fragment:Eg,roughnessmap_fragment:Tg,roughnessmap_pars_fragment:Ag,shadowmap_pars_fragment:Rg,shadowmap_pars_vertex:Cg,shadowmap_vertex:Ig,shadowmask_pars_fragment:Pg,skinbase_vertex:Lg,skinning_pars_vertex:Dg,skinning_vertex:Ug,skinnormal_vertex:Ng,specularmap_fragment:Fg,specularmap_pars_fragment:Og,tonemapping_fragment:Bg,tonemapping_pars_fragment:zg,transmission_fragment:kg,transmission_pars_fragment:Hg,uv_pars_fragment:Vg,uv_pars_vertex:Gg,uv_vertex:Wg,worldpos_vertex:Xg,background_vert:qg,background_frag:Yg,backgroundCube_vert:Zg,backgroundCube_frag:Jg,cube_vert:$g,cube_frag:Kg,depth_vert:jg,depth_frag:Qg,distanceRGBA_vert:t0,distanceRGBA_frag:e0,equirect_vert:n0,equirect_frag:i0,linedashed_vert:s0,linedashed_frag:r0,meshbasic_vert:o0,meshbasic_frag:a0,meshlambert_vert:l0,meshlambert_frag:c0,meshmatcap_vert:h0,meshmatcap_frag:u0,meshnormal_vert:f0,meshnormal_frag:d0,meshphong_vert:p0,meshphong_frag:m0,meshphysical_vert:g0,meshphysical_frag:x0,meshtoon_vert:_0,meshtoon_frag:v0,points_vert:y0,points_frag:M0,shadow_vert:b0,shadow_frag:S0,sprite_vert:w0,sprite_frag:E0},Et={common:{diffuse:{value:new Ht(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ht(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ht(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new Ht(16777215)},opacity:{value:1},center:{value:new ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},Ln={basic:{uniforms:$e([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.fog]),vertexShader:Kt.meshbasic_vert,fragmentShader:Kt.meshbasic_frag},lambert:{uniforms:$e([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new Ht(0)}}]),vertexShader:Kt.meshlambert_vert,fragmentShader:Kt.meshlambert_frag},phong:{uniforms:$e([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new Ht(0)},specular:{value:new Ht(1118481)},shininess:{value:30}}]),vertexShader:Kt.meshphong_vert,fragmentShader:Kt.meshphong_frag},standard:{uniforms:$e([Et.common,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.roughnessmap,Et.metalnessmap,Et.fog,Et.lights,{emissive:{value:new Ht(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag},toon:{uniforms:$e([Et.common,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.gradientmap,Et.fog,Et.lights,{emissive:{value:new Ht(0)}}]),vertexShader:Kt.meshtoon_vert,fragmentShader:Kt.meshtoon_frag},matcap:{uniforms:$e([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,{matcap:{value:null}}]),vertexShader:Kt.meshmatcap_vert,fragmentShader:Kt.meshmatcap_frag},points:{uniforms:$e([Et.points,Et.fog]),vertexShader:Kt.points_vert,fragmentShader:Kt.points_frag},dashed:{uniforms:$e([Et.common,Et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Kt.linedashed_vert,fragmentShader:Kt.linedashed_frag},depth:{uniforms:$e([Et.common,Et.displacementmap]),vertexShader:Kt.depth_vert,fragmentShader:Kt.depth_frag},normal:{uniforms:$e([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,{opacity:{value:1}}]),vertexShader:Kt.meshnormal_vert,fragmentShader:Kt.meshnormal_frag},sprite:{uniforms:$e([Et.sprite,Et.fog]),vertexShader:Kt.sprite_vert,fragmentShader:Kt.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Kt.background_vert,fragmentShader:Kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Kt.backgroundCube_vert,fragmentShader:Kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Kt.cube_vert,fragmentShader:Kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Kt.equirect_vert,fragmentShader:Kt.equirect_frag},distanceRGBA:{uniforms:$e([Et.common,Et.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Kt.distanceRGBA_vert,fragmentShader:Kt.distanceRGBA_frag},shadow:{uniforms:$e([Et.lights,Et.fog,{color:{value:new Ht(0)},opacity:{value:1}}]),vertexShader:Kt.shadow_vert,fragmentShader:Kt.shadow_frag}};Ln.physical={uniforms:$e([Ln.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new Ht(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new Ht(0)},specularColor:{value:new Ht(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag};var So={r:0,b:0,g:0},Gi=new zn,T0=new de;function A0(i,t,e,n,s,r,o){let a=new Ht(0),l=r===!0?0:1,c,h,u=null,d=0,p=null;function g(A){let v=A.isScene===!0?A.background:null;return v&&v.isTexture&&(v=(A.backgroundBlurriness>0?e:t).get(v)),v}function x(A){let v=!1,_=g(A);_===null?f(a,l):_&&_.isColor&&(f(_,1),v=!0);let z=i.xr.getEnvironmentBlendMode();z==="additive"?n.buffers.color.setClear(0,0,0,1,o):z==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(A,v){let _=g(v);_&&(_.isCubeTexture||_.mapping===fa)?(h===void 0&&(h=new se(new si(1,1,1),new _e({name:"BackgroundCubeMaterial",uniforms:Ns(Ln.backgroundCube.uniforms),vertexShader:Ln.backgroundCube.vertexShader,fragmentShader:Ln.backgroundCube.fragmentShader,side:ze,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(z,P,N){this.matrixWorld.copyPosition(N.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Gi.copy(v.backgroundRotation),Gi.x*=-1,Gi.y*=-1,Gi.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Gi.y*=-1,Gi.z*=-1),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(T0.makeRotationFromEuler(Gi)),h.material.toneMapped=ie.getTransfer(_.colorSpace)!==ue,(u!==_||d!==_.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,u=_,d=_.version,p=i.toneMapping),h.layers.enableAll(),A.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new se(new bi(2,2),new _e({name:"BackgroundMaterial",uniforms:Ns(Ln.background.uniforms),vertexShader:Ln.background.vertexShader,fragmentShader:Ln.background.fragmentShader,side:Bn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=ie.getTransfer(_.colorSpace)!==ue,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||d!==_.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,u=_,d=_.version,p=i.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null))}function f(A,v){A.getRGB(So,Cf(i)),n.buffers.color.setClear(So.r,So.g,So.b,v,o)}return{getClearColor:function(){return a},setClearColor:function(A,v=1){a.set(A),l=v,f(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(A){l=A,f(a,l)},render:x,addToRenderList:m}}function R0(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(b,B,q,K,D){let W=!1,k=u(K,q,B);r!==k&&(r=k,c(r.object)),W=p(b,K,q,D),W&&g(b,K,q,D),D!==null&&t.update(D,i.ELEMENT_ARRAY_BUFFER),(W||o)&&(o=!1,_(b,B,q,K),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(D).buffer))}function l(){return i.createVertexArray()}function c(b){return i.bindVertexArray(b)}function h(b){return i.deleteVertexArray(b)}function u(b,B,q){let K=q.wireframe===!0,D=n[b.id];D===void 0&&(D={},n[b.id]=D);let W=D[B.id];W===void 0&&(W={},D[B.id]=W);let k=W[K];return k===void 0&&(k=d(l()),W[K]=k),k}function d(b){let B=[],q=[],K=[];for(let D=0;D<e;D++)B[D]=0,q[D]=0,K[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:q,attributeDivisors:K,object:b,attributes:{},index:null}}function p(b,B,q,K){let D=r.attributes,W=B.attributes,k=0,G=q.getAttributes();for(let L in G)if(G[L].location>=0){let rt=D[L],mt=W[L];if(mt===void 0&&(L==="instanceMatrix"&&b.instanceMatrix&&(mt=b.instanceMatrix),L==="instanceColor"&&b.instanceColor&&(mt=b.instanceColor)),rt===void 0||rt.attribute!==mt||mt&&rt.data!==mt.data)return!0;k++}return r.attributesNum!==k||r.index!==K}function g(b,B,q,K){let D={},W=B.attributes,k=0,G=q.getAttributes();for(let L in G)if(G[L].location>=0){let rt=W[L];rt===void 0&&(L==="instanceMatrix"&&b.instanceMatrix&&(rt=b.instanceMatrix),L==="instanceColor"&&b.instanceColor&&(rt=b.instanceColor));let mt={};mt.attribute=rt,rt&&rt.data&&(mt.data=rt.data),D[L]=mt,k++}r.attributes=D,r.attributesNum=k,r.index=K}function x(){let b=r.newAttributes;for(let B=0,q=b.length;B<q;B++)b[B]=0}function m(b){f(b,0)}function f(b,B){let q=r.newAttributes,K=r.enabledAttributes,D=r.attributeDivisors;q[b]=1,K[b]===0&&(i.enableVertexAttribArray(b),K[b]=1),D[b]!==B&&(i.vertexAttribDivisor(b,B),D[b]=B)}function A(){let b=r.newAttributes,B=r.enabledAttributes;for(let q=0,K=B.length;q<K;q++)B[q]!==b[q]&&(i.disableVertexAttribArray(q),B[q]=0)}function v(b,B,q,K,D,W,k){k===!0?i.vertexAttribIPointer(b,B,q,D,W):i.vertexAttribPointer(b,B,q,K,D,W)}function _(b,B,q,K){x();let D=K.attributes,W=q.getAttributes(),k=B.defaultAttributeValues;for(let G in W){let L=W[G];if(L.location>=0){let Q=D[G];if(Q===void 0&&(G==="instanceMatrix"&&b.instanceMatrix&&(Q=b.instanceMatrix),G==="instanceColor"&&b.instanceColor&&(Q=b.instanceColor)),Q!==void 0){let rt=Q.normalized,mt=Q.itemSize,vt=t.get(Q);if(vt===void 0)continue;let St=vt.buffer,I=vt.type,E=vt.bytesPerElement,w=I===i.INT||I===i.UNSIGNED_INT||Q.gpuType===jc;if(Q.isInterleavedBufferAttribute){let y=Q.data,V=y.stride,it=Q.offset;if(y.isInstancedInterleavedBuffer){for(let X=0;X<L.locationSize;X++)f(L.location+X,y.meshPerAttribute);b.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=y.meshPerAttribute*y.count)}else for(let X=0;X<L.locationSize;X++)m(L.location+X);i.bindBuffer(i.ARRAY_BUFFER,St);for(let X=0;X<L.locationSize;X++)v(L.location+X,mt/L.locationSize,I,rt,V*E,(it+mt/L.locationSize*X)*E,w)}else{if(Q.isInstancedBufferAttribute){for(let y=0;y<L.locationSize;y++)f(L.location+y,Q.meshPerAttribute);b.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let y=0;y<L.locationSize;y++)m(L.location+y);i.bindBuffer(i.ARRAY_BUFFER,St);for(let y=0;y<L.locationSize;y++)v(L.location+y,mt/L.locationSize,I,rt,mt*E,mt/L.locationSize*y*E,w)}}else if(k!==void 0){let rt=k[G];if(rt!==void 0)switch(rt.length){case 2:i.vertexAttrib2fv(L.location,rt);break;case 3:i.vertexAttrib3fv(L.location,rt);break;case 4:i.vertexAttrib4fv(L.location,rt);break;default:i.vertexAttrib1fv(L.location,rt)}}}}A()}function z(){F();for(let b in n){let B=n[b];for(let q in B){let K=B[q];for(let D in K)h(K[D].object),delete K[D];delete B[q]}delete n[b]}}function P(b){if(n[b.id]===void 0)return;let B=n[b.id];for(let q in B){let K=B[q];for(let D in K)h(K[D].object),delete K[D];delete B[q]}delete n[b.id]}function N(b){for(let B in n){let q=n[B];if(q[b.id]===void 0)continue;let K=q[b.id];for(let D in K)h(K[D].object),delete K[D];delete q[b.id]}}function F(){T(),o=!0,r!==s&&(r=s,c(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:F,resetDefaultState:T,dispose:z,releaseStatesOfGeometry:P,releaseStatesOfProgram:N,initAttributes:x,enableAttribute:m,disableUnusedAttributes:A}}function C0(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function o(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function a(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let p=0;for(let g=0;g<u;g++)p+=h[g];e.update(p,n,1)}function l(c,h,u,d){if(u===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)o(c[g],h[g],d[g]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let x=0;x<u;x++)g+=h[x]*d[x];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function I0(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let N=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(N.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(N){return!(N!==bn&&n.convert(N)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(N){let F=N===cn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(N!==ii&&n.convert(N)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&N!==Nn&&!F)}function l(N){if(N==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";N="mediump"}return N==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),A=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),z=g>0,P=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:p,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:A,maxVaryings:v,maxFragmentUniforms:_,vertexTextures:z,maxSamples:P}}function P0(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Be,a=new Gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let p=u.length!==0||d||n!==0||s;return s=d,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,p){let g=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,f=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let A=r?0:n,v=A*4,_=f.clippingState||null;l.value=_,_=h(g,d,v,p);for(let z=0;z!==v;++z)_[z]=e[z];f.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=A}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,p,g){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=l.value,g!==!0||m===null){let f=p+x*4,A=d.matrixWorldInverse;a.getNormalMatrix(A),(m===null||m.length<f)&&(m=new Float32Array(f));for(let v=0,_=p;v!==x;++v,_+=4)o.copy(u[v]).applyMatrix4(A,a),o.normal.toArray(m,_),m[_+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}function L0(i){let t=new WeakMap;function e(o,a){return a===Ll?o.mapping=Ps:a===Dl&&(o.mapping=Ls),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Ll||a===Dl)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new dc(l.height);return c.fromEquirectangularTexture(i,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var Fs=class extends Wo{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ws=4,Au=[.125,.215,.35,.446,.526,.582],Zi=20,fl=new Fs,Ru=new Ht,dl=null,pl=0,ml=0,gl=!1,Xi=(1+Math.sqrt(5))/2,bs=1/Xi,Cu=[new H(-Xi,bs,0),new H(Xi,bs,0),new H(-bs,0,Xi),new H(bs,0,Xi),new H(0,Xi,-bs),new H(0,Xi,bs),new H(-1,1,-1),new H(1,1,-1),new H(-1,1,1),new H(1,1,1)],Os=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){dl=this._renderer.getRenderTarget(),pl=this._renderer.getActiveCubeFace(),ml=this._renderer.getActiveMipmapLevel(),gl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Lu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Pu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(dl,pl,ml),this._renderer.xr.enabled=gl,t.scissorTest=!1,wo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ps||t.mapping===Ls?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),dl=this._renderer.getRenderTarget(),pl=this._renderer.getActiveCubeFace(),ml=this._renderer.getActiveMipmapLevel(),gl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Un,minFilter:Un,generateMipmaps:!1,type:cn,format:bn,colorSpace:Ti,depthBuffer:!1},s=Iu(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Iu(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=D0(r)),this._blurMaterial=U0(r,t,e)}return s}_compileMaterial(t){let e=new se(this._lodPlanes[0],t);this._renderer.compile(e,fl)}_sceneToCubeUV(t,e,n,s){let a=new Ze(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Ru),h.toneMapping=On,h.autoClear=!1;let p=new kn({name:"PMREM.Background",side:ze,depthWrite:!1,depthTest:!1}),g=new se(new si,p),x=!1,m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,x=!0):(p.color.copy(Ru),x=!0);for(let f=0;f<6;f++){let A=f%3;A===0?(a.up.set(0,l[f],0),a.lookAt(c[f],0,0)):A===1?(a.up.set(0,0,l[f]),a.lookAt(0,c[f],0)):(a.up.set(0,l[f],0),a.lookAt(0,0,c[f]));let v=this._cubeSize;wo(s,A*v,f>2?v:0,v,v),h.setRenderTarget(s),x&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=m}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Ps||t.mapping===Ls;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Lu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Pu());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new se(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;wo(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,fl)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Cu[(s-r-1)%Cu.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new se(this._lodPlanes[s],c),d=c.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Zi-1),x=r/g,m=isFinite(r)?1+Math.floor(h*x):Zi;m>Zi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Zi}`);let f=[],A=0;for(let N=0;N<Zi;++N){let F=N/x,T=Math.exp(-F*F/2);f.push(T),N===0?A+=T:N<m&&(A+=2*T)}for(let N=0;N<f.length;N++)f[N]=f[N]/A;d.envMap.value=t.texture,d.samples.value=m,d.weights.value=f,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:v}=this;d.dTheta.value=g,d.mipInt.value=v-n;let _=this._sizeLods[s],z=3*_*(s>v-ws?s-v+ws:0),P=4*(this._cubeSize-_);wo(e,z,P,3*_,2*_),l.setRenderTarget(e),l.render(u,fl)}};function D0(i){let t=[],e=[],n=[],s=i,r=i-ws+1+Au.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>i-ws?l=Au[o-i+ws-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,g=6,x=3,m=2,f=1,A=new Float32Array(x*g*p),v=new Float32Array(m*g*p),_=new Float32Array(f*g*p);for(let P=0;P<p;P++){let N=P%3*2/3-1,F=P>2?0:-1,T=[N,F,0,N+2/3,F,0,N+2/3,F+1,0,N,F,0,N+2/3,F+1,0,N,F+1,0];A.set(T,x*g*P),v.set(d,m*g*P);let b=[P,P,P,P,P,P];_.set(b,f*g*P)}let z=new Se;z.setAttribute("position",new be(A,x)),z.setAttribute("uv",new be(v,m)),z.setAttribute("faceIndex",new be(_,f)),t.push(z),s>ws&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Iu(i,t,e){let n=new ke(i,t,e);return n.texture.mapping=fa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function wo(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function U0(i,t,e){let n=new Float32Array(Zi),s=new H(0,1,0);return new _e({name:"SphericalGaussianBlur",defines:{n:Zi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:rh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function Pu(){return new _e({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:rh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function Lu(){return new _e({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:rh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function rh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function N0(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===Ll||l===Dl,h=l===Ps||l===Ls;if(c||h){let u=t.get(a),d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new Os(i)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{let p=a.image;return c&&p&&p.height>0||h&&p&&s(p)?(e===null&&(e=new Os(i)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function F0(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&xr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function O0(i,t,e,n){let s={},r=new WeakMap;function o(u){let d=u.target;d.index!==null&&t.remove(d.index);for(let g in d.attributes)t.remove(d.attributes[g]);for(let g in d.morphAttributes){let x=d.morphAttributes[g];for(let m=0,f=x.length;m<f;m++)t.remove(x[m])}d.removeEventListener("dispose",o),delete s[d.id];let p=r.get(d);p&&(t.remove(p),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(u,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function l(u){let d=u.attributes;for(let g in d)t.update(d[g],i.ARRAY_BUFFER);let p=u.morphAttributes;for(let g in p){let x=p[g];for(let m=0,f=x.length;m<f;m++)t.update(x[m],i.ARRAY_BUFFER)}}function c(u){let d=[],p=u.index,g=u.attributes.position,x=0;if(p!==null){let A=p.array;x=p.version;for(let v=0,_=A.length;v<_;v+=3){let z=A[v+0],P=A[v+1],N=A[v+2];d.push(z,P,P,N,N,z)}}else if(g!==void 0){let A=g.array;x=g.version;for(let v=0,_=A.length/3-1;v<_;v+=3){let z=v+0,P=v+1,N=v+2;d.push(z,P,P,N,N,z)}}else return;let m=new(Af(d)?Go:Vo)(d,1);m.version=x;let f=r.get(u);f&&t.remove(f),r.set(u,m)}function h(u){let d=r.get(u);if(d){let p=u.index;p!==null&&d.version<p.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function B0(i,t,e){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,p){i.drawElements(n,p,r,d*o),e.update(p,n,1)}function c(d,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,d*o,g),e.update(p,n,g))}function h(d,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,d,0,g);let m=0;for(let f=0;f<g;f++)m+=p[f];e.update(m,n,1)}function u(d,p,g,x){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<d.length;f++)c(d[f]/o,p[f],x[f]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,d,0,x,0,g);let f=0;for(let A=0;A<g;A++)f+=p[A]*x[A];e.update(f,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function z0(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function k0(i,t,e){let n=new WeakMap,s=new fe;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let T=function(){N.dispose(),n.delete(a),a.removeEventListener("dispose",T)};d!==void 0&&d.texture.dispose();let p=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],A=a.morphAttributes.color||[],v=0;p===!0&&(v=1),g===!0&&(v=2),x===!0&&(v=3);let _=a.attributes.position.count*v,z=1;_>t.maxTextureSize&&(z=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let P=new Float32Array(_*z*4*u),N=new Ho(P,_,z,u);N.type=Nn,N.needsUpdate=!0;let F=v*4;for(let b=0;b<u;b++){let B=m[b],q=f[b],K=A[b],D=_*z*4*b;for(let W=0;W<B.count;W++){let k=W*F;p===!0&&(s.fromBufferAttribute(B,W),P[D+k+0]=s.x,P[D+k+1]=s.y,P[D+k+2]=s.z,P[D+k+3]=0),g===!0&&(s.fromBufferAttribute(q,W),P[D+k+4]=s.x,P[D+k+5]=s.y,P[D+k+6]=s.z,P[D+k+7]=0),x===!0&&(s.fromBufferAttribute(K,W),P[D+k+8]=s.x,P[D+k+9]=s.y,P[D+k+10]=s.z,P[D+k+11]=K.itemSize===4?s.w:1)}}d={count:u,texture:N,size:new ct(_,z)},n.set(a,d),a.addEventListener("dispose",T)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let p=0;for(let x=0;x<c.length;x++)p+=c[x];let g=a.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function H0(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}var qo=class extends tn{constructor(t,e,n,s,r,o,a,l,c,h=As){if(h!==As&&h!==Us)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===As&&(n=Ki),n===void 0&&h===Us&&(n=Ds),super(null,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:ln,this.minFilter=l!==void 0?l:ln,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Pf=new tn,Du=new qo(1,1),Lf=new Ho,Df=new uc,Uf=new Xo,Uu=[],Nu=[],Fu=new Float32Array(16),Ou=new Float32Array(9),Bu=new Float32Array(4);function Hs(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Uu[s];if(r===void 0&&(r=new Float32Array(s),Uu[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Re(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ce(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function pa(i,t){let e=Nu[t];e===void 0&&(e=new Int32Array(t),Nu[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function V0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function G0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;i.uniform2fv(this.addr,t),Ce(e,t)}}function W0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Re(e,t))return;i.uniform3fv(this.addr,t),Ce(e,t)}}function X0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;i.uniform4fv(this.addr,t),Ce(e,t)}}function q0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Re(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ce(e,t)}else{if(Re(e,n))return;Bu.set(n),i.uniformMatrix2fv(this.addr,!1,Bu),Ce(e,n)}}function Y0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Re(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ce(e,t)}else{if(Re(e,n))return;Ou.set(n),i.uniformMatrix3fv(this.addr,!1,Ou),Ce(e,n)}}function Z0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Re(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ce(e,t)}else{if(Re(e,n))return;Fu.set(n),i.uniformMatrix4fv(this.addr,!1,Fu),Ce(e,n)}}function J0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function $0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;i.uniform2iv(this.addr,t),Ce(e,t)}}function K0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Re(e,t))return;i.uniform3iv(this.addr,t),Ce(e,t)}}function j0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;i.uniform4iv(this.addr,t),Ce(e,t)}}function Q0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function tx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;i.uniform2uiv(this.addr,t),Ce(e,t)}}function ex(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Re(e,t))return;i.uniform3uiv(this.addr,t),Ce(e,t)}}function nx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;i.uniform4uiv(this.addr,t),Ce(e,t)}}function ix(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Du.compareFunction=Tf,r=Du):r=Pf,e.setTexture2D(t||r,s)}function sx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Df,s)}function rx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Uf,s)}function ox(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Lf,s)}function ax(i){switch(i){case 5126:return V0;case 35664:return G0;case 35665:return W0;case 35666:return X0;case 35674:return q0;case 35675:return Y0;case 35676:return Z0;case 5124:case 35670:return J0;case 35667:case 35671:return $0;case 35668:case 35672:return K0;case 35669:case 35673:return j0;case 5125:return Q0;case 36294:return tx;case 36295:return ex;case 36296:return nx;case 35678:case 36198:case 36298:case 36306:case 35682:return ix;case 35679:case 36299:case 36307:return sx;case 35680:case 36300:case 36308:case 36293:return rx;case 36289:case 36303:case 36311:case 36292:return ox}}function lx(i,t){i.uniform1fv(this.addr,t)}function cx(i,t){let e=Hs(t,this.size,2);i.uniform2fv(this.addr,e)}function hx(i,t){let e=Hs(t,this.size,3);i.uniform3fv(this.addr,e)}function ux(i,t){let e=Hs(t,this.size,4);i.uniform4fv(this.addr,e)}function fx(i,t){let e=Hs(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function dx(i,t){let e=Hs(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function px(i,t){let e=Hs(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function mx(i,t){i.uniform1iv(this.addr,t)}function gx(i,t){i.uniform2iv(this.addr,t)}function xx(i,t){i.uniform3iv(this.addr,t)}function _x(i,t){i.uniform4iv(this.addr,t)}function vx(i,t){i.uniform1uiv(this.addr,t)}function yx(i,t){i.uniform2uiv(this.addr,t)}function Mx(i,t){i.uniform3uiv(this.addr,t)}function bx(i,t){i.uniform4uiv(this.addr,t)}function Sx(i,t,e){let n=this.cache,s=t.length,r=pa(e,s);Re(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Pf,r[o])}function wx(i,t,e){let n=this.cache,s=t.length,r=pa(e,s);Re(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Df,r[o])}function Ex(i,t,e){let n=this.cache,s=t.length,r=pa(e,s);Re(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Uf,r[o])}function Tx(i,t,e){let n=this.cache,s=t.length,r=pa(e,s);Re(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Lf,r[o])}function Ax(i){switch(i){case 5126:return lx;case 35664:return cx;case 35665:return hx;case 35666:return ux;case 35674:return fx;case 35675:return dx;case 35676:return px;case 5124:case 35670:return mx;case 35667:case 35671:return gx;case 35668:case 35672:return xx;case 35669:case 35673:return _x;case 5125:return vx;case 36294:return yx;case 36295:return Mx;case 36296:return bx;case 35678:case 36198:case 36298:case 36306:case 35682:return Sx;case 35679:case 36299:case 36307:return wx;case 35680:case 36300:case 36308:case 36293:return Ex;case 36289:case 36303:case 36311:case 36292:return Tx}}var pc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=ax(e.type)}},mc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ax(e.type)}},gc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},xl=/(\w+)(\])?(\[|\.)?/g;function zu(i,t){i.seq.push(t),i.map[t.id]=t}function Rx(i,t,e){let n=i.name,s=n.length;for(xl.lastIndex=0;;){let r=xl.exec(n),o=xl.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){zu(e,c===void 0?new pc(a,i,t):new mc(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new gc(a),zu(e,u)),e=u}}}var Cs=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Rx(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function ku(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Cx=37297,Ix=0;function Px(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Hu=new Gt;function Lx(i){ie._getMatrix(Hu,ie.workingColorSpace,i);let t=`mat3( ${Hu.elements.map(e=>e.toFixed(4))} )`;switch(ie.getTransfer(i)){case da:return[t,"LinearTransferOETF"];case ue:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Vu(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Px(i.getShaderSource(t),o)}else return s}function Dx(i,t){let e=Lx(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Ux(i,t){let e;switch(t){case op:e="Linear";break;case ap:e="Reinhard";break;case lp:e="Cineon";break;case cp:e="ACESFilmic";break;case up:e="AgX";break;case fp:e="Neutral";break;case hp:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Eo=new H;function Nx(){ie.getLuminanceCoefficients(Eo);let i=Eo.x.toFixed(4),t=Eo.y.toFixed(4),e=Eo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Fx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(_r).join(`
`)}function Ox(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Bx(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function _r(i){return i!==""}function Gu(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Wu(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var zx=/^[ \t]*#include +<([\w\d./]+)>/gm;function xc(i){return i.replace(zx,Hx)}var kx=new Map;function Hx(i,t){let e=Kt[t];if(e===void 0){let n=kx.get(t);if(n!==void 0)e=Kt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return xc(e)}var Vx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Xu(i){return i.replace(Vx,Gx)}function Gx(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function qu(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Wx(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===ua?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Kc?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Qn&&(t="SHADOWMAP_TYPE_VSM"),t}function Xx(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ps:case Ls:t="ENVMAP_TYPE_CUBE";break;case fa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function qx(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ls:t="ENVMAP_MODE_REFRACTION";break}return t}function Yx(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case pf:t="ENVMAP_BLENDING_MULTIPLY";break;case sp:t="ENVMAP_BLENDING_MIX";break;case rp:t="ENVMAP_BLENDING_ADD";break}return t}function Zx(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function Jx(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=Wx(e),c=Xx(e),h=qx(e),u=Yx(e),d=Zx(e),p=Fx(e),g=Ox(r),x=s.createProgram(),m,f,A=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(_r).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(_r).join(`
`),f.length>0&&(f+=`
`)):(m=[qu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(_r).join(`
`),f=[qu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==On?"#define TONE_MAPPING":"",e.toneMapping!==On?Kt.tonemapping_pars_fragment:"",e.toneMapping!==On?Ux("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Kt.colorspace_pars_fragment,Dx("linearToOutputTexel",e.outputColorSpace),Nx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(_r).join(`
`)),o=xc(o),o=Gu(o,e),o=Wu(o,e),a=xc(a),a=Gu(a,e),a=Wu(a,e),o=Xu(o),a=Xu(a),e.isRawShaderMaterial!==!0&&(A=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",e.glslVersion===ou?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ou?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let v=A+m+o,_=A+f+a,z=ku(s,s.VERTEX_SHADER,v),P=ku(s,s.FRAGMENT_SHADER,_);s.attachShader(x,z),s.attachShader(x,P),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function N(B){if(i.debug.checkShaderErrors){let q=s.getProgramInfoLog(x).trim(),K=s.getShaderInfoLog(z).trim(),D=s.getShaderInfoLog(P).trim(),W=!0,k=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(W=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,z,P);else{let G=Vu(s,z,"vertex"),L=Vu(s,P,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+B.name+`
Material Type: `+B.type+`

Program Info Log: `+q+`
`+G+`
`+L)}else q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",q):(K===""||D==="")&&(k=!1);k&&(B.diagnostics={runnable:W,programLog:q,vertexShader:{log:K,prefix:m},fragmentShader:{log:D,prefix:f}})}s.deleteShader(z),s.deleteShader(P),F=new Cs(s,x),T=Bx(s,x)}let F;this.getUniforms=function(){return F===void 0&&N(this),F};let T;this.getAttributes=function(){return T===void 0&&N(this),T};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(x,Cx)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Ix++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=z,this.fragmentShader=P,this}var $x=0,_c=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new vc(t),e.set(t,n)),n}},vc=class{constructor(t){this.id=$x++,this.code=t,this.usedTimes=0}};function Kx(i,t,e,n,s,r,o){let a=new Tr,l=new _c,c=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(T){return c.add(T),T===0?"uv":`uv${T}`}function m(T,b,B,q,K){let D=q.fog,W=K.geometry,k=T.isMeshStandardMaterial?q.environment:null,G=(T.isMeshStandardMaterial?e:t).get(T.envMap||k),L=G&&G.mapping===fa?G.image.height:null,Q=g[T.type];T.precision!==null&&(p=s.getMaxPrecision(T.precision),p!==T.precision&&console.warn("THREE.WebGLProgram.getParameters:",T.precision,"not supported, using",p,"instead."));let rt=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,mt=rt!==void 0?rt.length:0,vt=0;W.morphAttributes.position!==void 0&&(vt=1),W.morphAttributes.normal!==void 0&&(vt=2),W.morphAttributes.color!==void 0&&(vt=3);let St,I,E,w;if(Q){let he=Ln[Q];St=he.vertexShader,I=he.fragmentShader}else St=T.vertexShader,I=T.fragmentShader,l.update(T),E=l.getVertexShaderID(T),w=l.getFragmentShaderID(T);let y=i.getRenderTarget(),V=i.state.buffers.depth.getReversed(),it=K.isInstancedMesh===!0,X=K.isBatchedMesh===!0,ht=!!T.map,Z=!!T.matcap,et=!!G,S=!!T.aoMap,st=!!T.lightMap,nt=!!T.bumpMap,dt=!!T.normalMap,O=!!T.displacementMap,U=!!T.emissiveMap,ft=!!T.metalnessMap,C=!!T.roughnessMap,M=T.anisotropy>0,tt=T.clearcoat>0,lt=T.dispersion>0,xt=T.iridescence>0,pt=T.sheen>0,Nt=T.transmission>0,wt=M&&!!T.anisotropyMap,Rt=tt&&!!T.clearcoatMap,Yt=tt&&!!T.clearcoatNormalMap,yt=tt&&!!T.clearcoatRoughnessMap,Lt=xt&&!!T.iridescenceMap,Vt=xt&&!!T.iridescenceThicknessMap,Wt=pt&&!!T.sheenColorMap,Ut=pt&&!!T.sheenRoughnessMap,ee=!!T.specularMap,$t=!!T.specularColorMap,pe=!!T.specularIntensityMap,Y=Nt&&!!T.transmissionMap,Tt=Nt&&!!T.thicknessMap,ut=!!T.gradientMap,_t=!!T.alphaMap,Pt=T.alphaTest>0,Ct=!!T.alphaHash,Zt=!!T.extensions,we=On;T.toneMapped&&(y===null||y.isXRRenderTarget===!0)&&(we=i.toneMapping);let We={shaderID:Q,shaderType:T.type,shaderName:T.name,vertexShader:St,fragmentShader:I,defines:T.defines,customVertexShaderID:E,customFragmentShaderID:w,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:p,batching:X,batchingColor:X&&K._colorsTexture!==null,instancing:it,instancingColor:it&&K.instanceColor!==null,instancingMorph:it&&K.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:y===null?i.outputColorSpace:y.isXRRenderTarget===!0?y.texture.colorSpace:Ti,alphaToCoverage:!!T.alphaToCoverage,map:ht,matcap:Z,envMap:et,envMapMode:et&&G.mapping,envMapCubeUVHeight:L,aoMap:S,lightMap:st,bumpMap:nt,normalMap:dt,displacementMap:d&&O,emissiveMap:U,normalMapObjectSpace:dt&&T.normalMapType===gp,normalMapTangentSpace:dt&&T.normalMapType===Ef,metalnessMap:ft,roughnessMap:C,anisotropy:M,anisotropyMap:wt,clearcoat:tt,clearcoatMap:Rt,clearcoatNormalMap:Yt,clearcoatRoughnessMap:yt,dispersion:lt,iridescence:xt,iridescenceMap:Lt,iridescenceThicknessMap:Vt,sheen:pt,sheenColorMap:Wt,sheenRoughnessMap:Ut,specularMap:ee,specularColorMap:$t,specularIntensityMap:pe,transmission:Nt,transmissionMap:Y,thicknessMap:Tt,gradientMap:ut,opaque:T.transparent===!1&&T.blending===Ts&&T.alphaToCoverage===!1,alphaMap:_t,alphaTest:Pt,alphaHash:Ct,combine:T.combine,mapUv:ht&&x(T.map.channel),aoMapUv:S&&x(T.aoMap.channel),lightMapUv:st&&x(T.lightMap.channel),bumpMapUv:nt&&x(T.bumpMap.channel),normalMapUv:dt&&x(T.normalMap.channel),displacementMapUv:O&&x(T.displacementMap.channel),emissiveMapUv:U&&x(T.emissiveMap.channel),metalnessMapUv:ft&&x(T.metalnessMap.channel),roughnessMapUv:C&&x(T.roughnessMap.channel),anisotropyMapUv:wt&&x(T.anisotropyMap.channel),clearcoatMapUv:Rt&&x(T.clearcoatMap.channel),clearcoatNormalMapUv:Yt&&x(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:yt&&x(T.clearcoatRoughnessMap.channel),iridescenceMapUv:Lt&&x(T.iridescenceMap.channel),iridescenceThicknessMapUv:Vt&&x(T.iridescenceThicknessMap.channel),sheenColorMapUv:Wt&&x(T.sheenColorMap.channel),sheenRoughnessMapUv:Ut&&x(T.sheenRoughnessMap.channel),specularMapUv:ee&&x(T.specularMap.channel),specularColorMapUv:$t&&x(T.specularColorMap.channel),specularIntensityMapUv:pe&&x(T.specularIntensityMap.channel),transmissionMapUv:Y&&x(T.transmissionMap.channel),thicknessMapUv:Tt&&x(T.thicknessMap.channel),alphaMapUv:_t&&x(T.alphaMap.channel),vertexTangents:!!W.attributes.tangent&&(dt||M),vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,pointsUvs:K.isPoints===!0&&!!W.attributes.uv&&(ht||_t),fog:!!D,useFog:T.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:T.flatShading===!0,sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:V,skinning:K.isSkinnedMesh===!0,morphTargets:W.morphAttributes.position!==void 0,morphNormals:W.morphAttributes.normal!==void 0,morphColors:W.morphAttributes.color!==void 0,morphTargetsCount:mt,morphTextureStride:vt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:T.dithering,shadowMapEnabled:i.shadowMap.enabled&&B.length>0,shadowMapType:i.shadowMap.type,toneMapping:we,decodeVideoTexture:ht&&T.map.isVideoTexture===!0&&ie.getTransfer(T.map.colorSpace)===ue,decodeVideoTextureEmissive:U&&T.emissiveMap.isVideoTexture===!0&&ie.getTransfer(T.emissiveMap.colorSpace)===ue,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===Je,flipSided:T.side===ze,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:Zt&&T.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Zt&&T.extensions.multiDraw===!0||X)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return We.vertexUv1s=c.has(1),We.vertexUv2s=c.has(2),We.vertexUv3s=c.has(3),c.clear(),We}function f(T){let b=[];if(T.shaderID?b.push(T.shaderID):(b.push(T.customVertexShaderID),b.push(T.customFragmentShaderID)),T.defines!==void 0)for(let B in T.defines)b.push(B),b.push(T.defines[B]);return T.isRawShaderMaterial===!1&&(A(b,T),v(b,T),b.push(i.outputColorSpace)),b.push(T.customProgramCacheKey),b.join()}function A(T,b){T.push(b.precision),T.push(b.outputColorSpace),T.push(b.envMapMode),T.push(b.envMapCubeUVHeight),T.push(b.mapUv),T.push(b.alphaMapUv),T.push(b.lightMapUv),T.push(b.aoMapUv),T.push(b.bumpMapUv),T.push(b.normalMapUv),T.push(b.displacementMapUv),T.push(b.emissiveMapUv),T.push(b.metalnessMapUv),T.push(b.roughnessMapUv),T.push(b.anisotropyMapUv),T.push(b.clearcoatMapUv),T.push(b.clearcoatNormalMapUv),T.push(b.clearcoatRoughnessMapUv),T.push(b.iridescenceMapUv),T.push(b.iridescenceThicknessMapUv),T.push(b.sheenColorMapUv),T.push(b.sheenRoughnessMapUv),T.push(b.specularMapUv),T.push(b.specularColorMapUv),T.push(b.specularIntensityMapUv),T.push(b.transmissionMapUv),T.push(b.thicknessMapUv),T.push(b.combine),T.push(b.fogExp2),T.push(b.sizeAttenuation),T.push(b.morphTargetsCount),T.push(b.morphAttributeCount),T.push(b.numDirLights),T.push(b.numPointLights),T.push(b.numSpotLights),T.push(b.numSpotLightMaps),T.push(b.numHemiLights),T.push(b.numRectAreaLights),T.push(b.numDirLightShadows),T.push(b.numPointLightShadows),T.push(b.numSpotLightShadows),T.push(b.numSpotLightShadowsWithMaps),T.push(b.numLightProbes),T.push(b.shadowMapType),T.push(b.toneMapping),T.push(b.numClippingPlanes),T.push(b.numClipIntersection),T.push(b.depthPacking)}function v(T,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),T.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reverseDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),T.push(a.mask)}function _(T){let b=g[T.type],B;if(b){let q=Ln[b];B=ks.clone(q.uniforms)}else B=T.uniforms;return B}function z(T,b){let B;for(let q=0,K=h.length;q<K;q++){let D=h[q];if(D.cacheKey===b){B=D,++B.usedTimes;break}}return B===void 0&&(B=new Jx(i,b,T,r),h.push(B)),B}function P(T){if(--T.usedTimes===0){let b=h.indexOf(T);h[b]=h[h.length-1],h.pop(),T.destroy()}}function N(T){l.remove(T)}function F(){l.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:_,acquireProgram:z,releaseProgram:P,releaseShaderCache:N,programs:h,dispose:F}}function jx(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Qx(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Yu(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Zu(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u,d,p,g,x,m){let f=i[t];return f===void 0?(f={id:u.id,object:u,geometry:d,material:p,groupOrder:g,renderOrder:u.renderOrder,z:x,group:m},i[t]=f):(f.id=u.id,f.object=u,f.geometry=d,f.material=p,f.groupOrder=g,f.renderOrder=u.renderOrder,f.z=x,f.group=m),t++,f}function a(u,d,p,g,x,m){let f=o(u,d,p,g,x,m);p.transmission>0?n.push(f):p.transparent===!0?s.push(f):e.push(f)}function l(u,d,p,g,x,m){let f=o(u,d,p,g,x,m);p.transmission>0?n.unshift(f):p.transparent===!0?s.unshift(f):e.unshift(f)}function c(u,d){e.length>1&&e.sort(u||Qx),n.length>1&&n.sort(d||Yu),s.length>1&&s.sort(d||Yu)}function h(){for(let u=t,d=i.length;u<d;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function t_(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Zu,i.set(n,[o])):s>=r.length?(o=new Zu,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function e_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new H,color:new Ht};break;case"SpotLight":e={position:new H,direction:new H,color:new Ht,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new H,color:new Ht,distance:0,decay:0};break;case"HemisphereLight":e={direction:new H,skyColor:new Ht,groundColor:new Ht};break;case"RectAreaLight":e={color:new Ht,position:new H,halfWidth:new H,halfHeight:new H};break}return i[t.id]=e,e}}}function n_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var i_=0;function s_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function r_(i){let t=new e_,e=n_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new H);let s=new H,r=new de,o=new de;function a(c){let h=0,u=0,d=0;for(let T=0;T<9;T++)n.probe[T].set(0,0,0);let p=0,g=0,x=0,m=0,f=0,A=0,v=0,_=0,z=0,P=0,N=0;c.sort(s_);for(let T=0,b=c.length;T<b;T++){let B=c[T],q=B.color,K=B.intensity,D=B.distance,W=B.shadow&&B.shadow.map?B.shadow.map.texture:null;if(B.isAmbientLight)h+=q.r*K,u+=q.g*K,d+=q.b*K;else if(B.isLightProbe){for(let k=0;k<9;k++)n.probe[k].addScaledVector(B.sh.coefficients[k],K);N++}else if(B.isDirectionalLight){let k=t.get(B);if(k.color.copy(B.color).multiplyScalar(B.intensity),B.castShadow){let G=B.shadow,L=e.get(B);L.shadowIntensity=G.intensity,L.shadowBias=G.bias,L.shadowNormalBias=G.normalBias,L.shadowRadius=G.radius,L.shadowMapSize=G.mapSize,n.directionalShadow[p]=L,n.directionalShadowMap[p]=W,n.directionalShadowMatrix[p]=B.shadow.matrix,A++}n.directional[p]=k,p++}else if(B.isSpotLight){let k=t.get(B);k.position.setFromMatrixPosition(B.matrixWorld),k.color.copy(q).multiplyScalar(K),k.distance=D,k.coneCos=Math.cos(B.angle),k.penumbraCos=Math.cos(B.angle*(1-B.penumbra)),k.decay=B.decay,n.spot[x]=k;let G=B.shadow;if(B.map&&(n.spotLightMap[z]=B.map,z++,G.updateMatrices(B),B.castShadow&&P++),n.spotLightMatrix[x]=G.matrix,B.castShadow){let L=e.get(B);L.shadowIntensity=G.intensity,L.shadowBias=G.bias,L.shadowNormalBias=G.normalBias,L.shadowRadius=G.radius,L.shadowMapSize=G.mapSize,n.spotShadow[x]=L,n.spotShadowMap[x]=W,_++}x++}else if(B.isRectAreaLight){let k=t.get(B);k.color.copy(q).multiplyScalar(K),k.halfWidth.set(B.width*.5,0,0),k.halfHeight.set(0,B.height*.5,0),n.rectArea[m]=k,m++}else if(B.isPointLight){let k=t.get(B);if(k.color.copy(B.color).multiplyScalar(B.intensity),k.distance=B.distance,k.decay=B.decay,B.castShadow){let G=B.shadow,L=e.get(B);L.shadowIntensity=G.intensity,L.shadowBias=G.bias,L.shadowNormalBias=G.normalBias,L.shadowRadius=G.radius,L.shadowMapSize=G.mapSize,L.shadowCameraNear=G.camera.near,L.shadowCameraFar=G.camera.far,n.pointShadow[g]=L,n.pointShadowMap[g]=W,n.pointShadowMatrix[g]=B.shadow.matrix,v++}n.point[g]=k,g++}else if(B.isHemisphereLight){let k=t.get(B);k.skyColor.copy(B.color).multiplyScalar(K),k.groundColor.copy(B.groundColor).multiplyScalar(K),n.hemi[f]=k,f++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Et.LTC_FLOAT_1,n.rectAreaLTC2=Et.LTC_FLOAT_2):(n.rectAreaLTC1=Et.LTC_HALF_1,n.rectAreaLTC2=Et.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let F=n.hash;(F.directionalLength!==p||F.pointLength!==g||F.spotLength!==x||F.rectAreaLength!==m||F.hemiLength!==f||F.numDirectionalShadows!==A||F.numPointShadows!==v||F.numSpotShadows!==_||F.numSpotMaps!==z||F.numLightProbes!==N)&&(n.directional.length=p,n.spot.length=x,n.rectArea.length=m,n.point.length=g,n.hemi.length=f,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=A,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=_+z-P,n.spotLightMap.length=z,n.numSpotLightShadowsWithMaps=P,n.numLightProbes=N,F.directionalLength=p,F.pointLength=g,F.spotLength=x,F.rectAreaLength=m,F.hemiLength=f,F.numDirectionalShadows=A,F.numPointShadows=v,F.numSpotShadows=_,F.numSpotMaps=z,F.numLightProbes=N,n.version=i_++)}function l(c,h){let u=0,d=0,p=0,g=0,x=0,m=h.matrixWorldInverse;for(let f=0,A=c.length;f<A;f++){let v=c[f];if(v.isDirectionalLight){let _=n.directional[u];_.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),u++}else if(v.isSpotLight){let _=n.spot[p];_.position.setFromMatrixPosition(v.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),p++}else if(v.isRectAreaLight){let _=n.rectArea[g];_.position.setFromMatrixPosition(v.matrixWorld),_.position.applyMatrix4(m),o.identity(),r.copy(v.matrixWorld),r.premultiply(m),o.extractRotation(r),_.halfWidth.set(v.width*.5,0,0),_.halfHeight.set(0,v.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),g++}else if(v.isPointLight){let _=n.point[d];_.position.setFromMatrixPosition(v.matrixWorld),_.position.applyMatrix4(m),d++}else if(v.isHemisphereLight){let _=n.hemi[x];_.direction.setFromMatrixPosition(v.matrixWorld),_.direction.transformDirection(m),x++}}}return{setup:a,setupView:l,state:n}}function Ju(i){let t=new r_(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function o_(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Ju(i),t.set(s,[a])):r>=o.length?(a=new Ju(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var yc=class extends Mi{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=pp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Mc=class extends Mi{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},a_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,l_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function c_(i,t,e){let n=new Ar,s=new ct,r=new ct,o=new fe,a=new yc({depthPacking:mp}),l=new Mc,c={},h=e.maxTextureSize,u={[Bn]:ze,[ze]:Bn,[Je]:Je},d=new _e({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ct},radius:{value:4}},vertexShader:a_,fragmentShader:l_}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let g=new Se;g.setAttribute("position",new be(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new se(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ua;let f=this.type;this.render=function(P,N,F){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||P.length===0)return;let T=i.getRenderTarget(),b=i.getActiveCubeFace(),B=i.getActiveMipmapLevel(),q=i.state;q.setBlending(Fn),q.buffers.color.setClear(1,1,1,1),q.buffers.depth.setTest(!0),q.setScissorTest(!1);let K=f!==Qn&&this.type===Qn,D=f===Qn&&this.type!==Qn;for(let W=0,k=P.length;W<k;W++){let G=P[W],L=G.shadow;if(L===void 0){console.warn("THREE.WebGLShadowMap:",G,"has no shadow.");continue}if(L.autoUpdate===!1&&L.needsUpdate===!1)continue;s.copy(L.mapSize);let Q=L.getFrameExtents();if(s.multiply(Q),r.copy(L.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Q.x),s.x=r.x*Q.x,L.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Q.y),s.y=r.y*Q.y,L.mapSize.y=r.y)),L.map===null||K===!0||D===!0){let mt=this.type!==Qn?{minFilter:ln,magFilter:ln}:{};L.map!==null&&L.map.dispose(),L.map=new ke(s.x,s.y,mt),L.map.texture.name=G.name+".shadowMap",L.camera.updateProjectionMatrix()}i.setRenderTarget(L.map),i.clear();let rt=L.getViewportCount();for(let mt=0;mt<rt;mt++){let vt=L.getViewport(mt);o.set(r.x*vt.x,r.y*vt.y,r.x*vt.z,r.y*vt.w),q.viewport(o),L.updateMatrices(G,mt),n=L.getFrustum(),_(N,F,L.camera,G,this.type)}L.isPointLightShadow!==!0&&this.type===Qn&&A(L,F),L.needsUpdate=!1}f=this.type,m.needsUpdate=!1,i.setRenderTarget(T,b,B)};function A(P,N){let F=t.update(x);d.defines.VSM_SAMPLES!==P.blurSamples&&(d.defines.VSM_SAMPLES=P.blurSamples,p.defines.VSM_SAMPLES=P.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),P.mapPass===null&&(P.mapPass=new ke(s.x,s.y)),d.uniforms.shadow_pass.value=P.map.texture,d.uniforms.resolution.value=P.mapSize,d.uniforms.radius.value=P.radius,i.setRenderTarget(P.mapPass),i.clear(),i.renderBufferDirect(N,null,F,d,x,null),p.uniforms.shadow_pass.value=P.mapPass.texture,p.uniforms.resolution.value=P.mapSize,p.uniforms.radius.value=P.radius,i.setRenderTarget(P.map),i.clear(),i.renderBufferDirect(N,null,F,p,x,null)}function v(P,N,F,T){let b=null,B=F.isPointLight===!0?P.customDistanceMaterial:P.customDepthMaterial;if(B!==void 0)b=B;else if(b=F.isPointLight===!0?l:a,i.localClippingEnabled&&N.clipShadows===!0&&Array.isArray(N.clippingPlanes)&&N.clippingPlanes.length!==0||N.displacementMap&&N.displacementScale!==0||N.alphaMap&&N.alphaTest>0||N.map&&N.alphaTest>0){let q=b.uuid,K=N.uuid,D=c[q];D===void 0&&(D={},c[q]=D);let W=D[K];W===void 0&&(W=b.clone(),D[K]=W,N.addEventListener("dispose",z)),b=W}if(b.visible=N.visible,b.wireframe=N.wireframe,T===Qn?b.side=N.shadowSide!==null?N.shadowSide:N.side:b.side=N.shadowSide!==null?N.shadowSide:u[N.side],b.alphaMap=N.alphaMap,b.alphaTest=N.alphaTest,b.map=N.map,b.clipShadows=N.clipShadows,b.clippingPlanes=N.clippingPlanes,b.clipIntersection=N.clipIntersection,b.displacementMap=N.displacementMap,b.displacementScale=N.displacementScale,b.displacementBias=N.displacementBias,b.wireframeLinewidth=N.wireframeLinewidth,b.linewidth=N.linewidth,F.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let q=i.properties.get(b);q.light=F}return b}function _(P,N,F,T,b){if(P.visible===!1)return;if(P.layers.test(N.layers)&&(P.isMesh||P.isLine||P.isPoints)&&(P.castShadow||P.receiveShadow&&b===Qn)&&(!P.frustumCulled||n.intersectsObject(P))){P.modelViewMatrix.multiplyMatrices(F.matrixWorldInverse,P.matrixWorld);let K=t.update(P),D=P.material;if(Array.isArray(D)){let W=K.groups;for(let k=0,G=W.length;k<G;k++){let L=W[k],Q=D[L.materialIndex];if(Q&&Q.visible){let rt=v(P,Q,T,b);P.onBeforeShadow(i,P,N,F,K,rt,L),i.renderBufferDirect(F,null,K,rt,P,L),P.onAfterShadow(i,P,N,F,K,rt,L)}}}else if(D.visible){let W=v(P,D,T,b);P.onBeforeShadow(i,P,N,F,K,W,null),i.renderBufferDirect(F,null,K,W,P,null),P.onAfterShadow(i,P,N,F,K,W,null)}}let q=P.children;for(let K=0,D=q.length;K<D;K++)_(q[K],N,F,T,b)}function z(P){P.target.removeEventListener("dispose",z);for(let F in c){let T=c[F],b=P.target.uuid;b in T&&(T[b].dispose(),delete T[b])}}}var h_={[El]:Tl,[Al]:Il,[Rl]:Pl,[Is]:Cl,[Tl]:El,[Il]:Al,[Pl]:Rl,[Cl]:Is};function u_(i,t){function e(){let Y=!1,Tt=new fe,ut=null,_t=new fe(0,0,0,0);return{setMask:function(Pt){ut!==Pt&&!Y&&(i.colorMask(Pt,Pt,Pt,Pt),ut=Pt)},setLocked:function(Pt){Y=Pt},setClear:function(Pt,Ct,Zt,we,We){We===!0&&(Pt*=we,Ct*=we,Zt*=we),Tt.set(Pt,Ct,Zt,we),_t.equals(Tt)===!1&&(i.clearColor(Pt,Ct,Zt,we),_t.copy(Tt))},reset:function(){Y=!1,ut=null,_t.set(-1,0,0,0)}}}function n(){let Y=!1,Tt=!1,ut=null,_t=null,Pt=null;return{setReversed:function(Ct){if(Tt!==Ct){let Zt=t.get("EXT_clip_control");Tt?Zt.clipControlEXT(Zt.LOWER_LEFT_EXT,Zt.ZERO_TO_ONE_EXT):Zt.clipControlEXT(Zt.LOWER_LEFT_EXT,Zt.NEGATIVE_ONE_TO_ONE_EXT);let we=Pt;Pt=null,this.setClear(we)}Tt=Ct},getReversed:function(){return Tt},setTest:function(Ct){Ct?y(i.DEPTH_TEST):V(i.DEPTH_TEST)},setMask:function(Ct){ut!==Ct&&!Y&&(i.depthMask(Ct),ut=Ct)},setFunc:function(Ct){if(Tt&&(Ct=h_[Ct]),_t!==Ct){switch(Ct){case El:i.depthFunc(i.NEVER);break;case Tl:i.depthFunc(i.ALWAYS);break;case Al:i.depthFunc(i.LESS);break;case Is:i.depthFunc(i.LEQUAL);break;case Rl:i.depthFunc(i.EQUAL);break;case Cl:i.depthFunc(i.GEQUAL);break;case Il:i.depthFunc(i.GREATER);break;case Pl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}_t=Ct}},setLocked:function(Ct){Y=Ct},setClear:function(Ct){Pt!==Ct&&(Tt&&(Ct=1-Ct),i.clearDepth(Ct),Pt=Ct)},reset:function(){Y=!1,ut=null,_t=null,Pt=null,Tt=!1}}}function s(){let Y=!1,Tt=null,ut=null,_t=null,Pt=null,Ct=null,Zt=null,we=null,We=null;return{setTest:function(he){Y||(he?y(i.STENCIL_TEST):V(i.STENCIL_TEST))},setMask:function(he){Tt!==he&&!Y&&(i.stencilMask(he),Tt=he)},setFunc:function(he,xn,Xn){(ut!==he||_t!==xn||Pt!==Xn)&&(i.stencilFunc(he,xn,Xn),ut=he,_t=xn,Pt=Xn)},setOp:function(he,xn,Xn){(Ct!==he||Zt!==xn||we!==Xn)&&(i.stencilOp(he,xn,Xn),Ct=he,Zt=xn,we=Xn)},setLocked:function(he){Y=he},setClear:function(he){We!==he&&(i.clearStencil(he),We=he)},reset:function(){Y=!1,Tt=null,ut=null,_t=null,Pt=null,Ct=null,Zt=null,we=null,We=null}}}let r=new e,o=new n,a=new s,l=new WeakMap,c=new WeakMap,h={},u={},d=new WeakMap,p=[],g=null,x=!1,m=null,f=null,A=null,v=null,_=null,z=null,P=null,N=new Ht(0,0,0),F=0,T=!1,b=null,B=null,q=null,K=null,D=null,W=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,G=0,L=i.getParameter(i.VERSION);L.indexOf("WebGL")!==-1?(G=parseFloat(/^WebGL (\d)/.exec(L)[1]),k=G>=1):L.indexOf("OpenGL ES")!==-1&&(G=parseFloat(/^OpenGL ES (\d)/.exec(L)[1]),k=G>=2);let Q=null,rt={},mt=i.getParameter(i.SCISSOR_BOX),vt=i.getParameter(i.VIEWPORT),St=new fe().fromArray(mt),I=new fe().fromArray(vt);function E(Y,Tt,ut,_t){let Pt=new Uint8Array(4),Ct=i.createTexture();i.bindTexture(Y,Ct),i.texParameteri(Y,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(Y,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Zt=0;Zt<ut;Zt++)Y===i.TEXTURE_3D||Y===i.TEXTURE_2D_ARRAY?i.texImage3D(Tt,0,i.RGBA,1,1,_t,0,i.RGBA,i.UNSIGNED_BYTE,Pt):i.texImage2D(Tt+Zt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Pt);return Ct}let w={};w[i.TEXTURE_2D]=E(i.TEXTURE_2D,i.TEXTURE_2D,1),w[i.TEXTURE_CUBE_MAP]=E(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),w[i.TEXTURE_2D_ARRAY]=E(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),w[i.TEXTURE_3D]=E(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),y(i.DEPTH_TEST),o.setFunc(Is),nt(!1),dt(jh),y(i.CULL_FACE),S(Fn);function y(Y){h[Y]!==!0&&(i.enable(Y),h[Y]=!0)}function V(Y){h[Y]!==!1&&(i.disable(Y),h[Y]=!1)}function it(Y,Tt){return u[Y]!==Tt?(i.bindFramebuffer(Y,Tt),u[Y]=Tt,Y===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Tt),Y===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Tt),!0):!1}function X(Y,Tt){let ut=p,_t=!1;if(Y){ut=d.get(Tt),ut===void 0&&(ut=[],d.set(Tt,ut));let Pt=Y.textures;if(ut.length!==Pt.length||ut[0]!==i.COLOR_ATTACHMENT0){for(let Ct=0,Zt=Pt.length;Ct<Zt;Ct++)ut[Ct]=i.COLOR_ATTACHMENT0+Ct;ut.length=Pt.length,_t=!0}}else ut[0]!==i.BACK&&(ut[0]=i.BACK,_t=!0);_t&&i.drawBuffers(ut)}function ht(Y){return g!==Y?(i.useProgram(Y),g=Y,!0):!1}let Z={[qi]:i.FUNC_ADD,[Hd]:i.FUNC_SUBTRACT,[Vd]:i.FUNC_REVERSE_SUBTRACT};Z[Gd]=i.MIN,Z[Wd]=i.MAX;let et={[Xd]:i.ZERO,[qd]:i.ONE,[Yd]:i.SRC_COLOR,[Sl]:i.SRC_ALPHA,[Qd]:i.SRC_ALPHA_SATURATE,[Kd]:i.DST_COLOR,[Jd]:i.DST_ALPHA,[Zd]:i.ONE_MINUS_SRC_COLOR,[wl]:i.ONE_MINUS_SRC_ALPHA,[jd]:i.ONE_MINUS_DST_COLOR,[$d]:i.ONE_MINUS_DST_ALPHA,[tp]:i.CONSTANT_COLOR,[ep]:i.ONE_MINUS_CONSTANT_COLOR,[np]:i.CONSTANT_ALPHA,[ip]:i.ONE_MINUS_CONSTANT_ALPHA};function S(Y,Tt,ut,_t,Pt,Ct,Zt,we,We,he){if(Y===Fn){x===!0&&(V(i.BLEND),x=!1);return}if(x===!1&&(y(i.BLEND),x=!0),Y!==kd){if(Y!==m||he!==T){if((f!==qi||_!==qi)&&(i.blendEquation(i.FUNC_ADD),f=qi,_=qi),he)switch(Y){case Ts:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ni:i.blendFunc(i.ONE,i.ONE);break;case Qh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case tu:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",Y);break}else switch(Y){case Ts:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ni:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Qh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case tu:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",Y);break}A=null,v=null,z=null,P=null,N.set(0,0,0),F=0,m=Y,T=he}return}Pt=Pt||Tt,Ct=Ct||ut,Zt=Zt||_t,(Tt!==f||Pt!==_)&&(i.blendEquationSeparate(Z[Tt],Z[Pt]),f=Tt,_=Pt),(ut!==A||_t!==v||Ct!==z||Zt!==P)&&(i.blendFuncSeparate(et[ut],et[_t],et[Ct],et[Zt]),A=ut,v=_t,z=Ct,P=Zt),(we.equals(N)===!1||We!==F)&&(i.blendColor(we.r,we.g,we.b,We),N.copy(we),F=We),m=Y,T=!1}function st(Y,Tt){Y.side===Je?V(i.CULL_FACE):y(i.CULL_FACE);let ut=Y.side===ze;Tt&&(ut=!ut),nt(ut),Y.blending===Ts&&Y.transparent===!1?S(Fn):S(Y.blending,Y.blendEquation,Y.blendSrc,Y.blendDst,Y.blendEquationAlpha,Y.blendSrcAlpha,Y.blendDstAlpha,Y.blendColor,Y.blendAlpha,Y.premultipliedAlpha),o.setFunc(Y.depthFunc),o.setTest(Y.depthTest),o.setMask(Y.depthWrite),r.setMask(Y.colorWrite);let _t=Y.stencilWrite;a.setTest(_t),_t&&(a.setMask(Y.stencilWriteMask),a.setFunc(Y.stencilFunc,Y.stencilRef,Y.stencilFuncMask),a.setOp(Y.stencilFail,Y.stencilZFail,Y.stencilZPass)),U(Y.polygonOffset,Y.polygonOffsetFactor,Y.polygonOffsetUnits),Y.alphaToCoverage===!0?y(i.SAMPLE_ALPHA_TO_COVERAGE):V(i.SAMPLE_ALPHA_TO_COVERAGE)}function nt(Y){b!==Y&&(Y?i.frontFace(i.CW):i.frontFace(i.CCW),b=Y)}function dt(Y){Y!==Bd?(y(i.CULL_FACE),Y!==B&&(Y===jh?i.cullFace(i.BACK):Y===zd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):V(i.CULL_FACE),B=Y}function O(Y){Y!==q&&(k&&i.lineWidth(Y),q=Y)}function U(Y,Tt,ut){Y?(y(i.POLYGON_OFFSET_FILL),(K!==Tt||D!==ut)&&(i.polygonOffset(Tt,ut),K=Tt,D=ut)):V(i.POLYGON_OFFSET_FILL)}function ft(Y){Y?y(i.SCISSOR_TEST):V(i.SCISSOR_TEST)}function C(Y){Y===void 0&&(Y=i.TEXTURE0+W-1),Q!==Y&&(i.activeTexture(Y),Q=Y)}function M(Y,Tt,ut){ut===void 0&&(Q===null?ut=i.TEXTURE0+W-1:ut=Q);let _t=rt[ut];_t===void 0&&(_t={type:void 0,texture:void 0},rt[ut]=_t),(_t.type!==Y||_t.texture!==Tt)&&(Q!==ut&&(i.activeTexture(ut),Q=ut),i.bindTexture(Y,Tt||w[Y]),_t.type=Y,_t.texture=Tt)}function tt(){let Y=rt[Q];Y!==void 0&&Y.type!==void 0&&(i.bindTexture(Y.type,null),Y.type=void 0,Y.texture=void 0)}function lt(){try{i.compressedTexImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function xt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function pt(){try{i.texSubImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Nt(){try{i.texSubImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function wt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Rt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Yt(){try{i.texStorage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function yt(){try{i.texStorage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Lt(){try{i.texImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Vt(){try{i.texImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Wt(Y){St.equals(Y)===!1&&(i.scissor(Y.x,Y.y,Y.z,Y.w),St.copy(Y))}function Ut(Y){I.equals(Y)===!1&&(i.viewport(Y.x,Y.y,Y.z,Y.w),I.copy(Y))}function ee(Y,Tt){let ut=c.get(Tt);ut===void 0&&(ut=new WeakMap,c.set(Tt,ut));let _t=ut.get(Y);_t===void 0&&(_t=i.getUniformBlockIndex(Tt,Y.name),ut.set(Y,_t))}function $t(Y,Tt){let _t=c.get(Tt).get(Y);l.get(Tt)!==_t&&(i.uniformBlockBinding(Tt,_t,Y.__bindingPointIndex),l.set(Tt,_t))}function pe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},Q=null,rt={},u={},d=new WeakMap,p=[],g=null,x=!1,m=null,f=null,A=null,v=null,_=null,z=null,P=null,N=new Ht(0,0,0),F=0,T=!1,b=null,B=null,q=null,K=null,D=null,St.set(0,0,i.canvas.width,i.canvas.height),I.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:y,disable:V,bindFramebuffer:it,drawBuffers:X,useProgram:ht,setBlending:S,setMaterial:st,setFlipSided:nt,setCullFace:dt,setLineWidth:O,setPolygonOffset:U,setScissorTest:ft,activeTexture:C,bindTexture:M,unbindTexture:tt,compressedTexImage2D:lt,compressedTexImage3D:xt,texImage2D:Lt,texImage3D:Vt,updateUBOMapping:ee,uniformBlockBinding:$t,texStorage2D:Yt,texStorage3D:yt,texSubImage2D:pt,texSubImage3D:Nt,compressedTexSubImage2D:wt,compressedTexSubImage3D:Rt,scissor:Wt,viewport:Ut,reset:pe}}function $u(i,t,e,n){let s=f_(n);switch(e){case vf:return i*t;case Mf:return i*t;case bf:return i*t*2;case eh:return i*t/s.components*s.byteLength;case nh:return i*t/s.components*s.byteLength;case Sf:return i*t*2/s.components*s.byteLength;case ih:return i*t*2/s.components*s.byteLength;case yf:return i*t*3/s.components*s.byteLength;case bn:return i*t*4/s.components*s.byteLength;case sh:return i*t*4/s.components*s.byteLength;case Do:case Uo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case No:case Fo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Fl:case Bl:return Math.max(i,16)*Math.max(t,8)/4;case Nl:case Ol:return Math.max(i,8)*Math.max(t,8)/2;case zl:case kl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Hl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Vl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Gl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Wl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Xl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case ql:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Yl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Zl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Jl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case $l:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Kl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case jl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Ql:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case tc:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case ec:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Oo:case nc:case ic:return Math.ceil(i/4)*Math.ceil(t/4)*16;case wf:case sc:return Math.ceil(i/4)*Math.ceil(t/4)*8;case rc:case oc:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function f_(i){switch(i){case ii:case gf:return{byteLength:1,components:1};case Sr:case xf:case cn:return{byteLength:2,components:1};case Qc:case th:return{byteLength:2,components:4};case Ki:case jc:case Nn:return{byteLength:4,components:1};case _f:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function d_(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator=="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ct,h=new WeakMap,u,d=new WeakMap,p=!1;try{p=typeof OffscreenCanvas!="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(C){}function g(C,M){return p?new OffscreenCanvas(C,M):wr("canvas")}function x(C,M,tt){let lt=1,xt=ft(C);if((xt.width>tt||xt.height>tt)&&(lt=tt/Math.max(xt.width,xt.height)),lt<1)if(typeof HTMLImageElement!="undefined"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&C instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&C instanceof ImageBitmap||typeof VideoFrame!="undefined"&&C instanceof VideoFrame){let pt=Math.floor(lt*xt.width),Nt=Math.floor(lt*xt.height);u===void 0&&(u=g(pt,Nt));let wt=M?g(pt,Nt):u;return wt.width=pt,wt.height=Nt,wt.getContext("2d").drawImage(C,0,0,pt,Nt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+xt.width+"x"+xt.height+") to ("+pt+"x"+Nt+")."),wt}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+xt.width+"x"+xt.height+")."),C;return C}function m(C){return C.generateMipmaps}function f(C){i.generateMipmap(C)}function A(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function v(C,M,tt,lt,xt=!1){if(C!==null){if(i[C]!==void 0)return i[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let pt=M;if(M===i.RED&&(tt===i.FLOAT&&(pt=i.R32F),tt===i.HALF_FLOAT&&(pt=i.R16F),tt===i.UNSIGNED_BYTE&&(pt=i.R8)),M===i.RED_INTEGER&&(tt===i.UNSIGNED_BYTE&&(pt=i.R8UI),tt===i.UNSIGNED_SHORT&&(pt=i.R16UI),tt===i.UNSIGNED_INT&&(pt=i.R32UI),tt===i.BYTE&&(pt=i.R8I),tt===i.SHORT&&(pt=i.R16I),tt===i.INT&&(pt=i.R32I)),M===i.RG&&(tt===i.FLOAT&&(pt=i.RG32F),tt===i.HALF_FLOAT&&(pt=i.RG16F),tt===i.UNSIGNED_BYTE&&(pt=i.RG8)),M===i.RG_INTEGER&&(tt===i.UNSIGNED_BYTE&&(pt=i.RG8UI),tt===i.UNSIGNED_SHORT&&(pt=i.RG16UI),tt===i.UNSIGNED_INT&&(pt=i.RG32UI),tt===i.BYTE&&(pt=i.RG8I),tt===i.SHORT&&(pt=i.RG16I),tt===i.INT&&(pt=i.RG32I)),M===i.RGB_INTEGER&&(tt===i.UNSIGNED_BYTE&&(pt=i.RGB8UI),tt===i.UNSIGNED_SHORT&&(pt=i.RGB16UI),tt===i.UNSIGNED_INT&&(pt=i.RGB32UI),tt===i.BYTE&&(pt=i.RGB8I),tt===i.SHORT&&(pt=i.RGB16I),tt===i.INT&&(pt=i.RGB32I)),M===i.RGBA_INTEGER&&(tt===i.UNSIGNED_BYTE&&(pt=i.RGBA8UI),tt===i.UNSIGNED_SHORT&&(pt=i.RGBA16UI),tt===i.UNSIGNED_INT&&(pt=i.RGBA32UI),tt===i.BYTE&&(pt=i.RGBA8I),tt===i.SHORT&&(pt=i.RGBA16I),tt===i.INT&&(pt=i.RGBA32I)),M===i.RGB&&tt===i.UNSIGNED_INT_5_9_9_9_REV&&(pt=i.RGB9_E5),M===i.RGBA){let Nt=xt?da:ie.getTransfer(lt);tt===i.FLOAT&&(pt=i.RGBA32F),tt===i.HALF_FLOAT&&(pt=i.RGBA16F),tt===i.UNSIGNED_BYTE&&(pt=Nt===ue?i.SRGB8_ALPHA8:i.RGBA8),tt===i.UNSIGNED_SHORT_4_4_4_4&&(pt=i.RGBA4),tt===i.UNSIGNED_SHORT_5_5_5_1&&(pt=i.RGB5_A1)}return(pt===i.R16F||pt===i.R32F||pt===i.RG16F||pt===i.RG32F||pt===i.RGBA16F||pt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),pt}function _(C,M){let tt;return C?M===null||M===Ki||M===Ds?tt=i.DEPTH24_STENCIL8:M===Nn?tt=i.DEPTH32F_STENCIL8:M===Sr&&(tt=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Ki||M===Ds?tt=i.DEPTH_COMPONENT24:M===Nn?tt=i.DEPTH_COMPONENT32F:M===Sr&&(tt=i.DEPTH_COMPONENT16),tt}function z(C,M){return m(C)===!0||C.isFramebufferTexture&&C.minFilter!==ln&&C.minFilter!==Un?Math.log2(Math.max(M.width,M.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?M.mipmaps.length:1}function P(C){let M=C.target;M.removeEventListener("dispose",P),F(M),M.isVideoTexture&&h.delete(M)}function N(C){let M=C.target;M.removeEventListener("dispose",N),b(M)}function F(C){let M=n.get(C);if(M.__webglInit===void 0)return;let tt=C.source,lt=d.get(tt);if(lt){let xt=lt[M.__cacheKey];xt.usedTimes--,xt.usedTimes===0&&T(C),Object.keys(lt).length===0&&d.delete(tt)}n.remove(C)}function T(C){let M=n.get(C);i.deleteTexture(M.__webglTexture);let tt=C.source,lt=d.get(tt);delete lt[M.__cacheKey],o.memory.textures--}function b(C){let M=n.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),n.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let lt=0;lt<6;lt++){if(Array.isArray(M.__webglFramebuffer[lt]))for(let xt=0;xt<M.__webglFramebuffer[lt].length;xt++)i.deleteFramebuffer(M.__webglFramebuffer[lt][xt]);else i.deleteFramebuffer(M.__webglFramebuffer[lt]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[lt])}else{if(Array.isArray(M.__webglFramebuffer))for(let lt=0;lt<M.__webglFramebuffer.length;lt++)i.deleteFramebuffer(M.__webglFramebuffer[lt]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let lt=0;lt<M.__webglColorRenderbuffer.length;lt++)M.__webglColorRenderbuffer[lt]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[lt]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let tt=C.textures;for(let lt=0,xt=tt.length;lt<xt;lt++){let pt=n.get(tt[lt]);pt.__webglTexture&&(i.deleteTexture(pt.__webglTexture),o.memory.textures--),n.remove(tt[lt])}n.remove(C)}let B=0;function q(){B=0}function K(){let C=B;return C>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+s.maxTextures),B+=1,C}function D(C){let M=[];return M.push(C.wrapS),M.push(C.wrapT),M.push(C.wrapR||0),M.push(C.magFilter),M.push(C.minFilter),M.push(C.anisotropy),M.push(C.internalFormat),M.push(C.format),M.push(C.type),M.push(C.generateMipmaps),M.push(C.premultiplyAlpha),M.push(C.flipY),M.push(C.unpackAlignment),M.push(C.colorSpace),M.join()}function W(C,M){let tt=n.get(C);if(C.isVideoTexture&&O(C),C.isRenderTargetTexture===!1&&C.version>0&&tt.__version!==C.version){let lt=C.image;if(lt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(lt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{I(tt,C,M);return}}e.bindTexture(i.TEXTURE_2D,tt.__webglTexture,i.TEXTURE0+M)}function k(C,M){let tt=n.get(C);if(C.version>0&&tt.__version!==C.version){I(tt,C,M);return}e.bindTexture(i.TEXTURE_2D_ARRAY,tt.__webglTexture,i.TEXTURE0+M)}function G(C,M){let tt=n.get(C);if(C.version>0&&tt.__version!==C.version){I(tt,C,M);return}e.bindTexture(i.TEXTURE_3D,tt.__webglTexture,i.TEXTURE0+M)}function L(C,M){let tt=n.get(C);if(C.version>0&&tt.__version!==C.version){E(tt,C,M);return}e.bindTexture(i.TEXTURE_CUBE_MAP,tt.__webglTexture,i.TEXTURE0+M)}let Q={[br]:i.REPEAT,[Ji]:i.CLAMP_TO_EDGE,[Ul]:i.MIRRORED_REPEAT},rt={[ln]:i.NEAREST,[dp]:i.NEAREST_MIPMAP_NEAREST,[so]:i.NEAREST_MIPMAP_LINEAR,[Un]:i.LINEAR,[Va]:i.LINEAR_MIPMAP_NEAREST,[$i]:i.LINEAR_MIPMAP_LINEAR},mt={[xp]:i.NEVER,[Sp]:i.ALWAYS,[_p]:i.LESS,[Tf]:i.LEQUAL,[vp]:i.EQUAL,[bp]:i.GEQUAL,[yp]:i.GREATER,[Mp]:i.NOTEQUAL};function vt(C,M){if(M.type===Nn&&t.has("OES_texture_float_linear")===!1&&(M.magFilter===Un||M.magFilter===Va||M.magFilter===so||M.magFilter===$i||M.minFilter===Un||M.minFilter===Va||M.minFilter===so||M.minFilter===$i)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(C,i.TEXTURE_WRAP_S,Q[M.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,Q[M.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,Q[M.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,rt[M.magFilter]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,rt[M.minFilter]),M.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,mt[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===ln||M.minFilter!==so&&M.minFilter!==$i||M.type===Nn&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let tt=t.get("EXT_texture_filter_anisotropic");i.texParameterf(C,tt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function St(C,M){let tt=!1;C.__webglInit===void 0&&(C.__webglInit=!0,M.addEventListener("dispose",P));let lt=M.source,xt=d.get(lt);xt===void 0&&(xt={},d.set(lt,xt));let pt=D(M);if(pt!==C.__cacheKey){xt[pt]===void 0&&(xt[pt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,tt=!0),xt[pt].usedTimes++;let Nt=xt[C.__cacheKey];Nt!==void 0&&(xt[C.__cacheKey].usedTimes--,Nt.usedTimes===0&&T(M)),C.__cacheKey=pt,C.__webglTexture=xt[pt].texture}return tt}function I(C,M,tt){let lt=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(lt=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(lt=i.TEXTURE_3D);let xt=St(C,M),pt=M.source;e.bindTexture(lt,C.__webglTexture,i.TEXTURE0+tt);let Nt=n.get(pt);if(pt.version!==Nt.__version||xt===!0){e.activeTexture(i.TEXTURE0+tt);let wt=ie.getPrimaries(ie.workingColorSpace),Rt=M.colorSpace===Dn?null:ie.getPrimaries(M.colorSpace),Yt=M.colorSpace===Dn||wt===Rt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Yt);let yt=x(M.image,!1,s.maxTextureSize);yt=U(M,yt);let Lt=r.convert(M.format,M.colorSpace),Vt=r.convert(M.type),Wt=v(M.internalFormat,Lt,Vt,M.colorSpace,M.isVideoTexture);vt(lt,M);let Ut,ee=M.mipmaps,$t=M.isVideoTexture!==!0,pe=Nt.__version===void 0||xt===!0,Y=pt.dataReady,Tt=z(M,yt);if(M.isDepthTexture)Wt=_(M.format===Us,M.type),pe&&($t?e.texStorage2D(i.TEXTURE_2D,1,Wt,yt.width,yt.height):e.texImage2D(i.TEXTURE_2D,0,Wt,yt.width,yt.height,0,Lt,Vt,null));else if(M.isDataTexture)if(ee.length>0){$t&&pe&&e.texStorage2D(i.TEXTURE_2D,Tt,Wt,ee[0].width,ee[0].height);for(let ut=0,_t=ee.length;ut<_t;ut++)Ut=ee[ut],$t?Y&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,Ut.width,Ut.height,Lt,Vt,Ut.data):e.texImage2D(i.TEXTURE_2D,ut,Wt,Ut.width,Ut.height,0,Lt,Vt,Ut.data);M.generateMipmaps=!1}else $t?(pe&&e.texStorage2D(i.TEXTURE_2D,Tt,Wt,yt.width,yt.height),Y&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,yt.width,yt.height,Lt,Vt,yt.data)):e.texImage2D(i.TEXTURE_2D,0,Wt,yt.width,yt.height,0,Lt,Vt,yt.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){$t&&pe&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Tt,Wt,ee[0].width,ee[0].height,yt.depth);for(let ut=0,_t=ee.length;ut<_t;ut++)if(Ut=ee[ut],M.format!==bn)if(Lt!==null)if($t){if(Y)if(M.layerUpdates.size>0){let Pt=$u(Ut.width,Ut.height,M.format,M.type);for(let Ct of M.layerUpdates){let Zt=Ut.data.subarray(Ct*Pt/Ut.data.BYTES_PER_ELEMENT,(Ct+1)*Pt/Ut.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,Ct,Ut.width,Ut.height,1,Lt,Zt)}M.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,Ut.width,Ut.height,yt.depth,Lt,Ut.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ut,Wt,Ut.width,Ut.height,yt.depth,0,Ut.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else $t?Y&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,Ut.width,Ut.height,yt.depth,Lt,Vt,Ut.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ut,Wt,Ut.width,Ut.height,yt.depth,0,Lt,Vt,Ut.data)}else{$t&&pe&&e.texStorage2D(i.TEXTURE_2D,Tt,Wt,ee[0].width,ee[0].height);for(let ut=0,_t=ee.length;ut<_t;ut++)Ut=ee[ut],M.format!==bn?Lt!==null?$t?Y&&e.compressedTexSubImage2D(i.TEXTURE_2D,ut,0,0,Ut.width,Ut.height,Lt,Ut.data):e.compressedTexImage2D(i.TEXTURE_2D,ut,Wt,Ut.width,Ut.height,0,Ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):$t?Y&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,Ut.width,Ut.height,Lt,Vt,Ut.data):e.texImage2D(i.TEXTURE_2D,ut,Wt,Ut.width,Ut.height,0,Lt,Vt,Ut.data)}else if(M.isDataArrayTexture)if($t){if(pe&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Tt,Wt,yt.width,yt.height,yt.depth),Y)if(M.layerUpdates.size>0){let ut=$u(yt.width,yt.height,M.format,M.type);for(let _t of M.layerUpdates){let Pt=yt.data.subarray(_t*ut/yt.data.BYTES_PER_ELEMENT,(_t+1)*ut/yt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,_t,yt.width,yt.height,1,Lt,Vt,Pt)}M.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,yt.width,yt.height,yt.depth,Lt,Vt,yt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Wt,yt.width,yt.height,yt.depth,0,Lt,Vt,yt.data);else if(M.isData3DTexture)$t?(pe&&e.texStorage3D(i.TEXTURE_3D,Tt,Wt,yt.width,yt.height,yt.depth),Y&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,yt.width,yt.height,yt.depth,Lt,Vt,yt.data)):e.texImage3D(i.TEXTURE_3D,0,Wt,yt.width,yt.height,yt.depth,0,Lt,Vt,yt.data);else if(M.isFramebufferTexture){if(pe)if($t)e.texStorage2D(i.TEXTURE_2D,Tt,Wt,yt.width,yt.height);else{let ut=yt.width,_t=yt.height;for(let Pt=0;Pt<Tt;Pt++)e.texImage2D(i.TEXTURE_2D,Pt,Wt,ut,_t,0,Lt,Vt,null),ut>>=1,_t>>=1}}else if(ee.length>0){if($t&&pe){let ut=ft(ee[0]);e.texStorage2D(i.TEXTURE_2D,Tt,Wt,ut.width,ut.height)}for(let ut=0,_t=ee.length;ut<_t;ut++)Ut=ee[ut],$t?Y&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,Lt,Vt,Ut):e.texImage2D(i.TEXTURE_2D,ut,Wt,Lt,Vt,Ut);M.generateMipmaps=!1}else if($t){if(pe){let ut=ft(yt);e.texStorage2D(i.TEXTURE_2D,Tt,Wt,ut.width,ut.height)}Y&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Lt,Vt,yt)}else e.texImage2D(i.TEXTURE_2D,0,Wt,Lt,Vt,yt);m(M)&&f(lt),Nt.__version=pt.version,M.onUpdate&&M.onUpdate(M)}C.__version=M.version}function E(C,M,tt){if(M.image.length!==6)return;let lt=St(C,M),xt=M.source;e.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+tt);let pt=n.get(xt);if(xt.version!==pt.__version||lt===!0){e.activeTexture(i.TEXTURE0+tt);let Nt=ie.getPrimaries(ie.workingColorSpace),wt=M.colorSpace===Dn?null:ie.getPrimaries(M.colorSpace),Rt=M.colorSpace===Dn||Nt===wt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Rt);let Yt=M.isCompressedTexture||M.image[0].isCompressedTexture,yt=M.image[0]&&M.image[0].isDataTexture,Lt=[];for(let _t=0;_t<6;_t++)!Yt&&!yt?Lt[_t]=x(M.image[_t],!0,s.maxCubemapSize):Lt[_t]=yt?M.image[_t].image:M.image[_t],Lt[_t]=U(M,Lt[_t]);let Vt=Lt[0],Wt=r.convert(M.format,M.colorSpace),Ut=r.convert(M.type),ee=v(M.internalFormat,Wt,Ut,M.colorSpace),$t=M.isVideoTexture!==!0,pe=pt.__version===void 0||lt===!0,Y=xt.dataReady,Tt=z(M,Vt);vt(i.TEXTURE_CUBE_MAP,M);let ut;if(Yt){$t&&pe&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Tt,ee,Vt.width,Vt.height);for(let _t=0;_t<6;_t++){ut=Lt[_t].mipmaps;for(let Pt=0;Pt<ut.length;Pt++){let Ct=ut[Pt];M.format!==bn?Wt!==null?$t?Y&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Pt,0,0,Ct.width,Ct.height,Wt,Ct.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Pt,ee,Ct.width,Ct.height,0,Ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):$t?Y&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Pt,0,0,Ct.width,Ct.height,Wt,Ut,Ct.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Pt,ee,Ct.width,Ct.height,0,Wt,Ut,Ct.data)}}}else{if(ut=M.mipmaps,$t&&pe){ut.length>0&&Tt++;let _t=ft(Lt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Tt,ee,_t.width,_t.height)}for(let _t=0;_t<6;_t++)if(yt){$t?Y&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,0,0,Lt[_t].width,Lt[_t].height,Wt,Ut,Lt[_t].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,ee,Lt[_t].width,Lt[_t].height,0,Wt,Ut,Lt[_t].data);for(let Pt=0;Pt<ut.length;Pt++){let Zt=ut[Pt].image[_t].image;$t?Y&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Pt+1,0,0,Zt.width,Zt.height,Wt,Ut,Zt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Pt+1,ee,Zt.width,Zt.height,0,Wt,Ut,Zt.data)}}else{$t?Y&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,0,0,Wt,Ut,Lt[_t]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,ee,Wt,Ut,Lt[_t]);for(let Pt=0;Pt<ut.length;Pt++){let Ct=ut[Pt];$t?Y&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Pt+1,0,0,Wt,Ut,Ct.image[_t]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Pt+1,ee,Wt,Ut,Ct.image[_t])}}}m(M)&&f(i.TEXTURE_CUBE_MAP),pt.__version=xt.version,M.onUpdate&&M.onUpdate(M)}C.__version=M.version}function w(C,M,tt,lt,xt,pt){let Nt=r.convert(tt.format,tt.colorSpace),wt=r.convert(tt.type),Rt=v(tt.internalFormat,Nt,wt,tt.colorSpace),Yt=n.get(M),yt=n.get(tt);if(yt.__renderTarget=M,!Yt.__hasExternalTextures){let Lt=Math.max(1,M.width>>pt),Vt=Math.max(1,M.height>>pt);xt===i.TEXTURE_3D||xt===i.TEXTURE_2D_ARRAY?e.texImage3D(xt,pt,Rt,Lt,Vt,M.depth,0,Nt,wt,null):e.texImage2D(xt,pt,Rt,Lt,Vt,0,Nt,wt,null)}e.bindFramebuffer(i.FRAMEBUFFER,C),dt(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,lt,xt,yt.__webglTexture,0,nt(M)):(xt===i.TEXTURE_2D||xt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&xt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,lt,xt,yt.__webglTexture,pt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function y(C,M,tt){if(i.bindRenderbuffer(i.RENDERBUFFER,C),M.depthBuffer){let lt=M.depthTexture,xt=lt&&lt.isDepthTexture?lt.type:null,pt=_(M.stencilBuffer,xt),Nt=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,wt=nt(M);dt(M)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,wt,pt,M.width,M.height):tt?i.renderbufferStorageMultisample(i.RENDERBUFFER,wt,pt,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,pt,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Nt,i.RENDERBUFFER,C)}else{let lt=M.textures;for(let xt=0;xt<lt.length;xt++){let pt=lt[xt],Nt=r.convert(pt.format,pt.colorSpace),wt=r.convert(pt.type),Rt=v(pt.internalFormat,Nt,wt,pt.colorSpace),Yt=nt(M);tt&&dt(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Yt,Rt,M.width,M.height):dt(M)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Yt,Rt,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,Rt,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function V(C,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,C),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let lt=n.get(M.depthTexture);lt.__renderTarget=M,(!lt.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),W(M.depthTexture,0);let xt=lt.__webglTexture,pt=nt(M);if(M.depthTexture.format===As)dt(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,xt,0,pt):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,xt,0);else if(M.depthTexture.format===Us)dt(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,xt,0,pt):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,xt,0);else throw new Error("Unknown depthTexture format")}function it(C){let M=n.get(C),tt=C.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==C.depthTexture){let lt=C.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),lt){let xt=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,lt.removeEventListener("dispose",xt)};lt.addEventListener("dispose",xt),M.__depthDisposeCallback=xt}M.__boundDepthTexture=lt}if(C.depthTexture&&!M.__autoAllocateDepthBuffer){if(tt)throw new Error("target.depthTexture not supported in Cube render targets");V(M.__webglFramebuffer,C)}else if(tt){M.__webglDepthbuffer=[];for(let lt=0;lt<6;lt++)if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[lt]),M.__webglDepthbuffer[lt]===void 0)M.__webglDepthbuffer[lt]=i.createRenderbuffer(),y(M.__webglDepthbuffer[lt],C,!1);else{let xt=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pt=M.__webglDepthbuffer[lt];i.bindRenderbuffer(i.RENDERBUFFER,pt),i.framebufferRenderbuffer(i.FRAMEBUFFER,xt,i.RENDERBUFFER,pt)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),y(M.__webglDepthbuffer,C,!1);else{let lt=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,xt),i.framebufferRenderbuffer(i.FRAMEBUFFER,lt,i.RENDERBUFFER,xt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function X(C,M,tt){let lt=n.get(C);M!==void 0&&w(lt.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),tt!==void 0&&it(C)}function ht(C){let M=C.texture,tt=n.get(C),lt=n.get(M);C.addEventListener("dispose",N);let xt=C.textures,pt=C.isWebGLCubeRenderTarget===!0,Nt=xt.length>1;if(Nt||(lt.__webglTexture===void 0&&(lt.__webglTexture=i.createTexture()),lt.__version=M.version,o.memory.textures++),pt){tt.__webglFramebuffer=[];for(let wt=0;wt<6;wt++)if(M.mipmaps&&M.mipmaps.length>0){tt.__webglFramebuffer[wt]=[];for(let Rt=0;Rt<M.mipmaps.length;Rt++)tt.__webglFramebuffer[wt][Rt]=i.createFramebuffer()}else tt.__webglFramebuffer[wt]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){tt.__webglFramebuffer=[];for(let wt=0;wt<M.mipmaps.length;wt++)tt.__webglFramebuffer[wt]=i.createFramebuffer()}else tt.__webglFramebuffer=i.createFramebuffer();if(Nt)for(let wt=0,Rt=xt.length;wt<Rt;wt++){let Yt=n.get(xt[wt]);Yt.__webglTexture===void 0&&(Yt.__webglTexture=i.createTexture(),o.memory.textures++)}if(C.samples>0&&dt(C)===!1){tt.__webglMultisampledFramebuffer=i.createFramebuffer(),tt.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,tt.__webglMultisampledFramebuffer);for(let wt=0;wt<xt.length;wt++){let Rt=xt[wt];tt.__webglColorRenderbuffer[wt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,tt.__webglColorRenderbuffer[wt]);let Yt=r.convert(Rt.format,Rt.colorSpace),yt=r.convert(Rt.type),Lt=v(Rt.internalFormat,Yt,yt,Rt.colorSpace,C.isXRRenderTarget===!0),Vt=nt(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,Vt,Lt,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.RENDERBUFFER,tt.__webglColorRenderbuffer[wt])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(tt.__webglDepthRenderbuffer=i.createRenderbuffer(),y(tt.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(pt){e.bindTexture(i.TEXTURE_CUBE_MAP,lt.__webglTexture),vt(i.TEXTURE_CUBE_MAP,M);for(let wt=0;wt<6;wt++)if(M.mipmaps&&M.mipmaps.length>0)for(let Rt=0;Rt<M.mipmaps.length;Rt++)w(tt.__webglFramebuffer[wt][Rt],C,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+wt,Rt);else w(tt.__webglFramebuffer[wt],C,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0);m(M)&&f(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Nt){for(let wt=0,Rt=xt.length;wt<Rt;wt++){let Yt=xt[wt],yt=n.get(Yt);e.bindTexture(i.TEXTURE_2D,yt.__webglTexture),vt(i.TEXTURE_2D,Yt),w(tt.__webglFramebuffer,C,Yt,i.COLOR_ATTACHMENT0+wt,i.TEXTURE_2D,0),m(Yt)&&f(i.TEXTURE_2D)}e.unbindTexture()}else{let wt=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(wt=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(wt,lt.__webglTexture),vt(wt,M),M.mipmaps&&M.mipmaps.length>0)for(let Rt=0;Rt<M.mipmaps.length;Rt++)w(tt.__webglFramebuffer[Rt],C,M,i.COLOR_ATTACHMENT0,wt,Rt);else w(tt.__webglFramebuffer,C,M,i.COLOR_ATTACHMENT0,wt,0);m(M)&&f(wt),e.unbindTexture()}C.depthBuffer&&it(C)}function Z(C){let M=C.textures;for(let tt=0,lt=M.length;tt<lt;tt++){let xt=M[tt];if(m(xt)){let pt=A(C),Nt=n.get(xt).__webglTexture;e.bindTexture(pt,Nt),f(pt),e.unbindTexture()}}}let et=[],S=[];function st(C){if(C.samples>0){if(dt(C)===!1){let M=C.textures,tt=C.width,lt=C.height,xt=i.COLOR_BUFFER_BIT,pt=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Nt=n.get(C),wt=M.length>1;if(wt)for(let Rt=0;Rt<M.length;Rt++)e.bindFramebuffer(i.FRAMEBUFFER,Nt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Nt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Nt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Nt.__webglFramebuffer);for(let Rt=0;Rt<M.length;Rt++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(xt|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(xt|=i.STENCIL_BUFFER_BIT)),wt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Nt.__webglColorRenderbuffer[Rt]);let Yt=n.get(M[Rt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Yt,0)}i.blitFramebuffer(0,0,tt,lt,0,0,tt,lt,xt,i.NEAREST),l===!0&&(et.length=0,S.length=0,et.push(i.COLOR_ATTACHMENT0+Rt),C.depthBuffer&&C.resolveDepthBuffer===!1&&(et.push(pt),S.push(pt),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,S)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,et))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),wt)for(let Rt=0;Rt<M.length;Rt++){e.bindFramebuffer(i.FRAMEBUFFER,Nt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.RENDERBUFFER,Nt.__webglColorRenderbuffer[Rt]);let Yt=n.get(M[Rt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Nt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.TEXTURE_2D,Yt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Nt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){let M=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function nt(C){return Math.min(s.maxSamples,C.samples)}function dt(C){let M=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function O(C){let M=o.render.frame;h.get(C)!==M&&(h.set(C,M),C.update())}function U(C,M){let tt=C.colorSpace,lt=C.format,xt=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||tt!==Ti&&tt!==Dn&&(ie.getTransfer(tt)===ue?(lt!==bn||xt!==ii)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",tt)),M}function ft(C){return typeof HTMLImageElement!="undefined"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame!="undefined"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=K,this.resetTextureUnits=q,this.setTexture2D=W,this.setTexture2DArray=k,this.setTexture3D=G,this.setTextureCube=L,this.rebindTextures=X,this.setupRenderTarget=ht,this.updateRenderTargetMipmap=Z,this.updateMultisampleRenderTarget=st,this.setupDepthRenderbuffer=it,this.setupFrameBufferTexture=w,this.useMultisampledRTT=dt}function p_(i,t){function e(n,s=Dn){let r,o=ie.getTransfer(s);if(n===ii)return i.UNSIGNED_BYTE;if(n===Qc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===th)return i.UNSIGNED_SHORT_5_5_5_1;if(n===_f)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===gf)return i.BYTE;if(n===xf)return i.SHORT;if(n===Sr)return i.UNSIGNED_SHORT;if(n===jc)return i.INT;if(n===Ki)return i.UNSIGNED_INT;if(n===Nn)return i.FLOAT;if(n===cn)return i.HALF_FLOAT;if(n===vf)return i.ALPHA;if(n===yf)return i.RGB;if(n===bn)return i.RGBA;if(n===Mf)return i.LUMINANCE;if(n===bf)return i.LUMINANCE_ALPHA;if(n===As)return i.DEPTH_COMPONENT;if(n===Us)return i.DEPTH_STENCIL;if(n===eh)return i.RED;if(n===nh)return i.RED_INTEGER;if(n===Sf)return i.RG;if(n===ih)return i.RG_INTEGER;if(n===sh)return i.RGBA_INTEGER;if(n===Do||n===Uo||n===No||n===Fo)if(o===ue)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Do)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Uo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===No)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Fo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Do)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Uo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===No)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Fo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Nl||n===Fl||n===Ol||n===Bl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Nl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Fl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ol)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Bl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===zl||n===kl||n===Hl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===zl||n===kl)return o===ue?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Hl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Vl||n===Gl||n===Wl||n===Xl||n===ql||n===Yl||n===Zl||n===Jl||n===$l||n===Kl||n===jl||n===Ql||n===tc||n===ec)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Vl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Gl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Wl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Xl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ql)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Yl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Zl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Jl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===$l)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Kl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===jl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ql)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===tc)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ec)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Oo||n===nc||n===ic)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Oo)return o===ue?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===nc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ic)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===wf||n===sc||n===rc||n===oc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Oo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===sc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===rc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===oc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ds?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var bc=class extends Ze{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Ue=class extends Ne{constructor(){super(),this.isGroup=!0,this.type="Group"}},m_={type:"move"},vr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ue,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ue,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ue,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,n),f=this._getHandJoint(c,x);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,g=.005;c.inputState.pinching&&d>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(m_)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Ue;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},g_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,x_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Sc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new tn,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new _e({vertexShader:g_,fragmentShader:x_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new se(new bi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},wc=class extends _i{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,p=null,g=null,x=new Sc,m=e.getContextAttributes(),f=null,A=null,v=[],_=[],z=new ct,P=null,N=new Ze;N.viewport=new fe;let F=new Ze;F.viewport=new fe;let T=[N,F],b=new bc,B=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(I){let E=v[I];return E===void 0&&(E=new vr,v[I]=E),E.getTargetRaySpace()},this.getControllerGrip=function(I){let E=v[I];return E===void 0&&(E=new vr,v[I]=E),E.getGripSpace()},this.getHand=function(I){let E=v[I];return E===void 0&&(E=new vr,v[I]=E),E.getHandSpace()};function K(I){let E=_.indexOf(I.inputSource);if(E===-1)return;let w=v[E];w!==void 0&&(w.update(I.inputSource,I.frame,c||o),w.dispatchEvent({type:I.type,data:I.inputSource}))}function D(){s.removeEventListener("select",K),s.removeEventListener("selectstart",K),s.removeEventListener("selectend",K),s.removeEventListener("squeeze",K),s.removeEventListener("squeezestart",K),s.removeEventListener("squeezeend",K),s.removeEventListener("end",D),s.removeEventListener("inputsourceschange",W);for(let I=0;I<v.length;I++){let E=_[I];E!==null&&(_[I]=null,v[I].disconnect(E))}B=null,q=null,x.reset(),t.setRenderTarget(f),p=null,d=null,u=null,s=null,A=null,St.stop(),n.isPresenting=!1,t.setPixelRatio(P),t.setSize(z.width,z.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(I){r=I,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(I){a=I,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(I){c=I},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(I){if(s=I,s!==null){if(f=t.getRenderTarget(),s.addEventListener("select",K),s.addEventListener("selectstart",K),s.addEventListener("selectend",K),s.addEventListener("squeeze",K),s.addEventListener("squeezestart",K),s.addEventListener("squeezeend",K),s.addEventListener("end",D),s.addEventListener("inputsourceschange",W),m.xrCompatible!==!0&&await e.makeXRCompatible(),P=t.getPixelRatio(),t.getSize(z),s.renderState.layers===void 0){let E={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,E),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),A=new ke(p.framebufferWidth,p.framebufferHeight,{format:bn,type:ii,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let E=null,w=null,y=null;m.depth&&(y=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,E=m.stencil?Us:As,w=m.stencil?Ds:Ki);let V={colorFormat:e.RGBA8,depthFormat:y,scaleFactor:r};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(V),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),A=new ke(d.textureWidth,d.textureHeight,{format:bn,type:ii,depthTexture:new qo(d.textureWidth,d.textureHeight,w,void 0,void 0,void 0,void 0,void 0,void 0,E),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}A.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),St.setContext(s),St.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function W(I){for(let E=0;E<I.removed.length;E++){let w=I.removed[E],y=_.indexOf(w);y>=0&&(_[y]=null,v[y].disconnect(w))}for(let E=0;E<I.added.length;E++){let w=I.added[E],y=_.indexOf(w);if(y===-1){for(let it=0;it<v.length;it++)if(it>=_.length){_.push(w),y=it;break}else if(_[it]===null){_[it]=w,y=it;break}if(y===-1)break}let V=v[y];V&&V.connect(w)}}let k=new H,G=new H;function L(I,E,w){k.setFromMatrixPosition(E.matrixWorld),G.setFromMatrixPosition(w.matrixWorld);let y=k.distanceTo(G),V=E.projectionMatrix.elements,it=w.projectionMatrix.elements,X=V[14]/(V[10]-1),ht=V[14]/(V[10]+1),Z=(V[9]+1)/V[5],et=(V[9]-1)/V[5],S=(V[8]-1)/V[0],st=(it[8]+1)/it[0],nt=X*S,dt=X*st,O=y/(-S+st),U=O*-S;if(E.matrixWorld.decompose(I.position,I.quaternion,I.scale),I.translateX(U),I.translateZ(O),I.matrixWorld.compose(I.position,I.quaternion,I.scale),I.matrixWorldInverse.copy(I.matrixWorld).invert(),V[10]===-1)I.projectionMatrix.copy(E.projectionMatrix),I.projectionMatrixInverse.copy(E.projectionMatrixInverse);else{let ft=X+O,C=ht+O,M=nt-U,tt=dt+(y-U),lt=Z*ht/C*ft,xt=et*ht/C*ft;I.projectionMatrix.makePerspective(M,tt,lt,xt,ft,C),I.projectionMatrixInverse.copy(I.projectionMatrix).invert()}}function Q(I,E){E===null?I.matrixWorld.copy(I.matrix):I.matrixWorld.multiplyMatrices(E.matrixWorld,I.matrix),I.matrixWorldInverse.copy(I.matrixWorld).invert()}this.updateCamera=function(I){if(s===null)return;let E=I.near,w=I.far;x.texture!==null&&(x.depthNear>0&&(E=x.depthNear),x.depthFar>0&&(w=x.depthFar)),b.near=F.near=N.near=E,b.far=F.far=N.far=w,(B!==b.near||q!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),B=b.near,q=b.far),N.layers.mask=I.layers.mask|2,F.layers.mask=I.layers.mask|4,b.layers.mask=N.layers.mask|F.layers.mask;let y=I.parent,V=b.cameras;Q(b,y);for(let it=0;it<V.length;it++)Q(V[it],y);V.length===2?L(b,N,F):b.projectionMatrix.copy(N.projectionMatrix),rt(I,b,y)};function rt(I,E,w){w===null?I.matrix.copy(E.matrixWorld):(I.matrix.copy(w.matrixWorld),I.matrix.invert(),I.matrix.multiply(E.matrixWorld)),I.matrix.decompose(I.position,I.quaternion,I.scale),I.updateMatrixWorld(!0),I.projectionMatrix.copy(E.projectionMatrix),I.projectionMatrixInverse.copy(E.projectionMatrixInverse),I.isPerspectiveCamera&&(I.fov=lc*2*Math.atan(1/I.projectionMatrix.elements[5]),I.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(d===null&&p===null))return l},this.setFoveation=function(I){l=I,d!==null&&(d.fixedFoveation=I),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=I)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(b)};let mt=null;function vt(I,E){if(h=E.getViewerPose(c||o),g=E,h!==null){let w=h.views;p!==null&&(t.setRenderTargetFramebuffer(A,p.framebuffer),t.setRenderTarget(A));let y=!1;w.length!==b.cameras.length&&(b.cameras.length=0,y=!0);for(let it=0;it<w.length;it++){let X=w[it],ht=null;if(p!==null)ht=p.getViewport(X);else{let et=u.getViewSubImage(d,X);ht=et.viewport,it===0&&(t.setRenderTargetTextures(A,et.colorTexture,d.ignoreDepthValues?void 0:et.depthStencilTexture),t.setRenderTarget(A))}let Z=T[it];Z===void 0&&(Z=new Ze,Z.layers.enable(it),Z.viewport=new fe,T[it]=Z),Z.matrix.fromArray(X.transform.matrix),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.projectionMatrix.fromArray(X.projectionMatrix),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert(),Z.viewport.set(ht.x,ht.y,ht.width,ht.height),it===0&&(b.matrix.copy(Z.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),y===!0&&b.cameras.push(Z)}let V=s.enabledFeatures;if(V&&V.includes("depth-sensing")){let it=u.getDepthInformation(w[0]);it&&it.isValid&&it.texture&&x.init(t,it,s.renderState)}}for(let w=0;w<v.length;w++){let y=_[w],V=v[w];y!==null&&V!==void 0&&V.update(y,E,c||o)}mt&&mt(I,E),E.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:E}),g=null}let St=new If;St.setAnimationLoop(vt),this.setAnimationLoop=function(I){mt=I},this.dispose=function(){}}},Wi=new zn,__=new de;function v_(i,t){function e(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function n(m,f){f.color.getRGB(m.fogColor.value,Cf(i)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,A,v,_){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(m,f):f.isMeshToonMaterial?(r(m,f),u(m,f)):f.isMeshPhongMaterial?(r(m,f),h(m,f)):f.isMeshStandardMaterial?(r(m,f),d(m,f),f.isMeshPhysicalMaterial&&p(m,f,_)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),x(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(o(m,f),f.isLineDashedMaterial&&a(m,f)):f.isPointsMaterial?l(m,f,A,v):f.isSpriteMaterial?c(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,e(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===ze&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,e(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===ze&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,e(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,e(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let A=t.get(f),v=A.envMap,_=A.envMapRotation;v&&(m.envMap.value=v,Wi.copy(_),Wi.x*=-1,Wi.y*=-1,Wi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Wi.y*=-1,Wi.z*=-1),m.envMapRotation.value.setFromMatrix4(__.makeRotationFromEuler(Wi)),m.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,m.aoMapTransform))}function o(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform))}function a(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function l(m,f,A,v){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*A,m.scale.value=v*.5,f.map&&(m.map.value=f.map,e(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function c(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function h(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function u(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function d(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,A){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===ze&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=A.texture,m.transmissionSamplerSize.value.set(A.width,A.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function x(m,f){let A=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(A.matrixWorld),m.nearDistance.value=A.shadow.camera.near,m.farDistance.value=A.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function y_(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(A,v){let _=v.program;n.uniformBlockBinding(A,_)}function c(A,v){let _=s[A.id];_===void 0&&(g(A),_=h(A),s[A.id]=_,A.addEventListener("dispose",m));let z=v.program;n.updateUBOMapping(A,z);let P=t.render.frame;r[A.id]!==P&&(d(A),r[A.id]=P)}function h(A){let v=u();A.__bindingPointIndex=v;let _=i.createBuffer(),z=A.__size,P=A.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,z,P),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,_),_}function u(){for(let A=0;A<a;A++)if(o.indexOf(A)===-1)return o.push(A),A;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(A){let v=s[A.id],_=A.uniforms,z=A.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let P=0,N=_.length;P<N;P++){let F=Array.isArray(_[P])?_[P]:[_[P]];for(let T=0,b=F.length;T<b;T++){let B=F[T];if(p(B,P,T,z)===!0){let q=B.__offset,K=Array.isArray(B.value)?B.value:[B.value],D=0;for(let W=0;W<K.length;W++){let k=K[W],G=x(k);typeof k=="number"||typeof k=="boolean"?(B.__data[0]=k,i.bufferSubData(i.UNIFORM_BUFFER,q+D,B.__data)):k.isMatrix3?(B.__data[0]=k.elements[0],B.__data[1]=k.elements[1],B.__data[2]=k.elements[2],B.__data[3]=0,B.__data[4]=k.elements[3],B.__data[5]=k.elements[4],B.__data[6]=k.elements[5],B.__data[7]=0,B.__data[8]=k.elements[6],B.__data[9]=k.elements[7],B.__data[10]=k.elements[8],B.__data[11]=0):(k.toArray(B.__data,D),D+=G.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,q,B.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(A,v,_,z){let P=A.value,N=v+"_"+_;if(z[N]===void 0)return typeof P=="number"||typeof P=="boolean"?z[N]=P:z[N]=P.clone(),!0;{let F=z[N];if(typeof P=="number"||typeof P=="boolean"){if(F!==P)return z[N]=P,!0}else if(F.equals(P)===!1)return F.copy(P),!0}return!1}function g(A){let v=A.uniforms,_=0,z=16;for(let N=0,F=v.length;N<F;N++){let T=Array.isArray(v[N])?v[N]:[v[N]];for(let b=0,B=T.length;b<B;b++){let q=T[b],K=Array.isArray(q.value)?q.value:[q.value];for(let D=0,W=K.length;D<W;D++){let k=K[D],G=x(k),L=_%z,Q=L%G.boundary,rt=L+Q;_+=Q,rt!==0&&z-rt<G.storage&&(_+=z-rt),q.__data=new Float32Array(G.storage/Float32Array.BYTES_PER_ELEMENT),q.__offset=_,_+=G.storage}}}let P=_%z;return P>0&&(_+=z-P),A.__size=_,A.__cache={},this}function x(A){let v={boundary:0,storage:0};return typeof A=="number"||typeof A=="boolean"?(v.boundary=4,v.storage=4):A.isVector2?(v.boundary=8,v.storage=8):A.isVector3||A.isColor?(v.boundary=16,v.storage=12):A.isVector4?(v.boundary=16,v.storage=16):A.isMatrix3?(v.boundary=48,v.storage=48):A.isMatrix4?(v.boundary=64,v.storage=64):A.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",A),v}function m(A){let v=A.target;v.removeEventListener("dispose",m);let _=o.indexOf(v.__bindingPointIndex);o.splice(_,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function f(){for(let A in s)i.deleteBuffer(s[A]);o=[],s={},r={}}return{bind:l,update:c,dispose:f}}var Yo=class{constructor(t={}){let{canvas:e=Ep(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext!="undefined"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let g=new Uint32Array(4),x=new Int32Array(4),m=null,f=null,A=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ye,this.toneMapping=On,this.toneMappingExposure=1;let _=this,z=!1,P=0,N=0,F=null,T=-1,b=null,B=new fe,q=new fe,K=null,D=new Ht(0),W=0,k=e.width,G=e.height,L=1,Q=null,rt=null,mt=new fe(0,0,k,G),vt=new fe(0,0,k,G),St=!1,I=new Ar,E=!1,w=!1,y=new de,V=new de,it=new H,X=new fe,ht={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Z=!1;function et(){return F===null?L:1}let S=n;function st(R,J){return e.getContext(R,J)}try{let R={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${$c}`),e.addEventListener("webglcontextlost",_t,!1),e.addEventListener("webglcontextrestored",Pt,!1),e.addEventListener("webglcontextcreationerror",Ct,!1),S===null){let J="webgl2";if(S=st(J,R),S===null)throw st(J)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let nt,dt,O,U,ft,C,M,tt,lt,xt,pt,Nt,wt,Rt,Yt,yt,Lt,Vt,Wt,Ut,ee,$t,pe,Y;function Tt(){nt=new F0(S),nt.init(),$t=new p_(S,nt),dt=new I0(S,nt,t,$t),O=new u_(S,nt),dt.reverseDepthBuffer&&d&&O.buffers.depth.setReversed(!0),U=new z0(S),ft=new jx,C=new d_(S,nt,O,ft,dt,$t,U),M=new L0(_),tt=new N0(_),lt=new qp(S),pe=new R0(S,lt),xt=new O0(S,lt,U,pe),pt=new H0(S,xt,lt,U),Wt=new k0(S,dt,C),yt=new P0(ft),Nt=new Kx(_,M,tt,nt,dt,pe,yt),wt=new v_(_,ft),Rt=new t_,Yt=new o_(nt),Vt=new A0(_,M,tt,O,pt,p,l),Lt=new c_(_,pt,dt),Y=new y_(S,U,dt,O),Ut=new C0(S,nt,U),ee=new B0(S,nt,U),U.programs=Nt.programs,_.capabilities=dt,_.extensions=nt,_.properties=ft,_.renderLists=Rt,_.shadowMap=Lt,_.state=O,_.info=U}Tt();let ut=new wc(_,S);this.xr=ut,this.getContext=function(){return S},this.getContextAttributes=function(){return S.getContextAttributes()},this.forceContextLoss=function(){let R=nt.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=nt.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return L},this.setPixelRatio=function(R){R!==void 0&&(L=R,this.setSize(k,G,!1))},this.getSize=function(R){return R.set(k,G)},this.setSize=function(R,J,ot=!0){if(ut.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=R,G=J,e.width=Math.floor(R*L),e.height=Math.floor(J*L),ot===!0&&(e.style.width=R+"px",e.style.height=J+"px"),this.setViewport(0,0,R,J)},this.getDrawingBufferSize=function(R){return R.set(k*L,G*L).floor()},this.setDrawingBufferSize=function(R,J,ot){k=R,G=J,L=ot,e.width=Math.floor(R*ot),e.height=Math.floor(J*ot),this.setViewport(0,0,R,J)},this.getCurrentViewport=function(R){return R.copy(B)},this.getViewport=function(R){return R.copy(mt)},this.setViewport=function(R,J,ot,at){R.isVector4?mt.set(R.x,R.y,R.z,R.w):mt.set(R,J,ot,at),O.viewport(B.copy(mt).multiplyScalar(L).round())},this.getScissor=function(R){return R.copy(vt)},this.setScissor=function(R,J,ot,at){R.isVector4?vt.set(R.x,R.y,R.z,R.w):vt.set(R,J,ot,at),O.scissor(q.copy(vt).multiplyScalar(L).round())},this.getScissorTest=function(){return St},this.setScissorTest=function(R){O.setScissorTest(St=R)},this.setOpaqueSort=function(R){Q=R},this.setTransparentSort=function(R){rt=R},this.getClearColor=function(R){return R.copy(Vt.getClearColor())},this.setClearColor=function(){Vt.setClearColor.apply(Vt,arguments)},this.getClearAlpha=function(){return Vt.getClearAlpha()},this.setClearAlpha=function(){Vt.setClearAlpha.apply(Vt,arguments)},this.clear=function(R=!0,J=!0,ot=!0){let at=0;if(R){let $=!1;if(F!==null){let bt=F.texture.format;$=bt===sh||bt===ih||bt===nh}if($){let bt=F.texture.type,It=bt===ii||bt===Ki||bt===Sr||bt===Ds||bt===Qc||bt===th,Ft=Vt.getClearColor(),Ot=Vt.getClearAlpha(),Xt=Ft.r,Jt=Ft.g,Bt=Ft.b;It?(g[0]=Xt,g[1]=Jt,g[2]=Bt,g[3]=Ot,S.clearBufferuiv(S.COLOR,0,g)):(x[0]=Xt,x[1]=Jt,x[2]=Bt,x[3]=Ot,S.clearBufferiv(S.COLOR,0,x))}else at|=S.COLOR_BUFFER_BIT}J&&(at|=S.DEPTH_BUFFER_BIT),ot&&(at|=S.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),S.clear(at)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",_t,!1),e.removeEventListener("webglcontextrestored",Pt,!1),e.removeEventListener("webglcontextcreationerror",Ct,!1),Rt.dispose(),Yt.dispose(),ft.dispose(),M.dispose(),tt.dispose(),pt.dispose(),pe.dispose(),Y.dispose(),Nt.dispose(),ut.dispose(),ut.removeEventListener("sessionstart",Wh),ut.removeEventListener("sessionend",Xh),Bi.stop()};function _t(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),z=!0}function Pt(){console.log("THREE.WebGLRenderer: Context Restored."),z=!1;let R=U.autoReset,J=Lt.enabled,ot=Lt.autoUpdate,at=Lt.needsUpdate,$=Lt.type;Tt(),U.autoReset=R,Lt.enabled=J,Lt.autoUpdate=ot,Lt.needsUpdate=at,Lt.type=$}function Ct(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Zt(R){let J=R.target;J.removeEventListener("dispose",Zt),we(J)}function we(R){We(R),ft.remove(R)}function We(R){let J=ft.get(R).programs;J!==void 0&&(J.forEach(function(ot){Nt.releaseProgram(ot)}),R.isShaderMaterial&&Nt.releaseShaderCache(R))}this.renderBufferDirect=function(R,J,ot,at,$,bt){J===null&&(J=ht);let It=$.isMesh&&$.matrixWorld.determinant()<0,Ft=Nd(R,J,ot,at,$);O.setMaterial(at,It);let Ot=ot.index,Xt=1;if(at.wireframe===!0){if(Ot=xt.getWireframeAttribute(ot),Ot===void 0)return;Xt=2}let Jt=ot.drawRange,Bt=ot.attributes.position,oe=Jt.start*Xt,me=(Jt.start+Jt.count)*Xt;bt!==null&&(oe=Math.max(oe,bt.start*Xt),me=Math.min(me,(bt.start+bt.count)*Xt)),Ot!==null?(oe=Math.max(oe,0),me=Math.min(me,Ot.count)):Bt!=null&&(oe=Math.max(oe,0),me=Math.min(me,Bt.count));let ge=me-oe;if(ge<0||ge===1/0)return;pe.setup($,at,Ft,ot,Ot);let je,le=Ut;if(Ot!==null&&(je=lt.get(Ot),le=ee,le.setIndex(je)),$.isMesh)at.wireframe===!0?(O.setLineWidth(at.wireframeLinewidth*et()),le.setMode(S.LINES)):le.setMode(S.TRIANGLES);else if($.isLine){let zt=at.linewidth;zt===void 0&&(zt=1),O.setLineWidth(zt*et()),$.isLineSegments?le.setMode(S.LINES):$.isLineLoop?le.setMode(S.LINE_LOOP):le.setMode(S.LINE_STRIP)}else $.isPoints?le.setMode(S.POINTS):$.isSprite&&le.setMode(S.TRIANGLES);if($.isBatchedMesh)if($._multiDrawInstances!==null)le.renderMultiDrawInstances($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount,$._multiDrawInstances);else if(nt.get("WEBGL_multi_draw"))le.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{let zt=$._multiDrawStarts,qn=$._multiDrawCounts,ce=$._multiDrawCount,_n=Ot?lt.get(Ot).bytesPerElement:1,ls=ft.get(at).currentProgram.getUniforms();for(let rn=0;rn<ce;rn++)ls.setValue(S,"_gl_DrawID",rn),le.render(zt[rn]/_n,qn[rn])}else if($.isInstancedMesh)le.renderInstances(oe,ge,$.count);else if(ot.isInstancedBufferGeometry){let zt=ot._maxInstanceCount!==void 0?ot._maxInstanceCount:1/0,qn=Math.min(ot.instanceCount,zt);le.renderInstances(oe,ge,qn)}else le.render(oe,ge)};function he(R,J,ot){R.transparent===!0&&R.side===Je&&R.forceSinglePass===!1?(R.side=ze,R.needsUpdate=!0,io(R,J,ot),R.side=Bn,R.needsUpdate=!0,io(R,J,ot),R.side=Je):io(R,J,ot)}this.compile=function(R,J,ot=null){ot===null&&(ot=R),f=Yt.get(ot),f.init(J),v.push(f),ot.traverseVisible(function($){$.isLight&&$.layers.test(J.layers)&&(f.pushLight($),$.castShadow&&f.pushShadow($))}),R!==ot&&R.traverseVisible(function($){$.isLight&&$.layers.test(J.layers)&&(f.pushLight($),$.castShadow&&f.pushShadow($))}),f.setupLights();let at=new Set;return R.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;let bt=$.material;if(bt)if(Array.isArray(bt))for(let It=0;It<bt.length;It++){let Ft=bt[It];he(Ft,ot,$),at.add(Ft)}else he(bt,ot,$),at.add(bt)}),v.pop(),f=null,at},this.compileAsync=function(R,J,ot=null){let at=this.compile(R,J,ot);return new Promise($=>{function bt(){if(at.forEach(function(It){ft.get(It).currentProgram.isReady()&&at.delete(It)}),at.size===0){$(R);return}setTimeout(bt,10)}nt.get("KHR_parallel_shader_compile")!==null?bt():setTimeout(bt,10)})};let xn=null;function Xn(R){xn&&xn(R)}function Wh(){Bi.stop()}function Xh(){Bi.start()}let Bi=new If;Bi.setAnimationLoop(Xn),typeof self!="undefined"&&Bi.setContext(self),this.setAnimationLoop=function(R){xn=R,ut.setAnimationLoop(R),R===null?Bi.stop():Bi.start()},ut.addEventListener("sessionstart",Wh),ut.addEventListener("sessionend",Xh),this.render=function(R,J){if(J!==void 0&&J.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(z===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),J.parent===null&&J.matrixWorldAutoUpdate===!0&&J.updateMatrixWorld(),ut.enabled===!0&&ut.isPresenting===!0&&(ut.cameraAutoUpdate===!0&&ut.updateCamera(J),J=ut.getCamera()),R.isScene===!0&&R.onBeforeRender(_,R,J,F),f=Yt.get(R,v.length),f.init(J),v.push(f),V.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),I.setFromProjectionMatrix(V),w=this.localClippingEnabled,E=yt.init(this.clippingPlanes,w),m=Rt.get(R,A.length),m.init(),A.push(m),ut.enabled===!0&&ut.isPresenting===!0){let bt=_.xr.getDepthSensingMesh();bt!==null&&Ha(bt,J,-1/0,_.sortObjects)}Ha(R,J,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(Q,rt),Z=ut.enabled===!1||ut.isPresenting===!1||ut.hasDepthSensing()===!1,Z&&Vt.addToRenderList(m,R),this.info.render.frame++,E===!0&&yt.beginShadows();let ot=f.state.shadowsArray;Lt.render(ot,R,J),E===!0&&yt.endShadows(),this.info.autoReset===!0&&this.info.reset();let at=m.opaque,$=m.transmissive;if(f.setupLights(),J.isArrayCamera){let bt=J.cameras;if($.length>0)for(let It=0,Ft=bt.length;It<Ft;It++){let Ot=bt[It];Yh(at,$,R,Ot)}Z&&Vt.render(R);for(let It=0,Ft=bt.length;It<Ft;It++){let Ot=bt[It];qh(m,R,Ot,Ot.viewport)}}else $.length>0&&Yh(at,$,R,J),Z&&Vt.render(R),qh(m,R,J);F!==null&&(C.updateMultisampleRenderTarget(F),C.updateRenderTargetMipmap(F)),R.isScene===!0&&R.onAfterRender(_,R,J),pe.resetDefaultState(),T=-1,b=null,v.pop(),v.length>0?(f=v[v.length-1],E===!0&&yt.setGlobalState(_.clippingPlanes,f.state.camera)):f=null,A.pop(),A.length>0?m=A[A.length-1]:m=null};function Ha(R,J,ot,at){if(R.visible===!1)return;if(R.layers.test(J.layers)){if(R.isGroup)ot=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(J);else if(R.isLight)f.pushLight(R),R.castShadow&&f.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||I.intersectsSprite(R)){at&&X.setFromMatrixPosition(R.matrixWorld).applyMatrix4(V);let It=pt.update(R),Ft=R.material;Ft.visible&&m.push(R,It,Ft,ot,X.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||I.intersectsObject(R))){let It=pt.update(R),Ft=R.material;if(at&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),X.copy(R.boundingSphere.center)):(It.boundingSphere===null&&It.computeBoundingSphere(),X.copy(It.boundingSphere.center)),X.applyMatrix4(R.matrixWorld).applyMatrix4(V)),Array.isArray(Ft)){let Ot=It.groups;for(let Xt=0,Jt=Ot.length;Xt<Jt;Xt++){let Bt=Ot[Xt],oe=Ft[Bt.materialIndex];oe&&oe.visible&&m.push(R,It,oe,ot,X.z,Bt)}}else Ft.visible&&m.push(R,It,Ft,ot,X.z,null)}}let bt=R.children;for(let It=0,Ft=bt.length;It<Ft;It++)Ha(bt[It],J,ot,at)}function qh(R,J,ot,at){let $=R.opaque,bt=R.transmissive,It=R.transparent;f.setupLightsView(ot),E===!0&&yt.setGlobalState(_.clippingPlanes,ot),at&&O.viewport(B.copy(at)),$.length>0&&no($,J,ot),bt.length>0&&no(bt,J,ot),It.length>0&&no(It,J,ot),O.buffers.depth.setTest(!0),O.buffers.depth.setMask(!0),O.buffers.color.setMask(!0),O.setPolygonOffset(!1)}function Yh(R,J,ot,at){if((ot.isScene===!0?ot.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[at.id]===void 0&&(f.state.transmissionRenderTarget[at.id]=new ke(1,1,{generateMipmaps:!0,type:nt.has("EXT_color_buffer_half_float")||nt.has("EXT_color_buffer_float")?cn:ii,minFilter:$i,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ie.workingColorSpace}));let bt=f.state.transmissionRenderTarget[at.id],It=at.viewport||B;bt.setSize(It.z,It.w);let Ft=_.getRenderTarget();_.setRenderTarget(bt),_.getClearColor(D),W=_.getClearAlpha(),W<1&&_.setClearColor(16777215,.5),_.clear(),Z&&Vt.render(ot);let Ot=_.toneMapping;_.toneMapping=On;let Xt=at.viewport;if(at.viewport!==void 0&&(at.viewport=void 0),f.setupLightsView(at),E===!0&&yt.setGlobalState(_.clippingPlanes,at),no(R,ot,at),C.updateMultisampleRenderTarget(bt),C.updateRenderTargetMipmap(bt),nt.has("WEBGL_multisampled_render_to_texture")===!1){let Jt=!1;for(let Bt=0,oe=J.length;Bt<oe;Bt++){let me=J[Bt],ge=me.object,je=me.geometry,le=me.material,zt=me.group;if(le.side===Je&&ge.layers.test(at.layers)){let qn=le.side;le.side=ze,le.needsUpdate=!0,Zh(ge,ot,at,je,le,zt),le.side=qn,le.needsUpdate=!0,Jt=!0}}Jt===!0&&(C.updateMultisampleRenderTarget(bt),C.updateRenderTargetMipmap(bt))}_.setRenderTarget(Ft),_.setClearColor(D,W),Xt!==void 0&&(at.viewport=Xt),_.toneMapping=Ot}function no(R,J,ot){let at=J.isScene===!0?J.overrideMaterial:null;for(let $=0,bt=R.length;$<bt;$++){let It=R[$],Ft=It.object,Ot=It.geometry,Xt=at===null?It.material:at,Jt=It.group;Ft.layers.test(ot.layers)&&Zh(Ft,J,ot,Ot,Xt,Jt)}}function Zh(R,J,ot,at,$,bt){R.onBeforeRender(_,J,ot,at,$,bt),R.modelViewMatrix.multiplyMatrices(ot.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),$.onBeforeRender(_,J,ot,at,R,bt),$.transparent===!0&&$.side===Je&&$.forceSinglePass===!1?($.side=ze,$.needsUpdate=!0,_.renderBufferDirect(ot,J,at,$,R,bt),$.side=Bn,$.needsUpdate=!0,_.renderBufferDirect(ot,J,at,$,R,bt),$.side=Je):_.renderBufferDirect(ot,J,at,$,R,bt),R.onAfterRender(_,J,ot,at,$,bt)}function io(R,J,ot){J.isScene!==!0&&(J=ht);let at=ft.get(R),$=f.state.lights,bt=f.state.shadowsArray,It=$.state.version,Ft=Nt.getParameters(R,$.state,bt,J,ot),Ot=Nt.getProgramCacheKey(Ft),Xt=at.programs;at.environment=R.isMeshStandardMaterial?J.environment:null,at.fog=J.fog,at.envMap=(R.isMeshStandardMaterial?tt:M).get(R.envMap||at.environment),at.envMapRotation=at.environment!==null&&R.envMap===null?J.environmentRotation:R.envMapRotation,Xt===void 0&&(R.addEventListener("dispose",Zt),Xt=new Map,at.programs=Xt);let Jt=Xt.get(Ot);if(Jt!==void 0){if(at.currentProgram===Jt&&at.lightsStateVersion===It)return $h(R,Ft),Jt}else Ft.uniforms=Nt.getUniforms(R),R.onBeforeCompile(Ft,_),Jt=Nt.acquireProgram(Ft,Ot),Xt.set(Ot,Jt),at.uniforms=Ft.uniforms;let Bt=at.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Bt.clippingPlanes=yt.uniform),$h(R,Ft),at.needsLights=Od(R),at.lightsStateVersion=It,at.needsLights&&(Bt.ambientLightColor.value=$.state.ambient,Bt.lightProbe.value=$.state.probe,Bt.directionalLights.value=$.state.directional,Bt.directionalLightShadows.value=$.state.directionalShadow,Bt.spotLights.value=$.state.spot,Bt.spotLightShadows.value=$.state.spotShadow,Bt.rectAreaLights.value=$.state.rectArea,Bt.ltc_1.value=$.state.rectAreaLTC1,Bt.ltc_2.value=$.state.rectAreaLTC2,Bt.pointLights.value=$.state.point,Bt.pointLightShadows.value=$.state.pointShadow,Bt.hemisphereLights.value=$.state.hemi,Bt.directionalShadowMap.value=$.state.directionalShadowMap,Bt.directionalShadowMatrix.value=$.state.directionalShadowMatrix,Bt.spotShadowMap.value=$.state.spotShadowMap,Bt.spotLightMatrix.value=$.state.spotLightMatrix,Bt.spotLightMap.value=$.state.spotLightMap,Bt.pointShadowMap.value=$.state.pointShadowMap,Bt.pointShadowMatrix.value=$.state.pointShadowMatrix),at.currentProgram=Jt,at.uniformsList=null,Jt}function Jh(R){if(R.uniformsList===null){let J=R.currentProgram.getUniforms();R.uniformsList=Cs.seqWithValue(J.seq,R.uniforms)}return R.uniformsList}function $h(R,J){let ot=ft.get(R);ot.outputColorSpace=J.outputColorSpace,ot.batching=J.batching,ot.batchingColor=J.batchingColor,ot.instancing=J.instancing,ot.instancingColor=J.instancingColor,ot.instancingMorph=J.instancingMorph,ot.skinning=J.skinning,ot.morphTargets=J.morphTargets,ot.morphNormals=J.morphNormals,ot.morphColors=J.morphColors,ot.morphTargetsCount=J.morphTargetsCount,ot.numClippingPlanes=J.numClippingPlanes,ot.numIntersection=J.numClipIntersection,ot.vertexAlphas=J.vertexAlphas,ot.vertexTangents=J.vertexTangents,ot.toneMapping=J.toneMapping}function Nd(R,J,ot,at,$){J.isScene!==!0&&(J=ht),C.resetTextureUnits();let bt=J.fog,It=at.isMeshStandardMaterial?J.environment:null,Ft=F===null?_.outputColorSpace:F.isXRRenderTarget===!0?F.texture.colorSpace:Ti,Ot=(at.isMeshStandardMaterial?tt:M).get(at.envMap||It),Xt=at.vertexColors===!0&&!!ot.attributes.color&&ot.attributes.color.itemSize===4,Jt=!!ot.attributes.tangent&&(!!at.normalMap||at.anisotropy>0),Bt=!!ot.morphAttributes.position,oe=!!ot.morphAttributes.normal,me=!!ot.morphAttributes.color,ge=On;at.toneMapped&&(F===null||F.isXRRenderTarget===!0)&&(ge=_.toneMapping);let je=ot.morphAttributes.position||ot.morphAttributes.normal||ot.morphAttributes.color,le=je!==void 0?je.length:0,zt=ft.get(at),qn=f.state.lights;if(E===!0&&(w===!0||R!==b)){let un=R===b&&at.id===T;yt.setState(at,R,un)}let ce=!1;at.version===zt.__version?(zt.needsLights&&zt.lightsStateVersion!==qn.state.version||zt.outputColorSpace!==Ft||$.isBatchedMesh&&zt.batching===!1||!$.isBatchedMesh&&zt.batching===!0||$.isBatchedMesh&&zt.batchingColor===!0&&$.colorTexture===null||$.isBatchedMesh&&zt.batchingColor===!1&&$.colorTexture!==null||$.isInstancedMesh&&zt.instancing===!1||!$.isInstancedMesh&&zt.instancing===!0||$.isSkinnedMesh&&zt.skinning===!1||!$.isSkinnedMesh&&zt.skinning===!0||$.isInstancedMesh&&zt.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&zt.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&zt.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&zt.instancingMorph===!1&&$.morphTexture!==null||zt.envMap!==Ot||at.fog===!0&&zt.fog!==bt||zt.numClippingPlanes!==void 0&&(zt.numClippingPlanes!==yt.numPlanes||zt.numIntersection!==yt.numIntersection)||zt.vertexAlphas!==Xt||zt.vertexTangents!==Jt||zt.morphTargets!==Bt||zt.morphNormals!==oe||zt.morphColors!==me||zt.toneMapping!==ge||zt.morphTargetsCount!==le)&&(ce=!0):(ce=!0,zt.__version=at.version);let _n=zt.currentProgram;ce===!0&&(_n=io(at,J,$));let ls=!1,rn=!1,ar=!1,xe=_n.getUniforms(),Pn=zt.uniforms;if(O.useProgram(_n.program)&&(ls=!0,rn=!0,ar=!0),at.id!==T&&(T=at.id,rn=!0),ls||b!==R){O.buffers.depth.getReversed()?(y.copy(R.projectionMatrix),Ap(y),Rp(y),xe.setValue(S,"projectionMatrix",y)):xe.setValue(S,"projectionMatrix",R.projectionMatrix),xe.setValue(S,"viewMatrix",R.matrixWorldInverse);let ci=xe.map.cameraPosition;ci!==void 0&&ci.setValue(S,it.setFromMatrixPosition(R.matrixWorld)),dt.logarithmicDepthBuffer&&xe.setValue(S,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(at.isMeshPhongMaterial||at.isMeshToonMaterial||at.isMeshLambertMaterial||at.isMeshBasicMaterial||at.isMeshStandardMaterial||at.isShaderMaterial)&&xe.setValue(S,"isOrthographic",R.isOrthographicCamera===!0),b!==R&&(b=R,rn=!0,ar=!0)}if($.isSkinnedMesh){xe.setOptional(S,$,"bindMatrix"),xe.setOptional(S,$,"bindMatrixInverse");let un=$.skeleton;un&&(un.boneTexture===null&&un.computeBoneTexture(),xe.setValue(S,"boneTexture",un.boneTexture,C))}$.isBatchedMesh&&(xe.setOptional(S,$,"batchingTexture"),xe.setValue(S,"batchingTexture",$._matricesTexture,C),xe.setOptional(S,$,"batchingIdTexture"),xe.setValue(S,"batchingIdTexture",$._indirectTexture,C),xe.setOptional(S,$,"batchingColorTexture"),$._colorsTexture!==null&&xe.setValue(S,"batchingColorTexture",$._colorsTexture,C));let lr=ot.morphAttributes;if((lr.position!==void 0||lr.normal!==void 0||lr.color!==void 0)&&Wt.update($,ot,_n),(rn||zt.receiveShadow!==$.receiveShadow)&&(zt.receiveShadow=$.receiveShadow,xe.setValue(S,"receiveShadow",$.receiveShadow)),at.isMeshGouraudMaterial&&at.envMap!==null&&(Pn.envMap.value=Ot,Pn.flipEnvMap.value=Ot.isCubeTexture&&Ot.isRenderTargetTexture===!1?-1:1),at.isMeshStandardMaterial&&at.envMap===null&&J.environment!==null&&(Pn.envMapIntensity.value=J.environmentIntensity),rn&&(xe.setValue(S,"toneMappingExposure",_.toneMappingExposure),zt.needsLights&&Fd(Pn,ar),bt&&at.fog===!0&&wt.refreshFogUniforms(Pn,bt),wt.refreshMaterialUniforms(Pn,at,L,G,f.state.transmissionRenderTarget[R.id]),Cs.upload(S,Jh(zt),Pn,C)),at.isShaderMaterial&&at.uniformsNeedUpdate===!0&&(Cs.upload(S,Jh(zt),Pn,C),at.uniformsNeedUpdate=!1),at.isSpriteMaterial&&xe.setValue(S,"center",$.center),xe.setValue(S,"modelViewMatrix",$.modelViewMatrix),xe.setValue(S,"normalMatrix",$.normalMatrix),xe.setValue(S,"modelMatrix",$.matrixWorld),at.isShaderMaterial||at.isRawShaderMaterial){let un=at.uniformsGroups;for(let ci=0,hi=un.length;ci<hi;ci++){let Kh=un[ci];Y.update(Kh,_n),Y.bind(Kh,_n)}}return _n}function Fd(R,J){R.ambientLightColor.needsUpdate=J,R.lightProbe.needsUpdate=J,R.directionalLights.needsUpdate=J,R.directionalLightShadows.needsUpdate=J,R.pointLights.needsUpdate=J,R.pointLightShadows.needsUpdate=J,R.spotLights.needsUpdate=J,R.spotLightShadows.needsUpdate=J,R.rectAreaLights.needsUpdate=J,R.hemisphereLights.needsUpdate=J}function Od(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return N},this.getRenderTarget=function(){return F},this.setRenderTargetTextures=function(R,J,ot){ft.get(R.texture).__webglTexture=J,ft.get(R.depthTexture).__webglTexture=ot;let at=ft.get(R);at.__hasExternalTextures=!0,at.__autoAllocateDepthBuffer=ot===void 0,at.__autoAllocateDepthBuffer||nt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),at.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(R,J){let ot=ft.get(R);ot.__webglFramebuffer=J,ot.__useDefaultFramebuffer=J===void 0},this.setRenderTarget=function(R,J=0,ot=0){F=R,P=J,N=ot;let at=!0,$=null,bt=!1,It=!1;if(R){let Ot=ft.get(R);if(Ot.__useDefaultFramebuffer!==void 0)O.bindFramebuffer(S.FRAMEBUFFER,null),at=!1;else if(Ot.__webglFramebuffer===void 0)C.setupRenderTarget(R);else if(Ot.__hasExternalTextures)C.rebindTextures(R,ft.get(R.texture).__webglTexture,ft.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Bt=R.depthTexture;if(Ot.__boundDepthTexture!==Bt){if(Bt!==null&&ft.has(Bt)&&(R.width!==Bt.image.width||R.height!==Bt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");C.setupDepthRenderbuffer(R)}}let Xt=R.texture;(Xt.isData3DTexture||Xt.isDataArrayTexture||Xt.isCompressedArrayTexture)&&(It=!0);let Jt=ft.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Jt[J])?$=Jt[J][ot]:$=Jt[J],bt=!0):R.samples>0&&C.useMultisampledRTT(R)===!1?$=ft.get(R).__webglMultisampledFramebuffer:Array.isArray(Jt)?$=Jt[ot]:$=Jt,B.copy(R.viewport),q.copy(R.scissor),K=R.scissorTest}else B.copy(mt).multiplyScalar(L).floor(),q.copy(vt).multiplyScalar(L).floor(),K=St;if(O.bindFramebuffer(S.FRAMEBUFFER,$)&&at&&O.drawBuffers(R,$),O.viewport(B),O.scissor(q),O.setScissorTest(K),bt){let Ot=ft.get(R.texture);S.framebufferTexture2D(S.FRAMEBUFFER,S.COLOR_ATTACHMENT0,S.TEXTURE_CUBE_MAP_POSITIVE_X+J,Ot.__webglTexture,ot)}else if(It){let Ot=ft.get(R.texture),Xt=J||0;S.framebufferTextureLayer(S.FRAMEBUFFER,S.COLOR_ATTACHMENT0,Ot.__webglTexture,ot||0,Xt)}T=-1},this.readRenderTargetPixels=function(R,J,ot,at,$,bt,It){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ft=ft.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&It!==void 0&&(Ft=Ft[It]),Ft){O.bindFramebuffer(S.FRAMEBUFFER,Ft);try{let Ot=R.texture,Xt=Ot.format,Jt=Ot.type;if(!dt.textureFormatReadable(Xt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!dt.textureTypeReadable(Jt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}J>=0&&J<=R.width-at&&ot>=0&&ot<=R.height-$&&S.readPixels(J,ot,at,$,$t.convert(Xt),$t.convert(Jt),bt)}finally{let Ot=F!==null?ft.get(F).__webglFramebuffer:null;O.bindFramebuffer(S.FRAMEBUFFER,Ot)}}},this.readRenderTargetPixelsAsync=async function(R,J,ot,at,$,bt,It){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ft=ft.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&It!==void 0&&(Ft=Ft[It]),Ft){let Ot=R.texture,Xt=Ot.format,Jt=Ot.type;if(!dt.textureFormatReadable(Xt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!dt.textureTypeReadable(Jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(J>=0&&J<=R.width-at&&ot>=0&&ot<=R.height-$){O.bindFramebuffer(S.FRAMEBUFFER,Ft);let Bt=S.createBuffer();S.bindBuffer(S.PIXEL_PACK_BUFFER,Bt),S.bufferData(S.PIXEL_PACK_BUFFER,bt.byteLength,S.STREAM_READ),S.readPixels(J,ot,at,$,$t.convert(Xt),$t.convert(Jt),0);let oe=F!==null?ft.get(F).__webglFramebuffer:null;O.bindFramebuffer(S.FRAMEBUFFER,oe);let me=S.fenceSync(S.SYNC_GPU_COMMANDS_COMPLETE,0);return S.flush(),await Tp(S,me,4),S.bindBuffer(S.PIXEL_PACK_BUFFER,Bt),S.getBufferSubData(S.PIXEL_PACK_BUFFER,0,bt),S.deleteBuffer(Bt),S.deleteSync(me),bt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(R,J=null,ot=0){R.isTexture!==!0&&(xr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),J=arguments[0]||null,R=arguments[1]);let at=Math.pow(2,-ot),$=Math.floor(R.image.width*at),bt=Math.floor(R.image.height*at),It=J!==null?J.x:0,Ft=J!==null?J.y:0;C.setTexture2D(R,0),S.copyTexSubImage2D(S.TEXTURE_2D,ot,0,0,It,Ft,$,bt),O.unbindTexture()},this.copyTextureToTexture=function(R,J,ot=null,at=null,$=0){R.isTexture!==!0&&(xr("WebGLRenderer: copyTextureToTexture function signature has changed."),at=arguments[0]||null,R=arguments[1],J=arguments[2],$=arguments[3]||0,ot=null);let bt,It,Ft,Ot,Xt,Jt,Bt,oe,me,ge=R.isCompressedTexture?R.mipmaps[$]:R.image;ot!==null?(bt=ot.max.x-ot.min.x,It=ot.max.y-ot.min.y,Ft=ot.isBox3?ot.max.z-ot.min.z:1,Ot=ot.min.x,Xt=ot.min.y,Jt=ot.isBox3?ot.min.z:0):(bt=ge.width,It=ge.height,Ft=ge.depth||1,Ot=0,Xt=0,Jt=0),at!==null?(Bt=at.x,oe=at.y,me=at.z):(Bt=0,oe=0,me=0);let je=$t.convert(J.format),le=$t.convert(J.type),zt;J.isData3DTexture?(C.setTexture3D(J,0),zt=S.TEXTURE_3D):J.isDataArrayTexture||J.isCompressedArrayTexture?(C.setTexture2DArray(J,0),zt=S.TEXTURE_2D_ARRAY):(C.setTexture2D(J,0),zt=S.TEXTURE_2D),S.pixelStorei(S.UNPACK_FLIP_Y_WEBGL,J.flipY),S.pixelStorei(S.UNPACK_PREMULTIPLY_ALPHA_WEBGL,J.premultiplyAlpha),S.pixelStorei(S.UNPACK_ALIGNMENT,J.unpackAlignment);let qn=S.getParameter(S.UNPACK_ROW_LENGTH),ce=S.getParameter(S.UNPACK_IMAGE_HEIGHT),_n=S.getParameter(S.UNPACK_SKIP_PIXELS),ls=S.getParameter(S.UNPACK_SKIP_ROWS),rn=S.getParameter(S.UNPACK_SKIP_IMAGES);S.pixelStorei(S.UNPACK_ROW_LENGTH,ge.width),S.pixelStorei(S.UNPACK_IMAGE_HEIGHT,ge.height),S.pixelStorei(S.UNPACK_SKIP_PIXELS,Ot),S.pixelStorei(S.UNPACK_SKIP_ROWS,Xt),S.pixelStorei(S.UNPACK_SKIP_IMAGES,Jt);let ar=R.isDataArrayTexture||R.isData3DTexture,xe=J.isDataArrayTexture||J.isData3DTexture;if(R.isRenderTargetTexture||R.isDepthTexture){let Pn=ft.get(R),lr=ft.get(J),un=ft.get(Pn.__renderTarget),ci=ft.get(lr.__renderTarget);O.bindFramebuffer(S.READ_FRAMEBUFFER,un.__webglFramebuffer),O.bindFramebuffer(S.DRAW_FRAMEBUFFER,ci.__webglFramebuffer);for(let hi=0;hi<Ft;hi++)ar&&S.framebufferTextureLayer(S.READ_FRAMEBUFFER,S.COLOR_ATTACHMENT0,ft.get(R).__webglTexture,$,Jt+hi),R.isDepthTexture?(xe&&S.framebufferTextureLayer(S.DRAW_FRAMEBUFFER,S.COLOR_ATTACHMENT0,ft.get(J).__webglTexture,$,me+hi),S.blitFramebuffer(Ot,Xt,bt,It,Bt,oe,bt,It,S.DEPTH_BUFFER_BIT,S.NEAREST)):xe?S.copyTexSubImage3D(zt,$,Bt,oe,me+hi,Ot,Xt,bt,It):S.copyTexSubImage2D(zt,$,Bt,oe,me+hi,Ot,Xt,bt,It);O.bindFramebuffer(S.READ_FRAMEBUFFER,null),O.bindFramebuffer(S.DRAW_FRAMEBUFFER,null)}else xe?R.isDataTexture||R.isData3DTexture?S.texSubImage3D(zt,$,Bt,oe,me,bt,It,Ft,je,le,ge.data):J.isCompressedArrayTexture?S.compressedTexSubImage3D(zt,$,Bt,oe,me,bt,It,Ft,je,ge.data):S.texSubImage3D(zt,$,Bt,oe,me,bt,It,Ft,je,le,ge):R.isDataTexture?S.texSubImage2D(S.TEXTURE_2D,$,Bt,oe,bt,It,je,le,ge.data):R.isCompressedTexture?S.compressedTexSubImage2D(S.TEXTURE_2D,$,Bt,oe,ge.width,ge.height,je,ge.data):S.texSubImage2D(S.TEXTURE_2D,$,Bt,oe,bt,It,je,le,ge);S.pixelStorei(S.UNPACK_ROW_LENGTH,qn),S.pixelStorei(S.UNPACK_IMAGE_HEIGHT,ce),S.pixelStorei(S.UNPACK_SKIP_PIXELS,_n),S.pixelStorei(S.UNPACK_SKIP_ROWS,ls),S.pixelStorei(S.UNPACK_SKIP_IMAGES,rn),$===0&&J.generateMipmaps&&S.generateMipmap(zt),O.unbindTexture()},this.copyTextureToTexture3D=function(R,J,ot=null,at=null,$=0){return R.isTexture!==!0&&(xr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),ot=arguments[0]||null,at=arguments[1]||null,R=arguments[2],J=arguments[3],$=arguments[4]||0),xr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(R,J,ot,at,$)},this.initRenderTarget=function(R){ft.get(R).__webglFramebuffer===void 0&&C.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?C.setTextureCube(R,0):R.isData3DTexture?C.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?C.setTexture2DArray(R,0):C.setTexture2D(R,0),O.unbindTexture()},this.resetState=function(){P=0,N=0,F=null,O.reset(),pe.reset()},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ti}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=ie._getDrawingBufferColorSpace(t),e.unpackColorSpace=ie._getUnpackColorSpace()}},Zo=class i{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ht(t),this.density=e}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Rr=class extends Ne{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new zn,this.environmentIntensity=1,this.environmentRotation=new zn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Ec=class extends tn{constructor(t=null,e=1,n=1,s,r,o,a,l,c=ln,h=ln,u,d){super(null,o,a,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Cr=class extends be{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ss=new de,Ku=new de,To=[],ju=new en,M_=new de,pr=new se,mr=new yi,Ir=class extends se{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Cr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,M_)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new en),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ss),ju.copy(t.boundingBox).applyMatrix4(Ss),this.boundingBox.union(ju)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new yi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ss),mr.copy(t.boundingSphere).applyMatrix4(Ss),this.boundingSphere.union(mr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(pr.geometry=this.geometry,pr.material=this.material,pr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),mr.copy(this.boundingSphere),mr.applyMatrix4(n),t.ray.intersectsSphere(mr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ss),Ku.multiplyMatrices(n,Ss),pr.matrixWorld=Ku,pr.raycast(t,To);for(let o=0,a=To.length;o<a;o++){let l=To[o];l.instanceId=r,l.object=this,e.push(l)}To.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Cr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ec(new Float32Array(s*this.count),s,this.count,eh,Nn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var Tc=class extends Mi{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new Ht(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Qu=new de,Ac=new Er,Ao=new yi,Ro=new H,Jo=class extends Ne{constructor(t=new Se,e=new Tc){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ao.copy(n.boundingSphere),Ao.applyMatrix4(s),Ao.radius+=r,t.ray.intersectsSphere(Ao)===!1)return;Qu.copy(s).invert(),Ac.copy(t.ray).applyMatrix4(Qu);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,o.start),p=Math.min(c.count,o.start+o.count);for(let g=d,x=p;g<x;g++){let m=c.getX(g);Ro.fromBufferAttribute(u,m),tf(Ro,m,l,s,t,e,this)}}else{let d=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let g=d,x=p;g<x;g++)Ro.fromBufferAttribute(u,g),tf(Ro,g,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function tf(i,t,e,n,s,r,o){let a=Ac.distanceSqToPoint(i);if(a<e){let l=new H;Ac.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var pn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],d=n[s+1]-h,p=(o-h)/d;return(s+p)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new ct:new H);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new H,s=[],r=[],o=[],a=new H,l=new de;for(let p=0;p<=t;p++){let g=p/t;s[p]=this.getTangentAt(g,new H)}r[0]=new H,o[0]=new H;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(Oe(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(a,g))}o[p].crossVectors(s[p],r[p])}if(e===!0){let p=Math.acos(Oe(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(p=-p);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],p*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Pr=class extends pn{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new ct){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,p=c-this.aY;l=d*h-p*u+this.aX,c=d*u+p*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Rc=class extends Pr{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function oh(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let d=(o-r)/c-(a-r)/(c+h)+(a-o)/h,p=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,p*=h,s(o,a,d,p)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var Co=new H,_l=new oh,vl=new oh,yl=new oh,Cc=class extends pn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new H){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Co.subVectors(s[0],s[1]).add(s[0]),c=Co);let u=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Co.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Co),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),p),x=Math.pow(u.distanceToSquared(d),p),m=Math.pow(d.distanceToSquared(h),p);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),_l.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,x,m),vl.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,x,m),yl.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,x,m)}else this.curveType==="catmullrom"&&(_l.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),vl.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),yl.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(_l.calc(l),vl.calc(l),yl.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new H().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function ef(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,l=i*a;return(2*e-2*n+r+o)*l+(-3*e+3*n-2*r-o)*a+r*i+e}function b_(i,t){let e=1-i;return e*e*t}function S_(i,t){return 2*(1-i)*i*t}function w_(i,t){return i*i*t}function yr(i,t,e,n){return b_(i,t)+S_(i,e)+w_(i,n)}function E_(i,t){let e=1-i;return e*e*e*t}function T_(i,t){let e=1-i;return 3*e*e*i*t}function A_(i,t){return 3*(1-i)*i*i*t}function R_(i,t){return i*i*i*t}function Mr(i,t,e,n,s){return E_(i,t)+T_(i,e)+A_(i,n)+R_(i,s)}var $o=class extends pn{constructor(t=new ct,e=new ct,n=new ct,s=new ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new ct){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Mr(t,s.x,r.x,o.x,a.x),Mr(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ic=class extends pn{constructor(t=new H,e=new H,n=new H,s=new H){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new H){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Mr(t,s.x,r.x,o.x,a.x),Mr(t,s.y,r.y,o.y,a.y),Mr(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ko=class extends pn{constructor(t=new ct,e=new ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ct){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Pc=class extends pn{constructor(t=new H,e=new H){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new H){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new H){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},jo=class extends pn{constructor(t=new ct,e=new ct,n=new ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ct){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(yr(t,s.x,r.x,o.x),yr(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Lc=class extends pn{constructor(t=new H,e=new H,n=new H){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new H){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(yr(t,s.x,r.x,o.x),yr(t,s.y,r.y,o.y),yr(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Qo=class extends pn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ct){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(ef(a,l.x,c.x,h.x,u.x),ef(a,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new ct().fromArray(s))}return this}},Dc=Object.freeze({__proto__:null,ArcCurve:Rc,CatmullRomCurve3:Cc,CubicBezierCurve:$o,CubicBezierCurve3:Ic,EllipseCurve:Pr,LineCurve:Ko,LineCurve3:Pc,QuadraticBezierCurve:jo,QuadraticBezierCurve3:Lc,SplineCurve:Qo}),Uc=class extends pn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Dc[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new Dc[s.type]().fromJSON(s))}return this}},mn=class extends Uc{constructor(t){super(),this.type="Path",this.currentPoint=new ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Ko(this.currentPoint.clone(),new ct(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new jo(this.currentPoint.clone(),new ct(t,e),new ct(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){let a=new $o(this.currentPoint.clone(),new ct(t,e),new ct(n,s),new ct(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Qo(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,o,a,l),this}absellipse(t,e,n,s,r,o,a,l){let c=new Pr(t,e,n,s,r,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Lr=class i extends Se{constructor(t=[new ct(0,-.5),new ct(.5,0),new ct(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Oe(s,0,Math.PI*2);let r=[],o=[],a=[],l=[],c=[],h=1/e,u=new H,d=new ct,p=new H,g=new H,x=new H,m=0,f=0;for(let A=0;A<=t.length-1;A++)switch(A){case 0:m=t[A+1].x-t[A].x,f=t[A+1].y-t[A].y,p.x=f*1,p.y=-m,p.z=f*0,x.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case t.length-1:l.push(x.x,x.y,x.z);break;default:m=t[A+1].x-t[A].x,f=t[A+1].y-t[A].y,p.x=f*1,p.y=-m,p.z=f*0,g.copy(p),p.x+=x.x,p.y+=x.y,p.z+=x.z,p.normalize(),l.push(p.x,p.y,p.z),x.copy(g)}for(let A=0;A<=e;A++){let v=n+A*h*s,_=Math.sin(v),z=Math.cos(v);for(let P=0;P<=t.length-1;P++){u.x=t[P].x*_,u.y=t[P].y,u.z=t[P].x*z,o.push(u.x,u.y,u.z),d.x=A/e,d.y=P/(t.length-1),a.push(d.x,d.y);let N=l[3*P+0]*_,F=l[3*P+1],T=l[3*P+0]*z;c.push(N,F,T)}}for(let A=0;A<e;A++)for(let v=0;v<t.length-1;v++){let _=v+A*t.length,z=_,P=_+t.length,N=_+t.length+1,F=_+1;r.push(z,P,F),r.push(N,F,P)}this.setIndex(r),this.setAttribute("position",new ne(o,3)),this.setAttribute("uv",new ne(a,2)),this.setAttribute("normal",new ne(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var ta=class i extends Se{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],l=[],c=new H,h=new ct;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let p=n+u/e*s;c.x=t*Math.cos(p),c.y=t*Math.sin(p),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/t+1)/2,h.y=(o[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ne(o,3)),this.setAttribute("normal",new ne(a,3)),this.setAttribute("uv",new ne(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},nn=class i extends Se{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],p=[],g=0,x=[],m=n/2,f=0;A(),o===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new ne(u,3)),this.setAttribute("normal",new ne(d,3)),this.setAttribute("uv",new ne(p,2));function A(){let _=new H,z=new H,P=0,N=(e-t)/n;for(let F=0;F<=r;F++){let T=[],b=F/r,B=b*(e-t)+t;for(let q=0;q<=s;q++){let K=q/s,D=K*l+a,W=Math.sin(D),k=Math.cos(D);z.x=B*W,z.y=-b*n+m,z.z=B*k,u.push(z.x,z.y,z.z),_.set(W,N,k).normalize(),d.push(_.x,_.y,_.z),p.push(K,1-b),T.push(g++)}x.push(T)}for(let F=0;F<s;F++)for(let T=0;T<r;T++){let b=x[T][F],B=x[T+1][F],q=x[T+1][F+1],K=x[T][F+1];(t>0||T!==0)&&(h.push(b,B,K),P+=3),(e>0||T!==r-1)&&(h.push(B,q,K),P+=3)}c.addGroup(f,P,0),f+=P}function v(_){let z=g,P=new ct,N=new H,F=0,T=_===!0?t:e,b=_===!0?1:-1;for(let q=1;q<=s;q++)u.push(0,m*b,0),d.push(0,b,0),p.push(.5,.5),g++;let B=g;for(let q=0;q<=s;q++){let D=q/s*l+a,W=Math.cos(D),k=Math.sin(D);N.x=T*k,N.y=m*b,N.z=T*W,u.push(N.x,N.y,N.z),d.push(0,b,0),P.x=W*.5+.5,P.y=k*.5*b+.5,p.push(P.x,P.y),g++}for(let q=0;q<s;q++){let K=z+q,D=B+q;_===!0?h.push(D,D+1,K):h.push(D+1,D,K),F+=3}c.addGroup(f,F,_===!0?1:2),f+=F}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ea=class i extends nn{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var dn=class extends mn{constructor(t){super(t),this.uuid=zs(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new mn().fromJSON(s))}return this}},C_={triangulate:function(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Nf(i,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c,h,u,d,p;if(n&&(r=U_(i,t,r,e)),i.length>80*e){a=c=i[0],l=h=i[1];for(let g=e;g<s;g+=e)u=i[g],d=i[g+1],u<a&&(a=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);p=Math.max(c-a,h-l),p=p!==0?32767/p:0}return Dr(r,o,e,a,l,p,0),o}};function Nf(i,t,e,n,s){let r,o;if(s===X_(i,t,e,n)>0)for(r=t;r<e;r+=n)o=nf(r,i[r],i[r+1],o);else for(r=e-n;r>=t;r-=n)o=nf(r,i[r],i[r+1],o);return o&&ma(o,o.next)&&(Nr(o),o=o.next),o}function ji(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(ma(e,e.next)||Me(e.prev,e,e.next)===0)){if(Nr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Dr(i,t,e,n,s,r,o){if(!i)return;!o&&r&&z_(i,n,s,r);let a=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?P_(i,n,s,r):I_(i)){t.push(l.i/e|0),t.push(i.i/e|0),t.push(c.i/e|0),Nr(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=L_(ji(i),t,e),Dr(i,t,e,n,s,r,2)):o===2&&D_(i,t,e,n,s,r):Dr(ji(i),t,e,n,s,r,1);break}}}function I_(i){let t=i.prev,e=i,n=i.next;if(Me(t,e,n)>=0)return!1;let s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,h=s<r?s<o?s:o:r<o?r:o,u=a<l?a<c?a:c:l<c?l:c,d=s>r?s>o?s:o:r>o?r:o,p=a>l?a>c?a:c:l>c?l:c,g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=p&&Es(s,a,r,l,o,c,g.x,g.y)&&Me(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function P_(i,t,e,n){let s=i.prev,r=i,o=i.next;if(Me(s,r,o)>=0)return!1;let a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,d=o.y,p=a<l?a<c?a:c:l<c?l:c,g=h<u?h<d?h:d:u<d?u:d,x=a>l?a>c?a:c:l>c?l:c,m=h>u?h>d?h:d:u>d?u:d,f=Nc(p,g,t,e,n),A=Nc(x,m,t,e,n),v=i.prevZ,_=i.nextZ;for(;v&&v.z>=f&&_&&_.z<=A;){if(v.x>=p&&v.x<=x&&v.y>=g&&v.y<=m&&v!==s&&v!==o&&Es(a,h,l,u,c,d,v.x,v.y)&&Me(v.prev,v,v.next)>=0||(v=v.prevZ,_.x>=p&&_.x<=x&&_.y>=g&&_.y<=m&&_!==s&&_!==o&&Es(a,h,l,u,c,d,_.x,_.y)&&Me(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;v&&v.z>=f;){if(v.x>=p&&v.x<=x&&v.y>=g&&v.y<=m&&v!==s&&v!==o&&Es(a,h,l,u,c,d,v.x,v.y)&&Me(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;_&&_.z<=A;){if(_.x>=p&&_.x<=x&&_.y>=g&&_.y<=m&&_!==s&&_!==o&&Es(a,h,l,u,c,d,_.x,_.y)&&Me(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function L_(i,t,e){let n=i;do{let s=n.prev,r=n.next.next;!ma(s,r)&&Ff(s,n,n.next,r)&&Ur(s,r)&&Ur(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),Nr(n),Nr(n.next),n=i=r),n=n.next}while(n!==i);return ji(n)}function D_(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&V_(o,a)){let l=Of(o,a);o=ji(o,o.next),l=ji(l,l.next),Dr(o,t,e,n,s,r,0),Dr(l,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function U_(i,t,e,n){let s=[],r,o,a,l,c;for(r=0,o=t.length;r<o;r++)a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=Nf(i,a,l,n,!1),c===c.next&&(c.steiner=!0),s.push(H_(c));for(s.sort(N_),r=0;r<s.length;r++)e=F_(s[r],e);return e}function N_(i,t){return i.x-t.x}function F_(i,t){let e=O_(i,t);if(!e)return t;let n=Of(e,i);return ji(n,n.next),ji(e,e.next)}function O_(i,t){let e=t,n=-1/0,s,r=i.x,o=i.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){let d=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=r&&d>n&&(n=d,s=e.x<e.next.x?e:e.next,d===r))return s}e=e.next}while(e!==t);if(!s)return null;let a=s,l=s.x,c=s.y,h=1/0,u;e=s;do r>=e.x&&e.x>=l&&r!==e.x&&Es(o<c?r:n,o,l,c,o<c?n:r,o,e.x,e.y)&&(u=Math.abs(o-e.y)/(r-e.x),Ur(e,i)&&(u<h||u===h&&(e.x>s.x||e.x===s.x&&B_(s,e)))&&(s=e,h=u)),e=e.next;while(e!==a);return s}function B_(i,t){return Me(i.prev,i,t.prev)<0&&Me(t.next,i,i.next)<0}function z_(i,t,e,n){let s=i;do s.z===0&&(s.z=Nc(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,k_(s)}function k_(i){let t,e,n,s,r,o,a,l,c=1;do{for(e=i,i=null,r=null,o=0;e;){for(o++,n=e,a=0,t=0;t<c&&(a++,n=n.nextZ,!!n);t++);for(l=c;a>0||l>0&&n;)a!==0&&(l===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,a--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,c*=2}while(o>1);return i}function Nc(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function H_(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Es(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function V_(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!G_(i,t)&&(Ur(i,t)&&Ur(t,i)&&W_(i,t)&&(Me(i.prev,i,t.prev)||Me(i,t.prev,t))||ma(i,t)&&Me(i.prev,i,i.next)>0&&Me(t.prev,t,t.next)>0)}function Me(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function ma(i,t){return i.x===t.x&&i.y===t.y}function Ff(i,t,e,n){let s=Po(Me(i,t,e)),r=Po(Me(i,t,n)),o=Po(Me(e,n,i)),a=Po(Me(e,n,t));return!!(s!==r&&o!==a||s===0&&Io(i,e,t)||r===0&&Io(i,n,t)||o===0&&Io(e,i,n)||a===0&&Io(e,t,n))}function Io(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Po(i){return i>0?1:i<0?-1:0}function G_(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Ff(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Ur(i,t){return Me(i.prev,i,i.next)<0?Me(i,t,i.next)>=0&&Me(i,i.prev,t)>=0:Me(i,t,i.prev)<0||Me(i,i.next,t)<0}function W_(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Of(i,t){let e=new Fc(i.i,i.x,i.y),n=new Fc(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function nf(i,t,e,n){let s=new Fc(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Nr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Fc(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function X_(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var xi=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];sf(t),rf(n,t);let o=t.length;e.forEach(sf);for(let l=0;l<e.length;l++)s.push(o),o+=e[l].length,rf(n,e[l]);let a=C_.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function sf(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function rf(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Si=class i extends Se{constructor(t=new dn([new ct(.5,.5),new ct(-.5,.5),new ct(-.5,-.5),new ct(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let a=0,l=t.length;a<l;a++){let c=t[a];o(c)}this.setAttribute("position",new ne(s,3)),this.setAttribute("uv",new ne(r,2)),this.computeVertexNormals();function o(a){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,p=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:p-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,f=e.extrudePath,A=e.UVGenerator!==void 0?e.UVGenerator:q_,v,_=!1,z,P,N,F;f&&(v=f.getSpacedPoints(h),_=!0,d=!1,z=f.computeFrenetFrames(h,!1),P=new H,N=new H,F=new H),d||(m=0,p=0,g=0,x=0);let T=a.extractPoints(c),b=T.shape,B=T.holes;if(!xi.isClockWise(b)){b=b.reverse();for(let Z=0,et=B.length;Z<et;Z++){let S=B[Z];xi.isClockWise(S)&&(B[Z]=S.reverse())}}let K=xi.triangulateShape(b,B),D=b;for(let Z=0,et=B.length;Z<et;Z++){let S=B[Z];b=b.concat(S)}function W(Z,et,S){return et||console.error("THREE.ExtrudeGeometry: vec does not exist"),Z.clone().addScaledVector(et,S)}let k=b.length,G=K.length;function L(Z,et,S){let st,nt,dt,O=Z.x-et.x,U=Z.y-et.y,ft=S.x-Z.x,C=S.y-Z.y,M=O*O+U*U,tt=O*C-U*ft;if(Math.abs(tt)>Number.EPSILON){let lt=Math.sqrt(M),xt=Math.sqrt(ft*ft+C*C),pt=et.x-U/lt,Nt=et.y+O/lt,wt=S.x-C/xt,Rt=S.y+ft/xt,Yt=((wt-pt)*C-(Rt-Nt)*ft)/(O*C-U*ft);st=pt+O*Yt-Z.x,nt=Nt+U*Yt-Z.y;let yt=st*st+nt*nt;if(yt<=2)return new ct(st,nt);dt=Math.sqrt(yt/2)}else{let lt=!1;O>Number.EPSILON?ft>Number.EPSILON&&(lt=!0):O<-Number.EPSILON?ft<-Number.EPSILON&&(lt=!0):Math.sign(U)===Math.sign(C)&&(lt=!0),lt?(st=-U,nt=O,dt=Math.sqrt(M)):(st=O,nt=U,dt=Math.sqrt(M/2))}return new ct(st/dt,nt/dt)}let Q=[];for(let Z=0,et=D.length,S=et-1,st=Z+1;Z<et;Z++,S++,st++)S===et&&(S=0),st===et&&(st=0),Q[Z]=L(D[Z],D[S],D[st]);let rt=[],mt,vt=Q.concat();for(let Z=0,et=B.length;Z<et;Z++){let S=B[Z];mt=[];for(let st=0,nt=S.length,dt=nt-1,O=st+1;st<nt;st++,dt++,O++)dt===nt&&(dt=0),O===nt&&(O=0),mt[st]=L(S[st],S[dt],S[O]);rt.push(mt),vt=vt.concat(mt)}for(let Z=0;Z<m;Z++){let et=Z/m,S=p*Math.cos(et*Math.PI/2),st=g*Math.sin(et*Math.PI/2)+x;for(let nt=0,dt=D.length;nt<dt;nt++){let O=W(D[nt],Q[nt],st);y(O.x,O.y,-S)}for(let nt=0,dt=B.length;nt<dt;nt++){let O=B[nt];mt=rt[nt];for(let U=0,ft=O.length;U<ft;U++){let C=W(O[U],mt[U],st);y(C.x,C.y,-S)}}}let St=g+x;for(let Z=0;Z<k;Z++){let et=d?W(b[Z],vt[Z],St):b[Z];_?(N.copy(z.normals[0]).multiplyScalar(et.x),P.copy(z.binormals[0]).multiplyScalar(et.y),F.copy(v[0]).add(N).add(P),y(F.x,F.y,F.z)):y(et.x,et.y,0)}for(let Z=1;Z<=h;Z++)for(let et=0;et<k;et++){let S=d?W(b[et],vt[et],St):b[et];_?(N.copy(z.normals[Z]).multiplyScalar(S.x),P.copy(z.binormals[Z]).multiplyScalar(S.y),F.copy(v[Z]).add(N).add(P),y(F.x,F.y,F.z)):y(S.x,S.y,u/h*Z)}for(let Z=m-1;Z>=0;Z--){let et=Z/m,S=p*Math.cos(et*Math.PI/2),st=g*Math.sin(et*Math.PI/2)+x;for(let nt=0,dt=D.length;nt<dt;nt++){let O=W(D[nt],Q[nt],st);y(O.x,O.y,u+S)}for(let nt=0,dt=B.length;nt<dt;nt++){let O=B[nt];mt=rt[nt];for(let U=0,ft=O.length;U<ft;U++){let C=W(O[U],mt[U],st);_?y(C.x,C.y+v[h-1].y,v[h-1].x+S):y(C.x,C.y,u+S)}}}I(),E();function I(){let Z=s.length/3;if(d){let et=0,S=k*et;for(let st=0;st<G;st++){let nt=K[st];V(nt[2]+S,nt[1]+S,nt[0]+S)}et=h+m*2,S=k*et;for(let st=0;st<G;st++){let nt=K[st];V(nt[0]+S,nt[1]+S,nt[2]+S)}}else{for(let et=0;et<G;et++){let S=K[et];V(S[2],S[1],S[0])}for(let et=0;et<G;et++){let S=K[et];V(S[0]+k*h,S[1]+k*h,S[2]+k*h)}}n.addGroup(Z,s.length/3-Z,0)}function E(){let Z=s.length/3,et=0;w(D,et),et+=D.length;for(let S=0,st=B.length;S<st;S++){let nt=B[S];w(nt,et),et+=nt.length}n.addGroup(Z,s.length/3-Z,1)}function w(Z,et){let S=Z.length;for(;--S>=0;){let st=S,nt=S-1;nt<0&&(nt=Z.length-1);for(let dt=0,O=h+m*2;dt<O;dt++){let U=k*dt,ft=k*(dt+1),C=et+st+U,M=et+nt+U,tt=et+nt+ft,lt=et+st+ft;it(C,M,tt,lt)}}}function y(Z,et,S){l.push(Z),l.push(et),l.push(S)}function V(Z,et,S){X(Z),X(et),X(S);let st=s.length/3,nt=A.generateTopUV(n,s,st-3,st-2,st-1);ht(nt[0]),ht(nt[1]),ht(nt[2])}function it(Z,et,S,st){X(Z),X(et),X(st),X(et),X(S),X(st);let nt=s.length/3,dt=A.generateSideWallUV(n,s,nt-6,nt-3,nt-2,nt-1);ht(dt[0]),ht(dt[1]),ht(dt[3]),ht(dt[1]),ht(dt[2]),ht(dt[3])}function X(Z){s.push(l[Z*3+0]),s.push(l[Z*3+1]),s.push(l[Z*3+2])}function ht(Z){r.push(Z.x),r.push(Z.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Y_(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,o=t.shapes.length;r<o;r++){let a=e[t.shapes[r]];n.push(a)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Dc[s.type]().fromJSON(s)),new i(n,t.options)}},q_={generateTopUV:function(i,t,e,n,s){let r=t[e*3],o=t[e*3+1],a=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new ct(r,o),new ct(a,l),new ct(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){let o=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[s*3],p=t[s*3+1],g=t[s*3+2],x=t[r*3],m=t[r*3+1],f=t[r*3+2];return Math.abs(a-h)<Math.abs(o-c)?[new ct(o,1-l),new ct(c,1-u),new ct(d,1-g),new ct(x,1-f)]:[new ct(a,1-l),new ct(h,1-u),new ct(p,1-g),new ct(m,1-f)]}};function Y_(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var Sn=class i extends Se{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new H,d=new H,p=[],g=[],x=[],m=[];for(let f=0;f<=n;f++){let A=[],v=f/n,_=0;f===0&&o===0?_=.5/e:f===n&&l===Math.PI&&(_=-.5/e);for(let z=0;z<=e;z++){let P=z/e;u.x=-t*Math.cos(s+P*r)*Math.sin(o+v*a),u.y=t*Math.cos(o+v*a),u.z=t*Math.sin(s+P*r)*Math.sin(o+v*a),g.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),m.push(P+_,1-v),A.push(c++)}h.push(A)}for(let f=0;f<n;f++)for(let A=0;A<e;A++){let v=h[f][A+1],_=h[f][A],z=h[f+1][A],P=h[f+1][A+1];(f!==0||o>0)&&p.push(v,_,P),(f!==n-1||l<Math.PI)&&p.push(_,z,P)}this.setIndex(p),this.setAttribute("position",new ne(g,3)),this.setAttribute("normal",new ne(x,3)),this.setAttribute("uv",new ne(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var wi=class i extends Se{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],l=[],c=[],h=new H,u=new H,d=new H;for(let p=0;p<=n;p++)for(let g=0;g<=s;g++){let x=g/s*r,m=p/n*Math.PI*2;u.x=(t+e*Math.cos(m))*Math.cos(x),u.y=(t+e*Math.cos(m))*Math.sin(x),u.z=e*Math.sin(m),a.push(u.x,u.y,u.z),h.x=t*Math.cos(x),h.y=t*Math.sin(x),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(g/s),c.push(p/n)}for(let p=1;p<=n;p++)for(let g=1;g<=s;g++){let x=(s+1)*p+g-1,m=(s+1)*(p-1)+g-1,f=(s+1)*(p-1)+g,A=(s+1)*p+g;o.push(x,m,A),o.push(m,f,A)}this.setIndex(o),this.setAttribute("position",new ne(a,3)),this.setAttribute("normal",new ne(l,3)),this.setAttribute("uv",new ne(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var Ke=class extends Mi{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Ht(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ht(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ef,this.normalScale=new ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Lo(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Z_(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Bs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Oc=class extends Bs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:eu,endingEnd:eu}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case nu:r=t,a=2*e-n;break;case iu:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case nu:o=t,l=2*n-e;break;case iu:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,g=(n-e)/(s-e),x=g*g,m=x*g,f=-d*m+2*d*x-d*g,A=(1+d)*m+(-1.5-2*d)*x+(-.5+d)*g+1,v=(-1-p)*m+(1.5+p)*x+.5*g,_=p*m-p*x;for(let z=0;z!==a;++z)r[z]=f*o[h+z]+A*o[c+z]+v*o[l+z]+_*o[u+z];return r}},Bc=class extends Bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*u+o[l+d]*h;return r}},zc=class extends Bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},wn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Lo(e,this.TimeBufferType),this.values=Lo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Lo(t.times,Array),values:Lo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new zc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Bc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Oc(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Bo:e=this.InterpolantFactoryMethodDiscrete;break;case ac:e=this.InterpolantFactoryMethodLinear;break;case Ga:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Bo;case this.InterpolantFactoryMethodLinear:return ac;case this.InterpolantFactoryMethodSmooth:return Ga}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&Z_(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Ga,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(s)l=!0;else{let u=a*n,d=u-n,p=u+n;for(let g=0;g!==n;++g){let x=e[u+g];if(x!==e[d+g]||x!==e[p+g]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let u=a*n,d=o*n;for(let p=0;p!==n;++p)e[d+p]=e[u+p]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};wn.prototype.TimeBufferType=Float32Array;wn.prototype.ValueBufferType=Float32Array;wn.prototype.DefaultInterpolation=ac;var Qi=class extends wn{constructor(t,e,n){super(t,e,n)}};Qi.prototype.ValueTypeName="bool";Qi.prototype.ValueBufferType=Array;Qi.prototype.DefaultInterpolation=Bo;Qi.prototype.InterpolantFactoryMethodLinear=void 0;Qi.prototype.InterpolantFactoryMethodSmooth=void 0;var kc=class extends wn{};kc.prototype.ValueTypeName="color";var Hc=class extends wn{};Hc.prototype.ValueTypeName="number";var Vc=class extends Bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let h=c+a;c!==h;c+=4)vi.slerpFlat(r,0,o,c-a,o,c,l);return r}},na=class extends wn{InterpolantFactoryMethodLinear(t){return new Vc(this.times,this.values,this.getValueSize(),t)}};na.prototype.ValueTypeName="quaternion";na.prototype.InterpolantFactoryMethodSmooth=void 0;var ts=class extends wn{constructor(t,e,n){super(t,e,n)}};ts.prototype.ValueTypeName="string";ts.prototype.ValueBufferType=Array;ts.prototype.DefaultInterpolation=Bo;ts.prototype.InterpolantFactoryMethodLinear=void 0;ts.prototype.InterpolantFactoryMethodSmooth=void 0;var Gc=class extends wn{};Gc.prototype.ValueTypeName="vector";var ia={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(this.files[i]=t)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},Fr=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let p=c[u],g=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null}}},J_=new Fr,Ei=class{constructor(t){this.manager=t!==void 0?t:J_,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Ei.DEFAULT_MATERIAL_NAME="__DEFAULT";var jn={},Wc=class extends Error{constructor(t,e){super(t),this.response=e}},sa=class extends Ei{constructor(t){super(t)}load(t,e,n,s){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=ia.get(t);if(r!==void 0)return this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0),r;if(jn[t]!==void 0){jn[t].push({onLoad:e,onProgress:n,onError:s});return}jn[t]=[],jn[t].push({onLoad:e,onProgress:n,onError:s});let o=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream=="undefined"||c.body===void 0||c.body.getReader===void 0)return c;let h=jn[t],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),p=d?parseInt(d):0,g=p!==0,x=0,m=new ReadableStream({start(f){A();function A(){u.read().then(({done:v,value:_})=>{if(v)f.close();else{x+=_.byteLength;let z=new ProgressEvent("progress",{lengthComputable:g,loaded:x,total:p});for(let P=0,N=h.length;P<N;P++){let F=h[P];F.onProgress&&F.onProgress(z)}f.enqueue(_),A()}},v=>{f.error(v)})}}});return new Response(m)}else throw new Wc(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return c.json();default:if(a===void 0)return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),d=u&&u[1]?u[1].toLowerCase():void 0,p=new TextDecoder(d);return c.arrayBuffer().then(g=>p.decode(g))}}}).then(c=>{ia.add(t,c);let h=jn[t];delete jn[t];for(let u=0,d=h.length;u<d;u++){let p=h[u];p.onLoad&&p.onLoad(c)}}).catch(c=>{let h=jn[t];if(h===void 0)throw this.manager.itemError(t),c;delete jn[t];for(let u=0,d=h.length;u<d;u++){let p=h[u];p.onError&&p.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}};var Xc=class extends Ei{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=ia.get(t);if(o!==void 0)return r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0),o;let a=wr("img");function l(){h(),ia.add(t,this),e&&e(this),r.manager.itemEnd(t)}function c(u){h(),s&&s(u),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(t),a.src=t,a}};var ra=class extends Ei{constructor(t){super(t)}load(t,e,n,s){let r=new tn,o=new Xc(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}},Or=class extends Ne{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ht(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},oa=class extends Or{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ne.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ht(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},Ml=new de,of=new H,af=new H,aa=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ct(512,512),this.map=null,this.mapPass=null,this.matrix=new de,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ar,this._frameExtents=new ct(1,1),this._viewportCount=1,this._viewports=[new fe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;of.setFromMatrixPosition(t.matrixWorld),e.position.copy(of),af.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(af),e.updateMatrixWorld(),Ml.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ml),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Ml)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var lf=new de,gr=new H,bl=new H,qc=class extends aa{constructor(){super(new Ze(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ct(4,2),this._viewportCount=6,this._viewports=[new fe(2,1,1,1),new fe(0,1,1,1),new fe(3,1,1,1),new fe(1,1,1,1),new fe(3,0,1,1),new fe(1,0,1,1)],this._cubeDirections=[new H(1,0,0),new H(-1,0,0),new H(0,0,1),new H(0,0,-1),new H(0,1,0),new H(0,-1,0)],this._cubeUps=[new H(0,1,0),new H(0,1,0),new H(0,1,0),new H(0,1,0),new H(0,0,1),new H(0,0,-1)]}updateMatrices(t,e=0){let n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),gr.setFromMatrixPosition(t.matrixWorld),n.position.copy(gr),bl.copy(n.position),bl.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(bl),n.updateMatrixWorld(),s.makeTranslation(-gr.x,-gr.y,-gr.z),lf.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(lf)}},Br=class extends Or{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new qc}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},Yc=class extends aa{constructor(){super(new Fs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},zr=class extends Or{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ne.DEFAULT_UP),this.updateMatrix(),this.target=new Ne,this.shadow=new Yc}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var la=class{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=cf(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let e=cf();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}};function cf(){return performance.now()}var ah="\\[\\]\\.:\\/",$_=new RegExp("["+ah+"]","g"),lh="[^"+ah+"]",K_="[^"+ah.replace("\\.","")+"]",j_=/((?:WC+[\/:])*)/.source.replace("WC",lh),Q_=/(WCOD+)?/.source.replace("WCOD",K_),tv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",lh),ev=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",lh),nv=new RegExp("^"+j_+Q_+tv+ev+"$"),iv=["material","materials","bones","map"],Zc=class{constructor(t,e,n){let s=n||ye.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ye=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace($_,"")}static parseTrackName(t){let e=nv.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);iv.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ye.Composite=Zc;ye.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ye.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ye.prototype.GetterByBindingType=[ye.prototype._getValue_direct,ye.prototype._getValue_array,ye.prototype._getValue_arrayElement,ye.prototype._getValue_toArray];ye.prototype.SetterByBindingTypeAndVersioning=[[ye.prototype._setValue_direct,ye.prototype._setValue_direct_setNeedsUpdate,ye.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_array,ye.prototype._setValue_array_setNeedsUpdate,ye.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_arrayElement,ye.prototype._setValue_arrayElement_setNeedsUpdate,ye.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_fromArray,ye.prototype._setValue_fromArray_setNeedsUpdate,ye.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var uy=new Float32Array(1);var hf=new de,ca=class{constructor(t,e,n=0,s=1/0){this.ray=new Er(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Tr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return hf.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(hf),this}intersectObject(t,e=!0,n=[]){return Jc(t,this,n,e),n.sort(uf),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Jc(t[s],this,n,e);return n.sort(uf),n}};function uf(i,t){return i.distance-t.distance}function Jc(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)Jc(r[o],t,e,!0)}}var ff=new ct,ha=class{constructor(t=new ct(1/0,1/0),e=new ct(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ff.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ff).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}};var Hn=class{constructor(){this.type="ShapePath",this.color=new Ht,this.subPaths=[],this.currentPath=null}moveTo(t,e){return this.currentPath=new mn,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,n,s){return this.currentPath.quadraticCurveTo(t,e,n,s),this}bezierCurveTo(t,e,n,s,r,o){return this.currentPath.bezierCurveTo(t,e,n,s,r,o),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(t){function e(f){let A=[];for(let v=0,_=f.length;v<_;v++){let z=f[v],P=new dn;P.curves=z.curves,A.push(P)}return A}function n(f,A){let v=A.length,_=!1;for(let z=v-1,P=0;P<v;z=P++){let N=A[z],F=A[P],T=F.x-N.x,b=F.y-N.y;if(Math.abs(b)>Number.EPSILON){if(b<0&&(N=A[P],T=-T,F=A[z],b=-b),f.y<N.y||f.y>F.y)continue;if(f.y===N.y){if(f.x===N.x)return!0}else{let B=b*(f.x-N.x)-T*(f.y-N.y);if(B===0)return!0;if(B<0)continue;_=!_}}else{if(f.y!==N.y)continue;if(F.x<=f.x&&f.x<=N.x||N.x<=f.x&&f.x<=F.x)return!0}}return _}let s=xi.isClockWise,r=this.subPaths;if(r.length===0)return[];let o,a,l,c=[];if(r.length===1)return a=r[0],l=new dn,l.curves=a.curves,c.push(l),c;let h=!s(r[0].getPoints());h=t?!h:h;let u=[],d=[],p=[],g=0,x;d[g]=void 0,p[g]=[];for(let f=0,A=r.length;f<A;f++)a=r[f],x=a.getPoints(),o=s(x),o=t?!o:o,o?(!h&&d[g]&&g++,d[g]={s:new dn,p:x},d[g].s.curves=a.curves,h&&g++,p[g]=[]):p[g].push({h:a,p:x[0]});if(!d[0])return e(r);if(d.length>1){let f=!1,A=0;for(let v=0,_=d.length;v<_;v++)u[v]=[];for(let v=0,_=d.length;v<_;v++){let z=p[v];for(let P=0;P<z.length;P++){let N=z[P],F=!0;for(let T=0;T<d.length;T++)n(N.p,d[T].p)&&(v!==T&&A++,F?(F=!1,u[T].push(N)):f=!0);F&&u[v].push(N)}}A>0&&f===!1&&(p=u)}let m;for(let f=0,A=d.length;f<A;f++){l=d[f].s,c.push(l),m=p[f];for(let v=0,_=m.length;v<_;v++)l.holes.push(m[v].h)}return c}};typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:$c}}));typeof window!="undefined"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=$c);var ga={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var En=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},sv=new Fs(-1,1,1,-1,0,1),ch=class extends Se{constructor(){super(),this.setAttribute("position",new ne([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ne([0,2,0,0,2,0],2))}},rv=new ch,Vs=class{constructor(t){this._mesh=new se(rv,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,sv)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var es=class extends En{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof _e?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=ks.clone(t.uniforms),this.material=new _e({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new Vs(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var kr=class extends En{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let s=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},xa=class extends En{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var _a=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new ct);this._width=n.width,this._height=n.height,e=new ke(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:cn}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new es(ga),this.copyPass.material.blending=Fn,this.clock=new la}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),o.needsSwap){if(n){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}kr!==void 0&&(o instanceof kr?n=!0:o instanceof xa&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new ct);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var va=class extends En{constructor(t,e,n=null,s=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Ht}render(t,e,n){let s=t.autoClear;t.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),t.autoClear=s}};var zf={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Ht(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var Gs=class i extends En{constructor(t,e,n,s){super(),this.strength=e!==void 0?e:1,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new ct(t.x,t.y):new ct(256,256),this.clearColor=new Ht(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new ke(r,o,{type:cn}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){let d=new ke(r,o,{type:cn});d.texture.name="UnrealBloomPass.h"+u,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);let p=new ke(r,o,{type:cn});p.texture.name="UnrealBloomPass.v"+u,p.texture.generateMipmaps=!1,this.renderTargetsVertical.push(p),r=Math.round(r/2),o=Math.round(o/2)}let a=zf;this.highPassUniforms=ks.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new _e({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new ct(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new H(1,1,1),new H(1,1,1),new H(1,1,1),new H(1,1,1),new H(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let h=ga;this.copyUniforms=ks.clone(h.uniforms),this.blendMaterial=new _e({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:ni,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Ht,this.oldClearAlpha=1,this.basic=new kn,this.fsQuad=new Vs(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new ct(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,r){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),a=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(n),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=o}getSeperableBlurMaterial(t){let e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new _e({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new ct(.5,.5)},direction:{value:new ct(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new _e({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}};Gs.BlurDirectionX=new ct(1,0);Gs.BlurDirectionY=new ct(0,1);var ov=Ye,Hr=class i extends Ei{constructor(t){super(t),this.defaultDPI=90,this.defaultUnit="px"}load(t,e,n,s){let r=this,o=new sa(r.manager);o.setPath(r.path),o.setRequestHeader(r.requestHeader),o.setWithCredentials(r.withCredentials),o.load(t,function(a){try{e(r.parse(a))}catch(l){s?s(l):console.error(l),r.manager.itemError(t)}},n,s)}parse(t){let e=this;function n(I,E){if(I.nodeType!==1)return;let w=_(I),y=!1,V=null;switch(I.nodeName){case"svg":E=g(I,E);break;case"style":r(I);break;case"g":E=g(I,E);break;case"path":E=g(I,E),I.hasAttribute("d")&&(V=s(I));break;case"rect":E=g(I,E),V=l(I);break;case"polygon":E=g(I,E),V=c(I);break;case"polyline":E=g(I,E),V=h(I);break;case"circle":E=g(I,E),V=u(I);break;case"ellipse":E=g(I,E),V=d(I);break;case"line":E=g(I,E),V=p(I);break;case"defs":y=!0;break;case"use":E=g(I,E);let ht=(I.getAttributeNS("http://www.w3.org/1999/xlink","href")||"").substring(1),Z=I.viewportElement.getElementById(ht);Z?n(Z,E):console.warn("SVGLoader: 'use node' references non-existent node id: "+ht);break;default:}V&&(E.fill!==void 0&&E.fill!=="none"&&V.color.setStyle(E.fill,ov),P(V,mt),q.push(V),V.userData={node:I,style:E});let it=I.childNodes;for(let X=0;X<it.length;X++){let ht=it[X];y&&ht.nodeName!=="style"&&ht.nodeName!=="defs"||n(ht,E)}w&&(D.pop(),D.length>0?mt.copy(D[D.length-1]):mt.identity())}function s(I){let E=new Hn,w=new ct,y=new ct,V=new ct,it=!0,X=!1,ht=I.getAttribute("d");if(ht===""||ht==="none")return null;let Z=ht.match(/[a-df-z][^a-df-z]*/ig);for(let et=0,S=Z.length;et<S;et++){let st=Z[et],nt=st.charAt(0),dt=st.slice(1).trim();it===!0&&(X=!0,it=!1);let O;switch(nt){case"M":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=2)w.x=O[U+0],w.y=O[U+1],y.x=w.x,y.y=w.y,U===0?E.moveTo(w.x,w.y):E.lineTo(w.x,w.y),U===0&&V.copy(w);break;case"H":O=m(dt);for(let U=0,ft=O.length;U<ft;U++)w.x=O[U],y.x=w.x,y.y=w.y,E.lineTo(w.x,w.y),U===0&&X===!0&&V.copy(w);break;case"V":O=m(dt);for(let U=0,ft=O.length;U<ft;U++)w.y=O[U],y.x=w.x,y.y=w.y,E.lineTo(w.x,w.y),U===0&&X===!0&&V.copy(w);break;case"L":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=2)w.x=O[U+0],w.y=O[U+1],y.x=w.x,y.y=w.y,E.lineTo(w.x,w.y),U===0&&X===!0&&V.copy(w);break;case"C":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=6)E.bezierCurveTo(O[U+0],O[U+1],O[U+2],O[U+3],O[U+4],O[U+5]),y.x=O[U+2],y.y=O[U+3],w.x=O[U+4],w.y=O[U+5],U===0&&X===!0&&V.copy(w);break;case"S":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=4)E.bezierCurveTo(x(w.x,y.x),x(w.y,y.y),O[U+0],O[U+1],O[U+2],O[U+3]),y.x=O[U+0],y.y=O[U+1],w.x=O[U+2],w.y=O[U+3],U===0&&X===!0&&V.copy(w);break;case"Q":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=4)E.quadraticCurveTo(O[U+0],O[U+1],O[U+2],O[U+3]),y.x=O[U+0],y.y=O[U+1],w.x=O[U+2],w.y=O[U+3],U===0&&X===!0&&V.copy(w);break;case"T":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=2){let C=x(w.x,y.x),M=x(w.y,y.y);E.quadraticCurveTo(C,M,O[U+0],O[U+1]),y.x=C,y.y=M,w.x=O[U+0],w.y=O[U+1],U===0&&X===!0&&V.copy(w)}break;case"A":O=m(dt,[3,4],7);for(let U=0,ft=O.length;U<ft;U+=7){if(O[U+5]==w.x&&O[U+6]==w.y)continue;let C=w.clone();w.x=O[U+5],w.y=O[U+6],y.x=w.x,y.y=w.y,o(E,O[U],O[U+1],O[U+2],O[U+3],O[U+4],C,w),U===0&&X===!0&&V.copy(w)}break;case"m":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=2)w.x+=O[U+0],w.y+=O[U+1],y.x=w.x,y.y=w.y,U===0?E.moveTo(w.x,w.y):E.lineTo(w.x,w.y),U===0&&V.copy(w);break;case"h":O=m(dt);for(let U=0,ft=O.length;U<ft;U++)w.x+=O[U],y.x=w.x,y.y=w.y,E.lineTo(w.x,w.y),U===0&&X===!0&&V.copy(w);break;case"v":O=m(dt);for(let U=0,ft=O.length;U<ft;U++)w.y+=O[U],y.x=w.x,y.y=w.y,E.lineTo(w.x,w.y),U===0&&X===!0&&V.copy(w);break;case"l":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=2)w.x+=O[U+0],w.y+=O[U+1],y.x=w.x,y.y=w.y,E.lineTo(w.x,w.y),U===0&&X===!0&&V.copy(w);break;case"c":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=6)E.bezierCurveTo(w.x+O[U+0],w.y+O[U+1],w.x+O[U+2],w.y+O[U+3],w.x+O[U+4],w.y+O[U+5]),y.x=w.x+O[U+2],y.y=w.y+O[U+3],w.x+=O[U+4],w.y+=O[U+5],U===0&&X===!0&&V.copy(w);break;case"s":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=4)E.bezierCurveTo(x(w.x,y.x),x(w.y,y.y),w.x+O[U+0],w.y+O[U+1],w.x+O[U+2],w.y+O[U+3]),y.x=w.x+O[U+0],y.y=w.y+O[U+1],w.x+=O[U+2],w.y+=O[U+3],U===0&&X===!0&&V.copy(w);break;case"q":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=4)E.quadraticCurveTo(w.x+O[U+0],w.y+O[U+1],w.x+O[U+2],w.y+O[U+3]),y.x=w.x+O[U+0],y.y=w.y+O[U+1],w.x+=O[U+2],w.y+=O[U+3],U===0&&X===!0&&V.copy(w);break;case"t":O=m(dt);for(let U=0,ft=O.length;U<ft;U+=2){let C=x(w.x,y.x),M=x(w.y,y.y);E.quadraticCurveTo(C,M,w.x+O[U+0],w.y+O[U+1]),y.x=C,y.y=M,w.x=w.x+O[U+0],w.y=w.y+O[U+1],U===0&&X===!0&&V.copy(w)}break;case"a":O=m(dt,[3,4],7);for(let U=0,ft=O.length;U<ft;U+=7){if(O[U+5]==0&&O[U+6]==0)continue;let C=w.clone();w.x+=O[U+5],w.y+=O[U+6],y.x=w.x,y.y=w.y,o(E,O[U],O[U+1],O[U+2],O[U+3],O[U+4],C,w),U===0&&X===!0&&V.copy(w)}break;case"Z":case"z":E.currentPath.autoClose=!0,E.currentPath.curves.length>0&&(w.copy(V),E.currentPath.currentPoint.copy(w),it=!0);break;default:console.warn(st)}X=!1}return E}function r(I){if(!(!I.sheet||!I.sheet.cssRules||!I.sheet.cssRules.length))for(let E=0;E<I.sheet.cssRules.length;E++){let w=I.sheet.cssRules[E];if(w.type!==1)continue;let y=w.selectorText.split(/,/gm).filter(Boolean).map(V=>V.trim());for(let V=0;V<y.length;V++){let it=Object.fromEntries(Object.entries(w.style).filter(([,X])=>X!==""));K[y[V]]=Object.assign(K[y[V]]||{},it)}}}function o(I,E,w,y,V,it,X,ht){if(E==0||w==0){I.lineTo(ht.x,ht.y);return}y=y*Math.PI/180,E=Math.abs(E),w=Math.abs(w);let Z=(X.x-ht.x)/2,et=(X.y-ht.y)/2,S=Math.cos(y)*Z+Math.sin(y)*et,st=-Math.sin(y)*Z+Math.cos(y)*et,nt=E*E,dt=w*w,O=S*S,U=st*st,ft=O/nt+U/dt;if(ft>1){let Yt=Math.sqrt(ft);E=Yt*E,w=Yt*w,nt=E*E,dt=w*w}let C=nt*U+dt*O,M=(nt*dt-C)/C,tt=Math.sqrt(Math.max(0,M));V===it&&(tt=-tt);let lt=tt*E*st/w,xt=-tt*w*S/E,pt=Math.cos(y)*lt-Math.sin(y)*xt+(X.x+ht.x)/2,Nt=Math.sin(y)*lt+Math.cos(y)*xt+(X.y+ht.y)/2,wt=a(1,0,(S-lt)/E,(st-xt)/w),Rt=a((S-lt)/E,(st-xt)/w,(-S-lt)/E,(-st-xt)/w)%(Math.PI*2);I.currentPath.absellipse(pt,Nt,E,w,wt,wt+Rt,it===0,y)}function a(I,E,w,y){let V=I*w+E*y,it=Math.sqrt(I*I+E*E)*Math.sqrt(w*w+y*y),X=Math.acos(Math.max(-1,Math.min(1,V/it)));return I*y-E*w<0&&(X=-X),X}function l(I){let E=v(I.getAttribute("x")||0),w=v(I.getAttribute("y")||0),y=v(I.getAttribute("rx")||I.getAttribute("ry")||0),V=v(I.getAttribute("ry")||I.getAttribute("rx")||0),it=v(I.getAttribute("width")),X=v(I.getAttribute("height")),ht=1-.551915024494,Z=new Hn;return Z.moveTo(E+y,w),Z.lineTo(E+it-y,w),(y!==0||V!==0)&&Z.bezierCurveTo(E+it-y*ht,w,E+it,w+V*ht,E+it,w+V),Z.lineTo(E+it,w+X-V),(y!==0||V!==0)&&Z.bezierCurveTo(E+it,w+X-V*ht,E+it-y*ht,w+X,E+it-y,w+X),Z.lineTo(E+y,w+X),(y!==0||V!==0)&&Z.bezierCurveTo(E+y*ht,w+X,E,w+X-V*ht,E,w+X-V),Z.lineTo(E,w+V),(y!==0||V!==0)&&Z.bezierCurveTo(E,w+V*ht,E+y*ht,w,E+y,w),Z}function c(I){function E(it,X,ht){let Z=v(X),et=v(ht);V===0?y.moveTo(Z,et):y.lineTo(Z,et),V++}let w=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,y=new Hn,V=0;return I.getAttribute("points").replace(w,E),y.currentPath.autoClose=!0,y}function h(I){function E(it,X,ht){let Z=v(X),et=v(ht);V===0?y.moveTo(Z,et):y.lineTo(Z,et),V++}let w=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,y=new Hn,V=0;return I.getAttribute("points").replace(w,E),y.currentPath.autoClose=!1,y}function u(I){let E=v(I.getAttribute("cx")||0),w=v(I.getAttribute("cy")||0),y=v(I.getAttribute("r")||0),V=new mn;V.absarc(E,w,y,0,Math.PI*2);let it=new Hn;return it.subPaths.push(V),it}function d(I){let E=v(I.getAttribute("cx")||0),w=v(I.getAttribute("cy")||0),y=v(I.getAttribute("rx")||0),V=v(I.getAttribute("ry")||0),it=new mn;it.absellipse(E,w,y,V,0,Math.PI*2);let X=new Hn;return X.subPaths.push(it),X}function p(I){let E=v(I.getAttribute("x1")||0),w=v(I.getAttribute("y1")||0),y=v(I.getAttribute("x2")||0),V=v(I.getAttribute("y2")||0),it=new Hn;return it.moveTo(E,w),it.lineTo(y,V),it.currentPath.autoClose=!1,it}function g(I,E){E=Object.assign({},E);let w={};if(I.hasAttribute("class")){let X=I.getAttribute("class").split(/\s/).filter(Boolean).map(ht=>ht.trim());for(let ht=0;ht<X.length;ht++)w=Object.assign(w,K["."+X[ht]])}I.hasAttribute("id")&&(w=Object.assign(w,K["#"+I.getAttribute("id")]));function y(X,ht,Z){Z===void 0&&(Z=function(S){return S.startsWith("url")&&console.warn("SVGLoader: url access in attributes is not implemented."),S}),I.hasAttribute(X)&&(E[ht]=Z(I.getAttribute(X))),w[X]&&(E[ht]=Z(w[X])),I.style&&I.style[X]!==""&&(E[ht]=Z(I.style[X]))}function V(X){return Math.max(0,Math.min(1,v(X)))}function it(X){return Math.max(0,v(X))}return y("fill","fill"),y("fill-opacity","fillOpacity",V),y("fill-rule","fillRule"),y("opacity","opacity",V),y("stroke","stroke"),y("stroke-opacity","strokeOpacity",V),y("stroke-width","strokeWidth",it),y("stroke-linejoin","strokeLineJoin"),y("stroke-linecap","strokeLineCap"),y("stroke-miterlimit","strokeMiterLimit",it),y("visibility","visibility"),E}function x(I,E){return I-(E-I)}function m(I,E,w){if(typeof I!="string")throw new TypeError("Invalid input: "+typeof I);let y={SEPARATOR:/[ \t\r\n\,.\-+]/,WHITESPACE:/[ \t\r\n]/,DIGIT:/[\d]/,SIGN:/[-+]/,POINT:/\./,COMMA:/,/,EXP:/e/i,FLAGS:/[01]/},V=0,it=1,X=2,ht=3,Z=V,et=!0,S="",st="",nt=[];function dt(C,M,tt){let lt=new SyntaxError('Unexpected character "'+C+'" at index '+M+".");throw lt.partial=tt,lt}function O(){S!==""&&(st===""?nt.push(Number(S)):nt.push(Number(S)*Math.pow(10,Number(st)))),S="",st=""}let U,ft=I.length;for(let C=0;C<ft;C++){if(U=I[C],Array.isArray(E)&&E.includes(nt.length%w)&&y.FLAGS.test(U)){Z=it,S=U,O();continue}if(Z===V){if(y.WHITESPACE.test(U))continue;if(y.DIGIT.test(U)||y.SIGN.test(U)){Z=it,S=U;continue}if(y.POINT.test(U)){Z=X,S=U;continue}y.COMMA.test(U)&&(et&&dt(U,C,nt),et=!0)}if(Z===it){if(y.DIGIT.test(U)){S+=U;continue}if(y.POINT.test(U)){S+=U,Z=X;continue}if(y.EXP.test(U)){Z=ht;continue}y.SIGN.test(U)&&S.length===1&&y.SIGN.test(S[0])&&dt(U,C,nt)}if(Z===X){if(y.DIGIT.test(U)){S+=U;continue}if(y.EXP.test(U)){Z=ht;continue}y.POINT.test(U)&&S[S.length-1]==="."&&dt(U,C,nt)}if(Z===ht){if(y.DIGIT.test(U)){st+=U;continue}if(y.SIGN.test(U)){if(st===""){st+=U;continue}st.length===1&&y.SIGN.test(st)&&dt(U,C,nt)}}y.WHITESPACE.test(U)?(O(),Z=V,et=!1):y.COMMA.test(U)?(O(),Z=V,et=!0):y.SIGN.test(U)?(O(),Z=it,S=U):y.POINT.test(U)?(O(),Z=X,S=U):dt(U,C,nt)}return O(),nt}let f=["mm","cm","in","pt","pc","px"],A={mm:{mm:1,cm:.1,in:1/25.4,pt:72/25.4,pc:6/25.4,px:-1},cm:{mm:10,cm:1,in:1/2.54,pt:72/2.54,pc:6/2.54,px:-1},in:{mm:25.4,cm:2.54,in:1,pt:72,pc:6,px:-1},pt:{mm:25.4/72,cm:2.54/72,in:1/72,pt:1,pc:6/72,px:-1},pc:{mm:25.4/6,cm:2.54/6,in:1/6,pt:72/6,pc:1,px:-1},px:{px:1}};function v(I){let E="px";if(typeof I=="string"||I instanceof String)for(let y=0,V=f.length;y<V;y++){let it=f[y];if(I.endsWith(it)){E=it,I=I.substring(0,I.length-it.length);break}}let w;return E==="px"&&e.defaultUnit!=="px"?w=A.in[e.defaultUnit]/e.defaultDPI:(w=A[E][e.defaultUnit],w<0&&(w=A[E].in*e.defaultDPI)),w*parseFloat(I)}function _(I){if(!(I.hasAttribute("transform")||I.nodeName==="use"&&(I.hasAttribute("x")||I.hasAttribute("y"))))return null;let E=z(I);return D.length>0&&E.premultiply(D[D.length-1]),mt.copy(E),D.push(E),E}function z(I){let E=new Gt,w=W;if(I.nodeName==="use"&&(I.hasAttribute("x")||I.hasAttribute("y"))){let y=v(I.getAttribute("x")),V=v(I.getAttribute("y"));E.translate(y,V)}if(I.hasAttribute("transform")){let y=I.getAttribute("transform").split(")");for(let V=y.length-1;V>=0;V--){let it=y[V].trim();if(it==="")continue;let X=it.indexOf("("),ht=it.length;if(X>0&&X<ht){let Z=it.slice(0,X),et=m(it.slice(X+1));switch(w.identity(),Z){case"translate":if(et.length>=1){let S=et[0],st=0;et.length>=2&&(st=et[1]),w.translate(S,st)}break;case"rotate":if(et.length>=1){let S=0,st=0,nt=0;S=et[0]*Math.PI/180,et.length>=3&&(st=et[1],nt=et[2]),k.makeTranslation(-st,-nt),G.makeRotation(S),L.multiplyMatrices(G,k),k.makeTranslation(st,nt),w.multiplyMatrices(k,L)}break;case"scale":if(et.length>=1){let S=et[0],st=S;et.length>=2&&(st=et[1]),w.scale(S,st)}break;case"skewX":et.length===1&&w.set(1,Math.tan(et[0]*Math.PI/180),0,0,1,0,0,0,1);break;case"skewY":et.length===1&&w.set(1,0,0,Math.tan(et[0]*Math.PI/180),1,0,0,0,1);break;case"matrix":et.length===6&&w.set(et[0],et[2],et[4],et[1],et[3],et[5],0,0,1);break}}E.premultiply(w)}}return E}function P(I,E){function w(X){rt.set(X.x,X.y,1).applyMatrix3(E),X.set(rt.x,rt.y)}function y(X){let ht=X.xRadius,Z=X.yRadius,et=Math.cos(X.aRotation),S=Math.sin(X.aRotation),st=new H(ht*et,ht*S,0),nt=new H(-Z*S,Z*et,0),dt=st.applyMatrix3(E),O=nt.applyMatrix3(E),U=W.set(dt.x,O.x,0,dt.y,O.y,0,0,0,1),ft=k.copy(U).invert(),tt=G.copy(ft).transpose().multiply(ft).elements,lt=B(tt[0],tt[1],tt[4]),xt=Math.sqrt(lt.rt1),pt=Math.sqrt(lt.rt2);if(X.xRadius=1/xt,X.yRadius=1/pt,X.aRotation=Math.atan2(lt.sn,lt.cs),!((X.aEndAngle-X.aStartAngle)%(2*Math.PI)<Number.EPSILON)){let wt=k.set(xt,0,0,0,pt,0,0,0,1),Rt=G.set(lt.cs,lt.sn,0,-lt.sn,lt.cs,0,0,0,1),Yt=wt.multiply(Rt).multiply(U),yt=Lt=>{let{x:Vt,y:Wt}=new H(Math.cos(Lt),Math.sin(Lt),0).applyMatrix3(Yt);return Math.atan2(Wt,Vt)};X.aStartAngle=yt(X.aStartAngle),X.aEndAngle=yt(X.aEndAngle),N(E)&&(X.aClockwise=!X.aClockwise)}}function V(X){let ht=T(E),Z=b(E);X.xRadius*=ht,X.yRadius*=Z;let et=ht>Number.EPSILON?Math.atan2(E.elements[1],E.elements[0]):Math.atan2(-E.elements[3],E.elements[4]);X.aRotation+=et,N(E)&&(X.aStartAngle*=-1,X.aEndAngle*=-1,X.aClockwise=!X.aClockwise)}let it=I.subPaths;for(let X=0,ht=it.length;X<ht;X++){let et=it[X].curves;for(let S=0;S<et.length;S++){let st=et[S];st.isLineCurve?(w(st.v1),w(st.v2)):st.isCubicBezierCurve?(w(st.v0),w(st.v1),w(st.v2),w(st.v3)):st.isQuadraticBezierCurve?(w(st.v0),w(st.v1),w(st.v2)):st.isEllipseCurve&&(Q.set(st.aX,st.aY),w(Q),st.aX=Q.x,st.aY=Q.y,F(E)?y(st):V(st))}}}function N(I){let E=I.elements;return E[0]*E[4]-E[1]*E[3]<0}function F(I){let E=I.elements,w=E[0]*E[3]+E[1]*E[4];if(w===0)return!1;let y=T(I),V=b(I);return Math.abs(w/(y*V))>Number.EPSILON}function T(I){let E=I.elements;return Math.sqrt(E[0]*E[0]+E[1]*E[1])}function b(I){let E=I.elements;return Math.sqrt(E[3]*E[3]+E[4]*E[4])}function B(I,E,w){let y,V,it,X,ht,Z=I+w,et=I-w,S=Math.sqrt(et*et+4*E*E);return Z>0?(y=.5*(Z+S),ht=1/y,V=I*ht*w-E*ht*E):Z<0?V=.5*(Z-S):(y=.5*S,V=-.5*S),et>0?it=et+S:it=et-S,Math.abs(it)>2*Math.abs(E)?(ht=-2*E/it,X=1/Math.sqrt(1+ht*ht),it=ht*X):Math.abs(E)===0?(it=1,X=0):(ht=-.5*it/E,it=1/Math.sqrt(1+ht*ht),X=ht*it),et>0&&(ht=it,it=-X,X=ht),{rt1:y,rt2:V,cs:it,sn:X}}let q=[],K={},D=[],W=new Gt,k=new Gt,G=new Gt,L=new Gt,Q=new ct,rt=new H,mt=new Gt,vt=new DOMParser().parseFromString(t,"image/svg+xml");return n(vt.documentElement,{fill:"#000",fillOpacity:1,strokeOpacity:1,strokeWidth:1,strokeLineJoin:"miter",strokeLineCap:"butt",strokeMiterLimit:4}),{paths:q,xml:vt.documentElement}}static createShapes(t){let n={ORIGIN:0,DESTINATION:1,BETWEEN:2,LEFT:3,RIGHT:4,BEHIND:5,BEYOND:6},s={loc:n.ORIGIN,t:0};function r(x,m,f,A){let v=x.x,_=m.x,z=f.x,P=A.x,N=x.y,F=m.y,T=f.y,b=A.y,B=(P-z)*(N-T)-(b-T)*(v-z),q=(_-v)*(N-T)-(F-N)*(v-z),K=(b-T)*(_-v)-(P-z)*(F-N),D=B/K,W=q/K;if(K===0&&B!==0||D<=0||D>=1||W<0||W>1)return null;if(B===0&&K===0){for(let k=0;k<2;k++)if(o(k===0?f:A,x,m),s.loc==n.ORIGIN){let G=k===0?f:A;return{x:G.x,y:G.y,t:s.t}}else if(s.loc==n.BETWEEN){let G=+(v+s.t*(_-v)).toPrecision(10),L=+(N+s.t*(F-N)).toPrecision(10);return{x:G,y:L,t:s.t}}return null}else{for(let L=0;L<2;L++)if(o(L===0?f:A,x,m),s.loc==n.ORIGIN){let Q=L===0?f:A;return{x:Q.x,y:Q.y,t:s.t}}let k=+(v+D*(_-v)).toPrecision(10),G=+(N+D*(F-N)).toPrecision(10);return{x:k,y:G,t:D}}}function o(x,m,f){let A=f.x-m.x,v=f.y-m.y,_=x.x-m.x,z=x.y-m.y,P=A*z-_*v;if(x.x===m.x&&x.y===m.y){s.loc=n.ORIGIN,s.t=0;return}if(x.x===f.x&&x.y===f.y){s.loc=n.DESTINATION,s.t=1;return}if(P<-Number.EPSILON){s.loc=n.LEFT;return}if(P>Number.EPSILON){s.loc=n.RIGHT;return}if(A*_<0||v*z<0){s.loc=n.BEHIND;return}if(Math.sqrt(A*A+v*v)<Math.sqrt(_*_+z*z)){s.loc=n.BEYOND;return}let N;A!==0?N=_/A:N=z/v,s.loc=n.BETWEEN,s.t=N}function a(x,m){let f=[],A=[];for(let v=1;v<x.length;v++){let _=x[v-1],z=x[v];for(let P=1;P<m.length;P++){let N=m[P-1],F=m[P],T=r(_,z,N,F);T!==null&&f.find(b=>b.t<=T.t+Number.EPSILON&&b.t>=T.t-Number.EPSILON)===void 0&&(f.push(T),A.push(new ct(T.x,T.y)))}}return A}function l(x,m,f){let A=new ct;m.getCenter(A);let v=[];return f.forEach(_=>{_.boundingBox.containsPoint(A)&&a(x,_.points).forEach(P=>{v.push({identifier:_.identifier,isCW:_.isCW,point:P})})}),v.sort((_,z)=>_.point.x-z.point.x),v}function c(x,m,f,A,v){(v==null||v==="")&&(v="nonzero");let _=new ct;x.boundingBox.getCenter(_);let z=[new ct(f,_.y),new ct(A,_.y)],P=l(z,x.boundingBox,m);P.sort((q,K)=>q.point.x-K.point.x);let N=[],F=[];P.forEach(q=>{q.identifier===x.identifier?N.push(q):F.push(q)});let T=N[0].point.x,b=[],B=0;for(;B<F.length&&F[B].point.x<T;)b.length>0&&b[b.length-1]===F[B].identifier?b.pop():b.push(F[B].identifier),B++;if(b.push(x.identifier),v==="evenodd"){let q=b.length%2===0,K=b[b.length-2];return{identifier:x.identifier,isHole:q,for:K}}else if(v==="nonzero"){let q=!0,K=null,D=null;for(let W=0;W<b.length;W++){let k=b[W];q?(D=m[k].isCW,q=!1,K=k):D!==m[k].isCW&&(D=m[k].isCW,q=!0)}return{identifier:x.identifier,isHole:q,for:K}}else console.warn('fill-rule: "'+v+'" is currently not implemented.')}let h=999999999,u=-999999999,d=t.subPaths.map(x=>{let m=x.getPoints(),f=-999999999,A=999999999,v=-999999999,_=999999999;for(let z=0;z<m.length;z++){let P=m[z];P.y>f&&(f=P.y),P.y<A&&(A=P.y),P.x>v&&(v=P.x),P.x<_&&(_=P.x)}return u<=v&&(u=v+1),h>=_&&(h=_-1),{curves:x.curves,points:m,isCW:xi.isClockWise(m),identifier:-1,boundingBox:new ha(new ct(_,A),new ct(v,f))}});d=d.filter(x=>x.points.length>1);for(let x=0;x<d.length;x++)d[x].identifier=x;let p=d.map(x=>c(x,d,h,u,t.userData?t.userData.style.fillRule:void 0)),g=[];return d.forEach(x=>{if(!p[x.identifier].isHole){let f=new dn;f.curves=x.curves,p.filter(v=>v.isHole&&v.for===x.identifier).forEach(v=>{let _=d[v.identifier],z=new mn;z.curves=_.curves,f.holes.push(z)}),g.push(f)}}),g}static getStrokeStyle(t,e,n,s,r){return t=t!==void 0?t:1,e=e!==void 0?e:"#000",n=n!==void 0?n:"miter",s=s!==void 0?s:"butt",r=r!==void 0?r:4,{strokeColor:e,strokeWidth:t,strokeLineJoin:n,strokeLineCap:s,strokeMiterLimit:r}}static pointsToStroke(t,e,n,s){let r=[],o=[],a=[];if(i.pointsToStrokeWithBuffers(t,e,n,s,r,o,a)===0)return null;let l=new Se;return l.setAttribute("position",new ne(r,3)),l.setAttribute("normal",new ne(o,3)),l.setAttribute("uv",new ne(a,2)),l}static pointsToStrokeWithBuffers(t,e,n,s,r,o,a,l){let c=new ct,h=new ct,u=new ct,d=new ct,p=new ct,g=new ct,x=new ct,m=new ct,f=new ct,A=new ct,v=new ct,_=new ct,z=new ct,P=new ct,N=new ct,F=new ct,T=new ct;n=n!==void 0?n:12,s=s!==void 0?s:.001,l=l!==void 0?l:0,t=et(t);let b=t.length;if(b<2)return 0;let B=t[0].equals(t[b-1]),q,K=t[0],D,W=e.strokeWidth/2,k=1/(b-1),G=0,L,Q,rt,mt,vt=!1,St=0,I=l*3,E=l*2;w(t[0],t[1],c).multiplyScalar(W),m.copy(t[0]).sub(c),f.copy(t[0]).add(c),A.copy(m),v.copy(f);for(let S=1;S<b;S++){q=t[S],S===b-1?B?D=t[1]:D=void 0:D=t[S+1];let st=c;if(w(K,q,st),u.copy(st).multiplyScalar(W),_.copy(q).sub(u),z.copy(q).add(u),L=G+k,Q=!1,D!==void 0){w(q,D,h),u.copy(h).multiplyScalar(W),P.copy(q).sub(u),N.copy(q).add(u),rt=!0,u.subVectors(D,K),st.dot(u)<0&&(rt=!1),S===1&&(vt=rt),u.subVectors(D,q),u.normalize();let nt=Math.abs(st.dot(u));if(nt>Number.EPSILON){let dt=W/nt;u.multiplyScalar(-dt),d.subVectors(q,K),p.copy(d).setLength(dt).add(u),F.copy(p).negate();let O=p.length(),U=d.length();d.divideScalar(U),g.subVectors(D,q);let ft=g.length();switch(g.divideScalar(ft),d.dot(F)<U&&g.dot(F)<ft&&(Q=!0),T.copy(p).add(q),F.add(q),mt=!1,Q?rt?(N.copy(F),z.copy(F)):(P.copy(F),_.copy(F)):it(),e.strokeLineJoin){case"bevel":X(rt,Q,L);break;case"round":ht(rt,Q),rt?V(q,_,P,L,0):V(q,N,z,L,1);break;case"miter":case"miter-clip":default:let C=W*e.strokeMiterLimit/O;if(C<1)if(e.strokeLineJoin!=="miter-clip"){X(rt,Q,L);break}else ht(rt,Q),rt?(g.subVectors(T,_).multiplyScalar(C).add(_),x.subVectors(T,P).multiplyScalar(C).add(P),y(_,L,0),y(g,L,0),y(q,L,.5),y(q,L,.5),y(g,L,0),y(x,L,0),y(q,L,.5),y(x,L,0),y(P,L,0)):(g.subVectors(T,z).multiplyScalar(C).add(z),x.subVectors(T,N).multiplyScalar(C).add(N),y(z,L,1),y(g,L,1),y(q,L,.5),y(q,L,.5),y(g,L,1),y(x,L,1),y(q,L,.5),y(x,L,1),y(N,L,1));else Q?(rt?(y(f,G,1),y(m,G,0),y(T,L,0),y(f,G,1),y(T,L,0),y(F,L,1)):(y(f,G,1),y(m,G,0),y(T,L,1),y(m,G,0),y(F,L,0),y(T,L,1)),rt?P.copy(T):N.copy(T)):rt?(y(_,L,0),y(T,L,0),y(q,L,.5),y(q,L,.5),y(T,L,0),y(P,L,0)):(y(z,L,1),y(T,L,1),y(q,L,.5),y(q,L,.5),y(T,L,1),y(N,L,1)),mt=!0;break}}else it()}else it();!B&&S===b-1&&Z(t[0],A,v,rt,!0,G),G=L,K=q,m.copy(P),f.copy(N)}if(!B)Z(q,_,z,rt,!1,L);else if(Q&&r){let S=T,st=F;vt!==rt&&(S=F,st=T),rt?(mt||vt)&&(st.toArray(r,0*3),st.toArray(r,3*3),mt&&S.toArray(r,1*3)):(mt||!vt)&&(st.toArray(r,1*3),st.toArray(r,3*3),mt&&S.toArray(r,0*3))}return St;function w(S,st,nt){return nt.subVectors(st,S),nt.set(-nt.y,nt.x).normalize()}function y(S,st,nt){r&&(r[I]=S.x,r[I+1]=S.y,r[I+2]=0,o&&(o[I]=0,o[I+1]=0,o[I+2]=1),I+=3,a&&(a[E]=st,a[E+1]=nt,E+=2)),St+=3}function V(S,st,nt,dt,O){c.copy(st).sub(S).normalize(),h.copy(nt).sub(S).normalize();let U=Math.PI,ft=c.dot(h);Math.abs(ft)<1&&(U=Math.abs(Math.acos(ft))),U/=n,u.copy(st);for(let C=0,M=n-1;C<M;C++)d.copy(u).rotateAround(S,U),y(u,dt,O),y(d,dt,O),y(S,dt,.5),u.copy(d);y(d,dt,O),y(nt,dt,O),y(S,dt,.5)}function it(){y(f,G,1),y(m,G,0),y(_,L,0),y(f,G,1),y(_,L,0),y(z,L,1)}function X(S,st,nt){st?S?(y(f,G,1),y(m,G,0),y(_,L,0),y(f,G,1),y(_,L,0),y(F,L,1),y(_,nt,0),y(P,nt,0),y(F,nt,.5)):(y(f,G,1),y(m,G,0),y(z,L,1),y(m,G,0),y(F,L,0),y(z,L,1),y(z,nt,1),y(F,nt,0),y(N,nt,1)):S?(y(_,nt,0),y(P,nt,0),y(q,nt,.5)):(y(z,nt,1),y(N,nt,0),y(q,nt,.5))}function ht(S,st){st&&(S?(y(f,G,1),y(m,G,0),y(_,L,0),y(f,G,1),y(_,L,0),y(F,L,1),y(_,G,0),y(q,L,.5),y(F,L,1),y(q,L,.5),y(P,G,0),y(F,L,1)):(y(f,G,1),y(m,G,0),y(z,L,1),y(m,G,0),y(F,L,0),y(z,L,1),y(z,G,1),y(F,L,0),y(q,L,.5),y(q,L,.5),y(F,L,0),y(N,G,1)))}function Z(S,st,nt,dt,O,U){switch(e.strokeLineCap){case"round":O?V(S,nt,st,U,.5):V(S,st,nt,U,.5);break;case"square":if(O)c.subVectors(st,S),h.set(c.y,-c.x),u.addVectors(c,h).add(S),d.subVectors(h,c).add(S),dt?(u.toArray(r,1*3),d.toArray(r,0*3),d.toArray(r,3*3)):(u.toArray(r,1*3),a[3*2+1]===1?d.toArray(r,3*3):u.toArray(r,3*3),d.toArray(r,0*3));else{c.subVectors(nt,S),h.set(c.y,-c.x),u.addVectors(c,h).add(S),d.subVectors(h,c).add(S);let ft=r.length;dt?(u.toArray(r,ft-1*3),d.toArray(r,ft-2*3),d.toArray(r,ft-4*3)):(d.toArray(r,ft-2*3),u.toArray(r,ft-1*3),d.toArray(r,ft-4*3))}break;case"butt":default:break}}function et(S){let st=!1;for(let dt=1,O=S.length-1;dt<O;dt++)if(S[dt].distanceTo(S[dt+1])<s){st=!0;break}if(!st)return S;let nt=[];nt.push(S[0]);for(let dt=1,O=S.length-1;dt<O;dt++)S[dt].distanceTo(S[dt+1])>=s&&nt.push(S[dt]);return nt.push(S[S.length-1]),nt}}};var Vr=new H;function gn(i,t,e,n,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),l=Math.PI/4;Vr.copy(t),Vr[n]=0,Vr.normalize();let c=.5*o/(o+a),h=1-Vr.angleTo(i)/l;return Math.sign(Vr[e])===1?h*c:a/(o+a)+c+c*(1-h)}var ya=class extends si{constructor(t=1,e=1,n=1,s=2,r=.1){if(s=s*2+1,r=Math.min(t/2,e/2,n/2,r),super(1,1,1,s,s,s),s===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let a=new H,l=new H,c=new H(t,e,n).divideScalar(2).subScalar(r),h=this.attributes.position.array,u=this.attributes.normal.array,d=this.attributes.uv.array,p=h.length/6,g=new H,x=.5/s;for(let m=0,f=0;m<h.length;m+=3,f+=2)switch(a.fromArray(h,m),l.copy(a),l.x-=Math.sign(l.x)*x,l.y-=Math.sign(l.y)*x,l.z-=Math.sign(l.z)*x,l.normalize(),h[m+0]=c.x*Math.sign(a.x)+l.x*r,h[m+1]=c.y*Math.sign(a.y)+l.y*r,h[m+2]=c.z*Math.sign(a.z)+l.z*r,u[m+0]=l.x,u[m+1]=l.y,u[m+2]=l.z,Math.floor(m/p)){case 0:g.set(1,0,0),d[f+0]=gn(g,l,"z","y",r,n),d[f+1]=1-gn(g,l,"y","z",r,e);break;case 1:g.set(-1,0,0),d[f+0]=1-gn(g,l,"z","y",r,n),d[f+1]=1-gn(g,l,"y","z",r,e);break;case 2:g.set(0,1,0),d[f+0]=1-gn(g,l,"x","z",r,t),d[f+1]=gn(g,l,"z","x",r,n);break;case 3:g.set(0,-1,0),d[f+0]=1-gn(g,l,"x","z",r,t),d[f+1]=1-gn(g,l,"z","x",r,n);break;case 4:g.set(0,0,1),d[f+0]=1-gn(g,l,"x","y",r,t),d[f+1]=1-gn(g,l,"y","x",r,e);break;case 5:g.set(0,0,-1),d[f+0]=gn(g,l,"x","y",r,t),d[f+1]=1-gn(g,l,"y","x",r,e);break}}};function hh(i,t=!1){let e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,l=new Se,c=0;for(let h=0;h<i.length;++h){let u=i[h],d=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[p]===void 0&&(o[p]=[]),o[p].push(u.morphAttributes[p])}if(t){let p;if(e)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(e){let h=0,u=[];for(let d=0;d<i.length;++d){let p=i[d].index;for(let g=0;g<p.count;++g)u.push(p.getX(g)+h);h+=i[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=kf(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let p=[];for(let x=0;x<o[h].length;++x)p.push(o[h][x][d]);let g=kf(p);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function kf(i){let t,e,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let o=new t(r),a=new be(o,e,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let u=l/e;for(let d=0,p=h.count;d<p;d++)for(let g=0;g<e;g++){let x=h.getComponent(d,g);a.setComponent(d+u,g,x)}}else o.set(h.array,l);l+=h.count*e}return s!==void 0&&(a.gpuType=s),a}var Hf='<svg xmlns="http://www.w3.org/2000/svg" viewBox="80 60 352 390" width="1024" height="1135"><g fill="#1b1b1b"><path d="M139.5 87L142.5 88L175.5 130L129 212.5ZM370.5 87L373.5 87L374.5 94L384.5 211L383 213.5L336.5 130ZM197.5 135L314.5 135L314.5 138L249.5 219L250.5 273L259 275.5L262.5 270L262.5 221L269 214.5L305.5 306L290 344.5L267.5 334L281.5 318L282.5 307L268 292.5L262 289.5L247 290.5L230.5 305L230.5 318L244.5 334L225 343.5L222 343.5L219.5 340L206.5 305L242.5 217L247.5 199ZM327.5 141L330.5 143L352 184.5L320 171.5L297.5 179ZM183.5 142L188.5 145L215 179.5L192 171.5L160.5 184ZM192.5 185L233.5 201L232.5 209L211 261.5L201 257.5L175.5 240L154.5 202ZM315.5 186L327 187.5L357 200.5L357.5 203L335.5 242L303 262.5L299.5 259L278.5 202ZM192.5 203L199 202.5L205.5 213L212.5 230L209 237.5L202 236.5L173.5 217L173.5 212L177 208.5ZM312.5 203L326 204.5L335 208.5L339.5 215L334 221.5L320 230.5L308 237.5L304 237.5L300.5 235L299.5 230ZM144.5 213L150.5 219L164.5 244L164.5 248L128.5 308L126 308.5L125.5 247ZM365.5 213L368.5 213L386.5 246L386 308.5L347.5 248ZM174.5 256L205.5 275L194.5 302L194.5 311L214.5 358L249.5 387L249 425.5L165 374.5L127.5 333ZM334.5 257L340.5 259L384.5 334L345 376.5L263 425.5L262.5 387L299.5 356L318.5 309L307.5 274ZM254.5 343L281.5 355L257 375.5L231.5 356L232 353.5Z"/></g></svg>';var Ai=i=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+i+'"/></svg>',lv=(i,t,e)=>{let n="";for(let s=0;s<i*2;s++){let r=s*Math.PI/i-Math.PI/2,o=s%2?e:t;n+=(s?"L":"M")+(12+Math.cos(r)*o).toFixed(2)+" "+(12+Math.sin(r)*o).toFixed(2)}return n+"Z"},uh=[Ai("M15.5 2.2A10 10 0 1 0 21.8 15.6A8.4 8.4 0 0 1 15.5 2.2Z"),Ai(lv(8,11,5.2)),Ai("M11 23L11.4 13.2C9.6 12.2 7.6 12.6 5.6 15.4C4.6 12.6 5.4 10.4 7.8 9.4C5.6 8.6 3.6 9 1.8 10.8C2 7.4 4.6 5.6 8 6.2C7.2 4.4 5.8 3.4 4.2 3.2C7.4 1.2 10.6 2 12 4.8C13.4 2 16.6 1.2 19.8 3.2C18.2 3.4 16.8 4.4 16 6.2C19.4 5.6 22 7.4 22.2 10.8C20.4 9 18.4 8.6 16.2 9.4C18.6 10.4 19.4 12.6 18.4 15.4C16.4 12.6 14.4 12.2 13.6 13.2L14.4 23Z"),Ai("M1 8.2L2.2 5.2L5 4.6L6 6.2L5.4 11.4L7 13C8.4 12.4 9.2 9.2 11.4 7C13.6 5.2 15 7 16 9.6C17.4 11.4 20 11 21.4 13L22.6 17.2L21.4 17.6L20.4 14.8L20 23L18.2 23L17.6 16.6L16 16.4L15.4 23L13.6 23L13.4 16.8L9.8 16.8L9.6 23L7.8 23L7.6 17.4L6.6 23L4.8 23L5.4 15.8L3.4 13.2L3.6 8.4L2.8 8.8Z"),Ai("M12 2.4L13.8 5L13.6 7.6C16.4 5.2 19.8 5 23 6.8C21.6 10 19.4 12.2 16.4 13L14.4 13.4L14.8 17L17.4 21.4L12.9 19.4L12 22.6L11.1 19.4L6.6 21.4L9.2 17L9.6 13.4L7.6 13C4.6 12.2 2.4 10 1 6.8C4.2 5 7.6 5.2 10.4 7.6L10.2 5Z"),Ai("M12 1.4C15.4 6.6 19 10.6 19 15A7 7 0 0 1 5 15C5 10.6 8.6 6.6 12 1.4Z"),Ai("M12 .8L13.6 3.2L13.4 15L17.6 15L17.6 17L13.2 17L13.2 20.4L14 22L12 23.4L10 22L10.8 20.4L10.8 17L6.4 17L6.4 15L10.6 15L10.4 3.2Z"),Ai("M12 2.2L13 3.4L23 20L21.4 21.4L15.6 21.4L12 13L8.4 21.4L2.6 21.4L1 20L11 3.4Z")],Vf=["\u0627\u0644\u0647\u0644\u0627\u0644","\u0627\u0644\u0646\u062C\u0645\u0629","\u0627\u0644\u0646\u062E\u0644\u0629","\u0627\u0644\u062C\u0645\u0644","\u0627\u0644\u0635\u0642\u0631","\u0627\u0644\u0645\u0627\u0621","\u0627\u0644\u0633\u064A\u0641","\u0627\u0644\u062E\u064A\u0645\u0629"];var te=(i,t,e)=>new H(i,t,e),Wr=(i,t,e)=>Math.min(e,Math.max(t,i)),dh=i=>i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2,Gf=7,qt=()=>(Gf=Gf*16807%2147483647)/2147483647,Ma=(i,t)=>{let e=Math.sin(i*127.1+t*311.7)*43758.5453;return e-Math.floor(e)},cv=(i,t)=>{let e=Math.floor(i),n=Math.floor(t),s=i-e,r=t-n,o=s*s*(3-2*s),a=r*r*(3-2*r);return(Ma(e,n)*(1-o)+Ma(e+1,n)*o)*(1-a)+(Ma(e,n+1)*(1-o)+Ma(e+1,n+1)*o)*a},fh=(i,t,e)=>{let n=.5,s=0;for(let r=0;r<(e||4);r++)s+=n*cv(i,t),i=i*2.03+17,t=t*2.03+9,n*=.5;return s},Gr=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}`,Ws=(i,t)=>{let e=Math.sqrt(i*i*.8+(t-4)*(t-4)),n=Wr((e-9)/22,0,1),s=1-Wr((Math.abs(i)-2)/5,0,1);return(fh(i*.055+3,t*.05,4)-.5)*9*n+(fh(i*.35,t*.35,3)-.5)*.22*(1-s*.6)-.02+(t<-1?Wr((-1-t)/8,0,1)*1.5:0)};function Ri(i,t,e,n){i.index&&(i=i.toNonIndexed());let s=i.attributes.position,r=new Float32Array(s.count*2),o=te(),a=te(),l=te(),c=te();for(let h=0;h<s.count;h+=3){o.fromBufferAttribute(s,h),a.fromBufferAttribute(s,h+1),l.fromBufferAttribute(s,h+2),c.copy(a).sub(o).cross(l.sub(o));let u=Math.abs(c.x),d=Math.abs(c.y),p=Math.abs(c.z);for(let g=0;g<3;g++){let x=s.getX(h+g),m=s.getY(h+g),f=s.getZ(h+g),A,v;p>=u&&p>=d?(A=x,v=m):u>=d?(A=f,v=m):(A=x,v=f),r[(h+g)*2]=A*t+(e||0),r[(h+g)*2+1]=v*t+(n||0)}}return i.setAttribute("uv",new be(r,2)),i}var Tn=(i,t,e,n)=>Ri(new ya(i,t,e,2,n||.05),.34,qt()*5,qt()*5),An=(i,t)=>{let e=i.attributes.position;for(let n=0;n<e.count;n++){let s=e.getX(n),r=e.getY(n),o=e.getZ(n),a=(fh(s*2.3+o*1.7+9,r*2.3-o,3)-.5)*t;e.setXYZ(n,s+a,r+a*.6,o+a)}return i},Wf=i=>{let t=new Hr().parse(i),e=[];return t.paths.forEach(n=>Hr.createShapes(n).forEach(s=>e.push(s))),e};async function Xf(i,t,e){let n=new Fr,s=new ra(n),r={},o=0,a=1,l=await(await fetch(i+"a.json")).json(),c=[];["dense_sand","sandstone_cracks","large_sandstone_blocks_01","old_sandstone_02"].forEach(p=>["d","n","r"].forEach(g=>c.push(p+"_"+g+".webp"))),Object.keys(l).forEach(p=>l[p].mats.forEach(g=>["d","n","r"].forEach(x=>g[x]&&c.push(g[x])))),a=c.length+1;let h=new Set(e>1?["dense_sand","sandstone_cracks","large_sandstone_blocks_01","old_sandstone_02"].reduce((p,g)=>p.concat(["d","n","r"].map(x=>g+"_"+x+".webp")),[]).concat(["treasure_chest_0d.webp","treasure_chest_0n.webp","treasure_chest_0r.webp","rock_face_01_0d.webp","rock_face_01_0n.webp","rock_face_01_0r.webp"]):[]),u=p=>new Promise((g,x)=>s.load(i+(h.has(p)?"hd/":"")+p,m=>{m.colorSpace=/d\.webp$/.test(p)?Ye:Dn,m.wrapS=m.wrapT=br,m.anisotropy=e>1?8:4,r[p.replace(".webp","")]=m,t(++o/a),g()},void 0,()=>x(new Error(p)))),d=fetch(i+"a.bin").then(p=>{if(!p.ok)throw new Error("bin");return p.arrayBuffer()}).then(p=>(t(++o/a),p));return await Promise.all(c.map(u)),{J:l,T:r,B:await d}}function Xs(i,t){let e=i.J[t],n=new Ue,s=e.mats.map(r=>{let o=l=>r[l]?i.T[r[l].replace(".webp","")]:null,a=o("r");return["d","n","r"].forEach(l=>{let c=o(l);c&&(c.flipY=!1)}),new Ke({map:o("d"),normalMap:o("n"),roughnessMap:a,metalnessMap:a,aoMap:a,metalness:1,roughness:1,side:r.mode==="MASK"?Je:Bn,alphaTest:r.mode==="MASK"?.5:0})});return e.parts.forEach(r=>{let o=new Se,a=new Int16Array(i.B,r.P,r.c*4),l=new Int8Array(i.B,r.N,r.c*4),c=new Uint16Array(i.B,r.U,r.c*2),h=new Float32Array(r.c*3),u=new Float32Array(r.c*2),d=new Float32Array(r.c*3);for(let g=0;g<r.c;g++){for(let x=0;x<3;x++)h[g*3+x]=a[g*4+x]/32767*r.ps+r.pc[x],d[g*3+x]=l[g*4+x]/127;for(let x=0;x<2;x++)u[g*2+x]=c[g*2+x]/65535*r.us[x]+r.ul[x]}o.setAttribute("position",new be(h,3)),o.setAttribute("normal",new be(d,3)),o.setAttribute("uv",new be(u,2)),o.setIndex(new be(r.i32?new Uint32Array(i.B,r.I,r.ic):new Uint16Array(i.B,r.I,r.ic),1));let p=new se(o,s[r.m||0]);p.name=r.n,p.position.fromArray(r.t),r.r&&p.quaternion.fromArray(r.r),r.s&&p.scale.fromArray(r.s),p.castShadow=p.receiveShadow=!0,n.add(p)}),n}function qf(i,t,e){let n=innerWidth<innerHeight*.9,s=n?.7:1,r=n?[[-3,3.1],[-1.35,5.5],[1.35,5.5],[3,3.1]]:[[-4.7,3.6],[-2.35,4.9],[2.35,4.9],[4.7,3.6]],o=new Rr,a={S:o,PORT:n,groundY:Ws,fires:[],mirrors:[],rings:[],up:[]};o.fog=new Zo(857120,.02);let l=new Os(t);{let D=new Rr,W=new _e({side:ze,vertexShader:"varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 p;void main(){vec3 d=normalize(p);float h=d.y;vec3 c=mix(vec3(.05,.045,.04),vec3(.035,.06,.11),smoothstep(-.2,.05,h));c=mix(c,vec3(.012,.02,.05),smoothstep(.0,.8,h));c+=vec3(.9,1.1,1.5)*1.8*smoothstep(.985,.995,dot(d,normalize(vec3(-.5,.62,.6))));c+=vec3(1.6,.7,.22)*smoothstep(.8,1.,dot(d,normalize(vec3(.8,-.05,.5))))*.9;c+=vec3(1.6,.7,.22)*smoothstep(.8,1.,dot(d,normalize(vec3(-.8,-.05,.5))))*.9;gl_FragColor=vec4(c,1.);}"});D.add(new se(new Sn(10,32,16),W)),a.env=l.fromScene(D,.02).texture,o.environment=a.env,o.environmentIntensity=1.1}let c=(D,W)=>{let k={};return["d","n","r"].forEach(G=>{let L=i.T[D+"_"+G].clone();L.repeat.set(W,W),L.needsUpdate=!0,k[G]=L}),k},h=(D,W,k,G)=>{let L=c(D,k||1);return new Ke({map:L.d,normalMap:L.n,roughnessMap:L.r,aoMap:L.r,color:W||16777215,metalness:0,roughness:1,normalScale:new ct(G||1.2,G||1.2)})},u={block:h("large_sandstone_blocks_01",14273974,.8,1.4),old:h("old_sandstone_02",13222576,1,1.5),crack:h("sandstone_cracks",13483942,1,1.3)};u.brass=new Ke({color:12157768,metalness:1,roughness:.36,envMapIntensity:1.5});{let D=c("old_sandstone_02",1.6);u.brass.normalMap=D.n,u.brass.normalScale.set(.35,.35),u.brass.roughnessMap=D.r}u.dark=new Ke({color:3811868,metalness:.9,roughness:.5}),a.M=u;{let D=new _e({side:ze,depthWrite:!1,fog:!1,uniforms:{t:{value:0},moon:{value:a.moonDir=te(innerWidth<innerHeight*.9?-.1:-.33,.31,-.9).normalize()}},vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:(e<2?`#define LQ
`:"")+Gr+`varying vec3 p;uniform float t;uniform vec3 moon;
  float stars(vec3 d,float sc,float th){vec3 q=d*sc;vec3 i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec3(12.9898,78.233,37.719)))*43758.5453);if(h<th)return 0.;vec3 o=vec3(fract(h*91.7),fract(h*47.3),fract(h*13.9))-.5;float r=length(f-o*.5);float tw=.65+.35*sin(t*(1.+h*4.)+h*80.);return smoothstep(.09,.0,r)*tw*(h-th)/(1.-th);}
  void main(){vec3 d=normalize(p);float h=max(d.y,0.);vec3 c=mix(vec3(.05,.075,.115),vec3(.007,.014,.038),pow(h,.45));c+=vec3(.06,.035,.02)*exp(-h*9.);
  float mw=1.-abs(dot(d,normalize(vec3(.62,.38,.35))));float band=smoothstep(.72,1.,mw);
  #ifdef LQ
  float n=vn(d.xy*6.+d.z*4.)*.8,n2=.35;
  #else
  float n=fbm(d.xy*4.+d.z*3.),n2=fbm(d.zy*9.+3.);
  #endif
  c+=band*(vec3(.085,.095,.15)*n*1.3+vec3(.09,.06,.07)*n2*n2*1.2)*smoothstep(0.,.25,h);
  float st=stars(d,70.,.965)+stars(d,140.,.955)*.6+band*stars(d,230.,.9)*.5;c+=st*vec3(.85,.93,1.15)*2.6*smoothstep(.02,.2,h);
  {float cy=floor(t/7.);float ph=fract(t/7.);vec3 a0=normalize(vec3(fract(sin(cy*12.9)*437.)-.5,.55+fract(sin(cy*7.1)*91.)*.3,-.6-fract(sin(cy*3.3)*51.)*.4));vec3 dd=normalize(vec3(.8,-.35,.1));vec3 hp=normalize(a0+dd*ph*.5);float ln=dot(d-hp,-dd);float off=length((d-hp)+dd*ln);float tr=smoothstep(.0025,0.,off)*smoothstep(0.,.002,ln)*smoothstep(.12,0.,ln)*smoothstep(.0,.15,ph)*smoothstep(.55,.3,ph);c+=vec3(1.2,1.3,1.6)*tr*3.;}
  float a=dot(d,moon);float disc=smoothstep(.99925,.99938,a);vec2 mu=(d-moon*a).xy*38.;float cr=fbm(mu*2.2+4.);c=mix(c,vec3(2.,2.1,2.25)*(.55+.75*cr),disc);c+=vec3(.5,.62,.85)*pow(max(a,0.),900.)*.8+vec3(.16,.22,.36)*pow(max(a,0.),60.)*.5+vec3(.07,.1,.17)*pow(max(a,0.),9.)*.5;
  
  #ifdef LQ
  float cl=0.;
  #else
  float cl=smoothstep(.5,.85,fbm(vec2(d.x/(h+.25)*1.4+t*.006,d.z/(h+.25)*1.4)));
  #endif
  c=mix(c,vec3(.06,.08,.12)+vec3(.2,.25,.33)*pow(max(a,0.),10.),cl*.5*smoothstep(0.02,.3,h)*(1.-disc));gl_FragColor=vec4(c,1.);}`}),W=new se(new Sn(300,48,24),D);W.frustumCulled=!1,W.renderOrder=3,o.add(W),a.sky=D,a.up.push(k=>{D.uniforms.t.value=k})}let d=new zr(10797303,4.3);d.position.set(-11,17,14),d.target.position.set(0,1,2),d.castShadow=!0;let p=[512,1024,2048][e];d.shadow.mapSize.set(p,p);let g=d.shadow.camera;g.left=-13,g.right=13,g.top=13,g.bottom=-9,g.near=4,g.far=48,d.shadow.bias=-6e-4,d.shadow.normalBias=.035,d.shadow.radius=4,o.add(d,d.target),a.moon=d,o.add(new oa(4679071,2892056,.9));let x=new zr(7313376,1.6);x.position.set(9,6,-9),o.add(x);{let D=new bi(220,220,[90,120,220][e],[90,120,220][e]);D.rotateX(-Math.PI/2);let W=D.attributes.position;for(let Q=0;Q<W.count;Q++){let rt=W.getX(Q),mt=W.getZ(Q),vt=Math.max(Math.abs(rt),Math.abs(mt))/110,St=.16+.84*vt*vt;rt*=St,mt=mt*St+3,W.setXYZ(Q,rt,Ws(rt,mt),mt)}D.computeVertexNormals();let k=D.attributes.uv;for(let Q=0;Q<W.count;Q++)k.setXY(Q,W.getX(Q)*.3,W.getZ(Q)*.3);let G=h("dense_sand",13085576,1,1.1);G.envMapIntensity=.5,G.onBeforeCompile=Q=>{Q.vertexShader=Q.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWp;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vWp=(modelMatrix*vec4(position,1.)).xyz;`),Q.fragmentShader=Q.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWp;
`+Gr).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
   {float w=(vn(vWp.xz*.35)*.65+vn(vWp.xz*.8)*.35)*5.;float a=vWp.z*7.+vWp.x*1.6+w;float far=smoothstep(34.,6.,length(vViewPosition));float amp=.34*far*smoothstep(.25,.7,vn(vWp.xz*.16+4.));vec3 rip=vec3(cos(a)*1.6,0.,cos(a)*7.)*.16*amp;normal=normalize(normal+(viewMatrix*vec4(rip,0.)).xyz);}`).replace("#include <map_fragment>",`#include <map_fragment>
   {float mac=vn(vWp.xz*.11)*.6+vn(vWp.xz*.31)*.4;diffuseColor.rgb*=.72+.6*mac;vec2 g2=vWp.xz*2.7;diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv*.23).rgb*diffuse,.45);}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
   {vec2 c=vWp.xz*85.;vec2 ci=floor(c);float hs=h21(ci);vec3 vd=normalize(vViewPosition);float gl=step(.9965,hs)*pow(max(0.,sin(hs*900.+vd.x*55.+vd.y*70.)),18.)*smoothstep(.45,.1,length(fract(c)-.5));totalEmissiveRadiance+=gl*vec3(.55,.68,.95)*smoothstep(20.,3.,length(vViewPosition));}`)};let L=new se(D,G);L.receiveShadow=!0,o.add(L)}let m=(D,W,k,G,L,Q)=>(D.position.set(W,k,G),D.rotation.y=L||0,Q&&D.scale.setScalar(Q),o.add(D),D),f=(D,W,k)=>{let G=new se(D,W);return G.castShadow=G.receiveShadow=!0,G};a.cliffs=[];{let D=Xs(i,"rock_face_01"),W=new en().setFromObject(D),k=W.getSize(te());D.children.forEach(St=>{St.material.color.set(13615276),St.material.metalness=0,St.material.envMapIntensity=.7,St.material.clipIntersection=!0,St.material.clippingPlanes=[new Be(te(1,0,0),-3.62),new Be(te(-1,0,0),-3.62),new Be(te(0,1,0),-6.6),new Be(te(0,0,1),.6)]});let G=11/k.y,L=(St,I,E,w,y,V)=>{let it=D.clone();it.scale.set(G*y*(V||1),G*y,G*y),it.position.set(St,I-W.min.y*G*y-.8,E),it.rotation.y=w,o.add(it),a.cliffs.push(it)};L(-8.6,0,-2.4,.42,1.05),L(8.8,0,-2.6,-.4,1.1,-1),L(-17,0,2,.9,1.25,-1),L(17,0,1.4,-.95,1.2),L(-12.5,0,-7,.2,1.3),L(13,0,-7.4,-.2,1.25,-1),L(-25,0,10,1.3,1.1),L(25,0,9,-1.3,1.15,-1);let Q=Xs(i,"namaqualand_boulder_02"),rt=new en().setFromObject(Q),mt=rt.getSize(te()),vt=1/Math.max(mt.x,mt.y,mt.z);Q.children.forEach(St=>{St.material.color.set(13220518),St.material.metalness=0}),(e<2?[[-6.4,3.2,2.2,.3],[6.9,3.9,2.4,1.1],[-5.2,.9,1.2,5],[5.4,1,1.3,2.2],[-3.9,-.2,.6,1],[4.1,.1,.55,4]]:[[-6.4,3.2,2.2,.3],[-7.6,5.6,1.5,2],[6.9,3.9,2.4,1.1],[8.2,6.6,1.3,4],[-5.2,.9,1.2,5],[5.4,1,1.3,2.2],[-9.6,9.5,3,1],[10,10.5,2.6,3],[-4.9,10.6,.7,2],[4.4,11.4,.55,1],[-12,14,3.6,4],[13,15,4,2],[-3.9,-.2,.6,1],[4.1,.1,.55,4]]).forEach(St=>{let I=Q.clone(),E=St[2]*vt;I.scale.set(E,E*(.75+qt()*.35),E),I.position.set(St[0],Ws(St[0],St[1])-rt.min.y*E-.18*St[2],St[1]),I.rotation.y=St[3],o.add(I)})}let A=new Ue;o.add(A),a.gate=A;let v=3.05,_=2.3;a.CY=v,a.R=_;{let D=new dn;D.moveTo(-3.5,-.6),D.lineTo(3.5,-.6),D.lineTo(3.5,6.5),D.lineTo(-3.5,6.5),D.closePath();let W=new mn;W.absarc(0,v,_,0,Math.PI*2,!0),D.holes.push(W);let k=new Si(D,{depth:.7,bevelEnabled:!0,bevelSize:.06,bevelThickness:.06,bevelSegments:2,curveSegments:80});k.translate(0,0,-.7);let G=f(Ri(k,.34),u.block);A.add(G),[-1,1].forEach(E=>{let w=-.4;for(let V=0;V<6;V++){let it=1.02+qt()*.28,X=1.25+(V===0?.35:0)+qt()*.08,ht=f(An(Tn(X,it-.03,1.35+(V===0?.3:0),.07),.05),V%2?u.old:u.block);ht.position.set(E*3.95+(qt()-.5)*.05,w+it/2,.12),ht.rotation.y=(qt()-.5)*.035,A.add(ht),w+=it}let y=f(An(Tn(1.75,.42,1.75,.09),.05),u.old);y.position.set(E*3.95,w+.2,.14),A.add(y)});let L=f(An(Tn(10.1,.95,1.7,.1),.06),u.block);L.position.set(0,7.02,.06),A.add(L);let Q=f(An(Tn(8.6,.62,1.35,.09),.06),u.old);Q.position.set(0,7.82,0),A.add(Q);for(let E=0;E<5;E++){let w=f(An(Tn(1.5,.5+qt()*.35,1,.09),.08),u.old);w.position.set(-2.8+E*1.4+qt()*.2,8.3,-.1+qt()*.2),w.rotation.y=(qt()-.5)*.2,E!==3&&A.add(w)}for(let E=0;E<3;E++){let w=f(An(Tn(7.2+E*1.1,.3,1.1,.06),.04),u.old);w.position.set(0,.28-E*.24,.95+E*.75),w.position.y+=-.02,A.add(w)}[-1,1].forEach(E=>{for(let w=0;w<4;w++){let y=f(P(uh[(w*2+(E>0?1:0))%8],.62,.06),u.crack);y.position.set(E*3.95,.85+w*1.18,.8),A.add(y)}});let rt=z(_+.02,_+.36,.16,.05),mt=f(rt,u.old);mt.position.set(0,v,.06),A.add(mt);let vt=f(new wi(_+.19,.045,10,140),u.brass);vt.position.set(0,v,.28),A.add(vt);for(let E=0;E<32;E++){let w=E/32*Math.PI*2,y=f(new Sn(E%8===2?.085:.045,12,10),u.brass);y.position.set(Math.cos(w)*(_+.31),v+Math.sin(w)*(_+.31),.25),A.add(y)}let St=new dn;St.moveTo(0,-.2),St.lineTo(.17,.14),St.lineTo(0,.08),St.lineTo(-.17,.14),St.closePath();let I=f(new Si(St,{depth:.08,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),new Ke({color:14857308,metalness:1,roughness:.22,emissive:16751164,emissiveIntensity:0}));I.position.set(0,v+_+.16,.3),A.add(I),a.ptr=I.material}function z(D,W,k,G){let L=new dn;L.absarc(0,0,W,0,Math.PI*2,!1);let Q=new mn;return Q.absarc(0,0,D,0,Math.PI*2,!0),L.holes.push(Q),Ri(new Si(L,{depth:k,bevelEnabled:!0,bevelSize:G,bevelThickness:G,bevelSegments:3,curveSegments:90}),.5,qt(),qt())}function P(D,W,k){let G=Wf(D),L=G.map(I=>new Si(I,{depth:2.4,bevelEnabled:!0,bevelSize:.35,bevelThickness:.5,bevelSegments:2,curveSegments:10})),Q=L.length>1?hh(L):L[0];Q.computeBoundingBox();let rt=Q.boundingBox,mt=rt.getCenter(te()),vt=W/24;Q.translate(-mt.x,-mt.y,0),Q.scale(vt,-vt,k/3.4);let St=Q.attributes.position;for(let I=0;I<St.count;I+=3)for(let E of["position","normal","uv"]){let w=Q.attributes[E],y=w.itemSize;for(let V=0;V<y;V++){let it=w.array[(I+1)*y+V];w.array[(I+1)*y+V]=w.array[(I+2)*y+V],w.array[(I+2)*y+V]=it}}return Q.computeVertexNormals(),Ri(Q,.8)}a.glyphG=P;let N=new Ue;N.position.set(0,v,-.42),o.add(N),a.door=N;{let D=f(new nn(_+.12,_+.12,.3,90),u.crack);D.rotation.x=Math.PI/2,D.position.z=-.22,N.add(D);let W=[[1.72,2.22],[1.19,1.66],[.72,1.13]],k=[[0,3,6,1,4,7,2,5],[2,5,0,7,3,1,6,4],[4,1,7,2,6,0,5,3]];a.ORD=k,W.forEach((I,E)=>{let w=new Ue,y=u.crack.clone();y.color.set([11904648,10720889,12168336][E]);let V=f(z(I[0]+.02,I[1]-.02,.18+.05*E,.03),y);w.add(V),[I[0]+.045,I[1]-.045].forEach(X=>{let ht=f(new wi(X,.017,8,110),u.brass);ht.position.z=.215+.05*E,w.add(ht)});let it=[];for(let X=0;X<8;X++){let ht=Math.PI/2-X*Math.PI/4,Z=(I[0]+I[1])/2,et=u.brass.clone();et.emissive=new Ht(5223679),et.emissiveIntensity=0;let S=f(P(uh[k[E][X]],[.36,.34,.31][E],.07),et);S.position.set(Math.cos(ht)*Z,Math.sin(ht)*Z,.2+.05*E),S.rotation.z=ht-Math.PI/2,w.add(S),it.push(S);let st=ht+Math.PI/8,nt=f(new si(.02,I[1]-I[0]-.14,.03),u.brass);nt.position.set(Math.cos(st)*Z,Math.sin(st)*Z,.21+.05*E),nt.rotation.z=st-Math.PI/2,w.add(nt)}N.add(w),a.rings.push({G:w,gl:it,r:I,a:0,to:0,i:E,hit:V})});let G=f(new nn(.68,.7,.42,64),u.dark);G.rotation.x=Math.PI/2,G.position.z=.12,N.add(G),a.core=G;let L=f(new wi(.68,.045,12,80),u.brass);L.position.z=.34,N.add(L);let Q=Wf(Hf).map(I=>new Si(I,{depth:14,bevelEnabled:!0,bevelSize:1.6,bevelThickness:5,bevelSegments:3})),rt=hh(Q),mt=.98/340;rt.translate(-256,-257,0),rt.scale(mt,-mt,mt*1.3);{for(let I=0;I<rt.attributes.position.count;I+=3)for(let E of["position","normal","uv"]){let w=rt.attributes[E],y=w.itemSize;for(let V=0;V<y;V++){let it=w.array[(I+1)*y+V];w.array[(I+1)*y+V]=w.array[(I+2)*y+V],w.array[(I+2)*y+V]=it}}rt.computeVertexNormals()}a.wolfG=Ri(rt.clone(),1.2);let vt=u.brass.clone();vt.emissive=new Ht(16755021),vt.emissiveIntensity=0,vt.roughness=.3,vt.normalMap=null,vt.roughnessMap=null,a.wolfM=vt;let St=f(a.wolfG,vt);St.position.z=.335,N.add(St),a.cracks=[];{let I=new bi(1.05,1.05);for(let E=0;E<5;E++){let w=new _e({transparent:!0,depthWrite:!1,blending:ni,uniforms:{t:{value:0},k:{value:0},s:{value:E*7.3},col:{value:new Ht(16753212)}},vertexShader:"varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:Gr+"varying vec2 u;uniform float t,k,s;uniform vec3 col;void main(){vec2 p=(u-.5)*2.;float r=length(p);float a=atan(p.y,p.x);float cr=0.;for(int j=0;j<5;j++){float aj=float(j)*1.2566+s;float d=abs(sin(a-aj)*r);cr+=smoothstep(.07,.0,d+(vn(vec2(r*7.,s+float(j)))-.5)*.08)*step(cos(a-aj),0.)*smoothstep(.85,.05,r);}float core=smoothstep(.42,.0,r);float glow=exp(-r*r*5.)*.6;float ring=smoothstep(.05,.0,abs(r-.9*(1.-k*.0)))*.9;vec3 cc=col*col*2.4;vec3 c=cc*(cr*1.6+core*2.2)+cc*.4*glow+(cc+.4)*ring;gl_FragColor=vec4(c*k*(.8+.2*sin(t*20.+s)),1.);}"}),y=new se(I,w);y.position.z=.5,y.visible=!1,y.renderOrder=9,N.add(y),a.cracks.push({m:y,u:w.uniforms,on:!1})}}a.eyeM=new Ke({color:594719,emissive:5884159,emissiveIntensity:0,roughness:.1,metalness:.2}),[-1,1].forEach(I=>{let E=f(new Sn(.052,16,12),a.eyeM);E.scale.set(1,.8,.6),E.position.set(I*.19,.107,.36),N.add(E)}),a.key=new Br(10474751,0,6,1.8),a.key.position.set(0,v+.1,.7),o.add(a.key)}let F=new Ue;F.visible=!1,o.add(F),a.room=F;{let D=(V,it,X,ht,Z,et,S)=>{let st=f(Tn(V,it,X,.04),S||u.block);return st.position.set(ht,Z,et),st.castShadow=!1,F.add(st),st};D(7.4,.4,7,0,.2,-4.4,u.old),D(.5,6.6,7,-3.4,3.2,-4.4),D(.5,6.6,7,3.4,3.2,-4.4),D(7.4,6.6,.5,0,3.2,-7.9),D(7.4,.5,7,0,6.4,-4.4,u.old);let W=f(An(Tn(2.3,.75,1.7,.06),.03),u.old);W.position.set(0,.75,-4.2),F.add(W);let k=f(Tn(2.8,.24,2.1,.05),u.block);k.position.set(0,.5,-4.2),F.add(k);let G=Xs(i,"treasure_chest");G.scale.setScalar(1.75),G.position.set(0,1.14,-4.2),F.add(G),a.chest=G,a.lid=G.children.find(V=>/lid/.test(V.name)),a.lock=G.children.find(V=>/lock/.test(V.name)),G.children.forEach(V=>{V.material.envMapIntensity=1.3});let L=new Ke({color:16762458,metalness:1,roughness:.26,envMapIntensity:1.8}),Q=new nn(.078,.078,.016,20),rt=e>1?1100:620,mt=new Ir(Q,L,rt),vt=new Ne;for(let V=0;V<rt;V++){let it=V%2?1:-1,X=qt()*6.28,ht=Math.sqrt(qt()),Z=it>0?1.25:1.1,et=it>0?.95:.75,S=ht*Z;V<rt*.86?(vt.position.set(it*2.25+Math.cos(X)*S,.41+et*Math.pow(1-ht,1.15)+qt()*.03,-4.7+Math.sin(X)*S*1.05),vt.rotation.set((qt()-.5)*1.1+Math.sin(X)*.55*(1-ht),qt()*6,(qt()-.5)*1.1-Math.cos(X)*.55*(1-ht))):(vt.position.set((qt()-.5)*5.6,.415,-1.9-qt()*3.4),vt.rotation.set((qt()-.5)*.2,qt()*6,(qt()-.5)*.2)),vt.updateMatrix(),mt.setMatrixAt(V,vt.matrix)}[-1,1].forEach(V=>{let it=V>0?1.1:.97,X=V>0?.8:.62,ht=[];for(let et=0;et<=10;et++){let S=et/10;ht.push(new ct(S*it+.001,X*Math.pow(1-S,1.15)))}let Z=new se(new Lr(ht,30),new Ke({color:4861196,metalness:1,roughness:.8,side:Je}));Z.position.set(V*2.25,.38,-4.7),F.add(Z)}),mt.castShadow=mt.receiveShadow=!0,F.add(mt);let St=new Ir(Q,L,70);for(let V=0;V<70;V++)vt.position.set((qt()-.5)*1.2,1.62+qt()*.12,-4.2+(qt()-.5)*.6),vt.rotation.set(qt()*.9,qt()*6,qt()*.9),vt.updateMatrix(),St.setMatrixAt(V,vt.matrix);F.add(St);let I=Xs(i,"brass_goblets");I.scale.setScalar(2.4),I.position.set(-1.55,.42,-3.05),F.add(I);let E=Xs(i,"brass_vase_02"),w=new en().setFromObject(E).getSize(te());E.scale.setScalar(1.7/w.y),E.position.set(1.75,.4,-6.4),F.add(E);let y=E.clone();y.position.set(-1.8,.4,-6.4),y.rotation.y=2,F.add(y),[-1,1].forEach(V=>{let it=Xs(i,"brass_diya_lantern"),X=new en().setFromObject(it),ht=X.getSize(te());it.scale.setScalar(1.7/ht.y),it.position.set(V*1.9,5.9-X.max.y*(1.7/ht.y),-3.6),F.add(it)})}let T=()=>new _e({transparent:!0,depthWrite:!1,blending:ni,side:Je,uniforms:{t:{value:qt()*9},k:{value:0},hot:{value:0}},vertexShader:"varying vec2 u;void main(){u=uv;vec4 c=modelViewMatrix*vec4(0.,position.y,0.,1.);c.x+=position.x;gl_Position=projectionMatrix*c;}",fragmentShader:Gr+"varying vec2 u;uniform float t,k,hot;void main(){vec2 p=vec2((u.x-.5)*2.,u.y);float n=fbm(vec2(p.x*1.7,p.y*2.1-t*1.9))*.75+fbm(vec2(p.x*3.6+5.,p.y*4.-t*3.1))*.35;float w=mix(.62,.05,pow(p.y,.75));p.x+=(n-.52)*p.y*1.25;float b=1.-smoothstep(w*.25,w,abs(p.x)+p.y*p.y*.18);b*=smoothstep(0.,.1,p.y);float f=clamp(b*(1.55-p.y*1.35)-(1.-n)*(.25+p.y*.85)+.12,0.,1.);f*=k;vec3 c=mix(vec3(1.25,.16,.015),vec3(2.1,.62,.09),smoothstep(.1,.55,f));c=mix(c,vec3(2.6,1.45,.55),smoothstep(.5,.95,f));c=mix(c,c.bgr*vec3(.5,.9,1.25),hot);gl_FragColor=vec4(c*smoothstep(.02,.35,f),1.);}"}),b=new Lr([[0,0],[.2,.02],[.34,.12],[.44,.3],[.47,.42],[.43,.44],[.36,.3],[0,.22]].map(D=>new ct(D[0],D[1])),40);r.forEach((D,W)=>{let k=new Ue,G=Ws(D[0],D[1]);k.position.set(D[0],G,D[1]),o.add(k);let L=0;[[.95,.3],[.6,.5],[.52,.45],[.72,.18]].forEach(I=>{let E=f(An(Tn(I[0],I[1],I[0],.06),.05),u.old);E.position.y=L+I[1]/2-.05,E.rotation.y=(qt()-.5)*.14,k.add(E),L+=I[1]-.01});let Q=f(b,u.brass.clone());Q.material.side=Je,Q.position.y=L-.06,k.add(Q);let rt=T(),mt=new se(new bi(1.25,1.75),rt);mt.geometry.translate(0,.8,0),mt.position.y=L+.22,mt.renderOrder=5,mt.frustumCulled=!1,k.add(mt);let vt=new Br(16747845,0,9.5,1.8);vt.position.set(D[0],G+L+.95,D[1]),o.add(vt);let St=new se(new nn(.75,.75,3,8),new kn({visible:!1}));St.position.y=1.4,k.add(St),St.userData.fire=W,a.fires.push({G:k,f:rt,l:vt,hit:St,k:0,to:0,hot:0,hotTo:0,y:L+.5,ph:qt()*9})});let B=[[-3.4,2.2],[3.3,5],[-2.6,6.2],[2.9,1.9]].map(D=>[D[0]*s,D[1]]);a.MY=1.62,B.forEach((D,W)=>{let k=new Ue,G=Ws(D[0],D[1]);k.position.set(D[0],0,D[1]),o.add(k);let L=f(An(Ri(new nn(.34,.46,1.05,18,4),.5),.06),u.old);L.position.y=G+.42,k.add(L);let Q=f(Ri(new nn(.42,.42,.12,28),.5),u.block);Q.position.y=G+.98,k.add(Q);let rt=new Ue;rt.position.y=a.MY,k.add(rt);let mt=f(new nn(.04,.06,.4,12),u.brass);mt.position.y=-.47,rt.add(mt);let vt=f(new wi(.4,.055,14,56),u.brass);rt.add(vt);let St=f(new ta(.385,48),new Ke({color:15331062,metalness:1,roughness:.05,envMapIntensity:2.6,side:Je,emissive:10473727,emissiveIntensity:0}));rt.add(St);for(let w=0;w<12;w++){let y=w/12*6.283,V=f(new ea(.045,.13,8),u.brass);V.position.set(Math.cos(y)*.49,Math.sin(y)*.49,0),V.rotation.z=y-Math.PI/2,rt.add(V)}let I=new se(new Sn(.95,10,8),new kn({visible:!1}));I.position.y=a.MY-.2,I.userData.mirror=W,k.add(I);let E={};a.mirrors.push({G:k,H:rt,mr:St.material,hit:I,l:E,p:te(D[0],a.MY,D[1]),yaw:0,to:0,on:0,v:0})}),a.cols=[],a.blocks=[[-1.9,1.3],[1.9,3],[-1.4,3.5],[.6,2.05]].map(D=>[D[0]*s,D[1],n?.42:.5]),a.blocks.forEach((D,W)=>{let k=new Ue;k.position.set(D[0],Ws(D[0],D[1]),D[1]);let G=-.1,L=[3,2,3,2][W];for(let rt=0;rt<L;rt++){let mt=.75+qt()*.15,vt=f(An(Ri(new nn(.43-rt*.015,.45-rt*.015,mt,22,5),.5),rt===L-1?.16:.05),rt%2?u.block:u.old);vt.position.set((qt()-.5)*.05,G+mt/2,(qt()-.5)*.05),vt.rotation.set((qt()-.5)*.03,qt()*6,(qt()-.5)*.03),k.add(vt),G+=mt-.01}let Q=f(An(Tn(.5,.3,.4,.06),.12),u.old);Q.position.set(.7,.05,.3),Q.rotation.set(.2,1,.2),k.add(Q),n&&k.scale.set(.85,1,.85),o.add(k),a.cols.push(k)});let q=()=>new _e({transparent:!0,depthWrite:!1,blending:ni,side:Je,uniforms:{t:{value:0},k:{value:0},L:{value:1},c:{value:new Ht(.55,.8,1.25)}},vertexShader:"varying vec2 u;varying vec3 n;varying vec3 v;varying vec3 wp;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*m;}",fragmentShader:Gr+"varying vec2 u;varying vec3 n;varying vec3 v;varying vec3 wp;uniform float t,k,L;uniform vec3 c;void main(){float f=abs(dot(normalize(n),normalize(v)));f=pow(f,2.4);float d=.55+.75*fbm(vec2(wp.x*1.3+wp.y*2.+t*.15,wp.z*1.3-t*.22))*1.2;d+=.5*smoothstep(.78,.95,vn(vec2(wp.x*9.+t*.5,wp.z*9.+wp.y*9.-t*.4)));float e=smoothstep(0.,.03,u.y)*smoothstep(0.,.03,1.-u.y);gl_FragColor=vec4(c*f*d*k*e*.85,1.);}"});a.beams=[];for(let D=0;D<6;D++){let W=new nn(.11,.11,1,20,1,!0);W.translate(0,.5,0),W.rotateX(Math.PI/2);let k=q(),G=new se(W,k);G.visible=!1,G.frustumCulled=!1,G.renderOrder=4,o.add(G),a.beams.push({o:G,m:k})}a.setBeam=(D,W,k,G,L)=>{let Q=a.beams[D];if(!Q)return;let rt=W.distanceTo(k);Q.o.visible=G>.001&&rt>.01,Q.o.position.copy(W),Q.o.lookAt(k),Q.o.scale.set(L||1,L||1,rt),Q.m.uniforms.k.value=G},a.up.push(D=>a.beams.forEach(W=>{W.m.uniforms.t.value=D}));let K=(D,W,k,G,L,Q)=>{let rt=new Se,mt=new Float32Array(D*3),vt=new Float32Array(D);for(let E=0;E<D;E++)mt[E*3]=(qt()-.5)*W[0],mt[E*3+1]=qt()*W[1],mt[E*3+2]=(qt()-.5)*W[2]+W[3],vt[E]=qt();rt.setAttribute("position",new be(mt,3)),rt.setAttribute("s",new be(vt,1));let St=new _e({transparent:!0,depthWrite:!1,blending:ni,uniforms:{t:{value:0},sz:{value:k},c:{value:new Ht(G)},k:{value:Q},pr:{value:t.getPixelRatio()}},vertexShader:`attribute float s;varying float a;uniform float t,sz,pr;void main(){vec3 p=position;${L}vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(sz*pr*(.4+s)/-m.z,0.,60.*pr);gl_Position=projectionMatrix*m;}`,fragmentShader:"varying float a;uniform vec3 c;uniform float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*smoothstep(.5,.0,d)*a*k,1.);}"}),I=new Jo(rt,St);return I.frustumCulled=!1,I.renderOrder=6,o.add(I),a.up.push(E=>{St.uniforms.t.value=E}),I};a.dust=K([150,300,900][e],[26,7,24,3],26,9414351,"float q=t*(.12+s*.2);p.x=mod(p.x+q*2.2+13.,26.)-13.;p.y+=sin(t*.5+s*40.)*.25;p.z+=sin(t*.3+s*20.)*.5;a=.16+.14*sin(t+s*50.);",.5),a.sand=K([120,250,700][e],[34,.5,30,4],34,13148796,"float q=t*(1.5+s*2.4);p.x=mod(p.x+q+17.,34.)-17.;p.y=.04+p.y*.6+abs(sin(t*2.+s*60.))*.12;a=.07+.1*s;",.6),a.emb=K(e>1?260:140,[1,1,1,0],30,16747066,"float f=floor(s*3.999);vec3 o=f<1.?vec3(FX0):f<2.?vec3(FX1):f<3.?vec3(FX2):vec3(FX3);float l=fract(t*(.22+s*.2)+s*17.);p=o+vec3((position.x)*.5+sin(t*2.+s*70.)*.25*l+l*l*.6,l*3.,position.z*.5+cos(t*1.6+s*50.)*.2*l);a=(1.-l)*(1.-l)*1.6;".replace(/FX(\d)/g,(D,W)=>r[W][0].toFixed(2)+",1.6,"+r[W][1].toFixed(2)),0),a.burst=K(e>1?600:320,[1,1,1,0],60,16761963,"float l=clamp((t-bt)/3.2,0.,1.);vec3 d=normalize(vec3(position.x,(position.y-.35)*.9,abs(position.z)+.35));p=vec3(0.,3.05,-.2)+d*(1.-pow(1.-l,3.))*(2.+s*7.);p.y-=l*l*1.4;a=(1.-l)*step(.001,l)*(.5+s);".replace("(t-bt)","(t-bt)"),0),a.burst.material.uniforms.bt={value:-99},a.burst.material.vertexShader="uniform float bt;"+a.burst.material.vertexShader;{let D=new Ue,W=new Ke({color:15183948,metalness:1,roughness:.25,envMapIntensity:2.2}),k=new se(new nn(.42,.42,.07,72),W);k.rotation.x=Math.PI/2,D.add(k),[1,-1].forEach(L=>{let Q=new se(new wi(.385,.028,12,72),W);Q.position.z=L*.04,D.add(Q);let rt=new se(a.wolfG,new Ke({color:11036444,metalness:1,roughness:.3,envMapIntensity:1.6}));rt.scale.setScalar(.58),rt.position.z=L*.05,L<0&&(rt.rotation.y=Math.PI),D.add(rt)});for(let L=0;L<24;L++){let Q=L/24*6.283,rt=new se(new Sn(.017,10,8),W);rt.position.set(Math.cos(Q)*.335,Math.sin(Q)*.335,.045),D.add(rt)}let G=new Ke({color:397336,emissive:5884159,emissiveIntensity:3});[-1,1].forEach(L=>{let Q=new se(new Sn(.026,12,10),G);Q.scale.z=.5,Q.position.set(L*.11,.062,.1),D.add(Q)}),D.visible=!1,o.add(D),a.medal=D}{let D=new Ue,W=new kn({color:new Ht(5,1.1,.35),fog:!1});[-1,1].forEach(k=>{let G=new se(new Sn(.07,12,10),W);G.scale.set(1.35,.62,.5),G.rotation.z=k*.35,G.position.x=k*.26,D.add(G)}),D.visible=!1,o.add(D),a.eyes=D}return a}var kt=null,Vn,Ci,qs,ba=!0,ph=null,Ys=()=>kt.currentTime;function $f(){if(ph)return ph;let i=kt.sampleRate*3,t=kt.createBuffer(1,i,kt.sampleRate),e=t.getChannelData(0),n=0;for(let s=0;s<i;s++){let r=Math.random()*2-1;n=(n+.02*r)/1.02,e[s]=r*.35+n*2.2}return ph=t}function Sa(){if(kt){kt.state==="suspended"&&kt.resume();return}let i=window.AudioContext||window.webkitAudioContext;if(!i)return;kt=new i,Vn=kt.createGain(),Vn.gain.value=ba?.9:0;let t=kt.createDynamicsCompressor();t.threshold.value=-16,t.ratio.value=5,Vn.connect(t),t.connect(kt.destination),Ci=kt.createConvolver();let e=kt.sampleRate*3.2,n=kt.createBuffer(2,e,kt.sampleRate);for(let r=0;r<2;r++){let o=n.getChannelData(r);for(let a=0;a<e;a++)o[a]=(Math.random()*2-1)*Math.pow(1-a/e,2.6)}Ci.buffer=n;let s=kt.createGain();s.gain.value=.5,Ci.connect(s),s.connect(Vn),hv()}function Kf(i){ba=!i,kt&&Vn.gain.linearRampToValueAtTime(ba?.9:0,Ys()+.2)}var jf=i=>{kt&&(i?kt.suspend():kt.resume())};function hv(){qs=kt.createGain(),qs.gain.value=0,qs.gain.linearRampToValueAtTime(1,Ys()+4),qs.connect(Vn),[[320,.16,.07,-.5],[640,.08,.11,.5]].forEach(i=>{let t=kt.createBufferSource();t.buffer=$f(),t.loop=!0,t.playbackRate.value=.6;let e=kt.createBiquadFilter();e.type="bandpass",e.frequency.value=i[0],e.Q.value=.8;let n=kt.createGain();n.gain.value=i[1];let s=kt.createOscillator(),r=kt.createGain();s.frequency.value=i[2],r.gain.value=i[1]*.75,s.connect(r),r.connect(n.gain);let o=kt.createOscillator(),a=kt.createGain();o.frequency.value=i[2]*1.7,a.gain.value=i[0]*.45,o.connect(a),a.connect(e.frequency),t.connect(e),e.connect(n);let l=n;if(kt.createStereoPanner){let c=kt.createStereoPanner();c.pan.value=i[3],n.connect(c),l=c}l.connect(qs),t.start(),s.start(),o.start()}),[55,82.4,110.2,164.6].forEach((i,t)=>{let e=kt.createOscillator(),n=kt.createGain(),s=kt.createBiquadFilter();e.type=t?"triangle":"sine",e.frequency.value=i,e.detune.value=(t-1)*4,s.type="lowpass",s.frequency.value=260,n.gain.value=[.07,.03,.025,.012][t];let r=kt.createOscillator(),o=kt.createGain();r.frequency.value=.04+t*.023,o.gain.value=n.gain.value*.6,r.connect(o),o.connect(n.gain),e.connect(s),s.connect(n),n.connect(qs),n.connect(Ci),e.start(),r.start()})}function Ii(i,t,e,n,s){if(!kt)return;s=s||{};let r=Ys()+(s.at||0),o=kt.createOscillator(),a=kt.createGain();o.type=n||"sine",o.frequency.setValueAtTime(i,r),s.to&&o.frequency.exponentialRampToValueAtTime(s.to,r+t),a.gain.setValueAtTime(1e-4,r),a.gain.exponentialRampToValueAtTime(e,r+(s.a||.012)),a.gain.exponentialRampToValueAtTime(1e-4,r+t),o.connect(a),a.connect(Vn),a.connect(Ci),o.start(r),o.stop(r+t+.05)}function He(i,t,e,n,s,r){if(!kt)return;let o=Ys()+(r||0),a=kt.createBufferSource(),l=kt.createBiquadFilter(),c=kt.createGain();a.buffer=$f(),a.loop=!0,a.loopStart=Math.random()*2,l.type="bandpass",l.Q.value=s||1,l.frequency.setValueAtTime(e,o),l.frequency.exponentialRampToValueAtTime(n,o+i),c.gain.setValueAtTime(1e-4,o),c.gain.exponentialRampToValueAtTime(t,o+Math.min(.08,i*.2)),c.gain.exponentialRampToValueAtTime(1e-4,o+i),a.connect(l),l.connect(c),c.connect(Vn),c.connect(Ci),a.start(o),a.stop(o+i+.05)}var Xr=(i,t)=>{[1,2.01,2.98,4.16].forEach((e,n)=>Ii(i*e,2.6-n*.5,(t||.16)/(1+n*1.6),"sine"))},uv=[220,261.6,329.6,392],Qf=i=>{He(.9,.5,180,900,.8),Xr(uv[i],.17)},mh=()=>{He(1.4,.5,900,120,.7),Ii(98,1.4,.22,"triangle",{to:52})},gh=()=>{He(.07,.5,1900,700,3),Ii(150,.1,.18,"square",{to:70})},xh=i=>He(.16,.14+.2*i,140+60*Math.random(),110,1.4),_h=i=>{Xr(330*Math.pow(1.1225,i*2),.12),He(.5,.1,2400,5200,4)},td=()=>{He(.8,.8,120,50,.8),Ii(70,.9,.4,"sine",{to:38}),He(1.6,.2,700,200,.6,.15)},qr=()=>[0,4,7,12].forEach((i,t)=>setTimeout(()=>Xr(261.6*Math.pow(2,i/12),.15),t*110)),Zs=()=>{He(2.6,1,110,34,.6),Ii(60,2.6,.7,"sine",{to:24}),He(3.6,.4,420,120,.5,.2)},wa=i=>{He(i,.9,95,70,.7);for(let t=0;t<i*9;t++)He(.14,.22*Math.random()+.08,160+Math.random()*160,90,2,t/9+Math.random()*.05)},ed=()=>{for(let i=0;i<7;i++)Ii(190+i*26+Math.random()*20,.16,.05,"sawtooth",{at:i*.1,to:150+i*22});He(1.2,.2,500,260,3)},vh=()=>{for(let i=0;i<14;i++)setTimeout(()=>Xr(523*Math.pow(2,[0,4,7,11,12,16,19,23][i%8]/12),.05),i*75)},nd=i=>Ii(110+i*260,.16,.05+.07*i,"triangle");var Yf=0,Zf=null,Jf=0;function ns(i,t,e,n){if(!kt)return;let s=Ys()+(n||0),r=kt.createOscillator(),o=kt.createGain();r.type="sine",r.frequency.setValueAtTime(i*1.9,s),r.frequency.exponentialRampToValueAtTime(i,s+.08),o.gain.setValueAtTime(1e-4,s),o.gain.exponentialRampToValueAtTime(e,s+.006),o.gain.exponentialRampToValueAtTime(1e-4,s+t),r.connect(o),o.connect(Vn),o.connect(Ci),r.start(s),r.stop(s+t+.05),He(.06,e*.35,1400,600,1.5,n)}function Pi(i){Yf=Math.max(0,Math.min(1,i)),!(!kt||Zf)&&(Zf=setInterval(()=>{if(!kt||kt.state!=="running"||!ba)return;Jf++;let t=Yf;if(t<.05)return;let e=Jf%8;(e===0||e===3||e===6)&&ns(62,.5,.22+.4*t),t>.35&&(e===2||e===5)&&ns(95,.22,.08+.2*t),t>.6&&e%2===1&&He(.05,.06*t,6e3,3e3,4),t>.8&&(e===0||e===1)&&ns(48,.3,.35*t,0)},i>.8?140:190))}var id=()=>{ns(52,.25,.5),ns(48,.3,.4,.18)},sd=()=>{[0,7,12].forEach((i,t)=>Ii(110*Math.pow(2,i/12),2.8,.12,"sawtooth",{at:t*.02})),He(2.2,.35,300,3e3,.6),ns(40,1.6,.7)};var rd=i=>{Xr(523*Math.pow(1.06,i),.12),ns(120,.15,.25)},od=()=>{if(!kt)return;let i=Ys(),t=kt.createOscillator(),e=kt.createBiquadFilter(),n=kt.createGain(),s=kt.createOscillator(),r=kt.createGain();t.type="sawtooth",t.frequency.value=70,s.frequency.value=28,r.gain.value=18,s.connect(r),r.connect(t.frequency),e.type="lowpass",e.frequency.value=420,n.gain.setValueAtTime(1e-4,i),n.gain.exponentialRampToValueAtTime(.35,i+.15),n.gain.exponentialRampToValueAtTime(1e-4,i+1.2),t.connect(e),e.connect(n),n.connect(Vn),n.connect(Ci),t.start(i),s.start(i),t.stop(i+1.3),s.stop(i+1.3)},yh=()=>{He(3.2,.75,180,1300,.5),He(2.6,.4,900,300,.8,.3)};function ad(){let i="ABCDEFHJKMNPRTUVWXY3469",t="";for(let e=0;e<5;e++)t+=i[Math.floor(Math.random()*i.length)];return t}function ld(i){let t=i>>>0;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function dv(i,t){if(t)return t(i);if(typeof BroadcastChannel=="undefined")return null;let e=new BroadcastChannel(i),n=null;return e.onmessage=s=>{n&&n(s.data)},{send:s=>e.postMessage(s),on:s=>{n=s},close:()=>e.close(),ready:Promise.resolve(!0)}}function cd(i,t,e,n){let s=dv("kz-room-"+i,n);if(!s)return null;let r={code:i,me:t,host:e,isHost:e,members:[],seq:0,want:0,buf:{},onEv:null,onRoster:null,onStart:null,started:!1,seen:{},lost:{},send(o){o.f=t.id,s.send(o)},act(o,a){r.isHost?r.emit(o,a):r.send({t:"in",k:o,v:a})},emit(o,a){let l={t:"ev",s:++r.seq,k:o,v:a};r.send(l),r.deliver(l)},deliver(o){if(!(o.s<=r.want))for(r.buf[o.s]=o;r.buf[r.want+1];){let a=r.buf[++r.want];delete r.buf[r.want],r.onEv&&r.onEv(a.k,a.v||{})}},close(){clearInterval(r.hb);try{s.close()}catch(o){}}};return r.want=0,s.on(o=>{if(!(!o||o.f===t.id))if(r.seen[o.f]=Date.now(),o.t==="hello"&&r.isHost){if(r.started&&r.members.some(a=>a.id===o.f)){r.send({t:"start",seed:r.seed,m:r.members});return}!r.started&&!r.members.some(a=>a.id===o.f)&&r.members.length<3&&r.members.push({id:o.f,nm:String(o.nm||"").slice(0,40)}),r.send({t:"roster",m:r.members,st:r.started}),r.onRoster&&r.onRoster(r.members)}else o.t==="roster"&&!r.isHost?(r.members=o.m||[],r.onRoster&&r.onRoster(r.members,o.st&&!r.members.some(a=>a.id===t.id))):o.t==="start"&&!r.isHost&&!r.started?(r.started=!0,r.members=o.m,r.seq=0,r.want=0,r.onStart&&r.onStart(o.seed,o.m)):o.t==="in"&&r.isHost&&r.started?r.onIn&&r.onIn(o.k,o.v||{},o.f):o.t==="ev"&&!r.isHost?r.deliver(o):(o.t==="sync"||o.t==="ping")&&r.isHost&&r.started&&(r.log||[]).filter(a=>a.s>o.w).forEach(a=>s.send(a))}),e?(r.members=[{id:t.id,nm:t.nm}],r.log=[],r.emit=(o,a)=>{let l={t:"ev",s:++r.seq,k:o,v:a,f:t.id};r.log.push(l),r.log.length>800&&r.log.shift(),s.send(l),r.deliver(l)}):r.send({t:"hello",nm:t.nm}),r.hb=setInterval(()=>{r.isHost?r.send({t:"roster",m:r.members,st:r.started}):r.started?r.send({t:"ping",w:r.want}):r.send({t:"hello",nm:t.nm})},2500),r.start=o=>{r.started=!0,r.seed=o,r.send({t:"start",seed:o,m:r.members})},r}var Mt=i=>document.getElementById(i),wh=new URLSearchParams(location.search),pv="./kz/",Eh=matchMedia("(pointer:coarse)").matches,Th=matchMedia("(prefers-reduced-motion:reduce)").matches,Ni=wh.has("q")?+wh.get("q"):(()=>{let i=2;return(Eh||Math.min(screen.width,screen.height)<700)&&(i=1),((navigator.hardwareConcurrency||4)<4||(navigator.deviceMemory||8)<3)&&(i=0),i})(),ae=null,Ee,Pe,j,ai,Da,oi,Fi,Dt=0,Ra=0,$r=!0,At="load",Qr=0,mv=0,Js=0,Di=0,Ge=0,Ve=0,Ca=i=>{Mt("load").classList.add("gone"),Mt("fatal").hidden=!1,Mt("fatal-t").textContent=i},gv=`varying vec2 vUv;uniform sampler2D tDiffuse;uniform float t,vig,fade,warm;uniform vec2 px;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 aces(vec3 x){const float a=2.51,b=.03,c=2.43,d=.59,e=.14;return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.,1.);}
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec2 q=vUv-.5;float r=dot(q,q);
 c*=1.26;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,mix(c*vec3(.88,1.,1.16),c*vec3(1.12,1.01,.86),smoothstep(.05,.6,l)),.55);c=mix(vec3(l),c,1.1);c+=vec3(.018,.009,.0)*warm;
 c=aces(c);c*=1.-vig*smoothstep(.08,.62,r*1.35);c=pow(c,vec3(1./2.2));c+=(h(vUv*px+t)-.5)*.03;gl_FragColor=vec4(c*fade,1.);}`;function xv(){Ee=new Yo({antialias:!1,powerPreference:"high-performance",stencil:!1}),Ee.toneMapping=On,Ee.outputColorSpace=Ti,Ee.shadowMap.enabled=!0,Ee.localClippingEnabled=!0,Ee.shadowMap.type=Ni>1?Kc:ua,Mt("gl").appendChild(Ee.domElement),Pe=new Ze(42,1,.1,700),Ee.domElement.addEventListener("webglcontextlost",i=>{i.preventDefault(),$r=!1,Ca("\u062A\u0648\u0642\u0641\u062A \u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u0631\u0633\u0645 \u0641\u064A \u0627\u0644\u062C\u0647\u0627\u0632. \u0623\u0639\u062F \u0641\u062A\u062D \u0627\u0644\u0644\u0639\u0628\u0629.")})}var _v=()=>Math.min(window.devicePixelRatio||1,[1,1.15,1.5][Ni]),Gn=1,Mh=!1;function vv(){let i=new ke(4,4,{type:cn,samples:Ni>1?4:0});ai=new _a(Ee,i),ai.addPass(new va(j.S,Pe)),Da=new Gs(new ct(4,4),.38,.7,1),ai.addPass(Da),oi=new es({uniforms:{tDiffuse:{value:null},sp:{value:new ct(.3,.8)},k:{value:0}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:"varying vec2 vUv;uniform sampler2D tDiffuse;uniform vec2 sp;uniform float k;void main(){vec4 b=texture2D(tDiffuse,vUv);vec2 d=(vUv-sp)/28.;vec2 p=vUv;float w=1.;vec3 a=vec3(0.);for(int i=0;i<28;i++){p-=d;vec3 s=texture2D(tDiffuse,p).rgb;float l=max(0.,dot(s,vec3(.3,.5,.2))-1.4);a+=min(s*l,vec3(4.))*w;w*=.93;}gl_FragColor=vec4(b.rgb+a*k*.014*vec3(.75,.85,1.1),1.);}"}),oi.enabled=!1,Ni>1&&ai.addPass(oi),Fi=new es({uniforms:{tDiffuse:{value:null},t:{value:0},vig:{value:.72},fade:{value:0},warm:{value:0},px:{value:new ct(1,1)}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:gv}),ai.addPass(Fi),$s()}function $s(){let i=innerWidth,t=innerHeight,e=_v()*Gn;if(Ee.setPixelRatio(e),Ee.setSize(i,t,!1),Ee.domElement.style.width=i+"px",Ee.domElement.style.height=t+"px",Pe.aspect=i/t,Pe.fov=i<t?54:42,Pe.updateProjectionMatrix(),ai){ai.setPixelRatio(e),ai.setSize(i,t);let n=Ni>1?.5:.33;Da.setSize(i*e*n,t*e*n),Fi.uniforms.px.value.set(i*e*.5,t*e*.5)}to&&hn(to,0)}var yd={far:{l:[0,5.2,0],d:[.12,.06,1],w:24,h:17,min:20},title:{l:[0,5.5,0],d:[-.13,-.06,1],w:13,h:13,min:13},gate:{l:[0,3.1,0],d:[0,.04,1],w:10.4,h:9,min:9},fire:{l:[0,2.5,1.6],d:[0,.17,1],w:13.2,h:6,min:9.4},mirror:{l:[0,1.5,3.3],d:[0,.82,1],w:9.4,h:7.2,min:9.2},door:{l:[0,3.05,0],d:[0,0,1],w:5.5,h:6,min:5.2},enter:{l:[0,2.5,-4],d:[0,.02,1],w:3.6,h:3.6,min:6.2},chest:{l:[0,2.02,-4.2],d:[0,.2,1],w:3,h:2.9,min:3.5},medal:{l:[0,2.3,-4.2],d:[0,.03,1],w:2.3,h:3,min:3.6},back:{l:[0,2.2,9],d:[0,.02,-1],w:6,h:5,min:9}},to="",ir={p:te(0,3,30),l:te(0,3,0)},Ua={p:te(0,3,30),l:te(0,3,0)},Kr=0,Na=1,Bh=0,Rn={p:te(0,3,30),l:te(0,3,0)},Md=0,bd=0,Ea=0,bh=0;function yv(i){let t=yd[i],e=te().fromArray(t.d).normalize(),n=te().fromArray(t.l),s=Math.tan(Pe.fov*Math.PI/360),r=s*Pe.aspect,o=i==="door"||i==="chest"||i==="medal"?1.12:1.04,a=Math.max(t.min,t.w*o/2/r,t.h*o/2/s);Pe.aspect<.8&&i==="door"&&(n.y-=.35);let l=n.clone().addScaledVector(e,a);return l.y=Math.max(l.y,1.1),{p:l,l:n}}function hn(i,t,e){to=i;let n=yv(i);return ir.p.copy(Rn.p),ir.l.copy(Rn.l),Ua=n,Kr=0,Na=Th&&t?Math.min(t,1.2):t||1e-4,Bh=e||0,Qt(Na)}function Mv(i){Kr=Math.min(1,Kr+i/Na);let t=dh(Kr);Rn.p.lerpVectors(ir.p,Ua.p,t),Rn.l.lerpVectors(ir.l,Ua.l,t),Rn.p.y+=Math.sin(t*Math.PI)*Bh,Ea+=(Md-Ea)*Math.min(1,i*2.5),bh+=(bd-bh)*Math.min(1,i*2.5);let e=Th?0:to==="title"||to==="far"?.55:.2,n=Th?0:.035;if(Pe.position.copy(Rn.p),Pe.position.x+=Ea*e+Math.sin(Dt*.33)*n,Pe.position.y+=-bh*e*.45+Math.sin(Dt*.47+1)*n,Ve>0){Ve=Math.max(0,Ve-i*1.4);let s=Ve*Ve*.12;Pe.position.x+=Math.sin(Dt*61)*s,Pe.position.y+=Math.sin(Dt*73+2)*s}Pe.lookAt(Rn.l.x+Ea*e*.2,Rn.l.y,Rn.l.z)}var Ks=[],Qt=i=>new Promise(t=>Ks.push({t:i,ok:t})),Ae=(i,t,e)=>new Promise(n=>Ks.push({d:i,e:0,fn:t,ok:n,ez:e||dh}));function bv(i){let t=Ks;Ks=[],t.forEach(e=>{if(e.fn){e.e+=i;let n=Math.min(1,e.e/e.d);e.fn(e.ez(n)),n>=1?e.ok():Ks.push(e)}else e.t-=i,e.t<=0?e.ok():Ks.push(e)})}var li=(i,t,e)=>{Mt("hud").classList.add("on"),Mt("g-t").textContent=t,Mt("g-x").textContent=e||"",document.querySelectorAll("#dots i").forEach((n,s)=>{n.className=s<i?"ok":s===i?"on":""})},Le=i=>{let t=Mt("flash");t.textContent=i,t.classList.remove("on"),t.offsetWidth,t.classList.add("on")},Cn=i=>{try{navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)&&navigator.vibrate(i)}catch(t){}},js=null,Sd=async i=>{let t=!1;Mt("skip").hidden=!1,js=()=>{t=!0};let e=await i(()=>t);return Mt("skip").hidden=!0,js=null,e},Ah={wave:"01-wave",idle:"02-idle",search:"04-search",found:"05-found",confused:"06-confused",yay:"08-celebrate",point:"09-point"},Rh={},Ch="",wd=0,Ia=0;function Sv(){Object.keys(Ah).forEach(i=>{let t=new Image;t.onload=()=>{Rh[i]=1},t.src="theeb/theeb-"+Ah[i]+"-anim.webp"})}function ve(i,t,e){let n=Mt("tb");if(!t){n.classList.remove("on");return}Rh[i]===void 0&&!Rh.idle&&(i="idle"),i!==Ch&&(Ch=i,wd=performance.now(),Mt("tb-a").style.backgroundImage="url(theeb/theeb-"+Ah[i]+"-anim.webp)");let s=Mt("tb-x");s.textContent=t,n.classList.remove("on"),n.offsetWidth,n.classList.add("on"),Ia=e?Dt+e:0}var wv=()=>{if(!Ch||!Mt("tb").classList.contains("on"))return;let i=Math.floor((performance.now()-wd)*12/1e3)%59;Mt("tb-a").style.backgroundPosition=i%10*100/9+"% "+Math.floor(i/10)*100/5+"%",Ia&&Dt>Ia&&(Ia=0,ve(""))},Zr=async(i,t,e,n)=>{if(n&&n())return;ve(i,t);let s=0;for(;s<e&&!(n&&n());)await Qt(.1),s+=.1},gt={on:!1,room:null,I:0,n:1,M:[],seed:1},zh=Math.random,os=()=>!gt.on||gt.room.isHost,as=i=>gt.M[i]?gt.M[i].nm:"",Fa=()=>gt.M.map((i,t)=>t).filter(i=>i!==gt.I).map(as).join(" \u0648");var hd=()=>!gt.on||gt.I!==1,kh=()=>!gt.on||gt.I===1,Jr=()=>!gt.on||gt.n<3?null:gt.I===0?0:1,is=()=>!gt.on||gt.I===1,Ih=i=>!gt.on||(gt.n<3||i<2?gt.I===0:gt.I===2),Ph=i=>gt.on?i%gt.n===gt.I:!0,ud=i=>gt.on?(i+1)%gt.n===gt.I:!0,Qs=[],Fe=(i,t)=>{gt.on?gt.room.act(i,t||{}):Qs.push([i,t||{}])};function Wn(i){let t=Mt("role");t.textContent=i,t.hidden=!i||!gt.on,i&&gt.on&&(t.classList.remove("on"),t.offsetWidth,t.classList.add("on"))}var In=i=>document.body.classList.toggle("cine",!!i);async function ka(i,t,e){In(!0),ve(""),sd();let n=Mt("chap");Mt("ch-n").textContent=i,Mt("ch-t").textContent=t,Mt("ch-x").textContent=e,n.classList.remove("on"),n.offsetWidth,n.classList.add("on"),await Qt(2.8),n.classList.remove("on"),In(!1),await Qt(.3)}async function Ev(){At="title",hn("far",0),await Ae(1.6,i=>{Fi.uniforms.fade.value=i}),At==="title"&&(Mt("title").classList.add("on"),hn("title",9,0))}async function Ed(){At="intro",Sa(),Mt("title").classList.remove("on"),Mt("lobby").classList.remove("on"),Qr=Dt,ae&&ae.mode==="rec"&&ae.start().then(i=>{i||Le("\u0644\u0646 \u062A\u064F\u062D\u0633\u0628 \u0647\u0630\u0647 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629")}).catch(()=>{}),In(!0),await Sd(async i=>{hn("far",.01),await Qt(.05),hn("gate",12,1.2),await Qt(1.2),await Zr("wave","\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u064A\u0643\u0645! \u0623\u0646\u0627 \u0630\u064A\u0628.",2.6,i),await Zr("search","\u062C\u062F\u0651\u064A \u062A\u0631\u0643 \u0644\u064A \u0643\u0646\u0632\u0627\u064B \u062E\u0644\u0641 \u0647\u0630\u0627 \u0627\u0644\u0628\u0627\u0628 \u0627\u0644\u062D\u062C\u0631\u064A\u2026 \u0648\u0623\u0646\u0627 \u0623\u0628\u062D\u062B \u0639\u0646\u0647 \u0645\u0646\u0630 \u0633\u0646\u064A\u0646.",4,i),await Zr("confused","\u0644\u0643\u0646 \u0627\u0644\u0628\u0627\u0628 \u0644\u0627 \u064A\u064F\u0641\u062A\u062D \u0644\u0634\u062E\u0635 \u0648\u0627\u062D\u062F. \u064A\u062D\u062A\u0627\u062C \u0645\u0646 \u064A\u0633\u0627\u0639\u062F\u0646\u064A.",3.4,i),await Zr("point",gt.on?"\u0648\u0623\u0646\u062A\u0645 \u0641\u0631\u064A\u0642! \u0643\u0644 \u0648\u0627\u062D\u062F \u0645\u0646\u0643\u0645 \u0645\u0639\u0647 \u062C\u0632\u0621 \u0645\u0646 \u0627\u0644\u062D\u0644\u060C \u0641\u062A\u0643\u0644\u0651\u0645\u0648\u0627 \u0645\u0639 \u0628\u0639\u0636.":"\u0633\u062A\u0633\u0627\u0639\u062F\u0646\u064A\u061F \u0623\u0648\u0644 \u0634\u064A\u0621: \u0646\u0648\u0642\u0638 \u0627\u0644\u0646\u0627\u0631.",3.4,i)}),In(!1),await hn("fire",2.2),await ka("\u0627\u0644\u0641\u0635\u0644 \u0627\u0644\u0623\u0648\u0644","\u0627\u0644\u0646\u0627\u0631",gt.on?"\u0648\u0627\u062D\u062F \u064A\u0631\u0649 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0645\u0634\u0627\u0639\u0644\u060C \u0648\u0622\u062E\u0631 \u064A\u0644\u0645\u0633\u0647\u0627":"\u0627\u062D\u0641\u0638 \u0646\u062F\u0627\u0621 \u0627\u0644\u0645\u0634\u0627\u0639\u0644. \u0644\u0643 \u062B\u0644\u0627\u062B \u0634\u0639\u0644\u0627\u062A \u0641\u0642\u0637"),Tv()}var jt={seq:[],in:0,round:0,busy:!0,lives:3,wait:!1},Lh=()=>{Mt("lives").innerHTML=[0,1,2].map(i=>`<i class="${i<jt.lives?"on":""}"></i>`).join(""),Mt("lives").hidden=At!=="fire"};function Tv(){At="fire",or=1,Qr=Qr||Dt,Ge=Dt,jt.round=0,jt.lives=3,Lh(),gt.on?kh()?(li(0,"\u0623\u064A\u0642\u0638 \u0627\u0644\u0646\u0627\u0631","\u0623\u0646\u062A \u0645\u0646 \u064A\u0644\u0645\u0633 \u0627\u0644\u0645\u0634\u0627\u0639\u0644. \u0644\u0646 \u062A\u0631\u0649 \u0627\u0644\u062A\u0631\u062A\u064A\u0628: "+Fa()+" \u064A\u0642\u0648\u0644 \u0644\u0643"),Wn("\u062F\u0648\u0631\u0643: \u0627\u0644\u0645\u0633 \u0627\u0644\u0645\u0634\u0627\u0639\u0644 \u0628\u0627\u0644\u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0630\u064A \u064A\u0642\u0648\u0644\u0647 \u0644\u0643 "+Fa())):(li(0,"\u0623\u064A\u0642\u0638 \u0627\u0644\u0646\u0627\u0631","\u0623\u0646\u062A \u062A\u0631\u0649 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0645\u0634\u0627\u0639\u0644"+(Jr()===1?" (\u0627\u0644\u0646\u0635\u0641 \u0627\u0644\u062B\u0627\u0646\u064A)":Jr()===0?" (\u0627\u0644\u0646\u0635\u0641 \u0627\u0644\u0623\u0648\u0644)":"")+". \u0623\u062E\u0628\u0650\u0631 \u0628\u0647 "+as(1)),Wn("\u062F\u0648\u0631\u0643: \u0627\u062D\u0641\u0638 "+(Jr()===1?"\u0627\u0644\u0646\u0635\u0641 \u0627\u0644\u062B\u0627\u0646\u064A \u0645\u0646 ":Jr()===0?"\u0627\u0644\u0646\u0635\u0641 \u0627\u0644\u0623\u0648\u0644 \u0645\u0646 ":"")+"\u0627\u0644\u062A\u0631\u062A\u064A\u0628 \u0648\u0623\u062E\u0628\u0650\u0631 \u0628\u0647 "+as(1)+" \u0628\u0635\u0648\u062A \u0639\u0627\u0644\u064D")):li(0,"\u0623\u064A\u0642\u0638 \u0627\u0644\u0646\u0627\u0631","\u0627\u062D\u0641\u0638 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0645\u0634\u0627\u0639\u0644\u060C \u062B\u0645 \u0627\u0644\u0645\u0633\u0647\u0627 \u0628\u0627\u0644\u062A\u0631\u062A\u064A\u0628 \u0646\u0641\u0633\u0647"),Dh()}var Av=i=>{let t=[];for(;t.length<i;){let e=Math.floor(Math.random()*4);t.length&&t[t.length-1]===e&&Math.random()<.85||t.push(e)}return t};async function Dh(){jt.busy=!0,Le(["\u0627\u0644\u0646\u062F\u0627\u0621 \u0627\u0644\u0623\u0648\u0644","\u0627\u0644\u0646\u062F\u0627\u0621 \u0627\u0644\u062B\u0627\u0646\u064A","\u0627\u0644\u0646\u062F\u0627\u0621 \u0627\u0644\u0623\u062E\u064A\u0631: \u0627\u0644\u0646\u0627\u0631 \u062E\u0627\u0641\u062A\u0629\u2026 \u0627\u0633\u062A\u0645\u0639"][jt.round]),Pi(.25+jt.round*.2),await Qt(1.3),os()?Fe("fseq",{seq:Av(4+jt.round),r:jt.round}):jt.wait=!0}async function Hh(){jt.busy=!0,document.body.classList.add("watch"),await Qt(.8);let i=Jr(),t=jt.seq.length,e=Math.ceil(t/2);for(let n=0;n<t;n++){if(At!=="fire")return;let s=jt.seq[n];hd()&&(i===null||(i===0?n<e:n>=e))?Td(s,jt.round===2?.42:1):gt.on&&!hd()&&n===0&&ve("idle","\u0627\u0633\u062A\u0645\u0639 \u0644\u0640"+Fa()+"\u2026",3),await Qt([.66,.52,.44][jt.round]||.44)}document.body.classList.remove("watch"),jt.in=0,jt.busy=!1,Ge=Dt}function Td(i,t){let e=j.fires[i];e.k=Math.max(e.k,.55*(t||1)),e.pk=t||1,Qf(i)}function Rv(i){jt.busy||!kh()||(Ge=Dt,Cn(12),Fe("ftap",{i}))}async function Cv(i){if(Td(i),jt.seq[jt.in]!==i){if(jt.busy=!0,Di++,jt.lives--,Lh(),mh(),j.fires.forEach(t=>{t.pk=0}),Ve=.6,jt.lives<=0){yh(),j.storm=1,j.fires.forEach(t=>{t.to=0}),Le("\u0627\u0644\u0639\u0627\u0635\u0641\u0629 \u0623\u0637\u0641\u0623\u062A \u0643\u0644 \u0634\u064A\u0621"),ve("confused","\u0627\u0644\u0639\u0627\u0635\u0641\u0629 \u0623\u0637\u0641\u0623\u062A\u0647\u0627 \u0643\u0644\u0647\u0627! \u0644\u0627 \u0628\u0623\u0633\u2026 \u0646\u0628\u062F\u0623 \u0645\u0646 \u062C\u062F\u064A\u062F.",3.2),await Qt(3),j.storm=0,jt.round=0,jt.lives=3,Lh(),Dh();return}j.fires.forEach((t,e)=>{e>=jt.round&&(t.to=0)}),Le("\u0627\u0646\u0637\u0641\u0623\u062A \u0634\u0639\u0644\u0629\u2026 \u0627\u0646\u0638\u0631 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649"),ve("confused","\u0627\u0646\u0637\u0641\u0623\u062A! \u0631\u0643\u0651\u0632 \u0645\u0639\u064A \u0645\u0631\u0629 \u0623\u062E\u0631\u0649.",2.4),await Qt(1.6),Hh();return}jt.in++,jt.in===jt.seq.length&&(jt.busy=!0,await Qt(.5),qr(),j.fires.forEach((t,e)=>{e<=jt.round&&(t.to=1)}),jt.round++,jt.round<3?(await Qt(1.2),Dh()):(j.fires.forEach(t=>{t.to=1}),j.emb.material.uniforms.k.value=1,Cn([30,40,60]),Pi(0),Mt("lives").hidden=!0,Le("\u0627\u0644\u0646\u0627\u0631 \u0627\u0633\u062A\u064A\u0642\u0638\u062A"),ve("yay","\u0635\u062D\u062A \u0627\u0644\u0646\u0627\u0631! \u0623\u0646\u062A \u0631\u0627\u0626\u0639.",2.6),await Qt(2.4),Iv()))}var Pa=i=>te(Math.sin(i),0,Math.cos(i)),er=te(-8.2,12.5,-3.5),sr=null,fd=!1,sn=null,Ta=0,tr=0,dd=0,Vh=100;async function Iv(){if(At="to",or=2,Wn(""),await ka("\u0627\u0644\u0641\u0635\u0644 \u0627\u0644\u062B\u0627\u0646\u064A","\u0646\u0648\u0631 \u0627\u0644\u0642\u0645\u0631",gt.on?"\u0648\u0627\u062D\u062F \u064A\u0631\u0649 \u0627\u0644\u0646\u0648\u0631\u060C \u0648\u0627\u0644\u0628\u0627\u0642\u0648\u0646 \u064A\u062F\u064A\u0631\u0648\u0646 \u0627\u0644\u0645\u0631\u0627\u064A\u0627":"\u063A\u064A\u0645\u0629 \u062A\u0642\u062A\u0631\u0628. \u0627\u062C\u0645\u0639 \u0627\u0644\u0646\u0648\u0631 \u0642\u0628\u0644 \u0623\u0646 \u064A\u062E\u062A\u0641\u064A \u0627\u0644\u0642\u0645\u0631"),!gt.on)li(1,"\u0627\u062C\u0645\u0639 \u0646\u0648\u0631 \u0627\u0644\u0642\u0645\u0631","\u0623\u062F\u0650\u0631 \u0627\u0644\u0645\u0631\u0627\u064A\u0627 \u062D\u062A\u0649 \u064A\u0645\u0631\u0651 \u0627\u0644\u0646\u0648\u0631 \u0628\u0627\u0644\u0623\u0631\u0628\u0639 \u0648\u064A\u0635\u0644 \u0625\u0644\u0649 \u0639\u064A\u0646 \u0627\u0644\u0630\u064A\u0628");else if(is())li(1,"\u0627\u062C\u0645\u0639 \u0646\u0648\u0631 \u0627\u0644\u0642\u0645\u0631","\u0623\u0646\u062A \u0648\u062D\u062F\u0643 \u062A\u0631\u0649 \u0627\u0644\u0646\u0648\u0631. \u0642\u0644 \u0644\u0632\u0645\u0644\u0627\u0626\u0643 \u0623\u064A \u0645\u0631\u0622\u0629 \u064A\u062F\u064A\u0631\u0648\u0646 \u0648\u0625\u0644\u0649 \u0623\u064A\u0646"),Wn("\u062F\u0648\u0631\u0643: \u0623\u0646\u062A \u062A\u0631\u0649 \u0634\u0639\u0627\u0639 \u0627\u0644\u0646\u0648\u0631. \u0648\u062C\u0651\u0647 "+Fa()+" \u0644\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0631\u0627\u064A\u0627");else{let i=[0,1,2,3].filter(Ih).length;li(1,"\u0623\u062F\u0650\u0631 \u0627\u0644\u0645\u0631\u0627\u064A\u0627","\u0644\u0627 \u062A\u0631\u0649 \u0627\u0644\u0646\u0648\u0631: "+as(1)+" \u064A\u0642\u0648\u0644 \u0644\u0643 \u0623\u064A\u0646 \u062A\u0648\u062C\u0651\u0647 "+(i===4?"\u0627\u0644\u0645\u0631\u0627\u064A\u0627":"\u0645\u0631\u0622\u062A\u064A\u0643")),Wn("\u062F\u0648\u0631\u0643: \u0623\u062F\u0650\u0631 "+(i===4?"\u0627\u0644\u0645\u0631\u0627\u064A\u0627 \u0627\u0644\u0623\u0631\u0628\u0639":"\u0627\u0644\u0645\u0631\u0622\u062A\u064A\u0646 \u0627\u0644\u0645\u0636\u064A\u0626\u062A\u064A\u0646 \u0628\u062D\u0627\u0641\u0629 \u0630\u0647\u0628\u064A\u0629")+" \u0643\u0645\u0627 \u064A\u0642\u0648\u0644 \u0644\u0643 "+as(1))}ve("point","\u0646\u062D\u062A\u0627\u062C \u0646\u0648\u0631 \u0627\u0644\u0642\u0645\u0631 \u0644\u064A\u0635\u0644 \u0625\u0644\u0649 \u0639\u064A\u0646 \u0627\u0644\u0630\u064A\u0628 \u0639\u0644\u0649 \u0627\u0644\u0628\u0627\u0628\u2026 \u0648\u0627\u0644\u063A\u064A\u0645\u0629 \u062A\u0642\u062A\u0631\u0628!",4),sr=te(0,j.CY,-.05),Ad(),j.mirrors.forEach((i,t)=>{i.mine=Ih(t)}),await hn("mirror",3.2),await Ae(1.4,i=>{j.bk=i}),At="mirror",tr=Vh,Ge=Dt,Oi(1,"\u0627\u0644\u063A\u064A\u0645\u0629")}function Ad(){j.mirrors.forEach(i=>{let t;do t=zh()*6.28-3.14;while(Math.abs(t)<.25);i.to=t})}var Oi=(i,t)=>{let e=Mt("tbar");if(i==null){e.hidden=!0;return}e.hidden=!1,Mt("tb-t").textContent=t||"",Mt("tb-f").style.width=Math.max(0,Math.min(1,i))*100+"%",e.classList.toggle("low",i<.25)};async function Pv(){At="dark",Di++,yh(),ve("confused","\u063A\u0637\u0651\u062A \u0627\u0644\u063A\u064A\u0645\u0629 \u0627\u0644\u0642\u0645\u0631\u2026 \u062A\u0628\u0639\u062B\u0631\u062A \u0627\u0644\u0645\u0631\u0627\u064A\u0627!",3.2),j.moonT=.18,await Ae(1.2,i=>{j.bk=1-i}),Ad(),await Qt(3.2),j.moonT=1,await Ae(1.2,i=>{j.bk=i}),tr=Vh,At="mirror",Ge=Dt}var Rd=(i,t)=>Math.atan2(t.x-i.x,t.z-i.z),rr=i=>Math.atan2(Math.sin(i),Math.cos(i));function Lv(i,t){let e=j.mirrors,n=e[i].p,s=Pa(t),r={t:13,k:"air"};j.blocks.forEach(o=>{let a=o[0]-n.x,l=o[1]-n.z,c=a*s.x+l*s.z;if(c<=0)return;let h=Math.hypot(a-s.x*c,l-s.z*c);if(h<o[2]){let u=c-Math.sqrt(o[2]*o[2]-h*h);u<r.t&&(r={t:u,k:"block"})}}),e.forEach((o,a)=>{if(a===i)return;let l=o.p.x-n.x,c=o.p.z-n.z,h=l*s.x+c*s.z;if(h<=0)return;Math.hypot(l-s.x*h,c-s.z*h)<.34&&h<r.t&&(r={t:h,k:"m",j:a})});{let o=sr.x-n.x,a=sr.z-n.z,l=o*s.x+a*s.z;l>0&&Math.hypot(o-s.x*l,a-s.z*l)<.42&&l<r.t&&(r={t:l,k:"gem"})}if(s.z<0){let o=(.35-n.z)/s.z;o>0&&o<r.t&&r.k!=="gem"&&(r={t:o,k:"wall"})}return Object.assign(r,{o:n,d:s})}function Dv(i,t){let e=j.mirrors[i].p,n=t,s=.028;return j.mirrors.map(r=>r.p).concat([sr]).forEach((r,o)=>{if(o===i)return;let a=Rd(e,r),l=Math.abs(rr(a-t));l<s&&(s=l,n=a)}),n}function Uv(){let i=is()?1:0,t=(j.bk||0)*i,e=j.mirrors;j.setBeam(0,er,e[0].p,t*.8,1);let n=[],s=0,r=1,o="";for(;r<6;r++){if(n.includes(s)){o="loop";break}n.push(s);let a=Lv(s,e[s].yaw),l=a.k==="m"?e[a.j].p:a.k==="gem"?sr:a.o.clone().addScaledVector(a.d,a.t);if(j.setBeam(r,a.o,l,t*(1+r*.06),1),a.k!=="m"){o=a.k,r++;break}s=a.j}for(;r<6;r++)j.setBeam(r,er,er,0);return e.forEach((a,l)=>{a.onT=n.includes(l)&&i?1:0}),{seen:n,end:o}}function La(){let i=j.mirrors;i.forEach(e=>{e.yaw+=rr(e.to-e.yaw)*.3});let t=Uv();t.seen.length!==Ta&&At==="mirror"&&is()&&(t.seen.length>Ta&&(_h(t.seen.length),Cn(15)),Ta=t.seen.length,Mt("g-x").textContent="\u0645\u0631\u0627\u064A\u0627 \u0645\u0636\u064A\u0626\u0629: "+Ta+" \u0645\u0646 4"),i.forEach((e,n)=>{let s=n===0?er:null,r=s?s.clone().sub(e.p).normalize():null;if(!r){let a=t.seen.indexOf(n);r=a>0?i[t.seen[a-1]].p.clone().sub(e.p).normalize():Pa(e.yaw+1.2)}let o=r.add(Pa(e.yaw)).normalize();o.lengthSq()<.01&&o.copy(Pa(e.yaw)),e.H.lookAt(e.p.clone().add(o)),e.mr.emissive.setHex(gt.on&&e.mine&&!is()?16758344:10473727),gt.on&&e.mine&&!is()&&(e.mr.emissiveIntensity=.35+.15*Math.sin(Dt*3+n))}),At==="mirror"&&os()&&(t.end==="gem"&&t.seen.length===4&&!sn&&!fd?(fd=!0,Fe("mok")):t.end==="gem"&&t.seen.length<4&&!La.w&&is()?(La.w=1,Le("\u0627\u0644\u0646\u0648\u0631 \u0636\u0639\u064A\u0641\u2026 \u0645\u0631\u0651\u0631\u0647 \u0628\u0627\u0644\u0645\u0631\u0627\u064A\u0627 \u0627\u0644\u0623\u0631\u0628\u0639")):t.end!=="gem"&&(La.w=0)),j.eyeT=At==="mirror"&&t.end==="gem"?t.seen.length===4?4:.7:j.eyeT||0}async function Nv(){At="cut",Oi(null),Wn(""),qr(),Cn([20,30,20,30,90]),j.eyeT=7,Le("\u0627\u0644\u0639\u064A\u0646 \u0623\u0628\u0635\u0631\u062A"),ve("found","\u0639\u064A\u0646 \u0627\u0644\u0630\u064A\u0628 \u0623\u0636\u0627\u0621\u062A! \u0627\u0644\u0628\u0627\u0628 \u064A\u0633\u062A\u064A\u0642\u0638\u2026",3),In(!0),await Qt(1.2),hn("door",3.4,.6),await Qt(1.2),vh();for(let i=0;i<8;i++)j.rings.forEach(t=>{t.gl[i].gT=.75}),await Qt(.14);await Qt(.8),Fv(),await Ae(1.4,i=>{j.bk=1-i}),await Qt(.8),In(!1),await ka("\u0627\u0644\u0641\u0635\u0644 \u0627\u0644\u062B\u0627\u0644\u062B","\u0642\u0641\u0644 \u0627\u0644\u0630\u064A\u0628",gt.on?"\u0643\u0644 \u062D\u0644\u0642\u0629 \u0645\u0639 \u0644\u0627\u0639\u0628\u060C \u0648\u0644\u063A\u0632\u0647\u0627 \u0645\u0639 \u0644\u0627\u0639\u0628 \u0622\u062E\u0631":"\u062B\u0644\u0627\u062B\u0629 \u0623\u0644\u063A\u0627\u0632. \u0648\u0627\u0644\u0642\u0641\u0644 \u064A\u0639\u0627\u0642\u0628 \u0645\u0646 \u064A\u062E\u0637\u0626"),Id()}function Fv(){wa(2.6),Ve=.7,eo=Dt+4,j.cols.concat(j.mirrors.map(i=>i.G)).forEach((i,t)=>{let e=i.position.y;Ae(2.4+t*.12,n=>{i.position.y=e-3.4*n,i.rotation.z=.06*n*(t%2?1:-1)}).then(()=>{i.visible=!1})})}var Uh=[["\u0627\u0644\u062D\u0644\u0642\u0629 \u0627\u0644\u0643\u0628\u0631\u0649","\u0623\u0636\u064A\u0621\u064F \u0628\u0644\u0627 \u0646\u0627\u0631\u060C \u0648\u0623\u0646\u0642\u0635\u064F \u0643\u0644\u064E\u0651 \u0644\u064A\u0644\u0629\u064D \u062B\u0645 \u0623\u0639\u0648\u062F."],["\u0627\u0644\u062D\u0644\u0642\u0629 \u0627\u0644\u0648\u0633\u0637\u0649","\u0642\u062F\u0645\u064A \u0641\u064A \u0627\u0644\u0645\u0627\u0621 \u0648\u0631\u0623\u0633\u064A \u0641\u064A \u0627\u0644\u0646\u0627\u0631\u060C \u0648\u0645\u0646 \u0631\u0645\u0627\u0646\u064A \u0628\u062D\u062C\u0631\u064D \u0623\u0637\u0639\u0645\u062A\u0647."],["\u0627\u0644\u062D\u0644\u0642\u0629 \u0627\u0644\u0635\u063A\u0631\u0649","\u0623\u062D\u0645\u0644\u064F \u0627\u0644\u0628\u064A\u062A\u064E \u0648\u0644\u0627 \u0623\u0633\u0643\u0646\u0647\u060C \u0648\u0623\u0635\u0628\u0631\u064F \u0639\u0644\u0649 \u0627\u0644\u0639\u0637\u0634 \u0648\u0644\u0627 \u0623\u0634\u0643\u0648."]],ss=[0,2,3],Ie=null,pd=0;function Cd(){j.rings.forEach((i,t)=>{let e;do e=Math.floor(zh()*8);while(j.ORD[t][e]===ss[t]);i.to=e*Math.PI/4+Math.round(i.to/(Math.PI*2))*Math.PI*2})}function Id(){At="rings",or=3,Ge=Dt;let i=[0,1,2].filter(Ph),t=[0,1,2].filter(ud),e=n=>Uh[n][0];li(2,"\u0627\u0641\u062A\u062D \u0642\u0641\u0644 \u0627\u0644\u0630\u064A\u0628",gt.on?"\u062A\u062F\u064A\u0631: "+i.map(e).join("\u060C ")+" \xB7 \u0645\u0639\u0643 \u0644\u063A\u0632: "+t.map(e).join("\u060C "):"\u0623\u062F\u0650\u0631 \u0643\u0644 \u062D\u0644\u0642\u0629 \u062D\u062A\u0649 \u064A\u0642\u0641 \u062C\u0648\u0627\u0628 \u0644\u063A\u0632\u0647\u0627 \u062A\u062D\u062A \u0627\u0644\u0633\u0647\u0645\u060C \u062B\u0645 \u0627\u0644\u0645\u0633 \u0631\u0623\u0633 \u0627\u0644\u0630\u064A\u0628"),gt.on&&Wn("\u062F\u0648\u0631\u0643: \u0627\u0642\u0631\u0623 \u0644\u063A\u0632\u0643 \u0644\u0632\u0645\u064A\u0644\u0643 \u0635\u0627\u062D\u0628 \u0627\u0644\u062D\u0644\u0642\u0629\u060C \u0648\u0623\u062F\u0650\u0631 \u062D\u0644\u0642\u062A\u0643 \u062D\u064A\u0646 \u064A\u0642\u0648\u0644 \u0644\u0643 \u062C\u0648\u0627\u0628\u0647\u0627"),Mt("rid").innerHTML=Uh.map((n,s)=>ud(s)?`<li><i></i><div><small>${n[0]}${gt.on?" \xB7 \u064A\u062F\u064A\u0631\u0647\u0627 "+as(s%gt.n):""}</small>${n[1]}</div></li>`:"").join(""),Mt("rid").classList.add("on"),j.rings.forEach((n,s)=>{n.mine=Ph(s)}),Cd(),Mt("ok").hidden=!1,document.body.classList.add("rings"),ve("idle","\u062C\u062F\u0651\u064A \u0643\u0627\u0646 \u064A\u062D\u0628 \u0627\u0644\u0623\u0644\u063A\u0627\u0632\u2026 \u0643\u0644 \u062D\u0644\u0642\u0629 \u0644\u0647\u0627 \u062C\u0648\u0627\u0628.",4)}var Oa=i=>{let t=(Math.round(i.to/(Math.PI/4))%8+8)%8;return j.ORD[i.i][t]};async function Ov(){if(At!=="rings")return;if(Ge=Dt,!j.rings.every((t,e)=>Oa(t)===ss[e])){pd++,Di++,td(),Ve=1.1,Cn([60,40,60]),j.burst.material.uniforms.k.value=.12;let t=j.rings.filter((e,n)=>Oa(e)===ss[n]).length;Le(pd>1&&t?"\u0627\u0644\u062D\u062C\u0631 \u064A\u0631\u0641\u0636\u2026 \u0648\u0643\u0627\u0646 \u0641\u064A\u0647 "+t+" \u0635\u062D\u064A\u062D":"\u0627\u0644\u062D\u062C\u0631 \u064A\u0631\u0641\u0636\u2026 \u0648\u062A\u0628\u0639\u062B\u0631\u062A \u0627\u0644\u062D\u0644\u0642\u0627\u062A"),ve("confused","\u0623\u0648\u0647! \u0627\u0644\u0642\u0641\u0644 \u0628\u0639\u062B\u0631 \u0627\u0644\u062D\u0644\u0642\u0627\u062A\u2026 \u0641\u0643\u0651\u0631 \u0641\u064A \u0627\u0644\u0644\u063A\u0632 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649.",3),await Qt(.5),wa(1.2),Cd();return}At="cut",Wn(""),Mt("rid").classList.remove("on"),Mt("ok").hidden=!0,document.body.classList.remove("rings"),qr(),j.ptr.emissiveIntensity=4,Cn([40,40,40,40,200]),j.rings.forEach((t,e)=>t.gl.forEach(n=>{n.gT=j.ORD[t.i][t.gl.indexOf(n)]===ss[e]?6:.15})),ve("found","\u0641\u064F\u062A\u062D \u0627\u0644\u0642\u0641\u0644!",2),await Qt(1.4),zv()}var re={need:12,got:0,miss:0,max:4,next:0,life:1.7,id:0},Bv=[16753212,5227775,9429866];async function zv(){At="cut",Zs(),Ve=1.4,j.burst.material.uniforms.bt.value=Dt,j.burst.material.uniforms.k.value=.5,ve("confused","\u0627\u0644\u0628\u0627\u0628 \u064A\u062D\u0627\u0648\u0644 \u0623\u0646 \u064A\u064F\u063A\u0644\u0642 \u0646\u0641\u0633\u0647! \u0623\u0633\u0631\u0639\u0648\u0627!",2.6),await Qt(1.6);let i=gt.on?10+4*gt.n:12;re.need=i,await ka("\u0627\u0644\u0641\u0635\u0644 \u0627\u0644\u0631\u0627\u0628\u0639","\u0627\u0644\u0628\u0627\u0628 \u064A\u0642\u0627\u0648\u0645",gt.on?"\u0644\u0643\u0644 \u0644\u0627\u0639\u0628 \u0644\u0648\u0646. \u0627\u0644\u0645\u0633 \u0634\u0642\u0648\u0642 \u0644\u0648\u0646\u0643 \u0641\u0642\u0637":"\u0627\u0644\u0645\u0633 \u0643\u0644 \u0634\u0642\u0651 \u0645\u0636\u064A\u0621 \u0642\u0628\u0644 \u0623\u0646 \u064A\u0646\u0637\u0641\u0626. "+i+" \u0634\u0642\u0627\u064B\u060C \u0648\u0644\u0627 \u062A\u064F\u0641\u0644\u062A \u0623\u0643\u062B\u0631 \u0645\u0646 "+(re.max-1)),li(3,"\u0623\u063A\u0644\u0642 \u0627\u0644\u0634\u0642\u0648\u0642",gt.on?"\u0644\u0648\u0646\u0643: "+["\u0627\u0644\u0628\u0631\u062A\u0642\u0627\u0644\u064A","\u0627\u0644\u0623\u0632\u0631\u0642","\u0627\u0644\u0623\u062E\u0636\u0631"][gt.I]+". \u0627\u0644\u0645\u0633 \u0634\u0642\u0648\u0642 \u0644\u0648\u0646\u0643 \u0641\u0642\u0637":"\u0627\u0644\u0645\u0633 \u0643\u0644 \u0634\u0642\u0651 \u0645\u0636\u064A\u0621 \u0642\u0628\u0644 \u0623\u0646 \u064A\u0646\u0637\u0641\u0626"),gt.on&&Wn("\u062F\u0648\u0631\u0643: \u0634\u0642\u0648\u0642\u0643 \u0644\u0648\u0646\u0647\u0627 "+["\u0628\u0631\u062A\u0642\u0627\u0644\u064A","\u0623\u0632\u0631\u0642","\u0623\u062E\u0636\u0631"][gt.I]),re.got=0,re.miss=0,re.next=Dt+.6,re.life=1.7,At="seal",or=4,Ge=Dt,Oi(0,"\u0627\u0644\u0634\u0642\u0648\u0642"),Pi(.55)}function kv(){if(At!=="seal"||!os())return;let i=j.cracks;if(Dt>re.next&&i.filter(t=>t.on).length<(gt.on?Math.min(3,gt.n+1):2)){let t,e,n=0;for(let s=0;s<20&&!n;s++)t=Math.random()*6.28,e=.95+Math.random()*1.15,n=i.every(r=>!r.on||Math.hypot(r.m.position.x-Math.cos(t)*e,r.m.position.y-Math.sin(t)*e)>1.1);Fe("cr",{id:++re.id,x:+(Math.cos(t)*e).toFixed(3),y:+(Math.sin(t)*e).toFixed(3),o:gt.on?Math.floor(Math.random()*gt.n):0,z:+(Math.random()*6).toFixed(2)}),re.next=Dt+Math.max(gt.on?.4:.45,1.05-re.got*.04)}i.forEach(t=>{t.on&&!t.gone&&Dt-t.h0>re.life+(gt.on?.35:0)&&(t.gone=1,Fe("ms",{id:t.id}))})}function Hv(){Gh(i=>{if(!i.on)return;let t=(Dt-i.t0)/re.life;i.u.k.value=Math.min(1,t*5)*(1-Math.max(0,Math.min(1,t)-.75)*4),i.u.t.value=Dt})}var Gh=i=>j.cracks.forEach(i);function Vv(i){let t=j.cracks.find(e=>!e.on)||j.cracks[0];t.on=!0,t.gone=0,t.id=i.id,t.o=i.o,t.t0=Dt,t.h0=Dt,t.m.position.set(i.x,i.y,.5),t.m.rotation.z=i.z,t.m.visible=!0,t.m.material.uniforms.col.value.setHex(gt.on?Bv[i.o]:16753212),t.m.scale.setScalar(!gt.on||i.o===gt.I?1:.82),xh(.8)}function Gv(i){let t=j.cracks.find(e=>e.on&&e.id===i);t&&(t.on=!1,t.m.visible=!1,re.got++,rd(re.got),Oi(re.got/re.need,"\u0627\u0644\u0634\u0642\u0648\u0642 "+re.got+" / "+re.need),re.got>=re.need&&os()&&Fe("swin"))}function Wv(i){let t=j.cracks.find(e=>e.on&&e.id===i);t&&(t.on=!1,t.m.visible=!1,re.miss++,Di++,mh(),Ve=.5,Cn(80),re.miss<re.max&&Le("\u0623\u0641\u0644\u062A\u064E\u0651 \u0634\u0642\u0627\u064B ("+re.miss+" \u0645\u0646 "+(re.max-1)+")"),Pi(.55+.4*(re.miss/re.max)),re.miss>=re.max&&os()&&Fe("sfail"))}function Xv(i){let t=j.door.worldToLocal(i.clone()),e=null,n=.5;j.cracks.forEach(s=>{if(!s.on||gt.on&&s.o!==gt.I)return;let r=Math.hypot(s.m.position.x-t.x,s.m.position.y-t.y);r<n&&(n=r,e=s)}),e&&(Ge=Dt,Cn(18),gt.on&&e.m.scale.setScalar(.6),Fe("sl",{id:e.id}))}async function qv(){At="cut",Gh(i=>{i.on=!1,i.m.visible=!1}),Oi(null),Pi(0),Zs(),Ve=1.6,Le("\u0623\u064F\u063A\u0644\u0642 \u0627\u0644\u0628\u0627\u0628\u2026 \u0648\u062A\u0628\u0639\u062B\u0631 \u0627\u0644\u0642\u0641\u0644"),ve("confused","\u0644\u0645 \u0646\u0643\u0646 \u0633\u0631\u064A\u0639\u064A\u0646 \u0628\u0645\u0627 \u064A\u0643\u0641\u064A\u2026 \u0647\u064A\u0627 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649!",3),await Qt(2.8),Id()}async function Yv(){At="cut",Gh(i=>{i.on=!1,i.m.visible=!1}),Oi(null),Wn(""),Pi(0),Mt("hud").classList.remove("on"),qr(),Le("\u062B\u0628\u062A \u0627\u0644\u0628\u0627\u0628"),ve("yay","\u062B\u0628\u062A \u0627\u0644\u0628\u0627\u0628! \u0647\u064A\u0627 \u0646\u062F\u062E\u0644!",2.4),await Qt(1.2),Zv()}async function Zv(){mv=Dt,In(!0),j.wolfT=2.2,hn("gate",2.4),await Qt(1.5),Zs(),Ve=1.2,j.burst.material.uniforms.bt.value=Dt,j.burst.material.uniforms.k.value=1.3,j.room.visible=!0,j.bk=0,j.inRoom=!0,j.keyM="",j.key.intensity=0,[1,2].forEach(e=>{let n=j.fires[e].l;n.color.set(16754250),n.intensity=0,n.distance=13,n.position.set(e===1?-1.7:1.7,3.7,-3.1)}),j.roomT=1,eo=Dt+9,j.rings.forEach((e,n)=>{e.spin=[1,-1.4,1.9][n]}),await Qt(.9),wa(4.2),eo=Dt+7,j.rings.forEach(e=>{e.spin=0});let i=j.door.position.x,t=j.door.position.z;await Ae(1.1,e=>{j.door.position.z=t-.34*e}),Ae(4.2,e=>{j.door.position.x=i-4.95*e,j.door.rotation.z=4.95*e/2.35,Ve=Math.max(Ve,.28*(1-e))},e=>e<.5?2*e*e:1-Math.pow(-2*e+2,2)/2),await Qt(1.4),await Sd(async e=>{hn("enter",4.4,.1),await Qt(2.2),await Zr("search","\u0647\u0630\u0647 \u063A\u0631\u0641\u0629 \u062C\u062F\u0651\u064A\u2026 \u0644\u0645 \u064A\u062F\u062E\u0644\u0647\u0627 \u0623\u062D\u062F \u0645\u0646\u0630 \u0623\u0644\u0641 \u0639\u0627\u0645.",3,e),await hn("chest",3)}),In(!1),Jv()}var ri=0,rs=!1,Sh=0,Ui={};function Jv(){At="chest",or=5,j.key.color.set(16764800),j.key.position.set(0,2,-4.1),j.key.distance=7,Ge=Dt,ri=0,li(4,"\u0627\u0644\u0635\u0646\u062F\u0648\u0642",gt.on?"\u0627\u0636\u063A\u0637\u0648\u0627 \u0643\u0644\u0643\u0645 \u0639\u0644\u0649 \u0627\u0644\u0635\u0646\u062F\u0648\u0642 \u0641\u064A \u0627\u0644\u0648\u0642\u062A \u0646\u0641\u0633\u0647":"\u0627\u0644\u0645\u0633 \u0627\u0644\u0635\u0646\u062F\u0648\u0642 \u0648\u0627\u0633\u062A\u0645\u0631\u0651 \u0628\u0627\u0644\u0636\u063A\u0637"),Mt("hold").classList.add("on"),ve("point",gt.on?"\u0627\u0644\u0635\u0646\u062F\u0648\u0642 \u062B\u0642\u064A\u0644\u2026 \u064A\u062D\u062A\u0627\u062C\u0643\u0645 \u0643\u0644\u0643\u0645 \u0645\u0639\u0627\u064B!":"\u0627\u0644\u0635\u0646\u062F\u0648\u0642! \u0627\u0636\u063A\u0637 \u0639\u0644\u064A\u0647 \u0648\u0644\u0627 \u062A\u062A\u0631\u0643.",4)}var $v=()=>gt.on?gt.M.every((i,t)=>Ui[t]):!!Ui[0];function Ba(i){At!=="chest"||!!Ui[gt.on?gt.I:0]===i||(gt.on?Fe("hd",{p:gt.I,v:i}):Ui[0]=i)}async function Kv(){At="cut",eo=Dt+6,Mt("hold").classList.remove("on"),Mt("hud").classList.remove("on"),In(!0),ed(),Cn([30,30,30,30,30,30,160]),Ae(.5,i=>{j.lock.rotation.x=-.5*i}),await Qt(.35),Ae(1.7,i=>{j.lid.rotation.x=-1.85*i},i=>1-Math.pow(1-i,3)),await Ae(1.2,i=>{j.key.intensity=22*i,Fi.uniforms.warm.value=i}),vh(),j.medal.visible=!0,hn("medal",2.6),ve("yay","\u0643\u0646\u0632 \u062C\u062F\u0651\u064A! \u0634\u0643\u0631\u0627\u064B \u0644\u0623\u0646\u0643 \u0633\u0627\u0639\u062F\u062A\u0646\u064A.",4),Ae(2.8,i=>{j.medal.position.set(0,1.75+1.05*i,-4.15+.55*i),j.medal.scale.setScalar(.25+.75*i),j.key.position.lerpVectors(te(0,2,-4.1),te(.3,3,-2.7),i),j.key.intensity=22-14*i}),await Qt(2.6),In(!1),Qv()}var Pd=(i,t,e)=>t+e<=2&&i<=480?3:t+e<=6&&i<=720?2:1,jv=(i,t,e)=>Math.max(250,300+Math.max(0,600-i)+Pd(i,t,e)*100-e*40-t*15);async function Qv(){At="reward",ve("");let i={sec:Math.max(40,Math.round(Dt-Qr)),err:Di,hint:Js};if(i.stars=Pd(i.sec,Di,Js),i.xp=jv(i.sec,Di,Js),Mt("r-mode").textContent=ae&&ae.mode==="rec"?"\u062C\u0627\u0631\u064A \u062D\u0641\u0638 \u0627\u0644\u0646\u062A\u064A\u062C\u0629\u2026":"\u0645\u062D\u0627\u0648\u0644\u0629 \u062A\u062F\u0631\u064A\u0628\u060C \u0644\u0627 \u062A\u064F\u062D\u0633\u0628",ae&&ae.mode==="rec")try{let s=await ae.finish({err:Di,hint:Js});s&&s.sec?(i=s,Mt("r-mode").textContent=s.rank?"\u062A\u0631\u062A\u064A\u0628\u0643 "+s.rank+" \u0645\u0646 "+s.n+" \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0628\u0627\u0628":"\u062D\u064F\u0641\u0638\u062A \u0627\u0644\u0646\u062A\u064A\u062C\u0629"):Mt("r-mode").textContent="\u0644\u0645 \u062A\u064F\u062D\u0641\u0638 \u0627\u0644\u0646\u062A\u064A\u062C\u0629"}catch(s){Mt("r-mode").textContent="\u0644\u0645 \u062A\u064F\u062D\u0641\u0638 \u0627\u0644\u0646\u062A\u064A\u062C\u0629. \u062A\u062D\u0642\u0651\u0642 \u0645\u0646 \u0627\u0644\u0625\u0646\u062A\u0631\u0646\u062A"}gt.on&&(Mt("r-team").textContent="\u0627\u0644\u0641\u0631\u064A\u0642: "+gt.M.map(s=>s.nm).join("\u060C "));let t=i.sec,e=i.stars,n=i.xp;Mt("r-time").textContent=Math.floor(t/60)+":"+(t%60<10?"0":"")+t%60,Mt("r-err").textContent=i.err,Mt("r-hint").textContent=i.hint,document.querySelectorAll("#r-st svg").forEach((s,r)=>{s.classList.toggle("on",r<e)}),Mt("reward").classList.add("on"),Ae(1.8,s=>{Mt("r-xp").textContent=Math.round(n*s),Mt("r-bar").style.width=Math.min(100,n/10*s)+"%"},s=>1-Math.pow(1-s,3))}async function ty(){At="cut",Mt("reward").classList.remove("on"),In(!0),Ae(1.4,i=>{j.medal.scale.setScalar(Math.max(.001,1-i)),j.key.intensity=8*(1-i)}),await Qt(.6),hn("enter",2.2),await Qt(1.2),j.roomT=.25,Ae(1.2,i=>{Fi.uniforms.warm.value=1-i}),Zs(),Ve=1.3,j.fires.forEach(i=>{i.to=0}),ve("confused","\u0645\u0627 \u0647\u0630\u0627 \u0627\u0644\u0635\u0648\u062A\u061F!",2.2),await Qt(1.8),ir.p.copy(Rn.p),ir.l.copy(Rn.l),Ua={p:te(0,2,-2.6),l:te(0,2.1,8)},Kr=0,Na=2.4,Bh=0,j.moonT=.12,await Qt(3.4),j.eyes.position.set(0,1.7,7.4),j.eyes.visible=!0,j.eyes.scale.set(1,.01,1),od(),await Ae(.5,i=>{j.eyes.scale.y=.01+.99*i}),Ae(3.4,i=>{j.eyes.position.z=7.4-3.2*i}),await Qt(2.3),await Ae(.12,i=>{j.eyes.scale.y=1-i*.98}),await Ae(.12,i=>{j.eyes.scale.y=.02+i*.98}),await Qt(.6),ve("confused","\u0644\u0633\u0646\u0627 \u0648\u062D\u062F\u0646\u0627 \u0647\u0646\u0627\u2026 \u0623\u062D\u062F\u064C \u0622\u062E\u0631 \u064A\u0631\u064A\u062F \u0643\u0646\u0632 \u062C\u062F\u0651\u064A.",3),await Qt(2.6),await Ae(.25,i=>{Fi.uniforms.fade.value=1-i}),Zs(),ve(""),j.eyes.visible=!1,At="end",Mt("e-next").textContent=ae&&ae.nextTxt?ae.nextTxt:"\u0627\u0644\u0628\u0627\u0628 \u0627\u0644\u062B\u0627\u0646\u064A \u0642\u0631\u064A\u0628\u0627\u064B",Mt("end").classList.add("on"),gt.room&&setTimeout(()=>{try{gt.room.close()}catch(i){}},4e3)}function ey(){["fire","mirror","rings"].includes(At)&&Fe("hint")}function ny(){if(At==="fire"){if(jt.busy)return;Js++,ve("point","\u0627\u0646\u0638\u0631 \u062C\u064A\u062F\u0627\u064B\u2026 \u0633\u0623\u0639\u064A\u062F\u0647\u0627 \u0645\u0631\u0629.",2.4),Hh();return}if(Js++,Ge=Dt,At==="mirror"){let t=[0,2,1,3],e=[j.mirrors[2].p,j.mirrors[1].p,j.mirrors[3].p,sr];for(let n=0;n<4;n++){let s=t[n],r=Rd(j.mirrors[s].p,e[n]);if(Math.abs(rr(r-j.mirrors[s].to))>.02){j.mirrors[s].to=r,_h(1),ve("point","\u0639\u062F\u0651\u0644\u062A \u0644\u0643\u0645 \u0645\u0631\u0622\u0629 \u0648\u0627\u062D\u062F\u0629.",2.4);return}}return}let i=j.rings.filter((t,e)=>Oa(t)!==ss[e])[0];i&&(ve("point","\u062C\u0648\u0627\u0628 "+Uh[i.i][0]+": "+Vf[ss[i.i]],3.4),i.gl.forEach((t,e)=>{j.ORD[i.i][e]===ss[i.i]&&(t.gT=5,t.hold=Dt+4)}))}var iy={fseq:()=>At==="fire"&&jt.busy,ftap:()=>At==="fire"&&!jt.busy,yaw:()=>At==="mirror",cloud:()=>At==="mirror",mok:()=>At==="mirror",ring:()=>At==="rings",try:()=>At==="rings",cr:()=>At==="seal",sl:()=>At==="seal",ms:()=>At==="seal",swin:()=>At==="seal",sfail:()=>At==="seal",hd:()=>At==="chest",open:()=>At==="chest",hint:()=>["fire","mirror","rings"].includes(At)&&!(At==="fire"&&jt.busy)};function sy(i,t){switch(i){case"fseq":jt.seq=t.seq,jt.wait=!1,Hh();break;case"ftap":Cv(t.i);break;case"yaw":{let e=j.mirrors[t.i];e&&!(sn&&sn.i===t.i)&&(e.to=t.y);break}case"cloud":Pv();break;case"mok":Nv();break;case"ring":{let e=j.rings[t.i];e&&!(Ie&&Ie.r===e)&&(e.to=t.to);break}case"try":Ov();break;case"cr":Vv(t);break;case"sl":Gv(t.id);break;case"ms":Wv(t.id);break;case"swin":Yv();break;case"sfail":qv();break;case"hd":Ui[t.p]=!!t.v;break;case"open":Kv();break;case"hint":ny();break;case"drop":{let e=gt.M.findIndex(n=>n.id===t.id);e>=0&&Le("\u0627\u0646\u0642\u0637\u0639 \u0627\u062A\u0635\u0627\u0644 "+gt.M[e].nm);break}}}var md={fseq:1,ftap:1,yaw:2,cloud:2,mok:2,ring:3,try:3,cr:4,sl:4,ms:4,swin:4,sfail:4,hd:5,open:5},or=0;function ry(){let i=0;for(;Qs.length&&i++<30;){let t=Qs[0];if(md[t[0]]&&or>md[t[0]]){Qs.shift();continue}let e=iy[t[0]];if(e&&!e())break;Qs.shift(),sy(t[0],t[1])}}var nr={id:"",nm:""};function Nh(i){Mt("lobby").classList.toggle("on",!!i),Mt("title").classList.toggle("on",!i&&At==="title")}function jr(){let i=gt.room,t=Mt("lb-l");if(!i){Mt("lb-a").hidden=!1,Mt("lb-r").hidden=!0;return}Mt("lb-a").hidden=!0,Mt("lb-r").hidden=!1,Mt("lb-c").textContent=i.code,t.innerHTML="",i.members.forEach((n,s)=>{let r=document.createElement("li");r.textContent=n.nm+(s===0?" \xB7 \u0627\u0644\u0642\u0627\u0626\u062F":"")+(n.id===nr.id?" (\u0623\u0646\u062A)":""),t.appendChild(r)});let e=i.members.length;Mt("lb-go").hidden=!i.isHost,Mt("lb-go").disabled=e<2,Mt("lb-w").textContent=i.isHost?e<2?"\u0634\u0627\u0631\u0650\u0643 \u0627\u0644\u0631\u0645\u0632 \u0645\u0639 \u0632\u0645\u064A\u0644 \u0623\u0648 \u0627\u062B\u0646\u064A\u0646\u060C \u0648\u0627\u0646\u062A\u0638\u0631 \u0627\u0646\u0636\u0645\u0627\u0645\u0647\u0645":"\u062C\u0627\u0647\u0632\u0648\u0646\u061F \u062A\u0643\u0644\u0651\u0645\u0648\u0627 \u0645\u0639 \u0628\u0639\u0636 \u0623\u062B\u0646\u0627\u0621 \u0627\u0644\u0644\u0639\u0628: \u0643\u0644 \u0648\u0627\u062D\u062F \u0645\u0639\u0647 \u062C\u0632\u0621 \u0645\u0646 \u0627\u0644\u062D\u0644":"\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0623\u0646 \u064A\u0628\u062F\u0623 "+(i.members[0]?i.members[0].nm:"\u0627\u0644\u0642\u0627\u0626\u062F")+"\u2026"}function oy(){return ae&&ae.net?ae.net:null}function gd(i,t){if(ae&&!ae.net){Le("\u0627\u0644\u0644\u0639\u0628 \u0645\u0639 \u0641\u0631\u064A\u0642 \u064A\u062D\u062A\u0627\u062C \u0627\u062A\u0635\u0627\u0644\u0627\u064B \u0628\u0627\u0644\u0645\u0646\u0635\u0629");return}gt.room&&gt.room.close();let e=cd(i,nr,t,oy());if(!e){Le("\u0627\u0644\u0645\u062A\u0635\u0641\u062D \u0644\u0627 \u064A\u062F\u0639\u0645 \u0627\u0644\u0644\u0639\u0628 \u0645\u0639 \u0641\u0631\u064A\u0642");return}gt.room=e,e.onRoster=(n,s)=>{s&&(Le("\u0628\u062F\u0623 \u0627\u0644\u0641\u0631\u064A\u0642 \u0627\u0644\u0644\u0639\u0628 \u0628\u062F\u0648\u0646\u0643"),gt.room.close(),gt.room=null),jr()},e.onStart=(n,s)=>Ld(n,s),e.onIn=(n,s)=>{gt.room&&gt.room.isHost&&gt.room.emit(n,s)},e.onEv=(n,s)=>Qs.push([n,s]),jr(),t||setTimeout(()=>{gt.room===e&&!e.members.length&&(Le("\u0644\u0645 \u0646\u062C\u062F \u0641\u0631\u064A\u0642\u0627\u064B \u0628\u0647\u0630\u0627 \u0627\u0644\u0631\u0645\u0632. \u062A\u0623\u0643\u062F \u0645\u0646\u0647\u060C \u0648\u0623\u0646 \u0627\u0644\u0642\u0627\u0626\u062F \u0645\u0627 \u0632\u0627\u0644 \u0641\u064A \u0627\u0644\u0634\u0627\u0634\u0629"),e.close(),gt.room=null,jr())},9e3)}function Ld(i,t){if(t=(Array.isArray(t)?t:[]).slice(0,3).map(e=>({id:String(e&&e.id||"").slice(0,24),nm:String(e&&e.nm||"").replace(/[<>&"'`]/g,"").slice(0,40)})),gt.on=!0,gt.M=t,gt.n=t.length,gt.I=t.findIndex(e=>e.id===nr.id),gt.seed=i,zh=ld(i),gt.I<0){gt.on=!1;return}Nh(!1),Ed()}var Li=new ca,za=new ct,Dd=i=>{za.set(i.clientX/innerWidth*2-1,-(i.clientY/innerHeight)*2+1),Li.setFromCamera(za,Pe)},Ud=i=>{let t=te(0,j.CY,0).project(Pe),e=(t.x+1)/2*innerWidth,n=(1-t.y)/2*innerHeight;return{a:Math.atan2(-(i.clientY-n),i.clientX-e),d:Math.hypot(i.clientX-e,i.clientY-n)}};function ay(i){if(i.isPrimary)if(Sa(),Dd(i),At==="fire"){let t=Li.intersectObjects(j.fires.map(e=>e.hit))[0];t&&Rv(t.object.userData.fire)}else if(At==="mirror"){let t=Li.intersectObjects(j.mirrors.map(e=>e.hit))[0];if(t){let e=t.object.userData.mirror;if(!Ih(e)){Le("\u0647\u0630\u0647 \u0627\u0644\u0645\u0631\u0622\u0629 \u064A\u062F\u064A\u0631\u0647\u0627 \u0632\u0645\u064A\u0644\u0643");return}sn={i:e,x:i.clientX,y:j.mirrors[e].to},Ge=Dt,Ee.domElement.setPointerCapture(i.pointerId)}}else if(At==="rings"){let t=te(),e=new Be(te(0,0,1),.1);if(Li.ray.intersectPlane(e,t)){let n=Math.hypot(t.x,t.y-j.CY);if(n<.68){Fe("try");return}let s=j.rings.find(r=>n>=r.r[0]-.04&&n<=r.r[1]+.05);if(s){if(!Ph(s.i)){Le("\u0647\u0630\u0647 \u0627\u0644\u062D\u0644\u0642\u0629 \u064A\u062F\u064A\u0631\u0647\u0627 "+as(s.i%gt.n));return}let r=Ud(i);Ie={r:s,a:r.a,s:s.to,raw:s.to,n:Math.round(s.to/(Math.PI/4))},Ge=Dt,Ee.domElement.setPointerCapture(i.pointerId)}}}else if(At==="seal"){let t=te();Li.ray.intersectPlane(new Be(te(0,0,1),-.08),t)&&Xv(t)}else At==="chest"&&(Li.intersectObject(j.chest,!0)[0]||Math.hypot(za.x,za.y)<.5)&&(rs=!0,Ba(!0),Ge=Dt)}function ly(i){if((i.pointerType==="mouse"||!Eh)&&(Md=i.clientX/innerWidth*2-1,bd=i.clientY/innerHeight*2-1),!!i.isPrimary){if(sn){let t=j.mirrors[sn.i];t.to=Dv(sn.i,rr(sn.y+(i.clientX-sn.x)*.0075)),Ge=Dt,gt.on&&Dt-dd>.09&&(dd=Dt,Fe("yaw",{i:sn.i,y:+t.to.toFixed(4)}))}else if(Ie){let t=Ud(i);Ie.raw+=rr(t.a-Ie.a),Ie.a=t.a,Ie.r.to=Ie.raw;let e=Math.round(Ie.raw/(Math.PI/4));e!==Ie.n?(Ie.n=e,gh(),Cn(8),gt.on&&Fe("ring",{i:Ie.r.i,to:+(e*Math.PI/4).toFixed(4)})):Math.random()<.3&&xh(.4),Ge=Dt}else if(!Eh){Dd(i);let t="";At==="fire"&&!jt.busy&&kh()&&Li.intersectObjects(j.fires.map(e=>e.hit))[0]&&(t="pointer"),At==="mirror"&&Li.intersectObjects(j.mirrors.map(e=>e.hit))[0]&&(t="grab"),At==="rings"&&(t="grab"),At==="seal"&&(t="crosshair"),At==="chest"&&(t="pointer"),Ee.domElement.style.cursor=t}}}function xd(){if(Ie){let i=Math.round(Ie.raw/(Math.PI/4))*Math.PI/4;Ie.r.to=i,gh();let t=Ie.r.i;Ie=null,gt.on&&Fe("ring",{i:t,to:+i.toFixed(4)})}if(sn){let i=sn.i;sn=null,gt.on&&Fe("yaw",{i,y:+j.mirrors[i].to.toFixed(4)})}rs&&(rs=!1,Ba(!1))}var Aa=null,_d=0,Yr=[],vd=0,eo=0,cy=0;function Fh(i,t){if(!$r){Ra=0;return}if(!t&&(requestAnimationFrame(Fh),cy))return;let e=Math.max(0,i-(Ra||i-16));Ra=i;let n=Math.min(.05,e/1e3);if(Dt+=n,bv(n),ry(),Mv(n),j.up.forEach(r=>r(Dt)),wv(),j.fires.forEach((r,o)=>{r.pk=Math.max(0,(r.pk||0)-n*2.2),r.k+=(r.to*.85-r.k)*Math.min(1,n*2.4);let a=Math.max(r.k,(r.pk||0)*1.15);r.f.uniforms.t.value=Dt+r.ph,r.f.uniforms.k.value=a;let l=.82+.12*Math.sin(Dt*11+r.ph)+.1*Math.sin(Dt*23.7+r.ph*2);(!j.inRoom||o===0||o===3)&&(r.l.intensity=a*l*11.5)}),Oh(n),At==="mirror"){tr-=n;let r=tr/Vh;Oi(r,"\u0627\u0644\u063A\u064A\u0645\u0629 \u062A\u0642\u062A\u0631\u0628 \u0645\u0646 \u0627\u0644\u0642\u0645\u0631"),Pi(r<.3?.5+(.3-r)*1.5:.15),r<.15&&Math.floor(Dt*1.2)!==Math.floor((Dt-n)*1.2)&&id(),tr<=0&&os()&&(tr=999,Fe("cloud"))}if(kv(),Hv(),At==="seal"&&Oi(re.got/re.need,"\u0627\u0644\u0634\u0642\u0648\u0642 "+re.got+" / "+re.need),j.rings.forEach(r=>{r.spin&&(r.to+=r.spin*n*2.2),r.a+=(r.to-r.a)*Math.min(1,n*14),r.G.rotation.z=r.a,r.gl.forEach((o,a)=>{o.hold&&Dt>o.hold&&(o.hold=0,o.gT=.75);let l=At==="rings"&&Oa(r)===j.ORD[r.i][a]&&!Ie,c=(o.gT||0)*(l?2.3:1);o.material.emissiveIntensity+=(c*(.88+.12*Math.sin(Dt*2.4+a))-o.material.emissiveIntensity)*Math.min(1,n*4),o.material.emissive.setHex(l?16757850:5223679)})}),j.eyeM.emissiveIntensity+=((j.eyeT||0)-j.eyeM.emissiveIntensity)*Math.min(1,n*3),j.keyM==="eye"&&(j.key.intensity=j.eyeM.emissiveIntensity*.55),j.wolfM.emissiveIntensity+=((j.wolfT||0)-j.wolfM.emissiveIntensity)*Math.min(1,n*1.6),j.inRoom&&[1,2].forEach(r=>{let o=j.fires[r].l;o.intensity+=((j.roomT||0)*12*(.92+.08*Math.sin(Dt*9+r*3))-o.intensity)*Math.min(1,n*1.2)}),j.moonT&&(j.moon.intensity+=(4.3*j.moonT-j.moon.intensity)*n*2),j.medal.visible)if(At==="reward"){let r=Math.sin(Dt*1.1)*.6;j.medal.rotation.y=rr(j.medal.rotation.y),j.medal.rotation.y+=(r-j.medal.rotation.y)*Math.min(1,n*2.5)}else j.medal.rotation.y+=n*2.4;if(At==="chest"){let r=$v(),o=!!Ui[gt.on?gt.I:0];gt.on||(Ui[0]=rs),ri=Wr(ri+(r?n/1.9:-n/.8),0,1),o&&(Sh+=n,Sh>.11&&(Sh=0,nd(ri),Cn(6))),j.chest.position.x=Math.sin(Dt*48)*.012*ri,j.key.intensity=ri*9,Ve=Math.max(Ve,ri*.3),Mt("ring").style.strokeDashoffset=289*(1-ri),Mt("hold-n").textContent=gt.on?gt.M.filter((a,l)=>Ui[l]).length+" / "+gt.n:"",ri>=1&&os()&&Fe("open")}if(["fire","mirror","rings","seal","dark"].includes(At)){let r=Math.round(Dt-Qr);Mt("clock").textContent=Math.floor(r/60)+":"+(r%60<10?"0":"")+r%60,Mt("hint").classList.toggle("call",Dt-Ge>25)}if(oi&&Ni>1){let r=j.moonDir.clone().multiplyScalar(200).add(Pe.position).project(Pe);oi.uniforms.sp.value.set((r.x+1)/2,(r.y+1)/2);let o=r.z<1&&Math.abs(r.x)<1.3&&Math.abs(r.y)<1.3&&!j.inRoom;oi.uniforms.k.value+=((o?1:0)*(j.moonT==null?1:j.moonT)-oi.uniforms.k.value)*Math.min(1,n*2),oi.enabled=oi.uniforms.k.value>.01&&!Mh}j.storm?j.sand.material.uniforms.k.value=Math.min(2.6,j.sand.material.uniforms.k.value+n*2):j.sand.material.uniforms.k.value+=(.6-j.sand.material.uniforms.k.value)*Math.min(1,n),Fi.uniforms.t.value=Dt%10,j.burst.material.uniforms.k.value>0&&Dt-j.burst.material.uniforms.bt.value>4&&j.burst.material.uniforms.k.value<1&&(j.burst.material.uniforms.k.value=0);let s=Ee.shadowMap;if(s.autoUpdate=!1,(Dt<3||eo>Dt||At==="mirror"&&sn||Math.floor(Dt*2)!==Math.floor((Dt-n)*2))&&(s.needsUpdate=!0),ai.render(n),e<200&&(document.hasFocus()||window.__kz)&&(Yr.push(e),Yr.length>=60)){Yr.sort((o,a)=>o-a);let r=Yr[30];if(Yr=[],window.__ms=r,Aa){let o=Aa;Aa=null,r>o.m*.9&&Gn<.7&&(Gn=o.k,_d=1,$s(),r=0)}r>24&&Dt>4?Gn>.6&&!_d?(Aa={m:r,k:Gn},Gn=Math.max(.6,Gn-.14),$s()):Mh||(Mh=!0,Da.enabled=!1,Ee.shadowMap.type=df,j.dust.visible=!1,$s()):r&&r<13&&Gn<1&&++vd>6&&(vd=0,Gn=Math.min(1,Gn+.1),$s())}}function Oh(i){if(j.mirrors.forEach(t=>{t.v+=((t.onT||0)*(j.bk||0)-t.v)*Math.min(1,i*6),gt.on&&t.mine&&!is()||(t.mr.emissiveIntensity=t.v*.22)}),j.bk>0||At==="mirror")La();else{for(let t=0;t<6;t++)j.setBeam(t,er,er,0);j.mirrors.forEach(t=>{t.onT=0}),Oh.o||(Oh.o=1,j.mirrors.forEach((t,e)=>t.H.rotation.y=e*1.3))}}async function hy(){try{if(!document.createElement("canvas").getContext("webgl2"))throw 0}catch(t){Ca("\u062C\u0647\u0627\u0632\u0643 \u0644\u0627 \u064A\u062F\u0639\u0645 \u0627\u0644\u0631\u0633\u0648\u0645 \u062B\u0644\u0627\u062B\u064A\u0629 \u0627\u0644\u0623\u0628\u0639\u0627\u062F. \u062C\u0631\u0651\u0628 \u0645\u062A\u0635\u0641\u062D\u0627\u064B \u0623\u062D\u062F\u062B.");return}Sv();try{xv();let t=await Xf(pv,e=>{Mt("bar").style.width=Math.round(e*100)+"%",Mt("pct").textContent=Math.round(e*100)+"%"},Ni);Mt("lt").textContent="\u062A\u064F\u0636\u0627\u0621 \u0627\u0644\u0645\u0634\u0627\u0639\u0644\u2026",await new Promise(e=>setTimeout(e,60)),j=qf(t,Ee,Ni),j.bk=0,j.keyM="eye",j.PORT&&Object.assign(yd,{title:{l:[0,5.2,0],d:[-.08,-.03,1],w:8.6,h:13,min:13},far:{l:[0,5.2,0],d:[.1,.05,1],w:13,h:17,min:20},gate:{l:[0,3.4,0],d:[0,.05,1],w:8.4,h:9,min:9},fire:{l:[0,3,1.6],d:[0,.2,1],w:7.6,h:7,min:9.4},mirror:{l:[0,1.9,2],d:[0,1,1],w:6.8,h:8,min:9.2},chest:{l:[0,2.3,-4.2],d:[0,.2,1],w:2.5,h:2.9,min:3.5}}),vv(),j.room.visible=!0,Ee.compileAsync&&await Ee.compileAsync(j.S,Pe),j.room.visible=!1}catch(t){console.error(t),Ca("\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0644\u0639\u0628\u0629. \u062A\u062D\u0642\u0651\u0642 \u0645\u0646 \u0627\u0644\u0625\u0646\u062A\u0631\u0646\u062A \u062B\u0645 \u0623\u0639\u062F \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629.");return}let i=Ee.domElement;i.addEventListener("pointerdown",ay),addEventListener("pointermove",ly),addEventListener("pointerup",xd),addEventListener("pointercancel",xd),addEventListener("resize",$s),i.addEventListener("contextmenu",t=>t.preventDefault()),document.addEventListener("visibilitychange",()=>{let t=document.hidden;jf(t),t?$r=!1:!$r&&Mt("fatal").hidden&&($r=!0,Ra=0,requestAnimationFrame(Fh))}),Mt("go").onclick=()=>{At==="title"&&Mt("title").classList.contains("on")&&Ed()},Mt("team").onclick=()=>{At==="title"&&(Sa(),Nh(!0),jr())},Mt("lb-x").onclick=()=>{gt.room&&!gt.on&&(gt.room.close(),gt.room=null),Nh(!1),jr()},Mt("lb-new").onclick=()=>gd(ad(),!0),Mt("lb-j").onclick=()=>{let t=String(Mt("lb-in").value||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(t.length!==5){Le("\u0627\u0644\u0631\u0645\u0632 5 \u062D\u0631\u0648\u0641 \u0623\u0648 \u0623\u0631\u0642\u0627\u0645");return}gd(t,!1)},Mt("lb-go").onclick=()=>{let t=gt.room;if(!t||!t.isHost||t.members.length<2)return;let e=Math.floor(Math.random()*2e9);t.start(e),Ld(e,t.members.slice())},Mt("skip").onclick=()=>{js&&js()},Mt("hint").onclick=ey,Mt("ok").onclick=()=>Fe("try"),Mt("next").onclick=()=>{At==="reward"&&ty()},Mt("again").onclick=()=>location.reload(),Mt("home").onclick=()=>{location.href=ae&&ae.back||"./admin.html"},Mt("snd").onclick=()=>{let t=Mt("snd").classList.toggle("off");Kf(t),Mt("snd").setAttribute("aria-pressed",String(t))},addEventListener("keydown",t=>{t.key==="Escape"&&js&&js(),At==="chest"&&(t.key===" "||t.key==="Enter")&&!t.repeat&&(rs=!0,Ba(!0))}),addEventListener("keyup",()=>{At==="chest"&&rs&&(rs=!1,Ba(!1))});try{ae=await Promise.race([window.KZP||Promise.resolve(null),new Promise(t=>setTimeout(()=>t(null),9e3))])}catch(t){ae=null}if(ae&&ae.block){Ca(ae.block);return}nr.id=ae&&ae.me?ae.me:"p"+Math.random().toString(36).slice(2,8),nr.nm=ae&&ae.nm?ae.nm:wh.get("nm")||"\u0644\u0627\u0639\u0628 "+nr.id.slice(-3),Mt("t-st").textContent=ae?ae.line||"":"\u0646\u0633\u062E\u0629 \u062A\u062C\u0631\u0628\u0629: \u0644\u0627 \u062A\u064F\u062D\u0641\u0638 \u0627\u0644\u0646\u062A\u0627\u0626\u062C",Mt("load").classList.add("gone"),requestAnimationFrame(Fh),Ev()}hy();})();
