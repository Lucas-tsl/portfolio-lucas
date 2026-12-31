import Link from "next/link";
import { BarChart3, Boxes, Building2, ExternalLink, Inbox, LayoutDashboard, LogOut, MessagesSquare, PenLine, ShieldCheck, Wrench } from "lucide-react";
import { MemoireAdmin } from "@/components/admin/memoire-admin";
import { logout } from "./actions";

const SECTIONS = [
  { href: "/admin", label: "Vue d'ensemble", Icone: LayoutDashboard },
  { href: "/admin/statistiques", label: "Statistiques", Icone: BarChart3 },
  { href: "/admin/contenus", label: "Contenus", Icone: PenLine },
  { href: "/admin/demandes", label: "Demandes", Icone: Inbox },
  { href: "/admin/forum", label: "Forum", Icone: MessagesSquare },
  { href: "/admin/ville", label: "Ville 3D", Icone: Building2 },
  { href: "/admin/demos", label: "Démos 3D", Icone: Boxes },
  { href: "/admin/outils", label: "Mes outils", Icone: Wrench },
  { href: "/admin/securite", label: "Sécurité", Icone: ShieldCheck },
] as const;

type Props = {
  /** Section affichée, surlignée dans le menu */
  current: (typeof SECTIONS)[number]["href"];
  titre: string;
  intro?: string;
  /** Liens ou boutons à droite du titre */
  actions?: React.ReactNode;
  children: React.ReactNode;
};

const lienMenu = "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600";
const lienDiscret = `${lienMenu} text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100`;

/** Cadre des pages privées : menu à gauche (en haut sur téléphone), titre, contenu. Le menu et le pied de page publics sont masqués (globals.css). */
export function AdminShell({ current, titre, intro, actions, children }: Props) {
  return (
    <div data-admin className="mx-auto w-full max-w-7xl lg:flex">
      <MemoireAdmin connecte />
      <aside className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-56 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r lg:py-8">
        <p className="titre px-3 text-sm text-zinc-900 dark:text-zinc-100">Espace privé</p>
        <nav aria-label="Sections de l'espace privé" className="mt-2 flex gap-1 overflow-x-auto lg:mt-6 lg:flex-col">
          {SECTIONS.map(({ href, label, Icone }) => (
            <Link
              key={href}
              href={href}
              aria-current={href === current ? "page" : undefined}
              className={href === current ? `${lienMenu} bg-emerald-700 text-white` : lienDiscret}
            >
              <Icone aria-hidden className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-1 flex gap-1 lg:mt-auto lg:flex-col">
          <Link href="/" className={lienDiscret}>
            <ExternalLink aria-hidden className="size-4" />
            Voir le site
          </Link>
          <form action={logout}>
            <button type="submit" className={`${lienDiscret} w-full`}>
              <LogOut aria-hidden className="size-4" />
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 px-5 py-8 sm:px-10 lg:py-10">
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h1 className="titre text-3xl text-zinc-900 dark:text-zinc-100">{titre}</h1>
            {intro && <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">{intro}</p>}
          </div>
          {actions}
        </header>
        {/* La ligne verte du site, ici en trait fixe : un écran de travail ne s'anime pas */}
        <svg aria-hidden viewBox="0 0 1000 12" preserveAspectRatio="none" className="mt-5 block h-3 w-full">
          <path d="M0 2 L240 9 Q290 11 340 10 L1000 3" fill="none" stroke="#10b981" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </svg>
        {children}
      </main>
    </div>
  );
}
