"use client";

import { useState } from "react";
import {
  GlassCard,
  GlassCardContent,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardDescription,
} from "@/components/ngx/glass-card";
import { GlowButton } from "@/components/ngx/glow-button";
import { AgentAvatar } from "@/components/ngx/agent-avatar";
import {
  Key,
  Webhook,
  Bell,
  Shield,
  Save,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Check,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

type AgentName = "guardian" | "auditor" | "watcher" | "scribe" | "pulse" | "reporter";

interface WebhookItem {
  id: string;
  name: string;
  url: string;
  events: string[];
  active: boolean;
}

// Demo data
const demoWebhooks: WebhookItem[] = [
  {
    id: "1",
    name: "Slack Notifications",
    url: "https://hooks.slack.com/services/xxx",
    events: ["scan_complete", "critical_finding"],
    active: true,
  },
  {
    id: "2",
    name: "PagerDuty Alerts",
    url: "https://events.pagerduty.com/xxx",
    events: ["critical_finding"],
    active: true,
  },
];

const agentSettings: { agent: AgentName; enabled: boolean; description: string }[] = [
  { agent: "guardian", enabled: true, description: "Secret & leak detection" },
  { agent: "auditor", enabled: true, description: "Static code analysis" },
  { agent: "watcher", enabled: true, description: "Dependency scanner" },
  { agent: "scribe", enabled: true, description: "Config auditor" },
  { agent: "pulse", enabled: false, description: "Runtime monitor" },
  { agent: "reporter", enabled: true, description: "Report generator" },
];

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("sk-ant-api03-xxx...xxx");
  const [showApiKey, setShowApiKey] = useState(false);
  const [agents, setAgents] = useState(agentSettings);
  const [webhooks] = useState(demoWebhooks);
  const [notifications, setNotifications] = useState({
    email: true,
    slack: true,
    critical: true,
    high: true,
    medium: false,
    low: false,
  });

  const toggleAgent = (agentName: AgentName) => {
    setAgents((prev) =>
      prev.map((a) =>
        a.agent === agentName ? { ...a, enabled: !a.enabled } : a
      )
    );
  };

  return (
    <div className="space-y-6 p-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Settings
        </h1>
        <p className="text-white/50 mt-1">
          Configure NGX SENTINEL behavior and integrations
        </p>
      </div>

      {/* API Configuration */}
      <GlassCard>
        <GlassCardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-ngx-violet/20">
              <Key className="h-5 w-5 text-ngx-violet" />
            </div>
            <div>
              <GlassCardTitle>API Configuration</GlassCardTitle>
              <GlassCardDescription>
                Manage your Anthropic API key for Claude agents
              </GlassCardDescription>
            </div>
          </div>
        </GlassCardHeader>
        <GlassCardContent>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                Anthropic API Key
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="w-full h-10 px-4 rounded-xl bg-white/5 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-ngx-violet/50 transition-colors"
                    placeholder="sk-ant-api03-..."
                  />
                  <button
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                  >
                    {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <GlowButton leftIcon={<Save size={16} />}>Save</GlowButton>
              </div>
              <p className="text-xs text-white/40 mt-2">
                Your API key is encrypted and stored securely.{" "}
                <a
                  href="https://console.anthropic.com/settings/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ngx-violet hover:text-ngx-violet-hover inline-flex items-center gap-1"
                >
                  Get your key
                  <ExternalLink size={10} />
                </a>
              </p>
            </div>
          </div>
        </GlassCardContent>
      </GlassCard>

      {/* Agent Configuration */}
      <GlassCard>
        <GlassCardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-ngx-violet/20">
              <Shield className="h-5 w-5 text-ngx-violet" />
            </div>
            <div>
              <GlassCardTitle>Agent Configuration</GlassCardTitle>
              <GlassCardDescription>
                Enable or disable individual security agents
              </GlassCardDescription>
            </div>
          </div>
        </GlassCardHeader>
        <GlassCardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {agents.map((agent) => (
              <button
                key={agent.agent}
                onClick={() => toggleAgent(agent.agent)}
                className={cn(
                  "flex items-center justify-between p-4 rounded-xl border transition-all text-left",
                  agent.enabled
                    ? "bg-ngx-violet/10 border-ngx-violet/30"
                    : "bg-white/5 border-white/10 opacity-60"
                )}
              >
                <div className="flex items-center gap-3">
                  <AgentAvatar agent={agent.agent} size="sm" />
                  <div>
                    <div className="font-medium text-white capitalize">
                      {agent.agent}
                    </div>
                    <div className="text-xs text-white/50">{agent.description}</div>
                  </div>
                </div>
                <div
                  className={cn(
                    "w-10 h-6 rounded-full transition-colors relative",
                    agent.enabled ? "bg-ngx-violet" : "bg-white/20"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
                      agent.enabled ? "translate-x-5" : "translate-x-1"
                    )}
                  />
                </div>
              </button>
            ))}
          </div>
        </GlassCardContent>
      </GlassCard>

      {/* Notifications */}
      <GlassCard>
        <GlassCardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-ngx-violet/20">
              <Bell className="h-5 w-5 text-ngx-violet" />
            </div>
            <div>
              <GlassCardTitle>Notifications</GlassCardTitle>
              <GlassCardDescription>
                Configure when and how you receive alerts
              </GlassCardDescription>
            </div>
          </div>
        </GlassCardHeader>
        <GlassCardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center justify-between p-4 rounded-xl bg-white/5 cursor-pointer">
                <span className="text-white">Email notifications</span>
                <input
                  type="checkbox"
                  checked={notifications.email}
                  onChange={(e) =>
                    setNotifications({ ...notifications, email: e.target.checked })
                  }
                  className="sr-only"
                />
                <div
                  className={cn(
                    "w-10 h-6 rounded-full transition-colors relative",
                    notifications.email ? "bg-ngx-violet" : "bg-white/20"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
                      notifications.email ? "translate-x-5" : "translate-x-1"
                    )}
                  />
                </div>
              </label>

              <label className="flex items-center justify-between p-4 rounded-xl bg-white/5 cursor-pointer">
                <span className="text-white">Slack notifications</span>
                <input
                  type="checkbox"
                  checked={notifications.slack}
                  onChange={(e) =>
                    setNotifications({ ...notifications, slack: e.target.checked })
                  }
                  className="sr-only"
                />
                <div
                  className={cn(
                    "w-10 h-6 rounded-full transition-colors relative",
                    notifications.slack ? "bg-ngx-violet" : "bg-white/20"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
                      notifications.slack ? "translate-x-5" : "translate-x-1"
                    )}
                  />
                </div>
              </label>
            </div>

            <div className="border-t border-white/5 pt-4">
              <h4 className="text-sm font-medium text-white/60 mb-3">
                Notify on severity
              </h4>
              <div className="flex gap-2">
                {(["critical", "high", "medium", "low"] as const).map((severity) => (
                  <button
                    key={severity}
                    onClick={() =>
                      setNotifications({
                        ...notifications,
                        [severity]: !notifications[severity],
                      })
                    }
                    className={cn(
                      "px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize",
                      notifications[severity]
                        ? "bg-ngx-violet text-white"
                        : "bg-white/5 text-white/60 hover:bg-white/10"
                    )}
                  >
                    {severity}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </GlassCardContent>
      </GlassCard>

      {/* Webhooks */}
      <GlassCard>
        <GlassCardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-ngx-violet/20">
              <Webhook className="h-5 w-5 text-ngx-violet" />
            </div>
            <div>
              <GlassCardTitle>Webhooks</GlassCardTitle>
              <GlassCardDescription>
                Send scan results to external services
              </GlassCardDescription>
            </div>
          </div>
          <GlowButton size="sm" leftIcon={<Plus size={14} />}>
            Add Webhook
          </GlowButton>
        </GlassCardHeader>
        <GlassCardContent>
          <div className="space-y-3">
            {webhooks.map((webhook) => (
              <div
                key={webhook.id}
                className="flex items-center justify-between p-4 rounded-xl bg-white/5"
              >
                <div>
                  <div className="font-medium text-white">{webhook.name}</div>
                  <div className="text-sm text-white/40 font-mono mt-1">
                    {webhook.url.substring(0, 40)}...
                  </div>
                  <div className="flex gap-2 mt-2">
                    {webhook.events.map((event) => (
                      <span
                        key={event}
                        className="px-2 py-0.5 rounded bg-white/10 text-xs text-white/60"
                      >
                        {event}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "flex items-center gap-1 px-2 py-1 rounded-lg text-xs",
                      webhook.active
                        ? "bg-green-500/20 text-green-400"
                        : "bg-white/10 text-white/50"
                    )}
                  >
                    {webhook.active && <Check size={12} />}
                    {webhook.active ? "Active" : "Inactive"}
                  </div>
                  <button className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-red-400 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}

            {webhooks.length === 0 && (
              <div className="text-center py-8 text-white/40">
                No webhooks configured
              </div>
            )}
          </div>
        </GlassCardContent>
      </GlassCard>
    </div>
  );
}
