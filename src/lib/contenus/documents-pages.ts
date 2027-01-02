// Textes propres à une page : titres, introductions, boutons, encadrés. Les contenus eux-mêmes (projets, parcours…) sont dans documents.ts.
import type { Champ } from "./champs";
import { QUESTIONS, facultatif, jour, lien, lignes, liste, long, objet, photo, riche, texte } from "./constructeurs";
import { NIVEAUX_VEILLE } from "@/data/veille-data";
import { ICONES_APROPOS, ICONES_SAITO } from "./icones";

const titre = texte("titre", "Titre");
const intro = long("intro", "Introduction");
const bouton = texte("bouton", "Texte du bouton");
const corps = long("texte", "Texte");
const contact = texte("contact", "Bouton de contact");
const icone = (options: readonly { value: string; label: string }[]): Champ => ({ type: "choix", nom: "icone", label: "Icône", requis: true, options });
const PARAGRAPHES = "Une ligne vide sépare deux paragraphes, une ligne qui commence par - fait une liste.";
const sections = liste("sections", "Parties", "partie", "titre", [titre, riche("texte", "Texte", PARAGRAPHES)], "titre");

/** Familles fixes : le code range les éléments dedans, seuls leurs textes changent */
export const familles = (valeurs: { value: string; label: string }[]) =>
  objet("familles", "Familles", valeurs.map((v) => objet(v.value, v.label, [texte("label", "Nom"), texte("description", "Description")])));

export const ACCUEIL: Champ[] = [
  objet("boutons", "Boutons du haut", [contact, texte("github", "Bouton GitHub"), texte("cv", "Bouton CV")]),
  objet("presentation", "À propos", [titre, riche("texte", "Texte"), texte("parcours", "Bouton parcours"), texte("blog", "Bouton blog"), texte("projets", "Bouton projets")]),
  objet("focus", "Encadré Focus", [titre, lignes("points", "Points"), texte("lieu", "Lieu"), texte("disponible", "Mention de disponibilité", { aide: "Affichée si « Disponible » est coché dans le profil." })]),
  objet("wordpress", "Profil WordPress.org", [titre, corps, lignes("etiquettes", "Étiquettes"), bouton]),
  objet("projets", "Titre des projets", [titre, intro, bouton]),
  objet("competences", "Titre des compétences", [titre, intro]),
  objet("espaces", "Blog et projets", [
    titre, intro, bouton,
    liste("cartes", "Cartes", "carte", "titre", [titre, texte("etiquette", "Étiquette"), corps, lien("lien", "Lien")]),
  ]),
  objet("faq", "Titre des questions", [titre, intro]),
  objet("contact", "Contact", [
    titre, intro, riche("mention", "Mention sous le formulaire", "Obligatoire : dit à quoi servent les données."), bouton, texte("aide", "Aide à côté du formulaire"),
    texte("direct", "Titre du contact direct"), texte("lieu", "Lieu"), texte("avis", "Lien pour laisser un avis"),
  ]),
];

export const COMMUN: Champ[] = [
  objet("menu", "Menu", [
    texte("accueil", "Accueil"), texte("apropos", "À propos"), texte("projets", "Projets"), texte("saito", "Saito"),
    texte("formations", "Formations"), texte("blog", "Blog"), texte("contact", "Contact"),
  ]),
  objet("pied", "Pied de page", [
    texte("saito", "Lien Saito"), texte("outils", "Lien outils"), texte("formations", "Lien formations"), texte("forum", "Lien forum"), texte("avis", "Lien avis Google"), texte("cafe", "Lien pour offrir un café"),
    texte("droits", "Mention de droits"), texte("mentions", "Lien mentions légales"), texte("confidentialite", "Lien confidentialité"), texte("accessibilite", "Lien accessibilité"),
  ]),
];

export const APROPOS: Champ[] = [
  objet("intro", "Introduction", [titre, riche("texte", "Texte", `${PARAGRAPHES} {metier} est remplacé par le métier du profil.`), objet("photo", "Photo", photo)]),
  objet("bref", "En bref", [
    titre, objet("photo", "Portrait", photo), texte("mode", "Après le lieu"), texte("etudes", "Études"),
    texte("disponible", "Mention de disponibilité", { aide: "Affichée si « Disponible » est coché dans le profil." }), contact, texte("cv", "Bouton CV"),
  ]),
  objet("enCeMoment", "En ce moment", [titre, intro, liste("activites", "Activités", "activité", "titre", [titre, corps, icone(ICONES_APROPOS), lien("lien", "Lien", facultatif)])]),
  objet("rubriques", "Titres des rubriques", [
    texte("experience", "Expérience"), texte("entreprise", "Entreprise actuelle"), texte("contrat", "Contrat"), texte("formation", "Formation"),
    texte("certifications", "Certifications"), texte("competences", "Compétences"), texte("outils", "Lien vers les outils"),
  ]),
  objet("loisirs", "En dehors du travail", [
    titre,
    liste("photos", "Photos", "photo", "titre", [titre, corps, ...photo, { type: "case", nom: "large", label: "Deux colonnes de large" }]),
    liste("passions", "Autres passions", "passion", "titre", [titre, corps, icone(ICONES_APROPOS)]),
  ]),
  objet("suite", "Boutons du bas", [texte("projets", "Bouton projets"), contact]),
];

