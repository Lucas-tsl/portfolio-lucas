import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Props = {
  href: string;
  /** Chemin de l'image sans largeur ni extension : -1232 et -2464 en .avif et .webp, -mobile-750 et -mobile-1290 (cadrées en 16/10) en .avif */
  image: string;
  alt: string;
  titre: string;
  texte: string;
  action: string;
  /** Contenu à modifier pour Lucas connecté */
  repere?: { "data-modif": string };
};

const SIZES = "(min-width: 1280px) 820px, (min-width: 1024px) 64vw, 100vw";
const srcSet = (image: string, format: string) => [1232, 2464].map((l) => `${image}-${l}.${format} ${l}w`).join(", ");

/** Grande image en tête d'une page de liste */
export function ALaUne({ href, image, alt, titre, texte, action, repere }: Props) {
  return (
    <section aria-label="À la une" {...repere}>
      <Link href={href} className="group grid items-center gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-10">
        <picture className="overflow-hidden rounded-2xl">
          {/* Téléphone : photo déjà recadrée, deux fois plus légère que la version large dont les bords sont cachés */}
          <source media="(max-width: 639px)" type="image/avif" srcSet={`${image}-mobile-750.avif 750w, ${image}-mobile-1290.avif 1290w`} sizes="100vw" />
          <source type="image/avif" srcSet={srcSet(image, "avif")} sizes={SIZES} />
          <img
            src={`${image}-1232.webp`}
            srcSet={srcSet(image, "webp")}
            sizes={SIZES}
            alt={alt}
            width={2464}
            height={1056}
            fetchPriority="high"
            className="aspect-[16/10] w-full object-cover sm:aspect-[7/3]"
          />
        </picture>
        <div>
          <h2 className="titre text-2xl leading-tight text-zinc-950 dark:text-zinc-50 xl:text-[1.75rem]">{titre}</h2>
          <p className="mt-3 line-clamp-5 text-base leading-7 text-zinc-600 dark:text-zinc-400">{texte}</p>
          <span className="mt-4 inline-flex items-center gap-2 font-semibold text-emerald-700 group-hover:underline group-hover:underline-offset-4 dark:text-emerald-400">
            {action}
            <ArrowRight size={16} aria-hidden="true" className="transition group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </section>
  );
}
