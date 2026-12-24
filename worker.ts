// Point d'entrée du Worker Cloudflare : le site (OpenNext) et le salon multijoueur de la ville.
// `.open-next/worker.js` est produit par `npm run cf:build`.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore absent tant que le build Cloudflare n'a pas tourné
import site from "./.open-next/worker.js";
import { CHEMIN_SALON, entrerAuSalon } from "./src/salon/entree";
import type { EnvSalon } from "./src/salon/salon";

export { Salon } from "./src/salon/salon";

const worker = {
  async fetch(req: Request, env: EnvSalon, ctx: ExecutionContext): Promise<Response> {
    if (new URL(req.url).pathname === CHEMIN_SALON) return entrerAuSalon(req, env);
    return site.fetch(req, env, ctx);
  },
};

export default worker;
