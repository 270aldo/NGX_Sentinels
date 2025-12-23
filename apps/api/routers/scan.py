"""Scan router for NGX SENTINEL API."""

import asyncio
import json
from datetime import datetime
from typing import Optional
from uuid import UUID, uuid4

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from fastapi.responses import StreamingResponse
from supabase import Client

from core.supabase import get_db
from models.scan import Scan, ScanCreate, ScanResult, ScanStatus, ScanType
from services.sentinel.orchestrator import (
    run_sentinel_scan,
    SCAN_AGENT_MAP,
)

router = APIRouter()


# In-memory scan tracking (in production, use database)
active_scans: dict[str, dict] = {}


@router.post("/start", response_model=dict)
async def start_scan(
    request: ScanCreate,
    background_tasks: BackgroundTasks,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Start a new SENTINEL scan.

    The scan runs in the background and can be monitored via GET /scan/{id}.
    """
    scan_id = str(uuid4())

    # Initialize scan record
    active_scans[scan_id] = {
        "id": scan_id,
        "scan_type": request.scan_type.value,
        "status": "pending",
        "triggered_by": request.triggered_by,
        "started_at": datetime.now().isoformat(),
        "messages": [],
        "findings": [],
        "error": None,
    }

    # Get repositories to scan (default to current directory)
    repos = ["."]  # In production, fetch from database based on repo_ids

    # Start scan in background
    background_tasks.add_task(
        _run_scan_background,
        scan_id,
        request.scan_type.value,
        repos,
        db,
    )

    return {
        "scan_id": scan_id,
        "status": "pending",
        "message": f"Started {request.scan_type.value} scan",
        "agents": _get_agents_for_scan_type(request.scan_type),
    }


@router.post("/start/stream")
async def start_scan_stream(
    request: ScanCreate,
    db: Optional[Client] = Depends(get_db),
) -> StreamingResponse:
    """
    Start a new SENTINEL scan with streaming results.

    Returns a Server-Sent Events stream with real-time progress.
    """
    repos = ["."]  # In production, fetch from database

    async def event_generator():
        try:
            async for message in run_sentinel_scan(
                scan_type=request.scan_type.value,
                repositories=repos,
            ):
                yield f"data: {json.dumps(message)}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'error': str(e)})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )


@router.get("/{scan_id}", response_model=dict)
async def get_scan(
    scan_id: str,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Get the current status and details of a scan.
    """
    if scan_id in active_scans:
        return active_scans[scan_id]

    # TODO: Fetch from database if not in memory
    raise HTTPException(status_code=404, detail="Scan not found")


@router.get("/{scan_id}/results", response_model=dict)
async def get_scan_results(
    scan_id: str,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Get detailed results from each agent for a completed scan.
    """
    if scan_id in active_scans:
        scan = active_scans[scan_id]
        return {
            "scan_id": scan_id,
            "status": scan["status"],
            "messages": scan.get("messages", []),
            "findings": scan.get("findings", []),
            "error": scan.get("error"),
        }

    raise HTTPException(status_code=404, detail="Scan not found")


@router.post("/{scan_id}/cancel")
async def cancel_scan(
    scan_id: str,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Cancel a running scan.
    """
    if scan_id in active_scans:
        active_scans[scan_id]["status"] = "cancelled"
        return {
            "scan_id": scan_id,
            "status": "cancelled",
            "message": "Scan cancellation requested",
        }

    raise HTTPException(status_code=404, detail="Scan not found")


async def _run_scan_background(
    scan_id: str,
    scan_type: str,
    repositories: list[str],
    db: Optional[Client],
) -> None:
    """
    Run a scan in the background.
    """
    try:
        active_scans[scan_id]["status"] = "running"

        async for message in run_sentinel_scan(
            scan_type=scan_type,
            repositories=repositories,
        ):
            # Store messages
            active_scans[scan_id]["messages"].append(message)

            # Extract findings from subagent completions
            if message.get("type") == "subagent_complete":
                result = message.get("result", {})
                if isinstance(result, dict) and "findings" in result:
                    active_scans[scan_id]["findings"].extend(result["findings"])

            # Check for completion
            if message.get("type") == "scan_completed":
                active_scans[scan_id]["status"] = "completed"
                active_scans[scan_id]["completed_at"] = datetime.now().isoformat()
                active_scans[scan_id]["duration_ms"] = message.get("duration_ms")

            if message.get("type") == "scan_error":
                active_scans[scan_id]["status"] = "failed"
                active_scans[scan_id]["error"] = message.get("error")

    except Exception as e:
        active_scans[scan_id]["status"] = "failed"
        active_scans[scan_id]["error"] = str(e)


def _get_agents_for_scan_type(scan_type: ScanType) -> list[str]:
    """Get the list of agents for a given scan type."""
    return SCAN_AGENT_MAP.get(scan_type.value, [])
