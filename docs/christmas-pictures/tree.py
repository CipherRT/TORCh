from lib import *
def spray(seed,L=1.0,m=None,lit=0):
    """one fir branch along +x: a stem with side twigs, all covered in needles"""
    R=random.Random(seed); vs=[];fs=[]
    def needle(p,d,l,w):
        d=d.normalized(); s=d.cross(V((R.random()-.5,R.random()-.5,1))).normalized()*w; i=len(vs); vs.extend([p-s,p+s,p+d*l]); fs.append((i,i+1,i+2))
    def twig(p,d,l,dens):
        n=int(l*dens)
        for i in range(n):
            t=i/n; q=p+d*l*t+V((0,0,-.10*l*t*t)); a=R.random()*6.28; side=d.cross(V((0,0,1))).normalized(); up=side.cross(d)
            nd=d*.75+side*math.cos(a)*.95+up*math.sin(a)*.55; needle(q,nd,.085*(1-.35*t)*(.75+R.random()*.5),.0065)
    twig(V((0,0,0)),V((1,0,0)),L,300)
    for i in range(10):
        t=.10+i*.092
        for s in (-1,1): twig(V((L*t,0,-.1*t*t)),V((.72,s*.66,-.06+R.random()*.08)).normalized(),L*(.52*(1-t)+.07),230)
    o=meshobj('sp',vs,fs,m); return o.data
def pad(seed,m):
    """snow lying along a branch: fat, lumpy, drooping at the edges"""
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=5,radius=1); S=V((seed*3.1,seed*1.7,seed))
    for v in bm.verts:
        p=v.co.copy(); x=p.x; w=(.30+.10*math.sin(3*x+seed))*(1-.45*max(0,x)**2); f=1+.38*noise.noise(p*2.1+S)+.2*noise.noise(p*5+S)
        v.co=V((.5+x*.50*(1+.1*noise.noise(p*3+S)),p.y*w*f*1.0,.035+(p.z*.115 if p.z>0 else p.z*.05)*f-.10*(.5+x*.5)**2-.05*p.y*p.y))
    d=bpy.data.meshes.new('p'); bm.to_mesh(d); d.materials.append(m); d.polygons.foreach_set('use_smooth',[True]*len(d.polygons)); return d
def tree(H=6,R=2.05,seed=1,snow=1.0,balls=0,at=(0,0,0),top=False,mats=None):
    rg=random.Random(seed); M=mats; at=V(at)
    sp=[spray(i+seed*10,1,M['needle%d'%(i%2)]) for i in range(4)]; pads=[pad(i+seed,M['snow']) for i in range(5)]
    tube([at+V((0,0,-.1)),at+V((0,0,H*.5)),at+V((0,0,H*.97))],1,M['bark'],[.17*R/2,.10*R/2,.015])
    z=.62*H/6; tips=[]; k=0
    while z<H*.965:
        t=(z-.62*H/6)/(H-.62*H/6); r=R*(1-t)**.88+.10; n=max(5,int(15*(1-t)**.6)); base=rg.random()*6.28
        for i in range(n):
            a=base+i/n*2*math.pi+rg.uniform(-.13,.13); L=r*rg.uniform(.72,1.16); el=math.radians(-21+44*t+rg.uniform(-10,10)); 
            mw=Matrix.Translation(at+V((0,0,z+rg.uniform(-.11,.11))))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(-el,4,'Y')@Matrix.Diagonal((L,L*rg.uniform(.85,1.1)*(1.0 if L>.7 else 1.25),L if L>.6 else L*1.1,1))
            inst(sp[rg.randrange(4)],mw)
            if rg.random()<snow:
                inst(pads[rg.randrange(5)],mw@Matrix.Translation((.05,rg.uniform(-.03,.03),.02))@Matrix.Diagonal((.60*rg.uniform(.8,1.05),rg.uniform(.5,.78),rg.uniform(1,1.5),1)))
                if rg.random()<.6: inst(pads[rg.randrange(5)],mw@Matrix.Translation((.56+rg.uniform(-.05,.06),rg.uniform(-.05,.05),-.015))@Matrix.Rotation(math.radians(9),4,'Y')@Matrix.Diagonal((.40*rg.uniform(.7,1),rg.uniform(.42,.66),rg.uniform(.9,1.3),1)))
                for s in (-1,1):
                    if rg.random()<.5: inst(pads[rg.randrange(5)],mw@Matrix.Translation((.30,s*.12,-.0))@Matrix.Rotation(s*.72,4,'Z')@Matrix.Diagonal((.36,rg.uniform(.35,.5),rg.uniform(.8,1.1),1)))
            tips.append((mw@V((.93,0,-.11)),a,t))
        z+=(.34*(1-t)+.15)*H/6
    inst(pads[1],Matrix.Translation(at+V((0,0,H*.93)))@Matrix.Rotation(-math.pi/2,4,'Y')@Matrix.Diagonal((.3,.22,.6,1)))
    if balls:
        front=[p for p in tips if math.sin(p[1])<.45]; rg.shuffle(front); used=[]
        for p,a,t in front:
            if any((V((p.x,p.z))-V((q.x,q.z))).length<.34*R/2 for q in used): continue
            used.append(p); r=.128*(1-.3*t)*R/2; p=p+V((-.10*math.cos(a),-.12,-r*.75)); ball(p,r,M['ball%d'%(len(used)%5==0)]); 
            if len(used)>=balls: break
    return at+V((0,0,H))
