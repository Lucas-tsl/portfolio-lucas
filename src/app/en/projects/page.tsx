import { metaProjets, PageProjets } from "@/components/pages/projets";

export const metadata = metaProjets("en");

export default function ProjectsPage() {
  return <PageProjets langue="en" />;
}
