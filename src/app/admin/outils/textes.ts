// Styles et dates partagés par les pages (serveur) et les composants (navigateur) des outils personnels.
export const h2 = "titre text-xl text-zinc-900 dark:text-zinc-100";
export const discret = "text-sm leading-6 text-zinc-600 dark:text-zinc-400";
const long = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
const jour = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const court = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const nomMois = (mois: string) => (mois ? long.format(new Date(`${mois}-01`)) : "Mois à choisir");
export const nomDate = (date: string) => (date ? court.format(new Date(date)) : "sans date");
export const nomJour = (date: string) => jour.format(new Date(date)).replace(/^./, (l) => l.toUpperCase());
