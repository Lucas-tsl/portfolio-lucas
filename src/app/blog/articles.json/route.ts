import path from "node:path";
import { NextResponse } from "next/server";
import { readContentDirectory } from "@/lib/content";

// Liste des articles pour /admin/contenus. Générée au build : le runtime Cloudflare Workers n'a pas accès à content/blog via fs.
export const dynamic = "force-static";

export function GET() {
  const articles = readContentDirectory(path.join(process.cwd(), "content/blog"))
    .map(({ slug, frontmatter: f }) => ({ slug, titre: f.title || slug, categorie: f.category ?? "", publie: f.publishedAt ?? "" }))
    .sort((a, b) => b.publie.localeCompare(a.publie));
  return NextResponse.json(articles, { headers: { "X-Robots-Tag": "noindex" } });
}
