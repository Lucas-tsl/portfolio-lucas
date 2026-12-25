"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { PhotoEnvoyee } from "@/lib/contenus/github";
import { DOSSIER_PHOTOS, TAILLE_BASE64_MAX, adressePhoto, nomDepuis } from "@/lib/contenus/photos";
import { boutonSecondaire } from "./formulaire";

const COTE_MAX = 2000;

export type PhotoPosee = { src: string; width: number; height: number };
type Reserve = { ajouter: (fichier: File) => Promise<PhotoPosee>; /** Image à afficher : la photo tout juste choisie n'est pas encore sur le site */ apercu: (src: string) => string };

const PhotosContexte = createContext<Reserve>({ ajouter: () => Promise.reject(new Error("photos indisponibles")), apercu: (src) => src });
export const usePhotos = () => useContext(PhotosContexte);
export const FournisseurPhotos = PhotosContexte.Provider;

/** Redressée, réduite à 2 000 px et convertie en JPEG : la position GPS et les autres informations de l'appareil disparaissent */
async function preparer(fichier: File): Promise<PhotoEnvoyee & PhotoPosee> {
  const adresse = URL.createObjectURL(fichier);
  try {
    const image = new Image();
    image.src = adresse;
    await image.decode();
    let echelle = Math.min(1, COTE_MAX / Math.max(image.naturalWidth, image.naturalHeight));
    const toile = document.createElement("canvas");
    for (let qualite = 0.88; ; ) {
      toile.width = Math.max(1, Math.round(image.naturalWidth * echelle));
      toile.height = Math.max(1, Math.round(image.naturalHeight * echelle));
      const dessin = toile.getContext("2d")!;
      dessin.fillStyle = "#fff"; // le JPEG n'a pas de transparence
      dessin.fillRect(0, 0, toile.width, toile.height);
      dessin.drawImage(image, 0, 0, toile.width, toile.height);
      const donnees = toile.toDataURL("image/jpeg", qualite).split(",")[1];
      if (donnees.length <= TAILLE_BASE64_MAX) {
        const nom = `${nomDepuis(fichier.name)}-${crypto.randomUUID().slice(0, 6)}`;
        return { nom, donnees, src: adressePhoto(nom), width: toile.width, height: toile.height };
      }
      if (qualite > 0.6) qualite -= 0.12;
      else echelle *= 0.8;
    }
  } finally {
    URL.revokeObjectURL(adresse);
  }
}

/** Photos choisies mais pas encore publiées : elles partent avec « Publier », seulement si le contenu les utilise encore */
export function useReservePhotos(depart: PhotoEnvoyee[] = []) {
  const [photos, setPhotos] = useState(depart);
  const ajouter = useCallback(async (fichier: File) => {
    const { nom, donnees, ...posee } = await preparer(fichier);
    setPhotos((p) => [...p, { nom, donnees }]);
    return posee;
  }, []);
  const reserve = useMemo<Reserve>(() => {
    const parAdresse = new Map(photos.map((p) => [adressePhoto(p.nom), `data:image/jpeg;base64,${p.donnees}`]));
    return { ajouter, apercu: (src) => parAdresse.get(src) ?? src };
  }, [photos, ajouter]);
  const utilisees = (valeurs: unknown) => {
    const texte = JSON.stringify(valeurs);
    return photos.filter((p) => texte.includes(adressePhoto(p.nom)));
  };
  return { reserve, utilisees };
}

export function BoutonPhoto({ label, onPhoto }: { label: string; onPhoto: (photo: PhotoPosee) => void }) {
  const { ajouter } = usePhotos();
  const champ = useRef<HTMLInputElement>(null);
  const [etat, setEtat] = useState<"pret" | "encours" | "erreur">("pret");
  return (
    <>
      {/* Formats précis : l'iPhone convertit alors lui-même ses photos HEIC en JPEG */}
      <input
        ref={champ}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={async (e) => {
          const fichier = e.target.files?.[0];
          e.target.value = "";
          if (!fichier) return;
          setEtat("encours");
          try {
            onPhoto(await ajouter(fichier));
            setEtat("pret");
          } catch {
            setEtat("erreur");
          }
        }}
      />
      <button type="button" disabled={etat === "encours"} onClick={() => champ.current?.click()} className={boutonSecondaire}>
        {etat === "encours" ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <ImagePlus aria-hidden className="size-4" />}
        {etat === "encours" ? "Préparation…" : label}
      </button>
      {etat === "erreur" && <span role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">Cette image ne s&apos;ouvre pas. Essayer en JPEG ou PNG.</span>}
    </>
  );
}

/** Vignette et bouton sous le champ « Fichier » d'une image */
export function ChoixPhoto({ src, onPhoto }: { src: string; onPhoto: (photo: PhotoPosee) => void }) {
  const { apercu } = usePhotos();
  const [absente, setAbsente] = useState("");
  const adresse = apercu(src);
  const visible = src.startsWith("/") && absente !== adresse;
  return (
    <div className="mb-2 flex flex-wrap items-center gap-3">
      {visible && (
        // eslint-disable-next-line @next/next/no-img-element -- vignette d'une photo pas encore en ligne
        <img src={adresse} alt="" onError={() => setAbsente(adresse)} className="h-24 max-w-40 rounded-lg border border-zinc-200 object-contain dark:border-zinc-800" />
      )}
      {!visible && src.startsWith(DOSSIER_PHOTOS) && <span className="text-xs text-zinc-600 dark:text-zinc-400">Photo en cours de mise en ligne.</span>}
      <BoutonPhoto label={src ? "Changer la photo" : "Choisir une photo"} onPhoto={onPhoto} />
    </div>
  );
}
