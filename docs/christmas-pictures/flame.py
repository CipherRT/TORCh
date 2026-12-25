# a looping fire, 12 frames side by side
import numpy as np;from PIL import Image,ImageFilter
import sys
N,W,H=12,300,225; rg=np.random.default_rng(5)
def tile(n): return rg.random((n,n))
T=[tile(8),tile(16),tile(32)]
def noi(g,x,y):
    n=g.shape[0]; xi=np.floor(x).astype(int); yi=np.floor(y).astype(int); u=x-xi; v=y-yi; u=u*u*(3-2*u); v=v*v*(3-2*v); q=lambda a,b:g[b%n,a%n]
    return (q(xi,yi)*(1-u)+q(xi+1,yi)*u)*(1-v)+(q(xi,yi+1)*(1-u)+q(xi+1,yi+1)*u)*v
X,Y=np.meshgrid(np.linspace(-1,1,W),np.linspace(1,0,H)); out=Image.new('RGBA',(W*N,H))
stops=[(0,(120,22,6)),(.25,(178,40,14)),(.5,(222,96,28)),(.75,(243,170,70)),(1,(253,232,170))]
for f in range(N):
    t=f/N
    w=(noi(T[0],X*2+9,-0+Y*2.0-t*8)-.5)*.55*Y+(noi(T[1],X*4+3,Y*4-t*16)-.5)*.22*Y; x=X+w   # whole periods per loop, so it repeats without a jump
    y=np.clip(Y,0,1); h=0
    for c,hh,wd in((-.48,.55,.24),(-.18,.84,.27),(.12,.98,.28),(.42,.68,.25),(.64,.42,.18)):
        hh=hh*(.9+.12*np.sin(2*np.pi*(t+c*3))); u=np.clip(y/hh,0,1.3); r=wd*np.sqrt(np.clip(1-u,0,1))*(.62+.9*u**.6*(1-u)+.25); h=np.maximum(h,np.clip(1-np.abs(x-c)/np.maximum(r,1e-3),0,1)**.75*np.clip(1.08-u*.72,0,1))
    n=noi(T[1],x*3.5,Y*3.0-t*16)*.6+noi(T[2],x*8,Y*6-t*32)*.4; v=np.clip(h*1.35-(n*.72)*(.35+.9*y),0,1)
    a=np.clip(v*4.2,0,1)*np.clip(Y*14,0,1); col=np.stack([np.interp(v**.9,[s[0] for s in stops],[s[1][k] for s in stops]) for k in range(3)],-1)
    im=Image.fromarray(np.dstack([col,a*255]).astype('uint8'),'RGBA').filter(ImageFilter.GaussianBlur(1)); out.paste(im,(f*W,0))
out.save(sys.argv[1])
