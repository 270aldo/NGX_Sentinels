"use client";

import { cn } from "@/lib/utils";
import { forwardRef } from "react";
import { Loader2 } from "lucide-react";

interface GlowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  glow?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const GlowButton = forwardRef<HTMLButtonElement, GlowButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      glow = true,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const variants = {
      primary: cn(
        "bg-ngx-violet text-white",
        "hover:bg-ngx-violet-hover",
        glow && "hover:shadow-glow"
      ),
      secondary: cn(
        "bg-white/10 text-white border border-white/20",
        "hover:bg-white/15 hover:border-white/30"
      ),
      ghost: cn(
        "bg-transparent text-white/70",
        "hover:bg-white/10 hover:text-white"
      ),
      destructive: cn(
        "bg-red-500/20 text-red-400 border border-red-500/30",
        "hover:bg-red-500/30"
      ),
    };

    const sizes = {
      sm: "h-8 px-3 text-sm gap-1.5",
      md: "h-10 px-4 text-sm gap-2",
      lg: "h-12 px-6 text-base gap-2",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "relative inline-flex items-center justify-center font-medium rounded-xl",
          "transition-all duration-300 ease-smooth",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
          "focus:outline-none focus:ring-2 focus:ring-ngx-violet/50 focus:ring-offset-2 focus:ring-offset-background",
          variants[variant],
          sizes[size],
          loading && "cursor-wait",
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {/* Shimmer effect for primary */}
        {variant === "primary" && glow && (
          <span className="absolute inset-0 rounded-xl overflow-hidden">
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-shimmer" />
          </span>
        )}

        {loading ? (
          <>
            <Loader2 className="animate-spin" size={size === "sm" ? 14 : 16} />
            <span>Loading...</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

GlowButton.displayName = "GlowButton";

export { GlowButton };
