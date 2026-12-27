import type { SaitoPlugin } from "@/data/saito-data";
import { versionEnRetard } from "@/lib/saito-version";

/** Dégradé de la marque Saito : le vert du portfolio */
export const SAITO_GRADIENT = "bg-gradient-to-br from-emerald-800 to-emerald-700";

/** Icône Saito dans une tuile blanche arrondie, comme sur les bannières WordPress.org */
export function SaitoMark({ size = 48, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[22%] bg-white shadow-sm ring-1 ring-black/5 ${className}`}
      style={{ width: size, height: size }}
    >
      <picture>
        <source srcSet="/images/saito/icon.avif" type="image/avif" />
        <img
          src="/images/saito/icon.webp"
          alt=""
          width={Math.round(size * 0.72)}
          height={Math.round(size * 0.72)}
          decoding="async"
        />
      </picture>
    </span>
  );
}

const badge = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";

/** Plateformes, besoin WooCommerce, version et lieu de distribution */
export function SaitoBadges({ plugin, showVersion = true }: { plugin: SaitoPlugin; showVersion?: boolean }) {
  const ancienne = versionEnRetard(plugin);
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Caractéristiques">
      {plugin.platforms.map((p) => (
        <li
          key={p}
          className={`${badge} ${
            p === "WordPress"
              ? "bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
              : "bg-pink-50 text-pink-800 dark:bg-pink-950/60 dark:text-pink-300"
          }`}
        >
          {p}
        </li>
      ))}
      {plugin.woocommerce !== "non" && (
        <li className={`${badge} bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300`}>
          WooCommerce {plugin.woocommerce}
        </li>
      )}
      <li
        className={`${badge} ${
          plugin.wordpressOrg
            ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
            : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
        }`}
      >
        {plugin.wordpressOrg ? `Sur WordPress.org${ancienne ? ` (v${ancienne})` : ""}` : "Sur GitHub"}
      </li>
      {showVersion && (
        <li className={`${badge} border border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400`}>
          v{plugin.version}{ancienne && " sur GitHub"}
        </li>
      )}
    </ul>
  );
}
