-- Team Memecoin Manager - Initial Schema
-- Execute this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Team Members table
CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  capital NUMERIC(20, 8) NOT NULL CHECK (capital >= 0.01), -- in SOL, min 0.01
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL -- Soft delete
);

-- Wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  address TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'bundle', -- dev, bundle, volume, holder, team, or custom
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL -- Soft delete
);

-- Launches table
CREATE TABLE IF NOT EXISTS launches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  token_contract TEXT NOT NULL,
  token_ticker TEXT,
  token_name TEXT,
  token_logo TEXT,
  launched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL -- Soft delete
);

-- Launch-Wallet junction table (many-to-many)
CREATE TABLE IF NOT EXISTS launch_wallets (
  launch_id UUID NOT NULL REFERENCES launches(id) ON DELETE CASCADE,
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  PRIMARY KEY (launch_id, wallet_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- P&L Snapshots table (calculated periodically by background job)
CREATE TABLE IF NOT EXISTS pnl_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  launch_id UUID NOT NULL REFERENCES launches(id) ON DELETE CASCADE,
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  
  -- Transaction totals
  total_sol_spent NUMERIC(20, 8) NOT NULL DEFAULT 0,
  total_sol_received NUMERIC(20, 8) NOT NULL DEFAULT 0,
  buy_transaction_count INTEGER NOT NULL DEFAULT 0,
  sell_transaction_count INTEGER NOT NULL DEFAULT 0,
  
  -- Current holdings
  current_token_amount NUMERIC(30, 8) NOT NULL DEFAULT 0,
  current_token_value_sol NUMERIC(20, 8) NOT NULL DEFAULT 0,
  
  -- P&L breakdown
  realized_pnl NUMERIC(20, 8) NOT NULL DEFAULT 0,
  unrealized_pnl NUMERIC(20, 8) NOT NULL DEFAULT 0,
  total_pnl NUMERIC(20, 8) NOT NULL DEFAULT 0,
  total_pnl_percentage NUMERIC(10, 4) NOT NULL DEFAULT 0,
  roi_multiple NUMERIC(10, 4) NOT NULL DEFAULT 0,
  
  -- Metadata
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Unique constraint: one snapshot per launch-wallet pair per calculation
  UNIQUE(launch_id, wallet_id, calculated_at)
);

-- Team Stats table (aggregated stats, updated by background job)
CREATE TABLE IF NOT EXISTS team_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Aggregated metrics
  total_deployed NUMERIC(20, 8) NOT NULL DEFAULT 0,
  total_realized_pnl NUMERIC(20, 8) NOT NULL DEFAULT 0,
  total_unrealized_pnl NUMERIC(20, 8) NOT NULL DEFAULT 0,
  total_pnl NUMERIC(20, 8) NOT NULL DEFAULT 0,
  
  -- Launch counts
  wins_count INTEGER NOT NULL DEFAULT 0,
  losses_count INTEGER NOT NULL DEFAULT 0,
  active_launches_count INTEGER NOT NULL DEFAULT 0,
  total_launches_count INTEGER NOT NULL DEFAULT 0,
  closed_launches_count INTEGER NOT NULL DEFAULT 0,
  
  -- Calculated metrics
  win_rate NUMERIC(5, 2) NOT NULL DEFAULT 0, -- percentage
  best_launch_id UUID REFERENCES launches(id),
  
  -- Metadata
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create a single row for team stats (singleton pattern)
INSERT INTO team_stats (id) VALUES (uuid_generate_v4()) ON CONFLICT DO NOTHING;
