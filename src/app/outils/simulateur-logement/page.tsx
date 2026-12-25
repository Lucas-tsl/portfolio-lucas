import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { SimulateurLogement } from "@/components/simulateur/simulateur-logement";
import { LignePage } from "@/components/ui/ligne-page";
import { BAREMES_MAJ } from "@/lib/simulateur-logement";
import { BASE_URL } from "@/lib/site";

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
        <h1 className="titre titre-page text-zinc-900 dark:text-zinc-100">Rester ou déménager ?</h1>
        <p className="mt-4 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Comparez vos logements, seul, en couple ou en colocation. Le simulateur estime l&apos;aide au logement et la prime
          d&apos;activité, puis calcule ce qu&apos;il vous reste chaque mois.
        </p>
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          Barèmes vérifiés le <time dateTime={BAREMES_MAJ}>{maj}</time> · Estimation sans valeur officielle.
        </p>
      </header>
      <LignePage className="mt-8" />

      <SimulateurLogement />

      <section className="mt-14 max-w-3xl">
        <h2 className="titre titre-section text-zinc-900 dark:text-zinc-100">Comment le calcul est fait</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 leading-7 text-zinc-600 dark:text-zinc-400">
          <li>
            <strong>Aide au logement :</strong> barème d&apos;octobre 2026, pour un locataire sans enfant en métropole. Le salaire
            d&apos;apprenti n&apos;est compté qu&apos;au-delà d&apos;un SMIC annuel brut. Celui du conjoint l&apos;est sur les 12 derniers mois.
          </li>
          <li>
            <strong>Prime d&apos;activité :</strong> barème d&apos;avril 2026. Un apprenti doit gagner plus de 1 162,80 € net par mois.
            En couple, la moitié de la prime vous est attribuée.
          </li>
          <li>
            <strong>Ce qui n&apos;est pas compté :</strong> enfants, bourses, épargne, handicap, Mobili-Jeune et autres revenus. La
            CAF peut aussi retenir un forfait de ressources pour les étudiants.
          </li>
          <li>
            Pour un montant fiable, utilisez le{" "}
            <a href="https://www.caf.fr" target="_blank" rel="noopener noreferrer" className={lien}>
              simulateur de la CAF<span className="sr-only"> (nouvel onglet)</span>
            </a>
            . Les règles pour les apprentis sont sur{" "}
            <a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F38630" target="_blank" rel="noopener noreferrer" className={lien}>
              Service-Public<span className="sr-only"> (nouvel onglet)</span>
            </a>
            .
          </li>
        </ul>
        <p className="mt-6">
          <Link href="/outils" className={lien}>Voir la boîte à outils</Link>
        </p>
      </section>
    </main>
  );
}
