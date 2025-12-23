"""Repositories router for NGX SENTINEL API."""

from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from supabase import Client

from core.supabase import get_db
from models.repo import Repo, RepoCreate, RepoStatus, RepoUpdate

router = APIRouter()


@router.get("/", response_model=dict)
async def list_repos(
    status: Optional[RepoStatus] = None,
    limit: int = Query(default=20, le=50),
    offset: int = Query(default=0, ge=0),
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    List connected repositories.
    """
    # TODO: Fetch from database
    mock_repos = [
        {
            "id": "00000000-0000-0000-0000-000000000001",
            "github_id": 123456789,
            "name": "ngx-api",
            "full_name": "ngx-genesis/ngx-api",
            "url": "https://github.com/ngx-genesis/ngx-api",
            "branch": "main",
            "status": "active",
            "auto_scan": True,
            "health_score": 85,
            "last_scan_at": "2024-12-20T10:30:00Z",
            "open_findings": 5,
            "critical_findings": 2,
            "created_at": "2024-12-01T00:00:00Z",
            "updated_at": "2024-12-20T10:30:00Z",
        },
        {
            "id": "00000000-0000-0000-0000-000000000002",
            "github_id": 987654321,
            "name": "ngx-dashboard",
            "full_name": "ngx-genesis/ngx-dashboard",
            "url": "https://github.com/ngx-genesis/ngx-dashboard",
            "branch": "main",
            "status": "active",
            "auto_scan": True,
            "health_score": 92,
            "last_scan_at": "2024-12-20T10:30:00Z",
            "open_findings": 2,
            "critical_findings": 0,
            "created_at": "2024-12-01T00:00:00Z",
            "updated_at": "2024-12-20T10:30:00Z",
        },
    ]

    return {
        "repos": mock_repos,
        "total": len(mock_repos),
        "limit": limit,
        "offset": offset,
    }


@router.post("/", response_model=dict)
async def connect_repo(
    request: RepoCreate,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Connect a new GitHub repository to SENTINEL.
    """
    # TODO: Implement GitHub API integration
    # 1. Validate GitHub URL
    # 2. Check permissions via GitHub App
    # 3. Store in database
    # 4. Optionally trigger initial scan

    return {
        "id": "00000000-0000-0000-0000-000000000003",
        "github_url": request.github_url,
        "branch": request.branch,
        "auto_scan": request.auto_scan,
        "status": "active",
        "message": "Repository connected successfully",
    }


@router.get("/{repo_id}", response_model=dict)
async def get_repo(
    repo_id: UUID,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Get details of a specific repository.
    """
    # TODO: Fetch from database
    return {
        "id": str(repo_id),
        "github_id": 123456789,
        "name": "ngx-api",
        "full_name": "ngx-genesis/ngx-api",
        "url": "https://github.com/ngx-genesis/ngx-api",
        "branch": "main",
        "status": "active",
        "auto_scan": True,
        "health_score": 85,
        "last_scan_at": "2024-12-20T10:30:00Z",
        "last_scan_id": "00000000-0000-0000-0000-000000000010",
        "open_findings": 5,
        "critical_findings": 2,
        "installation_id": 12345,
        "created_at": "2024-12-01T00:00:00Z",
        "updated_at": "2024-12-20T10:30:00Z",
    }


@router.patch("/{repo_id}", response_model=dict)
async def update_repo(
    repo_id: UUID,
    update: RepoUpdate,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Update repository settings.
    """
    # TODO: Update in database
    return {
        "id": str(repo_id),
        "branch": update.branch,
        "auto_scan": update.auto_scan,
        "status": update.status.value if update.status else None,
        "message": "Repository updated successfully",
    }


@router.delete("/{repo_id}", response_model=dict)
async def disconnect_repo(
    repo_id: UUID,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Disconnect a repository from SENTINEL.

    This does not delete findings or scan history, but marks the repo as disconnected.
    """
    # TODO: Update status in database
    return {
        "id": str(repo_id),
        "status": "disconnected",
        "message": "Repository disconnected successfully",
    }


@router.post("/{repo_id}/scan", response_model=dict)
async def trigger_repo_scan(
    repo_id: UUID,
    scan_type: str = Query(default="quick", regex="^(full|quick|security)$"),
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Trigger a scan for a specific repository.
    """
    # TODO: Implement scan trigger
    return {
        "repo_id": str(repo_id),
        "scan_id": "00000000-0000-0000-0000-000000000099",
        "scan_type": scan_type,
        "status": "pending",
        "message": f"Triggered {scan_type} scan for repository",
    }


@router.get("/{repo_id}/findings", response_model=dict)
async def get_repo_findings(
    repo_id: UUID,
    status: Optional[str] = None,
    severity: Optional[str] = None,
    limit: int = Query(default=50, le=100),
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Get findings for a specific repository.
    """
    # TODO: Fetch from database
    return {
        "repo_id": str(repo_id),
        "findings": [],
        "total": 0,
        "limit": limit,
    }


@router.get("/{repo_id}/stats", response_model=dict)
async def get_repo_stats(
    repo_id: UUID,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Get statistics for a specific repository.
    """
    # TODO: Calculate from database
    return {
        "repo_id": str(repo_id),
        "health_score": 85,
        "health_trend": [80, 82, 85, 83, 85],
        "findings_by_severity": {
            "critical": 2,
            "high": 3,
            "medium": 5,
            "low": 2,
        },
        "findings_trend": [15, 12, 10, 12, 12],
        "scans_last_30_days": 24,
        "avg_scan_duration_seconds": 142.5,
    }
