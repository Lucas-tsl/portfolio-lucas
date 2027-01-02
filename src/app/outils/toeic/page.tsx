import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { ToeicPublic } from "@/components/toeic/toeic-public";
import { LignePage } from "@/components/ui/ligne-page";
import { Paragraphes } from "@/components/ui/texte-riche";
import { TOEIC } from "@/data/toeic-data";
import { modif } from "@/lib/contenus/reperes";
import { BASE_URL } from "@/lib/site";

const TITLE = "TOEIC blanc gratuit : tests et exercices corrigés";
const DESCRIPTION =
  "Entraînement gratuit au TOEIC Listening & Reading : tests blancs chronométrés, 542 questions corrigées en français, vocabulaire et conseils. Sans compte.";
const URL_PAGE = `${BASE_URL}/outils/toeic`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/outils/toeic" },
  openGraph: { title: `${TITLE} | Lucas Troteseil`, description: DESCRIPTION, url: URL_PAGE, type: "website" },
};

const lien = "text-emerald-800 underline underline-offset-2 dark:text-emerald-400";
const corps = "mt-4 leading-7 text-zinc-600 dark:text-zinc-400";

export default function ToeicPage() {
  const appLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: TITLE,
    description: DESCRIPTION,
    url: URL_PAGE,
    inLanguage: ["fr-FR", "en"],
    applicationCategory: "EducationalApplication",
    operatingSystem: "Tout navigateur récent",
    dateModified: TOEIC.maj,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    author: { "@type": "Person", "@id": `${BASE_URL}/#person`, name: "Lucas Troteseil" },
  };

  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Boîte à outils", href: "/outils" }, { label: "TOEIC" }]} />

      <header className="mt-6 max-w-3xl">
        <h1 {...modif("toeic", "titre")} className="titre titre-page text-zinc-900 dark:text-zinc-100">{TOEIC.titre}</h1>
        <p {...modif("toeic", "intro")} className="mt-4 text-lg leading-8 text-zinc-600 dark:text-zinc-400">{TOEIC.intro}</p>
        <p {...modif("toeic", "mention")} className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">{TOEIC.mention}</p>
      </header>
      <LignePage className="mt-8" />

      <ToeicPublic />

      <section {...modif("toeic", "fin")} className="mt-14 max-w-3xl">
        <h2 className="titre titre-section text-zinc-900 dark:text-zinc-100">{TOEIC.fin.titre}</h2>
        <Paragraphes texte={TOEIC.fin.texte} styles={{ lien, liste: "mt-4 list-disc space-y-3 pl-5 leading-7 text-zinc-600 dark:text-zinc-400", paragraphe: corps }} />
        <p className="mt-6"><Link href="/outils" className={lien}>{TOEIC.fin.retour}</Link></p>
      </section>
    </main>
  );
}
