"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarItemProps {
  href: string;
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}

export function SidebarItem({ href, icon: Icon, label, onClick }: SidebarItemProps) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group",
        "hover:bg-indigo-500/20 hover:text-white hover:scale-[1.02]",
        isActive
          ? "bg-indigo-500/30 text-indigo-300 border-l-2 border-indigo-400 shadow-sm shadow-indigo-500/20"
          : "text-indigo-200/70 hover:text-indigo-200"
      )}
    >
      <Icon className={cn(
        "h-4 w-4 transition-all duration-200",
        isActive 
          ? "text-indigo-400 scale-110" 
          : "text-indigo-300/70 group-hover:text-indigo-300 group-hover:scale-110"
      )} />
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
}
