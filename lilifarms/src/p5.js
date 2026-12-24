// ================= INTERFACE =================
const VERSION_TXT='version 95';
const fi=(n,cls)=>`<img class="${cls||'fi'}" src="img/i/${n}.webp" alt="">`;
const ic=(n,cls)=>`<img class="${cls||'ic'}" src="../city/img/ui/${n}.webp" alt="">`;
const AVID=['princesse','chevalier','fee','sorcier','astronaute','pirate','heros','ninja','licorne','chaton','chiot','renard','panda','lapin','grenouille','dragon'];
const avImg=(a,sz)=>`<img src="../city/img/av/${a}.webp" alt="" style="width:${sz}px;height:${sz}px;object-fit:contain;vertical-align:middle">`;
const helpLevel=()=>S.q<3?2:S.q<6?1:0;   // 2 = on propose tout, 1 = seulement les oublis importants, 0 = plus rien
const pct=v=>Math.round(v*100)+' %';
const wbar=(v,good)=>`<span class="wbar"><i style="width:${Math.round(clamp(v,0,1)*100)}%;background:${good?(v>0.6?'#43a047':v>0.3?'#f9a825':'#e53935'):(v<0.5?'#43a047':v<0.8?'#f9a825':'#e53935')}"></i></span>`;
const hrs=h=>h<1?Math.max(1,Math.round(h*60))+' min':h<10?(Math.round(h*10)/10).toLocaleString('fr-FR')+' h':Math.round(h)+' h';
// ---------- bulles de Papy Jules
const bq=[];let bt=0;
function say(key,who,txt){if(!S)return;if(key){if(S.seen[key])return;S.seen[key]=1;}if(bq.length>6)bq.shift();bq.push([who,txt]);if($('#bubble').hidden)nextBubble();}
const MENTOR='Papy Jules';
// humeur de Papy Jules : c = content, e = il explique, i = inquiet
const MOOD={c:'content',e:'explique',i:'inquiet'};
const papyHead=(m,sz)=>`<span class="ph" style="width:${sz}px;height:${sz}px;background-image:url(img/papy-${MOOD[m]||'explique'}.webp)"></span>`;
function nextBubble(){const b=$('#bubble');if(!bq.length){b.hidden=true;return;}const[w,t]=bq.shift();$('#bwho').className='who J';$('#bwho').innerHTML=papyHead(MOOD[w]?w:'e',46);
 $('#btxt').innerHTML=`<span><b style="color:#8a5a2b">${MENTOR} :</b> ${t}</span>`;b.hidden=false;clearTimeout(bt);bt=setTimeout(nextBubble,Math.max(6000,t.length*75));}
$('#bubble').addEventListener('click',()=>{clearTimeout(bt);nextBubble();});
let toastT=0;function toast(t){const tip=$('#tip');tip.textContent=t;tip.hidden=false;tip.style.left='50%';tip.style.top='45%';tip.style.transform='translate(-50%,-50%)';clearTimeout(toastT);toastT=setTimeout(()=>{tip.hidden=true;tip.style.transform='';},2000);}
const CRIT=/^(fosse$|die|tank|lost|panne|alim|heif|faim|sell)/;
hooks.msg=(who,txt)=>say(null,'c',txt);
hooks.alert=(k,who,txt)=>{if(!CRIT.test(k)&&helpLevel()<1)return;const d=S.alerts[k];if(d!==undefined&&S.day-d<4)return;S.alerts[k]=S.day;say(null,/^ripe/.test(k)?'e':'i',txt);};
hooks.win=q=>{save(true);setTimeout(()=>openWin(q),300);};
hooks.done=()=>{bar();};
hooks.auction=()=>{if($('#home').hidden)openAuction();};
// ---------- haut de l'écran et boutons
// un petit indicateur par sorte de bêtes (nombre + santé) et un pour les réserves de nourriture
const moodE=h=>h>70?'😊':h>40?'😐':'🤒';
function animChips(){let h='';for(const k in SP){const n=nAn(k);if(!n)continue;const a=S.an[k];
  h+=`<button class="chip ach${a.h<=40?' neg':''}" data-sp="${k}" title="${SP[k].n} : ${n} · santé ${Math.round(a.h)} %"><img src="img/a/${k}.webp" alt="">${fmt(n)}<small>${moodE(a.h)}</small></button>`;}
 if(!h)return'';const f=feedPlan();const d=Math.min(f.fromStock>0?f.fDays:Infinity,f.aDays,f.litter?f.pDays:Infinity);
 if(isFinite(d))h+=`<button class="chip${d<7?' neg':''}" id="cRes" title="Combien de jours les bêtes peuvent encore manger avec les réserves">${fi('foin','ic')} ${d>=365?'1 an +':fmt(Math.floor(d))+' j'}<small>${d<7?'⚠️':''}</small></button>`;
 return h;}
// remplace seulement les pastilles qui ont changé : sinon les images se rechargent et clignotent (iPad)
function patchKids(el,html){if(!el)return;const t=document.createElement('template');t.innerHTML=html;const nk=[...t.content.childNodes],ok=[...el.childNodes];const src=n=>n.outerHTML!=null?n.outerHTML:n.nodeValue;
 const svs=nk.map(src);emoize(t.content); // les émojis deviennent des images avant d'être affichés (sinon : émoji puis image = clignotement)
 if(nk.length!==ok.length){el.innerHTML='';nk.forEach((n,i)=>{el.appendChild(n);n._src=svs[i];});return;}
 nk.forEach((n,i)=>{const sv=svs[i],o=ok[i];if(o._src===sv)return;
  // même travail en cours : on met à jour le texte et la barre sans recréer l'image
  if(o.dataset&&n.dataset&&o.dataset.j&&o.dataset.j===n.dataset.j){o.className=n.className;const a=o.querySelector('small'),b=n.querySelector('small');if(a&&b&&a.innerHTML!==b.innerHTML)a.innerHTML=b.innerHTML;const ai=o.querySelector('i'),bi=n.querySelector('i');if(ai&&bi)ai.style.cssText=bi.style.cssText;o._src=sv;return;}
  // garde les images déjà affichées (même fichier) : pas de rechargement
  if(o.querySelectorAll){const oi=[...o.querySelectorAll('img')];[...n.querySelectorAll('img')].forEach((im,k)=>{const x=oi[k];if(x&&x.getAttribute('src')===im.getAttribute('src')){x.className=im.className;im.replaceWith(x);}});}
  el.replaceChild(n,o);n._src=sv;});}
function hud(){if(!S)return;const w=WX[wxToday()];const V=S.an.vache;
 patchKids($('#top'),`<div class="chip${S.money<0?' neg':''}" id="cMoney" role="button">${ic('argent')} ${money(S.money)} L$</div><div class="chip">${fi('calendrier','ic')} ${dateTxt()} <small>${hourTxt()}</small></div>`+
 `<button class="chip" id="cWx">${fi(wxToday(),'ic')} <small>${w[1]}</small></button>`+
 (nCows()?`<div class="chip${(S.milkD||0)<1?' neg':''}" id="cMilk" role="button" title="Lait produit chaque jour (le camion de la laiterie le prend chaque matin)">${fi('lait','ic')} ${fmt(S.milkD||0)} L<small>/jour · ${money((S.milkD||0)*milkPrice())} L$</small></div>`:'')+animChips());
 $('#cWx').onclick=openWx;document.querySelectorAll('#top [data-sp]').forEach(b=>b.onclick=()=>openAnimals(b.dataset.sp));const cr=$('#cRes');if(cr)cr.onclick=()=>openAnimals();$('#cMoney').onclick=()=>{S.bilSel=null;openMarket('comptes');};const cm=$('#cMilk');if(cm)cm.onclick=()=>openAnimals('vache');}
function side(){const sp=paused?ic('pause','ib'):speed===1?ic('play','ib'):ic('vitesse','ib');
 const B=[['bSpeed',sp,paused?'Pause':'×'+speed],['bSleep',fi('dormir','ib'),'Dormir'],['bMach',fi('machines','ib'),'Machines'],['bAn',fi('animaux','ib'),'Animaux'],['bBld',fi('batiments','ib'),'Bâtiments'],['bMkt',fi('marche','ib'),'Marché'],['bLand',fi('terres','ib'),'Terres'],['bObj',fi('objectifs','ib'),'Objectifs'],['bHelp',fi('aide','ib'),'Aide'],['bMenu',fi('menu','ib'),'Menu']];
 patchKids($('#side'),B.map(([id,e,n])=>`<button class="rb${id==='bLand'&&S&&S.sale&&!S.sale.done?' alert':''}" id="${id}">${e}<small>${n}</small>${id==='bMkt'&&S&&sellOps().some(o=>o.tr>1.04&&o.v>2000)?'<span class="bdg">L$</span>':''}</button>`).join(''));
 $('#bSpeed').onclick=()=>{if(paused){paused=false;speed=1;}else if(speed===1)speed=3;else if(speed===3)speed=10;else paused=true;side();};
 $('#bSleep').onclick=sleep;$('#bMach').onclick=()=>openMach('mine');$('#bAn').onclick=()=>openAnimals();$('#bBld').onclick=()=>openBld();$('#bMkt').onclick=()=>openMarket('vente');$('#bLand').onclick=openLand;$('#bObj').onclick=openObj;$('#bHelp').onclick=()=>openHelp('cal');$('#bMenu').onclick=openMenu;}
function sleep(){if(!S)return;let n=0;do{hourTick();n++;}while(S.h!==6&&n<30);toast('😴 Bonne nuit… il est 6 h du matin !');hud();bar();save(true);}
const JOBTXT={nuit:'🌙 la nuit',pluie:'🌧️ il pleut',neige:'🌨️ neige',panne:'🔧 en panne'};
function bar(){if(!S)return;const free=S.workers-workersBusy();
 patchKids($('#bar'),S.jobs.map(j=>{const a=ACTS[j.act];const who=j.who==='eta'?'👷 Entrepreneur':j.who==='moi'?'🧑‍🌾 Toi':'👨‍🌾 Ouvrier';
  const st=j.wait>0?`arrive dans ${hrs(j.wait)}`:j.pause?'en pause : '+JOBTXT[j.pause]:`${Math.round(j.prog*100)} %`;
  return`<button class="job${j.wait>0||j.pause?' wait':''}" data-j="${j.id}"><b>${a.e}</b>${parName(j.pid)}<small>${who} · ${st}</small><i style="width:${Math.round(j.prog*100)}%"></i></button>`;}).join('')+
 `<div class="job" style="background:rgba(255,255,255,.85)"><b>👨‍🌾</b>${free}/${S.workers} libres<small>${S.freeW>0?'ouvrier gratuit':'18 L$/h quand il travaille'}</small></div>`);
 $('#bar').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const j=S.jobs.find(x=>x.id==b.dataset.j);if(j){const pc=PRC(j.pid);focus(pc.cx,pc.cy);(parcelBack=null,showParcel(j.pid));}});}
// ---------- fenêtres
// évite le « clic fantôme » : le doigt qui ouvre la fenêtre ne doit pas toucher un bouton de la fenêtre
let pnOpenedAt=0;document.addEventListener('click',e=>{if(performance.now()-pnOpenedAt<450&&e.target.closest&&e.target.closest('#ov')){e.stopPropagation();e.preventDefault();}},true);
// flèches pour passer au champ / à la bête / au bâtiment suivant
let navCur=null;
function addNav(list,cur,open,label){const i=list.indexOf(cur);if(i<0||list.length<2)return;const n=list.length;const d=document.createElement('div');d.className='navb';
 d.innerHTML=`<button aria-label="Précédent">‹</button><span>${label?label+' ':''}${i+1} / ${n}</span><button aria-label="Suivant">›</button>`;$('#pn').prepend(d);
 const go=k=>{const nx=list[(i+k+n)%n];open(nx);};d.children[0].onclick=()=>go(-1);d.children[2].onclick=()=>go(1);navCur=go;}
document.addEventListener('keydown',e=>{if($('#ov').hidden||!navCur)return;if(e.key==='ArrowLeft')navCur(-1);if(e.key==='ArrowRight')navCur(1);});
(function(){let sx=null,sy=0;const pn=document.getElementById('pn');if(!pn)return;pn.addEventListener('touchstart',e=>{if(e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY;}},{passive:true});
 pn.addEventListener('touchend',e=>{if(sx==null||!navCur)return;const t=e.changedTouches[0];const dx=t.clientX-sx,dy=t.clientY-sy;sx=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*2&&!e.target.closest('.cards2,.tabs,.mbars,input,table'))navCur(dx<0?1:-1);},{passive:true});})();
function openPanel(html){navCur=null;const pn=$("#pn");const wasOpen=!$('#ov').hidden;const t0=wasOpen&&pn.querySelector('h2')?pn.querySelector('h2').textContent:null;const sc=pn.scrollTop;pn.innerHTML=`<button class="x" id="px">✕</button>`+html;$('#ov').hidden=false;$('#px').onclick=closePanel;const t1=pn.querySelector('h2')?pn.querySelector('h2').textContent:null;pn.scrollTop=(t0&&t0===t1)?sc:0;}
function closePanel(){$('#ov').hidden=true;if(auc){clearInterval(auc.t);auc=null;}sel=0;}
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov'&&!auc)closePanel();});
const on=(sel2,f)=>$('#pn').querySelectorAll(sel2).forEach(b=>b.onclick=()=>f(b.dataset,b));
function lookTxt(id){const P=S.P[id];const L=lookNow(id);
 switch(L.g){case'grass':return`Prairie, herbe ${L.h>2.6?'haute':L.h>1.2?'moyenne':'courte'}`;case'cut':return`Herbe fauchée, ${L.dry>=24?'sèche':'en train de sécher'}`;
  case'stub':return L.straw?'Chaume, la paille est au champ':'Chaume (après la récolte)';case'plow':return'Labouré';case'dech':return'Déchaumé';case'harrow':return'Hersé, prêt à semer';
  case'orch':{const o=ORCH[L.o];return`${o.e} Verger de ${o.n.toLowerCase()}${P.bio?' bio':''}`;}
  case'sown':return`Semé : ${CROPS[L.c].n.toLowerCase()}`;case'crop':return`${CROPS[L.c].e} ${CROPS[L.c].n}, ${L.gr>=1?'mûr !':'pousse ('+pct(L.gr)+')'}`;}return'';}
const STEPI={labour:'v/charrue-f',fumure:'v/lisier-f',herse:'v/herse-f',semis:'v/semoir-f',desherb:'i/pulveJet',engrais:'i/engraisSac',recolte:'i/ble'};
function stepsHtml(id){const P=S.P[id];if(P.kind==='pre'||P.kind==='verger')return'';const ns=helpLevel()>=1?nextStep(id).a:null;
 const has=P.crop!==null;
 const st=[['labour','Labour',P.st!=='chaume'||has],['fumure','Fumure',!!P.fo],['herse','Hersage',P.st==='herse'||has],['semis','Semis',has],['desherb','Désherbage',has&&P.weed<0.1&&P.gr>0.1],['engrais','Azote',has&&!!P.az],['recolte','Récolte',false]];
 return`<div class="stepper">${st.map(([k,n,d])=>{const nx=!d&&(ns===k||(k==='fumure'&&['lisier','fumier'].includes(ns))||(k==='labour'&&ns==='dech'));const ic=k==='recolte'&&P.crop?'i/'+cropIc(P.crop):STEPI[k];
  return`<div class="stp ${d?'d':nx?'n':''}"><span class="ci"><img src="img/${ic}.webp" alt="">${d?'<i>✓</i>':''}</span><small>${n}</small></div>`;}).join('')}</div>`;}
function statusHero(id){const P=S.P[id];const L=lookNow(id);const j=S.jobs.find(x=>x.pid===id);const b=typeof badgeOf==='function'?null:null;
 let ic='i/terres',big=lookTxt(id).replace(/^[^\wÀ-ÿ]+/,''),sub='',bar=null,col='#43a047';
 if(P.kind==='pre'){ic='i/herbe';sub=`${(Math.round(P.herb*10)/10).toLocaleString('fr-FR')} t d’herbe par hectare`;bar=Math.min(1,P.herb/3.5);col='#7cc65a';if(P.cut>0){sub=`${fmt(P.cut)} t d’herbe coupée · séchage ${Math.min(100,Math.round(P.dry/24*100))} %`;bar=Math.min(1,P.dry/24);col='#d9b84a';}}
 else if(P.kind==='verger'){const o=ORCH[P.orch];ic='r/'+P.orch+'-'+orchState(P);const pr=orchProd(P);
  if(orchRipe(P)){sub=`Les fruits sont mûrs : environ ${fmt(orchYield(id)*PRC(id).ha)} t à cueillir avant fin ${MOIS[o.rec[o.rec.length-1]]}.`;bar=1;col='#ffb300';}
  else if(pr===0){sub=`Jeunes arbres : premiers fruits en ${MOIS[o.rec[0]]} de l’an prochain.`;bar=(P.age||0)/36;}
  else{sub=`Production ${Math.round(pr*100)} %${pr<1?' (les arbres grandissent encore)':''} · prochaine cueillette en ${MOIS[o.rec[0]]}`;bar=(P.age||0)/36;}}
 else if(P.crop){ic='i/'+cropIc(P.crop);const ri=ripeInfo(id);sub=ri?ri.txt.charAt(0).toUpperCase()+ri.txt.slice(1):'';bar=Math.min(1,P.gr||0);col=P.gr>=1?'#ffb300':'#43a047';}
 else if(P.st==='herse'){ic='v/herse-f';sub='La terre est prête : tu peux semer.';}else if(P.st==='lab'){ic='v/charrue-f';sub='Il faut encore herser avant de semer.';}else if(P.st==='dech'){ic='v/dech-f';sub='Il faut encore herser avant de semer.';}else{ic=P.straw>0.5?'i/paille':'v/charrue-f';sub=P.straw>0.5?`${fmt(P.straw)} t de paille au champ : tu peux la presser.`:'Prochaine étape : labourer ou déchaumer.';}
 if(P.dis>0.03&&(P.crop||P.kind==='verger')&&DIS[P.kind==='verger'?P.orch:P.crop]){const k=P.kind==='verger'?P.orch:P.crop;sub+=`<br>🦠 <b class="ko">Malade : ${DIS[k][0]} (${Math.round(P.dis*100)} %)</b> · la récolte baisse : traite !`;}
 let h=`<div class="pstat${(P.crop&&P.gr>=1)||(P.kind==='verger'&&orchRipe(P))?' ripe':''}"><img src="img/${ic}.webp" alt=""><div class="tx"><b>${big}</b>${sub?`<span>${sub}</span>`:''}${bar!=null?`<i class="pbar"><i style="width:${Math.round(bar*100)}%;background:${col}"></i></i>`:''}</div></div>`;
 if(j){const who=j.who==='eta'?'L’entrepreneur':j.who==='moi'?'Toi':'Un ouvrier';h+=`<div class="pjob"><img src="img/${j.who==='eta'?'i/eta':j.who==='moi'?'i/voisin':'i/ouvrier'}.webp" alt=""><div class="tx"><b>${ACTS[j.act].n} en cours</b><span>${j.wait>0?who+' arrive dans '+fmt(j.wait)+' h':who+' · '+Math.round(j.prog*100)+' %'}</span><i class="pbar"><i style="width:${Math.round(j.prog*100)}%;background:#2f74cc"></i></i></div><button class="btn r s" id="jCancel">Arrêter</button></div>`;}
 return h;}
