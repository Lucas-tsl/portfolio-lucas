// Vendeurs IA de la ville : POST { boutique, message, avant, dernieres, langue? } -> { mode: "ia", texte, refs } ou { mode: "catalogue", raison }.
// En mode « catalogue », le jeu affiche sa propre réponse. Règles, quota et contrôle : src/lib/ville-vendeur.ts.
import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { memeSite } from "@/lib/ville-origine";
import { lireDemande, repondreIA } from "@/lib/ville-vendeur";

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
