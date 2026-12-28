// Compteurs anonymes du mini-jeu /ville : POST pour envoyer, GET pour lire le résumé des 30 derniers jours.
import { NextRequest, NextResponse } from "next/server";
import { visiteDeLucas } from "@/lib/admin-auth";
import { parseEvents, recordEvents, summary } from "@/lib/ville-stats";

// Envois acceptés seulement depuis le jeu lui-même
const ALLOWED_HOSTS = new Set(["lucas-troteseil.fr", "www.lucas-troteseil.fr", "localhost"]);

function sameSite(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const host = new URL(origin).hostname;
    return ALLOWED_HOSTS.has(host) || host.endsWith(".workers.dev");
  } catch {
    return false;
  }
}

// Limite souple par isolate (l'adresse n'est gardée qu'en mémoire, jamais en base) : 30 envois par minute
const hits = new Map<string, { n: number; reset: number }>();
function limited(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || now > h.reset) {
    hits.set(ip, { n: 1, reset: now + 60_000 });
    return false;
  }
  return ++h.n > 30;
}

export async function POST(req: NextRequest) {
  if (!sameSite(req)) return new NextResponse(null, { status: 403 });
  const ip = req.headers.get("cf-connecting-ip") ?? "local";
  if (limited(ip)) return new NextResponse(null, { status: 429 });
  // Les visites de Lucas ne sont pas comptées
  if (await visiteDeLucas()) return new NextResponse(null, { status: 204 });
  const text = await req.text();
  if (text.length > 16_000) return new NextResponse(null, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  try {
    await recordEvents(parseEvents(body));
  } catch (error) {
    console.error("ville-stats: écriture impossible", error);
    return new NextResponse(null, { status: 503 });
  }
  return new NextResponse(null, { status: 204 });
}

export async function GET() {
  try {
    return NextResponse.json(await summary(), {
      headers: { "Cache-Control": "public, max-age=60" },
    });
  } catch (error) {
    console.error("ville-stats: lecture impossible", error);
    return NextResponse.json({ error: "indisponible" }, { status: 503 });
  }
}
