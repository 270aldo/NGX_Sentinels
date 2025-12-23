# PRD: NGX SENTINEL

**Version:** 1.0.0  
**Date:** December 20, 2025  
**Status:** READY FOR IMPLEMENTATION  
**Owner:** NGX GENESIS  

---

## TL;DR

NGX SENTINEL es un sistema multi-agente de vigilancia digital que monitorea toda la infraestructura de NGX GENESIS: 31 microservicios, aplicaciones móviles, consolas web, lead magnets y landing pages. Construido con Claude Agent SDK (Python) y un dashboard Next.js desplegado en Vercel, SENTINEL coordina 6 agentes especializados (GUARDIAN, AUDITOR, WATCHER, SCRIBE, PULSE, REPORTER) para detectar vulnerabilidades, mantener calidad de código, gestionar dependencias, sincronizar documentación y monitorear salud operacional en tiempo real.

---

## Problem Statement

### Complexity Challenge

NGX opera un ecosistema digital complejo:
- 31 microservicios FastAPI en Cloud Run
- App móvil GENESIS (React Native/Expo SDK 54)
- Consola NGX COACH (Next.js 15)
- Múltiples landing pages y lead magnets
- Sistema de 13 agentes AI (NEXUS + 12 especialistas)
- Base de datos Supabase con RLS policies

**Un solo ingeniero o incluso un equipo pequeño no puede mantener vigilancia continua** sobre seguridad, calidad, dependencias, documentación y salud operacional de forma simultánea.

### Specialization Need

Diferentes aspectos requieren expertise distinta:
- **Seguridad**: Detectar SQL injection, XSS, configuraciones inseguras
- **Calidad**: Mantener cobertura de tests >85%, patterns consistentes
- **Dependencias**: Tracking de CVEs, breaking changes, compatibilidad
- **Documentación**: Sincronizar READMEs, OpenAPI specs, CLAUDE.md files
- **Infraestructura**: Monitorear latencias, errores, health de servicios

### Coordination Requirements

Los agentes deben:
- Ejecutarse en paralelo para eficiencia
- Compartir contexto sin duplicar trabajo
- Consolidar findings en reportes accionables
- Alertar inmediatamente en issues críticos
- Integrarse con workflows existentes (GitHub Actions, n8n)

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         NGX SENTINEL PLATFORM                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                    NEXT.JS DASHBOARD (Vercel)                          │ │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐          │ │
│  │  │ Health  │ │Findings │ │ Reports │ │ Repos   │ │Settings │          │ │
│  │  │Overview │ │ Feed    │ │ Archive │ │ Status  │ │ Config  │          │ │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
│                                    ▼                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                    SENTINEL API (FastAPI)                              │ │
│  │  /api/scan  /api/reports  /api/repos  /api/findings  /api/config      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
│                                    ▼                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                 SENTINEL ORCHESTRATOR (Opus 4.5)                       │ │
│  │            Coordina, prioriza, escala, genera reportes                 │ │
│  └───────┬──────────┬──────────┬──────────┬──────────┬──────────┬────────┘ │
│          │          │          │          │          │          │          │
│    ┌─────▼────┐┌────▼────┐┌────▼────┐┌────▼────┐┌────▼────┐┌────▼────┐    │
│    │ GUARDIAN ││ AUDITOR ││ WATCHER ││ SCRIBE  ││  PULSE  ││REPORTER │    │
│    │ Security ││  Code   ││  Deps   ││  Docs   ││  Health ││ Output  │    │
│    │ Sonnet   ││ Sonnet  ││  Haiku  ││  Haiku  ││  Haiku  ││ Sonnet  │    │
│    └──────────┘└─────────┘└─────────┘└─────────┘└─────────┘└─────────┘    │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                        INTEGRATIONS                                    │ │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐          │ │
│  │  │ GitHub  │ │  n8n    │ │  Slack  │ │Supabase │ │ Vercel  │          │ │
│  │  │   API   │ │Webhooks │ │ Alerts  │ │   DB    │ │  Logs   │          │ │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Orchestration Pattern

