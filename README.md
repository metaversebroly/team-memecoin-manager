# Team Memecoin Manager

A portfolio tracker for teams launching multiple memecoins on Solana. Track P&L per token launch and global P&L across all launches using on-chain transaction history.

## Current Status

**Phase:** V1 (Supabase + Background Jobs) - **Phase 5 Completed ✅**

The app has been migrated from **localStorage** to **Supabase**:
- ✅ Database persistence (Supabase PostgreSQL)
- ✅ Background jobs (Vercel Cron for P&L calculations)
- ✅ API Routes (CRUD for launches, wallets, team members)
- ✅ Manual P&L refresh button
- ✅ Automatic migration from localStorage to Supabase
- 🚧 Dashboard enhancements (in progress)
- 🔮 Multi-user support (planned)

## Features (Current - V1)

- 📊 **Transaction-Based P&L** - Accurate P&L calculated from on-chain swap history (buys, sells, current holdings)
- 💼 **Multi-Wallet Support** - Track dev wallet + unlimited bundle wallets
- 🚀 **Launch Management** - Add and monitor multiple token launches (CRUD via Supabase)
- 👥 **Team Members** - Optional team setup with capital contributions (CRUD via Supabase)
- 🔄 **Manual P&L Refresh** - Button to trigger P&L calculation on demand
- 🌙 **Dark Mode** - Beautiful dark UI by default
- 💰 **Real-Time Prices** - Token prices from DexScreener API
- 🗄️ **Supabase Database** - All data persisted in PostgreSQL
- 🔄 **Auto-Migration** - Automatic migration from localStorage to Supabase on first load

## Features (V1 - Coming Soon)

### Phase 5.9: Urgent Fixes (Next)
- **Dynamic SOL Price** - Fetch real-time SOL price from DexScreener (currently hardcoded $128)
- **Wallets Used Column** - Expandable row showing which wallets participated in each launch
- **Delete Launch** - Option to delete launches with choice to keep or remove stats

### Phase 6: Dashboard Enhancements
- **6.1 - Dashboard Global Metrics**
  - Team Capital & Win Rate at the top
  - Top Cards: Total Deployed, Total P&L, Best Launch
  - Activity & Success: Launches (active/total/closed), Realized Gains, Unrealized Gains
  - Team Performance: Aggregated stats from all launches
- **6.2 - Table Launches Improvements**
  - Launch Date column (already added)
  - Realized P&L vs Unrealized P&L separated (2 columns)
  - Wallets Used expandable row (Phase 5.9)
  - Individual wallet P&L per launch (after optimizations)
- **6.3 - Performance Analytics**
  - Wins/Losses count with average profit/loss
  - Simple charts/graphs

### Phase 7: Wallets Breakdown
- Performance per wallet across all launches
- Wallet management (change/replace/delete with stat retention)

### Phase 8: Optimizations & Performance
- Server-side caching for P&L snapshots
- Reduced Helius API requests (batch requests, pagination)
- Improved error handling and retry logic
- UI/UX improvements (loading skeletons, toast notifications)

### Phase 9: Bonus Features
- Export CSV/PDF reports
- Advanced filtering and search
- Launch notes and tags

### Phase 10: Authentication & Multi-Users
- User authentication (Gmail/Email via Supabase Auth)
- Team login & shared dashboard
- Multi-user support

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
NEXT_PUBLIC_HELIUS_API_KEY=your_helius_api_key_here

# V1 - Supabase (coming soon)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Get API Keys:**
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
│   ├── helius/               # Helius API client
│   │   ├── api.ts            # Wallet balances, token metadata
│   │   ├── transactions.ts   # Transaction parsing (swaps)
│   │   └── types.ts          # Helius API types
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
  - Current value (SOL)
  - P&L (SOL + percentage + ROI multiple)
  - Status (active/closed)
  - Wallets Used (expandable row - coming in Phase 5.9)

- **Manual P&L Refresh** - Click "Refresh P&L" button to trigger calculation (avoids waiting for cron)
- **Background Cron** - Automatic P&L calculation every 5 minutes (Vercel Cron)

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

**Required:**
- `NEXT_PUBLIC_HELIUS_API_KEY` - Helius API key for on-chain data
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key (public)
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (server-only)

**Optional:**
- `CRON_SECRET` - Secret to secure cron job endpoint (recommended for production)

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
- **SOL Price:** Currently hardcoded to $128 USD (will be dynamic via DexScreener in Phase 5.9)
- **Helius Rate Limits:** With many wallets or very active wallets, you may hit rate limits (50 req/min free tier)
- **Token Metadata:** DexScreener metadata may not be available for very new tokens
- **P&L per Wallet:** Not yet displayed in expandable row (coming after optimizations)
- **Multi-User:** Not yet implemented (single user only)
- **Authentication:** Not yet implemented
- **Team Sharing:** Not yet implemented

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

### Phase 5.9: Urgent Fixes 🚧 NEXT
- [ ] Dynamic SOL price (DexScreener WSOL) - Remove hardcoded $128
- [ ] Wallets Used column with expandable row (no P&L per wallet yet)
- [ ] Delete launch with option to keep/remove stats

### Phase 6: Dashboard Enhancements 📋 PLANNED
- [ ] Phase 6.1: Dashboard Global Metrics
  - [ ] Team Capital & Win Rate
  - [ ] Top Cards (Total Deployed, Total P&L, Best Launch)
  - [ ] Activity & Success metrics
  - [ ] Team Performance aggregated stats
- [ ] Phase 6.2: Table Launches Improvements
  - [x] Launch Date column
  - [ ] Realized P&L vs Unrealized P&L (separate columns)
  - [ ] Wallets Used expandable (Phase 5.9)
  - [ ] Individual wallet P&L (after optimizations)
- [ ] Phase 6.3: Performance Analytics
  - [ ] Wins/Losses count
  - [ ] Average profit/loss per win/loss
  - [ ] Simple charts

### Phase 7: Wallets Breakdown 📋 PLANNED
- [ ] Performance per wallet across all launches
- [ ] Wallet management (change/replace/delete with stat retention)

### Phase 8: Optimizations & Performance 📋 PLANNED
- [ ] Server-side caching for P&L snapshots
- [ ] Reduced Helius API requests (batch, pagination)
- [ ] Improved error handling
- [ ] UI/UX improvements (skeletons, toasts, optimistic updates)

### Phase 9: Bonus Features 🔮 FUTURE
- [ ] Export CSV/PDF reports
- [ ] Advanced filtering and search
- [ ] Launch notes and tags

### Phase 10: Authentication & Multi-Users 🔮 FUTURE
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
