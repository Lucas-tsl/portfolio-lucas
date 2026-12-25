// Repères publics pour chercher un emploi au Japon (issue #63), chacun avec sa source et sa date de vérification.
// Aucune offre n'est copiée : les conditions de CareerCross et de GaijinPot l'interdisent sans accord. On renvoie vers les sites.
export type Repere = { titre: string; texte: string; source: string; lien: string; verifie: string };

export const PLATEFORMES: { nom: string; lien: string; texte: string }[] = [
  { nom: "TokyoDev", lien: "https://www.tokyodev.com/jobs", texte: "Emplois de développeur ouverts aux anglophones." },
  { nom: "Japan Dev", lien: "https://japan-dev.com/", texte: "Emplois tech pour profils internationaux." },
  { nom: "GaijinPot Jobs", lien: "https://jobs.gaijinpot.com/", texte: "Offres pour étrangers, tous métiers." },
  { nom: "CareerCross", lien: "https://www.careercross.com/en/job-search/result/72744289", texte: "Offres bilingues, filtres par métier et niveau de japonais." },
  { nom: "CCI France Japon", lien: "https://www.ccifj.or.jp/emploi-et-formation/espace-candidats/consultation-des-offres-demploi.html", texte: "Entreprises membres. Beaucoup demandent un japonais de niveau natif." },
];

const VERIFIE = "2026-12-25";
export const REPERES: Repere[] = [
  {
    titre: "Visa de travail qualifié (ingénieur, spécialiste en sciences humaines, services internationaux)",
    texte: "Il faut un contrat avec une organisation au Japon, puis un diplôme en rapport avec le poste ou 10 ans d'expérience. Le salaire doit valoir celui d'un Japonais au même poste.",
    source: "japan-visa.com",
    lien: "https://japan-visa.com/visas/engineer-humanities",
    verifie: "2026-12-24",
  },
  {
    titre: "Preuve de langue depuis le 15 avril 2026",
    texte: "Un niveau B2 (JLPT N2 pour le japonais) est à prouver si l'employeur est de catégorie 3 ou 4 et si le poste repose sur la langue avec des personnes. Un poste de développeur n'est donc pas visé en général.",
    source: "EY Japan",
    lien: "https://www.ey.com/ja_jp/technical/immigration-news/2026/immigration-news-04-09",
    verifie: VERIFIE,
  },
  {
    titre: "Visa vacances-travail",
    texte: "De 18 à 30 ans au dépôt, un an, une seule fois, non renouvelable. Justificatif bancaire de 4 950 €. Les rendez-vous sont suspendus : de nouvelles informations sont annoncées pour début janvier 2027.",
    source: "Ambassade du Japon en France",
    lien: "https://www.fr.emb-japan.go.jp/itpr_fr/v0002b.html",
    verifie: VERIFIE,
  },
  {
    titre: "Salaire médian : 9,5 millions de yens par an",
    texte: "Chez 733 développeurs internationaux anglophones en 2026. 4,5 M¥ avec moins d'un an d'expérience, 5,5 M¥ de 1 à 3 ans, 7,5 M¥ de 4 à 6 ans.",
    source: "Enquête TokyoDev 2026",
    lien: "https://www.tokyodev.com/articles/software-developer-salaries-in-japan",
    verifie: VERIFIE,
  },
  {
    titre: "Salaire moyen : 5,4 millions de yens par an",
    texte: "Pour l'ensemble des ingénieurs logiciels au Japon, 3,7 M¥ sans expérience et 4,5 M¥ de 1 à 4 ans. Cette population n'est pas celle de TokyoDev : les deux chiffres ne se comparent pas directement.",
    source: "Ministère japonais du Travail 2025, cité par TokyoDev",
    lien: "https://www.tokyodev.com/articles/software-developer-salaries-in-japan",
    verifie: VERIFIE,
  },
];
