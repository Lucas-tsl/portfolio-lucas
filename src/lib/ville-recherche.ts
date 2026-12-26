// Recherche par le sens dans la ville 3D : « un truc doux pour l'hiver » trouve les bons produits sans le mot exact.
// - Chaque produit a ses vecteurs, calculés d'avance (tools/ville/envies.py) avec le même modèle que celui de Workers AI.
// - Seule la phrase du visiteur est transformée en vecteur ici : environ 0,02 neurone, sur les 10 000 gratuits par jour.
// - Rien n'est conservé. Si l'IA manque, le jeu cherche avec les mots.
import index from "../../public/ville/recherche/index.json";
import { cle, propos } from "../../public/ville/js/recherche-savoir.js";
import { SAVOIRS, type Langue } from "./ville-langue";
import { BOUTIQUES, fichesDe, plafondDuMoment, propre, reserver, visiteurDe, type Boutique, type Env, type Fiche } from "./ville-vendeur";

/** À changer en même temps que tools/ville/envies.py : deux modèles différents ne se comprennent pas. */
export const MODELE_SENS = "@cf/baai/bge-m3";
/** Neurones par million de jetons (developers.cloudflare.com/workers-ai/platform/pricing, décembre 2026) */
const ENTREE_SENS = 1075;
const DELAI_MS = 3000;
export const VECTEURS = "/ville/recherche/vecteurs.bin";

type Ref = { boutique: Boutique; ref: string };
export type Trouvaille =
  | { mode: "sens"; produits: Ref[]; note?: string }
  | { mode: "stop"; texte: string }
  | { mode: "mots"; raison: "debit" | "quota" | "indisponible" };

type Index = { dim: number; biais: number[]; fiches: Record<string, { fiche: number; envies: number[]; type: number[] }> };
const I = index as unknown as Index;

const parBoutique: Partial<Record<Langue, Record<Boutique, Fiche[]>>> = {};
export const toutesLesFiches = (langue: Langue = "fr") => (parBoutique[langue] ??= Object.fromEntries(BOUTIQUES.map((b) => [b, fichesDe(b, langue)])) as Record<Boutique, Fiche[]>);

export function lireRecherche(body: unknown): string | null {
  const texte = propre((body as { message?: unknown } | null)?.message, 200);
  return texte.length < 2 ? null : texte;
}

/** Les vecteurs et leur longueur. */
export type Vecteurs = { V: Int8Array; L: Float64Array };
export function preparer(b: ArrayBuffer): Vecteurs {
  const { dim, biais } = I;
  if (b.byteLength !== biais.length * dim) throw new Error("vecteurs et index différents : relancer tools/ville/envies.py");
  const V = new Int8Array(b);
  return { V, L: Float64Array.from(biais, (_, i) => Math.hypot(...V.subarray(i * dim, (i + 1) * dim))) };
}

/** Proximité entre la phrase et chaque produit : sa phrase la plus proche, un peu de sa description, moins ce qui le rapproche de tout le monde. */
export function proximites(phrase: ArrayLike<number>, { V, L }: Vecteurs): Map<string, number> {
  const { dim, biais, fiches } = I, n = biais.length, S = new Float64Array(n);
  let longueur = 0;
  for (let d = 0; d < dim; d++) longueur += phrase[d] ** 2;
  longueur = Math.sqrt(longueur) || 1;
  for (let i = 0; i < n; i++) {
    let produit = 0;
    for (let d = 0, k = i * dim; d < dim; d++, k++) produit += phrase[d] * V[k];
    S[i] = produit / (longueur * L[i]) - biais[i];
  }
  const R = new Map<string, number>();
  for (const [c, f] of Object.entries(fiches)) {
    // une phrase propre au produit l'emporte de peu sur une phrase commune à son type
    const envie = Math.max(...f.envies.map((i) => S[i]), ...f.type.map((i) => S[i] - 0.02));
    R.set(c, 0.85 * envie + 0.15 * S[f.fiche]);
  }
  return R;
}

export function resultat(message: string, sens: Map<string, number>, fermees: string[], langue: Langue = "fr"): Ref[] {
  return (SAVOIRS[langue].recherche.classer({ parBoutique: toutesLesFiches(langue), message, fermees, sens } as never) as unknown as (Fiche & { boutique: Boutique })[]).map((f) => ({ boutique: f.boutique, ref: f.ref }));
}
export { cle, propos };

let vecteurs: Promise<Vecteurs> | null = null;
const lireVecteurs = (lire: () => Promise<ArrayBuffer>) => (vecteurs ??= lire().then(preparer).catch((e) => { vecteurs = null; throw e; }));

export async function rechercher(message: string, env: Env, ip: string, lire: () => Promise<ArrayBuffer>, langue: Langue = "fr"): Promise<Trouvaille> {
  // le modèle de sens lit plusieurs langues : une phrase anglaise se compare aux mêmes vecteurs, écrits en français
  const { propos, regles } = SAVOIRS[langue].recherche;
  // les garde-fous du jeu sont repassés ici : on ne fait pas confiance au navigateur
  const r = regles(toutesLesFiches(langue) as never, message) as { stop?: string; note?: string; fermees: string[] };
  if (r.stop) return { mode: "stop", texte: r.stop };
  const plus = r.note ? { note: r.note } : {};
  const envie = propos(message);
  if (envie.length < 2) return { mode: "sens", produits: resultat(message, new Map(), r.fermees, langue), ...plus };   // un budget seul : rien à comprendre
  if (!env.AI || !env.DB) return { mode: "mots", raison: "indisponible" };
  if (env.VILLE_IA_DEBIT && !(await env.VILLE_IA_DEBIT.limit({ key: `recherche:${visiteurDe(ip)}` })).success) return { mode: "mots", raison: "debit" };
  if (!(await reserver(env.DB, ((envie.length / 2 + 2) * ENTREE_SENS) / 1e6, plafondDuMoment(Number(env.VILLE_IA_PLAFOND) || 0), 0))) return { mode: "mots", raison: "quota" };
  let minuterie: ReturnType<typeof setTimeout> | undefined;
  try {
    const [sortie, V] = await Promise.race([
      Promise.all([env.AI.run(MODELE_SENS, { text: [envie] }), lireVecteurs(lire)]),
      new Promise<never>((_, non) => { minuterie = setTimeout(() => non(new Error("délai dépassé")), DELAI_MS); }),
    ]);
    const phrase = (sortie as { data?: number[][] })?.data?.[0];
    if (phrase?.length !== I.dim) throw new Error("vecteur inattendu");
    return { mode: "sens", produits: resultat(message, proximites(phrase, V), r.fermees, langue), ...plus };
  } catch (error) {
    const m = error instanceof Error ? error.message : "";
    console.error("ville-recherche:", m.slice(0, 160));   // jamais la phrase du visiteur
    return { mode: "mots", raison: /neurons|daily free allocation|4006/i.test(m) ? "quota" : "indisponible" };
  } finally {
    clearTimeout(minuterie);
  }
}
