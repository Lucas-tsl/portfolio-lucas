// Catalogue des formations — tout le contenu de la page /formations se modifie ici.
// Formations gratuites (bénévolat, pas de structure commerciale) : le bouton de chaque formation ouvre le formulaire de contact pré-rempli.

export type FormationModule = {
  title: string;
  items: string[];
};

export type Formation = {
  id: string;
  title: string;
  tagline: string;
  audience: string;
  duration: string;
  /** Durée en ISO 8601 pour les données structurées (ex. PT7H = 7 heures) */
  workload: string;
  prerequisites: string;
  objectives: string[];
  modules: FormationModule[];
};

export const FORMATIONS: Formation[] = [
  {
    id: "wordpress-woocommerce",
    title: "WordPress & WooCommerce : gérer votre site en autonomie",
    tagline:
      "Prendre la main sur votre site ou votre boutique, sans dépendre d'un prestataire pour chaque modification.",
    audience:
      "Indépendants, commerçants, associations et équipes marketing qui ont (ou vont avoir) un site WordPress.",
    duration: "1 à 2 jours, ou en modules de 3 h",
    workload: "PT14H",
    prerequisites: "Savoir utiliser un navigateur web. Un site existant est un plus, pas une obligation.",
    objectives: [
      "Publier et mettre à jour pages et articles en toute autonomie",
      "Gérer produits, commandes et stocks avec WooCommerce",
      "Choisir les bonnes extensions sans alourdir le site",
      "Sauvegarder, mettre à jour et sécuriser votre site",
    ],
    modules: [
      {
        title: "Prise en main",
        items: [
          "Tableau de bord, rôles et utilisateurs",
          "Pages, articles et médias",
          "Éditeur de blocs et mise en page",
        ],
      },
      {
        title: "Boutique WooCommerce",
        items: [
          "Produits simples et variables",
          "Commandes, paiements et livraison",
          "Codes promo et emails clients",
        ],
      },
      {
        title: "Maintenance & sécurité",
        items: [
          "Mettre à jour sans rien casser",
          "Sauvegardes et restauration",
          "Bonnes pratiques de sécurité",
        ],
      },
    ],
  },
  {
    id: "seo-performance",
    title: "SEO & performance : être trouvé sur Google",
    tagline:
      "Comprendre comment Google classe les sites et appliquer les actions qui ont un vrai impact.",
    audience:
      "Dirigeants, indépendants et chargés de communication qui veulent plus de visibilité, sans jargon.",
    duration: "1 jour, ou en 2 modules de 3 h",
    workload: "PT7H",
    prerequisites: "Avoir un site en ligne (WordPress, Wix, Shopify… peu importe l'outil).",
    objectives: [
      "Comprendre les fondamentaux du référencement naturel",
      "Choisir vos mots-clés et rédiger des pages qui remontent dans Google",
      "Utiliser Google Search Console et la fiche Google Business",
      "Mesurer et améliorer la vitesse de votre site",
    ],
    modules: [
      {
        title: "Les bases",
        items: [
          "Comment fonctionne un moteur de recherche",
          "Mots-clés et intention de recherche",
          "Structure d'une page bien référencée",
        ],
      },
      {
        title: "Les outils",
        items: [
          "Google Search Console pas à pas",
          "Fiche Google Business et référencement local",
          "Suivre vos résultats dans le temps",
        ],
      },
      {
        title: "La performance",
        items: [
          "Mesurer avec PageSpeed Insights",
          "Images, cache, extensions : les gains rapides",
          "Plan d'action priorisé pour votre site",
        ],
      },
    ],
  },
  {
    id: "ia-appliquee",
    title: "IA appliquée : gagner du temps au quotidien",
    tagline:
      "Utiliser ChatGPT, Claude et les outils d'IA de façon efficace et responsable dans votre travail.",
    audience:
      "Professionnels de tous secteurs qui veulent intégrer l'IA concrètement, sans compétence technique.",
    duration: "1 jour, ou en 2 modules de 3 h",
    workload: "PT7H",
    prerequisites: "Aucun. Venir avec vos propres cas d'usage est recommandé.",
    objectives: [
      "Rédiger des consignes (prompts) qui donnent des résultats fiables",
      "Identifier les tâches à confier à l'IA dans votre activité",
      "Connaître les limites : erreurs, confidentialité, RGPD",
      "Repartir avec une boîte à outils adaptée à votre métier",
    ],
    modules: [
      {
        title: "Comprendre",
        items: [
          "Ce que l'IA générative sait (et ne sait pas) faire",
          "Panorama des outils : ChatGPT, Claude, Gemini, Copilot",
          "Confidentialité, RGPD et bonnes pratiques",
        ],
      },
      {
        title: "Pratiquer",
        items: [
          "Une méthode simple pour rédiger un bon prompt",
          "Rédaction, synthèses, emails, comptes rendus",
          "Analyse de documents et de données simples",
        ],
      },
      {
        title: "Automatiser",
        items: [
          "Repérer les tâches répétitives",
          "Premiers automatismes sans code",
          "Plan d'adoption pour votre équipe",
        ],
      },
    ],
  },
];

