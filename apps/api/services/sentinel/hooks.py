"""
NGX SENTINEL - Agent Hooks
Security guardrails, audit logging, and rate limiting for SENTINEL agents.
"""

import json
import time
from collections import defaultdict
from datetime import datetime
from typing import Any

# Audit log storage (in production, use database)
audit_log: list[dict] = []

# Rate limiting storage
rate_limits: dict[str, list[float]] = defaultdict(list)

# Blocked command patterns
BLOCKED_PATTERNS = [
    "rm -rf",
    "rm -r /",
    "sudo",
    "> /dev/",
    "chmod 777",
    "curl | bash",
    "curl | sh",
    "wget | bash",
    "wget | sh",
    "DROP TABLE",
    "DROP DATABASE",
    "DELETE FROM",
    "TRUNCATE",
    "shutdown",
    "reboot",
    "mkfs",
    "dd if=",
    ":(){:|:&};:",  # Fork bomb
    "mv /* ",
    "cat /dev/urandom",
]

# Rate limit configuration (calls per minute)
RATE_LIMITS = {
    "Bash": 30,
    "WebSearch": 20,
    "WebFetch": 50,
    "Write": 100,
}


async def log_all_actions(
    input_data: dict[str, Any],
    tool_use_id: str | None,
    context: Any,
) -> dict[str, Any]:
    """
    Log all tool calls for audit trail.
    
    This hook runs on both PreToolUse and PostToolUse events.
    """
    log_entry = {
        "timestamp": datetime.now().isoformat(),
        "tool_use_id": tool_use_id,
        "tool_name": input_data.get("tool_name"),
        "event_type": "tool_call",
        "agent": getattr(context, "agent_name", "orchestrator"),
    }
    
    # Add input for PreToolUse, result for PostToolUse
    if "tool_input" in input_data:
        log_entry["event_type"] = "pre_tool_use"
        # Sanitize sensitive data before logging
        tool_input = input_data.get("tool_input", {})
        log_entry["input_summary"] = _sanitize_for_log(tool_input)
    
    if "tool_result" in input_data:
        log_entry["event_type"] = "post_tool_use"
        result = input_data.get("tool_result", {})
        log_entry["result_summary"] = _truncate_result(result)
    
    audit_log.append(log_entry)
    
    # In production, send to database/logging service
    # await save_audit_log(log_entry)
    
    return {}


async def block_dangerous_commands(
    input_data: dict[str, Any],
    tool_use_id: str | None,
    context: Any,
) -> dict[str, Any]:
    """
    Block dangerous bash commands.
    
    Prevents execution of commands that could damage the system or
    access sensitive data inappropriately.
    """
    if input_data.get("tool_name") != "Bash":
        return {}
    
    command = input_data.get("tool_input", {}).get("command", "")
    command_lower = command.lower()
    
    for pattern in BLOCKED_PATTERNS:
        if pattern.lower() in command_lower:
            return {
                "decision": "block",
                "systemMessage": f"SENTINEL Security: Blocked dangerous command pattern '{pattern}'",
                "hookSpecificOutput": {
                    "hookEventName": "PreToolUse",
                    "permissionDecision": "deny",
                    "permissionDecisionReason": f"Security policy violation: '{pattern}' is not allowed",
                }
            }
    
    # Check for suspicious patterns
    suspicious_patterns = [
        ("eval", "Dynamic code execution"),
        ("exec", "Process execution"),
        ("system(", "System call"),
        ("nc -", "Netcat usage"),
        ("ncat", "Network tool"),
        ("nmap", "Network scanning"),
    ]
    
    for pattern, reason in suspicious_patterns:
        if pattern in command_lower:
            # Log but allow with warning
            audit_log.append({
                "timestamp": datetime.now().isoformat(),
                "event_type": "security_warning",
                "pattern": pattern,
                "reason": reason,
                "command": _sanitize_command(command),
            })
    
    return {}


async def rate_limit_check(
    input_data: dict[str, Any],
    tool_use_id: str | None,
    context: Any,
) -> dict[str, Any]:
    """
    Enforce rate limits on tool usage.
    
    Prevents agents from making excessive API calls or system operations.
    """
    tool_name = input_data.get("tool_name", "")
    
    if tool_name not in RATE_LIMITS:
        return {}
    
    now = time.time()
    window_start = now - 60  # 1 minute window
    
    # Clean old entries
    rate_limits[tool_name] = [
        t for t in rate_limits[tool_name] if t > window_start
    ]
    
    # Check limit
    limit = RATE_LIMITS[tool_name]
    if len(rate_limits[tool_name]) >= limit:
        return {
            "decision": "block",
            "systemMessage": f"Rate limit exceeded for {tool_name} ({limit}/minute)",
            "hookSpecificOutput": {
                "hookEventName": "PreToolUse",
                "permissionDecision": "deny",
                "permissionDecisionReason": f"Rate limit: {tool_name} limited to {limit} calls per minute",
            }
        }
    
    # Record this call
    rate_limits[tool_name].append(now)
    
    return {}


