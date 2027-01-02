// Les contenus du site modifiables dans /admin/contenus : un fichier JSON par document, dans content/site.
// Ajouter un champ : le décrire ici et dans le type TypeScript lu par la page.

import { PROJECT_CATEGORIES, PROJECT_CONTEXT_LABELS } from "@/types/portfolio.types";
import { TOOL_CATEGORIES } from "@/data/tools-data";
import { MASTER_CATEGORIES } from "@/data/master-m2-data";
import { SAITO_GROUPS } from "@/data/saito-data";
import type { Champ } from "./champs";
import { QUESTIONS, choix, facultatif, jour, lien, lignes, long, photo, texte } from "./constructeurs";
import {
  ACCUEIL, APROPOS, BLOG, BOUTIQUES, COMMUN, DOCS_SAITO, FICHE_SAITO, LEGAL, PAGE_FORMATIONS, PAGE_MASTER, PAGE_OUTILS, PAGE_SAITO, PAGE_THESE, PAGES_PROJETS,
  RUBRIQUES_CV, SIMULATEUR, TOEIC, VEILLE, familles,
} from "./documents-pages";

export type DocumentSite = {
  id: string;
  titre: string;
  description: string;
  /** Page où voir le résultat */
  page: string;
  champs: Champ[];
};

const image: Champ[] = [...photo, texte("caption", "Légende", facultatif)];

const clip = [
  lien("src", "Vidéo MP4"),
  lien("poster", "Image d'attente", { aide: "Sans l'extension : les fichiers .avif et .webp doivent exister tous les deux." }),
];

const STATUTS = ["Actif", "Disponible", "Déployé", "En production", "Archivé"].map((v) => ({ value: v, label: v }));

const PROJET: Champ[] = [
  texte("title", "Titre"),
  texte("id", "Identifiant", { format: "identifiant", aide: "Dernière partie de l'adresse. Le changer casse les liens déjà partagés." }),
  { type: "case", nom: "retired", label: "Retirer du site", aide: "La fiche n'apparaît plus nulle part, ses textes sont gardés. À décocher pour la remettre en ligne." },
  long("summary", "Résumé", { min: 41, max: 140, aide: "Affiché sur les cartes : 41 à 140 caractères." }),
  long("description", "Description"),
  texte("role", "Rôle"),
  { type: "choix", nom: "context", label: "Cadre", requis: true, options: Object.entries(PROJECT_CONTEXT_LABELS).map(([value, label]) => ({ value, label })) },
  { type: "choix", nom: "status", label: "Statut", requis: true, options: STATUTS },
  { type: "choix", nom: "category", label: "Catégorie", requis: true, options: PROJECT_CATEGORIES },
  texte("year", "Année"),
  lignes("technologies", "Technologies"),
  lien("githubUrl", "Dépôt GitHub", facultatif),
  lien("liveUrl", "Lien vers le projet", facultatif),
  texte("liveLabel", "Texte du bouton", { ...facultatif, aide: "« Voir en ligne » si le champ est vide." }),
  { type: "case", nom: "internal", label: "Outil interne", aide: "Cache les boutons vers le dépôt et le projet." },
  lignes("highlights", "Points forts"),
  long("challenge", "Le défi", facultatif),
  long("result", "Le résultat", facultatif),
  {
    type: "objet", nom: "workTime", label: "Temps de travail",
    champs: [
      { type: "nombre", nom: "hours", label: "Heures", requis: true },
      { type: "case", nom: "estimated", label: "Estimation", aide: "À décocher si les heures ont été comptées." },
      texte("asOf", "Relevé du", { format: "date" }),
    ],
  },
  {
    type: "liste", nom: "timeline", label: "Étapes", element: "étape", titre: "label",
    champs: [texte("date", "Date"), texte("label", "Titre"), long("description", "Description", facultatif)],
  },
  { type: "liste", nom: "images", label: "Images", element: "image", titre: "src", champs: image },
  {
    type: "objet", nom: "featured", label: "Projet phare", aide: "Rempli : le projet peut apparaître en grand sur l'accueil.",
    champs: [
      long("pitch", "Accroche"),
      { type: "objet", nom: "metric", label: "Chiffre clé", requis: true, champs: [texte("value", "Chiffre"), texte("label", "Ce qu'il mesure")] },
      lignes("points", "Points", { max: 3, aide: "Un par ligne, trois au plus." }),
      lignes("stack", "Technologies principales", { max: 4, aide: "Une par ligne, quatre au plus." }),
      { type: "objet", nom: "cover", label: "Image de couverture", requis: true, champs: image },
    ],
  },
  {
    type: "liste", nom: "resources", label: "Documents", element: "document", titre: "label",
    champs: [
      texte("label", "Titre"),
      lien("href", "Lien"),
      long("description", "Description", facultatif),
      { type: "choix", nom: "kind", label: "Type", requis: true, options: [{ value: "page", label: "Page" }, { value: "pdf", label: "PDF" }, { value: "download", label: "Téléchargement" }] },
    ],
  },
  {
    type: "liste", nom: "variants", label: "Autres versions", element: "version", titre: "label",
    champs: [texte("label", "Nom"), lien("githubUrl", "Dépôt GitHub"), lien("liveUrl", "Lien", facultatif)],
  },
  lignes("articles", "Articles liés", { requis: false, aide: "Un par ligne : la fin de l'adresse de l'article." }),
  {
    type: "liste", nom: "related", label: "Projets liés", element: "projet", titre: "label",
    champs: [texte("id", "Identifiant du projet", { format: "identifiant" }), texte("label", "Texte du lien")],
  },
  {
    type: "objet", nom: "preview", label: "Vidéo d'aperçu",
    champs: [
      long("alt", "Description de la vidéo"),
      texte("caption", "Légende"),
      { type: "nombre", nom: "width", label: "Largeur (pixels)", requis: true },
      { type: "nombre", nom: "height", label: "Hauteur (pixels)", requis: true },
      { type: "objet", nom: "clip", label: "Vidéo", requis: true, champs: clip },
      { type: "objet", nom: "seasonal", label: "Vidéo de saison", champs: [texte("from", "Du (MM-JJ)"), texte("to", "Au (MM-JJ)"), ...clip] },
    ],
  },
];

