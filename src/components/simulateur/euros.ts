export const euros = (n: number) => `${(Math.round(n) || 0).toLocaleString("fr-FR")}\u00a0€`;
