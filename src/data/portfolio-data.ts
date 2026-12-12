import type {
  Profile,
  SkillGroup,
  Project,
  ContactSubject,
  ProjectStatus,
  ProjectCategory,
} from "@/types/portfolio.types";

export type { Profile, SkillGroup as TechnologyItem, Project, ContactSubject, ProjectStatus, ProjectCategory };

export const portfolioData = {
  profile: {
    name: "Lucas Troteseil",
    title: "Chef de projet Data / IA & Développeur Web",
    tagline: "En alternance chez Groupe NOVI et en Master Data & IA à Nexa, je soutiens des marques e-commerce dans leur performance web — SEO technique, Core Web Vitals, automatisation et IA appliquée.",
    about:
      "Chef de projet Data / IA en alternance chez Groupe NOVI à Bordeaux, où je travaille pour des marques comme Les Senteurs Gourmandes, Jozz Beauty, Physiomins et Pure Eden. SEO technique, Core Web Vitals, écosystème Google et intégration de LLMs dans les processus métier. En parallèle, je poursuis un Master Data & IA à Nexa Digital School. Dehors : surf sur l'Atlantique, escalade, et japonais en autodidacte.",
    email: "contact@lucas-troteseil.fr",
    github: "https://github.com/Lucas-tsl",
    linkedin: "https://www.linkedin.com/in/lucas-tsl/",
    wordpress: "https://profiles.wordpress.org/lucastsl/",
    googleReview: "https://g.page/r/CSWGIqH5XDHsEBI/review",
    location: "Bordeaux, France",
    available: true,
    availabilityNote: "Disponible dès maintenant pour des projets · Poste recherché à partir de septembre 2027, à la fin de mon Master.",
  },

  skills: [
    {
      id: "dev-web",
      category: "Développement Web",
      name: "Front-end & Back-end",
      description: "Conception d'applications web modernes, performantes et maintenables avec une stack orientée TypeScript.",
      focus: "Next.js, TypeScript, Node.js, React",
      level: 85,
      items: ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "PHP", "HTML5", "CSS3", "Tailwind CSS", "Framer Motion"],
    },
    {
      id: "databases",
      category: "Bases de données",
      name: "Gestion de la Donnée",
      description: "Modélisation, requêtage et optimisation de bases de données relationnelles et NoSQL.",
      focus: "MySQL, PostgreSQL, MongoDB",
      level: 70,
      items: ["MySQL", "PostgreSQL", "MongoDB", "SQL", "Prisma"],
    },
    {
      id: "cms-ecommerce",
      category: "CMS & E-commerce",
      name: "WordPress & E-commerce",
      description: "Développement de plugins sur mesure, thèmes performants et intégrations WooCommerce avancées.",
      focus: "WordPress, WooCommerce, PrestaShop",
      level: 92,
      items: ["WordPress", "WooCommerce", "PrestaShop", "PHP", "ACF", "Elementor", "Figma", "Canva"],
    },
    {
      id: "seo-perf",
      category: "SEO & Performance",
      name: "SEO Technique & Core Web Vitals",
      description: "Audit, optimisation et suivi de la performance web, du référencement naturel et de l'expérience utilisateur.",
      focus: "Core Web Vitals, SEO technique, écosystème Google",
      level: 90,
      items: [
        "SEO technique",
        "Core Web Vitals",
        "Google Analytics 4",
        "Google Search Console",
        "Google Tag Manager",
        "Google Merchant Center",
        "PageSpeed Insights",
        "Lighthouse",
        "WCAG / ARIA",
      ],
    },
    {
      id: "data-ia",
      category: "Data & Intelligence Artificielle",
      name: "Data & IA Appliquée",
      description: "Intégration de LLMs, automatisation de workflows et valorisation des données au service des besoins métier.",
      focus: "LLMs, automatisation, Data Science (M2 en cours)",
      level: 68,
      items: [
        "ChatGPT / GPT-4",
        "Claude",
        "GitHub Copilot",
        "Prompt Engineering",
        "Automatisation de workflows",
        "Python (en formation)",
        "Google Data Studio",
        "Machine Learning (notions)",
      ],
    },
    {
      id: "project-management",
      category: "Gestion de projet",
      name: "Pilotage & Coordination",
      description: "Gestion de projets transverses, coordination entre équipes techniques et métier, suivi des livrables.",
      focus: "Agile, coordination, product management",
      level: 78,
      items: ["Gestion de projet Agile", "GitHub Projects", "Notion", "Figma (wireframing)", "Rédaction de specs", "Reporting"],
    },
  ],

  projects: [
    {
      id: "ville-groupe-novi",
      title: "La ville du Groupe Novi — visite 3D multijoueur",
      description:
        "Une petite ville de Noël en 3D, jouable dans le navigateur, où l'on visite les boutiques des quatre marques du Groupe Novi (Les Senteurs Gourmandes, Physiomins, Jozz, Pur Eden), prend leurs vrais produits en main et croise les autres visiteurs : chat écrit et voix de proximité, sur ordinateur comme sur téléphone. Tout est construit par le code, sans modèle 3D ni fichier son importé.",
      summary: "Une ville de Noël en 3D dans le navigateur : les boutiques du Groupe Novi, leurs vrais produits et les autres visiteurs.",
      role: "Conception, développement 3D, son et design",
      context: "perso",
      status: "En production",
      year: "2026",
      category: "Application",
      technologies: ["Three.js", "JavaScript", "GLSL", "Web Audio", "WebRTC", "WebSocket", "Node.js", "Cloudflare"],
      githubUrl: "https://github.com/Lucas-tsl/novi-map",
      liveUrl: "https://lucas-troteseil.fr/ville",
      liveLabel: "Jouer",
      wakeUrl: "https://ville-novi.onrender.com/ping",
      highlights: [
        "Une place, une fontaine et quatre boutiques entièrement construites par le code : bâtiments, personnages, animaux, décor de Noël, cycle jour/nuit, neige, nuages et fumée des cheminées",
        "Les vrais produits en 3D : on les prend en main, on les fait tourner, on les ouvre, on les teste, avec une fiche claire (notes, caractéristiques, conseils, composition) et un lien vers la boutique",
        "Multijoueur en temps réel : pseudo seulement, chat écrit de proximité modéré (insultes, liens, répétitions), voix de proximité pair à pair avec relais TURN",
        "Vue à la 1re ou à la 3e personne, ondes au-dessus de qui parle, liste des visiteurs, possibilité de masquer quelqu'un",
        "Interface de jeu mobile en paysage : joystick, boutons d'action, micro et chat, plein écran ; réglage de qualité automatique pour les téléphones",
        "Menus façon jeu vidéo : écran de paramètres à onglets, « appuyer pour parler », et un personnage du créateur sur la place qui ouvre le carnet du projet",
      ],
      challenge:
        "Faire tenir une vraie petite ville vivante dans une page web qui reste fluide sur un téléphone, sans importer de modèles 3D ni de sons, et y faire se croiser des inconnus en toute sécurité : modération du chat, voix qui passe les box et la 4G, aucune donnée personnelle.",
      result:
        "En ligne sur ce portfolio depuis décembre 2026 : six versions en un mois, une seule page HTML d'environ 4 000 lignes plus un petit serveur Node.js (Render) pour le multijoueur, la modération et la voix.",
      timeline: [
        { date: "Version 1.0", label: "La ville", description: "La place, la fontaine, les quatre boutiques et leurs vrais produits en 3D, décor de Noël, musique et bruitages synthétisés." },
        { date: "Version 1.1", label: "Une ville vivante, à plusieurs", description: "Vendeurs qui parlent, terrasses, enfants et animaux, panneaux ; premier multijoueur avec chat et voix de proximité." },
        { date: "Version 1.2", label: "Sécurité et graphismes", description: "Modération du chat, limites par connexion, pavés en relief, lanternes, réglage de qualité pour les téléphones." },
        { date: "Version 1.3", label: "L'ambiance", description: "Écran d'accueil animé, lueur nocturne, visages et coiffures, nuages et fumée ; mise en ligne sur le portfolio." },
        { date: "Version 1.4", label: "La voix", description: "Voix réparée, relais TURN, touches micro et souris libre, sons du chat." },
        { date: "Version 1.5", label: "Mobile et 3e personne", description: "Joystick et boutons en paysage, vue à la 3e personne, ondes de voix, liste des visiteurs." },
        { date: "Version 1.6", label: "Menus de jeu", description: "Écran de paramètres, carnet du projet et créateur sur la place, chat et micro repensés, nouvelle fiche produit." },
      ],
      images: [
        { src: "/images/projects/ville-groupe-novi/place.webp", alt: "La place de la ville en vue à la 3e personne : le personnage du joueur de dos, la fontaine, les guirlandes de Noël et Lucas Troteseil, le créateur, qui salue", width: 800, height: 500, caption: "La place, en vue à la 3e personne" },
        { src: "/images/projects/ville-groupe-novi/produit.webp", alt: "Un parfum Vanille Patchouli en 3D à gauche, sa fiche à droite : prix, badges, notes olfactives en tableau et bouton Acheter sur le site", width: 800, height: 500, caption: "Un produit en main et sa fiche" },
        { src: "/images/projects/ville-groupe-novi/carnet.webp", alt: "Le carnet du créateur : onglets Le jeu, Règles, Commandes, Développement, Technique, Crédits, et la frise des versions", width: 800, height: 500, caption: "Le carnet du projet, ouvert par le créateur" },
        { src: "/images/projects/ville-groupe-novi/parametres.webp", alt: "Menu pause façon jeu vidéo : boutons Reprendre, Paramètres, Statistiques, À propos, et panneau de paramètres à onglets à droite", width: 800, height: 500, caption: "Le menu pause et ses paramètres" },
        { src: "/images/projects/ville-groupe-novi/mobile.webp", alt: "Le jeu sur téléphone en paysage : joystick à gauche, boutons action, micro, chat et vue à droite", width: 800, height: 389, caption: "Sur téléphone, en paysage" },
      ],
    },
    {
      id: "woocommerce-stories",
      title: "Plugin WooCommerce Stories",
      description:
        "Expérience vidéo immersive type TikTok / Instagram Stories intégrée à WooCommerce. Permet aux e-commerçants de mettre en avant leurs produits via des vidéos plein écran sur mobile, avec lecture YouTube optimisée et navigation swipe.",
      summary: "Vidéos plein écran façon Stories sur les fiches produit WooCommerce, avec swipe sur mobile et lecture YouTube optimisée.",
      role: "Développeur Full-Stack",
      context: "pro",
      status: "Actif",
      year: "2024",
      category: "Extension",
      technologies: ["JavaScript", "PHP", "WooCommerce", "API YouTube", "CSS mobile-first"],
      githubUrl: "https://github.com/Lucas-tsl/lst-video-story",
      liveUrl: "",
      articles: ["product-video-story-bubble"],
      highlights: [
        "Lecture vidéo YouTube sans popup, intégrée directement en page produit",
        "Navigation swipe sur mobile, similaire aux Stories Instagram",
        "Zéro dépendance externe côté JS pour optimiser les Core Web Vitals",
      ],
      challenge:
        "Intégrer une expérience vidéo fluide à WooCommerce sans alourdir les pages produit ni dégrader le score Lighthouse — les solutions existantes chargeaient des iframes dès le premier rendu.",
      result:
        "Plugin autonome sans dépendance JS externe. Score Lighthouse maintenu à 95+, adopté sur 3 boutiques du Groupe NOVI avec une augmentation mesurée du temps passé sur les pages produit.",
      timeline: [
        { date: "Oct 2024", label: "Analyse & conception", description: "Étude des API WooCommerce et YouTube, choix d'une approche lazy-iframe pour éviter les pénalités CWV." },
        { date: "Nov 2024", label: "Prototype mobile", description: "Première version du swipe natif et de la lecture YouTube intégrée, validée sur iOS Safari et Chrome Android." },
        { date: "Déc 2024", label: "Optimisation performances", description: "Élimination des dépendances, lazy loading des vidéos au scroll, réduction à zéro du blocking JS." },
        { date: "Jan 2025", label: "Release v1.0", description: "Publication sur GitHub, documentation d'intégration et tests de compatibilité WooCommerce 8.x." },
      ],
    },
    {
      id: "image-processing-app",
      title: "Web App de Traitement d'Images",
      description:
        "Outil en ligne de conversion et compression d'images développé pour répondre à un besoin concret : optimiser les assets web sans perte de qualité visible. Conversion WebP, AVIF, redimensionnement et optimisation automatique.",
      summary: "Conversion et compression d'images en ligne (WebP, AVIF, redimensionnement) pour alléger les sites sans perte visible.",
      role: "Développeur Back-End",
      context: "perso",
      status: "Disponible",
      year: "2023",
      category: "Application",
      technologies: ["Node.js", "Express", "Sharp", "TypeScript"],
      githubUrl: "",
      liveUrl: "",
      highlights: [
        "Conversion vers WebP et AVIF pour gains de poids -60 à -80%",
        "Traitement par lot avec interface drag & drop",
        "API REST utilisable en CI/CD ou depuis d'autres outils",
      ],
      challenge:
        "L'équipe perdait du temps à convertir manuellement les images avant chaque mise en ligne. Les outils en ligne étaient limités en taille et sans API exploitable en pipeline.",
      result:
        "Réduction du poids moyen des assets de 65% sur les projets e-commerce traités. L'API REST est intégrée dans deux pipelines CI/CD actifs.",
      timeline: [
        { date: "Sep 2023", label: "Identification du besoin", description: "Constat d'une perte de temps récurrente en équipe sur la préparation des images pour le web." },
        { date: "Oct 2023", label: "Back-end Express + Sharp", description: "Mise en place du serveur de traitement, tests des formats WebP et AVIF avec Sharp.js." },
        { date: "Oct 2023", label: "Interface drag & drop", description: "UI minimaliste pour les non-développeurs, traitement par lot et prévisualisation avant téléchargement." },
        { date: "Nov 2023", label: "API REST & CI/CD", description: "Endpoint documenté utilisable en pipeline de déploiement, testé en intégration sur 2 projets actifs." },
      ],
    },
    {
      id: "client-review-plugin",
      title: "Plugin Client Review (WordPress)",
      description:
        "Solution sur-mesure de gestion d'avis clients pour WordPress. Collecte, modération et affichage des avis avec schema markup intégré pour améliorer le SEO et le taux de clics dans les SERP.",
      summary: "Collecte, modération et affichage des avis clients sur WordPress, avec balisage schema.org pour les étoiles dans Google.",
      role: "Développeur Full-Stack",
      context: "pro",
      status: "Déployé",
      year: "2023",
      category: "Extension",
      technologies: ["PHP", "JavaScript", "MySQL", "WordPress", "Schema.org"],
      githubUrl: "",
      liveUrl: "",
      highlights: [
        "Balisage Schema.org Review pour les rich snippets Google",
        "Interface d'administration personnalisée dans le back-office WP",
        "Système de modération et validation avant publication",
      ],
      challenge:
        "Remplacer un plugin générique coûteux par une solution sur-mesure respectant les contraintes RGPD, sans sacrifier le référencement lié aux avis clients.",
      result:
        "Rich snippets actifs en Search Console dès la première semaine. Taux de collecte d'avis multiplié par 3 grâce au formulaire contextuel post-achat.",
      timeline: [
        { date: "Sep 2023", label: "Audit & specs", description: "Analyse de la solution existante, rédaction des specs techniques avec les contraintes RGPD et SEO." },
        { date: "Oct 2023", label: "Développement back-end", description: "Système de collecte, stockage MySQL et interface de modération dans le back-office WordPress." },
        { date: "Oct 2023", label: "Schema.org & rich snippets", description: "Intégration du balisage Review/AggregateRating pour les étoiles dans les résultats Google." },
        { date: "Nov 2023", label: "Déploiement", description: "Mise en production sur 2 sites, tests de charge, conformité RGPD et suivi Search Console." },
      ],
    },
    {
      id: "saito-cache",
      title: "Saito Cache — Cache de pages PrestaShop",
      description:
        "Module de cache de pages complet, gratuit et sans dépendance pour PrestaShop 1.7 et 8, développé pour la boutique Physiomins (Groupe NOVI) : les pages catalogue sont enregistrées en HTML et resservies directement aux visiteurs non connectés au panier vide. Le temps de réponse du serveur passe de 1 à 2 secondes à une centaine de millisecondes. Code public sous licence MIT.",
      summary: "Cache de pages gratuit pour PrestaShop : des pages servies en 0,1 s au lieu de 1 à 2 s, sans module payant ni accès serveur.",
      role: "Développeur Plugin",
      context: "pro",
      status: "Actif",
      year: "2026",
      category: "Extension",
      technologies: ["PHP", "PrestaShop", "Smarty", "GitHub Actions", "Core Web Vitals"],
      githubUrl: "https://github.com/Lucas-tsl/saito-cache-prestashop",
      liveUrl: "https://www.physiomins.com/",
      articles: ["physio-cache-prestashop-temps-de-reponse", "core-web-vitals-guide"],
      highlights: [
        "Deux hooks natifs de PrestaShop 1.7 (actionDispatcherBefore pour servir, actionOutputHTMLBefore pour enregistrer), vérifiés dans les sources officielles : aucun override, aucune modification du cœur",
        "Jamais en cache : client connecté, panier non vide, requêtes non GET ou AJAX, filtres et recherche, pages avec message, réponses autres que 200, maintenance, debug, employé connecté",
        "Clé par chemin, paramètres autorisés, langue, devise, pays et type d'appareil ; paramètres publicitaires (utm, gclid, fbclid…) ignorés pour la clé mais jamais enregistrés ; écriture atomique",
        "Vidage automatique à chaque changement de produit, prix, catégorie, page CMS, contenu Creative Elements ou article de blog, rupture de stock comprise, et durée de vie de 30 minutes",
        "Mode Test par cookie secret sur un seul navigateur avant l'activation pour tous, avec l'en-tête X-Saito-Cache : HIT, MISS ou BYPASS (raison)",
        "38 tests de comportement exécutés par GitHub Actions sur PHP 7.1 à 8.1, règles d'éligibilité inspirées du module open source LiteSpeed Cache sans en reprendre de code",
      ],
      challenge:
        "La boutique (PrestaShop 1.7.7.5, PHP 7.3) répondait en 1,6 à 2,8 s, avec un Lighthouse mobile de 55/100 et un LCP de 8,5 s. Le profilage montrait 450 à 1 100 requêtes SQL par page, dues à l'affichage des produits par PrestaShop lui-même : désactiver des modules n'y changeait rien. Impossible d'installer un module payant ou de toucher à la configuration du serveur web.",
      result:
        "En production, pour un visiteur anonyme : accueil de 1,1–1,5 s à ~0,10 s, catégorie de 1,0–2,2 s à ~0,09–0,10 s, fiche produit de 1,0–1,2 s à ~0,09–0,11 s, soit 10 à 20 fois plus rapide. En amont, le travail sur le front avait déjà fait passer le Lighthouse mobile de 55 à 84 et le LCP de 8,5 s à 2,7 s.",
      resources: [
        {
          label: "Télécharger le module (saitocache.zip)",
          href: "https://github.com/Lucas-tsl/saito-cache-prestashop/releases/latest/download/saitocache.zip",
          description: "Dernière version publiée sur GitHub, à installer depuis Modules > Gestionnaire de modules.",
          kind: "download",
        },
        {
          label: "Étude de cas : diviser par 15 le temps de réponse d'une boutique PrestaShop",
          href: "/blog/physio-cache-prestashop-temps-de-reponse",
          description: "Le constat, le profilage, la conception du cache et le bug trouvé en recette.",
          kind: "page",
        },
      ],
      related: [{ id: "navi", label: "Navi — le hub d'engagement déjà en production sur Physiomins" }],
      timeline: [
        { date: "Décembre 2026", label: "Audit et front", description: "Vignettes allégées, 97 photos converties, bannière LCP préchargée, scripts tiers différés : Lighthouse mobile de 55 à 84." },
        { date: "Décembre 2026", label: "Profilage", description: "450 à 1 100 requêtes SQL par page : seul un cache de pages supprime ce coût." },
        { date: "Décembre 2026", label: "Version 1.0.0", description: "Cache, exclusions, vidage automatique, mode Test et 35 tests sur PHP 7.1 à 8.1." },
        { date: "Décembre 2026", label: "Version 1.0.1", description: "Correctif trouvé en recette réelle : le cookie du back-office excluait l'employé qui testait." },
        { date: "Décembre 2026", label: "Version 1.0.2", description: "Compatibilité PrestaShop 8, vérifiée sur un environnement de test en PrestaShop 8.2.7 ; cookie du mode Test utilisable en http pour les préproductions." },
        { date: "Décembre 2026", label: "Saito Cache 2.0.0", description: "Physio Cache devient Saito Cache et rejoint la gamme Saito : nouveau nom technique saitocache, reprise automatique des réglages de Physio Cache, testé sur PrestaShop 8.2.7 (PHP 8.1)." },
      ],
      images: [
        { src: "/images/projects/physiocache/schema.webp", alt: "Schéma : la requête passe par actionDispatcherBefore ; si la page est en cache elle est renvoyée (HIT), sinon PrestaShop la calcule puis actionOutputHTMLBefore l'enregistre si elle est éligible (MISS)", width: 1600, height: 900, caption: "Servir ou enregistrer la page" },
      ],
    },
    {
      id: "navi",
      title: "Navi — Hub d'engagement WordPress & PrestaShop",
      description:
        "Un seul bouton flottant qui regroupe plusieurs modules d'engagement client : consentement cookies (Google Consent Mode V2), accessibilité numérique, panier sticky et bulles vidéo type Stories Instagram sur les fiches produit. Deux implémentations, WordPress/WooCommerce et PrestaShop, même architecture et même logique de hub.",
      summary: "Un bouton flottant qui réunit cookies (Consent Mode V2), accessibilité, panier sticky et stories vidéo, sur WordPress et PrestaShop.",
      role: "Développeur Plugin",
      context: "pro",
      status: "Actif",
      year: "2026",
      category: "Extension",
      technologies: ["PHP", "JavaScript", "WordPress", "WooCommerce", "PrestaShop", "Google Consent Mode V2"],
      githubUrl: "https://github.com/Lucas-tsl/saito-navi",
      liveUrl: "https://lessenteursgourmandes.fr/",
      variants: [
        {
          label: "WordPress",
          githubUrl: "https://github.com/Lucas-tsl/saito-navi",
          liveUrl: "https://lessenteursgourmandes.fr/",
        },
        {
          label: "PrestaShop",
          githubUrl: "https://github.com/Lucas-tsl/saito-navi-prestashop",
          liveUrl: "https://www.physiomins.com/",
        },
      ],
      featured: {
        pitch:
          "Les boutiques empilaient une extension par besoin (cookies, accessibilité, panier, vidéos). Navi les réunit dans un seul bouton léger, sur WordPress comme sur PrestaShop.",
        metric: { value: "4 en 1", label: "modules réunis dans un seul bouton" },
        points: [
          "Bandeau cookies conforme RGPD et Google Consent Mode V2",
          "Vidéos façon Stories Instagram sur les fiches produit",
          "En production sur Les Senteurs Gourmandes et Physiomins",
        ],
        stack: ["WordPress", "PrestaShop", "PHP", "JavaScript"],
        cover: {
          src: "/images/projects/navi/cover.webp",
          alt: "Trois modules de Navi : préférences cookies, vidéo façon Stories sur une fiche produit et panneau d'accessibilité",
          width: 1200,
          height: 750,
        },
      },
      articles: ["navi-hub-engagement-wordpress-prestashop", "core-web-vitals-guide"],
      highlights: [
        "Bouton flottant unique à 3 états, architecture à registre de modules découplés du noyau",
        "Bannière RGPD + Google Consent Mode V2, logo auto-détecté depuis l'identité du site",
        "Bulles vidéo type Stories Instagram sur les fiches produit (jusqu'à 4 par produit, YouTube ou MP4)",
        "Panier automatique / sticky calé sur le vrai bouton du thème, produits simples et à variations",
        "Même logique de hub reprise sur deux écosystèmes différents, sans dépendance à un module tiers",
      ],
      challenge:
        "Régler à la fois des problèmes de conformité RGPD sur les cookies, d'accessibilité numérique et d'expérience produit sur les boutiques WooCommerce et PrestaShop du Groupe NOVI, sans multiplier les plugins tiers ni dégrader les Core Web Vitals.",
      result:
        "Plugin déployé sur Les Senteurs Gourmandes, Jozz Beauty et Pure Eden (WordPress), et module en production sur Physiomins (PrestaShop) — même architecture à modules, fusionnant 3 déploiements site-spécifiques initiaux côté WordPress et adaptée à l'écosystème PrestaShop.",
      timeline: [
        { date: "2024", label: "Déploiements site-spécifiques", description: "Développement initial de 3 hubs indépendants (hub-lsg, hub-pe, hub-jozz) pour répondre aux besoins cookies, accessibilité et panier de chaque boutique WooCommerce." },
        { date: "2025", label: "Fusion & généralisation (WordPress)", description: "Fusion des 3 déploiements en un plugin unique, architecture à registre de modules découplés du noyau, module Stories ajouté." },
        { date: "2025", label: "Portage PrestaShop", description: "Reprise de l'architecture du bouton flottant à 3 états pour PrestaShop : panier sticky calé sur le bouton natif du thème, stories natives par produit." },
        { date: "2026", label: "Déploiements en production", description: "WordPress sur Les Senteurs Gourmandes, Jozz Beauty et Pure Eden ; PrestaShop sur Physiomins." },
      ],
      images: [
        {
          src: "/images/projects/navi/hub-menu.webp",
          alt: "Menu du bouton flottant Navi ouvert, avec les icônes Haut, Cookies, Accessibility et Panier",
          width: 455,
          height: 155,
          caption: "Un seul bouton flottant pour accéder à tous les modules",
        },
        {
          src: "/images/projects/navi/cookie-consent.webp",
          alt: "Modale de préférences cookies avec cases Strictly Necessary, Statistics et Marketing",
          width: 480,
          height: 618,
          caption: "Préférences cookies détaillées (Google Consent Mode V2)",
        },
        {
          src: "/images/projects/navi/accessibility.webp",
          alt: "Panneau d'accessibilité avec réglage de la taille du texte, contraste élevé, curseur agrandi et soulignage des liens",
          width: 405,
          height: 515,
          caption: "Panneau d'accessibilité numérique",
        },
        {
          src: "/images/projects/navi/sticky-cart.webp",
          alt: "Panneau panier sticky sur une fiche produit, avec sélecteur de couleur et bouton d'ajout au panier",
          width: 632,
          height: 290,
          caption: "Panier automatique ancré sur la fiche produit",
        },
        {
          src: "/images/projects/navi/stories-player.webp",
          alt: "Lecteur de story vidéo plein écran façon Instagram, dans un mockup de téléphone",
          width: 400,
          height: 759,
          caption: "Bulle Stories et lecteur vidéo plein écran",
        },
        {
          src: "/images/projects/navi/admin-general.webp",
          alt: "Onglet Général du back-office Navi : position du bouton flottant, langue et apparence",
          width: 863,
          height: 1139,
          caption: "Back-office : réglages généraux (position, langue, apparence)",
        },
        {
          src: "/images/projects/navi/admin-stories-bubbles.webp",
          alt: "Onglet Stories du back-office Navi, sous-onglet Bulles, avec aperçu en direct de la bulle vidéo",
          width: 864,
          height: 1266,
          caption: "Back-office : personnalisation des bulles Stories",
        },
        {
          src: "/images/projects/navi/admin-stories.webp",
          alt: "Onglet Stories dans la fiche produit WooCommerce, avec import de vidéos YouTube ou MP4",
          width: 1474,
          height: 852,
          caption: "Back-office : configuration des Stories par produit",
        },
      ],
    },
    {
      id: "navi-faq",
      title: "Navi FAQ",
      description:
        "Plugin WordPress/WooCommerce compagnon de Navi : FAQ sur les articles, pages, produits et catégories de produits, avec regroupement optionnel des questions par thème (affichage en onglets) et schéma FAQPage (JSON-LD) généré côté serveur uniquement là où le contenu est réellement visible.",
      summary: "FAQ par thème sur les articles, pages et produits WordPress, avec un schéma FAQPage généré seulement là où elle est visible.",
      role: "Développeur Plugin",
      context: "pro",
      status: "Actif",
      year: "2026",
      category: "Extension",
      technologies: ["PHP", "WordPress", "WooCommerce", "JSON-LD", "Schema.org"],
      githubUrl: "https://github.com/Lucas-tsl/saito-faq",
      liveUrl: "",
      articles: ["seo-technique-woocommerce"],
      highlights: [
        "Couverture articles, pages, produits et catégories de produits (product_cat), extensible via les filtres navi_faq_post_types et navi_faq_taxonomies",
        "Admin partagée entre fiches article/page/produit et écran d'édition de catégorie, ajout/suppression de questions en JS sans rechargement",
        "Regroupement optionnel des questions par thème : accordéon simple si un seul thème (ou aucun), onglets sinon",
        "Shortcodes [navi_faq] (contexte courant) et [navi_faq_all] (FAQ centralisée), affichage automatique sur les pages d'archive de catégorie",
        "Navigation clavier flèches/Home/End entre les onglets de thème, conforme au pattern ARIA Tabs",
      ],
      challenge:
        "Les plugins FAQ existants gèrent les articles, pages et produits, mais pas les catégories de produits WooCommerce — pas de moyen natif d'ajouter une FAQ à une page d'archive de catégorie. Combler ce manque avec une structure de données propre et un regroupement par thème pour les FAQ plus étoffées, sans dupliquer le schéma JSON-LD là où le contenu n'est pas visible.",
      result:
        "Plugin compagnon de Saito Navi, base fonctionnelle testée en environnement de développement local (version 0.1.0), pas encore soumis à WordPress.org.",
      timeline: [
        { date: "2026", label: "Constat du manque", description: "Les plugins FAQ du marché (ex. FAQ Magic) ne couvrent pas les pages d'archive de catégorie produit WooCommerce." },
        { date: "2026", label: "Développement", description: "Structure de données par meta (_navi_faq_items), admin partagée, regroupement par thème, shortcodes et affichage automatique sur les archives." },
        { date: "2026", label: "Schéma & accessibilité", description: "Génération JSON-LD FAQPage côté serveur conditionnée à la visibilité réelle du contenu, navigation clavier ARIA Tabs sur les onglets de thème." },
      ],
    },
    {
      id: "wc-prix-100ml",
      title: "Prix au 100 ml (WooCommerce)",
      description:
        "Plugin WordPress/WooCommerce qui calcule et affiche automatiquement le prix unitaire au 100 ml sur les fiches produit — obligation légale d'affichage du prix à l'unité de mesure en France pour les produits cosmétiques et d'hygiène. Compatible produits simples et variables, champ ACF dédié ou attributs WooCommerce existants.",
      summary: "Prix au 100 ml affiché automatiquement sur les fiches WooCommerce, une obligation légale pour les cosmétiques en France.",
      role: "Développeur Plugin",
      context: "pro",
      status: "Actif",
      year: "2025",
      category: "Extension",
      technologies: ["PHP", "WordPress", "WooCommerce", "ACF"],
      githubUrl: "https://github.com/Lucas-tsl/wc-prix-100ml",
      liveUrl: "",
      highlights: [
        "Calcul et affichage automatique du prix au 100 ml sur produits simples et variables",
        "Lecture du champ ACF product_capacity ou, à défaut, des attributs produit contenant un volume (ex. « 15 ml », « 100 ml »)",
        "Compatible blocs WooCommerce et templates classiques",
        "Traductions dynamiques (FR/EN) et style personnalisable via une feuille CSS dédiée",
      ],
      challenge:
        "Afficher un prix à l'unité de mesure conforme à la réglementation française sur l'étiquetage des prix, sans imposer une ressaisie systématique du volume quand celui-ci existe déjà comme attribut produit dans le catalogue WooCommerce.",
      result:
        "Plugin fonctionnel (v1.0.0), calcul automatique sur produits simples et variables, sans double saisie pour les produits dont le volume est déjà renseigné en attribut.",
      timeline: [
        { date: "2025", label: "Calcul & affichage", description: "Lecture du champ ACF product_capacity ou des attributs de volume, calcul et affichage automatique du prix au 100 ml sur la fiche produit." },
        { date: "2025", label: "Compatibilité", description: "Support des blocs WooCommerce et des templates classiques, produits simples et variables, traductions FR/EN." },
      ],
    },
    {
      id: "review-automator",
      title: "Review Automator",
      description:
        "Automate Python qui publie les avis clients programmés sur Physiomins, sans intervention manuelle. Lit un Google Sheet planning (statut, date), puis pilote Playwright pour remplir et soumettre le formulaire d'avis en simulant une navigation humaine. Outil interne au Groupe NOVI, dépôt privé.",
      summary: "Automate Python et Playwright qui publie les avis clients programmés dans un Google Sheet, sans intervention manuelle.",
      role: "Développeur Python / Automatisation",
      context: "pro",
      status: "Actif",
      year: "2026",
      category: "Outil interne",
      technologies: ["Python", "Playwright", "Pandas", "Google Sheets"],
      githubUrl: "",
      liveUrl: "",
      internal: true,
      articles: ["automatisation-interne-groupe-novi"],
      highlights: [
        "Lecture et filtrage dynamique d'un Google Sheet (avis planifiés, statut TODO, date du jour) via Pandas",
        "Navigation automatisée avec Playwright, un contexte incognito par avis pour éviter les conflits de session",
        "Détection et fermeture automatique des popups bloquants avant soumission du formulaire",
        "Mise à jour du statut (TODO → POSTED) et export CSV local de suivi après chaque exécution",
      ],
      challenge:
        "Remplacer la publication manuelle d'avis clients programmés sur Physiomins — un processus répétitif et chronophage — sans API d'avis exposée par le CMS pour l'automatiser proprement côté back-end.",
      result:
        "Automatisation en production : avis publiés quotidiennement sans intervention manuelle, avec un rapport CSV de suivi généré à chaque exécution.",
      timeline: [
        { date: "2026", label: "Lecture & filtrage", description: "Script de lecture du Google Sheet et filtrage des avis à publier du jour avec Pandas." },
        { date: "2026", label: "Bot Playwright", description: "Navigation automatisée, remplissage et soumission du formulaire d'avis, contexte incognito par avis." },
        { date: "2026", label: "Fiabilisation", description: "Gestion des popups bloquants et des champs requis, mise à jour du statut et export CSV de suivi." },
      ],
    },
    {
      id: "fiche-produit-dotations",
      title: "Fiche Produit Dotations (extension Chrome)",
      description:
        "Extension Chrome pour l'outil de dotations Beautysuccess : un clic sur un produit ouvre sa fiche parfum (famille olfactive, notes de tête, de cœur et de fond, saisons, occasions), une recherche instantanée retrouve n'importe quel parfum par nom, marque abrégée, note ou occasion, et le stock relevé dans le portail s'affiche avec sa date. Données synchronisées depuis un Google Sheet. Outil interne Groupe NOVI, dépôt privé.",
      summary: "Extension Chrome : fiche parfum en un clic, recherche instantanée et stock daté dans l'outil de dotations Beautysuccess.",
      role: "Concepteur & développeur",
      context: "pro",
      status: "En production",
      year: "2026",
      category: "Outil interne",
      technologies: ["JavaScript", "Chrome Extension (MV3)", "Google Sheets", "Apps Script"],
      githubUrl: "",
      liveUrl: "",
      internal: true,
      articles: ["automatisation-interne-groupe-novi"],
      highlights: [
        "Fiche parfum compacte au clic sur un produit de l'outil, avec suggestions « Dans le même esprit » (même famille, même genre)",
        "Recherche instantanée (touche « / ») par nom, marque complète ou abrégée (YSL, CK, JPG…), code, note, saison ou occasion",
        "Stock relevé dans le portail et affiché avec sa date, signalé « à vérifier » au-delà de deux jours",
        "Catalogue et fiches parfums servis par un Google Sheet, rechargés toutes les 6 heures, avec cache hors ligne",
      ],
      challenge:
        "L'outil de dotations n'affiche que des désignations abrégées (« ADGH », « LVEB »…) sans aucune information olfactive : choisir un parfum pour un collaborateur demandait de chercher chaque référence ailleurs, marque par marque.",
      result:
        "Les équipes retrouvent un parfum et sa fiche en quelques secondes sans quitter l'outil, et le catalogue se met à jour depuis le Sheet sans republier l'extension.",
      timeline: [
        { date: "2026", label: "Fiche parfum", description: "Injection d'une fiche produit dans l'outil de dotations à partir d'une base de parfums (notes, saisons, occasions)." },
        { date: "2026", label: "Recherche & Google Sheet", description: "Recherche instantanée par alias de marque et synchronisation du catalogue depuis un Google Sheet partagé." },
        { date: "2026", label: "Stock & complétion", description: "Relevé du stock dans le portail, complétion automatique de la base et écriture des scans dans le Sheet via Apps Script." },
      ],
      resources: [
        {
          label: "Guide d'installation et d'utilisation (PDF)",
          href: "/docs/fiche-produit-dotations-guide.pdf",
          description: "Fonctions, installation pas à pas et résolution des soucis courants.",
          kind: "pdf",
        },
        {
          label: "Page d'installation et téléchargement",
          href: "/fiche-produit-dotations",
          description: "Téléchargement de l'extension pour les équipes Groupe NOVI et Beautysuccess.",
          kind: "page",
        },
      ],
    },
    {
      id: "novi-app",
      title: "NOVI App",
      description:
        "Application mobile e-commerce premium en React Native/TypeScript qui agrège nativement 4 marques du Groupe NOVI (Les Senteurs Gourmandes, Jozz Beauty, Pure Eden, Physiomins) en unifiant les API WooCommerce et PrestaShop dans une seule expérience d'achat. Dépôt privé.",
      summary: "Application mobile React Native qui réunit les 4 marques du Groupe NOVI dans un seul parcours d'achat.",
      role: "Développeur Mobile",
      context: "pro",
      status: "Actif",
      year: "2026",
      category: "Application",
      technologies: ["React Native", "TypeScript", "Zustand", "Stripe", "WooCommerce API", "PrestaShop API"],
      githubUrl: "",
      liveUrl: "",
      internal: true,
      highlights: [
        "Agrégation native de 4 marques (WooCommerce et PrestaShop) dans une seule application mobile",
        "Parsing bi-moteur : lecture simultanée des API REST WooCommerce et PrestaShop",
        "Recherche prédictive dynamique avec suggestions tendances dès 2 caractères",
        "Paiement natif via Stripe Payment Intents, panier et authentification persistés avec Zustand",
      ],
      challenge:
        "Unifier l'expérience d'achat mobile de 4 marques du Groupe NOVI reposant sur deux écosystèmes e-commerce différents (WooCommerce et PrestaShop), sans dupliquer la logique métier marque par marque.",
      result:
        "Application fonctionnelle avec build Android de production (keystore configuré, App Bundle via Gradle), navigation et recherche unifiées sur les 4 marques.",
      timeline: [
        { date: "2026", label: "Architecture bi-moteur", description: "Couche de parsing commune pour les API REST WooCommerce et PrestaShop, unification du modèle de données produit." },
        { date: "2026", label: "Navigation & recherche", description: "Navigation bottom bar minimaliste, recherche prédictive avec suggestions tendances." },
        { date: "2026", label: "Paiement & persistance", description: "Intégration Stripe Payment Intents, gestion du panier et de l'authentification avec Zustand." },
        { date: "2026", label: "Build de production", description: "Configuration du keystore Android et génération de l'App Bundle (AAB) pour le Play Store." },
      ],
    },
    {
      id: "lsg-checkout-monitor",
      title: "LSG Checkout Monitor",
      description:
        "Monitoring automatisé quotidien du tunnel de commande invité de lessenteursgourmandes.fr (point relais Colissimo et livraison à domicile), via Playwright et GitHub Actions. S'arrête volontairement avant la saisie de carte bancaire — le compte marchand n'a pas de mode test — et annule automatiquement chaque commande de test créée. Dépôt privé.",
      summary: "Test quotidien du tunnel de commande avec Playwright et GitHub Actions, arrêté avant le paiement, commandes de test annulées.",
      role: "Développeur QA / Automatisation",
      context: "pro",
      status: "Actif",
      year: "2026",
      category: "Outil interne",
      technologies: ["TypeScript", "Playwright", "GitHub Actions", "WooCommerce REST API"],
      githubUrl: "",
      liveUrl: "",
      internal: true,
      articles: ["automatisation-interne-groupe-novi"],
      highlights: [
        "Deux scénarios quotidiens (point relais Colissimo, domicile) exécutés du lundi au vendredi via cron GitHub Actions",
        "Reconnaissance en lecture seule du checkout WooCommerce Blocks avant conception des sélecteurs, pour fiabiliser le monitoring",
        "Arrêt volontaire à la redirection vers la passerelle de paiement — aucune carte bancaire n'est jamais saisie par le script",
        "Nettoyage automatique : chaque commande de test est retrouvée et annulée via l'API REST WooCommerce",
        "Email de statut à chaque run (succès/échec), rapport Playwright complet en artefact",
      ],
      challenge:
        "Surveiller quotidiennement un tunnel de commande en production, avec un compte marchand sans mode test, sans jamais risquer un paiement réel ni exposer de donnée bancaire.",
      result:
        "Monitoring en production cinq jours sur sept, avec alerte email immédiate en cas d'échec et nettoyage automatique des commandes de test.",
      timeline: [
        { date: "2026", label: "Reconnaissance du checkout", description: "Audit en lecture seule du tunnel WooCommerce Blocks Checkout, du widget Colissimo et de la passerelle de paiement, sans jamais soumettre de commande réelle." },
        { date: "2026", label: "Scénarios Playwright", description: "Écriture des deux parcours (point relais, domicile), arrêt volontaire avant la saisie de carte bancaire." },
        { date: "2026", label: "Nettoyage & alerting", description: "Annulation automatique des commandes de test via l'API REST WooCommerce, email de statut à chaque run." },
        { date: "2026", label: "Cron GitHub Actions", description: "Exécution quotidienne du lundi au vendredi, avec déclenchement manuel possible via workflow_dispatch." },
      ],
    },
    {
      id: "perfmanager",
      title: "PerfManager + PerfDeck — PC de stream piloté depuis le téléphone",
      description:
        "Deux outils pour un PC de jeu et de stream sous Windows : PerfManager bascule le PC en mode Stream + Jeu, Jeu seul ou Bureau en un clic, et PerfDeck transforme le téléphone en Stream Deck pour piloter OBS, les profils et les jeux Steam. Projet personnel, code public.",
      summary: "Profils Windows Stream, Jeu ou Bureau en un clic, et le téléphone transformé en Stream Deck pour OBS et les jeux Steam.",
      role: "Conception et développement",
      context: "perso",
      status: "Actif",
      year: "2026",
      category: "Outil interne",
      technologies: ["PowerShell", "JavaScript", "OBS WebSocket", "Java", "Android", "C#", "Inno Setup", "GitHub Actions"],
      githubUrl: "https://github.com/Lucas-tsl/Perfmanager",
      liveUrl: "",
      highlights: [
        "Profils Stream + Jeu, Jeu seul et Bureau : services arrêtés (jamais désactivés), applis inutiles fermées, plan d'alimentation et priorités CPU, avec « Tout restaurer » en un clic",
        "Suivi en direct du CPU, de la RAM, du GPU (charge et température) et de la VRAM, et des programmes les plus gourmands",
        "PerfDeck : lancer ou couper le live, enregistrer, clips, scènes, sources, volumes avec vumètres et aperçu de la scène, via le WebSocket d'OBS",
        "Macros « Démarrer le stream » et « Fin du stream », raccourcis personnalisables (pause BRB, filtres, chapitres) et profil appliqué tout seul au lancement d'un jeu Steam",
        "Alertes avec vibration : images perdues, micro coupé pendant le live, GPU trop chaud, PC injoignable, même écran éteint dans l'appli Android",
        "Appli Android native (tuile « Micro OBS », widget, boutons de volume), installateur Windows, accès hors de chez soi via un réseau privé (Meshnet ou Tailscale) et mises à jour automatiques depuis GitHub",
      ],
      challenge:
        "Libérer le processeur pour le jeu pendant un stream sans rien casser dans Windows, et piloter OBS sans écran supplémentaire ni Stream Deck : tout devait être réversible en un clic, protégé par un code d'accès et utilisable depuis le téléphone, à la maison comme dehors.",
      result:
        "Conçu pour mon PC de stream : un appui sur le téléphone prépare le PC, lance OBS sur la bonne scène et démarre le live. Les mises à jour s'installent seules quand aucun profil n'est actif, jamais en plein stream, sans écraser les réglages personnels.",
      related: [{ id: "salonos", label: "SalonOS — la même idée pour la TV du salon" }],
      timeline: [
        { date: "2026", label: "PerfManager", description: "Profils PowerShell avec interface Windows intégrée, restauration et suivi des ressources." },
        { date: "2026", label: "PerfDeck", description: "Appli web sur le téléphone : OBS, profils et jeux Steam, avec appairage par QR code." },
        { date: "2026", label: "Alertes et vumètres", description: "Vumètres audio, alertes du live et accès à distance par réseau privé." },
        { date: "2026", label: "Applis et macros", description: "Macros de début et de fin de stream, appli Android native, installateur Windows et mises à jour automatiques." },
      ],
    },
    {
      id: "salonos",
      title: "SalonOS — la TV du salon pilotée par le PC et le téléphone",
      description:
        "Un PC Windows branché à la TV devient une box multimédia : interface TV plein écran (YouTube, Twitch, Crunchyroll, Prime Video, Netflix, Spotify, jeux Steam), télécommande web et appli Android, lumières SmartThings et commandes « Ok Google ». Projet personnel que j'utilise tous les jours. Dépôts privés (PC et Android).",
      summary: "Un PC branché à la TV devient une box multimédia : interface TV, télécommande web et Android, lumières et commandes vocales.",
      role: "Conception, développement et design",
      context: "perso",
      status: "Actif",
      year: "2026",
      category: "Maison connectée",
      technologies: ["Node.js", "JavaScript", "WebSocket", "Java", "Android", "PowerShell", "SmartThings", "Playwright"],
      githubUrl: "",
      liveUrl: "",
      internal: true,
      related: [{ id: "perfmanager", label: "PerfManager + PerfDeck — le PC de stream piloté depuis le téléphone" }],
      highlights: [
        "Interface TV dans Chrome plein écran : rangée « Reprendre » (épisode Crunchyroll ou Netflix, vidéo YouTube, chaîne Twitch retenus tout seuls), applis, jeux Steam, écran de veille avec heure et météo",
        "Télécommande web installable : molette de volume, pavé tactile pour piloter la souris, recherche, raccourcis vers les applis les plus ouvertes, mise en page portrait et paysage",
        "Appli Android native « Salon » : trouve le PC sur le Wi-Fi, boutons de volume du téléphone, tuile des réglages rapides, mini-lecteur sur l'écran verrouillé, « Envoyer sur la TV » depuis le menu Partager",
        "Maison connectée : lumières SmartThings, Ambilight sans matériel (les lampes prennent la couleur de l'image), commandes vocales « Ok Google » via des interrupteurs virtuels, routines « J'arrive » et « Tu dors ? »",
        "Manette Xbox en mode TV, allumage et extinction de la TV par le réseau, mise en veille du PC depuis le téléphone, API locale pour Tasker ou Home Assistant",
        "Mises à jour automatiques du PC et de l'appli Android depuis GitHub, avec retour à la version précédente, sauvegardes quotidiennes des réglages et diagnostic intégré",
      ],
      challenge:
        "Remplacer une box TV par un PC déjà présent, sans matériel en plus : une interface utilisable au canapé avec une télécommande ou une manette, des sites de streaming qui ne sont pas faits pour être pilotés à distance, une appli Android construite sans Android Studio ni Gradle, et des mises à jour qui s'installent seules sans casser l'usage du soir.",
      result:
        "Utilisé tous les jours à la maison depuis novembre 2026 : de la version 1.3 à la 1.27 en un mois côté PC (1.23 pour l'appli Android), tests de bout en bout et de mise en page (5 écrans × 4 situations, Playwright), captures régénérées automatiquement à chaque version avec des données simulées.",
      timeline: [
        { date: "Novembre 2026", label: "Première version", description: "Serveur Node.js, interface TV dans Chrome et télécommande web sur le Wi-Fi." },
        { date: "Novembre 2026", label: "Appli Android", description: "WebView et fonctions natives (volume, réglages rapides, écran verrouillé), APK construite sans Gradle." },
        { date: "Novembre 2026", label: "Maison connectée", description: "Lumières SmartThings, Ambilight, commandes « Ok Google », routines « J'arrive » et « Tu dors ? »." },
        { date: "Décembre 2026", label: "Version 1.27", description: "Réglages rangés par thème, mises à jour automatiques, télécommande de la TV et du PC." },
      ],
      images: [
        { src: "/images/projects/salonos/tv-accueil.webp", alt: "Accueil de SalonOS sur la TV : rangée Reprendre avec un épisode en cours, puis les applis YouTube, Twitch, Crunchyroll, Prime Video, Jeux PC, Netflix et Spotify", width: 1600, height: 900, caption: "L'accueil sur la TV" },
        { src: "/images/projects/salonos/telecommande-apercu.webp", alt: "Trois écrans de la télécommande : vidéo en cours avec la molette de volume, accueil avec Reprendre et applis, partie de jeu en cours", width: 1240, height: 900, caption: "La télécommande : vidéo, applis et jeu" },
        { src: "/images/projects/salonos/telephone.webp", alt: "Quatre écrans de la télécommande : molette de volume autour du bouton OK, pavé tactile, fenêtre Lumières avec couleurs et Ambilight, réglages rangés par thème", width: 1800, height: 954, caption: "Molette, pavé tactile, lumières et réglages" },
        { src: "/images/projects/salonos/paysage.webp", alt: "Télécommande en mode paysage sur tablette, onglets à gauche et molette au centre", width: 1600, height: 739, caption: "En paysage ou sur tablette" },
        { src: "/images/projects/salonos/evolution.webp", alt: "Six versions de la télécommande côte à côte, de la 1.3.0 à la 1.27.0", width: 1800, height: 777, caption: "De la version 1.3 à la 1.27" },
      ],
    },
    {
      id: "rue-lucas",
      title: "Rue Lucas — Réservations & Avis",
      description:
        "Prototype réalisé pour mon projet de fin de Bachelor à Bordeaux (NexaDigitalClassroom), aujourd'hui archivé : système de réservation pensé pour la maison familiale de la rue Lucas, en trois dépôts — API REST Node.js/Express/MongoDB, dashboard admin Next.js 15/TypeScript et application mobile iOS native en Swift/SwiftUI. Dépôts privés, API et dashboard admin déployés en production sur Vercel.",
      summary: "Prototype de fin de Bachelor : API Node.js, dashboard Next.js et appli iOS SwiftUI pour réserver une maison familiale.",
      role: "Développeur Full-Stack",
      context: "perso",
      status: "Archivé",
      year: "2026",
      category: "Application",
      technologies: ["Node.js", "Express", "MongoDB", "Next.js", "TypeScript", "Tailwind CSS", "Swift", "SwiftUI"],
      githubUrl: "",
      liveUrl: "https://rue-lucas-admin.vercel.app",
      internal: true,
      highlights: [
        "API REST (Node.js/Express/MongoDB) : réservations avec codes uniques (RL-XXXXXX), avis clients, auth JWT, emails automatiques, sécurité renforcée (Helmet, rate limiting, validation, protection NoSQL)",
        "Dashboard admin (Next.js 15/TypeScript/Tailwind CSS) : CRUD réservations et avis, recherche et filtrage avancés, architecture en couches de services, 26 tests unitaires (94 % de couverture services) + 25 tests E2E Playwright",
        "Application iOS native (Swift/SwiftUI) : réservation en plusieurs étapes, paiements (Apple Pay, PayPal, Visa), avis et évaluations",
        "CI/CD GitHub Actions sur l'admin (lint → type-check → test → build), déploiement automatique Vercel pour l'API et le dashboard",
      ],
      challenge:
        "Concevoir un système de réservation complet pour une location saisonnière — API, back-office et application mobile — en trois dépôts séparés partageant un même contrat de données, dans le cadre d'un projet de fin de Bachelor.",
      result:
        "Prototype livré pour le Bachelor : API et dashboard admin déployés sur Vercel avec CI/CD, 26 tests unitaires et 25 tests E2E sur l'admin, application iOS fonctionnelle (Xcode/simulateur). Projet de test aujourd'hui archivé : la maison est louée via Airbnb.",
      related: [{ id: "maison-rue-lucas", label: "La maison de la rue Lucas, rénovée en famille" }],
      timeline: [
        { date: "2026", label: "API REST", description: "Node.js/Express/MongoDB : CRUD réservations, avis clients, authentification JWT, emails automatiques, sécurité renforcée." },
        { date: "2026", label: "Dashboard admin", description: "Next.js 15/TypeScript, architecture en couches de services, 26 tests unitaires + 25 tests E2E Playwright." },
        { date: "2026", label: "Application iOS", description: "Réservation en plusieurs étapes et paiements en Swift/SwiftUI, projet de fin de Bachelor à Bordeaux." },
      ],
    },
    {
      id: "maison-rue-lucas",
      title: "Maison de la rue Lucas — rénovation familiale",
      description:
        "Une maison de ville des Sables-d'Olonne rénovée en famille, pour profiter de la mer, du surf et du Vendée Globe, et autofinancée par la location saisonnière. Le clin d'œil : elle se trouve rue Lucas.",
      summary: "Une maison de ville rénovée en famille, pour la mer et le surf, et autofinancée par la location saisonnière.",
      role: "Travaux de rénovation & photos de l'annonce",
      context: "perso",
      status: "Actif",
      year: "2023",
      category: "Rénovation",
      technologies: ["Rénovation", "Location saisonnière", "Airbnb", "Photographie"],
      githubUrl: "",
      liveUrl: "https://www.airbnb.fr/rooms/914736447160830474",
      highlights: [
        "Participation aux travaux de rénovation, terminés en 2023 : literie neuve, maison prévue pour 6 adultes et 2 enfants",
        "Classée meublé de tourisme 3 étoiles",
        "Photos de l'annonce réalisées par mes soins",
        "4,81/5 sur 36 avis et badge « Coup de cœur voyageurs » sur Airbnb",
        "À 10 minutes à pied de la plage des Présidents, entre sessions de surf et départs du Vendée Globe",
      ],
      challenge:
        "Rénover une maison en famille pour en profiter, tout en couvrant ses frais grâce à la location saisonnière : elle devait être agréable à vivre, simple à entretenir et attractive pour les voyageurs.",
      result:
        "Rénovation terminée en 2023 et maison classée 3 étoiles. Sur Airbnb : 4,81/5 sur 36 avis et badge « Coup de cœur voyageurs » (décembre 2026).",
      related: [{ id: "rue-lucas", label: "Rue Lucas — le prototype de système de réservation conçu pour la maison" }],
      images: [
        { src: "/images/projects/maison-rue-lucas/salon.webp", alt: "Salon lumineux sous verrière, canapés bleus et panonceau Meublé de tourisme 3 étoiles", width: 1200, height: 900, caption: "Le salon sous verrière" },
        { src: "/images/projects/maison-rue-lucas/terrasse.webp", alt: "Terrasse en bois avec banquette, coussins et olivier en pot", width: 800, height: 1200, caption: "La terrasse" },
        { src: "/images/projects/maison-rue-lucas/chambre.webp", alt: "Chambre aux murs blancs avec lit double, fauteuil et commode", width: 800, height: 1067, caption: "Une des trois chambres" },
        { src: "/images/projects/maison-rue-lucas/table.webp", alt: "Grande table dressée pour huit personnes avec assiettes bleues", width: 800, height: 1200, caption: "Jusqu'à 8 voyageurs" },
      ],
    },
    {
      id: "kaizen-formations",
      title: "Kaizen Formations",
      description:
        "Site web professionnel développé de A à Z pour Anne Viau, psychologue clinicienne et formatrice accréditée PSSM France. Plateforme complète pour un organisme de formation certifié Qualiopi spécialisé en santé mentale et prévention des RPS.",
      summary: "Site complet d'un organisme de formation certifié Qualiopi en santé mentale, conçu et développé de A à Z.",
      role: "Développeur Full-Stack",
      context: "pro",
      status: "En production",
      year: "2025",
      category: "Site web",
      technologies: [
        "Next.js 16",
        "TypeScript",
        "Tailwind CSS",
        "Framer Motion",
        "Resend",
        "Google Places API",
        "Vercel Analytics",
        "Schema.org / JSON-LD",
      ],
      githubUrl: "",
      liveUrl: "https://www.kaizen-formations.fr/",
      featured: {
        pitch:
          "Un site crédible pour un organisme de formation certifié Qualiopi en santé mentale, conçu pour être trouvé sur Google dès son lancement.",
        metric: { value: "≥ 95", label: "score Lighthouse en production" },
        points: [
          "Catalogue de 7 formations avec une page détaillée pour chacune",
          "Avis Google affichés en temps réel et formulaire de contact par email",
          "Accessible au clavier et aux lecteurs d'écran (WCAG 2.1 AA)",
        ],
        stack: ["Next.js", "TypeScript", "Tailwind CSS", "Resend"],
        cover: {
          src: "/images/projects/kaizen-formations/home.webp",
          alt: "Page d'accueil du site Kaizen Formations : Anne Viau, psychologue clinicienne et formatrice en santé mentale",
          width: 1200,
          height: 750,
        },
      },
      articles: ["wordpress-vs-nextjs-ecommerce"],
      highlights: [
        "Catalogue de 7 formations avec pages détaillées, filtres et schémas JSON-LD Course",
        "Intégration Google Places API pour les avis en temps réel et Resend pour les emails",
        "SEO technique complet : sitemap dynamique, Schema.org Organization / LocalBusiness / Person",
        "Accessibilité WCAG 2.1 AA : ARIA landmarks, navigation clavier, contraste ≥ 4.5:1, tap targets ≥ 44px",
        "Blog Markdown avec table des matières automatique, temps de lecture et breadcrumbs",
      ],
      challenge:
        "Concevoir un site vitrine crédible pour un organisme certifié Qualiopi, avec un référencement fort sur des requêtes concurrentielles (formations PSSM, premiers secours en santé mentale), dans un délai de 4 mois.",
      result:
        "Score Lighthouse ≥ 95 en production. Positionnement sur les formations PSSM France actif dès le premier mois. Avis Google intégrés en temps réel via Places API.",
      timeline: [
        { date: "Jan 2025", label: "Cahier des charges", description: "Analyse des besoins métier, wireframes et définition de l'architecture technique et du périmètre SEO." },
        { date: "Fév 2025", label: "Design & intégration", description: "Maquettes, intégration Tailwind CSS avec animations Framer Motion, dark mode et accessibilité." },
        { date: "Mar 2025", label: "Fonctionnalités", description: "Catalogue formations, avis Google Places API, formulaire Resend, blog Markdown avec TOC." },
        { date: "Avr 2025", label: "SEO & accessibilité", description: "Schema.org complet (Organization, Course, Person), audit Lighthouse, conformité WCAG 2.1 AA." },
        { date: "Mai 2025", label: "Mise en production", description: "Déploiement Vercel, configuration DNS, Google Search Console et Vercel Analytics." },
      ],
    },
    {
      id: "portfolio",
      title: "Portfolio (ce site)",
      description:
        "Portfolio personnel conçu et développé from scratch avec Next.js 15 et Tailwind CSS v4. Hébergé sur Cloudflare Workers (OpenNext) avec déploiement continu, contenu markdown dynamique, formulaire de contact avec Resend et thème sombre/clair.",
      summary: "Ce site : Next.js 15 et Tailwind v4 sur Cloudflare Workers, contenu Markdown, formulaire de contact et thème sombre.",
      role: "Développeur Full-Stack",
      context: "perso",
      status: "En production",
      year: "2025",
      category: "Site web",
      technologies: ["Next.js 15", "TypeScript", "Tailwind CSS v4", "Resend", "Framer Motion"],
      githubUrl: "https://github.com/Lucas-tsl/portfolio-lucas",
      liveUrl: "https://lucas-troteseil.fr",
      articles: ["wordpress-vs-nextjs-ecommerce"],
      highlights: [
        "Déploiement automatique à chaque push sur main via Cloudflare Workers Builds (OpenNext), préproduction par branche",
        "Rendu markdown pour les articles de blog, avec table des matières et temps de lecture",
        "Formulaire de contact avec confirmation email via Resend",
      ],
      challenge:
        "Créer un portfolio qui soit simultanément une vitrine propre et une démonstration concrète des compétences — performance, accessibilité, sécurité — sans over-engineering.",
      result:
        "First Load JS de 179 kB sur la homepage, 17 tests E2E Playwright, score PageSpeed 98/100, CSP strict et rate limiting sur le contact.",
      timeline: [
        { date: "Jan 2025", label: "Architecture", description: "Choix Next.js 15 App Router, design system Tailwind v4, structure des données et routing." },
        { date: "Fév 2025", label: "Pages principales", description: "Homepage, /projects avec filtres, /blog avec rendu Markdown et sanitisation HTML." },
        { date: "Mar 2025", label: "Fonctionnalités avancées", description: "Palette ⌘K, radar chart compétences (Recharts), OG images dynamiques, flux RSS." },
        { date: "Avr 2025", label: "Performance & sécurité", description: "Code splitting, lazy loading (-35% JS), CSP strict, rate limiting, headers HTTP sécurisés." },
        { date: "Mai 2025", label: "Tests & production", description: "17 tests Playwright E2E, déploiement continu via Vercel, PageSpeed 98/100." },
        { date: "Décembre 2026", label: "Domaine et Cloudflare", description: "Passage sur lucas-troteseil.fr, hébergement Cloudflare Workers (OpenNext) autorisant l'usage commercial, préproduction par branche." },
      ],
    },
  ] satisfies Project[],

  contactSubjects: [
    {
      value: "dev-web",
      label: "Développement web",
      description: "Création d'application, site Next.js / React, API, intégration front-end",
      skills: ["Next.js", "TypeScript", "React", "Node.js", "PHP"],
    },
    {
      value: "wordpress-cms",
      label: "WordPress & CMS",
      description: "Site WordPress, plugin sur-mesure, WooCommerce, PrestaShop",
      skills: ["WordPress", "WooCommerce", "PHP", "ACF"],
    },
    {
      value: "seo-performance",
      label: "SEO & Performance web",
      description: "Audit SEO, optimisation Core Web Vitals, Analytics, référencement",
      skills: ["SEO technique", "Core Web Vitals", "Google Analytics 4"],
    },
    {
      value: "data-ia",
      label: "Data & Intelligence Artificielle",
      description: "Intégration IA, automatisation, valorisation de données, LLMs",
      skills: ["ChatGPT", "Claude", "Automatisation", "Prompt Engineering"],
    },
    {
      value: "gestion-projet",
      label: "Gestion de projet",
      description: "Coordination technique, pilotage de projet web, specs fonctionnelles",
      skills: ["Agile", "GitHub Projects", "Notion", "Reporting"],
    },
    {
      value: "formation",
      label: "Formation",
      description: "Demande d'information ou d'inscription à une formation gratuite (WordPress, SEO, IA)",
      skills: [],
    },
    {
      value: "collaboration",
      label: "Collaboration / Partenariat",
      description: "Projet commun, échange de compétences, opportunité professionnelle",
      skills: [],
    },
    {
      value: "autre",
      label: "Autre demande",
      description: "Toute autre prise de contact",
      skills: [],
    },
  ] satisfies ContactSubject[],
};

