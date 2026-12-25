export const metadata = {
  title: "Politique de confidentialité",
  description: "Politique de confidentialité et traitement des données personnelles.",
  alternates: { canonical: "/politique-confidentialite" },
};

export default function PolitiqueConfidentialitePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <h1 className="titre titre-page text-zinc-950 dark:text-zinc-50">
        Politique de confidentialité
      </h1>
      <p className="mt-4 text-sm text-zinc-500">Dernière mise à jour : 25 décembre 2026</p>

      <div className="mt-10 space-y-10 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Responsable du traitement</h2>
          <p className="mt-3">
            <strong className="text-zinc-800 dark:text-zinc-200">Lucas Troteseil</strong><br />
            Email : <a href="mailto:contact@lucas-troteseil.fr" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">contact@lucas-troteseil.fr</a>
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Données collectées</h2>
          <p className="mt-3">
            Le formulaire de contact enregistre uniquement ce que vous y saisissez :
          </p>
          <ul className="mt-3 space-y-1 list-disc pl-5">
            <li><strong className="text-zinc-700 dark:text-zinc-300">Nom</strong> — pour personnaliser la réponse</li>
            <li><strong className="text-zinc-700 dark:text-zinc-300">Adresse email</strong> — pour répondre à la demande</li>
            <li><strong className="text-zinc-700 dark:text-zinc-300">Message</strong> — contenu de la demande</li>
          </ul>
          <p className="mt-3">
            Le forum, la ville du Groupe Novi et le miroir d&apos;essayage sont décrits plus bas.
          </p>
          <p className="mt-3">Aucune donnée n&apos;est collectée à des fins de prospection, de profilage ou de revente.</p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Finalité et base légale</h2>
          <p className="mt-3">
            Les données du formulaire de contact servent exclusivement à répondre à votre demande,
            sur la base de l&apos;intérêt légitime (article 6.1.f du RGPD).
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Destinataires</h2>
          <p className="mt-3">
            Les données transmises via le formulaire sont acheminées par le service{" "}
            <strong className="text-zinc-800 dark:text-zinc-200">Resend</strong> (Resend, Inc. — États-Unis),
            utilisé comme prestataire d&apos;envoi d&apos;emails, et conservées dans une base de données hébergée par{" "}
            <strong className="text-zinc-800 dark:text-zinc-200">Cloudflare</strong> (Cloudflare, Inc. — stockage principal en
            Europe de l&apos;Ouest), accessible uniquement par Lucas Troteseil afin d&apos;assurer le suivi des demandes.
            Elles ne sont communiquées à aucun autre tiers.
          </p>
          <p className="mt-3">
            Resend et Cloudflare sont des sociétés américaines : des données peuvent être traitées aux États-Unis. Ces
            transferts sont encadrés par le Data Privacy Framework entre l&apos;Union européenne et les États-Unis, auquel les
            deux sociétés déclarent adhérer, et par les clauses contractuelles types de la Commission européenne
            (<a href="https://resend.com/legal/dpa" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">Resend</a>,{" "}
            <a href="https://www.cloudflare.com/fr-fr/privacypolicy/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">Cloudflare</a>).
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Durée de conservation</h2>
          <p className="mt-3">
            Les données du formulaire de contact sont conservées pendant une durée maximale de <strong>3 ans</strong> à compter
            de la dernière interaction, puis supprimées automatiquement de la base de suivi. Une copie de
            sauvegarde, gardée huit semaines au plus sur un ordinateur du propriétaire du site, permet de les récupérer après une panne. Les durées propres au forum et à
            la ville sont indiquées dans leurs sections.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Vos droits</h2>
          <p className="mt-3">
            Conformément au RGPD, vous disposez des droits suivants sur vos données :
          </p>
          <ul className="mt-3 space-y-1 list-disc pl-5">
            <li>Droit d&apos;<strong>accès</strong></li>
            <li>Droit de <strong>rectification</strong></li>
            <li>Droit à l&apos;<strong>effacement</strong> (droit à l&apos;oubli)</li>
            <li>Droit à la <strong>limitation</strong> du traitement</li>
            <li>Droit d&apos;<strong>opposition</strong></li>
          </ul>
          <p className="mt-3">
            Pour exercer ces droits, contactez :{" "}
            <a href="mailto:contact@lucas-troteseil.fr" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">
              contact@lucas-troteseil.fr
            </a>
          </p>
          <p className="mt-3">
            Vous pouvez également introduire une réclamation auprès de la{" "}
            <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">
              CNIL
            </a>{" "}
            (Commission Nationale de l&apos;Informatique et des Libertés).
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Cookies et stockage local</h2>
          <p className="mt-3">
            Ce site n&apos;utilise aucun cookie de traçage, de mesure d&apos;audience ou de ciblage publicitaire.
            Le seul cookie que le site dépose chez ses visiteurs est celui du forum (« forum_auteur », voir plus bas), si vous y publiez un message.
            L&apos;espace d&apos;administration, réservé au propriétaire du site, utilise en plus des cookies
            techniques de connexion qui ne sont jamais déposés chez les visiteurs.
          </p>
          <p className="mt-3">
            Vos préférences (thème clair ou sombre, options d&apos;accessibilité), les chiffres saisis dans le simulateur logement
            (jamais envoyés, effaçables depuis la page) et, dans la ville, vos réglages, votre panier
            et vos looks sont gardés dans le stockage local de votre navigateur. Vous pouvez les effacer à tout moment dans
            les réglages du navigateur. Ces usages sont nécessaires aux fonctions que vous utilisez et ne demandent pas de
            consentement : c&apos;est pourquoi il n&apos;y a pas de bandeau. Seules les vidéos YouTube de la ville demandent votre
            accord, au moment de les lancer.
          </p>
          <p className="mt-3">
            La fréquentation des pages du site, hors ville et miroir d&apos;essayage, est mesurée avec Cloudflare Web Analytics.
            Un petit script envoie à Cloudflare la page vue, la page d&apos;où vous venez et les temps de chargement. Selon{" "}
            <a href="https://developers.cloudflare.com/speed/observatory/rum-beacon/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">Cloudflare</a>,
            il n&apos;enregistre ni ne lit rien dans votre navigateur (ni cookie, ni stockage local), et votre adresse IP, reçue
            comme pour toute connexion, est écartée sans être conservée. Ces mesures servent seulement à des statistiques
            globales, sans suivi d&apos;un site à l&apos;autre.
          </p>
          <p className="mt-3">
            Le site tient aussi ses propres compteurs anonymes sur ces pages : pages vues, nombre de visites, site
            d&apos;où vient la visite (son nom de domaine seulement), pays, type d&apos;appareil (téléphone, tablette ou
            ordinateur) et clics vers d&apos;autres sites, l&apos;adresse e-mail ou le CV. Ce sont des totaux par jour,
            séparés les uns des autres, sans cookie, sans adresse IP enregistrée ni identifiant : ils ne permettent pas de
            retrouver un visiteur. Ils servent seulement à savoir quelles pages sont utiles, ne sont transmis à personne et
            sont effacés après 13 mois. Rien n&apos;est compté si votre navigateur demande à ne pas être suivi (« Do Not
            Track » ou « Global Privacy Control »).
          </p>
          <p className="mt-3">
            Le formulaire de contact est protégé contre les robots par Cloudflare Turnstile. Ce service analyse des
            signaux techniques du navigateur (sans cookie publicitaire ni suivi entre sites) dans le seul but de
            distinguer un visiteur humain d&apos;un programme automatisé.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Le forum</h2>
          <p className="mt-3">
            Le forum (/blog/forum) ne demande ni compte ni adresse e-mail. Pour chaque message, sont enregistrés dans la base
            Cloudflare du site : le pseudo choisi, le texte, la date et l&apos;adresse IP. Le pseudo et le texte sont publiés ;
            l&apos;adresse IP ne l&apos;est jamais. Elle sert à limiter le spam et à exclure un auteur qui ne respecte pas la
            charte, et elle est conservée un an, comme l&apos;impose aux hébergeurs de contenus le décret n° 2021-1362 pris pour
            l&apos;application de la LCEN, puis effacée. Base légale : l&apos;intérêt légitime (faire vivre un espace
            d&apos;échange protégé des abus) et cette obligation légale.
          </p>
          <p className="mt-3">
            Un cookie technique, « forum_auteur » (identifiant aléatoire, valable un an, seule son empreinte est stockée),
            reconnaît votre navigateur d&apos;un message à l&apos;autre pour publier directement vos messages une fois le premier
            approuvé. Il est strictement nécessaire au service demandé et ne sert à aucun suivi. Votre pseudo est aussi mémorisé
            dans votre navigateur (stockage local) pour ne pas avoir à le retaper. Les envois sont protégés par Cloudflare
            Turnstile, comme le formulaire de contact.
          </p>
          <p className="mt-3">
            Les messages restent publiés tant que la discussion existe. Pour faire supprimer vos messages, écrivez à
            contact@lucas-troteseil.fr en indiquant leur adresse. Règles complètes : charte du forum (/blog/forum/charte).
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Le mini-jeu « La ville du Groupe Novi »</h2>
          <p className="mt-3">
            Le jeu (page /ville) compte de façon anonyme ce qui s&apos;y passe : nombre de visites, boutiques visitées,
            produits pris en main et temps passé, panneaux consultés, fonctions utilisées (vendeur, vidéos, quêtes, miroir
            d&apos;essayage et looks essayés, jamais une image), ajouts au panier, passages en caisse et commandes fictives,
            clics vers les sites des marques. Ces mesures servent seulement à savoir ce qui est utilisé et à améliorer le
            jeu. Ce ne sont que des totaux par jour, sans cookie, sans adresse IP enregistrée, sans pseudo ni identifiant : il est impossible d&apos;y
            retrouver un visiteur. Ces totaux sont conservés 90 jours dans la base Cloudflare du site, puis effacés automatiquement.
          </p>
          <p className="mt-3">
            Vos réglages et vos statistiques personnelles restent dans votre navigateur (stockage local) et ne sont
            jamais envoyés ; votre pseudo et l&apos;apparence de votre personnage y sont aussi mémorisés pour la prochaine visite.
          </p>
          <p className="mt-3">
            Pour jouer à plusieurs, votre pseudo, votre personnage, votre position, le produit que vous tenez, vos gestes
            et vos messages passent en direct par un salon hébergé par Cloudflare, comme le site. Ils ne sont pas
            enregistrés et disparaissent à votre départ. Vos messages ne sont transmis qu&apos;aux visiteurs à moins de
            22 mètres dans la ville. Contre les abus, le salon garde pendant votre visite une empreinte illisible de votre
            adresse IP ; si plusieurs visiteurs vous signalent, elle est conservée 15 minutes, puis effacée. Si ce salon est
            en panne, le jeu utilise un serveur de secours hébergé chez Render, qui n&apos;enregistre rien non plus.
          </p>
          <p className="mt-3">
            Si vous activez le micro, ou si vous acceptez d&apos;écouter les voix proches, la voix est échangée directement
            entre navigateurs : comme pour tout appel en ligne, votre adresse IP peut alors être visible de l&apos;autre
            visiteur, sauf si la connexion passe par le relais de Cloudflare. Quand ce relais n&apos;est pas disponible, votre navigateur
            interroge un serveur de Google (STUN) pour établir la liaison : Google reçoit alors votre adresse IP, jamais votre voix.
          </p>
          <p id="essayage" className="mt-3 scroll-mt-24">
            Le miroir d&apos;essayage Jozz Beauty (page /essayage) n&apos;utilise la caméra que si vous l&apos;activez. Les
            points du visage sont calculés dans votre navigateur, uniquement pour placer le maquillage : ni l&apos;image, ni
            ces points ne sont envoyés ou enregistrés, et la caméra se coupe quand vous fermez le miroir. Une photo
            n&apos;est gardée que si vous la téléchargez vous-même. Il en va de même si vous choisissez une photo au lieu de la
            caméra. Les looks que vous enregistrez (des teintes, jamais une image) restent dans votre navigateur.
          </p>
          <p className="mt-3">
            Les fiches produit proposent des vidéos des marques. Les vignettes des vidéos YouTube passent par notre serveur :
            YouTube ne reçoit rien tant que vous ne lancez pas une vidéo. Elle est alors lue par YouTube, dans son mode de confidentialité avancée (youtube-nocookie.com) : YouTube (Google) reçoit
            votre adresse IP et peut lire ou enregistrer des informations dans votre navigateur. Votre accord est demandé avant
            la première vidéo, et vous pouvez le retirer sous les vidéos de chaque fiche. Voir les{" "}
            <a href="https://policies.google.com/privacy?hl=fr" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">règles de Google</a>.
          </p>
          <p className="mt-3">
            D&apos;autres extraits sont hébergés sur le site de la marque. Leur aperçu s&apos;affiche dès l&apos;ouverture de la fiche
            produit : le site de la marque reçoit alors votre adresse IP, comme si vous le visitiez.
          </p>
          <p className="mt-3">
            Au comptoir de chaque boutique, un vendeur virtuel répond à vos questions. C&apos;est une intelligence
            artificielle, pas une personne. Votre message et vos trois dernières demandes sont envoyés au service Workers AI
            de Cloudflare, le temps de préparer la réponse : le site ne les enregistre pas, et Cloudflare indique ne pas les
            conserver ni s&apos;en servir pour entraîner des modèles. Votre adresse IP sert seulement, en mémoire, à limiter le
            nombre de demandes ; seul un compteur d&apos;usage par jour est gardé. N&apos;écrivez rien de personnel : un
            message qui contient un e-mail ou un numéro de téléphone n&apos;est pas envoyé. La lecture à voix haute utilise la voix
            de votre navigateur et peut être coupée.
          </p>
          <p className="mt-3">
            Les liens vers les boutiques des marques portent des paramètres « utm » (source du clic, sans aucune donnée
            vous concernant) pour que chaque marque sache que la visite vient du jeu.
          </p>
        </section>
      </div>
    </main>
  );
}
