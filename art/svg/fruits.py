# Personnages vectoriels de secours (quota d'images épuisé) : Fraisio & Ananassia, Poing.
import subprocess,os,math
INK='#241826'
def P(d,fill='none',w=9,extra=''): return f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'
def S(d,fill,op=1): return f'<path d="{d}" fill="{fill}" opacity="{op}"/>'
def E(x,y,rx,ry,fill,w=8,rot=0): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{INK}" stroke-width="{w}" transform="rotate({rot} {x} {y})"/>'
def limb(pts,w,col,sh):
    d='M'+' '.join(f'{x},{y}' if i==0 else f'L{x},{y}' for i,(x,y) in enumerate(pts)) if len(pts)<3 else f'M{pts[0][0]},{pts[0][1]} Q{pts[1][0]},{pts[1][1]} {pts[2][0]},{pts[2][1]}'
    return f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w+16}" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="{sh}" stroke-width="{w*.3}" stroke-linecap="round" transform="translate({w*.2} {w*.26})" opacity=".55"/>'
def hand(x,y,col,r=0): return f'<g transform="translate({x} {y}) rotate({r})">'+P('M-18,-8 C-24,-34 -8,-36 -6,-20 C-4,-42 12,-42 11,-20 C16,-38 30,-32 25,-12 C40,-18 42,-2 28,8 C22,28 -12,30 -18,-8Z',col,7)+'</g>'
def shoe(x,y,col,f=1): return f'<g transform="translate({x} {y}) scale({f} 1)">'+P('M-24,-26 L18,-26 C24,-8 56,-10 58,14 L-26,14 Z',col,8)+S('M-26,5 L58,5 L58,14 L-26,14Z','#fff',.75)+'</g>'
def mouth(x,y,op,s=1,lip='#7a1420'):
    if op: return f'<g transform="translate({x} {y}) scale({s})">'+P('M-44,-14 C-20,-30 22,-30 46,-12 C44,40 20,58 0,58 C-24,56 -42,36 -44,-14Z',lip,8)+S('M-38,-12 C-18,-24 20,-24 40,-10 L36,4 L-34,4Z','#fff8ea')+S('M-24,44 C-10,24 14,24 26,40 C14,56 -10,58 -24,44Z','#ff7d86')+'</g>'
    return f'<g transform="translate({x} {y}) scale({s})">'+P('M-38,6 C-16,-12 18,-12 40,8','none',9)+P('M-46,0 L-34,12 M46,0 L36,14','none',7)+'</g>'
def eyes(x,y,gap,r,lash=False,ang=0,look=5):
    o=''
    for sx in(-1,1):
        cx=x+sx*gap; o+=E(cx,y,r,r*1.12,'#fffdf2',8)+f'<circle cx="{cx+look}" cy="{y+4}" r="{r*.42}" fill="{INK}"/><circle cx="{cx+look-5}" cy="{y-4}" r="{r*.14}" fill="#fff"/>'
        o+=P(f'M{cx-r*1.25},{y-r*1.45+sx*ang} L{cx+r*1.25},{y-r*1.45-sx*ang}','none',14)
        if lash: o+=P(f'M{cx+sx*r*.8},{y-r*.8} l{sx*20},-14 M{cx+sx*r},{y-r*.4} l{sx*22},-6','none',7)
    return o
