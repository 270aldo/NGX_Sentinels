"use client";

import { useState, useCallback, useRef } from "react";

export type ScanStatus = "idle" | "connecting" | "scanning" | "completed" | "error";

export type AgentStatus = "idle" | "running" | "completed" | "error";

export interface AgentState {
  name: string;
  status: AgentStatus;
  progress?: number;
  message?: string;
  findings?: number;
  startedAt?: Date;
  completedAt?: Date;
}

export interface ScanMessage {
  type: string;
  agent?: string;
  message?: string;
  progress?: number;
  result?: unknown;
  error?: string;
  duration_ms?: number;
  findings_count?: number;
}

export interface ScanState {
  status: ScanStatus;
  scanId?: string;
  agents: Record<string, AgentState>;
  messages: ScanMessage[];
  totalFindings: number;
  progress: number;
  error?: string;
  startedAt?: Date;
  completedAt?: Date;
  durationMs?: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const AGENT_ORDER = ["guardian", "auditor", "watcher", "scribe", "pulse", "reporter"];

export function useSSEScan() {
  const [state, setState] = useState<ScanState>({
    status: "idle",
    agents: {},
    messages: [],
    totalFindings: 0,
    progress: 0,
  });

  const eventSourceRef = useRef<EventSource | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const startScan = useCallback(async (scanType: string = "full_security_scan") => {
    // Reset state
    setState({
      status: "connecting",
      agents: Object.fromEntries(
        AGENT_ORDER.map((name) => [name, { name, status: "idle" as AgentStatus }])
      ),
      messages: [],
      totalFindings: 0,
      progress: 0,
      startedAt: new Date(),
    });

    // Close any existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    try {
      // Start scan via POST first to get proper SSE stream
      abortControllerRef.current = new AbortController();

      const response = await fetch(`${API_URL}/api/v1/scan/start/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          scan_type: scanType,
          triggered_by: "dashboard",
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      setState((prev) => ({ ...prev, status: "scanning" }));

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Process complete SSE messages
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6)) as ScanMessage;
              processMessage(data);
            } catch {
              console.warn("Failed to parse SSE message:", line);
            }
          }
        }
      }

      setState((prev) => ({
        ...prev,
        status: "completed",
        completedAt: new Date(),
      }));
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        setState((prev) => ({ ...prev, status: "idle" }));
        return;
      }

      setState((prev) => ({
        ...prev,
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
      }));
    }
  }, []);

  const processMessage = useCallback((message: ScanMessage) => {
    setState((prev) => {
      const newState = { ...prev };
      newState.messages = [...prev.messages, message];

      switch (message.type) {
        case "scan_started":
          newState.scanId = message.message;
          break;

        case "agent_start":
          if (message.agent) {
            newState.agents = {
              ...prev.agents,
              [message.agent]: {
                ...prev.agents[message.agent],
                name: message.agent,
                status: "running",
                message: message.message,
                startedAt: new Date(),
              },
            };
          }
          break;

        case "progress":
          if (message.agent) {
            newState.agents = {
              ...prev.agents,
              [message.agent]: {
                ...prev.agents[message.agent],
                progress: message.progress,
                message: message.message,
              },
            };
          }
          break;

        case "subagent_complete":
          if (message.agent) {
            const findingsCount = message.findings_count || 0;
            newState.agents = {
              ...prev.agents,
              [message.agent]: {
                ...prev.agents[message.agent],
                status: "completed",
                completedAt: new Date(),
                findings: findingsCount,
              },
            };
            newState.totalFindings = prev.totalFindings + findingsCount;
          }
          break;

        case "agent_error":
          if (message.agent) {
            newState.agents = {
              ...prev.agents,
              [message.agent]: {
                ...prev.agents[message.agent],
                status: "error",
                message: message.error,
              },
            };
          }
          break;

        case "scan_completed":
          newState.status = "completed";
          newState.durationMs = message.duration_ms;
          newState.completedAt = new Date();
          break;

        case "scan_error":
          newState.status = "error";
          newState.error = message.error;
          break;
      }

      // Calculate overall progress
      const agentList = Object.values(newState.agents);
      const completedAgents = agentList.filter((a) => a.status === "completed").length;
      const runningAgents = agentList.filter((a) => a.status === "running");
      const runningProgress = runningAgents.reduce((sum, a) => sum + (a.progress || 50), 0);

      newState.progress = Math.round(
        ((completedAgents * 100 + runningProgress) / (agentList.length * 100)) * 100
      );

      return newState;
    });
  }, []);

  const cancelScan = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
    setState((prev) => ({ ...prev, status: "idle" }));
  }, []);

  const reset = useCallback(() => {
    cancelScan();
    setState({
      status: "idle",
      agents: {},
      messages: [],
      totalFindings: 0,
      progress: 0,
    });
  }, [cancelScan]);

  return {
    ...state,
    startScan,
    cancelScan,
    reset,
    isScanning: state.status === "scanning" || state.status === "connecting",
    isCompleted: state.status === "completed",
    hasError: state.status === "error",
  };
}
