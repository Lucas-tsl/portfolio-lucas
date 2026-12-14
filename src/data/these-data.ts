/**
 * Thèse professionnelle du Mastère 2 Data & IA (Nexa Digital School, 2026-2027).
 * Sujet retenu le 14/12/2026 : prédiction de l'abandon de panier intégrée à Navi.
 * Structure, livrables et compétences : guide des évaluations certificatives (V2 30/09/2026)
 * et référentiel RNCP 37137. Les dates de phase sont un plan de travail, pas des dates de l'école.
 */

export const THESE_SUJET = {
  titre: "Navi Predict : prédire et réduire l'abandon de panier par l'IA dans un groupe e-commerce multi-marques",
  entreprise: "Groupe NOVI (Bordeaux) : Les Senteurs Gourmandes, Jozz Beauty et Pur Eden sur WordPress / WooCommerce, Physiomins sur PrestaShop",
  ecole: "Nexa Digital School, Bordeaux (Darwin)",
  mission: "Chef de projet Data / IA en alternance",
  problematique:
    "Comment un modèle d'apprentissage supervisé, intégré au parcours d'achat de quatre boutiques WooCommerce et PrestaShop, peut-il anticiper les abandons de panier et déclencher des relances utiles, tout en respectant le consentement des visiteurs (RGPD, Consent Mode V2), l'accessibilité et le cadre de l'AI Act ?",
  contexte: [
    "Le Groupe NOVI exploite quatre boutiques en ligne sur deux CMS différents : Les Senteurs Gourmandes, Jozz Beauty et Pur Eden sur WordPress avec WooCommerce, Physiomins sur PrestaShop. Une part importante des paniers créés n'aboutit jamais à une commande, sans que l'on sache lesquels auraient pu être sauvés ni comment.",
    "Les relances actuelles sont génériques : elles touchent tout le monde de la même façon, ou personne. Elles ne tiennent compte ni du profil de la session, ni du risque réel d'abandon.",
    "Le plugin Navi, déjà en production sur deux boutiques, possède un module panier : c'est le point d'intégration naturel pour afficher une aide ou une relance au bon moment.",
    "Ce sujet prolonge mon projet de M1, qui a validé toute la chaîne de prédiction sur des données simulées. La thèse passe aux données réelles, à l'intégration dans le parcours d'achat et à la mesure de l'effet des relances.",
  ],
  sousQuestions: [
    "Quelles données de session et de commande sont disponibles, de quelle qualité, et dans quelles limites de consentement ?",
    "Quels signaux (parcours, temps, appareil, montant, source, marque) prédisent un abandon de panier ?",
    "Quel modèle supervisé offre le meilleur compromis entre performance, explicabilité, coût et temps de réponse ?",
    "Quelle action déclencher selon le score, et comment mesurer son effet réel sur les commandes récupérées ?",
    "Comment industrialiser la solution pour d'autres e-commerçants via les extensions Saito et Navi ?",
  ],
  objectifs: [
    { objectif: "Prédire le risque d'abandon d'un panier", indicateur: "AUC-ROC et rappel sur la classe « abandon »", cible: "À fixer après la baseline (repère : AUC ≥ 0,75)" },
    { objectif: "Répondre en temps réel dans le parcours", indicateur: "Latence de l'API de prédiction", cible: "< 200 ms au 95e centile" },
    { objectif: "Récupérer des paniers", indicateur: "Taux de paniers récupérés, groupe test vs groupe témoin", cible: "À fixer avec le commanditaire" },
    { objectif: "Rester conforme et accessible", indicateur: "Registre RGPD, contrôle RGAA/WCAG de l'interface", cible: "0 non-conformité bloquante" },
  ],
  solution: [
    "Données : export GA4 vers BigQuery (événements de session), commandes et paniers WooCommerce et PrestaShop, unifiés dans une base PostgreSQL.",
    "Modèle : classification supervisée (abandon oui/non). Comparaison régression logistique, forêt aléatoire et gradient boosting, avec optimisation des hyperparamètres.",
    "Application : API FastAPI qui sert le modèle, appelée par le module panier de Navi, et back-office accessible (scores, relances, monitoring).",
    "Éthique : information de l'utilisateur sur l'usage de l'IA, prédiction seulement si consentement, explicabilité des scores, validation humaine des scénarios de relance.",
  ],
};

