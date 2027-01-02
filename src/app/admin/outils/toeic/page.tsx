import type { Metadata } from "next";
import { PageOutil } from "../page-outil";
import { Toeic } from "./toeic";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "TOEIC", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PageOutil outil="toeic" titre="TOEIC" intro="S'entraîner au TOEIC Listening & Reading : tests chronométrés, exercices corrigés, vocabulaire et conseils.">
      {({ donnees, version, aujourdhui }) => <Toeic initial={donnees.toeic} version={version} aujourdhui={aujourdhui} />}
    </PageOutil>
  );
}
