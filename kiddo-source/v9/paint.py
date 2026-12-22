import cv2,numpy as np,sys,os
from PIL import Image
IM='/mnt/project-files/kidzian-demo/images/'
def comp(base,char,x,y,hgt):
    c=Image.open(IM+char).convert('RGBA');r=hgt/c.height;c=c.resize((int(c.width*r),hgt),Image.LANCZOS)
    # soft ground shadow
    sh=Image.new('RGBA',base.size,(0,0,0,0));from PIL import ImageDraw,ImageFilter
    d=ImageDraw.Draw(sh);d.ellipse([x+c.width*.15,y+hgt-14,x+c.width*.85,y+hgt+10],fill=(40,70,40,70));sh=sh.filter(ImageFilter.GaussianBlur(8))
    base.alpha_composite(sh);base.alpha_composite(c,(int(x),int(y)));return base
CH={'card0':[('girl.webp',360,140,250)],'card1':[('boy1.webp',110,120,270)],'card2':[('boy2.webp',470,130,260)],'card3':[('rg.webp',60,190,210)],'quote':[('rg.webp',880,300,230)]}
rng=np.random.default_rng(3)
def texture(h,w):
    n=rng.normal(0,1,(h//4+1,w//4+1)).astype(np.float32);n=cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC)
    k=np.zeros((9,9),np.float32);k[4,:]=1/9;k=cv2.warpAffine(k,cv2.getRotationMatrix2D((4,4),35,1),(9,9))
    n=cv2.filter2D(n,-1,k);return n
for f in sorted(os.listdir('png')):
    n=f[:-4];im=Image.open('png/'+f).convert('RGBA')
    a=cv2.cvtColor(np.array(im.convert('RGB')),cv2.COLOR_RGB2BGR)
    sz=9 if a.shape[1]>1000 else 6
    o=cv2.xphoto.oilPainting(a,sz,1)
    o=cv2.edgePreservingFilter(o,flags=1,sigma_s=30,sigma_r=0.25)
    t=texture(*o.shape[:2]);o=np.clip(o.astype(np.float32)+t[...,None]*7,0,255).astype(np.uint8)
    hsv=cv2.cvtColor(o,cv2.COLOR_BGR2HSV).astype(np.float32);hsv[...,1]*=1.18;o=cv2.cvtColor(np.clip(hsv,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
    im2=Image.fromarray(cv2.cvtColor(o,cv2.COLOR_BGR2RGB)).convert('RGBA')
    for c,x,y,h in CH.get(n,[]): im2=comp(im2,c,x,y,h)
    im2.convert('RGB').save(f'out_{n}.webp',quality=82)
    print(n,os.path.getsize(f'out_{n}.webp')//1024,'KB')
