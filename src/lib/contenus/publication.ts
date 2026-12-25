// Ouverture et publication des contenus, pour src/app/api/admin/contenu : la même porte sert à /admin/contenus et à la barre affichée sur le site.

import { isAdmin } from "@/lib/admin-auth";
import { CHAMPS_ARTICLE, SLUG_ARTICLE, cheminArticle, ecrireArticle, lireArticle } from "./articles";
import { ranger, verifier, type Champ, type Erreur, type Valeurs } from "./champs";
import { cheminDocument, documentParId } from "./documents";
import { lireBrouillon, oublierBrouillon, type Brouillon } from "./brouillons";
import { lireFichier, publicationActive, publierFichier, supprimerFichier, type PhotoEnvoyee, type Publication } from "./github";
import { photosValides } from "./photos";

export type Resultat = { etat: "publie"; commit: string } | { etat: "refuse"; message: string; erreurs?: Erreur[] };

const refus = (message: string, erreurs?: Erreur[]): Resultat => ({ etat: "refuse", message, erreurs });
const CONFLIT = "Ce contenu a changé depuis l'ouverture de la page. Copier les modifications, recharger la page, puis recommencer.";
const INVALIDE = "Certains champs sont à corriger.";
const SHA = /^[0-9a-f]{40}$/;
const aujourdhui = () => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());

// La session est revérifiée ici à chaque publication, quel que soit l'écran d'où elle part
async function interdit(): Promise<Resultat | null> {
  if (!(await isAdmin())) return refus("La session a expiré. Se reconnecter dans un autre onglet, puis publier à nouveau.");
  return publicationActive() ? null : refus("La clé GitHub n'est pas configurée.");
}

async function tenter(operation: Promise<Publication>): Promise<Resultat> {
  try {
    const p = await operation;
    return p.etat === "publie" ? p : refus(CONFLIT);
  } catch (error) {
    console.error("[contenus]", error);
    return refus("GitHub a refusé la publication. Vérifier que la clé GITHUB_CONTENU_TOKEN n'a pas expiré, puis réessayer.");
  }
}

export async function publierDocument(id: string, sha: string, valeurs: Valeurs, photos: PhotoEnvoyee[] = []): Promise<Resultat> {
  const non = await interdit();
  if (non) return non;
  const doc = documentParId(String(id));
  if (!doc || !SHA.test(String(sha)) || !photosValides(photos)) return refus("Demande invalide.");
  const erreurs = verifier(doc.champs, valeurs);
  if (erreurs.length) return refus(INVALIDE, erreurs);
  const texte = `${JSON.stringify({ maj: aujourdhui(), ...ranger(doc.champs, valeurs) }, null, 2)}\n`;
  return tenter(publierFichier(cheminDocument(doc.id), texte, sha, `contenu: ${doc.titre} modifié depuis l'admin`, photos));
}

/** `sha` null : nouvel article */
export async function publierArticle(slug: string, sha: string | null, valeurs: Valeurs, photos: PhotoEnvoyee[] = []): Promise<Resultat> {
  const non = await interdit();
  if (non) return non;
  if (typeof slug !== "string" || !SLUG_ARTICLE.test(slug) || slug === "nouveau" || slug === "forum") {
    return refus("L'adresse de l'article doit avoir au moins 3 caractères : minuscules sans accent, chiffres et tirets.");
  }
  if ((sha !== null && !SHA.test(String(sha))) || !photosValides(photos)) return refus("Demande invalide.");
  const erreurs = verifier(CHAMPS_ARTICLE, valeurs);
  if (erreurs.length) return refus(INVALIDE, erreurs);

  let autres = ['status: "Publié"'];
  if (sha !== null) {
    try {
      const actuel = await lireFichier(cheminArticle(slug));
      if (actuel?.sha !== sha) return refus(CONFLIT);
      autres = [`updatedAt: "${aujourdhui()}"`, ...lireArticle(actuel.texte).autres.filter((l) => !l.startsWith("updatedAt:"))];
    } catch (error) {
      console.error("[contenus]", error);
      return refus("GitHub ne répond pas. Réessayer dans un instant.");
    }
  }
  const resultat = await tenter(publierFichier(cheminArticle(slug), ecrireArticle(valeurs, autres), sha, `contenu: article ${slug} ${sha ? "modifié" : "ajouté"} depuis l'admin`, photos));
  // L'article est publié : un brouillon qui resterait serait seulement gênant
  if (resultat.etat === "publie") await oublierBrouillon(slug).catch((error) => console.error("[contenus]", error));
  return resultat;
}

export async function supprimerArticle(slug: string, sha: string): Promise<Resultat> {
  const non = await interdit();
  if (non) return non;
  if (!SLUG_ARTICLE.test(String(slug)) || !SHA.test(String(sha))) return refus("Demande invalide.");
  const resultat = await tenter(supprimerFichier(cheminArticle(slug), sha, `contenu: article ${slug} supprimé depuis l'admin`));
  if (resultat.etat === "publie") await oublierBrouillon(slug).catch((error) => console.error("[contenus]", error));
  return resultat;
}

export type Cible = { type: "document"; id: string; sha: string } | { type: "article"; slug: string | null; sha: string | null };
export type Ouverture = { titre: string; champs: Champ[]; depart: Valeurs; cible: Cible; brouillon?: Brouillon } | { probleme: "session" | "cle" | "github" | "absent" };

/** Dernière version d'un contenu sur GitHub, prête à modifier */
export async function ouvrir(type: string | null, nom: string): Promise<Ouverture> {
  if (!(await isAdmin())) return { probleme: "session" };
  if (!publicationActive()) return { probleme: "cle" };
  const doc = type === "document" ? documentParId(nom) : undefined;
  if (!doc && (type !== "article" || !SLUG_ARTICLE.test(nom))) return { probleme: "absent" };
  try {
    const fichier = await lireFichier(doc ? cheminDocument(doc.id) : cheminArticle(nom));
    if (!fichier) return { probleme: "absent" };
    if (!doc) {
      const brouillon = (await lireBrouillon(nom)) ?? undefined;
      const depart = brouillon?.valeurs ?? lireArticle(fichier.texte).valeurs;
      // Version de départ du brouillon : si l'article a changé depuis, la publication est refusée au lieu de l'écraser
      return { titre: String(depart.title ?? "Article"), champs: CHAMPS_ARTICLE, depart, brouillon, cible: { type: "article", slug: nom, sha: brouillon ? brouillon.base : fichier.sha } };
    }
    return { titre: doc.titre, champs: doc.champs, depart: sansDate(JSON.parse(fichier.texte) as Valeurs), cible: { type: "document", id: doc.id, sha: fichier.sha } };
  } catch (error) {
    console.error("[contenus]", error);
    return { probleme: "github" };
  }
}

/** La date de mise à jour (« maj ») est posée à la publication, elle ne se saisit pas */
export function sansDate(contenu: Valeurs): Valeurs {
  const valeurs = { ...contenu };
  delete valeurs.maj;
  return valeurs;
}
