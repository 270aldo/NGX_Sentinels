"use client";

import { cn } from "@/lib/utils";
import { useSSEScan } from "@/hooks/use-sse-scan";
import { AgentAvatar } from "@/components/ngx/agent-avatar";
import { GlowButton } from "@/components/ngx/glow-button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { X, CheckCircle, AlertCircle, Loader2, Play, RotateCcw } from "lucide-react";

interface ScanProgressModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scanType?: string;
}

const AGENTS = ["guardian", "auditor", "watcher", "scribe", "pulse", "reporter"] as const;

export function ScanProgressModal({
  open,
  onOpenChange,
  scanType = "full_security_scan",
}: ScanProgressModalProps) {
  const {
    status,
    agents,
    progress,
    totalFindings,
    durationMs,
    error,
    startScan,
    cancelScan,
    reset,
    isScanning,
    isCompleted,
    hasError,
  } = useSSEScan();

  const handleStart = () => {
    startScan(scanType);
  };

  const handleClose = () => {
    if (isScanning) {
      cancelScan();
    }
    reset();
    onOpenChange(false);
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}m`;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="glass-card max-w-2xl border-white/10 bg-[rgba(10,10,10,0.95)]">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-xl font-semibold text-white">
            {isCompleted ? "Scan Complete" : isScanning ? "Scanning..." : "Security Scan"}
          </DialogTitle>
          <button
            onClick={handleClose}
            className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Progress Ring */}
          <div className="flex justify-center">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="8"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke={hasError ? "#ef4444" : isCompleted ? "#22c55e" : "#6D00FF"}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 56}
                  strokeDashoffset={2 * Math.PI * 56 * (1 - progress / 100)}
                  className="transition-all duration-500"
                  style={{
                    filter: `drop-shadow(0 0 10px ${hasError ? "rgba(239,68,68,0.5)" : isCompleted ? "rgba(34,197,94,0.5)" : "rgba(109,0,255,0.5)"})`,
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {isScanning ? (
                  <>
                    <span className="text-3xl font-bold text-white">{progress}%</span>
                    <span className="text-sm text-white/50">scanning</span>
                  </>
                ) : isCompleted ? (
                  <>
                    <CheckCircle className="w-10 h-10 text-green-500 mb-1" />
                    <span className="text-sm text-white/70">Done</span>
                  </>
                ) : hasError ? (
                  <>
                    <AlertCircle className="w-10 h-10 text-red-500 mb-1" />
                    <span className="text-sm text-white/70">Error</span>
                  </>
                ) : (
                  <>
                    <Play className="w-10 h-10 text-ngx-violet mb-1" />
                    <span className="text-sm text-white/70">Ready</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Stats */}
          {(isCompleted || isScanning) && (
            <div className="flex justify-center gap-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{totalFindings}</div>
                <div className="text-xs text-white/50">Findings</div>
              </div>
              {durationMs && (
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{formatDuration(durationMs)}</div>
                  <div className="text-xs text-white/50">Duration</div>
                </div>
              )}
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{AGENTS.length}</div>
                <div className="text-xs text-white/50">Agents</div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {hasError && error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Agents List */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-white/60">Agent Status</h4>
            <div className="grid gap-2">
              {AGENTS.map((agentName) => {
                const agent = agents[agentName];
                const agentStatus = agent?.status || "idle";

                return (
                  <div
                    key={agentName}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-4 py-3 transition-all",
                      "bg-white/5 border border-white/5",
                      agentStatus === "running" && "border-ngx-violet/30 bg-ngx-violet/5",
                      agentStatus === "completed" && "border-green-500/30 bg-green-500/5",
                      agentStatus === "error" && "border-red-500/30 bg-red-500/5"
                    )}
                  >
                    <AgentAvatar
                      agent={agentName}
                      size="sm"
                      showName
                      showStatus
                      status={agentStatus}
                    />

                    <div className="flex items-center gap-3">
                      {agent?.findings !== undefined && agent.findings > 0 && (
                        <span className="text-sm text-white/60">
                          {agent.findings} finding{agent.findings !== 1 ? "s" : ""}
                        </span>
                      )}

                      {agentStatus === "idle" && (
                        <span className="text-xs text-white/40">Waiting</span>
                      )}
                      {agentStatus === "running" && (
                        <Loader2 className="w-4 h-4 text-ngx-violet animate-spin" />
                      )}
                      {agentStatus === "completed" && (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      )}
                      {agentStatus === "error" && (
                        <AlertCircle className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            {status === "idle" && (
              <GlowButton onClick={handleStart} leftIcon={<Play size={18} />}>
                Start Scan
              </GlowButton>
            )}

            {isScanning && (
              <GlowButton variant="secondary" onClick={cancelScan}>
                Cancel
              </GlowButton>
            )}

            {(isCompleted || hasError) && (
              <>
                <GlowButton
                  variant="secondary"
                  onClick={reset}
                  leftIcon={<RotateCcw size={16} />}
                >
                  Scan Again
                </GlowButton>
                <GlowButton onClick={handleClose}>
                  View Results
                </GlowButton>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
