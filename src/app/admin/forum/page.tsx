import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { BASE_BANNED_WORDS } from "@/lib/forum/config";
import { extraBannedWords, moderationQueue, purgeForumIps, type ModerationItem } from "@/lib/forum/db";
import { renderForumMarkdown } from "@/lib/forum/markdown";
import { logout } from "../actions";
import { AdminNav } from "../admin-nav";
import { moderatePost, saveBannedWords } from "./actions";

// Modération du forum : page privée, rendue à chaque requête, jamais indexée
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Forum · modération",
  robots: { index: false, follow: false },
};

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

const STATUS_LABEL: Record<string, string> = { pending: "En attente", published: "Publié", hidden: "Masqué" };

function ActionButton({ id, action, label, tone }: { id: number; action: string; label: string; tone: string }) {
  return (
    <form action={moderatePost}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" value={action} />
      <button
        type="submit"
        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 ${tone}`}
      >
        {label}
      </button>
    </form>
  );
}

function Item({ item }: { item: ModerationItem }) {
  return (
    <li className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{item.pseudo}</span>
        <span>{dateFormat.format(new Date(item.created_at))}</span>
        <span className="rounded bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
          {STATUS_LABEL[item.status] ?? item.status}
        </span>
        {item.reports > 0 && (
          <span className="rounded bg-red-100 px-2 py-0.5 font-semibold text-red-800 dark:bg-red-950/50 dark:text-red-200">
            {item.reports} signalement{item.reports > 1 ? "s" : ""}
          </span>
        )}
        {item.author_banned === 1 && <span className="font-semibold text-red-700 dark:text-red-400">Auteur banni</span>}
      </div>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        {item.is_first === 1 ? "Nouvelle discussion : " : "Réponse dans : "}
        {item.status === "published" ? (
          <Link href={`/blog/forum/${item.thread_id}-${item.thread_slug}#message-${item.id}`} className="font-medium underline underline-offset-4">
            {item.thread_title}
          </Link>
        ) : (
          <span className="font-medium text-zinc-900 dark:text-zinc-100">{item.thread_title}</span>
        )}
      </p>
      {item.reason && <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">Motif : {item.reason}</p>}
      {/* Contenu assaini (même rendu que sur le forum) */}
      <div className="markdown-body mt-3 rounded-lg bg-zinc-50 p-4 text-sm dark:bg-zinc-950" dangerouslySetInnerHTML={{ __html: renderForumMarkdown(item.body) }} />
      <div className="mt-4 flex flex-wrap gap-2">
        {item.status !== "published" && (
          <ActionButton id={item.id} action="approuver" label="Approuver" tone="bg-emerald-700 text-white hover:bg-emerald-800" />
        )}
        {item.status === "published" && item.reports > 0 && (
          <ActionButton id={item.id} action="approuver" label="Garder (ignorer les signalements)" tone="bg-emerald-700 text-white hover:bg-emerald-800" />
        )}
        {item.status !== "hidden" && (
          <ActionButton id={item.id} action="masquer" label="Masquer" tone="bg-zinc-200 text-zinc-900 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700" />
        )}
        <ActionButton
          id={item.id}
          action="supprimer"
          label={item.is_first === 1 ? "Supprimer la discussion" : "Supprimer"}
          tone="bg-white text-red-700 ring-1 ring-red-300 hover:bg-red-50 dark:bg-transparent dark:text-red-400 dark:ring-red-900 dark:hover:bg-red-950/40"
        />
        {item.author_banned !== 1 && (
          <ActionButton id={item.id} action="bannir" label="Bannir l'auteur" tone="bg-red-700 text-white hover:bg-red-800" />
        )}
      </div>
    </li>
  );
}

export default async function ForumAdminPage() {
  if (!(await isAdmin())) redirect("/admin");

  let queue: Awaited<ReturnType<typeof moderationQueue>> | null = null;
  let words: string[] = [];
  try {
    await purgeForumIps(); // conservation des adresses IP limitée à un an
    [queue, words] = await Promise.all([moderationQueue(), extraBannedWords()]);
  } catch (error) {
    console.error("[forum] admin", error);
  }

  return (
    <main id="main" className="mx-auto w-full max-w-4xl px-6 py-12">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Espace privé</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Forum</h1>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/blog/forum" className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400">
            Voir le forum →
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="text-sm font-medium text-zinc-500 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Se déconnecter
            </button>
          </form>
        </div>
      </header>
      <AdminNav current="/admin/forum" />

      {!queue ? (
        <p role="alert" className="mt-8 text-sm text-red-700 dark:text-red-400">
          Lecture de la base impossible : voir les journaux du Worker.
        </p>
      ) : (
        <>
          <section aria-labelledby="attente" className="mt-8">
            <h2 id="attente" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              En attente de relecture ({queue.pending.length})
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Approuver un message rend son auteur « reconnu » : ses messages suivants sans lien extérieur seront publiés directement.
            </p>
            {queue.pending.length === 0 ? (
              <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">Rien à relire.</p>
            ) : (
              <ul className="mt-4 grid gap-4">
                {queue.pending.map((item) => (
                  <Item key={item.id} item={item} />
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="signales" className="mt-12">
            <h2 id="signales" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Messages signalés ({queue.reported.length})
            </h2>
            {queue.reported.length === 0 ? (
              <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">Aucun signalement.</p>
            ) : (
              <ul className="mt-4 grid gap-4">
                {queue.reported.map((item) => (
                  <Item key={item.id} item={item} />
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <section aria-labelledby="mots" className="mt-12">
        <h2 id="mots" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Mots interdits
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Un mot ou une expression par ligne. Comparaison sur le mot entier, sans tenir compte des majuscules, accents, chiffres
          remplaçant des lettres (v1agra) ni lettres séparées (v.i.a.g.r.a). Un message qui en contient un est refusé.
        </p>
        <form action={saveBannedWords} className="mt-4 grid gap-3">
          <label htmlFor="mots-interdits" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Mots ajoutés
          </label>
          <textarea
            id="mots-interdits"
            name="words"
            rows={8}
            defaultValue={words.join("\n")}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-3 font-mono text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <div>
            <button type="submit" className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300">
              Enregistrer la liste
            </button>
          </div>
        </form>
        <details className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          <summary className="cursor-pointer font-medium">Liste de base, toujours active ({BASE_BANNED_WORDS.length} mots)</summary>
          <p className="mt-2 font-mono text-xs leading-6">{BASE_BANNED_WORDS.join(", ")}</p>
        </details>
      </section>
    </main>
  );
}
