// ================= DESSIN =================
const cv=document.getElementById('cv');let ctx=cv.getContext('2d');const gcv=document.createElement('canvas'),gctx=gcv.getContext('2d');let gKey='';
let W=0,H=0,DPR=1;const cam={x:0,y:0,z:0.9};
let speed=1,paused=false,sel=0,PROF=null,PID=null,lastSave=0,tnow=0;
const $=s=>document.querySelector(s);
const fmt=n=>Math.round(n).toLocaleString('fr-FR');
const money=n=>{const a=Math.abs(n);return(n<0?'−':'')+(a>=1e6?(a/1e6).toFixed(2).replace('.',',')+' M':a>=1e5?Math.round(a/1e3)+' k':fmt(a));};
function resize(){const oW=W||0,oH=H||0;DPR=Math.min(2.5,window.devicePixelRatio||1);W=window.innerWidth;H=window.innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 if(typeof cam!=='undefined'&&cam&&oW>0&&oH>0&&(oW!==W||oH!==H)){cam.x+=(W-oW)/2;cam.y+=(H-oH)/2;}}
window.addEventListener('resize',resize);resize();
const P2=(fx,fy)=>[((fx-fy)*TW/2)*cam.z+cam.x,((fx+fy)*TH/2)*cam.z+cam.y];
function s2t(sx,sy){const wx=(sx-cam.x)/cam.z/(TW/2),wy=(sy-cam.y)/cam.z/(TH/2);return[Math.floor((wx+wy)/2),Math.floor((wy-wx)/2)];}
function clampCam(){if(!W||!H)return;const z=cam.z,hw=N*TW/2*z,hh=N*TH/2*z;const cx=cam.x,cy=cam.y+hh;
 const mx=Math.max(0,hw-W*0.4),my=Math.max(0,hh-H*0.4);const nx=clamp(cx,W/2-mx,W/2+mx),ny=clamp(cy,H/2-my,H/2+my);cam.x=nx;cam.y=ny-hh;}
function focus(fx,fy,z){if(z)cam.z=z;const p=[((fx-fy)*TW/2)*cam.z,((fx+fy)*TH/2)*cam.z];cam.x=W/2-p[0];cam.y=H/2-p[1];}
function centerCam(){focus(YARD.x+YARD.w/2,YARD.y+YARD.h/2+3,clamp(Math.min(W,H)/620,0.55,1.3));}
function hash(i){let h=Math.imul(i+1,2654435761)>>>0;h=(h^(h>>>15))>>>0;return(h%1000)/1000;}
function hexRgb(h){const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255];}
function mix(a,b,t){const A=hexRgb(a),B=hexRgb(b);t=clamp(t,0,1);return`rgb(${A[0]+(B[0]-A[0])*t|0},${A[1]+(B[1]-A[1])*t|0},${A[2]+(B[2]-A[2])*t|0})`;}
function shade(hex,f){const[r0,g0,b0]=hexRgb(hex);let r=r0,g=g0,b=b0;if(f<1){r*=f;g*=f;b*=f;}else{r+=(255-r)*(f-1);g+=(255-g)*(f-1);b+=(255-b)*(f-1);}return`rgb(${r|0},${g|0},${b|0})`;}
function diamond(x0,y0,x1,y1,fill){const a=P2(x0,y0),b=P2(x1,y0),c=P2(x1,y1),d=P2(x0,y1);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
function box(x0,y0,w,d,h,col,roof,roofCol){
 const z=cam.z,hz=h*z;const A=P2(x0,y0),B=P2(x0+w,y0),C=P2(x0+w,y0+d),D=P2(x0,y0+d);
 ctx.beginPath();ctx.moveTo(D[0],D[1]);ctx.lineTo(C[0],C[1]);ctx.lineTo(C[0],C[1]-hz);ctx.lineTo(D[0],D[1]-hz);ctx.closePath();ctx.fillStyle=shade(col,0.74);ctx.fill();
 ctx.beginPath();ctx.moveTo(C[0],C[1]);ctx.lineTo(B[0],B[1]);ctx.lineTo(B[0],B[1]-hz);ctx.lineTo(C[0],C[1]-hz);ctx.closePath();ctx.fillStyle=shade(col,0.88);ctx.fill();
 if(roof){// toit à deux pans, faîte dans l'axe x
  const rc=roofCol||'#b8483d',rh=roof*z;const L=P2(x0,y0+d/2),R=P2(x0+w,y0+d/2);
  ctx.fillStyle=shade(rc,1.05);ctx.beginPath();ctx.moveTo(A[0],A[1]-hz);ctx.lineTo(B[0],B[1]-hz);ctx.lineTo(R[0],R[1]-hz-rh);ctx.lineTo(L[0],L[1]-hz-rh);ctx.closePath();ctx.fill();
  ctx.fillStyle=shade(rc,0.82);ctx.beginPath();ctx.moveTo(D[0],D[1]-hz);ctx.lineTo(C[0],C[1]-hz);ctx.lineTo(R[0],R[1]-hz-rh);ctx.lineTo(L[0],L[1]-hz-rh);ctx.closePath();ctx.fill();
  ctx.fillStyle=shade(col,0.95);ctx.beginPath();ctx.moveTo(C[0],C[1]-hz);ctx.lineTo(B[0],B[1]-hz);ctx.lineTo(R[0],R[1]-hz-rh);ctx.closePath();ctx.fill();
  return[(L[0]+R[0])/2,(L[1]+R[1])/2-hz-rh];}
 ctx.beginPath();ctx.moveTo(A[0],A[1]-hz);ctx.lineTo(B[0],B[1]-hz);ctx.lineTo(C[0],C[1]-hz);ctx.lineTo(D[0],D[1]-hz);ctx.closePath();ctx.fillStyle=shade(col,1.1);ctx.fill();
 return[(A[0]+C[0])/2,(A[1]+C[1])/2-hz];}
function cyl(fx,fy,r,h,col,top){const z=cam.z,c=P2(fx,fy),rx=r*TW*z*0.7,ry=rx*TH/TW,hz=h*z;
 ctx.fillStyle=shade(col,0.8);ctx.beginPath();ctx.ellipse(c[0],c[1],rx,ry,0,0,Math.PI);ctx.lineTo(c[0]-rx,c[1]-hz);ctx.ellipse(c[0],c[1]-hz,rx,ry,0,Math.PI,0,true);ctx.closePath();ctx.fill();
 const g=ctx.createLinearGradient(c[0]-rx,0,c[0]+rx,0);g.addColorStop(0,shade(col,0.75));g.addColorStop(0.45,shade(col,1.12));g.addColorStop(1,shade(col,0.7));
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(c[0]-rx,c[1]);ctx.ellipse(c[0],c[1],rx,ry,0,Math.PI,0,true);ctx.lineTo(c[0]+rx,c[1]-hz);ctx.ellipse(c[0],c[1]-hz,rx,ry,0,0,Math.PI,true);ctx.closePath();ctx.fill();
 ctx.fillStyle=top||shade(col,1.15);ctx.beginPath();ctx.ellipse(c[0],c[1]-hz,rx,ry,0,0,Math.PI*2);ctx.fill();return[c[0],c[1]-hz];}
function emoji(e,x,y,size){ctx.font=`${size}px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e,x,y);}
function label(t,x,y,size){ctx.font=`700 ${size}px 'Baloo 2',sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.strokeText(t,x,y);ctx.fillStyle='#23324a';ctx.fillText(t,x,y);}
// ---------- aspect des champs
const SOILC={limon:'#8d5e36',argile:'#7a5033',sable:'#a98258'};
function lookNow(id){const P=S.P[id];if(P.own)return lookOf(P,id);return npcLook(id);}
function lookOf(P,id){
 if(P.kind==='verger')return{g:'orch',o:P.orch,s:orchState(P),dis:P.dis||0};
 if(P.kind==='pre')return P.cut>0?{g:'cut',dry:P.dry}:{g:'grass',h:P.herb};
 if(P.crop)return{g:P.gr<0.06?'sown':'crop',c:P.crop,gr:P.gr,weed:P.weed};
 if(P.st==='lab')return{g:'plow'};if(P.st==='dech')return{g:'dech'};if(P.st==='herse')return{g:'harrow'};
 return{g:'stub',straw:P.straw>0.5,prev:P.prev};}
// aspect des arbres du verger : j = jeunes, h = hiver, f = fleurs, m = fruits, v = feuilles
function orchState(P){const m=month(),o=ORCH[P.orch];if((P.age||0)<12)return'j';if(m===11||m<=1)return'h';if(m===2)return'h';if(m===3)return'f';
 if(o&&!P.picked&&m<=o.rec[o.rec.length-1])return'm';return m===10?'h':'v';}
function lookAfter(j){const P=S.P[j.pid];if(j.hand)return null;
 switch(j.act){case'labour':return{g:'plow'};case'dech':return{g:'dech'};case'herse':return{g:'harrow'};case'semis':return{g:'sown',c:j.crop};
  case'recolte':return{g:'stub',straw:!!CROPS[P.crop].st,prev:P.crop};case'presse':return P.kind==='pre'?{g:'grass',h:0.4}:{g:'stub',prev:P.prev};
  case'fauche':return{g:'cut',dry:0};case'autochar':return{g:'grass',h:0.4};case'fane':return{g:'cut',dry:P.dry+12,fan:1};}
 return null;}
function npcLook(id){const pc=PRC(id),P=S.P[id];
 if(P.kind==='pre'){const ph=(month()+S.dim/S.dpm+pc.ph*2)%12;return ph>5.3&&ph<5.8?{g:'cut',dry:10}:{g:'grass',h:month()>=3&&month()<=9?2.4:1.4};}
 const c=CROPS[pc.npc],s=c.sow[0]+pc.ph*0.6;const mf=month()+S.dim/S.dpm+0.25;const ts=((mf-s)%12+12)%12;
 if(ts<c.m){const gr=ts/c.m;return gr<0.06?{g:'sown',c:pc.npc}:{g:'crop',c:pc.npc,gr:Math.min(1.05,gr+0.05),weed:0};}
 const after=ts-c.m,toSow=12-ts;
 if(toSow<0.35)return{g:'harrow'};if(toSow<0.9)return{g:'plow'};if(after<0.5)return{g:'stub',straw:!!c.st&&after<0.25,prev:pc.npc};return{g:'stub',prev:pc.npc};}
function cropCol(c,gr){const C=CROPS[c],k=C.col;
 if(c==='colza'&&gr>0.7&&gr<0.86)return'#f2d421';
 if(gr<0.3)return mix('#8d6a45',k[0],gr/0.3);if(gr<0.7)return mix(k[0],k[1],(gr-0.3)/0.4);if(gr<1)return mix(k[1],k[2],(gr-0.7)/0.3);return mix(k[2],k[3],Math.min(1,(L_RIPE[c]||0)+(gr-1)*6));}
const L_RIPE={colza:0.7,maisg:0.5,pdt:0.6};
function rows(x,y,col,n,w){const z=cam.z;ctx.strokeStyle=col;ctx.lineWidth=Math.max(1,w*z);ctx.beginPath();for(let k=1;k<=n;k++){const o=k/(n+1);const a=P2(x+0.04,y+o),b=P2(x+0.96,y+o);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);}ctx.stroke();}
// ---------- textures Gemini des champs (img/t/<nom>.webp, 256 px = 2 × 2 cases, rangs dans l'axe x)
const TEXN=['chaume','laboure','herse','seme','ble-vert','ble-mur','orge-mur','mais','colza-fleur','colza-mur','betterave','pdt','herbe-haute','herbe-fauchee','foin','herbe-rase'];
const TEX={};for(const k of TEXN){const im=new Image();im.onload=()=>{try{TEX[k]=ctx.createPattern(im,'repeat');}catch(e){}};im.onerror=()=>{};im.src='img/t/'+k+'.webp?v=1';}
let texM=null;
function texMatrix(){const z=cam.z,s=1/128;const M2=new DOMMatrix([-(TW/2)*z*s,(TH/2)*z*s,(TW/2)*z*s,(TH/2)*z*s,cam.x,cam.y]);return M2;}
const mixT=(a,b,t)=>t<=0?[[a,1]]:t>=1?[[b,1]]:[[a,1],[b,t]];
// quelles textures pour l'aspect L (avec un fondu entre deux stades)
function texFor(L){const st=(a,b,t0,t1,g)=>mixT(a,b,clamp((g-t0)/(t1-t0),0,1));
 switch(L.g){case'orch':return[['herbe-rase',1]];case'grass':return st('herbe-rase','herbe-haute',0.8,2.8,L.h);case'cut':return st('herbe-fauchee','foin',4,24,L.dry);
  case'stub':return[[L.prev&&!CROPS[L.prev]?.st?'herse':'chaume',1]];case'plow':return[['laboure',1]];case'dech':return[['herse',1],['chaume',0.35]];case'harrow':return[['herse',1]];case'sown':return[['seme',1]];
  case'crop':{const g=L.gr,c=L.c;
   if(c==='ble'||c==='orge'||c==='orgeP'){if(g<0.6)return st('seme','ble-vert',0.08,0.5,g);return st('ble-vert',c==='ble'?'ble-mur':'orge-mur',0.82,1,g);}
   if(c==='colza'){if(g<0.62)return st('seme','ble-vert',0.08,0.5,g);if(g<0.88)return st('ble-vert','colza-fleur',0.62,0.72,g);return st('colza-fleur','colza-mur',0.86,1,g);}
   if(c==='mais'||c==='maisg'){if(g<0.95)return st('seme','mais',0.1,0.55,g);return c==='maisg'?st('mais','orge-mur',0.95,1.1,g).map(q=>[q[0],q[0]==='orge-mur'?q[1]*0.6:q[1]]):[['mais',1]];}
   if(c==='bett'||c==='carotte')return st('seme','betterave',0.1,0.5,g);
   if(c==='pdt'||c==='poireau')return st('seme','pdt',0.1,0.5,g);
   if(c==='herbe')return st('seme','herbe-rase',0.1,0.9,g);}}
 return null;}
