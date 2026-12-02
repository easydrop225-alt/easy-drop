/**
 * Communes desservies à Abidjan et leur tarif de livraison (grille fixée
 * par Yann le 02/12/2026, à partir de l'historique des commandes).
 * Une seule source pour toute l'application : pour changer un tarif,
 * modifier uniquement ce fichier.
 *
 * Les quartiers connus (`quartiers`) servent seulement à retrouver la bonne
 * commune quand le commercial tape un nom de quartier (« Angré » → Cocody).
 */
export interface CommuneTarif {
  commune: string;
  tarif: number;
  quartiers?: string[];
  /** Quartiers à un autre tarif que la commune (noms acceptés → tarif). */
  exceptions?: { noms: string[]; tarif: number }[];
}

export const COMMUNES_ABIDJAN: CommuneTarif[] = [
  { commune: "Cocody", tarif: 1500, quartiers: ["Angré", "Riviera", "2 Plateaux", "Deux Plateaux", "Palmeraie", "Faya", "Djorobité", "M'Badon", "M'Pouto", "Abatta", "Attoban", "Bonoumin", "Saint-Jean", "Blockhaus", "Akouédo", "Danga", "Golf", "Mermoz", "Gestoci", "Bénet", "CIAD", "Ambassades"] },
  { commune: "Marcory", tarif: 1500, quartiers: ["Zone 4", "Zone 3", "Biétry", "Résidentiel", "Anoumabo", "Grand marché"] },
  { commune: "Treichville", tarif: 1500, quartiers: ["Arras", "Belleville"] },
  { commune: "Koumassi", tarif: 1500, quartiers: ["Remblais", "Campement"] },
  { commune: "Adjamé", tarif: 1500, quartiers: ["Forum", "Williamsville", "220 Logements", "Liberté"] },
  { commune: "Plateau", tarif: 1500, quartiers: ["Cité financière"] },
  { commune: "Attécoubé", tarif: 1500, quartiers: ["Abobodoumé", "Locodjro", "Agban"] },
  // Exceptions cochées par Yann le 02/12/2026.
  { commune: "Yopougon", tarif: 2000, exceptions: [{ noms: ["Siporex"], tarif: 1500 }, { noms: ["Banco"], tarif: 1500 }], quartiers: ["Maroc", "Niangon", "Siporex", "Toits rouges", "Lokoa", "Wassakara", "Selmer", "Gesco", "Ananeraie", "Andokoi", "Bel-Air", "Sideci", "Kouté", "Banco", "Km 17", "Azito", "Port-Bouët 2"] },
  { commune: "Abobo", tarif: 2000, exceptions: [{ noms: ["Samaké"], tarif: 1500 }, { noms: ["Abobo BC", "BC"], tarif: 1500 }, { noms: ["Dokui"], tarif: 1500 }], quartiers: ["N'Dotré", "PK18", "Samaké", "Biabou", "Anonkoua", "Abobo Baoulé", "Abobo BC", "Avocatier", "Akeïkoi", "Dokui", "Génie 2000", "Sans Manquer", "Agbanyaté"] },
  { commune: "Port-Bouët", tarif: 2000, quartiers: ["Gonzagueville", "Vridi", "Aéroport", "Anani", "Adjahui", "Derrière Wharf"] },
  { commune: "Bingerville", tarif: 2000, quartiers: ["Féh Kessé", "Blatchon", "Adoha", "Gbagba", "Santaï", "Akoueso"] },
  { commune: "Anyama", tarif: 2000, quartiers: ["Ébimpé", "Abattoir"] },
  { commune: "Songon", tarif: 2500 },
  { commune: "Grand-Bassam", tarif: 3000, quartiers: ["Bassam"] },
];

/** Expédition hors Abidjan : tarif coché par défaut et minimum accepté. */
export const FRAIS_HORS_ABIDJAN_DEFAUT = 3000;
export const FRAIS_HORS_ABIDJAN_MINIMUM = 2500;

/** Minuscules, sans accents ni ponctuation : « Port-Bouët » → « port bouet ». */
export function normaliserNom(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** La commune officielle correspondant exactement au nom saisi (accents et casse ignorés). */
export function communeOfficielle(nom: string): CommuneTarif | undefined {
  const n = normaliserNom(nom);
  if (!n) return undefined;
  return COMMUNES_ABIDJAN.find((c) => normaliserNom(c.commune) === n);
}

export function tarifPourCommune(nomCommune: string): number | undefined {
  return communeOfficielle(nomCommune)?.tarif;
}

/** Tarif d'un quartier d'une commune : celui de son exception s'il en a une, sinon celui de la commune. */
function tarifQuartier(c: CommuneTarif, quartier: string): number {
  const q = ` ${normaliserNom(quartier)} `;
  if (q.trim()) {
    for (const ex of c.exceptions ?? []) {
      if (ex.noms.some((nom) => q.includes(` ${normaliserNom(nom)} `))) return ex.tarif;
    }
  }
  return c.tarif;
}

/** Tarif à cocher pour une livraison à Abidjan, selon la commune et le quartier saisis. */
export function tarifPourLieu(nomCommune: string, quartier: string): number | undefined {
  const c = communeOfficielle(nomCommune);
  return c ? tarifQuartier(c, quartier) : undefined;
}

/**
 * Suggestions pour la saisie : communes dont le nom contient le texte tapé,
 * puis communes dont un quartier le contient (avec le quartier trouvé).
 */
export function suggestionsCommunes(saisie: string): { commune: CommuneTarif; quartier?: string; tarif: number }[] {
  const n = normaliserNom(saisie);
  if (!n) return COMMUNES_ABIDJAN.map((commune) => ({ commune, tarif: commune.tarif }));
  const parNom = COMMUNES_ABIDJAN.filter((c) => normaliserNom(c.commune).includes(n)).map((commune) => ({ commune, tarif: commune.tarif }));
  const parQuartier: { commune: CommuneTarif; quartier?: string; tarif: number }[] = [];
  for (const c of COMMUNES_ABIDJAN) {
    if (parNom.some((p) => p.commune === c)) continue;
    const q = c.quartiers?.find((x) => normaliserNom(x).includes(n));
    if (q) parQuartier.push({ commune: c, quartier: q, tarif: tarifQuartier(c, q) });
  }
  return [...parNom, ...parQuartier];
}
