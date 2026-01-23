# 📋 Planning Détaillé - Team Memecoin Manager

## ✅ Phases Complétées (1-5)

### Phase 1: Setup Supabase ✅
- Migrations SQL créées et exécutées
- Clients Supabase (browser + server)
- Types TypeScript générés
- Helpers queries créés

### Phase 2: API Routes - Launches ✅
- GET `/api/launches` - Liste toutes les launches
- POST `/api/launches` - Crée une launch
- GET `/api/launches/[id]` - Récupère une launch
- PUT `/api/launches/[id]` - Met à jour une launch
- DELETE `/api/launches/[id]` - Soft delete

### Phase 3: API Routes - Wallets ✅
- GET `/api/wallets` - Liste toutes les wallets
- POST `/api/wallets` - Crée une wallet
- POST `/api/wallets/bulk` - Crée plusieurs wallets
- GET `/api/wallets/[id]` - Récupère une wallet
- PUT `/api/wallets/[id]` - Met à jour une wallet
- DELETE `/api/wallets/[id]` - Soft delete (bloque si utilisée)

### Phase 4: Background Job + Stats API ✅
- POST `/api/cron/calculate-pnl` - Cron job Vercel (toutes les 5 min)
- POST `/api/pnl/refresh` - Refresh manuel P&L
- GET `/api/stats` - Stats agrégées
- `lib/supabase/pnl-calculator.ts` - Calculateur P&L serveur
- `lib/supabase/stats-updater.ts` - Mise à jour stats
- `vercel.json` - Configuration cron

### Phase 5: Migration Data + Frontend Update ✅
- Store Zustand migré vers Supabase (plus de localStorage pour données)
- Composants Dashboard utilisent API routes
- Composants Setup utilisent API routes
- Migration automatique localStorage → Supabase au premier chargement
- Bouton "Refresh P&L" fonctionnel

---

## 🚧 Phase 5.9: Corrections Urgentes (NEXT)

### 5.9.1 Prix SOL Dynamique
**Objectif:** Remplacer le prix SOL hardcodé ($128) par un prix dynamique depuis DexScreener

**Fichiers à modifier:**
- `lib/pricing/dexscreener.ts`
  - Modifier `getSolPrice()` pour fetch depuis DexScreener (WSOL)
  - Retirer le hardcode $128
  - Ajouter cache (5 min) pour éviter trop de requêtes
- `lib/store.ts`
  - Charger `solPriceUSD` dynamiquement au démarrage
  - Mettre à jour toutes les 5 minutes (ou au refresh)

**Décision:** Utiliser DexScreener (WSOL) pour rester cohérent avec le reste du site

---

### 5.9.2 Colonne "Wallets Used" avec Expandable Row
**Objectif:** Ajouter une colonne dans le tableau launches pour voir quelles wallets sont utilisées

**Fichiers à créer/modifier:**
- `components/dashboard/LaunchesTable.tsx`
  - Ajouter colonne "Wallets Used" avec badge (ex: "3 wallets")
  - Ajouter expandable row (triangle/chevron)
- `components/dashboard/LaunchWalletsExpanded.tsx` (nouveau)
  - Liste des wallets utilisées (nom, adresse, type)
  - **SANS P&L individuel pour l'instant** (trop de requêtes Helius)

**Décision:** Afficher juste les wallets sans P&L individuel (P&L individuel après optimisations)

---

### 5.9.3 Supprimer un Launch avec Choix
**Objectif:** Permettre de supprimer un launch avec option de garder ou supprimer les stats

**Fichiers à créer/modifier:**
- `components/dashboard/LaunchesTable.tsx`
  - Ajouter bouton "Delete" sur chaque ligne
- `components/dashboard/DeleteLaunchModal.tsx` (nouveau)
  - Checkbox: "Keep stats in global calculations"
  - Si coché: soft delete uniquement (garder snapshots P&L)
  - Si non coché: hard delete (supprimer launch + snapshots)
- `app/api/launches/[id]/route.ts`
  - DELETE: accepter paramètre `keepStats: boolean`
  - Si `keepStats = true`: soft delete uniquement
  - Si `keepStats = false`: supprimer aussi les snapshots P&L

**Décision:** Les deux options (choix utilisateur)

**Impact requêtes:** Aucune requête supplémentaire (juste UPDATE/DELETE en DB)

---

## 📋 Phase 6: Dashboard Enhancements

### Phase 6.1: Dashboard Global Metrics
**Objectif:** Améliorer les métriques globales en haut du dashboard

**Fichiers à créer/modifier:**
- `components/dashboard/GlobalMetrics.tsx` (nouveau)
  - Team Capital (somme des team members)
  - Win Rate (wins / total launches)
  - Total Deployed (capital déployé dans launches actives)
  - Total P&L (déjà fait, améliorer)
  - Best Launch (meilleur P&L)
