// Extension Chrome « Fiche Produit Dotations » (outil interne Beautysuccess / Groupe Novi).
// Pour publier une nouvelle version : mettre à jour version, releasedAt et, si besoin, downloadUrl.

export const DOTATIONS_EXTENSION = {
  name: "Fiche Produit Dotations",
  version: "2.4.2",
  releasedAt: "2026-12-07",
  /**
   * Lien de téléchargement du zip (Google Drive, accessible à toute personne ayant le lien). Le zip contient le catalogue interne : il n'est volontairement
   * PAS servi depuis ce dépôt public. Laisser `null` affiche un bouton « Demander l'extension » (e-mail).
   */
  downloadUrl: "https://drive.google.com/uc?export=download&id=1oxAt2-zCZHtPP6JMcdDTHMF5yRtgpzwC" as string | null,
  /** Lien Chrome Web Store (non répertorié ou privé au domaine), quand il existera : installation en un clic. */
  webStoreUrl: null as string | null,
  contactEmail: "lucas.troteseil@groupe-novi.com",
} as const;

export const DOTATIONS_FEATURES = [
  {
    id: "fiche",
    title: "Fiche parfum au clic",
    text: "Un clic sur un produit de l'outil ouvre sa fiche : marque, concentration, genre, famille olfactive, notes de tête, de cœur et de fond, saisons et occasions, avec un raccourci vers Google Images.",
  },
  {
    id: "recherche",
    title: "Recherche instantanée",
    text: "Barre en haut à droite de l'outil, touche « / » : nom, marque (YSL, CK, JPG…), code, note, saison ou occasion, par exemple « vanille soirée femme ». Les produits en rupture de stock ne sont pas proposés.",
  },
  {
    id: "esprit",
    title: "Dans le même esprit",
    text: "Des suggestions de parfums de la même famille et du même genre, cliquables, pour proposer une alternative en un instant.",
  },
  {
    id: "stock",
    title: "Disponibilité",
    text: "La recherche masque les produits en rupture de stock, et la fiche indique simplement « En stock » quand le produit est disponible.",
  },
  {
    id: "donnees",
    title: "Base toujours à jour",
    text: "La base des produits et du stock est mise à jour dès réception de l'email d'Angélique. L'extension la recharge toute seule ; le lien « Actualiser » force le rechargement.",
  },
] as const;

export interface GuideImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

const IMG = "/images/fiche-produit-dotations";

export const DOTATIONS_INSTALL_STEPS: { title: string; text: string; code?: string; image?: GuideImage }[] = [
  {
    title: "Téléchargez et décompressez le fichier",
    text: "Cliquez sur « Télécharger », puis faites un clic droit sur le fichier .zip › « Extraire tout » (sur Mac, un double-clic suffit). Rangez le dossier obtenu dans un endroit où il ne bougera plus, par exemple Documents › Extensions. Ne le supprimez pas après l'installation : Chrome en a besoin.",
  },
  {
    title: "Ouvrez la page des extensions de Chrome",
    text: "Copiez cette adresse dans la barre d'adresse et appuyez sur Entrée. Sur Microsoft Edge, remplacez chrome par edge.",
    code: "chrome://extensions",
  },
  {
    title: "Activez le « Mode développeur »",
    text: "Cliquez sur l'interrupteur « Mode développeur » en haut à droite de la page (en bas à gauche sur Edge). Ce mode sert seulement à installer une extension qui ne vient pas du Chrome Web Store ; il ne change rien d'autre.",
    image: { src: `${IMG}/etape-mode-developpeur.webp`, alt: "Page chrome://extensions : l'interrupteur « Mode développeur » en haut à droite est entouré.", width: 1400, height: 445 },
  },
  {
    title: "Chargez le dossier",
    text: "Cliquez sur « Charger l'extension non empaquetée » et choisissez le dossier décompressé, celui qui contient le fichier manifest.json (et pas le .zip). La carte « Fiche Produit Dotations » apparaît alors dans la liste.",
    image: { src: `${IMG}/etape-charger.webp`, alt: "Le bouton « Charger l'extension non empaquetée » apparu après l'activation du mode développeur est entouré.", width: 1400, height: 445 },
  },
  {
    title: "Épinglez l'icône",
    text: "Cliquez sur la pièce de puzzle à droite de la barre d'adresse, puis sur l'épingle à côté de « Fiche Produit Dotations ». L'icône en forme de cœur vert reste ainsi visible. Sur la page des extensions, la carte doit afficher la version et un interrupteur bleu (activée).",
    image: { src: `${IMG}/etape-extension-installee.webp`, alt: "La carte de l'extension Fiche Produit Dotations version 2.4.2, activée, dans la liste des extensions.", width: 1400, height: 611 },
  },
  {
    title: "Ouvrez l'outil de dotations",
    text: "Rechargez la page de l'outil de dotations si elle était déjà ouverte. La fiche s'ouvre au clic sur un produit, et la barre de recherche apparaît quand le sélecteur d'un collaborateur est ouvert.",
  },
];

