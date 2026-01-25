import { createServerClient } from "./server";
import { supabaseAdmin } from "./server";

/**
 * Get the current user's team ID from their session
 * Returns null if user is not authenticated or has no team
 */
export async function getCurrentUserTeamId(): Promise<string | null> {
  try {
    const supabase = await createServerClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      // TEMPORARY: In dev mode without auth, try to get the first team
      // This allows testing without authentication
      if (process.env.NODE_ENV === 'development') {
        console.warn("⚠️ No session found, using fallback for dev mode");
        const { data: firstTeam } = await supabaseAdmin
          .from("teams")
          .select("id")
          .limit(1)
          .single();
        
        if (firstTeam) {
          console.log("✅ Using fallback team:", firstTeam.id);
          return firstTeam.id;
        }
      }
      return null;
    }

    // Try to get team from team_members_relation first
    const { data: teamMember } = await supabase
      .from("team_members_relation")
      .select("team_id")
      .eq("user_id", session.user.id)
      .single();

    if (teamMember) {
      return teamMember.team_id;
    }

    // Fallback: try to get team where user is owner
    const { data: ownedTeam } = await supabase
      .from("teams")
      .select("id")
      .eq("owner_id", session.user.id)
      .single();

    return ownedTeam?.id || null;
  } catch (error) {
    console.error("Error getting user team ID:", error);
    
    // TEMPORARY: In dev mode, try fallback on error
    if (process.env.NODE_ENV === 'development') {
      try {
        const { data: firstTeam } = await supabaseAdmin
          .from("teams")
          .select("id")
          .limit(1)
          .single();
        
        if (firstTeam) {
          console.log("✅ Using fallback team on error:", firstTeam.id);
          return firstTeam.id;
        }
      } catch (fallbackError) {
        console.error("Fallback also failed:", fallbackError);
      }
    }
    
    return null;
  }
}
