-- Phase 11.6: Fix existing users - Add them to their own teams
-- This migration adds existing users to team_members_relation if they're missing

-- Add users to their own teams as owners
INSERT INTO public.team_members_relation (team_id, user_id, role)
SELECT t.id, t.owner_id, 'owner'
FROM public.teams t
WHERE NOT EXISTS (
  SELECT 1 
  FROM public.team_members_relation tmr 
  WHERE tmr.team_id = t.id AND tmr.user_id = t.owner_id
)
ON CONFLICT (team_id, user_id) DO NOTHING;
