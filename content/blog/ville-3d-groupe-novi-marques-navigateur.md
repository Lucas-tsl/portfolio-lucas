---
title: "Une ville en 3D pour les marques du Groupe Novi, dans une simple page web"
summary: "Après une interview de Deltakosh, je me suis lancé seul dans un jeu 3D jouable dans le navigateur : une petite ville où l'on visite les boutiques des Senteurs Gourmandes, de Physiomins, de Jozz Beauty et de Pur Eden, où l'on prend leurs vrais produits en main et où l'on croise les autres visiteurs. Le déclic, les choix techniques et ce que j'en retiens."
seoTitle: "Une ville 3D dans le navigateur pour quatre marques"
description: "Une ville 3D jouable dans le navigateur pour les quatre marques du Groupe Novi : origine du projet, choix techniques et bilan."
category: "Projet / 3D"
tags: ["threejs", "webgl", "jeu-video", "e-commerce", "webrtc", "groupe-novi"]
publishedAt: "2026-12-23"
status: "Publié"
---

Je travaille pour le Groupe Novi, qui réunit quatre marques : **Les Senteurs Gourmandes** (parfums), **Physiomins** (compléments alimentaires), **Jozz Beauty** (maquillage) et **Pur Eden** (soins). Chacune a sa boutique en ligne, et ces boutiques se ressemblent toutes : une grille de produits, une fiche, un panier. En décembre, j'ai voulu essayer autre chose : une petite ville en 3D où l'on se promène d'une boutique à l'autre, jouable dans le navigateur, sans rien installer.

![La place de la ville : la fontaine au centre, les passants, les guirlandes de Noël et les boutiques Pur Eden et Les Senteurs Gourmandes autour](/images/blog/ville-groupe-novi/place-marche.webp)

## Le déclic : une interview de Deltakosh

