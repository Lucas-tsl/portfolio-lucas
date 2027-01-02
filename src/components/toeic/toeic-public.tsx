"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { discret } from "@/app/admin/outils/textes";
import { Button } from "@/components/ui/button";
import { TOEIC_VIDE, lireDonneesToeic, type DonneesToeic } from "@/lib/outils-perso/toeic";
import { EntrainementToeic } from "./entrainement-toeic";

const CLE = "entrainement-toeic";
const jourLocal = () => new Date().toLocaleDateString("sv-SE"); // AAAA-MM-JJ

function lire(): DonneesToeic {
  try {
    return lireDonneesToeic(JSON.parse(localStorage.getItem(CLE) ?? "null")) ?? TOEIC_VIDE;
  } catch {
    return TOEIC_VIDE; // stockage indisponible ou illisible
  }
}

/** Version ouverte à tous : les résultats restent dans le navigateur */
export function ToeicPublic() {
  const [etat, setEtat] = useState<{ donnees: DonneesToeic; aujourdhui: string } | null>(null);
  const [garde, setGarde] = useState(true);
  const [confirmer, setConfirmer] = useState(false);

  // La page est statique : la sauvegarde et la date du jour viennent du navigateur
  useEffect(() => {
    const id = requestAnimationFrame(() => setEtat({ donnees: lire(), aujourdhui: jourLocal() }));
    return () => cancelAnimationFrame(id);
  }, []);
  if (!etat) return <p role="status" className={`${discret} mt-6`}>Chargement des exercices…</p>;

  const modifier = (donnees: DonneesToeic) => {
    setEtat({ donnees, aujourdhui: jourLocal() });
    try {
      localStorage.setItem(CLE, JSON.stringify(donnees));
      setGarde(true);
    } catch {
      setGarde(false);
    }
  };
  const effacer = () => {
    setEtat({ donnees: TOEIC_VIDE, aujourdhui: jourLocal() });
    setConfirmer(false);
    try { localStorage.removeItem(CLE); } catch { /* stockage indisponible */ }
  };
  const barre = (
    <div className="flex flex-wrap items-center gap-3">
      <span role="status" className={discret}>{garde ? "Résultats gardés dans ce navigateur, jamais envoyés." : "Ce navigateur refuse l'enregistrement : les résultats seront perdus en quittant la page."}</span>
      {confirmer ? (
        <>
          <Button size="sm" className="min-h-11" onClick={effacer}>Tout effacer</Button>
          <Button variant="secondary" size="sm" className="min-h-11" onClick={() => setConfirmer(false)}>Annuler</Button>
        </>
      ) : (
        <Button variant="secondary" size="sm" className="min-h-11" onClick={() => setConfirmer(true)}><RotateCcw aria-hidden size={14} /> Effacer mes résultats</Button>
      )}
    </div>
  );
  return (
    <div id="toeic" className="scroll-mt-20 [--haut:3.75rem]">
      <EntrainementToeic donnees={etat.donnees} modifier={modifier} barre={barre} aujourdhui={etat.aujourdhui} />
    </div>
  );
}
