# Food Playlist — Product Specification

**Version:** 0.1-draft
**Status:** Planning
**Last Updated:** 2026-04-20
**Repository:** [Conscious-Repository/food-playlist](https://github.com/Conscious-Repository/food-playlist)

---

## 1. Product Vision

Food Playlist is an AI-agent-first marketplace where your personal AI agent manages your family's food supply by curating a playlist of verified local producers, negotiating recurring purchases, and handling delivery — so you simply approve or intervene. Unlike traditional food delivery platforms built for human browsing and SEO, Food Playlist is engineered for machine-readable producer data: producers describe their practices in structured formats, and AI agents match those practices against consumer preferences to build and maintain personalized subscription playlists. The platform launches in St. Louis, starting with 10 verified producers in Vance Crowe's network, and grows city-by-city as the producer registry matures and the agent layer gains autonomy.

---

## 2. Problem Statement

**The Consumer Problem:** Grocery shopping is time-consuming, opaque, and disconnected from the values people care about (how food is raised, who grows it, where it comes from). Even when consumers want to support local producers, discovering, evaluating, and maintaining recurring orders from multiple niche farmers is untenable.

**The Producer Problem:** Local producers lack a platform that speaks their language. They invest in photoshoots, blog posts, and SEO for Google — none of which generate sales from consumers who care deeply about practices. They need a way to reach consumers (and their AI agents) who are aligned with how they farm.

**The Agent Problem:** AI agents can't shop for food. There's no machine-readable feed of local producers with structured practice data. Without this, agents are limited to keyword-matching on Amazon or Instacart, which defeats the purpose of values-aligned purchasing.

---

## 3. User Stories

### 3.1 Consumer Side

| ID | Story | Priority |
|----|-------|----------|
| C-1 | As a consumer, I want to browse verified local producers and understand their practices (not just what they sell, but how they raise/grow it) so I can make informed decisions aligned with my values. | P0 |
| C-2 | As a consumer, I want to set dietary preferences, restrictions, and value priorities (e.g., "grass-fed only," "no synthetic inputs," "100-mile radius") so my AI agent knows what to match. | P0 |
| C-3 | As a consumer, I want to subscribe to one or more producers and receive recurring deliveries on a schedule I define (weekly, bi-weekly, monthly) so food arrives predictably without manual reordering. | P0 |
| C-4 | As a consumer, I want to approve or modify orders before they're charged so I retain control while delegating the work to my agent. | P0 |
| C-5 | As a consumer, I want to see a consolidated "playlist" view of all my active subscriptions, upcoming deliveries, and order history in one place. | P1 |
| C-6 | As a consumer, I want to report issues (missing items, quality problems, delivery failures) and get resolution quickly, with the platform mediating. | P1 |
| C-7 | As a consumer, I want my agent to automatically discover new producers that match my preferences and suggest adding them to my playlist. | P2 |
| C-8 | As a consumer, I want to pause or cancel subscriptions at any time without friction. | P0 |
| C-9 | As a consumer, I want to export my preference profile as a machine-readable JSON file so any AI agent can read it and shop on my behalf. | P1 |

### 3.2 Producer Side

| ID | Story | Priority |
|----|-------|----------|
| P-1 | As a producer, I want to register and describe my farm/practice in structured, machine-readable fields (not just a free-text bio) so AI agents can discover and match me to consumers. | P0 |
| P-2 | As a producer, I want to list products with availability windows (seasonal), quantities, pricing, and delivery options so consumers (and agents) know what's available. | P0 |
| P-3 | As a producer, I want to manage my inventory and mark items as available/unavailable so orders aren't placed for out-of-stock items. | P0 |
| P-4 | As a producer, I want to receive orders with clear fulfillment instructions (what, how much, to whom, by when) so I can pack and deliver without ambiguity. | P0 |
| P-5 | As a producer, I want to get paid reliably through the platform's payment system (Stripe Connect) without chasing invoices. | P0 |
| P-6 | As a producer, I want to see my sales dashboard: active subscribers, order volume, revenue, and payout history. | P1 |
| P-7 | As a producer, I want to set delivery radius and pickup windows so I'm not promising what I can't fulfill. | P0 |
| P-8 | As a producer, I want to verify my certifications (organic, GAP, animal welfare ratings) and have them displayed as structured badges on my profile. | P1 |
| P-9 | As a producer, I want to publish an agent-readable feed (JSON/RSS) of my products and practices for any AI to consume directly. | P2 |

### 3.3 Agent Side

| ID | Story | Priority |
|----|-------|----------|
| A-1 | As an AI agent, I want to read a standardized JSON feed of all producers in a consumer's delivery area so I can discover options without scraping or human intervention. | P0 |
| A-2 | As an AI agent, I want to read a consumer's preference file (dietary restrictions, value priorities, budget, schedule) so I can match producers against their stated needs. | P0 |
| A-3 | As an AI agent, I want to place orders on behalf of a consumer and handle payment through a authorized channel so the transaction completes without manual steps. | P1 |
| A-4 | As an AI agent, I want to receive approval confirmations (or rejections with reasons) from the consumer before finalizing an order so I'm acting within my authority. | P0 |
| A-5 | As an AI agent, I want to negotiate subscription terms (frequency, quantity, price adjustments) with producers on behalf of my consumer, within bounds they set. | P2 |
| A-6 | As an AI agent, I want to detect and report issues (order delays, quality degradation, missed deliveries) to the consumer for resolution. | P1 |
| A-7 | As an AI agent, I want to proactively suggest new producers to the consumer's playlist based on preference drift or new producer registrations. | P2 |
| A-8 | As an AI agent, I want to handle subscription exceptions (stockouts, price changes, schedule conflicts) by finding alternatives or deferring to the consumer. | P1 |

---

## 4. Core Features

### 4.1 MVP — "First Playlist" (St. Louis, 10 Producers, Subscriptions Only)

**Target:** 10 verified producers live, 50 consumers subscribed, 3 months to launch

#### Producer Registry
- Structured producer profiles: farm name, location (lat/long + address), delivery radius, contact info
- Practice descriptions in machine-readable fields: livestock diet/freedom, crop inputs, certifications, breed/variety
- Product listings: item name, cut/variety, unit, price, available quantity, availability window (date range)
- Simple inventory management: mark in-stock / out-of-stock / limited
- Delivery configuration: delivery vs. pickup, days/times, radius

#### Consumer App
- Browse producers by category (meat, produce, dairy, eggs, honey, etc.)
- View producer profiles with practice details (not just "free-range" as a badge — what does that mean exactly?)
- Set preferences: dietary restrictions, value priorities, delivery address, budget
- Subscribe to producers (one or multiple)
- Configure subscription frequency (weekly/bi-weekly/monthly)
- Approve orders (agent previews order, consumer approves)
- Manage subscriptions (pause, resume, cancel)
- Consolidated playlist dashboard: all active subscriptions, upcoming deliveries, order history
- Issue reporting: submit issues with order, get resolution

#### Agent Layer
- Consumer preference file: structured JSON exported from consumer profile
- Producer discovery feed: aggregated JSON endpoint `/api/agents/producers` with full producer + product data, filterable by location/preference
- Order approval workflow: agent submits proposed order, consumer approves, order executes
- Issue detection: agent monitors delivery outcomes and flags problems

#### Payment (Stripe Connect)
- Stripe Connect for marketplace payments (producers receive payouts, platform takes commission)
- Consumer charged per approved order; funds split automatically (85-90% to producer, 10-15% to platform)
- Producer payout schedule: weekly or per-order (configurable)
- No payment without consumer approval in MVP (approval-gated flow)

#### Delivery Coordination
- Producer-delivers: producer marks delivery as dispatched, consumer confirms receipt
- Pickup: consumer sees pickup window/address, confirms pickup
- Issue tracking: delivery failures or no-confirmations flagged to agent/consumer

#### Issue Resolution
- Consumer submits issue with order (missing item, quality, wrong item)
- Platform staff or designated mediator resolves (refund, credit, reorder)
- Issue history tracked per consumer and per producer

### 4.2 v1 — "Growing Playlist" (Multi-City, Expanded Categories)

**Target:** 5 cities, 100+ producers, improved agent integration

- Expanded categories: add prepared foods, beverages, pantry staples
- Multi-city launch: city-specific producer feeds, localized delivery coordination
- Consumer preference matching: agent proactively suggests producers based on preferences + new registrations
- Better agent API: subscription management endpoints, order status webhooks
- Producer dashboard: analytics, subscriber management, proactive availability updates
- Delivery tracking: basic tracking (producer marks dispatched -> in-transit -> delivered)
- Email/notification layer: order approvals, delivery reminders, new producer alerts
- Enhanced verification: third-party certification integration (Organic, Certified Humane, etc.)

### 4.3 v2 — "Autonomous Playlist" (Full Agent Autonomy)

**Target:** Agent-first, AI-to-AI negotiation, dynamic terms

- Full agent autonomy: consumer sets spending budget/bounds, agent executes within them without per-order approval
- AI-to-AI negotiation: agent negotiates terms with producer's agent (quantity discounts, schedule adjustments, seasonal substitutions)
- Dynamic pricing: time-sensitive availability, bulk discounts, surplus moves
- Predictive stocking: agent anticipates needs based on consumption patterns and subscription cadence
- Cross-producer optimization: agent finds complementary producers, manages overlapping subscriptions
- Autonomous producer discovery: agent crawls/registers new producers that match consumer clusters
- Full delivery network: hub pickup, third-party delivery integration (DoorDash Drive, Roadie)

---

## 5. Data Model

### 5.1 Producer

```
Producer {
  id: UUID
  name: string
  slug: string (unique URL-safe name)
  description: string (free-text overview)
  location: {
    address: string
    lat: float
    lng: float
  }
  delivery_radius_miles: float
  delivery_options: enum["producer_delivers", "pickup_only", "both"]
  contact_email: string
  phone: string?
  website: string?
  profile_image_url: string?
  verified: boolean
  verified_at: timestamp?
  verified_by: string?
  certifications: Certification[]
  practices: Practices (structured)
  created_at: timestamp
  updated_at: timestamp
}

Practices {
  livestock_diet: string[]           // e.g., ["grass-fed", "grain-finished"]
  animal_welfare_standard: string     // e.g., "Certified Humane", "GAP Step 4"
  crop_inputs: string[]              // e.g., ["no synthetic pesticides", "organic-approved"]
  rotational_grazing: boolean
  pasture_raised: boolean
  non_gmo: boolean
  organic: boolean                   // true if certified
  notes: string
}

Certification {
  name: string
  issuing_body: string
  certification_number: string?
  valid_until: date?
  verified: boolean
}
```

### 5.2 Product

```
Product {
  id: UUID
  producer_id: UUID (FK)
  name: string
  category: enum["meat", "produce", "dairy", "eggs", "honey", "pantry", "beverages", "other"]
  subcategory: string?              // e.g., "beef", "chicken", "pork"
  description: string
  unit: string                       // e.g., "lb", "dozen", "bunch", "quart"
  price_cents: int                  // price in cents (avoids float issues)
  available_quantity: int?           // null = unlimited
  availability_start: date?
  availability_end: date?
  in_stock: boolean
  image_url: string?
  created_at: timestamp
  updated_at: timestamp
}
```

### 5.3 Consumer

```
Consumer {
  id: UUID
  email: string (unique)
  name: string
  password_hash: string?
  auth_provider: enum["email", "google", "apple"]
  auth_provider_id: string?
  delivery_address: {
    address: string
    lat: float
    lng: float
    delivery_instructions: string?
  }
  dietary_restrictions: string[]    // e.g., ["no pork", "gluten-free"]
  value_priorities: string[]        // e.g., ["grass-fed", "organic", "local"]
  max_delivery_distance_miles: float
  budget_cents_per_order: int?
  notification_preferences: {
    email: boolean
    order_approval: boolean
    delivery_updates: boolean
  }
  agent_authorized: boolean          // does agent have per-order approval or full autonomy?
  agent_spending_limit_cents: int?   // max agent can spend without approval
  created_at: timestamp
  updated_at: timestamp
}
```

### 5.4 Subscription

```
Subscription {
  id: UUID
  consumer_id: UUID (FK)
  producer_id: UUID (FK)
  frequency: enum["weekly", "biweekly", "monthly"]
  next_delivery_date: date
  status: enum["active", "paused", "cancelled"]
  created_at: timestamp
  updated_at: timestamp
}

SubscriptionItem {
  id: UUID
  subscription_id: UUID (FK)
  product_id: UUID (FK)
  quantity: int
}
```

### 5.5 Order

```
Order {
  id: UUID
  subscription_id: UUID? (FK, nullable for ad-hoc)
  consumer_id: UUID (FK)
  producer_id: UUID (FK)
  status: enum["draft", "pending_approval", "approved", "processing", "dispatched", "delivered", "cancelled", "issue"]
  total_cents: int
  platform_fee_cents: int
  producer_payout_cents: int
  stripe_payment_intent_id: string?
  delivery_type: enum["delivery", "pickup"]
  delivery_date: date
  delivery_address: address?        // snapshot at order time
  notes: string?
  created_at: timestamp
  updated_at: timestamp
}

OrderItem {
  id: UUID
  order_id: UUID (FK)
  product_id: UUID (FK)
  quantity: int
  price_cents: int                  // snapshot at order time
}
```

### 5.6 Issue

```
Issue {
  id: UUID
  order_id: UUID (FK)
  consumer_id: UUID (FK)
  type: enum["missing_item", "quality", "wrong_item", "delivery_failure", "other"]
  description: string
  status: enum["open", "in_review", "resolved", "refunded"]
  resolution: string?
  resolution_amount_cents: int?     // refund amount if applicable
  created_at: timestamp
  resolved_at: timestamp?
}
```

### 5.7 Agent Preference File (Machine-Readable)

Exported from consumer profile as JSON, stored at `/api/agents/consumers/{id}/preferences.json`:

```json
{
  "version": "1.0",
  "consumer_id": "uuid",
  "preferences": {
    "dietary_restrictions": ["no pork", "gluten-free"],
    "value_priorities": ["grass-fed", "pasture-raised", "no synthetic inputs"],
    "max_delivery_distance_miles": 50,
    "budget_cents_per_order": 15000,
    "agent_authorized": false,
    "agent_spending_limit_cents": 5000
  },
  "delivery_address": {
    "lat": 38.6270,
    "lng": -90.1994,
    "address": "123 Main St, St. Louis, MO 63101"
  },
  "active_subscriptions": [
    {
      "producer_id": "uuid",
      "frequency": "biweekly",
      "next_delivery": "2026-05-04"
    }
  ]
}
```

### 5.8 Agent Producer Discovery Feed

`GET /api/agents/producers?lat={lat}&lng={lng}&radius={miles}`

```json
{
  "generated_at": "2026-04-20T12:00:00Z",
  "count": 10,
  "producers": [
    {
      "id": "uuid",
      "name": "Happy Hills Farm",
      "slug": "happy-hills-farm",
      "location": { "lat": 38.65, "lng": -90.22 },
      "distance_miles": 12.3,
      "delivery_options": ["producer_delivers"],
      "categories": ["meat", "eggs"],
      "practices": {
        "livestock_diet": ["grass-fed", "grass-finished"],
        "animal_welfare_standard": "Certified Humane",
        "rotational_grazing": true,
        "pasture_raised": true,
        "organic": false
      },
      "certifications": [
        { "name": "Certified Humane", "verified": true }
      ],
      "products": [
        {
          "id": "uuid",
          "name": "Ground Beef (85/15)",
          "category": "meat",
          "subcategory": "beef",
          "unit": "lb",
          "price_cents": 899,
          "available_quantity": 50,
          "in_stock": true
        }
      ]
    }
  ]
}
```

---

## 6. Technical Approach

### 6.1 Frontend (React + Vite + TypeScript)

- **Framework:** React 19 + Vite 7 + TypeScript
- **Styling:** Tailwind CSS 4 (CSS-first config, `@theme` block)
- **Components:** Custom component library using `class-variance-authority` + `clsx` + `tailwind-merge`
- **Icons:** Lucide React
- **Routing:** React Router v7
- **State:** React hooks (no external state manager for MVP; consider Zustand or Jotai for v1)
- **Forms:** React Hook Form + Zod validation
- **HTTP:** Native fetch with typed wrappers

**Project Structure:**
```
frontend/
  src/
    components/
      ui/           # Base UI components (Button, Input, Card, etc.)
      layout/       # Header, Footer, Nav
      producer/     # Producer-specific components
      consumer/     # Consumer-facing components
      agent/        # Agent-facing components (discovery feed viewer, etc.)
    pages/
      HomePage.tsx
      BrowsePage.tsx
      ProducerPage.tsx
      SubscriptionsPage.tsx
      PlaylistPage.tsx
      OrdersPage.tsx
      PreferencesPage.tsx
      ProducerDashboardPage.tsx
      AgentFeedPage.tsx
    lib/
      api.ts        # Typed API client
      utils.ts      # Helpers
    hooks/
    types/          # Shared TypeScript types
```

### 6.2 Backend (Python + FastAPI)

- **Framework:** FastAPI (async, great for agent-compatible JSON APIs)
- **Database:** SQLite for MVP (single-file, zero-config), PostgreSQL for v1+
- **ORM:** SQLAlchemy 2 with async support
- **Auth:** JWT tokens (simple email/password), optional OAuth for v1
- **Payment:** Stripe Connect (marketplace mode)
- **Migrations:** Alembic
- **Testing:** pytest

**Project Structure:**
```
server/
  app/
    main.py           # FastAPI app entry
    config.py         # Settings from env vars
    database.py       # DB connection
    models/           # SQLAlchemy models
    schemas/          # Pydantic request/response schemas
    routers/
      producers.py
      consumers.py
      subscriptions.py
      orders.py
      agents.py       # Agent-facing endpoints (discovery feed, preferences)
      webhooks.py     # Stripe webhooks
    services/
      stripe_service.py
      notification_service.py
      agent_feed.py   # Builds the agent discovery feed
    migrations/
  tests/
  requirements.txt
  alembic.ini
```

### 6.3 Agent Layer

The agent layer is the defining technical differentiator. It's not an afterthought API — it's a first-class data layer.

**Agent Discovery Feed:** `GET /api/agents/producers` — machine-readable JSON of all verified producers with full practice data, updated on each producer registration/change. No authentication required (read-only, no PII).

**Consumer Preference Export:** `GET /api/agents/consumers/{id}/preferences.json` — returns the consumer's preference file. Requires agent token (issued when consumer links their agent).

**Agent Token Issuance:** Consumer links their agent by providing an agent token in their profile. The token is used to authenticate agent-facing endpoints. Token format: simple bearer token for MVP.

**Order Submission:** `POST /api/agents/orders` — agent submits a proposed order. If consumer's `agent_authorized` is false, order is created in `pending_approval` status. If true, order proceeds directly to `approved`.

**Webhook for Agent Notifications:** `POST /api/webhooks/agent` — optional endpoint where the platform notifies a consumer's agent of relevant events (new producer in area, subscription issue, delivery confirmation).

### 6.4 Key API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/producers` | List all verified producers |
| GET | `/api/producers/{slug}` | Producer detail with products |
| POST | `/api/producers` | Register new producer (admin) |
| PUT | `/api/producers/{id}/products` | Update producer's products |
| POST | `/api/consumers/register` | Consumer signup |
| POST | `/api/consumers/login` | Consumer login (returns JWT) |
| GET | `/api/consumers/me` | Current consumer profile |
| PUT | `/api/consumers/me/preferences` | Update preferences |
| GET | `/api/consumers/me/preferences.json` | Machine-readable preference file |
| POST | `/api/subscriptions` | Create subscription |
| GET | `/api/subscriptions` | List consumer's subscriptions |
| PUT | `/api/subscriptions/{id}` | Update subscription |
| DELETE | `/api/subscriptions/{id}` | Cancel subscription |
| POST | `/api/orders` | Create order (from subscription or agent) |
| GET | `/api/orders` | List consumer's orders |
| PUT | `/api/orders/{id}/approve` | Approve pending order |
| PUT | `/api/orders/{id}/cancel` | Cancel order |
| GET | `/api/agents/producers` | Agent discovery feed (no auth) |
| POST | `/api/agents/orders` | Agent submits order proposal |
| POST | `/api/webhooks/stripe` | Stripe webhook handler |

---

## 7. Business Model

### 7.1 Revenue

- **Platform Commission:** 12% of each transaction (deducted before producer payout via Stripe Connect)
- **Producer Listing:** Free to list for MVP; consider paid tiers in v1 (featured placement, analytics)
- **Subscription vs. One-Time:** MVP is subscription-only. One-time purchases in v1 with higher commission (15%) to offset acquisition cost.

### 7.2 Cost Structure (MVP)

- **Stripe Fees:** ~2.9% + $0.30 per transaction (absorbed in platform commission)
- **Hosting:** ~$50-100/month (single server for MVP)
- **Verification:** Manual (done by founding team). Time-cost only.
- **Delivery:** Producer-responsible for their delivery costs. No platform delivery logistics in MVP.

### 7.3 Unit Economics (MVP)

| Item | Cost |
|------|------|
| Consumer order: $100 | |
| Platform takes (12%): | $12.00 |
| Stripe fees (~3%): | $3.29 |
| Net platform revenue: | $8.71 |
| Producer receives: | $88.00 |

### 7.4 Who Bears Verification Cost?

MVP: Verification done by founding team through farm visits, photo documentation, and document review. Cost is implicit (founder time). In v1, consider a verification marketplace where approved third-party inspectors do on-farm assessments for a fee (split between platform and inspector).

---

## 8. Competitive Landscape

| Competitor | Strength | Weakness (vs. Food Playlist) |
|------------|----------|-------------------------------|
| FarmFoods | National scale, large selection | Aggregated commodity, no local/provenance focus, no agent layer |
| Misfits Market | Convenience, reduced waste | Imperfect produce, no subscriptions to specific producers |
| Good Eggs | Local focus, quality produce | No agent layer, limited producer detail |
| Local Harvest boxes | Truly local | One producer/box, no subscription management, no agent |
| CrowdCow | Premium meat, producer stories | One-off purchases, no agent, no subscription |
| ButcherBox | Subscription model | Commodity, no local, no agent |

**Our Differentiation:** Agent-first design + verified practices + local + subscription. The agent layer is the moat. Once producers are in the registry with machine-readable practice data, any AI agent can shop from them. This creates a distribution channel that traditional marketplaces can never match because their data is designed for humans (photos, blog posts, SEO text), not machines.

---

## 9. Go-to-Market

### 9.1 Phase 1: St. Louis MVP (Months 1-3)

1. **Weeks 1-2:** Finalize spec, set up repo, scaffold frontend/backend, configure Stripe Connect test mode
2. **Weeks 3-4:** Build producer registration flow and registry (MVP: manual verification by founder)
3. **Weeks 5-6:** Build consumer app: browse, subscribe, preferences, order approval
4. **Weeks 7-8:** Build agent layer: discovery feed, preference export, order submission
5. **Weeks 9-10:** Stripe Connect integration, payment flow, payout logic
6. **Weeks 11-12:** Delivery coordination (delivery confirmation, pickup confirmation)
7. **Weeks 13-14:** Issue resolution, notification layer (email on order events)
8. **Weeks 15-16:** Soft launch: 10 producers, 50 consumers (Vance's network + podcast listeners)
9. **Ongoing:** Collect feedback, fix bugs, refine verification process

### 9.2 Success Metrics (MVP)

- 10 verified producers registered and listing products
- 50 consumers subscribed to at least one producer
- 100+ orders processed
- 80%+ order approval rate (agent proposals accepted)
- <5% issue rate
- Consumer NPS > 40

### 9.3 Growth Levers (Post-MVP)

- Podcast interviews (Vance Crowe + related shows) drive awareness
- Producer-to-producer word of mouth (farmers talk to farmers)
- Consumer referral program (free delivery week for referrals)
- City expansion: Kansas City, Nashville, Austin — each city's initial batch sourced from local farm-to-consumer networks

---

## 10. Open Questions

These must be resolved before (or during) MVP development:

| # | Question | Options | Recommendation |
|---|----------|---------|-----------------|
| 1 | **Who verifies producers?** | A) Founder manual verification, B) Third-party inspectors, C) Peer verification (other producers), D) Self-certification with audit | MVP: Founder manual. v1: Third-party inspector marketplace. |
| 2 | **Cold chain / perishable shipping?** | A) Producer-delivers only (MVP), B) Third-party refrigerated delivery, C) Hub-and-spoke with cold storage, D) Not supported | MVP: Producer-delivers only. Focus on producers within 30-mile radius. |
| 3 | **Delivery model?** | A) Producer delivers directly, B) Hub pickup (consumers pick up at central location), C) Third-party (DoorDash, Roadie), D) Hybrid | MVP: Producer-delivers + pickup. |
| 4 | **How does the agent get authorized to spend money?** | A) Per-order approval (MVP), B) Budget cap with full autonomy, C) Both (consumer chooses per-producer) | MVP: Per-order approval. v1: Consumer sets per-producer budget cap. |
| 5 | **Legal structure?** | A) Marketplace (we connect buyers and sellers), B) Agent intermediary (we act as consumer's agent), C) Hybrid | MVP: Marketplace with agent layer. v1: Consider agent intermediary framing for liability clarity. |
| 6 | **What happens if a producer goes out of business mid-subscription?** | A) Platform absorbs cost and refunds, B) Agent automatically finds replacement, C) Consumer notified, subscription paused | MVP: Consumer notified + paused. v1: Agent proactively finds replacement. |
| 7 | **Minimum order size?** | A) No minimum, B) $X minimum per order to justify delivery | MVP: No minimum. Producers set their own minimums. |
| 8 | **Cancellation policy?** | A) Cancel anytime, B) 1-week notice, C) 1-month commitment | MVP: Cancel anytime. Producers can set notice period. |
| 9 | **Food safety liability?** | A) Hold producers fully liable, B) Platform carries insurance, C) Both with indemnification clause | Consult lawyer before launch. MVP: Producer indemnification in ToS. |
| 10 | **Agent token format?** | A) Simple bearer token (MVP), B) OAuth 2.0 agent registration, C) API key per consumer | MVP: Simple bearer token with consumer-controlled secret. |

