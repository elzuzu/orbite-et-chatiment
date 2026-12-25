import sys,glob
from PIL import Image
a=sys.argv; out=a[1]; cols=int(a[2]); w=int(a[3]); fs=[f for p in a[4:] for f in sorted(glob.glob(p))]
ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]; h=max(i.height for i in ims); S=Image.new('RGB',(cols*w,((len(ims)-1)//cols+1)*h))
for k,i in enumerate(ims): S.paste(i,((k%cols)*w,(k//cols)*h))
S.save(out,quality=88); print(fs)
