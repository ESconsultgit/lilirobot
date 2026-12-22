// ================= CARTE =================
// ter : 0 herbe, 1 eau, 2 bois, 3 route, 4 cour de la ferme, 5 village, 6 sucrerie
let M=null;   // carte (recalculée à partir de la graine, pas sauvegardée)
let S=null;   // la partie (sauvegardée)
const hooks={msg(){},alert(){},auction(){},win(){},sale(){}};
function genMap(seed){
 const r=rng(seed*7+13);const ter=new Uint8Array(NN),par=new Int16Array(NN);
 const set=(x0,y0,x1,y1,v)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y))ter[idx(x,y)]=v;};
 // rivière qui serpente du haut vers le bas, à l'est
 let rx=40;for(let y=0;y<N;y++){if(y>17&&r()<0.25)rx+=r()<0.5?-1:1;rx=clamp(rx,37,43);ter[idx(rx,y)]=1;ter[idx(rx+1,y)]=1;}
 // routes
 set(0,16,N-1,16,3);set(31,0,31,N-1,3);set(0,33,30,33,3);
 // cour de la ferme, village, sucrerie
 set(YARD.x,YARD.y,YARD.x+YARD.w-1,YARD.y+YARD.h-1,4);
 const poi=[];
 const vil=(k,n,e,x,y,w,h,col)=>{set(x,y,x+w-1,y+h-1,5);poi.push({k,n,e,x,y,w,h,col});};
 vil('coop','Coopérative','🏭',33,11,3,4,'#cfd6dc');vil('laiterie','Laiterie','🥛',33,8,3,2,'#e6f0f7');
 vil('notaire','Notaire','📜',45,12,3,3,'#e8d9c0');vil('conc','Concessionnaire','🚜',44,8,4,3,'#ffd84d');
 vil('abattoir','Marché aux bestiaux','🐄',45,2,3,3,'#d9c7b0');vil('marche','Marché du village','🧺',44,5,4,2,'#ffc2d8');
 vil('eglise','Église','⛪',36,12,1,1,'#e0d6c8');
 vil('cafe','Café du village','☕',37,12,1,1,'#f3e6d0');vil('maisonv','Maison du village','🏠',36,10,1,1,'#e8d9c0');vil('maisonv','Maison du village','🏠',38,13,1,1,'#e8d9c0');
 for(let y=0;y<8;y++)for(let x=36;x<44;x++)if(ter[idx(x,y)]===1){ter[idx(x,y)]=1;}
 set(0,11,4,14,6);poi.push({k:'sucrerie',n:'Sucrerie',e:'🍬',x:0,y:11,w:5,h:4,col:'#d0d0c8'});
 // ponts : la route sur la rivière reste une route
 for(let x=0;x<N;x++)if(ter[idx(x,16)]===1)ter[idx(x,16)]=3;
 // parcelles : on découpe les blocs entre les routes en rectangles
 const leaves=[];
 function split(x,y,w,h,d){const a=w*h;const max=14+Math.floor(r()*44);
  if((a<=max&&w>=2&&h>=2)||w<4&&h<4||d>9){leaves.push([x,y,w,h]);return;}
  if(w>=h){const s=Math.max(2,Math.min(w-2,Math.round(w*(0.35+r()*0.3))));split(x,y,s,h,d+1);split(x+s,y,w-s,h,d+1);}
  else{const s=Math.max(2,Math.min(h-2,Math.round(h*(0.35+r()*0.3))));split(x,y,w,s,d+1);split(x,y+s,w,h-s,d+1);}}
 [[0,0,31,16],[32,0,16,16],[0,17,31,16],[32,17,16,31],[0,34,31,14]].forEach(b=>split(b[0],b[1],b[2],b[3],0));
 const parcels=[null];
 const yc=[YARD.x+YARD.w/2,YARD.y];
 for(const[x,y,w,h]of leaves){const tiles=[];
  for(let yy=y;yy<y+h;yy++){const row=[];for(let xx=x;xx<x+w;xx++)if(ter[idx(xx,yy)]===0)row.push(idx(xx,yy));if((yy-y)&1)row.reverse();tiles.push(...row);}
  if(tiles.length<6){continue;}
  const id=parcels.length;let sx=0,sy=0;for(const i of tiles){par[i]=id;sx+=i%N;sy+=(i/N)|0;}
  const cx=sx/tiles.length+0.5,cy=sy/tiles.length+0.5;
  const forest=r()<0.11;
  if(forest){for(const i of tiles){ter[i]=2;par[i]=0;}continue;}
  const sr=r();const soil=sr<0.55?'limon':sr<0.8?'argile':'sable';
  parcels.push({id,tiles,x,y,w,h,cx,cy,ha:tiles.length*HA,soil,dist:Math.hypot(cx-yc[0],cy-yc[1]),pre:r()<0.22,
   owner:Math.floor(r()*FARMERS.length),npc:['ble','ble','orge','colza','maisg','mais','bett','pdt'][Math.floor(r()*8)],ph:r()});}
 // haies et bosquets sur l'herbe qui reste
 for(let i=0;i<NN;i++)if(ter[i]===0&&!par[i]&&r()<0.35)ter[i]=2;
 parcels.forEach((p,k)=>{if(p)p.id=k;});
 return{ter,par,parcels,poi};
}
const PRC=id=>M.parcels[id];
const parName=id=>(S.P[id]&&S.P[id].kind==='pre'?'Prairie ':'Champ ')+id;
// ================= LA PARTIE =================
function newFarm(diff,seed){
 M=genMap(seed);const D=DIFF[diff];
 S={v:1,seed,diff,dpm:2,mAbs:6,dim:0,h:7,hf:0,day:0,money:D.money,P:[],mach:[],jobs:[],nid:1,
  stock:{ble:0,orge:0,colza:0,mais:0,bett:0,pdt:0,carotte:0,poireau:0,paille:20,foin:30,ensil:120,aliment:2,laine:0,lisier:120,fumier:10,lait:0},
  an:{vache:{c:[],hf:[],h:90},bbb:{l:[],h:100},porc:{l:[],h:100},poule:{l:[],h:100},brebis:{n:0,ag:[],h:100}},
  bld:{maison:1,hangar:1,grange:1,silo:1,moulin:0,atelier:0,etable:1,traite:1,tank:1,melange:0,couloir:1,fosse:1,fumiere:1,magasin:0,etableV:0,porcherie:0,poulailler:0,bergerie:0},
  workers:2,freeW:0,loans:[],wx:[],pr:{},hist:[],sale:null,lastSale:6,rent:null,occ:[],pasture:0,autoAl:true,
  stat:{harv:{},yr:{},milk:0,bought:0,shop:0,ca:{}},acct:{},q:0,seen:{},alerts:{},log:[],streak:0,wk:1};
 for(const p of M.parcels){if(!p)continue;S.P[p.id]={own:0,kind:p.pre?'pre':'champ',crop:null,gr:0,st:'chaume',fo:0,az:0,weed:0.2,straw:0,herb:2,cut:0,dry:0,prev:null,rolled:0,sowK:1,wk:1,tasse:1};}
 // la ferme de départ : une prairie et deux champs tout près de la cour
 const near=M.parcels.filter(p=>p&&p.y>=17&&p.y<33&&p.x<31).sort((a,b)=>a.dist-b.dist);
 const pick=(f)=>{const p=near.find(q=>!S.P[q.id].own&&f(q));return p||near.find(q=>!S.P[q.id].own);};
 const pre=pick(q=>q.tiles.length>=10&&q.tiles.length<=26);S.P[pre.id].own=1;const c1=pick(q=>q.tiles.length>=10&&q.tiles.length<=30);
 S.P[c1.id].own=1;const c2=pick(q=>q.tiles.length>=10&&q.tiles.length<=30);
 [c1,c2].forEach(c=>S.P[c.id].own=1);
 Object.assign(S.P[pre.id],{kind:'pre',herb:2.4,fo:1});S.pasture=pre.id;S.pastures=[pre.id];
 Object.assign(S.P[c1.id],{kind:'champ',crop:'ble',gr:0.96,st:'seme',fo:1,az:1,weed:0.1});
 Object.assign(S.P[c2.id],{kind:'champ',crop:'colza',gr:1.0,st:'seme',fo:1,az:1,weed:0.15,prev:'ble'});
 S.start={pre:pre.id,c1:c1.id,c2:c2.id};
 for(let k=0;k<10;k++)S.an.vache.c.push((k*1.2)%12);S.an.vache.hf=[4,10,16];
 const mk=(k,w)=>S.mach.push({id:S.nid++,k,wear:w,hrs:Math.round(w*3000),up:{}});
 mk('T-robusto-1',0.45);mk('ch3',0.4);mk('he3',0.35);mk('se3',0.3);mk('re8',0.3);mk('li10',0.4);
 if(D.freeW)S.freeW=9999;
 for(const k in PROD)S.pr[k]=1;S.pr.lait=1;S.pr.viande=1;S.pr.porc=1;S.pr.oeuf=1;
 for(let k=0;k<6;k++)S.wx.push(rollWx(S.mAbs%12));
 refreshOcc();
 return S;
}
// ================= TEMPS =================
const month=()=>S.mAbs%12;
const year=()=>2027+Math.floor(S.mAbs/12);
const RD=()=>30/S.dpm;                // jours réels dans un jour de jeu
function dateIn(d){const t=S.mAbs*S.dpm+S.dim+Math.max(0,Math.round(d));const ma=Math.floor(t/S.dpm),di=t%S.dpm;const part=S.dpm===1?'':S.dpm===2?['début ','fin '][di]:['début ','mi-','fin '][di];return`${part}${MOIS[ma%12]}${Math.floor(ma/12)!==Math.floor(S.mAbs/12)?' '+(2027+Math.floor(ma/12)):''}`;}
function durTxt(d){const mo=d/S.dpm;if(mo>=1.5)return`environ ${fmt(Math.round(mo))} mois`;if(mo>=0.75)return'environ 1 mois';const j=Math.max(1,Math.ceil(d));return S.dpm===1?'moins d’un mois':`${j} jour${j>1?'s':''}`;}
function ripeInfo(id){const P=S.P[id];if(!P||!P.crop)return null;const c=CROPS[P.crop];if(c.grass)return null;const per=c.m*S.dpm;
 if(P.gr<1){const d=(1-P.gr)*per;return{ripe:false,d,txt:`mûr vers ${dateIn(d)} (dans ${durTxt(d)})`};}
 const d=(1.95-P.gr)*per;return{ripe:true,d,txt:`mûr ! À récolter avant ${dateIn(d)} (encore ${durTxt(d)})`};}