export type Statut = "Fait" | "En cours" | "À faire";

export interface Tache {
  titre: string;
  statut: Statut;
  competences: string;
}

export interface Phase {
  id: string;
  nom: string;
  debut: string;
  fin: string;
  objectif: string;
  partie: string;
  jalon?: string;
  taches: Tache[];
}

export const THESE_PHASES: Phase[] = [
  {
    id: "p0",
    nom: "Sprint 0 · Cadrage",
    debut: "2026-12-14",
    fin: "2026-12-31",
    objectif: "Valider le sujet, la problématique et l'accès aux données avec le tuteur.",
    partie: "Partie 1 (début)",
    jalon: "Cadrage de la thèse : entreprise, marché, problématique (fin décembre)",
    taches: [
      { titre: "Choisir le sujet et rédiger la problématique", statut: "Fait", competences: "C1.1" },
      { titre: "Faire valider le sujet et l'accès aux données par le tuteur NOVI", statut: "À faire", competences: "C1.1, C5.5" },
      { titre: "Activer l'export GA4 vers BigQuery sur les 4 boutiques (l'historique ne démarre qu'à l'activation)", statut: "À faire", competences: "C1.2, C1.6" },
      { titre: "Présenter l'entreprise, la mission et le PESTEL", statut: "À faire", competences: "C1.1" },
      { titre: "Analyser le marché et 3 concurrents (2 directs, 1 indirect)", statut: "À faire", competences: "C1.1, C5.1" },
      { titre: "Rédiger le cahier des charges et le faire valider", statut: "À faire", competences: "C1.1, C1.4" },
      { titre: "Mettre en place l'outil de suivi (GitHub Projects, backlog, Kanban)", statut: "À faire", competences: "C4.1" },
    ],
  },
  {
    id: "p1",
    nom: "Sprint 1-2 · Audit des données et veille",
    debut: "2027-01-04",
    fin: "2027-02-14",
    objectif: "Inventorier et auditer les données, choisir le scénario de solution.",
    partie: "Partie 1 (fin)",
    jalon: "Études de cas BC1, BC2 et jeux de rôle BC1, BC4 (25 au 27/01)",
    taches: [
      { titre: "Inventaire des sources (tableau : origine, format, volumétrie, données personnelles…)", statut: "À faire", competences: "C1.2" },
      { titre: "Audit qualité (manquants, doublons, biais de consentement) et cartographie des flux", statut: "À faire", competences: "C1.2, C1.8" },
      { titre: "Dispositif de veille IA, réglementaire (AI Act, RGPD, CNIL) et sectorielle", statut: "À faire", competences: "C1.3, C4.12, C3.7" },
      { titre: "Au moins 2 scénarios (règles métier vs ML vs service d'IA) et grille pondérée", statut: "À faire", competences: "C1.4, C1.5" },
      { titre: "Premier jet du registre RGPD et analyse avec le DPO / juriste", statut: "À faire", competences: "C1.5, C2.1" },
      { titre: "Équipe projet, RACI et plan de communication (adaptations handicap)", statut: "À faire", competences: "C4.2, C4.3, C4.4, C4.7" },
      { titre: "Budget prévisionnel et tableau de bord projet", statut: "À faire", competences: "C4.8, C4.11" },
    ],
  },
  {
    id: "p2",
    nom: "Sprint 3-5 · Données et modélisation",
    debut: "2027-02-15",
    fin: "2027-03-31",
    objectif: "Construire le jeu de données, explorer, entraîner et comparer les modèles.",
    partie: "Partie 2",
    jalon: "Exploration des données et modélisation (mars)",
    taches: [
      { titre: "Pipeline BigQuery + WooCommerce + PrestaShop vers PostgreSQL, dictionnaire de données", statut: "À faire", competences: "C1.6, C1.7, C1.9" },
      { titre: "Optimiser la base (types, index) et mesurer le gain sur les requêtes", statut: "À faire", competences: "C1.10, C2.1" },
      { titre: "Analyse exploratoire, statistiques et visualisations", statut: "À faire", competences: "C2.3, C2.4" },
      { titre: "Préparation, encodage, découpage entraînement / validation / test", statut: "À faire", competences: "C3.1, C3.2" },
      { titre: "Baseline puis 3 modèles comparés, optimisation des hyperparamètres", statut: "À faire", competences: "C3.3, C3.4, C3.5" },
      { titre: "Documenter les choix techniques et les indicateurs de monitoring", statut: "À faire", competences: "C2.7, C2.8" },
      { titre: "Rédiger la charte éthique du projet", statut: "À faire", competences: "C4.6" },
    ],
  },
  {
    id: "p3",
    nom: "Sprint 6-8 · Application et déploiement",
    debut: "2027-04-01",
    fin: "2027-05-31",
    objectif: "Livrer l'API, l'intégration Navi et le back-office, déployés et sécurisés.",
    partie: "Partie 3",
    jalon: "Développement de l'application d'IA (mai)",
    taches: [
      { titre: "Architecture fonctionnelle et technique (schéma)", statut: "À faire", competences: "C3.6" },
      { titre: "API FastAPI de prédiction + intégration au module panier de Navi", statut: "À faire", competences: "C3.6" },
      { titre: "Back-office : tableau de bord des scores et des relances", statut: "À faire", competences: "C2.5, C2.8" },
      { titre: "Déploiement sécurisé (HTTPS, secrets, accès, journaux, sauvegardes)", statut: "À faire", competences: "C2.2, C3.6" },
      { titre: "Contrôle d'accessibilité RGAA/WCAG et corrections", statut: "À faire", competences: "C2.6, C3.6" },
      { titre: "Tests fonctionnels et de sécurité, matrice des risques", statut: "À faire", competences: "C3.6, C3.7" },
      { titre: "Former les équipes marketing et service client à l'outil", statut: "À faire", competences: "C4.9, C5.6" },
    ],
  },
  {
    id: "p4",
    nom: "Sprint 9-10 · Pilote et commercialisation",
    debut: "2027-06-01",
    fin: "2027-07-15",
    objectif: "Mesurer l'effet réel et préparer l'offre pour d'autres e-commerçants.",
    partie: "Parties 4 et 5",
    jalon: "Étude de cas BC3 (14/06) et oral blanc (15/06)",
    taches: [
      { titre: "Pilote sur une boutique : groupe test vs témoin, mesure des paniers récupérés", statut: "À faire", competences: "C2.8, C4.10" },
      { titre: "Suivi du budget réel, écarts et arbitrages, reporting direction", statut: "À faire", competences: "C4.8, C4.10, C4.11" },
      { titre: "Plan d'actions commerciales et scoring des boutiques prospects", statut: "À faire", competences: "C5.1, C5.2" },
      { titre: "3 à 5 échanges réels avec des e-commerçants (Saito / Navi)", statut: "À faire", competences: "C5.3, C5.7" },
      { titre: "Relation contractuelle, accompagnement et fidélisation (projection)", statut: "À faire", competences: "C5.4, C5.8, C5.9" },
    ],
  },
  {
    id: "p5",
    nom: "Rédaction et livrables",
    debut: "2027-07-01",
    fin: "2027-08-22",
    objectif: "Finaliser la thèse de 50 pages, le ZIP technique et le support.",
    partie: "Toutes",
    jalon: "Rendu final le 22/08/2027 à 23h59",
    taches: [
      { titre: "Finaliser les 5 parties, la conclusion et les annexes", statut: "À faire", competences: "Toutes" },
      { titre: "Déclaration d'usage de l'IA générative, contrôle plagiat (≤ 10 %)", statut: "À faire", competences: "" },
      { titre: "ZIP : URL publique, code, dump SQL, configuration, README", statut: "À faire", competences: "C3.6" },
      { titre: "Support de soutenance NOM_PRENOM_PREZ.pdf", statut: "À faire", competences: "C5.7" },
    ],
  },
  {
    id: "p6",
    nom: "Préparation de la soutenance",
    debut: "2027-08-23",
    fin: "2027-09-03",
    objectif: "Répéter la présentation, la démo et le jeu de rôle client BC5.",
    partie: "Soutenance",
    jalon: "Soutenance et jeu de rôle BC5 (03/09/2027)",
    taches: [
      { titre: "Répéter la présentation de 30 min et la démonstration", statut: "À faire", competences: "C5.7" },
      { titre: "Préparer les objections et réclamations client du jeu de rôle", statut: "À faire", competences: "C5.5, C5.7" },
    ],
  },
];

