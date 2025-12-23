"use client";

import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface ScoreCardProps {
  title: string;
  score: number;
  change?: number;
  icon?: React.ReactNode;
}

export function ScoreCard({ title, score, change = 0, icon }: ScoreCardProps): JSX.Element {
  const getScoreColor = (score: number): string => {
    if (score >= 90) return "text-green-500";
    if (score >= 70) return "text-yellow-500";
    return "text-red-500";
  };

  const getTrendIcon = (): JSX.Element => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-2">
            <p className={cn("text-3xl font-bold", getScoreColor(score))}>
              {score}
            </p>
            <span className="text-sm text-muted-foreground">/100</span>
          </div>
        </div>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </div>
      {change !== 0 && (
        <div className="mt-4 flex items-center gap-1 text-sm">
          {getTrendIcon()}
          <span className={change > 0 ? "text-green-500" : "text-red-500"}>
            {change > 0 ? "+" : ""}
            {change}
          </span>
          <span className="text-muted-foreground">vs last week</span>
        </div>
      )}
    </div>
  );
}