def fraisio(x,op,g):
    b='M0,-250 C120,-262 178,-190 168,-96 C156,20 70,118 0,132 C-70,118 -156,20 -168,-96 C-178,-190 -120,-262 0,-250Z'
    o=limb([(-46,110),(-60,190),(-52,268)],36,'#f7b8a0','#c26a6a')+limb([(46,110),(62,190),(56,268)],36,'#f7b8a0','#c26a6a')+shoe(-56,290,'#3fa7a0',-1)+shoe(54,290,'#3fa7a0')
    if g: o+=limb([(-150,-60),(-240,-70),(-236,-170)],44,'#f7b8a0','#c26a6a')+hand(-236,-192,'#f7b8a0',-12)
    else: o+=limb([(-150,-60),(-232,10),(-168,58)],44,'#f7b8a0','#c26a6a')+hand(-150,62,'#f7b8a0',90)
    o+=limb([(150,-60),(236,0),(176,60)],44,'#f7b8a0','#c26a6a')+hand(156,64,'#f7b8a0',-90)
    o+=P(b,'#e8293f',11)+S('M168,-96 C156,20 70,118 0,132 C-40,125 -86,88 -118,38 C-20,70 100,20 120,-226 C160,-200 174,-150 168,-96Z','#a3122f',.6)+S('M-132,-180 C-150,-130 -146,-80 -132,-46 C-116,-90 -112,-150 -92,-206 C-110,-204 -124,-196 -132,-180Z','#ff8a8a',.75)
    for sx,sy in[(-96,-30),(-60,40),(0,86),(58,44),(100,-26),(128,-110),(-124,-110),(0,-200),(66,-196),(-62,-196)]: o+=f'<path d="M{sx},{sy-9} q9,12 0,20 q-9,-8 0,-20Z" fill="#ffd76a" stroke="{INK}" stroke-width="3"/>'
    o+=P('M0,-232 C-40,-190 -88,-196 -118,-216 C-96,-226 -88,-246 -92,-262 C-60,-254 -44,-262 -34,-292 C-14,-268 -6,-268 2,-300 C18,-268 28,-268 48,-290 C54,-262 72,-254 104,-262 C96,-244 104,-226 124,-214 C90,-194 40,-190 0,-232Z','#4fae3c',9)+S('M0,-232 C40,-190 90,-194 124,-214 C104,-226 96,-244 104,-262 C70,-236 40,-226 0,-232Z','#2c7a35',.7)
    o+=eyes(0,-112,50,36,ang=12)+mouth(0,-22,op,1.0)+P('M-30,104 l60,0','none',0)
    o+=f'<path d="M-128,-6 C-60,44 60,44 132,-10" fill="none" stroke="#ffd24a" stroke-width="9" stroke-dasharray="4 13" stroke-linecap="round"/>' if not op else ''
    return f'<g transform="translate({x} 420)">{o}</g>'
def ananas(x,op,g):
    b='M0,-190 C104,-194 142,-110 138,-10 C134,90 78,150 0,152 C-78,150 -134,90 -138,-10 C-142,-110 -104,-194 0,-190Z'
    o=limb([(-36,130),(-44,200),(-38,270)],30,'#ffd9a0','#d09058')+limb([(36,130),(46,200),(42,270)],30,'#ffd9a0','#d09058')+shoe(-42,290,'#e2559a',-1)+shoe(40,290,'#e2559a')
    for a,l in[(-58,150),(-36,196),(-14,226),(10,230),(34,200),(56,154)]:
        r=math.radians(a); tx,ty=math.sin(r)*l,-170-math.cos(r)*l; o+=P(f'M{math.sin(r)*20-26},-176 Q{tx*.55-30},{(-170+ty)/2-18} {tx},{ty} Q{tx*.55+34},{(-170+ty)/2+6} {math.sin(r)*20+26},-172Z','#46a34a' if abs(a)%4 else '#5fbf4f',8)
    if g: o+=limb([(124,-30),(214,-40),(222,-140)],32,'#ffd9a0','#d09058')+hand(222,-160,'#ffd9a0',10)+limb([(-124,-30),(-210,-20),(-214,-116)],32,'#ffd9a0','#d09058')+hand(-214,-136,'#ffd9a0',-10)
    else: o+=limb([(124,-20),(196,36),(130,72)],32,'#ffd9a0','#d09058')+hand(112,74,'#ffd9a0',-90)+limb([(-124,-20),(-196,36),(-130,72)],32,'#ffd9a0','#d09058')+hand(-112,74,'#ffd9a0',90)
    o+=f'<clipPath id="an{x}{op}"><path d="{b}"/></clipPath>'+P(b,'#ffc02e',11)+f'<g clip-path="url(#an{x}{op})">'+''.join(f'<path d="M{k},-220 l260,400 M{-k},-220 l-260,400" stroke="#c9781c" stroke-width="6" opacity=".75"/>' for k in range(-420,200,54))+S('M138,-10 C134,90 78,150 0,152 C-40,150 -80,130 -106,96 C0,120 96,40 96,-160 C130,-130 140,-70 138,-10Z','#b5591a',.45)+S('M-118,-110 C-130,-60 -130,-10 -118,40 C-98,-10 -96,-80 -78,-150 C-96,-146 -110,-130 -118,-110Z','#fff0a0',.7)+'</g>'
    o+=f'<ellipse cx="0" cy="-38" rx="98" ry="82" fill="#ffd77a" opacity=".85"/>'+eyes(0,-66,44,31,True,-10,-6)+mouth(0,16,op,.86,'#8a1040')
    o+=f'<path d="M-122,-120 C-60,-150 60,-150 122,-120" fill="none" stroke="#ff5aa8" stroke-width="22"/><path d="M-122,-120 C-60,-150 60,-150 122,-120" fill="none" stroke="#ffd0e8" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>'
    return f'<g transform="translate({x} 420)">{o}</g>'
