"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { TurnstileWidget } from "@/components/shared/turnstile-widget";
import { TURNSTILE_SITE_KEY } from "@/lib/turnstile";
import { FORUM_CATEGORIES, LIMITS } from "@/lib/forum/config";

const field =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-800";
const label = "text-sm font-medium text-zinc-700 dark:text-zinc-300";
const PSEUDO_KEY = "forum-pseudo";

type Props =
  | { mode: "thread"; article?: string; defaultCategory?: string }
  | { mode: "reply"; threadId: number };

type State = { kind: "idle" } | { kind: "sending" } | { kind: "pending" } | { kind: "error"; message: string };

/** Formulaire du forum : nouvelle discussion ou réponse (pseudo, sans compte, Turnstile) */
export function ForumForm(props: Props) {
  const router = useRouter();
  const startedAt = useRef(Date.now());
  const [state, setState] = useState<State>({ kind: "idle" });
  const [resetSignal, setResetSignal] = useState(0);
  const [pseudo, setPseudo] = useState("");

  // Pseudo retenu dans ce navigateur uniquement (confort, rien n'est envoyé tant que le message ne l'est pas)
  useEffect(() => {
    setPseudo(localStorage.getItem(PSEUDO_KEY) ?? "");
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const turnstileToken = String(data.get("cf-turnstile-response") ?? "");
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setState({ kind: "error", message: "La vérification anti-robot n'est pas terminée : patientez une seconde puis réessayez." });
      return;
    }
    setState({ kind: "sending" });
    const payload = {
      kind: props.mode,
      ...(props.mode === "thread"
        ? { category: data.get("category"), title: data.get("title"), ...(props.article ? { article: props.article } : {}) }
        : { threadId: props.threadId }),
      pseudo: data.get("pseudo"),
      body: data.get("body"),
      charter: data.get("charter") === "on",
      website: data.get("website") || undefined,
      elapsedMs: Date.now() - startedAt.current,
      turnstileToken: turnstileToken || undefined,
    };
    try {
      const res = await fetch("/api/forum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { success: boolean; status?: string; url?: string | null; error?: string };
      setResetSignal((n) => n + 1); // un jeton Turnstile ne sert qu'une fois
      if (!json.success) {
        setState({ kind: "error", message: json.error ?? "Le message n'a pas pu être envoyé." });
        return;
      }
      localStorage.setItem(PSEUDO_KEY, String(payload.pseudo ?? ""));
      if (json.status === "published" && json.url) {
        form.reset();
        setState({ kind: "idle" });
        if (props.mode === "thread") router.push(json.url);
        else router.refresh();
        return;
      }
      form.reset();
      setState({ kind: "pending" });
    } catch {
      setResetSignal((n) => n + 1);
      setState({ kind: "error", message: "Connexion impossible. Vérifiez votre réseau et réessayez." });
    }
  }

  if (state.kind === "pending") {
    return (
      <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-sm leading-6 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-100">
        <p className="font-semibold">Merci, votre message est bien reçu.</p>
        <p className="mt-1">
          Il sera publié après relecture : c&apos;est le cas du premier message de chaque participant et des messages qui
          contiennent un lien vers un site extérieur. Vos messages suivants seront publiés directement.
        </p>
        <button
          type="button"
          onClick={() => {
            startedAt.current = Date.now();
            setState({ kind: "idle" });
          }}
          className="mt-3 font-semibold underline underline-offset-4"
        >
          Écrire un autre message
        </button>
      </div>
    );
  }

  const sending = state.kind === "sending";
  const ids = props.mode === "thread" ? "nouveau" : "reponse";

  return (
    <form onSubmit={onSubmit} className="relative grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label htmlFor={`${ids}-pseudo`} className={label}>
            Pseudo
          </label>
          <input
            id={`${ids}-pseudo`}
            name="pseudo"
            required
            minLength={LIMITS.pseudoMin}
            maxLength={LIMITS.pseudoMax}
            autoComplete="nickname"
            value={pseudo}
            onChange={(e) => setPseudo(e.target.value)}
            className={field}
            aria-describedby={`${ids}-pseudo-aide`}
          />
          <p id={`${ids}-pseudo-aide`} className="text-xs text-zinc-500 dark:text-zinc-400">
            Affiché publiquement. Pas besoin de votre vrai nom.
          </p>
        </div>
        {props.mode === "thread" && (
          <div className="grid content-start gap-1.5">
            <label htmlFor="nouveau-categorie" className={label}>
              Catégorie
            </label>
            <select id="nouveau-categorie" name="category" required defaultValue={props.defaultCategory ?? ""} className={field}>
              <option value="" disabled>
                Choisir une catégorie
              </option>
              {FORUM_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {props.mode === "thread" && (
        <div className="grid gap-1.5">
          <label htmlFor="nouveau-titre" className={label}>
            Titre de la discussion
          </label>
          <input
            id="nouveau-titre"
            name="title"
            required
            minLength={LIMITS.titleMin}
            maxLength={LIMITS.titleMax}
            className={field}
            placeholder="Ex. : Le cache PrestaShop ne se vide pas après une mise à jour de prix"
          />
        </div>
      )}

      <div className="grid gap-1.5">
        <label htmlFor={`${ids}-message`} className={label}>
          {props.mode === "thread" ? "Votre question ou votre sujet" : "Votre réponse"}
        </label>
        <textarea
          id={`${ids}-message`}
          name="body"
          required
          minLength={LIMITS.bodyMin}
          maxLength={LIMITS.bodyMax}
          rows={props.mode === "thread" ? 8 : 5}
          className={field}
          aria-describedby={`${ids}-message-aide`}
        />
        <p id={`${ids}-message-aide`} className="text-xs leading-5 text-zinc-500 dark:text-zinc-400">
          Mise en forme : <code>**gras**</code>, <code>*italique*</code>, <code>`code`</code>, listes avec <code>-</code>,
          citations avec <code>&gt;</code>. Le HTML n&apos;est pas interprété. Un lien vers un site extérieur fait passer le
          message en relecture.
        </p>
      </div>

      {/* Pot de miel : invisible pour un humain, rempli par les robots */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor={`${ids}-website`}>Site web</label>
        <input id={`${ids}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex items-start gap-3 text-sm text-zinc-700 dark:text-zinc-300">
        <input
          id={`${ids}-charte`}
          name="charter"
          type="checkbox"
          required
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-zinc-300 accent-emerald-700"
        />
        <label htmlFor={`${ids}-charte`}>
          J&apos;accepte la{" "}
          <Link href="/blog/forum/charte" className="font-medium underline underline-offset-4">
            charte du forum
          </Link>{" "}
          (respect, pas de publicité, contenus illicites retirés).
        </label>
      </div>

      {TURNSTILE_SITE_KEY && <TurnstileWidget siteKey={TURNSTILE_SITE_KEY} resetSignal={resetSignal} />}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {sending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          {props.mode === "thread" ? "Publier la discussion" : "Publier la réponse"}
        </button>
        <p role="alert" aria-live="assertive" className="text-sm text-red-700 dark:text-red-400">
          {state.kind === "error" ? state.message : ""}
        </p>
      </div>
    </form>
  );
}
