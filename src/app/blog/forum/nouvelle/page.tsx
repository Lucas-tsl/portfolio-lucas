import type { Metadata } from "next";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { ForumForm } from "@/components/forum/forum-form";
import { isForumCategory } from "@/lib/forum/config";

export const metadata: Metadata = {
  title: "Nouvelle discussion · Forum",
  description: "Lancer une discussion sur le forum du blog.",
  alternates: { canonical: "/blog/forum/nouvelle" },
  robots: { index: false, follow: true },
};

type Search = Promise<{ categorie?: string; article?: string }>;

export default async function NewThreadPage({ searchParams }: { searchParams: Search }) {
  const { categorie, article } = await searchParams;
  // Lien « Discuter de cet article » : l'article est rattaché à la discussion (adresse validée aussi côté serveur)
  const articleSlug = article && /^[a-z0-9-]{1,100}$/.test(article) ? article : undefined;

  return (
    <main className="mx-auto w-full container-site px-6 py-16">
      <Breadcrumb
        items={[
          { label: "Accueil", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: "Forum", href: "/blog/forum" },
          { label: "Nouvelle discussion" },
        ]}
      />
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">Nouvelle discussion</h1>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400">
          Décrivez votre question avec le plus de détails possible : version de WordPress ou de PrestaShop, extension concernée,
          message d&apos;erreur exact. Votre premier message est relu avant publication, en général sous 24 heures.
        </p>
        {articleSlug && (
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">La discussion sera reliée à l&apos;article que vous lisiez.</p>
        )}
        <div className="mt-8">
          <ForumForm mode="thread" article={articleSlug} defaultCategory={isForumCategory(categorie) ? categorie : undefined} />
        </div>
      </div>
    </main>
  );
}
