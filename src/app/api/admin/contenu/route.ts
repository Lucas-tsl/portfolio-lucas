// Ouvrir (GET) et publier (POST) un contenu du site. Session vérifiée côté serveur à chaque appel (src/lib/contenus/publication.ts).
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import type { Valeurs } from "@/lib/contenus/champs";
import { ouvrir, publierArticle, publierDocument, type Cible } from "@/lib/contenus/publication";

export const dynamic = "force-dynamic";

const TAILLE_MAX = 1_000_000;
const json = (corps: unknown, status = 200) => NextResponse.json(corps, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  return json(await ouvrir(searchParams.get("type"), searchParams.get("nom") ?? ""));
}

export async function POST(req: NextRequest) {
  // Un autre site ne peut pas publier à la place de Lucas, même s'il est connecté
  const origine = req.headers.get("origin");
  if (!origine || !URL.canParse(origine) || new URL(origine).host !== req.headers.get("host")) return json({}, 403);
  // Avant de lire le corps : un inconnu ne fait rien travailler. Le message affiché vient de la publication.
  if (!(await isAdmin())) return json({ etat: "refuse", message: "La session a expiré. Se reconnecter dans un autre onglet, puis publier à nouveau." });

  const texte = await req.text();
  if (texte.length > TAILLE_MAX) return json({}, 413);
  let corps: { cible?: Cible; valeurs?: Valeurs } | null;
  try {
    corps = JSON.parse(texte);
  } catch {
    return json({}, 400);
  }
  const cible = corps?.cible;
  const valeurs = corps?.valeurs;
  if (!cible || !valeurs || typeof valeurs !== "object") return json({}, 400);
  if (cible.type === "document") return json(await publierDocument(cible.id, cible.sha, valeurs));
  if (cible.type === "article") return json(await publierArticle(cible.slug ?? "", cible.sha ?? null, valeurs));
  return json({}, 400);
}
