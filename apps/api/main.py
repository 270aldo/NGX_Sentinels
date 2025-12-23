"""
NGX SENTINEL API
Multi-agent security monitoring platform
"""

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import findings, repos, reports, scan, webhooks
from core.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan events."""
    # Startup
    print("🛡️  NGX SENTINEL API starting...")
    print(f"📡 Environment: {settings.ENVIRONMENT}")
    yield
    # Shutdown
    print("🛡️  NGX SENTINEL API shutting down...")


app = FastAPI(
    title="NGX SENTINEL API",
    description="Multi-agent security monitoring platform for NGX Genesis",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(scan.router, prefix="/api/v1/scan", tags=["Scan"])
app.include_router(findings.router, prefix="/api/v1/findings", tags=["Findings"])
app.include_router(reports.router, prefix="/api/v1/reports", tags=["Reports"])
app.include_router(repos.router, prefix="/api/v1/repos", tags=["Repositories"])
app.include_router(webhooks.router, prefix="/api/v1/webhooks", tags=["Webhooks"])


@app.get("/health")
async def health_check() -> dict[str, str]:
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "ngx-sentinel-api",
        "version": "0.1.0",
    }


@app.get("/")
async def root() -> dict[str, str]:
    """Root endpoint."""
    return {
        "message": "NGX SENTINEL API",
        "docs": "/docs",
        "health": "/health",
    }
