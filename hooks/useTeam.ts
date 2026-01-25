"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "./useAuth";

interface Team {
  id: string;
  name: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: "owner" | "member";
  invited_by?: string;
  joined_at: string;
  user?: {
    id: string;
    email: string;
    name?: string;
    avatar_url?: string;
  };
}

export function useTeam() {
  const { user } = useAuth();
  const [currentTeam, setCurrentTeam] = useState<Team | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadTeam();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadTeam = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Get user's team (where they are owner or member)
      const { data: teamMember, error: teamMemberError } = await supabase
        .from("team_members_relation")
        .select("team_id, role")
        .eq("user_id", user.id)
        .single();

      if (teamMemberError && teamMemberError.code !== "PGRST116") {
        throw teamMemberError;
      }

      if (teamMember) {
        // Load team details
        const { data: team, error: teamError } = await supabase
          .from("teams")
          .select("*")
          .eq("id", teamMember.team_id)
          .single();

        if (teamError) throw teamError;
        setCurrentTeam(team);

        // Load team members via API
        await loadTeamMembers(teamMember.team_id);
      } else {
        // No team found, try to get team where user is owner
        const { data: ownedTeam, error: ownedTeamError } = await supabase
          .from("teams")
          .select("*")
          .eq("owner_id", user.id)
          .single();

        if (ownedTeam && !ownedTeamError) {
          setCurrentTeam(ownedTeam);
          await loadTeamMembers(ownedTeam.id);
        }
      }
    } catch (error) {
      console.error("Error loading team:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadTeamMembers = async (teamId: string) => {
    try {
      const response = await fetch(`/api/teams/members?teamId=${teamId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch team members");
      }
      const data = await response.json();
      setTeamMembers(data || []);
    } catch (error) {
      console.error("Error loading team members:", error);
      // Fallback to direct Supabase call if API fails
      try {
        const { data, error: supabaseError } = await supabase
          .from("team_members_relation")
          .select(`
            *,
            user:users(id, email, name, avatar_url)
          `)
          .eq("team_id", teamId)
          .order("joined_at", { ascending: true });

        if (supabaseError) throw supabaseError;
        setTeamMembers(data || []);
      } catch (fallbackError) {
        console.error("Fallback error:", fallbackError);
      }
    }
  };

  const inviteMember = async (email: string) => {
    if (!currentTeam || !user) {
      throw new Error("No team or user");
    }

    // Check if user is owner
    const isOwner = currentTeam.owner_id === user.id;
    if (!isOwner) {
      throw new Error("Only team owners can invite members");
    }

    try {
      const response = await fetch("/api/teams/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          teamId: currentTeam.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send invitation");
      }

      return { data, error: null };
    } catch (error: any) {
      return { data: null, error };
    }
  };

  const removeMember = async (memberId: string) => {
    if (!currentTeam || !user) {
      throw new Error("No team or user");
    }

    // Check if user is owner
    const isOwner = currentTeam.owner_id === user.id;
    if (!isOwner) {
      throw new Error("Only team owners can remove members");
    }

    // Prevent removing yourself
    const member = teamMembers.find((m) => m.id === memberId);
    if (member?.user_id === user.id) {
      throw new Error("Cannot remove yourself from the team");
    }

    try {
      const response = await fetch(`/api/teams/members/${memberId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to remove team member");
      }

      // Reload team members
      await loadTeamMembers(currentTeam.id);

      return { error: null };
    } catch (error: any) {
      return { error };
    }
  };

  const acceptInvitation = async (token: string) => {
    if (!user) {
      throw new Error("User must be authenticated");
    }

    try {
      const response = await fetch("/api/teams/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to accept invitation");
      }

      // Reload team
      await loadTeam();

      return { error: null };
    } catch (error: any) {
      return { error };
    }
  };

  return {
    currentTeam,
    teamMembers,
    loading,
    isOwner: currentTeam?.owner_id === user?.id,
    inviteMember,
    removeMember,
    acceptInvitation,
    refreshTeam: loadTeam,
  };
}
