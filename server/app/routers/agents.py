"""Agent-facing endpoints — machine-readable feeds for AI agents."""
import math
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import (
    ProducerProfile, Product, ConsumerProfile, Order, OrderItem,
    Subscription, SubscriptionStatus, User, UserRole, OrderStatus,
)
from app.schemas import AgentProducerFeed, AgentProducerEntry, AgentOrderCreate
from app.routers import get_current_user
from app.config import settings

router = APIRouter(prefix="/agents", tags=["agents"])


def haversine(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    R = 3959
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def verify_agent_token(authorization: str | None) -> bool:
    """Simple bearer token check for MVP."""
    if not authorization:
        return False
    return authorization == f"Bearer {settings.agent_token}"


@router.get("/producers")
async def agent_producer_feed(
    lat: float,
    lng: float,
    radius: float = 50,
    db: AsyncSession = Depends(get_db),
):
    """
    Public endpoint — no auth required.
    Returns a machine-readable feed of verified producers within the given radius.
    Designed for AI agents to discover local food producers.
    """
    result = await db.execute(
        select(ProducerProfile)
        .options(selectinload(ProducerProfile.products))
        .order_by(ProducerProfile.name)
    )
    producers = result.scalars().all()

    entries = []
    for p in producers:
        distance = haversine(lat, lng, p.location_lat, p.location_lng)
        if distance > radius:
            continue

        entries.append(
            AgentProducerEntry(
                id=p.id,
                name=p.name,
                slug=p.slug,
                location={"lat": p.location_lat, "lng": p.location_lng},
                distance_miles=round(distance, 1),
                delivery_options=p.delivery_options,
                categories=p.categories,
                practices=p.practices,
                certifications=p.certifications,
                products=[
                    {
                        "id": prod.id,
                        "name": prod.name,
                        "category": prod.category,
                        "subcategory": prod.subcategory,
                        "unit": prod.unit,
                        "price_cents": prod.price_cents,
                        "available_quantity": prod.available_quantity,
                        "in_stock": prod.in_stock,
                    }
                    for prod in p.products
                    if prod.in_stock
                ],
            )
        )

    return AgentProducerFeed(
        generated_at=datetime.utcnow().isoformat() + "Z",
        count=len(entries),
        producers=entries,
    )


@router.post("/orders")
async def agent_submit_order(
    body: AgentOrderCreate,
    authorization: str | None = Header(None),
    db: AsyncSession = Depends(get_db),
):
    """
    Agent submits an order proposal.
    If the consumer has authorized the agent (agent_authorized=true) and
    the total is within the spending limit, order goes to APPROVED.
    Otherwise, order goes to PENDING_APPROVAL.
    """
    if not verify_agent_token(authorization):
        raise HTTPException(status_code=401, detail="Invalid agent token")

    # For MVP, we need a consumer_id. In a real agent flow, the agent
    # would identify the consumer. For now, we'll use a default consumer
    # or require consumer_id in the request body.
    consumer_id = getattr(body, "consumer_id", None)
    if not consumer_id:
        raise HTTPException(status_code=400, detail="consumer_id required for agent orders")

    result = await db.execute(
        select(ConsumerProfile).where(ConsumerProfile.id == consumer_id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Consumer not found")

    # Verify producer
    producer = await db.get(ProducerProfile, body.producer_id)
    if not producer:
        raise HTTPException(status_code=404, detail="Producer not found")

    # Build order items and calculate totals
    total_cents = 0
    items = []
    for item_data in body.items:
        product = await db.get(Product, item_data.product_id)
        if not product:
            continue
        item_total = product.price_cents * item_data.quantity
        total_cents += item_total
        items.append(
            OrderItem(
                product_id=product.id,
                quantity=item_data.quantity,
                price_cents=product.price_cents,
            )
        )

    fee = int(total_cents * settings.platform_commission_percent / 100)
    payout = total_cents - fee

    # Determine status based on agent authorization
    if profile.agent_authorized:
        if profile.agent_spending_limit_cents and total_cents > profile.agent_spending_limit_cents:
            status = OrderStatus.PENDING_APPROVAL
        else:
            status = OrderStatus.APPROVED
    else:
        status = OrderStatus.PENDING_APPROVAL

    order = Order(
        consumer_id=profile.id,
        producer_id=producer.id,
        status=status,
        total_cents=total_cents,
        platform_fee_cents=fee,
        producer_payout_cents=payout,
        delivery_type=body.delivery_type,
        delivery_date=body.delivery_date,
        delivery_address=profile.delivery_address,
        notes=body.notes,
    )
    db.add(order)
    await db.flush()

    for item in items:
        item.order_id = order.id
        db.add(item)

    await db.commit()
    await db.refresh(order)

    return {
        "id": order.id,
        "status": order.status.value,
        "total_cents": order.total_cents,
        "needs_approval": status == OrderStatus.PENDING_APPROVAL,
        "message": (
            "Order approved and will be processed."
            if status == OrderStatus.APPROVED
            else "Order submitted for consumer approval."
        ),
    }
