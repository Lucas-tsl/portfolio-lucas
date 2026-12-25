import type { Version } from "@/lib/contenus/github";
import { lienVert } from "../graphiques";

const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

/** Le build démarre après le commit : une modification plus récente que lui n'est pas encore en ligne */
const enLigne = (v: Version) => v.date <= (process.env.DATE_BUILD ?? "");

/** `base` : page de l'éditeur, pour rouvrir une ancienne version */
export function Historique({ versions, base }: { versions: Version[]; base?: string }) {
  if (!versions.length) return null;
  return (
    <section className="mt-10 max-w-3xl">
      <h2 className="titre text-base text-zinc-900 dark:text-zinc-100">Dernières modifications</h2>
      <ul className="mt-3 divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
        {versions.map((v, i) => (
          <li key={v.sha} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5">
            <span className="min-w-0 text-zinc-900 dark:text-zinc-100">
              {v.message.replace(/^contenu: /, "")}
              {!enLigne(v) && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">Mise en ligne en cours</span>}
            </span>
            <span className="flex gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              {date.format(new Date(v.date))}
              {base && i > 0 && <a href={`${base}?version=${v.sha}`} className={`${lienVert} !text-xs`}>Reprendre cette version</a>}
              <a href={v.url} target="_blank" rel="noopener noreferrer" className={`${lienVert} !text-xs`}>Voir sur GitHub</a>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