---

## 11. Timeline Estimate

```
MVP (First Playlist) — St. Louis, 10 Producers, Subscriptions Only
===================================================================

Phase 1: Foundation (Weeks 1-4)
  - Repository setup, CI/CD, project scaffolding
  - Database schema design + migrations
  - Auth: JWT login/register for consumers + producers
  - Basic API structure: producers, consumers, products
  Timeline: ~3-4 weeks

Phase 2: Producer Side (Weeks 4-6)
  - Producer registration + profile (structured practices)
  - Product management (CRUD, inventory)
  - Producer dashboard
  - Verification workflow (manual by founder)
  Timeline: ~2-3 weeks

Phase 3: Consumer Side (Weeks 6-9)
  - Browse producers + products
  - Consumer preferences
  - Subscription creation + management
  - Order flow (draft -> approve -> process)
  - Playlist dashboard
  Timeline: ~3-4 weeks

Phase 4: Agent Layer (Weeks 9-11)
  - Agent discovery feed (/api/agents/producers)
  - Consumer preference JSON export
  - Agent order submission endpoint
  - Order approval workflow integration
  Timeline: ~2-3 weeks

Phase 5: Payments + Delivery (Weeks 10-13)
  - Stripe Connect setup (marketplace mode)
  - Payment flow: consumer pays -> platform collects -> producer payout
  - Delivery confirmation (producer marks dispatched, consumer confirms)
  - Pickup confirmation
  Timeline: ~3-4 weeks

Phase 6: Issue Resolution + Polish (Weeks 13-15)
  - Issue submission + resolution workflow
  - Email notifications (order events, delivery)
  - Error handling + edge cases
  - UX polish + mobile responsiveness
  Timeline: ~2-3 weeks

Phase 7: Launch Prep + Soft Launch (Weeks 15-16)
  - Onboard 10 producers (data entry + verification)
  - Onboard 50 consumers (Vance's network)
  - Monitor, fix, iterate
  Timeline: ~2 weeks

Total MVP Estimate: 15-16 weeks (one founder, part-time)
Parallelized team estimate: 8-10 weeks

v1: +3-4 months
v2: +4-6 months
```

---

## 12. Appendix: Tech Stack Summary

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Frontend | React 19 + Vite 7 + TypeScript | Consistent with oodagroup repo; modern, fast DX |
| Styling | Tailwind CSS 4 + CVA + clsx | CSS-first config, same as oodagroup |
| Icons | Lucide React | Lightweight, consistent with oodagroup |
| Routing | React Router v7 | Standard choice for React apps |
| Backend | Python + FastAPI | Async, great JSON APIs, easy agent integration |
| Database | SQLite (MVP) / PostgreSQL (v1) | Zero-config for MVP, production-grade for v1 |
| ORM | SQLAlchemy 2 + async | Type-safe, async-native |
| Auth | JWT (email/password) | Simple, proven, no third-party deps for MVP |
| Payments | Stripe Connect | Industry standard for marketplaces |
| Hosting | Single VPS (MVP) / Railway/Render/Fly.io | Simple deploy, scales to v1 |

---

*This spec is a living document. Update as assumptions are validated or invalidated through user research and development.*
