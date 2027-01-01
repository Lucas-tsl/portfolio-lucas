import type { ComponentProps } from "react";
import type { SaitoPlugin } from "@/data/saito-data";
import { versionEnRetard } from "@/lib/saito-version";
import { AVEC_ICONE } from "@/components/saito/avec-icone";

const MARQUE = "/images/saito/marque";
/** Fichier de la marque propre à l'extension, ou celui au S de Saito quand elle n'a pas encore son icône */
const fichier = (slug: string) => (AVEC_ICONE.includes(slug) ? slug : "saito");

/** Image montrée quand la page d'une extension est partagée */
export const imageDePartage = (slug: string) => (AVEC_ICONE.includes(slug) ? `${MARQUE}/partage/${slug}.png` : "/saito/opengraph-image.png");

/** Icône d'une extension, la même que sur WordPress.org */
export function SaitoMark({ slug, size = 48, className = "" }: { slug: string; size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- petit SVG, rien à optimiser
    <img src={`${MARQUE}/icones/${fichier(slug)}.svg`} alt="" width={size} height={size} decoding="async" className={`shrink-0 rounded-[22%] ${className}`} />
  );
}

const btn = "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
/** Boutons posés sur le fond Sapin */
export const btnPousse = `${btn} bg-pousse text-zinc-950 hover:bg-emerald-300`;
export const btnContour = `${btn} border border-white/40 text-white hover:bg-white/10`;

/** Logo Saito complet, pour un fond Sapin */
export function SaitoLogo({ className = "" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- petit SVG, rien à optimiser
  return <img src={`${MARQUE}/logo-fond-sombre.svg`} alt="" width={398} height={104} className={className} />;
}

/** En-tête Sapin : la pièce verte de la bannière s'y emboîte à droite sur grand écran */
export function SaitoPanneau({ slug = "saito", className = "", children, ...reste }: { slug?: string } & ComponentProps<"header">) {
  return (
    <header {...reste} className={`relative overflow-hidden rounded-3xl bg-sapin px-6 py-10 text-white sm:px-10 lg:py-14 lg:pl-14 lg:pr-[25rem] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- petit SVG, rien à optimiser */}
      <img
        src={`${MARQUE}/decors/${fichier(slug)}.svg`}
        alt=""
        width={342}
        height={450}
        className="absolute inset-y-0 right-0 hidden h-full w-96 object-cover lg:block"
      />
      <div className="relative">{children}</div>
    </header>
  );
}

const badge = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";

/** Plateformes, besoin WooCommerce, version et lieu de distribution */
export function SaitoBadges({ plugin, showVersion = true, surSapin = false }: { plugin: SaitoPlugin; showVersion?: boolean; surSapin?: boolean }) {
  const ancienne = versionEnRetard(plugin);
  const ton = (couleurs: string) => `${badge} ${surSapin ? "bg-white/10 text-white ring-1 ring-inset ring-white/20" : couleurs}`;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Caractéristiques">
      {plugin.platforms.map((p) => (
        <li
          key={p}
          className={ton(
            p === "WordPress"
              ? "bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
              : "bg-pink-50 text-pink-800 dark:bg-pink-950/60 dark:text-pink-300",
          )}
        >
          {p}
        </li>
      ))}
      {plugin.woocommerce !== "non" && (
        <li className={ton("bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300")}>
          WooCommerce {plugin.woocommerce}
        </li>
      )}
      <li
        className={ton(
          plugin.wordpressOrg
            ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
            : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
        )}
      >
        {plugin.wordpressOrg ? `Sur WordPress.org${ancienne ? ` (v${ancienne})` : ""}` : "Sur GitHub"}
      </li>
      {showVersion && (
        <li className={ton("border border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400")}>
          v{plugin.version}{ancienne && " sur GitHub"}
        </li>
      )}
    </ul>
  );
}
