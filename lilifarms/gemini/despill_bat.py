"""Retire les restes de magenta (entre les poutres, etc.) des sprites img/b/<noms>.webp"""
import sys, numpy as np
from PIL import Image
for k in sys.argv[1:]:
    p=f'img/b/{k}.webp';a=np.array(Image.open(p).convert('RGBA')).astype(int)
    r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    m=np.minimum(r,b)-g
    pink=(np.abs(r-b)<70)
    al[(m>70)&pink]=0
    soft=(m>25)&(m<=70)&pink
    al[soft]=(al[soft]*(70-m[soft])/45).astype(int)
    for c in (0,2): a[...,c]=np.where((m>15)&pink,np.minimum(a[...,c],g+15),a[...,c])
    a[...,3]=al
    Image.fromarray(a.clip(0,255).astype('uint8')).save(p,quality=90)
    print(k,'ok')
