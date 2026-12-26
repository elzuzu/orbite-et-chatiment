# Assemble les images brutes en assets du jeu : fonds webp, sprites détourés, icônes, meta.js
import os, sys, json, numpy as np, cv2
from concurrent.futures import ProcessPoolExecutor
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')).replace(os.sep,'/')+'/'; RAW=ROOT+'art/raw/'; OUT=ROOT+'game/assets/'; os.makedirs(OUT,exist_ok=True)
MAG={'npc_controlo','npc_pq','npc_chantal','npc_vendeuse','npc_bulle','npc_bullepub'}
SVG=ROOT+'art/svg/'
def src(n): return RAW+n+'.png' if os.path.exists(RAW+n+'.png') else SVG+n+'.png'
def load(n): return cv2.imdecode(np.fromfile(src(n),np.uint8),cv2.IMREAD_UNCHANGED if src(n).startswith(SVG) else cv2.IMREAD_COLOR)
def save(p,im,q=88):
    ok,b=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); b.tofile(p)
def key(im,mag=False):
    """Détourage chroma : fond estimé sur les bords, alpha doux, suppression du reflet coloré."""
    f=im.astype(np.float32); b,g,r=f[...,0],f[...,1],f[...,2]
    if mag: ex=np.minimum(r,b)-g
    else: ex=g-np.maximum(r,b)
    edge=np.concatenate([ex[:6].ravel(),ex[-6:].ravel(),ex[:,:6].ravel(),ex[:,-6:].ravel()]); ref=np.percentile(edge,50)
    lo,hi=ref*.30,ref*.80
    a=1-np.clip((ex-lo)/(hi-lo),0,1)
    # distance de couleur au fond : protège les verts/magentas légitimes
    bgc=np.median(np.concatenate([im[:6].reshape(-1,3),im[-6:].reshape(-1,3)]),0).astype(np.float32)
    d=np.sqrt(((f-bgc)**2).sum(2)); a=np.maximum(a,np.clip((d-150)/60,0,1)*(ex<ref*.62))
    lim=np.maximum(r,b) if not mag else None
    o=f.copy()
    m=a<.999
    if mag:
        t=np.maximum(g, 0); near=cv2.dilate((a<.5).astype(np.uint8),np.ones((7,7)))>0
        k=near&(np.minimum(r,b)>g+12); ov=np.minimum(r,b)-g; o[...,2]=np.where(k,r-ov*.85,r); o[...,0]=np.where(k,b-ov*.85,b)
    else:
        near=cv2.dilate((a<.5).astype(np.uint8),np.ones((7,7)))>0; k=near&(g>np.maximum(r,b)); o[...,1]=np.where(k,np.maximum(r,b),g)
    a=(a*255).astype(np.uint8); a[a<26]=0
    return np.dstack([np.clip(o,0,255).astype(np.uint8),a])
def clean(rgba,minA=60):
    n,l,s,_=cv2.connectedComponentsWithStats((rgba[...,3]>40).astype(np.uint8),connectivity=8)
    for i in range(1,n):
        if s[i,4]<minA: rgba[...,3][l==i]=0
    return rgba
