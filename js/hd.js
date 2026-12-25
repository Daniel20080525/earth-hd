// 高畫質設定：畫質、光影、解析度、FPS 四項分開調，存在這台裝置
export const TIERS=['low','mid','high','ultra'],TN={low:'低',mid:'中',high:'高',ultra:'頂級'};
const K='earth-hd-gfx';export const cfg={gfx:'auto',light:'auto',rs:0,view:0,dyn:1,fps:0,dof:1,mb:1,tm:0,ai:'local',ak:{},voice:1,share:1};try{Object.assign(cfg,JSON.parse(localStorage.getItem(K)||'{}'))}catch{}
export const saveCfg=()=>{try{localStorage.setItem(K,JSON.stringify(cfg))}catch{}};
// 模型與場景細節
export const GFX={safe:{npc:6,car:4,R:2,px:.7,tex:256,lod:.45,hair:.25,grass:0,den:.45,far:2400,tree:[8,24],msaa:0,maxH:20},low:{npc:10,car:6,R:3,px:.8,tex:512,lod:.55,hair:.3,grass:0,den:.55,far:2600,tree:[14,40],msaa:0,maxH:28},mid:{npc:20,car:10,R:4,px:1,tex:512,lod:.8,hair:.6,grass:70,step:.62,den:.8,far:4200,tree:[20,60],msaa:0,maxH:50},high:{npc:32,car:16,R:6,px:1.25,tex:1024,lod:1.1,hair:1,grass:130,step:.46,den:1,far:5600,tree:[30,85],msaa:4,maxH:80},ultra:{npc:44,car:22,R:8,px:2,tex:1024,lod:1.7,hair:1.8,grass:210,step:.36,den:1.15,far:7000,tree:[46,130],msaa:4,maxH:110}};
// 光影
export const LIT={safe:{casc:1,smap:512,ssamp:4,cloud:0,ao:0,bloom:0,rays:0,ssr:0,lamps:0,sharp:.2,dof:0},low:{casc:1,smap:1024,ssamp:4,cloud:0,ao:0,bloom:0,rays:0,ssr:0,lamps:0,sharp:.2,dof:0},mid:{taa:1,cs:1,mb:1,adof:1,casc:2,smap:1536,ssamp:8,cloud:0,ao:1,bloom:1,rays:0,ssr:0,lamps:4,sharp:.25,dof:0},high:{taa:1,cs:1,mb:1,adof:1,scr:1,casc:3,smap:2048,ssamp:12,cloud:20,ao:1,bloom:1,rays:1,ssr:1,lamps:8,sharp:.3,dof:1},ultra:{taa:1,cs:1,mb:1,adof:1,scr:2,casc:3,smap:4096,ssamp:16,cloud:44,ao:2,aoFull:1,bloom:1,rays:1,ssr:2,lamps:14,sharp:.32,dof:1}};
// 解析度用「螢幕原生像素的幾成」來算，手機才不會糊
export const FR=(g,d)=>(d>=1.9?{safe:.4,low:.5,mid:.66,high:.82,ultra:1}:d>1.05?{safe:.5,low:.58,mid:.72,high:.88,ultra:1.25}:{safe:.7,low:.8,mid:1,high:1.1,ultra:1.6})[g];
export const RES={0:'跟著畫質',.5:'50%',.66:'66%',.8:'80%',1:'100% 原生',1.25:'125%',1.5:'150%（超取樣）'},VIEW={0:'跟著畫質',4:'近',6:'中',8:'遠',11:'很遠',14:'極遠'},FPS={0:'不限制',30:'30',60:'60',90:'90',120:'120',144:'144'};
