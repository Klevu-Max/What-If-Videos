import json
O={"snap":.42,"pen":.55,"coin":.11,"jolt":.42,"knock":.03,"tap":0,"iq":.13,"tear":.6,"gasp":.5}
L=[]
def X(f,b,w,at=0,g=.4,n=0):
    d={"file":f"sfx/{f}.mp3","beat":b,"at":round(at-O.get(f,0),3),"gain":g}
    if w: d["word"]=w
    if n: d["nth"]=n
    L.append(d)
for i in range(5): X("snap",0,"Five",.07+.27*i,.5)
X("jolt",0,"Five",1.2,.45)
for b,w,at in [(2,"stops",-.4),(3,"drops",.0),(5,"signed",.75),(7,"kid",.75),(9,"names",.9),(9,"names",1.4)]: X("jolt",b,w,at,.5)
X("snap",3,"car",.0,.6);X("snap",5,"signed",.72,.6);X("snap",7,"kid",.72,.6);X("snap",9,"names",.87,.6);X("snap",9,"names",1.37,.6)
for b,w,at in [(3,"Six",-.35),(5,"Brakes",-.3),(7,"Good",-.3),(7,"Three",-.3),(10,"Last",-.3)]: X("pen",b,w,at,.6)
X("pen",2,"clicks",.05,.6);X("pen",6,"clicking",-.05,.5);X("pen",6,"clicking",.6,.5);X("pen",12,"clicks",.03,.6);X("pen",12,"clicks",.02,.6,1);X("pen",12,"clicks",.37,.6,1)
X("coin",3,"It",.14,.6);X("coin",18,"Yours",.14,.6);X("coin",1,"you",.0,.15)
X("scrape",3,"One",.2,.25,1)
for b,w,n in [(0,"And",0),(1,"new",0),(2,"And",0),(3,"Infinite",0),(4,"just",0),(5,"cable",0),(6,"Infinite",0),(6,"Nobody",0),(8,"Infinite",0),(9,"But",0),(10,"infinite",0),(10,"eight",1),(11,"So",0),(12,"again",0),(14,"falls",0),(15,"Infinite",0),(18,"box",0),(18,"Go",0),(21,"Infinite",0),(21,"tape",0),(22,"Infinite",0)]: X("iq",b,w,.05,.3,n if not(b==10 and w=="eight") else 1)
X("beep",4,"alarm",.2,.3);X("beep",4,"alarm",.4,.3);X("beep",5,"alarm",.2,.3);X("beep",5,"alarm",.4,.3);X("beep",5,"alarm",.6,.3)
X("beep",10,"seconds",.0,.3);X("beep",11,"seconds",.0,.3)
for i in range(3): X("beep",14,"Zero",-.9+.4*i,.28)
X("buzz",14,"Zero",.05,.22)
X("knock",5,"cut",.25,.6);X("tap",5,"fell",.1,.6)
X("knock",10,"read",.0,.45);X("knock",10,"it",.2,.45,1);X("knock",10,"let",.0,.45)
X("gasp",5,"fell",.4,.22);X("gasp",7,"kid",.5,.35)
X("tear",10,"took",.2,.35);X("tear",13,"out",.0,.4);X("tear",16,"peel",.3,.45)
X("tap",16,"time",.0,.6);X("doors",16,"time",.25,.6)
X("tap",19,"locked",.6,.4)
X("footsteps",1,"Keller",-.1,.35);X("footsteps",1,"Last",-.2,.35);X("footsteps",4,"Get",-.1,.35);X("footsteps",15,"He",0,.4);X("footsteps",19,"Ines",0,.3);X("footsteps",22,"So",.2,.35);X("footsteps",8,"had",-.1,.35)
X("hum",2,None,-.2,.12)
json.dump(L,open('sfx.json','w'),indent=0)
