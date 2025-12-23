"""
NGX SENTINEL SDK - Agent Execution

Core agent execution logic using the Anthropic Python SDK.
Handles tool use, hooks, and multi-turn conversations.
"""

import os
import json
import asyncio
from datetime import datetime
from typing import Any, AsyncIterator, Optional

from anthropic import AsyncAnthropic

from .types import (
    AgentDefinition,
    ClaudeAgentOptions,
    HookMatcher,
    ToolResult,
    AgentMessage,
    ScanContext,
)
from .tools import execute_tool, get_tool_definitions


def create_client() -> AsyncAnthropic:
    """Create an Anthropic client."""
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise ValueError("ANTHROPIC_API_KEY environment variable not set")
    return AsyncAnthropic(api_key=api_key)


async def run_hooks(
    event_type: str,
    hooks: dict[str, list[HookMatcher]],
    tool_name: str,
    input_data: dict[str, Any],
    tool_use_id: Optional[str],
    context: ScanContext,
) -> dict[str, Any]:
    """
    Run hooks for a tool event.

    Returns a dict that may contain:
    - decision: "block" to prevent tool execution
    - systemMessage: Message to inject
    """
    matchers = hooks.get(event_type, [])

    for matcher in matchers:
        if matcher.matches(tool_name):
            for hook_fn in matcher.hooks:
                try:
                    result = await hook_fn(input_data, tool_use_id, context)
                    if result.get("decision") == "block":
                        return result
                except Exception as e:
                    # Log but don't block on hook errors
                    print(f"Hook error: {e}")

    return {}


async def run_agent(
    agent: AgentDefinition,
    prompt: str,
    client: Optional[AsyncAnthropic] = None,
    context: Optional[ScanContext] = None,
    base_path: Optional[str] = None,
    hooks: Optional[dict[str, list[HookMatcher]]] = None,
    max_turns: int = 20,
) -> dict[str, Any]:
    """
    Run a single agent to completion.

    Args:
        agent: Agent definition to run
        prompt: User prompt/task for the agent
        client: Anthropic client (created if not provided)
        context: Scan context for hooks
        base_path: Base path for file operations
        hooks: Hooks to apply to tool calls
        max_turns: Maximum conversation turns

    Returns:
        Final agent response as a dictionary
    """
    if client is None:
        client = create_client()

    if context is None:
        context = ScanContext(
            scan_id="direct",
            agent_name=agent.description.split(".")[0],
            repositories=[base_path or "."],
            scan_type="direct",
            start_time=datetime.now().isoformat(),
        )

    if hooks is None:
        hooks = {}

    # Get tool definitions
    tools = get_tool_definitions(agent.tools)

    # Initial messages
    messages = [{"role": "user", "content": prompt}]

    # Track the final response
    final_response = None

    for turn in range(max_turns):
        # Make API call
        response = await client.messages.create(
            model=agent.model_id,
            max_tokens=8192,
            system=agent.prompt,
            tools=tools,
            messages=messages,
        )

        # Check if we're done
        if response.stop_reason == "end_turn":
            # Extract text response
            for block in response.content:
                if hasattr(block, 'text'):
                    final_response = block.text
            break

        # Handle tool use
        tool_results = []
        assistant_content = []

        for block in response.content:
            if hasattr(block, 'text'):
                assistant_content.append({"type": "text", "text": block.text})
            elif block.type == "tool_use":
                assistant_content.append({
                    "type": "tool_use",
                    "id": block.id,
                    "name": block.name,
                    "input": block.input,
                })

                # Prepare hook input
                hook_input = {
                    "tool_name": block.name,
                    "tool_input": block.input,
                }

                # Run PreToolUse hooks
                pre_result = await run_hooks(
                    "PreToolUse",
                    hooks,
                    block.name,
                    hook_input,
                    block.id,
                    context,
                )

                if pre_result.get("decision") == "block":
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": f"Blocked: {pre_result.get('systemMessage', 'Tool execution blocked')}",
                        "is_error": True,
                    })
                    continue

                # Execute tool
                result = await execute_tool(
                    block.name,
                    block.input,
                    base_path,
                )

                # Format result
                result_content = result.output if result.success else f"Error: {result.error}"

                # Run PostToolUse hooks
                post_input = {
                    "tool_name": block.name,
                    "tool_input": block.input,
                    "tool_result": result_content,
                }
                await run_hooks(
                    "PostToolUse",
                    hooks,
                    block.name,
                    post_input,
                    block.id,
                    context,
                )

                tool_results.append({
                    "type": "tool_result",
                    "tool_use_id": block.id,
                    "content": str(result_content)[:50000],  # Limit size
                })

        # Add assistant message with tool uses
        messages.append({"role": "assistant", "content": assistant_content})

        # Add tool results
        if tool_results:
            messages.append({"role": "user", "content": tool_results})

    # Parse final response as JSON if possible
    if final_response:
        try:
            # Look for JSON in markdown code blocks
            import re
            json_match = re.search(r'```json\s*(.*?)\s*```', final_response, re.DOTALL)
            if json_match:
                return json.loads(json_match.group(1))
            # Try parsing entire response as JSON
            return json.loads(final_response)
        except:
            return {"raw_response": final_response}

    return {"error": "No response received"}


