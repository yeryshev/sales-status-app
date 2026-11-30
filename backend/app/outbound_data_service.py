"""Fetch outbound sales managers from the external JWT-protected API."""

from __future__ import annotations

import logging
import time
from typing import Any

import httpx
import jwt

from app.core.config import settings

logger = logging.getLogger(__name__)

DEFAULT_STATUS_ID = 3  # offline — statuses are not used for outbound managers


def build_outbound_jwt(secret: str, lifetime_seconds: int = 3600) -> str:
    payload = {"exp": int(time.time()) + lifetime_seconds}
    return jwt.encode(payload, secret, algorithm="HS256")


async def fetch_outbound_managers(
    url: str | None = None,
    secret: str | None = None,
    timeout: float = 60.0,
) -> list[dict[str, Any]]:
    outbound_url = url or (
        str(settings.OUTBOUND_DATA_URL) if settings.OUTBOUND_DATA_URL else None
    )
    outbound_secret = secret or settings.OUTBOUND_DATA_SECRET

    if not outbound_url or not outbound_secret:
        raise RuntimeError(
            "OUTBOUND_DATA_URL and OUTBOUND_DATA_SECRET must be configured"
        )

    token = build_outbound_jwt(outbound_secret)
    headers = {"Authorization": f"Bearer {token}"}

    async with httpx.AsyncClient(timeout=timeout) as client:
        response = await client.get(outbound_url, headers=headers)
        response.raise_for_status()
        data = response.json()

    if not isinstance(data, list):
        raise ValueError(
            f"Unexpected outbound data payload type: {type(data).__name__}"
        )

    return data


def map_outbound_user_fields(item: dict[str, Any]) -> dict[str, Any]:
    """Map external outbound payload fields to local User columns.

    Note: the upstream API uses the typo ``firtsName`` (not firstName).
    The upstream ``id`` must never be used as the local DB primary key.
    """
    email = (item.get("email") or "").strip().lower()
    if not email:
        raise ValueError("Outbound user is missing email")

    inside_id = item.get("insideId")
    if inside_id is None:
        raise ValueError(f"Outbound user {email} is missing insideId")

    telegram = item.get("telegram")
    if isinstance(telegram, str):
        telegram = telegram.lstrip("@").strip() or None

    return {
        "email": email,
        "first_name": item.get("firtsName") or item.get("firstName"),
        "second_name": item.get("lastName") or item.get("secondName"),
        "telegram": telegram,
        "inside_id": int(inside_id),
        "status_id": DEFAULT_STATUS_ID,
        "is_active": bool(item.get("isActive", True)),
        "is_manager": False,
        "is_account_manager": False,
        "is_cc_manager": False,
        "is_outbound_manager": True,
        "is_coordinator": False,
        "is_superuser": False,
        "is_verified": True,
        "department": item.get("department"),
        "position": item.get("position"),
    }
