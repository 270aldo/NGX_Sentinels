# NGX SENTINEL

Multi-agent digital infrastructure monitoring platform for NGX GENESIS. Dashboard (Next.js/Vercel) + Agent System (Python/Anthropic SDK) + API (FastAPI).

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
NGX_Sentinels/
├── apps/
│   ├── dashboard/              # Next.js 15 frontend
│   │   ├── app/                # App router pages
│   │   │   ├── page.tsx        # Overview dashboard
│   │   │   ├── findings/       # Findings management
│   │   │   ├── reports/        # Reports archive
│   │   │   ├── repos/          # Repository management
│   │   │   └── settings/       # Configuration
│   │   ├── components/         # React components
│   │   │   ├── layout/         # Layout (sidebar, header)
│   │   │   ├── dashboard/      # Dashboard-specific
│   │   │   ├── ngx/            # NGX Design System components
│   │   │   ├── scan/           # Scan components (trigger, progress modal)
│   │   │   └── ui/             # shadcn/ui base components
│   │   ├── lib/                # Utilities
│   │   │   └── api.ts          # API client
│   │   └── hooks/              # Custom React hooks
│   │       └── use-sse-scan.ts # SSE streaming hook for scans
│   │
│   └── api/                    # FastAPI backend
│       ├── routers/            # API route handlers
│       │   ├── scan.py         # /api/v1/scan/*
│       │   ├── findings.py     # /api/v1/findings/*
│       │   ├── reports.py      # /api/v1/reports/*
│       │   ├── repos.py        # /api/v1/repos/*
│       │   └── webhooks.py     # /api/v1/webhooks/*
│       ├── services/
│       │   └── sentinel/       # Agent system
│       │       ├── orchestrator.py   # Main orchestrator
│       │       ├── hooks.py          # Security hooks (rate limiting, blocking)
│       │       ├── agents/           # Specialist agents
│       │       │   ├── guardian.py   # Security scanning
│       │       │   ├── auditor.py    # Code quality
│       │       │   ├── watcher.py    # Dependencies
│       │       │   ├── scribe.py     # Documentation
│       │       │   ├── pulse.py      # Infrastructure health
│       │       │   └── reporter.py   # Report generation
│       │       └── sdk/              # Custom SDK implementation
│       │           ├── agent.py      # Agent execution logic
│       │           ├── types.py      # Type definitions
│       │           └── tools.py      # Tool implementations
│       ├── models/             # Pydantic models
│       ├── core/               # Core utilities
│       │   ├── config.py       # Settings
│       │   └── supabase.py     # Database client
│       └── main.py             # FastAPI app
│
├── .claude/                    # Claude Code configuration
│   └── skills/                 # Custom skills
│       └── ngx-design-system/  # NGX Design System skill
│
├── agents.yaml                 # Agent registry configuration
├── MASTER_PROMPT.md           # Project documentation
├── PRD.md                     # Product requirements
└── .env.example               # Environment template
```

## Agent System Architecture

### Overview

SENTINEL uses a multi-agent orchestration pattern built on the Anthropic Python SDK. The orchestrator spawns specialist agents to analyze different aspects of infrastructure security.

### Agent Registry (`agents.yaml`)

All agents are configured in `agents.yaml`:

| Agent | Domain | Model | Purpose |
|-------|--------|-------|---------|
| GUARDIAN | Security | Sonnet | SQL injection, XSS, secrets, CVEs |
| AUDITOR | Quality | Sonnet | Code quality, patterns, test coverage |
| WATCHER | Dependencies | Haiku | Outdated packages, CVE scanning |
| SCRIBE | Documentation | Haiku | README sync, OpenAPI validation |
| PULSE | Infrastructure | Haiku | Health checks, latency, errors |
| REPORTER | Output | Sonnet | Consolidate findings, generate reports |

### Scan Types

```python
SCAN_AGENT_MAP = {
    "full": ["guardian", "auditor", "watcher", "scribe", "pulse"],
    "security": ["guardian"],
    "quality": ["auditor"],
    "deps": ["watcher"],
    "docs": ["scribe"],
    "health": ["pulse"],
    "quick": ["pulse", "watcher"],
}
```

### SDK Types (`apps/api/services/sentinel/sdk/types.py`)

```python
@dataclass
class AgentDefinition:
    description: str        # What the agent does
    prompt: str            # System prompt
    tools: list[str]       # Allowed tools
    model: str = "sonnet"  # opus, sonnet, or haiku

