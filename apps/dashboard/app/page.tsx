"use client";

import {
  GlassCard,
  GlassCardContent,
  GlassCardHeader,
  GlassCardTitle,
} from "@/components/ngx/glass-card";
import { ScoreGauge } from "@/components/ngx/score-gauge";
import { SeverityBadge, SeverityDot } from "@/components/ngx/severity-badge";
import { AgentAvatar, AgentList } from "@/components/ngx/agent-avatar";
import { ScanTriggerButton } from "@/components/scan/scan-trigger-button";
import {
  AlertTriangle,
  Shield,
  Clock,
  TrendingUp,
  ChevronRight,
  FileCode,
  Lock,
  Package,
  Settings2,
} from "lucide-react";
import Link from "next/link";

// Demo data - in production, fetch from API
const demoStats = {
  score: 72,
  totalFindings: 23,
  criticalFindings: 2,
  highFindings: 5,
  mediumFindings: 10,
  lowFindings: 6,
  lastScan: "2 hours ago",
  trend: "+5%",
};

const recentFindings = [
  {
    id: "1",
    title: "Hardcoded API key in config.js",
    severity: "critical" as const,
    agent: "guardian" as const,
    file: "src/config.js",
    time: "2h ago",
  },
  {
    id: "2",
    title: "SQL injection vulnerability in userController",
    severity: "critical" as const,
    agent: "auditor" as const,
    file: "src/controllers/user.ts",
    time: "2h ago",
  },
  {
    id: "3",
    title: "Outdated dependency: lodash@4.17.15",
    severity: "high" as const,
    agent: "watcher" as const,
    file: "package.json",
    time: "2h ago",
  },
  {
    id: "4",
    title: "Missing HTTPS redirect in nginx.conf",
    severity: "high" as const,
    agent: "scribe" as const,
    file: "nginx.conf",
    time: "2h ago",
  },
  {
    id: "5",
    title: "Debug mode enabled in production",
    severity: "medium" as const,
    agent: "scribe" as const,
    file: ".env.production",
    time: "2h ago",
  },
];

const agentStats = [
  { agent: "guardian" as const, findings: 5, icon: Lock },
  { agent: "auditor" as const, findings: 8, icon: FileCode },
  { agent: "watcher" as const, findings: 6, icon: Package },
  { agent: "scribe" as const, findings: 4, icon: Settings2 },
];

export default function OverviewPage() {
  return (
    <div className="space-y-8 p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Security Overview
          </h1>
          <p className="text-white/50 mt-1">
            Last scan: {demoStats.lastScan}
          </p>
        </div>
        <ScanTriggerButton size="lg" />
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Security Score - Large Card */}
        <GlassCard className="lg:col-span-1 flex flex-col items-center justify-center py-8">
          <ScoreGauge
            score={demoStats.score}
            size="lg"
            label="Security Score"
          />
          <div className="flex items-center gap-2 mt-4 text-green-400">
            <TrendingUp size={16} />
            <span className="text-sm font-medium">{demoStats.trend} from last scan</span>
          </div>
        </GlassCard>

        {/* Stats Cards */}
        <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
          <GlassCard className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-red-500/20">
                <AlertTriangle className="h-5 w-5 text-red-400" />
              </div>
              <span className="text-white/60 text-sm">Critical</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {demoStats.criticalFindings}
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-orange-500/20">
                <AlertTriangle className="h-5 w-5 text-orange-400" />
              </div>
              <span className="text-white/60 text-sm">High</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {demoStats.highFindings}
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-yellow-500/20">
                <AlertTriangle className="h-5 w-5 text-yellow-400" />
              </div>
              <span className="text-white/60 text-sm">Medium</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {demoStats.mediumFindings}
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-green-500/20">
                <Shield className="h-5 w-5 text-green-400" />
              </div>
              <span className="text-white/60 text-sm">Low</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {demoStats.lowFindings}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Agent Overview */}
      <GlassCard>
        <GlassCardHeader className="flex flex-row items-center justify-between pb-4 border-b border-white/5">
          <GlassCardTitle>Agent Performance</GlassCardTitle>
          <AgentList
            agents={["guardian", "auditor", "watcher", "scribe", "pulse", "reporter"]}
            size="sm"
          />
        </GlassCardHeader>
        <GlassCardContent className="pt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {agentStats.map((stat) => (
              <div
                key={stat.agent}
                className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
              >
                <AgentAvatar agent={stat.agent} size="md" />
                <div>
                  <div className="text-lg font-semibold text-white">
                    {stat.findings}
                  </div>
                  <div className="text-xs text-white/50">findings</div>
                </div>
              </div>
            ))}
          </div>
        </GlassCardContent>
      </GlassCard>

      {/* Recent Findings */}
      <GlassCard>
        <GlassCardHeader className="flex flex-row items-center justify-between pb-4 border-b border-white/5">
          <GlassCardTitle>Recent Findings</GlassCardTitle>
          <Link
            href="/findings"
            className="flex items-center gap-1 text-sm text-ngx-violet hover:text-ngx-violet-hover transition-colors"
          >
            View all
            <ChevronRight size={16} />
          </Link>
        </GlassCardHeader>
        <GlassCardContent className="pt-4">
          <div className="space-y-3">
            {recentFindings.map((finding) => (
              <div
                key={finding.id}
                className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-4">
                  <SeverityDot severity={finding.severity} pulse={finding.severity === "critical"} />
                  <div>
                    <div className="font-medium text-white group-hover:text-ngx-violet transition-colors">
                      {finding.title}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-sm text-white/40">
                      <span className="font-mono">{finding.file}</span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {finding.time}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <AgentAvatar agent={finding.agent} size="sm" />
                  <SeverityBadge severity={finding.severity} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </GlassCardContent>
      </GlassCard>
    </div>
  );
}
