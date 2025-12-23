import { create } from "zustand";

interface Finding {
  id: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  repository: string;
  status: "open" | "resolved" | "ignored" | "false_positive" | "in_progress";
  created_at: string;
}

interface FindingsFilters {
  severity: string | null;
  status: string | null;
  repository: string | null;
  search: string;
}

interface FindingsState {
  findings: Finding[];
  selectedIds: string[];
  filters: FindingsFilters;

  // Actions
  setFindings: (findings: Finding[]) => void;
  toggleSelection: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  setFilter: <K extends keyof FindingsFilters>(key: K, value: FindingsFilters[K]) => void;
  clearFilters: () => void;
}

const initialFilters: FindingsFilters = {
  severity: null,
  status: null,
  repository: null,
  search: "",
};

export const useFindingsStore = create<FindingsState>((set, get) => ({
  findings: [],
  selectedIds: [],
  filters: initialFilters,

  setFindings: (findings) => set({ findings }),

  toggleSelection: (id) =>
    set((state) => ({
      selectedIds: state.selectedIds.includes(id)
        ? state.selectedIds.filter((i) => i !== id)
        : [...state.selectedIds, id],
    })),

  selectAll: () =>
    set((state) => ({
      selectedIds: state.findings.map((f) => f.id),
    })),

  clearSelection: () => set({ selectedIds: [] }),

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  clearFilters: () => set({ filters: initialFilters }),
}));
