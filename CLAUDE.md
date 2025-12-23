# NGX SENTINEL

Multi-agent digital infrastructure monitoring platform for NGX GENESIS. Dashboard (Next.js/Vercel) + Agent System (Claude Agent SDK/Python) + API (FastAPI).

## Quick Start

```bash
# Install all dependencies
pnpm install

# Set up environment
cp .env.example .env.local
# Fill in: ANTHROPIC_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_KEY, GITHUB credentials

# Run database migrations
pnpm db:migrate

# Start development (all services)
pnpm dev

# Or individually:
pnpm dev:dashboard    # Next.js on :3000
pnpm dev:api          # FastAPI on :8000
```

## Development Commands

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Start all services in development |
| `pnpm dev:dashboard` | Start Next.js dashboard only |
| `pnpm dev:api` | Start FastAPI backend only |
| `pnpm build` | Build all packages |
| `pnpm test` | Run all tests |
| `pnpm test:unit` | Run unit tests only |
| `pnpm test:e2e` | Run E2E tests (Playwright) |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm db:migrate` | Run Supabase migrations |
| `pnpm db:generate` | Generate types from Supabase |

## Project Structure

```
ngx-sentinel/
├── apps/
│   ├── dashboard/              # Next.js 15 frontend
│   │   ├── app/                # App router pages
│   │   │   ├── page.tsx        # Overview dashboard
│   │   │   ├── findings/       # Findings management
│   │   │   ├── reports/        # Reports archive
│   │   │   ├── repos/          # Repository management
│   │   │   └── settings/       # Configuration
│   │   ├── components/         # React components
│   │   │   ├── layout/         # Layout components
│   │   │   ├── dashboard/      # Dashboard-specific
│   │   │   ├── findings/       # Findings components
│   │   │   └── common/         # Shared components
│   │   ├── lib/                # Utilities
│   │   │   ├── api.ts          # API client
│   │   │   ├── supabase.ts     # Supabase client
│   │   │   └── utils.ts        # Helpers
│   │   └── hooks/              # Custom React hooks
│   │
│   └── api/                    # FastAPI backend
│       ├── routers/            # API route handlers
│       │   ├── scan.py         # /api/v1/scan/*
│       │   ├── findings.py     # /api/v1/findings/*
│       │   ├── reports.py      # /api/v1/reports/*
│       │   ├── repos.py        # /api/v1/repos/*
│       │   └── webhooks.py     # /api/v1/webhooks/*
│       ├── services/
│       │   ├── sentinel/       # Agent system
│       │   │   ├── orchestrator.py   # Main orchestrator
│       │   │   ├── agents/           # Specialist agents
│       │   │   │   ├── guardian.py   # Security
│       │   │   │   ├── auditor.py    # Quality
│       │   │   │   ├── watcher.py    # Dependencies
│       │   │   │   ├── scribe.py     # Documentation
│       │   │   │   ├── pulse.py      # Infrastructure
│       │   │   │   └── reporter.py   # Output
│       │   │   └── hooks.py          # SDK hooks
│       │   └── github/         # GitHub integration
│       ├── models/             # Pydantic models
│       ├── core/               # Core utilities
│       │   ├── config.py       # Settings
│       │   └── security.py     # Auth
│       └── main.py             # FastAPI app
│
├── packages/
│   └── shared/                 # Shared code
│       └── types/              # TypeScript types
│
├── supabase/
│   └── migrations/             # Database migrations
│
└── .github/
    └── workflows/              # CI/CD
```

## Code Style

### TypeScript (Dashboard)
- Use TypeScript strict mode (`"strict": true`)
- Explicit return types on all functions
- No `any` - use `unknown` or proper types
- Interface over type for objects
- Prefer const assertions for literals

### Python (API)
- Type hints on all functions
- Docstrings for public functions
- snake_case for functions/variables
- PascalCase for classes
- Use Pydantic for all data validation

### React Patterns
- Functional components only
- Custom hooks for shared logic
- Server Components by default (Next.js 15)
- Client Components only when needed ('use client')
- shadcn/ui for all UI components

### API Patterns
- All responses: `{"data": ..., "meta": {...}, "errors": [...]}`
- Use router prefixes: `/api/v1/resource`
- Pydantic models for request/response
- Dependency injection for services

## Architecture Patterns

### Agent System (Claude Agent SDK)
```python
# Orchestrator spawns specialist agents via Task tool
options = ClaudeAgentOptions(
    agents={
        "guardian": AgentDefinition(...),
        "auditor": AgentDefinition(...),
    },
    hooks={
        'PreToolUse': [HookMatcher(hooks=[audit_log])],
    }
)

# Agents communicate via structured JSON output
# Reporter consolidates all findings
```

### State Management (Dashboard)
```typescript
// Zustand for client state
const useFindingsStore = create<FindingsState>((set) => ({
  findings: [],
  setFindings: (findings) => set({ findings }),
}));

