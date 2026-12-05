/**
 * Recherche d'une commande par lieu de livraison (Admin > Commandes).
 *
 * Transforme ce que l'admin tape en motif `ilike` tolérant :
 * - majuscules/minuscules ignorées (ilike) ;
 * - accents ignorés : chaque « e » et « c » (é, è, ë, ç…) et chaque
 *   espace/tiret/apostrophe devient « _ » (= n'importe quel caractère),
 *   donc « bouake » trouve « Bouaké », « port bouet » trouve « Port-Bouët » ;
 * - les caractères qui casseraient le filtre PostgREST (virgules,
 *   parenthèses, guillemets, %, _ …) sont retirés.
 * Renvoie null si la saisie est trop courte (moins de 2 caractères utiles).
 */
export function motifRechercheLieu(saisie: string): string | null {
  const propre = saisie
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9' -]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (propre.replace(/[^a-z0-9]/g, "").length < 2) return null;
  const tolerant = propre.replace(/[ec' -]/g, "_");
  return `%${tolerant}%`;
}

/** Colonnes de la commande où l'on cherche le lieu. */
export const COLONNES_LIEU = ["client_commune", "client_adresse", "ville_expedition", "gare"] as const;

/** Filtre `or` PostgREST : le motif dans n'importe laquelle des colonnes de lieu. */
export function filtreOrLieu(motif: string): string {
  return COLONNES_LIEU.map((c) => `${c}.ilike.${motif}`).join(",");
}
