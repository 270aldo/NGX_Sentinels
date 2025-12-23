"""Findings router for NGX SENTINEL API."""

from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from supabase import Client

from core.supabase import get_db
from models.finding import (
    Finding,
    FindingCategory,
    FindingCreate,
    FindingSeverity,
    FindingStatus,
    FindingUpdate,
)

router = APIRouter()


@router.get("/", response_model=dict)
async def list_findings(
    severity: Optional[FindingSeverity] = None,
    status: Optional[FindingStatus] = None,
    category: Optional[FindingCategory] = None,
    repo_id: Optional[UUID] = None,
    scan_id: Optional[UUID] = None,
    limit: int = Query(default=50, le=100),
    offset: int = Query(default=0, ge=0),
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    List findings with optional filters.
    """
    # TODO: Fetch from database with filters
    mock_findings = [
        {
            "id": "00000000-0000-0000-0000-000000000001",
            "scan_id": "00000000-0000-0000-0000-000000000010",
            "repo_id": "00000000-0000-0000-0000-000000000100",
            "agent_id": "sentinel_guardian",
            "title": "SQL Injection vulnerability in user query",
            "description": "User input is directly concatenated into SQL query",
            "severity": "critical",
            "status": "open",
            "category": "sql_injection",
            "file_path": "src/routes/users.py",
            "line_number": 45,
            "created_at": "2024-12-20T10:30:00Z",
            "updated_at": "2024-12-20T10:30:00Z",
        },
        {
            "id": "00000000-0000-0000-0000-000000000002",
            "scan_id": "00000000-0000-0000-0000-000000000010",
            "repo_id": "00000000-0000-0000-0000-000000000100",
            "agent_id": "sentinel_guardian",
            "title": "Missing rate limiting on login endpoint",
            "description": "Login endpoint lacks rate limiting",
            "severity": "high",
            "status": "open",
            "category": "auth_bypass",
            "file_path": "src/routes/auth.py",
            "line_number": 23,
            "created_at": "2024-12-20T10:30:00Z",
            "updated_at": "2024-12-20T10:30:00Z",
        },
    ]

    return {
        "findings": mock_findings,
        "total": len(mock_findings),
        "limit": limit,
        "offset": offset,
    }


@router.get("/{finding_id}", response_model=dict)
async def get_finding(
    finding_id: UUID,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Get a single finding by ID.
    """
    # TODO: Fetch from database
    return {
        "id": str(finding_id),
        "scan_id": "00000000-0000-0000-0000-000000000010",
        "repo_id": "00000000-0000-0000-0000-000000000100",
        "agent_id": "sentinel_guardian",
        "title": "SQL Injection vulnerability in user query",
        "description": "User input is directly concatenated into SQL query without proper sanitization. This could allow an attacker to execute arbitrary SQL commands.",
        "severity": "critical",
        "status": "open",
        "category": "sql_injection",
        "file_path": "src/routes/users.py",
        "line_number": 45,
        "code_snippet": 'query = f"SELECT * FROM users WHERE id = {user_id}"',
        "recommendation": "Use parameterized queries or an ORM to prevent SQL injection.",
        "created_at": "2024-12-20T10:30:00Z",
        "updated_at": "2024-12-20T10:30:00Z",
    }


@router.patch("/{finding_id}", response_model=dict)
async def update_finding(
    finding_id: UUID,
    update: FindingUpdate,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Update a finding's status, assignment, or notes.
    """
    # TODO: Update in database
    return {
        "id": str(finding_id),
        "status": update.status.value if update.status else "open",
        "assigned_to": update.assigned_to,
        "notes": update.notes,
        "message": "Finding updated successfully",
    }


@router.post("/bulk-update", response_model=dict)
async def bulk_update_findings(
    finding_ids: list[UUID],
    update: FindingUpdate,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Update multiple findings at once.
    """
    # TODO: Bulk update in database
    return {
        "updated_count": len(finding_ids),
        "status": update.status.value if update.status else None,
        "message": f"Updated {len(finding_ids)} findings",
    }


@router.get("/stats/summary", response_model=dict)
async def get_findings_summary(
    repo_id: Optional[UUID] = None,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Get summary statistics for findings.
    """
    # TODO: Calculate from database
    return {
        "total": 23,
        "by_severity": {
            "critical": 2,
            "high": 5,
            "medium": 10,
            "low": 6,
        },
        "by_status": {
            "open": 15,
            "in_progress": 3,
            "resolved": 4,
            "dismissed": 1,
        },
        "by_category": {
            "sql_injection": 2,
            "xss": 3,
            "secrets_exposure": 2,
            "cve": 5,
            "quality": 8,
            "documentation": 3,
        },
    }