export const THESE_PLAN = [
  { partie: "Partie 1 · Analyser le besoin et cadrer la solution", bloc: "BC1", pages: 13, competences: "C1.1 à C1.4, C4.12", contenu: "Entreprise, PESTEL, 3 concurrents, cahier des charges, audit et cartographie des données, veille, scénarios" },
  { partie: "Partie 2 · Explorer les données et suivre les choix", bloc: "BC2", pages: 6, competences: "C2.7, C2.8", contenu: "Préparation, modèles comparés, choix techniques, indicateurs de monitoring" },
  { partie: "Partie 3 · Développer et déployer l'application d'IA", bloc: "BC3", pages: 10, competences: "C3.6", contenu: "Architecture, développement, déploiement sécurisé, accessibilité, RGPD et risques" },
  { partie: "Partie 4 · Piloter le projet et l'équipe", bloc: "BC4", pages: 11, competences: "C4.1 à C4.4, C4.6 à C4.11", contenu: "Méthode agile, ressources, RACI, charte éthique, formation, tableau de bord, budget, reporting" },
  { partie: "Partie 5 · Commercialiser, accompagner et fidéliser", bloc: "BC5", pages: 8, competences: "C5.1 à C5.4, C5.6 à C5.9", contenu: "Plan commercial, scoring des prospects, contrat, conduite du changement, fidélisation" },
  { partie: "Conclusion", bloc: "", pages: 2, competences: "", contenu: "Résultats, limites, perspectives" },
];

