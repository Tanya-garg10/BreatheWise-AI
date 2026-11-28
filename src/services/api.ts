import type {
  CityLocation,
  DailyPlanResponse,
  EnvironmentSnapshot,
  FamilyProfile,
  IndoorAdviceResponse,
  IndoorRoom,
  WeeklyReportResponse,
} from '../types/breathewise';

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export async function searchCities(query: string): Promise<CityLocation[]> {
  const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
  const data = await parseJsonOrThrow<{ results: CityLocation[] }>(res);
  return data.results;
}

export async function reverseGeocode(lat: number, lon: number): Promise<CityLocation> {
  const res = await fetch(`/api/reverse-geocode?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`);
  const data = await parseJsonOrThrow<{ location: CityLocation }>(res);
  return data.location;
}

export async function fetchEnvironmentSnapshot(location: CityLocation): Promise<EnvironmentSnapshot> {
  const params = new URLSearchParams({
    lat: String(location.latitude),
    lon: String(location.longitude),
    name: location.name,
    country: location.country,
  });
  if (location.admin1) params.set('admin1', location.admin1);
  const res = await fetch(`/api/environment?${params.toString()}`);
  return parseJsonOrThrow<EnvironmentSnapshot>(res);
}

export async function generateDailyPlan(
  snapshot: EnvironmentSnapshot,
  profile: FamilyProfile,
  focusMode: string
): Promise<DailyPlanResponse> {
  const res = await fetch('/api/ai/daily-planner', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ snapshot, profile, focusMode }),
  });
  return parseJsonOrThrow<DailyPlanResponse>(res);
}

export async function generateIndoorAdvice(params: {
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
  room: IndoorRoom;
  hasIndoorSensor: boolean;
  indoorPm25Reading: number | null;
}): Promise<IndoorAdviceResponse> {
  const res = await fetch('/api/ai/indoor-advice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow<IndoorAdviceResponse>(res);
}

export async function sendAiChat(params: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
}): Promise<{ reply: string; timestamp: string }> {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow<{ reply: string; timestamp: string }>(res);
}

export async function generateWeeklyReport(params: {
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
  completedCount: number;
  totalCo2eKg: number;
  habitDeltaSummary: string;
}): Promise<WeeklyReportResponse> {
  const res = await fetch('/api/ai/weekly-report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow<WeeklyReportResponse>(res);
}
