# Règles de travail — Portfolio Lucas Troteseil

## Workflow Git obligatoire

**Ne jamais développer sur `main` directement.**

Pour chaque feature ou fix :
1. `git checkout -b feat/nom` ou `git checkout -b fix/nom`
2. Développer + vérifier en preview
3. **`npm run build`** — build prod complet, zéro erreur avant tout merge
4. `git checkout main && git merge --no-ff feat/nom && git push origin main && git branch -d feat/nom`

> Des bugs de prod ont été introduits car des merges partaient sans vérification du build. `npm run cf:build` reproduit le build Cloudflare (OpenNext) si besoin. Le dev server masque des erreurs que `next build` détecte.

## Contraintes Next.js connues

- `export const runtime` doit être une **string littérale** : `"edge"` ou `"nodejs"`. Jamais une variable importée.
- Les fichiers `opengraph-image.tsx` avec `runtime = "edge"` ne peuvent pas importer `node:fs` ou `node:path`.
- Les fichiers qui lisent le filesystem (via `src/lib/content.ts`) doivent rester en runtime Node.js (pas d'export `runtime`, ou `runtime = "nodejs"`).

## Stack

- Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4
- Framer Motion pour les animations
- Cloudflare Workers via OpenNext (`wrangler.jsonc`) pour le déploiement — Workers Builds automatique sur push main
- URL canonique centralisée dans `src/lib/site.ts` (`BASE_URL`)
- Resend pour les emails
- next-themes pour le thème sombre/clair

## Structure

- `src/app/` — pages App Router (Server Components par défaut)
- `src/components/` — composants partagés et sections
- `content/site/*.json` : tous les textes du site (profil, projets, parcours, CV, formations, FAQ, outils, extensions Saito et leur documentation, mémoire, mastère, titres et boutons de chaque page, menu, pages légales), modifiables depuis `/admin/contenus`. `src/data/*-data.ts` ne fait que les lire et les typer : ne pas y écrire de texte
- Langues : le français est la source, à la racine ; `/en`, `/ja` et `/es` reprennent l'accueil, « À propos », le CV et les projets (`src/components/pages/`, langue en paramètre). `content/traductions/*.json` associe chaque phrase française à sa traduction. Dans le code : `t("…")` (`useLangue` côté client, `traduireEn` côté serveur) et `<Lien>`. Après un texte ajouté ou modifié, `node scripts/traductions.mjs` liste ce qui reste à traduire (affiché en français en attendant) ; `--nettoyer` retire les phrases disparues. Ne jamais embellir une traduction : mêmes niveaux, mêmes titres, mêmes chiffres. CV en PDF par langue : `scripts/cv-pdf.mjs`
- `src/lib/contenus/` : champs du formulaire admin, contrôles et publication (un enregistrement = un commit sur `main`, secret `GITHUB_CONTENU_TOKEN`). Un champ ajouté au JSON doit l'être aussi dans `documents.ts`/`documents-pages.ts`. Texte avec gras, liens ou listes : `<Riche>` et `<Paragraphes>` (`src/components/ui/texte-riche.tsx`) ; `{nombre}` calculé : `remplir`
- Marque Saito « Assemblage » : `public/images/saito/marque/` est écrit par `scripts/saito-marque.mjs` depuis le dossier `marque/` du dépôt `saito-hub`, ne pas y toucher à la main. Une extension sans icône dans la marque affiche le S de Saito
- Photos envoyées depuis l'admin : JPEG dans `content/images/`, convertis en WebP et AVIF par `scripts/photos-envoyees.mjs` avant chaque build (`public/images/envois/`, non versionné). Brouillons d'articles : base D1 (`src/lib/contenus/brouillons.ts`), jamais sur GitHub, le dépôt est public
- `public/cv.pdf` : créé avant chaque build par `scripts/cv-pdf.mjs` à partir de `content/site/cv.json`, non versionné
- Tâches programmées : `triggers` de `wrangler.jsonc` → `scheduled` de `worker.ts` → `/api/taches/<nom>` signé (`src/lib/taches.ts`). `surveillance` alerte Lucas par e-mail si une publication n'arrive pas en ligne, `resume` lui envoie les visites et demandes de la semaine le lundi
- `src/components/admin/` : barre « Modifier cette page » affichée sur le site à Lucas connecté. Les pages publiques restent statiques et identiques pour tous ; la session est vérifiée par `/api/admin/*`. Nouvelle page modifiable : l'ajouter dans `src/lib/contenus/pages.ts`. Stylos sur les éléments (`stylos.tsx`) : poser `{...modif("document", …)}` (`src/lib/contenus/reperes.ts`) sur tout nouvel élément qui affiche un texte de `content/site`, `reperes.test.ts` vérifie que chaque repère mène à un contenu
- Outils personnels de Lucas (`/admin/outils`) : liste dans `src/lib/outils-perso/outils.ts`, champs décrits une fois dans `src/lib/outils-perso/` (formulaire et contrôle), données dans la table D1 `outils_perso` (`stockage.ts`), pages bâties sur `PageOutil` et `useDonnees`. SMIC et taux à mettre à jour dans `contrat.ts` et `simulateur-logement.ts`. Exemples fictifs seulement dans le code : ne jamais y écrire ses vrais chiffres, le dépôt est public
- Courses (`/admin/outils/courses`) : recettes, articles et prix estimés dans `src/lib/outils-perso/recettes.ts`, menus et liste calculés par `courses.ts`. Le site du drive refuse la navigation automatique : la liste y est saisie à la main
- TOEIC (`/outils/toeic` pour tous, résultats dans le navigateur ; `/admin/outils/toeic` pour Lucas, résultats en base) : même écran, `src/components/toeic/entrainement-toeic.tsx` ; questions et vocabulaire dans `src/lib/outils-perso/toeic/*.json`, conseils dans `conseils.ts`, calculs dans `toeic.ts`. Une question d'écoute ajoutée demande sa voix (`tools/toeic/voix.py`), `toeic.test.ts` le rappelle. Aucune question officielle d'ETS : le dépôt est public. Une partie des questions et les photos viennent d'un dépôt sous licence MIT (`LICENCE-questions.txt`, à garder)
- Épargne (`/admin/outils/epargne`) : calculs dans `src/lib/outils-perso/epargne.ts`, placements, conseils et cas sourcés dans `epargne-reperes.ts` (cas publics résumés sans pseudonyme). À revoir chaque 1er février et 1er août (taux), et au printemps (plafonds du LEP)
- Fiches de paie en PDF (`/admin/outils/paie`) : lues dans le navigateur avec pdfjs-dist (`lire-pdf.ts`), montants repérés par `src/lib/outils-perso/fiche-pdf.ts`. Le fichier et son texte ne doivent jamais partir vers le serveur. pdfjs reste hors du paquet du Worker (import conditionnel)
- Connexion à l'admin : `src/lib/admin-auth.ts` (lien par e-mail, session) et `src/lib/admin-cles.ts` (clés d'accès, codes de secours). Toute action qui touche aux clés passe par `peutChanger` (`src/app/admin/securite/actions.ts`)
- `src/lib/portfolio-stats.ts` : statistiques anonymes (table D1 `portfolio_stats`, totaux par jour, 13 mois). Les visites de Lucas ne sont comptées ni ici, ni dans la ville, ni par Cloudflare : `visiteDeLucas` (`admin-auth.ts`) et `REPERE_APPAREIL` reconnaissent tout navigateur déjà connecté à l'admin
- Veille Saito (`/saito/veille`, `content/site/veille.json`) : tableau de compatibilité et un bulletin par mois, le plus récent en haut. Lucas relit chaque bulletin avant sa mise en ligne. Une faille d'un module Saito n'y figure qu'une fois corrigée, et pas avant non plus dans un commit ou une pull request : le dépôt est public
- `src/lib/content.ts` — lecture des fichiers Markdown (blog)
- `content/blog/` — articles en Markdown. Extrait sonore : `<audio controls preload="none" src="/audio/blog/…" aria-label="…"></audio>`
- `src/lib/og-image.tsx` — template partagé pour les OG images
- `/demos` (démos des boutiques en 3D) n'est pas dans ce dépôt : c'est un Worker à part, `portfolio-demos`, posé sur la route `lucas-troteseil.fr/demos/*` et tenu dans le dépôt privé `pilotage-mac` (`docker/creation-test/demo-worker`). Il ne sert ses fichiers qu'à Lucas connecté, en demandant à `/api/admin/session` si la session est valable. Ici : la page `/admin/demos` qui y mène et l'interdiction dans `robots.ts`. Ne jamais copier ces fichiers dans `public/` : le dépôt est public

## Ville du Groupe Novi

Avant de toucher à `public/ville` ou `public/essayage`, lire `docs/ville/README.md` (architecture, données, vérifications, pièges).

- Nouveau code du jeu : un module dans `public/ville/js/`, pas dans `index.html`.
- Produits, prix, rangement, conseils et looks sont des données JSON : ne pas les écrire en dur.
- La ville en anglais (`/ville/en/`) est fabriquée à partir du français par `tools/ville/anglais/generer.mjs` : tout nouveau texte demande sa traduction dans ce dossier, `ville-anglais.test.ts` le rappelle.
- Nouvelle phrase dite ou nouveau produit : l'enregistrer avec `tools/ville/voix.py` (et `tools/ville/anglais/voix.py`), `ville-voix.test.ts` le rappelle.
- Après un changement visuel : regarder les planches de `tools/ville/voir.py`. Après un changement de rayon : lancer `tools/ville/portee.py`.
- Ne merger la ville sur `main` qu'avec l'accord explicite de Lucas : le merge met en ligne.
