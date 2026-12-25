// @vitest-environment node
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
// @ts-expect-error pdfkit est livré sans types
import PDFDocument from "pdfkit";
import { describe, expect, it } from "vitest";
import { lireBulletins, type Morceau } from "./fiche-pdf";

// Fiches entièrement fictives. Chaque ligne : hauteur sur la page, puis [abscisse, texte].
type Page = [number, ...[number, string][]][];

async function lire(...pages: Page[]) {
  const doc = new PDFDocument({ autoFirstPage: false });
  const blocs: Buffer[] = [];
  const fini = new Promise<void>((r) => doc.on("data", (b: Buffer) => blocs.push(b)).on("end", () => r()));
  for (const page of pages) {
    doc.addPage({ size: "A4", margin: 0 }).fontSize(8);
    for (const [y, ...cellules] of page) for (const [x, texte] of cellules) doc.text(texte, x, y, { lineBreak: false });
  }
  doc.end();
  await fini;
  const pdf = await getDocument({ data: new Uint8Array(Buffer.concat(blocs)), verbosity: 0 }).promise;
  const morceaux: Morceau[][] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const { items } = await (await pdf.getPage(n)).getTextContent();
    morceaux.push(items.flatMap((i) => ("str" in i ? [{ texte: i.str, x: i.transform[4], y: i.transform[5], largeur: i.width, hauteur: i.height }] : [])));
  }
  return lireBulletins(morceaux);
}

const officiel = (periode: string): Page => [
  [30, [30, "Exemple SARL"], [300, "BULLETIN DE PAIE"]],
  [45, [30, "Date d'embauche : 02/09/2024"], [300, `Période du ${periode}`]],
  [55, [30, "N° de Sécurité sociale 1 00 01 99 999 999 99"], [300, "Paiement le 05/12/2026"]],
  [80, [200, "Base"], [260, "Taux"], [320, "Part salarié"], [440, "Part employeur"]],
  [95, [30, "Salaire de base"], [200, "151,67"], [260, "12,3100"], [320, "1 867,06"]],
  [110, [30, "Salaire brut"], [320, "1 867,06"]],
  [125, [30, "Complémentaire santé"], [320, "21,50"], [440, "21,50"]],
  [140, [30, "Versement mobilité"], [440, "37,34"]],
  [155, [30, "Titres-restaurant"], [200, "18,00"], [260, "4,00"], [320, "72,00"]],
  [170, [30, "Remboursement transport"], [200, "60,00"], [260, "50,00 %"], [320, "30,00"]],
  [200, [30, "Montant net social"], [320, "1 700,10"]],
  [215, [30, "Net à payer avant impôt sur le revenu"], [320, "1 636,60"]],
  [230, [200, "Base"], [260, "Taux"], [320, "Montant"], [440, "Cumul annuel"]],
  [245, [30, "Impôt sur le revenu prélevé à la source"], [200, "1 720,00"], [260, "2,00 %"], [320, "34,40"], [440, "310,00"]],
  [260, [30, "Net payé"], [320, "1 602,20 €"]],
  [300, [30, "Cumuls"], [120, "Brut"], [200, "Net imposable"]],
  [312, [120, "20 100,00"], [200, "18 000,00"]],
  [340, [30, "Solde"], [120, "12,50"]],
];

describe("lecture d'une fiche de paie en PDF", () => {
  it("lit le modèle officiel sans confondre salarié, employeur et cumuls", async () => {
    const [f, ...reste] = await lire(officiel("01/11/2026 au 30/11/2026"));
    expect(reste).toHaveLength(0);
    expect(f.valeurs).toEqual({ mois: "2026-11", brut: 1867.06, heures: 151.67, netSocial: 1700.1, remboursements: 30, retenues: 93.5, netAvantImpot: 1636.6, impot: 34.4, netPaye: 1602.2, conges: 12.5, note: "" });
    expect(f.douteux).toEqual([]);
    expect(f.absence).toBe(false);
    expect(JSON.stringify(f)).not.toContain("999");
  });

  it("lit les montants placés sous leur libellé, et l'impôt absent", async () => {
    const [f] = await lire([
      [30, [30, "Fiche de paie de décembre 2025"]],
      [100, [30, "Salaire brut"], [150, "Net à payer avant impôt"], [320, "Net payé"]],
      [114, [30, "1.100,50"], [150, "1.090,00"], [320, "1.090,00"]],
      [140, [30, "Absence injustifiée"], [200, "7,00"], [260, "7,25"], [320, "-50,75"]],
    ]);
    expect(f.valeurs).toMatchObject({ mois: "2025-12", brut: 1100.5, netAvantImpot: 1090, impot: 0, netPaye: 1090 });
    expect(f.absence).toBe(true);
    expect(f.sources.heures).toBeUndefined();
  });

  it("signale les montants qui ne tombent pas juste ensemble", async () => {
    const [f] = await lire([
      [30, [30, "Période : 03/2026"]],
      [60, [30, "Total brut"], [200, "1 500,00"], [300, "4 500,00"]],
      [75, [30, "Net à payer avant impôt"], [200, "1 400,00"]],
      [90, [30, "Impôt sur le revenu"], [200, "10,00"]],
      [105, [30, "Net payé"], [200, "1 380,00"]],
    ]);
    expect(f.valeurs.mois).toBe("2026-03");
    expect([...f.douteux].sort()).toEqual(["brut", "impot", "netAvantImpot", "netPaye"]);
  });

  it("sépare les mois réunis dans un même PDF, sans couper une fiche de deux pages", async () => {
    const octobre = officiel("01/10/2026 au 31/10/2026");
    const fiches = await lire(octobre.slice(0, 7), octobre.slice(7), officiel("01/11/2026 au 30/11/2026"));
    expect(fiches.map((f) => [f.valeurs.mois, f.valeurs.netPaye])).toEqual([["2026-10", 1602.2], ["2026-11", 1602.2]]);
  });

  it("ne tire rien d'un document qui n'est pas une fiche de paie", async () => {
    expect(await lire([[30, [30, "Facture de novembre 2026"]], [60, [30, "Total TTC"], [200, "120,00"]]])).toEqual([]);
  });
});
