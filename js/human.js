// 真人角色：MakeHuman 人體（CC0）＋ CMU 動作捕捉，GPU 蒙皮實例化。皮膚毛孔、指紋、虹膜、髮絲都在著色器裡
import*as T from'./three.module.min.js';import{uC,uN,uTime,uWx}from'./mats.js';import{MOV}from'./post.js';
const MAXC=128,NB=57,PW=15;let M,buf,ready=false;export const hq={lod:1,hair:1,max:96};
const bD=new Float32Array(NB*3*4*MAXC),pD=new Float32Array(PW*4*MAXC);
const bT=new T.DataTexture(bD,NB*3,MAXC,T.RGBAFormat,T.FloatType),pT=new T.DataTexture(pD,PW,MAXC,T.RGBAFormat,T.FloatType);
const q4=()=>new Float32Array(4);
const arr=(C,o,n,b=buf)=>new C(b||buf,o,n);
let CL={},J=[],BI={},rest={};
export async function loadHuman(){const[j,b]=await Promise.all([fetch('data/human.json').then(r=>r.json()),fetch('data/human.bin').then(r=>r.arrayBuffer())]);M=j;buf=b;M.bones.forEach((n,i)=>BI[n]=i);
 J=M.joints.map((l,v)=>{const a=new Float32Array(NB*3);l.forEach((p,i)=>{a[i*3]=p[0]/10;a[i*3+1]=(p[1]-M.floor[v])/10+.017;a[i*3+2]=p[2]/10});return a});
 for(const k in M.clips){const c=M.clips[k];CL[k]={n:c.f,loop:c.loop,sp:c.sp,q:arr(Int16Array,c.q,c.f*M.mb.length*4),y:arr(Int16Array,c.y,c.f),off:0,k}}
 // 每段動作的腳底高度校正
 const S=mkS();for(const k in CL){const c=CL[k],l=[];for(let f=0;f<c.n;f+=3){pose(c,f,S.q,1);S.y=c.y[f]/10000;fk(S,0);let m=9;for(const n of['foot.L','foot.R','toe1-1.L','toe1-1.R','wrist.L','wrist.R','head','lowerleg01.L','lowerleg01.R']){const i=BI[n],h=S.p[i*3+1]-(n[0]==='f'||n[0]==='t'?J[0][i*3+1]:.09);m=Math.min(m,h)}l.push(m)}l.sort((a,b)=>a-b);c.off=-l[Math.floor(l.length*(k==='jump'?.1:k==='run'?.12:.35))];if(k==='getup'||k==='fall')c.off=-l[Math.floor(l.length*.3)]}
 NB0=M.variants.length;BJ=M.joints;SLD={};for(const e of M.sl)SLD[e.k]=e;ready=true}
let NB0=11,BJ,SLD;
const mkS=()=>{const q=new Float32Array(NB*4),g=new Float32Array(NB*4);for(let i=0;i<NB;i++)q[i*4+3]=1;return{q,g,p:new Float32Array(NB*3),y:.86,ov:{}}};
// 取出某一格姿勢；w=1 直接設定，其餘平滑靠近
function pose(c,f,q,w,q0){const N=M.mb.length,a=Math.floor(f),t=f-a,i0=(c.loop?((a%c.n)+c.n)%c.n:Math.min(c.n-1,Math.max(0,a)))*N*4,i1=(c.loop?(a+1)%c.n:Math.min(c.n-1,a+1))*N*4;for(let m=0;m<N;m++){const o=M.mb[m]*4,A=i0+m*4,B=i1+m*4;let d=0;for(let k=0;k<4;k++)d+=c.q[A+k]*c.q[B+k];const s=d<0?-1:1;let l=0,e=0;const v=[0,0,0,0];for(let k=0;k<4;k++){v[k]=c.q[A+k]*(1-t)+c.q[B+k]*t*s;l+=v[k]*v[k]}l=Math.sqrt(l)||1;for(let k=0;k<4;k++){v[k]/=l;e+=v[k]*q[o+k]}const g=e<0?-1:1;l=0;for(let k=0;k<4;k++){q[o+k]=q[o+k]*(1-w)+v[k]*w*g;l+=q[o+k]*q[o+k]}l=Math.sqrt(l)||1;for(let k=0;k<4;k++)q[o+k]/=l}}
function fk(S,v){const P=M.parent,j=J[v],{q,g,p}=S;for(let i=0;i<NB;i++){const a=P[i],o=i*4,x=q[o],y=q[o+1],z=q[o+2],w=q[o+3];if(a<0){g[o]=x;g[o+1]=y;g[o+2]=z;g[o+3]=w;p[0]=0;p[1]=S.y;p[2]=0;continue}const b=a*4,X=g[b],Y=g[b+1],Z=g[b+2],W=g[b+3];const ov=S.ov[i];if(ov){g[o]=ov[0];g[o+1]=ov[1];g[o+2]=ov[2];g[o+3]=ov[3]}else{g[o]=W*x+X*w+Y*z-Z*y;g[o+1]=W*y-X*z+Y*w+Z*x;g[o+2]=W*z+X*y-Y*x+Z*w;g[o+3]=W*w-X*x-Y*y-Z*z}
  const dx=j[i*3]-j[a*3],dy=j[i*3+1]-j[a*3+1],dz=j[i*3+2]-j[a*3+2],tx=2*(Y*dz-Z*dy),ty=2*(Z*dx-X*dz),tz=2*(X*dy-Y*dx);p[i*3]=p[a*3]+dx+W*tx+Y*tz-Z*ty;p[i*3+1]=p[a*3+1]+dy+W*ty+Z*tx-X*tz;p[i*3+2]=p[a*3+2]+dz+W*tz+X*ty-Y*tx}}