function dateTxt(){const part=S.dpm===1?'':S.dpm===2?['début ','fin '][S.dim]:['début ','mi-','fin '][S.dim];return`${part}${MOIS[month()]} ${year()}`;}
const hourTxt=()=>String(S.h).padStart(2,'0')+':00';
const isNight=()=>S.h<6||S.h>=21;
const wxToday=()=>S.wx[0].w;
const raining=()=>{const w=wxToday();return w==='rain'||w==='storm';};
function rollWx(m){const r=Math.random();const pr=RAIN[m];
 if((m===11||m<=1)&&r<0.08)return{w:'snow'};
 if(r<pr){if(m>=5&&m<=7&&Math.random()<0.2)return{w:'storm'};return{w:'rain'};}
 if((m===11||m<=2)&&Math.random()<0.35)return{w:'frost'};
 return{w:Math.random()<0.5?'sun':'cloud'};}
// avance le temps de dt heures
function advance(dt){S.hf+=dt;while(S.hf>=1){S.hf-=1;hourTick();}}
function hourTick(){
 jobsHour();
 // l'herbe coupée sèche au soleil
 if(!raining()&&S.h>=8&&S.h<=20)for(const p of ownP())if(p.cut>0)p.dry+=wxToday()==='sun'?1.2:0.8;
 S.h++;if(S.h>=24){S.h=0;dayTick();}
}
function dayTick(){
 S.day++;S.wx.shift();S.dim++;let newMonth=false;if(S.dim>=S.dpm){S.dim=0;S.mAbs++;newMonth=true;}
 S.wx.push(rollWx((S.mAbs+Math.floor((S.dim+5)/S.dpm))%12));
 const w=wxToday();
 // sécheresse au printemps
 if(month()>=3&&month()<=5){if(w==='sun'||w==='cloud'){S.streak++;if(S.streak>2)S.wk=Math.max(0.75,S.wk-0.015*DIFF[S.diff].wx);}else S.streak=0;}
 fieldsDay();animalsDay();pricesDay();shopDay();milkPickup();
 if(newMonth)monthTick();
 if(S.sale&&S.day>=S.sale.day&&!S.sale.done)hooks.auction();
 checkQuest();
}
// ================= VERGERS =================
// production selon l'âge du verger (en mois) : rien la 1re année, puis 30 %, 70 %, 100 %
function orchProd(P){const a=P.age||0;return a<12?0:a<24?0.3:a<36?0.7:1;}
function orchYield(id){const P=S.P[id],o=ORCH[P.orch];if(!o)return 0;const pc=PRC(id);
 let y=o.y*orchProd(P)*SOILS[pc.soil].k*(P.prK||1)*(P.fo?1:0.9)*(1-0.6*(P.dis||0))*(P.gel||1)*(P.bio?BIO_Y:1);
 if(S.diff===1&&orchProd(P))y=Math.max(y,o.y*orchProd(P)*0.85*SOILS[pc.soil].k);return y;}
const orchRipe=P=>{const o=ORCH[P.orch];return!!o&&o.rec.includes(month())&&(P.age||0)>=12&&!P.picked;};
function orchDay(id,P){const o=ORCH[P.orch];if(!o)return;const m=month();
 if(orchRipe(P)&&!P.ripeAl){P.ripeAl=1;hooks.alert('ripe'+id,'L',`${o.e} Les fruits du ${parName(id)} sont mûrs : il faut les cueillir avant fin ${MOIS[o.rec[o.rec.length-1]]} !`);}
 if(m===3&&wxToday()==='frost'&&(P.age||0)>=12&&!P.gelAl){P.gelAl=1;P.gel=(P.gel||1)*0.75;hooks.alert('gel'+id,'E',`🥶 Gel pendant la floraison au ${parName(id)} : une partie des fleurs est perdue (−25 % de fruits).`);}}
function orchMonth(id,P){const o=ORCH[P.orch];if(!o)return;const m=month();P.age=(P.age||0)+1;
 if(m===0){P.picked=0;P.ripeAl=0;P.fo=0;P.gel=1;P.gelAl=0;}
 if(m===2){P.prK=P.pr?1.1:0.9;P.pr=0;}
 const after=(o.rec[o.rec.length-1]+1)%12;if(m===after&&!P.picked&&P.age>=13){P.picked=1;hooks.alert('lost'+id,'E',`Oh non ! Les fruits du ${parName(id)} n’ont pas été cueillis à temps : ils sont tombés.`);}}
// ================= MALADIES (niveau ⭐⭐⭐⭐) =================
function disKey(P){if(P.kind==='verger')return(P.age||0)>=12?P.orch:null;return P.crop&&P.gr>0.15&&P.gr<1?P.crop:null;}
function disDay(id,P){const k=disKey(P);if(!k||!DIS[k])return;const m=month();const w=wxToday();const wet=w==='rain'||w==='storm'?1:w==='cloud'?0.5:0.15;
 if(P.prot&&S.day<P.prot)return;
 const season=m>=3&&m<=7?1:(m===2||m===8)?0.4:0;if(!season&&!(P.dis>0))return;
 if(!(P.dis>0)){if(Math.random()<0.07*DIS[k][1]*wet*season*(P.bio?1.6:1)){P.dis=0.05;}return;}
 P.dis=Math.min(1,P.dis+0.05*(0.4+wet)*(season||0.3));
 if(P.dis>0.12&&!P.disAl){P.disAl=1;const nm=P.kind==='verger'?'Les '+ORCH[P.orch].n.toLowerCase():'Le '+CROPS[P.crop].n.toLowerCase();hooks.alert('dis'+id,'E',`🦠 ${nm} du ${parName(id)} ${P.kind==='verger'?'ont':'a'} ${DIS[k][0]} ! Traite vite avec le pulvérisateur (ou l’entrepreneur), sinon la récolte va baisser.`);}}
// ================= TRAVAUX À LA MAIN (vergers) =================
// heures pour une équipe de saisonniers ; toi ou un ouvrier seul : 4 fois plus long
function handH(act,id,crop){const ha=PRC(id).ha;if(act==='planter')return 8*ha;if(act==='tailler')return 6*ha;if(act==='arracher')return 5*ha;if(act==='cueillir')return Math.max(2,0.3*orchYield(id)*ha);return 4*ha;}
function handCost(act,id,crop,team){const ha=PRC(id).ha,P=S.P[id];
 if(act==='planter'){const o=ORCH[crop];return o?o.plant*ha*(bioNow(crop)?1.1:1):0;}
 if(act==='cueillir')return team?ORCH[P.orch].pick*orchYield(id)*ha:0;
 if(act==='arracher')return ACTS.arracher.eta*ha;
 return team?(ACTS[act].eta||0)*ha:0;}
