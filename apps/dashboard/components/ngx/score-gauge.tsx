"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface ScoreGaugeProps {
  score: number;
  maxScore?: number;
  size?: "sm" | "md" | "lg";
  label?: string;
  showLabel?: boolean;
  animated?: boolean;
  className?: string;
}

export function ScoreGauge({
  score,
  maxScore = 100,
  size = "md",
  label = "Security Score",
  showLabel = true,
  animated = true,
  className,
}: ScoreGaugeProps) {
  const [displayScore, setDisplayScore] = useState(animated ? 0 : score);

  const percentage = Math.min((score / maxScore) * 100, 100);
  const displayPercentage = Math.min((displayScore / maxScore) * 100, 100);

  // Size configurations
  const sizes = {
    sm: { width: 120, strokeWidth: 8, fontSize: "text-2xl" },
    md: { width: 180, strokeWidth: 12, fontSize: "text-4xl" },
    lg: { width: 240, strokeWidth: 16, fontSize: "text-5xl" },
  };

  const { width, strokeWidth, fontSize } = sizes[size];
  const radius = (width - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (displayPercentage / 100) * circumference;

  // Get color based on score
  const getColor = (pct: number) => {
    if (pct >= 80) return { stroke: "#22c55e", glow: "rgba(34, 197, 94, 0.5)" };
    if (pct >= 60) return { stroke: "#eab308", glow: "rgba(234, 179, 8, 0.5)" };
    if (pct >= 40) return { stroke: "#f97316", glow: "rgba(249, 115, 22, 0.5)" };
    return { stroke: "#ef4444", glow: "rgba(239, 68, 68, 0.5)" };
  };

  const { stroke, glow } = getColor(percentage);

  // Animate score on mount
  useEffect(() => {
    if (!animated) return;

    const duration = 1500;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(score * easeOut));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [score, animated]);

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className="relative" style={{ width, height: width }}>
        {/* Background circle */}
        <svg
          className="transform -rotate-90"
          width={width}
          height={width}
        >
          <circle
            cx={width / 2}
            cy={width / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={width / 2}
            cy={width / 2}
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: animated ? "stroke-dashoffset 1.5s ease-out" : "none",
              filter: `drop-shadow(0 0 10px ${glow})`,
            }}
          />
        </svg>

        {/* Score display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("font-bold text-white", fontSize)}>
            {displayScore}
          </span>
          <span className="text-white/40 text-sm">/ {maxScore}</span>
        </div>
      </div>

      {showLabel && (
        <span className="text-white/60 text-sm font-medium">{label}</span>
      )}
    </div>
  );
}
