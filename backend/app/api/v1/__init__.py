"""Version 1 REST API router aggregation."""

from fastapi import APIRouter

from app.api.v1 import health, system

api_v1_router = APIRouter()
api_v1_router.include_router(health.router, tags=["Health"])
api_v1_router.include_router(system.router, prefix="/system", tags=["System"])
