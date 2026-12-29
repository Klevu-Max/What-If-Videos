/* ================= LINK to engine/ (always last of the library) =================
   shot(fn)      makes a drawing fn(s, t, u, d) usable in SCENE.beats: s = seconds since the cut, t = video time, u = 0..1 through the shot, d = its length.
   mouthOf(who, t)  0..1 mouth opening while that cast name ("N", "KID", ...) is speaking.
   picture(fn, s, t)  the same drawing for SCENE.thumbnail. */
const wipe=()=>{IQ=0;[X,la,lb,lc].forEach(c=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.shadowColor='transparent';c.shadowBlur=0;c.setLineDash([]);});BG=null;GP=null;X.textAlign='center';X.fillStyle='#000';X.fillRect(0,0,1920,1080);};
const picture=(fn,s=0,t=0,u=0,d=1)=>{direct((s,t)=>fn(s,t,u,d),s,t,wipe);X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.filter='none';film(t);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.filter='none';const c=window.F.c;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.shadowBlur=0;c.drawImage(cv,0,0);};
let FOCUS=960;const shot=(fn,focus)=>(e,u,s,d)=>{FOCUS=typeof focus==="function"?focus(s):focus??960;picture(fn,s,e.t,u,d);};
const mouthOf=(who,t)=>window.F.speech?cl(window.F.speech(who,t).talk||0)*.6:0;
frame=ENGINE_FRAME;cutTimes=ENGINE_CUTS;init=ENGINE_INIT; // the library draws test frames by itself; the real video uses the engine's own frame and cut list
/* on(place, t, hide)  an old place as a background with the camera you already set; hide = S => S === KID leaves people out (no hide: leaves everybody out).
   via(place, t)       an old place with its people, seen by your own camera.   blackout(0..1)  fade. */
const on=(fn,t,hide,s=1)=>{const c0=cam,k=C;BG=hide||(()=>1);cam=()=>{C=k;};try{fn(s,t);}finally{BG=null;cam=c0;C=k;}};
const via=(fn,t,s=1)=>{const c0=cam,k=C;cam=()=>{C=k;};try{fn(s,t);}finally{cam=c0;C=k;}};
const blackout=(e,col='0,0,0')=>{if(e>0){X.fillStyle=`rgba(${col},${cl(e)})`;X.fillRect(0,0,1920,1080);}};
/* ---- VERTICAL SHORTS: the picture fills most of the phone screen (1080 x 1080 cut out of the 1920 x 1080 drawing, big captions) ----
   shot(fn, focus)  focus = which x (0..1920) of the wide drawing the Short shows in its middle, a number or s => number (follow a runner); default 960.
                    'wide' = the whole width, smaller (two people far apart, a map). It changes nothing in the 16:9 video. */
if(!(window.TL&&TL.landscape)&&window.F){
 const tiny=document.createElement('canvas');tiny.width=96;tiny.height=54;const tq=tiny.getContext('2d'),Y0=400,PHs=1080;
 const fit=(g,s,w,z,f)=>{g.font=`${f==='Anton'?'':'900 '}${z}px ${f}`;const m=g.measureText(s).width;if(m>w)g.font=`${f==='Anton'?'':'900 '}${Math.floor(z*w/m)}px ${f}`;};
 const wrap=(g,s,w)=>{const o=[];let c='';s.split(' ').forEach(x=>{const n=c?c+' '+x:x;if(g.measureText(n).width>w&&c){o.push(c);c=x;}else c=n;});o.push(c);return o;};
 const capt=(g,t)=>{let q=null;for(const b of TL.beats){const W=b.words||[];for(let i=0;i<W.length&&t>=W[i][1]-.03;i++)q=[b,i];}if(!q)return;const[b,i]=q,W=b.words,sp=b.spk||[],who=j=>sp[j]||'N';if(t>W[i][2]+.6)return;
  let a=0,n=0;const G=[];for(let j=0;j<W.length;j++){const len=W.slice(a,j).reduce((v,x)=>v+x[0].length+1,0)+W[j][0].length;if(j>a&&(who(j)!==who(a)||j-a>=3||len>17||(b.ends&&b.ends[j-1]))){G.push([a,j]);a=j;}}G.push([a,W.length]);const[p,e]=G.find(x=>i>=x[0]&&i<x[1]);
  g.save();g.textBaseline='middle';g.textAlign='left';g.lineJoin='round';const ws=W.slice(p,e).map(x=>x[0]);let z=92,sum;do{g.font=`900 ${z}px Mont`;sum=ws.reduce((v,x)=>v+g.measureText(x).width,0)+(ws.length-1)*z*.28;z-=4;}while(sum>960&&z>50);z+=4;let x=540-sum/2;const y=Y0+PHs-120;
  ws.forEach((w,k)=>{const j=p+k,on1=t>=W[j][1]-.02&&t<=W[j][2]+.08;g.lineWidth=20;g.strokeStyle='#000';g.strokeText(w,x,y);g.fillStyle=on1?'#FFD21F':'#fff';g.fillText(w,x,y);x+=g.measureText(w).width+z*.28;});
  const cs=(TL.cast||{})[who(p)];if(cs&&who(p)!=='N'){g.font='900 34px Mont';const m=g.measureText(cs.name).width;g.fillStyle=cs.color||'#FFD21F';g.beginPath();g.roundRect(540-m/2-24,y-122,m+48,54,27);g.fill();g.fillStyle='#16121a';g.textAlign='center';g.fillText(cs.name,540,y-94);}g.restore();};
 window.F.compose=(sh,t,oc,g)=>{const src=window.F.cv;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.shadowBlur=0;g.filter='none';tq.drawImage(src,0,0,96,54);g.save();g.filter='blur(14px) brightness(.5) saturate(1.15)';g.drawImage(tiny,30,0,36,54,-60,-60,1200,2040);g.restore();
  const z=1+.03*Math.exp(-sh.s*10);g.save();g.beginPath();g.rect(0,Y0,1080,PHs);g.clip();if(FOCUS==='wide')g.drawImage(src,540-540*z,Y0+540-304*z,1080*z,608*z);else{const x=Math.max(540,Math.min(1380,FOCUS));g.drawImage(src,x-540,0,1080,1080,540-540*z,Y0+540-540*z,1080*z,1080*z);}g.restore();
  g.save();g.textAlign='center';g.textBaseline='middle';if(TL.title){g.font='900 58px Mont';const L=wrap(g,TL.title,900),h=70*L.length+44,y=Y0-30-h;g.fillStyle='#fff';g.beginPath();g.roundRect(60,y,960,h,28);g.fill();g.fillStyle='#121212';L.forEach((l,i)=>g.fillText(l,540,y+22+35+i*70));}
  if(TL.part){fit(g,TL.part,860,76,'Mont');g.lineJoin='round';g.lineWidth=16;g.strokeStyle='#0b0b0b';g.strokeText(TL.part,540,Y0+PHs+62);g.fillStyle='#4CF05A';g.fillText(TL.part,540,Y0+PHs+62);}g.restore();
  capt(g,t);const e=cl((t-(TL.T-.25))/.25);if(e){g.fillStyle=`rgba(0,0,0,${e})`;g.fillRect(0,0,1080,1920);}return oc;};
}
