import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { CHAMPS_ARTICLE, SLUG_ARTICLE, cheminArticle, lireArticle } from "@/lib/contenus/articles";
import type { Valeurs } from "@/lib/contenus/champs";
import { historique, lireFichier, publicationActive, type Fichier, type Version } from "@/lib/contenus/github";
import { AdminShell } from "../../../admin-shell";
import { lienVert } from "../../../graphiques";
import { Editeur } from "../../editeur";
import { EtatPublication } from "../../etat";
import { Historique } from "../../historique";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modifier un article",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ version?: string }> };

export default async function ArticlePage({ params, searchParams }: Props) {
  if (!(await isAdmin())) redirect("/admin");
  const { slug } = await params;
  if (!SLUG_ARTICLE.test(slug)) notFound();
  const nouveau = slug === "nouveau";
  const { version } = await searchParams;
  const ancienne = !nouveau && version && /^[0-9a-f]{40}$/.test(version) ? version : null;

  let depart: Valeurs | null = nouveau ? { publishedAt: new Date().toISOString().slice(0, 10) } : null;
  let actuel: Fichier | null = null;
  let versions: Version[] = [];
  let absent = false;
  if (!nouveau && publicationActive()) {
    try {
      const chemin = cheminArticle(slug);
      const [fichier, choisi, passe] = await Promise.all([lireFichier(chemin), ancienne ? lireFichier(chemin, ancienne) : null, historique(chemin)]);
      actuel = fichier;
      absent = !fichier;
      const lu = ancienne ? choisi : fichier;
      if (lu) depart = lireArticle(lu.texte).valeurs;
      versions = passe;
    } catch (error) {
      console.error("[contenus]", error);
    }
  }
  if (absent) notFound();

  return (
    <AdminShell
      current="/admin/contenus"
      titre={nouveau ? "Nouvel article" : String(depart?.title ?? "Article")}
      intro={nouveau ? "Il sera visible sur le blog dès la publication." : undefined}
      actions={nouveau ? undefined : <a href={`/blog/${slug}`} target="_blank" rel="noopener" className={lienVert}>Voir l&apos;article →</a>}
    >
      {!publicationActive() ? <EtatPublication probleme="cle" /> : !depart && <EtatPublication probleme="github" />}
      {depart && (
        <Editeur
          key={`${actuel?.sha}-${ancienne}`}
          champs={CHAMPS_ARTICLE}
          depart={depart}
          cible={{ type: "article", slug: nouveau ? null : slug, sha: actuel?.sha ?? null }}
          page={`/blog/${slug}`}
          ancienne={Boolean(ancienne)}
          modifiable={publicationActive()}
        />
      )}
      <Historique versions={versions} base={`/admin/contenus/articles/${slug}`} />
    </AdminShell>
  );
}
