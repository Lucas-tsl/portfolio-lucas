// Boîte à outils — tout le contenu de la page /outils se modifie ici.
// Pour chaque outil : à quoi il sert, quand je le sors et comment je l'utilise, avec un lien vers un projet
// ou un article du site qui le montre en situation quand il y en a un.

export type ToolCategory = "dev" | "ia" | "seo" | "qualite" | "ecommerce" | "infra" | "orga";

export interface Tool {
  name: string;
  /** Site officiel de l'outil */
  url: string;
  category: ToolCategory;
  /** Ce que c'est, en une phrase */
  what: string;
  /** Quand je le sors */
  when: string;
  /** Comment je m'en sers */
  how: string;
  /** Page du site qui le montre en situation */
  related?: { href: string; label: string };
}

export const TOOLS_UPDATED = "2026-12-11";

export const TOOL_CATEGORIES: { value: ToolCategory; label: string; description: string }[] = [
  { value: "dev", label: "Développement", description: "Écrire, tester et livrer le code." },
  { value: "ia", label: "Intelligence artificielle", description: "Aller plus vite, sans déléguer la validation." },
  { value: "seo", label: "SEO & mesure", description: "Être trouvé, puis mesurer ce qui marche." },
  { value: "qualite", label: "Qualité & accessibilité", description: "Vérifier avec les outils de référence avant de livrer." },
  { value: "ecommerce", label: "WordPress & e-commerce", description: "Les plateformes sur lesquelles je construis." },
  { value: "infra", label: "Hébergement & services", description: "Mettre en ligne, envoyer, protéger." },
  { value: "orga", label: "Organisation & design", description: "Préparer, documenter et suivre les projets." },
];

