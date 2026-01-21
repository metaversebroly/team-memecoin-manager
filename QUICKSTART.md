# Quick Start Guide

## 🚀 Your app is ready!

The dev server is running at: **http://localhost:3001**

## ✅ What's Built

### Pages
- **Landing Page** (`/`) - Hero with feature cards
- **Setup Page** (`/setup`) - Add wallet addresses
- **Dashboard** (`/dashboard`) - Main app interface

### Features Implemented
- ✅ Dark mode (default)
- ✅ Wallet pool management (add/remove wallets)
- ✅ Launch tracking (add new token launches)
- ✅ P&L calculations (per launch + global)
- ✅ Mock Birdeye API client (works without API key)
- ✅ LocalStorage persistence (data saved in browser)
- ✅ Auto-refresh setup (60s intervals via React Query)

### Components
- Overview cards (Capital, P&L, # of Launches)
- Launches table with status badges
- Add Launch modal with wallet selection
- Responsive UI with shadcn/ui components

## 🎯 Try It Out

1. **Visit** http://localhost:3001
2. **Click** "Get Started"
3. **Add wallets** (use any test addresses)
4. **Go to Dashboard**
5. **Add a launch** with the "New Launch" button

## 📦 Mock Mode

The app currently runs in **MOCK MODE** (no API key needed):
- Wallet balances show random values ($5k-15k)
- Token prices are simulated
- Perfect for development and testing

## 🔑 Add Real Data (Later)

When you're ready to connect to real Solana data:

1. Get API key from [Birdeye](https://birdeye.so/)
2. Create `.env.local`:
   ```bash
   NEXT_PUBLIC_BIRDEYE_API_KEY=your_actual_key
   ```
3. Restart dev server

## 🏗️ Project Structure

```
app/
  ├── page.tsx              # Landing page
  ├── setup/page.tsx        # Wallet setup
  └── dashboard/page.tsx    # Main dashboard

components/
  ├── ui/                   # Reusable components
  └── dashboard/            # Dashboard components

lib/
  ├── store.ts              # Zustand state (persisted)
  ├── birdeye/api.ts        # API client
  └── calculations/pnl.ts   # P&L logic

types/
  └── index.ts              # TypeScript types
```

## 🎨 Customization

### Add More Wallets
Go to Setup page or modify the store directly.

### Change Refresh Interval
Edit `app/providers.tsx`:
```typescript
refetchInterval: 60000, // Change to 30000 for 30s
```

### Modify Colors
Edit `app/globals.css` dark mode variables.

## 📝 Next Steps

Ready to add:
- Real Birdeye API integration
- CSV export functionality
- Charts and graphs
- Launch notes/tags
- Advanced filtering

## 💡 Tips

- Data persists in browser localStorage
- Use Chrome DevTools → Application → Local Storage to view data
- Refresh button forces immediate data update
- All timestamps are in local timezone

---

**Need help?** Check the main README.md for full documentation.
