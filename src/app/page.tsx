import { metaAccueil, PageAccueil } from "@/components/pages/accueil";

export const metadata = metaAccueil("fr");

export default function Home() {
  return <PageAccueil langue="fr" />;
}
