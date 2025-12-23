"""
NGX SENTINEL - Multi-Agent Orchestration System

This package contains the agent system for digital infrastructure monitoring:
- Orchestrator: Central coordinator
- Guardian: Security vulnerability scanner
- Auditor: Code quality enforcer
- Watcher: Dependency lifecycle manager
- Scribe: Documentation sync specialist
- Pulse: Infrastructure health monitor
- Reporter: Report generation and alerting
"""

from .orchestrator import (
    run_sentinel_scan,
    security_scan,
    quality_scan,
    full_scan,
    quick_scan,
    ScanConfig,
    ScanResult,
    ScanType,
)

__all__ = [
    "run_sentinel_scan",
    "security_scan",
    "quality_scan",
    "full_scan",
    "quick_scan",
    "ScanConfig",
    "ScanResult",
    "ScanType",
]
