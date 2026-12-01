// Adresses d'envoi partagées (formulaire de contact, lien de connexion /admin).
// Lues à chaque appel : sur Cloudflare Workers, process.env est alimenté par requête.

/** Expéditeur : doit appartenir à un domaine vérifié dans Resend (lucas-troteseil.fr) */
export const mailFrom = () => process.env.MAIL_FROM || "Lucas Troteseil <contact@lucas-troteseil.fr>";

/** Destinataire des notifications et des liens de connexion (redirection OVH contact@ → ProtonMail) */
export const contactEmail = () => process.env.CONTACT_EMAIL || "lucas-troteseil@protonmail.com";
