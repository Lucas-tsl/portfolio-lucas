import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { MARQUES_NOVI, pageMarque } from "@/data/marques-novi";
import { BASE_URL } from "@/lib/site";
import { boutiquesVille } from "@/lib/ville-produits";

// Une boutique de la ville en texte : ses produits, ce qui les distingue et l'entrée directe dans le jeu.
// Sans prix ni description recopiée : la référence reste le site de la marque.
export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ marque: string }> };

const imageDe = (m: { slug: string; nom: string }) => ({
  url: `/images/projects/ville-groupe-novi/boutique-${m.slug}.jpg`, width: 1200, height: 630, alt: `L'intérieur de la boutique ${m.nom} dans la ville 3D : comptoir, étagères et présentoirs`,
});

export function generateStaticParams() {
  return MARQUES_NOVI.map((m) => ({ marque: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { marque } = await params;
  const m = MARQUES_NOVI.find((x) => x.slug === marque);
  if (!m) return {};
  return {
    title: m.titre,
    description: m.description,
    alternates: { canonical: pageMarque(m) },
    openGraph: { title: m.titre, description: m.description, url: `${BASE_URL}${pageMarque(m)}`, images: [imageDe(m)] },
  };
}

export default async function BoutiquePage({ params }: Props) {
  const { marque } = await params;
  const boutiques = boutiquesVille();
  const b = boutiques.find((x) => x.slug === marque);
  if (!b) notFound();
  const url = `${BASE_URL}${pageMarque(b)}`, image = imageDe(b);
  const produits = b.types.flatMap((t) => t.produits);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": url, url, name: b.titre, description: b.description, inLanguage: "fr-FR",
        isPartOf: { "@id": `${BASE_URL}/#website` }, author: { "@type": "Person", "@id": `${BASE_URL}/#person`, name: "Lucas Troteseil", url: BASE_URL },
        primaryImageOfPage: `${BASE_URL}${image.url}`,
        about: { "@type": "Brand", name: b.nom, url: b.url, description: b.resume },
        // liste de liens, sans balisage Product : l'offre et le prix appartiennent au site de la marque
        mainEntity: { "@type": "ItemList", numberOfItems: b.total, itemListElement: produits.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.nom, url: p.url })) },
      },
      { "@type": "FAQPage", mainEntity: b.questions.map(({ q, r }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r } })) },
    ],
  };
  const lien = "underline decoration-zinc-300 underline-offset-2 transition-colors hover:decoration-emerald-600 dark:decoration-zinc-600";
  const h2 = "text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100";
  return (
    <main className="mx-auto max-w-4xl px-6 py-16" id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Projets", href: "/projects" }, { label: "La ville du Groupe Novi", href: "/projects/ville-groupe-novi" }, { label: "Boutiques", href: "/projects/ville-groupe-novi/boutiques" }, { label: b.nom }]} />
      <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">{b.titre}</h1>
      <p className="mt-5 text-base leading-7 text-zinc-700 dark:text-zinc-300">{b.resume} Sa boutique dans la ville 3D présente {b.total} produits.</p>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        {/* page statique hors de Next.js : lien classique */}
        <a href={`/ville?boutique=${b.id}`} className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 font-medium text-white transition hover:bg-emerald-800">Entrer dans la boutique en 3D <ArrowRight size={14} aria-hidden="true" /></a>
        <a href={b.url} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 px-4 py-2 transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900">Site officiel {b.nom} <ExternalLink size={13} aria-hidden="true" /><span className="sr-only"> (nouvel onglet)</span></a>
      </div>
      <Image src={image.url} alt={image.alt} width={image.width} height={image.height} priority sizes="(min-width: 896px) 848px, 100vw" className="mt-8 h-auto w-full rounded-2xl border border-zinc-200 dark:border-zinc-800" />

      <section aria-labelledby="visite" className="mt-12">
        <h2 id="visite" className={h2}>Ce qu&apos;on y fait</h2>
        <p className="mt-3 leading-7 text-zinc-700 dark:text-zinc-300">{b.dansLaVille}</p>
        <p className="mt-2 leading-7 text-zinc-700 dark:text-zinc-300">{b.rayons}</p>
      </section>

      {b.familles.length > 0 && (
        <section aria-labelledby="choisir" className="mt-12">
          <h2 id="choisir" className={h2}>Ce qui distingue les produits</h2>
          <div className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {b.familles.map((f) => (
              <div key={f.titre}>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{f.titre}</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                  {f.membres.map((p) => <li key={p.url}><strong className="font-medium text-zinc-900 dark:text-zinc-100">{p.nom}</strong> : {p.fait}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="produits" className="mt-12">
        <h2 id="produits" className={h2}>Les {b.total} produits présentés</h2>
        <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">Chaque lien ouvre la fiche officielle, où se lisent le prix et la disponibilité. Je travaille en alternance pour le Groupe Novi.</p>
        <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {b.types.map((t) => (
            <div key={t.type} className={t.produits.length > 12 ? "sm:col-span-2" : undefined}>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t.type}</h3>
              <ul className={`mt-2 space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300${t.produits.length > 12 ? " sm:columns-2 sm:gap-8" : ""}`}>
                {t.produits.map((p) => (
                  <li key={p.url} className="break-inside-avoid"><a href={p.url} target="_blank" rel="noopener" className={lien}>{p.nom}</a>{p.detail && <span className="text-zinc-600 dark:text-zinc-400"> · {p.detail}</span>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="questions" className="mt-16">
        <h2 id="questions" className={h2}>Questions fréquentes</h2>
        <dl className="mt-5 space-y-5">
          {b.questions.map(({ q, r }) => (
            <div key={q}><dt className="font-semibold text-zinc-900 dark:text-zinc-100">{q}</dt><dd className="mt-1 leading-7 text-zinc-700 dark:text-zinc-300">{r}</dd></div>
          ))}
        </dl>
      </section>

      <nav aria-label="Autres boutiques" className="mt-16">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Les autres boutiques de la ville</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {boutiques.filter((x) => x.id !== b.id).map((x) => (
            <li key={x.id}><Link href={pageMarque(x)} className="block rounded-xl border border-zinc-200 px-4 py-3 transition hover:border-emerald-300 dark:border-zinc-800">
              <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">{x.nom}</span>
              <span className="text-xs text-zinc-600 dark:text-zinc-400">{x.domaine}</span>
            </Link></li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
