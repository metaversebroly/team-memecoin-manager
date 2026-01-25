"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { Loader2, CheckCircle, XCircle, Users } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

export default function InviteAcceptPage() {
  const router = useRouter();
  const params = useParams();
  const token = params.token as string;
  const { user, loading: authLoading } = useAuth();
  const { toast, ToastProvider } = useToast();
  const [isAccepting, setIsAccepting] = useState(false);
  const [status, setStatus] = useState<"pending" | "success" | "error">("pending");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      // User not authenticated, redirect to login
      router.push(`/login?redirect=/invite/${token}`);
    }
  }, [authLoading, user, router, token]);

  const handleAccept = async () => {
    if (!user) return;

    setIsAccepting(true);
    setStatus("pending");

    try {
      const response = await fetch("/api/teams/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to accept invitation");
      }

      setStatus("success");
      toast({
        title: "Invitation Accepted",
        description: "You have successfully joined the team!",
        variant: "success",
      });

      // Redirect to dashboard after a delay
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    } catch (error: any) {
      setStatus("error");
      setErrorMessage(error.message || "An error occurred");
      toast({
        title: "Failed to Accept Invitation",
        description: error.message || "Please try again",
        variant: "error",
      });
    } finally {
      setIsAccepting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-[#0a0a0f] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect
  }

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

          {/* Invite Card */}
          <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
            <CardHeader className="space-y-1 text-center">
              {status === "success" ? (
                <>
                  <div className="flex justify-center mb-4">
                    <CheckCircle className="h-12 w-12 text-green-400" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-white">
                    Welcome to the Team!
                  </CardTitle>
                  <CardDescription className="text-indigo-200/70">
                    You have successfully joined the team
                  </CardDescription>
                </>
              ) : status === "error" ? (
                <>
                  <div className="flex justify-center mb-4">
                    <XCircle className="h-12 w-12 text-red-400" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-white">
                    Invitation Error
                  </CardTitle>
                  <CardDescription className="text-indigo-200/70">
                    {errorMessage}
                  </CardDescription>
                </>
              ) : (
                <>
                  <div className="flex justify-center mb-4">
                    <Users className="h-12 w-12 text-indigo-400" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-white">
                    Team Invitation
                  </CardTitle>
                  <CardDescription className="text-indigo-200/70">
                    You've been invited to join a team
                  </CardDescription>
                </>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {status === "pending" && (
                <>
                  <p className="text-sm text-indigo-200/70 text-center">
                    Click the button below to accept the invitation and join the team.
                  </p>
                  <Button
                    onClick={handleAccept}
                    disabled={isAccepting}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                  >
                    {isAccepting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Accepting...
                      </>
                    ) : (
                      "Accept Invitation"
                    )}
                  </Button>
                </>
              )}

              {status === "success" && (
                <p className="text-sm text-indigo-200/70 text-center">
                  Redirecting to dashboard...
                </p>
              )}

              {status === "error" && (
                <Button
                  onClick={() => router.push("/dashboard")}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                >
                  Go to Dashboard
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ToastProvider />
    </div>
  );
}
