import { MemoireAdmin } from "@/components/admin/memoire-admin";
import { requestLoginLink } from "./actions";

const LINK_MESSAGES: Record<string, { text: string; tone: "ok" | "info" | "error" }> = {
  envoye: { text: "Lien envoyé. Ouvrez l'email dans votre boîte Proton (valable 15 minutes).", tone: "ok" },
  attente: { text: "Un lien vient déjà de partir. Vérifiez votre boîte, ou réessayez dans 2 minutes.", tone: "info" },
  erreur: { text: "L'envoi a échoué. Réessayez dans un instant ; si ça persiste, regardez les logs du Worker.", tone: "error" },
  expire: { text: "Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.", tone: "error" },
};

const TONE_STYLE = {
  ok: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
  info: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  error: "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200",
};

export function LoginView({ status }: { status?: string }) {
  const message = status ? LINK_MESSAGES[status] : undefined;
  return (
    <main id="main" data-admin className="mx-auto w-full max-w-md px-6 py-20">
      <MemoireAdmin connecte={false} />
      <h1 className="titre text-3xl text-zinc-900 dark:text-zinc-100">Espace privé</h1>
      <p className="mt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        Un lien de connexion est envoyé à l&apos;adresse du propriétaire du site. Il fonctionne une seule fois.
      </p>
      {message && (
        <p role="status" className={`mt-6 rounded-lg border px-4 py-3 text-sm ${TONE_STYLE[message.tone]}`}>
          {message.text}
        </p>
      )}
      <form action={requestLoginLink} className="mt-6">
        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          M&apos;envoyer un lien de connexion
        </button>
      </form>
    </main>
  );
}
