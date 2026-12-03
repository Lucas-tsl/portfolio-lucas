---
title: Saito Store Locator — documentation
summary: Publier la carte de vos points de vente, importer vos magasins et soigner le référencement local.
---

## Installation

1. Téléchargez l'archive depuis le [dépôt GitHub](https://github.com/Lucas-tsl/saito-store-locator) (**Code > Download ZIP**).
2. Envoyez-la dans **Extensions > Ajouter > Téléverser une extension**, puis activez l'extension.
3. Importez vos magasins, puis placez le shortcode `[saito_store_locator]` sur une page.

## Afficher la carte

| Shortcode | Effet |
|---|---|
| `[saito_store_locator]` | Recherche, carte et liste des magasins les plus proches |
| `[saito_store_locator results="6"]` | 6 résultats au lieu du réglage par défaut |
| `[saito_store_locator theme="dark"]` | Thème sombre sur cette page |
| `[saito_store_locator width="full"]` | Toute la largeur de la page (`width="content"` : largeur du texte) |
| `[saito_store_locator_list]` | Liste HTML complète des magasins, par pays puis par ville |

## Importer les magasins

### Fichier CSV

Colonnes obligatoires : `name`, `latitude`, `longitude`. Colonnes reconnues : `id_store`, `active`, `address1`, `address2`, `postcode`, `city`, `country`, `phone`, `website`, `enseigne`, `services` (séparés par des virgules), `horaires` et `icone` (`signature` pour un marqueur mis en avant, `rouge` pour un marqueur rouge). Les en-têtes en français (`nom`, `ville`, `code postal`, `telephone`…) sont acceptés.

Un rapport s'affiche avant la mise en ligne de la nouvelle liste. Dix sauvegardes restent restaurables, et la liste s'exporte en CSV.

### Horaires

En texte libre, un segment par groupe de jours, séparés par `;`, `|` ou un retour à la ligne :

- `Lundi-Samedi 9h30-19h30 ; Dimanche fermé`
- `Lun au ven 9h-12h 14h-19h | Sam 9h-18h`
- `Tous les jours 10h-20h`

Un texte non reconnu est affiché tel quel et signalé dans le rapport d'import.

### Google Sheets

La liste peut être synchronisée depuis une feuille Google Sheets, à la demande ou chaque jour, avec un garde-fou et une alerte par e-mail en cas de problème.

### Adresses sans coordonnées

Pour un magasin français sans latitude ni longitude, la position est calculée depuis l'adresse par le service public de géocodage de l'IGN (50 adresses au plus par import).

## Référencement local

Chaque magasin a sa propre URL (`?magasin=…`) avec titre, description, URL canonique et données structurées `schema.org/Store`. Ces pages sont ajoutées au plan du site (WordPress ou Yoast SEO). L'extension est compatible avec Yoast SEO et Rank Math.

## Services externes

- Fonds de carte **OpenStreetMap** par défaut, ou **MapTiler** si une clé est renseignée. Cette clé est visible dans les pages : limitez-la à votre domaine dans votre compte MapTiler.
- **Géoplateforme IGN** pour le géocodage des adresses françaises à l'import.
- **Google Sheets** pour la synchronisation, si une feuille est configurée.

## Questions fréquentes

**La position du visiteur est-elle demandée à l'ouverture de la page ?**
Non, uniquement s'il clique sur « Autour de moi ».

**Comment est calculé l'état « Ouvert / Fermé » ?**
À partir des horaires du magasin, dans le fuseau horaire du site.
