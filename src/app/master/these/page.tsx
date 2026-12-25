import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { TheseTabs } from "@/components/master/these-tabs";
import { THESE_PAGE, THESE_SUJET } from "@/data/these-data";
import { modif } from "@/lib/contenus/reperes";
import { Riche } from "@/components/ui/texte-riche";

// Espace de travail personnel : volontairement hors sitemap et non indexé.
export const metadata: Metadata = {
  title: "Thèse professionnelle — sujet et problématique",
  description: "Sujet, problématique, plan et planning de ma thèse professionnelle de Mastère 2 Data & IA.",
  alternates: { canonical: "/master/these" },
  robots: { index: false, follow: false },
};

const card = "rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900";
const h2 = "text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100";

export default function ThesePage() {
  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Mastère 2", href: "/master" }, { label: "Thèse" }]} />

      <header className="max-w-3xl">
        <p {...modif("these", "page", "etiquette")} className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
          {THESE_PAGE.etiquette}
        </p>
        <h1 {...modif("these", "sujet", "titre")} className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 md:text-4xl">{THESE_SUJET.titre}</h1>
        <p {...modif("these", "sujet")} className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          {THESE_SUJET.entreprise} · {THESE_SUJET.mission} · {THESE_SUJET.ecole}
        </p>
      </header>

      <TheseTabs active="/master/these" />

      <div className="mt-12 space-y-14">
        <section aria-labelledby="problematique-heading" className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <h2 {...modif("these", "page", "problematique")} id="problematique-heading" className="text-xs font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-300">
            {THESE_PAGE.problematique}
          </h2>
          <p {...modif("these", "sujet", "problematique")} className="mt-3 text-lg font-medium leading-8 text-zinc-900 dark:text-zinc-100">{THESE_SUJET.problematique}</p>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section aria-labelledby="contexte-heading" className={card}>
            <h2 {...modif("these", "page", "contexte")} id="contexte-heading" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{THESE_PAGE.contexte}</h2>
            <div {...modif("these", "sujet", "contexte")} className="mt-3 space-y-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {THESE_SUJET.contexte.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
          <section aria-labelledby="questions-heading" className={card}>
            <h2 {...modif("these", "page", "questions")} id="questions-heading" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{THESE_PAGE.questions}</h2>
            <ol {...modif("these", "sujet", "sousQuestions")} className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {THESE_SUJET.sousQuestions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </section>
        </div>

        <section aria-labelledby="objectifs-heading">
          <h2 {...modif("these", "page", "objectifs")} id="objectifs-heading" className={h2}>{THESE_PAGE.objectifs}</h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-zinc-50 text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Objectif</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Indicateur</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Cible</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-zinc-600 dark:divide-zinc-800 dark:text-zinc-400">
                {THESE_SUJET.objectifs.map((o) => (
                  <tr key={o.objectif} {...modif("these", "sujet", ["objectifs", o.objectif])}>
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">{o.objectif}</td>
                    <td className="px-4 py-3">{o.indicateur}</td>
                    <td className="px-4 py-3">{o.cible}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="solution-heading" className={card}>
          <h2 {...modif("these", "page", "solution")} id="solution-heading" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{THESE_PAGE.solution}</h2>
          <p {...modif("these", "page", "solutionNote")} className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{THESE_PAGE.solutionNote}</p>
          <ul {...modif("these", "sujet", "solution")} className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            {THESE_SUJET.solution.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>

        <p>
          <Link
            {...modif("these", "page", "gestion")}
            href="/master/these/gestion"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70"
          >
            {THESE_PAGE.gestion}
          </Link>
        </p>

        <p {...modif("these", "page", "annee")} className="text-sm text-zinc-500 dark:text-zinc-400">
          <Riche texte={THESE_PAGE.annee} styles={{ lien: "font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400" }} />
        </p>
      </div>
    </main>
  );
}
