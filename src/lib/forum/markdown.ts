// Markdown restreint des messages du forum : gras, italique, code, listes, citations, liens.
// Aucun HTML saisi n'est interprété (il est affiché tel quel), pas d'images ni de titres.
// Double protection : rendu marked sans HTML brut, puis sanitize-html avec une liste blanche minimale.

import { Marked, type Tokens } from "marked";
import sanitizeHtml from "sanitize-html";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const forumMarked = new Marked({ gfm: true, breaks: true });
forumMarked.use({
  renderer: {
    // HTML saisi par le visiteur : affiché comme du texte, jamais interprété
    html(token: Tokens.HTML | Tokens.Tag) {
      const escaped = escapeHtml(token.text);
      return token.block ? `<p>${escaped.trim()}</p>\n` : escaped;
    },
    // Pas de titres dans un message : un paragraphe en gras
    heading({ tokens }: Tokens.Heading) {
      return `<p><strong>${this.parser.parseInline(tokens)}</strong></p>\n`;
    },
    // Pas d'images (traçage, contenu choquant) : le texte alternatif seulement
    image({ text }: Tokens.Image) {
      return escapeHtml(text);
    },
  },
});

const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "strong", "em", "del", "code", "pre", "ul", "ol", "li", "blockquote", "a"],
  allowedAttributes: { a: ["href", "rel"] },
  allowedSchemes: ["https", "http"],
  allowedSchemesAppliedToAttributes: ["href"],
  allowProtocolRelative: false,
  disallowedTagsMode: "escape",
  transformTags: {
    // Liens de contenu généré par les visiteurs : ni transmission de réputation, ni accès à la page d'origine
    a: (tagName, attribs) => ({
      tagName,
      attribs: { href: attribs.href ?? "", rel: "nofollow ugc noopener noreferrer" },
    }),
  },
};

export function renderForumMarkdown(body: string): string {
  const raw = forumMarked.parse(body, { async: false }) as string;
  // Lien dont l'adresse a été retirée (javascript:, data:…) : il ne reste que son texte
  return sanitizeHtml(raw, SANITIZE).replace(/<a rel="[^"]*">([\s\S]*?)<\/a>/g, "$1");
}

/** Texte brut d'un message (extraits, données structurées, e-mails) */
export function forumPlainText(body: string, max = 300): string {
  const text = sanitizeHtml(renderForumMarkdown(body), { allowedTags: [], allowedAttributes: {} })
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
