"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IDS, LECTEURS, titreDe, type IdOutil, type ToutesDonnees } from "@/lib/outils-perso/outils";
import { carte } from "../graphiques";
import { discret, h2 } from "./textes";
import { appeler } from "./use-enregistrement";

type Lot = { [K in IdOutil]?: ToutesDonnees[K] };

/** Exporter et importer tous les outils dans un seul fichier */
export function Sauvegarde({ donnees, versions }: { donnees: Partial<ToutesDonnees>; versions: Partial<Record<IdOutil, number>> }) {
  const [lot, setLot] = useState<Lot | null>(null);
  const [message, setMessage] = useState("");
  const [occupe, setOccupe] = useState(false);
  const fichier = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const trouves = lot ? IDS.filter((id) => lot[id]) : [];
  const remplaces = trouves.filter((id) => versions[id]);

  const exporter = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(donnees, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `mes-outils-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const choisir = async (f: File | undefined) => {
    if (!f) return;
    setMessage("");
    setLot(null);
    try {
      const brut = f.size < 5_000_000 ? (JSON.parse(await f.text()) as Record<string, unknown>) : {};
      const lu = Object.fromEntries(IDS.map((id) => [id, LECTEURS[id](brut?.[id])]).filter(([, v]) => v)) as Lot;
      if (Object.keys(lu).length) return setLot(lu);
    } catch { /* fichier illisible : message ci-dessous */ }
    setMessage("Ce fichier ne contient aucune donnée de ces outils. Rien n'a changé.");
  };
  const importer = async () => {
    setOccupe(true);
    const rates: string[] = [];
    for (const id of trouves) {
      const r = await appeler("POST", { outil: id, version: versions[id] ?? 0, donnees: lot![id] }).catch(() => ({ etat: "echec" }));
      if (r.etat !== "garde") rates.push(titreDe(id));
    }
    setOccupe(false);
    setLot(null);
    setMessage(rates.length ? `Import incomplet, à refaire pour : ${rates.join(", ")}.` : "Import terminé.");
    router.refresh();
  };

  return (
    <section className={`${carte} mt-8 p-5`}>
      <h2 className={h2}>Sauvegarde</h2>
      <p className={`${discret} mt-1`}>Un seul fichier pour tous les outils. Il contient des données personnelles : le garder dans un endroit sûr.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" className="min-h-11" disabled={Object.keys(donnees).length === 0} onClick={exporter}><Download aria-hidden size={14} /> Tout exporter</Button>
        <Button variant="secondary" size="sm" className="min-h-11" onClick={() => fichier.current?.click()}><Upload aria-hidden size={14} /> Importer un fichier</Button>
        <input ref={fichier} type="file" accept="application/json,.json" className="hidden" aria-label="Fichier de sauvegarde" onChange={(e) => { void choisir(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {lot && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <p className="text-sm text-zinc-900 dark:text-zinc-100">
            À importer : {trouves.map(titreDe).join(", ")}.
            {remplaces.length > 0 && <strong> Les données actuelles seront remplacées pour : {remplaces.map(titreDe).join(", ")}.</strong>}
          </p>
          <Button size="sm" className="min-h-11" isLoading={occupe} onClick={() => void importer()}>Importer</Button>
          <Button variant="secondary" size="sm" className="min-h-11" disabled={occupe} onClick={() => setLot(null)}>Ne pas importer</Button>
        </div>
      )}
      <p role="status" className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">{message}</p>
    </section>
  );
}
