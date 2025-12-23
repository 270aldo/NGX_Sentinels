"use client";

import { cn } from "@/lib/utils";
import { AlertTriangle, AlertCircle, Info, CheckCircle } from "lucide-react";

type Severity = "critical" | "high" | "medium" | "low" | "info";

interface SeverityBadgeProps {
  severity: Severity;
  showIcon?: boolean;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const severityConfig: Record<Severity, {
  label: string;
  bgClass: string;
  textClass: string;
  icon: typeof AlertTriangle;
}> = {
  critical: {
    label: "Critical",
    bgClass: "bg-red-500/20 border-red-500/30",
    textClass: "text-red-400",
    icon: AlertCircle,
  },
  high: {
    label: "High",
    bgClass: "bg-orange-500/20 border-orange-500/30",
    textClass: "text-orange-400",
    icon: AlertTriangle,
  },
  medium: {
    label: "Medium",
    bgClass: "bg-yellow-500/20 border-yellow-500/30",
    textClass: "text-yellow-400",
    icon: AlertTriangle,
  },
  low: {
    label: "Low",
    bgClass: "bg-green-500/20 border-green-500/30",
    textClass: "text-green-400",
    icon: CheckCircle,
  },
  info: {
    label: "Info",
    bgClass: "bg-white/10 border-white/20",
    textClass: "text-white/70",
    icon: Info,
  },
};

const sizeConfig = {
  sm: {
    padding: "px-2 py-0.5",
    text: "text-xs",
    iconSize: 12,
    gap: "gap-1",
  },
  md: {
    padding: "px-2.5 py-1",
    text: "text-sm",
    iconSize: 14,
    gap: "gap-1.5",
  },
  lg: {
    padding: "px-3 py-1.5",
    text: "text-base",
    iconSize: 16,
    gap: "gap-2",
  },
};

export function SeverityBadge({
  severity,
  showIcon = true,
  showLabel = true,
  size = "md",
  className,
}: SeverityBadgeProps) {
  const config = severityConfig[severity];
  const sizeStyles = sizeConfig[size];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-full border",
        config.bgClass,
        config.textClass,
        sizeStyles.padding,
        sizeStyles.text,
        sizeStyles.gap,
        className
      )}
    >
      {showIcon && <Icon size={sizeStyles.iconSize} />}
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}

export function SeverityDot({
  severity,
  size = "md",
  pulse = false,
  className,
}: {
  severity: Severity;
  size?: "sm" | "md" | "lg";
  pulse?: boolean;
  className?: string;
}) {
  const dotSizes = {
    sm: "w-2 h-2",
    md: "w-3 h-3",
    lg: "w-4 h-4",
  };

  const colors: Record<Severity, string> = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-green-500",
    info: "bg-white/50",
  };

  return (
    <span
      className={cn(
        "inline-block rounded-full",
        dotSizes[size],
        colors[severity],
        pulse && "animate-pulse",
        className
      )}
    />
  );
}
