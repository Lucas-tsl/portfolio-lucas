import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getAccessUser } from "@/lib/access";
import {
  REQUEST_STATUSES,
  countByStatus,
  isRequestStatus,
  listRequests,
  purgeExpiredRequests,
  type ContactRequest,
  type RequestStatus,
} from "@/lib/requests-db";
import { contactSubjects } from "@/data/portfolio-data";
import { FORMATIONS } from "@/data/formations-data";
import { updateRequestStatus } from "./actions";

// Page privée : rendue à chaque requête, jamais indexée, protégée par Cloudflare Access + vérification du jeton
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Demandes",
  robots: { index: false, follow: false },
};

const STATUS_STYLE: Record<RequestStatus, string> = {
  nouveau: "bg-emerald-700 text-white",
  en_cours: "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200",
  repondu: "bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200",
  clos: "bg-transparent text-zinc-500 ring-1 ring-zinc-300 dark:text-zinc-400 dark:ring-zinc-700",
};

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

function subjectLabel(value: string) {
  return contactSubjects.find((s) => s.value === value)?.label ?? value;
}

function replyHref(request: ContactRequest) {
  const subject = `Re: ${subjectLabel(request.subject)} [#${request.ref}]`;
  return `mailto:${encodeURIComponent(request.email)}?subject=${encodeURIComponent(subject)}`;
}

function RequestCard({ request }: { request: ContactRequest }) {
  const formation = FORMATIONS.find((f) => f.id === request.formation);
  return (
    <li className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">#{request.ref}</span>
        <span>{dateFormat.format(new Date(request.created_at))}</span>
        <span className={`rounded px-2 py-0.5 font-sans font-semibold ${STATUS_STYLE[request.status]}`}>
          {REQUEST_STATUSES.find((s) => s.value === request.status)?.label}
        </span>
      </div>

      <h2 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
        {request.name}{" "}
        <span className="font-normal text-zinc-500 dark:text-zinc-400">· {subjectLabel(request.subject)}</span>
      </h2>
      <p className="mt-0.5 text-sm">
        <a href={replyHref(request)} className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
          {request.email}
        </a>
        {formation && <span className="text-zinc-500 dark:text-zinc-400"> · via {formation.title}</span>}
      </p>

      <details className="group mt-3">
        <summary className="cursor-pointer list-none text-sm text-zinc-600 dark:text-zinc-400 [&::-webkit-details-marker]:hidden">
          <span className="line-clamp-2 group-open:hidden">{request.message}</span>
          <span className="hidden text-xs font-medium text-emerald-700 group-open:inline dark:text-emerald-400">
            Réduire le message
          </span>
        </summary>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-zinc-700 dark:text-zinc-300">{request.message}</p>
      </details>

      <form action={updateRequestStatus} className="mt-4 flex flex-wrap items-center gap-2">
        <input type="hidden" name="ref" value={request.ref} />
        <label htmlFor={`status-${request.ref}`} className="sr-only">
          Statut de la demande {request.ref}
        </label>
        <select
          id={`status-${request.ref}`}
          name="status"
          defaultValue={request.status}
          className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        >
          {REQUEST_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Mettre à jour
        </button>
        <a
          href={replyHref(request)}
          className="ml-auto text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          Répondre →
        </a>
      </form>
    </li>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const user = await getAccessUser(await headers());
  if (!user) notFound(); // 404 plutôt que 403 : ne pas révéler l'existence de la page

  const { statut } = await searchParams;
  const filter = isRequestStatus(statut) ? statut : undefined;

  await purgeExpiredRequests();
  const [requests, counts] = await Promise.all([listRequests(filter), countByStatus()]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const tabs: { href: string; label: string; count: number; active: boolean }[] = [
    { href: "/admin", label: "Toutes", count: total, active: !filter },
    ...REQUEST_STATUSES.map((s) => ({
      href: `/admin?statut=${s.value}`,
      label: s.label,
      count: counts[s.value],
      active: filter === s.value,
    })),
  ];

  return (
    <main id="main" className="mx-auto w-full max-w-4xl px-6 py-12">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Espace privé</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Demandes</h1>
        </div>
        <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{user}</p>
      </header>

      <nav aria-label="Filtrer par statut" className="mt-8 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              tab.active
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "border border-zinc-200 text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300"
            }`}
          >
            {tab.label} <span className="font-mono text-xs opacity-70">{tab.count}</span>
          </Link>
        ))}
      </nav>

      {requests.length === 0 ? (
        <p className="mt-12 text-center text-sm text-zinc-500 dark:text-zinc-400">Aucune demande pour ce filtre.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {requests.map((request) => (
            <RequestCard key={request.ref} request={request} />
          ))}
        </ul>
      )}

      <p className="mt-10 text-xs text-zinc-500 dark:text-zinc-400">
        Les demandes de plus de 3 ans sont supprimées automatiquement (politique de confidentialité).
      </p>
    </main>
  );
}