def poing(x,op,pose,pel):
    F,FS,SK,SS='#b98a5a','#7d5636','#f3b9a4','#cf8574'; o=''
    o+=P('M96,120 C190,130 214,60 184,6 C176,-10 158,0 166,16 C186,60 164,96 90,84Z',F,8)
    o+=limb([(-50,130),(-108,170),(-70,212)],38,F,FS)+limb([(50,130),(108,170),(70,212)],38,F,FS)+E(-84,218,40,18,SK,8)+E(84,218,40,18,SK,8)
    o+=P('M0,-10 C76,-10 102,50 98,120 C94,180 50,204 0,204 C-50,204 -94,180 -98,120 C-102,50 -76,-10 0,-10Z',F,10)+S('M98,120 C94,180 50,204 0,204 C-20,203 -38,199 -54,191 C20,190 70,130 66,14 C92,40 101,80 98,120Z',FS,.55)+E(0,120,56,66,'#ecd0a4',0)
    for sx in(-1,1): o+=E(sx*142,-128,46,52,SK,9)+E(sx*142,-124,24,30,SS,0)
    head='M0,-262 C98,-264 148,-196 142,-122 C138,-50 74,-8 0,-8 C-74,-8 -138,-50 -142,-122 C-148,-196 -98,-264 0,-262Z'
    o+=P(head,F,11)+S('M142,-122 C138,-50 74,-8 0,-8 C-30,-8 -60,-15 -86,-28 C20,-30 108,-90 92,-234 C130,-206 145,-166 142,-122Z',FS,.5)
    o+=P('M-22,-258 C-34,-300 -10,-306 -6,-282 C4,-316 30,-300 20,-260','#d3a671',8)
    o+=P('M0,-196 C34,-226 104,-206 104,-140 C104,-96 88,-26 0,-26 C-88,-26 -104,-96 -104,-140 C-104,-206 -34,-226 0,-196Z',SK,7)+S('M104,-140 C104,-96 88,-26 0,-26 C-20,-26 -38,-30 -52,-36 C30,-40 78,-100 74,-204 C94,-190 104,-166 104,-140Z',SS,.45)
    for sx in(-1,1): o+=E(sx*46,-132,29,34,'#fffdf4',7)+f'<circle cx="{sx*44}" cy="-126" r="20" fill="{INK}"/><circle cx="{sx*44-8}" cy="-136" r="8" fill="#fff"/><circle cx="{sx*44+7}" cy="-118" r="4" fill="#fff"/>'+P(f'M{sx*26},{-184 if not pel else -188} L{sx*70},{-172 if not pel else -190}','none',11)
    o+=P('M-9,-92 q3,6 0,10 M9,-92 q-3,6 0,10','none',6)
    o+=(P('M-26,-66 C-10,-74 12,-74 26,-66 C24,-38 10,-32 0,-32 C-12,-32 -24,-40 -26,-66Z','#8a2030',7)+S('M-14,-42 C-4,-52 8,-52 16,-42 C8,-34 -6,-34 -14,-42Z','#ff8d8d')) if op else (P('M-22,-58 C-8,-46 10,-46 24,-60','none',7) if pel else P('M-22,-52 C-8,-64 10,-64 22,-52','none',7))
    if pel: # serre la peluche
        T,TS='#e8702a','#a8431a'
        o+=E(6,96,52,60,T,8)+E(6,22,46,42,T,8)+E(6,30,30,26,'#f7d3a8',6)+f'<circle cx="-6" cy="22" r="5" fill="{INK}"/><circle cx="18" cy="22" r="5" fill="{INK}"/>'+P('M-4,38 q10,8 20,0','none',5)+limb([(44,80),(96,118),(66,160)],20,T,TS)+limb([(-34,80),(-84,130),(-50,164)],20,T,TS)+P('M52,120 l26,-4 l4,20 l-26,4Z','#fff',5)
        o+=limb([(-84,40),(-60,96),(6,92)],34,F,FS)+limb([(84,40),(66,110),(4,118)],34,F,FS)+E(16,92,20,16,SK,7)+E(-8,118,20,16,SK,7)
    elif pose==2: o+=E(0,100,58,58,'#9b9aa6',10)+P('M-26,100 l18,20 l36,-42','none',12)+limb([(-84,40),(-150,10),(-150,-50)],34,F,FS)+E(-150,-62,22,22,SK,7)+limb([(84,40),(72,120),(30,130)],34,F,FS)+E(24,132,20,16,SK,7)
    else: o+=E(0,100,58,58,'#9b9aa6',10)+f'<path d="M-40,120 a58,58 0 0 0 92,8 a70,70 0 0 1 -92,-8Z" fill="#6d6c7c"/>'+P('M-26,100 l18,20 l36,-42','none',12)+limb([(-84,40),(-86,108),(-40,128)],34,F,FS)+limb([(84,40),(86,108),(40,128)],34,F,FS)+E(-38,130,20,17,SK,7)+E(38,130,20,17,SK,7)
    return f'<g transform="translate({x} 380)">{o}</g>'
