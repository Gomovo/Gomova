# 🚀 Gomovo — Smart Commuting & Campus Ride-Sharing for Bangalore

Gomovo is a smart commute cost-sharing and ride-pooling network designed for Bangalore's college corridors and IT parks. By enabling commuters (riders and passengers) to connect along pre-defined routes and designated pickup/dropoff spots, Gomovo reduces traffic congestion, saves fuel, and offers a safe, structured transportation alternative.

---

## ⚡ Tech Stack & Architecture

Gomovo is architected as a modular monorepo containing three core components:

1. **Backend Service (`/backend`)**: A high-performance Node.js + TypeScript REST and WebSocket API built using Fastify, Prisma, PostgreSQL + PostGIS, and Redis.
2. **Mobile App (`/mobile`)**: A cross-platform mobile app built with React Native, Expo, and Expo Router.
3. **Web Interface (`/web`)**: A Next.js marketing landing page.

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

### 🛠️ Technology Choices & Rationale
*   **Fastify**: Chosen over Express for its JSON serialization speeds (2-3x faster) and native support for TypeBox/Zod schema validation.
*   **PostgreSQL + PostGIS**: Enables high-performance spatial queries (e.g., checking if a commuter's route is within 500m of a driver's polyline).
*   **Firebase Auth**: Phone OTP out-of-the-box, providing secure, verified authentication for users.
*   **Redis**: Powers WebSocket state tracking, real-time location caching (TTL 30s), API rate limiting, and route search caches.
*   **Mappls (MapMyIndia)**: Integrated via custom Map rendering to ensure highly accurate mapping data for the Indian market compared to Google Maps.
*   **Razorpay**: Integrated payment gateway with Route splitting (85% to rider, 15% platform commission).

---

## 📂 Repository Structure

```
gomovo/
├── backend/                # Fastify Node.js API & Prisma models
│   ├── prisma/             # Prisma schema, migrations & seed scripts
│   ├── src/
│   │   ├── lib/            # Shared clients (Prisma, Redis)
│   │   ├── middleware/     # Firebase Token verification & validation
│   │   ├── routes/         # Express-like Fastify route files
│   │   ├── socket/         # Socket.io handlers for live tracking
│   │   └── server.ts       # API Entry point
│   └── package.json
├── mobile/                 # React Native App (Expo Router)
│   ├── app/                # Expo Router directory-based app routing
│   │   ├── (tabs)/         # Core screens (Rides, Profile, Community)
│   │   └── auth/           # Login & OTP verification screens
│   ├── components/         # Shared UI controls & maps
│   ├── services/           # Socket.io, API clients
│   ├── stores/             # Zustand state management
│   └── package.json
└── web/                    # Next.js marketing landing page
    ├── src/app/            # Next.js App Router pages
    └── package.json
```

---

