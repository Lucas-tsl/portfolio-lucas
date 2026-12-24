/**
 * Contenu du CV d'une page (/cv). Textes plus courts que ceux de career-data (page À propos).
 * Après un changement, régénérer public/cv.pdf en imprimant la page /cv en A4.
 */
type CvEntry = { title: string; detail: string; period?: string; text?: string; points?: string[] };
type CvPair = { label: string; text: string };

export const cvExperience: CvEntry[] = [
  {
    title: "Chef de projet Data et IA",
    detail: "Groupe Novi, Bordeaux, alternance",
    period: "Depuis oct. 2025",
    points: [
      "SEO technique des sites Les Senteurs Gourmandes, Jozz Beauty, Physiomins et Pur Eden : structure, balisage, maillage et plus de 400 fiches produits optimisées",
      "Core Web Vitals : chargement différé, compression du code et des images, conformité WCAG et ARIA",
      "Search Console, PageSpeed Insights, Merchant Center, Analytics et Tag Manager",
      "Automatisation et IA : ChatGPT et GitHub Copilot pour développer, intégration de LLM",
    ],
  },
  {
    title: "Développeur web et webmaster",
    detail: "Groupe Novi, Bordeaux, alternance",
    period: "Sept. 2024 à sept. 2025",
    points: [
      "Développement des sites du groupe, en HTML, CSS, JavaScript et PHP",
      "WordPress et PrestaShop : tunnel de commande, paiement, SEO et sécurité",
      "Gestion des réductions, des rôles, des performances et de l'intégrité des données",
      "Maquettes sur Figma et Canva, versions sur GitHub, coordination sur Notion",
    ],
  },
  {
    title: "Développeur web",
    detail: "Simulegal, Paris, stage",
    period: "Janv. à mars 2024",
    text: "Design, intégration et référencement web, avec PHP, Elementor, Divi et Canva.",
  },
  {
    title: "Développeur web",
    detail: "Alternatri 49 et 53, Angers, stage puis bénévolat",
    period: "Mai 2023 à avr. 2024",
    text: "Séparation du site commun aux deux associations, puis développement et maintenance.",
  },
  {
    title: "Gestion de programmes",
    detail: "éolane, Angers, intérim",
    period: "Juil. à août 2023",
    text: "Inspection de cartes électroniques (AOI 2D et 3D) et transfert des programmes de MV3 vers MV7.",
  },
  {
    title: "Aide comptable",
    detail: "Lilial, Angers, intérim",
    period: "Juil. à août 2022",
    text: "Saisie et gestion des commandes.",
  },
];

export const cvProjects: CvEntry[] = [
  {
    title: "La ville du Groupe Novi",
    detail: "Three.js, JavaScript, Blender, WebRTC",
    period: "2026",
    text: "Ville 3D multijoueur dans le navigateur, avec quatre boutiques et plus de 220 vrais produits à prendre en main. À visiter sur lucas-troteseil.fr/ville.",
  },
  {
    title: "Navi",
    detail: "WordPress, PrestaShop, PHP, JavaScript",
    text: "Plugin e-commerce : cookies, accessibilité, panier et bulles vidéo derrière un seul bouton.",
  },
  {
    title: "Kaizen Formations",
    detail: "Next.js, TypeScript, Tailwind",
    text: "Site d'un organisme de formation, avec catalogue filtrable et données structurées.",
  },
  {
    title: "Automatisation interne, Groupe Novi",
    detail: "Python, Pandas, Google Sheets",
    text: "Publication d'avis clients et surveillance du tunnel de commande.",
  },
];

export const cvEducation: CvEntry[] = [
  { title: "Master Data et intelligence artificielle", detail: "Nexa Digital School, Bordeaux", period: "Oct. 2025 à oct. 2027" },
  { title: "Bachelor Développement web et applications", detail: "Nexa Digital School, Bordeaux", period: "2024 à 2025" },
  { title: "Classe préparatoire ingénieur", detail: "ESAIP, école d'ingénieurs", period: "2023 à 2024" },
  { title: "BTS SIO", detail: "Lycée Chevrollier, Angers", period: "2022 à 2024" },
  { title: "Baccalauréat général", detail: "SES, HGGSP et anglais, lycée Joachim du Bellay, Angers", period: "2019 à 2022" },
];

export const cvSkills: CvPair[] = [
  { label: "Web", text: "HTML, CSS, JavaScript, TypeScript, React, Next.js, Node.js, PHP, Tailwind CSS" },
  { label: "E-commerce", text: "WordPress, WooCommerce, PrestaShop, Shopify, ACF, Elementor, Divi" },
  { label: "SEO", text: "Core Web Vitals, Google Analytics 4, Search Console, Tag Manager, Merchant Center" },
  { label: "Data et IA", text: "MySQL, PostgreSQL, MongoDB, Claude, ChatGPT, GitHub Copilot, Python (en cours)" },
  { label: "Projet", text: "Gestion agile, GitHub Projects, Notion, specs, Figma, Canva, GIMP" },
];

export const cvCertifications =
  "Google : Analytics 4 et Search Console (2024), Ads, IA, IA générative et prompting (2025). GitHub Copilot (2025), PIX (2023). En autoformation : SEO technique (2024), intégration de l'IA en contexte métier et accessibilité web (2025).";

export const cvMore: CvPair[] = [
  { label: "Langues", text: "Français (natif), anglais (intermédiaire), espagnol (notions), japonais (débutant)" },
  { label: "Atouts", text: "Autonomie, esprit d'équipe, prise de recul, résolution de problèmes" },
  { label: "Hors du travail", text: "Surf, escalade, bricolage, Japon, e-sport, mode, voyages (USA, Espagne, Portugal)" },
  { label: "Mobilité", text: "Bordeaux, hybride ou à distance, permis B" },
];
