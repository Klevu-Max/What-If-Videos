/* ================= FLOW: one scene runs into the next (no hard jumps in place or time) =================
   carry(A,B,'pass')   use INSIDE shot(): shot(carry(a,b,'pass',.5,2.4))  = a plays, and at 2.4 s the picture runs into b within .5 s, as one shot.
     'pass'   a dark shape (a coat, a pillar, a van) goes past close to the camera and the next place is behind it
     'whip'   the camera swings round and stops in the next place
     'into'   the camera goes into something in the middle (a phone, a window, an eye) and comes out in the next place
     'melt'   the same place, later: light and weather change while the camera keeps moving. The ONLY way to show that time passes. */
const FB=mk(),fb=FB.getContext('2d');
const carry=(A,B,kind='pass',len=.6,at=2)=>(s,t,u,d)=>{const q=(s-at)/len;if(DRY||q<=0||q>=1){const a=q<.5;return a?A(s,t,u,d):B(Math.max(0,s-at),t,u,d);}
 const flat=()=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.filter='none';X.globalCompositeOperation='source-over';},b=Math.max(0,s-at),e=ss(q);
 if(kind==='pass'){(q<.5?A:B)(q<.5?s:b,t,u,d);flat();const x=mix(-1500,2100,q);X.save();X.fillStyle=lg(X,x-240,0,x+1560,0,'rgba(4,5,12,0)',[.14,'#05060d'],[.5,'#0a0c18'],[.86,'#05060d'],[1,'rgba(4,5,12,0)']);X.fillRect(x-240,0,1800,1080);X.restore();return;}
 A(s,t,u,d);flat();fb.setTransform(1,0,0,1,0,0);fb.globalAlpha=1;fb.drawImage(cv,0,0);X.fillStyle='#000';X.fillRect(0,0,1920,1080);B(b,t,u,d);flat();
 if(kind==='melt'){X.globalAlpha=1-e;X.drawImage(FB,0,0);X.globalAlpha=1;return;}
 if(kind==='whip'){lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.filter='none';lc.drawImage(cv,0,0);const v=Math.sin(q*3.14),x=-e*1920;X.fillStyle='#000';X.fillRect(0,0,1920,1080);for(let i=0;i<8;i++){X.globalAlpha=1/(i+1);const o=(i/7-.5)*360*v;X.drawImage(FB,x+o,0);X.drawImage(LC,x+o+1920,0);if(x+o>0)X.drawImage(FB,x+o-1920,0);}X.globalAlpha=1;return;}
 const z=1+e*e*7;X.globalAlpha=cl((1-q)*2.2);X.drawImage(FB,960-960*z,540-540*z,1920*z,1080*z);X.globalAlpha=1;};
