from lib import *
RED,GREEN,GOLD,CREAM='#b3201b','#2c5a41','#c99a3f','#efe3c8'
C=dict(red=RED,green=GREEN,gold=GOLD,cream=CREAM)
def brass(): return mat('brass','#c08a34',.28,metal=.95)
def cloth(c,s=.5): return mat('cl'+c,c,.9,bump=.5,bscale=60,var=.15,vscale=8,sheen=s)
def wool(c='#f3ecdc'): return mat('wool',c,.95,bump=1,bscale=22,sheen=.4)
def fluff(a,b,r,m,n=26,j=.35,ry=None):
    a,b=V(a),V(b); R=random.Random(5)
    for i in range(n): p=a.lerp(b,i/(n-1)); ball(p+V((R.uniform(-j,j)*r*.4,R.uniform(-1,.2)*r*.6,R.uniform(-j,j)*r)),r*R.uniform(.75,1.05),m,rough=.25,seed=i,sub=3)
def bauble(k):
    c,st=[('red',0),('gold',1),('green',2),('cream',3)][k]; m=mat('b',C[c],.16,metal=.35 if c!='cream' else 0,spec=.8); w=mat('w','#f4ead2' if c!='cream' else RED,.5); g=brass()
    ball((0,0,0),1,m,sub=5)
    def ring(z,r,mm): torus((0,0,z),math.sqrt(1-z*z)+.002,r,mm)
    if st in(0,2): ring(.34,.03,g); ring(-.34,.03,g)
    for i in range(14):
        a=i/14*6.283
        if st in (0,): ball((math.cos(a)*1.0,math.sin(a)*1.0,0),.085,w,sub=3)
        if st==2:
            for z,s in((.12,1),(-.12,1)): ball((math.cos(a+(z>0)*.22)*.99,math.sin(a+(z>0)*.22)*.99,z),.06,w,sub=3)
    if st in(1,3):
        for z in(.42,.0,-.42): ring(z,.055,w)
    lathe([(0,.93),(.24,.93),(.25,1.0),(.22,1.17),(.0,1.19)],g); torus((0,0,1.32),.13,.03,g,rot=(90,0,0))
    shoot(P('bauble-%d'%(k+1)),S(200),S(280),0,.42,2.18,N,4)
def bow(at,s,m,face=0):
    if face:
        before=set(bpy.data.objects); bow((0,0,0),s,m); e=add(bpy.data.objects.new('e',None))
        for o in [o for o in bpy.data.objects if o not in before and o is not e]: o.parent=e
        e.location=at; e.rotation_euler=(math.radians(face),0,0); return
    at=V(at)
    for sg in(-1,1):
        pts=[V((0,0,0)),V((sg*.32,-.05,.34)),V((sg*.85,0,.50)),V((sg*.92,.02,.16)),V((sg*.45,.0,.0)),V((0,0,0))]
        strip([at+p*s for p in pts],.34*s,m)
        strip([at+V(p)*s for p in((0,-.05,0),(sg*.3,-.2,.05),(sg*.62,-.38,-.10))],.24*s,m)
    ball(at+V((0,-.06*s,.05*s)),.13*s,m,sc=(1.2,1,.9))
def strip(pts,w,m):
    # flat ribbon, its width along y
    vs=[];fs=[];n=24; L=len(pts)-1; f=lambda t:cat(pts,t*L)
    for i in range(n+1): p=f(i/n); vs+= [p+V((0,-w/2,0)),p+V((0,w/2,0))]
    fs=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)]; o=add(meshobj('r',vs,fs,m,True)); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.02
def cat(p,t):
    i=min(int(t),len(p)-2); u=t-i; a=p[max(0,i-1)];b=p[i];c=p[i+1];d=p[min(len(p)-1,i+2)]
    return .5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)
def giftat(at,s,a,b,rot=18,h=1.0):
    e=bpy.data.objects.new('e',None); add(e); before=set(bpy.data.objects)
    m=mat('p'+a,C[a],.55,bump=.08,bscale=5); r=mat('r'+b,C[b],.35,spec=.6)
    box((0,0,h*.42),(1.5,1.5,h*.84),m,.03); box((0,0,h*.88),(1.6,1.6,h*.2),m,.03)
    for d in((.26,1.53),(1.53,.26)): box((0,0,h*.42),(d[0],d[1],h*.85),r,.004)
    for d in((.26,1.64),(1.64,.26)): box((0,0,h*.885),(d[0],d[1],h*.225),r,.004)
    bow((0,0,h*.99),.78,r)
    kids=[o for o in bpy.data.objects if o not in before and o is not e]
    for o in kids: o.parent=e
    e.location=at; e.scale=(s,s,s); e.rotation_euler=(0,0,math.radians(rot)); return e
def gift(k):
    a,b=[('red','cream'),('green','gold'),('cream','red'),('gold','red')][k]; giftat((0,0,0),1,a,b,24); shoot(P('gift-%d'%(k+1)),S(240),S(248),0,.74,2.32,N,14)
