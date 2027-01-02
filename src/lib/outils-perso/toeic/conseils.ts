// Conseils et règles de l'entraînement TOEIC. Format du test : guide officiel d'ETS, lien dans SOURCES.
export const SOURCES = {
  format: "https://www.ets.org/pdfs/toeic/toeic-listening-reading-score-user-guide.pdf",
  exemple: "https://www.ets.org/content/dam/ets-org/pdfs/toeic/toeic-listening-reading-sample-test.pdf",
  questions: "https://github.com/kdeppaei/toeic-question-ocean",
  mots: "https://www.newgeneralservicelist.com/toeic-service-list",
  bareme: "https://lumetest.com/blog/toeic/toeic-score-chart-conversion",
  voix: "https://huggingface.co/hexgrad/Kokoro-82M",
};

export const GENERAUX = [
  "Répondez à tout : une erreur ne retire pas de points. S'il reste une minute, cochez la même lettre partout où c'est vide.",
  "L'écoute ne passe qu'une fois. Si vous ratez une question, cochez au hasard et passez à la suivante tout de suite.",
  "Pendant les consignes de l'écoute, lisez déjà les questions qui suivent.",
  "Méfiez-vous d'un mot entendu qui revient tel quel dans une réponse : la bonne réponse dit souvent la même chose avec d'autres mots.",
  "En lecture, personne ne vous prévient du temps qui passe : regardez l'heure à la fin de chaque partie.",
  "Revoyez chaque erreur le lendemain. Comprendre dix erreurs vaut mieux que faire cent questions de plus.",
];

export const PARTIES: Record<number, { nom: string; section: "ecoute" | "lecture"; nombre: number; rythme: string; conseils: string[] }> = {
  1: {
    nom: "Photos", section: "ecoute", nombre: 6, rythme: "environ 5 secondes pour répondre",
    conseils: [
      "Avant l'audio, nommez ce que vous voyez : qui, quelle action, quels objets, quel lieu.",
      "Éliminez toute phrase qui cite un objet absent de la photo.",
      "« is being + participe » veut dire que quelqu'un le fait en ce moment. Sans personne sur la photo, c'est presque toujours faux.",
      "« is wearing » : il porte déjà. « is putting on » : il est en train de mettre.",
    ],
  },
  2: {
    nom: "Questions et réponses", section: "ecoute", nombre: 25, rythme: "environ 5 secondes pour répondre",
    conseils: [
      "Retenez le premier mot : Who, Where, When, Why, How. Where et When se ressemblent à l'oreille.",
      "Une question en Who, Where, When, Why ou How n'accepte pas une réponse par Yes ou No.",
      "Écartez les réponses qui reprennent un son de la question (copy et copier, file et filed).",
      "Les réponses indirectes sont fréquentes : « I'll check », « Ask Mia », « It hasn't been decided ».",
      "« Why don't we… ? » est une proposition. « Because… » y est un piège.",
    ],
  },
  3: {
    nom: "Conversations", section: "ecoute", nombre: 39, rythme: "3 questions par conversation, environ 8 secondes chacune",
    conseils: [
      "Lisez les 3 questions avant l'audio. Elles suivent en général l'ordre de la conversation.",
      "Repérez « the man » ou « the woman » dans la question : la réponse est souvent dans ce que dit cette personne.",
      "Pour « What will the man do next? », écoutez la fin : « I'll… », « Let me… ».",
      "Cochez pendant l'écoute, puis servez-vous de la pause pour lire les questions suivantes.",
    ],
  },
  4: {
    nom: "Annonces et messages", section: "ecoute", nombre: 30, rythme: "3 questions par annonce, environ 8 secondes chacune",
    conseils: [
      "La première phrase dit qui parle, à qui et où.",
      "Le but est au début, ce qu'il faut faire est à la fin : « Please… », « Be sure to… ».",
      "Notez les heures, dates et lieux : il y en a souvent plusieurs, une seule répond à la question.",
      "Après « however », « unfortunately » ou « instead », une information change : elle est souvent demandée.",
    ],
  },
  5: {
    nom: "Phrases à compléter", section: "lecture", nombre: 30, rythme: "10 minutes, soit 20 secondes par phrase",
    conseils: [
      "Regardez d'abord les 4 choix. Même famille de mots (rely, reliable, reliably) : c'est de la grammaire, lisez seulement autour du blanc.",
      "Mots différents : c'est du vocabulaire, lisez toute la phrase.",
      "Cherchez l'indice de temps : since, by the time, last week, next month.",
      "Plus de 30 secondes sur une phrase ? Cochez et avancez.",
    ],
  },
  6: {
    nom: "Textes à trous", section: "lecture", nombre: 16, rythme: "10 minutes pour 4 textes",
    conseils: [
      "Lisez le texte en entier, pas seulement la phrase du blanc : le temps du verbe dépend souvent du reste.",
      "Pour la phrase à insérer, cherchez ce qu'annoncent les mots autour : this, therefore, the list.",
      "Pour un mot de liaison, décidez d'abord du lien entre les deux phrases : ajout, contraste, conséquence.",
    ],
  },
  7: {
    nom: "Compréhension de textes", section: "lecture", nombre: 54, rythme: "55 minutes, environ 1 minute par question",
    conseils: [
      "Lisez les questions d'abord, puis cherchez leurs mots-clés dans le texte.",
      "Les réponses reformulent : « free of charge » devient « at no cost ».",
      "Avec 2 ou 3 textes, au moins une question demande de croiser deux informations.",
      "« NOT mentioned » : vérifiez les 4 choix un par un. Gardez ces questions pour la fin du groupe.",
      "Commencez par les textes courts s'il vous reste peu de temps.",
    ],
  },
};

