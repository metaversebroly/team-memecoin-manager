"use client";

import { Rocket, TrendingUp } from "lucide-react";
import Link from "next/link";

interface LogoProps {
  showText?: boolean;
  className?: string;
}

export function Logo({ showText = true, className = "" }: LogoProps) {
  return (
    <Link href="/dashboard" className={`flex items-center gap-2 ${className}`}>
      <div className="relative">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-40 animate-pulse" />
        
        {/* Container avec gradient amélioré */}
        <div className="relative p-2 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 shadow-lg shadow-indigo-500/50 hover:shadow-indigo-500/70 transition-all duration-300 hover:scale-105">
          {/* Rocket icon en overlay subtil */}
          <Rocket className="h-3 w-3 sm:h-4 sm:w-4 text-white/80 absolute top-0.5 left-0.5" />
          {/* TrendingUp icon principal */}
          <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-white relative z-10" />
        </div>
      </div>
      {showText && (
        <h1 className="text-base sm:text-lg font-bold text-white">Team Memecoin Manager</h1>
      )}
    </Link>
  );
}
