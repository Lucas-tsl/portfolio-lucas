"use server";

import { isAdmin } from "@/lib/admin-auth";
import { CHAMPS_ARTICLE, SLUG_ARTICLE, cheminArticle, ecrireArticle, lireArticle } from "@/lib/contenus/articles";
import { ranger, verifier, type Erreur, type Valeurs } from "@/lib/contenus/champs";
import { cheminDocument, documentParId } from "@/lib/contenus/documents";
import { lireFichier, publicationActive, publierFichier } from "@/lib/contenus/github";

export type Resultat = { etat: "publie" } | { etat: "refuse"; message: string; erreurs?: Erreur[] };

const refus = (message: string, erreurs?: Erreur[]): Resultat => ({ etat: "refuse", message, erreurs });
const CONFLIT = "Ce contenu a changé depuis l'ouverture de la page. Copier les modifications, recharger la page, puis recommencer.";
const INVALIDE = "Certains champs sont à corriger.";
const SHA = /^[0-9a-f]{40}$/;
const aujourdhui = () => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());

// Chaque action re-vérifie la session et le contenu : une action serveur est un point d'entrée HTTP à part entière
async function interdit(): Promise<Resultat | null> {
  if (!(await isAdmin())) return refus("La session a expiré. Se reconnecter dans un autre onglet, puis publier à nouveau.");
  return publicationActive() ? null : refus("La clé GitHub n'est pas configurée.");
}

async function publier(chemin: string, texte: string, sha: string | null, message: string): Promise<Resultat> {
  try {
    return (await publierFichier(chemin, texte, sha, message)) === "publie" ? { etat: "publie" } : refus(CONFLIT);
  } catch (error) {
    console.error("[contenus]", error);
    return refus("GitHub a refusé la publication. Vérifier que la clé GITHUB_CONTENU_TOKEN n'a pas expiré, puis réessayer.");
  }
}

export async function publierDocument(id: string, sha: string, valeurs: Valeurs): Promise<Resultat> {
  const non = await interdit();
  if (non) return non;
  const doc = documentParId(String(id));
  if (!doc || !SHA.test(String(sha))) return refus("Demande invalide.");
  const erreurs = verifier(doc.champs, valeurs);
  if (erreurs.length) return refus(INVALIDE, erreurs);
  const texte = `${JSON.stringify({ maj: aujourdhui(), ...ranger(doc.champs, valeurs) }, null, 2)}\n`;
  return publier(cheminDocument(doc.id), texte, sha, `contenu: ${doc.titre} modifié depuis l'admin`);
}

/** `sha` null : nouvel article */
export async function publierArticle(slug: string, sha: string | null, valeurs: Valeurs): Promise<Resultat> {
  const non = await interdit();
  if (non) return non;
  if (typeof slug !== "string" || !SLUG_ARTICLE.test(slug) || slug === "nouveau" || slug === "forum") {
    return refus("L'adresse de l'article doit avoir au moins 3 caractères : minuscules sans accent, chiffres et tirets.");
  }
  if (sha !== null && !SHA.test(String(sha))) return refus("Demande invalide.");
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
  return publier(cheminArticle(slug), ecrireArticle(valeurs, autres), sha, `contenu: article ${slug} ${sha ? "modifié" : "ajouté"} depuis l'admin`);
}
