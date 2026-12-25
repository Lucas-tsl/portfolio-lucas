import { LignePage } from "@/components/ui/ligne-page";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { ToolsCatalog } from "@/components/tools/tools-catalog";
import { OUTILS_PAGE as page, TOOL_CATEGORIES, TOOLS_UPDATED, tools } from "@/data/tools-data";
import { BASE_URL } from "@/lib/site";
import { Riche, remplir } from "@/components/ui/texte-riche";
import { modif } from "@/lib/contenus/reperes";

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

      <header {...modif("outils", "page", "entete")} className="mt-6 max-w-3xl">
        <h1 className="titre titre-page text-zinc-900 dark:text-zinc-100">{page.entete.titre}</h1>
        <p className="mt-4 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          {remplir(page.entete.intro, { nombre: tools.length })}
        </p>
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          Mis à jour le <time dateTime={TOOLS_UPDATED}>{updated}</time> · {page.entete.mention}
        </p>
      </header>
      <LignePage className="mt-8" />

      <p {...modif("outils", "page", "annonce")} className="mt-8 max-w-3xl leading-7 text-zinc-600 dark:text-zinc-400">
        <Riche texte={page.annonce} styles={{ lien: "font-medium text-emerald-800 underline underline-offset-2 dark:text-emerald-400" }} />
      </p>

      <ToolsCatalog categories={TOOL_CATEGORIES} tools={tools} />

      <aside {...modif("outils", "page", "fin")} className="mt-16 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{page.fin.titre}</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          {page.fin.texte}
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium">
          <Link href="/formations" className="text-emerald-800 hover:underline dark:text-emerald-400">{page.fin.formations}</Link>
          <Link href="/#contact" className="text-emerald-800 hover:underline dark:text-emerald-400">{page.fin.contact}</Link>
        </div>
      </aside>
    </main>
  );
}
