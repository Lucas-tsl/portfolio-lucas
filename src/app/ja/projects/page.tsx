import { metaProjets, PageProjets } from "@/components/pages/projets";

export const metadata = metaProjets("ja");

export default function ProjectsPage() {
  return <PageProjets langue="ja" />;
}
