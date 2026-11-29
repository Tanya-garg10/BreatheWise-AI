import type {
  CityLocation,
  DailyPlanResponse,
  EnvironmentSnapshot,
  FamilyProfile,
  IndoorAdviceResponse,
  IndoorRoom,
  WeeklyReportResponse,
} from '../types/breathewise';

/**
 * Standard HTTP headers used for JSON API communication.
 */
const JSON_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
} as const;

/**
 * Parses response JSON safely or extracts human-readable server error details.
 */
async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : typeof data?.message === 'string'
          ? data.message
          : `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

/**
 * Searches global cities by name using Open-Meteo geocoding via server API.
 * @param query City or locality name to search (minimum 2 characters).
 */
export async function searchCities(query: string): Promise<CityLocation[]> {
  const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`, {
    headers: { Accept: 'application/json' },
  });
  const data = await parseJsonOrThrow<{ results: CityLocation[] }>(res);
  return data.results ?? [];
}

/**
 * Resolves geographic coordinates into a human-readable city location.
 * @param lat Latitude coordinate.
 * @param lon Longitude coordinate.
 */
export async function reverseGeocode(lat: number, lon: number): Promise<CityLocation> {
  const res = await fetch(
    `/api/reverse-geocode?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,
    { headers: { Accept: 'application/json' } }
  );
  const data = await parseJsonOrThrow<{ location: CityLocation }>(res);
  return data.location;
}

/**
 * Fetches real-time air quality, current weather, and hourly trends for a city location.
 * @param location Target city location with coordinates.
 */
export async function fetchEnvironmentSnapshot(location: CityLocation): Promise<EnvironmentSnapshot> {
  const params = new URLSearchParams({
    lat: String(location.latitude),
    lon: String(location.longitude),
    name: location.name,
    country: location.country,
  });
  if (location.admin1) params.set('admin1', location.admin1);

  const res = await fetch(`/api/environment?${params.toString()}`, {
    headers: { Accept: 'application/json' },
  });
  return parseJsonOrThrow<EnvironmentSnapshot>(res);
}

/**
 * Generates a personalized daily routine schedule using Gemini AI.
 * @param snapshot Live environment telemetry snapshot.
 * @param profile Non-medical household composition profile.
 * @param focusMode The selected planning routine mode.
 */
export async function generateDailyPlan(
  snapshot: EnvironmentSnapshot,
  profile: FamilyProfile,
  focusMode: string
): Promise<DailyPlanResponse> {
  const res = await fetch('/api/ai/daily-planner', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ snapshot, profile, focusMode }),
  });
  return parseJsonOrThrow<DailyPlanResponse>(res);
}

/**
 * Generates room-specific indoor ventilation and filtration advice using Gemini AI.
 */
export async function generateIndoorAdvice(params: {
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
  room: IndoorRoom;
  hasIndoorSensor: boolean;
  indoorPm25Reading: number | null;
}): Promise<IndoorAdviceResponse> {
  const res = await fetch('/api/ai/indoor-advice', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow<IndoorAdviceResponse>(res);
}

/**
 * Sends a conversational query to the grounded Gemini AI assistant.
 */
export async function sendAiChat(params: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
}): Promise<{ reply: string; timestamp: string }> {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow<{ reply: string; timestamp: string }>(res);
}

/**
 * Generates a weekly habit and reflection report using Gemini AI.
 */
export async function generateWeeklyReport(params: {
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
  completedCount: number;
  totalCo2eKg: number;
  habitDeltaSummary: string;
}): Promise<WeeklyReportResponse> {
  const res = await fetch('/api/ai/weekly-report', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow<WeeklyReportResponse>(res);
}
