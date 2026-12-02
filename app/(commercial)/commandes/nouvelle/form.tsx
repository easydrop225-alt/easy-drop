"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { creerCommande } from "../actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fourchetteFraisParDefaut } from "@/lib/calculs/calcul-livraison";
import { tarifPourCommune, tarifPourLieu, FRAIS_HORS_ABIDJAN_DEFAUT } from "@/lib/data/communes-abidjan";
import { PanierCommande } from "./panier-commande";
import { RecapitulatifCommande } from "./recapitulatif-commande";
import { TypeCommandeCard, type TypeCommande } from "./type-commande-card";
import { AjouterProduitCard } from "./ajouter-produit-card";
import { ClientCard } from "./client-card";
import { usePanierCommande, type VariantAvecStock } from "./use-panier-commande";
import { useBrouillonCommande } from "./use-brouillon-commande";
import { useConnexionCommande } from "./use-connexion-commande";
import type { Product, ZoneLivraison } from "@/types/database";

export function NouvelleCommandeForm({
  products,
  variants,
  produitPreselectionne,
  imageParVariante,
  imageParProduit,
}: {
  products: Product[];
  variants: VariantAvecStock[];
  produitPreselectionne?: string;
  imageParVariante?: Record<string, string>;
  imageParProduit?: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(creerCommande, undefined as { error?: string } | undefined);
  const formRef = useRef<HTMLFormElement>(null);

  // Première question posée à l'ouverture : simplifie tout le reste du
  // formulaire selon qu'il s'agit d'un seul produit ou de plusieurs.
  const [typeCommande, setTypeCommande] = useState<TypeCommande | null>(null);

  // Décision de Yann (17/10/2026) : plus jamais de prix saisi sans la
  // livraison. Le commercial choisit le tarif de livraison puis saisit le
  // PRIX TOTAL de la commande (produits + livraison) ; la part produits est
  // calculée et répartie automatiquement. Le mode « prix par produit » n'est
  // plus proposé (gardé dans le code du panier, mais jamais activé).
  const [modeTarification, setModeTarification] = useState<"parProduit" | "total">("total");
  const [prixTotalCommande, setPrixTotalCommande] = useState(0);

  function choisirTypeCommande(v: TypeCommande) {
    setTypeCommande(v);
  }

  const [zone, setZone] = useState<ZoneLivraison>("abidjan");
  const [commune, setCommune] = useState("");
  const [prixLivraison, setPrixLivraison] = useState(fourchetteFraisParDefaut("abidjan").min);
  const [livraisonModifieeManuellement, setLivraisonModifieeManuellement] = useState(false);
  const [clientNom, setClientNom] = useState("");
  const [clientTelephone, setClientTelephone] = useState("");
  const [clientAdresse, setClientAdresse] = useState("");
  const [observation, setObservation] = useState("");
  const [gare, setGare] = useState("");
  const [villeExpedition, setVilleExpedition] = useState("");

  const panierCommande = usePanierCommande({
    products,
    variants,
    produitPreselectionne,
    imageParVariante,
    imageParProduit,
    modeTarification,
    prixTotalCommande,
    prixLivraison,
  });

  const { brouillonRestaure, effacerBrouillon } = useBrouillonCommande(
    {
      panier: panierCommande.panier,
      modeTarification,
      prixTotalCommande,
      zone,
      commune,
      prixLivraison,
      livraisonModifieeManuellement,
      clientNom,
      clientTelephone,
      clientAdresse,
      observation,
      gare,
      villeExpedition,
    },
    {
      setPanier: panierCommande.setPanier,
      // un ancien brouillon « prix par produit » repasse en prix total
      setModeTarification: () => setModeTarification("total"),
      setPrixTotalCommande,
      setZone,
      setCommune,
      setPrixLivraison,
      setLivraisonModifieeManuellement,
      setClientNom,
      setClientTelephone,
      setClientAdresse,
      setObservation,
      setGare,
      setVilleExpedition,
    },
    fourchetteFraisParDefaut("abidjan").min
  );

  const { enLigne, envoiEnAttenteReconnexion, setEnvoiEnAttenteReconnexion } = useConnexionCommande(formRef);

  function surSoumission(e: React.FormEvent<HTMLFormElement>) {
    if (!navigator.onLine) {
      e.preventDefault();
      setEnvoiEnAttenteReconnexion(true);
      return;
    }
    effacerBrouillon();
  }

  function modifierPrixLivraison(v: number) {
    setPrixLivraison(v);
    setLivraisonModifieeManuellement(true);
  }

  function handleCommuneChange(valeur: string) {
    setCommune(valeur);
    if (tarifPourCommune(valeur) != null) setLivraisonModifieeManuellement(false);
  }

  // Tarif coché selon la commune ET le quartier (ex : Yopougon 2 000 F,
  // mais Siporex 1 500 F) — tant que le commercial n'a pas choisi lui-même.
  useEffect(() => {
    if (zone !== "abidjan" || livraisonModifieeManuellement) return;
    const tarif = tarifPourLieu(commune, clientAdresse);
    if (tarif != null) setPrixLivraison(tarif);
  }, [zone, commune, clientAdresse, livraisonModifieeManuellement]);

  // Tarif coché automatiquement (grille du 02/12/2026) : celui de la commune
  // à Abidjan, 3 000 F par défaut pour une expédition hors Abidjan. Le
  // commercial peut toujours cocher un autre tarif.
  useEffect(() => {
    if (!livraisonModifieeManuellement) {
      setPrixLivraison(zone === "hors_abidjan" ? FRAIS_HORS_ABIDJAN_DEFAUT : (tarifPourLieu(commune, clientAdresse) ?? fourchetteFraisParDefaut("abidjan").min));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zone, livraisonModifieeManuellement]);

  // Si un brouillon restauré contenait déjà un panier, on déduit le type de
  // commande plutôt que de forcer la personne à re-choisir après coup.
  useEffect(() => {
    if (typeCommande === null && panierCommande.panier.length > 0) {
      setTypeCommande(panierCommande.panier.length === 1 ? "unique" : "multiple");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brouillonRestaure]);

  return (
    <form ref={formRef} action={formAction} onSubmit={surSoumission} className="space-y-6">
      <input type="hidden" name="produitsJson" value={JSON.stringify(panierCommande.produitsJson)} />
      <input type="hidden" name="modeLivraison" value="normal" />

      {!enLigne && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
          📴 Pas de connexion internet. Continue de remplir la commande normalement : rien ne sera perdu, et elle sera envoyée automatiquement dès que la connexion reviendra.
        </div>
      )}
      {envoiEnAttenteReconnexion && enLigne && (
        <div className="rounded-xl border border-terracotta-300 bg-terracotta-50 p-3 text-sm text-terracotta-700">
          Connexion rétablie — envoi de la commande en cours...
        </div>
      )}
      {brouillonRestaure && (
        <div className="rounded-xl border border-ink-900/10 bg-beige-100 p-3 text-sm text-ink-900/70">
          Une saisie en cours a été restaurée automatiquement.
        </div>
      )}

      <TypeCommandeCard
        valeur={typeCommande}
        onChange={choisirTypeCommande}
        verrouille={panierCommande.panier.length > 0}
      />

      {typeCommande && (
        <>
          {panierCommande.panier.length > 0 && (
            <Card>
              <PanierCommande lignes={panierCommande.lignesPanierAffichage} onRetirer={panierCommande.retirerDuPanier} />
            </Card>
          )}

          {(typeCommande === "multiple" || panierCommande.panier.length === 0) && (
            <AjouterProduitCard
              panierNonVide={panierCommande.panier.length > 0}
              productsDisponibles={panierCommande.productsDisponibles}
              stagingProductId={panierCommande.stagingProductId}
              onSelectionnerProduit={panierCommande.selectionnerProduit}
              stagingVariantes={panierCommande.stagingVariantes}
              stagingQuantites={panierCommande.stagingQuantites}
              onQuantiteChange={panierCommande.setStagingQuantite}
              modeTarification={modeTarification}
              stagingPrixVente={panierCommande.stagingPrixVente}
              onPrixVenteChange={panierCommande.setStagingPrixVente}
              stagingQuantiteTotale={panierCommande.stagingQuantiteTotale}
              stagingBenefice={panierCommande.stagingBenefice}
              stagingProduit={panierCommande.stagingProduit}
              stagingHorsFourchette={panierCommande.stagingHorsFourchette}
              onAjouter={panierCommande.ajouterAuPanier}
              imageParVariante={imageParVariante}
              imageParProduit={imageParProduit}
              observation={observation}
              onObservationChange={setObservation}
            />
          )}

          <ClientCard
            clientNom={clientNom}
            onClientNomChange={setClientNom}
            clientTelephone={clientTelephone}
            onClientTelephoneChange={setClientTelephone}
            zone={zone}
            onZoneChange={setZone}
            commune={commune}
            onCommuneChange={handleCommuneChange}
            clientAdresse={clientAdresse}
            onClientAdresseChange={setClientAdresse}
            prixLivraison={prixLivraison}
            onPrixLivraisonChange={modifierPrixLivraison}
            livraisonDansRecapitulatif
            gare={gare}
            onGareChange={setGare}
            villeExpedition={villeExpedition}
            onVilleExpeditionChange={setVilleExpedition}
          />

          <RecapitulatifCommande
            nombreProduits={panierCommande.panier.length}
            quantiteTotale={panierCommande.quantiteTotalePanier}
            modeTarification={modeTarification}
            zone={zone}
            prixLivraison={prixLivraison}
            onChangePrixLivraison={modifierPrixLivraison}
            prixTotalCommande={prixTotalCommande}
            onChangePrixTotalCommande={setPrixTotalCommande}
            prixVenteTotalPanier={panierCommande.prixVenteTotalPanier}
            prixTotalAvecLivraison={panierCommande.prixTotalAvecLivraison}
            beneficeTotalPanier={panierCommande.beneficeTotalPanier}
          />

          {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
          <Button
            type="submit"
            disabled={pending || panierCommande.panier.length === 0 || (modeTarification === "total" && panierCommande.prixProduitsSeuls <= 0)}
            className="w-full"
            size="lg"
          >
            {pending
              ? "Création en cours..."
              : !enLigne
                ? "Enregistrer (envoi dès la reconnexion)"
                : panierCommande.panier.length === 0
                  ? "Ajoute au moins un produit"
                  : modeTarification === "total" && panierCommande.prixProduitsSeuls <= 0
                    ? prixTotalCommande <= 0
                      ? "Renseigne le prix total"
                      : "Le prix total doit dépasser la livraison"
                    : "Valider la commande"}
          </Button>
        </>
      )}
    </form>
  );
}
