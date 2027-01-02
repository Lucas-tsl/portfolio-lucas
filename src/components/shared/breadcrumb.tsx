import Link from "@/i18n/lien";
import { ChevronRight } from "lucide-react";
import { BASE_URL } from "@/lib/site";


export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumb({ items, nom = "Fil d'Ariane" }: { items: BreadcrumbItem[]; /** Nom lu par les lecteurs d'écran */ nom?: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.label,
      ...(item.href ? { item: `${BASE_URL}${item.href}` } : {}),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // « < » échappé : un libellé saisi par un visiteur (titre de discussion du forum) ne doit pas pouvoir fermer la balise
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav aria-label={nom} className="mb-10">
        {/* Toujours sur une ligne : le titre de la page, répété juste en dessous, est coupé en premier si la place manque */}
        <ol className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
          {items.map((item, i) => {
            const isLast = i === items.length - 1;
            return (
              <li key={i} className={`flex items-center gap-1 ${isLast ? "min-w-20 flex-1 basis-0" : i < 2 ? "shrink-0" : "min-w-0"}`}>
                {i > 0 && <ChevronRight size={13} aria-hidden="true" className="shrink-0" />}
                {isLast || !item.href ? (
                  <span
                    className={isLast ? "truncate font-medium text-zinc-600 dark:text-zinc-400" : "truncate"}
                    aria-current={isLast ? "page" : undefined}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="truncate transition hover:text-zinc-700 dark:hover:text-zinc-300"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
