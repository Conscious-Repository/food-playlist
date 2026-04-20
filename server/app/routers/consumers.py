"""Consumer profile router."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import ConsumerProfile, User, UserRole
from app.schemas import ConsumerPreferencesUpdate, ConsumerProfileResponse, AgentPreferenceFile
from app.routers import get_current_user

router = APIRouter(prefix="/consumers", tags=["consumers"])


def make_consumer_response(profile: ConsumerProfile, user: User) -> ConsumerProfileResponse:
    return ConsumerProfileResponse(
        id=profile.id,
        email=user.email,
        name=user.name,
        delivery_address=profile.delivery_address,
        dietary_restrictions=profile.dietary_restrictions,
        value_priorities=profile.value_priorities,
        max_delivery_distance_miles=profile.max_delivery_distance_miles,
        budget_cents_per_order=profile.budget_cents_per_order,
        notification_preferences=profile.notification_preferences,
        agent_authorized=profile.agent_authorized,
        agent_spending_limit_cents=profile.agent_spending_limit_cents,
        created_at=profile.created_at.isoformat(),
        updated_at=profile.updated_at.isoformat(),
    )


@router.get("/me")
async def get_me(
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
    return make_consumer_response(profile, user)


@router.put("/me/preferences")
async def update_preferences(
    body: ConsumerPreferencesUpdate,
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

    data = body.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(profile, key, value)

    await db.commit()
    await db.refresh(profile)
    return make_consumer_response(profile, user)


@router.get("/me/preferences.json")
async def get_preference_file(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Machine-readable preference file for AI agents."""
    if user.role != UserRole.CONSUMER:
        raise HTTPException(status_code=403, detail="Not a consumer")

    result = await db.execute(
        select(ConsumerProfile).where(ConsumerProfile.user_id == user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Consumer profile not found")

    # Get active subscriptions
    from app.models import Subscription, SubscriptionStatus
    sub_result = await db.execute(
        select(Subscription).where(
            Subscription.consumer_id == profile.id,
            Subscription.status == SubscriptionStatus.ACTIVE,
        )
    )
    subscriptions = sub_result.scalars().all()

    return AgentPreferenceFile(
        version="1.0",
        consumer_id=profile.id,
        preferences={
            "dietary_restrictions": profile.dietary_restrictions,
            "value_priorities": profile.value_priorities,
            "max_delivery_distance_miles": profile.max_delivery_distance_miles,
            "budget_cents_per_order": profile.budget_cents_per_order,
            "agent_authorized": profile.agent_authorized,
            "agent_spending_limit_cents": profile.agent_spending_limit_cents,
        },
        delivery_address=profile.delivery_address,
        active_subscriptions=[
            {
                "producer_id": s.producer_id,
                "frequency": s.frequency.value,
                "next_delivery": s.next_delivery_date,
            }
            for s in subscriptions
        ],
    )