function diamondPath(x,y){const a=P2(x,y),b=P2(x+1,y),c=P2(x+1,y+1),d=P2(x,y+1);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();}
function drawFieldTex(x,y,i,L){const T=texFor(L);if(!T)return false;for(const[k]of T)if(!TEX[k])return false;
 diamondPath(x,y);for(const[k,al]of T){const pt=TEX[k];pt.setTransform(texM);ctx.globalAlpha=al;ctx.fillStyle=pt;ctx.fill();}ctx.globalAlpha=1;
 const h=hash(i)*0.06-0.03;if(h){ctx.fillStyle=h>0?`rgba(255,255,255,${h})`:`rgba(0,0,0,${-h})`;ctx.fill();}
 if(L.g==='crop'&&L.weed>0.35&&cam.z>0.6){ctx.fillStyle='#d94f8a';for(let k=0;k<3;k++){const c=P2(x+hash(i+k)*0.9+0.05,y+hash(i+k+9)*0.9+0.05);ctx.fillRect(c[0]-1,c[1]-1,2.4,2.4);}}
 return true;}
function drawField(x,y,i,L,soil){if(drawFieldTex(x,y,i,L))return;const z=cam.z,h=hash(i)*0.06-0.03;const sc=SOILC[soil]||'#8d5e36';let base,line=null,n=4,lw=1.2;
 switch(L.g){
  case'grass':base=mix('#9bd36e','#5ea83c',clamp(L.h/3.5,0,1));break;
  case'orch':base='#8fce64';break;
  case'cut':base=mix('#a8d47a','#d9cf86',clamp(L.dry/24,0,1));line=mix('#86bd57','#c8b860',clamp(L.dry/24,0,1));n=3;lw=2.6;break;
  case'stub':base='#d8c48a';line=L.straw?'#efdc8e':'#c3a96a';lw=L.straw?3:1;n=L.straw?3:5;if(L.prev&&!CROPS[L.prev]?.st){base=mix(sc,'#b5996a',0.35);line=shade(sc,0.85);lw=1;}break;
  case'plow':base=sc;line=shade(sc,0.72);n=6;lw=1.6;break;
  case'dech':base=shade(sc,1.12);line=shade(sc,0.85);n=4;lw=1.2;break;
  case'harrow':base=shade(sc,0.95);break;
  case'sown':base=shade(sc,0.98);line='rgba(120,180,70,.55)';n=5;lw=1;break;
  case'crop':base=cropCol(L.c,L.gr);line=shade(base.startsWith('#')?base:'#6fb23c',0.85);if(base.startsWith('rgb'))line='rgba(0,0,0,.13)';n=CROPS[L.c].tall||L.c==='bett'||L.c==='pdt'?4:6;lw=L.gr<0.5?2:1.2;
   if(L.weed>0.35)line='rgba(60,120,40,.6)';break;
  default:base='#8fce64';}
 diamond(x,y,x+1,y+1,base);if(h)diamond(x,y,x+1,y+1,h>0?`rgba(255,255,255,${h})`:`rgba(0,0,0,${-h})`);
 if(line&&z>0.35)rows(x,y,line,n,lw);
 if(L.g==='crop'&&L.weed>0.35&&z>0.6){ctx.fillStyle='#d94f8a';for(let k=0;k<3;k++){const c=P2(x+hash(i+k)*0.9+0.05,y+hash(i+k+9)*0.9+0.05);ctx.fillRect(c[0]-1,c[1]-1,2.4,2.4);}}
}
// ---------- objets
const BLH={maison:16,hangar:20,grange:22,silo:0,moulin:26,atelier:14,etable:16,traite:12,tank:0,melange:0,couloir:6,fosse:0,fumiere:4,magasin:14,etableV:15,porcherie:12,poulailler:11,bergerie:12};
const ROOF={maison:'#b8483d',hangar:'#8d9aa6',grange:'#9a4a32',moulin:'#7b5a3a',atelier:'#6f7b86',etable:'#9c3d33',traite:'#7a8590',magasin:'#e0569b',etableV:'#8a4a2c',porcherie:'#b8483d',poulailler:'#c07a2a',bergerie:'#7a6a50'};
//SPR-START (généré par gemini/cut_bat.py : [largeur, hauteur, x de la pointe du bas, cases, pente])
const SPR=__SPR__;
//SPR-END
// images chargées seulement quand on en a besoin (pas toutes au démarrage)
function lazyImgs(tbl,dir){return new Proxy({},{get(t,k){if(typeof k!=='string')return undefined;if(!t[k]){const m=tbl[k];if(!m)return undefined;const im=new Image();im.src=dir+k+'.webp?v='+m[0]+'x'+m[1];t[k]=im;}return t[k];}});}
const BIMG=lazyImgs(SPR,'img/b/');
// image Gemini d'un bâtiment : la pointe du bas de sa dalle sur le coin bas de sa place
function bSprite(k,x,y){const m=SPR[k],im=BIMG[k];if(!m||!im||!im.complete||!im.naturalWidth)return null;
 const[w,h,ax,s,sl]=m;const z=cam.z,sx=TW*z/256,vf=(TH/TW)/sl;const p=P2(x+s,y+s);const dw=w*sx,dh=h*sx*vf;
 ctx.drawImage(im,p[0]-ax*sx,p[1]-dh,dw,dh);return[p[0],p[1]-dh];}
