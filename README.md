# Team Memecoin Manager

A portfolio tracker for teams launching multiple memecoins on Solana. Track P&L per token launch and global P&L across all launches using on-chain transaction history.

## Current Status

**Phase:** V1 (Supabase + Background Jobs) - **Phase 11.1 In Progress 🔄**

The app has been migrated from **localStorage** to **Supabase**:
- ✅ Database persistence (Supabase PostgreSQL)
- ✅ Background jobs (Vercel Cron for P&L calculations)
- ✅ API Routes (CRUD for launches, wallets, team members)
- ✅ Manual P&L refresh button
- ✅ Automatic migration from localStorage to Supabase
- ✅ Dashboard enhancements (Global Metrics, Performance Analytics)
- ✅ Optimizations & Performance (caching, retry logic, optimistic updates)
- ✅ UI/UX improvements (skeletons, toasts, modern design)
- ✅ Wallets Breakdown (Phase 8 - Completed)
- 🔄 Authentication & Multi-Users (Phase 11.1 - In Progress)

## Features (Current - V1)

- 📊 **Transaction-Based P&L** - Accurate P&L calculated from on-chain swap history (buys, sells, current holdings)
- 💼 **Multi-Wallet Support** - Track dev wallet + unlimited bundle wallets with individual P&L per launch
- 🚀 **Launch Management** - Add and monitor multiple token launches (CRUD via Supabase)
- 👥 **Team Members** - Optional team setup with capital contributions (CRUD via Supabase)
- 🔄 **Manual P&L Refresh** - Button to trigger P&L calculation on demand
- 🌙 **Modern Dark UI** - Beautiful hybrid design inspired by Uniswap/Jupiter
- 💰 **Real-Time Prices** - Dynamic SOL price and token prices from DexScreener API (5min cache)
- 🗄️ **Supabase Database** - All data persisted in PostgreSQL
- 🔄 **Auto-Migration** - Automatic migration from localStorage to Supabase on first load
- ⚡ **Optimized Performance** - Server-side caching, retry logic, optimistic updates
- 📈 **Advanced Analytics** - Global metrics, win rate, performance analytics with charts
- 🎨 **Enhanced UX** - Loading skeletons, toast notifications, mobile-friendly design

## Features (V1 - Completed ✅)

### Phase 5.9: Urgent Fixes ✅
- ✅ **Dynamic SOL Price** - Real-time SOL price from DexScreener (WSOL) with 5min cache
- ✅ **Wallets Used Column** - Expandable row showing wallets with individual P&L per launch
- ✅ **Delete Launch** - Option to delete launches with choice to keep or remove stats (soft/hard delete)

### Phase 6: Dashboard Enhancements ✅
- ✅ **6.1 - Dashboard Global Metrics**
  - Team Capital & Win Rate at the top
  - Capital & Performance: Total Deployed, Total P&L, Best Launch
  - Activity & Success: Launches (active/total/closed), Realized Gains, Unrealized Gains
- ✅ **6.2 - Table Launches Improvements**
  - Launch Date column
  - Realized P&L vs Unrealized P&L separated (2 columns)
  - Wallets Used expandable row with individual wallet P&L
- ✅ **6.3 - Performance Analytics**
  - Wins/Losses count with average profit/loss
  - Bar chart for Win/Loss distribution

### Phase 7: Optimizations & Performance ✅
- ✅ Server-side caching for P&L snapshots (skip recalculation if < 5min old)
- ✅ Reduced Helius API requests (100 transactions max, batch requests)
- ✅ Improved error handling and retry logic (exponential backoff)
- ✅ UI/UX improvements (loading skeletons, toast notifications, optimistic updates)
- ✅ Modern hybrid design (Uniswap/Jupiter inspired) applied to landing page and dashboard

## Features (V1 - Coming Soon)

### Phase 8: Wallets Breakdown (Next)
- Performance per wallet across all launches
- Wallet management (change/replace/delete with stat retention)

### Phase 9: Design & UI Improvements
- Custom logos and branding
- Advanced animations and micro-interactions
- Illustrations and graphics
- Final design polish

