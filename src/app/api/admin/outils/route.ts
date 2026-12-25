// Garder (POST) ou effacer (DELETE) les données d'un outil personnel de /admin/outils.
import { NextRequest, NextResponse } from "next/server";
import { json, lireDemande } from "@/lib/contenus/requete";
import { outilParId } from "@/lib/outils-perso/outils";
import { effacerOutil, garderOutil } from "@/lib/outils-perso/stockage";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const demande = await lireDemande(req);
  if (demande instanceof NextResponse) return demande;
  const outil = outilParId(demande.outil);
  const donnees = outil?.lire(demande.donnees);
  const { version } = demande;
  if (!outil || !donnees || typeof version !== "number" || !Number.isInteger(version) || version < 0) return json({ etat: "refuse", message: "Données invalides." });
  const nouvelle = await garderOutil(outil.id, donnees, version);
  return json(nouvelle === null ? { etat: "conflit" } : { etat: "garde", version: nouvelle });
}

export async function DELETE(req: NextRequest) {
  const demande = await lireDemande(req);
  if (demande instanceof NextResponse) return demande;
  const outil = outilParId(demande.outil);
  if (!outil) return json({ etat: "refuse", message: "Outil inconnu." });
  await effacerOutil(outil.id);
  return json({ etat: "efface" });
}
