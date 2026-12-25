// Aperçu d'un article : même rendu que la page du blog.
import { NextRequest, NextResponse } from "next/server";
import { renderMarkdown } from "@/components/sections/markdown-reader";
import { json, lireDemande } from "@/lib/contenus/requete";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const demande = await lireDemande(req);
  if (demande instanceof NextResponse) return demande;
  return json({ html: renderMarkdown(String(demande.corps ?? "")) });
}
