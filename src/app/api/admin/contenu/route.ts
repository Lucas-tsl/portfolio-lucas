// Ouvrir (GET), publier (POST) et supprimer (DELETE) un contenu du site. Session vérifiée côté serveur à chaque appel (src/lib/contenus/publication.ts).
import { NextRequest, NextResponse } from "next/server";
import type { Valeurs } from "@/lib/contenus/champs";
import type { PhotoEnvoyee } from "@/lib/contenus/github";
import { ouvrir, publierArticle, publierDocument, supprimerArticle, type Cible } from "@/lib/contenus/publication";
import { json, lireDemande } from "@/lib/contenus/requete";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  return json(await ouvrir(searchParams.get("type"), searchParams.get("nom") ?? ""));
}

export async function POST(req: NextRequest) {
  const demande = await lireDemande(req);
  if (demande instanceof NextResponse) return demande;
  const { cible, valeurs, photos = [] } = demande as { cible?: Cible; valeurs?: Valeurs; photos?: PhotoEnvoyee[] };
  if (!cible || !valeurs || typeof valeurs !== "object") return json({}, 400);
  if (cible.type === "document") return json(await publierDocument(cible.id, cible.sha, valeurs, photos));
  if (cible.type === "article") return json(await publierArticle(cible.slug ?? "", cible.sha ?? null, valeurs, photos));
  return json({}, 400);
}

export async function DELETE(req: NextRequest) {
  const demande = await lireDemande(req);
  if (demande instanceof NextResponse) return demande;
  return json(await supprimerArticle(String(demande.slug), String(demande.sha)));
}
