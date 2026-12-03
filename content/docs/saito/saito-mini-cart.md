---
title: Saito Mini Cart — documentation
summary: Installer et régler la barre de livraison gratuite et les produits recommandés du mini-panier.
---

## Installation

1. Téléchargez l'archive depuis le [dépôt GitHub](https://github.com/Lucas-tsl/saito-mini-cart) (bouton **Code > Download ZIP**).
2. Dans **Extensions > Ajouter > Téléverser une extension**, envoyez l'archive, puis activez l'extension. WooCommerce doit être actif.
3. Les réglages se trouvent dans **Saito > Mini-panier**.

## Barre de livraison gratuite

La barre affiche le montant restant avant la livraison gratuite, dans le mini-panier et au-dessus de la page panier.

- **Seuil automatique** : il est lu dans la méthode « Livraison gratuite » de WooCommerce, pour la zone du client.
- **Seuil manuel** : saisissez un montant si vous n'utilisez pas cette méthode.

Le montant est calculé côté serveur, de la même façon que WooCommerce. Pour afficher la barre ailleurs, utilisez le shortcode `[saito_mini_cart_progress]`.

## Produits recommandés

Un carrousel s'affiche en bas du mini-panier. Sa source se choisit dans les réglages : ventes croisées, produits suggérés, sélection manuelle ou meilleures ventes. Les produits simples s'ajoutent en un clic.

## Boutons

Le texte et l'adresse des boutons **Voir le panier** et **Commander** sont modifiables.

## Questions fréquentes

**Mon thème utilise des blocs. Est-ce compatible ?**
Oui : l'extension prend en charge le bloc Mini-Cart des thèmes en blocs et le widget panier des thèmes classiques.

**J'utilisais Saito Dev Toolkit.**
À l'activation, Saito Mini Cart reprend automatiquement les réglages des modules « Barre de livraison » et « Redirection mini-panier ».
