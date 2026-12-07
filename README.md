# AGRISEASON RWANDA

A web-based agricultural decision-support application for Rwandan farmers.
It provides location-based weather forecasts, agricultural season advice,
crop recommendations, a planting calendar, weather alerts, an agricultural
knowledge centre, and an administrator dashboard — in English and
Kinyarwanda.

## Features

- **Farmer registration & login** — name, phone, province/district/sector/
  village, optional GPS farm location. Session-based auth with hashed
  passwords (Werkzeug).
- **Farming dashboard** — current weather, humidity, wind, 7-day forecast
  (Chart.js), season phase, recommended activities, farm map (Leaflet +
  OpenStreetMap), and admin announcements.
- **Season Advisor** — combines live forecast (Open-Meteo), recent ERA5
  observations, NASA POWER climatology, and Rwanda's bimodal rainfall model
  to estimate season phase, drought risk and planting windows. Every payload
  carries source + timestamp metadata so forecasts are never confused with
  historical data.
- **Crop recommendations** — 9 crops (maize, beans, Irish potato, rice,
  wheat, cassava, sweet potato, tomato, soybean) scored against rainfall,
  temperature and soil for the user's location.
- **Planting calendar** — per-crop land prep / planting / fertilizer /
  weeding / harvest windows.
- **Weather alerts** — heavy rain, dry spells, drought risk, planting
  opportunities.
- **Location support** — all 5 provinces and 30 districts with coordinates;
  sector/village free text; GPS capture on registration.
- **Knowledge centre** — practical guides (soil prep, planting, fertilizer,
  pests/diseases, irrigation, harvesting & storage).
- **Admin dashboard** — manage farmers, publish announcements, view usage
  stats, change admin password.
- **Bilingual UI** — English / Kinyarwanda toggle (localStorage-persisted).

## Tech stack

- **Backend:** Python 3.12 + Flask + Flask-SQLAlchemy
- **Database:** SQLite by default (`instance/agriseason.db`).
  For MySQL/PostgreSQL set `DATABASE_URL`, e.g.
  `mysql+pymysql://user:pass@host/db` (install the matching driver).
- **Frontend:** Bootstrap 5, vanilla JS, Chart.js, Leaflet.
- **Weather:** Open-Meteo (forecast + ERA5 archive, no API key),
  NASA POWER climatology (optional, degrades gracefully).

## Setup

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
python app.py                   # http://localhost:5000
```

Or use `run.bat` (created in project root) which does this automatically.

## Configuration (environment variables)

| Variable | Purpose | Default |
|---|---|---|
| `SECRET_KEY` | Flask session secret | `dev-only-change-me` |
| `ADMIN_PASSWORD` | Seeded admin password | `admin123` |
| `DATABASE_URL` | SQLAlchemy URI | SQLite file |

**Change `SECRET_KEY` and `ADMIN_PASSWORD` before production use.**

## Default accounts

- Admin: phone `admin`, password `admin123` (change immediately).
- Farmers self-register with any unique phone number.

## Important disclaimers

- Weather data comes from Open-Meteo / NASA POWER and is clearly labelled
  with source and fetch time. Historical (ERA5) data is never presented as
  a forecast.
- Seasonal recommendations are *estimates* based on climatology and Rwanda's
  bimodal rainfall pattern — they do not guarantee rainfall or yield.
- Meteo Rwanda does not currently publish a machine-readable seasonal
  forecast API; the app falls back to its documented estimated model and
  says so explicitly in the UI.

## Project structure

```
./
  app.py               # Flask app factory + all routes
  models.py            # User & Announcement models
  weather.py           # Open-Meteo / NASA POWER integration + cache
  advisor.py           # Season & crop recommendation engine
  data/                # provinces_districts.json, district_coords.json,
                       # crops.json, knowledge.json
  templates/           # Jinja2 pages (Bootstrap UI)
  static/css|js/       # Stylesheet, i18n, page logic
  instance/            # SQLite database (gitignored in production)
```

## API endpoints

| Endpoint | Auth | Purpose |
|---|---|---|
| `GET /api/weather` | farmer | Current + 7-day forecast |
| `GET /api/season-advice` | farmer | Season phase, drought risk, alerts, windows |
| `GET /api/crop-advice?crop=&soil=` | farmer | Crop suitability score + calendar |
| `GET /api/crops` `/api/knowledge` `/api/locations` `/api/district-coords` | public | Reference data |
| `GET /api/announcements` | public | Admin announcements |
| `GET /api/me` | farmer | Current user |
| `GET/POST/DELETE /api/admin/*` | admin | Users, announcements, stats, password |

## Install on Android (PWA)

AGRISEASON is a Progressive Web App — it installs on Android like a native
app, with no Play Store and no app-store fees.

1. **Deploy the app to a public HTTPS URL** (required for install).
   Free options: Render, Railway, PythonAnywhere, or a VPS with Nginx +
   Let's Encrypt. Example on Render: build `pip install -r requirements.txt`,
   start `python app.py`, set `HOST=0.0.0.0` and `PORT=$PORT`.
2. On the Android phone, open the URL in **Chrome**.
3. Tap the **⋮ menu → "Add to Home screen" → "Install"**.
4. The app appears on the home screen with the AGRISEASON icon and opens
   full-screen (standalone, no browser bars).

Offline: the service worker caches pages and static assets; weather APIs
require connectivity (cached pages remain viewable offline).

**Local Wi-Fi testing:** run `run-lan.bat`, find your PC's IPv4 address
(`ipconfig`), and open `http://<PC-IP>:5000` on the phone. Note: Chrome only
enables the *Install* prompt on secure (HTTPS) origins, so LAN testing works
for browsing but not installing — deploy with HTTPS for real installs.

## Future work

- SMS/email alerts (e.g. Africa's Talking, SendGrid) — notification hooks are
  isolated in `weather.py`/`advisor.py`.
- PostgreSQL/MySQL migration — already supported via `DATABASE_URL`.
- Sector/cell/village master data as it becomes available.
- Meteo Rwanda seasonal forecast ingestion if/when an API is published.
