# La ville du Groupe Novi

Jeu 3D dans le navigateur (`/ville`) et miroir d'essayage Jozz Beauty (`/essayage`). Ce fichier est la référence du projet : le lire avant de modifier la ville, le mettre à jour avec le code.

## Où se trouve quoi

| Sujet | Fichier |
|---|---|
| Boucle du jeu, boutiques, produits en main, panier, caisse | `public/ville/index.html` (un seul module, Three.js r160 local) |
| Main du joueur | `public/ville/js/main-joueur.js`, modèle `modeles/main.glb` |
| Démarche, regard, gestes et arrêts des passants | `public/ville/js/vie.js` |
| Contenu des paquets (déballage, présentoirs) | `public/ville/js/contenus.js` |
| Trousses, sacs, pinceaux, sachets, pochons | `public/ville/js/maroquinerie.js` |
| Snacks, repas et boissons servis hors du paquet | `public/ville/js/gourmandises.js` |
| Flacons de parfum 15, 30 et 100 ml | `public/ville/js/flacons.js` |
| Arrière-caisse, spots, colonnes, néons, coins signature | `public/ville/js/decors.js` |
| Contenances, comparaison, « va bien avec », coffrets | `public/ville/js/conseil.js` |
| Miroir : suivi du visage et maquillage | `public/essayage/essayage.js` |
| Looks et versions Light, Complet, Full face | `public/essayage/looks.json`, `versions.js` |
| Filtre de confort (réglages, lumières) | `public/essayage/filtres.js`, calcul dans le shader d'`essayage.js` |
| Statistiques | `src/lib/ville-stats.ts`, page `/admin/ville` |

Le nouveau code va dans un module de `public/ville/js/`, pas dans `index.html`.

## Les données

Une information n'est écrite qu'à un endroit.

| Fichier | Contenu | Qui l'écrit |
|---|---|---|
| `public/ville/catalogue/gamme.json` | Produits, forme 3D, couleurs, rangement | `tools/ville/gamme.py` |
| `public/ville/catalogue/sites.json` | Prix, stock, contenances, descriptions, photos | `scripts/catalogues.mjs` |
| `public/ville/catalogue/conseils.json` | Familles, contenu des coffrets, accords | À la main |
| `public/essayage/catalogue.json` | Gamme permanente Jozz et teintes | Import du fichier Excel |
| `public/essayage/looks.json` | Looks, occasions, gestes | À la main |

`sites.json` l'emporte sur les prix de `gamme.json`. Les sites sont lus par le script, à lancer depuis un poste qui y accède : `node scripts/catalogues.mjs` (`--sans-photos` pour les prix seuls).

Références dans les rayons et les conseils : `657` pour un identifiant du catalogue, `g:satin-silk` pour la gamme permanente Jozz, `*0` pour un produit vedette.

Si le pare-feu d'un site refuse la copie des images (erreur 403), le script garde leur adresse dans `photosSite` et le jeu les affiche depuis le site. Attendre entre deux images n'y change rien : le refus tombe dès la première. Pour copier les originaux, l'administrateur Cloudflare peut créer une règle « Ignorer » limitée à `/wp-content/uploads/` et à l'en-tête `X-Catalogue-Novi` égal à une clé secrète, puis on lance `NOVI_CLE_IMAGES=la-cle node scripts/catalogues.mjs`. Ne jamais écrire cette clé dans le dépôt. Un nouveau domaine d'images doit être ajouté à `img-src`, dans `next.config.ts` et `public/_headers`.

## Changements courants

- **Déplacer un produit** : `rayons` dans `gamme.json`.
- **Changer les produits de la caisse** : `CAISSE` dans `decors.js`.
- **Ajouter un look** : une entrée dans `looks.json`, avec `occasions`. Les versions Light et Full face sont calculées.
- **Ajouter un argument de vente** : `familles` ou `accords` dans `conseils.json`. Seulement des faits publiés par la marque, sans effet santé promis.
- **Ajouter une barre ou une gaufrette** : une ligne dans `BARRES` ou `GAUFRES` (`gourmandises.js`), couleurs relevées sur la photo du site.
- **Ajouter une trousse** : une ligne dans `TRAITS` (`maroquinerie.js`) : tissu, couleur, zip, place de l'étiquette.
- **Contenu d'un coffret Jozz** : `JOZZ` dans `contenus.js`.

## Vérifier

```
npx vitest run src/lib
python3 tools/ville/voir.py boutiques
python3 tools/ville/voir.py deballer 428,16294
python3 tools/ville/voir.py passants
python3 tools/ville/portee.py
npm run build
npx playwright test tests/e2e/ville.spec.ts
```

Les planches arrivent dans `.captures/` (ignoré par Git). Compter cinq à six minutes pour les tests Playwright sans carte graphique.

## Pièges connus

- Les produits en rayon sont fusionnés par boutique : seules les zones de prise invisibles sont cliquables.
- Une géométrie modifiée à partir d'un cylindre ou d'une boîte doit recevoir `G.type = 'BufferGeometry'`, sinon la version allégée la recrée.
- Les objets mis en scène ont deux finesses : détaillée en main (`hq`), légère en rayon. Comparer `voir.py boutiques` avant et après : il affiche les triangles et les appels de dessin.
- Un personnage est fusionné en trois objets : sa couleur est dans ses sommets, pas dans sa matière.
- La boutique est tournée : les positions de `decors.js` sont locales, porte vers +z, mur du fond à z = −6.
- Un `next-server` resté ouvert sert l'ancienne version et fausse les tests.
- La politique de sécurité de `/ville` et `/essayage` interdit tout script externe. Pour les images, seuls les sites des marques sont autorisés, et seulement dans `/ville`.
- Le filtre de confort s'applique avant le maquillage et reste actif sur « Avant » : la comparaison ne montre que les produits. Garder la mention « ce n'est pas l'effet des produits ».
- Ne jamais publier de capture du miroir montrant une vraie personne.