// ── 幾何 ──
const gc=new Map(),pos0={};
function posOf(part,v){const k=part+v;if(pos0[k])return pos0[k];const d=M.parts[part],hair=d.pos.length===1;const s=hair?arr(Int16Array,d.pos[0],d.n*3,d.B):raw(part,v),o=new Float32Array(d.n*3),f=M.floor[v]/10-.017,k2=M.scale/10;let D=null,rt=null;if(hair&&v){const a=raw('body',0),b=raw('body',v);rt=arr(Uint16Array,d.root,d.n,d.B);D=i=>(b[i]-a[i])}for(let i=0;i<d.n;i++)for(let c=0;c<3;c++)o[i*3+c]=(s[i*3+c]+(D?D(rt[i]*3+c):0))*k2-(c===1?f:0);return pos0[k]=o}
// 髮型檔案要用到才下載
const hl={};export function hairReady(k){const d=M.parts[k];if(!d)return 0;if(d.B)return 1;if(!hl[k])hl[k]=(async()=>{try{const r=await fetch(`data/hair/${d.f}.dat`);if(!r.ok)throw Error(r.status);d.B=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}catch(e){console.warn('hair',e);setTimeout(()=>{hl[k]=0},2e4)}})();return 0}
// ── 捏臉：基礎臉＋拉桿位移 ──
const CV=new Map(),CVB={},rawC={};
function raw(part,v){const d=M.parts[part],n=d.n*3,b=CVB[v];if(!b)return arr(Int16Array,d.pos[v],n);const k=part+v;if(rawC[k])return rawC[k];const o=Float32Array.from(arr(Int16Array,d.pos[b.b],n));for(const q in b.fc){const e=SLD[q],w=b.fc[q];if(!e||!w)continue;const s=e.d[w>0?0:1].p[part],a=Math.abs(w);if(!s)continue;const ix=arr(Uint16Array,s[0],s[2]),dv=arr(Int16Array,s[1],s[2]*3);for(let i=0;i<s[2];i++){const g=ix[i]*3;o[g]+=dv[i*3]*a;o[g+1]+=dv[i*3+1]*a;o[g+2]+=dv[i*3+2]*a}}return rawC[k]=o}
function fit(v){const b=CVB[v],j=BJ[b.b].map(p=>[...p]);for(const q in b.fc){const e=SLD[q],w=b.fc[q];if(!e||!w)continue;const l=e.d[w>0?0:1].j,a=Math.abs(w);if(l.length)for(let i=0;i<NB;i++)for(let c=0;c<3;c++)j[i][c]+=l[i*3+c]*a}const P=raw('body',v);let m=1e9;for(let i=1;i<P.length;i+=3)if(P[i]<m)m=P[i];M.floor[v]=m*M.scale;const a=J[v]??=new Float32Array(NB*3);for(let i=0;i<NB;i++){a[i*3]=j[i][0]/10;a[i*3+1]=(j[i][1]-M.floor[v])/10+.017;a[i*3+2]=j[i][2]/10}delete FG[v+'L'];delete FG[v+'R']}
const FCK=fc=>{let s='';for(const k in fc||{})if(fc[k])s+=k+Math.round(fc[k]*50)+',';return s};
export function makeVar(base,fc){const b=Math.max(1,M.variants.indexOf(base)),k=b+'|'+FCK(fc);let v=CV.get(k);if(v!==undefined)return v;v=M.variants.length;M.variants.push(M.variants[b]);CVB[v]={b,fc:{...fc}};CV.set(k,v);fit(v);return v}
// 拉桿拖動時直接改頂點，不重建
export function editVar(v,base,fc){CVB[v]={b:Math.max(1,M.variants.indexOf(base)),fc:{...fc}};M.variants[v]=base;for(const k in M.parts){delete rawC[k+v];delete pos0[k+v]}fit(v);for(const part in M.parts){const b=gc.get(part+'|'+v+'|b');if(!b)continue;b.position.array.set(posOf(part,v));pos0[part+v]=b.position.array;b.position.needsUpdate=true;if(M.parts[part].tg===undefined){const t=new T.BufferGeometry();t.setAttribute('position',b.position);t.setIndex(new T.BufferAttribute(idx(M.parts[part],0),1));t.computeVertexNormals();b.normal.array.set(t.attributes.normal.array);b.normal.needsUpdate=true}}}
export function newEdit(base,fc){const v=M.variants.length;M.variants.push(base);CVB[v]={b:1,fc:{}};editVar(v,base,fc);return v}
export const eyeY=v=>J[v][BI['eye.L']*3+1];
export const sliders=()=>M.sl.map(e=>({k:e.k,n:e.n,g:e.g,sx:e.sx}));
const at=(C,o,n,s,nz,B)=>new T.BufferAttribute(arr(C,o,n*s,B),s,nz);
function geo(part,v,l){const key=part+'|'+v+'|'+l;let g=gc.get(key);if(g)return g;const d=M.parts[part],n=d.n,P=posOf(part,v);g=new T.InstancedBufferGeometry();const base=gc.get(part+'|'+v+'|b')||(()=>{const b={};b.position=new T.BufferAttribute(P,3);b.si=at(Uint8Array,d.si,n,4,false,d.B);b.sw=at(Uint8Array,d.sw,n,4,true,d.B);b.a=at(Uint8Array,d.a,n,4,true,d.B);if(d.b)b.b2=at(Uint8Array,d.b,n,4,true,d.B);if(d.cov)b.cov=at(Uint8Array,d.cov,n,4,true,d.B);if(d.mor){d.mor.forEach((o,i)=>b['m'+i]=at(Int8Array,o,n,3,false,d.B))}if(d.tg!==undefined){b.tg=at(Int8Array,d.tg,n,3,true,d.B);b.normal=at(Int8Array,d.hn,n,3,true,d.B)}else{const t=new T.BufferGeometry();t.setAttribute('position',b.position);t.setIndex(new T.BufferAttribute(idx(d,0),1));t.computeVertexNormals();b.normal=t.attributes.normal}gc.set(part+'|'+v+'|b',b);return b})();
 for(const k in base)g.setAttribute(k,base[k]);let I;if(d.tg!==undefined&&l>0){const s=arr(Uint8Array,d.a,n*4,d.B),src=idx(d,0),o=[],lim=[256,104,34,13][l];for(let i=0;i<src.length;i+=3)if(s[src[i]*4+2]<lim)o.push(src[i],src[i+1],src[i+2]);I=new Uint32Array(o)}else I=idx(d,Math.min(l,d.idx.length-1));g.setIndex(new T.BufferAttribute(I,1));const r=new T.InstancedBufferAttribute(new Float32Array(MAXC),1);r.setUsage(T.DynamicDrawUsage);g.setAttribute('iR',r);g.instanceCount=0;gc.set(key,g);return g}
