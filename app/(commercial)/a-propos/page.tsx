import { Card } from "@/components/ui/card";
import { StatutBadge } from "@/components/ui/badge";
import type { OrderStatut } from "@/types/database";

// Signification de chaque statut de commande, dans l'ordre du parcours habituel.
const STATUTS: { statut: OrderStatut; texte: string }[] = [
  {
    statut: "confirmation",
    texte:
      "Ta commande est bien enregistrée. L'équipe Easy Drop doit encore la vérifier avant de la préparer. Tu peux encore modifier le prix de vente si besoin.",
  },
  {
    statut: "traitement",
    texte:
      "La commande est validée : l'équipe Easy Drop prépare le colis. Le prix de vente reste modifiable jusqu'au départ en livraison.",
  },
  {
    statut: "livraison",
    texte:
      "Le colis est parti avec le livreur et il est en route vers ton client. Tu reçois une notification à ce moment-là. Garde ton téléphone à portée de main au cas où le client t'appelle.",
  },
  {
    statut: "livree",
    texte:
      "Le client a reçu son colis : la vente est réussie ! Ton bénéfice apparaît dans « Mes gains » et te sera versé.",
  },
  {
    statut: "relance",
    texte:
      "La livraison n'a pas pu se faire (client absent, injoignable ou qui a demandé un report). Une nouvelle date est prévue : appelle ton client pour la confirmer et le motiver à recevoir son colis. Après 2 relances sans livraison réussie, la commande est annulée.",
  },
  {
    statut: "annulee",
    texte:
      "La commande ne sera pas livrée. Le motif s'affiche sur la fiche de la commande. Aucun bénéfice n'est versé pour une commande annulée.",
  },
];


export default function AProposPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">À propos d'Easy Drop</h1>

      <Card className="space-y-2">
        <h2 className="font-medium">Qu'est-ce qu'Easy Drop ?</h2>
        <p className="text-sm text-ink-900/70">
          Easy Drop est une plateforme qui permet à toute personne de vendre des produits sans acheter de stock.
          Tu choisis les produits du catalogue, tu trouves des clients, puis Easy Drop s'occupe de la préparation
          et de la livraison. Tu gagnes une commission sur chaque vente.
        </p>
      </Card>

      <Card className="space-y-2">
        <h2 className="font-medium">Comment ça fonctionne ?</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-900/70">
          <li>Inscription</li>
          <li>Consultation du catalogue</li>
          <li>Partage des produits</li>
          <li>Réception des commandes</li>
          <li>Validation</li>
          <li>Préparation</li>
          <li>Livraison</li>
          <li>Paiement de tes bénéfices</li>
        </ol>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-medium">Que signifient les statuts de tes commandes ?</h2>
        <p className="text-sm text-ink-900/70">
          Chaque commande passe par plusieurs étapes. Le statut affiché dans « Commandes » te dit où elle en est.
          Parcours habituel : En attente de confirmation → En traitement → En cours de livraison → Livrée.
        </p>
        <ul className="space-y-3">
          {STATUTS.map(({ statut, texte }) => (
            <li key={statut} className="space-y-1">
              <StatutBadge statut={statut} />
              <p className="text-sm text-ink-900/70">{texte}</p>
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink-900/70">
          🔔 Tu reçois une notification quand ta commande passe en livraison, est livrée, est à relancer ou est annulée.
        </p>
      </Card>

      <Card className="space-y-2">
        <h2 className="font-medium">Les principaux onglets</h2>
        <ul className="space-y-1.5 text-sm text-ink-900/70">
          <li><strong>Dashboard</strong> — Suis toutes tes performances.</li>
          <li><strong>Catalogue</strong> — Découvre tous les produits disponibles.</li>
          <li><strong>Commandes</strong> — Consulte tes commandes en temps réel.</li>
          <li><strong>Mes gains</strong> — Retrouve tous tes bénéfices et leur historique.</li>
          <li><strong>Profil</strong> — Modifie tes informations personnelles.</li>
        </ul>
      </Card>
    </div>
  );
}
