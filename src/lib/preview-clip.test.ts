import { describe, expect, it } from "vitest";
import { pickClip } from "./preview-clip";
import type { ProjectPreview } from "@/types/portfolio.types";

const preview: ProjectPreview = {
  alt: "",
  caption: "",
  width: 960,
  height: 540,
  clip: { src: "hiver.mp4", poster: "hiver" },
  seasonal: { from: "12-01", to: "01-06", src: "noel.mp4", poster: "noel" },
};
const at = (iso: string) => new Date(`${iso}T12:00:00`);

describe("pickClip (vidéo saisonnière de la page projet)", () => {
  it("montre Noël du 1er décembre au 6 janvier inclus, à cheval sur le nouvel an", () => {
    expect(pickClip(preview, at("2026-12-01")).src).toBe("noel.mp4");
    expect(pickClip(preview, at("2026-12-31")).src).toBe("noel.mp4");
    expect(pickClip(preview, at("2027-01-06")).src).toBe("noel.mp4");
  });

  it("montre l'hiver le reste de l'année", () => {
    expect(pickClip(preview, at("2027-01-07")).src).toBe("hiver.mp4");
    expect(pickClip(preview, at("2026-11-30")).src).toBe("hiver.mp4");
    expect(pickClip(preview, at("2026-07-14")).src).toBe("hiver.mp4");
  });

  it("gère une période dans la même année et l'absence de variante", () => {
    const summer = { ...preview, seasonal: { ...preview.seasonal!, from: "06-01", to: "08-31" } };
    expect(pickClip(summer, at("2026-07-14")).src).toBe("noel.mp4");
    expect(pickClip(summer, at("2026-12-24")).src).toBe("hiver.mp4");
    expect(pickClip({ ...preview, seasonal: undefined }, at("2026-12-24")).src).toBe("hiver.mp4");
  });
});
