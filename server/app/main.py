"""Food Playlist — FastAPI Main Application."""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.routers import auth, producers, consumers, subscriptions, orders, agents, webhooks


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables
    await init_db()
    yield
    # Shutdown: cleanup if needed


app = FastAPI(
    title="Food Playlist API",
    description="AI-agent-first marketplace for verified local food producers",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router, prefix="/api")
app.include_router(producers.router, prefix="/api")
app.include_router(consumers.router, prefix="/api")
app.include_router(subscriptions.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(agents.router, prefix="/api")
app.include_router(webhooks.router, prefix="/api")


@app.get("/api/health")
async def health():
    return {"status": "ok", "app": "Food Playlist"}