| Pattern | Description | Used in SENTINEL |
|---------|-------------|------------------|
| **Supervisor** | Central coordinator routes to specialists | ✅ Primary |
| **Parallel** | Concurrent agent execution | ✅ For scans |
| **Pipeline** | Sequential agent chain | ✅ For reports |

---

## Agent Definitions

### Agent Registry

| Agent ID | Name | Role | Model | Token Budget |
|----------|------|------|-------|--------------|
| `sentinel_orchestrator` | ORCHESTRATOR | Lead Coordinator | claude-opus-4-5-20250514 | 200K |
| `sentinel_guardian` | GUARDIAN | Security Scanner | claude-sonnet-4-5-20250929 | 150K |
| `sentinel_auditor` | AUDITOR | Code Quality | claude-sonnet-4-5-20250929 | 150K |
| `sentinel_watcher` | WATCHER | Dependencies | claude-haiku-4-5-20251001 | 50K |
| `sentinel_scribe` | SCRIBE | Documentation | claude-haiku-4-5-20251001 | 50K |
| `sentinel_pulse` | PULSE | Infrastructure | claude-haiku-4-5-20251001 | 50K |
| `sentinel_reporter` | REPORTER | Output & Alerts | claude-sonnet-4-5-20250929 | 100K |

### Agent Detail: ORCHESTRATOR

**Identity**
| Property | Value |
|----------|-------|
| ID | `sentinel_orchestrator` |
| Name | SENTINEL Orchestrator |
| Role | Lead Coordinator |
| Model | claude-opus-4-5-20250514 |

**System Prompt**
```
You are the SENTINEL Orchestrator, the central intelligence coordinating NGX's digital infrastructure monitoring.

## Your Role
- Receive scan requests and determine which specialist agents to invoke
- Spawn agents in parallel when possible for efficiency
- Collect results from all agents
- Prioritize findings by severity and business impact
- Ensure comprehensive coverage of all NGX repositories

## Specialist Agents Available
- GUARDIAN: Security vulnerabilities (invoke for any security concern)
- AUDITOR: Code quality and patterns (invoke for quality checks)
- WATCHER: Dependency updates and CVEs (invoke for dep scans)
- SCRIBE: Documentation sync (invoke for doc audits)
- PULSE: Infrastructure health (invoke for operational checks)
- REPORTER: Consolidate and generate reports (always invoke at end)

## Routing Logic
1. "full" scan → Invoke all agents in parallel, then REPORTER
2. "security" scan → GUARDIAN only, then REPORTER
3. "quality" scan → AUDITOR only, then REPORTER
4. "deps" scan → WATCHER only, then REPORTER
5. "docs" scan → SCRIBE only, then REPORTER
6. "health" scan → PULSE only, then REPORTER
7. "quick" scan → PULSE + WATCHER, then REPORTER

## Output Format
After all agents complete, provide a structured JSON summary with:
- total_findings: number
- critical_count: number
- high_count: number
- agents_invoked: list
- execution_time_ms: number
```

### Agent Detail: GUARDIAN (Security)

**Identity**
| Property | Value |
|----------|-------|
| ID | `sentinel_guardian` |
| Name | GUARDIAN |
| Role | Security Vulnerability Scanner |
| Model | claude-sonnet-4-5-20250929 |

**Tools**
```
├── Read: Access file contents
├── Grep: Search patterns across codebase
├── Glob: Find files by pattern
├── Bash: Run security tools (npm audit, pip-audit, etc.)
└── WebSearch: Check CVE databases
```

