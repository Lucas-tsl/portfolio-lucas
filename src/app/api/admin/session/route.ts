// La barre d'admin du site demande ici si la session est encore valable. Le cookie est illisible en JavaScript : seul le serveur peut répondre.
import { NextResponse } from "next/server";
import { isAdmin, marquerAppareil } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const connecte = await isAdmin();
  // Les visites suivantes de ce navigateur ne seront plus comptées, même une fois la session expirée
  if (connecte) await marquerAppareil();
  return new NextResponse(null, { status: connecte ? 204 : 401, headers: { "Cache-Control": "private, no-store" } });
}
