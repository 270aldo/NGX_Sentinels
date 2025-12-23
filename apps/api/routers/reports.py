"""Reports router for NGX SENTINEL API."""

from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from supabase import Client

from core.supabase import get_db
from models.report import Report, ReportCreate, ReportSummary, ReportType

router = APIRouter()


@router.get("/", response_model=dict)
async def list_reports(
    report_type: Optional[ReportType] = None,
    limit: int = Query(default=20, le=50),
    offset: int = Query(default=0, ge=0),
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    List reports with optional type filter.
    """
    # TODO: Fetch from database
    mock_reports = [
        {
            "id": "00000000-0000-0000-0000-000000000001",
            "scan_id": "00000000-0000-0000-0000-000000000010",
            "report_type": "weekly",
            "title": "Weekly Security Report",
            "summary": {
                "total_findings": 23,
                "critical": 2,
                "high": 5,
                "medium": 10,
                "low": 6,
                "resolved": 8,
                "new_since_last": 5,
                "repos_scanned": 4,
                "scan_duration_seconds": 754.2,
            },
            "created_at": "2024-12-20T09:00:00Z",
        },
        {
            "id": "00000000-0000-0000-0000-000000000002",
            "scan_id": "00000000-0000-0000-0000-000000000011",
            "report_type": "daily",
            "title": "Daily Quick Scan",
            "summary": {
                "total_findings": 7,
                "critical": 0,
                "high": 2,
                "medium": 3,
                "low": 2,
                "resolved": 1,
                "new_since_last": 2,
                "repos_scanned": 4,
                "scan_duration_seconds": 135.5,
            },
            "created_at": "2024-12-20T06:00:00Z",
        },
    ]

    return {
        "reports": mock_reports,
        "total": len(mock_reports),
        "limit": limit,
        "offset": offset,
    }


@router.get("/latest", response_model=dict)
async def get_latest_report(
    report_type: Optional[ReportType] = None,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Get the most recent report, optionally filtered by type.
    """
    # TODO: Fetch from database
    return {
        "id": "00000000-0000-0000-0000-000000000001",
        "scan_id": "00000000-0000-0000-0000-000000000010",
        "report_type": "weekly",
        "title": "Weekly Security Report",
        "summary": {
            "total_findings": 23,
            "critical": 2,
            "high": 5,
            "medium": 10,
            "low": 6,
            "resolved": 8,
            "new_since_last": 5,
            "repos_scanned": 4,
            "scan_duration_seconds": 754.2,
        },
        "delivery_status": {
            "slack": "delivered",
            "email": "pending",
        },
        "created_at": "2024-12-20T09:00:00Z",
    }


@router.get("/{report_id}", response_model=dict)
async def get_report(
    report_id: UUID,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Get a single report by ID with full content.
    """
    # TODO: Fetch from database
    return {
        "id": str(report_id),
        "scan_id": "00000000-0000-0000-0000-000000000010",
        "report_type": "weekly",
        "title": "Weekly Security Report",
        "summary": {
            "total_findings": 23,
            "critical": 2,
            "high": 5,
            "medium": 10,
            "low": 6,
            "resolved": 8,
            "new_since_last": 5,
            "repos_scanned": 4,
            "scan_duration_seconds": 754.2,
        },
        "content": {
            "overview": "Security posture improved by 5% this week.",
            "top_issues": [
                {
                    "title": "SQL Injection in users endpoint",
                    "severity": "critical",
                    "repo": "ngx-api",
                },
                {
                    "title": "XSS vulnerability in comments",
                    "severity": "critical",
                    "repo": "ngx-dashboard",
                },
            ],
            "quick_wins": [
                "Update lodash to v4.17.21",
                "Enable TypeScript strict mode",
            ],
            "trends": {
                "findings_trend": [25, 28, 23, 20, 23],
                "resolved_trend": [5, 8, 10, 12, 8],
            },
        },
        "markdown": "# Weekly Security Report\n\n## Overview\n\nSecurity posture improved by 5% this week...",
        "delivery_status": {
            "slack": "delivered",
            "email": "pending",
        },
        "created_at": "2024-12-20T09:00:00Z",
        "updated_at": "2024-12-20T09:00:00Z",
    }


@router.post("/{report_id}/deliver", response_model=dict)
async def deliver_report(
    report_id: UUID,
    channels: list[str] = Query(default=["slack"]),
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Manually trigger delivery of a report to specified channels.
    """
    # TODO: Implement delivery logic
    return {
        "report_id": str(report_id),
        "channels": channels,
        "status": "queued",
        "message": f"Report delivery queued for {', '.join(channels)}",
    }


@router.get("/{report_id}/export", response_model=dict)
async def export_report(
    report_id: UUID,
    format: str = Query(default="json", regex="^(json|markdown|pdf)$"),
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Export a report in the specified format.
    """
    # TODO: Implement export logic
    return {
        "report_id": str(report_id),
        "format": format,
        "download_url": f"/api/v1/reports/{report_id}/download?format={format}",
        "expires_in_seconds": 3600,
    }
