import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { MasterDashboard } from "@/components/master/master-dashboard";

// Tableau de bord personnel : volontairement hors sitemap et non indexé.
export const metadata: Metadata = {
  title: "Mastère 2 Data & IA — échéances",
  description: "Projets, épreuves et échéances de mon Mastère 2 Data & Intelligence Artificielle, classés par priorité.",
  alternates: { canonical: "/master" },
  robots: { index: false, follow: false },
};

export default function MasterPage() {
  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Mastère 2" }]} />

      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
          Mastère 2 Data &amp; IA · Nexa Digital School, Bordeaux (Darwin) · 2026-2027
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 md:text-4xl">
          Mes projets et échéances de <span className="gradient-text">l&apos;année de master</span>
        </h1>
        <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Titre RNCP 37137 « Chef de projet data et intelligence artificielle » : 5 blocs validés séparément, par 3 études de cas,
          3 jeux de rôle et une thèse professionnelle soutenue devant un jury.
        </p>
        <p className="mt-4">
          <Link
            href="/master/these"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70"
          >
            Ma thèse : sujet, problématique et planning →
          </Link>
        </p>
      </header>

      <div className="mt-10">
        <MasterDashboard />
      </div>

      <details className="group mt-16 rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-5 py-4 text-sm font-medium text-zinc-900 transition hover:text-emerald-700 dark:text-zinc-100 dark:hover:text-emerald-400 [&::-webkit-details-marker]:hidden">
          Sources et hypothèses
          <ChevronDown size={16} className="transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <ul className="list-disc space-y-2 border-t border-zinc-200 px-5 py-4 pl-10 text-sm leading-6 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          <li>
            Dates des épreuves, du rendu final et de la soutenance : présentation de rentrée 2026-2027 (« Les dates clés »). Le
            guide des évaluations certificatives (V2 du 30/09/2026) donne les mois et le contenu des épreuves.
          </li>
          <li>
            Les études de cas blanches sont notées « 16 &amp; 17 décembre 2027 » : décembre 2026 a été retenu, en cohérence avec le
            calendrier d&apos;alternance (semaine en centre du 14 au 18/12/2026).
          </li>
          <li>Les jalons de thèse (décembre, mars, mai) n&apos;ont pas de date précise : la fin du mois sert de repère.</li>
          <li>
            Aucun coefficient chiffré n&apos;est donné, les blocs se validant séparément. L&apos;enjeu est classé : certifiant, noté,
            entraînement, facultatif.
          </li>
          <li>Les jours restants se recalculent à chaque visite.</li>
        </ul>
      </details>
    </main>
  );
}
