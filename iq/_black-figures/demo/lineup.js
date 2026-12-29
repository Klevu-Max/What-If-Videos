/* LINE-UP: one close look at every person. Add each new person here and look at the pictures before using them. */
const bgL=()=>{X.fillStyle=lg(X,0,0,0,1080,'#31456f','#1a2747','#0c1428');X.fillRect(0,0,1920,1080);X.fillStyle=rg(X,960,420,900,'rgba(150,190,255,.28)','rgba(150,190,255,0)');X.fillRect(0,0,1920,1080);};
const two=(A,B,oa={},ob={})=>()=>{bgL();C={x:0,y:102,z:-240,f:1150,h:560};put(A,-68,0,{s:1,turn:.25,L:[-27,-74],R:[27,-74],...oa},NIGHT);put(B,68,0,{s:1.4,turn:-.25,L:[-27,-74],R:[27,-74],...ob},NIGHT);};
const PAIRS=[two(KID,HOOD,{},{mouth:.5,ba:.6}),two(SIS,ROSA,{smile:.7},{mouth:.4}),two(CRANE,GUARD,{smile:.4,smirk:1}),two(COP,SARGE,{ba:-.7},{ba:-.5}),two(BOY,LADY,{hold:cone,R:[24,-96]},{ba:.6,mouth:.4}),two(VENDOR,WORKER,{hold:hotdog,R:[25,-98]}),two(RICH[0],RICH[2]),two(TIGER,BIKER,{hold:cards([1,0,1]),R:[26,-100]}),two(FANS[0],RICH[1]),two(DET,MAID),two(DOC,BRO)];
SCENE={flat:true,setup(){},beats:[PAIRS.map(shot)]};
