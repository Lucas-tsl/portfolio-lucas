import { describe, expect, it } from "vitest";
import { BASE_BANNED_WORDS } from "./config";
import { checkContent, decide, findBannedWord, findLinkHosts, slugify } from "./moderation";
import { forumPlainText, renderForumMarkdown } from "./markdown";

describe("forum : liste noire de mots", () => {
  it("trouve un mot interdit malgré majuscules, accents, l33t, lettres séparées et répétées", () => {
    expect(findBannedWord("Achetez du VIAGRA ici")).toBe("viagra");
    expect(findBannedWord("v1agr4 pas cher")).toBe("viagra");
    expect(findBannedWord("v.i.a.g.r.a")).toBe("viagra");
    expect(findBannedWord("v i a g r a")).toBe("viagra");
    expect(findBannedWord("viaaaagra")).toBe("viagra");
    expect(findBannedWord("Espèce de CONNARD")).toBe("connard");
    expect(findBannedWord("enculé")).toBe("encule");
  });

  it("ne bloque pas les mots qui contiennent un mot interdit (mot entier seulement)", () => {
    expect(findBannedWord("Exporter la facture en PDF")).toBeNull();
    expect(findBannedWord("Un prestataire réputé et une computation rapide")).toBeNull();
    expect(findBannedWord("Le module de cache PrestaShop 8.2 et PHP 8.3")).toBeNull();
    expect(findBannedWord("Erreur 500 sur la page panier")).toBeNull();
    // « xxx » réduit à « x » ne doit pas bloquer un « x » isolé
    expect(findBannedWord('<img src=x onerror="alert(2)"> et une grille 3 x 2')).toBeNull();
    expect(findBannedWord("des vidéos XXX")).toBe("videos xxx");
  });

  it("trouve les pluriels et les contournements courants", () => {
    const cas: [string, string][] = [
      ["bande de connards", "connard"],
      ["Espèce de connard!", "connard"],
      ["connard!!!", "connard"],
      ["@connard tu réponds ?", "connard"],
      ["connnnaaard", "connard"],
      ["v!agra et $alope", "salope"],
      ["sale p*te", "pute"],
      ["quels conn**ds", "connard"],
      ["con\u200bnard", "connard"],
      ["conn\u0430rd", "connard"], // « а » cyrillique
      ["nique ta sœur", "nique ta soeur"],
      ["Suicide-toi", "suicide toi"],
      ["espèce de PD", "espece de pd"],
      ["casinos en ligne", "casino"],
    ];
    for (const [texte, mot] of cas) expect(findBannedWord(texte), texte).toBe(mot);
  });

  it("laisse passer le vocabulaire normal d'un forum de développement web", () => {
    const messages = [
      "Les FDP sont offerts dès 50 € : comment régler les fdp par transporteur ?",
      "import pandas as pd puis pd.DataFrame(data)",
      "define('DB_PASSWORD', 'xxx'); et la clé sk_live_xxx",
      "Livraison au Niger et au Nigeria, traduction en mongolien",
      "Un cône de signalisation en 3D, une console et un conseil",
      "SELECT * FROM ps_cart; prix*taux*quantite; rm -rf cache/*",
      "Ce **module** est *vraiment* bien ! Merci @lucas",
      "C'est de la merde ce cache, putain de bug",
      "La disputé, l'amputé, le Scunthorpe problem et un specialist",
      "Google Search Console, erreurs 404, 500 et 503, PHP 8.4",
    ];
    for (const m of messages) expect(findBannedWord(m), m).toBeNull();
  });

  it("n'a ni doublon ni mot de base illisible après normalisation", () => {
    expect(new Set(BASE_BANNED_WORDS).size).toBe(BASE_BANNED_WORDS.length);
    for (const mot of BASE_BANNED_WORDS) expect(findBannedWord(mot), mot).not.toBeNull();
  });

  it("prend en compte les mots ajoutés depuis l'administration", () => {
    expect(findBannedWord("super promo sur mon-shop", ["mon shop"])).toBe("mon shop");
    expect(findBannedWord("rien à signaler", ["mon shop"])).toBeNull();
    expect(findBannedWord("les fdp sont chers", ["fdp"])).toBe("fdp");
  });
});

