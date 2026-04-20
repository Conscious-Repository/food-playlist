"""Subscription management router."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import (
    Subscription, SubscriptionItem, ConsumerProfile, ProducerProfile,
    Product, User, UserRole, SubscriptionStatus, SubscriptionFrequency,
)
from app.routers import get_current_user

router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])


@router.get("")
async def list_subscriptions(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user.role != UserRole.CONSUMER:
        raise HTTPException(status_code=403, detail="Not a consumer")

    result = await db.execute(
        select(ConsumerProfile).where(ConsumerProfile.user_id == user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        return {"subscriptions": []}

    result = await db.execute(
        select(Subscription)
        .options(selectinload(Subscription.producer), selectinload(Subscription.items).selectinload(SubscriptionItem.product))
        .where(Subscription.consumer_id == profile.id)
        .order_by(Subscription.created_at.desc())
    )
    subs = result.scalars().all()

    return {
        "subscriptions": [
            {
                "id": s.id,
                "consumer_id": s.consumer_id,
                "producer_id": s.producer_id,
                "producer": {
                    "id": s.producer.id,
                    "name": s.producer.name,
                    "slug": s.producer.slug,
                    "verified": s.producer.verified,
                    "categories": s.producer.categories,
                } if s.producer else None,
                "frequency": s.frequency.value,
                "next_delivery_date": s.next_delivery_date,
                "status": s.status.value,
                "items": [
                    {
                        "id": item.id,
                        "subscription_id": item.subscription_id,
                        "product_id": item.product_id,
                        "product": {
                            "id": item.product.id,
                            "name": item.product.name,
                            "unit": item.product.unit,
                            "price_cents": item.product.price_cents,
                        } if item.product else None,
                        "quantity": item.quantity,
                    }
                    for item in s.items
                ],
                "created_at": s.created_at.isoformat(),
                "updated_at": s.updated_at.isoformat(),
            }
            for s in subs
        ]
    }


@router.post("")
async def create_subscription(
    body: dict,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user.role != UserRole.CONSUMER:
        raise HTTPException(status_code=403, detail="Not a consumer")

    result = await db.execute(
        select(ConsumerProfile).where(ConsumerProfile.user_id == user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Consumer profile not found")

    producer_id = body.get("producer_id")
    frequency = body.get("frequency", "biweekly")
    items_data = body.get("items", [])

    # Verify producer exists
    producer = await db.get(ProducerProfile, producer_id)
    if not producer:
        raise HTTPException(status_code=404, detail="Producer not found")

    # Determine next delivery date (default: 7 days from now)
    from datetime import date, timedelta
    next_date = (date.today() + timedelta(days=7)).isoformat()

    sub = Subscription(
        consumer_id=profile.id,
        producer_id=producer_id,
        frequency=SubscriptionFrequency(frequency),
        next_delivery_date=next_date,
        status=SubscriptionStatus.ACTIVE,
    )
    db.add(sub)
    await db.flush()

    for item_data in items_data:
        product = await db.get(Product, item_data["product_id"])
        if not product:
            continue
        item = SubscriptionItem(
            subscription_id=sub.id,
            product_id=item_data["product_id"],
            quantity=item_data.get("quantity", 1),
        )
        db.add(item)

    await db.commit()
    return {"id": sub.id, "status": "active"}


@router.put("/{subscription_id}")
async def update_subscription(
    subscription_id: str,
    body: dict,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user.role != UserRole.CONSUMER:
        raise HTTPException(status_code=403, detail="Not a consumer")

    result = await db.execute(
        select(ConsumerProfile).where(ConsumerProfile.user_id == user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Consumer profile not found")

    result = await db.execute(
        select(Subscription).where(
            Subscription.id == subscription_id,
            Subscription.consumer_id == profile.id,
        )
    )
    sub = result.scalar_one_or_none()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")

    if "frequency" in body:
        sub.frequency = SubscriptionFrequency(body["frequency"])
    if "next_delivery_date" in body:
        sub.next_delivery_date = body["next_delivery_date"]
    if "status" in body:
        sub.status = SubscriptionStatus(body["status"])

    await db.commit()
    return {"ok": True}


@router.delete("/{subscription_id}")
async def cancel_subscription(
    subscription_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user.role != UserRole.CONSUMER:
        raise HTTPException(status_code=403, detail="Not a consumer")

    result = await db.execute(
        select(ConsumerProfile).where(ConsumerProfile.user_id == user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Consumer profile not found")

    result = await db.execute(
        select(Subscription).where(
            Subscription.id == subscription_id,
            Subscription.consumer_id == profile.id,
        )
    )
    sub = result.scalar_one_or_none()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")

    sub.status = SubscriptionStatus.CANCELLED
    await db.commit()
    return {"ok": True}
