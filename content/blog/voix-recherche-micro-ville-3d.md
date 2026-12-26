---
title: "Donner la parole à ma ville 3D : des voix naturelles, une recherche par le sens et un micro"
summary: "Les personnages de ma ville en 3D parlaient comme des robots, et il fallait connaître le nom d'un produit pour le trouver. Trois modèles d'IA ouverts plus tard, on décrit son envie, on pose sa question à voix haute et les vendeurs répondent avec une vraie intonation. Ce que j'ai choisi, ce qui a raté et ce que ça coûte."
seoTitle: "Voix, recherche par le sens et micro dans un jeu web"
description: "Chatterbox pour les voix, bge-m3 pour la recherche, Whisper pour le micro : comment j'ai ajouté trois IA à un jeu 3D dans le navigateur."
category: "Projet / IA"
tags: ["ia", "synthese-vocale", "recherche-semantique", "whisper", "cloudflare", "threejs", "groupe-novi"]
publishedAt: "2026-12-26"
status: "Publié"
---

J'ai raconté dans [un premier article](/blog/ville-3d-groupe-novi-marques-navigateur) comment j'ai construit une petite ville en 3D pour les quatre marques du Groupe Novi. On y entre dans les boutiques, on prend les produits en main et un vendeur IA conseille. Restaient trois défauts :

- les personnages parlaient avec une voix de robot ;
- pour trouver un produit, il fallait connaître son nom ou entrer dans la bonne boutique ;
- sur téléphone, écrire une question au vendeur était long.

Chacun a été réglé avec un modèle d'IA différent, et chacun m'a réservé une surprise.

## Des voix que l'on a envie d'écouter

Au départ, les personnages utilisaient la synthèse vocale du navigateur. Elle est gratuite et tient en quelques lignes de code, mais le résultat dépend de l'appareil, et le jeu en déformait le ton pour distinguer les personnages. On entendait surtout un robot.

Or, dans la ville, presque tout ce qui se dit est connu d'avance : 411 phrases, entre les accueils, les conversations des passants et les annonces de produits. Je pouvais donc les enregistrer une fois pour toutes. La lenteur d'un modèle ne compte plus, puisque le visiteur ne reçoit qu'un fichier audio.

### Trois modèles, une seule oreille

J'ai fait dire les mêmes phrases à trois modèles ouverts, puis j'ai écouté.

**Supertonic 3**, ma première version :

<audio controls preload="none" src="/audio/blog/voix-ville/supertonic.mp3" aria-label="Extrait avec Supertonic 3"></audio>

**Qwen3-TTS** :

<audio controls preload="none" src="/audio/blog/voix-ville/qwen3-tts.mp3" aria-label="Extrait avec Qwen3-TTS"></audio>

**Chatterbox** :

<audio controls preload="none" src="/audio/blog/voix-ville/chatterbox.mp3" aria-label="Extrait avec Chatterbox"></audio>

J'ai choisi [Chatterbox](https://huggingface.co/ResembleAI/chatterbox). Qwen3-TTS avait glissé un « euh » qui n'était pas dans le texte. Il a quand même servi : Chatterbox imite un court modèle de voix, et c'est Qwen3-TTS qui a inventé ces modèles à partir de descriptions comme « femme, trentaine, chaude et douce ». Les neuf voix de la ville ne sont donc celles de personne.

### Faire relire la machine par une autre

Réécouter 411 phrases à chaque essai n'est pas tenable. Un modèle de reconnaissance vocale s'en charge : il transcrit chaque enregistrement, le script compare avec le texte prévu et recommence jusqu'à trois fois si l'écart est trop grand. Avec Chatterbox, le premier enregistrement complet a pris un peu plus de deux heures, sans carte graphique.

### Le piège des noms anglais

Chez Jozz Beauty, beaucoup de produits portent un nom anglais. Lu au milieu d'une phrase française, « Coffret Eyessentials » devenait méconnaissable, et l'écrire en phonétique n'a rien arrangé. La solution est un montage : le début de la phrase est enregistré en français, le nom en anglais avec la même voix, puis les deux morceaux sont collés.

Voici six noms après correction :

<audio controls preload="none" src="/audio/blog/voix-ville/noms-anglais.mp3" aria-label="Six noms anglais dits par la ville"></audio>

Reste une limite : une réponse qui varie, comme un prix ou une comparaison, ne peut pas être enregistrée d'avance. Elle s'affiche en entier, et le vendeur n'en dit qu'une version courte : « J'ai trouvé : Vanille Nuage. »

## Chercher une envie plutôt qu'un nom

Une recherche classique compare des mots. Si l'on écrit « un truc doux pour l'hiver », elle ne trouve que les fiches qui contiennent ces mots. Celle de la ville compare des idées.

![La recherche de la ville pour « Un truc doux pour l'hiver » : une brume Vanille Nuage, un chocolat chaud protéiné, le parfum Tendre Madeleine et d'autres produits des quatre boutiques](/images/blog/ville-groupe-novi/recherche.webp)

