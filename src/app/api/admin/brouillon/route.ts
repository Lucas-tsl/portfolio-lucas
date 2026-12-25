// Garder (POST) ou jeter (DELETE) le brouillon d'un article.
import { NextRequest, NextResponse } from "next/server";
import { SLUG_ARTICLE } from "@/lib/contenus/articles";
import { enregistrerBrouillon, oublierBrouillon } from "@/lib/contenus/brouillons";
import type { Valeurs } from "@/lib/contenus/champs";
import { photosValides } from "@/lib/contenus/photos";
import { json, lireDemande } from "@/lib/contenus/requete";

export const dynamic = "force-dynamic";

const refus = (message: string) => json({ etat: "refuse", message });

export async function POST(req: NextRequest) {
  const demande = await lireDemande(req);
  if (demande instanceof NextResponse) return demande;
  const { slug, sha = null, valeurs, photos = [] } = demande;
  if (typeof slug !== "string" || !SLUG_ARTICLE.test(slug) || slug === "nouveau" || slug === "forum") return refus("Donner d'abord un titre à l'article.");
  if (!valeurs || typeof valeurs !== "object" || JSON.stringify(valeurs).length > 500_000 || !photosValides(photos)) return refus("Demande invalide.");
  await enregistrerBrouillon(slug, valeurs as Valeurs, photos, typeof sha === "string" ? sha : null);
  return json({ etat: "garde" });
}

export async function DELETE(req: NextRequest) {
  const demande = await lireDemande(req);
  if (demande instanceof NextResponse) return demande;
  await oublierBrouillon(String(demande.slug));
  return json({ etat: "jete" });
}
