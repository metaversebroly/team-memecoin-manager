-- Phase 11.2: Row Level Security (RLS) Policies
-- Enable RLS and create policies for multi-tenant access control

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members_relation ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE launches ENABLE ROW LEVEL SECURITY;
ALTER TABLE pnl_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_capital ENABLE ROW LEVEL SECURITY;
ALTER TABLE launch_wallets ENABLE ROW LEVEL SECURITY;

-- ============================================
-- USERS TABLE POLICIES
-- ============================================

-- Users can read their own data
CREATE POLICY "Users can read own data"
ON users FOR SELECT
USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own data"
ON users FOR UPDATE
USING (auth.uid() = id);

-- Users can insert their own data (when created via auth trigger)
CREATE POLICY "Users can insert own data"
ON users FOR INSERT
WITH CHECK (auth.uid() = id);

-- ============================================
-- TEAMS TABLE POLICIES
-- ============================================

-- Users can read teams they are members of
CREATE POLICY "Users can read teams they belong to"
ON teams FOR SELECT
USING (
  owner_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = teams.id AND user_id = auth.uid()
  )
);

-- Only owners can update teams
CREATE POLICY "Only owners can update teams"
ON teams FOR UPDATE
USING (owner_id = auth.uid());

-- Users can create teams (they become owner)
CREATE POLICY "Users can create teams"
ON teams FOR INSERT
WITH CHECK (owner_id = auth.uid());

-- Only owners can delete teams
CREATE POLICY "Only owners can delete teams"
ON teams FOR DELETE
USING (owner_id = auth.uid());

-- ============================================
-- TEAM MEMBERS RELATION POLICIES
-- ============================================

-- Users can read team members of teams they belong to
CREATE POLICY "Users can read team members"
ON team_members_relation FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM team_members_relation tmr
    WHERE tmr.team_id = team_members_relation.team_id 
    AND tmr.user_id = auth.uid()
  )
);

-- Only team owners can insert team members
CREATE POLICY "Only owners can add team members"
ON team_members_relation FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM teams
    WHERE id = team_members_relation.team_id 
    AND owner_id = auth.uid()
  )
);

-- Only team owners can delete team members
CREATE POLICY "Only owners can remove team members"
ON team_members_relation FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM teams
    WHERE id = team_members_relation.team_id 
    AND owner_id = auth.uid()
  )
);

-- ============================================
-- TEAM INVITATIONS POLICIES
-- ============================================

-- Users can read invitations for teams they own
CREATE POLICY "Owners can read team invitations"
ON team_invitations FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM teams
    WHERE id = team_invitations.team_id 
    AND owner_id = auth.uid()
  )
);

-- Only team owners can create invitations
CREATE POLICY "Only owners can create invitations"
ON team_invitations FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM teams
    WHERE id = team_invitations.team_id 
    AND owner_id = auth.uid()
  )
);

-- Only team owners can delete invitations
CREATE POLICY "Only owners can delete invitations"
ON team_invitations FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM teams
    WHERE id = team_invitations.team_id 
    AND owner_id = auth.uid()
  )
);

-- Users can update invitations they were invited to (to accept)
CREATE POLICY "Users can accept invitations"
ON team_invitations FOR UPDATE
USING (email = (SELECT email FROM users WHERE id = auth.uid()))
WITH CHECK (email = (SELECT email FROM users WHERE id = auth.uid()));

-- ============================================
-- WALLETS TABLE POLICIES
-- ============================================

-- Users can read wallets of teams they belong to
CREATE POLICY "Users can read team wallets"
ON wallets FOR SELECT
USING (
  team_id IS NULL OR -- Allow NULL for backward compatibility during migration
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = wallets.team_id AND user_id = auth.uid()
  )
);

-- Users can insert wallets for teams they belong to
CREATE POLICY "Users can create team wallets"
ON wallets FOR INSERT
WITH CHECK (
  team_id IS NULL OR -- Allow NULL for backward compatibility
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = wallets.team_id AND user_id = auth.uid()
  )
);

