import type {
  ChatMessage,
  CityLocation,
  CompletedAction,
  DailyPlanResponse,
  FamilyProfile,
  HabitCheckin,
} from '../types/breathewise';

const KEYS = {
  LOCATION: 'breathewise_location_v1',
  PROFILE: 'breathewise_profile_v1',
  COMPLETED_ACTIONS: 'breathewise_completed_actions_v1',
  IMPACT_QUANTITIES: 'breathewise_impact_quantities_v1',
  ALERT_THRESHOLD: 'breathewise_alert_threshold_v1',
  HABIT_CHECKIN: 'breathewise_habit_checkin_v1',
  CHAT_HISTORY: 'breathewise_chat_history_v1',
  LAST_PLAN: 'breathewise_last_plan_v1',
};

export const DEFAULT_PROFILE: FamilyProfile = {
  householdName: 'My Household',
  householdSize: 3,
  ageGroups: ['children', 'adults'],
  lifestylePreferences: ['public_transit', 'walking_school'],
  indoorFeatures: ['kitchen_exhaust', 'cross_ventilation'],
  cautionPreference: 'standard',
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_HABIT_CHECKIN: HabitCheckin = {
  id: 'default_checkin',
  weekLabel: 'Current Week',
  baselineCarTripsPerWeek: 8,
  currentCarTripsPerWeek: 4,
  baselineVentilationCheckedDays: 1,
  currentVentilationCheckedDays: 6,
  baselineDampDustingPerWeek: 0,
  currentDampDustingPerWeek: 2,
  notes: 'Shifted two short errands to rail and started checking morning AQI before opening bedroom windows.',
  updatedAt: new Date().toISOString(),
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadSavedLocation(): CityLocation | null {
  return safeRead<CityLocation | null>(KEYS.LOCATION, null);
}

export function saveLocation(loc: CityLocation): void {
  safeWrite(KEYS.LOCATION, loc);
}

export function loadFamilyProfile(): FamilyProfile {
  return safeRead<FamilyProfile>(KEYS.PROFILE, DEFAULT_PROFILE);
}

export function saveFamilyProfile(profile: FamilyProfile): void {
  safeWrite(KEYS.PROFILE, profile);
}

export function loadCompletedActions(): CompletedAction[] {
  return safeRead<CompletedAction[]>(KEYS.COMPLETED_ACTIONS, []);
}

export function saveCompletedActions(actions: CompletedAction[]): void {
  safeWrite(KEYS.COMPLETED_ACTIONS, actions);
}

export function loadImpactQuantities(defaults: Record<string, number>): Record<string, number> {
  return safeRead<Record<string, number>>(KEYS.IMPACT_QUANTITIES, defaults);
}

export function saveImpactQuantities(quantities: Record<string, number>): void {
  safeWrite(KEYS.IMPACT_QUANTITIES, quantities);
}

export function loadAlertThreshold(): number {
  return safeRead<number>(KEYS.ALERT_THRESHOLD, 100);
}

export function saveAlertThreshold(threshold: number): void {
  safeWrite(KEYS.ALERT_THRESHOLD, threshold);
}

export function loadHabitCheckin(): HabitCheckin {
  return safeRead<HabitCheckin>(KEYS.HABIT_CHECKIN, DEFAULT_HABIT_CHECKIN);
}

export function saveHabitCheckin(checkin: HabitCheckin): void {
  safeWrite(KEYS.HABIT_CHECKIN, checkin);
}

export function loadChatHistory(): ChatMessage[] {
  return safeRead<ChatMessage[]>(KEYS.CHAT_HISTORY, []);
}

export function saveChatHistory(messages: ChatMessage[]): void {
  safeWrite(KEYS.CHAT_HISTORY, messages.slice(-30));
}

export function loadLastPlan(): DailyPlanResponse | null {
  return safeRead<DailyPlanResponse | null>(KEYS.LAST_PLAN, null);
}

export function saveLastPlan(plan: DailyPlanResponse | null): void {
  safeWrite(KEYS.LAST_PLAN, plan);
}
