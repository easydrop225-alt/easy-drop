/**
 * Fiche de suivi du jour (Admin > Commandes) : outils purs, testés.
 * Abidjan est à UTC+0 toute l'année : une journée = [AAAA-MM-JJ 00:00Z, +24 h[.
 */
export function jourValide(saisie: string | undefined, aujourdhui: Date = new Date()): string {
  if (saisie && /^\d{4}-\d{2}-\d{2}$/.test(saisie) && !Number.isNaN(Date.parse(`${saisie}T00:00:00Z`))) return saisie;
  return aujourdhui.toISOString().slice(0, 10);
}

export function bornesJour(jour: string): { debut: string; fin: string } {
  const d = new Date(`${jour}T00:00:00Z`);
  const f = new Date(d.getTime() + 24 * 3600 * 1000);
  return { debut: d.toISOString(), fin: f.toISOString() };
}

/** Prix total d'une ligne de la fiche, comme sur le bon : expédition = marchandise seule. */
export function prixFiche(o: { zone: string; frais_livraison: number }, marchandise: number): number {
  return o.zone === "hors_abidjan" ? marchandise : marchandise + o.frais_livraison;
}
