---
title: Saito AI Disclosure — documentation
summary: Signaler les contenus et images générés ou modifiés par IA, en texte ou avec les icônes de l'UE.
---

## Installation

1. Téléchargez l'archive depuis le [dépôt GitHub](https://github.com/Lucas-tsl/saito-ai-disclosure) (**Code > Download ZIP**).
2. Envoyez-la dans **Extensions > Ajouter > Téléverser une extension**, puis activez l'extension (WordPress 6.4 ou plus).

## Définir les mentions

Le menu **Saito > Mentions IA** liste les mentions disponibles, par exemple « Contenu généré par IA », « Rédigé avec l'aide de l'IA », « Image générée par IA » ou « Visuel modifié par IA ». Chacune s'affiche en texte, en icône ou les deux.

Les icônes officielles de la Commission européenne (« AI », « AI GENERATED », « AI MODIFIED », 4 variantes) sont fournies. Vous pouvez aussi utiliser une image de votre médiathèque. En mode icône seule, le texte de la mention sert de texte alternatif.

## Signaler un contenu

Sur un article, une page ou un produit, la boîte **Mention IA** permet de choisir la mention. Elle s'affiche sous ou au-dessus du contenu, et sous la description courte des produits WooCommerce.

Avec Saito FAQ actif, la mention d'un produit se choisit dans l'onglet **Mention IA** du panneau Saito de la fiche produit.

## Signaler une image

Le champ **Mention IA** de la médiathèque pose une étiquette sur l'image, dans les blocs Image et Image mise en avant comme dans la galerie produit.

## Shortcode

`[saito_ai_disclosure]` affiche la mention du contenu courant. Attributs : `id="123"` pour un autre contenu, `mention="ai_generated"` pour forcer une mention.

## Pour les développeurs

- Méta `_saito_ai_disclosure_mention`, exposée dans l'API REST.
- Filtres `saito_ai_disclosure_mention_text` et `saito_ai_disclosure_mention_html`.
- Mentions traduisibles avec WPML (domaine `saito-ai-disclosure`).

## Questions fréquentes

**Afficher l'icône de l'UE suffit-il à respecter l'AI Act ?**
Non. Les icônes sont libres d'utilisation et facultatives : elles ne valent pas, à elles seules, conformité à l'article 50 du règlement européen sur l'IA.

**Quelles évolutions sont prévues ?**
Un panneau dans la barre latérale de l'éditeur de blocs, la lecture des métadonnées IA des images (IPTC, C2PA), une mention par bloc et une page qui liste tous les contenus signalés.
