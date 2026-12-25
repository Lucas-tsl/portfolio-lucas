// Ouvre un PDF dans le navigateur et en sort le texte. Le fichier n'est jamais envoyé : aucun appel réseau ne le contient.
import type { Morceau } from "@/lib/outils-perso/fiche-pdf";

export const TAILLE_MAX = 15 * 1024 * 1024;
const PAGES_MAX = 60;

export type Echec = "taille" | "motdepasse" | "scan" | "illisible";
export class ErreurPdf extends Error {
  constructor(readonly echec: Echec) {
    super(echec);
  }
}

/** Chargée au premier PDF choisi. La condition garde la bibliothèque hors du paquet du serveur, qui n'en a jamais besoin. */
const charger = async () => (typeof window !== "undefined" ? import("pdfjs-dist/legacy/build/pdf.mjs") : null);

export async function lirePages(fichier: File): Promise<Morceau[][]> {
  if (fichier.size > TAILLE_MAX) throw new ErreurPdf("taille");
  const pdfjs = await charger();
  if (!pdfjs) throw new ErreurPdf("illisible");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
  const tache = pdfjs.getDocument({ data: new Uint8Array(await fichier.arrayBuffer()), disableFontFace: true, verbosity: 0 });
  try {
    const pdf = await tache.promise;
    const pages: Morceau[][] = [];
    for (let n = 1; n <= Math.min(pdf.numPages, PAGES_MAX); n++) {
      const { items } = await (await pdf.getPage(n)).getTextContent();
      // Le texte tourné (mentions dans la marge) est ignoré
      pages.push(items.flatMap((i) => ("str" in i && Math.abs(i.transform[1]) < 0.01 ? [{ texte: i.str, x: i.transform[4], y: i.transform[5], largeur: i.width, hauteur: i.height }] : [])));
    }
    if (pages.flat().reduce((t, m) => t + m.texte.trim().length, 0) < 80) throw new ErreurPdf("scan");
    return pages;
  } catch (e) {
    if (e instanceof ErreurPdf) throw e;
    throw new ErreurPdf(e instanceof Error && e.name === "PasswordException" ? "motdepasse" : "illisible");
  } finally {
    await tache.destroy();
  }
}
