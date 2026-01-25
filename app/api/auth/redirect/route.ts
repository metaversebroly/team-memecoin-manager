import { createServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const redirectTo = searchParams.get("to") || "/dashboard";

  try {
    const supabase = await createServerClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Session exists, redirect to requested page
    return NextResponse.redirect(new URL(redirectTo, request.url));
  } catch (error) {
    console.error("Redirect error:", error);
    return NextResponse.redirect(new URL("/login", request.url));
  }
}
