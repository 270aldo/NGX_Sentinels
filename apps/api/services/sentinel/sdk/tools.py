"""
NGX SENTINEL SDK - Tool Definitions and Execution

Implements tools that agents can use during scanning.
"""

import asyncio
import os
import subprocess
import glob as glob_module
import re
from pathlib import Path
from typing import Any, Optional

from .types import ToolResult


# Tool schemas for Claude API
TOOL_SCHEMAS = {
    "Read": {
        "name": "Read",
        "description": "Read the contents of a file at the specified path",
        "input_schema": {
            "type": "object",
            "properties": {
                "path": {
                    "type": "string",
                    "description": "Absolute or relative path to the file to read"
                },
                "offset": {
                    "type": "integer",
                    "description": "Line number to start reading from (optional)"
                },
                "limit": {
                    "type": "integer",
                    "description": "Maximum number of lines to read (optional)"
                }
            },
            "required": ["path"]
        }
    },
    "Glob": {
        "name": "Glob",
        "description": "Find files matching a glob pattern",
        "input_schema": {
            "type": "object",
            "properties": {
                "pattern": {
                    "type": "string",
                    "description": "Glob pattern to match (e.g., '**/*.py', 'src/**/*.ts')"
                },
                "path": {
                    "type": "string",
                    "description": "Base directory to search in (optional)"
                }
            },
            "required": ["pattern"]
        }
    },
    "Grep": {
        "name": "Grep",
        "description": "Search for a pattern in files",
        "input_schema": {
            "type": "object",
            "properties": {
                "pattern": {
                    "type": "string",
                    "description": "Regular expression pattern to search for"
                },
                "path": {
                    "type": "string",
                    "description": "File or directory to search in"
                },
                "glob": {
                    "type": "string",
                    "description": "Glob pattern to filter files (optional)"
                }
            },
            "required": ["pattern"]
        }
    },
    "Bash": {
        "name": "Bash",
        "description": "Execute a bash command",
        "input_schema": {
            "type": "object",
            "properties": {
                "command": {
                    "type": "string",
                    "description": "The bash command to execute"
                },
                "timeout": {
                    "type": "integer",
                    "description": "Timeout in seconds (default: 30)"
                }
            },
            "required": ["command"]
        }
    },
    "Write": {
        "name": "Write",
        "description": "Write content to a file",
        "input_schema": {
            "type": "object",
            "properties": {
                "path": {
                    "type": "string",
                    "description": "Path to the file to write"
                },
                "content": {
                    "type": "string",
                    "description": "Content to write to the file"
                }
            },
            "required": ["path", "content"]
        }
    },
    "Task": {
        "name": "Task",
        "description": "Invoke a specialist subagent to perform a task",
        "input_schema": {
            "type": "object",
            "properties": {
                "agent_name": {
                    "type": "string",
                    "description": "Name of the agent to invoke (guardian, auditor, watcher, scribe, pulse, reporter)"
                },
                "prompt": {
                    "type": "string",
                    "description": "Task instructions for the agent"
                }
            },
            "required": ["agent_name", "prompt"]
        }
    },
    "WebSearch": {
        "name": "WebSearch",
        "description": "Search the web for information (CVE databases, documentation, etc.)",
        "input_schema": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "Search query"
                },
                "max_results": {
                    "type": "integer",
                    "description": "Maximum number of results to return (default: 5)"
                }
            },
            "required": ["query"]
        }
    },
    "WebFetch": {
        "name": "WebFetch",
        "description": "Fetch content from a URL (for webhooks, APIs, etc.)",
        "input_schema": {
            "type": "object",
            "properties": {
                "url": {
                    "type": "string",
                    "description": "URL to fetch"
                },
                "method": {
                    "type": "string",
                    "description": "HTTP method (GET, POST, etc.)",
                    "default": "GET"
                },
                "headers": {
                    "type": "object",
                    "description": "Optional HTTP headers"
                },
                "body": {
                    "type": "string",
                    "description": "Optional request body for POST/PUT"
                }
            },
            "required": ["url"]
        }
    },
}