export const profile = portfolioData.profile;
export const technologyItems = portfolioData.skills;
export const skillGroups = portfolioData.skills;
export const projects = portfolioData.projects;
export const contactSubjects = portfolioData.contactSubjects;

// Bloc « Compétences » de l'accueil : 3 groupes, chacun appuyé sur une preuve concrète plutôt qu'un pourcentage.
// (Le détail complet par domaine reste dans skillGroups, utilisé par /about et /cv.)
export const homeSkills = [
  {
    id: "quotidien",
    label: "Au quotidien",
    title: "WordPress, e-commerce & SEO",
    proof: "4 boutiques en ligne gérées chez Groupe NOVI et plus de 400 fiches produits optimisées pour Google.",
    items: ["WordPress", "WooCommerce", "PrestaShop", "SEO technique", "Google Search Console", "Google Analytics 4"],
  },
  {
    id: "developpement",
    label: "Je développe",
    title: "Sites et extensions sur mesure",
    proof: "3 extensions publiées sur WordPress.org, le site de Kaizen Formations et ce portfolio.",
    items: ["Next.js", "TypeScript", "React", "PHP", "Tailwind CSS", "MySQL"],
  },
  {
    id: "data-ia",
    label: "J'approfondis",
    title: "Data & IA appliquée",
    proof: "Master Data & IA en cours à Nexa Digital School et automatisations avec l'IA chez Groupe NOVI.",
    items: ["ChatGPT", "Claude", "Prompt Engineering", "Automatisation de workflows", "Python"],
  },
];

export const homeSkillsExtra =
  "Gestion de projet Agile, rédaction de spécifications, reporting, GitHub Projects, Notion et Figma.";

export const metrics = [
  { value: `${projects.length}`, label: "Projets déployés",      sublabel: "open-source & client" },
  { value: "4",                  label: "Marques e-commerce",    sublabel: "Groupe NOVI" },
  { value: "+40 %",              label: "Trafic organique",       sublabel: "audit SEO technique" },
  { value: "100/100",            label: "Score PageSpeed",        sublabel: "performance de ce site" },
];
