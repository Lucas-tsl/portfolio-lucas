---
title: "Deux automatisations internes, deux contraintes non négociables"
summary: "Un monitoring qui surveille un tunnel de commande en production, une extension qui affiche des fiches produit : retour sur deux outils internes développés pour le Groupe NOVI, et la règle de sécurité qui a guidé chacun."
seoTitle: "Deux automatisations internes et leurs garde-fous"
description: "Un monitoring de tunnel de commande et une extension Chrome : deux outils internes et la règle de sécurité de chacun."
category: "Automatisation"
tags: ["automatisation", "playwright", "typescript", "google-sheets", "outillage-interne"]
publishedAt: "2026-08-14"
updatedAt: "2026-12-29"
status: "Publié"
---

Deux automatisations, deux besoins différents — surveiller un tunnel de commande, afficher une fiche produit — mais un même point commun dans la façon dont je les ai conçues : chacune part d'une contrainte de sécurité ou de fiabilité posée *avant* d'écrire la première ligne de logique métier, pas ajoutée après coup.

## LSG Checkout Monitor : la règle qui a défini toute l'architecture avant le premier test

Ce projet a commencé par une question inhabituelle, posée avant tout code : *peut-on tester un tunnel de commande en production sans jamais risquer un vrai paiement ?*

La réponse a déterminé toute l'architecture. Le compte marchand Sogecommerce de lessenteursgourmandes.fr n'a pas de mode test séparé de la clé de production — le site tourne en production pour de vrais clients. Un scénario de monitoring qui irait jusqu'au bout du paiement mettrait donc en jeu de l'argent réel à chaque exécution automatisée.

La règle posée dès le départ, non négociable : **le monitoring automatisé s'arrête volontairement à la redirection vers la passerelle de paiement**, jamais après.

```typescript
// Le test réussit si la redirection Sogecommerce a bien lieu —
// preuve que panier, checkout, livraison et Colissimo fonctionnent.
// Aucun champ de carte n'est rempli ni soumis.
await page.waitForURL(/sogecommerce/);
```

Avant d'écrire le moindre sélecteur, une reconnaissance en lecture seule du site a permis de confirmer, sans jamais saisir de donnée personnelle ni passer commande, que le checkout utilisait le WooCommerce Blocks Checkout (React) plutôt que le shortcode classique, que le point relais Colissimo s'affichait dans une modale avec une carte Leaflet plutôt qu'un iframe tiers, et que l'identifiant de la passerelle de paiement était `sogecommercestd`.

Deux scénarios (point relais, livraison à domicile) tournent chaque jour ouvré via GitHub Actions. Après chaque run, la commande "en attente de paiement" que WooCommerce a créée juste avant la redirection est retrouvée par l'email de test fixe et **annulée automatiquement** via l'API REST, avec une note explicative — le tunnel de commande de production n'accumule jamais de commandes de test orphelines. Un email de statut part à chaque exécution, succès ou échec.

Une vérification manuelle complète, avec une vraie carte temporaire, reste possible via `npm run recon` — mais c'est une action humaine et occasionnelle, jamais quelque chose que le cron fait pour moi.

## Fiche Produit Dotations : aucun secret dans l'extension que l'on partage

*Section mise à jour le 10 décembre 2026 pour la version 2.4 de l'extension.*

Le besoin : l'outil de dotations n'affiche que des désignations abrégées (« ADGH », « LVEB »…), sans aucune information sur le parfum. Pour choisir un parfum pour un collaborateur, l'équipe devait chercher chaque référence ailleurs, marque par marque. L'extension ajoute dans l'outil une recherche instantanée (touche « / »), une fiche parfum au clic (famille olfactive, notes de tête, de cœur et de fond, saisons, occasions, parfums proches) et le stock relevé dans le portail, avec sa date.

La première version reposait sur une base générée une fois par trimestre par un script qui interrogeait l'API Anthropic, puis embarquée dans l'extension sous forme de fichier JSON. Elle évitait déjà de distribuer une clé API à toute l'équipe, mais chaque mise à jour du catalogue imposait de republier l'extension et de la réinstaller chez tout le monde.

La version actuelle garde la même règle et la pousse plus loin : **l'extension que l'on partage ne contient aucun secret et ne sait pas écrire**.

- **Lecture seule pour l'équipe** : le catalogue, les stocks et les fiches parfums vivent dans un Google Sheet. L'extension le relit toutes les 6 heures (ou à la demande), garde les dernières données valides en cache et se rabat sur une copie embarquée si le Sheet ne répond pas. Le catalogue évolue sans republier l'extension.
- **Deux versions, un seul code** : un script de build produit une version « client », à partager, et une version « admin ». La version client ne contient ni la page de réglages, ni le scan du portail, ni le code d'écriture.
- **Une seule porte d'écriture** : les stocks relevés dans le portail partent vers le Sheet par un petit script Google Apps Script, qui n'accepte que les envois accompagnés d'une clé tirée au hasard dans le navigateur de l'administrateur. Cette clé n'apparaît ni dans le code, ni dans le dépôt.
- **Aucun appel d'API à l'usage** : la correspondance entre une désignation abrégée et le vrai nom du parfum se fait dans le navigateur, à partir d'une table d'alias.

Le relevé des stocks est lui aussi automatisé : quand le mail d'ouverture de la période de dotation arrive, le script Google prévient l'administrateur, et le scan complet du portail se lance à sa prochaine visite. L'équipe reçoit les stocks à jour à l'actualisation suivante.

## Le fil commun

Ces deux outils n'ont presque rien en commun techniquement — TypeScript, [Playwright](https://playwright.dev/) et GitHub Actions pour l'un, une extension Chrome, un Google Sheet et Apps Script pour l'autre. Ce qu'ils partagent, c'est la méthode : identifier la contrainte qui ne doit jamais céder — l'arrêt avant paiement, aucun secret dans l'outil que l'on partage — et concevoir toute l'architecture autour, avant d'optimiser quoi que ce soit d'autre.

---

Ces deux projets sont des outils internes développés pour le Groupe NOVI, à dépôt privé. Chaque fiche détaille le contexte, les choix techniques et les résultats : [LSG Checkout Monitor](/projects/lsg-checkout-monitor) et [Fiche Produit Dotations](/projects/fiche-produit-dotations).