def get_tool_definitions(tool_names: list[str]) -> list[dict]:
    """Get tool definitions for the specified tools."""
    return [TOOL_SCHEMAS[name] for name in tool_names if name in TOOL_SCHEMAS]


# Available tool implementations
AVAILABLE_TOOLS = list(TOOL_SCHEMAS.keys())


async def execute_tool(
    tool_name: str,
    tool_input: dict[str, Any],
    base_path: Optional[str] = None,
) -> ToolResult:
    """
    Execute a tool with the given input.

    Args:
        tool_name: Name of the tool to execute
        tool_input: Input parameters for the tool
        base_path: Base path for file operations

    Returns:
        ToolResult with success status and output
    """
    try:
        if tool_name == "Read":
            return await _execute_read(tool_input, base_path)
        elif tool_name == "Glob":
            return await _execute_glob(tool_input, base_path)
        elif tool_name == "Grep":
            return await _execute_grep(tool_input, base_path)
        elif tool_name == "Bash":
            return await _execute_bash(tool_input)
        elif tool_name == "Write":
            return await _execute_write(tool_input, base_path)
        elif tool_name == "WebSearch":
            return await _execute_web_search(tool_input)
        elif tool_name == "WebFetch":
            return await _execute_web_fetch(tool_input)
        else:
            return ToolResult(
                success=False,
                output=None,
                error=f"Unknown tool: {tool_name}"
            )
    except Exception as e:
        return ToolResult(
            success=False,
            output=None,
            error=str(e)
        )


async def _execute_read(
    tool_input: dict[str, Any],
    base_path: Optional[str] = None,
) -> ToolResult:
    """Read a file."""
    path = tool_input.get("path", "")
    offset = tool_input.get("offset", 0)
    limit = tool_input.get("limit", 2000)

    if base_path and not os.path.isabs(path):
        path = os.path.join(base_path, path)

    if not os.path.exists(path):
        return ToolResult(success=False, output=None, error=f"File not found: {path}")

    try:
        with open(path, 'r', encoding='utf-8', errors='replace') as f:
            lines = f.readlines()

        # Apply offset and limit
        selected_lines = lines[offset:offset + limit]

        # Format with line numbers
        content = ""
        for i, line in enumerate(selected_lines, start=offset + 1):
            content += f"{i:>6}│{line}"

        return ToolResult(success=True, output=content)
    except Exception as e:
        return ToolResult(success=False, output=None, error=str(e))


async def _execute_glob(
    tool_input: dict[str, Any],
    base_path: Optional[str] = None,
) -> ToolResult:
    """Find files matching a pattern."""
    pattern = tool_input.get("pattern", "")
    path = tool_input.get("path", base_path or ".")

    if base_path and not os.path.isabs(path):
        path = os.path.join(base_path, path)

    full_pattern = os.path.join(path, pattern)

    try:
        matches = glob_module.glob(full_pattern, recursive=True)
        # Limit results
        matches = sorted(matches)[:100]

        return ToolResult(success=True, output="\n".join(matches))
    except Exception as e:
        return ToolResult(success=False, output=None, error=str(e))


async def _execute_grep(
    tool_input: dict[str, Any],
    base_path: Optional[str] = None,
) -> ToolResult:
    """Search for pattern in files."""
    pattern = tool_input.get("pattern", "")
    path = tool_input.get("path", base_path or ".")
    glob_pattern = tool_input.get("glob", None)

    if base_path and not os.path.isabs(path):
        path = os.path.join(base_path, path)

    try:
        regex = re.compile(pattern, re.IGNORECASE)
        results = []

        # Find files to search
        if os.path.isfile(path):
            files = [path]
        elif glob_pattern:
            files = glob_module.glob(os.path.join(path, glob_pattern), recursive=True)
        else:
            files = glob_module.glob(os.path.join(path, "**/*"), recursive=True)

        for file_path in files[:200]:  # Limit files
            if not os.path.isfile(file_path):
                continue

            try:
                with open(file_path, 'r', encoding='utf-8', errors='replace') as f:
                    for i, line in enumerate(f, start=1):
                        if regex.search(line):
                            results.append(f"{file_path}:{i}: {line.strip()}")

                            if len(results) >= 100:  # Limit results
                                break
            except:
                continue

            if len(results) >= 100:
                break

        return ToolResult(success=True, output="\n".join(results))
    except Exception as e:
        return ToolResult(success=False, output=None, error=str(e))


