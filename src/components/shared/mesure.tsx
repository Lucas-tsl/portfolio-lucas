"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Mesure d'audience anonyme : rien n'est écrit ni lu dans le navigateur (ni cookie, ni stockage local).
// Décrite dans la politique de confidentialité ; coupée si le navigateur demande à ne pas être suivi.

function envoyer(donnees: Record<string, unknown>) {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.globalPrivacyControl || nav.doNotTrack === "1" || nav.webdriver) return;
  nav.sendBeacon("/api/mesure", JSON.stringify(donnees));
}

/** Site d'où vient le visiteur (le domaine seul) ; null s'il était déjà sur le portfolio */
function origine(): string | null {
  if (!document.referrer) return "";
  const { host, hostname } = new URL(document.referrer);
  return host === location.host ? null : hostname;
}

export function Mesure() {
  const page = usePathname();
  const derniere = useRef<string | null>(null);

  useEffect(() => {
    if (derniere.current === page) return;
    const premiere = derniere.current === null;
    derniere.current = page;
    if (page.startsWith("/admin")) return;
    if (!premiere) return envoyer({ page });
    // Une page rechargée ou retrouvée avec « Précédent » n'est pas une nouvelle visite
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (navigation && navigation.type !== "navigate") return;
    const source = origine();
    envoyer(source === null ? { page } : { page, visite: true, source });
  }, [page]);

  useEffect(() => {
    const auClic = (event: MouseEvent) => {
      const lien = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!lien || location.pathname.startsWith("/admin")) return;
      if (lien.protocol === "mailto:") envoyer({ clic: "E-mail" });
      else if (lien.host === location.host) {
        if (/cv[^/]*\.pdf$/i.test(lien.pathname)) envoyer({ clic: "CV en PDF" });
      } else if (lien.protocol?.startsWith("http")) envoyer({ clic: lien.hostname });
    };
    document.addEventListener("click", auClic);
    return () => document.removeEventListener("click", auClic);
  }, []);

  return null;
}
