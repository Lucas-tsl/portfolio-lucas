"use client";

import { useEffect } from "react";

/** Repère local, sans aucun droit : il évite seulement d'interroger le serveur pour chaque visiteur. */
export const REPERE_ADMIN = "lt-admin";

/** Repère local gardé après la déconnexion : sur ce navigateur, Cloudflare Web Analytics n'est pas chargé */
export const REPERE_APPAREIL = "lt-appareil";

/** Posé par les pages privées, retiré par l'écran de connexion */
export function MemoireAdmin({ connecte }: { connecte: boolean }) {
  useEffect(() => {
    try {
      if (connecte) {
        localStorage.setItem(REPERE_ADMIN, "1");
        localStorage.setItem(REPERE_APPAREIL, "1");
      } else localStorage.removeItem(REPERE_ADMIN);
    } catch {
      // Stockage bloqué : la barre ne s'affiche pas, /admin fonctionne quand même
    }
    // Même chose côté serveur, pour les compteurs du site et de la ville (cookie posé par la réponse)
    if (connecte) fetch("/api/admin/session", { cache: "no-store" }).catch(() => {});
  }, [connecte]);
  return null;
}
