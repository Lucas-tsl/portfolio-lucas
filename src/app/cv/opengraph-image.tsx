import { createOGPage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "CV — Lucas Troteseil";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return createOGPage({
    label: "CV",
    title: "Chef de projet\nData / IA & Dev Web",
    subtitle: "Groupe NOVI · Master Data & IA à Nexa Digital School · Bordeaux.",
  });
}