LEG=[((0,0,1.9),.40),((0,0,1.55),.40),((0,0,1.2),.39),((0,0,.85),.38),((0,0,.5),.38),((.04,0,.2),.40),((.16,-.02,.0),.42),((.42,-.04,-.10),.37),((.68,-.05,-.14),.34),((.88,-.05,-.13),.30)]
def sockat(at,s,a,b,rot=0):
    before=set(bpy.data.objects); e=add(bpy.data.objects.new('e',None)); m=mat('k'+a,C[a],.95,bump=1,bscale=26,var=.12,vscale=12,sheen=.5); n=mat('k2'+b,C[b],.95,bump=1,bscale=26,sheen=.5); w=wool()
    meta([(V(c),r) for c,r in LEG],m,.045)
    ball((.90,-.05,-.13),.335,n,sc=(1,1.0,.98),sub=4); ball((-.06,-.0,.03),.40,n,sc=(.95,1.03,1.0),sub=4)
    for z in(1.02,1.22): torus((0,0,z),.425,.05,n)
    for i in range(16):
        a_=i/16*6.283; ball((math.cos(a_)*.43,math.sin(a_)*.43,1.12),.035,w,sub=2)
    R=random.Random(3)
    for j in range(4):
        for i in range(18): a_=i/18*6.283+j*.2; ball((math.cos(a_)*.42,math.sin(a_)*.42,1.62+j*.15),.17*R.uniform(.85,1.1),w,rough=.3,seed=i+j*20,sub=3)
    torus((-.36,0,2.28),.13,.035,n,rot=(90,0,0))
    for o in [o for o in bpy.data.objects if o not in before and o is not e]: o.parent=e
    e.location=at; e.scale=(s,)*3; e.rotation_euler=(0,math.radians(rot),0); return e
def sock(k):
    a,b=[('red','cream'),('green','red'),('cream','red'),('gold','green')][k]; sockat((0,0,0),1,a,b); shoot(P('sock-%d'%(k+1)),S(240),S(354),.36,.99,1.98,N,3)
def sweet(k):
    if k==0:   # candy cane, stripes wound along a tube
        r=.2; path=lambda t: V((-.45,0,-1.5+2.1*t/.62)) if t<.62 else V((.45*-math.cos((t-.62)/.38*3.5),0,.6+.45*math.sin((t-.62)/.38*3.5)))
        n,k2=160,24; vs=[];fs=[];cols=[]
        for i in range(n+1):
            t=i/n; p=path(t); d=(path(min(1,t+.004))-path(max(0,t-.004))).normalized(); y=V((0,1,0)); x=d.cross(y)
            q=r*(1 if .02<t<.98 else .8)
            for j in range(k2): a=j/k2*6.283; vs.append(p+x*math.cos(a)*q+y*math.sin(a)*q)
        for i in range(n):
            for j in range(k2): fs.append((i*k2+j,i*k2+(j+1)%k2,(i+1)*k2+(j+1)%k2,(i+1)*k2+j)); cols.append(int(((i/n*9+j/k2)%1)<.42))
        o=meshobj('c',vs,fs,mat('w','#f6ecd6',.18,spec=.7),True); o.data.materials.append(mat('r',RED,.18,spec=.7)); o.data.polygons.foreach_set('material_index',cols); add(o); ball(path(0),.17,o.data.materials[0]); ball(path(1),.17,o.data.materials[0]); shoot(P('sweet-1'),S(136),S(272),.0,-.32,1.42,N)
    if k==1:   # gingerbread man
        g=mat('g','#9c5a2a',.85,bump=.5,bscale=18,var=.3,vscale=4); w=mat('i','#f6ecd6',.5); o=meta([((0,0,.75),.42)]+chain((0,0,.3),(0,0,-.2),.34,.36,5)+chain((0,0,.22),(-.72,0,.34),.22,.22,7)+chain((0,0,.22),(.72,0,.34),.22,.22,7)+chain((-.1,0,-.3),(-.42,0,-.95),.26,.25,7)+chain((.1,0,-.3),(.42,0,-.95),.26,.25,7),g,.05); o.scale=(1,.42,1)
        for x in(-.15,.15): ball((x,-.21,.85),.05,mat('e','#1d1512',.4))
        tube([(-.18,-.2,.66),(0,-.21,.57),(.18,-.2,.66)],.026,w)
        for z,c in((.28,RED),(.02,GREEN),(-.22,RED)): ball((0,-.2,z),.065,mat('b'+c+str(z),c,.3))
        for sx in(-1,1):
            tube([(sx*.62,-.12,.50),(sx*.68,-.15,.36),(sx*.62,-.12,.2)],.024,w); tube([(sx*.24,-.12,-.78),(sx*.42,-.15,-.84),(sx*.60,-.12,-.76)],.024,w)
        shoot(P('sweet-2'),S(200),S(236),0,0,2.12,N)
    if k==2:   # wrapped toffee
        m=mat('t',RED,.3,spec=.7,bump=.3,bscale=6); g=mat('gg',CREAM,.35); ball((0,0,0),.55,m,sc=(1.15,.9,.9))
        for z in(-.22,.22): torus((z,0,0),.475,.035,g,rot=(0,90,0))
        for s in(-1,1): 
            vs=[(s*.55,0,0)];n=22
            for i in range(n+1): a=(i/n-.5)*1.7; vs.append((s*(.55+.55*math.cos(a)),.12*(-1)**i,.62*math.sin(a)*1.15))
            add(meshobj('w',vs,[(0,i,i+1) for i in range(1,n+1)],m)); ball((s*.58,0,0),.12,g)
        shoot(P('sweet-3'),S(236),S(140),0,0,2.4,N)
    if k==3:   # orange with a leaf
        ball((0,0,0),.9,mat('o','#cf6a1c',.45,bump=.35,bscale=30,var=.12),sc=(1,1,.94),sub=5); ball((0,-.12,.83),.1,mat('st','#4e5a2a',.8),sc=(1,1,.6)); l=mat('lf','#35603a',.5,var=.2)
        ball((.34,-.15,.98),.36,l,sc=(1,.5,.18),rot=(0,-20,0)); shoot(P('sweet-4'),S(200),S(210),.03,.1,2.0,N,8)