## ⚙️ Development Prerequisites

Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v18.x or above)
*   [PostgreSQL](https://www.postgresql.org/) (v14+ recommended) with the **PostGIS** extension
*   [Redis](https://redis.io/)
*   [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npm install -g expo-cli`)
*   A Firebase Project (Auth with Phone sign-in enabled)
*   A Razorpay Developer Account

> [!TIP]
> **Installing PostGIS on macOS:**
> If you use Homebrew, you can install PostgreSQL and PostGIS easily:
> ```bash
> brew install postgresql
> brew install postgis
> ```
> Alternatively, you can download [Postgres.app](https://postgresapp.com/) which includes PostGIS out of the box.

---

## 🚀 Getting Started & Local Setup

Gomovo requires setting up each sub-application separately. Follow these steps:

### 1. Database & Environment Setup (Backend)

1. Navigate to the backend directory:
    ```bash
    cd backend
    ```
2. Copy the example environment file and update it with your credentials:
    ```bash
    cp .env.example .env
    ```
3. Open `.env` and fill in:
    *   `DATABASE_URL`: Your PostgreSQL connection string.
    *   `REDIS_URL`: Link to your local or hosted Redis server.
    *   `FIREBASE_*`: Firebase project configurations (Private Key, Client Email, etc.).
    *   `RAZORPAY_*`: Razorpay keys and webhook secrets.

### 2. DB Initialization & Seeding

Deploy your database schema (including PostGIS extensions) and seed the initial Bangalore stops dataset (Metro stations, major bus stops, college gates, and landmarks):

```bash
# Generate Prisma Client
npm run db:generate

# Push database schema to PostgreSQL
npm run db:push

# Run seed script to load 40+ Bangalore stops
npm run db:seed
```

### 3. Start the Backend API Server

Start the API in development watch-mode:
```bash
npm run dev
```
The backend API server will start on `http://localhost:4000` with WebSockets (Socket.io) attached.

---

### 4. Setup and Launch the Mobile App

1. Navigate to the mobile directory:
    ```bash
    cd ../mobile
    ```
2. Install dependencies:
    ```bash
    npm install
    ```
3. Start the Expo bundler:
    ```bash
    npm run dev
    ```
4. Press `i` to launch in the iOS simulator, `a` for Android, or scan the QR code using the **Expo Go** app on your physical mobile device.

---

### 5. Start the Next.js Marketing Site

1. Navigate to the web directory:
    ```bash
    cd ../web
    ```
2. Install dependencies and run the server:
    ```bash
    npm install
    npm run dev
    ```
3. Open `http://localhost:3000` in your browser to view the Next.js landing page.

---

## 📊 Database Models & Spatial Queries

Gomovo stores geographic coordinates as both `Float` values (for simple DX mapping) and uses **PostGIS Spatial Indexes** on `GEOGRAPHY` columns for proximity matching. 

Key tables include:
*   **Users**: Firebase UID mapping, profile status, and roles (`customer` | `rider` | `both`).
*   **Rider Profiles**: Vehicle numbers, ratings, total rides, and helmet compliance flags.
*   **Routes**: commute coordinates, schedule days, and departure times.
*   **Stops**: Designated safe coordinates (e.g., college gates, metro stations) where all pick-ups occur.
*   **Bookings**: Transaction tracking, payment states, and verification OTPs.

### Example Spatial Match Query
Gomovo searches for active rider routes that pass within 500m of both the customer's pickup stop and dropoff stop using raw SQL queries:

```sql
SELECT r.*, ST_Distance(r.origin, $1::geography) AS origin_dist
FROM routes r
WHERE r.is_active = true
  AND ST_DWithin(r.route_line, $1::geography, 500)   -- 500m radius of pickup
  AND ST_DWithin(r.route_line, $2::geography, 500)   -- 500m radius of dropoff
  AND r.departure_time BETWEEN $3 AND $4
  AND r.seats_available > 0
ORDER BY origin_dist;
```

---

## ⚡ Real-Time Tracking & Socket Events

Real-time connection between riders and customers uses **Socket.io**. The flow relies on the following socket messages:

| Event Name | Direction | Payload | Description |
|---|---|---|---|
| `rider:location-update` | Client ➔ Server | `{ lat, lng, routeId, bearing }` | Broadcasts rider's GPS location. |
| `customer:track-ride` | Client ➔ Server | `{ bookingId }` | Subscribes passenger to ride telemetry. |
| `ride:location` | Server ➔ Client | `{ lat, lng, bearing, eta }` | Feeds animated markers on the passenger map. |
| `booking:new` | Server ➔ Client | `{ bookingId, routeDetails }` | Alerts riders of new booking requests. |

---

## 🛡️ Safety & Regulatory Compliance

Cost-sharing and carpooling models operate in a distinct legal space in India. Gomovo is designed to prioritize safety and legal compliance:

> [!CAUTION]
> **Cost Sharing vs. Aggregation:**
> To comply with the *Motor Vehicles Act* in India (specifically Karnataka rules), Gomovo is structured strictly as a **cost-sharing platform**. Fees are framed as contributions toward fuel/toll charges rather than commercial transport fares, and the platform fee is a "service fee" for safety matching and payment operations.

### Safety Blueprint
*   **Helmet Verification**: Riders upload a selfie wearing a helmet during onboarding. Selfies must pass basic verification before active routes can be initialized.
*   **OTP Ride Verification**: Rides start only when the customer shares a 4-digit OTP shown in their app, and the rider inputs it to confirm pickup.
*   **SOS Integration**: Single-tap SOS button to instantly share active route telemetry and location updates with designated emergency contacts.
*   **No Address Exposure**: Pickups and drops occur only at seeded public stops (colleges, tech parks, metro gates) to protect user address privacy.

---

## 🗺️ MVP Roadmap & Scope

```
┌──────────────────────────────────────────────────────────┐
│                      12-WEEK ROADMAP                     │
└──────────────────────────────────────────────────────────┘
  Weeks 1-2:   Project Setup, Schema Design, Firebase Auth.
  Weeks 3-4:   Route CRUD, Spatial Stop Seeding (Bangalore).
  Weeks 5-6:   Booking Engine, Razorpay Integration.
  Weeks 7-8:   Socket.io Live Location Broadcast & Tracking.
  Weeks 9-10:  Push Notifications, Rating System, Driver Payouts.
  Weeks 11-12: Load Testing, Security Audit, Beta Launch.
```

### Included in MVP
- Firebase Phone OTP Onboarding.
- Custom Route creation with multi-stop settings.
- Location search with Auto-suggested stops.
- Single-ride booking and Razorpay checkouts.
- Live tracking of rider status/location on a map.
- Rating and review system.

### Planned for V1.1+
- **Buddy System**: Automated daily carpooling matching for recurring routes.
- **Commuter Passes**: Discounted weekly and monthly subscription bookings.
- **Automated ML Helmet Check**: Automated image detection verification for rider helmets.
