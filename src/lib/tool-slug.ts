// À part de tools-data.ts : le catalogue, chargé dans le navigateur, embarquerait sinon les textes de tous les outils en double.

/** Identifiant stable d'un outil (nom du fichier logo, ancre de la modale). */
export function toolSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