describe("forum : liens", () => {
  it("relève les domaines des liens complets, www. et domaines nus", () => {
    expect(findLinkHosts("voir https://github.com/Lucas-tsl/saito-navi et www.exemple.com")).toEqual([
      "github.com",
      "exemple.com",
    ]);
    expect(findLinkHosts("rendez-vous sur promo-pas-chere.shop")).toEqual(["promo-pas-chere.shop"]);
  });

  it("ignore les noms de fichiers techniques courants", () => {
    expect(findLinkHosts("mon fichier next.config.ts et Node.js plantent")).toEqual([]);
  });

  it("met en modération un lien hors liste blanche, publie un lien autorisé (auteur reconnu)", () => {
    const ok = checkContent(["Doc : https://developer.mozilla.org/fr/docs/Web et https://fr.wordpress.org/plugins/"]);
    expect(ok.unknownHosts).toEqual([]);
    expect(decide(ok, true)).toEqual({ status: "published", reason: null });

    const spam = checkContent(["Gagnez de l'argent sur https://gain-facile.xyz/offre"]);
    expect(spam.unknownHosts).toEqual(["gain-facile.xyz"]);
    expect(decide(spam, true).status).toBe("pending");
  });

  it("met toujours en modération le premier message d'un auteur", () => {
    expect(decide(checkContent(["Bonjour, une question sur WooCommerce"]), false)).toEqual({
      status: "pending",
      reason: "Premier message de cet auteur",
    });
  });
});

describe("forum : rendu des messages (XSS)", () => {
  it("n'interprète jamais le HTML saisi", () => {
    const html = renderForumMarkdown('<script>alert(1)</script><img src=x onerror="alert(2)">\n\n**ok** <b>gras</b>');
    // Aucune balise réelle : le texte « onerror=… » reste affiché, mais à l'intérieur d'un &lt;img…&gt; échappé
    expect(html).not.toMatch(/<script|<img/i);
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&lt;img");
    expect(html).toContain("<strong>ok</strong>");
  });

  it("neutralise les liens javascript: et data:", () => {
    const html = renderForumMarkdown("[clic](javascript:alert(1)) [data](data:text/html,<b>x</b>)");
    expect(html).not.toMatch(/href="(javascript|data):/i);
    // Plus de balise <a> sans adresse (HTML invalide) : le texte du lien reste affiché
    expect(html).not.toMatch(/<a(?![^>]*href)/);
    expect(html).toContain("clic");
  });

  it("ajoute rel nofollow ugc aux liens et retire les attributs inattendus", () => {
    const html = renderForumMarkdown('[doc](https://web.dev/ "titre")');
    expect(html).toBe('<p><a href="https://web.dev/" rel="nofollow ugc noopener noreferrer">doc</a></p>\n');
  });

  it("garde le code, les listes et les citations ; transforme titres et images", () => {
    const html = renderForumMarkdown("# Titre\n\n- a\n- b\n\n> cité\n\n`code` ![photo](https://x.fr/a.png)");
    expect(html).toContain("<p><strong>Titre</strong></p>");
    expect(html).toContain("<ul>");
    expect(html).toContain("<blockquote>");
    expect(html).toContain("<code>code</code>");
    expect(html).not.toContain("<img");
  });

  it("produit un extrait en texte brut", () => {
    expect(forumPlainText("**Bonjour** <b>toi</b>, voici `du code`")).toBe("Bonjour <b>toi</b>, voici du code");
    expect(forumPlainText("a".repeat(500), 20)).toHaveLength(20);
  });
});

describe("forum : adresses des discussions", () => {
  it("fabrique une partie d'adresse lisible", () => {
    expect(slugify("Erreur 500 sur PrestaShop 8.2 après mise à jour !")).toBe("erreur-500-sur-prestashop-8-2-apres-mise-a-jour");
    expect(slugify("???")).toBe("discussion");
  });
});