const idx=(d,l)=>{const[o,n]=d.idx[l];return d.n<65536?arr(Uint16Array,o,n,d.B):arr(Uint32Array,o,n,d.B)};
// ── 著色器 ──
const VH=`uniform highp sampler2D bT,pT;attribute float iR;attribute vec4 si,sw,a;
#ifdef BODY
attribute vec4 b2;varying vec4 vB2;
#endif
#ifdef COV
attribute vec4 cov;varying vec4 vC;
#endif
#ifdef MORPH
attribute vec3 m0,m1,m2;
#endif
#ifdef HAIR
attribute vec3 tg;varying vec3 vTg;
#endif
varying vec4 vA;varying vec3 vBP,vBN,vS0,vS1,vS2;flat varying int vR;
vec4 pr(int i){return texelFetch(pT,ivec2(i,int(iR+.5)),0);}
mat4 bm(float f){int r=int(iR+.5),x=int(f+.5)*3;return transpose(mat4(texelFetch(bT,ivec2(x,r),0),texelFetch(bT,ivec2(x+1,r),0),texelFetch(bT,ivec2(x+2,r),0),vec4(0.,0.,0.,1.)));}
`;
const VB=`mat4 sk=bm(si.x)*sw.x+bm(si.y)*sw.y+bm(si.z)*sw.z+bm(si.w)*sw.w;vec3 bp=position;vec3 bn=normal;vR=int(iR+.5);vA=a;
#ifdef MORPH
vec4 fx=pr(7);bp+=(m0*fx.x+m1*fx.y+m2*fx.z)*MSC;
#endif
#ifdef COV
vC=cov*vec4(1.3,1.3,1.,1.);vec4 p9=pr(9);
 #ifdef CLOTH
 float lo=p9.x>.5?.013:.008;float lg=smoothstep(.02,.4,vC.y);lo=mix(lo,.007+.013*smoothstep(.3,1.,vC.y),lg);lo+=.004*smoothstep(.3,.9,vC.x);bp+=bn*lo;
 #endif
#endif
#ifdef BODY
vB2=b2;
#endif
#ifdef HAIR
vec3 sd=cross(tg,normal);bp+=sd*(a.x-.5)*WID;
#endif
`;
const vert=(s,o)=>'#define MSC '+(M.mscale/10).toFixed(7)+'\n'+VH+s.replace('#include <beginnormal_vertex>',VB+'vec3 objectNormal=mat3(sk)*bn;').replace('#include <begin_vertex>','vec3 transformed=(sk*vec4(bp,1.)).xyz;vBP=bp;vBN=bn;mat3 vsk=mat3(viewMatrix)*mat3(sk);vS0=vsk[0];vS1=vsk[1];vS2=vsk[2];'+(o.HAIR?'vTg=vsk*tg;':''));
const vertD=(s,o)=>'#define MSC '+(M.mscale/10).toFixed(7)+'\n'+VH+s.replace('#include <begin_vertex>',VB+'vec3 transformed=(sk*vec4(bp,1.)).xyz;vBP=bp;vBN=bn;'+(o.HAIR?'vTg=tg;':''));
const FH=`precision highp sampler2DArray;uniform sampler2DArray uC,uN;uniform highp sampler2D pT;uniform float uTime;uniform vec4 uWx;varying vec4 vA;varying vec3 vBP,vBN,vS0,vS1,vS2;flat varying int vR;
#ifdef BODY
varying vec4 vB2;
#endif
#ifdef COV
varying vec4 vC;
#endif
#ifdef HAIR
varying vec3 vTg;
#endif
vec4 pr(int i){return texelFetch(pT,ivec2(i,vR),0);}
float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
vec4 tri(sampler2DArray t,float l,float s){vec3 w=pow(abs(vBN),vec3(4.));w/=w.x+w.y+w.z;return texture(t,vec3(vBP.zy/s,l))*w.x+texture(t,vec3(vBP.xz/s,l))*w.y+texture(t,vec3(vBP.xy/s,l))*w.z;}
vec3 triN(float l,float s){vec3 w=pow(abs(vBN),vec3(4.));w/=w.x+w.y+w.z;vec2 a=texture(uN,vec3(vBP.zy/s,l)).xy*2.-1.,b=texture(uN,vec3(vBP.xz/s,l)).xy*2.-1.,c=texture(uN,vec3(vBP.xy/s,l)).xy*2.-1.;return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z;}
vec3 gN;float gR=.5;vec3 gE=vec3(0.);
`;
const HIDE=`vec4 p2=pr(2),p3=pr(3),p4=pr(4),p9=pr(9);float ar=vC.x,lgt=vC.y,hd=vC.z,ty=vC.w;`;
const BODYF=HIDE+`
 if(ar>.03&&ar<p2.w-.05&&hd<.2)discard;if(lgt>.02&&lgt<p3.w-.05)discard;if(ar<.04&&lgt<.02&&ty<p9.y-.11&&hd<.3)discard;if(lgt>1.0&&p4.w>-.5&&vBP.y<.09)discard;
 vec4 p0=pr(0),p1=pr(1),p7=pr(7),p8=pr(8);vec3 sk=p0.rgb;float dark=1.-smoothstep(.12,.42,sk.r);
 vec4 pA=pr(12),pB=pr(13),pC=pr(14);vec3 t1=tri(uC,21.,.021).rgb*2.,t2=tri(uC,0.,.27).rgb*2.,t3=tri(uC,14.,.19).rgb*2.;
 sk*=mix(vec3(1.),t1,.08)*mix(vec3(1.),t2,.28);float bl=clamp((t3.r-.92)*2.2,0.,1.);sk*=mix(vec3(1.),vec3(1.06,.93,.91),bl*.4*(1.-dark*.6));
 float face=smoothstep(.4,.9,hd);vec2 fp=vec2(abs(vBP.x),vBP.y);float ey=p8.w; // 眼高
 float cheek=exp(-dot(fp-vec2(.036,ey-.032),fp-vec2(.036,ey-.032))*2600.)*step(0.,vBN.z)*face;float nose=exp(-dot(fp-vec2(0.,ey-.036),fp-vec2(0.,ey-.036))*6500.)*step(0.,vBN.z)*face;
 sk*=mix(vec3(1.),vec3(1.1,.78,.74),(cheek*(.3+pB.w)+nose*.18)*(1.-dark*.6));
 float es=exp(-pow(length((fp-vec2(.031,ey+.001))*vec2(1.,1.5))/.0165,4.))*step(0.,vBN.z)*face;sk*=mix(vec3(1.),vec3(.86,.74,.70),es*.4);
 if(p8.r<0.)sk*=1.;vec3 lip=mix(sk*vec3(.98,.60,.58),pB.rgb,pA.w);float li=smoothstep(.28,.62,vA.x)*face;
 gN=normalize(vBN);vec3 n1=triN(21.,.021)*mix(mix(.3,.13,face),.16,li);float cr=0.;
 if(li>.01){float w=vn(vec2(vBP.x*2600.,vBP.y*300.));n1+=vec3((w-.5)*.5,0.,0.)*li;sk=mix(sk,lip*(.85+.3*w),li);}
 {vec2 q=(fp-vec2(.0315,ey+.0035))*vec2(1.,1.45);float d=length(q);float up=smoothstep(-.002,.004,vBP.y-ey);float ln=exp(-pow((d-.0165)/.0026,2.))*up;sk*=1.-.75*pC.x*ln*face*step(0.,vBN.z);float sd=exp(-pow((d-.021)/.0065,2.))*up*face*step(0.,vBN.z);sk*=mix(vec3(1.),vec3(.78,.56,.56),pC.y*sd);}
 // 眉毛：一根一根
 {float bt=(fp.x-.011)/.045;float by=ey+.0205+pA.y*.006+.0062*sin(clamp(bt*1.12,0.,1.)*2.0)+pA.z*.007*(bt-.35);float bw=.0044*pA.x*(1.-.62*bt*bt)*smoothstep(-.05,.16,bt)*smoothstep(1.08,.72,bt);float bm=smoothstep(1.3,.4,abs(fp.y-by)/max(bw,.0006))*smoothstep(-.04,.10,bt)*smoothstep(1.06,.86,bt)*step(0.,vBN.z)*face*step(-.05,bt)*step(bt,1.08);if(bm>.01){float an=.55+smoothstep(.015,.05,fp.x)*1.;vec2 q=vec2(fp.x-.011,vBP.y-by);vec2 r=vec2(q.x*cos(an)+q.y*sin(an),-q.x*sin(an)+q.y*cos(an));float s=vn(vec2(r.y*3400.,r.x*210.))*.65+vn(vec2(r.y*1500.+9.,r.x*160.))*.5;float far=smoothstep(.0002,.0006,length(fwidth(vBP)));float k=mix(smoothstep(.66-.42*bm,.76-.40*bm,s),bm*.92,far)*smoothstep(0.,.3,bm);sk=mix(sk,p1.rgb*.12+.001,k*.96);gR+=.1*k;}}
 float sc=vA.z;if(p1.w>.5){float s=vn(vBP.xz*1500.)*.5+vn(vBP.xy*1300.)*.5;sk=mix(sk,p1.rgb*(.5+.5*s),smoothstep(.15,.75,sc)*(p1.w>1.5?.92:.55+.4*s));}
 float bd=vA.w*p9.z;if(bd>.01){float s=vn(vBP.xy*2300.)*vn(vBP.yz*1900.+4.);sk=mix(sk,p1.rgb*.5,bd*smoothstep(.12,.4,s+bd*.12));}
 if(face>.1&&p7.w>.5){float w=vn(vec2(vBP.x*70.,vBP.y*900.))*.6+vn(vec2(vBP.y*70.,vBP.x*800.))*.4;n1.y+=(w-.5)*.35*p7.w;sk*=1.-.10*p7.w*smoothstep(.6,.8,w);}
 float fk=smoothstep(.74,.8,vn(vBP.xy*520.)*vn(vBP.xy*190.+3.)*1.5)*face*1.*(1.-dark)*pC.z;sk*=1.-fk*vec3(.18,.32,.4);
 gR=mix(.54,.46,face)+.06*(t1.r-1.)-.05*nose;gR=mix(gR,.26,li);gR-=.12*uWx.x*(1.-uWx.w);
 // 指紋：每 0.48 公釐一條脊線
 float tp=smoothstep(.55,.8,vB2.z);if(tp>.01){vec2 c=(vB2.xy-.5)*80.;float fw=length(fwidth(c));float f=1.-smoothstep(.10,.26,fw);vec2 q=c-vec2(.4,0.);q.y*=1.25;float wp=vn(c*.55+h1(p0.w)*50.)*2.2;float sp=length(q)+atan(q.y,q.x)*.0764*step(.5,h1(p0.w*3.));float ph=(sp+wp*.35+smoothstep(-1.,-5.,q.x)*abs(q.y)*.4)*13.09;float r=cos(ph);sk*=1.+.11*r*f*tp;float dx=dFdx(r),dy=dFdy(r);gN=normalize(gN-(normalize(dFdx(vBP)+1e-9)*dx+normalize(dFdy(vBP)+1e-9)*dy)*.35*f*tp/max(1.,fw*12.));sk*=mix(vec3(1.),vec3(1.06,.86,.84),tp*.5);gR=mix(gR,.42,tp);n1*=1.-tp*f*.7;}
 float na=smoothstep(.35,.7,vB2.w);if(na>.01){sk=mix(sk,sk*vec3(1.12,.92,.9)+vec3(.05,.03,.03),na);gR=mix(gR,.22,na);n1*=1.-na*.9;}
 gN=normalize(gN+n1);diffuseColor.rgb=sk;`;
