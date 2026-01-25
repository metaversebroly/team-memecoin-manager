import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    
    // Create a server-side Supabase client
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    
    console.log("🧪 Testing sign in from server...");
    const startTime = Date.now();
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    const endTime = Date.now();
    console.log("🧪 Sign in test completed in", endTime - startTime, "ms");
    
    if (error) {
      console.error("❌ Sign in error:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    
    return NextResponse.json({ 
      success: true, 
      userId: data.user?.id,
      duration: endTime - startTime,
    });
  } catch (error: any) {
    console.error("❌ Exception:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
