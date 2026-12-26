// Document de la semaine, à imprimer ou à garder en PDF : une page HTML autonome avec les repas, les préparations et la liste.
import { enDouble, platDe, totalDe, type Ligne, type Semaine } from "./courses";
import { plusJours } from "./fiches";
import { RAYONS } from "./recettes";

const net = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const jour = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export function documentSemaine(semaine: Semaine, lignes: Ligne[]): string {
  const acheter = lignes.filter((l) => !semaine.maison.includes(l.id));
  const repas = semaine.jours.map((j, i) => {
    const nom = (m: "matin" | "midi" | "soir") => net(platDe(semaine, i, m)?.nom ?? "Rien de prévu");
    return `<tr><th scope="row">${jour.format(new Date(plusJours(semaine.debut, i)))}</th><td>${nom("matin")}</td><td>${nom("midi")}${j.midi === "reste" ? "<br><small>cuisiné la veille</small>" : ""}</td><td>${nom("soir")}${enDouble(semaine, i) ? "<br><small>à cuisiner en double</small>" : ""}</td></tr>`;
  });
  const plats = [...new Set(semaine.jours.flatMap((_, i) => [platDe(semaine, i, "matin"), platDe(semaine, i, "midi"), platDe(semaine, i, "soir")]))].filter((p) => p !== null);
  const rayons = RAYONS.map((r) => ({ r, l: acheter.filter((x) => x.rayon === r) })).filter(({ l }) => l.length);
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><title>${net(semaine.nom)}</title><style>
body{font:15px/1.5 system-ui,sans-serif;max-width:50rem;margin:2rem auto;padding:0 1rem;color:#18181b;background:#fff}table{border-collapse:collapse;width:100%}th,td{border:1px solid #a1a1aa;padding:.4rem .5rem;text-align:left;vertical-align:top}small{color:#52525b}h2{margin-top:2rem}h3{margin:1rem 0 0}ul{margin:.2rem 0;padding-left:1.2rem}tr,li{break-inside:avoid}
</style><h1>${net(semaine.nom)}</h1><h2>Repas</h2><table><thead><tr><th>Jour</th><th>Matin</th><th>Midi, en boîte</th><th>Soir</th></tr></thead><tbody>${repas.join("")}</tbody></table>
<h2>Préparation</h2><ul>${plats.map((p) => `<li><strong>${net(p.nom)}</strong> : ${net(p.preparation)}</li>`).join("")}</ul>
<h2>Courses</h2><p>Total estimé : ${euros.format(totalDe(lignes, semaine))}</p>${rayons.map(({ r, l }) => `<h3>${r}</h3><ul>${l.map((x) => `<li>${x.paquets} x ${net(x.nom)}</li>`).join("")}</ul>`).join("")}</html>`;
}
