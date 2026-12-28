// Connexion à /admin par lien envoyé par email (sans mot de passe, sans service externe en plus).
//
// Dès qu'une clé d'accès est enregistrée (src/lib/admin-cles.ts), le lien ne suffit plus : il faut aussi la clé ou un code de secours.
//
// 1. « M'envoyer un lien » → jeton aléatoire (256 bits) envoyé à contactEmail() via Resend.
//    L'adresse est fixée côté serveur : personne ne peut se faire envoyer le lien ailleurs.
//    Seule l'empreinte SHA-256 du jeton est stockée (table admin_tokens), valable 15 min, usage unique.
// 2. Le lien ouvre /admin/connexion, où un bouton (POST) consomme le jeton — un antivirus de messagerie
//    qui « visite » le lien ne peut donc pas le griller.
// 3. Session : cookie httpOnly signé HMAC-SHA256 avec le secret ADMIN_SESSION_SECRET, valable 7 jours.
//    Changer ce secret dans Cloudflare déconnecte immédiatement toutes les sessions.
//
// Configuration (secret Cloudflare, type Secret) : ADMIN_SESSION_SECRET, 32 caractères minimum.
// Sans secret valide, tout est refusé (fail-closed).
// Local uniquement (.dev.vars) : ADMIN_LINK_ORIGIN=http://localhost:8787 pour que le lien pointe en local.

import { cookies } from "next/headers";
import { Resend } from "resend";
import { db } from "@/lib/requests-db";
import { contactEmail, mailFrom } from "@/lib/mail";
import { BASE_URL } from "@/lib/site";

const SESSION_COOKIE = "__Host-lt-admin"; // __Host- : HTTPS obligatoire, pas de sous-domaine, chemin /
const SESSION_DAYS = 7;
const TOKEN_MINUTES = 15;
const COOLDOWN_SECONDS = 120; // un lien toutes les 2 min au plus (évite d'inonder la boîte mail)
const LIENS_PAR_JOUR = 10; // le quota d'e-mails du jour sert d'abord au formulaire de contact
const ETAPE_COOKIE = "__Host-lt-etape"; // lien reçu par e-mail validé, deuxième facteur attendu
const ETAPE_MINUTES = 10;
const RECENT_MINUTES = 15;
const APPAREIL_COOKIE = "__Host-lt-appareil"; // navigateur de Lucas : ses visites ne sont pas comptées, même session expirée
const APPAREIL_JOURS = 400; // le maximum accepté par les navigateurs, renouvelé à chaque passage
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/; // 32 octets en base64url

const encoder = new TextEncoder();

export function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(binary, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

export async function sha256(value: string): Promise<string> {
  return toBase64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))));
}

async function sessionKey(): Promise<CryptoKey | null> {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) {
    console.error("[admin] ADMIN_SESSION_SECRET absent ou trop court : accès refusé");
    return null;
  }
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

/** Signature d'un texte avec le secret de l'admin, ou null si le secret manque */
export async function signer(texte: string): Promise<string | null> {
  const key = await sessionKey();
  return key && toBase64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(texte))));
}

/** crypto.subtle.verify compare en temps constant */
export async function signatureValable(texte: string, signature: string): Promise<boolean> {
  const key = await sessionKey();
  const octets = fromBase64Url(signature);
  return Boolean(key && octets && (await crypto.subtle.verify("HMAC", key, octets, encoder.encode(texte))));
}

/** Fin de validité (en secondes) d'un cookie « expiration.signature », ou null s'il est absent, faux ou expiré */
async function lireCookie(nom: string, usage: string): Promise<number | null> {
  const [expires, signature, extra] = (await cookies()).get(nom)?.value.split(".") ?? [];
  if (extra !== undefined || !signature || !/^\d{1,12}$/.test(expires ?? "")) return null;
  if (Number(expires) * 1000 < Date.now()) return null;
  return (await signatureValable(`${usage}.${expires}`, signature)) ? Number(expires) : null;
}

async function poserCookie(nom: string, usage: string, secondes: number): Promise<boolean> {
  const expires = Math.floor(Date.now() / 1000) + secondes;
  const signature = await signer(`${usage}.${expires}`);
  if (!signature) return false;
  (await cookies()).set(nom, `${expires}.${signature}`, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: secondes });
  return true;
}

/** Vrai si la requête porte un cookie de session valide et non expiré */
export async function isAdmin(): Promise<boolean> {
  return (await lireCookie(SESSION_COOKIE, "admin")) !== null;
}

/** Reconnaît ce navigateur comme celui de Lucas. Ne donne aucun droit : sert seulement à ne pas compter ses visites. */
export async function marquerAppareil(): Promise<void> {
  (await cookies()).set(APPAREIL_COOKIE, "1", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: APPAREIL_JOURS * 86_400 });
}

/** Vrai si la visite vient de Lucas : connecté, ou déjà connecté un jour depuis ce navigateur */
export async function visiteDeLucas(): Promise<boolean> {
  return (await cookies()).get(APPAREIL_COOKIE)?.value === "1" || isAdmin();
}

