# Icônes dessinées en vectoriel (quota agy épuisé) : liste de tâches, cartes de quiz, sac isotherme.
import cv2, numpy as np
from pathlib import Path
A=Path(__file__).resolve().parents[2]/'game'/'assets'; K=8; N=176*K; INK=(28,16,22,255)
def P(*p): return (np.array(p,np.float32)*K).astype(np.int32)
def poly(im,pts,col,ink=5):
    p=P(*pts); cv2.fillPoly(im,[p],col+(255,),cv2.LINE_AA)
    if ink: cv2.polylines(im,[p],True,INK,ink*K,cv2.LINE_AA)
def line(im,pts,col=(28,16,22),w=3): cv2.polylines(im,[P(*pts)],False,col+(255,),w*K,cv2.LINE_AA)
def shade(im,pts,k):
    m=np.zeros(im.shape[:2],np.uint8); cv2.fillPoly(m,[P(*pts)],255); m=cv2.GaussianBlur(m,(0,0),3*K); a=(m/255.)[...,None]*(im[...,3:]>0); im[...,:3]=np.clip(im[...,:3]*(1-a*(1-k)),0,255).astype(np.uint8)
def curve(a,b,c,n=24): t=np.linspace(0,1,n)[:,None]; a,b,c=map(np.array,(a,b,c)); return [tuple(q) for q in ((1-t)**2*a+2*t*(1-t)*b+t*t*c)]
def rect(cx,cy,w,h,ang):
    c,s=np.cos(np.radians(ang)),np.sin(np.radians(ang)); return [(cx+x*c-y*s,cy+x*s+y*c) for x,y in((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))]
def save(im,n):
    f=im.astype(np.float32); al=f[...,3:]/255; f[...,:3]*=al; f=cv2.resize(f,(176,176),interpolation=cv2.INTER_AREA); f[...,:3]/=np.maximum(f[...,3:]/255,1e-3); g=np.random.default_rng(3).normal(0,3.2,(176,176,1)); f[...,:3]+=g; cv2.imencode('.webp',np.clip(f,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])[1].tofile(str(A/f'it_{n}.webp'))
new=lambda: np.zeros((N,N,4),np.uint8)
# liste (BGR)
im=new(); pts=[(38,16),(92,10),(136,18),(146,90),(140,150),(128,162),(84,158),(40,166),(30,110),(34,60)]; poly(im,pts,(206,232,246)); shade(im,[(110,10),(150,10),(150,170),(118,170)],.86); shade(im,[(30,130),(150,130),(150,170),(30,170)],.86)
for i in range(5):
    y=48+i*23; line(im,[(66,y),(92,y-3),(126-(i%3)*12,y+1)],(150,96,70),4); poly(im,rect(50,y-1,13,13,-5+i*3),(235,245,250),2)
    if i<3: line(im,[(44,y-3),(50,y+5),(61,y-13)],(52,44,205),4)
cv2.circle(im,(112*K,136*K),17*K,(120,160,190,255),2*K,cv2.LINE_AA); line(im,curve((78,4),(70,34),(84,34))+curve((84,34),(96,30),(90,8)),(120,110,96),4); poly(im,[(128,162),(140,150),(122,146)],(170,204,222),4); save(im,'liste')
# cartes
im=new()
for a,x,y,c in((-20,68,92,(96,170,250)),(-6,84,88,(150,200,110)),(11,100,88,(150,50,92))): poly(im,rect(x,y,84,118,a),(236,246,255)); poly(im,rect(x,y,68,102,a),c,2)
shade(im,[(100,120),(170,100),(170,176),(90,176)],.8); q=np.zeros_like(im); cv2.putText(q,'?',(72*K,116*K),cv2.FONT_HERSHEY_TRIPLEX,2.9*K,INK,14*K,cv2.LINE_AA); cv2.putText(q,'?',(72*K,116*K),cv2.FONT_HERSHEY_TRIPLEX,2.9*K,(70,205,255,255),6*K,cv2.LINE_AA); q=cv2.warpAffine(q,cv2.getRotationMatrix2D((100*K,88*K),-11,1),(N,N)); m=q[...,3:]/255.; im[...,:3]=(im[...,:3]*(1-m)+q[...,:3]*m).astype(np.uint8); save(im,'cartes')
# sac isotherme
im=new(); poly(im,curve((56,40),(88,-6),(120,40)),(40,110,150),4); poly(im,[(30,52),(24,146),(40,164),(136,166),(154,148),(150,54),(134,40),(46,38)],(38,186,246)); poly(im,[(134,40),(150,54),(154,148),(136,166),(132,60)],(22,132,206),4)
poly(im,[(24,56),(44,30),(136,32),(156,58),(134,68),(46,66)],(70,210,255)); line(im,[(30,58),(48,61),(132,63),(150,59)],(200,240,255),3); poly(im,[(46,92),(122,94),(120,146),(48,144)],(30,160,226),4); line(im,[(46,108),(122,110)],(40,60,80),3)
poly(im,rect(102,130,26,20,-12),(150,110,190),3); line(im,[(92,126),(112,122)],(230,220,240),2); cv2.circle(im,(70*K,124*K),13*K,(240,246,250,255),-1,cv2.LINE_AA); cv2.circle(im,(70*K,124*K),13*K,INK,3*K,cv2.LINE_AA)
for x in(65,75): cv2.circle(im,(x*K,121*K),3*K,INK,-1,cv2.LINE_AA)
line(im,[(64,130),(76,130)],(28,16,22),3); poly(im,[(110,30),(120,4),(136,8),(128,32)],(226,240,248),4); poly(im,[(58,30),(50,12),(66,6),(74,30)],(90,200,120),4); shade(im,[(20,130),(160,130),(160,176),(20,176)],.78); save(im,'sac')
