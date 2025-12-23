"""Scan models for NGX SENTINEL API."""

from datetime import datetime
from enum import Enum
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class ScanType(str, Enum):
    """Types of scans available."""

    FULL = "full"
    SECURITY = "security"
    QUALITY = "quality"
    DEPS = "deps"
    DOCS = "docs"
    HEALTH = "health"
    QUICK = "quick"


class ScanStatus(str, Enum):
    """Status of a scan."""

    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class ScanCreate(BaseModel):
    """Request model for creating a new scan."""

    scan_type: ScanType = Field(default=ScanType.QUICK, description="Type of scan to run")
    repo_ids: Optional[list[UUID]] = Field(
        default=None,
        description="Specific repos to scan. If None, scan all active repos",
    )
    triggered_by: str = Field(default="manual", description="What triggered the scan")


class ScanResult(BaseModel):
    """Result from a single agent during a scan."""

    agent_id: str = Field(description="ID of the agent that produced this result")
    agent_name: str = Field(description="Name of the agent")
    status: str = Field(description="Status of the agent's scan")
    findings_count: int = Field(default=0, description="Number of findings")
    duration_seconds: float = Field(description="How long the agent took")
    raw_output: Optional[dict[str, Any]] = Field(
        default=None,
        description="Raw output from the agent",
    )
    error: Optional[str] = Field(default=None, description="Error message if failed")


class Scan(BaseModel):
    """Complete scan model."""

    id: UUID
    scan_type: ScanType
    status: ScanStatus
    triggered_by: str
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    duration_seconds: Optional[float] = None
    total_findings: int = 0
    critical_findings: int = 0
    high_findings: int = 0
    medium_findings: int = 0
    low_findings: int = 0
    agents_run: list[str] = Field(default_factory=list)
    agent_results: list[ScanResult] = Field(default_factory=list)
    error: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
