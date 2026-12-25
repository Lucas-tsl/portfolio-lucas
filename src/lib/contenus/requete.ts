// Porte commune des écritures de l'admin (/api/admin/*).
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { PHOTOS_MAX, TAILLE_BASE64_MAX } from "./photos";

const TAILLE_MAX = PHOTOS_MAX * TAILLE_BASE64_MAX + 1_000_000;

export const json = (corps: unknown, status = 200) => NextResponse.json(corps, { status, headers: { "Cache-Control": "private, no-store" } });

/** Corps JSON d'une demande de Lucas connecté, ou la réponse de refus à renvoyer */
export async function lireDemande(req: NextRequest): Promise<Record<string, unknown> | NextResponse> {
  // Un autre site ne peut pas publier à la place de Lucas, même s'il est connecté
  const origine = req.headers.get("origin");
  if (!origine || !URL.canParse(origine) || new URL(origine).host !== req.headers.get("host")) return json({}, 403);
  // Avant de lire le corps : un inconnu ne fait rien travailler
  if (!(await isAdmin())) return json({ etat: "refuse", message: "La session a expiré. Se reconnecter dans un autre onglet, puis recommencer." });
  const texte = await req.text();
  if (texte.length > TAILLE_MAX) return json({ etat: "refuse", message: "Trop de photos à la fois. Publier en plusieurs fois." });
  try {
    const corps: unknown = JSON.parse(texte);
    return corps && typeof corps === "object" && !Array.isArray(corps) ? (corps as Record<string, unknown>) : json({}, 400);
  } catch {
    return json({}, 400);
  }
}
