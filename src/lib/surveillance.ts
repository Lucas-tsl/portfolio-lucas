// Toutes les 15 minutes : si la dernière publication n'est pas arrivée en ligne, un e-mail à Lucas, une seule fois par publication.
import { Resend } from "resend";
import { miseEnLigne, publicationActive, type MiseEnLigne } from "@/lib/contenus/github";
import { contactEmail, mailFrom } from "@/lib/mail";
import { db } from "@/lib/requests-db";
import { BASE_URL } from "@/lib/site";

const RETARD_MINUTES = 30;

/** Raison d'alerter, ou null. Sans réponse de Cloudflare au bout de 30 minutes, la mise en ligne est considérée comme bloquée. */
export function raisonAlerte(p: Pick<MiseEnLigne, "etat" | "date">, maintenant = Date.now()): string | null {
  if (p.etat === "echec") return "La reconstruction du site a échoué.";
  if (p.etat === "encours" && maintenant - Date.parse(p.date) > RETARD_MINUTES * 60_000) return `Elle n'est toujours pas en ligne après ${RETARD_MINUTES} minutes.`;
  return null;
}

export async function surveiller(): Promise<"rien" | "alerte"> {
  if (!publicationActive()) return "rien";
  const derniere = await miseEnLigne();
  const raison = raisonAlerte(derniere);
  if (!raison) return "rien";

  const base = await db();
  await base.prepare(`CREATE TABLE IF NOT EXISTS alertes (commit_sha TEXT PRIMARY KEY, date TEXT NOT NULL)`).run();
  if (await base.prepare(`SELECT 1 FROM alertes WHERE commit_sha = ?1`).bind(derniere.commit).first()) return "rien";

  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: mailFrom(),
    to: contactEmail(),
    subject: "[Portfolio] Une publication n'est pas arrivée en ligne",
    text: [
      "Bonjour Lucas,",
      "",
      `Dernière modification publiée : « ${derniere.message} ».`,
      raison,
      "",
      "Le site reste affiché dans sa version précédente, rien n'est cassé pour les visiteurs.",
      `Pour revenir en arrière, reprendre une ancienne version : ${BASE_URL}/admin/contenus`,
      `Détail de l'erreur : ${derniere.url}`,
    ].join("\n"),
  });
  // Pas noté si l'envoi échoue : nouvel essai au prochain passage
  if (error) throw new Error(`Alerte non envoyée : ${error.message}`);
  await base.prepare(`INSERT OR IGNORE INTO alertes (commit_sha, date) VALUES (?1, ?2)`).bind(derniere.commit, new Date().toISOString()).run();
  return "alerte";
}
