# 📋 Planning Général - Team Memecoin Manager

## ✅ Phases Complétées (1-9)

### Phase 1-5 : Foundation ✅
- Supabase setup, API Routes, Background Jobs, Migration

### Phase 5.9 : Corrections Urgentes ✅
- Prix SOL dynamique, Wallets Used column, Delete Launch

### Phase 6 : Dashboard Enhancements ✅
- Global Metrics, Table Improvements, Performance Analytics

### Phase 7 : Optimizations & Performance ✅
- Caching, retry logic, UI/UX improvements

### Phase 8 : Wallets Breakdown ✅
- P&L par wallet, gestion wallets (edit/delete)

### Phase 9 : Design & UI Improvements ✅
- Sidebar, Layout hybride, Logo, Responsive, Mobile Drawer

---

## 🚨 PROBLÈMES ACTUELS À RÉSOUDRE

### ⚠️ Problème 1 : Moralis API - Achats non détectés pour certaines wallets/tokens

**Description :**
- Migration effectuée de Helius vers Moralis pour récupérer les swaps (endpoint `/account/mainnet/${walletAddress}/swaps`)
- Moralis retourne correctement les swaps pour certaines wallets (ex: "Dev Wallet" `5qVPWt6fQsC7g5jQ9TKGoZwQkUybBSuVcKLE9qErMBph`)
- **PROBLÈME CRITIQUE** : Pour certaines wallets spécifiques (ex: `6RfVMfDpotpQ9QMDjRThVCpHhLtH8HpR3a4hG4SUEsXY`), Moralis ne retourne **PAS** les transactions d'achat récentes (faites il y a 21h), même si :
  - Les transactions existent bien sur-chain (confirmées sur Solscan)
  - Les hash de transactions sont fournis et vérifiables
  - Les ventes (sells) sont correctement retournées par Moralis
  - Les achats pour d'autres tokens de la même wallet sont retournés

**Impact :**
- `buy_count: 0` et `total_sol_spent: 0` pour certaines wallets/tokens
- `realizedPnL` incorrect (calculé comme `totalSOLReceived - totalSOLSpent` = `totalSOLReceived - 0` = valeur trop élevée)
- `totalPnL` incorrect (inclut unrealized mais pas les achats initiaux)
- P&L complètement faussé pour ces wallets/tokens

**Tentatives de résolution effectuées :**

1. **Pagination étendue** :
   - Pagination jusqu'à 100 pages si des ventes sont trouvées mais pas d'achats
   - Logs détaillés pour chaque page (distribution buy/sell, swaps potentiels)
   - Vérification explicite des hash de transactions fournis par l'utilisateur

2. **Parsing amélioré** :
   - Logique améliorée pour déterminer `isBuy`/`isSell` basée sur les tokens échangés
   - Vérification dans tous les champs (`baseToken`, `quoteToken`, `sold.address`, `bought.address`)
   - Fallback sur `transactionType` de Moralis

3. **Logs exhaustifs** :
   - Logs de chaque page avec distribution des types de swaps
   - Logs des swaps potentiels contenant le token mint
   - Vérification spécifique des hash de transactions attendus
   - Logs d'erreur si les hash attendus ne sont pas trouvés

**Résultat :**
- Malgré pagination étendue (100+ pages) et logs détaillés, Moralis ne retourne **PAS** les transactions d'achat spécifiques
- Les logs confirment que les hash de transactions fournis ne sont **jamais** présents dans les réponses Moralis
- Moralis retourne bien d'autres achats pour d'autres tokens de la même wallet
- Moralis retourne bien les ventes pour le token ciblé

**Cause probable :**
- Indexation incomplète de Moralis pour certaines wallets/tokens
- Possible limitation de l'API Moralis (Free tier ou même payant)
- Possible problème de timing (transactions trop récentes ? Non, faites il y a 21h)
- Possible problème de DEX utilisé (certains DEX non indexés par Moralis ?)

**Solutions alternatives proposées :**

