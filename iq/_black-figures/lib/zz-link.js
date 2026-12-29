/* ================= LINK to engine/ (always last of the library) =================
   shot(fn)      makes a drawing fn(s, t, u, d) usable in SCENE.beats: s = seconds since the cut, t = video time, u = 0..1 through the shot, d = its length.
   mouthOf(who, t)  0..1 mouth opening while that cast name ("N", "KID", ...) is speaking.
   picture(fn, s, t)  the same drawing for SCENE.thumbnail. */
const wipe=()=>{[X,la,lb,lc].forEach(c=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.shadowColor='transparent';c.shadowBlur=0;c.setLineDash([]);});BG=null;GP=null;X.textAlign='center';X.fillStyle='#000';X.fillRect(0,0,1920,1080);};
const picture=(fn,s=0,t=0,u=0,d=1)=>{wipe();fn(s,t,u,d);X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.filter='none';const c=window.F.c;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.shadowBlur=0;c.drawImage(cv,0,0);};
const shot=fn=>(e,u,s,d)=>picture(fn,s,e.t,u,d);
const mouthOf=(who,t)=>window.F.speech?cl(window.F.speech(who,t).talk||0)*.6:0;
frame=ENGINE_FRAME;cutTimes=ENGINE_CUTS;init=ENGINE_INIT; // the library draws test frames by itself; the real video uses the engine's own frame and cut list
/* on(place, t, hide)  an old place as a background with the camera you already set; hide = S => S === KID leaves people out (no hide: leaves everybody out).
   via(place, t)       an old place with its people, seen by your own camera.   blackout(0..1)  fade. */
const on=(fn,t,hide,s=1)=>{const c0=cam,k=C;BG=hide||(()=>1);cam=()=>{C=k;};try{fn(s,t);}finally{BG=null;cam=c0;C=k;}};
const via=(fn,t,s=1)=>{const c0=cam,k=C;cam=()=>{C=k;};try{fn(s,t);}finally{cam=c0;C=k;}};
const blackout=(e,col='0,0,0')=>{if(e>0){X.fillStyle=`rgba(${col},${cl(e)})`;X.fillRect(0,0,1920,1080);}};
