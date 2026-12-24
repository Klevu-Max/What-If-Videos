const SCENE=(()=>{let Y,HO,DA,WO,GU; const c=F.c;
function setup(){ Y=F.person({age:'teen',skin:'#e3ac86',hair:'#3b2617',hairStyle:'messy',outfit:'hoodie',top:'#2c8f8f',bottom:'#39415a',shoes:'#e9e9ee',build:.92,eye:'#5a3a20',seed:1});
 HO=F.person({age:'adult',skin:'#d9a47c',hair:'#cfd2d8',hairStyle:'slick',outfit:'suit',top:'#5a1f3a',under:'#f2efe8',tie:'#d9b44a',pocket:'#d9b44a',bottom:'#3a1428',build:1.05,eye:'#4a6a7a',brow:'#8f929a',seed:2,h:1.06});
 DA=F.person({age:'old',skin:'#d6a07a',hair:'#4a3626',hairStyle:'short',beard:'#4a3626',stubble:1,outfit:'jacket',top:'#5c5a48',under:'#8b939e',bottom:'#3d4a60',build:1.08,seed:3,h:1.04});
 WO=F.person({skin:'#8a5536',hair:'#1d1310',hairStyle:'curly',outfit:'coat',top:'#8c3a3a',under:'#e9dfce',bottom:'#26242e',lips:'#8c3040',seed:4,glasses:'#1c1a22'});
 GU=F.person({skin:'#6b4128',hair:'#15100d',hairStyle:'fade',outfit:'shirt',top:'#3a4358',bottom:'#1f222c',build:1.2,seed:5,h:1.1}); }
function vault(x,y,k){F.ell(x,y,330*k,330*k);F.fill('#7d838f');F.stroke('#17141f',14*k);F.ell(x,y,270*k,270*k);F.fill('#a4abb8');F.stroke('#17141f',8*k);for(let i=0;i<12;i++){const a=i/12*6.283;F.ell(x+Math.cos(a)*300*k,y+Math.sin(a)*300*k,15*k,15*k);F.fill('#4a4f5c');}F.box(x-160*k,y-60*k,320*k,110*k,'#0c1210',12);F.text('_ _ _ _ _',x,y-4*k,60*k,'#7dff9a',{weight:900});F.ell(x,y+160*k,54*k,54*k);F.fill('#d9b44a');F.stroke('#17141f',8*k);}
function studio(react,cam){ F.cam(960,540,1); c.fillStyle=F.lg(0,0,0,1080,[[0,'#0d0a24'],[.6,'#2a1748'],[1,'#120a26']]); c.fillRect(0,0,1920,1080); if(cam)cam(); F.crowd(-400,230,2800,380,{rows:5,dark:.28,react}); F.box(-400,600,2800,16,'#d9b44a'); c.fillStyle=F.lg(0,616,0,1080,[[0,'#3a2358'],[1,'#1a0f34']]); c.fillRect(-400,616,2800,700); [-1,1].forEach(s=>{const w=Math.sin(E.t*.7+s)*90;c.save();c.globalAlpha=.15;F.poly([[960+s*700,-60],[960+s*760,-60],[960+s*330+w,1080],[960-s*60+w,1080]]);F.fill('#ffe9a8');c.restore();}); }
const G='#ffd98a',B='#7fdcff',tk=(a,b)=>E.t>a&&E.t<b?.25+.7*Math.abs(Math.sin(E.t*11))*Math.abs(Math.sin(E.t*3.1+1)):0;
const shots=[
 [0,4.6,(s,u)=>{ const w=F.walk(s,.1,250,1010,640,.62); studio('cheer',()=>F.cam(F.lp(620,1060,F.ease(u)),640,1.25)); vault(1330,560,1);
   const st=Object.assign(F.act(s,[{at:0,mood:'calm',look:[.5,0],turn:.62},{at:1.4,look:[-.6,-.2],turn:.25},{at:2.2,look:[.6,0],turn:.62},{at:w.end-.1,turn:.15,look:[.7,-.2],mood:'focus'},{at:w.end+.5,turn:.55,mood:'smirk',lean:-2}],{seed:1}),{x:w.x,y:1000,s:640,walk:w.walk,phase:w.phase,dir:w.dir,rim:G,light:1}); Y.draw(st); }],
 [4.6,8.4,(s,u)=>{ studio('sit',()=>F.cam(960,540,1.05)); F.blurAll(11,.15); F.cam(960,540,F.lp(1,1.07,F.ease(u)));
   const st=Object.assign(F.act(s,[{at:0,mood:'happy',turn:-.3,look:[-.4,0],pose:F.PP.down},{at:.35,pose:F.PP.open,handA:'open',handB:'open',lean:1.5,turn:.35,look:[.4,0]},{at:1.45,pose:F.PP.hands,handA:'relax',handB:'relax',mood:'smug',lean:-1,turn:-.45,look:[-.7,0]},{at:2.4,pose:[F.PP.down[0],[28,-112]],handB:'point',lean:3.5,mood:'cold',tilt:-4}],{seed:2}),{x:940,y:2050,s:1760,rim:G,light:-1,talk:tk(.2,3.2)}); st.nod=st.talk*.8; HO.draw(st); }],
 [8.4,11.4,(s,u)=>{ studio('sit',()=>F.cam(960,540,1.05)); F.blurAll(12,.25); F.cam(960,540,F.lp(1,1.12,F.ease(u))); const b={x:900,y:2250,s:2050}; const tp=Y.spot(b,'temple',1), R=Y.reach(b,1,tp[0]+10,tp[1]+6);
   const st=Object.assign(F.act(s,[{at:0,mood:'calm',turn:-.35,look:[-.6,0],pose:F.PP.down,glint:0},{at:.5,look:[.6,-.3],turn:.3,mood:'focus'},{at:.85,pose:[F.PP.down[0],R],contact:true},{at:1.35,glint:1,look:[0,0],turn:0,tilt:3},{at:2.15,mood:'smirk',look:[.8,0],turn:.4}],{seed:1}),b,{rim:B,light:1,handB:s>.8?'point':'relax'}); Y.draw(st); F.speedLines(F.ss(1.3,1.6,s)*(1-F.ss(1.9,2.4,s))*.8,960,400,'#8fe9ff'); }],
 [11.4,15,(s,u)=>{ studio(s>.55?'shock':'sit',()=>F.cam(960,600,F.lp(1.12,1.2,F.ease(u)))); vault(960,500,.8);
   Y.draw(Object.assign(F.act(s,[{at:0,mood:'smirk',turn:.5,look:[.8,0],pose:F.PP.down},{at:.4,pose:F.PP.point,handB:'point',lean:3,mood:'focus',turn:.7}],{seed:1}),{x:520,y:960,s:640,rim:B,light:1}));
   const w=F.walk(s,1.5,1390,1560,760,.5); HO.draw(Object.assign(F.act(s,[{at:0,mood:'smug',turn:-.6,look:[-.8,0],pose:F.PP.cross},{at:.62,mood:'shock',pose:F.PP.shrug,handA:'open',handB:'open',lean:5,turn:-.5},{at:1.5,mood:'scared',pose:F.PP.hands,handA:'relax',handB:'relax',lean:1,look:[-.5,.2]},{at:2.5,look:[.8,0],turn:.6}],{seed:2}),{x:s<1.5?1390:w.x,y:965,s:720,walk:w.walk,phase:w.phase,dir:1,rim:G,light:-1})); }]];
const all=()=>{const t=E.t,q=shots.find(x=>t<x[1])||shots[3];q[2](t-q[0],F.cl((t-q[0])/(q[1]-q[0]),0,1));F.vignette(.28);};

function bg(){ E.t=2; studio('shock'); F.blurAll(9,.45); F.cam(960,540,1); }
const TH={
 a(){ bg(); c.fillStyle=F.rg(470,560,80,820,[[0,'rgba(70,205,255,.95)'],[.5,'rgba(30,110,220,.5)'],[1,'rgba(0,0,0,0)']]);c.fillRect(0,0,1920,1080); c.fillStyle=F.rg(1460,560,60,760,[[0,'rgba(255,70,60,.8)'],[.6,'rgba(190,20,50,.35)'],[1,'rgba(0,0,0,0)']]);c.fillRect(0,0,1920,1080);
  c.save(); c.globalAlpha=.95; vault(1010,760,.98); c.restore();
  HO.draw({x:1570,y:3600,s:3000,mood:'shock',turn:-.55,look:[-.9,0],light:-1,rim:'#ff9a7a',pose:F.PP.down}); Y.draw({x:440,y:3830,s:3350,mood:'smirk',turn:.5,look:[.8,-.05],glint:1,light:1,rim:'#8ff0ff',pose:F.PP.down}); F.cam(960,540,1);
  c.fillStyle=F.lg(0,0,0,360,[[0,'rgba(5,4,16,.75)'],[1,'rgba(5,4,16,0)']]);c.fillRect(0,0,1920,360); F.iqTitle(960,318,345,{align:'center'}); },
 b(){ bg(); c.fillStyle=F.rg(1340,640,80,900,[[0,'rgba(70,205,255,.8)'],[.55,'rgba(30,90,210,.4)'],[1,'rgba(0,0,0,0)']]);c.fillRect(0,0,1920,1080); vault(1440,700,1.25);
  Y.draw({x:560,y:3900,s:3500,mood:'smirk',turn:.6,look:[.9,0],glint:1,light:1,rim:'#8ff0ff',pose:F.PP.down}); F.cam(960,540,1); F.iqTitle(850,290,280,{}); }};
return {flat:true,setup,thumbnail:()=>TH['a'](),beats:[[all]],cuts:[[]]};})();
