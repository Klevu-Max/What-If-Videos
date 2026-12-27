def X(f,b,w=None,at=0,g=.4,n=0):
    d={"file":f"sfx/{f}.mp3","beat":b,"at":at,"gain":g}
    if w: d["word"]=w
    if n: d["nth"]=n
    return d
SFX=[X("iq",0,None,.5,.3),X("iq",2,"infinite",.1,.3),X("iq",4,"plays",0,.28),X("iq",5,"register",-.1,.28),X("iq",6,"And",0,.28),X("iq",7,"grandfather",.2,.28),X("iq",7,"Infinite",-.2,.3),X("iq",8,"cat",.4,.28),X("iq",9,"It's",0,.28),X("iq",9,"Seven",0,.28),
X("iq",10,"infinite",0,.25),X("iq",11,"told",0,.25),X("iq",11,"He's",-.3,.3),X("iq",12,"code",-.2,.28),X("iq",14,"Infinite",0,.3),X("iq",18,"infinite",0,.3),X("iq",20,"Infinite",0,.32),X("iq",22,"Infinite",0,.3),
X("plate",6,"plate",.35,.95),X("gasp",6,"people",-.3,.3),X("hum",15,"hums",.1,.17),X("car",14,"headlights",-.7,.5),X("creak",12,"opens",-.25,.35),X("creak",8,"no",-.1,.25),
X("pen",4,"Grandpa",.1,.25),X("pen",11,"draws",.1,.28),X("pen",21,"note",.1,.25),X("pen",20,"escape",-.6,.18),X("tear",16,"envelope",.1,.35),X("buzzphone",12,"Mom's",.2,.3),
X("beep",12,"backwards",0.11,.3),X("beep",12,"backwards",0.39,.3),X("beep",12,"backwards",0.67,.3),X("beep",12,"backwards",0.95,.3),X("tap",9,"gate",-.1,.4),X("tap",9,"gate",.25,.4),X("tap",4,"beats",.5,.35),
X("birds",1,None,.1,.16),X("birds",2,None,.2,.16),X("birds",3,"Mara",.0,.13),X("birds",22,None,.0,.16),X("birds",23,None,.0,.14),X("birds",17,"German",.0,.13),X("birds",8,None,0,.12),
X("footsteps",1,"already",-1.2,.2),X("footsteps",2,"Grandpa",.0,.2),X("footsteps",3,None,-.1,.35),X("footsteps",5,None,0,.25),X("footsteps",8,"walk",-.3,.3),X("footsteps",12,"sun's",-.1,.35),X("footsteps",13,"Ten",-.1,.35),X("footsteps",15,None,-.1,.3)]
