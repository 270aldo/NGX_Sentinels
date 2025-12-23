"""Report models for NGX SENTINEL API."""

from datetime import datetime
from enum import Enum
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class ReportType(str, Enum):
    """Types of reports."""

    DAILY = "daily"
    WEEKLY = "weekly"
    PR = "pr"
    CRITICAL = "critical"


class ReportSummary(BaseModel):
    """Summary statistics for a report."""

    total_findings: int = 0
    critical: int = 0
    high: int = 0
    medium: int = 0
    low: int = 0
    resolved: int = 0
    new_since_last: int = 0
    repos_scanned: int = 0
    scan_duration_seconds: float = 0


class ReportCreate(BaseModel):
    """Request model for creating a new report."""

    scan_id: UUID = Field(description="ID of the scan this report is for")
    report_type: ReportType = Field(description="Type of report")
    title: str = Field(description="Title of the report")


class Report(BaseModel):
    """Complete report model."""

    id: UUID
    scan_id: UUID
    report_type: ReportType
    title: str
    summary: ReportSummary
    content: Optional[dict[str, Any]] = Field(
        default=None,
        description="Full report content as structured data",
    )
    markdown: Optional[str] = Field(
        default=None,
        description="Report content as markdown",
    )
    delivery_status: dict[str, str] = Field(
        default_factory=dict,
        description="Status of each delivery channel (slack, email, etc.)",
    )
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
