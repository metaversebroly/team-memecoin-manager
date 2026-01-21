import type { Launch, LaunchPnL, GlobalPnL } from "@/types";

export function calculateLaunchPnL(
  launch: Launch,
  walletBalances: Map<string, number>
): LaunchPnL {
  const currentValue = launch.walletIds.reduce((sum, walletId) => {
    return sum + (walletBalances.get(walletId) || 0);
  }, 0);

  const pnl = currentValue - launch.initialCapital;
  const pnlPercentage =
    launch.initialCapital > 0 ? (pnl / launch.initialCapital) * 100 : 0;

  return {
    launchId: launch.id,
    currentValue,
    pnl,
    pnlPercentage,
  };
}

export function calculateGlobalPnL(
  launches: Launch[],
  walletBalances: Map<string, number>
): GlobalPnL {
  const stats = launches.reduce(
    (acc, launch) => {
      if (launch.status === "active") {
        const { currentValue, pnl } = calculateLaunchPnL(launch, walletBalances);
        return {
          totalCapital: acc.totalCapital + launch.initialCapital,
          totalValue: acc.totalValue + currentValue,
          totalPnL: acc.totalPnL + pnl,
          numberOfLaunches: acc.numberOfLaunches + 1,
        };
      }
      return acc;
    },
    { totalCapital: 0, totalValue: 0, totalPnL: 0, numberOfLaunches: 0 }
  );

  const totalPnLPercentage =
    stats.totalCapital > 0 ? (stats.totalPnL / stats.totalCapital) * 100 : 0;

  return {
    ...stats,
    totalPnLPercentage,
  };
}
