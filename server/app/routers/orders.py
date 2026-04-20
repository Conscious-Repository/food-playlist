"""Order management router."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import (
    Order, OrderItem, ConsumerProfile, ProducerProfile, Product,
    User, UserRole, OrderStatus,
)
from app.routers import get_current_user
from app.config import settings

router = APIRouter(prefix="/orders", tags=["orders"])


def calc_totals(total_cents: int) -> tuple[int, int]:
    fee = int(total_cents * settings.platform_commission_percent / 100)
    payout = total_cents - fee
    return fee, payout


def order_to_dict(o: Order) -> dict:
    return {
        "id": o.id,
        "subscription_id": o.subscription_id,
        "consumer_id": o.consumer_id,
        "producer_id": o.producer_id,
        "producer": {
            "id": o.producer.id,
            "name": o.producer.name,
            "slug": o.producer.slug,
        } if o.producer else None,
        "status": o.status.value,
        "total_cents": o.total_cents,
        "platform_fee_cents": o.platform_fee_cents,
        "producer_payout_cents": o.producer_payout_cents,
        "stripe_payment_intent_id": o.stripe_payment_intent_id,
        "delivery_type": o.delivery_type,
        "delivery_date": o.delivery_date,
        "delivery_address": o.delivery_address,
        "notes": o.notes,
        "items": [
            {
                "id": item.id,
                "order_id": item.order_id,
                "product_id": item.product_id,
                "product": {
                    "id": item.product.id,
                    "name": item.product.name,
                    "unit": item.product.unit,
                    "price_cents": item.product.price_cents,
                } if item.product else None,
                "quantity": item.quantity,
                "price_cents": item.price_cents,
            }
            for item in o.items
        ],
        "created_at": o.created_at.isoformat(),
        "updated_at": o.updated_at.isoformat(),
    }


@router.get("")
async def list_orders(
    status: str | None = None,
    limit: int = 20,
    offset: int = 0,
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
        return {"orders": [], "total": 0}

    query = (
        select(Order)
        .options(
            selectinload(Order.producer),
            selectinload(Order.items).selectinload(OrderItem.product),
        )
        .where(Order.consumer_id == profile.id)
    )
    if status:
        query = query.where(Order.status == OrderStatus(status))
    query = query.order_by(Order.created_at.desc()).limit(limit).offset(offset)

    result = await db.execute(query)
    orders = result.scalars().all()

    return {"orders": [order_to_dict(o) for o in orders], "total": len(orders)}


@router.get("/{order_id}")
async def get_order(order_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Order)
        .options(
            selectinload(Order.producer),
            selectinload(Order.items).selectinload(OrderItem.product),
        )
        .where(Order.id == order_id)
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order_to_dict(order)


@router.post("/{order_id}/approve")
async def approve_order(
    order_id: str,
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
        select(Order)
        .options(selectinload(Order.producer), selectinload(Order.items).selectinload(OrderItem.product))
        .where(Order.id == order_id, Order.consumer_id == profile.id)
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != OrderStatus.PENDING_APPROVAL:
        raise HTTPException(status_code=400, detail="Order cannot be approved in current state")

    order.status = OrderStatus.APPROVED
    await db.commit()
    await db.refresh(order)
    return order_to_dict(order)


@router.post("/{order_id}/cancel")
async def cancel_order(
    order_id: str,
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
        select(Order)
        .options(selectinload(Order.producer), selectinload(Order.items).selectinload(OrderItem.product))
        .where(Order.id == order_id, Order.consumer_id == profile.id)
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    order.status = OrderStatus.CANCELLED
    await db.commit()
    await db.refresh(order)
    return order_to_dict(order)
