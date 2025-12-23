"""Supabase client configuration."""

from functools import lru_cache
from typing import Optional

from supabase import Client, create_client

from .config import settings


@lru_cache
def get_supabase_client() -> Optional[Client]:
    """
    Get cached Supabase client instance.

    Returns None if credentials are not configured.
    """
    if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_KEY:
        return None

    return create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_SERVICE_KEY,
    )


def get_db() -> Optional[Client]:
    """
    Dependency for getting Supabase client in routes.

    Usage:
        @router.get("/items")
        async def get_items(db: Client = Depends(get_db)):
            ...
    """
    return get_supabase_client()
