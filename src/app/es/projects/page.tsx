import { metaProjets, PageProjets } from "@/components/pages/projets";

export const metadata = metaProjets("es");

export default function ProjectsPage() {
  return <PageProjets langue="es" />;
}
