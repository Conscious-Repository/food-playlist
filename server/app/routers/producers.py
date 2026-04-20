"""Producer management router."""
import math
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import ProducerProfile, Product, User, UserRole
from app.schemas import ProducerCreate, ProducerResponse, ProductCreate, ProductResponse
from app.routers import get_current_user

router = APIRouter(prefix="/producers", tags=["producers"])


def haversine(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate distance in miles between two lat/lng points."""
    R = 3959  # Earth radius in miles
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def producer_to_response(p: ProducerProfile) -> ProducerResponse:
    return ProducerResponse(
        id=p.id,
        name=p.name,
        slug=p.slug,
        description=p.description,
        location={"address": p.location_address, "lat": p.location_lat, "lng": p.location_lng},
        delivery_radius_miles=p.delivery_radius_miles,
        delivery_options=p.delivery_options,
        contact_email=p.contact_email,
        phone=p.phone,
        website=p.website,
        profile_image_url=p.profile_image_url,
        verified=p.verified,
        verified_at=p.verified_at.isoformat() if p.verified_at else None,
        certifications=p.certifications,
        practices=p.practices,
        categories=p.categories,
        created_at=p.created_at.isoformat(),
        updated_at=p.updated_at.isoformat(),
    )


@router.get("")
async def list_producers(
    lat: float | None = None,
    lng: float | None = None,
    radius: float = 50,
    category: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(ProducerProfile).order_by(ProducerProfile.name)
    )
    producers = result.scalars().all()

    out = []
    for p in producers:
        distance = None
        if lat is not None and lng is not None:
            distance = haversine(lat, lng, p.location_lat, p.location_lng)
            if distance > radius:
                continue

        if category and category not in p.categories:
            continue

        resp = producer_to_response(p)
        resp_dict = resp.model_dump()
        if distance is not None:
            resp_dict["distance_miles"] = round(distance, 1)
        out.append(resp_dict)

    return {"producers": out, "total": len(out)}


@router.get("/{slug}")
async def get_producer(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ProducerProfile).where(ProducerProfile.slug == slug)
    )
    producer = result.scalar_one_or_none()
    if not producer:
        raise HTTPException(status_code=404, detail="Producer not found")
    return producer_to_response(producer)


@router.get("/{slug}/products")
async def get_producer_products(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ProducerProfile).where(ProducerProfile.slug == slug)
    )
    producer = result.scalar_one_or_none()
    if not producer:
        raise HTTPException(status_code=404, detail="Producer not found")

    result = await db.execute(
        select(Product).where(Product.producer_id == producer.id).order_by(Product.name)
    )
    products = result.scalars().all()

    return {
        "products": [
            {
                "id": p.id,
                "producer_id": p.producer_id,
                "name": p.name,
                "category": p.category,
                "subcategory": p.subcategory,
                "description": p.description,
                "unit": p.unit,
                "price_cents": p.price_cents,
                "available_quantity": p.available_quantity,
                "availability_start": p.availability_start,
                "availability_end": p.availability_end,
                "in_stock": p.in_stock,
                "image_url": p.image_url,
                "created_at": p.created_at.isoformat(),
                "updated_at": p.updated_at.isoformat(),
            }
            for p in products
        ]
    }


@router.post("")
async def create_producer(
    body: ProducerCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user.role != UserRole.PRODUCER:
        raise HTTPException(status_code=403, detail="Only producers can create producer profiles")

    result = await db.execute(
        select(ProducerProfile).where(ProducerProfile.user_id == user.id)
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Producer profile already exists")

    slug = body.name.lower().replace(" ", "-").replace("'", "")[:50]
    # Ensure unique slug
    base_slug = slug
    counter = 1
    while True:
        existing = await db.execute(select(ProducerProfile).where(ProducerProfile.slug == slug))
        if not existing.scalar_one_or_none():
            break
        slug = f"{base_slug}-{counter}"
        counter += 1

    profile = ProducerProfile(
        user_id=user.id,
        name=body.name,
        slug=slug,
        description=body.description,
        location_address=body.location_address,
        location_lat=body.location_lat,
        location_lng=body.location_lng,
        delivery_radius_miles=body.delivery_radius_miles,
        delivery_options=body.delivery_options,
        contact_email=body.contact_email,
        phone=body.phone,
        website=body.website,
        practices=body.practices.model_dump(),
        certifications=[c.model_dump() for c in body.certifications],
        categories=body.categories,
    )
    db.add(profile)
    await db.commit()
    await db.refresh(profile)
    return producer_to_response(profile)


@router.put("/{producer_id}/products")
async def update_producer_products(
    producer_id: str,
    products: list[ProductCreate],
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(ProducerProfile).where(ProducerProfile.id == producer_id)
    )
    producer = result.scalar_one_or_none()
    if not producer:
        raise HTTPException(status_code=404, detail="Producer not found")
    if producer.user_id != user.id:
        raise HTTPException(status_code=403, detail="Not your producer profile")

    # Remove old products and add new ones
    for old in producer.products:
        await db.delete(old)

    for p_data in products:
        product = Product(
            producer_id=producer_id,
            name=p_data.name,
            category=p_data.category,
            subcategory=p_data.subcategory,
            description=p_data.description,
            unit=p_data.unit,
            price_cents=p_data.price_cents,
            available_quantity=p_data.available_quantity,
            availability_start=p_data.availability_start,
            availability_end=p_data.availability_end,
            in_stock=p_data.in_stock,
            image_url=p_data.image_url,
        )
        db.add(product)

    await db.commit()
    return {"ok": True, "count": len(products)}
