"use client";

import { cn, getHealthStatus, getHealthColor } from "@/lib/utils";

interface Repo {
  id: string;
  name: string;
  health_score: number;
  last_scan_at: string | null;
}

interface RepoStatusGridProps {
  repos: Repo[];
}

export function RepoStatusGrid({ repos }: RepoStatusGridProps): JSX.Element {
  if (repos.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <h3 className="text-lg font-semibold">Repository Status</h3>
        <div className="mt-4 flex h-20 items-center justify-center text-muted-foreground">
          No repositories connected yet.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <h3 className="mb-4 text-lg font-semibold">Repository Status</h3>
      <div className="flex flex-wrap gap-3">
        {repos.map((repo) => {
          const status = getHealthStatus(repo.health_score);
          return (
            <div
              key={repo.id}
              className="flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5"
            >
              <div
                className={cn(
                  "h-2 w-2 rounded-full",
                  status === "healthy" && "bg-green-500",
                  status === "degraded" && "bg-yellow-500",
                  status === "critical" && "bg-red-500"
                )}
              />
              <span className="text-sm font-medium">{repo.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