@dataclass
class ClaudeAgentOptions:
    agents: dict[str, AgentDefinition]
    hooks: dict[str, list[HookMatcher]]
    allowed_tools: list[str]
    model: str = "claude-opus-4-5-20250514"
    timeout_seconds: int = 900
```

### Hook System (`apps/api/services/sentinel/hooks.py`)

Security guardrails implemented as pre/post tool hooks:

- `log_all_actions`: Audit logging for all tool calls
- `block_dangerous_commands`: Block `rm -rf`, `sudo`, SQL injection, etc.
- `rate_limit_check`: Enforce per-tool rate limits (Bash: 30/min, WebSearch: 20/min)
- `validate_file_paths`: Prevent path traversal attacks

```python
# Blocked command patterns
BLOCKED_PATTERNS = [
    "rm -rf", "sudo", "chmod 777", "curl | bash",
    "DROP TABLE", "DELETE FROM", "TRUNCATE", ":(){:|:&};:"
]
```

### Creating a New Agent

1. Create agent file in `apps/api/services/sentinel/agents/`:

```python
# apps/api/services/sentinel/agents/myagent.py
from ..sdk import AgentDefinition

MYAGENT_AGENT = AgentDefinition(
    description="Short description for routing decisions",
    prompt="""
    You are MYAGENT...

    ## Output Format
    Return findings as JSON:
    ```json
    {"findings": [...], "scan_summary": {...}}
    ```
    """,
    tools=["Read", "Grep", "Glob"],
    model="sonnet",  # or "haiku" for lighter tasks
)
```

2. Register in `orchestrator.py`:

```python
from .agents.myagent import MYAGENT_AGENT

SENTINEL_AGENTS = {
    # ... existing agents ...
    "myagent": MYAGENT_AGENT,
}
```

3. Add to `agents.yaml` for configuration reference.

## Dashboard Architecture

### NGX Design System

Custom dark-mode component library in `apps/dashboard/components/ngx/`:

| Component | File | Purpose |
|-----------|------|---------|
| GlassCard | `glass-card.tsx` | Glassmorphism containers |
| ScoreGauge | `score-gauge.tsx` | Circular security score display |
| SeverityBadge | `severity-badge.tsx` | Critical/High/Medium/Low badges |
| AgentAvatar | `agent-avatar.tsx` | Agent identification icons |
| GlowButton | `glow-button.tsx` | Neon glow CTA buttons |

### Design Tokens

```css
/* Primary - Electric Violet */
--primary: #6D00FF;
--primary-hover: #7D1AFF;

/* Backgrounds */
--background: #050505;
--surface: #0A0A0A;

/* Effects */
backdrop-filter: blur(20px);
border: 1px solid rgba(255, 255, 255, 0.1);
box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);
```

**Important**: NEVER use cyan (#00D4FF) or blue (#3B82F6). Primary color is violet only.

### SSE Streaming Hook

Real-time scan progress via `hooks/use-sse-scan.ts`:

```typescript
const { status, agents, progress, startScan, cancelScan } = useSSEScan();

// Start a scan
startScan("full");

// Track agent states
agents.guardian.status; // "idle" | "running" | "completed" | "error"
```

### API Client Pattern

```typescript
// apps/dashboard/lib/api.ts
export const api = {
  scan: {
    start: (type, repos) => fetchApi("/api/v1/scan/start", {...}),
    get: (scanId) => fetchApi(`/api/v1/scan/${scanId}`),
  },
  findings: {
    list: (params) => fetchApi("/api/v1/findings", {...}),
    update: (id, data) => fetchApi(`/api/v1/findings/${id}`, {...}),
  },
};
```

## Code Style

### TypeScript (Dashboard)

- Use TypeScript strict mode (`"strict": true`)
- Explicit return types on all functions
- No `any` - use `unknown` or proper types
- Interface over type for objects
- All UI components use shadcn/ui patterns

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
- Client Components only when needed (`'use client'`)
- Icons from `lucide-react` only (no emojis)

### API Patterns

- All responses: `{"data": ..., "meta": {...}, "errors": [...]}`
- Use router prefixes: `/api/v1/resource`
- Pydantic models for request/response
- Dependency injection for services

## Testing

- **Framework**: Vitest (dashboard), pytest (API)
- **E2E**: Playwright
- **Coverage target**: 85%

```bash
# Run all tests
pnpm test

