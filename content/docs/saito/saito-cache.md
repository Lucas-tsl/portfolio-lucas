---
title: Saito Cache — documentation
summary: Installer Saito Cache, le tester sur un seul navigateur, puis l'activer pour tous ; migrer depuis Physio Cache.
---

## Installation

1. Téléchargez `saitocache.zip`, toujours la dernière version publiée ([dépôt GitHub](https://github.com/Lucas-tsl/saito-cache-prestashop)).
2. Dans **Modules > Gestionnaire de modules > Installer un module**, envoyez le zip. Le module s'installe en mode **Désactivé**.

Compatible PrestaShop 1.7.1 à 8.x et PHP 7.1 à 8.1. Aucun override, aucune modification du cœur : le module utilise deux hooks natifs, `actionDispatcherBefore` pour servir une page et `actionOutputHTMLBefore` pour l'enregistrer.

## Tester avant d'activer

1. Dans **Personnaliser > Saito > Saito Cache** (ou **Configurer** depuis le gestionnaire de modules) : mode **Test** > Enregistrer, puis cliquez sur **Activer le mode test sur ce navigateur** : seul ce navigateur utilise le cache.
2. Sur la boutique, déconnecté et panier vide, ouvrez les outils de développement > Réseau. L'en-tête `X-Saito-Cache` doit passer de `MISS` à `HIT` au rechargement. Une page non concernée renvoie `BYPASS` avec la raison (panier non vide, paramètre d'URL…).
3. Vérifiez l'ajout au panier, la connexion, les filtres, les formulaires, le bandeau cookies et le mobile, puis passez en mode **Actif**.

En mode Actif, un employé connecté au back-office n'est jamais servi depuis le cache : pour constater le cache, utilisez une fenêtre de navigation privée. En cas de problème, **Désactivez** le module : le cache est vidé immédiatement.

## Ce qui n'est jamais mis en cache

- visiteur connecté ou panier non vide ;
- requêtes autres que GET, requêtes AJAX ;
- paramètres d'URL inconnus (filtres, recherche, aperçus) ;
- pages affichant un message (erreur, confirmation) ;
- réponses autres que 200 ;
- boutique en maintenance, mode debug, profilage ;
- employé connecté au back-office (en mode Actif).

Les paramètres publicitaires (`utm_*`, `gclid`, `fbclid`, `msclkid`…) sont ignorés pour la clé : la page en cache est servie, mais une page vue avec ces paramètres n'est jamais enregistrée.

## Vidage automatique

Le cache se vide à la création, la modification ou la suppression d'un produit, d'une déclinaison, d'une catégorie, d'un prix spécifique, d'une règle de prix catalogue, d'une page CMS, d'une marque, d'un fournisseur, d'une image, d'un contenu Creative Elements ou d'un article de blog, quand un produit passe en rupture de stock, et avec le bouton « Vider le cache » de PrestaShop. Une durée de vie maximale (30 minutes par défaut) couvre les changements datés : début et fin de promotion, retour en stock.

## Venir de Physio Cache

Saito Cache est le nouveau nom de Physio Cache (versions 1.0.x). Le nom technique change (`physiocache` devient `saitocache`) : PrestaShop le voit comme un nouveau module.

1. Installez Saito Cache **sans désinstaller Physio Cache**. Il reprend le mode, la durée de vie, les pages concernées et le secret du mode Test, puis passe Physio Cache en mode Désactivé : les deux caches ne servent jamais de pages en même temps.
2. Vérifiez l'en-tête `X-Saito-Cache`, qui remplace `X-Physio-Cache`.
3. Désinstallez Physio Cache.

Le cookie du mode Test change de nom : sur chaque navigateur de test, cliquez à nouveau sur **Activer le mode test sur ce navigateur**.

## Limites connues

- Les visites servies depuis le cache ne passent pas par PrestaShop : elles ne sont pas comptées par le module de statistiques natif, et les événements envoyés côté serveur par certains modules (API de conversion) ne partent pas. Les outils JavaScript (Google Analytics, Tag Manager, pixels) fonctionnent normalement.
- Un module qui affiche côté serveur un contenu propre au visiteur sans connexion ni panier (par exemple un bandeau cookies calculé en PHP) doit être vérifié en mode Test.
- Après une modification des réglages de la boutique ou des modules, cliquez sur « Vider le cache ».

## Questions fréquentes

**Quels gains attendre ?**
Sur la boutique d'origine (PrestaShop 1.7.7.5), les pages passent de 1 à 2 secondes à environ 0,1 seconde pour les visiteurs servis depuis le cache, soit 10 à 20 fois plus vite. Le contexte et la méthode sont détaillés dans l'article [Diviser par 15 le temps de réponse d'une boutique PrestaShop](/blog/physio-cache-prestashop-temps-de-reponse).

**Le module est-il testé ?**
38 scénarios simulent des requêtes (mise en cache, exclusions, paramètres publicitaires, variantes mobile, modes, expiration, vidage) et 13 vérifications contrôlent l'installation et la reprise de Physio Cache. Ils tournent sur PHP 7.1 à 8.1 à chaque envoi.
