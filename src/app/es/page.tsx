import { metaAccueil, PageAccueil } from "@/components/pages/accueil";

export const metadata = metaAccueil("es");

export default function Home() {
  return <PageAccueil langue="es" />;
}
