"use client";

import { m as motion } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { profile } from "@/data/portfolio-data";
import { modif } from "@/lib/contenus/reperes";
import { ACCUEIL } from "@/data/accueil-data";

const ease = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  return (
    <section id="top" aria-label="Présentation" className="relative lg:overflow-hidden lg:bg-zinc-950">
      {/* Photo cadrée pour que la sangle verte sorte par le bas, au départ de la ligne des chiffres (voir LigneAccueil) */}
      {/* Téléphone : 60vw au lieu de 100vw, pour qu’un écran très fin ne prenne pas une photo de 180 Ko (presque 2 points d’image par point d’écran suffisent). Même valeur dans le préchargement de app/page.tsx. */}
      <picture>
        <source media="(max-width: 639px)" type="image/avif" srcSet="/images/accueil/equilibre-mobile-750.avif 750w, /images/accueil/equilibre-mobile-1080.avif 1080w, /images/accueil/equilibre-mobile-1290.avif 1290w" sizes="60vw" />
        <source media="(max-width: 639px)" type="image/webp" srcSet="/images/accueil/equilibre-mobile-750.webp 750w, /images/accueil/equilibre-mobile-1290.webp 1290w" sizes="60vw" />
        <source type="image/avif" srcSet="/images/accueil/equilibre-1200.avif 1200w, /images/accueil/equilibre-1440.avif 1440w, /images/accueil/equilibre-1920.avif 1920w, /images/accueil/equilibre-2880.avif 2880w, /images/accueil/equilibre-3840.avif 3840w" sizes="(min-width: 1921px) 1920px, 100vw" />
        <img
          src="/images/accueil/equilibre-1920.webp"
          srcSet="/images/accueil/equilibre-1200.webp 1200w, /images/accueil/equilibre-1920.webp 1920w, /images/accueil/equilibre-2880.webp 2880w"
          sizes="(min-width: 1921px) 1920px, 100vw"
          alt="Lucas en équilibre sur une slackline verte, dans une vallée de montagne"
          width={1920}
          height={1066}
          fetchPriority="high"
          className="aspect-[780/809] w-full object-cover object-bottom sm:aspect-[1920/1066] lg:absolute lg:inset-0 lg:mx-auto lg:aspect-auto lg:h-full lg:max-w-[1920px] min-[1921px]:[mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]"
        />
      </picture>
      <div
        aria-hidden="true"
        className="absolute inset-0 mx-auto hidden max-w-[1920px] bg-[linear-gradient(90deg,rgb(9_9_11/.9)_0%,rgb(9_9_11/.68)_32%,rgb(9_9_11/0)_56%)] lg:block"
      />

      <div className="relative mx-auto w-full container-site px-6 pt-8 lg:flex lg:h-[min(55.52vw,900px)] lg:items-center lg:pt-0">
        <div className="lg:max-w-[min(475px,41vw)]">
          <motion.h1
            {...modif("profil", "profil", "name")}
            initial={{ y: 16 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.55, ease, delay: 0.08 }}
            className="titre text-[clamp(2.875rem,5.8vw,5.25rem)] leading-[0.98] text-zinc-950 dark:text-white lg:text-white"
          >
            {profile.name}
          </motion.h1>

          <motion.p
            initial={{ y: 14 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, ease, delay: 0.15 }}
            {...modif("profil", "profil", "title")}
            className="mt-4 text-xl font-medium text-zinc-700 dark:text-zinc-200 lg:mt-6 lg:text-lg lg:text-zinc-100 xl:text-xl"
          >
            {profile.title}
          </motion.p>

          <motion.p
            initial={{ y: 14 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, ease, delay: 0.22 }}
            {...modif("profil", "profil", "tagline")}
            className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-300 lg:max-w-[440px] lg:text-base lg:text-zinc-200 xl:text-lg"
          >
            {profile.tagline}
          </motion.p>

          <motion.div
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.45, ease, delay: 0.3 }}
            {...modif("accueil", "boutons")}
            className="mt-8 flex flex-wrap gap-3"
          >
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-emerald-500/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              {ACCUEIL.boutons.contact}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${ACCUEIL.boutons.github} (nouvel onglet)`}
              className="inline-flex items-center rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-100 dark:hover:bg-zinc-900 lg:border-white/55 lg:text-white lg:hover:bg-white/15 lg:dark:border-white/55 lg:dark:hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
            >
              {ACCUEIL.boutons.github}
            </a>
            <a
              href="/cv"
              aria-label={`${ACCUEIL.boutons.cv} : voir et télécharger`}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-100 dark:hover:bg-zinc-900 lg:border-white/55 lg:text-white lg:hover:bg-white/15 lg:dark:border-white/55 lg:dark:hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
            >
              <Download size={15} aria-hidden="true" />
              {ACCUEIL.boutons.cv}
            </a>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
