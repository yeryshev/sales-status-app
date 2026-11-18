import asyncio
from types import SimpleNamespace
from typing import cast
from unittest.mock import patch

import httpx

from app.models import User
from app.utils import (
    MANGO_REJECTED_DETAIL,
    MANGO_TIMEOUT_DETAIL,
    MANGO_UNREACHABLE_DETAIL,
    MangoStatusResult,
    change_mango_status,
)


def _user(mango_user_id: int | None = 42) -> User:
    return cast(User, SimpleNamespace(id=1, mango_user_id=mango_user_id))


class _Client:
    def __init__(self, action):
        self._action = action

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_args):
        return False

    async def post(self, *_args, **_kwargs):
        return await self._action()


def _run(action) -> MangoStatusResult:
    async def scenario():
        with patch("app.utils.httpx.AsyncClient", return_value=_Client(action)):
            return await change_mango_status(_user(), 1)

    return asyncio.run(scenario())


def test_mango_timeout_leaves_panel_status_unchanged() -> None:
    async def action():
        raise httpx.ReadTimeout("slow")

    result = _run(action)

    assert result.ok is False
    assert result.detail == MANGO_TIMEOUT_DETAIL


def test_mango_rejection_leaves_panel_status_unchanged() -> None:
    async def action():
        request = httpx.Request("POST", "https://mango.example/status")
        response = httpx.Response(502, request=request)
        raise httpx.HTTPStatusError("bad", request=request, response=response)

    result = _run(action)

    assert result.ok is False
    assert result.detail == MANGO_REJECTED_DETAIL


def test_mango_connection_error_leaves_panel_status_unchanged() -> None:
    async def action():
        raise httpx.ConnectError("down")

    result = _run(action)

    assert result.ok is False
    assert result.detail == MANGO_UNREACHABLE_DETAIL


def test_user_without_mango_does_not_call_mango() -> None:
    async def scenario():
        return await change_mango_status(_user(None), 1)

    result = asyncio.run(scenario())

    assert result.ok is True
