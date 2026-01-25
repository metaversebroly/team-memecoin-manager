-- Phase 11.2: Trigger to automatically create user record when auth user is created
-- This ensures every authenticated user has a corresponding record in the users table

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  team_uuid UUID;
BEGIN
  -- Insert user record
  INSERT INTO public.users (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email)
  );
  
  -- Automatically create a team for the new user
  INSERT INTO public.teams (owner_id, name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'team_name', 'My Team')
  )
  RETURNING id INTO team_uuid;
  
  -- Add user to their own team as owner (do it here to ensure team exists)
  IF team_uuid IS NOT NULL THEN
    INSERT INTO public.team_members_relation (team_id, user_id, role)
    VALUES (team_uuid, NEW.id, 'owner')
    ON CONFLICT (team_id, user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger that fires after a new user is created in auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
