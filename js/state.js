// 全域狀態、存檔、時間與共用小工具
import*as E from'./earth.js';import{WEAP,ACH,SKILL}from'./data.js';import{wage}from'./region.js';
export const G={P:{x:0,y:0,z:0,h:0,vx:0,vy:0,vz:0,sp:0,ph:0,look:null,act:'',atk:0,atkN:0,cd:0,roll:0,inv:0,hurt:0,on:true},npcs:[],veh:[],shots:[],fx:[],boss:null,ride:null,stars:0,heat:0,cool:0,job:null,paused:true,q:{npc:26,car:12,R:5,px:1.5},t:0,wx:{k:'晴朗',rain:0,snow:0,wind:0,fog:0,dust:0,cl:0,fl:0},cid:0,city:null,cell:null,talk:null,cam:{yaw:0,pitch:.28,d:6,fp:0},keys:{},stick:{x:0,y:0},touch:false,aimT:0,msg:null,beacon:null};
const NEW=()=>({v:1,name:'旅人',mode:'live',lk:.37,fem:0,x:null,z:null,h:0,hp:100,food:90,en:100,mood:80,drunk:0,money:3000,bank:0,loan:0,inv:{water:2,rice:1,seed:0},weap:{fist:1},w:'fist',mag:{},ammo:0,shell:0,vest:0,xp:0,lv:1,sk:{str:1,fight:1,shoot:1,drive:1,charm:1,cook:1,biz:1,luck:1},degs:{},lics:{},vis:{},marks:{},boss:{},ach:{},rel:{},homes:[],cars:[],shares:{},coin:{},pos:[],co:null,ruled:{},jobs:{},t:0,px:null,hist:{},news:[],kills:0,arr:0,gone:[],placed:{},spouse:null,best:0,ai:0,snd:1,q:'auto',tut:0,studio:0,mayor:null,tl:'zh',ct:{},vc:{},lg:{},ti:'',dish:{},pho:{},farm:{},goods:{},nb:0,pray:0,pvp:0,tts:1,lang0:0,diary:[],tax:0,ar:{r:0,w:0,n:0},pins:[],sn:null,look:null});
export let sv=NEW();
const K='earth-hd-1';
export const hasSave=()=>{try{return!!localStorage.getItem(K)}catch{return false}};
// 創造模式的東西和生存模式分開放，切換時各自保管
const KEEP=new Set(['v','name','mode','lk','fem','x','z','h','look','t','px','hist','news','tl','snd','q','tut','tts','lang0','gone','placed','pins','sn','ti']);
export function setMode(m){if(m===sv.mode)return;if(m==='god'){const o={};for(const k in sv)if(!KEEP.has(k))o[k]=sv[k];sv.sn=JSON.stringify(o)}else{const n=NEW();let o=n;try{if(sv.sn)o={...n,...JSON.parse(sv.sn)}}catch{}for(const k in n)if(!KEEP.has(k))sv[k]=o[k];sv.sn=null}sv.mode=m}
export function reset(){sv=NEW();return sv}
export function packed(){return JSON.stringify(sv)}
export function save(){try{localStorage.setItem(K,packed());return true}catch{return false}}
export function loadSave(s){try{const o=JSON.parse(s||localStorage.getItem(K));if(!o||o.v!==1||typeof o.money!=='number')return false;const n=NEW();for(const k in n)if(k in o&&(n[k]===null||typeof o[k]===typeof n[k]))n[k]=o[k];sv=n;return true}catch{return false}}
export const wipe=()=>{try{localStorage.removeItem(K)}catch{}};
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const angd=(a,b)=>{let d=(b-a)%6.28318;if(d>3.14159)d-=6.28318;if(d<-3.14159)d+=6.28318;return d};
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const fmt=n=>{const a=Math.abs(n),s=n<0?'-':'';if(a>=1e12)return s+(a/1e12).toFixed(2)+' 兆';if(a>=1e8)return s+(a/1e8).toFixed(2)+' 億';if(a>=1e5)return s+(a/1e4).toFixed(1)+' 萬';return s+Math.round(a).toLocaleString('en-US')};
export const cash=n=>'$'+fmt(n);
// 時間：現實 1 秒 = 遊戲 1 分鐘；當地時間依經度
export const DAY=1440;
export const localH=(x=G.P.x)=>(((sv.t+E.lonOf(x)*4)%DAY+DAY)%DAY)/60;
export const day=()=>Math.floor(sv.t/DAY)+1;
export const hhmm=(h=localH())=>{const m=Math.floor(h*60)%DAY;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
export const season=z=>{const d=(day()+79)%360/90|0,n=['春','夏','秋','冬'];const s=[0,1,2,3][((day()-1)%360)/90|0];return n[(s+(E.latOf(z)<0?2:0))%4]};
export const country=()=>E.W.countries[G.cid];
export const wageHere=()=>{const c=country();let w=c?wage(c):1;if(G.city){w*=.8+Math.min(.5,Math.log10(Math.max(1e4,G.city.p)/1e4)*.17)}return w};
export const priceMul=()=>Math.max(.45,wageHere()**.6);
export const maxHp=()=>100+(sv.lv-1)*8+sv.sk.str*3;
export const dmgMul=k=>(1+(sv.lv-1)*.04)*(1+.03*((k?sv.sk.shoot:sv.sk.fight)-1));
export const need=l=>Math.round(40*l**1.4);
const bus={};export const on=(k,f)=>(bus[k]??=[]).push(f),emit=(k,...a)=>(bus[k]||[]).forEach(f=>f(...a));
export function addXp(n){sv.xp+=n;let up=0;while(sv.xp>=need(sv.lv)&&sv.lv<99){sv.xp-=need(sv.lv);sv.lv++;up=1}if(up){sv.hp=maxHp();emit('ban',`升到 ${sv.lv} 級`,'生命與傷害提高');emit('snd','up')}}
export function skill(k,n){const a=sv.sk[k];sv.sk[k]=Math.min(30,a+n/(1+a*.6));if(Math.floor(sv.sk[k])>Math.floor(a))emit('say',SKILL[k],`提升到 ${Math.floor(sv.sk[k])}`)}
export function earn(n,why){n=Math.round(n);sv.money+=n;if(n>0&&country()&&sv.mode==='live'){const t=0;sv.tax+=t}emit('num',(n>=0?'+':'')+cash(n).replace('$-','-$'),n>=0?'y':'r');if(why)emit('say','收支',why+' '+(n>=0?'+':'')+cash(n));if(n>0)emit('snd','coin')}
export function pay(n){n=Math.round(n);if(sv.mode==='god')return true;if(sv.money>=n){sv.money-=n;return true}if(sv.bank+sv.money>=n){n-=sv.money;sv.money=0;sv.bank-=n;return true}emit('say','錢包',`錢不夠，需要 ${cash(n)}`);emit('snd','no');return false}
export const has=k=>sv.mode==='god'&&['axe','pick','rod','camera','para','jet','scuba','flash'].includes(k)?1:(sv.inv[k]||0);
export const cnt=(k,n=1)=>{if(sv.mode!=='god')sv.ct[k]=(sv.ct[k]||0)+n};
export const give=(k,n=1)=>{if(n>0)cnt('g_'+k,n);sv.inv[k]=(sv.inv[k]||0)+n;if(sv.inv[k]<=0)delete sv.inv[k]};
export function ach(k){if(sv.ach[k]||sv.mode==='god')return;sv.ach[k]=1;const a=ACH.find(q=>q[0]===k);if(a){emit('ban','成就：'+a[1],a[2]);emit('snd','up');addXp(40)}}
