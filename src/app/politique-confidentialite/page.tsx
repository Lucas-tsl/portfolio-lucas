import { PageLegale } from "@/components/sections/page-legale";

export const metadata = {
  title: "Politique de confidentialité",
  description: "Politique de confidentialité et traitement des données personnelles.",
  alternates: { canonical: "/politique-confidentialite" },
};

export default function PolitiqueConfidentialitePage() {
  return <PageLegale page="confidentialite" />;
}
