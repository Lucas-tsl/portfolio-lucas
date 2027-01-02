import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rappels } from "./rappels";
import { TOEIC_VIDE, ajouterResultat, composer, entrainer, faiblesses, lireDonneesToeic, noter, paquet, points, score, type Lexique, type Serie } from "./toeic";
import { PARTIES, THEMES } from "./toeic/conseils";
import questions from "./toeic/questions.json";
import vocabulaire from "./toeic/vocabulaire.json";

const series = questions as unknown as Serie[];
const lexique = vocabulaire as unknown as Lexique;
const nombre = (s: Serie[]) => s.reduce((n, x) => n + x.questions.length, 0);
const justes = (s: Serie[]) => Object.fromEntries(s.flatMap((x) => x.questions.map((q, i) => [`${x.id}-${i}`, q.bonne])));

describe("questions du TOEIC", () => {
  it("ont toutes une réponse, une correction et leurs fichiers", () => {
    expect(new Set(series.map((s) => s.id)).size).toBe(series.length);
    for (const s of series) {
      expect(lireDonneesToeic({ resultats: [], cartes: {}, vues: [s.id] })!.vues, s.id).toEqual([s.id]);
      if (s.partie <= 4) expect(existsSync(`public/audio/toeic/${s.id}.mp3`), `${s.id} : lancer tools/toeic/voix.py`).toBe(true);
      if (s.partie === 1) expect(existsSync(`public/images/toeic/${s.image}.webp`), s.id).toBe(true);
      if (s.partie === 5) expect(Object.keys(THEMES)).toContain(s.theme);
      if (s.partie === 6) expect(s.texte!.match(/\[\d\]/g)).toEqual(["[1]", "[2]", "[3]", "[4]"]);
      for (const q of s.questions) {
        expect(q.choix, s.id).toHaveLength(s.partie === 2 ? 3 : 4);
        expect(new Set(q.choix).size, s.id).toBe(q.choix.length);
        expect(q.choix[q.bonne], s.id).toBeTruthy();
        expect(q.pourquoi.length, s.id).toBeGreaterThan(10);
      }
    }
  });
  it("n'ont pas d'audio inutile", () => {
    expect(readdirSync("public/audio/toeic").map((f) => f.replace(".mp3", "")).filter((id) => !series.some((s) => s.id === id))).toEqual([]);
  });
  it("ont un vocabulaire sans doublon", () => {
    const mots = lexique.flatMap((t) => t.mots);
    expect(new Set(mots.map(([m]) => m)).size).toBe(mots.length);
    expect(mots.every((m) => m.length === 3 && m.every(Boolean))).toBe(true);
  });
});

describe("tests blancs", () => {
  it("suivent le format officiel", () => {
    const complet = composer(series, "complet", []);
    expect(nombre(complet)).toBe(200);
    for (const [p, { nombre: n }] of Object.entries(PARTIES)) expect(nombre(complet.filter((s) => s.partie === Number(p))), p).toBe(n);
    expect(new Set(complet.map((s) => s.id)).size).toBe(complet.length);
    expect(nombre(composer(series, "demi", []))).toBe(100);
  });
  it("prennent d'abord ce qui n'a jamais été vu", () => {
    const vues = series.filter((s) => s.partie === 5).slice(10).map((s) => s.id);
    expect(entrainer(series, 5, 10, vues).some((s) => vues.includes(s.id))).toBe(false);
    expect(entrainer(series, 5, 10, [], "I").every((s) => s.theme === "I")).toBe(true);
  });
  it("estiment un score sur 990", () => {
    expect([0, 50, 100].map(points)).toEqual([5, 205, 495]);
    expect(score({ 1: [6, 6], 5: [30, 30] })).toEqual({ ecoute: 495, lecture: 495, total: 990 });
    expect(score({ 5: [30, 30] })).toBeNull();
  });
  it("gardent les erreurs jusqu'à une réussite entière", () => {
    const s = series.filter((x) => x.partie === 3).slice(0, 2);
    const r = { date: "2026-05-01", mode: "partie" as const, secondes: 60 };
    const rate = ajouterResultat(TOEIC_VIDE, s, { ...justes(s), [`${s[0].id}-1`]: undefined }, r);
    expect(rate.erreurs).toEqual([s[0].id]);
    expect(rate.resultats[0].parties).toEqual({ 3: [5, 6] });
    expect(faiblesses(rate.resultats)).toEqual([{ partie: 3, pct: 83, total: 6 }]);
    expect(ajouterResultat(rate, s, justes(s), r).erreurs).toEqual([]);
    expect(lireDonneesToeic(JSON.parse(JSON.stringify(rate)))).toEqual(rate);
  });
});

describe("cartes et données", () => {
  it("espace les révisions et limite les nouveaux mots", () => {
    expect(noter(undefined, true, "2026-05-01")).toEqual([1, "2026-05-02"]);
    expect(noter([2, "2026-05-01"], true, "2026-05-01")).toEqual([3, "2026-05-08"]);
    expect(noter([4, "2026-05-01"], false, "2026-05-01")).toEqual([0, "2026-05-01"]);
    expect(paquet(["a", "b", "c", "d"], { a: [1, "2026-05-01"], b: [1, "2026-05-09"] }, "2026-05-02", 1)).toEqual(["a", "c"]);
  });
  it("écarte les données invalides et rappelle l'examen", () => {
    expect(lireDonneesToeic({})).toBeNull();
    const d = lireDonneesToeic({ reglages: { examen: "2026-05-20" }, cartes: { a: [9, "2026-05-01"], b: [1, "2026-05-01"] }, resultats: [{ date: "2026-05-01", mode: "partie", secondes: 5, parties: { 5: [4, 3] } }], erreurs: ["<script>"] })!;
    expect([Object.keys(d.cartes), d.resultats, d.erreurs]).toEqual([["b"], [], []]);
    expect(rappels({ toeic: d }, "2026-05-01")).toEqual([{ date: "2026-05-20", titre: "Examen du TOEIC", page: "toeic" }]);
    expect(rappels({ toeic: d }, "2026-05-21")).toEqual([]);
  });
});
