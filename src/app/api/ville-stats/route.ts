import { NextRequest, NextResponse } from "next/server";
import { aggregate, batchSchema, readSummary, recordCounters } from "@/lib/ville-stats";

// Statistiques anonymes du jeu public/boutiques/ (voir src/lib/ville-stats.ts).
// POST : le jeu envoie des lots d'événements. GET : résumé des 30 derniers jours, affiché dans le jeu.

// Limite souple par isolate Worker : 30 lots par IP et par minute (l'IP n'est jamais stockée en base)
const hits = new Map<string, { count: number; reset: number }>();
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.reset) {
    hits.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  entry.count++;
  return entry.count > 30;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("cf-connecting-ip") ?? "unknown";
  if (isRateLimited(ip)) return NextResponse.json({ ok: false }, { status: 429 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const parsed = batchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  try {
    await recordCounters(aggregate(parsed.data.events));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[ville-stats] écriture impossible", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function GET() {
  try {
    const summary = await readSummary(30);
    return NextResponse.json(summary, { headers: { "Cache-Control": "public, max-age=60" } });
  } catch (error) {
    console.error("[ville-stats] lecture impossible", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
