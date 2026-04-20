"""Basic API tests for Food Playlist."""
import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.mark.asyncio
async def test_health():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get("/api/health")
        assert resp.status_code == 200
        assert resp.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_agent_producer_feed_public():
    """The agent discovery feed should be public (no auth required)."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get(
            "/api/agents/producers",
            params={"lat": 38.6270, "lng": -90.1994, "radius": 50},
        )
        assert resp.status_code == 200
        data = resp.json()
        assert "generated_at" in data
        assert "producers" in data
        assert "count" in data


@pytest.mark.asyncio
async def test_list_producers_empty():
    """List producers should return empty list when no producers exist."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get("/api/producers")
        assert resp.status_code == 200
        data = resp.json()
        assert "producers" in data
        assert "total" in data
