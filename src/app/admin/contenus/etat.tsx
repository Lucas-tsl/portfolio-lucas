/** Message affiché tant que la clé GitHub manque, ou quand GitHub ne répond pas */
export function EtatPublication({ probleme }: { probleme: "cle" | "github" }) {
  return (
    <p role="status" className="mt-6 max-w-3xl rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
      {probleme === "cle"
        ? "Consultation seule : la clé GitHub (GITHUB_CONTENU_TOKEN) n'est pas encore configurée dans Cloudflare."
        : "GitHub ne répond pas ou refuse la clé GITHUB_CONTENU_TOKEN, peut-être expirée. Les contenus ne peuvent pas être modifiés pour le moment."}
    </p>
  );
}