// ================= CHAMPS =================
function* ownIt(){for(let id=1;id<S.P.length;id++)if(S.P[id]&&S.P[id].own)yield id;}
function ownP(){const a=[];for(const id of ownIt())a.push(S.P[id]);return a;}
function fieldsDay(){
 const m=month(),rd=RD();
 for(const id of ownIt()){const P=S.P[id],pc=PRC(id),sk=SOILS[pc.soil].k;
  if(P.crop){const c=CROPS[P.crop];P.gr+=1/(c.m*S.dpm);
   if(m>=2&&m<=8&&P.gr<1)P.weed=Math.min(1,P.weed+0.05/S.dpm);
   if(c.grass&&P.gr>=1){Object.assign(P,{kind:'pre',crop:null,herb:1,gr:0,st:'chaume',cut:0});hooks.msg('L',`${parName(id)} est devenu une prairie : l’herbe pousse !`);continue;}
   if(P.gr>1.95){hooks.alert('lost'+id,'E',`Oh non ! Le ${c.n.toLowerCase()} du ${parName(id)} n’a pas été récolté à temps : la récolte est perdue.`);Object.assign(P,{crop:null,st:'chaume',gr:0,prev:P.crop,fo:0,az:0});continue;}
   if(P.gr>=1&&P.gr-1/(c.m*S.dpm)<1)hooks.alert('ripe'+id,'L',`${c.e} Le ${c.n.toLowerCase()} du ${parName(id)} est mûr : il faut le récolter !`);
  } else if(P.kind==='champ'&&m>=4&&m<=8)P.weed=Math.min(1,P.weed+0.03/S.dpm);
  if(P.kind==='verger')orchDay(id,P);
  if(DIFF[S.diff].dis)disDay(id,P);
  if(P.kind==='pre'){P.herb=Math.min(4.2,P.herb+GRASS[m]/S.dpm*sk*(P.fo?1.2:0.95)*(S.streak>4?0.5:1));if(m===0)P.fo=0;}
  if(P.straw>0&&raining())P.straw*=0.97;
  if(P.cut>0&&raining()){P.dry=Math.max(0,P.dry-10);P.cut*=0.95;}
 }
}
// ================= BÊTES =================
const nCows=()=>S.an.vache.c.length;
function nAn(k){const a=S.an[k];if(k==='vache')return a.c.length;if(k==='brebis')return a.n;return a.l.reduce((s,l)=>s+l.n,0);}
const cap=k=>{const b=BLD[k];return b.lv[S.bld[k]||0]?b.lv[S.bld[k]||0][0]:0;};
const capSp=k=>cap(SP[k].b);
// prend du fourrage (kg de matière sèche « utile ») : pâture d'abord, puis ensilage, foin, paille
function pastList(){if(!S.pastures)S.pastures=S.pasture?[S.pasture]:[];S.pastures=S.pastures.filter(id=>S.P[id]&&S.P[id].own&&S.P[id].kind==='pre');S.pasture=S.pastures[0]||0;return S.pastures;}
const grazeSeason=()=>month()>=3&&month()<=9;
function forage(needKg,graze){let got=0;const st=S.stock;
 if(graze&&grazeSeason()){const L=pastList();const tot=L.reduce((a,id)=>a+Math.max(0,(S.P[id].herb-0.3)*PRC(id).ha*1000),0);const t=Math.min(tot,needKg*0.92);
  if(tot>0)for(const id of L){const P=S.P[id],ha=PRC(id).ha;const av=Math.max(0,(P.herb-0.3)*ha*1000);P.herb-=t*(av/tot)/ha/1000;}got+=t;}
 const take=(k,ms,val)=>{if(got>=needKg)return;const want=(needKg-got)/val;const t=Math.min(st[k]*1000*ms,want);st[k]-=t/ms/1000;got+=t*val;};
 take('ensil',0.33,1);take('foin',0.85,1);take('paille',0.88,0.5);
 if(got<needKg*0.98&&S.autoFo!==false){const t=(needKg-got)/0.85/1000,c=t*price('foin')*1.25;if(S.money>=c||S.diff===1){pay('Fourrage',c);got=needKg;}}
 return needKg?got/needKg:1;}
function alimentTake(kg){const st=S.stock;const t=kg/1000;
 if(st.aliment>=t){st.aliment-=t;return 1;}
 const miss=t-st.aliment;st.aliment=0;
 if(S.autoAl){const c=miss*price('aliment');if(S.money>=c||S.diff===1){pay('Aliment',c);return 1;}}
 hooks.alert('alim','E','Il n’y a plus d’aliment pour les bêtes ! Achète-en au 📈 Marché ou fais-en au moulin.');return t?(t-miss)/t:1;}
function health(a,s,over){const D=DIFF[S.diff];
 if(s<0.85)a.h-=(0.85-s)*25;else a.h+=3;if(over)a.h-=3;
 if(D.sick&&Math.random()<0.012*D.sick){a.h-=22;return'sick';}
 a.h=clamp(a.h,S.diff===1?60:0,100);return null;}
function killSome(arr,k){if(!DIFF[S.diff].die)return 0;const a=S.an[k];if(a.h>=25)return 0;const n=Math.max(1,Math.round(nAn(k)*0.03));
 if(k==='vache'){a.c.splice(0,n);}else if(k==='brebis')a.n=Math.max(0,a.n-n);else{let r=n;for(const l of a.l){const t=Math.min(l.n,r);l.n-=t;r-=t;}a.l=a.l.filter(l=>l.n>0);}
 hooks.alert('die'+k,'E',`${SP[k].e} ${n} bête(s) sont mortes : elles étaient malades ou n’avaient pas assez à manger. Appelle le vétérinaire et nourris-les bien !`);return n;}
function animalsDay(){const rd=RD(),st=S.stock,A=S.an,dm=1/S.dpm;
 // vaches
 const V=A.vache;let nc=V.c.length,nh=V.hf.length;
 if(nc+nh){const s=forage((nc*18+nh*7)*rd,true);const ak=alimentTake(nc*3*rd);
  const over=nc>capSp('vache');const ev=health(V,s,over);if(ev==='sick')hooks.alert('sickV','L','🤒 Des vaches sont malades : appelle le vétérinaire dans 🐄 Animaux.');
  const k=Math.pow(Math.min(1,s),1.3)*(0.82+0.18*ak)*Math.sqrt(V.h/100)*(S.bld.traite>=2?1.1:1)*(S.bld.melange?1.08:1);
  let milk=0;for(let j=0;j<V.c.length;j++){milk+=LACT[Math.floor(V.c[j])%12]*rd*k;V.c[j]+=dm;
   if(V.c[j]>=12){V.c[j]-=12;if(Math.random()<0.5)V.hf.push(0);else earn('Veaux',120*S.pr.viande*BOOST());}}
  for(let j=V.hf.length-1;j>=0;j--){V.hf[j]+=dm;if(V.hf[j]>=24){V.hf.splice(j,1);if(V.c.length<capSp('vache'))V.c.push(0);else{earn('Bêtes',1500*S.pr.viande*BOOST());hooks.alert('heif','L','Une génisse est devenue vache, mais l’étable est pleine : elle a été vendue (1 500 L$). Agrandis l’étable !');}}}
  const tc=cap('tank');S.stock.lait+=milk;S.milkD=milk/rd;if(S.stock.lait>tc){hooks.alert('tank','E',`Le tank à lait déborde : ${fmt(S.stock.lait-tc)} L perdus ! Agrandis le tank dans 🏠 Bâtiments.`);S.stock.lait=tc;}
  st.lisier+=(nc+nh*0.5)*0.05*rd;killSome(null,'vache');V.ms=s;V.ak=ak;
  if(s<0.6)hooks.alert('faimV','L',`🐄 Tes vaches n’ont plus assez à manger (${Math.round(s*100)} %) : elles ne donnent presque plus de lait ! Achète du foin au 📈 Marché, mets-les en pâture ou fais de l’ensilage.`);}
 // taurillons Blanc-Bleu
 const B=A.bbb;let nb=nAn('bbb');
 if(nb){const s=forage(nb*9*rd,false);alimentTake(nb*2*rd);const pa=nb*5*rd/1000;if(st.paille>=pa)st.paille-=pa;else{st.paille=0;B.h-=2;hooks.alert('pail','L','Plus de paille pour la litière des Blanc-Bleu !');}
  health(B,s,nb>capSp('bbb'));for(const l of B.l)l.a+=dm*Math.min(1,s+0.1);st.fumier+=nb*0.025*rd;killSome(null,'bbb');B.ms=s;}
 // cochons
 const C=A.porc;let np=nAn('porc');
 if(np){const ak=alimentTake(np*2.5*rd);health(C,ak,np>capSp('porc'));for(const l of C.l)l.a+=dm*ak;st.lisier+=np*0.005*rd;killSome(null,'porc');C.ms=ak;}
 // poules
 const H=A.poule;let nq=nAn('poule');
 if(nq){const ak=alimentTake(nq*0.12*rd);health(H,ak,nq>capSp('poule'));let eggs=0;for(const l of H.l){eggs+=l.n*(l.a<14?0.9:0.55)*rd*ak*(H.h/100);l.a+=dm;}
  st.fumier+=nq*0.0001*rd;S.eggs=eggs;killSome(null,'poule');H.ms=ak;} else S.eggs=0;
 // brebis
 const O=A.brebis;if(O.n||O.ag.length){const s=forage((O.n*2+O.ag.reduce((a,l)=>a+l.n,0)*0.8)*rd,true);health(O,s,O.n>capSp('brebis'));for(const l of O.ag)l.a+=dm;st.fumier+=O.n*0.002*rd;killSome(null,'brebis');O.ms=s;}
 // fosse et fumière
 if(st.lisier>cap('fosse')){st.lisier=cap('fosse');pay('Amendes',300);hooks.alert('fosse','E','La fosse à lisier déborde ! Amende de 300 L$ chaque jour. Épands le lisier sur tes champs, fais-la vider par un voisin (🏠 Bâtiments → Fosse à lisier) ou agrandis-la.');}
 else if(st.lisier>cap('fosse')*0.85)hooks.alert('fosse85','L','La fosse à lisier est presque pleine : épands du lisier sur un champ ou une prairie.');
 if(st.fumier>cap('fumiere')){st.fumier=cap('fumiere');hooks.alert('fum','L','La fumière est pleine : épands le fumier sur un champ.');}
}
function vet(k){const n=nAn(k);const c=150+n*8;if(S.money<c)return false;pay('Vétérinaire',c);S.an[k].h=100;return true;}
// ================= MARCHÉ =================
const SEASON=[.06,.08,.08,.06,.03,0,-.08,-.1,-.06,-.02,.02,.04];
const BOOST=()=>({1:1.6,2:1.35,3:1.15})[S.diff]||1;
const sellP=k=>price(k)*BOOST();
function price(k){const P=PROD[k];if(!P)return 0;let s=P.g?SEASON[month()]:0;return P.p*(S.pr[k]||1)*(1+s);}
const milkPrice=()=>0.45*S.pr.lait*BOOST();
const eggPrice=()=>0.11*S.pr.oeuf*BOOST();
function pricesDay(){const pv=DIFF[S.diff].pv;for(const k in S.pr){let f=S.pr[k];f+=(1-f)*0.06+(Math.random()-0.5)*pv*0.35;S.pr[k]=clamp(f,1-pv*2,1+pv*2);}
 if(S.day%2===0){S.hist.push({d:S.day,ble:price('ble'),lait:milkPrice()});if(S.hist.length>120)S.hist.shift();}}
