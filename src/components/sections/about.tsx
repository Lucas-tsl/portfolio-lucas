"use client";


import { m as motion } from "framer-motion";
import Link, { MentionFrancais } from "@/i18n/lien";

import { FocusCard } from "./focus-card";
import { WordpressProfile } from "./wordpress-profile";
import { LIEN_DISCRET, Riche } from "@/components/ui/texte-riche";
import { ACCUEIL } from "@/data/accueil-data";
import { useLangue } from "@/i18n/contexte";
import { modif } from "@/lib/contenus/reperes";

const ease = [0.22, 1, 0.36, 1] as const;

export function AboutSection() {
  const { presentation } = useLangue().t(ACCUEIL);
  return (
    <>
      <section id="about" aria-labelledby="about-heading" className="mx-auto w-full container-site px-6 py-14">
        {/* Visible dès le premier affichage (pas de fondu depuis opacity 0) : la section entre dans le
            premier écran sur ordinateur et compte pour le LCP */}
        <motion.div
          initial={{ y: 20 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45, ease }}
          className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-start lg:gap-16"
        >
          <div {...modif("accueil", "presentation")}>
          <h2 id="about-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
            {presentation.titre}
          </h2>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
            <Riche texte={presentation.texte} styles={{ lien: LIEN_DISCRET }} />
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm text-zinc-600 dark:text-zinc-400">
            <Link
              href="/about"
              className="rounded-full bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              {presentation.parcours}
            </Link>
            <Link
              href="/blog"
              className="rounded-full border border-zinc-300 px-4 py-2 transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
            >
              {presentation.blog}
              <MentionFrancais href="/blog" />
            </Link>
            <Link
              href="/projects"
              className="rounded-full border border-zinc-300 px-4 py-2 transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
            >
              {presentation.projets}
            </Link>
          </div>
          </div>
          <FocusCard />
        </motion.div>
      </section>
      <WordpressProfile />
    </>
  );
}
