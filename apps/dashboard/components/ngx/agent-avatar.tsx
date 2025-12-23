"use client";

import { cn } from "@/lib/utils";
import {
  Shield,
  Search,
  Eye,
  FileText,
  Activity,
  FileOutput,
  Bot,
  LucideIcon,
} from "lucide-react";

type AgentName = "guardian" | "auditor" | "watcher" | "scribe" | "pulse" | "reporter" | "sentinel";

interface AgentAvatarProps {
  agent: AgentName;
  size?: "sm" | "md" | "lg" | "xl";
  showName?: boolean;
  showStatus?: boolean;
  status?: "idle" | "running" | "completed" | "error";
  className?: string;
}

const agentConfig: Record<AgentName, {
  icon: LucideIcon;
  label: string;
  description: string;
  color: string;
  bgColor: string;
}> = {
  guardian: {
    icon: Shield,
    label: "GUARDIAN",
    description: "Secret & leak detection",
    color: "text-ngx-violet",
    bgColor: "bg-ngx-violet/20",
  },
  auditor: {
    icon: Search,
    label: "AUDITOR",
    description: "Static code analysis",
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
  },
  watcher: {
    icon: Eye,
    label: "WATCHER",
    description: "Dependency scanner",
    color: "text-amber-400",
    bgColor: "bg-amber-500/20",
  },
  scribe: {
    icon: FileText,
    label: "SCRIBE",
    description: "Config auditor",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/20",
  },
  pulse: {
    icon: Activity,
    label: "PULSE",
    description: "Runtime monitor",
    color: "text-rose-400",
    bgColor: "bg-rose-500/20",
  },
  reporter: {
    icon: FileOutput,
    label: "REPORTER",
    description: "Report generator",
    color: "text-purple-400",
    bgColor: "bg-purple-500/20",
  },
  sentinel: {
    icon: Bot,
    label: "SENTINEL",
    description: "Orchestrator",
    color: "text-ngx-violet",
    bgColor: "bg-ngx-violet/20",
  },
};

const sizeConfig = {
  sm: { container: "w-8 h-8", icon: 16, text: "text-xs" },
  md: { container: "w-10 h-10", icon: 20, text: "text-sm" },
  lg: { container: "w-12 h-12", icon: 24, text: "text-base" },
  xl: { container: "w-16 h-16", icon: 32, text: "text-lg" },
};

const statusColors = {
  idle: "border-white/10",
  running: "border-ngx-violet animate-pulse",
  completed: "border-green-500",
  error: "border-red-500",
};

export function AgentAvatar({
  agent,
  size = "md",
  showName = false,
  showStatus = false,
  status = "idle",
  className,
}: AgentAvatarProps) {
  const config = agentConfig[agent];
  const sizeStyles = sizeConfig[size];
  const Icon = config.icon;

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "relative rounded-xl flex items-center justify-center border-2 transition-all duration-300",
          config.bgColor,
          sizeStyles.container,
          showStatus ? statusColors[status] : "border-transparent"
        )}
      >
        <Icon size={sizeStyles.icon} className={config.color} />

        {showStatus && status === "running" && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-ngx-violet rounded-full animate-ping" />
        )}

        {showStatus && status === "completed" && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full" />
        )}

        {showStatus && status === "error" && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
        )}
      </div>

      {showName && (
        <div className="flex flex-col">
          <span className={cn("font-semibold text-white", sizeStyles.text)}>
            {config.label}
          </span>
          {size !== "sm" && (
            <span className="text-xs text-white/50">{config.description}</span>
          )}
        </div>
      )}
    </div>
  );
}

export function AgentList({
  agents,
  statuses,
  size = "sm",
  className,
}: {
  agents: AgentName[];
  statuses?: Record<AgentName, "idle" | "running" | "completed" | "error">;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div className={cn("flex items-center -space-x-2", className)}>
      {agents.map((agent) => (
        <AgentAvatar
          key={agent}
          agent={agent}
          size={size}
          showStatus={!!statuses}
          status={statuses?.[agent]}
          className="ring-2 ring-background"
        />
      ))}
    </div>
  );
}
