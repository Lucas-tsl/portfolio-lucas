// Suivi d'une mise en ligne après « Publier ».
import { NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { miseEnLigne } from "@/lib/contenus/github";
import { json } from "@/lib/contenus/requete";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return json({}, 401);
  const commit = req.nextUrl.searchParams.get("commit") ?? "";
  if (!/^[0-9a-f]{40}$/.test(commit)) return json({}, 400);
  try {
    return json(await miseEnLigne(commit));
  } catch (error) {
    console.error("[contenus]", error);
    return json({}, 502);
  }
}
