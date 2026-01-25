"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { useAuth } from "@/hooks/useAuth";
import { TrendingUp, Wallet, BarChart3, Zap, Shield, ArrowRight, Sparkles, Activity, LogIn, UserPlus } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import Link from "next/link";

/**
 * STYLE: Uniswap-Inspired
 * - Gradients animés (violet/bleu/rose)
 * - Glassmorphism
 * - Animations fluides
 * - Design épuré mais impactant
 */
export default function Home() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const isSetupComplete = useStore((state) => state.isSetupComplete);

  const handleGetStarted = () => {
    if (user) {
      if (isSetupComplete) {
        router.push("/dashboard");
      } else {
        router.push("/setup");
      }
    } else {
      router.push("/register");
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0d0e14]">
      {/* Animated gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 -left-1/2 w-[200%] h-[200%] bg-gradient-to-br from-purple-500/20 via-blue-500/20 to-pink-500/20 animate-pulse" />
        <div className="absolute top-1/2 -right-1/2 w-[200%] h-[200%] bg-gradient-to-tl from-cyan-500/20 via-purple-500/20 to-pink-500/20 animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <Logo showText={true} size="md" />
            <div className="flex items-center gap-3">
              {!authLoading && !user && (
                <>
                  <Link href="/login">
                    <Button 
                      variant="ghost" 
                      className="flex items-center gap-2 text-white/80 hover:text-white hover:bg-white/10"
                    >
                      <LogIn className="h-4 w-4" />
                      <span className="hidden sm:inline">Sign In</span>
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button 
                      className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                    >
                      <UserPlus className="h-4 w-4" />
                      <span className="hidden sm:inline">Sign Up</span>
                    </Button>
                  </Link>
                </>
              )}
              {!authLoading && user && (
                <Button 
                  variant="ghost" 
                  onClick={handleGetStarted}
                  className="flex items-center gap-2 text-white/80 hover:text-white hover:bg-white/10"
                >
                  {isSetupComplete ? "Dashboard" : "Get Started"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <main className="container mx-auto px-4 py-20 sm:py-32">
          <div className="max-w-6xl mx-auto">
            {/* Hero Content */}
            <div className="text-center space-y-8 mb-20">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30 text-sm text-purple-300 mb-4 backdrop-blur-sm">
                <Sparkles className="h-4 w-4" />
                <span>Built for Solana Memecoin Teams</span>
              </div>
              
              <div className="space-y-6">
                <h1 className="text-6xl sm:text-7xl lg:text-8xl font-bold tracking-tight text-white">
                  Track Your{" "}
                  <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient">
                    Memecoin
                  </span>
                  <br />
                  Launch Performance
                </h1>
                <p className="text-xl sm:text-2xl text-white/60 max-w-3xl mx-auto leading-relaxed">
                  Manage multiple token launches, track P&L across all your wallets,
                  and get real-time performance insights—all in one clean dashboard.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                {!authLoading && !user ? (
                  <>
                    <Link href="/register">
                      <Button 
                        size="lg" 
                        className="text-lg px-8 h-14 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white border-0 shadow-lg shadow-purple-500/50 group"
                      >
                        <UserPlus className="mr-2 h-5 w-5" />
                        Get Started
                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                    <Link href="/login">
                      <Button 
                        size="lg" 
                        variant="outline" 
                        className="text-lg px-8 h-14 border-white/20 text-white/80 hover:text-white hover:bg-white/10 backdrop-blur-sm"
                      >
                        <LogIn className="mr-2 h-5 w-5" />
                        Sign In
                      </Button>
                    </Link>
                  </>
                ) : (
                  <Button 
                    size="lg" 
                    onClick={handleGetStarted} 
                    className="text-lg px-8 h-14 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white border-0 shadow-lg shadow-purple-500/50 group"
                  >
                    {isSetupComplete ? "Go to Dashboard" : "Get Started"}
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                )}
              </div>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-20">
              {[
                { value: "100%", label: "On-Chain Accuracy", icon: Shield },
                { value: "∞", label: "Unlimited Wallets", icon: Wallet },
                { value: "Real-Time", label: "P&L Updates", icon: Activity },
              ].map((stat, i) => (
                <Card key={i} className="border border-white/10 bg-white/5 backdrop-blur-xl hover:bg-white/10 transition-all hover:scale-105">
                  <CardContent className="pt-6 pb-6 text-center">
                    <stat.icon className="h-8 w-8 text-purple-400 mx-auto mb-3" />
                    <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
                      {stat.value}
                    </div>
                    <div className="text-sm text-white/60">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Feature Cards */}
            <div className="space-y-6">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold mb-3 text-white">Everything You Need</h2>
                <p className="text-white/60 text-lg">
                  Powerful features designed for professional memecoin teams
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { icon: Wallet, title: "Multi-Wallet Tracking", desc: "Track unlimited wallets across all your launches. Add dev and bundle wallets with custom labels and types." },
                  { icon: BarChart3, title: "Real-Time P&L", desc: "See live profit/loss calculations per token and global P&L across all launches. Calculated from on-chain transactions." },
                  { icon: TrendingUp, title: "Launch Overview", desc: "Quick snapshot of all your launches with status, capital, and performance metrics. Track wins, losses, and ROI." },
                  { icon: Zap, title: "Lightning Fast", desc: "Optimized performance with caching and batch requests. Get instant updates without waiting." },
                  { icon: Shield, title: "Secure & Private", desc: "Your data is stored securely. All calculations happen server-side with encrypted connections." },
                  { icon: BarChart3, title: "Advanced Analytics", desc: "Win rate, average profit/loss, best launches, and detailed performance breakdowns per wallet." },
                ].map((feature, i) => (
                  <Card key={i} className="border border-white/10 bg-white/5 backdrop-blur-xl hover:bg-white/10 hover:border-purple-500/30 transition-all group">
                    <CardContent className="pt-6 space-y-4">
                      <div className="flex justify-center">
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 group-hover:scale-110 transition-transform">
                          <feature.icon className="h-8 w-8 text-purple-400" />
                        </div>
                      </div>
                      <div className="space-y-2 text-center">
                        <h3 className="font-semibold text-lg text-white">{feature.title}</h3>
                        <p className="text-sm text-white/60 leading-relaxed">{feature.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* CTA Section */}
            <div className="mt-20 text-center">
              <Card className="border border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-blue-500/10 backdrop-blur-xl">
                <CardContent className="pt-12 pb-12 px-6">
                  <h2 className="text-4xl font-bold mb-4 text-white">Ready to Get Started?</h2>
                  <p className="text-white/60 mb-8 max-w-2xl mx-auto text-lg">
                    Join teams already tracking their memecoin launches with precision and ease.
                  </p>
                  {!authLoading && !user ? (
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                      <Link href="/register">
                        <Button 
                          size="lg" 
                          className="text-lg px-8 h-14 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white border-0 shadow-lg shadow-purple-500/50 group"
                        >
                          <UserPlus className="mr-2 h-5 w-5" />
                          Start Tracking Now
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </Link>
                      <Link href="/login">
                        <Button 
                          size="lg" 
                          variant="outline"
                          className="text-lg px-8 h-14 border-white/20 text-white/80 hover:text-white hover:bg-white/10 backdrop-blur-sm"
                        >
                          <LogIn className="mr-2 h-5 w-5" />
                          Sign In
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <Button 
                      size="lg" 
                      onClick={handleGetStarted}
                      className="text-lg px-8 h-14 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white border-0 shadow-lg shadow-purple-500/50 group"
                    >
                      {isSetupComplete ? "Go to Dashboard" : "Start Tracking Now"}
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/10 mt-20 bg-black/20 backdrop-blur-xl">
          <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-purple-400" />
                <p className="text-sm font-medium text-white">Team Memecoin Manager</p>
              </div>
              <p className="text-sm text-white/60 text-center sm:text-right">
                Built for teams launching memecoins on Solana
              </p>
            </div>
          </div>
        </footer>
      </div>

      <style jsx>{`
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
      `}</style>
    </div>
  );
}
