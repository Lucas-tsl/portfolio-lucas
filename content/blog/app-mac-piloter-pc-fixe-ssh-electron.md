---
title: "Piloter mon PC fixe depuis mon Mac : l'app que j'ai construite autour de SSH"
summary: "Mes sites de test tournent sur un PC fixe, et je travaille souvent sur un Mac, parfois loin de lui. J'ai donc construit Pilotage, une app Mac qui se connecte au PC, lance les conteneurs, copie les fichiers, surveille mes sites et prépare mes envois vers WordPress.org. Voici comment elle marche, et ce que je l'empêche de faire."
seoTitle: "Piloter un PC Windows depuis un Mac avec SSH"
description: "Conteneurs Docker, fichiers, terminal et coffre Touch ID : comment j'ai construit une app Mac avec Electron pour piloter mon PC Windows par SSH."
category: "Projet / Outils"
tags: ["electron", "ssh", "macos", "docker", "powershell", "securite", "wordpress"]
publishedAt: "2026-12-28"
updatedAt: "2026-12-31"
status: "Publié"
---

Mes boutiques de test WordPress et PrestaShop tournent dans Docker, sur un PC fixe sous Windows. Moi, je suis souvent sur un MacBook, et pas toujours dans la même maison que le PC.

## Pourquoi j'ai voulu créer cette app

Mon but était simple : gagner du temps sur mes tâches de tous les jours. Lancer un site de test, récupérer un fichier, vérifier qu'un site répond, voir si une extension est à mettre à jour : rien de difficile, mais chaque geste se faisait à un endroit différent.

L'autre raison, ce sont les performances. Mon PC fixe est ma machine la plus puissante, et je voulais en profiter depuis le Mac plutôt que d'y refaire toute l'installation :

| Élément | Mon PC fixe | Mon Mac |
| --- | --- | --- |
| Modèle | PC de bureau | MacBook Pro 13 pouces (2020) |
| Processeur | AMD Ryzen 7 5800X, 8 cœurs et 16 threads | Apple M1, 8 cœurs |
| Mémoire | 32 Go de DDR4 | 8 Go, partagés avec la partie graphique |
| Carte graphique | NVIDIA GeForce RTX 4060, 8 Go | Intégrée à la puce M1 |
| Disque | SSD NVMe de 1 To | SSD de 500 Go |
| Système | Windows 11 Professionnel | macOS Tahoe 26 |
| Rôle | Docker Desktop avec WSL 2, sites de test | Pilotage, terminal et éditeur |

La mémoire fait la plus grande différence : 32 Go d'un côté, 8 Go de l'autre. Le PC a donc bien plus de place pour les conteneurs, et le Mac garde la sienne pour le reste.

Cette puissance sert surtout à mon banc d'essai. Mes extensions doivent marcher sur des boutiques récentes comme sur des anciennes, alors j'en garde sept prêtes à démarrer : une sous WordPress 7.2, et six sous PrestaShop, de la version 1.7.5 à la 9.2. Elles couvrent PHP de la version 7.1 à la 8.5. Tout cela tourne sur le PC, et le Mac n'a qu'à afficher le résultat.

Il me fallait d'abord un accès à mon PC fixe depuis le terminal du Mac, même quand je ne suis pas chez moi. Une commande a suffi : `ssh pc`. Une clé, un réseau privé avec [Tailscale](https://tailscale.com), aucun port ouvert sur la box, et j'avais un terminal du PC sur le Mac.

L'accès était réglé, pas le quotidien. Pour ouvrir une boutique, il fallait encore connaître son port, créer un tunnel et garder une fenêtre ouverte. Et je voulais aussi voir l'état de mes sites d'un coup d'œil, sans avoir à le chercher.

J'ai donc construit **Pilotage**, une app Mac qui réunit tout cela.