function canSell(k){const P=PROD[k];if(P.sea&&!P.sea.includes(month()))return false;return true;}
function sell(k,q){q=Math.min(q,S.stock[k]);if(q<=0||!canSell(k))return 0;const v=q*sellP(k);S.stock[k]-=q;earn('Ventes',v);return v;}
function milkPickup(){const l=S.stock.lait;if(l>0){const v=l*milkPrice();earn('Lait',v);S.stat.milk+=l;S.stock.lait=0;S.lastMilk=v;}
 const e=S.eggs||0;if(e>0){earn('Œufs',e*eggPrice());}}
function shopDay(){const lv=S.bld.magasin;if(!lv){return;}const rd=RD()*lv;let tot=0;
 const take=(k,q,p)=>{const t=Math.min(S.stock[k]||0,q);if(t>0){S.stock[k]-=t;tot+=t*p;}};
 const e=Math.min(S.eggs||0,150*rd);if(e>0){S.eggs-=e;tot+=e*0.25;}
 take('lait',60*rd,0.95);take('pdt',0.1*rd,700);take('carotte',0.08*rd,1500);take('poireau',0.05*rd,3000);
 take('pomme',0.12*rd,1400);take('poire',0.08*rd,1800);take('cerise',0.03*rd,7000);
 for(const k of['pdtB','carotteB','poireauB','pommeB','poireB','ceriseB'])if(S.stock[k]>0)take(k,0.05*rd,PROD[k].p*2.5);
 if(tot>0){tot*=BOOST();earn('Magasin',tot);S.stat.shop+=tot;}}
// anciennes parties : ajoute les nouveaux produits
function fixSave(){if(!S)return;for(const k in PROD){if(S.pr[k]==null)S.pr[k]=1;if(S.stock[k]==null)S.stock[k]=0;}}
function earn(cat,v){S.money+=v;acc(cat,v);const y=year();S.stat.ca[y]=(S.stat.ca[y]||0)+v;}
function pay(cat,v){S.money-=v;acc(cat,-v);}
function acc(cat,v){const y=year();const a=S.acct[y]||(S.acct[y]={});a[cat]=(a[cat]||0)+v;if(!S.am)S.am={};const k=S.mAbs;const b=S.am[k]||(S.am[k]={});b[cat]=(b[cat]||0)+v;for(const x in S.am)if(+x<k-13)delete S.am[x];}
// ================= TERRES ET BANQUE =================
function landPrice(id){const p=PRC(id),P=S.P[id];return Math.round(p.ha*35000*SOILS[p.soil].pk*(P.kind==='pre'?0.75:1)*(1+0.15*Math.max(0,1-p.dist/25))/100)*100;}
const ownHa=()=>{let h=0;for(const id of ownIt())h+=PRC(id).ha;return h;};
const debt=()=>S.loans.reduce((s,l)=>s+l.left,0);
function assets(){let v=0;for(const id of ownIt())if(S.P[id].own===1)v+=landPrice(id);for(const k in S.bld){const b=BLD[k];for(let l=1;l<=S.bld[k];l++)v+=(b.lv[l]?b.lv[l][1]:0)*0.5;}for(const m of S.mach)v+=machValue(m)*0.5;return v;}
const loanCap=()=>Math.max(0,Math.floor((assets()*0.7-debt())/1000)*1000);
const RATE=0.035;
function takeLoan(a){if(a>loanCap())return false;const r=RATE/12;const pay=a*r/(1-Math.pow(1+r,-120));S.loans.push({amt:a,left:a,pay});S.money+=a;return true;}
function repay(l){if(S.money<l.left)return false;S.money-=l.left;S.loans.splice(S.loans.indexOf(l),1);return true;}
function newSale(){const cand=M.parcels.filter(p=>p&&!S.P[p.id].own&&p.dist<30);if(!cand.length)return;
 const p=cand[Math.floor(Math.random()*cand.length)];const base=landPrice(p.id);
 const bid=[];const nb=2+Math.floor(Math.random()*2);const names=FARMERS.filter((_,k)=>k!==p.owner).sort(()=>Math.random()-0.5);
 for(let k=0;k<nb;k++)bid.push({n:names[k],max:Math.round(base*(0.95+Math.random()*0.4)/500)*500});
 S.sale={pid:p.id,day:S.day+S.dpm,start:Math.round(base*0.8/500)*500,bid,done:0};
 hooks.msg('L',`📜 Vente publique annoncée chez le notaire : ${parName(p.id)} (${fmtHa(p.ha)}), dans un mois. Prix de départ : ${money(S.sale.start)} L$. Regarde dans 🗺️ Terres !`);}
function newRent(){const cand=M.parcels.filter(p=>p&&!S.P[p.id].own&&p.dist<26&&(!S.sale||S.sale.pid!==p.id));if(!cand.length)return;
 const p=cand[Math.floor(Math.random()*cand.length)];S.rent={pid:p.id,until:S.mAbs+3};}
function rentAccept(){const r=S.rent;if(!r)return;const P=S.P[r.pid];P.own=2;P.rentEnd=S.mAbs+108;Object.assign(P,{crop:null,st:'chaume',straw:0,weed:0.3});S.rent=null;}
const fmtHa=h=>(Math.round(h*100)/100).toLocaleString('fr-FR')+' ha';
// ================= MACHINES =================
const MC=m=>CAT[m.k];
function machValue(m){const c=MC(m);return c.p*(1-m.wear)*0.75;}
function chOf(m){const c=MC(m);return Math.round((c.ch||0)*(m.up.mot?1.1:1));}
const maxCh=()=>Math.max(0,...S.mach.filter(m=>MC(m).ty==='trac').map(chOf));
const busy=m=>S.jobs.some(j=>j.mids.includes(m.id));
const repairCost=m=>Math.round(MC(m).p*m.wear*0.12*(S.bld.atelier?0.5:1));
function repair(m){const c=repairCost(m);if(S.money<c)return false;pay('Réparations',c);m.wear=0;m.broken=0;for(const j of S.jobs)if(j.mids.includes(m.id)&&j.pause==='panne')j.pause=null;return true;}
function refreshOcc(){S.occ=[];const keys=Object.keys(CAT).filter(k=>!CAT[k].leg&&CAT[k].ty!=='coupe');
 for(let k=0;k<4;k++){const c=keys[Math.floor(Math.random()*keys.length)];const w=0.3+Math.random()*0.35;S.occ.push({k:c,wear:Math.round(w*100)/100,p:Math.round(CAT[c].p*(1-w)*0.8/500)*500});}}
