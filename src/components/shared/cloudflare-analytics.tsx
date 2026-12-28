"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { REPERE_APPAREIL } from "@/components/admin/memoire-admin";

/** Cloudflare Web Analytics, sans cookie. Pas chargé sur un navigateur où Lucas s'est déjà connecté à /admin. */
export function CloudflareAnalytics({ token }: { token: string }) {
  const [actif, setActif] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(REPERE_APPAREIL)) return;
    } catch {
      // Stockage bloqué : ce n'est pas le navigateur de Lucas
    }
    setActif(true);
  }, []);

  return actif ? (
    <Script src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token })} strategy="afterInteractive" />
  ) : null;
}
