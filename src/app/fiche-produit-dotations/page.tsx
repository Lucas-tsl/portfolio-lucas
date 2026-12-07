import type { Metadata } from "next";
import { ChevronDown, Download, FileText, Mail, MousePointerClick, Package, RefreshCw, Search, Sparkles, Store } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import {
  DOTATIONS_EXTENSION as EXT,
  DOTATIONS_FAQ,
  DOTATIONS_FEATURES,
  DOTATIONS_INSTALL_STEPS,
  DOTATIONS_USAGE,
} from "@/data/dotations-extension-data";

// Page 100 % statique et sans JavaScript (<details> natifs pour la FAQ).
// Outil interne : page non indexée et absente du sitemap et du menu, on y accède par lien direct.

const TITLE = "Fiche Produit Dotations — extension Chrome";
const DESCRIPTION =
  "Extension Chrome pour l'outil de dotations : fiche parfum au clic, recherche instantanée et stock daté. Guide d'installation pas à pas.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/fiche-produit-dotations" },
  robots: { index: false, follow: false },
};

const FEATURE_ICONS: Record<string, typeof Search> = {
  fiche: MousePointerClick,
  recherche: Search,
  esprit: Sparkles,
  stock: Package,
  donnees: RefreshCw,
};

const releasedLabel = new Date(EXT.releasedAt).toLocaleDateString("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const requestHref = `mailto:${EXT.contactEmail}?subject=${encodeURIComponent(
  `Demande d'accès : extension ${EXT.name}`,
)}`;

const primaryBtn =
  "inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const secondaryBtn =
  "inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const solidBtn =
  "inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

/** Bouton principal : zip sur Drive si le lien est renseigné, sinon demande par e-mail. */
function GetButton({ className }: { className: string }) {
  if (EXT.downloadUrl) {
    return (
      <a href={EXT.downloadUrl} target="_blank" rel="noopener noreferrer" className={className}>
        <Download size={16} aria-hidden="true" />
        Télécharger la v{EXT.version} (.zip)
        <span className="sr-only"> (Google Drive, nouvel onglet)</span>
      </a>
    );
  }
  return (
    <a href={requestHref} className={className}>
      <Mail size={16} aria-hidden="true" />
      Demander l&apos;extension
    </a>
  );
}

export default function FicheProduitDotationsPage() {
  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: EXT.name }]} />

      <header className="mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-800 px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-14">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-100">
            Extension Chrome · outil interne
          </p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">{EXT.name}</h1>
          <p className="mt-4 text-lg leading-8 text-emerald-50">
            La fiche parfum et la recherche rapide directement dans l&apos;outil de dotations : notes olfactives,
            saisons, occasions, parfums proches et stock, sans quitter la page.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {EXT.webStoreUrl && (
              <a href={EXT.webStoreUrl} target="_blank" rel="noopener noreferrer" className={primaryBtn}>
                <Store size={16} aria-hidden="true" />
                Installer depuis le Chrome Web Store
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            )}
            <GetButton className={EXT.webStoreUrl ? secondaryBtn : primaryBtn} />
            <a href="#installation" className={secondaryBtn}>
              Guide d&apos;installation
            </a>
            <a href={`/docs/fiche-produit-dotations-guide.pdf?v=${EXT.version}`} download className={secondaryBtn}>
              <FileText size={16} aria-hidden="true" />
              Guide en PDF
            </a>
          </div>
          <p className="mt-5 text-sm text-emerald-100">
            Version {EXT.version} · mise à jour le {releasedLabel} · Chrome, Edge et navigateurs Chromium
            {EXT.downloadUrl && " · pour les équipes Groupe Novi et Beautysuccess"}
          </p>
        </div>
      </header>

      <section className="mt-16" aria-labelledby="fonctions">
        <h2 id="fonctions" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Ce que fait l&apos;extension
        </h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {DOTATIONS_FEATURES.map((f) => {
            const Icon = FEATURE_ICONS[f.id] ?? Sparkles;
            return (
              <li
                key={f.id}
                className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                  <Icon size={22} aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{f.text}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="installation" className="mt-16 scroll-mt-24" aria-labelledby="installation-title">
        <h2 id="installation-title" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Installer en 2 minutes
        </h2>
        <p className="mt-2 max-w-2xl text-zinc-600 dark:text-zinc-400">
          Aucune compétence technique n&apos;est nécessaire : suivez les étapes dans l&apos;ordre. Si vous êtes bloqué,
          écrivez à{" "}
          <a
            href={requestHref}
            className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800 dark:text-emerald-400"
          >
            {EXT.contactEmail}
          </a>
          .
        </p>

        {EXT.webStoreUrl && (
          <p className="mt-6 max-w-2xl rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm leading-6 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
            Le plus simple :{" "}
            <a href={EXT.webStoreUrl} className="font-semibold underline">
              installez depuis le Chrome Web Store
            </a>{" "}
            en un clic, les mises à jour sont ensuite automatiques. Les étapes ci-dessous ne servent que si ce lien ne
            fonctionne pas.
          </p>
        )}

        <ol className="mt-8 space-y-4">
          {DOTATIONS_INSTALL_STEPS.map((step, i) => (
            <li
              key={step.title}
              className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center"
            >
              <div className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white"
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    <span className="sr-only">Étape {i + 1} : </span>
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{step.text}</p>
                  {step.code && (
                    <code className="mt-3 inline-block select-all rounded-lg bg-zinc-100 px-3 py-1.5 font-mono text-sm text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
                      {step.code}
                    </code>
                  )}
                </div>
              </div>
              {step.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`${step.image.src}?v=${EXT.version}`}
                  alt={step.image.alt}
                  width={step.image.width}
                  height={step.image.height}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full rounded-xl border border-zinc-200 dark:border-zinc-700"
                />
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16" aria-labelledby="usage-title">
        <h2 id="usage-title" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Au quotidien, en images
        </h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {DOTATIONS_USAGE.map((u) => (
            <li
              key={u.title}
              className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex h-80 items-center justify-center overflow-hidden rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${u.image.src}?v=${EXT.version}`}
                  alt={u.image.alt}
                  width={u.image.width}
                  height={u.image.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-auto max-w-full rounded-lg object-contain shadow-sm"
                />
              </div>
              <h3 className="mt-4 font-semibold text-zinc-900 dark:text-zinc-100">{u.title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{u.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16" aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Questions et petits soucis
        </h2>
        <div className="mt-6 max-w-3xl divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {DOTATIONS_FAQ.map((item) => (
            <details key={item.q} className="group px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-zinc-900 dark:text-zinc-100">
                {item.q}
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-zinc-400 transition group-open:rotate-180"
                />
              </summary>
              <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section
        className="mt-16 rounded-3xl bg-zinc-100 px-6 py-10 text-center dark:bg-zinc-900 sm:px-10"
        aria-labelledby="cta-title"
      >
        <h2 id="cta-title" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Prêt à l&apos;installer ?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-zinc-600 dark:text-zinc-400">
          Réservée aux équipes Groupe Novi et Beautysuccess qui utilisent l&apos;outil de dotations.
        </p>
        <div className="mt-6 flex justify-center">
          <GetButton className={solidBtn} />
        </div>
      </section>
    </main>
  );
}