const CLOTHF=HIDE+`
 float sl=p2.w,pn=p3.w;if(hd>.4)discard;if(ar>.03&&ar>sl)discard;if(lgt>.02&&lgt>pn)discard;if(ar<.04&&lgt<.02&&ty>p9.y+.02*sin(vBP.x*3.))discard;
 float waist=.13;bool bot=lgt>.02||(ar<.03&&ty<waist);vec4 p5=pr(5),p6=pr(6),p10=pr(10),p0=pr(0);float sd=p0.w;
 vec3 c=bot?p3.rgb:ar>.04?p10.rgb:p2.rgb;float kind=p9.x;gR=bot?.85:kind>.5?.62:.88;gN=normalize(vBN);float fs=bot?.012:.014;
 vec3 w=tri(uC,14.,.05).rgb*2.;vec3 n=triN(14.,.05)*.45;
 // 皺褶：手肘、膝蓋、腰
 float kn=exp(-pow((ar-.52)/.16,2.))*step(.05,ar)+exp(-pow((lgt-.5)/.15,2.))*step(.05,lgt)+exp(-pow((ty-.18)/.12,2.))*step(ar,.05)*step(lgt,.02)+smoothstep(.8,1.05,lgt)*.9+smoothstep(.8,1.,ar)*.5+.28;
 vec3 q=vBP*vec3(1.,1.,1.);float f1=vn(vec2(q.y*46.+vn(q.xz*22.+sd)*2.4,atan(q.x,q.z)*2.3+q.x*9.+sd*7.)),f2=vn(vec2(q.y*23.+q.x*19.,q.z*13.+sd*3.));float fo=(f1*.65+f2*.5);vec3 gx=dFdx(vBP),gy=dFdy(vBP);
 vec3 fold=vec3(vn(vec2(q.y*46.+1.3+vn(q.xz*22.+sd)*2.4,atan(q.x,q.z)*2.3+q.x*9.+sd*7.))-f1,0.,vn(vec2(q.y*23.+q.x*19.+1.2,q.z*13.+sd*3.))-f2);
 n+=vec3(fold.x*.25,fold.x*1.1+fold.z*.6,fold.z*.3)*kn*.85;c*=(.88+.24*fo*min(1.,kn));
 float X=vBP.x,Z=vBN.z;
 if(!bot){
  if(kind>.5&&kind<1.5&&Z>0.&&ar<.03){float v=(p9.y-ty)*.42;float ax=abs(X);float op=v>0.?mix(.055,.0,clamp((ty<.0?1.:(p9.y-ty)/.55),0.,1.)):.06;if(ax<op){c=vec3(.82,.83,.85);gR=.8;if(p6.w>.5&&ax<.014+.012*smoothstep(.0,.6,p9.y-ty)){c=p6.rgb;float d=step(.5,fract((X+vBP.y)*34.));c*=.8+.35*d;gR=.45;}}else{float lp=smoothstep(op+.034,op+.031,ax)*step(ty,p9.y)*step(.36,ty+.0);c*=1.+.12*lp;float ed=smoothstep(.0025,.0,abs(ax-op-.032))*step(.36,ty);c*=1.-.45*ed;n.x+=ed*sign(X)*.6;}
   float bt=min(length(vec2(X+.012,ty-.40)*vec2(1.,.5)),length(vec2(X+.012,ty-.26)*vec2(1.,.5)));if(bt<.0075&&ax>=op){c*=.35;gR=.3;}
   float pk=step(abs(ty-.30),.012)*step(abs(ax-.095),.045);c*=1.-.25*pk;}
  else if(kind>1.5&&Z>0.&&ar<.03){float ax=abs(X);float pl=smoothstep(.0022,.0,abs(X-.012));c*=1.-.4*pl;for(int i=0;i<5;i++){float d=length(vec2(X,(ty-.28-float(i)*.14)*.55));if(d<.006){c*=.45;gR=.3;}}float pk=step(abs(ax-.07),.034)*step(abs(ty-.66),.075);float pe=pk*(1.-step(abs(ax-.07),.0315)*step(abs(ty-.66),.071));c*=1.-.35*pe;if(p6.w>.5&&ax<.018+.012*smoothstep(.95,.3,ty)&&ty>.2){c=p6.rgb*(.85+.2*step(.5,fract((X+vBP.y)*30.)));gR=.45;}
   if(X>.055&&X<.10&&abs(ty-.70)<.018){c=vec3(.85,.65,.2);gR=.25;}}
  else{float cu=smoothstep(.028,.02,p9.y-ty)*step(ar,.03);c*=1.-.14*cu;float s=h1(sd*31.);if(p6.w>1.5){float g=step(abs(ty-.55),.07);c=mix(c,p6.rgb,g);}else if(s<.16)c=mix(c,vec3(.85),step(.5,fract(vBP.y*13.))*.8);else if(s<.26&&Z>.2&&ar<.03){vec2 u=vec2(X,(ty-.62)*.45)*22.;float d=length(u);c=mix(c,c.r+c.g>1.?vec3(.08):vec3(.85),smoothstep(1.06,1.,d)*(1.-smoothstep(.86,.8,d))+step(abs(u.y+u.x*.4),.16)*step(d,.8));}}
  if(ar>.04&&ar>sl-.022)c*=.82;
  if(p5.w>.5&&ar<.05&&ty>.12&&ty<.93){c=p5.rgb;gR=.7;float g=step(.93,fract(vBP.y*15.));c*=1.-.4*g;if(p5.w>1.5&&(abs(ty-.4)<.05||abs(abs(X)-.085)<.017)){c=vec3(.85,.87,.88);gR=.3;}if(Z>0.&&abs(X)<.002)c*=.4;}
 }else{float ax=abs(X);if(lgt<.02&&ty>waist-.055){float lp=step(.5,fract(atan(X,vBP.z)*2.2));c=mix(c,vec3(.055,.04,.03),.92);gR=.4;if(Z>.5&&ax<.02){c=vec3(.7,.68,.62);gR=.22;}}
  float jean=step(p3.b*.9,p3.b-p3.r*.6);if(p3.b>p3.r*1.35){c*=.75+.5*vn(vec2(vBP.x*900.,vBP.y*140.));c*=1.+.35*exp(-pow((lgt-.28)/.16,2.))*step(0.,Z);}
  float sm_=smoothstep(.0018,.0,abs(vBN.z*.05+.0))*step(.02,lgt);c*=1.-.3*sm_;if(lgt>pn-.03)c*=.85;}
 gN=normalize(gN+n);c*=mix(vec3(1.),w,.8);c*=1.-.35*uWx.x*(1.-uWx.w);diffuseColor.rgb=c;`;
const EYEF=`vec3 d=normalize(vA.xyz*2.-1.);vec4 p8=pr(8),p7=pr(7),p0=pr(0);vec2 gz=vec2(p7.w<9.?sin(uTime*.7+p0.w*9.)*.05:0.,-.01);vec3 vv=normalize(vec3(dot(vS0,vViewPosition),dot(vS1,vViewPosition),dot(vS2,vViewPosition)));
 vec2 e=d.xy-gz;float r=length(e);float ir=.40*pr(14).w;e-=vv.xy*.10*smoothstep(ir,0.,r)*(1.-r/ir);float R=length(e),A=atan(e.y,e.x);
 float vein=smoothstep(.55,.9,vn(vec2(A*9.+vn(d.xy*14.)*3.,r*5.)))*smoothstep(.5,.95,r);vec3 scl=mix(vec3(.88,.87,.86),vec3(.66,.32,.28),vein*.14+.12*smoothstep(.7,.95,abs(d.x)));
 float fib=vn(vec2(A*34.,R*7.))*.55+vn(vec2(A*85.,R*11.+3.))*.45;float rr=R/ir;vec3 ib=p8.rgb;vec3 iris=ib*(.35+1.35*pow(fib,1.4));iris=mix(iris,ib*vec3(1.7,1.25,.7)+.02,smoothstep(.62,.42,rr)*smoothstep(.34,.42,rr)*.6);iris*=.55+.9*smoothstep(1.,.55,rr);iris*=1.-.85*smoothstep(.84,1.,rr);float cry=smoothstep(.72,.9,vn(vec2(A*6.+4.,rr*4.)));iris*=1.-.35*cry;
 float pu=.36+.05*sin(p0.w*7.);iris=mix(iris,vec3(.004),smoothstep(pu+.03,pu-.02,rr));vec3 c=mix(scl,iris,smoothstep(ir+.018,ir-.018,r)*step(0.,d.z));
 float sh=smoothstep(.05,.62,d.y-gz.y*0.);c*=1.-.38*sh;c*=1.-.35*smoothstep(-.35,-.8,d.y);diffuseColor.rgb=c;gR=mix(.16,.045,smoothstep(ir+.12,ir,r));gN=normalize(vBN+vec3(e*.35*smoothstep(ir+.05,ir-.1,r),0.));`;
const LASHF=`float an=vA.y*300.,i=floor(an),f=abs(fract(an)-.5)*2.;float L=(.45+.55*h1(i*1.7))*mix(.42,1.,smoothstep(-.002,.002,vBP.y-pr(8).w));float w=(1.-vA.x/L)*1.05;float fa=fwidth(an);if(fa>.45){if(vA.x>.42-.2*step(vBP.y,pr(8).w))discard;}else if(vA.x>L||f>w)discard;diffuseColor.rgb=vec3(.012,.009,.008);gN=normalize(vBN);gR=.5;`;
const TEETHF=`gN=normalize(vBN);diffuseColor.rgb=vA.x>.5?vec3(.3,.09,.09):vec3(.40,.37,.32);gR=.22;`;
const HAIRF=`vec4 p1=pr(1);float x=vA.x,y=vA.y,s=vA.z*255.;float n=x*13.+vn(vec2(x*3.+s,y*4.))*1.6;float id=floor(n)+s*17.;float f=abs(fract(n)-.5)*2.;float ln=.62+.38*h1(id);float ed=smoothstep(0.,.10,x)*smoothstep(1.,.90,x);float al=ed*(1.-smoothstep(ln-.05,ln,y));float gap=smoothstep(.98,.72,f+y*.22);al*=mix(1.,gap,smoothstep(.12,.6,y)*.95+.05);if(al<.42)discard;
 float v=h1(id*1.3);vec3 hc=p1.rgb*(.55+.75*v)*(.6+.55*smoothstep(0.,.5,y));hc*=.72+.28*(1.-f);hc*=.55+.45*vA.w;diffuseColor.rgb=hc;gR=.8;gN=normalize(vBN+vec3(.0003,.0007,.0002)+cross(vBN,vec3(0.,1.,0.))*(fract(n)-.5)*.6);`;
