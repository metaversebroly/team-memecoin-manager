import { createServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createServerClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const memberId = params.id;

    // Get the team member record
    const { data: member, error: memberError } = await supabase
      .from("team_members_relation")
      .select("team_id, user_id")
      .eq("id", memberId)
      .single();

    if (memberError || !member) {
      return NextResponse.json(
        { error: "Team member not found" },
        { status: 404 }
      );
    }

    // Verify user is owner of the team
    const { data: team, error: teamError } = await supabase
      .from("teams")
      .select("owner_id")
      .eq("id", member.team_id)
      .single();

    if (teamError || !team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    if (team.owner_id !== session.user.id) {
      return NextResponse.json(
        { error: "Only team owners can remove members" },
        { status: 403 }
      );
    }

    // Prevent removing yourself
    if (member.user_id === session.user.id) {
      return NextResponse.json(
        { error: "Cannot remove yourself from the team" },
        { status: 400 }
      );
    }

    // Delete the team member
    const { error: deleteError } = await supabase
      .from("team_members_relation")
      .delete()
      .eq("id", memberId);

    if (deleteError) {
      console.error("Error deleting team member:", deleteError);
      return NextResponse.json(
        { error: "Failed to remove team member" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error in delete member route:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
