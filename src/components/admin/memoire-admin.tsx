"use client";

import { useEffect } from "react";

/** Repère local, sans aucun droit : il évite seulement d'interroger le serveur pour chaque visiteur. */
export const REPERE_ADMIN = "lt-admin";

/** Posé par les pages privées, retiré par l'écran de connexion */
export function MemoireAdmin({ connecte }: { connecte: boolean }) {
  useEffect(() => {
    try {
      if (connecte) localStorage.setItem(REPERE_ADMIN, "1");
      else localStorage.removeItem(REPERE_ADMIN);
    } catch {
      // Stockage bloqué : la barre ne s'affiche pas, /admin fonctionne quand même
    }
  }, [connecte]);
  return null;
}
