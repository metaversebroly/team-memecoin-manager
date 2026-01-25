import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type TeamCapitalRow = Database["public"]["Tables"]["team_capital"]["Row"];
type TeamCapitalInsert = Database["public"]["Tables"]["team_capital"]["Insert"];

// Helper: Convert Supabase row to frontend format
function toFrontendTeamMember(row: TeamCapitalRow): any {
  return {
    id: row.id,
    name: row.name,
    capital: parseFloat(row.capital.toString()),
  };
}

// GET /api/team-members - List all team capital contributions for current team
export async function GET(request: NextRequest) {
  try {
    const teamId = await getCurrentUserTeamId();
    
    if (!teamId) {
      // TEMPORARY: In dev mode, return empty array instead of error
      if (process.env.NODE_ENV === 'development') {
        console.warn("⚠️ No team ID found, returning empty array (dev mode)");
        return NextResponse.json([]);
      }
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    const { data: members, error } = await supabaseAdmin
      .from("team_capital")
      .select("*")
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .order("created_at", { ascending: true });

    if (error) throw error;

    return NextResponse.json((members || []).map(toFrontendTeamMember));
  } catch (error: any) {
    console.error("Error fetching team members:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch team members" },
      { status: 500 }
    );
  }
}

// POST /api/team-members - Create a new team capital contribution
export async function POST(request: NextRequest) {
  try {
    const teamId = await getCurrentUserTeamId();
    
    if (!teamId) {
      // TEMPORARY: In dev mode, try to use first available team
      if (process.env.NODE_ENV === 'development') {
        console.warn("⚠️ No team ID found, trying to use first team (dev mode)");
        const { data: existingTeam } = await supabaseAdmin
          .from("teams")
          .select("id")
          .limit(1)
          .single();
        
        if (existingTeam) {
          const defaultTeamId = existingTeam.id;
          console.log("✅ Using existing default team:", defaultTeamId);
          
          const body = await request.json();
          const { name, capital } = body;
          
          // Validation
          if (!name || typeof name !== "string" || name.trim().length === 0) {
            return NextResponse.json(
              { error: "name is required and must be a non-empty string" },
              { status: 400 }
            );
          }
          
          if (typeof capital !== "number" || capital < 0.01) {
            return NextResponse.json(
              { error: "capital must be a number >= 0.01 SOL" },
              { status: 400 }
            );
          }
          
          const memberData: TeamCapitalInsert = {
            name: name.trim(),
            capital: capital,
            team_id: defaultTeamId,
          };
          
          const { data: member, error: memberError } = await supabaseAdmin
            .from("team_capital")
            .insert(memberData)
            .select()
            .single();
          
          if (memberError) throw memberError;
          return NextResponse.json(toFrontendTeamMember(member), { status: 201 });
        }
      }
      
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, capital } = body;

    // Validation
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "name is required and must be a non-empty string" },
        { status: 400 }
      );
    }

    if (typeof capital !== "number" || capital < 0.01) {
      return NextResponse.json(
        { error: "capital must be a number >= 0.01 SOL" },
        { status: 400 }
      );
    }

    // Insert team capital contribution with team_id
    const memberData: TeamCapitalInsert = {
      name: name.trim(),
      capital: capital,
      team_id: teamId,
    };

    const { data: member, error: memberError } = await supabaseAdmin
      .from("team_capital")
      .insert(memberData)
      .select()
      .single();

    if (memberError) throw memberError;

    return NextResponse.json(toFrontendTeamMember(member), { status: 201 });
  } catch (error: any) {
    console.error("Error creating team member:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create team member" },
      { status: 500 }
    );
  }
}
