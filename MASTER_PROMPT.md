# MASTER PROMPT: NGX SENTINEL

Use this prompt to initialize Claude Code for building NGX SENTINEL.

---

## Initialization Prompt

Copy and paste this into Claude Code to begin:

```
Voy a construir NGX SENTINEL, una plataforma de vigilancia digital multi-agente para NGX GENESIS.

## Stack Técnico
- **Frontend**: Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Zustand, TanStack Query
- **Backend**: FastAPI (Python), Claude Agent SDK
- **Database**: Supabase (PostgreSQL)
- **Deploy**: Vercel (dashboard), Cloud Run (API)

## Arquitectura
Sistema multi-agente con 6 especialistas:
1. GUARDIAN - Seguridad (SQL injection, XSS, secrets)
2. AUDITOR - Calidad de código (lint, tests, patterns)
3. WATCHER - Dependencias (CVEs, updates)
4. SCRIBE - Documentación (sync, READMEs)
5. PULSE - Infraestructura (health, latency)
6. REPORTER - Consolidación y alertas

## Estructura del Proyecto
```
ngx-sentinel/
├── apps/
│   ├── dashboard/          # Next.js 15
│   └── api/                # FastAPI + Agent SDK
├── packages/shared/        # Tipos compartidos
├── supabase/migrations/    # Schema DB
└── .github/workflows/      # CI/CD
```

## Fase Actual: 1 - Core Infrastructure

**Tareas:**
1. Inicializar monorepo con pnpm workspaces
2. Crear Next.js dashboard con:
   - App Router
   - Tailwind + shadcn/ui setup
   - Layout base con sidebar
   - Placeholder pages (/, /findings, /reports, /repos, /settings)
3. Crear FastAPI backend con:
   - Estructura de routers
   - Conexión Supabase
   - Health endpoint
4. Configurar Supabase:
   - Crear migrations con schema completo
   - Configurar RLS policies

**Empezar con:**
- Crear la estructura base del proyecto
- Configurar package.json root con workspaces
- Inicializar Next.js dashboard

Por favor lee el PRD.md y CLAUDE.md para contexto completo.
```

---

## Alternative Quick Start Prompt

For a faster initialization:

```
Build NGX SENTINEL from the PRD.md - a multi-agent security monitoring platform.

Start with Phase 1:
1. Set up pnpm monorepo (apps/dashboard, apps/api, packages/shared)
2. Initialize Next.js 15 dashboard with shadcn/ui
3. Create FastAPI backend skeleton
4. Set up Supabase schema

Read CLAUDE.md for code patterns and PRD.md for full requirements.
```

---

## Phase-Specific Prompts

### Phase 2: Agent System

```
Continúo con NGX SENTINEL - Fase 2: Sistema de Agentes.

Necesito implementar el sistema de agentes usando Claude Agent SDK:

1. Crear orchestrator.py con:
   - SENTINEL_AGENTS dict con los 6 agentes
   - ClaudeAgentOptions con hooks de logging y seguridad
   - Función run_sentinel_scan() async

2. Implementar cada agente en apps/api/services/sentinel/agents/:
   - guardian.py - Security scanner
   - auditor.py - Code quality
   - watcher.py - Dependencies
   - scribe.py - Documentation
   - pulse.py - Infrastructure
   - reporter.py - Output consolidation

3. Configurar hooks en hooks.py:
   - audit_log: Log all tool calls
   - block_dangerous_commands: Security guardrail
   - rate_limit: Prevent abuse

Seguir los prompts de sistema definidos en PRD.md para cada agente.
```

### Phase 3: GitHub Integration

```
Continúo con NGX SENTINEL - Fase 3: GitHub Integration.

Implementar integración con GitHub:

1. Crear GitHub App configuration
2. Implementar webhook receiver en apps/api/routers/webhooks.py
3. Crear servicio de GitHub en apps/api/services/github/:
   - client.py - GitHub API wrapper
   - repos.py - Repository management
   - cloner.py - Clone repos for scanning

4. Endpoints:
   - POST /api/v1/repos - Connect repo
   - GET /api/v1/repos - List repos
   - DELETE /api/v1/repos/{id} - Disconnect
   - POST /api/v1/webhooks/github - Receive webhooks

5. GitHub Actions workflow for PR checks
```