def snowman(part):
    k=mat('coal','#1b1a19',.6,bump=.6,bscale=12)
    if part=='head':   # unit = head radius, picture is 4 x 4 units, head in the middle
        felt=mat('hat','#26231f',.85,bump=.25,bscale=40,sheen=.5); band=cloth(RED)
        lathe([(0,1.98),(.60,1.98),(.665,1.93),(.60,1.2),(.58,.80),(1.02,.76),(1.06,.71),(1.0,.67),(0,.67)],felt,rot=(-6,9,0)); lathe([(.60,.84),(.645,.86),(.655,1.10),(.62,1.12)],band,rot=(-6,9,0))
        for x in(-.32,.32): ball((x,-.93,.2),.115,k,rough=.2,seed=x)
        n=lathe([(.17,0),(.15,.2),(.10,.55),(.04,.86),(0,.92)],mat('c','#cf5f1c',.7,bump=.5,bscale=9),(.05,-.95,-.06),rot=(62,0,24))
        for i in range(6): a=-.62+i*.25; ball((math.sin(a)*.52,-.9,-.2-math.cos(a)*.24),.058,k,rough=.2,seed=i)
        ball((.62,-.42,.98),.1,mat('be',RED,.25)); ball((.74,-.40,.88),.1,mat('be',RED,.25)); l=mat('hl','#2c5a3c',.4)
        for a in(20,150): ball((.66+.22*math.cos(math.radians(a)),-.40,1.0+.14*math.sin(math.radians(a))),.2,l,sc=(1,.4,.45),rot=(0,-a,0))
        shoot(P('snow-head'),S(400),S(400),0,0,5,N,0)
    if part=='scarf':  # neck at the middle, 4 x 4 units
        s=mat('sc',RED,.95,bump=1,bscale=18,var=.15,vscale=10,sheen=.6); w=mat('s2',CREAM,.95,bump=1,bscale=18,sheen=.6)
        torus((0,-.1,0),.80,.21,s,rot=(-10,0,0),sc=(1,1,.95)); torus((0,-.12,.02),.835,.205,w,rot=(-10,0,0),sc=(1,1,.3))
        ball((.42,-.98,-.05),.25,s,sc=(1,.8,1))
        for x,l,r in((.36,1.2,-6),(.66,.95,16)):
            box((x+math.sin(math.radians(-r))*-l*.5,-1.0,-.1-l*.5),(.36,.13,l),s,.05,rot=(0,-r,0))
            for q in(.55,.78): box((x+math.sin(math.radians(r))*l*q,-1.02,-.1-l*q),(.365,.14,l*.09),w,.02,rot=(0,-r,0))
        shoot(P('snow-scarf'),S(400),S(400),0,0,5,N,0)
    if part=='body':   # radius of the body = 1; 4.4 x 2.2
        b=mat('tw','#5b4030',.95,bump=.8,bscale=12)
        for z in(.42,.05,-.32): ball((0,-math.sqrt(max(0,1-z*z))+.02,z),.085,k,rough=.2,seed=z)
        for s in(-1,1):
            tube([(s*.86,-.1,.3),(s*1.25,-.12,.5),(s*1.55,-.1,.82),(s*1.86,-.1,1.0)],.055,b,[1.2,1,.85,.5]); tube([(s*1.5,-.1,.76),(s*1.62,-.12,1.05)],.035,b,[1,.5]); tube([(s*1.6,-.1,.85),(s*1.93,-.12,.80)],.032,b,[1,.5])
        m=cloth(GREEN)
        shoot(P('snow-body'),S(440),S(220),0,.2,4.4,N,0)
