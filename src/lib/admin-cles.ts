// Deuxième facteur de /admin : clés d'accès (Touch ID, empreinte du téléphone, Windows Hello) et codes de secours.
//
// - Une clé d'accès vit dans l'appareil et exige l'empreinte, le visage ou le code de l'appareil : elle suffit pour entrer.
// - Sans l'appareil : lien reçu par e-mail, puis un code de secours. Chaque code ne sert qu'une fois.
// - Tout perdu : vider la table admin_cles dans la console de la base D1 « portfolio-contact » de Cloudflare.
//   Le lien par e-mail suffit alors de nouveau.
//
// La base ne contient que des clés publiques et des empreintes : la lire ne permet pas d'entrer.

import { cookies } from "next/headers";
import { Resend } from "resend";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { fromBase64Url, sha256, signatureValable, signer, toBase64Url } from "@/lib/admin-auth";
import { contactEmail, mailFrom } from "@/lib/mail";
import { db } from "@/lib/requests-db";
import { BASE_URL } from "@/lib/site";

const DEFI_COOKIE = "__Host-lt-defi";
const DEFI_SECONDES = 300;
const CLES_MAX = 10;
const CODES = 8;
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"; // sans i, l, o, 0, 1 : faciles à confondre

export type Cle = { id: string; nom: string; cree_le: string; vu_le: string | null };
type Usage = "connexion" | "ajout";

// Adresse fixe, comme pour le lien de connexion : jamais l'en-tête Host. Avec et sans « www », le domaine de la clé est le même.
const origine = () => new URL(process.env.ADMIN_LINK_ORIGIN?.trim() || BASE_URL);
const origines = () => [origine().origin, `${origine().protocol}//www.${origine().host}`];

export async function nombreDeCles(): Promise<number> {
  return (await (await db()).prepare(`SELECT COUNT(*) AS n FROM admin_cles`).first<{ n: number }>())?.n ?? 0;
}

export async function listerCles(): Promise<Cle[]> {
  return (await (await db()).prepare(`SELECT id, nom, cree_le, vu_le FROM admin_cles ORDER BY cree_le`).all<Cle>()).results;
}

/* ---------- Défi : gardé dans un cookie signé, consommé une seule fois ---------- */

async function poserDefi(usage: Usage, defi: string): Promise<void> {
  const expire = Math.floor(Date.now() / 1000) + DEFI_SECONDES;
  const signature = await signer(`defi.${usage}.${defi}.${expire}`);
  if (!signature) throw new Error("ADMIN_SESSION_SECRET absent");
  (await cookies()).set(DEFI_COOKIE, `${expire}.${defi}.${signature}`, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: DEFI_SECONDES });
}

async function lireDefi(usage: Usage): Promise<string | null> {
  const [expire, defi, signature] = (await cookies()).get(DEFI_COOKIE)?.value.split(".") ?? [];
  if (!expire || !defi || !signature || !(Number(expire) * 1000 > Date.now())) return null;
  return (await signatureValable(`defi.${usage}.${defi}.${expire}`, signature)) ? defi : null;
}

/** Vrai la première fois seulement. Appelé après une réponse valable : un inconnu ne peut pas remplir la table. */
async function consommerDefi(defi: string): Promise<boolean> {
  const base = await db();
  await base.prepare(`DELETE FROM admin_defis WHERE utilise_le < ?1`).bind(new Date(Date.now() - 24 * 3600_000).toISOString()).run();
  const { meta } = await base.prepare(`INSERT OR IGNORE INTO admin_defis (defi, utilise_le) VALUES (?1, ?2)`).bind(defi, new Date().toISOString()).run();
  return meta.changes === 1;
}

/* ---------- Connexion ---------- */

export async function preparerConnexion(): Promise<PublicKeyCredentialRequestOptionsJSON> {
  // Aucune liste de clés : un inconnu n'apprend rien sur les appareils de Lucas
  const options = await generateAuthenticationOptions({ rpID: origine().hostname, userVerification: "required" });
  await poserDefi("connexion", options.challenge);
  return options;
}

export async function verifierConnexion(reponse: AuthenticationResponseJSON): Promise<boolean> {
  const defi = await lireDefi("connexion");
  if (!defi || typeof reponse?.id !== "string") return false;
  const base = await db();
  const cle = await base.prepare(`SELECT cle_publique, compteur FROM admin_cles WHERE id = ?1`).bind(reponse.id).first<{ cle_publique: string; compteur: number }>();
  const publicKey = cle && fromBase64Url(cle.cle_publique);
  if (!publicKey) return false;
  try {
    const { verified, authenticationInfo } = await verifyAuthenticationResponse({
      response: reponse,
      expectedChallenge: defi,
      expectedOrigin: origines(),
      expectedRPID: origine().hostname,
      requireUserVerification: true,
      credential: { id: reponse.id, publicKey, counter: cle.compteur },
    });
    if (!verified || !(await consommerDefi(defi))) return false;
    await base.prepare(`UPDATE admin_cles SET compteur = ?1, vu_le = ?2 WHERE id = ?3`).bind(authenticationInfo.newCounter, new Date().toISOString(), reponse.id).run();
    return true;
  } catch (error) {
    console.warn("[admin] clé d'accès refusée :", error instanceof Error ? error.message : error);
    return false;
  }
}

