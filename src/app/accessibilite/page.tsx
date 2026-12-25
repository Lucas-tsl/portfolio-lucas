import { PageLegale } from "@/components/sections/page-legale";

export const metadata = {
  title: "Déclaration d'accessibilité",
  description: "Déclaration d'accessibilité du portfolio lucas-troteseil.fr conformément au RGAA 4.1.2.",
  alternates: { canonical: "/accessibilite" },
};

export default function AccessibilitePage() {
  return <PageLegale page="accessibilite" />;
}
