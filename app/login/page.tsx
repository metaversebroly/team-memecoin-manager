"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { useStore } from "@/lib/store";
import { Loader2, Mail, Lock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { supabase } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, loading, user } = useAuth();
  const { toast, ToastProvider } = useToast();
  const { checkSetupComplete } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirect = searchParams.get("redirect") || "/dashboard";

  // Redirect if already authenticated
  // TEMPORARY: Disabled for testing
  /*
  useEffect(() => {
    if (!loading && user) {
      console.log("🔄 useEffect: User authenticated, redirecting...");
      window.location.replace(redirect);
    }
  }, [loading, user, redirect]);
  */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      console.log("🔐 Attempting sign in...");
      console.log("📧 Email:", email);
      console.log("🔑 Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL || "❌ Missing");
      console.log("🔑 Supabase Key:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? `✅ Set (${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.length} chars)` : "❌ Missing");
      
      // Test Supabase connection first
      try {
        const testResponse = await fetch("/api/test-supabase");
        const testData = await testResponse.json();
        console.log("🧪 Supabase config test:", testData);
      } catch (err) {
        console.warn("⚠️ Could not test Supabase config:", err);
      }
      
      console.log("⏳ Waiting for sign in response...");
      const { data, error } = await signIn(email, password);
      console.log("📥 Sign in response received:", { hasData: !!data, hasError: !!error });

      if (error) {
        console.error("❌ Sign in error:", error);
        toast({
          title: "Login Failed",
          description: error.message || "Invalid email or password",
          variant: "error",
        });
        setIsSubmitting(false);
        return;
      }

      console.log("✅ Sign in successful!");

      toast({
        title: "Welcome back!",
        description: "You have been successfully logged in.",
        variant: "success",
      });

      // Check if session already exists
      const { data: { session: existingSession } } = await supabase.auth.getSession();
      
      if (existingSession) {
        console.log("✅ Session exists, checking setup status...");
        
        // Check if setup is complete based on Supabase data
        const setupComplete = await checkSetupComplete();
        console.log("🔍 Setup complete:", setupComplete);
        
        // Determine redirect URL based on setup status
        let finalRedirect = redirect;
        if (redirect === "/dashboard" && !setupComplete) {
          finalRedirect = "/setup";
          console.log("⚠️ Setup not complete, redirecting to /setup");
        } else if (redirect === "/setup" && setupComplete) {
          finalRedirect = "/dashboard";
          console.log("✅ Setup already complete, redirecting to /dashboard");
        }
        
        console.log("📍 Final redirect URL:", finalRedirect);
        console.log("📍 Current URL:", window.location.href);
        
        // Use setTimeout to ensure code execution completes
        setTimeout(() => {
          console.log("🚀 Executing redirect in setTimeout...");
          window.location.href = finalRedirect;
        }, 100);
        
        // Also try immediately
        window.location.replace(finalRedirect);
        return;
      }

      // If no session yet, wait for auth state change event
      console.log("⏳ Waiting for auth state change...");
      
      const redirectPromise = new Promise<void>(async (resolve) => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
          console.log("🔔 Auth state change:", event, { hasSession: !!session, userId: session?.user?.id });
          
          // Handle both SIGNED_IN and INITIAL_SESSION events
          if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session) {
            console.log(`✅ ${event} event received, checking setup status...`);
            subscription.unsubscribe();
            
            // Check if setup is complete based on Supabase data
            const setupComplete = await checkSetupComplete();
            console.log("🔍 Setup complete:", setupComplete);
            
            // Determine redirect URL based on setup status
            let finalRedirect = redirect;
            if (redirect === "/dashboard" && !setupComplete) {
              finalRedirect = "/setup";
              console.log("⚠️ Setup not complete, redirecting to /setup");
            } else if (redirect === "/setup" && setupComplete) {
              finalRedirect = "/dashboard";
              console.log("✅ Setup already complete, redirecting to /dashboard");
            }
            
            console.log("🚀 Executing redirect from auth event to:", finalRedirect);
            setTimeout(() => {
              window.location.href = finalRedirect;
            }, 100);
            window.location.replace(finalRedirect);
            resolve();
          }
        });

        // Fallback: if event doesn't fire in 2 seconds, redirect anyway
        setTimeout(() => {
          console.log("⚠️ Timeout, forcing redirect...");
          subscription.unsubscribe();
          try {
            window.location.replace(redirect);
          } catch (e) {
            window.location.href = redirect;
          }
          resolve();
        }, 2000);
      });

      await redirectPromise;
    } catch (error: any) {
      console.error("❌ Unexpected error:", error);
      toast({
        title: "Login Failed",
        description: error.message || "An error occurred. Please try again.",
        variant: "error",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0a0a0f]">
      {/* Animated gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 -left-1/2 w-[200%] h-[200%] bg-gradient-to-br from-purple-500/10 via-indigo-500/10 to-blue-500/10 animate-pulse" />
        <div className="absolute top-1/2 -right-1/2 w-[200%] h-[200%] bg-gradient-to-tl from-cyan-500/10 via-purple-500/10 to-pink-500/10 animate-pulse" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#6366f110_1px,transparent_1px),linear-gradient(to_bottom,#6366f110_1px,transparent_1px)] bg-[size:32px_32px]" />

      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <Logo showText={true} size="lg" />
          </div>

          {/* Login Card */}
          <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
            <CardHeader className="space-y-1 text-center">
              <CardTitle className="text-2xl font-bold text-white">Welcome back</CardTitle>
              <CardDescription className="text-indigo-200/70">
                Sign in to your account to continue
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-indigo-200/70">
                    Email
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-indigo-400/50" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="pl-10 bg-[#0a0a0f] border-indigo-500/30 text-white placeholder:text-indigo-200/40 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-indigo-200/70">
                      Password
                    </Label>
                    <Link
                      href="/forgot-password"
                      className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-indigo-400/50" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="pl-10 bg-[#0a0a0f] border-indigo-500/30 text-white placeholder:text-indigo-200/40 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-indigo-500/50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-indigo-200/70">
                  Don't have an account?{" "}
                  <Link
                    href="/register"
                    className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                  >
                    Sign up
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ToastProvider />
    </div>
  );
}
