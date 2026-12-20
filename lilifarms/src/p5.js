// ================= INTERFACE =================
const VERSION_TXT='version 39';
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
const CRIT=/^(fosse$|die|tank|lost|panne|alim|heif)/;
hooks.msg=(who,txt)=>say(null,'c',txt);
hooks.alert=(k,who,txt)=>{if(!CRIT.test(k)&&helpLevel()<1)return;const d=S.alerts[k];if(d!==undefined&&S.day-d<4)return;S.alerts[k]=S.day;say(null,/^ripe/.test(k)?'e':'i',txt);};
hooks.win=q=>{save(true);setTimeout(()=>openWin(q),300);};
hooks.done=()=>{bar();};
hooks.auction=()=>{if($('#home').hidden)openAuction();};
// ---------- haut de l'écran et boutons
function hud(){if(!S)return;const w=WX[wxToday()];const V=S.an.vache;
 $('#top').innerHTML=`<div class="chip${S.money<0?' neg':''}">${ic('argent')} ${money(S.money)} L$</div><div class="chip">${fi('calendrier','ic')} ${dateTxt()} <small>${hourTxt()}</small></div>`+
 `<button class="chip" id="cWx">${fi(wxToday(),'ic')} <small>${w[1]}</small></button>`+
 (nCows()?`<div class="chip">${fi('lait','ic')} ${fmt(S.stock.lait)} L <small>/ ${fmt(cap('tank'))}</small></div><div class="chip">${fi('animaux','ic')} ${nCows()} <small>${V.h>70?'😊':V.h>40?'😐':'🤒'}</small></div>`:'');
 $('#cWx').onclick=openWx;}
function side(){const sp=paused?ic('pause','ib'):speed===1?ic('play','ib'):ic('vitesse','ib');
 const B=[['bSpeed',sp,paused?'Pause':'×'+speed],['bSleep',fi('dormir','ib'),'Dormir'],['bMach',fi('machines','ib'),'Machines'],['bAn',fi('animaux','ib'),'Animaux'],['bBld',fi('batiments','ib'),'Bâtiments'],['bMkt',fi('marche','ib'),'Marché'],['bLand',fi('terres','ib'),'Terres'],['bObj',fi('objectifs','ib'),'Objectifs'],['bHelp',fi('aide','ib'),'Aide'],['bMenu',fi('menu','ib'),'Menu']];
 $('#side').innerHTML=B.map(([id,e,n])=>`<button class="rb${id==='bLand'&&S&&S.sale&&!S.sale.done?' alert':''}" id="${id}">${e}<small>${n}</small></button>`).join('');
 $('#bSpeed').onclick=()=>{if(paused){paused=false;speed=1;}else if(speed===1)speed=3;else if(speed===3)speed=10;else paused=true;side();};
 $('#bSleep').onclick=sleep;$('#bMach').onclick=()=>openMach('mine');$('#bAn').onclick=openAnimals;$('#bBld').onclick=()=>openBld();$('#bMkt').onclick=()=>openMarket('vente');$('#bLand').onclick=openLand;$('#bObj').onclick=openObj;$('#bHelp').onclick=()=>openHelp('cal');$('#bMenu').onclick=openMenu;}
function sleep(){if(!S)return;let n=0;do{hourTick();n++;}while(S.h!==6&&n<30);toast('😴 Bonne nuit… il est 6 h du matin !');hud();bar();save(true);}
const JOBTXT={nuit:'🌙 la nuit',pluie:'🌧️ il pleut',neige:'🌨️ neige',panne:'🔧 en panne'};
function bar(){if(!S)return;const free=S.workers-workersBusy();
 $('#bar').innerHTML=S.jobs.map(j=>{const a=ACTS[j.act];const who=j.who==='eta'?'👷 Entrepreneur':j.who==='moi'?'🧑‍🌾 Toi':'👨‍🌾 Ouvrier';
  const st=j.wait>0?`arrive dans ${hrs(j.wait)}`:j.pause?'en pause : '+JOBTXT[j.pause]:`${Math.round(j.prog*100)} %`;
  return`<button class="job${j.wait>0||j.pause?' wait':''}" data-j="${j.id}"><b>${a.e}</b>${parName(j.pid)}<small>${who} · ${st}</small><i style="width:${Math.round(j.prog*100)}%"></i></button>`;}).join('')+
 `<div class="job" style="background:rgba(255,255,255,.85)"><b>👨‍🌾</b>${free}/${S.workers} libres<small>${S.freeW>0?'ouvrier gratuit':'18 L$/h quand il travaille'}</small></div>`;
 $('#bar').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const j=S.jobs.find(x=>x.id==b.dataset.j);if(j){const pc=PRC(j.pid);focus(pc.cx,pc.cy);showParcel(j.pid);}});}
// ---------- fenêtres
function openPanel(html){$('#pn').innerHTML=`<button class="x" id="px">✕</button>`+html;$('#ov').hidden=false;$('#px').onclick=closePanel;$('#pn').scrollTop=0;}
function closePanel(){$('#ov').hidden=true;if(auc){clearInterval(auc.t);auc=null;}sel=0;}
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov'&&!auc)closePanel();});
const on=(sel2,f)=>$('#pn').querySelectorAll(sel2).forEach(b=>b.onclick=()=>f(b.dataset,b));
function lookTxt(id){const P=S.P[id];const L=lookNow(id);
 switch(L.g){case'grass':return`Prairie, herbe ${L.h>2.6?'haute':L.h>1.2?'moyenne':'courte'}`;case'cut':return`Herbe fauchée, ${L.dry>=24?'sèche':'en train de sécher'}`;
  case'stub':return L.straw?'Chaume, la paille est au champ':'Chaume (après la récolte)';case'plow':return'Labouré';case'dech':return'Déchaumé';case'harrow':return'Hersé, prêt à semer';
  case'sown':return`Semé : ${CROPS[L.c].n.toLowerCase()}`;case'crop':return`${CROPS[L.c].e} ${CROPS[L.c].n}, ${L.gr>=1?'mûr !':'pousse ('+pct(L.gr)+')'}`;}return'';}
function stepsHtml(id){const P=S.P[id];if(P.kind==='pre')return'';const ns=helpLevel()===2?nextStep(id).a:null;
 const has=P.crop!==null;const after=s=>['seme'].includes(P.st)||has;
 const st=[['labour','⛏️ Labour',P.st!=='chaume'||has],['fumure','💩 Fumure',!!P.fo||has&&P.fo],['herse','〰️ Hersage',P.st==='herse'||has],['semis','🌱 Semis',has],['desherb','💦 Désherbage',has&&P.weed<0.1&&P.gr>0.1],['engrais','🧂 Azote',has&&!!P.az],['recolte','🌾 Récolte',false]];
 return`<div class="steps">${st.map(([k,n,d])=>`<span class="${d?'d':ns===k||(k==='fumure'&&['lisier','fumier'].includes(ns))||(k==='labour'&&ns==='dech')?'n':''}">${d?'✅ ':''}${n}</span>`).join('')}</div>`;}
