import Link from "next/link";

const TABS = [
  { href: "/master/these", label: "Sujet et problématique" },
  { href: "/master/these/gestion", label: "Gestion du projet" },
];

/** Onglets de l'espace thèse : la page courante est passée par le parent (Server Component). */
export function TheseTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Sections de la thèse" className="mt-8 border-b border-zinc-200 dark:border-zinc-800">
      <ul className="-mb-px flex gap-6">
        {TABS.map((tab) => {
          const current = tab.href === active;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={current ? "page" : undefined}
                className={`inline-block border-b-2 pb-3 text-sm font-semibold transition ${
                  current
                    ? "border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400"
                    : "border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
