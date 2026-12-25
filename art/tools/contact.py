# Planche de contrôle des sprites détourés sur fond contrasté
import os,sys,json; from PIL import Image,ImageDraw
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','game','assets',''); M=json.loads(open(A+'meta.js',encoding='utf-8').read()[11:].rstrip(';\n')); out=sys.argv[1]; L=sys.argv[2:]; h=230; rows=[]
for n in L:
    x=0; fr=[]
    for i,f in enumerate(M[n]):
        im=Image.open(f'{A}{n}_{i}.webp').convert('RGBA'); k=h/M[n][0]['h']; im=im.resize((max(1,int(im.width*k)),max(1,int(im.height*k)))); fr.append((im,f['ax']*k))
    rows.append((n,fr))
cols=2; cw=950; ch=h+60; S=Image.new('RGB',(cols*cw,((len(rows)+cols-1)//cols)*ch),(120,60,110)); d=ImageDraw.Draw(S)
for r,(n,fr) in enumerate(rows):
    ox,oy=r%cols*cw,r//cols*ch; d.text((ox+4,oy+4),n,fill=(255,255,0)); x=ox+20
    for im,ax in fr:
        y=oy+ch-10-im.height; S.paste(im,(int(x),int(y)),im); d.line([(x+ax,oy+ch-10),(x+ax,oy+ch-2)],fill=(0,255,255),width=2); x+=im.width+14
S.save(out,quality=88)
