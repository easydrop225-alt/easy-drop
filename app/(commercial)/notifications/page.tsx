import { utilisateurConnecte } from "@/lib/auth/utilisateur-connecte";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { Notification } from "@/types/database";
import { MarquerToutesLuesButton } from "./marquer-lues-button";

export default async function NotificationsCommercialPage() {
  const supabase = await createClient();
  // getSession() lit la session depuis le cookie, sans appel réseau
  // systématique vers Supabase à chaque affichage de page (contrairement
  // à getUser()) — l'id récupéré ici ne sert qu'à filtrer les propres
  // données de la personne, déjà protégées indépendamment par les
  // policies RLS de la base de données.
  const user = await utilisateurConnecte(supabase);

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("destinataire_id", user?.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const list = (notifications ?? []) as Notification[];
  const nonLues = list.filter((n) => !n.lu).length;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        {nonLues > 0 && <MarquerToutesLuesButton />}
      </div>
      <div className="space-y-2">
        {list.map((n) => (
          <Link key={n.id} href={n.lien ?? "#"}>
            <Card className={n.lu ? "opacity-60" : "border-terracotta-400/40"}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{n.titre}</p>
                  <p className="text-sm text-ink-900/60">{n.message}</p>
                </div>
                <span className="shrink-0 text-xs text-ink-900/40">{formatDate(n.created_at)}</span>
              </div>
            </Card>
          </Link>
        ))}
        {list.length === 0 && <p className="text-ink-900/60">Aucune notification pour l'instant.</p>}
      </div>
    </div>
  );
}
