import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { IP_RETENTION_DAYS, LIMITS } from "@/lib/forum/config";

export const metadata: Metadata = {
  title: "Charte du forum",
  description: "Les règles du forum du blog : respect, pas de publicité, modération, signalement et données personnelles.",
  alternates: { canonical: "/blog/forum/charte" },
};

const h2 = "mt-10 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100";
const p = "mt-3 leading-7 text-zinc-700 dark:text-zinc-300";
const ul = "mt-3 list-disc space-y-2 pl-6 leading-7 text-zinc-700 dark:text-zinc-300";

export default function ForumCharterPage() {
  return (
    <main className="mx-auto w-full container-site px-6 py-16">
      <Breadcrumb
        items={[
          { label: "Accueil", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: "Forum", href: "/blog/forum" },
          { label: "Charte" },
        ]}
      />
      <article className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">Charte du forum</h1>
        <p className="mt-4 text-lg leading-7 text-zinc-600 dark:text-zinc-400">
          Le forum sert à poser des questions et à échanger sur le développement web, le e-commerce, le référencement et l&apos;IA.
          En publiant, vous acceptez les règles ci-dessous.
        </p>

        <h2 className={h2}>Les règles</h2>
        <ul className={ul}>
          <li>Restez courtois : pas d&apos;insultes, d&apos;attaques personnelles, de propos haineux, discriminatoires ou harcelants.</li>
          <li>Pas de publicité, de démarchage ni de liens commerciaux sans rapport avec la discussion.</li>
          <li>Ne publiez pas de données personnelles (les vôtres ou celles d&apos;autrui), ni d&apos;identifiants, mots de passe ou clés d&apos;API.</li>
          <li>Respectez le droit d&apos;auteur : citez vos sources, ne copiez pas de contenus protégés.</li>
          <li>Aucun contenu illicite (incitation à la violence, contenus pédopornographiques, apologie de crimes, contrefaçon…).</li>
        </ul>

        <h2 className={h2}>Modération</h2>
        <ul className={ul}>
          <li>Le premier message de chaque participant est relu avant publication. Ensuite, vos messages sont publiés directement.</li>
          <li>
            Un message qui contient un lien vers un site extérieur est relu avant publication, sauf pour quelques sites de référence
            (documentation officielle WordPress, PrestaShop, MDN, GitHub…). Les liens publiés ne transmettent aucune popularité
            (attributs <code>nofollow ugc</code>).
          </li>
          <li>Certains mots sont refusés automatiquement : reformulez votre message si c&apos;est le cas.</li>
          <li>
            Pour limiter le spam : {LIMITS.postsPerWindow} messages au plus toutes les {LIMITS.windowMinutes} minutes, et une
            vérification anti-robot Cloudflare Turnstile.
          </li>
          <li>Un message peut être masqué ou supprimé, et son auteur exclu, s&apos;il ne respecte pas cette charte.</li>
        </ul>

        <h2 className={h2}>Signaler un contenu</h2>
        <p className={p}>
          Chaque message a un lien « Signaler ». Après {LIMITS.reportsToHide} signalements, le message est masqué en attendant
          une décision. Pour un contenu manifestement illicite, vous pouvez aussi écrire à{" "}
          <a href="mailto:contact@lucas-troteseil.fr" className="font-medium underline underline-offset-4">
            contact@lucas-troteseil.fr
          </a>{" "}
          en indiquant l&apos;adresse de la page et la raison : il sera retiré promptement, comme le prévoit la loi pour la
          confiance dans l&apos;économie numérique (LCEN) pour les hébergeurs de contenus.
        </p>

        <h2 className={h2}>Vos données</h2>
        <ul className={ul}>
          <li>Pas de compte ni d&apos;adresse e-mail : seuls votre pseudo et vos messages sont publiés.</li>
          <li>
            Un cookie technique (« forum_auteur », valable un an) reconnaît votre navigateur d&apos;un message à l&apos;autre, pour
            publier directement vos messages une fois le premier approuvé. Il ne sert à rien d&apos;autre.
          </li>
          <li>
            Votre adresse IP est enregistrée avec chaque message : elle sert à limiter le spam, et la loi impose de la conserver{" "}
            {IP_RETENTION_DAYS === 365 ? "un an" : `${IP_RETENTION_DAYS} jours`} (décret n° 2021-1362). Elle est ensuite effacée
            et n&apos;est jamais publiée.
          </li>
          <li>
            Pour faire supprimer vos messages, écrivez à{" "}
            <a href="mailto:contact@lucas-troteseil.fr" className="font-medium underline underline-offset-4">
              contact@lucas-troteseil.fr
            </a>{" "}
            avec l&apos;adresse des messages concernés. Détails dans la{" "}
            <Link href="/politique-confidentialite" className="font-medium underline underline-offset-4">
              politique de confidentialité
            </Link>
            .
          </li>
        </ul>

        <p className="mt-12">
          <Link href="/blog/forum" className="font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-400">
            Retour au forum
          </Link>
        </p>
      </article>
    </main>
  );
}
