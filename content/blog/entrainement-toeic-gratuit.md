---
title: "S'entraîner au TOEIC gratuitement : j'ai créé ma propre page d'exercices"
summary: "Je prépare le TOEIC Listening & Reading et je voulais m'entraîner sans dépendre du site officiel dès le premier jour. J'ai donc réuni des tests blancs, des questions corrigées en français, du vocabulaire et des conseils sur une seule page, ouverte à tous."
seoTitle: "TOEIC : s'entraîner gratuitement avec des tests blancs"
description: "Tests blancs chronométrés, 542 questions corrigées, vocabulaire et méthode : la page gratuite que j'ai créée pour préparer le TOEIC, et comment l'utiliser."
category: "Projet / Outils"
tags: ["toeic", "anglais", "test-blanc", "vocabulaire", "nextjs", "ia"]
publishedAt: "2027-01-02"
status: "Publié"
---

Je prépare le TOEIC Listening & Reading, la version que l'on met en général sur un CV. Je voulais m'entraîner tout de suite, sans dépendre du site officiel dès le premier jour. J'ai donc créé [une page d'entraînement gratuite](/outils/toeic) pour moi, puis je me suis dit qu'elle pouvait servir à d'autres.

## Le TOEIC est aussi une course contre la montre

Le test compte 200 questions : 100 d'écoute en 45 minutes environ, puis 100 de lecture en 75 minutes. Le score va de 10 à 990.

| Partie | Contenu | Questions |
|---|---|---|
| 1 | Photos à décrire | 6 |
| 2 | Questions et réponses | 25 |
| 3 | Conversations | 39 |
| 4 | Annonces et messages | 30 |
| 5 | Phrases à compléter | 30 |
| 6 | Textes à trous | 16 |
| 7 | Compréhension de textes | 54 |

En lecture, cela fait 45 secondes par question en moyenne, le temps de lire les textes compris. Connaître la bonne réponse ne suffit pas : il faut la trouver vite. C'est pour cela que j'ai voulu un chronomètre, et pas seulement une liste de questions.

## Ce que l'on trouve sur la page

- **Des tests blancs** de 100 ou 200 questions. L'audio ne passe qu'une fois, la lecture est chronométrée et la correction arrive à la fin, avec un score estimé.
- **Des exercices par partie**, corrigés tout de suite. Chaque réponse est expliquée en français.
- **La révision des erreurs** : un exercice raté revient jusqu'à ce qu'il soit réussi.
- **350 mots d'entreprise** en cartes. Un mot su revient après 1, 3, 7, 16 puis 35 jours.
- **Des conseils** pour chaque partie, les règles de grammaire utiles et un programme de trois semaines.

Il n'y a pas de compte à créer. Les résultats restent dans votre navigateur.

## Cinq conseils à garder en tête

1. **Répondez à tout.** Une erreur ne retire pas de points. S'il reste une minute, cochez la même lettre partout où c'est vide.
2. **Lisez les questions avant l'audio.** Dans les conversations et les annonces, elles suivent en général l'ordre de ce que l'on entend.
3. **Méfiez-vous d'un mot entendu qui revient tel quel.** La bonne réponse dit souvent la même chose avec d'autres mots : « free of charge » devient « at no cost ».
4. **Regardez les quatre choix d'abord.** Dans les phrases à compléter, « rely, reliable, reliably » annonce une question de grammaire : lire autour du blanc suffit souvent.
5. **Ne restez pas bloqué.** Plus de 30 secondes sur une phrase à compléter ? Cochez et avancez.

## Comment la page a été faite

Le plus délicat n'était pas le code, mais les questions. Celles du vrai test appartiennent à ETS, l'organisme qui le crée : il n'était pas question de les copier. Sur GitHub, une licence libre ne suffit pas non plus à rassurer. Un des dépôts trouvés contenait des sujets d'examen numérisés, il a été écarté.

Les 542 questions viennent de [TOEIC Question Ocean](https://github.com/kdeppaei/toeic-question-ocean), un projet de Chun-Hsiung Luo publié sous licence MIT. Les corrections ont été réécrites en français. Le vocabulaire s'appuie sur la [TOEIC Service List](https://www.newgeneralservicelist.com/toeic-service-list), une liste de mots fréquents dans ce test.

Les enregistrements sont des voix de synthèse, créées avec [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), un modèle libre. Comme pour d'autres projets, j'ai fait construire la page en pilotant une IA de développement (Claude).

## Ce qu'elle ne remplace pas

Ce ne sont pas des questions officielles, et le score n'est qu'une estimation : ETS ne publie pas de barème fixe. Les voix de synthèse n'ont pas non plus toute la variété d'accents du vrai test.

Avant l'examen, faites donc aussi le [test d'exemple d'ETS](https://www.ets.org/content/dam/ets-org/pdfs/toeic/toeic-listening-reading-sample-test.pdf). Il est gratuit, et rien ne vaut le format d'origine pour les derniers jours.

## Par où commencer

Faites [un demi-test](/outils/toeic) le premier jour, sans réviser. Il montre vos deux parties les plus faibles, et c'est là que le temps passé rapporte le plus. Ensuite, quelques cartes de vocabulaire et une vingtaine de questions par jour suffisent pour prendre le rythme.

Si une question vous semble fausse ou mal corrigée, [écrivez-moi](/#contact) : je la corrigerai pour tout le monde.

*TOEIC est une marque d'ETS. Cette page n'a été ni relue ni approuvée par ETS.*
