// 地球取樣：把真實經緯度資料變成可以走的地形、城市格、公路與河流
export const DEG=4000, WX=360*DEG, HALF=WX/2, CS=80; // 1 度 = 4000 公尺；一個城市街廓 = 80 公尺
export const W={countries:[],cities:[],roads:[],rivers:[],peaks:[],marks:[]};
let cid,sdf,elv,bio;const GW=3600,GH=1800;
const LUT=new Float32Array(256);for(let i=0;i<256;i++)LUT[i]=(i/255)**2*890; // 海拔公尺 / 10
export const hash=(a,b=0,c=0)=>{let h=(a|0)*374761393+(b|0)*668265263+(c|0)*1274126177|0;h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>16,2246822519);return((h^h>>>13)>>>0)/4294967296};
export const rng=s=>{let t=(s*4294967296)|0||1;return()=>{t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296}};
export function noise(x,z,s=0){const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
 const a=hash(i,j,s),b=hash(i+1,j,s),c=hash(i,j+1,s),d=hash(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
export const lonOf=x=>{let l=x/DEG;return((l+180)%360+360)%360-180},latOf=z=>-z/DEG,xOf=l=>l*DEG,zOf=l=>-l*DEG;
export const wrapX=x=>x>HALF?x-WX:x<-HALF?x+WX:x;

async function px(url,on){const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);
 const b=await r.blob(),im=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'});
 const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);on&&on();return g.getImageData(0,0,im.width,im.height)}
export async function load(step=()=>{}){
 const w=await px('data/world.png',()=>step(.35));const n=GW*GH;cid=new Uint8Array(n);sdf=new Uint8Array(n);elv=new Uint8Array(n);
 for(let i=0,k=0;i<n;i++,k+=4){cid[i]=w.data[k];sdf[i]=w.data[k+1];elv[i]=w.data[k+2]}
 const b=await px('data/biome.png');bio=new Uint8Array(b.width*b.height);for(let i=0;i<bio.length;i++)bio[i]=b.data[i*4];step(.55);
 const j=await(await fetch('data/world.json')).json();
 W.countries=j.countries.map((c,i)=>c&&{...c,id:i});
 W.cities=j.cities.map((c,i)=>({id:i,n:c[0],e:c[1],lon:c[2],lat:c[3],p:c[4],c:c[5],cap:c[6],r:c[7],pv:c[8]||'',x:Math.round(c[2]*DEG/CS)*CS+CS/2,z:Math.round(-c[3]*DEG/CS)*CS+CS/2}));
 W.roads=j.roads.map(r=>{const p=[];for(let k=2;k<r.length;k+=2)p.push([r[k]*DEG/1000,-r[k+1]*DEG/1000]);return{a:r[0],b:r[1],p}});
 W.rivers=j.rivers.map(r=>{const p=[];for(let k=1;k<r.length;k+=2)p.push([r[k]*DEG/1000,-r[k+1]*DEG/1000]);return{n:r[0],p}});
 W.peaks=j.peaks.map(p=>({x:p[0]*DEG,z:-p[1]*DEG,e:p[2],n:p[3]==='珠穆朗瑪峰'?'聖母峰':p[3]}));step(.6)}
export const grids=()=>({cid,sdf,elv,bio,GW,GH});

// 雙線性取樣
function bil(g,x,z){let u=(x/DEG+180)*10-.5,v=(z/DEG+90)*10-.5;let i=Math.floor(u),j=Math.floor(v);u-=i;v-=j;j=clamp(j,0,GH-2);i=((i%GW)+GW)%GW;const i2=(i+1)%GW,a=j*GW,b=a+GW;
 return g===elv?(LUT[g[a+i]]*(1-u)+LUT[g[a+i2]]*u)*(1-v)+(LUT[g[b+i]]*(1-u)+LUT[g[b+i2]]*u)*v:(g[a+i]*(1-u)+g[a+i2]*u)*(1-v)+(g[b+i]*(1-u)+g[b+i2]*u)*v}
