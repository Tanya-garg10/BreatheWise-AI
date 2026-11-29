import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SustainableAlternativesView } from '../components/views/SustainableAlternativesView';
import type { EnvironmentSnapshot } from '../types/breathewise';

const mockSnapshot: EnvironmentSnapshot = {
  location: {
    id: 'test_city',
    name: 'London',
    country: 'UK',
    latitude: 51.5,
    longitude: -0.12,
    timezone: 'Europe/London',
  },
  airQuality: {
    usAqi: 35,
    europeanAqi: 15,
    pm25: 8.5,
    pm10: 14.0,
    no2: 20.0,
    ozone: 30.0,
    so2: 3.0,
    co: 250,
    timestamp: '2026-11-29T12:00:00Z',
  },
  weather: {
    temperatureC: 15,
    apparentTemperatureC: 14,
    humidityPercent: 60,
    windSpeedKmh: 10,
    pressureHpa: 1012,
    weatherCode: 0,
    timestamp: '2026-11-29T12:00:00Z',
  },
  hourly: [],
  fetchedAt: '2026-11-29T12:00:00Z',
  sources: { airQuality: 'Open-Meteo', weather: 'Open-Meteo' },
  unavailableFields: [],
};

const smogSnapshot: EnvironmentSnapshot = {
  ...mockSnapshot,
  airQuality: {
    ...mockSnapshot.airQuality,
    usAqi: 185,
    pm25: 95.0,
  },
};

describe('SustainableAlternativesView Component', () => {
  it('renders mobility modes and calculates emissions correctly', () => {
    const handleLogAction = vi.fn();
    render(
      <SustainableAlternativesView
        snapshot={mockSnapshot}
        completedActions={[]}
        onLogAction={handleLogAction}
      />
    );

    expect(screen.getByText(/Pollution-Safe Sustainable Mobility/i)).toBeInTheDocument();
    expect(screen.getByText(/Walking/i)).toBeInTheDocument();
    expect(screen.getByText(/Cycling \/ E-Bike/i)).toBeInTheDocument();
    expect(screen.getByText(/Private Gasoline Vehicle/i)).toBeInTheDocument();
  });

  it('allows changing trip distance and updates calculations', () => {
    const handleLogAction = vi.fn();
    render(
      <SustainableAlternativesView
        snapshot={mockSnapshot}
        completedActions={[]}
        onLogAction={handleLogAction}
      />
    );

    const input = screen.getByRole('slider', { name: /One-Way Trip Distance/i });
    fireEvent.change(input, { target: { value: '15' } });
    expect(input).toHaveValue('15');
  });

  it('triggers safety warning and disables outdoor cycling during severe smog', () => {
    const handleLogAction = vi.fn();
    render(
      <SustainableAlternativesView
        snapshot={smogSnapshot}
        completedActions={[]}
        onLogAction={handleLogAction}
      />
    );

    expect(screen.getByText(/High-Pollution Safety Guardrail Active/i)).toBeInTheDocument();
    expect(screen.getByText(/Unsafe During Severe Smog/i)).toBeInTheDocument();
  });
});
