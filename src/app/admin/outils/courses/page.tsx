import type { Metadata } from "next";
import { PageOutil } from "../page-outil";
import { Courses } from "./courses";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Courses", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PageOutil outil="courses" titre="Courses" intro="Les repas d'une semaine, matin, midi en boîte et soir, puis la liste des articles à prendre au drive.">
      {({ donnees, version, aujourdhui }) => <Courses initial={donnees.courses} version={version} aujourdhui={aujourdhui} />}
    </PageOutil>
  );
}