function showParcel(id){const P=S.P[id],pc=PRC(id);sel=id;const own=P.own;
 let h=`<h2>${P.kind==='pre'?'🌱':'🌾'} ${parName(id)} <small style="font-size:15px;opacity:.7">${fmtHa(pc.ha)}</small></h2>`;
 h+=`<div class="grid2"><div><span>Propriétaire</span><b>${own===1?'toi ✅':own===2?'loué ('+Math.max(0,Math.ceil((P.rentEnd-S.mAbs)/12))+' ans)':FARMERS[pc.owner]}</b></div><div><span>Sol</span><b>${SOILS[pc.soil].n}</b></div>`+
  `<div><span>État</span><b>${lookTxt(id)}</b></div><div><span>Distance</span><b>${fmt(pc.dist*50)} m</b></div>`;
 if(own){if(P.kind==='pre'){h+=`<div><span>Herbe</span><b>${(Math.round(P.herb*10)/10).toLocaleString('fr-FR')} t/ha</b></div><div><span>Fumée cette année</span><b>${P.fo?'✅':'⬜'}</b></div>`;if(P.cut>0)h+=`<div><span>Herbe coupée</span><b>${fmt(P.cut)} t · séchage ${Math.min(100,Math.round(P.dry/24*100))} %</b></div>`;}
  else{if(P.crop&&CROPS[P.crop].y)h+=`<div><span>Rendement prévu</span><b>${(Math.round(estYield(id)*10)/10).toLocaleString('fr-FR')} t/ha</b></div>`;
   h+=`<div><span>Mauvaises herbes</span><b>${wbar(P.weed,false)} ${pct(P.weed)}</b></div><div><span>Fumure de fond / azote</span><b>${P.fo?'✅':'⬜'} / ${P.az?'✅':'⬜'}</b></div>`;
   if(P.prev)h+=`<div><span>Culture d’avant</span><b>${CROPS[P.prev].e} ${CROPS[P.prev].n}</b></div>`;if(P.straw>0.5)h+=`<div><span>Paille au champ</span><b>${fmt(P.straw)} t</b></div>`;}}
 h+='</div>';
 if(own){h+=stepsHtml(id);
  if(helpLevel()===2){const ns=nextStep(id);if(ns.t)h+=`<p style="background:#f6e7c9;border-radius:12px;padding:4px 10px">${papyHead('e',30)} <b>${MENTOR} :</b> ${ns.t}</p>`;}
  const j=S.jobs.find(x=>x.pid===id);
  if(j){h+=`<h3>En cours : ${ACTS[j.act].e} ${ACTS[j.act].n.toLowerCase()} (${Math.round(j.prog*100)} %)</h3><div class="btns"><button class="btn r s" id="jCancel">Arrêter ce travail</button></div>`;}
  else{const ns=helpLevel()===2?nextStep(id):{};h+=`<h3>Que faire ?</h3><div class="acts">${actsFor(id).map(a=>{const why=canAct(id,a);return`<button data-a="${a}" class="${ns.a===a||ns.alt===a?'hint':''}" ${why?'disabled':''}><b>${ACTS[a].e}</b>${ACTS[a].n}<small>${why||ACTS[a].d}</small></button>`;}).join('')}</div>`;}
  if(P.kind==='pre')h+=`<div class="btns"><button class="btn ${S.pasture===id?'v':'g'} s" id="pPast">${S.pasture===id?'✅ Les vaches pâturent ici (mai à octobre)':'🐄 Mettre les vaches à pâturer ici'}</button></div>`;
 } else {const pr=landPrice(id);
  h+=`<p>Prix d’un terrain comme celui-ci : environ <b>${money(pr)} L$</b> (${money(pr/pc.ha)} L$/ha).</p>`;
  if(S.sale&&S.sale.pid===id&&!S.sale.done)h+=`<p class="warn">📜 En vente publique chez le notaire : ${S.day>=S.sale.day?'aujourd’hui !':'dans '+(S.sale.day-S.day)+' jour(s) de jeu'}. Prix de départ ${money(S.sale.start)} L$.</p>`;
  else if(S.rent&&S.rent.pid===id)h+=`<p class="ok">🤝 ${FARMERS[pc.owner]} le loue : ${money(pc.ha*300)} L$ par an, pendant 9 ans.</p><div class="btns"><button class="btn v" id="pRent">Louer ce terrain</button></div>`;
  else h+=`<p>Ce terrain n’est pas à vendre. Les terres se vendent aux <b>ventes publiques</b> chez le notaire (🗺️ Terres).</p>`;}
 openPanel(h);sel=id;
 on('[data-a]',d=>openAction(id,d.a));
 const jc=$('#jCancel');if(jc)jc.onclick=()=>{const j=S.jobs.find(x=>x.pid===id);if(j){cancelJob(j);toast('Travail arrêté');bar();showParcel(id);}};
 const pp=$('#pPast');if(pp)pp.onclick=()=>{S.pasture=S.pasture===id?0:id;showParcel(id);};
 const pr=$('#pRent');if(pr)pr.onclick=()=>{rentAccept();say(null,'L',`${parName(id)} est loué : il est à toi pendant 9 ans !`);showParcel(id);};}
function openAction(id,act,crop){const P=S.P[id],pc=PRC(id);
 if(act==='semis'&&!crop){const rot=P.prev;
  openPanel(`<h2>🌱 Que veux-tu semer ? <small style="font-size:14px;opacity:.7">${MOIS[month()]}</small></h2><div class="list">${Object.keys(CROPS).map(k=>{const c=CROPS[k],w=sowWin(c),lock=c.leg&&S.q<6;
   const hv=c.grass?'devient une prairie':`récolte vers ${MOIS[Math.round(month()+c.m)%12]}`;const rn=rot&&CROPS[rot]&&CROPS[rot].cer&&c.cer?' · ⚠️ céréale après céréale : −10 %':rot&&['bett','colza','pdt'].includes(rot)&&!c.grass?' · ✅ bonne rotation : +8 %':'';
   return`<div class="it${lock||!w?' lock':''}"><span class="e">${c.e}</span><span class="t"><b>${c.n}</b><small>${lock?'🔒 Débloqué avec la quête « Vente directe »':!w?'Pas la saison : semis en '+c.sow.map(m=>MOIS[m]).join(', '):(w<1?'⚠️ un peu tard ou tôt : −15 % · ':'✅ bonne saison · ')+hv+(c.y?` · ${c.y} t/ha · ${fmt(c.seed)} L$/ha de semences`:'')+rn}</small></span>${!lock&&w?`<button class="btn s" data-c="${k}">Choisir</button>`:''}</div>`;}).join('')}</div>`);
  on('[data-c]',d=>openAction(id,act,d.c));return;}
 const cs=combos(act,id,crop);const meFree=!meBusy(),wFree=S.workers-workersBusy();
 const ty=needType(act,P,crop);
 let h=`<h2>${ACTS[act].e} ${ACTS[act].n}${crop?' : '+CROPS[crop].n.toLowerCase():''} <small style="font-size:14px;opacity:.7">${parName(id)}, ${fmtHa(pc.ha)}</small></h2><p>${ACTS[act].d}. Il faut : <b>${TYE[ty]} ${TYN[ty]}</b>.</p>`;
 const rem=(act==='recolte'||act==='autochar')?remorqueFree([]):null;const remT=rem?S.mach.find(m=>MC(m).ty==='trac'&&!busy(m)):null;
 const rows=[];
 cs.forEach((c,k)=>{const used=[c.tool,c.trac].filter(Boolean);const bz=used.some(busy)||used.some(m=>m.broken);
  let o={tool:c.tool,trac:c.trac,crop};let useRem=rem&&remT&&remT!==c.trac&&!MC(c.tool).self?null:(rem&&remT&&remT!==c.trac?rem:null);
  if(rem&&remT&&remT!==c.trac)useRem=rem;o.rem=useRem;const p=plan(act,id,Object.assign({},o,{who:'moi'}));const pw=plan(act,id,Object.assign({},o,{who:'ouv'}));
  const nm=(c.trac?MC(c.trac).n+' + ':'')+MC(c.tool).n;
  rows.push(`<div class="it${c.bad||bz?' lock':''}"><span class="e">${TYE[MC(c.tool).ty]}</span><span class="t"><b>${nm}</b><small>${c.bad?'⚠️ '+c.bad:bz?'Occupée ou en panne':`⏱️ ${hrs(p.h)} · ⛽ ${fmt(p.fuelH*p.h)} L de gasoil · ${money(p.cost)} L$${p.note?' · '+p.note:''}`}</small></span>${!c.bad&&!bz?`<button class="btn s" data-k="${k}" data-w="moi" ${meFree?'':'disabled'}>🧑‍🌾 Moi</button><button class="btn s g" data-k="${k}" data-w="ouv" ${wFree>0?'':'disabled'}>👨‍🌾 Ouvrier${S.freeW?'':' +'+money(18*pw.h)}</button>`:''}</div>`);});
 if(!cs.length)rows.push(`<div class="it lock"><span class="e">🚫</span><span class="t"><b>Tu n’as pas la machine qu’il faut</b><small>Achète-la chez le concessionnaire (🚜 Machines) ou appelle l’entrepreneur.</small></span><button class="btn s g" id="goConc">🚜 Concession</button></div>`);
 const pe=plan(act,id,{eta:1,crop});
 rows.push(`<div class="it"><span class="e">👷</span><span class="t"><b>Entrepreneur de travaux agricoles</b><small>Il vient avec ses machines dans environ un jour et fait tout : ${money(pe.cost)} L$${act==='semis'?' (semences comprises)':''}</small></span><button class="btn s p" id="eta" ${S.money>=pe.cost||S.diff===1?'':'disabled'}>Appeler</button></div>`);
 if(rem&&remT&&(act==='recolte'||act==='autochar'))h+=`<p class="ok">🛒 ${MC(rem).n} avec ${MC(remT).n} suivra pour ramener la récolte.</p>`;
 if(!meFree)h+=`<p class="warn">Tu es déjà occupé(e) sur un autre travail : prends un ouvrier ou l’entrepreneur.</p>`;
 openPanel(h+`<div class="list">${rows.join('')}</div><div class="btns"><button class="btn g" id="back">⬅️ Retour</button></div>`);
 $('#back').onclick=()=>showParcel(id);const gc=$('#goConc');if(gc)gc.onclick=()=>openMach('conc',ty);
 on('[data-k]',d=>{const c=cs[+d.k];const o={tool:c.tool,trac:c.trac,crop,who:d.w};if(rem&&remT&&remT!==c.trac){o.rem=rem;}
  const j=startJob(act,id,o);if(o.rem){j.remT=remT.id;j.mids.push(remT.id);}closePanel();bar();toast(`${ACTS[act].e} C’est parti !`);
  if(!S.seen.night&&helpLevel()>=1){say('night','e','La nuit (de 21 h à 6 h), on ne travaille pas aux champs, sauf avec des phares LED. Touche 😴 Dormir pour passer la nuit.');}});
 $('#eta').onclick=()=>{startJob(act,id,{eta:1,crop});closePanel();bar();toast('👷 L’entrepreneur arrive bientôt !');};}
