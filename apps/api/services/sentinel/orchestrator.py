"""
NGX SENTINEL - Multi-Agent Orchestrator
Central coordinator for digital infrastructure monitoring.
"""

import asyncio
import json
from datetime import datetime
from typing import Literal, AsyncIterator
from dataclasses import dataclass, field

from .sdk import (
    ClaudeAgentOptions,
    AgentDefinition,
    HookMatcher,
    query,
)

from .agents.guardian import GUARDIAN_AGENT
from .agents.auditor import AUDITOR_AGENT
from .agents.watcher import WATCHER_AGENT
from .agents.scribe import SCRIBE_AGENT
from .agents.pulse import PULSE_AGENT
from .agents.reporter import REPORTER_AGENT
from .hooks import (
    log_all_actions,
    block_dangerous_commands,
    rate_limit_check,
)


# Type definitions
ScanType = Literal["full", "security", "quality", "deps", "docs", "health", "quick"]


@dataclass
class ScanConfig:
    """Configuration for a scan operation."""
    scan_type: ScanType
    repositories: list[str]
    target_paths: list[str] = field(default_factory=list)
    exclude_patterns: list[str] = field(default_factory=lambda: [
        "node_modules",
        ".git",
        "__pycache__",
        "dist",
        "build",
        ".next",
    ])


@dataclass
class ScanResult:
    """Result from a complete scan."""
    scan_id: str
    scan_type: ScanType
    started_at: datetime
    completed_at: datetime
    findings: list[dict]
    summary: dict
    agents_invoked: list[str]
    total_tokens: int
    duration_ms: int


# Agent Registry
SENTINEL_AGENTS = {
    "guardian": GUARDIAN_AGENT,
    "auditor": AUDITOR_AGENT,
    "watcher": WATCHER_AGENT,
    "scribe": SCRIBE_AGENT,
    "pulse": PULSE_AGENT,
    "reporter": REPORTER_AGENT,
}


# Scan type to agents mapping
SCAN_AGENT_MAP: dict[ScanType, list[str]] = {
    "full": ["guardian", "auditor", "watcher", "scribe", "pulse"],
    "security": ["guardian"],
    "quality": ["auditor"],
    "deps": ["watcher"],
    "docs": ["scribe"],
    "health": ["pulse"],
    "quick": ["pulse", "watcher"],
}


# Orchestrator System Prompt
ORCHESTRATOR_PROMPT = """
You are the SENTINEL Orchestrator, the central intelligence coordinating NGX's digital infrastructure monitoring.

## Your Role
- Receive scan requests and determine which specialist agents to invoke
- Spawn agents in parallel when possible for efficiency
- Collect results from all agents
- Prioritize findings by severity and business impact
- Ensure comprehensive coverage of all target repositories

## Specialist Agents Available
- GUARDIAN: Security vulnerabilities (SQL injection, XSS, secrets, auth)
- AUDITOR: Code quality and patterns (lint, tests, TypeScript)
- WATCHER: Dependencies (CVEs, updates, breaking changes)
- SCRIBE: Documentation (sync, READMEs, OpenAPI)
- PULSE: Infrastructure (health, latency, errors)
- REPORTER: Consolidate and generate reports (always invoke at end)

## Scan Type Routing
1. "full" scan → Invoke GUARDIAN, AUDITOR, WATCHER, SCRIBE, PULSE in parallel, then REPORTER
2. "security" scan → GUARDIAN only, then REPORTER
3. "quality" scan → AUDITOR only, then REPORTER
4. "deps" scan → WATCHER only, then REPORTER
5. "docs" scan → SCRIBE only, then REPORTER
6. "health" scan → PULSE only, then REPORTER
7. "quick" scan → PULSE + WATCHER in parallel, then REPORTER

## Execution Pattern
1. Parse the scan configuration
2. Clone/checkout the target repositories
3. Spawn specialist agents based on scan type
4. Wait for all agents to complete
5. Invoke REPORTER to consolidate findings
6. Return structured result

## Output Format
After all agents complete, provide a structured JSON summary:
{
    "status": "completed",
    "findings_count": <number>,
    "critical_count": <number>,
    "high_count": <number>,
    "agents_invoked": [<list of agent names>],
    "execution_time_ms": <number>,
    "recommendations": [<list of top 3 actions>]
}
"""


