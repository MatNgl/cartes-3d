# Cartes 3D

Prototype pour montrer à des restaurateurs ce qu'on peut faire de leur carte : des plats modélisés dans Blender, onze styles présentés dans trois collections, et la commande en ligne dans chacun. Les restaurants sont **fictifs**.

| Collection | L'idée | Styles | Dossier |
|---|---|---|---|
| **En scène** | Un plat à la fois, en grand | Brace Viva, Nerofumo, Corso, Giro | racine du projet, `src/` |
| **La roue** | Les pizzas roulent d'un écran à l'autre | Controra, Ruzzola, Lido, Lume, Nebbia, Tovaglia, Flipper | `roue/index.html` ([README](roue/README.md)) |
| **Vue de haut** | Les pizzas défilent, vues de haut | les sept mêmes | `roue/catalogue.html` |

Une seule barre sur les trois accueils (`src/commun/accueil.js`) : les collections, et l'interrupteur « Commander » qui passe de la carte à la commande. Le même interrupteur est dans l'en-tête de chaque style. Le choix passe d'une collection à l'autre par l'adresse : `#carte` ou `#commande`.

**En commun** : les prix (`src/commun/prix.js`) et le panier (`src/commun/panier.js`). Un plat ajouté dans un style se retrouve dans les dix autres, au même prix.

**Séparé** : En scène d'un côté, La roue et Vue de haut de l'autre, ont chacun leur moteur 3D et ses modèles. La roue garde plusieurs pizzas en mémoire, donc un format plus léger (KTX2) ; En scène n'en montre qu'une, en webp. Une page ne charge jamais que son moteur.

**En ligne : https://matngl.github.io/cartes-3d/**

## Les cuisines

Un bouton en haut des accueils (`src/commun/cuisines.js`) choisit la cuisine : italienne, burgers, galettes et crêpes, poké. L'italienne a les onze styles ci-dessus. Les autres sont dans `cuisine.html`, code dans `src/cuisines/`.

| Cuisine | Collections et styles |
|---|---|
| Burgers | `cuisine.html#burger` : Flipper (`diner`), Ketchup, Motel, Fumoir |
| Galettes et crêpes | `roue/galettes.html` (La roue) et `roue/galettes-haut.html` (Vue de haut) : Phare, Faïence, Marinière, Dinard, Le Port, Gwenn ha Du |
| Poké | page d'attente |

**Les galettes** partagent tout le code de La roue et de Vue de haut ; `<html data-cuisine="galette">` choisit leur carte (`roue/src/galettes.js`), leurs styles (`roue/src/styles/galettes/`) et leurs lettres (`roue/src/galettes.css`). Chaque galette repose dans une vraie assiette en relief, peinte dans `roue/src/vaisselle.js`. Les images des plats, des assiettes et des décors se refont avec `node roue/scripts/galettes.cjs plats [id...]` ou `styles [style...]`, le serveur de développement ouvert.

**Toute la carte** : dans La roue, glisser vers le haut (ou le bouton « Carte ») fait monter la liste des plats (`src/commun/menu.js`) : c'est la fiche elle-même qui se lève (`socle`), et la carte ouverte garde le doigt pour elle ; en choisir un le fait grandir jusqu'au centre (`roue/src/envol.js`). Dans Vue de haut, le même geste ramène à la liste.

**Les filtres** (végétarien, sans porc, sans gluten…) sont dans `src/commun/filtres.js`, dans la carte de La roue et des burgers, et derrière le bouton « Filtrer » de Vue de haut. Ce que contient chaque plat vient de `src/commun/regimes.js`, à partir des ingrédients et des allergènes écrits sur la carte. Un nouvel ingrédient qui est une viande ou un poisson doit y être ajouté.

**Les liens partagés** : une messagerie ne lit que l'adresse avant le `#`. Chaque style a donc sa page, `burger-motel.html`, `roue/galettes-phare.html`…, écrite à la construction (`scripts/variantes.js`) avec le titre, le texte et l'image de `src/commun/apercus.js`. Le site met la bonne adresse dans la barre du navigateur. Refaire les images : `node scripts/apercus.cjs <port du site> <port de la roue> [burger|galette|pizza]`.

**Les burgers**, dans `src/cuisines/`. Le décor, la photo et la 3D ont une seule caméra (`monde.js`) : ils se superposent, et restent collés quand on ouvre un style depuis l'accueil.

