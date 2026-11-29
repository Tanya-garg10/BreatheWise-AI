import { describe, it, expect } from 'vitest';
import {
  getUsAqiCategory,
  describeWeatherCode,
  formatMetric,
  formatDisplayTimestamp,
  PRESET_CITIES,
  TRANSPARENT_IMPACT_ACTIONS,
} from '../utils/aqi';

describe('AQI Calculation and Categorization Utilities', () => {
  it('correctly categorizes US AQI ranges', () => {
    expect(getUsAqiCategory(null).label).toBe('Data Unavailable');
    expect(getUsAqiCategory(25).label).toBe('Good');
    expect(getUsAqiCategory(50).label).toBe('Good');
    expect(getUsAqiCategory(75).label).toBe('Moderate');
    expect(getUsAqiCategory(100).label).toBe('Moderate');
    expect(getUsAqiCategory(125).label).toBe('Sensitive Caution');
    expect(getUsAqiCategory(150).label).toBe('Sensitive Caution');
    expect(getUsAqiCategory(175).label).toBe('Unhealthy');
    expect(getUsAqiCategory(200).label).toBe('Unhealthy');
    expect(getUsAqiCategory(250).label).toBe('Very Unhealthy');
    expect(getUsAqiCategory(300).label).toBe('Very Unhealthy');
    expect(getUsAqiCategory(350).label).toBe('Hazardous');
    expect(getUsAqiCategory(500).label).toBe('Hazardous');
  });

  it('correctly sets high risk flags for Sensitive Caution and above', () => {
    expect(getUsAqiCategory(50).isHighRisk).toBe(false);
    expect(getUsAqiCategory(100).isHighRisk).toBe(false);
    expect(getUsAqiCategory(101).isHighRisk).toBe(true);
    expect(getUsAqiCategory(150).isHighRisk).toBe(true);
    expect(getUsAqiCategory(250).isHighRisk).toBe(true);
  });
});

describe('Weather Code and Formatting Utilities', () => {
  it('translates WMO weather codes accurately', () => {
    expect(describeWeatherCode(null)).toBe('Unavailable');
    expect(describeWeatherCode(0)).toBe('Clear sky');
    expect(describeWeatherCode(2)).toBe('Partly cloudy');
    expect(describeWeatherCode(45)).toBe('Fog / winter mist');
    expect(describeWeatherCode(61)).toBe('Rain');
    expect(describeWeatherCode(71)).toBe('Snowfall');
    expect(describeWeatherCode(95)).toBe('Thunderstorm');
  });

  it('formats metric values with units and fallback', () => {
    expect(formatMetric(null, 'µg/m³')).toBe('Unavailable');
    expect(formatMetric(undefined, '°C')).toBe('Unavailable');
    expect(formatMetric(NaN, '%')).toBe('Unavailable');
    expect(formatMetric(15, 'µg/m³')).toBe('15 µg/m³');
    expect(formatMetric(15.456, 'µg/m³', 2)).toBe('15.46 µg/m³');
  });

  it('formats display timestamps cleanly', () => {
    expect(formatDisplayTimestamp(null)).toBe('Unavailable');
    expect(formatDisplayTimestamp(undefined)).toBe('Unavailable');
    const formatted = formatDisplayTimestamp('2026-11-29T12:00:00Z');
    expect(formatted).not.toBe('Unavailable');
    expect(formatted).toMatch(/Nov/i);
  });
});

describe('Preset Cities and Impact Actions Metadata', () => {
  it('includes key global metropolitan preset cities', () => {
    expect(PRESET_CITIES.length).toBeGreaterThanOrEqual(5);
    const names = PRESET_CITIES.map((c) => c.name);
    expect(names).toContain('New Delhi');
    expect(names).toContain('London');
    expect(names).toContain('Seoul');
  });

  it('validates transparent carbon impact action parameters', () => {
    expect(TRANSPARENT_IMPACT_ACTIONS.length).toBeGreaterThan(0);
    for (const action of TRANSPARENT_IMPACT_ACTIONS) {
      expect(action.kgCo2ePerUnit).toBeGreaterThan(0);
      expect(action.assumptionText).toBeDefined();
      expect(action.category).toMatch(/^(mobility|errands|home)$/);
    }
  });
});
