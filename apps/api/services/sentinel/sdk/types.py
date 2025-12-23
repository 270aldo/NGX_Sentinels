"""
NGX SENTINEL SDK - Type Definitions

Core types for agent definitions, options, and hooks.
"""

from dataclasses import dataclass, field
from typing import Any, Callable, Literal, Optional, Awaitable
from enum import Enum


class ModelName(str, Enum):
    """Available Claude models."""
    OPUS = "claude-opus-4-5-20250514"
    SONNET = "claude-sonnet-4-5-20250929"
    HAIKU = "claude-haiku-4-5-20251001"


MODEL_MAP = {
    "opus": ModelName.OPUS.value,
    "sonnet": ModelName.SONNET.value,
    "haiku": ModelName.HAIKU.value,
}


@dataclass
class AgentDefinition:
    """
    Definition of a specialist agent.

    Attributes:
        description: What the agent does (used for routing decisions)
        prompt: System prompt defining expertise and output format
        tools: List of tool names the agent can use
        model: Model to use (opus, sonnet, haiku)
    """
    description: str
    prompt: str
    tools: list[str] = field(default_factory=list)
    model: str = "sonnet"

    @property
    def model_id(self) -> str:
        """Get the full model ID."""
        return MODEL_MAP.get(self.model, self.model)


# Hook function signature
HookFunction = Callable[
    [dict[str, Any], Optional[str], Any],
    Awaitable[dict[str, Any]]
]


@dataclass
class HookMatcher:
    """
    Matcher for applying hooks to specific tools or all tools.

    Attributes:
        matcher: Optional tool name to match (None = all tools)
        hooks: List of hook functions to execute
    """
    hooks: list[HookFunction]
    matcher: Optional[str] = None

    def matches(self, tool_name: str) -> bool:
        """Check if this matcher applies to the given tool."""
        if self.matcher is None:
            return True
        return self.matcher == tool_name


@dataclass
class SandboxConfig:
    """Sandbox configuration for agent execution."""
    enabled: bool = True
    network: dict[str, Any] = field(default_factory=lambda: {
        "allowedDomains": ["github.com", "api.github.com"]
    })


@dataclass
class ClaudeAgentOptions:
    """
    Configuration options for agent execution.

    Attributes:
        agents: Dictionary of agent name to AgentDefinition
        hooks: Dictionary of hook event to list of HookMatchers
        allowed_tools: List of tools the orchestrator can use
        model: Model for the orchestrator
        sandbox: Sandbox configuration
        timeout_seconds: Maximum execution time
        betas: Beta features to enable
    """
    agents: dict[str, AgentDefinition] = field(default_factory=dict)
    hooks: dict[str, list[HookMatcher]] = field(default_factory=dict)
    allowed_tools: list[str] = field(default_factory=list)
    model: str = "claude-opus-4-5-20250514"
    sandbox: SandboxConfig = field(default_factory=SandboxConfig)
    timeout_seconds: int = 900
    betas: list[str] = field(default_factory=list)
    max_tokens: int = 16384


@dataclass
class ToolResult:
    """Result from tool execution."""
    success: bool
    output: Any
    error: Optional[str] = None
    tool_use_id: Optional[str] = None


@dataclass
class AgentMessage:
    """Message from agent execution."""
    type: Literal["text", "tool_use", "tool_result", "error", "complete"]
    content: Any
    agent_name: Optional[str] = None
    tool_name: Optional[str] = None
    tool_use_id: Optional[str] = None


@dataclass
class ScanContext:
    """Context passed to hooks during scan execution."""
    scan_id: str
    agent_name: str
    repositories: list[str]
    scan_type: str
    start_time: str
    metadata: dict[str, Any] = field(default_factory=dict)