1. **Birdeye API** (Recommandé par l'utilisateur)
   - API spécialisée Solana avec historique de transactions
   - Plan PRO disponible (coût à vérifier)
   - Avantages : Service spécialisé Solana, historique complet
   - Inconvénients : Nécessite clé API payante potentiellement

2. **Helius RPC Direct** (`getTransaction` par signature)
   - Utiliser l'endpoint RPC Helius pour récupérer les transactions individuelles par hash
   - Parser manuellement les transactions pour extraire les swaps
   - Avantages : Déjà configuré (Helius API key présente), gratuit
   - Inconvénients : Nécessite parsing complexe des transactions Solana brutes

3. **Jupiter API**
   - Alternative pour récupérer l'historique de swaps
   - Avantages : Service spécialisé swaps Solana
   - Inconvénients : Nécessite intégration supplémentaire

**Décision utilisateur :**
- L'utilisateur va faire des recherches de son côté
- Prêt à payer pour une version PRO d'un RPC provider si nécessaire
- Retournera vers le projet après avoir choisi la solution

**État actuel :**
- ⏸️ **EN ATTENTE** : Décision utilisateur sur le provider alternatif
- Code Moralis toujours en place avec pagination étendue et logs détaillés
- `lib/birdeye/api.ts` existe déjà (structure de base)
- `lib/helius/api.ts` existe avec méthode `getTransaction` disponible

---

### ⚠️ Problème 2 : Pagination Helius - Transactions anciennes non trouvées (OBSOLÈTE - Migré vers Moralis)

**Note :** Ce problème a été remplacé par la migration vers Moralis. Conservé pour historique.

**Description :**
- ~~Les P&L calculés retournent 0 pour des wallets qui ont tradé il y a plusieurs jours~~
- ~~Migration effectuée vers Moralis pour résoudre ce problème~~
- **NOUVEAU PROBLÈME** : Voir Problème 1 (Moralis ne retourne pas certains achats)

---

### ⚠️ Problème 3 : Authentification - Redirection après login (DÉJÀ DOCUMENTÉ)

**Description :**
- La session est créée côté client mais le middleware ne la détecte pas immédiatement
- Les cookies Supabase ne sont pas synchronisés entre client et serveur rapidement
- Tentatives de redirection échouent (boucle ou pas de redirection)

**Solutions temporaires mises en place :**
- ⚠️ Middleware complètement désactivé (`middleware.ts` retourne `NextResponse.next()` immédiatement)
- ⚠️ `lib/supabase/client.ts` : `persistSession: false`, `autoRefreshToken: false`, `detectSessionInUrl: false`
- ⚠️ `app/login/page.tsx` : `useEffect` de redirection automatique commenté

**Solutions à explorer :**
- [ ] Corriger la synchronisation des cookies Supabase entre client et serveur
- [ ] Réactiver le middleware avec gestion correcte de la session
- [ ] Implémenter une redirection fiable après login
- [ ] Tester sur différents navigateurs (Chrome, Firefox)
- [ ] Vérifier la configuration Supabase (Site URL, Redirect URLs)

---

### ⚠️ Problème 4 : P&L incorrect (realizedPnL) - Lié au Problème 1

**Description :**
- `realizedPnL` calculé incorrectement pour certaines wallets/tokens
- Exemple : `realizedPnL: 1.52082528` alors qu'il devrait être `~0.25 SOL`
- `total_sol_spent: 0` et `buy_count: 0` alors que des achats existent
- `total_sol_received: 1.52082528` est correct (ventes détectées)

**Cause :**
- Lié au Problème 1 (Moralis ne retourne pas les achats)
- `realizedPnL = totalSOLReceived - totalSOLSpent`
- Si `totalSOLSpent = 0` (achats non détectés), alors `realizedPnL = totalSOLReceived` (incorrect)

**Solution :**
- Résoudre le Problème 1 (migration vers provider alternatif)
- Une fois les achats correctement détectés, `realizedPnL` sera correct automatiquement

---

## 🚧 Phase 9.5 : Pages TEAM et SETTINGS (COMPLÉTÉ ✅)

### ✅ 9.5.1 : Page TEAM (FAIT)
- ✅ `app/team/page.tsx` créé
- ✅ Affiche stats des team members (capital en SOL et USD)
- ✅ Modal d'édition pour ajouter/modifier/supprimer des membres

### ✅ 9.5.2 : Page SETTINGS (FAIT)
- ✅ `app/settings/page.tsx` créé
- ✅ Informations sur l'app (version, crédits)
- ✅ Structure de base pour futurs paramètres

### ✅ 9.5.3 : Sidebar enrichie (FAIT)
- ✅ "Team" ajouté dans la sidebar
- ✅ "Settings" ajouté dans la sidebar
- ✅ Navigation fonctionnelle

---

## 📋 Phase 11 : Authentication & Multi-Users (EN COURS - BLOQUÉ)

### ✅ 11.1 : Configuration Supabase Auth (FAIT)
- ✅ Email/Password provider activé dans Supabase Dashboard
- ✅ Redirect URLs configurées (`http://localhost:3001/**`)
- ⚠️ Google OAuth : Non configuré (Email/Password uniquement pour l'instant)

### ✅ 11.2 : Composants d'authentification (FAIT)
- ✅ `hooks/useAuth.ts` - Hook d'authentification complet
- ✅ `hooks/useTeam.ts` - Hook pour gestion des équipes
- ✅ `components/ui/toast.tsx` - Système de notifications
- ✅ `components/ui/toast-provider.tsx` - Provider pour toasts

### ✅ 11.3 : Pages Auth (FAIT)
- ✅ `app/login/page.tsx` - Page de connexion
- ✅ `app/register/page.tsx` - Page d'inscription
- ✅ `app/forgot-password/page.tsx` - Mot de passe oublié
- ✅ `app/reset-password/page.tsx` - Réinitialisation mot de passe
- ✅ `app/verify-email/page.tsx` - Vérification email
- ✅ `app/profile/page.tsx` - Profil utilisateur
- ✅ `app/auth/callback/route.ts` - Callback OAuth/Email

### ✅ 11.4 : Multi-tenancy dans la DB (FAIT)
- ✅ Migration `011_add_auth_tables.sql` - Tables users, teams, team_members_relation, team_invitations
- ✅ Migration `012_add_team_id_to_existing_tables.sql` - Ajout team_id à toutes les tables
- ✅ Migration `013_add_rls_policies.sql` - Row Level Security activée
- ✅ Migration `014_create_auth_trigger.sql` - Trigger pour création automatique user/team
- ✅ Migration `015_fix_existing_users_team_members.sql` - Fix pour utilisateurs existants
- ✅ `lib/supabase/team-helper.ts` - Helper pour récupérer team_id
- ✅ Toutes les API routes modifiées pour filtrer par team_id

### ✅ 11.5 : Gestion des équipes (FAIT)
- ✅ `app/api/teams/invite/route.ts` - Invitation de membres
- ✅ `app/api/teams/members/route.ts` - Liste des membres
- ✅ `app/api/teams/members/[id]/route.ts` - Suppression de membre
- ✅ `app/api/teams/accept-invite/route.ts` - Acceptation d'invitation
- ✅ `app/invite/[token]/page.tsx` - Page d'acceptation d'invitation
- ✅ `components/team/InviteMemberModal.tsx` - Modal d'invitation

### ⚠️ 11.6 : Protection des routes (EN COURS - PROBLÈMES)

**État actuel :**
- ✅ `middleware.ts` créé avec logique de protection
- ✅ Routes protégées définies (`/dashboard`, `/setup`, `/team`, `/wallets`, `/profile`)
- ✅ Redirection vers `/login` si non authentifié
- ⚠️ **PROBLÈME BLOQUANT** : Redirection après login ne fonctionne pas

**Problèmes rencontrés :**
1. **Redirection après login bloquée** :
   - La session est créée côté client mais le middleware ne la détecte pas immédiatement
   - Les cookies Supabase ne sont pas synchronisés entre client et serveur rapidement
   - Tentatives de redirection échouent (boucle ou pas de redirection)

2. **Synchronisation des cookies** :
   - `persistSession`, `autoRefreshToken`, `detectSessionInUrl` peuvent causer des problèmes
   - Configuration temporairement désactivée pour tests

3. **Multiple instances GoTrueClient** :
   - Avertissement "Multiple GoTrueClient instances detected"
   - Résolu avec pattern singleton dans `lib/supabase/client.ts`

**Solutions temporaires mises en place :**
- ⚠️ Middleware complètement désactivé (`middleware.ts` retourne `NextResponse.next()` immédiatement)
- ⚠️ `lib/supabase/client.ts` : `persistSession: false`, `autoRefreshToken: false`, `detectSessionInUrl: false`
- ⚠️ `app/login/page.tsx` : `useEffect` de redirection automatique commenté
- ⚠️ Tentatives de redirection avec `window.location.replace()` et `window.location.href`

**À résoudre :**
- [ ] Corriger la synchronisation des cookies Supabase entre client et serveur
- [ ] Réactiver le middleware avec gestion correcte de la session
- [ ] Implémenter une redirection fiable après login
- [ ] Tester sur différents navigateurs (Chrome, Firefox)
- [ ] Vérifier la configuration Supabase (Site URL, Redirect URLs)

### 📋 11.7 : UI Header avec profil utilisateur (À FAIRE)
- [ ] Afficher avatar/email dans le header
- [ ] Menu déroulant (Profil, Settings, Logout)
- [ ] Design cohérent avec le reste de l'app
- [ ] Intégrer avec `useAuth` hook

### 📋 11.8 : Tests et nettoyage (À FAIRE)
- [ ] Tester le flow complet d'authentification
- [ ] Tester les invitations d'équipe
- [ ] Vérifier l'isolation des données par équipe
- [ ] Nettoyer le code temporaire (middleware, client.ts)
- [ ] Réactiver les fonctionnalités désactivées pour tests

---

## 📋 Phase 10 : Migration Provider Transactions & Corrections P&L (EN ATTENTE - DÉCISION UTILISATEUR)

### 10.1 : Migration vers provider alternatif (Birdeye/Helius RPC/Jupiter)
- [ ] **EN ATTENTE** : Décision utilisateur sur le provider choisi
- [ ] Si Birdeye : Intégrer API Birdeye pour récupérer swaps wallet/token
- [ ] Si Helius RPC : Implémenter parsing manuel des transactions Solana brutes
- [ ] Si Jupiter : Intégrer API Jupiter pour historique swaps
- [ ] Remplacer `lib/moralis/transactions.ts` par le nouveau provider
- [ ] Adapter `lib/calculations/transaction-pnl.ts` si nécessaire

### 10.2 : Vérifier les calculs P&L après migration
- [ ] Tester avec wallet problématique (`6RfVMfDpotpQ9QMDjRThVCpHhLtH8HpR3a4hG4SUEsXY`)
- [ ] Vérifier que `buy_count` et `total_sol_spent` sont corrects
- [ ] Vérifier que `realizedPnL` est correct (`totalSOLReceived - totalSOLSpent`)
- [ ] Vérifier que `totalPnL` est correct (`realizedPnL + unrealizedPnL`)
- [ ] Confirmer que les hash de transactions fournis sont bien détectés

### 10.3 : Optimisations (si nécessaire)
- [ ] Implémenter cache pour éviter de re-fetcher les mêmes transactions
- [ ] Optimiser les requêtes du nouveau provider (batch si possible)
- [ ] Gérer les rate limits du nouveau provider
- [ ] Ajouter retry logic avec exponential backoff

---

## 📋 Phase 11.5 : Tests Complets (Avant Production)

### 11.5.1 : Tests fonctionnels
- Tester toutes les fonctionnalités CRUD (Launches, Wallets, Team Members)
- Tester le calcul P&L (manuel et automatique)
- Tester la migration des données
- Tester les filtres et tri
- Tester l'authentification (Email + Google)

### 11.5.2 : Tests de performance
- Tester avec beaucoup de données (100+ launches, 50+ wallets)
- Vérifier les rate limits (Helius, DexScreener)
- Tester les temps de chargement
- Optimiser si nécessaire

### 11.5.3 : Tests de sécurité
- Vérifier l'isolation des données (multi-users)
- Tester les permissions
- Vérifier les validations côté serveur
- Tests de sécurité des API routes

### 11.5.4 : Tests cross-browser & responsive
- Tester sur Chrome, Firefox, Safari, Edge
- Tester sur mobile (iOS, Android)
- Tester sur tablette
- Vérifier le responsive design

### 11.5.5 : Tests d'intégration
- Tester le flow complet (signup → setup → dashboard → add launch → P&L)
- Tester les erreurs et edge cases
- Tester la récupération après erreur
- Vérifier les messages d'erreur

### 11.5.6 : Checklist de validation
- [ ] Toutes les fonctionnalités fonctionnent
- [ ] Pas de bugs critiques
- [ ] Performance acceptable
- [ ] Sécurité validée
- [ ] Responsive OK
- [ ] Cross-browser OK
- [ ] Documentation à jour

---

## 📋 Phase 12 : Déploiement Production (Après tests)

### 12.1 : Préparation Vercel
- Créer compte Vercel (si pas déjà fait)
- Connecter repo GitHub
- Configurer le projet

### 12.2 : Variables d'environnement Production
- Configurer toutes les variables dans Vercel
- Helius API Key
- Supabase URL + Keys
- Google OAuth credentials (si utilisé)
- CRON_SECRET pour sécuriser le cron job

### 12.3 : Migration des données Dev → Prod
- Exporter les données de dev (si nécessaire)
- Importer en production (si nécessaire)
- Ou démarrer avec une DB vide en prod

### 12.4 : Configuration Supabase Production
- Créer nouveau projet Supabase pour prod (ou utiliser le même)
- Configurer les variables d'environnement
- Tester la connexion

### 12.5 : Configuration Domain & SSL
- Configurer un domaine personnalisé (optionnel)
- SSL automatique via Vercel
- Tester l'accès HTTPS

### 12.6 : Tests en Production
- Tester toutes les fonctionnalités en prod
- Vérifier les cron jobs
- Vérifier les API calls
- Monitoring et logging

### 12.7 : Documentation finale
- Mettre à jour README avec les infos de prod
- Documenter le processus de déploiement
- Guide d'utilisation pour les utilisateurs

---

## 🎯 Ordre d'Exécution Final

1. ✅ Phase 1-9 : Complétées
2. ✅ Phase 9.5 : Pages TEAM et SETTINGS (Complétée)
3. ⏸️ **Phase 10 : Migration Provider Transactions & Corrections P&L (EN ATTENTE)**
   - ⏸️ **EN ATTENTE** : Décision utilisateur sur provider alternatif (Birdeye/Helius RPC/Jupiter)
   - Migration vers le provider choisi
   - Vérifier que les P&L sont corrects après migration
4. 🚧 Phase 11 : Authentication & Multi-Users (EN COURS - BLOQUÉ sur 11.6)
   - ✅ 11.1-11.5 : Complétées
   - ⚠️ 11.6 : Protection des routes (BLOQUÉ - problème redirection)
   - 📋 11.7-11.8 : À faire après résolution 11.6
5. 📋 Phase 11.5 : Tests Complets (Avant Production)
6. 📋 Phase 12 : Déploiement Production (Après tests)

---

## 📝 Résumé des Phases Restantes

### Phase 10 (URGENT - EN ATTENTE DÉCISION UTILISATEUR)
- ⏸️ **EN ATTENTE** : Décision utilisateur sur provider alternatif (Birdeye/Helius RPC/Jupiter)
- Migration vers le provider choisi pour résoudre le problème d'achats non détectés
- Vérifier que les P&L sont corrects après migration
- Optimiser si nécessaire

### Phase 11 (En cours)
- Authentication (Email + Google)
- Multi-tenancy
- Protection des routes (bloqué)

### Phase 11.5 (Avant Production)
- Tests fonctionnels
- Tests de performance
- Tests de sécurité
- Tests cross-browser
- Checklist de validation

### Phase 12 (Après tests)
- Déploiement Vercel
- Configuration production
- Migration des données
- Tests en production

---

## 📝 Notes Importantes

- **Prix SOL:** Dynamique via DexScreener (WSOL) avec cache 5min ✅
- **P&L par Wallet:** Affiché dans expandable row avec P&L individuel ✅
- **Supprimer Launch:** Choix utilisateur (garder ou supprimer stats) ✅
- **Provider Transactions:** Migration de Helius vers Moralis effectuée ⚠️ **PROBLÈME CRITIQUE** : Moralis ne retourne pas certains achats récents pour certaines wallets/tokens
- **Design:** Style Uniswap appliqué sur homepage, dashboard, setup ✅
- **Sidebar:** Layout hybride avec sidebar fixe (desktop) et drawer (mobile) ✅
- **Migration Provider:** ⏸️ **EN ATTENTE** : Décision utilisateur sur provider alternatif (Birdeye/Helius RPC/Jupiter) → À faire en Phase 10
