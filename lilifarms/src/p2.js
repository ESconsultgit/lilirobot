// --- écran de chargement : on compte les images du jeu
const LOADQ={n:0,d:0,done:false,list:[]};(function(){const _I=window.Image;window.Image=function(w,h){const im=new _I(w,h);if(!LOADQ.done){LOADQ.n++;LOADQ.list.push(im);const f=()=>{LOADQ.d++;im.removeEventListener('load',f);im.removeEventListener('error',f);};im.addEventListener('load',f);im.addEventListener('error',f);}return im;};window.Image.prototype=_I.prototype;})();
// on attend seulement le sol, les arbres et les bâtiments de la carte (le reste arrive pendant qu'on joue), 6 s au plus
function loadTick(){const el=document.getElementById('load');if(!el||LOADQ.done)return;const ess=LOADQ.list.filter(im=>/\/img\/(t|b|r)\//.test(im.src));const okN=ess.filter(im=>im.complete).length;const r=ess.length?okN/ess.length:0;const bi=document.getElementById('lbi');if(bi)bi.style.width=Math.round(r*100)+'%';
 if((ess.length>15&&r>=0.98)||performance.now()>6000){LOADQ.done=true;el.classList.add('hide');setTimeout(()=>el.remove(),600);}else setTimeout(loadTick,120);}
setTimeout(loadTick,50);
// ================= DONNÉES =================
const N=48,NN=N*N,TW=64,TH=36;
const HA=0.25;            // une case = 50 m × 50 m = 0,25 ha
const SEC_H=10;           // 1 heure de jeu = 10 s à ×1
const idx=(x,y)=>y*N+x, inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N, clamp=(v,a,b)=>v<a?a:v>b?b:v;
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const MOISC=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];

