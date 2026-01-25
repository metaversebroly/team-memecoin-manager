"use client";

import { TrendingUp } from "lucide-react";
import Link from "next/link";

interface LogoProps {
  showText?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function Logo({ showText = true, className = "", size = "md" }: LogoProps) {
  // Tailles des icônes selon le contexte
  const iconSizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  };

  const iconSize = iconSizes[size];
  const textSize = size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-lg";

  return (
    <Link href="/dashboard" className={`flex items-center gap-2 sm:gap-3 ${className}`}>
      <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 transition-all duration-200">
        <TrendingUp className={`${iconSize} text-white`} />
      </div>
      {showText && (
        <h1 className={`${textSize} font-bold text-white hidden sm:block`}>
          Team Memecoin Manager
        </h1>
      )}
    </Link>
  );
}
