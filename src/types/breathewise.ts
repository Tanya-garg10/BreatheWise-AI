export interface CityLocation {
  id: string;
  name: string;
  admin1?: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface HourlyAirPoint {
  time: string;
  label: string;
  usAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  ozone: number | null;
  temperatureC: number | null;
  windSpeedKmh: number | null;
  isForecast: boolean;
}

export interface AirQualityMetrics {
  usAqi: number | null;
  europeanAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  ozone: number | null;
  so2: number | null;
  co: number | null;
  timestamp: string | null;
}

export interface WeatherMetrics {
  temperatureC: number | null;
  apparentTemperatureC: number | null;
  humidityPercent: number | null;
  windSpeedKmh: number | null;
  pressureHpa: number | null;
  weatherCode: number | null;
  timestamp: string | null;
}

export interface EnvironmentSnapshot {
  location: CityLocation;
  airQuality: AirQualityMetrics;
  weather: WeatherMetrics;
  hourly: HourlyAirPoint[];
  fetchedAt: string;
  sources: {
    airQuality: string;
    weather: string;
  };
  unavailableFields: string[];
}

export type AgeGroup = 'infants_toddlers' | 'children' | 'adults' | 'older_adults';

export type LifestylePreference =
  | 'outdoor_exercise'
  | 'public_transit'
  | 'walking_school'
  | 'cycling'
  | 'work_from_home';

export type IndoorFeature =
  | 'hepa_purifier'
  | 'kitchen_exhaust'
  | 'gas_cooking'
  | 'solid_fuel_heating'
  | 'cross_ventilation';

export interface FamilyProfile {
  householdName: string;
  householdSize: number;
  ageGroups: AgeGroup[];
  lifestylePreferences: LifestylePreference[];
  indoorFeatures: IndoorFeature[];
  cautionPreference: 'standard' | 'extra_precaution';
  updatedAt: string;
}

export interface PlannerBlock {
  period: string;
  timeWindow: string;
  title: string;
  recommendedActivity: string;
  saferAlternative: string;
  exposureGuidance: string;
  ventilationTip: string;
}

export interface DailyPlanResponse {
  generatedAt: string;
  focusMode: string;
  headline: string;
  dailySummary: string;
  blocks: PlannerBlock[];
  dataCaveats: string[];
}

export type IndoorRoom = 'Bedroom' | 'Kitchen' | 'Living Room' | 'Study / Nursery';

export interface IndoorAdviceResponse {
  generatedAt: string;
  room: IndoorRoom;
  summary: string;
  ventilationWindow: string;
  dampDustingTips: string[];
  filtrationPlan: string[];
  lowCostImprovements: string[];
  sensorHonestyNote: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  contextSnapshot?: string;
}

export interface CompletedAction {
  id: string;
  title: string;
  category: 'planner' | 'indoor' | 'mobility' | 'protection';
  completedAt: string;
  locationName: string;
  estimatedCo2eKg?: number;
}

export interface HabitCheckin {
  id: string;
  weekLabel: string;
  baselineCarTripsPerWeek: number;
  currentCarTripsPerWeek: number;
  baselineVentilationCheckedDays: number;
  currentVentilationCheckedDays: number;
  baselineDampDustingPerWeek: number;
  currentDampDustingPerWeek: number;
  notes: string;
  updatedAt: string;
}

export interface ImpactActionInput {
  id: string;
  label: string;
  description: string;
  unitLabel: string;
  defaultQuantity: number;
  maxQuantity: number;
  kgCo2ePerUnit: number;
  assumptionText: string;
  category: 'mobility' | 'errands' | 'home';
}

export interface WeeklyReportResponse {
  generatedAt: string;
  summary: string;
  highlights: string[];
  nextWeekFocus: string;
}