def peindre(im):
    # matière gouache : grain large + lumière en haut à gauche, pour coller au rendu peint du jeu
    import numpy as np, cv2; a=np.array(im).astype(np.float32); H,W=a.shape[:2]; rg=np.random.default_rng(4); n=sum(cv2.resize(rg.normal(0,1,(max(2,H//k),max(2,W//(k*2)))).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*w for k,w in((90,.030),(28,.028),(8,.020)))
    yy=np.linspace(1.07,.84,H)[:,None]; a[...,:3]=np.clip(a[...,:3]*(yy+n)[...,None],0,255); a[...,:3]=np.clip(a[...,:3]*np.array([.97,.95,.96]),0,255); import PIL.Image as I; return I.fromarray(a.astype(np.uint8),'RGBA')
def page(body,w,h,out,bg):
    open(out+'.html','w',encoding='utf-8').write(f'<body style="margin:0;background:transparent;overflow:hidden"><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg></body>')
    raw=os.path.abspath(out+'.png'); subprocess.run([r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe','--headless=new','--disable-gpu','--hide-scrollbars','--default-background-color=00000000',f'--user-data-dir={os.path.abspath("edgeprof")}',f'--window-size={w},{h+90}',f'--screenshot={raw}','file:///'+os.path.abspath(out+'.html').replace('\\','/')],capture_output=True,timeout=40)
    import PIL.Image as I; peindre(I.open(raw).convert('RGBA').crop((0,0,w,h))).save(raw)
page(''.join(fraisio(290+i*1000,i==1,i==1)+ananas(700+i*1000,i==2,i==2) for i in range(3)),3000,740,'npc_fraise','')
page(''.join(poing(260+i*520,i>0,i,False) for i in range(3)),1560,640,'npc_poing','#00ff00')
page(''.join(poing(260+i*520,i>0,i,True) for i in range(3)),1560,640,'npc_poing2','#00ff00')
