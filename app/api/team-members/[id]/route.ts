import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

type TeamMemberRow = Database["public"]["Tables"]["team_members"]["Row"];
type TeamMemberUpdate = Database["public"]["Tables"]["team_members"]["Update"];

// Helper: Convert Supabase row to frontend format
function toFrontendTeamMember(row: TeamMemberRow): any {
  return {
    id: row.id,
    name: row.name,
    capital: Number(row.capital),
  };
}

// GET /api/team-members/[id] - Get a single team member
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const { data: teamMember, error } = await supabaseAdmin
      .from("team_members")
      .select("*")
      .eq("id", id)
      .is("deleted_at", null)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json({ error: "Team member not found" }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json(toFrontendTeamMember(teamMember));
  } catch (error: any) {
    console.error("Error fetching team member:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch team member" },
      { status: 500 }
    );
  }
}

// PUT /api/team-members/[id] - Update a team member
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { name, capital } = body;

    // Check if team member exists
    const { data: existingMember, error: checkError } = await supabaseAdmin
      .from("team_members")
      .select("id")
      .eq("id", id)
      .is("deleted_at", null)
      .single();

    if (checkError || !existingMember) {
      return NextResponse.json({ error: "Team member not found" }, { status: 404 });
    }

    // Build update object
    const updateData: TeamMemberUpdate = {};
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
      if (typeof capital !== "number") {
        return NextResponse.json(
          { error: "capital must be a number" },
          { status: 400 }
        );
      }
      if (capital < 0.01) {
        return NextResponse.json(
          { error: "capital must be at least 0.01 SOL" },
          { status: 400 }
        );
      }
      updateData.capital = capital;
    }

    if (Object.keys(updateData).length === 0) {
      // No changes, return existing member
      const { data: teamMember } = await supabaseAdmin
        .from("team_members")
        .select("*")
        .eq("id", id)
        .single();
      return NextResponse.json(toFrontendTeamMember(teamMember!));
    }

    // Update team member
    const { data: updatedMember, error: updateError } = await supabaseAdmin
      .from("team_members")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (updateError) throw updateError;

    return NextResponse.json(toFrontendTeamMember(updatedMember));
  } catch (error: any) {
    console.error("Error updating team member:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update team member" },
      { status: 500 }
    );
  }
}

// DELETE /api/team-members/[id] - Soft delete a team member
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Soft delete (set deleted_at)
    const { error } = await supabaseAdmin
      .from("team_members")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .is("deleted_at", null);

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json({ error: "Team member not found" }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json({ success: true, message: "Team member deleted" });
  } catch (error: any) {
    console.error("Error deleting team member:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete team member" },
      { status: 500 }
    );
  }
}
