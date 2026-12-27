# La ville du Groupe Novi

Jeu 3D dans le navigateur (`/ville`) et miroir d'essayage Jozz Beauty (`/essayage`). Ce fichier est la référence du projet : le lire avant de modifier la ville, le mettre à jour avec le code.

## Où se trouve quoi

| Sujet | Fichier |
|---|---|
| Boucle du jeu, boutiques, produits en main, panier, caisse | `public/ville/index.html` (un seul module, Three.js r160 local) |
| Les deux mains du joueur : squelette, marche, inertie | `public/ville/js/main-joueur.js`, modèle `modeles/main.glb` |
| Gestes des mains : prise d'un produit, roue de gestes, gestes d'attente | `public/ville/js/gestes-mains.js` |
| Démarche, regard, gestes et arrêts des passants | `public/ville/js/vie.js` |
| Contenu des paquets (déballage, présentoirs) | `public/ville/js/contenus.js` |
| Vraies faces des produits, prises sur les photos officielles | `public/ville/js/faces.js`, images `public/ville/catalogue/faces/`, voir plus bas |
| Coffrets et cures : habillage des boîtes, calage, objets de maquillage | `public/ville/js/coffrets.js` |
| Maquillage Jozz : palettes, poudriers, mascaras, gloss, crayons | `public/ville/js/maquillage.js` |
| Tubes, flacons, pots et étuis Pûr Eden et Physiomins, gel douche et étiquettes des parfums des Senteurs Gourmandes | `public/ville/js/contenants.js` |
| Échantillons (crème, teinte, gélules, sirop, poudre), roller et brosse | `public/ville/js/soins.js` |
| Essai des coffrets et palettes : article sorti sur le plateau, teintes, échantillon ; liste des articles (sans 3D, testée) | `public/ville/js/essais.js`, `essais.css` ; `articles.js` |
| Fiche produit : lumière, plateau, ombres, zoom | `public/ville/js/presentation.js` |
| Goulots, capsules à charnière et dessous de bouchons (fiche produit seulement) | `public/ville/js/bouchons.js` |
| Regarder de près dans la boutique (clic droit, molette, F) | `public/ville/js/loupe.js` |
| Trousses, sacs, pinceaux, sachets, pochons | `public/ville/js/maroquinerie.js` |
| Snacks, repas et boissons servis hors du paquet | `public/ville/js/gourmandises.js` |
| Flacons de parfum 15, 30 et 100 ml | `public/ville/js/flacons.js` |
| Arrière-caisse, spots, colonnes, néons, coins signature | `public/ville/js/decors.js` |
| Fluidité : détail des boutiques selon la distance, finesse de l'image, mémoire graphique | `public/ville/js/fluidite.js`, voir plus bas |
| Décor fusionné : meubles, façades, place, animaux | `public/ville/js/fusion.js`, voir « Fluidité » |
| Lumière Blender des quatre boutiques | `public/ville/js/lumiere.js`, données `public/ville/lumiere/<boutique>/`, voir plus bas |
| Saisons, temps qu'il fait, tirage automatique (données et dates, sans 3D) | `public/ville/js/saisons.js` |
| Météo : passage d'un temps à l'autre, lumière, brume, sons, spectacle de Noël | `public/ville/js/meteo.js`, voir plus bas |
| Neige posée, sol mouillé, couleurs de saison (shader) et carte des abris | `public/ville/js/manteau.js` |
| Flocons, pluie, pétales, feuilles, lucioles | `public/ville/js/precipitations.js` |
| Nuages, lune, aurore boréale, arc-en-ciel, éclairs, feux d'artifice | `public/ville/js/ciel.js` |
| Grand sapin, traîneau, guirlandes musicales, boîte à lumières | `public/ville/js/noel.js` |
| Traces de pas dans la neige | `public/ville/js/empreintes.js` |
| Vitrines : produits, factices géants, écran, affiche, bandeau défilant | `public/ville/js/vitrines.js`, voir plus bas |
| Messages lus en haut des sites des marques | `src/lib/ville-bandeaux.ts`, route `/api/ville-bandeaux` |
| Contenances, comparaison, « va bien avec », coffrets | `public/ville/js/conseil.js` |
| Interface plein cadre : lieu, menu unique, sous-titres du vendeur, action du moment ; couleurs de toute l'interface | `public/ville/js/plein-cadre.js` et `public/ville/css/plein-cadre.css`, voir plus bas |
| Du panier aux vrais sites des marques | `public/ville/js/achats.js`, voir plus bas |
| Vendeurs IA : dialogue, visite, trajet jusqu'au produit | `public/ville/js/vendeurs.js` et `vendeurs.css`, voir plus bas |
| Repère du produit cherché : cadre, étiquette, pastille au bord de l'écran | `public/ville/js/repere.js` et `repere.css`, voir « Vendeurs IA » |
| Vendeurs IA : recherche, réponses du catalogue, garde-fous, contrôle de l'IA | `public/ville/js/vendeur-savoir.js` (partagé avec le serveur) |
| Question au micro : bouton, écoute, fin de parole | `public/ville/js/ecoute.js`, `ecoute-son.js`, `ecoute-worklet.js`, voir « Question au micro » |
| Casque et micro choisis dans les paramètres : liste, sortie du son, ouverture du micro, tests | `public/ville/js/appareils.js`, voir « Casque et micro » |
| Question au micro : noms étrangers retrouvés par le son | `public/ville/js/ecoute-noms.js` (utilisé par le serveur) |
| Question au micro : transcription | `src/lib/ville-ecoute.ts`, route `src/app/api/ville-ecoute` |
| Vendeurs IA : appel du modèle, quota, limites | `src/lib/ville-vendeur.ts`, route `src/app/api/ville-vendeur` |
| Voix des personnages : lecture dans l'espace, file d'attente | `public/ville/js/voix.js`, voir « Voix des personnages » |
| Voix : phrase dite pour chaque réponse, prononciation | `public/ville/js/voix-repliques.js` |
| Recherche par le sens : panneau, trajet jusqu'au produit | `public/ville/js/recherche.js` et `recherche.css`, voir plus bas |
| Recherche par le sens : garde-fous et classement (partagés avec le serveur) | `public/ville/js/recherche-savoir.js` |
| Recherche par le sens : appel du modèle | `src/lib/ville-recherche.ts`, route `src/app/api/ville-recherche` |
| Miroir : suivi du visage et maquillage | `public/essayage/essayage.js` |
| Looks et versions Light, Complet, Full face | `public/essayage/looks.json`, `versions.js` |
| Filtre de confort (réglages, lumières) | `public/essayage/filtres.js`, calcul dans le shader d'`essayage.js` |
| Coffret ou palette de la boutique essayé dans le miroir (vérification de `?essai=`) | `public/essayage/coffret.js` |
| Labo de rendu : trois versions de la boutique Jozz à comparer | `public/ville/labo/` (`/ville/labo`), voir plus bas |
| Vidéos des marques dans la galerie de la fiche produit | `public/ville/js/videos.js`, `videos.css`, voir plus bas |
| Multijoueur : assemblage, puis connexion, visiteurs, gestes, personnage, feu d'artifice | `public/ville/js/multijoueur.js`, `connexion.js`, `visiteurs.js`, `gestes.js`, `apparence.js`, `feux.js`, `css/salon.css`, voir plus bas |
| Salon multijoueur (serveur) | `src/salon/`, branché par `worker.ts`, voir plus bas |
| Quêtes et mini-jeux | `public/ville/js/quetes/`, voir plus bas |
| Lien direct vers une boutique (`/ville?boutique=jozz`) | `public/ville/js/arrivee.js` |
| Pages HTML des boutiques et produits (référencement) | `src/app/projects/ville-groupe-novi/boutiques/`, données dans `src/lib/ville-produits.ts`, textes dans `src/data/marques-novi.ts` |
| Statistiques | `src/lib/ville-stats.ts`, page `/admin/ville` |

