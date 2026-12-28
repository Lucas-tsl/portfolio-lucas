import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Tag } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { MarkdownReader } from "@/components/sections/markdown-reader";
import { BlogToc } from "@/components/blog/blog-toc";
import { BlogShare } from "@/components/blog/blog-share";
import { readContentDirectory, readContentDocument } from "@/lib/content";
import { getPagesLinkingTo } from "@/lib/internal-links";
import { taillesDesImages } from "@/lib/images-articles";
import { extractToc, getReadingTime } from "@/lib/blog-utils";
import { BASE_URL } from "@/lib/site";
import { modif, modifArticle } from "@/lib/contenus/reperes";
import { BLOG } from "@/data/blog-data";

const textes = BLOG.article;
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
  // Titre et description courts pour les résultats de recherche (seoTitle, description) ; le titre complet reste en h1 et en partage
  const seoTitle = post.frontmatter.seoTitle ? String(post.frontmatter.seoTitle) : `${title} | Blog`;
  const description = String(post.frontmatter.description || post.frontmatter.summary || "Article de blog");
  return {
    title: seoTitle,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${BASE_URL}/blog/${slug}`,
      ...(post.frontmatter.publishedAt ? { publishedTime: String(post.frontmatter.publishedAt) } : {}),
      ...(post.frontmatter.updatedAt ? { modifiedTime: String(post.frontmatter.updatedAt) } : {}),
    },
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
  // Date de mise à jour (frontmatter updatedAt) : affichée et transmise aux moteurs (dateModified, sitemap)
  const updatedAt = String(post.frontmatter.updatedAt || "");
  const tags = Array.isArray(post.frontmatter.tags) ? post.frontmatter.tags as string[] : [];

  const readingTime = getReadingTime(post.body);
  const toc = extractToc(post.body);
  const pageUrl = `${BASE_URL}/blog/${slug}`;

  // Autres articles : ceux qui partagent le plus de sujets d'abord, puis les plus récents
  const relatedPosts = readContentDirectory(BLOG_DIR)
    .filter((p) => p.slug !== slug)
    .map((p) => {
      const pTags = Array.isArray(p.frontmatter.tags) ? (p.frontmatter.tags as string[]) : [];
      return { p, score: pTags.filter((t) => tags.includes(t)).length };
    })
    .sort((a, b) => b.score - a.score || String(b.p.frontmatter.publishedAt || "").localeCompare(String(a.p.frontmatter.publishedAt || "")))
    .slice(0, 3)
    .map(({ p }) => p);
  const linkedPages = getPagesLinkingTo(slug);

  const formattedDate = publishedAt
    ? new Date(publishedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    : null;

  const blogPostingLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: summary || undefined,
    url: pageUrl,
    image: `${pageUrl}/opengraph-image`,
    datePublished: publishedAt || undefined,
    dateModified: updatedAt || publishedAt || undefined,
    author: {
      "@type": "Person",
      "@id": `${BASE_URL}/#person`,
      name: "Lucas Troteseil",
      url: BASE_URL,
    },
    publisher: {
      "@type": "Person",
      "@id": `${BASE_URL}/#person`,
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
              {...modif("blog", "article", "retour")}
              href="/blog"
              className="inline-flex items-center gap-1.5 font-medium text-zinc-600 transition hover:text-emerald-700 dark:text-zinc-400 dark:hover:text-emerald-400"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              {textes.retour}
            </Link>
            <dl {...modifArticle(slug)} className="space-y-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              {formattedDate && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Publié le</dt>
                  <dd className="mt-1 text-zinc-700 dark:text-zinc-300"><time dateTime={publishedAt}>{formattedDate}</time></dd>
                </div>
              )}
              {updatedAt && updatedAt !== publishedAt && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Mis à jour le</dt>
                  <dd className="mt-1 text-zinc-700 dark:text-zinc-300">
                    <time dateTime={updatedAt}>
                      {new Date(updatedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                    </time>
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Lecture</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                  <Clock size={14} aria-hidden="true" />
                  {readingTime} min
                </dd>
              </div>
              {tags.length > 0 && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Sujets</dt>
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
          <div {...modifArticle(slug)}>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300">
              {category || "Blog"}
            </p>
            <h1 className="titre leading-tight mt-3 text-3xl text-zinc-950 dark:text-zinc-50 sm:text-4xl">
              {title}
            </h1>
            {summary && (
              <p className="mt-4 text-lg leading-7 text-zinc-600 dark:text-zinc-400">{summary}</p>
            )}
          </div>

          {/* Infos en ligne sous le titre : sur grand écran elles sont dans la colonne de gauche */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800 xl:hidden">
            <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
              {formattedDate && <time dateTime={publishedAt}>{formattedDate}</time>}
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

          <div {...modifArticle(slug)} className="mt-10">
            <MarkdownReader
              title=""
              body={post.body}
              tailles={taillesDesImages(post.body)}
              metadata={[]}
              naked
            />
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-8 dark:border-zinc-800">
            <p {...modif("blog", "article", "partage")} className="text-sm text-zinc-500 dark:text-zinc-400">{textes.partage}</p>
            <BlogShare title={title} url={pageUrl} />
          </div>
          <p {...modif("blog", "article")} className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
            {textes.question}{" "}
            <Link
              href={`/blog/forum/nouvelle?article=${slug}`}
              className="font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
            >
              {textes.discuter}
            </Link>
          </p>
        </div>

        {toc.length > 0 ? (
          <aside className="hidden xl:block">
            <BlogToc entries={toc} />
          </aside>
        ) : (
          <div className="hidden xl:block" aria-hidden="true" />
        )}
      </div>

      {/* Projets et extensions liés à l'article (maillage interne) */}
      {linkedPages.length > 0 && (
        <section className="mt-16 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 dark:border-emerald-900/40 dark:bg-emerald-900/10" aria-labelledby="linked-pages-heading">
          <h2 {...modif("blog", "article", linkedPages.length > 1 ? "projets" : "projet")} id="linked-pages-heading" className="titre text-lg text-zinc-900 dark:text-zinc-100">
            {linkedPages.length > 1 ? textes.projets : textes.projet}
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {linkedPages.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="group flex h-full items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 transition hover:border-emerald-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-800"
                >
                  <span>
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">{l.kind}</span>
                    <span className="mt-0.5 block text-sm font-semibold text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">{l.title}</span>
                  </span>
                  <ArrowRight size={14} className="shrink-0 text-emerald-600 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Autres articles : grille sur toute la largeur */}
      {relatedPosts.length > 0 && (
        <section className="mt-20 border-t border-zinc-200 pt-12 dark:border-zinc-800" aria-labelledby="related-heading">
          <h2 {...modif("blog", "article", "autres")} id="related-heading" className="titre text-xl text-zinc-900 dark:text-zinc-100">
            {textes.autres}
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
                    {BLOG.page.bouton}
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
