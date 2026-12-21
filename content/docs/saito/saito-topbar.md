---
title: Saito Top Bar — documentation
summary: Installer et régler la barre défilante avis clients et messages promo ; migrer depuis pmtopbar.
---

## Installation

1. Téléchargez [`saitotopbar.zip`](https://github.com/Lucas-tsl/saito-topbar-prestashop/releases/latest/download/saitotopbar.zip), toujours la dernière version publiée ([toutes les versions](https://github.com/Lucas-tsl/saito-topbar-prestashop/releases)).
2. Dans **Modules > Gestionnaire de modules > Installer un module**, déposez le zip.
3. Si le module Bannière d'information (infobanner) est actif, désactivez-le, sinon deux bandeaux s'affichent.
4. **Paramètres avancés > Performances > Vider le cache**.

Compatible PrestaShop 1.7.6 à 8.x (testé sur 8.2.7) et PHP 7.4 à 8.3, avec tout thème qui appelle le hook `displayBanner` (Classic et dérivés). Aucune dépendance : JavaScript natif, sans jQuery ni bibliothèque de carrousel.

## Réglages

Ils se trouvent dans **Personnaliser > Saito > Saito Top Bar** (ou **Modules > Gestionnaire de modules > Saito Top Bar > Configurer**, qui reste valable).

| Réglage | Par défaut | Remarque |
|---|---|---|
| Afficher la barre | Oui | |
| Note moyenne | 4,8 | de 0 à 5 ; 0 masque les étoiles |
| Texte de réassurance | « Des milliers de clients satisfaits » | par langue |
| Texte court (mobile) | « Clients satisfaits » | affiché sous 768 px |
| Lien des avis | aucun | recommandé, pour que la note soit vérifiable |
| Messages promo 1 à 4 | message d'infobanner | un message vide n'est pas affiché |
| Défilement automatique | 5 s | de 0 à 30 ; à 0, seuls les chevrons font défiler |
| Fond des avis, fond des promos | `#E5E7EB`, `#F3F4F6` | |
| Texte et chevrons, étoiles | `#000000` | gardez un contraste d'au moins 3:1 pour les étoiles |

La police vient du thème. Pour un thème dont le gras est une police à part, définissez la variable CSS `--saitotb-font-bold`.

À l'enregistrement, le module retire du HTML collé les `aria-hidden`, les classes, les `data-*` et les scripts : un texte copié depuis une page web ou une interface de chat peut sinon rester invisible aux lecteurs d'écran.

## Accessibilité

- La barre est déclarée comme carrousel et chaque diapositive est numérotée (« 1 / 3 »).
- Les chevrons sont de vrais boutons, utilisables au clavier, avec un focus visible.
- Les diapositives cachées sont retirées de la lecture ; les étoiles sont décoratives, le lecteur d'écran lit « Note moyenne : 4,8 sur 5 ».
- Le défilement se met en pause au survol et au focus, s'arrête après une action du visiteur et respecte la préférence « réduire les animations » (critère WCAG 2.2.2).

## SEO et moteurs génératifs

- Tout le texte, y compris celui des diapositives cachées, est rendu côté serveur : les robots et les moteurs génératifs le lisent sans JavaScript.
- La barre ne contient aucun titre (`h1` à `h6`) et ne provoque pas de décalage de mise en page (CLS).
- Le module n'ajoute pas de données structurées `AggregateRating`, volontairement : Google n'accepte pas les avis qu'une entreprise publie sur elle-même, et une note saisie à la main peut ne pas correspondre aux avis publiés. Les étoiles des fiches produits restent l'affaire du module d'avis.

## Passer de pmtopbar à Saito Top Bar

Jusqu'à la version 1.0.2, le module s'appelait `pmtopbar`. Pour PrestaShop, `saitotopbar` est un nouveau module, pas une mise à jour.

1. Installez Saito Top Bar **sans désinstaller pmtopbar avant** : ses réglages (textes par langue, messages, couleurs, délai) sont recopiés à l'installation.
2. Désinstallez pmtopbar. Tant qu'il est actif, la page de réglages affiche un avertissement, car deux barres s'afficheraient.
3. Si le thème utilisait une police de gras à part, redéfinissez-la avec `--saitotb-font-bold`.
4. Les sélecteurs CSS passent de `.pm-topbar…` à `.saito-topbar…` : renommez les surcharges du thème qui ciblaient les anciennes classes.

## Questions fréquentes

**Où le module est-il utilisé ?**
Il a été conçu pour la boutique [Physiomins](https://www.physiomins.com), où il a remplacé le bandeau infobanner et la top bar du thème. Les captures de cette page viennent de cette boutique.

**Le module est-il testé ?**
55 tests couvrent la validation, le nettoyage HTML, la reprise d'infobanner et de pmtopbar et les diapositives. La version 1.0.x a aussi été testée sur PrestaShop 8.2.7, et Playwright a vérifié le comportement à 390, 768 et 1 366 px.