![La vue d'ensemble de Pilotage : huit tuiles pour le PC, les conteneurs, les fichiers, les dépôts, les sites, la surveillance, les mots de passe et la barre du Mac, puis la liste des choses à faire et la santé du PC](/images/projects/pilotage-mac/vue-ensemble.webp)

*Les captures de cet article montrent la vraie interface, avec des données de démonstration.*

## Une question en ouvrant l'app : qu'est-ce qui m'attend ?

L'écran d'accueil ne commence pas par des graphiques, mais par une phrase : « Une chose t'attend », ou « Rien ne t'attend ». Dessous, l'app classe ce qui demande une action : un site en panne, une sauvegarde manquée, une extension plus récente sur GitHub que sur WordPress.org, une pull request oubliée depuis un mois.

Le reste est rangé par onglet :

- **Conteneurs** : lancer, arrêter ou ouvrir chaque site de test ;
- **Fichiers** : copier dans les deux sens, ou ouvrir un dossier du PC dans VS Code ;
- **Dépôts** : comparer les versions et préparer un envoi ;
- **Sites** : mesurer la vitesse avec Lighthouse et contrôler le référencement ;
- **Surveillance** : être prévenu si un site tombe, puis quand il revient.

Quand la fenêtre est fermée, une icône reste dans la barre du Mac. Un « ! » apparaît à côté si quelque chose ne va pas.

## Rien à installer sur le PC

L'app est faite avec Electron, mais elle ne contient pas de bibliothèque SSH. Elle lance les commandes `ssh` et `sftp` déjà présentes sur le Mac, avec la même clé et les mêmes réglages que dans le Terminal. Si `ssh pc` marche, l'app marche.

Côté PC, il n'y a pas de programme à moi qui tourne en permanence. L'app envoie un petit script PowerShell, lit sa réponse en JSON, et c'est tout.

![L'onglet Conteneurs : deux boutiques de test et un site vitrine lancés, une ancienne boutique arrêtée, avec des boutons Ouvrir, Arrêter et Lancer](/images/projects/pilotage-mac/conteneurs.webp)

Le bouton « Ouvrir » crée un tunnel vers le bon port, puis ouvre le navigateur. La boutique du PC s'affiche à l'adresse `localhost` du Mac, et personne d'autre ne peut la voir.

### Un nom de fichier n'est pas du code

Envoyer des commandes à distance pose vite un problème : un fichier peut s'appeler presque n'importe comment. Si son nom est collé tel quel dans une commande, un guillemet ou un `$` peut en changer le sens.

Les paramètres voyagent donc à part, en JSON encodé en base64, et le script les relit comme de simples données :

```js
const b64 = Buffer.from(JSON.stringify(params), 'utf8').toString('base64');
const script = PREAMBULE
  .replace('PARAMS', () => b64)
  .replace('CORPS', () => corps.trim());
```

Windows ajoute une contrainte : `cmd.exe` refuse une ligne de plus de 8 191 caractères. L'app s'arrête avant, avec un message clair, plutôt que d'envoyer une commande coupée en deux.

## Des alertes auxquelles on peut croire

Une alerte qui se trompe trois fois n'est plus lue la quatrième. Quand un site ne répond pas, l'app attend trente secondes et réessaie. Si elle n'obtient toujours aucune réponse, elle interroge un autre service. S'il est muet lui aussi, c'est sans doute le Mac qui n'a plus internet, et elle ne dit rien.

![L'onglet Surveillance : deux sites de démonstration en ligne, leur temps de réponse, une panne passée de sept minutes et les réglages](/images/projects/pilotage-mac/surveillance.webp)

L'app surveille tant qu'elle est ouverte et que le Mac est éveillé. Depuis la version 0.10, GitHub peut prendre le relais quand le Mac est éteint : il vérifie les sites environ une fois par heure et ouvre un ticket si l'un d'eux ne répond pas.

## Publier sans jamais publier par erreur

Envoyer une extension sur WordPress.org est public et difficile à rattraper. C'est la partie où j'ai le plus réfléchi à ce que l'app **ne doit pas** faire.

![L'écran d'envoi : six étapes, de Plugin Check à la mise à disposition des sites, et un terminal qui attend que l'on tape OUI](/images/projects/pilotage-mac/envoi.webp)

Elle vérifie que tout est prêt et ouvre l'assistant d'envoi dans un terminal. Ensuite, c'est à moi : je lis la simulation, je tape `OUI`, puis je valide le mot de passe avec Entrée. Il n'y a pas de bouton « Tout envoyer ».

À la fin, l'app vérifie dans le dépôt de WordPress.org que la version est bien arrivée. Elle distingue « reçue » de « proposée aux sites », car plusieurs heures peuvent séparer les deux.

## Un coffre qui dépend du Mac

La version 0.7.0 a ajouté un coffre de mots de passe, ouvert avec Touch ID. Le fichier est chiffré, et la clé qui le protège est créée dans la Secure Enclave, la puce de sécurité du Mac, d'où elle ne sort pas. Un petit programme en Swift fait le lien, car Electron ne sait pas parler à cette puce.

Le coffre se referme au bout de cinq minutes, ou dès que le Mac est verrouillé ou mis en veille. Un mot de passe copié s'efface du presse-papiers après trente secondes.

Ce choix a un prix : copier le fichier sur un autre Mac ne sert à rien. Depuis la version 0.9, une copie de secours, chiffrée avec un code à garder ailleurs, peut donc aller sur le PC. Sans cette copie et son code, perdre le Mac, c'est perdre le coffre.

## Tester sans PC sous la main

Comment tester automatiquement une app qui a besoin d'un PC Windows allumé ? J'ai fabriqué un faux PC. Sous Linux, un script démarre un vrai serveur SSH, avec PowerShell 7 et une fausse commande `docker`. L'app s'y connecte comme au vrai.

À chaque pull request, GitHub lance ces tests, puis installe l'app sur un vrai Mac, la met à jour pendant qu'elle est ouverte et vérifie qu'elle redémarre. Une version n'est publiée que si les tests passent.

## Ce que j'en retiens

- **Partir de ce qui marche déjà.** SSH règle la connexion, le chiffrement et les droits. L'app n'ajoute que des boutons.
- **Montrer la commande.** Les actions lancées sur le PC sont notées dans un journal. Je sais ce qui a été fait, et je pourrais le refaire à la main.
- **Décider de ce que l'app ne fera pas.** Un clic peut lancer un conteneur. Il ne doit pas suffire à publier une extension.

L'app est passée de la version 0.5.0 à la 0.12.0 en cinq jours. Elle est faite pour mes machines et son code reste privé, mais [sa fiche projet](/projects/pilotage-mac) en montre davantage.
