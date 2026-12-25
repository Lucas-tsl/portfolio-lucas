"use client";

import { useEffect, useState } from "react";
import type { Valeurs } from "@/lib/contenus/champs";
import { usePhotos } from "./photos";

/** L'article tel qu'il s'affichera sur le blog */
export function Apercu({ valeurs }: { valeurs: Valeurs }) {
  const { apercu } = usePhotos();
  const [html, setHtml] = useState<string | "erreur" | null>(null);
  const corps = String(valeurs.corps ?? "");

  useEffect(() => {
    const annulation = new AbortController();
    fetch("/api/admin/apercu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ corps }), signal: annulation.signal })
      .then((r) => (r.ok ? (r.json() as Promise<{ html?: string }>) : Promise.reject(new Error(String(r.status)))))
      .then((r) => setHtml(r.html ?? "erreur"))
      .catch(() => !annulation.signal.aborted && setHtml("erreur"));
    return () => annulation.abort();
  }, [corps]);

  if (html === "erreur") return <p role="alert" className="text-sm text-red-700 dark:text-red-400">L&apos;aperçu ne s&apos;est pas chargé. Si la session a expiré, se reconnecter dans un autre onglet.</p>;
  if (html === null) return <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">Préparation de l&apos;aperçu…</p>;
  return (
    <article className="rounded-2xl border border-zinc-200 p-5 sm:p-8 dark:border-zinc-800">
      <h2 className="titre titre-section text-zinc-950 dark:text-zinc-50">{String(valeurs.title ?? "Sans titre")}</h2>
      {typeof valeurs.summary === "string" && <p className="mt-3 text-lg leading-7 text-zinc-600 dark:text-zinc-400">{valeurs.summary}</p>}
      <div className="markdown-body mt-6" dangerouslySetInnerHTML={{ __html: html.replace(/src="([^"]+)"/g, (_, src: string) => `src="${apercu(src)}"`) }} />
    </article>
  );
}