def deer(x,z,ph):
    f=mat('fur','#7d5534',.95,bump=.8,bscale=30,var=.25,vscale=2,sheen=.6); lf=mat('lf','#d9c09a',.95,bump=.6,bscale=30,sheen=.5); h=mat('hoof','#2c211a',.5); an=mat('ant','#b08a58',.7,bump=.5,bscale=12); red=mat('hr',RED,.5); g=brass(); O=V((x,0,z))
    P_=lambda *a: O+V(a)
    e=chain(P_(-.62,0,0),P_(.5,0,.06),.36,.38,8)+chain(P_(.52,0,.12),P_(.98,0,.82),.31,.2,7)+[(P_(1.02,0,.94),.27)]+chain(P_(1.1,0,.92),P_(1.42,-.02,.78),.2,.15,4)
    legs=[(.55,-.16,[(.1,-.42),(.52,-.5),(.80,-.34)]),(.45,.16,[(.12,-.45),(.42,-.72),(.72,-.76)]),(-.62,-.16,[(-.2,-.38),(-.55,-.62),(-.96,-.60)]),(-.55,.16,[(-.02,-.42),(-.36,-.74),(-.72,-.88)])]
    for lx,y,q in legs:
        p0=P_(lx,y,-.12); p1=P_(lx+q[0][0],y,q[0][1]); e+=chain(p0,p1,.23,.13,4)
        tube([p0+V((0,0,-.05)),p1,P_(lx+q[1][0],y,q[1][1]),P_(lx+q[2][0],y,q[2][1])],.085,f,[1.6,1.25,.75,.62]); d=(V((q[2][0]-q[1][0],0,q[2][1]-q[1][1]))).normalized(); ball(P_(lx+q[2][0],y,q[2][1])+d*.03,.085,h,sc=(1.2,1,.9))
    meta(e,f,.06)
    ball(P_(.62,-.02,.02),.36,lf,sc=(.7,.9,1.0),rough=.2); ball(P_(-1.0,0,.2),.15,lf,sc=(1.1,.8,.8),rot=(0,35,0),rough=.3)
    ball(P_(1.56,-.02,.80),.115,mat('nose','#c81f16',.18,spec=.8)); 
    for s in(-1,1):
        ball(P_(1.19,s*.19,1.03),.05,mat('eye','#120d0a',.1,spec=1)); ball(P_(.84,s*.3,1.1),.17,f,sc=(1.1,.4,.5),rot=(0,24,-s*38))
        base=P_(.96,s*.12,1.15); tube([base,base+V((-.12,s*.18,.32)),base+V((-.02,s*.32,.62)),base+V((.18,s*.34,.86))],.042,an,[1.3,1,.8,.4])
        for a,b in(((-.10,s*.16,.28),(.2,s*.2,.46)),((-.05,s*.28,.52),(-.3,s*.36,.74)),((.0,s*.32,.62),(.32,s*.36,.70))): tube([base+V(a),base+(V(a)+V(b))/2+V((0,0,.02)),base+V(b)],.03,an,[1,.8,.4])
    torus(P_(.34,0,.08),.385,.045,red,rot=(0,82,0)); torus(P_(.72,0,.42),.29,.05,red,rot=(0,48,0))
    for a in(-60,-100,-20): ball(P_(.34,0,.08)+V((.02,math.cos(math.radians(a+90))*-.41 if 0 else -.41*math.cos(math.radians(a+60)),.41*math.sin(math.radians(a+60)))),.06,g)
