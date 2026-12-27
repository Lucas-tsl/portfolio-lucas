import type { SaitoPlugin } from "@/data/saito-data";

/**
 * Version de WordPress.org quand elle diffère de la dernière release GitHub, sinon undefined.
 * Fichier à part : le catalogue s'exécute dans le navigateur et ne doit pas embarquer tout saito.json.
 */
export const versionEnRetard = (p: SaitoPlugin) =>
  p.wordpressOrg && p.versionWordpressOrg !== p.version ? p.versionWordpressOrg : undefined;
