"use client";

import { useEffect } from "react";

/**
 * Réveille un serveur hébergé sur une offre gratuite qui s'endort (Render) dès l'ouverture de la page projet :
 * quand le visiteur clique sur « Jouer », le serveur a eu le temps de démarrer.
 * Une seule requête vide, sans cookie ni donnée.
 */
export function WakeServer({ url }: { url: string }) {
  useEffect(() => {
    fetch(url, { mode: "no-cors", cache: "no-store", credentials: "omit" }).catch(() => {});
  }, [url]);
  return null;
}
