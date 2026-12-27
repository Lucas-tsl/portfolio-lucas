// Point d'entrée du Worker Cloudflare : le site (OpenNext), le salon multijoueur de la ville
// et les tâches programmées.
// `.open-next/worker.js` est produit par `npm run cf:build`.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore absent tant que le build Cloudflare n'a pas tourné
import site from "./.open-next/worker.js";
import { reverifier } from "./src/lib/cache-navigateur";
import { purgerTout } from "./src/lib/conservation";
import { signerTache, type Tache } from "./src/lib/taches";
import { CHEMIN_SALON, entrerAuSalon } from "./src/salon/entree";
import type { EnvSalon } from "./src/salon/salon";

export { Salon } from "./src/salon/salon";

// Mêmes textes que dans wrangler.jsonc
const NUIT = "17 3 * * *";
const LUNDI = "0 6 * * MON";

async function lancer(tache: Tache, env: EnvSalon & { ADMIN_SESSION_SECRET?: string }, ctx: ExecutionContext): Promise<void> {
  const signature = await signerTache(tache, env.ADMIN_SESSION_SECRET);
  if (!signature) return;
  const res: Response = await site.fetch(new Request(`https://lucas-troteseil.fr/api/taches/${tache}`, { method: "POST", headers: { "x-tache": signature } }), env, ctx);
  if (!res.ok) console.error(`tâche ${tache} : HTTP ${res.status}`);
}

const worker = {
  async fetch(req: Request, env: EnvSalon, ctx: ExecutionContext): Promise<Response> {
    if (new URL(req.url).pathname === CHEMIN_SALON) return entrerAuSalon(req, env);
    return reverifier(req, await site.fetch(req, env, ctx));
  },
  // Horaires : `triggers` dans wrangler.jsonc
  async scheduled({ cron }: ScheduledController, env: EnvSalon & { DB: D1Database; ADMIN_SESSION_SECRET?: string }, ctx: ExecutionContext): Promise<void> {
    if (cron === NUIT) return purgerTout(env.DB); // durées annoncées dans la politique de confidentialité
    await lancer(cron === LUNDI ? "resume" : "surveillance", env, ctx);
  },
};

export default worker;
