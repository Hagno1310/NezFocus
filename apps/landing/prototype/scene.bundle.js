(()=>{var yh=0,Ul=1,Mh=2;var lr=1,Sh=2,cs=3,ri=0,Ne=1,an=2,Ti=0,hs=1,mn=2,Fl=3,Ol=4,bh=5;var Ai=100,Th=101,Ah=102,wh=103,Eh=104,Rh=200,Ch=201,Ph=202,Ih=203,Bl=204,zl=205,Lh=206,Dh=207,Nh=208,Uh=209,Fh=210,Oh=211,Bh=212,zh=213,kh=214,ca=0,ha=1,ua=2,Zi=3,da=4,fa=5,pa=6,ma=7,$a=0,Gh=1,Vh=2,Pn=0,kl=1,Gl=2,Vl=3,Hl=4,Wl=5,Xl=6,ql=7;var Yl=300,Vn=301,ai=302,cr=303,hr=304,ga=1e3,Sn=1001,_a=1002,xe=1003,Ka=1004;var Zl=1005;var Ve=1006,Hh=1007;var wi=1008;var qe=1009,Jl=1010,$l=1011,us=1012,Qa=1013,gn=1014,je=1015,_n=1016,ja=1017,to=1018,Ei=1020,Kl=35902,Ql=35899,jl=1021,tc=1022,xn=1023,bn=1026,In=1027,eo=1028,no=1029,oi=1030,io=1031;var so=1033,ur=33776,dr=33777,fr=33778,pr=33779,ro=35840,ao=35841,oo=35842,lo=35843,co=36196,ho=37492,uo=37496,fo=37488,po=37489,mr=37490,mo=37491,go=37808,_o=37809,xo=37810,vo=37811,yo=37812,Mo=37813,So=37814,bo=37815,To=37816,Ao=37817,wo=37818,Eo=37819,Ro=37820,Co=37821,Po=36492,Io=36494,Lo=36495,Do=36283,No=36284,gr=36285,Uo=36286;var Ls=2300,xa=2301,oa=2302,Tl=2303,Al=2400,wl=2401,El=2402;var Wh=3200;var _r=0,Xh=1,Hn="",Je="srgb",xi="srgb-linear",Ds="linear",he="srgb";var la=7680;var qh=519,Yh=512,Zh=513,Jh=514,ec=515,$h=516,Kh=517,nc=518,ic=519,sc=35044;var rc="300 es",en=2e3,Ji=2001;function ld(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var cd={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(cd.Float16Array=Float16Array);function hd(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ns(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Qh(){let i=Ns("canvas");return i.style.display="block",i}var Dc={},$i=null;function Us(...i){let t="THREE."+i.shift();$i?$i("log",t,...i):console.log(t,...i)}function jh(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Gt(...i){i=jh(i);let t="THREE."+i.shift();if($i)$i("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function kt(...i){i=jh(i);let t="THREE."+i.shift();if($i)$i("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function nn(...i){let t=i.join(" ");t in Dc||(Dc[t]=!0,Gt(...i))}function tu(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var eu={[ca]:ca,[ua]:pa,[da]:da,[Zi]:fa,[ha]:ha,[pa]:ua,[ma]:ma,[fa]:Zi},Tn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Oe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Jo=Math.PI/180,va=180/Math.PI;function li(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Oe[i&255]+Oe[i>>8&255]+Oe[i>>16&255]+Oe[i>>24&255]+"-"+Oe[t&255]+Oe[t>>8&255]+"-"+Oe[t>>16&15|64]+Oe[t>>24&255]+"-"+Oe[e&63|128]+Oe[e>>8&255]+"-"+Oe[e>>16&255]+Oe[e>>24&255]+Oe[n&255]+Oe[n>>8&255]+Oe[n>>16&255]+Oe[n>>24&255]).toLowerCase()}function Kt(i,t,e){return Math.max(t,Math.min(e,i))}function ud(i,t){return(i%t+t)%t}function $o(i,t,e){return(1-e)*i+e*t}function Fo(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Oo(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function nu(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Oo(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function iu(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Oo(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var at=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Kt(this.x,t.x,e.x),this.y=Kt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Kt(this.x,t,e),this.y=Kt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Kt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},An=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],u=r[a+0],f=r[a+1],_=r[a+2],y=r[a+3];if(d!==y||l!==u||c!==f||h!==_){let p=l*u+c*f+h*_+d*y;p<0&&(u=-u,f=-f,_=-_,y=-y,p=-p);let g=1-o;if(p<.9995){let T=Math.acos(p),w=Math.sin(T);g=Math.sin(g*T)/w,o=Math.sin(o*T)/w,l=l*g+u*o,c=c*g+f*o,h=h*g+_*o,d=d*g+y*o}else{l=l*g+u*o,c=c*g+f*o,h=h*g+_*o,d=d*g+y*o;let T=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=T,c*=T,h*=T,d*=T}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],u=r[a+1],f=r[a+2],_=r[a+3];return t[e]=o*_+h*d+l*f-c*u,t[e+1]=l*_+h*u+c*d-o*f,t[e+2]=c*_+h*f+o*u-l*d,t[e+3]=h*_-o*d-l*u-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),u=l(n/2),f=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*f*_,this._y=c*f*d-u*h*_,this._z=c*h*_+u*f*d,this._w=c*h*d-u*f*_;break;case"YXZ":this._x=u*h*d+c*f*_,this._y=c*f*d-u*h*_,this._z=c*h*_-u*f*d,this._w=c*h*d+u*f*_;break;case"ZXY":this._x=u*h*d-c*f*_,this._y=c*f*d+u*h*_,this._z=c*h*_+u*f*d,this._w=c*h*d-u*f*_;break;case"ZYX":this._x=u*h*d-c*f*_,this._y=c*f*d+u*h*_,this._z=c*h*_-u*f*d,this._w=c*h*d+u*f*_;break;case"YZX":this._x=u*h*d+c*f*_,this._y=c*f*d+u*h*_,this._z=c*h*_-u*f*d,this._w=c*h*d-u*f*_;break;case"XZY":this._x=u*h*d-c*f*_,this._y=c*f*d-u*h*_,this._z=c*h*_+u*f*d,this._w=c*h*d+u*f*_;break;default:Gt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],d=e[10],u=n+o+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>d){let f=2*Math.sqrt(1+n-o-d);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>d){let f=2*Math.sqrt(1+o-n-d);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Kt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},P=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Nc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Nc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),d=2*(r*n-a*e);return this.x=e+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Kt(this.x,t.x,e.x),this.y=Kt(this.y,t.y,e.y),this.z=Kt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Kt(this.x,t,e),this.y=Kt(this.y,t,e),this.z=Kt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ko.copy(this).projectOnVector(t),this.sub(Ko)}reflect(t){return this.sub(Ko.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Kt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ko=new P,Nc=new An,qt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],f=n[5],_=n[8],y=s[0],p=s[3],g=s[6],T=s[1],w=s[4],M=s[7],E=s[2],b=s[5],m=s[8];return r[0]=a*y+o*T+l*E,r[3]=a*p+o*w+l*b,r[6]=a*g+o*M+l*m,r[1]=c*y+h*T+d*E,r[4]=c*p+h*w+d*b,r[7]=c*g+h*M+d*m,r[2]=u*y+f*T+_*E,r[5]=u*p+f*w+_*b,r[8]=u*g+f*M+_*m,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=h*a-o*c,u=o*l-h*r,f=c*r-a*l,_=e*d+n*u+s*f;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/_;return t[0]=d*y,t[1]=(s*c-h*n)*y,t[2]=(o*n-s*a)*y,t[3]=u*y,t[4]=(h*e-s*l)*y,t[5]=(s*r-o*e)*y,t[6]=f*y,t[7]=(n*l-c*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return nn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Qo.makeScale(t,e)),this}rotate(t){return nn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Qo.makeRotation(-t)),this}translate(t,e){return nn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Qo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Qo=new qt,Uc=new qt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Fc=new qt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function dd(){let i={enabled:!0,workingColorSpace:xi,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===he&&(s.r=zn(s.r),s.g=zn(s.g),s.b=zn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===he&&(s.r=Yi(s.r),s.g=Yi(s.g),s.b=Yi(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Hn?Ds:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[xi]:{primaries:t,whitePoint:n,transfer:Ds,toXYZ:Uc,fromXYZ:Fc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Je},outputColorSpaceConfig:{drawingBufferColorSpace:Je}},[Je]:{primaries:t,whitePoint:n,transfer:he,toXYZ:Uc,fromXYZ:Fc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Je}}}),i}var ee=dd();function zn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Yi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ci,ya=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ci===void 0&&(Ci=Ns("canvas")),Ci.width=t.width,Ci.height=t.height;let s=Ci.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Ci}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ns("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=zn(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(zn(e[n]/255)*255):e[n]=zn(e[n]);return{data:e,width:t.width,height:t.height}}else return Gt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},fd=0,Ki=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:fd++}),this.uuid=li(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(jo(s[a].image)):r.push(jo(s[a]))}else r=jo(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function jo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ya.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Gt("Texture: Unable to serialize Texture."),{})}var pd=0,tl=new P,De=class i extends Tn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Sn,s=Sn,r=Ve,a=wi,o=xn,l=qe,c=i.DEFAULT_ANISOTROPY,h=Hn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:pd++}),this.uuid=li(),this.name="",this.source=new Ki(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new at(0,0),this.repeat=new at(1,1),this.center=new at(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(tl).x}get height(){return this.source.getSize(tl).y}get depth(){return this.source.getSize(tl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Gt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Gt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Yl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ga:t.x=t.x-Math.floor(t.x);break;case Sn:t.x=t.x<0?0:1;break;case _a:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ga:t.y=t.y-Math.floor(t.y);break;case Sn:t.y=t.y<0?0:1;break;case _a:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};De.DEFAULT_IMAGE=null;De.DEFAULT_MAPPING=Yl;De.DEFAULT_ANISOTROPY=1;var pe=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=Kt(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],_=l[9],y=l[2],p=l[6],g=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-y)<.01&&Math.abs(_-p)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+y)<.1&&Math.abs(_+p)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let w=(c+1)/2,M=(f+1)/2,E=(g+1)/2,b=(h+u)/4,m=(d+y)/4,S=(_+p)/4;return w>M&&w>E?w<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(w),s=b/n,r=m/n):M>E?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=b/s,r=S/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=m/r,s=S/r),this.set(n,s,r,e),this}let T=Math.sqrt((p-_)*(p-_)+(d-y)*(d-y)+(u-h)*(u-h));return Math.abs(T)<.001&&(T=1),this.x=(p-_)/T,this.y=(d-y)/T,this.z=(u-h)/T,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Kt(this.x,t.x,e.x),this.y=Kt(this.y,t.y,e.y),this.z=Kt(this.z,t.z,e.z),this.w=Kt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Kt(this.x,t,e),this.y=Kt(this.y,t,e),this.z=Kt(this.z,t,e),this.w=Kt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ma=class extends Tn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ve,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new pe(0,0,t,e),this.scissorTest=!1,this.viewport=new pe(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new De({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ve,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Ki(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},$e=class extends Ma{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Fs=class extends De{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=xe,this.minFilter=xe,this.wrapR=Sn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Sa=class extends De{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=xe,this.minFilter=xe,this.wrapR=Sn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var ce=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,a,o,l,c,h,d,u,f,_,y,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,d,u,f,_,y,p)}set(t,e,n,s,r,a,o,l,c,h,d,u,f,_,y,p){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=d,g[14]=u,g[3]=f,g[7]=_,g[11]=y,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Pi.setFromMatrixColumn(t,0).length(),r=1/Pi.setFromMatrixColumn(t,1).length(),a=1/Pi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let u=a*h,f=a*d,_=o*h,y=o*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=f+_*c,e[5]=u-y*c,e[9]=-o*l,e[2]=y-u*c,e[6]=_+f*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*h,f=l*d,_=c*h,y=c*d;e[0]=u+y*o,e[4]=_*o-f,e[8]=a*c,e[1]=a*d,e[5]=a*h,e[9]=-o,e[2]=f*o-_,e[6]=y+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*h,f=l*d,_=c*h,y=c*d;e[0]=u-y*o,e[4]=-a*d,e[8]=_+f*o,e[1]=f+_*o,e[5]=a*h,e[9]=y-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*h,f=a*d,_=o*h,y=o*d;e[0]=l*h,e[4]=_*c-f,e[8]=u*c+y,e[1]=l*d,e[5]=y*c+u,e[9]=f*c-_,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,f=a*c,_=o*l,y=o*c;e[0]=l*h,e[4]=y-u*d,e[8]=_*d+f,e[1]=d,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*d+_,e[10]=u-y*d}else if(t.order==="XZY"){let u=a*l,f=a*c,_=o*l,y=o*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=u*d+y,e[5]=a*h,e[9]=f*d-_,e[2]=_*d-f,e[6]=o*h,e[10]=y*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(md,t,gd)}lookAt(t,e,n){let s=this.elements;return Ye.subVectors(t,e),Ye.lengthSq()===0&&(Ye.z=1),Ye.normalize(),Xn.crossVectors(n,Ye),Xn.lengthSq()===0&&(Math.abs(n.z)===1?Ye.x+=1e-4:Ye.z+=1e-4,Ye.normalize(),Xn.crossVectors(n,Ye)),Xn.normalize(),wr.crossVectors(Ye,Xn),s[0]=Xn.x,s[4]=wr.x,s[8]=Ye.x,s[1]=Xn.y,s[5]=wr.y,s[9]=Ye.y,s[2]=Xn.z,s[6]=wr.z,s[10]=Ye.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],f=n[13],_=n[2],y=n[6],p=n[10],g=n[14],T=n[3],w=n[7],M=n[11],E=n[15],b=s[0],m=s[4],S=s[8],D=s[12],R=s[1],U=s[5],z=s[9],N=s[13],B=s[2],V=s[6],Z=s[10],H=s[14],j=s[3],F=s[7],O=s[11],J=s[15];return r[0]=a*b+o*R+l*B+c*j,r[4]=a*m+o*U+l*V+c*F,r[8]=a*S+o*z+l*Z+c*O,r[12]=a*D+o*N+l*H+c*J,r[1]=h*b+d*R+u*B+f*j,r[5]=h*m+d*U+u*V+f*F,r[9]=h*S+d*z+u*Z+f*O,r[13]=h*D+d*N+u*H+f*J,r[2]=_*b+y*R+p*B+g*j,r[6]=_*m+y*U+p*V+g*F,r[10]=_*S+y*z+p*Z+g*O,r[14]=_*D+y*N+p*H+g*J,r[3]=T*b+w*R+M*B+E*j,r[7]=T*m+w*U+M*V+E*F,r[11]=T*S+w*z+M*Z+E*O,r[15]=T*D+w*N+M*H+E*J,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],d=t[6],u=t[10],f=t[14],_=t[3],y=t[7],p=t[11],g=t[15],T=l*f-c*u,w=o*f-c*d,M=o*u-l*d,E=a*f-c*h,b=a*u-l*h,m=a*d-o*h;return e*(y*T-p*w+g*M)-n*(_*T-p*E+g*b)+s*(_*w-y*E+g*m)-r*(_*M-y*b+p*m)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=t[9],u=t[10],f=t[11],_=t[12],y=t[13],p=t[14],g=t[15],T=e*o-n*a,w=e*l-s*a,M=e*c-r*a,E=n*l-s*o,b=n*c-r*o,m=s*c-r*l,S=h*y-d*_,D=h*p-u*_,R=h*g-f*_,U=d*p-u*y,z=d*g-f*y,N=u*g-f*p,B=T*N-w*z+M*U+E*R-b*D+m*S;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let V=1/B;return t[0]=(o*N-l*z+c*U)*V,t[1]=(s*z-n*N-r*U)*V,t[2]=(y*m-p*b+g*E)*V,t[3]=(u*b-d*m-f*E)*V,t[4]=(l*R-a*N-c*D)*V,t[5]=(e*N-s*R+r*D)*V,t[6]=(p*M-_*m-g*w)*V,t[7]=(h*m-u*M+f*w)*V,t[8]=(a*z-o*R+c*S)*V,t[9]=(n*R-e*z-r*S)*V,t[10]=(_*b-y*M+g*T)*V,t[11]=(d*M-h*b-f*T)*V,t[12]=(o*D-a*U-l*S)*V,t[13]=(e*U-n*D+s*S)*V,t[14]=(y*w-_*E-p*T)*V,t[15]=(h*E-d*w+u*T)*V,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,d=o+o,u=r*c,f=r*h,_=r*d,y=a*h,p=a*d,g=o*d,T=l*c,w=l*h,M=l*d,E=n.x,b=n.y,m=n.z;return s[0]=(1-(y+g))*E,s[1]=(f+M)*E,s[2]=(_-w)*E,s[3]=0,s[4]=(f-M)*b,s[5]=(1-(u+g))*b,s[6]=(p+T)*b,s[7]=0,s[8]=(_+w)*m,s[9]=(p-T)*m,s[10]=(1-(u+y))*m,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Pi.set(s[0],s[1],s[2]).length(),o=Pi.set(s[4],s[5],s[6]).length(),l=Pi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),hn.copy(this);let c=1/a,h=1/o,d=1/l;return hn.elements[0]*=c,hn.elements[1]*=c,hn.elements[2]*=c,hn.elements[4]*=h,hn.elements[5]*=h,hn.elements[6]*=h,hn.elements[8]*=d,hn.elements[9]*=d,hn.elements[10]*=d,e.setFromRotationMatrix(hn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,a,o=en,l=!1){let c=this.elements,h=2*r/(e-t),d=2*r/(n-s),u=(e+t)/(e-t),f=(n+s)/(n-s),_,y;if(l)_=r/(a-r),y=a*r/(a-r);else if(o===en)_=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===Ji)_=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=en,l=!1){let c=this.elements,h=2/(e-t),d=2/(n-s),u=-(e+t)/(e-t),f=-(n+s)/(n-s),_,y;if(l)_=1/(a-r),y=a/(a-r);else if(o===en)_=-2/(a-r),y=-(a+r)/(a-r);else if(o===Ji)_=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=_,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Pi=new P,hn=new ce,md=new P(0,0,0),gd=new P(1,1,1),Xn=new P,wr=new P,Ye=new P,Oc=new ce,Bc=new An,wn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(Kt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Kt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Kt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Kt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Kt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Kt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Gt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Oc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Oc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Bc.setFromEuler(this),this.setFromQuaternion(Bc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};wn.DEFAULT_ORDER="XYZ";var Os=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},_d=0,zc=new P,Ii=new An,Nn=new ce,Er=new P,vs=new P,xd=new P,vd=new An,kc=new P(1,0,0),Gc=new P(0,1,0),Vc=new P(0,0,1),Hc={type:"added"},yd={type:"removed"},Li={type:"childadded",child:null},el={type:"childremoved",child:null},nl=!0,il=!0,Pe=class i extends Tn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_d++}),this.uuid=li(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new P,e=new wn,n=new An,s=new P(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ce},normalMatrix:{value:new qt}}),this.matrix=new ce,this.matrixWorld=new ce,this.matrixAutoUpdate=nl,this.matrixWorldAutoUpdate=il,this.matrixWorldNeedsUpdate=!1,this.layers=new Os,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ii.setFromAxisAngle(t,e),this.quaternion.multiply(Ii),this}rotateOnWorldAxis(t,e){return Ii.setFromAxisAngle(t,e),this.quaternion.premultiply(Ii),this}rotateX(t){return this.rotateOnAxis(kc,t)}rotateY(t){return this.rotateOnAxis(Gc,t)}rotateZ(t){return this.rotateOnAxis(Vc,t)}translateOnAxis(t,e){return zc.copy(t).applyQuaternion(this.quaternion),this.position.add(zc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(kc,t)}translateY(t){return this.translateOnAxis(Gc,t)}translateZ(t){return this.translateOnAxis(Vc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Nn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Er.copy(t):Er.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),vs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Nn.lookAt(vs,Er,this.up):Nn.lookAt(Er,vs,this.up),this.quaternion.setFromRotationMatrix(Nn),s&&(Nn.extractRotation(s.matrixWorld),Ii.setFromRotationMatrix(Nn),this.quaternion.premultiply(Ii.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(kt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Hc),Li.child=t,this.dispatchEvent(Li),Li.child=null):kt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(yd),el.child=t,this.dispatchEvent(el),el.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Nn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Nn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Nn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Hc),Li.child=t,this.dispatchEvent(Li),Li.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vs,t,xd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vs,vd,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),d=a(t.shapes),u=a(t.skeletons),f=a(t.animations),_=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return nn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),nl}static set DEFAULT_MATRIX_AUTO_UPDATE(t){nn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),nl=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return nn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),il}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){nn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),il=t}};Pe.DEFAULT_UP=new P(0,1,0);var Le=class extends Pe{constructor(){super(),this.isGroup=!0,this.type="Group"}},Md={type:"move"},Qi=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Le,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Le,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Le,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let p=e.getJointPose(y,n),g=this._getHandJoint(c,y);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,_=.005;c.inputState.pinching&&u>f+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=f-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Md)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Le;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},su={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},un={h:0,s:0,l:0},di={h:0,s:0,l:0};function sl(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Vt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Je){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ee.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ee.workingColorSpace){return this.r=t,this.g=e,this.b=n,ee.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ee.workingColorSpace){if(t=ud(t,1),e=Kt(e,0,1),n=Kt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=sl(a,r,t+1/3),this.g=sl(a,r,t),this.b=sl(a,r,t-1/3)}return ee.colorSpaceToWorking(this,s),this}setStyle(t,e=Je){function n(r){r!==void 0&&parseFloat(r)<1&&Gt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Gt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Gt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Je){let n=su[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Gt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=zn(t.r),this.g=zn(t.g),this.b=zn(t.b),this}copyLinearToSRGB(t){return this.r=Yi(t.r),this.g=Yi(t.g),this.b=Yi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Je){return ee.workingToColorSpace(Be.copy(this),t),Math.round(Kt(Be.r*255,0,255))*65536+Math.round(Kt(Be.g*255,0,255))*256+Math.round(Kt(Be.b*255,0,255))}getHexString(t=Je){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ee.workingColorSpace){ee.workingToColorSpace(Be.copy(this),e);let n=Be.r,s=Be.g,r=Be.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ee.workingColorSpace){return ee.workingToColorSpace(Be.copy(this),e),t.r=Be.r,t.g=Be.g,t.b=Be.b,t}getStyle(t=Je){ee.workingToColorSpace(Be.copy(this),t);let e=Be.r,n=Be.g,s=Be.b;return t!==Je?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(un),this.setHSL(un.h+t,un.s+e,un.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(un),t.getHSL(di),un.s===0&&(un.h=di.h),di.s===0&&(di.h=un.h);let n=$o(un.h,di.h,e),s=$o(un.s,di.s,e),r=$o(un.l,di.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Be=new Vt;Vt.NAMES=su;var Jn=class extends Pe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new wn,this.environmentIntensity=1,this.environmentRotation=new wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},dn=new P,Un=new P,rl=new P,Fn=new P,Di=new P,Ni=new P,Wc=new P,al=new P,ol=new P,ll=new P,cl=new pe,hl=new pe,ul=new pe,ji=class i{constructor(t=new P,e=new P,n=new P){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),dn.subVectors(t,e),s.cross(dn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){dn.subVectors(s,e),Un.subVectors(n,e),rl.subVectors(t,e);let a=dn.dot(dn),o=dn.dot(Un),l=dn.dot(rl),c=Un.dot(Un),h=Un.dot(rl),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(c*l-o*h)*u,_=(a*h-o*l)*u;return r.set(1-f-_,_,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Fn)===null?!1:Fn.x>=0&&Fn.y>=0&&Fn.x+Fn.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,Fn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Fn.x),l.addScaledVector(a,Fn.y),l.addScaledVector(o,Fn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return cl.setScalar(0),hl.setScalar(0),ul.setScalar(0),cl.fromBufferAttribute(t,e),hl.fromBufferAttribute(t,n),ul.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(cl,r.x),a.addScaledVector(hl,r.y),a.addScaledVector(ul,r.z),a}static isFrontFacing(t,e,n,s){return dn.subVectors(n,e),Un.subVectors(t,e),dn.cross(Un).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return dn.subVectors(this.c,this.b),Un.subVectors(this.a,this.b),dn.cross(Un).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Di.subVectors(s,n),Ni.subVectors(r,n),al.subVectors(t,n);let l=Di.dot(al),c=Ni.dot(al);if(l<=0&&c<=0)return e.copy(n);ol.subVectors(t,s);let h=Di.dot(ol),d=Ni.dot(ol);if(h>=0&&d<=h)return e.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(Di,a);ll.subVectors(t,r);let f=Di.dot(ll),_=Ni.dot(ll);if(_>=0&&f<=_)return e.copy(r);let y=f*c-l*_;if(y<=0&&c>=0&&_<=0)return o=c/(c-_),e.copy(n).addScaledVector(Ni,o);let p=h*_-f*d;if(p<=0&&d-h>=0&&f-_>=0)return Wc.subVectors(r,s),o=(d-h)/(d-h+(f-_)),e.copy(s).addScaledVector(Wc,o);let g=1/(p+y+u);return a=y*g,o=u*g,e.copy(n).addScaledVector(Di,a).addScaledVector(Ni,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},En=class{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(fn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(fn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=fn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,fn):fn.fromBufferAttribute(r,a),fn.applyMatrix4(t.matrixWorld),this.expandByPoint(fn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Rr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Rr.copy(n.boundingBox)),Rr.applyMatrix4(t.matrixWorld),this.union(Rr)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,fn),fn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(ys),Cr.subVectors(this.max,ys),Ui.subVectors(t.a,ys),Fi.subVectors(t.b,ys),Oi.subVectors(t.c,ys),!dl(Sd,Ui,Fi,Oi,Cr)))return!1;qn.subVectors(Fi,Ui),Yn.subVectors(Oi,Fi),fi.subVectors(Ui,Oi);let e=[0,-qn.z,qn.y,0,-Yn.z,Yn.y,0,-fi.z,fi.y,qn.z,0,-qn.x,Yn.z,0,-Yn.x,fi.z,0,-fi.x,-qn.y,qn.x,0,-Yn.y,Yn.x,0,-fi.y,fi.x,0];return dl(e,Ui,Fi,Oi,Cr)?(Pr.crossVectors(qn,Yn),e=[Pr.x,Pr.y,Pr.z],dl(e,Ui,Fi,Oi,Cr)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,fn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(fn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(On[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),On[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),On[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),On[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),On[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),On[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),On[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),On[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(On),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},On=[new P,new P,new P,new P,new P,new P,new P,new P],fn=new P,Rr=new En,Ui=new P,Fi=new P,Oi=new P,qn=new P,Yn=new P,fi=new P,ys=new P,Cr=new P,Pr=new P,pi=new P,Sd=[1,0,0,0,1,0,0,0,1];function dl(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){pi.fromArray(i,r);let o=s.x*Math.abs(pi.x)+s.y*Math.abs(pi.y)+s.z*Math.abs(pi.z),l=t.dot(pi),c=e.dot(pi),h=n.dot(pi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ae=new P,Ir=new at,bd=0,We=class extends Tn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:bd++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=sc,this.updateRanges=[],this.gpuType=je,this.version=0,this._normalizationScale=t!==void 0?Oo(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ir.fromBufferAttribute(this,e),Ir.applyMatrix3(t),this.setXY(e,Ir.x,Ir.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix3(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix4(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.applyNormalMatrix(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.transformDirection(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):nu(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):iu(t,this.array)}};var Bs=class extends We{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var zs=class extends We{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ae=class extends We{constructor(t,e,n){super(new Float32Array(t),e,n)}},Td=new En,Ms=new P,fl=new P,Rn=class{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Td.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ms.subVectors(t,this.center);let e=Ms.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Ms,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(fl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ms.copy(t.center).add(fl)),this.expandByPoint(Ms.copy(t.center).sub(fl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Ad=0,tn=new ce,pl=new Pe,Bi=new P,Ze=new En,Ss=new En,yn=new P,Lr=new P,Dr=new P,ve=class i extends Tn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ad++}),this.uuid=li(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ld(t)?zs:Bs)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new qt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return tn.makeRotationFromQuaternion(t),this.applyMatrix4(tn),this}rotateX(t){return tn.makeRotationX(t),this.applyMatrix4(tn),this}rotateY(t){return tn.makeRotationY(t),this.applyMatrix4(tn),this}rotateZ(t){return tn.makeRotationZ(t),this.applyMatrix4(tn),this}translate(t,e,n){return tn.makeTranslation(t,e,n),this.applyMatrix4(tn),this}scale(t,e,n){return tn.makeScale(t,e,n),this.applyMatrix4(tn),this}lookAt(t){return pl.lookAt(t),pl.updateMatrix(),this.applyMatrix4(pl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Bi).negate(),this.translate(Bi.x,Bi.y,Bi.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ae(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Gt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new En);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){kt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Ze.setFromBufferAttribute(r),this.morphTargetsRelative?(Lr.addVectors(this.boundingBox.min,Ze.min),Dr.addVectors(this.boundingBox.max,Ze.max),this.boundingBox.expandByPoint(Lr),this.boundingBox.expandByPoint(Dr)):(this.boundingBox.expandByPoint(Ze.min),this.boundingBox.expandByPoint(Ze.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&kt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Rn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){kt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(t){let n=this.boundingSphere.center;if(Ze.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Ss.setFromBufferAttribute(o),this.morphTargetsRelative?(Lr.addVectors(Ze.min,Ss.min),Dr.addVectors(Ze.max,Ss.max),Ze.expandByPoint(Lr),Ze.expandByPoint(Dr)):(Ze.expandByPoint(Ss.min),Ze.expandByPoint(Ss.max))}Ze.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)yn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(yn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)yn.fromBufferAttribute(o,c),l&&(Bi.fromBufferAttribute(t,c),yn.add(Bi)),s=Math.max(s,n.distanceToSquared(yn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&kt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){kt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new We(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let D=0;D<n.count;D++)o[D]=new P,l[D]=new P;let h=new P,d=new P,u=new P,f=new at,_=new at,y=new at,p=new P,g=new P;function T(D,R,U){c[D]=c[R]=c[U]=1,h.fromBufferAttribute(n,D),d.fromBufferAttribute(n,R),u.fromBufferAttribute(n,U),f.fromBufferAttribute(r,D),_.fromBufferAttribute(r,R),y.fromBufferAttribute(r,U),d.sub(h),u.sub(h),_.sub(f),y.sub(f);let z=1/(_.x*y.y-y.x*_.y);isFinite(z)&&(p.copy(d).multiplyScalar(y.y).addScaledVector(u,-_.y).multiplyScalar(z),g.copy(u).multiplyScalar(_.x).addScaledVector(d,-y.x).multiplyScalar(z),o[D].add(p),o[R].add(p),o[U].add(p),l[D].add(g),l[R].add(g),l[U].add(g))}let w=this.groups;w.length===0&&(w=[{start:0,count:t.count}]);for(let D=0,R=w.length;D<R;++D){let U=w[D],z=U.start,N=U.count;for(let B=z,V=Math.min(t.count,z+N);B<V;B+=3)T(t.getX(B+0),t.getX(B+1),t.getX(B+2))}let M=new P,E=new P,b=new P,m=new P;function S(D){b.fromBufferAttribute(s,D),m.copy(b);let R=o[D];M.copy(R),M.sub(b.multiplyScalar(b.dot(R))).normalize(),M.lengthSq()===0&&(Math.abs(m.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(m,M).normalize()),E.crossVectors(m,R);let z=E.dot(l[D])<0?-1:1;a.setXYZW(D,M.x,M.y,M.z,z)}for(let D=0,R=n.count;D<R;++D)c[D]&&S(D);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new We(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);let s=new P,r=new P,a=new P,o=new P,l=new P,c=new P,h=new P,d=new P;if(t)for(let u=0,f=t.count;u<f;u+=3){let _=t.getX(u+0),y=t.getX(u+1),p=t.getX(u+2);s.fromBufferAttribute(e,_),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,p),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,p),o.add(h),l.add(h),c.add(h),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let u=0,f=e.count;u<f;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)yn.fromBufferAttribute(t,e),yn.normalize(),t.setXYZ(e,yn.x,yn.y,yn.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h),f=0,_=0;for(let y=0,p=l.length;y<p;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let g=0;g<h;g++)u[_++]=c[f++]}return new We(u,h,d)}if(this.index===null)return Gt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let u=c[h],f=t(u,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},ba=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=sc,this.updateRanges=[],this.version=0,this.uuid=li()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Xc(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Xc(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Xc(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=li()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Ge=new P,ks=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s,this._normalizationScale=t!==void 0?Oo(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Us("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new We(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Us("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):nu(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):iu(t,this.data.array)}},ml=new P,wd=new P,Ed=new qt,pn=class{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=ml.subVectors(n,e).cross(wd.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(ml),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Ed.getNormalMatrix(t),s=this.coplanarPoint(ml).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Rd=0,sn=class extends Tn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Rd++}),this.uuid=li(),this.name="",this.type="Material",this.blending=hs,this.side=ri,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Bl,this.blendDst=zl,this.blendEquation=Ai,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Vt(0,0,0),this.blendAlpha=0,this.depthFunc=Zi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=qh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=la,this.stencilZFail=la,this.stencilZPass=la,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Gt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Gt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Vt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new pn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new at().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new at().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Cn=class extends sn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Vt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},zi,bs=new P,ki=new P,Gi=new P,Vi=new at,Ts=new at,ru=new ce,Nr=new P,As=new P,Ur=new P,qc=new at,gl=new at,Yc=new at,kn=class extends Pe{constructor(t=new Cn){if(super(),this.isSprite=!0,this.type="Sprite",zi===void 0){zi=new ve;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new ba(e,5);zi.setIndex([0,1,2,0,2,3]),zi.setAttribute("position",new ks(n,3,0,!1)),zi.setAttribute("uv",new ks(n,2,3,!1))}this.geometry=zi,this.material=t,this.center=new at(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&kt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ki.setFromMatrixScale(this.matrixWorld),ru.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Gi.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ki.multiplyScalar(-Gi.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Fr(Nr.set(-.5,-.5,0),Gi,a,ki,s,r),Fr(As.set(.5,-.5,0),Gi,a,ki,s,r),Fr(Ur.set(.5,.5,0),Gi,a,ki,s,r),qc.set(0,0),gl.set(1,0),Yc.set(1,1);let o=t.ray.intersectTriangle(Nr,As,Ur,!1,bs);if(o===null&&(Fr(As.set(-.5,.5,0),Gi,a,ki,s,r),gl.set(0,1),o=t.ray.intersectTriangle(Nr,Ur,As,!1,bs),o===null))return;let l=t.ray.origin.distanceTo(bs);l<t.near||l>t.far||e.push({distance:l,point:bs.clone(),uv:ji.getInterpolation(bs,Nr,As,Ur,qc,gl,Yc,new at),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function Fr(i,t,e,n,s,r){Vi.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Ts.x=r*Vi.x-s*Vi.y,Ts.y=s*Vi.x+r*Vi.y):Ts.copy(Vi),i.copy(t),i.x+=Ts.x,i.y+=Ts.y,i.applyMatrix4(ru)}var Bn=new P,_l=new P,Or=new P,Br=new P,ts=class{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Bn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Bn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Bn.copy(this.origin).addScaledVector(this.direction,e),Bn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){_l.copy(t).add(e).multiplyScalar(.5),Or.copy(e).sub(t).normalize(),Br.copy(this.origin).sub(_l);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Or),o=Br.dot(this.direction),l=-Br.dot(Or),c=Br.lengthSq(),h=Math.abs(1-a*a),d,u,f,_;if(h>0)if(d=a*l-o,u=a*o-l,_=r*h,d>=0)if(u>=-_)if(u<=_){let y=1/h;d*=y,u*=y,f=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u<=-_?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c):u<=_?(d=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(_l).addScaledVector(Or,u),f}intersectSphere(t,e){if(t.radius<0)return null;Bn.subVectors(t.center,this.origin);let n=Bn.dot(this.direction),s=Bn.dot(Bn)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(t.min.z-u.z)*d,l=(t.max.z-u.z)*d):(o=(t.max.z-u.z)*d,l=(t.min.z-u.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Bn)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=t.x-a.x,u=t.y-a.y,f=t.z-a.z,_=e.x-a.x,y=e.y-a.y,p=e.z-a.z,g=n.x-a.x,T=n.y-a.y,w=n.z-a.z,M=Math.abs(l),E=Math.abs(c),b=Math.abs(h),m,S,D,R,U,z,N,B,V,Z,H,j;if(M>=E&&M>=b?(D=l,z=d,V=_,j=g,l>=0?(m=c,S=h,R=u,U=f,N=y,B=p,Z=T,H=w):(m=h,S=c,R=f,U=u,N=p,B=y,Z=w,H=T)):E>=b?(D=c,z=u,V=y,j=T,c>=0?(m=h,S=l,R=f,U=d,N=p,B=_,Z=w,H=g):(m=l,S=h,R=d,U=f,N=_,B=p,Z=g,H=w)):(D=h,z=f,V=p,j=w,h>=0?(m=l,S=c,R=d,U=u,N=_,B=y,Z=g,H=T):(m=c,S=l,R=u,U=d,N=y,B=_,Z=T,H=g)),D===0)return null;let F=m/D,O=S/D,J=1/D,ot=R-F*z,It=U-O*z,Y=N-F*V,ct=B-O*V,Mt=Z-F*j,Ct=H-O*j,lt=Mt*ct-Ct*Y,Et=ot*Ct-It*Mt,Jt=Y*It-ct*ot;if(s){if(lt<0||Et<0||Jt<0)return null}else if((lt<0||Et<0||Jt<0)&&(lt>0||Et>0||Jt>0))return null;let Pt=lt+Et+Jt;if(Pt===0)return null;let yt=J*(lt*z+Et*V+Jt*j);return(Pt>0?yt<0:yt>0)?null:this.at(yt/Pt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},rn=class extends sn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Vt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=$a,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Zc=new ce,mi=new ts,zr=new Rn,Jc=new P,kr=new P,Gr=new P,Vr=new P,$c=new P,Kc=new P,Qc=new P,Hr=new at,Wr=new at,Xr=new at,xl=new pe,qr=new pe,jc=new P,Yr=new P,ne=class extends Pe{constructor(t=new ve,e=new rn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){qr.setScalar(0);for(let c=0,h=a.length;c<h;c++){let d=l[c];d!==0&&(xl.fromBufferAttribute(a[c],e),o?qr.addScaledVector(xl,d):qr.addScaledVector(xl.sub(n),d))}n.add(qr)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),zr.copy(n.boundingSphere),zr.applyMatrix4(r),mi.copy(t.ray).recast(t.near),!(zr.containsPoint(mi.origin)===!1&&(mi.intersectSphere(zr,Jc)===null||mi.origin.distanceToSquared(Jc)>(t.far-t.near)**2))&&(Zc.copy(r).invert(),mi.copy(t.ray).applyMatrix4(Zc),!(n.boundingBox!==null&&mi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,mi)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,y=u.length;_<y;_++){let p=u[_],g=a[p.materialIndex],T=Math.max(p.start,f.start),w=Math.min(o.count,Math.min(p.start+p.count,f.start+f.count));for(let M=T,E=w;M<E;M+=3){let b=o.getX(M),m=o.getX(M+1),S=o.getX(M+2);s=Zr(this,g,t,n,c,h,d,b,m,S),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let _=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let p=_,g=y;p<g;p+=3){let T=o.getX(p),w=o.getX(p+1),M=o.getX(p+2);s=Zr(this,a,t,n,c,h,d,T,w,M),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,y=u.length;_<y;_++){let p=u[_],g=a[p.materialIndex],T=Math.max(p.start,f.start),w=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let M=T,E=w;M<E;M+=3){let b=M,m=M+1,S=M+2;s=Zr(this,g,t,n,c,h,d,b,m,S),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let _=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let p=_,g=y;p<g;p+=3){let T=p,w=p+1,M=p+2;s=Zr(this,a,t,n,c,h,d,T,w,M),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}};function Cd(i,t,e,n,s,r,a,o){let l;if(t.side===Ne?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===ri,o),l===null)return null;Yr.copy(o),Yr.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Yr);return c<e.near||c>e.far?null:{distance:c,point:Yr.clone(),object:i}}function Zr(i,t,e,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,kr),i.getVertexAttribute("position",l,Gr),i.getVertexAttribute("position",c,Vr);let h=Cd(i,t,e,n,kr,Gr,Vr,jc);if(h){let d=new P;ji.getBarycoord(jc,kr,Gr,Vr,d),s&&(i.getVertexAttribute("uv",o,Hr),i.getVertexAttribute("uv",l,Wr),i.getVertexAttribute("uv",c,Xr),h.uv=new at().addScaledVector(Hr,d.x).addScaledVector(Wr,d.y).addScaledVector(Xr,d.z)),r&&(i.getVertexAttribute("uv1",o,Hr),i.getVertexAttribute("uv1",l,Wr),i.getVertexAttribute("uv1",c,Xr),h.uv1=new at().addScaledVector(Hr,d.x).addScaledVector(Wr,d.y).addScaledVector(Xr,d.z)),a&&(i.getVertexAttribute("normal",o,$c),i.getVertexAttribute("normal",l,Kc),i.getVertexAttribute("normal",c,Qc),h.normal=new P().addScaledVector($c,d.x).addScaledVector(Kc,d.y).addScaledVector(Qc,d.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new P,materialIndex:0};ji.getNormal(kr,Gr,Vr,u.normal),h.face=u,h.barycoord=d}return h}var Gs=class extends De{constructor(t=null,e=1,n=1,s,r,a,o,l,c=xe,h=xe,d,u){super(null,a,o,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Vs=class extends We{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Hi=new ce,th=new ce,Jr=[],eh=new En,Pd=new ce,ws=new ne,Es=new Rn,vi=class extends ne{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Vs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Pd)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new En),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Hi),eh.copy(t.boundingBox).applyMatrix4(Hi),this.boundingBox.union(eh)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Rn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Hi),Es.copy(t.boundingSphere).applyMatrix4(Hi),this.boundingSphere.union(Es)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(ws.geometry=this.geometry,ws.material=this.material,ws.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Es.copy(this.boundingSphere),Es.applyMatrix4(n),t.ray.intersectsSphere(Es)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Hi),th.multiplyMatrices(n,Hi),ws.matrixWorld=th,ws.raycast(t,Jr);for(let a=0,o=Jr.length;a<o;a++){let l=Jr[a];l.instanceId=r,l.object=this,e.push(l)}Jr.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Vs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Gs(new Float32Array(s*this.count),s,this.count,eo,je));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},gi=new Rn,Id=new at(.5,.5),$r=new P,$n=class{constructor(t=new pn,e=new pn,n=new pn,s=new pn,r=new pn,a=new pn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=en,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],f=r[7],_=r[8],y=r[9],p=r[10],g=r[11],T=r[12],w=r[13],M=r[14],E=r[15];if(s[0].setComponents(c-a,f-h,g-_,E-T).normalize(),s[1].setComponents(c+a,f+h,g+_,E+T).normalize(),s[2].setComponents(c+o,f+d,g+y,E+w).normalize(),s[3].setComponents(c-o,f-d,g-y,E-w).normalize(),n)s[4].setComponents(l,u,p,M).normalize(),s[5].setComponents(c-l,f-u,g-p,E-M).normalize();else if(s[4].setComponents(c-l,f-u,g-p,E-M).normalize(),e===en)s[5].setComponents(c+l,f+u,g+p,E+M).normalize();else if(e===Ji)s[5].setComponents(l,u,p,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),gi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),gi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(gi)}intersectsSprite(t){gi.center.set(0,0,0);let e=Id.distanceTo(t.center);return gi.radius=.7071067811865476+e,gi.applyMatrix4(t.matrixWorld),this.intersectsSphere(gi)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if($r.x=s.normal.x>0?t.max.x:t.min.x,$r.y=s.normal.y>0?t.max.y:t.min.y,$r.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint($r)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},nh=new ce,Ta=class i{constructor(){this.coordinateSystem=en,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];nh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new $n),n[s].setFromProjectionMatrix(nh,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new $n),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var es=class extends sn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Vt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Aa=new P,wa=new P,ih=new ce,Rs=new ts,Kr=new Rn,vl=new P,sh=new P,Hs=class extends Pe{constructor(t=new ve,e=new es){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Aa.fromBufferAttribute(e,s-1),wa.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Aa.distanceTo(wa);t.setAttribute("lineDistance",new ae(n,1))}else Gt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Kr.copy(n.boundingSphere),Kr.applyMatrix4(s),Kr.radius+=r,t.ray.intersectsSphere(Kr)===!1)return;ih.copy(s).invert(),Rs.copy(t.ray).applyMatrix4(ih);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),_=Math.min(h.count,a.start+a.count);for(let y=f,p=_-1;y<p;y+=c){let g=h.getX(y),T=h.getX(y+1),w=Qr(this,t,Rs,l,g,T,y);w&&e.push(w)}if(this.isLineLoop){let y=h.getX(_-1),p=h.getX(f),g=Qr(this,t,Rs,l,y,p,_-1);g&&e.push(g)}}else{let f=Math.max(0,a.start),_=Math.min(u.count,a.start+a.count);for(let y=f,p=_-1;y<p;y+=c){let g=Qr(this,t,Rs,l,y,y+1,y);g&&e.push(g)}if(this.isLineLoop){let y=Qr(this,t,Rs,l,_-1,f,_-1);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Qr(i,t,e,n,s,r,a){let o=i.geometry.attributes.position;if(Aa.fromBufferAttribute(o,s),wa.fromBufferAttribute(o,r),e.distanceSqToSegment(Aa,wa,vl,sh)>n)return;vl.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(vl);if(!(c<t.near||c>t.far))return{distance:c,point:sh.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Kn=class extends sn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Vt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},rh=new ce,Rl=new ts,jr=new Rn,ta=new P,yi=class extends Pe{constructor(t=new ve,e=new Kn){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),jr.copy(n.boundingSphere),jr.applyMatrix4(s),jr.radius+=r,t.ray.intersectsSphere(jr)===!1)return;rh.copy(s).invert(),Rl.copy(t.ray).applyMatrix4(rh);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=n.index,d=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let _=u,y=f;_<y;_++){let p=c.getX(_);ta.fromBufferAttribute(d,p),ah(ta,p,l,s,t,e,this)}}else{let u=Math.max(0,a.start),f=Math.min(d.count,a.start+a.count);for(let _=u,y=f;_<y;_++)ta.fromBufferAttribute(d,_),ah(ta,_,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function ah(i,t,e,n,s,r,a){let o=Rl.distanceSqToPoint(i);if(o<e){let l=new P;Rl.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Ws=class extends De{constructor(t=[],e=Vn,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Xs=class extends De{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Gn=class extends De{constructor(t,e,n=gn,s,r,a,o=xe,l=xe,c,h=bn,d=1){if(h!==bn&&h!==In)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:d};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ki(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},qs=class extends Gn{constructor(t,e=gn,n=Vn,s,r,a=xe,o=xe,l,c=bn){let h={width:t,height:t,depth:1},d=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Ys=class extends De{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Xe=class i extends ve{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],u=0,f=0;_("z","y","x",-1,-1,n,e,t,a,r,0),_("z","y","x",1,-1,n,e,-t,a,r,1),_("x","z","y",1,1,t,n,e,s,a,2),_("x","z","y",1,-1,t,n,-e,s,a,3),_("x","y","z",1,-1,t,e,n,s,r,4),_("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ae(c,3)),this.setAttribute("normal",new ae(h,3)),this.setAttribute("uv",new ae(d,2));function _(y,p,g,T,w,M,E,b,m,S,D){let R=M/m,U=E/S,z=M/2,N=E/2,B=b/2,V=m+1,Z=S+1,H=0,j=0,F=new P;for(let O=0;O<Z;O++){let J=O*U-N;for(let ot=0;ot<V;ot++){let It=ot*R-z;F[y]=It*T,F[p]=J*w,F[g]=B,c.push(F.x,F.y,F.z),F[y]=0,F[p]=0,F[g]=b>0?1:-1,h.push(F.x,F.y,F.z),d.push(ot/m),d.push(1-O/S),H+=1}}for(let O=0;O<S;O++)for(let J=0;J<m;J++){let ot=u+J+V*O,It=u+J+V*(O+1),Y=u+(J+1)+V*(O+1),ct=u+(J+1)+V*O;l.push(ot,It,ct),l.push(It,Y,ct),j+=6}o.addGroup(f,j,D),f+=j,u+=H}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var ns=class i extends ve{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new P,h=new at;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=e;d++,u+=3){let f=n+d/e*s;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,l.push(h.x,h.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new ae(a,3)),this.setAttribute("normal",new ae(o,3)),this.setAttribute("uv",new ae(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Qn=class i extends ve{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],u=[],f=[],_=0,y=[],p=n/2,g=0;T(),a===!1&&(t>0&&w(!0),e>0&&w(!1)),this.setIndex(h),this.setAttribute("position",new ae(d,3)),this.setAttribute("normal",new ae(u,3)),this.setAttribute("uv",new ae(f,2));function T(){let M=new P,E=new P,b=0,m=(e-t)/n;for(let S=0;S<=r;S++){let D=[],R=S/r,U=R*(e-t)+t;for(let z=0;z<=s;z++){let N=z/s,B=N*l+o,V=Math.sin(B),Z=Math.cos(B);E.x=U*V,E.y=-R*n+p,E.z=U*Z,d.push(E.x,E.y,E.z),M.set(V,m,Z).normalize(),u.push(M.x,M.y,M.z),f.push(N,1-R),D.push(_++)}y.push(D)}for(let S=0;S<s;S++)for(let D=0;D<r;D++){let R=y[D][S],U=y[D+1][S],z=y[D+1][S+1],N=y[D][S+1];(t>0||D!==0)&&(h.push(R,U,N),b+=3),(e>0||D!==r-1)&&(h.push(U,z,N),b+=3)}c.addGroup(g,b,0),g+=b}function w(M){let E=_,b=new at,m=new P,S=0,D=M===!0?t:e,R=M===!0?1:-1;for(let z=1;z<=s;z++)d.push(0,p*R,0),u.push(0,R,0),f.push(.5,.5),_++;let U=_;for(let z=0;z<=s;z++){let B=z/s*l+o,V=Math.cos(B),Z=Math.sin(B);m.x=D*Z,m.y=p*R,m.z=D*V,d.push(m.x,m.y,m.z),u.push(0,R,0),b.x=V*.5+.5,b.y=Z*.5*R+.5,f.push(b.x,b.y),_++}for(let z=0;z<s;z++){let N=E+z,B=U+z;M===!0?h.push(B,B+1,N):h.push(B+1,B,N),S+=3}c.addGroup(g,S,M===!0?1:2),g+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var He=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Gt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],u=n[s+1]-h,f=(a-h)/u;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new at:new P);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new P,s=[],r=[],a=[],o=new P,l=new ce;for(let f=0;f<=t;f++){let _=f/t;s[f]=this.getTangentAt(_,new P)}r[0]=new P,a[0]=new P;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let _=Math.acos(Kt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,_))}a[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(Kt(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let _=1;_<=t;_++)r[_].applyMatrix4(l.makeRotationAxis(s[_],f*_)),a[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},is=class extends He{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new at){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=l-this.aX,f=c-this.aY;l=u*h-f*d+this.aX,c=u*d+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Ea=class extends is{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function ac(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,d){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+d)+(l-o)/d;u*=h,f*=h,s(a,o,u,f)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var oh=new P,lh=new P,yl=new ac,Ml=new ac,Sl=new ac,Ra=class extends He{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new P){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(lh.subVectors(s[0],s[1]).add(s[0]),c=lh);let d=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(oh.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=oh),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,_=Math.pow(c.distanceToSquared(d),f),y=Math.pow(d.distanceToSquared(u),f),p=Math.pow(u.distanceToSquared(h),f);y<1e-4&&(y=1),_<1e-4&&(_=y),p<1e-4&&(p=y),yl.initNonuniformCatmullRom(c.x,d.x,u.x,h.x,_,y,p),Ml.initNonuniformCatmullRom(c.y,d.y,u.y,h.y,_,y,p),Sl.initNonuniformCatmullRom(c.z,d.z,u.z,h.z,_,y,p)}else this.curveType==="catmullrom"&&(yl.initCatmullRom(c.x,d.x,u.x,h.x,this.tension),Ml.initCatmullRom(c.y,d.y,u.y,h.y,this.tension),Sl.initCatmullRom(c.z,d.z,u.z,h.z,this.tension));return n.set(yl.calc(l),Ml.calc(l),Sl.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new P().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function ch(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function Ld(i,t){let e=1-i;return e*e*t}function Dd(i,t){return 2*(1-i)*i*t}function Nd(i,t){return i*i*t}function Ps(i,t,e,n){return Ld(i,t)+Dd(i,e)+Nd(i,n)}function Ud(i,t){let e=1-i;return e*e*e*t}function Fd(i,t){let e=1-i;return 3*e*e*i*t}function Od(i,t){return 3*(1-i)*i*i*t}function Bd(i,t){return i*i*i*t}function Is(i,t,e,n,s){return Ud(i,t)+Fd(i,e)+Od(i,n)+Bd(i,s)}var Zs=class extends He{constructor(t=new at,e=new at,n=new at,s=new at){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new at){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Is(t,s.x,r.x,a.x,o.x),Is(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ca=class extends He{constructor(t=new P,e=new P,n=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new P){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Is(t,s.x,r.x,a.x,o.x),Is(t,s.y,r.y,a.y,o.y),Is(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Js=class extends He{constructor(t=new at,e=new at){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new at){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new at){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Pa=class extends He{constructor(t=new P,e=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new P){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},$s=class extends He{constructor(t=new at,e=new at,n=new at){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new at){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Ps(t,s.x,r.x,a.x),Ps(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ks=class extends He{constructor(t=new P,e=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new P){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Ps(t,s.x,r.x,a.x),Ps(t,s.y,r.y,a.y),Ps(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Qs=class extends He{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new at){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return n.set(ch(o,l.x,c.x,h.x,d.x),ch(o,l.y,c.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new at().fromArray(s))}return this}},Ia=Object.freeze({__proto__:null,ArcCurve:Ea,CatmullRomCurve3:Ra,CubicBezierCurve:Zs,CubicBezierCurve3:Ca,EllipseCurve:is,LineCurve:Js,LineCurve3:Pa,QuadraticBezierCurve:$s,QuadraticBezierCurve3:Ks,SplineCurve:Qs}),La=class extends He{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ia[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new Ia[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},js=class extends La{constructor(t){super(),this.type="Path",this.currentPoint=new at,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Js(this.currentPoint.clone(),new at(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new $s(this.currentPoint.clone(),new at(t,e),new at(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new Zs(this.currentPoint.clone(),new at(t,e),new at(n,s),new at(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Qs(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){let c=new is(t,e,n,s,r,a,o,l);if(this.curves.length>0){let d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},ss=class extends js{constructor(t){super(t),this.uuid=li(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new js().fromJSON(s))}return this}};function zd(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=au(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=Wd(i,t,r,e)),i.length>80*e){o=i[0],l=i[1];let h=o,d=l;for(let u=e;u<s;u+=e){let f=i[u],_=i[u+1];f<o&&(o=f),_<l&&(l=_),f>h&&(h=f),_>d&&(d=_)}c=Math.max(h-o,d-l),c=c!==0?32767/c:0}return tr(r,a,e,o,l,c,0),a}function au(i,t,e,n,s){let r;if(s===ef(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=hh(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=hh(a/n|0,i[a],i[a+1],r);return r&&rs(r,r.next)&&(nr(r),r=r.next),r}function Mi(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(rs(e,e.next)||_e(e.prev,e,e.next)===0)){if(nr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function tr(i,t,e,n,s,r,a){if(!i)return;!a&&r&&Jd(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?Gd(i,n,s,r):kd(i)){t.push(l.i,i.i,c.i),nr(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=Vd(Mi(i),t),tr(i,t,e,n,s,r,2)):a===2&&Hd(i,t,e,n,s,r):tr(Mi(i),t,e,n,s,r,1);break}}}function kd(i){let t=i.prev,e=i,n=i.next;if(_e(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(s,r,a),d=Math.min(o,l,c),u=Math.max(s,r,a),f=Math.max(o,l,c),_=n.next;for(;_!==t;){if(_.x>=h&&_.x<=u&&_.y>=d&&_.y<=f&&Cs(s,o,r,l,a,c,_.x,_.y)&&_e(_.prev,_,_.next)>=0)return!1;_=_.next}return!0}function Gd(i,t,e,n){let s=i.prev,r=i,a=i.next;if(_e(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,d=r.y,u=a.y,f=Math.min(o,l,c),_=Math.min(h,d,u),y=Math.max(o,l,c),p=Math.max(h,d,u),g=Cl(f,_,t,e,n),T=Cl(y,p,t,e,n),w=i.prevZ,M=i.nextZ;for(;w&&w.z>=g&&M&&M.z<=T;){if(w.x>=f&&w.x<=y&&w.y>=_&&w.y<=p&&w!==s&&w!==a&&Cs(o,h,l,d,c,u,w.x,w.y)&&_e(w.prev,w,w.next)>=0||(w=w.prevZ,M.x>=f&&M.x<=y&&M.y>=_&&M.y<=p&&M!==s&&M!==a&&Cs(o,h,l,d,c,u,M.x,M.y)&&_e(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;w&&w.z>=g;){if(w.x>=f&&w.x<=y&&w.y>=_&&w.y<=p&&w!==s&&w!==a&&Cs(o,h,l,d,c,u,w.x,w.y)&&_e(w.prev,w,w.next)>=0)return!1;w=w.prevZ}for(;M&&M.z<=T;){if(M.x>=f&&M.x<=y&&M.y>=_&&M.y<=p&&M!==s&&M!==a&&Cs(o,h,l,d,c,u,M.x,M.y)&&_e(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function Vd(i,t){let e=i;do{let n=e.prev,s=e.next.next;!rs(n,s)&&lu(n,e,e.next,s)&&er(n,s)&&er(s,n)&&(t.push(n.i,e.i,s.i),nr(e),nr(e.next),e=i=s),e=e.next}while(e!==i);return Mi(e)}function Hd(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Qd(a,o)){let l=cu(a,o);a=Mi(a,a.next),l=Mi(l,l.next),tr(a,t,e,n,s,r,0),tr(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function Wd(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=au(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Kd(c))}s.sort(Xd);for(let r=0;r<s.length;r++)e=qd(s[r],e);return e}function Xd(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function qd(i,t){let e=Yd(i,t);if(!e)return t;let n=cu(e,i);return Mi(n,n.next),Mi(e,e.next)}function Yd(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(rs(i,e))return e;do{if(rs(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let d=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=n&&d>r&&(r=d,a=e.x<e.next.x?e:e.next,d===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&ou(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){let d=Math.abs(s-e.y)/(n-e.x);er(e,i)&&(d<h||d===h&&(e.x>a.x||e.x===a.x&&Zd(a,e)))&&(a=e,h=d)}e=e.next}while(e!==o);return a}function Zd(i,t){return _e(i.prev,i,t.prev)<0&&_e(t.next,i,i.next)<0}function Jd(i,t,e,n){let s=i;do s.z===0&&(s.z=Cl(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,$d(s)}function $d(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function Cl(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Kd(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function ou(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function Cs(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&ou(i,t,e,n,s,r,a,o)}function Qd(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!jd(i,t)&&(er(i,t)&&er(t,i)&&tf(i,t)&&(_e(i.prev,i,t.prev)||_e(i,t.prev,t))||rs(i,t)&&_e(i.prev,i,i.next)>0&&_e(t.prev,t,t.next)>0)}function _e(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function rs(i,t){return i.x===t.x&&i.y===t.y}function lu(i,t,e,n){let s=na(_e(i,t,e)),r=na(_e(i,t,n)),a=na(_e(e,n,i)),o=na(_e(e,n,t));return!!(s!==r&&a!==o||s===0&&ea(i,e,t)||r===0&&ea(i,n,t)||a===0&&ea(e,i,n)||o===0&&ea(e,t,n))}function ea(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function na(i){return i>0?1:i<0?-1:0}function jd(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&lu(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function er(i,t){return _e(i.prev,i,i.next)<0?_e(i,t,i.next)>=0&&_e(i,i.prev,t)>=0:_e(i,t,i.prev)<0||_e(i,i.next,t)<0}function tf(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function cu(i,t){let e=Pl(i.i,i.x,i.y),n=Pl(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function hh(i,t,e,n){let s=Pl(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function nr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Pl(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function ef(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Il=class{static triangulate(t,e,n=2){return zd(t,e,n)}},_i=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];uh(t),dh(n,t);let a=t.length;e.forEach(uh);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,dh(n,e[l]);let o=Il.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function uh(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function dh(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var ir=class i extends ve{constructor(t=new ss([new at(.5,.5),new at(-.5,.5),new at(-.5,-.5),new at(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new ae(s,3)),this.setAttribute("uv",new ae(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,d=e.depth!==void 0?e.depth:1,u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,_=e.bevelSize!==void 0?e.bevelSize:f-.1,y=e.bevelOffset!==void 0?e.bevelOffset:0,p=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,T=e.UVGenerator!==void 0?e.UVGenerator:nf,w,M=!1,E,b,m,S;if(g){w=g.getSpacedPoints(h),M=!0,u=!1;let X=g.isCatmullRomCurve3?g.closed:!1;E=g.computeFrenetFrames(h,X),b=new P,m=new P,S=new P}u||(p=0,f=0,_=0,y=0);let D=o.extractPoints(c),R=D.shape,U=D.holes;!_i.isClockWise(R)&&(R=R.reverse());for(let X=0,nt=U.length;X<nt;X++){let et=U[X];_i.isClockWise(et)&&(U[X]=et.reverse())}function N(X){let et=10000000000000001e-36,xt=X[0];for(let ut=1;ut<=X.length;ut++){let Rt=ut%X.length,wt=X[Rt],Yt=wt.x-xt.x,ie=wt.y-xt.y,oe=Yt*Yt+ie*ie,L=Math.max(Math.abs(wt.x),Math.abs(wt.y),Math.abs(xt.x),Math.abs(xt.y)),be=et*L*L;if(oe<=be){X.splice(Rt,1),ut--;continue}xt=wt}}N(R),U.forEach(N);let B=U.length,V=R;for(let X=0;X<B;X++){let nt=U[X];R=R.concat(nt)}function Z(X,nt,et){return nt||kt("ExtrudeGeometry: vec does not exist"),X.clone().addScaledVector(nt,et)}let H=R.length;function j(X,nt,et){let xt,ut,Rt,wt=X.x-nt.x,Yt=X.y-nt.y,ie=et.x-X.x,oe=et.y-X.y,L=wt*wt+Yt*Yt,be=wt*oe-Yt*ie;if(Math.abs(be)>Number.EPSILON){let jt=Math.sqrt(L),ue=Math.sqrt(ie*ie+oe*oe),dt=nt.x-Yt/jt,ye=nt.y+wt/jt,zt=et.x-oe/ue,Xt=et.y+ie/ue,A=((zt-dt)*oe-(Xt-ye)*ie)/(wt*oe-Yt*ie);xt=dt+wt*A-X.x,ut=ye+Yt*A-X.y;let x=xt*xt+ut*ut;if(x<=2)return new at(xt,ut);Rt=Math.sqrt(x/2)}else{let jt=!1;wt>Number.EPSILON?ie>Number.EPSILON&&(jt=!0):wt<-Number.EPSILON?ie<-Number.EPSILON&&(jt=!0):Math.sign(Yt)===Math.sign(oe)&&(jt=!0),jt?(xt=-Yt,ut=wt,Rt=Math.sqrt(L)):(xt=wt,ut=Yt,Rt=Math.sqrt(L/2))}return new at(xt/Rt,ut/Rt)}let F=[];for(let X=0,nt=V.length,et=nt-1,xt=X+1;X<nt;X++,et++,xt++)et===nt&&(et=0),xt===nt&&(xt=0),F[X]=j(V[X],V[et],V[xt]);let O=[],J,ot=F.concat();for(let X=0,nt=B;X<nt;X++){let et=U[X];J=[];for(let xt=0,ut=et.length,Rt=ut-1,wt=xt+1;xt<ut;xt++,Rt++,wt++)Rt===ut&&(Rt=0),wt===ut&&(wt=0),J[xt]=j(et[xt],et[Rt],et[wt]);O.push(J),ot=ot.concat(J)}let It;if(p===0)It=_i.triangulateShape(V,U);else{let X=[],nt=[];for(let et=0;et<p;et++){let xt=et/p,ut=f*Math.cos(xt*Math.PI/2),Rt=_*Math.sin(xt*Math.PI/2)+y;for(let wt=0,Yt=V.length;wt<Yt;wt++){let ie=Z(V[wt],F[wt],Rt);Et(ie.x,ie.y,-ut),xt===0&&X.push(ie)}for(let wt=0,Yt=B;wt<Yt;wt++){let ie=U[wt];J=O[wt];let oe=[];for(let L=0,be=ie.length;L<be;L++){let jt=Z(ie[L],J[L],Rt);Et(jt.x,jt.y,-ut),xt===0&&oe.push(jt)}xt===0&&nt.push(oe)}}It=_i.triangulateShape(X,nt)}let Y=It.length,ct=_+y;for(let X=0;X<H;X++){let nt=u?Z(R[X],ot[X],ct):R[X];M?(m.copy(E.normals[0]).multiplyScalar(nt.x),b.copy(E.binormals[0]).multiplyScalar(nt.y),S.copy(w[0]).add(m).add(b),Et(S.x,S.y,S.z)):Et(nt.x,nt.y,0)}for(let X=1;X<=h;X++)for(let nt=0;nt<H;nt++){let et=u?Z(R[nt],ot[nt],ct):R[nt];M?(m.copy(E.normals[X]).multiplyScalar(et.x),b.copy(E.binormals[X]).multiplyScalar(et.y),S.copy(w[X]).add(m).add(b),Et(S.x,S.y,S.z)):Et(et.x,et.y,d/h*X)}for(let X=p-1;X>=0;X--){let nt=X/p,et=f*Math.cos(nt*Math.PI/2),xt=_*Math.sin(nt*Math.PI/2)+y;for(let ut=0,Rt=V.length;ut<Rt;ut++){let wt=Z(V[ut],F[ut],xt);Et(wt.x,wt.y,d+et)}for(let ut=0,Rt=U.length;ut<Rt;ut++){let wt=U[ut];J=O[ut];for(let Yt=0,ie=wt.length;Yt<ie;Yt++){let oe=Z(wt[Yt],J[Yt],xt);M?Et(oe.x,oe.y+w[h-1].y,w[h-1].x+et):Et(oe.x,oe.y,d+et)}}}Mt(),Ct();function Mt(){let X=s.length/3;if(u){let nt=0,et=H*nt;for(let xt=0;xt<Y;xt++){let ut=It[xt];Jt(ut[2]+et,ut[1]+et,ut[0]+et)}nt=h+p*2,et=H*nt;for(let xt=0;xt<Y;xt++){let ut=It[xt];Jt(ut[0]+et,ut[1]+et,ut[2]+et)}}else{for(let nt=0;nt<Y;nt++){let et=It[nt];Jt(et[2],et[1],et[0])}for(let nt=0;nt<Y;nt++){let et=It[nt];Jt(et[0]+H*h,et[1]+H*h,et[2]+H*h)}}n.addGroup(X,s.length/3-X,0)}function Ct(){let X=s.length/3,nt=0;lt(V,nt),nt+=V.length;for(let et=0,xt=U.length;et<xt;et++){let ut=U[et];lt(ut,nt),nt+=ut.length}n.addGroup(X,s.length/3-X,1)}function lt(X,nt){let et=X.length;for(;--et>=0;){let xt=et,ut=et-1;ut<0&&(ut=X.length-1);for(let Rt=0,wt=h+p*2;Rt<wt;Rt++){let Yt=H*Rt,ie=H*(Rt+1),oe=nt+xt+Yt,L=nt+ut+Yt,be=nt+ut+ie,jt=nt+xt+ie;Pt(oe,L,be,jt)}}}function Et(X,nt,et){l.push(X),l.push(nt),l.push(et)}function Jt(X,nt,et){yt(X),yt(nt),yt(et);let xt=s.length/3,ut=T.generateTopUV(n,s,xt-3,xt-2,xt-1);Dt(ut[0]),Dt(ut[1]),Dt(ut[2])}function Pt(X,nt,et,xt){yt(X),yt(nt),yt(xt),yt(nt),yt(et),yt(xt);let ut=s.length/3,Rt=T.generateSideWallUV(n,s,ut-6,ut-3,ut-2,ut-1);Dt(Rt[0]),Dt(Rt[1]),Dt(Rt[3]),Dt(Rt[1]),Dt(Rt[2]),Dt(Rt[3])}function yt(X){s.push(l[X*3+0]),s.push(l[X*3+1]),s.push(l[X*3+2])}function Dt(X){r.push(X.x),r.push(X.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return sf(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Ia[s.type]().fromJSON(s)),new i(n,t.options)}},nf={generateTopUV:function(i,t,e,n,s){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new at(r,a),new at(o,l),new at(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],d=t[n*3+2],u=t[s*3],f=t[s*3+1],_=t[s*3+2],y=t[r*3],p=t[r*3+1],g=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new at(a,1-l),new at(c,1-d),new at(u,1-_),new at(y,1-g)]:[new at(o,1-l),new at(h,1-d),new at(f,1-_),new at(p,1-g)]}};function sf(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var sr=class i extends ve{constructor(t=[new at(0,-.5),new at(.5,0),new at(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Kt(s,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,d=new P,u=new at,f=new P,_=new P,y=new P,p=0,g=0;for(let T=0;T<=t.length-1;T++)switch(T){case 0:p=t[T+1].x-t[T].x,g=t[T+1].y-t[T].y,f.x=g*1,f.y=-p,f.z=g*0,y.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:y.normalize(),l.push(y.x,y.y,y.z);break;default:p=t[T+1].x-t[T].x,g=t[T+1].y-t[T].y,f.x=g*1,f.y=-p,f.z=g*0,_.copy(f),f.x+=y.x,f.y+=y.y,f.z+=y.z,f.normalize(),l.push(f.x,f.y,f.z),y.copy(_)}for(let T=0;T<=e;T++){let w=n+T*h*s,M=Math.sin(w),E=Math.cos(w);for(let b=0;b<=t.length-1;b++){d.x=t[b].x*M,d.y=t[b].y,d.z=t[b].x*E,a.push(d.x,d.y,d.z),u.x=T/e,u.y=b/(t.length-1),o.push(u.x,u.y);let m=l[3*b+0]*M,S=l[3*b+1],D=l[3*b+0]*E;c.push(m,S,D)}}for(let T=0;T<e;T++)for(let w=0;w<t.length-1;w++){let M=w+T*t.length,E=M,b=M+t.length,m=M+t.length+1,S=M+1;r.push(E,b,S),r.push(m,S,b)}this.setIndex(r),this.setAttribute("position",new ae(a,3)),this.setAttribute("uv",new ae(o,2)),this.setAttribute("normal",new ae(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var Si=class i extends ve{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=t/o,u=e/l,f=[],_=[],y=[],p=[];for(let g=0;g<h;g++){let T=g*u-a;for(let w=0;w<c;w++){let M=w*d-r;_.push(M,-T,0),y.push(0,0,1),p.push(w/o),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let T=0;T<o;T++){let w=T+c*g,M=T+c*(g+1),E=T+1+c*(g+1),b=T+1+c*g;f.push(w,M,b),f.push(M,E,b)}this.setIndex(f),this.setAttribute("position",new ae(_,3)),this.setAttribute("normal",new ae(y,3)),this.setAttribute("uv",new ae(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var as=class i extends ve{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],d=new P,u=new P,f=[],_=[],y=[],p=[];for(let g=0;g<=n;g++){let T=[],w=g/n,M=a+w*o,E=t*Math.cos(M),b=Math.sqrt(t*t-E*E),m=0;g===0&&a===0?m=.5/e:g===n&&l===Math.PI&&(m=-.5/e);for(let S=0;S<=e;S++){let D=S/e,R=s+D*r;d.x=-b*Math.cos(R),d.y=E,d.z=b*Math.sin(R),_.push(d.x,d.y,d.z),u.copy(d).normalize(),y.push(u.x,u.y,u.z),p.push(D+m,1-w),T.push(c++)}h.push(T)}for(let g=0;g<n;g++)for(let T=0;T<e;T++){let w=h[g][T+1],M=h[g][T],E=h[g+1][T],b=h[g+1][T+1];(g!==0||a>0)&&f.push(w,M,b),(g!==n-1||l<Math.PI)&&f.push(M,E,b)}this.setIndex(f),this.setAttribute("position",new ae(_,3)),this.setAttribute("normal",new ae(y,3)),this.setAttribute("uv",new ae(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var jn=class i extends ve{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],d=[],u=new P,f=new P,_=new P;for(let y=0;y<=n;y++){let p=a+y/n*o;for(let g=0;g<=s;g++){let T=g/s*r;f.x=(t+e*Math.cos(p))*Math.cos(T),f.y=(t+e*Math.cos(p))*Math.sin(T),f.z=e*Math.sin(p),c.push(f.x,f.y,f.z),u.x=t*Math.cos(T),u.y=t*Math.sin(T),_.subVectors(f,u).normalize(),h.push(_.x,_.y,_.z),d.push(g/s),d.push(y/n)}}for(let y=1;y<=n;y++)for(let p=1;p<=s;p++){let g=(s+1)*y+p-1,T=(s+1)*(y-1)+p-1,w=(s+1)*(y-1)+p,M=(s+1)*y+p;l.push(g,T,M),l.push(T,w,M)}this.setIndex(l),this.setAttribute("position",new ae(c,3)),this.setAttribute("normal",new ae(h,3)),this.setAttribute("uv",new ae(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var os=class i extends ve{constructor(t=new Ks(new P(-1,-1,0),new P(-1,1,0),new P(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new P,l=new P,c=new at,h=new P,d=[],u=[],f=[],_=[];y(),this.setIndex(_),this.setAttribute("position",new ae(d,3)),this.setAttribute("normal",new ae(u,3)),this.setAttribute("uv",new ae(f,2));function y(){for(let w=0;w<e;w++)p(w);p(r===!1?e:0),T(),g()}function p(w){h=t.getPointAt(w/e,h);let M=a.normals[w],E=a.binormals[w];for(let b=0;b<=s;b++){let m=b/s*Math.PI*2,S=Math.sin(m),D=-Math.cos(m);l.x=D*M.x+S*E.x,l.y=D*M.y+S*E.y,l.z=D*M.z+S*E.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,d.push(o.x,o.y,o.z)}}function g(){for(let w=1;w<=e;w++)for(let M=1;M<=s;M++){let E=(s+1)*(w-1)+(M-1),b=(s+1)*w+(M-1),m=(s+1)*w+M,S=(s+1)*(w-1)+M;_.push(E,b,S),_.push(b,m,S)}}function T(){for(let w=0;w<=e;w++)for(let M=0;M<=s;M++)c.x=w/e,c.y=M/s,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new Ia[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Ri(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(fh(s))s.isRenderTargetTexture?(Gt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(fh(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function ze(i){let t={};for(let e=0;e<i.length;e++){let n=Ri(i[e]);for(let s in n)t[s]=n[s]}return t}function fh(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function rf(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function oc(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ee.workingColorSpace}var hu={clone:Ri,merge:ze},af=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,of=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ke=class extends sn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=af,this.fragmentShader=of,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ri(t.uniforms),this.uniformsGroups=rf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Vt().setHex(s.value);break;case"v2":this.uniforms[n].value=new at().fromArray(s.value);break;case"v3":this.uniforms[n].value=new P().fromArray(s.value);break;case"v4":this.uniforms[n].value=new pe().fromArray(s.value);break;case"m3":this.uniforms[n].value=new qt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ce().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Da=class extends Ke{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},bi=class extends sn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Vt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Vt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_r,this.normalScale=new at(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},ti=class extends bi{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new at(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Vt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Vt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Vt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get reflectivity(){return Kt(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(t){this.ior=(1+.4*t)/(1-.4*t)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return nn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){nn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var rr=class extends sn{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Vt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Vt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_r,this.normalScale=new at(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=$a,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Na=class extends sn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Wh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Ua=class extends sn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Wi(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function ia(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var ei=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Fa=class extends ei{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Al,endingEnd:Al}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case wl:r=t,o=2*e-n;break;case El:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case wl:a=t,l=2*n-e;break;case El:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,_=(n-e)/(s-e),y=_*_,p=y*_,g=-u*p+2*u*y-u*_,T=(1+u)*p+(-1.5-2*u)*y+(-.5+u)*_+1,w=(-1-f)*p+(1.5+f)*y+.5*_,M=f*p-f*y;for(let E=0;E!==o;++E)r[E]=g*a[h+E]+T*a[c+E]+w*a[l+E]+M*a[d+E];return r}},Oa=class extends ei{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),d=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*d+a[l+u]*h;return r}},Ba=class extends ei{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},za=class extends ei{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,d=this.outTangents;if(!h||!d){let _=(n-e)/(s-e),y=1-_;for(let p=0;p!==o;++p)r[p]=a[c+p]*y+a[l+p]*_;return r}let u=o*2,f=t-1;for(let _=0;_!==o;++_){let y=a[c+_],p=a[l+_],g=f*u+_*2,T=d[g],w=d[g+1],M=t*u+_*2,E=h[M],b=h[M+1],m=cf(n,e,T,E,s);r[_]=uu(m,y,w,b,p)}return r}};function uu(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function lf(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function cf(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=uu(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let l=lf(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Qe=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Wi(e,this.TimeBufferType),this.values=Wi(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Wi(t.times,Array),values:Wi(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),ia(t.settings)&&(n.settings={inTangents:Wi(t.settings.inTangents,Array),outTangents:Wi(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ba(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Oa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Fa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new za(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ls:e=this.InterpolantFactoryMethodDiscrete;break;case xa:e=this.InterpolantFactoryMethodLinear;break;case oa:e=this.InterpolantFactoryMethodSmooth;break;case Tl:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Gt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ls;case this.InterpolantFactoryMethodLinear:return xa;case this.InterpolantFactoryMethodSmooth:return oa;case this.InterpolantFactoryMethodBezier:return Tl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;ia(this.settings)&&(ph(this.settings.inTangents,t),ph(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;ia(this.settings)&&(mh(this.settings.inTangents,t),mh(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(kt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(kt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){kt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){kt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&hd(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){kt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===oa,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let d=o*n,u=d-n,f=d+n;for(let _=0;_!==n;++_){let y=e[d+_];if(y!==e[u+_]||y!==e[f+_]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let d=o*n,u=a*n;for(let f=0;f!==n;++f)e[u+f]=e[d+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,ia(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function ph(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function mh(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}Qe.prototype.ValueTypeName="";Qe.prototype.TimeBufferType=Float32Array;Qe.prototype.ValueBufferType=Float32Array;Qe.prototype.DefaultInterpolation=xa;var ni=class extends Qe{constructor(t,e,n){super(t,e,n)}};ni.prototype.ValueTypeName="bool";ni.prototype.ValueBufferType=Array;ni.prototype.DefaultInterpolation=Ls;ni.prototype.InterpolantFactoryMethodLinear=void 0;ni.prototype.InterpolantFactoryMethodSmooth=void 0;var ka=class extends Qe{constructor(t,e,n,s){super(t,e,n,s)}};ka.prototype.ValueTypeName="color";var Ga=class extends Qe{constructor(t,e,n,s){super(t,e,n,s)}};Ga.prototype.ValueTypeName="number";var Va=class extends ei{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)An.slerpFlat(r,0,a,c-o,a,c,l);return r}},ar=class extends Qe{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Va(this.times,this.values,this.getValueSize(),t)}};ar.prototype.ValueTypeName="quaternion";ar.prototype.InterpolantFactoryMethodSmooth=void 0;var ii=class extends Qe{constructor(t,e,n){super(t,e,n)}};ii.prototype.ValueTypeName="string";ii.prototype.ValueBufferType=Array;ii.prototype.DefaultInterpolation=Ls;ii.prototype.InterpolantFactoryMethodLinear=void 0;ii.prototype.InterpolantFactoryMethodSmooth=void 0;var Ha=class extends Qe{constructor(t,e,n,s){super(t,e,n,s)}};Ha.prototype.ValueTypeName="vector";var Wa=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let f=c[d],_=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},du=new Wa,Xa=class{constructor(t){this.manager=t!==void 0?t:du,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Xa.DEFAULT_MATERIAL_NAME="__DEFAULT";var qa=class extends Pe{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Vt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}};var bl=new ce,gh=new P,_h=new P,Ya=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new at(512,512),this.mapType=qe,this.map=null,this.mapPass=null,this.matrix=new ce,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new $n,this._frameExtents=new at(1,1),this._viewportCount=1,this._viewports=[new pe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;gh.setFromMatrixPosition(t.matrixWorld),e.position.copy(gh),_h.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(_h),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){bl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(bl,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Ji||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(bl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},sa=new P,ra=new An,Mn=new P,or=class extends Pe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ce,this.projectionMatrix=new ce,this.projectionMatrixInverse=new ce,this.coordinateSystem=en,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(sa,ra,Mn),Mn.x===1&&Mn.y===1&&Mn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(sa,ra,Mn.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(sa,ra,Mn),Mn.x===1&&Mn.y===1&&Mn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(sa,ra,Mn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Zn=new P,xh=new at,vh=new at,Ie=class extends or{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=va*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Jo*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return va*2*Math.atan(Math.tan(Jo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Zn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Zn.x,Zn.y).multiplyScalar(-t/Zn.z),Zn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Zn.x,Zn.y).multiplyScalar(-t/Zn.z)}getViewSize(t,e){return this.getViewBounds(t,xh,vh),e.subVectors(vh,xh)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Jo*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Ll=class extends Ya{constructor(){super(new Ie(90,1,.5,500)),this.isPointLightShadow=!0}},si=class extends qa{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Ll}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Za=class extends or{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Xi=-90,qi=1,ls=class extends Pe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ie(Xi,qi,t,e);s.layers=this.layers,this.add(s);let r=new Ie(Xi,qi,t,e);r.layers=this.layers,this.add(r);let a=new Ie(Xi,qi,t,e);a.layers=this.layers,this.add(a);let o=new Ie(Xi,qi,t,e);o.layers=this.layers,this.add(o);let l=new Ie(Xi,qi,t,e);l.layers=this.layers,this.add(l);let c=new Ie(Xi,qi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===en)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ji)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),_=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let p=!1;t.isWebGLRenderer===!0?p=t.state.buffers.depth.getReversed():p=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=y,t.setRenderTarget(n,5,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(d,u,f),t.xr.enabled=_,n.texture.needsPMREMUpdate=!0}},Ja=class extends Ie{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var lc="\\[\\]\\.:\\/",hf=new RegExp("["+lc+"]","g"),cc="[^"+lc+"]",uf="[^"+lc.replace("\\.","")+"]",df=/((?:WC+[\/:])*)/.source.replace("WC",cc),ff=/(WCOD+)?/.source.replace("WCOD",uf),pf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",cc),mf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",cc),gf=new RegExp("^"+df+ff+pf+mf+"$"),_f=["material","materials","bones","map"],aa=["__proto__","constructor","prototype"],Dl=class{constructor(t,e,n){let s=n||ge.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ge=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(hf,"")}static parseTrackName(t){let e=gf.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);_f.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Gt("PropertyBinding: No target node found for track: "+this.path+".");return}if(aa.includes(n)||aa.includes(e.objectIndex)||aa.includes(s)||aa.includes(r)){kt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){kt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){kt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){kt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){kt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){kt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;kt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){kt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ge.Composite=Dl;ge.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ge.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ge.prototype.GetterByBindingType=[ge.prototype._getValue_direct,ge.prototype._getValue_array,ge.prototype._getValue_arrayElement,ge.prototype._getValue_toArray];ge.prototype.SetterByBindingTypeAndVersioning=[[ge.prototype._setValue_direct,ge.prototype._setValue_direct_setNeedsUpdate,ge.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_array,ge.prototype._setValue_array_setNeedsUpdate,ge.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_arrayElement,ge.prototype._setValue_arrayElement_setNeedsUpdate,ge.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_fromArray,ge.prototype._setValue_fromArray_setNeedsUpdate,ge.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var x_=new Float32Array(1);var Nl=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function hc(i,t,e,n){let s=xf(n);switch(e){case jl:return i*t;case eo:return i*t/s.components*s.byteLength;case no:return i*t/s.components*s.byteLength;case oi:return i*t*2/s.components*s.byteLength;case io:return i*t*2/s.components*s.byteLength;case tc:return i*t*3/s.components*s.byteLength;case xn:return i*t*4/s.components*s.byteLength;case so:return i*t*4/s.components*s.byteLength;case ur:case dr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case fr:case pr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ao:case lo:return Math.max(i,16)*Math.max(t,8)/4;case ro:case oo:return Math.max(i,8)*Math.max(t,8)/2;case co:case ho:case fo:case po:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case uo:case mr:case mo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case go:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case _o:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case xo:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case vo:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case yo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Mo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case So:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case bo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case To:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ao:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case wo:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Eo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Ro:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Co:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Po:case Io:case Lo:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Do:case No:return Math.ceil(i/4)*Math.ceil(t/4)*8;case gr:case Uo:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function xf(i){switch(i){case qe:case Jl:return{byteLength:1,components:1};case us:case $l:case _n:return{byteLength:2,components:1};case ja:case to:return{byteLength:2,components:4};case gn:case Qa:case je:return{byteLength:4,components:1};case Kl:case Ql:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Gt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Nu(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function yf(i){let t=new WeakMap;function e(l,c){let h=l.array,d=l.usage,u=h.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,h,d),l.onUploadCallback();let _;if(h instanceof Float32Array)_=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=i.HALF_FLOAT;else if(h instanceof Uint16Array)_=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=i.SHORT;else if(h instanceof Uint32Array)_=i.UNSIGNED_INT;else if(h instanceof Int32Array)_=i.INT;else if(h instanceof Int8Array)_=i.BYTE;else if(h instanceof Uint8Array)_=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){let d=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,d);else{u.sort(s);let f=0;for(let _=1;_<u.length;_++){let y=u[f],p=u[_];p.start<=y.start+y.count+1?y.count=Math.max(y.count,p.start+p.count-y.start):(++f,u[f]=p)}u.length=f+1;for(let _=0,y=u.length;_<y;_++){let p=u[_];i.bufferSubData(h,p.start*d.BYTES_PER_ELEMENT,d,p.start,p.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let d=t.get(l);(!d||d.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Mf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Sf=`#ifdef USE_ALPHAHASH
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
#endif`,bf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Tf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Af=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,wf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ef=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Rf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Cf=`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Pf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,If=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Lf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Df=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Nf=`#ifdef USE_IRIDESCENCE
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
#endif`,Uf=`#ifdef USE_BUMPMAP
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
#endif`,Ff=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Of=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Bf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,zf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,kf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Gf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Vf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Hf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Wf=`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,Xf=`vec3 transformedNormal = objectNormal;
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
#endif`,qf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Yf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Zf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Jf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$f="gl_FragColor = linearToOutputTexel( gl_FragColor );",Kf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Qf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,jf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,tp=`#ifdef USE_ENVMAP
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
#endif`,ep=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,np=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,ip=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,sp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,rp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ap=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,op=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,cp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,hp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,up=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,dp=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,fp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,pp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,mp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,gp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,_p=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,xp=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,vp=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,yp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Mp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Sp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,bp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Tp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ap=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,wp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ep=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Rp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Cp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Pp=`#if defined( USE_POINTS_UV )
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
#endif`,Ip=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Lp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Dp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Np=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Up=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fp=`#ifdef USE_MORPHTARGETS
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
#endif`,Op=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Bp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,zp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,kp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Hp=`#ifdef USE_NORMALMAP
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
#endif`,Wp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Xp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,qp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Yp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Zp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Jp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,$p=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Kp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Qp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,jp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,tm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,em=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,nm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,im=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,sm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,rm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,am=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,om=`#ifdef USE_SKINNING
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
#endif`,lm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cm=`#ifdef USE_SKINNING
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
#endif`,hm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,um=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,fm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,pm=`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,mm=`#ifdef USE_TRANSMISSION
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
#endif`,gm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,_m=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,xm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,vm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ym=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Mm=`uniform sampler2D t2D;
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
}`,Sm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,bm=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Tm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Am=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wm=`#include <common>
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
}`,Em=`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Rm=`#define DISTANCE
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
}`,Cm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Pm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Im=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lm=`uniform float scale;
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
}`,Dm=`uniform vec3 diffuse;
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
}`,Nm=`#include <common>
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
}`,Um=`uniform vec3 diffuse;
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
}`,Fm=`#define LAMBERT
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
}`,Om=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,Bm=`#define MATCAP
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
}`,zm=`#define MATCAP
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
}`,km=`#define NORMAL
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
}`,Gm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Vm=`#define PHONG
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
}`,Hm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,Wm=`#define STANDARD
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
}`,Xm=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,qm=`#define TOON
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
}`,Ym=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,Zm=`uniform float size;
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
}`,Jm=`uniform vec3 diffuse;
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
}`,$m=`#include <common>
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
}`,Km=`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,Qm=`uniform float rotation;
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
}`,jm=`uniform vec3 diffuse;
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
}`,Qt={alphahash_fragment:Mf,alphahash_pars_fragment:Sf,alphamap_fragment:bf,alphamap_pars_fragment:Tf,alphatest_fragment:Af,alphatest_pars_fragment:wf,aomap_fragment:Ef,aomap_pars_fragment:Rf,batching_pars_vertex:Cf,batching_vertex:Pf,begin_vertex:If,beginnormal_vertex:Lf,bsdfs:Df,iridescence_fragment:Nf,bumpmap_pars_fragment:Uf,clipping_planes_fragment:Ff,clipping_planes_pars_fragment:Of,clipping_planes_pars_vertex:Bf,clipping_planes_vertex:zf,color_fragment:kf,color_pars_fragment:Gf,color_pars_vertex:Vf,color_vertex:Hf,common:Wf,defaultnormal_vertex:Xf,displacementmap_pars_vertex:qf,displacementmap_vertex:Yf,emissivemap_fragment:Zf,emissivemap_pars_fragment:Jf,colorspace_fragment:$f,colorspace_pars_fragment:Kf,envmap_fragment:Qf,envmap_common_pars_fragment:jf,envmap_pars_fragment:tp,envmap_pars_vertex:ep,envmap_physical_pars_fragment:dp,envmap_vertex:np,fog_vertex:ip,fog_pars_vertex:sp,fog_fragment:rp,fog_pars_fragment:ap,gradientmap_pars_fragment:op,lightmap_pars_fragment:lp,lights_lambert_fragment:cp,lights_lambert_pars_fragment:hp,lights_pars_begin:up,lights_toon_fragment:fp,lights_toon_pars_fragment:pp,lights_phong_fragment:mp,lights_phong_pars_fragment:gp,lights_physical_fragment:_p,lights_physical_pars_fragment:xp,lights_fragment_begin:vp,lights_fragment_maps:yp,lights_fragment_end:Mp,lightprobes_pars_fragment:Sp,logdepthbuf_fragment:bp,logdepthbuf_pars_fragment:Tp,logdepthbuf_pars_vertex:Ap,logdepthbuf_vertex:wp,map_fragment:Ep,map_pars_fragment:Rp,map_particle_fragment:Cp,map_particle_pars_fragment:Pp,metalnessmap_fragment:Ip,metalnessmap_pars_fragment:Lp,morphinstance_vertex:Dp,morphcolor_vertex:Np,morphnormal_vertex:Up,morphtarget_pars_vertex:Fp,morphtarget_vertex:Op,normal_fragment_begin:Bp,normal_fragment_maps:zp,normal_pars_fragment:kp,normal_pars_vertex:Gp,normal_vertex:Vp,normalmap_pars_fragment:Hp,clearcoat_normal_fragment_begin:Wp,clearcoat_normal_fragment_maps:Xp,clearcoat_pars_fragment:qp,iridescence_pars_fragment:Yp,opaque_fragment:Zp,packing:Jp,premultiplied_alpha_fragment:$p,project_vertex:Kp,dithering_fragment:Qp,dithering_pars_fragment:jp,roughnessmap_fragment:tm,roughnessmap_pars_fragment:em,shadowmap_pars_fragment:nm,shadowmap_pars_vertex:im,shadowmap_vertex:sm,shadowmask_pars_fragment:rm,skinbase_vertex:am,skinning_pars_vertex:om,skinning_vertex:lm,skinnormal_vertex:cm,specularmap_fragment:hm,specularmap_pars_fragment:um,tonemapping_fragment:dm,tonemapping_pars_fragment:fm,transmission_fragment:pm,transmission_pars_fragment:mm,uv_pars_fragment:gm,uv_pars_vertex:_m,uv_vertex:xm,worldpos_vertex:vm,background_vert:ym,background_frag:Mm,backgroundCube_vert:Sm,backgroundCube_frag:bm,cube_vert:Tm,cube_frag:Am,depth_vert:wm,depth_frag:Em,distance_vert:Rm,distance_frag:Cm,equirect_vert:Pm,equirect_frag:Im,linedashed_vert:Lm,linedashed_frag:Dm,meshbasic_vert:Nm,meshbasic_frag:Um,meshlambert_vert:Fm,meshlambert_frag:Om,meshmatcap_vert:Bm,meshmatcap_frag:zm,meshnormal_vert:km,meshnormal_frag:Gm,meshphong_vert:Vm,meshphong_frag:Hm,meshphysical_vert:Wm,meshphysical_frag:Xm,meshtoon_vert:qm,meshtoon_frag:Ym,points_vert:Zm,points_frag:Jm,shadow_vert:$m,shadow_frag:Km,sprite_vert:Qm,sprite_frag:jm},yr=class extends $e{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Ws(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Xe(5,5,5),r=new Ke({name:"CubemapFromEquirect",uniforms:Ri(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ne,blending:Ti});r.uniforms.tEquirect.value=e;let a=new ne(s,r),o=e.minFilter;return e.minFilter===wi&&(e.minFilter=Ve),new ls(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},ko=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new ls(1,10,null),this._boxMesh=new ne(new Xe(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Vn||t.mapping===ai?(this._cubemapMaterial===null&&(this._cubemapMaterial=pu(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=fu(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=pu(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=fu(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Go(i,t,e){return new yr(i,{minFilter:wi,generateMipmaps:t,type:_n,colorSpace:xi,depthBuffer:e})}function ps(i,t,e){return new Ke({name:i,uniforms:t,vertexShader:Qt.cube_vert,fragmentShader:e,side:Ne,blending:Ti,depthTest:!1,depthWrite:!1})}function fu(i){return ps(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function pu(i){return ps(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var tg=256,mu=256,eg=512,fc=class{constructor(t){this._cubeMapGenerator=new ko(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Fo(6/r),16),tg),o=Math.min(2*a,mu),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Go(a,!1,!1),n.texture.minFilter=Ve);let d=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=ng());let u=this._blurMaterial.uniforms;return u.envMap.value=d.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(d.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Vn||t.mapping===ai?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Fo(s),mu),eg);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Go(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function ng(){return ps("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Tt={common:{diffuse:{value:new Vt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qt}},envmap:{envMap:{value:null},envMapRotation:{value:new qt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qt},normalScale:{value:new at(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Vt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Vt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0},uvTransform:{value:new qt}},sprite:{diffuse:{value:new Vt(16777215)},opacity:{value:1},center:{value:new at(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}}},Dn={basic:{uniforms:ze([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.fog]),vertexShader:Qt.meshbasic_vert,fragmentShader:Qt.meshbasic_frag},lambert:{uniforms:ze([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,Tt.lights,{emissive:{value:new Vt(0)},envMapIntensity:{value:1}}]),vertexShader:Qt.meshlambert_vert,fragmentShader:Qt.meshlambert_frag},phong:{uniforms:ze([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,Tt.lights,{emissive:{value:new Vt(0)},specular:{value:new Vt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qt.meshphong_vert,fragmentShader:Qt.meshphong_frag},standard:{uniforms:ze([Tt.common,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.roughnessmap,Tt.metalnessmap,Tt.fog,Tt.lights,{emissive:{value:new Vt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag},toon:{uniforms:ze([Tt.common,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.gradientmap,Tt.fog,Tt.lights,{emissive:{value:new Vt(0)}}]),vertexShader:Qt.meshtoon_vert,fragmentShader:Qt.meshtoon_frag},matcap:{uniforms:ze([Tt.common,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,{matcap:{value:null}}]),vertexShader:Qt.meshmatcap_vert,fragmentShader:Qt.meshmatcap_frag},points:{uniforms:ze([Tt.points,Tt.fog]),vertexShader:Qt.points_vert,fragmentShader:Qt.points_frag},dashed:{uniforms:ze([Tt.common,Tt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qt.linedashed_vert,fragmentShader:Qt.linedashed_frag},depth:{uniforms:ze([Tt.common,Tt.displacementmap]),vertexShader:Qt.depth_vert,fragmentShader:Qt.depth_frag},normal:{uniforms:ze([Tt.common,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,{opacity:{value:1}}]),vertexShader:Qt.meshnormal_vert,fragmentShader:Qt.meshnormal_frag},sprite:{uniforms:ze([Tt.sprite,Tt.fog]),vertexShader:Qt.sprite_vert,fragmentShader:Qt.sprite_frag},background:{uniforms:{uvTransform:{value:new qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qt.background_vert,fragmentShader:Qt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qt}},vertexShader:Qt.backgroundCube_vert,fragmentShader:Qt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qt.cube_vert,fragmentShader:Qt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qt.equirect_vert,fragmentShader:Qt.equirect_frag},distance:{uniforms:ze([Tt.common,Tt.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qt.distance_vert,fragmentShader:Qt.distance_frag},shadow:{uniforms:ze([Tt.lights,Tt.fog,{color:{value:new Vt(0)},opacity:{value:1}}]),vertexShader:Qt.shadow_vert,fragmentShader:Qt.shadow_frag}};Dn.physical={uniforms:ze([Dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qt},clearcoatNormalScale:{value:new at(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new qt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qt},sheen:{value:0},sheenColor:{value:new Vt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qt},transmissionSamplerSize:{value:new at},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qt},attenuationDistance:{value:0},attenuationColor:{value:new Vt(0)},specularColor:{value:new Vt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qt},anisotropyVector:{value:new at},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qt}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag};var Bo={r:0,b:0,g:0},ig=new ce,Uu=new qt;Uu.set(-1,0,0,0,1,0,0,0,1);function sg(i,t,e,n,s,r){let a=new Vt(0),o=s===!0?0:1,l,c,h=null,d=0,u=null,f=new WeakMap,_=null;function y(E){let b=E.isScene===!0?E.background:null;if(b&&b.isTexture){let m=b.mapping;(m===Vn||m===ai||m===cr||m===hr)&&E.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=p(E):b=t.get(b)}return b}function p(E){let b=E.background,m=f.get(E);m===void 0&&(m={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){m.texture.removeEventListener("dispose",m.onTextureDispose),m.texture=null,m.renderTarget.dispose(),m.renderTarget=null}},f.set(E,m));let S=E.backgroundBlurriness;if(m.texture!==b||m.version!==b.pmremVersion||m.blurriness!==S){let D=b.image;if(!(D&&(b.isCubeTexture===!0?D.length===6&&D.includes(void 0)===!1:D.height>0)))return null;_===null&&(_=new fc(i)),m.renderTarget=_.fromTexture(b,S,m.renderTarget),m.texture!==b&&(m.texture!==null&&m.texture.removeEventListener("dispose",m.onTextureDispose),b.addEventListener("dispose",m.onTextureDispose),m.texture=b),m.version=b.pmremVersion,m.blurriness=S}return m.renderTarget.texture}function g(E){let b=!1,m=y(E);m===null?w(a,o):m&&m.isColor&&(w(m,1),b=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?e.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function T(E,b){let m=y(b);m&&m.isCubeTexture?(c===void 0&&(c=new ne(new Xe(1,1,1),new Ke({name:"BackgroundCubeMaterial",uniforms:Ri(Dn.backgroundCube.uniforms),vertexShader:Dn.backgroundCube.vertexShader,fragmentShader:Dn.backgroundCube.fragmentShader,side:Ne,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,D,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=m,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(ig.makeRotationFromEuler(b.backgroundRotation)).transpose(),m.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Uu),c.material.toneMapped=ee.getTransfer(m.colorSpace)!==he,(h!==m||d!==m.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=m,d=m.version,u=i.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):m&&m.isTexture&&(l===void 0&&(l=new ne(new Si(2,2),new Ke({name:"BackgroundMaterial",uniforms:Ri(Dn.background.uniforms),vertexShader:Dn.background.vertexShader,fragmentShader:Dn.background.fragmentShader,side:ri,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=m,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=ee.getTransfer(m.colorSpace)!==he,m.matrixAutoUpdate===!0&&m.updateMatrix(),l.material.uniforms.uvTransform.value.copy(m.matrix),(h!==m||d!==m.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=m,d=m.version,u=i.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function w(E,b){E.getRGB(Bo,oc(i)),e.buffers.color.setClear(Bo.r,Bo.g,Bo.b,b,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return a},setClearColor:function(E,b=1){a.set(E),o=b,w(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(E){o=E,w(a,o)},render:g,addToRenderList:T,dispose:M}}function rg(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(U,z,N,B,V){let Z=!1,H=d(U,B,N,z);r!==H&&(r=H,c(r.object)),Z=f(U,B,N,V),Z&&_(U,B,N,V),V!==null&&t.update(V,i.ELEMENT_ARRAY_BUFFER),(Z||a)&&(a=!1,M(U,z,N,B),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return i.createVertexArray()}function c(U){return i.bindVertexArray(U)}function h(U){return i.deleteVertexArray(U)}function d(U,z,N,B){let V=B.wireframe===!0,Z=n[z.id];Z===void 0&&(Z={},n[z.id]=Z);let H=U.isInstancedMesh===!0?U.id:0,j=Z[H];j===void 0&&(j={},Z[H]=j);let F=j[N.id];F===void 0&&(F={},j[N.id]=F);let O=F[V];return O===void 0&&(O=u(l()),F[V]=O),O}function u(U){let z=[],N=[],B=[];for(let V=0;V<e;V++)z[V]=0,N[V]=0,B[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:z,enabledAttributes:N,attributeDivisors:B,object:U,attributes:{},index:null}}function f(U,z,N,B){let V=r.attributes,Z=z.attributes,H=0,j=N.getAttributes();for(let F in j)if(j[F].location>=0){let J=V[F],ot=Z[F];if(ot===void 0&&(F==="instanceMatrix"&&U.instanceMatrix&&(ot=U.instanceMatrix),F==="instanceColor"&&U.instanceColor&&(ot=U.instanceColor)),J===void 0||J.attribute!==ot||ot&&J.data!==ot.data)return!0;H++}return r.attributesNum!==H||r.index!==B}function _(U,z,N,B){let V={},Z=z.attributes,H=0,j=N.getAttributes();for(let F in j)if(j[F].location>=0){let J=Z[F];J===void 0&&(F==="instanceMatrix"&&U.instanceMatrix&&(J=U.instanceMatrix),F==="instanceColor"&&U.instanceColor&&(J=U.instanceColor));let ot={};ot.attribute=J,J&&J.data&&(ot.data=J.data),V[F]=ot,H++}r.attributes=V,r.attributesNum=H,r.index=B}function y(){let U=r.newAttributes;for(let z=0,N=U.length;z<N;z++)U[z]=0}function p(U){g(U,0)}function g(U,z){let N=r.newAttributes,B=r.enabledAttributes,V=r.attributeDivisors;N[U]=1,B[U]===0&&(i.enableVertexAttribArray(U),B[U]=1),V[U]!==z&&(i.vertexAttribDivisor(U,z),V[U]=z)}function T(){let U=r.newAttributes,z=r.enabledAttributes;for(let N=0,B=z.length;N<B;N++)z[N]!==U[N]&&(i.disableVertexAttribArray(N),z[N]=0)}function w(U,z,N,B,V,Z,H){H===!0?i.vertexAttribIPointer(U,z,N,V,Z):i.vertexAttribPointer(U,z,N,B,V,Z)}function M(U,z,N,B){y();let V=B.attributes,Z=N.getAttributes(),H=z.defaultAttributeValues;for(let j in Z){let F=Z[j];if(F.location>=0){let O=V[j];if(O===void 0&&(j==="instanceMatrix"&&U.instanceMatrix&&(O=U.instanceMatrix),j==="instanceColor"&&U.instanceColor&&(O=U.instanceColor)),O!==void 0){let J=O.normalized,ot=O.itemSize,It=t.get(O);if(It===void 0)continue;let Y=It.buffer,ct=It.type,Mt=It.bytesPerElement,Ct=ct===i.INT||ct===i.UNSIGNED_INT||O.gpuType===Qa;if(O.isInterleavedBufferAttribute){let lt=O.data,Et=lt.isInterleavedBuffer===!0?lt.stride:lt.itemSize,Jt=O.offset;if(lt.isInstancedInterleavedBuffer||lt.isInstancedBufferAttribute){for(let Pt=0;Pt<F.locationSize;Pt++)g(F.location+Pt,lt.meshPerAttribute);U.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=lt.meshPerAttribute*lt.count)}else for(let Pt=0;Pt<F.locationSize;Pt++)p(F.location+Pt);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let Pt=0;Pt<F.locationSize;Pt++)w(F.location+Pt,ot/F.locationSize,ct,J,Et*Mt,(Jt+ot/F.locationSize*Pt)*Mt,Ct)}else{if(O.isInstancedBufferAttribute){for(let lt=0;lt<F.locationSize;lt++)g(F.location+lt,O.meshPerAttribute);U.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=O.meshPerAttribute*O.count)}else for(let lt=0;lt<F.locationSize;lt++)p(F.location+lt);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let lt=0;lt<F.locationSize;lt++)w(F.location+lt,ot/F.locationSize,ct,J,ot*Mt,ot/F.locationSize*lt*Mt,Ct)}}else if(H!==void 0){let J=H[j];if(J!==void 0)switch(J.length){case 2:i.vertexAttrib2fv(F.location,J);break;case 3:i.vertexAttrib3fv(F.location,J);break;case 4:i.vertexAttrib4fv(F.location,J);break;default:i.vertexAttrib1fv(F.location,J)}}}}T()}function E(){D();for(let U in n){let z=n[U];for(let N in z){let B=z[N];for(let V in B){let Z=B[V];for(let H in Z)h(Z[H].object),delete Z[H];delete B[V]}}delete n[U]}}function b(U){if(n[U.id]===void 0)return;let z=n[U.id];for(let N in z){let B=z[N];for(let V in B){let Z=B[V];for(let H in Z)h(Z[H].object),delete Z[H];delete B[V]}}delete n[U.id]}function m(U){for(let z in n){let N=n[z];for(let B in N){let V=N[B];if(V[U.id]===void 0)continue;let Z=V[U.id];for(let H in Z)h(Z[H].object),delete Z[H];delete V[U.id]}}}function S(U){for(let z in n){let N=n[z],B=U.isInstancedMesh===!0?U.id:0,V=N[B];if(V!==void 0){for(let Z in V){let H=V[Z];for(let j in H)h(H[j].object),delete H[j];delete V[Z]}delete N[B],Object.keys(N).length===0&&delete n[z]}}}function D(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:D,resetDefaultState:R,dispose:E,releaseStatesOfGeometry:b,releaseStatesOfObject:S,releaseStatesOfProgram:m,initAttributes:y,enableAttribute:p,disableUnusedAttributes:T}}function ag(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let f=0;f<h;f++)u+=c[f];e.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function og(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let m=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(m){return!(m!==xn&&n.convert(m)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(m){let S=m===_n&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(m!==qe&&m!==je&&!S&&n.convert(m)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(m){if(m==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Gt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&Gt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&Gt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),T=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),w=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:_,maxTextureSize:y,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:T,maxVaryings:w,maxFragmentUniforms:M,maxSamples:E,samples:b}}function lg(i){let t=this,e=null,n=0,s=!1,r=!1,a=new pn,o=new qt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||n!==0||s;return s=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,f){let _=d.clippingPlanes,y=d.clipIntersection,p=d.clipShadows,g=i.get(d);if(!s||_===null||_.length===0||r&&!p)r?h(null):c();else{let T=r?0:n,w=T*4,M=g.clippingState||null;l.value=M,M=h(_,u,w,f);for(let E=0;E!==w;++E)M[E]=e[E];g.clippingState=M,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=T}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,f,_){let y=d!==null?d.length:0,p=null;if(y!==0){if(p=l.value,_!==!0||p===null){let g=f+y*4,T=u.matrixWorldInverse;o.getNormalMatrix(T),(p===null||p.length<g)&&(p=new Float32Array(g));for(let w=0,M=f;w!==y;++w,M+=4)a.copy(d[w]).applyMatrix4(T,o),a.normal.toArray(p,M),p[M+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,p}}var gu=256,cg=3,hg=20,Fu=256,Ou=16,ug=3,dg=new P,fg=new Vt,fs=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new ko(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=dg}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,f=l.autoClearDepth,_=l.autoClearStencil,y=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(t.background=l.getClearColor(fg));let p=new ls(n,s,h);return p.position.copy(o),p.update(l,t),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=f,l.autoClearStencil=_,t.background=y,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(gu,Fo(t))}_fromTexture(t,e){t.mapping===Vn||t.mapping===ai?this._setSize(t.image.length===0?gu:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Go(t,!1,!1),n=Math.log2(t)-cg;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Go(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=pg(),this._integrationMaterial=mg());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Ou);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-ug)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(Fu*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=gg());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function pg(){return ps("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Fu}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function mg(){return ps("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ou}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function gg(){return ps("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${hg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function _g(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,f=!1){return u==null?null:f?a(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===cr||f===hr)if(t.has(u)){let _=t.get(u).texture;return o(_,u.mapping)}else{let _=u.image;if(_&&_.height>0){let y=new yr(_.height);return y.fromEquirectangularTexture(i,u),t.set(u,y),u.addEventListener("dispose",c),o(y.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,_=f===cr||f===hr,y=f===Vn||f===ai;if(_||y){let p=e.get(u),g=p!==void 0?p.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new fs(i)),p=_?n.fromEquirectangular(u,p):n.fromCubemap(u,p),p.texture.pmremVersion=u.pmremVersion,e.set(u,p),p.texture;if(p!==void 0)return p.texture;{let T=u.image;return _&&T&&T.height>0||y&&T&&l(T)?(n===null&&(n=new fs(i)),p=_?n.fromEquirectangular(u):n.fromCubemap(u),p.texture.pmremVersion=u.pmremVersion,e.set(u,p),u.addEventListener("dispose",h),p.texture):null}}}return u}function o(u,f){return f===cr?u.mapping=Vn:f===hr&&(u.mapping=ai),u}function l(u){let f=0,_=6;for(let y=0;y<_;y++)u[y]!==void 0&&f++;return f===_}function c(u){let f=u.target;f.removeEventListener("dispose",c);let _=t.get(f);_!==void 0&&(t.delete(f),_.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let _=e.get(f);_!==void 0&&(e.delete(f),_.dispose())}function d(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function xg(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&nn("WebGLRenderer: "+n+" extension not supported."),s}}}function vg(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function o(_){l(_.target)}function l(_){_.index!==null&&t.remove(_.index);for(let p in _.attributes)t.remove(_.attributes[p]);_.removeEventListener("dispose",o),delete s[_.id],a.unregister(_);let y=r.get(_);y&&(t.remove(y),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,e.memory.geometries--}function c(_,y){return s[y.id]!==void 0||(y.addEventListener("dispose",o),s[y.id]=new WeakRef(y),a.register(y,y.id,y),e.memory.geometries++),y}function h(_){let y=_.attributes;for(let p in y)t.update(y[p],i.ARRAY_BUFFER)}function d(_){let y=_.index,p=_.attributes.position,g=0;if(p===void 0)return;let T=y!==null?y.count:p.count-1,w=p.count>=65535?zs:Bs,M=new w(Math.ceil(T/3)*6,1),E=M.array;if(y!==null){let m=y.array;g=y.version;for(let S=0,D=0;S<T;S+=3){let R=m[S+0],U=m[S+1],z=m[S+2];E[D++]=R,E[D++]=U,E[D++]=U,E[D++]=z,E[D++]=z,E[D++]=R}}else{g=p.version;for(let m=0,S=0;m<T;m+=3){let D=m+0,R=m+1,U=m+2;E[S++]=D,E[S++]=R,E[S++]=R,E[S++]=U,E[S++]=U,E[S++]=D}}M.version=g;let b=r.get(_);b&&t.remove(b),r.set(_,M)}function u(_){let y=r.get(_);if(y){let p=_.index;p!==null&&y.version<p.version&&d(_)}else d(_);return r.get(_)}function f(){for(let _ in s){let y=s[_].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:u,dispose:f}}function yg(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,u){i.drawElements(n,u,r,d*a),e.update(u,n,1)}function c(d,u,f){f!==0&&(i.drawElementsInstanced(n,u,r,d*a,f),e.update(u,n,f))}function h(d,u,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,f);let y=0;for(let p=0;p<f;p++)y+=u[p];e.update(y,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Mg(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:kt("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Sg(i,t,e){let n=new WeakMap,s=new pe;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==d){let D=function(){m.dispose(),n.delete(o),o.removeEventListener("dispose",D)};u!==void 0&&u.texture.dispose();let f=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],T=o.morphAttributes.color||[],w=0;f===!0&&(w=1),_===!0&&(w=2),y===!0&&(w=3);let M=o.attributes.position.count*w,E=1;M>t.maxTextureSize&&(E=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let b=new Float32Array(M*E*4*d),m=new Fs(b,M,E,d);m.type=je,m.needsUpdate=!0;let S=w*4;for(let R=0;R<d;R++){let U=p[R],z=g[R],N=T[R],B=M*E*4*R;for(let V=0;V<U.count;V++){let Z=V*S;f===!0&&(s.fromBufferAttribute(U,V),b[B+Z+0]=s.x,b[B+Z+1]=s.y,b[B+Z+2]=s.z,b[B+Z+3]=0),_===!0&&(s.fromBufferAttribute(z,V),b[B+Z+4]=s.x,b[B+Z+5]=s.y,b[B+Z+6]=s.z,b[B+Z+7]=0),y===!0&&(s.fromBufferAttribute(N,V),b[B+Z+8]=s.x,b[B+Z+9]=s.y,b[B+Z+10]=s.z,b[B+Z+11]=N.itemSize===4?s.w:1)}}u={count:d,texture:m,size:new at(M,E)},n.set(o,u),o.addEventListener("dispose",D)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let _=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function bg(i,t,e,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,d=c.geometry,u=t.get(c,d);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var Tg={[kl]:"LINEAR_TONE_MAPPING",[Gl]:"REINHARD_TONE_MAPPING",[Vl]:"CINEON_TONE_MAPPING",[Hl]:"ACES_FILMIC_TONE_MAPPING",[Xl]:"AGX_TONE_MAPPING",[ql]:"NEUTRAL_TONE_MAPPING",[Wl]:"CUSTOM_TONE_MAPPING"};function Ag(i,t,e,n,s,r){let a=new $e(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new ve;h.setAttribute("position",new ae([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ae([0,2,0,0,2,0],2));let d=new Da({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new ne(h,d),f=new Za(-1,1,1,-1,0,1),_=null,y=null,p=!1,g,T=null,w=[],M=!1,E=performance.now();this.setSize=function(b,m){a.setSize(b,m),o!==null&&o.setSize(b,m),l!==null&&l.setSize(b,m);for(let S=0;S<w.length;S++){let D=w[S];D.setSize&&D.setSize(b,m)}},this.setEffects=function(b){w=b,M=w.length>0&&w[0].isRenderPass===!0;let m=a.width,S=a.height;w.length>0&&o===null&&(o=new $e(m,S,{type:_n,depthBuffer:!1,stencilBuffer:!1}),l=new $e(m,S,{type:_n,depthBuffer:!1,stencilBuffer:!1}));let D=s===!0&&w.some(R=>R.needsDepthTexture===!0);D!==(a.depthTexture!==null)&&(D===!0&&c===null&&(c=new Gn(m,S),r===!0&&(c.format=In,c.type=Ei)),a.dispose(),a.depthTexture=D?c:null,a.resolveDepthBuffer=D,a.storeMultisampledDepthBuffer=D);for(let R=0;R<w.length;R++){let U=w[R];U.setSize&&U.setSize(m,S),D&&U.needsDepthTexture===!0&&U.setDepthTexture&&U.setDepthTexture(c)}},this.begin=function(b,m){if(p||b.toneMapping===Pn&&w.length===0)return!1;if(T=m,m!==null){let S=m.width,D=m.height;(a.width!==S||a.height!==D)&&this.setSize(S,D)}return M===!1&&b.setRenderTarget(a),g=b.toneMapping,b.toneMapping=Pn,!0},this.hasRenderPass=function(){return M},this.end=function(b){b.toneMapping=g,p=!0;let m=performance.now(),S=(m-E)/1e3;E=m;let D=a,R=o;for(let U=0;U<w.length;U++){let z=w[U];z.enabled!==!1&&(z.render(b,R,D,S),z.needsSwap!==!1&&(D=R,R=R===o?l:o))}if(_!==b.outputColorSpace||y!==b.toneMapping){_=b.outputColorSpace,y=b.toneMapping,d.defines={},ee.getTransfer(_)===he&&(d.defines.SRGB_TRANSFER="");let U=Tg[y];U&&(d.defines[U]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=D.texture,b.setRenderTarget(T),b.render(u,f),T=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var Bu=new De,zu=new Gn(1,1),ku=new qs(1),Gu=new Fs,Vu=new Sa,Hu=new Ws,_u=[],xu=[],vu=new Float32Array(16),yu=new Float32Array(9),Mu=new Float32Array(4);function ms(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=_u[s];if(r===void 0&&(r=new Float32Array(s),_u[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Ee(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Re(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ho(i,t){let e=xu[t];e===void 0&&(e=new Int32Array(t),xu[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function wg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Eg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;i.uniform2fv(this.addr,t),Re(e,t)}}function Rg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ee(e,t))return;i.uniform3fv(this.addr,t),Re(e,t)}}function Cg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;i.uniform4fv(this.addr,t),Re(e,t)}}function Pg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ee(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Re(e,t)}else{if(Ee(e,n))return;Mu.set(n),i.uniformMatrix2fv(this.addr,!1,Mu),Re(e,n)}}function Ig(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ee(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Re(e,t)}else{if(Ee(e,n))return;yu.set(n),i.uniformMatrix3fv(this.addr,!1,yu),Re(e,n)}}function Lg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ee(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Re(e,t)}else{if(Ee(e,n))return;vu.set(n),i.uniformMatrix4fv(this.addr,!1,vu),Re(e,n)}}function Dg(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Ng(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;i.uniform2iv(this.addr,t),Re(e,t)}}function Ug(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ee(e,t))return;i.uniform3iv(this.addr,t),Re(e,t)}}function Fg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;i.uniform4iv(this.addr,t),Re(e,t)}}function Og(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Bg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;i.uniform2uiv(this.addr,t),Re(e,t)}}function zg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ee(e,t))return;i.uniform3uiv(this.addr,t),Re(e,t)}}function kg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;i.uniform4uiv(this.addr,t),Re(e,t)}}function Wo(i){return i.version===0&&(i.compareFunction=ic,i.needsUpdate=!0),i}function Gg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Wo(zu):r=Bu,e.setTexture2D(t||r,s)}function Vg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Vu,s)}function Hg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Wo(ku):r=Hu,e.setTextureCube(t||r,s)}function Wg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Gu,s)}function Xg(i){switch(i){case 5126:return wg;case 35664:return Eg;case 35665:return Rg;case 35666:return Cg;case 35674:return Pg;case 35675:return Ig;case 35676:return Lg;case 5124:case 35670:return Dg;case 35667:case 35671:return Ng;case 35668:case 35672:return Ug;case 35669:case 35673:return Fg;case 5125:return Og;case 36294:return Bg;case 36295:return zg;case 36296:return kg;case 35678:case 36198:case 36298:case 36306:case 35682:return Gg;case 35679:case 36299:case 36307:return Vg;case 35680:case 36300:case 36308:case 36293:return Hg;case 36289:case 36303:case 36311:case 36292:return Wg}}function qg(i,t){i.uniform1fv(this.addr,t)}function Yg(i,t){let e=ms(t,this.size,2);i.uniform2fv(this.addr,e)}function Zg(i,t){let e=ms(t,this.size,3);i.uniform3fv(this.addr,e)}function Jg(i,t){let e=ms(t,this.size,4);i.uniform4fv(this.addr,e)}function $g(i,t){let e=ms(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Kg(i,t){let e=ms(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Qg(i,t){let e=ms(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function jg(i,t){i.uniform1iv(this.addr,t)}function t0(i,t){i.uniform2iv(this.addr,t)}function e0(i,t){i.uniform3iv(this.addr,t)}function n0(i,t){i.uniform4iv(this.addr,t)}function i0(i,t){i.uniform1uiv(this.addr,t)}function s0(i,t){i.uniform2uiv(this.addr,t)}function r0(i,t){i.uniform3uiv(this.addr,t)}function a0(i,t){i.uniform4uiv(this.addr,t)}function o0(i,t,e){let n=this.cache,s=t.length,r=Ho(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Wo(zu):a=Bu;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function l0(i,t,e){let n=this.cache,s=t.length,r=Ho(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Vu,r[a])}function c0(i,t,e){let n=this.cache,s=t.length,r=Ho(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Wo(ku):a=Hu;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function h0(i,t,e){let n=this.cache,s=t.length,r=Ho(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Gu,r[a])}function u0(i){switch(i){case 5126:return qg;case 35664:return Yg;case 35665:return Zg;case 35666:return Jg;case 35674:return $g;case 35675:return Kg;case 35676:return Qg;case 5124:case 35670:return jg;case 35667:case 35671:return t0;case 35668:case 35672:return e0;case 35669:case 35673:return n0;case 5125:return i0;case 36294:return s0;case 36295:return r0;case 36296:return a0;case 35678:case 36198:case 36298:case 36306:case 35682:return o0;case 35679:case 36299:case 36307:return l0;case 35680:case 36300:case 36308:case 36293:return c0;case 36289:case 36303:case 36311:case 36292:return h0}}var pc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Xg(e.type)}},mc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=u0(e.type)}},gc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},uc=/(\w+)(\])?(\[|\.)?/g;function Su(i,t){i.seq.push(t),i.map[t.id]=t}function d0(i,t,e){let n=i.name,s=n.length;for(uc.lastIndex=0;;){let r=uc.exec(n),a=uc.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Su(e,c===void 0?new pc(o,i,t):new mc(o,i,t));break}else{let d=e.map[o];d===void 0&&(d=new gc(o),Su(e,d)),e=d}}}var ds=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);d0(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function bu(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var f0=37297,p0=0;function m0(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Tu=new qt;function g0(i){ee._getMatrix(Tu,ee.workingColorSpace,i);let t=`mat3( ${Tu.elements.map(e=>e.toFixed(4))} )`;switch(ee.getTransfer(i)){case Ds:return[t,"LinearTransferOETF"];case he:return[t,"sRGBTransferOETF"];default:return Gt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Au(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+m0(i.getShaderSource(t),o)}else return r}function _0(i,t){let e=g0(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var x0={[kl]:"Linear",[Gl]:"Reinhard",[Vl]:"Cineon",[Hl]:"ACESFilmic",[Xl]:"AgX",[ql]:"Neutral",[Wl]:"Custom"};function v0(i,t){let e=x0[t];return e===void 0?(Gt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var zo=new P;function y0(){ee.getLuminanceCoefficients(zo);let i=zo.x.toFixed(4),t=zo.y.toFixed(4),e=zo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function M0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(vr).join(`
`)}function S0(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function b0(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function vr(i){return i!==""}function wu(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Eu(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var T0=/^[ \t]*#include +<([\w\d./]+)>/gm;function _c(i){return i.replace(T0,A0)}function A0(i,t){let e=Qt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return _c(e)}var w0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ru(i){return i.replace(w0,E0)}function E0(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Cu(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}var R0={[lr]:"SHADOWMAP_TYPE_PCF",[cs]:"SHADOWMAP_TYPE_VSM"};function C0(i){return R0[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var P0={[ai]:"ENVMAP_MODE_REFRACTION"};function I0(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":P0[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var L0={[$a]:"ENVMAP_BLENDING_MULTIPLY",[Gh]:"ENVMAP_BLENDING_MIX",[Vh]:"ENVMAP_BLENDING_ADD"};function D0(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":L0[i.combine]||"ENVMAP_BLENDING_NONE"}function N0(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=C0(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=I0(e),d=D0(e),u=M0(e),f=S0(r),_=s.createProgram(),y,p,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(vr).join(`
`),y.length>0&&(y+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(vr).join(`
`),p.length>0&&(p+=`
`)):(y=[Cu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(vr).join(`
`),p=[Cu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Pn?"#define TONE_MAPPING":"",e.toneMapping!==Pn?Qt.tonemapping_pars_fragment:"",e.toneMapping!==Pn?v0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Qt.colorspace_pars_fragment,_0("linearToOutputTexel",e.outputColorSpace),y0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(vr).join(`
`)),a=_c(a),a=wu(a,e),a=Eu(a,e),o=_c(o),o=wu(o,e),o=Eu(o,e),a=Ru(a),o=Ru(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,y=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,p=["#define varying in",e.glslVersion===rc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===rc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let T=g+y+a,w=g+p+o,M=bu(s,s.VERTEX_SHADER,T),E=bu(s,s.FRAGMENT_SHADER,w);s.attachShader(_,M),s.attachShader(_,E),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function b(R){if(i.debug.checkShaderErrors){let U=s.getProgramInfoLog(_)||"",z=s.getShaderInfoLog(M)||"",N=s.getShaderInfoLog(E)||"",B=U.trim(),V=z.trim(),Z=N.trim(),H=!0,j=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,M,E);else{let F=Au(s,M,"vertex"),O=Au(s,E,"fragment");kt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+B+`
`+F+`
`+O)}else B!==""?Gt("WebGLProgram: Program Info Log:",B):(V===""||Z==="")&&(j=!1);j&&(R.diagnostics={runnable:H,programLog:B,vertexShader:{log:V,prefix:y},fragmentShader:{log:Z,prefix:p}})}s.deleteShader(M),s.deleteShader(E),m=new ds(s,_),S=b0(s,_)}let m;this.getUniforms=function(){return m===void 0&&b(this),m};let S;this.getAttributes=function(){return S===void 0&&b(this),S};let D=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=s.getProgramParameter(_,f0)),D},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=p0++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=M,this.fragmentShader=E,this}var U0=0,xc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new vc(t),e.set(t,n)),n}},vc=class{constructor(t){this.id=U0++,this.code=t,this.usedTimes=0}};function F0(i){return i===oi||i===mr||i===gr}function O0(i,t,e,n,s,r){let a=new Os,o=new xc,l=new Set,c=[],h=new Map,d=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(m){return l.add(m),m===0?"uv":`uv${m}`}function _(m,S,D,R,U,z){let N=R.fog,B=U.geometry,V=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?R.environment:null,Z=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,H=t.get(m.envMap||V,Z),j=u[m.type],F=n.precision;m.precision!==null&&(F=n.getMaxPrecision(m.precision),F!==m.precision&&Gt("WebGLProgram.getParameters:",m.precision,"not supported, using",F,"instead."));let O=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,J=O!==void 0?O.length:0,ot=0;B.morphAttributes.position!==void 0&&(ot=1),B.morphAttributes.normal!==void 0&&(ot=2),B.morphAttributes.color!==void 0&&(ot=3);let It,Y,ct,Mt;if(j){let bt=Dn[j];It=bt.vertexShader,Y=bt.fragmentShader}else{It=m.vertexShader,Y=m.fragmentShader;let bt=o.getVertexShaderStage(m),$t=o.getFragmentShaderStage(m);o.update(m,bt,$t),ct=bt.id,Mt=$t.id}let Ct=i.getRenderTarget(),lt=i.state.buffers.depth.getReversed(),Et=U.isInstancedMesh===!0,Jt=U.isBatchedMesh===!0,Pt=!!m.map,yt=!!m.matcap,Dt=!!H,X=Dt&&H.isPMREMTexture===!0,nt=!!m.aoMap,et=!!m.lightMap,xt=!!m.bumpMap&&m.wireframe===!1,ut=!!m.normalMap,Rt=!!m.displacementMap,wt=!!m.emissiveMap,Yt=!!m.metalnessMap,ie=!!m.roughnessMap,oe=m.anisotropy>0,L=m.clearcoat>0,be=m.diffuseRoughness>0,jt=m.dispersion>0,ue=m.retroreflectivity>0,dt=m.iridescence>0,ye=m.sheen>0,zt=m.transmission>0,Xt=oe&&!!m.anisotropyMap,A=L&&!!m.clearcoatMap,x=L&&!!m.clearcoatNormalMap,k=L&&!!m.clearcoatRoughnessMap,it=be&&!!m.diffuseRoughnessMap,tt=dt&&!!m.iridescenceMap,ft=dt&&!!m.iridescenceThicknessMap,mt=ye&&!!m.sheenColorMap,K=ye&&!!m.sheenRoughnessMap,Q=!!m.specularMap,pt=!!m.specularColorMap,Lt=!!m.specularIntensityMap,C=zt&&!!m.transmissionMap,$=zt&&!!m.thicknessMap,st=!!m.gradientMap,ht=!!m.alphaMap,vt=m.alphaTest>0,St=!!m.alphaHash,Ht=!!m.extensions,rt=Pn;m.toneMapped&&(Ct===null||Ct.isXRRenderTarget===!0)&&(rt=i.toneMapping);let Zt=X?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,Ot={shaderID:j,shaderType:m.type,shaderName:m.name,vertexShader:It,fragmentShader:Y,defines:m.defines,customVertexShaderID:ct,customFragmentShaderID:Mt,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:F,batching:Jt,batchingColor:Jt&&U._colorsTexture!==null,instancing:Et,instancingColor:Et&&U.instanceColor!==null,instancingMorph:Et&&U.morphTexture!==null,outputColorSpace:Ct===null?i.outputColorSpace:Ct.isXRRenderTarget===!0?Ct.texture.colorSpace:ee.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:Pt,matcap:yt,envMap:Dt,envMapMode:Dt&&H.mapping,envMapPMREM:X,envMapMaxLod:X?Zt.length-1:null,envMapSize:X?Zt[0].width:null,aoMap:nt,lightMap:et,bumpMap:xt,normalMap:ut,displacementMap:Rt,emissiveMap:wt,normalMapObjectSpace:ut&&m.normalMapType===Xh,normalMapTangentSpace:ut&&m.normalMapType===_r,packedNormalMap:ut&&m.normalMapType===_r&&F0(m.normalMap.format),metalnessMap:Yt,roughnessMap:ie,anisotropy:oe,anisotropyMap:Xt,clearcoat:L,clearcoatMap:A,clearcoatNormalMap:x,clearcoatRoughnessMap:k,diffuseRoughness:be,diffuseRoughnessMap:it,dispersion:jt,retroreflection:ue,iridescence:dt,iridescenceMap:tt,iridescenceThicknessMap:ft,sheen:ye,sheenColorMap:mt,sheenRoughnessMap:K,specularMap:Q,specularColorMap:pt,specularIntensityMap:Lt,transmission:zt,transmissionMap:C,thicknessMap:$,gradientMap:st,opaque:m.transparent===!1&&m.blending===hs&&m.alphaToCoverage===!1,alphaMap:ht,alphaTest:vt,alphaHash:St,combine:m.combine,mapUv:Pt&&f(m.map.channel),aoMapUv:nt&&f(m.aoMap.channel),lightMapUv:et&&f(m.lightMap.channel),bumpMapUv:xt&&f(m.bumpMap.channel),normalMapUv:ut&&f(m.normalMap.channel),displacementMapUv:Rt&&f(m.displacementMap.channel),emissiveMapUv:wt&&f(m.emissiveMap.channel),metalnessMapUv:Yt&&f(m.metalnessMap.channel),roughnessMapUv:ie&&f(m.roughnessMap.channel),anisotropyMapUv:Xt&&f(m.anisotropyMap.channel),clearcoatMapUv:A&&f(m.clearcoatMap.channel),clearcoatNormalMapUv:x&&f(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:k&&f(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:it&&f(m.diffuseRoughnessMap.channel),iridescenceMapUv:tt&&f(m.iridescenceMap.channel),iridescenceThicknessMapUv:ft&&f(m.iridescenceThicknessMap.channel),sheenColorMapUv:mt&&f(m.sheenColorMap.channel),sheenRoughnessMapUv:K&&f(m.sheenRoughnessMap.channel),specularMapUv:Q&&f(m.specularMap.channel),specularColorMapUv:pt&&f(m.specularColorMap.channel),specularIntensityMapUv:Lt&&f(m.specularIntensityMap.channel),transmissionMapUv:C&&f(m.transmissionMap.channel),thicknessMapUv:$&&f(m.thicknessMap.channel),alphaMapUv:ht&&f(m.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(ut||oe),vertexNormals:!!B.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!B.attributes.uv&&(Pt||ht),fog:!!N,useFog:m.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||B.attributes.normal===void 0&&ut===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:lt,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:B.attributes.position!==void 0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:J,morphTextureStride:ot,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:z.filter(bt=>bt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:rt,decodeVideoTexture:Pt&&m.map.isVideoTexture===!0&&ee.getTransfer(m.map.colorSpace)===he,decodeVideoTextureEmissive:wt&&m.emissiveMap.isVideoTexture===!0&&ee.getTransfer(m.emissiveMap.colorSpace)===he,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===an,flipSided:m.side===Ne,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:Ht&&m.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&m.extensions.multiDraw===!0||Jt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return Ot.vertexUv1s=l.has(1),Ot.vertexUv2s=l.has(2),Ot.vertexUv3s=l.has(3),l.clear(),Ot}function y(m){let S=[];if(m.shaderID?S.push(m.shaderID):(S.push(m.customVertexShaderID),S.push(m.customFragmentShaderID)),m.defines!==void 0)for(let D in m.defines)S.push(D),S.push(m.defines[D]);return m.isRawShaderMaterial===!1&&(p(S,m),g(S,m)),S.push(m.customProgramCacheKey),S.join()}function p(m,S){m.push(S.precision),m.push(S.outputColorSpace),m.push(S.envMapMode),m.push(S.envMapPMREM),m.push(S.envMapMaxLod),m.push(S.envMapSize),m.push(S.mapUv),m.push(S.alphaMapUv),m.push(S.lightMapUv),m.push(S.aoMapUv),m.push(S.bumpMapUv),m.push(S.normalMapUv),m.push(S.displacementMapUv),m.push(S.emissiveMapUv),m.push(S.metalnessMapUv),m.push(S.roughnessMapUv),m.push(S.anisotropyMapUv),m.push(S.clearcoatMapUv),m.push(S.clearcoatNormalMapUv),m.push(S.clearcoatRoughnessMapUv),m.push(S.diffuseRoughnessMapUv),m.push(S.iridescenceMapUv),m.push(S.iridescenceThicknessMapUv),m.push(S.sheenColorMapUv),m.push(S.sheenRoughnessMapUv),m.push(S.specularMapUv),m.push(S.specularColorMapUv),m.push(S.specularIntensityMapUv),m.push(S.transmissionMapUv),m.push(S.thicknessMapUv),m.push(S.combine),m.push(S.fogExp2),m.push(S.sizeAttenuation),m.push(S.morphTargetsCount),m.push(S.numSunLights),m.push(S.numDirLights),m.push(S.numPointLights),m.push(S.numSpotLights),m.push(S.numSpotLightMaps),m.push(S.numHemiLights),m.push(S.numRectAreaLights),m.push(S.numSunLightShadows),m.push(S.numDirLightShadows),m.push(S.numPointLightShadows),m.push(S.numSpotLightShadows),m.push(S.numSpotLightShadowsWithMaps),m.push(S.numLightProbeGrids),m.push(S.shadowMapType),m.push(S.toneMapping),m.push(S.numClippingPlanes),m.push(S.numClipIntersection),m.push(S.depthPacking)}function g(m,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function T(m){let S=u[m.type],D;if(S){let R=Dn[S];D=hu.clone(R.uniforms)}else D=m.uniforms;return D}function w(m,S){let D=h.get(S);return D!==void 0?++D.usedTimes:(D=new N0(i,S,m,s),c.push(D),h.set(S,D)),D}function M(m){if(--m.usedTimes===0){let S=c.indexOf(m);c[S]=c[c.length-1],c.pop(),h.delete(m.cacheKey),m.destroy()}}function E(m){o.remove(m)}function b(){o.dispose()}return{getParameters:_,getProgramCacheKey:y,getUniforms:T,acquireProgram:w,releaseProgram:M,releaseShaderCache:E,programs:c,dispose:b}}function B0(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function z0(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Pu(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Iu(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function o(u,f,_,y,p,g){let T=i[t];return T===void 0?(T={id:u.id,object:u,geometry:f,material:_,materialVariant:a(u),groupOrder:y,renderOrder:u.renderOrder,z:p,group:g},i[t]=T):(T.id=u.id,T.object=u,T.geometry=f,T.material=_,T.materialVariant=a(u),T.groupOrder=y,T.renderOrder=u.renderOrder,T.z=p,T.group=g),t++,T}function l(u,f,_,y,p,g,T){T.reversedDepth===!0&&(p=-p);let w=o(u,f,_,y,p,g);_.transmission>0?n.push(w):_.transparent===!0?s.push(w):e.push(w)}function c(u,f,_,y,p,g){let T=o(u,f,_,y,p,g);_.transmission>0?n.unshift(T):_.transparent===!0?s.unshift(T):e.unshift(T)}function h(u,f){e.length>1&&e.sort(u||z0),n.length>1&&n.sort(f||Pu),s.length>1&&s.sort(f||Pu)}function d(){for(let u=t,f=i.length;u<f;u++){let _=i[u];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function k0(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Iu,i.set(n,[a])):s>=r.length?(a=new Iu,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function G0(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new P,color:new Vt};break;case"SpotLight":e={position:new P,direction:new P,color:new Vt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new Vt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new Vt,groundColor:new Vt};break;case"RectAreaLight":e={color:new Vt,position:new P,halfWidth:new P,halfHeight:new P};break}return i[t.id]=e,e}}}function V0(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new at};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new at};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new at,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var H0=0;function W0(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function X0(i){let t=new G0,e=V0(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new P,r=new ce,a=new ce;function o(c){let h=0,d=0,u=0,f=0,_=0,y=0,p=0,g=0,T=0,w=0,M=0,E=0,b=0,m=0,S=0,D=0;c.sort(W0);for(let U=0,z=c.length;U<z;U++){let N=c[U],B=N.color,V=N.intensity,Z=N.distance,H=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===oi?H=N.shadow.map.texture:H=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=B.r*V,d+=B.g*V,u+=B.b*V;else if(N.isSunLight){let j=t.get(N);if(j.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let F=N.shadow,O=e.get(N);O.shadowIntensity=F.intensity,O.shadowBias=F.bias,O.shadowNormalBias=F.normalBias,O.shadowRadius=F.radius,O.shadowMapSize.copy(F.mapSize).multiply(F.getFrameExtents()),n.sunShadow[_]=O,n.sunShadowMap[_]=H;let J=F.getViewportCount();for(let ot=0;ot<J;ot++)n.sunShadowMatrix[y+ot]=F.getMatrix(ot),n.sunShadowCascade[y+ot]=F._cascadeData[ot];y+=J,_++}n.sun[f]=j,f++}else if(N.isDirectionalLight){let j=t.get(N);if(j.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let F=N.shadow,O=e.get(N);O.shadowIntensity=F.intensity,O.shadowBias=F.bias,O.shadowNormalBias=F.normalBias,O.shadowRadius=F.radius,O.shadowMapSize=F.mapSize,n.directionalShadow[p]=O,n.directionalShadowMap[p]=H,n.directionalShadowMatrix[p]=N.shadow.matrix,E++}n.directional[p]=j,p++}else if(N.isSpotLight){let j=t.get(N);j.position.setFromMatrixPosition(N.matrixWorld),j.color.copy(B).multiplyScalar(V),j.distance=Z,j.coneCos=Math.cos(N.angle),j.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),j.decay=N.decay,n.spot[T]=j;let F=N.shadow;if(N.map&&(n.spotLightMap[S]=N.map,S++,F.updateMatrices(N),N.castShadow&&D++),n.spotLightMatrix[T]=F.matrix,N.castShadow){let O=e.get(N);O.shadowIntensity=F.intensity,O.shadowBias=F.bias,O.shadowNormalBias=F.normalBias,O.shadowRadius=F.radius,O.shadowMapSize=F.mapSize,n.spotShadow[T]=O,n.spotShadowMap[T]=H,m++}T++}else if(N.isRectAreaLight){let j=t.get(N);j.color.copy(B).multiplyScalar(V),j.halfWidth.set(N.width*.5,0,0),j.halfHeight.set(0,N.height*.5,0),n.rectArea[w]=j,w++}else if(N.isPointLight){let j=t.get(N);if(j.color.copy(N.color).multiplyScalar(N.intensity),j.distance=N.distance,j.decay=N.decay,N.castShadow){let F=N.shadow,O=e.get(N);O.shadowIntensity=F.intensity,O.shadowBias=F.bias,O.shadowNormalBias=F.normalBias,O.shadowRadius=F.radius,O.shadowMapSize=F.mapSize,O.shadowCameraNear=F.camera.near,O.shadowCameraFar=F.camera.far,n.pointShadow[g]=O,n.pointShadowMap[g]=H,n.pointShadowMatrix[g]=N.shadow.matrix,b++}n.point[g]=j,g++}else if(N.isHemisphereLight){let j=t.get(N);j.skyColor.copy(N.color).multiplyScalar(V),j.groundColor.copy(N.groundColor).multiplyScalar(V),n.hemi[M]=j,M++}}w>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Tt.LTC_FLOAT_1,n.rectAreaLTC2=Tt.LTC_FLOAT_2):(n.rectAreaLTC1=Tt.LTC_HALF_1,n.rectAreaLTC2=Tt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let R=n.hash;(R.sunLength!==f||R.directionalLength!==p||R.pointLength!==g||R.spotLength!==T||R.rectAreaLength!==w||R.hemiLength!==M||R.numSunShadows!==_||R.numDirectionalShadows!==E||R.numPointShadows!==b||R.numSpotShadows!==m||R.numSpotMaps!==S)&&(n.sun.length=f,n.directional.length=p,n.spot.length=T,n.rectArea.length=w,n.point.length=g,n.hemi.length=M,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=m,n.spotShadowMap.length=m,n.spotLightMatrix.length=m+S-D,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=D,R.sunLength=f,R.directionalLength=p,R.pointLength=g,R.spotLength=T,R.rectAreaLength=w,R.hemiLength=M,R.numSunShadows=_,R.numDirectionalShadows=E,R.numPointShadows=b,R.numSpotShadows=m,R.numSpotMaps=S,n.version=H0++)}function l(c,h){let d=0,u=0,f=0,_=0,y=0,p=0,g=h.matrixWorldInverse;for(let T=0,w=c.length;T<w;T++){let M=c[T];if(M.isSunLight){let E=n.sun[d];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(g),d++}else if(M.isDirectionalLight){let E=n.directional[u];E.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),u++}else if(M.isSpotLight){let E=n.spot[_];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),E.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),_++}else if(M.isRectAreaLight){let E=n.rectArea[y];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),a.identity(),r.copy(M.matrixWorld),r.premultiply(g),a.extractRotation(r),E.halfWidth.set(M.width*.5,0,0),E.halfHeight.set(0,M.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),y++}else if(M.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),f++}else if(M.isHemisphereLight){let E=n.hemi[p];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(g),p++}}}return{setup:o,setupView:l,state:n}}function Lu(i){let t=new X0(i),e=[],n=[],s=[];function r(d){h.camera=d,e.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):e.push(d)}function o(d){n.push(d)}function l(){t.setup(e),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){t.setupView(e,d)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function q0(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Lu(i),t.set(s,[o])):r>=a.length?(o=new Lu(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Y0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Z0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,J0=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],$0=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],Du=new ce,xr=new P,dc=new P;function K0(i,t,e){let n=new $n,s=new at,r=new at,a=new pe,o=new Na,l=new Ua,c={},h=e.maxTextureSize,d={[ri]:Ne,[Ne]:ri,[an]:an},u=new Ke({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new at},radius:{value:4}},vertexShader:Y0,fragmentShader:Z0}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let _=new ve;_.setAttribute("position",new We(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new ne(_,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=lr;let g=this.type;this.render=function(b,m,S){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||b.length===0)return;this.type===Sh&&(Gt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=lr);let D=i.getRenderTarget(),R=i.getActiveCubeFace(),U=i.getActiveMipmapLevel(),z=i.state;z.setBlending(Ti),z.buffers.depth.getReversed()===!0?z.buffers.color.setClear(0,0,0,0):z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);let N=g!==this.type;N&&m.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(V=>V.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,V=b.length;B<V;B++){let Z=b[B],H=Z.shadow;if(H===void 0){Gt("WebGLShadowMap:",Z,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let j=H.getFrameExtents();s.multiply(j),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/j.x),s.x=r.x*j.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/j.y),s.y=r.y*j.y,H.mapSize.y=r.y));let F=i.state.buffers.depth.getReversed();if(H.camera._reversedDepth=F,H.map===null||N===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===cs){if(Z.isPointLight){Gt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new $e(s.x,s.y,{format:oi,type:_n,minFilter:Ve,magFilter:Ve,generateMipmaps:!1}),H.map.texture.name=Z.name+".shadowMap",H.map.depthTexture=new Gn(s.x,s.y,je),H.map.depthTexture.name=Z.name+".shadowMapDepth",H.map.depthTexture.format=bn,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=xe,H.map.depthTexture.magFilter=xe}else Z.isPointLight?(H.map=new yr(s.x),H.map.depthTexture=new qs(s.x,gn)):(H.map=new $e(s.x,s.y),H.map.depthTexture=new Gn(s.x,s.y,gn)),H.map.depthTexture.name=Z.name+".shadowMap",H.map.depthTexture.format=bn,this.type===lr?(H.map.depthTexture.compareFunction=F?nc:ec,H.map.depthTexture.minFilter=Ve,H.map.depthTexture.magFilter=Ve):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=xe,H.map.depthTexture.magFilter=xe);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==s.x||H.map.height!==s.y)&&H.map.setSize(s.x,s.y);let O=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();Z.isPointLight!==!0&&H.updateMatrices(Z,S);let J=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:S.layers;for(let ot=0;ot<O;ot++){let It=H.getCamera(ot);if(Z.isPointLight){let Y=H.camera,ct=H.matrix,Mt=Z.distance||Y.far;Mt!==Y.far&&(Y.far=Mt,Y.updateProjectionMatrix()),xr.setFromMatrixPosition(Z.matrixWorld),Y.position.copy(xr),dc.copy(Y.position),dc.add(J0[ot]),Y.up.copy($0[ot]),Y.lookAt(dc),Y.updateMatrixWorld(),ct.makeTranslation(-xr.x,-xr.y,-xr.z),Du.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),H._frustum.setFromProjectionMatrix(Du,Y.coordinateSystem,Y.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)i.setRenderTarget(H.map,ot),i.clear();else{ot===0&&(i.setRenderTarget(H.map),i.clear());let Y=H.getViewport(ot);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),z.viewport(a)}n=H.getFrustum(ot),M(m,S,It,Z,J,this.type)}H.isPointLightShadow!==!0&&this.type===cs&&T(H,S),H.needsUpdate=!1}g=this.type,p.needsUpdate=!1,i.setRenderTarget(D,R,U)};function T(b,m){let S=t.update(y);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new $e(s.x,s.y,{format:oi,type:_n}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),u.uniforms.shadow_pass.value=b.map.depthTexture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(m,null,S,u,y,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(m,null,S,f,y,null)}function w(b,m,S,D){let R=null,U=S.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(U!==void 0)R=U;else if(R=S.isPointLight===!0?l:o,i.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){let z=R.uuid,N=m.uuid,B=c[z];B===void 0&&(B={},c[z]=B);let V=B[N];V===void 0&&(V=R.clone(),B[N]=V,m.addEventListener("dispose",E)),R=V}if(R.visible=m.visible,R.wireframe=m.wireframe,D===cs?R.side=m.shadowSide!==null?m.shadowSide:m.side:R.side=m.shadowSide!==null?m.shadowSide:d[m.side],R.alphaMap=m.alphaMap,R.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,R.map=m.map,R.clipShadows=m.clipShadows,R.clippingPlanes=m.clippingPlanes,R.clipIntersection=m.clipIntersection,R.displacementMap=m.displacementMap,R.displacementScale=m.displacementScale,R.displacementBias=m.displacementBias,R.wireframeLinewidth=m.wireframeLinewidth,R.linewidth=m.linewidth,S.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let z=i.properties.get(R);z.light=S}return R}function M(b,m,S,D,R,U){if(b.visible===!1)return;if(b.layers.test(R)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&U===cs)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,b.matrixWorld);let B=t.update(b),V=b.material;if(Array.isArray(V)){let Z=B.groups;for(let H=0,j=Z.length;H<j;H++){let F=Z[H],O=V[F.materialIndex];if(O&&O.visible){let J=w(b,O,D,U);b.onBeforeShadow(i,b,m,S,B,J,F),i.renderBufferDirect(S,null,B,J,b,F),b.onAfterShadow(i,b,m,S,B,J,F)}}}else if(V.visible){let Z=w(b,V,D,U);b.onBeforeShadow(i,b,m,S,B,Z,null),i.renderBufferDirect(S,null,B,Z,b,null),b.onAfterShadow(i,b,m,S,B,Z,null)}}let N=b.children;for(let B=0,V=N.length;B<V;B++)M(N[B],m,S,D,R,U)}function E(b){b.target.removeEventListener("dispose",E);for(let S in c){let D=c[S],R=b.target.uuid;R in D&&(D[R].dispose(),delete D[R])}}}function Q0(i,t){function e(){let C=!1,$=new pe,st=null,ht=new pe(0,0,0,0);return{setMask:function(vt){st!==vt&&!C&&(i.colorMask(vt,vt,vt,vt),st=vt)},setLocked:function(vt){C=vt},setClear:function(vt,St,Ht,rt,Zt){Zt===!0&&(vt*=rt,St*=rt,Ht*=rt),$.set(vt,St,Ht,rt),ht.equals($)===!1&&(i.clearColor(vt,St,Ht,rt),ht.copy($))},reset:function(){C=!1,st=null,ht.set(-1,0,0,0)}}}function n(){let C=!1,$=!1,st=null,ht=null,vt=null;return{setReversed:function(St){if($!==St){let Ht=t.get("EXT_clip_control");St?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT),$=St;let rt=vt;vt=null,this.setClear(rt)}},getReversed:function(){return $},setTest:function(St){St?lt(i.DEPTH_TEST):Et(i.DEPTH_TEST)},setMask:function(St){st!==St&&!C&&(i.depthMask(St),st=St)},setFunc:function(St){if($&&(St=eu[St]),ht!==St){switch(St){case ca:i.depthFunc(i.NEVER);break;case ha:i.depthFunc(i.ALWAYS);break;case ua:i.depthFunc(i.LESS);break;case Zi:i.depthFunc(i.LEQUAL);break;case da:i.depthFunc(i.EQUAL);break;case fa:i.depthFunc(i.GEQUAL);break;case pa:i.depthFunc(i.GREATER);break;case ma:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ht=St}},setLocked:function(St){C=St},setClear:function(St){vt!==St&&(vt=St,$&&(St=1-St),i.clearDepth(St))},reset:function(){C=!1,st=null,ht=null,vt=null,$=!1}}}function s(){let C=!1,$=null,st=null,ht=null,vt=null,St=null,Ht=null,rt=null,Zt=null;return{setTest:function(Ot){C||(Ot?lt(i.STENCIL_TEST):Et(i.STENCIL_TEST))},setMask:function(Ot){$!==Ot&&!C&&(i.stencilMask(Ot),$=Ot)},setFunc:function(Ot,bt,$t){(st!==Ot||ht!==bt||vt!==$t)&&(i.stencilFunc(Ot,bt,$t),st=Ot,ht=bt,vt=$t)},setOp:function(Ot,bt,$t){(St!==Ot||Ht!==bt||rt!==$t)&&(i.stencilOp(Ot,bt,$t),St=Ot,Ht=bt,rt=$t)},setLocked:function(Ot){C=Ot},setClear:function(Ot){Zt!==Ot&&(i.clearStencil(Ot),Zt=Ot)},reset:function(){C=!1,$=null,st=null,ht=null,vt=null,St=null,Ht=null,rt=null,Zt=null}}}let r=new e,a=new n,o=new s,l={},c=new WeakMap,h={},d={},u={},f=new WeakMap,_=[],y=null,p=!1,g=null,T=null,w=null,M=null,E=null,b=null,m=null,S=new Vt(0,0,0),D=0,R=!1,U=null,z=null,N=null,B=null,V=null,Z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,j=0,F=i.getParameter(i.VERSION);F.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(F)[1]),H=j>=1):F.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),H=j>=2);let O=null,J={},ot=i.getParameter(i.SCISSOR_BOX),It=i.getParameter(i.VIEWPORT),Y=new pe().fromArray(ot),ct=new pe().fromArray(It);function Mt(C,$,st,ht){let vt=new Uint8Array(4),St=i.createTexture();i.bindTexture(C,St),i.texParameteri(C,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(C,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ht=0;Ht<st;Ht++)C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY?i.texImage3D($,0,i.RGBA,1,1,ht,0,i.RGBA,i.UNSIGNED_BYTE,vt):i.texImage2D($+Ht,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,vt);return St}let Ct={};Ct[i.TEXTURE_2D]=Mt(i.TEXTURE_2D,i.TEXTURE_2D,1),Ct[i.TEXTURE_CUBE_MAP]=Mt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ct[i.TEXTURE_2D_ARRAY]=Mt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ct[i.TEXTURE_3D]=Mt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),lt(i.DEPTH_TEST),a.setFunc(Zi),ut(!1),Rt(Ul),lt(i.CULL_FACE),et(Ti);function lt(C){h[C]!==!0&&(i.enable(C),h[C]=!0)}function Et(C){h[C]!==!1&&(i.disable(C),h[C]=!1)}function Jt(C,$){return C===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===$&&u[i.READ_FRAMEBUFFER]===$?!1:(i.bindFramebuffer(i.FRAMEBUFFER,$),u[i.DRAW_FRAMEBUFFER]=$,u[i.READ_FRAMEBUFFER]=$,!0):u[C]===$?!1:(i.bindFramebuffer(C,$),u[C]=$,!0)}function Pt(C){return C===i.FRAMEBUFFER&&(C=i.DRAW_FRAMEBUFFER),u[C]||null}function yt(C,$){let st=_,ht=!1;if(C){st=f.get($),st===void 0&&(st=[],f.set($,st));let vt=C.textures;if(st.length!==vt.length||st[0]!==i.COLOR_ATTACHMENT0){for(let St=0,Ht=vt.length;St<Ht;St++)st[St]=i.COLOR_ATTACHMENT0+St;st.length=vt.length,ht=!0}}else st[0]!==i.BACK&&(st[0]=i.BACK,ht=!0);ht&&i.drawBuffers(st)}function Dt(C){return y!==C?(i.useProgram(C),y=C,!0):!1}let X={[Ai]:i.FUNC_ADD,[Th]:i.FUNC_SUBTRACT,[Ah]:i.FUNC_REVERSE_SUBTRACT};X[wh]=i.MIN,X[Eh]=i.MAX;let nt={[Rh]:i.ZERO,[Ch]:i.ONE,[Ph]:i.SRC_COLOR,[Bl]:i.SRC_ALPHA,[Fh]:i.SRC_ALPHA_SATURATE,[Nh]:i.DST_COLOR,[Lh]:i.DST_ALPHA,[Ih]:i.ONE_MINUS_SRC_COLOR,[zl]:i.ONE_MINUS_SRC_ALPHA,[Uh]:i.ONE_MINUS_DST_COLOR,[Dh]:i.ONE_MINUS_DST_ALPHA,[Oh]:i.CONSTANT_COLOR,[Bh]:i.ONE_MINUS_CONSTANT_COLOR,[zh]:i.CONSTANT_ALPHA,[kh]:i.ONE_MINUS_CONSTANT_ALPHA};function et(C,$,st,ht,vt,St,Ht,rt,Zt,Ot){if(C===Ti){p===!0&&(Et(i.BLEND),p=!1);return}if(p===!1&&(lt(i.BLEND),p=!0),C!==bh){if(C!==g||Ot!==R){if((T!==Ai||E!==Ai)&&(i.blendEquation(i.FUNC_ADD),T=Ai,E=Ai),Ot)switch(C){case hs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case mn:i.blendFunc(i.ONE,i.ONE);break;case Fl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ol:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:kt("WebGLState: Invalid blending: ",C);break}else switch(C){case hs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case mn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Fl:kt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ol:kt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:kt("WebGLState: Invalid blending: ",C);break}w=null,M=null,b=null,m=null,S.set(0,0,0),D=0,g=C,R=Ot}return}vt=vt||$,St=St||st,Ht=Ht||ht,($!==T||vt!==E)&&(i.blendEquationSeparate(X[$],X[vt]),T=$,E=vt),(st!==w||ht!==M||St!==b||Ht!==m)&&(i.blendFuncSeparate(nt[st],nt[ht],nt[St],nt[Ht]),w=st,M=ht,b=St,m=Ht),(rt.equals(S)===!1||Zt!==D)&&(i.blendColor(rt.r,rt.g,rt.b,Zt),S.copy(rt),D=Zt),g=C,R=!1}function xt(C,$){C.side===an?Et(i.CULL_FACE):lt(i.CULL_FACE);let st=C.side===Ne;$&&(st=!st),ut(st),C.blending===hs&&C.transparent===!1?et(Ti):et(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),r.setMask(C.colorWrite);let ht=C.stencilWrite;o.setTest(ht),ht&&(o.setMask(C.stencilWriteMask),o.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),o.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),Yt(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?lt(i.SAMPLE_ALPHA_TO_COVERAGE):Et(i.SAMPLE_ALPHA_TO_COVERAGE)}function ut(C){U!==C&&(C?i.frontFace(i.CW):i.frontFace(i.CCW),U=C)}function Rt(C){C!==yh?(lt(i.CULL_FACE),C!==z&&(C===Ul?i.cullFace(i.BACK):C===Mh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Et(i.CULL_FACE),z=C}function wt(C){C!==N&&(H&&i.lineWidth(C),N=C)}function Yt(C,$,st){C?(lt(i.POLYGON_OFFSET_FILL),(B!==$||V!==st)&&(B=$,V=st,a.getReversed()&&($=-$,st=-st),i.polygonOffset($,st))):Et(i.POLYGON_OFFSET_FILL)}function ie(C){C?lt(i.SCISSOR_TEST):Et(i.SCISSOR_TEST)}function oe(C){C===void 0&&(C=i.TEXTURE0+Z-1),O!==C&&(i.activeTexture(C),O=C)}function L(C,$,st){st===void 0&&(O===null?st=i.TEXTURE0+Z-1:st=O);let ht=J[st];ht===void 0&&(ht={type:void 0,texture:void 0},J[st]=ht),(ht.type!==C||ht.texture!==$)&&(O!==st&&(i.activeTexture(st),O=st),i.bindTexture(C,$||Ct[C]),ht.type=C,ht.texture=$)}function be(){let C=J[O];C!==void 0&&C.type!==void 0&&(i.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function jt(){try{i.compressedTexImage2D(...arguments)}catch(C){kt("WebGLState:",C)}}function ue(){try{i.compressedTexImage3D(...arguments)}catch(C){kt("WebGLState:",C)}}function dt(){try{i.texSubImage2D(...arguments)}catch(C){kt("WebGLState:",C)}}function ye(){try{i.texSubImage3D(...arguments)}catch(C){kt("WebGLState:",C)}}function zt(){try{i.compressedTexSubImage2D(...arguments)}catch(C){kt("WebGLState:",C)}}function Xt(){try{i.compressedTexSubImage3D(...arguments)}catch(C){kt("WebGLState:",C)}}function A(){try{i.texStorage2D(...arguments)}catch(C){kt("WebGLState:",C)}}function x(){try{i.texStorage3D(...arguments)}catch(C){kt("WebGLState:",C)}}function k(){try{i.texImage2D(...arguments)}catch(C){kt("WebGLState:",C)}}function it(){try{i.texImage3D(...arguments)}catch(C){kt("WebGLState:",C)}}function tt(C){return d[C]!==void 0?d[C]:i.getParameter(C)}function ft(C,$){d[C]!==$&&(i.pixelStorei(C,$),d[C]=$)}function mt(C){Y.equals(C)===!1&&(i.scissor(C.x,C.y,C.z,C.w),Y.copy(C))}function K(C){ct.equals(C)===!1&&(i.viewport(C.x,C.y,C.z,C.w),ct.copy(C))}function Q(C,$){let st=c.get($);st===void 0&&(st=new WeakMap,c.set($,st));let ht=st.get(C);ht===void 0&&(ht=i.getUniformBlockIndex($,C.name),i.uniformBlockBinding($,ht,ht),st.set(C,ht))}function pt(C,$,st){let vt=c.get($).get(C);l[vt]!==st&&(i.bindBufferBase(i.UNIFORM_BUFFER,vt,st),l[vt]=st)}function Lt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},O=null,J={},u={},l={},f=new WeakMap,_=[],y=null,p=!1,g=null,T=null,w=null,M=null,E=null,b=null,m=null,S=new Vt(0,0,0),D=0,R=!1,U=null,z=null,N=null,B=null,V=null,Y.set(0,0,i.canvas.width,i.canvas.height),ct.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:lt,disable:Et,bindFramebuffer:Jt,getBoundFramebuffer:Pt,drawBuffers:yt,useProgram:Dt,setBlending:et,setMaterial:xt,setFlipSided:ut,setCullFace:Rt,setLineWidth:wt,setPolygonOffset:Yt,setScissorTest:ie,activeTexture:oe,bindTexture:L,unbindTexture:be,compressedTexImage2D:jt,compressedTexImage3D:ue,texImage2D:k,texImage3D:it,pixelStorei:ft,getParameter:tt,updateUBOMapping:Q,uniformBlockBinding:pt,texStorage2D:A,texStorage3D:x,texSubImage2D:dt,texSubImage3D:ye,compressedTexSubImage2D:zt,compressedTexSubImage3D:Xt,scissor:mt,viewport:K,reset:Lt}}function j0(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new at,h=new WeakMap,d=new Set,u,f=new WeakMap,_=new Set,y=new FinalizationRegistry(A=>_.delete(A)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,x){return p?new OffscreenCanvas(A,x):Ns("canvas")}function T(A,x,k){let it=1,tt=Xt(A);if((tt.width>k||tt.height>k)&&(it=k/Math.max(tt.width,tt.height)),it<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let ft=Math.floor(it*tt.width),mt=Math.floor(it*tt.height);u===void 0&&(u=g(ft,mt));let K=x?g(ft,mt):u;return K.width=ft,K.height=mt,K.getContext("2d").drawImage(A,0,0,ft,mt),Gt("WebGLRenderer: Texture has been resized from ("+tt.width+"x"+tt.height+") to ("+ft+"x"+mt+")."),K}else return"data"in A&&Gt("WebGLRenderer: Image in DataTexture is too big ("+tt.width+"x"+tt.height+")."),A;return A}function w(A){return A.type===je&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:A.generateMipmaps}function M(A){i.generateMipmap(A)}function E(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(A,x,k,it,tt,ft=!1){if(A!==null){if(i[A]!==void 0)return i[A];Gt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let mt;it&&(mt=t.get("EXT_texture_norm16"),mt||Gt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let K=x;if(x===i.RED&&(k===i.FLOAT&&(K=i.R32F),k===i.HALF_FLOAT&&(K=i.R16F),k===i.UNSIGNED_BYTE&&(K=i.R8),k===i.UNSIGNED_SHORT&&mt&&(K=mt.R16_EXT),k===i.SHORT&&mt&&(K=mt.R16_SNORM_EXT)),x===i.RED_INTEGER&&(k===i.UNSIGNED_BYTE&&(K=i.R8UI),k===i.UNSIGNED_SHORT&&(K=i.R16UI),k===i.UNSIGNED_INT&&(K=i.R32UI),k===i.BYTE&&(K=i.R8I),k===i.SHORT&&(K=i.R16I),k===i.INT&&(K=i.R32I)),x===i.RG&&(k===i.FLOAT&&(K=i.RG32F),k===i.HALF_FLOAT&&(K=i.RG16F),k===i.UNSIGNED_BYTE&&(K=i.RG8),k===i.UNSIGNED_SHORT&&mt&&(K=mt.RG16_EXT),k===i.SHORT&&mt&&(K=mt.RG16_SNORM_EXT)),x===i.RG_INTEGER&&(k===i.UNSIGNED_BYTE&&(K=i.RG8UI),k===i.UNSIGNED_SHORT&&(K=i.RG16UI),k===i.UNSIGNED_INT&&(K=i.RG32UI),k===i.BYTE&&(K=i.RG8I),k===i.SHORT&&(K=i.RG16I),k===i.INT&&(K=i.RG32I)),x===i.RGB_INTEGER&&(k===i.UNSIGNED_BYTE&&(K=i.RGB8UI),k===i.UNSIGNED_SHORT&&(K=i.RGB16UI),k===i.UNSIGNED_INT&&(K=i.RGB32UI),k===i.BYTE&&(K=i.RGB8I),k===i.SHORT&&(K=i.RGB16I),k===i.INT&&(K=i.RGB32I)),x===i.RGBA_INTEGER&&(k===i.UNSIGNED_BYTE&&(K=i.RGBA8UI),k===i.UNSIGNED_SHORT&&(K=i.RGBA16UI),k===i.UNSIGNED_INT&&(K=i.RGBA32UI),k===i.BYTE&&(K=i.RGBA8I),k===i.SHORT&&(K=i.RGBA16I),k===i.INT&&(K=i.RGBA32I)),x===i.RGB&&(k===i.UNSIGNED_SHORT&&mt&&(K=mt.RGB16_EXT),k===i.SHORT&&mt&&(K=mt.RGB16_SNORM_EXT),k===i.UNSIGNED_INT_5_9_9_9_REV&&(K=i.RGB9_E5),k===i.UNSIGNED_INT_10F_11F_11F_REV&&(K=i.R11F_G11F_B10F)),x===i.RGBA){let Q=ft?Ds:ee.getTransfer(tt);k===i.FLOAT&&(K=i.RGBA32F),k===i.HALF_FLOAT&&(K=i.RGBA16F),k===i.UNSIGNED_BYTE&&(K=Q===he?i.SRGB8_ALPHA8:i.RGBA8),k===i.UNSIGNED_SHORT&&mt&&(K=mt.RGBA16_EXT),k===i.SHORT&&mt&&(K=mt.RGBA16_SNORM_EXT),k===i.UNSIGNED_SHORT_4_4_4_4&&(K=i.RGBA4),k===i.UNSIGNED_SHORT_5_5_5_1&&(K=i.RGB5_A1)}return(K===i.R16F||K===i.R32F||K===i.RG16F||K===i.RG32F||K===i.RGBA16F||K===i.RGBA32F)&&t.get("EXT_color_buffer_float"),K}function m(A,x){let k;return A?x===null||x===gn||x===Ei?k=i.DEPTH24_STENCIL8:x===je?k=i.DEPTH32F_STENCIL8:x===us&&(k=i.DEPTH24_STENCIL8,Gt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===gn||x===Ei?k=i.DEPTH_COMPONENT24:x===je?k=i.DEPTH_COMPONENT32F:x===us&&(k=i.DEPTH_COMPONENT16),k}function S(A,x){return w(A)===!0||A.isFramebufferTexture&&A.minFilter!==xe&&A.minFilter!==Ve?Math.log2(Math.max(x.width,x.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?x.mipmaps.length:1}function D(A){let x=new WeakRef(A);n.get(A).__ref=x,_.add(x),y.register(A,x,x)}function R(A){let x=n.get(A).__ref;x!==void 0&&(_.delete(x),y.unregister(x))}function U(A){N(A.target)}function z(A){B(A.target)}function N(A){A.removeEventListener("dispose",U),R(A),Z(A),A.isVideoTexture&&h.delete(A),A.isHTMLTexture&&d.delete(A)}function B(A){A.removeEventListener("dispose",z),R(A),j(A)}function V(){for(let A of _){let x=A.deref();x!==void 0&&(x.isRenderTarget===!0?B(x):N(x))}_.clear(),d.clear()}function Z(A){let x=n.get(A);if(x.__webglInit===void 0)return;let k=A.source,it=f.get(k);if(it){let tt=it[x.__cacheKey];tt.usedTimes--,tt.usedTimes===0&&H(A),Object.keys(it).length===0&&f.delete(k)}n.remove(A)}function H(A){let x=n.get(A);i.deleteTexture(x.__webglTexture);let k=A.source,it=f.get(k);delete it[x.__cacheKey],a.memory.textures--}function j(A){let x=n.get(A);x.__depthDisposeCallback&&x.__depthDisposeCallback();let k=A.depthTexture;if(k&&k.renderTarget===A&&N(k),A.isWebGLCubeRenderTarget)for(let tt=0;tt<6;tt++){if(Array.isArray(x.__webglFramebuffer[tt]))for(let ft=0;ft<x.__webglFramebuffer[tt].length;ft++)i.deleteFramebuffer(x.__webglFramebuffer[tt][ft]);else i.deleteFramebuffer(x.__webglFramebuffer[tt]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[tt])}else{if(Array.isArray(x.__webglFramebuffer))for(let tt=0;tt<x.__webglFramebuffer.length;tt++)i.deleteFramebuffer(x.__webglFramebuffer[tt]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let tt=0;tt<x.__webglColorRenderbuffer.length;tt++)x.__webglColorRenderbuffer[tt]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[tt]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let it=A.textures;for(let tt=0,ft=it.length;tt<ft;tt++){let mt=n.get(it[tt]);mt.__webglTexture&&(i.deleteTexture(mt.__webglTexture),a.memory.textures--),n.remove(it[tt])}n.remove(A)}let F=0;function O(){F=0}function J(){return F}function ot(A){F=A}function It(){let A=F;return A>=s.maxTextures&&Gt("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),F+=1,A}function Y(A){let x=[];return x.push(A.wrapS),x.push(A.wrapT),x.push(A.wrapR||0),x.push(A.magFilter),x.push(A.minFilter),x.push(A.anisotropy),x.push(A.internalFormat),x.push(A.format),x.push(A.type),x.push(A.generateMipmaps),x.push(A.mipmapsAutoUpdate),x.push(A.premultiplyAlpha),x.push(A.flipY),x.push(A.unpackAlignment),x.push(A.colorSpace),x.join()}function ct(A,x){let k=n.get(A);if(A.isVideoTexture&&ye(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&k.__version!==A.version){let it=A.image;if(it===null)Gt("WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)Gt("WebGLRenderer: Texture marked for update but image is incomplete");else{et(k,A,x);return}}else A.isExternalTexture&&(k.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,k.__webglTexture,i.TEXTURE0+x)}function Mt(A,x){let k=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&k.__version!==A.version){et(k,A,x);return}else A.isExternalTexture&&(k.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,k.__webglTexture,i.TEXTURE0+x)}function Ct(A,x){let k=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&k.__version!==A.version){et(k,A,x);return}e.bindTexture(i.TEXTURE_3D,k.__webglTexture,i.TEXTURE0+x)}function lt(A,x){let k=n.get(A);if(A.version>0&&k.__version!==A.version){xt(k,A,x);return}e.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture,i.TEXTURE0+x)}let Et={[ga]:i.REPEAT,[Sn]:i.CLAMP_TO_EDGE,[_a]:i.MIRRORED_REPEAT},Jt={[xe]:i.NEAREST,[Ka]:i.NEAREST_MIPMAP_NEAREST,[Zl]:i.NEAREST_MIPMAP_LINEAR,[Ve]:i.LINEAR,[Hh]:i.LINEAR_MIPMAP_NEAREST,[wi]:i.LINEAR_MIPMAP_LINEAR},Pt={[Yh]:i.NEVER,[ic]:i.ALWAYS,[Zh]:i.LESS,[ec]:i.LEQUAL,[Jh]:i.EQUAL,[nc]:i.GEQUAL,[$h]:i.GREATER,[Kh]:i.NOTEQUAL};function yt(A,x){let k=x.magFilter,it=x.minFilter;if(x.type===je&&x.format!==bn&&x.format!==In&&t.has("OES_texture_float_linear")===!1&&((k!==xe||it!==xe&&it!==Ka)&&nn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),k=xe,it=it!==xe&&it!==Ve&&x.mipmaps.length>0?Ka:xe),i.texParameteri(A,i.TEXTURE_WRAP_S,Et[x.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Et[x.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Et[x.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,Jt[k]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,Jt[it]),x.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Pt[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===xe||x.minFilter!==Zl&&x.minFilter!==wi||x.type===je&&t.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){let tt=t.get("EXT_texture_filter_anisotropic");i.texParameterf(A,tt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function Dt(A,x){let k=!1;A.__webglInit===void 0&&(A.__webglInit=!0,x.addEventListener("dispose",U),D(x));let it=x.source,tt=f.get(it);tt===void 0&&(tt={},f.set(it,tt));let ft=Y(x);if(ft!==A.__cacheKey){tt[ft]===void 0&&(tt[ft]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,k=!0),tt[ft].usedTimes++;let mt=tt[A.__cacheKey];mt!==void 0&&(tt[A.__cacheKey].usedTimes--,mt.usedTimes===0&&H(x)),A.__cacheKey=ft,A.__webglTexture=tt[ft].texture}return k}function X(A,x,k){return Math.floor(Math.floor(A/k)/x)}function nt(A,x,k,it){let ft=A.updateRanges;if(ft.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,k,it,x.data);else{ft.sort((Lt,C)=>Lt.start-C.start);let mt=0;for(let Lt=1;Lt<ft.length;Lt++){let C=ft[mt],$=ft[Lt],st=C.start+C.count,ht=X($.start,x.width,4),vt=X(C.start,x.width,4);$.start<=st+1&&ht===vt&&X($.start+$.count-1,x.width,4)===ht?C.count=Math.max(C.count,$.start+$.count-C.start):(++mt,ft[mt]=$)}ft.length=mt+1;let K=e.getParameter(i.UNPACK_ROW_LENGTH),Q=e.getParameter(i.UNPACK_SKIP_PIXELS),pt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let Lt=0,C=ft.length;Lt<C;Lt++){let $=ft[Lt],st=Math.floor($.start/4),ht=Math.ceil($.count/4),vt=st%x.width,St=Math.floor(st/x.width),Ht=ht,rt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,vt),e.pixelStorei(i.UNPACK_SKIP_ROWS,St),e.texSubImage2D(i.TEXTURE_2D,0,vt,St,Ht,rt,k,it,x.data)}A.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,K),e.pixelStorei(i.UNPACK_SKIP_PIXELS,Q),e.pixelStorei(i.UNPACK_SKIP_ROWS,pt)}}function et(A,x,k){let it=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(it=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(it=i.TEXTURE_3D);let tt=Dt(A,x),ft=x.source;e.bindTexture(it,A.__webglTexture,i.TEXTURE0+k);let mt=n.get(ft);if(ft.version!==mt.__version||tt===!0){if(e.activeTexture(i.TEXTURE0+k),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let rt=ee.getPrimaries(ee.workingColorSpace),Zt=x.colorSpace===Hn?null:ee.getPrimaries(x.colorSpace),Ot=x.colorSpace===Hn||rt===Zt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ot)}e.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment);let Q=T(x.image,!1,s.maxTextureSize);Q=zt(x,Q);let pt=r.convert(x.format,x.colorSpace),Lt=r.convert(x.type),C=b(x.internalFormat,pt,Lt,x.normalized,x.colorSpace,x.isVideoTexture);yt(it,x);let $,st=x.mipmaps,ht=x.isVideoTexture!==!0,vt=mt.__version===void 0||tt===!0,St=ft.dataReady,Ht=S(x,Q);if(x.isDepthTexture)C=m(x.format===In,x.type),vt&&(ht?e.texStorage2D(i.TEXTURE_2D,1,C,Q.width,Q.height):e.texImage2D(i.TEXTURE_2D,0,C,Q.width,Q.height,0,pt,Lt,null));else if(x.isDataTexture)if(st.length>0){ht&&vt&&e.texStorage2D(i.TEXTURE_2D,Ht,C,st[0].width,st[0].height);for(let rt=0,Zt=st.length;rt<Zt;rt++)$=st[rt],ht?St&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,$.width,$.height,pt,Lt,$.data):e.texImage2D(i.TEXTURE_2D,rt,C,$.width,$.height,0,pt,Lt,$.data);x.generateMipmaps=!1}else ht?(vt&&e.texStorage2D(i.TEXTURE_2D,Ht,C,Q.width,Q.height),St&&nt(x,Q,pt,Lt)):e.texImage2D(i.TEXTURE_2D,0,C,Q.width,Q.height,0,pt,Lt,Q.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){ht&&vt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ht,C,st[0].width,st[0].height,Q.depth);for(let rt=0,Zt=st.length;rt<Zt;rt++)if($=st[rt],x.format!==xn)if(pt!==null)if(ht){if(St)if(x.layerUpdates.size>0){let Ot=hc($.width,$.height,x.format,x.type);for(let bt of x.layerUpdates){let $t=$.data.subarray(bt*Ot/$.data.BYTES_PER_ELEMENT,(bt+1)*Ot/$.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,bt,$.width,$.height,1,pt,$t)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,0,$.width,$.height,Q.depth,pt,$.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,rt,C,$.width,$.height,Q.depth,0,$.data,0,0);else Gt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ht?St&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,0,$.width,$.height,Q.depth,pt,Lt,$.data):e.texImage3D(i.TEXTURE_2D_ARRAY,rt,C,$.width,$.height,Q.depth,0,pt,Lt,$.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{ht&&vt&&e.texStorage2D(i.TEXTURE_2D,Ht,C,st[0].width,st[0].height);for(let rt=0,Zt=st.length;rt<Zt;rt++)$=st[rt],x.format!==xn?pt!==null?ht?St&&e.compressedTexSubImage2D(i.TEXTURE_2D,rt,0,0,$.width,$.height,pt,$.data):e.compressedTexImage2D(i.TEXTURE_2D,rt,C,$.width,$.height,0,$.data):Gt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ht?St&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,$.width,$.height,pt,Lt,$.data):e.texImage2D(i.TEXTURE_2D,rt,C,$.width,$.height,0,pt,Lt,$.data)}else if(x.isDataArrayTexture)if(ht){if(vt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ht,C,Q.width,Q.height,Q.depth),St)if(x.layerUpdates.size>0){let rt=hc(Q.width,Q.height,x.format,x.type);for(let Zt of x.layerUpdates){let Ot=Q.data.subarray(Zt*rt/Q.data.BYTES_PER_ELEMENT,(Zt+1)*rt/Q.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Zt,Q.width,Q.height,1,pt,Lt,Ot)}x.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,pt,Lt,Q.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,C,Q.width,Q.height,Q.depth,0,pt,Lt,Q.data);else if(x.isData3DTexture)ht?(vt&&e.texStorage3D(i.TEXTURE_3D,Ht,C,Q.width,Q.height,Q.depth),St&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,pt,Lt,Q.data)):e.texImage3D(i.TEXTURE_3D,0,C,Q.width,Q.height,Q.depth,0,pt,Lt,Q.data);else if(x.isFramebufferTexture){if(vt)if(ht)e.texStorage2D(i.TEXTURE_2D,Ht,C,Q.width,Q.height);else{let rt=Q.width,Zt=Q.height;for(let Ot=0;Ot<Ht;Ot++)e.texImage2D(i.TEXTURE_2D,Ot,C,rt,Zt,0,pt,Lt,null),rt>>=1,Zt>>=1}}else if(x.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let rt=i.canvas;if(rt.getAttribute("content")!=="drawable"&&rt.setAttribute("content","drawable"),Q.hasAttribute("drawable")||Q.setAttribute("drawable",""),Q.parentNode!==rt){rt.appendChild(Q),d.add(x),rt.onpaint=$t=>{let Te=$t.changedElements;for(let ln of d)Te.includes(ln.image)&&(ln.needsUpdate=!0)},rt.requestPaint();return}let Zt;try{Zt=rt.getElementImageDefaultSize(Q)}catch($t){if($t.name!=="InvalidStateError")throw $t;rt.requestPaint();return}let Ot=Math.ceil(Zt.width),bt=Math.ceil(Zt.height);if(Ot===0||bt===0)return;(vt||A.__width!==Ot||A.__height!==bt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ot,bt,0,i.RGBA,i.UNSIGNED_BYTE,null),A.__width=Ot,A.__height=bt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,Q,{width:Ot,height:bt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(st.length>0){if(ht&&vt){let rt=Xt(st[0]);e.texStorage2D(i.TEXTURE_2D,Ht,C,rt.width,rt.height)}for(let rt=0,Zt=st.length;rt<Zt;rt++)$=st[rt],ht?St&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,pt,Lt,$):e.texImage2D(i.TEXTURE_2D,rt,C,pt,Lt,$);x.generateMipmaps=!1}else if(ht){if(vt){let rt=Xt(Q);e.texStorage2D(i.TEXTURE_2D,Ht,C,rt.width,rt.height)}St&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,pt,Lt,Q)}else e.texImage2D(i.TEXTURE_2D,0,C,pt,Lt,Q);w(x)&&x.mipmapsAutoUpdate===!0&&M(it),mt.__version=ft.version,x.onUpdate&&x.onUpdate(x)}A.__version=x.version}function xt(A,x,k){if(x.image.length!==6)return;let it=Dt(A,x),tt=x.source;e.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+k);let ft=n.get(tt);if(tt.version!==ft.__version||it===!0){e.activeTexture(i.TEXTURE0+k);let mt=ee.getPrimaries(ee.workingColorSpace),K=x.colorSpace===Hn?null:ee.getPrimaries(x.colorSpace),Q=x.colorSpace===Hn||mt===K?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);let pt=x.isCompressedTexture||x.image[0].isCompressedTexture,Lt=x.image[0]&&x.image[0].isDataTexture,C=[];for(let bt=0;bt<6;bt++)!pt&&!Lt?C[bt]=T(x.image[bt],!0,s.maxCubemapSize):C[bt]=Lt?x.image[bt].image:x.image[bt],C[bt]=zt(x,C[bt]);let $=C[0],st=r.convert(x.format,x.colorSpace),ht=r.convert(x.type),vt=b(x.internalFormat,st,ht,x.normalized,x.colorSpace),St=x.isVideoTexture!==!0,Ht=ft.__version===void 0||it===!0,rt=tt.dataReady,Zt=S(x,$);yt(i.TEXTURE_CUBE_MAP,x);let Ot;if(x.isDepthTexture){if(vt=m(x.format===In,x.type),Ht)if(St)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,vt,$.width,$.height);else for(let bt=0;bt<6;bt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,vt,$.width,$.height,0,st,ht,null)}else if(pt){St&&Ht&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Zt,vt,$.width,$.height);for(let bt=0;bt<6;bt++){Ot=C[bt].mipmaps;for(let $t=0;$t<Ot.length;$t++){let Te=Ot[$t];x.format!==xn?st!==null?St?rt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,$t,0,0,Te.width,Te.height,st,Te.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,$t,vt,Te.width,Te.height,0,Te.data):Gt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):St?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,$t,0,0,Te.width,Te.height,st,ht,Te.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,$t,vt,Te.width,Te.height,0,st,ht,Te.data)}}}else{if(Ot=x.mipmaps,St&&Ht){Ot.length>0&&Zt++;let bt=Xt(C[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Zt,vt,bt.width,bt.height)}for(let bt=0;bt<6;bt++)if(Lt){St?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,0,0,C[bt].width,C[bt].height,st,ht,C[bt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,vt,C[bt].width,C[bt].height,0,st,ht,C[bt].data);for(let $t=0;$t<Ot.length;$t++){let ln=Ot[$t].image[bt].image;St?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,$t+1,0,0,ln.width,ln.height,st,ht,ln.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,$t+1,vt,ln.width,ln.height,0,st,ht,ln.data)}}else{St?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,0,0,st,ht,C[bt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,vt,st,ht,C[bt]);for(let $t=0;$t<Ot.length;$t++){let Te=Ot[$t];St?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,$t+1,0,0,st,ht,Te.image[bt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,$t+1,vt,st,ht,Te.image[bt])}}}w(x)&&x.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),ft.__version=tt.version,x.onUpdate&&x.onUpdate(x)}A.__version=x.version}function ut(A,x,k,it,tt,ft){let mt=r.convert(k.format,k.colorSpace),K=r.convert(k.type),Q=b(k.internalFormat,mt,K,k.normalized,k.colorSpace),pt=n.get(x),Lt=n.get(k);if(Lt.__renderTarget=x,!pt.__hasExternalTextures){let C=Math.max(1,x.width>>ft),$=Math.max(1,x.height>>ft);tt===i.TEXTURE_3D||tt===i.TEXTURE_2D_ARRAY?e.texImage3D(tt,ft,Q,C,$,x.depth,0,mt,K,null):e.texImage2D(tt,ft,Q,C,$,0,mt,K,null)}e.bindFramebuffer(i.FRAMEBUFFER,A),dt(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,it,tt,Lt.__webglTexture,0,ue(x)):(tt===i.TEXTURE_2D||tt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&tt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,it,tt,Lt.__webglTexture,ft),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Rt(A,x,k){if(i.bindRenderbuffer(i.RENDERBUFFER,A),x.depthBuffer){let it=x.depthTexture,tt=it&&it.isDepthTexture?it.type:null,ft=m(x.stencilBuffer,tt),mt=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;dt(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ue(x),ft,x.width,x.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,ue(x),ft,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,ft,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,mt,i.RENDERBUFFER,A)}else{let it=x.textures;for(let tt=0;tt<it.length;tt++){let ft=it[tt],mt=r.convert(ft.format,ft.colorSpace),K=r.convert(ft.type),Q=b(ft.internalFormat,mt,K,ft.normalized,ft.colorSpace);dt(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ue(x),Q,x.width,x.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,ue(x),Q,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,Q,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function wt(A,x,k){let it=x.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,A),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let tt=n.get(x.depthTexture);tt.__renderTarget=x;let ft=it?x.depthTexture.image[0]:x.depthTexture.image;(!tt.__webglTexture||ft.width!==x.width||ft.height!==x.height)&&(ft.width=x.width,ft.height=x.height,x.depthTexture.needsUpdate=!0),it?lt(x.depthTexture,0):ct(x.depthTexture,0);let mt=tt.__webglTexture,K=ue(x),Q=it?i.TEXTURE_CUBE_MAP_POSITIVE_X+k:i.TEXTURE_2D,pt=x.depthTexture.format===In?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(x.depthTexture.format===bn)dt(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pt,Q,mt,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,pt,Q,mt,0);else if(x.depthTexture.format===In)dt(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pt,Q,mt,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,pt,Q,mt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Yt(A){let x=n.get(A),k=A.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==A.depthTexture){let it=A.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),it){let tt=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,it.removeEventListener("dispose",tt)};it.addEventListener("dispose",tt),x.__depthDisposeCallback=tt}x.__boundDepthTexture=it}if(A.depthTexture&&!x.__autoAllocateDepthBuffer)if(k)for(let it=0;it<6;it++)wt(x.__webglFramebuffer[it],A,it);else A.texture.mipmaps.length>0?wt(x.__webglFramebuffer[0],A,0):wt(x.__webglFramebuffer,A,0);else if(k){x.__webglDepthbuffer=[];for(let it=0;it<6;it++)if(e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[it]),x.__webglDepthbuffer[it]===void 0)x.__webglDepthbuffer[it]=i.createRenderbuffer(),Rt(x.__webglDepthbuffer[it],A,!1);else{let tt=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ft=x.__webglDepthbuffer[it];i.bindRenderbuffer(i.RENDERBUFFER,ft),i.framebufferRenderbuffer(i.FRAMEBUFFER,tt,i.RENDERBUFFER,ft)}}else if(A.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),Rt(x.__webglDepthbuffer,A,!1);else{let tt=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ft=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ft),i.framebufferRenderbuffer(i.FRAMEBUFFER,tt,i.RENDERBUFFER,ft)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function ie(A,x,k){let it=n.get(A);x!==void 0&&ut(it.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),k!==void 0&&Yt(A)}function oe(A){let x=A.texture,k=n.get(A),it=n.get(x);A.addEventListener("dispose",z),D(A);let tt=A.textures,ft=A.isWebGLCubeRenderTarget===!0,mt=tt.length>1;if(mt||(it.__webglTexture===void 0&&(it.__webglTexture=i.createTexture()),it.__version=x.version,a.memory.textures++),ft){k.__webglFramebuffer=[];for(let K=0;K<6;K++)if(x.mipmaps.length>0){k.__webglFramebuffer[K]=[];for(let Q=0;Q<x.mipmaps.length;Q++)k.__webglFramebuffer[K][Q]=i.createFramebuffer()}else k.__webglFramebuffer[K]=i.createFramebuffer()}else{if(x.mipmaps.length>0){k.__webglFramebuffer=[];for(let K=0;K<x.mipmaps.length;K++)k.__webglFramebuffer[K]=i.createFramebuffer()}else k.__webglFramebuffer=i.createFramebuffer();if(mt)for(let K=0,Q=tt.length;K<Q;K++){let pt=n.get(tt[K]);pt.__webglTexture===void 0&&(pt.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&dt(A)===!1){k.__webglMultisampledFramebuffer=i.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let K=0;K<tt.length;K++){let Q=tt[K];k.__webglColorRenderbuffer[K]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,k.__webglColorRenderbuffer[K]);let pt=r.convert(Q.format,Q.colorSpace),Lt=r.convert(Q.type),C=b(Q.internalFormat,pt,Lt,Q.normalized,Q.colorSpace,A.isXRRenderTarget===!0),$=ue(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,C,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.RENDERBUFFER,k.__webglColorRenderbuffer[K])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(k.__webglDepthRenderbuffer=i.createRenderbuffer(),Rt(k.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ft){e.bindTexture(i.TEXTURE_CUBE_MAP,it.__webglTexture),yt(i.TEXTURE_CUBE_MAP,x);for(let K=0;K<6;K++)if(x.mipmaps.length>0)for(let Q=0;Q<x.mipmaps.length;Q++)ut(k.__webglFramebuffer[K][Q],A,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,Q);else ut(k.__webglFramebuffer[K],A,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);w(x)?M(i.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),e.unbindTexture()}else if(mt){for(let K=0,Q=tt.length;K<Q;K++){let pt=tt[K],Lt=n.get(pt),C=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(C=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(C,Lt.__webglTexture),yt(C,pt),ut(k.__webglFramebuffer,A,pt,i.COLOR_ATTACHMENT0+K,C,0),w(pt)&&M(C)}e.unbindTexture()}else{let K=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(K=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(K,it.__webglTexture),yt(K,x),x.mipmaps.length>0)for(let Q=0;Q<x.mipmaps.length;Q++)ut(k.__webglFramebuffer[Q],A,x,i.COLOR_ATTACHMENT0,K,Q);else ut(k.__webglFramebuffer,A,x,i.COLOR_ATTACHMENT0,K,0);w(x)?M(K):x.mipmaps.length>0&&i.texParameteri(K,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),e.unbindTexture()}A.depthBuffer&&Yt(A)}function L(A){let x=A.textures;for(let k=0,it=x.length;k<it;k++){let tt=x[k];if(w(tt)&&tt.mipmapsAutoUpdate===!0){let ft=E(A),mt=n.get(tt).__webglTexture;e.bindTexture(ft,mt),M(ft),e.unbindTexture()}}}let be=[];function jt(A){if(A.samples>0){if(dt(A)===!1){let x=A.textures,k=A.width,it=A.height,tt=i.COLOR_BUFFER_BIT,ft=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,mt=n.get(A),K=x.length>1;if(K)for(let pt=0;pt<x.length;pt++)e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,mt.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,mt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,mt.__webglFramebuffer);for(let pt=0;pt<x.length;pt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(tt|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(tt|=i.STENCIL_BUFFER_BIT)),K){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,mt.__webglColorRenderbuffer[pt]);let Lt=n.get(x[pt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Lt,0)}i.blitFramebuffer(0,0,k,it,0,0,k,it,tt,i.NEAREST),l===!0&&(be.length=0,be.push(i.COLOR_ATTACHMENT0+pt),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&be.push(ft),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,be))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),K)for(let pt=0;pt<x.length;pt++){e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,mt.__webglColorRenderbuffer[pt]);let Lt=n.get(x[pt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,Lt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,mt.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){let x=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function ue(A){return Math.min(s.maxSamples,A.samples)}function dt(A){let x=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function ye(A){let x=a.render.frame;h.get(A)!==x&&(h.set(A,x),A.update())}function zt(A,x){let k=A.colorSpace,it=A.format,tt=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||k!==xi&&k!==Hn&&(ee.getTransfer(k)===he?(it!==xn||tt!==qe)&&Gt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):kt("WebGLTextures: Unsupported texture color space:",k)),x}function Xt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=It,this.resetTextureUnits=O,this.getTextureUnits=J,this.setTextureUnits=ot,this.setTexture2D=ct,this.setTexture2DArray=Mt,this.setTexture3D=Ct,this.setTextureCube=lt,this.rebindTextures=ie,this.setupRenderTarget=oe,this.updateRenderTargetMipmap=L,this.updateMultisampleRenderTarget=jt,this.setupDepthRenderbuffer=Yt,this.setupFrameBufferTexture=ut,this.useMultisampledRTT=dt,this.dispose=V}function t_(i,t){function e(n,s=Hn){let r,a=ee.getTransfer(s);if(n===qe)return i.UNSIGNED_BYTE;if(n===ja)return i.UNSIGNED_SHORT_4_4_4_4;if(n===to)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Kl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ql)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Jl)return i.BYTE;if(n===$l)return i.SHORT;if(n===us)return i.UNSIGNED_SHORT;if(n===Qa)return i.INT;if(n===gn)return i.UNSIGNED_INT;if(n===je)return i.FLOAT;if(n===_n)return i.HALF_FLOAT;if(n===jl)return i.ALPHA;if(n===tc)return i.RGB;if(n===xn)return i.RGBA;if(n===bn)return i.DEPTH_COMPONENT;if(n===In)return i.DEPTH_STENCIL;if(n===eo)return i.RED;if(n===no)return i.RED_INTEGER;if(n===oi)return i.RG;if(n===io)return i.RG_INTEGER;if(n===so)return i.RGBA_INTEGER;if(n===ur||n===dr||n===fr||n===pr)if(a===he)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ur)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===fr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===pr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ur)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===dr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===fr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===pr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ro||n===ao||n===oo||n===lo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ro)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ao)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===oo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===lo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===co||n===ho||n===uo||n===fo||n===po||n===mr||n===mo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===co||n===ho)return a===he?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===uo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===fo)return r.COMPRESSED_R11_EAC;if(n===po)return r.COMPRESSED_SIGNED_R11_EAC;if(n===mr)return r.COMPRESSED_RG11_EAC;if(n===mo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===go||n===_o||n===xo||n===vo||n===yo||n===Mo||n===So||n===bo||n===To||n===Ao||n===wo||n===Eo||n===Ro||n===Co)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===go)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===_o)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===xo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===vo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===yo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Mo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===So)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===bo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===To)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ao)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===wo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Eo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ro)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Co)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Po||n===Io||n===Lo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Po)return a===he?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Io)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Lo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Do||n===No||n===gr||n===Uo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Do)return r.COMPRESSED_RED_RGTC1_EXT;if(n===No)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===gr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Uo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ei?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var e_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,n_=`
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

}`,yc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Ys(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ke({vertexShader:e_,fragmentShader:n_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ne(new Si(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Mc=class extends Tn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,_=null,y=typeof XRWebGLBinding<"u",p=new yc,g={},T=e.getContextAttributes(),w=null,M=null,E=[],b=[],m=new at,S=null,D=null,R=new Ie;R.viewport=new pe;let U=new Ie;U.viewport=new pe;let z=[R,U],N=new Ja,B=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let ct=E[Y];return ct===void 0&&(ct=new Qi,E[Y]=ct),ct.getTargetRaySpace()},this.getControllerGrip=function(Y){let ct=E[Y];return ct===void 0&&(ct=new Qi,E[Y]=ct),ct.getGripSpace()},this.getHand=function(Y){let ct=E[Y];return ct===void 0&&(ct=new Qi,E[Y]=ct),ct.getHandSpace()};function Z(Y){let ct=b.indexOf(Y.inputSource);if(ct===-1)return;let Mt=E[ct];Mt!==void 0&&(Mt.update(Y.inputSource,Y.frame,c||a),Mt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function H(){s.removeEventListener("select",Z),s.removeEventListener("selectstart",Z),s.removeEventListener("selectend",Z),s.removeEventListener("squeeze",Z),s.removeEventListener("squeezestart",Z),s.removeEventListener("squeezeend",Z),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",j);for(let Y=0;Y<E.length;Y++){let ct=b[Y];ct!==null&&(b[Y]=null,E[Y].disconnect(ct))}B=null,V=null,p.reset();for(let Y in g)delete g[Y];if(t.setRenderTarget(w),f=null,u=null,d=null,s=null,M=null,It.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(m.width,m.height,!1),D!==null){let Y=D.camera;Y.fov=D.fov,Y.zoom=D.zoom,Y.updateProjectionMatrix(),D=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&Gt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&Gt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&y&&(d=new XRWebGLBinding(s,e)),d},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(w=t.getRenderTarget(),s.addEventListener("select",Z),s.addEventListener("selectstart",Z),s.addEventListener("selectend",Z),s.addEventListener("squeeze",Z),s.addEventListener("squeezestart",Z),s.addEventListener("squeezeend",Z),s.addEventListener("end",H),s.addEventListener("inputsourceschange",j),T.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(m),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let Mt=null,Ct=null,lt=null;T.depth&&(lt=T.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Mt=T.stencil?In:bn,Ct=T.stencil?Ei:gn);let Et={colorFormat:e.RGBA8,depthFormat:lt,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(Et),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new $e(u.textureWidth,u.textureHeight,{format:xn,type:qe,depthTexture:new Gn(u.textureWidth,u.textureHeight,Ct,void 0,void 0,void 0,void 0,void 0,void 0,Mt),stencilBuffer:T.stencil,colorSpace:t.outputColorSpace,samples:T.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Mt={antialias:T.antialias,alpha:!0,depth:T.depth,stencil:T.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,Mt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new $e(f.framebufferWidth,f.framebufferHeight,{format:xn,type:qe,colorSpace:t.outputColorSpace,stencilBuffer:T.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),It.setContext(s),It.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function j(Y){for(let ct=0;ct<Y.removed.length;ct++){let Mt=Y.removed[ct],Ct=b.indexOf(Mt);Ct>=0&&(b[Ct]=null,E[Ct].disconnect(Mt))}for(let ct=0;ct<Y.added.length;ct++){let Mt=Y.added[ct],Ct=b.indexOf(Mt);if(Ct===-1){for(let Et=0;Et<E.length;Et++)if(Et>=b.length){b.push(Mt),Ct=Et;break}else if(b[Et]===null){b[Et]=Mt,Ct=Et;break}if(Ct===-1)break}let lt=E[Ct];lt&&lt.connect(Mt)}}function F(Y,ct){ct===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(ct.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let ct=Y.near,Mt=Y.far;p.texture!==null&&(p.depthNear>0&&(ct=p.depthNear),p.depthFar>0&&(Mt=p.depthFar)),N.near=U.near=R.near=ct,N.far=U.far=R.far=Mt,(B!==N.near||V!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),B=N.near,V=N.far),N.layers.mask=Y.layers.mask|6,R.layers.mask=N.layers.mask&-5,U.layers.mask=N.layers.mask&-3;let Ct=Y.parent,lt=N.cameras;F(N,Ct);for(let Et=0;Et<lt.length;Et++)F(lt[Et],Ct);N.projectionMatrix.copy(R.projectionMatrix),N.projectionMatrixInverse.copy(R.projectionMatrixInverse),D===null&&Y.isPerspectiveCamera&&(D={camera:Y,fov:Y.fov,zoom:Y.zoom}),O(Y,N,Ct)};function O(Y,ct,Mt){Mt===null?Y.matrix.copy(ct.matrixWorld):(Y.matrix.copy(Mt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(ct.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(ct.projectionMatrix),Y.projectionMatrixInverse.copy(ct.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=va*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(Y){l=Y,u!==null&&(u.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(N)},this.getCameraTexture=function(Y){return g[Y]};let J=null;function ot(Y,ct){if(h=ct.getViewerPose(c||a),_=ct,h!==null){let Mt=h.views;f!==null&&(t.setRenderTargetFramebuffer(M,f.framebuffer),t.setRenderTarget(M));let Ct=!1;Mt.length!==N.cameras.length&&(N.cameras.length=0,Ct=!0);for(let Pt=0;Pt<Mt.length;Pt++){let yt=Mt[Pt],Dt=null;if(f!==null)Dt=f.getViewport(yt);else{let nt=d.getViewSubImage(u,yt);Dt=nt.viewport,Pt===0&&(t.setRenderTargetTextures(M,nt.colorTexture,nt.depthStencilTexture),t.setRenderTarget(M))}let X=z[Pt];X===void 0&&(X=new Ie,X.layers.enable(Pt),X.viewport=new pe,z[Pt]=X),X.matrix.fromArray(yt.transform.matrix),X.matrix.decompose(X.position,X.quaternion,X.scale),X.projectionMatrix.fromArray(yt.projectionMatrix),X.projectionMatrixInverse.copy(X.projectionMatrix).invert(),X.viewport.set(Dt.x,Dt.y,Dt.width,Dt.height),Pt===0&&(N.matrix.copy(X.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Ct===!0&&N.cameras.push(X)}let lt=s.enabledFeatures;if(lt&&lt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){d=n.getBinding();let Pt=d.getDepthInformation(Mt[0]);Pt&&Pt.isValid&&Pt.texture&&p.init(Pt,s.renderState)}if(lt&&lt.includes("camera-access")&&y){t.state.unbindTexture(),d=n.getBinding();for(let Pt=0;Pt<Mt.length;Pt++){let yt=Mt[Pt].camera;if(yt){let Dt=g[yt];Dt||(Dt=new Ys,g[yt]=Dt);let X=d.getCameraImage(yt);Dt.sourceTexture=X}}}}for(let Mt=0;Mt<E.length;Mt++){let Ct=b[Mt],lt=E[Mt];Ct!==null&&lt!==void 0&&lt.update(Ct,ct,c||a)}J&&J(Y,ct),ct.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ct}),_=null}let It=new Nu;It.setAnimationLoop(ot),this.setAnimationLoop=function(Y){J=Y},this.dispose=function(){}}},i_=new ce,Wu=new qt;Wu.set(-1,0,0,0,1,0,0,0,1);function s_(i,t){function e(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function n(p,g){g.color.getRGB(p.fogColor.value,oc(i)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,T,w,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),d(p,g)):g.isMeshPhongMaterial?(r(p,g),h(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),u(p,g),g.isMeshPhysicalMaterial&&f(p,g,M)):g.isMeshMatcapMaterial?(r(p,g),_(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),y(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?l(p,g,T,w):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,e(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===Ne&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,e(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===Ne&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,e(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,e(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let T=t.get(g),w=T.envMap,M=T.envMapRotation;w&&(p.envMap.value=w,p.envMapRotation.value.setFromMatrix4(i_.makeRotationFromEuler(M)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Wu),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,T,w){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*T,p.scale.value=w*.5,g.map&&(p.map.value=g.map,e(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function d(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function u(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function f(p,g,T){p.ior.value=g.ior,g.diffuseRoughness>0&&(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Ne&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=T.texture,p.transmissionSamplerSize.value.set(T.width,T.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,p.specularIntensityMapTransform))}function _(p,g){g.matcap&&(p.matcap.value=g.matcap)}function y(p,g){let T=t.get(g).light;p.referencePosition.value.setFromMatrixPosition(T.matrixWorld),p.nearDistance.value=T.shadow.camera.near,p.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function r_(i,t,e,n){let s={},r={};function a(T,w){let M=w.program;n.uniformBlockBinding(T,M,s[T.id])}function o(T,w){let M=s[T.id];M===void 0&&(_(T),M=l(T),s[T.id]=M,T.addEventListener("dispose",p));let E=w.program;n.updateUBOMapping(T,E);let b=t.render.frame;r[T.id]!==b&&(c(T),r[T.id]=b)}function l(T){let w=i.createBuffer(),M=T.__size,E=T.usage;return i.bindBuffer(i.UNIFORM_BUFFER,w),i.bufferData(i.UNIFORM_BUFFER,M,E),i.bindBuffer(i.UNIFORM_BUFFER,null),w}function c(T){let w=s[T.id],M=T.uniforms,E=T.__cache;i.bindBuffer(i.UNIFORM_BUFFER,w);for(let b=0,m=M.length;b<m;b++){let S=M[b];if(Array.isArray(S))for(let D=0,R=S.length;D<R;D++)h(S[D],b,D,E);else h(S,b,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(T,w,M,E){if(u(T,w,M,E)===!0){let b=T.__offset,m=T.value;if(Array.isArray(m)){let S=0;for(let D=0;D<m.length;D++){let R=m[D],U=y(R,!0);d(R,T.__data,S),S+=U.storage/Float32Array.BYTES_PER_ELEMENT}}else d(m,T.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,T.__data)}}function d(T,w,M){typeof T=="number"||typeof T=="boolean"?w[M]=T:T.isMatrix3?(w[M]=T.elements[0],w[M+1]=T.elements[1],w[M+2]=T.elements[2],w[M+3]=0,w[M+4]=T.elements[3],w[M+5]=T.elements[4],w[M+6]=T.elements[5],w[M+7]=0,w[M+8]=T.elements[6],w[M+9]=T.elements[7],w[M+10]=T.elements[8],w[M+11]=0):ArrayBuffer.isView(T)?w.set(T.subarray(0,w.length-M),M):T.toArray(w,M)}function u(T,w,M,E){let b=T.value,m=w+"_"+M;if(Array.isArray(b)){E[m]===void 0&&(E[m]=[]);let S=E[m],D=!1;for(let R=0;R<b.length;R++)f(b[R],S,R)===!0&&(D=!0);return D}return f(b,E,m)}function f(T,w,M){if(w[M]===void 0)return typeof T=="number"||typeof T=="boolean"?w[M]=T:ArrayBuffer.isView(T)?w[M]=T.slice():w[M]=T.clone(),!0;{let E=w[M];if(typeof T=="number"||typeof T=="boolean"){if(E!==T)return w[M]=T,!0}else{if(ArrayBuffer.isView(T))return!0;if(E.equals(T)===!1)return E.copy(T),!0}}return!1}function _(T){let w=T.uniforms,M=0,E=16;for(let m=0,S=w.length;m<S;m++){let D=Array.isArray(w[m])?w[m]:[w[m]];for(let R=0,U=D.length;R<U;R++){let z=D[R],N=Array.isArray(z.value)?z.value:[z.value],B=Array.isArray(w[m])||Array.isArray(z.value),V=M;for(let H=0,j=N.length;H<j;H++){let F=N[H],O=y(F,B),J=M%E,ot=J%O.boundary,It=J+ot;M+=ot,It!==0&&E-It<O.storage&&(M+=E-It),H===0&&(V=M),M+=O.storage}let Z=z.type==="int"?Int32Array:z.type==="uint"?Uint32Array:Float32Array;z.__data=new Z((M-V)/Float32Array.BYTES_PER_ELEMENT),z.__offset=V}}let b=M%E;return b>0&&(M+=E-b),T.__size=M,T.__cache={},this}function y(T,w){let M={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(M.boundary=4,M.storage=4):T.isVector2?(M.boundary=8,M.storage=8):T.isVector3||T.isColor?(M.boundary=16,M.storage=12):T.isVector4?(M.boundary=16,M.storage=16):T.isMatrix3?(M.boundary=16,M.storage=48):T.isMatrix4?(M.boundary=16,M.storage=64):T.isTexture?Gt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(T)?(M.boundary=16,M.storage=T.byteLength):Gt("WebGLRenderer: Unsupported uniform value type.",T),w===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function p(T){let w=T.target;w.removeEventListener("dispose",p),i.deleteBuffer(s[w.id]),delete s[w.id],delete r[w.id]}function g(){for(let T in s)i.deleteBuffer(s[T]);s={},r={}}return{bind:a,update:o,dispose:g}}var a_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ln=null;function o_(){return Ln===null&&(Ln=new Gs(a_,16,16,oi,_n),Ln.name="DFG_LUT",Ln.minFilter=Ve,Ln.magFilter=Ve,Ln.wrapS=Sn,Ln.wrapT=Sn,Ln.generateMipmaps=!1,Ln.needsUpdate=!0),Ln}var Vo=class{constructor(t={}){let{canvas:e=Qh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=qe}=t;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;let y=f,p=new Set([so,io,no]),g=new Set([qe,gn,us,Ei,ja,to]),T=new Uint32Array(4),w=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},E=null,b=null,m=[],S=[],D=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Pn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,U=!1,z=null,N=null,B=null,V=null;this._outputColorSpace=Je;let Z=0,H=0,j=null,F=-1,O=null,J=new pe,ot=new pe,It=null,Y=new Vt(0),ct=0,Mt=e.width,Ct=e.height,lt=1,Et=null,Jt=null,Pt=new pe(0,0,Mt,Ct),yt=new pe(0,0,Mt,Ct),Dt=!1,X=new $n,nt=new Ta,et=!1,xt=!1,ut=new ce,Rt=new P,wt=new pe,Yt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ie=!1;function oe(){return j===null?lt:1}let L=n;function be(v,I){return e.getContext(v,I)}let jt,ue,dt,ye,zt,Xt,A,x,k,it,tt,ft,mt,K,Q,pt,Lt,C,$,st,ht,vt,St;try{let v={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Zt,!1),e.addEventListener("webglcontextrestored",Ot,!1),e.addEventListener("webglcontextcreationerror",bt,!1),L===null){let I="webgl2";if(L=be(I,v),L===null)throw be(I)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ht()}catch(v){throw e.removeEventListener("webglcontextlost",Zt,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),kt("WebGLRenderer: "+v.message),v}function Ht(){jt=new xg(L),jt.init(),ht=new t_(L,jt),ue=new og(L,jt,t,ht),dt=new Q0(L,jt),ue.reversedDepthBuffer&&u&&dt.buffers.depth.setReversed(!0),N=L.createFramebuffer(),B=L.createFramebuffer(),V=L.createFramebuffer(),ye=new Mg(L),zt=new B0,Xt=new j0(L,jt,dt,zt,ue,ht,ye),A=new _g(R),x=new yf(L),vt=new rg(L,x),k=new vg(L,x,ye,vt),it=new bg(L,k,x,vt,ye),C=new Sg(L,ue,Xt),Q=new lg(zt),tt=new O0(R,A,jt,ue,vt,Q),ft=new s_(R,zt),mt=new k0,K=new q0(jt),Lt=new sg(R,A,dt,it,_,l),pt=new K0(R,it,ue),St=new r_(L,ye,ue,dt),$=new ag(L,jt,ye),st=new yg(L,jt,ye),ye.programs=tt.programs,R.capabilities=ue,R.extensions=jt,R.properties=zt,R.renderLists=mt,R.shadowMap=pt,R.state=dt,R.info=ye}y!==qe&&(D=new Ag(y,e.width,e.height,o,s,r));let rt=new Mc(R,L);this.xr=rt,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let v=jt.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){let v=jt.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return lt},this.setPixelRatio=function(v){v===void 0||v===lt||(lt=v,this.setSize(Mt,Ct,!1))},this.getSize=function(v){return v.set(Mt,Ct)},this.setSize=function(v,I,q=!0){if(rt.isPresenting){Gt("WebGLRenderer: Can't change size while VR device is presenting.");return}Mt=v,Ct=I,e.width=Math.floor(v*lt),e.height=Math.floor(I*lt),q===!0&&(e.style.width=v+"px",e.style.height=I+"px"),D!==null&&D.setSize(e.width,e.height),this.setViewport(0,0,v,I)},this.getDrawingBufferSize=function(v){return v.set(Mt*lt,Ct*lt).floor()},this.setDrawingBufferSize=function(v,I,q){Mt=v,Ct=I,lt=q,e.width=Math.floor(v*q),e.height=Math.floor(I*q),D!==null&&D.setSize(e.width,e.height),this.setViewport(0,0,v,I)},this.setEffects=function(v){if(y===qe){kt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(v){for(let I=0;I<v.length;I++)if(v[I].isOutputPass===!0){Gt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}D.setEffects(v||[])},this.getCurrentViewport=function(v){return v.copy(J)},this.getViewport=function(v){return v.copy(Pt)},this.setViewport=function(v,I,q,G){v.isVector4?Pt.set(v.x,v.y,v.z,v.w):Pt.set(v,I,q,G),dt.viewport(J.copy(Pt).multiplyScalar(oe()).round())},this.getScissor=function(v){return v.copy(yt)},this.setScissor=function(v,I,q,G){v.isVector4?yt.set(v.x,v.y,v.z,v.w):yt.set(v,I,q,G),dt.scissor(ot.copy(yt).multiplyScalar(oe()).round())},this.getScissorTest=function(){return Dt},this.setScissorTest=function(v){dt.setScissorTest(Dt=v)},this.setOpaqueSort=function(v){Et=v},this.setTransparentSort=function(v){Jt=v},this.getClearColor=function(v){return v.copy(Lt.getClearColor())},this.setClearColor=function(){Lt.setClearColor(...arguments)},this.getClearAlpha=function(){return Lt.getClearAlpha()},this.setClearAlpha=function(){Lt.setClearAlpha(...arguments)},this.clear=function(v=!0,I=!0,q=!0){let G=0;if(v){let W=!1;if(j!==null){let gt=j.texture.format;W=p.has(gt)}if(W){let gt=j.texture.type,Nt=g.has(gt),_t=Lt.getClearColor(),At=Lt.getClearAlpha(),Bt=_t.r,Wt=_t.g,se=_t.b;Nt?(T[0]=Bt,T[1]=Wt,T[2]=se,T[3]=At,L.clearBufferuiv(L.COLOR,0,T)):(w[0]=Bt,w[1]=Wt,w[2]=se,w[3]=At,L.clearBufferiv(L.COLOR,0,w))}else G|=L.COLOR_BUFFER_BIT}I&&(G|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(G|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&L.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(v){v.setRenderer(this),z=v},this.dispose=function(){e.removeEventListener("webglcontextlost",Zt,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),D!==null&&D.dispose(),Lt.dispose(),mt.dispose(),K.dispose(),Xt.dispose(),zt.dispose(),A.dispose(),it.dispose(),k.dispose(),vt.dispose(),St.dispose(),tt.dispose(),rt.dispose(),rt.removeEventListener("sessionstart",bc),rt.removeEventListener("sessionend",Tc),ci.stop()};function Zt(v){v.preventDefault(),Us("WebGLRenderer: Context Lost."),U=!0}function Ot(){Us("WebGLRenderer: Context Restored."),U=!1;let v=ye.autoReset,I=pt.enabled,q=pt.autoUpdate,G=pt.needsUpdate,W=pt.type;Ht(),ye.autoReset=v,pt.enabled=I,pt.autoUpdate=q,pt.needsUpdate=G,pt.type=W}function bt(v){kt("WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function $t(v){let I=v.target;I.removeEventListener("dispose",$t),Te(I)}function Te(v){ln(v),zt.remove(v)}function ln(v){let I=zt.get(v).programs;I!==void 0&&(I.forEach(function(q){tt.releaseProgram(q)}),(v.isShaderMaterial||v.isNodeMaterial)&&tt.releaseShaderCache(v))}this.renderBufferDirect=function(v,I,q,G,W,gt){I===null&&(I=Yt);let Nt=W.isMesh&&W.matrixWorld.determinantAffine()<0,_t=rd(v,I,q,G,W);dt.setMaterial(G,Nt);let At=q.index,Bt=1;if(G.wireframe===!0){if(At=k.getWireframeAttribute(q),At===void 0)return;Bt=2}let Wt=q.drawRange,se=q.attributes.position,Ft=Wt.start*Bt,te=(Wt.start+Wt.count)*Bt;gt!==null&&(Ft=Math.max(Ft,gt.start*Bt),te=Math.min(te,(gt.start+gt.count)*Bt)),At!==null?(Ft=Math.max(Ft,0),te=Math.min(te,At.count)):se!=null&&(Ft=Math.max(Ft,0),te=Math.min(te,se.count));let Me=te-Ft;if(Me<0||Me===1/0)return;vt.setup(W,G,_t,q,At);let fe,de=$;if(At!==null&&(fe=x.get(At),de=st,de.setIndex(fe)),W.isMesh)G.wireframe===!0?(dt.setLineWidth(G.wireframeLinewidth*oe()),de.setMode(L.LINES)):de.setMode(L.TRIANGLES);else if(W.isLine){let Ue=G.linewidth;Ue===void 0&&(Ue=1),dt.setLineWidth(Ue*oe()),W.isLineSegments?de.setMode(L.LINES):W.isLineLoop?de.setMode(L.LINE_LOOP):de.setMode(L.LINE_STRIP)}else W.isPoints?de.setMode(L.POINTS):W.isSprite&&de.setMode(L.TRIANGLES);if(W.isBatchedMesh)if(jt.get("WEBGL_multi_draw"))de.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let Ue=W._multiDrawStarts,Ut=W._multiDrawCounts,ke=W._multiDrawCount,le=At?x.get(At).bytesPerElement:1,hi=zt.get(G).currentProgram.getUniforms();for(let Fe=0;Fe<ke;Fe++)hi.setValue(L,"_gl_DrawID",Fe),de.render(Ue[Fe]/le,Ut[Fe])}else if(W.isInstancedMesh)de.renderInstances(Ft,Me,W.count);else if(q.isInstancedBufferGeometry){let Ue=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Ut=Math.min(q.instanceCount,Ue);de.renderInstances(Ft,Me,Ut)}else de.render(Ft,Me)};function Sc(v,I,q,G){z!==null&&v.isNodeMaterial&&z.setObject(G,v),et===!0&&Q.setState(v,q,!1),v.transparent===!0&&v.side===an&&v.forceSinglePass===!1?(v.side=Ne,v.needsUpdate=!0,xs(v,I,G),v.side=ri,v.needsUpdate=!0,xs(v,I,G),v.side=an):xs(v,I,G)}this.compile=function(v,I,q=null){q===null&&(q=v),z!==null&&z.renderStart(v,I,q),b=K.get(q),b.init(I),S.push(b),q.traverseVisible(function(W){W.isLight&&W.layers.test(I.layers)&&(b.pushLight(W),W.castShadow&&b.pushShadow(W))}),v!==q&&v.traverseVisible(function(W){W.isLight&&W.layers.test(I.layers)&&(b.pushLight(W),W.castShadow&&b.pushShadow(W))}),b.setupLights(),z!==null&&z.updateLights(b.state.lightsArray),xt=this.localClippingEnabled,et=Q.init(this.clippingPlanes,xt),et===!0&&Q.setGlobalState(this.clippingPlanes,I),z!==null&&pt.render(b.state.shadowsArray,q,I);let G=new Set;return v.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let gt=W.material;if(gt)if(Array.isArray(gt))for(let Nt=0;Nt<gt.length;Nt++){let _t=gt[Nt];Sc(_t,q,I,W),G.add(_t)}else Sc(gt,q,I,W),G.add(gt)}),b=S.pop(),z!==null&&z.renderEnd(),G},this.compileAsync=function(v,I,q=null){let G=this.compile(v,I,q);return new Promise(W=>{function gt(){if(G.forEach(function(Nt){let At=zt.get(Nt).currentProgram;(At===void 0||At.isReady())&&G.delete(Nt)}),G.size===0){W(v);return}setTimeout(gt,10)}jt.get("KHR_parallel_shader_compile")!==null?gt():setTimeout(gt,10)})};let Yo=null;function id(v){Yo&&Yo(v)}function bc(){ci.stop()}function Tc(){ci.start()}let ci=new Nu;ci.setAnimationLoop(id),typeof self<"u"&&ci.setContext(self),this.setAnimationLoop=function(v){Yo=v,rt.setAnimationLoop(v),v===null?ci.stop():ci.start()},rt.addEventListener("sessionstart",bc),rt.addEventListener("sessionend",Tc),this.render=function(v,I){if(I!==void 0&&I.isCamera!==!0){kt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;z!==null&&z.renderStart(v,I);let q=rt.enabled===!0&&rt.isPresenting===!0,G=D!==null&&(j===null||q)&&D.begin(R,j);if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),rt.enabled===!0&&rt.isPresenting===!0&&(D===null||D.isCompositing()===!1)&&(rt.cameraAutoUpdate===!0&&rt.updateCamera(I),I=rt.getCamera()),v.isScene===!0&&v.onBeforeRender(R,v,I,j),b=K.get(v,S.length),b.init(I),b.state.textureUnits=Xt.getTextureUnits(),S.push(b),ut.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),I.isArrayCamera?nt.setFromArrayCamera(I):X.setFromProjectionMatrix(ut,en,I.reversedDepth),xt=this.localClippingEnabled,et=Q.init(this.clippingPlanes,xt),E=mt.get(v,m.length),E.init(),m.push(E),this.info.render.frame++,rt.enabled===!0&&rt.isPresenting===!0){let Nt=R.xr.getDepthSensingMesh();Nt!==null&&Zo(Nt,I,-1/0,R.sortObjects)}Zo(v,I,0,R.sortObjects),E.finish(),z!==null&&z.updateLights(b.state.lightsArray),R.sortObjects===!0&&E.sort(Et,Jt),ie=rt.enabled===!1||rt.isPresenting===!1||rt.hasDepthSensing()===!1,ie&&Lt.addToRenderList(E,v),this.info.autoReset===!0&&this.info.reset(),et===!0&&Q.beginShadows();let W=b.state.shadowsArray;if(pt.render(W,v,I),et===!0&&Q.endShadows(),(G&&D.hasRenderPass())===!1){let Nt=E.opaque,_t=E.transmissive;if(b.setupLights(),I.isArrayCamera){let At=I.cameras;if(_t.length>0)for(let Bt=0,Wt=At.length;Bt<Wt;Bt++){let se=At[Bt];wc(Nt,_t,v,se)}ie&&Lt.render(v);for(let Bt=0,Wt=At.length;Bt<Wt;Bt++){let se=At[Bt];Ac(E,v,se,se.viewport)}}else _t.length>0&&wc(Nt,_t,v,I),ie&&Lt.render(v),Ac(E,v,I)}j!==null&&H===0&&(Xt.updateMultisampleRenderTarget(j),Xt.updateRenderTargetMipmap(j)),G&&D.end(R),v.isScene===!0&&v.onAfterRender(R,v,I),vt.resetDefaultState(),F=-1,O=null,S.pop(),S.length>0?(b=S[S.length-1],Xt.setTextureUnits(b.state.textureUnits),et===!0&&Q.setGlobalState(R.clippingPlanes,b.state.camera)):b=null,m.pop(),m.length>0?E=m[m.length-1]:E=null,z!==null&&z.renderEnd()};function Zo(v,I,q,G){if(v.visible===!1)return;if(v.layers.test(I.layers)){if(v.isGroup)q=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(I);else if(v.isLight)b.pushLight(v),v.castShadow&&b.pushShadow(v);else if(v.isSprite){let Nt=I.isArrayCamera?nt:X;if(!v.frustumCulled||v.intersectsFrustum(Nt)){G&&wt.setFromMatrixPosition(v.matrixWorld).applyMatrix4(ut);let _t=it.update(v),At=v.material;At.visible&&E.push(v,_t,At,q,wt.z,null,I)}}else if(v.isMesh||v.isLine||v.isPoints){let Nt=I.isArrayCamera?nt:X;if(!v.frustumCulled||v.intersectsFrustum(Nt)){let _t=it.update(v),At=v.material;if(G&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),wt.copy(v.boundingSphere.center)):(_t.boundingSphere===null&&_t.computeBoundingSphere(),wt.copy(_t.boundingSphere.center)),wt.applyMatrix4(v.matrixWorld).applyMatrix4(ut)),Array.isArray(At)){let Bt=_t.groups;for(let Wt=0,se=Bt.length;Wt<se;Wt++){let Ft=Bt[Wt],te=At[Ft.materialIndex];te&&te.visible&&E.push(v,_t,te,q,wt.z,Ft,I)}}else At.visible&&E.push(v,_t,At,q,wt.z,null,I)}}}let gt=v.children;for(let Nt=0,_t=gt.length;Nt<_t;Nt++)Zo(gt[Nt],I,q,G)}function Ac(v,I,q,G){let{opaque:W,transmissive:gt,transparent:Nt}=v;b.setupLightsView(q),et===!0&&Q.setGlobalState(R.clippingPlanes,q),G&&dt.viewport(J.copy(G)),W.length>0&&Tr(W,I,q),gt.length>0&&Tr(gt,I,q),Nt.length>0&&Tr(Nt,I,q),dt.buffers.depth.setTest(!0),dt.buffers.depth.setMask(!0),dt.buffers.color.setMask(!0),dt.setPolygonOffset(!1)}function wc(v,I,q,G){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[G.id]===void 0){let Ft=jt.has("EXT_color_buffer_half_float")||jt.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[G.id]=new $e(1,1,{generateMipmaps:!0,type:Ft?_n:qe,minFilter:wi,samples:Math.max(4,ue.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ee.workingColorSpace})}let gt=b.state.transmissionRenderTarget[G.id],Nt=G.viewport||J;gt.setSize(Nt.z*R.transmissionResolutionScale,Nt.w*R.transmissionResolutionScale);let _t=R.getRenderTarget(),At=R.getActiveCubeFace(),Bt=R.getActiveMipmapLevel();R.setRenderTarget(gt),R.getClearColor(Y),ct=R.getClearAlpha(),ct<1&&R.setClearColor(16777215,.5),R.clear(),ie&&Lt.render(q);let Wt=R.toneMapping;R.toneMapping=Pn;let se=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),b.setupLightsView(G),et===!0&&Q.setGlobalState(R.clippingPlanes,G),Tr(v,q,G),Xt.updateMultisampleRenderTarget(gt),Xt.updateRenderTargetMipmap(gt),jt.has("WEBGL_multisampled_render_to_texture")===!1){let Ft=!1;for(let te=0,Me=I.length;te<Me;te++){let fe=I[te],{object:de,geometry:Ue,material:Ut,group:ke}=fe;if(Ut.side===an&&de.layers.test(G.layers)){let le=Ut.side;Ut.side=Ne,Ut.needsUpdate=!0,Ec(de,q,G,Ue,Ut,ke),Ut.side=le,Ut.needsUpdate=!0,Ft=!0}}Ft===!0&&(Xt.updateMultisampleRenderTarget(gt),Xt.updateRenderTargetMipmap(gt))}R.setRenderTarget(_t,At,Bt),R.setClearColor(Y,ct),se!==void 0&&(G.viewport=se),R.toneMapping=Wt}function Tr(v,I,q){let G=I.isScene===!0?I.overrideMaterial:null;for(let W=0,gt=v.length;W<gt;W++){let Nt=v[W],{object:_t,geometry:At,group:Bt}=Nt,Wt=Nt.material;Wt.allowOverride===!0&&G!==null&&(Wt=G),_t.layers.test(q.layers)&&Ec(_t,I,q,At,Wt,Bt)}}function Ec(v,I,q,G,W,gt){z!==null&&W.isNodeMaterial&&z.setObject(v,W),v.onBeforeRender(R,I,q,G,W,gt),v.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),W.onBeforeRender(R,I,q,G,v,gt),W.transparent===!0&&W.side===an&&W.forceSinglePass===!1?(W.side=Ne,W.needsUpdate=!0,R.renderBufferDirect(q,I,G,W,v,gt),W.side=ri,W.needsUpdate=!0,R.renderBufferDirect(q,I,G,W,v,gt),W.side=an):R.renderBufferDirect(q,I,G,W,v,gt),v.onAfterRender(R,I,q,G,W,gt)}function Rc(v){let I=0;for(let q of v)q.texture!==null&&I++;return I}function xs(v,I,q){I.isScene!==!0&&(I=Yt);let G=zt.get(v),W=b.state.lights,gt=b.state.shadowsArray,Nt=W.state.version,_t=tt.getParameters(v,W.state,gt,I,q,b.state.lightProbeGridArray),At=tt.getProgramCacheKey(_t),Bt=G.programs;G.environment=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?I.environment:null,G.fog=I.fog;let Wt=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap;G.envMap=A.get(v.envMap||G.environment,Wt),G.envMapRotation=G.environment!==null&&v.envMap===null?I.environmentRotation:v.envMapRotation,Bt===void 0&&(v.addEventListener("dispose",$t),Bt=new Map,G.programs=Bt,G.programVariants=new Map);let se=Bt.get(At);if(se!==void 0){if(G.currentProgram===se&&G.lightsStateVersion===Nt)return Pc(v,_t),se}else _t.uniforms=tt.getUniforms(v),z!==null&&v.isNodeMaterial&&z.build(v,q,_t),v.onBeforeCompile(_t,R),se=tt.acquireProgram(_t,At),Bt.set(At,se),G.uniforms=_t.uniforms;let Ft=G.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(Ft.clippingPlanes=Q.uniform),Pc(v,_t),G.needsLights=od(v),G.lightsStateVersion=Nt,G.needsLights&&(Ft.ambientLightColor.value=W.state.ambient,Ft.sunLights.value=W.state.sun,Ft.sunLightShadows.value=W.state.sunShadow,Ft.directionalLights.value=W.state.directional,Ft.directionalLightShadows.value=W.state.directionalShadow,Ft.spotLights.value=W.state.spot,Ft.spotLightShadows.value=W.state.spotShadow,Ft.rectAreaLights.value=W.state.rectArea,Ft.ltc_1.value=W.state.rectAreaLTC1,Ft.ltc_2.value=W.state.rectAreaLTC2,Ft.pointLights.value=W.state.point,Ft.pointLightShadows.value=W.state.pointShadow,Ft.hemisphereLights.value=W.state.hemi,Ft.sunShadowMatrix.value=W.state.sunShadowMatrix,Ft.sunShadowCascade.value=W.state.sunShadowCascade,Ft.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Ft.spotLightMatrix.value=W.state.spotLightMatrix,Ft.spotLightMap.value=W.state.spotLightMap,Ft.pointShadowMatrix.value=W.state.pointShadowMatrix),G.numLightProbeGrids=Rc(b.state.lightProbeGridArray),G.currentProgram=se,G.uniformsList=null,se}function sd(v,I,q,G,W){let gt=zt.get(v),Nt=gt.currentProgram.id+","+G+","+W,_t=gt.programVariants.get(Nt);return _t===void 0?(_t=xs(v,I,q),gt.programVariants.set(Nt,_t)):(gt.currentProgram=_t,gt.uniformsList=null,gt.outputColorSpace=G,gt.toneMapping=W),_t}function Cc(v){if(v.uniformsList===null){let I=v.currentProgram.getUniforms();v.uniformsList=ds.seqWithValue(I.seq,v.uniforms)}return v.uniformsList}function Pc(v,I){let q=zt.get(v);q.outputColorSpace=I.outputColorSpace,q.batching=I.batching,q.batchingColor=I.batchingColor,q.instancing=I.instancing,q.instancingColor=I.instancingColor,q.instancingMorph=I.instancingMorph,q.skinning=I.skinning,q.morphTargets=I.morphTargets,q.morphNormals=I.morphNormals,q.morphColors=I.morphColors,q.morphTargetsCount=I.morphTargetsCount,q.numClippingPlanes=I.numClippingPlanes,q.numIntersection=I.numClipIntersection,q.vertexAlphas=I.vertexAlphas,q.vertexTangents=I.vertexTangents,q.toneMapping=I.toneMapping}function rd(v,I,q,G,W){I.isScene!==!0&&(I=Yt),Xt.resetTextureUnits();let gt=I.fog,Nt=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?I.environment:null,_t=j===null?R.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:ee.workingColorSpace,At=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,Bt=A.get(G.envMap||Nt,At),Wt=G.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,se=!!q.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Ft=!!q.morphAttributes.position,te=!!q.morphAttributes.normal,Me=!!q.morphAttributes.color,fe=Pn;G.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(fe=R.toneMapping);let de=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Ue=de!==void 0?de.length:0,Ut=zt.get(G),ke=b.state.lights;if(et===!0&&(xt===!0||v!==O)){let me=v===O&&G.id===F;Q.setState(G,v,me)}let le=!1,hi=!1;G.version===Ut.__version?Ut.needsLights&&Ut.lightsStateVersion!==ke.state.version||W.isBatchedMesh&&Ut.batching===!1||!W.isBatchedMesh&&Ut.batching===!0||W.isBatchedMesh&&Ut.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&Ut.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&Ut.instancing===!1||!W.isInstancedMesh&&Ut.instancing===!0||W.isSkinnedMesh&&Ut.skinning===!1||!W.isSkinnedMesh&&Ut.skinning===!0||W.isInstancedMesh&&Ut.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&Ut.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&Ut.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&Ut.instancingMorph===!1&&W.morphTexture!==null||Ut.envMap!==Bt||G.fog===!0&&Ut.fog!==gt||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==Q.numPlanes||Ut.numIntersection!==Q.numIntersection)||Ut.vertexAlphas!==Wt||Ut.vertexTangents!==se||Ut.morphTargets!==Ft||Ut.morphNormals!==te||Ut.morphColors!==Me||Ut.morphTargetsCount!==Ue||Ut.numLightProbeGrids!==Rc(b.state.lightProbeGridArray)?le=!0:(Ut.outputColorSpace!==_t||Ut.toneMapping!==fe)&&(hi=!0):(le=!0,Ut.__version=G.version);let Fe=Ut.currentProgram;(le===!0||hi===!0)&&(Fe=hi===!0?sd(G,I,W,_t,fe):xs(G,I,W),z&&G.isNodeMaterial&&z.onUpdateProgram(G,Fe,Ut));let Ar=!1,Wn=!1,ui=!1,re=Fe.getUniforms(),Ce=Ut.uniforms;if(dt.useProgram(Fe.program)&&(Ar=!0,Wn=!0,ui=!0),G.id!==F&&(F=G.id,Wn=!0),Ar||O!==v){dt.buffers.depth.getReversed()&&v.reversedDepth!==!0&&(v._reversedDepth=!0,v.updateProjectionMatrix()),re.setValue(L,"projectionMatrix",v.projectionMatrix),re.setValue(L,"viewMatrix",v.matrixWorldInverse);let we=re.map.cameraPosition;we!==void 0&&we.setValue(L,Rt.setFromMatrixPosition(v.matrixWorld)),ue.logarithmicDepthBuffer&&re.setValue(L,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&re.setValue(L,"isOrthographic",v.isOrthographicCamera===!0),O!==v&&(O=v,Wn=!0,ui=!0)}if(Ut.needsLights&&(ke.state.sunShadowMap.length>0&&re.setValue(L,"sunShadowMap",ke.state.sunShadowMap,Xt),ke.state.directionalShadowMap.length>0&&re.setValue(L,"directionalShadowMap",ke.state.directionalShadowMap,Xt),ke.state.spotShadowMap.length>0&&re.setValue(L,"spotShadowMap",ke.state.spotShadowMap,Xt),ke.state.pointShadowMap.length>0&&re.setValue(L,"pointShadowMap",ke.state.pointShadowMap,Xt)),W.isSkinnedMesh){re.setOptional(L,W,"bindMatrix"),re.setOptional(L,W,"bindMatrixInverse");let me=W.skeleton;me&&(me.boneTexture===null&&me.computeBoneTexture(),re.setValue(L,"boneTexture",me.boneTexture,Xt))}W.isBatchedMesh&&(re.setOptional(L,W,"batchingTexture"),re.setValue(L,"batchingTexture",W._matricesTexture,Xt),re.setOptional(L,W,"batchingIdTexture"),re.setValue(L,"batchingIdTexture",W._indirectTexture,Xt),re.setOptional(L,W,"batchingColorTexture"),W._colorsTexture!==null&&re.setValue(L,"batchingColorTexture",W._colorsTexture,Xt));let cn=q.morphAttributes;if((cn.position!==void 0||cn.normal!==void 0||cn.color!==void 0)&&C.update(W,q,Fe),(Wn||Ut.receiveShadow!==W.receiveShadow)&&(Ut.receiveShadow=W.receiveShadow,re.setValue(L,"receiveShadow",W.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&I.environment!==null&&(Ce.envMapIntensity.value=I.environmentIntensity),Ce.dfgLUT!==void 0&&(Ce.dfgLUT.value=o_()),Wn){if(re.setValue(L,"toneMappingExposure",R.toneMappingExposure),Ut.needsLights&&ad(Ce,ui),gt&&G.fog===!0&&ft.refreshFogUniforms(Ce,gt),ft.refreshMaterialUniforms(Ce,G,lt,Ct,b.state.transmissionRenderTarget[v.id]),Ut.needsLights&&Ut.numLightProbeGrids>0){let me=M,we=0;for(let vn of b.state.lightProbeGridArray)vn.texture!==null&&(me.textures[we]=vn.texture,me.min[we]=vn.boundingBox.min,me.max[we]=vn.boundingBox.max,me.resolution[we]=vn.resolution,me.intensity[we]=vn.intensity,we++);for(let vn in me)me[vn].length=we;Ce.probesSH.value=me.textures,Ce.probesMin.value=me.min,Ce.probesMax.value=me.max,Ce.probesResolution.value=me.resolution,Ce.probesIntensity.value=me.intensity}ds.upload(L,Cc(Ut),Ce,Xt)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(ds.upload(L,Cc(Ut),Ce,Xt),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&re.setValue(L,"center",W.center),re.setValue(L,"modelViewMatrix",W.modelViewMatrix),re.setValue(L,"normalMatrix",W.normalMatrix),re.setValue(L,"modelMatrix",W.matrixWorld),G.uniformsGroups!==void 0){let me=G.uniformsGroups;for(let we=0,vn=me.length;we<vn;we++){let Lc=me[we];St.update(Lc,Fe),St.bind(Lc,Fe)}}return Fe}function ad(v,I){v.ambientLightColor.needsUpdate=I,v.sunLights.needsUpdate=I,v.sunLightShadows.needsUpdate=I,v.directionalLights.needsUpdate=I,v.directionalLightShadows.needsUpdate=I,v.pointLights.needsUpdate=I,v.pointLightShadows.needsUpdate=I,v.spotLights.needsUpdate=I,v.spotLightShadows.needsUpdate=I,v.rectAreaLights.needsUpdate=I,v.hemisphereLights.needsUpdate=I}function od(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return Z},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(v,I,q){let G=zt.get(v);G.__autoAllocateDepthBuffer=v.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),zt.get(v.texture).__webglTexture=I,zt.get(v.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:q,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(v,I){let q=zt.get(v);q.__webglFramebuffer=I,q.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(v,I=0,q=0){j=v,Z=I,H=q;let G=null,W=!1,gt=!1;if(v){let _t=zt.get(v);if(_t.__useDefaultFramebuffer!==void 0){dt.bindFramebuffer(L.FRAMEBUFFER,_t.__webglFramebuffer),J.copy(v.viewport),ot.copy(v.scissor),It=v.scissorTest,dt.viewport(J),dt.scissor(ot),dt.setScissorTest(It),F=-1;return}else if(_t.__webglFramebuffer===void 0)Xt.setupRenderTarget(v);else if(_t.__hasExternalTextures)Xt.rebindTextures(v,zt.get(v.texture).__webglTexture,zt.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){let Wt=v.depthTexture;if(_t.__boundDepthTexture!==Wt){if(Wt!==null&&zt.has(Wt)&&(v.width!==Wt.image.width||v.height!==Wt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Xt.setupDepthRenderbuffer(v)}}let At=v.texture;(At.isData3DTexture||At.isDataArrayTexture||At.isCompressedArrayTexture)&&(gt=!0);let Bt=zt.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(Bt[I])?G=Bt[I][q]:G=Bt[I],W=!0):v.samples>0&&Xt.useMultisampledRTT(v)===!1?G=zt.get(v).__webglMultisampledFramebuffer:Array.isArray(Bt)?G=Bt[q]:G=Bt,J.copy(v.viewport),ot.copy(v.scissor),It=v.scissorTest}else J.copy(Pt).multiplyScalar(lt).round(),ot.copy(yt).multiplyScalar(lt).round(),It=Dt;if(q!==0&&(G=N),dt.bindFramebuffer(L.FRAMEBUFFER,G)&&dt.drawBuffers(v,G),dt.viewport(J),dt.scissor(ot),dt.setScissorTest(It),W){let _t=zt.get(v.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+I,_t.__webglTexture,q)}else if(gt){let _t=I;for(let At=0;At<v.textures.length;At++){let Bt=zt.get(v.textures[At]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+At,Bt.__webglTexture,q,_t)}}else if(v!==null&&q!==0){let _t=zt.get(v.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,_t.__webglTexture,q)}F=-1};function Ic(v){let I=zt.get(v);return(I.__readFormat!==v.format||I.__readType!==v.type)&&(I.__readFormat=v.format,I.__readType=v.type,I.__formatReadable=ue.textureFormatReadable(v.format),I.__typeReadable=ue.textureTypeReadable(v.type)),I}this.readRenderTargetPixels=function(v,I,q,G,W,gt,Nt,_t=0){if(!(v&&v.isWebGLRenderTarget)){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let At=zt.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&Nt!==void 0&&(At=At[Nt]),Array.isArray(At)&&(At=At[0]),At){let Bt=dt.getBoundFramebuffer(L.READ_FRAMEBUFFER);dt.bindFramebuffer(L.READ_FRAMEBUFFER,At);try{let Wt=v.textures[_t],se=Wt.format,Ft=Wt.type;v.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+_t);let te=Ic(Wt);if(te.__formatReadable===!1){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(te.__typeReadable===!1){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=v.width-G&&q>=0&&q<=v.height-W&&L.readPixels(I,q,G,W,ht.convert(se),ht.convert(Ft),gt)}finally{dt.bindFramebuffer(L.READ_FRAMEBUFFER,Bt)}}},this.readRenderTargetPixelsAsync=async function(v,I,q,G,W,gt,Nt,_t=0){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let At=zt.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&Nt!==void 0&&(At=At[Nt]),Array.isArray(At)&&(At=At[0]),At)if(I>=0&&I<=v.width-G&&q>=0&&q<=v.height-W){let Bt=dt.getBoundFramebuffer(L.READ_FRAMEBUFFER);dt.bindFramebuffer(L.READ_FRAMEBUFFER,At);let Wt=v.textures[_t],se=Wt.format,Ft=Wt.type;v.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+_t);let te=Ic(Wt);if(te.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(te.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Me=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Me),L.bufferData(L.PIXEL_PACK_BUFFER,gt.byteLength,L.STREAM_READ),L.readPixels(I,q,G,W,ht.convert(se),ht.convert(Ft),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),dt.bindFramebuffer(L.READ_FRAMEBUFFER,Bt);let fe=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await tu(L,fe,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Me),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,gt),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(Me),L.deleteSync(fe),gt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(v,I=null,q=0){let G=Math.pow(2,-q),W=Math.floor(v.image.width*G),gt=Math.floor(v.image.height*G),Nt=I!==null?I.x:0,_t=I!==null?I.y:0;Xt.setTexture2D(v,0),dt.activeTexture(L.TEXTURE0),L.copyTexSubImage2D(L.TEXTURE_2D,q,0,0,Nt,_t,W,gt),dt.unbindTexture()},this.copyTextureToTexture=function(v,I,q=null,G=null,W=0,gt=0){let Nt,_t,At,Bt,Wt,se,Ft,te,Me,fe=v.isCompressedTexture?v.mipmaps[gt]:v.image;if(q!==null)Nt=q.max.x-q.min.x,_t=q.max.y-q.min.y,At=q.isBox3?q.max.z-q.min.z:1,Bt=q.min.x,Wt=q.min.y,se=q.isBox3?q.min.z:0;else{let re=Math.pow(2,-W);Nt=Math.floor(v.width*re),_t=Math.floor(v.height*re),v.isDataArrayTexture?At=fe.depth:v.isData3DTexture?At=Math.floor(fe.depth*re):At=1,Bt=0,Wt=0,se=0}G!==null?(Ft=G.x,te=G.y,Me=G.z):(Ft=0,te=0,Me=0);let de=ht.convert(I.format),Ue=ht.convert(I.type),Ut;I.isData3DTexture?(Xt.setTexture3D(I,0),Ut=L.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(Xt.setTexture2DArray(I,0),Ut=L.TEXTURE_2D_ARRAY):(Xt.setTexture2D(I,0),Ut=L.TEXTURE_2D),dt.activeTexture(L.TEXTURE0),dt.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,I.flipY),dt.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),dt.pixelStorei(L.UNPACK_ALIGNMENT,I.unpackAlignment);let ke=dt.getParameter(L.UNPACK_ROW_LENGTH),le=dt.getParameter(L.UNPACK_IMAGE_HEIGHT),hi=dt.getParameter(L.UNPACK_SKIP_PIXELS),Fe=dt.getParameter(L.UNPACK_SKIP_ROWS),Ar=dt.getParameter(L.UNPACK_SKIP_IMAGES);dt.pixelStorei(L.UNPACK_ROW_LENGTH,fe.width),dt.pixelStorei(L.UNPACK_IMAGE_HEIGHT,fe.height),dt.pixelStorei(L.UNPACK_SKIP_PIXELS,Bt),dt.pixelStorei(L.UNPACK_SKIP_ROWS,Wt),dt.pixelStorei(L.UNPACK_SKIP_IMAGES,se);let Wn=v.isDataArrayTexture||v.isData3DTexture,ui=I.isDataArrayTexture||I.isData3DTexture;if(v.isDepthTexture){let re=zt.get(v),Ce=zt.get(I),cn=zt.get(re.__renderTarget),me=zt.get(Ce.__renderTarget);dt.bindFramebuffer(L.READ_FRAMEBUFFER,cn.__webglFramebuffer),dt.bindFramebuffer(L.DRAW_FRAMEBUFFER,me.__webglFramebuffer);for(let we=0;we<At;we++)Wn&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,zt.get(v).__webglTexture,W,se+we),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,zt.get(I).__webglTexture,gt,Me+we)),L.blitFramebuffer(Bt,Wt,Bt+Nt,Wt+_t,Ft,te,Ft+Nt,te+_t,L.DEPTH_BUFFER_BIT,L.NEAREST);dt.bindFramebuffer(L.READ_FRAMEBUFFER,null),dt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(W!==0||v.isRenderTargetTexture||zt.has(v)){let re=zt.get(v),Ce=zt.get(I);dt.bindFramebuffer(L.READ_FRAMEBUFFER,B),dt.bindFramebuffer(L.DRAW_FRAMEBUFFER,V);for(let cn=0;cn<At;cn++)Wn?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,re.__webglTexture,W,se+cn):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,re.__webglTexture,W),ui?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ce.__webglTexture,gt,Me+cn):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Ce.__webglTexture,gt),W!==0?L.blitFramebuffer(Bt,Wt,Bt+Nt,Wt+_t,Ft,te,Ft+Nt,te+_t,L.COLOR_BUFFER_BIT,L.NEAREST):ui?L.copyTexSubImage3D(Ut,gt,Ft,te,Me+cn,Bt,Wt,Nt,_t):L.copyTexSubImage2D(Ut,gt,Ft,te,Bt,Wt,Nt,_t);dt.bindFramebuffer(L.READ_FRAMEBUFFER,null),dt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else ui?v.isDataTexture||v.isData3DTexture?L.texSubImage3D(Ut,gt,Ft,te,Me,Nt,_t,At,de,Ue,fe.data):I.isCompressedArrayTexture?L.compressedTexSubImage3D(Ut,gt,Ft,te,Me,fe.width,fe.height,At,de,fe.data):L.texSubImage3D(Ut,gt,Ft,te,Me,Nt,_t,At,de,Ue,fe):v.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,gt,Ft,te,Nt,_t,de,Ue,fe.data):v.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,gt,Ft,te,fe.width,fe.height,de,fe.data):L.texSubImage2D(L.TEXTURE_2D,gt,Ft,te,Nt,_t,de,Ue,fe);dt.pixelStorei(L.UNPACK_ROW_LENGTH,ke),dt.pixelStorei(L.UNPACK_IMAGE_HEIGHT,le),dt.pixelStorei(L.UNPACK_SKIP_PIXELS,hi),dt.pixelStorei(L.UNPACK_SKIP_ROWS,Fe),dt.pixelStorei(L.UNPACK_SKIP_IMAGES,Ar),gt===0&&I.generateMipmaps===!0&&I.mipmapsAutoUpdate===!0&&L.generateMipmap(Ut),dt.unbindTexture()},this.initRenderTarget=function(v){zt.get(v).__webglFramebuffer===void 0&&Xt.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?Xt.setTextureCube(v,0):v.isData3DTexture?Xt.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?Xt.setTexture2DArray(v,0):Xt.setTexture2D(v,0),dt.unbindTexture()},this.resetState=function(){Z=0,H=0,j=null,dt.reset(),vt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return en}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ee._getDrawingBufferColorSpace(t),e.unpackColorSpace=ee._getUnpackColorSpace()}};var Xo=class extends Jn{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let t=new Xe;t.deleteAttribute("uv");let e=new bi({side:Ne}),n=new bi,s=new si(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new ne(t,e);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new vi(t,n,6),o=new Pe;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let l=new ne(t,gs(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new ne(t,gs(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new ne(t,gs(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let d=new ne(t,gs(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let u=new ne(t,gs(20));u.position.set(3.235,11.486,-12.541),u.scale.set(2.5,2,.1),this.add(u);let f=new ne(t,gs(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){super.dispose();let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}};function gs(i){return new rr({color:0,emissive:16777215,emissiveIntensity:i})}var Xu="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAACMXRFWHRSYXcgcHJvZmlsZSB0eXBlIGlwdGMACklQVEMgcHJvZmlsZQogICAgIDI1NAozODQyNDk0ZDA0MDQwMDAwMDAwMDAwZjExYzAyMDUwMDA3NGM2ZjcyNjU2YzY1NjkxYzAyNTAwMDBmNGM2OTczNjEyMDU3NjkKNzM2MzY4NmY2NjczNmI3OTFjMDI2ZTAwMGY0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzkxYzAyNzQwMGIxNTI2NTZkCjY5NzgyMDZmNjYyMDg0NGM2ZjcyNjU2YzY1Njk5NDIwMjg2ODc0NzQ3MDczM2EyZjJmNzc3Nzc3MmU2NjY5Njc2ZDYxMmU2Mwo2ZjZkMmY2MzZmNmQ2ZDc1NmU2OTc0NzkyZjY2Njk2YzY1MmYzMTMxMzkzODM3MzQzOTM2MzkzMzMyMzgzMDM0MzYzOTM2MzMKMzkyOTIwNjI3OTIwODQ0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzk5NDJjMjA2YzY5NjM2NTZlNzM2NTY0MjA3NTZlCjY0NjU3MjIwODQ0MzQzMzAyMDMxMmUzMDk0MjAyODY4NzQ3NDcwNzMzYTJmMmY2MzcyNjU2MTc0Njk3NjY1NjM2ZjZkNmQ2Zgo2ZTczMmU2ZjcyNjcyZjcwNzU2MjZjNjk2MzY0NmY2ZDYxNjk2ZTJmN2E2NTcyNmYyZjMxMmUzMDJmMjkxYzAyMDAwMDAyMDAKMDQwMAryR8QBAAAF/GlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4KPHg6eG1wbWV0YSB4bWxuczp4PSdhZG9iZTpuczptZXRhLycgeDp4bXB0az0nSW1hZ2U6OkV4aWZUb29sIDEzLjUzJz4KPHJkZjpSREYgeG1sbnM6cmRmPSdodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjJz4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOmRjPSdodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyc+CiAgPGRjOmNyZWF0b3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaT5MaXNhIFdpc2Nob2Zza3k8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvZGM6Y3JlYXRvcj4KICA8ZGM6cmlnaHRzPgogICA8cmRmOkFsdD4KICAgIDxyZGY6bGkgeG1sOmxhbmc9J3gtZGVmYXVsdCc+UmVtaXggb2Yg4oCeTG9yZWxlaeKAnSAoaHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0Njk2MzkpIGJ5IOKAnkxpc2EgV2lzY2hvZnNreeKAnSwgbGljZW5zZWQgdW5kZXIg4oCeQ0MwIDEuMOKAnSAoaHR0cHM6Ly9jcmVhdGl2ZWNvbW1vbnMub3JnL3B1YmxpY2RvbWFpbi96ZXJvLzEuMC8pPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnJpZ2h0cz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6bGFuZz0neC1kZWZhdWx0Jz5Mb3JlbGVpPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnRpdGxlPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpwaG90b3Nob3A9J2h0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8nPgogIDxwaG90b3Nob3A6Q3JlZGl0Pkxpc2EgV2lzY2hvZnNreTwvcGhvdG9zaG9wOkNyZWRpdD4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6cGx1cz0naHR0cDovL25zLnVzZXBsdXMub3JnL2xkZi94bXAvMS4wLyc+CiAgPHBsdXM6TGljZW5zb3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSdSZXNvdXJjZSc+CiAgICAgPHBsdXM6TGljZW5zb3JVUkw+aHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0Njk2Mzk8L3BsdXM6TGljZW5zb3JVUkw+CiAgICA8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvcGx1czpMaWNlbnNvcj4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6eG1wUmlnaHRzPSdodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvcmlnaHRzLyc+CiAgPHhtcFJpZ2h0czpXZWJTdGF0ZW1lbnQ+aHR0cHM6Ly9jcmVhdGl2ZWNvbW1vbnMub3JnL3B1YmxpY2RvbWFpbi96ZXJvLzEuMC88L3htcFJpZ2h0czpXZWJTdGF0ZW1lbnQ+CiA8L3JkZjpEZXNjcmlwdGlvbj4KPC9yZGY6UkRGPgo8L3g6eG1wbWV0YT4KPD94cGFja2V0IGVuZD0ncic/PjbpHMAAACKXSURBVHic7Z0LlBxVmce/moTMJDwy0VWTBUyNPBJ0MTOogSBLKsYX6JoeWYyPNdODD1wIZqJ7FoNiehCJqJgZDCoHdHriK6JrJpwNBDc4FRZDACUT3SPhZSq8FTEzSYAESWr//5quSc9MP6q7q+vV9Tvndn1V3dPT1f397/3ud++tUiTGNe572Gx+RZGpdYek2VSkUTGl0RRpxlMWtPGFN8LMC14ziNcMwLSgjfcaxHsNHp4gAxNNGZp7qjLyfExl4PuNKZWtj5jzlcOiiqCYogm3w8VLDGFRRBdszToxzj5F2QI7pgQUlJgCbN9lNh48KPNRCzdnnF2TYKPjV9XRYgzU18uWliZlEMdi8hALIAes4RHGJA7D2fEFNeNQaEFINaAo0mfWiR63EONRUGLAtp3mItTyCdOUBL6URhyKHBDDIMWA1qHvrNnKBhyqefBb1y73PGS2wRkScIwEdmsKnPNgHcIliL5v3iylF4dqEgWlpmCm5vBhaUN4k8TJN+JQzZMRQxqtX/e80xRDagj4QG3A2h4/cAdOuBm7MXmAGAYQJnXVSqugoEQWZnAOvCzL8KsmRUSVmFIwRJF0wyTpbolwJklBiRy242dq/EYciikTtAiDbBGiKgT4R3SIHb96RFUI8JPwEzu+d0RNCPCXcJPp3HbhRBqxG+MRGSF0hL2zrKCEknseNDXksFfjBJqxG+MTEMIAxlKWI32qSwiB/4SLTLizGt98UmKCw3DGaHlLyMKiUAng3ofMxCFTevChG7EbEzDQGgxOUKT9zFlKH3ZDAXwp+LDWP3hQevAFJ7AbE3DgVH319dIehtYAnzXYxLV+OEFlFYrWAH4VTDK1/kp8kR3YjQkpcLAutAadQW0N8PmCByesvXLYqvWbsRsTclCJMVPUikyRIQEDPhYs4pAnmkAEgQyJ4GfBYdtOczW+qA6YMVFFkRQGzzphBQIFxXcY78e5/RoiQGMGvguAzv/SQenHB2nGrm9sv2+LPLxzQPbvHZT9+wbl4QcHcFTk1NOa5ZhjG2XG8apVWubOx9GYSjHRL5hcLwv8FgH8zj/Y2T10WNbDVMVj9sHRb+vrldvWp0ec3Snz35mQcxcm5PzWNuzFVIAxoU5a/bzOkYLiC3R+ZHpY8zdi1zPo7Les7ZaNcPxKYYvQsWK1nAtBxJSHic7xxDpZ4JcI4H/e44fzP3CfLt9f02lt3eaMuZp8aVWPJYiY0vFTBPBBb8nM4lyPf9yI3arDUKd71XJXavxCHHtco3xtzXpLDDGl45cI4IfeQefHf+yH6Ql3be6Tq69ot0TgFb3rt1sd55jyQJ+gxUsReCYAr8Me1vrrertgeQtbAoogDofKw/S4JYA/Vh+vnf/qFe1VD3kKwSwRw6GY8vBSBPDJ6lJrzm/DlqBcJkyYKCfMPFkmTWqQ419/kpx86uky601vkTlvOQfP1gZeiQB+WT04yHXgoGyHqYoHBMX5qwmFxfCq+a3nyjvee2HURWE01EtLNQfLFJSqQOf3coS3Fpw/F0dNmiRNJ71Rzku0yYfbOnAkWqAlqOqIMfyzOtzzkNmDT58UD7h5TcrK8dc6dXV1MvMNs2Xxkg5Z9KFP4UhEUCQ9b5bSDst1FBTX2brT7MIbL4NZdVjrs/aPGU19fYOc9c/vlS9e02OFTaHHlM55pykpcRkFxVU4n/+wac3vqTqc1tDW2gIrphAcl7jya71y8qw3Yy+81CnS6vZ6AlcF4GXGh4NbS9sWWCKIcQY7zCu//kOrEx1G0B8YVExpQUtgiEvAV90h7vSGhzPPebd85Vs/C2VoBBG42imGv7qDl3E/pzhcvrQVVky5TJw4US665MvSfsmV2AsXEEH32bOVDpgVA5+tHC/jfoY+F7yzydrGVM5rp58g1924MXT9A7f6AxULIBP67MIbNWK36nRd0yE/W9sNK8YtmD69vPNG+cCFn8ReOEArMIhQqKnSUAh+Wxnbdprr8WESMKsOO7xx1qd6fOBfPyErrr4ZVjiA8/Jul60wywbvUT5ehj7k0iULqrKgJeYIYRNBpaFQ2QLwOvSh41MAMdUnTCJA9FFRKKSglMU9D5pp/HUbTE+g81MEMd5w4ccvk8998XpYIcCUXowNJKUMyhIAnF/DX/bD9AQ6PgUQU5z58+eLpmnS2dmJvcr41Gc7rVRpKDBlAUSgS4koKCWDnP92/GEzTE+4/NKE3HXnBlj+M3PmTDyK7N69G4/FmTp1qjQ3N4uqqqKiZNPY2Gg9l4/BwUEZGBiANYxhGGKg8PiOHTtwZDyrV6+Wjo4O6++SyWTe1zmFKdKz558PK9iYGCDD2EALzJJQUEoCtX8Sf9UD0xOeecqQDy5sghUMWMPqum45WDqdtrY2qqqKikKnpnNrmibVRsdnMSCKvr4+6392dXVZW0KhcF/Ha8bC55yIo6Fhstx619PhGDU2pR2tQFpKQEFxjNcdXxK0qc50rj179sCKDhQDhbxp0ya59tprcWQ0n1i6Uj65NCVBx8SpTC6xQ6ygOAa1fwp/sRKmZ7D2ZysQJEzTxGM0Yd8hlUpJNqz9/2vzLmsbeEqcNu1YAH7U/kEd+Orv7xdN0ySqtLa2WiFVNlFtBeDPzvCj9g/qtIeoC4AhUVNTk7W1Ye3/q/tCEvqV0Ao4EoAftT8JYvhDohwC2fT29koSWaRsePnH97UmJejg13HcCsCni+NH7U/HpwCCxqJFi8aFB1FlwYIFomdlkHjZxxvW9sMKAQ5bAQWlIH7V/j/r7ZKuVcthBYuohz/ZGEivNjU1wToCwyCGQ0HHdNgKKCgF8aP2J0Ea/LKxxwBqifb2dkmn02Jz7Zr14bkcvINWoLgAdpq7sFHFYxj+MAwKErVU+9voEDxDIZuwZIMyGPNmK03Y5kVByQtq/yRe0QPTU7ja691zp8EKDm1tbZJOp6UWoQB0CIHwFlHfWatLaCgyOlxQAFs9nvNjE8TJb7t27RJVVaUWyc4Ivan5TLl53TZY4cCUwnOEFJSc8BInhw5b1/X0nKBNf6jF2D8bjgdMmzYNllgX7f35HY/AChGmNKEVMCQHCkpOUPt34cllMD0naAKoxdh/LPbo8JSjj5E7f7cPR8IDWoG8V5FQUHICAezBk40wPSdIGaBar/1tssMgJEbwGB7waQchgGkwxwEfH49fnV+bS5Zo1n17g0BPT48kMz98LWNkjQlwMIyDYmGiLs/aYQVlHKj9+/DEIpi+wAwQM0F+w8UsjH9jhlEUeAXgrWEXh+1S7HmWTQ6fURYc+T1wUPbA9A3kbvHoP7Wc+sxFS0uLtW6ANwi/clVawoSZJwwa52leX+pkLBz84iBYENi+fbu1uitmmEWJC+TWDb+0rjbNGwGGjbocYZCCMgrE/2kcbYPpC0EZA+DaXwNxr5ewdt2yZYvo6HTrKAy/uAKNa3xXrlyJV1QG33/Dhg1i4LxUVbXEzcl9TvlF3ya5sPU8WPCTnSYeQ0aOMEhBGcVWH7M/JCgCWLZsmbWetpoYcEQ6PNOLesbh81Hp50kjlOO8nrFQYIlEwirMeHE/H7fersui8xfACs+kuGwg2XFhkIIyAmp/DUf6YfpGUARQrdw/nZy1MJ2ZNXIplPuZdIiL0xmcwFZBVVXR8H/YB8oWxFN/HpQTpg/7TxgzQRZjLp+ioIyA2r8LB5bB9I0gDIJVI/tDp2dNn0ZNXC4anJIiKBW781oqDI/4mW3+NvSSvLpxCqyQzQrNZswMUQVlBAhgOw40w/SNIAhg7A/vFDrZ0NCQtaWAWGjrqIHdotSOuY7/7bT2p/Cz3zuJ8Y8kSjZ2KjRks0JHMPEzIQxqgWkxfDYgCOlPEgQB2BeXcophGFYtS4evBozNDfwPXoyLneFUKiVOScKBOYqbC3b0NbQqWqaoqirFCLsASEO9TLMXygyfDfA7/WkTBAGUOvPTgHNqcCA6aKnQCVVVFaLhPYiW2bI2tmNwPVOTlzoyTWGyFaJwtMz7Ei3LLoUz550j9237TagFUJeVDlVQLNABTmFvJUxf8UsAc+bMsRyOpZTaPxsdTkoMCMJAGYuqqqKiEK0MB2RYpuHvbFE4gTU2WxA989kq5dOXdMhN3+0O5WDYCFn9AAXFAgLQsTcfpq/4JQDWkKkSQouwQAG4eW62AEK3MCYbU7ZAAJoABcUCAxsmNr7j10Q4VVWt0CdqsLXQUfuzZXODSAgAzJutKNiI9YDaX4PVD9N3/BIAoQBUVZUoocP5NU0Tt4iKACbU4RROVQYU2BRAEgLogek7fgqAOXbNRWeJIlERAMKgdoRBaQUmBZAShIowfScWQLCJkAA6IYCUApMC0CUAHWASCyDYREgAWyAATYHJDvAubFQJAH5eEDeKfQC3YVaJnLtwkVx7Qx+s0GKgI9xknQ0EYGITCPxKg5JauOhtpdgCCPNAmA0EoCh+Xv4kF34JgANhHDGNKQxcBo/REAAzQQrif00CkgIlfgmAU3/T6bTEFMYWQCjXBY/FlAXKtp1mhymyGruBwC8BlDrHJmpwIh9vmsdWkLaO8QPCgTSOJNsDabYAQrseIAucyXK2AClYK7EfCPy4LDqnARuGYf3YXkAn47TpbAz8fwOFjsZwTFVVqRYG/g9XovFzsOgZZ88Fp4ZzbpSG7NiLB16RoycfhaPREIAgFapsDcAimGz8WBFW6XJDG9acrEWJnnEqPbM14HQGilNY66ZSKXELA/+b06I5oY5OnwvOTKUAWTQ4vIaSTfaKsDAuiRyLKdLNFkBHCzAf+4HADwGoqmqlQEuFzsSVXnQoFqewpWEtT9gS8G/ZCrGmpfOxqPhMbqJDiDqKkRGCBudm7c7/xbXCBo4Xy4LZAjjm2KnyP/cP4kjIwVhALIAMpS6CIRQAnTcbOjedKhcp1Oh0eB2OSIcn3d3d1v+lM/L9vIBxvKoOi54tFj8vBTn2XMay/Q+PyhlvPiX8g2A2QRQAQX4Wj95CJ+Byw2rCMGv58uWSRGebnW5iL1gpR4DlwitAsOXi5zFQ83PrRIC33q5bV4UI9VqAbCwBBGgQzMYPARDeAZ41eLVgH0FVVasVoNPREVXsE9bGasauNjpaIK4uI6qqigERUJBJCLMQtgCiMAZA4PiDsQCy8GIukJ7D+fwYg9BwnswEESfhD7EFENorQuQgkAKodEIcm/MpU6bIxo0bZe/evTjiDC8EQNJwdnY8CfsCdD5VVcVrGPKwVUoWqfltbAHwsoi8PGIUiJQAWJMytLDDGAO1axI/rl3TFcPt1GMhDHw2OmB2GBR0bAHAZ7AXDQIpgFJvkKGh1mYMq+ZxJHYumW0phpcCCCMUQArfTyQyQBkCKYBSpkMkUcPT+YuRzgo78hELoDBMg177zTXScUUX9qJBqAWQdOj8NgyPmIbMRyyAwux78ZBs3vaEzDhelagQSAHctblPLl/aCis/5ebtGXMzB56L9evXW8/H5GbviyJ/fAJGhAikAJyMBrMDyWxPqTDroarDufixeJUFCitRFcAgtlNRAsMzTxW/S0yheSsphDEc4mdtTpHYWSGbFJ7v7OyENRq2KGxZYnITQQEMBXIqBCk0GKaqqjVyWgjG+yk4Oue9sGbPdmwDKcimpiZYoykkqhi0uht1mX6yJpHBmgoRQgFommY5dTEY7mh4LS9ay2kO2Wg4nj0+4HQ0tJa56OIO0c5LRmYQLNACKDYY5qS2pgA47YCtBe1sUmgdssMgLyejhZW58zRJXpIK/0IYGwpga8AWxNhUKgDW5ry9v4Fwh6nSZDIp2bATzedt4vi/OBTA2xckwr8WOAM8qJstQAotwErsB4pi1wfSdd267Hcu6Pys+SmSNAbA2BkeiwFhNDU1wRLrfXS8X0xhKIA3v1WLxExQCy6JDNqieJub1xQeDGO4wrAlF/Yc+2K1uqqqVoZIh/NzG1OYqAlAySyK12D1Yz9QFFscT4cd27G1UVXVyvMzE5QrDWpDkah4bb7nY0bDjFpU1gJY8LIoQbswlo2TwbA0whvOAB0LHTuJmJ9jAXTuJGy+rlBrEDXY6eeIN8/bLSiACFwScQTrwljYcnqriU2gcCIAVS08HmAgztcR3rDDS2egANgh5jaqGDhnZrd4zrzaRQrZLregACKzHhgg1Y4zAgiDDFFkJsxAgQ+Ix8KkUilrEpsT6BQ6BMHQKGqwxueU7xS+D8KaP40W0k3oLpERgCm7552mqJaHQQC6BHAswIkAGOLocGoOZNUyqVTKqvl5bZ8U7CTCPjfZuEmX95+3IEoC2AIBaJaHQQApCWAqdEmiWR7ZuQNWYVRVteJ+Li+sZXRUBBpGuKtBBAXQCQGkFJgUQFICcoukbIoNhmXDuF6HA9S6CKpFBAXQDgGkFZgUgCYBTIV+ZUVSblvfC8sZsQiqx7e/m5bPXtIemSwQM0AjN8kjQcwEFRsMy4WqqpJG54+juzHu8bn/TMnqb3RGZhwA/UsFG7EeCFoBHXuB8ppig2GFSKITmEqlrE5hzBGYLWI2jNNDmEBwSqQEkOkAC8gWQAp7K2EGBidjAcVIJpNWhojTJniNIC571KrUUQw6OsLDJL4PCoDhYilwGsT927ZERQCdEEBKgIJice9DZuKwKethBgY3BDAW9g+yF8brcAqy6IOLpeOyz8CKFsyOcRCQWw4a6jjfUmp+mygJoE6R1jNnKX0wjwhg+y6z8cBB2QMzMFRDAIV4+LGn5ZQ3zIAVbhjm0OlTCAENjAwTtoJ6mc5POAhGonBZxIZ6mdbSpAzCPCIAgo7wADZzUAKBlwKoq6uTt849W+6953+x5y0MSTh5r9jEPb6GWzo4C23CcIZ/x60OJ0+n09bzNpU6P7EFEIE7w+xAB7gZW4vhs8qwNWCLYx5+cEDaWltgeYd+9wMy/+3e/s8UamqO4hIN/RMNRYfDEj2zLRc3nN8eAyChF0BW/E8UlBHQEdZwpB9mIPBaAJMm1cvrpk+XnQ89KlMaJuKId7AV4BoHrl92C7Yo6XS6Iucn9hgAQZSAxxBjygIIQJcMCsoocIKD2ExF8R0vQyDCe17t2zson/73DrnxO6txxHt01NapVGrUgv1SYUefE/6SyaS4wQWLk/LLW3rllNlzZG3fAI6EliGEP43YjqCgjAKtQBpH22D6jtcCIEcfc5y8sH+vL6FQNoZhWK0Ci1MxMNxJwumTKJXW+tkcf2KTPP2kEf47w5jSi9o/KVkoKKMIUjq0koGwcvmnOWfJ/+3YJie+fqYvoVA+2OFlx9beZqNpmtUBdtPpbX700z75+EdbYYl8aVWPvK81KWElO/1pM04ABGGQiY3v3Lym9KkQlTL9H18v+/cNWcXPUCgovPO9Cbnzjg2wQn9r1HHhD1FQxoFsUB+eWATTV0qZDeom5yx4v9zd/9+wRDbc1i8fOE+TWuThRwyZdWoTLIlk+EMUlHGgH5DEMz0wfeWDC5us64R6zSmnNcsjDw7AGuaB3z8iLaefDKu2eNd5rbJ5Ux+s8A+A1eUIf0hOARCEQYPYTEXxBa9ToIVgs288/rS8aupk7NUGV13TJSu/uBxWBGr/POEPySsAhEFdeHIZTF/wowOci7lnvV3u2/Ybq1M88PsHa0IE2QNfEUh9IvqR7rNnKx0wx6Gg5ARhkIpnd8H0Bdb+bAX85vnBF2XO6bPlyScet0Rw730PyIzXvQrPRJN77h2Q97x7gTUeQue/Ya1utYChxpQmxP+G5CCvAAjCoAFs5qB4ih/5/3w89/w+qZswYUQETDX2bfy1zD+7Bc9GC6Y8L/lMe7Scf8zcn7EoKHlBK5DEK3pgekqxpZDHHDvVSlN6wZPP7pHjX9cofxt6aUQEhCnSr351lfzDtAbshZ+vrOqWL1/RAWs47ImI87P2b0ftn5Y8KCgFgQgMvGomTE9g1ofZn0IwI7FubZcnKdKdjz4hs046AZbICy+9Ih/92Mfk1vW3YE8sB+m+IS0fXbxI6o/CgRDy1+cH5SP/1j6S7YmY8++G86tSAAWlIBBACq9aCdMTitX+9lUJir3OLa5f8z257NKLYR3h1tt0aftY68iILO+a+NWvdcmHL/wXmVxfhyPhYOMmXT6yuNUKeQizPR0ruqLh/GTMzM9cKCgFySyUMcSDlGix2J+hDzMSdDivskSpVO4rz73898OS/uE6ufgTH8PeMHScq67+pixZ8tFAZ4vG1vr8XrnKKyrX/c8w1FAvqr3wJR8KSlG8agWKZX4Y+tiDMcXE4hapPAKw2bv/gFz3rS65auUK7B1h7lnnyNevu17edsbpgZlPRMdf9fVuuel7XSO1PkOeL61KR+e2RzYOan+ioBTFi1agWI2eayIWevd4rC6pVGEB2Ox/8WX5ybpfyOWfv3QkNLKhGC697PMyb96ZckrTDBzxFk5puPHm3lGOH9Fa38ZR7U8ce1A1WwF2fFn72z/OWBib5hqJXJJodnTpxEpIORRANtt/v1Ou7/6WpH9wE/bGwwzS28+ZbwlCPXG6HDXR8c9QEj9at0F6e9MjoY4Nv89IxfpjcVj7E8fffDVbgS8sbZUtm/tgjSdXzW9T7DZKbsD5+FxZVQ4v//2QbP713fLzW36cVwyELcS73vM+OfPMs+QtZzTLa149VY4qUxQcyLr5B73y83XpURUKa3yGj6z12YeKMI5rf1LSt1yNViBf6MMfjLU+f7R8eNEP0HXdtavMPfqnJ+X2TXfIup+kZetv7saR/JQiCsb2627ZIDes6ZKdfxzAkSPMOH6mfAJOf+7CRHRr/GxKqP1J7m80D263AvlCH6Y62UQ76Zi9622NVR0UK3afsXJhFum55/fKo4/tkmee/bPcuXmT3H3Xr+HAf8CzuVnUuliW/8flozrWn7+8c1RsT9ixZavJyiPitf1YSqr9SUkCIGgFkvirHpgVMzaXz1qfTXQpHbNqh0G806SXvHIImaUXXpGXXtwvB19+RYzHn5T9Wc5N2CIcP73RmrrwwPYBHBFZ+A5NfvfAgDWDM/RXbiiXIqO+uVBQSsatOUIMf7bc2QdLZD6a6PNRa5XaTD/8YPFp0wwDWEOW2lJw3k++G/EFEXv1Vo0KoOCcn3yUJ4CAXT6l2MoximpNbz/6C1pJItA0Tfr7A3OaRbEvXtW7fruj8DFSjLnciVOGv7EygAjS+Os2mL7jpDNMpyBfWJpA32M3rOLwOj28qG4YYPbn7LNaYMEO+7V7SgRnm3e+fzEUlLJwu0NcKZdfmpC77twAKzeLlyyTjiuGO4s/W9tlhV/FWoObvr9WPnnRx2EFH87rsRex1JgASu74ZqOglE2QLqFCx/7gQjWvUzMb8ss7d8Eahq+/C/0Pth7PPGXICCbEff8Wed2ME+WxPz0uRzfgWAioVQHU5Vnr6xQFpSK2BuQKEoQd4kJxvpPOod2fWPq5Tvn2dV/GkXCQvYa3VgSAs9yA0CcBs2zgu5URtFCokAg4BeDKVWnJB1uFd8+dBgs16ubfyfkLz4AVDuw7uJAaEUBFoY+NglIxQQqFCEMajjGwJh8LwyCGQ7nYuD4tV69ot8Yjnnp2UI6bgoMhoeYEUGbWZywKiisgFOrCmy2DGRjY0WWH95mndmNvmEKtAFeiUTyd13xbvrxiKY6Eh29/98gVnAvNn4oCkHc3Qp8OmBWjoLhCJhTSxYUBMrdhWMQOL+EFr3Ld5pNiseckGU/vk5kzjoEVHjgf6M1zmiHg3dgTSwDLVqy2xkAixg6EPlqloY+NguIaGBtQ8Y4DMKeihAbW+hxNZh9g6eeuROf3KhwNHxwLuOCCBM5nN/aGoRA+tGRZVAbGhlD9NyP0McQlFBRXCVp/wAl0frYSjP2feOov0njsJBwNJ2wJLr6kQ351e9+oRAD7PfPfmZDzEm2hFUNdhSnPXLguAIKWIIV3Xgkz8LDTy84v2bT5HnnPwrNghR8K4ae39MmGDX3W/KBsKADOu+Jd3ymMUFDiNGenVEUABCJI493bYAaWbOe/6NMd8v0bV8OKHlwSue7nffK973SNCo8IWwWuFWByILDkubKzGygoVSHInWKS7fwfaP2Q/OKWdXkXnEQJ9hO++a0u65ZH2Rx7XKMsXtJh9RdoBwhXO71jUVCqhiWCAzKA/zITu4GAHd2vXtE+sgRzwcLz5I5NG2vC+bNhiPSdG9PjWgU6v91x9j08MmV3Q4M0V8v5iYJSVe572Gw+dNhqCaai+MpdcPqr4fwUAWHNv+6nPw3VxayqwcZNuvygJz2uVaAQeGd4n4QwNKFOtLmnKgOwq4aCUnX8FgHTnAx5OPHNhtfH+fzyy2qu5i8EW4Vrru2y1ixntwpcpUcheIgnzk8UFE/wQwSs6bsxuGXH+uSEE19vLSX08w6QYYAjyz9cm5b7t23B3nDmiIuKGCJVGc+cnygonoHMkIb/2A+z6nCd8PfXpCwR2Fx3/U2y9DMXyaSj6rAX4wR2mnt+3Ce/vVeXU2c3W2sqqgmcv8Ur5yeeCoB40RJwdZgd7nBd75VXfUMu/mRSjp48EUdiSuW5IZHHnoVRXTyt+W08FwCppgg4otu1qkOOPbZRVq/+ppx+2klxnF8hvFLF9j+J4DerFr44P/HNM6opAps3niihmtIcZIy/iDy7B4b7+Ob8xDcBEEsEh6QPn2Imdl1n5mtFZkyDEVMxLxwQ+cNuGG6CPP+ECZLwy/mJguIr1mBZlUaMedeWljfAiHGFbQ/hwT2qOsLrFN8FQCwRHJAufJo27LrKSdNFXjMVRkzF/PFxkb0vwagUU3oxwtvht/OTQAjABmnSFD7RSpiuwVbg9JkiEydgJ6YiXGkBqjSrs1wCJQCSWU+QFhc7x685Di3BDBgxZcNM0G8fhVE+Q3WKJN2ez18pgRMAQUug4pPxi5qD4gqxCCrjb/uQYn4aRnnsQM2fQM1vSMAIpAAI+wUvHZQUPuAy7LoCRcDMUBwOlU658b8p0j25XlJBiPdzAf8KNm6HRFPqRWYdP9w3iHHG3hchgCdglMYQvJ+1vi4BJvACIJnWII0Puwi7FYOBFznhH+IxAicw9i91FBi1/obJ9ZIMaq2fDXwqPLjdGhw3ebhfELcGuaHzs+Z/8SB2nBHIjm4hQiUAwtbA7TGD6WgJTnh13DfI5uDfRR56yrnzmwGP9fMROgHYIFOk4dN3wZyDUjEMixgScdCs1luEZ/aIPPlXx2HPDnh/R9Bj/XyEVgA2EEISZ0EhTEVxBWaLKIRam0jH+T67/4JOr7Nsz1DG8dMSYkIvAJIJizpwNh3Yheu6A1sChkevOmbYjioMd1jjP7cXO8Wh43c1NEhX2MKdXERCADbVEgKZdsywELiNSl+B6U0udqlFx7eJlABsqikEwuzRlIbhLcOkMAmCYc6e/cNOz5rfAZF0fJtICsBmRAgiSZzpTGyrAgfXKISjsWWoRDsosJZ/AZkcOjsdn1tHmLIbj+moOr6NglITZDrLHTDnoFQdCqF+4rAYKBC2Esw0VeOeY6zVmbGhox86NLyloztNYY7ClC14TIe9c+sUBaWmgBBUE0LAiSelCuGRUyxRQBA2DKmy93NBp2Yhr8Dhy3Lw3AyZcHoFoQ4c35AaAn5Qu1gjy4clgW8hgV3fxOATjO376uqkL0wjt25T0wLIpkbEEDv9GGIB5ABhkiYiGr6dBLZzUMLMDjo9tjrCG11iRhELoAjMJL38smhoHZqxq+Ebm49tcBnuxOqo5QcmTRI9yhkcN1BQYkokczmXZpiqUBTcVjHNmpPhNKUhcHbBdsIEGfDz8iJhRUGJcYmMMBoVRZpNUxqRbWpEZqUZTw2D43icilKIITj3ALYWeI8BvMcg3nMQ7zkARx+MHd09/h//BZ7zAdfahgAAAABJRU5ErkJggg==";var qu="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAACMXRFWHRSYXcgcHJvZmlsZSB0eXBlIGlwdGMACklQVEMgcHJvZmlsZQogICAgIDI1NAozODQyNDk0ZDA0MDQwMDAwMDAwMDAwZjExYzAyMDUwMDA3NGM2ZjcyNjU2YzY1NjkxYzAyNTAwMDBmNGM2OTczNjEyMDU3NjkKNzM2MzY4NmY2NjczNmI3OTFjMDI2ZTAwMGY0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzkxYzAyNzQwMGIxNTI2NTZkCjY5NzgyMDZmNjYyMDg0NGM2ZjcyNjU2YzY1Njk5NDIwMjg2ODc0NzQ3MDczM2EyZjJmNzc3Nzc3MmU2NjY5Njc2ZDYxMmU2Mwo2ZjZkMmY2MzZmNmQ2ZDc1NmU2OTc0NzkyZjY2Njk2YzY1MmYzMTMxMzkzODM3MzQzOTM2MzkzMzMyMzgzMDM0MzYzOTM2MzMKMzkyOTIwNjI3OTIwODQ0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzk5NDJjMjA2YzY5NjM2NTZlNzM2NTY0MjA3NTZlCjY0NjU3MjIwODQ0MzQzMzAyMDMxMmUzMDk0MjAyODY4NzQ3NDcwNzMzYTJmMmY2MzcyNjU2MTc0Njk3NjY1NjM2ZjZkNmQ2Zgo2ZTczMmU2ZjcyNjcyZjcwNzU2MjZjNjk2MzY0NmY2ZDYxNjk2ZTJmN2E2NTcyNmYyZjMxMmUzMDJmMjkxYzAyMDAwMDAyMDAKMDQwMAryR8QBAAAF/GlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4KPHg6eG1wbWV0YSB4bWxuczp4PSdhZG9iZTpuczptZXRhLycgeDp4bXB0az0nSW1hZ2U6OkV4aWZUb29sIDEzLjUzJz4KPHJkZjpSREYgeG1sbnM6cmRmPSdodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjJz4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOmRjPSdodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyc+CiAgPGRjOmNyZWF0b3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaT5MaXNhIFdpc2Nob2Zza3k8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvZGM6Y3JlYXRvcj4KICA8ZGM6cmlnaHRzPgogICA8cmRmOkFsdD4KICAgIDxyZGY6bGkgeG1sOmxhbmc9J3gtZGVmYXVsdCc+UmVtaXggb2Yg4oCeTG9yZWxlaeKAnSAoaHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0Njk2MzkpIGJ5IOKAnkxpc2EgV2lzY2hvZnNreeKAnSwgbGljZW5zZWQgdW5kZXIg4oCeQ0MwIDEuMOKAnSAoaHR0cHM6Ly9jcmVhdGl2ZWNvbW1vbnMub3JnL3B1YmxpY2RvbWFpbi96ZXJvLzEuMC8pPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnJpZ2h0cz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6bGFuZz0neC1kZWZhdWx0Jz5Mb3JlbGVpPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnRpdGxlPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpwaG90b3Nob3A9J2h0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8nPgogIDxwaG90b3Nob3A6Q3JlZGl0Pkxpc2EgV2lzY2hvZnNreTwvcGhvdG9zaG9wOkNyZWRpdD4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6cGx1cz0naHR0cDovL25zLnVzZXBsdXMub3JnL2xkZi94bXAvMS4wLyc+CiAgPHBsdXM6TGljZW5zb3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSdSZXNvdXJjZSc+CiAgICAgPHBsdXM6TGljZW5zb3JVUkw+aHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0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";var Yu="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAACMXRFWHRSYXcgcHJvZmlsZSB0eXBlIGlwdGMACklQVEMgcHJvZmlsZQogICAgIDI1NAozODQyNDk0ZDA0MDQwMDAwMDAwMDAwZjExYzAyMDUwMDA3NGM2ZjcyNjU2YzY1NjkxYzAyNTAwMDBmNGM2OTczNjEyMDU3NjkKNzM2MzY4NmY2NjczNmI3OTFjMDI2ZTAwMGY0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzkxYzAyNzQwMGIxNTI2NTZkCjY5NzgyMDZmNjYyMDg0NGM2ZjcyNjU2YzY1Njk5NDIwMjg2ODc0NzQ3MDczM2EyZjJmNzc3Nzc3MmU2NjY5Njc2ZDYxMmU2Mwo2ZjZkMmY2MzZmNmQ2ZDc1NmU2OTc0NzkyZjY2Njk2YzY1MmYzMTMxMzkzODM3MzQzOTM2MzkzMzMyMzgzMDM0MzYzOTM2MzMKMzkyOTIwNjI3OTIwODQ0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzk5NDJjMjA2YzY5NjM2NTZlNzM2NTY0MjA3NTZlCjY0NjU3MjIwODQ0MzQzMzAyMDMxMmUzMDk0MjAyODY4NzQ3NDcwNzMzYTJmMmY2MzcyNjU2MTc0Njk3NjY1NjM2ZjZkNmQ2Zgo2ZTczMmU2ZjcyNjcyZjcwNzU2MjZjNjk2MzY0NmY2ZDYxNjk2ZTJmN2E2NTcyNmYyZjMxMmUzMDJmMjkxYzAyMDAwMDAyMDAKMDQwMAryR8QBAAAF/GlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4KPHg6eG1wbWV0YSB4bWxuczp4PSdhZG9iZTpuczptZXRhLycgeDp4bXB0az0nSW1hZ2U6OkV4aWZUb29sIDEzLjUzJz4KPHJkZjpSREYgeG1sbnM6cmRmPSdodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjJz4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOmRjPSdodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyc+CiAgPGRjOmNyZWF0b3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaT5MaXNhIFdpc2Nob2Zza3k8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvZGM6Y3JlYXRvcj4KICA8ZGM6cmlnaHRzPgogICA8cmRmOkFsdD4KICAgIDxyZGY6bGkgeG1sOmxhbmc9J3gtZGVmYXVsdCc+UmVtaXggb2Yg4oCeTG9yZWxlaeKAnSAoaHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0Njk2MzkpIGJ5IOKAnkxpc2EgV2lzY2hvZnNreeKAnSwgbGljZW5zZWQgdW5kZXIg4oCeQ0MwIDEuMOKAnSAoaHR0cHM6Ly9jcmVhdGl2ZWNvbW1vbnMub3JnL3B1YmxpY2RvbWFpbi96ZXJvLzEuMC8pPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnJpZ2h0cz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6bGFuZz0neC1kZWZhdWx0Jz5Mb3JlbGVpPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnRpdGxlPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpwaG90b3Nob3A9J2h0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8nPgogIDxwaG90b3Nob3A6Q3JlZGl0Pkxpc2EgV2lzY2hvZnNreTwvcGhvdG9zaG9wOkNyZWRpdD4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6cGx1cz0naHR0cDovL25zLnVzZXBsdXMub3JnL2xkZi94bXAvMS4wLyc+CiAgPHBsdXM6TGljZW5zb3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSdSZXNvdXJjZSc+CiAgICAgPHBsdXM6TGljZW5zb3JVUkw+aHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0Njk2Mzk8L3BsdXM6TGljZW5zb3JVUkw+CiAgICA8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvcGx1czpMaWNlbnNvcj4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6eG1wUmlnaHRzPSdodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvcmlnaHRzLyc+CiAgPHhtcFJpZ2h0czpXZWJTdGF0ZW1lbnQ+aHR0cHM6Ly9jcmVhdGl2ZWNvbW1vbnMub3JnL3B1YmxpY2RvbWFpbi96ZXJvLzEuMC88L3htcFJpZ2h0czpXZWJTdGF0ZW1lbnQ+CiA8L3JkZjpEZXNjcmlwdGlvbj4KPC9yZGY6UkRGPgo8L3g6eG1wbWV0YT4KPD94cGFja2V0IGVuZD0ncic/PjbpHMAAACGNSURBVHic7Z0NlFTlecefOxCtFmRJMedIolyikZPEHHbB1rY2csmpaVQI6ymmiDGMPQok2rAqMScnWgajbUxQlqMtQj4YTUQitrtIkxRNDxeNSWtcZj1Bo8SPASs2EWVXPkTD7vT/vzN3uTs7s/N17533nbm/c965z52F2ZnZ5/++z/O8732vIRG+kTqQas1IZsLgoNGKL7ZFBqUlY0grfuSA52i3oI1GX0akF0cHIwM75jzXF4tleg0x+tsmtg39PKI28DeJqJSdB3bOMgYMc9AQM5MRC1+iKdkWJmmIIm0YYscysMdk0jMmztiB5yMqwECLGAX06i0yILPg7K05Z7dEYSAKOyeKXhkjOzBa9OHpiCLg7xmRD3v4zDGjHc5kwZla8ZS2QLS9Rky6jVjGjkaIkRhoESC1PzVvUKQdJlsLWiPSh9YdQ2ub1LYFdtPT1AKA0y/yOH2z0Ydm58RwH+ymxEBrKhDTtw4ek0X45HFp3J6+UvqQPCRjY2UNcoa0NBFNIwD29gMZ6dA9pg8a5gxjDOlsllHBQGtY0Nu3DA7KMvRucRExJaIS0mJgVIg5o0IfzhsSA63h8Dh+B05b0CKqpw9e0tmoQmgoAUSOHygNKYSGEEDk+KHSUELQXgBMblHK7ITZghYRHn0ooXboniwbaFqSeiNlDYisjqo69cWpGolc33Zqmy0aop0AnHBnQFbDjEuESiRjYyAEzcIirQSAcKcd4c4GmC1oESU42H9Qxk8YDys0GBZdhbCoG7YWaCGAXK9Px29HiyjBvr37ZP2318nWBx+Ry5cslOW3fwXPhko3RoOrdBgNlBdA1OuXD3v8O29e5Ti+C0cA+6XHYYWOFqOBsgJwev1jsgLvsAOnEaPAHv/B9Rsdx6cI8unZn8JjncigZDpWVqo6GigpADh/68Ax2RBVeEaHju+GOsWYef5MWb/lu7Dqh1MpGiuXQgRpUQzlBBCFPKV5+smn5T82bR3V8V1uvG25LFx6Bay6o2RIpJQAet5IrcY76oAZkQdDmx0/tWXjugfkhV+/gGfKY+vOH8vkMybDUgRDEjP/pG0lLCUw0OoOQh5WeVbDjEvEMOjsjO/tn2x3RFAJKoQ/RVBmzqDuAqDzI97fHsX7WejkPb/okR6EOXR6xvnVsm7Ld+Tc88+FpR65vGB2vUVQVwHA+VvR83fBNKUJobPv3rXbcfbdu16QF9BqcXgv1kWW3PmD1bCUJo2R4FKIoBd2XTDQ6kLO+bfDbEELBDrYg+s2Og42A+HAkpuW4tnwoVO//urrzvvY9ypsnDORDYrxp4yXrakfO3MAGtAHEXAk6IUdOnURQFjOv6T9GieGJhu3b5Jpn5gGKzj4u3777G7H4ensB98+6DwXJnR+hj5Bf1afqZsIQhcAV3EOGk7Y04IWCPnOf9rpk+U/0CP6CX+HG6vvxu8JskevBPb6C5dcIbMQAkUiKE2oAsg5P3v+QFk4e8GQ8xO/auHs2VmKZHKqisOPBsuf1sWzZc7fzdVGDBBBW5giCE0AYYQ9ZNXXv+3E/V5qqYWzp6fTV1p/Vw0KgCPDnAVzcaY0oY4EoQggLOdnDz13xiWwjlNt+ENnZ/29nNlWnXBDJK4Spa0ooYkgcAGE5fzkxiuvFxu9tZdKy4HuEgMdQpxaoPMrLoRQRBCoAOD8LXD+FExTAqZQ708W37SkrPInHX/dt+51XqeZoPMrLIQ0RMCcoA92IBhogUDnD3OGd+O9Dzhr4fMpJQCGOnfh/zV6j18KOr+KQgh6xjgwAfTsT23AIS4hUSj8IcUEwOSWS4kpnIjj0Pl5BZliyXJy5qS2q3D0HQPNd+D8nTgsQwsNfEF4HEkhAbDXX/nlFc4xojCsmvF7U0YIGVk589S2hPiM7wLIrefvghkq5QqACS5DJY4AEaVRSQgxkUv9vp7AVwEg7m9F0rsdZgtaaDB+XzLvGlgj8S4JpvMn/mEFrIhKUUQIrAwxKU6LT/gmADh/qEmvl9EEQBCSlfw3EeVBITBZphCYL4SN30mxbwKAk3XisAwtdFi6LFQCdUncvdIpc1IEEf5A5+cyC6ddZEnIrEHI24FjzfgigHrF/V7wheCxMOy1KJKIYKAYpp0zDeHmuXL2J6Y5K1LHnTLOWX5BWGw49PYhWJyZP835e9SKX/lAzQJg6IO4/xWYLWh143JrgXNRSYT6IFrAY80wH5haayhUswDwYbpwaEerK5zFXf+tdbAiVKdnfwqPvtCNkf9SHKumJgGoEPq4sKw5t+0S5yKUCHXxVuX8oNZQqGoBqBL6eGGsyUpPJAJ1YUFi7uWfheUbNYVCVQtg5/5UMiOyCKZSLP/CDbL9J9thRahGtUvTSwEnvm/GpLa4VAH+b+WEdWVXpXCSi5NdEWoSQO8/RCyDuYEqbtJRlQCefiOVqseE12hEzq82fsf++XCC7NxT29pgVkTFAkAGH5fs3p3KEFWA1IbzAhvtTb7U/0twFapCSamAigSgYuLL2V0mvhHq4temBGVQcUJckQB63kgl8D9WwFQCp/Q5A6VPHCPUZO6CuZK451ZYIVHhsumyBaBi75+//UmEWpx9zjR5EKFPyFQ0CpQtANV6f17JxXX9EWpC51+/5TvOOqHQqWAUKEsAqvX+DHmi0Edd6ur8WcoeBcoSgGq9f1T1URfG/Dfe/pV6On+WMkeBkgJQrffnsmb2/hFqwVJn4p6VzvUBilDWKGCgjYpqvX+hrQ9VY8KECdLe3i733XcfzhobOv7lSxc6V4nVvdfPp4xRwEAbFUx8vYKDKYpgnXmB8rH/rFmzxLZticfjDS8CLm3gEgdFSWNibCqORTHQigLnj4tCs77clfnGL9wAS21WrFghiURCSLwJRMArv9Z1f0e9ESDLqLPDBlpRVFvzU2zzK9XYvn27WJYlLp2dnXL99dfDalzo/BQBxaASpdYIFRUAkt9WJL8pmMoAJeNRbRj/9/X1wRpOb2+vWBBFf38/zoKH7yOs3+WiqghyyXBaClBUAAh/OnFYhqYE9V7zM336dOno6JCrrroKZ8WZN2+edHd3wxoJhZFAaLRmzRqcBcuiRYvENE1n9AlTCIqKoOguEgZaQSCAAzi0oClBvWv/bljT2toqzzzzDJ4pzIYNGySOuH807FyCvGfPHpwFRyqVEtM0HeFSlGEJgSLgPdlCWP1ZLn0QwEQcR2CgjQDOHxf8LdGUYfG8q6XnyR5Y4ePt1RnKtBUJKRl2pNNpaWlpwVlpksmkJDAiBCUEC4KlcAlHnyR+H0eEoH6fF96fmDfrU4VYkWuHDbQRPL0/1Y0fzIOpDPUqfxZy6iQcqVAo5K3+VEISr0eBbdmyBWf+0tXV5cxJeKGIk7nfGaQYWB5lmVQFDCl82SSeHw6S3xYkvwdgKgWGMDyGD3tQy7IknwQcfeXKlbCyTJkyxXEsr1Aqxe2l6Zg7duzAM7VB8doItxi2FYPv2ca/8et3emEIxPuzKULBMMhAG4ZKW5241Gv5w+rVq534uRg2HCeOWJ6Oa8MezdGqwcZr2mh0Uv6OUg7KRJ0C5PtgY8/P80qwc7/PbaPlO6Xgorg6LIcuSqxAGGSgDUPF3R7qUQFiFSWZTEop6JhphEh0uFqhw9HJbTihjcbXpgNThAyvvKTxO9NolmVJufD1GWal8f9M03TeM/Ob0eB74P9jo33HHXfI0aNH8ZORcFnE2Z84WyafPlm4TaIq4Y+LUSAMwnPD6VGs+kPCFgB7Uv7BgyYNR6TDM/ywcw5fjGXLljkJbLUkk4XzFgqMIwUbl3DwfDTW3LtGOr7Y4ZQ5WenRjBFhkIE2hKrbnYQpADq/DWcs5QjVQidnL0xnrlRkxfKRUtj4PLNnz4ZVGo4KpmmKhd/DUTD/e3jx1ZfkI2ecBQuv+9LjTslTJ2J526cYaEOg9+/EYRmaUoQlgCCdn07Pnj6ZTEq1WHBKiqBSWLatVGyE4RHfcz6GkXUbljlZ7tSKvBWi2U+SQ7W1Py5hCMAP56eTcbKJR/b0bLRtvK5fcHKLvXS52Pjd5fb+rBp5XzuOBD+Ols+Sf1gi6+9ZH+ZuD76RvzbIQHNQtfxJghZArc6fRizPXpYOHwSMzdP4HazZMxlOJBJSLnE4cLHVqCzdWhhVrFwzTVPKwc0DeEtV3lFSN2JjZGJb7kIZA81BxfKnCyfAOBEWBHT+ZDI5rOerlDSc04ID0UErhU5omqYQC69BrNyR78kVpQ2BsicvZ6mFFwqToxCFY+Vel1geu1KeeOoJueC8C1DpCXa3t6CIecqhBpqDald+5WN9GDPBPu/6TOe34Viuk9WKjdciaQgijZaPaZpiohHLsqRSGI9b+H+VvF/G6xxB7Nx784N9+1+XD57KUqeeAvDmAQaaAwRg42wWTCXxey2Q386vKhQAe/9EBWFTKY4NHJP3jX0fLPjN/hQeNSMjOyAAS8BxAexPZXBQFr+vBT5w4EDDOz/hZ7Rt2wmn/ITCIvAbPOoH5gOcD+A8qFr/9+Ln5ZCsdgSVsKqGDee3EDb5je4CQCLchkS41/kU+BBxUWz5cz5+JsJ+x8TNiFsKhe/gTEuca4WzAlA8AXbx65pgznAmk0mJqB7tBZBLhF0B2KJwAuzCG2DwRhi14ndS2IxQALa9Q6nVnhWRS4SzAlBs759iMAzy406QXV0jLxKJqAwKoCfVo2cZNEsaIdBUAwYFkMFBCxLX/aNs3bQVVvVwPY0VQGLYTFAAr2M+INS9/30GAjCMlILbn4wG7wfA+wLUQiajjd6VhQKQkw1ZctNSnOkJK0GGDiXQfGqdFIsEUDsUwMwL/1S/1aAeYhmZbfS8mepAQrAa59pQ6+K4SAC1c+nnLpWOb96g3fUAwzDkegMVoASMFTjVimpHgWaaBAuSc//qXJ0T4CwohRpIgDthLkPTimpHgWgSzB/WP/JdrcOfHGs4AtgYAWbhRDuqmRiLBFAeHCXd65W5cJAX5rv0vdcvLx98BZbmYC5AawFwu5SF1oKK5gX8EkACE2ncF4iLzbjQzLIsMU1TTDTvGn8doKOn02lJo9n4btI4ptFcuvLmTdKH9spb774FS3MaQQBfu/qrsmvnLpyVh18CIDZeh47ByyALYUIEJhoxcTTRXEzYJhqph2DYw3PL9mQyKaNR6Lrgh3ZslrPO+QgszXEEoNEkmBeuDuWyCM4OVwJ7a15X6xd0JIYHxS47rBTTNJ33yG1QLIwqQcGry2wIeDQKrZl686035XzrfB23RClEn5YCoONzXZBL/Jq4/OqXv5Jndz2Ls9IEUQZNI2TgVidJOEyxEaFSEgizuG7JbxJ4XYZv+bBCRvFZEF48HhfTNCWfn/zsp3LJhRdz9QDO9Ec7AeRfGPPIo1tl7oVznJ6Y4Qjj2VIEIQAXvg/btsVG47W4PK9le0GOBBSWX6Qh1KlTpzrOztc1TVPMXCsHVwAcAbg5lu5oJYD8ZRBbH9sqc/56DqzjxNFzlQpHghRAKdLptKTR8qFQKBgXnrs30ujqGp6E1kI89/1U+5quAFTa+bkWtBIAnZ8iIIuvWyzr7l4H6ziuA/HIuLxYKFJPAVRCGkKJw2GJjRHFD/i9MMyJ5163UlwBLL5pidbrgFy0EQCTXu8lkYePHpaTTzwZVra35B+WPZvL/PnzHQE89thjOBsOk2A6gS5Q0Kq8X1cAvCO8zitBXbQRgHfSq3NtpyxbugzWSOgsNnpLxrcUwNq1a+X555+XJJLTPXv24F80zwXxQeAKQNstUfLQQgAsdXqvB/7t3hflrNPPhDU68Xjc2ZOT6//Zg1IchHZEdUQCqAP5637KjeEZGlmW5YwEr7zyCp6J8APdd4TwQgH04TgBTVlY82ftn8yb3y7dm7tglYY5QQI17zSSSY4CFsQQUTsNJIB+LZZCeG+RWqj6kw9DHd4MgkfCxVyuHVE7rgB4/y/eB0xbnKUQmglgw4+SEv/cIliFYdjDaX46PCd7WB1KYBSI8A9XAFreH8CLjgIoNPnlJQFn5zQ/nd9GNShKeP2nsQSgwQUxXgGUGgHc7cBL3eExonoaRgC5C2ISGAFW4ERZvFWgjq92yOpvroZVGPePEyW9weF+x9oLwLkkUoOL4rnu371P8Nz5c+WRzY/AKowFp+eCuEpvJNGosBLGIoCfoaArgDvvv0usi2fD0hReFK/LtijeG2QcPfaunDjmBFgjicPp+UfnH5xLHpoZVsKSyaTzPfD78AtXALqvB4pxWxRdNsby7gi368Vn5eNnfgzWSNKo+fOPzckvrnZkLmCapjQbrvPzarM0vhM/aRgBcGMsHDmhkcFBabyL4UrlAbZ9/FJFrvlhMsyrm0zTlEaB5V4m/Omcc1sI/Sw0ij8Jx3cvY+zqqm7Z82g0igCcrRFxpADSIjIFTVm4Hsi7Me7hd4/IySecBKswdBAuiGOjEAgdgVdY0UkaARtCT6Dsy5ynEBR9EmLwmwYRwB4IwHQ+CSpBtig+F0C85dDRVoTmY8NRWBqlKDgacFRoJNIYBdjjsxF+Poo9jnwoCBpCAJgDmDm0PboGpVDirQaR3x34nXyg5QOwIsKkQQSwEgJIOJ8EIVBcMMeEpjzeUeBTn/mUbPvxNhkbG4uziLBoCAGgToAQKOl8El1KoYS5wOXWAnn91X04E7nlG7fIrTffCisiLBpBAKwADd0kj2AUyOCgBd6ZYdK5dg3ygS/DigiDRhAAen/nQzgPBHmAjbNZMLXAe40AoQiuXfylKBwqAQsBTJaZJDNZrhT3ijCi7VKIXAIswCuABM6Oe5QG5Iug/bJ2+f73N8jEcZX/YZsBVsJYFmarxvlJgwhgJQSQEDAkgNT+VPsg5k1gakW+CAhHg2v+/ppR5wlcjg0ek4NHDjW8aLhEnOujKIJqnZ80ggBiIpe2TWrrhukRwIFUy+CAHICpHdwriCLYvesFnB1nyXVL5IovfF7OmnqmnDbpNDyT5ch778hvX94ta/9lray7Zx2ewed/rldaPzodVmORxhwBl0VwPZBt2zVPAjaEAMbIRCTAfTCPC4AgDOrFM1p6AatDLJF6t02shPPOP0+efPxJGYNvJ2zYK3PLFu7E7CfcWS6RSDjrgWzbrqnnd1n+9eVy5z/dCUtTAWTkGYQ/rbAchgtAg4tjSsHJsvUQgrtwrhJKXW0WFPF4dgUrYXLKRjFU47BMcvlajPPT6P25FNr2yfmJVwBa7g/qif+JgTaETvMBpeCIwAV0bC/s2j00b+By9jnTnL1t5i74rFNS5Rqj0884XV5+5eW6VJJYmeEyDY4ELgxX2EzTdI5eJ2av7v7bdDrtjCK2bTtHlyDWAnkFgA4Tj3oRy8jstlPbbMlhoA0DH6oPhwloDQdFUeiuht6l1muT98rSRUtg1YckHJa9dy07SlMcfA2OJH6juQD6Uf9vwXGIEQLYuT+VzKDzgNk0MGzyrjF66+CBuleF0um0MyrYuV7d7e1Hg2ETnT6OkCoozvvkefLUz5+S8aeMF/vlx/GMPhgi982Y1BYXD3huOLqWQ2vFOwpwPqHrIbW+Asb2FEIawkijuTAsYnhkWZaEgSsAho+6bY0Y85Q/XUYIgGBoy+DQVDA88l5v8KNHHpLPzb0MVoSXD035kLy29zXkTtrtDj0i/CEFBfD0/lQ3fjAPZlOx8d4H5M6bV8HK8tob+2SyZ/6g2eH9wSb9ySRY+q0Dgj+PCH8Inh8JRoC4aLI82m+827DXsyqkIg88vFE+f9kVsPTbESJWIPwhBlpBIII+HCagNRX5oRDzgYc3PVyXCTLVuPraq+V7//o9WI5/4FEbCoY/ZDQBdOKwDK3piJZbF8aN/zVMgNdAAB04jqCoAFIHUubggLwCsylZPO9q6XmyB1aWbTselU9fcCGs5uS/n/5v+Ys//QtYCBNvWy4Ll2ZDIR3A4D21bWJbWgpQVABE57VBtZIvANKoC+bKYf7nL5N/e+BhWCL2S48XnFBUkry1P/mMLoAmToZdAaSeS0nbx9rwTJZmFIG3+qNh+dO59leKMKoACESQFsyuozUVrgB4O6ZtT2yTz1zwGTyb5b+e+C/51F99ClZz4E1+NVsBugfOb8oolBaAhleK+YFXAGTLz7ZI+4XtsLI0S2LsXf+vXe+ft/KzECUFgGSYF8qkpclKoq4AvJNhFMGVf3vlUIl0+deWyz/f9s8NO0/A0Gd623Sn8kM0uyVSP5JfE8lvH+yilBQAacZRAEMnHkfOBve8mJLZM2cNieDCiy6Urn/vkj/+oz/GWWPx55/8c/mfn/8PLHQIms38ltP7k7IE0IyjQDEBkP2H98tFn75Ynv7Fr3CWnTHe/rgtZ075MM4ag8uu/Jw8/MPNsPBd6Ff3L6v3J2UJgDTbKDCaAMi7A+/JV79+k6y5Yw3Osqz/3nrnYnzd8To/lz1vtDfpFPqU3fuTsgXQbKNAKQG4/PKZX8rfXPA3QyHRxZdcLMn7k3Lq+0/FmV4w5l+67IvDnJ9VH80ueyy79ydlC4A00yhQrgBI3zt98sUvfVE2JTfhLAurRDpt1LX7pd3Sfmm7/ObXv8FZFjq/RiXPLBX0/qQiATTTKFCJAFweffxRmT93/tBowNxg8yOb5bzp5+FMXW5fdbvccdu35GD/2zjL9vyrfnCXfs5fYe9PKhIAwcRYXBp8dpj7DC2cvQBWZQIgR/9wVFbdvUpuufEWnGXhitLErQn5+NkfV2pEYI3/1pUrhyo95LTTJztLnTULe1yuQseVlAqoWAAEoVBDrxHyrgZ1J8Iq5c2Db8ptt98mnXd04iwLR4Qbv7ZcLpt/WUWi8pt/+e6/yg/uu3+Y4xPrIsuZ6NJmnY+XEmt+ilGVABpp+5RCuFeG0WH37tmLZ6pn3/7X5aHNP5Lrv3Q9zo7DjbiuXXadzLloTuAX4DO53bZ9m3R1d8u2rduGQh0XhjyJe1ZqdYFLPrG87U7KxUCrikbePcK9KuzmW2+Wb9zyDTxTO8cGjskven4pD/zgh7L+nvV45jgUw+WfXyiXXHKJmB+c4kuYxKR2c9dm2bpl64ie3oWOf/nShbJwyRV69vrHKbrevxRVC6CRE2J8mXjEZ3wumJWfFMOu3bvEtm2565t3yat7X8Wzx+GepnPmzZWZrTOG7Wlaio3/ttG5Q/5Pt/50aPlCIRjnL1yyUOZe/lndHZ9UnPh6qVoApBG3UPHuNn346GE5+cSTYQXLgUMH5NfP7ZJH/3ObPLbtZ/LUL4b32F5BTDilxdn1mheovLznZdmZSsnPdzxRtJd3odNbF1vCnfA0TXALEityrW+51CQA0mg7SHCDLG6U5Wf4Uw3MHY4cOSy/eeF5nA1nZttM2ZveI6s67xy6SMULt30cP2GczDz/XJkMx3eOZ0zGTxqLjMiWcye1tcOsGvhubaQaKBTyVn8qLX/Wk/1Icp/a+ZTsTPXILTfdoucEVuXUFPq41CwA0gihEHeDYO2fvf/i6xbLurvX4Vm9uHDOp+VnP36sKQRQbdUnH18EQDBB1onDMjQtWfX1bw/dW0Cn3t+Lu20hJ7J0LmmWQdVVn3wMNF9wQqFjYuMVp+NUK7yJ7/0P3S9XXnYlLP1wBcAkd133d5AHaF/hGQkmvFAltmoNfVx8EwCBCLiVSi/MCWha4HX+efO5CdZmGTum9jp8PfBuXU7nX4j6/pwFcxspAWbc3wrnT4tP+CoAolM+kO/8GzZ8H7OyE3GmL+4o4IUjAitBTvvLmY44dKTWkmchfBcA6XkjlcArZz1LUdZ/a51zTzFC59e558+HIwFnm91Vqfm4gpiGcukMCEKLEaLCZc7lEogAiKpLJVjtWf6FG5ySJ+lc2ynXXnNtwzi/C0uj935vray9e63se3UfnikOBcEJslkXWUqKAU5acGdnP8BrBwPyAeWSYi5zXr7oBqfUyYVuP9z8gFzwZ5/ETxobrgv6VeppSaV2yhOPPyFv970tz+96Hj8ZDmeLH7Q3qRUi+Zz05hOYAIgjgmxSPAWtrnhDHtb5V69aHcoyB1VJH9orb737FizMOqNDULHnB3tySW8f7EAIVAAEImiFCGypU2WIvf7KL69wjs3U65eDVwQKwoqPBefvhR0YgQuA1EMEjPXXf3uds7afRL3+SI7hj/Js33MykBnAmVKE4vwkFAGQMEXABHclypsc2v/sL8+TBx78oZx1xln4SUQ+v3/nDfnfI6/BUobQnJ+EJgASxpVkbm1/YXyhfOWmr0jrR1vxbEQxuL8RRwFVgPO3heX8JFQBkCBHAvb4Pej9WeM+5yPniDnuDDwbUYpn3vq1CmFQqD2/S+gCIEGKwOWE2AlyzsSPwYooxe7+F+XQsUOw6kZdnJ/URQAkDBF8ePxUaTkhsJdvGHa+Gbrfeamb85O6CYDkRNANcwqa73AU+OiEadEdHkfh4B8OyW/ffhFWXWCdv71ezk/qKgACEQQ6Y/z+E98vp5/8wUgERahb+BPwDG+51F0AhCJADtaZCWjt0EljTpKzTzkrEkEe9SqBwunuM8ZIR72dn+C9qEOQq0jH4BtnTjD+feNwFvHm0bdkz+G9sEImoFWd1aKUAEjueoKkBJQcT0BS/CGERCeOOQFnzUmdev7+mEjc7/X8taKcAAhCIhN5QTfe3XSc+g5Hgw/80alOa6awiAnv/x5+Td4ZeAdnIZKN99sR8qRFMZQUAIEIWlAhSkiAF9q7QmCi3MgjAh3/9SP/V59kV2QN+pgEnL8PtnIoKwCXoEMiF4ZGLe9Dw7FRRoUjx96R3x99o14rPvtjGfT6PmxdEiTKC4BwNBgYkCTe7DycBs64seOcZJmiOHnsSXhGH+j0dPi+9/rlvcH38Ez4ZES2jBmDeF/RXt8LfEofwhoN8qEgKIRxEAVLqiqFSwxv3oHTH0Fcfwh2vZw+h5KJ7mhoJQDC0SDIOYNyYO5AIVAUnG0+KXcMUhh09PcG3nMcnM5OO/RkdnSUjvWLoZ0AXJyl1SKd+ATTcaoMrjjICRDEiRBGPhQLf8YeuxB0dsIVmoo5+UhY4RFMaike6xdDWwG49GTvWdaJNgEtIjz60TpmVnhPLtXQXgCEYRHmDTrwaTpwGgkhWPrR63eirt+pW7hTiIYQgEskhEBpKMd3aSgBuERC8JWGdHyXhhSAi0cIcQnomoMGZg8cP9moju/S0ALw4iTLGUcM03EaUYyM7MB3lNQ9uS2XphGAC0YFbuHeATMuUXjkwopOEnV89vZpaSKaTgBeOLOcEXEaTptNDP344/MGh906zdz6DT5/BGkSMUROnwe+i4h8crPMllAMuucMmKnFY3dMxNZ1tjZIIgGUADlDiwyINZiRVpxa+MZm4aguTGLh7DFDemUMnL6BKzh+YKBFVAhE0YpEuhXOZkpWFKaEX2ZlmTItcHb8/jQS2F44ey/OIyrAQIvwCQpDjknLYAziGJQWfLstcNJW/CiL4dgT0EaDE0+9OGZhT56RPolJX2wQ9ljpixzdP/4fIsy4vqZVrFkAAAAASUVORK5CYII=";var Zu="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAACMXRFWHRSYXcgcHJvZmlsZSB0eXBlIGlwdGMACklQVEMgcHJvZmlsZQogICAgIDI1NAozODQyNDk0ZDA0MDQwMDAwMDAwMDAwZjExYzAyMDUwMDA3NGM2ZjcyNjU2YzY1NjkxYzAyNTAwMDBmNGM2OTczNjEyMDU3NjkKNzM2MzY4NmY2NjczNmI3OTFjMDI2ZTAwMGY0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzkxYzAyNzQwMGIxNTI2NTZkCjY5NzgyMDZmNjYyMDg0NGM2ZjcyNjU2YzY1Njk5NDIwMjg2ODc0NzQ3MDczM2EyZjJmNzc3Nzc3MmU2NjY5Njc2ZDYxMmU2Mwo2ZjZkMmY2MzZmNmQ2ZDc1NmU2OTc0NzkyZjY2Njk2YzY1MmYzMTMxMzkzODM3MzQzOTM2MzkzMzMyMzgzMDM0MzYzOTM2MzMKMzkyOTIwNjI3OTIwODQ0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzk5NDJjMjA2YzY5NjM2NTZlNzM2NTY0MjA3NTZlCjY0NjU3MjIwODQ0MzQzMzAyMDMxMmUzMDk0MjAyODY4NzQ3NDcwNzMzYTJmMmY2MzcyNjU2MTc0Njk3NjY1NjM2ZjZkNmQ2Zgo2ZTczMmU2ZjcyNjcyZjcwNzU2MjZjNjk2MzY0NmY2ZDYxNjk2ZTJmN2E2NTcyNmYyZjMxMmUzMDJmMjkxYzAyMDAwMDAyMDAKMDQwMAryR8QBAAAF/GlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4KPHg6eG1wbWV0YSB4bWxuczp4PSdhZG9iZTpuczptZXRhLycgeDp4bXB0az0nSW1hZ2U6OkV4aWZUb29sIDEzLjUzJz4KPHJkZjpSREYgeG1sbnM6cmRmPSdodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjJz4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOmRjPSdodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyc+CiAgPGRjOmNyZWF0b3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaT5MaXNhIFdpc2Nob2Zza3k8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvZGM6Y3JlYXRvcj4KICA8ZGM6cmlnaHRzPgogICA8cmRmOkFsdD4KICAgIDxyZGY6bGkgeG1sOmxhbmc9J3gtZGVmYXVsdCc+UmVtaXggb2Yg4oCeTG9yZWxlaeKAnSAoaHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0Njk2MzkpIGJ5IOKAnkxpc2EgV2lzY2hvZnNreeKAnSwgbGljZW5zZWQgdW5kZXIg4oCeQ0MwIDEuMOKAnSAoaHR0cHM6Ly9jcmVhdGl2ZWNvbW1vbnMub3JnL3B1YmxpY2RvbWFpbi96ZXJvLzEuMC8pPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnJpZ2h0cz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6bGFuZz0neC1kZWZhdWx0Jz5Mb3JlbGVpPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnRpdGxlPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpwaG90b3Nob3A9J2h0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8nPgogIDxwaG90b3Nob3A6Q3JlZGl0Pkxpc2EgV2lzY2hvZnNreTwvcGhvdG9zaG9wOkNyZWRpdD4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6cGx1cz0naHR0cDovL25zLnVzZXBsdXMub3JnL2xkZi94bXAvMS4wLyc+CiAgPHBsdXM6TGljZW5zb3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSdSZXNvdXJjZSc+CiAgICAgPHBsdXM6TGljZW5zb3JVUkw+aHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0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";var Ju="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAACMXRFWHRSYXcgcHJvZmlsZSB0eXBlIGlwdGMACklQVEMgcHJvZmlsZQogICAgIDI1NAozODQyNDk0ZDA0MDQwMDAwMDAwMDAwZjExYzAyMDUwMDA3NGM2ZjcyNjU2YzY1NjkxYzAyNTAwMDBmNGM2OTczNjEyMDU3NjkKNzM2MzY4NmY2NjczNmI3OTFjMDI2ZTAwMGY0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzkxYzAyNzQwMGIxNTI2NTZkCjY5NzgyMDZmNjYyMDg0NGM2ZjcyNjU2YzY1Njk5NDIwMjg2ODc0NzQ3MDczM2EyZjJmNzc3Nzc3MmU2NjY5Njc2ZDYxMmU2Mwo2ZjZkMmY2MzZmNmQ2ZDc1NmU2OTc0NzkyZjY2Njk2YzY1MmYzMTMxMzkzODM3MzQzOTM2MzkzMzMyMzgzMDM0MzYzOTM2MzMKMzkyOTIwNjI3OTIwODQ0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzk5NDJjMjA2YzY5NjM2NTZlNzM2NTY0MjA3NTZlCjY0NjU3MjIwODQ0MzQzMzAyMDMxMmUzMDk0MjAyODY4NzQ3NDcwNzMzYTJmMmY2MzcyNjU2MTc0Njk3NjY1NjM2ZjZkNmQ2Zgo2ZTczMmU2ZjcyNjcyZjcwNzU2MjZjNjk2MzY0NmY2ZDYxNjk2ZTJmN2E2NTcyNmYyZjMxMmUzMDJmMjkxYzAyMDAwMDAyMDAKMDQwMAryR8QBAAAF/GlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4KPHg6eG1wbWV0YSB4bWxuczp4PSdhZG9iZTpuczptZXRhLycgeDp4bXB0az0nSW1hZ2U6OkV4aWZUb29sIDEzLjUzJz4KPHJkZjpSREYgeG1sbnM6cmRmPSdodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjJz4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOmRjPSdodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyc+CiAgPGRjOmNyZWF0b3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaT5MaXNhIFdpc2Nob2Zza3k8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvZGM6Y3JlYXRvcj4KICA8ZGM6cmlnaHRzPgogICA8cmRmOkFsdD4KICAgIDxyZGY6bGkgeG1sOmxhbmc9J3gtZGVmYXVsdCc+UmVtaXggb2Yg4oCeTG9yZWxlaeKAnSAoaHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0Njk2MzkpIGJ5IOKAnkxpc2EgV2lzY2hvZnNreeKAnSwgbGljZW5zZWQgdW5kZXIg4oCeQ0MwIDEuMOKAnSAoaHR0cHM6Ly9jcmVhdGl2ZWNvbW1vbnMub3JnL3B1YmxpY2RvbWFpbi96ZXJvLzEuMC8pPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnJpZ2h0cz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6bGFuZz0neC1kZWZhdWx0Jz5Mb3JlbGVpPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnRpdGxlPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpwaG90b3Nob3A9J2h0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8nPgogIDxwaG90b3Nob3A6Q3JlZGl0Pkxpc2EgV2lzY2hvZnNreTwvcGhvdG9zaG9wOkNyZWRpdD4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6cGx1cz0naHR0cDovL25zLnVzZXBsdXMub3JnL2xkZi94bXAvMS4wLyc+CiAgPHBsdXM6TGljZW5zb3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSdSZXNvdXJjZSc+CiAgICAgPHBsdXM6TGljZW5zb3JVUkw+aHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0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";var $u="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAACMXRFWHRSYXcgcHJvZmlsZSB0eXBlIGlwdGMACklQVEMgcHJvZmlsZQogICAgIDI1NAozODQyNDk0ZDA0MDQwMDAwMDAwMDAwZjExYzAyMDUwMDA3NGM2ZjcyNjU2YzY1NjkxYzAyNTAwMDBmNGM2OTczNjEyMDU3NjkKNzM2MzY4NmY2NjczNmI3OTFjMDI2ZTAwMGY0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzkxYzAyNzQwMGIxNTI2NTZkCjY5NzgyMDZmNjYyMDg0NGM2ZjcyNjU2YzY1Njk5NDIwMjg2ODc0NzQ3MDczM2EyZjJmNzc3Nzc3MmU2NjY5Njc2ZDYxMmU2Mwo2ZjZkMmY2MzZmNmQ2ZDc1NmU2OTc0NzkyZjY2Njk2YzY1MmYzMTMxMzkzODM3MzQzOTM2MzkzMzMyMzgzMDM0MzYzOTM2MzMKMzkyOTIwNjI3OTIwODQ0YzY5NzM2MTIwNTc2OTczNjM2ODZmNjY3MzZiNzk5NDJjMjA2YzY5NjM2NTZlNzM2NTY0MjA3NTZlCjY0NjU3MjIwODQ0MzQzMzAyMDMxMmUzMDk0MjAyODY4NzQ3NDcwNzMzYTJmMmY2MzcyNjU2MTc0Njk3NjY1NjM2ZjZkNmQ2Zgo2ZTczMmU2ZjcyNjcyZjcwNzU2MjZjNjk2MzY0NmY2ZDYxNjk2ZTJmN2E2NTcyNmYyZjMxMmUzMDJmMjkxYzAyMDAwMDAyMDAKMDQwMAryR8QBAAAF/GlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4KPHg6eG1wbWV0YSB4bWxuczp4PSdhZG9iZTpuczptZXRhLycgeDp4bXB0az0nSW1hZ2U6OkV4aWZUb29sIDEzLjUzJz4KPHJkZjpSREYgeG1sbnM6cmRmPSdodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjJz4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOmRjPSdodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyc+CiAgPGRjOmNyZWF0b3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaT5MaXNhIFdpc2Nob2Zza3k8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvZGM6Y3JlYXRvcj4KICA8ZGM6cmlnaHRzPgogICA8cmRmOkFsdD4KICAgIDxyZGY6bGkgeG1sOmxhbmc9J3gtZGVmYXVsdCc+UmVtaXggb2Yg4oCeTG9yZWxlaeKAnSAoaHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0Njk2MzkpIGJ5IOKAnkxpc2EgV2lzY2hvZnNreeKAnSwgbGljZW5zZWQgdW5kZXIg4oCeQ0MwIDEuMOKAnSAoaHR0cHM6Ly9jcmVhdGl2ZWNvbW1vbnMub3JnL3B1YmxpY2RvbWFpbi96ZXJvLzEuMC8pPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnJpZ2h0cz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6bGFuZz0neC1kZWZhdWx0Jz5Mb3JlbGVpPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnRpdGxlPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpwaG90b3Nob3A9J2h0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8nPgogIDxwaG90b3Nob3A6Q3JlZGl0Pkxpc2EgV2lzY2hvZnNreTwvcGhvdG9zaG9wOkNyZWRpdD4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6cGx1cz0naHR0cDovL25zLnVzZXBsdXMub3JnL2xkZi94bXAvMS4wLyc+CiAgPHBsdXM6TGljZW5zb3I+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSdSZXNvdXJjZSc+CiAgICAgPHBsdXM6TGljZW5zb3JVUkw+aHR0cHM6Ly93d3cuZmlnbWEuY29tL2NvbW11bml0eS9maWxlLzExOTg3NDk2OTMyODA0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";ee.enabled=!1;var ju=[Xu,qu,Yu,Zu,Ju,$u],on=matchMedia("(prefers-reduced-motion:reduce)").matches,br=innerWidth<760,td=()=>document.documentElement.classList.contains("boot"),qo=i=>document.querySelector(i),_s={x:0,y:0};on||addEventListener("pointermove",i=>{_s.x=i.clientX/innerWidth*2-1,_s.y=i.clientY/innerHeight*2-1});var Ku=11,Se=()=>(Ku=Ku*16807%2147483647)/2147483647,ed=i=>new Promise((t,e)=>{let n=new Image;n.onload=()=>t(n),n.onerror=e,n.src=i}),Mr=(i,t,e)=>{let n=document.createElement("canvas");n.width=i,n.height=t,e(n.getContext("2d"),i,t);let s=new Xs(n);return s.anisotropy=4,s},nd=(i,t=1.25)=>{let e=new Vo({antialias:!0,alpha:i,powerPreference:"high-performance"});return e.outputColorSpace=xi,e.setPixelRatio(Math.min(devicePixelRatio,t)),e},Sr=i=>Mr(128,128,t=>{let e=t.createRadialGradient(64,64,0,64,64,64);e.addColorStop(0,`rgba(${i},1)`),e.addColorStop(.25,`rgba(${i},.45)`),e.addColorStop(1,`rgba(${i},0)`),t.fillStyle=e,t.fillRect(0,0,128,128)}),Qu=-6,m_={vertexShader:`uniform vec3 uSize; varying vec3 vP; varying vec3 vN; varying float vD; varying float vY;
    void main(){ vP=position*uSize; vP.y+=uSize.y*.5; vN=normal; vec4 w=modelMatrix*vec4(position*uSize,1.); vY=w.y; vec4 m=viewMatrix*w; vD=-m.z; gl_Position=projectionMatrix*m; }`,fragmentShader:`uniform vec3 uSize,uTop,uBot,uFog; uniform float uSeed,uShare,uTime,uBlank; varying vec3 vP,vN; varying float vD,vY;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1))+uSeed*17.)*43758.5453); }
    void main(){
      float side=abs(vN.x), wide=mix(uSize.x,uSize.z,side), u=mix(vP.x,vP.z,side)+wide*.5, top=uSize.y-vP.y;
      vec3 c=mix(uTop,uBot,clamp(top/uSize.y,0.,1.)); c*=vN.x<-.5?1.3:vN.x>.5?.55:1.;
      if(vN.y>.5) c=uTop*1.7;
      else {
        float n=max(1.,floor((wide-.7)/1.5)), pad=(wide-n*1.5)*.5; vec2 q=vec2((u-pad)/1.5,(top-.8)/1.9), id=floor(q), f=fract(q)-.5;
        bool ok=q.x>0.&&q.x<n&&q.y>0.&&vP.y>.6&&!(uBlank>0.&&side<.5&&id.y>=1.&&id.y<3.);
        c+=smoothstep(.22,.0,top)*.35;                                   // g\u1EDD m\xE1i
        c*=1.-.10*step(.93,fract(top/1.9+.08));                          // ng\u1EA5n t\u1EA7ng
        if(ok){
          vec2 d=abs(f)-vec2(.27,.29); float m=1.-smoothstep(0.,.03,max(d.x,d.y));
          float r=h(id+side*9.), on=step(1.-uShare,r)*smoothstep(0.,.35,uTime-.3-h(id+3.)*3.);
          on*=.9+.1*sin(uTime*(.6+r*2.)+r*40.);
          vec3 lamp=h(id+7.)<.76?mix(vec3(1.,.66,.27),vec3(1.,.9,.64),f.y*-1.+.5):mix(vec3(.4,.62,1.),vec3(.8,.9,1.),f.y*-1.+.5);
          float bar=smoothstep(.018,.03,abs(f.x))*smoothstep(.018,.03,abs(f.y+.06));
          vec3 glass=mix(vec3(.045,.06,.17),lamp*mix(.6,1.,bar),on);
          c=mix(c,glass,m); c+=lamp*on*(1.-m)*exp(-dot(max(d,0.),max(d,0.))*26.)*.34;
        }
      }
      c=mix(c,uFog,smoothstep(34.,120.,vD)*.92); c=mix(c,vec3(.80,.50,.62),smoothstep(3.,-6.,vY)*.38);
      gl_FragColor=vec4(c,1.);
    }`};async function g_(){let i=qo(".hero"),t=qo(".end"),e=nd(!1,br?1.75:1.25),n=e.domElement;n.className="gl3";let s=new Jn,r=new Ie(38,1,.1,300),a={value:0},o=new Vt("#5B52B4"),l=F=>Mr(4,512,O=>{let J=O.createLinearGradient(0,0,0,512);F.forEach(([ot,It])=>J.addColorStop(ot,It)),O.fillStyle=J,O.fillRect(0,0,4,512)}),c={hero:l([[0,"#060A20"],[.35,"#121A52"],[.64,"#373C9B"],[.84,"#8660B6"],[1,"#EE9F82"]]),end:l([[0,"#4C4AB0"],[.16,"#2A2F86"],[.45,"#1A2264"],[.8,"#6A56B4"],[1,"#F0A080"]])},h=new Xe(1,1,1),d=await Promise.all(ju.map(ed)),u=Sr("255,196,96"),f=Sr("255,226,170"),_=d.map(F=>Mr(240,270,O=>{let J=O.createLinearGradient(0,0,0,270);J.addColorStop(0,"#FFF1C6"),J.addColorStop(1,"#FFB650"),O.fillStyle=J,O.fillRect(0,0,240,270),O.drawImage(F,42,74,156,156),O.fillStyle="#E98359",O.beginPath(),O.moveTo(0,0),O.lineTo(74,0),O.quadraticCurveTo(64,110,0,160),O.fill(),O.beginPath(),O.moveTo(240,0),O.lineTo(166,0),O.quadraticCurveTo(176,110,240,160),O.fill(),O.fillStyle="#7A4A5A",O.fillRect(0,232,240,38),O.fillStyle="#39458F",O.fillRect(34,206,74,26),O.fillStyle="#F6F8FE",O.fillRect(118,214,84,18),O.strokeStyle="#7986DC",O.lineWidth=12,O.strokeRect(6,6,228,258)})),y=(F,[O,J,ot],It,Y,ct,Mt=0)=>{let Ct=ct?6:4+Se()*4,lt=J>6.5,Et=new ne(h,new Ke({...m_,uniforms:{uSize:{value:new P(J,ot,Ct)},uTop:{value:new Vt(lt?"#2C3A86":"#3C4BA2")},uBot:{value:new Vt(lt?"#191F55":"#262E72")},uFog:{value:o},uSeed:{value:Se()*10},uShare:{value:Y},uTime:a,uBlank:{value:ct&&lt?1:0}}}));if(Et.position.set(O,Qu+ot/2,It),Et.rotation.y=Mt,Et.frustumCulled=!1,F.add(Et),!ct)return;let Jt=ot/2,Pt=new rn({color:"#5866C4"}),yt=new rn({color:"#3B478F"}),Dt=(X,nt,et,xt,ut)=>{let Rt=new ne(X,nt);return Rt.position.set(et,xt,ut),Et.add(Rt),Rt};if(lt){Dt(new Qn(.8,.8,1.3,20),yt,J*.22,Jt+1.1,0),Dt(new Qn(.86,.86,.16,20),Pt,J*.22,Jt+1.8,0),[-1,1].forEach(et=>Dt(new Qn(.06,.06,.6),Pt,J*.22+et*.55,Jt+.3,.4));let X=(J>7.2,2),nt=(J-1)/X;for(let et=0;et<X;et++){let xt=-J/2+.5+nt*(et+.5),ut=Jt-.8-1.9*2;Dt(new Si(2.35,2.65),new rn({map:_[p++%6],color:"#E2DCD6",transparent:!0}),xt,ut,Ct/2+.06).renderOrder=2,Dt(new Xe(2.8,.2,.5),Pt,xt,ut-1.4,Ct/2+.2);let Rt=new kn(new Cn({map:u,blending:mn,depthWrite:!1,opacity:.3}));Rt.renderOrder=1,Rt.scale.set(7,7,1),Rt.position.set(xt,ut,Ct/2+.4),Et.add(Rt)}}else{let X=[];[-1,1].forEach(nt=>Dt(new Qn(.05,.05,1.8),Pt,nt*(J/2-.3),Jt+.9,Ct/2-.3));for(let nt=0;nt<=12;nt++){let et=nt/12;X.push(new P((et-.5)*(J-.6),Jt+1.8-4.4*et*(1-et),Ct/2-.3))}Et.add(new Hs(new ve().setFromPoints(X),new es({color:"#7986DC"}))),Et.add(new yi(new ve().setFromPoints(X.filter((nt,et)=>et%2)),new Kn({map:f,size:1.1,transparent:!0,depthWrite:!1,blending:mn})))}},p=0,g={hero:[[-21.5,7,8],[-14,6,5.6],[-6.6,7.4,9.2],[.6,6,6.6],[8,7.6,18],[15.4,6,14],[22.6,7.4,21]],end:[[-21.6,7,17],[-14.4,6,12],[-7.2,7,8.6],[0,6,5],[7.2,7,8.6],[14.4,6,12.6],[21.6,7,18]]},T={};for(let F of["hero","end"]){let O=T[F]=new Le;s.add(O),p=0,g[F].forEach((J,ot)=>y(O,J,0,F==="hero"?.36:.96,!0,(3-ot)*.035));for(let J=1;J<4;J++)for(let ot=-30-J*14;ot<30+J*14;){let It=5+Se()*5,Y=ot/(30+J*14),ct=(F==="hero"?3+Math.max(0,Y+.1)*19:6+Math.abs(Y)*17)+Se()*5+J*1.2;y(O,[ot+It/2,It,ct],-13*J,F==="hero"?.42:.8,!1,(Se()-.5)*.3),ot+=It+1+Se()*3}}let w=[];for(let F=0;F<700;F++){let O=(Se()-.5)*260,J=Se()*80-6;O<2&&O>-70&&J<44||w.push(new P(O,J,-100-Se()*30))}let M=new yi(new ve().setFromPoints(w),new Kn({map:Sr("235,240,255"),size:1.5,transparent:!0,depthWrite:!1,blending:mn}));s.add(M);let E=new Le,b=new kn(new Cn({map:Sr("200,214,255"),transparent:!0,depthWrite:!1,blending:mn,opacity:.5}));b.scale.set(42,42,1);let m=new ne(new as(4.2,48,48),new rn({color:"#C9D2EC",map:Mr(512,256,F=>{F.fillStyle="#E9EFFF",F.fillRect(0,0,512,256);for(let O=0;O<46;O++){let J=5+Se()*20;F.fillStyle=`rgba(120,142,204,${.22+Se()*.3})`,F.beginPath(),F.arc(Se()*512,30+Se()*196,J,0,7),F.fill()}})}));E.add(b,m),E.position.set(3,28,-60),s.add(E);let S=Mr(128,160,F=>{let O=F.createRadialGradient(64,84,6,64,84,64);O.addColorStop(0,"rgba(255,170,80,.75)"),O.addColorStop(1,"rgba(255,150,60,0)"),F.fillStyle=O,F.fillRect(0,0,128,160);let J=F.createRadialGradient(64,104,2,64,88,34);J.addColorStop(0,"#FFFBE6"),J.addColorStop(.5,"#FFC766"),J.addColorStop(1,"#F07C3C"),F.fillStyle=J,F.beginPath(),F.moveTo(46,58),F.quadraticCurveTo(64,48,82,58),F.lineTo(78,110),F.lineTo(50,110),F.closePath(),F.fill()}),D=Array.from({length:br?16:34},()=>{let F=new kn(new Cn({map:S,transparent:!0,depthWrite:!1})),O=-30+Se()*34,J=1.5+Se()*1.6;return F.scale.set(J,J*1.25,1),F.userData={x:(Se()-.5)*56,z:O,o:Se()*40,v:.7+Se()*.9},s.add(F),F}),R,U={x:0,y:0},z="",N=F=>{let O=R.clientWidth,J=R.clientHeight;F!==!0&&z===O+"x"+J||(z=O+"x"+J,e.setSize(O,J,!1),r.aspect=O/J,r.updateProjectionMatrix())},B=F=>{if(R===F)return;R=F,R.prepend(n);let O=R===i;T.hero.visible=O,E.visible=O&&!br,T.end.visible=!O,s.background=O?c.hero:c.end,M.position.x=0,a.value=on?9:0,N()};R=i,N(),await e.compileAsync(s,r),e.render(s,r),R=null,B(t),e.render(s,r),B(i),e.render(s,r),addEventListener("resize",()=>{N(),on&&j()});let V=performance.now(),Z=0,H=0,j=()=>{let F=innerHeight,O=i.getBoundingClientRect(),J=t.getBoundingClientRect(),ot=O.bottom>0?i:J.top<F?t:null,It=performance.now(),Y=It-V,ct=Math.min(Y/1e3,.05);if(V=It,ot&&Y<250&&++H>30&&(Z+=Y,H===90&&(Z/60>21&&e.getPixelRatio()>.75&&(e.setPixelRatio(e.getPixelRatio()*.8),N(!0)),H=0,Z=0)),ot&&!td()){B(ot),on||(a.value+=ct);let Mt=a.value,Ct=ot.getBoundingClientRect(),lt=ot===i?Math.min(1,Math.max(0,-Ct.top/Ct.height)):Math.min(1,Math.max(0,Ct.top/F))*.6;U.x+=(_s.x-U.x)*.05,U.y+=(_s.y-U.y)*.05,r.position.set(U.x*3.4,9-U.y*1.3+lt*9,40-lt*9),r.lookAt(U.x*.6,9+lt*1.5,0),m.rotation.y=Mt*.04,D.forEach((Et,Jt)=>{let Pt=Et.userData,yt=(Pt.o+Mt*Pt.v)%40;Et.visible=ot===t||Jt%4===0&&Pt.x>0,Et.position.set((ot===t?Math.sign(Pt.x)*(15+Math.abs(Pt.x)*.55):Pt.x)+Math.sin(Mt*.4+Jt)*1.2,Qu+yt,Pt.z),Et.material.opacity=Math.min(1,yt/5,(40-yt)/8)}),e.render(s,r)}on||requestAnimationFrame(j)};j(),on&&addEventListener("scroll",j,{passive:!0})}async function __(){let i=qo(".ring"),t=qo(".beat"),e=nd(!0,br?3:2),n=e.domElement;n.className="glring",i.prepend(n);let s=new Jn,r=new Ie(30,1,.1,50);r.position.z=12.69;let a=new fs(e);s.environment=a.fromScene(new Xo,.04).texture,s.environmentIntensity=.38;let o=new Le;s.add(o);let l=2.1,c={focus:"#5C9BFF",short:"#FFB648",long:"#FF8466"},h=new Vt(c.focus),d=new Vt,u=new si("#fff",34);u.position.set(-4,5,6);let f=new si(h,40);f.position.set(3,-3,3),s.add(u,f);class _ extends He{constructor(Dt){super(),this.r=Dt}getPoint(Dt,X=new P){let nt=Math.PI/2-Dt*Math.PI*1.99999;return X.set(Math.cos(nt)*this.r,Math.sin(nt)*this.r,0)}}let y={uP:{value:0},uDash:{value:0},uC:{value:h},uT:{value:0}},p=new Ke({uniforms:y,vertexShader:"varying float vA; varying vec3 vN,vV; void main(){ vA=uv.x; vec4 m=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-m.xyz); gl_Position=projectionMatrix*m; }",fragmentShader:"uniform float uP,uDash,uT; uniform vec3 uC; varying float vA; varying vec3 vN,vV; void main(){ if(vA>uP||(uDash>.5&&fract(vA*34.)>.66)) discard; float f=max(dot(vN,vV),0.); float run=smoothstep(.12,0.,abs(fract(vA-uT*.09)-.5)); vec3 c=mix(uC*.55,mix(uC,vec3(1.),.22),f)+vec3(.45)*pow(max(dot(vN,normalize(vec3(-.4,.6,.7))),0.),24.); gl_FragColor=vec4(c+run*.12,1.); }"}),g=new ne(new jn(l,.15,32,160),new ti({color:"#AFC6FF",roughness:.08,metalness:.1,clearcoat:1,transparent:!0,opacity:.3,envMapIntensity:1.5})),T=new ne(new os(new _(l),300,.115,20),p),w=new Le;[l-.1,l+.1].forEach(yt=>w.add(new ne(new os(new _(yt),300,.05,14),p)));let M=new ne(new as(1.52,64,48),new ti({color:"#0D1644",roughness:.12,metalness:.25,clearcoat:1,clearcoatRoughness:.05,transparent:!0,opacity:.72,envMap:s.environment,envMapIntensity:.07}));M.scale.z=.16,M.position.z=-.35;let E=new ne(new jn(1.54,.022,12,120),new rn({color:"#DCE8FF",transparent:!0,opacity:.6}));E.position.z=-.3;let b=Sr("255,255,255"),m=new kn(new Cn({map:b,color:h,blending:mn,depthWrite:!1}));m.scale.set(1.5,1.5,1),o.add(g,T,w,M,E,m);let S=new vi(new Xe(.018,.1,.03),new rn({color:"#BFD0FF",transparent:!0,opacity:.6}),60),D=new Pe;for(let yt=0;yt<60;yt++){let Dt=yt/60*Math.PI*2;D.position.set(Math.cos(Dt)*1.74,Math.sin(Dt)*1.74,-.1),D.rotation.z=Dt-Math.PI/2,D.scale.setScalar(yt%5?.7:1.35),D.updateMatrix(),S.setMatrixAt(yt,D.matrix)}o.add(S);let R=(await Promise.all(ju.map(ed))).map((yt,Dt)=>{let X=new Le,nt=Math.PI/2-Dt*Math.PI/3;X.position.set(Math.cos(nt)*l,Math.sin(nt)*l,.22);let et=new De(yt);et.needsUpdate=!0,et.anisotropy=8,X.add(new ne(new ns(.375,48),new rn({map:et})),new ne(new jn(.395,.038,16,60),new ti({color:"#E8EFFF",roughness:.1,metalness:.85,clearcoat:1})));let xt=new kn(new Cn({map:b,color:h,blending:mn,depthWrite:!1,opacity:.5}));return xt.scale.set(1.7,1.7,1),xt.position.z=-.15,X.add(xt),o.add(X),X}),U=420,z=new Float32Array(U*3),N=Array.from({length:U},()=>[1.7+Se()*1.6,Se()*6.28,(Se()-.5)*1.8,.05+Se()*.16]),B=new yi(new ve().setAttribute("position",new We(z,3)),new Kn({map:b,color:h,size:.1,transparent:!0,depthWrite:!1,blending:mn}));B.frustumCulled=!1,o.add(B);let V=(yt,Dt=0)=>new ti({color:yt,roughness:.28,metalness:Dt,clearcoat:.8}),Z={focus:new Le,short:new Le,long:new Le};["#547FE4","#FFC65E","#F6F8FE"].forEach((yt,Dt)=>{let X=new Le,nt=.95-Dt*.1;X.add(new ne(new Xe(nt,.17,.68),V(yt)));let et=new ne(new Xe(nt-.04,.11,.68),V("#FFFFFF"));et.position.x=.045,X.add(et),X.position.y=Dt*.175-.18,X.rotation.y=Dt*.4-.3,Z.focus.add(X)});let H=new ne(new sr([[0,-.35],[.27,-.35],[.32,-.28],[.36,.35],[.31,.35],[.28,-.2],[0,-.24]].map(([yt,Dt])=>new at(yt,Dt)),40),V("#F6F8FE"));H.material.side=an;let j=new ne(new jn(.19,.05,14,30),V("#F6F8FE"));j.position.x=.42;let F=new ne(new ns(.315,36),V("#8A4B22"));F.rotation.x=-Math.PI/2,F.position.y=.25,Z.short.add(H,j,F);let O=new ss;O.absarc(0,0,.5,.75,Math.PI*2-.75,!1),O.absarc(.366,0,.3408,-Math.PI/2-0,Math.PI/2,!0),Z.long.add(new ne(new ir(O,{depth:.12,bevelSize:.05,bevelThickness:.05,bevelSegments:5,curveSegments:30}),V("#FFE3A3",.2))),Object.values(Z).forEach(yt=>{yt.position.set(br?1.95:2.55,-2.2,.6),yt.scale.setScalar(0),s.add(yt)});let J=()=>{e.setSize(n.clientWidth,n.clientHeight,!1)};J(),new ResizeObserver(J).observe(n),Object.values(Z).forEach(yt=>yt.scale.setScalar(.01)),await e.compileAsync(s,r),e.render(s,r),Object.values(Z).forEach(yt=>yt.scale.setScalar(0));let ot=performance.now(),It=0,Y=null,ct=9,Mt=0,Ct=!0,lt=0,Et=0;new IntersectionObserver(([yt])=>{Ct=yt.isIntersecting,Ct&&on&&Jt()}).observe(t);let Jt=()=>{let yt=performance.now(),Dt=Math.min((yt-ot)/1e3,.05),{key:X,progress:nt}=window.nezBeat;ot=yt,It+=on?0:Dt,ct+=Dt,X!==Y&&(ct=Y?0:9,Y=X);let et=on?1:.06;h.lerp(d.set(c[X]),et),f.color.copy(h),m.material.color.copy(h),B.material.color.copy(h),R.forEach(Rt=>Rt.children[2].material.color.copy(h)),Mt+=(nt-Mt)*(on?1:.07),y.uP.value=Mt,y.uT.value=It,y.uDash.value=X==="short"?1:0,T.visible=X!=="long",w.visible=X==="long";let xt=Math.PI/2-Mt*Math.PI*2;m.position.set(Math.cos(xt)*l,Math.sin(xt)*l,.2),o.rotation.y+=(_s.x*.32+Math.sin(It*.5)*.07-o.rotation.y)*.06,o.rotation.x+=(_s.y*.22+Math.cos(It*.4)*.05-o.rotation.x)*.06,R.forEach((Rt,wt)=>{let Yt=Math.min(1,Math.max(0,(ct-wt*.04)/1.1));Rt.scale.setScalar(1+Math.sin(Yt*Math.PI)*.2),Rt.rotation.set(-o.rotation.x,-o.rotation.y,0)});let ut=X==="focus"?1:.4;N.forEach((Rt,wt)=>{Rt[1]-=Rt[3]*Dt*ut,z[wt*3]=Math.cos(Rt[1])*Rt[0],z[wt*3+1]=Math.sin(Rt[1])*Rt[0],z[wt*3+2]=Rt[2]+Math.sin(It+wt)*.1}),B.geometry.attributes.position.needsUpdate=!0;for(let[Rt,wt]of Object.entries(Z)){let Yt=wt.scale.x+((Rt===X?1:0)-wt.scale.x)*(on?1:.09);wt.scale.setScalar(Yt),wt.visible=Yt>.01,wt.position.y=-2.2+Math.sin(It*1.1)*.09,wt.rotation.set(.38,Rt==="long"?Math.sin(It*.6)*.6:It*.45,Rt==="long"?.5:.08)}e.render(s,r)},Pt=()=>{let yt=performance.now()-ot;Ct&&!td()&&(yt<250&&(lt+=yt,++Et===60&&(lt/60>21&&e.getPixelRatio()>1.5&&(e.setPixelRatio(Math.max(1.5,e.getPixelRatio()*.8)),J()),Et=0,lt=0)),Jt()),requestAnimationFrame(Pt)};on?(Jt(),setInterval(()=>Ct&&Jt(),1e3)):Pt()}window.nezScene=g_().then(()=>document.documentElement.classList.add("gl-city")).catch(i=>console.warn("3D city off",i)).then(()=>(window.nezStep?.(.8),__())).then(()=>document.documentElement.classList.add("gl-ring")).catch(i=>{document.querySelector(".glring")?.remove(),console.warn("3D ring off",i)});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