export const coast=(x,z)=>(bil(sdf,x,z)-128)/14*400; // 離海岸公尺數，負值是海
export const elevM=(x,z)=>bil(elv,x,z)*10;
export function biome(x,z){const s=(noise(x/260,z/260,5)-.5)*500,i=((Math.floor((x+s)/DEG*5+900)%1800)+1800)%1800,j=clamp(Math.floor((z+s)/DEG*5+450),0,899);return bio[j*1800+i]}
export function countryAt(x,z){const c=cityAt(x,z,2);if(c)return c.c;const i=((Math.floor((x/DEG+180)*10)%GW)+GW)%GW,j=clamp(Math.floor((z/DEG+90)*10),0,GH-1);return cid[j*GW+i]}
function natural(x,z){
 let s=coast(x,z)+(noise(x/90,z/90,1)-.5)*70+(noise(x/28,z/28,2)-.5)*16;
 if(s<0)return Math.max(-38,s*.09-.6);
 const H=bil(elv,x,z),r1=1-Math.abs(noise(x/420,z/420,3)*2-1),r2=1-Math.abs(noise(x/150,z/150,4)*2-1),f=noise(x/46,z/46,6);
 const mt=sm(8,90,H);
 let h=H*(.5+.42*r1+.24*r2*mt)+(noise(x/300,z/300,7)-.35)*(13+H*.08)+(f-.5)*(2.4+mt*9);
 const ramp=1-Math.exp(-s/110);return .5+Math.min(s*.045,1.6)+Math.max(-1,h)*ramp}
// ── 空間索引 ──
const B=2000,idx=new Map(),key=(i,j)=>i*100003+j;
const put=(x0,z0,x1,z1,k,o)=>{for(let i=Math.floor(x0/B);i<=Math.floor(x1/B);i++)for(let j=Math.floor(z0/B);j<=Math.floor(z1/B);j++){const q=key(i,j);let e=idx.get(q);if(!e)idx.set(q,e={c:[],r:[],v:[],m:[]});if(!e[k].includes(o))e[k].push(o)}};
const EMPTY={c:[],r:[],v:[],m:[],rs:[],vs:[],done:1};
function bucket(x,z){const e=idx.get(key(Math.floor(x/B),Math.floor(z/B)));if(!e)return EMPTY;if(!e.done)fill(e,Math.floor(x/B)*B,Math.floor(z/B)*B);return e}
let lk=NaN,lb;const near=(x,z)=>{const k=key(Math.floor(x/B),Math.floor(z/B));if(k!==lk){lb=bucket(x,z);lk=k}return lb};
function spline(p,step){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],L=Math.hypot(c[0]-b[0],c[1]-b[1]),n=Math.max(1,Math.round(L/step));
 for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3);o.push([f(0),f(1)])}}o.push(p[p.length-1]);return o}
function profile(o,isR){if(o.f)return;const f=o.f=spline(o.p,isR?46:60);let h=f.map(p=>cityH(p[0],p[1])??natural(p[0],p[1]));
 const n=h.length;for(let q=0;q<(isR?5:3);q++){const g=h.slice();for(let i=1;i<n-1;i++)h[i]=(g[i-1]+g[i]+g[i+1])/3}
 if(isR)for(let i=0;i<n;i++){const c=cityH(f[i][0],f[i][1]);if(c!=null)h[i]=c}
 for(let i=0;i<n;i++)f[i][2]=isR?Math.max(h[i],coast(f[i][0],f[i][1])<20?7:2.2):Math.max(h[i]-1.2,.25)}
function fill(e,x0,z0){e.done=1;const M=140,cut=(l,isR)=>{const s=[];for(const o of l){profile(o,isR);const f=o.f;for(let i=0;i<f.length-1;i++){const a=f[i],b=f[i+1];if(Math.max(a[0],b[0])>x0-M&&Math.min(a[0],b[0])<x0+B+M&&Math.max(a[1],b[1])>z0-M&&Math.min(a[1],b[1])<z0+B+M)s.push([a[0],a[1],b[0],b[1],a[2],b[2],o,i])}}return s};
 e.rs=cut(e.r,1);e.vs=cut(e.v,0)}
