import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";

/**
 * Lit l'utilisateur depuis le cookie de session (getSession(), sans appel
 * réseau) et renvoie vers /connexion s'il n'y a pas de session valide.
 *
 * Évite qu'une page s'affiche « vide » avec des requêtes lancées sans
 * identifiant (id = undefined) quand la session a expiré entre le contrôle
 * du proxy et le rendu de la page (constaté le 30/11/2026 après le
 * redémarrage de Supabase). La vraie barrière de sécurité reste RLS.
 */
export async function utilisateurConnecte(supabase: SupabaseClient): Promise<User> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user?.id) redirect("/connexion");
  return session.user;
}