function buyMach(k,price,wear){if(S.money<price)return null;pay('Machines',price);const m={id:S.nid++,k,wear:wear||0,hrs:0,up:{}};S.mach.push(m);return m;}
function sellMach(m){if(busy(m))return false;const v=Math.round(machValue(m));earn('Ventes de machines',v);S.mach.splice(S.mach.indexOf(m),1);return v;}
const upPrice=(m,u)=>UPG[u].p||Math.round(MC(m).p*UPG[u].pk/100)*100;
// ================= TRAVAUX =================
const SOWT={semoir:'semoir',mono:'mono',plant:'plant'};
function sowWin(c){const m=month();if(c.sow.includes(m))return 1;if(c.ok.includes(m))return 0.85;return 0;}
// cultures qu'on peut semer ce mois-ci (1 = bonne période, 0.85 = un peu tard)
function sowNow(min){return cropsOpen().filter(k=>sowWin(CROPS[k])>=(min||0.85));}
// prochain mois où on peut semer quelque chose
function nextSowTxt(){const m=month();for(let d=1;d<=12;d++){const mm=(m+d)%12;const L=cropsOpen().filter(k=>CROPS[k].sow.includes(mm));if(L.length)return MOIS[mm]+' ('+L.slice(0,3).map(k=>CROPS[k].e+' '+CROPS[k].n.replace(/\s*\(.*\)/,'').toLowerCase()).join(', ')+')';}return'';}
function cropsOpen(){return Object.keys(CROPS).filter(k=>!CROPS[k].leg||S.q>=6);}
// la machine qu'il faut pour un travail sur une parcelle
function needType(act,P,crop){if(act==='semis')return CROPS[crop].sem;if(act==='recolte')return CROPS[P.crop].rec;return ACTS[act].t;}
// toutes les façons de faire ce travail avec tes machines : [{trac, tool, ...}]
function combos(act,id,crop){const P=S.P[id];const ty=needType(act,P,crop);const out=[];
 const tools=S.mach.filter(m=>MC(m).ty===ty);const tracs=S.mach.filter(m=>MC(m).ty==='trac');
 for(const t of tools){const c=MC(t);
  if(c.self){if(act==='recolte'&&CROPS[P.crop].coupe&&!S.mach.some(m=>MC(m).ty==='coupe')){out.push({tool:t,bad:'Il faut une coupe à maïs'});continue;}out.push({tool:t});continue;}
  for(const tr of tracs){const ch=chOf(tr);let need=c.need*(act==='labour'&&PRC(id).soil==='argile'?1.25:1);const lim=tr.up.rel?0.5:0.65;
   if(ch<need*lim)out.push({trac:tr,tool:t,bad:`Trop lourd (${Math.round(need)} ch, le tracteur a ${ch} ch)`});else out.push({trac:tr,tool:t});}}
 return out;}
function remorqueFree(ex){return S.mach.filter(m=>MC(m).ty==='remorque'&&!busy(m)&&!ex.includes(m.id)).sort((a,b)=>MC(b).cap-MC(a).cap)[0];}
// calcule la durée, le gasoil et le coût d'un travail
function plan(act,id,o){const P=S.P[id],pc=PRC(id),ha=pc.ha;const travel=Math.max(0.15,pc.dist*0.05/20*2);
 if(ACTS[act].hand){const H=handH(act,id,o.crop),team=!!o.eta;const h=team?2+H:H*4;return{h,cost:handCost(act,id,o.crop,team)+(o.who==='ouv'&&!S.freeW?18*h:0),fuelH:0,wait:team?4+Math.floor(Math.random()*6):0,eta:team?1:0,tr:0.02,trips:0,note:''};}
 if(o.eta){const ty=needType(act,P,o.crop);const per=act==='recolte'?ETA_REC[ty]:act==='semis'?(ETA_SEM[ty]||ACTS.semis.eta):ACTS[act].eta;let cost=per*ha+extraCost(act,P,o.crop,ha);
  const h=Math.max(2,ha/2.5+travel);return{h,cost,fuelH:0,wait:24+Math.floor(Math.random()*12),eta:1,tr:0};}
 const tool=o.tool,c=MC(tool),tr=o.trac;let rate=c.w*c.v/10*0.8;let fuelH=c.self?c.conso:MC(tr).conso;
 if(tr){const bk=BR[MC(tr).br];rate*=bk.vk;if(tr.up.gps)rate*=1.1;if(tr.up.jum)rate*=1.05;
  let need=c.need*(act==='labour'&&pc.soil==='argile'?1.25:1);const ch=chOf(tr);if(ch<need)rate*=Math.pow(ch/need,0.8);
  if(pc.soil==='sable'&&(act==='labour'||act==='dech'))rate*=1.1;}
 if(act==='presse'&&S.mach.some(m=>MC(m).ty==='andain'))rate*=1.2;
 let h=ha/rate+travel,trips=0,note='';
 if(act==='lisier'||act==='fumier'){const vol=ha*(act==='lisier'?30:25);const have=S.stock[act];const use=Math.min(vol,have);trips=Math.ceil(use/c.cap);h=use/vol*ha/rate+trips*(travel+0.25);note=`${trips} allers-retours`;if(use<vol)note+=` (pas assez : ${fmt(have)} ${act==='lisier'?'m³':'t'} pour ${fmt(vol)})`;}
 if(act==='recolte'||act==='autochar'){const t=act==='recolte'?estYield(id)*ha:P.cut/0.35;const cp=c.cap||(act==='autochar'?8:0);
  if(cp>0&&!o.rem){trips=Math.ceil(t/cp);h+=trips*(travel+0.2);note=`${trips} allers-retours pour vider (prends une remorque pour aller plus vite)`;}
  if(c.ty==='ensileuse'&&!o.rem){h*=3;note='Sans remorque, l’ensileuse doit s’arrêter souvent (×3)';}
  if(o.rem){h*=1.04;note=`La ${MC(o.rem).n.toLowerCase()} suit et vide à la ferme`;}}
 const cost=extraCost(act,P,o.crop,ha)+fuelH*h*1.0+(o.who==='ouv'&&!S.freeW?18*h:0);
 return{h,cost,fuelH,trips,note,tr:travel/h/2};}
const ETA_SEM={semoir:65,mono:95,plant:280};
function extraCost(act,P,crop,ha){if(act==='semis')return CROPS[crop].seed*ha*(bioNow(crop)?1.3:1);if(P&&P.bio&&act==='desherb')return 0;if(P&&P.bio&&act==='traiter')return 45*ha;return(ACTS[act].cost||0)*ha;}
// le joueur a choisi de semer ou planter en bio (niveau ⭐⭐⭐⭐)
function bioNow(k){return!!(DIFF[S.diff].bio&&S.bioSel&&(BIO_OK.includes(k)||ORCH[k]));}
const workersBusy=()=>S.jobs.filter(j=>j.who==='ouv').length;
const meBusy=()=>S.jobs.some(j=>j.who==='moi');
function startJob(act,id,o){const p=plan(act,id,o);const P=S.P[id];
 const j={id:S.nid++,pid:id,act,crop:o.crop||null,who:o.eta?'eta':o.who,mids:[],h:p.h,prog:0,wait:p.wait||0,fuelH:p.fuelH,tr:p.tr||0.05,pause:null,rem:o.rem?o.rem.id:0,hand:ACTS[act].hand?1:0,bio:(act==='semis'||act==='planter')&&bioNow(o.crop)?1:0};
 if(!o.eta&&!j.hand){j.mids.push(o.tool.id);if(o.trac)j.mids.push(o.trac.id);if(o.rem)j.mids.push(o.rem.id);}
 // ce qui se paie au départ : semences, engrais, produit, ou l'entrepreneur
 const up=o.eta?p.cost:j.hand?handCost(act,id,o.crop,false):extraCost(act,P,o.crop,PRC(id).ha);if(up>0)pay(j.hand?(act==='planter'?'Arbres fruitiers':'Saisonniers'):o.eta?'Entrepreneur':act==='semis'?'Semences':'Engrais et produits',up);
 S.jobs.push(j);return j;}