Le nouveau code va dans un module de `public/ville/js/`, pas dans `index.html`.

## Les données

Une information n'est écrite qu'à un endroit.

| Fichier | Contenu | Qui l'écrit |
|---|---|---|
| `public/ville/catalogue/gamme.json` | Produits, forme 3D, couleurs, rangement | `tools/ville/gamme.py` |
| `public/ville/catalogue/sites.json` | Prix, stock, contenances, descriptions, photos | `scripts/catalogues.mjs` |
| `public/ville/catalogue/achats.json` | Identifiants des produits, teintes et contenances sur les sites, produits épuisés | `scripts/catalogues.mjs` (seul : `--achats`) |
| `public/ville/catalogue/coffrets.json` | Boîte (couleur, motif, fenêtre, ruban) et contenu de chaque coffret, cure et étui | À la main, d'après les photos des sites |
| `public/ville/catalogue/essais.json` | Nom, teintes et pose de chaque article à essayer dans un coffret ou une palette | À la main, d'après les photos des sites |
| `public/ville/catalogue/maquillage.json` | Taille, fards, boîtier et décor du couvercle de chaque palette, mascara, gloss et crayon | À la main, d'après les photos des sites |
| `public/ville/catalogue/contenants.json` | Forme, cotes, bouchon et textes de l'étiquette de chaque tube, flacon, pot et étui | À la main, d'après les photos des sites |
| `tools/ville/faces.json` | Où se trouve chaque face sur sa photo officielle (coins en %) | À la main |
| `public/ville/catalogue/faces/` | Faces redressées, planche des vignettes et son index | `tools/ville/faces.py` |
| `public/ville/catalogue/vitrines.json` | Produits et phrases permanentes de chaque vitrine | À la main |
| `tools/ville/ecrans.json` | Vidéos et photos de chaque film d'écran | À la main |
| `public/ville/ecrans/` | Films muets et images fixes des écrans | `tools/ville/ecrans.py` |
| `public/ville/catalogue/conseils.json` | Familles, contenu des coffrets, accords | À la main |
| `public/ville/catalogue/videos.json` | Vidéos YouTube et extraits des sites, comptes des marques, produits montrés | À la main |
| `public/ville/catalogue/quetes.json` | Énigmes, ingrédients, clients, notes des parfums, plantes | À la main |
| `public/ville/catalogue/vendeurs.json` | Prénom, accueil et questions des vendeurs, faits sur les produits vedettes | À la main |
| `public/ville/catalogue/prononciations.json` | Mots étrangers des noms de produits, écrits comme on les entend | À la main |
| `public/ville/catalogue/repliques.json` | Voix de chaque personnage, conversations et phrases courtes | À la main |
| `public/ville/voix/`, `catalogue/voix.json` | Enregistrements et leur index | `tools/ville/voix.py`, d'après `tools/ville/voix-modeles/` |
| `public/ville/catalogue/envies.json` | Ce qu'un visiteur dirait pour chercher chaque produit (jamais affiché) | À la main, puis `tools/ville/envies.py` |
| `public/ville/recherche/` | Vecteurs des envies et des fiches, et leur index | `tools/ville/envies.py` |
| `public/essayage/catalogue.json` | Gamme permanente Jozz et teintes | Import du fichier Excel |
| `public/essayage/looks.json` | Looks, occasions, gestes | À la main |

`sites.json` l'emporte sur les prix de `gamme.json`. Les sites sont lus par le script, à lancer depuis un poste qui y accède : `node scripts/catalogues.mjs` (`--sans-photos` pour les prix seuls). Les photos de la gamme permanente Jozz viennent de `catalogue.json` (essayage) : `node scripts/photos-jozz.mjs`.

Références dans les rayons et les conseils : `657` pour un identifiant du catalogue, `g:satin-silk` pour la gamme permanente Jozz, `*0` pour un produit vedette.

Les photos des fiches sont servies par le jeu (`photos` dans `sites.json`), et non par les sites des marques : leur protection peut refuser un visiteur (vu sur un téléphone en 4G avec un VPN), et la fiche n'affichait que des cadres vides. `node scripts/catalogues.mjs --photos` copie celles qui manquent encore, sans toucher aux prix ; à lancer après l'arrivée d'un produit. Une photo injoignable disparaît de la fiche (`showPhoto`).

Si le pare-feu d'un site refuse la copie des images (erreur 403), le script garde leur adresse dans `photosSite` et le jeu les affiche depuis le site. Attendre entre deux images n'y change rien : le refus tombe dès la première. Pour copier les originaux, l'administrateur Cloudflare peut créer une règle « Ignorer » limitée à `/wp-content/uploads/` et à l'en-tête `X-Catalogue-Novi` égal à une clé secrète, puis on lance `NOVI_CLE_IMAGES=la-cle node scripts/catalogues.mjs`. Ne jamais écrire cette clé dans le dépôt. Un nouveau domaine d'images doit être ajouté à `img-src`, dans `next.config.ts` et `public/_headers`.

## Changements courants

- **Déplacer un produit** : `rayons` dans `gamme.json`.
- **Hauteur d'un produit en étagère** : `RAYONS` (`index.html`) donne la hauteur libre de chaque planche. Un produit plus haut y est présenté réduit, pour ne cacher ni les prix ni les produits du dessus ; en main, il garde sa taille. Le panneau du fond n'imprime que les textes que les produits laissent voir (`masque`, `panneau`) : l'étiquette de prix porte déjà le nom.
- **Changer les produits de la caisse** : `CAISSE` dans `decors.js`.
- **Ajouter un look** : une entrée dans `looks.json`, avec `occasions`. Les versions Light et Full face sont calculées.
- **Ajouter un argument de vente** : `familles` ou `accords` dans `conseils.json`. Seulement des faits publiés par la marque, sans effet santé promis.
- **Ajouter une barre ou une gaufrette** : une ligne dans `BARRES` ou `GAUFRES` (`gourmandises.js`), couleurs relevées sur la photo du site.
- **Ajouter une trousse** : une ligne dans `TRAITS` (`maroquinerie.js`) : tissu, couleur, zip, place de l'étiquette.
- **Contenu ou boîte d'un coffret, produits d'une cure** : une ligne dans `coffrets.json`. `items` liste les objets (`["vernis", "#c4101e", "#17171a"]`), `cure` les identifiants. Les types d'objets sont dans `OBJETS` (`coffrets.js`). La taille de la boîte se calcule toute seule. Un boîtier rond s'écrit `["compact", poudre, boîtier, couvercle, gravure]` : couvercle `plein`, `clair` (transparent, logo doré) ou `miroir` ; gravure `soleil` (rayons) ou `cuit` (bombée). `["poudre", poudre, godet, "couvercle"]` est un godet empilable. Ces objets, les palettes et les savons sont debout dans le coffret, et couchés une fois sortis (`aPlat`).
- **Essai d'un coffret ou d'une palette** : dans `essais.json`, `coffrets` a une ligne par objet de `items`, dans le même ordre (`{}` garde la règle de `types`). `teintes` nomme les couleurs (`*` à la fin : pailleté), `poses` dit où le miroir les pose (`zone:fini`). Une palette va sur les paupières, sauf mention dans `palettes`. Vérifier avec `essais.py tout`.
- **Rendre un produit fidèle à sa photo** : une ligne dans `maquillage.json` ou `contenants.json`, sous l'identifiant du produit, et sa face dans `tools/ville/faces.json`. Les cotes sont en millimètres. Un produit absent de ces fichiers garde la forme générique de `buildCatalogue`. Dans une palette, chaque fard s'écrit `#rrggbb` suivi de son fini : `*` pailleté, `+` irisé, `~` marbré, rien pour un mat.

