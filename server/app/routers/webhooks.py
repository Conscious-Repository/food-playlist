"""Stripe webhook router."""
from fastapi import APIRouter, Request, Depends, HTTPException
from app.config import settings

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


@router.post("/stripe")
async def stripe_webhook(request: Request):
    """
    Handle Stripe webhook events.
    In production, verify the webhook signature using stripe_webhook_secret.
    """
    if not settings.stripe_secret_key:
        return {"status": "no_stripe_configured"}

    import stripe
    stripe.api_key = settings.stripe_secret_key

    body = await request.body()
    sig = request.headers.get("stripe-signature", "")

    try:
        event = stripe.Webhook.construct_event(
            body, sig, settings.stripe_webhook_secret
        )
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    # Handle events
    if event["type"] == "payment_intent.succeeded":
        # Update order status to approved
        pass
    elif event["type"] == "payment_intent.payment_failed":
        # Mark order as issue
        pass
    elif event["type"] == "payout.paid":
        # Producer payout completed
        pass
    elif event["type"] == "payout.failed":
        # Producer payout failed
        pass

    return {"received": True}
