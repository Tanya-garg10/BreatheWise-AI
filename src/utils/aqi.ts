import type { CityLocation, ImpactActionInput } from '../types/breathewise';

export interface AqiCategoryInfo {
  label: string;
  range: string;
  summary: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  accentHex: string;
  isHighRisk: boolean;
}

export function getUsAqiCategory(aqi: number | null): AqiCategoryInfo {
  if (aqi === null) {
    return {
      label: 'Data Unavailable',
      range: 'N/A',
      summary: 'Live AQI measurement is currently unavailable for this location.',
      textClass: 'text-slate-700',
      bgClass: 'bg-slate-100',
      borderClass: 'border-slate-200',
      accentHex: '#64748B',
      isHighRisk: false,
    };
  }
  if (aqi <= 50) {
    return {
      label: 'Good',
      range: '0–50',
      summary: 'Air quality is satisfactory with minimal health concern for most people.',
      textClass: 'text-emerald-800',
      bgClass: 'bg-emerald-50',
      borderClass: 'border-emerald-200',
      accentHex: '#059669',
      isHighRisk: false,
    };
  }
  if (aqi <= 100) {
    return {
      label: 'Moderate',
      range: '51–100',
      summary: 'Acceptable air quality; unusually sensitive individuals should moderate prolonged heavy exertion.',
      textClass: 'text-amber-800',
      bgClass: 'bg-amber-50',
      borderClass: 'border-amber-200',
      accentHex: '#D97706',
      isHighRisk: false,
    };
  }
  if (aqi <= 150) {
    return {
      label: 'Sensitive Caution',
      range: '101–150',
      summary: 'Children, older adults, and sensitive groups should shorten intense outdoor activity.',
      textClass: 'text-orange-800',
      bgClass: 'bg-orange-50',
      borderClass: 'border-orange-200',
      accentHex: '#EA580C',
      isHighRisk: true,
    };
  }
  if (aqi <= 200) {
    return {
      label: 'Unhealthy',
      range: '151–200',
      summary: 'Everyone may experience effects; shift exercise indoors and limit prolonged outdoor stays.',
      textClass: 'text-rose-800',
      bgClass: 'bg-rose-50',
      borderClass: 'border-rose-200',
      accentHex: '#E11D48',
      isHighRisk: true,
    };
  }
  if (aqi <= 300) {
    return {
      label: 'Very Unhealthy',
      range: '201–300',
      summary: 'Health alert: avoid outdoor exertion, keep windows sealed, and filter indoor air if possible.',
      textClass: 'text-purple-900',
      bgClass: 'bg-purple-50',
      borderClass: 'border-purple-200',
      accentHex: '#7E22CE',
      isHighRisk: true,
    };
  }
  return {
    label: 'Hazardous',
    range: '301+',
    summary: 'Emergency conditions: stay indoors, run HEPA filtration, and avoid outdoor exposure.',
    textClass: 'text-red-950',
    bgClass: 'bg-red-100',
    borderClass: 'border-red-300',
    accentHex: '#991B1B',
    isHighRisk: true,
  };
}

export function describeWeatherCode(code: number | null): string {
  if (code === null) return 'Unavailable';
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code === 45 || code === 48) return 'Fog / winter mist';
  if (code >= 51 && code <= 57) return 'Light drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snowfall';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 85 && code <= 86) return 'Snow showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Overcast';
}

