// Vérifications côté serveur partagées par le formulaire de contact et le forum.

import type { NextRequest } from "next/server";

/** Adresse IP du visiteur (en-tête Cloudflare), « unknown » si absente (développement local) */
export function clientIp(req: NextRequest): string {
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/** Vérifie le jeton Turnstile auprès de Cloudflare (fail-closed : tout problème = refus) */
export async function verifyTurnstile(token: string | undefined, ip: string, tag: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error(`[${tag}] TURNSTILE_SECRET_KEY absente des Variables and Secrets du Worker`);
    return false;
  }
  if (!token) return false;
  const form = new URLSearchParams({ secret, response: token });
  if (ip !== "unknown") form.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) console.warn(`[${tag}] Turnstile refusé:`, data["error-codes"]);
    return data.success === true;
  } catch (error) {
    console.error(`[${tag}] Turnstile injoignable:`, error);
    return false;
  }
}
