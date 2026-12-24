// Vendeurs IA de la ville : POST { boutique, message, avant, dernieres } -> { mode: "ia", texte, refs } ou { mode: "catalogue", raison }.
// En mode « catalogue », le jeu affiche sa propre réponse. Règles, quota et contrôle : src/lib/ville-vendeur.ts.
import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { lireDemande, repondreIA } from "@/lib/ville-vendeur";

const HOTES = new Set(["lucas-troteseil.fr", "www.lucas-troteseil.fr", "localhost"]);
function memeSite(req: NextRequest): boolean {
  try {
    const hote = new URL(req.headers.get("origin") ?? "").hostname;
    return HOTES.has(hote) || hote.endsWith("-portfolio-lucas.lulu-tslpeyo.workers.dev");
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  if (!memeSite(req)) return new NextResponse(null, { status: 403 });
  const texte = await req.text();
  if (texte.length > 4000) return new NextResponse(null, { status: 413 });
  let demande;
  try {
    demande = lireDemande(JSON.parse(texte));
  } catch {
    demande = null;
  }
  if (!demande) return new NextResponse(null, { status: 400 });
  const sansCache = { headers: { "Cache-Control": "no-store" } };
  try {
    const { env } = await getCloudflareContext({ async: true });
    return NextResponse.json(await repondreIA(demande, env as never, req.headers.get("cf-connecting-ip") ?? "local"), sansCache);
  } catch (error) {
    console.error("ville-vendeur:", error instanceof Error ? error.message.slice(0, 160) : "erreur");
    return NextResponse.json({ mode: "catalogue", raison: "indisponible" }, sansCache);
  }
}
