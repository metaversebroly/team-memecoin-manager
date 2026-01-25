"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Mail, Loader2 } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { supabase } from "@/lib/supabase/client";

export default function VerifyEmailPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  useEffect(() => {
    // Check if email is already confirmed
    if (user?.email_confirmed_at) {
      router.push("/dashboard");
    }
  }, [user, router]);

  const handleResendEmail = async () => {
    if (!user?.email) return;

    setIsResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: user.email,
      });

      if (error) {
        console.error("Error resending email:", error);
      } else {
        setResendSuccess(true);
      }
    } catch (error) {
      console.error("Error resending email:", error);
    } finally {
      setIsResending(false);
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

          {/* Verify Email Card */}
          <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
            <CardHeader className="space-y-1 text-center">
              <div className="flex justify-center mb-4">
                <Mail className="h-12 w-12 text-indigo-400" />
              </div>
              <CardTitle className="text-2xl font-bold text-white">Verify your email</CardTitle>
              <CardDescription className="text-indigo-200/70">
                We've sent a confirmation email to {user?.email}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-indigo-200/70 text-center">
                Please check your inbox and click the confirmation link to verify your email address.
                Once verified, you'll be able to access all features.
              </p>

              {resendSuccess && (
                <div className="p-3 bg-green-500/20 border border-green-500/30 rounded-md text-sm text-green-400 text-center">
                  Confirmation email sent! Please check your inbox.
                </div>
              )}

              <div className="space-y-2">
                <Button
                  onClick={handleResendEmail}
                  disabled={isResending || resendSuccess}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                >
                  {isResending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4 mr-2" />
                      Resend confirmation email
                    </>
                  )}
                </Button>

                <Button
                  onClick={() => router.push("/login")}
                  variant="outline"
                  className="w-full border-indigo-500/30 text-indigo-300 hover:text-white hover:bg-indigo-500/20"
                >
                  Back to login
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
