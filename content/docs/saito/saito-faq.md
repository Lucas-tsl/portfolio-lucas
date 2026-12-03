---
title: Saito FAQ — documentation
summary: Ajouter des FAQ aux articles, pages, produits et catégories WooCommerce, avec le schéma FAQPage.
---

## Installation

1. Dans **Extensions > Ajouter une extension**, recherchez « Saito FAQ », puis installez et activez l'extension.
2. WooCommerce est facultatif : il permet d'ajouter des FAQ aux produits et aux catégories de produits.

## Ajouter des questions

- **Article, page ou produit** : un encart FAQ apparaît sur l'écran d'édition.
- **Catégorie de produits** : le même champ apparaît sur l'écran d'édition de la catégorie.

Ajoutez et supprimez des questions sans recharger la page. La réponse accepte une mise en forme simple (gras, liens, listes).

## Regrouper par thème

Chaque question peut recevoir un **thème** facultatif, par exemple « Livraison » ou « Le produit ». Les questions qui partagent un thème sont regroupées sous un même onglet. S'il n'y a qu'un thème, ou aucun, la FAQ reste un simple accordéon.

## Afficher la FAQ

| Où | Comment |
|---|---|
| Article, page ou produit | Shortcode `[saito_faq]` dans le contenu |
| Catégorie de produits | Affichage automatique en haut de la page de la catégorie |
| Page « Questions fréquentes » | Shortcode `[saito_faq_all]` : toutes les FAQ du site, groupées par titre |

## Données structurées

Le schéma `FAQPage` (JSON-LD) est généré côté serveur, uniquement là où la FAQ est visible, comme le recommande Google : toujours sur une catégorie couverte, et sur un article, une page ou un produit seulement si `[saito_faq]` est présent dans le contenu.

## Questions fréquentes

**Puis-je ajouter des FAQ à d'autres types de contenu ?**
Oui, avec les filtres `saito_faq_post_types` (types de contenu) et `saito_faq_taxonomies` (taxonomies).

**Les onglets sont-ils accessibles ?**
Oui : ils se parcourent avec les flèches gauche/droite, Début et Fin, selon le modèle ARIA Tabs.
