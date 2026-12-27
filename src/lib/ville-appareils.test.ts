import { describe, expect, it } from "vitest";
import { choix, contraintes, demander, NEUF, trier } from "../../public/ville/js/appareils.js";

const d = (kind: string, deviceId: string, label: string) => ({ kind, deviceId, label });
const tous = [d("audioinput", "default", "Par défaut - Casque USB"), d("audioinput", "a", "Casque USB"), d("audioinput", "b", "Webcam"), d("audiooutput", "communications", "Casque USB"), d("audiooutput", "s", "Casque USB")];

describe("appareils branchés", () => {
  it("sépare micros et sorties, sans les doublons de Chrome", () => {
    expect(trier(tous, "audioinput")).toEqual([{ id: "a", nom: "Casque USB" }, { id: "b", nom: "Webcam" }]);
    expect(trier(tous, "audiooutput")).toEqual([{ id: "s", nom: "Casque USB" }]);
  });
  it("ne montre rien tant que le navigateur cache les noms", () => expect(trier([d("audioinput", "", "")], "audioinput")).toEqual([]));
  it("garde le choix enregistré quand l'appareil est débranché", () => {
    const L = trier(tous, "audioinput");
    expect(choix(L, "z", "Micro-cravate", true).at(-1)).toEqual({ id: "z", nom: "Micro-cravate (débranché)" });
    expect(choix([], "z", "Micro-cravate", false).at(-1)).toEqual({ id: "z", nom: "Micro-cravate" });
    expect(choix(L, "a", "Casque USB", true)).toHaveLength(3);
  });
});

describe("demande du micro", () => {
  it("laisse le navigateur choisir par défaut", () => expect(contraintes(NEUF)).toEqual({ echoCancellation: true, noiseSuppression: true, autoGainControl: true }));
  it("ouvre le micro choisi, et celui par défaut s'il est débranché", async () => {
    const r = { ...NEUF, micId: "a", micBruit: false }, vues: MediaStreamConstraints[] = [];
    const micro = (erreur?: string) => ({ getUserMedia: async (c: MediaStreamConstraints) => { vues.push(c); if (erreur && vues.length === 1) throw Object.assign(new Error(), { name: erreur }); return "flux"; } });
    await demander(micro() as never, r, { channelCount: 1 });
    expect(vues).toMatchObject([{ audio: { deviceId: { exact: "a" }, noiseSuppression: false, channelCount: 1 } }]);
    vues.length = 0;
    expect(await demander(micro("OverconstrainedError") as never, r)).toBe("flux");
    expect(vues[1].audio).not.toHaveProperty("deviceId");
    vues.length = 0;
    await expect(demander(micro("NotAllowedError") as never, r)).rejects.toThrow();
    expect(vues).toHaveLength(1);
  });
});
