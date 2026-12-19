# 🏙️ Lili City — documentation du jeu

> Jeu de construction de ville en vue isométrique. Le joueur est le **maire** ; **Ellie** (robot vert) et **Livia** (robot rose) sont ses adjointes et donnent les conseils dans les bulles.
> Inspiration : SimCity 2000 / Cities: Skylines (l'idée, pas l'identité : bâtiments originaux).

- **Adresse prévue** : https://lilirobot.com/city/
- **Code** : `city/index.html` (tout le jeu tient dans ce fichier), `city/sw.js` (hors connexion), `city/manifest.webmanifest`, icônes, `city/img/b/` (sprites des bâtiments), `city/gemini/` (prompts, planches sources, script de découpage)
- **Statut** : en ligne (version 31), avec les bâtiments Gemini, l'icône et le mode hors connexion ; dans le menu Détente du site (`assets/menu.js`, ligne dans `JEUX`).

_Ce document est à mettre à jour à chaque évolution du jeu._

## Étapes du projet

1. ✅ **Conception** : ce document.
2. ✅ **Draft jouable** : moteur isométrique, routes, zones, réseaux, services, trafic, budget, crises, scénarios. Bâtiments en blocs de couleur avec toits.
3. ⏳ **Équilibrage** : premier passage avec un joueur automatique (voir plus bas), à poursuivre en jouant.
4. ✅ **Images Gemini** : `gemini/PROMPTS-GEMINI.md`, les 24 images sont dans `gemini/sources/`.
5. ✅ **Assemblage** : les images remplacent les blocs ; icône, manifeste, mode hors connexion. Ligne dans le menu Détente ajoutée (v6).

## La vue

