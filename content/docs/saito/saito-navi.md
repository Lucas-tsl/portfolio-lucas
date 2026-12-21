---
title: Saito Navi — documentation
summary: Installer et configurer le hub d'engagement Navi sur WooCommerce ou PrestaShop.
---

## Installation

### WordPress / WooCommerce

1. Dans l'administration, ouvrez **Extensions > Ajouter une extension** et recherchez « Saito Navi ».
2. Cliquez sur **Installer**, puis **Activer**. WooCommerce doit être actif.
3. Les réglages se trouvent dans le menu **Saito > Navi**.

Vous pouvez aussi télécharger l'archive depuis [WordPress.org](https://wordpress.org/plugins/saito-navi/) et la téléverser dans **Extensions > Ajouter > Téléverser une extension**.

### PrestaShop

1. Téléchargez [`navi.zip`](https://github.com/Lucas-tsl/saito-navi-prestashop/releases/latest/download/navi.zip) (dernière version publiée sur GitHub).
2. Dans **Modules > Gestionnaire de modules > Installer un module**, déposez le zip. Par FTP, vous pouvez aussi copier le dossier `navi/` dans `modules/`, puis installer le module depuis le gestionnaire.
3. Ouvrez **Personnaliser > Saito > Saito Navi** (ou **Modules > Gestionnaire de modules > Navi > Configurer**, qui reste valable) pour régler la bannière cookies (logo, texte, liens vers la politique de confidentialité et les mentions légales).

Compatible PrestaShop 1.7 à 8.x.

## Prise en main

Après l'activation, un bouton flottant apparaît sur la boutique. Au clic, il ouvre un menu avec les modules activés ; chaque module s'affiche ensuite dans le même panneau, plutôt que sous forme de widgets éparpillés.

La page de réglages compte un onglet par module. Chaque onglet regroupe l'activation du module et ses options :

- **Général** : position du bouton (gauche ou droite), langue de l'extension, couleurs et arrondis.
- **Consentement cookies** : bannière et modale de préférences, avec les instructions pour Google Tag Manager et Google Consent Mode V2.
- **Accessibilité** : activation et visibilité par appareil (ordinateur, mobile).
- **Panier sticky** : activation et sélecteurs CSS personnalisés pour les thèmes qui ne sont pas reconnus automatiquement.
- **Stories** : options d'affichage des bulles et couleurs du téléphone qui les présente, avec aperçu en direct.

## Ajouter des stories à un produit

1. Ouvrez la fiche d'un produit WooCommerce et allez dans l'onglet **Stories**.
2. Ajoutez jusqu'à 4 vidéos : lien YouTube ou fichier MP4.
3. Enregistrez : les bulles s'affichent automatiquement après la galerie du produit.

Pour les placer ailleurs, utilisez le shortcode `[navi_stories]` (ou `[navi_stories id="123"]` pour un produit précis) ou le bloc **Navi Stories**.

## Questions fréquentes

**Navi remplace-t-il mon outil de gestion des cookies ?**
Oui pour une boutique qui a besoin d'une bannière RGPD avec Google Consent Mode V2. Le consentement est transmis à Google Tag Manager selon la procédure indiquée dans l'onglet Consentement.

**Mon thème n'est pas reconnu par le panier sticky.**
Renseignez les sélecteurs CSS du bouton d'ajout au panier de votre thème dans l'onglet Panier sticky.

**Puis-je désactiver un module ?**
Oui, chaque module s'active séparément, et peut être masqué sur ordinateur ou sur mobile.

**Quelles langues sont prises en charge ?**
Les textes sont traduits par un dictionnaire intégré : la langue suit WPML ou celle du site, ou se force dans les réglages généraux.

## Limites connues (PrestaShop)

- Le panier sticky ne propose pas encore de sélecteur de déclinaison pour les produits avec combinaisons.
- Le module est francophone par défaut : les fichiers de traduction restent à créer.
- Le mode multiboutique n'a pas été testé spécifiquement.