export const FORMATION_FORMATS = [
  {
    title: "À distance",
    description: "En visio, avec partage d'écran et exercices sur vos propres outils.",
  },
  {
    title: "En présentiel",
    description: "Dans vos locaux, à Bordeaux et ses environs.",
  },
  {
    title: "Sur mesure",
    description: "En individuel ou pour une équipe, avec un programme adapté à vos besoins.",
  },
];

// Présentation du formateur (section « Votre formateur » de /formations)
export const TRAINER = {
  paragraphs: [
    "Je suis Lucas Troteseil, chef de projet Data & IA en alternance chez Groupe NOVI à Bordeaux et en Master Data & IA à Nexa Digital School.",
    "Au quotidien, je gère les sites WordPress et PrestaShop de marques e-commerce comme Les Senteurs Gourmandes, Jozz Beauty, Physiomins et Pure Eden : référencement, vitesse, outils Google et automatisation avec l'IA. J'ai aussi conçu le site de Kaizen Formations, un organisme de formation certifié Qualiopi.",
    "Je propose ces formations gratuitement : c'est ma façon de transmettre ce que je pratique tous les jours, et de progresser comme formateur.",
  ],
  highlights: [
    "Plus de 2 ans sur des sites e-commerce en production",
    "Plus de 400 fiches produits optimisées pour Google",
    "3 extensions publiées sur WordPress.org",
    "Master Data & IA en cours",
  ],
};

export const FORMATION_STEPS = [
  { title: "Premier échange", description: "On fait le point sur votre besoin, votre niveau et vos objectifs." },
  { title: "Programme adapté", description: "Je vous propose un programme ajusté à votre situation." },
  { title: "Formation", description: "Des sessions concrètes, centrées sur la pratique et vos cas réels." },
  { title: "Après la formation", description: "Vous repartez avec les supports, une attestation de participation si vous le souhaitez, et pouvez revenir vers moi pour vos questions." },
];

export const FORMATION_FAQ = [
  {
    question: "Faut-il des connaissances techniques ?",
    answer:
      "Non. Les formations sont pensées pour des professionnels non techniques : on part de votre niveau et on avance pas à pas, sur des exemples concrets.",
  },
  {
    question: "Le programme peut-il être adapté ?",
    answer:
      "Oui. Chaque programme est une base de travail : durée, contenus et exemples sont ajustés à votre activité et à vos objectifs lors du premier échange.",
  },
  {
    question: "Combien coûte une formation ?",
    answer:
      "Rien : les formations sont gratuites. Je les propose bénévolement, pour partager ce que je pratique au quotidien et gagner en expérience de formateur. Je ne suis pas un organisme de formation : il n'y a donc ni facture, ni financement CPF ou OPCO.",
  },
  {
    question: "Combien de personnes par session ?",
    answer:
      "En individuel ou en petit groupe, jusqu'à 6 personnes, pour que chacun ait le temps de pratiquer et de poser ses questions.",
  },
  {
    question: "Une situation de handicap ?",
    answer:
      "Dites-le-moi dès le premier échange : rythme, supports, format à distance ou lieu de la session, on adapte la formation à vos besoins.",
  },
  {
    question: "Comment se déroule une formation à distance ?",
    answer:
      "En visio, avec partage d'écran. Vous pratiquez directement sur vos outils (votre site, vos documents), ce qui rend les acquis immédiatement utiles.",
  },
];
