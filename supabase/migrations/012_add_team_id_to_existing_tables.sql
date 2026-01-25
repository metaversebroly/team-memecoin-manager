-- Phase 11.2: Add team_id to existing tables for multi-tenant support

-- Add team_id to wallets table
ALTER TABLE wallets 
ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- Add team_id to launches table
ALTER TABLE launches 
ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- Add team_id to pnl_snapshots table
ALTER TABLE pnl_snapshots 
ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- Add team_id to team_stats table
ALTER TABLE team_stats 
ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- Rename old team_members table to team_capital (for capital contributions)
ALTER TABLE IF EXISTS team_members RENAME TO team_capital;

-- Add team_id to team_capital table
ALTER TABLE team_capital 
ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- Create indexes for team_id columns
CREATE INDEX IF NOT EXISTS idx_wallets_team_id ON wallets(team_id);
CREATE INDEX IF NOT EXISTS idx_launches_team_id ON launches(team_id);
CREATE INDEX IF NOT EXISTS idx_pnl_snapshots_team_id ON pnl_snapshots(team_id);
CREATE INDEX IF NOT EXISTS idx_team_stats_team_id ON team_stats(team_id);
CREATE INDEX IF NOT EXISTS idx_team_capital_team_id ON team_capital(team_id);