const entreeCv = (nom: string, label: string): Champ => ({
  type: "liste", nom, label, element: "ligne", titre: "title", requis: true,
  champs: [texte("title", "Titre"), texte("detail", "Détail"), texte("period", "Période", facultatif), long("text", "Texte", facultatif), lignes("points", "Points", { requis: false })],
});
const pairesCv = (nom: string, label: string): Champ => ({
  type: "liste", nom, label, element: "ligne", titre: "label", requis: true, champs: [texte("label", "Titre"), long("text", "Texte")],
});
const titreTexte = (nom: string, label: string, element: string): Champ => ({
  type: "liste", nom, label, element, titre: "title", requis: true, champs: [texte("title", "Titre"), long("description", "Texte")],
});

const COMPETENCES = texte("competences", "Compétences du référentiel", { ...facultatif, aide: "Par exemple C1.1, C5.5." });

const EXTENSION: Champ[] = [
  texte("slug", "Identifiant", { format: "identifiant", aide: "Dernière partie de l'adresse, et nom du fichier de documentation. Le changer casse les liens déjà partagés." }),
  texte("name", "Nom"),
  long("tagline", "Accroche", { aide: "Une phrase, sur les cartes et en sous-titre." }),
  long("description", "Description", { aide: "Deux ou trois phrases, reprises par Google." }),
  { type: "choix", nom: "group", label: "Famille", requis: true, options: SAITO_GROUPS },
  lignes("platforms", "Plateformes", { aide: "WordPress, PrestaShop ou les deux : une par ligne.", parmi: ["WordPress", "PrestaShop"] }),
  texte("version", "Version", { aide: "Celle de la dernière release publiée sur GitHub." }),
  choix("woocommerce", "WooCommerce", ["requis", "optionnel", "non"]),
  lignes("requirements", "Configuration requise"),
  lien("wordpressOrg", "Page WordPress.org", facultatif),
  texte("versionWordpressOrg", "Version sur WordPress.org", { ...facultatif, aide: "Affichée tant qu'elle diffère de la version GitHub." }),
  lien("githubUrl", "Dépôt GitHub"),
  {
    type: "objet", nom: "prestashop", label: "Module PrestaShop équivalent",
    champs: [
      lien("githubUrl", "Dépôt GitHub"), lignes("requirements", "Configuration requise"),
      texte("version", "Version", { ...facultatif, aide: "Si elle diffère de celle de l'extension WordPress." }), lien("downloadUrl", "Zip à télécharger", facultatif),
    ],
  },
  { type: "objet", nom: "playground", label: "Essai en ligne", champs: [lignes("plugins", "Extensions installées", { aide: "Identifiants WordPress.org, un par ligne." }), lien("url", "Page ouverte")] },
  lien("downloadUrl", "Zip à télécharger", { ...facultatif, aide: "Module PrestaShop seul." }),
  { type: "objet", nom: "license", label: "Licence", aide: "GPL v2 si rien n'est rempli.", champs: [texte("label", "Nom"), lien("url", "Lien")] },
  lignes("articles", "Articles liés", { ...facultatif, aide: "Fin de l'adresse de chaque article, une par ligne." }),
  { type: "liste", nom: "features", label: "Fonctions", element: "fonction", titre: "title", requis: true, champs: [texte("title", "Titre"), long("text", "Texte")] },
  { type: "liste", nom: "shortcodes", label: "Shortcodes et blocs", element: "shortcode", titre: "code", champs: [texte("code", "Code"), long("effect", "Effet")] },
  { type: "liste", nom: "screenshots", label: "Captures d'écran", element: "capture", titre: "alt", champs: image },
  texte("projectId", "Étude de cas liée", { ...facultatif, format: "identifiant", aide: "Identifiant du projet." }),
];

