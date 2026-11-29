import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  searchCities,
  reverseGeocode,
  fetchEnvironmentSnapshot,
  generateDailyPlan,
  generateIndoorAdvice,
  sendAiChat,
  generateWeeklyReport,
} from '../services/api';
import type { CityLocation, EnvironmentSnapshot, FamilyProfile } from '../types/breathewise';

const mockProfile: FamilyProfile = {
  householdName: 'Test Family',
  householdSize: 3,
  ageGroups: ['children', 'adults'],
  lifestylePreferences: ['cycling', 'public_transit'],
  indoorFeatures: ['hepa_purifier', 'kitchen_exhaust'],
  cautionPreference: 'extra_precaution',
  updatedAt: new Date().toISOString(),
};

const mockSnapshot: EnvironmentSnapshot = {
  location: {
    id: 'test_city',
    name: 'London',
    country: 'United Kingdom',
    latitude: 51.5,
    longitude: -0.12,
    timezone: 'Europe/London',
  },
  airQuality: {
    usAqi: 42,
    europeanAqi: 20,
    pm25: 10.2,
    pm10: 18.5,
    no2: 24.1,
    ozone: 32.0,
    so2: 4.5,
    co: 320,
    timestamp: '2026-11-29T12:00:00Z',
  },
  weather: {
    temperatureC: 14,
    apparentTemperatureC: 13.5,
    humidityPercent: 65,
    windSpeedKmh: 12,
    pressureHpa: 1015,
    weatherCode: 1,
    timestamp: '2026-11-29T12:00:00Z',
  },
  hourly: [],
  fetchedAt: '2026-11-29T12:00:00Z',
  sources: { airQuality: 'Open-Meteo', weather: 'Open-Meteo' },
  unavailableFields: [],
};

describe('API Service Layer Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('searchCities fetches and returns search results', async () => {
    const mockResults: CityLocation[] = [
      { id: '1', name: 'Berlin', country: 'Germany', latitude: 52.52, longitude: 13.4, timezone: 'Europe/Berlin' },
    ];

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: mockResults }),
    } as Response);

    const results = await searchCities('Berlin');
    expect(results).toEqual(mockResults);
  });

  it('reverseGeocode handles location resolution', async () => {
    const mockLocation: CityLocation = {
      id: 'geo_28.61_77.2',
      name: 'Delhi',
      country: 'India',
      latitude: 28.61,
      longitude: 77.2,
      timezone: 'Asia/Kolkata',
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ location: mockLocation }),
    } as Response);

    const res = await reverseGeocode(28.61, 77.2);
    expect(res.name).toBe('Delhi');
  });

  it('fetchEnvironmentSnapshot queries environment endpoint', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockSnapshot,
    } as Response);

    const snapshot = await fetchEnvironmentSnapshot(mockSnapshot.location);
    expect(snapshot.location.name).toBe('London');
    expect(snapshot.airQuality.usAqi).toBe(42);
  });

  it('generateDailyPlan posts to daily planner API', async () => {
    const mockPlan = {
      generatedAt: '2026-11-29T12:00:00Z',
      focusMode: 'Outdoor Activity',
      headline: 'Fresh Air Morning',
      dailySummary: 'Ideal conditions today.',
      blocks: [],
      dataCaveats: [],
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockPlan,
    } as Response);

    const plan = await generateDailyPlan(mockSnapshot, mockProfile, 'Outdoor Activity');
    expect(plan.headline).toBe('Fresh Air Morning');
  });

  it('handles server error responses gracefully', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({ error: 'Service Unavailable' }),
    } as Response);

    await expect(searchCities('Nowhere')).rejects.toThrow('Service Unavailable');
  });
});