def split(rgba,n,rows=1):
    """Découpe en n poses par ligne : coupures dans les creux de densité verticale."""
    H,W=rgba.shape[:2]; res=[]; A=(rgba[...,3]>60).astype(np.float32)
    ys=[0]
    if rows==2:
        p=A.sum(1); mid=range(int(H*.35),int(H*.65)); ys.append(min(mid,key=lambda y:(p[max(0,y-4):y+5].sum(),abs(y-H/2))))
    ys.append(H)
    for r in range(rows):
        band=A[ys[r]:ys[r+1]]; lab_n,lab,st,ce=cv2.connectedComponentsWithStats((band>0).astype(np.uint8),connectivity=8)
        big=sorted([i for i in range(1,lab_n)],key=lambda i:-st[i,4])[:n]; big_area=st[big[0],4]
        if len(big)==n and st[big[-1],4]>big_area*.35:   # n corps bien séparés : on rattache les morceaux au corps le plus proche
            big.sort(key=lambda i:st[i,0]+st[i,2]/2); own={}
            for i in range(1,lab_n):
                if i in big: own[i]=big.index(i); continue
                cx=st[i,0]+st[i,2]/2; own[i]=min(range(n),key=lambda k:max(st[big[k],0]-cx,cx-st[big[k],0]-st[big[k],2],0)+abs(cx-ce[big[k]][0])*.05)
            for k in range(n):
                m=np.isin(lab,[i for i in own if own[i]==k]); sub=rgba[ys[r]:ys[r+1]].copy(); sub[...,3]=np.where(cv2.dilate(m.astype(np.uint8),np.ones((3,3)))>0,sub[...,3],0); res.append(sub)
        else:
            p=band.sum(0); cuts=[0]
            for k in range(1,n):
                c=int(W*k/n); rg=range(int(c-W/n*.3),int(c+W/n*.3)); cuts.append(min(rg,key=lambda x:(p[max(0,x-3):x+4].sum(),abs(x-c))))
            cuts.append(W)
            for k in range(n):
                sub=np.zeros_like(rgba[ys[r]:ys[r+1]]); sub[:,cuts[k]:cuts[k+1]]=rgba[ys[r]:ys[r+1],cuts[k]:cuts[k+1]]; res.append(sub)
    return res
def crop(s):
    ys,xs=np.where(s[...,3]>40)
    if not len(xs): return s[:4,:4],0,0
    x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    return s[y0:y1,x0:x1],x0,y1
def sheet(n):
    im=load(n); a=im if im.shape[2]==4 else clean(key(im,n in MAG)); np_=3; rows=1
    if n=='hero_walk': np_,rows=4,2
    elif n in('hero_front','hero_back','hero_seed'): np_=4
    elif n=='hero_acts': np_=5
    if n=='npc_duo':   # deux personnages par pose : six corps regroupés deux par deux
        six=split(a,6,1); fr=[]
        for k in range(3):
            m=six[2*k].copy(); q=six[2*k+1][...,3]>m[...,3]; m[q]=six[2*k+1][q]; fr.append(m)
    else: fr=split(a,np_,rows)
    out=[]
    for i,s in enumerate(fr):
        c,x0,yb=crop(s); H,W=c.shape[:2]
        low=c[int(H*.55):,:,3] if n.startswith('hero') else c[int(H*.5):,:,3]
        xs=np.where(low.sum(0)>0)[0]; w=low.sum(0).astype(np.float64); ax=float((w*np.arange(W)).sum()/max(1,w.sum()))
        if n.startswith('hero_walk'): t=c[int(H*.1):int(H*.5),:,3].sum(0).astype(np.float64); ax=float((t*np.arange(W)).sum()/max(1,t.sum()))
        if n=='hero_walk':
            pm=c.astype(np.float32); al=pm[...,3:]/255; pm[...,:3]*=al; pm=cv2.resize(pm,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4); pm[...,:3]+=.7*(pm[...,:3]-cv2.GaussianBlur(pm[...,:3],(0,0),1.6)); al=np.clip(pm[...,3:],0,255); al=np.clip((al-70)*255/115,0,255); pm[...,:3]=np.where(al>0,pm[...,:3]*255/np.maximum(np.clip(pm[...,3:],1,255),1),0); c=np.dstack([np.clip(pm[...,:3],0,255),al]).astype(np.uint8); ax*=2; W*=2; H*=2
        save(f'{OUT}{n}_{i}.webp',c,90); out.append({'w':W,'h':H,'ax':round(ax,1),'yb':int(yb)})
    return n,out