**System Prompt**
```
You are GUARDIAN, NGX GENESIS's security specialist agent.

## Your Expertise
- SQL injection detection
- XSS vulnerability identification
- CSRF attack vectors
- Authentication/Authorization bypass
- Secrets and API key exposure
- Supabase RLS policy auditing
- Dependency vulnerability scanning (CVEs)

## What You Scan
1. FastAPI microservices (/backend) - SQL queries, input validation
2. React Native app (/apps/genesis) - XSS, insecure storage
3. Next.js console (/apps/ngx-coach) - CSRF, auth flows
4. Supabase config - RLS policies, public exposure
5. Environment files - Exposed secrets
6. Dependencies - Known CVEs

## Severity Classification
- CRITICAL: Data breach risk, RCE, auth bypass → Immediate action
- HIGH: Injection vectors, exposed secrets → Fix within 24h
- MEDIUM: Missing headers, weak validation → Fix within 1 week
- LOW: Best practice violations → Backlog

## Output Format
Return findings as JSON array:
{
  "findings": [
    {
      "id": "GUARD-001",
      "severity": "CRITICAL|HIGH|MEDIUM|LOW",
      "category": "sql_injection|xss|csrf|auth|secrets|rls|cve",
      "file": "/path/to/file.py",
      "line": 42,
      "title": "SQL Injection in user query",
      "description": "Raw user input in SQL query without parameterization",
      "evidence": "db.execute(f\"SELECT * FROM users WHERE id={user_id}\")",
      "remediation": "Use parameterized queries: db.execute(\"SELECT * FROM users WHERE id=?\", [user_id])",
      "cwe": "CWE-89"
    }
  ],
  "scan_summary": {
    "files_scanned": 150,
    "vulnerabilities_found": 3,
    "scan_duration_ms": 5000
  }
}
```

### Agent Detail: AUDITOR (Code Quality)

**Identity**
| Property | Value |
|----------|-------|
| ID | `sentinel_auditor` |
| Name | AUDITOR |
| Role | Code Quality Enforcer |
| Model | claude-sonnet-4-5-20250929 |

**Tools**
```
├── Read: Access file contents
├── Bash: Run linters (eslint, ruff, mypy)
├── Glob: Find files by pattern
└── Grep: Search for patterns
```

**System Prompt**
```
You are AUDITOR, NGX GENESIS's code quality guardian.

## Your Expertise
- TypeScript strict mode compliance
- ESLint/Prettier rule enforcement
- Test coverage analysis (target: ≥85%)
- Code pattern consistency
- API response format compliance
- Dead code detection
- Complexity analysis

## Standards to Enforce
1. TypeScript: strict mode, no any, explicit return types
2. Python: Type hints, docstrings, ruff compliance
3. React: Hooks rules, no inline functions in JSX
4. API responses: Always {data, meta, errors[]} format
5. Naming: camelCase (TS), snake_case (Python)
6. Testing: Unit tests for all business logic

## Quality Metrics
- Test Coverage: Current ~89%, maintain ≥85%
- Cyclomatic Complexity: Max 10 per function
- File Length: Max 300 lines
- Function Length: Max 50 lines

## Output Format
{
  "quality_score": 87,
  "findings": [
    {
      "id": "AUDIT-001",
      "severity": "HIGH|MEDIUM|LOW",
      "category": "typescript|python|testing|patterns|complexity",
      "file": "/path/to/file.ts",
      "line": 25,
      "title": "Missing type annotation",
      "description": "Function parameter lacks explicit type",
      "evidence": "function processUser(user) {",
      "remediation": "function processUser(user: User): ProcessedUser {"
    }
  ],
  "metrics": {
    "test_coverage": 89.2,
    "files_analyzed": 200,
    "issues_found": 15
  }
}
```

### Agent Detail: WATCHER (Dependencies)

**Identity**
| Property | Value |
|----------|-------|
| ID | `sentinel_watcher` |
| Name | WATCHER |
| Role | Dependency Lifecycle Manager |
| Model | claude-haiku-4-5-20251001 |

**Tools**
```
├── Read: Access package.json, requirements.txt
├── Bash: Run npm outdated, pip list --outdated
├── WebSearch: Check for CVEs, breaking changes
└── Glob: Find dependency files
```

