import type { Metadata } from "next";
import Link from "@/i18n/lien";
import { ArrowLeft, Home } from "lucide-react";
import { T } from "@/i18n/contexte";
import { LigneVerte } from "@/components/ui/ligne-verte";

export const metadata: Metadata = {
  title: "Page introuvable",
  description: "Cette page n'existe pas ou a été déplacée.",
};

export default function NotFound() {
  return (
    <main
      className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center"
      id="main-content"
    >
      <div className="relative w-screen">
        <p className="titre select-none text-[clamp(7rem,24vw,17rem)] leading-none text-zinc-900 dark:text-zinc-100" aria-hidden="true">
          404
        </p>
        {/* La sangle plie sous le poids du 404 */}
        <LigneVerte d="M-5 4 L440 52 Q480 56 720 57 Q960 56 1000 52 L1445 4" hauteur={60} depuis="gauche" className="-bottom-5 left-0 h-14" />
      </div>

      <h1 className="titre leading-tight mt-14 text-2xl text-zinc-900 dark:text-zinc-100">
        <T>Page introuvable</T>
      </h1>
      <p className="mt-3 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
        <T>{"Cette page n'existe pas ou a été déplacée. Retournez à l'accueil pour continuer votre navigation."}</T>
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
        >
          <Home size={15} aria-hidden="true" />
          <T>Accueil</T>
        </Link>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <T>Voir les projets</T>
        </Link>
      </div>
    </main>
  );
}
