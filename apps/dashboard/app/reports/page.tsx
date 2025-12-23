"use client";

import { useState } from "react";
import {
  GlassCard,
  GlassCardContent,
  GlassCardHeader,
  GlassCardTitle,
} from "@/components/ngx/glass-card";
import { GlowButton } from "@/components/ngx/glow-button";
import { AgentList } from "@/components/ngx/agent-avatar";
import { SeverityDot } from "@/components/ngx/severity-badge";
import {
  FileText,
  Download,
  Calendar,
  Clock,
  FileJson,
  FileCode2,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Report {
  id: string;
  name: string;
  type: "full" | "summary" | "executive";
  format: "pdf" | "json" | "markdown";
  createdAt: string;
  scanId: string;
  findings: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  agents: ("guardian" | "auditor" | "watcher" | "scribe" | "pulse" | "reporter")[];
}

// Demo data
const demoReports: Report[] = [
  {
    id: "1",
    name: "Full Security Scan - January 2024",
    type: "full",
    format: "pdf",
    createdAt: "2024-01-15T10:30:00Z",
    scanId: "scan-001",
    findings: { critical: 2, high: 5, medium: 10, low: 6 },
    agents: ["guardian", "auditor", "watcher", "scribe", "pulse", "reporter"],
  },
  {
    id: "2",
    name: "Weekly Summary - Week 2",
    type: "summary",
    format: "markdown",
    createdAt: "2024-01-14T09:00:00Z",
    scanId: "scan-002",
    findings: { critical: 0, high: 3, medium: 8, low: 4 },
    agents: ["guardian", "auditor", "watcher"],
  },
  {
    id: "3",
    name: "Executive Report - Q4 2023",
    type: "executive",
    format: "pdf",
    createdAt: "2024-01-10T14:00:00Z",
    scanId: "scan-003",
    findings: { critical: 5, high: 12, medium: 25, low: 18 },
    agents: ["guardian", "auditor", "watcher", "scribe", "pulse", "reporter"],
  },
  {
    id: "4",
    name: "Dependency Audit Export",
    type: "full",
    format: "json",
    createdAt: "2024-01-08T11:30:00Z",
    scanId: "scan-004",
    findings: { critical: 1, high: 4, medium: 6, low: 2 },
    agents: ["watcher"],
  },
];

const formatIcons = {
  pdf: FileText,
  json: FileJson,
  markdown: FileCode2,
};

const typeLabels = {
  full: "Full Report",
  summary: "Summary",
  executive: "Executive",
};

export default function ReportsPage() {
  const [selectedType, setSelectedType] = useState<"all" | Report["type"]>("all");

  const filteredReports = selectedType === "all"
    ? demoReports
    : demoReports.filter((r) => r.type === selectedType);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6 p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Reports
          </h1>
          <p className="text-white/50 mt-1">
            {demoReports.length} reports generated
          </p>
        </div>
        <GlowButton leftIcon={<Plus size={18} />}>
          Generate Report
        </GlowButton>
      </div>

      {/* Type Filters */}
      <div className="flex gap-2">
        {(["all", "full", "summary", "executive"] as const).map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium transition-all",
              selectedType === type
                ? "bg-ngx-violet text-white"
                : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
            )}
          >
            {type === "all" ? "All Reports" : typeLabels[type]}
          </button>
        ))}
      </div>

      {/* Reports Grid */}
      <div className="grid gap-4">
        {filteredReports.map((report) => {
          const FormatIcon = formatIcons[report.format];
          const totalFindings =
            report.findings.critical +
            report.findings.high +
            report.findings.medium +
            report.findings.low;

          return (
            <GlassCard key={report.id} className="p-0 overflow-hidden">
              <div className="flex items-center">
                {/* Icon */}
                <div className="flex items-center justify-center w-20 h-full min-h-[140px] bg-white/5 border-r border-white/5">
                  <FormatIcon className="h-8 w-8 text-ngx-violet" />
                </div>

                {/* Content */}
                <div className="flex-1 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-white text-lg">
                        {report.name}
                      </h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-white/50">
                        <span className="flex items-center gap-1">
                          <Calendar size={14} />
                          {formatDate(report.createdAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {formatTime(report.createdAt)}
                        </span>
                        <span className="uppercase text-xs px-2 py-0.5 rounded bg-white/10">
                          {report.format}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Findings Summary */}
                      <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5">
                        <span className="text-white/60 text-sm">{totalFindings} findings</span>
                        <div className="flex items-center gap-2">
                          {report.findings.critical > 0 && (
                            <div className="flex items-center gap-1">
                              <SeverityDot severity="critical" size="sm" />
                              <span className="text-xs text-white/50">{report.findings.critical}</span>
                            </div>
                          )}
                          {report.findings.high > 0 && (
                            <div className="flex items-center gap-1">
                              <SeverityDot severity="high" size="sm" />
                              <span className="text-xs text-white/50">{report.findings.high}</span>
                            </div>
                          )}
                          {report.findings.medium > 0 && (
                            <div className="flex items-center gap-1">
                              <SeverityDot severity="medium" size="sm" />
                              <span className="text-xs text-white/50">{report.findings.medium}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <GlowButton variant="secondary" size="sm" leftIcon={<Download size={14} />}>
                        Download
                      </GlowButton>
                    </div>
                  </div>

                  {/* Agents Used */}
                  <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/5">
                    <span className="text-xs text-white/40">Agents:</span>
                    <AgentList agents={report.agents} size="sm" />
                  </div>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {filteredReports.length === 0 && (
        <GlassCard className="flex flex-col items-center justify-center py-16">
          <FileText className="h-16 w-16 text-white/20 mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No reports found</h3>
          <p className="text-white/50 mb-6">Generate a new report from the latest scan</p>
          <GlowButton leftIcon={<Plus size={18} />}>
            Generate Report
          </GlowButton>
        </GlassCard>
      )}
    </div>
  );
}
