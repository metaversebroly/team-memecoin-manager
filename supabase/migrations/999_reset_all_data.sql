-- ============================================
-- Script de réinitialisation COMPLÈTE des données
-- Supprime TOUTES les wallets, launches et données associées
-- GARDE uniquement les informations utilisateur (email, compte)
-- ============================================

-- Désactiver temporairement les contraintes de clés étrangères
SET session_replication_role = 'replica';

-- 1. Supprimer tous les snapshots P&L
DELETE FROM pnl_snapshots;

-- 2. Supprimer toutes les relations launch-wallet
DELETE FROM launch_wallets;

-- 3. Supprimer tous les launches
DELETE FROM launches;

-- 4. Supprimer toutes les wallets
DELETE FROM wallets;

-- 5. Réinitialiser les stats d'équipe (garder la structure mais remettre à zéro)
UPDATE team_stats SET
  total_deployed = 0,
  total_realized_pnl = 0,
  total_unrealized_pnl = 0,
  total_pnl = 0,
  wins_count = 0,
  losses_count = 0,
  active_launches_count = 0,
  total_launches_count = 0,
  closed_launches_count = 0,
  win_rate = 0,
  best_launch_id = NULL,
  updated_at = NOW();

-- 6. Supprimer les contributions de capital (team_capital)
DELETE FROM team_capital;

-- 7. Supprimer les invitations d'équipe (optionnel)
DELETE FROM team_invitations;

-- Réactiver les contraintes
SET session_replication_role = 'origin';

-- Vérification : Afficher ce qui reste (devrait être vide pour wallets/launches)
SELECT 
  (SELECT COUNT(*) FROM wallets) as wallets_count,
  (SELECT COUNT(*) FROM launches) as launches_count,
  (SELECT COUNT(*) FROM pnl_snapshots) as snapshots_count,
  (SELECT COUNT(*) FROM launch_wallets) as launch_wallets_count,
  (SELECT COUNT(*) FROM users) as users_count,
  (SELECT COUNT(*) FROM teams) as teams_count,
  (SELECT COUNT(*) FROM team_members_relation) as team_members_count;

-- Message de confirmation
DO $$
BEGIN
  RAISE NOTICE '✅ Réinitialisation terminée !';
  RAISE NOTICE 'Toutes les wallets, launches et snapshots P&L ont été supprimés.';
  RAISE NOTICE 'Vos informations utilisateur (email, compte) sont conservées.';
END $$;

-- Les tables suivantes sont CONSERVÉES :
-- ✅ users (contient votre email)
-- ✅ teams (votre équipe)
-- ✅ team_members_relation (relation users-teams)
-- ✅ auth.users (compte Supabase)
