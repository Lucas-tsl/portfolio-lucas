// Question au micro : POST ?boutique=…[&langue=en] avec un WAV de 12 s au plus -> { mode: "texte", texte }, { mode: "rien" } ou { mode: "non", raison }.
// Modèle, quota et limites : src/lib/ville-ecoute.ts.
import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { dureeWav, ecouter, lireBoutique, TAILLE_MAX } from "@/lib/ville-ecoute";
import { lireLangue } from "@/lib/ville-langue";
import { memeSite } from "@/lib/ville-origine";

export async function POST(req: NextRequest) {
  if (!memeSite(req)) return new NextResponse(null, { status: 403 });
  const taille = Number(req.headers.get("content-length"));
  if (!(taille > 0 && taille <= TAILLE_MAX)) return new NextResponse(null, { status: 413 });
  const boutique = lireBoutique(req.nextUrl.searchParams.get("boutique")), son = await req.arrayBuffer(), duree = dureeWav(son);
  if (!boutique || !duree) return new NextResponse(null, { status: 400 });
  const sansCache = { headers: { "Cache-Control": "no-store" } };
  try {
    const { env } = await getCloudflareContext({ async: true });
    return NextResponse.json(await ecouter(boutique, son, duree, env as never, req.headers.get("cf-connecting-ip") ?? "local", lireLangue(req.nextUrl.searchParams.get("langue"))), sansCache);
  } catch (error) {
    console.error("ville-ecoute:", error instanceof Error ? error.message.slice(0, 160) : "erreur");
    return NextResponse.json({ mode: "non", raison: "indisponible" }, sansCache);
  }
}
