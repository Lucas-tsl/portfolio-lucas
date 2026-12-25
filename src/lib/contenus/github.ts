// Lecture et publication des contenus du site par l'API GitHub, pour /admin/contenus.
// Publier crée un commit sur main : Cloudflare reconstruit le site en deux minutes environ. Si le build échoue, l'ancienne version reste en ligne.
//
// Configuration (secret Cloudflare) : GITHUB_CONTENU_TOKEN, jeton « fine-grained » limité à ce dépôt, permission Contents en lecture et écriture.
// Sans ce secret (préproduction comprise), les contenus se consultent mais ne se modifient pas.
// Local uniquement (.dev.vars) : GITHUB_CONTENU_API remplace https://api.github.com pour essayer sans rien publier.

const DEPOT = "Lucas-tsl/portfolio-lucas";
const BRANCHE = "main";

export type Fichier = { texte: string; sha: string };
/** Photo envoyée depuis l'admin, en JPEG base64 */
export type PhotoEnvoyee = { nom: string; donnees: string };
export type Publication = { etat: "publie"; commit: string } | { etat: "conflit" };
export type Version = { sha: string; date: string; message: string; url: string };

export const publicationActive = () => Boolean(process.env.GITHUB_CONTENU_TOKEN?.trim());

async function appeler(chemin: string, init: RequestInit = {}, avecJeton = true): Promise<Response> {
  const api = process.env.GITHUB_CONTENU_API?.trim() || "https://api.github.com";
  return fetch(`${api}/repos/${DEPOT}/${chemin}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
    headers: {
      Accept: "application/vnd.github+json",
      ...(avecJeton ? { Authorization: `Bearer ${process.env.GITHUB_CONTENU_TOKEN?.trim()}` } : {}),
      "User-Agent": "portfolio-lucas-admin",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
}

export function versBase64(texte: string): string {
  let binaire = "";
  for (const octet of new TextEncoder().encode(texte)) binaire += String.fromCharCode(octet);
  return btoa(binaire);
}

export function depuisBase64(base64: string): string {
  return new TextDecoder().decode(Uint8Array.from(atob(base64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
}

/** Contenu actuel d'un fichier, ou celui d'une ancienne version ; null si le fichier n'existe pas */
export async function lireFichier(chemin: string, version = BRANCHE): Promise<Fichier | null> {
  const res = await appeler(`contents/${chemin}?ref=${encodeURIComponent(version)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub, lecture de ${chemin} : HTTP ${res.status}`);
  const { content, sha } = (await res.json()) as { content: string; sha: string };
  return { texte: depuisBase64(content), sha };
}

/** `sha` : version lue avant la modification (absent pour un nouveau fichier). « conflit » si le fichier a changé entre-temps. */
export async function publierFichier(chemin: string, texte: string, sha: string | null, message: string, photos: PhotoEnvoyee[] = []): Promise<Publication> {
  if (photos.length) return publierAvecPhotos(chemin, texte, sha, message, photos);
  const res = await appeler(`contents/${chemin}`, {
    method: "PUT",
    body: JSON.stringify({ message, content: versBase64(texte), branch: BRANCHE, ...(sha ? { sha } : {}) }),
  });
  return lirePublication(res, chemin);
}

/** L'article reste dans l'historique Git */
export async function supprimerFichier(chemin: string, sha: string, message: string): Promise<Publication> {
  return lirePublication(await appeler(`contents/${chemin}`, { method: "DELETE", body: JSON.stringify({ message, sha, branch: BRANCHE }) }), chemin);
}

async function lirePublication(res: Response, chemin: string): Promise<Publication> {
  if (res.ok) return { etat: "publie", commit: ((await res.json()) as { commit: { sha: string } }).commit.sha };
  // 409 : autre commit entre-temps ; 422 : fichier déjà présent alors qu'on voulait le créer
  if (res.status === 409 || res.status === 422) return { etat: "conflit" };
  throw new Error(`GitHub, publication de ${chemin} : HTTP ${res.status}`);
}

async function git<T>(chemin: string, method = "GET", corps?: unknown): Promise<T> {
  const res = await appeler(`git/${chemin}`, { method, ...(corps ? { body: JSON.stringify(corps) } : {}) });
  if (!res.ok) throw new Error(`GitHub, ${method} git/${chemin.split("/")[0]} : HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** Texte et photos dans un seul commit : le site n'est reconstruit qu'une fois, et jamais avec une photo manquante */
async function publierAvecPhotos(chemin: string, texte: string, sha: string | null, message: string, photos: PhotoEnvoyee[]): Promise<Publication> {
  const parent = (await git<{ object: { sha: string } }>(`ref/heads/${BRANCHE}`)).object.sha;
  if (((await lireFichier(chemin, parent))?.sha ?? null) !== sha) return { etat: "conflit" };
  const base = await git<{ tree: { sha: string } }>(`commits/${parent}`);
  const fichiers = [{ path: chemin, mode: "100644", type: "blob", content: texte } as Record<string, string>];
  for (const p of photos) {
    const blob = await git<{ sha: string }>("blobs", "POST", { content: p.donnees, encoding: "base64" });
    fichiers.push({ path: `content/images/${p.nom}.jpg`, mode: "100644", type: "blob", sha: blob.sha });
  }
  const arbre = await git<{ sha: string }>("trees", "POST", { base_tree: base.tree.sha, tree: fichiers });
  const commit = await git<{ sha: string }>("commits", "POST", { message, tree: arbre.sha, parents: [parent] });
  // Sans « force » : refusé si quelqu'un a publié pendant l'envoi des photos
  const res = await appeler(`git/refs/heads/${BRANCHE}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha, force: false }) });
  if (res.ok) return { etat: "publie", commit: commit.sha };
  if (res.status === 409 || res.status === 422) return { etat: "conflit" };
  throw new Error(`GitHub, publication de ${chemin} : HTTP ${res.status}`);
}

export type MiseEnLigne = { etat: "encours" | "enligne" | "echec" | "remplacee"; commit: string; date: string; message: string; url: string };

/** Où en est la mise en ligne d'un commit (le dernier de main par défaut) */
export async function miseEnLigne(commit = BRANCHE): Promise<MiseEnLigne> {
  const res = await appeler(`commits/${commit}`);
  if (!res.ok) throw new Error(`GitHub, lecture du commit : HTTP ${res.status}`);
  const c = (await res.json()) as { sha: string; html_url: string; commit: { message: string; committer: { date: string } } };
  const suite = { commit: c.sha, url: c.html_url, date: c.commit.committer.date, message: c.commit.message.split("\n")[0].replace(/^contenu: /, "") };
  // DATE_BUILD : début du build de la version qui répond en ce moment
  if (suite.date <= (process.env.DATE_BUILD ?? "")) return { etat: "enligne", ...suite };
  let controles = await appeler(`commits/${c.sha}/check-runs`);
  // Le jeton n'a que la permission Contents : le dépôt étant public, l'état du build se lit aussi sans lui
  if (controles.status === 403) controles = await appeler(`commits/${c.sha}/check-runs`, {}, false);
  if (!controles.ok) return { etat: "encours", ...suite }; // l'alerte par e-mail se fie alors au temps écoulé
  const { check_runs } = (await controles.json()) as { check_runs: { name: string; conclusion: string | null }[] };
  const fin = check_runs.find((r) => r.name.startsWith("Workers Builds"))?.conclusion;
  if (fin === "failure" || fin === "timed_out" || fin === "action_required") return { etat: "echec", ...suite };
  return { etat: fin === "cancelled" || fin === "skipped" ? "remplacee" : "encours", ...suite };
}

export async function historique(chemin: string, nombre = 8): Promise<Version[]> {
  const res = await appeler(`commits?sha=${BRANCHE}&path=${encodeURIComponent(chemin)}&per_page=${nombre}`);
  if (!res.ok) throw new Error(`GitHub, historique de ${chemin} : HTTP ${res.status}`);
  const commits = (await res.json()) as { sha: string; html_url: string; commit: { message: string; committer: { date: string } } }[];
  return commits.map((c) => ({ sha: c.sha, url: c.html_url, date: c.commit.committer.date, message: c.commit.message.split("\n")[0] }));
}
