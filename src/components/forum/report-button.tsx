"use client";

import { useState } from "react";
import { Flag } from "lucide-react";

/** Bouton « Signaler » d'un message du forum (confirmation, puis un seul envoi) */
export function ReportButton({ postId }: { postId: number }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function report() {
    if (!window.confirm("Signaler ce message à la modération (propos inacceptables, spam, contenu illicite) ?")) return;
    setState("sending");
    try {
      const res = await fetch("/api/forum/signaler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <span role="status" className="text-xs text-zinc-500 dark:text-zinc-400">
        Merci, message signalé.
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={report}
      disabled={state === "sending"}
      className="inline-flex items-center gap-1 rounded text-xs text-zinc-500 transition hover:text-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:opacity-60 dark:text-zinc-400 dark:hover:text-red-400"
    >
      <Flag size={12} aria-hidden="true" />
      {state === "error" ? "Échec, réessayer" : "Signaler"}
      <span className="sr-only"> ce message (n° {postId})</span>
    </button>
  );
}
