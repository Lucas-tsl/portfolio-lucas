// Lien direct vers une boutique : /ville?boutique=jozz (identifiants de BRANDS). Utilisé par les pages des boutiques.
export function arriveeDemandee(entrees, recherche = location.search) {
  const id = new URLSearchParams(recherche).get('boutique');
  return id ? entrees.find((e) => e.zone && e.zone.brand.id === id) : undefined;
}
