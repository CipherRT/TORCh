# printed 1950s look: faded colours, cream whites, soft edges, paper grain; then webp
import sys,os,random;from PIL import Image,ImageFilter;import numpy as np
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True); rg=np.random.default_rng(3)
def grade(im,warm=1,sat=.86,dark=1,tint=None,grain=11):
    a=np.asarray(im.convert('RGBA')).astype('float32'); c=a[...,:3]/255; l=(c@np.array([.3,.59,.11],'float32'))[...,None]
    c=l+(c-l)*sat; c=c*c*(3-2*c)*.45+c*.55
    lo=np.array([.085,.095,.075]); hi=np.array([.965,.905,.765]); c=lo+c*(hi-lo)*dark
    if tint is not None: t,k=tint; c=c*(1-k)+np.array(t)/255*k
    n=rg.normal(0,1,c.shape[:2]).astype('float32'); n=.6*n+.55*(n+np.roll(n,1,0)+np.roll(n,1,1)+np.roll(n,(1,1),(0,1))); c=c+(n[...,None]*grain/255)*(.6+.8*(1-abs(2*l-1)))
    return Image.fromarray(np.dstack([np.clip(c,0,1)*255,a[...,3]]).astype('uint8'),'RGBA')
def save(im,n,q=80): p='%s/%s.webp'%(OUT,n); im.save(p,quality=q,alpha_quality=85,method=6); print(n,im.size,os.path.getsize(p)//1024,'KB')
F='/tmp/work/f/';R='/tmp/work/r/'
op=lambda p: Image.open(p).convert('RGBA')
for f in sorted(os.listdir(F)):
    n=f[:-4]; im=op(F+f)
    if n=='flame': save(grade(im,sat=.95,grain=6),n,72); continue
    save(grade(im,grain=8 if im.width<500 else 11),n,78)
save(grade(op(R+'tree-big.png')),'tree-big'); 
for t in 'ab': save(grade(op(R+'tree-%s.png'%t)),'tree-'+t)
# the row of trees far behind: three rows, paler and bluer the further away; joins up with itself
W,H=2400,560; s=Image.new('RGBA',(W,H)); rn=random.Random(6); sky=(44,76,74); T={t:op(R+'tree-%s.png'%t) for t in 'abcd'}
for n,h0,h1,base,k,d in((17,230,330,H-34,.66,.8),(12,300,440,H-14,.46,.78),(8,360,530,H+12,.24,.74)):
    row=[(i,rn.choice('abcd')) for i in range(n)]; rn.shuffle(row)
    for i,t in row:
        h=int(rn.uniform(h0,h1)); im=T[t]; im=im.resize((int(im.width*h/im.height),h),Image.LANCZOS); im=grade(im,sat=.6,dark=d,tint=(sky,k),grain=9); x=int((i+.5+rn.uniform(-.3,.3))*W/n-im.width/2)
        for o in(-W,0,W):
            if x+o<W and x+o+im.width>0: 
                q=Image.new('RGBA',(W,H)); q.paste(im,(x+o,base-h)); s.alpha_composite(q)
save(s,'forest',74)
# paper grain as see-through specks, so the page needs no blend modes
n=rg.normal(0,1,(256,256)); f=np.fft.fft2(n); k=np.hypot(*np.meshgrid(np.fft.fftfreq(256),np.fft.fftfreq(256))); m=np.real(np.fft.ifft2(f*np.exp(-(k/.20)**2))); m/=m.std()
a=np.clip(np.abs(m)*11,0,40); v=np.where(m>0,255,0); Image.fromarray(np.dstack([v,v*.95,v*.8,a*np.where(m>0,.62,1)]).astype('uint8'),'RGBA').save(OUT+'/grain.webp',lossless=True); print('grain',os.path.getsize(OUT+'/grain.webp')//1024)

# outline of each tree for the snow to settle on, in percent of the picture
for t in('big','a','b'):
    al=np.asarray(op(R+'tree-%s.png'%t))[...,3]>150; h,w=al.shape; L=[];Q=[]; y0=int(np.argmax(al.any(1))+ (h*.105 if t=='big' else 0))
    for y in np.linspace(y0,h*.93,34): 
        b=al[int(y):int(y)+max(4,h//60)].any(0); i=np.nonzero(b)[0]; c=w/2; k=.88; L.append((round((c+(i[0]-c)*k)/w*100,1),round(y/h*100,1))); Q.append((round((c+(i[-1]-c)*k)/w*100,1),round(y/h*100,1)))
    print(t,(w,h),'M'+'L'.join('%g %g'%p for p in L+Q[::-1])+'Z')
