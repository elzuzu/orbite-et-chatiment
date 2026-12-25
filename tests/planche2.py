import sys,os
from PIL import Image,ImageDraw
d,out,step,off=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); L=sorted(os.listdir(d))[off::step]; W,H,C=620,349,3; n=18
for p in range(0,len(L),n):
    Q=L[p:p+n]; S=Image.new('RGB',(W*C,(H+14)*((len(Q)+C-1)//C))); g=ImageDraw.Draw(S)
    for i,f in enumerate(Q): S.paste(Image.open(d+'/'+f).resize((W,H)),(i%C*W,i//C*(H+14)+14)); g.text((i%C*W+3,i//C*(H+14)+1),f,fill=(255,255,0))
    S.save(f'{out}{p//n}.jpg',quality=82); print(p//n,len(Q))