let parcelBack=null;
function showParcel(id){const P=S.P[id],pc=PRC(id);sel=id;const own=P.own;
 let h=`<div class="phead">${fieldPic(id)}<div><h2>${parName(id)}</h2><small>${fmtHa(pc.ha)} · ${P.kind==='pre'?'prairie':P.kind==='verger'?'verger':'champ'}${P.bio?' · 🌿 bio':''} · ${own===1?'à toi':own===2?'loué ('+Math.max(0,Math.ceil((P.rentEnd-S.mAbs)/12))+' ans)':'à '+FARMERS[pc.owner]}</small></div></div>`;
 const info=[['Sol',`${SOILS[pc.soil].n} <small>(${SOILS[pc.soil].d})</small>`],['Distance',`${fmt(pc.dist*50)} m de la ferme`]];
 if(own){h+=statusHero(id);
  const j=S.jobs.find(x=>x.pid===id);
  if(!j&&helpLevel()>=1){const ns=nextStep(id);if(ns.t){const why=ns.a&&ACTS[ns.a]?canAct(id,ns.a):null;h+=`<div class="papyb sm"><img src="img/papy-explique.webp" alt=""><div>${ns.t}${ns.a&&ACTS[ns.a]&&!why?`<div class="btns"><button class="btn s" data-a="${ns.a}">${ACTS[ns.a].e} ${ACTS[ns.a].n} maintenant</button></div>`:''}${why?`<p class="kob" style="margin:6px 0 0">⏳ <b>Pas aujourd’hui :</b> ${why.charAt(0).toLowerCase()+why.slice(1)}.${/gèle/.test(why)?' Attends un jour sans gel (regarde la météo en haut), ou fais un autre travail en attendant.':''}</p>`:''}</div></div>`;}}
  h+=stepsHtml(id);
  if(!j){const ns=helpLevel()>=1?nextStep(id):{};const L=actsFor(id).filter(a=>!(P.kind==='pre'&&a==='labour')).map(a=>[a,canAct(id,a)]);const ok=L.filter(x=>!x[1]),no=L.filter(x=>x[1]);
   h+=`<h3>Que faire ?</h3><div class="acts">${ok.map(([a])=>`<button data-a="${a}" class="${ns.a===a||ns.alt===a?'hint':''}"><b>${ACTS[a].e}</b>${actN(id,a)}<small>${actD(id,a)}</small></button>`).join('')||`<p><small>Rien à faire pour l’instant${P.crop?' : attends que ça pousse !':' : regarde ci-dessous pourquoi.'}</small></p>`}</div>`;
   if(no.length)h+=`<details class="later"${no.some(x=>x[0]===ns.a)?' open':''}><summary>Pas maintenant (${no.length})</summary><div class="acts">${no.map(([a,why])=>`<button disabled><b>${ACTS[a].e}</b>${ACTS[a].n}<small>${why}</small></button>`).join('')}</div></details>`;}
  if(!j&&P.kind==='pre'){const w=canAct(id,'labour');h+=`<details class="later"><summary>⚠️ Retourner la prairie</summary><p class="kob">Labourer une prairie la transforme en champ : toute l’herbe est perdue et il faudra tout recommencer (herser, semer…). À faire seulement si tu veux y mettre une culture.</p><div class="acts"><button data-a="labour"${w?' disabled':''}><b>${ACTS.labour.e}</b>Labourer la prairie<small>${w||'Elle devient un champ'}</small></button></div></details>`;}
  if(!j&&P.kind==='champ'&&!P.crop){const w=canAct(id,'planter');h+=`<details class="later"><summary>🌳 Faire un verger</summary><p class="hint">Pommiers, poiriers ou cerisiers : on plante une fois (de novembre à mars), puis on cueille chaque année. Idéal pour un petit champ (${ORCH_MAX} ha au plus). Pas besoin de machine : des saisonniers taillent et cueillent.</p><div class="acts"><button data-a="planter"${w?' disabled':''}><b>🌳</b>Planter un verger<small>${w||'Choisir les arbres'}</small></button></div></details>`;}
  if(!j&&P.kind==='verger'){h+=`<details class="later"><summary>⚠️ Arracher le verger</summary><p class="kob">Les arbres sont enlevés (${money(ACTS.arracher.eta*pc.ha)} L$) : la parcelle redevient un champ à labourer. Il faudra replanter et attendre 3 ans pour retrouver autant de fruits.</p><div class="acts"><button data-a="arracher"><b>🪓</b>Arracher le verger<small>Il redevient un champ</small></button></div></details>`;}
  if(P.kind==='pre')h+=`<div class="btns"><button class="btn ${pastList().includes(id)?'v':'g'} s" id="pPast">${pastList().includes(id)?'✅ Les vaches pâturent ici (avril à octobre)':'🐄 Mettre les vaches à pâturer ici'}</button></div>`;
  if(P.kind==='verger'){const o=ORCH[P.orch];info.push(['Arbres',`${o.e} ${o.n}${P.bio?' 🌿 bio':''}`],['Âge',(P.age||0)<12?`${P.age||0} mois`:`${Math.floor((P.age||0)/12)} an${(P.age||0)>=24?'s':''}`],['Fruits prévus',orchProd(P)?`${(Math.round(orchYield(id)*10)/10).toLocaleString('fr-FR')} t/ha`:'pas encore'],['Taillé cet hiver',P.pr?'✅':'⬜'],['Nourri cette année',P.fo?'✅':'⬜']);}
  else if(P.kind!=='pre'){if(P.bio)info.push(['Culture','🌿 bio']);if(P.crop&&CROPS[P.crop].y)info.push(['Rendement prévu',`${(Math.round(estYield(id)*10)/10).toLocaleString('fr-FR')} t/ha`]);
   info.push(['Mauvaises herbes',`${wbar(P.weed,false)} ${pct(P.weed)}`],['Fumure de fond',P.fo?'✅ faite':'⬜ pas encore'],['Azote',P.az?'✅ fait':'⬜ pas encore']);
   if(P.prev)info.push(['Culture d’avant',`${CROPS[P.prev].n}`]);}
  else info.push(['Fumée cette année',P.fo?'✅':'⬜']);
  h+=`<h3>Infos du champ</h3><div class="kv">${info.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
 } else {const pr=landPrice(id);
  h+=`<div class="kv">${info.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}<div><span>État</span><b>${lookTxt(id)}</b></div></div>`;
  h+=`<p>Prix d’un terrain comme celui-ci : environ <b>${money(pr)} L$</b> (${money(pr/pc.ha)} L$/ha).</p>`;
  if(S.sale&&S.sale.pid===id&&!S.sale.done)h+=`<p class="warn">📜 En vente publique chez le notaire : ${S.day>=S.sale.day?'aujourd’hui !':'dans '+(S.sale.day-S.day)+' jour(s) de jeu'}. Prix de départ ${money(S.sale.start)} L$.</p>`;
  else if(S.rent&&S.rent.pid===id)h+=`<p class="ok">🤝 ${FARMERS[pc.owner]} le loue : ${money(pc.ha*300)} L$ par an, pendant 9 ans.</p><div class="btns"><button class="btn v" id="pRent">Louer ce terrain</button></div>`;
  else h+=`<p>Ce terrain n’est pas à vendre. Les terres se vendent aux <b>ventes publiques</b> chez le notaire (🗺️ Terres).</p>`;}
 if(parcelBack)h+=`<div class="btns fb"><button class="btn g" id="pBack">⬅️ Retour aux terres</button></div>`;
 openPanel(h);{const pb=$('#pBack');if(pb)pb.onclick=()=>{const f=parcelBack;parcelBack=null;f();};}sel=id;if(own)addNav([...ownIt()],id,showParcel,'Champ');
 on('[data-a]',d=>openAction(id,d.a));
 const jc=$('#jCancel');if(jc)jc.onclick=()=>{const j=S.jobs.find(x=>x.pid===id);if(j){cancelJob(j);toast('Travail arrêté');bar();showParcel(id);}};
 const pp=$('#pPast');if(pp)pp.onclick=()=>{const L=pastList();const i=L.indexOf(id);if(i>=0)L.splice(i,1);else L.push(id);pastList();showParcel(id);};
 const pr=$('#pRent');if(pr)pr.onclick=()=>{rentAccept();say(null,'L',`${parName(id)} est loué : il est à toi pendant 9 ans !`);showParcel(id);};}
let actPick=null;
const actN=(id,a)=>S.P[id].bio&&a==='desherb'?'Désherber (bio)':S.P[id].bio&&a==='traiter'?'Traiter (cuivre bio)':ACTS[a].n;
const actD=(id,a)=>S.P[id].bio&&a==='desherb'?'Bineuse ou herse : enlève 60 % des mauvaises herbes, sans produit':S.P[id].bio&&a==='traiter'?'Moins efficace (60 %), 45 L$/ha':ACTS[a].d;
function bioToggle(){if(!DIFF[S.diff].bio)return'';return`<div class="biot"><button class="btn s ${S.bioSel?'v':'g'}" id="bioT">${S.bioSel?'🌿 En bio : oui':'🌿 En bio : non'}</button><small>${S.bioSel?`Vendu environ ${BIO_P} × plus cher, mais environ ${Math.round((1-BIO_Y)*100)} % de récolte en moins, pas d’engrais acheté (seulement lisier et fumier), désherbage à la machine et plus de maladies.`:'Touche pour cultiver en bio : plus cher à la vente, mais plus difficile.'}</small></div>`;}
// travaux sans machine (vergers) : une équipe de saisonniers, ou toi / un ouvrier (4 × plus long)
function openHand(id,act,crop){const P=S.P[id],pc=PRC(id);const back=()=>showParcel(id);
 if(act==='planter'&&!crop){const ha=pc.ha,sk=SOILS[pc.soil].k;
  const L=Object.keys(ORCH).map(k=>{const o=ORCH[k];const bio=bioNow(k);const cost=o.plant*ha*(bio?1.1:1);const pk=o.pr+(bio?'B':'');const full=o.y*sk*ha*(bio?BIO_Y:1);const inc=full*(sellP(pk)-o.pick)-(ACTS.tailler.eta+ORCH_UP*12)*ha;
   return`<div class="it"><span class="e"><img src="img/r/${k}-m.webp" alt="" style="height:44px"></span><span class="t"><b>${o.n}${bio?' 🌿 bio':''}</b><small>${o.d}</small><span class="eco"><span>Arbres : <b class="${S.money>=cost?'':'ko'}">${money(cost)} L$</b></span><span>Quand ils seront grands (4e année) : environ <b class="ok">${money(inc)} L$ par an</b> une fois les saisonniers et l’entretien payés</span></span></span><button class="btn s" data-o="${k}"${S.money<cost?' disabled':''}>Planter</button></div>`;}).join('');
  openPanel(`<h2>🌳 Quel verger ? <small style="font-size:14px;opacity:.7">${parName(id)}, ${fmtHa(ha)}</small></h2>${bioToggle()}<p class="hint">Les arbres ne donnent rien la première année, 30 % la 2e, 70 % la 3e, puis tout. Taille-les chaque hiver et nourris-les au printemps.</p><div class="list">${L}</div><div class="btns fb"><button class="btn g" id="back">⬅️ Retour</button></div>`);
  $('#back').onclick=back;const bt=$('#bioT');if(bt)bt.onclick=()=>{S.bioSel=!S.bioSel;openHand(id,act);};on('[data-o]',d=>openHand(id,act,d.o));return;}
 const pt=plan(act,id,{eta:1,crop}),pm=plan(act,id,{who:'moi',crop}),pw=plan(act,id,{who:'ouv',crop});const meFree=!meBusy(),wFree=S.workers-workersBusy();
 const team=act==='planter'?'Le pépiniériste et son équipe':act==='arracher'?'Une entreprise avec ses machines':'Une équipe de saisonniers';
 let h=`<h2>${ACTS[act].e} ${ACTS[act].n}${crop&&ORCH[crop]?' : '+ORCH[crop].n.toLowerCase()+(bioNow(crop)?' bio':''):''} <small style="font-size:14px;opacity:.7">${parName(id)}, ${fmtHa(pc.ha)}</small></h2><p>${ACTS[act].d}.${act==='cueillir'?` Environ <b>${fmt(orchYield(id)*pc.ha)} t</b> de fruits.`:''}</p><div class="list">`;
 h+=`<div class="it"><span class="e">👷</span><span class="t"><b>${team}</b><small>Arrive dans quelques heures · ⏱️ ${hrs(pt.h)} · <b>${money(pt.cost)} L$</b>${act==='cueillir'?` (${money(ORCH[P.orch].pick)} L$ par tonne cueillie)`:''}</small></span><button class="btn s" id="hT">Appeler</button></div>`;
 if(act!=='arracher'){const pay0=act==='planter'?handCost(act,id,crop,false):0;
  h+=`<div class="it${meFree?'':' lock'}"><span class="e">🧑‍🌾</span><span class="t"><b>Toi-même</b><small>${meFree?`⏱️ ${hrs(pm.h)} (seul, c’est 4 × plus long)${pay0?' · arbres '+money(pay0)+' L$':' · gratuit'}`:'Tu es déjà occupé(e)'}</small></span><button class="btn s g" id="hM"${meFree?'':' disabled'}>Y aller</button></div>`;
  h+=`<div class="it${wFree>0?'':' lock'}"><span class="e">👨‍🌾</span><span class="t"><b>Un ouvrier</b><small>${wFree>0?`⏱️ ${hrs(pw.h)} · environ ${money(pw.cost)} L$`:'Tous tes ouvriers sont occupés'}</small></span><button class="btn s g" id="hW"${wFree>0?'':' disabled'}>Envoyer</button></div>`;}
 h+=`</div><div class="btns fb"><button class="btn g" id="back">⬅️ Retour</button></div>`;
 openPanel(h);$('#back').onclick=act==='planter'?()=>openHand(id,act):back;
 const go=o=>{const c=o.eta?pt.cost:handCost(act,id,crop,false);if(S.money<c&&c>0){toast('Pas assez d’argent');return;}startJob(act,id,Object.assign({crop},o));hud();bar();showParcel(id);};
 $('#hT').onclick=()=>go({eta:1});const hm=$('#hM');if(hm)hm.onclick=()=>go({who:'moi'});const hw=$('#hW');if(hw)hw.onclick=()=>go({who:'ouv'});}
function openAction(id,act,crop){const P=S.P[id],pc=PRC(id);
 if(ACTS[act].hand)return openHand(id,act,crop);
 if(act==='semis'&&!crop){const rot=P.prev;
  const ha=pc.ha,sk=SOILS[pc.soil].k;const own=t=>S.mach.some(m=>MC(m).ty===t);
  const eco=k=>{const c=CROPS[k];if(c.grass||!c.y)return null;const bio=bioNow(k);const seed=c.seed*ha*(bio?1.3:1);const eta=(own('charrue')?0:95)+(own('herse')?0:60)+(own(c.sem)?0:65)+(own(c.rec)?0:ETA_REC[c.rec]);const other=((bio?0:180+75)+eta)*ha;const w=sowWin(c);const inc=c.y*sk*ha*(bio?BIO_Y:1)*sellP(bio&&PROD[c.pr+'B']?c.pr+'B':c.pr)*(w&&w<1?0.85:1);return{seed,other,inc,prof:inc-seed-other,bio};};
  const ecos=Object.keys(CROPS).map(k=>[k,eco(k)]).filter(x=>x[1]&&sowWin(CROPS[x[0]])&&!(CROPS[x[0]].leg&&S.q<6));const best=ecos.sort((a,b)=>b[1].prof-a[1].prof)[0];
  openPanel(`<h2>🌱 Que veux-tu semer ? <small style="font-size:14px;opacity:.7">${MOIS[month()]}</small></h2>${bioToggle()}<p class="hint">Pour chaque culture : ce que coûtent les semences maintenant, ce que la récolte peut rapporter, et le bénéfice qu’il reste (engrais, désherbant et entrepreneur pour les machines que tu n’as pas, compris).</p>${(()=>{const sd=ecos.length?Math.min(...ecos.map(x=>x[1].seed)):0;const want=best?best[1].seed:0;const miss=want-S.money;if(miss<=0)return'';const amt=Math.ceil(miss/5000)*5000;return`<div class="hero"><img src="img/i/banque.webp" alt=""><div><b>Il te manque ${money(miss)} L$ pour semer ${CROPS[best[0]].n.toLowerCase()}.</b><p>La banque peut te prêter l’argent : tu rembourseras un peu chaque mois, et la récolte rapportera bien plus.</p>${amt<=loanCap()?`<button class="btn s v" data-ln="${amt}">Emprunter ${money(amt)} L$</button>`:'<small>La banque ne peut plus te prêter assez.</small>'}</div></div>`;})()}<div class="list">${Object.keys(CROPS).map(k=>{const c=CROPS[k],w=sowWin(c),lock=c.leg&&S.q<6;
   const hv=c.grass?'devient une prairie':`récolte vers ${MOIS[Math.round(month()+c.m)%12]}`;const rn=rot&&CROPS[rot]&&CROPS[rot].cer&&c.cer?' · ⚠️ céréale après céréale : −10 %':rot&&['bett','colza','pdt'].includes(rot)&&!c.grass?' · ✅ bonne rotation : +8 %':'';
   const e=eco(k);
   return`<div class="it${lock||!w?' lock':''}${best&&best[0]===k?' bestc':''}"><span class="e">${c.e}</span><span class="t"><b>${c.n}${e&&e.bio?' 🌿 bio':''}${best&&best[0]===k?' <span class="tagb">⭐ le plus rentable</span>':''}</b>${e&&!lock&&w?`<span class="eco"><span>Semences : <b class="${S.money>=e.seed?'':'ko'}">${money(e.seed)} L$</b> maintenant</span><span>Récolte : environ <b class="ok">${money(e.inc)} L$</b></span><span>Bénéfice ≈ <b class="${e.prof>0?'ok':'ko'}">${money(e.prof)} L$</b></span></span>`:''}<small>${lock?'🔒 Débloqué avec la quête « Vente directe »':!w?'Pas la saison : semis en '+c.sow.map(m=>MOIS[m]).join(', '):(w<1?'⚠️ un peu tard ou tôt : −15 % · ':'✅ bonne saison · ')+hv+(c.y?` · ${c.y} t/ha · ${fmt(c.seed)} L$/ha de semences`:'')+rn}</small></span>${!lock&&w?`<button class="btn s" data-c="${k}">Choisir</button>`:''}<button class="btn s g" data-ci="${k}">ℹ️ Fiche</button></div>`;}).join('')}</div><div class="btns"><button class="btn g" id="back">⬅️ Retour au champ</button></div>`);
  $('#back').onclick=()=>showParcel(id);{const bt=$('#bioT');if(bt)bt.onclick=()=>{S.bioSel=!S.bioSel;openAction(id,act);};}on('[data-ci]',d=>openCropInfo(d.ci,id));on('[data-c]',d=>openAction(id,act,d.c));on('[data-ln]',d=>{if(takeLoan(+d.ln)){toast('🏦 La banque t’a prêté '+money(+d.ln)+' L$');hud();openAction(id,act);}});return;}
 const cs=combos(act,id,crop);const ex=extraCost(act,P,crop,pc.ha);const meFree=!meBusy(),wFree=S.workers-workersBusy();
 const ty=needType(act,P,crop);
 let h=`<h2>${ACTS[act].e} ${ACTS[act].n}${crop?' : '+CROPS[crop].n.toLowerCase():''} <small style="font-size:14px;opacity:.7">${parName(id)}, ${fmtHa(pc.ha)}</small></h2><p>${ACTS[act].d}. Il faut : <b>${TYE[ty]} ${TYN[ty]}</b>.</p>`;
 const rem=(act==='recolte'||act==='autochar')?remorqueFree([]):null;const remT=rem?S.mach.find(m=>MC(m).ty==='trac'&&!busy(m)):null;
 // choix en deux temps : d'abord le tracteur, puis l'outil (si plusieurs possibilités)
 const keyOf=c=>c.trac?'t'+c.trac.id:'s'+c.tool.id;const drivers=[...new Set(cs.map(keyOf))];let csShow=cs,pick='';
 if(cs.length>1){if(!actPick||actPick.id!==id||actPick.act!==act)actPick={id,act,t:null,o:null};const AP=actPick;
  const stat=m=>m.broken?'<span class="tag r">en panne</span>':busy(m)?'<span class="tag">au travail</span>':'';
  if(drivers.length>1){pick+=`<h3>1. Choisis ton tracteur</h3><div class="cards2 pick">${drivers.map(dk=>{const c=cs.find(x=>keyOf(x)===dk);const m=c.trac||c.tool;const mc=MC(m);const okAny=cs.some(x=>keyOf(x)===dk&&!x.bad);
   return`<button class="mc${AP.t===dk?' sel':''}${okAny?'':' off'}" data-pt="${dk}">${stat(m)}${machPic(mc,m.k,false,m)}<b>${mc.n}</b><small>${c.trac?chOf(m)+' ch':'automotrice'}${okAny?'':' · trop faible ici'}</small></button>`;}).join('')}</div>`;}
  const t=AP.t||(drivers.length===1?drivers[0]:null);
  if(t){const tools=[];for(const c of cs.filter(c=>keyOf(c)===t)){const j=tools.findIndex(x=>x.tool.k===c.tool.k);if(j<0)tools.push(c);else if((busy(tools[j].tool)||tools[j].tool.broken)&&!busy(c.tool)&&!c.tool.broken)tools[j]=c;}if(tools.length>1){pick+=`<h3>${drivers.length>1?'2. ':''}Choisis l’outil</h3><div class="cards2 pick">${tools.map(c=>{const mc=MC(c.tool);return`<button class="mc${AP.o===c.tool.id?' sel':''}${c.bad?' off':''}" data-po="${c.tool.id}">${stat(c.tool)}${machPic(mc,c.tool.k,false,c.tool)}<b>${mc.n}</b><small>${c.bad?'⚠️ '+c.bad.replace(/\(.*\)/,''):mc.w?fmtd(mc.w)+' m':''}</small></button>`;}).join('')}</div>`;csShow=AP.o?tools.filter(c=>c.tool.id===AP.o):[];}else csShow=tools;}
  else csShow=[];
  if(!csShow.length)pick+=`<p class="hint">${t?'Choisis l’outil à atteler.':'Choisis d’abord le tracteur qui va faire le travail.'}</p>`;
  else if(pick)pick+=`<h3>${drivers.length>1?'3. ':''}Qui conduit ?</h3>`;}
 const rows=[];
 csShow.forEach((c)=>{const k=cs.indexOf(c);const used=[c.tool,c.trac].filter(Boolean);const bz=used.some(busy)||used.some(m=>m.broken);
  let o={tool:c.tool,trac:c.trac,crop};let useRem=rem&&remT&&remT!==c.trac&&!MC(c.tool).self?null:(rem&&remT&&remT!==c.trac?rem:null);
  if(rem&&remT&&remT!==c.trac)useRem=rem;o.rem=useRem;const p=plan(act,id,Object.assign({},o,{who:'moi'}));const pw=plan(act,id,Object.assign({},o,{who:'ouv'}));
  const nm=(c.trac?MC(c.trac).n+' + ':'')+MC(c.tool).n;
  rows.push(`<div class="it${c.bad||bz?' lock':''}"><span class="e">${TYE[MC(c.tool).ty]}</span><span class="t"><b>${nm}</b><small>${c.bad?'⚠️ '+c.bad+(c.trac&&/lourd/.test(c.bad)?(c.trac.up.rel?' : il faut un tracteur plus fort.':' : achète le <b>relevage renforcé</b> pour ce tracteur, il pourra la tirer (plus lentement), ou prends un tracteur plus fort.'):''):bz?'Occupée ou en panne':`⏱️ ${hrs(p.h)} · ⛽ ${fmt(p.fuelH*p.h)} L de gasoil · <b>${money(p.cost)} L$</b>${ex>0?` (${act==='semis'?'semences':'produits'} ${money(ex)} + gasoil ${money(p.fuelH*p.h)})`:''}${p.note?' · '+p.note:''}`}</small></span>${!c.bad&&!bz?`<button class="btn s" data-k="${k}" data-w="moi" ${meFree?'':'disabled'}>🧑‍🌾 Moi</button><button class="btn s g" data-k="${k}" data-w="ouv" ${wFree>0?'':'disabled'}>👨‍🌾 Ouvrier${S.freeW?'':' +'+money(18*pw.h)}</button>`:(c.bad&&c.trac&&/lourd/.test(c.bad)&&!c.trac.up.rel?`<button class="btn s v" data-rel="${c.trac.id}">⬆️ Relevage ${money(upPrice(c.trac,'rel'))} L$</button>`:'')}</div>`);});
 if(!cs.length)rows.push(`<div class="it lock"><span class="e">🚫</span><span class="t"><b>Tu n’as pas la machine qu’il faut</b><small>Achète-la chez le concessionnaire (🚜 Machines) ou appelle l’entrepreneur.</small></span><button class="btn s g" id="goConc">🚜 Concession</button></div>`);
 const pe=plan(act,id,{eta:1,crop});
 const ownBest=cs.filter(c=>!c.bad).map(c=>plan(act,id,{trac:c.trac,tool:c.tool,crop,who:'moi'}).cost);const ownMin=ownBest.length?Math.min(...ownBest):null;
 rows.push(`<div class="it"><span class="e">👷</span><span class="t"><b>Entrepreneur de travaux agricoles</b><small>Il vient avec ses machines dans environ un jour et fait tout : <b>${money(pe.cost)} L$</b>${ex>0?` (travail ${money(pe.cost-ex)} + ${act==='semis'?'semences':'produits'} ${money(ex)})`:''}</small>${ownMin!=null?`<small class="${pe.cost-ownMin>0?'ok':''}">${pe.cost-ownMin>0?`💡 En le faisant toi-même avec tes machines : environ ${money(ownMin)} L$ → tu économises <b>${money(pe.cost-ownMin)} L$</b>`:'Avec tes machines, ça coûte à peu près pareil.'}</small>`:''}</span><button class="btn s p" id="eta" ${S.money>=pe.cost||S.diff===1?'':'disabled'}>Appeler</button></div>`);
 if(rem&&remT&&(act==='recolte'||act==='autochar'))h+=`<p class="ok">🛒 ${MC(rem).n} avec ${MC(remT).n} suivra pour ramener la récolte.</p>`;
 const okN=cs.filter(c=>!c.bad&&![c.tool,c.trac].filter(Boolean).some(m=>busy(m)||m.broken)).length;
 if(!cs.length)h+=`<p class="warn">Tu n’as pas de machine pour ce travail : achète-la (Machines) ou appelle l’entrepreneur.</p>`;
 else if(!okN)h+=`<p class="warn">Aucune de tes machines ne peut faire ce travail maintenant (trop lourde, occupée ou en panne) : regarde pourquoi ci-dessous, ou appelle l’entrepreneur.</p>`;
 else if(!meFree&&wFree>0)h+=`<p class="warn">Tu es déjà occupé(e) sur un autre travail : touche « 👨‍🌾 Ouvrier » pour qu’un ouvrier le fasse à ta place.</p>`;
 else if(!meFree)h+=`<p class="warn">Toi et tes ouvriers êtes tous occupés : attends un peu ou appelle l’entrepreneur.</p>`;
 openPanel(h+pick+`<div class="list">${rows.join('')}</div><div class="btns"><button class="btn g" id="back">⬅️ Retour</button></div>`);
 on('[data-pt]',d=>{actPick.t=d.pt;actPick.o=null;openAction(id,act,crop);});on('[data-po]',d=>{actPick.o=+d.po;openAction(id,act,crop);});
 $('#back').onclick=()=>act==='semis'&&crop?openAction(id,'semis'):showParcel(id);const gc=$('#goConc');if(gc)gc.onclick=()=>openMach('conc',ty);
 on('[data-rel]',d=>{const m=S.mach.find(x=>x.id===+d.rel);if(m)openUpg(m);});
 on('[data-k]',d=>{const c=cs[+d.k];const o={tool:c.tool,trac:c.trac,crop,who:d.w};if(rem&&remT&&remT!==c.trac){o.rem=rem;}
  const j=startJob(act,id,o);if(o.rem){j.remT=remT.id;j.mids.push(remT.id);}bar();toast(`${ACTS[act].e} C’est parti !`);showParcel(id);
  if(!S.seen.night&&helpLevel()>=1){say('night','e','La nuit (de 21 h à 6 h), on ne travaille pas aux champs, sauf avec des phares LED. Touche 😴 Dormir pour passer la nuit.');}});
 $('#eta').onclick=()=>{startJob(act,id,{eta:1,crop});bar();toast('👷 L’entrepreneur arrive bientôt !');showParcel(id);};}
// ---------- machines
const GROUPS=[['Tracteurs',['trac']],['Travail du sol',['charrue','dech','herse','rouleau']],['Semis',['semoir','mono','plant']],['Soins',['pulve','engrais','lisier','fumier']],['Récolte',['moiss','coupe','ensileuse','arrBett','arrPdt','recLeg','remorque']],['Fourrage',['fauche','fane','andain','presse','autochar']]];
function machImgName(c,k){return c.ty==='trac'?c.br+'-'+c.tier+'-f':VEH[k+'-f']?k+'-f':VEH[c.ty+'-f']?c.ty+'-f':'';}
function machPic(c,k,big,m){const n=machImgName(c,k);const st=m&&(m.col||m.gold)&&c.br?` style="filter:${paintFilter({paint:m.col,br:c.br,gold:m.gold})}"`:'';
 if(!n)return`<img class="pic" src="img/i/${c.ty==='coupe'?'coupe':'machines'}.webp" alt="">`;
 return`<img class="pic${big?' zoom':''}"${st} src="img/${big?'vg':'v'}/${n}.webp" onerror="this.onerror=null;this.src='img/v/${n}.webp'" alt="">`;}
function machIc(c,k){const n=machImgName(c,k);return n?`<img src="img/v/${n}.webp" alt="" style="height:38px;width:52px;object-fit:contain">`:TYE[c.ty];}
function machSpec(c){if(c.ty==='trac')return`${c.ch} ch · ${c.cl} · ${fmt(c.conso)} L/h · ${BR[c.br].d}`;if(c.self)return`${c.ch} ch · largeur ${String(c.w).replace('.',',')} m${c.cap?' · trémie '+c.cap+' t':''} · ${c.conso} L/h`;
 if(c.ty==='coupe')return'Pour récolter le maïs grain avec une moissonneuse';if(c.ty==='remorque')return`${c.cap} t · il faut ${c.need} ch`;return`largeur ${String(c.w).replace('.',',')} m · ${c.v} km/h · il faut ${c.need} ch${c.cap?' · '+c.cap+(c.ty==='lisier'?' m³':' t'):''} · ${(Math.round(c.w*c.v/10*0.8*10)/10).toLocaleString('fr-FR')} ha/h`;}
const MDESC={trac:'Le tracteur tire les outils. Plus il a de chevaux (ch), plus il peut tirer de grands outils, donc travailler vite. Mais un gros tracteur coûte plus cher et boit plus de gasoil.',
 charrue:'Retourne la terre pour enterrer les restes de la récolte et les mauvaises herbes. C’est le travail le plus dur : il faut beaucoup de chevaux. On laboure avant de semer.',
 dech:'Gratte la terre juste en surface, juste après la moisson. Il va bien plus vite que la charrue et peut la remplacer.',
 herse:'Émiette la terre en petits morceaux pour préparer un lit bien fin pour les graines, juste avant le semis.',
 rouleau:'Tasse la terre après le semis pour que les graines touchent bien la terre humide.',
 semoir:'Sème le blé, l’orge, le colza et l’herbe en lignes serrées.',
 mono:'Sème le maïs et les betteraves graine par graine, bien espacées les unes des autres.',
 plant:'Plante les pommes de terre et les légumes en jolies buttes.',
 pulve:'Pulvérise un produit qui enlève les mauvaises herbes. Une rampe très large travaille très vite.',
 engrais:'Lance l’engrais (des petits grains) pour nourrir les plantes : la récolte sera plus grosse.',
 lisier:'Une grosse tonne qui épand le lisier des vaches et des cochons. C’est un engrais gratuit ! Il faut vider la fosse avant qu’elle déborde.',
 fumier:'Épand le fumier (la paille sale des étables) sur les champs : un engrais gratuit lui aussi.',
 fauche:'Coupe l’herbe des prairies pour faire du foin ou de l’ensilage.',
 fane:'Retourne l’herbe coupée pour qu’elle sèche bien au soleil : c’est comme ça qu’on fait le foin.',
 andain:'Rassemble l’herbe sèche en longues lignes (des andains) pour que la presse puisse la ramasser.',
 presse:'Ramasse la paille ou le foin et en fait de belles balles bien serrées.',
 autochar:'Ramasse l’herbe coupée et l’emmène au silo couloir pour faire de l’ensilage pour les vaches.',
 remorque:'Transporte le grain, les betteraves ou les pommes de terre du champ jusqu’à la ferme. Sans remorque, pas de moisson !',
 arrBett:'Arrache les betteraves sucrières en automne. On les livre ensuite à la sucrerie.',
 arrPdt:'Arrache les pommes de terre et les sort de la terre sans les abîmer.',
 recLeg:'Récolte les carottes et les poireaux pour les vendre au marché.',
 coupe:'Se fixe devant la moissonneuse-batteuse pour récolter le maïs grain.',
 moiss:'La moissonneuse-batteuse coupe le blé, l’orge et le colza et sépare le grain de la paille. Elle roule toute seule, sans tracteur.',
 ensileuse:'Hache le maïs entier en petits morceaux pour faire de l’ensilage pour les vaches. Elle roule toute seule.'};
const TYJ={trac:'Tracteur',charrue:'Labour',dech:'Déchaumage',herse:'Préparer le sol',rouleau:'Rouler',semoir:'Semis',mono:'Semis graine par graine',plant:'Plantation',pulve:'Désherbage',engrais:'Engrais',lisier:'Lisier',fumier:'Fumier',fauche:'Fauchage',fane:'Fanage',andain:'Andainage',presse:'Pressage',autochar:'Ensilage d’herbe',remorque:'Transport',arrBett:'Arrachage des betteraves',arrPdt:'Arrachage des pommes de terre',recLeg:'Récolte des légumes',coupe:'Récolte du maïs',moiss:'Moisson',ensileuse:'Ensilage de maïs'};
const fmtd=v=>String(v).replace('.',',');
function machRows(c){const r=[];if(c.ty==='trac'){r.push(['Puissance',c.ch+' ch'],['Taille',c.cl],['Gasoil',fmt(c.conso)+' L par heure'],['Marque',BR[c.br].n+' : '+BR[c.br].d]);return r;}
 if(c.w)r.push(['Largeur de travail',fmtd(c.w)+' m']);if(c.v)r.push(['Vitesse au champ',c.v+' km/h']);if(c.w&&c.v)r.push(['Surface par heure',(Math.round(c.w*c.v/10*0.8*10)/10).toLocaleString('fr-FR')+' ha']);
 if(c.need)r.push(['Tracteur nécessaire','au moins '+c.need+' ch']);if(c.self)r.push(['Moteur',c.ch+' ch (pas besoin de tracteur)'],['Gasoil',c.conso+' L par heure']);if(c.cap)r.push([c.self?'Trémie':'Capacité',c.cap+(c.ty==='lisier'?' m³':' t')]);return r;}
function pullInfo(c){if(c.ty==='trac'||c.self||c.ty==='coupe'||!c.need)return'';const tr=S.mach.filter(m=>MC(m).ty==='trac');const mx=Math.max(0,...tr.map(m=>chOf(m)*(m.up.rel?2:1)));
 return mx>=c.need?`<p class="okb">✅ Ton tracteur de ${fmt(mx)} ch peut la tirer.</p>`:`<p class="kob">⚠️ Il te faut un tracteur d’au moins ${c.need} ch (le plus fort que tu as : ${fmt(mx)} ch).</p>`;}
const ownedN=k=>S.mach.filter(x=>x.k===k).length;
function machCard(c,k,m,attrs,price,extra,cls){const on=!m&&/data-mk|data-oc/.test(attrs)?ownedN(k):0;return`<button class="mc${cls?' '+cls:''}${on?' own':''}" ${attrs}>${on?`<span class="tag own">✅ Tu en as ${on}</span>`:''}${c.br&&c.ty==='trac'?`<img class="lg" src="img/marques/${c.br}.webp" alt="">`:''}${machPic(c,k,false,m)}<b>${c.n}</b>${extra||''}${price}</button>`;}
function openMach(tab,ty){let h=`<h2>${fi('machines')} Machines</h2><div class="tabs">${[['mine','Mes machines'],['conc','Concessionnaire'],['occ','Occasions']].map(([k,n])=>`<button data-t="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>`;
 if(tab==='mine'){const hc=cap('hangar');h+=`<p>${S.mach.length} machines, ${hc} places dans le hangar${S.mach.length>hc?' : <span class="ko">les autres sont dehors et s’usent plus vite</span>':''}. Touche une machine pour la réparer, l’améliorer ou la vendre.</p><div class="cards2">`+
  S.mach.map(m=>{const c=MC(m);const b=busy(m);return machCard(c,m.k,m,`data-mm="${m.id}"`,'',`<small>Usure ${pct(m.wear)}</small><i class="wb"><i style="width:${Math.round(m.wear*100)}%;background:${m.wear>0.6?'#e53935':m.wear>0.3?'#ffb300':'#43a047'}"></i></i>${m.broken?'<span class="tag r">🔧 en panne</span>':b?'<span class="tag">au travail</span>':''}${m.gold?'<span class="tag g">✨</span>':''}`);}).join('')+'</div>';}
 if(tab==='conc'){const g=GROUPS.find(g=>ty?g[1].includes(ty):g[0]===S.cg)||GROUPS[0];S.cg=g[0];
  h+=`<div class="tabs">${GROUPS.map(x=>`<button data-g="${x[0]}" class="${x===g?'on':''}">${x[0]}</button>`).join('')}</div>`;
  let lb=null;let open=false;for(const k in CAT){const c=CAT[k];if(!g[1].includes(c.ty))continue;const lock=c.leg&&S.q<6;
   const sec=c.ty==='trac'?c.br:c.ty;if(sec!==lb){if(open)h+='</div>';lb=sec;h+=c.ty==='trac'?`<div class="brh"><img src="img/marques/${c.br}.webp" alt="${BR[c.br].n}"><small>${BR[c.br].d}</small></div>`:`<div class="sech"><b>${TYN[c.ty]||c.ty}</b><small>${MDESC[c.ty]||''}</small>${(()=>{const mine=S.mach.filter(x=>MC(x).ty===c.ty);return mine.length?`<span class="mine">${fi('ok')} Tu as : ${Object.entries(mine.reduce((o,x)=>{const n=MC(x).n;o[n]=(o[n]||0)+1;return o;},{})).map(([n,q])=>(q>1?q+' × ':'')+n).join(', ')}</span>`:'<span class="mine no">Tu n’en as pas encore</span>';})()}</div>`;h+='<div class="cards2">';open=true;}
   h+=machCard(c,k,null,`data-mk="${k}"`,lock?'<span class="pr no">🔒 Légumes</span>':`<span class="pr${S.money>=c.p?'':' no'}">${money(c.p)} L$</span>`,`<small>${c.ty==='trac'?c.ch+' ch · '+c.cl:c.self?c.ch+' ch'+(c.w?' · '+fmtd(c.w)+' m':''):c.ty==='remorque'?c.cap+' t':c.w?fmtd(c.w)+' m · '+c.need+' ch':''}</small>`,ty===c.ty?'sel':'');}
  if(open)h+='</div>';}
 if(tab==='occ'){h+=`<p>${fi('occasion')} Des machines déjà usées, moins chères. La liste change chaque mois.</p><div class="cards2">`+S.occ.map((o,k)=>{const c=CAT[o.k];return machCard(c,o.k,null,`data-oc="${k}"`,`<span class="pr${S.money>=o.p?'':' no'}">${money(o.p)} L$</span>`,`<small>Usure ${pct(o.wear)} · neuve ${money(c.p)}</small>`);}).join('')+'</div>';}
 openPanel(h);
 on('[data-t]',d=>openMach(d.t));on('[data-g]',d=>{S.cg=d.g;openMach('conc');});
 on('[data-mk]',d=>openMachInfo(d.mk));on('[data-oc]',d=>openOccInfo(+d.oc));on('[data-mm]',d=>openMyMach(+d.mm));}
function fiche(pic,title,sub,body,btns,back){return`<div class="fiche"><div class="big" title="Voir en grand">${pic}<span class="zm">🔍</span></div><div class="info"><h2>${title}</h2>${sub?`<div class="sub">${sub}</div>`:''}${body}</div></div><div class="btns fb">${back?`<button class="btn g" id="back">⬅️ Retour</button>`:''}${btns||''}</div>`;}
function rowsT(r){return r.length?`<table class="spec">${r.map(([a,b])=>`<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table>`:'';}
function zoomable(){const b=$('#pn .big');if(b)b.onclick=()=>{const im=b.querySelector('img');if(im)lightbox(im.src);};}
function lightbox(src){let lb=$('#lbx');if(!lb){lb=document.createElement('div');lb.id='lbx';document.body.append(lb);lb.onclick=()=>lb.hidden=true;}lb.innerHTML=`<img src="${src}" alt=""><span>Touche pour fermer</span>`;lb.hidden=false;}
function openMachInfo(k){const c=CAT[k];const lock=c.leg&&S.q<6;
 openPanel(fiche(machPic(c,k,true),c.n,`${c.ty==='trac'?`<img class="lgs" src="img/marques/${c.br}.webp" alt="">`:''}${TYJ[c.ty]||''} · <b>${money(c.p)} L$</b>`,
  `${ownedN(k)?`<p class="okb">✅ Tu en as déjà <b>${ownedN(k)}</b>${S.mach.filter(x=>x.k===k&&busy(x)).length?' ('+S.mach.filter(x=>x.k===k&&busy(x)).length+' au travail)':''}. Tu peux en acheter une autre pour travailler sur deux champs en même temps.</p>`:(()=>{const same=S.mach.filter(x=>MC(x).ty===c.ty);return same.length?`<p class="hint">Tu as déjà ${same.length===1?'une machine':same.length+' machines'} de ce type : ${Object.entries(same.reduce((o,x)=>{const n=MC(x).n;o[n]=(o[n]||0)+1;return o;},{})).map(([n,q])=>(q>1?q+' × ':'')+n).join(', ')}.</p>`:'';})()}<p>${MDESC[c.ty]||''}</p>${rowsT(machRows(c))}${pullInfo(c)}${lock?'<p class="kob">🔒 Débloqué avec la quête « Vente directe ».</p>':''}`,
  lock?'':`<button class="btn" id="buy" ${S.money>=c.p?'':'disabled'}>Acheter ${money(c.p)} L$</button>`,1));zoomable();{const g=GROUPS.find(g=>g[1].includes(c.ty));if(g)addNav(Object.keys(CAT).filter(k2=>g[1].includes(CAT[k2].ty)),k,openMachInfo);}
 $('#back').onclick=()=>openMach('conc',c.ty);const bb=$('#buy');if(bb)bb.onclick=()=>{const m=buyMach(k,c.p);if(m){toast('🎉 '+c.n+' achetée !');openMach('mine');hud();}};}
function openOccInfo(i){const o=S.occ[i];if(!o)return openMach('occ');const c=CAT[o.k];
 openPanel(fiche(machPic(c,o.k,true),c.n,`${fi('occasion')} Occasion · neuve ${money(c.p)} L$`,`<p>${MDESC[c.ty]||''}</p>${rowsT([['Usure',pct(o.wear)],...machRows(c)])}${pullInfo(c)}<p>Une machine usée tombe plus souvent en panne : pense à la réparer.</p>`,
  `<button class="btn" id="buy" ${S.money>=o.p?'':'disabled'}>Acheter ${money(o.p)} L$</button>`,1));zoomable();
 $('#back').onclick=()=>openMach('occ');$('#buy').onclick=()=>{const m=buyMach(o.k,o.p,o.wear);if(m){S.occ.splice(i,1);toast('🎉 Achetée !');openMach('mine');hud();}};}
function openMyMach(id){const m=S.mach.find(x=>x.id===id);if(!m)return openMach('mine');const c=MC(m);const b=busy(m);
 const r=[['Usure',pct(m.wear)+(m.broken?' · en panne':'')],['Heures de travail',fmt(m.hrs)+' h'],...machRows(Object.assign({},c,{ch:chOf(m)||c.ch})),['Valeur si tu la vends',money(machValue(m))+' L$']];
 const ups=Object.keys(m.up);if(ups.length)r.push(['Améliorations',ups.map(u=>UPG[u].n).join(', ')]);
 openPanel(fiche(machPic(c,m.k,true,m),c.n+(m.gold?' ✨':''),`${TYJ[c.ty]||''}${b?' · au travail':''}`,`<p>${MDESC[c.ty]||''}</p>${rowsT(r)}${m.wear>0.5?'<p class="kob">⚠️ Elle est bien usée : elle risque de tomber en panne. Répare-la !</p>':''}`,
  `${m.wear>0.04?`<button class="btn g" id="rep">🔧 Réparer ${money(repairCost(m))} L$</button>`:''}${c.ty==='trac'?`<button class="btn" id="upg">⬆️ Améliorer</button>`:''}${!b?`<button class="btn r" id="sell">Vendre ${money(machValue(m))} L$</button>`:''}`,1));zoomable();addNav(S.mach.map(x=>x.id),m.id,openMyMach,'Machine');
 $('#back').onclick=()=>openMach('mine');
 const rp=$('#rep');if(rp)rp.onclick=()=>{if(repair(m))toast('🔧 Réparée !');else toast('Pas assez de L$');openMyMach(id);hud();};
 const up=$('#upg');if(up)up.onclick=()=>openUpg(m);
 const sl=$('#sell');if(sl)sl.onclick=()=>{if(S.mach.filter(x=>MC(x).ty==='trac').length===1&&c.ty==='trac'){toast('Garde au moins un tracteur !');return;}const v=sellMach(m);if(v)toast('Vendue '+money(v)+' L$');openMach('mine');hud();};}
function openUpg(m){const c=MC(m);const UI={mot:'mot',jum:'jum',gps:'gps',led:'led',rel:'rel'};let h=`<div class="phead">${machPic(c,m.k,false,m)}<div><h2>Améliorer : ${c.n}</h2><small>${chOf(m)} ch · usure ${pct(m.wear)}</small></div></div><div class="cards2">`+
 Object.entries(UPG).map(([u,g])=>`<div class="mc pc${m.up[u]?' done':''}"><img class="pic" src="img/i/${UI[u]||'machines'}.webp" alt=""><b>${g.n}</b><small>${g.d}</small>${m.up[u]?'<span class="prc up">Installé ✅</span>':`<button class="btn s" data-u="${u}" ${S.money>=upPrice(m,u)?'':'disabled'}>${money(upPrice(m,u))} L$</button>`}</div>`).join('')+
 `</div><h3>🎨 Peinture (500 L$)</h3><div class="btns">${PAINT.map(p=>`<button class="btn s paint" data-p="${p}" style="background:${p}"></button>`).join('')}</div><div class="btns fb"><button class="btn g" id="back">⬅️ Retour</button></div>`;
 openPanel(h);$('#back').onclick=()=>openMyMach(m.id);
 on('[data-u]',d=>{const p=upPrice(m,d.u);if(S.money<p)return;pay('Machines',p);m.up[d.u]=1;toast(UPG[d.u].e+' Installé !');openUpg(m);hud();});
 on('[data-p]',d=>{if(S.money<500)return;pay('Machines',500);m.col=d.p;toast('🎨 Repeint !');openUpg(m);});}
// ---------- fiche d'une culture (calendrier, rendement, ce qu'on peut semer après)
const CDESC={ble:'La culture la plus courante en Belgique. On le sème à l’automne, il passe l’hiver tout petit et on le moissonne en été. Donne du grain et de la paille.',orge:'Comme le blé mais un peu plus tôt : l’orge d’hiver se moissonne dès juillet. Parfaite pour faire de l’aliment au moulin.',orgeP:'Semée à la fin de l’hiver, récoltée en été. Moins de rendement que l’orge d’hiver, mais pratique quand le champ était vide en hiver.',colza:'Ses fleurs jaunes colorent les champs au printemps. Semé fin août, récolté en juillet. Ses graines donnent de l’huile.',mais:'Le maïs entier est haché pour l’ensilage : la nourriture préférée des vaches en hiver.',maisg:'On récolte seulement les grains, en automne, avec la moissonneuse et la coupe à maïs.',bett:'La betterave sucrière : semée au printemps, arrachée en automne et livrée à la sucrerie.',pdt:'Plantée au printemps, arrachée en septembre. Les semences coûtent cher mais ça rapporte beaucoup.',carotte:'Un légume pour le marché et ton magasin.',poireau:'Un légume pour le marché et ton magasin.',herbe:'Transforme le champ en prairie : les vaches peuvent y pâturer et tu peux faucher l’herbe pour le foin et l’ensilage.'};
function cropCal(k){const c=CROPS[k];const cls=Array(12).fill('');for(const m of c.ok||[])cls[m]='ok';for(const m of c.sow)cls[m]='sow';
 if(!c.grass){const s0=c.sow[0];const hm=Math.round(s0+c.m)%12;for(let i=1;i<Math.round(c.m);i++){const m=(s0+i)%12;if(!cls[m])cls[m]='gr';}cls[hm]='hv';const hm2=Math.round(c.sow[c.sow.length-1]+c.m)%12;if(hm2!==hm&&cls[hm2]!=='sow')cls[hm2]='hv';}
 return cls;}
function harvestMonths(k){const c=CROPS[k];if(c.grass)return[];return[...new Set(c.sow.map(s=>Math.round(s+c.m)%12))];}
function openCropInfo(k,id){const c=CROPS[k],pc=PRC(id),ha=pc.ha,sk=SOILS[pc.soil].k;const cal=cropCal(k);const hv=harvestMonths(k);
 const after=hv.length?Object.keys(CROPS).filter(k2=>k2!==k&&!(CROPS[k2].leg&&S.q<6)&&hv.some(h=>[h,(h+1)%12].some(m=>CROPS[k2].sow.includes(m)||(CROPS[k2].ok||[]).includes(m)))):[];
 const lock=c.leg&&S.q<6;const rows=[['Semis',c.sow.map(m=>MOIS[m]).join(', ')+((c.ok||[]).length?` <small>(possible aussi en ${c.ok.map(m=>MOIS[m]).join(', ')}, −15 %)</small>`:'')],
  ...(c.grass?[['Ensuite','fauche ou pâture d’avril à octobre, pendant des années']]:[['Pousse pendant',`environ ${fmt(c.m)} mois`],['Récolte',hv.map(m=>MOIS[m]).join(' ou ')],['Rendement',`${fmtd(c.y)} t/ha × ${fmtd(Math.round(sk*100)/100)} (sol) → environ <b>${fmt(c.y*sk*ha)} t</b> sur ce champ`],...(c.st?[['Paille',`${fmtd(c.st)} t/ha en plus`]]:[])]),
  ['Semences',`${fmt(c.seed)} L$/ha → <b>${money(c.seed*ha)} L$</b> pour ce champ`],['Machines',`${TYN[c.sem]||c.sem}${c.rec?' puis '+(TYN[c.rec]||c.rec):''}`]];
 if(!c.grass&&c.y&&c.pr)rows.push(['Prix de vente',`${prTxt(sellP(c.pr))} L$/${PROD[c.pr].u} aujourd’hui`]);
 const now=month();const canNow=sowWin(c);
 let body=`<p>${CDESC[k]||''}</p><div class="cal">${MOISC.map((n,m)=>`<div class="${cal[m]}${m===now?' now':''}"><small>${n}</small></div>`).join('')}</div><div class="calg"><span class="sow">Semis</span><span class="ok">Semis possible</span><span class="gr">Pousse</span><span class="hv">Récolte</span><span class="nw">Aujourd’hui</span></div>${rowsT(rows)}`;
 if(after.length)body+=`<h3>Et après la récolte ?</h3><p>Le champ est libre vers ${hv.map(m=>MOIS[m]).join(' ou ')}. Tu peux alors semer :</p><div class="chips">${after.map(k2=>`<button class="chip2" data-ci="${k2}">${CROPS[k2].e} ${CROPS[k2].n}</button>`).join('')}</div><p class="hint">Deux récoltes la même année, c’est rare : il faut une culture récoltée tôt (orge d’hiver, colza en juillet) suivie d’une culture semée en août-septembre (colza, blé, prairie). Sinon, on enchaîne d’une année sur l’autre.</p>`;
 openPanel(fiche(`<img class="pic" src="img/i/${cropIc(k)}.webp" alt="">`,c.n,lock?'🔒 Débloqué avec la quête « Vente directe »':canNow?(canNow<1?'⚠️ Semis possible maintenant, un peu tard ou tôt (−15 %)':'✅ C’est la bonne saison pour semer'):'Pas la saison pour semer maintenant',body,!lock&&canNow?`<button class="btn" id="cSow">🌱 Semer ${c.n.toLowerCase()} ici</button>`:'',1));zoomable();
 addNav(Object.keys(CROPS).filter(k2=>!(CROPS[k2].leg&&S.q<6)),k,k2=>openCropInfo(k2,id),'Culture');
 $('#back').onclick=()=>openAction(id,'semis');const cs=$('#cSow');if(cs)cs.onclick=()=>openAction(id,'semis',k);on('[data-ci]',d=>openCropInfo(d.ci,id));}
// ---------- bilan : d'où vient et où part l'argent
const CEXPL={'Machines':'achat de tracteurs et d’outils','Bâtiments':'construire ou agrandir','Bêtes':'achat de bêtes','Aliment':'aliment acheté pour les bêtes','Fourrage':'foin et paille achetés','Gasoil':'le carburant des machines (1 L$ le litre)','Salaires':'l’ouvrier : 18 L$ par heure de travail','Entrepreneur':'les travaux faits par l’entrepreneur','Semences':'les graines pour semer','Engrais et produits':'engrais et désherbant','Assurances et entretien':'chaque mois : 250 L$ + 6 L$ par hectare','Location des terres':'chaque mois : 25 L$ par hectare loué','Banque':'remboursement des prêts, chaque mois','Réparations':'réparer les machines','Vétérinaire':'soigner les bêtes','Amendes':'la fosse à lisier a débordé (300 L$ par jour)','Lisier chez le voisin':'le voisin a emporté du lisier','Moulin':'faire de l’aliment','Terres':'achat de terres','Lait':'la laiterie paie ton lait','Ventes':'ce que tu as vendu au marché','Œufs':'les œufs vendus','Veaux':'veaux vendus','Prêt':'argent emprunté à la banque'};
function bilanHtml(sel){const k0=S.mAbs,am=S.am||{};const k=sel!=null&&am[sel]?sel:k0;const net=x=>Object.values(am[x]||{}).reduce((a,b)=>a+b,0);
 const cur=am[k]||{},prev=am[k0-1]||{};
 const V=S.an.vache;const milkDay=V.c.reduce((s,ph)=>s+LACT[Math.floor(ph)%12],0)*Math.pow(Math.min(1,V.ms??1),1.3);
 const ha=ownHa();let rentHa=0;for(const id of ownIt())if(S.P[id].own===2)rentHa+=PRC(id).ha;
 const fixed=[['Assurances et entretien',250+ha*6],...(rentHa?[['Location des terres',rentHa*25]]:[]),...(S.loans.length?[['Remboursement des prêts',S.loans.reduce((a,l)=>a+l.pay,0)]]:[])];const fixT=fixed.reduce((a,x)=>a+x[1],0);
 const auto=[...(nCows()?[['Lait (environ)',milkDay*30*milkPrice()]]:[]),...(S.eggs?[['Œufs (environ)',S.eggs*30*eggPrice()]]:[])];const autoT=auto.reduce((a,x)=>a+x[1],0);
 const stockV=Object.keys(PROD).filter(x=>!PROD[x].buy&&canSell(x)).reduce((a,x)=>a+(S.stock[x]||0)*sellP(x),0);
 const months=[];for(let i=5;i>=0;i--){const m=k0-i;if(m<0||!am[m])continue;months.push([MOISC[m%12],net(m),m]);}const mx=Math.max(1,...months.map(x=>Math.abs(x[1])));
 const e=Object.entries(cur).sort((p,q)=>Math.abs(q[1])-Math.abs(p[1]));const inn=e.filter(x=>x[1]>0),out=e.filter(x=>x[1]<0);const mxc=Math.max(1,...e.map(x=>Math.abs(x[1])));
 const bars=(l,c)=>l.map(x=>`<div class="cbar"><span>${x[0]}<small>${CEXPL[x[0]]||''}</small></span><i><i style="width:${Math.max(2,Math.round(Math.abs(x[1])/mxc*100))}%;background:${c}"></i></i><b>${money(Math.abs(x[1]))}</b></div>`).join('');
 // conseils de Papy
 const tips=[];const big=out[0];
 if(S.money<0)tips.push(`Tu es dans le rouge (${money(S.money)} L$). ${stockV>500?`Tu as pour <b>${money(stockV)} L$</b> de récoltes à vendre au marché : vends-en une partie. `:''}Sinon, la banque peut te prêter de l’argent (Terres).`);
 if(nCows()&&(V.ms??1)<0.6)tips.push('Tes vaches n’ont pas assez à manger : elles ne donnent presque plus de lait, donc presque plus d’argent ! Achète du foin.');
 if(big&&Math.abs(big[1])>(inn.reduce((a,x)=>a+x[1],0)))tips.push(`Ce mois-ci, ta plus grosse dépense, c’est <b>${big[0].toLowerCase()}</b> (${money(-big[1])} L$) : ${CEXPL[big[0]]||''}.`);
 if(fixT>autoT&&!S.money<0)tips.push(`Chaque mois, ta ferme coûte <b>${money(fixT)} L$</b> toute seule, et tes bêtes rapportent environ <b>${money(autoT)} L$</b>. Le reste doit venir de tes récoltes.`);
 if(S.money>=0&&stockV>3000)tips.push(`Tu as pour <b>${money(stockV)} L$</b> de récoltes dans tes silos et ta grange : c’est de l’argent qui dort ! Vends-en quand le prix est en vert au Marché.`);
 const m=k0%12;if(m>=2&&m<=5)tips.push('Au printemps, c’est normal de perdre un peu d’argent : on paie les semences, l’engrais et les travaux. L’argent revient à la récolte (été et automne).');
 if(!tips.length)tips.push('Tout va bien : continue comme ça !');
 return`<div class="tot"><div class="${S.money>=0?'in':'out'}">${fi('pieces')}<small>Dans ta poche</small><b>${money(S.money)} L$</b></div><div class="${net(k0)>=0?'in':'out'}">${fi('calendrier')}<small>Ce mois-ci</small><b>${net(k0)>=0?'+':'−'}${money(Math.abs(net(k0)))} L$</b></div><div class="in">${fi('ble')}<small>Récoltes en stock</small><b>${money(stockV)} L$</b></div></div>
 <div class="papyb"><img src="img/papy-explique.webp" alt=""><div><b>Papy Jules t’explique :</b><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></div></div>
 ${months.length>1?`<h3>${fi('calendrier')} Gagné ou perdu chaque mois</h3><div class="mbars">${months.map(([n,v,m])=>`<div class="${m===k?'on':''}" data-bm="${m}" role="button"><i style="height:${Math.max(3,Math.round(Math.abs(v)/mx*70))}px;background:${v>=0?'#43a047':'#e57373'}"></i><small>${v>=0?'+':'−'}${money(Math.abs(v))}</small><b>${n}</b></div>`).join('')}</div>`:''}
 <h3>${k===k0?'Ce mois-ci':'Le mois de'} (${MOIS[k%12]}${k===k0?'':' '+(2027+Math.floor(k/12))})</h3><p><small>Touche une barre du graphique pour voir le détail d’un autre mois.</small></p><div class="cols2"><div><h4>${fi('pieces')} L’argent qui rentre</h4>${bars(inn,'#43a047')||'<small>Rien pour l’instant.</small>'}</div><div><h4>${fi('attention')} L’argent qui sort</h4>${bars(out,'#e57373')||'<small>Rien pour l’instant.</small>'}</div></div>
 <div class="cols2"><div class="box"><h4>Ce que la ferme coûte chaque mois, toute seule</h4>${fixed.map(x=>`<div class="ln"><span>${x[0]}</span><b class="ko">−${money(x[1])}</b></div>`).join('')}<div class="ln t"><span>Total</span><b class="ko">−${money(fixT)} L$</b></div></div>
 <div class="box"><h4>Ce qui rapporte tout seul chaque mois</h4>${auto.map(x=>`<div class="ln"><span>${x[0]}</span><b class="ok">+${money(x[1])}</b></div>`).join('')||'<small>Rien : pas encore de vaches ni de poules.</small>'}<div class="ln t"><span>Total</span><b class="ok">+${money(autoT)} L$</b></div></div></div>
 ${prev&&Object.keys(prev).length?`<p class="hint">Le mois dernier : ${net(k-1)>=0?'gagné':'perdu'} <b>${money(Math.abs(net(k-1)))} L$</b>. Chiffre d’affaires de ${year()} : <b>${money(S.stat.ca[year()]||0)} L$</b>.</p>`:''}`;}
// vendre des bêtes : un seul réglage (− nombre +) au lieu d'un bouton par lot
function sellCtl(k){const A=S.an[k];const tot=A.l.reduce((a,l)=>a+l.n,0);if(!tot)return'';const rd=SP[k].ready;const ready=rd?A.l.filter(l=>l.a>=rd).reduce((a,l)=>a+l.n,0):0;
 if(!S.sellQ)S.sellQ={};let q=S.sellQ[k];if(!q||q>tot)q=S.sellQ[k]=Math.max(1,ready||Math.min(tot,SP[k].lot||1));
 const st=k==='poule'?100:k==='porc'?10:1;
 return`<div class="sellc">${ready?`<button class="btn s v" data-sq="${k}" data-q="${ready}">💰 Vendre les ${fmt(ready)} prêts (${money(sellPreview(k,ready))} L$)</button>`:''}<span class="stepq"><button class="btn s g" data-qm="${k}" data-d="${-st}">−</button><b>${fmt(q)}</b><button class="btn s g" data-qm="${k}" data-d="${st}">+</button><button class="btn s g" data-qm="${k}" data-d="all">tout</button></span><button class="btn s r" data-sq="${k}" data-q="${q}">Vendre ${fmt(q)}${k==='poule'?' (les plus vieilles)':' (les plus grands)'} · ${money(sellPreview(k,q))} L$</button></div>`;}
// ---------- bêtes
function pastCap(){const m=month(),L=pastList();if(!grazeSeason())return{L,ha:0,cows:0};const ha=L.reduce((a,id)=>a+PRC(id).ha*SOILS[PRC(id).soil].k,0);const herb=L.reduce((a,id)=>a+Math.max(0,S.P[id].herb-0.3)*PRC(id).ha,0);
 return{L,ha,herb,cows:Math.floor((GRASS[m]*ha*1000/30)/(18*0.92))};}
// réserves : combien de jours on tient avec ce qu'on a
function feedPlan(){const st=S.stock,A=S.an,V=A.vache;const nc=V.c.length,nh=V.hf.length,nb=nAn('bbb'),np=nAn('porc'),nq=nAn('poule'),ns=A.brebis.n+A.brebis.ag.reduce((a,l)=>a+l.n,0)*0.4;
 const grazable=nc*18+nh*7+ns*2,need=grazable+nb*9;
 let grass=0;const pc=pastCap();if(pc.L.length&&grazeSeason()){const grow=GRASS[month()]*pc.ha*1000/30;const standing=(pc.herb||0)*1000/30;grass=Math.min(grazable*0.92,grow+standing);}
 const fromStock=Math.max(0,need-grass);const dm=st.ensil*330+st.foin*850+st.paille*440;
 const alim=nc*3+nb*2+np*2.5+nq*0.12;const litter=nb*5;
 const lis=(nc+nh*0.5)*0.05+np*0.005;const fum=nb*0.01+ns*0.002;
 const winterDM=need*150/1000;
 return{need,grass,fromStock,dm,alim,litter,lis,fum,winterDM,
  fDays:fromStock>0?dm/fromStock:Infinity,aDays:alim>0?st.aliment*1000/alim:Infinity,pDays:litter>0?st.paille*1000/litter:Infinity,
  lDays:lis>0?Math.max(0,cap('fosse')-st.lisier)/lis:Infinity,muDays:fum>0?Math.max(0,cap('fumiere')-st.fumier)/fum:Infinity};}
const dTxt=d=>!isFinite(d)?'rien ne s’en va':d<1?'<b class="ko">plus rien !</b>':d>=365?'plus d’un an':`${fmt(Math.floor(d))} jours`;
const dCol=d=>!isFinite(d)||d>=60?'#43a047':d>=20?'#ffb300':'#e53935';
function resRow(ic,name,stock,eat,d,note){return`<div class="resr"><img src="img/${ic}.webp" alt=""><div><b>${name}</b><small>${stock}${eat?' · '+eat:''}</small>${note?`<small class="nt">${note}</small>`:''}</div><div class="rd"><i class="wb"><i style="width:${Math.round(Math.min(1,(isFinite(d)?d:120)/120)*100)}%;background:${dCol(d)}"></i></i><span>${dTxt(d)}</span></div></div>`;}
function reservesHtml(){const f=feedPlan(),st=S.stock;const kg=v=>v>=1000?(Math.round(v/100)/10).toLocaleString('fr-FR')+' t':fmt(v)+' kg';
 const winterNeedFoin=f.winterDM/0.85,have=f.dm/850;const miss=Math.max(0,winterNeedFoin-have);
 let h=`<h3>${fi('foin')} Réserves : combien de temps je tiens ?</h3><div class="res">`+
  resRow('i/ensil','Herbe, foin, ensilage',`${fmt(st.ensil)} t d’ensilage · ${fmt(st.foin)} t de foin · ${fmt(st.paille)} t de paille`,f.need?`les bêtes mangent ${kg(f.fromStock)} par jour${f.grass>0?` (+ ${kg(f.grass)} d’herbe à la pâture)`:''}`:'',f.fDays,f.grass>0?'Tant qu’il y a de l’herbe à la pâture. En hiver, les réserves partent bien plus vite : regarde plus bas.':S.autoFo!==false&&f.fDays<3&&f.need?'Le foin s’achète tout seul quand il n’y a plus rien.':'')+
  resRow('i/aliment','Aliment',`${(Math.round(st.aliment*10)/10).toLocaleString('fr-FR')} t`,f.alim?`${kg(f.alim)} par jour`:'',f.aDays,S.autoAl&&f.aDays<3&&f.alim?'L’aliment s’achète tout seul.':'')+
  (f.litter?resRow('i/paille','Paille pour la litière',`${fmt(st.paille)} t`,`${kg(f.litter)} par jour`,f.pDays,''):'')+
  resRow('b/fosse','Fosse à lisier : place qui reste',`${fmt(st.lisier)} / ${fmt(cap('fosse'))} m³`,f.lis?`+ ${(Math.round(f.lis*10)/10).toLocaleString('fr-FR')} m³ par jour`:'',f.lDays,f.lDays<20?'Bientôt pleine : épands le lisier !':'')+
  resRow('b/fumiere','Fumière : place qui reste',`${fmt(st.fumier)} / ${fmt(cap('fumiere'))} t`,'',f.muDays,'')+'</div>';
 if(f.need)h+=`<p class="hint">${fi('calendrier')} <b>Pour passer l’hiver</b> (novembre à mars, environ 150 jours sans herbe), tes bêtes auront besoin d’environ <b>${fmt(winterNeedFoin)} t de foin</b> (ou ${fmt(f.winterDM/0.33)} t d’ensilage). ${miss>1?`Tu en as l’équivalent de ${fmt(have)} t : il en manque environ <b class="ko">${fmt(miss)} t</b>. Fauche tes prairies en mai-juin, ou fais du maïs ensilage !`:'<b class="ok">Tu as assez de réserves !</b>'}</p>`;
 return h;}
function forageInfo(){const st=S.stock,V=S.an.vache;const need=V.c.length*18+V.hf.length*7+nAn('bbb')*9+S.an.brebis.n*2;
 const have=st.ensil*330+st.foin*850+st.paille*440;const pc=pastCap();const past=pc.L.length&&grazeSeason();
 return{need,have,days:need?have/need/(past?0.25:1):999,past,pc,eq:V.c.length+V.hf.length*0.4+nAn('bbb')*0.5+S.an.brebis.n*0.12};}
function cowMoney(){const V=S.an.vache;const milk=V.c.reduce((s,ph)=>s+LACT[Math.floor(ph)%12],0)*Math.pow(Math.min(1,V.ms??1),1.3)*30*milkPrice();
 const kg=V.c.length*18+V.hf.length*7;const foinM=kg/0.85/1000*30*price('foin')*1.25,ensM=kg/0.33/1000*30*price('ensil')*1.1,alM=V.c.length*3/1000*30*price('aliment');
 return rowsT([['Le lait rapporte environ',`<span class="ok">+${money(milk)} L$ par mois</span>`],['Aliment',`<span class="ko">−${money(alM)} L$ par mois</span>`],['Herbe et foin','si tu achètes tout le foin : <span class="ko">−'+money(foinM)+'</span> · avec ton ensilage ou ta pâture : presque gratuit'],['Ce qu’il reste',`<b class="${milk-alM-foinM>0?'ok':'ko'}">environ ${money(milk-alM-foinM)} à ${money(milk-alM)} L$ par mois</b>`]])+`<p class="hint">Les vaches rapportent bien… à condition d’avoir à manger ! Le foin acheté coûte cher : récolte ta propre herbe (faucher, presser, ensilage) et mets-les en pâture de avril à octobre. Les génisses (${V.hf.length}) mangent sans donner de lait pendant 2 ans.</p>`;}
function feedBox(k){if(!['vache','bbb','brebis'].includes(k)||!nAn(k))return'';const f=forageInfo(),a=S.an[k];const ms=a.ms??1;
 const c=10*price('foin')*1.25;let t=`<h3>${fi('foin')} À manger</h3>`+rowsT([['Réserve d’herbe, foin, ensilage',dTxt(feedPlan().fDays)],['Pâture',f.past?f.pc.L.map(parName).join(', ')+` · ${fmtHa(f.pc.L.reduce((a,id)=>a+PRC(id).ha,0))}`:grazeSeason()?'non : choisis une prairie plus bas':'pas en hiver (avril à octobre)'],
  ...(f.past?[['L’herbe peut nourrir',`environ <b>${fmt(f.pc.cows)}</b> vaches ce mois-ci (tu en as l’équivalent de ${fmt(Math.round(f.eq))})`]]:[])]);
 if(f.past&&f.pc.cows<f.eq)t+=`<p class="kob">${fi('attention')} Tes prairies sont trop petites pour toutes tes bêtes ce mois-ci : il manque de l’herbe, alors on complète avec du foin. Ajoute une autre prairie à la pâture (tu peux en choisir plusieurs), ou garde moins de bêtes.</p>`;
 else if(!grazeSeason())t+=`<p class="hint">En hiver, l’herbe ne pousse pas : les bêtes mangent les réserves faites en été (foin, ensilage). Si tu n’en as pas, le foin s’achète tout seul… mais il coûte cher !</p>`;
 else if(f.past)t+=`<p class="okb">${fi('ok')} Il y a assez d’herbe : presque plus besoin de foin. Il en faut juste un peu (environ 10 %), comme pour de vraies vaches.</p>`;
 if(ms<0.85&&f.days>=3)t+=`<p class="okb">${fi('ok')} Il y a de nouveau à manger : ${k==='vache'?'le lait revient':'elles reprennent des forces'} dès demain.</p>`;
 else if(ms<0.85)t+=`<p class="kob">${fi('attention')} Elles n’ont pas assez à manger (${pct(Math.min(1,ms))}) : ${k==='vache'?'presque plus de lait, et ':''}elles vont tomber malades. Achète du foin, mets-les en pâture (avril à octobre) ou récolte de l’herbe et du maïs pour l’ensilage.</p>`;
 else if(f.days<20)t+=`<p class="kob">${fi('attention')} Les réserves seront bientôt vides : pense au foin ou à l’ensilage.</p>`;
 return t+`<div class="btns"><button class="btn s" id="bFoin" ${S.money>=c?'':'disabled'}>${fi('foin')} Acheter 10 t de foin (${money(c)} L$)</button></div>`;}
const ADESC={vache:'Une vache donne du lait tous les jours. Elle mange de l’ensilage, du foin et un peu d’aliment. Chaque année elle a un veau, et elle se repose deux mois avant (elle est « tarie »).',bbb:'La Blanc-Bleu Belge est une vache très musclée, élevée pour sa viande. On achète un jeune veau et on le revend quand il est grand.',porc:'Les cochons mangent de l’aliment (fait avec ton orge et ton blé). En 4 mois, un porcelet devient un gros cochon prêt à vendre.',poule:'Les poules pondent presque un œuf par jour. Les œufs sont vendus tous les jours.',brebis:'Les brebis broutent l’herbe des prairies. Au printemps naissent les agneaux, et en mai on tond la laine.'};
function openAnimals(focus){if(typeof focus!=='string'||!SP[focus])focus=null;const A=S.an;const V=A.vache;let h=`<h2>${fi('animaux')} Animaux</h2>`;const D={};
 const card=(k,body,btns)=>{D[k]=[body,btns];return'';};
 const rd=RD();const milkDay=V.c.reduce((s,ph)=>s+LACT[Math.floor(ph)%12],0)*Math.pow(Math.min(1,V.ms??1),1.3);
 const tarie=V.c.filter(p=>p>=10).length;
 h+=''+card('vache',`<small>${tarie} taries (avant le vêlage) · ${V.hf.length} génisses (deviennent vaches à 2 ans) · environ ${fmt(milkDay)} L de lait par jour · ${fmt(milkDay*30)} L par mois · prix ${String(Math.round(milkPrice()*100)/100).replace('.',',')} L$/L</small>`,
  `<button class="btn s" data-buy="vache" data-n="1">+1 vache ${money(SP.vache.buy)}</button><button class="btn s" data-buy="vache" data-n="5">+5</button>${nCows()?`<button class="btn s r" data-sc="1">Vendre la plus vieille (${money(1100*S.pr.viande)})</button>`:''}`)+
 card('bbb',`<small>${A.bbb.l.map(l=>`${l.n} de ${Math.floor(l.a)} mois`).join(' · ')||'Aucune bête'}</small>`,`<button class="btn s" data-buy="bbb" data-n="1">+1 veau ${money(SP.bbb.buy)}</button><button class="btn s" data-buy="bbb" data-n="5">+5</button>${sellCtl('bbb')}`)+
 card('porc',`<small>${A.porc.l.map(l=>`${l.n} de ${(Math.round(l.a*10)/10).toLocaleString('fr-FR')} mois`).join(' · ')||'Aucun cochon'}</small>`,`<button class="btn s" data-buy="porc" data-n="1">+10 porcelets ${money(SP.porc.buy*10)}</button>${sellCtl('porc')}`)+
 card('poule',`<small>${fmt(S.eggs||0)} œufs par jour de jeu · vendus chaque jour (${String(Math.round(eggPrice()*100)/100).replace('.',',')} L$, 0,25 au magasin)</small>`,`<button class="btn s" data-buy="poule" data-n="1">+100 poules ${money(600)}</button>${sellCtl('poule')}`)+
 card('brebis',`<small>${A.brebis.ag.map(l=>`${l.n} agneaux de ${Math.floor(l.a)} mois`).join(' · ')||''} ${S.stock.laine?'· '+fmt(S.stock.laine)+' kg de laine':''}</small>`,`<button class="btn s" data-buy="brebis" data-n="1">+5 brebis ${money(1000)}</button>${A.brebis.ag.some(l=>l.a>=4)?`<button class="btn s v" id="sLamb">Vendre les agneaux de 4 mois</button>`:''}`)+'';

 const sick=k=>nAn(k)&&A[k].h<60;
 if(focus){const k=focus,sp=SP[k],a=A[k],n=nAn(k),c=capSp(k),built=S.bld[sp.b];const yg={vache:'veau',bbb:'veauB',porc:'porcelet',brebis:'agneau',poule:'coq'}[k];
  const body=`<p>${sp.d}.</p>${ADESC[k]?`<p>${ADESC[k]}</p>`:''}`+(built?`${rowsT([['Dans la ferme',fmt(n)+' / '+fmt(c)+' places'],...(n?[['Santé',wbar(a.h/100,true)+' '+Math.round(a.h)+' %'],['Nourriture',wbar(a.ms??1,true)+' '+pct(Math.min(1,a.ms??1))]]:[])])}<div class="small">${D[k][0]}</div>${feedBox(k)}${k==='vache'?'<h3>'+fi('pieces')+' Combien elles rapportent</h3>'+cowMoney():''}${sick(k)?'<p class="kob">'+fi('malade')+' Tes bêtes sont malades : appelle la vétérinaire !</p>':''}`:`<p class="kob">⚠️ Il faut d’abord construire : ${BLD[sp.b].n}.</p>`);
  openPanel(fiche(`<img class="pic" src="img/ag/${k}.webp" alt=""><img class="pic2" src="img/ag/${yg}.webp" alt="">`,sp.n,'',body,built?`${D[k][1]}${n&&a.h<90?`<button class="btn s g" data-vet="${k}">${fi('veto')} Vétérinaire ${money(150+n*8)}</button>`:''}`:`<button class="btn" id="goB">Voir les bâtiments</button>`,1));zoomable();addNav(Object.keys(SP),k,openAnimals);
  $('#back').onclick=()=>openAnimals();const bf=$('#bFoin');if(bf)bf.onclick=()=>{const c=10*price('foin')*1.25;if(S.money<c){toast('Pas assez de L$');return;}pay('Fourrage',c);S.stock.foin+=10;toast('Foin livré !');openAnimals(k);hud();};const gb=$('#goB');if(gb)gb.onclick=()=>openBld(sp.b);}
 else{h+='<div class="cards2">'+Object.keys(SP).map(k=>{const sp=SP[k],n=nAn(k),built=S.bld[sp.b];return`<button class="mc" data-an="${k}"><img class="pic" src="img/a/${k}.webp" alt=""><b>${sp.n}</b><small>${built?fmt(n)+' / '+fmt(capSp(k)):'🔒 '+BLD[sp.b].n+' à construire'}</small>${built&&n?`<i class="wb"><i style="width:${Math.round(A[k].h)}%;background:${A[k].h>70?'#43a047':A[k].h>40?'#ffb300':'#e53935'}"></i></i>`:''}${sick(k)?'<span class="tag r">malades</span>':''}</button>`;}).join('')+'</div>';
 const pre=[...ownIt()].filter(id=>S.P[id].kind==='pre');
 h+=`<h3>🌱 Pâture (avril à octobre)</h3><div class="btns">${pre.map(id=>`<button class="btn s ${pastList().includes(id)?'v':'g'}" data-pa="${id}">${pastList().includes(id)?'✅ ':''}${parName(id)} · ${fmtHa(PRC(id).ha)}</button>`).join('')||'<small>Tu n’as pas de prairie.</small>'}<button class="btn s ${!pastList().length?'v':'g'}" data-pa="0">À l’étable</button></div><p><small>Tu peux choisir plusieurs prairies : les bêtes passent de l’une à l’autre. Il faut environ ½ hectare de prairie par vache.</small></p>`;
 h+=reservesHtml();
 h+=`<div class="btns"><button class="btn s ${S.autoAl?'v':'g'}" id="aAl">${S.autoAl?'✅':'⬜'} Acheter l’aliment tout seul quand il n’y en a plus</button><button class="btn s ${S.autoFo!==false?'v':'g'}" id="aFo">${S.autoFo!==false?'✅':'⬜'} Acheter du foin tout seul quand il n’y a plus rien à manger</button></div>`;
 openPanel(h);on('[data-an]',d=>openAnimals(d.an));}
 on('[data-buy]',d=>{const e=buyAn(d.buy,+d.n);if(e)toast(e);else toast(SP[d.buy].e+' Bienvenue !');openAnimals(focus);hud();});
 on('[data-sc]',()=>{const v=sellCows(1);toast('Vendue '+money(v)+' L$');openAnimals(focus);hud();});
 on('[data-sq]',d=>{const v=sellN(d.sq,+d.q);S.sellQ[d.sq]=0;toast('Vendu '+money(v)+' L$');openAnimals(focus);hud();});
 on('[data-qm]',d=>{const k=d.qm;const tot=S.an[k].l.reduce((a,l)=>a+l.n,0);S.sellQ[k]=d.d==='all'?tot:Math.max(1,Math.min(tot,(S.sellQ[k]||1)+(+d.d)));openAnimals(focus);});
 on('[data-vet]',d=>{if(vet(d.vet))toast('🩺 Les bêtes sont soignées !');else toast('Pas assez de L$');openAnimals(focus);hud();});
 on('[data-pa]',d=>{const L=pastList();const id=+d.pa;if(!id)L.length=0;else{const i=L.indexOf(id);if(i>=0)L.splice(i,1);else L.push(id);}pastList();openAnimals(focus);});
 const sl=$('#sLamb');if(sl)sl.onclick=()=>{const v=sellLambs();toast('Vendu '+money(v)+' L$');openAnimals(focus);};
 const aa=$('#aAl');if(aa)aa.onclick=()=>{S.autoAl=!S.autoAl;openAnimals(focus);};const af=$('#aFo');if(af)af.onclick=()=>{S.autoFo=S.autoFo===false;openAnimals(focus);};}
// ---------- bâtiments
function slurryBox(){const v=S.stock.lisier,c=cap('fosse'),g=Math.min(v,150);
 return`<h3>${fi('pulveJet')} Que faire du lisier ?</h3>${gauge('Dans la fosse',v,c,'','m³')}<ul class="tips"><li><b>L’épandre sur tes champs</b> (gratuit, c’est un très bon engrais) : 30 m³ par hectare. Avec la tonne à lisier, ou l’entrepreneur. On peut en mettre avant de semer, au printemps sur les cultures qui poussent (sauf le blé et l’orge déjà grands), et sur les prairies <b>après chaque fauche</b>.</li><li><b>Agrandir la fosse</b> pour avoir plus de place.</li><li><b>Le faire emporter par un voisin</b> : il prend jusqu’à 150 m³, il faut payer le transport (4 L$ par m³).</li></ul>
 <button class="btn s ${v>c*0.7?'':'g'}" id="gSl" ${g>=1&&S.money>=g*4?'':'disabled'}>🚛 Le voisin emporte ${fmt(g)} m³ (${money(g*4)} L$)</button>`;}
const bImgK=(k,l)=>SPR[k+'-'+l]?k+'-'+l:k;
const bSrc=n=>'img/b/'+n+'.webp'+(SPR[n]?'?v='+SPR[n][0]+'x'+SPR[n][1]:'');
const BDESC={maison:'Ta maison : c’est ici que tu habites avec Papy Jules.',hangar:'Range tes machines à l’abri. Une machine qui reste dehors sous la pluie s’use 2 fois plus vite.',grange:'Garde la paille et le foin au sec pour l’hiver.',silo:'Garde le blé, l’orge, le colza et le maïs. Tu peux attendre que le prix monte pour vendre.',moulin:'Transforme ton orge, ton blé et ton maïs en aliment pour les bêtes : plus besoin de l’acheter.',atelier:'Avec un atelier, réparer tes machines coûte 2 fois moins cher qu’au garage.',
 etable:'La maison des vaches laitières. Plus elle est grande, plus tu peux avoir de vaches.',traite:'C’est ici qu’on trait les vaches, matin et soir. Le robot de traite trait tout seul et donne 10 % de lait en plus.',tank:'Une grande cuve qui garde le lait bien froid. Le camion de la laiterie passe chaque matin pour le vider.',melange:'Mélange l’ensilage, le foin et l’aliment pour faire une ration parfaite : 8 % de lait en plus.',couloir:'Un grand silo à plat où l’on tasse l’ensilage d’herbe et de maïs pour l’hiver.',fosse:'Récupère le lisier des étables. Quand elle est pleine, il faut l’épandre sur les champs.',fumiere:'Récupère le fumier (la paille sale). On l’épand ensuite sur les champs.',magasin:'Ton propre magasin : il vend tes œufs, ton lait, tes pommes de terre et tes légumes au meilleur prix.',etableV:'La maison des Blanc-Bleu Belge élevés pour la viande.',porcherie:'La maison des cochons.',poulailler:'La maison des poules pondeuses, avec un petit parc dehors.',bergerie:'La maison des brebis et des agneaux.'};
function openBld(focusK){
 const info=k=>{const b=BLD[k],l=S.bld[k]||0,nx=b.lv[l+1],lock=b.q&&S.q<b.q-1,nm=b.names?b.names[Math.max(0,l-1)]:b.n;return{b,l,nx,lock,nm};};
 const capTxt=(b,v)=>b.u?`${fmt(v)} ${b.u}`:'';
 if(focusK&&BLD[focusK]){const k=focusK,{b,l,nx,lock,nm}=info(k);
  const rows=b.lv.slice(1).map((v,i)=>[`<span class="lvi"><img src="${bSrc(bImgK(k,i+1))}" alt="">${i+1===l?'➡️ ':''}Niveau ${i+1}${b.names?' · '+b.names[i]:''}</span>`,`${b.u?capTxt(b,v[0])+' · ':''}${v[1]?money(v[1])+' L$':'gratuit'}${i+1<=l?' ✅':''}`]);
  openPanel(fiche(`<img class="pic" src="${bSrc(bImgK(k,Math.max(1,l)))}" alt="">${nx&&SPR[k+'-'+(l+1)]?`<span class="nextlv"><img src="${bSrc(k+'-'+(l+1))}" alt=""><small>Niveau ${l+1}</small></span>`:''}`,nm,`${l?'Niveau '+l+' '+'★'.repeat(l):'Pas encore construit'}${l&&b.u?' · capacité '+capTxt(b,b.lv[l][0]):''}`,`<p>${BDESC[k]||b.d||''}</p>${b.d&&BDESC[k]&&!BDESC[k].includes(b.d)?`<p><small>${b.d}</small></p>`:''}${rowsT(rows)}${lock?`<p class="kob">🔒 Débloqué avec la quête ${b.q}.</p>`:''}${k==='fosse'&&l?slurryBox():''}`,
   nx&&!lock?`<button class="btn" id="bld" ${S.money>=nx[1]?'':'disabled'}>${l?'Agrandir':'Construire'} ${money(nx[1])} L$</button>`:(nx?'':'<b class="ok">Niveau maximum ✨</b>'),1));zoomable();addNav(Object.keys(BLD),k,openBld);
  const gs=$('#gSl');if(gs)gs.onclick=()=>{const v=giveSlurry();if(v)toast('🚛 Le voisin a emporté '+fmt(v)+' m³ de lisier');else toast('Pas assez de L$');openBld(k);hud();};
  $('#back').onclick=()=>openBld();const bb=$('#bld');if(bb)bb.onclick=()=>{const e=build(k);if(e)toast(e);else{toast('🏗️ '+b.n+' : c’est construit !');if(k==='magasin')say(null,'L','Le magasin est ouvert ! Il vend chaque jour un peu d’œufs, de lait, de pommes de terre et de légumes au meilleur prix.');}openBld(k);hud();};return;}
 let h=`<h2>${fi('batiments')} Bâtiments de la ferme</h2><p>Touche un bâtiment pour voir à quoi il sert et l’agrandir.</p><div class="cards2">`;
 for(const k in BLD){const {b,l,nx,lock,nm}=info(k);
  h+=`<button class="mc${lock?' lock':''}${l?'':' off'}" data-bk="${k}"><img class="pic" src="${bSrc(bImgK(k,Math.max(1,l)))}" alt=""><b>${nm}</b><small>${l?'★'.repeat(l)+(l&&b.u?' · '+capTxt(b,b.lv[l][0]):''):'pas construit'}</small>${nx&&!lock?`<span class="pr${S.money>=nx[1]?'':' no'}">${l?'⬆️ ':''}${money(nx[1])} L$</span>`:lock?'<span class="pr no">🔒 quête '+b.q+'</span>':''}</button>`;}
 openPanel(h+'</div>');on('[data-bk]',d=>openBld(d.bk));}
// ---------- marché
const prTxt=pr=>pr<10?String(Math.round(pr*100)/100).replace('.',','):fmt(pr);
function gauge(lbl,v,mx,ic,u){const r=mx?Math.min(1,v/mx):0;return`<div class="gauge">${ic?fi(ic):''}<span>${lbl}</span><i><i style="width:${Math.round(r*100)}%;background:${r>0.9?'#e53935':r>0.7?'#ffb300':'#43a047'}"></i></i><b>${fmt(v)} / ${fmt(mx)} ${u||'t'}</b></div>`;}
function spark(key){const H=S.hist.filter(x=>x[key]);if(H.length<3)return'';const v=H.map(x=>x[key]),mn=Math.min(...v),mx=Math.max(...v)||1,w=160,h=34;
 const pts=v.map((y,i)=>`${Math.round(i/(v.length-1)*w)},${Math.round(h-2-(y-mn)/((mx-mn)||1)*(h-4))}`).join(' ');return`<svg class="spk" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" fill="none" stroke="#2f74cc" stroke-width="2.5" stroke-linejoin="round"/></svg>`;}
function openMarket(tab){let h=`<h2>${fi('marche')} Marché</h2><div class="tabs">${[['vente','Vendre'],['achat','Acheter'],['comptes','Mon argent']].map(([k,n])=>`<button data-t="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>`;
 if(tab==='vente'){h+=gauge('Silos à grain',GRAIN.reduce((s,g)=>s+S.stock[g],0),cap('silo'),'ble')+gauge('Grange (paille, foin)',S.stock.paille+S.stock.foin,cap('grange'),'paille')+`<p class="hint">Les prix changent chaque jour. Les céréales sont moins chères juste après la moisson et remontent en hiver : garde-les dans tes silos et vends quand la flèche est verte.</p>`;
  const ks=Object.keys(PROD).filter(k=>!PROD[k].buy&&!(PROD[k].leg&&S.q<6&&!S.stock[k])&&!(PROD[k].h0&&!((S.stock[k]||0)>0.05))).sort((x,y)=>((S.stock[y]||0)>0.05)-((S.stock[x]||0)>0.05));
  h+='<div class="cards2 prod">';
  for(const k of ks){const P=PROD[k];const st=S.stock[k]||0;const pr=sellP(k),tr=price(k)/P.p;const has=st>0.05;
   h+=`<div class="mc pc${has?'':' off'}"><img class="pic" src="img/i/${k}.webp" alt=""><b>${P.n}</b><div class="stk">${fmt(st)} <small>${P.u}</small></div>
    <div class="prc ${tr>1.04?'up':tr<0.96?'dn':''}">${prTxt(pr)} L$/${P.u} ${tr>1.04?'▲':tr<0.96?'▼':''}</div><small>${P.sv}</small>
    ${has?(canSell(k)?`<div class="btns c"><button class="btn s" data-s="${k}" data-f="1">Tout vendre ${money(st*pr)}</button><button class="btn s g" data-s="${k}" data-f="0.5">½</button></div>`:'<small class="kob">Fermé pour l’instant</small>'):''}</div>`;}
  h+=`<div class="mc pc"><img class="pic" src="img/i/laitb.webp" alt=""><b>Lait</b><div class="prc">${prTxt(milkPrice())} L$/L</div>${spark('lait')}<small>Le camion de la laiterie vide le tank chaque matin : rien à faire !</small></div>
   <div class="mc pc"><img class="pic" src="img/i/oeufs.webp" alt=""><b>Œufs</b><div class="prc">${prTxt(eggPrice())} L$</div><small>Vendus tout seuls chaque jour.</small></div></div>`;
  const sb=spark('ble');if(sb)h+=`<div class="chart"><b>${fi('ble')} Prix du blé ces derniers mois</b>${sb}</div>`;}
 if(tab==='achat'){const al=(Math.round(S.stock.aliment*10)/10).toLocaleString('fr-FR');
  h+=`<div class="cards2 prod">
  <div class="mc pc"><img class="pic" src="img/i/aliment.webp" alt=""><b>Aliment</b><div class="stk">${al} <small>t</small></div><div class="prc">${fmt(price('aliment'))} L$/t</div><small>Pour les cochons, les poules et un peu pour les vaches.</small><div class="btns c"><button class="btn s" data-al="5">5 t</button><button class="btn s" data-al="20">20 t</button></div></div>
  <div class="mc pc${S.bld.moulin?'':' off'}"><img class="pic" src="img/b/moulin.webp" alt=""><b>Moulin</b><div class="stk">${fmt(S.stock.orge+S.stock.ble+S.stock.mais)} <small>t de céréales</small></div><div class="prc">15 L$/t</div><small>${S.bld.moulin?'Transforme ton orge, ton blé ou ton maïs en aliment.':'Construis d’abord le moulin (Bâtiments).'}</small>${S.bld.moulin?'<div class="btns c"><button class="btn s" data-mi="5">5 t</button><button class="btn s" data-mi="20">20 t</button></div>':''}</div>
  <div class="mc pc"><img class="pic" src="img/i/foin.webp" alt=""><b>Foin</b><div class="stk">${fmt(S.stock.foin)} <small>t</small></div><div class="prc">${fmt(price('foin')*1.25)} L$/t</div><small>Acheté chez un voisin. Pour les vaches et les brebis.</small><div class="btns c"><button class="btn s" data-bf="foin">10 t · ${money(10*price('foin')*1.25)}</button></div></div>
  <div class="mc pc"><img class="pic" src="img/i/paille.webp" alt=""><b>Paille</b><div class="stk">${fmt(S.stock.paille)} <small>t</small></div><div class="prc">${fmt(price('paille')*1.25)} L$/t</div><small>Pour la litière des bêtes.</small><div class="btns c"><button class="btn s" data-bf="paille">10 t · ${money(10*price('paille')*1.25)}</button></div></div></div>
  <p class="hint">Les semences, l’engrais et les produits se paient quand tu lances le travail. Le gasoil coûte 1 L$ le litre.</p>`;}
 if(tab==='comptes')h+=bilanHtml(S.bilSel);
 openPanel(h);if(tab==='comptes'){on('[data-bm]',d=>{S.bilSel=+d.bm;const st=$('#pn').scrollTop;openMarket('comptes');$('#pn').scrollTop=st;});}else S.bilSel=null;on('[data-t]',d=>openMarket(d.t));
 on('[data-s]',d=>{const v=sell(d.s,S.stock[d.s]*+d.f);toast('💰 +'+money(v)+' L$');openMarket('vente');hud();});
 on('[data-al]',d=>{if(buyAliment(+d.al))toast('🥣 Aliment livré !');else toast('Pas assez de L$');openMarket('achat');hud();});
 on('[data-mi]',d=>{const g=millGrain(+d.mi);toast(g?`⚙️ ${fmt(g)} t d’aliment`:'Pas de céréales');openMarket('achat');hud();});
 on('[data-bf]',d=>{const c=10*price(d.bf)*1.25;if(S.money<c){toast('Pas assez de L$');return;}pay('Fourrage',c);S.stock[d.bf]+=10;toast('Livré !');openMarket('achat');hud();});}
// ---------- terres, notaire, banque
const cropIc=k=>(CROPS[k]&&CROPS[k].ic)||(k==='maisg'?'mais':k);
function fieldPic(id){const P=S.P[id];if(P.kind==='verger')return`<span class="fld" style="background-image:url(img/t/herbe-rase.webp)"><img src="img/r/${P.orch}-${orchState(P)}.webp" alt="" style="height:100%"></span>`;const t=P.kind==='pre'?'herbe-haute':P.crop?'seme':'laboure';const i=P.kind==='pre'?'herbe':P.crop?cropIc(P.crop):'';return`<span class="fld" style="background-image:url(img/t/${t}.webp)">${i?`<img src="img/i/${i}.webp" alt="">`:''}</span>`;}
function openLand(){let h=`<h2>${fi('terres')} Terres et banque</h2><div class="tot"><div class="in">${fi('terres')}<small>Tes terres</small><b>${fmtHa(ownHa())}</b></div><div class="in">${fi('machines')}<small>Champs</small><b>${[...ownIt()].length}</b></div><div class="${S.loans.length?'out':'in'}">${fi('banque')}<small>Dettes</small><b>${money(S.loans.reduce((x,l)=>x+l.left,0))} L$</b></div></div>`;
 if(S.sale&&!S.sale.done){const pc=PRC(S.sale.pid);const today=S.day>=S.sale.day;
  h+=`<div class="hero${today?' hot':''}"><img src="img/b/notaire.webp" alt=""><div><h3>${fi('enchere')} Vente publique chez le notaire</h3><b>${parName(S.sale.pid)} · ${fmtHa(pc.ha)} · ${SOILS[pc.soil].n.toLowerCase()} (${SOILS[pc.soil].d})</b>
   <p>À ${fmt(pc.dist*50)} m de ta ferme · prix de départ <b>${money(S.sale.start)} L$</b> · ${S.sale.bid.length} autres fermiers intéressés · + 12,5 % de frais.</p><p><b>${today?'C’est aujourd’hui !':'Dans '+(S.sale.day-S.day)+' jour(s)'}</b></p>
   <div class="btns"><button class="btn s g" data-v="${S.sale.pid}">${fi('voir')} Voir la terre</button>${today?'<button class="btn p" id="goAuc">Aller à la vente</button>':''}</div></div></div>`;}
 else h+=`<div class="hero"><img src="img/b/notaire.webp" alt=""><div><h3>${fi('enchere')} Vente publique</h3><p>Pas de vente pour le moment. Le notaire en annonce une tous les 2 ou 3 mois : Papy Jules te préviendra !</p></div></div>`;
 if(S.rent){const pc=PRC(S.rent.pid);h+=`<div class="hero"><img src="img/i/contrat.webp" alt=""><div><h3>Terre à louer</h3><b>${parName(S.rent.pid)} · ${fmtHa(pc.ha)}</b><p>${FARMERS[pc.owner]} la loue ${money(pc.ha*300)} L$ par an, pendant 9 ans. Offre valable jusqu’en ${MOIS[S.rent.until%12]}.</p><div class="btns"><button class="btn s g" data-v="${S.rent.pid}">${fi('voir')} Voir</button><button class="btn s v" id="rent">Louer</button></div></div></div>`;}
 h+=`<h3>${fi('terres')} Tes champs</h3><div class="cards2">`;
 for(const id of ownIt()){const P=S.P[id],pc=PRC(id);const busyJ=S.jobs.some(j=>j.pid===id);
  h+=`<button class="mc" data-v="${id}">${fieldPic(id)}<b>${parName(id)}</b><small>${fmtHa(pc.ha)}${P.own===2?' · loué':''}</small><small>${lookTxt(id)}</small>${busyJ?'<span class="tag">au travail</span>':''}</button>`;}
 h+='</div>';
 const lc=loanCap();h+=`<div class="hero"><img src="img/i/banque.webp" alt=""><div><h3>Banque</h3><p>Tu peux encore emprunter <b>${money(lc)} L$</b> (70 % de ce que vaut ta ferme, moins tes dettes). Taux 3,5 %, remboursé chaque mois pendant 10 ans.</p><div class="btns">${[25000,50000,100000,250000].map(a=>`<button class="btn s" data-l="${a}" ${a<=lc?'':'disabled'}>Emprunter ${money(a)}</button>`).join('')}</div></div></div>`;
 if(S.loans.length)h+='<div class="cards2">'+S.loans.map((l,k)=>`<div class="mc pc"><img class="pic" src="img/i/pieces.webp" alt=""><b>Prêt de ${money(l.amt)} L$</b><small>Reste ${money(l.left)} L$ · ${money(l.pay)} L$ par mois</small><i class="wb"><i style="width:${Math.round((1-l.left/l.amt)*100)}%;background:#43a047"></i></i><button class="btn s g" data-rp="${k}" ${S.money>=l.left?'':'disabled'}>Tout rembourser</button></div>`).join('')+'</div>';
 openPanel(h);
 on('[data-v]',d=>{const pc=PRC(+d.v);closePanel();focus(pc.cx,pc.cy);setTimeout(()=>{parcelBack=openLand;showParcel(+d.v);},50);});
 on('[data-l]',d=>{if(takeLoan(+d.l))toast('🏦 +'+money(+d.l)+' L$');openLand();hud();});
 on('[data-rp]',d=>{repay(S.loans[+d.rp]);openLand();hud();});
 const r=$('#rent');if(r)r.onclick=()=>{const id=S.rent.pid;rentAccept();say(null,'L',`${parName(id)} est loué : il est à toi pendant 9 ans !`);openLand();};
 const g=$('#goAuc');if(g)g.onclick=openAuction;}
let auc=null;
function openAuction(){const s=S.sale;if(!s||s.done)return;const pc=PRC(s.pid);if(auc){clearInterval(auc.t);}
 const step=Math.max(500,Math.round(s.start*0.03/500)*500);auc={cur:s.start,lead:null,idle:0,step,t:0,end:false};
 const maxPay=()=>S.money+loanCap();
 const render=()=>{const a=auc;if(!a)return;const nx=a.cur+a.step,me=a.lead==='moi',can=(!me&&nx*1.125<=maxPay());
  const ham=a.end?3:a.idle>=3?Math.min(3,a.idle-2):0;
  const who=a.lead==='moi'?`<span class="av">${avImg(PROF.av,44)}</span><b>C’est toi qui as la meilleure offre !</b>`:a.lead?`<img src="img/i/voisin.webp" alt=""><b>${a.lead} a la meilleure offre</b>`:'<b>Qui commence ?</b>';
  $('#pn').innerHTML=`<div class="phead">${fieldPic(s.pid)}<div><h2>${fi('enchere')} Vente publique : ${parName(s.pid)}</h2><small>${fmtHa(pc.ha)} · ${S.P[s.pid].kind==='pre'?'prairie':'champ'} · ${SOILS[pc.soil].n.toLowerCase()} (${SOILS[pc.soil].d}) · à ${fmt(pc.dist*50)} m de ta ferme</small></div></div>
  <div class="aucw"><img class="not" src="img/b/notaire.webp" alt=""><div class="board${a.end?' end':''}"><small>${a.end?'Prix final':'Prix actuel'}</small><div class="pr">${money(a.cur)} L$</div><div class="who">${who}</div>
   <div class="ham">${[1,2,3].map(i=>`<span class="${ham>=i?'on':''}">${['Une fois','Deux fois','Trois fois'][i-1]}</span>`).join('')}</div>
   ${a.end?`<div class="res ${me?'ok':''}">${me?'🔨 Adjugé ! La terre est à toi !':a.lead?'🔨 Adjugé à '+a.lead:'Personne n’a acheté.'}</div>`:''}</div></div>
  <div class="bidders">${s.bid.map(b=>`<span class="${a.lead===b.n?'lead':b.max<a.cur+a.step?'out':''}"><img src="img/i/voisin.webp" alt="">${b.n}</span>`).join('')}<span class="${me?'lead':''}"><span class="av">${avImg(PROF.av,24)}</span>Toi</span></div>
  <div class="btns" style="justify-content:center">${a.end?'<button class="btn" id="aOk">Fermer</button>':`${me?'<p class="hint">Attends : si personne ne surenchérit, la terre est à toi.</p>':`<button class="btn p big" id="aBid" ${can?'':'disabled'}>🙋 Enchérir : ${money(nx)} L$</button><button class="btn r" id="aQuit">J’arrête et je pars</button>`}`}</div>
  <p class="hint" style="text-align:center">Le notaire ajoute 12,5 % de frais. Tu peux aller jusqu’à <b>${money(maxPay()/1.125)} L$</b> (ton argent + ce que la banque peut te prêter).</p></div>`;
  const b=$('#aBid');if(b)b.onclick=()=>{a.cur=nx;a.lead='moi';a.idle=0;render();};
  const q=$('#aQuit');if(q)q.onclick=()=>{const o=s.bid.filter(x=>x.max>=a.cur+(a.lead?a.step:0)).sort((x,y)=>y.max-x.max);
   if(o.length){const w=o[0],sec=o[1]?o[1].max:a.cur;a.lead=w.n;a.cur=Math.max(a.cur,Math.min(w.max,sec+a.step));}
   a.end=true;endAuction(a);auc=null;closePanel();say(null,'L',a.lead?`Tu as quitté la vente. ${a.lead} a acheté ${parName(s.pid)} pour ${money(a.cur)} L$.`:`Tu as quitté la vente : personne n’a acheté ${parName(s.pid)}.`);};
  const o=$('#aOk');if(o)o.onclick=closePanel;};
 $('#pn').innerHTML='';$('#ov').hidden=false;render();
 auc.t=setInterval(()=>{const a=auc;if(!a||a.end)return;
  const others=s.bid.filter(b=>b.n!==a.lead&&b.max>=a.cur+a.step);
  if(others.length&&Math.random()<(a.lead?0.55:0.8)){const b=others[Math.floor(Math.random()*others.length)];a.cur+=a.step;a.lead=b.n;a.idle=0;}
  else a.idle++;
  if(a.idle>=6||(a.quit&&a.lead!=='moi'&&!others.length&&a.idle>=4)){a.end=true;endAuction(a);}
  render();},1100);}
function endAuction(a){const s=S.sale;s.done=1;clearInterval(a.t);const id=s.pid;
 if(a.lead==='moi'){const tot=Math.round(a.cur*1.125);if(S.money<tot){const need=Math.ceil((tot-S.money)/1000)*1000;takeLoan(Math.min(need,loanCap()));}
  pay('Terres',tot);const P=S.P[id];P.own=1;Object.assign(P,{crop:null,st:'chaume',straw:0,weed:0.3,fo:0,az:0,herb:1.5,cut:0});S.stat.bought++;
  say(null,'E',`Bravo ! ${parName(id)} est à toi (${money(tot)} L$ avec les frais). Va voir ce que tu peux y faire.`);}
 else if(a.lead){const k=FARMERS.indexOf(a.lead);if(k>=0)PRC(id).owner=k;}
 S.sale=null;S.lastSale=S.mAbs;save(true);hud();side();}
// ---------- météo, objectifs, aide, menu
function openWx(){openPanel(`<h2>🌦️ Météo des prochains jours</h2><div class="meteo">${S.wx.map((w,k)=>`<div><b>${fi(w.w,'fi wx')}</b>${k===0?'Aujourd’hui':k===1?'Demain':'Dans '+k+' jours'}<br><small>${WX[w.w][1]}</small></div>`).join('')}</div>
 <p>🌧️ Sous la pluie, on ne moissonne pas (le grain est trop humide) et on ne fait pas de foin. 🥶 Quand il gèle, on ne travaille pas la terre. ${DIFF[S.diff].tasse?'Avec un gros tracteur sans pneus jumelés, rouler sur un champ mouillé tasse le sol (−5 %).':''}</p>
 ${month()>=3&&month()<=5?`<p>☀️ Au printemps, trop de jours sans pluie de suite font baisser les rendements (en ce moment : ${pct(S.wk)} du rendement normal).</p>`:''}`);}
function openObj(){const q=QUESTS[S.q];let h=`<h2>${ic('objectif')} Objectifs</h2>`;
 if(q){const[p,t]=q.ok();h+=`<div class="it" style="background:#fff7d6"><span class="e">${q.e}</span><span class="t"><b>Quête ${S.q+1} : ${q.n}</b><small>${q.d}</small><div class="obj"><span>${t}</span><span class="bar2"><i style="width:${Math.round(clamp(p,0,1)*100)}%"></i></span></div><small>Récompense : ${q.rw?money(q.rw)+' L$':''}${q.gift?q.gift:''}</small></span></div>`;}
 else h+='<p class="ok">🏆 Toutes les quêtes sont réussies ! Tu es un vrai grand fermier.</p>';
 h+='<h3>Toutes les quêtes</h3><div class="list">'+QUESTS.map((x,k)=>`<div class="it${k>S.q?' lock':''}"><span class="e">${k<S.q?'✅':x.e}</span><span class="t"><b>${x.n}</b><small>${x.d}</small></span></div>`).join('')+'</div>';
 h+=`<p>${['Papy Jules ne donne plus de conseils : c’est toi le chef !','Papy Jules ne prévient plus que des gros oublis.','Papy Jules te propose chaque étape.'][helpLevel()]} Toutes les infos restent dans 📖 Aide.</p>`;openPanel(h);}
function openWin(q){const nx=QUESTS[S.q];openPanel(`<img src="img/papy-content.webp" alt="" style="float:right;height:150px;margin:28px 0 0 8px"><h2>${ic('trophee')} Quête réussie : ${q.e} ${q.n} !</h2><p style="font-size:18px">Récompense : <b>${q.rw?money(q.rw)+' L$':''}${q.gift||''}</b></p>${S.q===3?'<p>À partir de maintenant, Papy Jules te laisse faire : il ne prévient plus que des oublis importants.</p>':''}${S.q===6?'<p>Papy Jules ne donne plus de conseils : tu sais tout faire ! Toutes les infos sont dans 📖 Aide.</p>':''}${nx?`<p>Quête suivante : <b>${nx.e} ${nx.n}</b> — ${nx.d}</p>`:''}<div class="btns"><button class="btn" id="wOk">Continuer</button></div>`);$('#wOk').onclick=closePanel;hud();}
function openHelp(tab){const T=[['cal','📅 Calendrier'],['iti','🌾 Les travaux'],['bet','🐄 Les bêtes'],['mac','🚜 Machines'],['ter','🗺️ Terres et argent'],['ast','✨ Astuces']];
 let h=`<h2>📖 Aide</h2><div class="tabs">${T.map(([k,n])=>`<button data-t="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div><div class="help">`;
 if(tab==='cal')h+=`<table class="t"><tr><th>Culture</th><th>Semis</th><th>Récolte</th><th>Rendement</th><th>Semer avec</th><th>Récolter avec</th></tr>${Object.keys(CROPS).map(k=>{const c=CROPS[k];return`<tr><td>${c.e} ${c.n}${c.leg&&S.q<6?' 🔒':''}</td><td>${c.sow.map(m=>MOISC[m]).join(', ')}</td><td>${c.grass?'—':MOISC[Math.round(c.sow[0]+c.m)%12]}</td><td>${c.y?c.y+' t/ha'+(c.st?' + '+c.st+' t de paille':''):'—'}</td><td>${TYN[c.sem]}</td><td>${c.rec?TYN[c.rec]+(c.coupe?' + coupe à maïs':''):'—'}</td></tr>`;}).join('')}</table><p>Le mois de semis compte : un mois avant ou après, c’est encore possible mais −15 %. Hors saison, on ne peut pas semer.</p>`;
 if(tab==='iti')h+=`<p><b>Un champ, dans l’ordre :</b></p><ol><li>⛏️ <b>Labourer</b> (charrue) ou 🔱 <b>déchaumer</b> (plus rapide, mais garde la moitié des mauvaises herbes).</li><li>💩 <b>Fumure de fond</b> : lisier ou fumier de tes bêtes (gratuit !) ou 🧂 engrais acheté. Sans : −15 %.</li><li>〰️ <b>Herser</b> pour avoir une terre fine.</li><li>🌱 <b>Semer</b> à la bonne saison.</li><li>🛢️ <b>Rouler</b> juste après le semis (+3 %, facultatif).</li><li>💦 <b>Désherber</b> quand il y a des mauvaises herbes (jusqu’à −25 %).</li><li>🧂 <b>Azote</b> au printemps (février à juin) : engrais, ou lisier sur le maïs et les betteraves. Sans : −20 %.</li><li>🌾 <b>Récolter</b> quand c’est mûr. Trop tard, on perd une partie de la récolte, puis tout.</li><li>🎞️ <b>Presser la paille</b> (blé, orge) : elle sert de litière et de nourriture.</li></ol>
  <p><b>🌳 Vergers :</b> sur un petit champ (5 ha au plus), plante des pommiers, poiriers ou cerisiers de novembre à mars. Rien la 1re année, 30 % la 2e, 70 % la 3e, puis tout. ✂️ Taille en hiver (+10 %, sinon −10 %), nourris au printemps, 🧺 cueille à la saison (cerises juin-juillet, poires août-septembre, pommes septembre-octobre) avec des saisonniers ou tes ouvriers. Entretien : ${ORCH_UP*12} L$ par ha et par an.</p>${DIFF[S.diff].bio?`<p><b>🌿 Bio et maladies (⭐⭐⭐⭐) :</b> en bio, la récolte se vend ${BIO_P} × plus cher mais il y en a environ ${Math.round((1-BIO_Y)*100)} % de moins ; pas d’engrais acheté, désherbage à la machine (moins efficace), plus de maladies. 🦠 Quand il fait humide au printemps et en été, un champ peut tomber malade : 🧴 traite vite avec le pulvérisateur, sinon la récolte baisse (jusqu’à −60 %).</p>`:''}
  <p><b>Rotation :</b> une céréale après une céréale : −10 %. Après betterave, colza ou pomme de terre : +8 %.</p><p><b>Prairie :</b> ✂️ faucher quand l’herbe est haute (mai à septembre), puis soit 🚛 ramasser tout de suite pour l’ensilage, soit 🌀 faner et attendre qu’elle sèche au soleil (environ 1 à 2 jours sans pluie) et 🎞️ presser le foin. On peut aussi y mettre les vaches à pâturer de avril à octobre.</p>`;
 if(tab==='bet')h+=`<table class="t"><tr><th>Bête</th><th>Mange par jour</th><th>Produit</th><th>Bâtiment</th></tr><tr><td>🐄 Vache laitière</td><td>18 kg de fourrage sec (herbe, ensilage, foin) + 3 kg d’aliment</td><td>~28 L de lait, un veau par an, 50 L de lisier</td><td>Étable + traite + tank</td></tr><tr><td>🐂 Blanc-Bleu</td><td>9 kg de fourrage + 2 kg d’aliment + 5 kg de paille (litière)</td><td>vendu vers 18 mois (~3 000 L$), fumier</td><td>Étable à viande</td></tr><tr><td>🐖 Cochon</td><td>2,5 kg d’aliment</td><td>vendu à 4 mois (115 kg), lisier</td><td>Porcherie</td></tr><tr><td>🐔 Poule</td><td>120 g d’aliment</td><td>0,9 œuf par jour</td><td>Poulailler</td></tr><tr><td>🐑 Brebis</td><td>2 kg de fourrage</td><td>1,6 agneau en mars, 4 kg de laine en mai</td><td>Bergerie</td></tr></table>
  <p><b>La vache :</b> après le vêlage, elle donne du lait pendant 10 mois (le plus au 2e mois), puis elle est tarie 2 mois avant le veau suivant. Une génisse sur deux reste à la ferme et devient vache à 2 ans.</p><p><b>Le lisier et le fumier</b> remplissent la fosse et la fumière : épands-les sur tes champs, ça remplace l’engrais. Une fosse qui déborde = amende.</p><p><b>Santé :</b> une bête qui mange mal ou qui est trop serrée tombe malade et donne moins. Appelle le vétérinaire.</p>`;
 if(tab==='mac')h+=`<p><b>Combien de temps ?</b> Surface par heure = largeur (m) × vitesse (km/h) ÷ 10 × 0,8. Une herse de 3 m à 8 km/h fait 1,9 ha par heure ; une de 6 m, presque 2 × plus.</p><p><b>Assez de chevaux ?</b> Chaque outil a besoin d’une puissance (ex. charrue 5 socs : 175 ch). Un tracteur moins puissant va plus lentement ; beaucoup trop faible, il ne peut pas tirer l’outil (sauf avec le relevage renforcé). Dans l’argile, la charrue demande 25 % de chevaux en plus.</p><p><b>Marques :</b> ${Object.values(BR).map(b=>`<b style="color:${b.c}">${b.n}</b> (${b.d})`).join(', ')}.</p><p><b>Usure :</b> les machines s’usent en travaillant${DIFF[S.diff].brk?' et peuvent tomber en panne au-delà de 80 %':''}. Répare-les (2 × moins cher avec un atelier). Une machine qui ne tient pas dans le hangar s’use dehors.</p><p><b>Récolte :</b> avec une remorque et un 2e tracteur libres, la récolte est ramenée à la ferme pendant que tu travailles ; sinon la machine fait des allers-retours.</p>`;
 if(tab==='ter')h+=`<p><b>Ventes publiques :</b> tous les 2 ou 3 mois, le notaire met une terre aux enchères. D’autres fermiers enchérissent aussi : décide jusqu’où tu montes. Le prix d’une terre dépend du sol (limon le plus cher, sable le moins cher), de la distance à la ferme, et une prairie vaut moins qu’un champ. Le notaire ajoute 12,5 % de frais (comme en Wallonie).</p><p><b>Location :</b> parfois, un fermier loue une terre (300 L$/ha par an, pendant 9 ans). Moins cher qu’acheter, mais elle n’est pas à toi.</p><p><b>Banque :</b> tu peux emprunter jusqu’à 70 % de ce que vaut ta ferme (terres, bâtiments, machines), moins tes dettes. Remboursé chaque mois sur 10 ans.</p><p><b>Chaque mois :</b> assurances et entretien (250 L$ + 6 L$/ha), locations, remboursements.</p>`;
 if(tab==='ast')h+=`<ul><li>👷 Pas la machine ? L’<b>entrepreneur</b> vient faire le travail (plus cher, mais pas besoin d’acheter une moissonneuse au début).</li><li>👨‍🌾 Tes <b>ouvriers</b> travaillent pendant que tu fais autre chose (18 L$ de l’heure).</li><li>🌙 La nuit, on ne travaille pas aux champs, sauf avec des <b>phares LED</b>. Touche 😴 pour passer la nuit.</li><li>🧺 Garde tes céréales dans les <b>silos</b> et vends-les en hiver, quand le prix monte.</li><li>🍬 Les betteraves ne se vendent qu’à la sucrerie, d’octobre à janvier.</li><li>🥣 Avec un <b>moulin</b>, ton orge devient de l’aliment pour les bêtes : moins cher que d’en acheter.</li><li>⏩ Le bouton ▶ change la vitesse : ×1, ×3, ×10, pause. Dans ☰ Menu, tu peux choisir combien de jours dure un mois.</li></ul>`;
 openPanel(h+'</div>');on('[data-t]',d=>openHelp(d.t));}
// changer de niveau en cours de partie : la ferme, l'argent et les bêtes sont gardés, seules les règles changent
const LVTXT={1:'Pas de pannes, pas de maladies des bêtes, météo douce, les bêtes ne meurent jamais, ouvrier gratuit.',2:'Les règles normales : pannes, maladies des bêtes, prix qui bougent.',3:'Plus de pannes, prix qui bougent plus, sécheresses, la terre se tasse sous les gros tracteurs.',4:'Comme ⭐⭐⭐, avec les maladies des cultures et la possibilité de faire du bio.'};
function openLevel(pick){const cur=S.diff;
 let h=`<h2>${fi('etoile')} Changer de niveau</h2><p class="hint">Ta ferme, ton argent, tes machines et tes bêtes sont gardés : seules les règles du jeu changent. Tu pourras rechanger quand tu veux.</p><div class="list">`;
 for(const d of[1,2,3,4]){const D=DIFF[d];h+=`<div class="it${d===cur?' bestc':''}"><span class="e" style="white-space:nowrap;display:flex;gap:1px;min-width:72px">${'<img src="img/i/etoile.webp" alt="" style="height:17px;width:auto">'.repeat(d)}</span><span class="t"><b>${D.n}${d===cur?' <span class="tagb">ton niveau</span>':''}</b><small>${D.age} · ${LVTXT[d]}</small></span>${d===cur?'':`<button class="btn s${d<cur?' g':''}" data-lv="${d}">${d>cur?'Plus dur':'Plus facile'}</button>`}</div>`;}
 h+=`</div><div class="btns fb"><button class="btn g" id="back">⬅️ Retour</button></div>`;
 if(pick){const D=DIFF[pick];const loseBio=DIFF[cur].bio&&!D.bio;
  h=`<h2>${fi('etoile')} Passer au niveau ${D.st} ${D.n} ?</h2><p>${LVTXT[pick]}</p>${loseBio?'<p class="kob">Les maladies des cultures s’arrêtent (les champs malades guérissent). Les cultures et vergers déjà en bio restent bio jusqu’à la récolte ou l’arrachage, mais tu ne pourras plus en semer de nouveaux.</p>':''}${D.bio&&!DIFF[cur].bio?'<p class="kob">🦠 Attention : à partir de maintenant, tes champs et vergers peuvent tomber malades quand il fait humide.</p>':''}<div class="btns"><button class="btn g" id="lN">Non</button><button class="btn" id="lY">Oui, changer</button></div>`;}
 openPanel(h);
 if(pick){$('#lN').onclick=()=>openLevel();$('#lY').onclick=()=>{const was=S.diff;S.diff=pick;
   if(!DIFF[pick].dis)for(const id of ownIt()){const P=S.P[id];P.dis=0;P.disAl=0;}if(!DIFF[pick].bio)S.bioSel=false;
   if(DIFF[pick].freeW)S.freeW=9999;else if(S.freeW>=9999)S.freeW=0;
   const profs=LS.get('lfarm-profiles',[]);const p=profs.find(x=>x.id===PID);if(p){p.diff=pick;LS.set('lfarm-profiles',profs);}if(PROF)PROF.diff=pick;
   save(true);hud();side();bar();toast(`${DIFF[pick].st} Tu joues maintenant au niveau ${DIFF[pick].n}`);openMenu();};return;}
 $('#back').onclick=openMenu;on('[data-lv]',d=>openLevel(+d.lv));}
function openMenu(){openPanel(`<h2>${fi('menu')} Menu</h2><div class="cards2 menuG">
 <button class="mc" id="mPl"><img class="pic" src="../city/img/ui/joueurs.webp" alt=""><b>Changer de joueur</b><small>Ta ferme est gardée</small></button>
 <button class="mc" id="mFs"><img class="pic" src="../city/img/ui/plein-ecran.webp" alt=""><b>Plein écran</b><small>Le jeu prend tout l’écran</small></button>
 <button class="mc" id="mRe"><img class="pic" src="img/i/refaire.webp" alt=""><b>Recommencer</b><small>Repartir de zéro</small></button></div>
 <h3>${fi('etoile')} Niveau : ${DIFF[S.diff].st} ${DIFF[S.diff].n}</h3><div class="btns"><button class="btn s g" id="mLv">Changer de niveau</button></div>
 <h3>${fi('calendrier')} Jours par mois</h3><div class="btns">${[1,2,3].map(d=>`<button class="btn s ${S.dpm===d?'':'g'}" data-dpm="${d}">${d} jour${d>1?'s':''}</button>`).join('')}</div><p><small>Plus de jours par mois = une année plus longue, et plus de temps pour faire les travaux.</small></p>
 ${DEV?'<div class="btns"><button class="btn p" id="dM">+100 000 L$</button><button class="btn p" id="dT">+1 mois</button></div>':''}<p class="ver"><small>Lilifarms · ${VERSION_TXT} · ${PROF.name} · ${DIFF[S.diff].st} ${DIFF[S.diff].n}</small></p>`);
 $('#mPl').onclick=()=>{save(true);showHome();};$('#mFs').onclick=()=>{try{document.documentElement.requestFullscreen();}catch(e){}closePanel();};
 on('[data-dpm]',d=>{S.dpm=+d.dpm;S.dim=Math.min(S.dim,S.dpm-1);openMenu();hud();});$('#mLv').onclick=()=>openLevel();
 $('#mRe').onclick=()=>{openPanel(`<h2>${fi('attention')} Recommencer ?</h2><p>Ta ferme sera effacée et tu repartiras de zéro. Tu es sûr ?</p><div class="btns"><button class="btn g" id="rN">Non, je garde ma ferme</button><button class="btn r" id="rY">Oui, recommencer</button></div>`);$('#rN').onclick=openMenu;$('#rY').onclick=()=>{closePanel();startFarm(true);};};
 if(DEV){$('#dM').onclick=()=>{S.money+=100000;hud();};$('#dT').onclick=()=>{for(let k=0;k<24*S.dpm;k++)hourTick();hud();bar();};}}
// ---------- entrées
const ptrs=new Map();let drag=null;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(!S)return;cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2){const p=[...ptrs.values()];drag={type:'pinch',d0:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),z0:cam.z,m:[(p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2],cx:cam.x,cy:cam.y};return;}
 drag={type:'pan',x0:e.clientX,y0:e.clientY,cx:cam.x,cy:cam.y,moved:0};});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId)||!drag)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(drag.type==='pinch'&&ptrs.size>=2){const p=[...ptrs.values()];const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);const nz=clamp(drag.z0*d/drag.d0,0.3,2.4);const m=[(p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2];cam.z=nz;cam.x=m[0]-(drag.m[0]-drag.cx)*nz/drag.z0;cam.y=m[1]-(drag.m[1]-drag.cy)*nz/drag.z0;}
 else if(drag.type==='pan'){cam.x=drag.cx+e.clientX-drag.x0;cam.y=drag.cy+e.clientY-drag.y0;drag.moved=Math.max(drag.moved,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0));}});
