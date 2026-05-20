# Gomovo — Architecture, API Design & GTM Strategy

> **Status:** Pre-product · MVP target: 3 months · Team: 1–2 devs
> **Market:** Bangalore college corridors & IT park commuters

---

## Table of Contents
1. [System Architecture](#1-system-architecture)
2. [Database Schema (PostgreSQL + PostGIS)](#2-database-schema)
3. [Backend API Design](#3-backend-api-design)
4. [Real-Time Infrastructure](#4-real-time-infrastructure)
5. [Mobile App (React Native / Expo)](#5-mobile-app)
6. [UI/UX Blueprint](#6-uiux-blueprint)
7. [Payment & Subscription Flow](#7-payment--subscription-flow)
8. [Safety & Compliance](#8-safety--compliance)
9. [MVP Scope & 12-Week Roadmap](#9-mvp-scope--12-week-roadmap)
10. [Go-To-Market: Bangalore Campuses](#10-go-to-market)
11. [Regulatory Notes (Karnataka)](#11-regulatory-notes)

---

## 1. System Architecture

```mermaid
graph TB
    subgraph Client["Mobile App - Expo"]
        RN["React Native + Expo Router"]
        Maps["react-native-maps"]
        Socket["Socket.io Client"]
        Razorpay["react-native-razorpay"]
    end

    subgraph API["Backend - Node.js + TypeScript"]
        Express["Fastify"]
        AuthMW["Firebase Auth Middleware"]
        RouteEngine["Route Matching Engine"]
        SubEngine["Subscription Engine"]
    end

    subgraph Data["Data Layer"]
        PG["PostgreSQL + PostGIS"]
        Redis["Redis - Cache + Pub/Sub"]
        Firebase["Firebase Auth"]
    end

    subgraph Infra["Infrastructure"]
        Vercel["Vercel - Next.js Website"]
        Railway["Railway / Render - API"]
        S3["Cloudflare R2 - Media"]
    end

    RN --> Express
    Socket --> Redis
    Express --> PG
    Express --> Redis
    Express --> Firebase
    RouteEngine --> PG
    SubEngine --> PG
```

### Architecture Decisions

| Decision | Choice | Rationale |
|---|---|---|
| **API framework** | Fastify over Express | 2–3x faster JSON serialization, TypeBox schema validation |
| **Auth** | Firebase Auth | Free tier covers MVP; phone OTP built-in for Indian market |
| **Hosting (API)** | Railway or Render | Managed PostgreSQL + PostGIS, simple deploys, free tier |
| **Hosting (Web)** | Vercel | Next.js native, edge functions for landing page |
| **File storage** | Cloudflare R2 | S3-compatible, zero egress fees for helmet photos |
| **Maps provider** | Mappls (MapMyIndia) | Indian data superiority, free tier of 25K calls/day |
| **Routing engine** | OSRM (self-hosted) | Free, no per-call cost unlike Google Maps |

### Folder Structure

```
gomovo/
├── apps/
│   ├── mobile/              # Expo app (React Native)
│   │   ├── app/             # Expo Router file-based routing
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── stores/          # Zustand state
│   │   └── types/
│   ├── api/                 # Node.js + TypeScript backend
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   ├── services/
│   │   │   ├── models/
│   │   │   ├── middleware/
│   │   │   ├── jobs/        # Bull queue workers
│   │   │   └── socket/
│   │   └── prisma/          # Prisma schema + migrations
│   └── web/                 # Next.js marketing site
├── packages/
│   └── shared/              # Shared types, constants, utils
└── turbo.json               # Turborepo config
```

---

## 2. Database Schema

### Core Tables

```sql
-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============ USERS ============
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    firebase_uid    TEXT UNIQUE NOT NULL,
    phone           TEXT UNIQUE NOT NULL,
    name            TEXT NOT NULL,
    email           TEXT,
    avatar_url      TEXT,
    role            TEXT DEFAULT 'customer',  -- 'customer' | 'rider' | 'both'
    is_verified     BOOLEAN DEFAULT false,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- ============ RIDER PROFILES ============
CREATE TABLE rider_profiles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    vehicle_type    TEXT NOT NULL,             -- 'bike' | 'car' | 'auto'
    vehicle_number  TEXT NOT NULL,
    license_number  TEXT NOT NULL,
    helmet_photo_url TEXT,                     -- compliance check
    helmet_verified BOOLEAN DEFAULT false,
    rating          NUMERIC(3,2) DEFAULT 5.00,
    total_rides     INTEGER DEFAULT 0,
    is_active       BOOLEAN DEFAULT true,
    UNIQUE(user_id)
);

-- ============ ROUTES ============
CREATE TABLE routes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rider_id        UUID REFERENCES users(id),
    name            TEXT,                       -- "Home to Office"
    origin          GEOGRAPHY(POINT, 4326) NOT NULL,
    destination     GEOGRAPHY(POINT, 4326) NOT NULL,
    route_line      GEOGRAPHY(LINESTRING, 4326),  -- full polyline
    origin_label    TEXT,
    dest_label      TEXT,
    departure_time  TIME NOT NULL,             -- e.g., 08:30
    days_active     TEXT[] DEFAULT '{mon,tue,wed,thu,fri}',
    seats_available INTEGER DEFAULT 1,
    price_per_seat  INTEGER NOT NULL,          -- in paise
    is_active       BOOLEAN DEFAULT true,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_routes_origin ON routes USING GIST(origin);
CREATE INDEX idx_routes_destination ON routes USING GIST(destination);
CREATE INDEX idx_routes_line ON routes USING GIST(route_line);

-- ============ STOPS (designated pickup points) ============
CREATE TABLE stops (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,             -- "Silk Board Bus Stop"
    location        GEOGRAPHY(POINT, 4326) NOT NULL,
    type            TEXT DEFAULT 'bus_stop',   -- 'bus_stop' | 'metro' | 'college_gate' | 'landmark'
    city            TEXT DEFAULT 'bangalore',
    is_active       BOOLEAN DEFAULT true
);

CREATE INDEX idx_stops_location ON stops USING GIST(location);

-- ============ ROUTE-STOP MAPPING ============
CREATE TABLE route_stops (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    route_id        UUID REFERENCES routes(id) ON DELETE CASCADE,
    stop_id         UUID REFERENCES stops(id),
    stop_order      INTEGER NOT NULL,
    eta_offset_min  INTEGER DEFAULT 0          -- minutes from departure
);

-- ============ BOOKINGS ============
CREATE TABLE bookings (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id     UUID REFERENCES users(id),
    route_id        UUID REFERENCES routes(id),
    pickup_stop_id  UUID REFERENCES stops(id),
    dropoff_stop_id UUID REFERENCES stops(id),
    ride_date       DATE NOT NULL,
    status          TEXT DEFAULT 'pending',     -- pending, confirmed, in_progress, completed, cancelled
    amount          INTEGER NOT NULL,            -- paise
    platform_fee    INTEGER NOT NULL,            -- paise
    payment_id      TEXT,
    rated           BOOLEAN DEFAULT false,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- ============ BUDDY SYSTEM ============
CREATE TABLE buddies (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rider_id        UUID REFERENCES users(id),
    customer_id     UUID REFERENCES users(id),
    route_id        UUID REFERENCES routes(id),
    auto_book       BOOLEAN DEFAULT false,
    status          TEXT DEFAULT 'pending',     -- pending, active, paused
    created_at      TIMESTAMPTZ DEFAULT now(),
    UNIQUE(rider_id, customer_id, route_id)
);

-- ============ SUBSCRIPTIONS ============
CREATE TABLE subscriptions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id     UUID REFERENCES users(id),
    route_id        UUID REFERENCES routes(id),
    plan_type       TEXT NOT NULL,              -- 'weekly' | 'monthly'
    pickup_stop_id  UUID REFERENCES stops(id),
    dropoff_stop_id UUID REFERENCES stops(id),
    razorpay_sub_id TEXT,
    status          TEXT DEFAULT 'created',     -- created, active, paused, cancelled
    starts_at       DATE NOT NULL,
    ends_at         DATE NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- ============ RATINGS ============
CREATE TABLE ratings (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id      UUID REFERENCES bookings(id),
    from_user_id    UUID REFERENCES users(id),
    to_user_id      UUID REFERENCES users(id),
    score           INTEGER CHECK (score BETWEEN 1 AND 5),
    comment         TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);
```

### Key Spatial Queries

```sql
-- Find routes passing near a customer's pickup and dropoff stops
SELECT r.*, ST_Distance(r.origin, $1::geography) AS origin_dist
FROM routes r
WHERE r.is_active = true
  AND ST_DWithin(r.route_line, $1::geography, 500)   -- within 500m of pickup
  AND ST_DWithin(r.route_line, $2::geography, 500)   -- within 500m of dropoff
  AND r.departure_time BETWEEN $3 AND $4
  AND r.seats_available > 0
ORDER BY origin_dist;

-- Find nearest designated stops to a location
SELECT id, name, type,
       ST_Distance(location, ST_Point($1, $2)::geography) AS distance_m
FROM stops
WHERE ST_DWithin(location, ST_Point($1, $2)::geography, 2000)  -- 2km radius
ORDER BY distance_m
LIMIT 10;
```

---

## 3. Backend API Design

### Auth Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/auth/verify-token` | Verify Firebase ID token, create/return user |
| `PUT` | `/auth/profile` | Update user profile |
| `POST` | `/auth/role` | Toggle role (customer / rider) |

### Rider Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/rider/profile` | Create rider profile + vehicle info |
| `PUT` | `/rider/profile` | Update vehicle / helmet photo |
| `POST` | `/rider/routes` | Create a commute route |
| `PUT` | `/rider/routes/:id` | Update route details |
| `DELETE` | `/rider/routes/:id` | Deactivate route |
| `GET` | `/rider/routes` | List my routes |
| `GET` | `/rider/bookings` | Bookings on my routes |
| `PUT` | `/rider/bookings/:id/confirm` | Confirm a booking |
| `PUT` | `/rider/bookings/:id/start` | Mark ride started |
| `PUT` | `/rider/bookings/:id/complete` | Mark ride completed |
| `GET` | `/rider/earnings` | Earnings summary |
| `GET` | `/rider/buddies` | My buddy list |
| `PUT` | `/rider/buddies/:id` | Accept/reject buddy request |

### Customer Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/customer/search` | Search routes by pickup/dropoff/time |
| `GET` | `/customer/stops/nearby` | Find stops near lat/lng |
| `POST` | `/customer/bookings` | Book a ride |
| `DELETE` | `/customer/bookings/:id` | Cancel booking |
| `GET` | `/customer/bookings` | My booking history |
| `POST` | `/customer/buddies` | Request buddy pairing |
| `POST` | `/customer/subscriptions` | Create subscription |
| `GET` | `/customer/subscriptions` | My subscriptions |
| `PUT` | `/customer/subscriptions/:id/pause` | Pause subscription |

### Common Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/stops` | List all designated stops (filterable) |
| `POST` | `/ratings` | Submit rating for a completed ride |
| `GET` | `/routes/:id` | Route details with stops |
| `POST` | `/payments/create-order` | Create Razorpay order |
| `POST` | `/payments/verify` | Verify payment signature |
| `POST` | `/webhooks/razorpay` | Razorpay webhook handler |

### Request/Response Examples

```typescript
// POST /customer/search — Request
{
  "pickup": { "lat": 12.9352, "lng": 77.6245 },
  "dropoff": { "lat": 12.8399, "lng": 77.6770 },
  "time": "08:30",
  "date": "2026-05-20",
  "radius_m": 500
}

// Response
{
  "routes": [
    {
      "id": "uuid",
      "rider": {
        "name": "Rahul K.",
        "rating": 4.8,
        "total_rides": 124,
        "vehicle": "Honda Activa - KA-03-XX-1234"
      },
      "origin_label": "Koramangala 4th Block",
      "dest_label": "Electronic City Phase 1",
      "departure_time": "08:30",
      "pickup_stop": { "id": "uuid", "name": "Silk Board Bus Stop", "eta": "08:42" },
      "dropoff_stop": { "id": "uuid", "name": "Infosys Gate", "eta": "09:15" },
      "price": 4000,
      "seats_left": 2
    }
  ]
}
```

---

## 4. Real-Time Infrastructure

### Socket.io Events

```typescript
// === Client to Server ===
'rider:location-update'     // { lat, lng, routeId, bearing }
'rider:ride-status'         // { bookingId, status }
'customer:track-ride'       // { bookingId } — subscribe to updates

// === Server to Client ===
'ride:location'             // { lat, lng, bearing, eta } — to tracking customer
'ride:status-changed'       // { bookingId, status, timestamp }
'booking:new'               // to rider — new booking on their route
'booking:confirmed'         // to customer — rider confirmed
'buddy:auto-booked'         // daily auto-booking notification
```

### Redis Usage

| Purpose | Key Pattern | TTL |
|---------|-------------|-----|
| Rider live location | `loc:{riderId}` | 30s |
| Route search cache | `search:{hash}` | 5 min |
| Rate limiting | `rl:{userId}:{endpoint}` | 1 min |
| Booking lock | `lock:booking:{routeId}:{date}` | 30s |
| Socket room mapping | `room:{bookingId}` | Session |

---

## 5. Mobile App

### Navigation Structure (Expo Router)

```
app/
├── (auth)/
│   ├── login.tsx           # Phone OTP via Firebase
│   └── onboarding.tsx      # Name, role selection
├── (customer)/
│   ├── _layout.tsx         # Bottom tab navigator
│   ├── home.tsx            # Search routes, nearby stops
│   ├── search-results.tsx  # Route matches
│   ├── booking/[id].tsx    # Booking detail + tracking
│   ├── buddies.tsx         # Buddy list
│   ├── passes.tsx          # Subscriptions
│   └── profile.tsx
├── (rider)/
│   ├── _layout.tsx         # Bottom tab navigator
│   ├── dashboard.tsx       # Today's bookings, earnings
│   ├── routes/
│   │   ├── index.tsx       # My routes list
│   │   └── create.tsx      # Create/edit route
│   ├── earnings.tsx        # Earnings history
│   ├── buddies.tsx
│   └── profile.tsx
└── (common)/
    ├── settings.tsx
    └── support.tsx
```

### Key Libraries

| Library | Purpose |
|---------|---------|
| `expo-location` | GPS tracking (rider mode) |
| `react-native-maps` | Map rendering |
| `socket.io-client` | Real-time events |
| `react-native-razorpay` | Payment checkout |
| `zustand` | State management |
| `@tanstack/react-query` | Server state + caching |
| `expo-notifications` | Push notifications |
| `react-native-reanimated` | Smooth animations |

---

## 6. UI/UX Blueprint

### Design System

| Token | Value |
|-------|-------|
| **Primary** | `#6C3CE1` (Electric Violet) |
| **Secondary** | `#00D4AA` (Mint Green) |
| **Accent** | `#FF6B35` (Sunset Orange) |
| **Dark BG** | `#0F0F1A` |
| **Card BG** | `#1A1A2E` |
| **Surface** | `#252540` |
| **Text Primary** | `#FFFFFF` |
| **Text Secondary** | `#A0A0B8` |
| **Font** | Inter (body), Outfit (headings) |

### Screen Flows

#### Customer Flow
```mermaid
flowchart LR
    A["Login - Phone OTP"] --> B["Home - Map + Search"]
    B --> C["Select Stops - Pickup and Drop"]
    C --> D["Search Results - Route Cards"]
    D --> E["Route Detail - Rider info and stops"]
    E --> F["Payment - Razorpay"]
    F --> G["Booking Confirmed"]
    G --> H["Live Track - Rider on map"]
    H --> I["Rate Ride"]
```

#### Rider Flow
```mermaid
flowchart LR
    A["Login"] --> B["Onboarding - Vehicle + Helmet"]
    B --> C["Create Route - Draw on map"]
    C --> D["Dashboard - Today rides"]
    D --> E["Start Ride - Go live"]
    E --> F["Broadcasting - Location updates"]
    F --> G["Complete - Earnings credited"]
```

### Key Screens Description

**1. Home (Customer)**
- Full-bleed map showing nearby designated stops as animated pins
- Bottom sheet with search bar: "Where are you heading?"
- Quick-access cards for buddy routes and active subscriptions
- Floating role-toggle pill (Customer / Rider) top-right

**2. Search Results**
- Stacked route cards with rider avatar, rating, vehicle type
- Visual route preview (origin to stops to destination) as a horizontal timeline
- Price badge, departure time, seats remaining
- "Buddy" badge on repeat riders

**3. Rider Dashboard**
- Today's earnings counter (animated count-up)
- Timeline of upcoming pickups with ETAs
- "Go Live" button — starts location broadcasting
- Buddy requests notification badge

**4. Route Creation (Rider)**
- Interactive map to drop origin/destination pins
- Auto-suggest nearby designated stops along the route
- Time picker, seat count, price suggestion (based on distance)
- Preview polyline on map before saving

**5. Live Tracking**
- Animated rider marker moving along route polyline
- ETA countdown at pickup stop
- Chat/call button
- Status timeline: Confirmed, Rider en route, At pickup, In transit, Dropped off

---

## 7. Payment & Subscription Flow

### Single Ride Payment
```
Customer books -> API creates Razorpay Order -> App opens checkout
-> Customer pays -> Razorpay callback -> API verifies signature
-> Booking confirmed -> Amount held in platform wallet
-> Ride completed -> Rider payout (85%) via Razorpay Route
```

### Subscription Plans

| Plan | Duration | Discount | Auto-Renew |
|------|----------|----------|------------|
| Weekly Pass | 6 rides/week | 10% off | Yes |
| Monthly Pass | 24 rides/month | 20% off | Yes |

### Razorpay Integration

```typescript
// Backend: Create subscription
const subscription = await razorpay.subscriptions.create({
  plan_id: 'plan_weekly_koramangala_ec',
  total_count: 4,          // 4 weeks
  quantity: 1,
  customer_notify: 1,
  notes: { route_id, customer_id, pickup_stop_id, dropoff_stop_id }
});

// Mobile: Open checkout
RazorpayCheckout.open({
  key: RAZORPAY_KEY,
  subscription_id: subscription.id,
  name: 'Gomovo',
  description: 'Weekly Pass — Silk Board to Infosys Gate',
  prefill: { contact: user.phone },
  theme: { color: '#6C3CE1' }
});
```

---

## 8. Safety & Compliance

### Helmet Compliance Check
1. Rider uploads helmet selfie during onboarding
2. Basic ML check (or manual review for MVP) verifies helmet visibility
3. `helmet_verified` flag set on rider profile
4. Unverified riders cannot activate bike routes

### Safety Features (MVP)
- **SOS button** — sends live location to 3 emergency contacts
- **OTP ride start** — customer shares 4-digit PIN; rider enters to begin ride
- **Trip sharing** — customer can share live tracking link via WhatsApp
- **All pickups at public stops** — no home address exposure
- **Rating system** — sub-3.5 riders auto-deactivated after review

### Data Privacy
- Home addresses never stored — only route origin/destination (which riders voluntarily share)
- Customer location only captured during active search/booking
- All PII encrypted at rest (AES-256)
- Firebase Auth handles credential security

---

## 9. MVP Scope & 12-Week Roadmap

### What's IN the MVP
- Phone OTP login (Firebase)
- Customer/Rider role toggle
- Rider: create route with stops, set schedule and price
- Customer: search routes by pickup/dropoff/time
- Designated stop discovery (map + list)
- Single ride booking with Razorpay payment
- Basic live tracking (rider location to customer map)
- Rating system
- Push notifications (booking events)
- Landing page (Next.js)

### What's AFTER MVP (v1.1+)
- Buddy system + auto-booking
- Weekly/monthly subscriptions
- Helmet ML verification (manual review in MVP)
- Chat between rider and customer
- Rider earnings dashboard with payout history
- Corporate partnerships module

### Week-by-Week Plan

| Week | Backend | Mobile | Web |
|------|---------|--------|-----|
| **1-2** | Project setup, Prisma schema, Firebase auth middleware, PostGIS setup | Expo init, auth flow, navigation structure | Next.js landing page |
| **3-4** | Route CRUD, stop seeding (Bangalore data), spatial queries | Home screen map, search UI, route creation flow | — |
| **5-6** | Booking engine, payment integration (Razorpay), order lifecycle | Booking flow, payment checkout, booking history | — |
| **7-8** | Socket.io setup, live location ingestion, Redis caching | Live tracking screen, rider "Go Live" mode | — |
| **9-10** | Rating system, push notifications (FCM), earnings calculation | Rating UI, notifications, rider dashboard | SEO + app store assets |
| **11-12** | Load testing, bug fixes, stop data validation, security audit | UI polish, animations, edge cases, beta testing | Launch prep |

---

## 10. Go-To-Market

### Phase 1: Seed Supply (Weeks 1-4 before launch)

**Target riders first** — the marketplace will not work without routes.

1. **College parking lots**: Flyer cards on bikes/scooters at RV College, PES, Christ, BMS with QR to waitlist
2. **IT park notice boards**: Infosys, Wipro, Manyata — "Earn 3K-5K/month on your existing commute"
3. **WhatsApp groups**: Get into existing college carpool groups; offer early-rider bonuses
4. **Instagram Reels**: 30-sec videos — "I earned 200 on my ride to college today" (relatable, authentic)

### Phase 2: Campus Blitz (Launch week)

| Tactic | Details |
|--------|---------|
| **Campus Ambassadors** | 2-3 per target college; 500/week + free rides |
| **Free first 3 rides** | Zero-cost rides for first 500 customers |
| **College fest presence** | Sponsor events at Christ, PES — booth + referral codes |
| **Referral loop** | "Invite a friend, both get 50 off" |

### Phase 3: Retention & Network Effects (Month 2-3)

- **Buddy prompts**: After 3 rides with same rider — "Add as buddy for auto-booking?"
- **Subscription push**: "You ride this route daily — save 20% with a monthly pass"
- **Rider leaderboard**: Top 10 earners featured in-app monthly
- **WhatsApp bot**: Daily ride reminders for subscribed commuters

### Target Corridors (Bangalore)

| Corridor | Key Stops | Persona |
|----------|-----------|---------|
| Koramangala to Electronic City | Silk Board, Hosur Rd, Infosys Gate | IT workers |
| HSR Layout to Whitefield | Marathahalli Bridge, ITPL Gate | IT workers |
| Jayanagar to Christ University | South End Circle, Dairy Circle | Students |
| Rajajinagar to PES University | Yeshwanthpur Metro, BSK 3rd Stage | Students |
| Majestic to RV College | Majestic Metro, Bull Temple Rd | Students |

---

## 11. Regulatory Notes

> [!CAUTION]
> **Critical**: India distinguishes between cost-sharing carpooling (legal) and for-profit ride-hailing (requires aggregator license). Structure Gomovo carefully.

### Recommended Legal Structure

1. **Position as cost-sharing platform**: Riders share fuel/toll costs; the "fee" is framed as contribution toward actual travel expenses
2. **Platform fee as "service charge"**: The 15-20% fee is for matching, safety, and payment processing — not a transport fare markup
3. **Register under Karnataka On-Demand Transportation Technology Aggregators Rules, 2016** as a preventive measure
4. **Mandatory insurance**: Min 5 lakh passenger insurance per the MVAG 2025 guidelines
5. **Legal counsel**: Engage a transport law firm before launch (budget 50K-1L)

### Compliance Checklist
- [ ] Aggregator license application (Karnataka Transport Dept)
- [ ] Passenger insurance tie-up (Digit, Acko)
- [ ] Privacy policy and terms of service
- [ ] Rider KYC (Aadhaar + DL verification via DigiLocker)
- [ ] GST registration (if revenue exceeds 20L/year)

---

## Open Decisions

> [!IMPORTANT]
> **Decisions needed before coding begins:**

1. **Monorepo tool**: Turborepo (recommended) or Nx?
2. **ORM**: Prisma (great DX, PostGIS via extensions) or Drizzle (lighter, SQL-first)?
3. **Backend hosting**: Railway (easiest PostgreSQL) or Render?
4. **Maps**: Mappls/MapMyIndia (best India data, free tier) or Google Maps (pricier but familiar)?
5. **MVP scope**: Are you okay deferring buddy system and subscriptions to v1.1?
6. **Design**: Dark mode default (as designed above) or light mode first?
