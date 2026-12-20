"""System overview and architecture inspection endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.system import ArchitectureResponse, SystemOverviewResponse
from app.services.system_service import get_architecture_spec, get_system_overview

router = APIRouter()


@router.get(
    "/overview",
    response_model=SystemOverviewResponse,
    summary="Live system runtime status, database counts, and pipeline phase map",
)
def system_overview(db: Session = Depends(get_db)) -> SystemOverviewResponse:
    return get_system_overview(db)


@router.get(
    "/architecture",
    response_model=ArchitectureResponse,
    summary="Layered architecture, database table metadata, and canonical schema specification",
)
def system_architecture(db: Session = Depends(get_db)) -> ArchitectureResponse:
    return get_architecture_spec(db)
