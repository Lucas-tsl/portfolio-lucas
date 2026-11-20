"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getAccessUser } from "@/lib/access";
import { isRequestStatus, setRequestStatus } from "@/lib/requests-db";

/** Change le statut d'une demande (formulaire de la page /admin) */
export async function updateRequestStatus(formData: FormData): Promise<void> {
  // Chaque action re-vérifie l'accès : une action serveur est un point d'entrée HTTP à part entière
  const user = await getAccessUser(await headers());
  if (!user) throw new Error("Accès refusé");

  const ref = String(formData.get("ref") ?? "");
  const status = formData.get("status");
  if (!/^LT-[0-9A-Z-]{6,24}$/.test(ref) || !isRequestStatus(status)) {
    throw new Error("Données invalides");
  }

  await setRequestStatus(ref, status);
  revalidatePath("/admin");
}