def icons(n,ids):
    a=clean(key(load(n)),40); H,W=a.shape[:2]; lab_n,lab,st,ce=cv2.connectedComponentsWithStats((a[...,3]>40).astype(np.uint8),connectivity=8); own={}
    for i in range(1,lab_n):
        cx,cy=ce[i]; own.setdefault((min(3,int(cy/H*4)),min(3,int(cx/W*4))),[]).append(i)
    for k,idn in enumerate(ids):
        m=np.isin(lab,own.get((k//4,k%4),[])); s=a.copy(); s[...,3]=np.where(m,s[...,3],0); c,_,_=crop(s); h,w=c.shape[:2]; q=max(h,w); sq=np.zeros((int(q*1.12),int(q*1.12),4),np.uint8); y,x=(sq.shape[0]-h)//2,(sq.shape[1]-w)//2; sq[y:y+h,x:x+w]=c
        save(f'{OUT}it_{idn}.webp',cv2.resize(sq,(176,176),interpolation=cv2.INTER_AREA),90)
    return n,None
IC={'ic1':'tel ticket piece telecommande eponge tract gilet cle_mm casier bracelet rapport petition contrat contrat2 cartegrise poils','ic2':'gum moustache cerfa photo aimant curlos costume rouge echarpe livre livre2 megaphone feuille cheque motion jeton','ic3':'peluche enceinte tuyau veronique trophee galette recette boite boite2 q1 q2 q3 q4 qr postit kombucha','ic4':'lettre certificat numclient dossier coords etiqueteuse cube mot_pont mot_banane pont banane jeton_captcha prompt0 prompt1 tampon cleapi'}
def one(n):
    if n in IC: return icons(n,IC[n].split())
    if n.startswith('prop_'): c,_,_=crop(clean(key(load(n)))); save(OUT+n+'.webp',c,90); return n,None
    if n.startswith(('npc_','hero_')): return sheet(n)
    im=load(n); im=patch(n,im); save(OUT+n+'.webp',im,90); return n,None
def patch(n,im):
    H,W=im.shape[:2]; k=W/1920
    for (pn,x,y,w,h,rad) in [('bg_garage',738,700,24,26,5)]:
        if pn==n:
            m=np.zeros((H,W),np.uint8); m[int(y*k):int((y+h)*k),int(x*k):int((x+w)*k)]=255; im=cv2.inpaint(im,m,rad,cv2.INPAINT_TELEA)
    return im
def prompt2():
    # troisième état du Prompt : la même tablette, avec le coup de tampon rouge
    p=cv2.imdecode(np.fromfile(OUT+'it_prompt1.webp',np.uint8),cv2.IMREAD_UNCHANGED).astype(np.float32); k=4; lay=np.zeros((176*k,176*k,4),np.uint8); red=(40,30,205,255)
    cv2.circle(lay,(88*k,88*k),50*k,red,7*k,cv2.LINE_AA); cv2.circle(lay,(88*k,88*k),38*k,red,2*k,cv2.LINE_AA); cv2.rectangle(lay,(34*k,74*k),(142*k,102*k),(255,255,255,0),-1); cv2.rectangle(lay,(34*k,74*k),(142*k,102*k),red,4*k,cv2.LINE_AA)
    cv2.putText(lay,'VALIDE',(43*k,97*k),cv2.FONT_HERSHEY_DUPLEX,.86*k,red,2*k,cv2.LINE_AA)
    lay=cv2.warpAffine(lay,cv2.getRotationMatrix2D((88*k,88*k),16,1),(176*k,176*k),flags=cv2.INTER_AREA); lay=cv2.resize(lay,(176,176),interpolation=cv2.INTER_AREA).astype(np.float32); al=lay[...,3:]/255*.92
    col=np.array([40,30,205],np.float32); p[...,:3]=p[...,:3]*(1-al)+col*al; p[...,3:]=np.maximum(p[...,3:],al*255); save(OUT+'it_prompt2.webp',np.clip(p,0,255).astype(np.uint8),90)
if __name__=='__main__':
    names=sorted({f[:-4] for d in(RAW,SVG) for f in os.listdir(d) if f.endswith('.png')}-{'hero_walk'}); only=set(sys.argv[1:])
    if only: names=[n for n in names if n in only]
    mp=OUT+'meta.js'; meta=json.loads(open(mp,encoding='utf-8').read()[len('const META='):].rstrip(';\n')) if os.path.exists(mp) else {}
    with ProcessPoolExecutor(6) as ex:
        for n,m in ex.map(one,names):
            if m: meta[n]=m
    prompt2()
    open(mp,'w',encoding='utf-8').write('const META='+json.dumps(meta,separators=(',',':'))+';\n'); print(len(names),'sources ;',len(os.listdir(OUT)),'fichiers ;',sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1048576,'Mo')
