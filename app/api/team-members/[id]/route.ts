import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type TeamCapitalRow = Database["public"]["Tables"]["team_capital"]["Row"];
type TeamCapitalUpdate = Database["public"]["Tables"]["team_capital"]["Update"];

// Helper: Convert Supabase row to frontend format
function toFrontendTeamMember(row: TeamCapitalRow): any {
  return {
    id: row.id,
    name: row.name,
    capital: parseFloat(row.capital.toString()),
  };
}

// PUT /api/team-members/[id] - Update a team capital contribution
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const teamId = await getCurrentUserTeamId();
    
    if (!teamId) {
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, capital } = body;

    // Verify member belongs to team
    const { data: existingMember } = await supabaseAdmin
      .from("team_capital")
      .select("id")
      .eq("id", params.id)
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .single();

    if (!existingMember) {
      return NextResponse.json({ error: "Team member not found" }, { status: 404 });
    }

    const updateData: TeamCapitalUpdate = {};
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length === 0) {
        return NextResponse.json(
          { error: "name must be a non-empty string" },
          { status: 400 }
        );
      }
      updateData.name = name.trim();
    }
    if (capital !== undefined) {
      if (typeof capital !== "number" || capital < 0.01) {
        return NextResponse.json(
          { error: "capital must be a number >= 0.01 SOL" },
          { status: 400 }
        );
      }
      updateData.capital = capital;
    }

    const { data: member, error: updateError } = await supabaseAdmin
      .from("team_capital")
      .update(updateData)
      .eq("id", params.id)
      .eq("team_id", teamId)
      .select()
      .single();

    if (updateError) throw updateError;

    return NextResponse.json(toFrontendTeamMember(member));
  } catch (error: any) {
    console.error("Error updating team member:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update team member" },
      { status: 500 }
    );
  }
}

// DELETE /api/team-members/[id] - Delete a team capital contribution
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const teamId = await getCurrentUserTeamId();
    
    if (!teamId) {
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    // Verify member belongs to team
    const { data: existingMember } = await supabaseAdmin
      .from("team_capital")
      .select("id")
      .eq("id", params.id)
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .single();

    if (!existingMember) {
      return NextResponse.json({ error: "Team member not found" }, { status: 404 });
    }

    // Soft delete
    const { error: deleteError } = await supabaseAdmin
      .from("team_capital")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", params.id)
      .eq("team_id", teamId);

    if (deleteError) throw deleteError;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting team member:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete team member" },
      { status: 500 }
    );
  }
}
