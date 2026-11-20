// Protection de /admin — 2e couche, après Cloudflare Access.
// Cloudflare Access ajoute à chaque requête autorisée un jeton signé (en-tête Cf-Access-Jwt-Assertion).
// On vérifie sa signature avec les clés publiques de l'équipe Access : sans jeton valide, accès refusé,
// même si la page était atteinte par un chemin qui ne passe pas par Access.
//
// Configuration (wrangler.jsonc → "vars", non secrètes) :
//   ACCESS_TEAM_DOMAIN  ex. "lucas-troteseil.cloudflareaccess.com"
//   ACCESS_AUD          « Application Audience (AUD) Tag » de l'application Access
// Optionnel (secret Cloudflare) : ADMIN_EMAILS = emails autorisés, séparés par des virgules.
// Sans configuration, tout est refusé (fail-closed).

import { createRemoteJWKSet, jwtVerify } from "jose";

const jwksByTeam = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

export async function getAccessUser(headers: Headers): Promise<string | null> {
  const team = process.env.ACCESS_TEAM_DOMAIN?.trim();
  const audience = process.env.ACCESS_AUD?.trim();
  if (!team || !audience) {
    console.error("[admin] ACCESS_TEAM_DOMAIN / ACCESS_AUD non configurés : accès refusé");
    return null;
  }

  const token = headers.get("cf-access-jwt-assertion");
  if (!token) return null;

  const issuer = `https://${team}`;
  let jwks = jwksByTeam.get(team);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    jwksByTeam.set(team, jwks);
  }

  try {
    const { payload } = await jwtVerify(token, jwks, { issuer, audience });
    const email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
    if (!email) return null;

    const allowed = (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    if (allowed.length > 0 && !allowed.includes(email)) return null;

    return email;
  } catch (error) {
    console.warn("[admin] Jeton Access invalide :", error instanceof Error ? error.message : error);
    return null;
  }
}
