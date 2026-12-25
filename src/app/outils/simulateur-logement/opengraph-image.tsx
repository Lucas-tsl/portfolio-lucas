import { createOGPage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Simulateur logement : rester ou déménager ?";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return createOGPage({
    label: "Simulateur",
    title: "Rester\nou déménager ?",
    subtitle: "APL, prime d'activité et reste à vivre : comparez vos logements en quelques chiffres.",
  });
}
