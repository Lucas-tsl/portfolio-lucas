---
title: "Diviser par 15 le temps de réponse d'une boutique PrestaShop, sans module payant ni accès serveur"
summary: "Lighthouse à 55, serveur à 2 secondes, 1 100 requêtes SQL par page : comment j'ai d'abord allégé le front de Physiomins, puis conçu Physio Cache, un cache de pages gratuit pour PrestaShop 1.7, et ce que la recette réelle m'a appris."
seoTitle: "PrestaShop 15 fois plus rapide avec un cache gratuit"
description: "Lighthouse à 55 et 1 100 requêtes SQL par page : le front allégé, puis un cache de pages gratuit pour PrestaShop, sans accès au serveur."
category: "SEO / Performance"
tags: ["prestashop", "performance", "cache", "core-web-vitals", "php"]
publishedAt: "2026-12-09"
status: "Publié"
---

> **Mise à jour du 10 décembre 2026** : Physio Cache s'appelle désormais [Saito Cache](/saito/saito-cache) (version 2.0.0) et rejoint la [gamme Saito](/saito). Le fonctionnement décrit ici est inchangé ; l'en-tête de diagnostic devient `X-Saito-Cache`, et Saito Cache reprend automatiquement les réglages de Physio Cache.

Physiomins tourne sous PrestaShop 1.7.7.5 et PHP 7.3, avec un thème et le constructeur de pages Creative Elements. En décembre 2026, l'audit de performance donnait des chiffres sans appel : **55/100** sur Lighthouse mobile pour l'accueil, un LCP de **8,5 secondes**, et un serveur qui mettait **1,6 à 2,8 secondes** à répondre avant même d'envoyer le premier octet.

Deux contraintes cadraient le travail :

- **pas de module payant** possible ;
- **pas d'accès à la configuration du serveur web** : nginx est géré par un prestataire, et le fichier `.htaccess` est ignoré.

Voici les étapes, dans l'ordre où je les ai menées.

## 1. Le front d'abord : les gains les plus faciles

Avant de toucher au serveur, j'ai traité ce qui pesait côté navigateur :

- **Vignettes produits nettoyées** : plus de blocs `<style>` et `<script>` répétés dans chaque carte, des images de 360 px au lieu de 800 px, et des attributs `width` et `height` pour éviter les décalages de mise en page.
- **97 photos produits « PNG déguisées en JPEG »** converties : les vignettes passaient de 50–150 Ko à environ 14 Ko.
- **Préchargement de la bannière LCP**, l'image qui détermine le LCP de l'accueil.
- **Scripts tiers différés** (reCAPTCHA, Hotjar, Clarity, Facebook, Affilae) : chargés au premier geste du visiteur ou après le chargement de la page.

Résultat : Lighthouse mobile de **55 à 84**, LCP de **8,5 s à 2,7 s**, TBT de **500 à 200 ms**.

Au passage, deux corrections de SEO technique : le sitemap contenait une URL `/-.html`, causée par des lignes orphelines en base (`id_product = 0`), et 211 redirections 301 écrites dans `.htaccess`, donc ignorées par nginx, ont été converties au bon format.

Il restait le serveur : toujours plus d'une seconde par page.

## 2. Le profilage : 1 100 requêtes SQL par page

Le profilage intégré de PrestaShop a donné l'explication : **450 à 1 100 requêtes SQL par page**, d'environ 1 à 1,5 ms chacune. Environ 30 requêtes par produit affiché en liste, et autour de 45 par produit dans les grilles de Creative Elements.

Premier réflexe : chercher un module coupable. J'ai désactivé un module d'analytics inutile, et rien n'a bougé. Le coût ne venait pas d'un module en particulier, mais de **la façon dont PrestaShop affiche chaque produit** : prix, déclinaisons, stock, images, règles de prix. On ne peut pas réécrire le cœur de PrestaShop. La seule façon de supprimer ce coût, c'est de ne plus recalculer la page du tout : un **cache de pages**.

## 3. Concevoir un cache de pages sûr

L'idée est simple : la première fois qu'un visiteur anonyme demande une page, on enregistre le HTML produit, puis on le resservira tel quel aux visiteurs suivants. Le difficile, c'est de ne **jamais** servir une page qui ne devait pas l'être. C'est ce qu'est devenu [Physio Cache](/projects/saito-cache), aujourd'hui Saito Cache, publié en open source sous licence MIT.

### Deux hooks, aucun override

Le module s'appuie sur deux hooks natifs de PrestaShop 1.7, vérifiés dans les sources officielles de la version 1.7.7.5 :

- `actionDispatcherBefore`, appelé avant tout calcul : si la page est en cache et encore fraîche, on la renvoie et on s'arrête là ;
- `actionOutputHTMLBefore`, appelé juste avant l'envoi du HTML : si la page est éligible, on l'enregistre.

Aucun override, aucune modification du cœur : le module se désinstalle proprement.

### Ce qu'il ne faut jamais mettre en cache

Les règles d'éligibilité s'inspirent des pratiques du module open source LiteSpeed Cache for PrestaShop (GPLv3), sans en reprendre le code :

| Cas | Pourquoi |
|---|---|
| Client connecté, panier non vide | Contenu personnel |
| Requête non GET, AJAX | Actions et contenus dynamiques |
| Paramètres d'URL inconnus (filtres, recherche) | Évite les variantes infinies et l'empoisonnement du cache |
| Page affichant un message | Message propre au visiteur |
| Réponse autre que 200 | 404 et redirections |
| Maintenance, debug, employé connecté | PrestaShop doit garder la main |

