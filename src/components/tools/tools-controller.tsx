"use client";

// Interactivité de la Boîte à outils (rendue côté serveur par ToolsCatalog) :
// filtre par catégorie, recherche, ouverture/fermeture des fiches et synchronisation avec l'adresse (#outil-…).
// Délégation d'événements sur #outils : un seul script, quel que soit le nombre d'outils.
import { useEffect } from "react";

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export function ToolsController() {
  useEffect(() => {
    const root = document.getElementById("outils");
    if (!root) return;
    const input = root.querySelector<HTMLInputElement>("#tools-search");
    const status = root.querySelector<HTMLElement>("[data-tools-status]");
    const empty = root.querySelector<HTMLElement>("[data-tools-empty]");
    let filter = "all";
    // Texte de recherche de chaque outil : nom + toute sa fiche (description, quand, comment), normalisé une fois.
    const index = new Map<HTMLElement, string>();
    root.querySelectorAll<HTMLElement>("li[data-tool]").forEach((li) => index.set(li, normalize(li.textContent ?? "")));
    let timer: number | undefined;

    const apply = () => {
      const q = normalize(input?.value ?? "");
      let shown = 0;
      root.querySelectorAll<HTMLElement>("section[data-category]").forEach((section) => {
        const inCategory = filter === "all" || section.dataset.category === filter;
        let visibleInSection = 0;
        section.querySelectorAll<HTMLElement>("li[data-tool]").forEach((li) => {
          const ok = inCategory && (!q || (index.get(li) ?? "").includes(q));
          li.hidden = !ok;
          if (ok) visibleInSection++;
        });
        section.hidden = visibleInSection === 0;
        shown += visibleInSection;
      });
      if (empty) empty.hidden = shown > 0;
      if (status) status.textContent = `${shown} outil${shown > 1 ? "s" : ""} affiché${shown > 1 ? "s" : ""}`;
    };

    const open = (id: string) => {
      const d = document.getElementById(id);
      if (!(d instanceof HTMLDialogElement) || d.open) return;
      d.showModal();
      history.replaceState(history.state, "", `#${id}`);
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const chip = target.closest<HTMLButtonElement>("[data-filter]");
      if (chip) {
        filter = chip.dataset.filter ?? "all";
        root.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === chip)));
        apply();
        return;
      }
      const opener = target.closest<HTMLElement>("[data-open]");
      if (opener?.dataset.open) return open(opener.dataset.open);
      // Bouton Fermer, ou clic sur le fond (la cible est alors la <dialog> elle-même)
      if (target.closest("[data-close]") || target instanceof HTMLDialogElement) target.closest("dialog")?.close();
    };

    // À la fermeture (Échap, bouton, fond), on retire #outil-… de l'adresse.
    const onClose = (e: Event) => {
      if (e.target instanceof HTMLDialogElement && location.hash === `#${e.target.id}`) {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
    };

    const fromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (id.startsWith("outil-")) open(id);
    };

    const onInput = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(apply, 120);
    };

    root.addEventListener("click", onClick);
    root.addEventListener("close", onClose, true);
    input?.addEventListener("input", onInput);
    window.addEventListener("hashchange", fromHash);
    fromHash();
    return () => {
      root.removeEventListener("click", onClick);
      root.removeEventListener("close", onClose, true);
      input?.removeEventListener("input", onInput);
      window.removeEventListener("hashchange", fromHash);
      window.clearTimeout(timer);
    };
  }, []);

  return null;
}