const SHOEF=`vec4 p4=pr(4);float k=vA.y,z=vA.x;gN=normalize(vBN);vec3 c=p4.rgb;gR=p4.w>.5?.28:.6;c*=mix(vec3(1.),tri(uC,p4.w>.5?22.:14.,.08).rgb*2.,.8);gN=normalize(gN+triN(p4.w>.5?22.:14.,.08)*.35);
 if(k<.24){c=p4.w>.5?vec3(.02):vec3(.72,.71,.68);gR=.75;float t=step(.5,fract(vBP.z*70.));c*=k<.09?.6+.4*t:1.;}else if(k<.265)c*=.45;
 if(vBN.y>.45&&z>.42&&z<.74){float lx=abs(fract(vBP.z*48.)-.5);float mid=vA.w;if(mid<.62)c=lx<.24?(p4.w>.5?vec3(.03):vec3(.86)):c*.6;}
 if(p4.w<.5&&z>.86&&k>.24)c=mix(c,vec3(.8,.79,.76),.8);diffuseColor.rgb=c;`;
const SKIRTF=`vec4 p3=pr(3),p0=pr(0);gN=normalize(vBN);float a=atan(vBP.x,vBP.z)*11.;float pl=sin(a);gN=normalize(gN+vec3(cos(a),0.,0.)*.18*vec3(vBN.z,0.,-vBN.x)+triN(14.,.05)*.4);diffuseColor.rgb=p3.rgb*(.86+.14*pl)*mix(vec3(1.),tri(uC,14.,.05).rgb*2.,.8);if(h1(p0.w*5.)<.35){vec2 q=vec2(a*.6,vBP.y*22.);vec2 i=floor(q);float d=length(fract(q)-.5+(vec2(h2(i),h2(i+9.))-.5)*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.88,.84),smoothstep(.2,.16,d));}gR=.85;if(vBP.y<p3.w)discard;`;
const chunk=T.ShaderChunk;
function mk(name,def,frag,o={}){const m=new T.MeshStandardMaterial({side:o.ds?T.DoubleSide:T.FrontSide});m.defines={...m.defines,...def};const wid={value:0};m.userData.wid=wid;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{bT:{value:bT},pT:{value:pT},uC,uN,uTime,uWx});s.vertexShader=vert(s.vertexShader,def).replace(/WID/g,(o.wid||0).toFixed(4));let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+FH).replace('#include <color_fragment>',frag).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gR,.03,1.);').replace('#include <normal_fragment_maps>',`normal=normalize(mat3(vS0,vS1,vS2)*gN);${o.ds?'if(!gl_FrontFacing&&'+(def.HAIR?'false':'true')+')normal=-normal;':''}`);
  let L=chunk.lights_physical_pars_fragment.replace('reflectedLight.directSpecular += irradiance','reflectedLight.directSpecular += '+(def.HAIR?'.25*':'')+'dotNL*directLight.color');if(def.BODY)L=L.replace('vec3 irradiance = dotNL * directLight.color;','float dn=dot(geometryNormal,directLight.direction);vec3 wr=vec3(.38,.14,.08);vec3 irradiance=pow(clamp((vec3(dn)+wr)/(1.+wr),0.,1.),vec3(1.25))*directLight.color;');
  if(def.HAIR)L=L.replace('vec3 irradiance = dotNL * directLight.color;','float dn=dot(geometryNormal,directLight.direction);vec3 irradiance=clamp(dn*.65+.35,0.,1.)*.8*directLight.color;{vec3 t=normalize(vTg+vec3(.0004)+geometryNormal*(h1(floor(vA.x*13.)+vA.z*99.)-.5)*.25),h=normalize(directLight.direction+geometryViewDir);float th=dot(t,h),si=sqrt(max(0.,1.-th*th));float t2=dot(normalize(vTg+geometryNormal*.22),h);reflectedLight.directSpecular+=directLight.color*clamp(dn+.3,0.,1.)*(pow(si,90.)*.012+pow(sqrt(max(0.,1.-t2*t2)),24.)*.5*material.diffuseColor);}');
  if(def.HAIR)f=f.replace('#include <opaque_fragment>','{float m_=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(!(m_<1e3)||m_!=m_)outgoingLight=diffuseColor.rgb*.5;}\n#include <opaque_fragment>');if(def.HAIR)f=f.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.25;material.specularF90*=.2;');s.fragmentShader=f.replace('#include <lights_physical_pars_fragment>',L)};m.customProgramCacheKey=()=>'hu_'+name+(o.wid||0);
 const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:o.ds?T.DoubleSide:T.FrontSide});d.defines={...def};d.onBeforeCompile=s=>{Object.assign(s.uniforms,{bT:{value:bT},pT:{value:pT},uC,uN,uTime,uWx});s.vertexShader=vertD(s.vertexShader,def).replace(/WID/g,(o.wid||0).toFixed(4));let c='';if(o.dc)c=o.dc;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FH).replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+c)};d.customProgramCacheKey=()=>'hd_'+name+(o.wid||0);m.userData.depth=d;return m}
const hideD='{'+HIDE+'if(hd>.4)discard;if(ar>.03&&ar>p2.w)discard;if(lgt>.02&&lgt>p3.w)discard;if(ar<.04&&lgt<.02&&ty>p9.y)discard;}',hairD='{float x=vA.x,y=vA.y;if(x<.12||x>.88||y>.85)discard;}';
let MT;const mats=()=>MT??={body:mk('body',{BODY:1,COV:1,MORPH:1},BODYF),cloth:mk('cloth',{COV:1,CLOTH:1},CLOTHF,{ds:1,dc:hideD}),skirt:mk('skirt',{COV:1},SKIRTF,{ds:1}),eye:mk('eye',{},EYEF),lash:mk('lash',{MORPH:1},LASHF,{ds:1,dc:'discard;'}),teeth:mk('teeth',{MORPH:1},TEETHF),shoe:mk('shoe',{},SHOEF,{ds:1}),hair:[0,.011,.029,.05].map(w=>mk('hair',{HAIR:1},HAIRF,{ds:1,wid:w,dc:hairD}))};
// ── 每一格的角色池 ──
let grp,meshes=new Map(),rows=0,used=new Set(),ax=0,az=0,cam=null;
const SWD=.55;
export function init(scene){grp=new T.Group();scene.add(grp)}
export function begin(x,z,c){ax=x;az=z;cam=c;rows=0;for(const k of used){const g=meshes.get(k);g.geometry.instanceCount=0;g.n=0}used.clear();grp&&grp.position.set(ax,0,az)}
function put(part,v,l,row){const key=part+'|'+v+'|'+l;let m=meshes.get(key);if(!m){const mt=mats(),h=part.startsWith('hair_');const mat=h?mt.hair[l]:mt[part];m=new T.Mesh(geo(part,v,l),mat);m.customDepthMaterial=mat.userData.depth;m.frustumCulled=false;m.castShadow=part!=='lash'&&part!=='teeth'&&part!=='eye'&&!(h&&l<2);m.receiveShadow=true;m.n=0;meshes.set(key,m);grp.add(m)}used.add(key);m.geometry.attributes.iR.array[m.n++]=row}
export function end(){for(const[k,m]of meshes){m.visible=used.has(k);if(!m.visible)continue;m.geometry.instanceCount=m.n;const a=m.geometry.attributes.iR;a.needsUpdate=true}if(rows){bT.needsUpdate=true;pT.needsUpdate=true}}
// ── 外觀 ──
const cl=new T.Color(),lin=(c,o,k=1)=>{cl.setHex(c);pD[o]=cl.r*k;pD[o+1]=cl.g*k;pD[o+2]=cl.b*k};
const h=(s,i)=>{const x=Math.sin(s*127.1+i*311.7)*43758.5453;return x-Math.floor(x)};
// 路人：同一族群裡再分出好幾張不同的臉
const JK=['fw','fl','fo','fv','jw','jb','ch','cp','cb','cv','fh','es','eh','ec','ei','ef','bh','nw','nl','nd','nb','np','nt','nn','mw','mu','ml','mh','ma'],BK=['lg','sh','ws','hp','am','bu_f','bu_m'];hq.faces=4;
function jit(base,n){const f=base[0]==='f',o={},r=i=>h(n*7.31+base.length*3.1+base.charCodeAt(2),i)*2-1;JK.forEach((k,i)=>{const a=['es','eh','ec','ei'].includes(k)?.22:['fl','fh','mh'].includes(k)?.28:.42;o[k]=+(r(i)*a).toFixed(2)});BK.forEach((k,i)=>{o[k]=+(r(40+i)*.35).toFixed(2)});o[f?'wt_f':'wt_m']=+(r(60)*.4+(f?-.05:.05)).toFixed(2);o[f?'mm_f':'mm_m']=+(r(61)*.3).toFixed(2);return o}
export function variant(L,seed,hero){if(L._v!==undefined)return L._v;if(L.fb)return L._v=makeVar(L.fb,L.fc);cl.setHex(L.skin);const d=cl.r*.3+cl.g*.59+cl.b*.11,f=L.f,r=h(seed,3),old=L.hair===0xc8c8c8;const pale=L.hair!==0x1c1410&&L.hair!==0x241a14;let n=hero?'m_asian':old?(f?'f_old':'m_old'):L.w>1.12&&!f&&r<.5?'m_big':d<.17?(f?'f_afr':'m_afr'):f?(d<.36?'f_mix':pale&&r<.85?'f_cau':r<.12?'f_mix':'f_asian'):d<.33?(r<.5?'m_afr':'m_cau'):pale&&r<.85?'m_cau':'m_asian';const i=Math.floor(h(seed,5)*hq.faces);return L._v=makeVar(n,hero||!i?{}:jit(n,i))}
const EC=[0x3a2214,0x2a1a10,0x4a2c18,0x5a7a3a,0x3a6a9a,0x6a7a80];
function params(p,L,row,v,t,S){const o=row*PW*4,seed=S.seed,bare=x=>x;lin(L.skin,o,.86);pD[o+3]=seed;lin(L.hair??0x1c1410,o+4,1.25);const veil=['veil','helm','turb'].includes(L.hat);pD[o+7]=L.ht>=0&&!veil?2:0;const suit=L.tie&&L.arm&&L.sl,uni=!suit&&!L.pl&&(L.hat==='pcap'||L.hat==='hard'||L.vest||L.tie||(L.arm&&L.sl&&!L.stripe));
 lin(L.top,o+8,.9);pD[o+11]=L.sl?.985:L.f?.30:.40;lin(L.leg,o+12,.9);pD[o+15]=L.skirt?.2:L.bareleg?.35:1.03;lin(L.shoe??0x2a2020,o+16,.9);pD[o+19]=suit||uni||L.shoe===0x2a2020?1:0;if(L.vest){lin(L.vest,o+20,.9);pD[o+23]=L.vest===0xe87a1a?2:1}else pD[o+23]=0;if(L.tie){lin(L.tie,o+24);pD[o+27]=1}else if(L.stripe){lin(L.stripe,o+24);pD[o+27]=2}else pD[o+27]=0;
 pD[o+28]=S.blink;pD[o+29]=S.talk;pD[o+30]=S.smile;pD[o+31]=L.hair===0xc8c8c8?1:0;lin(EC[Math.floor(h(seed,7)*(M.variants[v].includes('cau')?6:3))],o+32,1.25);const e=BI['eye.L'];pD[o+35]=J[v][e*3+1];
 pD[o+36]=suit?1:uni?2:0;pD[o+37]=suit||uni||L.collar?.99:L.f?.86:.93;pD[o+38]=L.beard?1:L.f?0:h(seed,9)<.35?.35:.10;pD[o+39]=L.f?.35*h(seed,11):0;lin(L.arm??L.top,o+40,.9);pD[o+43]=L.glove?1:0;pD[o+15]=L.skirt?.2:pD[o+15];const m=L.mk||{},F=L.f;pD[o+48]=m.bw??(F?.72+.25*h(seed,41):1.02+.3*h(seed,41));pD[o+49]=m.bl??0;pD[o+50]=m.ba??(F?.3:.05)+.5*(h(seed,42)-.5);pD[o+51]=m.la??(F&&!pD[o+31]?.35+.35*h(seed,11):.06);lin(m.lc??LC[Math.floor(h(seed,43)*LC.length)],o+52);pD[o+55]=m.bs??(F?.35*h(seed,44):.05);pD[o+56]=m.el??(F?.45+.4*h(seed,45):.12);pD[o+57]=m.es??(F?.5*h(seed,46):0);pD[o+58]=m.fk??(h(seed,47)<.06?.8:0);pD[o+59]=m.ir??(F?1.1:1.02);if(m.ec!==undefined)lin(m.ec,o+32,1.25);if(m.bd!==undefined)pD[o+38]=m.bd}
