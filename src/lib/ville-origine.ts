import type { NextRequest } from "next/server";

const HOTES = new Set(["lucas-troteseil.fr", "www.lucas-troteseil.fr", "localhost"]);
/** Vrai si la demande vient du jeu : le site, une version de test ou un poste local. */
export function memeSite(req: NextRequest): boolean {
  try {
    const hote = new URL(req.headers.get("origin") ?? "").hostname;
    return HOTES.has(hote) || hote.endsWith("-portfolio-lucas.lulu-tslpeyo.workers.dev");
  } catch {
    return false;
  }
}
