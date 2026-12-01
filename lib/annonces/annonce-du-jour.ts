/**
 * Annonce affichée aux commerciaux à leur 1re ouverture de l'appli de la
 * journée (une fois par jour et par appareil), jusqu'à la date `fin` incluse.
 * Pour une nouvelle annonce : déposer l'image dans public/annonces/ et
 * modifier ces valeurs. Mettre `ANNONCE_DU_JOUR = null` pour n'en afficher aucune.
 */
export type Annonce = {
  id: string;
  debut: string; // AAAA-MM-JJ (heure d'Abidjan = UTC)
  fin: string; // AAAA-MM-JJ inclus
  image: string;
  largeur: number;
  hauteur: number;
  alt: string;
  bouton: string;
};

export const ANNONCE_DU_JOUR: Annonce | null = {
  id: "decembre-2026",
  debut: "2026-12-01",
  fin: "2026-12-07",
  image: "/annonces/decembre-2026.webp",
  largeur: 941,
  hauteur: 1672,
  alt: "Excellent mois de décembre ! Bonne chance à tous nos commerciaux — l'équipe Easy Drop",
  bouton: "C'est parti ! 🚀",
};

/** Date du jour au format AAAA-MM-JJ (Abidjan = UTC). */
export function jourAbidjan(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

/** L'annonce doit-elle être montrée ce jour-là ? */
export function annonceActive(a: Annonce | null, jour: string): a is Annonce {
  return !!a && jour >= a.debut && jour <= a.fin;
}

export function cleVue(a: Annonce, jour: string): string {
  return `annonce-vue:${a.id}:${jour}`;
}