export function initIndex(marks){
 // 相連的都會區共用同一個地面高度
 const C=W.cities,par=C.map((_,i)=>i),find=i=>par[i]===i?i:par[i]=find(par[i]),srt=[...C].sort((a,b)=>a.x-b.x);
 for(let i=0;i<srt.length;i++)for(let j=i+1;j<srt.length&&srt[j].x-srt[i].x<1900;j++)if(Math.hypot(srt[i].x-srt[j].x,srt[i].z-srt[j].z)<(srt[i].r+srt[j].r+5)*CS)par[find(srt[i].id)]=find(srt[j].id);
 const g=new Map();for(const c of C){const r=find(c.id),h=clamp(natural(c.x,c.z)*.85,3,460);const o=g.get(r)||[0,0];o[0]+=h;o[1]++;g.set(r,o)}
 for(const c of C){const o=g.get(find(c.id));c.h=o[0]/o[1];c.pads=[];const R=c.r*CS+420;put(c.x-R,c.z-R,c.x+R,c.z+R,'c',c)}
 // 機場：找城外的平地
 srt.forEach((c,i)=>c._i=i);for(const c of C){if(c.r<4&&!c.cap&&c.p<120000&&!marks.air.includes(c.e))continue;const nb=[];for(let i=c._i-1;i>=0&&c.x-srt[i].x<3200;i--)if(Math.abs(srt[i].z-c.z)<2800)nb.push(srt[i]);nb.push(c);for(let i=c._i+1;i<srt.length&&srt[i].x-c.x<3200;i++)if(Math.abs(srt[i].z-c.z)<2800)nb.push(srt[i]);let best,bs=1e9;for(let k=0;k<12;k++){const a=k/12*Math.PI*2,ax=Math.round((c.x+Math.cos(a)*(c.r+7.5)*CS*1.1)/CS)*CS,az=Math.round((c.z+Math.sin(a)*(c.r+4)*CS*1.05)/CS)*CS;let s=0;
   for(const d of nb){if(Math.abs(d.x-ax)<1400&&Math.abs(d.z-az)<1100){const ox=Math.max(0,Math.abs(d.x-ax)-400),oz=Math.max(0,Math.abs(d.z-az)-120);if(Math.hypot(ox,oz)<(d.r+1.2)*CS)s+=1000}for(const q of d.pads)if(Math.abs(q.x-ax)<860&&Math.abs(q.z-az)<300)s+=1000}
   s+=coast(ax,az)<60?200:0;s+=Math.abs(natural(ax,az)-c.h);if(s<bs){bs=s;best=[ax,az]}}
  if(bs>900)continue;const p={x:best[0],z:best[1],w:5,d:1.5,h:c.h,city:c};c.pads.push(p);c.air=p;put(p.x-900,p.z-600,p.x+900,p.z+600,'c',c)}
 for(const r of W.roads)for(let i=0;i<r.p.length-1;i++){const a=r.p[i],b=r.p[i+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1000)||1;for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;put(x-420,z-420,x+420,z+420,'r',r)}}
 for(const r of W.rivers)for(let i=0;i<r.p.length-1;i++){const a=r.p[i],b=r.p[i+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1000)||1;for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;put(x-420,z-420,x+420,z+420,'v',r)}}
 // 地標：城內的佔一個街廓，野外的整平一塊地
 for(const m of marks.list){let x=xOf(m.lon),z=zOf(m.lat),c=null,bd=1e9;for(const q of C){const d=Math.hypot(q.x-x,q.z-z)-q.r*CS;if(d<bd){bd=d;c=q}}
  m.city=bd<260?c:null;{const q=marks.size?.(m);if(q){m.sz=q[0];m.S=q[1]}else if(m.city&&m.sz===2)m.sz=3}m.x=Math.floor(x/CS)*CS+CS/2;m.z=Math.floor(z/CS)*CS+CS/2;
  const taken=(a,b)=>W.marks.some(o=>Math.abs(o.x-a)<CS*(o.sz+m.sz)/2&&Math.abs(o.z-b)<CS*(o.sz+m.sz)/2)||C.some(q=>q.air&&Math.abs(q.air.x-a)<(5+m.sz/2)*CS&&Math.abs(q.air.z-b)<(1.5+m.sz/2)*CS);
  out:for(let r=0;r<9;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.max(Math.abs(i),Math.abs(j))===r&&!taken(m.x+i*CS,m.z+j*CS)){m.x+=i*CS;m.z+=j*CS;break out}
  m.h=m.city?m.city.h:m.sea?-6:m.peak?null:Math.max(3,natural(m.x,m.z));W.marks.push(m);const R=m.sz*CS+260;put(m.x-R,m.z-R,m.x+R,m.z+R,'m',m)}
 lk=NaN}