/** Connexion faite il y a moins de 15 minutes : exigée pour changer les clés d'accès */
export async function connexionRecente(): Promise<boolean> {
  const expires = await lireCookie(SESSION_COOKIE, "admin");
  return expires !== null && expires - SESSION_DAYS * 86_400 > Date.now() / 1000 - RECENT_MINUTES * 60;
}

/** Le lien de l'e-mail vient d'être validé dans ce navigateur : il ne manque que le deuxième facteur */
export const ouvrirEtape = () => poserCookie(ETAPE_COOKIE, "etape", ETAPE_MINUTES * 60);
export const etapeValable = async () => (await lireCookie(ETAPE_COOKIE, "etape")) !== null;

export type LinkResult = "envoye" | "attente" | "plafond" | "erreur";

/** Crée un jeton à usage unique et l'envoie par email à l'adresse du propriétaire */
export async function sendLoginLink(): Promise<LinkResult> {
  if (!(await sessionKey())) return "erreur"; // inutile d'envoyer un lien qui ne pourra pas ouvrir de session

  const database = await db();
  const now = Date.now();

  // Ménage : jetons expirés depuis plus d'une journée
  await database
    .prepare(`DELETE FROM admin_tokens WHERE expires_at < ?1`)
    .bind(new Date(now - 24 * 3600_000).toISOString())
    .run();

  const recent = await database
    .prepare(`SELECT 1 FROM admin_tokens WHERE created_at > ?1 LIMIT 1`)
    .bind(new Date(now - COOLDOWN_SECONDS * 1000).toISOString())
    .first();
  if (recent) return "attente";
  const jour = await database
    .prepare(`SELECT COUNT(*) AS n FROM admin_tokens WHERE created_at > ?1`)
    .bind(new Date(now - 24 * 3600_000).toISOString())
    .first<{ n: number }>();
  if ((jour?.n ?? 0) >= LIENS_PAR_JOUR) return "plafond";

  const token = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256(token);
  await database
    .prepare(`INSERT INTO admin_tokens (token_hash, created_at, expires_at) VALUES (?1, ?2, ?3)`)
    .bind(tokenHash, new Date(now).toISOString(), new Date(now + TOKEN_MINUTES * 60_000).toISOString())
    .run();

  // Origine fixe (jamais l'en-tête Host, falsifiable) : le lien ne peut pointer que vers le vrai site
  const origin = process.env.ADMIN_LINK_ORIGIN?.trim() || BASE_URL;
  const link = `${origin}/admin/connexion?jeton=${token}`;

  // new Resend() lève une exception si la clé manque ; send() renvoie { error } pour les autres échecs
  const { error } = await Promise.resolve()
    .then(() => new Resend(process.env.RESEND_API_KEY).emails.send({
    from: mailFrom(),
    to: contactEmail(),
    subject: "[Portfolio] Lien de connexion à votre espace privé",
    text: [
      "Bonjour Lucas,",
      "",
      `Voici votre lien de connexion à votre espace privé (valable ${TOKEN_MINUTES} minutes, une seule fois) :`,
      link,
      "",
      "Si vous n'avez rien demandé, ignorez cet email : sans ce lien, personne ne peut se connecter.",
    ].join("\n"),
    html: `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.6;color:#18181b;max-width:480px">
<p>Bonjour Lucas,</p>
<p>Voici votre lien de connexion à votre espace privé, valable <strong>${TOKEN_MINUTES}&nbsp;minutes</strong> et utilisable une seule fois.</p>
<p style="margin:24px 0"><a href="${link}" style="display:inline-block;background:#047857;color:#fff;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:8px">Ouvrir mon espace privé</a></p>
<p style="font-size:13px;color:#71717a">Si vous n'avez rien demandé, ignorez cet email : sans ce lien, personne ne peut se connecter.</p>
</div>`,
    }))
    .catch((thrown: unknown) => ({ error: thrown }));

  if (error) {
    // Jeton inutilisable : on le retire pour ne pas bloquer un nouvel essai pendant 2 minutes
    console.error("[admin] Échec envoi du lien de connexion:", error);
    await database.prepare(`DELETE FROM admin_tokens WHERE token_hash = ?1`).bind(tokenHash).run();
    return "erreur";
  }
  return "envoye";
}

/** Consomme un jeton (usage unique, non expiré). Vrai si le jeton était valide. */
export async function consumeLoginToken(token: string): Promise<boolean> {
  if (!TOKEN_PATTERN.test(token)) return false;
  const database = await db();
  const now = new Date().toISOString();
  // Une seule requête conditionnelle : deux clics simultanés ne peuvent pas consommer le même jeton
  const { meta } = await database
    .prepare(
      `UPDATE admin_tokens SET used_at = ?1
       WHERE token_hash = ?2 AND used_at IS NULL AND expires_at > ?1`
    )
    .bind(now, await sha256(token))
    .run();
  return meta.changes === 1;
}

/** Ouvre une session de SESSION_DAYS jours (cookie signé) */
export async function startSession(): Promise<boolean> {
  if (!(await poserCookie(SESSION_COOKIE, "admin", SESSION_DAYS * 86_400))) return false;
  await marquerAppareil();
  (await cookies()).delete({ name: ETAPE_COOKIE, path: "/", secure: true });
  return true;
}

export async function endSession(): Promise<void> {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/", secure: true });
}
