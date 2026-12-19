# 🎨 Lili City — prompts Gemini

Prompts pour générer les bâtiments du jeu avec Gemini (Nano Banana). Ils sont **en anglais**, comme pour les Gardiens : Gemini respecte mieux les consignes techniques (fond uni, cadrage, « no text »).

## Avancement

- ✅ Étape 1 — planche de style (`sources/planche-de-style.jpg`, validée le 07/12)
- ✅ Étape 2 — maisons (3 images)
- ✅ Étape 3 — commerces (3 images)
- ✅ Étape 4 — industries (3 images)
- ✅ Étape 5 — petits équipements 1 × 1 (3 images)
- ✅ Étape 6 — équipements 2 × 2 (5 images)
- ✅ Étape 7 — grands équipements 3 × 3 (6 images)
- ✅ Étape 8 — icône de l'application

Total : **24 images**. Le sol (herbe, rivière), les routes, les tuyaux, les lignes électriques et les voitures restent dessinés par le code : ils se raccordent toujours bien.

## Méthode

1. **Une conversation Gemini par étape**, dans l'ordre. La **planche de style** passe en premier et on la refait jusqu'à ce qu'elle plaise : elle fixe le style de tout le reste.
2. À chaque prompt, **joindre deux images** : la planche de style validée (Image 1) et l'**image guide** indiquée (Image 2). Les guides sont dans `city/gemini/` :
   - `guide-1x1-x3.png` : 3 losanges d'une case (3 bâtiments côte à côte) ;
   - `guide-2x2-x2.png` : 2 losanges de 2 × 2 cases ;
   - `guide-3x3.png` : 1 losange de 3 × 3 cases.
   Pour la planche de style elle-même, il n'y a que le guide.
