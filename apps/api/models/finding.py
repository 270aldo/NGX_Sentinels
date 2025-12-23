"""Finding models for NGX SENTINEL API."""

from datetime import datetime
from enum import Enum
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class FindingSeverity(str, Enum):
    """Severity levels for findings."""

    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class FindingStatus(str, Enum):
    """Status of a finding."""

    OPEN = "open"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    DISMISSED = "dismissed"


class FindingCategory(str, Enum):
    """Categories of findings."""

    SQL_INJECTION = "sql_injection"
    XSS = "xss"
    CSRF = "csrf"
    AUTH_BYPASS = "auth_bypass"
    SECRETS_EXPOSURE = "secrets_exposure"
    RLS_MISCONFIGURATION = "rls_misconfiguration"
    CVE = "cve"
    QUALITY = "quality"
    DOCUMENTATION = "documentation"
    INFRASTRUCTURE = "infrastructure"
    DEPENDENCY = "dependency"


class FindingCreate(BaseModel):
    """Request model for creating a new finding."""

    scan_id: UUID = Field(description="ID of the scan that found this")
    repo_id: UUID = Field(description="ID of the repository")
    agent_id: str = Field(description="ID of the agent that found this")
    title: str = Field(description="Short title of the finding")
    description: str = Field(description="Detailed description")
    severity: FindingSeverity = Field(description="Severity level")
    category: FindingCategory = Field(description="Category of the finding")
    file_path: Optional[str] = Field(default=None, description="Path to the file")
    line_number: Optional[int] = Field(default=None, description="Line number in file")
    code_snippet: Optional[str] = Field(default=None, description="Relevant code snippet")
    recommendation: Optional[str] = Field(
        default=None,
        description="Suggested fix or action",
    )
    metadata: Optional[dict[str, Any]] = Field(
        default=None,
        description="Additional metadata",
    )


class FindingUpdate(BaseModel):
    """Request model for updating a finding."""

    status: Optional[FindingStatus] = None
    assigned_to: Optional[str] = None
    notes: Optional[str] = None


class Finding(BaseModel):
    """Complete finding model."""

    id: UUID
    scan_id: UUID
    repo_id: UUID
    agent_id: str
    title: str
    description: str
    severity: FindingSeverity
    status: FindingStatus = FindingStatus.OPEN
    category: FindingCategory
    file_path: Optional[str] = None
    line_number: Optional[int] = None
    code_snippet: Optional[str] = None
    recommendation: Optional[str] = None
    assigned_to: Optional[str] = None
    notes: Optional[str] = None
    metadata: Optional[dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
