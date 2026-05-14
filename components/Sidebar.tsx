"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  BarChart3,
  CheckSquare2,
  User,
  LogOut,
  Settings,
  Users,
  Zap,
  TrendingUp,
  Gift,
  FileText,
  Bell,
} from "lucide-react";
import type { UserRole } from "@/lib/types";

interface SidebarProps {
  onLogout: () => void;
  role?: UserRole;
}

export const Sidebar = ({ onLogout, role = "user" }: SidebarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + "/");

  const roleNavigation: Record<UserRole, Array<{ href: string; label: string; icon: any }>> = {
    admin: [
      { href: "/dashboard/admin", label: "Admin Dashboard", icon: BarChart3 },
      { href: "/campaigns", label: "Campaigns", icon: Zap },
      { href: "/users", label: "Users", icon: Users },
      { href: "/reports", label: "Reports", icon: TrendingUp },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
    influencer: [
      { href: "/dashboard/influencer", label: "Dashboard", icon: BarChart3 },
      { href: "/tasks", label: "Tasks", icon: CheckSquare2 },
      { href: "/rewards", label: "Rewards", icon: Gift },
      { href: "/withdrawals", label: "Withdrawals", icon: Zap },
      { href: "/notifications", label: "Notifications", icon: Bell },
      { href: "/profile", label: "Profile", icon: User },
    ],
    employee: [
      { href: "/dashboard/employee", label: "Dashboard", icon: BarChart3 },
      { href: "/tasks", label: "My Tasks", icon: CheckSquare2 },
      { href: "/my-submissions", label: "Submissions", icon: FileText },
      { href: "/rewards", label: "Rewards", icon: Gift },
      { href: "/profile", label: "Profile", icon: User },
    ],
    user: [
      { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
      { href: "/tasks", label: "Tasks", icon: CheckSquare2 },
      { href: "/rewards", label: "Rewards", icon: Gift },
      { href: "/profile", label: "Profile", icon: User },
    ],
  };

  const navItems = roleNavigation[role] || roleNavigation.user;

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 hover:bg-zinc-800 rounded-lg transition-colors"
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Menu className="h-6 w-6" />
        )}
      </button>

      <aside
        className={`${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 fixed md:relative w-64 h-screen bg-gradient-to-b from-zinc-900 to-zinc-950 border-r border-zinc-800 transition-transform duration-300 z-40 flex flex-col`}
      >
        <div className="p-6 border-b border-zinc-800">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
            Gulf
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            {role === "admin"
              ? "Admin Panel"
              : role === "influencer"
                ? "Influencer Hub"
                : role === "employee"
                  ? "Employee Portal"
                  : "Influencers Platform"}
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  active
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800 space-y-2">
          <Link
            href="/settings"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              isActive("/settings")
                ? "bg-blue-600 text-white"
                : "text-zinc-400 hover:bg-zinc-800/50"
            }`}
          >
            <Settings className="h-5 w-5" />
            <span className="text-sm font-medium">Settings</span>
          </Link>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-zinc-400 hover:bg-red-900/20 hover:text-red-300 transition-all"
          >
            <LogOut className="h-5 w-5" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};