// Cultures : sow = mois de semis idéaux, ok = mois possibles (−15 %), m = mois entre semis et maturité
// y = rendement (t/ha, bonne terre, tout bien fait), st = paille (t/ha), seed = semences (L$/ha)
const CROPS={
 ble:{n:'Blé d’hiver',e:'🌾',sow:[9,10],ok:[8,11],m:9,y:9,st:5,seed:130,pr:'ble',sem:'semoir',rec:'moiss',col:['#9ccf5a','#6fb23c','#d9c24f','#e2b84a'],cer:1},
 orge:{n:'Orge d’hiver',e:'🌾',sow:[8,9],ok:[10],m:10,y:8,st:4,seed:115,pr:'orge',sem:'semoir',rec:'moiss',col:['#a6d462','#78b844','#e3d27a','#e8d58a'],cer:1},
 orgeP:{n:'Orge de printemps',e:'🌾',ic:'orge',sow:[1,2],ok:[3],m:5,y:6.5,st:3.5,seed:110,pr:'orge',sem:'semoir',rec:'moiss',col:['#a6d462','#78b844','#e3d27a','#e8d58a'],cer:1},
 colza:{n:'Colza',e:'🟡',sow:[7],ok:[8],m:11,y:4,st:0,seed:95,pr:'colza',sem:'semoir',rec:'moiss',col:['#7fbf4f','#5aa23a','#9aa64a','#6b5a3a'],tete:1},
 mais:{n:'Maïs ensilage',e:'🌽',sow:[4],ok:[3,5],m:4.5,y:45,st:0,seed:260,pr:'ensil',sem:'mono',rec:'ensileuse',col:['#8fcf52','#4f9e2e','#3f8f28','#9fb04a'],tall:1},
 maisg:{n:'Maïs grain',e:'🌽',sow:[4],ok:[3,5],m:5.5,y:11,st:0,seed:260,pr:'mais',sem:'mono',rec:'moiss',coupe:1,col:['#8fcf52','#4f9e2e','#7fa43a','#d1b25a'],tall:1,tete:1},
 bett:{n:'Betterave sucrière',e:'🍬',sow:[2,3],ok:[4],m:7,y:80,st:0,seed:300,pr:'bett',sem:'mono',rec:'arrBett',col:['#7ccb4f','#3f9a35','#2f8a30','#3f8a35'],tete:1},
 pdt:{n:'Pomme de terre',e:'🥔',sow:[3],ok:[2,4],m:5.5,y:45,st:0,seed:1500,pr:'pdt',sem:'plant',rec:'arrPdt',col:['#86c95a','#4fa33c','#7a9a3a','#8a7a4a'],tete:1},
 herbe:{n:'Prairie (semer de l’herbe)',e:'🌱',sow:[2,3,7,8],ok:[4,9],m:2,y:0,st:0,seed:180,sem:'semoir',grass:1,col:['#8fd06a','#7cc65a','#6fbf50','#6fbf50']},
 carotte:{n:'Carottes',e:'🥕',sow:[3,4],ok:[5],m:5,y:60,st:0,seed:900,pr:'carotte',sem:'mono',rec:'recLeg',col:['#8fd06a','#5fb24a','#4fa23e','#4f9a3a'],leg:1},
 poireau:{n:'Poireaux',e:'🧅',sow:[4,5],ok:[6],m:6,y:35,st:0,seed:2500,pr:'poireau',sem:'plant',rec:'recLeg',col:['#9fd0a0','#6fb88a','#5aa87a','#5aa87a'],leg:1}
};
// Produits : p = prix moyen, u = unité, sv = où on le vend
const PROD={
 ble:{n:'Blé',e:'🌾',u:'t',p:210,sv:'Coopérative',g:1},
 orge:{n:'Orge',e:'🌾',u:'t',p:190,sv:'Coopérative',g:1},
 colza:{n:'Colza',e:'🟡',u:'t',p:450,sv:'Coopérative',g:1},
 mais:{n:'Maïs grain',e:'🌽',u:'t',p:200,sv:'Coopérative',g:1},
 bett:{n:'Betteraves',e:'🍬',u:'t',p:40,sv:'Sucrerie (oct. à janv.)',sea:[9,10,11,0]},
 pdt:{n:'Pommes de terre',e:'🥔',u:'t',p:150,sv:'Négociant'},
 carotte:{n:'Carottes',e:'🥕',u:'t',p:300,sv:'Marché',leg:1},
 poireau:{n:'Poireaux',e:'🧅',u:'t',p:700,sv:'Marché',leg:1},
 paille:{n:'Paille',e:'🟨',u:'t',p:70,sv:'Négociant'},
 foin:{n:'Foin',e:'🟩',u:'t',p:150,sv:'Négociant'},
 ensil:{n:'Ensilage',e:'🟢',u:'t',p:40,sv:'Voisin éleveur'},
 aliment:{n:'Aliment',e:'🥣',u:'t',p:330,buy:1},
 laine:{n:'Laine',e:'🧶',u:'kg',p:1.2,sv:'Négociant'}
};
const GRAIN=['ble','orge','colza','mais'];
// ---- Bio (niveau ⭐⭐⭐⭐) : ces cultures peuvent être semées en bio
const BIO_OK=['ble','orge','orgeP','maisg','pdt','carotte','poireau'];
const BIO_Y=0.7,BIO_P=1.7;
// ---- Maladies (niveau ⭐⭐⭐⭐) : nom et risque de chaque culture
const DIS={ble:['la rouille',1],orge:['l’helminthosporiose',0.9],orgeP:['l’helminthosporiose',0.9],colza:['le sclérotinia',0.7],mais:['l’helminthosporiose',0.4],maisg:['l’helminthosporiose',0.4],bett:['la cercosporiose',0.8],pdt:['le mildiou',1.6],carotte:['l’alternaria',0.7],poireau:['la rouille',0.8],pomme:['la tavelure',1.2],poire:['la tavelure',1],cerise:['la moniliose',1.1]};
// ---- Vergers (tous les niveaux) : plant = prix des arbres par ha, y = t/ha en pleine production, rec = mois de cueillette, pick = saisonniers (L$/t)
const ORCH={
 pomme:{n:'Pommiers',e:'🍎',plant:15000,y:40,rec:[8,9],pr:'pomme',pick:90,d:'Cueillette en septembre et octobre. Environ 40 t de pommes par hectare.'},
 poire:{n:'Poiriers',e:'🍐',plant:16000,y:30,rec:[7,8],pr:'poire',pick:100,d:'Cueillette en août et septembre. Environ 30 t de poires par hectare.'},
 cerise:{n:'Cerisiers',e:'🍒',plant:14000,y:8,rec:[5,6],pr:'cerise',pick:1100,d:'Cueillette en juin et juillet. Environ 8 t de cerises par hectare : très chères, mais longues à cueillir.'}
};
const ORCH_MAX=5,ORCH_UP=125; // entretien des vergers : L$ par ha et par mois
const ORCH_PLANT=[10,11,0,1,2],ORCH_TAILLE=[10,11,0,1];
Object.assign(PROD,{pomme:{n:'Pommes',e:'🍎',u:'t',p:320,sv:'Marché',fr:1,h0:1},poire:{n:'Poires',e:'🍐',u:'t',p:450,sv:'Marché',fr:1,h0:1},cerise:{n:'Cerises',e:'🍒',u:'t',p:2500,sv:'Marché',fr:1,h0:1}});
for(const k of['ble','orge','mais','pdt','carotte','poireau','pomme','poire','cerise'])PROD[k+'B']=Object.assign({},PROD[k],{n:PROD[k].n+' bio',p:Math.round(PROD[k].p*BIO_P),bio:1,h0:1});
GRAIN.push('bleB','orgeB','maisB');

