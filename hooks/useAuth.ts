"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

interface AuthUser {
  id: string;
  email: string;
  name?: string;
  avatar_url?: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);
      
      if (session?.user) {
        await loadUserProfile(session.user.id);
      } else {
        setAuthUser(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;
      
      setAuthUser(data);
    } catch (error) {
      console.error("Error loading user profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name?: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || email.split("@")[0],
            team_name: name ? `${name}'s Team` : "My Team",
          },
        },
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log("🔐 useAuth.signIn: Starting sign in...");
      console.log("🔐 useAuth.signIn: Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL || "❌ Missing");
      console.log("🔐 useAuth.signIn: Calling signInWithPassword...");
      console.log("🔐 useAuth.signIn: Request start time:", new Date().toISOString());
      
      const startTime = Date.now();
      const signInResult = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      const endTime = Date.now();
      console.log("🔐 useAuth.signIn: Request completed in", endTime - startTime, "ms");
      
      console.log("🔐 useAuth.signIn: Response received:", {
        hasData: !!signInResult.data,
        hasError: !!signInResult.error,
        errorMessage: signInResult.error?.message,
        userId: signInResult.data?.user?.id,
      });

      const { data, error } = signInResult;

      if (error) {
        console.error("❌ useAuth.signIn: Error occurred:", error);
        throw error;
      }
      
      console.log("✅ useAuth.signIn: Sign in successful, waiting for session...");
      
      // Wait a bit for session to be fully established
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Verify session was created
      const { data: { session } } = await supabase.auth.getSession();
      console.log("🔍 useAuth.signIn: Session check:", {
        hasSession: !!session,
        userId: session?.user?.id,
      });
      
      return { data, error: null };
    } catch (error: any) {
      console.error("❌ useAuth.signIn: Exception caught:", error);
      return { data: null, error };
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
      setAuthUser(null);
      router.push("/login");
    } catch (error: any) {
      console.error("Error signing out:", error);
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      return { error: null };
    } catch (error: any) {
      return { error };
    }
  };

  const updatePassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
      return { error: null };
    } catch (error: any) {
      return { error };
    }
  };

  return {
    user,
    authUser,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
  };
}