Les paramètres publicitaires (`utm_*`, `gclid`, `fbclid`…) sont un cas à part. Ils sont ignorés pour la clé : un visiteur venu d'une campagne reçoit bien la page en cache. Mais une page vue avec ces paramètres n'est **jamais enregistrée**, pour ne pas multiplier les copies.

### La clé de cache

Deux visiteurs ne doivent recevoir la même page que s'ils doivent vraiment voir la même chose. La clé combine donc le chemin, les paramètres autorisés, la langue, la devise, le pays et le type d'appareil (ordinateur, tablette, mobile). L'écriture est atomique : fichier temporaire puis renommage, pour qu'un visiteur ne reçoive jamais une page à moitié écrite.

### L'invalidation

Un cache n'est utile que s'il reste juste. Physio Cache se vide tout seul à chaque création, modification ou suppression d'un produit, d'une déclinaison, d'une catégorie, d'un prix spécifique, d'une page CMS, d'un contenu Creative Elements ou d'un article de blog, et quand un produit passe en rupture de stock. Une durée de vie de 30 minutes couvre ce qu'aucun événement ne signale, comme le début ou la fin d'une promotion datée.

### Le mode Test

Activer un cache pour tous les visiteurs d'un coup, sur une boutique en production, serait imprudent. Le module a donc trois modes : Désactivé, **Test** et Actif. En mode Test, seul le navigateur qui porte un cookie secret utilise le cache, et l'en-tête `X-Physio-Cache` indique `HIT`, `MISS` ou `BYPASS` avec la raison (panier non vide, paramètre d'URL…).

## 4. Le bug que seule la recette réelle a trouvé

La version 1.0.0 passait ses 35 tests automatiques, exécutés sur PHP 7.1 à 8.1. Puis, en recette sur la vraie boutique, le mode Test ne mettait **rien** en cache.

La raison : le cookie du back-office de PrestaShop est aussi envoyé sur la boutique. L'employé qui testait, connecté au back-office dans le même navigateur, était donc reconnu comme employé et toujours exclu du cache. Le mode Test était inutilisable précisément pour la personne censée s'en servir.

La version 1.0.1 corrige ce point : en mode Test, l'employé qui teste est traité comme un visiteur ; en mode Actif, les employés restent exclus. Le cache est vidé à chaque changement de mode, et trois tests de plus couvrent ce cas.

La version 1.0.2, publiée le même jour, rend le module compatible avec PrestaShop 8 : il refusait jusque-là de s'installer au-delà de la branche 1.7. Elle a été vérifiée sur un environnement de test en PrestaShop 8.2.7 (mise en cache, paramètres publicitaires, panier non vide, vidage à la mise à jour d'un produit). Les mesures de production ci-dessous restent celles de la boutique en PrestaShop 1.7.7.5.

C'est la leçon de ce projet : **des tests simulés ne remplacent pas une recette en conditions réelles.** Ils vérifient ce qu'on a pensé à simuler, pas ce que la vraie plateforme fait dans votre dos.

## 5. Résultats et limites

Mesures en production, visiteur anonyme, temps jusqu'au premier octet, aller-retour réseau compris :

| Page | Sans cache | Avec cache |
|---|---|---|
| Accueil | 1,1 – 1,5 s | ~ 0,10 s |
| Catégorie (24 produits) | 1,0 – 2,2 s | ~ 0,09 – 0,10 s |
| Fiche produit | 1,0 – 1,2 s | ~ 0,09 – 0,11 s |
| Page CMS | 0,65 – 0,85 s | ~ 0,09 – 0,10 s |

Soit **10 à 20 fois plus rapide** pour les visiteurs servis depuis le cache. J'ai aussi vérifié en production : l'ajout au panier fonctionne depuis une page en cache, le cache est contourné dès que le panier contient un produit, les filtres, la recherche, le panier et la connexion ne sont jamais mis en cache, et aucune page enregistrée ne contient de donnée personnelle ou d'élément d'administration.

Les limites, connues et assumées :

- **Statistiques natives** : les visites servies depuis le cache ne passent pas par PrestaShop. Elles ne sont pas comptées par le module de statistiques natif, et les événements envoyés côté serveur par certains modules ne partent pas. Les outils JavaScript (Google Analytics, Tag Manager, pixels) fonctionnent normalement.
- **Contenu personnel calculé en PHP** : un module qui affiche côté serveur un contenu propre au visiteur, sans connexion ni panier, doit être vérifié en mode Test avant l'activation.

> **Pourquoi PrestaShop ne propose pas de cache de pages gratuit ?**
>
> Plusieurs raisons se cumulent. Un cache générique est risqué sur des pages personnalisées (prix par groupe, pays ou devise, panier, géolocalisation) et face à des combinaisons de modules imprévisibles. Le modèle économique repose sur la place de marché PrestaShop Addons, et un module de cache coûte cher en support. Le cache de pages est souvent attendu côté hébergement : Varnish, LiteSpeed (dont le module gratuit exige un serveur LiteSpeed payant) ou un CDN. Enfin, les versions 8 et 9 misent plutôt sur la vitesse de base.
>
> Physio Cache fonctionne parce qu'il est conçu et vérifié pour une boutique précise, pas pour toutes.

Le code, les tests et le mode d'emploi sont sur [GitHub](https://github.com/Lucas-tsl/saito-cache-prestashop), et le module se [télécharge ici](https://github.com/Lucas-tsl/saito-cache-prestashop/releases/latest/download/saitocache.zip) pour PrestaShop 1.7 et 8. Pour le travail sur le front, mon [guide des Core Web Vitals](/blog/core-web-vitals-guide) détaille les techniques utilisées.