## Vraies faces des produits

Emballages, étiquettes, tubes, couvercles et tissus portent la vraie face du produit, découpée dans la photo du site de la marque. Sans face, le produit garde son dessin (`dessinEtiquette`, `coffrets.js`, `contenants.js`).

- En rayon, le jeu lit `planche.webp` (toutes les vignettes, une seule image). En main, l'image nette `<clé>.webp` est chargée et remplace la vignette sur la même texture.
- La clé est la référence du produit, suivie au besoin de `-cote` (tranche de la boîte), `-tissu` (étoffe), `-bande` (fourreau), `-cap` (capuchon d'un tube) ou `-fards` (les fards d'une palette).
- La boîte prend les proportions de sa face (`ratio`). `fenetre` et `rond` découpent la vitre, `contour` donne la silhouette.
- `-fards` range un fard par case. `cases` donne le rectangle de chaque fard sur la photo, dans l'ordre de `maquillage.json`, et `colonnes` la largeur de la grille. Le jeu rend à chaque case la forme de son godet.
- `faces.py` prend la photo originale du site (jusqu'à 3000 px) quand elle existe, pas la copie réduite à 600 px. `adresse` donne la photo d'un produit absent de `sites.json`.
- Au dos d'un flacon ou d'un tube, que les photos ne montrent pas, `faces.js` prolonge les couleurs sans répéter le texte.

Pour ajouter ou corriger une face : relever ses quatre coins sur la photo, en pourcentage (haut gauche, haut droit, bas droit, bas gauche), dans `tools/ville/faces.json`, puis `python3 tools/ville/faces.py 13014` (sans référence : toutes). Options utiles : `cylindre` (étiquette courbe, remise à plat), `lisse` (bande unie qui sert à ôter l'ombre des bords), `voile` (flacon transparent), `encre` (motif sur tissu), `retouches` (cacher un objet posé devant), `arc` (flèche des bords haut et bas quand la photo est prise d'un peu haut, en part de la hauteur), `marges` (part gauche et droite au-delà desquelles la couleur unie remplace les textes de côté, illisibles une fois déroulés), `demi` (avec `cylindre`, demi-angle couvert par la face quand elle ne fait pas un demi-tour), `aplats` (étiquette aux couleurs franches prise de loin : fonds unis et lettres remises au net). Les coins d'une étiquette de flacon doivent couvrir la même hauteur que `imprime` dans `contenants.json`.

Quand la photo est trop petite pour rester lisible, `reecrit` dans `contenants.json` efface les textes de la face et les récrit au même endroit (pâte à tartiner, 402). Ne recopier que ce qui se lit sur l'emballage.

### Produit ouvert

`rangerBouchon` creuse le dessous des bouchons pleins (`evider`) et ajoute un goulot fileté aux flacons au dessus plat (`completer`). Les tubes et flacons de `contenants.js` posent le leur (`goulot`, `charniere`). `contenu` donne la couleur visible dans l'ouverture. Les formes viennent des photos de tubes ouverts et des vidéos des marques ; là où rien ne montre le produit ouvert, elles sont estimées d'après le bouchon. `sansGoulot` dans `parts` évite l'ajout (shaker). Le creux s'arrête sous la partie large du bouchon (`sommet`) : sans cette limite, il dépasse autour d'une poire de pipette ou d'un dôme. Le plateau (`ovale`, `presentation.js`) s'adapte à tout ce qui est posé, bouchon compris.

### Contenances des parfums

`TAILLES` (`flacons.js`) donne les flacons de 15, 30 et 100 ml : proportions relevées sur les photos, échelle déduite du volume de verre, car les sites ne publient pas les dimensions. Dans la fiche, `comparer` (`presentation.js`) aligne les contenances du parfum et garde le même cadre pour toutes ; sans ce cadre commun, la caméra s'approche des petits flacons et les fait paraître aussi grands. Les voisins s'effacent quand on ouvre le flacon.

La fiche produit utilise un rendu des couleurs neutre (`COULEURS_VRAIES`, `presentation.js`), pour que l'emballage garde la teinte de la photo. Le reste du jeu garde le rendu « cinéma ».

Emballages que les marques ne montrent pas : la plupart des barres, sachets, repas et boissons Physiomins. Ne pas en inventer : l'aliment se présente seul, comme sur sa photo officielle (`seul`, `contenus.js`), sur un petit socle blanc en rayon et sans bouton d'ouverture dans la fiche. Le jour où la marque montre la face réelle, ajouter la référence dans `tools/ville/faces.json` : la boîte ou le sachet revient tout seul. C'est le cas des barres calisson (434) et nougat (433), relevées dans des vidéos de la marque. Le spéculoos (428) y apparaît aussi, mais des doigts cachent une partie du carton.

Quand l'encre dorée d'un flacon se détache mal du verre, `blocs` la reprend sur l'étui, où elle est noire, et la replace zone par zone (Glow +, `glowplus`).

Une face prise dans une vidéo se range dans `tools/ville/sources/` (`source` dans `faces.json`), sans personne reconnaissable. `blanc` donne la couleur que prend le blanc du carton dans la scène, partout ou à chaque coin, pour retrouver ses vraies couleurs.

## Vidéos des marques

`videos.json` liste les vidéos de `comptes` (chaînes YouTube et comptes Instagram liés dans le pied de page des sites). Une ligne par vidéo :

- `id` : identifiant YouTube, ou `site-…` pour un extrait hébergé sur le site de la marque (`source: "site"`, adresse dans `fichier`).
- `titre` : court et factuel, sans promesse de santé. `duree` en secondes, `format` `vertical` ou `horizontal`.
- `produits` : références des produits montrés (`657`, `g:satin-silk`, `*0`). Liste vide pour un film de marque, qui n'apparaît dans aucune fiche.

Les vidéos sont des vignettes à la suite des photos du produit, et se lisent à la place de la grande photo. Sur petit écran, `insLayout()` déplace la galerie dans la fiche. Le navigateur ne demande rien à YouTube avant l’accord du visiteur, demandé sur la première vidéo et gardé dans `novi-youtube` : les vignettes sont relayées par `/api/ville-vignette/[id]`, qui n'accepte que les identifiants de `videos.json`. Le lecteur est `youtube-nocookie.com`, seul domaine autorisé dans `frame-src` (`next.config.ts` et `public/_headers`). Une iframe YouTube ne peut pas devenir une texture 3D : pour un écran dans la ville, utiliser les extraits `source: "site"`.

## Vendeurs IA

Un vendeur par boutique, au comptoir. Il se présente comme une IA, conseille les produits du catalogue, emmène le visiteur devant le rayon et fait visiter la boutique.

1. `repondre()` (dans le navigateur) traite d'abord les garde-fous, puis les questions de fait : prix, contenances, stock, comparaison, « où est… ». Ces réponses ne coûtent rien.
2. Pour une envie ou un conseil, le jeu interroge `/api/ville-vendeur`. Le modèle reçoit au plus neuf fiches et répond par des numéros de fiches et deux phrases.
3. `controler()` jette la réponse si elle cite un chiffre, un ingrédient, un effet ou un produit absent des fiches retenues. Le jeu affiche alors sa réponse du catalogue, comme en cas de panne, de lenteur ou de quota atteint.

- **Repère** : pendant la conversation et le trajet, `REPERE.viser(objet)` encadre le produit exact, avec son nom, son rayon et son prix. Hors de la vue, une pastille dit de quel côté se tourner. Le quiz et les quêtes s'en servent aussi. Le rayon vient de `userData.rayon`, posé par `enRayon()` dans `makeShop` : un nouveau présentoir doit passer par là.
- **Santé** : aucun conseil. Chez Physiomins, le modèle ne voit jamais un complément alimentaire et ne rédige rien ; un complément n'apparaît que si le visiteur le nomme ou demande ce rayon. Ne pas assouplir `MEDICAL` et `BESOIN_SANTE` sans relire les tests.
- **Coût** : l'offre gratuite de Workers AI donne 10 000 neurones par jour, pour tout le compte Cloudflare. Chaque appel est réservé dans la table D1 `ville_ia` avant de partir, et tout s'arrête à `VILLE_IA_PLAFOND` (`wrangler.jsonc`, 8 000 en production, 1 000 en préproduction). Mettre 0 coupe l'IA sans couper les vendeurs.
- **Limites par visiteur** : 8 demandes par minute (liaison `VILLE_IA_DEBIT`) et environ 40 par jour, comptées en mémoire.
- **Données** : ni message, ni réponse, ni adresse IP dans la base ou les journaux.
- **Changer de modèle** : `MODELE`, `ENTREE` et `SORTIE` dans `ville-vendeur.ts`. Vérifier qu'il est ouvert au plan gratuit et qu'il n'est pas annoncé en retrait.

## Question au micro

Dans la conversation avec un vendeur, le bouton micro remplace le clavier : on parle, l'écoute s'arrête après 1,3 s de silence, et la question part comme un message écrit.

1. `ecoute.js` ouvre le micro le temps de la question. `suivreParole()` repère la parole et son seuil suit le bruit autour. Si personne ne parle pendant 6 s, rien n'est envoyé.
2. Le son utile devient un WAV mono 16 kHz, le même pour tous les navigateurs, et part vers `/api/ville-ecoute`.
3. Whisper (`MODELE_ECOUTE`, Workers AI) écrit la phrase en français. Il reçoit les noms de produits de la boutique pour mieux les écrire. `nettoyer()` jette les phrases qu'il invente sur un silence.
4. `corrigerNoms()` remet les noms de produits étrangers que Whisper écrit comme il les entend : « ne l'y pas faire » redevient « The Lip Affair ». `ecoute-noms.js` compare les sons, pas les lettres, et devient très exigeant quand tous les mots entendus sont français.
5. Le texte passe par `envoyer()` : mêmes garde-fous et mêmes réponses qu'au clavier.

- **Coût** : 46,63 neurones par minute de son, soit 2 à 4 par question et 10 au plus, sur le même plafond que les vendeurs (`ville_ia`). Limites : 8 questions par minute et 40 par jour et par visiteur.
- **Données** : ni son ni texte dans la base ou les journaux. À la différence du clavier, les garde-fous passent après la transcription : le son est déjà parti vers Workers AI. La page de confidentialité le dit.
- **Nouveau produit au nom étranger** : ajouter ses mots dans `catalogue/prononciations.json`, écrits comme un Français les entend. Un nom mal compris : ajouter ce que Whisper a écrit dans `src/lib/ville-ecoute-noms.essais.json`.
- **Voix de proximité** : `net.prive` la coupe pendant la question, pour que les visiteurs proches ne l'entendent pas.
- **Sans micro**, refusé ou en panne : le champ de texte reste utilisable et dit pourquoi.

## Casque et micro

Onglet « Casque et micro » des paramètres : appareil, volume, bruit, écho et test de chacun. Les choix restent dans `novi-settings`, sur l'appareil du visiteur.

- **Sortie** : tout le son du jeu passe par `AU.out`, jamais par `ctx.destination` directement, sinon il ignore le casque choisi. `AudioContext.setSinkId` la change ; sans lui (Firefox), le son passe par une balise audio. Sans aucun des deux, l'onglet renvoie aux réglages de l'appareil. Une vidéo YouTube garde la sortie du navigateur.
- **Micro** : toujours l'ouvrir par `APPAREILS.ouvrir()` (voix de proximité) ou `demander()` (question au vendeur). `deviceId` est demandé en `exact`, car Chrome ignore `ideal`, puis sans appareil s'il est débranché.
- **Changement en direct** : `changerMic()` remplace la piste des liaisons en cours (`replaceTrack`), sans les couper. Même chemin quand le micro est débranché.
- **Test du micro** : quatre secondes gardées en mémoire puis réécoutées, voix de proximité coupée (`net.essai`). Rien n'est envoyé.
- **Noms des appareils** : le navigateur les cache tant que le micro n'est pas autorisé, d'où le bouton « Afficher mes appareils ».

## Voix des personnages

Les phrases sont enregistrées d'avance avec Chatterbox Multilingual (V3), un modèle libre, dans neuf voix. Le jeu ne se sert jamais de la synthèse vocale du navigateur : selon l'appareil, elle sonne comme un robot. Rien n'est calculé en ligne, donc aucun coût ni quota.

- **Timbre de chaque personnage** : Chatterbox imite `tools/ville/voix-modeles/<voix>.flac`. Ces modèles ont été inventés par Qwen3-TTS VoiceDesign à partir d'une description (résumée dans `repliques.json`) : ce ne sont les voix de personne. Ne pas y mettre l'enregistrement de quelqu'un sans son accord écrit.
- **Réponses variables** (prix, comparaison, texte de l'IA) : le texte complet s'affiche et le vendeur en dit une version courte, « J'ai trouvé : Vanille Nuage. » (`versionDite`). Aucun prix n'est dit dans ces versions, car il peut changer.
- **Nouveau produit, ou phrase modifiée** : `python3 tools/ville/voix.py --modele DOSSIER --ecoute DOSSIER`. Seules les phrases nouvelles sont calculées (environ 15 secondes chacune sur 4 cœurs, 5 avec `--carte` sur une carte graphique NVIDIA). En attendant, un produit sans enregistrement est annoncé par « Voici ce que j'ai trouvé pour vous. », et le test `ville-voix.test.ts` échoue pour le rappeler.
- **Contrôle** : chaque phrase est réécoutée par reconnaissance vocale, et recommencée jusqu'à trois fois si elle ne correspond pas au texte. Les pauses de plus d'une demi-seconde sont raccourcies (`resserrer`). Le script affiche la note de chacune ; une note basse sur un nom anglais est normale.
- **Fichiers des modèles**, hors du dépôt : `ResembleAI/chatterbox` sur Hugging Face (`ve.pt`, `conds.pt`, `grapheme_mtl_merged_expanded_v1.json`, `Cangjie5_TC.json`, `t3_mtl23ls_v3.safetensors`, `s3gen_v3.pt`). `chatterbox-tts` 0.1.7 cherche les deux derniers sous les noms `t3_mtl23ls_v2.safetensors` et `s3gen.pt` : les renommer. Pour l'écoute, Whisper small au format CTranslate2.
- **Noms anglais** : les ajouter à `anglais` dans `repliques.json`. Lus dans une phrase française, ils sont méconnaissables ; `voix.py` les enregistre donc à part, en anglais et avec la même voix, puis colle les morceaux.
- **Mot mal prononcé** : une ligne dans `DIRE` (`voix-repliques.js`). Une phrase ratée : `--refaire EMPREINTE`, le résultat change à chaque calcul.
- **Licences** : Chatterbox est sous licence MIT, Qwen3-TTS sous Apache 2.0. Chatterbox ajoute un filigrane inaudible qui signale une voix artificielle : le laisser. Garder « voix de synthèse » dans les paramètres et sous la conversation du vendeur.

## Recherche par le sens

Menu > « Rechercher un produit », ou touche R. « Un truc doux pour l'hiver » trouve des produits des quatre boutiques sans le mot exact. « Y aller » place le visiteur à l'entrée de la boutique, tourné vers le produit encadré.

1. `regles()` (navigateur, puis serveur) arrête les messages de santé, de détresse ou personnels : ils ne partent pas.
2. `/api/ville-recherche` transforme la phrase en vecteur avec bge-m3 (Workers AI) et la compare aux vecteurs calculés d'avance. Rien n'est téléchargé par le visiteur : le même modèle dans le navigateur pèserait plusieurs centaines de mégaoctets.
3. `classer()` ajoute les mots en commun, le budget et les refus (« pas trop sucré »), puis garde huit produits au plus, trois par type.
4. IA absente, lente ou quota atteint : le jeu cherche avec les mots et le dit.

- **Un produit sort mal** : ajouter une phrase dans `envies.json`, puis `python3 tools/ville/envies.py`. Pas de promesse de santé, même si ces phrases ne sont pas affichées. Un nouveau produit sans envie se trouve par ses mots, puis par sa description une fois le script relancé.
- **Essais** : `src/lib/ville-recherche.essais.json` liste des phrases et les produits attendus. Après en avoir ajouté une (`sens` est la phrase sans budget ni refus), lancer `envies.py --essai`.
- **Compléments alimentaires et roll-on** : ils n'ont pas de vecteur. Ils ne sortent que si le visiteur les nomme, ou nomme leur type (« infusion »).
- **Coût** : environ 0,02 neurone par recherche, pris sur le même plafond que les vendeurs (`ville_ia`). Limite : 8 recherches par minute et par visiteur.
- **Changer de modèle** : `MODELE_SENS` et `envies.py` ensemble, puis revoir `SEUIL` dans `recherche-savoir.js`.

## La ville en anglais

`/ville/en/` et son miroir `/essayage/en/` sont **fabriqués** à partir du français, avant chaque build, chaque `npm run dev` et chaque lancement des tests. Ces dossiers ne sont pas versionnés : ne jamais y écrire, corriger le français ou un dictionnaire.

```bash
node tools/ville/anglais/generer.mjs             # fabrique et liste les textes encore en français
node tools/ville/anglais/generer.mjs --inutiles  # liste aussi les traductions qui ne servent plus
```

| Fichier de `tools/ville/anglais/` | Contenu |
| --- | --- |
| `page.json`, `code.json` | Textes des pages HTML et des modules : `{ "français": "anglais" }`. `{0}` est un trou du gabarit, `<1>` une balise. `"fichier::texte"` ne vaut que pour ce fichier |
| `catalogue.json`, `fiches.json` | Textes des fichiers du catalogue et descriptions des produits, ligne par ligne |
| `noms.json` | Nom anglais d'un produit au nom français. Le vrai nom reste affiché ; l'anglais s'y ajoute sur la fiche et sert à la recherche |
| `savoir.mjs` | Ce que comprennent et disent les vendeurs et la recherche, expression par expression |
| `generer.mjs` | Remplacements de code (prix `€39.00`, chemins, `langue`), avec le nombre attendu : le script s'arrête si un passage a changé |

- **Nouveau texte ou nouveau produit** : `src/lib/ville-anglais.test.ts` échoue et nomme le texte sans traduction. L'ajouter au dictionnaire, relancer. Un mot seul sans accent peut lui échapper dans un module : regarder l'écran.
- **Garde-fou modifié en français** : modifier aussi son expression dans `savoir.mjs`. L'anglais garde l'expression française et y ajoute la sienne, car un visiteur peut écrire dans les deux langues.
- **Serveur** : le jeu envoie `langue: "en"`. `src/lib/ville-langue.ts` choisit le catalogue et les règles, `ville-vendeur.ts` les consignes du modèle. Les vecteurs de recherche sont les mêmes : bge-m3 comprend les deux langues. Au micro, la correction des noms étrangers (`corrigerNoms`) ne sert qu'en français.
- **Un mot écrit par une feuille de style** passe par une variable (`--mot-fermer`), que la page anglaise remplace.
- **Voix** : `public/ville/voix-en/` et `catalogue/voix-en.json`, enregistrés par `tools/ville/anglais/voix.py` (mêmes voix et même moteur que le français, noms de parfums dits en français). Texte modifié ou produit ajouté : le relancer, seules les phrases nouvelles sont calculées, puis écouter leur fin, où le moteur laisse parfois un bruit à couper. Sans enregistrement, le texte s'affiche seul : jamais une voix française sur un texte anglais.
- Restent en français : les vrais noms de produits, les textes imprimés sur les emballages, les bandeaux lus sur les sites des marques, les pages du portfolio liées depuis le jeu.

## Interface plein cadre

La 3D occupe tout l'écran. En haut, le nom du lieu, le panier s'il n'est pas vide, et Menu. En bas, l'action du moment et ce que vise le regard. `plein-cadre.js` n'a pas d'état propre : il relit celui du jeu et appelle les fonctions existantes, reçues dans `creerPleinCadre(ctx)`.

- **Menu unique** (`#pause`) : recherche, plan, panier, quêtes, visiteurs, personnage, paramètres, statistiques, commandes, règles, portfolio, avec la carte à droite. Une nouvelle fonction s'ajoute là, pas à l'écran.
- **Un seul panneau ouvert à la fois**, en plein écran sur la scène assombrie. `toutFermer()` ferme les autres ; `body.cPanneau` cache le reste.
- **Vendeur en sous-titres** : seule la dernière réplique s'affiche, « Relire » montre tout l'échange. S'il est loin, on s'avance jusqu'au comptoir, le regard se tourne vers lui et le champ se resserre (`loupe.serrer`).
- **Touche T** : `action()` choisit selon la situation. Sur la place il ouvre le plan ; en boutique il parle au vendeur ; pendant la conversation il mène au rayon ; en suivant le vendeur il prend le produit ; produit en main il l'ajoute au panier. Il s'efface pendant un mini-jeu.
- **Une seule carte** (`#minimap`), déplacée entre le menu, le plan et l'écran (réglage « Mini-carte à l'écran », éteint au départ).
- **Fiche produit** : tout défile dans `#insCorps`, sauf les boutons d'achat (`.insCta`) qui restent entiers dessous, quelle que soit la hauteur d'écran ; texte à gauche, objet au centre, photos à droite ; sur téléphone, objet à gauche et fiche à droite. `insLayout` centre l'objet entre les deux. Sur petit écran (`petitEcran`), les boutons sont compacts pour que le texte se lise dès l'ouverture : vignettes en une rangée, onglets sur une ligne, notes des vidéos et lien vers la fiche complète après le texte.
- **Chargement** (`#loader`) : la place à la saison du jour, `img/chargement-<saison>.webp`, refaite par `node tools/ville/images.mjs chargement`. Le jeu occupe le processeur pendant ce temps : n'animer que `transform` et `opacity`, le reste se fige.
- **Accueil en portrait** : pseudo et « Entrer » dans le premier écran, puis le mode d'emploi, les réglages et les liens. L'ordre est donné par `order` dans `plein-cadre.css`.
- **Couleurs, police, arrondis** : les variables en tête de `plein-cadre.css`. Dans les panneaux, les mêmes variables sont inversées (texte clair) : écrire `var(--encre)` et non une couleur.

## Du panier aux vrais sites

La caisse du jeu reste simulée. Sous chaque marque du panier, et sur le ticket, `achats.js` ajoute le chemin vers le vrai site. Un panier mélangé donne un accès par marque, car chaque site encaisse séparément.

- **Jozz, Senteurs, Pur Eden** (WooCommerce) : un lien `/checkout-link/?products=id:quantité,…` ouvre la page de commande avec tous les articles, dans la bonne teinte ou contenance. Il **remplace** le panier déjà commencé sur ce site. Les articles épuisés sont ignorés par le site ; s'ils le sont tous, il affiche une erreur, d'où la liste `epuises`.
- **Physiomins** (PrestaShop) : aucun lien ne remplit un panier de plusieurs produits, et `/panier?add=1` renvoie à l'accueil un visiteur qui n'a pas encore de cookie du site. Le jeu ouvre donc chaque fiche, quantité réglée par `?quantity_wanted=`.
- Un produit sans identifiant ou sans choix connu ouvre sa fiche.
- Nouvelle teinte ou nouveau produit : `node scripts/catalogues.mjs --achats`.
- Pour vérifier un lien, s'arrêter à la page de commande : ne jamais la valider.

## Vitrines

- **Changer les produits** : `vitrines.json`. Chaque emplacement a deux gradins, `[devant, derrière]`.
- **Changer un film** : ses plans dans `ecrans.json`, puis `python3 tools/ville/ecrans.py jozz`. Seulement des vidéos ou des photos publiées par la marque sur son site. Une vidéo YouTube ne peut pas devenir une texture 3D. Pur Eden n'a pas de vidéo sur son site : son film est monté à partir de ses photos.
- **Offres** : ne jamais les écrire dans `vitrines.json`. Le serveur relit le bandeau du haut de chaque site, au plus toutes les 30 minutes, et le jeu l'affiche avec « En ce moment sur… ». Une offre retirée du site, ou dont la date de fin est passée, disparaît. Si un site ne répond pas, seules restent les phrases permanentes. Si un site change de thème, corriger `SOURCES` (`ville-bandeaux.ts`).
- Un seul film tourne à la fois, chargé en approchant de la boutique. Mouvement réduit ou économie de données : image fixe. Ne pas figer le film quand l'affichage ralentit : c'est devant la vitrine que la scène est la plus lourde, donc il se figeait sous les yeux du visiteur.
- La lumière Blender n'atteint pas la devanture : `lumiere.js` y garantit un éclairage minimum, sinon les produits sont noirs la nuit.
- Les écrans restent sous 80 % de luminosité le jour, 40 % la nuit (`DOUX`), et leur dos est uni : rien n'éblouit depuis l'intérieur.

## Lumière Blender

Les quatre boutiques sont éclairées par une lumière calculée d'avance dans Blender Cycles (la version B du labo). Le jeu garde ses meubles, ses produits et ses personnages : `lumiere.js` ajoute quelques lignes au shader de toutes les `MeshStandardMaterial`, et chaque pixel situé dans une boutique lit la lumière de l'endroit où il se trouve.

- `volume.webp` : la lumière dans l'air, tous les 16 cm, avec sa direction. Elle éclaire meubles, produits, personnages et objet tenu en main.
- `carte.webp` : le sol, les murs et le toit, tous les 4 à 5 cm. Elle porte les ombres sous les meubles.
- `reflets.webp` : panorama de la pièce pour les reflets.
- `lumiere/mesures.json` : dimensions communes aux quatre boutiques, qui ont la même coque.
- Lampes et jour sont deux relevés séparés, que le jeu additionne selon l'heure.
- Les fichiers se chargent une fois la ville ouverte, la boutique la plus proche d'abord. Une boutique dont les fichiers manquent garde l'éclairage d'origine. `__game.lumiere.activer(false)` compare avec et sans.
- Une matière qui a son propre `onBeforeCompile` doit appeler `lumiere.brancher(s, r)`, sinon elle garde l'ancien éclairage.

Changer un produit de place ne demande rien. Après avoir déplacé un meuble, une étagère ou une lampe, refaire le calcul (environ 15 minutes par boutique sur 4 cœurs) :

```
export BOUTIQUE=jozz LABO=/tmp/bake/jozz            # ou senteurs, physiomins, pureden
node tools/ville/labo/extraire.mjs
cd tools/ville/labo && python preparer.py
python eclairer.py --reflets                        # panorama
python eclairer.py --volume                         # lumière (--essai --volume : brouillon en 3 minutes)
python volume_ecrire.py $BOUTIQUE
```

## Météo et saisons

- `?saison=noel|hiver|printemps|ete|automne` et `?meteo=soleil|nuages|neige|tempete|pluie|orage|brouillard` forcent une ambiance. Les mêmes choix sont dans les réglages.
- En « Auto », la saison suit la date (Noël du 1er décembre au 6 janvier) et le temps change toutes les 4 minutes. Il est calculé depuis l'heure : tous les visiteurs ont le même, sans serveur. Fréquences dans `CLIMAT` (`saisons.js`).
- La neige n'est pas un objet : le shader blanchit ce qui regarde le ciel. `manteau.relever()` photographie la ville d'en haut une fois par saison pour savoir ce qui est abrité. Un nouveau toit doit avoir `castShadow` pour abriter.
- Seul le décor posé à l'origine du monde (fusionné par `bAdd`) prend la neige : un objet dont la position dépasse 30 cm de haut reste sec, comme les personnages.
- Couleurs de saison : le shader reconnaît les verts. Pelouse et feuillage changent, les sapins (vert plus sombre) non.
- Le spectacle de Noël dure 70 s. Il part à la tombée de la nuit, ou avec la boîte rouge au pied du sapin. Les guirlandes suivent les notes jouées par `musicTick`.
- Mouvement réduit : ni éclairs, ni feux, ni traîneau, ni scintillement, et trois fois moins de flocons. Qualité basse : 16 % des flocons, pas d'aurore ni de paillettes.

## Fluidité

- **Les rayons ne se vident jamais** dans la boutique où l'on est, quel que soit le réglage. L'intérieur d'une boutique à plus de 17 m n'est pas dessiné.
- En qualité Auto, si le jeu passe sous 42 images par seconde, `fluidite.js` réduit d'abord la finesse de l'image, cran par cran, et la remonte ensuite. Les effets ne baissent qu'en dernier recours, car changer les ombres oblige à recompiler toutes les matières.
- Sur téléphone, Auto part de Haute, avec une image plus fine que sur ordinateur (`Q`, `index.html`) : les points de l'écran y sont si serrés que les produits en rayon étaient flous à distance. La finesse s'y arrête à 75 % (`ECHELLES_TACTILE`), puis ce sont les effets qui baissent. Après une perte de mémoire graphique, la page rechargée repart en Basse.
- `fusion.js` réunit les pièces immobiles. Toutes les matières unies n'en font qu'une : couleur, rugosité, métal et reflets passent dans les sommets. Une matière dont la couleur change en cours de jeu ne doit donc pas passer par `bAdd`.
- À la fin de `makeShop`, `meubler` réunit aussi les meubles posés par `mesh()`. L'objet d'origine reste en place, invisible, pour les collisions et le regard : le déplacer ou le recolorer ensuite ne se verra pas. Un objet qui bouge se déclare dans `sauf`, porte `userData.kind`, ou s'ajoute après cet appel.
- Deux pièces exactement au même niveau : la dernière dessinée gagne, selon l'ordre d'arrivée des matières (`rangs`). Mieux vaut les écarter d'un millimètre.
- Au loin, les personnages perdent les détails plus petits qu'un pixel (`simplifier`, `fluidite.js`).
- Un effet qui ne diffère que par un nombre se règle par un uniforme et non en l'écrivant dans le shader (`fresnelMat`) : chaque variante est un programme de plus à compiler au chargement.
- Les modules et les données sont demandés dès l'ouverture par les `<link rel="modulepreload">` et `<link rel="preload">` d'`index.html`. Un module ajouté ou retiré se reporte dans cette liste : `ville-chargement.test.ts` le vérifie.
- Aucun film de vitrine n'est téléchargé avant l'entrée en jeu.
- Le décor fusionné oublie sa géométrie une fois envoyée à la carte graphique. `?garder` la conserve pour `extraire.mjs`.
- Dans une boutique éclairée par Blender, le shader ne calcule ni soleil, ni ombres, ni lampes. Les huit lampes des boutiques ne servent que si les fichiers de lumière manquent.
- En quittant la page, le contexte graphique est libéré. S'il est perdu en cours de jeu, la page se recharge une fois.

## Multijoueur

Le navigateur ouvre un WebSocket sur `/ville/salon`. `worker.ts` le confie à `src/salon/entree.ts`, qui choisit un salon : un Durable Object `Salon` par salon, 24 visiteurs chacun. Les salons publics `place-1` à `place-4` se remplissent l'un après l'autre. `/ville?salon=code` ouvre un salon privé.

- **Règles** : `regles.ts` valide et modère tout ce qui arrive. C'est là qu'on ajoute un gros mot, un nom réservé ou un geste (avec `GESTES` dans `js/gestes.js`). Les bornes de `TRAITS` sont les mêmes dans `js/apparence.js`.
- **Vie privée** : rien n'est enregistré. Un message n'est envoyé qu'aux visiteurs à moins de 22 m. L'adresse IP n'est gardée que sous forme d'empreinte salée, 15 minutes au plus après une exclusion.
- **Abus** : débit limité, trois fautes mettent en sourdine une minute, trois signalements d'adresses différentes excluent un quart d'heure, quatre connexions par adresse et par salon.
- **Panne ou quota atteint** : le jeu essaie l'ancien serveur Render, puis reste jouable seul. Un salon privé ne bascule pas sur Render.
- **Tout couper** : variable `VILLE_SALON` à `ferme` dans Cloudflare.
- **Voix** : directe entre navigateurs voisins, après accord. Pour passer les réseaux fermés (4G, entreprise), renseigner les secrets `TURN_KEY_ID` et `TURN_KEY_API_TOKEN` (Cloudflare Realtime) : `npx wrangler secret put TURN_KEY_ID`.
- **Coût** : offre gratuite. 20 messages reçus comptent pour une requête, les messages envoyés sont gratuits, et l'objet dort quand personne ne bouge. Un salon actif en continu utilise environ 83 % de la durée gratuite du jour ; au-delà, le multijoueur s'arrête jusqu'à minuit UTC, sans facture.
- **Déploiement** : la migration `salon-v1` de `wrangler.jsonc` ne doit plus être modifiée une fois en ligne. Pour changer la classe, ajouter une migration.

Dans `index.html`, il reste le chat et la voix ; les appels au module passent tous par `MULTI`. Un personnage de visiteur se fabrique un par un (`habiller`) pour ne pas faire sauter l'image.

## Quêtes et mini-jeux

`index.html` crée les quêtes avec `creerQuetes(ctx)` et n'appelle ensuite que `maj`, `cadrer`, `interagir`, `carte` et `demarrer`. Tout le reste est dans `public/ville/js/quetes/` :

| Fichier | Rôle |
|---|---|
| `index.js` | Place les objets dans la ville, lance les jeux, carnet (touche J), étoiles cachées |
| `regles.js` | Calculs purs : score d'un parfum, mélange de pigments, étoiles, médailles, fantôme. Testé par `src/lib/ville-quetes.test.ts` |
| `progres.js` | Sauvegarde sur l'appareil (`novi-quetes`), relue sans jamais lui faire confiance |
| `interface.js`, `quetes.css` | Panneaux, carte d'objectif, bouton |
| `monde.js` | Coffre, orgue à parfums, portes, particules |
| `chasse.js` | Les quatre sceaux et le feu d'artifice |
| `atelier.js`, `teintes.js`, `commande.js`, `herbier.js`, `course.js` | Un fichier par mini-jeu |

- **Ajouter une énigme, un client, un ingrédient ou une plante** : une ligne dans `quetes.json`. Les tests vérifient que chaque référence existe dans le catalogue.
- **Aucun cadeau ni remise** : les jeux ne font gagner que des points et des médailles. Ne pas promettre d'avantage au nom des marques sans l'accord de Lucas.
- Les notes des parfums sont une approximation pour le jeu, et la fiche précise que la création n'est pas en vente.
- Sans `quetes.json`, la ville reste jouable et le bouton n'apparaît pas.
- Quand la souris est prise par le jeu, les boutons à l'écran ne se cliquent pas : chaque action a sa touche (J carnet, H indice, X arrêter).
- Après avoir ajouté un obstacle, une étoile ou une porte : `python3 tools/ville/quetes.py acces`.

## Labo de rendu

`/ville/labo` compare la même boutique, extraite du jeu : **A** le rendu actuel, **B** Three.js avec une lumière calculée dans Blender Cycles, **C** Babylon.js 9 avec la même lumière. Rien n'est relié au jeu ni référencé. Les fichiers de `public/ville/labo/donnees/`, `captures/` et `mesures.json` sont produits par des scripts : ne pas les modifier à la main.

Pour les refaire après un changement de la boutique, dans cet ordre (fichiers de travail dans `/tmp/labo`, ou `$LABO`) :

```
pip install bpy numpy scipy pillow pyoidn cffi      # Blender en module Python, sans interface
node tools/ville/labo/extraire.mjs                  # ouvre le jeu et recopie la boutique
cd tools/ville/labo
python preparer.py && python elaguer.py             # familles, atlas, triangles jamais vus
python eclairer.py --rendu                          # facultatif : une image de contrôle en 30 s
python eclairer.py                                  # la lumière, environ 25 minutes sur 4 cœurs (--reprise après une coupure)
python assembler.py                                 # fichiers servis au navigateur
node mesurer.mjs                                    # mesures et captures
```

- Relancer `preparer.py` impose de refaire l'éclairage si la géométrie change : la lumière suit l'ordre des sommets.
- Les lampes sont décrites dans `eclairer.py`, aux mêmes endroits que les luminaires de `decors.js`.
- `vendor/babylon.js` ne contient que ce que la version C utilise : ajouter un export dans `babylon-entree.js`, puis `construire-babylon.mjs`.

## Vérifier

```
npx vitest run src/lib src/salon
npm run cf:build && npx wrangler dev --local --port 8787     # le site et le salon, comme en ligne
node tools/ville/salon.mjs                            # vérifie le salon avec de vraies connexions
python3 tools/ville/voir.py boutiques
python3 tools/ville/voir.py deballer 428,16294
python3 tools/ville/voir.py loupe jozz fond
python3 tools/ville/voir.py passants
python3 tools/ville/essais.py planche 8490,13440   # coffret, puis chaque article ouvert avec son échantillon
python3 tools/ville/essais.py tout
python3 tools/ville/portee.py
python3 tools/ville/quetes.py acces
python3 tools/ville/quetes.py planche            # ajouter « tel » pour un téléphone
npm run build
npx playwright test tests/e2e/ville.spec.ts tests/e2e/ville-plein-cadre.spec.ts tests/e2e/ville-recherche.spec.ts tests/e2e/ville-meteo.spec.ts tests/e2e/ville-quetes.spec.ts tests/e2e/ville-ensemble.spec.ts tests/e2e/ville-labo.spec.ts
```

Les planches arrivent dans `.captures/` (ignoré par Git). Compter cinq à six minutes pour les tests Playwright sans carte graphique.

## Publier une version

1. Dans `public/ville/index.html` : le numéro (`Prototype v…`, plusieurs endroits) et une ligne dans le carnet, qui porte `class="now"`. Traduire la ligne dans `tools/ville/anglais/`.
2. Dans `content/site/projets.json` : la frise (`timeline`), le nombre de versions (`result`) et, si besoin, les points forts.
3. L'article `content/blog/ville-3d-groupe-novi-marques-navigateur.md` : le numéro cité à la fin, `updatedAt`, et ce qui a changé pour le visiteur. Les voix, la recherche et le micro ont leur propre article, `voix-recherche-micro-ville-3d.md`, avec des extraits audio dans `public/audio/blog/voix-ville/` : le revoir si l'un des trois change.
4. Les images : `node tools/ville/images.mjs`, site lancé avec `npm run build && npm run start`. Essayer d'abord avec `ESSAI=/tmp/essai` pour regarder sans rien remplacer. Compter près d'une minute par image sans carte graphique. Le miroir se refait à la main.
5. La vidéo d'aperçu, si la place a changé : `node tools/ville/images.mjs film noel` (ou `hiver`).

Les visiteurs des images sont des personnages de démonstration, posés par le script.

## Quand plusieurs modules se partagent l'écran

- **Sortir du miroir** : « Quitter » reste en haut à gauche du miroir, caméra allumée ou non. Échap et le bouton retour du téléphone font la même chose (`openMirror` ajoute une étape à l'historique). Retirer l'iframe coupe la caméra : `tests/e2e/ville-essayage.spec.ts` le vérifie.
- **Miroir sur téléphone** : l'image remplit la scène et suit le visage (`cadrer`, `essayage.js`), les outils tiennent en colonne à droite. Tenu droit, le panneau se réduit à une rangée qui défile (`RANGEES`) et un réglage (`REGLAGES`). « Détails » déplie le panneau complet. Un nouvel onglet sans rangée s'ouvre déplié. La caméra est demandée debout (720 × 1280) quand le téléphone est droit : demandée couchée, Chrome la recadre en carré et coupe le visage. Le miroir libère l'orientation (la ville impose le paysage en plein écran) et se recadre d'un coup quand le téléphone tourne.
- **Touches déjà prises** : E, F, C, M, B, V, T (action du moment), R (recherche), G (gestes), J (carnet), H (indice), X (arrêter un jeu), Entrée, Tab, Échap, et O, L, Espace en main. En choisir une autre pour un nouveau module.
- Pendant une conversation avec un vendeur, `body.vdOuvert` est posé : le carnet et la roue ne s'ouvrent pas, l'énigme passe à gauche du dialogue.
- Un nouvel élément d'interface s'ajoute à la liste de `quetes.css` (`.qpanneau`, `.qcine`), pour disparaître pendant les jeux et la cinématique.
- `tests/e2e/ville-ensemble.spec.ts` vérifie ces croisements.

## Pièges connus

- `mesh()` n'accepte qu'une matière, pas un tableau.
- Les étagères sont entre 98 et 166 cm : plus bas, les étiquettes ne se lisent plus debout.
- Les produits en rayon sont fusionnés par boutique : seules les zones de prise invisibles sont cliquables.
- Une géométrie modifiée à partir d'un cylindre ou d'une boîte doit recevoir `G.type = 'BufferGeometry'`, sinon la version allégée la recrée.
- Les objets mis en scène ont deux finesses : détaillée en main (`hq`), légère en rayon. Comparer `voir.py boutiques` avant et après : il affiche les triangles et les appels de dessin.
- Un personnage est fusionné en trois objets : sa couleur est dans ses sommets, pas dans sa matière.
- La main gauche est la main droite retournée (échelle négative). Ses positions s'écrivent comme à droite, et rien ne doit être posé dedans : une étiquette y serait à l'envers.
- Un geste ajoute sa rotation à la tête du personnage. Il faut donc remettre la tête à zéro à chaque image avant `jouer()`, sinon elle tourne sans fin.
- La boutique est tournée : les positions de `decors.js` sont locales, porte vers +z, mur du fond à z = −6.
- Un `next-server` resté ouvert sert l'ancienne version et fausse les tests.
- Adresse officielle du jeu : `/ville/`, avec la barre finale (canonique, sitemap, liens). Cloudflare redirige `/ville` vers elle ; une canonique sans la barre pointerait vers une redirection et Google n’indexerait pas la page.
- La politique de sécurité de `/ville` et `/essayage` interdit tout script externe. Pour les images, seuls les sites des marques sont autorisés, et seulement dans `/ville`.
- Le filtre de confort s'applique avant le maquillage et reste actif sur « Avant » : la comparaison ne montre que les produits. Garder la mention « ce n'est pas l'effet des produits ».
- Ne jamais publier de capture du miroir montrant une vraie personne.