// ---------- machines
const GROUPS=[['Tracteurs',['trac']],['Travail du sol',['charrue','dech','herse','rouleau']],['Semis',['semoir','mono','plant']],['Soins',['pulve','engrais','lisier','fumier']],['Récolte',['moiss','coupe','ensileuse','arrBett','arrPdt','recLeg','remorque']],['Fourrage',['fauche','fane','andain','presse','autochar']]];
function machIc(c,k){const n=c.ty==='trac'?c.br+'-'+c.tier+'-f':VEH[k+'-f']?k+'-f':VEH[c.ty+'-f']?c.ty+'-f':'';return n?`<img src="img/v/${n}.webp" alt="" style="height:38px;width:52px;object-fit:contain">`:TYE[c.ty];}
function machSpec(c){if(c.ty==='trac')return`${c.ch} ch · ${c.cl} · ${fmt(c.conso)} L/h · ${BR[c.br].d}`;if(c.self)return`${c.ch} ch · largeur ${String(c.w).replace('.',',')} m${c.cap?' · trémie '+c.cap+' t':''} · ${c.conso} L/h`;
 if(c.ty==='coupe')return'Pour récolter le maïs grain avec une moissonneuse';if(c.ty==='remorque')return`${c.cap} t · il faut ${c.need} ch`;return`largeur ${String(c.w).replace('.',',')} m · ${c.v} km/h · il faut ${c.need} ch${c.cap?' · '+c.cap+(c.ty==='lisier'?' m³':' t'):''} · ${(Math.round(c.w*c.v/10*0.8*10)/10).toLocaleString('fr-FR')} ha/h`;}
function openMach(tab,ty){let h=`<h2>🚜 Machines</h2><div class="tabs">${[['mine','Mes machines'],['conc','Concessionnaire'],['occ','Occasions']].map(([k,n])=>`<button data-t="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>`;
 if(tab==='mine'){const hc=cap('hangar');h+=`<p>${S.mach.length} machines, ${hc} places dans le hangar${S.mach.length>hc?' : <span class="ko">les autres sont dehors et s’usent plus vite</span>':''}.</p><div class="list">`+
  S.mach.map(m=>{const c=MC(m);const b=busy(m);return`<div class="it"><span class="e" style="color:${m.col||(c.br?BR[c.br].c:'#555')}">${TYE[c.ty]}</span><span class="t"><b>${c.n}${m.gold?' ✨':''}</b><small>${machSpec(Object.assign({},c,{ch:chOf(m)||c.ch}))}</small><small>Usure ${wbar(m.wear,false)} ${pct(m.wear)} · ${fmt(m.hrs)} h${m.broken?' · <span class="ko">🔧 en panne</span>':''}${b?' · au travail':''}${Object.keys(m.up).length?' · '+Object.keys(m.up).map(u=>UPG[u].e).join(''):''}</small></span>
  ${m.wear>0.04?`<button class="btn s g" data-rep="${m.id}">${fi('reparer')} ${money(repairCost(m))}</button>`:''}${c.ty==='trac'?`<button class="btn s" data-up="${m.id}">⬆️</button>`:''}${!b?`<button class="btn s r" data-sell="${m.id}">${money(machValue(m))}</button>`:''}</div>`;}).join('')+'</div>';}
 if(tab==='conc'){const g=GROUPS.find(g=>ty?g[1].includes(ty):g[0]===S.cg)||GROUPS[0];S.cg=g[0];
  h+=`<div class="tabs">${GROUPS.map(x=>`<button data-g="${x[0]}" class="${x===g?'on':''}">${x[0]}</button>`).join('')}</div><div class="list">`;
  let lb='';for(const k in CAT){const c=CAT[k];if(!g[1].includes(c.ty))continue;const lock=c.leg&&S.q<6;if(c.ty==='trac'&&c.br!==lb){lb=c.br;h+=`<div class="brh"><img src="img/marques/${c.br}.webp" alt="${BR[c.br].n}"><small>${BR[c.br].d}</small></div>`;}
   h+=`<div class="it${lock?' lock':''}${ty===c.ty?' sel':''}"><span class="e" style="color:${c.br?BR[c.br].c:'#555'}">${machIc(c,k)}</span><span class="t"><b>${c.n}</b><small>${lock?'🔒 Avec les légumes (quête « Vente directe »)':machSpec(c)}</small></span>${lock?'':`<button class="btn s" data-buy="${k}" ${S.money>=c.p?'':'disabled'}>${money(c.p)} L$</button>`}</div>`;}h+='</div>';}
 if(tab==='occ'){h+=`<p>Des machines déjà usées, moins chères. La liste change chaque mois.</p><div class="list">`+S.occ.map((o,k)=>{const c=CAT[o.k];return`<div class="it"><span class="e">${TYE[c.ty]}</span><span class="t"><b>${c.n}</b><small>${machSpec(c)}</small><small>Usure ${wbar(o.wear,false)} ${pct(o.wear)} · neuve : ${money(c.p)} L$</small></span><button class="btn s" data-occ="${k}" ${S.money>=o.p?'':'disabled'}>${money(o.p)} L$</button></div>`;}).join('')+'</div>';}
 openPanel(h);
 on('[data-t]',d=>openMach(d.t));on('[data-g]',d=>{S.cg=d.g;openMach('conc');});
 on('[data-buy]',d=>{const m=buyMach(d.buy,CAT[d.buy].p);if(m){toast('🎉 '+CAT[d.buy].n+' achetée !');openMach('conc',CAT[d.buy].ty);hud();}});
 on('[data-occ]',d=>{const o=S.occ[+d.occ];const m=buyMach(o.k,o.p,o.wear);if(m){S.occ.splice(+d.occ,1);toast('🎉 Achetée !');openMach('occ');hud();}});
 on('[data-rep]',d=>{const m=S.mach.find(x=>x.id==d.rep);if(repair(m))toast('🔧 Réparée !');else toast('Pas assez de L$');openMach('mine');hud();});
 on('[data-sell]',d=>{const m=S.mach.find(x=>x.id==d.sell);if(S.mach.filter(x=>MC(x).ty==='trac').length===1&&MC(m).ty==='trac'){toast('Garde au moins un tracteur !');return;}const v=sellMach(m);if(v)toast('Vendue '+money(v)+' L$');openMach('mine');hud();});
 on('[data-up]',d=>openUpg(S.mach.find(x=>x.id==d.up)));}
