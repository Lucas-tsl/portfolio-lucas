import fs from "node:fs";
import path from "node:path";

export type Tailles = Record<string, { width: number; height: number }>;

/** Largeur et hauteur lues dans l'en-tête d'un fichier WebP */
export function tailleWebp(o: Buffer): { width: number; height: number } | null {
  if (o.length < 30 || o.toString("latin1", 0, 4) !== "RIFF" || o.toString("latin1", 8, 12) !== "WEBP") return null;
  const type = o.toString("latin1", 12, 16);
  if (type === "VP8X") return { width: o.readUIntLE(24, 3) + 1, height: o.readUIntLE(27, 3) + 1 };
  if (type === "VP8 ") return { width: o.readUInt16LE(26) & 0x3fff, height: o.readUInt16LE(28) & 0x3fff };
  if (type === "VP8L") {
    const n = o.readUInt32LE(21);
    return { width: (n & 0x3fff) + 1, height: ((n >>> 14) & 0x3fff) + 1 };
  }
  return null;
}

/** Tailles des images d'un article, lues dans public/ à la construction du site */
export function taillesDesImages(body: string): Tailles {
  const tailles: Tailles = {};
  for (const [, src] of body.matchAll(/!\[[^\]]*\]\((\/images\/[\w./-]+\.webp)\)/g)) {
    if (src.includes("..")) continue;
    const fichier = path.join(process.cwd(), "public", src);
    const taille = fs.existsSync(fichier) ? tailleWebp(fs.readFileSync(fichier)) : null;
    if (taille) tailles[src] = taille;
  }
  return tailles;
}
