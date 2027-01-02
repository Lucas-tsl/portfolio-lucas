"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { pickClip } from "@/lib/preview-clip";
import { useLangue } from "@/i18n/contexte";
import type { ProjectPreview as Preview, ProjectPreviewClip } from "@/types/portfolio.types";

/**
 * Vidéo muette en boucle : ne se charge et ne joue que visible à l'écran,
 * reste sur l'image fixe si l'utilisateur réduit les animations ou économise ses données,
 * et peut toujours être mise en pause (WCAG 2.2.2).
 */
export function ProjectPreview({ preview, repere }: { preview: Preview; repere: { "data-modif": string } }) {
  const { t } = useLangue();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [clip, setClip] = useState<ProjectPreviewClip | null>(null);
  const [playing, setPlaying] = useState(false);
  const [auto, setAuto] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    setClip(pickClip(preview, new Date()));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setAuto(!reduce && !saveData);
  }, [preview]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !auto) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current) v.play().catch(() => {});
        else if (!entry.isIntersecting) v.pause();
      },
      { threshold: 0.35 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [auto, clip]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  return (
    <figure {...repere} className="mb-12 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="relative" style={{ aspectRatio: `${preview.width} / ${preview.height}` }}>
        {clip && (
          <>
            {/* Image fixe visible avant la lecture (et à la place de la vidéo si elle ne joue pas) */}
            <picture>
              <source srcSet={`${clip.poster}.avif`} type="image/avif" />
              <img
                src={`${clip.poster}.webp`}
                alt={preview.alt}
                width={preview.width}
                height={preview.height}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </picture>
            <video
              ref={videoRef}
              key={clip.src}
              src={clip.src}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${playing ? "opacity-100" : "opacity-0"}`}
            />
            <button
              type="button"
              onClick={toggle}
              aria-label={t(playing ? "Mettre la vidéo en pause" : "Lire la vidéo")}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-zinc-950/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur transition hover:bg-zinc-950/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              {t(playing ? "Pause" : "Lire")}
            </button>
          </>
        )}
      </div>
      <figcaption className="px-4 py-2.5 text-xs text-zinc-600 dark:text-zinc-400">{preview.caption}</figcaption>
    </figure>
  );
}
