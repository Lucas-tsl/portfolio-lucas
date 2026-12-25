import { profile } from "@/data/portfolio-data";
import { modif } from "@/lib/contenus/reperes";

export function FocusCard() {
  return (
    <div
      className="rounded-3xl border border-emerald-100 bg-white/90 p-6 shadow-xl shadow-emerald-500/10 dark:border-emerald-950 dark:bg-zinc-900/70"
      role="group"
      aria-label="Points d'expertise"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Focus</p>
      <ul className="mt-4 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
        <li className="flex items-start gap-2">
          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
          Data + IA appliquées à des besoins métier concrets
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
          Performance web et conversion (Core Web Vitals)
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
          Exécution produit de l&apos;idée à la mise en prod
        </li>
      </ul>
      <p {...modif("profil", "profil", "available")} className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
        <span title="Localisation : Bordeaux, disponible à distance">Bordeaux · Hybride ou à distance</span>
        {profile.available && (
          <span className="ml-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden="true" />
            Disponible pour des projets
          </span>
        )}
      </p>
      {profile.availabilityNote && (
        <p {...modif("profil", "profil", "availabilityNote")} className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-500">
          {profile.availabilityNote}
        </p>
      )}
    </div>
  );
}
