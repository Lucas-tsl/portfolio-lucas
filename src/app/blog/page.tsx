import path from "node:path";

import { ALaUne } from "@/components/sections/a-la-une";
import { BlogBrowser } from "@/components/sections/blog-browser";
import { LignePage } from "@/components/ui/ligne-page";
import { readContentDirectory } from "@/lib/content";
import { BASE_URL } from "@/lib/site";
import { Riche } from "@/components/ui/texte-riche";
import { BLOG } from "@/data/blog-data";
import { modif, modifArticle } from "@/lib/contenus/reperes";

const { page } = BLOG;

export const metadata = {
  title: "Blog",
  description:
    "Articles sur le développement web, WordPress, le SEO technique, l'IA appliquée et la gestion de projet.",
  openGraph: {
    url: "/blog",
    title: "Blog — Lucas Troteseil",
    description:
      "Articles sur le développement web, WordPress, le SEO technique, l'IA appliquée et la gestion de projet.",
  },
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const blogDirectory = path.join(process.cwd(), "content/blog");
  const posts = readContentDirectory(blogDirectory).map((post) => ({
    slug: post.slug,
    title: String(post.frontmatter.title || post.slug),
    summary: String(post.frontmatter.summary || ""),
    category: String(post.frontmatter.category || ""),
    status: String(post.frontmatter.status || ""),
    tags: Array.isArray(post.frontmatter.tags) ? post.frontmatter.tags : [],
    publishedAt: String(post.frontmatter.publishedAt || ""),
    cover: String(post.frontmatter.cover || ""),
    coverAlt: String(post.frontmatter.coverAlt || ""),
  })).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  // À la une : l'article le plus récent qui a une grande image (champ `cover`)
  const une = posts.find((p) => p.cover);

  const blogLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Blog de Lucas Troteseil",
    url: `${BASE_URL}/blog`,
    inLanguage: "fr-FR",
    author: { "@type": "Person", "@id": `${BASE_URL}/#person`, name: "Lucas Troteseil" },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${BASE_URL}/blog/${p.slug}`,
      ...(p.publishedAt ? { datePublished: p.publishedAt } : {}),
    })),
  };

  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogLd) }} />
      <div {...modif("blog", "page")}>
        <h1 className="titre titre-page text-zinc-950 dark:text-zinc-50">
          {page.titre}
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
          {page.intro}
        </p>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          <Riche texte={page.forum} styles={{ lien: "font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-400" }} />
        </p>
      </div>

      {une && (
        <div className="mt-10">
          <ALaUne href={`/blog/${une.slug}`} image={une.cover} alt={une.coverAlt} titre={une.title} texte={une.summary} action={page.bouton} repere={modifArticle(une.slug)} />
        </div>
      )}
      <LignePage className="mt-8" />

      <BlogBrowser posts={posts} une={une?.slug} />
    </main>
  );
}