export const PAGES_PROJETS: Champ[] = [
  objet("liste", "Page Projets", [titre, intro]),
  objet("une", "Projet à la une", [titre, corps, bouton, long("alt", "Description de l'image", { aide: "Lue par les lecteurs d'écran et par Google." })]),
  objet("fiche", "Titres communs à toutes les fiches", [
    texte("enLigne", "Bouton vers le projet"), texte("annonce", "Bouton vers l'annonce (rénovation)"), texte("code", "Bouton code source"), texte("heures", "Heures de travail"),
    texte("captures", "Captures d'écran"), texte("photos", "Photos (rénovation)"), texte("defi", "Le défi"), texte("resultat", "Le résultat"), texte("points", "Points clés"),
    texte("etapes", "Étapes"), texte("stack", "Technologies"), texte("metiers", "Compétences (rénovation)"), texte("documentation", "Documentation"),
    texte("articles", "Articles liés"), texte("article", "Article lié (un seul)"), texte("lies", "Projet lié"), texte("autres", "Autres projets"),
  ]),
  objet("saito", "Encadré gamme Saito", [texte("titre", "Titre", { aide: "{nom} est remplacé par le nom de l'extension." }), corps]),
];

export const BLOG: Champ[] = [
  objet("page", "Page Blog", [titre, intro, riche("forum", "Invitation au forum"), texte("bouton", "Bouton de l'article à la une")]),
  objet("article", "Autour de chaque article", [
    texte("retour", "Lien de retour"), texte("partage", "Invitation à partager"), texte("question", "Invitation à discuter"), texte("discuter", "Lien vers le forum"),
    texte("projets", "Titre des projets liés"), texte("projet", "Titre du projet lié (un seul)"), texte("autres", "Titre des autres articles"),
  ]),
  objet("forum", "Forum", [titre, intro, bouton, texte("vide", "Forum vide"), texte("premiere", "Lien quand le forum est vide"), riche("rappel", "Rappel en bas de page")]),
  objet("nouvelle", "Nouvelle discussion", [titre, intro]),
  objet("charte", "Charte du forum", [titre, intro, sections], "{messages}, {minutes}, {signalements} et {duree} sont remplacés par les vraies limites du forum."),
];

const pageLegale = (nom: string, label: string) => objet(nom, label, [titre, long("intro", "Date", facultatif), sections]);
export const LEGAL: Champ[] = [
  pageLegale("mentions", "Mentions légales"),
  pageLegale("confidentialite", "Politique de confidentialité"),
  pageLegale("accessibilite", "Déclaration d'accessibilité"),
];

export const SIMULATEUR: Champ[] = [
  titre, intro, texte("mention", "Mention après la date"),
  objet("calcul", "Comment le calcul est fait", [titre, riche("texte", "Texte", PARAGRAPHES), texte("retour", "Lien de retour")]),
];

export const TOEIC: Champ[] = [
  titre, intro, texte("mention", "Mention sous l'introduction"),
  objet("fin", "Bon à savoir", [titre, riche("texte", "Texte", PARAGRAPHES), texte("retour", "Lien de retour")]),
];

const boutique = (id: string, nom: string) =>
  objet(id, nom, [
    texte("titre", "Titre", { aide: "Repris par Google." }), long("description", "Description pour Google"), texte("domaine", "Domaine"), long("resume", "Résumé"),
    long("dansLaVille", "Ce qu'on fait dans la boutique"), long("rayons", "Les rayons"), QUESTIONS,
  ]);
