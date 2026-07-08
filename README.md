# RouteIQ — Smart Multi-Modal Transit Comparison

A real-time transit comparison web app for Bangalore commuters. Enter any two locations and instantly compare **Bus**, **Auto/Cab**, and **Metro** — with fares, travel times, safety ratings, and live crowd levels — powered by real BMTC GTFS route data.

---

## ✨ Features

- ✅ **Multi-modal comparison** — Bus, Auto/Cab, and Metro side-by-side
- ✅ **Real BMTC GTFS routing** — Direction-aware stop matching; interchange detection at common stops
- ✅ **Live Bus Tracker** — Animated buses on a Leaflet map with occupancy and ETA per stop
- ✅ **Smart recommendation** — "I'm in a hurry" mode re-ranks options by speed
- ✅ **Safety ratings** — Time-of-day aware (Safe / Moderate / Avoid) per transport mode
- ✅ **Peak-hour detection** — Surge pricing for autos, crowd level for bus/metro
- ✅ **Interchange routing** — Single-transfer journeys when no direct bus exists (e.g. Mallasandra → Hope Farm → Kadugodi)
- ✅ **Real BMTC fare slabs** — 10-step slab matching 2024 BMTC ordinary bus fares (₹10–₹70+)
- ✅ **Namma Metro** — Operational Purple/Green/Yellow/Pink line stations with walk-distance check
- ✅ **Interactive map** — Route polyline, animated source marker, CartoDB Dark Matter tiles
- ✅ **JWT authentication** — Register / login with bcrypt-hashed passwords

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| Map | Leaflet.js, CartoDB Dark Matter tiles |
| Routing data | BMTC GTFS (June 2026 verified), custom routeFinder engine |
| Backend | Node.js, Express.js |
| Auth | JSON Web Tokens (JWT), bcryptjs |
| Geocoding | OpenRouteService (ORS) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/routeiq.git
cd routeiq
```

### 2. Install dependencies

```bash
# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 3. Configure environment variables

Create `server/.env`:

```env
PORT=5000
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
ORS_API_KEY=your_openrouteservice_api_key
```

Get a free ORS API key at [openrouteservice.org](https://openrouteservice.org/dev/#/signup).

### 4. Run the app

Open two terminals:

```bash
# Terminal 1 — API server (port 5000)
cd server && npm run dev

# Terminal 2 — Vite dev server (port 5173)
cd client && npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📁 Project Structure

```
routeiq/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # TransportCard, MapView, Navbar, SafetyBadge …
│   │   ├── context/            # AuthContext (JWT token management)
│   │   ├── data/
│   │   │   └── bmtcRoutes.js   # BMTC route data + Bus Tracker helpers
│   │   ├── pages/              # Home, Results, BusTracker, Login, Register
│   │   └── utils/
│   │       └── api.js          # Axios instance pointing to Express backend
│   └── vite.config.js
│
├── server/                     # Express.js backend
│   ├── data/
│   │   ├── bmtcRoutes.js       # BMTC GTFS data — single source of truth
│   │   └── metroStations.json  # 52 Namma Metro stations (all 4 lines)
│   ├── middleware/
│   │   └── auth.js             # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js             # POST /api/auth/register, /api/auth/login
│   │   └── transit.js          # POST /api/transit/compare
│   ├── utils/
│   │   └── routeFinder.js      # GTFS direction-aware route matching engine
│   └── server.js
│
└── README.md
```

---

## 🗺 BMTC Routes Covered

| Route | Corridor | Stops |
|-------|----------|-------|
| **305-C** | Bisanahalli ⇔ Tin Factory (via ITPL) | 24 |
| **305-S** | Mallasandra → Kempegowda Bus Station | 26 |
| **KBS-1K** | Kempegowda Bus Station → Kadugodi | 39 |
| **331** | Shivajinagara Bus Station → Kadugodi | 36 |

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, returns JWT |
| POST | `/api/transit/compare` | JWT | Compare transit options |
| GET  | `/api/health` | No | Health check |

**POST `/api/transit/compare` — Request body:**

```json
{
  "fromLat": 13.0081,
  "fromLng": 77.7841,
  "toLat":   12.9956,
  "toLng":   77.7586,
  "time":    "2025-01-15T09:00:00.000Z"
}
```

---

## 🚢 Deployment

- **Frontend**: Deploy `client/` to Vercel — set `VITE_API_URL` env var if the backend URL differs from localhost
- **Backend**: Deploy `server/` to Railway or Render — set `PORT`, `JWT_SECRET`, and `ORS_API_KEY` as env vars
- Update the CORS origin in `server/server.js` to match your frontend URL

---

## 📄 License

MIT
