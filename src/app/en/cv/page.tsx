import { metaCv, PageCv } from "@/components/pages/cv";

export const metadata = metaCv("en");

export default function CvPage() {
  return <PageCv langue="en" />;
}