async def validate_file_paths(
    input_data: dict[str, Any],
    tool_use_id: str | None,
    context: Any,
) -> dict[str, Any]:
    """
    Validate file paths to prevent path traversal attacks.
    
    Ensures agents can only access files within allowed directories.
    """
    tool_name = input_data.get("tool_name", "")
    
    if tool_name not in ["Read", "Write", "Edit"]:
        return {}
    
    tool_input = input_data.get("tool_input", {})
    file_path = tool_input.get("path", "") or tool_input.get("file", "")
    
    # Blocked path patterns
    blocked_paths = [
        "/etc/passwd",
        "/etc/shadow",
        "~/.ssh",
        "~/.aws",
        "~/.config",
        "/var/log",
        "/proc",
        "/sys",
    ]
    
    for blocked in blocked_paths:
        if blocked in file_path:
            return {
                "decision": "block",
                "systemMessage": f"Access denied to sensitive path: {blocked}",
                "hookSpecificOutput": {
                    "hookEventName": "PreToolUse",
                    "permissionDecision": "deny",
                    "permissionDecisionReason": f"Path {file_path} contains blocked pattern",
                }
            }
    
    # Check for path traversal
    if ".." in file_path:
        normalized = _normalize_path(file_path)
        if not normalized.startswith("/workspace"):  # Adjust based on sandbox
            return {
                "decision": "block",
                "systemMessage": "Path traversal attempt detected",
                "hookSpecificOutput": {
                    "hookEventName": "PreToolUse",
                    "permissionDecision": "deny",
                    "permissionDecisionReason": "Path traversal not allowed",
                }
            }
    
    return {}


async def inject_scan_context(
    input_data: dict[str, Any],
    tool_use_id: str | None,
    context: Any,
) -> dict[str, Any]:
    """
    Inject scan-specific context into agent prompts.
    
    Ensures agents have access to current scan configuration.
    """
    # This hook can be used to inject dynamic context
    # For example, repository list, target paths, etc.
    return {}


# Helper Functions

def _sanitize_for_log(data: dict) -> dict:
    """Remove sensitive data before logging."""
    sanitized = {}
    sensitive_keys = ["password", "secret", "token", "key", "credential"]
    
    for key, value in data.items():
        if any(s in key.lower() for s in sensitive_keys):
            sanitized[key] = "[REDACTED]"
        elif isinstance(value, str) and len(value) > 500:
            sanitized[key] = value[:500] + "...[truncated]"
        else:
            sanitized[key] = value
    
    return sanitized


def _sanitize_command(command: str) -> str:
    """Sanitize command for safe logging."""
    # Redact potential secrets in command
    import re
    patterns = [
        (r'password[=:]\S+', 'password=[REDACTED]'),
        (r'token[=:]\S+', 'token=[REDACTED]'),
        (r'key[=:]\S+', 'key=[REDACTED]'),
        (r'secret[=:]\S+', 'secret=[REDACTED]'),
    ]
    
    result = command
    for pattern, replacement in patterns:
        result = re.sub(pattern, replacement, result, flags=re.IGNORECASE)
    
    return result


def _truncate_result(result: Any, max_length: int = 500) -> str:
    """Truncate result for logging."""
    if isinstance(result, str):
        if len(result) > max_length:
            return result[:max_length] + "...[truncated]"
        return result
    
    try:
        result_str = json.dumps(result)
        if len(result_str) > max_length:
            return result_str[:max_length] + "...[truncated]"
        return result_str
    except:
        return str(result)[:max_length]


def _normalize_path(path: str) -> str:
    """Normalize file path to prevent traversal."""
    import os
    # Remove .. components
    parts = []
    for part in path.split("/"):
        if part == "..":
            if parts:
                parts.pop()
        elif part and part != ".":
            parts.append(part)
    
    return "/" + "/".join(parts)


def get_audit_log() -> list[dict]:
    """Get current audit log entries."""
    return audit_log.copy()


def clear_audit_log() -> None:
    """Clear audit log (for testing)."""
    audit_log.clear()


def reset_rate_limits() -> None:
    """Reset rate limit counters (for testing)."""
    rate_limits.clear()
