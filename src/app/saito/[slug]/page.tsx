
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Briefcase, CheckCircle2, Code2, Coffee, Download, ExternalLink, FlaskConical, ShoppingBag, Star } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { MarkdownReader } from "@/components/sections/markdown-reader";
import { btnContour, btnPousse, imageDePartage, SaitoBadges, SaitoMark, SaitoPanneau } from "@/components/saito/saito-ui";
import { getSaitoPlugin, GPL2, isPrestaShopOnly, playgroundUrl, SAITO_FICHE as fiche, saitoPlugins } from "@/data/saito-data";
import { versionEnRetard } from "@/lib/saito-version";
import { profile } from "@/data/portfolio-data";
import { projects } from "@/data/projets-data";
import { docSaito } from "@/data/saito-docs-data";
import { BASE_URL } from "@/lib/site";
import { getLinkedArticles } from "@/lib/internal-links";
import { modif } from "@/lib/contenus/reperes";



export const dynamicParams = false;

export function generateStaticParams() {
  return saitoPlugins.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const plugin = getSaitoPlugin(slug);
  if (!plugin) return {};
  const wp = plugin.platforms.includes("WordPress");
  const ps = plugin.platforms.includes("PrestaShop");
  const kind = wp && ps ? "extension WordPress & module PrestaShop" : ps ? "module PrestaShop gratuit" : "extension WordPress gratuite";
  const title = `${plugin.name} — ${kind}`;
  return {
    title,
    description: plugin.tagline,
    alternates: { canonical: `/saito/${plugin.slug}` },
    openGraph: { title, description: plugin.tagline, url: `${BASE_URL}/saito/${plugin.slug}`, type: "website", images: [`${BASE_URL}${imageDePartage(plugin.slug)}`] },
  };
}

