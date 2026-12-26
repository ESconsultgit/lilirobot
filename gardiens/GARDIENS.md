# 🏰 Les Gardiens de Lili — documentation du jeu

> Tower defense pour enfants. Les Chipeurs veulent atteindre le château de la **princesse Lili**. Dans le château, **Ellie** (robot vert) et **Livia** (robot rose) ont mis au point la défense : elles placent les **gardiens**, de petites créatures mignonnes qui évoluent quand on les améliore.
> Inspiration de gameplay : [PokéPath TD](https://pokepathtd.io/) (l'idée, pas l'identité : toutes les créatures sont originales).

- **Adresse prévue** : https://lilirobot.com/gardiens/ (installable sur téléphone, hors connexion, comme Lili Parc)
- **Code** : `gardiens/index.html` (tout le jeu tient dans ce fichier), `gardiens/sw.js` (hors connexion), `gardiens/manifest.webmanifest`, `gardiens/img/` (images du jeu), icônes `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` (dessinées par Gemini : la princesse Lili devant son château avec Braisou, Gouttine et Feuillou)
- **Statut** : en ligne (v7). Images Gemini : château, princesse Lili, les 10 gardiens (3 formes chacun), les 6 Chipeurs, le Chef des Chipeurs, les 3 grands boss les 3 fonds de maps et l'icône de l'application sont intégrés. Toutes les images Gemini sont en place.

_Ce document est à mettre à jour à chaque évolution du jeu._

## Étapes du projet

1. ✅ **Conception** : ce document.
2. ✅ **Draft jouable** avec des formes simples (ronds de couleur et emojis) — à tester et à équilibrer.
3. ✅ **Prompts Gemini** : `gardiens/gemini/PROMPTS-GEMINI.md` (avec les images guides des maps et les images de référence d'Ellie et Livia).
4. ✅ **Assemblage** : les images remplacent les formes, le chemin est calé sur chaque fond de map.
5. ✅ **Vidéo de lancement** générée par Gemini (voir [plus bas](#vidéo-de-lancement)).

## L'histoire

Le méchant **Grognon** et sa bande de **Chipeurs** veulent entrer dans le château de la princesse Lili (pour lui chiper sa couronne et son goûter). La princesse, en robe de princesse, regarde depuis son château ; Ellie et Livia sont à ses côtés et donnent les conseils dans les bulles.

Pas de violence : un Chipeur touché assez de fois **éclate en petites étoiles** et rentre chez lui (« … s'enfuit ! » pour les boss).

## Démarrer

- **Vidéo de lancement** à chaque ouverture du jeu, en plein écran, avant « Qui joue ? ». Elle démarre sans le son (les navigateurs bloquent le son tant qu'on n'a pas touché l'écran) : bouton **🔇 Activer le son** en bas à gauche, ou toucher la vidéo. Bouton **Passer ⏭** en bas à droite. Si la vidéo ne se charge pas en 6 secondes (hors connexion), le jeu démarre directement.
- Écran **« Qui joue ? »** : chaque joueur ou joueuse a sa partie (prénom, avatar, niveau), sauvegardée dans le navigateur du téléphone.
- À la première partie, Ellie et Livia racontent l'histoire et on **choisit son premier gardien** parmi Braisou, Gouttine et Feuillou, puis on le fait glisser sur la map.
- Écran **🗺️ Choisis ton monde** : progression de chaque monde, mondes suivants verrouillés tant que le précédent n'est pas réussi.

## Les mondes et les vagues

| Monde | Décor | Nouveaux méchants | Grand boss (vague 50) |
|---|---|---|---|
| 🌸 1. La Prairie fleurie | prairie, fleurs, arbres | Chipeur (vague 1), Fusée (3), Costaud (6) | La Grosse Taupe Grognon |
| ❄️ 2. La Forêt enneigée | sapins, neige | + Casqué (2), Volant (5) | Le Yéti Ronchon |
| 🌋 3. Le Volcan | roches, lave, cristaux | + Fantôme (3) | Le Dragon de Grognon |
| 🛸 5. La Cité du Futur | ville futuriste, néons ; chemin en **spirale** jusqu'au château au centre ; **portées ÷ 2** | tous | Le Robot Grognon (armure 1,2 × PV) |
| 🐸 4. Le Marais enchanté | marais, nénuphars, roseaux ; **deux chemins** au milieu (un Chipeur sur deux prend l'autre) | tous | La Reine Grenouille Grognon (armure 0,5 × PV) |

- Chaque monde compte **50 vagues**. Il faut les réussir toutes pour débloquer le monde suivant. Un monde réussi peut être rejoué depuis la vague 1 (pour gagner des L$).
- **Chef des Chipeurs** (mini-boss) aux vagues 10, 20, 30 et 40 ; **grand boss** du monde à la vague 50.
- Toutes les 5 vagues (hors boss) : une **ruée de Fusées**.
- Le **château** a des **cœurs** (selon le niveau). Chaque Chipeur qui arrive enlève 1 cœur, un boss 5. À 0, la partie est perdue.
- **Lancer les vagues** : bouton ▶ **Vague N**, ou 🔁 **Auto** qui enchaîne les vagues toutes seules (2,5 s entre deux vagues). Vitesse ×1, ×2, ×3 et ⏸ Pause.
- **Points de reprise** (tous les cœurs reviennent) : perdu jusqu'à la vague 25 → on reprend à la **vague 1** ; perdu entre les vagues 26 et 49 → on reprend à la **vague 25** ; perdu à la **vague 50** (le grand boss) → on recommence la vague 50 autant de fois qu'il faut. Réglage : `CFG.CHECKPOINT`.

## L'argent et la progression

- Les **LiliDollars (L$)** se gagnent en battant les méchants, avec un bonus à chaque vague réussie (et grâce à Sousou).
- Ils servent à **acheter** certains gardiens et à les **améliorer**. Placer un gardien est gratuit.
- **Tout est gardé**, même après une défaite : LiliDollars, gardiens et améliorations. Perdre ne fait jamais perdre ce qu'on a gagné : on s'améliore et on réessaie.
- La partie est sauvegardée à la fin de chaque vague (une vague interrompue recommence).

## Les gardiens

On commence avec **1 gardien parmi 3** (Braisou, Gouttine ou Feuillou). Les autres s'obtiennent de deux façons :

| Comment | Gardiens |
|---|---|
| 🛒 **Achat en LiliDollars** | les 2 gardiens de départ non choisis (150 L$ chacun), Sousou (400 L$), Zapic (700 L$), Givrou (1 200 L$) |
| 👑 **Libérés par le Chef des Chipeurs** (la première fois qu'on le bat) | Plumo (monde 1, vague 20), Rocaillou (monde 1, vague 40), Étoilette (monde 2, vague 20), Lunette (monde 2, vague 40) |

**La liste des gardiens** (bouton **🛡️ Gardiens** en bas à gauche, qui affiche aussi « placés / places ») s'ouvre par-dessus la map et montre les 10 gardiens :
- gardien de l'équipe : en couleur, avec ses étoiles et son niveau (pâle s'il est déjà sur la map) ;
- gardien à acheter : grisé avec son prix (surligné en jaune quand on a assez de L$) ; le toucher ouvre la fenêtre d'achat ;
- gardien prisonnier : sombre, avec 🔒 et le monde-vague du boss qui le libère.

**Glisser-déposer** : on fait glisser un gardien de la barre du bas vers un **emplacement** (cercle ➕ près du chemin, 14 par map ; cercles sombres sur la neige pour bien les voir) ; pendant le glisser, sa portée s'affiche sur l'emplacement visé. Sur la map, on fait glisser un gardien vers un autre emplacement pour le déplacer (si l'emplacement est pris, les deux gardiens échangent leur place), ou vers la barre du bas pour le rentrer au château. Un simple toucher sur un gardien ouvre sa fiche ; toucher un cercle libre propose les gardiens disponibles. Chaque gardien est unique et ne se place qu'une fois par map.

**Nombre de gardiens sur la map** selon le niveau : **8** (⭐), **6** (⭐⭐), **5** (⭐⭐⭐) au départ. On peut **acheter des places** en touchant le compteur 🛡️ (le **+** devient rose quand on a assez de L$) : en ⭐ 2 000 puis 10 000 L$, en ⭐⭐ 50 000 puis 200 000 L$, en ⭐⭐⭐ **200 000 puis 500 000 L$**. Les places achetées sont gardées pour toujours, dans tous les mondes, avec un **plafond** par niveau : **10** (⭐, tous les gardiens), **8** (⭐⭐), **7** (⭐⭐⭐). Réglages : `SLOT_MAX`, `SLOT_PRICE`. Le compteur 🛡️ au début de la barre du bas l'affiche (en rose quand c'est plein). Quand c'est plein, il faut rentrer un gardien au château pour en placer un autre : on choisit son équipe selon les méchants du monde. Les gardiens au château peuvent quand même être améliorés.

| | Gardien | Élément | Pouvoir | Dégâts | Portée | Tirs/s |
|---|---|---|---|--:|--:|--:|
| 🔥 | **Braisou** | feu | grosses boules de feu sur un seul méchant, brûlure (25 % des dégâts par seconde pendant 2 s) | 14 | 150 | 0,9 |
| 💧 | **Gouttine** | eau | jets d'eau rapides, éclaboussure autour (rayon 50, 50 % des dégâts) | 6 | 150 | 2,2 |
| 🌿 | **Feuillou** | plante | lianes qui ralentissent de 30 % pendant 1,2 s | 8 | 150 | 1,1 |
| ⚡ | **Zapic** | électricité | éclair qui saute sur 3 méchants (−20 % à chaque saut ; +1 saut par évolution) | 9 | 150 | 1,0 |
| ❄️ | **Givrou** | glace | flocons qui ralentissent de 55 % pendant 1,6 s, en zone | 3 | 150 | 1,1 |
| 🌬️ | **Plumo** | vent | rafale qui fait reculer les méchants à portée (chacun au plus une fois toutes les 3 s, 5 s pour les boss) | 3 | 140 | 0,5 |
| 🪨 | **Rocaillou** | roche | rocher en zone (rayon 70), casse les casques | 22 | 120 | 0,5 |
| ⭐ | **Étoilette** | étoile | voisins proches +25 % de vitesse (+10 % par évolution) ; seule à voir les Fantômes, elle les démasque pour tous | 4 | 150 | 1,2 |
| 🌙 | **Lunette** | lune | tir de très loin sur le méchant qui a le plus de PV | 28 | 270 | 0,45 |
| 🧪 | **Gloupi** | poison | boule de gelée qui empoisonne la cible (et un peu autour) : 35 % des dégâts par seconde pendant 4 s, s'ajoute jusqu'à 3 fois, **passe sous l'armure** ; libéré par le Chef des Chipeurs (monde 3, vague 20) ; évolue aux niveaux 22 et 65 | 6 | 140 | 1,0 |
| 🪙 | **Sousou** | pièce | n'attaque pas : fait gagner des LiliDollars à chaque vague | — | — | — |

Valeurs de départ (niveau 0). La map fait 1 600 × 900 unités.

### Fiches techniques des gardiens

Toucher un gardien (sur la map ou dans la barre du bas) ouvre sa **fiche**, une petite fenêtre sur le côté : la map reste visible, avec le gardien en grand à côté (dans l'en-tête sur téléphone). Sa **portée** est dessinée sur la map : cercle blanc = portée actuelle, pointillés jaunes = portée après une amélioration 🎯 de plus (la fiche affiche aussi « 227 → 235 »). Deux onglets : **⬆️ Améliorer** (jauges, cible) et **📋 Fiche technique** : son rôle, ses dégâts par tir, ses tirs par seconde, ses **dégâts par seconde**, sa portée, son effet spécial, ce contre quoi il est fort ou faible, une astuce, son évolution suivante et ses améliorations. Aux niveaux ⭐⭐ et ⭐⭐⭐, elle montre aussi son efficacité **contre l'armure** et **contre la vie**, la jauge **🔨 Anti-armure** (casse-armure) et le choix de sa **cible**. Sur téléphone à l'horizontale, la fiche passe en deux colonnes pour tenir sans faire défiler.

| Gardien | Rôle | Contre l'armure | Contre la vie | Fort contre | Faible contre |
|---|---|--:|--:|---|---|
| 🔥 **Braisou** | dégâts sur la vie, brûlure | ×0,5 | ×1,4 | Costauds, Fusées, Chef des Chipeurs (armure cassée) | armures |
| 💧 **Gouttine** | rouille les armures, zone | ×1,3 | ×0,8 | groupes, Casqués | boss |
| 🌿 **Feuillou** | ralentit | ×0,4 | ×1,1 | Fusées, Costauds | armures, Volants |
| ⚡ **Zapic** | casse-armure, plusieurs méchants | ×1,6 | ×0,9 | Casqués, Dragon, groupes | un boss seul |
| ❄️ **Givrou** | ralentit beaucoup, zone | ×0,7 | ×1,0 | Fusées, groupes, boss | Volants |
| 🌬️ **Plumo** | fait reculer | ×0,3 | ×1,0 | tous ceux qui marchent | Volants, armures |
| 🪨 **Rocaillou** | casse-armure, zone | ×2,5 | ×0,7 | Casqués, Grosse Taupe, Dragon | sans armure ; lent |
| ⭐ **Étoilette** | soutien, seule à voir les Fantômes | ×0,8 | ×1,0 | Fantômes (elle les démasque), aide ses voisins | petits dégâts |
| 🌙 **Lunette** | tir de très loin | ×1,0 | ×1,25 | boss, Costauds | groupes ; lente |
| 🪙 **Sousou** | tirelire | — | — | rapporte des L$ à chaque vague | n'attaque pas, prend une place |

**Cible** (⭐⭐ et ⭐⭐⭐, sauf Plumo et Sousou) : 🏃 **le premier** (le plus avancé sur le chemin, par défaut), 💪 **le plus costaud** (le plus de vie + armure ; par défaut pour Lunette) ou 🛡️ **les armures** (les méchants qui ont encore une armure d'abord). Le choix est gardé pour chaque gardien.

### Bonus et malus des maps

Le décor aide ou gêne certains gardiens (tous les niveaux). Dans la barre du bas, un ▲ vert ou un ▼ rouge signale le bonus ou le malus de la map en cours ; la fiche l'explique.

| Map | Bonus | Malus |
|---|---|---|
| 🌸 Prairie fleurie | Feuillou +25 % de puissance et +10 % de portée (les plantes poussent bien) ; Plumo +15 % de portée (le vent souffle loin) ; Zapic +10 % de puissance (l'orage) | — |
| ❄️ Forêt enneigée | Gouttine +25 % de portée (l'eau glisse sur la neige) ; Givrou +30 % de puissance (le froid) ; Lunette +10 % de portée (nuits claires) | Braisou −15 % de puissance (la neige éteint son feu) |
| 🌋 Volcan | Braisou +30 % de puissance (le feu est chez lui) ; Rocaillou +20 % de puissance et +10 % de portée (des rochers partout) | Givrou −25 % de puissance (la glace fond) ; Gouttine −15 % de portée (l'eau s'évapore) |

### Armure (⭐⭐ et ⭐⭐⭐)

- Les **Casqués** (armure = 1,2 × leurs PV), la **Grosse Taupe Grognon** (casque de mineur, 0,8 × PV) et le **Dragon de Grognon** (écailles, 1 × PV) ont une **armure**.
- Elle s'affiche en **barre bleue** au-dessus de la barre de vie verte, et c'est **elle qui diminue en premier** : tant qu'elle n'est pas cassée, le méchant ne perd pas de vie.
- Chaque coup touche l'armure avec l'efficacité « contre l'armure » du gardien (× la jauge Casse-armure : +6 % par amélioration), puis la vie avec son efficacité « contre la vie ». Quand l'armure casse au milieu d'un coup, le reste du coup passe sur la vie. « Armure cassée ! » s'affiche, et le Casqué montre un 💥.
- Au niveau ⭐ **rien ne change** pour les plus jeunes : pas de barre d'armure, le casque des Casqués divise simplement les dégâts par 2 et Rocaillou le casse. Toutes les efficacités valent ×1.

### Améliorer et évoluer

- Toucher un gardien ouvre sa fiche, avec trois jauges : **💪 Puissance** (×1,12 par amélioration, max 100), **🎯 Portée** (+4 %, max 25), **⏱️ Vitesse** (×1,035, max 40), plus **🔨 Casse-armure** (+6 % contre l'armure par amélioration, max 40) aux niveaux ⭐⭐ et ⭐⭐⭐. Sousou n'a qu'une jauge : **💰 Pièces**.
- Le **niveau** du gardien est le nombre total d'améliorations. Une amélioration coûte **12 × 1,09^niveau** L$, quelle que soit la jauge.
- Chaque gardien **évolue à son rythme** (forme 2 « grand », puis forme 3 « super »). Chaque évolution donne ×1,35 de dégâts, +8 % de portée et +10 % de vitesse, avec un écran « Waouh ! … évolue ! ».

| Gardien | Forme 2 | Forme 3 |
|---|--:|--:|
| 🪙 Sousou | niveau 15 | niveau 45 |
| 🌬️ Plumo | 18 | 50 |
| 💧 Gouttine | 20 | 55 |
| 🔥 Braisou | 20 | 60 |
| ⭐ Étoilette | 20 | 60 |
| ⚡ Zapic | 22 | 65 |
| 🌿 Feuillou | 25 | 70 |
| ❄️ Givrou | 25 | 70 |
| 🪨 Rocaillou | 30 | 80 |
| 🌙 Lunette | 30 | 80 |

- L'onglet **📋 Fiche technique** montre les **3 évolutions** côte à côte avec le niveau de chacune ; la forme actuelle est en surbrillance (cadre jaune), les autres sont grisées.

## Prochaine vague

- Entre deux vagues, un **bandeau** en haut de la map montre les méchants de la prochaine vague avec leur nombre (ex. « Vague 20 : 🦇×5 🐻×1 … »).
- Le toucher (ou le bouton **👀 Vague** à droite) ouvre le détail : nombre total, pastilles (Chef des Chipeurs ou grand boss, ruée de Fusées, volants, fantômes, armures), puis une carte par méchant avec son nombre, sa vie, son armure, sa vitesse, sa particularité et **les gardiens bons contre lui**. Bouton « ▶ Lancer » pour démarrer la vague.
- Les vagues sont toujours les mêmes pour un monde et un numéro de vague donnés (tirage fixe) : ce qu'on voit est exactement ce qui va arriver. Réglages : `FOE_INFO` (texte et gardiens conseillés).

## Les méchants : les Chipeurs

| | Méchant | PV de base | Vitesse | Récompense | Particularité |
|---|---|--:|--:|--:|---|
| 😠 | **Chipeur** | 20 | 55 | 3 | normal |
| 💨 | **Fusée** | 10 | 105 | 2 | petit et très rapide |
| 🐻 | **Costaud** | 75 | 34 | 7 | lent, beaucoup de PV |
| ⛑️ | **Casqué** | 35 | 50 | 5 | casque : en ⭐, dégâts ÷2 sauf Rocaillou qui casse le casque ; en ⭐⭐ et ⭐⭐⭐, **armure** = 1,2 × ses PV |
| 🦇 | **Volant** | 24 | 72 | 4 | vole : ni ralenti ni repoussé |
| 👻 | **Fantôme** | 30 | 58 | 5 | invisible : seule **Étoilette** le voit ; dès qu'elle le touche, il se **transforme en vrai méchant** visible par tous (« Démasqué : … ! ») : un simple Chipeur en ⭐, une surprise en ⭐⭐ et ⭐⭐⭐ (Chipeur, Fusée, Costaud, Casqué ou Volant, avec sa vie et son armure). Réglage : `GHOST_INTO` |
| 😤 | **Chef des Chipeurs** | 40 × Chipeur | 28 | 40 | mini-boss, enlève 5 cœurs |
| 👑 | **Grand boss** | 120 × Chipeur | 28 | 120 | un par monde, enlève 5 cœurs |

- PV : PV de base × 2, puis multipliés par **1,075 à chaque vague** ; les récompenses par **1,07**. Le monde 2 commence comme la vague 46 du monde 1, le monde 3 comme la vague 91.
- Nombre de méchants par vague : **10 + vague × 0,9** (10 à la vague 1, 55 à la vague 50).
- Les boss ne subissent que la moitié des ralentissements et 40 % du recul (une rafale de Plumo toutes les 5 s au plus).

## Niveaux de jeu

Chaque joueur choisit un niveau en créant son joueur ; il ne change plus ensuite (anti-triche, depuis la v48) :

| Niveau | Pour qui | Différence |
|---|---|---|
| ⭐ Petit gardien | dès 6 ans | méchants avec −40 % de PV, 30 cœurs, 8 gardiens sur la map |
| ⭐⭐ Gardien malin | dès 8 ans | réglages normaux, 20 cœurs, 6 gardiens sur la map |
| ⭐⭐⭐ Grand gardien | dès 10 ans | méchants avec +40 % de PV, 10 cœurs, 5 gardiens sur la map |

Équilibrage (25/11, avec l'armure) testé avec un joueur automatique qui place les meilleurs gardiens permis et dépense tout son argent sur eux : en ⭐⭐⭐ il perd 1 fois dans le monde 1, 1 fois dans le monde 2 et 17 fois dans le monde 3 (il faut améliorer et bien choisir son équipe), et les grands boss arrivent jusqu'au château ; en ⭐⭐ il perd 3 fois dans le monde 3 ; en ⭐ rien ne change, c'est confortable. Un enfant, qui dépense moins bien, rencontrera plus de murs. Avant, un Plumo bien amélioré repoussait le boss en continu (il n'avançait presque pas) : c'est corrigé.

## Conseils d'Ellie et Livia

Bulle en bas à gauche de la map (on la ferme en la touchant). Chaque conseil n'apparaît qu'une fois : faire glisser son premier gardien, lancer la vague, premier gardien qu'on peut acheter, mode Auto (vague 3), premier cœur perdu, premiers Casqués, Volants et Fantômes. Les annonces de boss reviennent à chaque fois.

## Écran et téléphone

- Téléphone **à l'horizontale** : infos à gauche (cœurs, L$, vague, monde, joueur), map 16:9 au centre, boutons à droite. En portrait, Livia demande de tourner le téléphone.
- Dessin net à toutes les tailles (jusqu'à ×3 de densité de pixels). L'écran reste allumé pendant le jeu ; quand on quitte l'app pendant une vague, le jeu se met en pause.
- **Mode test** : ajouter `#dev` à l'adresse affiche trois boutons (+ argent, vague +5, gagner la vague).

## Classement

- Toucher un joueur ouvre **sa fiche** : ses mondes (vague atteinte dans chacun), ses Chipeurs chassés, ses boss battus et tous ses gardiens avec leur forme (★) et leur niveau.
- Bouton **🏆 Classement** dans le menu ☰, dans ⚙️ Menu et sur l'écran « Qui joue ? ». Il faut internet pour le voir ; le jeu continue de marcher sans.
- Un classement **par niveau** (⭐, ⭐⭐, ⭐⭐⭐), pour que ce soit juste. Deux tris : **🗺️ Le plus loin** (le meilleur monde et la meilleure vague réussie, « Monde 3 · vague 32 » ou « Monde 2 réussi ! ») et **😠 Chipeurs chassés** (total des méchants battus à ce niveau). Ta ligne est surlignée en rose.
- Le score est envoyé à l'ouverture d'une partie, à la fin de chaque vague et quand on réussit un monde. Seuls le **prénom** et l'**avatar** partent sur le serveur, avec un identifiant au hasard propre à chaque partie (`P.uid`). Rien n'est envoyé en mode test (`#dev`).
- Les parties créées avant le classement reprennent leur progression (vague atteinte, mondes réussis) dans leur niveau actuel ; les Chipeurs chassés comptent à partir de la version 38.
- Serveur : `api/score.php` (PHP 8.4 + SQLite sur l'hébergement OVH), base dans `api/data/scores.sqlite` (dossier interdit d'accès par `.htaccess`, pas dans git). `GET api/score.php?diff=2&by=prog|kills` donne les 100 premiers. Le serveur garde le meilleur de chaque joueur et vérifie les valeurs (prénom de 14 caractères max, avatars de la liste). Stats dans la sauvegarde : `P.st[niveau] = {best:{monde:vagues réussies}, kills, bosses}`. `prog` = monde × 100 + vagues réussies (plafond 950). Colonnes `team` (gardiens : id, niveau, forme, forme de Prismi) et `best` (vagues réussies par monde) ajoutées automatiquement à la base.

## Réglages techniques

Constantes en haut du script de `index.html` :

- `SPEC` : fiche technique de chaque gardien (efficacité contre l'armure `arm` et contre la vie `life`, rôle, forces, faiblesses, astuce) ; `KIND_G` relie le type de tir au gardien ; `TARGETS` : les choix de cible. `BIOME` : bonus et malus de chaque map (`pw` puissance, `rg` portée, avec la phrase d'explication). Armure des méchants : `armorK` dans `FOES` et dans les boss de `WORLDS` (× leurs PV).
- `EVO` : niveaux d'évolution de chaque gardien.
- `CFG` : argent de départ, nombre de vagues, croissance des PV et des récompenses, prix et effets des améliorations, maximums des jauges, niveaux d'évolution.
- `DIFF` (niveaux de jeu), `GUARD` (gardiens), `SHOP` (prix des gardiens à acheter), `BOSS_GIFT` (gardiens libérés par les boss), `BENCH_ORDER` (ordre de la barre du bas), `FOES` et `INTRO` (méchants et vague d'apparition), `WORLDS` (chemin `path` de chaque monde, boss), `MINIBOSS`.
- **Emplacements** : calculés automatiquement le long du chemin (`genSpots`). Quand les fonds de map de Gemini arriveront, on les fixera à la main si besoin.
- **Fonds de maps** : `img/map-1|2|3.webp` (1 920 × 1 080, dessinés par Gemini), affichés par `buildBg()` ; le décor dessiné par le code ne sert plus que pendant le chargement. Le tracé `path` de chaque monde a été recalé sur le chemin dessiné. Dans le monde 3, le chemin descend tout près du bord droit : le château y est réduit à 82 % (`cs:0.82` dans `WORLDS`) pour ne pas le cacher.
- **Images** : `ART` liste les gardiens qui ont leurs images (`img/g/<id>-<forme>.webp`, 320 px) ; les autres restent en ronds de couleur. Château : `img/chateau.webp`, placé par `CASTLE` (sa porte, à 27 % de la largeur et 82 % de la hauteur, est au bout du chemin, en x = 1 390). Princesse : `img/princesse-contente|inquiete|victoire.webp` (« Qui joue ? », annonces de boss, défaite, victoire).
- **Méchants** : `img/f/<type>.webp` (chipeur, fusee, costaud, casque, volant, fantome, chef), dessinés de profil tournés vers la droite ; le jeu les retourne quand ils vont vers la gauche. Un Casqué dont le casque est cassé affiche 💥. Grands boss : `img/f/boss-taupe|yeti|dragon.webp` ; la taupe et le dragon sont dessinés tournés vers la gauche, ce qu'indique `FOE_FACE` pour que le jeu les tourne dans le bon sens.
- **Préparer une image Gemini** : `python3 gemini/cut.py <source.jpg> <green|magenta|blue> <nombre de personnages> <taille max> <sorties…>` retire le fond uni, découpe la planche en personnages et enregistre des `.webp`. Les originaux sont gardés dans `gemini/sources/`. Si des personnages se chevauchent en colonnes (un volant au-dessus d'un autre), utiliser `gemini/cut_blobs.py` (mêmes arguments), qui sépare par taches et retire aussi les ombres vert foncé.
- Sauvegardes : `gardiens-profiles` (liste des joueurs), `gardiens-<id>` (partie de chaque joueur), `gardiens-last`.
- **Après chaque modification** : incrémenter `VERSION` dans `gardiens/sw.js` et mettre à jour ce document.
- **Mise en ligne** : en ligne sur lilirobot.com/gardiens/ et dans le menu Détente du site (ligne dans `JEUX`, `assets/menu.js`).

## Liste des images pour Gemini

Style commun : **dessin animé mignon**, couleurs vives, contours doux, gros yeux. On génère d'abord une **planche de style** (quelques gardiens et un Chipeur ensemble) et on la donne en référence à chaque prompt suivant, pour que tout se ressemble.

Gemini ne sait pas faire de vrai fond transparent : chaque personnage est demandé **sur un fond uni d'une seule couleur** (précisée dans chaque prompt), que je retire ensuite.

| Image | Nombre | Format | Notes |
|---|--:|---|---|
| Planche de style | 1 | 1920 × 1080 | référence pour toutes les autres images |
| Princesse Lili | 3 | 1024 × 1024 | contente, inquiète, victoire (pour les bulles et les écrans) |
| Château de Lili | 1 | 1024 × 1024 | vu de 3/4, Lili au balcon avec Ellie et Livia (donner les images d'Ellie et Livia à Gemini) |
| Gardiens | 10 × 3 formes = 30 | 1024 × 1024 chacun | vue de 3/4 face, même cadrage d'une forme à l'autre ; Sousou peut n'avoir qu'une forme |
| Chipeurs | 6 + Chef des Chipeurs | 1024 × 1024 | vus de côté, tournés vers la droite (le code les retourne) |
| Boss | 3 | 1024 × 1024 | Grosse Taupe Grognon, Yéti Ronchon, Dragon de Grognon |
| Fonds de maps | 3 | 1920 × 1080 | vue de dessus ; je fournis une **image guide** avec le chemin et le château tracés, à donner à Gemini pour qu'il dessine le décor autour du même chemin |
| Icône de l'application | 1 | 1024 × 1024 | Lili devant son château |

Total : environ **49 images**. Les gardiens s'affichent aussi en petit (40 px) dans la barre du bas : ils doivent rester reconnaissables en tout petit (silhouette simple, couleur dominante bien marquée). Les projectiles (boules de feu, flocons, éclairs) et les effets sont dessinés par le code.

## Vidéo de lancement

**`gardiens/video/lancement.mp4`** — https://lilirobot.com/gardiens/video/lancement.mp4 (30 s, 1 280 × 720, avec musique et bruitages). Générée par Gemini Omni en 3 plans de 10 s (le château en danger, les gardiens entrent en jeu, le grand boss et la victoire) avec les prompts de `gemini/PROMPTS-GEMINI.md`. Le titre « Les Gardiens de Lili » et l'adresse lilirobot.com/gardiens sont ajoutés par-dessus dans les 4 dernières secondes (`gemini/video/titre.png`, police Baloo 2). Original sans titre : `gemini/sources/video-lancement-gemini.mp4`. Elle passe au démarrage du jeu (`showIntro()`). Elle n'est pas mise en cache hors connexion (`sw.js` laisse passer les `.mp4` vers le réseau).

## Questions ouvertes

- Les noms des gardiens et des méchants sont-ils validés ?
- Faut-il des badges, comme dans Lili Parc ?
- Ajouter d'autres mondes plus tard (plage, château de Grognon) ?

## Historique des versions

- **v0 (draft)** — 3 mondes de 50 vagues, 10 gardiens avec 3 jauges et 2 évolutions, 6 méchants + boss, recrutement après les boss, points de reprise, mode Auto, vitesse ×3, niveaux de jeu, joueurs. Formes simples en attendant les images.
- **v2** — premières images Gemini : château (au bout du chemin, qui s'arrête maintenant en x = 1 390 ; chemin du monde 3 retouché), princesse Lili dans les fenêtres, Braisou, Gouttine et Feuillou dans leurs 3 formes.
- **v3** — images de Zapic, Givrou et Plumo (3 formes chacun).
- **v4** — images de Rocaillou, Étoilette, Lunette et Sousou ; images des 6 Chipeurs et du Chef des Chipeurs, qui se tournent dans le sens de la marche.
- **v5** — images des 3 grands boss (Grosse Taupe Grognon, Yéti Ronchon, Dragon de Grognon).
- **v6** — fonds de maps Gemini pour les 3 mondes, chemins recalés dessus, château plus petit dans le monde 3.
- **v7** — icône de l'application (Gemini) ; toutes les images du jeu sont en place.
- **v8** — vidéo de lancement (`video/lancement.mp4`).
- **v9** — la vidéo de lancement passe au démarrage du jeu, avec les boutons « Activer le son » et « Passer ».
- **v10** — équilibrage : vagues plus longues (10 + vague × 0,9 méchants), PV de base × 2, boss plus costauds (40 et 120 Chipeurs), croissance des PV et des prix revue ; nombre de gardiens sur la map limité selon le niveau (8 / 6 / 5) ; Plumo ne peut plus bloquer un méchant en continu ; emplacements sombres sur la map neige.
- **v11** — armure (barre bleue qui diminue en premier) pour les Casqués, la Grosse Taupe et le Dragon en ⭐⭐ et ⭐⭐⭐ ; efficacité de chaque gardien contre l'armure et contre la vie ; jauge Casse-armure ; choix de la cible ; fiche technique complète de chaque gardien. Le niveau ⭐ ne change pas.
- **v12** — fiche plus petite sur le côté avec le gardien en grand, portée dessinée sur la map (actuelle et après une amélioration), onglets Améliorer / Fiche technique ; bonus et malus des maps selon le gardien.
- **v13** — évolutions plus lentes et propres à chaque gardien (ex. Braisou 20 et 60, Feuillou 25 et 70, Rocaillou 30 et 80) ; les 3 évolutions affichées dans la fiche technique, la forme actuelle en surbrillance.
- **v14** — Fantômes : seule Étoilette les voit (elle vise d'abord ceux qui sont cachés) ; dès qu'elle en touche un, il est visible pour tous. Lunette ne les voit plus.
- **v15** — fiche sans défilement sur téléphone : deux colonnes (à gauche le gardien, son rôle, le bonus de la map, les onglets ; à droite les jauges et la cible, ou les évolutions et les chiffres), l'astuce n'apparaît que sur grand écran ; « Casse-armure » s'appelle « Anti-armure » dans la fiche.
- **v16** — la fiche garde la même taille entre les onglets Améliorer et Fiche technique (les deux sont dans la page, l'un caché).
- **v17** — nouveaux points de reprise : vague 1 jusqu'à la vague 25, puis vague 25, et le grand boss de la vague 50 se rejoue sans reculer.
- **v18** — fiche redessinée : en-tête (image, nom, rôle, forme et niveau, boutons 🏰 Rentrer et ✕ Fermer), barre de progression vers l'évolution, bonus de la map en pastille, onglets « Améliorer / Infos » en contrôle segmenté ; 4 cartes d'amélioration (toute la carte est le bouton, valeur actuelle → après), cible en contrôle segmenté ; infos : 3 évolutions, 4 chiffres en tuiles, effet, armure/vie, fort/faible ; pied fixe avec tes L$ et le prix d'une amélioration. Tient sans défilement sur téléphone.
- **v19** — aperçu de la prochaine vague : bandeau en haut de la map et fenêtre détaillée (méchants, nombre, vie, armure, vitesse, gardiens conseillés).
- **v20** — dégâts de zone bien visibles : onde de choc qui s'étend jusqu'au bord de la zone touchée (disque coloré, bord lumineux, second anneau, éclaboussures) pour Gouttine (bleu), Givrou (bleu glacé), Rocaillou (brun) ; rafale de Plumo avec des traits de vent qui tournent. Réglage : `WAVE_STYLE`.
- **v21** — places sur la map à acheter (plafond 10 / 8 / 7) ; les Fantômes démasqués se transforment en vrai méchant (Chipeur en ⭐, surprise en ⭐⭐ et ⭐⭐⭐).
- **v22** — places plus chères selon le niveau (⭐⭐⭐ : 200 000 puis 500 000 L$).
- **v23** — la map prend tout l'écran ; tout flotte par-dessus : infos (monde, cœurs, L$, vague) en haut à gauche, prochaine vague toujours affichée en haut au milieu (le bouton 👀 Vague est supprimé), menu déroulant ☰ en haut à droite (Auto, vitesse, pause, équipe, menu), ▶ Vague en bas à droite, et la liste des gardiens qui s'ouvre avec le bouton 🛡️ Gardiens en bas à gauche.
- **v24** — barre du haut sans chevauchement : la bulle d'infos et le bandeau de la vague sont côte à côte (le bandeau se réduit si la place manque), le menu ☰ garde sa place à droite.
- **v25** — monde 4 « Le Marais enchanté » avec deux chemins (débloqué après le Volcan) ; nouveau gardien Gloupi (poison qui passe sous l'armure), libéré au monde 3 vague 20 ; bonus du marais (Gloupi, Feuillou, Zapic ; malus Braisou). 
- **v26** — images Gemini du monde 4 : fond du Marais enchanté (chemins recalés dessus), Gloupi dans ses 3 formes, la Reine Grenouille Grognon.
- **v27** — barre du haut plus compacte : le bandeau de la vague ne montre plus que les méchants et leur nombre (le numéro de vague est dans les infos), argent abrégé dans les infos (7,9 M, 823 k).
- **v28** — sur un écran plus large que la map (téléphone), les gardiens s'affichent dans les bandes noires à gauche (compteur 🛡️ et 6 gardiens) et à droite (les autres) : ils ne cachent plus les emplacements et sont toujours visibles ; le bouton 🛡️ Gardiens n'apparaît que quand il n'y a pas de bandes assez larges.
- **v29** — bandes sur les côtés (téléphone) : à gauche, le compteur 🛡️ puis tous les gardiens dans une colonne qui défile en boucle (glisser vers le haut ou le bas = défiler, glisser vers la map = placer, toucher = fiche) ; à droite, les méchants de la vague, en boucle aussi, et un toucher ouvre leur fiche (vie, armure, vitesse, cœurs, particularité, gardiens conseillés). Le bandeau de vague du haut est masqué dans ce mode.
- **v30** — fiche ouverte : toucher un autre gardien (colonne, liste ou map) ou un autre méchant affiche directement sa fiche à la place ; toucher ailleurs la ferme. Avec les colonnes sur les côtés, la fiche reste entre les deux colonnes.
- **v31** — l'application installée charge toujours la dernière version de la page (plus de vieille version gardée en cache par le téléphone) ; numéro de version affiché dans le menu ☰ ; la fiche ne se ferme plus qu'avec ✕ ou un toucher sur un endroit vide de la map.
- **v32** (version 37) — halo autour des gardiens sur la map (contour blanc lumineux + lueur à la couleur du gardien) pour bien les voir sur les maps foncées (Volcan, Marais).
- **v33** (version 38) — 🏆 **Classement** partagé entre tous les téléphones (menu ☰, ⚙️ Menu et « Qui joue ? ») : un classement par niveau (⭐, ⭐⭐, ⭐⭐⭐), trié par « 🗺️ Le plus loin » (meilleur monde et vague atteints) ou « 😠 Chipeurs chassés ». Seuls le prénom et l'avatar sont envoyés. Les parties d'avant reprennent leur progression dans le niveau actuel.
- **v34** (version 39) — changer son prénom et son avatar : bouton ✏️ à côté de chaque joueur dans « Qui joue ? », et « ✏️ Prénom et avatar » dans ⚙️ Menu. La partie et la place dans le classement sont gardées (le classement prend le nouveau nom).
- **v35** (version 41) — 16 avatars dessinés par Gemini (`img/av/<id>.webp` : princesse, chevalier, fée, sorcier, astronaute, pirate, héros, ninja, licorne, chaton, chiot, renard, panda, lapin, grenouille, dragon) ; les anciens avatars emoji sont convertis automatiquement (`AV_OLD`). 16 icônes Gemini pour les menus et les infos (`img/ui/<nom>.webp`, fonction `ic()`) : lancer, Auto, vitesse, pause, équipe, menu, classement, mondes, joueurs, plein écran, prochaine vague, modifier, LiliDollars, cœurs, château, vague. Sources : `gemini/sources/avatars.jpg`, `gemini/sources/icones.jpg`.
- **v36** (version 42) — écran « Choisis ton monde » redessiné : une carte par monde avec la miniature de la map et son château (`img/map-N-mini.webp`, 640 × 360), un bord à la couleur du monde, son numéro, ✅ quand il est réussi, une barre de progression (dorée quand c'est fini) et la vague en cours ; les mondes verrouillés sont en gris avec un cadenas. Couleurs : `WORLD_COL`.
- **v37** (version 43) — le grand boss de chaque monde en bas à droite de sa carte, qui dépasse un peu de la miniature (tourné vers la gauche) ; en silhouette noire tant que le monde est verrouillé.
- **v38** (version 44) — nouveau gardien **Prismi** 💎 (2 500 L$) qui se métamorphose : il n'évolue pas avec les niveaux, mais chaque monde réussi donne une pierre magique (Prairie → Pierre végétale, Forêt enneigée → Pierre de glace, Volcan → Pierre de feu, Marais → Pierre poison) qui lui ouvre une forme : Végétal (lianes qui ralentissent), Glacé (flocons en zone), Flamme (boules de feu qui brûlent), Toxique (poison sous l'armure). On choisit sa forme dans sa fiche, entre deux vagues. Chaque forme reprend le tir, l'efficacité armure/vie et les bonus de map du gardien du même élément, un peu plus forts. Les mondes déjà réussis donnent leurs pierres tout de suite. Réglages : `MORPH`, `STONE`.
- **v39** (version 45) — images Gemini de Prismi (`img/g/prismi-base|plante|glace|feu|poison.webp`) et des 4 pierres magiques (`img/ui/pierre-plante|glace|feu|poison.webp`), dans sa fiche et dans le message de victoire. Sources : `gemini/sources/prismi.jpg`, `gemini/sources/pierres.jpg` (la forme poison, violette, a été détourée avec un seuil magenta plus strict).
- **v40** (version 46) — badges Gemini (`img/ui/medaille|cadenas|couronne|etoile.webp`, source `gemini/sources/badges.jpg`) : médaille qui se balance sur les mondes réussis (à la place du ✅), cadenas doré sur les mondes verrouillés et sur les formes de Prismi pas encore gagnées. La couronne et l'étoile sont prêtes pour plus tard.
- **v41** (version 47) — nouveau gardien **Hypnou** 🌀 (psy), libéré par le Chef des Chipeurs au monde 3, vague 40. Il ne tire pas : il **endort** un méchant à portée pendant 3 s (un seul à la fois depuis la v45) (il s'arrête, 💤 au-dessus ; les boss dorment 40 % du temps ; un méchant réveillé ne peut pas être rendormi pendant 1,5 s), et tous les gardiens dans son cercle (portée 190, cercle violet en pointillés sur la map) font **×2 de dégâts** (« ×2 » affiché à côté d'eux). Sa jauge 💪 devient 💤 Sommeil (+3 % de durée par amélioration) ; chaque évolution ajoute 0,5 s (niveaux 25 et 70).
- **v42** (version 48) — images Gemini d'Hypnou dans ses 3 formes (`img/g/hypnou-1|2|3.webp`, source `gemini/sources/hypnou.jpg`) ; sa jauge Vitesse affiche le temps entre deux sorts.
- **v43** (version 49) — monde 5 **La Cité du Futur** 🛸 (débloqué après le Marais) : le chemin tourne en **spirale** jusqu'au château, au centre de la map, posé sur la plateforme ronde (château réduit à 70 %) ; tout est si serré que **toutes les portées sont divisées par 2** (`rgK:0.5`, rappelé dans la fiche de chaque gardien). Bonus : Zapic +30 % de puissance, Étoilette +20 % de portée ; malus : Gouttine −15 % de puissance. Grand boss : Le Robot Grognon (armure 1,2 × PV). Les méchants y ont 15 % de leur vie normale (`hpK`), sinon le monde est impossible.
- **v44** (version 50) — images Gemini du monde 5 : fond de la Cité du Futur (`img/map-5.webp`, chemin recalé dessus, château au centre de la plateforme) et Le Robot Grognon (`img/f/boss-robot.webp`). L'écran des mondes défile maintenant à l'horizontale (on fait glisser les cartes) et s'ouvre sur le monde à jouer.
- **v45** (version 51) — Hypnou moins puissant : **un seul sort à la fois** (il endort un méchant, attend qu'il se réveille, puis 1 s de pause avant le suivant) ; sommeil de 3 s au départ, **5 s au plus** ; plus de jauge Vitesse ni Anti-armure pour lui. Les gardiens boostés ×2 par Hypnou ont un **halo rouge qui pulse** (et « ×2 » en rouge). Réglages : `PSY_MAX`, `PSY_PAUSE`.
- **v46** (version 52) — classement corrigé et détaillé : le serveur bloquait la progression au monde 4 (plafond 450) ; il accepte maintenant les mondes suivants. Chaque ligne affiche le monde et la vague atteinte (« Monde 5 · vague 28/50 », « Monde 4 · 50/50 ✅ »). Toucher un joueur ouvre **sa fiche** : niveau de jeu, place, Chipeurs chassés, boss battus, sa progression dans chacun des mondes, et tous ses gardiens avec leur forme et leur niveau (Prismi avec sa forme actuelle). Le jeu envoie aussi l'équipe après chaque amélioration ou achat.
- **v47** (version 53) — **reprendre sa partie sur un autre téléphone**, comme dans Lili Parc : ⚙️ Menu → 📤 Envoyer ma partie affiche un QR code (Android : le scanner avec l'appareil photo de l'autre téléphone) et un code à copier (iPhone : l'envoyer par message, puis « Qui joue ? » → 📥 J'ai un code). On choisit ensuite de la mettre en nouveau joueur ou de remplacer un joueur. Le code (« GL1. », partie compressée, environ 500 caractères) garde tout : gardiens, améliorations, LiliDollars, mondes, places achetées, et la même place au classement. `qrcode.js` est copié de Lili Parc.
- **v48** (version 54) — anti-triche : le **niveau** (⭐, ⭐⭐, ⭐⭐⭐) se choisit à la création du joueur et **ne se change plus** (⚙️ Menu l'affiche avec un 🔒 ; pour un autre niveau, on crée un nouveau joueur). Une partie où l'on a utilisé les boutons du mode test (`#dev` : + argent, vague +5, gagner la vague) est marquée (`P.dev`) et n'est plus jamais envoyée au classement.
- **v49** (version 55) — remise à zéro d'un joueur qui triche, depuis le serveur : son prénom dans `$RESET_NAMES` (`api/score.php`) efface ses lignes du classement, et son téléphone efface sa partie à sa prochaine connexion (même prénom, avatar et niveau, tout recommence ; message « Partie remise à zéro »). Chaque prénom n'est traité qu'une fois (fichier `data/reset-<prénom>.done`). Premier joueur remis à zéro : hardy07 (27/11).
- **v50** (version 57) — anti-triche par la console du navigateur (sur PC) : tout le jeu est enfermé dans une fonction, ses variables (partie `P`, `G`, gardiens, réglages) ne sont plus accessibles depuis la console ; seules les fonctions des boutons sont visibles, et elles vérifient ce qu'on leur demande (monde débloqué, gardien possédé, prix…). Chaque partie enregistrée porte un **sceau** (`_s`, calculé sur L$, gardiens, améliorations, mondes…) : une partie modifiée dans le stockage du navigateur ou par un code de transfert trafiqué est détectée, marquée (`P.dev`) et ne compte plus pour le classement (message « Partie modifiée »). Les jauges ne dépassent jamais leur maximum, et le serveur refuse un niveau de gardien au-dessus de 205. Pour les tests en local (fichier ouvert depuis l'ordinateur), `window.__T()` donne accès à l'état du jeu.
- **v51** (version 58) — monde 5 rééquilibré : testé avec un joueur automatique et **tous les gardiens au maximum** (niveau 205, 7 places), il restait bloqué vague 29 en ⭐⭐⭐ et vague 35 en ⭐⭐ (la vie des méchants continue de grimper d'un monde à l'autre alors que les améliorations ont un maximum, et les portées y sont divisées par 2). Les méchants du monde 5 ont maintenant **15 % de leur vie** (`hpK:0.15` dans `WORLDS`) : le joueur automatique le termine en ⭐⭐⭐ en partant de gardiens niveau 140–175 (2 défaites), alors qu'à 20 % il bloquait encore vague 48. La progression déjà faite est gardée.
- **v52** (version 59) — **dernière vague = le grand boss tout seul** (plus aucun autre méchant) ; s'il arrive au château, la vague est perdue d'un coup (tous les cœurs), et on recommence juste la vague 50. Sa vie a été revue (`CFG.BOSS_SOLO` 0,3 ; `bossK` 0,35 pour le Robot Grognon) et testée avec le joueur automatique, mondes 1 à 5 en ⭐⭐⭐. **Pierre électrique** gagnée au monde 5 : Prismi Électrique (éclair qui saute sur 3 méchants, comme Zapic). **Gardiens légendaires** 👑 : ils n'évoluent pas, ne font pas de dégâts, **ne prennent pas de place** (un seul à la fois, en plus des places) et renforcent tous les gardiens de la map : **Ourdor** (ours à l'armure d'or, +25 % casse-armure ; au niveau ⭐ plus aucun casque ne gêne), gagné en réussissant le monde 5 ; **Pingoroi** (pingouin au trident, +25 % de dégâts), gagné après 10 000 Chipeurs chassés (tous niveaux) ; **Aiglor** (aigle d'argent et d'or, +25 % de portée), gagné en réussissant le **Portail des Rêves**. Ce monde intermédiaire (✨, après le monde 5, visible seulement une fois le monde 5 réussi) n'a qu'**une vague : les 5 grands boss en même temps** sur une route en zigzag ; il faut déplacer ses gardiens pendant la vague. Vie des 5 boss : `CFG.PORTAL_HP` 0,12 (passé par le joueur automatique avec des gardiens au maximum). En attendant les images Gemini, les légendaires sont en ronds de couleur, Prismi Électrique garde l'image de la forme normale et le portail est dessiné par le code (`guide-map-6.png` prête).
- **v53** (version 60) — image Gemini d'**Ourdor** (`img/g/ourdor-1.webp`, source `gemini/sources/ourdor.jpg` ; le halo jaune du fond a été retiré, la lueur dorée vient du jeu). Les légendaires sont dessinés plus grands que les autres gardiens sur la map.
- **v54** (version 61) — image Gemini de **Pingoroi** (`img/g/pingoroi-1.webp`, source `gemini/sources/pingoroi.jpg`). Nouveau script `gemini/cut_aura.py` pour détourer les légendaires entourés d'un halo (remplissage depuis les bords à travers le vert et le halo, arrêté par le contour ; zones à garder en option, ex. le diamant du trident).
- **v55** (version 62) — image Gemini d'**Aiglor** (`img/g/aiglor-1.webp`, source `gemini/sources/aiglor.jpg`, `cut_aura.py … green`). Les 3 légendaires ont leur image.
- **v56** (version 63) — fond Gemini du **Portail des Rêves** (`img/map-6.webp` et sa miniature, source `gemini/sources/map-6.jpg`) : le chemin dessiné tombe exactement sur le tracé du jeu.
- **v57** (version 64) — images Gemini de **Prismi Électrique** (`img/g/prismi-elec.webp`) et de la **pierre électrique** (`img/ui/pierre-elec.webp`), source `gemini/sources/prismi-elec.jpg`. Toutes les images des nouveautés (légendaires, Portail, Prismi Électrique) sont en place.
- **v58** (version 65) — Portail des Rêves animé : les anneaux arc-en-ciel du portail tournent et pulsent (`drawPortal`), et les 5 grands boss **sortent du portail** un par un (le chemin commence au portail, `portalAt`), en tournoyant et en grandissant, avec un éclat et « … sort du portail ! ».
- **v59** (version 67) — **Monde 6 : la Cité des Ponts** 🌉 (2e partie du jeu, ouvert dès que le monde 5 est réussi) : **100 vagues**, points de reprise toutes les 25 vagues (25, 50, 75), Capitaine des Chipeurs toutes les 10 vagues, le Dragon des Eaux seul à la vague 100. **Eau sur la map** : les emplacements dans l'eau (goutte bleue 💧) refusent les gardiens électriques (Zapic, Prismi Électrique). Bonus : Gouttine +30 % puissance et +10 % portée, Givrou +15 % ; malus : Braisou −20 %. **Chipeurs des mers** (images Gemini) : Chipeur Pirate, Fusée Jet-Ski, Costaud Scaphandrier (petite armure), Chevalier des Mers (grosse armure), Mouette Masquée (vole), Fantôme des Brumes, Capitaine des Chipeurs. Difficulté réglée avec le joueur automatique (`dFrom:140`, `dStep:0.6`) : avec des gardiens au maximum et les 3 évolutions ultimes, il passe ; un peu moins forts (puissance 85), il bloque vers la vague 90. **Évolution ULTIME** (4e forme, images Gemini) de Braisou, Gouttine et Feuillou : 150 000 000 L$, dans la fiche du gardien en forme super une fois le monde 6 ouvert ; **dégâts ×2** (portée et vitesse inchangées). **Sousou** rapporte moins (+8 % par amélioration au lieu de 35 % ; environ 2 × la prime de vague au niveau 100, au lieu de 8 ×). Classement : progression codée monde × 1000 + vagues (conversion automatique des anciens scores).
- **v60** (version 68) — fond Gemini de la **Cité des Ponts** (`img/map-7.webp`, source `gemini/sources/map-7.jpg`) : chemin et zones d'eau recalés sur le dessin (5 emplacements sur 14 sont dans l'eau).
- **v61** (version 69) — image Gemini du **Dragon des Eaux** (`img/f/boss-dragon-eau.webp`), sur la carte du monde 6 et à la vague 100 ; emplacements dans l'eau mieux visibles (cercle bleu plein avec 💧). Toutes les images du monde 6 sont en place.
- **v62** (version 70) — monde 6 plus dur : vie des Chipeurs +0,5 % par vague (`dStep` 0,666), Dragon des Eaux +20 % (`bossK` 1,2). **Vie des boss** visible : barre sous leur image dans la colonne de droite et encadré en bas de la map (image, nom, armure, vie) ; une barre de vie tout en haut de la map passe sous le méchant (la barre d'infos la cachait). **Prismi** : la pierre de glace devient la **pierre d'eau** (forme Prismi Aqua, jets d'eau en zone comme Gouttine ; les parties en forme Glacé passent en Aqua). **Super pierres** : chaque forme évolue une fois (dégâts ×2, « Super Prismi … ») quand on réussit son monde : eau = monde 6 (déjà là), feu = monde 7, puis plante, poison, électricité = mondes 8, 9, 10 (`SUPER`).
- **v63** (version 71) — 24 nouvelles icônes Gemini (`img/ui/…`, source `gemini/sources/icones2.jpg`) à la place des emojis visibles : étoiles des niveaux, couronne, bouclier/armure, cœur/vie, cartes d'amélioration (puissance, portée, anti-armure, sommeil), onglets Améliorer/Infos, cibles, rentrer au château, réussi, envoyer/recevoir une partie, supprimer, recommencer, vague en cours, bravo, fort/faible, Chipeurs chassés.
- **v64** (version 72) — miniatures des maps à la place des emojis des mondes (barre d'infos, classement, fiche des joueurs, fiches des gardiens, prochaine vague, victoire ; `wImg`). Nouveau gardien **Copi** ☁️ (image Gemini `img/g/copi-1.webp`) : il imite un autre gardien au choix (fiche, entre deux vagues) et prend ses pouvoirs à 80 % de sa puissance ; il n'évolue pas et suit les améliorations du gardien imité ; un petit badge du gardien imité s'affiche sur la map. Gagné en réussissant le monde 7 (à venir).
- **v65** (version 73) — images Gemini de **Prismi Aqua** et **Super Prismi Aqua** (`img/g/prismi-eau.webp`, `prismi-eau-super.webp`) ; correction de la taille des icônes dans l'encadré de vie des boss.
- **v66** (version 74) — images Gemini des formes Super de Prismi : Flamme, Végétal, Toxique, Électrique (`img/g/prismi-<forme>-super.webp`, source `gemini/sources/prismi-super.jpg`) ; elles s'affichent quand la super pierre du monde correspondant est gagnée.
- **v67** (version 75) — fiche de Prismi qui ne sort plus du cadre sur téléphone : rangée des 6 formes compacte (noms courts, la forme Super en doré), cartes d'amélioration qui se resserrent. Guide de la map du monde 7 prêt (`gemini/guide-map-8.png`).
- **v68** (version 77) — **Monde 7 : le Soleil** ☀️ (après la Cité des Ponts) : 100 vagues, Chipeurs des mers, fond Gemini (`img/map-8.webp`), boss **Le Phénix Grognon** (`img/f/boss-phenix.webp`, vie +20 %). **Les gardiens d'eau et de glace ne peuvent pas jouer** (tirs `splash` et `ice` : Gouttine, Givrou, Prismi Aqua, Copi qui les imite) : grisés dans la liste, refusés sur la map. Bonus : Braisou +40 %, Zapic +10 % ; malus : Feuillou −20 %. Réussir le monde donne la **Super Pierre de feu** (Super Prismi Flamme). **Copi** est libéré en réussissant le monde 6 (v69). Difficulté `dFrom:125` (le joueur automatique, gardiens au maximum et sans eau ni glace, bloque vers la vague 91 avec 120).
- **v94** (version 105) — iPhone / iPad : plus de zoom (viewport `maximum-scale=1, user-scalable=no`, `touch-action:manipulation`, gestes de pincement bloqués) et retour automatique à la taille normale si un zoom arrive quand même (`visualViewport.scale` > 1).
- **v93** (version 104) — Empereur durci : `EMP_HP` 9 → 12 (bot équipe max immobile : 81 % du chemin, gagné de justesse ; 13 = impossible).
- **v92** (version 103) — Le Portail du Chaos 🌀 (id 12, `duo:true`, 6 vagues), ouvert après l'Orage : vagues 1–5 = les 10 grands boss 2 par 2 (`CFG.DUO_HP` 3,5 × √bossK), vague 6 = l'Empereur des Chipeurs (`EMP_HP` 9, armure ×2,5), caché « ??? » (silhouette `boss-mystere`) tant qu'il n'est pas sorti (`P.seenEmp`). Chaque vague est un point de reprise. Map = celle du Portail des Rêves redécorée (château sombre de Gemini effacé et piste redessinée à la main). Bot (équipe au max, immobile) : 0 défaite, duos 9 → 64 %, Empereur 64 %.
- **v91** (version 102) — Nouveau gardien Zibzib ⚡ (`zibzib`, kind `zap`) libéré à la vague 50 de l'Orage : 4,2 tirs/s de base → 20,1/s au maximum, chaque tir sur un Chipeur au hasard (pas de choix de cible). +20 % à l'Orage. Formes : Zibzib → Zibzoum → Zibzeus (images `sources/zibzib-a.jpg` et `-b.jpg`).
- **v90** (version 101) — Monde 10 (id 11) l'Orage Électrique ⚡, le monde final : chemin en éclairs, gardiens d'eau interdits (`ban:['splash']`), Chipeurs de l'orage (volt, pile, cuivre, paratonnerre, nuage, eclair) + Golem Batterie rare, Roi de l'Orage des Chipeurs, boss Voltax le hamster (armure ×2, bossK 2,6). Zapic +30 % / +10 % portée, Givrou −15 %. Bot (niv. ~175, sans Psychéroa ni dragon) : dFrom 146 bloqué vague 84, 138 bloqué 95, **134** gagné avec 6 défaites, boss à 90 %. Super pierre électrique au monde 10.
- **v89** (version 100) — Colonne de droite coupée sur téléphone à encoche : la taille de la map tient compte des marges de sécurité (`safe-area`), et chaque colonne prend la place réelle de son côté.
- **v88** (version 99) — `catchUpGifts()` : un gardien à libérer dont la vague est déjà dépassée (monde réussi, meilleure vague ou partie en cours au-delà) est donné au chargement ou en entrant dans le monde.
- **v87** (version 98) — Nouveau gardien Psychéroa 🐸 (`grenou`, poison-plante) libéré à la vague 50 du Labo Toxique : un gros coup par Chipeur (`frogged`), puis 12 % du coup toutes les 2 s (passe sous l'armure) et −30 % de vitesse pour toujours (−15 % boss, pas les volants). Plante (+20 % vitesse en Jungle) et +20 % puissance au Labo. Formes : Psychéroa → Psychédéroa → Grand Chaman Psychéroa.
- **v86** (version 97) — Écrans presque carrés (Z Fold 8 ouvert 4:3, tablettes 4:3) : gardiens en haut, méchants en bas (`G.tb`), la map prend toute la largeur ; défilement horizontal des bandes, glisser vers le bas pour poser un gardien.
- **v85** (version 96) — Grands écrans (tablettes, Z Fold ouvert) : les colonnes gardiens / méchants restent toujours sur les côtés (`sideW` 64–120 px), plus jamais la barre par-dessus la map.
- **v84** (version 95) — Choix du départ redessiné : cartes avec la mini-map, la barre et le % du palier, et une carte boss (image du boss sur fond violet et doré).
- **v83** (version 94) — Monde 9 (id 10) le Labo Toxique ☣️ : chemin en serpent, Chipeurs toxiques (tox, fiole, baril, hazmat, ailetox, gaztox) + Golem Toxique rare, Savant Fou des Chipeurs, boss Venomos (armure ×2, bossK 2,2). Biome : Gloupi +30 %, Toxigon +20 %, Feuillou/Chênou −15 %. Bot (niv. ~175) : dFrom 140 → gagné avec 2 défaites, boss à 68 %. Super pierre poison au monde 9.
- **v82** (version 93) — Carnivora : armure ×3 (`armorK` 3). Monde déjà réussi : au toucher de sa carte, choix du départ (début, paliers 25/50/75, juste le boss) via `worldStart`/`startAt`.
- **v81** (version 92) — Jungle testée au bot (gardiens niv. ~175 au départ, `sim9.py`) : dFrom 138 → 22 défaites, 130 → 3 défaites (gagné, boss à 42 % du chemin), 124 → 0. Réglé à **130**.
- **v80** (version 91) — Jungle allégée : `dFrom` 150 → 138 (fin du monde à d≈204, comme la fin du monde 6 ; la vague 87 a ~2,4× moins de vie).
- **v79** (version 90) — Pause : toucher l'écran pour reprendre. Glandou renommé Chênou. Chaque forme d'évolution a son nom (`FNAME`, `gName()`) : fiche, équipe, évolution, galerie.
- **v78** (version 88) — Monde 8 (id 9) la Jungle Carnivore : 100 vagues, boucle avec pont, Chipeurs de la jungle (liane, graine, mousse, ecorce, feuille, pollen) + Golem de Pierre rare (armure ×2,6), Chef de la Jungle, boss Carnivora (bossK 1,56). Biome : plantes (Feuillou, Glandou, Prismi Végétal) +20 % de vitesse, les autres −10 %. Glandou (gland → ado au téléphone → grand chêne) libéré à la vague 50. Super pierre plante au monde 8. Cap prog serveur 99999.
- **v77** (version 87) — Équipe en plein écran : liste, fiche du gardien (grande image à gauche) et onglets Améliorer / Infos / Évolution, retour ⬅️ vers l'équipe. Depuis la map, la petite fiche reste (Évolution ouvre la galerie plein écran).
- **v76** (version 86) — Évolutions déplacées : onglet ✨ Évolution dans la fiche de chaque gardien (Équipe ou map), plein écran avec les formes en grand ; bouton du menu retiré.
- **v75** (version 85) — Le dragon arrive au niveau 0 (correction des dragons déjà reçus) ; menu ☰ → 🖼️ Évolutions : galerie plein écran des gardiens possédés, formes atteintes en couleur, les autres en ombre, plein écran au toucher.
- **v74** (version 84) — Dragon gagné au monde 7 : choix définitif Flamigon (feu) ou Toxigon (poison), 3 formes (évolue aux niveaux 60 et 130), arrive avec les niveaux du gardien de départ. Gids `dragofeu`/`dragopoison`.
- **v73** (version 83) — Phénix Grognon +30 % de vie (`bossK` 1,2 → 1,56).
- **v72** (version 82) — points de reprise : une fois la vague 25, 50 ou 75 atteinte, on ne retombe plus en dessous (perdre à la vague 75 fait reprendre à la 75, et non à la 50).
- **v71** (version 81) — la barre d'infos du haut devient presque transparente quand un gardien est dessous ; les colonnes qui défilent ne reviennent plus au milieu toutes seules (pas de mise à jour pendant 2,5 s après un défilement, et aucune si rien n'a changé) ; le nombre de méchants passe toujours devant leur image.
- **v70** (version 80) — cartes d'amélioration qui restent dans le cadre sur petit écran (le + ne dépasse plus ; valeurs plus compactes, « +234%→+240% »).
- **v69** (version 79) — Copi libéré en réussissant le monde 6. **Chipeurs de feu** sur le Soleil (images Gemini, source `gemini/sources/chipeurs-feu.jpg`) : Chipeur Braise, Fusée Comète, Costaud Magma (petite armure), Chevalier Forgeron (grosse armure), Chauve-souris Flamme (vole), Fantôme Fumée, et le mini-boss Chef Volcan ; même force que les Chipeurs des mers (`INTRO_FEU`, `FOE_SET`).
- **v1** — glisser-déposer des gardiens (barre du bas → map, map → map avec échange, map → barre pour les rentrer) ; gardiens achetés en LiliDollars ou libérés par les boss (remplace le choix après chaque boss) ; « joueur » au lieu de « joueuse » dans le jeu (un copain peut jouer aussi).
