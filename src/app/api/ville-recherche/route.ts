// Recherche par le sens dans la ville : POST { message, langue? } -> { mode: "sens", produits, note? }, { mode: "stop", texte } ou { mode: "mots", raison }.
// En mode « mots », le jeu cherche lui-même dans le catalogue. Règles et classement : src/lib/ville-recherche.ts.
import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { lireLangue, type Langue } from "@/lib/ville-langue";
import { memeSite } from "@/lib/ville-origine";
import { lireRecherche, rechercher, VECTEURS } from "@/lib/ville-recherche";

export async function POST(req: NextRequest) {
  if (!memeSite(req)) return new NextResponse(null, { status: 403 });
  const texte = await req.text();
  if (texte.length > 1000) return new NextResponse(null, { status: 413 });
  let message, langue: Langue = "fr";
  try {
    const corps = JSON.parse(texte);
    message = lireRecherche(corps);
    langue = lireLangue(corps?.langue);
  } catch {
    message = null;
  }
  if (!message) return new NextResponse(null, { status: 400 });
  const sansCache = { headers: { "Cache-Control": "no-store" } };
  try {
    const { env } = await getCloudflareContext({ async: true });
    const lire = async () => {
      const r = await (env as unknown as { ASSETS: { fetch: (u: string) => Promise<Response> } }).ASSETS.fetch(`https://assets.local${VECTEURS}`);
      if (!r.ok) throw new Error(`vecteurs introuvables (${r.status})`);
      return r.arrayBuffer();
    };
    return NextResponse.json(await rechercher(message, env as never, req.headers.get("cf-connecting-ip") ?? "local", lire, langue), sansCache);
  } catch (error) {
    console.error("ville-recherche:", error instanceof Error ? error.message.slice(0, 160) : "erreur");
    return NextResponse.json({ mode: "mots", raison: "indisponible" }, sansCache);
  }
}
