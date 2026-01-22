# Team Memecoin Manager

A portfolio tracker for teams launching multiple memecoins on Solana. Track P&L per token launch and global P&L across all launches using on-chain transaction history.

## Current Status

**Phase:** MVP (localStorage) → **Migrating to V1 (Supabase + Background Jobs)**

The app currently runs with **localStorage** for data persistence. We're migrating to **Supabase** for production-ready features:
- Database persistence
- Background jobs for P&L calculations
- Multi-user support (coming soon)
- Advanced analytics

## Features (Current)

- 📊 **Transaction-Based P&L** - Accurate P&L calculated from on-chain swap history (buys, sells, current holdings)
- 💼 **Multi-Wallet Support** - Track dev wallet + unlimited bundle wallets
- 🚀 **Launch Management** - Add and monitor multiple token launches
- 👥 **Team Members** - Optional team setup with capital contributions
- 🔄 **Auto-Refresh** - Real-time P&L updates every 5 minutes
- 🌙 **Dark Mode** - Beautiful dark UI by default
- 💰 **Real-Time Prices** - Token prices from DexScreener API

## Features (V1 - Coming Soon)

### Dashboard Enhancements
- **Team Capital & Win Rate** - Global metrics at the top
- **Top Cards** - Total Deployed, Total P&L, Best Launch
- **Activity & Success** - Launches (active/total/closed), Realized Gains, Unrealized Gains
- **Team Performance** - Aggregated stats from all launches

### Launch Details
- **Launch Date** column in table
- **Realized P&L** vs **Unrealized P&L** separated
- **Wallets Used** - Expandable view showing which wallets participated
- Individual wallet P&L per launch

### Analytics
- **Wins/Losses** - Count of profitable vs losing launches
- **Average Profit/Loss** - Per winning/losing launch
- **Wallets Breakdown** - Performance per wallet across all launches

## Tech Stack

### Current (MVP)
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **Zustand** - State management with localStorage persistence
- **React Query** - API caching and auto-refresh (5min interval)
- **shadcn/ui** - UI components
- **Helius API** - On-chain transaction data for Solana (Free tier: 50 req/min)
- **DexScreener API** - Token prices and metadata

### V1 (In Progress)
- **Supabase** - PostgreSQL database (Free tier: 500 MB)
- **Vercel Cron** - Background jobs for P&L calculations (Free tier: 1 cron job)
- **Supabase Client** - Database queries and real-time subscriptions
- **API Routes** - RESTful endpoints for CRUD operations

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create `.env.local` and add your API keys:

```bash
# Required (Current)
NEXT_PUBLIC_HELIUS_API_KEY=your_helius_api_key_here

# V1 - Supabase (coming soon)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Get API Keys:**
- Helius: [helius.dev](https://www.helius.dev/) (Free tier available)
- Supabase: [supabase.com](https://supabase.com/) (Free tier available)

> **Note:** Currently works with localStorage only. Supabase setup coming soon.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
team-memecoin-manager/
├── app/
│   ├── page.tsx              # Landing page
│   ├── setup/                # Multi-step setup (team + wallets)
│   ├── dashboard/            # Main dashboard
│   ├── layout.tsx            # Root layout
│   ├── providers.tsx         # React Query provider
│   └── globals.css           # Global styles
├── components/
│   ├── ui/                   # Reusable UI components (shadcn/ui)
│   ├── dashboard/            # Dashboard-specific components
│   └── setup/                # Setup step components
├── lib/
│   ├── store.ts              # Zustand store (localStorage) → Migrating to Supabase
│   ├── helius/               # Helius API client
│   │   ├── api.ts            # Wallet balances, token metadata
│   │   ├── transactions.ts   # Transaction parsing (swaps)
│   │   └── types.ts          # Helius API types
│   ├── pricing/              # Price APIs
│   │   └── dexscreener.ts   # DexScreener price client
│   ├── calculations/         # P&L calculation logic
│   │   └── transaction-pnl.ts # Transaction-based P&L
│   └── supabase/             # V1 - Supabase client (coming soon)
│       ├── client.ts         # Browser client
│       └── server.ts         # Server client
├── api/                      # V1 - API routes (coming soon)
│   ├── launches/             # Launch CRUD
│   ├── wallets/              # Wallet CRUD
│   ├── pnl/                  # P&L calculations
│   ├── stats/                # Aggregated stats
│   └── cron/                 # Background jobs
│       └── calculate-pnl/    # Vercel Cron job
├── hooks/
│   └── useLaunchPnL.ts       # React Query hooks for P&L
└── types/
    └── index.ts              # TypeScript types
```

## Usage

### Initial Setup

1. Visit the landing page
2. Click "Get Started"
3. **Team Setup (Optional)** - Add team members with capital contributions
4. **Wallet Setup** - Add dev wallet (mandatory) + bundle wallets
5. Complete setup to access the dashboard

### Adding a Launch

1. Go to dashboard
2. Click "Add Launch"
3. Enter token contract address (CA)
4. Token metadata (ticker, name, logo) is fetched automatically from DexScreener
5. Select which wallets to track for this launch (default: all wallets)
6. Launch date is automatically set to NOW
7. Submit to add the launch

### Dashboard Features (Current)

- **Overview Cards**
  - **Team Capital** - Total SOL from team members (if team setup)
  - **Total P&L** - Global P&L across all launches (SOL + USD + ROI)
  - **Launches** - Active | Total | Closed counts