### Phase 10: Bonus Features
- Export CSV/PDF reports
- Advanced filtering and search
- Launch notes and tags

### Phase 11: Authentication & Multi-Users (In Progress)
- 🔄 **11.1** - Configuration Supabase Auth (Email/Password) - In Progress
- ⏭️ **11.2** - Schéma base de données multi-tenant
- ⏭️ **11.3** - Client Supabase et hooks d'authentification
- ⏭️ **11.4** - Pages d'authentification (Login, Register, Profile)
- ⏭️ **11.5** - Gestion des équipes (invitations)
- ⏭️ **11.6** - Adaptation du store et des composants
- ⏭️ **11.7** - Protection des routes et redirections
- ⏭️ **11.8** - UI/UX Auth
- ⏭️ **11.9** - Tests et nettoyage

## Tech Stack

### Current (MVP)
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **Zustand** - State management with localStorage persistence
- **React Query** - API caching and auto-refresh (5min interval)
- **shadcn/ui** - UI components
- **Moralis API** - Token swap history for Solana wallets (`/account/mainnet/${walletAddress}/swaps`)
  - Wallet-specific endpoint for efficient swap retrieval
  - Pagination up to 100 pages if sells found but no buys
  - Extensive logging for debugging
  - ⚠️ **Known Issue**: May not return all buy transactions for certain wallet/token pairs
- **Helius API** - Token balances and metadata (Free tier: 50 req/min)
  - Current token holdings via `getTokenAccountsByOwner`
  - Fallback to `/v0/addresses/${address}/balances` endpoint
  - RPC method `getTransaction` available for direct transaction fetching
- **DexScreener API** - Token prices and metadata
  - Dynamic SOL price (WSOL) with 5min cache
  - Token price cache (5min) to reduce API calls

### V1 (Current)
- **Supabase** - PostgreSQL database (Free tier: 500 MB) ✅
- **Vercel Cron** - Background jobs for P&L calculations (Free tier: 1 cron job) ✅
- **Supabase Client** - Database queries and real-time subscriptions ✅
- **API Routes** - RESTful endpoints for CRUD operations ✅
  - `/api/launches` - Launch CRUD
  - `/api/wallets` - Wallet CRUD (single + bulk)
  - `/api/team-members` - Team member CRUD
  - `/api/stats` - Aggregated statistics
  - `/api/pnl/refresh` - Manual P&L calculation trigger
  - `/api/cron/calculate-pnl` - Background cron job

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create `.env.local` and add your API keys:

