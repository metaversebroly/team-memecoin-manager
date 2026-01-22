# Team Memecoin Manager

A portfolio tracker for teams launching multiple memecoins on Solana. Track P&L per token launch and global P&L across all launches using on-chain transaction history.

## Features

- 📊 **Transaction-Based P&L** - Accurate P&L calculated from on-chain swap history (buys, sells, current holdings)
- 💼 **Multi-Wallet Support** - Track dev wallet + unlimited bundle wallets
- 🚀 **Launch Management** - Add and monitor multiple token launches
- 👥 **Team Members** - Optional team setup with capital contributions
- 🔄 **Auto-Refresh** - Real-time P&L updates every 5 minutes
- 🌙 **Dark Mode** - Beautiful dark UI by default
- 💰 **Real-Time Prices** - Token prices from DexScreener API

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **Zustand** - State management with localStorage persistence
- **React Query** - API caching and auto-refresh (5min interval)
- **shadcn/ui** - UI components
- **Helius API** - On-chain transaction data for Solana
- **DexScreener API** - Token prices and metadata

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create `.env.local` and add your Helius API key:

```bash
NEXT_PUBLIC_HELIUS_API_KEY=your_helius_api_key_here
```

Get a free Helius API key from [Helius](https://www.helius.dev/).

> **Note:** The app requires a Helius API key to fetch on-chain transaction data.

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
│   ├── store.ts              # Zustand store with localStorage
│   ├── helius/               # Helius API client
│   │   ├── api.ts            # Wallet balances, token metadata
│   │   ├── transactions.ts   # Transaction parsing (swaps)
│   │   └── types.ts          # Helius API types
│   ├── pricing/              # Price APIs
│   │   └── dexscreener.ts   # DexScreener price client
│   └── calculations/         # P&L calculation logic
│       └── transaction-pnl.ts # Transaction-based P&L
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

### Dashboard Features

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
   P&L = (Total SOL received from sells) + (Current holdings value in SOL) - (Total SOL spent on buys)
   ```

This approach:
- ✅ Works for ANY launch (past or present)
- ✅ No need for snapshot at exact launch time
- ✅ Accurate historical data
- ✅ Handles partial sells correctly
- ✅ Works even if token is rugged (0 value)

## API Rate Limits

### Helius API
- **Free Tier:** 50 requests/minute
- **Transaction Limit:** 500 transactions max per wallet (to avoid rate limits)
- **Refetch Interval:** 5 minutes (reduced from 60s)

### DexScreener API
- **Free Tier:** No authentication required
- **Rate Limit:** Generous, no issues expected

## Development

### Environment Variables

Required:
- `NEXT_PUBLIC_HELIUS_API_KEY` - Helius API key for on-chain data

### Clearing Data

To reset all stored data (wallets, launches, team members):
1. Open browser DevTools (F12)
2. Go to Application → Local Storage
3. Delete `team-memecoin-manager-storage`

Or use the guide in `CLEAR_DATA.md`.

## Limitations & Known Issues

- **Helius Rate Limits:** With many wallets or very active wallets, you may hit rate limits. The app limits to 500 transactions per wallet to mitigate this.
- **SOL Price:** Currently hardcoded at $178 USD. Can be updated in `lib/pricing/dexscreener.ts`.
- **Token Metadata:** DexScreener metadata may not be available for very new tokens (fallback to contract address).

## Roadmap

- [x] Transaction-based P&L calculation
- [x] Helius API integration
- [x] DexScreener price integration
- [x] Team members setup
- [x] Multi-wallet support
- [ ] Export data to CSV
- [ ] Historical P&L charts
- [ ] Launch notes and tags
- [ ] Dynamic SOL price fetching (Coingecko)
- [ ] Backend cache for transaction history

## License

MIT
