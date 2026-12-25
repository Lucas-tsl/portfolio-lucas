---
title: "Rester ou déménager ? J'ai créé un simulateur pour y voir clair"
summary: "Alternant à Bordeaux, je me demandais si changer de logement valait le coup. Entre l'APL, la prime d'activité, les plafonds et les simulateurs qui répondent chacun à une seule question, je n'arrivais pas à comparer. J'ai donc rassemblé le tout dans un outil gratuit."
seoTitle: "Rester ou déménager : mon simulateur APL et budget"
description: "APL, prime d'activité, loyer, charges : comment j'ai réuni ces calculs dans un simulateur gratuit pour comparer plusieurs logements."
category: "Projet / Outils"
tags: ["simulateur", "logement", "apl", "prime-activite", "alternance", "nextjs"]
publishedAt: "2026-12-25"
status: "Publié"
---

Je suis en alternance à Bordeaux, et une question revenait souvent : est-ce que je reste dans mon logement actuel, ou est-ce que j'en cherche un autre ? Un studio, une colocation, un appartement un peu plus grand ? Je pensais régler ça en dix minutes avec une calculatrice. En réalité, je n'arrivais même pas à poser le calcul.

## Une question simple, trop de paramètres

Comparer deux loyers est facile. Comparer ce qu'il reste vraiment à la fin du mois l'est beaucoup moins, parce que presque tout dépend du reste :

- **le logement** : loyer, charges, énergie, internet, assurance, frais d'agence, déménagement ;
- **le foyer** : seul, en couple ou en colocation, l'aide au logement ne se calcule pas de la même façon ;
- **les revenus** : le salaire d'un apprenti est en partie ignoré, celui d'un conjoint est compté sur les douze derniers mois ;
- **la ville** : les plafonds changent selon la zone ;
- **le calendrier** : les barèmes bougent en avril et en octobre, et l'aide est recalculée chaque trimestre.

Changer un seul de ces éléments peut modifier tous les autres. Prendre un studio, par exemple, change à la fois le loyer, l'aide au logement et la prime d'activité.

## Des outils utiles, mais chacun dans son coin

Les outils existent. La [CAF](https://www.caf.fr) propose ses simulateurs, [Service-Public](https://www.service-public.gouv.fr/particuliers/vosdroits/F38630) explique les règles pour les apprentis, et les sites d'annonces donnent une idée des loyers. Pour connaître ses droits, c'est là qu'il faut aller.

Mais ma question n'était pas « à combien ai-je droit ? ». C'était « **qu'est-ce qu'il me reste, dans chaque cas ?** ». Pour y répondre, je devais refaire une simulation par logement, noter les résultats, ajouter les charges et les courses, puis tout recommencer dès qu'un chiffre changeait. Je me perdais dans mes propres notes.

## Ce que j'ai voulu simplifier

J'ai donc construit [un simulateur logement](/outils/simulateur-logement) qui part de cette question-là. On indique sa situation une fois, on décrit jusqu'à quatre logements, et la page affiche pour chacun ce qu'il reste par mois. La meilleure solution est écrite en toutes lettres, en haut.

J'ai gardé trois règles :

1. **Un seul chiffre à comparer** : le reste par mois, après le logement et les dépenses courantes. Le détail des aides est juste en dessous.
2. **Tout se modifie.** Un loyer change, le résultat change aussitôt. Un exemple fictif est déjà rempli, pour comprendre sans rien saisir.
3. **Rien n'est envoyé.** Un salaire et un loyer sont des données personnelles. Le calcul se fait dans le navigateur, sans compte, et les chiffres y restent.

## Ce que j'ai appris en écrivant les calculs

Traduire les barèmes en code oblige à les comprendre. Trois effets m'ont surpris. Les montants viennent du simulateur, avec les barèmes de 2026, pour un apprenti fictif payé 1 300 € net dans une ville comme Bordeaux.

**Un loyer plus élevé ne donne pas plus d'aide.** Pour une personne seule, l'aide reste la même entre 300 € et 730 € de loyer hors charges : environ 308 € par mois. Au-delà, elle baisse vite.

| Loyer hors charges, studio seul | Aide au logement estimée |
|---|---|
| 300 € | 308 € |
| 500 € | 308 € |
| 730 € | 308 € |
| 800 € | 191 € |
| 850 € | 102 € |

À 800 €, on paie donc 70 € de loyer en plus qu'à 730 €, et on perd 117 € d'aide.

**Quelques euros de salaire peuvent tout changer.** Pour la prime d'activité, un apprenti doit gagner plus de 1 162,80 € net par mois. Dans l'exemple du studio, elle est nulle à 1 150 € et proche de 197 € à 1 170 €.

**Le loyer le plus bas n'est pas toujours la meilleure réponse.** Les charges, la part que l'on paie et les frais d'entrée comptent autant que le montant affiché dans l'annonce.

## Ce que l'outil ne fait pas

C'est une estimation, pas une réponse officielle. Le simulateur ne tient pas compte des enfants, des bourses, de l'épargne ou de Mobili-Jeune, et la CAF peut retenir d'autres ressources pour un étudiant. Avant de signer un bail, il faut refaire le calcul sur le site de la CAF.

Les barèmes changent aussi chaque année. La date de leur dernière vérification est affichée en haut de la page.

## Ce que j'en retiens

Je cherchais une réponse, et j'ai surtout trouvé une meilleure façon de poser la question. Voir plusieurs logements côte à côte, avec le même calcul, aide à décider plus calmement. Le budget ne dit pas tout : le trajet, la place et l'envie de changer comptent aussi. Mais au moins, on sait ce que chaque choix coûte.

Si vous hésitez vous aussi, [essayez le simulateur](/outils/simulateur-logement) avec vos chiffres. Et s'il manque un cas qui vous concerne, [écrivez-moi](/#contact).