-- Users can update wallets of teams they belong to
CREATE POLICY "Users can update team wallets"
ON wallets FOR UPDATE
USING (
  team_id IS NULL OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = wallets.team_id AND user_id = auth.uid()
  )
);

-- Users can delete wallets of teams they belong to
CREATE POLICY "Users can delete team wallets"
ON wallets FOR DELETE
USING (
  team_id IS NULL OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = wallets.team_id AND user_id = auth.uid()
  )
);

-- ============================================
-- LAUNCHES TABLE POLICIES
-- ============================================

-- Users can read launches of teams they belong to
CREATE POLICY "Users can read team launches"
ON launches FOR SELECT
USING (
  team_id IS NULL OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = launches.team_id AND user_id = auth.uid()
  )
);

-- Users can create launches for teams they belong to
CREATE POLICY "Users can create team launches"
ON launches FOR INSERT
WITH CHECK (
  team_id IS NULL OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = launches.team_id AND user_id = auth.uid()
  )
);

-- Users can update launches of teams they belong to
CREATE POLICY "Users can update team launches"
ON launches FOR UPDATE
USING (
  team_id IS NULL OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = launches.team_id AND user_id = auth.uid()
  )
);

-- Users can delete launches of teams they belong to
CREATE POLICY "Users can delete team launches"
ON launches FOR DELETE
USING (
  team_id IS NULL OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = launches.team_id AND user_id = auth.uid()
  )
);

-- ============================================
-- PNL SNAPSHOTS TABLE POLICIES
-- ============================================

-- Users can read P&L snapshots of teams they belong to
CREATE POLICY "Users can read team P&L snapshots"
ON pnl_snapshots FOR SELECT
USING (
  team_id IS NULL OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = pnl_snapshots.team_id AND user_id = auth.uid()
  )
);

-- Service role can insert P&L snapshots (background jobs)
-- Note: This will be handled server-side with service_role key

-- ============================================
-- TEAM STATS TABLE POLICIES
-- ============================================

-- Users can read stats of teams they belong to
CREATE POLICY "Users can read team stats"
ON team_stats FOR SELECT
USING (
  team_id IS NULL OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = team_stats.team_id AND user_id = auth.uid()
  )
);

-- ============================================
-- TEAM CAPITAL TABLE POLICIES
-- ============================================

-- Users can read team capital of teams they belong to
CREATE POLICY "Users can read team capital"
ON team_capital FOR SELECT
USING (
  team_id IS NULL OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = team_capital.team_id AND user_id = auth.uid()
  )
);

-- Users can manage team capital of teams they belong to
CREATE POLICY "Users can manage team capital"
ON team_capital FOR ALL
USING (
  team_id IS NULL OR
  EXISTS (
    SELECT 1 FROM team_members_relation
    WHERE team_id = team_capital.team_id AND user_id = auth.uid()
  )
);

-- ============================================
-- LAUNCH WALLETS JUNCTION TABLE POLICIES
-- ============================================

-- Users can read launch_wallets of teams they belong to
CREATE POLICY "Users can read launch wallets"
ON launch_wallets FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM launches l
    JOIN team_members_relation tmr ON tmr.team_id = l.team_id
    WHERE l.id = launch_wallets.launch_id 
    AND tmr.user_id = auth.uid()
    AND (l.team_id IS NULL OR tmr.team_id = l.team_id)
  )
);

-- Users can manage launch_wallets of teams they belong to
CREATE POLICY "Users can manage launch wallets"
ON launch_wallets FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM launches l
    JOIN team_members_relation tmr ON tmr.team_id = l.team_id
    WHERE l.id = launch_wallets.launch_id 
    AND tmr.user_id = auth.uid()
    AND (l.team_id IS NULL OR tmr.team_id = l.team_id)
  )
);
