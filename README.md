<h1>
  <a href="https://lucas-troteseil.fr">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/readme/banniere-sombre.webp">
      <img src="docs/readme/banniere-clair.webp" width="100%" alt="Lucas Troteseil, chef de projet Data / IA et développeur web, en équilibre sur une slackline verte. 29 projets déployés, 4 marques e-commerce, +40 % de trafic organique, 100/100 au score PageSpeed.">
    </picture>
  </a>
</h1>

En alternance chez Groupe NOVI et en Master Data & IA à Nexa, je soutiens des marques e-commerce dans leur performance web : SEO technique, Core Web Vitals, automatisation et IA appliquée.

Ce dépôt contient le code de mon portfolio, en ligne sur **[lucas-troteseil.fr](https://lucas-troteseil.fr)**.

[Mes projets](https://lucas-troteseil.fr/projects) · [Mon parcours](https://lucas-troteseil.fr/about) · [Mon CV](https://lucas-troteseil.fr/cv) · [Me contacter](https://lucas-troteseil.fr/#contact)

## La ville du Groupe Novi

<p><a href="https://lucas-troteseil.fr/ville"><img src="public/images/projects/ville-groupe-novi/panorama-soir-2464.webp" width="100%" alt="La place de la ville en 3D, le soir : une fontaine, des boutiques décorées pour Noël et une aurore boréale"></a></p>

Une ville en 3D dans le navigateur, sur ordinateur comme sur téléphone. On y visite les boutiques de quatre marques, on prend leurs vrais produits en main, on cherche une envie avec ses mots, on demande conseil à un vendeur IA, par écrit ou au micro, et on croise les autres visiteurs. La ville existe aussi [en anglais](https://lucas-troteseil.fr/ville/en/).

**[Jouer](https://lucas-troteseil.fr/ville)** · [Lire l'étude du projet](https://lucas-troteseil.fr/projects/ville-groupe-novi) · [L'article sur la ville](https://lucas-troteseil.fr/blog/ville-3d-groupe-novi-marques-navigateur) · [L'article sur les voix, la recherche et le micro](https://lucas-troteseil.fr/blog/voix-recherche-micro-ville-3d) · [Comprendre le code](docs/ville/README.md)

## Dans le site

| Page | Ce qu'on y trouve |
|---|---|
| [Projets](https://lucas-troteseil.fr/projects) | Mes réalisations, à filtrer, avec une page pour chacune |
| [Saito](https://lucas-troteseil.fr/saito) | Mes extensions gratuites et open source pour WordPress et PrestaShop |
| [Blog](https://lucas-troteseil.fr/blog) | Retours d'expérience sur le SEO, la performance et l'IA, et un forum |
| [Formations](https://lucas-troteseil.fr/formations) | Les formations que je propose |
| [Boîte à outils](https://lucas-troteseil.fr/outils) | Les outils que j'utilise, quand et comment |
| [Miroir d'essayage](https://lucas-troteseil.fr/essayage) | Le maquillage Jozz Beauty essayé en direct, sans envoyer d'image |

Un espace d'administration privé permet de modifier les textes, de rédiger les articles et de suivre des statistiques anonymes.

## Direction artistique

<p><img src="docs/readme/palette.webp" width="100%" alt="Les cinq couleurs du site dans leurs proportions : beaucoup de noir, du blanc, deux verts et une touche d'ambre"></p>

Le vert du site est celui de ma slackline. La sangle sort de la photo d'accueil et devient le fil de chaque page.

| Couleur | Code | Usage |
|---|---|---|
| Noir | `#09090B` | Le fond du thème sombre |
| Blanc | `#FAFAFA` | Les textes sur fond noir |
| Vert vif | `#10B981` | La ligne |
| Vert | `#047857` | Les boutons et le sceau |
| Ambre | `#FBBF24` | Un détail par page |

- **La ligne** traverse la page d'un bord à l'autre et plie sous ce qui compte. Il n'y en a qu'une par page.
- **Archivo**, en version large, sert aux titres et aux chiffres. **Geist** sert à tout le reste.
- **Les photos** gardent leurs couleurs naturelles : un seul sujet et beaucoup d'air autour.

## Technique

| Rôle | Outils |
|---|---|
| Site | Next.js 16 (App Router), React 19, TypeScript strict |
| Style et animations | Tailwind CSS v4, Framer Motion, next-themes |
| Jeu 3D | Three.js, GLSL, lumière calculée dans Blender, Web Audio, WebRTC |
| IA de la ville | Gemma (vendeurs), Whisper (micro) et bge-m3 (recherche) sur Workers AI ; Chatterbox pour les voix, enregistrées d'avance |
| Hébergement | Cloudflare Workers avec OpenNext, D1, Durable Objects, Workers AI |
| Formulaires et e-mails | Zod, Turnstile, Resend |
| Tests | Vitest, Playwright, Storybook |

### Organisation du code

```text
content/
├── site/           Textes du site en JSON : profil, projets, parcours, CV…
├── blog/           Articles en Markdown
├── docs/           Documentation des extensions Saito
└── images/         Photos envoyées depuis l'administration
public/
├── ville/          Le jeu 3D
└── essayage/       Le miroir d'essayage
src/
├── app/            Pages et routes d'API
├── components/     Sections de page et composants partagés
├── data/           Lecture et typage des textes de content/site
├── lib/            Contenus, e-mails, forum, statistiques, tâches programmées
└── salon/          Serveur du multijoueur
tests/e2e/          Parcours testés dans un vrai navigateur
worker.ts           Entrée Cloudflare : site, salon et tâches programmées
```

### Lancer le site

Il faut Node.js 22.12 ou plus récent.

```bash
git clone https://github.com/Lucas-tsl/portfolio-lucas.git
cd portfolio-lucas
npm install
npm run dev
```

Le site s'ouvre sur [localhost:3000](http://localhost:3000). Les pages publiques n'ont besoin d'aucun réglage. Pour essayer aussi les services Cloudflare (base de données, salon multijoueur), utiliser `npm run preview`.

| Commande | Effet |
|---|---|
| `npm run build` | Build de production, à passer sans erreur avant tout merge |
| `npm run lint` | Contrôle du code |
| `npm test` | Tests unitaires et Storybook |
| `npm run test:e2e` | Tests dans le navigateur, après un build |
| `npm run preview` | Build Cloudflare et aperçu local du Worker |
| `node scripts/readme-visuels.mjs` | Recrée la bannière et la palette de ce README |

<details>
<summary><strong>Écrire un article</strong></summary>

<br>

Un article est un fichier Markdown dans `content/blog/`. Il se rédige aussi depuis l'administration.

```md
---
title: "Titre de l'article"
summary: "Résumé affiché sur le blog"
description: "Description pour les moteurs de recherche"
category: "SEO / Performance"
tags: ["seo", "performance"]
publishedAt: "2026-05-12"
status: "Publié"
---

Contenu en Markdown…
```

</details>

<details>
<summary><strong>Mettre en ligne</strong></summary>

<br>

Chaque push sur `main` met le site en ligne avec Cloudflare Workers Builds. Les autres branches reçoivent une adresse de test.

- `npm run cf:deploy` est la commande de déploiement de Workers Builds. Elle met en ligne, puis signale à IndexNow (Bing…) les pages dont la date a changé.
- `npm run deploy` déploie à la main.
- `node scripts/indexnow.mjs --all` signale toutes les pages à la main.

Les secrets se règlent dans Cloudflare : Workers, portfolio-lucas, Settings, Variables and Secrets.

| Secret | Rôle |
|---|---|
| `RESEND_API_KEY` | Envoi des e-mails |
| `CONTACT_EMAIL` | Adresse qui reçoit les demandes |
| `TURNSTILE_SECRET_KEY` | Protection des formulaires contre les robots |
| `ADMIN_SESSION_SECRET` | Connexion à l'administration, 32 caractères minimum |
| `GITHUB_CONTENU_TOKEN` | Publication depuis l'administration : jeton « fine-grained » limité à ce dépôt, avec la seule permission Contents en lecture et écriture |

**Connexion à l'administration.** Une clé d'accès (Touch ID, empreinte du téléphone, Windows Hello) s'ajoute dans `/admin/securite`. Dès la première clé, le lien par e-mail ne suffit plus : il faut aussi un code de secours. Si tout est perdu, vider la table `admin_cles` dans la console D1 de Cloudflare rétablit la connexion par e-mail seul.

**Sauvegarde.** `tools/sauvegarde/sauvegarde.ps1` copie chaque lundi la base et le code sur un PC Windows. Les étapes sont en tête du fichier.

</details>

## Me contacter

Je suis disponible pour des projets, et je cherche un poste à partir de septembre 2027, à la fin de mon Master.

[contact@lucas-troteseil.fr](mailto:contact@lucas-troteseil.fr) · [LinkedIn](https://www.linkedin.com/in/lucas-tsl/) · [WordPress.org](https://profiles.wordpress.org/lucastsl/)

<br>

<p><img src="public/signature/sceau.png" width="56" alt="Sceau LT de Lucas Troteseil"></p>

*Je signe ce que je fabrique.*
