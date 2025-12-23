"use client";

import { useState } from "react";
import {
  GlassCard,
  GlassCardContent,
  GlassCardHeader,
  GlassCardTitle,
} from "@/components/ngx/glass-card";
import { SeverityBadge, SeverityDot } from "@/components/ngx/severity-badge";
import { AgentAvatar } from "@/components/ngx/agent-avatar";
import { GlowButton } from "@/components/ngx/glow-button";
import {
  Search,
  Filter,
  Clock,
  FileCode,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type Severity = "critical" | "high" | "medium" | "low";
type AgentName = "guardian" | "auditor" | "watcher" | "scribe" | "pulse" | "reporter";

interface Finding {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  agent: AgentName;
  file: string;
  line?: number;
  createdAt: string;
  status: "open" | "resolved" | "ignored";
  cwe?: string;
  recommendation?: string;
}

// Demo data
const demoFindings: Finding[] = [
  {
    id: "1",
    title: "Hardcoded API key in config.js",
    description: "A hardcoded API key was found in the source code. This exposes sensitive credentials that could be exploited by attackers.",
    severity: "critical",
    agent: "guardian",
    file: "src/config.js",
    line: 42,
    createdAt: "2024-01-15T10:30:00Z",
    status: "open",
    cwe: "CWE-798",
    recommendation: "Move the API key to environment variables and use a secrets manager for production deployments.",
  },
  {
    id: "2",
    title: "SQL injection vulnerability in userController",
    description: "User input is directly concatenated into SQL query without proper sanitization, allowing potential SQL injection attacks.",
    severity: "critical",
    agent: "auditor",
    file: "src/controllers/user.ts",
    line: 156,
    createdAt: "2024-01-15T10:30:00Z",
    status: "open",
    cwe: "CWE-89",
    recommendation: "Use parameterized queries or an ORM to prevent SQL injection. Never concatenate user input directly into SQL statements.",
  },
  {
    id: "3",
    title: "Outdated dependency: lodash@4.17.15",
    description: "The lodash package is outdated and has known security vulnerabilities including prototype pollution.",
    severity: "high",
    agent: "watcher",
    file: "package.json",
    createdAt: "2024-01-15T10:30:00Z",
    status: "open",
    cwe: "CWE-1035",
    recommendation: "Update lodash to the latest version (4.17.21 or higher) to patch known vulnerabilities.",
  },
  {
    id: "4",
    title: "Missing HTTPS redirect in nginx.conf",
    description: "HTTP traffic is not being redirected to HTTPS, allowing potential man-in-the-middle attacks.",
    severity: "high",
    agent: "scribe",
    file: "nginx.conf",
    line: 15,
    createdAt: "2024-01-15T10:30:00Z",
    status: "open",
    recommendation: "Add a server block that redirects all HTTP (port 80) traffic to HTTPS (port 443).",
  },
  {
    id: "5",
    title: "Debug mode enabled in production",
    description: "The application is running in debug mode which exposes sensitive information and stack traces.",
    severity: "medium",
    agent: "scribe",
    file: ".env.production",
    line: 3,
    createdAt: "2024-01-15T10:30:00Z",
    status: "open",
    recommendation: "Set DEBUG=false in production environment variables.",
  },
  {
    id: "6",
    title: "Cross-site scripting (XSS) in comment field",
    description: "User comments are rendered without proper HTML escaping, enabling XSS attacks.",
    severity: "high",
    agent: "auditor",
    file: "src/components/Comments.tsx",
    line: 78,
    createdAt: "2024-01-15T10:30:00Z",
    status: "open",
    cwe: "CWE-79",
    recommendation: "Use React's built-in escaping or a library like DOMPurify to sanitize user input before rendering.",
  },
  {
    id: "7",
    title: "Weak password hashing algorithm",
    description: "MD5 is being used for password hashing which is cryptographically weak.",
    severity: "high",
    agent: "auditor",
    file: "src/utils/auth.ts",
    line: 23,
    createdAt: "2024-01-15T10:30:00Z",
    status: "resolved",
    cwe: "CWE-328",
    recommendation: "Use bcrypt or Argon2 for password hashing with appropriate cost factors.",
  },
  {
    id: "8",
    title: "Exposed .git directory",
    description: "The .git directory is accessible from the web server, potentially exposing source code.",
    severity: "medium",
    agent: "scribe",
    file: ".htaccess",
    createdAt: "2024-01-15T10:30:00Z",
    status: "open",
    recommendation: "Add rules to block access to .git directories in your web server configuration.",
  },
];

const severityFilters: Severity[] = ["critical", "high", "medium", "low"];
const agentFilters: AgentName[] = ["guardian", "auditor", "watcher", "scribe", "pulse", "reporter"];
const statusFilters = ["open", "resolved", "ignored"] as const;

export default function FindingsPage() {
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");
  const [agentFilter, setAgentFilter] = useState<AgentName | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"open" | "resolved" | "ignored" | "all">("all");
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);

  const filteredFindings = demoFindings.filter((finding) => {
    if (search && !finding.title.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (severityFilter !== "all" && finding.severity !== severityFilter) {
      return false;
    }
    if (agentFilter !== "all" && finding.agent !== agentFilter) {
      return false;
    }
    if (statusFilter !== "all" && finding.status !== statusFilter) {
      return false;
    }
    return true;
  });

  const severityCounts = {
    critical: demoFindings.filter((f) => f.severity === "critical").length,
    high: demoFindings.filter((f) => f.severity === "high").length,
    medium: demoFindings.filter((f) => f.severity === "medium").length,
    low: demoFindings.filter((f) => f.severity === "low").length,
  };

  return (
    <div className="space-y-6 p-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Security Findings
        </h1>
        <p className="text-white/50 mt-1">
          {demoFindings.length} total findings across all scans
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        {severityFilters.map((severity) => (
          <button
            key={severity}
            onClick={() => setSeverityFilter(severityFilter === severity ? "all" : severity)}
            className={cn(
              "p-4 rounded-xl border transition-all text-left",
              severityFilter === severity
                ? "bg-ngx-violet/20 border-ngx-violet/50"
                : "bg-white/5 border-white/5 hover:bg-white/10"
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <SeverityDot severity={severity} />
              <span className="text-2xl font-bold text-white">
                {severityCounts[severity]}
              </span>
            </div>
            <span className="text-sm text-white/60 capitalize">{severity}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <input
              type="text"
              placeholder="Search findings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-ngx-violet/50 transition-colors"
            />
          </div>

          {/* Agent Filter */}
          <select
            value={agentFilter}
            onChange={(e) => setAgentFilter(e.target.value as AgentName | "all")}
            className="h-10 px-4 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-ngx-violet/50 transition-colors cursor-pointer"
          >
            <option value="all">All Agents</option>
            {agentFilters.map((agent) => (
              <option key={agent} value={agent}>
                {agent.charAt(0).toUpperCase() + agent.slice(1)}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="h-10 px-4 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-ngx-violet/50 transition-colors cursor-pointer"
          >
            <option value="all">All Status</option>
            {statusFilters.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          {(severityFilter !== "all" || agentFilter !== "all" || statusFilter !== "all" || search) && (
            <GlowButton
              variant="ghost"
              size="sm"
              onClick={() => {
                setSeverityFilter("all");
                setAgentFilter("all");
                setStatusFilter("all");
                setSearch("");
              }}
            >
              Clear filters
            </GlowButton>
          )}
        </div>
      </GlassCard>

      {/* Findings Table */}
      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="ngx-table">
            <thead>
              <tr>
                <th>Severity</th>
                <th>Finding</th>
                <th>Agent</th>
                <th>File</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredFindings.map((finding) => (
                <tr
                  key={finding.id}
                  onClick={() => setSelectedFinding(finding)}
                  className="cursor-pointer"
                >
                  <td>
                    <SeverityBadge severity={finding.severity} size="sm" />
                  </td>
                  <td>
                    <div className="font-medium text-white">{finding.title}</div>
                    {finding.cwe && (
                      <div className="text-xs text-white/40 mt-1">{finding.cwe}</div>
                    )}
                  </td>
                  <td>
                    <AgentAvatar agent={finding.agent} size="sm" showName />
                  </td>
                  <td>
                    <div className="flex items-center gap-2 font-mono text-sm">
                      <FileCode className="h-4 w-4 text-white/40" />
                      <span className="text-white/70">{finding.file}</span>
                      {finding.line && (
                        <span className="text-white/40">:{finding.line}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span
                      className={cn(
                        "px-2 py-1 rounded-lg text-xs font-medium",
                        finding.status === "open" && "bg-red-500/20 text-red-400",
                        finding.status === "resolved" && "bg-green-500/20 text-green-400",
                        finding.status === "ignored" && "bg-white/10 text-white/50"
                      )}
                    >
                      {finding.status}
                    </span>
                  </td>
                  <td>
                    <ChevronRight className="h-4 w-4 text-white/40" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredFindings.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-white/40">
            <Filter className="h-12 w-12 mb-4" />
            <p>No findings match your filters</p>
          </div>
        )}
      </GlassCard>

      {/* Finding Detail Sheet */}
      <Sheet open={!!selectedFinding} onOpenChange={() => setSelectedFinding(null)}>
        <SheetContent className="glass-card border-white/10 bg-[rgba(10,10,10,0.95)] w-[500px]">
          {selectedFinding && (
            <>
              <SheetHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <SeverityBadge severity={selectedFinding.severity} className="mb-3" />
                    <SheetTitle className="text-xl text-white">
                      {selectedFinding.title}
                    </SheetTitle>
                  </div>
                </div>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                {/* Description */}
                <div>
                  <h4 className="text-sm font-medium text-white/60 mb-2">Description</h4>
                  <p className="text-white/80">{selectedFinding.description}</p>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white/5">
                    <span className="text-xs text-white/40">Agent</span>
                    <div className="mt-2">
                      <AgentAvatar agent={selectedFinding.agent} size="sm" showName />
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5">
                    <span className="text-xs text-white/40">Location</span>
                    <div className="mt-2 font-mono text-sm text-white/80">
                      {selectedFinding.file}
                      {selectedFinding.line && `:${selectedFinding.line}`}
                    </div>
                  </div>
                </div>

                {/* CWE */}
                {selectedFinding.cwe && (
                  <div className="p-4 rounded-xl bg-white/5">
                    <span className="text-xs text-white/40">CWE Reference</span>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-white/80">{selectedFinding.cwe}</span>
                      <a
                        href={`https://cwe.mitre.org/data/definitions/${selectedFinding.cwe.replace("CWE-", "")}.html`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-ngx-violet hover:text-ngx-violet-hover"
                      >
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                )}

                {/* Recommendation */}
                {selectedFinding.recommendation && (
                  <div className="p-4 rounded-xl bg-ngx-violet/10 border border-ngx-violet/20">
                    <span className="text-xs text-ngx-violet">Recommendation</span>
                    <p className="mt-2 text-white/80">{selectedFinding.recommendation}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <GlowButton variant="secondary" className="flex-1">
                    Mark Resolved
                  </GlowButton>
                  <GlowButton className="flex-1">
                    View in Code
                  </GlowButton>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
