import { marked, Renderer } from "marked";
import { markedHighlight } from "marked-highlight";
import hljs from "highlight.js/lib/common";
import sanitizeHtml from "sanitize-html";
import type { Tailles } from "@/lib/images-articles";

// Inject id attributes on h2/h3 so the TOC can link to them
const renderer = new Renderer();
renderer.heading = function ({ text, depth }) {
  if (depth === 2 || depth === 3) {
    const id = text
      .replace(/<[^>]+>/g, "")
      .replace(/[*_`~]/g, "")
      .trim()
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
    return `<h${depth} id="${id}">${text}</h${depth}>\n`;
  }
  return `<h${depth}>${text}</h${depth}>\n`;
};

marked.use(
  markedHighlight({
    langPrefix: "hljs language-",
    highlight(code, lang) {
      const language = hljs.getLanguage(lang) ? lang : "plaintext";
      return hljs.highlight(code, { language }).value;
    },
  }),
);

marked.setOptions({ gfm: true, breaks: true });

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    ...sanitizeHtml.defaults.allowedTags,
    "img", "h1", "h2", "h3", "h4", "h5", "h6",
    "details", "summary", "mark", "del", "ins", "audio",
  ],
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    a: ["href", "name", "target", "rel"],
    img: ["src", "alt", "title", "width", "height", "loading"],
    audio: ["src", "controls", "preload", "aria-label"],
    code: ["class"],
    pre: ["class"],
    "*": ["id", "class"],
  },
  allowedSchemes: ["https", "http", "mailto"],
};

/** Markdown → HTML nettoyé. Sert aussi à l'aperçu des articles dans /admin. */
export function renderMarkdown(body: string, tailles: Tailles = {}): string {
  const raw = marked.parse(body, { renderer }) as string;
  // Blocs de code qui débordent : atteignables au clavier pour les faire défiler
  return sanitizeHtml(raw, SANITIZE_OPTIONS)
    .replace(/<pre(?=[ >])/g, '<pre tabindex="0"')
    // Images chargées à l'approche ; leur taille réserve la place, donc le texte ne saute pas
    .replace(/<img src="([^"]+)"/g, (img, src: string) => {
      const t = tailles[src];
      return t ? `${img} loading="lazy" width="${t.width}" height="${t.height}"` : img;
    });
}

export function MarkdownReader({
  title,
  summary,
  body,
  metadata,
  naked = false,
  tailles,
}: {
  title: string;
  summary?: string;
  body: string;
  metadata: Array<[string, string | string[] | undefined]>;
  naked?: boolean;
  tailles?: Tailles;
}) {
  const htmlBody = renderMarkdown(body, tailles);

  const content = (
    <>
      {metadata.length ? (
        <div className="flex flex-wrap gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {metadata.map(([label, value]) =>
            value ? (
              <span key={label} className="rounded-full bg-zinc-100 px-3 py-1 dark:bg-zinc-800">
                <span className="font-semibold">{label}: </span>
                {Array.isArray(value) ? value.join(", ") : value}
              </span>
            ) : null,
          )}
        </div>
      ) : null}
      {title ? <h2 className="titre titre-section mt-4 text-zinc-950 dark:text-zinc-50">{title}</h2> : null}
      {summary ? <p className="mt-3 text-lg leading-7 text-zinc-600 dark:text-zinc-400">{summary}</p> : null}
      <div
        className="markdown-body mt-6 [&_:is(h2,h3)]:scroll-mt-24"
        dangerouslySetInnerHTML={{ __html: htmlBody }}
      />
    </>
  );

  if (naked) {
    return <article>{content}</article>;
  }

  return (
    <article className="mt-10 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {content}
    </article>
  );
}