cv.addEventListener('pointerup',e=>{pnOpenedAt=performance.now();if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
 if(drag&&drag.type==='pan'&&ptrs.size===0&&drag.moved<8)tap(e.clientX,e.clientY);
 if(ptrs.size===0)drag=null;else if(drag&&drag.type==='pinch'){const p=[...ptrs.values()][0];drag={type:'pan',x0:p.x,y0:p.y,cx:cam.x,cy:cam.y,moved:99};}});
cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);drag=null;});
cv.addEventListener('wheel',e=>{e.preventDefault();const nz=clamp(cam.z*(e.deltaY<0?1.12:1/1.12),0.3,2.4);cam.x=e.clientX-(e.clientX-cam.x)*nz/cam.z;cam.y=e.clientY-(e.clientY-cam.y)*nz/cam.z;cam.z=nz;},{passive:false});
function tap(sx,sy){const[x,y]=s2t(sx,sy);if(!inb(x,y))return;const i=idx(x,y);
 // un bâtiment haut peut cacher la case : on regarde aussi un peu plus haut
 const id=M.par[i];if(id){parcelBack=null;showParcel(id);return;}
 for(const p of M.poi)if(x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h){({coop:()=>openMarket('vente'),marche:()=>openMarket('vente'),sucrerie:()=>openMarket('vente'),laiterie:()=>openMarket('vente'),notaire:openLand,conc:()=>openMach('conc'),abattoir:openAnimals}[p.k]||(()=>toast(p.e+' '+p.n)))();return;}
 if(M.ter[i]===4){const dx=x-YARD.x,dy=y-YARD.y;for(const k in BLD){const[a,b,w,d]=BLD[k].at;if(dx>=a&&dx<a+w&&dy>=b&&dy<b+d){if(k==='maison'){openMenu();return;}if(BLD[k].sp&&S.bld[k]){openAnimals(BLD[k].sp);return;}openBld(k);return;}}openBld();}}
