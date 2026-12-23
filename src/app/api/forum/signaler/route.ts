// Forum : signalement d'un message (une fois par adresse IP et par message).
// Au-delà de LIMITS.reportsToHide signalements, le message est masqué et Lucas est prévenu.

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { clientIp } from "@/lib/turnstile-server";
import { postWithThread, reportPost } from "@/lib/forum/db";
import { notifyModeration } from "@/lib/forum/notify";

const schema = z.object({ postId: z.number().int().positive() });

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  let postId: number;
  try {
    ({ postId } = schema.parse(await req.json()));
  } catch {
    return NextResponse.json({ success: false, error: "Données invalides" }, { status: 400 });
  }
  try {
    const result = await reportPost(postId, ip);
    if (!result) return NextResponse.json({ success: false, error: "Message introuvable" }, { status: 404 });
    if (result.hidden) {
      const post = await postWithThread(postId);
      if (post) {
        await notifyModeration({
          kind: "masqué après signalements",
          pseudo: post.pseudo,
          threadTitle: post.title,
          body: post.body,
          reason: `${result.reports} signalements`,
        });
      }
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[forum] Échec du signalement:", error);
    return NextResponse.json({ success: false, error: "Le signalement n'a pas pu être enregistré." }, { status: 500 });
  }
}
