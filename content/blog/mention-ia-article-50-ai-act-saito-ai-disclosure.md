---
title: "Signaler les contenus générés par IA : ce que dit l'article 50 de l'AI Act, et comment je l'ai mis en place"
summary: "Depuis le 2 août 2026, l'article 50 du règlement européen sur l'IA impose de signaler certains contenus générés ou modifiés par IA. Les règles, le calendrier, les icônes officielles de l'UE, et la mise en place concrète sur WordPress et PrestaShop avec Saito AI Disclosure."
seoTitle: "Article 50 de l'AI Act : signaler les contenus IA"
description: "Depuis le 2 août 2026, l'article 50 de l'AI Act impose de signaler certains contenus IA : règles, dates, icônes de l'UE et mise en place."
category: "IA / Conformité"
tags: ["ia", "ai-act", "wordpress", "prestashop", "transparence", "accessibilite"]
publishedAt: "2026-12-10"
status: "Publié"
---

Les boutiques en ligne utilisent de plus en plus l'IA : descriptions de produits, articles de blog, visuels de campagne, photos retouchées. Depuis le **2 août 2026**, l'article 50 du règlement européen sur l'intelligence artificielle (l'« AI Act ») impose de le dire dans certains cas, et la Commission européenne a publié des icônes officielles pour le faire.

J'ai développé [Saito AI Disclosure](/saito/saito-ai-disclosure) pour WordPress, puis pour PrestaShop, afin que ces mentions se posent en quelques clics. Cet article résume ce que dit le texte, les dates à retenir, et la façon dont j'ai traduit tout cela en fonctionnalités.

> Cet article est un résumé pratique, pas un avis juridique. Pour un cas précis, vérifiez le texte du règlement ou demandez conseil à un juriste.

## Ce que dit l'article 50

L'article 50 regroupe des **obligations de transparence**. Elles visent deux types d'acteurs : les **fournisseurs** (ceux qui développent ou mettent sur le marché un système d'IA) et les **déployeurs** (ceux qui l'utilisent dans le cadre de leur activité, comme une boutique en ligne).

| Paragraphe | Qui | Quoi |
|---|---|---|
| 50(1) | Fournisseurs | Informer les personnes qu'elles échangent avec une IA (chatbot), sauf si c'est évident |
| 50(2) | Fournisseurs d'IA générative | Marquer les contenus produits (texte, image, audio, vidéo) dans un format lisible par machine |
| 50(3) | Déployeurs | Informer les personnes exposées à la reconnaissance des émotions ou à la catégorisation biométrique |
| 50(4) | Déployeurs | Signaler les **deepfakes** et les **textes publiés pour informer le public sur des questions d'intérêt public** |
| 50(5) | Tous | Donner l'information de façon claire, au plus tard à la première exposition, en respectant l'accessibilité |

Pour une boutique ou un site éditorial, c'est surtout le **paragraphe 4** qui compte :

- **Les deepfakes** : une image, un son ou une vidéo générés ou manipulés par IA qui ressemblent à des personnes, des objets, des lieux ou des événements réels et pourraient passer pour authentiques. Une photo réaliste générée par IA peut, selon les cas, entrer dans cette définition. Pour une œuvre manifestement artistique, créative, satirique ou fictionnelle, la mention peut rester discrète, sans gâcher l'œuvre.
- **Les textes d'intérêt public** générés ou modifiés par IA doivent être signalés, **sauf** s'ils ont fait l'objet d'une relecture humaine ou d'un contrôle éditorial **et** qu'une personne en assume la responsabilité éditoriale. Les deux conditions sont cumulatives.

Une fiche produit n'est généralement pas un « texte d'intérêt public ». Rien n'empêche pourtant de signaler l'usage de l'IA par transparence, et c'est souvent plus simple de le faire partout de la même façon.

## Les dates à retenir