3. **Le point le plus important : l'angle de vue doit être exactement celui de la planche de style**, et chaque bâtiment doit avoir sa propre dalle de sol en losange (comme sur la planche). La taille et la position exactes comptent moins : le script de découpage mesure la dalle de chaque bâtiment et la cale sur la grille. Gemini a choisi un angle un peu plus « haut » que le 2:1 prévu (losanges environ 1,7 fois plus larges que hauts) : le jeu a été adapté à cet angle, et les images guides aussi.
4. **Fond magenta uni** (#FF00FF) : je le retire ensuite. S'il dessine un damier gris et blanc à la place, redemander « solid flat #FF00FF background, not transparent, no checkerboard ».
5. **Une image par demande**, format **16:9 paysage**. Pour corriger un détail, rester dans la même conversation (« Keep everything identical, only change … »).
6. **Télécharger en pleine résolution** (PNG) et me les envoyer telles quelles. Je m'occupe du découpage, du détourage et de la conversion en `.webp`.

## Bloc de style commun

Déjà inclus dans chaque prompt :

> Cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes, small cheerful details (flowers, windows with warm light, little awnings). Isometric view seen from the south, exactly the same angle as the style reference (ground diamonds about 1.7 times as wide as tall), no perspective distortion, all buildings seen from exactly the same angle. Light comes from the top-left: the left walls are lit, the right walls are slightly darker. Each building stands on its own ground footprint (a small patch of grass, pavement or concrete) that exactly covers the grey diamond of the guide image, edges aligned with the diamond edges. Nothing sticks out beyond the diamond on the ground. Solid flat #FF00FF magenta background everywhere else, no cast shadow on the background, no text, no letters, no numbers, no logos, no people.

---

## Étape 1 — Planche de style

Joindre : `guide-1x1-x3.png` (Image 1).

```
Using Image 1 as a layout guide: draw three small buildings, each one standing exactly on one of the three grey diamonds (the base of each building covers its diamond, same four corners), so the grey diamonds are no longer visible.

Left: a cozy little family house, one floor, cream walls, red tiled roof, a small chimney, a door and two windows, a tiny front garden with flowers on its ground patch.
Middle: a small corner shop, one floor, light blue walls, a big shop window, a striped orange and white awning, a small sign shape without any letters.
Right: a small workshop, one floor, ochre and brown walls, a large garage door, a short chimney with a puff of white smoke, a few crates on its concrete patch.

Cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes, small cheerful details. Isometric view seen from the south (ground diamonds about 1.7 times as wide as tall), no perspective distortion, all three buildings seen from exactly the same angle. Light comes from the top-left: left walls lit, right walls slightly darker. Nothing sticks out beyond the diamonds on the ground. Solid flat #FF00FF magenta background everywhere else, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

---

## Étape 2 — Maisons (zones résidentielles)

Trois images, dans la même conversation. Joindre seulement la planche de style (Image 1) : Gemini reprend sa mise en page (3 dalles côte à côte, même taille, même angle). Les trois bâtiments d'une image sont les **niveaux 1, 2 et 3** d'une même densité : ils doivent se ressembler et grandir de gauche à droite.

### 2a — Densité faible (maisons)

```
Image 1 is the style reference. Draw three residential buildings with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1. They are the same family of homes getting nicer from left to right.

Left (level 1): a small simple house, one floor, pastel walls, red roof.
Middle (level 2): a bigger house, two floors, a balcony, a garden with a little tree and flowers on its patch.
Right (level 3): a lovely villa, two floors, big windows, a terrace, a tiny blue swimming pool on its patch.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective. Light from the top-left. Nothing sticks out beyond the diamonds on the ground. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

### 2b — Densité moyenne (immeubles)

```
Image 1 is the style reference. Draw three apartment buildings with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1. Same family of buildings, taller from left to right.

Left (level 1): a small apartment building, 3 floors, beige walls, flower boxes on the windows.
Middle (level 2): an apartment building, 5 floors, balconies with plants.
Right (level 3): a nice apartment building, 7 floors, balconies, a green rooftop garden.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective. Light from the top-left. The buildings may be tall but their base stays exactly on the diamond. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

### 2c — Densité forte (tours)

```
Image 1 is the style reference. Draw three residential towers with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1. Same family of towers, taller from left to right; the tallest one uses most of the image height.

Left (level 1): a residential tower, 10 floors, light grey and white.
Middle (level 2): a residential tower, 15 floors, light blue glass and white balconies.
Right (level 3): a very tall elegant residential tower, 25 floors, white and soft pink, rounded corners, a small garden on top.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

---

## Étape 3 — Commerces

Joindre seulement la planche de style (Image 1).

### 3a — Petits commerces

```
Image 1 is the style reference. Draw three small shops with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1. Same family, nicer from left to right.

Left (level 1): a tiny bakery, one floor, a striped awning, a shop window with bread shapes.
Middle (level 2): a café with a terrace, two floors, a big awning, little tables and parasols on its patch.
Right (level 3): a toy and candy shop, two floors, colorful windows, balloons and a candy-striped awning.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective. Light from the top-left. Shop signs are plain colored shapes with no letters. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

### 3b — Magasins

```
Image 1 is the style reference. Draw three medium stores with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1. Same family, taller from left to right.

Left (level 1): a supermarket, 2 floors, blue and white, big glass front.
Middle (level 2): a department store, 4 floors, large shop windows on every floor.
Right (level 3): an office building with shops at the bottom, 6 floors, blue glass.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective. Light from the top-left. Signs are plain colored shapes with no letters. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

### 3c — Centres commerciaux et bureaux

```
Image 1 is the style reference. Draw three tall commercial towers with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1. Same family, taller from left to right; the tallest one uses most of the image height.

Left (level 1): an office tower, 10 floors, blue glass.
Middle (level 2): a shopping tower, 16 floors, glass with colorful stripes.
Right (level 3): a shiny skyscraper, 25 floors, deep blue glass with a pointed golden top.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

---

## Étape 4 — Industries

Joindre seulement la planche de style (Image 1).

### 4a — Ateliers

```
Image 1 is the style reference. Draw three small workshops with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1. Same family, bigger from left to right.

Left (level 1): a small carpenter's workshop, wooden walls, a pile of planks on its patch.
Middle (level 2): a garage workshop with a big rolling door and a small crane arm.
Right (level 3): a small brick factory with a chimney and a puff of white smoke.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors (ochre, brown, orange), soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

### 4b — Usines

```
Image 1 is the style reference. Draw three factories with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1. Same family, bigger from left to right.

Left (level 1): a factory with a sawtooth roof and one chimney.
Middle (level 2): a factory with two chimneys and pipes on the side.
Right (level 3): a big factory with a water tank, pipes and three chimneys with white smoke.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors (ochre, brown, orange, grey), soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

### 4c — Grosses usines

```
Image 1 is the style reference. Draw three large industrial buildings with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1. Same family, bigger from left to right.

Left (level 1): a large warehouse with a loading dock and containers.
Middle (level 2): a chemical plant with round tanks and tall pipes.
Right (level 3): a high-tech factory with silver walls, tall chimneys and a glass control tower.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

---

## Étape 5 — Petits équipements (1 case)

Joindre seulement la planche de style (Image 1) : Gemini reprend sa mise en page (3 dalles côte à côte).

### 5a — Énergie et eau

```
Image 1 is the style reference. Draw three small utility buildings with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1.

Left: a white wind turbine with three blades on a small grass patch, tall and slim.
Middle: a small water pumping station, light blue walls, a big pipe going into the ground, a small blue water tank.
Right: a cute water tower, a round blue tank on four tall white legs, a water drop shape painted on the tank.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

### 5b — Secours, police, parc

```
Image 1 is the style reference. Draw three small public buildings with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1.

Left: a small first-aid post, white walls, a big red cross shape on the front, a little ambulance parked on its patch.
Middle: a small police station, blue walls, a blue light on the roof, a small police car parked on its patch.
Right: a small public park, green grass, two round trees, a bench, flower beds and a small fountain (flat, no building).

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

### 5c — Aire de jeux et arbres

```
Image 1 is the style reference. Draw three items with exactly the same layout as Image 1: side by side, each on its own diamond-shaped ground plate of the same size, same thickness and same angle as the plates in Image 1.

Left: a children's playground on soft red rubber ground: a slide, swings and a little climbing house.
Middle: a group of three round leafy trees of different sizes on a grass patch.
Right: a group of three pine trees of different sizes on a grass patch.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

---

## Étape 6 — Équipements moyens (2 × 2 cases)

Planche de style (Image 1) et **`guide-2x2-x2.png`** (Image 2). Deux bâtiments par image.

Début commun de chaque prompt de cette étape :

```
Image 1 is the style reference. Image 2 is a layout guide with two large grey diamonds: draw two buildings, each one standing exactly on one of the grey diamonds (the base covers its diamond, same four corners), so the grey diamonds are no longer visible.
```

Fin commune :

```
Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle and the same scale as Image 1 (each diamond is 2 × 2 city tiles, so a one-floor building is only a little taller than in Image 1). Light from the top-left. Nothing sticks out beyond the diamonds on the ground. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

Au milieu, la description :

### 6a — Solaire et épuration

```
Left: a solar power plant: rows of shiny blue solar panels on a grass patch, a small white control building in a corner.
Right: a water treatment plant: two round basins of clean blue water, a small grey building with pipes, green hedges around.
```

### 6b — Tri et incinérateur

```
Left: a recycling center: a green building with a big recycling arrows shape (no letters), colorful sorting bins (yellow, blue, green) and a small garbage truck on its patch.
Right: a waste incinerator: a red-brown industrial building with one tall chimney, white smoke, a ramp with a garbage truck.
```

### 6c — Commissariat et pompiers

```
Left: a big police headquarters: 3 floors, blue and white, flag pole without flag symbol, two police cars parked in front.
Right: a fire station: red brick, two big garage doors, a small lookout tower, a red fire truck parked in front.
```

### 6d — École et collège

```
Left: a primary school: 2 floors, yellow and orange walls, a clock shape on the front, a small playground with a hopscotch drawing (no numbers) and a tree.
Right: a middle school: 3 floors, orange brick, big windows, a small basketball court on its patch.
```

### 6e — Piscine et mairie

```
Left: a public swimming pool: a big blue pool with a slide, sun loungers and parasols, a small white changing building.
Right: a town hall: a classical cream building with columns, a small clock tower and steps at the entrance, flower beds.
```

---

## Étape 7 — Grands équipements (3 × 3 cases)

Planche de style (Image 1) et **`guide-3x3.png`** (Image 2). Un bâtiment par image.

Début commun :

```
Image 1 is the style reference. Image 2 is a layout guide with one very large grey diamond: draw one building standing exactly on the grey diamond (its base covers the diamond, same four corners), so the grey diamond is no longer visible.
```

Fin commune :

```
Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1 (the diamond is 3 × 3 city tiles). Light from the top-left. Nothing sticks out beyond the diamond on the ground. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. 16:9 landscape image.
```

Au milieu, la description (une image chacune) :

- **7a — Centrale à charbon** : `A coal power plant: a big grey building, two tall chimneys with white smoke, a pile of black coal, a small conveyor belt, yellow and black safety stripes.`
- **7b — Décharge** : `A tidy cartoon landfill: a big flattened pile of colorful garbage bags and boxes, a small bulldozer on top, a green fence around, a little guard hut at the entrance. Cute, not dirty.`
- **7c — Hôpital** : `A big hospital: white building with 4 floors, a big red cross shape on the front, a helipad on the roof, ambulances parked at the entrance, trees around.`
- **7d — Lycée** : `A high school campus: a large 3-floor building in warm orange brick, a sports field with a running track, trees and benches.`
- **7e — Terrain de foot** : `A football field seen from above at the isometric angle: green striped grass, white lines, two goals, small stands with colorful seats on one side. Flat, almost no height except the stands.`
- **7f — Château de Lili** : joindre aussi `gardiens/img/chateau.webp` (Image 3). `A fairy-tale pink castle monument inspired by Image 3: pink and white towers with pointed roofs, golden flags without symbols, a big gate, gardens with flowers and a fountain in front.`

---

## Étape 8 — Icône de l'application

Joindre la planche de style (Image 1) et une image de la ville en jeu que je t'enverrai (Image 2).

```
Image 1 is the style reference. Draw a square app icon: a tiny cute isometric city on a round green island (a few houses with red roofs, a blue tower, a shop with an awning, a small park, a road with a little car), seen from the same isometric angle, on a bright sky blue background with soft clouds. Centered, with margins so it can be cut in a circle. Cute cartoon style, bright saturated colors, soft clean outlines. No text, no letters, no numbers. Square 1:1 image.
```

---

## Étape 9 — Monuments (tourisme)

Une image par monument, sur une dalle de **3 × 3 cases**. Joindre la planche de style (Image 1). Début et fin communs : ceux de l'étape 7.

- ✅ **9a — Atomium** : `A giant shiny silver monument inspired by the Atomium in Brussels: nine big metal spheres connected by silver tubes, arranged like a cube standing on one corner, on three slanted legs. A paved plaza around it with fountains, flower beds, a few trees and benches.`
- ✅ **9b — Tour Eiffel** : `A cartoon Eiffel Tower in Paris: the brown iron lattice tower with its four curved legs, two platforms and a pointed top, standing in the middle of the plate on a paved square, green lawns with paths, trees and flower beds around. Zoom out so the whole tower fits in the image.`
- ✅ **9c — Colisée** : `A cartoon Colosseum of Rome: the round ancient stone amphitheater with its stacked rows of arches, one side higher than the other, warm beige stone, a paved square with a few umbrella pines and cypress trees around.`
- ✅ **9d — Sagrada Família** : `A cartoon Sagrada Familia basilica of Barcelona: the tall stone church with many slim pointed towers topped with colorful fruit-like ornaments, richly sculpted façades, a small paved square and palm trees around. Zoom out so the tallest towers fit in the image.`

## Étape 10 — Fermes (zone agricole)

Trois bâtiments par image, sur des dalles d'**une case**, comme les zones (étapes 2 à 4). Joindre la planche de style (Image 1).

- ✅ **10a — Cultures** (niveaux 1, 2, 3) : `Left (level 1): a small vegetable garden field with neat rows of carrots, lettuce and pumpkins, a small wooden shed and a scarecrow. Middle (level 2): a farm with a red barn, a wheat field and a small green tractor. Right (level 3): a big farm with a red barn, a tall silo, golden wheat fields, a red tractor and a small farm shop with a striped awning.`
- ✅ **10b — Élevage et vergers** (variantes des niveaux 1, 2, 3) : `Left (level 1): a small orchard with round apple trees and a wooden fence. Middle (level 2): a farm with a chicken coop, a few chickens and a vegetable patch. Right (level 3): a dairy farm with a barn, a meadow with black and white cows behind a wooden fence, and a milk tank.`

## Étape 11 — Arbres et voitures (sans dalle)

Joindre la planche de style (Image 1). Découpage : `cut_objets.py`.

- ✅ **11a — Arbres** (`sources/arbres.jpg`) : six arbres côte à côte, sans sol ni dalle, petite ombre sous le tronc (chêne, sapin, bouleau, cerisier en fleurs, pommier, érable d'automne).
- ✅ **11b — Voitures** (`sources/voitures.jpg`) : 2 rangées de 6, rangée du haut vers le bas à droite (avant visible), rangée du bas les mêmes vers le haut à gauche (arrière visible) : voiture rouge, petite voiture bleue, taxi jaune, cabriolet rose, 4×4 vert, camionnette blanche.

---

## Étape 12 — Tours plus larges (remplacent R3-1…3, puis C2-1 et C3-1…3)

Les premières tours étaient trop fines (petit bâtiment au milieu d'une grande dalle) : en densité forte, elles paraissaient plus petites que les immeubles de densité moyenne. Une tour par image, en portrait, pour qu'elle soit grande et large. Joindre la planche de style (Image 1) et l'immeuble R2-3 (Image 2, `img/b/R2-3.webp`) comme repère de taille.

### 12a — Tour d'habitation niveau 1 (R3-1)

```
Image 1 is the style reference. Image 2 is a 7-floor apartment building from the same game. Draw ONE residential tower on ONE diamond-shaped ground plate, exactly the same plate shape, thickness and angle as in Image 1.

The tower is a wide, massive block: its walls go almost to the edges of the diamond, leaving only a thin sidewalk border with a few small plants. It is clearly bigger than the building in Image 2: 10 floors, wider and taller. Light grey and white walls, many windows, small balconies, a flat roof with a little water tank.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. The tower is centered and uses most of the image height. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. Portrait image, 2:3.
```

✅ 12a reçu (`sources/tour-R3-1.jpg`).

### 12b — Tour d'habitation niveau 2 (R3-2)

Joindre la planche de style (Image 1) et la nouvelle tour niveau 1 (Image 2, `img/b/R3-1.webp`).

```
Image 1 is the style reference. Image 2 is a residential tower from the same game (level 1). Draw ONE residential tower on ONE diamond-shaped ground plate, exactly the same plate shape, thickness and angle as in Image 1.

This is the next level of the tower in Image 2: just as wide and massive (walls almost to the edges of the diamond, thin sidewalk border with a few plants), but clearly taller: 15 floors. Light blue glass and white walls, white balconies with plants, a flat roof with a small rooftop terrace.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. The tower is centered and uses almost the whole image height. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. Tall portrait image, 9:16.
```

✅ 12b reçu au 2e essai (`sources/tour-R3-2.jpg`). Le 1er essai, avec la tour niveau 1 jointe en Image 2, recopiait la tour : ne plus joindre que la planche de style, et demander une dalle plus petite dans l'image (45 % de la largeur) pour laisser de la hauteur.

### 12c — Tour d'habitation niveau 3 (R3-3)

Joindre seulement la planche de style (Image 1).

```
Image 1 is the style reference. Draw ONE residential tower on ONE diamond-shaped ground plate, exactly the same plate shape, thickness and angle as in Image 1.

Make the ground plate small in the picture: about 38% of the image width, at the bottom. The tower is wide and massive: its walls go almost to the edges of the diamond, leaving only a thin sidewalk border with a few plants. It is a very tall elegant skyscraper: 25 floors, its height about four times the width of the plate, reaching the top of the image. White and soft pink walls, rounded corners, rows of windows, a few green balconies, and a lush garden with small trees on the roof.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. Tall portrait image, 9:16.
```

✅ 12c reçu (`sources/tour-R3-3.jpg`). Tours d'habitation en ligne (v16).

### 12d — Tour de bureaux niveau 1 (C3-1)

Joindre seulement la planche de style (Image 1).

```
Image 1 is the style reference. Draw ONE office tower on ONE diamond-shaped ground plate, exactly the same plate shape, thickness and angle as in Image 1.

Make the ground plate about 55% of the image width, at the bottom. The tower is wide and massive: its walls go almost to the edges of the diamond, leaving only a thin sidewalk border with a few plants and a bike rack. 10 floors, its height about twice the width of the plate. Blue glass curtain walls with white frames, a big glass entrance with a plain colored awning at the bottom, a flat roof with air-conditioning boxes.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Signs are plain colored shapes with no letters. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. Portrait image, 2:3.
```

✅ 12d reçu (`sources/tour-C3-1.jpg`).

### 12e — Tour de bureaux niveau 2 (C3-2)

Joindre seulement la planche de style (Image 1).

```
Image 1 is the style reference. Draw ONE office tower on ONE diamond-shaped ground plate, exactly the same plate shape, thickness and angle as in Image 1.

Make the ground plate small in the picture: about 45% of the image width, at the bottom. The tower is wide and massive: its walls go almost to the edges of the diamond, leaving only a thin sidewalk border with a few plants. It is very tall: 15 floors, its height about three times the width of the plate. Teal-green glass curtain walls with white vertical stripes, a two-floor glass shopping lobby at the bottom with colorful plain shop signs, a flat roof with a small garden and a round glass dome.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Signs are plain colored shapes with no letters. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. Tall portrait image, 9:16.
```

✅ 12e reçu (`sources/tour-C3-2.jpg`) : dalle dessinée plus grande que demandé, tour un peu plus haute que le niveau 1 seulement (≈ +10 % à l'écran).

### 12f — Gratte-ciel de bureaux niveau 3 (C3-3)

Joindre seulement la planche de style (Image 1).

```
Image 1 is the style reference. Draw ONE skyscraper on ONE diamond-shaped ground plate, exactly the same plate shape, thickness and angle as in Image 1.

The ground plate must be SMALL in the picture: only about one third of the image width, at the very bottom, with a lot of magenta on both sides. The skyscraper is wide and massive: its walls go almost to the edges of the diamond, leaving only a thin sidewalk border with a few plants. It is extremely tall: 25 floors, its height about four times the width of the plate, reaching the top of the image. Golden-yellow and dark blue glass, the top floors step back like a wedding cake, with a thin spire on the very top. A glass lobby with plain colored shop awnings at the bottom.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Signs are plain colored shapes with no letters. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. Tall portrait image, 9:16.
```

✅ 12f reçu (`sources/tour-C3-3.jpg`). Tours de bureaux en ligne (v18).

### 12g — Supermarché (C2-1)

Joindre seulement la planche de style (Image 1).

```
Image 1 is the style reference. Draw ONE supermarket building on ONE diamond-shaped ground plate, exactly the same plate shape, thickness and angle as in Image 1.

Make the ground plate about 70% of the image width, at the bottom. The building is wide and massive: its walls go almost to the edges of the diamond, leaving only a thin sidewalk border with shopping carts and a few plants. It has 3 floors: a big glass ground floor with automatic doors and a long plain red awning, two upper floors with large windows, and a big plain colored sign panel (no letters) on top of the front. Flat roof with air-conditioning boxes and a small parking sign shape without letters.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Signs are plain colored shapes with no letters. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. Square image, 1:1.
```

✅ 12g reçu (`sources/supermarche-C2-1.jpg`). Étape 12 terminée (v19).

## Étape 13 — Nouveaux monuments

Joindre seulement la planche de style (Image 1). Dalle de 3 × 3 cases comme les autres monuments.

### 13a — Statue de la Liberté

```
Image 1 is the style reference. Draw ONE monument on ONE large diamond-shaped ground plate that covers 3 x 3 tiles, exactly the same plate shape, thickness and angle as in Image 1.

A cartoon Statue of Liberty: the green copper statue holding a golden torch up high and a tablet, wearing her spiky crown, standing on a tall stone pedestal on a star-shaped stone fort. The fort sits on a small green island in the middle of the plate, with blue water all around it on the plate, a little dock with a small ferry boat, a few trees and benches. The plate takes about 85% of the image width, at the bottom; the statue is tall and uses all the space above it. Zoom out so the whole statue and torch fit in the image.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. Portrait image, 2:3.
```

✅ 13a reçu (`sources/statue-liberte.jpg`, sprite `liberty`, 765 × 997 : plus haute que la Tour Eiffel, 773).

### 13b — Burj Khalifa (immense)

Joindre seulement la planche de style (Image 1).

```
Image 1 is the style reference. Draw ONE monument on ONE large diamond-shaped ground plate that covers 3 x 3 tiles, exactly the same plate shape, thickness and angle as in Image 1.

A cartoon Burj Khalifa, the tallest tower in the world: a slender silver and blue glass skyscraper with its Y-shaped base and many setbacks that step back higher and higher, ending in a very long thin needle spire. At its foot, on the plate: a turquoise lake with dancing fountains, palm trees and a paved plaza.

The ground plate must be SMALL in the picture: only about 55% of the image width, at the very bottom. The tower is EXTREMELY tall: its height is about five times the width of the plate, from the plate up to the very top of the image. Zoom out so the whole tower and its spire fit in the image.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. Very tall portrait image, 9:16.
```

✅ 13b reçu (`sources/burj-khalifa.jpg`, sprite `burj`, 759 × 1467). Monuments en ligne (v24).

## Étape 14 — Centrale nucléaire, bus et tram

Joindre seulement la planche de style (Image 1).

### 14a — Centrale nucléaire (3 × 3) ✅ (`sources/centrale-nucleaire.jpg`)

```
Image 1 is the style reference. Draw ONE building on ONE large diamond-shaped ground plate that covers 3 x 3 tiles, exactly the same plate shape, thickness and angle as in Image 1.

A friendly cartoon nuclear power plant: two big round white cooling towers with soft white steam clouds coming out of the top, a round reactor dome building with a light grey roof, a small office building, yellow and green stripes on the walls, a fence, a few trees and a parking lot. Clean and friendly, not scary. The plate takes about 85% of the image width; zoom out so the whole plant and the steam fit in the image.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no radiation symbol, no people. Square image, 1:1.
```

### 14b — Arrêt de bus et station de tram (2 × une case) ✅ (`sources/bus-tram-arrets.jpg`)

```
Image 1 is the style reference. Draw TWO small buildings side by side, each on its own small diamond-shaped ground plate of ONE tile, exactly the same plate shape, thickness and angle as in Image 1, with magenta space between them.

Left: a cute bus stop: a small glass shelter with a curved blue roof, a bench inside, a tall pole with a round plain yellow sign without letters, a small flower bed, on a paved sidewalk plate.
Right: a cute tram station: a longer platform with a red and white canopy roof on thin posts, two benches, a ticket machine, a plain red sign panel without letters, a small tree, on a paved plate.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no logos, no people. Landscape image, 16:9.
```

### 14c — Bus et tram (véhicules, sans dalle) ✅ (`sources/bus-tram.jpg` ; les deux rangées se touchaient : couper l’image en deux moitiés avant `cut_objets.py`)

Découpage : `cut_objets.py` comme les voitures (2 rangées).

```
Image 1 is the style reference. Draw 4 vehicles on a solid flat #FF00FF magenta background, well separated, in 2 rows, with a soft dark shadow under each, no ground plate.

Top row, seen from the FRONT, every vehicle drives towards the BOTTOM RIGHT corner of the image (its front, windshield and headlights face the bottom right): left a cute yellow city bus, right a cute red and white modern tram (one long tram car with a pantograph on the roof).
Bottom row, the SAME two vehicles seen from the BACK, every vehicle drives towards the TOP LEFT corner of the image (we see the rear lights at the bottom right): left the yellow bus, right the red and white tram.

Isometric view, exactly the same angle as the roads in Image 1. Same style as Image 1: cute cartoon city-builder game art for children, bright saturated colors, soft clean dark outlines. No text, no letters, no numbers, no logos, no people visible. Landscape image, 16:9.
```

## Étape 15 — Parking à étages (2 × 2) ✅ (`sources/parking.jpg`)

Joindre seulement la planche de style (Image 1).

```
Image 1 is the style reference. Draw ONE building on ONE diamond-shaped ground plate that covers 2 x 2 tiles, exactly the same plate shape, thickness and angle as in Image 1.

A cute multi-storey car park: 4 open concrete floors with low walls, we can see small colorful cars parked on each floor, a ramp spiraling up on one side, a flat top floor with more parked cars and a few lamp posts, a barrier gate at the entrance, a big plain blue sign panel without letters, a few small trees on the sidewalk. The plate takes about 80% of the image width.

Same style as Image 1: cute cartoon isometric city-builder game art for children, bright saturated colors, soft clean dark outlines, friendly rounded shapes. Isometric view seen from the south, exactly the same angle as Image 1, no perspective, vertical edges perfectly vertical. Light from the top-left. Solid flat #FF00FF magenta background, no cast shadow on the background, no text, no letters, no numbers, no "P" letter, no logos, no people. Square image, 1:1.
```