export const BOUTIQUES: Champ[] = [
  objet("page", "Page des boutiques", [
    titre, riche("intro", "Introduction", "{total} est remplacé par le nombre de produits."), long("note", "Précision"), texte("visiter", "Bouton vers le jeu"),
    texte("article", "Bouton vers l'article"), texte("questions", "Titre des questions"),
  ]),
  QUESTIONS,
  objet("fiche", "Titres communs aux quatre boutiques", [
    long("total", "Nombre de produits", { aide: "{total} est remplacé par le nombre de produits." }), texte("entrer", "Bouton vers le jeu"), texte("visite", "Visite"),
    texte("choisir", "Différences"), texte("produits", "Produits", { aide: "{total} est remplacé par le nombre de produits." }), long("produitsNote", "Précision sur les produits"),
    texte("questions", "Questions"), texte("autres", "Autres boutiques"),
  ]),
  objet("marques", "Boutiques", [boutique("senteurs", "Les Senteurs Gourmandes"), boutique("physiomins", "Physiomins"), boutique("jozz", "Jozz Beauty"), boutique("pureden", "Pur Eden")]),
];

export const DOCS_SAITO: Champ[] = [
  liste("documentations", "Documentations", "documentation", "slug", [
    texte("slug", "Identifiant de l'extension", { format: "identifiant" }),
    long("texte", "Documentation", { markdown: true, aide: "En Markdown : ## pour un titre, ** autour d'un mot important, - pour une liste." }),
  ], "slug"),
];

export const PAGE_SAITO = objet("page", "Textes de la page Saito", [
  objet("entete", "En-tête", [
    texte("etiquette", "Étiquette"), titre, intro, bouton, texte("wordpress", "Bouton WordPress.org"), texte("cafe", "Bouton pour offrir un café"),
    texte("extensions", "Sous le nombre d'extensions"), texte("surWordpress", "Sous le nombre sur WordPress.org"), texte("pourPrestashop", "Sous le nombre pour PrestaShop"),
  ]),
  objet("veille", "Encadré veille", [titre, corps, bouton]),
  objet("socle", "Le socle commun", [titre, liste("points", "Points", "point", "titre", [titre, corps, icone(ICONES_SAITO)])]),
  objet("menu", "Le menu Saito", [
    titre, intro,
    liste("plateformes", "Plateformes", "plateforme", "nom", [texte("nom", "Nom"), riche("chemin", "Chemin"), lignes("points", "Points", { aide: "Un par ligne. **gras** pour le nom." })]),
    liste("captures", "Captures d'écran", "capture", "caption", [...photo, texte("caption", "Légende")]),
  ]),
  objet("fin", "Encadré du bas", [titre, corps, contact, texte("github", "Bouton GitHub")]),
]);

export const FICHE_SAITO = objet("fiche", "Textes communs à toutes les extensions", [
  objet("titres", "Titres", [
    texte("fonctions", "Fonctions"), texte("captures", "Captures d'écran"), texte("shortcodes", "Shortcodes"), texte("documentation", "Documentation"),
    texte("technique", "Fiche technique"), texte("loin", "Étude de cas et articles"), texte("blog", "Étiquette des articles"), texte("lire", "Lien vers un article"), texte("autres", "Autres extensions"), texte("gamme", "Lien vers la gamme"),
  ]),
  long("essai", "Précision sur l'essai en ligne"),
  objet("utile", "Encadré étoile GitHub et café", [titre, corps, bouton, texte("cafe", "Bouton pour offrir un café")]),
  objet("etude", "Encadré étude de cas", [titre, corps, bouton]),
  objet("besoin", "Encadré contact", [titre, corps, bouton]),
]);

/** Ne jamais annoncer une faille d'un module Saito avant que son correctif soit disponible : la page et le dépôt sont publics */
export const VEILLE: Champ[] = [
  objet("page", "Textes de la page", [
    objet("entete", "En-tête", [texte("etiquette", "Étiquette"), titre, intro, texte("compatibilite", "Bouton compatibilité"), texte("bulletin", "Bouton bulletin")]),
    objet("compatibilite", "Titre du tableau", [titre, intro]),
    objet("bulletins", "Mots communs aux bulletins", [titre, texte("change", "Ce qui change"), texte("concerne", "Qui est concerné"), texte("faire", "Quoi faire"), texte("sources", "Sources")]),
    objet("fin", "Encadré du bas", [titre, corps, contact, texte("gamme", "Lien vers la gamme")]),
  ]),
  liste("plateformes", "Compatibilité", "plateforme", "nom", [
    texte("nom", "Nom"), jour("testeLe", "Testé le"), lignes("versions", "Versions testées", { aide: "Une colonne du tableau par ligne." }),
    liste("modules", "Extensions", "extension", "extension", [
      texte("extension", "Identifiant de l'extension", { format: "identifiant", aide: "Fin de l'adresse de sa page, par exemple saito-navi." }),
      lignes("compatibles", "Versions compatibles", { requis: false, aide: "Une par ligne, écrites comme dans « Versions testées ». Une version absente des deux listes s'affiche « Non testé »." }),
      lignes("incompatibles", "Versions incompatibles", { requis: false }),
    ], "extension"),
  ], "nom"),
  liste("bulletins", "Bulletins", "bulletin", "titre", [
    texte("id", "Identifiant", { format: "identifiant", aide: "Année et mois, par exemple 2027-02." }), texte("titre", "Mois"), jour("date", "Date"), long("intro", "Résumé"),
    liste("sujets", "Sujets", "sujet", "titre", [
      texte("titre", "Titre", { aide: "Une faille d'un module Saito ne s'annonce qu'une fois son correctif disponible." }),
      { type: "choix", nom: "niveau", label: "Niveau", requis: true, options: NIVEAUX_VEILLE },
      riche("change", "Ce qui change"), riche("concerne", "Qui est concerné"), riche("faire", "Quoi faire"),
      liste("sources", "Sources", "source", "titre", [titre, lien("lien", "Lien")]),
    ], "titre"),
  ], "id"),
];