// Marques (inventées)
const BR={
 lili:{n:'Lilitrac',c:'#e8579b',d:'moins chère',pk:0.95,chk:1,vk:1,wk:1},
 robusto:{n:'Robusto',c:'#3f9e45',d:'très solide (s’use moins vite)',pk:1,chk:1,vk:1,wk:0.65},
 bleuet:{n:'Bleuet',c:'#2f74cc',d:'rapide (+5 % au champ)',pk:1.03,chk:1,vk:1.05,wk:1},
 titanor:{n:'Titanor',c:'#f08a24',d:'puissante (+10 % de chevaux)',pk:1.1,chk:1.1,vk:1,wk:1}
};
// Catalogue des machines. ty = sorte, w = largeur (m), v = vitesse au champ (km/h), need = chevaux nécessaires, p = prix
const CAT={};
(function(){
 const TT=[[75,52000,'Petit'],[150,125000,'Moyen'],[250,215000,'Grand'],[450,420000,'Géant à chenilles']];
 for(const b in BR)TT.forEach((t,n)=>{const ch=Math.round(t[0]*BR[b].chk);CAT['T-'+b+'-'+(n+1)]={ty:'trac',n:BR[b].n+' '+(n===3?'T':'R')+ch,cl:t[2],ch,p:Math.round(t[1]*BR[b].pk/500)*500,br:b,tier:n+1,conso:Math.round(ch*0.1)};});
 const add=(ty,k,n,w,v,need,p,o)=>{CAT[k]=Object.assign({ty,n,w,v,need,p},o||{});};
 add('charrue','ch3','Charrue 3 socs',1.2,7,105,9000);add('charrue','ch5','Charrue 5 socs',2,7.5,175,21000);add('charrue','ch8','Charrue 8 socs',3.2,8,280,46000);
 add('dech','de3','Déchaumeur 3 m',3,12,100,12000);add('dech','de6','Déchaumeur 6 m',6,12,220,32000);add('dech','de9','Déchaumeur 9 m',9,13,380,58000);
 add('herse','he3','Herse rotative 3 m',3,8,105,14000);add('herse','he4','Herse rotative 4 m',4,8,140,20000);add('herse','he6','Herse rotative 6 m',6,9,230,38000);
 add('semoir','se3','Semoir 3 m',3,9,85,16000);add('semoir','se4','Semoir 4 m',4,10,120,27000);add('semoir','se6','Semoir 6 m',6,12,190,52000);
 add('mono','mo6','Semoir monograine 6 rangs',4.5,8,90,24000);add('mono','mo12','Semoir monograine 12 rangs',9,9,170,55000);
 add('plant','pl2','Planteuse 2 rangs',1.5,5,80,18000);add('plant','pl4','Planteuse 4 rangs',3,6,130,42000);
 add('rouleau','ro6','Rouleau 6 m',6,12,80,9000);add('rouleau','ro12','Rouleau 12 m',12,12,150,21000);
 add('pulve','pu18','Pulvérisateur 18 m',18,9,75,15000);add('pulve','pu36','Pulvérisateur 36 m',36,11,140,48000);
 add('engrais','en18','Épandeur d’engrais 18 m',18,12,70,7000);add('engrais','en36','Épandeur d’engrais 36 m',36,14,120,19000);
 add('lisier','li10','Tonne à lisier 10 000 L',12,9,100,22000,{cap:10});add('lisier','li20','Tonne à lisier 20 000 L',15,10,200,48000,{cap:20});add('lisier','li30','Tonne à lisier 30 000 L',18,10,350,85000,{cap:30});
 add('fumier','fu8','Épandeur à fumier 8 t',10,8,90,17000,{cap:8});add('fumier','fu16','Épandeur à fumier 16 t',14,9,170,36000,{cap:16});
 add('fauche','fa3','Faucheuse 3 m',3,12,70,11000);add('fauche','fa9','Faucheuse papillon 9 m',9,13,190,48000);
 add('fane','fn6','Faneuse 6 m',6,12,55,8000);add('fane','fn12','Faneuse 12 m',12,13,110,21000);
 add('andain','an7','Andaineur 7 m',7,12,70,11000);
 add('presse','pr1','Presse à balles rondes',6,8,80,32000);add('presse','pr2','Presse à grosses balles carrées',9,10,180,95000);
 add('autochar','au30','Autochargeuse 30 m³',6,9,130,55000);add('autochar','au50','Autochargeuse 50 m³',9,11,230,110000);
 add('remorque','re8','Remorque 8 t',0,0,75,8000,{cap:8});add('remorque','re14','Remorque 14 t',0,0,130,17000,{cap:14});add('remorque','re24','Remorque 24 t',0,0,220,34000,{cap:24});
 add('arrBett','ab2','Arracheuse de betteraves 2 rangs (tractée)',1,5,150,65000,{cap:5});
 add('arrPdt','ap2','Arracheuse de pommes de terre 2 rangs',1.5,4,120,85000,{cap:4});
 add('recLeg','rl','Récolteuse de légumes',1.5,3,120,95000,{cap:4,leg:1});
 add('coupe','cm','Coupe à maïs (pour moissonneuse)',0,0,0,38000);
 // automotrices (pas besoin de tracteur)
 add('moiss','mb5','Lilitrac M5 (moissonneuse, coupe 4,5 m)',4.5,6,0,210000,{self:1,ch:250,cap:7,conso:25,br:'lili'});
 add('moiss','mb7','Robusto M7 (moissonneuse, coupe 7,5 m)',7.5,6.5,0,380000,{self:1,ch:380,cap:10,conso:35,br:'robusto'});
 add('moiss','mb9','Titanor M9 (moissonneuse, coupe 12 m)',12,7,0,620000,{self:1,ch:550,cap:14,conso:50,br:'titanor'});
 add('ensileuse','es8','Bleuet E8 (ensileuse 8 rangs)',6,7,0,480000,{self:1,ch:650,cap:0,conso:60,br:'bleuet'});
 add('arrBett','ab6','Arracheuse automotrice 6 rangs',2.7,6,0,520000,{self:1,ch:600,cap:30,conso:55,br:'robusto'});
})();
const TYN={trac:'Tracteurs',charrue:'Charrues',dech:'Déchaumeurs',herse:'Herses rotatives',semoir:'Semoirs à céréales',mono:'Semoirs monograine',plant:'Planteuses',rouleau:'Rouleaux',pulve:'Pulvérisateurs',engrais:'Épandeurs d’engrais',lisier:'Tonnes à lisier',fumier:'Épandeurs à fumier',fauche:'Faucheuses',fane:'Faneuses',andain:'Andaineurs',presse:'Presses',autochar:'Autochargeuses',remorque:'Remorques',moiss:'Moissonneuses-batteuses',ensileuse:'Ensileuses',arrBett:'Arracheuses de betteraves',arrPdt:'Arracheuses de pommes de terre',recLeg:'Légumes',coupe:'Accessoires'};
const TYE={trac:'🚜',charrue:'⛏️',dech:'🔱',herse:'〰️',semoir:'🌱',mono:'🌱',plant:'🥔',rouleau:'🛢️',pulve:'💦',engrais:'🧂',lisier:'💩',fumier:'💩',fauche:'✂️',fane:'🌀',andain:'〽️',presse:'🎞️',autochar:'🚛',remorque:'🛒',moiss:'🌾',ensileuse:'🌽',arrBett:'🍬',arrPdt:'🥔',recLeg:'🥕',coupe:'🌽'};
// améliorations d'un tracteur (prix en part du prix du tracteur, ou fixe)
const UPG={
 mot:{n:'Moteur gonflé',e:'💪',d:'+10 % de chevaux',pk:0.08},
 jum:{n:'Pneus jumelés',e:'🛞',d:'+5 % de vitesse au champ, le sol n’est plus tassé',pk:0.05},
 gps:{n:'GPS autoguidage',e:'🛰️',d:'+10 % de surface par heure (moins de recouvrement)',p:12000},
 led:{n:'Phares LED',e:'💡',d:'peut travailler la nuit',p:2500},
 rel:{n:'Relevage renforcé',e:'🏋️',d:'peut tirer un outil plus lourd (jusqu’à 2× ses chevaux)',p:6000}
};
const PAINT=['#e8579b','#3f9e45','#2f74cc','#f08a24','#e53935','#ffd23f','#8e5bd6','#263238','#f5f5f5'];