function openUpg(m){const c=MC(m);let h=`<h2>⬆️ Améliorer : ${c.n}</h2><p>${chOf(m)} ch · usure ${pct(m.wear)}</p><div class="list">`+
 Object.entries(UPG).map(([u,g])=>`<div class="it"><span class="e">${g.e}</span><span class="t"><b>${g.n}</b><small>${g.d}</small></span>${m.up[u]?'<b class="ok">✅</b>':`<button class="btn s" data-u="${u}" ${S.money>=upPrice(m,u)?'':'disabled'}>${money(upPrice(m,u))} L$</button>`}</div>`).join('')+
 `</div><h3>🎨 Peinture (500 L$)</h3><div class="btns">${PAINT.map(p=>`<button class="btn s" data-p="${p}" style="background:${p};width:38px;height:32px;border:2px solid #fff"></button>`).join('')}</div><div class="btns"><button class="btn g" id="back">⬅️ Retour</button></div>`;
 openPanel(h);$('#back').onclick=()=>openMach('mine');
 on('[data-u]',d=>{const p=upPrice(m,d.u);if(S.money<p)return;pay('Machines',p);m.up[d.u]=1;toast(UPG[d.u].e+' Installé !');openUpg(m);hud();});
 on('[data-p]',d=>{if(S.money<500)return;pay('Machines',500);m.col=d.p;toast('🎨 Repeint !');openUpg(m);});}
// ---------- bêtes
function openAnimals(){const A=S.an;const V=A.vache;let h=`<h2>🐄 Animaux</h2>`;
 const card=(k,body,btns)=>{const sp=SP[k],a=A[k],n=nAn(k),c=capSp(k),built=S.bld[sp.b];
  return`<div class="it" style="align-items:flex-start"><span class="e">${sp.e}</span><span class="t"><b>${sp.n} : ${fmt(n)}${built?' / '+fmt(c):''}</b><small>${sp.d}</small>${built?`${n?`<small>Santé ${wbar(a.h/100,true)} ${Math.round(a.h)} % · Nourriture ${wbar(a.ms??1,true)} ${pct(Math.min(1,a.ms??1))}</small>`:''}${body}<div class="btns">${btns}${n&&a.h<90?`<button class="btn s g" data-vet="${k}">🩺 Vétérinaire ${money(150+n*8)}</button>`:''}</div>`:`<small class="warn">Il faut d’abord construire : ${BLD[sp.b].e} ${BLD[sp.b].n} (🏠 Bâtiments)</small>`}</span></div>`;};
 const rd=RD();const milkDay=V.c.reduce((s,ph)=>s+LACT[Math.floor(ph)%12],0)*Math.pow(Math.min(1,V.ms??1),1.3);
 const tarie=V.c.filter(p=>p>=10).length;
 h+='<div class="list">'+card('vache',`<small>${tarie} taries (avant le vêlage) · ${V.hf.length} génisses (deviennent vaches à 2 ans) · environ ${fmt(milkDay)} L de lait par jour · ${fmt(milkDay*30)} L par mois · prix ${String(Math.round(milkPrice()*100)/100).replace('.',',')} L$/L</small>`,
  `<button class="btn s" data-buy="vache" data-n="1">+1 vache ${money(SP.vache.buy)}</button><button class="btn s" data-buy="vache" data-n="5">+5</button>${nCows()?`<button class="btn s r" data-sc="1">Vendre la plus vieille (${money(1100*S.pr.viande)})</button>`:''}`)+
 card('bbb',`<small>${A.bbb.l.map(l=>`${l.n} de ${Math.floor(l.a)} mois`).join(' · ')||'Aucune bête'}</small>`,`<button class="btn s" data-buy="bbb" data-n="1">+1 veau ${money(SP.bbb.buy)}</button><button class="btn s" data-buy="bbb" data-n="5">+5</button>${A.bbb.l.map((l,k)=>`<button class="btn s ${l.a>=18?'v':'g'}" data-sl="bbb" data-k="${k}">Vendre ${l.n} (${money(l.n*animalValue('bbb',l))})</button>`).join('')}`)+
 card('porc',`<small>${A.porc.l.map(l=>`${l.n} de ${(Math.round(l.a*10)/10).toLocaleString('fr-FR')} mois`).join(' · ')||'Aucun cochon'}</small>`,`<button class="btn s" data-buy="porc" data-n="1">+10 porcelets ${money(SP.porc.buy*10)}</button>${A.porc.l.map((l,k)=>`<button class="btn s ${l.a>=4?'v':'g'}" data-sl="porc" data-k="${k}">Vendre ${l.n} (${money(l.n*animalValue('porc',l))})</button>`).join('')}`)+
 card('poule',`<small>${fmt(S.eggs||0)} œufs par jour de jeu · vendus chaque jour (${String(Math.round(eggPrice()*100)/100).replace('.',',')} L$, 0,25 au magasin)</small>`,`<button class="btn s" data-buy="poule" data-n="1">+100 poules ${money(600)}</button>${A.poule.l.map((l,k)=>`<button class="btn s g" data-sl="poule" data-k="${k}">Vendre ${l.n} (${Math.floor(l.a)} mois)</button>`).join('')}`)+
 card('brebis',`<small>${A.brebis.ag.map(l=>`${l.n} agneaux de ${Math.floor(l.a)} mois`).join(' · ')||''} ${S.stock.laine?'· '+fmt(S.stock.laine)+' kg de laine':''}</small>`,`<button class="btn s" data-buy="brebis" data-n="1">+5 brebis ${money(1000)}</button>${A.brebis.ag.some(l=>l.a>=4)?`<button class="btn s v" id="sLamb">Vendre les agneaux de 4 mois</button>`:''}`)+'</div>';
 const pre=[...ownIt()].filter(id=>S.P[id].kind==='pre');
 h+=`<h3>🌱 Pâture (mai à octobre)</h3><div class="btns">${pre.map(id=>`<button class="btn s ${S.pasture===id?'v':'g'}" data-pa="${id}">${parName(id)}</button>`).join('')||'<small>Tu n’as pas de prairie.</small>'}<button class="btn s ${!S.pasture?'v':'g'}" data-pa="0">À l’étable</button></div>`;
 h+=`<h3>🥣 Nourriture en stock</h3><div class="grid2"><div><span>Ensilage</span><b>${fmt(S.stock.ensil)} t</b></div><div><span>Foin</span><b>${fmt(S.stock.foin)} t</b></div><div><span>Paille</span><b>${fmt(S.stock.paille)} t</b></div><div><span>Aliment</span><b>${(Math.round(S.stock.aliment*10)/10).toLocaleString('fr-FR')} t</b></div><div><span>Lisier</span><b>${fmt(S.stock.lisier)} / ${fmt(cap('fosse'))} m³</b></div><div><span>Fumier</span><b>${fmt(S.stock.fumier)} / ${fmt(cap('fumiere'))} t</b></div></div>
 <div class="btns"><button class="btn s ${S.autoAl?'v':'g'}" id="aAl">${S.autoAl?'✅':'⬜'} Acheter l’aliment tout seul quand il n’y en a plus</button></div>`;
 openPanel(h);
 on('[data-buy]',d=>{const e=buyAn(d.buy,+d.n);if(e)toast(e);else toast(SP[d.buy].e+' Bienvenue !');openAnimals();hud();});
 on('[data-sc]',()=>{const v=sellCows(1);toast('Vendue '+money(v)+' L$');openAnimals();hud();});
 on('[data-sl]',d=>{const l=S.an[d.sl].l[+d.k];const v=sellLot(d.sl,l);toast('Vendu '+money(v)+' L$');openAnimals();hud();});
 on('[data-vet]',d=>{if(vet(d.vet))toast('🩺 Les bêtes sont soignées !');else toast('Pas assez de L$');openAnimals();hud();});
 on('[data-pa]',d=>{S.pasture=+d.pa;openAnimals();});
 const sl=$('#sLamb');if(sl)sl.onclick=()=>{const v=sellLambs();toast('Vendu '+money(v)+' L$');openAnimals();};
 $('#aAl').onclick=()=>{S.autoAl=!S.autoAl;openAnimals();};}
