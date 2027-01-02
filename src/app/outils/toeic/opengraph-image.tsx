import { createOGPage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Entraînement gratuit au TOEIC Listening & Reading";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return createOGPage({
    label: "Entraînement",
    title: "S'entraîner\nau TOEIC",
    subtitle: "Tests blancs chronométrés, questions corrigées et vocabulaire d'entreprise. Gratuit, sans compte.",
  });
}
