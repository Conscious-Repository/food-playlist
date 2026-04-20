"""Pydantic schemas for Food Playlist API."""
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field
from typing import Optional


# ── Auth ────────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str
    role: str = "consumer"


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    token: str
    user: dict


# ── Producer ─────────────────────────────────────────────────────────────────

class PracticesSchema(BaseModel):
    livestock_diet: list[str] = []
    animal_welfare_standard: Optional[str] = None
    crop_inputs: list[str] = []
    rotational_grazing: bool = False
    pasture_raised: bool = False
    non_gmo: bool = False
    organic: bool = False
    notes: Optional[str] = None


class CertificationSchema(BaseModel):
    name: str
    issuing_body: str
    certification_number: Optional[str] = None
    valid_until: Optional[str] = None
    verified: bool = False


class ProducerCreate(BaseModel):
    name: str
    description: str = ""
    location_address: str = ""
    location_lat: float = 0.0
    location_lng: float = 0.0
    delivery_radius_miles: float = 25.0
    delivery_options: list[str] = []
    contact_email: str
    phone: Optional[str] = None
    website: Optional[str] = None
    practices: PracticesSchema = Field(default_factory=PracticesSchema)
    certifications: list[CertificationSchema] = []
    categories: list[str] = []


class ProducerResponse(BaseModel):
    id: str
    name: str
    slug: str
    description: str
    location: dict
    delivery_radius_miles: float
    delivery_options: list[str]
    contact_email: str
    phone: Optional[str]
    website: Optional[str]
    profile_image_url: Optional[str]
    verified: bool
    verified_at: Optional[str]
    certifications: list[dict]
    practices: dict
    categories: list[str]
    created_at: str
    updated_at: str


class ProductCreate(BaseModel):
    name: str
    category: str = "other"
    subcategory: Optional[str] = None
    description: str = ""
    unit: str = "each"
    price_cents: int
    available_quantity: Optional[int] = None
    availability_start: Optional[str] = None
    availability_end: Optional[str] = None
    in_stock: bool = True
    image_url: Optional[str] = None


class ProductResponse(BaseModel):
    id: str
    producer_id: str
    name: str
    category: str
    subcategory: Optional[str]
    description: str
    unit: str
    price_cents: int
    available_quantity: Optional[int]
    availability_start: Optional[str]
    availability_end: Optional[str]
    in_stock: bool
    image_url: Optional[str]
    created_at: str
    updated_at: str


# ── Consumer ─────────────────────────────────────────────────────────────────

class ConsumerPreferencesUpdate(BaseModel):
    delivery_address: Optional[dict] = None
    dietary_restrictions: Optional[list[str]] = None
    value_priorities: Optional[list[str]] = None
    max_delivery_distance_miles: Optional[float] = None
    budget_cents_per_order: Optional[int] = None
    notification_preferences: Optional[dict] = None
    agent_authorized: Optional[bool] = None
    agent_spending_limit_cents: Optional[int] = None


class ConsumerProfileResponse(BaseModel):
    id: str
    email: str
    name: str
    delivery_address: dict
    dietary_restrictions: list[str]
    value_priorities: list[str]
    max_delivery_distance_miles: float
    budget_cents_per_order: Optional[int]
    notification_preferences: dict
    agent_authorized: bool
    agent_spending_limit_cents: Optional[int]
    created_at: str
    updated_at: str


# ── Subscription ──────────────────────────────────────────────────────────────

class SubscriptionItemCreate(BaseModel):
    product_id: str
    quantity: int = 1


class SubscriptionCreate(BaseModel):
    producer_id: str
    frequency: str
    items: list[SubscriptionItemCreate]


class SubscriptionUpdate(BaseModel):
    frequency: Optional[str] = None
    next_delivery_date: Optional[str] = None
    status: Optional[str] = None


class SubscriptionItemResponse(BaseModel):
    id: str
    subscription_id: str
    product_id: str
    product: Optional[dict] = None
    quantity: int


class SubscriptionResponse(BaseModel):
    id: str
    consumer_id: str
    producer_id: str
    producer: Optional[dict] = None
    frequency: str
    next_delivery_date: str
    status: str
    items: list[dict]
    created_at: str
    updated_at: str


# ── Order ────────────────────────────────────────────────────────────────────

class OrderItemCreate(BaseModel):
    product_id: str
    quantity: int = 1


class OrderCreate(BaseModel):
    producer_id: str
    items: list[OrderItemCreate]
    delivery_type: str = "delivery"
    delivery_date: str
    notes: Optional[str] = None


class OrderResponse(BaseModel):
    id: str
    subscription_id: Optional[str]
    consumer_id: str
    producer_id: str
    producer: Optional[dict] = None
    status: str
    total_cents: int
    platform_fee_cents: int
    producer_payout_cents: int
    stripe_payment_intent_id: Optional[str]
    delivery_type: str
    delivery_date: str
    delivery_address: Optional[dict]
    notes: Optional[str]
    items: list[dict]
    created_at: str
    updated_at: str


# ── Agent ─────────────────────────────────────────────────────────────────────

class AgentOrderCreate(BaseModel):
    producer_id: str
    items: list[OrderItemCreate]
    delivery_type: str = "delivery"
    delivery_date: str
    notes: Optional[str] = None


class AgentProducerEntry(BaseModel):
    id: str
    name: str
    slug: str
    location: dict
    distance_miles: float
    delivery_options: list[str]
    categories: list[str]
    practices: dict
    certifications: list[dict]
    products: list[dict]


class AgentProducerFeed(BaseModel):
    generated_at: str
    count: int
    producers: list[AgentProducerEntry]


class AgentPreferenceFile(BaseModel):
    version: str = "1.0"
    consumer_id: str
    preferences: dict
    delivery_address: dict
    active_subscriptions: list[dict]


# ── Issue ─────────────────────────────────────────────────────────────────────

class IssueCreate(BaseModel):
    order_id: str
    type: str
    description: str


class IssueResponse(BaseModel):
    id: str
    order_id: str
    consumer_id: str
    type: str
    description: str
    status: str
    resolution: Optional[str]
    resolution_amount_cents: Optional[int]
    created_at: str
    resolved_at: Optional[str]
