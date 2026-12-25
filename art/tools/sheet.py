import os, sys
RAW=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','raw','')
from PIL import Image, ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=sys.argv[4:]
ims=[]
for n in L:
    im=Image.open(RAW+n+'.png').convert('RGB'); im=im.resize((w,int(w*im.height/im.width))); d=ImageDraw.Draw(im)
    for i in range(1,10):
        x=i*w//10; d.line([(x,0),(x,im.height)],fill=(255,255,255) if i==5 else (255,255,0),width=1); d.text((x+2,1),str(i*192),fill=(255,255,0))
    for i in range(1,6):
        y=int(i*200/1080*im.height); d.line([(0,y),(w,y)],fill=(0,255,255),width=1); d.text((2,y),str(i*200),fill=(0,255,255))
    d.text((60,im.height-14),n,fill=(255,0,255)); ims.append(im)
rows=(len(ims)+cols-1)//cols; h=max(i.height for i in ims); s=Image.new('RGB',(cols*w,rows*h))
for k,i in enumerate(ims): s.paste(i,(k%cols*w,k//cols*h))
s.save(out,quality=88)
