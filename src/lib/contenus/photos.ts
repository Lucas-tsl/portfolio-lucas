// Photos envoyées depuis l'admin. Le navigateur les redresse, les réduit et les convertit en JPEG (ce qui retire la position GPS) ;
// le build en fait ensuite des WebP et AVIF (scripts/photos-envoyees.mjs).
import type { PhotoEnvoyee } from "./github";

export const DOSSIER_PHOTOS = "/images/envois/";
export const PHOTOS_MAX = 12;
/** 1,2 Mo en base64 : tient dans une ligne de la base D1 (2 Mo), pour les brouillons */
export const TAILLE_BASE64_MAX = 1_600_000;

const NOM = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const adressePhoto = (nom: string) => `${DOSSIER_PHOTOS}${nom}.webp`;

/** Contrôle serveur : nom sans chemin, vrai JPEG, taille bornée */
export function photosValides(photos: unknown): photos is PhotoEnvoyee[] {
  return (
    Array.isArray(photos) &&
    photos.length <= PHOTOS_MAX &&
    photos.every(
      (p) =>
        typeof p?.nom === "string" && p.nom.length <= 80 && NOM.test(p.nom) &&
        typeof p.donnees === "string" && p.donnees.length <= TAILLE_BASE64_MAX && p.donnees.startsWith("/9j/") && /^[A-Za-z0-9+/]+=*$/.test(p.donnees)
    )
  );
}

/** « IMG 1234 (été).HEIC » → « img-1234-ete » */
export const nomDepuis = (fichier: string) =>
  fichier.replace(/\.[^.]+$/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50).replace(/-$/, "") || "photo";
