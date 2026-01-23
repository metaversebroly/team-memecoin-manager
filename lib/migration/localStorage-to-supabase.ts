// Migration script: localStorage → Supabase
// Called automatically on first app load

const MIGRATION_FLAG = "migration_to_supabase_done";

interface LocalStorageData {
  teamMembers?: any[];
  wallets?: any[];
  launches?: any[];
}

/**
 * Check if migration has already been done
 */
export function isMigrationDone(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(MIGRATION_FLAG) === "true";
}

/**
 * Mark migration as done
 */
function markMigrationDone(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(MIGRATION_FLAG, "true");
}

/**
 * Read data from localStorage
 */
function readLocalStorageData(): LocalStorageData {
  if (typeof window === "undefined") return {};

  try {
    const stored = localStorage.getItem("memecoin-manager-storage");
    if (!stored) return {};

    const parsed = JSON.parse(stored);
    const state = parsed.state || parsed;

    return {
      teamMembers: state.teamMembers || [],
      wallets: state.wallets || [],
      launches: state.launches || [],
    };
  } catch (error) {
    console.error("Error reading localStorage:", error);
    return {};
  }
}

/**
 * Migrate team members to Supabase
 */
async function migrateTeamMembers(teamMembers: any[]): Promise<void> {
  if (teamMembers.length === 0) return;

  console.log(`📦 Migrating ${teamMembers.length} team members...`);

  for (const member of teamMembers) {
    try {
      const response = await fetch("/api/team-members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: member.name,
          capital: member.capital,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        // If member already exists, skip (don't throw error)
        if (response.status !== 409) {
          console.warn(`Failed to migrate team member ${member.name}:`, error);
        }
      }
    } catch (error) {
      console.error(`Error migrating team member ${member.name}:`, error);
    }
  }
}

/**
 * Migrate wallets to Supabase
 */
async function migrateWallets(wallets: any[]): Promise<void> {
  if (wallets.length === 0) return;

  console.log(`📦 Migrating ${wallets.length} wallets...`);

  // Use bulk endpoint for efficiency
  try {
    const response = await fetch("/api/wallets/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        wallets: wallets.map((w) => ({
          address: w.address,
          label: w.label,
          type: w.type || "bundle",
        })),
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.warn("Failed to migrate wallets:", error);
      // Fallback: migrate one by one
      for (const wallet of wallets) {
        try {
          await fetch("/api/wallets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              address: wallet.address,
              label: wallet.label,
              type: wallet.type || "bundle",
            }),
          });
        } catch (error) {
          console.error(`Error migrating wallet ${wallet.address}:`, error);
        }
      }
    }
  } catch (error) {
    console.error("Error migrating wallets:", error);
  }
}

/**
 * Migrate launches to Supabase
 */
async function migrateLaunches(launches: any[]): Promise<void> {
  if (launches.length === 0) return;

  console.log(`📦 Migrating ${launches.length} launches...`);

  for (const launch of launches) {
    try {
      // Convert dates
      const launchedAt =
        launch.launchedAt instanceof Date
          ? launch.launchedAt.toISOString()
          : typeof launch.launchedAt === "string"
          ? launch.launchedAt
          : new Date().toISOString();

      const response = await fetch("/api/launches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tokenContract: launch.tokenContract,
          tokenTicker: launch.tokenTicker,
          tokenName: launch.tokenName,
          tokenLogo: launch.tokenLogo,
          walletIds: launch.walletIds || [],
          launchedAt: launchedAt,
          status: launch.status || "active",
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.warn(`Failed to migrate launch ${launch.tokenContract}:`, error);
      }
    } catch (error) {
      console.error(`Error migrating launch ${launch.tokenContract}:`, error);
    }
  }
}

/**
 * Main migration function
 * Migrates all localStorage data to Supabase
 */
export async function migrateLocalStorageToSupabase(): Promise<{
  success: boolean;
  migrated: {
    teamMembers: number;
    wallets: number;
    launches: number;
  };
  errors: string[];
}> {
  if (isMigrationDone()) {
    console.log("✅ Migration already done, skipping...");
    return {
      success: true,
      migrated: { teamMembers: 0, wallets: 0, launches: 0 },
      errors: [],
    };
  }

  console.log("🚀 Starting migration from localStorage to Supabase...");

  const data = readLocalStorageData();
  const errors: string[] = [];

  try {
    // Migrate in order: team members → wallets → launches
    await migrateTeamMembers(data.teamMembers || []);
    await migrateWallets(data.wallets || []);
    await migrateLaunches(data.launches || []);

    // Mark migration as done
    markMigrationDone();

    console.log("✅ Migration completed successfully!");

    return {
      success: true,
      migrated: {
        teamMembers: (data.teamMembers || []).length,
        wallets: (data.wallets || []).length,
        launches: (data.launches || []).length,
      },
      errors,
    };
  } catch (error: any) {
    console.error("❌ Migration failed:", error);
    errors.push(error.message || "Unknown error");
    return {
      success: false,
      migrated: {
        teamMembers: (data.teamMembers || []).length,
        wallets: (data.wallets || []).length,
        launches: (data.launches || []).length,
      },
      errors,
    };
  }
}