| Date | Étape |
|---|---|
| 1er août 2024 | Entrée en vigueur du règlement européen sur l'IA |
| 10 juin 2026 | Publication par la Commission du **code de bonnes pratiques** sur le marquage et l'étiquetage des contenus générés par IA, avec les icônes officielles |
| **2 août 2026** | **Application de l'article 50** |
| 3 décembre 2026 | Saito AI Disclosure pour WordPress : de la 0.1.0 à la 0.2.0 dans la journée (registre IA, JSON-LD, détection à l'import) |
| 9 décembre 2026 | Saito AI Disclosure pour PrestaShop : de la 0.1.0 à la 0.1.3, testée sur une boutique PrestaShop 8.2.7 au thème personnalisé |

Le code de bonnes pratiques est **volontaire**. Il détaille des étapes concrètes pour aider fournisseurs et déployeurs à respecter les obligations de transparence. Le signer n'est pas obligatoire, mais l'obligation de signaler, elle, s'applique.

## Les icônes officielles de l'UE

![Les trois icônes officielles de l'UE : icône de base « AI », « AI GENERATED » et « AI MODIFIED »](/images/saito/saito-ai-disclosure/icones-ue.webp)

La Commission propose trois icônes, chacune en quatre variantes (noire, blanche, et les deux à 50 % de transparence) :

- **l'icône de base « AI »**, quand l'IA est intervenue, par exemple sur un texte ou un deepfake, ou avec un libellé personnalisé ;
- **« AI GENERATED »**, pour un contenu entièrement généré par IA, sans autre apport humain que la consigne ;
- **« AI MODIFIED »**, pour un contenu humain partiellement modifié par IA.

Trois points importants :

1. **Leur usage est facultatif**, mais l'obligation de signaler ne l'est pas. Afficher une icône ne vaut pas, à lui seul, conformité au règlement.
2. **Elles sont libres d'utilisation**, sans attribution. Un site qui n'a pas signé le code peut les utiliser, mais cela ne signifie pas qu'il y adhère.
3. **Leur placement compte** : visibles au plus tard à la première exposition, sans élément posé par-dessus, intégrées au contenu, et toujours visibles quand il est partagé ou téléchargé.

## La mise en place, concrètement

J'ai conçu Saito AI Disclosure autour de ces règles. Voici comment chaque exigence se traduit dans l'extension.

### Des mentions prêtes à l'emploi

Quatre mentions sont fournies : « Généré par IA », « Rédigé avec l'aide de l'IA », « Image générée par IA » et « Visuel modifié par IA ». Chacune a un texte pour les visiteurs, un mode d'affichage (texte, icône ou les deux) et une icône : une icône de l'UE ou votre propre image.

![Réglage d'une mention : nom, texte affiché, mode, icône UE et type de source pour les machines, avec aperçu](/images/saito/saito-ai-disclosure/mention-reglages.webp)

La mention « Rédigé avec l'aide de l'IA » dit, par défaut, « relu par notre équipe ». Elle colle à l'exception du paragraphe 4 : relecture humaine et responsabilité éditoriale. À adapter, bien sûr, si ce n'est pas le cas.

### Au bon endroit, dès la première exposition

Sur WordPress, la mention se choisit pour chaque article, page ou produit, et s'affiche sous ou au-dessus du contenu. Sur PrestaShop, elle se choisit sur chaque produit, image produit, page CMS ou catégorie, et s'affiche sur la fiche produit à l'emplacement choisi.

Les images signalées reçoivent une **étiquette posée dans l'image**, en bas à gauche, y compris dans la galerie produit, les listes et les carrousels. C'est la règle « intégrée au contenu » du code de bonnes pratiques.

![Article avec l'étiquette « AI GENERATED » sur l'image et la mention « Texte rédigé avec l'aide de l'intelligence artificielle » sous le texte](/images/saito/saito-ai-disclosure/article.webp)

### Accessible

Le paragraphe 5 exige que l'information respecte l'accessibilité. En mode icône seule, le texte de la mention sert de texte alternatif : un lecteur d'écran annonce « Contenu généré par intelligence artificielle », pas une image muette. Les icônes ont une taille fixe pour ne pas décaler la mise en page.

### Lisible par les machines

Chaque mention déclare un **type de source** du vocabulaire IPTC repris par schema.org (`digitalSourceType`) : généré par IA, modifié ou complété par IA, ou amélioré par un algorithme. Il est publié en JSON-LD sur les pages concernées, pour les moteurs de recherche et les outils d'IA.

### Détection à l'import

Beaucoup d'outils d'IA (Google, Adobe Firefly, OpenAI, Midjourney…) inscrivent dans leurs images un type de source IPTC ou un manifeste C2PA (Content Credentials). C'est justement le marquage demandé aux fournisseurs par le paragraphe 2. L'extension lit ces métadonnées à l'envoi d'une image et pose automatiquement la bonne mention.

Sur PrestaShop, la lecture se fait au moment de l'envoi : la plateforme ré-encode ensuite l'original et efface ses métadonnées. Et partout, une capture d'écran ou une compression peut les faire disparaître : la détection aide, mais ne dispense pas de vérifier.

### Une trace de ce qui a été signalé

Le **registre IA** liste tous les contenus et images signalés, avec la mention, le type de source, l'origine (manuelle ou détectée) et la date du signalement. Il s'exporte en CSV, pour garder une trace ou répondre à une demande.

![Registre IA : compteurs, filtres, export CSV et liste des contenus signalés](/images/saito/saito-ai-disclosure/registre.webp)

## Ce que je recommande

1. **Faire l'inventaire** : quels textes et visuels sont produits ou retouchés avec l'IA, par qui, avec quels outils.
2. **Choisir une règle simple** et l'appliquer partout : par exemple, « Image générée par IA » sur tout visuel généré, « Rédigé avec l'aide de l'IA » sur tout texte assisté et relu.
3. **Signaler les visuels réalistes en priorité** : c'est là que le risque de deepfake est le plus net.
4. **Garder le registre à jour** et l'exporter de temps en temps.
5. **Relire les textes** générés avant publication : c'est une bonne pratique éditoriale, et la condition de l'exception du paragraphe 4.

Saito AI Disclosure est gratuit et open source, pour [WordPress](https://wordpress.org/plugins/saito-ai-disclosure/) et pour [PrestaShop](https://github.com/Lucas-tsl/saito-ai-disclosure-prestashop). La [documentation complète](/saito/saito-ai-disclosure) détaille l'installation et les réglages. Sur l'usage de l'IA dans un workflow SEO, voir aussi [IA et SEO en 2026](/blog/ia-seo-automatisation-2026).

**Sources** : [article 50 du règlement (UE) 2024/1689](https://artificialintelligenceact.eu/article/50/), [code de bonnes pratiques sur le marquage et l'étiquetage des contenus générés par IA](https://digital-strategy.ec.europa.eu/en/news/commission-publishes-code-practice-marking-and-labelling-ai-generated-content) et [icônes de l'UE](https://digital-strategy.ec.europa.eu/en/policies/eu-icons-labelling-ai-generated-content) (Commission européenne).
