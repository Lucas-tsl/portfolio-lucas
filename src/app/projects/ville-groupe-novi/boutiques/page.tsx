import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { pageMarque } from "@/data/marques-novi";
import { BASE_URL } from "@/lib/site";
import { boutiquesVille } from "@/lib/ville-produits";

// Version texte de la ville : ce que le jeu 3D montre, lisible sans WebGL, par les moteurs et par les lecteurs d'écran.
// Volontairement sans prix ni description recopiée : la référence reste le site de chaque marque.
export const dynamic = "force-static";

const URL_PAGE = `${BASE_URL}/projects/ville-groupe-novi/boutiques`;
const TITRE = "Les 4 boutiques du Groupe Novi et leurs produits en 3D";
const DESCRIPTION = "Les Senteurs Gourmandes, Physiomins, Jozz Beauty et Pur Eden : les gammes à découvrir dans la ville 3D, boutique par boutique, et le lien vers chaque site.";
const IMAGE = { url: "/images/projects/ville-groupe-novi/partage.jpg", width: 1200, height: 630, alt: "La place de la ville du Groupe Novi en 3D, avec sa fontaine et ses boutiques" };

export const metadata: Metadata = {
  title: TITRE,
  description: DESCRIPTION,
  alternates: { canonical: "/projects/ville-groupe-novi/boutiques" },
  openGraph: { title: TITRE, description: DESCRIPTION, url: URL_PAGE, images: [IMAGE] },
};

const QUESTIONS = [
  { q: "Quelles marques font partie du Groupe Novi ?", r: "La ville présente quatre marques du Groupe Novi : Les Senteurs Gourmandes (parfums), Physiomins (compléments alimentaires et nutrition), Jozz Beauty (maquillage) et Pur Eden (soins du visage et du corps)." },
  { q: "Peut-on acheter dans la ville 3D ?", r: "Non. Le passage en caisse est simulé et rien n'est débité. Chaque fiche produit renvoie vers le site officiel de la marque, où se fait l'achat." },
  { q: "Faut-il installer quelque chose pour visiter les boutiques ?", r: "Non. La ville s'ouvre dans le navigateur, sur ordinateur comme sur téléphone, sans compte ni installation." },
  { q: "Peut-on essayer le maquillage Jozz Beauty en ligne ?", r: "Oui. Le miroir d'essayage de la boutique Jozz Beauty pose les teintes sur le visage avec la caméra ou une photo. L'image reste dans le navigateur : elle n'est ni envoyée ni enregistrée." },
];

export default function BoutiquesPage() {
  const boutiques = boutiquesVille();
  const total = boutiques.reduce((n, b) => n + b.total, 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": URL_PAGE, url: URL_PAGE, name: TITRE, description: DESCRIPTION, inLanguage: "fr-FR",
        isPartOf: { "@id": `${BASE_URL}/#website` }, author: { "@type": "Person", "@id": `${BASE_URL}/#person`, name: "Lucas Troteseil", url: BASE_URL },
        primaryImageOfPage: `${BASE_URL}${IMAGE.url}`,
        about: boutiques.map((b) => ({ "@type": "Brand", name: b.nom, url: b.url, description: b.resume })),
        mainEntity: { "@type": "VideoGame", "@id": `${BASE_URL}/ville#jeu`, name: "La ville du Groupe Novi", url: `${BASE_URL}/ville` },
      },
      { "@type": "FAQPage", mainEntity: QUESTIONS.map(({ q, r }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r } })) },
    ],
  };
  const lien = "underline decoration-zinc-300 underline-offset-2 transition-colors hover:decoration-emerald-600 dark:decoration-zinc-600";
  return (
    <main className="mx-auto max-w-4xl px-6 py-16" id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Projets", href: "/projects" }, { label: "La ville du Groupe Novi", href: "/projects/ville-groupe-novi" }, { label: "Boutiques et produits" }]} />
      <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">{TITRE}</h1>
      <p className="mt-5 text-base leading-7 text-zinc-700 dark:text-zinc-300">
        La <Link href="/projects/ville-groupe-novi" className={lien}>ville du Groupe Novi</Link> est un jeu 3D où l&apos;on visite quatre boutiques et prend leurs produits en main. Elle présente {total} produits : chaque boutique a sa page, avec la liste complète et le lien vers les fiches officielles.
      </p>
      <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        Je travaille en alternance pour le Groupe Novi. Les prix et la disponibilité sont à lire sur le site de chaque marque.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        {/* page statique hors de Next.js : lien classique */}
        <a href="/ville" className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 font-medium text-white transition hover:bg-emerald-800">Visiter la ville en 3D <ArrowRight size={14} aria-hidden="true" /></a>
        <Link href="/blog/ville-3d-groupe-novi-marques-navigateur" className="rounded-full border border-zinc-300 px-4 py-2 transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900">Lire comment elle a été faite</Link>
      </div>
      <nav aria-label="Marques" className="mt-8">
        <ul className="grid gap-3 sm:grid-cols-2">
          {boutiques.map((b) => (
            <li key={b.id}><Link href={pageMarque(b)} className="block rounded-xl border border-zinc-200 px-4 py-3 transition hover:border-emerald-300 dark:border-zinc-800">
              <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">{b.nom}</span>
              <span className="text-xs text-zinc-600 dark:text-zinc-400">{b.domaine} · {b.total} produits</span>
            </Link></li>
          ))}
        </ul>
      </nav>
      {boutiques.map((b) => (
        <section key={b.id} id={b.id} aria-labelledby={`${b.id}-titre`} className="mt-14 scroll-mt-24">
          <h2 id={`${b.id}-titre`} className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{b.nom}</h2>
          <p className="mt-3 leading-7 text-zinc-700 dark:text-zinc-300">{b.resume}</p>
          <p className="mt-2 leading-7 text-zinc-700 dark:text-zinc-300">{b.dansLaVille}</p>
          {/* la liste complète est sur la page de la boutique : ici, un aperçu, pour ne pas publier deux fois le même contenu */}
          <ul className="mt-4 space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
            {b.types.slice(0, 5).map((t) => (
              <li key={t.type}><strong className="font-medium text-zinc-900 dark:text-zinc-100">{t.type}</strong> ({t.produits.length}) : {t.produits.slice(0, 3).map((p) => p.nom).join(", ")}{t.produits.length > 3 && "…"}</li>
            ))}
          </ul>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href={pageMarque(b)} className={`inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400 ${lien}`}>Les {b.total} produits {b.nom} <ArrowRight size={13} aria-hidden="true" /></Link>
            <a href={b.url} target="_blank" rel="noopener" className={`inline-flex items-center gap-1.5 ${lien}`}>Site officiel <ExternalLink size={13} aria-hidden="true" /><span className="sr-only"> {b.nom} (nouvel onglet)</span></a>
          </p>
        </section>
      ))}
      <section aria-labelledby="questions" className="mt-16">
        <h2 id="questions" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Questions fréquentes</h2>
        <dl className="mt-5 space-y-5">
          {QUESTIONS.map(({ q, r }) => (
            <div key={q}><dt className="font-semibold text-zinc-900 dark:text-zinc-100">{q}</dt><dd className="mt-1 leading-7 text-zinc-700 dark:text-zinc-300">{r}</dd></div>
          ))}
        </dl>
      </section>
    </main>
  );
}