// ---------- bâtiments
function openBld(focusK){let h=`<h2>🏠 Bâtiments de la ferme</h2><div class="list">`;
 for(const k in BLD){const b=BLD[k];if(b.fixed)continue;const l=S.bld[k]||0,nx=b.lv[l+1];const lock=b.q&&S.q<b.q-1;
  const capTxt=v=>b.u?`${fmt(v)} ${b.u}`:'';const nm=b.names?b.names[Math.max(0,l-1)]:b.n;
  h+=`<div class="it${lock?' lock':''}${focusK===k?' sel':''}"><span class="e">${b.e}</span><span class="t"><b>${nm}${l?` · niveau ${l}`:' · pas construit'}</b><small>${l&&b.u?'Capacité : '+capTxt(b.lv[l][0])+' · ':''}${b.d||''}</small>${nx?`<small>${l?'Agrandir':'Construire'}${b.u?' : '+capTxt(nx[0]):b.names?' : '+b.names[l]:''}</small>`:'<small class="ok">Niveau maximum</small>'}</span>${nx?(lock?`<small>🔒 quête ${b.q}</small>`:`<button class="btn s" data-b="${k}" ${S.money>=nx[1]?'':'disabled'}>${money(nx[1])} L$</button>`):''}</div>`;}
 openPanel(h+'</div>');
 on('[data-b]',d=>{const e=build(d.b);if(e)toast(e);else{toast('🏗️ '+BLD[d.b].n+' : c’est construit !');if(d.b==='magasin')say(null,'L','Le magasin est ouvert ! Il vend chaque jour un peu d’œufs, de lait, de pommes de terre et de légumes au meilleur prix.');}openBld(d.b);hud();});}
// ---------- marché
function openMarket(tab){let h=`<h2>📈 Marché</h2><div class="tabs">${[['vente','Vendre'],['achat','Acheter'],['comptes','Comptes']].map(([k,n])=>`<button data-t="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>`;
 if(tab==='vente'){h+=`<p>Les prix changent chaque jour. Les céréales sont moins chères juste après la moisson et remontent en hiver : garde-les dans tes silos (${fmt(GRAIN.reduce((s,g)=>s+S.stock[g],0))} / ${fmt(cap('silo'))} t).</p><table class="t"><tr><th>Produit</th><th>Stock</th><th>Prix</th><th>Où</th><th></th></tr>`;
  for(const k in PROD){const P=PROD[k];if(P.buy)continue;if(P.leg&&S.q<6&&!S.stock[k])continue;const st=S.stock[k]||0;const pr=price(k),tr=pr/P.p;
   h+=`<tr><td>${P.e} ${P.n}</td><td>${fmt(st)} ${P.u}</td><td><b>${pr<10?String(Math.round(pr*100)/100).replace('.',','):fmt(pr)}</b> L$/${P.u} ${tr>1.04?'<span class="ok">▲</span>':tr<0.96?'<span class="ko">▼</span>':''}</td><td><small>${P.sv}</small></td><td>${st>0.05?(canSell(k)?`<button class="btn s" data-s="${k}" data-f="1">Tout (${money(st*pr)})</button> <button class="btn s g" data-s="${k}" data-f="0.5">½</button>`:'<small>fermé</small>'):''}</td></tr>`;}
  h+=`<tr><td>🥛 Lait</td><td colspan="2"><b>${String(Math.round(milkPrice()*100)/100).replace('.',',')}</b> L$/L</td><td colspan="2"><small>La laiterie vide le tank chaque jour</small></td></tr><tr><td>🥚 Œufs</td><td colspan="2"><b>${String(Math.round(eggPrice()*100)/100).replace('.',',')}</b> L$</td><td colspan="2"><small>Vendus chaque jour</small></td></tr></table>`;}
 if(tab==='achat'){h+=`<div class="list"><div class="it"><span class="e">🥣</span><span class="t"><b>Aliment pour les bêtes</b><small>Stock : ${(Math.round(S.stock.aliment*10)/10).toLocaleString('fr-FR')} t · ${fmt(price('aliment'))} L$/t</small></span><button class="btn s" data-al="5">5 t</button><button class="btn s" data-al="20">20 t</button></div>`;
  h+=`<div class="it${S.bld.moulin?'':' lock'}"><span class="e">⚙️</span><span class="t"><b>Moulin : faire de l’aliment avec tes céréales</b><small>${S.bld.moulin?`Orge, blé ou maïs → aliment (15 L$/t). En stock : ${fmt(S.stock.orge+S.stock.ble+S.stock.mais)} t`:'Construis d’abord le moulin (🏠 Bâtiments)'}</small></span>${S.bld.moulin?'<button class="btn s" data-mi="5">5 t</button><button class="btn s" data-mi="20">20 t</button>':''}</div>`;
  h+=`<div class="it"><span class="e">🟩</span><span class="t"><b>Foin</b><small>${fmt(price('foin')*1.25)} L$/t (acheté chez un voisin)</small></span><button class="btn s" data-bf="foin">10 t</button></div><div class="it"><span class="e">🟨</span><span class="t"><b>Paille</b><small>${fmt(price('paille')*1.25)} L$/t</small></span><button class="btn s" data-bf="paille">10 t</button></div></div>
  <p>Les semences, l’engrais et les produits se paient quand tu lances le travail. Le gasoil coûte 1 L$ le litre.</p>`;}
 if(tab==='comptes'){const y=year(),a=S.acct[y]||{};const e=Object.entries(a).sort((p,q)=>q[1]-p[1]);const inn=e.filter(x=>x[1]>0),out=e.filter(x=>x[1]<0);
  h+=`<h3>Année ${y}</h3><div class="grid2"><div><b>Rentrées</b><b class="ok">${money(inn.reduce((s,x)=>s+x[1],0))}</b></div><div><b>Dépenses</b><b class="ko">${money(-out.reduce((s,x)=>s+x[1],0))}</b></div>${inn.map(x=>`<div><span>${x[0]}</span><span class="ok">+${money(x[1])}</span></div>`).join('')}${out.map(x=>`<div><span>${x[0]}</span><span class="ko">${money(x[1])}</span></div>`).join('')}</div>
  <p>Chiffre d’affaires de l’année : <b>${money(S.stat.ca[y]||0)} L$</b>. Lait vendu depuis le début : ${fmt(S.stat.milk)} L.</p>`;}
 openPanel(h);on('[data-t]',d=>openMarket(d.t));
 on('[data-s]',d=>{const v=sell(d.s,S.stock[d.s]*+d.f);toast('💰 +'+money(v)+' L$');openMarket('vente');hud();});
 on('[data-al]',d=>{if(buyAliment(+d.al))toast('🥣 Aliment livré !');else toast('Pas assez de L$');openMarket('achat');hud();});
 on('[data-mi]',d=>{const g=millGrain(+d.mi);toast(g?`⚙️ ${fmt(g)} t d’aliment`:'Pas de céréales');openMarket('achat');hud();});
 on('[data-bf]',d=>{const c=10*price(d.bf)*1.25;if(S.money<c){toast('Pas assez de L$');return;}pay('Fourrage',c);S.stock[d.bf]+=10;toast('Livré !');openMarket('achat');hud();});}