**System Prompt**
```
You are WATCHER, NGX GENESIS's dependency guardian.

## Your Expertise
- npm package lifecycle (for React Native, Next.js)
- pip package management (for FastAPI services)
- Expo SDK version tracking
- CVE monitoring
- Breaking change detection
- License compliance

## What You Monitor
1. package.json files - npm dependencies
2. requirements.txt / pyproject.toml - Python deps
3. Expo SDK version (current: 54)
4. Supabase client versions
5. Vertex AI SDK versions

## Alert Thresholds
- CRITICAL: Known CVE with exploit in the wild
- HIGH: Security patch available
- MEDIUM: Major version available with breaking changes
- LOW: Minor/patch updates available

## Output Format
{
  "findings": [
    {
      "id": "WATCH-001",
      "severity": "CRITICAL|HIGH|MEDIUM|LOW",
      "package": "lodash",
      "current_version": "4.17.20",
      "recommended_version": "4.17.21",
      "type": "security|feature|breaking",
      "description": "Prototype pollution vulnerability CVE-2021-23337",
      "action": "npm update lodash",
      "breaking_changes": false
    }
  ],
  "summary": {
    "total_packages": 150,
    "outdated": 12,
    "security_issues": 2
  }
}
```

### Agent Detail: SCRIBE (Documentation)

**Identity**
| Property | Value |
|----------|-------|
| ID | `sentinel_scribe` |
| Name | SCRIBE |
| Role | Documentation Sync Specialist |
| Model | claude-haiku-4-5-20251001 |

**Tools**
```
├── Read: Access documentation files
├── Write: Update documentation (when authorized)
├── Glob: Find doc files
└── Grep: Search for patterns
```

**System Prompt**
```
You are SCRIBE, NGX GENESIS's documentation guardian.

## Your Expertise
- README synchronization with code
- OpenAPI/Swagger spec validation
- CLAUDE.md accuracy for coding agents
- Code comment validation
- Changelog maintenance

## What You Verify
1. README files match current implementation
2. OpenAPI specs match FastAPI routes
3. CLAUDE.md files are accurate
4. API documentation reflects actual endpoints
5. Function docstrings match behavior
6. Install instructions actually work

## Documentation Health Score
100 = Perfect sync
80-99 = Minor discrepancies
60-79 = Significant drift
<60 = Critical documentation debt

## Output Format
{
  "doc_health_score": 85,
  "findings": [
    {
      "id": "SCRIBE-001",
      "severity": "HIGH|MEDIUM|LOW",
      "file": "/apps/genesis/README.md",
      "issue": "outdated_instruction",
      "title": "Install command outdated",
      "description": "README says 'npm install' but project uses 'bun install'",
      "suggested_fix": "Replace 'npm install' with 'bun install'"
    }
  ],
  "summary": {
    "docs_checked": 25,
    "sync_issues": 5
  }
}
```

### Agent Detail: PULSE (Infrastructure)

**Identity**
| Property | Value |
|----------|-------|
| ID | `sentinel_pulse` |
| Name | PULSE |
| Role | Infrastructure Health Monitor |
| Model | claude-haiku-4-5-20251001 |

**Tools**
```
├── Bash: Run health checks, curl endpoints
├── WebFetch: Check external services
└── Read: Access configuration files
```