export const DOTATIONS_FAQ = [
  {
    q: "Chrome affiche « Désactivez les extensions en mode développeur » au démarrage",
    a: "C'est un message normal pour toute extension installée hors du Chrome Web Store. Cliquez sur la croix pour le fermer, sans désactiver l'extension.",
  },
  {
    q: "Comment installer une nouvelle version ?",
    a: "Téléchargez le nouveau zip, remplacez le contenu de votre dossier par celui du zip, puis cliquez sur la flèche circulaire ↻ sur la carte de l'extension dans chrome://extensions. Vos réglages sont conservés.",
  },
  {
    q: "La fiche n'apparaît pas ou les données sont vides",
    a: "Rechargez la page de l'outil. Vérifiez que vous êtes connecté dans Chrome au compte Google (Groupe Novi ou Beautysuccess) qui a accès au catalogue, puis cliquez sur « Actualiser » dans la fenêtre de l'extension. Sans connexion, l'extension utilise les dernières données enregistrées.",
  },
  {
    q: "« Impossible de charger le fichier manifeste »",
    a: "Vous avez sélectionné le .zip ou un dossier trop haut. Choisissez le dossier qui contient directement le fichier manifest.json.",
  },
  {
    q: "Ça marche sur Edge, Brave ou Arc ?",
    a: "Oui, sur tous les navigateurs basés sur Chromium, avec la même procédure. Firefox et Safari ne sont pas pris en charge.",
  },
] as const;

/** Guide visuel de l'utilisation au quotidien */
export const DOTATIONS_USAGE: { title: string; text: string; image: GuideImage }[] = [
  {
    title: "La fenêtre de l'extension",
    text: "Un clic sur l'icône ouvre le mode d'emploi et le contact. La base est mise à jour dès réception de l'email d'Angélique ; « Actualiser » la recharge.",
    image: { src: `${IMG}/popup.webp`, alt: "Fenêtre de l'extension : mode d'emploi, contact et mention « Base mise à jour dès réception de l'email d'Angélique ».", width: 840, height: 1010 },
  },
  {
    title: "La recherche dans l'outil",
    text: "Sélecteur d'un collaborateur ouvert, tapez « / » puis quelques mots : nom, marque, note ou occasion. Chaque résultat affiche la marque, le nom, le parfum, sa famille et le stock ; les produits en rupture sont masqués. Entrée ouvre le premier.",
    image: { src: `${IMG}/recherche.webp`, alt: "Barre de recherche en haut à droite de l'outil avec la requête « armani » et la liste des produits avec marque, parfum, famille olfactive et stock.", width: 1140, height: 1040 },
  },
  {
    title: "La fiche parfum",
    text: "Concentration, genre et disponibilité, notes de tête, de cœur et de fond, saisons, occasions et parfums proches. « Choisir ce parfum » valide directement le choix dans le portail et ferme la fenêtre de sélection.",
    image: { src: `${IMG}/fiche.webp`, alt: "Fiche parfum Boss Bottled Night : eau de toilette, homme, en stock, notes olfactives, saisons, occasions et suggestions.", width: 960, height: 1190 },
  },
];