// ---------- joueurs et sauvegarde
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function save(force){if(!S||!PID)return;const now=Date.now();if(!force&&now-lastSave<4000)return;lastSave=now;LS.set('lfarm-f-'+PID,S);}
function showHome(){if(S)save(true);S=null;closePanel();const profs=LS.get('lfarm-profiles',[]);const h=$('#home');h.hidden=false;
 h.innerHTML=`<div class="logo"><img src="img/logo.webp" alt="Lilifarms" style="width:min(420px,80vw);height:auto;filter:drop-shadow(0 4px 6px rgba(0,0,0,.25))"></div><img class="papyH" src="img/papy-content.webp" alt=""><h2>Qui joue ?</h2><div class="cards">${profs.map(p=>`<button class="card" data-p="${p.id}"><span class="edit"><img src="../city/img/ui/supprimer.webp" alt="" data-del="${p.id}" style="width:26px;height:26px"></span><div class="av">${avImg(p.av,64)}</div>${p.name}<small>${DIFF[p.diff].st} ${DIFF[p.diff].n}</small></button>`).join('')}
 <button class="card" id="newP"><div class="av">${ic('libre','')}</div>Nouveau joueur</button></div>`;
 h.querySelectorAll('[data-p]').forEach(b=>b.onclick=e=>{if(e.target.dataset.del){delProf(e.target.dataset.del);return;}PID=b.dataset.p;PROF=profs.find(p=>p.id===PID);LS.set('lfarm-last',PID);startFarm(false);});
 $('#newP').onclick=newProf;}