function drawBld(k){const b=BLD[k],lv=S.bld[k]||0;const[dx,dy,w,d]=b.at;const x=YARD.x+dx,y=YARD.y+dy;
 if(lv){const key=SPR[k+'-'+lv]?k+'-'+lv:k;const top=bSprite(key,x,y);if(top){if(cam.z>0.55&&k!=='maison'&&lv>1){label('★'.repeat(lv-1),top[0],top[1]+10*cam.z,clamp(11*cam.z,9,14));}return;}}
 if(!lv){ctx.setLineDash([4,4]);ctx.strokeStyle='rgba(255,255,255,.7)';const a=P2(x+0.1,y+0.1),bb=P2(x+w-0.1,y+0.1),c=P2(x+w-0.1,y+d-0.1),e=P2(x+0.1,y+d-0.1);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(bb[0],bb[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(e[0],e[1]);ctx.closePath();ctx.stroke();ctx.setLineDash([]);
  if(cam.z>0.7){const m=P2(x+w/2,y+d/2);ctx.globalAlpha=0.55;emoji(b.e,m[0],m[1],14*cam.z);ctx.globalAlpha=1;}return;}
 const z=cam.z;let top;
 if(k==='silo'){const n=Math.min(4,lv);for(let s=0;s<n;s++){const sx=x+0.5+(s%2),sy=y+0.5+(s>>1)*0.9;top=cyl(sx,sy,0.36,36+lv*4,'#cfd6dc','#e4e9ee');}}
 else if(k==='tank'){top=cyl(x+0.5,y+0.5,0.32,12+lv*3,'#e6edf3');}
 else if(k==='melange'){top=box(x+0.2,y+0.2,0.6,0.6,10,'#e3743a');}
 else if(k==='fosse'){const r=0.42+lv*0.18;top=cyl(x+1,y+1,Math.min(0.95,r),8,'#8a8f7a','#6d6a3a');}
 else if(k==='couloir'){top=box(x+0.1,y+0.1,w-0.2,d-0.2,6,'#a9b3a0');const f=clamp(S.stock.ensil/cap('couloir'),0,1);if(f>0.02)box(x+0.3,y+0.3,w-0.6,d-0.6,6+f*12,'#e8f0f0');}
 else if(k==='fumiere'){box(x+0.1,y+0.1,w-0.2,d-0.2,4,'#9d9d95');const f=clamp(S.stock.fumier/cap('fumiere'),0,1);if(f>0.02)top=box(x+0.35,y+0.35,w-0.7,d-0.7,4+f*10,'#6b4a2e');}
 else{const hh=BLH[k]+(lv-1)*4;top=box(x+0.12,y+0.12,w-0.24,d-0.24,hh,b.col,k==='hangar'?6:10,ROOF[k]);
  if(k==='etable'||k==='etableV'||k==='porcherie'){// grandes portes
   const p=P2(x+w-0.12,y+d*0.5);ctx.fillStyle='rgba(60,40,30,.55)';ctx.fillRect(p[0]-3*z,p[1]-9*z,6*z,9*z);}
  if(k==='moulin'){const c=P2(x+0.5,y+1);cyl(x+0.5,y+0.5,0.25,40,'#d8c27a');}
  if(k==='maison'&&isNight()){const p=P2(x+w-0.12,y+0.9);ctx.fillStyle='#ffe27a';ctx.fillRect(p[0]-2*z,p[1]-10*z,4*z,4*z);}}
 if(top&&z>0.55&&k!=='maison'&&k!=='hangar'){ctx.globalAlpha=0.9;emoji(b.e,top[0],top[1]-8*z,13*z);ctx.globalAlpha=1;}
}
// taille (en cases) de l'image Gemini d'un bâtiment du village, posée dans le coin bas de sa place
const PSZ={coop:3,conc:3,sucrerie:3,laiterie:2,notaire:2,abattoir:2,marche:2,eglise:1,cafe:1,maisonv:1};
function drawPoi(p){const z=cam.z;
 if(SPR[p.k]){const s=PSZ[p.k]||2;const top=bSprite(p.k,p.x+p.w-s,p.y+p.h-s);if(top){if(z>0.45&&p.k!=='maisonv')label(p.n,top[0],top[1]+4*z,clamp(12*z,9,15));return;}}const h={coop:30,laiterie:16,notaire:18,conc:14,abattoir:12,marche:6,eglise:34,sucrerie:24}[p.k]||14;let top;
 if(p.k==='coop'){for(let s=0;s<3;s++)top=cyl(p.x+0.6+s,p.y+1.6,0.45,48,'#cfd6dc','#e9edf0');box(p.x+0.2,p.y+2.4,p.w-0.4,1.4,14,'#b0b8c0',4,'#8d9aa6');}
 else if(p.k==='sucrerie'){box(p.x+0.3,p.y+0.4,p.w-0.6,p.h-0.8,h,p.col,6,'#8d8d85');const c=P2(p.x+1,p.y+1);cyl(p.x+1,p.y+1,0.2,60,'#a85a3a');top=P2(p.x+p.w/2,p.y+p.h/2);top[1]-=40*z;}
 else if(p.k==='marche'){for(let s=0;s<3;s++)box(p.x+0.2+s*1.25,p.y+0.4,1,1.1,8,['#ff9ac2','#ffd84d','#8fd0ff'][s],5,['#e0569b','#e0a800','#2f7dd1'][s]);top=P2(p.x+p.w/2,p.y+p.h/2);top[1]-=26*z;}
 else if(p.k==='conc'){top=box(p.x+0.2,p.y+0.2,p.w-0.4,p.h-0.4,h,'#ffffff',4,'#e8579b');const a=P2(p.x+p.w-0.2,p.y+1.2);ctx.fillStyle='rgba(120,190,240,.8)';ctx.fillRect(a[0]-10*z,a[1]-11*z,14*z,8*z);}
 else if(p.k==='eglise'){box(p.x,p.y,1,1,h,'#e0d6c8',18,'#6f6a66');top=P2(p.x+0.5,p.y+0.5);top[1]-=56*z;}
 else top=box(p.x+0.2,p.y+0.2,p.w-0.4,p.h-0.4,h,p.col,8,'#a0524a');
 if(z>0.45&&top){emoji(p.e,top[0],top[1]-12*z,16*z);label(p.n,top[0],top[1]-28*z,clamp(12*z,9,15));}}
// arbres Gemini (img/r) : feuillus été/automne/hiver, épicéas et pins (enneigés quand il neige)
const TREES=['chene','hetre','tilleul','bouleau'];const RIMG={};
for(const n of ['chene-e','hetre-e','tilleul-e','bouleau-e','chene-a','hetre-a','tilleul-a','bouleau-a','chene-h','hetre-h','tilleul-h','bouleau-h','epicea','pin','epicea-n','pin-n']){const im=new Image();im.src='img/r/'+n+'.webp';RIMG[n]=im;}
function drawTree(x,y,i){const z=cam.z;const m=month(),autumn=m>=9&&m<=10,winter=m===11||m<=1,snowy=wxToday()==='snow';
 const n=hash(i+5)<0.5?2:3;const ks=[];for(let k=0;k<n;k++){const fx=x+0.2+hash(i*3+k)*0.6,fy=y+0.2+hash(i*7+k)*0.6;ks.push([fx,fy,k]);}ks.sort((p,q)=>p[0]+p[1]-q[0]-q[1]);
 for(const [fx,fy,k] of ks){const c=P2(fx,fy);const s=(9+hash(i+k*13)*6)*z;const r=hash(i+k*31);
  let key;if(r<0.35)key=(r<0.2?'epicea':'pin')+(snowy?'-n':'');else{key=TREES[Math.floor(hash(i*5+k*7)*4)]+(winter?'-h':autumn?'-a':'-e');}
  const im=RIMG[key];if(im&&im.complete&&im.naturalWidth){const h=s*2.5,w=h*im.naturalWidth/im.naturalHeight;ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.ellipse(c[0],c[1],w*0.3,w*0.11,0,0,7);ctx.fill();ctx.drawImage(im,c[0]-w/2,c[1]-h*0.98,w,h);continue;}
  ctx.fillStyle='#6d4c41';ctx.fillRect(c[0]-1.2*z,c[1]-s*0.9,2.4*z,s*0.9);ctx.fillStyle='#3f8f3a';ctx.beginPath();ctx.arc(c[0],c[1]-s*1.3,s*0.75,0,Math.PI*2);ctx.fill();}}
// arbres fruitiers : 4 par case, en rangs ; image Gemini img/r/<espèce>-<aspect>.webp, sinon dessinés
const OIMG={};function oImg(k){if(!(k in OIMG)){const im=new Image();im.src='img/r/'+k+'.webp';OIMG[k]=im;}return OIMG[k];}
const OFRUIT={pomme:'#e53935',poire:'#c6d64a',cerise:'#8e1530'};
function drawOrch(x,y,i,L){const z=cam.z;const young=L.s==='j';
 for(const[fx,fy]of[[0.27,0.27],[0.73,0.27],[0.27,0.73],[0.73,0.73]]){const c=P2(x+fx,y+fy);const s=(young?4.5:7.5)*z;
  let im=oImg(L.o+'-'+L.s);if(!(im.complete&&im.naturalWidth)&&L.s==='v')im=oImg(L.o+'-m');
  if(im.complete&&im.naturalWidth){const h=s*2.5,w=h*im.naturalWidth/im.naturalHeight;ctx.fillStyle='rgba(0,0,0,.15)';ctx.beginPath();ctx.ellipse(c[0],c[1],w*0.3,w*0.11,0,0,7);ctx.fill();ctx.drawImage(im,c[0]-w/2,c[1]-h*0.98,w,h);continue;}
  ctx.fillStyle='#6d4c41';ctx.fillRect(c[0]-1*z,c[1]-s*0.9,2*z,s*0.9);
  if(L.s==='h'){ctx.strokeStyle='#6d4c41';ctx.lineWidth=Math.max(1,z);ctx.beginPath();for(let k=0;k<4;k++){ctx.moveTo(c[0],c[1]-s*0.8);ctx.lineTo(c[0]+(k-1.5)*s*0.35,c[1]-s*1.6);}ctx.stroke();continue;}
  ctx.fillStyle=L.s==='f'?'#f6dce6':L.dis>0.3?'#8a9a3a':'#4f9e3a';ctx.beginPath();ctx.arc(c[0],c[1]-s*1.25,s*0.7,0,7);ctx.fill();
  if(L.s==='m'){ctx.fillStyle=OFRUIT[L.o]||'#e53935';for(let k=0;k<5;k++){ctx.beginPath();ctx.arc(c[0]+(hash(i+k)-0.5)*s,c[1]-s*1.25+(hash(i+k*3)-0.5)*s*0.9,Math.max(1,s*0.12),0,7);ctx.fill();}}}}
function drawStalks(x,y,i,L){const z=cam.z;if(z<0.5)return;const tall=CROPS[L.c].tall,gr=Math.min(1,L.gr);const hgt=(tall?16:L.c==='ble'||L.c==='orge'||L.c==='orgeP'?5:L.c==='colza'?8:4)*gr*z;if(hgt<2)return;
 const col=cropCol(L.c,L.gr);ctx.strokeStyle=shade(col.startsWith('#')?col:'#4f9e2e',0.8);ctx.lineWidth=Math.max(1,(tall?1.6:1)*z);
 if(tall){ctx.strokeStyle=L.gr>=1?'#b89a48':'#3f8a2a';ctx.beginPath();for(let a=0;a<3;a++)for(let b=0;b<3;b++){const c=P2(x+0.2+a*0.3,y+0.2+b*0.3);ctx.moveTo(c[0],c[1]);ctx.lineTo(c[0]+(hash(i+a+b)-0.5)*2*z,c[1]-hgt);}ctx.stroke();
  ctx.fillStyle=L.gr>=1?'#c9a74a':'#4f9e2e';for(let a=0;a<3;a++)for(let b=0;b<3;b++){const c=P2(x+0.2+a*0.3,y+0.2+b*0.3);ctx.beginPath();ctx.ellipse(c[0]-2*z,c[1]-hgt*0.6,3*z,1.2*z,-0.5,0,7);ctx.ellipse(c[0]+2*z,c[1]-hgt*0.45,3*z,1.2*z,0.5,0,7);ctx.fill();}}
}
function drawBale(fx,fy,col){const z=cam.z;const c=P2(fx,fy);ctx.fillStyle=shade(col,0.8);ctx.beginPath();ctx.ellipse(c[0],c[1]-4*z,6*z,4*z,0,0,7);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(c[0]+2*z,c[1]-5*z,4*z,4*z,0,0,7);ctx.fill();ctx.strokeStyle=shade(col,0.7);ctx.lineWidth=0.8*z;ctx.beginPath();ctx.arc(c[0]+2*z,c[1]-5*z,2*z,0,7);ctx.stroke();}
// ---------- véhicules
// boîte orientée : centre (cx,cy) en cases, axe (ax,ay), longueur, largeur en cases, hauteur et base en px
function obox(cx,cy,ax,ay,len,wid,z0,h,col){const z=cam.z;const px=-ay,py=ax;const l=len/2,w=wid/2;
 const C=[[cx+ax*l+px*w,cy+ay*l+py*w],[cx+ax*l-px*w,cy+ay*l-py*w],[cx-ax*l-px*w,cy-ay*l-py*w],[cx-ax*l+px*w,cy-ay*l+py*w]];
 const S0=C.map(c=>{const p=P2(c[0],c[1]);return[p[0],p[1]-z0*z];}),S1=S0.map(p=>[p[0],p[1]-h*z]);
 for(let k=0;k<4;k++){const a=C[k],b=C[(k+1)%4];const ex=b[0]-a[0],ey=b[1]-a[1];const nx=ey,ny=-ex;// normale vers l'extérieur (sens horaire)
  const mx=(a[0]+b[0])/2-cx,my=(a[1]+b[1])/2-cy;const s=(nx*mx+ny*my)>0?1:-1;const vx=nx*s,vy=ny*s;if(vx+vy<=0)continue;
  ctx.fillStyle=shade(col,vx>vy?0.9:0.72);ctx.beginPath();ctx.moveTo(S0[k][0],S0[k][1]);ctx.lineTo(S0[(k+1)%4][0],S0[(k+1)%4][1]);ctx.lineTo(S1[(k+1)%4][0],S1[(k+1)%4][1]);ctx.lineTo(S1[k][0],S1[k][1]);ctx.closePath();ctx.fill();}
 ctx.fillStyle=shade(col,1.12);ctx.beginPath();S1.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();}
function wheel(cx,cy,r){const z=cam.z;const p=P2(cx,cy);ctx.fillStyle='#262a30';ctx.beginPath();ctx.ellipse(p[0],p[1]-r*z,r*z*0.62,r*z,0,0,7);ctx.fill();ctx.fillStyle='#d8b23a';ctx.beginPath();ctx.ellipse(p[0],p[1]-r*z,r*z*0.28,r*z*0.45,0,0,7);ctx.fill();}
const TOOLC={charrue:'#c0392b',dech:'#d35400',herse:'#e67e22',semoir:'#2e86c1',mono:'#1f618d',plant:'#7d6608',rouleau:'#7f8c8d',pulve:'#f4d03f',engrais:'#5dade2',lisier:'#27ae60',fumier:'#a04000',fauche:'#cb4335',fane:'#f39c12',andain:'#e74c3c',presse:'#16a085',autochar:'#229954',remorque:'#b03a2e',arrBett:'#ca6f1e',arrPdt:'#9a7d0a',recLeg:'#c0392b'};
//VEH-START (généré par gemini/cut_vehicules.py : [largeur, hauteur, x du centre au sol, y du centre au sol])
const VEH=__VEH__;
//VEH-END
const VIMG=lazyImgs(VEH,'img/v/');
const VSPR=0.235;
const SELFK={ab6:0.72}; // planches dessinées plus grandes par Gemini // taille des images de véhicules (dans le repère déjà agrandi par VS)
const CANF=(()=>{try{return'filter'in document.createElement('canvas').getContext('2d');}catch(e){return false;}})();
const BRHUE={lili:330,robusto:120,bleuet:215,titanor:28};
function hexHue(h){const[r,g,b]=hexRgb(h).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(d<0.15)return null;let hh=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return(hh*60+360)%360;}
function paintFilter(v){if(v.gold)return'sepia(1) saturate(3.2) hue-rotate(-10deg) brightness(1.2)';if(!v.paint||!v.br)return'none';const hh=hexHue(v.paint);if(hh===null){const l=hexRgb(v.paint)[0];return l>200?'saturate(0) brightness(1.5)':'saturate(0) brightness(0.55)';}return`hue-rotate(${Math.round(hh-BRHUE[v.br])}deg)`;}
function vSprite(v){if(!v.br||v.self||!v.tier)return null;const front=v.ax>0||v.ay>0;const k=v.br+'-'+v.tier+(front?'-f':'-b');const im=VIMG[k];if(!im||!im.complete||!im.naturalWidth)return null;return{k,im,m:VEH[k],flip:v.ay!==0,front};}
function drawSprV(v,s,mul){const z=cam.z,p=P2(v.x,v.y),sc=VSPR*z*(mul||1);const[w,h,ax,ay]=s.m;ctx.save();ctx.translate(p[0],p[1]);if(s.flip)ctx.scale(-1,1);
 const f=paintFilter(v);if(f!=='none'&&CANF)ctx.filter=f;ctx.drawImage(s.im,-ax*sc,-ay*sc,w*sc,h*sc);ctx.restore();}
const VS=1.45; // véhicules dessinés plus grands que nature pour bien les voir
function drawVehicle(v){const c0=P2(v.x,v.y);ctx.save();ctx.translate(c0[0],c0[1]);ctx.scale(VS,VS);ctx.translate(-c0[0],-c0[1]);try{drawVehicle0(v);}finally{ctx.restore();}}
function drawVehicle0(v){const{x,y,ax,ay}=v;const z=cam.z;const px=-ay,py=ax;const near=(px+py)>0?1:-1;
 if(v.self){const sk=v.k&&(v.k+(v.ax>0||v.ay>0?'-f':'-b'));const si=sk&&VIMG[sk];if(si&&si.complete&&si.naturalWidth){drawSprV(v,{im:si,m:VEH[sk],flip:v.ay!==0},1.3*(SELFK[v.k]||1));return;}const col=v.col;const L=0.56,Wd=0.3;
  // roues du côté caché d'abord
  wheel(x+ax*0.12-px*near*0.17,y+ay*0.12-py*near*0.17,8);wheel(x-ax*0.18-px*near*0.13,y-ay*0.18-py*near*0.13,5);
  obox(x,y,ax,ay,L,Wd,5,18,col);obox(x-ax*0.05,y-ay*0.05,ax,ay,0.3,0.24,23,8,col);
  obox(x+ax*0.2,y+ay*0.2,ax,ay,0.14,0.16,23,12,'#bfe3f5');
  const hw=Math.min(1.1,0.25+v.w*0.06);obox(x+ax*0.36,y+ay*0.36,ax,ay,0.12,hw,2,5,v.ty==='ensileuse'?'#5a6570':'#d8c24a');
  wheel(x+ax*0.12+px*near*0.17,y+ay*0.12+py*near*0.17,8);wheel(x-ax*0.18+px*near*0.13,y-ay*0.18+py*near*0.13,5);
  if(v.work&&z>0.5){ctx.fillStyle='rgba(230,210,140,.35)';const p=P2(x-ax*0.4,y-ay*0.4);ctx.beginPath();ctx.arc(p[0],p[1]-10*z,9*z,0,7);ctx.fill();}
  return;}
 const sp=vSprite(v);
 if(sp){if(sp.front&&v.tool)drawTool(v,1);drawSprV(v,sp);if(!sp.front&&v.tool)drawTool(v,1);
  if(v.gold){ctx.fillStyle='rgba(255,230,120,.35)';const p=P2(x,y);ctx.beginPath();ctx.arc(p[0],p[1]-12*z,16*z,0,7);ctx.fill();}
  if(isNight()&&v.led){const p=P2(x+ax*0.4,y+ay*0.4);const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],30*z);g.addColorStop(0,'rgba(255,250,200,.55)');g.addColorStop(1,'rgba(255,250,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p[0],p[1],30*z,0,7);ctx.fill();}
  return;}
 if(v.tool)drawTool(v,0);
 drawTrac(v);}
function toolSprite(v){const front=v.ax>0||v.ay>0;const k=v.tool+(front?'-f':'-b');const im=VIMG[k];if(!im||!im.complete||!im.naturalWidth)return null;return{k,im,m:VEH[k],flip:v.ay!==0,front};}
function drawTool(v,spr){const{x,y,ax,ay}=v;const z=cam.z;const px=-ay,py=ax;const near=(px+py)>0?1:-1;const off=spr?0.55:0.3;
 const ts=toolSprite(v);if(ts){const k=v.cap?clamp(0.78+v.cap*0.016,0.85,1.25):clamp(0.75+0.07*(v.w||4),0.85,1.35);const d=off+0.18*k;const tv={x:x-ax*d,y:y-ay*d};const p=P2(tv.x,tv.y),sc=VSPR*z*k;const[w,h,a0,b0]=ts.m;
  ctx.save();ctx.translate(p[0],p[1]);if(ts.flip)ctx.scale(-1,1);ctx.drawImage(ts.im,-a0*sc,-b0*sc,w*sc,h*sc);ctx.restore();
  if(v.work&&z>0.5){ctx.fillStyle='rgba(140,100,60,.22)';const q=P2(tv.x-ax*0.25,tv.y-ay*0.25);ctx.beginPath();ctx.arc(q[0],q[1]-3*z,9*z,0,7);ctx.fill();}return;}
 if(v.tool){const tw=v.tool==='remorque'?0.26:Math.min(1.0,0.12+v.w*0.035),tl=v.tool==='remorque'||v.tool==='lisier'||v.tool==='fumier'||v.tool==='autochar'?0.38:0.14,th=v.tool==='remorque'||v.tool==='autochar'?13:v.tool==='lisier'?12:5;
  const tc=x-ax*(off+tl/2),tcy=y-ay*(off+tl/2);
  if(v.tool==='lisier'){wheel(tc-px*near*0.12,tcy-py*near*0.12,5);obox(tc,tcy,ax,ay,tl,0.22,4,0,'#27ae60');cylH(tc,tcy,ax,ay,tl,0.11,9,'#27ae60');wheel(tc+px*near*0.12,tcy+py*near*0.12,5);}
  else{if(th>8)wheel(tc-px*near*0.12,tcy-py*near*0.12,5);obox(tc,tcy,ax,ay,tl,tw,th>8?5:1,th,TOOLC[v.tool]||'#888');if(th>8)wheel(tc+px*near*0.12,tcy+py*near*0.12,5);}
  if(v.work&&v.tool!=='remorque'&&z>0.5){ctx.fillStyle='rgba(140,100,60,.25)';const p=P2(tc-ax*0.1,tcy-ay*0.1);ctx.beginPath();ctx.arc(p[0],p[1]-4*z,7*z,0,7);ctx.fill();}}}
function drawTrac(v){const{x,y,ax,ay}=v;const z=cam.z;const px=-ay,py=ax;const near=(px+py)>0?1:-1;
 const big=v.tier>=3,rr=big?8.5:7,fr=big?6:4.5,col=v.col;
 if(v.tier===4){obox(x,y,ax,ay,0.5,0.32,1,6,'#2b2f36');}
 else{wheel(x-ax*0.1-px*near*0.13,y-ay*0.1-py*near*0.13,rr);wheel(x+ax*0.17-px*near*0.11,y+ay*0.17-py*near*0.11,fr);}
 obox(x+ax*0.08,y+ay*0.08,ax,ay,0.3,0.13,4+(v.tier===4?3:0),7,col);
 obox(x-ax*0.07,y-ay*0.07,ax,ay,0.18,0.19,4+(v.tier===4?3:0),15,'#bfe3f5');
 obox(x-ax*0.07,y-ay*0.07,ax,ay,0.2,0.21,19+(v.tier===4?3:0),2,col);
 if(v.tier!==4){wheel(x-ax*0.1+px*near*0.13,y-ay*0.1+py*near*0.13,rr);wheel(x+ax*0.17+px*near*0.11,y+ay*0.17+py*near*0.11,fr);}
 const ex=P2(x+ax*0.15+px*0.03,y+ay*0.15+py*0.03);ctx.strokeStyle='#333';ctx.lineWidth=1.3*z;ctx.beginPath();ctx.moveTo(ex[0],ex[1]-11*z);ctx.lineTo(ex[0],ex[1]-17*z);ctx.stroke();
 if(v.gold){ctx.fillStyle='rgba(255,230,120,.35)';const p=P2(x,y);ctx.beginPath();ctx.arc(p[0],p[1]-12*z,16*z,0,7);ctx.fill();}
 if(isNight()&&v.led){const p=P2(x+ax*0.4,y+ay*0.4);const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],30*z);g.addColorStop(0,'rgba(255,250,200,.55)');g.addColorStop(1,'rgba(255,250,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p[0],p[1],30*z,0,7);ctx.fill();}
}
function cylH(cx,cy,ax,ay,len,r,h0,col){obox(cx,cy,ax,ay,len,r*2,h0-4,8,col);}
const GATE=[YARD.x+9.5,YARD.y+0.3];
function vehiclesOf(j){if(j.wait>0||j.hand)return[];const pc=PRC(j.pid),T=pc.tiles,n=T.length;const out=[];
 const ms=j.mids.map(id=>S.mach.find(m=>m.id===id)).filter(Boolean);
 const main=ms.find(m=>MC(m).self)||ms.find(m=>MC(m).ty==='trac');const tool=ms.find(m=>!MC(m).self&&MC(m).ty!=='trac'&&m.id!==j.rem);
 const pos=k=>{const i=T[clamp(k,0,n-1)];return[i%N+0.5,((i/N)|0)+0.5];};
 const tr=j.tr,p=j.prog;let x,y,dx,dy,work=false;
 if(p<tr){const a=GATE,b=pos(0),t=p/tr;x=a[0]+(b[0]-a[0])*t;y=a[1]+(b[1]-a[1])*t;dx=b[0]-a[0];dy=b[1]-a[1];}
 else if(p>1-tr){const a=pos(n-1),b=GATE,t=(p-(1-tr))/tr;x=a[0]+(b[0]-a[0])*t;y=a[1]+(b[1]-a[1])*t;dx=b[0]-a[0];dy=b[1]-a[1];}
 else{const f=(p-tr)/(1-2*tr)*(n-1);const k=Math.floor(f),t=f-k;const a=pos(k),b=pos(k+1);x=a[0]+(b[0]-a[0])*t;y=a[1]+(b[1]-a[1])*t;dx=b[0]-a[0];dy=b[1]-a[1];work=!j.pause;
  if(!dx&&!dy){const c=pos(k-1);dx=a[0]-c[0];dy=a[1]-c[1];}}
 let ax=0,ay=0;if(Math.abs(dx)>=Math.abs(dy))ax=dx>=0?1:-1;else ay=dy>=0?1:-1;if(!ax&&!ay)ax=1;
 const eta=j.who==='eta';
 if(eta){const ty=needType(j.act,S.P[j.pid],j.crop);const self=['moiss','ensileuse','arrBett'].includes(ty)&&j.act==='recolte'&&ty!=='arrBett';
  out.push(self?{x,y,ax,ay,self:1,k:ty==='ensileuse'?'es8':'mb9',br:ty==='ensileuse'?'bleuet':'titanor',paint:'#ffd23f',col:'#ffd23f',w:7,ty,work}:{x,y,ax,ay,tier:3,br:'titanor',paint:'#ffd23f',col:'#ffd23f',tool:ty,w:4,work});return out;}
 if(!main)return out;const c=MC(main);
 if(c.self)out.push({x,y,ax,ay,self:1,k:main.k,br:c.br,paint:main.col,col:main.col||BR[c.br].col||BR[c.br].c,w:c.w,ty:c.ty,work});
 else out.push({x,y,ax,ay,tier:c.tier,br:c.br,paint:main.col,col:main.col||BR[c.br].c,tool:tool?MC(tool).ty:null,w:tool?MC(tool).w:0,cap:tool?MC(tool).cap||0:0,work,led:main.up.led,gold:main.gold});
 if(j.rem&&work){const rm=S.mach.find(m=>m.id===j.rem);if(rm){const ox=x+(-ay)*0.7,oy=y+ax*0.7;const rt=S.mach.find(m=>m.id===j.remT);out.push({x:ox,y:oy,ax,ay,tier:rt?MC(rt).tier:2,br:rt?MC(rt).br:null,paint:rt?rt.col:null,col:rt?(rt.col||BR[MC(rt).br].c):'#3f9e45',tool:'remorque',w:0,cap:MC(rm).cap,work:false});}}
 return out;}
// bêtes dans la prairie (images Gemini : img/a, tournées vers la droite)
const ANI={vache:19,bbb:19,veau:12,veauB:12,brebis:13,agneau:9,porc:12,porcelet:8,poule:7,coq:8};const AIMG={};
for(const k in ANI){const im=new Image();im.src='img/a/'+k+'.webp';AIMG[k]=im;}
function grazers(){const out=[];const L=pastList();if(!L.length)return out;const m=month();if(!grazeSeason()||isNight())return out;
 const T=L.flatMap(id=>PRC(id).tiles);const nv=Math.min(10,nCows()),nb=Math.min(6,nAn('bbb')),ns=Math.min(8,S.an.brebis.n);const lambs=m>=2&&m<=6;
 const list=[];for(let k=0;k<nv;k++)list.push(k%4===3?'veau':'vache');for(let k=0;k<nb;k++)list.push(k%3===2?'veauB':'bbb');for(let k=0;k<ns;k++)list.push(lambs&&k%2?'agneau':'brebis');
 list.forEach((sp,k)=>{const i=T[Math.floor(hash(k*17+3)*T.length)];const t=tnow*0.05+k*1.7;out.push({i,x:i%N+0.5+Math.sin(t)*0.3,y:((i/N)|0)+0.5+Math.cos(t*0.8)*0.3,sp,d:Math.cos(t)>0});});
 return out;}
function yardAnimals(){const out=[];const m=month();const inside=!grazeSeason()||!pastList().length||isNight();
 if(inside&&nCows()){for(let k=0;k<Math.min(5,nCows());k++)out.push({x:YARD.x+3.4+k*0.55,y:YARD.y+6.4+hash(k)*0.2,d:1,sp:k===4?'veau':'vache'});}
 if(nAn('poule')&&!isNight())for(let k=0;k<6;k++){const t=tnow*0.3+k;out.push({x:YARD.x+6.3+((k*0.37+Math.sin(t)*0.2)%2.4),y:YARD.y+6.55+Math.cos(t)*0.15,sp:k===0?'coq':'poule',d:Math.sin(t*0.7+k)>0});}
 return out;}
function drawAnimal(a){const z=cam.z;const p=P2(a.x,a.y);const im=AIMG[a.sp];
 const h=ANI[a.sp]*z,w=im&&im.naturalWidth?h*im.naturalWidth/im.naturalHeight:h*1.2;
 ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(p[0],p[1],w*0.38,w*0.13,0,0,7);ctx.fill();
 if(!im||!im.complete||!im.naturalWidth)return;
 ctx.save();ctx.translate(p[0],p[1]);if(!a.d)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h*0.97,w,h);ctx.restore();}
const BDGI={};function bImg(n){let im=BDGI[n];if(!im){im=new Image();im.src="img/"+n+".webp";BDGI[n]=im;}return im;}
const PCEN={};function parCenter(id){let c=PCEN[id];if(!c){const T=PRC(id).tiles;let sx=0,sy=0;for(const t of T){sx+=t%N+0.5;sy+=Math.floor(t/N)+0.5;}c=PCEN[id]=[sx/T.length,sy/T.length];}return c;}
function badgeOf(id){const P=S.P[id];if(S.jobs.some(j=>j.pid===id))return null;
 if(P.dis>0.12&&(P.crop||P.kind==='verger'))return{ic:'i/maladie',sick:1};
 if(P.kind==='verger'){const o=ORCH[P.orch];if(!o)return null;if(orchRipe(P))return{ic:'i/'+P.orch,ripe:true};return{ic:'i/'+P.orch,bar:Math.min(1,(P.age||0)/36),col:'#7cc65a'};}
 if(P.kind==='pre')return{ic:'i/herbe',bar:Math.min(1,(P.herb||0)/3.5),col:'#7cc65a'};
 if(P.crop){const c=CROPS[P.crop];const ic='i/'+((c&&c.ic)||(P.crop==='maisg'?'mais':P.crop));if(c&&c.grass)return{ic,bar:Math.min(1,P.gr||0),col:'#7cc65a'};const g=P.gr||0;return{ic,bar:Math.min(1,g),col:g>=1?'#ffb300':'#43a047',ripe:g>=1};}
 if(P.st==='herse')return{ic:'v/herse-f'};if(P.st==='lab')return{ic:'v/charrue-f'};if(P.st==='dech')return{ic:'v/dech-f'};
 if(P.straw>0.5)return{ic:'i/paille'};return null;}
function drawBadges(){const z=cam.z;const r=Math.max(16,21*z);
 for(const id of ownIt()){const b=badgeOf(id);if(!b)continue;const c=parCenter(id);const p=P2(c[0],c[1]);const x=p[0],y=p[1]-r*0.4;if(x<-40||x>W+40||y<-40||y>H+40)continue;
  ctx.save();ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=6;ctx.shadowOffsetY=2;ctx.fillStyle=b.ripe?'#fff3c4':'rgba(255,255,255,.95)';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore();
  if(b.sick){ctx.strokeStyle='#e53935';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r+1+Math.sin(tnow*5)*1.5,0,7);ctx.stroke();}
  if(b.ripe){ctx.strokeStyle='#ffb300';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r+1+Math.sin(tnow*4)*1.5,0,7);ctx.stroke();}
  const im=bImg(b.ic);if(im.complete&&im.naturalWidth){const k=Math.min(r*1.5/im.naturalWidth,r*1.5/im.naturalHeight);const w=im.naturalWidth*k,h=im.naturalHeight*k;ctx.drawImage(im,x-w/2,y-h/2,w,h);}
  if(b.bar!=null){const bw=r*2.2,bh=Math.max(5,6*z),bx=x-bw/2,by=y+r+3;ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.roundRect(bx-2,by-2,bw+4,bh+4,4);ctx.fill();ctx.fillStyle='#dfe5da';ctx.beginPath();ctx.roundRect(bx,by,bw,bh,3);ctx.fill();ctx.fillStyle=b.col;ctx.beginPath();ctx.roundRect(bx,by,Math.max(3,bw*b.bar),bh,3);ctx.fill();}}}
