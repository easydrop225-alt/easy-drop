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
}

export const COMMUNES_ABIDJAN: CommuneTarif[] = [
  { commune: "Cocody", tarif: 1500, quartiers: ["Angré", "Riviera", "2 Plateaux", "Deux Plateaux", "Palmeraie", "Faya", "Djorobité", "M'Badon", "M'Pouto", "Abatta", "Attoban", "Bonoumin", "Saint-Jean", "Blockhaus", "Akouédo", "Danga", "Golf", "Mermoz", "Gestoci", "Bénet", "CIAD", "Ambassades"] },
  { commune: "Marcory", tarif: 1500, quartiers: ["Zone 4", "Zone 3", "Biétry", "Résidentiel", "Anoumabo", "Grand marché"] },
  { commune: "Treichville", tarif: 1500, quartiers: ["Arras", "Belleville"] },
  { commune: "Koumassi", tarif: 1500, quartiers: ["Remblais", "Campement"] },
  { commune: "Adjamé", tarif: 1500, quartiers: ["Forum", "Williamsville", "220 Logements", "Liberté"] },
  { commune: "Plateau", tarif: 1500, quartiers: ["Cité financière"] },
  { commune: "Attécoubé", tarif: 1500, quartiers: ["Abobodoumé", "Locodjro", "Agban"] },
  { commune: "Yopougon", tarif: 2000, quartiers: ["Maroc", "Niangon", "Siporex", "Toits rouges", "Lokoa", "Wassakara", "Selmer", "Gesco", "Ananeraie", "Andokoi", "Bel-Air", "Sideci", "Kouté", "Banco", "Km 17", "Azito", "Port-Bouët 2"] },
  { commune: "Abobo", tarif: 2000, quartiers: ["N'Dotré", "PK18", "Samaké", "Biabou", "Anonkoua", "Abobo Baoulé", "Avocatier", "Akeïkoi", "Dokui", "Génie 2000", "Sans Manquer", "Agbanyaté"] },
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

/**
 * Suggestions pour la saisie : communes dont le nom contient le texte tapé,
 * puis communes dont un quartier le contient (avec le quartier trouvé).
 */
export function suggestionsCommunes(saisie: string): { commune: CommuneTarif; quartier?: string }[] {
  const n = normaliserNom(saisie);
  if (!n) return COMMUNES_ABIDJAN.map((commune) => ({ commune }));
  const parNom = COMMUNES_ABIDJAN.filter((c) => normaliserNom(c.commune).includes(n)).map((commune) => ({ commune }));
  const parQuartier: { commune: CommuneTarif; quartier?: string }[] = [];
  for (const c of COMMUNES_ABIDJAN) {
    if (parNom.some((p) => p.commune === c)) continue;
    const q = c.quartiers?.find((x) => normaliserNom(x).includes(n));
    if (q) parQuartier.push({ commune: c, quartier: q });
  }
  return [...parNom, ...parQuartier];
}
