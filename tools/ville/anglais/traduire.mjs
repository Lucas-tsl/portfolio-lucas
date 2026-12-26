// Traduction d'un texte, d'un fichier JSON, d'un module JavaScript ou d'une page HTML à partir d'un dictionnaire { français: anglais }.
// Le français reste la seule source : ce qui n'est pas dans le dictionnaire est laissé tel quel et signalé.
// Appelé par generer.mjs.
import ts from "typescript";

const FRANCAIS = /[àâçèêëîïôùûœ’«»]|é|\b(le|la|les|un|une|des|du|de|et|est|vous|votre|pour|dans|avec|sur|pas|par|qui|que|au|aux|ce|cette|ne|en|il|je|ma|mon)\b/i;
/** Un programme de carte graphique : ses commentaires sont en français, le visiteur ne les lit pas. */
const SHADER = /\bvec[234]\b|#include/;
/** Champs toujours affichés : un mot seul (« Audacieux ») y est signalé aussi, même s'il se dit pareil en anglais. */
const AFFICHES = /^(type|role|style|quand)$/;
/** Un texte qui a l'air d'être du français à lire, et non un identifiant, une couleur ou du code. */
export const semble = (t) => !SHADER.test(t) && /[a-zà-ÿ]{2}/i.test(t) && FRANCAIS.test(t) && /[ ’'éèêàçùœ]/i.test(t.trim());

export class Dictionnaire {
  constructor(mots, expressions = []) { this.mots = mots; this.regles = new Map(expressions.map(([fr, en]) => [String(fr), String(en)])); this.vus = new Set(); this.manque = new Map(); }
  /** Traduction, ou null. `lieu` : fichier. Une clé « fichier::texte » l'emporte sur « texte ». */
  lire(t, lieu, noter = true) {
    for (const c of [`${lieu}::${t}`, t]) if (Object.hasOwn(this.mots, c)) { this.vus.add(c); return this.mots[c]; }
    if (noter && semble(t)) { if (!this.manque.has(t)) this.manque.set(t, lieu); }
    return null;
  }
  /** Expression régulière. `noter` : signale celles qui contiennent des mots et n'ont pas de version anglaise. */
  regle(t, lieu, noter) {
    if (this.regles.has(t)) { this.vus.add(t); return this.regles.get(t); }
    if (noter && /[a-z]{3}/i.test(t.replace(/\\[a-z]|\\p\{\w+\}/gi, ""))) this.manque.set(t, lieu);
    return null;
  }
}

/** Remplace des morceaux de `src` : [{ de, a, par }], sans chevauchement. */
const poser = (src, L) => { let r = "", o = 0; for (const e of L.sort((x, y) => x.de - y.de)) { r += src.slice(o, e.de) + e.par; o = e.a; } return r + src.slice(o); };
const enGabarit = (t) => t.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");

/** Module JavaScript : seules les chaînes changent. Dans une chaîne à trous, {0}, {1}… sont les expressions, que l'anglais peut déplacer. */
export function code(src, dico, lieu, regles = false) {
  const S = ts.createSourceFile(lieu, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const morceaux = (de, a, noeuds) => { const L = []; noeuds.forEach((n) => visiter(n, L)); return poser(src.slice(de, a), L.map((e) => ({ ...e, de: e.de - de, a: e.a - de }))); };
  function visiter(n, L) {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) return;
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const v = dico.lire(n.text, lieu);
      if (v !== null) L.push({ de: n.getStart(), a: n.end, par: ts.isStringLiteral(n) ? JSON.stringify(v) : "`" + enGabarit(v) + "`" });
      return;
    }
    if (ts.isRegularExpressionLiteral(n)) { const v = dico.regle(n.text, lieu, regles); if (v !== null) L.push({ de: n.getStart(), a: n.end, par: v }); return; }
    if (ts.isTemplateExpression(n)) {
      const cle = n.head.text + n.templateSpans.map((s, i) => `{${i}}${s.literal.text}`).join(""), v = dico.lire(cle, lieu);
      if (v !== null) {
        const E = n.templateSpans.map((s) => morceaux(s.expression.getStart(), s.expression.end, [s.expression]));
        for (const [, i] of v.matchAll(/\{(\d+)\}/g)) if (!E[i]) throw new Error(`${lieu} : {${i}} n'existe pas dans « ${cle} »`);
        L.push({ de: n.getStart(), a: n.end, par: "`" + v.split(/(\{\d+\})/).map((t) => (/^\{\d+\}$/.test(t) ? "${" + E[t.slice(1, -1)] + "}" : enGabarit(t))).join("") + "`" });
        return;
      }
    }
    ts.forEachChild(n, (k) => visiter(k, L));
  }
  return morceaux(0, src.length, [S]);
}

