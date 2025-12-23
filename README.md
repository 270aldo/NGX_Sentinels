# 🛡️ NGX SENTINEL

**Multi-agent digital infrastructure monitoring platform for NGX GENESIS**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688)](https://fastapi.tiangolo.com/)
[![Claude Agent SDK](https://img.shields.io/badge/Claude_Agent_SDK-latest-6B4FBB)](https://docs.anthropic.com)

---

## 🎯 Overview

NGX SENTINEL is an AI-powered security and quality monitoring system that protects the entire NGX GENESIS digital ecosystem. It coordinates 6 specialized agents to provide continuous vigilance over:

- 🔐 **Security vulnerabilities** (SQL injection, XSS, secrets exposure)
- 📊 **Code quality** (TypeScript compliance, test coverage, patterns)
- 📦 **Dependency health** (CVEs, outdated packages, breaking changes)
- 📝 **Documentation sync** (README accuracy, API docs, CLAUDE.md)
- 💓 **Infrastructure health** (service latency, error rates, uptime)

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    NEXT.JS DASHBOARD                         │
│            (Vercel - Real-time monitoring UI)               │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                    FASTAPI BACKEND                           │
│              (Cloud Run - API & Orchestration)              │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                SENTINEL ORCHESTRATOR                         │
│                  (Claude Opus 4.5)                          │
└────┬──────────┬──────────┬──────────┬──────────┬───────────┘
     │          │          │          │          │
┌────▼────┐┌────▼────┐┌────▼────┐┌────▼────┐┌────▼────┐
│GUARDIAN ││ AUDITOR ││ WATCHER ││ SCRIBE  ││  PULSE  │
│Security ││ Quality ││  Deps   ││  Docs   ││ Health  │
└─────────┘└─────────┘└─────────┘└─────────┘└─────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- Python 3.11+
- Supabase account
- Anthropic API key
- GitHub App (for repo integration)

### Installation

```bash
# Clone the repository
git clone https://github.com/ngx-genesis/ngx-sentinel.git
cd ngx-sentinel

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your credentials

# Run database migrations
pnpm db:migrate

# Start development servers
pnpm dev
```

### Access

- **Dashboard**: http://localhost:3000
- **API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 🤖 Agent System

### Specialist Agents

| Agent | Model | Purpose |
|-------|-------|---------|
| **GUARDIAN** | Sonnet | Security vulnerability detection |
| **AUDITOR** | Sonnet | Code quality and patterns |
| **WATCHER** | Haiku | Dependency lifecycle |
| **SCRIBE** | Haiku | Documentation sync |
| **PULSE** | Haiku | Infrastructure health |
| **REPORTER** | Sonnet | Report consolidation |

### Scan Types

```bash
# Full scan (all agents)
curl -X POST http://localhost:8000/api/v1/scan/start \
  -H "Content-Type: application/json" \
  -d '{"type": "full", "repositories": ["ngx-genesis/backend"]}'

# Security only
curl -X POST http://localhost:8000/api/v1/scan/start \
  -d '{"type": "security", "repositories": ["ngx-genesis/backend"]}'

# Quick health check
curl -X POST http://localhost:8000/api/v1/scan/start \
  -d '{"type": "quick", "repositories": ["ngx-genesis/backend"]}'
```

## 📁 Project Structure

```
ngx-sentinel/
├── apps/
│   ├── dashboard/          # Next.js 15 frontend
│   │   ├── app/            # App router pages
│   │   ├── components/     # React components
│   │   └── lib/            # Utilities
│   └── api/                # FastAPI backend
│       ├── routers/        # API endpoints
│       ├── services/
│       │   └── sentinel/   # Agent system
│       │       ├── orchestrator.py
│       │       ├── agents/
│       │       └── hooks.py
│       └── models/         # Pydantic models
├── packages/
│   └── shared/             # Shared types
├── config/
│   └── agents.yaml         # Agent configuration
├── supabase/
│   └── migrations/         # Database schema
├── CLAUDE.md               # Claude Code context
├── PRD.md                  # Product requirements
└── MASTER_PROMPT.md        # Initialization prompt
```

## 🔧 Configuration

### Environment Variables

```bash
# Dashboard
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_API_URL=http://localhost:8000

# API
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...
ANTHROPIC_API_KEY=sk-ant-...
GITHUB_APP_ID=123456
GITHUB_APP_PRIVATE_KEY=base64...
SLACK_WEBHOOK_URL=https://hooks.slack.com/...
```

### Agent Configuration

See `config/agents.yaml` for full agent configuration including:
- Tool permissions
- Scan targets
- Severity thresholds
- Rate limits

## 📊 Dashboard Features

- **Overview**: Health scores, recent findings, repo status
- **Findings**: Filterable list with bulk actions
- **Reports**: Historical archive with trends
- **Repositories**: GitHub integration management
- **Settings**: Notifications, schedules, API keys

## 🔒 Security

SENTINEL includes multiple security layers:

- **Hook-based guardrails**: Block dangerous commands
- **Rate limiting**: Prevent API abuse
- **Path validation**: Block sensitive file access
- **Sandboxing**: Isolated agent execution
- **Audit logging**: Complete action trail

## 💰 Cost Estimation

| Scan Type | Tokens | Cost |
|-----------|--------|------|
| Quick | ~50K | ~$0.50 |
| Security | ~150K | ~$1.50 |
| Full | ~500K | ~$5.00 |
| **Monthly (recommended)** | ~3M | **~$30-50** |

## 🚢 Deployment

### Vercel (Dashboard)

```bash
vercel --prod
```

### Cloud Run (API)

```bash
cd apps/api
gcloud run deploy sentinel-api --source .
```

## 📚 Documentation

- [PRD.md](./PRD.md) - Full product requirements
- [CLAUDE.md](./CLAUDE.md) - Development context
- [MASTER_PROMPT.md](./MASTER_PROMPT.md) - Claude Code prompts
- [config/agents.yaml](./config/agents.yaml) - Agent configuration

## 🤝 Contributing

1. Read `CLAUDE.md` for code patterns
2. Create feature branch: `feat/description`
3. Make changes following established patterns
4. Run tests: `pnpm test`
5. Submit PR

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

Built with 🧠 by [NGX GENESIS](https://ngxgenesis.com) using [Claude Agent SDK](https://docs.anthropic.com)