const LC=[0xc8505a,0xb84850,0xd06a68,0xc05a4a,0xa83a48,0xd8787c]
// ── 姿勢覆寫 ──
const vA_=new T.Vector3(),vB_=new T.Vector3(),qA=new T.Quaternion();const rdir=(v,a,b)=>vA_.set(J[v][b*3]-J[v][a*3],J[v][b*3+1]-J[v][a*3+1],J[v][b*3+2]-J[v][a*3+2]).normalize();
function aimBone(S,v,bone,child,x,y,z){const a=BI[bone],b=BI[child];qA.setFromUnitVectors(rdir(v,a,b),vB_.set(x,y,z).normalize());S.ov[a]=[qA.x,qA.y,qA.z,qA.w]}
// 手放下時肩膀跟著沉一點，肩頭才不會鼓起來
function drop(S,a,s){if(S.dq?.[s])return;const c=BI['clavicle.'+s]*4,u=BI['upperarm01.'+s]*4,q=S.q,sn=-Math.sin(a/2),cs=Math.cos(a/2);S.dr??={};S.dr[s]=[q[c],q[c+1],q[c+2],q[c+3],q[u],q[u+1],q[u+2],q[u+3]];const[x,y,z,w]=S.dr[s];q[c]=x*cs+y*sn;q[c+1]=y*cs-x*sn;q[c+2]=z*cs+w*sn;q[c+3]=w*cs-z*sn;const X=q[u],Y=q[u+1],Z=q[u+2],W=q[u+3],s2=-Math.sin(a*.8),c2=Math.cos(a*.8);q[u]=c2*X+s2*Y;q[u+1]=c2*Y-s2*X;q[u+2]=c2*Z-s2*W;q[u+3]=c2*W+s2*Z}
const undrop=S=>{if(!S.dr)return;for(const s in S.dr){const c=BI['clavicle.'+s]*4,u=BI['upperarm01.'+s]*4,d=S.dr[s];for(let i=0;i<4;i++){S.q[c+i]=d[i];S.q[u+i]=d[4+i]}}S.dr=null};
const FG={};function fingers(S,v,curl){for(const s of['L','R']){const k=v+s;let A=FG[k];if(!A){A=[];A.pl=null;const j=J[v],g=n=>{const i=BI[n]*3;return new T.Vector3(j[i],j[i+1],j[i+2])},wr=g('wrist.'+s),pl=g('finger2-1.'+s).sub(wr).cross(g('finger5-1.'+s).sub(wr)).normalize(),a=g('finger3-2.'+s),b=g('finger3-1.'+s),c=g('finger3-3.'+s),d1=a.clone().sub(b).normalize(),bd=c.sub(a);bd.addScaledVector(d1,-bd.dot(d1));if(pl.dot(bd)<0)pl.negate();A.pl=pl;for(let i=1;i<6;i++)for(let n=1;n<4;n++){const o=g(`finger${i}-${n}.${s}`),e=n<3?g(`finger${i}-${n+1}.${s}`):o.clone().add(o.clone().sub(g(`finger${i}-2.${s}`))),d=e.sub(o).normalize(),x=d.cross(pl).normalize();A.push([BI[`finger${i}-${n}.${s}`],x,i,n])}FG[k]=A}const c=curl[s];for(const[b,x,i,n]of A){const an=i===1?c*.45:c*(n===1?.8:1.05)*(1+.06*i),sn=Math.sin(an/2),o=b*4;S.q[o]=x.x*sn;S.q[o+1]=x.y*sn;S.q[o+2]=x.z*sn;S.q[o+3]=Math.cos(an/2)}}}
const RNG={punch:[[22,40],[58,76]],kick:[[18,56]],slash:[[60,92],[120,152]]};export const rng=RNG;
const mR=new T.Matrix4(),mL=new T.Matrix4(),eu=new T.Euler();
export function human(b,p,t,attach){if(!ready||rows>=Math.min(MAXC,hq.max))return;const L=p.look;if(!L)return;const X=p.x-ax,Z=p.z-az,cx=p.x-cam.x,cy=p.y+1-cam.y,cz=p.z-cam.z,D=Math.hypot(cx,cy,cz);if(D>260)return;if(D>45&&cx*cam.dx+cz*cam.dz<-8)return;if(D<60)MOV.push([p.isP||p.on!==undefined?'me':p,p.x,p.y,p.z,p.h||0,1.3,2.05,1.3]);
 const S=p._s??=(()=>{const s=mkS();s.seed=typeof p.seed==='number'?p.seed%1:h(p.pi??Math.random()*100,1);s.ph=Math.random()*20;s.t=t;s.blink=0;s.bt=Math.random()*4;s.talk=0;s.smile=0;s.first=1;return s})();
 const hero=p.hero||p.on!==undefined&&p.look===p.look&&p.isP,v=variant(L,S.seed,hero),dt=Math.min(.1,Math.max(0,t-S.t));S.t=t;const a=p.act||'',sp=p.sp||0;S.ov={};let c,f=0,rate=12,yoff=0,rx=0,rz=0,dy=0,curl={L:.22,R:.22};
 const k=1-Math.exp(-dt*rate);let w=S.first?1:k,air=p.air&&!p.chute;
 if(a==='sit'||a==='drive'){c=CL.sit;f=c.n*.55;const o=a==='drive';if(o){for(const[s,x]of[['L',1],['R',-1]]){aimBone(S,v,'upperarm01.'+s,'lowerarm01.'+s,x*.18,-.62,.62);aimBone(S,v,'lowerarm01.'+s,'wrist.'+s,-x*.10,.12,.92)}curl={L:1.1,R:1.1}}}
 else if(a==='down'){c=CL.fall;f=S.dn===undefined?0:S.dn;S.dn=Math.min(c.n-1,(S.dn??c.n*.35)+dt*38);f=S.dn;w=S.first?1:1-Math.exp(-dt*22)}
 else if(a==='swim'){c=CL.swim;S.ph+=dt*30;f=S.ph%c.n;c={...c,loop:1};rx=1.25;dy=SWD}
 else if(a==='dance'){c=CL.dance;S.ph+=dt*30;f=S.ph}
 else if(a==='wave'){c=CL.wave;S.ph+=dt*30;f=S.ph%c.n}
 else if(a==='talk'){c=CL.talk;S.ph+=dt*30;f=S.ph}
 else if(a==='phone'){c=CL.idle;f=(S.ph+=dt*22);aimBone(S,v,'upperarm01.R','lowerarm01.R',-.28,-.86,.42);aimBone(S,v,'lowerarm01.R','wrist.R',.30,.88,.36);curl.R=.9}
 else if(a==='work'){c=CL.sweep;S.ph+=dt*30;f=S.ph;curl={L:1.1,R:1.1}}
 else if(a==='fly'){c=CL.idle;f=0;rx=1.05;aimBone(S,v,'upperarm01.L','lowerarm01.L',.2,.9,.1);aimBone(S,v,'lowerarm01.L','wrist.L',.05,.99,.1);aimBone(S,v,'upperarm01.R','lowerarm01.R',-.3,-.9,-.2);aimBone(S,v,'lowerarm01.R','wrist.R',-.2,-.95,-.1)}
 else if(a==='fall'){c=CL.jump;f=c.n*.45;for(const[s,x]of[['L',1],['R',-1]]){const q=Math.sin(t*9+x)*.2;aimBone(S,v,'upperarm01.'+s,'lowerarm01.'+s,x*.8,.45+q,.1);aimBone(S,v,'lowerarm01.'+s,'wrist.'+s,x*.6,.7-q,.2)}}
 else if(air){c=CL.jump;f=c.n*.47}
 else if(sp>.15){const W=CL.walk,R=CL.run,m=Math.min(1,Math.max(0,(sp-2.1)/1.5)),st=1.42*(1-m)+3.5*m;S.lp=(S.lp||Math.random())+dt*Math.min(2.3,sp/st)*(30/(W.n*(1-m)+R.n*m));pose(W,S.lp*W.n,S.q,w);if(m>0)pose(R,S.lp*R.n+4,S.q,m*(S.first?1:Math.min(1,k*1.6)));const y1=W.y[Math.floor(S.lp*W.n)%W.n]/10000+W.off,y2=R.y[Math.floor(S.lp*R.n)%R.n]/10000+R.off;S.ty=y1*(1-m)+y2*m;if(sp>3)curl={L:.75,R:.75}}
 else if(p.wp&&p.aim||a==='block'){c=CL.box;S.ph+=dt*30;f=S.ph;curl={L:1.35,R:1.35}}
 else if(p.still){c=CL.idle;f=2}
 else{c=h(S.seed,21)<.6||hero?CL.idle:CL.look;S.ph+=dt*(c===CL.stretch?18:24);f=c.loop?S.ph:S.ph%c.n}
 if(a!=='down')S.dn=undefined;
 if(p.atk>0){const kk=1-p.atk/(p.atkT||.3),nm=p.atkK==='kick'?'kick':p.atkK==='swing'?'slash':'punch',r=RNG[nm][(p.atkN||0)%RNG[nm].length];c=CL[nm];f=r[0]+(r[1]-r[0])*kk;w=S.first?1:1-Math.exp(-dt*32);curl={L:1.4,R:1.4};pose(c,f,S.q,w);S.ty=c.y[Math.floor(f)]/10000+c.off}
 else if(c){pose(c,f,S.q,w);S.ty=c.y[((Math.floor(f)%c.n)+c.n)%c.n]/10000+c.off}
 S.y=S.first?S.ty:S.y+(S.ty-S.y)*Math.min(1,w*1.5);S.first=0;
 if(p.aim&&p.wp){const e=p.aimY||0,big=!['pistol','phone'].includes(p.wp);aimBone(S,v,'upperarm01.R','lowerarm01.R',-.12,-.18+e,.95);aimBone(S,v,'lowerarm01.R','wrist.R',.10,.10+e,.99);aimBone(S,v,'wrist.R','finger3-1.R',.05,e,1);if(p.aim===2||big){aimBone(S,v,'upperarm01.L','lowerarm01.L',-.10,-.42+e,.88);aimBone(S,v,'lowerarm01.L','wrist.L',-.42,.18+e,.88)}curl={L:.9,R:1.2}}
 if(a==='hands')for(const[s,x]of[['L',1],['R',-1]]){aimBone(S,v,'upperarm01.'+s,'lowerarm01.'+s,x*.72,.62,.12);aimBone(S,v,'lowerarm01.'+s,'wrist.'+s,x*.05,.98,.1)}
 if(p.wp&&!p.aim)curl.R=1.3;if(D<14)fingers(S,v,curl);
 if(!S.ov[BI['upperarm01.L']]&&!rx)drop(S,.2,'L');if(!S.ov[BI['upperarm01.R']]&&!rx)drop(S,-.2,'R');
 // 眨眼、說話、表情
 S.bt-=dt;if(S.bt<0)S.bt=1.5+Math.random()*4;S.blink=a==='down'&&p.dead?1:Math.max(0,1-Math.abs(S.bt-.09)/.09);S.talk+=((a==='talk'||p.talking?.12+.16*Math.abs(Math.sin(t*9)*Math.sin(t*5.3)):0)-S.talk)*Math.min(1,dt*16);S.smile+=((p.hurt>0?0:a==='dance'||a==='wave'||p.happy?.55:.12+.2*h(S.seed,31))-S.smile)*Math.min(1,dt*4);
 fk(S,v);undrop(S);if(hq.ground&&D<(hero?60:24)&&!rx&&!air&&!['sit','drive','swim','fly','fall','hands','down'].includes(a)&&!p.lie)feet(S,v,p,(L.s||1)*(hero?1.04:1),dt,sp);const row=rows++,s=(L.s||1)*(hero?1.04:1),wd=1;
 mR.makeRotationFromEuler(eu.set(0,p.h||0,0));if(rx||rz||p.hurt>0)mR.multiply(mL.makeRotationFromEuler(eu.set(rx-(p.hurt>0?.12*p.hurt:0),0,rz)));const e=mR.elements,E0=e[0]*s,E1=e[1]*s,E2=e[2]*s,E4=e[4]*s,E5=e[5]*s,E6=e[6]*s,E8=e[8]*s,E9=e[9]*s,EA=e[10]*s,j=J[v];let o=row*NB*12;const Y=p.y+dy+(rx?.95*(1-Math.cos(rx))*.3:0);
 for(let i=0;i<NB;i++){const q=i*4,x=S.g[q],y=S.g[q+1],z=S.g[q+2],W=S.g[q+3];const r0=1-2*(y*y+z*z),r1=2*(x*y-z*W),r2=2*(x*z+y*W),r3=2*(x*y+z*W),r4=1-2*(x*x+z*z),r5=2*(y*z-x*W),r6=2*(x*z-y*W),r7=2*(y*z+x*W),r8=1-2*(x*x+y*y);const jx=j[i*3],jy=j[i*3+1],jz=j[i*3+2],tx=S.p[i*3]-(r0*jx+r1*jy+r2*jz),ty=S.p[i*3+1]-(r3*jx+r4*jy+r5*jz),tz=S.p[i*3+2]-(r6*jx+r7*jy+r8*jz);
  bD[o++]=E0*r0+E4*r3+E8*r6;bD[o++]=E0*r1+E4*r4+E8*r7;bD[o++]=E0*r2+E4*r5+E8*r8;bD[o++]=E0*tx+E4*ty+E8*tz+X;bD[o++]=E1*r0+E5*r3+E9*r6;bD[o++]=E1*r1+E5*r4+E9*r7;bD[o++]=E1*r2+E5*r5+E9*r8;bD[o++]=E1*tx+E5*ty+E9*tz+Y;bD[o++]=E2*r0+E6*r3+EA*r6;bD[o++]=E2*r1+E6*r4+EA*r7;bD[o++]=E2*r2+E6*r5+EA*r8;bD[o++]=E2*tx+E6*ty+EA*tz+Z}
 params(p,L,row,v,t,S);const z=D/hq.lod,l=z<(hero?8:4.5)?0:z<12?1:z<30?2:3;put('body',v,l,row);put('cloth',v,l,row);put('shoe',v,Math.min(2,l),row);if(L.skirt)put('skirt',v,l,row);if(z<45)put('eye',v,z<4?0:z<14?1:2,row);if(z<7){put('lash',v,0,row)}if(z<7)put('teeth',v,0,row);
 const veil=['veil','helm','turb'].includes(L.hat);if(L.ht>=0&&!veil&&hairReady(M.parts['hair_'+L.ht]?'hair_'+L.ht:'hair_0')){const hl=z<(hero?6:2.8)*hq.hair?0:z<7.5*hq.hair?1:z<17?2:3;put('hair_'+(M.parts['hair_'+L.ht]?L.ht:0),v,hl,row)}
 if(attach){const e=BI['eye.L']*3,k=BI.head*3;attach.eye=[J[v][e+1]-J[v][k+1],J[v][e+2]-J[v][k+2]]}attach&&attach(p,L,(bone,out)=>{const i=BI[bone],q=i*4;out.compose(vA_.set(S.p[i*3],S.p[i*3+1],S.p[i*3+2]),qA.set(S.g[q],S.g[q+1],S.g[q+2],S.g[q+3]),vB_.set(1,1,1));mL.copy(mR);mL.elements[0]=E0;mL.elements[1]=E1;mL.elements[2]=E2;mL.elements[4]=E4;mL.elements[5]=E5;mL.elements[6]=E6;mL.elements[8]=E8;mL.elements[9]=E9;mL.elements[10]=EA;mL.elements[12]=X;mL.elements[13]=Y;mL.elements[14]=Z;return out.premultiply(mL)});return S}