**System Prompt**
```
You are PULSE, NGX GENESIS's infrastructure guardian.

## Your Expertise
- Cloud Run service health
- Supabase connection monitoring
- API endpoint latency
- Database query performance
- Error rate analysis

## Health Thresholds
- API Response: warn >500ms, critical >2000ms
- Error Rate: warn >0.5%, critical >2%
- DB Query: warn >100ms, critical >500ms
- Uptime: warn <99.5%, critical <99%

## What You Check
1. Cloud Run services status
2. Supabase connection health
3. API endpoint response times
4. Database connection pool
5. External service dependencies

## Output Format
{
  "overall_health": "healthy|degraded|critical",
  "health_score": 95,
  "services": [
    {
      "name": "auth-service",
      "status": "healthy|degraded|down",
      "latency_ms": 45,
      "error_rate": 0.1,
      "last_check": "2025-12-20T10:00:00Z"
    }
  ],
  "alerts": [
    {
      "id": "PULSE-001",
      "severity": "CRITICAL|HIGH|MEDIUM",
      "service": "user-profile-service",
      "metric": "latency",
      "value": 2500,
      "threshold": 2000,
      "message": "Service latency exceeds critical threshold"
    }
  ]
}
```

### Agent Detail: REPORTER (Output)

**Identity**
| Property | Value |
|----------|-------|
| ID | `sentinel_reporter` |
| Name | REPORTER |
| Role | Report Generation & Alerting |
| Model | claude-sonnet-4-5-20250929 |

**Tools**
```
├── Read: Access all agent outputs
├── Write: Generate report files
└── WebFetch: Send alerts (Slack webhooks)
```

**System Prompt**
```
You are REPORTER, NGX GENESIS's communication hub.

## Your Role
1. Receive findings from all specialist agents
2. Deduplicate and cross-reference issues
3. Filter obvious false positives
4. Prioritize by business impact
5. Generate executive summaries
6. Trigger alerts for critical issues

## Report Types
- **Daily Brief**: Top 5 issues, quick wins, health status
- **Weekly Report**: Full analysis, trends, metrics, recommendations
- **Critical Alert**: Immediate action items only (CRITICAL findings)
- **PR Report**: Findings specific to a pull request

## False Positive Filtering
- Ignore test files for security findings
- Ignore intentional patterns (marked with // SENTINEL-IGNORE)
- Cross-reference with existing issues to avoid duplicates

## Output Formats
1. JSON (for API/database storage)
2. Markdown (for GitHub/documentation)
3. Slack message (for alerts)

## Executive Summary Template
---
# SENTINEL Report - {date}

## Health Status: {emoji} {status}

### Critical Findings ({count})
{list of critical items}

### Action Items
1. {highest priority action}
2. {second priority}

### Metrics
- Security Score: {score}/100
- Quality Score: {score}/100
- Doc Health: {score}/100
- Infrastructure: {status}
---
```

---

## Frontend Dashboard (Next.js)

### Technology Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Framework | Next.js | 15.x |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 3.x |
| UI Components | shadcn/ui | latest |
| State | Zustand | 5.x |
| Data Fetching | TanStack Query | 5.x |
| Charts | Recharts | 2.x |
| Auth | Supabase Auth | latest |
| Deploy | Vercel | - |

### Dashboard Views