def santa():
    red=cloth(RED); fur=wool(); skin=mat('sk','#e0a180',.6,sss=.3); g=brass(); blk=mat('bl','#1f1a17',.45); wood=mat('sl','#7a1511',.3,spec=.7); beard=wool('#f7f1e4')
    deer(2.75,.55,0); deer(5.35,.85,1)
    # sleigh: a curved shell with two sides
    side=[(-1.55,1.55),(-1.75,1.2),(-1.55,.55),(-1.2,.05),(-.6,-.12),(.5,-.12),(1.05,.1),(1.35,.5),(1.72,.86),(1.95,.70),(1.88,.52)]
    top=[(-1.55,1.55),(-1.05,1.15),(-.55,.78),(.0,.62),(.55,.62),(.98,.72),(1.35,.96),(1.72,.86)]
    pr=[V((a,0,b)) for a,b in side[:9]]; tp=[V((a,0,b)) for a,b in top]; n=40
    lo=[cat(pr,i/n*(len(pr)-1)) for i in range(n+1)]; hi=[cat(tp,i/n*(len(tp)-1)) for i in range(n+1)]
    for y in(-.62,.62):
        vs=[];fs=[]
        for i in range(n+1): vs+=[lo[i]+V((0,y,0)),hi[i]+V((0,y,0))]
        for i in range(n): fs.append((2*i,2*i+1,2*i+3,2*i+2))
        o=add(meshobj('sd',vs,fs,wood)); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.09; tube([p+V((0,y,0)) for p in hi[::4]],.055,g); tube([p+V((0,y,0)) for p in lo[::4]],.04,g)
    vs=[];fs=[]
    for i in range(n+1): vs+=[lo[i]+V((0,-.6,0)),lo[i]+V((0,.6,0))]
    for i in range(n): fs.append((2*i,2*i+1,2*i+3,2*i+2))
    add(meshobj('fl',vs,fs,wood,True))
    tube([(1.62,-.68,.82),(1.98,-.68,.90),(2.12,-.68,.62),(1.90,-.68,.50),(1.80,-.68,.66)],.05,g)
    for cx,cz,r in((-.95,.62,.17),(-.2,.27,.15),(.5,.27,.15)): torus((cx,-.70,cz),r,.03,g,rot=(90,0,0)); ball((cx,-.70,cz),.07,g)
    for y in(-.5,.5):
        tube([(-1.75,y,-.55),(-1.0,y,-.55),(.6,y,-.55),(1.6,y,-.5),(2.15,y,-.15),(2.2,y,.25),(1.95,y,.32)],.06,g)
        for x in(-1.0,.0,.95): tube([(x-.05,y,-.52),(x,y,-.3),(x+.04,y,-.05)],.045,g)
    # sack
    meta([((-1.05,.05,1.0),.55),((-1.15,.05,1.45),.5),((-1.05,.02,1.85),.32),((-.8,.1,1.2),.45)],mat('sack','#8a6a42',.98,bump=1,bscale=34,var=.2),.07); torus((-1.0,.02,2.02),.2,.05,g,rot=(0,-10,0)); fl=meta([((-.98,.02,2.2),.26),((-1.12,.02,2.28),.15),((-.85,.02,2.27),.15)],mat('sack2','#8a6a42',.98,bump=1,bscale=34),.06)
    giftat((-1.45,-.3,1.72),.22,'green','gold',20); giftat((-.62,-.36,1.62),.18,'cream','red',-20)
    # Santa himself, sitting, facing right and a little to us
    x=.12; meta([((x,0,.85),.60),((x+.02,0,1.15),.56),((x,0,1.45),.44)]+chain((x+.2,-.25,.72),(x+.85,-.25,.72),.28,.24,5)+chain((x+.2,.25,.72),(x+.85,.25,.72),.28,.24,5),red,.07)
    for y in(-.05,): torus((x+.02,0,.98),.60,.075,blk,sc=(1,.98,1.2)); box((x+.40,-.44,.98),(.24,.08,.22),g,.03,rot=(0,0,42))
    fluff((x+.38,-.42,1.1),(x+.30,-.34,1.5),.11,fur,7)
    # the near arm waves, the far one holds the reins
    meta(chain((x-.12,-.42,1.40),(x-.55,-.70,1.52),.23,.2,5)+chain((x-.55,-.70,1.52),(x-.72,-.86,1.98),.2,.18,5),red,.06); fluff((x-.86,-.88,2.02),(x-.62,-.88,2.06),.11,fur,6); ball((x-.78,-.9,2.24),.17,blk,sc=(1,.7,1.15),rot=(0,-12,0)); ball((x-.61,-.92,2.22),.075,blk,sc=(1.4,.8,.8),rot=(0,-45,0))
    meta(chain((x+.1,.36,1.42),(x+.5,.2,1.22),.22,.2,5)+chain((x+.5,.2,1.22),(x+.92,-.05,1.28),.19,.17,5),red,.06); fluff((x+.96,-.06,1.18),(x+.96,-.06,1.40),.10,fur,5); ball((x+1.1,-.08,1.3),.15,blk)
    H=V((x+.1,-.06,1.98)); ball(H,.37,skin,sub=5); ball(H+V((.29,-.25,-.02)),.105,mat('ns','#d58464',.5,sss=.3)); 
    for a in((.33,-.09,-.10),(.03,-.35,-.10)): ball(H+V(a),.10,mat('ck','#d6795e',.6,sss=.3),sc=(1,1,.8))
    for a in((.32,-.13,.09),(.13,-.335,.09)): ball(H+V(a),.042,mat('ey','#15100d',.1,spec=1)); ball(H+V(a)*1.06+V((0,0,.10)),.075,beard,sc=(1,1,.45))
    R=random.Random(9)
    for i in range(120):   # beard, thick curls that hang
        t=R.random(); a=R.uniform(-2.35,.75); rr=.36*(1-.45*t)+.03; ball(H+V((.06+math.cos(a)*rr*1.0,math.sin(a)*rr,-.17-t*.50)),R.uniform(.085,.13)*(1-.3*t),beard,sc=(.85,.85,1.35),rough=.3,seed=i,sub=3)
    for s,(ax,ay) in((0,(.33,-.12)),(1,(.13,-.34))): ball(H+V((ax+.03,ay-.04,-.13)),.13,beard,sc=(1.25,.9,.6),rot=(0,18 if s==0 else -18,0),rough=.2,sub=4)
    # hat, folded over to the back
    meta(chain(H+V((-.02,0,.2)),H+V((-.12,0,.56)),.37,.24,6)+chain(H+V((-.12,0,.56)),H+V((-.52,-.12,.55)),.21,.12,6)+chain(H+V((-.52,-.12,.55)),H+V((-.70,-.18,.25)),.12,.08,4),red,.06); ball(H+V((-.74,-.2,.14)),.13,fur,rough=.3)
    for i in range(26): a=i/26*6.283; ball(H+V((math.cos(a)*.36,math.sin(a)*.36,.21+.03*math.cos(a))),.105,fur,rough=.3,seed=i,sub=3)
    # reins
    for y in(-.36,.36): tube([(1.2,-.06,1.28),(2.0,y,1.0),(3.1,y,.72),(4.4,y*1.05,.98),(5.65,y,1.0)],.022,mat('rn','#6b1712',.6))
    shoot(P('santa'),S(1080),S(460),2.52,1.22,9.6,N,5)