// Travaux. t = sorte de machine, eta = prix de l'entrepreneur par ha
const ACTS={
 labour:{n:'Labourer',e:'⛏️',t:'charrue',eta:95,d:'Retourne la terre : enfouit les restes et les mauvaises herbes'},
 dech:{n:'Déchaumer',e:'🔱',t:'dech',eta:50,d:'Travaille la terre en surface, plus vite qu’un labour (mauvaises herbes −50 %)'},
 herse:{n:'Herser',e:'〰️',t:'herse',eta:60,d:'Prépare une terre fine pour semer'},
 semis:{n:'Semer',e:'🌱',t:'*',eta:65,d:'Sème la culture choisie'},
 rouler:{n:'Rouler',e:'🛢️',t:'rouleau',eta:25,d:'Tasse un peu la terre après le semis (+3 %)'},
 lisier:{n:'Épandre du lisier',e:'💩',t:'lisier',eta:40,d:'Lisier de tes bêtes (30 m³/ha) : remplace l’engrais'},
 fumier:{n:'Épandre du fumier',e:'💩',t:'fumier',eta:40,d:'Fumier de tes bêtes (25 t/ha) : fumure de fond'},
 engrais:{n:'Épandre de l’engrais',e:'🧂',t:'engrais',eta:20,cost:180,d:'Engrais acheté (180 L$/ha)'},
 desherb:{n:'Désherber',e:'💦',t:'pulve',eta:30,cost:75,d:'Enlève les mauvaises herbes (produit : 75 L$/ha)'},
 recolte:{n:'Récolter',e:'🌾',t:'*',eta:160,d:'Récolte et ramène la récolte à la ferme'},
 presse:{n:'Presser',e:'🎞️',t:'presse',eta:120,d:'Met la paille ou le foin en balles'},
 fauche:{n:'Faucher',e:'✂️',t:'fauche',eta:45,d:'Coupe l’herbe de la prairie'},
 fane:{n:'Faner',e:'🌀',t:'fane',eta:25,d:'Retourne l’herbe coupée pour qu’elle sèche plus vite (foin)'},
 autochar:{n:'Ramasser pour l’ensilage',e:'🚛',t:'autochar',eta:90,d:'Ramène l’herbe coupée au silo (ensilage d’herbe)'},
 traiter:{n:'Traiter',e:'🧴',t:'pulve',eta:35,cost:90,d:'Soigne la maladie et protège un mois (produit : 90 L$/ha)'},
 planter:{n:'Planter un verger',e:'🌳',hand:1,eta:0,d:'Plante des arbres fruitiers (de novembre à mars)'},
 tailler:{n:'Tailler les arbres',e:'✂️',hand:1,eta:450,d:'En hiver : les arbres donnent plus de fruits (+10 %)'},
 cueillir:{n:'Cueillir',e:'🧺',hand:1,eta:0,d:'Cueille les fruits et les ramène à la ferme'},
 arracher:{n:'Arracher le verger',e:'🪓',hand:1,eta:1200,d:'Enlève les arbres : la parcelle redevient un champ'}
};
const ETA_REC={moiss:160,ensileuse:230,arrBett:280,arrPdt:350,recLeg:600};

