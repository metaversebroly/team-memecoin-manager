# Team Memecoin Manager

A portfolio tracker for teams launching multiple memecoins on Solana.

## Features

- 📊 **Track P&L** - Per token and global P&L across all launches
- 💼 **Multi-Wallet Support** - Track unlimited dev and bundle wallets
- 🚀 **Launch Management** - Add and monitor multiple token launches
- 🔄 **Auto-Refresh** - Real-time balance updates via Birdeye API
- 🌙 **Dark Mode** - Beautiful dark UI by default

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **Zustand** - State management with localStorage persistence
- **React Query** - API caching and auto-refresh
- **shadcn/ui** - UI components
- **Birdeye API** - On-chain data for Solana tokens

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables (Optional)

Copy `.env.example` to `.env.local` and add your Birdeye API key:

```bash
NEXT_PUBLIC_BIRDEYE_API_KEY=your_api_key_here
```

> **Note:** The app works in mock mode without an API key for development/testing.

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
│   ├── setup/                # Initial setup page
│   ├── dashboard/            # Main dashboard
│   ├── layout.tsx            # Root layout
│   ├── providers.tsx         # React Query provider
│   └── globals.css           # Global styles
├── components/
│   ├── ui/                   # Reusable UI components (shadcn/ui)
│   └── dashboard/            # Dashboard-specific components
├── lib/
│   ├── store.ts              # Zustand store
│   ├── utils.ts              # Utility functions
│   ├── birdeye/              # Birdeye API client
│   └── calculations/         # P&L calculation logic
└── types/
    └── index.ts              # TypeScript types
```

## Usage

### Initial Setup

1. Visit the landing page
2. Click "Get Started"
3. Add your wallet addresses (dev wallet + bundle wallets)
4. Complete setup to access the dashboard

### Adding a Launch

1. Go to dashboard
2. Click "New Launch"
3. Enter token details (name, contract address, initial capital)
4. Select which wallets to track for this launch
5. Submit to add the launch

### Dashboard Features

- **Overview Cards** - Total capital, global P&L, number of launches
- **Launches Table** - All launches with individual P&L metrics
- **Auto-Refresh** - Balances update automatically every 60 seconds
- **Manual Refresh** - Click refresh button to update immediately

## Development

### Mock Mode

Without a Birdeye API key, the app runs in mock mode with simulated data. Perfect for:
- UI development
- Testing workflows
- Demonstrations

### Adding Real Data

Get a free Birdeye API key from [Birdeye](https://birdeye.so/) and add it to `.env.local`.

## Roadmap

- [ ] Add Birdeye API integration with real data
- [ ] Export data to CSV
- [ ] Advanced filtering and sorting
- [ ] Historical P&L charts
- [ ] Launch notes and tags
- [ ] Team collaboration features

## License

MIT
