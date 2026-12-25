import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { SimulateurLogement } from "@/components/simulateur/simulateur-logement";
import { LignePage } from "@/components/ui/ligne-page";
import { BAREMES_MAJ } from "@/lib/simulateur-logement";
import { BASE_URL } from "@/lib/site";
import { Paragraphes } from "@/components/ui/texte-riche";
import { SIMULATEUR } from "@/data/simulateur-data";
import { modif } from "@/lib/contenus/reperes";

const TITLE = "Simulateur logement pour alternants et jeunes salariés";
const DESCRIPTION =
  "Rester ou déménager ? Comparez vos logements avec l'APL et la prime d'activité estimées, et voyez ce qu'il vous reste chaque mois. Gratuit, sans compte.";
const URL_PAGE = `${BASE_URL}/outils/simulateur-logement`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/outils/simulateur-logement" },
  openGraph: { title: `${TITLE} | Lucas Troteseil`, description: DESCRIPTION, url: URL_PAGE, type: "website" },
};

const lien = "text-emerald-800 underline underline-offset-2 dark:text-emerald-400";

export default function SimulateurPage() {
  const maj = new Date(BAREMES_MAJ).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const appLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: TITLE,
    description: DESCRIPTION,
    url: URL_PAGE,
    inLanguage: "fr-FR",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Tout navigateur récent",
    dateModified: BAREMES_MAJ,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    author: { "@type": "Person", "@id": `${BASE_URL}/#person`, name: "Lucas Troteseil" },
  };

  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Boîte à outils", href: "/outils" }, { label: "Simulateur logement" }]} />

      <header className="mt-6 max-w-3xl">
        <h1 {...modif("simulateur", "titre")} className="titre titre-page text-zinc-900 dark:text-zinc-100">{SIMULATEUR.titre}</h1>
        <p {...modif("simulateur", "intro")} className="mt-4 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          {SIMULATEUR.intro}
        </p>
        <p {...modif("simulateur", "mention")} className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          Barèmes vérifiés le <time dateTime={BAREMES_MAJ}>{maj}</time> · {SIMULATEUR.mention}
        </p>
      </header>
      <LignePage className="mt-8" />

      <SimulateurLogement />

      <section {...modif("simulateur", "calcul")} className="mt-14 max-w-3xl">
        <h2 className="titre titre-section text-zinc-900 dark:text-zinc-100">{SIMULATEUR.calcul.titre}</h2>
        <Paragraphes
          texte={SIMULATEUR.calcul.texte}
          styles={{ lien, liste: "mt-4 list-disc space-y-3 pl-5 leading-7 text-zinc-600 dark:text-zinc-400", paragraphe: "mt-4 leading-7 text-zinc-600 dark:text-zinc-400" }}
        />
        <p className="mt-6">
          <Link href="/outils" className={lien}>{SIMULATEUR.calcul.retour}</Link>
        </p>
      </section>
    </main>
  );
}
