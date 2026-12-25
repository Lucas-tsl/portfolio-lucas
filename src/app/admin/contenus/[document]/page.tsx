import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import competences from "../../../../../content/site/competences.json";
import cv from "../../../../../content/site/cv.json";
import faq from "../../../../../content/site/faq.json";
import formations from "../../../../../content/site/formations.json";
import outils from "../../../../../content/site/outils.json";
import parcours from "../../../../../content/site/parcours.json";
import profil from "../../../../../content/site/profil.json";
import projets from "../../../../../content/site/projets.json";
import { isAdmin } from "@/lib/admin-auth";
import type { Valeurs } from "@/lib/contenus/champs";
import { cheminDocument, documentParId } from "@/lib/contenus/documents";
import { historique, lireFichier, publicationActive, type Version } from "@/lib/contenus/github";
import { AdminShell } from "../../admin-shell";
import { lienVert } from "../../graphiques";
import { Editeur } from "../editeur";
import { EtatPublication } from "../etat";
import { Historique } from "../historique";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modifier un contenu",
  robots: { index: false, follow: false },
};

/** Version en ligne, montrée quand GitHub n'est pas joignable */
const EN_LIGNE: Record<string, Valeurs> = { competences, cv, faq, formations, outils, parcours, profil, projets };

/** La date de mise à jour (« maj ») est posée à la publication, elle ne se saisit pas */
function sansDate(contenu: Valeurs): Valeurs {
  const valeurs = { ...contenu };
  delete valeurs.maj;
  return valeurs;
}

type Props = { params: Promise<{ document: string }>; searchParams: Promise<{ version?: string }> };

export default async function DocumentPage({ params, searchParams }: Props) {
  if (!(await isAdmin())) redirect("/admin");
  const doc = documentParId((await params).document);
  if (!doc) notFound();
  const { version } = await searchParams;
  const ancienne = version && /^[0-9a-f]{40}$/.test(version) ? version : null;

  // On modifie toujours la dernière version de GitHub : celle du site en ligne peut avoir deux minutes de retard
  let depart = sansDate(EN_LIGNE[doc.id]);
  let sha: string | null = null;
  let versions: Version[] = [];
  if (publicationActive()) {
    try {
      const chemin = cheminDocument(doc.id);
      const [actuel, choisi, passe] = await Promise.all([lireFichier(chemin), ancienne ? lireFichier(chemin, ancienne) : null, historique(chemin)]);
      const lu = choisi ?? actuel;
      if (actuel && lu && (!ancienne || choisi)) {
        depart = sansDate(JSON.parse(lu.texte) as Valeurs);
        sha = actuel.sha;
        versions = passe;
      }
    } catch (error) {
      console.error("[contenus]", error);
    }
  }

  return (
    <AdminShell
      current="/admin/contenus"
      titre={doc.titre}
      intro={doc.description}
      actions={<a href={doc.page} target="_blank" rel="noopener" className={lienVert}>Voir la page →</a>}
    >
      {!sha && <EtatPublication probleme={publicationActive() ? "github" : "cle"} />}
      <Editeur
        key={`${sha}-${ancienne}`}
        champs={doc.champs}
        depart={depart}
        cible={{ type: "document", id: doc.id, sha: sha ?? "" }}
        page={doc.page}
        ancienne={Boolean(ancienne)}
        modifiable={Boolean(sha)}
      />
      <Historique versions={versions} base={`/admin/contenus/${doc.id}`} />
    </AdminShell>
  );
}