def hearth():
    s=bpy.context.scene; U=1/50   # 560 x 430 drawing units: x from -5.6 to 5.6, z from 0 to 8.6
    brick=[mat('br%d'%i,c,.9,bump=.7,bscale=9,var=.35,vscale=3) for i,c in enumerate(('#8c3a26','#7a2f21','#9a4a2f','#6d2a20'))]; mortar=mat('mo','#6e6257',1,bump=.6,bscale=20); stone=mat('st','#b3a68f',.85,bump=.4,bscale=6,var=.25,vscale=2); wood=mat('wd','#5e3a20',.55,bump=.4,bscale=4,var=.35,vscale=1.2); soot=mat('so','#1c1512',1,bump=.5,bscale=6); g=brass(); iron=mat('ir','#1e1c1b',.5,metal=.6); R=random.Random(4)
    hw,spr=1.95,3.0        # half width of the opening, where the arch starts
    ins=lambda x,z,p=0:(abs(x)<hw+p and z<spr) or math.hypot(x,(z-spr)/.86)<hw+p
    def wall(x0,x1,z0,z1,y):
        rh=.30; row=0; z=z0
        while z<z1-.05:
            x=x0-(.36 if row%2 else 0)
            while x<x1:
                a,b=max(x,x0),min(x+.72,x1); 
                while b-a>.1 and ins(a+.02,z+rh/2,.44) and a>=-.01: a+=.04
                while b-a>.1 and ins(b-.02,z+rh/2,.44) and b<=.01: b-=.04
                if b-a>.12 and not any(ins(q,z+rh/2,.40) for q in(a+.04,(a+b)/2,b-.04)): box(((a+b)/2,y+R.uniform(-.02,.02),z+rh/2),(b-a-.05,.5,rh-.05),R.choice(brick),.03,seg=2)
                x+=.72
            z+=rh; row+=1
    wall(-4.25,4.25,.5,6.7,0); wall(-3.6,3.6,7.05,8.75,.05)
    # mortar behind the bricks, with a hole for the fire
    import itertools
    n=48; arc=[(hw+.05)*V((math.cos(math.pi*i/n),0,math.sin(math.pi*i/n)*.86)) for i in range(n+1)]; vs=[];fs=[]
    for p in arc: vs+=[(p.x,-.17,p.z+spr),(p.x,-.17,6.7)]
    for i in range(n): fs.append((2*i,2*i+1,2*i+3,2*i+2))
    add(meshobj('mo',vs,fs,mortar))
    for sx in(-1,1): box((sx*(4.22+hw)/2,.02,3.6),(4.22-hw,.38,6.2),mortar,0) if False else add(meshobj('m',[(sx*(hw+.05),-.17,.5),(sx*4.22,-.17,.5),(sx*4.22,-.17,6.7),(sx*(hw+.05),-.17,6.7)],[(0,1,2,3)],mortar))
    box((0,.05,7.9),(7.16,.4,1.7),mortar,0)
    # the ring of bricks around the opening
    k=17
    for i in range(k):
        a=math.pi*(i+.5)/k; p=V(((hw+.27)*math.cos(a),-.10,spr+(hw+.27)*math.sin(a)*.86+.02)); key=i==k//2; box(p,(.56 if key else .50,.6 if key else .52,.36 if key else .34),stone if key else R.choice(brick),.03,rot=(0,-math.degrees(math.atan2(math.sin(a)*.93,math.cos(a))),0))
    for sx in(-1,1):
        for j in range(8): box((sx*(hw+.27),-.10,.66+j*.31),(.50,.52,.27),R.choice(brick),.03)
    # the inside: sooty bricks
    z=.5;row=0
    while z<5:
        x=-2.6-(.3 if row%2 else 0)
        while x<2.6: box((x+.3,2.0,z+.14),(.56,.3,.25),mat('sb','#4a2519',1,bump=.7,bscale=8,var=.4) if row==0 and x<-2.5 else bpy.data.materials['sb'],.03,seg=1); x+=.6
        z+=.29;row+=1
    box((0,2.2,2.6),(6,.2,5),soot,0); box((0,1,.45),(4.6,2.6,.12),soot,0); box((-2.3,1.1,2.6),(.3,2,5),soot,0); box((2.3,1.1,2.6),(.3,2,5),soot,0); box((0,1.1,5.1),(6,2,.2),soot,0)
    # hearth stone, mantel
    for i in range(5): box((-3.94+i*1.97,-.75,.25),(1.94,2.3,.46),stone,.05)
    box((0,-.45,6.88),(9.5,1.5,.30),wood,.05); box((0,-.35,6.62),(9.0,1.15,.24),wood,.05); 
    # andirons and logs
    for sx in(-1.25,1.25): tube([(sx,-.1,.52),(sx,-.12,1.0),(sx,-.1,1.35)],.06,iron); ball((sx,-.1,1.46),.13,g)
    box((0,.1,.98),(2.9,.07,.07),iron,.01)
    lb=mat('lb','#4b3222',1,bump=1,bscale=9,var=.4); le=mat('le','#b98752',.9,bump=.4,bscale=9)
    for (a,b,r) in(((-1.4,.45,1.12),(1.35,.55,1.10),.21),((-1.2,.95,1.12),(1.4,.85,1.15),.2),((-1.0,.6,1.45),(1.05,.8,1.50),.18)): o=tube([a,((V(a)+V(b))/2+V((0,0,.03))),b],r,lb)
    for a in((-1.41,.45,1.12),(1.36,.55,1.10)): ball(a,.19,le,sc=(.15,1,1))
    e=mat('emb','#ff5a14',1,emit=2.2,var=.6,vscale=9)
    for i in range(46): ball((R.uniform(-1.4,1.4),R.uniform(.2,1.1),.58+R.random()*.14),R.uniform(.07,.13),e if R.random()<.55 else soot,rough=.4,seed=i,sub=2)
    # garland on the mantel: fir sprays with berries, sagging between five bows
    from tree import spray
    sp=[spray(60+i,1,mat('gn%d'%i,('#23503a','#2f6040')[i%2],.7,var=.35,vscale=2)) for i in range(4)]; bow_=mat('bw',RED,.45,sheen=.4)
    post=[-4.7,-2.35,0,2.35,4.7]; pts=[]
    for a,b in zip(post,post[1:]):
        for i in range(30): t=i/30; pts.append(V((a+(b-a)*t,-1.24,6.80-.42*math.sin(math.pi*t))))
    for i,p in enumerate(pts):
        for q in range(4):
            a=R.uniform(0,6.283); inst(sp[R.randrange(4)],Matrix.Translation(p)@Matrix.Rotation(R.uniform(-.5,.5)+(math.pi if R.random()<.5 else 0),4,'Z')@Matrix.Rotation(R.uniform(-.8,.8),4,'Y')@Matrix.Rotation(a,4,'X')@Matrix.Diagonal((.40,.40,.40,1)))
        if i%5==2: ball(p+V((R.uniform(-.05,.05),-.18,R.uniform(-.14,.1))),.075,mat('by',RED,.2,spec=.8) if i==2 else bpy.data.materials['by'])
        if i%15==8: ball(p+V((0,-.2,-.10)),.13,g)
    for x in post: bow((x,-1.45,6.82),.62,bow_,38)
    # candles, presents, a small tree on the mantel
    wax=mat('wx','#efe2c4',.5,sss=.4); fl=mat('fl','#ffc65a',.5,emit=4); 
    for x,h in((-3.45,1.05),(-2.85,.72),(2.85,.72),(3.45,1.05)):
        lathe([(0,0),(.27,0),(.29,.06),(.16,.09),(.15,.16),(0,.16)],g,(x,-.55,7.03)); lathe([(0,.1),(.12,.1),(.12,h),(.09,h+.02),(0,h-.02)],wax,(x,-.55,7.03)); lathe([(0,0),(.055,.07),(.06,.13),(.03,.25),(0,.34)],fl,(x,-.55,7.06+h))
    giftat((-1.15,-.5,7.03),.46,'red','cream',14); giftat((0,-.45,7.03),.56,'green','gold',-12,1.15); giftat((1.15,-.5,7.03),.42,'gold','red',20)
    def pt(p,e_,c,r): l=bpy.data.lights.new('p','POINT'); l.energy=e_; l.color=c; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); o.location=p; add(o)
    pt((0,.5,1.9),240,(1,.42,.12),.5); pt((0,-1.6,1.2),60,(1,.45,.15),.5)
    for x in(-3.2,3.2): pt((x,-1.0,8.2),22,(1,.62,.28),.15)
    for l in bpy.data.lights:
        if l.type=='SUN': l.energy*=.62
    shoot(P('hearth'),S(1120),S(860),0,4.3,11.2,N,3)
