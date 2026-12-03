import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Tag } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { MarkdownReader } from "@/components/sections/markdown-reader";
import { BlogToc } from "@/components/blog/blog-toc";
import { BlogShare } from "@/components/blog/blog-share";
import { readContentDirectory, readContentDocument } from "@/lib/content";
import { extractToc, getReadingTime } from "@/lib/blog-utils";
import { BASE_URL } from "@/lib/site";

const BLOG_DIR = path.join(process.cwd(), "content/blog");

// Slug inconnu → 404 statique (pas de lecture fs au runtime sur Cloudflare Workers)
export const dynamicParams = false;

export function generateStaticParams() {
  return readContentDirectory(BLOG_DIR).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = readContentDocument(BLOG_DIR, slug);
  if (!post) return { title: "Article introuvable" };
  const title = String(post.frontmatter.title || slug);
  return {
    title: `${title} | Blog`,
    description: String(post.frontmatter.summary || "Article de blog"),
    alternates: { canonical: `/blog/${slug}` },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = readContentDocument(BLOG_DIR, slug);
  if (!post) notFound();

  const title = String(post.frontmatter.title || slug);
  const summary = String(post.frontmatter.summary || "");
  const category = String(post.frontmatter.category || "");
  const publishedAt = String(post.frontmatter.publishedAt || "");
  const tags = Array.isArray(post.frontmatter.tags) ? post.frontmatter.tags as string[] : [];

  const readingTime = getReadingTime(post.body);
  const toc = extractToc(post.body);
  const pageUrl = `${BASE_URL}/blog/${slug}`;

  const relatedPosts = readContentDirectory(BLOG_DIR)
    .filter((p) => p.slug !== slug)
    .slice(0, 3);

  const formattedDate = publishedAt
    ? new Date(publishedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    : null;

  const blogPostingLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: summary || undefined,
    url: pageUrl,
    datePublished: publishedAt || undefined,
    author: {
      "@type": "Person",
      name: "Lucas Troteseil",
      url: BASE_URL,
    },
    publisher: {
      "@type": "Person",
      name: "Lucas Troteseil",
      url: BASE_URL,
    },
    inLanguage: "fr-FR",
    keywords: tags.join(", ") || undefined,
  };

  return (
    <main className="mx-auto w-full container-site px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingLd) }}
      />
      <Breadcrumb items={[
        { label: "Accueil", href: "/" },
        { label: "Blog", href: "/blog" },
        { label: title },
      ]} />

      {/* Grand écran : infos de l'article à gauche, lecture au centre, sommaire à droite */}
      <div className="mt-8 xl:grid xl:grid-cols-[11rem_minmax(0,1fr)_12rem] xl:gap-10 2xl:grid-cols-[15rem_minmax(0,1fr)_16rem] 2xl:gap-12">
        <aside aria-label="À propos de cet article" className="hidden xl:block">
          <div className="sticky top-24 space-y-6 text-sm">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 font-medium text-zinc-600 transition hover:text-emerald-700 dark:text-zinc-400 dark:hover:text-emerald-400"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Tous les articles
            </Link>
            <dl className="space-y-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              {formattedDate && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Publié le</dt>
                  <dd className="mt-1 text-zinc-700 dark:text-zinc-300">{formattedDate}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Lecture</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                  <Clock size={14} aria-hidden="true" />
                  {readingTime} min
                </dd>
              </div>
              {tags.length > 0 && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Sujets</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {tags.map((t) => (
                      <span key={t} className="rounded-full border border-zinc-200 px-2.5 py-0.5 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                        {t}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
            <div className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
              <BlogShare title={title} url={pageUrl} />
            </div>
          </div>
        </aside>

        <div className="mx-auto w-full min-w-0 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300">
            {category || "Blog"}
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">
            {title}
          </h1>
          {summary && (
            <p className="mt-4 text-lg leading-7 text-zinc-600 dark:text-zinc-400">{summary}</p>
          )}

          {/* Infos en ligne sous le titre : sur grand écran elles sont dans la colonne de gauche */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800 xl:hidden">
            <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
              {formattedDate && <span>{formattedDate}</span>}
              <span className="flex items-center gap-1.5">
                <Clock size={14} aria-hidden="true" />
                {readingTime} min de lecture
              </span>
              {tags.length > 0 && (
                <span className="flex items-center gap-1.5">
                  <Tag size={14} aria-hidden="true" />
                  {tags.slice(0, 3).join(", ")}
                </span>
              )}
            </div>
            <BlogShare title={title} url={pageUrl} />
          </div>
          <div className="mt-6 hidden border-b border-zinc-200 dark:border-zinc-800 xl:block" aria-hidden="true" />

          <div className="mt-10">
            <MarkdownReader
              title=""
              body={post.body}
              metadata={[]}
              naked
            />
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-8 dark:border-zinc-800">
            <p className="text-sm text-zinc-500">Vous avez aimé cet article ?</p>
            <BlogShare title={title} url={pageUrl} />
          </div>
        </div>

        {toc.length > 0 ? (
          <aside className="hidden xl:block">
            <BlogToc entries={toc} />
          </aside>
        ) : (
          <div className="hidden xl:block" aria-hidden="true" />
        )}
      </div>

      {/* Autres articles : grille sur toute la largeur */}
      {relatedPosts.length > 0 && (
        <section className="mt-20 border-t border-zinc-200 pt-12 dark:border-zinc-800" aria-labelledby="related-heading">
          <h2 id="related-heading" className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Autres articles
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {relatedPosts.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/blog/${p.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                >
                  {p.frontmatter.category ? (
                    <span className="text-xs font-semibold uppercase tracking-[0.15em] text-amber-700 dark:text-amber-300">
                      {String(p.frontmatter.category)}
                    </span>
                  ) : null}
                  <span className="mt-2 text-base font-semibold text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                    {String(p.frontmatter.title || p.slug)}
                  </span>
                  {p.frontmatter.summary ? (
                    <span className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                      {String(p.frontmatter.summary)}
                    </span>
                  ) : null}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Lire l&apos;article
                    <ArrowRight size={14} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
