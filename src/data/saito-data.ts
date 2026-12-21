import type { ProjectImage } from "@/types/portfolio.types";

/**
 * Gamme Saito : extensions WordPress (et module PrestaShop) de Lucas.
 * Une entrée = une page /saito/[slug] ; la documentation détaillée est dans content/docs/saito/[slug].md.
 * Versions : celles publiées (WordPress.org, sinon « Stable tag » du readme.txt du dépôt). À mettre à jour à chaque release.
 */

export type SaitoPlatform = "WordPress" | "PrestaShop";
export type WooCommerceNeed = "requis" | "optionnel" | "non";

export type SaitoGroup = "engagement" | "catalogue" | "contenu" | "performance";

export const SAITO_GROUPS: { value: SaitoGroup; label: string; description: string }[] = [
  { value: "engagement", label: "Engagement & conversion",   description: "Retenir le visiteur et l'aider à commander" },
  { value: "catalogue",  label: "Fiches produit",            description: "Mieux présenter et expliquer les produits" },
  { value: "contenu",    label: "Contenu, SEO & conformité", description: "Être trouvé localement et rester transparent" },
  { value: "performance", label: "Performance",              description: "Des pages servies plus vite" },
];

/** Licence par défaut des extensions WordPress */
export const GPL2 = { label: "GPL v2 ou plus", url: "https://www.gnu.org/licenses/gpl-2.0.html" };

export interface SaitoPlugin {
  slug: string;
  name: string;
  /** Une phrase, affichée sur les cartes et en sous-titre */
  tagline: string;
  /** Deux ou trois phrases pour l'en-tête et la meta description */
  description: string;
  group: SaitoGroup;
  platforms: SaitoPlatform[];
  version: string;
  woocommerce: WooCommerceNeed;
  requirements: string[];
  /** Publiée sur le répertoire officiel WordPress.org */
  wordpressOrg?: string;
  githubUrl: string;
  /** Zip au nom fixe de la dernière release (module seul, sans WordPress.org) */
  downloadUrl?: string;
  /** Licence, si différente de la GPL v2 */
  license?: { label: string; url: string };
  /** Module PrestaShop équivalent (même esprit, implémentation dédiée) */
  prestashop?: {
    githubUrl: string;
    requirements: string[];
    /** Version du module, quand elle diffère de celle de l'extension WordPress */
    version?: string;
    /** Zip au nom fixe de la dernière release (lien stable d'une version à l'autre) */
    downloadUrl?: string;
  };
  /** Essai dans WordPress Playground : extensions installées depuis WordPress.org, page ouverte au lancement */
  playground?: { plugins: string[]; url: string };
  features: { title: string; text: string }[];
  /** Shortcodes et blocs, affichés en tableau */
  shortcodes?: { code: string; effect: string }[];
  screenshots: ProjectImage[];
  /** Articles de blog liés (slugs de content/blog) */
  articles?: string[];
  /** Étude de cas liée dans /projects */
  projectId?: string;
}

/** Module PrestaShop seul (pas de version WordPress) */
export const isPrestaShopOnly = (p: SaitoPlugin) => p.platforms.length === 1 && p.platforms[0] === "PrestaShop";

const img = (slug: string, file: string, width: number, height: number, alt: string, caption?: string): ProjectImage => ({
  src: `/images/saito/${slug}/${file}.webp`,
  alt,
  width,
  height,
  caption,
});