const EN_LIGNE = "b|strong|i|em|kbd|a|small|br|code|sup|u", ATTRIBUTS = /\b(aria-label|title|placeholder|alt|data-info|content)="([^"]*)"/g;
const entites = (t) => t.replace(/&nbsp;/g, "\u00a0").replace(/&amp;/g, "&");
/** Page HTML. Une phrase garde ses balises en ligne, écrites <1>, <2>… dans la clé. */
export function page(src, dico, lieu) {
  const blocs = src.split(/(<!--[\s\S]*?-->|<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>)/);
  return blocs.map((b, k) => {
    if (k % 2) {
      const m = /^(<script[^>]*>)([\s\S]*)(<\/script>)$/.exec(b);
      return m && !/json|importmap|src=/.test(m[1]) ? m[1] + code(m[2], dico, lieu) + m[3] : b;
    }
    const attributs = (t) => t.replace(ATTRIBUTS, (tout, a, v) => { const r = v ? dico.lire(entites(v), lieu) : null; return r === null ? tout : `${a}="${r.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`; });
    return b.split(new RegExp(`(<(?!/?(?:${EN_LIGNE})\\b)[^>]*>)`)).map((t, i) => {
      if (i % 2) return attributs(t);
      const balises = [], cle = entites(t).replace(/<[^>]*>/g, (x) => `<${balises.push(attributs(x))}>`), [, avant, milieu, apres] = /^(\s*)([\s\S]*?)(\s*)$/.exec(cle);
      const texte = milieu.replace(/\s+/g, " "), v = milieu ? dico.lire(texte, lieu) : null;
      if (v === null && /[a-zà-ÿ]{3}[^<>]*[ (][a-zà-ÿ]{3}/i.test(texte)) dico.manque.set(texte, lieu);   // la page n'affiche que du texte à lire : tout y est signalé, français reconnu ou non
      const rendre = (x) => x.replace(/&(?!\w+;)/g, "&amp;").replace(/<(\d+)>/g, (_, n) => balises[n - 1]);
      return v === null ? rendre(cle) : avant + rendre(v) + apres;
    }).join("");
  }).join("");
}

/** Données : toutes les chaînes, sauf les champs de `sauf` (noms des produits, adresses…). Les clés de `cles` sont traduites aussi. */
export function donnees(o, dico, lieu, { sauf = [], cles = [] } = {}, champ = "") {
  // une fiche de produit se traduit ligne par ligne : la plupart des lignes servent à plusieurs produits
  if (typeof o === "string" && AFFICHES.test(champ) && dico.lire(o, lieu) === null) dico.manque.set(o, lieu);
  if (typeof o === "string") return dico.lire(o, lieu, !o.includes("\n")) ?? (o.includes("\n") ? o.split("\n").map((l) => (l ? dico.lire(l, lieu) ?? l : l)).join("\n") : o);
  if (Array.isArray(o)) return o.map((x) => donnees(x, dico, lieu, { sauf, cles }, champ));
  if (!o || typeof o !== "object") return o;
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [cles.includes(champ) ? dico.lire(k, lieu, false) ?? k : k, sauf.includes(k) ? v : donnees(v, dico, lieu, { sauf, cles }, /^(senteurs|physiomins|jozz|pureden)$/.test(k) ? champ : k)]));
}
