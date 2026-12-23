// E-mail à Lucas quand un message du forum attend la modération ou vient d'être masqué par des signalements.
// Best effort : un échec d'envoi ne bloque jamais la publication (le message reste dans /admin/forum).

import { Resend } from "resend";
import { contactEmail, mailFrom } from "@/lib/mail";
import { BASE_URL } from "@/lib/site";
import { forumPlainText } from "./markdown";

export async function notifyModeration(info: {
  kind: "en attente" | "masqué après signalements";
  pseudo: string;
  threadTitle: string;
  body: string;
  reason: string | null;
}): Promise<void> {
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: mailFrom(),
      to: contactEmail(),
      subject: `[Portfolio] Forum : message ${info.kind}`.replace(/[\r\n]+/g, " "),
      text: [
        `Message ${info.kind} sur le forum.`,
        "",
        `Discussion : ${info.threadTitle}`,
        `Pseudo : ${info.pseudo}`,
        info.reason ? `Motif : ${info.reason}` : "",
        "",
        forumPlainText(info.body, 1000),
        "",
        `Modérer : ${BASE_URL}/admin/forum`,
      ]
        .filter((line, i, all) => line !== "" || all[i - 1] !== "")
        .join("\n"),
    });
    if (error) console.error("[forum] Échec envoi notification:", error);
  } catch (error) {
    console.error("[forum] Échec envoi notification:", error);
  }
}
