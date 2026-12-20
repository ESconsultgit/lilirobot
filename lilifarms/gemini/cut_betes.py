"""Découpe la planche des bêtes (2 rangées de 5) en img/a/<nom>.webp + img/a/betes.json"""
import json, numpy as np
from PIL import Image
from scipy import ndimage
NOMS=[['vache','bbb','porc','brebis','poule'],['veau','veauB','porcelet','agneau','coq']]
a=np.asarray(Image.open('gemini/sources/betes.jpg').convert('RGB')).astype(float)
d=np.abs(a-[255,0,255]).sum(2);al=np.clip((d-70)/110,0,1)
m=(al<1)&(al>0);a[...,0]=np.where(m,np.minimum(a[...,0],a[...,1]+50),a[...,0]);a[...,2]=np.where(m,np.minimum(a[...,2],a[...,1]+50),a[...,2])
rgba=np.dstack([a,al*255]).clip(0,255).astype(np.uint8)
lab,n=ndimage.label(ndimage.binary_dilation(al>0.3,iterations=6))
objs=[(s,(lab[s]==i+1).sum()) for i,s in enumerate(ndimage.find_objects(lab))]
objs=[o for o,sz in objs if sz>3000]
H=al.shape[0];rows=[sorted([o for o in objs if (o[0].start+o[0].stop)/2<H/2],key=lambda o:o[1].start),sorted([o for o in objs if (o[0].start+o[0].stop)/2>=H/2],key=lambda o:o[1].start)]
out={}
for r in range(2):
    assert len(rows[r])==5,len(rows[r])
    for c,o in enumerate(rows[r]):
        sub=rgba[o].copy();im=Image.fromarray(sub);bb=im.getbbox();im=im.crop(bb)
        import os;os.makedirs('img/ag',exist_ok=True);im.copy().resize((round(im.width*min(1,420/im.height)),min(420,im.height)),Image.LANCZOS).save(f'img/ag/{NOMS[r][c]}.webp',quality=88);h=im.height;im=im.resize((max(1,round(im.width*160/h)),160),Image.LANCZOS) if h>160 else im
        im.save(f'img/a/{NOMS[r][c]}.webp',quality=90);out[NOMS[r][c]]=[im.width,im.height];print(NOMS[r][c],im.size)
json.dump(out,open('img/a/betes.json','w'))
