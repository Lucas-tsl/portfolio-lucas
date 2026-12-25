"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Article = { slug: string; titre: string; categorie: string; publie: string };
const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" });

/** Lue dans le navigateur : la liste est un fichier du build, que le serveur Cloudflare ne peut pas relire lui-même */
export function ListeArticles() {
  const [articles, setArticles] = useState<Article[] | "erreur" | null>(null);
  useEffect(() => {
    fetch("/blog/articles.json")
      .then((r) => (r.ok ? (r.json() as Promise<Article[]>) : Promise.reject(new Error(String(r.status)))))
      .then(setArticles)
      .catch(() => setArticles("erreur"));
  }, []);

  if (articles === "erreur") return <p className="mt-4 text-sm text-red-700 dark:text-red-400">La liste des articles ne s&apos;est pas chargée. Recharger la page.</p>;
  if (!articles) return <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">Chargement des articles…</p>;
  return (
    <ul className="mt-3 divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
      {articles.map((a) => (
        <li key={a.slug} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5">
          <Link href={`/admin/contenus/articles/${a.slug}`} className="min-w-0 font-medium text-zinc-900 hover:underline dark:text-zinc-100">{a.titre}</Link>
          <span className="text-xs text-zinc-600 dark:text-zinc-400">{a.categorie}{a.publie && `, ${date.format(new Date(a.publie))}`}</span>
        </li>
      ))}
    </ul>
  );
}