export const PAGE_OUTILS = objet("page", "Textes de la page", [
  objet("entete", "En-tête", [titre, long("intro", "Introduction", { aide: "{nombre} est remplacé par le nombre d'outils." }), texte("mention", "Mention après la date")]),
  riche("annonce", "Annonce"),
  objet("fin", "Encadré du bas", [titre, corps, texte("formations", "Lien formations"), contact]),
]);

export const PAGE_FORMATIONS = objet("page", "Textes de la page", [
  objet("entete", "En-tête", [titre, intro]),
  objet("cartes", "Mots communs aux formations", [texte("objectifs", "Objectifs"), texte("programme", "Programme"), texte("prerequis", "Prérequis"), bouton]),
  objet("formateur", "Titre et photo du formateur", [titre, objet("photo", "Photo", photo), texte("projets", "Lien projets"), texte("parcours", "Lien parcours")]),
  objet("formats", "Titre des formats", [titre]),
  objet("etapes", "Titre du déroulement", [titre]),
  objet("questions", "Titre des questions", [titre, riche("intro", "Introduction")]),
  objet("fin", "Encadré du bas", [titre, corps, bouton]),
]);

export const PAGE_MASTER = objet("page", "Textes de la page", [
  objet("entete", "En-tête", [texte("etiquette", "Étiquette"), texte("titre", "Titre", { aide: "Les mots entre *étoiles* sont en couleur." }), intro, bouton]),
  objet("cartes", "Chiffres du haut", [
    texte("prochaine", "Prochaine échéance"), texte("janvier", "Épreuves"), texte("janvierTexte", "Épreuves : précision"), texte("rendu", "Rendu final"),
    texte("renduTexte", "Rendu final : précision"), texte("sansDate", "Sans date"), texte("sansDateTexte", "Sans date : précision"),
  ], "Les nombres de jours se calculent tout seuls."),
  objet("frise", "Frise", [titre, texte("aide", "Aide")]),
  objet("venir", "À venir", [titre, long("aide", "Aide")]),
  texte("clarifier", "Titre des échéances sans date"),
  texte("passe", "Titre des échéances passées"),
  objet("sources", "Sources", [titre, lignes("points", "Points")]),
]);

export const PAGE_THESE: Champ[] = [
  liste("cles", "Dates clés", "date", "titre", [titre, jour("date", "Date"), texte("texte", "Précision")]),
  liste("methode", "Méthode", "élément", "titre", [titre, corps]),
  objet("page", "Titres des deux pages", [
    texte("etiquette", "Étiquette"), texte("ongletSujet", "Onglet sujet"), texte("ongletGestion", "Onglet gestion"), texte("problematique", "Problématique"), texte("contexte", "Contexte"),
    texte("questions", "Questions"), texte("objectifs", "Objectifs"), texte("solution", "Solution"), long("solutionNote", "Solution : précision"), texte("gestion", "Bouton vers la gestion"),
    riche("annee", "Renvoi vers l'année"), texte("avancement", "Avancement"), texte("methode", "Méthode"), texte("echeances", "Échéances"), long("echeancesNote", "Échéances : précision"),
    texte("planning", "Planning"), texte("livrables", "Livrables"), long("livrablesNote", "Livrables : précision"), texte("plan", "Plan"), texte("risques", "Risques"),
  ]),
];

export const RUBRIQUES_CV = objet("rubriques", "Titres", [
  texte("titre", "Titre de la page"), texte("bouton", "Bouton du PDF"), texte("experience", "Expérience"), texte("projets", "Projets"), texte("etudes", "Études"),
  texte("competences", "Compétences"), texte("certifications", "Certifications"), texte("plus", "En plus"),
]);
