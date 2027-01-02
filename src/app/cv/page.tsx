import { metaCv, PageCv } from "@/components/pages/cv";

export const metadata = metaCv("fr");

export default function CvPage() {
  return <PageCv langue="fr" />;
}
