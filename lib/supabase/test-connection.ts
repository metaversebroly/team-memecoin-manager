// Test script to verify Supabase connection
// Run this once after setting up Supabase to verify everything works
// Usage: Import and call testConnection() from an API route or component

import { supabaseAdmin } from "./server";

export async function testConnection(): Promise<boolean> {
  try {
    // Test query: try to fetch from team_stats (should exist after migrations)
    const { data, error } = await supabaseAdmin
      .from("team_stats")
      .select("id")
      .limit(1);

    if (error) {
      console.error("❌ Supabase connection test failed:", error);
      return false;
    }

    console.log("✅ Supabase connection successful!");
    return true;
  } catch (error) {
    console.error("❌ Supabase connection error:", error);
    return false;
  }
}
