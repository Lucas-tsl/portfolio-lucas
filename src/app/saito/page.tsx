import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Code2, FlaskConical, LayoutGrid, Mail } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { SaitoBadges, SaitoMark, SAITO_GRADIENT } from "@/components/saito/saito-ui";
import { SAITO_GROUPS, saitoPlugins, playgroundUrl } from "@/data/saito-data";
import { profile } from "@/data/portfolio-data";
import { BASE_URL } from "@/lib/site";

const TITLE = "Saito — extensions WordPress & PrestaShop pour l'e-commerce";
const DESCRIPTION =
  "La gamme Saito : extensions WordPress, WooCommerce et PrestaShop open source (cookies, accessibilité, FAQ, calendrier de l'Avent, mini-panier, localisateur de magasins…), avec documentation et démonstrations.";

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
              { value: String(saitoPlugins.length), label: "extensions" },
              { value: String(onWordPressOrg), label: "sur WordPress.org" },
              { value: "GPL", label: "open source" },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse rounded-2xl bg-white/10 px-4 py-3 text-center ring-1 ring-white/20 lg:min-w-44 lg:text-left">
                <dt className="text-xs text-indigo-100">{s.label}</dt>
                <dd className="text-2xl font-bold tracking-tight">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* Extensions par usage */}
      <div id="extensions" className="scroll-mt-24">
        {SAITO_GROUPS.map((group) => {
          const items = saitoPlugins.filter((p) => p.group === group.value);
          if (items.length === 0) return null;
          return (
            <section key={group.value} className="mt-16" aria-labelledby={`group-${group.value}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`group-${group.value}`} className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {group.label}
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{group.description}</p>
              </div>
              <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {items.map((p) => {
                  const demo = playgroundUrl(p);
                  return (
                    <li
                      key={p.slug}
                      className="relative flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-800"
                    >
                      <div className="flex items-start gap-4">
                        <SaitoMark size={52} />
                        <div className="min-w-0">
                          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                            {/* Lien étendu à toute la carte ; « Essayer en ligne » passe au-dessus (z-10) */}
                            <Link
                              href={`/saito/${p.slug}`}
                              className="rounded after:absolute after:inset-0 after:rounded-2xl hover:text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:hover:text-indigo-400"
                            >
                              {p.name}
                            </Link>
                          </h3>
                          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                            {p.platforms.join(" & ")} · v{p.version}
                          </p>
                        </div>
                      </div>
                      <p className="mt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{p.tagline}</p>
                      <div className="mt-4">
                        <SaitoBadges plugin={p} showVersion={false} />
                      </div>
                      <div className="flex-1" />
                      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium">
                        <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400" aria-hidden="true">
                          <BookOpen size={15} />
                          Documentation
                        </span>
                        {demo && (
                          <a
                            href={demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative z-10 inline-flex items-center gap-1.5 text-zinc-600 underline-offset-4 hover:text-indigo-700 hover:underline dark:text-zinc-400 dark:hover:text-indigo-400"
                          >
                            <FlaskConical size={15} aria-hidden="true" />
                            Essayer en ligne
                            <span className="sr-only"> {p.name} dans WordPress Playground (nouvel onglet)</span>
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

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
              text: "Toutes les extensions se rangent dans le même menu d'administration, avec un tableau de bord, des outils (CSS et JS additionnels) et la documentation.",
            },
            {
              icon: Code2,
              title: "Code ouvert et testé",
              text: "Licence GPL, code sur GitHub, conventions WordPress (PHPCS), tests PHPUnit et chaînes traduisibles.",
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