// ── 腳貼地：兩段式 IK，每隻腳各自找地面高度，同時把腳印位置交出去 ──
const LEG={},qI=new T.Quaternion(),qJ=new T.Quaternion(),vH=new T.Vector3(),vK=new T.Vector3(),vG=new T.Vector3(),vT=new T.Vector3(),vX=new T.Vector3(),vY=new T.Vector3();
function subs(root){let l=LEG[root];if(!l){l=[BI[root]];for(let i=0;i<NB;i++)if(M.parent[i]>=0&&l.includes(M.parent[i]))l.push(i);LEG[root]=l}return l}
const spin=(S,root,o,q)=>{for(const i of subs(root)){const k=i*3,g=i*4;vX.set(S.p[k]-o.x,S.p[k+1]-o.y,S.p[k+2]-o.z).applyQuaternion(q);S.p[k]=o.x+vX.x;S.p[k+1]=o.y+vX.y;S.p[k+2]=o.z+vX.z;qI.set(S.g[g],S.g[g+1],S.g[g+2],S.g[g+3]).premultiply(q);S.g[g]=qI.x;S.g[g+1]=qI.y;S.g[g+2]=qI.z;S.g[g+3]=qI.w}};
const bp=(S,n,o)=>{const k=BI[n]*3;return o.set(S.p[k],S.p[k+1],S.p[k+2])};
function feet(S,v,p,s,dt,sp){const h=p.h||0,sh=Math.sin(h),ch=Math.cos(h),W=(o)=>[p.x+(o.x*ch+o.z*sh)*s,p.z+(-o.x*sh+o.z*ch)*s],R=S.ik??={L:0,R:0,b:0,uL:1,uR:1,nL:0,nR:0},need={};let low=0;for(const q of['L','R']){bp(S,'foot.'+q,vG);const w=W(vG),g=hq.ground(w[0],p.y,w[1],p);let d=(g-p.y)/s;if(!(Math.abs(d)<.62))d=0;const tw=W(bp(S,'toe1-1.'+q,vT)),gt=hq.ground(tw[0],p.y,tw[1],p);let e=(gt-g)/s;if(Math.abs(e)>.2)e=0;R[q]+=(d-R[q])*Math.min(1,S.ikf?1:dt*(sp>3?22:15));need[q]=e;low=Math.min(low,R[q]);R['e'+q]=(R['e'+q]||0)+(e-(R['e'+q]||0))*Math.min(1,dt*14);
  // 落腳瞬間留腳印
  const rest=J[v][BI['foot.'+q]*3+1],lift=vG.y-rest;if(lift<.035){if(R['u'+q]&&sp>.3&&hq.step){hq.step(p,(w[0]+tw[0])/2,(w[1]+tw[1])/2,h,q==='L'?1:-1,s,sp)}R['u'+q]=0}else if(lift>.07)R['u'+q]=1}
 S.ikf=0;R.b+=(low-R.b)*Math.min(1,dt*12);if(Math.abs(R.b)>.002)for(let i=0;i<NB;i++)S.p[i*3+1]+=R.b;
 for(const q of['L','R']){const H=bp(S,'upperleg01.'+q,vH),K=bp(S,'lowerleg01.'+q,vK),A=bp(S,'foot.'+q,vG),rest=J[v][BI['foot.'+q]*3+1];let ty=A.y+(R[q]-R.b);const floor=R[q]+rest*.93;if(ty<floor)ty=floor;if(Math.abs(ty-A.y)<.003)continue;const a=H.distanceTo(K),c=K.distanceTo(A);vT.set(A.x,ty,A.z);let d=Math.min(vT.distanceTo(H),(a+c)*.9995);const cur=Math.acos(Math.max(-1,Math.min(1,(a*a+c*c-H.distanceToSquared(A))/(2*a*c)))),nw=Math.acos(Math.max(-1,Math.min(1,(a*a+c*c-d*d)/(2*a*c))));vX.copy(H).sub(K);vY.copy(A).sub(K);const ax=vX.clone().cross(vY);if(ax.lengthSq()<1e-7)ax.set(1,0,0);ax.normalize();const g=BI['foot.'+q]*4,f0=new T.Quaternion(S.g[g],S.g[g+1],S.g[g+2],S.g[g+3]);qJ.setFromAxisAngle(ax,nw-cur);spin(S,'lowerleg01.'+q,K.clone(),qJ);bp(S,'foot.'+q,vG);vX.copy(vG).sub(H).normalize();vY.copy(vT).sub(H).normalize();qJ.setFromUnitVectors(vX,vY);spin(S,'upperleg01.'+q,H.clone(),qJ);const f1=new T.Quaternion(S.g[g],S.g[g+1],S.g[g+2],S.g[g+3]);f1.invert().premultiply(f0);spin(S,'foot.'+q,bp(S,'foot.'+q,vG).clone(),f1)}
 for(const q of['L','R']){const e=R['e'+q]||0;if(Math.abs(e)<.012)continue;bp(S,'foot.'+q,vG);bp(S,'toe1-1.'+q,vT);const l=Math.hypot(vT.x-vG.x,vT.z-vG.z)||.12;vY.set((vT.z-vG.z)/l,0,-(vT.x-vG.x)/l);qJ.setFromAxisAngle(vY,-Math.atan2(e,l)*.8);spin(S,'foot.'+q,vG.clone(),qJ)}}
