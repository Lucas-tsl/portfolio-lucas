"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import { connexionRecente, etapeValable, isAdmin, startSession } from "@/lib/admin-auth";
import { ajouterCle, consommerCode, creerCodes, nombreDeCles, preparerAjout, preparerConnexion, supprimerCle, verifierConnexion } from "@/lib/admin-cles";

/* ---------- Ouvertes à tous : elles servent à se connecter ---------- */

export async function defiConnexion() {
  return preparerConnexion();
}

export async function connexionParCle(reponse: AuthenticationResponseJSON): Promise<boolean> {
  return (await verifierConnexion(reponse)) && (await startSession());
}

/** Code de secours : seulement après le lien reçu par e-mail */
export async function connexionParCode(formData: FormData): Promise<void> {
  if (!(await etapeValable())) redirect("/admin?lien=expire");
  if (!(await consommerCode(String(formData.get("code") ?? ""))) || !(await startSession())) redirect("/admin/connexion/etape?code=refuse");
  redirect("/admin/securite");
}

/* ---------- Réservées à Lucas : chaque action revérifie la session ---------- */

/** Dès qu'une clé existe, une session volée ou oubliée ouverte ne suffit pas pour changer les clés : il faut s'être connecté à l'instant. */
async function peutChanger(): Promise<boolean> {
  return (await isAdmin()) && ((await connexionRecente()) || (await nombreDeCles()) === 0);
}

export async function defiAjout() {
  return (await peutChanger()) ? preparerAjout() : null;
}

export async function enregistrerCle(reponse: RegistrationResponseJSON, nom: string): Promise<{ codes: string[] } | null> {
  if (!(await peutChanger())) return null;
  const propre = String(nom).replace(/\s+/g, " ").trim().slice(0, 40) || "Mon appareil";
  return ajouterCle(reponse, propre);
}

export async function retirerCle(formData: FormData): Promise<void> {
  if (!(await peutChanger())) redirect("/admin/securite?refus=1");
  await supprimerCle(String(formData.get("id") ?? ""));
  revalidatePath("/admin/securite");
}

export async function nouveauxCodes(): Promise<string[] | null> {
  return (await peutChanger()) && (await nombreDeCles()) > 0 ? creerCodes() : null;
}
