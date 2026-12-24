// Porte d'entrée du salon : /ville/salon, appelée par worker.ts avant le site.
import { lireCode } from "./regles";
import type { EnvSalon } from "./salon";

export const CHEMIN_SALON = "/ville/salon";
const SALONS = 4; // salons publics, remplis l'un après l'autre : 96 visiteurs en même temps

// Limite souple par adresse, gardée seulement en mémoire : 30 connexions par minute
const essais = new Map<string, { n: number; fin: number }>();
function trop(ip: string, t = Date.now()): boolean {
  if (essais.size > 5000) essais.clear();
  const e = essais.get(ip);
  if (!e || t > e.fin) { essais.set(ip, { n: 1, fin: t + 60_000 }); return false; }
  return ++e.n > 30;
}

const non = (status: number, texte: string) => new Response(texte, { status, headers: { "Cache-Control": "no-store" } });

export async function entrerAuSalon(req: Request, env: EnvSalon): Promise<Response> {
  if (env.VILLE_SALON === "ferme" || !env.SALON) return non(503, "salon fermé");
  if (req.headers.get("Upgrade")?.toLowerCase() !== "websocket") return non(426, "WebSocket attendu");
  const url = new URL(req.url);
  // Un autre site ne peut pas brancher ses visiteurs sur ce salon
  let origine = "";
  try { origine = new URL(req.headers.get("Origin") ?? "").host; } catch { /* absente */ }
  if (origine !== url.host) return non(403, "origine refusée");
  if (trop(req.headers.get("CF-Connecting-IP") ?? "local")) return non(429, "trop de connexions");

  const code = url.searchParams.get("code");
  if (code !== null && !lireCode(code)) return non(400, "code de salon invalide");
  const noms = code ? [`prive-${code}`] : Array.from({ length: SALONS }, (_, i) => `place-${i + 1}`);
  try {
    let rep = non(503, "aucun salon");
    for (const nom of noms) {
      rep = await env.SALON.get(env.SALON.idFromName(nom), { locationHint: "weur" }).fetch(req);
      if (rep.status !== 409) break; // 409 : salon plein, on essaie le suivant
    }
    return rep;
  } catch (e) {
    // Quota gratuit du jour atteint ou panne : le jeu continue sans le multijoueur
    console.warn("salon indisponible", e instanceof Error ? e.message : e);
    return non(503, "salon indisponible");
  }
}