// ---------- terres, notaire, banque
function openLand(){let h=`<h2>🗺️ Terres et banque</h2><h3>Tes terres : ${fmtHa(ownHa())}</h3><div class="list">`;
 for(const id of ownIt()){const P=S.P[id],pc=PRC(id);h+=`<div class="it"><span class="e">${P.kind==='pre'?'🌱':P.crop?CROPS[P.crop].e:'🟫'}</span><span class="t"><b>${parName(id)} · ${fmtHa(pc.ha)}${P.own===2?' · loué':''}</b><small>${lookTxt(id)}${S.jobs.some(j=>j.pid===id)?' · travail en cours':''}</small></span><button class="btn s g" data-v="${id}">👁️ Voir</button></div>`;}
 h+='</div><h3>'+fi('enchere')+' Vente publique chez le notaire</h3>';
 if(S.sale&&!S.sale.done){const pc=PRC(S.sale.pid);h+=`<div class="it"><span class="e">📜</span><span class="t"><b>${parName(S.sale.pid)} · ${fmtHa(pc.ha)} · ${SOILS[pc.soil].n.toLowerCase()} · à ${fmt(pc.dist*50)} m de la ferme</b><small>${S.day>=S.sale.day?'Aujourd’hui !':'Dans '+(S.sale.day-S.day)+' jour(s) de jeu'} · prix de départ ${money(S.sale.start)} L$ · ${S.sale.bid.length} autres fermiers intéressés · + 12,5 % de frais (droits d’enregistrement)</small></span><button class="btn s g" data-v="${S.sale.pid}">👁️ Voir</button>${S.day>=S.sale.day?'<button class="btn s p" id="goAuc">Aller à la vente</button>':''}</div>`;}
 else h+='<p>Pas de vente pour le moment. Le notaire en annonce une tous les 2 ou 3 mois.</p>';
 if(S.rent){const pc=PRC(S.rent.pid);h+=`<h3>🤝 Terre à louer</h3><div class="it"><span class="e">🤝</span><span class="t"><b>${parName(S.rent.pid)} · ${fmtHa(pc.ha)}</b><small>${FARMERS[pc.owner]} la loue ${money(pc.ha*300)} L$ par an, pendant 9 ans. Offre valable jusqu’en ${MOIS[S.rent.until%12]}.</small></span><button class="btn s g" data-v="${S.rent.pid}">👁️</button><button class="btn s v" id="rent">Louer</button></div>`;}
 const lc=loanCap();h+=`<h3>🏦 Banque</h3><p>Tu peux encore emprunter <b>${money(lc)} L$</b> (70 % de ce que vaut ta ferme, moins tes dettes). Taux 3,5 %, remboursé en 10 ans, chaque mois.</p><div class="btns">${[25000,50000,100000,250000].map(a=>`<button class="btn s" data-l="${a}" ${a<=lc?'':'disabled'}>Emprunter ${money(a)}</button>`).join('')}</div>`;
 if(S.loans.length)h+='<div class="list">'+S.loans.map((l,k)=>`<div class="it"><span class="e">🏦</span><span class="t"><b>Prêt de ${money(l.amt)} L$</b><small>Reste ${money(l.left)} L$ · ${money(l.pay)} L$ par mois</small></span><button class="btn s g" data-rp="${k}" ${S.money>=l.left?'':'disabled'}>Tout rembourser</button></div>`).join('')+'</div>';
 openPanel(h);
 on('[data-v]',d=>{const pc=PRC(+d.v);closePanel();focus(pc.cx,pc.cy);setTimeout(()=>showParcel(+d.v),50);});
 on('[data-l]',d=>{if(takeLoan(+d.l))toast('🏦 +'+money(+d.l)+' L$');openLand();hud();});
 on('[data-rp]',d=>{repay(S.loans[+d.rp]);openLand();hud();});
 const r=$('#rent');if(r)r.onclick=()=>{const id=S.rent.pid;rentAccept();say(null,'L',`${parName(id)} est loué : il est à toi pendant 9 ans !`);openLand();};
 const g=$('#goAuc');if(g)g.onclick=openAuction;}
