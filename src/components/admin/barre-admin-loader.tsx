"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { langueDe } from "@/i18n/langues";
import { REPERE_ADMIN } from "./memoire-admin";

const BarreAdmin = dynamic(() => import("./barre-admin").then((m) => m.BarreAdmin), { ssr: false });

/**
 * Affiche la barre d'admin sur le site quand Lucas est connecté. Les pages restent statiques et identiques pour tous :
 * sans le repère local, rien n'est demandé ni téléchargé. Avec lui, c'est le serveur qui confirme la session.
 */
export function BarreAdminLoader() {
  const page = usePathname();
  const [connecte, setConnecte] = useState(false);
  // Les textes se modifient depuis la page française : les traductions ne sont pas dans l'admin
  const prive = page.startsWith("/admin") || langueDe(page) !== "fr";

  useEffect(() => {
    if (prive) return setConnecte(false);
    try {
      if (!localStorage.getItem(REPERE_ADMIN)) return;
    } catch {
      return;
    }
    let actif = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((r) => {
        if (r.status === 401) localStorage.removeItem(REPERE_ADMIN);
        if (actif) setConnecte(r.status === 204);
      })
      .catch(() => {});
    return () => {
      actif = false;
    };
  }, [prive]);

  return connecte && !prive ? <BarreAdmin page={page} /> : null;
}
