import path from "node:path";
import Link from "next/link";
import { BlogBrowser } from "@/components/sections/blog-browser";
import { readContentDirectory } from "@/lib/content";
import { BASE_URL } from "@/lib/site";

export const metadata = {
  title: "Blog",
  description:
    "Articles sur le développement web, WordPress, le SEO technique, l'IA appliquée et la gestion de projet.",
  openGraph: {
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
  }));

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
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300">
        Journal technique
      </p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
        Articles et retours d&apos;experience
      </h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
        Un espace pour publier des articles de fond: plugin WordPress, SEO, IA,
        productivité, et idées utiles pour l&apos;équipe ou les visiteurs du portfolio.
      </p>
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
        Une question ?{" "}
        <Link href="/blog/forum" className="font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-400">
          Posez-la sur le forum
        </Link>
        , un pseudo suffit.
      </p>

      <BlogBrowser posts={posts} />
    </main>
  );
}
