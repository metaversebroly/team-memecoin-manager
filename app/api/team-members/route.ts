import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

type TeamMemberRow = Database["public"]["Tables"]["team_members"]["Row"];
type TeamMemberInsert = Database["public"]["Tables"]["team_members"]["Insert"];

// Helper: Convert Supabase row to frontend format
function toFrontendTeamMember(row: TeamMemberRow): any {
  return {
    id: row.id,
    name: row.name,
    capital: Number(row.capital), // Convert from NUMERIC to number
  };
}

// GET /api/team-members - List all active team members
export async function GET(request: NextRequest) {
  try {
    const { data: teamMembers, error } = await supabaseAdmin
      .from("team_members")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: true });

    if (error) throw error;

    return NextResponse.json((teamMembers || []).map(toFrontendTeamMember));
  } catch (error: any) {
    console.error("Error fetching team members:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch team members" },
      { status: 500 }
    );
  }
}

// POST /api/team-members - Create a new team member
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, capital } = body;

    // Validation
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "name is required and must be a non-empty string" },
        { status: 400 }
      );
    }

    if (capital === undefined || capital === null || typeof capital !== "number") {
      return NextResponse.json(
        { error: "capital is required and must be a number" },
        { status: 400 }
      );
    }

    if (capital < 0.01) {
      return NextResponse.json(
        { error: "capital must be at least 0.01 SOL" },
        { status: 400 }
      );
    }

    // Insert team member
    const teamMemberData: TeamMemberInsert = {
      name: name.trim(),
      capital: capital,
    };

    const { data: teamMember, error: teamMemberError } = await supabaseAdmin
      .from("team_members")
      .insert(teamMemberData)
      .select()
      .single();

    if (teamMemberError) throw teamMemberError;

    return NextResponse.json(toFrontendTeamMember(teamMember), { status: 201 });
  } catch (error: any) {
    console.error("Error creating team member:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create team member" },
      { status: 500 }
    );
  }
}