export type Theme = "T" | "P" | "N" | "V" | "C" | "R" | "I" | "F" | "A";
export const THEMES: Record<Theme, { nom: string; regles: string[] }> = {
  N: { nom: "Nature du mot", regles: ["Devant un nom : adjectif (a detailed report).", "Pour préciser un verbe : adverbe en -ly (decreased significantly).", "Après the, a, any ou une préposition : nom (any malfunctions)."] },
  F: { nom: "Forme du verbe", regles: ["recommend, suggest, avoid, consider + -ing.", "ask, expect, require someone to + verbe.", "Après une préposition : -ing (capable of processing, committed to reducing).", "recommend that, request that + verbe sans -s (that he submit).", "Sens passif : participe passé (the files stored here). Sens actif : -ing."] },
  T: { nom: "Temps", regles: ["since + point de départ : present perfect (has processed).", "By the time + présent, by next June : will have + participe passé.", "By the time + prétérit : had + participe passé.", "Après when, once, as soon as, until : présent, jamais will."] },
  C: { nom: "Mots de liaison", regles: ["+ phrase : although, because, while, unless, once.", "+ nom : despite, because of, due to, during.", "Entre deux phrases, après un point-virgule : however, therefore, otherwise."] },
  P: { nom: "Prépositions", regles: ["responsible for, familiar with, aware of, consistent with.", "by Friday : au plus tard. until Friday : jusqu'à. within ten days : dans un délai de.", "in accordance with, on behalf of, prior to, due to."] },
  R: { nom: "Pronoms et relatifs", regles: ["who : personne sujet. whose : possession. which : chose. where : lieu.", "Après une préposition : whom ou which, jamais that.", "Devant un nom : their, its, her. Seul : theirs, hers."] },
  A: { nom: "Accords et quantités", regles: ["many, few, fewer + pluriel. much, little, less + indénombrable.", "either… or, neither… nor : accord avec le nom le plus proche.", "a list of vendors is : le sujet est list.", "another + singulier, other + pluriel, the other : le deuxième de deux."] },
  I: { nom: "Conditions et inversions", regles: ["If I were, I would. If I had known, I would have.", "Should you need = If you need. Had we known = If we had known.", "Rarely, seldom, not only, not until en tête : auxiliaire avant le sujet (Rarely do we…)."] },
  V: { nom: "Vocabulaire", regles: ["Apprenez les mots par groupes : submit a request, meet a deadline, place an order.", "Attention aux mots qui se ressemblent : access et assess, trail et trial, addition et edition."] },
};

export const PROGRAMME = [
  { titre: "Semaine 1 : les bases", jours: ["Le premier jour, un demi-test pour vous situer.", "Chaque jour, les cartes de vocabulaire du jour.", "Partie 5 : 20 phrases par jour, en relisant la règle de chaque erreur.", "Parties 1 et 2 : 10 questions par jour."] },
  { titre: "Semaine 2 : l'écoute et les textes", jours: ["Cartes de vocabulaire tous les jours.", "Parties 3 et 4 : 3 ou 4 conversations par jour, puis réécoute en lisant le texte.", "Parties 6 et 7 : 3 textes par jour, chrono affiché.", "En fin de semaine, un demi-test."] },
  { titre: "Semaine 3 : les conditions réelles", jours: ["Un test complet en début de semaine, sans pause et au calme.", "Les jours suivants, « Revoir mes erreurs » et vos deux parties les plus faibles.", "Un deuxième test complet deux ou trois jours avant l'examen.", "La veille : seulement les cartes, et du repos."] },
];