```bash
# Required (Current)
NEXT_PUBLIC_MORALIS_API_KEY=your_moralis_api_key_here
NEXT_PUBLIC_HELIUS_API_KEY=your_helius_api_key_here
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Get API Keys:**
- Moralis: [moralis.io](https://moralis.io/) (Free tier available)
- Helius: [helius.dev](https://www.helius.dev/) (Free tier available)
- Supabase: [supabase.com](https://supabase.com/) (Free tier available)

> **Note:** App is now fully migrated to Supabase. Data automatically migrates from localStorage on first load.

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
│   ├── store.ts              # Zustand store (UI state only, data from Supabase)
│   ├── moralis/              # Moralis API client
│   │   ├── transactions.ts   # Token swap history (wallet-specific endpoint)
│   │   └── types.ts          # Moralis API types
│   ├── helius/               # Helius API client
│   │   ├── api.ts            # Wallet balances, token metadata, RPC methods
│   │   └── types.ts          # Helius API types
│   ├── birdeye/              # Birdeye API client (structure ready)
│   │   ├── api.ts            # Birdeye API client (basic structure)
│   │   └── types.ts          # Birdeye API types
│   ├── pricing/              # Price APIs
│   │   └── dexscreener.ts   # DexScreener price client (tokens + SOL)
│   ├── calculations/         # P&L calculation logic
│   │   └── transaction-pnl.ts # Transaction-based P&L
│   ├── supabase/             # Supabase client ✅
│   │   ├── client.ts         # Browser client
│   │   ├── server.ts         # Server client
│   │   ├── types.ts          # TypeScript types
│   │   ├── queries.ts        # Helper query functions
│   │   ├── pnl-calculator.ts # Server-side P&L calculator
│   │   └── stats-updater.ts  # Team stats aggregator
│   └── migration/            # Data migration utilities
│       └── localStorage-to-supabase.ts # Auto-migration script
├── app/api/                  # API routes ✅
│   ├── launches/             # Launch CRUD
│   ├── wallets/              # Wallet CRUD (single + bulk)
│   ├── team-members/         # Team member CRUD
│   ├── pnl/                  # P&L calculations
│   │   └── refresh/          # Manual refresh endpoint
│   ├── stats/                # Aggregated stats
│   └── cron/                 # Background jobs
│       └── calculate-pnl/    # Vercel Cron job
├── supabase/
│   └── migrations/           # SQL migrations
│       ├── 001_initial_schema.sql
│       └── 002_indexes.sql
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
  - Contract address
  - Launch date
  - Realized P&L and Unrealized P&L (separate columns)
  - Total P&L (SOL + percentage + ROI multiple)
  - Wallets Used (expandable row with individual wallet P&L)
  - Status (active/closed)
  - Delete button (with option to keep/remove stats)

- **Manual P&L Refresh** - Click "Refresh P&L" button to trigger calculation (avoids waiting for cron)
- **Background Cron** - Automatic P&L calculation every 5 minutes (Vercel Cron)

## How P&L is Calculated

The app uses **on-chain transaction history** to calculate accurate P&L:

1. **Fetch all swaps** for each wallet + token pair via Moralis API (`/account/mainnet/${walletAddress}/swaps`)
2. **Parse swap transactions** (identify buys and sells based on tokens exchanged)
3. **Calculate totals:**
   - Total SOL spent on buys
   - Total SOL received from sells
   - Current token holdings value (tokens × price) via Helius API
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

⚠️ **Known Issue**: Moralis API may not return all buy transactions for certain wallet/token pairs, even when transactions exist on-chain. This can lead to incorrect `realizedPnL` calculations. Migration to an alternative provider (Birdeye, Helius RPC direct, or Jupiter) is being considered.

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
         │ Fetch swaps
         ▼
┌─────────────────┐
│  Moralis API    │
│  Wallet swaps   │
└────────┬────────┘
         │ Fetch balances
         ▼
┌─────────────────┐
│  Helius API     │
│  50 req/min     │
└─────────────────┘
```

### Background Jobs

**Vercel Cron Job** (`/api/cron/calculate-pnl`):
- Runs every 5 minutes
- Fetches swaps from Moralis API (wallet-specific endpoint)
- Fetches token balances from Helius API
- Calculates P&L for active launches (with DB cache)
- Stores results in Supabase
- Updates aggregated stats

**Benefits:**
- No rate limit issues (background processing)
- Fast dashboard (reads from DB)
- Historical data preserved
- Scalable architecture

## API Rate Limits

### Moralis API
- **Free Tier:** Limited requests (check Moralis dashboard)
- **Endpoint:** `/account/mainnet/${walletAddress}/swaps` (wallet-specific)
- **Pagination:** Up to 100 pages searched if sells found but no buys
- **Known Issue:** May not return all buy transactions for certain wallet/token pairs
- **Upgrade:** Pro plan available (check Moralis pricing)

### Helius API
- **Free Tier:** 50 requests/minute
- **Used for:** Token balances and metadata
- **RPC Method:** `getTransaction` available for direct transaction fetching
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

**Required:**
- `NEXT_PUBLIC_MORALIS_API_KEY` - Moralis API key for token swap history
- `NEXT_PUBLIC_HELIUS_API_KEY` - Helius API key for token balances and metadata
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key (public)
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (server-only)

**Optional:**
- `CRON_SECRET` - Secret to secure cron job endpoint (recommended for production)
- `NEXT_PUBLIC_BIRDEYE_API_KEY` - Birdeye API key (if migrating to Birdeye)

### Clearing Data

**Current (localStorage):**
1. Open browser DevTools (F12)
2. Go to Application → Local Storage
3. Delete `team-memecoin-manager-storage`

