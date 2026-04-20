"""SQLAlchemy models for Food Playlist."""
import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, Date,
    Text, ForeignKey, Enum as SAEnum, JSON, UniqueConstraint,
)
from sqlalchemy.orm import relationship, Mapped, mapped_column
from app.database import Base
import enum


def new_uuid() -> str:
    return str(uuid.uuid4())


# ── Enums ──────────────────────────────────────────────────────────────────

class UserRole(str, enum.Enum):
    CONSUMER = "consumer"
    PRODUCER = "producer"


class DeliveryOption(str, enum.Enum):
    PRODUCER_DELIVERS = "producer_delivers"
    PICKUP_ONLY = "pickup_only"
    BOTH = "both"


class ProducerCategory(str, enum.Enum):
    MEAT = "meat"
    PRODUCE = "produce"
    DAIRY = "dairy"
    EGGS = "eggs"
    HONEY = "honey"
    PANTRY = "pantry"
    BEVERAGES = "beverages"
    OTHER = "other"


class SubscriptionFrequency(str, enum.Enum):
    WEEKLY = "weekly"
    BIWEEKLY = "biweekly"
    MONTHLY = "monthly"


class SubscriptionStatus(str, enum.Enum):
    ACTIVE = "active"
    PAUSED = "paused"
    CANCELLED = "cancelled"


class OrderStatus(str, enum.Enum):
    DRAFT = "draft"
    PENDING_APPROVAL = "pending_approval"
    APPROVED = "approved"
    PROCESSING = "processing"
    DISPATCHED = "dispatched"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
    ISSUE = "issue"


class IssueType(str, enum.Enum):
    MISSING_ITEM = "missing_item"
    QUALITY = "quality"
    WRONG_ITEM = "wrong_item"
    DELIVERY_FAILURE = "delivery_failure"
    OTHER = "other"


class IssueStatus(str, enum.Enum):
    OPEN = "open"
    IN_REVIEW = "in_review"
    RESOLVED = "resolved"
    REFUNDED = "refunded"


# ── Models ──────────────────────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    email: Mapped[str] = mapped_column(String, unique=True, index=True)
    name: Mapped[str] = mapped_column(String)
    password_hash: Mapped[str | None] = mapped_column(String, nullable=True)
    role: Mapped[UserRole] = mapped_column(SAEnum(UserRole))
    auth_provider: Mapped[str] = mapped_column(String, default="email")
    auth_provider_id: Mapped[str | None] = mapped_column(String, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    consumer_profile: Mapped["ConsumerProfile | None"] = relationship(
        "ConsumerProfile", back_populates="user", uselist=False
    )
    producer_profile: Mapped["ProducerProfile | None"] = relationship(
        "ProducerProfile", back_populates="user", uselist=False
    )


class ConsumerProfile(Base):
    __tablename__ = "consumer_profiles"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), unique=True)

    delivery_address: Mapped[dict] = mapped_column(JSON, default=dict)
    dietary_restrictions: Mapped[list] = mapped_column(JSON, default=list)
    value_priorities: Mapped[list] = mapped_column(JSON, default=list)
    max_delivery_distance_miles: Mapped[float] = mapped_column(Float, default=50)
    budget_cents_per_order: Mapped[int | None] = mapped_column(Integer, nullable=True)
    notification_preferences: Mapped[dict] = mapped_column(JSON, default=dict)
    agent_authorized: Mapped[bool] = mapped_column(Boolean, default=False)
    agent_spending_limit_cents: Mapped[int | None] = mapped_column(Integer, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    user: Mapped["User"] = relationship("User", back_populates="consumer_profile")
    subscriptions: Mapped[list["Subscription"]] = relationship("Subscription", back_populates="consumer")
    orders: Mapped[list["Order"]] = relationship("Order", back_populates="consumer")


class ProducerProfile(Base):
    __tablename__ = "producer_profiles"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), unique=True)
    name: Mapped[str] = mapped_column(String)
    slug: Mapped[str] = mapped_column(String, unique=True, index=True)
    description: Mapped[str] = mapped_column(Text, default="")

    # Location
    location_address: Mapped[str] = mapped_column(String, default="")
    location_lat: Mapped[float] = mapped_column(Float, default=0.0)
    location_lng: Mapped[float] = mapped_column(Float, default=0.0)
    delivery_radius_miles: Mapped[float] = mapped_column(Float, default=25)
    delivery_options: Mapped[list] = mapped_column(JSON, default=list)

    # Contact
    contact_email: Mapped[str] = mapped_column(String)
    phone: Mapped[str | None] = mapped_column(String, nullable=True)
    website: Mapped[str | None] = mapped_column(String, nullable=True)
    profile_image_url: Mapped[str | None] = mapped_column(String, nullable=True)

    # Verification
    verified: Mapped[bool] = mapped_column(Boolean, default=False)
    verified_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    verified_by: Mapped[str | None] = mapped_column(String, nullable=True)

    # Structured practices
    practices: Mapped[dict] = mapped_column(JSON, default=dict)
    certifications: Mapped[list] = mapped_column(JSON, default=list)
    categories: Mapped[list] = mapped_column(JSON, default=list)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    user: Mapped["User"] = relationship("User", back_populates="producer_profile")
    products: Mapped[list["Product"]] = relationship("Product", back_populates="producer", cascade="all, delete-orphan")
    subscriptions: Mapped[list["Subscription"]] = relationship("Subscription", back_populates="producer")
    orders: Mapped[list["Order"]] = relationship("Order", back_populates="producer")