function delProf(id){const profs=LS.get('lfarm-profiles',[]);const p=profs.find(p=>p.id===id);
 openPanel(`<h2>Supprimer ${avImg(p.av,40)} ${p.name} ?</h2><p>Sa ferme sera effacée.</p><div class="btns"><button class="btn g" id="dN">Non, garder</button><button class="btn r" id="dY">Supprimer</button></div>`);$('#dN').onclick=closePanel;
 $('#dY').onclick=()=>{LS.set('lfarm-profiles',profs.filter(q=>q.id!==id));try{localStorage.removeItem('lfarm-f-'+id);}catch(e){}closePanel();showHome();};}
function newProf(){let av=AVID[0],diff=2;
 openPanel(`<h2>➕ Nouveau joueur</h2><input type="text" id="pName" maxlength="14" placeholder="Ton prénom"><h3>Ton avatar</h3><div class="avs">${AVID.map(a=>`<button data-a="${a}">${avImg(a,48)}</button>`).join('')}</div>
 <h3>Ton niveau (tu pourras le changer plus tard dans le Menu)</h3><div class="lv">${[1,2,3,4].map(d=>`<button data-d="${d}"><b style="font-size:18px">${DIFF[d].st}</b><br>${DIFF[d].n}<br><small>${DIFF[d].age} · ${money(DIFF[d].money)} L$ au départ${DIFF[d].d?'<br>'+DIFF[d].d:''}</small></button>`).join('')}</div><p><button class="btn" id="pOk">C’est parti !</button></p>`);
 const selx=()=>{$('#pn').querySelectorAll('[data-a]').forEach(b=>b.classList.toggle('on',b.dataset.a===av));$('#pn').querySelectorAll('[data-d]').forEach(b=>b.classList.toggle('on',+b.dataset.d===diff));};selx();
 on('[data-a]',d=>{av=d.a;selx();});on('[data-d]',d=>{diff=+d.d;selx();});
 $('#pOk').onclick=()=>{const name=$('#pName').value.trim();if(!name){$('#pName').focus();return;}const profs=LS.get('lfarm-profiles',[]);const id=Date.now().toString(36);profs.push({id,name,av,diff});LS.set('lfarm-profiles',profs);PID=id;PROF=profs[profs.length-1];closePanel();startFarm(true);};}