**V1 (Supabase):**
- Data managed through Supabase dashboard or API routes
- Soft delete for wallets/launches (preserves history via `deleted_at` column)
- Hard delete option available (removes data completely)
- Delete launch: Choose to keep or remove stats (Phase 5.9)

## Limitations & Known Issues

### Current (V1)
- ⚠️ **Moralis API - Missing Buy Transactions:** Moralis may not return all buy transactions for certain wallet/token pairs, even when transactions exist on-chain and are recent (e.g., 21 hours ago). This can lead to incorrect `realizedPnL` calculations (`totalSOLSpent = 0`). Migration to an alternative provider (Birdeye, Helius RPC direct, or Jupiter) is being considered.
- **Helius Rate Limits:** With many wallets or very active wallets, you may hit rate limits (50 req/min free tier). Optimizations applied: batch requests, caching.
- **Token Metadata:** DexScreener metadata may not be available for very new tokens
- **Wallets Breakdown:** ✅ Implemented (Phase 8 - Completed)
- **Multi-User:** Partially implemented (Phase 11 - In Progress, blocked on route protection)
- **Authentication:** Partially implemented (Phase 11 - In Progress, blocked on route protection)
- **Team Sharing:** Partially implemented (Phase 11 - In Progress)

## Roadmap

### Phase 1-5: Foundation ✅ COMPLETED
- [x] Phase 1: Supabase database setup (migrations + client)
- [x] Phase 2: API Routes - Launches (CRUD)
- [x] Phase 3: API Routes - Wallets (CRUD + bulk)
- [x] Phase 4: Background Job + Stats API
- [x] Phase 5: Migration Data + Frontend Update
  - [x] Store Zustand migrated to Supabase
  - [x] Components updated to use API routes
  - [x] Automatic localStorage → Supabase migration
  - [x] Manual P&L refresh button

### Phase 5.9: Urgent Fixes ✅ COMPLETED
- [x] Dynamic SOL price (DexScreener WSOL) - 5min cache
- [x] Wallets Used column with expandable row with individual P&L per wallet
- [x] Delete launch with option to keep/remove stats (soft/hard delete)

### Phase 6: Dashboard Enhancements ✅ COMPLETED
- [x] Phase 6.1: Dashboard Global Metrics
  - [x] Team Capital & Win Rate
  - [x] Top Cards (Total Deployed, Total P&L, Best Launch)
  - [x] Activity & Success metrics (Launches, Realized/Unrealized Gains)
- [x] Phase 6.2: Table Launches Improvements
  - [x] Launch Date column
  - [x] Realized P&L vs Unrealized P&L (separate columns)
  - [x] Wallets Used expandable with individual wallet P&L
- [x] Phase 6.3: Performance Analytics
  - [x] Wins/Losses count
  - [x] Average profit/loss per win/loss
  - [x] Bar chart for Win/Loss distribution

### Phase 7: Optimizations & Performance ✅ COMPLETED
- [x] Server-side caching for P&L snapshots (skip if < 5min old)
- [x] Reduced Helius API requests (100 transactions max, batch requests)
- [x] Improved error handling (retry with exponential backoff)
- [x] UI/UX improvements (loading skeletons, toast notifications, optimistic updates)
- [x] Modern hybrid design (Uniswap/Jupiter inspired)

### Phase 8: Wallets Breakdown 🚧 NEXT
- [ ] Performance per wallet across all launches
- [ ] Wallet management (change/replace/delete with stat retention)

### Phase 9: Design & UI Improvements 📋 PLANNED
- [ ] Custom logos and branding
- [ ] Advanced animations and micro-interactions
- [ ] Illustrations and graphics
- [ ] Final design polish

### Phase 10: Bonus Features 🔮 FUTURE
- [ ] Export CSV/PDF reports
- [ ] Advanced filtering and search
- [ ] Launch notes and tags

### Phase 11: Authentication & Multi-Users 🔮 FUTURE
- [ ] User authentication (Gmail/Email via Supabase Auth)
- [ ] Team login & shared dashboard
- [ ] Multi-user support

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
