// Tâches lancées par l'horloge de Cloudflare (`triggers` dans wrangler.jsonc). worker.ts les appelle à travers le site
// (/api/taches/<nom>), signées avec le secret de l'admin : une adresse connue de tous, mais que lui seul peut déclencher.
export const TACHES = ["surveillance", "resume"] as const;
export type Tache = (typeof TACHES)[number];

export async function signerTache(tache: string, secret: string | undefined): Promise<string | null> {
  const cle = secret?.trim();
  if (!cle || cle.length < 32) return null;
  const encoder = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", encoder.encode(cle), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const octets = new Uint8Array(await crypto.subtle.sign("HMAC", k, encoder.encode(`tache.${tache}`)));
  return Array.from(octets, (o) => o.toString(16).padStart(2, "0")).join("");
}

/** Comparaison en temps constant */
export async function tacheSignee(tache: string, signature: string | null, secret: string | undefined): Promise<boolean> {
  const attendue = await signerTache(tache, secret);
  if (!attendue || !signature || signature.length !== attendue.length) return false;
  let ecart = 0;
  for (let i = 0; i < attendue.length; i++) ecart |= attendue.charCodeAt(i) ^ signature.charCodeAt(i);
  return ecart === 0;
}
