# Easy Drop — Contexte du projet (lu automatiquement par Claude Code)

Plateforme de dropshipping interne pour la Côte d'Ivoire. Yann (le propriétaire) recrute des commerciaux qui revendent des produits sans détenir de stock ; Easy Drop gère préparation et livraison.

## Infos essentielles

- **Dépôt** : `easydrop225-alt/easy-drop`, branche `main`, tout le code est **à la racine du dépôt** (pas de sous-dossier `frontend/`).
- **Stack** : Next.js 15 (App Router) + TypeScript + Tailwind + shadcn/ui + Supabase (Postgres/Auth/Storage/Realtime).
- **Hébergement** : Vercel, `https://easy-drop-kappa.vercel.app`.
- **Supabase Project ID** : `rnvpqudjjtfyidowthcj` (région eu-west-1 — la latence Abidjan↔Europe est une contrainte physique connue, pas un bug).
- **Compte super admin** : `easydrop225@gmail.com`.
- Yann ne connaît pas la programmation : explications simples, guidage clic par clic pour tout ce qui touche aux interfaces externes (Vercel, Supabase, GitHub). Il préfère les interfaces web au terminal, mais un jeton GitHub (PAT, scope Contents + Workflows) a été mis en place pour permettre un push direct par Claude — proposer de l'utiliser plutôt que de faire tout re-uploader manuellement.
- Le connecteur **Supabase MCP** est disponible et connecté (project_id ci-dessus) : utiliser `apply_migration`, `execute_sql` etc. directement plutôt que de demander à Yann de coller du SQL dans le Dashboard.

## Règles de travail non négociables

