"""Outbound managers data proxy for the frontend."""

from fastapi import APIRouter, Depends, HTTPException

from app.api.auth_config import current_user
from app.outbound_data_service import fetch_outbound_managers

router = APIRouter()


@router.get(
    "/managers-data",
    dependencies=[Depends(current_user)],
    summary="Get outbound managers data from external API",
)
async def get_outbound_managers_data():
    try:
        return await fetch_outbound_managers()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to fetch outbound managers data: {exc}",
        )