function cancelJob(j){S.jobs.splice(S.jobs.indexOf(j),1);}
const RAINSTOP={recolte:1,presse:1,fane:1,fauche:0};
function jobsHour(){const D=DIFF[S.diff];
 for(const j of S.jobs.slice()){
  if(j.wait>0){j.wait--;continue;}
  const ms=j.mids.map(id=>S.mach.find(m=>m.id===id)).filter(Boolean);
  const trac=ms.find(m=>MC(m).ty==='trac'||MC(m).self);
  let pz=null;
  if(isNight()&&!(trac&&trac.up.led))pz='nuit';
  else if(raining()&&(j.act==='presse'||j.act==='fane'||(j.act==='recolte'&&['moiss'].includes(CROPS[S.P[j.pid].crop]?.rec))))pz='pluie';
  else if(wxToday()==='snow')pz='neige';
  if(j.pause==='panne')pz='panne';
  j.pause=pz;if(pz)continue;
  j.prog+=1/j.h;
  if(j.who!=='eta'){const f=j.fuelH;pay('Gasoil',f);if(j.who==='ouv'&&!S.freeW)pay('Salaires',18);
   for(const m of ms){m.hrs++;m.wear=Math.min(1,m.wear+0.0018*(BR[MC(m).br||'lili']?.wk||1));
    if(D.brk&&m.wear>0.8&&Math.random()<0.01*D.brk){m.broken=1;j.pause='panne';hooks.alert('panne'+m.id,'E',`🔧 Panne ! ${MC(m).n} est en panne. Fais-la réparer dans 🚜 Machines.`);}}
   if(D.tasse&&raining()&&trac&&(MC(trac).tier>=3||MC(trac).self)&&!trac.up.jum)S.P[j.pid].tasse=0.95;}
  if(j.prog>=1)finishJob(j);
 }}
function estYield(id,raw){const P=S.P[id],c=CROPS[P.crop];if(!c||!c.y)return 0;const pc=PRC(id);
 let y=c.y*SOILS[pc.soil].k*(P.fo?1:0.85)*(P.az?1:0.8)*(1-0.25*P.weed)*P.sowK*(P.rolled?1.03:1)*P.wk*P.tasse;
 if(P.prev){const pv=CROPS[P.prev];if(pv&&pv.cer&&c.cer)y*=0.9;else if(pv&&(P.prev==='bett'||P.prev==='colza'||P.prev==='pdt'))y*=1.08;}
 if(P.gr>1.25)y*=Math.max(0,1-(P.gr-1.25)*1.4);
 if(P.bio)y*=BIO_Y;if(P.dis)y*=1-0.6*P.dis;
 if(S.diff===1)y=Math.max(y,c.y*0.82*SOILS[pc.soil].k);return y;}
function store(k,t){const st=S.stock;let cp=Infinity,used=0;
 if(GRAIN.includes(k)){cp=cap('silo');used=GRAIN.reduce((s,g)=>s+st[g],0);}
 else if(k==='paille'||k==='foin'){cp=cap('grange');used=st.paille+st.foin;}
 else if(k==='ensil'){cp=cap('couloir');used=st.ensil;}
 const room=Math.max(0,cp-used),put=Math.min(room,t);st[k]+=put;const over=t-put;
 if(over>0.01){const v=over*(k==='ensil'?40:sellP(k)*0.85);earn('Ventes',v);hooks.msg('E',`Plus de place pour ${fmt(over)} t de ${PROD[k].n.toLowerCase()} : vendues tout de suite, moins cher (${money(v)} L$). Agrandis ${k==='ensil'?'le silo couloir':GRAIN.includes(k)?'les silos':'la grange'} !`);}
 return put;}
