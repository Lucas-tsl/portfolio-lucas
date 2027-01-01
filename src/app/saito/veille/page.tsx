import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink, Mail, Minus, X } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { btnContour, btnPousse, SaitoMark, SaitoPanneau } from "@/components/saito/saito-ui";
import { Riche } from "@/components/ui/texte-riche";
import { getSaitoPlugin } from "@/data/saito-data";
import { bulletins, NIVEAUX_VEILLE, plateformesTestees, resultat, VEILLE_PAGE as page, type NiveauVeille, type Resultat } from "@/data/veille-data";
import { modif } from "@/lib/contenus/reperes";
import { BASE_URL } from "@/lib/site";

const TITLE = "Saito : compatibilité WordPress et PrestaShop, veille du mois";
const DESCRIPTION =
  "Versions de WordPress et de PrestaShop testées avec les extensions Saito, et chaque mois les mises à jour à faire sur votre boutique.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/saito/veille" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${BASE_URL}/saito/veille`, type: "website", images: [`${BASE_URL}/saito/opengraph-image.png`] },
};

const dateLongue = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const jourLong = (iso: string) => dateLongue.format(new Date(iso)).replace(/^1 /, "1er ");

const ETATS: Record<Resultat, { texte: string; icone: typeof Check; ton: string }> = {
  compatible: { texte: "Compatible", icone: Check, ton: "text-emerald-700 dark:text-emerald-400" },
  incompatible: { texte: "Non compatible", icone: X, ton: "text-red-700 dark:text-red-400" },
  "non-teste": { texte: "Non testé", icone: Minus, ton: "text-zinc-600 dark:text-zinc-400" },
};

const TONS: Record<NiveauVeille, string> = {
  urgent: "bg-red-50 text-red-800 dark:bg-red-950/60 dark:text-red-300",
  prevoir: "bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300",
  info: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};
const nomNiveau = (n: NiveauVeille) => NIVEAUX_VEILLE.find((v) => v.value === n)!.label;

const lienVert = "font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400";

export default function VeillePage() {
  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Saito", href: "/saito" }, { label: page.entete.titre }]} />

      <SaitoPanneau {...modif("veille", "page", "entete")} className="mt-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-100">{page.entete.etiquette}</p>
        <h1 className="titre mt-4 text-3xl leading-tight sm:text-4xl">{page.entete.titre}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-emerald-50">{page.entete.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#compatibilite" className={btnPousse}>{page.entete.compatibilite}</a>
          {bulletins[0] && <a href={`#${bulletins[0].id}`} className={btnContour}>{page.entete.bulletin}</a>}
        </div>
      </SaitoPanneau>

      <section id="compatibilite" className="mt-16 scroll-mt-24" aria-labelledby="compatibilite-titre">
        <h2 {...modif("veille", "page", "compatibilite")} id="compatibilite-titre" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {page.compatibilite.titre}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">{page.compatibilite.intro}</p>
        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[2fr_3fr]">
          {plateformesTestees.map((p) => (
            <div key={p.nom} {...modif("veille", ["plateformes", p.nom])} role="region" aria-label={`Compatibilité ${p.nom}`} tabIndex={0} className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <table className="w-full text-left text-sm">
                <caption className="px-4 py-3 text-left">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">{p.nom}</span>
                  <span className="text-zinc-600 dark:text-zinc-400">, testé le {jourLong(p.testeLe)}</span>
                </caption>
                <thead className="bg-zinc-50 text-xs text-zinc-600 dark:bg-zinc-950 dark:text-zinc-400">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Extension</th>
                    {p.versions.map((v) => <th key={v} scope="col" className="whitespace-nowrap px-3 py-3 font-semibold">{v}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {p.modules.map((m) => {
                    const extension = getSaitoPlugin(m.extension);
                    return (
                      <tr key={m.extension}>
                        <th scope="row" className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                          {extension ? (
                            <Link href={`/saito/${extension.slug}`} className="inline-flex items-center gap-2.5 hover:text-emerald-700 dark:hover:text-emerald-400">
                              <SaitoMark slug={extension.slug} size={24} />
                              {extension.name}
                            </Link>
                          ) : m.extension}
                        </th>
                        {p.versions.map((v) => {
                          const { texte, icone: Icone, ton } = ETATS[resultat(m, v)];
                          return (
                            <td key={v} className={`px-3 py-3 ${ton}`}>
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium">
                                <Icone size={16} aria-hidden="true" />
                                {/* Sur téléphone, l'icône seule : toutes les versions tiennent à l'écran */}
                                <span className={p.versions.length > 2 ? "sr-only sm:not-sr-only" : undefined}>{texte}</span>
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20" aria-labelledby="bulletins-titre">
        <h2 {...modif("veille", "page", "bulletins")} id="bulletins-titre" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {page.bulletins.titre}
        </h2>
        {bulletins.map((b) => (
          <article key={b.id} id={b.id} aria-labelledby={`titre-${b.id}`} className="mt-8 scroll-mt-24">
            <div {...modif("veille", ["bulletins", b.id])}>
              <h3 id={`titre-${b.id}`} className="titre text-2xl text-zinc-900 dark:text-zinc-100">{b.titre}</h3>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                Publié le <time dateTime={b.date}>{jourLong(b.date)}</time>
              </p>
              <p className="mt-3 max-w-3xl text-base leading-7 text-zinc-700 dark:text-zinc-300">{b.intro}</p>
            </div>
            <ul className="mt-6 space-y-5">
              {b.sujets.map((s) => (
                <li key={s.titre} {...modif("veille", ["bulletins", b.id], ["sujets", s.titre])} className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${TONS[s.niveau]}`}>{nomNiveau(s.niveau)}</span>
                  <h4 className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">{s.titre}</h4>
                  <dl className="mt-4 grid gap-5 text-sm leading-6 lg:grid-cols-3">
                    {([[page.bulletins.change, s.change], [page.bulletins.concerne, s.concerne], [page.bulletins.faire, s.faire]] as const).map(([nom, texte]) => (
                      <div key={nom}>
                        <dt className="font-semibold text-zinc-900 dark:text-zinc-100">{nom}</dt>
                        <dd className="mt-1 text-zinc-600 dark:text-zinc-400"><Riche texte={texte} styles={{ lien: lienVert }} /></dd>
                      </div>
                    ))}
                  </dl>
                  {s.sources.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
                      <span className="text-zinc-600 dark:text-zinc-400">{page.bulletins.sources}</span>
                      {s.sources.map((source) => (
                        <a key={source.lien} href={source.lien} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 ${lienVert}`}>
                          {source.titre}
                          <ExternalLink size={13} className="shrink-0" aria-hidden="true" />
                          <span className="sr-only"> (nouvel onglet)</span>
                        </a>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section {...modif("veille", "page", "fin")} className="mt-20 rounded-3xl bg-zinc-950 px-6 py-12 text-center dark:bg-zinc-900 sm:px-12">
        <h2 className="titre titre-section text-white">{page.fin.titre}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-300">{page.fin.texte}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/#contact" className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400">
            <Mail size={16} aria-hidden="true" />
            {page.fin.contact}
          </Link>
          <Link href="/saito" className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800">
            {page.fin.gamme}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