/* ---------- Gestion des clés (session vérifiée par les actions) ---------- */

export async function preparerAjout(): Promise<PublicKeyCredentialCreationOptionsJSON> {
  const options = await generateRegistrationOptions({
    rpName: "Portfolio Lucas Troteseil",
    rpID: origine().hostname,
    userName: "Espace privé",
    userID: new TextEncoder().encode("lucas-admin"),
    attestationType: "none",
    excludeCredentials: (await listerCles()).map(({ id }) => ({ id })),
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
    // La clé reste sur l'appareil utilisé (Touch ID sur le Mac). Sans ça, le navigateur peut l'enregistrer ailleurs.
    preferredAuthenticatorType: "localDevice",
  });
  await poserDefi("ajout", options.challenge);
  return options;
}

/** Enregistre la clé. Pour la première, renvoie aussi les codes de secours, affichés une seule fois. */
export async function ajouterCle(reponse: RegistrationResponseJSON, nom: string): Promise<{ codes: string[] } | null> {
  const defi = await lireDefi("ajout");
  if (!defi) return null;
  const avant = await nombreDeCles();
  if (avant >= CLES_MAX) return null;
  try {
    const { verified, registrationInfo } = await verifyRegistrationResponse({
      response: reponse,
      expectedChallenge: defi,
      expectedOrigin: origines(),
      expectedRPID: origine().hostname,
      requireUserVerification: true,
    });
    if (!verified || !registrationInfo || !(await consommerDefi(defi))) return null;
    const { id, publicKey, counter } = registrationInfo.credential;
    await (await db())
      .prepare(`INSERT INTO admin_cles (id, cle_publique, compteur, nom, cree_le) VALUES (?1, ?2, ?3, ?4, ?5)`)
      .bind(id, toBase64Url(publicKey), counter, nom, new Date().toISOString())
      .run();
  } catch (error) {
    console.warn("[admin] enregistrement de la clé refusé :", error instanceof Error ? error.message : error);
    return null;
  }
  const codes = avant === 0 ? await creerCodes() : [];
  await prevenir(`Une clé d'accès vient d'être ajoutée à votre espace privé : « ${nom} ».`);
  return { codes };
}

/** Sans aucune clé, le lien par e-mail suffit de nouveau : les codes de secours n'ont plus d'usage. */
export async function supprimerCle(id: string): Promise<void> {
  const base = await db();
  const { meta } = await base.prepare(`DELETE FROM admin_cles WHERE id = ?1`).bind(id).run();
  if (!meta.changes) return;
  const reste = await nombreDeCles();
  if (!reste) await base.prepare(`DELETE FROM admin_codes`).run();
  await prevenir(`Une clé d'accès vient d'être retirée de votre espace privé.${reste ? "" : " Il n'en reste aucune : la double vérification est désactivée."}`);
}

/* ---------- Codes de secours ---------- */

function tirerCode(): string {
  // Octets au-delà d'un multiple de l'alphabet écartés : chaque lettre a la même chance
  let code = "";
  while (code.length < 16) {
    for (const o of crypto.getRandomValues(new Uint8Array(32))) {
      if (o < 256 - (256 % ALPHABET.length) && code.length < 16) code += ALPHABET[o % ALPHABET.length];
    }
  }
  return code.match(/.{4}/g)!.join("-");
}

const empreinte = (code: string) => sha256(code.toLowerCase().replace(/[^a-z0-9]/g, ""));

/** Remplace tous les codes précédents */
export async function creerCodes(): Promise<string[]> {
  const base = await db();
  const codes = Array.from({ length: CODES }, tirerCode);
  const empreintes = await Promise.all(codes.map(empreinte));
  await base.batch([
    base.prepare(`DELETE FROM admin_codes`),
    ...empreintes.map((e) => base.prepare(`INSERT INTO admin_codes (empreinte) VALUES (?1)`).bind(e)),
  ]);
  return codes;
}

export async function codesRestants(): Promise<number> {
  return (await (await db()).prepare(`SELECT COUNT(*) AS n FROM admin_codes WHERE utilise_le IS NULL`).first<{ n: number }>())?.n ?? 0;
}

export async function consommerCode(code: string): Promise<boolean> {
  const { meta } = await (await db())
    .prepare(`UPDATE admin_codes SET utilise_le = ?1 WHERE empreinte = ?2 AND utilise_le IS NULL`)
    .bind(new Date().toISOString(), await empreinte(code.slice(0, 100)))
    .run();
  if (meta.changes !== 1) return false;
  await prevenir("Un code de secours vient de servir à ouvrir votre espace privé.");
  return true;
}

/** L'e-mail est un plus : son échec ne bloque rien */
async function prevenir(texte: string): Promise<void> {
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: mailFrom(),
      to: contactEmail(),
      subject: "[Portfolio] Sécurité de votre espace privé",
      text: `Bonjour Lucas,\n\n${texte}\n\nSi ce n'est pas vous, changez le secret ADMIN_SESSION_SECRET dans Cloudflare (toutes les sessions se ferment), puis vérifiez vos clés : ${BASE_URL}/admin/securite`,
    });
    if (error) console.error("[admin] avis de sécurité non envoyé :", error);
  } catch (error) {
    console.error("[admin] avis de sécurité non envoyé :", error);
  }
}
