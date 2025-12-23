/**
 * Database types for NGX SENTINEL
 *
 * Generated from Supabase schema.
 * Run `pnpm supabase gen types typescript` to regenerate.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      sentinel_scans: {
        Row: {
          id: string;
          scan_type: "full" | "security" | "quality" | "deps" | "docs" | "health" | "quick";
          status: "pending" | "running" | "completed" | "failed" | "cancelled";
          triggered_by: string;
          started_at: string | null;
          completed_at: string | null;
          duration_seconds: number | null;
          total_findings: number;
          critical_findings: number;
          high_findings: number;
          medium_findings: number;
          low_findings: number;
          agents_run: string[];
          agent_results: Json | null;
          error: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          scan_type?: "full" | "security" | "quality" | "deps" | "docs" | "health" | "quick";
          status?: "pending" | "running" | "completed" | "failed" | "cancelled";
          triggered_by?: string;
          started_at?: string | null;
          completed_at?: string | null;
          duration_seconds?: number | null;
          total_findings?: number;
          critical_findings?: number;
          high_findings?: number;
          medium_findings?: number;
          low_findings?: number;
          agents_run?: string[];
          agent_results?: Json | null;
          error?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          scan_type?: "full" | "security" | "quality" | "deps" | "docs" | "health" | "quick";
          status?: "pending" | "running" | "completed" | "failed" | "cancelled";
          triggered_by?: string;
          started_at?: string | null;
          completed_at?: string | null;
          duration_seconds?: number | null;
          total_findings?: number;
          critical_findings?: number;
          high_findings?: number;
          medium_findings?: number;
          low_findings?: number;
          agents_run?: string[];
          agent_results?: Json | null;
          error?: string | null;
          updated_at?: string;
        };
      };
      sentinel_findings: {
        Row: {
          id: string;
          scan_id: string;
          repo_id: string;
          agent_id: string;
          title: string;
          description: string;
          severity: "critical" | "high" | "medium" | "low";
          status: "open" | "in_progress" | "resolved" | "dismissed";
          category: string;
          file_path: string | null;
          line_number: number | null;
          code_snippet: string | null;
          recommendation: string | null;
          assigned_to: string | null;
          notes: string | null;
          metadata: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          scan_id: string;
          repo_id: string;
          agent_id: string;
          title: string;
          description: string;
          severity: "critical" | "high" | "medium" | "low";
          status?: "open" | "in_progress" | "resolved" | "dismissed";
          category: string;
          file_path?: string | null;
          line_number?: number | null;
          code_snippet?: string | null;
          recommendation?: string | null;
          assigned_to?: string | null;
          notes?: string | null;
          metadata?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          scan_id?: string;
          repo_id?: string;
          agent_id?: string;
          title?: string;
          description?: string;
          severity?: "critical" | "high" | "medium" | "low";
          status?: "open" | "in_progress" | "resolved" | "dismissed";
          category?: string;
          file_path?: string | null;
          line_number?: number | null;
          code_snippet?: string | null;
          recommendation?: string | null;
          assigned_to?: string | null;
          notes?: string | null;
          metadata?: Json | null;
          updated_at?: string;
        };
      };
      sentinel_reports: {
        Row: {
          id: string;
          scan_id: string;
          report_type: "daily" | "weekly" | "pr" | "critical";
          title: string;
          summary: Json;
          content: Json | null;
          markdown: string | null;
          delivery_status: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          scan_id: string;
          report_type: "daily" | "weekly" | "pr" | "critical";
          title: string;
          summary: Json;
          content?: Json | null;
          markdown?: string | null;
          delivery_status?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          scan_id?: string;
          report_type?: "daily" | "weekly" | "pr" | "critical";
          title?: string;
          summary?: Json;
          content?: Json | null;
          markdown?: string | null;
          delivery_status?: Json;
          updated_at?: string;
        };
      };
      sentinel_repos: {
        Row: {
          id: string;
          github_id: number;
          name: string;
          full_name: string;
          url: string;
          branch: string;
          status: "active" | "paused" | "disconnected" | "error";
          auto_scan: boolean;
          health_score: number;
          last_scan_at: string | null;
          last_scan_id: string | null;
          open_findings: number;
          critical_findings: number;
          installation_id: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          github_id: number;
          name: string;
          full_name: string;
          url: string;
          branch?: string;
          status?: "active" | "paused" | "disconnected" | "error";
          auto_scan?: boolean;
          health_score?: number;
          last_scan_at?: string | null;
          last_scan_id?: string | null;
          open_findings?: number;
          critical_findings?: number;
          installation_id?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          github_id?: number;
          name?: string;
          full_name?: string;
          url?: string;
          branch?: string;
          status?: "active" | "paused" | "disconnected" | "error";
          auto_scan?: boolean;
          health_score?: number;
          last_scan_at?: string | null;
          last_scan_id?: string | null;
          open_findings?: number;
          critical_findings?: number;
          installation_id?: number | null;
          updated_at?: string;
        };
      };
      sentinel_config: {
        Row: {
          id: string;
          key: string;
          value: Json;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          value: Json;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: Json;
          description?: string | null;
          updated_at?: string;
        };
      };
      sentinel_audit_logs: {
        Row: {
          id: string;
          scan_id: string | null;
          agent_id: string | null;
          action: string;
          tool_name: string | null;
          tool_input: Json | null;
          result_summary: string | null;
          duration_ms: number | null;
          error: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          scan_id?: string | null;
          agent_id?: string | null;
          action: string;
          tool_name?: string | null;
          tool_input?: Json | null;
          result_summary?: string | null;
          duration_ms?: number | null;
          error?: string | null;
          created_at?: string;
        };
        Update: never;
      };
    };
    Views: {
      sentinel_dashboard_summary: {
        Row: {
          total_repos: number | null;
          active_repos: number | null;
          total_findings: number | null;
          open_findings: number | null;
          critical_findings: number | null;
          scans_last_24h: number | null;
          avg_health_score: number | null;
        };
      };
    };
    Functions: Record<string, never>;
    Enums: {
      scan_type: "full" | "security" | "quality" | "deps" | "docs" | "health" | "quick";
      scan_status: "pending" | "running" | "completed" | "failed" | "cancelled";
      finding_severity: "critical" | "high" | "medium" | "low";
      finding_status: "open" | "in_progress" | "resolved" | "dismissed";
      report_type: "daily" | "weekly" | "pr" | "critical";
      repo_status: "active" | "paused" | "disconnected" | "error";
    };
  };
};

// Helper types
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type Enums<T extends keyof Database["public"]["Enums"]> =
  Database["public"]["Enums"][T];