export const THESE_RISQUES = [
  { risque: "Historique de données trop court", cause: "L'export GA4 vers BigQuery ne remonte pas le passé", action: "L'activer dès décembre ; compléter avec les paniers WooCommerce et PrestaShop" },
  { risque: "Biais de consentement", cause: "Seuls les visiteurs qui acceptent les cookies sont mesurés", action: "Le documenter, comparer aux volumes globaux, en faire un point de la partie éthique" },
  { risque: "Accès aux données refusé ou partiel", cause: "Données clients sensibles, validation interne nécessaire", action: "Faire valider le périmètre par le tuteur et le DPO avant janvier ; anonymiser" },
  { risque: "Charge de travail avec l'alternance", cause: "Épreuves de janvier et de juin en parallèle", action: "Sprints courts, rédaction au fil de l'eau, une partie par phase" },
  { risque: "Informations internes rendues publiques", cause: "Cette page est en ligne", action: "N'y publier ni chiffres internes ni données clients" },
];

/** Échéances officielles qui rythment le projet (dates de l'école) et jalons de thèse indicatifs. */
export const THESE_ECHEANCES = [
  { date: "2026-12-31", titre: "Cadrage de la thèse : entreprise, marché, problématique", type: "Jalon thèse", statut: "Indicative" },
  { date: "2027-01-25", titre: "Étude de cas BC1 (7 h)", type: "Épreuve", statut: "Confirmée" },
  { date: "2027-01-26", titre: "Étude de cas BC2 (7 h)", type: "Épreuve", statut: "Confirmée" },
  { date: "2027-01-27", titre: "Jeux de rôle BC1 et BC4", type: "Épreuve", statut: "Confirmée" },
  { date: "2027-03-31", titre: "Exploration des données et modélisation", type: "Jalon thèse", statut: "Indicative" },
  { date: "2027-05-31", titre: "Application d'IA développée", type: "Jalon thèse", statut: "Indicative" },
  { date: "2027-06-14", titre: "Étude de cas BC3 (7 h)", type: "Épreuve", statut: "Confirmée" },
  { date: "2027-06-15", titre: "Oral blanc de soutenance", type: "Épreuve", statut: "Confirmée" },
  { date: "2027-08-22", titre: "Dépôt de la thèse, du ZIP et du support (23h59)", type: "Rendu final", statut: "Confirmée" },
  { date: "2027-09-03", titre: "Soutenance + jeu de rôle client BC5 (90 min)", type: "Soutenance", statut: "Confirmée" },
];