def create_sentinel_options(
    scan_type: ScanType,
    repositories: list[str],
) -> ClaudeAgentOptions:
    """
    Create ClaudeAgentOptions configured for the specified scan type.
    
    Args:
        scan_type: Type of scan to perform
        repositories: List of repository paths/URLs to scan
        
    Returns:
        Configured ClaudeAgentOptions
    """
    # Determine which agents to include
    agent_keys = SCAN_AGENT_MAP[scan_type]
    agents_to_use = {k: SENTINEL_AGENTS[k] for k in agent_keys}
    
    # Always include reporter
    agents_to_use["reporter"] = SENTINEL_AGENTS["reporter"]
    
    return ClaudeAgentOptions(
        agents=agents_to_use,
        
        hooks={
            'PreToolUse': [
                HookMatcher(matcher='Bash', hooks=[
                    block_dangerous_commands,
                    rate_limit_check,
                ]),
                HookMatcher(hooks=[log_all_actions]),
            ],
            'PostToolUse': [
                HookMatcher(hooks=[log_all_actions]),
            ],
        },
        
        allowed_tools=[
            "Task",      # Required for spawning subagents
            "Read",      # File reading
            "Write",     # Report generation
            "Bash",      # Running tools
            "Glob",      # File discovery
            "Grep",      # Pattern searching
            "WebSearch", # CVE lookups
            "WebFetch",  # Webhook calls
        ],
        
        # Use Opus for orchestrator
        model="claude-opus-4-5-20250514",
        
        # Enable 1M context for large codebases
        betas=["context-1m-2025-08-07"],
        
        # Sandboxing for safety
        sandbox={
            "enabled": True,
            "network": {
                "allowedDomains": [
                    "api.anthropic.com",
                    "github.com",
                    "api.github.com",
                    "registry.npmjs.org",
                    "pypi.org",
                    "nvd.nist.gov",  # CVE database
                    "hooks.slack.com",  # Slack webhooks
                ]
            }
        },
        
        # Timeouts
        timeout_seconds=900,  # 15 minutes max
    )


def build_scan_prompt(config: ScanConfig) -> str:
    """
    Build the prompt for the orchestrator based on scan configuration.
    
    Args:
        config: Scan configuration
        
    Returns:
        Formatted prompt string
    """
    repos_str = "\n".join(f"- {repo}" for repo in config.repositories)
    targets_str = "\n".join(f"- {t}" for t in config.target_paths) if config.target_paths else "- All files"
    excludes_str = ", ".join(config.exclude_patterns)
    
    return f"""
Execute a "{config.scan_type}" scan on the following infrastructure:

## Repositories
{repos_str}

## Target Paths
{targets_str}

## Exclude Patterns
{excludes_str}

## Instructions
1. Spawn the appropriate specialist agents based on scan type "{config.scan_type}"
2. For full scans, run agents in parallel where possible
3. Wait for all specialist agents to complete
4. Invoke REPORTER agent to consolidate all findings
5. Return the final summary JSON

Begin the scan now.
"""


async def run_sentinel_scan(
    scan_type: ScanType,
    repositories: list[str],
    target_paths: list[str] | None = None,
) -> AsyncIterator[dict]:
    """
    Execute a SENTINEL scan across the specified repositories.
    
    Args:
        scan_type: Type of scan (full, security, quality, deps, docs, health, quick)
        repositories: List of repository paths or URLs
        target_paths: Optional specific paths to scan within repos
        
    Yields:
        Progress messages and final results
    """
    config = ScanConfig(
        scan_type=scan_type,
        repositories=repositories,
        target_paths=target_paths or [],
    )
    
    options = create_sentinel_options(scan_type, repositories)
    prompt = build_scan_prompt(config)
    
    start_time = datetime.now()
    
    # Yield start message
    yield {
        "type": "scan_started",
        "scan_type": scan_type,
        "repositories": repositories,
        "timestamp": start_time.isoformat(),
    }
    
    try:
        async for message in query(prompt=prompt, options=options):
            # Forward agent messages
            yield {
                "type": "agent_message",
                "content": message,
            }
            
    except Exception as e:
        yield {
            "type": "scan_error",
            "error": str(e),
            "timestamp": datetime.now().isoformat(),
        }
        return
    
    end_time = datetime.now()
    duration_ms = int((end_time - start_time).total_seconds() * 1000)
    
    # Yield completion message
    yield {
        "type": "scan_completed",
        "duration_ms": duration_ms,
        "timestamp": end_time.isoformat(),
    }


# Convenience functions for specific scan types
async def security_scan(repositories: list[str]) -> AsyncIterator[dict]:
    """Run a security-focused scan."""
    async for msg in run_sentinel_scan("security", repositories):
        yield msg


async def quality_scan(repositories: list[str]) -> AsyncIterator[dict]:
    """Run a code quality scan."""
    async for msg in run_sentinel_scan("quality", repositories):
        yield msg


async def full_scan(repositories: list[str]) -> AsyncIterator[dict]:
    """Run a comprehensive full scan."""
    async for msg in run_sentinel_scan("full", repositories):
        yield msg


async def quick_scan(repositories: list[str]) -> AsyncIterator[dict]:
    """Run a quick health and dependency check."""
    async for msg in run_sentinel_scan("quick", repositories):
        yield msg


# CLI Entry Point
if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="NGX SENTINEL Scanner")
    parser.add_argument(
        "--scan-type",
        type=str,
        choices=["full", "security", "quality", "deps", "docs", "health", "quick"],
        default="quick",
        help="Type of scan to run",
    )
    parser.add_argument(
        "--repos",
        type=str,
        nargs="+",
        default=["."],
        help="Repositories to scan",
    )
    
    args = parser.parse_args()
    
    async def main():
        async for msg in run_sentinel_scan(args.scan_type, args.repos):
            print(json.dumps(msg, indent=2, default=str))
    
    asyncio.run(main())
