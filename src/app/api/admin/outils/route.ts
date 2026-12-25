// Garder (POST) ou effacer (DELETE) les données d'un outil personnel de /admin/outils.
import { NextRequest, NextResponse } from "next/server";
import { json, lireDemande } from "@/lib/contenus/requete";
import { LECTEURS, estOutil } from "@/lib/outils-perso/outils";
import { effacerOutil, garderOutil } from "@/lib/outils-perso/stockage";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const demande = await lireDemande(req);
  if (demande instanceof NextResponse) return demande;
  const { outil, version } = demande;
  const donnees = estOutil(outil) && LECTEURS[outil](demande.donnees);
  if (!estOutil(outil) || !donnees || typeof version !== "number" || !Number.isInteger(version) || version < 0) return json({ etat: "refuse", message: "Données invalides." });
  const nouvelle = await garderOutil(outil, donnees, version);
  return json(nouvelle === null ? { etat: "conflit" } : { etat: "garde", version: nouvelle });
}

export async function DELETE(req: NextRequest) {
  const demande = await lireDemande(req);
  if (demande instanceof NextResponse) return demande;
  if (!estOutil(demande.outil)) return json({ etat: "refuse", message: "Outil inconnu." });
  await effacerOutil(demande.outil);
  return json({ etat: "efface" });
}