def cabin():
    R0=random.Random(8)
    log=mat('lg','#8f231c',.8,bump=.7,bscale=6,var=.3,vscale=2); tr=mat('tr','#efe3c8',.7); win=mat('wn','#ffc25a',.5,emit=1.6); sn=mat('s','#f4efe4',.75,bump=.35,bscale=8,sss=.15); st=mat('ch','#7b6a5b',.9,bump=.8,bscale=5,var=.4); dr=mat('dr','#2c4a3a',.7)
    for i in range(12): 
        z=.15+i*.27; tube([(-2.1,0-1.6,z),(0,-1.6,z),(2.1,-1.6,z)],.15,log); tube([(2.0,-1.7,z),(2.0,0,z),(2.0,1.7,z)],.15,log) 
    vs=[(-2.0,-1.55,3.2),(2.0,-1.55,3.2),(0,-1.55,5.3)]; 
    for i in range(8): z=3.3+i*.25; w=2.0*(5.3-z)/2.1; tube([(-w,-1.6,z),(0,-1.6,z),(w,-1.6,z)],.14,log)
    box((0,0,1.6),(3.9,3.0,3.2),log,0); add(meshobj('g',vs,[(0,1,2)],log))
    def pane(x,z,w,h):
        box((x,-1.74,z),(w+.24,.1,h+.24),tr,.02); box((x,-1.80,z),(w,.06,h),win,0); box((x,-1.84,z),(.06,.05,h),tr,0); box((x,-1.84,z),(w,.05,.06),tr,0); o=ball((x,-1.92,z-h/2-.05),.2,sn,sc=(w/.36,.8,.45),rough=.3)
    pane(-1.2,1.7,.8,.95); pane(1.2,1.7,.8,.95); pane(0,3.9,.6,.6)
    box((0,-1.76,1.1),(.95,.12,2.1),tr,.02); box((0,-1.82,1.05),(.78,.1,1.95),dr,.02); torus((0,-1.92,1.5),.22,.07,mat('wr','#2f6040',.8,bump=1,bscale=20),rot=(90,0,0)); bow((0,-2.0,1.30),.26,mat('b',RED,.4),40)
    for s in(-1,1):   # roof with thick snow
        a=math.degrees(math.atan2(2.1,2.0)); c=V((s*1.22,-.1,4.18)); box(c,(3.4,4.2,.14),mat('rf','#4a3224',.9),.02,rot=(0,s*a,0)); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=24,use_grid_fill=True)
        for v in bm.verts: 
            p=V((v.co.x*3.5,v.co.y*4.35,v.co.z*.42)); f=noise.noise(p*.9+V((s*4,0,0))); e=max(abs(v.co.x),abs(v.co.y)); p.z+=(f*.13+.08*noise.noise(p*2.5))*(1 if v.co.z>0 else .5)-(.22*max(0,e-.38)/.12 if v.co.z>0 else 0)*.6; p.y+=.12*noise.noise(V((p.x*1.6,s,p.y*.2)))*(2 if e>.45 else 0); p.x+=.12*noise.noise(V((p.y*1.6,s+3,0)))*(1 if e>.45 else 0); v.co=p
        d=bpy.data.meshes.new('sn'); bm.to_mesh(d); d.materials.append(sn); d.polygons.foreach_set('use_smooth',[True]*len(d.polygons)); o=bpy.data.objects.new('sn',d); n_=V((math.sin(math.radians(a))*s,0,math.cos(math.radians(a)))); o.location=c+n_*.27; o.rotation_euler=(0,math.radians(s*a),0); add(o)
    for i in range(26): ball((R0.uniform(-.12,.12),-2.25+i*.17,5.62+R0.uniform(-.04,.04)),.27,sn,sc=(1.2,1,.7),rough=.3,seed=i,sub=3)
    box((1.15,.6,5.3),(.7,.7,1.8),st,.05); ball((1.15,.6,6.25),.48,sn,sc=(1,1,.42),rough=.3)
    R=random.Random(2)
    for i in range(26):   # little lamps along the gable
        t=i/25*2-1; ball((t*2.35,-2.32,5.42-abs(t)*2.45),.075,mat('l%d'%i,['#ffcf5e','#e23a20','#ffe9b0'][i%3],.4,emit=2.4))
    for i in range(16): ball((R.uniform(-2.6,2.6),-1.9+R.uniform(-.2,.1),.02),R.uniform(.35,.55),sn,sc=(1.4,1,.55),rough=.3,seed=i)
    shoot(P('cabin'),S(640),S(720),0,3.05,6.1,N,6)
if __name__=='__main__':
    pr=float(sys.argv[1]); N=int(sys.argv[2]); D=sys.argv[3]; S=lambda v:int(round(v*pr)); P=lambda n:'%s/%s.png'%(D,n)
    for a in sys.argv[4:]:
        reset(); f,*k=a.split(':'); globals()[f](*[int(q) if q.isdigit() else q for q in k])