/** Les titres de la doc descendent d'un niveau : ils se rangent sous le h2 « Documentation » de la page */
function demoteHeadings(md: string) {
  return md.replace(/^(#{2,5}) /gm, "#$1 ");
}

const asideLink =
  "inline-flex items-center gap-1.5 text-zinc-700 hover:text-emerald-700 dark:text-zinc-300 dark:hover:text-emerald-400";

export default async function SaitoPluginPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const plugin = getSaitoPlugin(slug);
  if (!plugin) notFound();

  const doc = docSaito(plugin.slug);
  const demo = playgroundUrl(plugin);
  const project = plugin.projectId ? projects.find((p) => p.id === plugin.projectId) : undefined;
  const articles = getLinkedArticles(plugin.articles);
  const lectures = [
    ...(project
      ? [{ href: `/projects/${project.id}`, Icone: Briefcase, etiquette: fiche.etude.titre, titre: project.title, texte: fiche.etude.texte, bouton: fiche.etude.bouton, repere: modif("saito", "fiche", "etude") }]
      : []),
    ...articles.map((a) => ({
      href: `/blog/${a.slug}`, Icone: BookOpen, etiquette: fiche.titres.blog, titre: a.title, texte: a.summary, bouton: fiche.titres.lire, repere: modif("saito", ["extensions", plugin.slug], "articles"),
    })),
  ];
  const psOnly = isPrestaShopOnly(plugin);
  const license = plugin.license ?? GPL2;
  const ancienne = versionEnRetard(plugin);
  // Bouton principal : WordPress.org, sinon zip au nom fixe, sinon page des releases
  const mainDownload = plugin.wordpressOrg ?? plugin.downloadUrl ?? `${plugin.githubUrl}/releases/latest`;
  // Autres extensions : celles du même groupe d'abord
  const others = [
    ...saitoPlugins.filter((p) => p.slug !== plugin.slug && p.group === plugin.group),
    ...saitoPlugins.filter((p) => p.slug !== plugin.slug && p.group !== plugin.group),
  ].slice(0, 3);
  const pageUrl = `${BASE_URL}/saito/${plugin.slug}`;

  const softwareLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: plugin.name,
    description: plugin.description,
    url: pageUrl,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: psOnly ? "Module PrestaShop" : "Extension WordPress",
    operatingSystem: plugin.platforms.join(", "),
    // La version annoncée est celle que donne downloadUrl
    softwareVersion: ancienne ?? plugin.version,
    softwareRequirements: plugin.requirements.join(", "),
    license: license.url,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    downloadUrl: mainDownload,
    image: `${BASE_URL}/images/saito/marque/symbole.png`,
    ...(plugin.screenshots[0] && { screenshot: `${BASE_URL}${plugin.screenshots[0].src}` }),
    author: { "@type": "Person", name: profile.name, url: BASE_URL },
  };

  const ici = (champ: string) => modif("saito", ["extensions", plugin.slug], champ);
  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareLd) }} />
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Saito", href: "/saito" }, { label: plugin.name }]} />

      {/* En-tête */}
      <SaitoPanneau slug={plugin.slug} className="mt-6">
        <SaitoMark slug={plugin.slug} size={72} className="mb-6 ring-1 ring-white/20 lg:hidden" />
        <div className="min-w-0 max-w-3xl">
          <h1 {...ici("name")} className="titre leading-tight text-3xl sm:text-4xl">{plugin.name}</h1>
          <p {...ici("tagline")} className="mt-3 text-lg leading-8 text-emerald-50">{plugin.tagline}</p>
          <div {...ici("platforms")} className="mt-4">
            <SaitoBadges plugin={plugin} surSapin />
          </div>
          <div {...ici("githubUrl")} className="mt-6 flex flex-wrap gap-3">
            {plugin.downloadUrl && !plugin.wordpressOrg ? (
              <a href={plugin.downloadUrl} className={btnPousse}>
                <Download size={16} aria-hidden="true" />
                {psOnly ? "Télécharger le module" : "Télécharger"}
              </a>
            ) : (
              <a href={mainDownload} target="_blank" rel="noopener noreferrer" className={btnPousse}>
                <Download size={16} aria-hidden="true" />
                {plugin.wordpressOrg ? "Télécharger sur WordPress.org" : "Télécharger sur GitHub"}
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            )}
            {demo && (
              <a href={demo} target="_blank" rel="noopener noreferrer" className={btnContour}>
                <FlaskConical size={16} aria-hidden="true" />
                Essayer en ligne
                <span className="sr-only"> dans WordPress Playground (nouvel onglet)</span>
              </a>
            )}
            {(plugin.wordpressOrg || plugin.downloadUrl) && (
              <a href={plugin.githubUrl} target="_blank" rel="noopener noreferrer" className={btnContour}>
                <Code2 size={16} aria-hidden="true" />
                Code source
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            )}
            {plugin.prestashop && (
              <a
                href={plugin.prestashop.downloadUrl ?? plugin.prestashop.githubUrl}
                {...(plugin.prestashop.downloadUrl ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className={btnContour}
              >
                <ShoppingBag size={16} aria-hidden="true" />
                {plugin.prestashop.downloadUrl ? "Télécharger pour PrestaShop" : "Module PrestaShop"}
                {!plugin.prestashop.downloadUrl && <span className="sr-only"> (nouvel onglet)</span>}
              </a>
            )}
          </div>
          {demo && (
            <p {...modif("saito", "fiche", "essai")} className="mt-3 text-xs text-emerald-100">
              {fiche.essai}
            </p>
          )}
        </div>
      </SaitoPanneau>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] 2xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <p {...ici("description")} className="max-w-3xl text-base leading-7 text-zinc-700 dark:text-zinc-300">{plugin.description}</p>

          {/* Fonctionnalités */}
          <section {...ici("features")} className="mt-12" aria-labelledby="features-heading">
            <h2 id="features-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
              {fiche.titres.fonctions}
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
              {plugin.features.map((f) => (
                <li key={f.title} className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                  <p className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    {f.title}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{f.text}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* Captures */}
          {plugin.screenshots.length > 0 && (
            <section {...ici("screenshots")} className="mt-12" aria-labelledby="screens-heading">
              <h2 id="screens-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
                {fiche.titres.captures}
              </h2>
              {/* Grille de cadres identiques (captures verticales et horizontales mélangées) ; clic = taille réelle */}
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {plugin.screenshots.map((s) => (
                  <li key={s.src}>
                    <figure className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                      <a
                        href={s.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block aspect-[4/3] bg-zinc-100 p-3 dark:bg-zinc-950"
                      >
                        <picture>
                          <source srcSet={s.src.replace(/\.webp$/, ".avif")} type="image/avif" />
                          <img
                            src={s.src}
                            alt={s.alt}
                            width={s.width}
                            height={s.height}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
                          />
                        </picture>
                        <span className="sr-only"> (agrandir dans un nouvel onglet)</span>
                      </a>
                      {s.caption && (
                        <figcaption className="border-t border-zinc-200 px-4 py-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                          {s.caption}
                        </figcaption>
                      )}
                    </figure>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* L'histoire de l'extension : étude de cas et articles, avant la partie mode d'emploi */}
          {lectures.length > 0 && (
            <section className="mt-12" aria-labelledby="lectures-heading">
              <h2 {...modif("saito", "fiche", "titres", "loin")} id="lectures-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
                {fiche.titres.loin}
              </h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {lectures.map((l, i) => (
                  // Nombre impair : la première carte prend toute la largeur, pas de trou dans la grille
                  <li key={l.href} {...l.repere} className={lectures.length % 2 === 1 && i === 0 ? "sm:col-span-2 2xl:col-span-1" : undefined}>
                    <Link
                      href={l.href}
                      className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-emerald-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-800"
                    >
                      <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                        <l.Icone size={14} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        {l.etiquette}
                      </span>
                      <span className="mt-3 text-base font-semibold leading-6 text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                        {l.titre}
                      </span>
                      <span className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{l.texte}</span>
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                        {l.bouton}
                        <ArrowRight size={14} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Shortcodes */}
          {plugin.shortcodes && plugin.shortcodes.length > 0 && (
            <section {...ici("shortcodes")} className="mt-12" aria-labelledby="shortcodes-heading">
              <h2 id="shortcodes-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
                {fiche.titres.shortcodes}
              </h2>
              <div className="mt-6 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">À insérer</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Effet</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {plugin.shortcodes.map((s) => (
                      <tr key={s.code}>
                        <td className="whitespace-nowrap px-4 py-3">
                          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">{s.code}</code>
                        </td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{s.effect}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Documentation (content/site/saito-docs.json) */}
          {doc && (
            <section {...modif("saito-docs", ["documentations", plugin.slug], "texte")} className="mt-12 max-w-3xl" aria-labelledby="doc-heading">
              <h2 id="doc-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
                {fiche.titres.documentation}
              </h2>
              <div className="mt-4">
                <MarkdownReader title="" body={demoteHeadings(doc)} metadata={[]} naked />
              </div>
            </section>
          )}
        </div>

        {/* Fiche technique */}
        <aside aria-label="Fiche technique" className="space-y-5">
          <div {...modif("saito", ["extensions", plugin.slug])} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">{fiche.titres.technique}</p>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                { k: plugin.prestashop?.version ? "Version WordPress" : "Version", v: plugin.version },
                ...(ancienne ? [{ k: "Sur WordPress.org", v: ancienne }] : []),
                ...(plugin.prestashop?.version ? [{ k: "Version PrestaShop", v: plugin.prestashop.version }] : []),
                { k: "Plateformes", v: plugin.platforms.join(", ") },
                { k: "Licence", v: license.label },
                { k: "Prix", v: "Gratuit" },
              ].map(({ k, v }) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-zinc-500 dark:text-zinc-400">{k}</dt>
                  <dd className="text-right font-medium text-zinc-900 dark:text-zinc-100">{v}</dd>
                </div>
              ))}
              <div>
                <dt className="text-zinc-500 dark:text-zinc-400">Prérequis</dt>
                <dd className="mt-1.5">
                  <ul className="space-y-1 text-zinc-700 dark:text-zinc-300">
                    {plugin.requirements.map((r) => <li key={r}>{r}</li>)}
                    {plugin.prestashop?.requirements.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                </dd>
              </div>
            </dl>
            <ul className="mt-5 space-y-2 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
              {plugin.wordpressOrg && (
                <li>
                  <a href={plugin.wordpressOrg} target="_blank" rel="noopener noreferrer" className={asideLink}>
                    <ExternalLink size={14} aria-hidden="true" /> Page WordPress.org<span className="sr-only"> (nouvel onglet)</span>
                  </a>
                </li>
              )}
              {ancienne && (
                <li>
                  <a href={`${plugin.githubUrl}/releases/latest`} target="_blank" rel="noopener noreferrer" className={asideLink}>
                    <Download size={14} aria-hidden="true" /> Version {plugin.version} sur GitHub<span className="sr-only"> (nouvel onglet)</span>
                  </a>
                </li>
              )}
              <li>
                <a href={plugin.githubUrl} target="_blank" rel="noopener noreferrer" className={asideLink}>
                  <ExternalLink size={14} aria-hidden="true" /> {plugin.prestashop ? "Dépôt GitHub (WordPress)" : "Dépôt GitHub"}<span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
              {plugin.prestashop && (
                <li>
                  <a href={plugin.prestashop.githubUrl} target="_blank" rel="noopener noreferrer" className={asideLink}>
                    <ExternalLink size={14} aria-hidden="true" /> Dépôt GitHub (PrestaShop)<span className="sr-only"> (nouvel onglet)</span>
                  </a>
                </li>
              )}
              <li>
                <a href={`${plugin.githubUrl}/issues/new`} target="_blank" rel="noopener noreferrer" className={asideLink}>
                  <ExternalLink size={14} aria-hidden="true" /> Signaler un problème<span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Seule la suite reste à l'écran : avec la fiche technique, trop haute, le bouton café en sortait */}
          <div className="space-y-5 lg:sticky lg:top-24">
            <div {...modif("saito", "fiche", "utile")} className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
              <p className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <Star size={16} aria-hidden="true" className="text-amber-500" />
                {fiche.utile.titre}
              </p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {fiche.utile.texte}
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a href={plugin.githubUrl} target="_blank" rel="noopener noreferrer" className={asideLink}>
                    <Star size={14} aria-hidden="true" /> {plugin.prestashop ? "Étoile pour la version WordPress" : fiche.utile.bouton}
                    <span className="sr-only"> (nouvel onglet)</span>
                  </a>
                </li>
                {plugin.prestashop && (
                  <li>
                    <a href={plugin.prestashop.githubUrl} target="_blank" rel="noopener noreferrer" className={asideLink}>
                      <Star size={14} aria-hidden="true" /> Étoile pour le module PrestaShop
                      <span className="sr-only"> (nouvel onglet)</span>
                    </a>
                  </li>
                )}
              </ul>
              {profile.cafe && (
                <a
                  href={profile.cafe}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                >
                  <Coffee size={16} aria-hidden="true" />
                  {fiche.utile.cafe}
                  <span className="sr-only"> sur Buy Me a Coffee (nouvel onglet)</span>
                </a>
              )}
            </div>

            <div {...modif("saito", "fiche", "besoin")} className="rounded-2xl border border-zinc-200 p-5 text-sm dark:border-zinc-800">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">{fiche.besoin.titre}</p>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">{fiche.besoin.texte}</p>
              <Link href="/#contact" className="mt-3 inline-flex items-center gap-1.5 font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                {fiche.besoin.bouton}
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Autres extensions */}
      <section className="mt-20 border-t border-zinc-200 pt-12 dark:border-zinc-800" aria-labelledby="others-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 {...modif("saito", "fiche", "titres")} id="others-heading" className="titre text-xl text-zinc-900 dark:text-zinc-100">
            {fiche.titres.autres}
          </h2>
          <Link {...modif("saito", "fiche", "titres", "gamme")} href="/saito" className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400">
            {fiche.titres.gamme}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {others.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/saito/${p.slug}`}
                className="group flex h-full items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-emerald-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-800"
              >
                <SaitoMark slug={p.slug} size={44} />
                <span className="min-w-0">
                  <span className="block font-semibold text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">{p.name}</span>
                  <span className="mt-1 line-clamp-2 block text-sm text-zinc-600 dark:text-zinc-400">{p.tagline}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
