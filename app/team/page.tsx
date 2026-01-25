"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { Users, Edit, TrendingUp, DollarSign, UserPlus, Trash2, Crown } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { useToast } from "@/hooks/useToast";
import { migrateLocalStorageToSupabase, isMigrationDone } from "@/lib/migration/localStorage-to-supabase";
import { EditTeamModal } from "@/components/team/EditTeamModal";
import { InviteMemberModal } from "@/components/team/InviteMemberModal";
import { useTeam } from "@/hooks/useTeam";
import { useAuth } from "@/hooks/useAuth";

export default function TeamPage() {
  const {
    teamMembers,
    loadTeamMembers,
    solPriceUSD,
    migrationDone,
    setMigrationDone,
  } = useStore();
  const { currentTeam, teamMembers: teamMembersRelation, isOwner, removeMember, refreshTeam, loading: teamLoading } = useTeam();
  const { user } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const { toast, ToastProvider } = useToast();

  // Migration and data loading on mount
  useEffect(() => {
    const initializeData = async () => {
      if (!migrationDone && !isMigrationDone()) {
        try {
          await migrateLocalStorageToSupabase();
          setMigrationDone();
        } catch (error) {
          console.error("Migration error:", error);
        }
      }
      await loadTeamMembers();
      await refreshTeam();
    };
    initializeData();
  }, [migrationDone, setMigrationDone, loadTeamMembers, refreshTeam]);

  // Calculate stats (from team_capital table - capital contributions)
  const totalSOL = teamMembers.reduce((sum, m) => sum + m.capital, 0);
  const totalUSD = totalSOL * solPriceUSD;
  const averageSOL = teamMembers.length > 0 ? totalSOL / teamMembers.length : 0;
  const averageUSD = averageSOL * solPriceUSD;

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`Are you sure you want to remove ${memberName} from the team?`)) {
      return;
    }

    try {
      const { error } = await removeMember(memberId);
      if (error) {
        throw error;
      }

      toast({
        title: "Member Removed",
        description: `${memberName} has been removed from the team.`,
        variant: "success",
      });

      await refreshTeam();
    } catch (error: any) {
      toast({
        title: "Failed to Remove Member",
        description: error.message || "Please try again",
        variant: "error",
      });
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
        {/* Header */}
        <DashboardHeader
          showAddLaunch={false}
          onMenuClick={() => setMobileDrawerOpen(true)}
        />

        {/* Content */}
        <main className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6">
          {/* Page Title */}
          <div className="mb-4 sm:mb-6 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Users className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-400" />
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Team Statistics
                </h1>
              </div>
              <p className="text-sm text-indigo-200/70">
                Overview of team members and their capital contributions
              </p>
            </div>
            <div className="flex gap-2">
              {isOwner && (
                <Button
                  onClick={() => setInviteModalOpen(true)}
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-indigo-500/50"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite Member
                </Button>
              )}
              <Button
                onClick={() => setEditModalOpen(true)}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-indigo-500/50"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit Capital
              </Button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Total Capital */}
            <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 sm:px-6 py-3">
                <CardTitle className="text-sm font-medium text-indigo-200/70">Total Capital</CardTitle>
                <DollarSign className="h-4 w-4 text-indigo-400" />
              </CardHeader>
              <CardContent className="px-4 sm:px-6 pb-4">
                <div className="text-2xl font-bold text-white">{totalSOL.toFixed(2)} SOL</div>
                <p className="text-xs text-indigo-200/60 mt-1">{formatCurrency(totalUSD)}</p>
              </CardContent>
            </Card>

            {/* Team Members Count */}
            <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 sm:px-6 py-3">
                <CardTitle className="text-sm font-medium text-indigo-200/70">Team Members</CardTitle>
                <UserPlus className="h-4 w-4 text-indigo-400" />
              </CardHeader>
              <CardContent className="px-4 sm:px-6 pb-4">
                <div className="text-2xl font-bold text-white">{teamMembersRelation.length || teamMembers.length}</div>
                <p className="text-xs text-indigo-200/60 mt-1">Active contributors</p>
              </CardContent>
            </Card>

            {/* Average Capital */}
            <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 sm:px-6 py-3">
                <CardTitle className="text-sm font-medium text-indigo-200/70">Average Capital</CardTitle>
                <TrendingUp className="h-4 w-4 text-indigo-400" />
              </CardHeader>
              <CardContent className="px-4 sm:px-6 pb-4">
                <div className="text-2xl font-bold text-white">{averageSOL.toFixed(2)} SOL</div>
                <p className="text-xs text-indigo-200/60 mt-1">{formatCurrency(averageUSD)}</p>
              </CardContent>
            </Card>

            {/* SOL Price */}
            <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 sm:px-6 py-3">
                <CardTitle className="text-sm font-medium text-indigo-200/70">SOL Price</CardTitle>
                <DollarSign className="h-4 w-4 text-indigo-400" />
              </CardHeader>
              <CardContent className="px-4 sm:px-6 pb-4">
                <div className="text-2xl font-bold text-white">{formatCurrency(solPriceUSD)}</div>
                <p className="text-xs text-indigo-200/60 mt-1">Current market price</p>
              </CardContent>
            </Card>
          </div>

          {/* Team Members Table */}
          <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl mb-6">
            <CardHeader className="border-b border-indigo-500/20 px-4 sm:px-6 py-4">
              <CardTitle className="text-lg sm:text-xl font-bold text-white">Team Members</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 sm:pt-6 px-4 sm:px-6 pb-6">
              {teamLoading ? (
                <div className="text-center py-8">
                  <p className="text-indigo-200/70">Loading team members...</p>
                </div>
              ) : teamMembersRelation.length === 0 && teamMembers.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-indigo-400/50 mx-auto mb-4" />
                  <p className="text-indigo-200/70 mb-4">No team members yet</p>
                  {isOwner && (
                    <Button
                      onClick={() => setInviteModalOpen(true)}
                      className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      Invite Team Members
                    </Button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-indigo-500/20">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-indigo-200/70">Member</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-indigo-200/70">Role</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-indigo-200/70">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teamMembersRelation.map((member) => {
                        const isCurrentUser = member.user_id === user?.id;
                        const memberName = member.user?.name || member.user?.email || "Unknown";
                        const isMemberOwner = member.role === "owner";

                        return (
                          <tr
                            key={member.id}
                            className="border-b border-indigo-500/10 hover:bg-[#151520]/50 transition-colors"
                          >
                            <td className="py-4 px-4">
                              <div className="font-medium text-white">{memberName}</div>
                              {member.user?.email && (
                                <div className="text-xs text-indigo-200/60">{member.user.email}</div>
                              )}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2">
                                {isMemberOwner ? (
                                  <>
                                    <Crown className="h-4 w-4 text-yellow-400" />
                                    <span className="text-yellow-400 font-medium">Owner</span>
                                  </>
                                ) : (
                                  <span className="text-indigo-300">Member</span>
                                )}
                              </div>
                            </td>
                            <td className="py-4 px-4 text-right">
                              {isOwner && !isCurrentUser && !isMemberOwner && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveMember(member.id, memberName)}
                                  className="text-indigo-300 hover:text-red-400 hover:bg-red-500/10"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Capital Contributions Table (from team_capital) */}
          {teamMembers.length > 0 && (
            <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
              <CardHeader className="border-b border-indigo-500/20 px-4 sm:px-6 py-4">
                <CardTitle className="text-lg sm:text-xl font-bold text-white">Capital Contributions</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 sm:pt-6 px-4 sm:px-6 pb-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-indigo-500/20">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-indigo-200/70">Member</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-indigo-200/70">Capital (SOL)</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-indigo-200/70">Capital (USD)</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-indigo-200/70">Contribution</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teamMembers.map((member) => {
                        const contributionPercentage = totalSOL > 0 ? (member.capital / totalSOL) * 100 : 0;
                        return (
                          <tr
                            key={member.id}
                            className="border-b border-indigo-500/10 hover:bg-[#151520]/50 transition-colors"
                          >
                            <td className="py-4 px-4">
                              <div className="font-medium text-white">{member.name}</div>
                            </td>
                            <td className="py-4 px-4 text-right">
                              <div className="text-white font-medium">{member.capital.toFixed(2)} SOL</div>
                            </td>
                            <td className="py-4 px-4 text-right">
                              <div className="text-indigo-200/80">{formatCurrency(member.capital * solPriceUSD)}</div>
                            </td>
                            <td className="py-4 px-4 text-right">
                              <div className="text-indigo-300 font-medium">{formatPercentage(contributionPercentage)}</div>
                            </td>
                          </tr>
                        );
                      })}
                      {/* Total Row */}
                      <tr className="border-t-2 border-indigo-500/30 bg-[#151520]/30">
                        <td className="py-4 px-4 font-bold text-white">Total</td>
                        <td className="py-4 px-4 text-right font-bold text-white">{totalSOL.toFixed(2)} SOL</td>
                        <td className="py-4 px-4 text-right font-bold text-white">{formatCurrency(totalUSD)}</td>
                        <td className="py-4 px-4 text-right font-bold text-indigo-300">100%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </main>

        {/* Modals */}
        <EditTeamModal open={editModalOpen} onClose={() => setEditModalOpen(false)} />
        <InviteMemberModal open={inviteModalOpen} onClose={() => setInviteModalOpen(false)} />

        {/* Toast Provider */}
        <ToastProvider />
      </div>
    </div>
  );
}
