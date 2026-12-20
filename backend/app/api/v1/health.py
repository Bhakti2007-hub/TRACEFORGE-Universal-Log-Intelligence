"""Health and database connectivity endpoints."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app import __version__
from app.config import get_settings
from app.database import check_database_connection, get_db
from app.schemas.health import HealthResponse
from app.services.system_service import get_uptime_seconds

router = APIRouter()


@router.get("/health", response_model=HealthResponse, summary="Service and database health check")
def health_check(response: Response, db: Session = Depends(get_db)) -> HealthResponse:
    settings = get_settings()
    db_connected = False
    try:
        db_connected = check_database_connection(db)
    except SQLAlchemyError:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE

    return HealthResponse(
        status="ok" if db_connected else "degraded",
        service=settings.app_name,
        version=__version__,
        environment=settings.environment,
        database_backend=settings.database_backend,
        database_connected=db_connected,
        timestamp=datetime.now(timezone.utc),
        uptime_seconds=get_uptime_seconds(),
    )
