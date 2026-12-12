import type { ProjectPreview, ProjectPreviewClip } from "@/types/portfolio.types";

/** Choisit la variante saisonnière si la date tombe dans sa période (bornes incluses, nouvel an possible) */
export function pickClip(preview: ProjectPreview, date: Date): ProjectPreviewClip {
  const s = preview.seasonal;
  if (!s) return preview.clip;
  const md = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const inside = s.from <= s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to;
  return inside ? s : preview.clip;
}
