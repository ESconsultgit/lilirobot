"""Enlève le magenta resté dans les fines branches (img/r/*.webp)."""
import glob, numpy as np
from PIL import Image
for f in glob.glob('img/r/*.webp'):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float)
    r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    mag=np.clip((np.minimum(r,b)-g-10)/50,0,1)*(np.minimum(r,b)>70)   # 1 = magenta pur
    al=al*(1-mag*0.35)
    # couleur : on tire vers un brun d'écorce
    for c,v in zip((0,1,2),(92,66,48)):a[...,c]=a[...,c]*(1-mag)+v*mag
    a[...,3]=al
    Image.fromarray(a.clip(0,255).astype(np.uint8)).save(f,quality=90)
print('ok')
