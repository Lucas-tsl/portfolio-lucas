import Link from "next/link";

const SECTIONS = [
  { href: "/admin", label: "Demandes" },
  { href: "/admin/forum", label: "Forum" },
  { href: "/admin/ville", label: "Ville 3D" },
] as const;

/** Onglets de l'espace privé ; `current` désigne la section affichée. */
export function AdminNav({ current }: { current: (typeof SECTIONS)[number]["href"] }) {
  return (
    <nav aria-label="Sections de l'espace privé" className="mt-4 flex gap-1 border-b border-zinc-200 dark:border-zinc-800">
      {SECTIONS.map((s) => {
        const active = s.href === current;
        return (
          <Link
            key={s.href}
            href={s.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px border-b-2 px-3 pb-2 text-sm font-medium transition ${
              active
                ? "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {s.label}
          </Link>
        );
      })}
    </nav>
  );
}
