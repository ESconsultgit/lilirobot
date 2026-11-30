"""Détoure un personnage légendaire sur fond vert entouré d'un halo (rayons, cercle lumineux, étincelles) :
remplissage depuis les bords à travers le vert et le halo, arrêté par le contour sombre du personnage.
python3 cut_aura.py <source.jpg> <sortie.webp> <taille> <halo: gold|ice|silver> [x0,y0,x1,y1 …]"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
from cut import trim, fit
src,out,box,kind=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]
a=np.array(Image.open(src).convert('RGB')).astype(float)
r,g,b=a[...,0],a[...,1],a[...,2];L=r+g+b
green=(g-np.maximum(r,b))>15
if kind=='gold':halo=(r>180)&(g>170)&((r-g)<45)&(b>55)
elif kind=='ice':halo=(L>420)&(b>=r-5)&(g>=r-15)
elif kind=='green':halo=(g-np.maximum(r,b))>6
else:halo=(L>420)&(np.abs(r-b)<40)
passable=green|halo|((L>380)&(g>=r-12)&(g>b-60))
lab,n=ndimage.label(passable)
border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bg=ndimage.binary_dilation(np.isin(lab,list(border)),iterations=1)
fg=ndimage.binary_opening(~bg,iterations=2)
lab2,n2=ndimage.label(fg);sz=ndimage.sum(fg,lab2,range(1,n2+1));fg=lab2==(np.argmax(sz)+1)
fg=ndimage.binary_fill_holes(fg)
# zones à garder quoi qu'il arrive (x0,y0,x1,y1 en pixels de la source), ex. un diamant clair au milieu d'un trident
for bx in sys.argv[5:]:
  x0,y0,x1,y1=map(int,bx.split(','));fg[y0:y1,x0:x1]|=~green[y0:y1,x0:x1]
if len(sys.argv)>5:
  lab3,n3=ndimage.label(fg);sz3=ndimage.sum(fg,lab3,range(1,n3+1));fg=lab3==(np.argmax(sz3)+1)
al=ndimage.gaussian_filter(fg.astype(float),0.8)
a[...,1]=np.where(al<0.99,np.minimum(g,np.maximum(r,b)),g)
im=Image.fromarray(np.dstack([a.clip(0,255),al*255]).astype(np.uint8),'RGBA')
p=fit(trim(im),box);p.save(out,'WEBP',quality=88,method=6);print(out,p.size)