Le modèle [bge-m3](https://huggingface.co/BAAI/bge-m3) transforme une phrase en une liste de 1 024 nombres, un vecteur. Deux phrases de sens voisin donnent deux vecteurs voisins. Ceux des produits sont calculés d'avance : à chaque recherche, il ne reste qu'à calculer celui de la phrase et à chercher les plus proches.

Le modèle ne fait pourtant pas tout :

- **Des phrases de client.** Une fiche décrit un produit, pas l'envie qui y mène. J'ai donc ajouté plus de 600 phrases comme en dirait un visiteur : « un goûter d'enfance », « quand il fait froid dehors ».
- **Des règles simples pour le reste.** « À moins de 15 euros » et « pas trop sucré » sont traités par du code ordinaire, plus sûr qu'un modèle pour un budget ou un refus.
- **Une solution de secours.** Si l'IA ne répond pas, le jeu cherche avec les mots, et il le dit.

Le calcul se fait sur le serveur, chez Cloudflare. Dans le navigateur, le même modèle aurait imposé plusieurs centaines de mégaoctets à télécharger, impensable sur un téléphone.

Tout n'est pas parfait : « une voiture rouge » propose encore un muesli aux fruits rouges. C'est faux, mais on comprend pourquoi.

## Parler au vendeur

On touche le micro, on pose sa question, et l'écoute s'arrête après un peu plus d'une seconde de silence. [Whisper](https://huggingface.co/openai/whisper-large-v3-turbo) écrit la phrase, puis elle suit le même chemin qu'un message tapé au clavier. Le texte apparaît le plus souvent deux à quatre secondes plus tard.

![Ambre, la conseillère IA des Senteurs Gourmandes, pendant une question au micro : le bouton est rouge et le champ affiche « Je vous écoute… »](/images/blog/ville-groupe-novi/micro.webp)

### « Ne l'y pas faire »

Les noms anglais sont revenus par l'autre bout. Cette fois, c'est la machine qui les entendait mal : elle a écrit « ne l'y pas faire » pour « The Lip Affair ». À voix haute, c'est assez logique.

Donner davantage de noms de produits à Whisper n'a rien amélioré. J'ai donc ajouté une étape après lui : un petit programme ramène la phrase et les noms du catalogue à des suites de sons, puis remet le vrai nom quand la ressemblance est nette. Si tous les mots entendus sont français, il devient très exigeant, pour ne pas transformer une phrase ordinaire en rouge à lèvres.

Sur les 91 noms de produits de Jozz Beauty, le vendeur en retrouve maintenant 71, contre 48 avant. Les noms courts, comme « Glow Me Up », lui échappent encore parfois. Ces chiffres viennent de voix de synthèse : avec de vrais visiteurs, ils seront sans doute différents.

### Ce que le micro change pour la vie privée

Au clavier, un message qui parle de santé ou d'une information personnelle est arrêté dans le navigateur, avant tout envoi. Au micro, c'est impossible : il faut envoyer le son pour savoir ce qu'il contient. Le contrôle passe donc juste après la transcription.

Je préfère l'écrire que le cacher : c'est indiqué sous la conversation et dans la page de confidentialité. Le micro ne s'ouvre que pendant la question, et mon site ne conserve ni le son ni le texte.

## Ce que ça coûte

Pour l'instant, rien. Les trois modèles sont ouverts, mais ils ne pèsent pas pareil :

| Fonction | Modèle | Où se fait le calcul | Coût par usage |
| --- | --- | --- | --- |
| Voix | Chatterbox | D'avance, sur un ordinateur | Aucun |
| Recherche | bge-m3 | Cloudflare, à chaque recherche | Environ 0,02 neurone |
| Micro | Whisper large v3 turbo | Cloudflare, à chaque question | 2 à 4 neurones |

Le « neurone » est l'unité de calcul de Cloudflare, qui en offre 10 000 par jour. Le jeu s'arrête à 8 000, vendeurs IA compris. Au-delà, on peut toujours écrire, et les réponses viennent du catalogue.

## Ce que j'en retiens

- **Calculer d'avance tout ce qui peut l'être.** C'est ce qui permet d'avoir de belles voix sans serveur ni abonnement.
- **Une IA peut en contrôler une autre, mais l'oreille décide.** La transcription repère une phrase ratée. Elle ne dit pas si une voix est agréable.
- **Les cas particuliers se règlent avec du code.** Un nom anglais, un budget, un refus : à chaque fois, quelques règles ont mieux marché qu'un modèle à qui l'on en demande plus.
- **Toujours prévoir la panne.** Sans IA, on peut encore chercher, écrire au vendeur et visiter.

Le plus simple est d'essayer : entrez dans [la ville](/ville/), appuyez sur R pour chercher « une odeur de gâteau », puis allez demander « The Lip Affair » à voix haute chez Jozz Beauty. La ville existe aussi [en anglais](/ville/en/), avec ses propres voix.
