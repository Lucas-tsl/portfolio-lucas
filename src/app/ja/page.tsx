import { metaAccueil, PageAccueil } from "@/components/pages/accueil";

export const metadata = metaAccueil("ja");

export default function Home() {
  return <PageAccueil langue="ja" />;
}