// Bâtiments de la cour (place fixe : x, y, largeur, profondeur dans la cour 12 × 10 ; carrés 1, 2 ou 3 cases pour les images Gemini ; l'entrée est en x = 9, y = 0)
// lv = [capacité, prix] par niveau ; niveau 0 = pas construit
const BLD={
 maison:{n:'Maison',e:'🏡',at:[0,0,2,2],col:'#f1e3c6',lv:[[0,0]],fixed:1},
 hangar:{n:'Hangar à machines',e:'🏠',at:[0,3,3,3],col:'#9aa7b3',u:'machines à l’abri',lv:[[0,0],[6,0],[12,50000],[20,70000],[30,100000],[45,140000]],d:'Une machine dehors s’use 2 × plus vite'},
 grange:{n:'Grange (paille, foin)',e:'🛖',at:[2,0,2,2],col:'#b9824f',u:'t',lv:[[0,0],[150,0],[400,40000],[900,60000]]},
 silo:{n:'Silos à grain',e:'🧺',at:[4,0,2,2],col:'#cfd6dc',u:'t',lv:[[0,0],[150,0],[300,25000],[500,30000],[800,40000]],d:'Garde blé, orge, colza et maïs pour les vendre quand le prix monte'},
 moulin:{n:'Moulin à aliment',e:'⚙️',at:[8,0,1,1],col:'#d8c27a',lv:[[0,0],[1,40000]],d:'Transforme ton orge, ton blé et ton maïs en aliment pour les bêtes'},
 atelier:{n:'Atelier',e:'🧰',at:[6,0,2,2],col:'#c5ccd4',lv:[[0,0],[1,25000]],d:'Réparer coûte 2 × moins cher qu’au garage'},
 etable:{n:'Étable laitière',e:'🐄',at:[3,3,3,3],col:'#e9e1d2',u:'vaches',lv:[[0,0],[30,0],[60,110000],[120,180000],[200,260000]],sp:'vache'},
 traite:{n:'Traite',e:'🥛',at:[6,3,2,2],col:'#f4f6f8',lv:[[0,0],[1,0],[2,180000]],names:['Salle de traite','Robot de traite'],d:'Le robot trait tout seul : +10 % de lait'},
 tank:{n:'Tank à lait',e:'🧊',at:[9,1,1,1],col:'#dfe7ee',u:'L',lv:[[0,0],[6000,0],[12000,15000],[25000,30000]],d:'La laiterie passe chaque matin'},
 melange:{n:'Mélangeuse (désileuse)',e:'🌀',at:[8,1,1,1],col:'#e3743a',lv:[[0,0],[1,30000]],d:'Prépare une ration équilibrée : +8 % de lait'},
 couloir:{n:'Silo couloir (ensilage)',e:'🟢',at:[8,3,2,2],col:'#a9b3a0',u:'t',lv:[[0,0],[400,0],[1000,30000],[2500,50000]]},
 fosse:{n:'Fosse à lisier',e:'💧',at:[10,3,2,2],col:'#7d8a5c',u:'m³',lv:[[0,0],[300,0],[800,35000],[1600,45000]]},
 fumiere:{n:'Fumière',e:'🟫',at:[10,7,2,2],col:'#8a6a4a',u:'t',lv:[[0,0],[60,0],[250,15000],[600,25000]]},
 magasin:{n:'Magasin de la ferme',e:'🛒',at:[10,0,2,2],col:'#ffd6e6',lv:[[0,0],[1,45000],[2,40000]],q:7,d:'Vend œufs, lait cru, pommes de terre et légumes au meilleur prix'},
 etableV:{n:'Étable à viande',e:'🐂',at:[0,7,3,3],col:'#ddd2bd',u:'bêtes',lv:[[0,0],[30,90000],[80,140000]],sp:'bbb'},
 porcherie:{n:'Porcherie',e:'🐖',at:[3,7,3,3],col:'#f2c9c4',u:'cochons',lv:[[0,0],[200,150000],[500,220000]],sp:'porc'},
 poulailler:{n:'Poulailler',e:'🐔',at:[6,7,2,2],col:'#f3e6b5',u:'poules',lv:[[0,0],[500,30000],[2000,60000],[5000,110000]],sp:'poule'},
 bergerie:{n:'Bergerie',e:'🐑',at:[8,7,2,2],col:'#e6e0d6',u:'brebis',lv:[[0,0],[50,40000],[150,60000]],sp:'brebis'}
};
const YARD={x:18,y:17,w:12,h:10};

