import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, Plus } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { FORUM_CATEGORIES, LIMITS, categoryLabel, isForumCategory } from "@/lib/forum/config";
import { listThreads, type ThreadSummary } from "@/lib/forum/db";

// Contenu publié par les visiteurs : lu dans D1 à chaque requête
export const dynamic = "force-dynamic";

type Search = Promise<{ categorie?: string; page?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const { categorie, page } = await searchParams;
  const filtered = Boolean(categorie) || (page !== undefined && page !== "1");
  return {
    title: "Forum",
    description:
      "Le forum du blog : posez une question ou lancez une discussion sur WordPress, WooCommerce, PrestaShop, le SEO, la performance ou l'IA.",
    alternates: { canonical: "/blog/forum" },
    // Vues filtrées ou paginées : suivies, mais seule la page principale est indexée
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

const shortDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" });

function chip(active: boolean) {
  return `rounded-full border px-3 py-1.5 text-sm transition ${
    active
      ? "border-zinc-900 bg-zinc-900 font-semibold text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
      : "border-zinc-300 text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500"
  }`;
}

export default async function ForumPage({ searchParams }: { searchParams: Search }) {
  const { categorie, page: pageParam } = await searchParams;
  const category = isForumCategory(categorie) ? categorie : undefined;
  const page = Math.max(1, Math.min(1000, Number.parseInt(pageParam ?? "1", 10) || 1));

  let data: { threads: ThreadSummary[]; total: number } | null = null;
  try {
    data = await listThreads({ category, page });
  } catch (error) {
    console.error("[forum] Lecture impossible:", error);
  }
  const pages = data ? Math.max(1, Math.ceil(data.total / LIMITS.threadsPerPage)) : 1;
  const href = (p: number, c = category) => {
    const q = new URLSearchParams();
    if (c) q.set("categorie", c);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return s ? `/blog/forum?${s}` : "/blog/forum";
  };

  return (
    <main className="mx-auto w-full container-site px-6 py-16">
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Blog", href: "/blog" }, { label: "Forum" }]} />

      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300">Blog</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">Forum</h1>
          <p className="mt-4 text-lg leading-7 text-zinc-600 dark:text-zinc-400">
            Une question sur WordPress, PrestaShop, le référencement ou l&apos;IA ? Posez-la ici, ou répondez aux autres.
            Un pseudo suffit, sans compte. Le premier message de chacun est relu avant publication.
          </p>
        </div>
        <Link
          href={category ? `/blog/forum/nouvelle?categorie=${category}` : "/blog/forum/nouvelle"}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <Plus size={16} aria-hidden="true" />
          Nouvelle discussion
        </Link>
      </div>

      <nav aria-label="Catégories du forum" className="mt-10">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link href={href(1, undefined)} aria-current={!category ? "page" : undefined} className={chip(!category)}>
              Toutes
            </Link>
          </li>
          {FORUM_CATEGORIES.map((c) => (
            <li key={c.id}>
              <Link href={href(1, c.id)} aria-current={category === c.id ? "page" : undefined} className={chip(category === c.id)}>
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby="forum-liste" className="mt-8">
        <h2 id="forum-liste" className="sr-only">
          {category ? `Discussions : ${categoryLabel(category)}` : "Toutes les discussions"}
        </h2>
        {!data ? (
          <p role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
            Le forum est momentanément indisponible. Réessayez dans quelques minutes.
          </p>
        ) : data.threads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center dark:border-zinc-700">
            <MessageSquare className="mx-auto text-zinc-400" size={28} aria-hidden="true" />
            <p className="mt-3 text-zinc-700 dark:text-zinc-300">
              {category ? "Aucune discussion dans cette catégorie pour l'instant." : "Aucune discussion pour l'instant."}
            </p>
            <Link href="/blog/forum/nouvelle" className="mt-2 inline-block text-sm font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-400">
              Lancer la première
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {data.threads.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4">
                <div className="min-w-0">
                  <Link
                    href={`/blog/forum/${t.id}-${t.slug}`}
                    className="font-semibold text-zinc-900 hover:text-emerald-700 dark:text-zinc-100 dark:hover:text-emerald-400"
                  >
                    {t.title}
                  </Link>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {categoryLabel(t.category)} · par {t.pseudo} · <time dateTime={t.created_at}>{shortDate.format(new Date(t.created_at))}</time>
                  </p>
                </div>
                <p className="shrink-0 text-sm text-zinc-600 dark:text-zinc-400">
                  {t.replies === 0 ? "Pas encore de réponse" : t.replies === 1 ? "1 réponse" : `${t.replies} réponses`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {pages > 1 && (
        <nav aria-label="Pages de discussions" className="mt-8 flex items-center justify-center gap-4 text-sm">
          {page > 1 && (
            <Link href={href(page - 1)} className="font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-400">
              Page précédente
            </Link>
          )}
          <span className="text-zinc-500 dark:text-zinc-400">
            Page {page} sur {pages}
          </span>
          {page < pages && (
            <Link href={href(page + 1)} className="font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-400">
              Page suivante
            </Link>
          )}
        </nav>
      )}

      <p className="mt-12 text-sm text-zinc-500 dark:text-zinc-400">
        Avant de publier, lisez la{" "}
        <Link href="/blog/forum/charte" className="font-medium text-zinc-700 underline underline-offset-4 dark:text-zinc-300">
          charte du forum
        </Link>
        . Un message vous semble inacceptable ? Utilisez le lien « Signaler » sous le message.
      </p>
    </main>
  );
}