const THESE: Champ[] = [
  {
    type: "objet", nom: "sujet", label: "Sujet", requis: true,
    champs: [
      long("titre", "Titre"), long("entreprise", "Entreprise"), texte("ecole", "École"), texte("mission", "Mission"), long("problematique", "Problématique"),
      lignes("contexte", "Contexte", { aide: "Un paragraphe par ligne." }), lignes("sousQuestions", "Sous-questions"),
      { type: "liste", nom: "objectifs", label: "Objectifs", element: "objectif", titre: "objectif", requis: true, champs: [texte("objectif", "Objectif"), texte("indicateur", "Indicateur"), texte("cible", "Cible")] },
      lignes("solution", "Solution"),
    ],
  },
  {
    type: "liste", nom: "phases", label: "Phases", element: "phase", titre: "nom", unique: "id", requis: true,
    champs: [
      texte("id", "Identifiant", { format: "identifiant" }), texte("nom", "Nom"), jour("debut", "Début"), jour("fin", "Fin"), long("objectif", "Objectif"),
      texte("partie", "Partie de la thèse"), long("jalon", "Jalon", facultatif),
      { type: "liste", nom: "taches", label: "Tâches", element: "tâche", titre: "titre", requis: true, champs: [long("titre", "Tâche"), choix("statut", "Statut", ["À faire", "En cours", "Fait"]), COMPETENCES] },
    ],
  },
  {
    type: "liste", nom: "plan", label: "Plan du dossier", element: "partie", titre: "partie", requis: true,
    champs: [texte("partie", "Partie"), texte("bloc", "Bloc", facultatif), { type: "nombre", nom: "pages", label: "Pages", requis: true }, COMPETENCES, long("contenu", "Contenu")],
  },
  { type: "liste", nom: "risques", label: "Risques", element: "risque", titre: "risque", requis: true, champs: [texte("risque", "Risque"), long("cause", "Cause"), long("action", "Action")] },
  {
    type: "liste", nom: "echeances", label: "Échéances", element: "échéance", titre: "titre", requis: true,
    champs: [jour("date", "Date"), texte("titre", "Titre"), choix("type", "Type", ["Jalon thèse", "Épreuve", "Rendu final", "Soutenance"]), choix("statut", "Statut", ["Confirmée", "Indicative"])],
  },
  { type: "liste", nom: "livrables", label: "Livrables", element: "livrable", titre: "nom", requis: true, champs: [texte("nom", "Nom"), texte("format", "Format"), texte("echeance", "Échéance"), lignes("contenu", "Contenu")] },
  ...PAGE_THESE,
];

