from unittest.mock import patch

import httpx
import pytest
from fastapi import status

from app.main import app

FAKE_USER_ID = "user-123"


@pytest.fixture
def client():
    transport = httpx.ASGITransport(app=app)
    return httpx.AsyncClient(transport=transport, base_url="http://test")


@pytest.fixture(autouse=True)
def mock_jwt():
    with patch("app.routes.applications.verify_jwt") as mock:
        mock.return_value = {"sub": FAKE_USER_ID}
        yield mock


@pytest.mark.asyncio
async def test_list_applications_returns_200(client):
    with patch("app.services.supabase.list_applications") as mock_list:
        mock_list.return_value = []
        resp = await client.get(
            "/applications", headers={"Authorization": "Bearer fake-token"}
        )
        assert resp.status_code == status.HTTP_200_OK
        assert resp.json() == []


@pytest.mark.asyncio
async def test_post_application_validates_required_fields(client):
    resp = await client.post(
        "/applications",
        json={},
        headers={"Authorization": "Bearer fake-token"},
    )
    assert resp.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


@pytest.mark.asyncio
async def test_get_application_returns_200(client):
    fake_app = {"id": "1", "company": "Acme", "position": "Engineer", "status": "applied"}
    with patch("app.services.supabase.get_application") as mock_get:
        mock_get.return_value = fake_app
        resp = await client.get(
            "/applications/1",
            headers={"Authorization": "Bearer fake-token"},
        )
        assert resp.status_code == status.HTTP_200_OK
        assert resp.json() == fake_app


@pytest.mark.asyncio
async def test_delete_application_returns_204(client):
    with patch("app.services.supabase.delete_application") as mock_delete:
        mock_delete.return_value = None
        resp = await client.delete(
            "/applications/1",
            headers={"Authorization": "Bearer fake-token"},
        )
        assert resp.status_code == status.HTTP_204_NO_CONTENT


@pytest.mark.asyncio
async def test_unauthorized_returns_401(client):
    resp = await client.get("/applications")
    assert resp.status_code == status.HTTP_401_UNAUTHORIZED
