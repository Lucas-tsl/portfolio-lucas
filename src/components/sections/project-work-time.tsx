"use client";

import { Clock } from "lucide-react";
import { useLangue } from "@/i18n/contexte";
import { LOCALES } from "@/i18n/langues";
import { CountUp } from "@/components/ui/count-up";
import type { ProjectWorkTime } from "@/types/portfolio.types";

/** Compteur des heures de travail passées sur un projet */
export function ProjectWorkTimeCounter({ workTime, titre, repere }: { workTime: ProjectWorkTime; titre: string; repere: { "data-modif": string } }) {
  const { langue, t } = useLangue();
  const date = new Intl.DateTimeFormat(LOCALES[langue], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(workTime.asOf));
  const [avant, apres] = t(workTime.estimated ? "Estimation d'après les commits, push et PR, au {date}" : "Au {date}").split("{date}");
  const { hours, estimated, asOf } = workTime;
  return (
    <section
      aria-labelledby="work-time-heading"
      {...repere}
      className="mb-12 flex items-center gap-5 rounded-2xl border border-zinc-200 bg-white px-6 py-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <Clock size={28} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      <p className="shrink-0 whitespace-nowrap text-3xl font-extrabold tabular-nums tracking-tight text-emerald-600 sm:text-4xl dark:text-emerald-400">
        <CountUp value={hours} prefix={estimated ? "≈ " : ""} suffix={t(" h")} />
      </p>
      <div>
        <h2 id="work-time-heading" className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          {titre}
        </h2>
        <p className="mt-0.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
          {avant}
          <time dateTime={asOf}>{date}</time>
          {apres}
        </p>
      </div>
    </section>
  );
}