- **Launches Table**
  - Token name, ticker, logo
  - Capital deployed (sum of initial balances)
  - Current value (SOL)
  - P&L (SOL + percentage + ROI multiple)
  - Status (active/closed)

- **Auto-Refresh** - P&L updates every 5 minutes (reduced from 60s to respect Helius rate limits)

## How P&L is Calculated

The app uses **on-chain transaction history** to calculate accurate P&L:

1. **Fetch all transactions** for each wallet + token pair via Helius API
2. **Parse swap transactions** (identify buys and sells)
3. **Calculate totals:**
   - Total SOL spent on buys
   - Total SOL received from sells
   - Current token holdings value (tokens × price)
4. **P&L Formula:**
   ```
   Realized P&L = Total SOL received from sells - Total SOL spent on buys
   Unrealized P&L = Current token holdings value in SOL
   Total P&L = Realized P&L + Unrealized P&L
   ```

This approach:
- ✅ Works for ANY launch (past or present)
- ✅ No need for snapshot at exact launch time
- ✅ Accurate historical data
- ✅ Handles partial sells correctly
- ✅ Works even if token is rugged (0 value)

## Architecture (V1)

### Data Flow

```
┌─────────────────┐
│   Frontend      │
│   (Next.js)     │
└────────┬────────┘
         │
         │ Read (API Routes)
         ▼
┌─────────────────┐
│   Supabase DB   │
│   PostgreSQL    │
└────────┬────────┘
         │
         │ Write (Background Job)
         ▼
┌─────────────────┐
│  Vercel Cron    │
│  Every 5 min    │
└────────┬────────┘
         │
         │ Fetch transactions
         ▼
┌─────────────────┐
│  Helius API     │
│  50 req/min     │
└─────────────────┘
```

### Background Jobs

**Vercel Cron Job** (`/api/cron/calculate-pnl`):
- Runs every 5 minutes
- Fetches transactions from Helius (with DB cache)
- Calculates P&L for active launches
- Stores results in Supabase
- Updates aggregated stats

**Benefits:**
- No rate limit issues (background processing)
- Fast dashboard (reads from DB)
- Historical data preserved
- Scalable architecture

## API Rate Limits

### Helius API
- **Free Tier:** 50 requests/minute
- **Transaction Limit:** 500 transactions max per wallet (to avoid rate limits)
- **Upgrade:** Developer plan ($49/mo) for higher limits

### DexScreener API
- **Free Tier:** No authentication required
- **Rate Limit:** Generous, no issues expected

### Supabase
- **Free Tier:** 500 MB database, 2 GB bandwidth/month
- **Upgrade:** Pro plan ($25/mo) for more resources

### Vercel
- **Free Tier:** 1 cron job, 100 GB bandwidth/month
- **Upgrade:** Pro plan ($20/mo) for more features

## Development

### Environment Variables

**Required (Current):**
- `NEXT_PUBLIC_HELIUS_API_KEY` - Helius API key for on-chain data

**Required (V1):**
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key (public)
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (server-only)

### Clearing Data

**Current (localStorage):**
1. Open browser DevTools (F12)
2. Go to Application → Local Storage
3. Delete `team-memecoin-manager-storage`

**V1 (Supabase):**
- Data managed through Supabase dashboard
- Soft delete for wallets/launches (preserves history)
- Hard delete option available

## Limitations & Known Issues

### Current (MVP)
- **Data Storage:** localStorage only (browser-specific, no sync)
- **Helius Rate Limits:** With many wallets or very active wallets, you may hit rate limits
- **SOL Price:** Fetched dynamically from DexScreener (WSOL). Falls back to $178 USD if API fails
- **Token Metadata:** DexScreener metadata may not be available for very new tokens

### V1 (Coming Soon)
- **Multi-User:** Not yet implemented (single user only)
- **Authentication:** Not yet implemented
- **Team Sharing:** Not yet implemented

## Roadmap

### Completed ✅
- [x] Transaction-based P&L calculation
- [x] Helius API integration
- [x] DexScreener price integration
- [x] Team members setup
- [x] Multi-wallet support
- [x] Dynamic SOL price fetching (DexScreener)
- [x] LocalStorage MVP

### V1 (In Progress) 🚧
- [ ] Supabase database setup
- [ ] Background jobs (Vercel Cron)
- [ ] Dashboard V1 (Team Capital, Win Rate, Top Cards)
- [ ] Realized/Unrealized P&L separation
- [ ] Wallets breakdown per launch
- [ ] Performance analytics (Wins/Losses)
- [ ] Migration localStorage → Supabase

### Future 🔮
- [ ] User authentication (Gmail/Email)
- [ ] Team login & sharing
- [ ] Export data to CSV
- [ ] Historical P&L charts
- [ ] Launch notes and tags
- [ ] Wallet management (soft delete, replace dev wallet)
- [ ] Advanced filtering and sorting

## Cost Breakdown (Free Tier)

| Service | Plan | Cost | Limits |
|---------|------|------|--------|
| **Vercel** | Hobby | $0/mo | 1 cron job, 100 GB bandwidth |
| **Supabase** | Free | $0/mo | 500 MB DB, 2 GB bandwidth |
| **Helius** | Free | $0/mo | 50 req/min |
| **DexScreener** | Free | $0/mo | No limits |
| **Total** | | **$0/mo** | |

**When to upgrade:**
- Supabase Pro ($25/mo): DB > 500 MB or need backups
- Helius Developer ($49/mo): Need > 50 req/min
- Vercel Pro ($20/mo): Need multiple cron jobs

## License

MIT
