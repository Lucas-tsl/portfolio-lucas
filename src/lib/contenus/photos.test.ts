import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { raisonAlerte } from "../surveillance";
import { signerTache, tacheSignee } from "../taches";
import { miseEnLigne, publierFichier } from "./github";
import { nomDepuis, photosValides } from "./photos";

const JPEG = "/9j/4AAQSkZJRg==";

describe("photosValides", () => {
  it("accepte un JPEG au nom simple", () => expect(photosValides([{ nom: "ma-photo-1a2b3c", donnees: JPEG }])).toBe(true));
  it.each([
    ["chemin", [{ nom: "../../worker", donnees: JPEG }]],
    ["majuscules", [{ nom: "Photo", donnees: JPEG }]],
    ["pas un JPEG", [{ nom: "photo", donnees: "PHN2Zz4=" }]],
    ["pas du base64", [{ nom: "photo", donnees: "/9j/<script>" }]],
    ["trop lourde", [{ nom: "photo", donnees: `/9j/${"A".repeat(1_600_000)}` }]],
    ["trop nombreuses", Array.from({ length: 13 }, (_, i) => ({ nom: `photo-${i}`, donnees: JPEG }))],
    ["pas une liste", { nom: "photo" }],
  ])("refuse : %s", (_, photos) => expect(photosValides(photos)).toBe(false));

  it("donne un nom lisible au fichier", () => {
    expect(nomDepuis("IMG 1234 (été).HEIC")).toBe("img-1234-ete");
    expect(nomDepuis("写真.jpg")).toBe("photo");
  });
});

describe("GitHub", () => {
  let appels: { chemin: string; method: string; corps: Record<string, unknown>; jeton: boolean }[];
  const repondre = (reponses: Record<string, [number, unknown]>) =>
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      const chemin = url.split("/portfolio-lucas/")[1];
      const jeton = Boolean((init.headers as Record<string, string>).Authorization);
      appels.push({ chemin, method: init.method ?? "GET", corps: init.body ? JSON.parse(String(init.body)) : {}, jeton });
      const [status, corps] = reponses[`${init.method ?? "GET"} ${chemin}${jeton ? "" : " sans jeton"}`] ?? [500, {}];
      return new Response(JSON.stringify(corps), { status });
    });
  beforeEach(() => {
    appels = [];
    vi.stubEnv("GITHUB_CONTENU_TOKEN", "jeton");
    vi.stubEnv("DATE_BUILD", "2026-12-25T10:00:00Z");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const depot = (maj: number): Record<string, [number, unknown]> => ({
    "GET git/ref/heads/main": [200, { object: { sha: "tete" } }],
    "GET contents/a.json?ref=tete": [200, { content: "e30=", sha: "lu" }],
    "GET git/commits/tete": [200, { tree: { sha: "arbre" } }],
    "POST git/blobs": [201, { sha: "blob" }],
    "POST git/trees": [201, { sha: "arbre2" }],
    "POST git/commits": [201, { sha: "nouveau" }],
    "PATCH git/refs/heads/main": [maj, {}],
  });

  it("publie le texte et les photos dans un seul commit, sans forcer", async () => {
    repondre(depot(200));
    expect(await publierFichier("a.json", "{}", "lu", "message", [{ nom: "photo", donnees: JPEG }])).toEqual({ etat: "publie", commit: "nouveau" });
    const arbre = appels.find((a) => a.chemin === "git/trees")!.corps;
    expect(arbre.base_tree).toBe("arbre");
    expect((arbre.tree as { path: string }[]).map((f) => f.path)).toEqual(["a.json", "content/images/photo.jpg"]);
    expect(appels.at(-1)!.corps).toEqual({ sha: "nouveau", force: false });
  });
  it("n'écrit rien si le fichier a changé depuis l'ouverture", async () => {
    repondre(depot(200));
    expect(await publierFichier("a.json", "{}", "autre", "message", [{ nom: "photo", donnees: JPEG }])).toEqual({ etat: "conflit" });
    expect(appels.every((a) => a.method === "GET")).toBe(true);
  });
  it("signale un conflit si main a avancé pendant l'envoi", async () => {
    repondre(depot(422));
    expect(await publierFichier("a.json", "{}", "lu", "message", [{ nom: "photo", donnees: JPEG }])).toEqual({ etat: "conflit" });
  });

  const commit = (date: string) => ({ sha: "c1", html_url: "u", commit: { message: "contenu: CV modifié\n\ndétail", committer: { date } } });
  const controle = (conclusion: string | null) => ({ check_runs: [{ name: "Workers Builds: portfolio-lucas", conclusion }] });
  it.each([
    ["avant le build en service", "2026-12-25T09:00:00Z", null, "enligne"],
    ["build en cours", "2026-12-25T11:00:00Z", null, "encours"],
    ["build réussi, pas encore servi", "2026-12-25T11:00:00Z", "success", "encours"],
    ["build en échec", "2026-12-25T11:00:00Z", "failure", "echec"],
    ["build remplacé", "2026-12-25T11:00:00Z", "cancelled", "remplacee"],
  ])("%s", async (_, date, conclusion, etat) => {
    repondre({ "GET commits/main": [200, commit(date)], "GET commits/c1/check-runs": [200, controle(conclusion)] });
    expect(await miseEnLigne()).toMatchObject({ etat, commit: "c1", message: "CV modifié" });
  });
  it("lit l'état du build sans jeton quand le jeton n'y a pas droit", async () => {
    repondre({ "GET commits/main": [200, commit("2026-12-25T11:00:00Z")], "GET commits/c1/check-runs": [403, {}], "GET commits/c1/check-runs sans jeton": [200, controle("failure")] });
    expect((await miseEnLigne()).etat).toBe("echec");
  });
});

describe("tâches programmées", () => {
  const secret = "x".repeat(32);
  it("n'accepte que sa propre signature", async () => {
    const signature = await signerTache("surveillance", secret);
    expect(await tacheSignee("surveillance", signature, secret)).toBe(true);
    expect(await tacheSignee("autre", signature, secret)).toBe(false);
    expect(await tacheSignee("surveillance", null, secret)).toBe(false);
    expect(await tacheSignee("surveillance", signature, undefined)).toBe(false);
    expect(await signerTache("surveillance", "court")).toBeNull();
  });
  it("alerte sur un échec, ou après 30 minutes sans nouvelle", () => {
    const maintenant = Date.parse("2026-12-25T12:00:00Z");
    expect(raisonAlerte({ etat: "echec", date: "2026-12-25T11:59:00Z" }, maintenant)).toMatch(/échoué/);
    expect(raisonAlerte({ etat: "encours", date: "2026-12-25T11:50:00Z" }, maintenant)).toBeNull();
    expect(raisonAlerte({ etat: "encours", date: "2026-12-25T11:20:00Z" }, maintenant)).toMatch(/30 minutes/);
    expect(raisonAlerte({ etat: "enligne", date: "2026-12-24T11:20:00Z" }, maintenant)).toBeNull();
  });
});
