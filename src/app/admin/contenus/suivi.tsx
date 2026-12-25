"use client";

import { useEffect, useState } from "react";
import type { MiseEnLigne } from "@/lib/contenus/github";

const TEXTES: Record<MiseEnLigne["etat"] | "long", [string, string]> = {
  encours: ["C'est enregistré, le site se reconstruit", "Compter deux à trois minutes. Cette page peut être fermée : un e-mail part si la mise en ligne échoue."],
  enligne: ["C'est en ligne", "La modification est visible sur le site."],
  echec: ["La mise en ligne a échoué", "Le site reste affiché dans sa version précédente. Reprendre une ancienne version dans l'historique, ou demander de l'aide à Claude."],
  remplacee: ["C'est enregistré", "Une publication plus récente a pris le relais : les deux arrivent en ligne ensemble."],
  long: ["C'est enregistré", "La mise en ligne prend plus de temps que d'habitude. Un e-mail part si elle échoue."],
};

/** Suit la reconstruction du site après « Publier » */
export function Suivi({ commit, children }: { commit: string; children: React.ReactNode }) {
  const [etat, setEtat] = useState<keyof typeof TEXTES>("encours");
  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout>;
    let arrete = false;
    const fin = Date.now() + 10 * 60_000;
    const voir = async () => {
      const lu = await fetch(`/api/admin/publication?commit=${commit}`, { cache: "no-store" })
        .then((r) => (r.ok ? (r.json() as Promise<MiseEnLigne>) : null))
        .catch(() => null);
      if (arrete) return;
      if (lu && lu.etat !== "encours") setEtat(lu.etat);
      else if (Date.now() > fin) setEtat("long");
      else minuteur = setTimeout(voir, 10_000);
    };
    minuteur = setTimeout(voir, 10_000);
    return () => {
      arrete = true;
      clearTimeout(minuteur);
    };
  }, [commit]);

  const [titre, detail] = TEXTES[etat];
  return (
    <div
      role="status"
      className={`mt-6 rounded-xl border p-5 text-sm leading-6 ${
        etat === "echec"
          ? "border-red-600 bg-red-50 text-red-950 dark:bg-red-950/40 dark:text-red-100"
          : "border-emerald-600 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100"
      }`}
    >
      <p className="titre text-lg">{titre}</p>
      <p className="mt-1">{detail}</p>
      <div className="mt-4 flex flex-wrap gap-3">{children}</div>
    </div>
  );
}