function finishJob(j){S.jobs.splice(S.jobs.indexOf(j),1);const P=S.P[j.pid],pc=PRC(j.pid),ha=pc.ha;const nm=parName(j.pid);let txt='';
 switch(j.act){
  case'labour':Object.assign(P,{st:'lab',weed:0,straw:0,kind:'champ',cut:0});txt='est labouré';break;
  case'dech':Object.assign(P,{st:'dech',weed:P.weed*0.5,straw:0});txt='est déchaumé';break;
  case'herse':P.st='herse';txt='est hersé : prêt à semer';break;
  case'semis':{const c=CROPS[j.crop];Object.assign(P,{crop:j.crop,gr:0,st:'seme',az:0,rolled:0,sowK:sowWin(c)||0.7,wk:1,tasse:P.tasse,bio:j.bio?1:0,dis:0,disAl:0,prot:0});S.wk=1;txt=`est semé en ${c.n.toLowerCase()}${j.bio?' bio 🌿':''}`;break;}
  case'rouler':P.rolled=1;txt='est roulé';break;
  case'desherb':P.weed=P.bio?P.weed*0.4:0;txt=P.bio?'est désherbé (à la machine, c’est du bio : il reste quelques mauvaises herbes)':'est désherbé';break;
  case'traiter':P.dis=P.bio?(P.dis||0)*0.4:0;P.disAl=0;P.prot=S.day+Math.round(S.dpm*(P.bio?0.5:1));txt=P.bio?'est traité au cuivre (bio : ça soigne moins bien)':'est traité : la maladie est stoppée';break;
  case'planter':{const o=ORCH[j.crop];Object.assign(P,{kind:'verger',orch:j.crop,age:0,picked:0,ripeAl:0,pr:0,prK:1,fo:0,az:0,dis:0,disAl:0,prot:0,gel:1,bio:j.bio?1:0,crop:null,st:'chaume',straw:0,weed:0,cut:0});txt=`est planté en ${o.n.toLowerCase()}${j.bio?' bio 🌿':''} : premiers fruits dans un an`;break;}
  case'tailler':P.pr=1;txt='est taillé : plus de fruits cette année';break;
  case'cueillir':{const o=ORCH[P.orch];const t=orchYield(j.pid)*ha;const k=o.pr+(P.bio?'B':'');S.stock[k]=(S.stock[k]||0)+t;S.stat.harv[o.pr]=(S.stat.harv[o.pr]||0)+t;P.picked=1;P.dis=0;P.disAl=0;txt=`est cueilli : ${fmt(t)} t de ${PROD[k].n.toLowerCase()}`;break;}
  case'arracher':Object.assign(P,{kind:'champ',orch:null,age:0,st:'chaume',fo:0,az:0,bio:0,dis:0,weed:0.2,straw:0,prev:null});txt='n’a plus d’arbres : c’est de nouveau un champ';break;
  case'lisier':case'fumier':{const vol=ha*(j.act==='lisier'?30:25);const use=Math.min(vol,S.stock[j.act]);S.stock[j.act]-=use;
   if(use>=vol*0.6){if(P.crop&&!CROPS[P.crop].grass)P.az=1;else P.fo=1;}txt=`a reçu ${fmt(use)} ${j.act==='lisier'?'m³ de lisier':'t de fumier'}`;break;}
  case'engrais':if(P.crop||P.kind==='pre'){if(P.kind==='pre')P.fo=1;else P.az=1;}else P.fo=1;txt='a reçu de l’engrais';break;
  case'recolte':{const c=CROPS[P.crop];const t=estYield(j.pid)*ha;const pk=P.bio&&PROD[c.pr+'B']?c.pr+'B':c.pr;const put=store(pk,t);
   S.stat.harv[P.crop]=(S.stat.harv[P.crop]||0)+t;const yr=S.stat.yr[year()]||(S.stat.yr[year()]={});yr[P.crop]=1;if(!S.stat.hm)S.stat.hm={};S.stat.hm[P.crop==='orgeP'?'orge':P.crop]=S.mAbs;
   Object.assign(P,{prev:P.crop,crop:null,st:'chaume',gr:0,fo:0,az:0,weed:Math.min(P.weed,0.3),straw:c.st*ha*SOILS[pc.soil].k,tasse:1,rolled:0,dis:0,disAl:0,prot:0});
   txt=`est récolté : ${fmt(t)} t de ${PROD[pk].n.toLowerCase()} (${(Math.round(t/ha*10)/10).toLocaleString('fr-FR')} t/ha)`;if(c.st)txt+='. La paille est restée au champ : tu peux la presser';break;}
  case'presse':if(P.kind==='pre'){const t=P.cut/0.85;store('foin',t);txt=`a donné ${fmt(t)} t de foin (${Math.round(t/0.25)} balles)`;P.cut=0;P.dry=0;}
   else{const t=P.straw;store('paille',t);txt=`a donné ${fmt(t)} t de paille (${Math.round(t/0.3)} balles)`;P.straw=0;}break;
  case'fauche':P.cut=Math.max(0,P.herb-0.4)*ha;P.herb=0.4;P.dry=0;P.fo=0;txt='est fauché : fais sécher pour le foin, ou ramasse pour l’ensilage';break;
  case'fane':P.dry+=12;txt='est fané';break;
  case'autochar':{const t=P.cut/0.35;store('ensil',t);P.cut=0;txt=`a donné ${fmt(t)} t d’ensilage d’herbe`;break;}
 }
 hooks.msg(j.who==='eta'?'L':'E',`${ACTS[j.act].e} ${nm} ${txt}.`);
 hooks.done&&hooks.done(j);
}
// ce que le jeu conseille de faire sur une parcelle
function nextStep(id){const P=S.P[id],m=month();const ha=PRC(id).ha,D=DIFF[S.diff];
 if(P.kind==='verger'){const o=ORCH[P.orch];
  if(D.dis&&P.dis>0.1)return{a:'traiter',t:`Tes ${o.n.toLowerCase()} ont ${DIS[P.orch][0]} : traite-les vite !`};
  if(orchRipe(P))return{a:'cueillir',t:`Les fruits sont mûrs : cueille-les avant fin ${MOIS[o.rec[o.rec.length-1]]} !`};
  if(ORCH_TAILLE.includes(m)&&!P.pr)return{a:'tailler',t:'C’est l’hiver : taille les arbres pour avoir plus de fruits.'};
  if(!P.fo&&m>=1&&m<=4){const a=S.stock.lisier>=ha*30?'lisier':S.stock.fumier>=ha*25?'fumier':P.bio?null:'engrais';return{a,t:a?'Au printemps, nourris tes arbres (lisier, fumier ou engrais).':'En bio, les arbres se nourrissent de fumier ou de lisier : il t’en faut.'};}
  if((P.age||0)<12)return{t:`Les jeunes ${o.n.toLowerCase()} grandissent : premiers fruits en ${MOIS[o.rec[0]]} de l’an prochain.`};
  return{t:`Les ${o.n.toLowerCase()} poussent. Prochaine cueillette : ${MOIS[o.rec[0]]}.`};}
 if(P.crop&&D.dis&&P.dis>0.1&&P.gr<1&&DIS[P.crop])return{a:'traiter',t:`Ton ${CROPS[P.crop].n.toLowerCase()} a ${DIS[P.crop][0]} : traite vite, sinon la récolte va baisser !`};
 if(P.kind==='pre'){if(P.cut>0)return P.dry>=24?{a:'presse',t:'L’herbe est sèche : presse le foin.'}:{a:'fane',alt:'autochar',t:'Fane l’herbe pour la faire sécher (foin), ou ramasse-la tout de suite pour l’ensilage.'};
  if(P.herb>=2.6&&m>=4&&m<=9)return{a:'fauche',t:'L’herbe est haute : fauche-la pour faire du foin ou de l’ensilage.'};
  if(!P.fo&&m>=1&&m<=4)return{a:S.stock.lisier>=PRC(id).ha*30?'lisier':'engrais',t:'Au printemps, une prairie fumée pousse mieux.'};return{t:'L’herbe pousse. Tes vaches peuvent y pâturer de avril à octobre.'};}
 if(P.crop){const c=CROPS[P.crop];if(P.gr>=1&&c.rec)return{a:'recolte',t:`C’est mûr : récolte le ${c.n.toLowerCase()} !`};
  if(P.weed>0.3&&P.gr<0.8)return{a:'desherb',t:'Il y a des mauvaises herbes : désherbe.'};
  if(c.grass)return{t:'L’herbe lève : quand elle sera bien installée, le champ deviendra une prairie à faucher.'};
  if(!P.az&&P.gr<0.8&&m>=1&&m<=5){if(P.bio){const ok=S.stock.lisier>=ha*30&&P.gr<0.6;return{a:ok?'lisier':null,t:ok?'Au printemps, il faut de l’azote : en bio, épands du lisier.':'En bio, pas d’engrais acheté : l’azote vient du lisier ou du fumier épandu avant le semis.'};}return{a:S.stock.lisier>=PRC(id).ha*30&&!c.cer&&P.gr<0.6?'lisier':'engrais',t:'Au printemps, il faut de l’azote (engrais ou lisier).'};}
  return{t:`Le ${c.n.toLowerCase()} pousse${c.rec?' : récolte vers '+MOIS[Math.round((m+(1-P.gr)*c.m))%12]:''}.`};}
 if(P.straw>0.5)return{a:'presse',alt:P.st==='chaume'?'labour':null,t:'La paille est au champ : presse-la, ou laboure pour l’enfouir.'};
 if(P.st==='chaume')return{a:'labour',alt:'dech',t:'Laboure (ou déchaume) le champ pour préparer la terre.'};
 if(!P.fo&&(S.stock.lisier>=PRC(id).ha*15||S.stock.fumier>=PRC(id).ha*12))return{a:S.stock.lisier>=PRC(id).ha*15?'lisier':'fumier',alt:P.st==='chaume'?'labour':P.st==='herse'?(sowNow().length?'semis':null):'herse',t:'Épands le lisier ou le fumier de tes bêtes avant de semer : c’est gratuit et ça remplace l’engrais.'};
 if(P.st==='lab'||P.st==='dech')return{a:'herse',t:'Herse pour préparer le semis.'};
 if(P.st==='herse'){const ok=sowNow(1),late=sowNow(0.85).filter(k=>!ok.includes(k));const L=k=>k.map(k=>CROPS[k].e+' '+CROPS[k].n.toLowerCase()).join(', ');
  if(ok.length)return{a:'semis',t:'Le champ est prêt : sème ! C’est le bon moment pour : '+L(ok)+'.'};
  if(late.length)return{a:'semis',t:'Le champ est prêt. Tu peux encore semer, un peu tard (la récolte sera plus petite) : '+L(late)+'. Sinon, attends '+nextSowTxt()+'.'};
  return{t:'Le champ est prêt. Rien ne se sème ce mois-ci : attends '+nextSowTxt()+'. Ne refais pas le labour, la terre reste prête.'};}
 return{t:''};}
// actions possibles sur une parcelle
function actsFor(id){const P=S.P[id],a=[];const D=DIFF[S.diff];
 if(P.kind==='verger'){a.push('cueillir','tailler','lisier','fumier');if(!P.bio)a.push('engrais');if(D.dis)a.push('traiter');return a;}
 if(P.kind==='pre'){if(P.cut>0){a.push('fane','presse','autochar');}else a.push('fauche');a.push('lisier','fumier','engrais','labour');return a;}
 if(P.crop){if(P.gr<0.3&&!P.rolled)a.push('rouler');a.push('desherb');if(!CROPS[P.crop].grass){if(!P.bio)a.push('engrais');a.push('lisier');if(D.dis)a.push('traiter');a.push('recolte');}return a;}
 if(P.straw>0.5)a.push('presse');if(P.st==='chaume')a.push('labour','dech');else if(P.st==='dech')a.push('labour');a.push('lisier','fumier','engrais');if(P.st!=='herse')a.push('herse');a.push('semis');return a;}