export const saitoPlugins: SaitoPlugin[] = [
  {
    slug: "saito-navi",
    name: "Saito Navi",
    tagline: "Un seul bouton flottant pour les cookies, l'accessibilité, le panier sticky et les stories vidéo produit.",
    description:
      "Navi regroupe dans un même bouton flottant les modules d'engagement d'une boutique : consentement cookies (Google Consent Mode V2), panneau d'accessibilité, ajout au panier qui suit le visiteur et bulles vidéo façon Stories sur les fiches produit. Disponible pour WooCommerce et PrestaShop.",
    group: "engagement",
    platforms: ["WordPress", "PrestaShop"],
    version: "0.9.1",
    woocommerce: "requis",
    requirements: ["WordPress 6.0 ou plus", "PHP 7.4 ou plus", "WooCommerce"],
    wordpressOrg: "https://wordpress.org/plugins/saito-navi/",
    githubUrl: "https://github.com/Lucas-tsl/saito-navi",
    prestashop: {
      githubUrl: "https://github.com/Lucas-tsl/saito-navi-prestashop",
      requirements: ["PrestaShop 1.7 à 8.x"],
      version: "1.8.2",
      downloadUrl: "https://github.com/Lucas-tsl/saito-navi-prestashop/releases/latest/download/navi.zip",
    },
    playground: { plugins: ["woocommerce", "saito-navi"], url: "/" },
    articles: ["navi-hub-engagement-wordpress-prestashop"],
    features: [
      { title: "Consentement cookies", text: "Bannière RGPD et modale de préférences, compatibles Google Consent Mode V2, avec la marche à suivre pour Google Tag Manager." },
      { title: "Accessibilité", text: "Taille du texte, contraste, curseur agrandi, soulignage des liens et choix de la langue (WPML ou GTranslate)." },
      { title: "Panier sticky", text: "Le bouton « Ajouter au panier » reste accessible au défilement, y compris pour les produits à variations avec sélecteur de teinte." },
      { title: "Stories vidéo produit", text: "Jusqu'à 4 bulles vidéo par produit (YouTube ou MP4), panneau sur ordinateur et plein écran sur mobile." },
      { title: "Réglages centralisés", text: "Une page, un onglet par module : activation, visibilité par appareil, couleurs, arrondis et position du bouton." },
      { title: "Architecture modulaire", text: "Chaque module s'enregistre auprès d'un registre et dialogue avec le bouton par un événement générique : en ajouter un ne touche pas aux autres." },
    ],
    shortcodes: [
      { code: "[navi_stories]", effect: "Affiche les stories du produit courant à l'endroit choisi" },
      { code: "[navi_stories id=\"123\"]", effect: "Affiche les stories d'un produit précis" },
      { code: "Bloc « Navi Stories »", effect: "Équivalent du shortcode dans l'éditeur de blocs" },
    ],
    screenshots: [
      img("saito-navi", "screenshot-11", 1400, 684, "Bulle vidéo Story ouverte sur une fiche produit, dans un panneau en forme de téléphone", "Stories vidéo sur la fiche produit"),
      img("saito-navi", "screenshot-9", 1400, 690, "Panneau d'accessibilité avec taille du texte, contraste, curseur et soulignage des liens", "Panneau d'accessibilité"),
      img("saito-navi", "screenshot-10", 1400, 684, "Modale de préférences cookies côté visiteur", "Préférences cookies (Google Consent Mode V2)"),
      img("saito-navi", "screenshot-8", 1400, 687, "Panier sticky sur un produit à variations avec sélecteur de teinte", "Panier sticky sur un produit variable"),
    ],
    projectId: "navi",
  },
  {
    slug: "saito-mini-cart",
    name: "Saito Mini Cart",
    tagline: "Un mini-panier WooCommerce qui donne envie d'ajouter un produit de plus.",
    description:
      "Saito Mini Cart améliore le tiroir du panier : barre de progression vers la livraison gratuite, carrousel de produits recommandés et boutons « Voir le panier » / « Commander » personnalisables. Compatible thèmes en blocs et thèmes classiques.",
    group: "engagement",
    platforms: ["WordPress"],
    version: "1.0.0",
    woocommerce: "requis",
    requirements: ["WordPress 6.0 ou plus", "PHP 7.4 ou plus", "WooCommerce"],
    githubUrl: "https://github.com/Lucas-tsl/saito-mini-cart",
    features: [
      { title: "Barre de livraison gratuite", text: "« Plus que 12,50 € pour profiter de la livraison gratuite » dans le mini-panier et sur la page panier, seuil lu dans WooCommerce ou saisi à la main." },
      { title: "Produits recommandés", text: "Carrousel en bas du mini-panier : ventes croisées, produits suggérés, sélection manuelle ou meilleures ventes, ajout en un clic." },
      { title: "Boutons personnalisés", text: "Texte et adresse des boutons « Voir le panier » et « Commander »." },
      { title: "Blocs et classique", text: "Fonctionne avec le bloc Mini-Cart des thèmes en blocs comme avec le widget panier des thèmes classiques." },
    ],
    shortcodes: [{ code: "[saito_mini_cart_progress]", effect: "Barre de progression vers la livraison gratuite, où vous voulez" }],
    screenshots: [],
  },
  {
    slug: "saito-calendar-event",
    name: "Saito Calendar Event",
    tagline: "Des calendriers à cases qui s'ouvrent au jour J : calendrier de l'Avent, compte à rebours, opération « 12 jours ».",
    description:
      "Chaque case révèle, le jour venu uniquement, un texte, une image, un produit et, avec WooCommerce, un code promo à copier ou à appliquer au panier en un clic. Sept habillages, éditeur visuel et vérification des dates côté serveur.",
    group: "engagement",
    platforms: ["WordPress"],
    version: "1.1.0",
    woocommerce: "optionnel",
    requirements: ["WordPress 6.0 ou plus", "PHP 7.4 ou plus", "WooCommerce (optionnel, pour les codes promo)"],
    wordpressOrg: "https://wordpress.org/plugins/saito-calendar-event/",
    githubUrl: "https://github.com/Lucas-tsl/saito-calendar-event",
    playground: { plugins: ["woocommerce", "saito-calendar-event"], url: "/wp-admin/" },
    features: [
      { title: "Ouverture au jour exact", text: "Le contenu et le code d'une case ne sont jamais envoyés au navigateur avant sa date : impossible de tricher en lisant le code de la page." },
      { title: "Expérience visiteur", text: "Porte qui s'ouvre, confettis, modale avec « Copier » et « Ajouter la réduction à mon panier », barre de progression et navigation clavier." },
      { title: "Sept habillages", text: "Noël, Neutre, Éditorial, Étincelles et trois variantes florales, avec couleurs, arrondis et aperçu en direct." },
      { title: "Éditeur complet", text: "Une modale par case, glisser-déposer, vérification des codes promo WooCommerce, programmation, import/export JSON et duplication." },
    ],
    shortcodes: [
      { code: "[saito_calendar_event id=\"123\"]", effect: "Affiche le calendrier n° 123" },
      { code: "Bloc « Calendrier à cases »", effect: "Équivalent dans l'éditeur de blocs" },
    ],
    screenshots: [
      img("saito-calendar-event", "screenshot-1", 1060, 880, "Habillage Étincelles : mosaïque de portes avec la 24 au centre et les cases déjà ouvertes", "Habillage « Étincelles »"),
      img("saito-calendar-event", "screenshot-2", 1060, 880, "Habillage Floral duo mêlant portes bleu et argent et portes blanc et or", "Habillage « Floral duo »"),
      img("saito-calendar-event", "screenshot-3", 400, 1180, "Habillage Floral blanc et or affiché sur un téléphone", "Sur mobile"),
    ],
  },
  {
    slug: "saito-swatches",
    name: "Saito Swatches",
    tagline: "Des vignettes cliquables à la place des listes déroulantes des produits variables, avec le prix à l'unité.",
    description:
      "Saito Swatches remplace les menus déroulants des variations WooCommerce par des vignettes image, couleur, icône ou bouton, sur la fiche produit et les pages boutique. Prix au 100 ml, badges de rupture et combinaisons indisponibles grisées.",
    group: "catalogue",
    platforms: ["WordPress"],
    version: "1.4.0",
    woocommerce: "requis",
    requirements: ["WordPress 6.0 ou plus", "PHP 7.4 ou plus", "WooCommerce"],
    githubUrl: "https://github.com/Lucas-tsl/saito-swatches",
    features: [
      { title: "Vignettes au choix", text: "Image, couleur, icône, bouton ou image de la variation, réglables pour toute la boutique ou produit par produit." },
      { title: "Fiche produit et boutique", text: "Sur la fiche produit comme dans les listes de produits, en thème classique ou en blocs, sans surcharger de template." },
      { title: "Prix à l'unité", text: "« 115,00 € / 100 ml » pour les variations et les produits simples." },
      { title: "Ruptures claires", text: "Badges « Bientôt disponible » ou « Épuisé », combinaisons indisponibles grisées ou masquées." },
      { title: "Accessible au clavier", text: "Les vignettes se parcourent et se sélectionnent au clavier." },
      { title: "Relié à Navi", text: "Les images et couleurs sont reprises dans le panier sticky de Saito Navi." },
    ],
    screenshots: [],
  },
  {
    slug: "saito-faq",
    name: "Saito FAQ",
    tagline: "Des FAQ sur les articles, pages, produits et catégories de produits, avec données structurées FAQPage.",
    description:
      "Saito FAQ ajoute des questions/réponses partout, y compris sur les catégories de produits WooCommerce, ce que les autres extensions ne font pas. Regroupement par thème en onglets et schéma FAQPage (JSON-LD) généré uniquement là où la FAQ est visible.",
    group: "catalogue",
    platforms: ["WordPress"],
    version: "0.3.0",
    woocommerce: "optionnel",
    requirements: ["WordPress 6.0 ou plus", "PHP 7.4 ou plus", "WooCommerce (optionnel, pour les produits et catégories)"],
    wordpressOrg: "https://wordpress.org/plugins/saito-faq/",
    githubUrl: "https://github.com/Lucas-tsl/saito-faq",
    playground: { plugins: ["woocommerce", "saito-faq"], url: "/wp-admin/" },
    articles: ["seo-technique-woocommerce"],
    features: [
      { title: "Partout, catégories comprises", text: "Articles, pages, produits et catégories de produits ; d'autres contenus s'ajoutent par filtre." },
      { title: "Thèmes en onglets", text: "Donnez le même thème à plusieurs questions : elles se regroupent sous un onglet. Un seul thème : simple accordéon." },
      { title: "Schéma FAQPage", text: "JSON-LD généré côté serveur, uniquement là où la FAQ est réellement affichée, comme le recommande Google." },
      { title: "Page FAQ centrale", text: "Un shortcode rassemble toutes les FAQ du site sur une page « Questions fréquentes »." },
      { title: "Accessible", text: "Onglets navigables aux flèches, Début et Fin, selon le modèle ARIA Tabs." },
    ],
    shortcodes: [
      { code: "[saito_faq]", effect: "FAQ du contenu affiché (article, page, produit ou catégorie)" },
      { code: "[saito_faq_all]", effect: "Toutes les FAQ du site, groupées par titre" },
    ],
    screenshots: [
      img("saito-faq", "screenshot-2", 694, 275, "Accordéon de FAQ affiché sur le site", "FAQ côté visiteur"),
      img("saito-faq", "screenshot-1", 1064, 1583, "Encart FAQ sur la fiche d'édition d'un produit, avec le champ Thème", "Saisie des questions sur un produit"),
    ],
    projectId: "navi-faq",
  },
  {
    slug: "saito-store-locator",
    name: "Saito Store Locator",
    tagline: "La carte de vos points de vente, avec une fiche indexable par magasin et la synchronisation Google Sheets.",
    description:
      "Recherche par ville, code postal, nom ou « Autour de moi », carte OpenStreetMap avec liste superposée, fiches magasin avec horaires et état ouvert/fermé, référencement local (schema.org/Store) et import CSV ou Google Sheets.",
    group: "contenu",
    platforms: ["WordPress"],
    version: "1.0.0",
    woocommerce: "non",
    requirements: ["WordPress 6.0 ou plus", "PHP 7.4 ou plus"],
    githubUrl: "https://github.com/Lucas-tsl/saito-store-locator",
    features: [
      { title: "Recherche simple", text: "Ville ou code postal (communes françaises intégrées), nom de magasin ou « Autour de moi », sans demander la position au chargement." },
      { title: "Carte et liste liées", text: "Marqueurs regroupés, survol liste ↔ carte, « Rechercher dans cette zone » ; bascule Carte / Liste sur mobile." },
      { title: "Fiches magasin", text: "Distance, ouvert ou fermé selon le fuseau du site, horaires, services et itinéraire Google Maps, Apple Plans ou Waze." },
      { title: "Référencement local", text: "Une URL par magasin avec titre, description, canonique et données schema.org/Store, ajoutée au plan du site." },
      { title: "Import sans douleur", text: "CSV avec rapport avant mise en ligne, synchronisation Google Sheets quotidienne, géocodage IGN, 10 sauvegardes restaurables." },
      { title: "Sobre et accessible", text: "Thèmes clair et sombre en noir, blanc et gris, recherche au clavier et animations réduites si besoin." },
    ],
    shortcodes: [
      { code: "[saito_store_locator]", effect: "Recherche, carte et liste des magasins les plus proches" },
      { code: "[saito_store_locator results=\"6\"]", effect: "Nombre de résultats affichés" },
      { code: "[saito_store_locator theme=\"dark\"]", effect: "Thème sombre sur cette page" },
      { code: "[saito_store_locator width=\"full\"]", effect: "Toute la largeur de la page (« content » : largeur du texte)" },
      { code: "[saito_store_locator_list]", effect: "Liste HTML complète des magasins, par pays puis par ville" },
    ],
    screenshots: [
      img("saito-store-locator", "screenshot-1", 1400, 952, "Localisateur sur ordinateur : recherche, carte avec marqueurs regroupés et liste des magasins proches", "Recherche et carte"),
      img("saito-store-locator", "screenshot-2", 1400, 875, "Fiche magasin avec adresse, horaires, état ouvert ou fermé et menu d'itinéraire", "Fiche magasin indexable"),
      img("saito-store-locator", "screenshot-3", 780, 1688, "Vue mobile avec la bascule Carte / Liste", "Sur mobile"),
      img("saito-store-locator", "screenshot-4", 1400, 984, "Rapport d'import affiché avant la mise en ligne de la nouvelle liste", "Rapport d'import CSV"),
    ],
  },
  {
    slug: "saito-ai-disclosure",
    name: "Saito AI Disclosure",
    tagline: "Signalez les textes et images générés ou modifiés par IA, avec les icônes officielles de l'Union européenne.",
    description:
      "Saito AI Disclosure affiche une mention « Contenu généré par IA », « Rédigé avec l'aide de l'IA » ou « Image modifiée par IA » sur les contenus et les images concernés, en texte, en icône officielle de l'UE ou les deux. Disponible pour WordPress et PrestaShop.",
    group: "contenu",
    platforms: ["WordPress", "PrestaShop"],
    version: "0.2.0",
    woocommerce: "optionnel",
    requirements: ["WordPress 6.4 ou plus", "PHP 7.4 ou plus"],
    githubUrl: "https://github.com/Lucas-tsl/saito-ai-disclosure",
    prestashop: {
      githubUrl: "https://github.com/Lucas-tsl/saito-ai-disclosure-prestashop",
      requirements: ["PrestaShop 1.7.6 à 8.x", "PHP 7.1 à 8.3 (PrestaShop)"],
      version: "0.2.2",
      downloadUrl: "https://github.com/Lucas-tsl/saito-ai-disclosure-prestashop/releases/latest/download/saitoaidisclosure.zip",
    },
    articles: ["mention-ia-article-50-ai-act-saito-ai-disclosure", "ia-seo-automatisation-2026"],
    features: [
      { title: "Texte, icône ou les deux", text: "Icônes officielles de la Commission européenne (« AI », « AI GENERATED », « AI MODIFIED ») ou image de votre médiathèque, à la taille et aux couleurs de votre choix." },
      { title: "Par contenu", text: "Mention choisie sur chaque article, page ou produit, affichée sous ou au-dessus du contenu, ou seulement là où vous placez le shortcode." },
      { title: "Par image", text: "Champ « Mention IA » dans la médiathèque et étiquette posée sur l'image, galerie produit comprise." },
      { title: "Détection à l'import", text: "Une image qui porte des métadonnées IA (IPTC, Content Credentials / C2PA) reçoit automatiquement la bonne mention." },
      { title: "Lisible par les machines", text: "Type de source schema.org (digitalSourceType) publié en JSON-LD pour les moteurs de recherche et les outils d'IA." },
      { title: "Registre IA", text: "Liste de tous les contenus et images signalés, avec date et origine du signalement, filtres et export CSV." },
      { title: "Multilingue", text: "Mentions traduisibles avec WPML (String Translation) sur WordPress, texte saisi par langue de la boutique sur PrestaShop." },
    ],
    shortcodes: [
      { code: "[saito_ai_disclosure]", effect: "WordPress : affiche la mention (attributs id=\"123\" et mention=\"ai_generated\")" },
      { code: "{widget name='saitoaidisclosure'}", effect: "PrestaShop : affiche la mention (paramètres entity, id et mention)" },
    ],
    screenshots: [
      img("saito-ai-disclosure", "article", 1100, 1367, "Article WordPress avec une étiquette « AI GENERATED — Image générée par IA » posée sur l'image et la mention « Texte rédigé avec l'aide de l'intelligence artificielle, relu par notre équipe » sous le texte", "Étiquette sur l'image et mention sous le texte"),
      img("saito-ai-disclosure", "mention-reglages", 1600, 807, "Réglage d'une mention : nom, texte affiché aux visiteurs, mode icône et texte, icône UE « AI GENERATED », type de source pour les machines et aperçu", "Réglage d'une mention, avec aperçu"),
      img("saito-ai-disclosure", "registre", 1600, 533, "Registre IA : compteurs par mention, filtres, export CSV et liste des contenus signalés avec la mention, le type de source, l'origine et la date", "Le registre IA et son export CSV"),
      img("saito-ai-disclosure", "icones-ue", 1600, 640, "Les trois icônes officielles de l'UE : icône de base « AI », « AI GENERATED » et « AI MODIFIED »", "Les icônes officielles de l'UE"),
    ],
  },
  {
    slug: "saito-cache",
    name: "Saito Cache",
    tagline: "Cache de pages complet et gratuit pour PrestaShop : des pages servies en 0,1 s au lieu de 1 à 2 s.",
    description:
      "Saito Cache enregistre en HTML les pages catalogue de PrestaShop (accueil, catégories, fiches produit, pages CMS) et les resert directement aux visiteurs non connectés au panier vide : PrestaShop ne recalcule rien. En production, les pages répondent 10 à 20 fois plus vite. Anciennement Physio Cache.",
    group: "performance",
    platforms: ["PrestaShop"],
    version: "2.1.2",
    woocommerce: "non",
    requirements: ["PrestaShop 1.7.1 à 8.x", "PHP 7.1 à 8.1"],
    githubUrl: "https://github.com/Lucas-tsl/saito-cache-prestashop",
    downloadUrl: "https://github.com/Lucas-tsl/saito-cache-prestashop/releases/latest/download/saitocache.zip",
    license: { label: "MIT", url: "https://opensource.org/licenses/MIT" },
    articles: ["physio-cache-prestashop-temps-de-reponse", "core-web-vitals-guide"],
    projectId: "saito-cache",
    features: [
      { title: "Cache de pages complet", text: "Accueil, catégories, fiches produit et pages CMS servies depuis un fichier HTML aux visiteurs non connectés au panier vide." },
      { title: "Sans risque pour les contenus personnels", text: "Jamais de cache pour un client connecté, un panier non vide, les requêtes AJAX, les filtres et la recherche, les messages, la maintenance ou le debug." },
      { title: "Mode Test", text: "Un cookie secret limite le cache à un seul navigateur, le temps de tout vérifier avant de l'activer pour tous." },
      { title: "En-tête de contrôle", text: "X-Saito-Cache indique HIT, MISS ou, en mode Test, BYPASS avec la raison (panier non vide, paramètre d'URL…)." },
      { title: "Vidage automatique", text: "À chaque changement de produit, prix, catégorie, page CMS, contenu Creative Elements ou article de blog, rupture de stock comprise, avec une durée de vie maximale réglable." },
      { title: "Reprise de Physio Cache", text: "À l'installation, le mode, la durée de vie, les pages concernées et le secret du mode Test sont repris, et Physio Cache passe en mode Désactivé." },
    ],
    screenshots: [
      img("saito-cache", "schema", 1600, 900, "Schéma : la requête passe par actionDispatcherBefore ; si la page est en cache elle est renvoyée (HIT), sinon PrestaShop la calcule puis actionOutputHTMLBefore l'enregistre si elle est éligible (MISS)", "Le fonctionnement : deux hooks natifs de PrestaShop"),
    ],
  },
  {
    slug: "saito-topbar",
    name: "Saito Top Bar",
    tagline: "Une barre défilante en haut de la boutique : la note des avis clients alterne avec vos messages promo.",
    description:
      "Saito Top Bar remplace la top bar du thème PrestaShop par une seule barre défilante, où la note des avis clients (étoiles, note et phrase de réassurance) alterne avec jusqu'à quatre messages promotionnels. Accessible, sans dépendance JavaScript et sans décalage de mise en page. Anciennement pmtopbar.",
    group: "engagement",
    platforms: ["PrestaShop"],
    version: "2.1.0",
    woocommerce: "non",
    requirements: ["PrestaShop 1.7.6 à 8.x", "PHP 7.4 à 8.3", "Thème appelant le hook displayBanner"],
    githubUrl: "https://github.com/Lucas-tsl/saito-topbar-prestashop",
    downloadUrl: "https://github.com/Lucas-tsl/saito-topbar-prestashop/releases/latest/download/saitotopbar.zip",
    license: { label: "AFL 3.0", url: "https://opensource.org/licenses/AFL-3.0" },
    features: [
      { title: "Avis et promos dans une barre", text: "Étoiles remplies au dixième près, note « 4,8/5 », phrase de réassurance et lien vers les avis, en alternance avec jusqu'à 4 messages promo en HTML." },
      { title: "Navigation au choix", text: "Chevrons, balayage au doigt sur mobile et défilement automatique réglable, en pause au survol et au focus clavier." },
      { title: "Accessible", text: "Carrousel déclaré et numéroté, vrais boutons utilisables au clavier, diapositives cachées retirées de la lecture, prefers-reduced-motion respecté (WCAG 2.2.2)." },
      { title: "Sans décalage de page", text: "Une seule ligne, non fixée en haut de l'écran ; hauteur constante d'un message à l'autre, donc aucun CLS. Environ 4 Ko de CSS et 3 Ko de JS, sans jQuery." },
      { title: "SEO et moteurs génératifs", text: "Tout le texte est rendu côté serveur ; pas de titre dans la barre, et volontairement pas de balisage AggregateRating sur une note saisie à la main." },
      { title: "Reprise des réglages", text: "Le message et la couleur du module infobanner, ainsi que les réglages de l'ancien pmtopbar, sont repris à l'installation." },
    ],
    screenshots: [
      img("saito-topbar", "ordinateur", 1008, 352, "Barre en haut de la boutique Physiomins sur ordinateur : la note 4,8/5 avec cinq étoiles, puis un message promo", "Sur ordinateur, chez Physiomins : avis puis message promo"),
      img("saito-topbar", "mobile", 828, 492, "Barre sur mobile : texte court des avis, puis message promo sur deux lignes", "Sur mobile : texte court des avis, puis message promo"),
    ],
  },
];

export function getSaitoPlugin(slug: string) {
  return saitoPlugins.find((p) => p.slug === slug);
}

/** Lien WordPress Playground : WordPress complet dans le navigateur, extensions installées depuis WordPress.org */
export function playgroundUrl(p: SaitoPlugin): string | null {
  if (!p.playground) return null;
  const params = p.playground.plugins.map((slug) => `plugin=${encodeURIComponent(slug)}`);
  params.push(`url=${encodeURIComponent(p.playground.url)}`);
  return `https://playground.wordpress.net/?${params.join("&")}`;
}
