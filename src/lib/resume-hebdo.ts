// Chaque lundi matin : les visites de la semaine passée et les demandes sans réponse, par e-mail à Lucas.
import { Resend } from "resend";
import { nomPage } from "@/app/admin/noms-pages";
import { contactEmail, mailFrom } from "@/lib/mail";
import { rapport, type PortfolioReport, type Total } from "@/lib/portfolio-stats";
import { listRequests, type ContactRequest } from "@/lib/requests-db";
import { BASE_URL } from "@/lib/site";

type Demande = Pick<ContactRequest, "ref" | "created_at" | "name">;
const jour = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/** Texte de l'e-mail ; fonction pure, testée */
export function redigerResume(r: PortfolioReport, demandes: Demande[]): { sujet: string; texte: string } {
  const liste = (titre: string, totaux: Total[], nom: (item: string) => string = (i) => i) =>
    totaux.length ? ["", titre, ...totaux.slice(0, 5).map((t) => `  ${t.count}  ${nom(t.item)}`)] : [];
  const evolution = !r.avant ? "" : r.avant.visites === r.visites ? ", comme la semaine d'avant" : `, contre ${r.avant.visites} la semaine d'avant`;
  const semaine = `du ${jour.format(new Date(`${r.parJour[0].day}T12:00:00Z`))} au ${jour.format(new Date(`${r.parJour[r.parJour.length - 1].day}T12:00:00Z`))}`;
  return {
    sujet: `[Portfolio] ${pluriel(r.visites, "visite")} cette semaine${demandes.length ? `, ${pluriel(demandes.length, "demande")} sans réponse` : ""}`,
    texte: [
      "Bonjour Lucas,",
      "",
      `Semaine ${semaine} : ${pluriel(r.visites, "visite")}${evolution}, et ${pluriel(r.pagesVues, "page")} ${r.pagesVues > 1 ? "vues" : "vue"}.`,
      ...liste("Pages les plus vues", r.pages, nomPage),
      ...liste("D'où viennent les visites", r.sources),
      ...liste("Clics vers l'extérieur", r.clics),
      "",
      ...(demandes.length
        ? ["Demandes sans réponse", ...demandes.slice(0, 10).map((d) => `  ${jour.format(new Date(d.created_at))}, ${d.name} (${d.ref})`), `Répondre : ${BASE_URL}/admin/demandes`]
        : ["Aucune demande en attente."]),
      "",
      `Tous les chiffres : ${BASE_URL}/admin/statistiques`,
    ].join("\n"),
  };
}

export async function envoyerResume(): Promise<"envoye"> {
  const hier = new Date(Date.now() - 86_400_000); // sept jours complets, du lundi au dimanche
  const [r, demandes] = await Promise.all([rapport(7, hier), listRequests("nouveau")]);
  const { sujet, texte } = redigerResume(r, demandes);
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: mailFrom(), to: contactEmail(), subject: sujet, text: texte });
  if (error) throw new Error(`Résumé non envoyé : ${error.message}`);
  return "envoye";
}
