"""
NGX SENTINEL - Specialist Agents

Individual agent definitions for specific monitoring domains.
"""

from .guardian import GUARDIAN_AGENT
from .auditor import AUDITOR_AGENT
from .watcher import WATCHER_AGENT
from .scribe import SCRIBE_AGENT
from .pulse import PULSE_AGENT
from .reporter import REPORTER_AGENT

__all__ = [
    "GUARDIAN_AGENT",
    "AUDITOR_AGENT",
    "WATCHER_AGENT",
    "SCRIBE_AGENT",
    "PULSE_AGENT",
    "REPORTER_AGENT",
]
