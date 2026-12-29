---
title: "PictureApp : un éditeur photo pro, local et dopé à l'IA, pour mon PC et mon Mac"
summary: "Je voulais un éditeur photo sérieux, sans abonnement, qui ne fasse jamais sortir mes photos de mes machines. Je l'ai fait construire sur mesure en pilotant une IA de développement : masques automatiques, calques, et 17 styles appris à partir de 24 996 photos professionnelles."
seoTitle: "PictureApp : un éditeur photo local avec IA"
description: "Masques automatiques, calques, 17 styles appris sur 24 996 photos : comment j'ai fait construire mon éditeur photo local pour Windows et Mac."
category: "Projet / IA"
tags: ["electron", "ia", "photo", "webgl", "onnx", "windows", "macos"]
publishedAt: "2026-12-29"
status: "Publié"
---

J'avais besoin d'un éditeur photo sérieux, sans abonnement, qui tourne chez moi et qui ne fasse jamais sortir mes photos de mes machines. Plutôt que de le chercher, je l'ai fait construire sur mesure en pilotant une IA de développement (Claude) : cahier des charges, tests sur mes propres photos de surf et de montagne, allers-retours jusqu'au rendu voulu.

Résultat : **PictureApp**, une application complète pour Windows et Mac.

![L'éditeur PictureApp : une photo de slackline en montagne au centre, l'histogramme, les 17 styles et les curseurs de lumière et de couleur à droite](/images/projects/pictureapp/editeur.webp)

## Ce qu'elle sait faire

Tout le développement classique (exposition, courbes, TSL, netteté, réduction du bruit, RAW 16 bits), et le reste de la panoplie pro :

- **Masques automatiques par IA** : ciel, sujet, peau, cheveux, vêtements, yeux, dents...
- **Calques** : 16 modes de fusion, et du texte placé derrière le sujet
- **Retouche** : tampon, correcteur, fluidité et remplissage génératif local
- **Assemblage** : panorama et fusion HDR
- **Imports** : LUT et préréglages Lightroom

![L'onglet Masques : le ciel détecté par l'IA est affiché en rouge, avec ses propres réglages à droite](/images/projects/pictureapp/masques.webp)

*Le masque « Ciel », trouvé par l'IA. Les réglages de droite ne touchent que cette zone.*

![L'onglet Calques : le mot PYRÉNÉES passe derrière la personne en équilibre](/images/projects/pictureapp/calques.webp)

*Un texte placé derrière le sujet, grâce au détourage automatique.*

## 17 styles appris à partir de 24 996 photos

C'est la partie dont je suis le plus content : un modèle entraîné à partir de près de 25 000 photos professionnelles du jeu Unsplash Lite, triées en 17 familles de styles (heure dorée, cinéma, argentique, moody, noir et blanc...).

Il regarde ma photo, comprend ce qui lui manque pour ressembler au style choisi, et le traduit en réglages normaux que je peux encore ajuster à la main, avec un curseur de dosage de 0 à 150 %.

![La même photo de montagne en 19 versions : l'original, la retouche automatique et les 17 styles](/images/projects/pictureapp/styles-montagne.webp)

Pour vérifier que cela marche, j'ai mis de côté 3 750 photos que le modèle n'a jamais vues. Elles sont dégradées exprès, puis on mesure l'écart avec la version du photographe :

| Méthode | Erreur (plus bas = mieux) |
| --- | --- |
| **Modèle PictureApp** | **0,283** |
| Photo dégradée, sans retouche | 0,414 |
| Réglages moyens du style | 0,608 |
| Photo pro la plus proche | 0,684 |

Le modèle fait mieux que les trois autres méthodes, et il améliore la photo dans les 17 familles.

![Slackline en montagne, avant et après la retouche automatique : les couleurs et la lumière sont plus marquées](/images/projects/pictureapp/avant-apres-montagne.webp)

![Slackline devant un lac, avant et après la retouche automatique : le ciel est plus profond et la montagne ressort mieux](/images/projects/pictureapp/avant-apres-lac.webp)

*Deux photos, avant et après la retouche automatique.*

## Deux machines, une application

Mon Mac portable garde les photos et l'interface ; mon PC fixe, plus puissant, fait les calculs d'IA. Les deux se trouvent tout seuls sur le réseau local et s'appairent avec un code, le tout chiffré de bout en bout (AES-256-GCM). PC éteint ? Le Mac fait tout en local, simplement plus lentement.

## Sous le capot

Electron, un moteur de rendu WebGL2 en virgule flottante (Display P3, OKLab), et le même shader pour l'aperçu et l'export.

L'IA tourne avec ONNX Runtime, et DirectML sur la carte graphique du PC : BiRefNet, SAM 2.1, LaMa, Real-ESRGAN, EoMT, MediaPipe, CLIP et Stable Diffusion en local. Les modèles sont téléchargés au premier lancement ; ensuite, l'app n'a plus besoin d'internet.

Les versions Windows et Mac sont construites et publiées automatiquement par GitHub Actions.

## Ce que ce projet m'a appris

Qu'on peut obtenir un logiciel de niveau professionnel en pilotant bien une IA : savoir décrire précisément un besoin, fournir de vraies données de test, vérifier chaque rendu et refuser ce qui n'est pas au niveau.

Le code reste privé, mais [la fiche du projet](/projects/pictureapp) et [la présentation sur GitHub](https://github.com/Lucas-tsl/Lucas-tsl/tree/main/projets/pictureapp#readme) en montrent les fonctions et les résultats.
