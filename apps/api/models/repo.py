"""Repository models for NGX SENTINEL API."""

from datetime import datetime
from enum import Enum
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class RepoStatus(str, Enum):
    """Status of a repository."""

    ACTIVE = "active"
    PAUSED = "paused"
    DISCONNECTED = "disconnected"
    ERROR = "error"


class RepoCreate(BaseModel):
    """Request model for connecting a new repository."""

    github_url: str = Field(description="GitHub URL of the repository")
    branch: str = Field(default="main", description="Branch to scan")
    auto_scan: bool = Field(default=True, description="Enable automatic scanning")


class RepoUpdate(BaseModel):
    """Request model for updating a repository."""

    branch: Optional[str] = None
    auto_scan: Optional[bool] = None
    status: Optional[RepoStatus] = None


class Repo(BaseModel):
    """Complete repository model."""

    id: UUID
    github_id: int = Field(description="GitHub repository ID")
    name: str = Field(description="Repository name")
    full_name: str = Field(description="Full name (org/repo)")
    url: str = Field(description="GitHub URL")
    branch: str = Field(default="main", description="Branch being scanned")
    status: RepoStatus = RepoStatus.ACTIVE
    auto_scan: bool = True
    health_score: int = Field(default=100, ge=0, le=100, description="Health score 0-100")
    last_scan_at: Optional[datetime] = None
    last_scan_id: Optional[UUID] = None
    open_findings: int = 0
    critical_findings: int = 0
    installation_id: Optional[int] = Field(
        default=None,
        description="GitHub App installation ID",
    )
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
