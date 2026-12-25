"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { consumeLoginToken, endSession, isAdmin, ouvrirEtape, sendLoginLink, startSession } from "@/lib/admin-auth";
import { nombreDeCles } from "@/lib/admin-cles";
import { isRequestStatus, setRequestStatus } from "@/lib/requests-db";
import { verifyTurnstile } from "@/lib/turnstile-server";

/** « M'envoyer un lien » : l'email part toujours vers l'adresse du propriétaire, jamais vers une adresse saisie */
export async function requestLoginLink(formData: FormData): Promise<void> {
  const ip = (await headers()).get("cf-connecting-ip") ?? "unknown";
  if (!(await verifyTurnstile(String(formData.get("cf-turnstile-response") ?? "").slice(0, 2048), ip, "admin"))) redirect("/admin?lien=robot");
  const result = await sendLoginLink();
  redirect(`/admin?lien=${result}`);
}

/** Bouton de la page /admin/connexion : consomme le jeton, puis demande la clé d'accès s'il y en a une */
export async function confirmLogin(formData: FormData): Promise<void> {
  const token = String(formData.get("jeton") ?? "");
  if (!(await consumeLoginToken(token))) redirect("/admin?lien=expire");
  if ((await nombreDeCles()) > 0) {
    await ouvrirEtape();
    redirect("/admin/connexion/etape");
  }
  if (!(await startSession())) redirect("/admin?lien=erreur");
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin");
}

/** Change le statut d'une demande (formulaire de la page /admin) */
export async function updateRequestStatus(formData: FormData): Promise<void> {
  // Chaque action re-vérifie la session : une action serveur est un point d'entrée HTTP à part entière
  if (!(await isAdmin())) throw new Error("Accès refusé");

  const ref = String(formData.get("ref") ?? "");
  const status = formData.get("status");
  if (!/^LT-[0-9A-Z-]{6,24}$/.test(ref) || !isRequestStatus(status)) {
    throw new Error("Données invalides");
  }

  await setRequestStatus(ref, status);
  revalidatePath("/admin", "layout");
}