// garder l'écran allumé pendant le jeu (Wake Lock)
let wakeL=null;async function keepAwake(){try{if('wakeLock' in navigator&&!wakeL&&document.visibilityState==='visible'){wakeL=await navigator.wakeLock.request('screen');wakeL.addEventListener('release',()=>{wakeL=null;});}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')keepAwake();});
window.addEventListener('pointerdown',keepAwake,{passive:true});
function startFarm(fresh){keepAwake();const old=fresh?null:LS.get('lfarm-f-'+PID,null);
 if(old){S=old;fixSave();M=genMap(S.seed);}else{newFarm(PROF.diff,Math.floor(Math.random()*1e6));fixSave();}
 $('#home').hidden=true;bq.length=0;$('#bubble').hidden=true;centerCam();paused=false;speed=1;hud();side();bar();save(true);
 if(!old){say(null,'c',`Bienvenue à Lilifarms, ${PROF.name} ! Je suis Papy Jules : je te laisse ma ferme, avec 10 vaches, une prairie et deux champs (bordés de blanc). Je t’aiderai au début.`);
  say(null,'e',`Ton blé est presque mûr et ton colza aussi ! Touche un champ pour voir ce qu’il faut faire. Tu n’as pas de moissonneuse : appelle l’entrepreneur 👷.`);
  const c=PRC(S.start.c1);setTimeout(()=>focus(c.cx,c.cy),30);}}
// conseils de Papy Jules, une fois par jour de jeu
let lastHint=-1;
function sellOps(){const herd=nCows()+nAn('bbb')+S.an.brebis.n>0;return Object.keys(PROD).filter(k=>!PROD[k].buy&&canSell(k)&&(S.stock[k]||0)>0.5&&!(herd&&['ensil','foin','paille'].includes(k))).map(k=>({k,q:S.stock[k],v:S.stock[k]*sellP(k),tr:price(k)/PROD[k].p})).filter(o=>o.v>800).sort((a,b)=>b.v-a.v);}
function sellNudge(){const o=sellOps();const tot=o.reduce((a,x)=>a+x.v,0);const good=o.filter(x=>x.tr>1.04);
 if(good.length&&good[0].v>2000)hooks.alert('sellHi'+S.mAbs+good[0].k,'L',`📈 Bon prix pour ${PROD[good[0].k].n.toLowerCase()} (▲) ! Tu en as ${fmt(good[0].q)} ${PROD[good[0].k].u} : ça ferait environ ${money(good[0].v)} L$. Va au Marché pour vendre.`);
 else if(tot>15000&&S.money<tot*0.3)hooks.alert('sellStock'+S.mAbs,'L',`Tu as pour ${money(tot)} L$ de récoltes dans tes silos, mais peu d’argent dans ta poche. Pense à en vendre une partie au Marché (📈) !`);}
function hintTick(){if(!S||helpLevel()<2||S.day===lastHint||S.jobs.length>2)return;lastHint=S.day;
 for(const id of ownIt()){if(S.jobs.some(j=>j.pid===id))continue;const ns=nextStep(id);if(ns.a&&ns.a!=='fane'){say(`h${id}-${ns.a}-${S.mAbs}`,'e',`${parName(id)} : ${ns.t}`);return;}}}
// ---------- boucle
let last=performance.now(),hudT=0;
function showErr(where,e){const m=(e&&(e.message||e))+'';if(window.__lastErr===where+m)return;window.__lastErr=where+m;console.error(where,e);let b=$('#errb');if(!b){b=document.createElement('div');b.id='errb';document.body.append(b);b.onclick=()=>b.hidden=true;}b.hidden=false;b.textContent='Oups, un petit bug ('+where+') : '+m.slice(0,140)+' — fais une capture d’écran pour Papa !';}
window.addEventListener('error',ev=>showErr('page',ev.error||ev.message));
function loop(now){requestAnimationFrame(loop);const dt=Math.min(0.1,(now-last)/1000);last=now;tnow+=dt;
 try{if(S&&!paused&&$('#ov').hidden&&$('#home').hidden){const d0=S.day,h0=S.h;advance(dt*speed/SEC_H);if(S.h!==h0){hudT=0;}if(S.day!==d0){hintTick();try{sellNudge();}catch(e){}side();save(false);}}}catch(e){showErr('temps',e);}
 try{hudT-=dt;if(S&&hudT<=0){hudT=1;hud();bar();}}catch(e){showErr('barre',e);}
 try{draw();}catch(e){showErr('dessin',e);}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S)save(true);});
