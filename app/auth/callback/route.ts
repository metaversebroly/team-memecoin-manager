import { createServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/dashboard";

  if (code) {
    try {
      const supabase = await createServerClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error) {
        // Successfully exchanged code for session
        // Redirect to the requested page or dashboard
        return NextResponse.redirect(new URL(next, requestUrl.origin));
      } else {
        console.error("Error exchanging code for session:", error);
        return NextResponse.redirect(new URL("/login?error=auth_callback_error", requestUrl.origin));
      }
    } catch (error) {
      console.error("Error in auth callback:", error);
      return NextResponse.redirect(new URL("/login?error=auth_callback_error", requestUrl.origin));
    }
  }

  // If there's no code, redirect to login
  return NextResponse.redirect(new URL("/login", requestUrl.origin));
}