// Bêtes. Chiffres par jour réel ; le jeu les multiplie par le nombre de jours réels que dure un jour de jeu.
const SP={
 vache:{n:'Vaches laitières',e:'🐄',b:'etable',buy:1800,lot:1,ms:18,al:3,lis:0.05,fum:0,d:'Holstein : environ 28 L de lait par jour, un veau par an'},
 bbb:{n:'Blanc-Bleu Belge',e:'🐂',b:'etableV',buy:650,lot:1,ms:9,al:2,pa:5,fum:0.025,ready:18,sell:3000,d:'Veau acheté 650 L$, vendu vers 18 mois (700 kg)'},
 porc:{n:'Cochons',e:'🐖',b:'porcherie',buy:70,lot:10,al:2.5,lis:0.005,ready:4,sell:190,d:'Porcelet de 25 kg, engraissé jusqu’à 115 kg en 4 mois'},
 poule:{n:'Poules pondeuses',e:'🐔',b:'poulailler',buy:6,lot:100,al:0.12,fum:0.0001,d:'0,9 œuf par jour pendant 14 mois'},
 brebis:{n:'Brebis',e:'🐑',b:'bergerie',buy:200,lot:5,ms:2,al:0,fum:0.002,d:'1,6 agneau par an (mars), 4 kg de laine (mai)'}
};
// lait selon le mois de lactation (10 mois de lait puis 2 mois tarie)
const LACT=[30,35,34,32,30,28,26,24,22,19,0,0];
// herbe qui pousse sur une prairie (t de matière sèche par ha et par mois)
const GRASS=[0,0,0.3,1.2,2.2,2.0,1.4,1.2,1.2,0.8,0.3,0];
// probabilité de pluie par mois (Belgique)
const RAIN=[.55,.5,.5,.42,.42,.42,.4,.42,.42,.5,.58,.58];
const WX={sun:['☀️','Soleil'],cloud:['⛅','Nuageux'],rain:['🌧️','Pluie'],storm:['⛈️','Orage'],frost:['🥶','Gel'],snow:['🌨️','Neige']};
const FARMERS=['M. Dubois','Mme Lambert','M. Peeters','Mme Jacobs','M. Lemaire','M. Thiry','Mme Goffin','M. Collignon','M. Hermans','Mme Renard'];
const SOILS={limon:{n:'Limon',k:1,pk:1.15,d:'la meilleure terre'},argile:{n:'Argile',k:0.92,pk:1,d:'lourde : charrue +25 % de chevaux'},sable:{n:'Sable',k:0.8,pk:0.8,d:'légère, sèche vite'}};