- `donnees.js` : la carte, les prix, les suppléments. Un produit n'apparaît que lorsque la banque l'a livré (`prendre.mjs` a mis sa recette dans `aliments.json`, avec `dish` égal à son identifiant). Il lui faut `models/plats/<id>.glb`, `img/face/<id>.webp`, puis ses photos de scène (voir plus bas).
- Les suppléments viennent de `supplements[<burger>]` dans `aliments.json` : leurs mesures changent d'un burger à l'autre. Seuls ceux qui ont un prix dans `PRIX_PLUS` sont proposés, trois au plus. Une pièce se pose à `bas` du pain du dessus + son propre `bas`, et le pain monte de son `epaisseur`.
- `themes.js`, `themes.css` : pour chaque style, le décor, la lumière, la hauteur du regard, les couleurs et les lettres. `support.js` : l'assiette, le plateau ou la poêle, en relief.
- `passages.js` : comment on change de burger. « Voir les couches » : `cadrerCouches` (`monde.js`) garde le burger à sa taille et occupe toute la hauteur, la fiche descend.
- Au doigt : en 3D, tout ce qui est au-dessus de la fiche tourne le burger, même avant qu'elle soit prête (le geste est retenu). On change de burger en glissant sur la fiche. Deux doigts l'approchent.
- `style.js` : la page d'un style (`#burger/motel/<burger>`), sa commande (`#burger/motel/commande/<burger>`), « Personnaliser » et les gestes. La carte entière est dans `src/commun/menu.js`, partagée avec La roue.
- `scene3d.js` : la 3D. Les étages viennent de la recette (`etages`, de bas en haut : `noeud`, `id`, `epaisseur`) ; ils servent à « Voir les couches » et à retirer un ingrédient.

Refaire les images des burgers :

- les photos de scène, quand un burger, un support ou une lumière change : `node node_modules/vite/bin/vite.js --port 5188`, puis `node scripts/burgers.cjs 5188 [style...]` ;
- les décors, avec Blender (`bpy`) : `python scripts/lieux/flipper.py 800 96 <sortie.png>` (de même `motel.py`, `fumoir.py`), puis réduire à 1820 × 1610 dans `public/img/lieux/<style>.webp`. Leur `pente` doit rester celle de `themes.js`.

## Lancer le site

```bash
npm ci
npm run dev        # En scène, en développement
npm run dev:roue   # La roue, en développement
npm run build      # les deux, dans dist/ (La roue dans dist/roue/)
```

Chaque envoi sur `main` met le site en ligne (GitHub Actions).

## Modifier la carte

Prix : `src/commun/prix.js`, pour tout le site. Textes et couleurs d'En scène : `src/data/pizzas.js` et `src/data/carte.js` ; de La roue : `roue/src/carte.js`. La recette (nom, pâte, ingrédients) vient de la banque, par `aliments.json` : elle ne se corrige que là-bas.

## Les modèles 3D

