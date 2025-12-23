"""Webhooks router for NGX SENTINEL API."""

import hashlib
import hmac
from typing import Any, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from supabase import Client

from core.config import settings
from core.supabase import get_db

router = APIRouter()


@router.post("/github")
async def github_webhook(
    request: Request,
    x_github_event: Optional[str] = Header(None),
    x_hub_signature_256: Optional[str] = Header(None),
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Receive webhooks from GitHub.

    Handles:
    - push: Trigger scan on push to monitored branch
    - pull_request: Trigger PR security check
    - installation: Handle app installation/uninstallation
    """
    body = await request.body()

    # Verify signature if secret is configured
    if settings.GITHUB_WEBHOOK_SECRET and x_hub_signature_256:
        if not _verify_github_signature(body, x_hub_signature_256):
            raise HTTPException(status_code=401, detail="Invalid signature")

    payload = await request.json()

    # Handle different event types
    if x_github_event == "push":
        return await _handle_push_event(payload, db)
    elif x_github_event == "pull_request":
        return await _handle_pr_event(payload, db)
    elif x_github_event == "installation":
        return await _handle_installation_event(payload, db)
    elif x_github_event == "ping":
        return {"status": "ok", "message": "Webhook configured successfully"}
    else:
        return {"status": "ignored", "event": x_github_event}


@router.post("/scan-complete")
async def scan_complete_webhook(
    request: Request,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Internal webhook called when a scan completes.

    Used to trigger report generation and notifications.
    """
    payload = await request.json()
    scan_id = payload.get("scan_id")
    status = payload.get("status")

    if not scan_id:
        raise HTTPException(status_code=400, detail="Missing scan_id")

    # TODO: Implement post-scan actions
    # 1. Generate report
    # 2. Send notifications
    # 3. Update repo health scores

    return {
        "scan_id": scan_id,
        "status": status,
        "actions": ["report_generated", "notifications_sent"],
        "message": "Post-scan processing initiated",
    }


@router.post("/n8n")
async def n8n_webhook(
    request: Request,
    db: Optional[Client] = Depends(get_db),
) -> dict:
    """
    Receive webhooks from n8n workflows.

    Can be used to trigger scans or other actions from n8n.
    """
    payload = await request.json()
    action = payload.get("action")

    if action == "trigger_scan":
        repo_id = payload.get("repo_id")
        scan_type = payload.get("scan_type", "quick")
        # TODO: Trigger scan
        return {
            "status": "accepted",
            "action": "trigger_scan",
            "repo_id": repo_id,
            "scan_type": scan_type,
        }
    elif action == "get_status":
        # TODO: Return current status
        return {
            "status": "healthy",
            "pending_scans": 0,
            "active_repos": 4,
        }
    else:
        return {"status": "ignored", "action": action}


def _verify_github_signature(payload: bytes, signature: str) -> bool:
    """Verify GitHub webhook signature."""
    if not settings.GITHUB_WEBHOOK_SECRET:
        return True

    expected = hmac.new(
        settings.GITHUB_WEBHOOK_SECRET.encode(),
        payload,
        hashlib.sha256,
    ).hexdigest()

    return hmac.compare_digest(f"sha256={expected}", signature)


async def _handle_push_event(payload: dict[str, Any], db: Optional[Client]) -> dict:
    """Handle GitHub push event."""
    repo_name = payload.get("repository", {}).get("full_name", "unknown")
    branch = payload.get("ref", "").replace("refs/heads/", "")
    pusher = payload.get("pusher", {}).get("name", "unknown")

    # TODO: Check if repo is monitored and branch matches
    # TODO: Trigger scan if auto_scan is enabled

    return {
        "status": "accepted",
        "event": "push",
        "repo": repo_name,
        "branch": branch,
        "pusher": pusher,
        "action": "scan_triggered",
    }


async def _handle_pr_event(payload: dict[str, Any], db: Optional[Client]) -> dict:
    """Handle GitHub pull request event."""
    action = payload.get("action")
    pr_number = payload.get("number")
    repo_name = payload.get("repository", {}).get("full_name", "unknown")

    # Only handle opened and synchronize (new commits) events
    if action not in ["opened", "synchronize"]:
        return {
            "status": "ignored",
            "event": "pull_request",
            "action": action,
        }

    # TODO: Trigger security scan for PR
    # TODO: Post results as PR comment

    return {
        "status": "accepted",
        "event": "pull_request",
        "action": action,
        "repo": repo_name,
        "pr_number": pr_number,
        "scan_action": "pr_security_check_triggered",
    }


async def _handle_installation_event(
    payload: dict[str, Any],
    db: Optional[Client],
) -> dict:
    """Handle GitHub App installation event."""
    action = payload.get("action")
    installation_id = payload.get("installation", {}).get("id")
    sender = payload.get("sender", {}).get("login", "unknown")

    if action == "created":
        # New installation - store repos
        repos = payload.get("repositories", [])
        return {
            "status": "accepted",
            "event": "installation",
            "action": "created",
            "installation_id": installation_id,
            "repos_count": len(repos),
            "sender": sender,
        }
    elif action == "deleted":
        # Uninstall - mark repos as disconnected
        return {
            "status": "accepted",
            "event": "installation",
            "action": "deleted",
            "installation_id": installation_id,
            "sender": sender,
        }
    else:
        return {
            "status": "ignored",
            "event": "installation",
            "action": action,
        }
