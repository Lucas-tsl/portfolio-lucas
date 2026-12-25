// Lecture et publication des contenus du site par l'API GitHub, pour /admin/contenus.
// Publier crée un commit sur main : Cloudflare reconstruit le site en deux minutes environ. Si le build échoue, l'ancienne version reste en ligne.
//
// Configuration (secret Cloudflare) : GITHUB_CONTENU_TOKEN, jeton « fine-grained » limité à ce dépôt, permission Contents en lecture et écriture.
// Sans ce secret (préproduction comprise), les contenus se consultent mais ne se modifient pas.
// Local uniquement (.dev.vars) : GITHUB_CONTENU_API remplace https://api.github.com pour essayer sans rien publier.

const DEPOT = "Lucas-tsl/portfolio-lucas";
const BRANCHE = "main";

export type Fichier = { texte: string; sha: string };
export type Version = { sha: string; date: string; message: string; url: string };

export const publicationActive = () => Boolean(process.env.GITHUB_CONTENU_TOKEN?.trim());

async function appeler(chemin: string, init: RequestInit = {}): Promise<Response> {
  const api = process.env.GITHUB_CONTENU_API?.trim() || "https://api.github.com";
  return fetch(`${api}/repos/${DEPOT}/${chemin}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.GITHUB_CONTENU_TOKEN?.trim()}`,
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
export async function publierFichier(chemin: string, texte: string, sha: string | null, message: string): Promise<"publie" | "conflit"> {
  const res = await appeler(`contents/${chemin}`, {
    method: "PUT",
    body: JSON.stringify({ message, content: versBase64(texte), branch: BRANCHE, ...(sha ? { sha } : {}) }),
  });
  if (res.ok) return "publie";
  // 409 : autre commit entre-temps ; 422 : fichier déjà présent alors qu'on voulait le créer
  if (res.status === 409 || res.status === 422) return "conflit";
  throw new Error(`GitHub, publication de ${chemin} : HTTP ${res.status}`);
}

export async function historique(chemin: string, nombre = 8): Promise<Version[]> {
  const res = await appeler(`commits?sha=${BRANCHE}&path=${encodeURIComponent(chemin)}&per_page=${nombre}`);
  if (!res.ok) throw new Error(`GitHub, historique de ${chemin} : HTTP ${res.status}`);
  const commits = (await res.json()) as { sha: string; html_url: string; commit: { message: string; committer: { date: string } } }[];
  return commits.map((c) => ({ sha: c.sha, url: c.html_url, date: c.commit.committer.date, message: c.commit.message.split("\n")[0] }));
}
