import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Type exports for database tables
export type Scan = {
  id: string;
  type: "full" | "security" | "quality" | "deps" | "docs" | "health" | "quick";
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  repositories: string[];
  agents_invoked: string[];
  findings_count: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  started_at: string;
  completed_at: string | null;
  duration_ms: number | null;
  created_at: string;
};

export type Finding = {
  id: string;
  scan_id: string;
  finding_id: string;
  agent_id: string;
  severity: "critical" | "high" | "medium" | "low";
  category: string;
  repository: string;
  file_path: string | null;
  line_number: number | null;
  title: string;
  description: string;
  evidence: string | null;
  remediation: string | null;
  status: "open" | "resolved" | "ignored" | "false_positive" | "in_progress";
  created_at: string;
  updated_at: string;
};

export type Report = {
  id: string;
  scan_id: string;
  type: "daily" | "weekly" | "pr" | "critical" | "custom";
  title: string;
  summary: string;
  scores: Record<string, number | string>;
  findings_summary: Record<string, number>;
  recommendations: string[];
  created_at: string;
};

export type Repo = {
  id: string;
  github_id: number;
  name: string;
  full_name: string;
  url: string;
  default_branch: string;
  is_active: boolean;
  priority: "high" | "medium" | "low";
  last_scan_at: string | null;
  health_score: number;
  security_score: number;
  quality_score: number;
  created_at: string;
  updated_at: string;
};
