"""planche de reperage: grille en coordonnees de jeu (1920x1080)"""
import sys
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
RAW=Path(__file__).resolve().parents[1]/"raw"; f=ImageFont.truetype("arialbd.ttf",15)
names=sys.argv[2:]; W=1200; H=675; cols=1 if len(names)==1 else 2 if len(names)>2 else 1
rows=-(-len(names)//cols); S=Image.new("RGB",(W*cols,H*rows))
for i,n in enumerate(names):
    im=Image.open(RAW/(n+".png")).convert("RGB").resize((W,H)); d=ImageDraw.Draw(im)
    for x in range(0,1920,100):
        d.line([(x*W/1920,0),(x*W/1920,H)],fill=(255,255,0) if x%500==0 else (255,255,255),width=1)
        if x%200==0: d.text((x*W/1920+2,1),str(x),font=f,fill=(255,255,0),stroke_width=2,stroke_fill=(0,0,0))
    for y in range(0,1080,100):
        d.line([(0,y*H/1080),(W,y*H/1080)],fill=(255,255,0) if y%500==0 else (255,255,255),width=1); d.text((2,y*H/1080+1),str(y),font=f,fill=(0,255,255),stroke_width=2,stroke_fill=(0,0,0))
    d.text((W-200,2),n,font=f,fill=(255,120,255),stroke_width=2,stroke_fill=(0,0,0)); S.paste(im,((i%cols)*W,(i//cols)*H))
S.save(sys.argv[1],quality=86)
