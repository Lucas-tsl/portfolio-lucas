import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { IP_RETENTION_DAYS, LIMITS } from "@/lib/forum/config";
import { Paragraphes, remplir } from "@/components/ui/texte-riche";
import { BLOG } from "@/data/blog-data";
import { modif } from "@/lib/contenus/reperes";

export const metadata: Metadata = {
  title: "Charte du forum",
  description: "Les règles du forum du blog : respect, pas de publicité, modération, signalement et données personnelles.",
  alternates: { canonical: "/blog/forum/charte" },
};

const { charte } = BLOG;
// Les règles suivent les réglages du forum, même quand le texte autour change
const valeurs = {
  messages: LIMITS.postsPerWindow,
  minutes: LIMITS.windowMinutes,
  signalements: LIMITS.reportsToHide,
  duree: IP_RETENTION_DAYS === 365 ? "un an" : `${IP_RETENTION_DAYS} jours`,
};

const h2 = "mt-10 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100";
const p = "mt-3 leading-7 text-zinc-700 dark:text-zinc-300";
const ul = "mt-3 list-disc space-y-2 pl-6 leading-7 text-zinc-700 dark:text-zinc-300";

export default function ForumCharterPage() {
  return (
    <main className="mx-auto w-full container-site px-6 py-16">
      <Breadcrumb
        items={[
          { label: "Accueil", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: "Forum", href: "/blog/forum" },
          { label: "Charte" },
        ]}
      />
      <article className="mx-auto max-w-3xl">
        <h1 {...modif("blog", "charte", "titre")} className="titre leading-tight text-3xl text-zinc-950 dark:text-zinc-50 sm:text-4xl">{charte.titre}</h1>
        <p {...modif("blog", "charte", "intro")} className="mt-4 text-lg leading-7 text-zinc-600 dark:text-zinc-400">
          {charte.intro}
        </p>

        {charte.sections.map((s) => (
          <section key={s.titre} {...modif("blog", "charte", ["sections", s.titre])}>
            <h2 className={h2}>{s.titre}</h2>
            <Paragraphes texte={remplir(s.texte, valeurs)} styles={{ paragraphe: p, liste: ul, lien: "font-medium underline underline-offset-4" }} />
          </section>
        ))}

        <p className="mt-12">
          <Link href="/blog/forum" className="font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-400">
            Retour au forum
          </Link>
        </p>
      </article>
    </main>
  );
}
