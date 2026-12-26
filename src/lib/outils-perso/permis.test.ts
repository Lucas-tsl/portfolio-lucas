import { describe, expect, it } from "vitest";
import { heures, lireDonneesPermis, probleme, prochaineSeance } from "./permis";
import { rappels } from "./rappels";

// Planning fictif
const permis = lireDonneesPermis({
  seances: [
    { id: "c", date: "2026-05-12", debut: "08:00", fin: "12:00", type: "circulation" },
    { id: "a", date: "2026-05-04", debut: "13:30", fin: "15:00", type: "plateau" },
    { id: "b", date: "2026-05-05", debut: "10:00", fin: "12:00", type: "plateau", annulee: true },
    { id: "d", date: "2026-05-12", debut: "11:00", fin: "13:00", type: "plateau" },
    { id: "e", date: "2026-05-20", debut: "14:00", fin: "9h", type: "moto" },
  ],
  examens: [{ id: "x", epreuve: "code", date: "2026-05-08" }, { id: "y", epreuve: "plateau", date: "2026-05-01", resultat: "reussi" }],
})!;
const seance = (id: string) => permis.seances.find((s) => s.id === id)!;

describe("permis moto", () => {
  it("compte les heures faites et prévues, sans les séances annulées", () => {
    expect(heures(permis.seances, "2026-05-10")).toEqual({ faites: 1.5, prevues: 6 });
    expect(heures(permis.seances, "2026-05-10", "circulation")).toEqual({ faites: 0, prevues: 4 });
    expect(heures(permis.seances, "2026-05-04").faites).toBe(0); // le jour même, pas encore faite
  });
  it("trouve la prochaine séance", () => {
    expect(prochaineSeance(permis.seances, "2026-05-05")?.id).toBe("c");
    expect(prochaineSeance(permis.seances, "2026-06-01")).toBeNull();
  });
  it("signale les horaires impossibles et les séances qui se chevauchent", () => {
    expect(["a", "b", "c", "d", "e"].map((id) => probleme(seance(id), permis.seances))).toEqual([null, null, "Deux séances en même temps", "Deux séances en même temps", "Horaires à vérifier"]);
  });
  it("refuse une heure invalide et un type inconnu", () => {
    expect(seance("e")).toMatchObject({ fin: "", type: "plateau" });
    expect(lireDonneesPermis({ seances: [] })).toBeNull();
  });
  it("rappelle la prochaine séance et les examens sans résultat", () => {
    expect(rappels({ permis }, "2026-05-10").map((r) => [r.date, r.titre])).toEqual([
      ["2026-05-08", "Permis moto : examen, code moto"],
      ["2026-05-12", "Permis moto : circulation à 8 h"],
    ]);
  });
});
