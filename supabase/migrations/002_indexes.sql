-- Team Memecoin Manager - Indexes for Performance
-- Execute this after 001_initial_schema.sql

-- Indexes for team_members
CREATE INDEX IF NOT EXISTS idx_team_members_deleted_at ON team_members(deleted_at) WHERE deleted_at IS NULL;

-- Indexes for wallets
CREATE INDEX IF NOT EXISTS idx_wallets_address ON wallets(address);
CREATE INDEX IF NOT EXISTS idx_wallets_deleted_at ON wallets(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_wallets_type ON wallets(type);

-- Indexes for launches
CREATE INDEX IF NOT EXISTS idx_launches_token_contract ON launches(token_contract);
CREATE INDEX IF NOT EXISTS idx_launches_status ON launches(status);
CREATE INDEX IF NOT EXISTS idx_launches_launched_at ON launches(launched_at DESC);
CREATE INDEX IF NOT EXISTS idx_launches_deleted_at ON launches(deleted_at) WHERE deleted_at IS NULL;

-- Indexes for launch_wallets junction
CREATE INDEX IF NOT EXISTS idx_launch_wallets_launch_id ON launch_wallets(launch_id);
CREATE INDEX IF NOT EXISTS idx_launch_wallets_wallet_id ON launch_wallets(wallet_id);

-- Indexes for pnl_snapshots (most important for queries)
CREATE INDEX IF NOT EXISTS idx_pnl_snapshots_launch_id ON pnl_snapshots(launch_id);
CREATE INDEX IF NOT EXISTS idx_pnl_snapshots_wallet_id ON pnl_snapshots(wallet_id);
CREATE INDEX IF NOT EXISTS idx_pnl_snapshots_calculated_at ON pnl_snapshots(calculated_at DESC);
CREATE INDEX IF NOT EXISTS idx_pnl_snapshots_launch_wallet ON pnl_snapshots(launch_id, wallet_id);

-- Composite index for latest snapshot per launch-wallet pair
CREATE INDEX IF NOT EXISTS idx_pnl_snapshots_latest ON pnl_snapshots(launch_id, wallet_id, calculated_at DESC);