def mats():
    return dict(needle0=mat('n0','#1d3f30',.75,var=.45,vscale=1.5),needle1=mat('n1','#2f5a3c',.75,var=.45,vscale=1.5),snow=mat('s','#f4efe4',.75,bump=.35,bscale=16,sss=.15),bark=mat('k','#5a4030',.95,bump=.8,bscale=14,var=.4),ball0=mat('r','#b3201b',.22,spec=.7),ball1=mat('g','#c99a3f',.25,metal=.7))
def flame(c,s):
    """a small gold torch on the tip"""
    g=mat('gold','#c9963a',.3,metal=.9); lathe([(0,-.5),(.10,-.5),(.14,-.12),(.2,-.02),(.2,.03),(.0,.03)],g,c,sc=s)
    for r,h,col,y,e in ((.23,.82,'#e2571b',0,1.3),(.15,.56,'#ffb545',-.16,1.6),(.08,.32,'#fff0b0',-.24,1.8)):
        m=mat('f'+col,col,.6,emit=e); prof=[(r*math.sin(math.pi*min(1,(i/24)**.62))*(1 if i<24 else 0),.02+h*i/24) for i in range(25)]; o=lathe(prof,m,V(c)+V((0,y*s,0)),sc=s)
        for v in o.data.vertices: k=(v.co.z/s)/h; v.co.x+=s*.10*math.sin(k*4.2)*k
if __name__=='__main__':
    which=sys.argv[1]; pr=float(sys.argv[2]) if len(sys.argv)>2 else 1; reset(); M=mats(); sm=int(36 if pr==1 else 14)
    if which=='big': c=tree(6,2.0,3,.86,84,mats=M); flame(c+V((0,0,.18)),.85); shoot('/tmp/work/r/tree-big.png',int(720*pr),int(1140*pr),0,3.30,4.95,sm,6)
    if which=='a': tree(5.6,1.75,8,.88,0,mats=M); shoot('/tmp/work/r/tree-a.png',int(520*pr),int(840*pr),0,2.72,4.3,sm,6)
    if which=='b': tree(5.0,1.35,14,.88,0,mats=M); shoot('/tmp/work/r/tree-b.png',int(420*pr),int(780*pr),0,2.42,3.4,sm,6)
    if which=='c': tree(5.4,1.55,21,.88,0,mats=M); shoot('/tmp/work/r/tree-c.png',int(460*pr),int(810*pr),0,2.62,3.8,sm,6)
    if which=='d': tree(4.4,1.6,33,.88,0,mats=M); shoot('/tmp/work/r/tree-d.png',int(500*pr),int(720*pr),0,2.12,3.9,sm,6)
