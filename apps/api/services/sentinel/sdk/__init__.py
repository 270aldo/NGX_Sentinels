"""
NGX SENTINEL SDK - Claude Agent Framework

A local implementation of the Claude Agent SDK pattern using the Anthropic Python SDK.
Provides multi-agent orchestration, tools, and hooks for security scanning.
"""

from .types import (
    AgentDefinition,
    ClaudeAgentOptions,
    HookMatcher,
    ToolResult,
    AgentMessage,
    ScanContext,
)
from .agent import (
    query,
    run_agent,
    create_client,
)
from .tools import (
    AVAILABLE_TOOLS,
    execute_tool,
    get_tool_definitions,
)

__all__ = [
    # Types
    "AgentDefinition",
    "ClaudeAgentOptions",
    "HookMatcher",
    "ToolResult",
    "AgentMessage",
    "ScanContext",
    # Agent functions
    "query",
    "run_agent",
    "create_client",
    # Tools
    "AVAILABLE_TOOLS",
    "execute_tool",
    "get_tool_definitions",
]

# Alias for backwards compatibility
claude_agent_sdk = __import__(__name__)
