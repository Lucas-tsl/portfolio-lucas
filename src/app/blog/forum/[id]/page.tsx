import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { ArrowLeft } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { ForumForm } from "@/components/forum/forum-form";
import { ForumPost } from "@/components/forum/forum-post";
import { LIMITS, categoryLabel } from "@/lib/forum/config";
import { getThread } from "@/lib/forum/db";
import { forumPlainText } from "@/lib/forum/markdown";
import { BASE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type Search = Promise<{ page?: string }>;

/** « 12-titre-de-la-discussion » → 12 */
function parseId(segment: string): number | null {
  const m = /^(\d{1,9})(?:-|$)/.exec(segment);
  return m ? Number(m[1]) : null;
}

const pageOf = (raw?: string) => Math.max(1, Math.min(1000, Number.parseInt(raw ?? "1", 10) || 1));

// Une seule lecture D1 par requête, partagée entre generateMetadata et la page
const load = cache(async (id: number, page: number) => getThread(id, page));

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Search }): Promise<Metadata> {
  const id = parseId((await params).id);
  const page = pageOf((await searchParams).page);
  const data = id ? await load(id, page).catch(() => null) : null;
  if (!data) return { title: "Discussion introuvable", robots: { index: false, follow: false } };
  const { thread, first } = data;
  return {
    title: `${thread.title} · Forum`,
    description: forumPlainText(first.body, 160),
    alternates: { canonical: `/blog/forum/${thread.id}-${thread.slug}` },
    // Discussion sans réponse, ou page de réponses au-delà de la première : non indexée (contenu mince ou en double)
    ...(thread.replies === 0 || page > 1 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ThreadPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const segment = (await params).id;
  const id = parseId(segment);
  if (!id) notFound();
  const page = pageOf((await searchParams).page);

  const data = await load(id, page);
  if (!data) notFound();
  const { thread, first, replies } = data;

  // Adresse canonique (titre dans l'adresse) : une seule URL par discussion
  const canonicalPath = `/blog/forum/${thread.id}-${thread.slug}`;
  if (segment !== `${thread.id}-${thread.slug}`) permanentRedirect(page > 1 ? `${canonicalPath}?page=${page}` : canonicalPath);

  const pages = Math.max(1, Math.ceil(thread.replies / LIMITS.repliesPerPage));
  const url = `${BASE_URL}${canonicalPath}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    "@id": url,
    url,
    headline: thread.title,
    text: forumPlainText(first.body, 5000),
    datePublished: first.created_at,
    author: { "@type": "Person", name: first.pseudo },
    isPartOf: { "@type": "WebPage", "@id": `${BASE_URL}/blog/forum`, name: "Forum" },
    interactionStatistic: { "@type": "InteractionCounter", interactionType: "https://schema.org/CommentAction", userInteractionCount: thread.replies },
    comment: replies.map((r) => ({
      "@type": "Comment",
      url: `${url}${page > 1 ? `?page=${page}` : ""}#message-${r.id}`,
      text: forumPlainText(r.body, 5000),
      datePublished: r.created_at,
      author: { "@type": "Person", name: r.pseudo },
    })),
  };

  return (
    <main className="mx-auto w-full container-site px-6 py-16">
      {/* < échappé : le JSON-LD contient du texte de visiteurs, il ne doit pas pouvoir fermer la balise script */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Breadcrumb
        items={[
          { label: "Accueil", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: "Forum", href: "/blog/forum" },
          { label: thread.title },
        ]}
      />

      <div className="mx-auto max-w-3xl">
        <Link
          href={`/blog/forum?categorie=${thread.category}`}
          className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700 hover:underline dark:text-amber-300"
        >
          {categoryLabel(thread.category)}
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">{thread.title}</h1>
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          {thread.replies === 0 ? "Pas encore de réponse" : thread.replies === 1 ? "1 réponse" : `${thread.replies} réponses`}
          {thread.article && (
            <>
              {" · "}
              <Link href={`/blog/${thread.article}`} className="font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400">
                l&apos;article du blog à l&apos;origine de la discussion
              </Link>
            </>
          )}
        </p>

        <div className="mt-8 grid gap-4">
          {page === 1 && <ForumPost post={first} first />}
          {replies.length > 0 && (
            <section aria-labelledby="reponses" className="grid gap-4">
              <h2 id="reponses" className="sr-only">
                Réponses
              </h2>
              {replies.map((r) => (
                <ForumPost key={r.id} post={r} />
              ))}
            </section>
          )}
        </div>

        {pages > 1 && (
          <nav aria-label="Pages de réponses" className="mt-6 flex items-center justify-center gap-4 text-sm">
            {page > 1 && (
              <Link href={page === 2 ? canonicalPath : `${canonicalPath}?page=${page - 1}`} className="font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-400">
                Réponses précédentes
              </Link>
            )}
            <span className="text-zinc-500 dark:text-zinc-400">
              Page {page} sur {pages}
            </span>
            {page < pages && (
              <Link href={`${canonicalPath}?page=${page + 1}`} className="font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-400">
                Réponses suivantes
              </Link>
            )}
          </nav>
        )}

        <section aria-labelledby="repondre" className="mt-12 border-t border-zinc-200 pt-10 dark:border-zinc-800">
          <h2 id="repondre" className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Répondre
          </h2>
          <div className="mt-6">
            <ForumForm mode="reply" threadId={thread.id} />
          </div>
        </section>

        <Link
          href="/blog/forum"
          className="mt-12 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition hover:text-emerald-700 dark:text-zinc-400 dark:hover:text-emerald-400"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Toutes les discussions
        </Link>
      </div>
    </main>
  );
}
