import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { MasterDashboard } from "@/components/master/master-dashboard";
import { Riche } from "@/components/ui/texte-riche";
import { MASTER_PAGE as page } from "@/data/master-m2-data";
import { modif } from "@/lib/contenus/reperes";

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

      <header {...modif("master", "page", "entete")} className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
          {page.entete.etiquette}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 md:text-4xl">
          <Riche texte={page.entete.titre} styles={{ italique: "gradient-text not-italic" }} />
        </h1>
        <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          {page.entete.intro}
        </p>
        <p className="mt-4">
          <Link
            href="/master/these"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70"
          >
            {page.entete.bouton}
          </Link>
        </p>
      </header>

      <div className="mt-10">
        <MasterDashboard />
      </div>

      <details {...modif("master", "page", "sources")} className="group mt-16 rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-5 py-4 text-sm font-medium text-zinc-900 transition hover:text-emerald-700 dark:text-zinc-100 dark:hover:text-emerald-400 [&::-webkit-details-marker]:hidden">
          {page.sources.titre}
          <ChevronDown size={16} className="transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <ul className="list-disc space-y-2 border-t border-zinc-200 px-5 py-4 pl-10 text-sm leading-6 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          {page.sources.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </details>
    </main>
  );
}
