import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { CHAMPS_ARTICLE, SLUG_ARTICLE, cheminArticle, lireArticle } from "@/lib/contenus/articles";
import { lireBrouillon, type Brouillon } from "@/lib/contenus/brouillons";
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
  let brouillon: Brouillon | null = null;
  if (!nouveau && publicationActive()) {
    try {
      const chemin = cheminArticle(slug);
      const [fichier, choisi, passe, garde] = await Promise.all([lireFichier(chemin), ancienne ? lireFichier(chemin, ancienne) : null, historique(chemin), ancienne ? null : lireBrouillon(slug)]);
      actuel = fichier;
      brouillon = garde;
      absent = !fichier && !garde;
      const lu = ancienne ? choisi : fichier;
      if (garde) depart = garde.valeurs;
      else if (lu) depart = lireArticle(lu.texte).valeurs;
      versions = passe;
    } catch (error) {
      console.error("[contenus]", error);
    }
  }
  if (absent) notFound();
  // Jamais publié : seul le brouillon existe
  const inedit = nouveau || (brouillon !== null && !actuel);
  const depasse = brouillon !== null && brouillon.base !== (actuel?.sha ?? null);

  return (
    <AdminShell
      current="/admin/contenus"
      titre={nouveau ? "Nouvel article" : String(depart?.title ?? "Article")}
      intro={inedit ? "Il sera visible sur le blog dès la publication." : undefined}
      actions={inedit ? undefined : <a href={`/blog/${slug}`} target="_blank" rel="noopener" className={lienVert}>Voir l&apos;article →</a>}
    >
      {!publicationActive() ? <EtatPublication probleme="cle" /> : !depart && <EtatPublication probleme="github" />}
      {depasse && (
        <p role="status" className="mt-6 max-w-3xl rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          L&apos;article a été publié ou modifié depuis ce brouillon. Pour ne rien écraser, copier ce qui est à garder, supprimer le brouillon, puis reprendre l&apos;article en ligne.
        </p>
      )}
      {depart && (
        <Editeur
          key={`${actuel?.sha}-${ancienne}-${brouillon?.date}`}
          champs={CHAMPS_ARTICLE}
          depart={depart}
          cible={{ type: "article", slug: inedit ? null : slug, sha: brouillon ? brouillon.base : (actuel?.sha ?? null) }}
          brouillon={brouillon ?? undefined}
          adresseDepart={brouillon && inedit ? slug : undefined}
          page={`/blog/${slug}`}
          ancienne={Boolean(ancienne)}
          modifiable={publicationActive()}
        />
      )}
      <Historique versions={versions} base={`/admin/contenus/articles/${slug}`} />
    </AdminShell>
  );
}
