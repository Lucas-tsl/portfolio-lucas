export const metadata = {
  title: "Mentions légales",
  description: "Mentions légales du portfolio de Lucas Troteseil.",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <h1 className="titre titre-page text-zinc-950 dark:text-zinc-50">
        Mentions légales
      </h1>

      <div className="mt-10 space-y-10 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Éditeur du site</h2>
          <p className="mt-3">
            <strong className="text-zinc-800 dark:text-zinc-200">Lucas Troteseil</strong><br />
            Chef de projet Data / IA &amp; Développeur Web<br />
            Bordeaux, France<br />
            Email : <a href="mailto:contact@lucas-troteseil.fr" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">contact@lucas-troteseil.fr</a><br />
            Directeur de la publication : Lucas Troteseil
          </p>
          <p className="mt-3 text-xs text-zinc-500">
            Ce site est un portfolio personnel. Les formations qui y sont présentées sont proposées gratuitement, à titre bénévole : aucune activité commerciale n&apos;est exercée sur ce site.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Hébergeur</h2>
          <p className="mt-3">
            <strong className="text-zinc-800 dark:text-zinc-200">Cloudflare, Inc.</strong><br />
            101 Townsend Street<br />
            San Francisco, CA 94107 — États-Unis<br />
            Téléphone : +1 888 993 5273<br />
            <a href="https://www.cloudflare.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">cloudflare.com</a>
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Propriété intellectuelle</h2>
          <p className="mt-3">
            Les contenus créés pour ce site (textes, images, code source, structure) sont la propriété de Lucas Troteseil. Toute reproduction, représentation, modification
            ou exploitation, totale ou partielle, sans autorisation préalable et écrite est strictement interdite.
          </p>
          <p className="mt-3">
            Dans la ville du Groupe Novi (/ville) et le miroir d&apos;essayage (/essayage), les noms, logos, photos, vidéos et
            produits des marques Les Senteurs Gourmandes, Physiomins, Jozz Beauty et Pur Eden appartiennent à leurs
            propriétaires respectifs. Les autres marques et logos cités sur le site restent la propriété de leurs titulaires.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">La ville du Groupe Novi</h2>
          <p className="mt-3">
            La ville est un projet personnel de démonstration, pas un site officiel du Groupe Novi. Le panier et la caisse sont simulés, rien n&apos;y est vendu ni débité. Les achats se
            font sur le site de chaque marque, à ses conditions ; les prix et les produits affichés dans le jeu sont donnés à
            titre indicatif. Les vendeurs des boutiques sont des intelligences artificielles : leurs réponses peuvent contenir
            des erreurs et ne remplacent pas l&apos;avis d&apos;un professionnel de santé.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Liens hypertextes</h2>
          <p className="mt-3">
            Ce site contient des liens vers des sites tiers (GitHub, LinkedIn, WordPress.org, YouTube, Instagram, boutiques des marques du Groupe Novi). Lucas Troteseil n&apos;est pas
            responsable du contenu de ces sites et ne saurait être tenu pour responsable des dommages résultant de leur utilisation.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Données personnelles</h2>
          <p className="mt-3">
            Les données traitées par le site (formulaire de contact, forum, ville et miroir d&apos;essayage) le sont conformément à la{" "}
            <a href="/politique-confidentialite" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">
              politique de confidentialité
            </a>.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Droit applicable</h2>
          <p className="mt-3">
            Le présent site est soumis au droit français. En cas de litige, les tribunaux français seront seuls compétents.
          </p>
        </section>
      </div>
    </main>
  );
}
