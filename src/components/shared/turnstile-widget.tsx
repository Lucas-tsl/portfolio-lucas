"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useLangue } from "@/i18n/contexte";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * Widget Cloudflare Turnstile en rendu explicite (compatible navigation client Next.js).
 * Il injecte dans le <form> parent un champ caché « cf-turnstile-response » contenant le jeton.
 * Incrémenter `resetSignal` régénère un jeton (un jeton n'est valable qu'une fois).
 */
export function TurnstileWidget({ siteKey, resetSignal }: { siteKey: string; resetSignal: number }) {
  const { langue } = useLangue();
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [ready, setReady] = useState(false);
  // Le script Turnstile (~1,4 Mo de défi Cloudflare) ne se charge qu'à l'approche du formulaire :
  // le charger dès l'ouverture de l'accueil retardait l'affichage de toute la page sur mobile.
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (window.turnstile) {
      setNear(true);
      setReady(true);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const load = () => setNear(true);
    // Le formulaire arrive à moins de 600 px de l'écran : le jeton a le temps d'être prêt avant l'envoi
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) load();
      },
      { rootMargin: "600px 0px" }
    );
    observer.observe(el);
    // Accès direct au formulaire (lien #contact, clavier) : dès qu'un champ reçoit le focus
    const form = el.closest("form");
    form?.addEventListener("focusin", load, { once: true });
    return () => {
      observer.disconnect();
      form?.removeEventListener("focusin", load);
    };
  }, []);

  useEffect(() => {
    if (!ready || !containerRef.current || !window.turnstile || widgetIdRef.current) return;
    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      language: langue,
      theme: "auto",
      size: "flexible",
    });
    return () => {
      if (widgetIdRef.current) {
        window.turnstile?.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [ready, siteKey, langue]);

  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
  }, [resetSignal]);

  return (
    <>
      {near && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={() => setReady(true)}
        />
      )}
      <div ref={containerRef} className="min-h-[65px]" />
    </>
  );
}
