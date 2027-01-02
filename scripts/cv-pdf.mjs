#!/usr/bin/env node
// public/cv.pdf et ses traductions cv-en.pdf, cv-ja.pdf et cv-es.pdf, créés avant chaque build à partir de content/site/cv.json
// et de content/traductions : même mise en page que la feuille de /cv (src/app/cv/cv.module.css).
// Toujours une seule page A4 : si le texte s'allonge, tout rapetisse légèrement.
// Un seul CV : node scripts/cv-pdf.mjs [fichier] [langue]
import { createWriteStream, existsSync, readFileSync } from "node:fs";
import { pipeline } from "node:stream/promises";
import path from "node:path";
import PDFDocument from "pdfkit";

const LOCALES = { fr: "fr-FR", en: "en", ja: "ja", es: "es" };
const [, , fichier, langueDemandee] = process.argv;
if (!fichier) for (const l of Object.keys(LOCALES)) await creer(l, l === "fr" ? "public/cv.pdf" : `public/cv-${l}.pdf`);
else await creer(langueDemandee ?? "fr", fichier);

async function creer(langue, SORTIE) {
  const SITE = "https://lucas-troteseil.fr";
  const lire = (nom) => JSON.parse(readFileSync(`content/${nom}.json`, "utf8"));
  // Une phrase sans traduction reste en français, comme sur le site
  const dico = langue === "fr" ? {} : { ...lire(`traductions/${langue}`), ...lire(`traductions/cv-${langue}`) };
  const t = (v) => (typeof v === "string" ? dico[v] ?? v : Array.isArray(v) ? v.map(t) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([c, x]) => [c, t(x)])) : v);
  const cv = t(lire("site/cv"));
  const profile = lire("site/profil").profil;
  const japonais = langue === "ja";

  const mm = 72 / 25.4;
  const LARGEUR = 210 * mm, HAUTEUR = 297 * mm;
  const HAUT = 11 * mm, BAS = 10 * mm, GAUCHE = 14 * mm, DROITE = LARGEUR - 16 * mm;
  const TEXTE = GAUCHE + 37 * mm, LARGE = DROITE - TEXTE;
  const VERT = "#047857", NOIR = "#09090b";

  const doc = new PDFDocument({
    size: "A4", margin: 0, lang: LOCALES[langue], tagged: true, displayTitle: true, pdfVersion: "1.7",
    info: { Title: t(`CV de ${profile.name}`), Author: profile.name, Subject: cv.role, CreationDate: new Date(`${cv.maj}T12:00:00Z`) },
  });
  const geist = "node_modules/geist/dist/fonts/geist-sans";
  if (!existsSync(geist)) throw new Error("Police Geist introuvable : npm install");
  // Geist n'a pas les caractères japonais : Noto Sans JP, réduite aux kanji courants
  doc.registerFont("normal", japonais ? "src/fonts/noto-sans-jp-regular.ttf" : path.join(geist, "Geist-Regular.ttf"));
  doc.registerFont("moyen", japonais ? "src/fonts/noto-sans-jp-regular.ttf" : path.join(geist, "Geist-Medium.ttf"));
  doc.registerFont("gras", japonais ? "src/fonts/noto-sans-jp-gras.ttf" : path.join(geist, "Geist-Bold.ttf"));
  // Copie de archivo-large.woff2 : PDFKit n'incorpore pas correctement le WOFF2
  doc.registerFont("nom", "src/fonts/archivo-large.ttf");

  // Le japonais n'a pas d'espaces : coupe entre les mots, jamais avant 、。）ー ni après （「
  const decoupeur = new Intl.Segmenter("ja", { granularity: "word" });
  function mots(texte) {
    if (!japonais) return texte.match(/\s*\S+\s*$|\s*\S+/g) ?? [];
    const sortie = [];
    for (const { segment } of decoupeur.segment(texte)) {
      const colle = /^中$|^[、。，．・：；）」』】！？ー〜ぁぃぅぇぉっゃゅょァィゥェォッャュョ,.:;)%/+&-]/.test(segment) || /(^\s+|[（「『【(/+.-])$/.test(sortie.at(-1) ?? "");
      if (sortie.length && colle) sortie.push(sortie.pop() + segment);
      else sortie.push(segment);
    }
    return sortie;
  }

  let echelle = 1;
  /** Morceaux [texte, police] mis à la ligne ensemble ; renvoie la hauteur, et dessine si `role` (balise PDF) est donné */
  function paragraphe(role, morceaux, x, y, large, { taille = 8.5, interligne = 1.36, couleur = NOIR, droite = false, espacement = 0, lien } = {}) {
    taille *= echelle;
    const lignes = [[]];
    let reste = large;
    for (const [texte, police] of morceaux) {
      doc.font(police).fontSize(taille);
      for (const mot of mots(texte)) {
        const l = doc.widthOfString(mot, { characterSpacing: espacement });
        if (l > reste + 0.01 && lignes.at(-1).length) {
          lignes.push([]);
          reste = large;
        }
        const ligne = lignes.at(-1);
        const propre = ligne.length ? mot : mot.trimStart();
        const lp = propre === mot ? l : doc.widthOfString(propre, { characterSpacing: espacement });
        if (ligne.at(-1)?.police === police) Object.assign(ligne.at(-1), { texte: ligne.at(-1).texte + propre, l: ligne.at(-1).l + lp });
        else ligne.push({ texte: propre, police, l: lp });
        reste -= lp;
      }
    }
    const pas = taille * interligne;
    if (role) {
      doc.addStructure(doc.struct(role, () => {
        lignes.forEach((ligne, i) => {
          let ici = droite ? x + large - ligne.reduce((s, m) => s + m.l, 0) : x;
          for (const m of ligne) {
            const fin = !japonais && i < lignes.length - 1 && m === ligne.at(-1) ? " " : ""; // les mots restent séparés à la copie
            doc.font(m.police).fontSize(taille).fillColor(couleur)
              .text(m.texte + fin, ici, y + pas * (i + 0.5) + taille * 0.35, { lineBreak: false, baseline: "alphabetic", characterSpacing: espacement, link: lien });
            ici += m.l;
          }
        });
      }));
    }
    return lignes.length * pas;
  }
  const largeur = (texte, police, taille) => doc.font(police).fontSize(taille * echelle).widthOfString(texte);
  const decor = (dessiner) => {
    doc.markContent("Artifact", { type: "Layout" });
    dessiner();
    doc.endMarkedContent();
  };

  function entete(y, dessin) {
    const role = (r) => (dessin ? r : null);
    if (dessin) {
      decor(() => {
        doc.save().translate(GAUCHE, y).scale((30 * mm) / 130);
        doc.path("M9 3 Q34 0.5 66 1 Q98 0 121 3.5 Q127.5 4 128 11 Q130.5 38 129.5 66 Q130 98 127 120 Q126.5 127 119 127.5 Q92 130 63 129 Q33 130.5 10 127.5 Q3.5 127 3 120 Q0 95 1 64 Q0 32 2.5 10 Q3 3.5 9 3 Z").fill(VERT);
        doc.path("M19 20 L32 18.5 L31.5 98.5 L111 98 L112 111 L18.5 111.5 Z M42.5 19 L111.5 18.5 L111 52.5 L98.5 51 L98.5 31.5 L83 31.5 L83.5 87 L70 88.5 L70.5 31.5 L55 32 L55 51.5 L42 52.5 Z").fill("#F6F7F6");
        doc.restore();
      });
    }
    let h = paragraphe(role("H1"), [[profile.name, "nom"]], TEXTE, y, LARGE, { taille: 25, interligne: 1.05, espacement: -0.375 });
    h += 1.2 * mm;
    h += paragraphe(role("P"), [[cv.role, "gras"]], TEXTE, y + h, LARGE, { taille: 12 });
    h += mm;
    h += paragraphe(role("P"), [[cv.disponibilite, "normal"]], TEXTE, y + h, LARGE);
    h += 2 * mm;
    let x = TEXTE;
    let ligne = 0;
    for (const lien of [`mailto:${profile.email}`, SITE, profile.linkedin, profile.github]) {
      const label = lien.replace(/^(mailto:|https?:\/\/(www\.)?)/, "").replace(/\/$/, "");
      const l = largeur(label, "moyen", 8.5);
      if (x > TEXTE && x + l > DROITE) {
        x = TEXTE;
        h += ligne;
      }
      ligne = paragraphe(role("P"), [[label, "moyen"]], x, y + h, l + 1, { lien });
      x += l + 5 * mm;
    }
    return Math.max(h + ligne, 30 * mm);
  }

  const trait = (y, dessin) => {
    if (dessin) decor(() => doc.rect(GAUCHE, y, DROITE - GAUCHE, 0.5 * mm).fill(VERT));
    return 0.5 * mm;
  };

  const rubrique = (titre, contenu) => (y, dessin) =>
    Math.max(paragraphe(dessin ? "H2" : null, [[titre, "gras"]], GAUCHE, y, 30 * mm, { taille: 9.6, interligne: 1.28, couleur: VERT, droite: true }), contenu(y, dessin));

  const entrees = (liste, ecart = 1.45) => (y, dessin) => {
    const role = (r) => (dessin ? r : null);
    let h = 0;
    liste.forEach((e, i) => {
      if (i) h += ecart * mm * echelle;
      const periode = e.period ? largeur(e.period, "normal", 8.6) + 1 : 0;
      const haut = y + h;
      h += paragraphe(role("H3"), [[e.title, "gras"], [`${japonais ? "、" : ", "}${e.detail}`, "normal"]], TEXTE, haut, LARGE - (periode ? periode + 2.5 * mm : 0), { taille: 9.4, interligne: 1.3 });
      if (periode) paragraphe(role("P"), [[e.period, "normal"]], DROITE - periode, haut + 0.05 * echelle, periode, { taille: 8.6, interligne: (1.3 * 9.4) / 8.6, droite: true });
      if (e.text) h += paragraphe(role("P"), [[e.text, "normal"]], TEXTE, y + h, LARGE);
      for (const point of e.points ?? []) {
        const c = 1.3 * mm * echelle;
        if (dessin) decor(() => doc.rect(TEXTE, y + h + 0.52 * 8.5 * echelle, c, c).fill(NOIR));
        h += paragraphe(role("P"), [[point, "normal"]], TEXTE + 3.4 * mm, y + h, LARGE - 3.4 * mm);
      }
    });
    return h;
  };

  const paires = (liste) => (y, dessin) => {
    const role = dessin ? "P" : null;
    let h = 0;
    liste.forEach((p, i) => {
      if (i) h += 0.5 * mm;
      h += Math.max(paragraphe(role, [[p.label, "gras"]], TEXTE, y + h, 23 * mm), paragraphe(role, [[p.text, "normal"]], TEXTE + 24 * mm, y + h, LARGE - 24 * mm));
    });
    return h;
  };

  const blocs = [
    entete,
    trait,
    rubrique(cv.rubriques.experience, entrees(cv.experience)),
    rubrique(cv.rubriques.projets, entrees(cv.projets)),
    rubrique(cv.rubriques.etudes, entrees(cv.etudes, 0.5)),
    rubrique(cv.rubriques.competences, paires(cv.competences)),
    rubrique(cv.rubriques.certifications, (y, dessin) => paragraphe(dessin ? "P" : null, [[cv.certifications, "normal"]], TEXTE, y, LARGE)),
    rubrique(cv.rubriques.plus, paires(cv.plus)),
  ];

  const place = HAUTEUR - HAUT - BAS;
  const hauteurs = () => blocs.map((b) => b(0, false));
  const total = (h) => h.reduce((a, b) => a + b, 0);
  let h = hauteurs();
  // Au moins 3 mm entre deux rubriques
  while (total(h) + (blocs.length - 1) * 3 * mm > place) {
    echelle *= 0.98;
    h = hauteurs();
    if (echelle < 0.5) break; // illisible, mais un CV trop long ne doit pas bloquer la mise en ligne du site
  }
  if (echelle < 0.85) console.warn(`CV (${langue}) très rempli : texte réduit à ${Math.round(echelle * 100)} %.`);

  const fini = pipeline(doc, createWriteStream(SORTIE));
  const ecart = Math.min((place - total(h)) / (blocs.length - 1), 9 * mm);
  let y = HAUT;
  blocs.forEach((bloc, i) => {
    bloc(y, true);
    y += h[i] + ecart;
  });
  doc.end();
  await fini;
  console.log(`CV en PDF : ${SORTIE}, texte à ${Math.round(echelle * 100)} %.`);
}
