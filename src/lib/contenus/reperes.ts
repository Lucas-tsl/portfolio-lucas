// Repères posés dans les pages : ils disent quel contenu de content/site chaque élément affiche.
// Lucas connecté voit un stylo dessus (src/components/admin/stylos.tsx) ; pour les visiteurs, ce n'est qu'un attribut.
import type { Champ, Valeurs } from "./champs";

/** Un champ, ou un élément d'une liste désigné par sa valeur unique ; à défaut par son titre, avec son rang quand deux éléments peuvent avoir le même */
export type Pas = string | readonly [liste: string, valeur: string, rang?: number];
export type Cible = { type: "document" | "article"; nom: string; pas: Pas[] };

const ecrire = (nom: string, pas: readonly Pas[]) =>
  [nom, ...pas.map((p) => (typeof p === "string" ? p : `${p[0]}=${encodeURIComponent(p[1])}${p[2] === undefined ? "" : `@${p[2]}`}`))].join("/");

/** `{...modif("projets", ["projets", projet.id], "title")}` : le titre de ce projet se modifie ici */
export const modif = (document: string, ...pas: Pas[]) => ({ "data-modif": ecrire(document, pas) });
export const modifArticle = (slug: string) => ({ "data-modif": `article:${slug}` });
export const repereDe = (c: Cible) => (c.type === "article" ? `article:${c.nom}` : ecrire(c.nom, c.pas));

export function lireRepere(repere: string): Cible {
  if (repere.startsWith("article:")) return { type: "article", nom: repere.slice(8), pas: [] };
  const [nom, ...pas] = repere.split("/");
  return {
    type: "document",
    nom,
    pas: pas.map((p) => {
      const [, liste, valeur, rang] = /^([^=]+)=([^@]*)(?:@(\d+))?$/.exec(p) ?? [];
      if (liste === undefined) return p;
      return rang === undefined ? [liste, decodeURIComponent(valeur)] : [liste, decodeURIComponent(valeur), Number(rang)];
    }),
  };
}

type Liste = Extract<Champ, { type: "liste" }>;
/** Champ qui désigne un élément dans les repères */
export const cleDeListe = (liste: Liste) => liste.unique ?? liste.titre;

export type Endroit = {
  /** Où se trouvent les valeurs à modifier : noms de champs et rangs dans les listes */
  chemin: (string | number)[];
  /** Champs à montrer */
  champs: Champ[];
  /** Nom de ce qui est modifié */
  titre: string;
};

/** Retrouve l'endroit visé dans la dernière version du contenu ; null s'il a changé depuis la mise en ligne de la page */
export function trouver(champs: Champ[], valeurs: Valeurs, pas: readonly Pas[]): Endroit | null {
  let ici: Endroit = { chemin: [], champs, titre: "" };
  let contenu: Valeurs = valeurs;
  for (const [n, p] of pas.entries()) {
    const nom = typeof p === "string" ? p : p[0];
    const champ = ici.champs.find((c) => c.nom === nom);
    if (!champ) return null;
    if (typeof p !== "string") {
      if (champ.type !== "liste") return null;
      const elements = (contenu[nom] as Valeurs[] | undefined) ?? [];
      const egaux = elements.flatMap((e, i) => (e[cleDeListe(champ)] === p[1] ? [i] : []));
      const rang = p[2] !== undefined && egaux.includes(p[2]) ? p[2] : egaux[0];
      // Introuvable, ou plusieurs possibles : mieux vaut tout montrer qu'ouvrir le mauvais
      if (rang === undefined || (rang !== p[2] && egaux.length > 1)) return null;
      contenu = elements[rang];
      ici = { chemin: [...ici.chemin, nom, rang], champs: champ.champs, titre: String(contenu[champ.titre] ?? champ.label) };
    } else if (champ.type === "objet" && n < pas.length - 1) {
      if (!contenu[nom]) return null;
      contenu = contenu[nom] as Valeurs;
      ici = { chemin: [...ici.chemin, nom], champs: champ.champs, titre: champ.label };
    } else {
      // Un champ se termine toujours ici : une liste ou un objet se modifie alors en entier
      return n === pas.length - 1 ? { ...ici, champs: [champ], titre: champ.label } : null;
    }
  }
  return ici;
}

export const lireA = (valeurs: Valeurs, chemin: readonly (string | number)[]) =>
  chemin.reduce<unknown>((v, cle) => (v as Record<string | number, unknown>)[cle], valeurs) as Valeurs;

/** Copie de `valeurs` où ce qui se trouve à `chemin` est remplacé */
export function poserA<T>(valeurs: T, chemin: readonly (string | number)[], nouveau: unknown): T {
  if (!chemin.length) return nouveau as T;
  const [cle, ...suite] = chemin;
  const copie = (Array.isArray(valeurs) ? [...valeurs] : { ...valeurs }) as Record<string | number, unknown>;
  copie[cle] = poserA(copie[cle], suite, nouveau);
  return copie as T;
}
