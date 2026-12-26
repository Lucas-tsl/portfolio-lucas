---
title: "Une ville en 3D pour les marques du Groupe Novi, dans une simple page web"
summary: "Après une interview de Deltakosh, je me suis lancé seul dans un jeu 3D jouable dans le navigateur : une petite ville où l'on visite les boutiques des Senteurs Gourmandes, de Physiomins, de Jozz Beauty et de Pur Eden, où l'on prend leurs vrais produits en main, où un vendeur IA conseille et où l'on croise les autres visiteurs. Le déclic, les choix techniques et ce que j'en retiens."
seoTitle: "Une ville 3D dans le navigateur pour quatre marques"
description: "Une ville 3D jouable dans le navigateur pour les quatre marques du Groupe Novi : origine du projet, choix techniques et bilan."
category: "Projet / 3D"
tags: ["threejs", "webgl", "jeu-video", "e-commerce", "webrtc", "essayage-virtuel", "groupe-novi"]
publishedAt: "2026-12-23"
updatedAt: "2026-12-26"
cover: "/images/projects/ville-groupe-novi/panorama-soir"
coverAlt: "La ville en 3D de nuit : boutiques éclairées, guirlandes et fontaine sous une aurore boréale verte"
status: "Publié"
---

Je travaille pour le Groupe Novi, qui réunit quatre marques : [Les Senteurs Gourmandes](https://lessenteursgourmandes.fr) (parfums), [Physiomins](https://www.physiomins.com) (compléments alimentaires), [Jozz Beauty](https://jozzbeauty.com) (maquillage) et [Pur Eden](https://pureden.fr) (soins). Chacune a sa boutique en ligne, et ces boutiques se ressemblent toutes : une grille de produits, une fiche, un panier. En décembre, j'ai voulu essayer autre chose : une petite ville en 3D où l'on se promène d'une boutique à l'autre, jouable dans le navigateur, sans rien installer.

![La place de la ville sous la neige : la fontaine au centre, les passants, le grand sapin de Noël et les boutiques Jozz Beauty et Pur Eden](/images/blog/ville-groupe-novi/place-marche.webp)

## Le déclic : une interview de Deltakosh

L'idée vient d'un épisode de Tech Café : [« Il a fait le + cozy des jeux vidéo », l'interview de Deltakosh](https://www.youtube.com/watch?v=mX20_GbvTh8), illustrateur, auteur et développeur. Deltakosh, c'est aussi le créateur de [Babylon.js](https://www.babylonjs.com/), l'un des deux grands moteurs 3D du web.

Deux choses m'ont marqué. D'abord, qu'une seule personne puisse mener un jeu de bout en bout, du dessin au code. Ensuite, que la 3D dans le navigateur ne soit plus une démonstration technique : une page web suffit pour faire tourner un monde complet, sur un ordinateur comme sur un téléphone. Il ne restait qu'à trouver un sujet, et j'en avais un sous la main : faire découvrir les marques pour lesquelles je travaille autrement que par une fiche produit.

## Ce qu'on fait dans la ville

On choisit un pseudo, on entre, et on arrive sur une place de village avec une fontaine, des bancs, des passants, des enfants et des chiens. Autour, les quatre boutiques, chacune à ses couleurs.

![Écran d'accueil de la ville : le titre « La ville du Groupe Novi », les logos des quatre marques et les commandes du jeu](/images/blog/ville-groupe-novi/ecran-accueil.webp)

- **Les vrais produits, en 3D.** Plus de 220 produits des catalogues sont en rayon : parfums, sérums, cures, barres protéinées, palettes, trousses… On les prend en main, on les fait tourner, et une fiche s'ouvre avec le prix, les caractéristiques et un lien vers la vraie boutique. [La liste complète, marque par marque](/projects/ville-groupe-novi/boutiques), existe aussi en texte.
- **Des vitrines animées**, avec des produits que l'on peut prendre depuis la rue.
- **Une recherche par envie** : on écrit « un truc doux pour l'hiver », et la ville propose des produits des quatre boutiques, puis y emmène.
- **Un vendeur IA dans chaque boutique**, qui conseille et mène jusqu'au rayon, et des passants qui flânent, s'arrêtent devant une vitrine ou discutent entre eux.
- **Les autres visiteurs.** On les croise sur la place, on leur fait signe, on leur écrit dans un chat de proximité, et on peut leur parler à la voix quand on est assez près.
- **Des quêtes et des mini-jeux**, pour découvrir les gammes en jouant.
- **Un miroir d'essayage** chez Jozz Beauty, pour voir le maquillage sur son propre visage.
- **Un parcours d'achat complet**, de la mise au panier jusqu'au ticket de caisse.
- **Les saisons et la météo** : Noël jusqu'au 6 janvier, puis l'hiver, le printemps, l'été et l'automne, sous le soleil, la pluie ou la neige.

![L'intérieur de la boutique Jozz Beauty éclairée par la lumière calculée dans Blender : la caisse, les étagères de maquillage, une table ronde et un rouge à lèvres géant](/images/blog/ville-groupe-novi/boutique-jozz.webp)

### S'arrêter devant une vitrine

Chaque boutique a deux vitrines, de part et d'autre de la porte. On y trouve des produits posés sur des gradins, un modèle géant, un écran qui passe un film muet de la marque et un bandeau défilant. Quand le vrai site affiche un message ou une offre, le bandeau le reprend : quand la marque retire une offre, elle disparaît aussi de la ville.

![Une vitrine des Senteurs Gourmandes vue de la rue : les parfums sur leurs gradins, l'écran de la marque et le bandeau défilant sous un store rayé](/images/blog/ville-groupe-novi/vitrine.webp)

### Prendre, ouvrir, comparer

Un produit ne se regarde pas seulement : il s'utilise. On ouvre le bouchon d'un parfum et on le vaporise, et le jet part dans le sens où l'on tient le flacon. Un coffret se déballe : sa boîte s'ouvre et son calage passe devant, avec les vrais produits, relevés sur les photos des sites. Chaque article du coffret se teste ensuite à part, et chaque teinte d'une palette se choisit avec son échantillon. Une cure montre les compléments qui la composent, et une crème se montre en noisette à côté de son tube. Un bouchon dévissé laisse voir le goulot, la canule ou la capsule.

![Le coffret Ma routine Aroma-Hydratante de Pur Eden porté à deux mains dans la boutique](/images/blog/ville-groupe-novi/deux-mains.webp)

Les parfums existent en 15, 30 et 100 ml, modélisés d'après les photos du site. La fiche les aligne côte à côte, à la même échelle : on voit tout de suite ce que l'on achète. Les marques ne publient pas les dimensions de leurs flacons, je les ai donc estimées d'après leur contenance.

![Le parfum Vanille Chocolat en trois contenances côte à côte, 15, 30 et 100 ml, avec le prix de chacune dans la fiche](/images/blog/ville-groupe-novi/contenances.webp)

Pour lire une étiquette, on se penche vers le rayon d'un clic droit ou à la molette. Une fois le produit en main, un zoom s'approche du détail visé. L'emballage est celui de la vraie boutique : même face, mêmes couleurs, mêmes proportions.

![Le Calendrier de l'après de Jozz Beauty pris en main : la boîte rouge à motifs dorés et son ruban en 3D, à côté de la photo officielle qui a servi de modèle](/images/blog/ville-groupe-novi/produit-fidele.webp)

Les vidéos des marques sont rangées avec les photos : 194 vidéos, reliées à la main aux produits qu'elles montrent. Rien n'est demandé à YouTube avant le clic.

La fiche aide aussi à choisir. Un onglet « Comparer » classe les produits d'une même famille du moins cher au plus cher, avec ce qui les distingue vraiment. Quand un coffret revient moins cher que ses produits achetés séparément, elle donne les deux prix.

![Le coffret Ma routine Aroma-Hydratante de Pur Eden déballé : la boîte ouverte et ses trois soins dans leur calage, avec la fiche qui compare 49,90 € à 87,40 € pour les produits à l'unité](/images/blog/ville-groupe-novi/deballer.webp)

### Demander conseil à un vendeur IA

Au comptoir de chaque boutique, un vendeur répond aux questions, écrites ou posées au micro. Il se présente comme une IA, donne un prix ou une contenance, compare deux produits, propose une idée selon l'envie du moment, puis emmène le visiteur devant le bon rayon, où un cadre entoure le produit. Il peut aussi faire visiter la boutique. La conversation s'affiche en sous-titres, comme dans un film : le regard se tourne vers le vendeur, et seule sa dernière réplique reste à l'écran.

![Ambre, la conseillère IA des Senteurs Gourmandes, derrière son comptoir : elle répond à « Je cherche un parfum à la vanille » avec des parfums du catalogue](/images/blog/ville-groupe-novi/vendeur.webp)

### Jouer pour découvrir

Un carnet de quêtes propose une chasse aux quatre sceaux : une énigme par boutique, un produit à retrouver, puis un coffre à ouvrir sur la place. Chaque marque a aussi son mini-jeu :

- **Les Senteurs Gourmandes** : composer un parfum goutte à goutte, pour soi ou pour un client ;
- **Jozz Beauty** : retrouver une teinte en mélangeant des pigments ;
- **Physiomins** : préparer une commande en 90 secondes ;
- **Pur Eden** : un jeu de paires sur les plantes des soins.

S'y ajoutent une course autour de la place, contre le fantôme de son meilleur passage, et douze étoiles cachées. On n'y gagne que des points et des médailles, jamais de remise : je ne voulais rien promettre au nom des marques.

![L'atelier du parfumeur : le bécher et la pipette devant l'orgue à parfums, et à droite les ingrédients de tête, de cœur et de fond](/images/blog/ville-groupe-novi/atelier.webp)

### Se croiser

Les visiteurs se voient marcher, et l'on voit même le produit que l'autre tient en main. Huit gestes permettent de saluer, d'applaudir ou de danser. Si deux personnes applaudissent ensemble près de la fontaine, un feu d'artifice part pour toute la ville. On peut aussi choisir son personnage et inviter des amis dans un salon privé, par un simple lien.

![Trois visiteurs de démonstration près de la fontaine : ils saluent, applaudissent et envoient un cœur, leur pseudo au-dessus de la tête](/images/blog/ville-groupe-novi/visiteurs.webp)

### Regarder la neige tomber

En décembre, la neige se pose sur les toits et les pavés, et garde la trace des pas. À la tombée de la nuit, un spectacle commence : les guirlandes suivent les notes de la musique, le traîneau du Père Noël passe dans le ciel, puis viennent les feux d'artifice.

Le reste de l'année, la saison suit la date et le temps change toutes les quatre minutes. Il est calculé à partir de l'heure : tous les visiteurs voient la même pluie au même moment, sans qu'aucun serveur ait à le leur dire.

![Le spectacle de Noël : le grand sapin illuminé, les guirlandes, l'aurore boréale et un feu d'artifice au-dessus des boutiques](/images/blog/ville-groupe-novi/spectacle-noel.webp)

### Essayer le maquillage sur soi

Dans la boutique Jozz Beauty, un miroir ouvre la caméra et pose le maquillage en direct. On peut choisir chaque teinte ou partir de l'un des 36 looks, rangés par occasion : travail, mariage, soirée jazz, festival, hiver… Chaque look se décline en version Light, Complet ou Full face, avec son prix, et chaque produit se décoche pour voir ce qu'il apporte.

Tout le monde n'aime pas se voir à la caméra. Un filtre facultatif lisse la peau, repose les traits et adoucit la lumière. Il est coupé par défaut, et l'écran précise que ce n'est pas l'effet des produits.

![Le miroir d'essayage Jozz Beauty : l'accueil avec le choix entre la caméra et une photo, et à droite les looks de l'occasion Festival avec leurs prix](/images/blog/ville-groupe-novi/miroir.webp)

### Passer en caisse

Le panier suit le joueur dans toute la ville. Pour payer, on va au comptoir de la boutique : le vendeur passe les articles un par un, on choisit le retrait en boutique ou la livraison, on « paie », et on repart avec un ticket de caisse à télécharger.

![Ticket de caisse des Senteurs Gourmandes : Vanille Patchouli et Vanille Noire, 78 €, retrait en boutique offert, mention « paiement simulé »](/images/blog/ville-groupe-novi/ticket-de-caisse.webp)

Le paiement est simulé, et la ville le dit à chaque étape : aucune carte n'est demandée et rien n'est débité.

Pour acheter vraiment, le panier et le ticket ouvrent les articles choisis sur le site de la marque. Chez Jozz Beauty, Les Senteurs Gourmandes et Pur Eden, un seul lien mène à la page de commande déjà remplie, dans la bonne teinte et la bonne contenance. Physiomins ne permet pas ce raccourci : le jeu liste les fiches à ouvrir, quantité déjà réglée, et coche celles qui l'ont été. Ces liens sont suivis, pour mesurer combien de visiteurs passent de la ville au site.

## Les choix techniques

### Tout est construit par le code

La ville tourne avec [Three.js](https://threejs.org/), dans une page HTML d'environ 6 000 lignes et une cinquantaine de modules JavaScript. Je n'y ai repris aucun modèle 3D tout fait ni aucun son tout fait :

- les bâtiments, les meubles, les produits, les animaux, la neige et la fumée des cheminées sont assemblés à partir de formes simples ;
- les personnages et les mains du joueur sont sculptés par un script Python, qui les exporte avec leur squelette ; la démarche, les regards et les gestes sont calculés dans le jeu ;
- le relief des pavés est peint dans un canevas, puis posé comme texture ; les objets répétés par centaines (ampoules des guirlandes, nuages) sont dessinés en une seule fois grâce à l'instanciation, ce qui garde la ville fluide sur un téléphone ;
- le ciel qui passe du jour à la nuit, la lueur des guirlandes le soir et la fumée des cheminées sont écrits en GLSL, le langage des cartes graphiques ;
- la musique et les bruitages sont synthétisés par la Web Audio API : chaque note est un oscillateur. Les chants de Noël, comme les comptines de l'hiver, sont joués note par note.

Les seules images externes viennent des marques : les photos des produits, leurs logos et leurs emballages.

### Des emballages pris sur les photos

Au début, je redessinais les emballages par le code : une couleur, un nom, un logo. De loin, l'illusion tenait. Une fois le coffret en main, à côté de sa vraie photo, on voyait que ce n'était pas le même.

Depuis la version 2.13, le vrai emballage est découpé dans la photo officielle. Je relève les quatre coins de la face avant, puis un script Python la redresse, comme un document que l'on scanne avec son téléphone. Il ôte les ombres et les reflets du studio, et remet à plat les étiquettes enroulées autour d'un flacon. Le modèle 3D prend ensuite les proportions de cette face. 178 images sont passées par là : coffrets, étiquettes, tubes, couvercles et fards de palettes, tissus de trousses.

Certaines photos résistent. Sur le flacon de la base Glow+, l'encre dorée se confond avec le verre : le texte est donc repris sur l'étui, où il est imprimé en noir, puis replacé zone par zone.

Deux détails ont compté :

- **La couleur.** Le rendu « cinéma » du jeu assombrit et désature un peu les teintes. C'est agréable sur la place, mais gênant pour un rouge à lèvres. La fiche produit utilise donc un rendu neutre, qui garde la couleur de la photo.
- **Le poids.** En rayon, tous les produits se partagent une seule image de vignettes. La face nette ne se charge que lorsqu'on prend le produit.

Restait un cas gênant : les barres, les sachets et les repas de Physiomins, dont l'emballage n'apparaît presque nulle part. Plutôt que d'en inventer un, la ville montre l'aliment seul, comme sur sa photo officielle. Deux barres ont retrouvé leur vrai carton, relevé dans une vidéo de la marque.

### Une lumière calculée d'avance

Une lumière réaliste, qui rebondit sur les murs et passe sous les meubles, est trop lourde à calculer en direct sur un téléphone. Celle des quatre boutiques est donc calculée une fois pour toutes dans [Blender](https://www.blender.org/), puis enregistrée dans quelques images. Le jeu n'a plus qu'à la lire, à l'endroit où se trouve chaque objet.

Le reste du travail se voit moins. Si l'appareil peine, le jeu réduit d'abord la finesse de l'image, jamais le contenu des rayons, qui restent pleins dans la boutique où l'on se trouve.

### Un catalogue qui se met à jour

Au-delà de quelques dizaines de produits, tout saisir à la main n'a plus de sens. Un script lit les catalogues publics des quatre sites (trois sous WooCommerce, un sous PrestaShop) et récupère les prix, le stock, les contenances et les descriptions. Un produit retiré du site quitte les rayons, et une nouveauté arrive toute seule en boutique avec une forme 3D déduite de son nom.

Il restait à vérifier que tout soit accessible : un test simule un visiteur debout devant chaque étagère et contrôle que chacun des 676 emplacements peut être visé et pris en main.

### Un vendeur IA qui ne peut pas inventer

Un modèle de langage laissé libre finit par inventer un prix ou une vertu. Pour une marque, c'est inacceptable. Celui de la ville est donc encadré :

- **Les questions de fait ne passent pas par l'IA.** Prix, stock, contenances, emplacement : le jeu lit le catalogue et répond seul.
- **Pour un conseil, l'IA choisit dans une courte liste.** Elle reçoit neuf fiches au plus et répond par des numéros de fiches et deux phrases.
- **Sa réponse est contrôlée.** Si elle cite un chiffre, un ingrédient, un effet ou un produit absent des fiches retenues, elle est jetée, et le jeu affiche les produits du catalogue.
- **Aucun conseil de santé.** Chez Physiomins, l'IA ne voit jamais les compléments alimentaires et ne rédige rien.

Le modèle tourne sur Workers AI, le service de Cloudflare, avec un plafond quotidien qui reste dans l'offre gratuite. Une fois ce plafond atteint, les vendeurs continuent de répondre avec le catalogue.

Depuis la version 2.18, les personnages ont de vraies voix, et l'on peut parler aux vendeurs. J'ai raconté ces choix dans [un article à part, avec des extraits à écouter](/blog/voix-recherche-micro-ville-3d).

### Le miroir, sans envoyer d'image

Le miroir repère 478 points du visage avec MediaPipe, puis un shader teinte la peau en gardant ses ombres et sa texture. Le plus long n'a pas été la couleur mais la stabilité : sans lissage, le maquillage tremble à l'arrêt et traîne quand on bouge.

Tout se passe dans le navigateur. Le miroir tourne dans une page isolée du reste du jeu, dont les règles de sécurité interdisent toute connexion vers un autre serveur : l'image de la caméra n'est ni envoyée ni enregistrée.

### Le multijoueur sans compte ni donnée personnelle

Les positions et le chat passent par WebSocket. Le premier serveur, en Node.js, s'endormait quand personne ne jouait, et le visiteur suivant devait attendre son réveil. Le salon tourne maintenant chez Cloudflare, dans un Durable Object, au même endroit que le site. Chaque salon accueille 24 visiteurs, et rien de ce qui s'y dit n'est enregistré.

Personne n'a besoin de compte : un pseudo suffit, et l'écran d'accueil demande explicitement de ne pas y mettre son nom.

Comme des inconnus se croisent, la modération est arrivée tôt, dès la version 1.2 :

- un filtre d'insultes, de liens et de messages répétés ;
- des limites par connexion ;
- un bouton pour masquer un visiteur gênant, et un autre pour le signaler.

La voix passe en pair à pair (WebRTC). Elle ne s'entend que de près, et des ondes s'affichent au-dessus de celui qui parle. Certains réseaux, comme la 4G ou ceux des entreprises, bloquent ces connexions directes : il faut alors passer par un relais TURN.

### Le téléphone d'abord

Sur mobile, la ville se joue en paysage, avec un joystick et un bouton d'action. Le plan, le panier, le micro et le chat sont rangés dans le menu. La qualité graphique se règle seule selon l'appareil. C'est la partie qui m'a demandé le plus d'allers-retours : une scène fluide sur un ordinateur peut vite faire chauffer un téléphone d'entrée de gamme.

### Une interface qui s'efface

À force d'ajouter des fonctions, j'avais couvert l'écran : mini-carte, chat, liste des visiteurs, panier, carnet, rappel des touches. Chacune était utile, mais ensemble elles cachaient la ville.

La version 2.17 repart de la scène, qui occupe maintenant tout l'écran. Il ne reste que trois choses par-dessus : le nom du lieu, un menu et l'action du moment. Ce dernier bouton change selon la situation : choisir une boutique depuis la place, parler au vendeur une fois entré, prendre le produit devant lequel il vous a mené. Une seule touche, T, suffit pour aller de la place au panier.

Le reste est rangé dans le menu, et un seul panneau s'ouvre à la fois.

![Le menu de la ville sur la scène assombrie : reprendre, plan, panier, quêtes, visiteurs et paramètres à gauche, le plan des quatre boutiques à droite](/images/blog/ville-groupe-novi/menu.webp)

## Une vitrine qui se mesure

Chaque visite produit des statistiques anonymes : produits pris en main, ajouts au panier, passages en caisse, commandes simulées. Elles alimentent un panneau « Tendances » sur la place, qui montre aux visiteurs les produits les plus pris en main ces 30 derniers jours. De mon côté, elles me donnent un entonnoir d'achat complet, comme sur une vraie boutique. Pour une marque, c'est la vraie question : une visite en 3D donne-t-elle envie d'aller voir le produit sur le site ?

## Ce que j'en retiens

- **Commencer petit, livrer souvent.** La version 1.0 tenait en une place, une fontaine et quatre boutiques. La ville en est à la 2.18, sa vingt-neuvième version, et chacune était jouable.
- **La sécurité ne s'ajoute pas à la fin.** Dès qu'un chat ouvert aux inconnus existe, la modération devient le sujet principal, avant les graphismes.
- **Une IA se cadre avant de se montrer.** Le plus long n'a pas été de la faire parler, mais de décider ce qu'elle n'a pas le droit de dire.
- **Conseiller sans forcer la main.** Comparer des produits aide à vendre à condition de rester exact : des prix, des différences réelles, pas de fausse remise ni de compte à rebours.
- **Le navigateur est une vraie plateforme de jeu.** Pas d'installation ni de boutique d'applications : un lien suffit pour qu'un client entre dans la ville.

L'interview de Deltakosh m'a surtout montré qu'on pouvait se lancer seul. La ville reste un prototype, mais elle est jouable sur [lucas-troteseil.fr/ville](/ville/), et [en anglais](/ville/en/) : promenez-vous, demandez conseil à un vendeur, composez un parfum, essayez un look. Le détail du projet et ses versions sont sur [la fiche projet](/projects/ville-groupe-novi).
