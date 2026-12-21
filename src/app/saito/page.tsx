import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, FlaskConical, LayoutGrid, Mail } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { SaitoMark, SAITO_GRADIENT } from "@/components/saito/saito-ui";
import { SaitoCatalog } from "@/components/saito/saito-catalog";
import { SAITO_GROUPS, saitoPlugins, playgroundUrl } from "@/data/saito-data";
import { profile } from "@/data/portfolio-data";
import { BASE_URL } from "@/lib/site";

const TITLE = "Saito — extensions WordPress et PrestaShop gratuites";
const DESCRIPTION =
  "Extensions WordPress, WooCommerce et PrestaShop gratuites et open source : cookies, FAQ, mentions IA, cache de pages, mini-panier… Docs et démos.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/saito" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${BASE_URL}/saito`, type: "website" },
};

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
      <header className={`mt-6 overflow-hidden rounded-3xl ${SAITO_GRADIENT} px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-14`}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4">
              <SaitoMark size={64} />
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-100">Gamme d&apos;extensions</p>
            </div>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">Saito</h1>
            <p className="mt-4 text-lg leading-8 text-indigo-50">
              Des extensions WordPress, WooCommerce et PrestaShop pensées pour les boutiques en ligne : plus de
              conversion, une meilleure accessibilité et un référencement soigné, sans alourdir le site.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#extensions"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Voir les extensions
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <a
                href={profile.wordpress}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Profil WordPress.org
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3 lg:grid-cols-1 lg:gap-4">
            {[
              { value: String(saitoPlugins.length), label: "extensions et modules" },
              { value: String(onWordPressOrg), label: "sur WordPress.org" },
              { value: String(saitoPlugins.filter((p) => p.platforms.includes("PrestaShop")).length), label: "pour PrestaShop" },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse rounded-2xl bg-white/10 px-4 py-3 text-center ring-1 ring-white/20 lg:min-w-44 lg:text-left">
                <dt className="text-xs text-indigo-100">{s.label}</dt>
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
        <h2 id="saito-common" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Le socle commun
        </h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: LayoutGrid,
              title: "Un seul menu « Saito »",
              text: "Sur WordPress comme sur PrestaShop, les extensions se rangent dans le même menu d'administration, avec un tableau de bord, un onglet par extension et la documentation.",
            },
            {
              icon: Code2,
              title: "Code ouvert et testé",
              text: "Gratuit et open source, code sur GitHub, tests automatiques à chaque envoi (PHPUnit ou tests dédiés), conventions de chaque plateforme et chaînes traduisibles.",
            },
            {
              icon: FlaskConical,
              title: "Essai sans installation",
              text: "Les extensions publiées sur WordPress.org s'essaient dans WordPress Playground : un vrai WordPress, dans votre navigateur, en quelques secondes.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <Icon size={22} className="text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Le menu Saito, détaillé par plateforme (saito-hub : embarqué dans chaque extension) */}
      <section id="menu-saito" className="mt-20 scroll-mt-24" aria-labelledby="saito-menu">
        <h2 id="saito-menu" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Le menu Saito dans votre back-office
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          Dès qu&apos;une extension Saito est installée, un menu « Saito » regroupe toutes les autres. Il est embarqué dans
          chaque extension : rien à installer en plus, et il reste en place tant qu&apos;une extension Saito est active.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {[
            {
              platform: "WordPress",
              path: "Saito",
              items: [
                ["Tableau de bord", "les extensions Saito, installées ou non, avec leur version et un accès direct aux réglages."],
                ["Un sous-menu par extension active", "ajouté par l'extension elle-même."],
                ["Outils", "CSS et JavaScript additionnels, sans modifier le thème."],
                ["Documentation", "code source, documentation et fiche WordPress.org de chaque extension."],
              ],
            },
            {
              platform: "PrestaShop",
              path: "Personnaliser > Saito",
              items: [
                ["Tableau de bord", "les modules Saito, installés ou non, avec leur version, un bouton Réglages ou Télécharger et un lien vers leur page ici."],
                ["Un onglet par module installé", "Saito Navi, Saito AI Disclosure (et son Registre IA), Saito Cache, Saito Top Bar."],
                ["Documentation", "la description de chaque module et le lien vers sa page."],
                ["Toujours disponible", "si le module qui porte le menu est désinstallé, un autre module Saito le reprend. L'ancien chemin Modules > Configurer reste valable."],
              ],
            },
          ].map(({ platform, path, items }) => (
            <div key={platform} className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{platform}</h3>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Menu <strong className="font-semibold text-zinc-800 dark:text-zinc-200">{path}</strong>
              </p>
              <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {items.map(([label, text]) => (
                  <li key={label}>
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">{label}</span> : {text}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-6 grid items-start gap-5 md:grid-cols-[1fr_auto]">
          {[
            { file: "tableau-de-bord", width: 1600, height: 517, alt: "Tableau de bord Saito dans le back-office PrestaShop : les quatre modules Saito Navi, Saito AI Disclosure, Saito Cache et Saito Top Bar, actifs, avec leur version, un bouton Réglages et un lien Documentation", caption: "PrestaShop : le tableau de bord Saito" },
            { file: "menu", width: 422, height: 438, alt: "Menu Saito ouvert dans la barre latérale du back-office PrestaShop : Tableau de bord, Saito Navi, Saito AI Disclosure, Registre IA, Saito Cache, Saito Top Bar et Documentation", caption: "Le menu Saito ouvert" },
          ].map((f) => (
            <figure key={f.file} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <a href={`/images/saito/menu-prestashop/${f.file}.webp`} target="_blank" rel="noopener noreferrer" className="block bg-zinc-100 p-3 dark:bg-zinc-950">
                <picture>
                  <source srcSet={`/images/saito/menu-prestashop/${f.file}.avif`} type="image/avif" />
                  <img
                    src={`/images/saito/menu-prestashop/${f.file}.webp`}
                    alt={f.alt}
                    width={f.width}
                    height={f.height}
                    loading="lazy"
                    decoding="async"
                    className={f.file === "menu" ? "mx-auto h-auto w-full max-w-[211px]" : "h-auto w-full"}
                  />
                </picture>
                <span className="sr-only"> (agrandir dans un nouvel onglet)</span>
              </a>
              <figcaption className="border-t border-zinc-200 px-4 py-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">{f.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-20 rounded-3xl bg-zinc-950 px-6 py-12 text-center dark:bg-zinc-900 sm:px-12">
        <h2 className="text-2xl font-bold tracking-tight text-white">Besoin d&apos;une adaptation ou d&apos;une extension sur mesure ?</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-300">
          Une fonctionnalité manquante, un thème récalcitrant, une intégration spécifique : décrivez votre besoin, je vous réponds rapidement.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/#contact"
            className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            <Mail size={16} aria-hidden="true" />
            Me contacter
          </Link>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800"
          >
            <Code2 size={16} aria-hidden="true" />
            Code sur GitHub
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </div>
      </section>
    </main>
  );
}
