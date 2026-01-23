// TypeScript types matching Supabase schema
// These match the SQL schema defined in migrations

export interface Database {
  public: {
    Tables: {
      team_members: {
        Row: {
          id: string;
          name: string;
          capital: number;
          created_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          capital: number;
          created_at?: string;
          deleted_at?: null;
        };
        Update: {
          id?: string;
          name?: string;
          capital?: number;
          deleted_at?: string | null;
        };
      };
      wallets: {
        Row: {
          id: string;
          address: string;
          label: string;
          type: string;
          created_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          address: string;
          label: string;
          type?: string;
          created_at?: string;
          deleted_at?: null;
        };
        Update: {
          id?: string;
          address?: string;
          label?: string;
          type?: string;
          deleted_at?: string | null;
        };
      };
      launches: {
        Row: {
          id: string;
          token_contract: string;
          token_ticker: string | null;
          token_name: string | null;
          token_logo: string | null;
          launched_at: string;
          status: "active" | "closed";
          created_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          token_contract: string;
          token_ticker?: string | null;
          token_name?: string | null;
          token_logo?: string | null;
          launched_at?: string;
          status?: "active" | "closed";
          created_at?: string;
          deleted_at?: null;
        };
        Update: {
          id?: string;
          token_contract?: string;
          token_ticker?: string | null;
          token_name?: string | null;
          token_logo?: string | null;
          status?: "active" | "closed";
          deleted_at?: string | null;
        };
      };
      launch_wallets: {
        Row: {
          launch_id: string;
          wallet_id: string;
          created_at: string;
        };
        Insert: {
          launch_id: string;
          wallet_id: string;
          created_at?: string;
        };
        Update: {
          launch_id?: string;
          wallet_id?: string;
        };
      };
      pnl_snapshots: {
        Row: {
          id: string;
          launch_id: string;
          wallet_id: string;
          total_sol_spent: number;
          total_sol_received: number;
          buy_transaction_count: number;
          sell_transaction_count: number;
          current_token_amount: number;
          current_token_value_sol: number;
          realized_pnl: number;
          unrealized_pnl: number;
          total_pnl: number;
          total_pnl_percentage: number;
          roi_multiple: number;
          calculated_at: string;
        };
        Insert: {
          id?: string;
          launch_id: string;
          wallet_id: string;
          total_sol_spent?: number;
          total_sol_received?: number;
          buy_transaction_count?: number;
          sell_transaction_count?: number;
          current_token_amount?: number;
          current_token_value_sol?: number;
          realized_pnl?: number;
          unrealized_pnl?: number;
          total_pnl?: number;
          total_pnl_percentage?: number;
          roi_multiple?: number;
          calculated_at?: string;
        };
        Update: {
          total_sol_spent?: number;
          total_sol_received?: number;
          buy_transaction_count?: number;
          sell_transaction_count?: number;
          current_token_amount?: number;
          current_token_value_sol?: number;
          realized_pnl?: number;
          unrealized_pnl?: number;
          total_pnl?: number;
          total_pnl_percentage?: number;
          roi_multiple?: number;
        };
      };
      team_stats: {
        Row: {
          id: string;
          total_deployed: number;
          total_realized_pnl: number;
          total_unrealized_pnl: number;
          total_pnl: number;
          wins_count: number;
          losses_count: number;
          active_launches_count: number;
          total_launches_count: number;
          closed_launches_count: number;
          win_rate: number;
          best_launch_id: string | null;
          updated_at: string;
        };
        Update: {
          total_deployed?: number;
          total_realized_pnl?: number;
          total_unrealized_pnl?: number;
          total_pnl?: number;
          wins_count?: number;
          losses_count?: number;
          active_launches_count?: number;
          total_launches_count?: number;
          closed_launches_count?: number;
          win_rate?: number;
          best_launch_id?: string | null;
          updated_at?: string;
        };
      };
    };
  };
}