export interface Livrable {
  nom: string;
  format: string;
  echeance: string;
  contenu: string[];
}

/** Tout ce qu'il faut restituer à la fin, d'après le guide des évaluations certificatives (V2 30/09/2026). */
export const THESE_LIVRABLES: Livrable[] = [
  {
    nom: "Dossier de thèse",
    format: "PDF · NOM_PRENOM_PROJET.pdf",
    echeance: "22/08/2027, 23h59",
    contenu: [
      "50 pages (± 10 %) hors annexes, Times New Roman 12, Arial 11 ou Calibri 12, marges 2,5 cm, interligne 1,5 maximum",
      "Page de garde : projet, nom, entreprise, tuteur, promotion, logo Nexa Digital School",
      "Sommaire paginé, glossaire conseillé",
      "Déclaration d'usage de l'IA générative (obligatoire)",
      "5 parties (une par bloc) et une conclusion, voir le plan ci-dessous",
      "Plagiat 10 % maximum, sources citées en note de bas de page (moins de 5 ans)",
    ],
  },
  {
    nom: "Annexes du dossier",
    format: "Dans le PDF, hors décompte",
    echeance: "Avec le dossier",
    contenu: [
      "Partie 1 : dictionnaire de données, cartographie des flux, captures des contrôles, extraits de fiches de veille",
      "Partie 2 : extraits de notebooks commentés",
      "Partie 3 : schéma d'architecture, captures du déploiement, plan de tests, grille d'accessibilité, registre RGPD complet, matrice des risques",
      "Partie 4 : charte éthique complète, tableau de bord et budget détaillés, exemple de rapport à la direction",
    ],
  },
  {
    nom: "ZIP technique",
    format: "ZIP",
    echeance: "22/08/2027, 23h59",
    contenu: [
      "URL publique de l'application",
      "URL du dépôt Git (facultatif)",
      "Code source complet (API, intégration Navi, back-office, notebooks)",
      "Export SQL de la base (dump)",
      "Fichiers de configuration",
      "README : prérequis, installation, identifiants de test, connexion à la base SQL, accès administrateur au back-office, compatibilité multi-navigateur",
    ],
  },
  {
    nom: "Application d'IA déployée",
    format: "Application web en ligne",
    echeance: "Fin mai 2027, puis en ligne jusqu'à la soutenance",
    contenu: [
      "Modèle d'apprentissage supervisé intégré (chargement, prédiction, restitution)",
      "Contrôles de saisie et gestion des erreurs, tests fonctionnels et de sécurité",
      "Déploiement sécurisé : HTTPS, secrets, accès, journalisation, sauvegardes",
      "Accessible (RGAA / WCAG) et conforme RGPD, information de l'utilisateur sur l'IA",
    ],
  },
  {
    nom: "Support de soutenance",
    format: "PDF · NOM_PRENOM_PREZ.pdf",
    echeance: "22/08/2027, 23h59",
    contenu: [
      "Diaporama synthétique pour 30 min de présentation et la démonstration",
      "Version provisoire à présenter à l'oral blanc du 15/06/2027",
    ],
  },
  {
    nom: "Soutenance orale",
    format: "90 min devant le jury",
    echeance: "03/09/2027",
    contenu: [
      "Présentation du projet et démonstration de l'application (30 min)",
      "Questions-réponses sur les choix et les résultats (15 min)",
      "Entretien professionnel sur l'expérience et les compétences (15 min)",
      "Jeu de rôle client BC5 : changement d'environnement, objections, réclamations (30 min)",
    ],
  },
];
