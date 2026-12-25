"use client";

import { useRouter } from "next/navigation";
import type { IdOutil } from "@/lib/outils-perso/outils";
import { useCallback, useEffect, useRef, useState } from "react";

export type EtatEnregistrement = "repos" | "encours" | "garde" | "conflit" | "echec";

export async function appeler(method: "POST" | "DELETE", corps: object): Promise<{ etat?: string; message?: string; version?: number }> {
  const reponse = await fetch("/api/admin/outils", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
  if (!reponse.ok) throw new Error(String(reponse.status));
  return reponse.json();
}

/** Enregistre les données d'un outil un instant après la dernière modification, un envoi à la fois */
export function useEnregistrement(outil: IdOutil, versionInitiale: number) {
  const router = useRouter();
  const [etat, setEtat] = useState<EtatEnregistrement>("repos");
  const [message, setMessage] = useState("");
  const version = useRef(versionInitiale);
  const attente = useRef<object | null>(null); // dernières données pas encore envoyées
  const minuteur = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const envoi = useRef<Promise<void> | null>(null);
  const bloque = useRef(false);

  const envoyer = useCallback((): Promise<void> => {
    clearTimeout(minuteur.current);
    envoi.current ??= (async () => {
      while (attente.current && !bloque.current) {
        const donnees = attente.current;
        try {
          const r = await appeler("POST", { outil, version: version.current, donnees });
          if (r.etat === "garde" && r.version) {
            version.current = r.version;
            if (attente.current === donnees) attente.current = null;
            setEtat(attente.current ? "encours" : "garde");
            // Les autres pages de l'admin, et un retour en arrière, relisent les données à jour
            if (!attente.current) router.refresh();
          } else {
            bloque.current = r.etat === "conflit";
            setMessage(r.message ?? "");
            setEtat(r.etat === "conflit" ? "conflit" : "echec");
            break;
          }
        } catch {
          setMessage("");
          setEtat("echec");
          break;
        }
      }
      envoi.current = null;
    })();
    return envoi.current;
  }, [outil, router]);

  const garder = useCallback((donnees: object) => {
    attente.current = donnees;
    if (bloque.current) return;
    setEtat("encours");
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(envoyer, 700);
  }, [envoyer]);

  const effacer = useCallback(async (): Promise<boolean> => {
    clearTimeout(minuteur.current);
    attente.current = null;
    await envoi.current;
    try {
      const r = await appeler("DELETE", { outil });
      if (r.etat !== "efface") throw new Error();
      version.current = 0;
      bloque.current = false;
      setEtat("repos");
      router.refresh();
      return true;
    } catch {
      setEtat("echec");
      return false;
    }
  }, [outil, router]);

  /** Données plus récentes reçues du serveur : vrai si elles peuvent remplacer celles affichées */
  const adopter = useCallback((recue: number): boolean => {
    if (recue <= version.current || attente.current || envoi.current) return false;
    version.current = recue;
    return true;
  }, []);

  // Fermer l'onglet avec une modification pas encore enregistrée : le navigateur demande confirmation
  useEffect(() => {
    const avant = (e: BeforeUnloadEvent) => { if (attente.current) e.preventDefault(); };
    window.addEventListener("beforeunload", avant);
    return () => {
      window.removeEventListener("beforeunload", avant);
      if (attente.current) void envoyer(); // navigation vers une autre page de l'admin
    };
  }, [envoyer]);

  return { etat, message, garder, effacer, adopter, reessayer: envoyer };
}