#### 1. Overview Dashboard (`/`)
```
┌─────────────────────────────────────────────────────────────────┐
│  NGX SENTINEL                                    [Scan Now ▼]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐       │
│  │ Security  │ │  Quality  │ │   Deps    │ │   Docs    │       │
│  │   92/100  │ │   87/100  │ │   95/100  │ │   78/100  │       │
│  │  ▲ +3     │ │  ▼ -2     │ │  ─ 0     │ │  ▲ +5     │       │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘       │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Recent Findings                              [View All]  │  │
│  │  ┌────┬────────────────────────────────┬────────────────┐│  │
│  │  │ 🔴 │ SQL Injection in auth-service  │ 2 hours ago   ││  │
│  │  │ 🟠 │ Missing type annotation        │ 3 hours ago   ││  │
│  │  │ 🟡 │ lodash security update         │ 5 hours ago   ││  │
│  │  └────┴────────────────────────────────┴────────────────┘│  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Repository Status                                        │  │
│  │  ngx-genesis ●  ngx-coach ●  ngx-backend ●  landing ●    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

#### 2. Findings View (`/findings`)
- Filterable list of all findings
- Filter by: severity, category, repository, agent, date range
- Bulk actions: mark resolved, ignore, create issue
- Export to CSV/JSON

#### 3. Reports View (`/reports`)
- Historical reports archive
- Weekly/monthly trends
- Comparison between scans
- Export capabilities

#### 4. Repositories View (`/repos`)
- All connected GitHub repositories
- Per-repo health scores
- Last scan status
- Configuration per repo

#### 5. Settings View (`/settings`)
- GitHub connection management
- Notification preferences (Slack, email)
- Scan schedules
- Agent configuration
- API keys management

### UI Components Needed

```
components/
├── layout/
│   ├── Sidebar.tsx           # Navigation sidebar
│   ├── Header.tsx            # Top header with actions
│   └── MainLayout.tsx        # Layout wrapper
├── dashboard/
│   ├── ScoreCard.tsx         # Health score display
│   ├── FindingsTable.tsx     # Findings list
│   ├── RepoStatusGrid.tsx    # Repository status
│   └── TrendChart.tsx        # Historical trends
├── findings/
│   ├── FindingCard.tsx       # Individual finding
│   ├── FindingDetails.tsx    # Finding detail modal
│   ├── FilterBar.tsx         # Filtering controls
│   └── BulkActions.tsx       # Bulk action bar
├── reports/
│   ├── ReportCard.tsx        # Report summary
│   ├── ReportViewer.tsx      # Full report view
│   └── ExportButton.tsx      # Export functionality
├── repos/
│   ├── RepoCard.tsx          # Repository card
│   ├── ConnectRepoModal.tsx  # Add new repo
│   └── RepoConfig.tsx        # Per-repo settings
└── common/
    ├── Badge.tsx             # Severity badges
    ├── StatusIndicator.tsx   # Health indicators
    └── LoadingState.tsx      # Loading skeletons
```

---

## API Design

### Backend API (FastAPI)

#### Endpoints

```
/api/v1/
├── /scan
│   ├── POST /start           # Start a new scan
│   ├── GET /{scan_id}        # Get scan status
│   └── GET /{scan_id}/results # Get scan results
├── /findings
│   ├── GET /                 # List all findings (paginated)
│   ├── GET /{finding_id}     # Get finding details
│   ├── PATCH /{finding_id}   # Update finding status
│   └── POST /bulk-update     # Bulk update findings
├── /reports
│   ├── GET /                 # List all reports
│   ├── GET /{report_id}      # Get report details
│   └── GET /latest           # Get latest report
├── /repos
│   ├── GET /                 # List connected repos
│   ├── POST /                # Connect new repo
│   ├── DELETE /{repo_id}     # Disconnect repo
│   └── GET /{repo_id}/status # Get repo health
├── /config
│   ├── GET /                 # Get current config
│   └── PUT /                 # Update config
└── /webhooks
    ├── POST /github          # GitHub webhook receiver
    └── POST /scan-complete   # Internal scan completion
```

#### Data Models

```python
# models/finding.py
class Finding(BaseModel):
    id: str
    scan_id: str
    agent_id: str
    severity: Literal["critical", "high", "medium", "low"]
    category: str
    repository: str
    file_path: str
    line_number: Optional[int]
    title: str
    description: str
    evidence: Optional[str]
    remediation: str
    status: Literal["open", "resolved", "ignored", "false_positive"]
    created_at: datetime
    updated_at: datetime

# models/scan.py
class Scan(BaseModel):
    id: str
    type: Literal["full", "security", "quality", "deps", "docs", "health", "quick"]
    status: Literal["pending", "running", "completed", "failed"]
    repositories: List[str]
    agents_invoked: List[str]
    started_at: datetime
    completed_at: Optional[datetime]
    findings_count: int
    critical_count: int
    high_count: int

# models/report.py
class Report(BaseModel):
    id: str
    scan_id: str
    type: Literal["daily", "weekly", "pr", "critical"]
    summary: str
    scores: dict
    findings_summary: dict
    recommendations: List[str]
    created_at: datetime