export const clips=()=>CL,isReady=()=>ready,info=()=>({rows,meshes:used.size});

export const bone=(p,n)=>{const S=p._s,i=BI[n]*3,h=p.h||0,s=(p.look.s||1)*(p.isP?1.04:1),x=S.p[i]*s,y=S.p[i+1]*s,z=S.p[i+2]*s;return[p.x+x*Math.cos(h)+z*Math.sin(h),p.y+y,p.z-x*Math.sin(h)+z*Math.cos(h)]};

// 指腹位置與朝向（放大鏡看指紋用）
export function pad(p,n='finger2',s='R'){const S=p._s;if(!S)return null;const i=BI[`${n}-3.${s}`],F=FG[p.look._v+s];if(!F)return null;const j=J[p.look._v],a=BI[`${n}-2.${s}`],ax=new T.Vector3(j[i*3]-j[a*3],j[i*3+1]-j[a*3+1],j[i*3+2]-j[a*3+2]).normalize(),q=new T.Quaternion(S.g[i*4],S.g[i*4+1],S.g[i*4+2],S.g[i*4+3]),h=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),p.h||0),N=F.pl.clone();N.addScaledVector(ax,-N.dot(ax)).normalize();const o=ax.clone().multiplyScalar(.0135).addScaledVector(N,.0065).applyQuaternion(q),b=bone(p,`${n}-3.${s}`);o.applyQuaternion(h);N.applyQuaternion(q).applyQuaternion(h);return{p:[b[0]+o.x,b[1]+o.y,b[2]+o.z],n:N}}
