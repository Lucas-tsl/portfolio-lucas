// Tâches programmées, appelées par worker.ts seulement (voir src/lib/taches.ts).
import { NextRequest, NextResponse } from "next/server";
import { envoyerResume } from "@/lib/resume-hebdo";
import { surveiller } from "@/lib/surveillance";
import { TACHES, tacheSignee, type Tache } from "@/lib/taches";

export const dynamic = "force-dynamic";

const LANCER: Record<Tache, () => Promise<string>> = { surveillance: surveiller, resume: envoyerResume };

export async function POST(req: NextRequest, { params }: { params: Promise<{ tache: string }> }) {
  const { tache } = await params;
  if (!TACHES.includes(tache as Tache) || !(await tacheSignee(tache, req.headers.get("x-tache"), process.env.ADMIN_SESSION_SECRET))) return new NextResponse(null, { status: 404 });
  try {
    return NextResponse.json({ resultat: await LANCER[tache as Tache]() });
  } catch (error) {
    console.error(`[tache ${tache}]`, error);
    return NextResponse.json({}, { status: 500 });
  }
}