class Product(Base):
    __tablename__ = "products"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    producer_id: Mapped[str] = mapped_column(String, ForeignKey("producer_profiles.id"))

    name: Mapped[str] = mapped_column(String)
    category: Mapped[str] = mapped_column(String, default="other")
    subcategory: Mapped[str | None] = mapped_column(String, nullable=True)
    description: Mapped[str] = mapped_column(Text, default="")
    unit: Mapped[str] = mapped_column(String, default="each")
    price_cents: Mapped[int] = mapped_column(Integer)
    available_quantity: Mapped[int | None] = mapped_column(Integer, nullable=True)
    availability_start: Mapped[str | None] = mapped_column(String, nullable=True)
    availability_end: Mapped[str | None] = mapped_column(String, nullable=True)
    in_stock: Mapped[bool] = mapped_column(Boolean, default=True)
    image_url: Mapped[str | None] = mapped_column(String, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    producer: Mapped["ProducerProfile"] = relationship("ProducerProfile", back_populates="products")
    subscription_items: Mapped[list["SubscriptionItem"]] = relationship("SubscriptionItem", back_populates="product")
    order_items: Mapped[list["OrderItem"]] = relationship("OrderItem", back_populates="product")


class Subscription(Base):
    __tablename__ = "subscriptions"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    consumer_id: Mapped[str] = mapped_column(String, ForeignKey("consumer_profiles.id"))
    producer_id: Mapped[str] = mapped_column(String, ForeignKey("producer_profiles.id"))
    frequency: Mapped[SubscriptionFrequency] = mapped_column(SAEnum(SubscriptionFrequency))
    next_delivery_date: Mapped[str] = mapped_column(String)
    status: Mapped[SubscriptionStatus] = mapped_column(
        SAEnum(SubscriptionStatus), default=SubscriptionStatus.ACTIVE
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    consumer: Mapped["ConsumerProfile"] = relationship("ConsumerProfile", back_populates="subscriptions")
    producer: Mapped["ProducerProfile"] = relationship("ProducerProfile", back_populates="subscriptions")
    items: Mapped[list["SubscriptionItem"]] = relationship(
        "SubscriptionItem", back_populates="subscription", cascade="all, delete-orphan"
    )


class SubscriptionItem(Base):
    __tablename__ = "subscription_items"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    subscription_id: Mapped[str] = mapped_column(String, ForeignKey("subscriptions.id"))
    product_id: Mapped[str] = mapped_column(String, ForeignKey("products.id"))
    quantity: Mapped[int] = mapped_column(Integer, default=1)

    subscription: Mapped["Subscription"] = relationship("Subscription", back_populates="items")
    product: Mapped["Product"] = relationship("Product", back_populates="subscription_items")


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    subscription_id: Mapped[str | None] = mapped_column(
        String, ForeignKey("subscriptions.id"), nullable=True
    )
    consumer_id: Mapped[str] = mapped_column(String, ForeignKey("consumer_profiles.id"))
    producer_id: Mapped[str] = mapped_column(String, ForeignKey("producer_profiles.id"))
    status: Mapped[OrderStatus] = mapped_column(SAEnum(OrderStatus), default=OrderStatus.PENDING_APPROVAL)
    total_cents: Mapped[int] = mapped_column(Integer, default=0)
    platform_fee_cents: Mapped[int] = mapped_column(Integer, default=0)
    producer_payout_cents: Mapped[int] = mapped_column(Integer, default=0)
    stripe_payment_intent_id: Mapped[str | None] = mapped_column(String, nullable=True)
    delivery_type: Mapped[str] = mapped_column(String, default="delivery")
    delivery_date: Mapped[str] = mapped_column(String)
    delivery_address: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    consumer: Mapped["ConsumerProfile"] = relationship("ConsumerProfile", back_populates="orders")
    producer: Mapped["ProducerProfile"] = relationship("ProducerProfile", back_populates="orders")
    items: Mapped[list["OrderItem"]] = relationship(
        "OrderItem", back_populates="order", cascade="all, delete-orphan"
    )
    issues: Mapped[list["Issue"]] = relationship("Issue", back_populates="order")


class OrderItem(Base):
    __tablename__ = "order_items"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    order_id: Mapped[str] = mapped_column(String, ForeignKey("orders.id"))
    product_id: Mapped[str] = mapped_column(String, ForeignKey("products.id"))
    quantity: Mapped[int] = mapped_column(Integer, default=1)
    price_cents: Mapped[int] = mapped_column(Integer)

    order: Mapped["Order"] = relationship("Order", back_populates="items")
    product: Mapped["Product"] = relationship("Product", back_populates="order_items")


class Issue(Base):
    __tablename__ = "issues"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    order_id: Mapped[str] = mapped_column(String, ForeignKey("orders.id"))
    consumer_id: Mapped[str] = mapped_column(String, ForeignKey("consumer_profiles.id"))
    type: Mapped[IssueType] = mapped_column(SAEnum(IssueType))
    description: Mapped[str] = mapped_column(Text)
    status: Mapped[IssueStatus] = mapped_column(SAEnum(IssueStatus), default=IssueStatus.OPEN)
    resolution: Mapped[str | None] = mapped_column(Text, nullable=True)
    resolution_amount_cents: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    order: Mapped["Order"] = relationship("Order", back_populates="issues")