function canAct(id,act){const P=S.P[id],m=month();
 if(S.jobs.some(j=>j.pid===id))return'Un travail est déjà en cours sur cette parcelle';
 const o=ORCH[P.orch],ha=PRC(id).ha;
 if(P.kind==='verger'&&['lisier','fumier','engrais'].includes(act)){if(act!=='engrais'&&S.stock[act]<1)return act==='lisier'?'La fosse à lisier est vide':'Il n’y a pas de fumier';if(act==='engrais'&&P.bio)return'Interdit en bio : utilise le lisier ou le fumier';if(P.fo)return'Déjà fait cette année';if(m<1||m>4)return'Au printemps (de février à mai)';return null;}
 switch(act){
  case'planter':if(P.kind!=='champ'||P.crop)return'Seulement sur un champ sans culture';if(ha>ORCH_MAX)return`Un verger, c’est pour les petits champs (${ORCH_MAX} ha au plus)`;if(!ORCH_PLANT.includes(m))return'On plante les arbres de novembre à mars';if(wxToday()==='frost')return'Il gèle : on ne plante pas aujourd’hui';break;
  case'tailler':if(!ORCH_TAILLE.includes(m))return'On taille en hiver (de novembre à février)';if(P.pr)return'Déjà taillé cet hiver';break;
  case'cueillir':if((P.age||0)<12)return`Les arbres sont encore jeunes : premiers fruits en ${MOIS[o.rec[0]]} de l’an prochain`;if(P.picked&&o.rec.includes(m))return'Déjà cueilli cette année';if(!o.rec.includes(m))return`Pas la saison : cueillette en ${o.rec.map(x=>MOIS[x]).join(' et ')}`;break;
  case'traiter':if(!(P.dis>0.03))return'Pas de maladie pour l’instant';if(P.crop&&P.gr>=1)return'C’est mûr : récolte plutôt';break;
  case'arracher':break;
  case'herse':if(P.st!=='lab'&&P.st!=='dech')return'Il faut d’abord labourer ou déchaumer';break;
  case'semis':if(P.st!=='herse')return'Il faut d’abord herser';if(!sowNow().length)return'Rien ne se sème ce mois-ci. Prochains semis : '+nextSowTxt();break;
  case'recolte':if(!P.crop)return'Rien à récolter';if(P.gr<1){const ri=ripeInfo(id);return'Pas encore mûr'+(ri?' : '+ri.txt.replace('mûr ',''):'');}break;
  case'presse':if(P.kind==='pre'){if(!(P.cut>0))return'Il faut d’abord faucher';if(P.dry<24)return`L’herbe n’est pas encore sèche (${Math.round(P.dry/24*100)} %)`;}else if(!(P.straw>0.5))return'Pas de paille au champ';break;
  case'fane':case'autochar':if(!(P.cut>0))return'Il faut d’abord faucher';break;
  case'fauche':if(P.herb<1)return'L’herbe est trop courte';if(m<3||m>9)return'On ne fauche pas en hiver : l’herbe ne sécherait pas (d’avril à octobre)';break;
  case'desherb':if(!P.crop)return'Rien à désherber : il n’y a pas de culture';if(P.weed<0.05)return'Pas de mauvaises herbes';if(P.gr>=0.85)return'Trop tard, c’est presque mûr';break;
  case'rouler':if(!P.crop||P.gr>0.3||P.rolled)return'Seulement juste après le semis';break;
  case'engrais':if(P.bio)return'Interdit en bio : utilise le lisier ou le fumier';if(P.crop&&(P.az||P.gr>=0.8))return P.az?'Déjà fait':'Trop tard';if(!P.crop&&P.fo)return'Déjà fait';break;
  case'lisier':case'fumier':if(S.stock[act]<1)return act==='lisier'?'La fosse à lisier est vide':'Il n’y a pas de fumier';if(P.crop&&(P.az||P.gr>=0.6||CROPS[P.crop].cer&&act==='fumier'))return'Pas maintenant';if(!P.crop&&P.fo&&P.kind!=='pre')return'Déjà fait';if(P.kind==='pre'&&P.fo)return'Déjà fait : attends la prochaine fauche';break;
  case'labour':case'dech':if(P.crop)return'Il y a une culture';if(P.kind!=='pre'&&(P.st==='lab'||P.st==='herse'||act==='dech'&&P.st==='dech'))return P.st==='herse'?'Déjà hersé : le champ est prêt à semer':'Déjà fait';break;
 }
 if(wxToday()==='frost'&&['labour','dech','herse','semis'].includes(act))return'Il gèle : la terre est trop dure aujourd’hui';
 return null;}
// ================= MOIS =================
function monthTick(){const m=month(),D=DIFF[S.diff];
 {let vh=0;for(const id of ownIt())if(S.P[id].kind==='verger'){orchMonth(id,S.P[id]);vh+=PRC(id).ha;}if(vh)pay('Entretien des vergers',vh*ORCH_UP);}
 // frais fixes
 const ha=ownHa();let rentHa=0;for(const id of ownIt())if(S.P[id].own===2)rentHa+=PRC(id).ha;
 pay('Assurances et entretien',250+ha*6);if(rentHa)pay('Location des terres',rentHa*25);
 for(const l of S.loans){const int=l.left*RATE/12;pay('Banque',l.pay);l.left=Math.max(0,l.left-(l.pay-int));}
 S.loans=S.loans.filter(l=>l.left>1);
 if(S.freeW>0&&S.freeW<9999)S.freeW--;
 // fin des locations
 for(const id of ownIt()){const P=S.P[id];if(P.own===2&&P.rentEnd&&S.mAbs>=P.rentEnd){P.own=0;hooks.msg('E',`La location du ${parName(id)} est finie : ${FARMERS[PRC(id).owner]} reprend sa terre.`);}}
 // machines dehors
 const mc=cap('hangar');if(S.mach.length>mc)S.mach.slice(mc).forEach(x=>x.wear=Math.min(1,x.wear+0.004));
 // laine, agneaux
 const O=S.an.brebis;if(m===4&&O.n){S.stock.laine+=O.n*4;}
 if(m===2&&O.n){O.ag.push({n:Math.round(O.n*1.6),a:0});hooks.msg('L','🐑 Les agneaux sont nés !');}
 refreshOcc();
 if(!S.sale&&S.mAbs-S.lastSale>=2+Math.floor(Math.random()*2)){S.lastSale=S.mAbs;newSale();}
 if(S.rent&&S.mAbs>S.rent.until)S.rent=null;
 if(!S.rent&&Math.random()<0.3)newRent();
 S.log.push({m:S.mAbs,money:Math.round(S.money),cows:nCows(),ha});if(S.log.length>240)S.log.shift();
}
function checkQuest(){const q=QUESTS[S.q];if(!q)return;const[p]=q.ok();if(p>=1){S.q++;if(q.rw)earn('Quêtes',q.rw);
 if(S.q===3)S.freeW=Math.max(S.freeW,12);
 if(S.q===8){const m={id:S.nid++,k:'T-titanor-4',wear:0,hrs:0,up:{mot:1,jum:1,gps:1,led:1,rel:1},col:'#e0b020',gold:1};S.mach.push(m);}
 hooks.win(q);}}
// actions sur les bêtes
function buyAn(k,lots){const sp=SP[k];const n=sp.lot*lots,c=n*sp.buy;if(S.money<c)return'Pas assez de L$';if(!S.bld[sp.b])return`Il faut d’abord construire : ${BLD[sp.b].n}`;
 if(nAn(k)+n>capSp(k))return`Plus de place (${capSp(k)} places)`;pay('Bêtes',c);const A=S.an[k];
 if(k==='vache')for(let j=0;j<n;j++)A.c.push(Math.random()*9);else if(k==='brebis')A.n+=n;else A.l.push({n,a:0});return null;}
function animalValue(k,l){const sp=SP[k];if(k==='bbb')return sp.sell*S.pr.viande*Math.min(1,0.25+0.75*l.a/18);if(k==='porc')return sp.sell*S.pr.porc*(25+90*Math.min(1,l.a/4))/115;if(k==='poule')return 2;return 0;}
function sellN(k,n){const L=S.an[k].l.slice().sort((a,b)=>b.a-a.a);let v=0,left=n;for(const l of L){if(left<=0)break;const t=Math.min(l.n,left);v+=t*animalValue(k,l)*(0.6+0.4*S.an[k].h/100)*BOOST();l.n-=t;left-=t;}
 S.an[k].l=S.an[k].l.filter(l=>l.n>0);if(v>0)earn('Bêtes',v);return v;}
function sellPreview(k,n){const L=S.an[k].l.slice().sort((a,b)=>b.a-a.a);let v=0,left=n;for(const l of L){if(left<=0)break;const t=Math.min(l.n,left);v+=t*animalValue(k,l)*(0.6+0.4*S.an[k].h/100)*BOOST();left-=t;}return v;}
function sellLot(k,l){const v=l.n*animalValue(k,l)*(0.6+0.4*S.an[k].h/100)*BOOST();earn('Bêtes',v);S.an[k].l.splice(S.an[k].l.indexOf(l),1);return v;}
function sellCows(n){const V=S.an.vache;n=Math.min(n,V.c.length);V.c.sort((a,b)=>b-a);V.c.splice(0,n);const v=n*1100*S.pr.viande*BOOST();earn('Bêtes',v);return v;}
function sellLambs(){const O=S.an.brebis;let v=0;O.ag=O.ag.filter(l=>{if(l.a>=4){v+=l.n*150*S.pr.viande*BOOST();return false;}return true;});if(v)earn('Bêtes',v);return v;}
function millGrain(t){if(!S.bld.moulin)return 0;let got=0;for(const k of['orge','ble','mais']){const u=Math.min(S.stock[k],t-got);S.stock[k]-=u;got+=u;}S.stock.aliment+=got;pay('Moulin',got*15);return got;}
function buyAliment(t){const c=t*price('aliment');if(S.money<c)return false;pay('Aliment',c);S.stock.aliment+=t;return true;}
function build(k){const b=BLD[k],l=S.bld[k]||0;const nx=b.lv[l+1];if(!nx)return'Niveau maximum';if(b.q&&S.q<b.q-1)return`Débloqué avec la quête « ${QUESTS[b.q-1].n} »`;if(S.money<nx[1])return'Pas assez de L$';pay('Bâtiments',nx[1]);S.bld[k]=l+1;return null;}

function giveSlurry(){const v=Math.min(S.stock.lisier,150);const c=Math.round(v*4);if(v<1||S.money<c)return 0;pay('Lisier chez le voisin',c);S.stock.lisier-=v;return v;}