const raw0=(x,z)=>idx.get(key(Math.floor(x/B),Math.floor(z/B)))||EMPTY;
export function cityAt(x,z,ex=0){const e=raw0(x,z);let b=null,bd=1;for(const c of e.c){const d=Math.hypot(x-c.x,z-c.z)/((c.r+ex)*CS);if(d<bd){bd=d;b=c}}return b}
function cityH(x,z){const c=cityAt(x,z,.5);if(c)return c.h;for(const c of raw0(x,z).c)for(const p of c.pads)if(Math.abs(x-p.x)<p.w*CS+20&&Math.abs(z-p.z)<p.d*CS+20)return p.h;return null}
export const riverAt=(x,z)=>{const e=near(x,z);let b=null;for(const s of e.vs){const q=segD(x,z,s);if(q.d<13&&(!b||q.d<b.d))b={d:q.d,h:q.h,o:s[6]}}return b};
const Q={d:0,h:0,t:0};function segD(x,z,s){const dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1),0,1);Q.d=Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t);Q.h=s[4]+(s[5]-s[4])*t;Q.t=t;return Q}
export function roadAt(x,z,m=9){let b=null;for(const s of near(x,z).rs){const q=segD(x,z,s);if(q.d<m&&(!b||q.d<b.d))b={d:q.d,h:q.h,s}}return b}
export function height(x,z,raw){let h=natural(x,z);const e=near(x,z);if(e===EMPTY)return h;
 for(const m of e.m){if(m.h==null||m.city)continue;const R=m.sz*CS/2,d=Math.max(Math.abs(x-m.x),Math.abs(z-m.z))-R;if(d<90)h=m.h+(h-m.h)*sm(4,90,d)}
 let rd=1e9,rh=0;for(const s of e.vs){const q=segD(x,z,s);if(q.d<rd){rd=q.d;rh=q.h}}
 let cw=0;for(const c of e.c){const d=Math.hypot(x-c.x,z-c.z)-c.r*CS;let w=1-sm(70,330,d);for(const p of c.pads){const q=Math.max(Math.abs(x-p.x)-p.w*CS,Math.abs(z-p.z)-p.d*CS);w=Math.max(w,1-sm(16,190,q))}if(w>0){h+=(c.h-h)*w;if(w>cw)cw=w}}
 if(cw<.98&&rd<70)h=Math.min(h,rh-2.6*(1-sm(8,17,rd))+Math.max(0,h-rh)*sm(14,70,rd)+(rd>13?.8:0));
 if(raw)return h;
 let bd=1e9,bh=0;for(const s of e.rs){const q=segD(x,z,s);if(q.d<bd){bd=q.d;bh=q.h}}
 if(bd<62&&!(rd<15&&bh>rh)&&!(h<-1.5&&bh>6)){const t=sm(9,62,bd);h=bh-.22+(h-bh)*t}
 return h}
export const segs=(x,z)=>near(x,z);
// ── 城市格分區 ──
const SPEC=['police','hospital','station','bank','cityhall','school','mall','temple','gym','univ','court','dealer','park','market','cinema','museum','stadium','casino','factory','hotel','tv','fire','park','license','port','prison','lab','army'];
export function cells(c){if(c.cells)return c.cells;const m=c.cells=new Map(),l=[],cx=Math.floor(c.x/CS),cz=Math.floor(c.z/CS);for(let i=-c.r;i<=c.r;i++)for(let j=-c.r;j<=c.r;j++){const x=(cx+i+.5)*CS,z=(cz+j+.5)*CS;if(cityAt(x,z)===c&&!markAt(x,z))l.push([i,j,Math.hypot(i,j)+hash(cx+i,cz+j,9)*2.6])}
 l.sort((a,b)=>a[2]-b[2]);const use=SPEC.slice(0,Math.min(SPEC.length,Math.floor(l.length*.55)));
 use.forEach((t,k)=>{const far=['factory','prison','port','army','stadium'].includes(t),pool=l.filter(q=>!q.u);let q;if(t==='port'){q=pool.filter(q=>[[1,0],[-1,0],[0,1],[0,-1]].some(d=>coast((cx+q[0]+.5+d[0]*3)*CS,(cz+q[1]+.5+d[1]*3)*CS)<0)).pop();if(!q)return}else q=pool[Math.min(pool.length-1,far?pool.length-1-Math.floor(hash(c.id,k)*3):Math.floor(hash(c.id,k,3)*Math.min(pool.length,3+k*1.3)))];if(q){q.u=t}});
 for(const q of l)m.set((cx+q[0])+','+(cz+q[1]),q.u||(q[2]<c.r*.42+(c.p>3e6?1.2:0)?'tower':q[2]<c.r*.78?'mixed':hash(cx+q[0],cz+q[1],4)<.12?'park':'house'));return m}