let auc=null;
function openAuction(){const s=S.sale;if(!s||s.done)return;const pc=PRC(s.pid);if(auc){clearInterval(auc.t);}
 const step=Math.max(500,Math.round(s.start*0.03/500)*500);auc={cur:s.start,lead:null,idle:0,step,t:0,end:false};
 const maxPay=()=>S.money+loanCap();
 const render=()=>{const a=auc;if(!a)return;const nx=a.cur+a.step,can=(a.lead==='moi'?false:nx*1.125<=maxPay());
  $('#pn').innerHTML=`<h2>${fi('enchere')} Vente publique : ${parName(s.pid)}</h2><p>${fmtHa(pc.ha)} · ${SOILS[pc.soil].n} (${SOILS[pc.soil].d}) · à ${fmt(pc.dist*50)} m de ta ferme · ${S.P[s.pid].kind==='pre'?'prairie':'champ'}. Le notaire ajoute 12,5 % de frais.</p>
  <div class="auc"><div class="pr">${money(a.cur)} L$</div><div class="who">${a.lead==='moi'?'🙋 C’est toi qui as la meilleure offre !':a.lead?'🧑‍🌾 '+a.lead+' a la meilleure offre':'Qui commence ?'}</div><div class="hm">${a.end?(a.lead==='moi'?'🔨 Adjugé ! La terre est à toi !':a.lead?'🔨 Adjugé à '+a.lead+'…':'Personne n’a acheté.'):a.idle>=3?['','','','Une fois…','Deux fois…','Trois fois…'][Math.min(5,a.idle)]:''}</div>
  <div class="btns" style="justify-content:center">${a.end?'<button class="btn" id="aOk">Fermer</button>':`<button class="btn p" id="aBid" ${can?'':'disabled'}>🙋 Enchérir : ${money(nx)} L$</button><button class="btn g" id="aQuit">J’arrête</button>`}</div>
  <p style="text-align:center">Tu peux payer jusqu’à ${money(maxPay()/1.125)} L$ (ton argent + ce que la banque peut te prêter).</p></div>`;
  const b=$('#aBid');if(b)b.onclick=()=>{a.cur=nx;a.lead='moi';a.idle=0;render();};const q=$('#aQuit');if(q)q.onclick=()=>{a.quit=1;a.idle=Math.max(a.idle,3);render();};const o=$('#aOk');if(o)o.onclick=closePanel;};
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
  <p><b>Rotation :</b> une céréale après une céréale : −10 %. Après betterave, colza ou pomme de terre : +8 %.</p><p><b>Prairie :</b> ✂️ faucher quand l’herbe est haute (mai à septembre), puis soit 🚛 ramasser tout de suite pour l’ensilage, soit 🌀 faner et attendre qu’elle sèche au soleil (environ 1 à 2 jours sans pluie) et 🎞️ presser le foin. On peut aussi y mettre les vaches à pâturer de mai à octobre.</p>`;
 if(tab==='bet')h+=`<table class="t"><tr><th>Bête</th><th>Mange par jour</th><th>Produit</th><th>Bâtiment</th></tr><tr><td>🐄 Vache laitière</td><td>18 kg de fourrage sec (herbe, ensilage, foin) + 3 kg d’aliment</td><td>~28 L de lait, un veau par an, 50 L de lisier</td><td>Étable + traite + tank</td></tr><tr><td>🐂 Blanc-Bleu</td><td>9 kg de fourrage + 2 kg d’aliment + 5 kg de paille (litière)</td><td>vendu vers 18 mois (~3 000 L$), fumier</td><td>Étable à viande</td></tr><tr><td>🐖 Cochon</td><td>2,5 kg d’aliment</td><td>vendu à 4 mois (115 kg), lisier</td><td>Porcherie</td></tr><tr><td>🐔 Poule</td><td>120 g d’aliment</td><td>0,9 œuf par jour</td><td>Poulailler</td></tr><tr><td>🐑 Brebis</td><td>2 kg de fourrage</td><td>1,6 agneau en mars, 4 kg de laine en mai</td><td>Bergerie</td></tr></table>
  <p><b>La vache :</b> après le vêlage, elle donne du lait pendant 10 mois (le plus au 2e mois), puis elle est tarie 2 mois avant le veau suivant. Une génisse sur deux reste à la ferme et devient vache à 2 ans.</p><p><b>Le lisier et le fumier</b> remplissent la fosse et la fumière : épands-les sur tes champs, ça remplace l’engrais. Une fosse qui déborde = amende.</p><p><b>Santé :</b> une bête qui mange mal ou qui est trop serrée tombe malade et donne moins. Appelle le vétérinaire.</p>`;
 if(tab==='mac')h+=`<p><b>Combien de temps ?</b> Surface par heure = largeur (m) × vitesse (km/h) ÷ 10 × 0,8. Une herse de 3 m à 8 km/h fait 1,9 ha par heure ; une de 6 m, presque 2 × plus.</p><p><b>Assez de chevaux ?</b> Chaque outil a besoin d’une puissance (ex. charrue 5 socs : 175 ch). Un tracteur moins puissant va plus lentement ; beaucoup trop faible, il ne peut pas tirer l’outil (sauf avec le relevage renforcé). Dans l’argile, la charrue demande 25 % de chevaux en plus.</p><p><b>Marques :</b> ${Object.values(BR).map(b=>`<b style="color:${b.c}">${b.n}</b> (${b.d})`).join(', ')}.</p><p><b>Usure :</b> les machines s’usent en travaillant${DIFF[S.diff].brk?' et peuvent tomber en panne au-delà de 80 %':''}. Répare-les (2 × moins cher avec un atelier). Une machine qui ne tient pas dans le hangar s’use dehors.</p><p><b>Récolte :</b> avec une remorque et un 2e tracteur libres, la récolte est ramenée à la ferme pendant que tu travailles ; sinon la machine fait des allers-retours.</p>`;
 if(tab==='ter')h+=`<p><b>Ventes publiques :</b> tous les 2 ou 3 mois, le notaire met une terre aux enchères. D’autres fermiers enchérissent aussi : décide jusqu’où tu montes. Le prix d’une terre dépend du sol (limon le plus cher, sable le moins cher), de la distance à la ferme, et une prairie vaut moins qu’un champ. Le notaire ajoute 12,5 % de frais (comme en Wallonie).</p><p><b>Location :</b> parfois, un fermier loue une terre (300 L$/ha par an, pendant 9 ans). Moins cher qu’acheter, mais elle n’est pas à toi.</p><p><b>Banque :</b> tu peux emprunter jusqu’à 70 % de ce que vaut ta ferme (terres, bâtiments, machines), moins tes dettes. Remboursé chaque mois sur 10 ans.</p><p><b>Chaque mois :</b> assurances et entretien (250 L$ + 6 L$/ha), locations, remboursements.</p>`;
 if(tab==='ast')h+=`<ul><li>👷 Pas la machine ? L’<b>entrepreneur</b> vient faire le travail (plus cher, mais pas besoin d’acheter une moissonneuse au début).</li><li>👨‍🌾 Tes <b>ouvriers</b> travaillent pendant que tu fais autre chose (18 L$ de l’heure).</li><li>🌙 La nuit, on ne travaille pas aux champs, sauf avec des <b>phares LED</b>. Touche 😴 pour passer la nuit.</li><li>🧺 Garde tes céréales dans les <b>silos</b> et vends-les en hiver, quand le prix monte.</li><li>🍬 Les betteraves ne se vendent qu’à la sucrerie, d’octobre à janvier.</li><li>🥣 Avec un <b>moulin</b>, ton orge devient de l’aliment pour les bêtes : moins cher que d’en acheter.</li><li>⏩ Le bouton ▶ change la vitesse : ×1, ×3, ×10, pause. Dans ☰ Menu, tu peux choisir combien de jours dure un mois.</li></ul>`;
 openPanel(h+'</div>');on('[data-t]',d=>openHelp(d.t));}
function openMenu(){openPanel(`<h2>${ic('menu')} Menu</h2><div class="btns" style="flex-direction:column;align-items:flex-start">
 <button class="btn" id="mPl">${ic('joueurs')} Changer de joueur</button><button class="btn g" id="mFs">${ic('plein-ecran')} Plein écran</button>
 <div><b>Jours par mois :</b> ${[1,2,3].map(d=>`<button class="btn s ${S.dpm===d?'':'g'}" data-dpm="${d}">${d}</button>`).join(' ')} <small>(plus de jours = une année plus longue)</small></div>
 <button class="btn r" id="mRe">${ic('recommencer')} Recommencer ma ferme</button>${DEV?'<button class="btn p" id="dM">+100 000 L$</button><button class="btn p" id="dT">+1 mois</button>':''}</div><p><small>Lilifarms · ${VERSION_TXT} · ${PROF.name} · ${DIFF[S.diff].st} ${DIFF[S.diff].n}</small></p>`);
 $('#mPl').onclick=()=>{save(true);showHome();};$('#mFs').onclick=()=>{try{document.documentElement.requestFullscreen();}catch(e){}closePanel();};
 on('[data-dpm]',d=>{S.dpm=+d.dpm;S.dim=Math.min(S.dim,S.dpm-1);openMenu();hud();});
 $('#mRe').onclick=()=>{openPanel(`<h2>🔄 Recommencer ?</h2><p>Ta ferme sera effacée et tu repartiras de zéro.</p><button class="btn r" id="rY">Recommencer</button>`);$('#rY').onclick=()=>{closePanel();startFarm(true);};};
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
cv.addEventListener('pointerup',e=>{if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
 if(drag&&drag.type==='pan'&&ptrs.size===0&&drag.moved<8)tap(e.clientX,e.clientY);
 if(ptrs.size===0)drag=null;else if(drag&&drag.type==='pinch'){const p=[...ptrs.values()][0];drag={type:'pan',x0:p.x,y0:p.y,cx:cam.x,cy:cam.y,moved:99};}});
cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);drag=null;});
cv.addEventListener('wheel',e=>{e.preventDefault();const nz=clamp(cam.z*(e.deltaY<0?1.12:1/1.12),0.3,2.4);cam.x=e.clientX-(e.clientX-cam.x)*nz/cam.z;cam.y=e.clientY-(e.clientY-cam.y)*nz/cam.z;cam.z=nz;},{passive:false});
function tap(sx,sy){const[x,y]=s2t(sx,sy);if(!inb(x,y))return;const i=idx(x,y);
 // un bâtiment haut peut cacher la case : on regarde aussi un peu plus haut
 const id=M.par[i];if(id){showParcel(id);return;}
 for(const p of M.poi)if(x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h){({coop:()=>openMarket('vente'),marche:()=>openMarket('vente'),sucrerie:()=>openMarket('vente'),laiterie:()=>openMarket('vente'),notaire:openLand,conc:()=>openMach('conc'),abattoir:openAnimals}[p.k]||(()=>toast(p.e+' '+p.n)))();return;}
 if(M.ter[i]===4){const dx=x-YARD.x,dy=y-YARD.y;for(const k in BLD){const[a,b,w,d]=BLD[k].at;if(dx>=a&&dx<a+w&&dy>=b&&dy<b+d){if(k==='maison'){openMenu();return;}if(BLD[k].sp&&S.bld[k]){openAnimals();return;}openBld(k);return;}}openBld();}}
// ---------- joueurs et sauvegarde
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function save(force){if(!S||!PID)return;const now=Date.now();if(!force&&now-lastSave<4000)return;lastSave=now;LS.set('lfarm-f-'+PID,S);}
function showHome(){if(S)save(true);S=null;closePanel();const profs=LS.get('lfarm-profiles',[]);const h=$('#home');h.hidden=false;
 h.innerHTML=`<div class="logo"><img src="img/logo.webp" alt="Lilifarms" style="width:min(420px,80vw);height:auto;filter:drop-shadow(0 4px 6px rgba(0,0,0,.25))"></div><img class="papyH" src="img/papy-content.webp" alt=""><h2>Qui joue ?</h2><div class="cards">${profs.map(p=>`<button class="card" data-p="${p.id}"><span class="edit"><img src="../city/img/ui/supprimer.webp" alt="" data-del="${p.id}" style="width:26px;height:26px"></span><div class="av">${avImg(p.av,64)}</div>${p.name}<small>${DIFF[p.diff].st} ${DIFF[p.diff].n}</small></button>`).join('')}
 <button class="card" id="newP"><div class="av">${ic('libre','')}</div>Nouveau joueur</button></div>`;
 h.querySelectorAll('[data-p]').forEach(b=>b.onclick=e=>{if(e.target.dataset.del){delProf(e.target.dataset.del);return;}PID=b.dataset.p;PROF=profs.find(p=>p.id===PID);LS.set('lfarm-last',PID);startFarm(false);});
 $('#newP').onclick=newProf;}
function delProf(id){const profs=LS.get('lfarm-profiles',[]);const p=profs.find(p=>p.id===id);
 openPanel(`<h2>Supprimer ${avImg(p.av,40)} ${p.name} ?</h2><p>Sa ferme sera effacée.</p><button class="btn r" id="dY">Supprimer</button>`);
 $('#dY').onclick=()=>{LS.set('lfarm-profiles',profs.filter(q=>q.id!==id));try{localStorage.removeItem('lfarm-f-'+id);}catch(e){}closePanel();showHome();};}
function newProf(){let av=AVID[0],diff=2;
 openPanel(`<h2>➕ Nouveau joueur</h2><input type="text" id="pName" maxlength="14" placeholder="Ton prénom"><h3>Ton avatar</h3><div class="avs">${AVID.map(a=>`<button data-a="${a}">${avImg(a,48)}</button>`).join('')}</div>
 <h3>Ton niveau (on ne pourra plus le changer)</h3><div class="lv">${[1,2,3].map(d=>`<button data-d="${d}"><b style="font-size:18px">${DIFF[d].st}</b><br>${DIFF[d].n}<br><small>${DIFF[d].age} · ${money(DIFF[d].money)} L$ au départ</small></button>`).join('')}</div><p><button class="btn" id="pOk">C’est parti !</button></p>`);
 const selx=()=>{$('#pn').querySelectorAll('[data-a]').forEach(b=>b.classList.toggle('on',b.dataset.a===av));$('#pn').querySelectorAll('[data-d]').forEach(b=>b.classList.toggle('on',+b.dataset.d===diff));};selx();
 on('[data-a]',d=>{av=d.a;selx();});on('[data-d]',d=>{diff=+d.d;selx();});
 $('#pOk').onclick=()=>{const name=$('#pName').value.trim();if(!name){$('#pName').focus();return;}const profs=LS.get('lfarm-profiles',[]);const id=Date.now().toString(36);profs.push({id,name,av,diff});LS.set('lfarm-profiles',profs);PID=id;PROF=profs[profs.length-1];closePanel();startFarm(true);};}
function startFarm(fresh){const old=fresh?null:LS.get('lfarm-f-'+PID,null);
 if(old){S=old;M=genMap(S.seed);}else{newFarm(PROF.diff,Math.floor(Math.random()*1e6));}
 $('#home').hidden=true;bq.length=0;$('#bubble').hidden=true;centerCam();paused=false;speed=1;hud();side();bar();save(true);
 if(!old){say(null,'c',`Bienvenue à Lilifarms, ${PROF.name} ! Je suis Papy Jules : je te laisse ma ferme, avec 10 vaches, une prairie et deux champs (bordés de blanc). Je t’aiderai au début.`);
  say(null,'e',`Ton blé est presque mûr et ton colza aussi ! Touche un champ pour voir ce qu’il faut faire. Tu n’as pas de moissonneuse : appelle l’entrepreneur 👷.`);
  const c=PRC(S.start.c1);setTimeout(()=>focus(c.cx,c.cy),30);}}
// conseils de Papy Jules, une fois par jour de jeu
let lastHint=-1;
function hintTick(){if(!S||helpLevel()<2||S.day===lastHint||S.jobs.length>2)return;lastHint=S.day;
 for(const id of ownIt()){if(S.jobs.some(j=>j.pid===id))continue;const ns=nextStep(id);if(ns.a&&ns.a!=='fane'){say(`h${id}-${ns.a}-${S.mAbs}`,'e',`${parName(id)} : ${ns.t}`);return;}}}
// ---------- boucle
let last=performance.now(),hudT=0;
function loop(now){const dt=Math.min(0.1,(now-last)/1000);last=now;tnow+=dt;
 if(S&&!paused&&$('#ov').hidden&&$('#home').hidden){const d0=S.day,h0=S.h;advance(dt*speed/SEC_H);if(S.h!==h0){hudT=0;}if(S.day!==d0){hintTick();side();save(false);}}
 hudT-=dt;if(S&&hudT<=0){hudT=1;hud();bar();}
 draw();requestAnimationFrame(loop);}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S)save(true);});
window.addEventListener('pagehide',()=>save(true));

// les émojis du jeu sont remplacés par les icônes dessinées (img/i, img/a)
const EMO={'🌾':'i/ble','🟡':'i/colza','🌽':'i/mais','🍬':'i/bett','🥔':'i/pdt','🥕':'i/carotte','🧅':'i/poireau','🌱':'i/herbe','🟨':'i/paille','🟩':'i/foin','🟢':'i/ensil','🥣':'i/aliment','🥛':'i/laitb','🥚':'i/oeufs','🧶':'i/laine','💪':'i/mot','🛞':'i/jum','🛰':'i/gps','💡':'i/led','🏋':'i/rel',
 '🚜':'i/machines','🔧':'i/reparer','📅':'i/calendrier','☀':'i/sun','⛅':'i/cloud','🌧':'i/rain','⛈':'i/storm','🥶':'i/frost','🌨':'i/snow','🎯':'i/objectifs','📖':'i/aide','😴':'i/dormir','📈':'i/marche','🗺':'i/terres','📜':'i/enchere',
 '🐄':'a/vache','🐂':'a/bbb','🐖':'a/porc','🐔':'a/poule','🐑':'a/brebis'};
const EMORX=new RegExp('(?<!\u200D)('+Object.keys(EMO).join('|')+')\uFE0F?(?!\u200D)','gu');
function emoize(root){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const todo=[];let n;
 while(n=w.nextNode()){EMORX.lastIndex=0;if(EMORX.test(n.nodeValue)&&!n.parentNode.closest('select,option,textarea,canvas,#tip'))todo.push(n);}
 for(const t of todo){const f=document.createDocumentFragment();let last=0;const v=t.nodeValue;v.replace(EMORX,(m,k,i)=>{f.append(v.slice(last,i));const im=document.createElement('img');im.className='fi';im.alt='';im.src='img/'+EMO[k]+'.webp';f.append(im);last=i+m.length;return m;});f.append(v.slice(last));t.replaceWith(f);}}
new MutationObserver(ms=>{for(const m of ms)for(const nd of m.addedNodes)if(nd.nodeType===1)emoize(nd);else if(nd.nodeType===3&&nd.parentNode)emoize(nd.parentNode);}).observe(document.body,{childList:true,subtree:true});
if(DEV)window.__T=()=>({S,M,advance,hourTick,dayTick,startJob,combos,plan,nextStep,finishJob,cam,focus,showParcel,openAction,openMach,openAnimals,openMarket,openLand,openAuction,openHelp,openBld,newSale,genMap,vehiclesOf});
showHome();requestAnimationFrame(loop);
if('serviceWorker'in navigator&&location.protocol.startsWith('http')){const had=!!navigator.serviceWorker.controller;let rl=false;
 navigator.serviceWorker.register('sw.js').then(reg=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{});});setInterval(()=>reg.update().catch(()=>{}),30*60*1000);}).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||rl)return;rl=true;try{save(true);}catch(e){}location.reload();});}
})();
</script>
</body>
</html>
