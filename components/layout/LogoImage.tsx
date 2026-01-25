"use client";

import Image from "next/image";
import Link from "next/link";

interface LogoImageProps {
  showText?: boolean;
  className?: string;
  width?: number;
  height?: number;
}

export function LogoImage({ 
  showText = true, 
  className = "",
  width = 200,
  height = 200
}: LogoImageProps) {
  return (
    <Link href="/dashboard" className={`flex items-center gap-3 ${className}`}>
      <div className="relative flex-shrink-0">
        <Image
          src="/logo.png"
          alt="Team Memecoin Manager"
          width={width}
          height={height}
          className="object-contain"
          priority
        />
      </div>
      {showText && (
        <h1 className="text-base sm:text-lg font-bold text-white hidden sm:block">
          Team Memecoin Manager
        </h1>
      )}
    </Link>
  );
}
