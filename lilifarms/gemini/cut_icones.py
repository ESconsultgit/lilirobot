"""Découpe une planche d'icônes en grille (rangées de gauche à droite).
Usage : python3 gemini/cut_icones.py <planche> <dossier> <taille> nom1,nom2,...;nom6,...
(une rangée par groupe séparé par ;). Écrit <dossier>/<nom>.webp"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src,dst,size,spec=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]
ROWS=[r.split(',') for r in spec.split(';')]
a=np.asarray(Image.open(src).convert('RGB')).astype(float)
d=np.abs(a-[255,0,255]).sum(2);al=np.clip((d-70)/110,0,1)
m=(al<1)&(al>0);a[...,0]=np.where(m,np.minimum(a[...,0],a[...,1]+50),a[...,0]);a[...,2]=np.where(m,np.minimum(a[...,2],a[...,1]+50),a[...,2])
rgba=np.dstack([a,al*255]).clip(0,255).astype(np.uint8)
H,W=al.shape;nr=len(ROWS)
# rangées : bandes horizontales séparées par du fond
prof=(al>0.3).sum(1)>0;bands=[];y=0
while y<H:
    if prof[y]:
        y0=y
        while y<H and prof[y]:y+=1
        bands.append((y0,y))
    y+=1
bands=[b for b in bands if b[1]-b[0]>12]
# fusionne les bandes trop nombreuses (objets en plusieurs morceaux verticaux)
while len(bands)>nr:
    gaps=[bands[i+1][0]-bands[i][1] for i in range(len(bands)-1)];i=int(np.argmin(gaps));bands[i:i+2]=[(bands[i][0],bands[i+1][1])]
assert len(bands)==nr,(len(bands),nr)
import os;os.makedirs(dst,exist_ok=True)
for (y0,y1),names in zip(bands,ROWS):
    band=al[y0:y1]>0.3;col=band.sum(0)>0;segs=[];x=0
    while x<W:
        if col[x]:
            x0=x
            while x<W and col[x]:x+=1
            segs.append((x0,x))
        x+=1
    segs=[s for s in segs if s[1]-s[0]>8]
    while len(segs)>len(names):
        gaps=[segs[i+1][0]-segs[i][1] for i in range(len(segs)-1)];i=int(np.argmin(gaps));segs[i:i+2]=[(segs[i][0],segs[i+1][1])]
    assert len(segs)==len(names),(names,len(segs))
    for (x0,x1),n in zip(segs,names):
        im=Image.fromarray(rgba[y0:y1,x0:x1]);im=im.crop(im.getbbox());im.thumbnail((size,size),Image.LANCZOS)
        im.save(f'{dst}/{n}.webp',quality=90);print(n,im.size)