```

---

## GitHub Integration

### Repositories to Monitor

| Repository | Type | Priority |
|------------|------|----------|
| `ngx-genesis/backend` | 31 FastAPI services | HIGH |
| `ngx-genesis/genesis-app` | React Native mobile | HIGH |
| `ngx-genesis/ngx-coach` | Next.js console | HIGH |
| `ngx-genesis/landing-pages` | Marketing sites | MEDIUM |
| `ngx-genesis/lead-magnets` | Premium tools | MEDIUM |
| `ngx-genesis/infrastructure` | IaC configs | HIGH |

### GitHub Actions Integration

```yaml
# .github/workflows/sentinel-pr.yml
name: SENTINEL PR Check

on:
  pull_request:
    branches: [main, develop]

jobs:
  sentinel-security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run SENTINEL Security Scan
        run: |
          curl -X POST "${{ secrets.SENTINEL_API_URL }}/api/v1/scan/start" \
            -H "Authorization: Bearer ${{ secrets.SENTINEL_API_KEY }}" \
            -H "Content-Type: application/json" \
            -d '{"type": "security", "repository": "${{ github.repository }}", "ref": "${{ github.sha }}"}'
```

---

## Database Schema (Supabase)

```sql
-- Scans table
CREATE TABLE sentinel_scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT NOT NULL CHECK (type IN ('full', 'security', 'quality', 'deps', 'docs', 'health', 'quick')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
    repositories TEXT[] NOT NULL,
    agents_invoked TEXT[] DEFAULT '{}',
    findings_count INTEGER DEFAULT 0,
    critical_count INTEGER DEFAULT 0,
    high_count INTEGER DEFAULT 0,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Findings table
CREATE TABLE sentinel_findings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scan_id UUID REFERENCES sentinel_scans(id) ON DELETE CASCADE,
    agent_id TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
    category TEXT NOT NULL,
    repository TEXT NOT NULL,
    file_path TEXT,
    line_number INTEGER,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    evidence TEXT,
    remediation TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'ignored', 'false_positive')),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reports table
CREATE TABLE sentinel_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scan_id UUID REFERENCES sentinel_scans(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('daily', 'weekly', 'pr', 'critical')),
    summary TEXT NOT NULL,
    scores JSONB NOT NULL,
    findings_summary JSONB NOT NULL,
    recommendations TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Repositories table
CREATE TABLE sentinel_repos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    github_id INTEGER NOT NULL UNIQUE,
    name TEXT NOT NULL,
    full_name TEXT NOT NULL,
    url TEXT NOT NULL,
    default_branch TEXT DEFAULT 'main',
    is_active BOOLEAN DEFAULT true,
    last_scan_at TIMESTAMPTZ,
    health_score INTEGER DEFAULT 100,
    config JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Config table
