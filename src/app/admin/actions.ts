"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { consumeLoginToken, endSession, isAdmin, sendLoginLink, startSession } from "@/lib/admin-auth";
import { isRequestStatus, setRequestStatus } from "@/lib/requests-db";

/** « M'envoyer un lien » : l'email part toujours vers l'adresse du propriétaire, jamais vers une adresse saisie */
export async function requestLoginLink(): Promise<void> {
  const result = await sendLoginLink();
  redirect(`/admin?lien=${result}`);
}

/** Bouton de la page /admin/connexion : consomme le jeton et ouvre la session */
export async function confirmLogin(formData: FormData): Promise<void> {
  const token = String(formData.get("jeton") ?? "");
  if (!(await consumeLoginToken(token)) || !(await startSession())) {
    redirect("/admin?lien=expire");
  }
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
