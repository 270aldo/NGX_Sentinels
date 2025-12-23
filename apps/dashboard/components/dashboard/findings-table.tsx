"use client";

import Link from "next/link";
import { cn, formatRelativeTime, getSeverityColor } from "@/lib/utils";

interface Finding {
  id: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  repository: string;
  created_at: string;
}

interface FindingsTableProps {
  findings: Finding[];
  showViewAll?: boolean;
}

export function FindingsTable({ findings, showViewAll = true }: FindingsTableProps): JSX.Element {
  if (findings.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Recent Findings</h3>
        </div>
        <div className="mt-4 flex h-32 items-center justify-center text-muted-foreground">
          No findings yet. Run a scan to get started.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h3 className="text-lg font-semibold">Recent Findings</h3>
        {showViewAll && (
          <Link
            href="/findings"
            className="text-sm text-primary hover:underline"
          >
            View All
          </Link>
        )}
      </div>
      <div className="divide-y divide-border">
        {findings.map((finding) => (
          <div
            key={finding.id}
            className="flex items-center gap-4 p-4 transition-colors hover:bg-accent"
          >
            <div
              className={cn(
                "h-3 w-3 rounded-full",
                getSeverityColor(finding.severity)
              )}
            />
            <div className="flex-1 min-w-0">
              <p className="truncate font-medium">{finding.title}</p>
              <p className="text-sm text-muted-foreground">{finding.repository}</p>
            </div>
            <div className="text-sm text-muted-foreground">
              {formatRelativeTime(finding.created_at)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
