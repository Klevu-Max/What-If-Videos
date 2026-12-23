// planted-foot check: world x of each foot while it is on the ground must not move
global.window={F:{}};const F=window.F;F.c={};F.cl=(v,a,b)=>Math.min(Math.max(v,a),b);F.lp=(a,b,u)=>a+(b-a)*u;F.ss=(a,b,x)=>{const u=F.cl((x-a)/(b-a),0,1);return u*u*(3-2*u)};
require('./people.js');let worst=0,A=.185,H=640;let last=[null,null];
for(let i=0;i<200;i++){const t=i/30,w=F.walk(t,.1,250,1010,H,.62);[0,1].forEach(k=>{const u=((((w.phase)/(2*Math.PI)+(k?0:.5))%1)+1)%1;if(u<.56&&w.walk>=1){const x=w.x+A*(1-2*u/.56)*H;if(last[k]!=null)worst=Math.max(worst,Math.abs(x-last[k]));last[k]=x}else last[k]=null})}
console.log('max planted-foot movement per frame (px):',worst.toFixed(3));
let m=0,p=null;const ks=[{at:0,pose:F.PP.down,turn:0},{at:.5,pose:F.PP.open,turn:.6},{at:1.2,pose:F.PP.cross,turn:-.6},{at:1.4,pose:F.PP.point}];for(let i=0;i<120;i++){const a=F.act(i/30,ks);const v=[a.turn*60,...a.pose.flat()];if(p)m=Math.max(m,...v.map((x,j)=>Math.abs(x-p[j])));p=v}console.log('fastest joint change per frame (deg):',m.toFixed(1));
