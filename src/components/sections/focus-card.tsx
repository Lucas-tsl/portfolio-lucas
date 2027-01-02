import { profile as profil } from "@/data/portfolio-data";
import { modif } from "@/lib/contenus/reperes";
import { ACCUEIL } from "@/data/accueil-data";
import { useLangue } from "@/i18n/contexte";

const PUCES = ["bg-emerald-500", "bg-teal-500", "bg-amber-500"];

export function FocusCard() {
  const { t } = useLangue();
  const { focus } = t(ACCUEIL);
  const profile = t(profil);
  return (
    <div
      {...modif("accueil", "focus")}
      className="rounded-3xl border border-emerald-100 bg-white/90 p-6 shadow-xl shadow-emerald-500/10 dark:border-emerald-950 dark:bg-zinc-900/70"
      role="group"
      aria-label={t("Points d'expertise")}
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">{focus.titre}</p>
      <ul className="mt-4 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
        {focus.points.map((point, i) => (
          <li key={point} className="flex items-start gap-2">
            <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${PUCES[i % PUCES.length]}`} aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
      <p {...modif("profil", "profil", "available")} className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
        <span title={t("Localisation")}>{focus.lieu}</span>
        {profile.available && (
          <span className="ml-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden="true" />
            {focus.disponible}
          </span>
        )}
      </p>
      {profile.availabilityNote && (
        <p {...modif("profil", "profil", "availabilityNote")} className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {profile.availabilityNote}
        </p>
      )}
    </div>
  );
}
