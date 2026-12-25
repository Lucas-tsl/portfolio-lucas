"use client";

import { startAuthentication } from "@simplewebauthn/browser";
import { Fingerprint } from "lucide-react";
import { useState } from "react";
import { connexionParCle, defiConnexion } from "../securite/actions";

export function BoutonCle() {
  const [etat, setEtat] = useState<"pret" | "encours" | "refuse">("pret");

  async function entrer() {
    setEtat("encours");
    try {
      const reponse = await startAuthentication({ optionsJSON: await defiConnexion() });
      if (await connexionParCle(reponse)) return window.location.assign("/admin");
    } catch {
      // Fenêtre fermée, appareil sans clé ou réseau coupé : même message
    }
    setEtat("refuse");
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={entrer}
        disabled={etat === "encours"}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-70"
      >
        <Fingerprint aria-hidden className="size-4" />
        {etat === "encours" ? "Vérification…" : "Utiliser ma clé d'accès"}
      </button>
      <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">
        {etat === "refuse" ? "La clé d'accès n'a pas été acceptée. Réessayez, ou passez par le lien et un code de secours." : ""}
      </p>
    </div>
  );
}
