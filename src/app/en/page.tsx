import { metaAccueil, PageAccueil } from "@/components/pages/accueil";

export const metadata = metaAccueil("en");

export default function Home() {
  return <PageAccueil langue="en" />;
}