L'idée vient d'un épisode de Tech Café : [« Il a fait le + cozy des jeux vidéo », l'interview de Deltakosh](https://www.youtube.com/watch?v=mX20_GbvTh8), illustrateur, auteur et développeur. Deltakosh, c'est aussi le créateur de [Babylon.js](https://www.babylonjs.com/), l'un des deux grands moteurs 3D du web.

Deux choses m'ont marqué. D'abord, qu'une seule personne puisse mener un jeu de bout en bout, du dessin au code. Ensuite, que la 3D dans le navigateur ne soit plus une démonstration technique : une page web suffit pour faire tourner un monde complet, sur un ordinateur comme sur un téléphone. Il ne restait qu'à trouver un sujet, et j'en avais un sous la main : faire découvrir les marques pour lesquelles je travaille autrement que par une fiche produit.

## Ce qu'on fait dans la ville

On choisit un pseudo, on entre, et on arrive sur une place de village avec une fontaine, des bancs, des passants, des enfants et des chiens. Autour, les quatre boutiques, chacune à ses couleurs.

![Écran d'accueil de la ville : le titre « La ville du Groupe Novi », les logos des quatre marques et les commandes du jeu](/images/blog/ville-groupe-novi/ecran-accueil.webp)

- **Les vrais produits, en 3D.** Sur les étagères, ce sont les produits du catalogue : Vanille Patchouli, Microbiote Équilibré, le coffret de vernis The Nail Edit, le Déodorant Fraîcheur Fabuleux… On les prend en main, on les fait tourner, et une fiche s'ouvre avec les notes, la composition, les conseils et un lien vers la vraie boutique.
- **Un vendeur dans chaque boutique**, qui salue et répond.
- **Les autres visiteurs.** On les croise sur la place, on leur écrit dans un chat de proximité, et on peut leur parler à la voix quand on est assez près.
- **Un parcours d'achat complet**, de la mise au panier jusqu'au ticket de caisse.
- **Les saisons** : la ville est en tenue de Noël jusqu'au 6 janvier, puis passe à un décor d'hiver aux couleurs des marques.

Le panier suit le joueur dans toute la ville. Pour payer, on va au comptoir de la boutique : le vendeur passe les articles un par un, on choisit le retrait en boutique ou la livraison, on « paie », et on repart avec un ticket de caisse à télécharger.

![Ticket de caisse des Senteurs Gourmandes : Vanille Patchouli et Vanille Noire, 78 €, retrait en boutique offert, mention « paiement simulé »](/images/blog/ville-groupe-novi/ticket-de-caisse.webp)

Le paiement est simulé, et la ville le dit à chaque étape : aucune carte n'est demandée et rien n'est débité. Le ticket renvoie vers la vraie boutique, avec un lien suivi qui permet de mesurer combien de visiteurs passent de la ville au site.

## Les choix techniques

### Tout est construit par le code

La ville tourne avec [Three.js](https://threejs.org/), dans une seule page HTML d'environ 4 900 lignes. Je n'y ai importé aucun modèle 3D ni aucun fichier son :

- les bâtiments, les personnages, les animaux, la neige et la fumée des cheminées sont assemblés à partir de formes simples ;
- le relief des pavés est peint dans un canevas, puis posé comme texture ; les objets répétés par centaines (ampoules des guirlandes, nuages) sont dessinés en une seule fois grâce à l'instanciation, ce qui garde la ville fluide sur un téléphone ;
- le ciel qui passe du jour à la nuit, la lueur des guirlandes le soir et la fumée des cheminées sont écrits en GLSL, le langage des cartes graphiques ;
- la musique et les bruitages sont synthétisés par la Web Audio API : chaque note est un oscillateur. Les chants de Noël, comme les comptines de l'hiver, sont joués note par note.

Les seuls fichiers externes sont les photos des produits et leurs étiquettes, posées comme textures sur les flacons et les boîtes. C'est ce qui permet de reconnaître les vrais produits.

### Le multijoueur sans compte ni donnée personnelle

Un petit serveur Node.js relaie les positions et le chat par WebSocket. Personne n'a besoin de compte : un pseudo suffit, et l'écran d'accueil demande explicitement de ne pas y mettre son nom.

Comme des inconnus se croisent, la modération est arrivée tôt, dès la version 1.2 :

- un filtre d'insultes, de liens et de messages répétés ;
- des limites par connexion ;
- un bouton pour masquer un visiteur gênant.

La voix passe en pair à pair (WebRTC). Elle ne s'entend que de près, et des ondes s'affichent au-dessus de celui qui parle. Pour qu'elle fonctionne derrière une box ou en 4G, il a fallu ajouter un relais TURN, que la première version n'avait pas.

### Le téléphone d'abord

Sur mobile, la ville se joue en paysage, avec un joystick, des boutons d'action, le micro et le chat. La qualité graphique se règle seule selon l'appareil. C'est la partie qui m'a demandé le plus d'allers-retours : une scène fluide sur un ordinateur peut vite faire chauffer un téléphone d'entrée de gamme.

## Une vitrine qui se mesure

Chaque visite produit des statistiques anonymes : produits pris en main, ajouts au panier, passages en caisse, commandes simulées. Elles alimentent un panneau « Tendances » sur la place, qui montre aux visiteurs les produits les plus pris en main ces 30 derniers jours. De mon côté, elles me donnent un entonnoir d'achat complet, comme sur une vraie boutique. Pour une marque, c'est la vraie question : une visite en 3D donne-t-elle envie d'aller voir le produit sur le site ?

## Ce que j'en retiens

- **Commencer petit, livrer souvent.** La version 1.0 tenait en une place, une fontaine et quatre boutiques. La ville en est à la 2.0, sa onzième version, et chacune était jouable.
- **La sécurité ne s'ajoute pas à la fin.** Dès qu'un chat ouvert aux inconnus existe, la modération devient le sujet principal, avant les graphismes.
- **Le navigateur est une vraie plateforme de jeu.** Pas d'installation ni de boutique d'applications : un lien suffit pour qu'un client entre dans la ville.

L'interview de Deltakosh m'a surtout montré qu'on pouvait se lancer seul. La ville reste un prototype, mais elle est jouable sur [lucas-troteseil.fr/ville](/ville) : promenez-vous, prenez un parfum en main, passez en caisse. Le détail du projet et ses versions sont sur [la fiche projet](/projects/ville-groupe-novi).
