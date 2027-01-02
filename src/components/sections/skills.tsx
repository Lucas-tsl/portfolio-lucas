"use client";

import { m as motion } from "framer-motion";
import { homeSkills, homeSkillsExtra } from "@/data/portfolio-data";
import { TechIcon, hasTechIcon } from "@/components/ui/tech-icon";
import { modif } from "@/lib/contenus/reperes";
import { ACCUEIL } from "@/data/accueil-data";
import { useLangue } from "@/i18n/contexte";

const ease = [0.22, 1, 0.36, 1] as const;

// Liseré de couleur par groupe (repère visuel, pas une information)
const ACCENT: Record<string, string> = {
  quotidien:     "border-t-emerald-500",
  developpement: "border-t-teal-500",
  "data-ia":     "border-t-amber-500",
};

export function SkillsSection() {
  const { t } = useLangue();
  const { competences } = t(ACCUEIL);
  return (
    <section aria-labelledby="skills-heading" className="mx-auto w-full container-site px-6 py-14">
      <motion.div
        {...modif("accueil", "competences")}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.45, ease }}
      >
        <h2 id="skills-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {competences.titre}
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          {competences.intro}
        </p>
      </motion.div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {t(homeSkills).map((group, idx) => (
          <motion.article
            {...modif("competences", ["accueil", group.id])}
            key={group.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, ease, delay: idx * 0.07 }}
            aria-labelledby={`skill-${group.id}`}
            className={`flex flex-col rounded-2xl border border-t-4 border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 ${ACCENT[group.id] ?? ""}`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{group.label}</p>
            <h3 id={`skill-${group.id}`} className="mt-1 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {group.title}
            </h3>
            <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{group.proof}</p>

            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={`${t("Outils")} — ${group.title}`}>
              {group.items.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
                >
                  {hasTechIcon(item) && <TechIcon name={item} size={12} />}
                  {t(item)}
                </li>
              ))}
            </ul>
          </motion.article>
        ))}
      </div>

      <p {...modif("competences", "complement")} className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
        <span className="font-semibold text-zinc-800 dark:text-zinc-200">{t("Côté pilotage\u00a0:")}</span> {t(homeSkillsExtra)}
      </p>
    </section>
  );
}