### Phase 4: Dashboard UI

```
Continúo con NGX SENTINEL - Fase 4: Dashboard UI.

Implementar todas las vistas del dashboard:

1. Overview (/) - Main dashboard
   - ScoreCards para cada categoría
   - Recent findings list
   - Repository status grid
   - Scan button with dropdown

2. Findings (/findings)
   - Filterable table
   - Filter bar (severity, category, repo, date)
   - Finding detail modal
   - Bulk actions

3. Reports (/reports)
   - Report list with cards
   - Report viewer
   - Export functionality

4. Repos (/repos)
   - Connected repos grid
   - Connect new repo modal
   - Per-repo config

5. Settings (/settings)
   - Notifications config
   - Scan schedules
   - API keys

Usar shadcn/ui para todos los componentes. Seguir patrones de CLAUDE.md.
```

### Phase 5: Polish & Deploy

```
Continúo con NGX SENTINEL - Fase 5: Polish & Deploy.

Tareas finales:

1. Alerting:
   - Slack integration
   - Email notifications (optional)
   - n8n webhook for custom workflows

2. Testing:
   - Unit tests for agents
   - API endpoint tests
   - E2E tests con Playwright

3. Documentation:
   - README.md completo
   - API documentation (OpenAPI)
   - Deployment guide

4. Deployment:
   - Vercel configuration
   - Cloud Run Dockerfile
   - GitHub Actions CI/CD

5. Performance:
   - Dashboard loading optimization
   - API response caching
   - Rate limiting
```

---

## Context Commands

Use these to provide additional context during development:

### Show Agent System Context
```
Show me the agent definitions and hooks pattern from apps/api/services/sentinel/
```

### Show API Pattern
```
Show me the FastAPI router patterns from apps/api/routers/
```

### Show Component Pattern
```
Show me the shadcn/ui component patterns from apps/dashboard/components/
```

---

## Completion Verification

Before marking each phase complete, verify:

### Phase 1 Checklist
- [ ] `pnpm install` runs without errors
- [ ] `pnpm dev` starts both dashboard and API
- [ ] Dashboard loads at localhost:3000
- [ ] API health check works at localhost:8000/health
- [ ] Supabase tables created

### Phase 2 Checklist
- [ ] Orchestrator can spawn agents
- [ ] Each agent returns structured JSON
- [ ] Hooks log all tool calls
- [ ] Quick scan completes in <30 seconds

### Phase 3 Checklist
- [ ] Can connect GitHub repository
- [ ] Webhook receives push events
- [ ] Repository can be cloned for scanning
- [ ] PR check workflow triggers

### Phase 4 Checklist
- [ ] All pages render without errors
- [ ] Filters work on findings page
- [ ] Can trigger scan from UI
- [ ] Real-time updates work

### Phase 5 Checklist
- [ ] All tests pass
- [ ] Vercel deployment works
- [ ] API deployed to Cloud Run
- [ ] Slack alerts work

---

## Error Recovery Prompts

### If Agent System Fails
```
El sistema de agentes está fallando. Ayúdame a debuggear:
1. Revisar que ANTHROPIC_API_KEY está configurado
2. Verificar que los tools están correctamente definidos
3. Revisar logs de hooks para ver qué está pasando
4. Simplificar a un solo agente para aislar el problema
```

### If Dashboard Crashes
```
El dashboard de Next.js está crasheando. Revisar:
1. Errores en console del navegador
2. Errores de TypeScript (`pnpm typecheck`)
3. Componentes 'use client' que deberían ser Server Components
4. Imports incorrectos de shadcn/ui
```

### If API Returns 500
```
La API de FastAPI retorna 500. Diagnosticar:
1. Revisar logs de uvicorn
2. Verificar conexión a Supabase
3. Revisar modelos Pydantic
4. Revisar que environment variables están configuradas
```
