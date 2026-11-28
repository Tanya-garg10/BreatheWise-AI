# BreatheWise AI — Breathe Better. Live Smarter.

An AI-powered urban air quality assistant built for **PromptWars 2026 – Challenge 6: Urban Air Quality Assistant**. BreatheWise AI helps families navigate winter smog and urban air pollution using live **Open-Meteo Air Quality & Weather** telemetry, personalized **Google Gemini** recommendations, indoor protection checklists, smog-safe sustainable mobility trade-offs, and transparent carbon impact accounting.

---

## Key Features

1. **Live Hyperlocal Dashboard**
   - Displays real-time **US AQI**, **European AQI**, **PM2.5**, **PM10**, **NO₂**, **O₃**, **SO₂**, **CO**, wind speed, humidity, and surface pressure.
   - Interactive 36-hour observed and forecast charts powered by **Recharts** and **Open-Meteo**.
   - Clearly labels units, measurement timestamps, data sources, and any unavailable fields.

2. **Location & Household Setup**
   - Search any city globally via Open-Meteo Geocoding, detect location via browser geolocation, or pick quick city presets.
   - Collects non-medical household preferences (household size, age groups, commute habits, indoor equipment, and precaution level) persisted in `localStorage`.

3. **AI Daily Planner**
   - Generates morning-to-night personalized routines grounded in your city's hourly AQI/weather curve and household profile via **Google Gemini** (`gemini-4-hydrogen`), with action completion tracking.

4. **Indoor Air Assistant**
   - Room-specific guidance for **Bedrooms**, **Kitchens**, **Living Rooms**, and **Study/Nursery** spaces—covering ventilation timing, damp dusting, filtration, and low-cost improvements.
   - Explicitly notes that indoor air quality is unmeasured unless a user provides a real indoor monitor reading.

5. **Family Protection Center**
   - Age-aware exposure-reduction guidance for infants/toddlers, school-age children, adults, and older adults (65+) calibrated to live AQI levels without making medical diagnoses.

6. **Sustainable Alternatives**
   - Evaluates walking, cycling, public transit, and private driving for a given trip distance.
   - Automatically blocks unsafe outdoor cycling/walking suggestions during high or severe pollution (`US AQI > 150` or `PM2.5 > 55 µg/m³`).

7. **AI Impact Calculator**
   - Estimates weekly and annual avoided `kg CO₂e` from transport and household shifts using documented DEFRA/EPA emission factors—without inventing reductions in city-wide AQI.

8. **AI Chat Assistant & Alerts/Reports**
   - Conversational Gemini assistant grounded in live telemetry, configurable AQI threshold alerts, saved action logs, before/after habit tracking, and AI weekly reflections.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide React, Motion
- **Backend:** Node.js, Express (`server.ts`), `@google/genai` (`gemini-4-hydrogen`)
- **External APIs:**
  - Open-Meteo Air Quality API
  - Open-Meteo Weather Forecast API
  - Open-Meteo Geocoding API
  - OpenStreetMap Nominatim (reverse geocoding fallback)
- **Persistence:** Browser `localStorage`

---

## Project Structure

```text
.
├── server.ts                  # Express server, API routes, & Gemini integration
├── index.html                 # App entry HTML
├── package.json               # Dependencies and npm scripts
├── .env.example               # Environment variable template
└── src/
    ├── App.tsx                # Root application component
    ├── main.tsx               # React DOM entry point
    ├── index.css              # Tailwind CSS v4 styles
    ├── services/
    │   └── api.ts             # Frontend API client for backend endpoints
    ├── types/
    │   └── breathewise.ts     # Shared TypeScript interfaces and types
    ├── utils/
    │   ├── aqi.ts             # AQI classification and helper utilities
    │   └── storage.ts         # localStorage persistence helpers
    └── components/
        ├── LandingPage.tsx
        ├── WorkspaceShell.tsx
        ├── LocationModal.tsx
        ├── FamilyProfileModal.tsx
        └── views/
            ├── DashboardView.tsx
            ├── DailyPlannerView.tsx
            ├── IndoorAssistantView.tsx
            ├── FamilyProtectionView.tsx
            ├── SustainableAlternativesView.tsx
            ├── ImpactCalculatorView.tsx
            ├── ChatAssistantView.tsx
            └── AlertsReportsView.tsx
```

---

## Backend API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server health check |
| `GET` | `/api/geocode` | Search cities via Open-Meteo Geocoding |
| `GET` | `/api/reverse-geocode` | Resolve coordinates to city/region |
| `GET` | `/api/environment` | Fetch live & hourly air quality and weather telemetry |
| `POST` | `/api/ai/daily-planner` | Generate Gemini daily routine from live telemetry & profile |
| `POST` | `/api/ai/indoor-advice` | Generate room-specific indoor air quality guidance |
| `POST` | `/api/ai/chat` | Conversational Gemini Q&A grounded in live telemetry |
| `POST` | `/api/ai/weekly-report` | Generate weekly reflection from logged actions |

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and add your Gemini API key:

```bash
cp .env.example .env
```

Environment variables:
- `GEMINI_API_KEY` *(required)*: Your Google Gemini API key (accessed strictly on the server in `server.ts`, never exposed to the browser).
- `PORT` *(optional)*: Server port (defaults to `3000`).

### 3. Run in development

```bash
npm run dev
```

The app runs on `http://localhost:3000`.

### 4. Type-check & build for production

```bash
npm run lint
npm run build
npm start
```

---

## Scientific & AI Guardrails

- **No Fabricated Live Data:** Every Gemini prompt injects the exact Open-Meteo metrics and timestamps; missing values are explicitly marked `Unavailable`.
- **No Unmeasured Indoor Claims:** Unless the user enables and enters a real indoor PM2.5 monitor reading, the app clearly states that indoor air is unmeasured.
- **No Medical Claims:** Guidance is informational exposure-reduction advice, not medical diagnosis or treatment.
- **Transparent Carbon Math:** Impact estimates use explicit per-unit emission factors (`0.192 kg CO₂e/km` passenger car, `0.089 kg CO₂e/km` bus, `0.041 kg CO₂e/km` rail/metro) and report avoided household `kg CO₂e`, not invented city AQI drops.