async def query(
    prompt: str,
    options: ClaudeAgentOptions,
    base_path: Optional[str] = None,
) -> AsyncIterator[dict[str, Any]]:
    """
    Execute a query using the orchestrator with subagent support.

    This is the main entry point for multi-agent orchestration.

    Args:
        prompt: The orchestrator prompt
        options: Agent options including subagents and hooks
        base_path: Base path for file operations

    Yields:
        Progress messages and results
    """
    client = create_client()

    context = ScanContext(
        scan_id=datetime.now().strftime("%Y%m%d%H%M%S"),
        agent_name="orchestrator",
        repositories=[base_path or "."],
        scan_type="orchestrated",
        start_time=datetime.now().isoformat(),
    )

    # Build tool definitions including Task for subagents
    tool_names = options.allowed_tools.copy()
    if "Task" not in tool_names:
        tool_names.append("Task")

    tools = get_tool_definitions(tool_names)

    # Add subagent info to Task description
    agent_list = ", ".join(options.agents.keys())
    for tool in tools:
        if tool["name"] == "Task":
            tool["description"] = (
                f"Invoke a specialist subagent. Available agents: {agent_list}. "
                "Use this to delegate specialized tasks to expert agents."
            )

    # Initial messages
    messages = [{"role": "user", "content": prompt}]

    # Orchestrator loop
    max_turns = 50

    for turn in range(max_turns):
        yield {"type": "turn", "turn": turn + 1, "max_turns": max_turns}

        # Make API call
        response = await client.messages.create(
            model=options.model,
            max_tokens=options.max_tokens,
            system=_build_orchestrator_system_prompt(options),
            tools=tools,
            messages=messages,
        )

        # Check if done
        if response.stop_reason == "end_turn":
            for block in response.content:
                if hasattr(block, 'text'):
                    yield {"type": "complete", "content": block.text}
            break

        # Handle tool use
        tool_results = []
        assistant_content = []

        for block in response.content:
            if hasattr(block, 'text'):
                assistant_content.append({"type": "text", "text": block.text})
                yield {"type": "text", "content": block.text}

            elif block.type == "tool_use":
                assistant_content.append({
                    "type": "tool_use",
                    "id": block.id,
                    "name": block.name,
                    "input": block.input,
                })

                yield {
                    "type": "tool_use",
                    "tool": block.name,
                    "input": block.input,
                }

                # Handle Task tool (subagent invocation)
                if block.name == "Task":
                    agent_name = block.input.get("agent_name", "")
                    task_prompt = block.input.get("prompt", "")

                    if agent_name in options.agents:
                        yield {
                            "type": "subagent_start",
                            "agent": agent_name,
                            "prompt": task_prompt[:100] + "...",
                        }

                        # Run subagent
                        subagent = options.agents[agent_name]
                        subcontext = ScanContext(
                            scan_id=context.scan_id,
                            agent_name=agent_name,
                            repositories=context.repositories,
                            scan_type=context.scan_type,
                            start_time=datetime.now().isoformat(),
                        )

                        try:
                            result = await run_agent(
                                agent=subagent,
                                prompt=task_prompt,
                                client=client,
                                context=subcontext,
                                base_path=base_path,
                                hooks=options.hooks,
                            )

                            result_str = json.dumps(result, indent=2)

                            yield {
                                "type": "subagent_complete",
                                "agent": agent_name,
                                "result": result,
                            }

                            tool_results.append({
                                "type": "tool_result",
                                "tool_use_id": block.id,
                                "content": result_str[:50000],
                            })

                        except Exception as e:
                            error_msg = f"Agent {agent_name} failed: {str(e)}"
                            yield {"type": "subagent_error", "agent": agent_name, "error": str(e)}
                            tool_results.append({
                                "type": "tool_result",
                                "tool_use_id": block.id,
                                "content": error_msg,
                                "is_error": True,
                            })
                    else:
                        tool_results.append({
                            "type": "tool_result",
                            "tool_use_id": block.id,
                            "content": f"Unknown agent: {agent_name}. Available: {agent_list}",
                            "is_error": True,
                        })

                else:
                    # Regular tool execution
                    hook_input = {
                        "tool_name": block.name,
                        "tool_input": block.input,
                    }

                    # Run PreToolUse hooks
                    pre_result = await run_hooks(
                        "PreToolUse",
                        options.hooks,
                        block.name,
                        hook_input,
                        block.id,
                        context,
                    )

                    if pre_result.get("decision") == "block":
                        tool_results.append({
                            "type": "tool_result",
                            "tool_use_id": block.id,
                            "content": f"Blocked: {pre_result.get('systemMessage', 'Blocked')}",
                            "is_error": True,
                        })
                        yield {"type": "tool_blocked", "tool": block.name, "reason": pre_result.get("systemMessage")}
                        continue

                    # Execute tool
                    result = await execute_tool(block.name, block.input, base_path)

                    result_content = result.output if result.success else f"Error: {result.error}"

                    yield {
                        "type": "tool_result",
                        "tool": block.name,
                        "success": result.success,
                        "output_preview": str(result_content)[:200],
                    }

                    # Run PostToolUse hooks
                    post_input = {
                        "tool_name": block.name,
                        "tool_input": block.input,
                        "tool_result": result_content,
                    }
                    await run_hooks(
                        "PostToolUse",
                        options.hooks,
                        block.name,
                        post_input,
                        block.id,
                        context,
                    )

                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": str(result_content)[:50000],
                    })

        # Add messages
        messages.append({"role": "assistant", "content": assistant_content})
        if tool_results:
            messages.append({"role": "user", "content": tool_results})

    yield {"type": "finished", "total_turns": turn + 1}


def _build_orchestrator_system_prompt(options: ClaudeAgentOptions) -> str:
    """Build the system prompt for the orchestrator."""
    agent_descriptions = "\n".join(
        f"- **{name.upper()}**: {agent.description}"
        for name, agent in options.agents.items()
    )

    return f"""You are the SENTINEL Orchestrator, coordinating security scanning across NGX infrastructure.

## Available Specialist Agents
{agent_descriptions}

## Your Role
1. Analyze the scan request
2. Invoke appropriate specialist agents using the Task tool
3. Collect and consolidate results
4. Provide a final summary

## Instructions
- Use the Task tool to invoke agents: Task(agent_name="guardian", prompt="...")
- Run agents in parallel when their tasks are independent
- Wait for all agents to complete before summarizing
- Always invoke the reporter agent at the end to consolidate findings

## Output Format
After all agents complete, provide a JSON summary:
```json
{{
    "status": "completed",
    "findings_count": <number>,
    "critical_count": <number>,
    "high_count": <number>,
    "agents_invoked": [<list>],
    "recommendations": [<top 3 actions>]
}}
```
"""
