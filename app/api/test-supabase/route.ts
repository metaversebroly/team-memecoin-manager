import { NextResponse } from "next/server";

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  return NextResponse.json({
    hasUrl: !!supabaseUrl,
    url: supabaseUrl,
    hasKey: !!supabaseKey,
    keyLength: supabaseKey?.length || 0,
    keyPreview: supabaseKey ? `${supabaseKey.substring(0, 20)}...` : null,
  });
}
