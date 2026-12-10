import Form from "next/form";
import { createClient } from "@/lib/supabase/server";
import { formatFCFA } from "@/lib/utils";
import { libelleArticle } from "@/lib/produits/libelle-variante";
import { bornesJour, jourValide, prixFiche } from "@/lib/commandes/fiche-du-jour";
import { ImprimerFiche } from "./imprimer-fiche";
import type { Order, OrderItem, Product, ProductVariant, Profile } from "@/types/database";

type Ligne = Pick<Order, "id" | "numero_commande" | "client_commune" | "client_adresse" | "zone" | "frais_livraison" | "ville_expedition" | "gare"> & {
  profiles: Pick<Profile, "nom" | "prenom" | "nom_boutique"> | null;
  order_items: (Pick<OrderItem, "quantite" | "prix_vente_unitaire"> & {
    products: Pick<Product, "nom"> | null;
    product_variants: ProductVariant | null;
  })[];
};

/**
 * Fiche de suivi du jour : toutes les commandes dont le bon de livraison a été
 * imprimé le jour choisi (colonne orders.bon_imprime_le, remplie à l'impression).
 * À imprimer pour cocher à la main avant de mettre à jour les statuts.
 */
export default async function FicheDuJourPage({ searchParams }: { searchParams: Promise<{ jour?: string }> }) {
  const { jour: jourParam } = await searchParams;
  const jour = jourValide(jourParam);
  const { debut, fin } = bornesJour(jour);
  const supabase = await createClient();

  const { data } = await supabase
    .from("orders")
    .select(
      "id, numero_commande, client_commune, client_adresse, zone, frais_livraison, ville_expedition, gare, profiles(nom, prenom, nom_boutique), order_items(quantite, prix_vente_unitaire, products(nom), product_variants(*))"
    )
    .gte("bon_imprime_le", debut)
    .lt("bon_imprime_le", fin)
    .order("client_commune", { ascending: true })
    .order("bon_imprime_le", { ascending: true });

  const lignes = ((data ?? []) as unknown as Ligne[]).map((o) => {
    const marchandise = o.order_items.reduce((a, i) => a + i.prix_vente_unitaire * i.quantite, 0);
    return {
      id: o.id,
      numero: o.numero_commande,
      boutique: o.profiles?.nom_boutique || `${o.profiles?.prenom ?? ""} ${o.profiles?.nom ?? ""}`.trim() || "—",
      produits: o.order_items.map((i) => `${i.quantite > 1 ? `${i.quantite} × ` : ""}${libelleArticle(i.products?.nom, i.product_variants)}`),
      lieu:
        o.zone === "hors_abidjan"
          ? `Expédition → ${o.ville_expedition ?? o.client_commune}${o.gare ? ` (${o.gare})` : ""}`
          : [o.client_commune, o.client_adresse].filter(Boolean).join(" — "),
      prix: prixFiche(o, marchandise),
      marchandise,
    };
  });
  const totalHorsLivraison = lignes.reduce((a, l) => a + l.marchandise, 0);
  const dateLisible = new Date(`${jour}T12:00:00Z`).toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });

  return (
    <div className="mx-auto max-w-4xl">
      {/* Feuille A4 classique (le bon de livraison, lui, garde son format thermique). */}
      <style>{`@page { size: A4 portrait; margin: 12mm; }`}</style>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 print:hidden">
        <Form action="/admin/commandes/fiche-du-jour" className="flex flex-wrap items-end gap-2">
          <label className="text-sm">
            <span className="mb-1 block text-ink-900/60">Journée</span>
            <input type="date" name="jour" defaultValue={jour} className="rounded-xl border border-ink-900/15 bg-surface px-3 py-2 text-sm" />
          </label>
          <button type="submit" className="rounded-xl border border-ink-900/15 px-4 py-2 text-sm font-medium hover:bg-beige-100">
            Afficher
          </button>
        </Form>
        <ImprimerFiche />
      </div>

      <div className="rounded-2xl bg-surface p-4 print:rounded-none print:p-0">
        <h1 className="text-xl font-semibold">Fiche de suivi — bons imprimés le {dateLisible}</h1>
        <p className="mb-4 text-sm text-ink-900/60">
          {lignes.length} commande{lignes.length !== 1 ? "s" : ""} · coche chaque commande livrée, puis mets à jour les statuts dans l&apos;application.
        </p>

        {lignes.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-900/60">Aucun bon de livraison imprimé ce jour-là.</p>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-ink-900 text-left">
                <th className="w-8 py-2 pr-2">✓</th>
                <th className="py-2 pr-2">Boutique</th>
                <th className="py-2 pr-2">Produit</th>
                <th className="py-2 pr-2">Lieu de livraison</th>
                <th className="py-2 text-right">Prix total</th>
              </tr>
            </thead>
            <tbody>
              {lignes.map((l) => (
                <tr key={l.id} className="break-inside-avoid border-b border-ink-900/20 align-top">
                  <td className="py-2 pr-2">
                    <span className="inline-block h-5 w-5 rounded border-2 border-ink-900" aria-hidden />
                  </td>
                  <td className="py-2 pr-2">
                    <span className="font-medium">{l.boutique}</span>
                    <span className="block text-xs text-ink-900/50">{l.numero}</span>
                  </td>
                  <td className="py-2 pr-2">
                    {l.produits.map((p, k) => (
                      <span key={k} className="block">{p}</span>
                    ))}
                  </td>
                  <td className="py-2 pr-2">{l.lieu}</td>
                  <td className="whitespace-nowrap py-2 text-right">
                    <span className="font-medium">{formatFCFA(l.prix)}</span>
                    {/* Prix sans la livraison, en petit gris sous le total. */}
                    <span className="block text-xs text-ink-900/50">({formatFCFA(l.marchandise)} sans livr.)</span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-ink-900">
                <td colSpan={4} className="py-3 pr-2 text-right font-semibold">Total (hors livraison)</td>
                <td className="whitespace-nowrap py-3 text-right text-base font-bold">{formatFCFA(totalHorsLivraison)}</td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
}
