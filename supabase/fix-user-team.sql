-- Fix: Add user to team_members_relation
-- Replace 'ad5ed509-f29f-4f5a-a1fd-3ccbc6676433' with your actual user ID if different

-- Step 1: Check if user exists and has a team
SELECT 
  u.id as user_id,
  u.email,
  t.id as team_id,
  t.owner_id,
  CASE 
    WHEN tmr.id IS NOT NULL THEN 'Already in team_members_relation'
    ELSE 'Missing from team_members_relation'
  END as status
FROM auth.users u
LEFT JOIN public.teams t ON t.owner_id = u.id
LEFT JOIN public.team_members_relation tmr ON tmr.user_id = u.id AND tmr.team_id = t.id
WHERE u.email = 'souilpack@protonmail.com';

-- Step 2: Add user to team_members_relation if missing
INSERT INTO public.team_members_relation (team_id, user_id, role)
SELECT t.id, t.owner_id, 'owner'
FROM public.teams t
WHERE t.owner_id = (SELECT id FROM auth.users WHERE email = 'souilpack@protonmail.com')
  AND NOT EXISTS (
    SELECT 1 
    FROM public.team_members_relation tmr 
    WHERE tmr.team_id = t.id AND tmr.user_id = t.owner_id
  )
ON CONFLICT (team_id, user_id) DO NOTHING
RETURNING *;
