---
title: Saito AI Disclosure — documentation
summary: Signaler les contenus et images générés ou modifiés par IA, en texte ou avec les icônes de l'UE.
---

## Installation

1. Téléchargez `saito-ai-disclosure.zip` sur la [page des versions GitHub](https://github.com/Lucas-tsl/saito-ai-disclosure/releases) (section **Assets** de la dernière version).
2. Envoyez-la dans **Extensions > Ajouter > Téléverser une extension**, puis activez l'extension (WordPress 6.4 ou plus).

## Définir les mentions

Le menu **Saito > Mentions IA** liste les mentions disponibles, par exemple « Contenu généré par IA », « Rédigé avec l'aide de l'IA », « Image générée par IA » ou « Visuel modifié par IA ». Chacune s'affiche en texte, en icône ou les deux.

Les icônes officielles de la Commission européenne (« AI », « AI GENERATED », « AI MODIFIED », 4 variantes) sont fournies. Vous pouvez aussi utiliser une image de votre médiathèque. En mode icône seule, le texte de la mention sert de texte alternatif.

La hauteur des icônes se règle pour les contenus, pour les images et mention par mention. Les icônes de l'UE peuvent garder leurs variantes officielles (noire, blanche, pleines ou à 50 %) ou prendre vos couleurs (fond, texte, opacité du fond). L'aperçu suit vos réglages en direct.

Le réglage **Emplacement** affiche la mention sous ou au-dessus du contenu, ou **seulement là où vous placez le shortcode**.

## Signaler un contenu

Sur un article, une page ou un produit, la boîte **Mention IA** permet de choisir la mention. Elle s'affiche sous ou au-dessus du contenu, et sous la description courte des produits WooCommerce.

Avec Saito FAQ actif, la mention d'un produit se choisit dans l'onglet **Mention IA** du panneau Saito de la fiche produit.

## Signaler une image

Le champ **Mention IA** de la médiathèque pose une étiquette sur l'image, dans les blocs Image et Image mise en avant comme dans la galerie produit.

## Détection à l'import

Beaucoup d'outils d'IA (Google, Adobe Firefly, OpenAI, Midjourney…) inscrivent dans leurs images un type de source IPTC ou un manifeste C2PA (Content Credentials). À l'import, Saito AI Disclosure lit ces métadonnées et pose la mention choisie pour les images générées et pour les images modifiées par IA (**Saito > Mentions IA > Métadonnées et détection**). Ces informations disparaissent souvent après une capture d'écran ou une compression : vérifiez toujours vos images.

## Métadonnées pour les machines

Chaque mention a un réglage **Pour les machines** : généré par IA, modifié ou complété par IA, ou amélioré par un algorithme (vocabulaire IPTC repris par schema.org). Les pages des contenus signalés, et les images signalées qu'elles affichent, reçoivent un bloc JSON-LD `digitalSourceType` lisible par les moteurs de recherche et les outils d'IA.

## Registre IA

**Saito > Registre IA** liste tous les contenus et images signalés : mention, type de source, origine (manuelle ou détectée à l'import) et date du signalement. Filtrez par type ou par mention, puis exportez la liste en CSV pour garder une trace.

## Shortcode

`[saito_ai_disclosure]` affiche la mention du contenu courant. Attributs : `id="123"` pour un autre contenu, `mention="ai_generated"` pour forcer une mention.

## Pour les développeurs

- Méta `_saito_ai_disclosure_mention`, exposée dans l'API REST.
- Filtres `saito_ai_disclosure_mention_text`, `saito_ai_disclosure_mention_html` et `saito_ai_disclosure_jsonld`.
- Métas `_saito_ai_disclosure_date` (date GMT du signalement) et `_saito_ai_disclosure_origin` (`manual`, `iptc` ou `c2pa`).
- Mentions traduisibles avec WPML (domaine `saito-ai-disclosure`).

## Questions fréquentes

**Afficher l'icône de l'UE suffit-il à respecter l'AI Act ?**
Non. Les icônes sont libres d'utilisation et facultatives : elles ne valent pas, à elles seules, conformité à l'article 50 du règlement européen sur l'IA.

**Quelles évolutions sont prévues ?**
Un panneau natif dans la barre latérale de l'éditeur de blocs, une mention par bloc et la modification groupée depuis les listes de contenus.
