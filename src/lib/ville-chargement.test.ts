import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { describe, expect, it } from "vitest";

const VILLE = join(process.cwd(), "public/ville");
const page = readFileSync(join(VILLE, "index.html"), "utf8");
const carte = JSON.parse(page.match(/<script type="importmap">([\s\S]*?)<\/script>/)![1]).imports as Record<string, string>;

/** Fichier visé par un import, relatif à public/ville. */
const resoudre = (nom: string, depuis: string) => (carte[nom] ? normalize(carte[nom]) : normalize(join(dirname(depuis), nom)));

function modules(code: string, depuis: string, vus: Set<string>) {
  for (const [, nom] of code.matchAll(/^\s*(?:import|export)\b[^'"]*?\bfrom\s*['"]([^'"]+)['"]/gm)) {
    const fichier = resoudre(nom, depuis);
    if (vus.has(fichier)) continue;
    vus.add(fichier);
    modules(readFileSync(join(VILLE, fichier), "utf8"), fichier, vus);
  }
  return vus;
}
const liens = (rel: string) => [...page.matchAll(new RegExp(`<link rel="${rel}" href="([^"]+)"`, "g"))].map((m) => m[1]);

describe("chargement de la ville", () => {
  it("demande d'avance tous les modules du jeu, et seulement eux", () => {
    const attendus = modules(page, "index.html", new Set());
    expect(attendus.size).toBeGreaterThan(40);
    expect(liens("modulepreload").sort()).toEqual([...attendus].sort());
  });

  it("ne demande d'avance que des fichiers qui existent", () => {
    for (const lien of liens("preload")) {
      const fichier = lien.startsWith("/") ? join(process.cwd(), "public", lien) : join(VILLE, lien);
      expect(existsSync(fichier), lien).toBe(true);
    }
  });
});
