"use client";

import { EntrainementToeic } from "@/components/toeic/entrainement-toeic";
import { TOEIC_VIDE, type DonneesToeic } from "@/lib/outils-perso/toeic";
import { BarreOutil, useDonnees } from "../commun";

export function Toeic({ initial, version, aujourdhui }: { initial?: DonneesToeic; version: number; aujourdhui: string }) {
  const outil = useDonnees("toeic", initial, TOEIC_VIDE, version);
  return <div id="toeic" className="scroll-mt-4"><EntrainementToeic donnees={outil.donnees} modifier={outil.modifier} barre={<BarreOutil outil={outil} />} aujourdhui={aujourdhui} /></div>;
}
