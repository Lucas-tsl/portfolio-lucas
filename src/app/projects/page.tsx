import { metaProjets, PageProjets } from "@/components/pages/projets";

export const metadata = metaProjets("fr");

export default function ProjectsPage() {
  return <PageProjets langue="fr" />;
}
