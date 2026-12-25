// Compteurs anonymes des pages du portfolio (src/lib/portfolio-stats.ts). Envoyés par src/components/shared/mesure.tsx.
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { enregistrer, lireMesure } from "@/lib/portfolio-stats";

const vide = (status: number) => new NextResponse(null, { status });

// Limite souple par isolate (l'adresse n'est gardée qu'en mémoire, jamais en base) : 60 envois par minute
const envois = new Map<string, { n: number; fin: number }>();
function tropDenvois(ip: string): boolean {
  const maintenant = Date.now();
  if (envois.size > 5000) envois.clear();
  const e = envois.get(ip);
  if (!e || maintenant > e.fin) {
    envois.set(ip, { n: 1, fin: maintenant + 60_000 });
    return false;
  }
  return ++e.n > 60;
}

export async function POST(req: NextRequest) {
  // Envois acceptés seulement depuis les pages du site lui-même
  const origine = req.headers.get("origin");
  if (!origine || !URL.canParse(origine) || new URL(origine).host !== req.headers.get("host")) return vide(403);
  if (tropDenvois(req.headers.get("cf-connecting-ip") ?? "local")) return vide(429);
  // Les visites de Lucas, connecté à son espace privé, ne sont pas comptées
  if (await isAdmin()) return vide(204);

  const texte = await req.text();
  if (texte.length > 1000) return vide(413);
  let corps: unknown;
  try {
    corps = JSON.parse(texte);
  } catch {
    return vide(400);
  }
  try {
    await enregistrer(
      lireMesure(corps, { userAgent: req.headers.get("user-agent") ?? "", pays: req.headers.get("cf-ipcountry") })
    );
  } catch (error) {
    console.error("mesure : écriture impossible", error);
    return vide(503);
  }
  return vide(204);
}