- `components/dashboard/MetricsCards.tsx` (nouveau)
  - Cards séparées: Capital & Performance, Activity & Success, Team Performance
  - Realized Gains vs Unrealized Gains séparés
  - Wins/Losses count avec average profit/loss

---

### Phase 6.2: Table Launches Improvements
**Objectif:** Améliorer le tableau des launches avec plus de détails

**Fichiers à modifier:**
- `components/dashboard/LaunchesTable.tsx`
  - Colonne "Launch Date" (déjà ajoutée, vérifier)
  - Séparer Realized P&L et Unrealized P&L (2 colonnes)
  - Colonne "Wallets Used" avec expandable (Phase 5.9)
  - P&L individuel par wallet (après optimisations Phase 8)
- `components/dashboard/LaunchRowExpanded.tsx` (nouveau)
  - Afficher les wallets avec leur P&L individuel

---

### Phase 6.3: Performance Analytics
**Objectif:** Ajouter des analytics de performance

**Fichiers à créer:**
- `components/dashboard/PerformanceAnalytics.tsx` (nouveau)
  - Wins: X launches (avec average profit)
  - Losses: X launches (avec average loss)
  - Graphique simple (bar chart ou pie chart)

---

## 📋 Phase 7: Wallets Breakdown

### Phase 7.1: Page/Section Wallets
**Objectif:** Voir la performance de chaque wallet sur tous les launches

**Fichiers à créer:**
- `app/wallets/page.tsx` (nouveau) ou section dans dashboard
- `components/wallets/WalletsBreakdown.tsx` (nouveau)
  - Liste de toutes les wallets
  - P&L par wallet (agrégé sur tous les launches)
  - Filtres: type (dev, bundle, etc.)
  - Tri: par P&L, par nombre de launches, etc.

### Phase 7.2: Gestion des Wallets
**Objectif:** Permettre de modifier/supprimer des wallets

**Fichiers à créer/modifier:**
- `components/wallets/WalletManagement.tsx` (nouveau)
  - Changer/remplacer une wallet
  - Supprimer une wallet (avec option de garder les stats)
  - Voir l'historique d'une wallet

---

## 📋 Phase 8: Optimizations & Performance

### Phase 8.1: Optimisation Requêtes API
**Objectif:** Réduire le nombre de requêtes Helius

**Tâches:**
- Cache côté serveur pour les snapshots P&L
- Réduire pagination (limiter à 100 transactions max)
- Batch requests si possible

### Phase 8.2: Amélioration Calcul P&L
**Objectif:** Rendre le calcul P&L plus rapide

**Tâches:**
- Parallélisation optimisée (Promise.all)
- Cache des prix de tokens
- Gestion erreurs améliorée (retry avec backoff)

### Phase 8.3: UI/UX Améliorations
**Objectif:** Améliorer l'expérience utilisateur

**Tâches:**
- Loading skeletons au lieu de spinners
- Toast notifications (succès/erreur)
- Optimistic updates

---

## 📋 Phase 9: Bonus Features

### Phase 9.1: Gestion Launches
- Modifier statut (active → closed)
- Notes/tags sur les launches

### Phase 9.2: Export & Reporting
- Export CSV des launches avec P&L
- Export PDF du rapport mensuel
- Graphiques de performance

### Phase 9.3: Filtres & Recherche
- Filtrer par statut, date, P&L
- Recherche par token ticker/name
- Tri avancé

---

## 📋 Phase 10: Authentication & Multi-Users

### Phase 10.1: Setup Supabase Auth
- Configurer Supabase Auth
- Login/Signup pages
- Google OAuth (Gmail login)

### Phase 10.2: Team Login & Shared Dashboard
- Table `teams` dans Supabase
- Table `team_members` (relation user → team)
- Dashboard partagé

---

## 📋 Phase 11: Déploiement Production

### Phase 11.1: Configuration Vercel
- Connecter repo GitHub
- Variables d'environnement
- Activer cron job

### Phase 11.2: Tests Finaux
- Tester toutes les fonctionnalités
- Vérifier rate limits
- Monitoring et logging

---

## 🎯 Ordre d'Exécution Recommandé

1. **Phase 5.9** (Urgent) - Corrections immédiates
2. **Phase 6.1** - Dashboard Global Metrics
3. **Phase 6.2** - Table Launches Improvements
4. **Phase 6.3** - Performance Analytics
5. **Phase 7** - Wallets Breakdown
6. **Phase 8** - Optimizations
7. **Phase 9** - Bonus Features
8. **Phase 10** - Authentication
9. **Phase 11** - Déploiement

---

## 📝 Notes Importantes

- **Prix SOL:** Actuellement hardcodé $128, sera dynamique via DexScreener (Phase 5.9)
- **P&L par Wallet:** Affiché dans expandable row APRÈS optimisations (Phase 8)
- **Supprimer Launch:** Choix utilisateur (garder ou supprimer stats)
- **Requêtes Helius:** Limitées à 50 req/min (free tier), optimisations en Phase 8
