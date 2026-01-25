import { createServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { error: "Token is required" },
        { status: 400 }
      );
    }

    // Get invitation
    const { data: invitation, error: inviteError } = await supabase
      .from("team_invitations")
      .select("*")
      .eq("token", token)
      .single();

    if (inviteError || !invitation) {
      return NextResponse.json(
        { error: "Invalid invitation token" },
        { status: 404 }
      );
    }

    // Check if invitation is valid
    if (invitation.accepted_at) {
      return NextResponse.json(
        { error: "Invitation already accepted" },
        { status: 400 }
      );
    }

    if (new Date(invitation.expires_at) < new Date()) {
      return NextResponse.json(
        { error: "Invitation has expired" },
        { status: 400 }
      );
    }

    // Check if user email matches
    if (invitation.email !== session.user.email) {
      return NextResponse.json(
        { error: "Invitation email does not match your account" },
        { status: 403 }
      );
    }

    // Add user to team
    const { error: memberError } = await supabase
      .from("team_members_relation")
      .insert({
        team_id: invitation.team_id,
        user_id: session.user.id,
        role: "member",
        invited_by: invitation.invited_by,
      });

    if (memberError) {
      // Check if already a member (race condition)
      if (memberError.code === "23505") {
        // Already a member, just mark invitation as accepted
      } else {
        console.error("Error adding team member:", memberError);
        return NextResponse.json(
          { error: "Failed to accept invitation" },
          { status: 500 }
        );
      }
    }

    // Mark invitation as accepted
    const { error: updateError } = await supabase
      .from("team_invitations")
      .update({ accepted_at: new Date().toISOString() })
      .eq("id", invitation.id);

    if (updateError) {
      console.error("Error updating invitation:", updateError);
      // Don't fail the request, member is already added
    }

    return NextResponse.json({ success: true, teamId: invitation.team_id });
  } catch (error: any) {
    console.error("Error in accept invite route:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
