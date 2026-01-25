import { createServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    
    console.log("🍪 API check-session: Cookies received:", allCookies.map(c => c.name));
    
    const supabase = await createServerClient();
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    console.log("🔍 API check-session: Session check result:", {
      hasSession: !!session,
      userId: session?.user?.id,
      error: error?.message,
    });

    if (error) {
      console.error("❌ API check-session: Error:", error);
      return NextResponse.json({ hasSession: false, error: error.message }, { status: 200 });
    }

    return NextResponse.json({
      hasSession: !!session,
      userId: session?.user?.id,
      email: session?.user?.email,
    });
  } catch (error: any) {
    console.error("❌ API check-session: Exception:", error);
    return NextResponse.json({ hasSession: false, error: error.message }, { status: 200 });
  }
}
