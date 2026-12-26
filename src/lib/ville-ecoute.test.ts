import { describe, expect, it, vi } from "vitest";
import { suivreParole, volume, wav } from "../../public/ville/js/ecoute-son.js";
import { amorce, dureeWav, ecouter, lireBoutique, nettoyer } from "./ville-ecoute";
import { BOUTIQUES } from "./ville-vendeur";

/** Joue une suite de [volume, secondes] et renvoie la fin annoncée, avec le moment où elle tombe. */
const jouer = (L: [number, number][]) => {
  const s = suivreParole(), d = 2048 / 48000;
  let t = 0;
  for (const [v, duree] of L) for (let i = 0; i < duree / d; i++) { t += d; const fin = s.ajouter(v, d); if (fin) return { fin, t, utile: s.utile }; }
  return { fin: null, t, utile: s.utile };
};
const base = (reponse: unknown = { neurones: 1 }) => ({ prepare: () => ({ run: async () => ({}), bind: () => ({ first: async () => reponse, run: async () => ({}) }) }) });
const son = (s: number) => wav(new Float32Array(s * 16000).fill(0.1)) as ArrayBuffer;

describe("fin de parole", () => {
  it("s'arrête après le silence, pas pendant une hésitation", () => {
    const r = jouer([[0.002, 0.8], [0.09, 1.5], [0.003, 0.9], [0.08, 1], [0.003, 5]]);
    expect(r.fin).toBe("fini");
    expect(r.t).toBeGreaterThan(5.4);
    expect(r.t).toBeLessThan(5.9);
    expect(r.utile![0]).toBeCloseTo(0.45, 0);
  });
  it("n'envoie rien si personne ne parle, même après un bruit bref", () => {
    expect(jouer([[0.002, 1], [0.2, 0.04], [0.002, 10]]).fin).toBe("rien");
  });
  it("s'arrête à 12 s dans le bruit", () => {
    const r = jouer([[0.09, 30]]);
    expect(r.fin).toBe("fini");
    expect(r.t).toBeLessThan(12.1);
  });
  it("mesure le volume", () => expect(volume(new Float32Array([0.5, -0.5]))).toBeCloseTo(0.5));
});

describe("fichier reçu", () => {
  it("lit la durée du fichier préparé par le jeu", () => expect(dureeWav(son(3))).toBeCloseTo(3));
  it("refuse un son trop long, tronqué ou d'un autre format", () => {
    expect(dureeWav(son(13))).toBeNull();
    expect(dureeWav(son(2).slice(0, 5000))).toBeNull();
    expect(dureeWav(wav(new Float32Array(48000), 48000) as ArrayBuffer)).toBeNull();
    expect(dureeWav(new ArrayBuffer(500))).toBeNull();
    expect(lireBoutique("ailleurs")).toBeNull();
  });
});

describe("transcription", () => {
  it("jette les phrases inventées par le modèle sur un silence", () => {
    for (const t of ["Sous-titres réalisés par la communauté d'Amara.org", "Merci d'avoir regardé cette vidéo !", " ... ", "", null]) expect(nettoyer(t)).toBe("");
    expect(nettoyer("  Je cherche un parfum <b>doux</b> ")).toBe("Je cherche un parfum b doux /b");
  });
  it.each(BOUTIQUES)("l'amorce de %s reste courte", (b) => expect(amorce(b).length).toBeLessThan(620));
  it("renvoie le texte, et réserve l'usage d'après la durée", async () => {
    const run = vi.fn(async () => ({ text: " Je cherche un parfum doux. " }));
    expect(await ecouter("senteurs", son(3), 3, { AI: { run }, DB: base(), VILLE_IA_PLAFOND: "8000" } as never, "1.1.1.1")).toEqual({ mode: "texte", texte: "Je cherche un parfum doux." });
    expect(run).toHaveBeenCalledOnce();
  });
  it("n'appelle pas le modèle si le quota ou le débit est atteint", async () => {
    const run = vi.fn();
    expect(await ecouter("senteurs", son(1), 1, { AI: { run }, DB: base(null) } as never, "1.1.1.2")).toEqual({ mode: "non", raison: "quota" });
    expect(await ecouter("senteurs", son(1), 1, { AI: { run }, DB: base(), VILLE_IA_DEBIT: { limit: async () => ({ success: false }) } } as never, "1.1.1.3")).toEqual({ mode: "non", raison: "debit" });
    expect(run).not.toHaveBeenCalled();
  });
  it("ne met jamais la phrase dans les journaux", async () => {
    const e = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await ecouter("jozz", son(1), 1, { AI: { run: async () => { throw new Error("4006: daily free allocation"); } }, DB: base() } as never, "1.1.1.4")).toEqual({ mode: "non", raison: "quota" });
    expect(e).toHaveBeenCalledOnce();
    e.mockRestore();
  });
});
