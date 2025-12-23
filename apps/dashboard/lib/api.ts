/**
 * API Client for SENTINEL Backend
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type ScanType = "full" | "security" | "quality" | "deps" | "docs" | "health" | "quick";

interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
  errors?: Array<{ code: string; message: string }>;
}

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Scan endpoints
  scan: {
    start: (type: ScanType, repositories?: string[]) =>
      fetchApi<{ scan_id: string }>("/api/v1/scan/start", {
        method: "POST",
        body: JSON.stringify({ type, repositories }),
      }),
    get: (scanId: string) =>
      fetchApi<{ scan: unknown }>(`/api/v1/scan/${scanId}`),
    getResults: (scanId: string) =>
      fetchApi<{ findings: unknown[] }>(`/api/v1/scan/${scanId}/results`),
    list: (params?: { limit?: number; offset?: number }) =>
      fetchApi<{ scans: unknown[] }>(`/api/v1/scan?${new URLSearchParams(params as Record<string, string>)}`),
  },

  // Findings endpoints
  findings: {
    list: (params?: {
      severity?: string;
      status?: string;
      repository?: string;
      limit?: number;
      offset?: number;
    }) =>
      fetchApi<{ findings: unknown[]; total: number }>(
        `/api/v1/findings?${new URLSearchParams(params as Record<string, string>)}`
      ),
    get: (findingId: string) =>
      fetchApi<{ finding: unknown }>(`/api/v1/findings/${findingId}`),
    update: (findingId: string, data: { status?: string; ignore_reason?: string }) =>
      fetchApi<{ finding: unknown }>(`/api/v1/findings/${findingId}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    bulkUpdate: (findingIds: string[], data: { status: string }) =>
      fetchApi<{ updated: number }>("/api/v1/findings/bulk-update", {
        method: "POST",
        body: JSON.stringify({ finding_ids: findingIds, ...data }),
      }),
  },

  // Reports endpoints
  reports: {
    list: (params?: { type?: string; limit?: number }) =>
      fetchApi<{ reports: unknown[] }>(
        `/api/v1/reports?${new URLSearchParams(params as Record<string, string>)}`
      ),
    get: (reportId: string) =>
      fetchApi<{ report: unknown }>(`/api/v1/reports/${reportId}`),
    getLatest: () =>
      fetchApi<{ report: unknown }>("/api/v1/reports/latest"),
  },

  // Repos endpoints
  repos: {
    list: () =>
      fetchApi<{ repos: unknown[] }>("/api/v1/repos"),
    get: (repoId: string) =>
      fetchApi<{ repo: unknown }>(`/api/v1/repos/${repoId}`),
    connect: (data: { github_url: string }) =>
      fetchApi<{ repo: unknown }>("/api/v1/repos", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    disconnect: (repoId: string) =>
      fetchApi<void>(`/api/v1/repos/${repoId}`, { method: "DELETE" }),
    getStatus: (repoId: string) =>
      fetchApi<{ status: unknown }>(`/api/v1/repos/${repoId}/status`),
  },

  // Health check
  health: () => fetchApi<{ status: string }>("/health"),
};

export default api;
