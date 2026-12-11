import { createOGPage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Boîte à outils — les outils de Lucas Troteseil";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return createOGPage({
    label: "Boîte à outils",
    title: "Les outils que\nj'utilise vraiment",
    subtitle: "Développement, IA, SEO, extensions Chrome et WordPress : quand et comment je m'en sers.",
  });
}
