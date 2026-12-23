"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin-auth";
import { approvePost, banAuthorOf, deletePost, hidePost, setBannedWords } from "@/lib/forum/db";

// Chaque action re-vérifie la session : une action serveur est un point d'entrée HTTP à part entière
async function guard(): Promise<void> {
  if (!(await isAdmin())) throw new Error("Accès refusé");
}

function postId(formData: FormData): number {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) throw new Error("Données invalides");
  return id;
}

const ACTIONS = { approuver: approvePost, masquer: hidePost, supprimer: deletePost, bannir: banAuthorOf } as const;

/** Boutons de la file de modération : approuver, masquer, supprimer, bannir l'auteur */
export async function moderatePost(formData: FormData): Promise<void> {
  await guard();
  const action = String(formData.get("action") ?? "");
  if (!Object.hasOwn(ACTIONS, action)) throw new Error("Action inconnue");
  await ACTIONS[action as keyof typeof ACTIONS](postId(formData));
  revalidatePath("/admin/forum");
  revalidatePath("/blog/forum", "layout");
}

/** Liste noire modifiable sans redéploiement : un mot ou une expression par ligne */
export async function saveBannedWords(formData: FormData): Promise<void> {
  await guard();
  const raw = String(formData.get("words") ?? "").slice(0, 20_000);
  await setBannedWords(raw.split(/\r?\n/));
  revalidatePath("/admin/forum");
}