window.addEventListener('pagehide',()=>save(true));

// les émojis du jeu sont remplacés par les icônes dessinées (img/i, img/a)
const EMO={'🍎':'i/pomme','🍐':'i/poire','🍒':'i/cerise','🌿':'i/bio','🦠':'i/maladie','🧴':'i/traiter','👨‍🌾':'i/ouvrier','🧑‍🌾':'i/voisin','👷':'i/eta','🩺':'i/veto','🤝':'i/contrat','🏆':'i/trophee','⭐':'i/etoile','🔒':'i/cadenas','✅':'i/ok','⚠':'i/attention','👁':'i/voir','🔄':'i/refaire','🏦':'i/banque','🤒':'i/malade','🧂':'i/engraisSac','💦':'i/pulveJet','⛏':'v/charrue-f','🔱':'v/dech-f','〰':'v/herse-f','💩':'v/lisier-f','🎞':'v/presse-f','✂':'v/fauche-f','🌀':'v/fane-f','🚛':'v/autochar-f','🛢':'v/rouleau-f','〽':'v/andain-f','🏡':'b/maison','🛖':'b/grange','🧺':'i/cueillir','🧰':'b/atelier','🧊':'b/tank','🟫':'b/fumiere','🛒':'b/magasin','💧':'b/fosse','🌾':'i/ble','🟡':'i/colza','🌽':'i/mais','🍬':'i/bett','🥔':'i/pdt','🥕':'i/carotte','🧅':'i/poireau','🌱':'i/herbe','🟨':'i/paille','🟩':'i/foin','🟢':'i/ensil','🥣':'i/aliment','🥛':'i/laitb','🥚':'i/oeufs','🧶':'i/laine','💪':'i/mot','🛞':'i/jum','🛰':'i/gps','💡':'i/led','🏋':'i/rel',
 '🚜':'i/machines','🔧':'i/reparer','📅':'i/calendrier','☀':'i/sun','⛅':'i/cloud','🌧':'i/rain','⛈':'i/storm','🥶':'i/frost','🌨':'i/snow','🎯':'i/objectifs','📖':'i/aide','😴':'i/dormir','📈':'i/marche','🗺':'i/terres','📜':'i/enchere',
 '🐄':'a/vache','🐂':'a/bbb','🐖':'a/porc','🐔':'a/poule','🐑':'a/brebis'};