export const tools: Tool[] = [
  // ── Développement ──────────────────────────────────────────────────────────
  {
    name: "Visual Studio Code",
    url: "https://code.visualstudio.com/",
    category: "dev",
    what: "Éditeur de code.",
    when: "Tous les jours, pour tous les langages : TypeScript, PHP, Python.",
    how: "Avec GitHub Copilot et Copilot Chat intégrés, notamment pour comprendre rapidement du vieux code PHP WordPress repris d'un autre développeur.",
    related: { href: "/blog/ai-productivity-web", label: "Mon workflow avec l'IA" },
  },
  {
    name: "GitHub",
    url: "https://github.com/",
    category: "dev",
    what: "Hébergement du code, suivi des tâches et publication des versions.",
    when: "Pour chaque projet, du premier commit à la mise en production.",
    how: "Une branche par fonctionnalité, fusion après build complet ; issues pour suivre le travail ; releases avec un zip installable pour chaque extension Saito.",
    related: { href: "/saito", label: "Les extensions Saito" },
  },
  {
    name: "GitHub Actions",
    url: "https://github.com/features/actions",
    category: "dev",
    what: "Automatisation déclenchée par le dépôt (CI/CD, tâches planifiées).",
    when: "Dès qu'une tâche doit tourner seule, à chaque publication ou à heure fixe.",
    how: "Monitoring quotidien d'un tunnel de commande, génération des zips de release, et signalement des pages modifiées à Bing (IndexNow) après chaque déploiement de ce site.",
    related: { href: "/projects/lsg-checkout-monitor", label: "LSG Checkout Monitor" },
  },
  {
    name: "Playwright",
    url: "https://playwright.dev/",
    category: "dev",
    what: "Pilotage automatisé de navigateurs (Chromium, Firefox, WebKit).",
    when: "Quand un site n'offre pas d'API, pour les tests de bout en bout et pour les captures d'écran.",
    how: "Un contexte de navigation isolé par tâche, en Python ou en TypeScript : publication d'avis clients, test d'un tunnel de commande jusqu'à la passerelle de paiement, captures des fiches Saito.",
    related: { href: "/projects/review-automator", label: "Review Automator" },
  },
  {
    name: "WordPress Playground",
    url: "https://wordpress.org/playground/",
    category: "dev",
    what: "WordPress complet qui tourne dans le navigateur, sans serveur.",
    when: "Pour tester une extension sur un WordPress neuf et pour proposer une démo en ligne.",
    how: "Chaque extension Saito WordPress a son bouton « Essayer en ligne » ; en local, wp-now lance le même environnement pour les captures d'écran.",
    related: { href: "/saito", label: "Démos des extensions Saito" },
  },
  {
    name: "Node.js",
    url: "https://nodejs.org/",
    category: "dev",
    what: "Environnement d'exécution JavaScript côté serveur.",
    when: "Pour les sites Next.js et les petits scripts d'automatisation.",
    how: "Scripts de génération de données, de conversion d'images (sharp) et de signalement IndexNow ; base de ce portfolio en Next.js.",
    related: { href: "/projects/portfolio", label: "Ce portfolio" },
  },

  // ── Intelligence artificielle ──────────────────────────────────────────────
  {
    name: "GitHub Copilot",
    url: "https://github.com/features/copilot",
    category: "ia",
    what: "Assistant de code intégré à l'éditeur.",
    when: "Pendant l'écriture du code : structures répétitives, imports, types TypeScript, expressions régulières.",
    how: "Je relis tout ce qu'il produit comme le code d'un collègue débutant, et je coupe les suggestions sur les parties critiques.",
    related: { href: "/blog/ai-productivity-web", label: "Ce qui marche vraiment avec l'IA" },
  },
  {
    name: "ChatGPT",
    url: "https://chatgpt.com/",
    category: "ia",
    what: "Assistant conversationnel d'OpenAI.",
    when: "Quand je bloque plus de dix minutes, ou pour passer d'un besoin métier à une requête SQL.",
    how: "Je donne le code, l'erreur et le contexte (ou le schéma de la base), jamais le symptôme seul ; je vérifie chaque réponse, car il invente parfois des fonctions.",
    related: { href: "/blog/ai-productivity-web", label: "Mon workflow avec l'IA" },
  },
  {
    name: "Claude",
    url: "https://claude.ai/",
    category: "ia",
    what: "Assistant d'Anthropic, utilisé aussi en ligne de commande avec Claude Code.",
    when: "Pour les tâches longues sur un dépôt : audits SEO et accessibilité, refactorisations, documentation.",
    how: "Travail sur une branche dédiée, build et validateurs officiels avant chaque fusion, que je fais moi-même après relecture.",
    related: { href: "/blog/ia-seo-automatisation-2026", label: "IA et SEO : ce qui s'automatise" },
  },

  // ── SEO & mesure ───────────────────────────────────────────────────────────
  {
    name: "Google Search Console",
    url: "https://search.google.com/search-console",
    category: "seo",
    what: "Suivi de l'indexation et des performances d'un site dans Google.",
    when: "À chaque mise en ligne, puis chaque mois pour suivre la tendance.",
    how: "Soumission du sitemap, demandes d'indexation des pages clés, contrôle des résultats enrichis et du rapport Core Web Vitals.",
    related: { href: "/blog/seo-technique-woocommerce", label: "SEO technique WooCommerce" },
  },
  {
    name: "Bing Webmaster Tools",
    url: "https://www.bing.com/webmasters",
    category: "seo",
    what: "L'équivalent de la Search Console pour Bing (qui alimente aussi Copilot, Yahoo et Ecosia).",
    when: "Une fois à la création du site, puis pour vérifier l'indexation.",
    how: "Import du site depuis la Search Console, puis IndexNow pour prévenir Bing à chaque publication.",
  },
  {
    name: "IndexNow",
    url: "https://www.indexnow.org/",
    category: "seo",
    what: "Protocole pour signaler une page publiée ou modifiée à Bing, Yandex, Seznam et Naver.",
    when: "Automatiquement, après chaque déploiement.",
    how: "Un workflow GitHub Actions déduit les pages modifiées du commit, les filtre par le sitemap et les envoie.",
  },
  {
    name: "PageSpeed Insights",
    url: "https://pagespeed.web.dev/",
    category: "seo",
    what: "Mesure de performance de Google : Lighthouse sur ses serveurs, plus les données de vrais visiteurs (CrUX).",
    when: "Avant et après chaque optimisation, et pour tout audit de performance.",
    how: "C'est ma référence : je regarde d'abord les données de terrain, celles que Google utilise pour le classement, puis le diagnostic du labo.",
    related: { href: "/blog/core-web-vitals-guide", label: "Core Web Vitals e-commerce" },
  },
  {
    name: "Lighthouse",
    url: "https://developer.chrome.com/docs/lighthouse",
    category: "seo",
    what: "Audit de performance, accessibilité, bonnes pratiques et SEO intégré à Chrome.",
    when: "Pendant le développement, pour comparer un avant et un après sur la même machine.",
    how: "En ligne de commande sur plusieurs pages, mobile et ordinateur, pour repérer les régressions avant la mise en ligne.",
  },
  {
    name: "WebPageTest",
    url: "https://www.webpagetest.org/",
    category: "seo",
    what: "Test de chargement depuis plusieurs régions, avec vidéo image par image.",
    when: "Quand il faut comprendre l'ordre de chargement d'une page lente.",
    how: "Je lis la cascade réseau et la bande d'images pour repérer ce qui retarde l'affichage.",
    related: { href: "/blog/core-web-vitals-guide", label: "Core Web Vitals e-commerce" },
  },
  {
    name: "Google Analytics 4",
    url: "https://marketingplatform.google.com/about/analytics/",
    category: "seo",
    what: "Mesure d'audience et de conversions.",
    when: "Sur les boutiques, pour suivre le trafic et l'effet d'une optimisation.",
    how: "Couplé à Google Tag Manager et au Consent Mode v2, pour ne mesurer qu'après consentement.",
  },
  {
    name: "Google Tag Manager",
    url: "https://tagmanager.google.com/",
    category: "seo",
    what: "Gestion des balises de mesure et de marketing.",
    when: "Dès qu'un site a plusieurs outils de mesure ou de publicité.",
    how: "Le bandeau cookies de Navi pousse les changements de consentement dans le dataLayer, et les balises suivent.",
    related: { href: "/blog/navi-hub-engagement-wordpress-prestashop", label: "Navi et le consentement cookies" },
  },
  {
    name: "Google Business Profile",
    url: "https://business.google.com/",
    category: "seo",
    what: "Fiche d'établissement sur Google et Google Maps.",
    when: "Pour la visibilité locale, avec une actualité environ toutes les deux semaines à un mois.",
    how: "Fiche reliée au site par les données structurées, actualités programmées, avis demandés aux personnes avec qui j'ai travaillé.",
  },

  // ── Qualité & accessibilité ────────────────────────────────────────────────
  {
    name: "W3C Nu HTML Checker",
    url: "https://validator.w3.org/nu/",
    category: "qualite",
    what: "Le validateur HTML officiel du W3C.",
    when: "Avant chaque fusion qui touche au HTML.",
    how: "Sur toutes les pages du sitemap, en local avec vnu.jar (même moteur) pour ne pas surcharger le service en ligne.",
  },
  {
    name: "W3C CSS Validator",
    url: "https://jigsaw.w3.org/css-validator/",
    category: "qualite",
    what: "Le validateur CSS officiel du W3C.",
    when: "Après une modification des styles.",
    how: "Sur le CSS compilé ; je trie les vraies erreurs des faux positifs liés au CSS moderne (comme @property).",
  },
  {
    name: "W3C Feed Validator",
    url: "https://validator.w3.org/feed/",
    category: "qualite",
    what: "Validation des flux RSS et Atom.",
    when: "Quand le flux du blog change.",
    how: "Une vérification du flux complet après chaque modification de son format.",
  },
  {
    name: "WAVE",
    url: "https://wave.webaim.org/",
    category: "qualite",
    what: "Évaluation d'accessibilité de WebAIM, affichée sur la page elle-même.",
    when: "En complément de Lighthouse, avant de livrer une page ou un composant.",
    how: "Je vérifie contrastes, structure des titres, textes alternatifs et libellés, puis je corrige selon WCAG 2.2 AA.",
  },
  {
    name: "Test des résultats enrichis",
    url: "https://search.google.com/test/rich-results",
    category: "qualite",
    what: "Outil de Google qui vérifie les données structurées (JSON-LD).",
    when: "Après l'ajout ou la modification d'un schéma : fil d'Ariane, FAQ, article, logiciel.",
    how: "Une URL par type de page, pour vérifier que Google lit bien chaque schéma.",
  },

  // ── WordPress & e-commerce ─────────────────────────────────────────────────
  {
    name: "WordPress",
    url: "https://wordpress.org/",
    category: "ecommerce",
    what: "Le CMS open source le plus utilisé du web.",
    when: "Pour les sites vitrines, les blogs et les boutiques WooCommerce.",
    how: "Je développe des extensions sur mesure plutôt que d'empiler des extensions génériques ; plusieurs sont publiées sur WordPress.org.",
    related: { href: "/saito", label: "Les extensions Saito" },
  },
  {
    name: "WooCommerce",
    url: "https://woocommerce.com/",
    category: "ecommerce",
    what: "L'extension e-commerce de WordPress.",
    when: "Pour les boutiques qui ont besoin de la souplesse de WordPress.",
    how: "Développement d'extensions (stories vidéo, mini-panier, prix au 100 ml) et optimisation des fiches produits pour le SEO.",
    related: { href: "/projects/woocommerce-stories", label: "WooCommerce Stories" },
  },
  {
    name: "PrestaShop",
    url: "https://prestashop.com/",
    category: "ecommerce",
    what: "Solution e-commerce open source.",
    when: "Pour les boutiques déjà sur PrestaShop, souvent sur des versions 1.7 ou 8.",
    how: "Modules sur mesure et optimisation de performance, jusqu'au cache de pages complet.",
    related: { href: "/projects/saito-cache", label: "Saito Cache" },
  },
  {
    name: "Advanced Custom Fields",
    url: "https://www.advancedcustomfields.com/",
    category: "ecommerce",
    what: "Champs personnalisés pour WordPress.",
    when: "Quand un contenu a une structure propre (fiche, équipe, caractéristiques).",
    how: "Pour structurer les contenus et les afficher dans le thème sans dupliquer de mise en page.",
  },
  {
    name: "Elementor",
    url: "https://elementor.com/",
    category: "ecommerce",
    what: "Constructeur de pages pour WordPress.",
    when: "Sur les sites existants qui l'utilisent.",
    how: "Je l'optimise surtout côté performance : scripts bloquants, extensions superflues, chargement différé.",
    related: { href: "/blog/core-web-vitals-guide", label: "Core Web Vitals e-commerce" },
  },

  // ── Hébergement & services ─────────────────────────────────────────────────
  {
    name: "Cloudflare",
    url: "https://www.cloudflare.com/",
    category: "infra",
    what: "Hébergement (Workers), DNS, protection et statistiques respectueuses de la vie privée.",
    when: "Pour ce portfolio et pour les projets qui ont besoin d'un CDN.",
    how: "Next.js déployé sur Workers via OpenNext à chaque push, Turnstile contre le spam du formulaire, Web Analytics sans cookie.",
    related: { href: "/projects/portfolio", label: "Ce portfolio" },
  },
  {
    name: "Resend",
    url: "https://resend.com/",
    category: "infra",
    what: "Service d'envoi d'e-mails transactionnels.",
    when: "Pour les formulaires de contact et les notifications.",
    how: "Un e-mail pour moi et une confirmation pour l'expéditeur, avec un numéro de référence.",
  },
  {
    name: "OVHcloud",
    url: "https://www.ovhcloud.com/",
    category: "infra",
    what: "Registraire de noms de domaine et messagerie.",
    when: "Pour réserver les domaines et la messagerie professionnelle.",
    how: "Domaine et boîte mail gérés chez OVHcloud, DNS délégués à Cloudflare, avec SPF, DKIM et DMARC.",
  },

  // ── Organisation & design ──────────────────────────────────────────────────
  {
    name: "Google Sheets & Apps Script",
    url: "https://workspace.google.com/products/sheets/",
    category: "orga",
    what: "Tableur partagé, programmable avec Apps Script.",
    when: "Quand une équipe non technique doit pouvoir modifier les données d'un outil.",
    how: "Source de données en lecture pour les outils internes, écriture par un script Apps Script protégé par une clé.",
    related: { href: "/projects/fiche-produit-dotations", label: "Fiche Produit Dotations" },
  },
  {
    name: "Notion",
    url: "https://www.notion.com/",
    category: "orga",
    what: "Espace de notes, de documentation et de suivi.",
    when: "Pour cadrer un projet et rédiger les spécifications.",
    how: "Specs, comptes rendus et suivi des tâches, partagés avec l'équipe.",
  },
  {
    name: "Figma",
    url: "https://www.figma.com/",
    category: "orga",
    what: "Outil de design d'interface collaboratif.",
    when: "Avant le développement, pour valider une interface.",
    how: "Wireframes et maquettes partagés pour se mettre d'accord avant d'écrire le code.",
  },
  {
    name: "Canva",
    url: "https://www.canva.com/",
    category: "orga",
    what: "Création de visuels.",
    when: "Pour les visuels de communication et les supports de formation.",
    how: "Visuels rapides et cohérents, sans passer par un logiciel de PAO.",
  },
];
