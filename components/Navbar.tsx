"use client";

import { Bell, Settings, LogOut } from "lucide-react";
import Link from "next/link";
import type { UserRole } from "@/lib/types";

interface NavbarProps {
  userName?: string;
  userEmail?: string;
  role?: UserRole;
  notificationCount?: number;
}

export const Navbar = ({
  userName,
  userEmail,
  role = "user",
  notificationCount = 0,
}: NavbarProps) => {
  const getRoleBadge = (role: UserRole) => {
    const badges: Record<UserRole, { label: string; color: string }> = {
      admin: { label: "Admin", color: "bg-red-900/30 text-red-300" },
      influencer: { label: "Influencer", color: "bg-blue-900/30 text-blue-300" },
      employee: { label: "Employee", color: "bg-green-900/30 text-green-300" },
      user: { label: "User", color: "bg-zinc-800 text-zinc-300" },
    };

    const badge = badges[role] || badges.user;
    return (
      <span className={`text-xs px-2 py-1 rounded ${badge.color}`}>
        {badge.label}
      </span>
    );
  };

  return (
    <nav className="sticky top-0 bg-gradient-to-r from-zinc-900 to-zinc-950 border-b border-zinc-800 px-6 py-4 flex items-center justify-between z-20 backdrop-blur-sm">
      {/* Left side */}
      <div className="flex items-center gap-4">
        <div>
          {userName && (
            <>
              <div className="flex items-center gap-3">
                <div className="text-sm">
                  <p className="font-semibold text-white">{userName}</p>
                  <p className="text-xs text-zinc-400">{userEmail}</p>
                </div>
              </div>
            </>
          )}
        </div>
        <div className="hidden sm:block">{getRoleBadge(role)}</div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        <Link
          href="/notifications"
          className="relative p-2 hover:bg-zinc-800 rounded-lg transition-colors"
        >
          <Bell className="h-5 w-5 text-zinc-400 hover:text-white" />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
              {notificationCount > 9 ? "9+" : notificationCount}
            </span>
          )}
        </Link>
        <Link
          href="/settings"
          className="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
        >
          <Settings className="h-5 w-5 text-zinc-400 hover:text-white" />
        </Link>
      </div>
    </nav>
  );
};
