# RouteIQ — Smart Multi-Modal Transit Comparison

Compare Bus, Auto/Cab, and Metro routes side by side with real-time fare, time, crowd level, and safety info. Built for Bengaluru.

---

## Features

 Side-by-side comparison of Bus, Auto/Cab, and Metro
 Real BMTC bus routes and stops (official GTFS data, June 2026)
 Real Namma Metro station data with availability detection
 Fare estimation using official BMTC and BMRCL slabs
 Crowd level simulation based on time of day
 Safety indicator (Safe / Moderate / Avoid) by mode and hour
  Interchange detection when no direct bus exists
  Live Bus Tracker with simulated BMTC positions
  JWT-based authentication
  "I'm in a hurry" mode — sorts by fastest option
  Fully responsive dark UI

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Tailwind CSS + Vite |
| Backend | Node.js + Express |
| Auth | JWT (stored in localStorage) |
| Maps | Leaflet.js + CartoDB Dark tiles |
| Routing | OpenRouteService API (road-following paths) |
| Geocoding | Nominatim (OpenStreetMap, free) |
| Bus Data | Official BMTC GTFS Feed (June 2026) |
| Metro Data | Namma Metro station coordinates |
| Distance | Haversine formula |

---

## Quick Start

### 1. Clone the repo
```bash
git clone https://github.com/Ankitha-03/RouteIQ.git
cd RouteIQ
```

### 2. Install dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Set up environment variables

Create `server/.env`:
```
JWT_SECRET=your_jwt_secret_here
ORS_API_KEY=your_openrouteservice_key_here
PORT=5000
```

Create `client/.env`:
```
VITE_ORS_API_KEY=your_openrouteservice_key_here
VITE_API_URL=http://localhost:5000
```

Get a free ORS key at: https://openrouteservice.org/dev/#/signup

### 4. Start the backend
```bash
cd server
npm start
```
Runs at http://localhost:5000

### 5. Start the frontend
```bash
cd client
npm run dev
```
Runs at http://localhost:5173

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, returns JWT |
| POST | `/api/transit/compare` | JWT | Compare transit options |
| GET | `/api/health` | No | Health check |

### POST /api/transit/compare — Request body:
```json
{
  "fromLat": 12.9716,
  "fromLng": 77.5946,
  "toLat": 12.9352,
  "toLng": 77.6245,
  "time": "2024-01-15T09:00:00.000Z"
}
```

---

## How It Works

### Distance
Haversine formula gives straight-line distance, then multiplied by route factor:
- Bus: ×1.4 (indirect roads)
- Auto: ×1.2 (slightly indirect)
- Metro: ×1.1 (mostly direct)

### Speed
- Bus: 18 km/h average
- Auto: 25 km/h average
- Metro: 35 km/h fixed
- Peak hours (8–10am, 5–8pm): Bus and Auto speed reduced by 30%

### Fare
- **Bus**: ₹10 (0–3km) · ₹15 (3–7km) · ₹20 (7–12km) · ₹30 (12–20km) · ₹40 (20km+)
- **Auto**: ₹25 base + ₹12/km
- **Metro**: ₹10–₹70 based on BMRCL distance slabs

### Safety
- Metro: Always **Safe**
- Bus/Auto daytime (6am–8pm): **Safe**
- Bus/Auto evening (8pm–10pm): **Moderate**
- Bus/Auto night (10pm–6am): **Avoid**

### Bus Route Matching
Uses real BMTC GTFS stop sequences. Finds routes where both source and destination stops exist in the correct order. If no direct route exists, detects interchange point automatically.

---

## Folder Structure

```
routeiq/
├── client/                   # React + Vite frontend
│   └── src/
│       ├── pages/            # Login, Register, Home, Results, BusTracker
│       ├── components/       # TransportCard, SafetyBadge, CrowdLevel, MapView
│       ├── context/          # AuthContext (JWT state)
│       ├── data/             # bmtcRoutes.js (real GTFS data)
│       └── utils/            # axios instance
└── server/                   # Express backend
    ├── data/                 # busStops.json, metroStations.json, bmtcRoutes.js
    ├── routes/               # auth.js, transit.js
    ├── middleware/           # auth.js (JWT verify)
    └── utils/                # routeFinder.js (route matching logic)
```
