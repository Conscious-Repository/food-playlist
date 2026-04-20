// Shared TypeScript types for Food Playlist

export interface ProducerLocation {
  address: string;
  lat: number;
  lng: number;
}

export interface Certification {
  name: string;
  issuing_body: string;
  certification_number?: string;
  valid_until?: string;
  verified: boolean;
}

export interface Practices {
  livestock_diet: string[];
  animal_welfare_standard?: string;
  crop_inputs: string[];
  rotational_grazing: boolean;
  pasture_raised: boolean;
  non_gmo: boolean;
  organic: boolean;
  notes?: string;
}

export type DeliveryOption = "producer_delivers" | "pickup_only" | "both";
export type ProducerCategory =
  | "meat"
  | "produce"
  | "dairy"
  | "eggs"
  | "honey"
  | "pantry"
  | "beverages"
  | "other";

export interface Producer {
  id: string;
  name: string;
  slug: string;
  description: string;
  location: ProducerLocation;
  delivery_radius_miles: number;
  delivery_options: DeliveryOption[];
  contact_email: string;
  phone?: string;
  website?: string;
  profile_image_url?: string;
  verified: boolean;
  verified_at?: string;
  certifications: Certification[];
  practices: Practices;
  categories: ProducerCategory[];
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  producer_id: string;
  name: string;
  category: ProducerCategory;
  subcategory?: string;
  description: string;
  unit: string;
  price_cents: number;
  available_quantity?: number;
  availability_start?: string;
  availability_end?: string;
  in_stock: boolean;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface DeliveryAddress {
  address: string;
  lat: number;
  lng: number;
  delivery_instructions?: string;
}

export interface ConsumerProfile {
  id: string;
  email: string;
  name: string;
  delivery_address: DeliveryAddress;
  dietary_restrictions: string[];
  value_priorities: string[];
  max_delivery_distance_miles: number;
  budget_cents_per_order?: number;
  notification_preferences: {
    email: boolean;
    order_approval: boolean;
    delivery_updates: boolean;
  };
  agent_authorized: boolean;
  agent_spending_limit_cents?: number;
  created_at: string;
  updated_at: string;
}

export type SubscriptionFrequency = "weekly" | "biweekly" | "monthly";
export type SubscriptionStatus = "active" | "paused" | "cancelled";

export interface SubscriptionItem {
  id: string;
  subscription_id: string;
  product_id: string;
  product?: Product;
  quantity: number;
}

export interface Subscription {
  id: string;
  consumer_id: string;
  producer_id: string;
  producer?: Producer;
  frequency: SubscriptionFrequency;
  next_delivery_date: string;
  status: SubscriptionStatus;
  items: SubscriptionItem[];
  created_at: string;
  updated_at: string;
}

export type OrderStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "processing"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "issue";

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product?: Product;
  quantity: number;
  price_cents: number;
}

export interface Order {
  id: string;
  subscription_id?: string;
  consumer_id: string;
  producer_id: string;
  producer?: Producer;
  status: OrderStatus;
  total_cents: number;
  platform_fee_cents: number;
  producer_payout_cents: number;
  stripe_payment_intent_id?: string;
  delivery_type: "delivery" | "pickup";
  delivery_date: string;
  delivery_address?: DeliveryAddress;
  notes?: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export type IssueType =
  | "missing_item"
  | "quality"
  | "wrong_item"
  | "delivery_failure"
  | "other";
export type IssueStatus = "open" | "in_review" | "resolved" | "refunded";

export interface Issue {
  id: string;
  order_id: string;
  consumer_id: string;
  type: IssueType;
  description: string;
  status: IssueStatus;
  resolution?: string;
  resolution_amount_cents?: number;
  created_at: string;
  resolved_at?: string;
}

// Agent-facing types
export interface AgentProducerEntry {
  id: string;
  name: string;
  slug: string;
  location: { lat: number; lng: number };
  distance_miles: number;
  delivery_options: DeliveryOption[];
  categories: ProducerCategory[];
  practices: Practices;
  certifications: Certification[];
  products: Array<{
    id: string;
    name: string;
    category: ProducerCategory;
    subcategory?: string;
    unit: string;
    price_cents: number;
    available_quantity?: number;
    in_stock: boolean;
  }>;
}

export interface AgentProducerFeed {
  generated_at: string;
  count: number;
  producers: AgentProducerEntry[];
}

export interface AgentPreferenceFile {
  version: string;
  consumer_id: string;
  preferences: {
    dietary_restrictions: string[];
    value_priorities: string[];
    max_delivery_distance_miles: number;
    budget_cents_per_order?: number;
    agent_authorized: boolean;
    agent_spending_limit_cents?: number;
  };
  delivery_address: DeliveryAddress;
  active_subscriptions: Array<{
    producer_id: string;
    frequency: SubscriptionFrequency;
    next_delivery: string;
  }>;
}
