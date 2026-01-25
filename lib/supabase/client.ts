"use client";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables");
}

// Singleton pattern to prevent multiple instances
let supabaseInstance: ReturnType<typeof createClient> | null = null;

// Browser client (for client components)
// Auth session will be persisted in localStorage
export const supabase = (() => {
  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false, // TEMPORARY: Disabled for testing
        autoRefreshToken: false, // TEMPORARY: Disabled for testing
        detectSessionInUrl: false, // TEMPORARY: Disabled for testing
        // Temporarily disable PKCE to test if it's causing the issue
        // flowType: 'pkce', // Use PKCE flow for better security
        storage: typeof window !== 'undefined' ? window.localStorage : undefined,
      },
    });
  }
  return supabaseInstance;
})();