async def _execute_bash(tool_input: dict[str, Any]) -> ToolResult:
    """Execute a bash command."""
    command = tool_input.get("command", "")
    timeout = tool_input.get("timeout", 30)

    try:
        process = await asyncio.create_subprocess_shell(
            command,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            cwd=os.getcwd(),
        )

        stdout, stderr = await asyncio.wait_for(
            process.communicate(),
            timeout=timeout
        )

        output = stdout.decode('utf-8', errors='replace')
        if stderr:
            output += "\n[stderr]\n" + stderr.decode('utf-8', errors='replace')

        return ToolResult(
            success=process.returncode == 0,
            output=output[:50000],  # Limit output
            error=None if process.returncode == 0 else f"Exit code: {process.returncode}"
        )
    except asyncio.TimeoutError:
        return ToolResult(success=False, output=None, error="Command timed out")
    except Exception as e:
        return ToolResult(success=False, output=None, error=str(e))


async def _execute_write(
    tool_input: dict[str, Any],
    base_path: Optional[str] = None,
) -> ToolResult:
    """Write content to a file."""
    path = tool_input.get("path", "")
    content = tool_input.get("content", "")

    if base_path and not os.path.isabs(path):
        path = os.path.join(base_path, path)

    try:
        # Create directories if needed
        os.makedirs(os.path.dirname(path), exist_ok=True)

        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)

        return ToolResult(success=True, output=f"Successfully wrote {len(content)} bytes to {path}")
    except Exception as e:
        return ToolResult(success=False, output=None, error=str(e))


async def _execute_web_search(tool_input: dict[str, Any]) -> ToolResult:
    """
    Simulate web search for security information.

    In production, integrate with a real search API (Google, Bing, etc.)
    For now, returns a structured placeholder that agents can work with.
    """
    query = tool_input.get("query", "")
    max_results = tool_input.get("max_results", 5)

    # For security scanning, provide helpful context about common databases
    security_databases = {
        "cve": "https://nvd.nist.gov/vuln/search",
        "npm": "https://www.npmjs.com/advisories",
        "pypi": "https://pypi.org/security/",
        "github": "https://github.com/advisories",
    }

    result = {
        "query": query,
        "note": "WebSearch is a placeholder. In production, integrate with search API.",
        "suggested_resources": security_databases,
        "recommendation": f"For '{query}', check NVD (nvd.nist.gov) for CVEs or the relevant package registry advisories.",
    }

    return ToolResult(
        success=True,
        output=str(result),
    )


async def _execute_web_fetch(tool_input: dict[str, Any]) -> ToolResult:
    """
    Fetch content from a URL.

    Supports webhooks (Slack, etc.) and API calls.
    """
    import httpx

    url = tool_input.get("url", "")
    method = tool_input.get("method", "GET").upper()
    headers = tool_input.get("headers", {})
    body = tool_input.get("body")

    if not url:
        return ToolResult(success=False, output=None, error="URL is required")

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            if method == "GET":
                response = await client.get(url, headers=headers)
            elif method == "POST":
                response = await client.post(url, headers=headers, content=body)
            elif method == "PUT":
                response = await client.put(url, headers=headers, content=body)
            elif method == "DELETE":
                response = await client.delete(url, headers=headers)
            else:
                return ToolResult(
                    success=False,
                    output=None,
                    error=f"Unsupported HTTP method: {method}"
                )

            result = {
                "status_code": response.status_code,
                "headers": dict(response.headers),
                "body": response.text[:10000],  # Limit response size
            }

            return ToolResult(
                success=response.status_code < 400,
                output=str(result),
                error=None if response.status_code < 400 else f"HTTP {response.status_code}",
            )

    except httpx.TimeoutException:
        return ToolResult(success=False, output=None, error="Request timed out")
    except Exception as e:
        return ToolResult(success=False, output=None, error=str(e))
