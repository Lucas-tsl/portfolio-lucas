import type { Metadata } from "next";
import { metaProjet, PageProjet, parametresProjets } from "@/components/pages/projet";

type Props = { params: Promise<{ slug: string }> };

// Projet inconnu : page 404 du build, sans calcul dans le Worker
export const dynamicParams = false;
export const generateStaticParams = parametresProjets;

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => metaProjet((await params).slug, "en");

export default async function ProjectDetailPage({ params }: Props) {
  return PageProjet({ slug: (await params).slug, langue: "en" });
}
