// Les contenus du site modifiables dans /admin/contenus : un fichier JSON par document, dans content/site.
// Ajouter un champ : le décrire ici et dans le type TypeScript lu par la page.

import { PROJECT_CATEGORIES, PROJECT_CONTEXT_LABELS } from "@/types/portfolio.types";
import { TOOL_CATEGORIES } from "@/data/tools-data";
import type { Champ } from "./champs";

export type DocumentSite = {
  id: string;
  titre: string;
  description: string;
  /** Page où voir le résultat */
  page: string;
  champs: Champ[];
};

const texte = (nom: string, label: string, plus: Partial<Extract<Champ, { type: "texte" | "long" }>> = {}): Champ => ({ type: "texte", nom, label, requis: true, ...plus });
const long = (nom: string, label: string, plus: Partial<Extract<Champ, { type: "texte" | "long" }>> = {}): Champ => ({ ...texte(nom, label, plus), type: "long" }) as Champ;
const facultatif = { requis: false } as const;
const lien = (nom: string, label: string, plus = {}): Champ => texte(nom, label, { format: "lien", ...plus });
const lignes = (nom: string, label: string, plus: Partial<Extract<Champ, { type: "lignes" }>> = {}): Champ => ({ type: "lignes", nom, label, requis: true, aide: "Un élément par ligne.", ...plus });

const QUESTIONS: Champ = {
  type: "liste", nom: "questions", label: "Questions", element: "question", titre: "question", requis: true,
  champs: [texte("question", "Question"), long("answer", "Réponse")],
};

const image = [
  lien("src", "Fichier", { photo: true, aide: "Rempli tout seul quand on choisit une photo." }),
  long("alt", "Description de l'image", { aide: "Lue par les lecteurs d'écran et par Google." }),
  { type: "nombre", nom: "width", label: "Largeur (pixels)", requis: true },
  { type: "nombre", nom: "height", label: "Hauteur (pixels)", requis: true },
  texte("caption", "Légende", facultatif),
] satisfies Champ[];

const clip = [
  lien("src", "Vidéo MP4"),
  lien("poster", "Image d'attente", { aide: "Sans l'extension : les fichiers .avif et .webp doivent exister tous les deux." }),
];

const STATUTS = ["Actif", "Disponible", "Déployé", "En production", "Archivé"].map((v) => ({ value: v, label: v }));

const PROJET: Champ[] = [
  texte("title", "Titre"),
  texte("id", "Identifiant", { format: "identifiant", aide: "Dernière partie de l'adresse. Le changer casse les liens déjà partagés." }),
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
          long("availabilityNote", "Note de disponibilité", facultatif),
          texte("location", "Lieu"),
          texte("email", "E-mail affiché"),
          lien("github", "GitHub"),
          lien("linkedin", "LinkedIn"),
          lien("wordpress", "WordPress.org"),
          lien("googleReview", "Lien pour laisser un avis Google", facultatif),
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
      texte("role", "Métier"), long("disponibilite", "Disponibilité"),
      entreeCv("experience", "Expérience"),
      entreeCv("projets", "Projets"),
      entreeCv("etudes", "Études"),
      pairesCv("competences", "Compétences"),
      long("certifications", "Certifications"),
      pairesCv("plus", "En plus"),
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
    ],
  },
];

export const documentParId = (id: string) => DOCUMENTS.find((d) => d.id === id);
export const cheminDocument = (id: string) => `content/site/${id}.json`;
