# BreatheWise AI — Breathe Better. Live Smarter.

An urban air quality assistant built for **PromptWars 2026 – Challenge 6: Urban Air Quality Assistant**. BreatheWise AI helps families navigate winter smog and urban air pollution using live **Open-Meteo Air Quality & Weather** telemetry, personalized **Google Gemini** recommendations, indoor protection checklists, smog-safe sustainable mobility trade-offs, and transparent carbon impact accounting.

## Key Capabilities

1. **Live Hyperlocal Dashboard**: Real-time US AQI, European AQI, PM2.5, PM10, NO₂, O₃, SO₂, CO, wind speed, humidity, pressure, and 36-hour observed/forecast charts via Open-Meteo (`Recharts`). Clearly labels units, timestamps, data sources, and any unavailable fields.
2. **Location & Household Setup**: Search any city globally via Open-Meteo Geocoding, use browser geolocation, or pick quick city presets. Household setup collects non-medical preferences (household size, age groups, commute habits, indoor appliances) stored in `localStorage`.
3. **AI Daily Planner**: Generates morning-to-night personalized routines grounded in your city's hourly AQI/weather curve and household profile via Gemini (`gemini-4-hydrogen`), with action completion tracking.
4. **Indoor Air Assistant**: Room-specific guidance for Bedrooms, Kitchens, Living Rooms, and Study/Nursery spaces—covering ventilation timing, damp dusting, filtration, and low-cost improvements. Explicitly notes that indoor air quality is not measured unless a user provides a real indoor monitor reading.
5. **Family Protection Center**: General age-aware guidance for infants/children, working adults, and older adults (65+) calibrated to live AQI levels without making medical diagnoses.
6. **Sustainable Alternatives**: Evaluates walking, cycling, public transit, and private driving for a given trip distance. Automatically blocks unsafe outdoor cycling/walking suggestions during high/severe pollution (`US AQI > 150` or `PM2.5 > 55 µg/m³`).
7. **AI Impact Calculator**: Transparent calculator estimating weekly and annual avoided `kg CO₂e` from transport and household shifts using documented DEFRA/EPA factors—never inventing reductions in city-wide AQI.
8. **AI Chat Assistant & Alerts/Reports**: Conversational Gemini assistant grounded in live telemetry, configurable AQI threshold alerts, saved action logs, before/after habit tracking, and AI weekly reflections.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Recharts
- **Backend**: Node.js, Express (`server.ts`), `@google/genai` (`gemini-4-hydrogen`)
- **APIs**: Open-Meteo Air Quality API, Open-Meteo Weather Forecast API, Open-Meteo Geocoding API, OpenStreetMap Nominatim (reverse geocoding fallback)
- **Persistence**: Browser `localStorage`

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   Required server variable:
   - `GEMINI_API_KEY`: Your Google Gemini API key (accessed strictly on the server in `server.ts`, never exposed to the browser).

3. **Run in development**:
   ```bash
   npm run dev
   ```
   Opens on `http://localhost:3000`.

4. **Type-check & build for production**:
   ```bash
   npm run lint
   npm run build
   npm start
   ```

## Scientific & AI Guardrails

- **No Fabricated Live Data**: Every Gemini prompt injects the exact Open-Meteo metrics and timestamps; missing values are explicitly marked `Unavailable`.
- **No Unmeasured Indoor Claims**: Unless the user toggles and enters a real indoor PM2.5 monitor reading, the app states clearly that indoor air is unmeasured.
- **No Medical Claims**: Guidance is informational exposure-reduction advice, not medical diagnosis or treatment.
- **Transparent Carbon Math**: Impact estimates use explicit per-unit emission factors (`0.192 kg CO₂e/km` passenger car, `0.089 kg CO₂e/km` bus, `0.041 kg CO₂e/km` rail/metro) and report avoided household `kg CO₂e`, not invented city AQI drops.