// TanStack Query for server state
const { data } = useQuery({
  queryKey: ['findings', filters],
  queryFn: () => api.findings.list(filters),
});
```

### API Client Pattern
```typescript
// lib/api.ts - centralized API client
export const api = {
  scan: {
    start: (type: ScanType) => fetch('/api/v1/scan/start', {...}),
    status: (id: string) => fetch(`/api/v1/scan/${id}`),
  },
  findings: {
    list: (params: FindingsParams) => fetch('/api/v1/findings', {...}),
    update: (id: string, data: Partial<Finding>) => fetch(...),
  },
};
```

## Testing

- **Framework**: Vitest (dashboard), pytest (API)
- **E2E**: Playwright
- **Coverage target**: 80%

```bash
# Run dashboard tests
cd apps/dashboard && pnpm test

# Run API tests
cd apps/api && pytest

# Run with coverage
pnpm test:coverage
```

IMPORTANT: Always run tests before committing. Run `pnpm test` from root.

## Common Tasks

### Adding a new Agent

1. Create agent file in `apps/api/services/sentinel/agents/`
2. Follow pattern from `guardian.py`:
```python
from claude_agent_sdk import AgentDefinition

AGENT_NAME_AGENT = AgentDefinition(
    description="...",
    prompt="...",
    tools=["Read", "Grep", ...],
    model="sonnet"  # or "haiku" for lighter tasks
)
```
3. Register in `orchestrator.py` agents dict
4. Add tests in `tests/agents/test_agent_name.py`

### Adding a new Dashboard Page

1. Create folder in `apps/dashboard/app/`
2. Add `page.tsx` (Server Component by default)
3. Add to sidebar navigation in `components/layout/Sidebar.tsx`
4. Add any new components to appropriate folder

### Adding a new API Endpoint

1. Create/update router in `apps/api/routers/`
2. Define Pydantic models in `apps/api/models/`
3. Register router in `main.py`
4. Update OpenAPI docs if needed
5. Add tests in `tests/api/`

### Connecting a New Repository

1. User adds via `/repos` in dashboard
2. GitHub App gets installed on repo
3. Webhook receiver creates entry in `sentinel_repos`
4. Repo available for scans

## Environment

Required environment variables:

```bash
# Dashboard
NEXT_PUBLIC_SUPABASE_URL=       # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=  # Supabase anon key
NEXT_PUBLIC_API_URL=            # FastAPI backend URL

# API
SUPABASE_URL=                   # Supabase project URL
SUPABASE_SERVICE_KEY=           # Supabase service key (admin)
ANTHROPIC_API_KEY=              # Claude API key
GITHUB_APP_ID=                  # GitHub App ID
GITHUB_APP_PRIVATE_KEY=         # GitHub App private key (base64)
GITHUB_WEBHOOK_SECRET=          # Webhook signature secret
SLACK_WEBHOOK_URL=              # Slack incoming webhook (optional)
```

## Gotchas & Warnings

⚠️ **Agent Sandboxing**: Always run agents with sandboxing enabled in production. Never allow arbitrary bash commands without validation.

⚠️ **GitHub Rate Limits**: GitHub API has rate limits (5000/hour). Use pagination and caching.

⚠️ **Token Costs**: Full scans can use 500K+ tokens (~$5). Use "quick" scans for routine checks.

⚠️ **Supabase RLS**: All tables have Row Level Security. Service key bypasses RLS - use carefully.

⚠️ **Next.js App Router**: Default is Server Components. Add 'use client' only when using hooks/browser APIs.

⚠️ **Vercel Edge Functions**: Dashboard API routes run on Edge. Don't use Node.js-specific APIs.

## External Services

| Service | Purpose | Docs |
|---------|---------|------|
| Anthropic | Claude Agent SDK | https://docs.anthropic.com |
| Supabase | Database + Auth | https://supabase.com/docs |
| Vercel | Dashboard hosting | https://vercel.com/docs |
| GitHub | Repository integration | https://docs.github.com |

## Git Workflow

- Branch naming: `feat/description`, `fix/description`, `chore/description`
- Commit format: `type(scope): message` (conventional commits)
- PR process: Create PR → SENTINEL runs → Review → Merge

## Deployment

```bash
# Dashboard (Vercel)
vercel --prod

# API (Cloud Run) - from apps/api
gcloud run deploy sentinel-api --source .

# Database migrations
supabase db push
```

## Key Files Reference

| File | Purpose |
|------|---------|
| `apps/api/services/sentinel/orchestrator.py` | Main agent coordinator |
| `apps/api/services/sentinel/agents/*.py` | Individual agent definitions |
| `apps/dashboard/app/page.tsx` | Main dashboard |
| `apps/dashboard/components/layout/Sidebar.tsx` | Navigation |
| `apps/dashboard/lib/api.ts` | API client |
| `supabase/migrations/*.sql` | Database schema |
