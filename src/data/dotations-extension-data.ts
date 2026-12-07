// Extension Chrome « Fiche Produit Dotations » (outil interne Beautysuccess / Groupe Novi).
// Pour publier une nouvelle version : mettre à jour version, releasedAt et, si besoin, downloadUrl.

export const DOTATIONS_EXTENSION = {
  name: "Fiche Produit Dotations",
  version: "1.9.0",
  releasedAt: "2026-12-07",
  /**
   * Lien de téléchargement du zip (Google Drive, accessible à toute personne ayant le lien). Le zip contient le catalogue interne : il n'est volontairement
   * PAS servi depuis ce dépôt public. Laisser `null` affiche un bouton « Demander l'extension » (e-mail).
   */
  downloadUrl: "https://drive.google.com/uc?export=download&id=1V8qyRhwub8dvSoNNLf08CodUPw1pJPUq" as string | null,
  /** Lien Chrome Web Store (non répertorié ou privé au domaine), quand il existera : installation en un clic. */
  webStoreUrl: null as string | null,
  contactEmail: "lucas.troteseil@groupe-novi.com",
} as const;

export const DOTATIONS_FEATURES = [
  {
    id: "fiche",
    title: "Fiche parfum au clic",
    text: "Un clic sur un produit de l'outil ouvre une fiche compacte : marque, concentration, contenance, genre, famille olfactive, notes de tête, de cœur et de fond, saisons et occasions.",
  },
  {
    id: "recherche",
    title: "Recherche instantanée",
    text: "Touche « / » pour chercher par nom, marque (YSL, CK, JPG…), code, note, saison ou occasion, par exemple « vanille soirée femme ». Entrée sélectionne la marque puis le produit.",
  },
  {
    id: "esprit",
    title: "Dans le même esprit",
    text: "Des suggestions de parfums de la même famille et du même genre, cliquables, pour proposer une alternative en un instant.",
  },
  {
    id: "stock",
    title: "Stock daté",
    text: "Le stock relevé dans le portail s'affiche avec sa date. Au-delà de deux jours, il passe en gris « à vérifier ».",
  },
  {
    id: "donnees",
    title: "Données toujours à jour",
    text: "Le catalogue et les fiches parfums viennent d'un Google Sheet partagé, rechargé automatiquement toutes les 6 heures ou via le bouton « Actualiser ».",
  },
] as const;

export const DOTATIONS_INSTALL_STEPS: { title: string; text: string; code?: string }[] = [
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
  },
  {
    title: "Chargez le dossier",
    text: "Cliquez sur « Charger l'extension non empaquetée » et choisissez le dossier décompressé, celui qui contient le fichier manifest.json (et pas le .zip).",
  },
  {
    title: "Épinglez l'icône",
    text: "Cliquez sur la pièce de puzzle à droite de la barre d'adresse, puis sur l'épingle à côté de « Fiche Produit Dotations ». L'icône en forme de cœur vert reste ainsi visible.",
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
