# RouteIQ — Smart Multi-Modal Transit Comparison

Compare Bus, Auto/Cab, and Metro routes side by side with real-time fare, time, crowd level, and safety info. Built for Bengaluru.

## Tech Stack

- **Frontend**: React 18 + Tailwind CSS + Vite
- **Backend**: Node.js + Express
- **Auth**: JWT (stored in localStorage)
- **Maps**: Leaflet.js (OpenStreetMap dark tiles via CartoDB)
- **Geocoding**: Nominatim (OpenStreetMap, free, no API key)
- **Distance**: Haversine formula + mode multipliers

## Quick Start

### 1. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Start the server

```bash
cd server
npm run dev        # with nodemon
# OR
npm start          # production
```

Server runs at http://localhost:5000

### 3. Start the client

```bash
cd client
npm run dev
```

Client runs at http://localhost:5173

### 4. Open in browser

Visit http://localhost:5173, register an account, and start comparing routes.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, get JWT |
| POST | `/api/transit/compare` | JWT | Compare transit options |
| GET  | `/api/health` | No | Health check |

### POST /api/transit/compare

**Request body:**
```json
{
  "fromLat": 12.9716,
  "fromLng": 77.5946,
  "toLat": 12.9352,
  "toLng": 77.6245,
  "time": "2024-01-15T09:00:00.000Z"
}
```

## Calculation Logic

### Distance
- Haversine straight-line distance between coordinates
- Bus route: ×1.4, Auto route: ×1.2, Metro route: ×1.1

### Speed
- Bus: 18 km/h avg (×0.7 during peak hours)
- Auto: 25 km/h avg (×0.7 during peak hours)
- Metro: 35 km/h fixed

### Peak Hours
- Morning: 08:00 – 10:00
- Evening: 17:00 – 20:00

### Fare
- **Bus**: Slabs — ₹10 (0-3km), ₹15 (3-7km), ₹20 (7-12km), ₹30 (12-20km), ₹40 (20km+)
- **Auto**: ₹25 base + ₹12/km
- **Metro**: Slabs matching Bengaluru BMRCL fares (₹10–₹70)

### Safety Score
- Metro: Always **Safe**
- Bus/Auto: **Safe** (6am–8pm), **Moderate** (8pm–10pm), **Avoid** (10pm–6am)

## Folder Structure

```
routeiq/
├── client/                  # React + Vite frontend
│   └── src/
│       ├── pages/           # Login, Register, Home, Results
│       ├── components/      # TransportCard, SafetyBadge, CrowdLevel, etc.
│       ├── context/         # AuthContext (JWT state)
│       └── utils/           # axios instance
└── server/                  # Express backend
    ├── data/                # busStops.json, metroStations.json
    ├── routes/              # auth.js, transit.js
    └── middleware/          # auth.js (JWT verify)
```

## Deployment

- **Frontend**: Deploy `client/` to Vercel — set `VITE_API_URL` if backend URL differs
- **Backend**: Deploy `server/` to Railway or Render — set `JWT_SECRET` env var
- Update CORS origin in `server.js` to match your frontend URL
