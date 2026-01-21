// Legacy helper functions
// Note: Main P&L calculations have been moved to transaction-pnl.ts

// Helper to calculate deployed capital from team members
export function calculateTeamCapital(teamMembers: { capital: number }[], solPriceUSD: number): number {
  const totalSOL = teamMembers.reduce((sum, member) => sum + member.capital, 0);
  return totalSOL * solPriceUSD;
}