const DIFF={
 1:{n:'Petit fermier',st:'⭐',age:'dès 6 ans',money:100000,brk:0,sick:0,die:0,pv:0.07,wx:0.5,tasse:0,freeW:1},
 2:{n:'Fermier malin',st:'⭐⭐',age:'dès 8 ans',money:50000,brk:1,sick:1,die:1,pv:0.12,wx:1,tasse:0,freeW:0},
 3:{n:'Grand fermier',st:'⭐⭐⭐',age:'dès 10 ans',money:20000,brk:2,sick:1.5,die:1,pv:0.2,wx:1.3,tasse:1,freeW:0},
 4:{n:'Fermier bio',st:'⭐⭐⭐⭐',age:'dès 12 ans',money:20000,brk:2,sick:1.5,die:1,pv:0.2,wx:1.3,tasse:1,freeW:0,dis:1,bio:1,d:'comme ⭐⭐⭐, avec les maladies des cultures et le bio'}
};
const QUESTS=[
 {n:'Première récolte',e:'🌱',rw:5000,d:'Récolte ton champ de blé (avec l’entrepreneur ou ta propre moissonneuse).',ok:()=>[(S.stat.harv.ble||0)>0?1:0,'Récolter du blé']},
 {n:'Le lait du matin',e:'🥛',rw:10000,d:'Agrandis ton troupeau à 20 vaches et vends 100 000 L de lait.',ok:()=>[Math.min(1,nCows()/20)*0.5+Math.min(1,S.stat.milk/100000)*0.5,`${nCows()}/20 vaches, ${fmt(S.stat.milk)}/100 000 L`]},
 {n:'Ma première terre',e:'🏡',rw:0,gift:'Un ouvrier gratuit pendant 1 an',d:'Achète une parcelle à une vente publique chez le notaire.',ok:()=>[S.stat.bought>0?1:0,'Acheter une parcelle']},
 {n:'Gros tracteur',e:'🚜',rw:15000,d:'Possède un tracteur d’au moins 150 chevaux.',ok:()=>[Math.min(1,maxCh()/150),`${maxCh()}/150 ch`]},
 {n:'Rotation',e:'🔄',rw:20000,d:'Récolte du blé, des betteraves et du colza en moins de 12 mois (même si c’était il y a longtemps).',ok:()=>{const L=['ble','bett','colza'],Y=S.stat.yr||{},hm=S.stat.hm||{};
  if(Object.keys(Y).some(y=>L.every(k=>(Y[y]||{})[k]||(Y[+y+1]||{})[k])))return[1,'3/3 ✅'];
  const y=Y[year()]||{},y0=Y[year()-1]||{};const done=k=>(hm[k]!=null&&S.mAbs-hm[k]<12)||y[k]||y0[k];const n=L.filter(done).length;return[n/3,`${n}/3 : ${L.map(k=>(done(k)?'✅ ':'⬜ ')+CROPS[k].n.split(' ')[0]).join(' · ')}`];}},
 {n:'La ferme complète',e:'🐖',rw:25000,d:'Aie des vaches, des cochons, des poules et des moutons en même temps.',ok:()=>{const n=['vache','porc','poule','brebis'].filter(k=>nAn(k)>0).length;return[n/4,`${n}/4 sortes de bêtes`];}},
 {n:'Vente directe',e:'🛒',rw:30000,d:'Construis le magasin de la ferme et vends-y pour 20 000 L$. Les légumes sont débloqués !',ok:()=>[Math.min(1,S.stat.shop/20000),`${fmt(S.stat.shop)}/20 000 L$`]},
 {n:'Grande ferme',e:'🏆',rw:0,gift:'Le tracteur géant doré',d:'100 ha, 100 vaches et 1 million de L$ de ventes en un an.',ok:()=>{const ha=ownHa(),v=nCows(),ca=(S.stat.ca[year()]||0);return[(Math.min(1,ha/100)+Math.min(1,v/100)+Math.min(1,ca/1e6))/3,`${fmt(ha)}/100 ha, ${v}/100 vaches, ${money(ca)}/1 M L$`];}}
];