export function markAt(x,z){for(const m of raw0(x,z).m)if(Math.abs(x-m.x)<m.sz*CS/2&&Math.abs(z-m.z)<m.sz*CS/2)return m;return null}
// 某街廓是什麼：回傳 {t:類型, c:城市}
export function cell(i,j){const x=(i+.5)*CS,z=(j+.5)*CS,m=markAt(x,z);if(m)return{t:'mark',m,c:m.city};
 for(const c of near(x,z).c)for(const p of c.pads)if(Math.abs(x-p.x)<p.w*CS&&Math.abs(z-p.z)<p.d*CS)return{t:'airport',c,p};
 const c=cityAt(x,z);if(c){const t=cells(c).get(i+','+j);return t?{t,c}:{t:'house',c}}
 const vi=Math.floor(i/6),vj=Math.floor(j/6); // 每 480 公尺見方可能有一個村莊
 const B2=biome(x,z);if(hash(vi,vj,77)<(B2===5?.01:B2===2?.05:.13)){const gx=vi*6+1+Math.floor(hash(vi,vj,78)*3),gz=vj*6+1+Math.floor(hash(vi,vj,79)*3),n=hash(vi,vj,80)<.4?2:1;if(i>=gx&&i<gx+n&&j>=gz&&j<gz+n){const vx=(gx+n/2)*CS,vz=(gz+n/2)*CS;if(coast(vx,vz)>70&&!riverNear(vx,vz)&&slope(vx,vz)<9&&!cityAt(vx,vz,3))return{t:hash(i,j,81)<.45?'farm':'village',v:vi*7919+vj,vn:n}}}
 return{t:'wild'}}
const riverNear=(x,z)=>{for(const s of near(x,z).vs)if(segD(x,z,s).d<95)return 1;for(const s of near(x,z).rs)if(segD(x,z,s).d<58)return 1;return 0};
export const slope=(x,z)=>{const h=natural(x,z);return Math.max(Math.abs(natural(x+40,z)-h),Math.abs(natural(x-40,z)-h),Math.abs(natural(x,z+40)-h),Math.abs(natural(x,z-40)-h))};
export const nearest=(list,x,z,f)=>{let b=null,bd=1e18;for(const o of list){if(f&&!f(o))continue;const d=(o.x-x)**2+(o.z-z)**2;if(d<bd){bd=d;b=o}}return b&&{o:b,d:Math.sqrt(bd)}};
const OC=[[-90,-60,-180,180,'南冰洋'],[66,90,-180,180,'北冰洋'],[30,46,-6,36,'地中海'],[8,24,-90,-60,'加勒比海'],[17,31,-98,-81,'墨西哥灣'],[12,30,32,44,'紅海'],[23,30,48,57,'波斯灣'],[0,23,106,121,'南海'],[24,33,119,130,'東海'],[34,48,128,142,'日本海'],[41,47,28,42,'黑海'],[53,66,10,30,'波羅的海'],[36,47,46,55,'裏海'],[-60,28,21,118,'印度洋'],[-60,66,-70,20,'大西洋']];
export function seaName(x,z){const lo=lonOf(x),la=latOf(z);for(const o of OC)if(la>=o[0]&&la<=o[1]&&lo>=o[2]&&lo<=o[3])return o[4];return'太平洋'}
export const BN=['溫帶平原','熱帶雨林','沙漠','莽原','針葉林','冰原','地中海型丘陵','大草原','苔原'];
