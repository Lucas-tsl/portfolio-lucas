"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

const RELOAD_KEY = "eb-stale-reload-at";

// ChunkLoadError, import dynamique introuvable, ou fabrique de module webpack
// absente (minifiée en « e[o] is not a function »).
const STALE_DEPLOY_RE =
  /ChunkLoadError|Loading (CSS )?chunk [\w-]+ failed|Failed to fetch dynamically imported module|^\w{1,3}\[\w{1,3}\] is not a function$/;

function isStaleDeployError(error: Error): boolean {
  return error.name === "ChunkLoadError" || STALE_DEPLOY_RE.test(error.message);
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);

    // Onglet ouvert avant un déploiement : le JS déjà chargé référence des
    // modules qui n'existent plus. Seul un rechargement complet récupère le
    // nouveau build. Une seule tentative par minute pour éviter une boucle.
    if (isStaleDeployError(error)) {
      try {
        const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
        if (Date.now() - last > 60_000) {
          sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
          window.location.reload();
        }
      } catch {
        // sessionStorage indisponible : on laisse le bouton « Réessayer ».
      }
    }
  }

  // Un simple reset remonte le même JS cassé : on recharge la page.
  reset = () => window.location.reload();

  override render() {
    if (!this.state.hasError) return this.props.children;

    if (this.props.fallback) return this.props.fallback;

    return (
      <div
        role="alert"
        className="flex min-h-[40vh] flex-col items-center justify-center gap-6 px-6 text-center"
      >
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 dark:border-red-900/40 dark:bg-red-950/20">
          <p className="text-sm font-semibold text-red-700 dark:text-red-400">
            Une erreur inattendue est survenue
          </p>
          {this.state.error?.message && (
            <p className="mt-2 font-mono text-xs text-red-500 dark:text-red-500">
              {this.state.error.message}
            </p>
          )}
          <button
            onClick={this.reset}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            <RefreshCw size={14} aria-hidden="true" />
            Réessayer
          </button>
        </div>
      </div>
    );
  }
}
