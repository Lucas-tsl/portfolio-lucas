// Messages affichés en ce moment dans le bandeau du haut des sites des marques : GET -> { jozz: ["…"], pureden: [], … }.
// Une marque absente de la réponse n'a pas pu être lue. Lecture et filtre : src/lib/ville-bandeaux.ts.
import { NextResponse } from "next/server";
import { DUREE_CACHE, lireBandeaux, type Bandeaux } from "@/lib/ville-bandeaux";

export const dynamic = "force-dynamic";

// Une lecture des sites par demi-heure et par instance du Worker, partagée entre les visiteurs
let garde: { fin: number; lecture: Promise<Bandeaux> } | null = null;

export async function GET() {
  if (!garde || garde.fin < Date.now()) garde = { fin: Date.now() + DUREE_CACHE, lecture: lireBandeaux() };
  const courante = garde;
  const bandeaux = await courante.lecture;
  if (!Object.keys(bandeaux).length) courante.fin = Math.min(courante.fin, Date.now() + 60_000); // aucun site n'a répondu : nouvel essai dans une minute
  return NextResponse.json(bandeaux, { headers: { "Cache-Control": "public, max-age=600" } });
}