const ECHEANCES_MASTER: Champ = {
  type: "liste", nom: "echeances", label: "Échéances", element: "échéance", titre: "titre", unique: "id", requis: true,
  champs: [
    texte("id", "Identifiant", { format: "identifiant" }), texte("titre", "Titre"), choix("categorie", "Catégorie", MASTER_CATEGORIES), texte("bloc", "Bloc", facultatif),
    jour("date", "Date", { ...facultatif, aide: "Vide si l'école ne l'a pas communiquée." }), jour("dateFin", "Date de fin", facultatif), texte("statutDate", "Statut de la date", { aide: "Commence par « Confirmée » pour s'afficher en vert." }),
    { type: "nombre", nom: "poids", label: "Importance", requis: true, aide: "3 certifiant, 2 noté, 1 entraînement, 0 facultatif." }, texte("poidsLabel", "Importance, en mots"),
    long("modalite", "Modalité"), long("livrables", "Livrables", facultatif), long("source", "Source", facultatif), long("note", "Note", facultatif),
  ],
};

export const DOCUMENTS: DocumentSite[] = [
  {
    id: "profil", titre: "Profil et accueil", description: "Présentation, liens, disponibilité, chiffres clés, sujets du formulaire", page: "/",
    champs: [
      {
        type: "objet", nom: "profil", label: "Profil", requis: true,
        champs: [
          texte("name", "Nom"),
          texte("title", "Métier"),
          long("tagline", "Accroche"),
          long("about", "Présentation"),
          { type: "case", nom: "available", label: "Disponible" },
          long("availabilityNote", "Note de disponibilité", { ...facultatif, aide: "Affichée sur l'accueil, la page À propos et à côté du formulaire de contact. Le CV a sa propre phrase." }),
          texte("location", "Lieu"),
          texte("email", "E-mail affiché"),
          lien("github", "GitHub"),
          lien("linkedin", "LinkedIn"),
          lien("wordpress", "WordPress.org"),
          lien("googleReview", "Lien pour laisser un avis Google", facultatif),
          lien("cafe", "Lien pour offrir un café (Buy Me a Coffee)", facultatif),
        ],
      },
      {
        type: "liste", nom: "chiffres", label: "Chiffres clés", element: "chiffre", titre: "label", requis: true,
        champs: [texte("value", "Chiffre", { aide: "{projets} est remplacé par le nombre de projets." }), texte("label", "Titre"), texte("sublabel", "Précision")],
      },
      {
        type: "liste", nom: "sujets", label: "Sujets du formulaire de contact", element: "sujet", titre: "label", unique: "value", requis: true,
        champs: [
          texte("value", "Identifiant", { format: "identifiant", aide: "Enregistré avec chaque demande : à ne pas changer." }),
          texte("label", "Titre"),
          long("description", "Description"),
          lignes("skills", "Compétences", { requis: false }),
        ],
      },
    ],
  },
  {
    id: "projets", titre: "Projets", description: "Textes, statuts, liens, images et étapes de chaque projet", page: "/projects",
    champs: [{ type: "liste", nom: "projets", label: "Projets", element: "projet", titre: "title", unique: "id", requis: true, champs: PROJET }],
  },
  {
    id: "parcours", titre: "Parcours", description: "Expériences, études et certifications de la page À propos", page: "/about",
    champs: [
      texte("debutNovi", "Arrivée chez Groupe Novi", { format: "date", aide: "Sert à calculer l'ancienneté." }),
      {
        type: "liste", nom: "novi", label: "Postes chez Groupe Novi", element: "poste", titre: "role", requis: true,
        champs: [
          texte("role", "Poste"), texte("period", "Période"), texte("since", "Depuis le", { format: "date" }), texte("duration", "Durée"),
          texte("type", "Contrat"), { type: "case", nom: "current", label: "Poste actuel" },
          long("description", "Description"), lignes("missions", "Missions"), lignes("tags", "Mots-clés"),
        ],
      },
      {
        type: "liste", nom: "autres", label: "Autres expériences", element: "expérience", titre: "role", requis: true,
        champs: [
          texte("role", "Poste"), texte("company", "Entreprise"), texte("location", "Lieu"), texte("period", "Période"), texte("duration", "Durée"),
          texte("type", "Contrat"), long("description", "Description"), lignes("tags", "Mots-clés"),
        ],
      },
      {
        type: "liste", nom: "etudes", label: "Études", element: "diplôme", titre: "degree", requis: true,
        champs: [
          texte("degree", "Diplôme"), texte("school", "École"), texte("period", "Période"), { type: "case", nom: "current", label: "En cours" },
          long("description", "Description"), lignes("tags", "Mots-clés"),
        ],
      },
      {
        type: "liste", nom: "certifications", label: "Certifications", element: "certification", titre: "label", requis: true,
        champs: [texte("label", "Titre"), texte("issuer", "Organisme"), texte("year", "Année")],
      },
    ],
  },
  {
    id: "competences", titre: "Compétences", description: "Bloc de l'accueil et domaines de la page À propos", page: "/about",
    champs: [
      {
        type: "liste", nom: "accueil", label: "Compétences de l'accueil", element: "groupe", titre: "title", unique: "id", requis: true,
        champs: [texte("id", "Identifiant", { format: "identifiant" }), texte("label", "Étiquette"), texte("title", "Titre"), long("proof", "Preuve"), lignes("items", "Compétences")],
      },
      long("complement", "Ligne sous les compétences"),
      {
        type: "liste", nom: "domaines", label: "Domaines (À propos)", element: "domaine", titre: "category", unique: "id", requis: true,
        champs: [
          texte("id", "Identifiant", { format: "identifiant" }), texte("category", "Domaine"), texte("name", "Titre"), long("description", "Description"),
          texte("focus", "L'essentiel"), { type: "nombre", nom: "level", label: "Niveau sur 100", requis: true, aide: "N'est plus affiché sur le site." }, lignes("items", "Compétences"),
        ],
      },
    ],
  },
  {
    id: "cv", titre: "CV", description: "Contenu de la page CV, plus court que le parcours. Le PDF à télécharger se met à jour en même temps.", page: "/cv",
    champs: [
      texte("role", "Métier"), long("disponibilite", "Disponibilité", { aide: "Affichée sur le CV et dans sa description pour Google. Le reste du site utilise la note du profil." }),
      entreeCv("experience", "Expérience"),
      entreeCv("projets", "Projets"),
      entreeCv("etudes", "Études"),
      pairesCv("competences", "Compétences"),
      long("certifications", "Certifications"),
      pairesCv("plus", "En plus"),
      RUBRIQUES_CV,
    ],
  },
  {
    id: "formations", titre: "Formations", description: "Programmes, formats, présentation du formateur et questions", page: "/formations",
    champs: [
      {
        type: "liste", nom: "formations", label: "Formations", element: "formation", titre: "title", unique: "id", requis: true,
        champs: [
          texte("title", "Titre"), texte("id", "Identifiant", { format: "identifiant" }), long("tagline", "Accroche"), long("audience", "Public"),
          texte("duration", "Durée"), texte("workload", "Durée pour Google", { aide: "PT14H veut dire 14 heures." }), long("prerequisites", "Prérequis"),
          lignes("objectives", "Objectifs"),
          { type: "liste", nom: "modules", label: "Modules", element: "module", titre: "title", requis: true, champs: [texte("title", "Titre"), lignes("items", "Contenu")] },
        ],
      },
      titreTexte("formats", "Formats", "format"),
      { type: "objet", nom: "formateur", label: "Formateur", requis: true, champs: [lignes("paragraphs", "Paragraphes", { aide: "Un paragraphe par ligne." }), lignes("highlights", "Points forts")] },
      titreTexte("etapes", "Déroulement", "étape"),
      QUESTIONS,
      PAGE_FORMATIONS,
    ],
  },
  { id: "faq", titre: "Questions fréquentes", description: "Questions et réponses de l'accueil", page: "/", champs: [QUESTIONS] },
  {
    id: "outils", titre: "Boîte à outils", description: "Outils, quand et comment ils servent", page: "/outils",
    champs: [
      {
        type: "liste", nom: "outils", label: "Outils", element: "outil", titre: "name", unique: "name", requis: true,
        champs: [
          texte("name", "Nom"), lien("url", "Site"), { type: "choix", nom: "category", label: "Catégorie", requis: true, options: TOOL_CATEGORIES },
          long("what", "Ce que c'est"), long("when", "Quand", { min: 16 }), long("how", "Comment", { min: 16 }),
          { type: "objet", nom: "related", label: "Page liée", champs: [lien("href", "Lien"), texte("label", "Texte du lien")] },
          texte("logo", "Source du logo", { ...facultatif, aide: "Le logo d'un nouvel outil s'ajoute dans le code ; sans lui, ses initiales s'affichent." }),
        ],
      },
      familles(TOOL_CATEGORIES),
      PAGE_OUTILS,
    ],
  },
  { id: "saito", titre: "Extensions Saito", description: "Textes, versions, liens et captures de chaque extension et module", page: "/saito", champs: [{ type: "liste", nom: "extensions", label: "Extensions", element: "extension", titre: "name", unique: "slug", requis: true, champs: EXTENSION }, familles(SAITO_GROUPS), PAGE_SAITO, FICHE_SAITO] },
  { id: "veille", titre: "Veille Saito", description: "Compatibilité des extensions et bulletin du mois", page: "/saito/veille", champs: VEILLE },
  { id: "these", titre: "Mémoire", description: "Sujet, phases et tâches, plan, risques, échéances et livrables", page: "/master/these", champs: THESE },
  { id: "master", titre: "Mastère", description: "Échéances de l'année : épreuves, modules, rendus", page: "/master", champs: [ECHEANCES_MASTER, PAGE_MASTER] },
  { id: "saito-docs", titre: "Documentation Saito", description: "Mode d'emploi affiché en bas de la page de chaque extension", page: "/saito", champs: DOCS_SAITO },
  { id: "accueil", titre: "Textes de l'accueil", description: "Titres, introductions, boutons et encadrés de l'accueil", page: "/", champs: ACCUEIL },
  { id: "apropos", titre: "Textes de la page À propos", description: "Introduction, en ce moment, photos et passions", page: "/about", champs: APROPOS },
  { id: "pages-projets", titre: "Textes des pages Projets", description: "En-tête, projet à la une, titres communs aux fiches", page: "/projects", champs: PAGES_PROJETS },
  { id: "blog", titre: "Textes du blog et du forum", description: "En-têtes, invitations et charte du forum", page: "/blog", champs: BLOG },
  { id: "boutiques", titre: "Boutiques du Groupe Novi", description: "Présentation des quatre boutiques et questions, hors du jeu", page: "/projects/ville-groupe-novi/boutiques", champs: BOUTIQUES },
  { id: "simulateur", titre: "Textes du simulateur logement", description: "En-tête et explication du calcul", page: "/outils/simulateur-logement", champs: SIMULATEUR },
  { id: "toeic", titre: "Textes de la page TOEIC", description: "En-tête et encadré sous les exercices", page: "/outils/toeic", champs: TOEIC },
  { id: "commun", titre: "Menu et pied de page", description: "Noms des liens affichés sur toutes les pages", page: "/", champs: COMMUN },
  { id: "legal", titre: "Pages légales", description: "Mentions légales, confidentialité et accessibilité", page: "/mentions-legales", champs: LEGAL },
];

export const documentParId = (id: string) => DOCUMENTS.find((d) => d.id === id);
export const cheminDocument = (id: string) => `content/site/${id}.json`;
