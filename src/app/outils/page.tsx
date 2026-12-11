import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { ToolsCatalog } from "@/components/tools/tools-catalog";
import { TOOL_CATEGORIES, TOOLS_UPDATED, tools } from "@/data/tools-data";
import { BASE_URL } from "@/lib/site";

const TITLE = "Boîte à outils : les outils que j'utilise";
const DESCRIPTION =
  "Outils, extensions Chrome, extensions WordPress et IA que j'utilise au quotidien pour le développement, le SEO et l'e-commerce : quand et comment.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/outils" },
  openGraph: { title: `${TITLE} | Lucas Troteseil`, description: DESCRIPTION, url: `${BASE_URL}/outils`, type: "website" },
};

export default function ToolsPage() {
  const updated = new Date(TOOLS_UPDATED).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    description: DESCRIPTION,
    url: `${BASE_URL}/outils`,
    inLanguage: "fr-FR",
    dateModified: TOOLS_UPDATED,
    author: { "@type": "Person", "@id": `${BASE_URL}/#person`, name: "Lucas Troteseil" },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: tools.length,
      itemListElement: tools.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: t.url })),
    },
  };

  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd) }} />
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Boîte à outils" }]} />

      <header className="mt-6 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800 dark:text-emerald-400">Bibliothèque</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-5xl">Boîte à outils</h1>
        <p className="mt-4 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Les {tools.length} outils, extensions et services que j&apos;utilise vraiment pour développer, mesurer et livrer
          des sites e-commerce. Cliquez sur un logo pour voir quand je le sors et comment je m&apos;en sers, avec le projet
          ou l&apos;article qui le montre en situation.
        </p>
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          Mis à jour le <time dateTime={TOOLS_UPDATED}>{updated}</time> · Aucun lien affilié.
        </p>
      </header>

      <ToolsCatalog categories={TOOL_CATEGORIES} tools={tools} />

      <aside className="mt-16 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Envie d&apos;apprendre à vous en servir ?</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          Search Console, PageSpeed Insights, WordPress ou l&apos;IA au quotidien : plusieurs de ces outils sont au programme
          de mes formations gratuites.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium">
          <Link href="/formations" className="text-emerald-800 hover:underline dark:text-emerald-400">Voir les formations</Link>
          <Link href="/#contact" className="text-emerald-800 hover:underline dark:text-emerald-400">Me contacter</Link>
        </div>
      </aside>
    </main>
  );
}