function draw(){
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#4a8a34';ctx.fillRect(0,0,W,H);if(!S)return;clampCam();
 const REAL=ctx;
 const jk=S.jobs.map(j=>j.pid+':'+Math.floor((j.prog||0)*40)+':'+(j.wait>0?1:0)).join(',');
 const key=[Math.round(cam.x),Math.round(cam.y),cam.z.toFixed(3),W,H,DPR,S.day,month(),wxToday(),sel,jk,Math.floor(tnow/3)].join('|');
 const rebuild=key!==gKey;
 const z=cam.z,hw=TW/2*z,hh=TH/2*z;const vis=(x,y)=>{const sx=(x-y)*hw+cam.x,sy=(x+y)*hh+cam.y;return sx>-hw*3&&sx<W+hw*3&&sy>-hh*4&&sy<H+hh*40;};
 const m=month(),winter=m===11||m<=1,snow=wxToday()==='snow';texM=texMatrix();
 if(rebuild){gKey=key;if(gcv.width!==cv.width||gcv.height!==cv.height){gcv.width=cv.width;gcv.height=cv.height;}try{ctx=gctx;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle='#4a8a34';ctx.fillRect(0,0,W,H);
 if(TEX['herbe-rase']){const tm=texMatrix();ctx.save();try{TEX['herbe-rase'].setTransform(tm);}catch(e){}ctx.fillStyle=TEX['herbe-rase'];ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(20,60,20,.28)';ctx.fillRect(0,0,W,H);ctx.restore();}
 // travaux en cours : quelles cases ont déjà changé
 const jl=new Map();for(const j of S.jobs){if(j.wait>0)continue;const after=lookAfter(j);if(!after)continue;const n=PRC(j.pid).tiles.length;const wf=clamp((j.prog-j.tr)/(1-2*j.tr),0,1);jl.set(j.pid,{after,done:Math.floor(wf*n)});}
 const rank=new Map();
 const looks=new Map();
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!vis(x,y))continue;const i=idx(x,y),t=M.ter[i],id=M.par[i];
  if(id){let L=looks.get(id);if(!L){L=lookNow(id);looks.set(id,L);}const jj=jl.get(id);if(jj){const pc=PRC(id);let r=rank.get(id);if(!r){r=new Map();pc.tiles.forEach((ti,k)=>r.set(ti,k));rank.set(id,r);}if(r.get(i)<jj.done)L=jj.after;}
   drawField(x,y,i,L,PRC(id).soil);}
  else if(t===1){diamond(x,y,x+1,y+1,winter?'#7fb6d6':'#5bb7e6');if(z>0.5&&hash(i+7)<0.35){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;const c=P2(x+0.4,y+0.5);const o=Math.sin(tnow*1.5+i)*3*z;ctx.beginPath();ctx.moveTo(c[0]-4*z+o,c[1]);ctx.lineTo(c[0]+4*z+o,c[1]);ctx.stroke();}}
  else if(t===3){diamond(x,y,x+1,y+1,'#7d8288');const hor=M.ter[idx(x,y)]===3&&(inb(x-1,y)&&M.ter[idx(x-1,y)]===3||inb(x+1,y)&&M.ter[idx(x+1,y)]===3);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=Math.max(1,1.2*z);ctx.setLineDash([4*z,4*z]);ctx.beginPath();const a=hor?P2(x,y+0.5):P2(x+0.5,y),b=hor?P2(x+1,y+0.5):P2(x+0.5,y+1);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.setLineDash([]);
   if(M.ter[idx(x,y)]===3&&((inb(x,y-1)&&M.ter[idx(x,y-1)]===1)||(inb(x,y+1)&&M.ter[idx(x,y+1)]===1))){diamond(x,y,x+1,y+1,'#9a8a7a');}}
  else if(t===4){diamond(x,y,x+1,y+1,(x+y)&1?'#c9c6bd':'#c2bfb6');}
  else if(t===5||t===6){diamond(x,y,x+1,y+1,(x+y)&1?'#d8d2c4':'#d2ccbd');}
  else{const gt=TEX['herbe-rase'];if(gt){diamondPath(x,y);gt.setTransform(texM);ctx.fillStyle=gt;ctx.fill();ctx.fillStyle=winter?'rgba(120,110,90,.35)':'rgba(30,60,10,.10)';ctx.fill();}
   else diamond(x,y,x+1,y+1,winter?((x+y)&1?'#8fb07a':'#88aa74'):((x+y)&1?'#7fbf55':'#79b850'));}
  if(snow||(winter&&wxToday()==='frost'))diamond(x,y,x+1,y+1,snow?'rgba(255,255,255,.75)':'rgba(230,240,255,.35)');
 }
 // limites des parcelles (haies) et parcelles à toi
 ctx.lineWidth=Math.max(1,1.4*z);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!vis(x,y))continue;const i=idx(x,y),id=M.par[i];if(!id)continue;
  const P=S.P[id];const mine=P.own;
  for(const[dx,dy,e]of[[1,0,1],[0,1,2],[-1,0,3],[0,-1,0]]){const xx=x+dx,yy=y+dy;const o=inb(xx,yy)?M.par[idx(xx,yy)]:0;if(o===id)continue;
   const a=e===0?P2(x,y):e===1?P2(x+1,y):e===2?P2(x+1,y+1):P2(x,y+1),b=e===0?P2(x+1,y):e===1?P2(x+1,y+1):e===2?P2(x,y+1):P2(x,y);
   ctx.strokeStyle=id===sel?'#ffd23f':mine?'rgba(255,255,255,.95)':'rgba(40,80,30,.35)';ctx.lineWidth=Math.max(1,(id===sel?3:mine?2:1.2)*z);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}}
 // arbres et hautes cultures (dans l'image en cache)
 for(let s2=0;s2<2*N-1;s2++)for(let x=Math.max(0,s2-N+1);x<=Math.min(N-1,s2);x++){const y=s2-x;if(!vis(x,y))continue;const i=idx(x,y);
  if(M.ter[i]===2)drawTree(x,y,i);const id=M.par[i];if(id){const L=looks.get(id);if(L&&L.g==='crop'&&(CROPS[L.c].tall))drawStalks(x,y,i,L);else if(L&&L.g==='orch')drawOrch(x,y,i,L);}}
 }finally{ctx=REAL;}}
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(gcv,0,0);ctx.setTransform(DPR,0,0,DPR,0,0);
 // objets par diagonale
 const byD=new Map();const put=(d,f)=>{let l=byD.get(d);if(!l)byD.set(d,l=[]);l.push(f);};
 for(const k in BLD){const[dx,dy,w,d]=BLD[k].at;put(YARD.x+dx+YARD.y+dy+Math.max(w,d)-1,()=>drawBld(k));}
 for(const p of M.poi)put(p.x+p.y+Math.max(p.w,p.h)-1,()=>drawPoi(p));
 for(const j of S.jobs)for(const v of vehiclesOf(j))put(Math.floor(v.x)+Math.floor(v.y),()=>drawVehicle(v));
 // machines garées dans la cour
 const parked=S.mach.filter(mm=>(MC(mm).ty==='trac'||MC(mm).self)&&!busy(mm));parked.slice(0,5).forEach((mm,k)=>{const c=MC(mm);const v={x:YARD.x+0.8+k*1.5,y:YARD.y+2.45,ax:1,ay:0,tier:c.tier||2,br:c.br,paint:mm.col,col:mm.col||BR[c.br].c,self:c.self,k:mm.k,w:c.w,ty:c.ty,gold:mm.gold};put(Math.floor(v.x)+Math.floor(v.y),()=>drawVehicle(v));});
 for(const a of grazers().concat(yardAnimals()))put(Math.floor(a.x)+Math.floor(a.y),()=>drawAnimal(a));
 // balles dans la cour selon le stock
 const nb=Math.min(14,Math.round((S.stock.paille+S.stock.foin)/12));for(let k=0;k<nb;k++){const fx=YARD.x+6.4+(k%7)*0.75,fy=YARD.y+9.55-(k>=7?0.45:0);const col=k<nb*S.stock.paille/Math.max(1,S.stock.paille+S.stock.foin)?'#e6cf7a':'#a9c46a';put(Math.floor(fx)+Math.floor(fy),()=>drawBale(fx,fy,col));}
 for(let s=0;s<2*N-1;s++){
  for(let x=Math.max(0,s-N+1);x<=Math.min(N-1,s);x++){const y=s-x;if(!vis(x,y))continue;const i=idx(x,y);
   }
  const l=byD.get(s);if(l)for(const f of l)f();}
 // badges d'état sur tes champs : culture + barre de croissance, ou dernier travail
 if(z>0.35)drawBadges();
 // pluie, nuit
 const w=wxToday();
 if(w==='rain'||w==='storm'){ctx.strokeStyle='rgba(200,220,255,.45)';ctx.lineWidth=1;ctx.beginPath();for(let k=0;k<140;k++){const rx=(hash(k)*W+tnow*60*(1+hash(k+3)))%W,ry=(hash(k+9)*H+tnow*500*(1+hash(k)))%H;ctx.moveTo(rx,ry);ctx.lineTo(rx-3,ry+12);}ctx.stroke();ctx.fillStyle='rgba(40,60,90,.12)';ctx.fillRect(0,0,W,H);}
 if(w==='snow'){ctx.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<120;k++){const rx=(hash(k)*W+Math.sin(tnow+k)*20)%W,ry=(hash(k+9)*H+tnow*40*(1+hash(k)))%H;ctx.fillRect(rx,ry,2.2,2.2);}}
 const hr=S.h+S.hf;let dark=0;if(hr<5||hr>=22)dark=0.5;else if(hr<7)dark=0.5*(7-hr)/2;else if(hr>=20)dark=0.5*(hr-20)/2;
 if(dark>0){ctx.fillStyle=`rgba(15,25,70,${dark})`;ctx.fillRect(0,0,W,H);}
}
