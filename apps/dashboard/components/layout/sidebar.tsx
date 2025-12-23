"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  AlertTriangle,
  FileText,
  GitBranch,
  Settings,
  Shield,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScanTriggerButton } from "@/components/scan/scan-trigger-button";

const navigation = [
  { name: "Overview", href: "/" as const, icon: LayoutDashboard },
  { name: "Findings", href: "/findings" as const, icon: AlertTriangle },
  { name: "Reports", href: "/reports" as const, icon: FileText },
  { name: "Repos", href: "/repos" as const, icon: GitBranch },
  { name: "Settings", href: "/settings" as const, icon: Settings },
];

export function Sidebar(): JSX.Element {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 flex-col glass-card rounded-none border-r border-white/5">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-white/5 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ngx-violet/20">
          <Shield className="h-6 w-6 text-ngx-violet" />
        </div>
        <div className="flex flex-col">
          <span className="text-base font-bold text-white tracking-tight">NGX SENTINEL</span>
          <span className="text-[10px] text-white/40 uppercase tracking-widest">Security AI</span>
        </div>
      </div>

      {/* Scan Button */}
      <div className="p-4 border-b border-white/5">
        <ScanTriggerButton size="md" className="w-full" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300",
                isActive
                  ? "bg-ngx-violet text-white shadow-glow-sm"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive && "drop-shadow-[0_0_8px_rgba(109,0,255,0.8)]")} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Status Footer */}
      <div className="border-t border-white/5 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3">
          <div className="relative">
            <Activity className="h-4 w-4 text-green-400" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-white">System Online</span>
            <span className="text-[10px] text-white/40">6 agents ready</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
