"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { Loader2, User, Mail, Lock, LogOut } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { authUser, user, signOut, updatePassword } = useAuth();
  const { toast, ToastProvider } = useToast();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match",
        variant: "error",
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 6 characters",
        variant: "error",
      });
      return;
    }

    setIsUpdatingPassword(true);

    try {
      const { error } = await updatePassword(newPassword);

      if (error) {
        toast({
          title: "Error",
          description: error.message || "Failed to update password",
          variant: "error",
        });
        return;
      }

      toast({
        title: "Password Updated",
        description: "Your password has been successfully updated.",
        variant: "success",
      });

      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred. Please try again.",
        variant: "error",
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      setIsSigningOut(false);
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

      {/* Sidebar (Desktop) */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile Drawer */}
      <MobileDrawer open={mobileDrawerOpen} onClose={() => setMobileDrawerOpen(false)} />

      {/* Main Content Area */}
      <div className="relative z-10 lg:ml-[200px]">
        <DashboardHeader
          showAddLaunch={false}
          onMenuClick={() => setMobileDrawerOpen(true)}
        />

        <main className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6">
          {/* Page Title */}
          <div className="mb-4 sm:mb-6">
            <div className="flex items-center gap-3 mb-2">
              <User className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-400" />
              <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Profile
              </h1>
            </div>
            <p className="text-sm text-indigo-200/70">
              Manage your account settings and preferences
            </p>
          </div>

          {/* Profile Information */}
          <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl mb-6">
            <CardHeader className="border-b border-indigo-500/20 px-4 sm:px-6 py-4">
              <CardTitle className="text-lg sm:text-xl font-bold text-white">Account Information</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 sm:pt-6 px-4 sm:px-6 pb-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-indigo-200/70 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Name
                  </Label>
                  <Input
                    value={authUser?.name || user?.email?.split("@")[0] || "N/A"}
                    disabled
                    className="bg-[#0a0a0f] border-indigo-500/30 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-indigo-200/70 flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input
                    value={authUser?.email || user?.email || "N/A"}
                    disabled
                    className="bg-[#0a0a0f] border-indigo-500/30 text-white"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl mb-6">
            <CardHeader className="border-b border-indigo-500/20 px-4 sm:px-6 py-4">
              <CardTitle className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Change Password
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 sm:pt-6 px-4 sm:px-6 pb-6">
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-indigo-200/70">
                    New Password
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={6}
                    className="bg-[#0a0a0f] border-indigo-500/30 text-white placeholder:text-indigo-200/40"
                  />
                  <p className="text-xs text-indigo-200/50">At least 6 characters</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-indigo-200/70">
                    Confirm New Password
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-[#0a0a0f] border-indigo-500/30 text-white placeholder:text-indigo-200/40"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                >
                  {isUpdatingPassword ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Update Password"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Sign Out */}
          <Card className="border border-red-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
            <CardContent className="pt-4 sm:pt-6 px-4 sm:px-6 pb-6">
              <Button
                onClick={handleSignOut}
                disabled={isSigningOut}
                variant="destructive"
                className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30"
              >
                {isSigningOut ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Signing out...
                  </>
                ) : (
                  <>
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </main>

        <ToastProvider />
      </div>
    </div>
  );
}
