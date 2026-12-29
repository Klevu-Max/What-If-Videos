/* DEMO: how a story uses the library. Two beats, one new person, his ability (on, seeing, off) and a scene that runs into the next one. */
// a new person = a plain object: colours, hair, shoes, build, and extra clothes in body(c,g,h,fx) (h = shoulder height, below 0 is up)
const PILOT={top:'#22345e',leg:'#1b2338',hair:'bald',shoe:dress,w:1.12,capx:1,body:(c,g,h,fx)=>{c.fillStyle='#f4f1ff';c.beginPath();c.moveTo(-6+fx,h-3);c.lineTo(6+fx,h-3);c.lineTo(fx,h+22);c.closePath();c.fill();ln(c,[fx,h+2,fx,h+24],'#0b1020',3.4);[0,1,2].forEach(i=>el(c,9+fx*.5,h+20+i*10,1.7,1.7,'#e8bd55'));}};
function s1(s,t,u){cam(K(s,[0,-30],[4,20]),126,K(s,[0,-240],[4,-160]),570,1250);town(t);rain(t);kid(-60,250,{...idle(s),turn:.4,eye:[.5,0],lid:blink(t),brow:.6,ba:.5,L:[-27,-74],R:[24,-74]});vig(.6);}
function s2(s,t){cam(0,155,-70,560,1150);soft(9,()=>{cam(-40,130,-300,600,1200);town(t);});cam(0,155,-70,560,1150);put(KID,-18,16,{...idle(s),turn:.2,ba:.4,lid:blink(t),mouth:mouthOf('KID',t),L:[-27,-74],R:[27,-131],hold:front(hp(1,'150,230,255',15,27))},NIGHT);vig(.6);}
function s3(s,t){const x=-260+s*RS*1.5;cam(x+40,120,-40,570,1250);town(t);put(KID,x,220,{...runP(s*1.5,1),s:t,eye:[.6,0],mouth:.3,brow:1},NIGHT);vig(.6);}
function s4(s,t){cam(0,126,-150,560,1250);soft(6,()=>{cam(0,130,-300,600,1200);voss(s,t);});cam(0,126,-150,560,1250);put(PILOT,-52,60,{...idle(s),turn:.35,mouth:mouthOf('PILOT',t),lid:blink(t),L:[-27,-74],R:[26,-74]},LT);put(ROSA,56,60,{...idle(s,2),turn:-.4,smile:.7,lid:blink(t+1),L:[-26,-74],R:[26,-98],hold:cards([1,0,1])},LT);vig(.6);}
// his ability: ON, what he sees while everybody stands still, OFF. Then one scene that runs into the next.
const back=(s,t)=>town(1);
function q1(s,t){iqOn(back,s,t,{x:-40,z:220});}
function q2(s,t){IQ=1;cam(K(s,[0,-10],[2.5,20]),128,-140,590,1200);town(1);const P={...idle(1),turn:-.5,eye:[-.8,0],L:[-24,-71],R:[24,-71]};put(PILOT,110,240,P,NIGHT);dim(1);put(PILOT,110,240,P,FZ);dust(t);iqKid(-110+s*18,230,t,{...stride((s*18)/52,1,13,8)});const w=pj(134,72,240);trace(EYEP[1],w,(s-.3)/.4,'95,242,255',5,60);if(s>.6)node(w,60,cl((s-.6)*5),s);tag('NO WATCH',w[0]+80,w[1]-40,80,(s-.7)/.4);vig(.6,'0,6,14');}
function q3(s,t){iqOff(back,s,t,{x:-40,z:220});}
SCENE={flat:true,setup(){},beats:[[shot(s1),shot(s2),shot(q1),shot(q2),shot(q3)],[shot(carry(s3,s4,"pass",.6,1.6),s=>s<1.9?1000+s*60:960)]],thumbnail(){picture(s2,1,1);window.F.iqTitle(1010,560,200,{a:'MIDNIGHT',b:'',ca:'#ffd83d',glow:'#ff9d00'});}};
