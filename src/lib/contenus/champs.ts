// Description des champs modifiables dans /admin/contenus. Elle sert trois fois : dessiner le formulaire,
// vérifier la saisie dans le navigateur, et la revérifier sur le serveur avant de publier.
// Un contenu qui passe cette vérification ne peut pas casser le build du site.

type Base = { nom: string; label: string; aide?: string; requis?: boolean };
export type Champ =
  | (Base & { type: "texte" | "long"; min?: number; max?: number; format?: "lien" | "date" | "identifiant"; /** Bouton « Choisir une photo » : remplit aussi `width` et `height` */ photo?: boolean; /** Bouton « Ajouter une photo » dans un texte Markdown */ markdown?: boolean })
  | (Base & { type: "nombre" })
  | (Base & { type: "case" })
  | (Base & { type: "choix"; options: readonly { value: string; label: string }[] })
  /** Liste de textes : un par ligne */
  | (Base & { type: "lignes"; max?: number; /** Seules valeurs permises */ parmi?: readonly string[] })
  | (Base & { type: "objet"; champs: Champ[] })
  /** `titre` : champ dont la valeur nomme chaque élément ; `unique` : champ sans doublon */
  | (Base & { type: "liste"; champs: Champ[]; titre: string; element: string; unique?: string });

export type Valeurs = Record<string, unknown>;
export type Erreur = { chemin: string; message: string };

export const FORMATS = {
  // Adresse complète, ou page et fichier du site ; vide accepté quand le champ est facultatif
  lien: { motif: /^(https:\/\/[^\s"<>]+|\/(?!\/)[^\s"<>]*)$/, message: "doit commencer par https:// ou par /" },
  date: { motif: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, message: "doit être une date AAAA-MM-JJ" },
  identifiant: { motif: /^[a-z0-9]+(-[a-z0-9]+)*$/, message: "n'accepte que des minuscules sans accent, des chiffres et des tirets" },
} as const;

const estObjet = (v: unknown): v is Valeurs => typeof v === "object" && v !== null && !Array.isArray(v);
export const estVide = (v: unknown) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

/** Liste ce qui empêche de publier ; vide si tout va bien */
export function verifier(champs: Champ[], valeurs: unknown, chemin = ""): Erreur[] {
  if (!estObjet(valeurs)) return [{ chemin, message: "contenu illisible" }];
  const erreurs: Erreur[] = [];
  const connus = new Set(champs.map((c) => c.nom));
  for (const cle of Object.keys(valeurs)) {
    if (!connus.has(cle)) erreurs.push({ chemin: chemin + cle, message: `champ inconnu : ${cle}` });
  }
  for (const champ of champs) {
    const ici = chemin + champ.nom;
    const v = valeurs[champ.nom];
    const refuser = (message: string) => erreurs.push({ chemin: ici, message: `${champ.label} ${message}` });
    // Une clé vide reste permise là où le site l'attend (liste sans élément, lien absent) : seul « requis » l'interdit
    if (estVide(v)) {
      if (champ.requis) refuser("est obligatoire");
      else if (Array.isArray(v) ? champ.type !== "liste" && champ.type !== "lignes" : v === null) refuser("est mal formé");
      continue;
    }
    switch (champ.type) {
      case "texte":
      case "long":
        if (typeof v !== "string") refuser("doit être un texte");
        else if (champ.max && v.length > champ.max) refuser(`dépasse ${champ.max} caractères (${v.length})`);
        else if (champ.min && v.trim().length < champ.min) refuser(`est trop court (${champ.min} caractères au moins)`);
        else if (champ.format && !FORMATS[champ.format].motif.test(v)) refuser(FORMATS[champ.format].message);
        break;
      case "nombre":
        if (typeof v !== "number" || !Number.isFinite(v)) refuser("doit être un nombre");
        break;
      case "case":
        if (typeof v !== "boolean") refuser("doit être oui ou non");
        break;
      case "choix":
        if (!champ.options.some((o) => o.value === v)) refuser("n'est pas dans la liste");
        break;
      case "lignes":
        if (!Array.isArray(v) || v.some((l) => typeof l !== "string" || !l.trim())) refuser("contient une ligne vide");
        else if (champ.max && v.length > champ.max) refuser(`dépasse ${champ.max} lignes`);
        else if (champ.parmi && v.some((l) => !champ.parmi!.includes(l))) refuser(`n'accepte que : ${champ.parmi.join(", ")}`);
        break;
      case "objet":
        erreurs.push(...verifier(champ.champs, v, `${ici}.`));
        break;
      case "liste": {
        if (!Array.isArray(v)) {
          refuser("doit être une liste");
          break;
        }
        v.forEach((element, i) => erreurs.push(...verifier(champ.champs, element, `${ici}.${i}.`)));
        const { unique } = champ;
        if (unique) {
          const vus = new Set<unknown>();
          v.forEach((element, i) => {
            const cle = estObjet(element) ? element[unique] : undefined;
            if (!estVide(cle) && vus.has(cle)) erreurs.push({ chemin: `${ici}.${i}.${unique}`, message: `« ${String(cle)} » est utilisé deux fois` });
            vus.add(cle);
          });
        }
      }
    }
  }
  return erreurs;
}

/** Remet les champs dans l'ordre et retire les lignes vides : une modification donne un diff court dans GitHub */
export function ranger(champs: Champ[], valeurs: Valeurs): Valeurs {
  const propre: Valeurs = {};
  for (const champ of champs) {
    const v = valeurs[champ.nom];
    if (v === undefined) continue;
    if (champ.type === "objet" && estObjet(v)) propre[champ.nom] = ranger(champ.champs, v);
    else if (champ.type === "liste" && Array.isArray(v)) propre[champ.nom] = v.map((e) => (estObjet(e) ? ranger(champ.champs, e) : e));
    else if (champ.type === "lignes" && Array.isArray(v)) propre[champ.nom] = v.map((l) => String(l).trim()).filter(Boolean);
    else propre[champ.nom] = v;
  }
  return propre;
}

/** Élément vide, prêt à remplir */
export function modele(champs: Champ[]): Valeurs {
  const vide: Valeurs = {};
  for (const c of champs) {
    if (!c.requis) continue;
    if (c.type === "choix") vide[c.nom] = c.options[0].value;
    else if (c.type === "lignes" || c.type === "liste") vide[c.nom] = [];
    else if (c.type === "objet") vide[c.nom] = modele(c.champs);
    else if (c.type === "texte" || c.type === "long") vide[c.nom] = "";
  }
  return vide;
}
