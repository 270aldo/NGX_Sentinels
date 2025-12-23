"use client";

import { useState } from "react";
import {
  GlassCard,
} from "@/components/ngx/glass-card";
import { GlowButton } from "@/components/ngx/glow-button";
import { ScoreGauge } from "@/components/ngx/score-gauge";
import { SeverityDot } from "@/components/ngx/severity-badge";
import {
  GitBranch,
  Plus,
  Clock,
  AlertTriangle,
  Shield,
  ExternalLink,
  Settings,
  RefreshCw,
  Github,
  Gitlab,
  FolderGit,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Repository {
  id: string;
  name: string;
  url: string;
  provider: "github" | "gitlab" | "local";
  branch: string;
  lastScan: string;
  score: number;
  findings: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  status: "healthy" | "warning" | "critical";
}

// Demo data
const demoRepos: Repository[] = [
  {
    id: "1",
    name: "ngx-sentinel-api",
    url: "https://github.com/ngx/sentinel-api",
    provider: "github",
    branch: "main",
    lastScan: "2024-01-15T10:30:00Z",
    score: 85,
    findings: { critical: 0, high: 2, medium: 5, low: 3 },
    status: "healthy",
  },
  {
    id: "2",
    name: "ngx-dashboard",
    url: "https://github.com/ngx/dashboard",
    provider: "github",
    branch: "develop",
    lastScan: "2024-01-15T09:00:00Z",
    score: 72,
    findings: { critical: 2, high: 3, medium: 8, low: 4 },
    status: "warning",
  },
  {
    id: "3",
    name: "legacy-auth-service",
    url: "https://gitlab.com/ngx/auth-service",
    provider: "gitlab",
    branch: "master",
    lastScan: "2024-01-14T16:00:00Z",
    score: 45,
    findings: { critical: 5, high: 8, medium: 12, low: 6 },
    status: "critical",
  },
  {
    id: "4",
    name: "local-project",
    url: "/Users/dev/projects/local-app",
    provider: "local",
    branch: "main",
    lastScan: "2024-01-15T11:00:00Z",
    score: 92,
    findings: { critical: 0, high: 0, medium: 2, low: 5 },
    status: "healthy",
  },
];

const providerIcons = {
  github: Github,
  gitlab: Gitlab,
  local: FolderGit,
};

const statusColors = {
  healthy: "text-green-400",
  warning: "text-yellow-400",
  critical: "text-red-400",
};

export default function ReposPage() {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="space-y-6 p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Repositories
          </h1>
          <p className="text-white/50 mt-1">
            {demoRepos.length} repositories connected
          </p>
        </div>
        <GlowButton leftIcon={<Plus size={18} />}>
          Add Repository
        </GlowButton>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/20">
              <Shield className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">
                {demoRepos.filter((r) => r.status === "healthy").length}
              </div>
              <div className="text-xs text-white/50">Healthy</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-yellow-500/20">
              <AlertTriangle className="h-5 w-5 text-yellow-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">
                {demoRepos.filter((r) => r.status === "warning").length}
              </div>
              <div className="text-xs text-white/50">Warning</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-500/20">
              <AlertTriangle className="h-5 w-5 text-red-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">
                {demoRepos.filter((r) => r.status === "critical").length}
              </div>
              <div className="text-xs text-white/50">Critical</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-ngx-violet/20">
              <GitBranch className="h-5 w-5 text-ngx-violet" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">
                {demoRepos.reduce((acc, r) => acc + r.findings.critical + r.findings.high + r.findings.medium + r.findings.low, 0)}
              </div>
              <div className="text-xs text-white/50">Total Findings</div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Repos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {demoRepos.map((repo) => {
          const ProviderIcon = providerIcons[repo.provider];
          const totalFindings =
            repo.findings.critical +
            repo.findings.high +
            repo.findings.medium +
            repo.findings.low;

          return (
            <GlassCard key={repo.id} className="p-0 overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white/5">
                    <ProviderIcon className="h-5 w-5 text-white/60" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{repo.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-white/40">
                      <GitBranch size={12} />
                      {repo.branch}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={cn("text-sm font-medium", statusColors[repo.status])}>
                    {repo.status}
                  </span>
                  <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                    <Settings className="h-4 w-4 text-white/40" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <div className="flex items-center gap-6">
                  {/* Score */}
                  <ScoreGauge
                    score={repo.score}
                    size="sm"
                    showLabel={false}
                  />

                  {/* Findings */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/60">{totalFindings} findings</span>
                      <span className="flex items-center gap-1 text-white/40">
                        <Clock size={12} />
                        {formatDate(repo.lastScan)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {repo.findings.critical > 0 && (
                        <div className="flex items-center gap-1.5">
                          <SeverityDot severity="critical" size="sm" />
                          <span className="text-sm text-white/70">{repo.findings.critical}</span>
                        </div>
                      )}
                      {repo.findings.high > 0 && (
                        <div className="flex items-center gap-1.5">
                          <SeverityDot severity="high" size="sm" />
                          <span className="text-sm text-white/70">{repo.findings.high}</span>
                        </div>
                      )}
                      {repo.findings.medium > 0 && (
                        <div className="flex items-center gap-1.5">
                          <SeverityDot severity="medium" size="sm" />
                          <span className="text-sm text-white/70">{repo.findings.medium}</span>
                        </div>
                      )}
                      {repo.findings.low > 0 && (
                        <div className="flex items-center gap-1.5">
                          <SeverityDot severity="low" size="sm" />
                          <span className="text-sm text-white/70">{repo.findings.low}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                  <GlowButton variant="secondary" size="sm" className="flex-1" leftIcon={<RefreshCw size={14} />}>
                    Rescan
                  </GlowButton>
                  <GlowButton variant="ghost" size="sm" className="flex-1" leftIcon={<ExternalLink size={14} />}>
                    View Details
                  </GlowButton>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Empty State */}
      {demoRepos.length === 0 && (
        <GlassCard className="flex flex-col items-center justify-center py-16">
          <GitBranch className="h-16 w-16 text-white/20 mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No repositories connected</h3>
          <p className="text-white/50 mb-6">Connect your first repository to start scanning</p>
          <GlowButton leftIcon={<Plus size={18} />}>
            Add Repository
          </GlowButton>
        </GlassCard>
      )}
    </div>
  );
}
