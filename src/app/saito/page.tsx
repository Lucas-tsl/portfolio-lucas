import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, FlaskConical, LayoutGrid, Mail, type LucideIcon } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { SaitoMark, SAITO_GRADIENT } from "@/components/saito/saito-ui";
import { SaitoCatalog } from "@/components/saito/saito-catalog";
import { SAITO_GROUPS, SAITO_PAGE as page, saitoPlugins, playgroundUrl } from "@/data/saito-data";
import { profile } from "@/data/portfolio-data";
import { BASE_URL } from "@/lib/site";
import { Riche } from "@/components/ui/texte-riche";
import type { IconeSaito } from "@/lib/contenus/icones";
import { modif } from "@/lib/contenus/reperes";

const TITLE = "Saito — extensions WordPress et PrestaShop gratuites";
const DESCRIPTION =
  "Extensions WordPress, WooCommerce et PrestaShop gratuites et open source : cookies, FAQ, mentions IA, cache de pages, mini-panier… Docs et démos.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/saito" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${BASE_URL}/saito`, type: "website" },
};

const ICONES: Record<IconeSaito, LucideIcon> = { grille: LayoutGrid, code: Code2, essai: FlaskConical };
const onWordPressOrg = saitoPlugins.filter((p) => p.wordpressOrg).length;

export default function SaitoPage() {
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Extensions Saito",
    itemListElement: saitoPlugins.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${BASE_URL}/saito/${p.slug}`,
      name: p.name,
    })),
  };

  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Saito" }]} />

      {/* En-tête aux couleurs de la marque */}
      <header {...modif("saito", "page", "entete")} className={`mt-6 overflow-hidden rounded-3xl ${SAITO_GRADIENT} px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-14`}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4">
              <SaitoMark size={64} />
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-100">{page.entete.etiquette}</p>
            </div>
            <h1 className="titre titre-page mt-6">{page.entete.titre}</h1>
            <p className="mt-4 text-lg leading-8 text-emerald-50">
              {page.entete.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#extensions"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {page.entete.bouton}
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <a
                href={profile.wordpress}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {page.entete.wordpress}
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3 lg:grid-cols-1 lg:gap-4">
            {[
              { value: String(saitoPlugins.length), label: page.entete.extensions },
              { value: String(onWordPressOrg), label: page.entete.surWordpress },
              { value: String(saitoPlugins.filter((p) => p.platforms.includes("PrestaShop")).length), label: page.entete.pourPrestashop },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse rounded-2xl bg-emerald-950/20 px-4 py-3 text-center ring-1 ring-white/20 lg:min-w-44 lg:text-left">
                <dt className="text-xs text-emerald-100">{s.label}</dt>
                <dd className="text-2xl font-bold tracking-tight">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* Extensions par usage, filtrables par plateforme */}
      <SaitoCatalog groups={SAITO_GROUPS} plugins={saitoPlugins.map((p) => ({ ...p, demoUrl: playgroundUrl(p) }))} />

      {/* Ce que les extensions ont en commun */}
      <section className="mt-20" aria-labelledby="saito-common">
        <h2 {...modif("saito", "page", "socle")} id="saito-common" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {page.socle.titre}
        </h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {page.socle.points.map(({ icone, titre, texte }) => {
            const Icon = ICONES[icone as IconeSaito];
            return (
            <li key={titre} {...modif("saito", "page", "socle", ["points", titre])} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <Icon size={22} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">{titre}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{texte}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Le menu Saito, détaillé par plateforme (saito-hub : embarqué dans chaque extension) */}
      <section id="menu-saito" className="mt-20 scroll-mt-24" aria-labelledby="saito-menu">
        <h2 {...modif("saito", "page", "menu")} id="saito-menu" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {page.menu.titre}
        </h2>
        <p {...modif("saito", "page", "menu", "intro")} className="mt-3 max-w-3xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          {page.menu.intro}
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {page.menu.plateformes.map(({ nom, chemin, points }) => (
            <div key={nom} {...modif("saito", "page", "menu", ["plateformes", nom])} className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{nom}</h3>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                <Riche texte={chemin} styles={{ gras: "font-semibold text-zinc-800 dark:text-zinc-200" }} />
              </p>
              <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {points.map((point) => (
                  <li key={point}>
                    <Riche texte={point} styles={{ gras: "font-medium text-zinc-900 dark:text-zinc-100" }} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-6 grid items-start gap-5 md:grid-cols-[1fr_auto]">
          {page.menu.captures.map((f) => (
            <figure key={f.src} {...modif("saito", "page", "menu", "captures")} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <a href={f.src} target="_blank" rel="noopener noreferrer" className="block bg-zinc-100 p-3 dark:bg-zinc-950">
                <picture>
                  <source srcSet={f.src.replace(/\.webp$/, ".avif")} type="image/avif" />
                  <img
                    src={f.src}
                    alt={f.alt}
                    width={f.width}
                    height={f.height}
                    loading="lazy"
                    decoding="async"
                    className={f.width < 600 ? "mx-auto h-auto w-full max-w-[211px]" : "h-auto w-full"}
                  />
                </picture>
                <span className="sr-only"> (agrandir dans un nouvel onglet)</span>
              </a>
              <figcaption className="border-t border-zinc-200 px-4 py-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">{f.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section {...modif("saito", "page", "fin")} className="mt-20 rounded-3xl bg-zinc-950 px-6 py-12 text-center dark:bg-zinc-900 sm:px-12">
        <h2 className="titre titre-section text-white">{page.fin.titre}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-300">
          {page.fin.texte}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/#contact"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            <Mail size={16} aria-hidden="true" />
            {page.fin.contact}
          </Link>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800"
          >
            <Code2 size={16} aria-hidden="true" />
            {page.fin.github}
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </div>
      </section>
    </main>
  );
}
