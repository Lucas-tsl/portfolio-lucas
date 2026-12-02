import { createOGPage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Formations gratuites — Lucas Troteseil";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return createOGPage({
    label: "Formations gratuites",
    title: "WordPress, SEO\n& IA appliquée",
    subtitle: "Pour indépendants, associations, TPE et PME. À distance ou en présentiel à Bordeaux.",
  });
}
