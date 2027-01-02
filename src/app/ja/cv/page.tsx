import { metaCv, PageCv } from "@/components/pages/cv";

export const metadata = metaCv("ja");

export default function CvPage() {
  return <PageCv langue="ja" />;
}