// sans « (?<! » : les vieux Safari (iPad) ne le comprennent pas et le jeu ne démarrait pas
const EMORX=new RegExp('('+Object.keys(EMO).filter(k=>k.includes('\u200D')).join('|')+'|(?:'+Object.keys(EMO).filter(k=>!k.includes('\u200D')).join('|')+')(?!\u200D))\uFE0F?','gu');
function emoize(root){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const todo=[];let n;
 while(n=w.nextNode()){EMORX.lastIndex=0;if(EMORX.test(n.nodeValue)&&!n.parentNode.closest('select,option,textarea,canvas,#tip'))todo.push(n);}
 for(const t of todo){const f=document.createDocumentFragment();let last=0;const v=t.nodeValue;v.replace(EMORX,(m,k,i)=>{if(i>0&&v[i-1]==='\u200D')return m;f.append(v.slice(last,i));const im=document.createElement('img');im.className='fi';im.alt='';im.src='img/'+EMO[k]+'.webp';f.append(im);last=i+m.length;return m;});f.append(v.slice(last));t.replaceWith(f);}}
new MutationObserver(ms=>{for(const m of ms)for(const nd of m.addedNodes)if(nd.nodeType===1)emoize(nd);else if(nd.nodeType===3&&nd.parentNode)emoize(nd.parentNode);}).observe(document.body,{childList:true,subtree:true});
if(DEV)window.__T=()=>({S,M,actsFor,canAct,month,CROPS,ownIt,openHand,orchYield,PRC,advance,sellOps,sellNudge,side,hourTick,dayTick,startJob,combos,plan,nextStep,finishJob,cam,focus,showParcel,openAction,openMach,openAnimals,openMarket,openLand,openAuction,openHelp,openBld,newSale,genMap,vehiclesOf});
(function(){let rp=null;try{rp=sessionStorage.getItem('lfarm-resume');sessionStorage.removeItem('lfarm-resume');}catch(e){}
 const profs=LS.get('lfarm-profiles',[]);const pr=rp&&profs.find(p=>p.id===rp);
 if(pr){PID=pr.id;PROF=pr;LS.set('lfarm-last',PID);$('#home').hidden=true;startFarm(false);}else showHome();})();requestAnimationFrame(loop);
if('serviceWorker'in navigator&&location.protocol.startsWith('http')){const had=!!navigator.serviceWorker.controller;let rl=false;
 navigator.serviceWorker.register('sw.js').then(reg=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{});});setInterval(()=>reg.update().catch(()=>{}),30*60*1000);}).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||rl)return;rl=true;try{if(S&&PID)sessionStorage.setItem('lfarm-resume',PID);save(true);}catch(e){}location.reload();});}
})();
</script>
</body>
</html>