export function formatMetric(value: number | null | undefined, unit: string, decimals = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'Unavailable';
  }
  const formatted = Number.isInteger(value) ? String(value) : value.toFixed(decimals);
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatDisplayTimestamp(isoOrLocal: string | null | undefined): string {
  if (!isoOrLocal) return 'Unavailable';
  const parsed = new Date(isoOrLocal);
  if (Number.isNaN(parsed.getTime())) {
    return isoOrLocal.replace('T', ' ');
  }
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const PRESET_CITIES: CityLocation[] = [
  {
    id: 'preset_delhi',
    name: 'New Delhi',
    admin1: 'Delhi',
    country: 'India',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'preset_london',
    name: 'London',
    admin1: 'England',
    country: 'United Kingdom',
    latitude: 51.5072,
    longitude: -0.1276,
    timezone: 'Europe/London',
  },
  {
    id: 'preset_seoul',
    name: 'Seoul',
    admin1: 'Seoul',
    country: 'South Korea',
    latitude: 37.5665,
    longitude: 126.978,
    timezone: 'Asia/Seoul',
  },
  {
    id: 'preset_salt_lake',
    name: 'Salt Lake City',
    admin1: 'Utah',
    country: 'United States',
    latitude: 40.7608,
    longitude: -111.891,
    timezone: 'America/Denver',
  },
  {
    id: 'preset_krakow',
    name: 'Kraków',
    admin1: 'Lesser Poland',
    country: 'Poland',
    latitude: 50.0647,
    longitude: 19.945,
    timezone: 'Europe/Warsaw',
  },
  {
    id: 'preset_san_francisco',
    name: 'San Francisco',
    admin1: 'California',
    country: 'United States',
    latitude: 37.7749,
    longitude: -122.4194,
    timezone: 'America/Los_Angeles',
  },
];

export const TRANSPARENT_IMPACT_ACTIONS: ImpactActionInput[] = [
  {
    id: 'replace_car_metro',
    label: 'Replace solo car commute with rail or metro',
    description: 'Shift a 10 km round-trip gasoline car commute to electric metro or commuter rail.',
    unitLabel: 'round trips / week',
    defaultQuantity: 3,
    maxQuantity: 14,
    kgCo2ePerUnit: 1.51, // (0.192 - 0.041) * 10 km
    assumptionText: 'Assumes 10 km round trip shifting from avg passenger car (0.192 kg CO2e/km) to rail/metro (0.041 kg CO2e/km) per DEFRA/EPA factors.',
    category: 'mobility',
  },
  {
    id: 'replace_car_bus',
    label: 'Take public bus instead of solo car',
    description: 'Replace an 8 km round-trip urban drive with local city bus service.',
    unitLabel: 'round trips / week',
    defaultQuantity: 2,
    maxQuantity: 14,
    kgCo2ePerUnit: 0.82, // (0.192 - 0.089) * 8 km
    assumptionText: 'Assumes 8 km round trip shifting from passenger car (0.192 kg CO2e/km) to urban bus (0.089 kg CO2e/km).',
    category: 'mobility',
  },
  {
    id: 'walk_cycle_clean_days',
    label: 'Walk or cycle short errands (only when AQI <= 100)',
    description: 'Replace short 3 km neighborhood car errands with zero-tailpipe walking or cycling on clean-air days.',
    unitLabel: 'errands / week',
    defaultQuantity: 2,
    maxQuantity: 14,
    kgCo2ePerUnit: 0.58, // 0.192 * 3 km
    assumptionText: 'Assumes 3 km short urban car trip avoided (0.192 kg CO2e/km, cold-start urban factor omitted conservatively).',
    category: 'mobility',
  },
  {
    id: 'batch_errands',
    label: 'Combine errands into one trip (or bundle delivery)',
    description: 'Eliminate one redundant 6 km local car trip each week by batching groceries and school pickups.',
    unitLabel: 'trips avoided / week',
    defaultQuantity: 1,
    maxQuantity: 10,
    kgCo2ePerUnit: 1.15, // 0.192 * 6 km
    assumptionText: 'Assumes 6 km gasoline vehicle trip avoided (0.192 kg CO2e/km).',
    category: 'errands',
  },
  {
    id: 'eliminate_idling',
    label: 'Stop engine idling at school/curbside pickup',
    description: 'Turn off vehicle engine instead of idling for 10 minutes during winter pickups.',
    unitLabel: '10-min idles avoided / week',
    defaultQuantity: 4,
    maxQuantity: 14,
    kgCo2ePerUnit: 0.48, // ~0.2L fuel burned * 2.31 kg/L
    assumptionText: 'Assumes ~0.21 L gasoline saved per 10-minute warm-up/curbside idle at 2.31 kg CO2e/L.',
    category: 'errands',
  },
  {
    id: 'induction_over_biomass',
    label: 'Use clean electric kettle/induction instead of open flame',
    description: 'Keep indoor combustion lower and reduce household direct fossil fuel burn.',
    unitLabel: 'days / week',
    defaultQuantity: 5,
    maxQuantity: 7,
    kgCo2ePerUnit: 0.35,
    assumptionText: 'Conservative estimate (~0.35 kg CO2e/day) shifting short gas boil/simmer tasks to electric induction on mixed grids; primary benefit is lower indoor NO2/PM.',
    category: 'home',
  },
];
