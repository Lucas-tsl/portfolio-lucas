import { Paragraphes } from "@/components/ui/texte-riche";
import { LEGAL } from "@/data/legal-data";
import { modif } from "@/lib/contenus/reperes";

const STYLES = {
  gras: "text-zinc-800 dark:text-zinc-200",
  lien: "underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100",
  paragraphe: "mt-3",
  liste: "mt-3 list-disc space-y-1.5 pl-5",
};

/** Mentions légales, confidentialité et accessibilité : même mise en page, textes dans content/site/legal.json */
export function PageLegale({ page }: { page: "mentions" | "confidentialite" | "accessibilite" }) {
  const { titre, intro, sections } = LEGAL[page];
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <h1 {...modif("legal", page, "titre")} className="titre titre-page text-zinc-950 dark:text-zinc-50">{titre}</h1>
      {intro && <p {...modif("legal", page, "intro")} className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">{intro}</p>}

      <div className="mt-10 space-y-10 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
        {sections.map((s) => (
          <section key={s.titre} {...modif("legal", page, ["sections", s.titre])}>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{s.titre}</h2>
            <Paragraphes texte={s.texte} styles={STYLES} />
          </section>
        ))}
      </div>
    </main>
  );
}