Ils viennent de la banque [blender-aliments](https://github.com/MatNgl/blender-aliments) : on les modifie là-bas, jamais ici. `aliments.json` dit lesquels sont utilisés, et dans quelle version.

```bash
node ../blender-aliments/outils/prendre.mjs . --verifie   # ce qui a changé dans la banque
node ../blender-aliments/outils/prendre.mjs .             # mettre à jour En scène
node ../blender-aliments/outils/prendre.mjs ./roue        # mettre à jour La roue
```

Un modèle ou une image remplacés changent d'adresse tout seuls. La construction s'arrête si un fichier attendu par une recette manque. Après une mise à jour, `scripts/decors.sh` refait les images propres au site : cartons, table de Corso, et aperçus des liens partagés (`scripts/partage.html`, une image par page).

Chaque pizza a une référence et cinq alternatives. Le visiteur en voit une, tirée à son arrivée (`src/data/versions.js`) ; les images fixes et la commande montrent la référence.

 La page `banque/` est une copie en ligne de celle de la banque, pour consulter tous les modèles. La refaire après une mise à jour : dans la banque, `npx vite build --outDir <dossier>` ; copier ici `index.html`, `catalogue.json` et `assets`, ajouter `data-base="../"` à la balise `html`, et copier `public/img/vignettes`. Les modèles et les photos, eux, sont déjà dans le site.

## En scène

`index.html` présente ses quatre styles, une bande chacun, et mène aux deux autres collections. Tous partagent les mêmes pizzas, la même scène 3D et la même carte (`src/data/pizzas.js`).

| Style | Page | Ce qui le distingue |
|---|---|---|
| Brace Viva | `brace-viva.html` | Une couleur par pizza, lettres géantes, ingrédients qui tombent |
| Nerofumo | `nerofumo.html` | Noir sobre ; la pelle apporte la pizza, puis son nom apparaît |
| Corso | `corso.html` | Table de terrazzo sur les pavés, plaque émaillée ; même service à la pelle |
| Giro | `giro.html` | La carte est une roue que l'on tourne du pouce |

- Chaque style a trois vues : la pizza seule, la vue classique, la carte entière. Un geste n'avance jamais que d'une vue.
- Nouveau style « à la pelle » : une feuille CSS et quelques lignes dans `src/vetrina/` (modèle : `nerofumo.js`), une page HTML, une entrée dans `vite.config.js`, une bande dans `index.html`.
- La scène accepte `change` (`drop`, `serve`, `swing`), `look` (lumière, ombre) et `props` (pelle, carton, table).

## Au nom d'un restaurant

Un champ flottant, sur les trois accueils, prend le nom d'un restaurant : les onze styles le portent aussitôt, en-têtes et cartons à pizza compris. Le nom est dans l'adresse (`?resto=Chez+Marco`) et suit de page en page : il suffit d'envoyer le lien. Sans lui, les styles gardent leurs noms.

- `src/commun/accueil.js` : le champ. `src/commun/resto.js` : le nom, et sa taille ajustée à la place disponible.
- `src/commun/carton.js` imprime le nom sur le couvercle du carton, dans les lettres du style.
- L'adresse comprend aussi `lieu`, `couleur`, `prix` et `sans`, pour préparer un lien à la main (voir `resto.js`).

## La commande en ligne

L'interrupteur « Commander », sur l'accueil ou dans un style, ouvre `commande.html#<style>`. La flèche et le nom du style ramènent à l'accueil. Même parcours dans les quatre styles (`src/commande/`).

- Toutes les familles de `src/data/carte.js` s'y trouvent, avec des onglets dans l'en-tête et un seul panier.
- Carte, fiche en 3D (retirer un ingrédient l'enlève de la pizza), panier, livraison ou à emporter, coordonnées, confirmation.
- Prix, frais et délais : `src/commun/prix.js`.
- Prototype : rien n'est envoyé. Le panier est gardé sur l'appareil, les coordonnées jamais.
- Images des cartons : `scripts/decors.sh`.

## Les familles de la carte

`src/data/carte.js` range les produits par famille. Une famille vide ne s'affiche pas ; une carte d'une seule famille n'a ni écran de familles ni bouton pour en changer.

Chaque style ouvre sur ses familles, à sa façon : bandes de couleur (Brace Viva, `src/ui/families.js`), plats dans la pénombre (Nerofumo), plaques de rue (Corso), roue (Giro). Ces trois derniers partagent `src/vetrina/families.js` ; seule leur feuille de style change.

- **Pizza** : une pâte et des garnitures, dans `pizzas.js`.
- **Plat** : un seul modèle, `public/models/plats/<dish>.glb` (Y vers le haut, dessous à y = 0, centré, 1 unité = 16 cm). Il est servi à l'assiette : ni pelle, ni carton, ni couches.
- Photos des produits : elles viennent de la banque, avec les modèles (`"images": true` dans `aliments.json`).

## Les ombres

`src/stage/light.js` et `src/stage/materials.js` sont des copies de la banque (`src/light.js`, `src/materials.js`) : ne pas les modifier ici, et les recopier en même temps que les photos, sinon la photo et la 3D ne se confondent plus. L’ombre sur la table (`Ground`, dans `src/stage/fx.js`) appartient au site : elle suit la même fenêtre (`SOURCE`) et le profil réel de chaque plat, mesuré au chargement (`outline`, dans `src/stage/assets.js`).

L’ombre est la légère, celle de la banque par défaut. Ne jamais passer `soft: true` à `Lighting` : l’ombre douce fait saccader les téléphones, puis leur fait perdre la carte graphique.

Quand un téléphone manque de mémoire, il réinitialise sa carte graphique et vide les images déjà lues : la pâte devenait noire. `#recover`, dans `core.js`, relit alors tout, en plus léger, et remontre le même produit.

## Les boissons, de face

Vue de dessus, une boisson ne se reconnaît pas. Avec `face: true` dans `src/data/carte.js`, elle est montrée de face partout : `public/img/face`, photographiée par la scène du site (`scripts/face.cjs`, lancé par `scripts/decors.sh`) sous l’angle même où la 3D la présente (`FACE`, dans `src/stage/camera.js`). Après un changement de modèle de boisson, relancer `scripts/decors.sh` ; pour une nouvelle boisson, l’ajouter aussi à la liste dans ce script.

## La pizza à la carte

Dans la commande, « Personnaliser » retire ou ajoute des ingrédients. Tout vient de la banque (`"perso": true` dans `aliments.json`) : les quatre suppléments de chaque pizza, leur place, l’endroit où les autres pièces se posent quand un ingrédient part, et une ombre par ingrédient. Les prix sont dans `src/commun/prix.js`, les noms courts dans `src/commande/choix.js`.

- Dans la scène : `compose({ without, plus })` change la pizza (le dernier appel gagne), `photo(côté)` la photographie de dessus pour le panier. Après une panne graphique, la composition revient.