# Run dashboard tests
cd apps/dashboard && pnpm test

# Run API tests
cd apps/api && pytest
```

**IMPORTANT**: Always run tests before committing.

## Environment Variables

Required environment variables (see `.env.example`):

```bash
# Dashboard (apps/dashboard/.env.local)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=http://localhost:8000

# API (apps/api/.env)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
ANTHROPIC_API_KEY=sk-ant-...
GITHUB_APP_ID=123456
GITHUB_APP_PRIVATE_KEY=base64-encoded-private-key
GITHUB_WEBHOOK_SECRET=your-webhook-secret
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/... (optional)
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/... (optional)
```

## Common Tasks

### Adding a New Dashboard Page

1. Create folder in `apps/dashboard/app/`
2. Add `page.tsx` (Server Component by default)
3. Add to sidebar navigation in `components/layout/sidebar.tsx`
4. Use NGX components from `components/ngx/`

### Adding a New API Endpoint

1. Create/update router in `apps/api/routers/`
2. Define Pydantic models in `apps/api/models/`
3. Register router in `main.py`:
   ```python
   app.include_router(myrouter.router, prefix="/api/v1/myroute", tags=["MyRoute"])
   ```

### Running a Scan Programmatically

```python
from apps.api.services.sentinel.orchestrator import run_sentinel_scan

async for message in run_sentinel_scan("security", ["./my-repo"]):
    print(message)
```

### Using Claude Skills

The project includes an `ngx-design-system` skill for UI development. See `.claude/skills/ngx-design-system/SKILL.md` for the complete design system reference.

## Key Files Reference

| File | Purpose |
|------|---------|
| `apps/api/services/sentinel/orchestrator.py` | Main agent coordinator |
| `apps/api/services/sentinel/sdk/agent.py` | Agent execution logic |
| `apps/api/services/sentinel/hooks.py` | Security guardrails |
| `apps/api/services/sentinel/agents/*.py` | Individual agent definitions |
| `apps/dashboard/app/page.tsx` | Main dashboard |
| `apps/dashboard/components/ngx/*.tsx` | NGX Design System |
| `apps/dashboard/hooks/use-sse-scan.ts` | Real-time scan streaming |
| `agents.yaml` | Agent registry configuration |

## Gotchas & Warnings

- **Agent Sandboxing**: Always run agents with sandboxing enabled in production. The hooks system blocks dangerous commands but is not foolproof.

- **Token Costs**: Full scans can use 500K+ tokens (~$5). Use "quick" scans for routine checks.

- **Rate Limits**: Hooks enforce per-tool rate limits. Bash: 30/min, WebSearch: 20/min.

- **GitHub Rate Limits**: GitHub API has rate limits (5000/hour). Use pagination and caching.

- **Supabase RLS**: All tables have Row Level Security. Service key bypasses RLS.

- **Next.js App Router**: Default is Server Components. Add `'use client'` only when using hooks/browser APIs.

- **Design System**: Always use #6D00FF (violet) as primary color. Never cyan/blue.

## Git Workflow

- Branch naming: `feat/description`, `fix/description`, `chore/description`
- Commit format: `type(scope): message` (conventional commits)
- PR process: Create PR -> SENTINEL runs security scan -> Review -> Merge

## Deployment

```bash
# Dashboard (Vercel)
vercel --prod

# API (Cloud Run) - from apps/api
gcloud run deploy sentinel-api --source .

# Database migrations
supabase db push
```

## External Services

| Service | Purpose | Docs |
|---------|---------|------|
| Anthropic | Claude API | https://docs.anthropic.com |
| Supabase | Database + Auth | https://supabase.com/docs |
| Vercel | Dashboard hosting | https://vercel.com/docs |
| GitHub | Repository integration | https://docs.github.com |
