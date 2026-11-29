import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import type {
  CityLocation,
  EnvironmentSnapshot,
  FamilyProfile,
  HourlyAirPoint,
  IndoorRoom,
} from './src/types/breathewise.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const FALLBACK_GEMINI_MODEL = 'gemini-2.5-flash';

async function generateWithFallback(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  try {
    return await ai.models.generateContent(params);
  } catch (err: unknown) {
    const errorStr = String(err);
    // If rate-limited, overloaded, or experimental model unavailable (503 / 429 / UNAVAILABLE), retry with fallback
    if (
      (errorStr.includes('503') ||
        errorStr.includes('429') ||
        errorStr.includes('UNAVAILABLE') ||
        errorStr.includes('high demand') ||
        errorStr.includes('ResourceExhausted')) &&
      params.model !== FALLBACK_GEMINI_MODEL
    ) {
      console.warn(`Primary model ${params.model} overloaded, falling back to ${FALLBACK_GEMINI_MODEL}`);
      return await ai.models.generateContent({
        ...params,
        model: FALLBACK_GEMINI_MODEL,
      });
    }
    throw err;
  }
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function asNullableNumber(val: unknown): number | null {
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

function formatHourLabel(isoTime: string): string {
  const parts = isoTime.split('T');
  if (parts.length < 2) return isoTime;
  return parts[1].slice(0, 5);
}

function sanitizeText(input: unknown, maxLen = 600): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

function formatContextPrompt(
  snapshot: EnvironmentSnapshot | null | undefined,
  profile: FamilyProfile | null | undefined
): string {
  if (!snapshot) {
    return 'LIVE TELEMETRY STATUS: Unavailable (no location telemetry loaded yet). You must explicitly state that live AQI and weather values are unavailable.';
  }

  const aq = snapshot.airQuality;
  const w = snapshot.weather;
  const metricLine = (name: string, value: number | null, unit: string) =>
    value === null ? `${name}: Unavailable` : `${name}: ${value} ${unit}`;

  const ageMap: Record<string, string> = {
    infants_toddlers: 'Infants & toddlers (0-4)',
    children: 'School-age children (5-17)',
    adults: 'Adults (18-64)',
    older_adults: 'Older adults (65+)',
  };

  const ageSummary =
    profile?.ageGroups && profile.ageGroups.length > 0
      ? profile.ageGroups.map((g) => ageMap[g] || g).join(', ')
      : 'Not specified';

  const lifestyleSummary =
    profile?.lifestylePreferences && profile.lifestylePreferences.length > 0
      ? profile.lifestylePreferences.join(', ')
      : 'Not specified';

  const indoorSummary =
    profile?.indoorFeatures && profile.indoorFeatures.length > 0
      ? profile.indoorFeatures.join(', ')
      : 'No indoor equipment specified';

  return `
CITY & TELEMETRY TIMESTAMP:
- Location: ${snapshot.location.name}${snapshot.location.admin1 ? `, ${snapshot.location.admin1}` : ''}, ${snapshot.location.country} (${snapshot.location.latitude.toFixed(3)}, ${snapshot.location.longitude.toFixed(3)})
- Measurement Timestamp: ${aq.timestamp ?? 'Unavailable'}
- Data Sources: ${snapshot.sources.airQuality} & ${snapshot.sources.weather}

LIVE AIR QUALITY METRICS:
- ${metricLine('US AQI', aq.usAqi, 'index')}
- ${metricLine('European AQI', aq.europeanAqi, 'index')}
- ${metricLine('PM2.5', aq.pm25, 'µg/m³')}
- ${metricLine('PM10', aq.pm10, 'µg/m³')}
- ${metricLine('NO2', aq.no2, 'µg/m³')}
- ${metricLine('Ozone (O3)', aq.ozone, 'µg/m³')}
- ${metricLine('SO2', aq.so2, 'µg/m³')}
- ${metricLine('CO', aq.co, 'µg/m³')}

LIVE WEATHER METRICS:
- ${metricLine('Temperature', w.temperatureC, '°C')}
- ${metricLine('Feels Like', w.apparentTemperatureC, '°C')}
- ${metricLine('Relative Humidity', w.humidityPercent, '%')}
- ${metricLine('Wind Speed', w.windSpeedKmh, 'km/h')}
- ${metricLine('Surface Pressure', w.pressureHpa, 'hPa')}

HOUSEHOLD PROFILE (NON-MEDICAL):
- Household Size: ${profile?.householdSize ?? 'Not specified'}
- Age Groups: ${ageSummary}
- Lifestyle Preferences: ${lifestyleSummary}
- Indoor Setup: ${indoorSummary}
- Precaution Level: ${profile?.cautionPreference === 'extra_precaution' ? 'Prefers extra precaution for dust/smog' : 'Standard'}
`.trim();
}

const STRICT_GROUNDING_RULES = `
CRITICAL TRUTHFULNESS & SAFETY RULES:
1. NEVER invent, estimate, or fabricate live AQI, PM2.5, PM10, or weather numbers. Only reference numbers explicitly provided in the LIVE TELEMETRY block above. If a value says "Unavailable", state clearly that it is unavailable.
2. NEVER claim indoor air quality is measured unless the user explicitly provides a real indoor sensor reading. Outdoor AQI does not measure indoor air.
3. NEVER provide medical diagnoses, prescriptions, or guaranteed clinical outcomes. Offer practical, general environmental health and exposure-reduction guidance; advise consulting a qualified healthcare professional for symptoms or medical conditions.
4. During high or severe pollution (US AQI > 150 or PM2.5 > 55 µg/m³), NEVER recommend vigorous outdoor exercise, jogging, or prolonged outdoor cycling as a "green" alternative.
5. Keep language concise, calm, practical, and empathetic for everyday families.
`.trim();

async function fetchJsonWithTimeout(url: string, headers: Record<string, string> = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, { signal: controller.signal, headers });
    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const app = express();
app.use(express.json({ limit: '1mb' }));


app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Geocode city search via Open-Meteo Geocoding API
app.get('/api/geocode', async (req, res) => {
  const query = sanitizeText(req.query.q, 100);
  if (query.length < 2) {
    res.status(400).json({ error: 'Please enter at least 2 characters to search for a city.' });
    return;
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=en&format=json`;
    const data = await fetchJsonWithTimeout(url);
    const results: CityLocation[] = Array.isArray(data.results)
      ? data.results.map((item: Record<string, unknown>) => ({
          id: `${item.id ?? `${item.latitude}_${item.longitude}`}`,
          name: String(item.name ?? 'Unknown City'),
          admin1: item.admin1 ? String(item.admin1) : undefined,
          country: String(item.country ?? item.country_code ?? ''),
          latitude: Number(item.latitude),
          longitude: Number(item.longitude),
          timezone: item.timezone ? String(item.timezone) : 'auto',
        }))
      : [];
    res.json({ results });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Geocoding failed';
    res.status(502).json({ error: `Unable to search cities right now (${message}).` });
  }
});

// Reverse geocode coordinates from browser geolocation
app.get('/api/reverse-geocode', async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    res.status(400).json({ error: 'Invalid latitude or longitude.' });
    return;
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&format=json&zoom=10`;
    const data = await fetchJsonWithTimeout(url, {
      'User-Agent': 'BreatheWiseAI/1.0 (urban-air-assistant)',
      'Accept-Language': 'en',
    });
    const addr = (data?.address ?? {}) as Record<string, string | undefined>;
    const cityName =
      addr.city || addr.town || addr.village || addr.municipality || addr.county || 'Current Location';
    const location: CityLocation = {
      id: `geo_${lat.toFixed(3)}_${lon.toFixed(3)}`,
      name: cityName,
      admin1: addr.state || addr.region,
      country: addr.country || '',
      latitude: lat,
      longitude: lon,
      timezone: 'auto',
    };
    res.json({ location });
  } catch {
    res.json({
      location: {
        id: `geo_${lat.toFixed(3)}_${lon.toFixed(3)}`,
        name: `Coordinates (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
        country: 'Detected Location',
        latitude: lat,
        longitude: lon,
        timezone: 'auto',
      } satisfies CityLocation,
    });
  }
});

// Combined live Open-Meteo Air Quality + Weather telemetry
app.get('/api/environment', async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const name = sanitizeText(req.query.name, 100) || 'Selected City';
  const admin1 = sanitizeText(req.query.admin1, 100) || undefined;
  const country = sanitizeText(req.query.country, 100) || '';

  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    res.status(400).json({ error: 'Valid latitude and longitude coordinates are required.' });
    return;
  }

  const aqUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
    `&current=us_aqi,european_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone` +
    `&hourly=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&timezone=auto&past_days=1&forecast_days=2`;

  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure` +
    `&hourly=temperature_2m,wind_speed_10m&timezone=auto&past_days=1&forecast_days=2`;

  try {
    const [aqData, weatherData] = await Promise.all([
      fetchJsonWithTimeout(aqUrl),
      fetchJsonWithTimeout(weatherUrl),
    ]);

    const currentAq = (aqData?.current ?? {}) as Record<string, unknown>;
    const currentWeather = (weatherData?.current ?? {}) as Record<string, unknown>;

    const airQuality = {
      usAqi: asNullableNumber(currentAq.us_aqi),
      europeanAqi: asNullableNumber(currentAq.european_aqi),
      pm25: asNullableNumber(currentAq.pm2_5),
      pm10: asNullableNumber(currentAq.pm10),
      no2: asNullableNumber(currentAq.nitrogen_dioxide),
      ozone: asNullableNumber(currentAq.ozone),
      so2: asNullableNumber(currentAq.sulphur_dioxide),
      co: asNullableNumber(currentAq.carbon_monoxide),
      timestamp: typeof currentAq.time === 'string' ? currentAq.time : null,
    };

    const weather = {
      temperatureC: asNullableNumber(currentWeather.temperature_2m),
      apparentTemperatureC: asNullableNumber(currentWeather.apparent_temperature),
      humidityPercent: asNullableNumber(currentWeather.relative_humidity_2m),
      windSpeedKmh: asNullableNumber(currentWeather.wind_speed_10m),
      pressureHpa: asNullableNumber(currentWeather.surface_pressure),
      weatherCode: asNullableNumber(currentWeather.weather_code),
      timestamp: typeof currentWeather.time === 'string' ? currentWeather.time : null,
    };

    const unavailableFields: string[] = [];
    if (airQuality.usAqi === null) unavailableFields.push('US AQI');
    if (airQuality.pm25 === null) unavailableFields.push('PM2.5');
    if (airQuality.pm10 === null) unavailableFields.push('PM10');
    if (airQuality.no2 === null) unavailableFields.push('NO2');
    if (airQuality.ozone === null) unavailableFields.push('Ozone');
    if (weather.temperatureC === null) unavailableFields.push('Temperature');
    if (weather.windSpeedKmh === null) unavailableFields.push('Wind Speed');

    const hourlyTimes: string[] = Array.isArray(aqData?.hourly?.time) ? aqData.hourly.time : [];
    const wHourlyTimes: string[] = Array.isArray(weatherData?.hourly?.time) ? weatherData.hourly.time : [];
    const wTempByTime = new Map<string, number | null>();
    const wWindByTime = new Map<string, number | null>();
    wHourlyTimes.forEach((t, idx) => {
      wTempByTime.set(t, asNullableNumber(weatherData?.hourly?.temperature_2m?.[idx]));
      wWindByTime.set(t, asNullableNumber(weatherData?.hourly?.wind_speed_10m?.[idx]));
    });

    const currentRefTime = airQuality.timestamp || weather.timestamp || '';
    const currentIdx = currentRefTime ? hourlyTimes.indexOf(currentRefTime) : -1;
    const anchorIdx = currentIdx >= 0 ? currentIdx : Math.min(24, Math.max(0, Math.floor(hourlyTimes.length / 2)));
    const startIdx = Math.max(0, anchorIdx - 12);
    const endIdx = Math.min(hourlyTimes.length, anchorIdx + 24);

    const hourly: HourlyAirPoint[] = [];
    for (let i = startIdx; i < endIdx; i++) {
      const t = hourlyTimes[i];
      hourly.push({
        time: t,
        label: formatHourLabel(t),
        usAqi: asNullableNumber(aqData?.hourly?.us_aqi?.[i]),
        pm25: asNullableNumber(aqData?.hourly?.pm2_5?.[i]),
        pm10: asNullableNumber(aqData?.hourly?.pm10?.[i]),
        no2: asNullableNumber(aqData?.hourly?.nitrogen_dioxide?.[i]),
        ozone: asNullableNumber(aqData?.hourly?.ozone?.[i]),
        temperatureC: wTempByTime.get(t) ?? null,
        windSpeedKmh: wWindByTime.get(t) ?? null,
        isForecast: i > anchorIdx,
      });
    }

    const snapshot: EnvironmentSnapshot = {
      location: {
        id: `${lat.toFixed(3)}_${lon.toFixed(3)}`,
        name,
        admin1,
        country,
        latitude: lat,
        longitude: lon,
        timezone: typeof aqData?.timezone === 'string' ? aqData.timezone : 'auto',
      },
      airQuality,
      weather,
      hourly,
      fetchedAt: new Date().toISOString(),
      sources: {
        airQuality: 'Open-Meteo Air Quality API (CAMS)',
        weather: 'Open-Meteo Weather Forecast API',
      },
      unavailableFields,
    };

    res.json(snapshot);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Telemetry fetch error';
    res.status(502).json({
      error: `Unable to fetch live air quality and weather data from Open-Meteo (${message}).`,
    });
  }
});

// Gemini AI Daily Planner
app.post('/api/ai/daily-planner', async (req, res) => {
  const { snapshot, profile, focusMode } = req.body as {
    snapshot?: EnvironmentSnapshot;
    profile?: FamilyProfile;
    focusMode?: string;
  };

  if (!snapshot) {
    res.status(400).json({ error: 'Live location telemetry is required before generating a daily plan.' });
    return;
  }

  const safeFocus = sanitizeText(focusMode, 80) || 'Standard Family Routine';

  try {
    const ai = getGeminiClient();
    const contextText = formatContextPrompt(snapshot, profile);

    const prompt = `
Create a personalized Morning-to-Night daily air quality plan for this household in "${safeFocus}" mode.
Analyze hourly trends if helpful:
${snapshot.hourly
.slice(0, 18)
.map((h) => `${h.label} (${h.isForecast ? 'forecast' : 'recent'}): US AQI=${h.usAqi ?? 'N/A'}, PM2.5=${h.pm25 ?? 'N/A'}, Wind=${h.windSpeedKmh ?? 'N/A'}km/h`)
.join('\n')}

Provide exactly 5 chronological blocks: Morning, Midday, Afternoon, Evening, and Night.
Each block should give practical outdoor timing or safer indoor alternatives, ventilation advice, and exposure precautions tailored to the household's age groups and preferences.
`;

    const response = await generateWithFallback(ai, {
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: `You are BreatheWise AI, a calm, evidence-grounded urban air quality planning assistant.\n\n${STRICT_GROUNDING_RULES}\n\nCONTEXT:\n${contextText}`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            dailySummary: { type: Type.STRING },
            blocks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  period: { type: Type.STRING },
                  timeWindow: { type: Type.STRING },
                  title: { type: Type.STRING },
                  recommendedActivity: { type: Type.STRING },
                  saferAlternative: { type: Type.STRING },
                  exposureGuidance: { type: Type.STRING },
                  ventilationTip: { type: Type.STRING },
                },
                required: [
                  'period',
                  'timeWindow',
                  'title',
                  'recommendedActivity',
                  'saferAlternative',
                  'exposureGuidance',
                  'ventilationTip',
                ],
              },
            },
            dataCaveats: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['headline', 'dailySummary', 'blocks', 'dataCaveats'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      generatedAt: new Date().toISOString(),
      focusMode: safeFocus,
      headline: parsed.headline || 'Daily Air-Smart Routine',
      dailySummary: parsed.dailySummary || '',
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
      dataCaveats: Array.isArray(parsed.dataCaveats) ? parsed.dataCaveats : [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate daily plan';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 502;
    res.status(status).json({ error: message });
  }
});

// Gemini AI Indoor Air Assistant
app.post('/api/ai/indoor-advice', async (req, res) => {
  const {
    snapshot,
    profile,
    room,
    hasIndoorSensor,
    indoorPm25Reading,
  } = req.body as {
    snapshot?: EnvironmentSnapshot;
    profile?: FamilyProfile;
    room?: IndoorRoom;
    hasIndoorSensor?: boolean;
    indoorPm25Reading?: number | null;
  };

  const allowedRooms: IndoorRoom[] = ['Bedroom', 'Kitchen', 'Living Room', 'Study / Nursery'];
  const selectedRoom: IndoorRoom = room && allowedRooms.includes(room) ? room : 'Living Room';

  try {
    const ai = getGeminiClient();
    const contextText = formatContextPrompt(snapshot, profile);
    const sensorContext =
      hasIndoorSensor && typeof indoorPm25Reading === 'number' && Number.isFinite(indoorPm25Reading)
        ? `USER-PROVIDED INDOOR SENSOR READING: Indoor PM2.5 = ${indoorPm25Reading} µg/m³.`
        : 'INDOOR SENSOR STATUS: No indoor air quality sensor is connected. Indoor air quality is NOT measured. You MUST explicitly state that indoor levels are unmeasured.';

    const prompt = `
Provide room-specific indoor air protection guidance for the "${selectedRoom}".
${sensorContext}
Include:
- Best window ventilation timing strategy relative to outdoor AQI/wind/temperature
- Damp dusting & surface hygiene practices (avoiding re-aerosolizing settled PM)
- Filtration & airflow practices matching the household's indoor setup
- Practical low-cost improvements (e.g., door draft stoppers, wet mopping, cooking lid/exhaust habits)
- An explicit sensor honesty note stating whether indoor air is measured or unmeasured.
`;

    const response = await generateWithFallback(ai, {
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: `You are BreatheWise AI's Indoor Air Assistant.\n\n${STRICT_GROUNDING_RULES}\n\nCONTEXT:\n${contextText}`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            ventilationWindow: { type: Type.STRING },
            dampDustingTips: { type: Type.ARRAY, items: { type: Type.STRING } },
            filtrationPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
            lowCostImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
            sensorHonestyNote: { type: Type.STRING },
          },
          required: [
            'summary',
            'ventilationWindow',
            'dampDustingTips',
            'filtrationPlan',
            'lowCostImprovements',
            'sensorHonestyNote',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      generatedAt: new Date().toISOString(),
      room: selectedRoom,
      summary: parsed.summary || '',
      ventilationWindow: parsed.ventilationWindow || '',
      dampDustingTips: Array.isArray(parsed.dampDustingTips) ? parsed.dampDustingTips : [],
      filtrationPlan: Array.isArray(parsed.filtrationPlan) ? parsed.filtrationPlan : [],
      lowCostImprovements: Array.isArray(parsed.lowCostImprovements) ? parsed.lowCostImprovements : [],
      sensorHonestyNote:
        parsed.sensorHonestyNote ||
        (hasIndoorSensor
          ? 'Guidance incorporates your manually entered indoor sensor reading.'
          : 'No indoor air monitor is connected; indoor pollutant levels are not measured.'),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate indoor guidance';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 502;
    res.status(status).json({ error: message });
  }
});

// Gemini AI Chat Assistant
app.post('/api/ai/chat', async (req, res) => {
  const { message, history, snapshot, profile } = req.body as {
    message?: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
    snapshot?: EnvironmentSnapshot;
    profile?: FamilyProfile;
  };

  const userMsg = sanitizeText(message, 1500);
  if (!userMsg) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }

  try {
    const ai = getGeminiClient();
    const contextText = formatContextPrompt(snapshot, profile);
    const recentHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .map((h) => `${h.role === 'user' ? 'User' : 'BreatheWise AI'}: ${sanitizeText(h.content, 1000)}`)
          .join('\n')
      : '';

    const prompt = recentHistory
      ? `CONVERSATION HISTORY:\n${recentHistory}\n\nUSER QUESTION:\n${userMsg}`
      : `USER QUESTION:\n${userMsg}`;

    const response = await generateWithFallback(ai, {
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: `You are BreatheWise AI, a helpful urban air quality assistant for families.\n\n${STRICT_GROUNDING_RULES}\n\nFormat responses cleanly with short paragraphs or concise bullet points. Always ground answers in the exact metrics below:\n${contextText}`,
      },
    });

    res.json({
      reply: response.text || 'I could not formulate a response right now. Please try again.',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Chat request failed';
    const status = msg.includes('GEMINI_API_KEY') ? 503 : 502;
    res.status(status).json({ error: msg });
  }
});

// Gemini AI Weekly Habit & Summary Reflection
app.post('/api/ai/weekly-report', async (req, res) => {
  const { snapshot, profile, completedCount, totalCo2eKg, habitDeltaSummary } = req.body as {
    snapshot?: EnvironmentSnapshot;
    profile?: FamilyProfile;
    completedCount?: number;
    totalCo2eKg?: number;
    habitDeltaSummary?: string;
  };

  try {
    const ai = getGeminiClient();
    const contextText = formatContextPrompt(snapshot, profile);
    const prompt = `
Summarize this household's air-smart progress and suggest one realistic next-week focus.
- Completed protective/planning actions logged: ${Number(completedCount) || 0}
- Estimated avoided transport/home CO2e logged: ${Number(totalCo2eKg || 0).toFixed(1)} kg CO2e (remind user this measures avoided personal emissions, NOT city-wide AQI reduction)
- Before/After Habit Comparison: ${sanitizeText(habitDeltaSummary, 500) || 'No habit check-in logged yet'}
`;

    const response = await generateWithFallback(ai, {
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: `You are BreatheWise AI generating a weekly habit summary.\n\n${STRICT_GROUNDING_RULES}\n\nCONTEXT:\n${contextText}`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
            nextWeekFocus: { type: Type.STRING },
          },
          required: ['summary', 'highlights', 'nextWeekFocus'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      generatedAt: new Date().toISOString(),
      summary: parsed.summary || '',
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
      nextWeekFocus: parsed.nextWeekFocus || '',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Weekly summary generation failed';
    const status = msg.includes('GEMINI_API_KEY') ? 503 : 502;
    res.status(status).json({ error: msg });
  }
});


// Serve static files in non-Vercel production
if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

export { app };

// Local dev only: Vite HMR middleware + listen
async function startServer() {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BreatheWise AI server listening on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') {
  startServer().catch((err) => {
    console.error('Failed to start BreatheWise AI server:', err);
    process.exit(1);
  });
}
