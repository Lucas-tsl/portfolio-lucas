import { renderForumMarkdown } from "@/lib/forum/markdown";
import type { ForumPost as Post } from "@/lib/forum/db";
import { ReportButton } from "./report-button";

export const forumDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" });

/** Un message du forum : pseudo, date, contenu (Markdown restreint, déjà assaini), bouton Signaler */
export function ForumPost({ post, first = false }: { post: Post; first?: boolean }) {
  return (
    <article
      id={`message-${post.id}`}
      aria-labelledby={`message-${post.id}-auteur`}
      className={`scroll-mt-24 rounded-2xl border p-5 sm:p-6 ${
        first
          ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-900/10"
          : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
      }`}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p id={`message-${post.id}-auteur`} className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {post.pseudo}
          {first && <span className="ml-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">a ouvert la discussion</span>}
        </p>
        <a href={`#message-${post.id}`} className="text-xs text-zinc-500 hover:underline dark:text-zinc-400">
          <time dateTime={post.created_at}>{forumDate.format(new Date(post.created_at))}</time>
        </a>
      </header>
      {/* Contenu assaini par renderForumMarkdown (marked sans HTML + sanitize-html, liste blanche) */}
      <div className="markdown-body mt-3 text-[15px]" dangerouslySetInnerHTML={{ __html: renderForumMarkdown(post.body) }} />
      <footer className="mt-4 flex justify-end">
        <ReportButton postId={post.id} />
      </footer>
    </article>
  );
}
