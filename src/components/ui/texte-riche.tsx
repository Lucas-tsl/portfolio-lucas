import Link from "@/i18n/lien";
import type { ReactNode } from "react";
import { T } from "@/i18n/contexte";

// Texte de content/site avec un peu de mise en forme : **gras**, *italique*, `code`, [texte](lien), retour à la ligne.
// Tout le reste s'affiche tel quel : aucun HTML n'est lu, un texte modifié dans l'admin ne peut rien injecter.

export type Styles = { gras?: string; italique?: string; lien?: string; /** Liste entière */ liste?: string; paragraphe?: string };

/** Lien pointillé, dans la couleur du texte */
export const LIEN_DISCRET =
  "underline decoration-dotted decoration-zinc-300 underline-offset-2 transition-colors hover:decoration-zinc-500 dark:decoration-zinc-600 dark:hover:decoration-zinc-400";

const MOTIF = /\*\*(.+?)\*\*|\*(.+?)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|(\n)/g;
const LIEN_SUR = /^(https:\/\/|mailto:|#|\/(?!\/))/;
/** Pages statiques hors de Next.js : lien classique */
const HORS_NEXT = /^\/(ville|essayage)(\/|\?|$)/;

/** Remplace {nom} par sa valeur : un nombre calculé reste juste quand le texte autour change */
export const remplir = (texte: string, valeurs: Record<string, string | number>) =>
  texte.replace(/\{(\w+)\}/g, (tout, nom: string) => (nom in valeurs ? String(valeurs[nom]) : tout));

function Lien({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  if (href.startsWith("/") && !HORS_NEXT.test(href)) return <Link href={href} className={className}>{children}</Link>;
  if (!href.startsWith("https://")) return <a href={href} className={className}>{children}</a>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> <T>(nouvel onglet)</T></span>
    </a>
  );
}

/** À placer dans un titre, un paragraphe ou un élément de liste */
export function Riche({ texte, styles = {} }: { texte: string; styles?: Styles }): ReactNode {
  const morceaux: ReactNode[] = [];
  let fin = 0;
  for (const m of texte.matchAll(MOTIF)) {
    const [tout, gras, italique, code, libelle, href, saut] = m;
    if (href && !LIEN_SUR.test(href)) continue;
    morceaux.push(texte.slice(fin, m.index));
    const key = m.index;
    if (gras) morceaux.push(<strong key={key} className={styles.gras}><Riche texte={gras} styles={styles} /></strong>);
    else if (italique) morceaux.push(<em key={key} className={styles.italique}><Riche texte={italique} styles={styles} /></em>);
    else if (code) morceaux.push(<code key={key} className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">{code}</code>);
    else if (href) morceaux.push(<Lien key={key} href={href} className={styles.lien}>{libelle}</Lien>);
    else if (saut) morceaux.push(<br key={key} />);
    fin = m.index + tout.length;
  }
  morceaux.push(texte.slice(fin));
  return morceaux;
}

/** Plusieurs paragraphes, séparés par une ligne vide ; une suite de lignes « - » fait une liste. `{#nom}` en tête de paragraphe : ancre de lien. */
export function Paragraphes({ texte, styles = {} }: { texte: string; styles?: Styles }) {
  return texte.trim().split(/\n{2,}/).map((bloc, i) => {
    if (bloc.startsWith("- ")) {
      return (
        <ul key={i} className={styles.liste}>
          {bloc.slice(2).split(/\n- /).map((l, j) => <li key={j}><Riche texte={l.replace(/\n +/g, "\n")} styles={styles} /></li>)}
        </ul>
      );
    }
    const [, ancre, reste] = /^\{#([\w-]+)\}\s*([\s\S]*)$/.exec(bloc) ?? [];
    return (
      <p key={i} id={ancre} className={`${styles.paragraphe ?? ""}${ancre ? " scroll-mt-24" : ""}` || undefined}>
        <Riche texte={reste ?? bloc} styles={styles} />
      </p>
    );
  });
}
