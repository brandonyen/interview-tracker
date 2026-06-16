import asyncio
from typing import Any, Optional

import httpx

from app.core.config import settings

BASE_URL = f"{settings.supabase_url}/rest/v1"
HEADERS = {
    "apikey": settings.supabase_service_role_key,
    "Authorization": f"Bearer {settings.supabase_service_role_key}",
    "Prefer": "return=representation",
}

_client: Optional[httpx.AsyncClient] = None


_client_lock = asyncio.Lock()


async def get_client() -> httpx.AsyncClient:
    global _client
    if _client is None:
        async with _client_lock:
            if _client is None:
                _client = httpx.AsyncClient()
    return _client


async def list_applications(user_id: str) -> list[dict[str, Any]]:
    client = await get_client()
    resp = await client.get(
        f"{BASE_URL}/applications",
        headers=HEADERS,
        params={"user_id": f"eq.{user_id}"},
    )
    resp.raise_for_status()
    return resp.json()


async def get_application(app_id: str, user_id: str) -> dict[str, Any]:
    client = await get_client()
    resp = await client.get(
        f"{BASE_URL}/applications",
        headers=HEADERS,
        params={"id": f"eq.{app_id}", "user_id": f"eq.{user_id}"},
    )
    resp.raise_for_status()
    rows = resp.json()
    if not rows:
        raise httpx.HTTPStatusError("Not found", request=resp.request, response=httpx.Response(404))
    return rows[0]


async def create_application(
    data: dict[str, Any], user_id: str
) -> dict[str, Any]:
    client = await get_client()
    body = {**data, "user_id": user_id}
    resp = await client.post(
        f"{BASE_URL}/applications",
        headers=HEADERS,
        json=body,
    )
    resp.raise_for_status()
    return resp.json()[0]


async def update_application(
    app_id: str, data: dict[str, Any], user_id: str
) -> dict[str, Any]:
    client = await get_client()
    resp = await client.patch(
        f"{BASE_URL}/applications",
        headers=HEADERS,
        json=data,
        params={"id": f"eq.{app_id}", "user_id": f"eq.{user_id}"},
    )
    resp.raise_for_status()
    rows = resp.json()
    if not rows:
        raise httpx.HTTPStatusError("Not found", request=resp.request, response=httpx.Response(404))
    return rows[0]


async def delete_application(app_id: str, user_id: str) -> None:
    client = await get_client()
    resp = await client.delete(
        f"{BASE_URL}/applications",
        headers=HEADERS,
        params={"id": f"eq.{app_id}", "user_id": f"eq.{user_id}"},
    )
    resp.raise_for_status()
    rows = resp.json()
    if not rows:
        raise httpx.HTTPStatusError("Not found", request=resp.request, response=httpx.Response(404))

