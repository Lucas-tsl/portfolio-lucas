import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import index from "../../public/ville/catalogue/voix.json";
import scenes from "../../public/ville/catalogue/repliques.json";
import { creerVoix } from "../../public/ville/js/voix.js";
import { baliser, phraseProduit, prononcer, versionDite } from "../../public/ville/js/voix-repliques.js";
import { repliques } from "../../tools/ville/voix.mjs";

const VILLE = path.join(process.cwd(), "public/ville");
const I = index as unknown as Record<string, Record<string, [string, number]>>;

describe("enregistrements", () => {
  it("chaque phrase des personnages est enregistrée (sinon : python3 tools/ville/voix.py)", () => {
    const manquantes = repliques().filter((l) => !I[l.voix]?.[l.texte]).map((l) => `${l.voix} : ${l.texte}`);
    expect(manquantes).toEqual([]);
  });

  it("l'index et les fichiers correspondent", () => {
    const cites = new Set(Object.values(I).flatMap((L) => Object.values(L).map(([f]) => `${f}.mp3`)));
    expect(new Set(readdirSync(path.join(VILLE, "voix")))).toEqual(cites);
    for (const L of Object.values(I)) for (const [t, [, d]] of Object.entries(L)) expect(d, t).toBeGreaterThan(0.3);
  });

  it("la synthèse vocale du navigateur ne sert plus nulle part", () => {
    for (const f of ["index.html", "js/vendeurs.js", "js/voix.js"]) expect(readFileSync(path.join(VILLE, f), "utf8")).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance/);
    expect(existsSync(path.join(VILLE, "js/voix.js"))).toBe(true);
  });
});

describe("ce que dit le vendeur", () => {
  const f = { nom: "Vanille Nuage" } as never, C = scenes.courtes, dit = new Set(["Avec plaisir.", phraseProduit(f)]);
  const dire = (sujet: string | undefined, texte: string, fiche?: unknown) => versionDite({ sujet, texte } as never, fiche as never, C as never, (t: string) => dit.has(t));

  it("dit la phrase entière si elle est enregistrée, sinon une version courte", () => {
    expect(dire("merci", "Avec plaisir.")).toBe("Avec plaisir.");
    expect(dire("conseil", "D’après les fiches, je regarderais Vanille Nuage, 39 €.", f)).toBe("J’ai trouvé : Vanille Nuage.");
    expect(dire("conseil", "Un nouveau parfum.", { nom: "Inconnu" })).toBe(C.trouve);
    expect(dire("prix", "Vanille Nuage est à 39 €.", f)).toBe(C.affiche);
    expect(dire("mener", "Vanille Nuage est en rayon, je vous y emmène.", f)).toBe(C.mener);
    expect(dire(undefined, "Autre chose.")).toBe(C.affiche);
  });

  it("prononce les prix, les contenances et les numéros", () => {
    expect(prononcer("39 € les 100 ml : l’IA, le 3114")).toBe("39 euros les 100 millilitres: l'intelligence artificielle, le trente-et-un quatorze");
  });
});

describe("noms anglais", () => {
  it("sépare le nom anglais du reste, le plus long d'abord", () => {
    expect(baliser("Coffret Eyessentials.", ["Eyessentials"])).toBe("Coffret {Eyessentials}.");
    expect(baliser("The Mirror Kiss Set.", ["Mirror Kiss", "The Mirror Kiss Set"])).toBe("{The Mirror Kiss Set}.");
    expect(baliser("Wildness, Sauvage.", ["Wild"])).toBe("Wildness, Sauvage.");
    expect(baliser("Rien.", [])).toBe("Rien.");
  });

  it("chaque nom de la liste sert à une phrase", () => {
    const dits = repliques().map((l) => l.dit).join("\n");
    expect(scenes.anglais.filter((n) => !dits.includes(`{${n}}`))).toEqual([]);
  });
});

describe("lecture", () => {
  const param = () => ({ value: 0, setTargetAtTime() {}, cancelScheduledValues() {} });
  function monter(statut = 200) {
    const sources: { onended: (() => void) | null; stop: () => void; arret: boolean }[] = [];
    const ctx = {
      state: "running", currentTime: 0, decodeAudioData: async () => ({ duration: 2 }), createGain: () => ({ gain: param(), connect: (x: unknown) => x }), createStereoPanner: () => ({ pan: param(), connect: (x: unknown) => x }),
      createBufferSource: () => { const s = { onended: null, arret: false, connect: (x: unknown) => x, start() {}, stop() { s.arret = true; } }; sources.push(s); return s; },
    };
    const lus: string[] = [];
    vi.stubGlobal("fetch", async (u: string) => { lus.push(u); return { ok: statut === 200, status: statut, arrayBuffer: async () => new ArrayBuffer(1) }; });
    const reglages = { sound: true, volume: 0.5 };
    const voix = creerVoix({ index: { a: { un: ["f1", 2], deux: ["f2", 2] } }, sortie: () => ({ ctx, master: {} }), reglages, joueur: { pos: { x: 0, z: 0 }, yaw: 0 } } as never);
    return { voix, sources, lus, reglages, p: { voix: "a", talk: 0, root: { matrixWorld: { elements: Array(16).fill(0) } } } as never };
  }
  const attendre = () => new Promise((r) => setTimeout(r, 5));

  it("enchaîne deux phrases sans les superposer", async () => {
    const { voix, sources, lus, p } = monter();
    expect(voix.dire(p, "un")).toBe(2); voix.dire(p, "deux"); await attendre();
    expect(sources).toHaveLength(1);
    sources[0].onended!(); await attendre();
    expect(lus).toEqual(["voix/f1.mp3", "voix/f2.mp3"]); expect(sources).toHaveLength(2);
    voix.arreter(); expect(sources[1].arret).toBe(true); expect(voix.parle).toBe(false);
  });

  it("une conversation de fond se tait quand un personnage s'adresse au visiteur", async () => {
    const { voix, sources, p } = monter();
    voix.dire(p, "un", { fond: true }); await attendre();
    voix.dire(p, "deux"); await attendre();
    expect(sources[0].arret).toBe(true); expect(sources).toHaveLength(2);
    expect(voix.dire(p, "un", { fond: true })).toBe(0); voix.arreter();
  });

  it("reste muet sans enregistrement, sans son ou sans réseau", async () => {
    const { voix, sources, reglages, p } = monter(404);
    expect(voix.dire(p, "inconnue")).toBe(0);
    voix.dire(p, "un"); await attendre(); expect(sources).toHaveLength(0); expect(voix.parle).toBe(false);
    reglages.sound = false; expect(voix.dire(p, "un")).toBe(0);
  });
});