1. **Toujours retélécharger le dépôt réel avant de modifier** (`git pull`), ne jamais supposer l'état du code à partir de la mémoire de conversation.
2. **Toujours vérifier avant de livrer** : `npm install`, `npm run build`, `npx vitest run`, `npm run type-check` — les 4 doivent passer avant tout commit/push. Ne jamais pousser un code non testé.
3. **Toujours nettoyer avant de committer** : `rm -rf node_modules .next .env.local tsconfig.tsbuildinfo` (ces artefacts ne doivent jamais partir sur GitHub — voir `.gitignore`).
4. `pip install` nécessite `--break-system-packages` dans cet environnement si applicable ; sinon `npm`/`npx` classiques.
5. Attendre ~60-90s après un push avant de vérifier le pipeline CI (GitHub Actions met du temps à démarrer).
6. RLS (Row Level Security) est la vraie barrière de sécurité de l'app — toute vérification d'auth applicative (middleware, pages) est un confort UX, pas la protection ultime. Utiliser `getSession()` (lit le cookie, pas d'appel réseau) plutôt que `getUser()` dans les pages/layouts pour la vitesse ; réserver `getUser()` aux Server Actions qui font de vraies écritures sensibles.
7. **Fluidité = priorité constante.** Toujours paralléliser les requêtes indépendantes (`Promise.all`), jamais de balises `<a href="/...">` pour la navigation interne (toujours `next/link`), toujours vérifier qu'un nouveau composant n'ajoute pas de requête réseau évitable.

8. **Sessions automatisées (audit quotidien, routines Claude Code on the web) : ne jamais pousser sur `main`.** Chaque push sur `main` est déployé en production sur Vercel, sans validation humaine. Une session automatisée pousse sur une branche `claude/audit-AAAA-MM-JJ` et ouvre une pull request (les branches `claude/*` sont toujours acceptées, aucun réglage spécial requis). Si un push est refusé : s'arrêter, ne rien contourner (pas de token GitHub en variable d'environnement, pas de force push, pas d'autre remote), laisser le diff dans la sortie de la session et signaler le blocage clairement.
9. **Base de données et code vont ensemble.** Une migration Supabase appliquée par une session est active en production immédiatement, avant tout merge. Ne jamais appliquer une migration qui casse le code actuellement en ligne (ex : retirer un droit d'exécution, renommer une colonne) sans que le code correspondant soit dans la même pull request, et décrire chaque migration (nom + effet) dans la description de la PR.

## Schéma de base de données — points clés à connaître

- `products` : produits, avec `prix_fournisseur`, `prix_min_conseille`/`prix_max_conseille`, `couleurs[]`, `tailles[]`, `actif`. RLS : `actif = true OR auth.uid() IS NOT NULL` (tout utilisateur connecté voit tout, y compris désactivés — affichés grisés côté UI).
- `product_variants` : `couleur`, `taille`, `nom` (label personnalisé, remplace couleur/taille si renseigné), `prix_fournisseur` (surcharge celui du produit si renseigné — voir `lib/calculs/prix-variante.ts` pour la règle centralisée, ne jamais la dupliquer ailleurs).
- `media` : `product_id` + `product_variant_id` (nullable — une photo peut être liée à une variante précise plutôt qu'au produit en général).
- `orders` / `order_items` : une commande peut contenir plusieurs produits différents (panier), chaque ligne garde son propre `prix_fournisseur_unitaire` figé au moment de la vente (historique jamais affecté par un changement de prix ultérieur).
- `activity_logs` : journal (statuts de commande + connexions/déconnexions/inscriptions avec IP). Écritures via la fonction SQL `journaliser_connexion` (security definer) — jamais d'insert direct (RLS ne l'autorise qu'en lecture, réservée aux admins).
- `comptes_lies` : bascule rapide entre comptes (ex : super admin ↔ compte test) sans redemander de mot de passe — stocke des refresh tokens, écritures toujours via le client admin (service role), jamais côté client.
- `push_subscriptions` : contrainte unique sur `(endpoint, user_id)` (pas juste `endpoint`) — un même appareil peut être abonné pour plusieurs comptes liés en même temps.
- Migrations 1 à 26 appliquées en production. Le dossier de migrations SQL n'est **pas** dans ce dépôt Git (il vivait dans un zip séparé) — toute nouvelle migration se fait directement via l'outil Supabase MCP (`apply_migration`), pas via un fichier local à committer.

## Décisions produit à respecter

- **Historique limité à 3 mois** sur commandes/paiements/gains pour la performance ; totaux à vie préservés séparément.
- **Pas de mise en cache (`revalidate`) sur les pages qui lisent `cookies()`** (auth) — testé, incompatible, laisser tel quel.
- **2FA retirée** à la demande de Yann (comme Sentry, pour le poids de page) — ne pas re-suggérer sans qu'il le redemande.
- **Vitrine publique simplifiée** : plus de catalogue public avant inscription — `/` redirige directement vers `/inscription` (logo + formulaire).
- **Mot de passe** : 6 caractères min + majuscule + minuscule + chiffre + symbole (`components/ui/password-input.tsx`). Réinitialisation par email nécessite une vraie adresse (beaucoup de commerciaux n'en ont pas, juste un téléphone → email fictif `@easydrop.local` généré, non joignable) : pour ces comptes, utiliser le bouton **Admin > Commerciaux > Réinitialiser mot de passe** (génère un mot de passe temporaire, à transmettre par WhatsApp).
- **Notifications push** : iOS exige que le site soit installé sur l'écran d'accueil (Safari uniquement) et iOS ≥ 16.4 — sans ça, aucune notification ne peut fonctionner, ce n'est pas un bug.

## Ce qui a été construit (dans l'ordre, résumé — voir `git log` pour le détail exact)

**Base (avant cette session)** : schéma complet, auth, catalogue avec variantes, commandes, stocks, dashboards, paiements, Google Sheets (3 feuilles), notifications push, parrainage (codes/points/niveaux), onboarding, formations, PWA.

**Cette session (191 commits)**, dans l'ordre :
1. Fix build cassé (`tailwind.config.js`/`next.config.js` disparus) + photos cassées.
2. Mot de passe oublié (avec le vrai fix : route `/auth/callback` pour échanger le code Supabase — un simple lien direct ne suffit pas), réinitialisation admin, afficher/masquer mot de passe, règles de complexité.
3. Cron quotidien anti-pause Supabase (`/api/cron/keep-alive`, protégé par `CRON_SECRET`).
4. Panier multi-produits (plusieurs produits différents par commande) + mode "prix par produit" ou "un seul prix total" (incluant la livraison, réparti automatiquement).
5. Mode sombre (variables CSS, pas de classes `dark:` dispersées) + contour des champs corrigé (option validée : `#8A8178`).
6. Refonte catalogue : recherche directe (plus de navigation par catégorie), intervalle de prix, disponibilité visible (grisé + "Non disponible"), produits désactivés visibles mais image seule (opacité 75%), badge "Nouveau", favoris (localStorage), bouton "Voir le produit".
7. Variantes enrichies : nom personnalisé, photo choisie parmi celles déjà uploadées, prix fournisseur propre à la variante, génération en masse (couleur × taille), modification à tout moment.
8. Optimisations performance (la plus grosse partie du travail) :
   - `loading.tsx`/`error.tsx` sur tout l'espace (écrans de chargement + erreurs propres).
   - Images converties en `next/image` (9/10 — le reçu d'expédition reste `<img>`, hauteur non fixe).
   - **Bug majeur trouvé et corrigé** : 21 fichiers utilisaient `<a href="/...">` au lieu de `next/link` → rechargement complet de page à chaque clic. Toujours vérifier ça pour tout nouveau lien interne.
   - `getUser()` → `getSession()` dans le middleware et 10 pages (évite un appel réseau par navigation).
   - Requêtes parallélisées partout où c'était séquentiel sans nécessité.
   - Vraie pagination sur Admin > Commandes (100/page) au lieu d'un plafond fixe à 1000.
   - Fix iOS : `viewport-fit=cover` + `min-h-dvh` + marges de sécurité (barre de nav ne disparaissait plus sous la barre gestuelle).
9. Sécurité : blocage après 5 échecs de connexion (15 min), limite d'inscriptions par IP (3/30 min), `sitemap.xml`/`robots.txt`, alerte push admin sur erreur technique réelle (`/api/log-error`).
10. Bascule rapide entre comptes liés (super admin only, sans redemander de mot de passe) + notifications push partagées entre comptes liés sur le même appareil.
11. Nettoyage technique : fichiers volumineux découpés (`form.tsx` commande, `variantes-manager.tsx`), calcul de prix fournisseur centralisé et testé, page fantôme supprimée.
12. Nouveau logo/icône appliqué partout (favicon, PWA, badge notification).

### Ajouts récents (septembre 2026)

- Rôle `fournisseur_externe` : comptes créés par l'admin (Admin > Fournisseurs), espace `/fournisseur` (produits + commandes contenant leurs produits, sans jamais voir le commercial). Produits soumis en attente puis validés/refusés par l'admin ; +10 % de marge ajoutés automatiquement à `prix_fournisseur` (le prix brut du fournisseur est conservé dans `prix_fournisseur_externe_brut`). Statut de commande pilotable par le fournisseur uniquement si la commande est 100 % à lui, sinon seulement `statut_preparation_fournisseur` sur ses lignes.
- Livreurs (Admin > Paramètres, assignation dans Admin > Commandes, jamais visible côté commercial) ; impression du bon fait passer `confirmation` ou `traitement` → `livraison` (En cours de livraison).
- Produit vendu à la pièce ou par lot (`type_offre`, `quantite_par_lot`) ; produit désactivé automatiquement quand le stock de toutes ses variantes tombe à 0 ; le stock exact n'est jamais montré aux commerciaux (seulement En stock / Rupture).
- Articles de commande affichés « Produit — Variante » partout (helper `lib/produits/libelle-variante.ts`) ; le bon imprimable n'affiche pas le prix détaillé par ligne, seulement le prix global.
- Admin > Paiements : menu déroulant « Paiements effectués par commercial » (tous les paiements depuis l'inscription, sans limite de 3 mois). Bouton « ← Retour » sur toutes les pages des 3 espaces (`components/shared/bouton-retour.tsx`), masqué sur la page d'accueil de l'espace et à l'impression.
- Une commande « à relancer » compte comme **nouvelle** (badge rouge, onglet Nouvelles, compteur du menu, dashboard) dès que sa date de relance est arrivée, jusqu'à l'impression du bon (qui la passe en livraison) — règle unique dans `lib/commandes/est-nouvelle.ts`. Le bouton Retour garde sa propre pile de pages (sessionStorage) pour revenir précisément à la page d'avant.
- Relance : la notification « à relancer » (trigger `on_order_status_changed`) demande au commercial d'appeler son client pour confirmer la nouvelle date, avec le motif et le numéro de relance (1/2, 2/2 = dernière) ; règle métier : après 2 relances sans livraison, l'admin annule (manuel, pas automatique). Compteur = passages EN relance dans `activity_logs` (relance → relance = simple correction de date, non compté) ; affiché sur la fiche admin, et bandeau « Appelle ton client » (bouton Appeler uniquement, pas de WhatsApp — choix de Yann) sur la fiche commande du commercial.
- Nouvelle commande (décision de Yann, 17/10/2026) : plus jamais de prix saisi sans la livraison, pour un produit comme pour plusieurs. Dans le récapitulatif : bloc « Livraison » (tarifs à cocher 0 / 1 500 / 2 000 / 2 500 / 3 000 / 3 500 / 4 000 F, `TARIFS_LIVRAISON`, présélection selon la commune), puis « Prix total de la commande (prix du produit + prix de la livraison) » ; part produits = total − livraison, répartie au prorata des quantités. Le mode « prix par produit » n'est plus proposé (carte supprimée ; `modeTarification` toujours "total", brouillons anciens convertis).
- Prix d'une commande enregistrée (17/10/2026) : formulaire unique `components/commandes/prix-commande-form.tsx` (prix total = produits + livraison, total ↔ lignes liés, répartition `lib/calculs/prix-commande.ts`). **Admin** (`modifierPrixCommandeAdmin`) : livraison, quantités (stock corrigé sauf commande annulée), prix de vente et total, à tout moment, même en livraison. **Commercial** (`modifierPrixMaCommande`) : prix de vente et total seulement, livraison verrouillée, uniquement en confirmation/traitement. L'admin peut aussi **retirer des produits** d'une commande (bouton « 🗑 Retirer » / « Remettre », au moins 1 produit gardé) : stock restitué (sauf commande annulée), ligne supprimée via le client service role après vérification du rôle admin (pas de policy DELETE sur `order_items`), bénéfice en attente supprimé en cascade ; refusé si le bénéfice de la ligne est déjà payé. Quantité et prix retirés des formulaires « Informations » (ils ne géraient que la 1re ligne). Pas de garde en base sur `frais_livraison` (migration proposée refusée par Yann le 17/10) : la protection repose sur les actions serveur.
- Inscription (25/10/2026) : un commercial bloqué ne voyait pas pourquoi (mot de passe sans symbole + bandeau « Installer Easy Drop » qui recouvrait règles, bouton et erreur). Le bandeau d'installation est masqué sur /inscription, /connexion, /mot-de-passe-oublie, /reinitialiser-mot-de-passe ; le bouton reste grisé (« Complète le mot de passe ») avec un message « il manque : … » tant que les règles ne sont pas toutes respectées (`criteresManquants`).
- Admin > Produits : un produit désactivé reste cliquable pour l'admin (carte « Désactivé » + « Ouvrir pour réactiver », prop `ouvrableSiDesactive` de `ProductCard`/`CatalogueRecherche`) ; côté commercial il reste non cliquable.
- Stock des produits SANS variantes (20/11/2026) : variante « Standard » invisible (nom/couleur/taille nuls, `estVarianteStandard`) créée quand l'admin renseigne le stock (champ « Stock disponible » de la fiche produit, ou « Définir » dans Admin > Stocks qui liste maintenant TOUS les produits, y compris « Stock non suivi ») — helper `lib/produits/stock-produit.ts`. Décrément, restitution, alerte et désactivation à 0 marchent alors comme pour les variantes. `libelleArticle` n'ajoute pas « — Standard » ; côté commande, simple champ « Quantité ». Stock laissé vide = non suivi (toujours disponible). Description du produit visible et copiable par le commercial sur la fiche catalogue (`DescriptionCopiable`).
- Grille de livraison par commune (02/12/2026, choisie par Yann d'après l'historique des 494 commandes) : `lib/data/communes-abidjan.ts`, seule source. Cocody, Marcory, Treichville, Koumassi, Adjamé, Plateau, Attécoubé 1 500 F ; Yopougon, Abobo, Port-Bouët, Bingerville, Anyama 2 000 F ; Songon 2 500 F ; Grand-Bassam 3 000 F ; quartiers en exception (`exceptions`, tarif selon commune + quartier via `tarifPourLieu`) : Siporex (Yopougon ; Banco repassé à 2 000 F le 02/12), Samaké, Abobo BC et Dokui (Abobo) à 1 500 F ; hors Abidjan 3 000 F coché par défaut, 2 500 F minimum (refusé en dessous côté serveur, tarifs inférieurs grisés). La commune d'Abidjan doit être choisie dans la liste (les quartiers connus mènent à leur commune : « Angré » → Cocody, quartier prérempli) et est enregistrée sous son nom officiel. Les anciennes commandes gardent leur commune en texte libre.
- Notifications de motivation automatiques (`/api/cron/motivation`, 8h et 19h, un jour sur deux) ; des tâches ponctuelles peuvent être programmées via `pg_cron` dans Supabase.
- Parrainage supprimé de l'interface (tables et données conservées en base volontairement).
- Migrations numérotées jusqu'à 37 + celles de l'audit du 15/09.

## Quotas gratuits (Vercel Hobby + Supabase Free) — à préserver

- Images : `next.config.js` fixe `minimumCacheTTL` à 31 jours, WebP seul, tailles limitées — ne pas revenir aux valeurs par défaut (recalcul toutes les heures = quota « Image Optimization » Vercel épuisé).
- Uploads Storage : `cacheControl: "31536000"` (noms de fichiers horodatés, jamais réécrits).
- Vidéos : `preload="none"` + poster sur la fiche produit ; compression automatique 720p / 1,5 Mb/s dans le navigateur à l'upload (`lib/media/compresser-video.ts`, mediabunny/WebCodecs, H.264 — indisponible dans le Chromium de test, testé en VP9) ; bouton « Alléger » / « Tout alléger » (Admin > Produits) pour remplacer les vidéos déjà en ligne ; avertissement au-delà de 15 Mo si le navigateur ne sait pas compresser. Les vidéos lourdes sont la 1re source d'egress Supabase (3,5 Go en 24 h mesurés le 10/10/2026, quota gratuit 5 Go/mois).
- Déconnexion en `scope: "local"` (sinon la bascule entre comptes liés casse).

## Pièges déjà rencontrés (ne pas refaire)

- Le tarball GitHub extrait avec `--strip-components=1` donne le code à la racine — ne pas chercher un dossier `frontend/` qui n'existe pas (a cassé le pipeline CI une fois).
- `next/dynamic` avec `ssr: false` est interdit dans un Server Component.
- `cookies().set()` ne peut s'exécuter que dans une Server Action ou un Route Handler, jamais dans le rendu d'une page classique — d'où la nécessité de `/auth/callback` en Route Handler pour la réinitialisation de mot de passe.
- Un upload GitHub par interface web est limité à ~100 fichiers par lot, et glisser plusieurs dossiers sans valider entre chaque fait tout planter (fichiers imbriqués au mauvais endroit) — plus un souci depuis qu'on pousse directement via `git` avec le token.
- **Boucle RLS** : deux tables dont les policies se référencent mutuellement (ex : `orders` ↔ `order_items`) déclenchent « infinite recursion detected in policy » et bloquent TOUTES les écritures (création de commande bloquée le 21/09/2026). Toute policy qui interroge une autre table protégée par RLS doit passer par une fonction `SECURITY DEFINER` (modèles : `is_admin()`, `fournisseur_a_acces_commande()`). Le build et les tests ne détectent pas ce problème : après toute modification de policy, vérifier un vrai parcours d'écriture.
- Postgres : `ALTER TYPE ... ADD VALUE` doit être dans une migration séparée de celle qui utilise la nouvelle valeur ; `ADD CONSTRAINT IF NOT EXISTS` n'existe pas.
- Le build local a besoin de `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` dans `.env.local` (sinon des pages échouent à la génération) — jamais committé (voir règle 3).

- **Ne jamais déclencher une action de formulaire (`requestSubmit`, dispatch de `useActionState`) depuis une fonction de mise à jour d'état `setX((v) => …)`** : React l'exécute pendant le rendu → erreur #485 « Cannot update action state while rendering » (14/11/2026, page /commandes/nouvelle, renvoi automatique au retour de la connexion). Garder l'info dans une ref et soumettre hors rendu (`use-connexion-commande.ts`).

- Notifications programmées `pg_cron` (heure = UTC = Abidjan) : commande en SQL simple, `select cron.unschedule('nom')` à la fin — **jamais `perform` ni `begin/commit`** (hors PL/pgSQL → erreur de syntaxe : les 2 rappels du 28/09/2026 ne sont jamais partis). Vérifier ensuite `cron.job_run_details`.

- Un CI GitHub vert ne garantit pas que Vercel a déployé : vérifier l'état du déploiement Vercel (MCP `list_deployments`). Erreur `git_info_fail` (construction jamais lancée) = passagère, se relance avec un commit vide.

- Fonctions `SECURITY DEFINER` : toute nouvelle fonction est appelable par TOUT LE MONDE via `/rest/v1/rpc/...` (droit EXECUTE donné par défaut à `public`/`anon`). Si elle n'est appelée que par un déclencheur ou par une autre fonction, faire `revoke execute ... from public, anon, authenticated` dans la même migration (fait le 13/10/2026 pour `notifier_commerciaux`, ouverte au public : spam de notifications possible). Ne PAS retirer `authenticated` sur `is_admin()` / `fournisseur_a_acces_commande()` : les policies RLS en ont besoin.
- 23/10/2026 : Next 15.5.27 → 15.5.28 (failles critiques GHSA-2464-fhr4-w9xw RCE optimisation d'images SVG, et GHSA-p3m5-59mp-jv5r DoS Server Actions). Les mises à jour de patch de sécurité de Next 15.x sont à appliquer sans attendre.
- Vulnérabilités npm restantes (13/10/2026) : uniquement corrigeables par des versions majeures (Next 16, vitest 5, Tailwind 4) — postcss interne à Next (build seulement) et tinypool/vitest (tests seulement). Pas de risque en production ; migration majeure à planifier avec Yann.

- **30/11/2026 — panne « compte admin vide »** : de 12h35 à 19h43, le serveur d'API Supabase (PostgREST) rejetait TOUS les jetons (401, `proxy_status: PGRST303`), même les clés internes. Données intactes, mais l'app ne lisait plus rien → le proxy ne lisait plus le rôle et renvoyait l'admin vers `/accueil` (vide). Diagnostic : journaux `edge_logs` groupés par `response.status_code` + `response.headers.proxy_status`. Réparé par **Project Settings > General > Restart project** (bug Supabase connu « 401 errors due to JWT rejections ») ; `notify pgrst, 'reload config'` ne suffit pas. Pages/layouts : utiliser `utilisateurConnecte(supabase)` (`lib/auth/utilisateur-connecte.ts`, redirige vers /connexion sans session) plutôt que `session?.user ?? null` suivi de requêtes avec `id = undefined`.
- **Sécurité de la chaîne de code (30/11/2026)** : `.npmrc` `ignore-scripts=true` (aucun script d'installation de paquet n'est exécuté — vérifié : build/tests OK sans) ; CI : `scripts/verifier-lockfile.mjs` (tous les paquets doivent venir de registry.npmjs.org avec empreinte sha512), `npm audit signatures`, `npm audit --omit=dev --audit-level=high`, jeton CI en lecture seule, actions épinglées par empreinte (SHA). Dependabot (`.github/dependabot.yml`) propose les correctifs en PR, jamais fusionnés automatiquement. En-têtes HTTP de sécurité dans `next.config.js`. Une nouvelle dépendance qui a VRAIMENT besoin d'un script d'installation doit être discutée avec Yann, pas contournée.

## Ce qui reste ouvert / non fait

- Export PDF/Excel (seul CSV existe).
- Vraies actions groupées sur les paiements (écarté volontairement : chaque paiement a un numéro de dépôt propre à un commercial, une action groupée forcerait une valeur commune erronée).
- Rafraîchissement en temps réel (Realtime) des listes admin — branché à un seul endroit dans toute l'app actuellement.
- Découpage supplémentaire possible de `commandes/nouvelle/form.tsx` (~600 lignes, déjà partiellement découpé).