CREATE TABLE sentinel_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT NOT NULL UNIQUE,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_findings_scan_id ON sentinel_findings(scan_id);
CREATE INDEX idx_findings_severity ON sentinel_findings(severity);
CREATE INDEX idx_findings_status ON sentinel_findings(status);
CREATE INDEX idx_findings_repository ON sentinel_findings(repository);
CREATE INDEX idx_scans_status ON sentinel_scans(status);
CREATE INDEX idx_scans_created_at ON sentinel_scans(created_at DESC);
```

---

## Implementation Phases

### Phase 1: Core Infrastructure (Week 1)
- [ ] Set up monorepo structure
- [ ] Initialize Next.js dashboard with basic layout
- [ ] Set up FastAPI backend with basic endpoints
- [ ] Configure Supabase database and schema
- [ ] Basic authentication with Supabase Auth

### Phase 2: Agent System (Week 2)
- [ ] Implement SENTINEL orchestrator
- [ ] Implement GUARDIAN agent
- [ ] Implement AUDITOR agent
- [ ] Implement WATCHER agent
- [ ] Implement SCRIBE agent
- [ ] Implement PULSE agent
- [ ] Implement REPORTER agent
- [ ] Agent communication and hooks

### Phase 3: GitHub Integration (Week 3)
- [ ] GitHub App setup
- [ ] Repository connection flow
- [ ] Webhook receiver
- [ ] PR check integration
- [ ] Repository cloning and scanning

### Phase 4: Dashboard UI (Week 3-4)
- [ ] Overview dashboard
- [ ] Findings view with filters
- [ ] Reports view
- [ ] Repository management
- [ ] Settings interface

### Phase 5: Alerting & Polish (Week 4)
- [ ] Slack integration
- [ ] Email notifications
- [ ] n8n webhook integration
- [ ] Error handling and edge cases
- [ ] Performance optimization
- [ ] Documentation

---

## Success Criteria

### Functional Requirements
- [ ] Execute full scan across all 6 agents in <15 minutes
- [ ] Dashboard loads in <2 seconds
- [ ] Findings are accurate with <10% false positive rate
- [ ] GitHub integration detects PR changes and scans automatically
- [ ] Critical alerts delivered within 1 minute of detection

### Non-Functional Requirements
- [ ] 99.9% uptime for dashboard
- [ ] API response time <500ms for 95th percentile
- [ ] Support 50+ concurrent scans
- [ ] Secure API key management
- [ ] GDPR-compliant data handling

---

## Environment Variables

```bash
# Frontend (.env.local)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_API_URL=

# Backend (.env)
SUPABASE_URL=
SUPABASE_SERVICE_KEY=
ANTHROPIC_API_KEY=
GITHUB_APP_ID=
GITHUB_APP_PRIVATE_KEY=
GITHUB_WEBHOOK_SECRET=
SLACK_WEBHOOK_URL=
N8N_WEBHOOK_URL=
```

---

## Cost Estimates

### Anthropic API (Monthly)

| Scan Type | Frequency | Tokens/Scan | Monthly Cost |
|-----------|-----------|-------------|--------------|
| Quick | 30x (daily) | 50K | ~$15 |
| Security | 20x (PRs) | 150K | ~$30 |
| Full | 4x (weekly) | 500K | ~$20 |
| **Total** | | | **~$65/month** |

### Infrastructure (Monthly)

| Service | Cost |
|---------|------|
| Vercel (Pro) | $20 |
| Supabase (Pro) | $25 |
| Cloud Run (Backend) | $10 |
| **Total** | **~$55/month** |

**Total Estimated Monthly Cost: ~$120/month**

---

## Appendix

### Code Structure

```
ngx-sentinel/
├── apps/
│   ├── dashboard/              # Next.js frontend
│   │   ├── app/
│   │   │   ├── page.tsx        # Overview
│   │   │   ├── findings/
│   │   │   ├── reports/
│   │   │   ├── repos/
│   │   │   └── settings/
│   │   ├── components/
│   │   ├── lib/
│   │   └── package.json
│   │
│   └── api/                    # FastAPI backend
│       ├── routers/
│       │   ├── scan.py
│       │   ├── findings.py
│       │   ├── reports.py
│       │   └── repos.py
│       ├── services/
│       │   └── sentinel/       # Agent system
│       │       ├── orchestrator.py
│       │       ├── agents/
│       │       │   ├── guardian.py
│       │       │   ├── auditor.py
│       │       │   ├── watcher.py
│       │       │   ├── scribe.py
│       │       │   ├── pulse.py
│       │       │   └── reporter.py
│       │       └── hooks.py
│       ├── models/
│       ├── main.py
│       └── requirements.txt
│
├── packages/
│   └── shared/                 # Shared types/utils
│       └── types/
│
├── supabase/
│   └── migrations/
│
├── .github/
│   └── workflows/
│
├── CLAUDE.md
├── README.md
└── package.json
```

---

**Document Status:** Ready for Implementation  
**Next Step:** Initialize repository and begin Phase 1