- **Isométrique fixe** (pas de rotation), **carte plate**, tuiles en losange de 64 × 36 à zoom 1 (l'angle mesuré sur les dalles Gemini : pente moyenne 0,562), grille de **64 × 64 cases** avec une rivière et des bosquets (tirés au hasard à chaque nouvelle ville). Une route arrive par la gauche.
- Un doigt qui glisse = déplacer, **même avec un outil choisi** ; pincer = zoomer (×0,3 à ×2,2). Avec un outil : toucher = construire sur la case ; garder le doigt appuyé 230 ms (`HOLD`, petite vibration) puis glisser = tracer (route en L, rectangle de zone). Sur PC : pareil à la souris, plus molette (zoom) et clic droit (déplacer).
- Dessin par diagonales (x + y) pour que les bâtiments se cachent dans le bon ordre ; les grands bâtiments sont dessinés depuis leur case la plus en avant.
- Bouton **👁️ Vue** : normal, électricité, eau et tuyaux, trafic, déchets, santé, police, pompiers, éducation, loisirs, pollution, criminalité, valeur du terrain, bonheur. Vert = bien, rouge = problème.

## Outils

| Onglet | Outils |
|---|---|
| ✋ Déplacer | toucher un bâtiment ou une case ouvre ses infos |
| 🛣️ Routes | route (10 L$/case), avenue (25, à 300 habitants, 3× plus de voitures) ; sur la rivière = pont (×4) ; tracé en L en glissant le doigt |
| 🏘️ Zones | maisons, commerces, industries en densité faible (10/case), moyenne (20, à 300 hab.), forte (40, à 1 200 hab.) ; rectangle au doigt ; retirer la zone |
| ⚡ Électricité | centrale à charbon (400 MW, pollue), éolienne (40 MW), centrale solaire (150 MW, à 1 000 hab.), ligne électrique |
| 💧 Eau | pompage (300 m³, au bord de la rivière), château d'eau (120 m³), station d'épuration (à 400 hab.), tuyau (passe la vue en mode 💧) |
| 🗑️ Déchets | décharge (2 500 t au total), centre de tri (150 t/mois, à 400 hab.), incinérateur (250 t/mois + 30 MW, à 800 hab.) |
| 🚑 Services | poste de secours, hôpital (500 hab.), poste de police, commissariat (800), caserne de pompiers, école, collège (600), lycée (1 500) |
| 🌳 Loisirs | parc, aire de jeux, terrain de foot (300), piscine (700) |
| 🏛️ Spéciaux | mairie (200 hab., +5 de bonheur partout), Château de Lili (après le scénario 2, +8 de bonheur) |
| 🚜 Démolir | rectangle ; rembourse 25 % d'un bâtiment public ; dans la vue 💧 il retire aussi les tuyaux |

Les outils verrouillés affichent 🔒 et la condition ; Livia annonce chaque déblocage. Réglages : `T`, `LINE`, `ZINFO` (champ `un` = population nécessaire).

## La simulation

Un **mois** toutes les 4 s (×1), ×2, ×4, pause. Chaque mois, dans l'ordre : électricité, eau, portées des services, pollution, trafic et emplois, déchets, santé, criminalité et incendies, bonheur et valeur du terrain, croissance, demande, budget, événements.

### Zones et demande (RCI)

- Une zone vide se construit si : route à 3 cases au plus, électricité, eau, et **demande positive** pour son type. Le bâtiment se remplit peu à peu (🚧 au début), puis **monte de niveau** (3 niveaux) quand il est plein et que la **valeur du terrain** le permet (niveau 2 dès 42, niveau 3 dès 65).
- Valeur du terrain : 35 + parcs, écoles, police, santé, bord de rivière − pollution, criminalité, bouchons.
- Sans électricité, eau ou route (ou bonheur < 25 pour les maisons) : le bâtiment se vide, perd des niveaux, puis est **abandonné** (gris).
- Capacités (`CAP`) : maisons 8 à 200 habitants, commerces 4 à 95 emplois, industries 6 à 120 emplois.
- Demande : les habitants veulent des emplois (la moitié des habitants travaille) ; les commerces veulent 1 emploi pour 4 habitants ; les industries 1 pour 3. Des impôts au-dessus de 9 %, la taxe voitures, les bouchons et une épidémie font baisser la demande. Barres **R C I** en haut (on les touche pour le détail).

### Réseaux

- **Électricité** : passe par les routes, les lignes, les bâtiments et les zones qui se touchent (depuis la v5, les routes conduisent : la ligne ne sert que pour une centrale éloignée). Chaque réseau a sa production ; s'il en manque, les bâtiments les plus loin de la centrale sont coupés (⚡).
- **Eau** : passe par les tuyaux (vue 💧) ; chaque tuyau donne l'eau à **3 cases autour**. Le pompage marche 2 fois moins si l'eau est polluée (industrie à côté). Sans station d'épuration, l'eau usée rend malade (à partir de 150 habitants).
- **Déchets** : chaque bâtiment produit des déchets ; ils sont ramassés s'il y a une décharge, un tri ou un incinérateur à 26 cases au plus. Dans l'ordre : tri, puis incinérateur, puis décharge (qui se remplit). Sinon ils s'entassent (🗑️), rendent malade et font baisser le bonheur.
- Les services (sauf parcs) ont besoin d'électricité ; leur portée et leurs lits dépendent de leur budget.

### Trafic et bouchons

- Chaque mois, les travailleurs de chaque maison cherchent l'emploi libre **le plus proche par la route** (parcours de la route, 70 cases au plus). Les voitures s'ajoutent sur chaque case du trajet ; les commerces attirent des clients, les usines des camions.
- Capacité d'une case : route 60 voitures/mois, avenue 170 (moins si le budget des routes baisse). Au-delà : **bouchon** (vue 🚗 en rouge, voitures qui roulent au pas).
- Un long trajet bouché rend les habitants moins heureux ; les bouchons font baisser la demande des commerces ; les routes chargées polluent.
- **Taxe voitures** (0 à 10 L$ par voiture et par mois, dans 💰 Budget) : rapporte de l'argent et réduit la part des trajets en voiture (85 % sans taxe, 35 % au minimum), mais baisse le bonheur et la demande de maisons.
- Les petites voitures sur les routes sont dessinées selon le trafic réel.

### Argent

- **Impôts** réglables : habitants, commerces, industries (0 à 20 %, 9 % au départ) + taxe voitures.
- **Dépenses** : entretien de chaque bâtiment (selon le budget de son service), routes, lignes, tuyaux.
- Budget de chaque service de 0 à 150 % : en dessous de 100 %, il marche moins bien ; sous 60 %, risque de **grève des éboueurs**.
- **Emprunt** : 10 000 L$, remboursés 300 L$ par mois pendant 40 mois.
- **PIB** = activité des commerces et des industries (emplois occupés), × éducation, réduit par les malades. Affiché par habitant et par an.

### Santé, épidémie, criminalité, incendies

- Malades chaque mois selon les déchets, l'eau usée et la pollution ; les lits (poste de secours 25, hôpital 160) les soignent.
- **Épidémie** (scénario 4, ou au hasard en ⭐⭐⭐ quand les poubelles débordent) : la maladie se propage ; les malades soignés guérissent vite, les autres meurent plus. Fenêtre **🦠 Crise** : fermer écoles et parcs (transmission ÷ 2, bonheur en baisse) ; vacciner (4 L$ par habitant, efficace après 2 mois).
- Criminalité selon la densité et le bonheur, réduite par la police.
- Incendies au hasard en ⭐⭐ et ⭐⭐⭐ (plus dans les industries) : éteints si une caserne est à portée, sinon le bâtiment brûle et le feu peut passer aux voisins.

### Début de partie (v5)

- `boost()` : sous 300 habitants, les zones se construisent et se remplissent 2,5 fois plus vite (1,5 fois sous 800).
- `aid()` : aide de démarrage, l'entretien de tous les bâtiments publics est multiplié par 0,25 + habitants / 1 200 (plein tarif à 900 habitants) ; affichée dans 💰 Budget.
- Le chômage ne fait baisser le bonheur qu'au-delà de 80 habitants (avant, les premières maisons sans emploi se vidaient).
- Test (`node`, petite ville de départ en ⭐⭐ avec école et poste de secours) : 260 habitants et +300 L$/mois au bout d'un an, la caisse remonte.

## Quêtes (depuis la v8)

**Une seule ville par joueur**, qui continue : après « Qui joue ? », on arrive directement dans sa ville. Les quêtes arrivent l'une après l'autre dans le jeu (bouton 🎯 Objectifs : quête en cours, progression, récompense, liste des quêtes). Quête réussie → écran « Quête réussie ! », récompense en L$, quête suivante.

| # | Quête | Objectifs | Récompense |
|---|---|---|---|
| 1 | 🏡 Le petit village | 100 habitants, une école, budget positif 12 mois de suite | 5 000 L$ |
| 2 | 🏘️ La ville grandit | 1 000 habitants, électricité et eau dans tous les bâtiments | 10 000 L$ + Château de Lili |
| 3 | 💰 Ville prospère | 1 500 habitants, PIB 1 500 L$/hab./an, chômage < 8 %, < 10 % de routes bouchées | 15 000 L$ |
| 4 | 🦠 Crise sanitaire | une épidémie arrive (dès 600 habitants, `S.epiQ`) : la vaincre avec < 3 % de morts | 15 000 L$ |
| 5 | 🌿 Ville propre | 2 000 habitants, pollution < 12, 50 % des déchets recyclés | 20 000 L$ |
| 6 | 🌾 Ville gourmande | nourriture locale pour 60 % des habitants, 2 500 habitants | 20 000 L$ |
| 7 | 🎡 Ville touristique | 600 touristes par mois, 3 000 habitants | 30 000 L$ |

Réglages : `QUESTS` (`obj`, `rw` récompense, `more` texte de déblocage), `S.q` = quête en cours. Les anciennes parties (une ville par scénario) sont reprises au chargement : la ville la plus avancée devient la ville du joueur, et les scénarios réussis comptent comme quêtes réussies.

## Fermes (v8)

- Nouvelle zone **🌾 Fermes** (`zF1`, `zt` = 4, `F`), une densité, 3 niveaux (5, 9 et 14 emplois), 2 variantes d'images (cultures `F1-n`, élevage et vergers `F1-nb`). Besoin : route, électricité, beaucoup d'eau ; peu de déchets, pas de pollution. Barre **F** dans la demande (R C I F) ; taxe des industries.
- **Nourriture locale** `st.food` = emplois de ferme occupés × 6 / (habitants × 0,6), plafonné à 100 % : jusqu'à +8 de bonheur et +0,15 de demande de maisons (la vie coûte moins cher).

## Monuments et tourisme (v8)

| Monument | Prix | Débloqué à | Touristes/mois |
|---|--:|--:|--:|
| ⚛️ Atomium | 20 000 L$ | 800 hab. | 150 |
| 🏟️ Colisée | 30 000 L$ | 1 500 hab. | 250 |
| 🗼 Tour Eiffel | 45 000 L$ | 2 500 hab. | 400 |
| 🗽 Statue de la Liberté | 50 000 L$ | 3 000 hab. | 450 |
| ⛪ Sagrada Família | 60 000 L$ | 3 500 hab. | 550 |
| 🏙️ Burj Khalifa | 90 000 L$ | 4 500 hab. | 800 |
| 🏰 Château de Lili | 15 000 L$ | quête 2 | 100 |

Onglet **Monuments** (3 × 3 cases, un seul de chaque). Il faut une route et l'électricité. Touristes = somme × (0,5 + bonheur/200) × (1 − bouchons/2) (`calcTourism`). Effets : recette **🎡 Tourisme** (3 L$ par touriste), demande de commerces, un peu de trafic devant le monument, PIB. Les monuments comptent aussi comme des parcs.

## Arbres et voitures dessinés (v10, v11)

- `gemini/cut_objets.py <planche> <hauteur|−échelle> <rangées> <noms…>` découpe les objets sans dalle (une tache = un objet, de gauche à droite, rangée par rangée), transforme l'ombre magenta en ombre noire transparente et écrit `img/b/objets.json` (taille et pied de chaque objet), recopié dans `OBJ` (`//OBJ-START`).
- **Arbres** (`sources/arbres.jpg`) : `tree-1` à `tree-6` (chêne, sapin, bouleau, cerisier, pommier, érable d'automne), un par case, sorte et taille tirées de la case.
- **Voitures** (`sources/voitures.jpg`, échelle 0,24) : `car-1` à `car-6` (rouge, bleue, taxi, cabriolet rose, 4×4 vert, camionnette blanche), `-f` vue de face (vers le bas à droite), `-b` vue de dos (vers le haut à gauche) ; retournées en miroir pour l'autre axe des routes. Une voiture dessinée pour 5 voitures du trafic, 220 au plus ; chaque voie garde ses voitures en file (écart `GAP` = 0,5 case), elles attendent au carrefour quand la case suivante est pleine (v13).

## Arbres et fleurs (v9)

Onglet 🌳 Loisirs : **Arbre seul** (20 L$/case, un arbre, pour les allées), **Bosquet** (45 L$/case, 4 arbres plus petits, surtout chênes, sapins et bouleaux) et **Fleurs** (15 L$/case), en rectangle comme les zones, sur l'herbe libre (pas sur une zone ni une route). Chaque arbre seul compte 1, chaque bosquet 2,2, chaque massif de fleurs 0,6, sur 2 cases autour (`R.green`) : la pollution baisse de 4 % par point (jusqu'à −50 %), et la valeur du terrain monte (jusqu'à +8). Les arbres de la carte comptent aussi. Le bulldozer les enlève. Terrain : `ter` = 2 arbre seul, 3 fleurs, 4 bosquet. Les forêts de départ sont en bosquets au centre et en arbres seuls sur les bords.

## Niveaux de jeu

| Niveau | Argent au départ | Différences |
|---|--:|---|
| ⭐ Petit maire (dès 6 ans) | 40 000 L$ | pas d'incendie au hasard, impôts moins sensibles |
| ⭐⭐ Maire malin (dès 8 ans) | 20 000 L$ | réglages normaux |
| ⭐⭐⭐ Grand maire (dès 10 ans) | 12 000 L$ | incendies plus fréquents, épidémies possibles, habitants plus exigeants |

Choisi à la création du joueur, il ne change plus.

## Joueurs et sauvegarde

Écran « Qui joue ? » (prénom, avatar emoji, niveau), puis choix du scénario. Sauvegardes : `lcity-profiles`, `lcity-p-<id>` (scénarios réussis), `lcity-c-<id>-<scénario>` (la ville, cartes en base64), `lcity-last`. Sauvegarde automatique chaque mois et en quittant l'app.

Les bulles d'Ellie et Livia reprennent les images des Gardiens (`../gardiens/img/lili-coucou.webp`, `livia-idee.webp`). Premiers conseils dans l'ordre : routes → zones → électricité → eau → habitants ; puis alertes (au plus une fois par an chacune) : manque d'électricité ou d'eau, poubelles, bouchons, vols, caisse vide, chômage.

**Mode test** : `#dev` débloque tout (scénarios et bâtiments) et ajoute dans ☰ Menu « +50 000 L$ » et « +12 mois ». `window.__T()` donne accès à l'état du jeu.

## Équilibrage (premier passage, 07/12)

Joueur automatique (`node`, partie simulation extraite entre `//SIM-START` et `//SIM-END`) qui pose une grille de routes, des zones de densité faible, une centrale, un pompage, une décharge et quelques services :

- En ⭐ : 350 habitants après 1 an, 1 000 après 3 ans (scénario 2 réussi au mois 37), puis plateau vers 1 100 sans parcs ni densité plus forte (bonheur 40, poubelles qui débordent loin de la décharge). Budget positif (+540 L$/mois).
- En ⭐⭐, le joueur automatique dépense tout son argent en routes avant de poser les zones : il faut construire petit au début.
- Épidémie (scénario 4, ⭐) : sans rien faire, 19 % de morts ; en fermant écoles et parcs, 4 % ; il faut en plus des lits d'hôpital pour passer sous 3 %.

## Images

Voir `gemini/PROMPTS-GEMINI.md` : planche de style, puis maisons, commerces, industries (3 densités × 3 niveaux), équipements 1 × 1, 2 × 2 et 3 × 3, icône. Fond magenta, chaque bâtiment posé sur le losange d'une **image guide** (`guide-1x1-x3.png`, `guide-2x2-x2.png`, `guide-3x3.png`). Le sol, les routes, les tuyaux, les lignes et les voitures restent dessinés par le code.

## Sprites des bâtiments

- `gemini/cut.py` découpe chaque planche (`PLANCHES` : fichier → taille en cases et noms), retire le fond magenta (avec détourage doux), trouve la **dalle** de chaque bâtiment (pointe du bas, puis remonte le bord gauche et le bord droit jusqu'aux coins, au niveau du sol), met le sprite à l'échelle pour que la dalle fasse `taille × 256 px`, et écrit `img/b/<nom>.webp` + `img/b/sprites.json`. `python3 cut.py --debug` dessine la dalle trouvée dans `gemini/debug/`.
- Noms : zones `R|C|I` + densité + `-` + niveau (ex. `R2-3`), équipements = leur clé dans `T` (`coal`, `hospital`, `castle`…). `trees` et `pines` sont prêts mais pas encore utilisés (les arbres de la carte restent dessinés par le code).
- Dans `index.html`, `SPR` (entre `//SPR-START` et `//SPR-END`) recopie `sprites.json` : `[largeur, hauteur, x de la pointe du bas, cases, pente]`. `sprite(k,x,y)` pose la pointe du bas de la dalle sur le coin bas de la case et corrige légèrement la hauteur selon la pente mesurée. Sans image chargée, le jeu dessine les anciens blocs.
- Bâtiment abandonné : sprite en gris (`ctx.filter`). Aperçu de construction : sprite transparent sur la case. Les cartes d'outils montrent l'image du bâtiment.
- **Après chaque modification** : incrémenter `VERSION` dans `city/sw.js`.

## Icônes et avatars (v7)

- 16 avatars dessinés (`img/av/<id>.webp`, les mêmes que Lili Parc et les Gardiens : princesse, chevalier, fée, sorcier, astronaute, pirate, héros, ninja, licorne, chaton, chiot, renard, panda, lapin, grenouille, dragon). Les joueurs créés avec un avatar emoji sont convertis à l'affichage (`AV_OLD` → `AVID`, même ordre).
- Icônes (`img/ui/`, copiées de `liliparc/img/ui` et `gardiens/img/ui`, fonction `ic(nom)`) : habitants (joueurs), argent, humeur 1 à 4, vitesse (play, vitesse, pause), vue (longue-vue), budget (sac-argent), stats (hausse), objectifs, crise (ambulance), infos, menu, routes (bus), eau (goutte), déchets (poubelle), services (secours), loisirs (espaces-verts), démolir, règles, plein écran, recommencer, trophée, cadenas, supprimer, nouveau joueur (libre). Zones, électricité et spéciaux utilisent les sprites des bâtiments.

## Questions ouvertes

- Transports en commun (bus, métro) pour une 2e version ?
- Classement entre joueurs, comme dans les Gardiens ?
- Inondations et digues ?

## Historique des versions

- **v31 (19/12)** — virages des voitures, bus et trams en segments droits (`carPose`) : la voiture va tout droit dans sa file jusqu'au croisement des files, puis repart tout droit dans la nouvelle direction (demi-tour : avance, traverse, repart). Avant, la courbe faisait avancer les véhicules en biais dans chaque carrefour, avec une image qui ne peut regarder que dans 4 directions : ils paraissaient de travers. L'image suit maintenant exactement le segment parcouru.
- **v30 (19/12)** — image Gemini du parking à étages (`sources/parking.jpg`, sprite `parking`).
- **v29 (19/12)** — 🅿️ parking à étages (onglet Transports, dès 1 500 hab., 3 000 L$, 2 × 2, près d'une route) : les clients des magasins à 6 cases s'y garent (moitié moins de voitures autour des commerces) et les routes autour ont 30 % de place en plus ; mais à 3 cases autour, les maisons poussent mal (−60 %), le bonheur baisse (−12) et la valeur du terrain aussi. Livia prévient si des maisons sont à côté d'un parking. Test : 3 parkings près des commerces, bouchons de 8 % à 5 %. 
- **v28 (19/12)** — images Gemini du bus et du tram (`sources/bus-tram.jpg`, découpée en deux moitiés pour `cut_objets.py` : `car-7-f/b` bus, `car-8-f/b` tram, échelle 0,2). Les voitures laissent plus de place derrière un bus ou un tram. Les véhicules sont aussi chargés avec `?v=taille`.
- **v27 (19/12)** — images Gemini de l'arrêt de bus et de la station de tram (`sources/bus-tram-arrets.jpg`, sprites `busstop`, `tramst`) ; l'onglet Transports a l'image de l'arrêt.
- **v26 (19/12)** — image Gemini de la centrale nucléaire (`sources/centrale-nucleaire.jpg`, sprite `nuke`).
- **v25 (19/12)** — transports en commun, centrale nucléaire, habitants qui fuient la pollution :
  - onglet 🚌 **Transports** : 🚏 arrêt de bus (dès 1 000 hab., 200 L$, près d'une route, portée 5 cases : −35 % de voitures pour les maisons autour), 🚋 ligne de tram (dès 2 500 hab., 60 L$/case : une avenue avec rails, `S.road = 3`), 🚉 station de tram (900 L$, à côté d'une ligne, électricité, portée 8 cases : −60 % de voitures). Part de la voiture par maison (`b.share`), stats « 🚌 Bus et tram : x % des trajets ». Des bus roulent parmi les voitures (`k = 7`), des trams sur les rails (`k = 8`, 2 par station). Entretien compté dans « Routes et transports ».
  - ☢️ **centrale nucléaire** (dès 3 000 hab., 40 000 L$, 2 000 MW, 3 × 3, un peu de pollution autour : les habitants n'aiment pas vivre à côté).
  - **pollution et habitants** : sur une case de maisons polluée (> 15), les maisons poussent et se remplissent de plus en plus lentement (presque plus au-delà de 50), et se vident si c'est très pollué. Les arbres protègent mieux (jusqu'à −60 % de pollution). Livia prévient quand des maisons sont trop polluées. Le conseil « bouchons » propose les bus et le tram quand ils sont débloqués.
  - en attendant les images Gemini (étape 14), bus, tram, arrêts et centrale sont dessinés en blocs de couleur.
- **v24 (17/12)** — deux nouveaux monuments : Statue de la Liberté (`liberty`, sur son île, 3 000 hab.) et Burj Khalifa (`burj`, environ deux fois la hauteur de la Tour Eiffel, 4 500 hab.). Images `sources/statue-liberte.jpg` et `sources/burj-khalifa.jpg`.
- **v23 (15/12)** — vraie cause des voitures de travers : sur la planche Gemini, la vue de face du cabriolet, du 4×4 et de la camionnette (`car-4/5/6-f`) regarde vers le bas à gauche, pas à droite comme les 3 autres ; elles sont retournées dans l'autre sens (`FRONTL`).
- **v22 (15/12)** — ponts : une route sur la rivière devient un pont dessiné par le code (`drawBridge`) : tablier surélevé avec rampes vers les berges, face en pierre avec une arche, ombre sur l'eau, garde-corps en bois (celui de devant passe devant les voitures, pas de garde-corps sur un carrefour). Les voitures montent sur le tablier (`bridgeLift`).
- **v21 (15/12)** — mise à jour automatique : quand l'app revient au premier plan (et toutes les 30 min), elle cherche une nouvelle version ; si elle s'installe, la partie est sauvegardée et la page se recharge (`controllerchange`). Le numéro de version est affiché en bas du ☰ Menu.
- **v20 (15/12)** — voitures qui roulaient de côté : celles qui attendaient dans un bouchon s'arrêtaient au milieu du virage, où l'image pouvait déjà montrer la direction de sortie. Elles attendent maintenant tout droit, avant le carrefour, tant que la sortie n'est pas libre ; l'image suit la direction d'arrivée puis celle de sortie (et de côté au milieu d'un demi-tour).
- **v19 (15/12)** — supermarché (C2-1) redessiné (`sources/supermarche-C2-1.jpg`) : 4 étages, toute la largeur de la case.
- **v18 (15/12)** — tours de bureaux (commerces de densité forte) redessinées une par une (`sources/tour-C3-1..3.jpg`) : bleue 10 étages, verte 15 étages avec dôme, gratte-ciel doré en gradins avec flèche.
- **v17 (14/12)** — correctif : les sprites des bâtiments sont chargés avec `?v=<largeur>x<hauteur>` (`SPV`), pour qu'une ancienne image restée en cache ne soit jamais étirée aux mesures d'une nouvelle (les tours de la v16 s'affichaient avec les anciennes images).
- **v16 (14/12)** — tours d'habitation (densité forte) redessinées une par une, en portrait (`sources/tour-R3-1..3.jpg`) : larges comme leur case et plus hautes que les immeubles de densité moyenne. `gemini/spr2html.py` recopie `sprites.json` dans `SPR`.
- **v15 (14/12)** — virages des voitures : dans chaque case, la voiture suit une courbe de l'entrée à la sortie (virage arrondi, plus de saut d'une file à l'autre) et se tourne selon sa direction réelle ; la case suivante est choisie dès l'entrée sur la voie (`carPose`).
- **v14 (14/12)** — la barre d'outils et la bande des cartes d'outils prennent seulement la largeur de leurs boutons : leur partie vide, en bas à droite, ne bloque plus les clics sur la carte.
- **v13 (09/12)** — voitures en file : chacune garde ses distances sur sa voie et attend au carrefour si la case suivante est pleine (plus de voitures empilées dans les bouchons) ; affichée sur la case la plus en avant ; un peu plus petites, voies plus écartées, 220 au plus.
- **v12 (09/12)** — bosquets (plusieurs arbres par case) en plus des arbres seuls.
- **v11 (09/12)** — voitures Gemini (6 modèles) qui roulent sur les routes.
- **v10 (09/12)** — arbres Gemini (6 sortes) sur la carte.
- **v9 (09/12)** — ordre de dessin corrigé pour les grands bâtiments (un bâtiment de s cases se dessine au début de la diagonale x + y + s − 1 : ceux devant lui, à gauche comme à droite, passent bien devant) ; arbres et fleurs à planter contre la pollution.
- **v8 (08/12)** — une seule ville par joueur avec 7 quêtes dans le jeu ; fermes et nourriture locale ; monuments (Atomium, Colisée, Tour Eiffel, Sagrada Família) et tourisme. Images Gemini (`atomium`, `tour-eiffel`, `colisee`, `sagrada-familia`, `fermes-cultures`, `fermes-elevage`).
- **v7 (08/12)** — avatars et icônes dessinés repris de Lili Parc et des Gardiens.
- **v6 (08/12)** — on peut se déplacer avec un outil choisi (glisser vite), appui long pour tracer ; Lili City dans le menu Détente de lilirobot.com.
- **v5 (08/12)** — début de partie plus facile : l'électricité suit les routes, maisons plus rapides, aide de démarrage sur l'entretien.
- **v4 (08/12)** — vues ⚡ et 💧 : vert = branché, rouge = pas branché, légende en haut.
- **v3 (07/12)** — bâtiments Gemini (23 planches, 41 sprites), icône de l'application, manifeste et mode hors connexion ; losanges 64 × 36.
- **v2 (07/12)** — angle de vue aligné sur la planche de style Gemini : losanges 64 × 37 au lieu de 64 × 32.
- **v1 (draft, 07/12)** — moteur isométrique, 64 × 64 cases, routes et avenues, zones R C I en 3 densités et 3 niveaux, électricité, eau et tuyaux, déchets, services, loisirs, trafic avec bouchons et taxe voitures, budget, emprunt, PIB, épidémie, incendies, 6 scénarios, 3 niveaux, joueurs, vues, statistiques.

